// diag-kamera-laub.cjs — DIE KAMERA STECKT NIE IN LAUB, STRAUCH ODER FELS (09.10., Befund §6 #5,
// V1-Lücke „laufen und sehen"). Die Linse fährt die echte Welt (headless, Foundry an, Null-Renderer) an die Orte der
// Schau — die Ankunft (A 27), das Ufer mit dem Eichenhain des Satzes (−872/−1127, A 41–47) und den 30°-Hang
// (−744/−1356, B 28–31, C 05–12) — und stellt dort an jeder nahen Pflanze den Spieler in acht Richtungen auf: zu Fuß in
// 3rd, im Ritt (der GT, die Verfolger-Kamera des Kerns) und im Ich-Auge. Je Stellung misst sie die NAH-DECKUNG
// (scripts/lib/kamera-nah.cjs): den Anteil des Schirms, den eine Fläche näher am Auge deckt als der Nah-Radius der
// Stellung — 3rd 2,0 m, Ritt 3,0 m (beide höchstens bis einen Saum vor das Ziel: der Stamm vor dem Spieler bleibt),
// Ich-Auge 0,8 m (nur Laub: der Leib steht an der Rinde) — mit dem Täter beim Namen (Laub · Rinde · Fels · Wagen und
// das Werk). Urteil: keine Stellung über NAH_DECKUNG_MAX. Die Radien stehen fest in der Linse.
//
// DER EINGESCHMUGGELTE TÄTER (in derselben Welt, nach der Messung): ein Laub-Stoff ohne Durchsicht und ein Fels vor der
// Linse — die Linse muss beide beim Namen nennen, sonst ist sie vakuös. `--selftest` (ohne Welt): das Urteil über
// synthetische Messungen nennt jeden Täter, die statische Wand fällt am Vor-Stand.
//
// K6 DER LEIB IM SEITWÄRTSGANG (`--teile strafe`, nur mit zeitlicher Auflösung: gate:kamera-leib:echt auf der Karte): am Prüfplatz
// geht der Spieler in Third seitwärts, links und rechts, im Takt des Spiels; je Probe das Bild des Spiels (Ausgabe-Pfad mit seiner
// Geschichte) gegen dieselbe Pose stehend und ohne Leib — gezählt wird jedes Bild mit durchsichtigem oder unsichtbarem Leib
// (`strafeMass`). Der Schmuggel in derselben Welt: das Feld der Bewegung ohne die Bewegung der Dinge (Welt-Matrix und Knochen
// ohne Vor, `_bewegungVorWelt` · `_bewegungKnochen`; der Stand vor w12-leib-sicht trug nur die Kamera) muss Bilder nennen. DIE UNTERSEITE IM SEITWÄRTSGANG (w21-laub-unten): je Bild eines eigenen Gangs ohne
// Schuss, in stehender Phase der zeitlichen Auflösung, der gelesene Boden des Rückstrahls — die Unterseite jeder Krone liest ihn ganz;
// der Schmuggel trägt dazu das dünne Raster am Schirm (12²).
//
// K7 DAS GEHOBENE AUGE (`--teile steig`, same.massstab.spanne#1, mit laub in gate:kamera-laub): der Fächer der Station (21 Saaten) durch den
// Leser des Auges, der Flug über die Taste des Verbs bis 700 m, die Kosten je Größenordnung gegen den Leib, der Schmuggel beim Namen.
// K8 DAS FELD TRÄGT JEDES BEWEGTE DING (`--teile feld`, gate:kamera-leib:echt): am Prüfplatz je sichtbarem bewegtem Ding sein Weg im Bild
// gegen das Ziel `bewegung` der zeitlichen Auflösung, je Klasse (Leib · Mensch · Wagen · Kreatur · andere); der Schmuggel (der Stempel
// des Bilds fremd, die Knochen ohne Vor) trägt nichts und muss jede Klasse nennen.
//
//   node scripts/diag-kamera-laub.cjs [--selftest] [--teile laub,leib,gang,gang2,strafe,feld,steig]   Port: KAMERA_LAUB_PORT (Standard 4611)
//   KAMERA_LAUB_STAMM=<datei>                              ein anderer Stamm (Zonen-Text) — das Vorher eines A/B
// Exit: 0 grün · 1 rot · 2 Skript-Fehler.
"use strict";
const { statikServer, starteBrowser, buehne, nullRenderer, ROOT: root, hauptLauf, wandEnde, selbsttestEnde, weltTor, jsonLesen, fadenScope, fehlerStapel, SELBSTTEST, path, stammLib, argOpt, jsonSchreiben } = require("./lib/welt-boot.cjs");
const { istHardwareAdapter } = require("./lib/software-gpu.cjs");
const { WASSER_INSTALL } = require("./lib/wasser-linse.cjs");

const PORT = Number(process.env.KAMERA_LAUB_PORT || 4611);
const STAMM = process.env.KAMERA_LAUB_STAMM ? path.resolve(process.env.KAMERA_LAUB_STAMM) : null;
// die Teile des Laufs (Standard alle): laub (die Nah-Deckung, K1) · leib (Mess-Wiese + Prüfbühnen-Hang, K2) · gang (der Gang, K4) · gang2
// (der Gang der Staffel 2: im Haus, am Steilhang, im Sprint — mit gang); NP-03 (die Kamera des Körper-Studios) misst das Instrument
// des Labors durch die ganze Vorführung, der Kern urteilt (gate:tier-gang, w4-koerper-park) — die CI fährt sie in zwei Schritten
// (gate:kamera-laub · gate:kamera-leib), je unter 3 min; gang2 fährt die Station leib.K4#2, die Wand trägt ihn, sobald die Welt
// ihn trägt (26.10.: ROT am Ruck des Haus-Sprints, s. GANG; seit w18-kamera-haus nur noch dort, headless p95 0,034–0,046 m, Nah-Pixel 0)
// `--bild`: die Welt zeichnet über die Weiche (Rezept `linse`), ohne den Null-Renderer — die Station eines Geräts (leib.K4)
const BILD = process.argv.includes("--bild");
const TEILE = argOpt("--teile", "laub,leib,gang,gang2").split(",");
// Die Nah-Radien der Messung (m) — fest in der Linse, damit Vorher und Nachher unter derselben Bedingung stehen.
const RADIUS = Object.freeze({ third: 2.0, ritt: 3.0, first: 0.8 });
const SAUM = 0.6; // der Saum der Durchsicht (KAMERA_DURCHSICHT.saumM): in 3rd endet die Nah-Kugel samt Saum vor dem Ziel
// Höchste Nah-Deckung einer Stellung (Anteil des Schirms).
const NAH_DECKUNG_MAX = 0.02;
// Der Schmuggel steigt höchstens so hoch am Stamm hinauf (m), bis das Laub ohne Durchsicht die Linse deckt (die Kronen-Stellung).
const SCHMUGGEL_HUB_M = 40;
// Die Orte der Schau: die Ankunft, das Ufer mit dem Hain des Satzes, die Lichtung der Herde (8a) und der 30°-Hang (2c,
// 8b/8c — dort steht nur Streu: Gestrüpp, Geröll, Stumpf). Jeder Ort kommt AUS DER WELT (K16, Orts-Wand): das Ufer ist
// das Ostufer des nächsten Sees am Messort (`__wasserOrte`), die Lichtung die nächste ebene trockene Stelle (12 m
// Umkreis, Spanne ≤ 1,5 m), der Hang die nächste Stelle mit 25–35° Neigung (`__weltOrt`, scripts/lib/welt-orte.cjs) —
// in der alten Welt standen sie als Zahlen (−872/−1127, −789/−1331, −744/−1356), die Landform des Kerns verschob sie.
const ORTE = [
    { id: "ankunft", bild: "A 27" },
    { id: "ufer", bild: "A 41–47", art: "ufer", satz: "pflanz mir einen eichenhain am wasser", satzWerk: "baum_eiche" },
    { id: "lichtung", bild: "C 01–04", art: "eben", such: { r: 12, spanne: 1.5 } },
    { id: "hang", bild: "B 28–31, C 05–12", art: "hang", such: { min: 25, max: 35 } },
];
const MODI = ["third", "ritt", "first"];

const { errs, check } = require("./lib/welt-boot.cjs").pruefer();
const pct = (x) => (x == null ? "—" : `${(100 * x).toFixed(1)} %`);

// ── DAS URTEIL (pure Funktion; Welt UND Selbst-Test). Rückgabe: die Täter beim Namen. ──
function urteil(m) {
    if (!m || !m.orte) return ["keine Messung"];
    const out = [];
    for (const ort of ORTE) {
        const o = m.orte[ort.id];
        if (!o) {
            out.push(`${ort.id}: nicht gemessen (Vorbedingung)`);
            continue;
        }
        if (o.err) {
            out.push(`${ort.id}: Ausnahme (${String(o.err).split("\n")[0]})`);
            continue;
        }
        for (const modus of MODI) {
            const z = (o.modi || {})[modus];
            if (!z || !(z.n > 0)) {
                out.push(`${ort.id} ${modus}: keine Stellung (Vorbedingung${z?.grund ? `: ${z.grund}` : ""})`);
                continue;
            }
            if (z.max > NAH_DECKUNG_MAX) {
                const t = Object.entries(z.schlimmste?.taeter || {})
                    .map(([k, v]) => `${k} ${pct(v)}`)
                    .join(", ");
                out.push(`${ort.id} ${modus}: Deckung im Freiraum bis ${pct(z.max)} (Mittel ${pct(z.mittel)}; ${t || "ohne Namen"})`);
            }
            if (z.fremd) out.push(`${ort.id} ${modus}: ein Pflanzen-Stoff trägt eine fremde Maske (nicht der Knoten seiner Art)`);
        }
    }
    if (!(m.wiegt > 0)) out.push("Streu-Raster: kein wiegender Streu-Stoff gebaut (Vorbedingung)");
    else if ((m.raster || []).length) out.push(`Streu-Raster: ${m.raster.length} von ${m.wiegt} wiegenden Stoffen stechen im Saum aus (${m.raster.join(", ")})`);
    const G = m.gestalt;
    if (!G) out.push("Streu-Gestalt: nicht gemessen (Vorbedingung)");
    else if (!G.skaliert || G.eckeImGewicht)
        out.push(`Streu-Gestalt: das Weichen ${G.skaliert ? "" : "skaliert die Ecke nicht · "}${G.eckeImGewicht ? "liest die Ecke im Gewicht (die Pflanze spannt sich zum Keil)" : ""}`);
    if (!(m.gestaltSchmuggel && m.gestaltSchmuggel.eckeImGewicht)) out.push(`Schmuggel: das Gewicht je Ecke bleibt ungenannt (${JSON.stringify(m.gestaltSchmuggel || null)})`);
    if (!(m.rasterSchmuggel && m.rasterSchmuggel.genannt)) out.push(`Schmuggel: ein wiegender Streu-Stoff mit Maske bleibt ungenannt (${JSON.stringify(m.rasterSchmuggel || null)})`);
    const s = m.schmuggel;
    if (!s) out.push("Schmuggel: nicht gelaufen (Vorbedingung)");
    else {
        if (!(s.laub && s.laub.max > NAH_DECKUNG_MAX && Object.keys(s.laub.taeter || {}).some((k) => /^Laub /.test(k))))
            out.push(`Schmuggel: ein Laub-Stoff ohne Durchsicht bleibt ungenannt (${JSON.stringify(s.laub || null)})`);
        if (!(s.fels && s.fels.max > NAH_DECKUNG_MAX && Object.keys(s.fels.taeter || {}).some((k) => /Formation/.test(k))))
            out.push(`Schmuggel: ein Fels vor der Linse bleibt ungenannt (${JSON.stringify(s.fels || null)})`);
        if (s.krone && !(s.krone.max <= NAH_DECKUNG_MAX))
            out.push(`Krone: die Durchsicht öffnet das Laub in der Krone nicht (${pct(s.krone.max)} bei +${s.krone.hub} m; ${JSON.stringify(s.krone.taeter || {})})`);
    }
    return out;
}

// ══ DER LEIB DER KAMERA (K06: WE-05 · FZ-07 · NP-03) — die Linse steht nie im Fels, nie unter dem sichtbaren Boden, nie in
// einer Box, und zwischen Blickziel und Linse steht kein Bau und kein Gelände. Gemessen gegen die exakte Gestalt: die
// gedrehte Box wie `_segmentAABB`, ohne Pflanzen-Box (der Wurf geht `durchPflanzen` wie im Spiel, eine Pflanze wird
// durchsichtig), Ursprung das Blickziel T (`state._kamZiel`, der EINE Schreiber `_kamZielSetzen`), der Boden die Boden-Karte
// des gezeichneten Mesh (`_bodenSichtAt`), der Fels das Gesetz (`_fieldSolid`, eigener Marsch der Linse). 50 feste Posen:
// 40 an der Mess-Wiese (spec/profiband/haushalt.json; Häuser · Fels · Bäume, der Spieler 0,8 m vor der Box, der Rücken zu
// ihr, jede zweite Pose mit gesenkter Kamera) und 10 am 30°-Hang der Prüfbühne (spec/pruefbuehne/stationen.json s2-hang30,
// der Blick hangab: die Kamera hangauf hinter ihm) — zu Fuß und im Verfolger-Ritt (der GT 3,2 m vor der Box). Dazu der
// Rundgang (240 Bilder um das erste Haus: Kamera-Sprünge > 2 m) und die KOSTEN: die Feld-Proben je 3rd-Bild (jedes gemessene
// Bild einmal unter dem Zähler auf `_fieldDensityAt`) gegen den Vor-Stand V18.541 (PROBEN_VORSTAND). Das Körper-Studio (NP-03 die
// Kamera, NP-02 die Kapsel; der Tunnel fiel mit der Hocke) misst das Instrument des Labors durch seine Vorführung, der Kern urteilt
// (`leibSollUrteil`, gate:tier-gang — w4-koerper-park).
const LEIB_R = 0.25; // die Kugel der Linse (m): 5 cm unter dem Leib der Kamera — die Spiel-Zahl liest sie nie
const LEIB_WIESE = { haus: 12, fels: 14, baum: 14 }; // 40 Posen
const LEIB_HANG_N = 10;
const LEIB_N = LEIB_WIESE.haus + LEIB_WIESE.fels + LEIB_WIESE.baum + LEIB_HANG_N;
// DIE KOSTEN DER KUGEL: die Feld-Proben je 3rd-Bild (Posen + Rundgang, 341 Bilder) am Vor-Stand V18.541 (2c8deda9, derselbe Lauf mit
// KAMERA_LAUB_STAMM, der Strahl ohne Kugel). Das Mittel (die Arbeit des Laufs) nie darüber, der Median höchstens um den Ring der Kugel
// (4 Proben: so viel kostet sie frei), kein Bild über dem Doppelten des teuersten (Prüfung 1: die vier Eckstrahlen marschierten
// in jedem Bild die volle Armlänge — Median 34 → 151, höchstens 50 → 275).
const PROBEN_VORSTAND = Object.freeze({ mittel: 35.4, median: 34, hoechstens: 50 });
const PROBEN_RING = 4;
const quantil = (a, q, s = [...a].sort(aufsteigend)) => rang(s, q);
// Kamera-Sprünge > 2 m im Rundgang: nie häufiger als am Vor-Stand
const SPRUENGE_MAX = 4;
// K4 DER GANG: geurteilt die Kugel (R) in Fels und Bau und die Nah-Pixel von Fels, Gelände, Rinde und Bau (der Bau gegen die
// gezeichnete Gestalt: seit leib.K4 trägt der offene Tür-Flügel seinen Leib, `_fluegelLeib`); die Kugel im Stamm (ab stammDickM)
// steht in der Ausgabe: er hält den Arm nie, er wird durchsichtig (`_kameraDurchsichtNode`). Der Spieler kommt heranM an den
// Anker, der Ruck p95 ≤ ruckM. Die Kugel urteilt auch den SICHTBAREN Boden (`_bodenSichtAt`, Lehre 22: am Hang liegt das Mesh
// bis 0,6 m neben dem Gesetz — dort taucht sie ein, ohne dass das Feld sie hält), wie der Leib von K2.
// STAFFEL 2 („auch am Steilhang, im Haus, beim Sprint"): derselbe Gang IM HAUS — rückwärts durch die Tür (die Tür-Zeile des
// Hauses); „im Haus" heißt, der Spieler steht danach über einen Meter hinter der Schwelle — und am STEILHANG: die Stelle aus
// dem EINEN Orts-Gesetz (`__weltOrt("hang")` um die Mess-Wiese, die Neigung des Hangs von K1, `bergab`: der Weg talwärts
// bleibt steil), der Blick hangab, rückwärts hangauf heran: die Kamera steht hangauf hinter ihm; beide auch im SPRINT
// (Umschalt, `T.sprint`). Der Ruck gilt JE Gang („auch beim Sprint"), die Kamera, die nach dem Takt in den Hang sinkt
// (`senk`), muss die Linse beim Namen nennen.
const GANG = Object.freeze({ R: 0.25, nahJe: 6, gw: 32, gh: 18, stammDickM: 0.15, startM: 8, orbitMs: 6000, heranM: 6, ruckM: 0.02, nahRadien: { Fels: 0.25, Bau: 0.25, Rinde: 0.25, Gelände: 0.25 }, hang: { ...ORTE.find((o) => o.id === "hang").such, bergab: [8, 20], rMax: 600 } });
const GANG_ARTEN = { 1: ["stamm", "fels", "haus"], 2: ["innen", "steil", "innen-sprint", "steil-sprint"] };
// K6 DER LEIB IM SEITWÄRTSGANG (w12-leib-sicht, Befund des Schöpfers 05.11.: am Prüfplatz wurde der eigene Leib beim Strafe
// durchsichtig — die zeitliche Auflösung holte seine Geschichte vom Grund, den die Kamera-Bewegung an seine Stelle rechnete). Der
// Spieler am Messort genesis (der Prüfplatz, spec/profiband/haushalt.json), Third, Blick zu den Toren; je Seite (A, D) `warm` Takte
// zu `dt` ms (60 Hz, der Takt des Spiels), dann `je` Proben im Abstand von `zwischen` Takten. Ein Bild ist durchsichtig, wenn im Kopf
// (die oberen `kopfAnteil` des Leibs) mehr als `kopfMax` oder im ganzen Leib mehr als `leibMax` seiner Pixel den Grund zu mindestens
// `halb` zeigen, oder wenn weniger als `leibMinPx` Pixel Leib sind (unsichtbar). Geeicht an der Radeon (Prüfplatz, je Stand 8 Proben,
// 05.11.): mit dem getragenen Leib Kopf 0,7–2,6 %, Leib 0,9–3,0 %; ohne ihn (der Schmuggel = der Stand vor w12-leib-sicht) Kopf
// 12,4–41,6 %, Leib 4,6–7,4 % (die Werkbank am Platz: Kopf 0–2,2 % gegen 9,7–43 %). Der Kopf trennt, der Leib-Deckel hält das Rauschen
// der Kanten (Tuch und Gelenk-Mischung folgen ihrem Knochen nur auf Zentimeter).
// DER BODEN DES RÜCKSTRAHLS IM GANG (w21-laub-unten, Befund des Schöpfers 07.11.: die Unterseite des Baumlaubs flackert beim Gehen, beim
// seitwärts Gehen wechseln die Grüntöne der Blatt-Unterseiten): die Unterseite der Krone (die Normale abwärts) liest die untere Hemisphäre
// ganz, den gemessenen Boden des Rückstrahls (`_rueckstrahlHalbraum`). Der Pass las ihn an 12² Pixeln fest am Schirm, neu bei jedem Schritt
// über 1 cm: die Stichprobe wanderte über die ruhende Welt, ihr Mittel sprang. Je Bild des Gangs liest die Linse den Boden (Luma); sein
// größter Sprung von Bild zu Bild steht im Stand unter `bodenMax`, im Schmuggel (`aus`: dazu das Raster von vor w21-laub-unten, Kacheln
// [1, 1] × 12², ohne die Ebenheit `ebenRel`) darüber. Gemessen (swiftshader kienspan, Ankunft, dieselbe Pose, 8 × 1,5 cm seitwärts, die Linse K7 im Commit 50f2296be):
// der Boden +15,4 % → ±0,08 %, der Ton der Unterseite +1,03 % → ±0,05 %.
// DER GANG OHNE SCHUSS, IN STEHENDER PHASE (w23-k6-flimmern): je Stand nach den Proben des Leibs ein Gang links und rechts, je Seite
// nach dem Anlauf `bodenBilder` gezählte Bilder ohne Schuss; der Halton-Versatz der zeitlichen Auflösung steht (wie im Schuss jeder
// Aufnahme), die Proben des Leibs stehen, wo sie bis dahin standen (90 Bilder Gang davor schoben A0–A3: Kopf A3 bis 6,7 %, Radeon
// a776bd61 — ein Ort, den die Proben nie maßen). Bis dahin zählte der
// Sprung in den Fenstern ZWISCHEN den Schüssen: die Aufnahme ohne Leib misst den Boden ihrer Szene (`_rueckstrahlJetzt`), der Sprung
// des Auges danach (`_traaR.neu`) nimmt den Boden des Gangs ganz (`folge` 1) — Radeon 664e127d + f423f129, 8 Läufe in 4 Boots: der
// rote Sprung war IMMER diese erste Änderung (0,85–1,21 %, Bild 2–3 des Fensters), ein Boden, den das Spiel nie zeigt. Der Gang ohne
// Schuss sprang 0,59–0,77 %: der Rückstrahl misst den Szenen-Pass mit dem Halton-Versatz der zeitlichen Auflösung (Versatz fest
// 0,21–0,40 %, Dither-Phase allein fest 0,54–0,74 %, beide fest 0,19–0,30 %; im Stand mit erzwungener Messung 0,47–0,77 %, fest
// 0,01 % bei laufender Zeit — Wind und Laub 0; ohne Leib 0,57–0,82 % — der Leib 0). Was der Spieler davon sieht, trägt die
// Unterseite zu einem Fünfzehntel (K7), die Geschichte der zeitlichen Auflösung mittelt es weg. Das Raster (der Schmuggel) wandert
// mit dem Auge über die ruhende Welt: 4,4–8,2 % je Bild, in stehender Phase 3,7–6,9 %.
const STRAFE = Object.freeze({ dt: 1000 / 60, warm: 40, zwischen: 30, je: 4, bodenBilder: 90, kontrast: 60, halb: 0.5, kopfAnteil: 0.15, kopfMax: 0.05, leibMax: 0.05, leibMinPx: 500, bodenMax: 0.01 });
const WIESE = require("./lib/welt-orte.cjs").messort("wiese"); // der EINE Leser des Haushalts
const HANG = jsonLesen("spec/pruefbuehne/stationen.json").stationen.find(
    (o) => o.id === "s2-hang30"
);

function urteilLeib(L) {
    if (!L) return ["Leib: nicht gemessen (Vorbedingung)"];
    const out = [];
    for (const ort of ["wiese", "hang"]) {
        if (!L[ort]) out.push(`Leib ${ort}: nicht gemessen (Vorbedingung)`);
        else if (L[ort].err) out.push(`Leib ${ort}: Ausnahme (${String(L[ort].err).split("\n")[0]})`);
    }
    const w = L.wiese;
    if (w && !w.err) {
        for (const k of ["Bau", "Streu"]) if (w["w1" + k] !== true) out.push(`Leib W1: der ${k}-Pick fragt nicht, ob das Bild den Treffer zeigt (_durchsichtSteht)`);
        if (w.w2Kern !== true) out.push("Leib W2: die 3rd-Kamera liest nicht den Kern-Block fx.bewegung.kamera");
    }
    for (const modus of ["fuss", "ritt"]) {
        const posen = [];
        for (const ort of ["wiese", "hang"]) posen.push(...((L[ort] && L[ort][modus] && L[ort][modus].posen) || []));
        if (posen.length < LEIB_N) out.push(`Leib ${modus}: ${posen.length} von ${LEIB_N} Posen gemessen (Vorbedingung)`);
        const fehl = posen.filter((p) => p.taeter?.length);
        if (fehl.length)
            out.push(
                `Leib ${modus}: ${fehl.length} von ${posen.length} Posen — ` +
                    fehl
                        .slice(0, 5)
                        .map((p) => `${p.id} (${p.anker}): ${p.taeter.join(", ")}`)
                        .join(" · ")
            );
    }
    const pr = L.proben;
    if (!Array.isArray(pr) || pr.length < LEIB_N)
        out.push(`Leib: ${Array.isArray(pr) ? pr.length : 0} Bilder gezählt (Vorbedingung der Feld-Proben je 3rd-Bild)`);
    else {
        const mittel = +(pr.reduce(addiere, 0) / pr.length).toFixed(1);
        const med = quantil(pr, 0.5);
        const hoechstens = Math.max(...pr);
        if (mittel > PROBEN_VORSTAND.mittel || med > PROBEN_VORSTAND.median + PROBEN_RING || hoechstens > 2 * PROBEN_VORSTAND.hoechstens)
            out.push(
                `Leib: Feld-Proben je 3rd-Bild Mittel ${mittel} · Median ${med} · höchstens ${hoechstens} über dem Vor-Stand V18.541 (Mittel ${PROBEN_VORSTAND.mittel} · Median ${PROBEN_VORSTAND.median} + ${PROBEN_RING} Ring · höchstens 2 × ${PROBEN_VORSTAND.hoechstens}) — der Wurf der Kugel (_fieldRaycast in _loopCamera)`
            );
    }
    if (!(L.spruenge != null && L.spruenge <= SPRUENGE_MAX))
        out.push(`Leib: ${L.spruenge} Kamera-Sprünge > 2 m im Rundgang (Vor-Stand ${SPRUENGE_MAX})`);
    return out;
}
// je Staffel die Gänge (GANG_ARTEN), der Ruck je Gang; Staffel 2 dazu „im Haus" und die Kamera im Hang beim Namen
function urteilGang(G, stufe = 1) {
    if (!G || G.err) return [`Gang: ${G ? String(G.err).split("\n")[0] : "nicht gemessen"}`];
    const out = [];
    for (const art of GANG_ARTEN[stufe]) {
        const g = G.gaenge.find((x) => x.art === art);
        if (!g) out.push(`Gang ${art}: kein Anker`);
        else {
            if (!(g.heran.d0 - g.heran.d1 >= GANG.heranM)) out.push(`Gang ${art}: der Spieler kommt nicht heran (${g.heran.d0} → ${g.heran.d1} m)`);
            if (art.startsWith("innen") && !g.drinnen) out.push(`Gang ${art}: der Spieler kommt nicht ins Haus`);
            const p95 = quantil(g.ruck, 0.95);
            if (!(g.ruck.length >= 100 && p95 <= GANG.ruckM)) out.push(`Gang ${art}: Ruck p95 ${p95?.toFixed(3) ?? "—"} m (Soll ≤ ${GANG.ruckM})`);
            const zeige = (was, a, f) => a.length && out.push(`Gang ${art} (${g.typ}): ${was} — ` + a.slice(0, 3).map(f).join(" · "));
            const kugel = g.taeter.map((t) => ({ ...t, taeter: t.taeter.filter((n) => !n.startsWith("im Stamm")) })).filter((t) => t.taeter.length);
            zeige(`die Kugel der Linse in ${kugel.length} von ${g.bilder} Bildern`, kugel, (t) => `Bild ${t.bild} ${t.phase}: ${t.taeter} (Linse ${t.c}, Ziel ${t.ziel})`);
            const nah = g.nah.map((t) => [t, Object.keys(GANG.nahRadien).filter((k) => t.jeKlasse[k] > 0)]).filter(([, k]) => k.length);
            zeige(`Nah-Pixel in ${nah.length} Proben`, nah, ([t, k]) => `Bild ${t.bild} ${t.phase}: ${k.map((x) => x + " " + pct(t.jeKlasse[x]))}` + (t.wer ? ` (${t.wer}, Linse ${t.c})` : ""));
            zeige(`die Linse näher als ${GANG.R} m am gezeichneten Bau in ${g.bauN} von ${g.bilder} Bildern`, g.bau || [], (t) => `Bild ${t.bild} ${t.phase}: ${t.d} m (Linse ${t.c})`);
        }
    }
    if (!((stufe === 1 ? G.schmuggel : G.senk) > 0)) out.push(stufe === 1 ? "Schmuggel: ein Arm ohne Flügel-Leib bleibt ungenannt" : "Schmuggel: die Kamera im Hang bleibt ungenannt");
    if (stufe === 1 && !(G.haut > 0)) out.push("Schmuggel: die dünne Haut bleibt ungenannt");
    return out;
}

// K6 — DIE DURCHSICHT EINES BILDS (rein: die Seite ruft sie über ihren Text, der Selbsttest direkt). Leib sind die Pixel, an
// denen das stehende Bild (`still`: dieselbe Pose, eingeschwungen) und dasselbe ohne Leib (`ohne`) um mindestens `kontrast`
// (Summe |ΔRGB|) abweichen, ohne die Kante (ein Nachbar ist Grund: sie trägt die Kantenglättung); je Pixel zeigt das Bild des
// Spiels (`bew`) den Grund zum Anteil t = (bew − still)·(ohne − still) / |ohne − still|² — 0 der Leib, 1 der Grund hinter ihm.
// Gezählt wird der Anteil mit t ≥ `halb` im ganzen Leib und im Kopf (die oberen `kopfAnteil` seiner Höhe).
function strafeMass(bew, still, ohne, W, H, k) {
    const d = (p, c) => ohne[4 * p + c] - still[4 * p + c];
    const leib = (p) => Math.abs(d(p, 0)) + Math.abs(d(p, 1)) + Math.abs(d(p, 2)) >= k.kontrast;
    const y = [];
    for (let p = 0; p < W * H; p++) if (leib(p)) y.push(p / W);
    const z = { leibPx: 0, leib: 0, kopfPx: 0, kopf: 0 };
    for (let p = W; p < W * (H - 1); p++)
        if ([p, p - 1, p + 1, p - W, p + W].every(leib)) {
            let [dd, de] = [0, 0];
            for (let c = 0; c < 3; c++) (dd += d(p, c) ** 2), (de += d(p, c) * (bew[4 * p + c] - still[4 * p + c]));
            const kopf = p / W < y[0] + k.kopfAnteil * (y.at(-1) - y[0]);
            z.leibPx++, (z.leib += de >= k.halb * dd), (z.kopfPx += kopf), (z.kopf += kopf && de >= k.halb * dd);
        }
    return { ...z, leib: z.leib / (z.leibPx || 1), kopf: z.kopf / (z.kopfPx || 1) };
}
// ein Bild mit durchsichtigem (Kopf oder Leib über dem Deckel) oder unsichtbarem Leib
const strafeDurch = (b) => !(b.leibPx >= STRAFE.leibMinPx) || b.kopf > STRAFE.kopfMax || b.leib > STRAFE.leibMax;
// DER ZEUGE EINER DURCHSICHTIGEN PROBE (w28-schirm-steht): was im Bild des Spiels galt, als sie fiel — ob der Leib im Bild davor
// bewegt im Feld stand (`__bewegung` seiner Welt-Matrix: der Stempel des Bilds), die Stufe des Leibs, der Grund des Stands und die
// Zeilen des Schirms. Bis hier nannte K6 nur die Zahl: main 01a6714a fiel in 1 von 16 Läufen mit EINER Pose (A0 Kopf 25,0 % — der Wert
// des Schmuggels ohne getragenen Leib, 25,8 %), zehn bestückte Läufe fingen keinen zweiten; der Täter blieb ungenannt.
const strafeZeuge = (z) => (z ? ` [Feld ${z.feld == null ? "nichts gelesen" : z.feld ? "trägt den Leib" : "OHNE den Leib"} · Leib ${z.istFern ? "fern" : `nah Stufe ${z.nahStufe}`} · Stand „${z.grund}“ Ruhe ${z.ruhe} · ${z.zeilen} Zeilen]` : "");
const strafeZeile = (b) => `${b.seite}${b.probe} Kopf ${pct(b.kopf)} Leib ${pct(b.leib)} (${b.leibPx} px)${strafeDurch(b) || process.env.K6_ZEUGE ? strafeZeuge(b.zeuge) : ""}`; // K6_ZEUGE=1: der Zeuge an jeder Probe
function urteilStrafe(S) {
    if (!S || S.err || !S.traa) return [`Strafe: ${S ? S.err || "ohne zeitliche Auflösung" : "nicht gemessen"}`];
    const an = S.an.filter(strafeDurch);
    return [
        ...(an.length ? [`Strafe: ${an.length} von ${S.an.length} Bildern durchsichtig — ${an.map(strafeZeile).join(" · ")}`] : []),
        ...(S.aus.some(strafeDurch) ? [] : [`Schmuggel ungenannt — ${S.aus.map(strafeZeile).join(" · ")}`]),
        // der Rückstrahl: im Stand ruhig, im Schmuggel (das Raster) springend — sonst EIN Befund mit beiden Zahlen
        ...(S.boden.an > STRAFE.bodenMax || !(S.boden.aus > STRAFE.bodenMax) ? [`Strafe: der Rückstrahl springt ${pct(S.boden.an)} je Bild, das Raster ${pct(S.boden.aus)}`] : []),
    ];
}

// K8 DAS FELD TRÄGT JEDES BEWEGTE DING (`--teile feld`, gate:kamera-leib:echt; bewegungs-feld): Salvi GDC 2016 und AMD FSR 2 („motion
// vectors for all covered pixels“) — die Geschichte folgt nur, wo das Feld die Bewegung des Dings trägt; main 2da17e2e trug in der
// vollen Stadt 0 von 72 und 0 von 92 bewegten Dingen (die Geister-Fläche > 0,04 im Lauf 0,70 / 1,06 % gegen 0,29 / 0,12 % gehalten).
// Je Klasse höchstens `ohneMax` ohne Feld (die Mitte eines Dings kann hinter einem anderen liegen), mindestens `minDinge` bewegte
// Dinge im Bild; der Schmuggel (das Feld ohne die Bewegung der Dinge) muss höchstens `schmuggelMax` tragen.
const FELD = Object.freeze({ dt: 1000 / 60, warm: 45, maxM: 120, minPx: 1, minR: 3, saum: 2, band: [2 / 3, 1.5], ohneMax: 0.2, minDinge: 3, schmuggelMax: 0.1 });
const feldSumme = (z) => Object.entries(z.klassen || {}).filter(([kl]) => kl !== "durchsichtig").reduce(([b, g], [, K]) => [b + K.bewegt, g + K.getragen], [0, 0]);
const feldZeile = (z) => Object.entries(z.klassen || {}).map(([kl, K]) => `${kl} ${K.getragen}/${K.bewegt}`).join(", ");
function urteilFeld(F) {
    if (!F || F.err || !F.traa) return [`Feld: ${F ? F.err || "ohne zeitliche Auflösung" : "nicht gemessen"}`];
    const out = [];
    const [b, g] = feldSumme(F.an);
    const bsp = (z) => (z.beispiele || []).slice(0, 4).map((e) => `${e.kl} „${e.name}“ #${e.i} Weg ${e.soll} px, Feld ${e.gem ?? "—"}`).join(" · ");
    if (!F.an.ziel) out.push(`Feld: der Szenen-Pass trägt kein Ziel „bewegung“ — ${b} von ${b} bewegten Dingen ohne ihre Bewegung (${feldZeile(F.an)})`);
    else {
        if (b < FELD.minDinge) out.push(`Feld: ${b} bewegte Dinge im Bild (Vorbedingung ${FELD.minDinge})`);
        const rot = Object.entries(F.an.klassen).filter(([kl, K]) => kl !== "durchsichtig" && K.bewegt - K.getragen > FELD.ohneMax * K.bewegt);
        if (rot.length) out.push(`Feld: ${rot.map(([kl, K]) => `${kl} ${K.bewegt - K.getragen} von ${K.bewegt}`).join(", ")} ohne ihre Bewegung — ${bsp(F.an)}`);
    }
    const [bs, gs] = feldSumme(F.aus || {});
    if (F.an.ziel && !(bs >= FELD.minDinge && gs <= FELD.schmuggelMax * bs)) out.push(`Schmuggel ungenannt — ${gs} von ${bs} getragen (${feldZeile(F.aus || {})})`);
    return out;
}

// ── K6 DER LEIB IM SEITWÄRTSGANG IN DER SEITE ── der Spieler am Prüfplatz, Third, der Blick des Messorts; der Platz steht über den
// Ort-Takt (`_genesisOrt`: der Dorf-Zug ruht in der Linse, dasselbe Glied wie Spiel-Takt und Werkbank), der Leib in seiner feinen
// Stufe (das Buch der Foundry trägt seinen Guss). Je Stand (`an`: das Spiel, `aus`: der Schmuggel, das Feld ohne die Bewegung der Dinge) und Seite
// die Takte des Spiels mit gedrückter Taste; je Probe das Bild des Spiels (der nächste gerenderte Takt in ein Ausgabe-Ziel, mit
// seiner Geschichte), dann dieselbe Pose stehend und ohne Leib (die Aufnahme; die Haupt-Kamera ohne seine Ebene 0, der Schatten bleibt).
async function leibStrafe(k) {
    const [st, mass] = [r.state, (0, eval)(`(${k.mass})`)];
    const rend = st.renderer;
    await r._foundryAwaitBook(45000);
    r.setCameraMode("third");
    [st.yaw, st.pitch] = [Math.atan2(k.blick.x - k.x, k.blick.z - k.z), 0];
    let t = performance.now();
    const bild = (dt) => new Promise(requestAnimationFrame).then(() => (r._genesisOrt(st.playerMesh.position), r._gameLoopTick(dt ? (t += dt) : (t = performance.now()))));
    const steht = (g = st.playerMesh.userData._gelenk) => st.worldMeta.genesisOrt?.steht && g && !g.istFern && g.nahStufe !== 1;
    for (let i = 0; i < 1800 && !steht(); i++) await bild();
    if (!steht()) throw new Error("Prüfplatz/Leib steht nicht");
    await __weltStehtNach(() => r._gameLoopTick(performance.now()));
    if (!st.traaNode) return { traa: false };
    __buehne();
    const [W, H] = rend.getDrawingBufferSize(new THREE.Vector2()).toArray();
    const schuss = async () => (await __ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8;
    const [out, RS] = [{ traa: true, an: [], aus: [], boden: { an: 0, aus: 0 } }, AnazhRealm.RUECKSTRAHL];
    // der Schmuggel: jede Welt-Matrix ohne Vor (kein Stempel), jedes Skelett mit dem Vor gleich dem Jetzt — das Feld trägt nur die Kamera
    const [vorWelt, knochen] = [AnazhRealm._bewegungVorWelt, AnazhRealm._bewegungKnochen];
    const ohneVorWelt = (o, aus) => ((aus.copy(o.matrixWorld), (aus.elements[3] = 0)));
    // der Stand des Felds am Leib: das erste seiner Meshes, das eine Welt-Matrix mit Stempel trägt (`_bewegungVorWelt`)
    const __leibBewegung = (pm, b = null) => (pm.traverse((n) => (b = b || (n.isMesh && n.__bewegung) || null)), b);
    const ohneKnochen = (sk, id) => (knochen(sk, id), sk.previousBoneMatrices && sk.previousBoneMatrices.set(sk.boneMatrices));
    for (const stand of ["an", "aus"])
        // je Stand zuerst der Leib (n < 2, vom Start des Stands wie bis w23-k6-flimmern), dann DER RÜCKSTRAHL IM GANG (n ≥ 2)
        for (const [n, seite] of ["KeyA", "KeyD", "KeyA", "KeyD"].entries()) {
            // der Schmuggel trägt dazu das Raster von vor w21-laub-unten, ohne die Ebenheit: der Pass baut neu mit dem Gesetz, das gilt
            // (sein Ziel bleibt, die Lesung nimmt die erste Kachel und den Texel daneben)
            if (stand === "aus") (AnazhRealm._bewegungVorWelt = ohneVorWelt), (AnazhRealm._bewegungKnochen = ohneKnochen), (AnazhRealm.RUECKSTRAHL = { ...RS, kacheln: [1, 1], dichte: 12, ebenRel: 1e9 }), (st.rueckstrahlPass = null);
            const taste = (art) => dispatchEvent(new KeyboardEvent(art, { bubbles: true, code: seite, key: seite[3].toLowerCase() }));
            taste("keydown");
            // Der Leib: der Anlauf, dann `je` Proben im Abstand von `zwischen` Takten des Spiels. Der Rückstrahl: der Anlauf (`warm`: der
            // Wechsel des Passes, der Schritt aus dem Stand, die erste Messung nach dem letzten Schuss), dann `bodenBilder` gezählte
            // Bilder; jeder Takt rechnet den Versatz der zeitlichen Auflösung (`_jitterIndex`) fort, der nächste zeichnet wieder im selben
            for (let j = 0; j < k.je; j++) {
                for (let i = 0, b0, b, v; i < (j ? k.zwischen : k.warm + (n > 1) * k.bodenBilder); i++, b0 = b) {
                    v = st.traaNode._jitterIndex;
                    await bild(k.dt);
                    if (n < 2) continue;
                    st.traaNode._jitterIndex = v;
                    b = luma709(st.rueckstrahlLeser.boden.value.toArray());
                    if (i > k.warm) out.boden[stand] = Math.max(out.boden[stand], Math.abs(b / b0 - 1));
                }
                if (n > 1) break;
                const rt = __messZiel(W, H);
                rend.setOutputRenderTarget(rt);
                for (let i = 0, g0 = r._gpuLeine.gerendert; i < 20 && r._gpuLeine.gerendert === g0; i++) await bild(k.dt);
                rend.setOutputRenderTarget(null);
                rend.setRenderTarget(null);
                // der Zeuge des Bilds des Spiels (vor der Aufnahme: sie zeichnet den Leib stehend und ohne ihn)
                const zeuge = ((b, g, Ws) => ({ feld: b ? b.stempel > 0 : null, istFern: !!(g && g.istFern), nahStufe: g ? g.nahStufe : null, grund: Ws.grund || null, ruhe: Ws.ruhe, zeilen: r._schirm().hoehe }))(__leibBewegung(st.playerMesh), st.playerMesh.userData._gelenk, r._weltStand || {});
                const [bew, still, weg] = [await __zielLesen(rt, W, H), await schuss(), []];
                rt.dispose();
                st.playerMesh.traverse((n) => n.isMesh && n.layers.mask & 1 && weg.push(n) && (n.layers.mask ^= 1));
                const ohne = await schuss();
                for (const n of weg) n.layers.mask ^= 1;
                st._traaR.neu = true; // die Geschichte ohne Leib aus dem Schuss fällt
                out[stand].push({ seite: seite[3], probe: j, zeuge, ...mass(bew, still, ohne, W, H, k) });
            }
            taste("keyup");
            [AnazhRealm._bewegungVorWelt, AnazhRealm._bewegungKnochen] = [vorWelt, knochen];
        }
    [AnazhRealm.RUECKSTRAHL, st.rueckstrahlPass] = [RS, null];
    return out;
}

// ── K7 DAS GEHOBENE AUGE (same.massstab.spanne#1, `--teile steig`) ── die Sicht fragt die Welt als FUNKTION der Adresse. An der
// Mess-Wiese je Adresse des Fächers der Station (20 Saaten `same.massstab.spanne-s1-<i>` und die geladene) der Grund aus dem EINEN
// Leser des Auges (`_augeAn`: die Lage der Saat, `_gelaende(saat)`) und die Zeit seines Gesetzes von 0,5 auf 700 m (`_augeSchritt`);
// die geladene Saat aus `lageGrund` gleich der lebenden Sicht ohne Erdbau (`_terrainSaatY`). Dann der FLUG im Takt des Spiels
// (60 Hz): die Taste des Verbs `steigen` aus der Tasten-Tafel des Spielers, gedrückt über den Hörer des Fensters (→ `_verbTaste` →
// `_verbTafelSammeln` → `_augeHeben`), bis das Auge 700 m über dem Grund steht; dann sinkt es Stufe für Stufe (STEIG.stufen, zuletzt
// der Leib), je Stufe `bilder` stille Takte: Bildzeit p50/p95, Speicher, Chunks, gezeichnete Meshes und Dreiecke — die Kosten hängen
// an Schirm und Änderung, nie an der Höhe: keine Stufe kostet mehr als der Leib. Der Schmuggel in derselben Welt: das Auge ohne
// Hub (`_augeHeben` gibt den Leib zurück — der Stand vor spanne-auge) und die Lage nur der geladenen Saat (`_gelaende` ohne Saat,
// der Stand von gelaende-boden vor spanne-auge) — die Linse nennt beide.
const STEIG = Object.freeze({ zielM: 700, sollS: 30, startM: 0.5, saaten: 20, praefix: "same.massstab.spanne-s1-", stufen: [2000, 700, 70, 7, 0], bilder: 120, hubS: 3, hubM: 1, msFaktor: 2, msPlusMs: 1, werkFaktor: 1.1, gleichM: 1e-6 });
function urteilSteig(S) {
    if (!S || S.err) return [`Steig: ${S ? S.err : "nicht gemessen"}`];
    const out = [];
    // der Fächer: jede Adresse trägt ihren Grund (endlich) und ihre Zeit; die Gründe sind so viele wie die Saaten
    const F = S.faecher || [];
    const traegt = F.filter((a) => Number.isFinite(a.grund) && Number.isFinite(a.steig_s));
    if (traegt.length < STEIG.saaten + 1) out.push(`Steig Fächer: ${traegt.length} von ${STEIG.saaten + 1} Adressen tragen Grund und Gesetz — ${F.filter((a) => !traegt.includes(a)).slice(0, 3).map((a) => `${a.saat}: ${a.fehler || "kein Grund"}`).join(" · ")}`);
    const verschieden = new Set(traegt.map((a) => a.grund.toFixed(6))).size;
    if (traegt.length && verschieden < traegt.length) out.push(`Steig Fächer: ${verschieden} verschiedene Gründe an ${traegt.length} Adressen (die Lage folgt der Saat nicht)`);
    const lahm = traegt.filter((a) => a.steig_s > STEIG.sollS);
    if (lahm.length) out.push(`Steig Fächer: das Gesetz braucht ${lahm[0].steig_s} s von ${STEIG.startM} auf ${STEIG.zielM} m (Soll ≤ ${STEIG.sollS} s) an ${lahm.length} Adressen`);
    if (!(Number.isFinite(S.gleichM) && S.gleichM <= STEIG.gleichM)) out.push(`Steig Saat: die geladene Saat aus \`lageGrund\` weicht der lebenden Sicht um ${S.gleichM} m`);
    // der Flug im Takt des Spiels
    const f = S.flug;
    if (!f || !f.taste) out.push("Steig: keine Taste trägt das Verb ‚steigen‘ (die Tasten-Tafel des Spielers)");
    else if (!(f.hubM >= STEIG.hubM)) out.push(`Steig: das Auge hebt sich in ${STEIG.hubS} s um ${f.hubM} m (Taste ${f.taste}, Soll ≥ ${STEIG.hubM} m)`);
    else if (!(f.t700 != null && f.t700 <= STEIG.sollS)) out.push(`Steig: das Auge steht ${f.t700 == null ? `nach ${STEIG.sollS} s auf ${f.ende} m` : `erst nach ${f.t700} s`} statt ${STEIG.zielM} m in ${STEIG.sollS} s`);
    // die Kosten je Stufe gegen den Leib — vor dem Flug und nach ihm (die letzte Stufe) gemessen, je Maß das größere: die Welt
    // lebt weiter, während das Auge fliegt (Strom, Wetter), die Klammer trennt ihre Zeit von der Höhe. Die Kreaturen zählen für
    // sich, JE LEBENDEM Leib (`st.creatures`): ihre Zahl ist Änderung der Welt (Geburt, Wanderung), nie Höhe. Bis hier zählten
    // ihre Meshes in der Welt: am 30.11. wuchs die Mess-Wiese während des Flugs von 3 auf 11 Leiber (die Wölfe 23 → 48 Meshes),
    // an der letzten Stufe faltete der Tier-Satz drei davon — die Klammer hielt die Zeit nicht (CI 639c9ddc „7 m: 184 Meshes
    // (Leib 167)“, lokal an 8fa22125 und 639c9ddc dasselbe Wachstum, grün je nach Lauf). Ein Leib, der in der Höhe mehr kostet,
    // bleibt ROT: Meshes und Dreiecke je lebendem Leib gegen die des Leibs.
    const K = S.kosten || [];
    if (K.length < STEIG.stufen.length) out.push(`Steig Kosten: ${K.length} von ${STEIG.stufen.length} Stufen gemessen`);
    else if (!S.leibVorher) out.push("Steig Kosten: der Leib vor dem Flug ungemessen");
    else if (![S.leibVorher, ...K].every((k) => Number.isFinite(k.leiber) && Number.isFinite(k.leibMeshes)))
        out.push("Steig Kosten: die Leiber je Stufe ungezählt (die Welt ohne sie ist nicht zu trennen)");
    else {
        const [L1, L2] = [S.leibVorher, K[K.length - 1]];
        const je = (k, m) => k[m] / Math.max(1, k.leiber);
        const leib = Object.fromEntries(["p50", "mtris", "meshes", "chunks"].map((m) => [m, Math.max(L1[m], L2[m])]));
        for (const m of ["leibMeshes", "leibMtris"]) leib[m] = +Math.max(je(L1, m), je(L2, m)).toFixed(4);
        for (const k of K.slice(0, -1)) {
            const zuviel = [
                k.p50 > STEIG.msFaktor * leib.p50 + STEIG.msPlusMs && `Bild p50 ${k.p50} ms (Leib ${leib.p50})`,
                k.mtris > STEIG.werkFaktor * leib.mtris && `${k.mtris} Mio. Dreiecke (Leib ${leib.mtris})`,
                k.meshes > STEIG.werkFaktor * leib.meshes && `${k.meshes} Meshes (Leib ${leib.meshes})`,
                k.chunks > STEIG.werkFaktor * leib.chunks && `${k.chunks} Chunks (Leib ${leib.chunks})`,
                je(k, "leibMeshes") > STEIG.werkFaktor * leib.leibMeshes && `${+je(k, "leibMeshes").toFixed(2)} Meshes je Kreatur (${k.leiber} Leiber; Leib ${leib.leibMeshes})`,
                je(k, "leibMtris") > STEIG.werkFaktor * leib.leibMtris && `${+je(k, "leibMtris").toFixed(4)} Mio. Dreiecke je Kreatur (${k.leiber} Leiber; Leib ${leib.leibMtris})`,
            ].filter(Boolean);
            if (zuviel.length) out.push(`Steig Kosten ${k.h} m: ${zuviel.join(" · ")}`);
        }
    }
    // der Schmuggel: dieselbe Linse nennt das Auge ohne Hub und die Lage nur der geladenen Saat
    const sm = S.schmuggel || {};
    if (!(sm.flug && Number.isFinite(sm.flug.hubM) && sm.flug.hubM < STEIG.hubM)) out.push(`Schmuggel: das Auge ohne Hub bleibt ungenannt (${sm.flug ? sm.flug.hubM : "—"} m in ${STEIG.hubS} s)`);
    if (!(Number.isFinite(sm.verschieden) && sm.verschieden < STEIG.saaten + 1)) out.push(`Schmuggel: die Lage nur der geladenen Saat bleibt ungenannt (${sm.verschieden ?? "—"} verschiedene Gründe)`);
    return out;
}
const steigZeile = (S) => (S && S.kosten ? [S.leibVorher, ...S.kosten].filter(Boolean).map((k) => `${k.h} m: p50 ${k.p50} · p95 ${k.p95} ms · ${k.heapMB} MB · ${k.chunks} Chunks · ${k.meshes} Meshes · ${k.mtris} Mio. Dreiecke · ${k.leiber} Leiber ${k.leibMeshes} Meshes`).join(" | ") : "");
async function leibSteig(k) {
    const st = r.state;
    const pm = st.playerMesh.position;
    const G = globalThis.__gelaendeCore;
    const saat = st.worldMeta.seed;
    const out = {};
    // 1 · der Fächer der Station: der Grund an der Wiese je Saat aus dem Leser des Auges, die Zeit seines Gesetzes
    const saaten = Array.from({ length: k.saaten }, (_, i) => k.praefix + (i + 1)).concat([saat]);
    const faecher = () =>
        saaten.map((sa) => {
            try {
                if (typeof r._augeAn !== "function" || typeof r._augeSchritt !== "function") throw new Error("kein Leser der Adresse (`_augeAn`, `_augeSchritt`)");
                let [a, n] = [k.startM, 0];
                while (a < k.zielM && n < 60 * 120) (a = r._augeSchritt(a, 1, 1 / 60)), n++;
                return { saat: sa, grund: r._augeAn(sa, k.x, k.z, 0), steig_s: a >= k.zielM ? +(n / 60).toFixed(2) : null };
            } catch (e) {
                return { saat: sa, fehler: String(e.message).slice(0, 140) };
            }
        });
    out.faecher = faecher();
    const L0 = G.lageGrund(saat, SimplexNoise);
    out.gleichM = 0;
    for (let i = 0; i < 64; i++) {
        const [x, z] = [k.x + Math.cos(i * 2.4) * 40 * i, k.z + Math.sin(i * 2.4) * 40 * i];
        out.gleichM = Math.max(out.gleichM, Math.abs(G.hoehe(L0, x, z, true) - r._terrainSaatY(x, z, true)));
    }
    // 2 · der Leib an der Wiese (wie `L.fuss`), das Weltbild steht; der Takt der Linse (60 Hz), je zehn Takte ein Atem für die Fäden
    // (ein verschachtelter Zeitgeber wartet ≥ 4 ms: je Takt ein Atem kostete die Linse 10 s Warten)
    r.setCameraMode("first");
    let [tMs, nT] = [performance.now(), 0];
    const tick = async (n = 1) => {
        for (let i = 0; i < n; i++) {
            tMs += 1000 / 60;
            r._gameLoopTick(tMs);
            if (++nT % 10 === 0) await sleep(0);
        }
    };
    const y = r.getTerrainHeightAt(k.x, k.z);
    pm.set(k.x, y + r.constructor.PLAYER_FOOT_OFFSET + 0.02, k.z);
    [st._kapselTraegerY, st._kapselStruktur, st.yaw, st.pitch] = [y, false, Math.atan2(k.blick.x - k.x, k.blick.z - k.z), -0.15];
    for (let n = 0; n < 80; n++) {
        await tick(10);
        if (n > 6 && !r._weltbildFehlt(true).length) break;
    }
    const auge = () => st.camera.position.y - r.getTerrainHeightAt(st.camera.position.x, st.camera.position.z);
    const taste = AnazhRealm._tastenListe(st.keybindings && st.keybindings.steigen)[0] || null;
    const sinkTaste = AnazhRealm._tastenListe(st.keybindings && st.keybindings.sinken)[0] || null;
    const druck = (art, code) => code && dispatchEvent(new KeyboardEvent(art, { bubbles: true, code, key: code.slice(-1).toLowerCase() }));
    // der Flug: die Taste gehalten, bis 700 m stehen oder `fristS` verstrich; `hubM` nach `hubS`
    const flug = async (fristS) => {
        const f = { taste, a0: +auge().toFixed(2), hubM: null, t700: null, kurve: [] };
        if (!taste) return f;
        druck("keydown", taste);
        for (let i = 1; i <= fristS * 60; i++) {
            await tick();
            const a = auge();
            if (i === k.hubS * 60) f.hubM = +(a - f.a0).toFixed(2);
            if (i % 60 === 0) f.kurve.push(+a.toFixed(1));
            if (a >= k.zielM) {
                f.t700 = +(i / 60).toFixed(2);
                break;
            }
        }
        druck("keyup", taste);
        f.ende = +auge().toFixed(1);
        if (f.hubM == null) f.hubM = +(f.ende - f.a0).toFixed(2);
        return f;
    };
    // die Kosten einer Stufe: `bilder` stille Takte nach einer Sekunde Ruhe — Bildzeit, Speicher, Chunks, gezeichnete Werke
    const mem = () => (performance.memory ? performance.memory.usedJSHeapSize : 0);
    const werk = () => {
        const leibe = new Set(st.creatures || []);
        let [tris, meshes, leibTris, leibMeshes] = [0, 0, 0, 0];
        st.scene.traverseVisible((m) => {
            if (!m.isMesh || !m.geometry) return;
            const g = m.geometry;
            const t = ((g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3) * (m.isInstancedMesh ? m.count : 1);
            let o = m;
            while (o && !leibe.has(o)) o = o.parent;
            if (o) [leibMeshes, leibTris] = [leibMeshes + 1, leibTris + t];
            else [meshes, tris] = [meshes + 1, tris + t];
        });
        return { meshes, mtris: +(tris / 1e6).toFixed(3), leiber: leibe.size, leibMeshes, leibMtris: +(leibTris / 1e6).toFixed(4) };
    };
    const kosten = async () => {
        await tick(30);
        const ms = [];
        for (let i = 0; i < k.bilder; i++) {
            tMs += 1000 / 60;
            const t0 = performance.now();
            r._gameLoopTick(tMs);
            ms.push(performance.now() - t0);
            if (i % 10 === 9) await sleep(0);
        }
        ms.sort((u, v) => u - v);
        return { h: +auge().toFixed(1), p50: +rang(ms).toFixed(2), p95: +rang(ms, 0.95).toFixed(2), heapMB: +(mem() / 1048576).toFixed(1), chunks: st.voxelChunks.size, ...werk() };
    };
    // der Leib vor dem Flug, wenn das Gezeichnete steht (nach drei Sekunden eine ohne 2 % Wandel: die Nah-Kacheln der Ankunft gehen,
    // wenn die Fäden liefern — hier je Takt ein Atem, sonst steht das Gezeichnete nur, weil nichts landet)
    for (let n = 0, w0 = werk(), w; n < 20; n++, w0 = w) {
        for (let i = 0; i < 60; i++) (tMs += 1000 / 60), r._gameLoopTick(tMs), await sleep(0);
        w = werk();
        if (n >= 2 && Math.abs(w.mtris - w0.mtris) <= 0.02 * w0.mtris && Math.abs(w.meshes - w0.meshes) <= 0.02 * w0.meshes) break;
    }
    out.leibVorher = await kosten();
    // 3 · der Schmuggel zuerst (das Auge am Leib): das Auge ohne Hub, die Lage nur der geladenen Saat
    const P = Object.getPrototypeOf(r);
    r._augeHeben = (x, z, y0) => y0;
    const smFlug = await flug(k.hubS);
    delete r._augeHeben;
    r._gelaende = function () {
        return P._gelaende.call(this);
    };
    const smF = faecher();
    delete r._gelaende;
    out.schmuggel = { flug: smFlug, verschieden: new Set(smF.filter((a) => Number.isFinite(a.grund)).map((a) => a.grund.toFixed(6))).size };
    // 4 · der Flug des Spiels, dann die Kosten je Stufe: hinab mit `sinken`, `bilder` stille Takte gemessen
    out.flug = await flug(k.sollS);
    if (out.flug.t700 != null) {
        druck("keydown", taste);
        for (let n = 0; auge() < k.stufen[0] - 1 && n < 60 * 10; n++) await tick();
        druck("keyup", taste);
    }
    out.kosten = [];
    for (const h of out.flug.t700 != null ? k.stufen : []) {
        druck("keydown", sinkTaste);
        for (let n = 0; (h > 0 ? auge() > h : st.augeHoehe > 0) && n < 60 * 40; n++) await tick();
        druck("keyup", sinkTaste);
        out.kosten.push(await kosten());
    }
    return out;
}

// ── K8 DAS FELD TRÄGT JEDES BEWEGTE DING IN DER SEITE ── am Prüfplatz geht der Spieler seitwärts, die Welt lebt im Takt des Spiels;
// nach dem Anlauf zwei gerenderte Takte: je sichtbarem Ding (jede Instanz, jedes Mesh; Punkte die Mitte und jedes Gelenk einer Haut)
// der Weg seines am weitesten ziehenden Punkts zwischen den beiden Bildern unter der Kamera des zweiten in Pixeln (`soll`, ab `minPx`,
// das Ding deckt im Radius mindestens `minR` Pixel), dazu das Ziel `bewegung` des Szenen-Passes um diesen Punkt (± `saum` Pixel,
// `gem`). Getragen ist ein Ding, dessen Feld dort in Richtung und Länge (`band`, ⅔ … 1,5) seinem Weg folgt — eine Haut, die ihren Schritt doppelt zählte (W_vor auf die
// Knochen der Welt, K6 Kopf 7,4 %), lag bei 2 und hieß im Band ½ … 2 noch getragen; am Kopf Radeon stadt-voll 0,91–1,14 (27 von 29). Je Stand: `an` das Spiel, `aus` der Schmuggel (der Stempel des Bilds steht neben jedem Vor,
// die Knochen ohne Vor — jedes Ding mit Bewegung 0, der Stand vor bewegungs-feld). Ein Stoff mit Mischung schreibt keine Bewegung
// (die Deckung 0 des Eintrags): er zählt eigen als `durchsichtig`.
async function feldZensus(k) {
    const [st, T] = [r.state, THREE];
    const rend = st.renderer;
    await r._foundryAwaitBook(45000);
    r.setCameraMode("third");
    [st.yaw, st.pitch] = [Math.atan2(k.blick.x - k.x, k.blick.z - k.z), 0];
    if (!st.traaNode) return { traa: false };
    let t = performance.now();
    const bild = async () => {
        for (let i = 0, g0 = r._gpuLeine.gerendert; i < 20 && r._gpuLeine.gerendert === g0; i++)
            await new Promise(requestAnimationFrame).then(() => (r._genesisOrt(st.playerMesh.position), r._gameLoopTick((t += k.dt))));
    };
    for (let i = 0; i < 600 && !st.worldMeta.genesisOrt?.steht; i++) await bild();
    if (!st.worldMeta.genesisOrt?.steht) throw new Error("Prüfplatz steht nicht");
    const kopf = (o3) => { const n = []; for (let x = o3; x && n.length < 4; x = x.parent) if (x.name) n.push(x.name); return n.join("<") || o3.type; };
    const klasse = (s) => (/leib|spieler|player/i.test(s) ? "leib" : /bewohner|mensch|buerger|haut|koerper/i.test(s) ? "mensch" : /wagen|fahr|karren|kutsche|rad|achse|verkehr|zug|walze/i.test(s) ? "wagen" : /kreatur|tier|fauna|vogel|wolf|hirsch|fisch|herde|schwarm/i.test(s) ? "kreatur" : "andere");
    const sichtbar = (o3) => { for (let x = o3; x; x = x.parent) if (x.visible === false) return false; return true; };
    const durch = (x) => [].concat(x.material || []).some((m) => m && m.transparent === true);
    const [v, mi] = [new T.Vector3(), new T.Matrix4()];
    const imLeib = new Set();
    st.playerMesh.traverse((n) => imLeib.add(n));
    // je Ding seine Punkte: die Mitte (Instanz: unter ihrer Matrix) und je Knochen der Haut sein Gelenk; dazu sein Radius
    const schnapp = () => {
        const L = new Map();
        st.scene.updateMatrixWorld();
        st.scene.traverse((x) => {
            // der Zeichner einer Senke zeichnet ihre Instanzen (gezählt an der Senke)
            if (!x.isMesh || x.isInstanzZeichner || !x.geometry || !sichtbar(x)) return;
            const g = x.geometry;
            if (!g.boundingSphere) g.computeBoundingSphere();
            const [c, rad] = g.boundingSphere ? [g.boundingSphere.center, g.boundingSphere.radius] : [new T.Vector3(), 0];
            const A = x.instanceMatrix && x.instanceMatrix.array;
            const n = A ? Math.min(x.count | 0, A.length / 16) : 1;
            if (!(n > 0)) return;
            const knochen = x.isSkinnedMesh && x.skeleton ? x.skeleton.bones : [];
            const je = 1 + knochen.length;
            const [P, R] = [new Float64Array(n * je * 3), new Float64Array(n)];
            for (let i = 0; i < n; i++) {
                mi.copy(x.matrixWorld);
                if (A) mi.multiply(new T.Matrix4().fromArray(A, i * 16));
                R[i] = rad * mi.getMaxScaleOnAxis();
                v.copy(c).applyMatrix4(mi);
                [P[i * je * 3], P[i * je * 3 + 1], P[i * je * 3 + 2]] = [v.x, v.y, v.z];
                for (let j = 0; j < knochen.length; j++) {
                    v.setFromMatrixPosition(knochen[j].matrixWorld);
                    [P[(i * je + 1 + j) * 3], P[(i * je + 1 + j) * 3 + 1], P[(i * je + 1 + j) * 3 + 2]] = [v.x, v.y, v.z];
                }
            }
            L.set(x, { P, R, n, je, name: (imLeib.has(x) ? "leib:" : "") + kopf(x), durch: durch(x) });
        });
        return L;
    };
    const halb = (q) => { const [s, e, f] = [q & 0x8000 ? -1 : 1, (q >> 10) & 31, q & 1023]; return e === 0 ? s * 6.103515625e-5 * (f / 1024) : e === 31 ? NaN : s * 2 ** (e - 15) * (1 + f / 1024); };
    // die Lage jedes Dings, wie das Bild sie zeichnet: am Stempel des Bilds (`_traaReprojektion`, nach Takt und Schatten, vor dem
    // Szenen-Pass) — ein Schreiber im halben Takt zieht zwischen zwei Bildern nicht, die Lage nach dem Takt nennte ihn bewegt
    const [U, knochen] = [AnazhRealm._bewegungUniformen ? AnazhRealm._bewegungUniformen() : null, AnazhRealm._bewegungKnochen];
    const proto = Object.getPrototypeOf(r)._traaReprojektion;
    let [lagen, schmuggel, nr] = [[], false, 0];
    r._traaReprojektion = function () {
        proto.call(this);
        if (schmuggel && U) U.bild.value = -7;
        lagen.push({ bild: ++nr, S: schnapp() });
        if (lagen.length > 2) lagen.shift();
    };
    const zensus = async () => {
        lagen = [];
        await bild();
        await bild();
        if (lagen.length < 2 || lagen[1].bild !== lagen[0].bild + 1) throw new Error("zwei Bilder in Folge fehlen");
        const [S0, S1] = [lagen[0].S, lagen[1].S];
        const rt = st.scenePass && st.scenePass.renderTarget;
        const [W, H] = rt ? [rt.width, rt.height] : [1, 1];
        const ib = rt ? rt.textures.findIndex((x) => x.name === "bewegung") : -1;
        let feld = null;
        if (ib >= 0) {
            // rg16f: 2 Kanäle; WebGPU kopiert jede Zeile auf 256 Byte ausgerichtet (wie `__zielLesen`) — bei W · 4 ∤ 256 lag
            // ohne den Schritt jede Zeile versetzt (Radeon 1440 Pixel: 32 Pixel je Zeile, ab der Bildmitte las der Zensus ein
            // fremdes Ding)
            const px = await rend.readRenderTargetPixelsAsync(rt, 0, 0, W, H, ib);
            const [kan, B] = [2, px.BYTES_PER_ELEMENT];
            const zeile = px.length > W * H * kan ? (Math.ceil((W * kan * B) / 256) * 256) / B : W * kan;
            feld = { px, kan, zeile, f: px.constructor.name === "Uint16Array" ? halb : (q) => q };
        }
        const oben = rend.coordinateSystem === T.WebGPUCoordinateSystem;
        const kam = st.camera;
        const pv = new T.Matrix4().multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse);
        const fy = kam.projectionMatrix.elements[5]; // cot(fov/2): der Radius eines Dings im Abstand d deckt R · fy / d · H/2 Pixel
        const lies = (px, py) => {
            const j = (oben ? H - 1 - py : py) * feld.zeile + px * feld.kan;
            return [feld.f(feld.px[j]) * 0.5 * W, feld.f(feld.px[j + 1]) * 0.5 * H];
        };
        const z = { ziel: ib >= 0, W, H, klassen: {}, beispiele: [], sprung: 0 };
        const [n0, n1] = [new T.Vector3(), new T.Vector3()];
        // das Fenster wächst mit dem Weg (höchstens 12 Pixel): ein schneller Leib liegt im Bild bis zu einem Weg neben der Lage
        // am Stempel (Radeon stadt-voll, 19,7 m, Weg 9,6 Pixel: sein Feld 10 Pixel daneben, im Saum von 2 nichts)
        const imBand = (pt) => {
            const s = Math.min(12, Math.max(k.saum, Math.ceil(pt.lang)));
            for (let dy = -s; feld && dy <= s; dy++)
                for (let dx = -s; dx <= s; dx++) {
                    const [mx, my] = lies(Math.min(W - 1, Math.max(0, pt.px + dx)), Math.min(H - 1, Math.max(0, pt.py + dy)));
                    const proj = (mx * pt.ex + my * pt.ey) / (pt.lang * pt.lang);
                    if (proj > k.band[0] && proj < k.band[1]) return [+mx.toFixed(2), +my.toFixed(2)];
                }
            return null;
        };
        for (const [x, b] of S1) {
            const a = S0.get(x);
            if (!a || a.n !== b.n || a.je !== b.je) continue;
            const kl = b.durch ? "durchsichtig" : klasse(b.name);
            for (let i = 0; i < b.n; i++) {
                // der Punkt des Dings, der am weitesten zieht (die Mitte, ein Gelenk) — streng: ein Gelenk ohne Vor fällt, auch wenn die
                // Mitte trägt. Hinter fremder Deckung liest er das Feld des Deckenden (Radeon stadt-voll: das Rad des Lieferwagens hinter
                // einem Passanten); die Tiefe des Szenen-Passes las das Rück-Lesen 0 (465 von 465 Punkten), darum trägt `ohneMax` die Deckung
                const pts = [];
                for (let j = 0; j < b.je; j++) {
                    const q = (i * b.je + j) * 3;
                    n1.set(b.P[q], b.P[q + 1], b.P[q + 2]).applyMatrix4(pv);
                    if (Math.abs(n1.z) > 1 || Math.abs(n1.x) > 0.97 || Math.abs(n1.y) > 0.97) continue;
                    n0.set(a.P[q], a.P[q + 1], a.P[q + 2]).applyMatrix4(pv);
                    const [ex, ey] = [(n1.x - n0.x) * 0.5 * W, (n1.y - n0.y) * 0.5 * H];
                    pts.push({ lang: Math.hypot(ex, ey), ex, ey, px: Math.floor((n1.x * 0.5 + 0.5) * W), py: Math.floor((n1.y * 0.5 + 0.5) * H), q });
                }
                if (!pts.length) continue;
                pts.sort((p, q) => q.lang - p.lang);
                const w = pts[0];
                if (w.lang < k.minPx) continue;
                const d = Math.hypot(b.P[w.q] - kam.position.x, b.P[w.q + 1] - kam.position.y, b.P[w.q + 2] - kam.position.z);
                if (d > k.maxM || (b.R[i] * fy) / Math.max(d, 1e-3) * 0.5 * H < k.minR) continue;
                // ein Sprung (der Platz einer Instanz nimmt ein anderes Ding — Radeon: 767 Pixel in einem Bild) ist keine Bewegung,
                // die Geschichte ist dort neu
                if (w.lang > W / 8) {
                    z.sprung++;
                    continue;
                }
                const gem = imBand(w);
                const ok = !!gem;
                const K = (z.klassen[kl] ||= { bewegt: 0, getragen: 0 });
                K.bewegt++;
                K.getragen += ok;
                if (!ok && z.beispiele.length < 12) z.beispiele.push({ kl, name: b.name.slice(0, 48), i, d: +d.toFixed(1), soll: [+w.ex.toFixed(2), +w.ey.toFixed(2)], gem });
            }
        }
        return z;
    };
    const taste = (art) => dispatchEvent(new KeyboardEvent(art, { bubbles: true, code: "KeyA", key: "a" }));
    const out = { traa: true };
    for (const stand of ["an", "aus"]) {
        // der Schmuggel: nach jedem Stempel des Bilds trägt die Uniform einen fremden (jedes Vor gilt als alt), die Knochen ohne Vor
        if (stand === "aus") {
            schmuggel = true;
            if (knochen) AnazhRealm._bewegungKnochen = (sk, id) => (knochen(sk, id), sk.previousBoneMatrices && sk.previousBoneMatrices.set(sk.boneMatrices));
        }
        taste("keydown");
        for (let i = 0; i < k.warm; i++) await bild();
        out[stand] = await zensus();
        taste("keyup");
        schmuggel = false;
        if (knochen) AnazhRealm._bewegungKnochen = knochen;
    }
    delete r._traaReprojektion;
    for (let i = 0; i < k.warm; i++) await bild();
    return out;
}

// ── DIE PROBE DES LEIBS IN DER SEITE (installiert je Boot) ──
function leibInstall(cfg) {
    const R = cfg.R;
    const L = (window.__kamLeib = {});
    let T = 5000;
    // die Kosten: die Feld-Proben eines Aufrufs (der Zähler auf `_fieldDensityAt`, danach fällt er)
    L.proben = [];
    L.zaehle = (fn) => {
        let n = 0;
        r._fieldDensityAt = function (...a) {
            n++;
            return Object.getPrototypeOf(r)._fieldDensityAt.apply(this, a);
        };
        try {
            fn();
        } finally {
            delete r._fieldDensityAt;
        }
        L.proben.push(n);
        return n;
    };
    // der Ruf beim Namen (D3c, statt des Rumpf-TEXTS): fn ruft ziel[k] (mit `wenn`: nur Rufe, deren Argumente es erfüllen)
    L.ruft = (fn, ziel, k, wenn) => {
        const alt = ziel[k];
        let n = 0;
        const zurueck = leihe(ziel, { [k]: function (...a) { if (!wenn || wenn(...a)) n++; return alt.apply(this, a); } });
        try { fn(); } finally { zurueck(); }
        return n > 0;
    };
    L.ruhig = (n) => {
        for (let i = 0; i < (n || 10); i++) r._loopCamera((T += 0.1));
    };
    L.tick = (n, ms) => __takte(n, ms);
    // reißt der Deckel, nennt sein Wurf die Lücken des Weltbilds (`__deckel`)
    L.steht = async (ms) => {
        let n = 0;
        for (const weiter = __deckel("das Weltbild", ms / 45); weiter(); ) {
            await L.tick(5, 40);
            n++;
            if (n >= 4 && !r._weltbildFehlt(true).length) break;
        }
        return r._weltbildFehlt(true);
    };
    // der Spieler an (x, z), bis das Weltbild dort steht; zurück, was noch fehlt
    L.hin = (x, z, ms) => {
        pm.position.set(x, r._voxelSurfaceY(x, z) + 1.8, z);
        return L.steht(ms);
    };
    // der sichtbare Boden: die Boden-Karte des gezeichneten Mesh, null ohne Karte
    L.sichtbar = (x, z) => {
        const k = r._bodenSichtAt(x, z);
        return Number.isFinite(k) ? k : null;
    };
    // p näher als m an der Box: der wahre Abstand (je Achse der Überstand, im Rahmen der gedrehten Box) — die EIGENE Messung der
    // Linse, nie die der Welt (`_boxAbstand`: läge sie, stimmte die Linse ihr zu). Die um m aufgeblasene Box stand an Kante und Ecke
    // bis m(√3 − 1) über der Haut und nannte die Linse 0,300 m vor Felsturm und Haus „in" ihnen (R 0,25; w22-t4-heil)
    L.inBox = (p, b, m, o = b.obb) => {
        const [x, z, u] = [p.x - (o?.cx ?? 0), p.z - (o?.cz ?? 0), (v, lo, hi) => Math.max(lo - v, 0, v - hi)];
        return Math.hypot(o ? u(x * o.c - z * o.s, -o.hx, o.hx) : u(x, b.minX, b.maxX), u(p.y, b.botY, b.topY), o ? u(x * o.s + z * o.c, -o.hz, o.hz) : u(z, b.minZ, b.maxZ)) < m;
    };
    L.boxen = (x, z, rad) => {
        const out = [];
        for (const a of st.architectures || []) {
            if (!a || !a.position || !Array.isArray(a.blockerAABBs)) continue;
            const w = rad + (a._blockerReach || 0);
            if (Math.abs(a.position.x - x) > w || Math.abs(a.position.z - z) > w) continue;
            for (const b of a.blockerAABBs) if (b && Number.isFinite(b.minX)) out.push({ a, b });
        }
        return out;
    };
    // DIE KUGEL DER LINSE an c: im Fels (das Gesetz in sieben Punkten), unter dem sichtbaren Boden (`kb`, die Boden-Karte) —
    // die Täter beim Namen, für den Leib (K2) und den Gang (K4)
    L.kugel = (c, kb) => [
        [[0, 0, 0], ...[0, 1, 2].flatMap((k) => [R, -R].map((s) => [0, 0, 0].with(k, s)))].some(([a, b, d]) => r._fieldSolid(c.x + a, c.y + b, c.z + d)) && "im Fels (Gelände-Gesetz)",
        kb !== null && c.y < kb + R && kb - c.y < 2.5 && `unter dem sichtbaren Boden (${Math.round((c.y - kb) * 100)} cm über ihm)`,
    ].filter(Boolean);
    // DIE MESSUNG der gesetzten Kamera: die Täter beim Namen
    L.messen = (ritt) => {
        const proben = L.zaehle(() => r._loopCamera((T += 0.1)));
        const c = st.camera.position;
        const k = st._kamZiel;
        const taeter = L.kugel(c, L.sichtbar(c.x, c.z));
        if (k) {
            for (const { a, b } of L.boxen(c.x, c.z, 30)) {
                if (b.pflanze === true) continue;
                if (L.inBox(c, b, R)) taeter.push(`in ${a.type}`);
                else if (a !== ritt) {
                    const h = r._segmentAABB(k.x, k.y, k.z, c.x - k.x, c.y - k.y, c.z - k.z, b);
                    if (h?.t < 1) taeter.push(`${a.type} zwischen Ziel und Linse`);
                }
            }
            const d = Math.hypot(c.x - k.x, c.y - k.y, c.z - k.z);
            for (let s = 0.1; s < d; s += 0.1) {
                const f = s / d;
                if (r._fieldSolid(k.x + (c.x - k.x) * f, k.y + (c.y - k.y) * f, k.z + (c.z - k.z) * f)) {
                    taeter.push("Gelände zwischen Ziel und Linse");
                    break;
                }
            }
        } else taeter.push("kein Blickziel (state._kamZiel)");
        return {
            proben,
            c: [+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2)],
            arm: k ? +Math.hypot(c.x - k.x, c.y - k.y, c.z - k.z).toFixed(2) : null,
            taeter: [...new Set(taeter)],
        };
    };
    L.fuss = (x, z, gier, pitch) => {
        r.setCameraMode("third");
        const y = r.getTerrainHeightAt(x, z);
        st.playerMesh.position.set(x, y + r.constructor.PLAYER_FOOT_OFFSET + 0.02, z);
        st._kapselTraegerY = y;
        st._kapselStruktur = false;
        st.yaw = gier;
        st.pitch = pitch;
        st._kamArm = undefined;
        L.ruhig();
    };
    // DER WAGEN WARTET AUF KEINE GESTALT: Aufsitzen und Verfolger-Kamera lesen das Gesetz des Bauplans (Sitz, Hülle,
    // `chaseKamera`), nie sein Mesh, und jede Messung nimmt den gerittenen Wagen aus. Bis hier wartete `__gebautNach` auf seine
    // erste Gestalt — 30 m fern und in der Gleite der Ankunft (Ferne ×128, sie zählt gezeichnete Bilder) die Karte, GPU-Arbeit,
    // die auf swiftshader neben den Bau-Raten verhungerte (CI main 8f1802b1, z31b: „DIE WELT HÄNGT: fahrzeug_gt#738 nach 3987
    // Takten“, karten 1, bau 4)
    L.gtHolen = (x, z) => {
        if (!(L.gt && st.architectures.includes(L.gt)))
            L.gt = r.spawnArchitecture("fahrzeug_gt", { x, y: r.getTerrainHeightAt(x, z) + 0.5, z }, { silent: true, precise: true });
        return L.gt;
    };
    L.ritt = (gt, x, z, gier) => {
        const y = r.getTerrainHeightAt(x, z);
        gt.position.x = x;
        gt.position.y = y + 0.5;
        gt.position.z = z;
        gt.rotationY = gier - Math.PI / 2;
        gt._rideYaw = gier;
        st._kamChase = undefined; // das nächste Bild springt hinter den Wagen in seiner Gier (`chaseKamera`)
        st.yaw = gier;
        st.pitch = 0;
        pm.position.set(x, y + 1.0, z);
        // DER WAGEN STEHT, WIE DIE WELT IHN AN DIESER STELLE STELLT (foundry-halten 3): ein Ritt an neuer Stelle beginnt mit frischem
        // Fahr-Zustand (wie `mountArchitecture`), der Stand ohne Zeit des Ritts (`_rittSchritt`) stellt Ebene, Höhe und Sitz HIER. Bis
        // hier trug der Wagen den Fahr-Zustand der Stelle, an der er zuletzt Takte fuhr: die Verfolger-Kamera las am 30°-Hang die
        // Ebene der ersten Stelle in der Gier jeder Pose, stand im Hang und rückte auf 2,6–3,8 m ein (hang ritt 8,0 %, 21 von 112
        // Stellungen) — ein Zustand, den das Spiel nie hat (der Fahr-Schritt stellt die Ebene je Takt an seiner Lage); main maß ihn
        // nicht, weil der Wagen dort ohne Takt ohne Fahr-Zustand blieb und die Kamera eine flache Fahrbahn las.
        gt._fahr = null;
        r._rittSchritt(0);
        if (gt.instanced) r._archInstanceUpdate(gt);
        if (gt.mesh) {
            gt.mesh.position.set(x, gt.position.y, z);
            gt.mesh.rotation.y = gt.rotationY;
            gt.mesh.updateMatrixWorld(true);
        }
        st._kamArm = undefined;
        L.ruhig();
    };
    // DER VERFOLGER-RITT über die Posen: aufgesessen, je Pose der Wagen an ihrer Stelle (`stelle(p)` → { x, z, gier }), gemessen
    L.rittPosen = (out, gt, posen, stelle) => {
        const mr = gt ? r.mountArchitecture(gt) : null;
        if (!mr?.ok) return void (out.ritt.grund = gt ? "Aufsitzen scheiterte" : "kein GT");
        r.setCameraMode("third");
        for (const p of posen) {
            const v = stelle(p);
            L.ritt(gt, v.x, v.z, v.gier);
            out.ritt.posen.push(Object.assign({ id: p.id, anker: p.anker, seite: p.seite, x: +v.x.toFixed(2), z: +v.z.toFixed(2) }, L.messen(gt)));
        }
        r.dismountArchitecture();
    };
    // die Stelle vor einer Box: die Fläche `seite` (0..3, die Normale im Rahmen der Box), der Abstand vor ihr; { x, z, gier }
    // mit dem Blick von der Box fort (die Kamera hinter dem Spieler steht zu ihr hin)
    L.vor = (b, seite, ab) => {
        const ob = b.obb;
        const cx = ob ? ob.cx : (b.minX + b.maxX) / 2;
        const cz = ob ? ob.cz : (b.minZ + b.maxZ) / 2;
        const hx = ob ? ob.hx : (b.maxX - b.minX) / 2;
        const hz = ob ? ob.hz : (b.maxZ - b.minZ) / 2;
        const c = ob ? ob.c : 1;
        const s = ob ? ob.s : 0;
        // der Leib steht frei: zu Fuß 0,35 m um den Fuß, im Ritt die halbe Länge des Wagens — je 0,25 m hinaus (bis 6 m), sonst die
        // nächste Fläche
        const rand = ab > 2 ? 2.3 : 0.35;
        let erste = null;
        for (let k = 0; k < 4; k++) {
            const [lx, lz] = [
                [1, 0],
                [0, 1],
                [-1, 0],
                [0, -1],
            ][(seite + k) % 4];
            const nx = lx * c + lz * s;
            const nz = -lx * s + lz * c;
            let d = (lx ? hx : hz) + ab;
            for (let i = 0; i <= 24; i++, d += 0.25) {
                const x = cx + nx * d;
                const z = cz + nz * d;
                const v = { x, z, gier: Math.atan2(nx, nz) };
                if (!erste) erste = v;
                // der Leib steht frei: keine Box (auch keine Pflanze) näher als `rand`
                if (!L.boxen(x, z, 20).some(({ b }) => L.inBox({ x, y: r.getTerrainHeightAt(x, z) + 0.9, z }, b, rand))) return v;
            }
        }
        return erste;
    };
}

// DIE MESS-WIESE: Häuser (zwei gesetzt, der Dorf-Zug ruht), Fels und Bäume in 45 m — 40 Posen zu Fuß und im Ritt + der Rundgang
async function leibWiese(arg) {
    const L = window.__kamLeib;
    const out = { fuss: { posen: [] }, ritt: { posen: [] } };
    try {
        await r._foundryAwaitBook(45000);
        out.fehlt = await L.hin(arg.x, arg.z, 60000);
        // ab dem Weltbild wählt der Stamm jede Stufe am Abstand (`_ankunftsFerne` 1): die Häuser der Wiese und der Gang (K4)
        // messen die angekommene Welt
        out.haeuser = [];
        for (const [typ, dx, dz] of [
            ["haus_alemannisch", 16, 6],
            ["haus_griechisch", -14, 12],
        ]) {
            const x = arg.x + dx;
            const z = arg.z + dz;
            const e = r.spawnArchitecture(typ, { x, y: r.getTerrainHeightAt(x, z), z }, { silent: true, precise: true, absage: (g) => out.haeuser.push("abgesagt: " + g) });
            if (e) out.haeuser.push(e.type);
        }
        await L.steht(30000);
        // DIE ANKER je Art: Bau (größte, ggf. gedrehte Box; Hülle ≥ 2 m), Fels (Natur ohne Pflanzen-Box: die Hülle aller Boxen),
        // Baum (Pflanzen-Boxen: ihre Hülle, ≥ 2 m)
        const je = { haus: [], fels: [], baum: [] };
        for (const a of st.architectures || []) {
            if (!a || !a.position) continue;
            const d = Math.hypot(a.position.x - arg.x, a.position.z - arg.z);
            if (d > 45) continue;
            const boxen = Array.isArray(a.blockerAABBs) ? a.blockerAABBs.filter((b) => b && Number.isFinite(b.minX)) : [];
            if (!boxen.length) continue;
            const art = boxen.every((b) => b.pflanze === true) ? "baum" : r._istNatur(a) ? "fels" : "haus";
            let b = null;
            if (art === "haus") b = boxen.slice().sort((u, v) => (v.maxX - v.minX) * (v.maxZ - v.minZ) - (u.maxX - u.minX) * (u.maxZ - u.minZ))[0];
            else {
                b = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity, botY: Infinity, topY: -Infinity };
                for (const q of boxen) {
                    b.minX = Math.min(b.minX, q.minX);
                    b.maxX = Math.max(b.maxX, q.maxX);
                    b.minZ = Math.min(b.minZ, q.minZ);
                    b.maxZ = Math.max(b.maxZ, q.maxZ);
                    b.botY = Math.min(b.botY, q.botY);
                    b.topY = Math.max(b.topY, q.topY);
                }
            }
            const hoehe = Math.max(...boxen.map((q) => q.topY)) - Math.min(...boxen.map((q) => q.botY));
            if (art !== "fels" && hoehe < 2) continue;
            je[art].push({ id: a.id, typ: String(a.type), b, d });
        }
        for (const k of Object.keys(je)) je[k].sort((u, v) => u.d - v.d || String(u.id).localeCompare(String(v.id)));
        L.je = je; // die Anker des Gangs (K4)
        out.anker = Object.fromEntries(Object.entries(je).map(([k, v]) => [k, v.length]));
        const posen = [];
        for (const art of ["haus", "fels", "baum"]) {
            const A = je[art];
            for (let j = 0; j < arg.quote[art] && A.length; j++) {
                const a = A[j % A.length];
                posen.push({
                    id: `pose-${String(posen.length).padStart(2, "0")}`,
                    anker: a.typ,
                    b: a.b,
                    // je Anker die vier Flächen, die Neigung wechselnd (keine Pose doppelt)
                    seite: (Math.floor(j / A.length) + (A.length >= 4 ? j : 0)) % 4,
                    pitch: (j + Math.floor(j / (4 * A.length))) % 2 ? 0.4 : 0,
                });
            }
        }
        for (const p of posen) {
            const v = L.vor(p.b, p.seite, 0.8);
            L.fuss(v.x, v.z, v.gier, p.pitch);
            out.fuss.posen.push(
                Object.assign(
                    { id: p.id, anker: p.anker, seite: p.seite, pitch: p.pitch, x: +v.x.toFixed(2), z: +v.z.toFixed(2), gier: +v.gier.toFixed(3) },
                    L.messen(null)
                )
            );
        }
        // W1 · W2 AM RUF: Bau- und Streu-Pick fragen je Treffer, ob das Bild ihn zeigt (`_durchsichtSteht`); die 3rd-Kamera
        // liest den Kern-Block fx.bewegung.kamera
        if (je.haus[0]) {
            const v = L.vor(je.haus[0].b, 0, 0.8);
            L.fuss(v.x, v.z, v.gier + Math.PI, 0);
            out.w1Bau = L.ruft(() => r._pickArchitectureAtCrosshair(), r, "_durchsichtSteht");
            out.w2Kern = L.ruft(() => L.ruhig(1), r.constructor, "_bewegungsBlock", (n) => n === "kamera");
        }
        const T3 = window.THREE;
        const senke = [...(st.nahStreu ? st.nahStreu.senken.values() : [])].find((a) => a.ernte && a.anzahl > 0);
        const blk = senke && [...senke.bloecke.values()].find((b) => b.n > 0);
        if (blk) {
            if (!senke.geo.boundingSphere) senke.geo.computeBoundingSphere();
            const ku = senke.geo.boundingSphere.clone().applyMatrix4(new T3.Matrix4().fromArray(blk.matrizen, 0));
            for (const d of [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, -1, 0]]) {
                const D = new T3.Vector3(...d);
                r._fadenkreuzStrahl = () => ({ o: ku.center.clone().addScaledVector(D, -2 * ku.radius - 0.1), d: D });
                out.w1Streu = out.w1Streu || L.ruft(() => r._pickScatterAtCrosshair(), r, "_durchsichtSteht");
            }
            delete r._fadenkreuzStrahl;
        }
        // DER RUNDGANG: 240 Bilder um das erste Haus (Radius Box + 1,2 m), der Blick tangential — Kamera-Sprünge > 2 m
        const h = je.haus[0] || je.fels[0];
        if (h) {
            const b = h.b;
            const ob = b.obb;
            const cx = ob ? ob.cx : (b.minX + b.maxX) / 2;
            const cz = ob ? ob.cz : (b.minZ + b.maxZ) / 2;
            const rad = Math.max(ob ? ob.hx : (b.maxX - b.minX) / 2, ob ? ob.hz : (b.maxZ - b.minZ) / 2) + 1.2;
            r.setCameraMode("third");
            st._kamArm = undefined;
            let vor = null;
            let spr = 0;
            let tt = 9000;
            for (let i = 0; i <= 240; i++) {
                const th = (i / 240) * Math.PI * 2;
                const x = cx + Math.sin(th) * rad;
                const z = cz + Math.cos(th) * rad;
                const y = r.getTerrainHeightAt(x, z);
                st.playerMesh.position.set(x, y + r.constructor.PLAYER_FOOT_OFFSET + 0.02, z);
                st._kapselTraegerY = y;
                st.yaw = th + Math.PI / 2;
                st.pitch = 0.2;
                L.zaehle(() => r._loopCamera((tt += 1 / 30)));
                const c = st.camera.position;
                if (vor && Math.hypot(c.x - vor.x, c.y - vor.y, c.z - vor.z) > 2) spr++;
                vor = { x: c.x, y: c.y, z: c.z };
            }
            out.spruenge = spr;
        }
        // DER VERFOLGER-RITT: dieselben Posen, der GT 3,2 m vor der Box, sein Heck zu ihr
        L.rittPosen(out, L.gtHolen(arg.x + 30, arg.z), posen, (p) => L.vor(p.b, p.seite, 3.2));
    } catch (e) {
        out.err = fehlerStapel(e);
    }
    out.proben = L.proben;
    return out;
}

// DER 30°-HANG DER PRÜFBÜHNE (s2-hang30): 10 Posen auf der Rampe, der Blick hangab (die Kamera hangauf hinter dem Spieler)
async function leibHang(arg) {
    const L = window.__kamLeib;
    const out = { fuss: { posen: [] }, ritt: { posen: [] } };
    try {
        await r._foundryAwaitBook(45000);
        const S = arg.hang;
        out.fehlt = await L.hin(S.x, S.z, 60000);
        const posen = [];
        for (let i = 0; i < arg.n; i++) {
            const z = S.fusZ + 4 + ((S.kroneZ - S.fusZ - 8) * i) / Math.max(1, arg.n - 1);
            posen.push({ id: `hang-${String(i).padStart(2, "0")}`, anker: "s2-hang30", x: S.x + (i % 2 ? 5 : -5), z, gier: Math.PI, pitch: i % 2 ? 0 : 0.4 });
        }
        for (const p of posen) {
            L.fuss(p.x, p.z, p.gier, p.pitch);
            out.fuss.posen.push(Object.assign({ id: p.id, anker: p.anker, pitch: p.pitch, x: +p.x.toFixed(2), z: +p.z.toFixed(2) }, L.messen(null)));
        }
        L.rittPosen(out, L.gtHolen(S.x + 12, S.fusZ - 10), posen, (p) => p);
    } catch (e) {
        out.err = fehlerStapel(e);
    }
    out.proben = L.proben;
    return out;
}

// K4 DER GANG (Meisterkarte leib.K4 Staffel 1, Grok R11 WE-05): in der Welt von K2 geht der Spieler in Third im echten Takt
// (`_gameLoopTick`, Bilder 8–33 ms) an die Anker (dickster Stamm, Fels, Haus): rückwärts heran, die Maus 360°, vorwärts, der
// Orbit eine Armlänge fern. Je Bild die Kugel gegen Feld, sichtbaren Boden und Boxen, die Nah-Pixel (kamera-nah), der Ruck; der
// Gang am Haus mit einem Wurf, der nie trifft — die Linse muss ihn nennen. Staffel 2: durch die Tür ins Haus und am Steilhang,
// je zu Fuß und im Sprint, zuletzt die Kamera, die in den Hang sinkt (`senk`, 10 Bilder).
async function leibGang(G) {
    const L = window.__kamLeib;
    const R = G.R;
    const out = { gaenge: [] };
    try {
        if (L.gt) r.removeArchitecture(L.gt); // der GT von K2 parkt im Weg
        const eintrag = (a) => st.architectures.find((e) => e && e.id === a.id);
        const stamm = (a) => (eintrag(a).blockerAABBs || []).filter((b) => b.pflanze === true && b.dick >= G.stammDickM).sort((u, v) => v.dick - u.dick)[0];
        const baum = L.je.baum.filter(stamm).sort((u, v) => stamm(v).dick - stamm(u).dick)[0];
        // DER ANLAUF an eine Schwelle d ({cx, cz}) mit der Richtung n hinaus: der Gang beginnt startM vor ihr, der Rücken zu ihr
        const anlauf = (typ, d, n, m = d) => ({ typ, d, n, m, v: { x: d.cx + n[0] * G.startM, z: d.cz + n[1] * G.startM, gier: Math.atan2(...n) } });
        // DIE TÜR: die Tür-Zeile (`tuer`, haus-lokal, die Front −z) durch die EINE Lage der Haus-Hülle (`_hausLage`, `HausBox`) — die
        // Schwelle, hinaus (Länge: die Skala des Hauses), die Mitte auf ihrer Achse
        const tuer = (a) => {
            const e = a && eintrag(a);
            const t = e && e.tuer;
            const P = (dz) => {
                const W = new Float64Array(8);
                r.constructor._hausBoxZahlen(r._hausLage(e), Float64Array.of(t.x, 0.5, t.z - dz, 1, 0.5, 1), 0, W, 0);
                return { cx: W[0], cz: W[1] };
            };
            return t && anlauf(e.type, P(0), [P(1).cx - P(0).cx, P(1).cz - P(0).cz], P(t.z));
        };
        const anker = { stamm: baum && { typ: baum.typ, b: stamm(baum) }, fels: L.je.fels[0], haus: L.je.haus[0], innen: tuer(L.je.haus.find(tuer)) };
        // DER GEZEICHNETE BAU JE BILD (w28-baum-ganz): der Abstand der Linse zur nächsten Fläche der Bau-Sätze (`st.chunkSaetze`: der
        // Bestand, nie der letzte Pass — die Zellen, deren Hülle die Kugel R trifft). Die Nah-Pixel lesen nur jedes `nahJe`-te Bild:
        // der offene Fenster-Flügel des haus_alemannisch stand in 9 von 1 089 Bildern in der Kugel (0,010 m), die Stichprobe traf
        // eines davon je nach Phase des Gangs (main GRÜN, der Zug z416 ROT, dasselbe Spiel)
        const [bA, bB, bC, bP, bQ, bT] = [0, 0, 0, 0, 0].map(() => new THREE.Vector3()).concat(new THREE.Triangle());
        const bauAbstand = (c) => {
            let d = Infinity;
            bP.set(c.x, c.y, c.z);
            for (const sz of st.chunkSaetze ? st.chunkSaetze.values() : []) {
                if (!sz.mesh.userData.bauSatz || !sz.mesh.layers.test(st.camera.layers)) continue; // der Bau im Bild, nie der Nur-Wurf-Satz
                const pos = sz.mesh.geometry.attributes.position;
                for (const bl of sz.bloecke.values())
                    for (const z of bl.zellen) {
                        if (z.huelle.distanceToPoint(bP) > R) continue;
                        for (let t = 0; t + 2 < z.idx.length; t += 3)
                            d = Math.min(d, bT.set(bA.fromBufferAttribute(pos, z.idx[t]), bB.fromBufferAttribute(pos, z.idx[t + 1]), bC.fromBufferAttribute(pos, z.idx[t + 2])).closestPointToPoint(bP, bQ).distanceTo(bP)); // prettier-ignore
                    }
            }
            return d;
        };
        const MUSTER = __MUSTER;
        let tMs = performance.now();
        let nr = 0;
        // `kurz`: der Gang endet mit der ersten Nah-Probe (der Schmuggel beweist nur, dass die Linse ihn nennt: 1091 → 438 Bilder)
        const gang = async (art, a, sprint, senk, kurz) => {
            const g = { art, typ: a.typ, bilder: 0, taeter: [], nah: [], ruck: [], bau: [], bauN: 0 };
            const v = a.v || L.vor(a.b, art === "stamm" ? 0 : 1, G.startM);
            const m = a.m || { cx: (a.b.minX + a.b.maxX) / 2, cz: (a.b.minZ + a.b.maxZ) / 2 };
            L.fuss(v.x, v.z, v.gier, 0.15);
            st.yaw = v.gier; // nach dem Rig-Wechsel
            const mitte = () => Math.hypot(pm.position.x - m.cx, pm.position.z - m.cz);
            g.heran = { d0: +mitte().toFixed(2) };
            const q = [];
            const bild = async (phase) => {
                const dt = MUSTER[nr++ % MUSTER.length];
                tMs += dt;
                if (phase.startsWith("orbit")) st.yaw += (2 * Math.PI * dt) / G.orbitMs; // die Maus dreht je Zeit
                r._gameLoopTick(tMs);
                const c = st.camera.position;
                const p = pm.position;
                const kb = L.sichtbar(c.x, c.z);
                if (senk && kb !== null) c.y = kb - 0.1; // DER SCHMUGGEL AM HANG: nach dem Takt 10 cm unter den sichtbaren Boden
                const n = ++g.bilder;
                // der Ruck: wie weit die mittlere Lage neben der Linie ihrer Nachbarn liegt (in der Zeit)
                if (q.push([c.x - p.x, c.y - p.y, c.z - p.z, tMs]) > 5) {
                    const [u, w, z] = q.slice(-3);
                    const f = (w[3] - u[3]) / (z[3] - u[3]);
                    g.ruck.push(Math.hypot(...[0, 1, 2].map((i) => w[i] - u[i] - (z[i] - u[i]) * f)));
                }
                const t = L.kugel(c, kb);
                for (const { a: e, b } of L.boxen(c.x, c.z, 30)) {
                    // ein Stamm ist ein Zylinder in seiner Box: die Kugel an seiner Achse
                    const rr = b.pflanze === true && b.dick >= G.stammDickM && Math.min(b.dick, b.maxX - b.minX, b.maxZ - b.minZ) / 2;
                    if (rr ? c.y > b.botY - R && c.y < b.topY + R && Math.hypot(c.x - (b.minX + b.maxX) / 2, c.z - (b.minZ + b.maxZ) / 2) < rr + R : b.pflanze !== true && L.inBox(c, b, R))
                        t.push(`${rr ? "im Stamm" : "in"} ${e.type}`);
                }
                const z3 = (o) => [o.x, o.y, o.z].map((v) => +v.toFixed(2));
                if (t.length) g.taeter.push({ bild: n, phase, taeter: [...new Set(t)], c: z3(c), ziel: st._kamZiel && z3(st._kamZiel) });
                const dB = bauAbstand(c);
                if (dB < R && ++g.bauN <= 3) g.bau.push({ bild: n, phase, d: +dB.toFixed(3), c: z3(c) });
                if (n % G.nahJe === 0) {
                    const d = window.__nahDeckung({ radien: G.nahRadien, gw: G.gw, gh: G.gh, ort: { id: `gang-${art}`, r: 4 }, neu: n === G.nahJe });
                    if (d.deckung > 0 && g.nah.push({ bild: n, phase, jeKlasse: d.jeKlasse, wer: Object.keys(d.taeter), c: z3(c) }) && kurz) throw g;
                }
                if (n % 20 === 0) await sleep(0);
            };
            const tasten = (k) => Object.assign(halt, { vor: false, links: false, zurueck: false, rechts: false, sprint: !!sprint }, k);
            tasten({});
            for (let j = 0; j < 10; j++) await bild("stand");
            if (senk) return g;
            q.length = 0;
            tasten({ zurueck: true });
            for (let j = 0, still = 0, dMin = mitte(); j < 600 && still < 20; j++) {
                await bild("rückwärts");
                still = mitte() < dMin - 0.01 ? 0 : still + 1;
                dMin = Math.min(dMin, mitte());
            }
            g.heran.d1 = +mitte().toFixed(2);
            // im Haus: der Spieler steht über einen Meter hinter der Schwelle (n zeigt hinaus)
            const p = pm.position;
            if (art.startsWith("innen")) g.drinnen = (p.x - a.d.cx) * a.n[0] + (p.z - a.d.cz) * a.n[1] < -1;
            tasten({});
            for (const t1 = tMs + G.orbitMs; tMs < t1; ) await bild("orbit");
            tasten({ vor: true });
            for (let j = 0; j < 60; j++) await bild("vorwärts");
            tasten({});
            for (const t1 = tMs + G.orbitMs; tMs < t1; ) await bild("orbit fern");
            return g;
        };
        for (const art of ["stamm", "fels", "haus"]) if (anker[art]) out.gaenge.push(await gang(art, anker[art]));
        // DER ARM OHNE FLÜGEL-KOLLISION: der Wurf kennt die Boxen des Strahls nicht (`_strahlBoxenVon`: Flügel und Geländer) — die
        // Kugel geht durch das offene Blatt (Bau-Pixel)
        r._strahlBoxenVon = () => [];
        try {
            out.schmuggel = (await gang("schmuggel", anker.haus, 0, 0, 1).catch((x) => (x.nah ? x : Promise.reject(x)))).nah.filter((t) => t.jeKlasse.Bau > 0).length;
            // DIE HAUT DER WELT LÜGT (Richter ≠ Macher): ihr Abstand zur Box (`_boxAbstand`) 0,1 m zu weit — der Arm hält 0,2 m vor der
            // Wand, die Linse nennt es mit ihrem eigenen Abstand
            delete r._strahlBoxenVon;
            const ab = r._boxAbstand;
            r._boxAbstand = (...a) => ab.apply(r, a) + 0.1;
            out.haut = (await gang("haut", anker.haus)).taeter.some((t) => t.taeter.some((n) => n.startsWith("in ")));
        } finally {
            delete r._strahlBoxenVon;
            delete r._boxAbstand;
        }
        if (anker.innen && G.zwei) out.gaenge.push(await gang("innen", anker.innen), await gang("innen-sprint", anker.innen, true));
        // DER STEILHANG: die Stelle aus dem Orts-Gesetz, das Weltbild dort steht, bevor der Gang beginnt
        const o = G.zwei && window.__weltOrt("hang", { mitte: window.__messWiese, ...G.hang });
        out.hang = o;
        if (o) {
            out.fehlt = (await L.hin(o.x, o.z, 60000)).length;
            tMs = Math.max(tMs, performance.now());
            const a = anlauf(o.neigung + "°", { cx: o.x, cz: o.z }, [-Math.sin(o.gier), -Math.cos(o.gier)]); // talwärts hinaus
            out.gaenge.push(await gang("steil", a), await gang("steil-sprint", a, true));
            out.senk = (await gang("senk", a, false, true)).taeter.length;
        }
    } catch (e) {
        out.err = fehlerStapel(e);
    }
    return out;
}

// KAMERA_LAUB_STAMM: der Stamm-Text des Vorher (eine Stamm-Datei oder ein Baum, scripts/lib/stamm.cjs), ausgeliefert in
// der Form dieses Baums (`liefere`: die Datei, die die Zeile trägt)
const STAMM_TEXT = STAMM ? stammLib.text(STAMM) : null;
const server = statikServer({
    root,
    wandle: (p, data) => {
        return (STAMM_TEXT && stammLib.liefere(root, p, STAMM_TEXT)) || data;
    },
});

// ── DIE PROBE IN DER SEITE (r = die Welt) ──
async function probe(arg) {
    await __weltDa();
    const nahDeckung = window.__nahDeckung;
    // der Takt, das Warten auf das Weltbild, die ruhige Kamera und der Ritt: die EINEN Helfer des Leibs (`leibInstall`)
    const { tick, steht, ruhig, ritt, hin, gtHolen } = window.__kamLeib;
    const out = { orte: {} };
    await r._foundryAwaitBook(45000);
    const hh = (x, z) => r.getTerrainHeightAt(x, z);
    await steht(90000); // die Welt wächst, bis ihr Bild steht (`_weltbildFehlt` leer)
    // DIE ANKER: die Stämme der Mesh-Zone (Rinde-Instanzen jeder Quelle: gesetzte und gestreute Bäume, Büsche) und die
    // belaubten Pflanzen der Nah-Streu (Gestrüpp, Farn — der Strauch vor dem Ich-Auge, C 12)
    const v = new THREE.Vector3();
    const m4 = new THREE.Matrix4();
    const streuLaub = () => {
        const out2 = [];
        const ns = st.nahStreu;
        if (!ns) return out2;
        for (const a of ns.senken.values()) {
            const k = a.mat?.userData ? a.mat.userData.foundryKind : null;
            if (k !== "foliage" && k !== "foliageTex") continue;
            for (const b of a.bloecke.values())
                for (let i = 0; i < b.n; i++) {
                    m4.fromArray(b.matrizen, i * 16);
                    v.setFromMatrixPosition(m4);
                    out2.push({ x: v.x, z: v.z, werk: "Streu " + a.preset, e: null });
                }
        }
        return out2;
    };
    const staemme = () => {
        const out2 = [];
        st.scene.traverseVisible((o) => {
            if (!o.isInstancedMesh || !o.userData || !o.userData.archInstanceKey) return;
            const k = o.material?.userData ? o.material.userData.foundryKind : null;
            if (k !== "bark" && k !== "stem") return;
            const g = st.archInstanceGroups ? st.archInstanceGroups.get(o.userData.archInstanceKey) : null;
            for (let i = 0; i < o.count; i++) {
                m4.fromArray(o.instanceMatrix.array, i * 16);
                if (Math.abs(m4.determinant()) < 1e-12) continue;
                m4.premultiply(o.matrixWorld);
                v.setFromMatrixPosition(m4);
                const e = g?.slotEntry ? g.slotEntry[i] : null;
                out2.push({ x: v.x, z: v.z, werk: e?.type || "Streu", e });
            }
        });
        return out2;
    };
    // der Spieler steht nie in einem Stamm (die Physik hält ihn davor): eine Stellung, deren Fuß in einem festen Blocker steht,
    // fällt
    const imBlocker = (x, z) => {
        for (const a of st.architectures || [])
            if (a?.blockerAABBs && a.position && Math.abs(a.position.x - x) < 20 && Math.abs(a.position.z - z) < 20)
                for (const b of a.blockerAABBs) if (x > b.minX - 0.3 && x < b.maxX + 0.3 && z > b.minZ - 0.3 && z < b.maxZ + 0.3) return true;
        return false;
    };
    // ── DER EINGESCHMUGGELTE TÄTER (am ersten Ort mit Laub in der Nah-Kugel, an der Stellung mit den meisten Täter-Flächen):
    // einmal jeder Laub-Stoff der Szene ohne Durchsicht, einmal ein Fels (eine Formation) 1 m vor der Linse — die Linse muss
    // beide beim Namen nennen ──
    const schmuggle = (sl) => {
        const s = { stellung: sl };
        try {
            const tS = performance.now();
            r.setCameraMode("third");
            // DIE KRONEN-STELLUNG: der Bestandsbaum trägt seine Krone auf dem Schaft (phyto-core schaftHub) — am
            // Stamm-Fuß steht kein Laub in der Nah-Kugel, der Schmuggel dort maß 0,0 % und die Linse war blind. Die Stellung
            // steigt je 1 m am Stamm hinauf (der Spieler schwebt, die 3rd-Kamera folgt), bis das Laub ohne Durchsicht die Linse
            // deckt; an DERSELBEN Stellung muss die Durchsicht es wieder öffnen (≤ NAH_DECKUNG_MAX).
            let hub = 0;
            const stelle = () => {
                pm.position.set(sl.x, hh(sl.x, sl.z) + 1.0 + hub, sl.z);
                st.yaw = sl.gier;
                st.pitch = sl.pitch;
                ruhig();
            };
            const nimmLaub = (d) => d.deckung > arg.nahMax && Object.keys(d.taeter || {}).some((k) => /^Laub /.test(k));
            // (1) die Laub-Stoffe der Szene ohne Durchsicht
            const laub = new Map();
            st.scene.traverse((o) => {
                const mt = o?.material;
                const k = mt?.userData ? mt.userData.foundryKind : null;
                if ((k === "foliage" || k === "foliageTex") && mt.maskNode) laub.set(mt, mt.maskNode);
            });
            for (const mt of laub.keys()) mt.maskNode = null;
            for (hub = 0; hub <= arg.hubMax; hub += 1) {
                stelle();
                s.laub = nd(sl.radien, hub > 0);
                if (nimmLaub(s.laub)) break;
            }
            s.laub.max = s.laub.deckung;
            s.laub.hub = hub;
            for (const [mt, kn] of laub) mt.maskNode = kn;
            // (1b) dieselbe Kronen-Stellung MIT Durchsicht
            if (nimmLaub(s.laub)) {
                stelle();
                s.krone = nd(sl.radien);
                s.krone.max = s.krone.deckung;
                s.krone.hub = hub;
            }
            hub = 0;
            // (2) ein Fels 1 m vor der Linse (eine Formation ohne Durchsicht)
            stelle();
            const c = st.camera.position;
            const f = st.camera.getWorldDirection(new THREE.Vector3());
            const fels = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshStandardMaterial());
            fels.name = "formationenSatz";
            fels.position.set(c.x + f.x, c.y + f.y, c.z + f.z);
            st.scene.add(fels);
            fels.updateMatrixWorld(true);
            s.fels = nd(sl.radien, true);
            s.fels.max = s.fels.deckung;
            st.scene.remove(fels);
            fels.geometry.dispose();
            window.__nahSpeicher = null; // der Fels liegt im Speicher: die nächste Stellung rechnet ihn neu
            s.ms = Math.round(performance.now() - tS);
        } catch (e) {
            s.err = fehlerStapel(e);
        }
        return s;
    };
    let gt = null;
    let speicherOrt = null;
    // die Nah-Deckung am Ort des Speichers, mit dem Wagen als bewegtem Werk
    const nd = (radien, neu) => nahDeckung({ radien, gw: arg.gw, gh: arg.gh, ort: speicherOrt, dyn: gt ? gt.id : null, neu });
    // DIE RADIEN je Sicht (die Täter-Klassen mit ihrem Radius um das Auge): in 3rd und im Ritt fallen Laub und Rinde im
    // FREIRAUM der Kamera (bis einen Saum vor die Ebene des Ziels), die Boden-Streu, Fels und der eigene Wagen in der Nähe der
    // Linse (3rd 2,0 m, Ritt 3,0 m); im Ich-Auge Laub und Boden-Streu bis 0,8 m (die Rinde, an der der Leib steht, bleibt)
    const radienFuer = (modus) => {
        if (modus === "first") return { Laub: arg.radius.first, Streu: arg.radius.first };
        const kz = st._kamZiel;
        const frei = kz ? Math.max(0, Math.hypot(kz.x - kz.ex, kz.y - kz.ey, kz.z - kz.ez) - arg.saum) : 0;
        const nah = Math.min(arg.radius[modus], frei);
        return { Laub: frei, Rinde: frei, Streu: nah, Fels: nah, Wagen: nah };
    };
    for (const ort of arg.orte) {
        const z = (out.orte[ort.id] = { bild: ort.bild, modi: {} });
        try {
            if (ort.art) {
                // der Ort aus der Welt (s. ORTE): findet die Suche keinen, bricht der Ort laut — nie ein Ersatz
                const see = ort.art === "ufer" ? (await window.__wasserOrte({})).see : null;
                const O = ort.art === "ufer" ? see && see.ufer && { x: see.ufer[0], z: see.ufer[1] } : window.__weltOrt(ort.art, ort.such);
                if (!O) throw new Error(`kein Ort der Art ${ort.art} aus der Welt`);
                z.ortAusWelt = [O.x, O.z];
                z.fehlt = await hin(O.x, O.z, 45000);
            }
            const P = pm.position.clone();
            // der Orts-Speicher der Linse (scripts/lib/kamera-nah.cjs): die Region um den Ort, neu je Ort
            speicherOrt = { id: ort.id, x: P.x, z: P.z, r: 60 };
            window.__nahSpeicher = null;
            // die Stämme des Orts wachsen nach dem Boden (Buch → Bäcker → Instanz): gewartet wird, bis ihre Zahl ruht
            {
                let vorN = -1;
                let ruhe = 0;
                for (const weiter = __deckel("die Stämme am Ort", 750); ruhe < 4 && weiter(); ) {
                    await tick(5, 40);
                    const n = staemme().filter((s2) => Math.hypot(s2.x - P.x, s2.z - P.z) < 25).length;
                    ruhe = n === vorN ? ruhe + 1 : 0;
                    vorN = n;
                }
                z.staemme = vorN;
            }
            let hain = [];
            if (ort.satz) {
                const vor = new Set(st.architectures);
                r.processChatCommand(ort.satz);
                await steht(30000);
                hain = st.architectures.filter((a) => a && !vor.has(a) && a.type === ort.satzWerk);
            }
            // die nahen Stämme (der Hain des Satzes zuerst) und Sträucher der Streu, je 1,5 m einer
            const anker = [];
            const nimm = (s, max) => {
                if (anker.length >= max) return;
                if (anker.some((a) => Math.hypot(a.x - s.x, a.z - s.z) < 1.5)) return;
                anker.push(s);
            };
            const nach = (a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z);
            // die Stämme der Nah-Zone des Orts bis 50 m (w20-wald-kosten, z289: an der Ankunft stand der nächste gezeichnete Stamm
            // 43,8 m vor dem Spieler — bis hier zählte die Linse nur bis 40 m, main fand zwei Tannen in 38,9 m, keine Stellung)
            const alle = staemme().filter((s2) => Math.hypot(s2.x - P.x, s2.z - P.z) < 50);
            for (const s of alle.filter((s2) => s2.e && hain.includes(s2.e))) nimm(s, arg.jeOrt);
            for (const s of alle.sort(nach)) nimm(s, arg.jeOrt);
            const grenzeStreu = anker.length + Math.max(arg.jeStreu, arg.jeOrt - anker.length);
            for (const s of streuLaub()
                .filter((s2) => Math.hypot(s2.x - P.x, s2.z - P.z) < 25)
                .sort(nach)) nimm(s, grenzeStreu);
            const messe = (modus, stelle, abstand, gieren, nicken) => {
                const m = { n: 0, max: 0, summe: 0, taeter: {}, schlimmste: null, dichteste: null };
                let dicht = -1;
                for (const a of anker)
                    for (let k = 0; k < 8; k++) {
                        const g = (k / 8) * Math.PI * 2;
                        // aus dem Stamm hinaus (der Leib steht nie in seinem Blocker): je 0,25 m, bis der Fuß frei steht
                        let ab = abstand;
                        while (ab < abstand + 3 && imBlocker(a.x + Math.sin(g) * ab, a.z + Math.cos(g) * ab)) ab += 0.25;
                        const x = a.x + Math.sin(g) * ab;
                        const zz = a.z + Math.cos(g) * ab;
                        const y = hh(x, zz);
                        if (!Number.isFinite(y)) continue;
                        for (const dg of gieren)
                            for (const pitch of nicken) {
                                stelle(x, y, zz, g + dg);
                                st.pitch = pitch;
                                ruhig();
                                const radien = radienFuer(modus);
                                if (!(Math.max(...Object.values(radien)) > 0)) continue;
                                const d = nd(radien);
                                m.n++;
                                m.summe += d.deckung;
                                for (const [kk, vv] of Object.entries(d.taeter)) m.taeter[kk] = +((m.taeter[kk] || 0) + vv).toFixed(4);
                                if (d.fremd) m.fremd = true;
                                const stellung = { anker: a.werk, x: +x.toFixed(3), z: +zz.toFixed(3), gier: +(g + dg).toFixed(4), pitch, auge: d.auge, radien, taeter: d.taeter };
                                if (d.deckung > m.max) {
                                    m.max = d.deckung;
                                    m.schlimmste = stellung;
                                }
                                // die Stellung mit den meisten Täter-Flächen in der Nah-Kugel (dort schmuggelt die Linse)
                                if (d.taeterDreiecke > dicht) {
                                    dicht = d.taeterDreiecke;
                                    m.dichteste = { dreiecke: d.taeterDreiecke, ...stellung };
                                }
                            }
                    }
                m.mittel = m.n ? +(m.summe / m.n).toFixed(4) : null;
                delete m.summe;
                m.max = +m.max.toFixed(4);
                return m;
            };
            const fuss = (x, y, zz, gier) => {
                pm.position.set(x, y + 1.0, zz);
                st.yaw = gier;
            };
            // ZU FUSS (3rd): der Spieler 1,5 m vor dem Stamm, der Blick von ihm weg (die Kamera in der Krone) und quer;
            // Neigung 0 und −0,35 (die Kamera hoch über der Figur)
            r.setCameraMode("third");
            z.modi.third = messe("third", fuss, 1.5, [0, Math.PI / 2], [0, -0.35]);
            if (!out.schmuggel && z.modi.third.dichteste && z.modi.third.dichteste.dreiecke > 0) out.schmuggel = schmuggle(z.modi.third.dichteste);
            // DAS ICH-AUGE: der Spieler 0,9 m vor dem Stamm, der Blick zu ihm und von ihm weg, geradeaus und gehoben
            r.setCameraMode("first");
            z.modi.first = messe("first", fuss, 0.9, [0, Math.PI], [0, 0.3]);
            r.setCameraMode("third");
            // DER RITT: ein GT, aufgesessen, 3 m vor dem Stamm (die Verfolger-Kamera des Kerns hinter ihm)
            if (!gt) gt = gtHolen(P.x + 30, P.z);
            const mr = gt ? r.mountArchitecture(gt) : null;
            if (mr?.ok) {
                // der Wagen steht im Bild, wo er steht (`L.ritt`: Lage, Gier, Instanz-Matrizen bzw. Mesh)
                const rittStelle = (x, y, zz, gier) => ritt(gt, x, zz, gier);
                // DIE WAGEN-KLASSE SIEHT SEINE NAH-GESTALT (kamera-nah: der gerittene Wagen ist Täter bis 3 m): er steht an der Stelle
                // des Spielers, bis er in der Stufe gezeichnet ist, die die Welt dort wählt (das EINE Warten, welt-boot `__gebautNach`;
                // der Laub-Teil fährt headless, nie die Karte der GPU) — kalt baut ihn die Welt, in fremder Stufe wechselt sie ihn (die
                // Stand-Wache des LOD-Takts schläft, der Wagen sprang nur). Vorher maß die Klasse an 0 von 448 Ritt-Stellungen seine
                // Nah-Gestalt: an drei Orten trug er keine, am Hang die Karte aus 30 m.
                rittStelle(P.x, hh(P.x, P.z), P.z, 0);
                const stufe = () => r._foundryLodForEntry(gt);
                await __gebautNach(gt, {
                    fertig: () => r._archIsRendered(gt) && gt._lodLevel === stufe(),
                    bau: () => (r._archIsRendered(gt) ? r._switchArchitectureLOD(gt, stufe()) : r._rebuildArchitectureMesh(gt)),
                });
                z.modi.ritt = messe("ritt", rittStelle, 3.0, [0, Math.PI / 2], [0]);
                r.dismountArchitecture();
            } else z.modi.ritt = { n: 0, grund: gt ? "Aufsitzen scheiterte" : "kein GT" };
        } catch (e) {
            z.err = fehlerStapel(e);
        }
    }
    // DAS STREU-RASTER (himmel-buch-1, GTX 42048540 Küste 0,5: „ein schraffiertes graues Viereck im Himmel rechts“ — ein Schilfblatt
    // 2,0–2,6 m vor dem Auge, je Pixel 90 · 75 · 67 oder 106 · 95 · 89): jeder wiegende Stoff der Nah-Streu (der Bauer schlüsselt ihn
    // `|wiegt`, `_foundryMats`) WEICHT in der Gestalt (`userData.durchsicht` „boden“ → `_streuWeicht`) und sticht nie über den Saum gegen
    // das Rauschen aus (kein `maskNode`): im Wind mittelt die zeitliche Auflösung das Muster nicht. Der Schmuggel: die Laub-Maske auf
    // einem wiegenden Stoff — die Linse nennt seinen Schlüssel.
    const wiegtStoffe = () =>
        Object.entries(r._foundryMats || {}).filter(([k, mt]) => /\|wiegt/.test(k) && ["foliage", "foliageTex", "bark"].includes(mt?.userData?.foundryKind));
    const raster = () => wiegtStoffe().filter(([, mt]) => !!mt.maskNode || mt.userData.durchsicht !== "boden").map(([k]) => k);
    out.wiegt = wiegtStoffe().length;
    out.raster = raster();
    const opfer = wiegtStoffe().find(([, mt]) => !mt.maskNode);
    if (opfer) {
        opfer[1].maskNode = r._kameraDurchsichtNode(THREE.TSL, "laub");
        out.rasterSchmuggel = { key: opfer[0], genannt: raster().includes(opfer[0]) };
        opfer[1].maskNode = null;
    }
    // DIE STREU-GESTALT (aea21f39, GTX 1050, Küste 0,5: ein brauner Keil über x 1200–1450 / y 630–1080): das Gewicht des Weichens ist
    // EINES je Pflanze (`_streuWeichGewicht`) — der echte Graph von `_streuWeicht` skaliert die Ecke p mit einem Gewicht, das p nie
    // liest (die Pflanze schrumpft gleichförmig um ihren Fuß). Las das Gewicht die Ecke, fiel die nahe Ecke und die ferne stand: das
    // Dreieck dazwischen spannte sich zum Keil. Der Schmuggel: das Gewicht je Ecke (der Stand aea21f39) — die Linse nennt ihn.
    const T = THREE.TSL;
    const liest = (wurzel, ziel) => {
        const seen = new Set();
        const stapel = [wurzel];
        while (stapel.length) {
            const n = stapel.pop();
            if (!n || !n.isNode || seen.has(n.id)) continue;
            if (n.id === ziel.id) return true;
            seen.add(n.id);
            for (const v of Object.values(n)) {
                if (v && v.isNode) stapel.push(v);
                else if (Array.isArray(v)) for (const x of v) if (x && x.isNode) stapel.push(x);
            }
        }
        return false;
    };
    // r184 hüllt jeden Operator in einen VarNode (`node`): die Linse liest durch die Hülle
    const kern = (n) => (n && n.isVarNode && n.node ? kern(n.node) : n);
    const gestaltVon = (form) => {
        const p = T.positionLocal.mul(1.0);
        const g = kern(form(p));
        return { skaliert: !!(g && g.op === "*" && kern(g.aNode)?.id === kern(p).id), eckeImGewicht: !!(g && liest(g.bNode, p)) };
    };
    out.gestalt = gestaltVon((p) => r._streuWeicht(T, p));
    const lu = r._ensureLodUniforms();
    const N = r._weltNaht(T);
    const jeEcke = (p) =>
        p.mul(
            AnazhRealm._durchsichtGewicht(
                r._durchsichtTsl(T),
                N.anker.add(N.spalte(0).mul(p.x)).add(N.spalte(1).mul(p.y)).add(N.spalte(2).mul(p.z)),
                lu.uKamAuge,
                lu.uKamZiel.xyz,
                lu.uKamZiel.w,
                lu.uKamNah.z
            )
        );
    out.gestaltSchmuggel = gestaltVon(jeEcke);
    if (gt) r.removeArchitecture(gt);
    return out;
}

hauptLauf(async () => {
    if (SELBSTTEST) {
        console.log("=== SELBST-TEST (ohne Welt) ===");
        // je Fall das Urteil über die Messung: `soll` null heißt 0 Täter, sonst nennt die Linse ihn beim Namen (Anfang der Zeile)
        const faelle = (k, urt, liste) => {
            for (const [name, bruch, soll] of liste) {
                const v = urt(bruch);
                check(`Selbst-Test ${k}: ‚${name}' → ${soll || "0 Täter"}`, soll ? v.some((t) => t.startsWith(soll)) : !v.length, v.join(" · "));
            }
        };
        const ort = (max, taeter) => ({
            modi: Object.fromEntries(MODI.map((k) => [k, { n: 64, max, mittel: max / 4, schlimmste: { taeter } }])),
        });
        // DIE FLÄCHE DER LINSE IST, WAS DIE KAMERA ZEICHNET (kamera-nah `kameraZeichnet`, w10-figur): der Gast des Vorbaus
        // (`__vorbauGast`, gebaut ohne Draw am Ort des Spielers) zählt nie — bis dahin stand der Geist des GT als Vordergrund vor
        // jedem Gesicht (haar.K2#1 Radeon 2674ff9a: „vorbau:fahrzeug_gt 27,8 %“); das gezeichnete Mesh daneben zählt
        const [kz, o1] = [require("./lib/kamera-nah.cjs").kameraZeichnet, { isMesh: 1, geometry: { attributes: { position: 1 } }, layers: { test: () => 1 } }];
        check("Selbst-Test: der Gast des Vorbaus zählt nie", kz(o1, 0) && !kz({ ...o1, __vorbauGast: 1 }, 0));
        // DER LEIB (K2): gesund und je ein Bruch beim Namen
        const pose = (id, taeter) => ({ id, anker: "haus_basis", x: 0, z: 0, c: [0, 0, 0], arm: 4, taeter });
        const posenN = (n, kaputt) => Array.from({ length: n }, (_, i) => pose(`pose-${i}`, i === 0 && kaputt ? kaputt : []));
        const leibGesund = (kaputtFuss, kaputtRitt) => ({
            wiese: { fuss: { posen: posenN(LEIB_N - LEIB_HANG_N, kaputtFuss) }, ritt: { posen: posenN(LEIB_N - LEIB_HANG_N, kaputtRitt) }, w1Bau: true, w1Streu: true, w2Kern: true },
            hang: { fuss: { posen: posenN(LEIB_HANG_N) }, ritt: { posen: posenN(LEIB_HANG_N) } },
            proben: Array.from({ length: LEIB_N + 241 }, (_, i) => 30 + (i % 9)),
            spruenge: 0,
        });
        faelle("K2", urteilLeib, [
            ["gesund", leibGesund(), null],
            ["Kamera unter dem sichtbaren Boden (R-CAM unterBoden)", leibGesund(["unter dem sichtbaren Boden (-12 cm über ihm)"]), "Leib fuss: 1 von 50 Posen — pose-0 (haus_basis): unter dem sichtbaren Boden"],
            ["Verfolger im Haus (FZ-07)", leibGesund(null, ["in haus_basis"]), "Leib ritt: 1 von 50 Posen — pose-0 (haus_basis): in haus_basis"],
            ["Fels zwischen Ziel und Linse", leibGesund(["Gelände zwischen Ziel und Linse"]), "Leib fuss: 1 von 50"],
            ["der Hang fehlt", { ...leibGesund(), hang: null }, "Leib hang: nicht gemessen"],
            ["der Streu-Pick ohne Durchsicht", (() => { const g = leibGesund(); g.wiese.w1Streu = false; return g; })(), "Leib W1: der Streu-Pick"],
            ["kein Zähler der Feld-Proben", { ...leibGesund(), proben: null }, "Leib: 0 Bilder gezählt"],
            ["die Eckstrahlen marschieren ohne Treffer", { ...leibGesund(), proben: Array(LEIB_N + 241).fill(156) }, "Leib: Feld-Proben je 3rd-Bild Mittel 156"],
            ["ein Bild sucht ohne Ende (höchstens über 2 × Vor-Stand)", { ...leibGesund(), proben: Array.from({ length: LEIB_N + 241 }, (_, i) => (i === 7 ? 101 : 30)) }, "Leib: Feld-Proben je 3rd-Bild Mittel 30.2 · Median 30 · höchstens 101"],
            ["mehr Sprünge als vorher", { ...leibGesund(), spruenge: SPRUENGE_MAX + 1 }, "Leib: " + (SPRUENGE_MAX + 1) + " Kamera-Sprünge"],
        ]);
        // DER GANG (K4): gesund (die Kugel im Stamm urteilt nicht) und je Staffel ein Bruch beim Namen — der Arm ohne Flügel-Leib
        // und die Kamera, die am Hang in den Boden taucht, sind ROT; `je` ändert einen Gang (null: er fehlt)
        const gg = (art, k) => ({ art, typ: art, bilder: 900, heran: { d0: 8.5, d1: 0.9 }, drinnen: art.startsWith("innen") || undefined, taeter: [], nah: [], bau: [], bauN: 0, ruck: Array(300).fill(0.002), ...k });
        const gangVon = (je) => ({ gaenge: [...GANG_ARTEN[1], ...GANG_ARTEN[2]].filter((a) => je[a] !== null).map((a) => gg(a, je[a])), schmuggel: 170, senk: 10, haut: 1, ...je.G });
        faelle("K4 Staffel 1", (je) => urteilGang(gangVon(je), 1), [
            ["gesund", { stamm: { taeter: [{ phase: "orbit", taeter: ["im Stamm baum_kiefer"] }] } }, null],
            ["ein Arm ohne Kollision", { haus: { taeter: [{ bild: 660, phase: "orbit", taeter: ["in haus_alemannisch"] }] } }, "Gang haus (haus): die Kugel der Linse in 1 von 900 Bildern — Bild 660 orbit: in haus_alemannisch"],
            ["Fels- und Bau-Pixel", { fels: { nah: [{ bild: 12, phase: "orbit", jeKlasse: { Fels: 0.07, Bau: 0.03 } }] } }, "Gang fels (fels): Nah-Pixel in 1 Proben — Bild 12 orbit: Fels 7.0 %,Bau 3.0 %"],
            ["die Linse am Fenster-Flügel", { haus: { bauN: 9, bau: [{ bild: 624, phase: "orbit", d: 0.01, c: [-262.9, 28.69, -1034.9] }] } }, "Gang haus (haus): die Linse näher als 0.25 m am gezeichneten Bau in 9 von 900 Bildern — Bild 624 orbit: 0.01 m"],
            ["Ruck", { fels: { ruck: Array(300).fill(0.05) } }, "Gang fels: Ruck p95 0.050 m"],
            ["nicht heran", { stamm: { heran: { d0: 8.5, d1: 7.9 } } }, "Gang stamm: der Spieler kommt nicht heran"],
            ["kein Haus", { haus: null }, "Gang haus: kein Anker"],
            ["blind für den Arm ohne Flügel-Leib", { G: { schmuggel: 0 } }, "Schmuggel: ein Arm ohne Flügel-Leib bleibt ungenannt"],
            ["dünne Haut", { G: { haut: 0 } }, "Schmuggel: die dünne"],
        ]);
        faelle("K4 Staffel 2", (je) => urteilGang(gangVon(je), 2), [
            ["gesund", {}, null],
            ["die Kamera taucht am Hang in den Boden", { steil: { taeter: [{ bild: 412, phase: "orbit", taeter: ["unter dem sichtbaren Boden"] }] } }, "Gang steil (steil): die Kugel der Linse in 1 von 900 Bildern — Bild 412 orbit: unter dem sichtbaren Boden"],
            ["nicht im Haus", { "innen-sprint": { drinnen: false } }, "Gang innen-sprint: der Spieler kommt nicht ins Haus"],
            ["Ruck im Sprint", { "innen-sprint": { ruck: Array(300).fill(0.03) } }, "Gang innen-sprint: Ruck p95 0.030 m"],
            ["blind für die Kamera im Hang", { G: { senk: 0 } }, "Schmuggel: die Kamera im Hang bleibt ungenannt"],
        ]);
        // K6 DER LEIB IM SEITWÄRTSGANG: das Maß an einem gemalten Bild 40 × 60 (Grund grün, Leib blau in x 10–29, y 10–57, sein Kopf
        // die Zeilen bis 17 zu `kopf` Grund; -1 ohne Leib) — der zu 60 % durchsichtige Kopf und der unsichtbare Leib fallen ganz, der
        // stehende nie; das Urteil nennt jeden Bruch
        const malen = (kopf) =>
            Uint8Array.from({ length: 9600 }, (_, i) => {
                const [x, y, c] = [(i >> 2) % 40, Math.floor(i / 160), i % 4];
                return [60, 160, 60, 255][c] + (kopf < 0 || x < 10 || x >= 30 || y < 10 || y >= 58 ? 0 : y < 18 ? 1 - kopf : 1) * [-30, -130, 30, 0][c];
            });
        const ms = (kopf) => strafeMass(malen(kopf), malen(0), malen(-1), 40, 60, STRAFE);
        check("K6 Selbst-Test: das Maß", ms(0).leib + ms(0).kopf === 0 && ms(0.6).kopf === 1 && ms(-1).leib === 1, JSON.stringify([ms(0), ms(0.6), ms(-1)]));
        const reihe = (k = {}) => Array.from({ length: 2 * STRAFE.je }, (_, j) => ({ seite: "A", probe: j, leibPx: 3000, leib: 0.01, kopf: 0.01, ...(j ? {} : k) }));
        const fall = (an, aus = reihe().map((b) => ({ ...b, kopf: 0.3 })), boden = { an: 0.002, aus: 0.04 }) => ({ traa: true, an, aus, boden });
        faelle("K6", urteilStrafe, [
            ["gesund", fall(reihe()), null],
            ["Kopf", fall(reihe({ kopf: 0.3 })), "Strafe: 1 von 8"],
            ["Rand", fall(reihe({ leib: 0.06 })), "Strafe: 1 von 8"],
            ["unsichtbar", fall(reihe({ leibPx: 0 })), "Strafe: 1 von 8"],
            ["blind", fall(reihe(), reihe()), "Schmuggel"],
            ["kein TRAA", { traa: false }, "Strafe: ohne"],
            ["Rückstrahl", fall(reihe(), undefined, { an: 0.04, aus: 0.04 }), "Strafe: der Rückstrahl"],
            ["Raster", fall(reihe(), undefined, { an: 0, aus: 0 }), "Strafe: der Rückstrahl"],
        ]);
        // K7 DAS GEHOBENE AUGE: gesund (21 Adressen mit eigenem Grund, 700 m nach 9,7 s, die Kosten je Stufe wie am Leib) und je
        // Bruch beim Namen — der Stand vor spanne-auge (kein Verb, die Lage nur der geladenen Saat: 1 von 21 Adressen) fällt ROT
        const kst = (h, k = {}) => ({ h, p50: 2.2, p95: 3, heapMB: 180, chunks: 25, meshes: 181, mtris: 0.512, leiber: 3, leibMeshes: 23, leibMtris: 0.03, ...k });
        const steigG = (je = {}) => ({
            faecher: Array.from({ length: STEIG.saaten + 1 }, (_, i) => ({ saat: `s${i}`, grund: 10 + i * 3.7, steig_s: 12.15 })),
            gleichM: 0,
            flug: { taste: "KeyR", a0: 2.1, hubM: 10.5, t700: 9.73, ende: 700.4 },
            kosten: STEIG.stufen.map((h) => kst(h || 2.1)),
            leibVorher: kst(2.1),
            schmuggel: { flug: { taste: "KeyR", hubM: 0, t700: null }, verschieden: 1 },
            ...je,
        });
        const fehlt20 = steigG().faecher.map((a, i) => (i < STEIG.saaten ? { saat: a.saat, fehler: "kein Leser der Adresse" } : a));
        faelle("K7", urteilSteig, [
            ["gesund", steigG(), null],
            ["die Lage nur der geladenen Saat (1 von 21 Adressen, der Stand vor spanne-auge)", steigG({ faecher: fehlt20 }), "Steig Fächer: 1 von 21 Adressen"],
            ["jede Saat trägt denselben Grund", steigG({ faecher: steigG().faecher.map((a) => ({ ...a, grund: 33.2 })) }), "Steig Fächer: 1 verschiedene Gründe"],
            ["das Gesetz zu lahm (0,5 → 700 m in 41 s)", steigG({ faecher: steigG().faecher.map((a) => ({ ...a, steig_s: 41 })) }), "Steig Fächer: das Gesetz braucht 41 s"],
            ["die geladene Saat weicht der Sicht", steigG({ gleichM: 0.4 }), "Steig Saat: die geladene Saat"],
            ["kein Verb in der Tasten-Tafel", steigG({ flug: { taste: null } }), "Steig: keine Taste trägt das Verb"],
            ["kein Verb hebt das Auge vom Leib", steigG({ flug: { taste: "KeyR", hubM: 0, t700: null, ende: 2.1 } }), "Steig: das Auge hebt sich in 3 s um 0 m"],
            ["zu langsam (700 m erst nach 41 s)", steigG({ flug: { taste: "KeyR", hubM: 4, t700: 41, ende: 700 } }), "Steig: das Auge steht erst nach 41 s"],
            ["die Decke hält das Auge (auf 120 m nach 30 s)", steigG({ flug: { taste: "KeyR", hubM: 4, t700: null, ende: 120 } }), "Steig: das Auge steht nach 30 s auf 120 m"],
            ["der Grund lädt mit der Höhe (2 000 m: 4 × Chunks)", steigG({ kosten: [kst(2000, { chunks: 100, mtris: 2.1 }), ...steigG().kosten.slice(1)] }), "Steig Kosten 2000 m: 2.1 Mio. Dreiecke (Leib 0.512) · 100 Chunks"],
            ["das Bild wird langsam mit der Höhe", steigG({ kosten: [kst(2000), kst(700, { p50: 9 }), ...steigG().kosten.slice(2)] }), "Steig Kosten 700 m: Bild p50 9 ms"],
            ["eine Stufe fehlt", steigG({ kosten: steigG().kosten.slice(1) }), "Steig Kosten: 4 von 5 Stufen"],
            ["die Wiese wächst im Flug (30.11.: 3 → 11 Leiber, 7 m: 25 Leib-Meshes mehr)", steigG({ kosten: [2000, 700, 70, 7, 0].map((h, i) => kst(h || 2.1, { leiber: 3 + 2 * i, leibMeshes: 23 + 6 * i, leibMtris: 0.03 + 0.008 * i })) }), null],
            ["ein Leib kostet in der Höhe mehr (7 m: 12 Meshes je Kreatur)", steigG({ kosten: [kst(2000), kst(700), kst(70), kst(7, { leibMeshes: 36 }), kst(2.1)] }), "Steig Kosten 7 m: 12 Meshes je Kreatur (3 Leiber; Leib 7.6667)"],
            ["die Leiber ungezählt", steigG({ leibVorher: { ...kst(2.1), leiber: undefined } }), "Steig Kosten: die Leiber je Stufe ungezählt"],
            ["der Leib vor dem Flug fehlt (die Klammer der Zeit)", steigG({ leibVorher: null }), "Steig Kosten: der Leib vor dem Flug ungemessen"],
            ["blind für das Auge ohne Hub", steigG({ schmuggel: { flug: { hubM: 10.5 }, verschieden: 1 } }), "Schmuggel: das Auge ohne Hub bleibt ungenannt"],
            ["blind für die Lage nur der geladenen Saat", steigG({ schmuggel: { flug: { hubM: 0 }, verschieden: 21 } }), "Schmuggel: die Lage nur der geladenen Saat bleibt ungenannt"],
        ]);
        // K8 DAS FELD TRÄGT JEDES BEWEGTE DING: die Klassen eines Zensus (getragen / bewegt), der Schmuggel trägt nichts
        const zen = (kl, ziel = true) => ({ ziel, klassen: Object.fromEntries(Object.entries(kl).map(([k, [b, g]]) => [k, { bewegt: b, getragen: g }])), beispiele: [{ kl: "kreatur", name: "vogel", i: 3, soll: [4.8, -1.1], gem: [0, 0] }] });
        const leben = { leib: [1, 1], mensch: [6, 5], kreatur: [12, 11], wagen: [3, 3], durchsichtig: [40, 0] };
        const still = { leib: [1, 0], mensch: [6, 0], kreatur: [12, 0], wagen: [3, 0] };
        faelle("K8", urteilFeld, [
            ["gesund", { traa: true, an: zen(leben), aus: zen(still) }, null],
            ["kein Ziel (der Stand vor bewegungs-feld)", { traa: true, an: zen(still, false), aus: zen(still, false) }, "Feld: der Szenen-Pass trägt kein Ziel „bewegung“ — 22 von 22"],
            ["die Vögel ohne Feld", { traa: true, an: zen({ ...leben, kreatur: [12, 2] }), aus: zen(still) }, "Feld: kreatur 10 von 12 ohne ihre Bewegung — kreatur „vogel“"],
            ["die Räder ohne Feld", { traa: true, an: zen({ ...leben, wagen: [3, 1] }), aus: zen(still) }, "Feld: wagen 2 von 3"],
            ["nichts bewegt sich", { traa: true, an: zen({ leib: [1, 1] }), aus: zen(still) }, "Feld: 1 bewegte Dinge im Bild"],
            ["blind für den Schmuggel", { traa: true, an: zen(leben), aus: zen(leben) }, "Schmuggel ungenannt"],
            ["kein TRAA", { traa: false }, "Feld: ohne"],
        ]);
        // DIE EINE LESUNG JEDES ZIELS DER WELT (`__weltLicht.zeilenSchritt`) am Maß des Vendors (WebGPU: (h − 1) · Zeile + w · Texel, die
        // Zeile auf 256 Byte): die 33 × 18 Kacheln des Rückstrahls in Halb-Float lesen 256 Elemente je Zeile (`Länge / Höhe` las 249, der
        // Boden kam blau), die Umgebung 128 × 64 und das dichte WebGL lesen dicht
        check("K6 Selbst-Test: der Zeilen-Schritt", fadenScope(["foundry-core.js", "welt-licht.js"]).__weltLicht.zeilenSchritt(new Uint16Array(4484), 33, 18) === 256);
        const n4 = { n: 4, max: 0 };
        const gesund = {
            orte: { ankunft: ort(0, {}), ufer: ort(0.004, {}), lichtung: ort(0, {}), hang: ort(0, {}) },
            schmuggel: { laub: { max: 0.4, taeter: { "Laub baum_eiche": 0.4 } }, fels: { max: 0.3, taeter: { "Fels Formation": 0.3 } } },
            wiegt: 9,
            raster: [],
            rasterSchmuggel: { key: "foliage|wiegt|jahr:schilf", genannt: true },
            gestalt: { skaliert: true, eckeImGewicht: false },
            gestaltSchmuggel: { skaliert: true, eckeImGewicht: true },
        };
        faelle("K1", (b) => urteil({ ...gesund, ...b }), [
            ["gesund", {}, null],
            ["Eichenkrone vor der Linse (Befund A 44)", { orte: { ...gesund.orte, ufer: ort(0.437, { "Laub baum_eiche": 0.43 }) } }, "ufer third: Deckung im Freiraum bis 43.7 %"],
            ["Strauch vor dem Ich-Auge (Befund C 12)", { orte: { ...gesund.orte, hang: ort(0.99, { "Laub Streu": 0.99 }) } }, "hang third: Deckung im Freiraum bis 99.0 %"],
            ["kein GT", { orte: { ...gesund.orte, ankunft: { modi: { third: n4, first: n4, ritt: { n: 0, grund: "kein GT" } } } } }, "ankunft ritt: keine Stellung"],
            ["fremde Maske", { orte: { ...gesund.orte, hang: { modi: { third: { ...n4, fremd: true }, first: n4, ritt: n4 } } } }, "hang third: ein Pflanzen-Stoff trägt eine fremde Maske"],
            ["Linse blind für Laub", { schmuggel: { laub: { max: 0, taeter: {} }, fels: gesund.schmuggel.fels } }, "Schmuggel: ein Laub-Stoff ohne Durchsicht bleibt ungenannt"],
            ["Linse blind für Fels", { schmuggel: { laub: gesund.schmuggel.laub, fels: { max: 0, taeter: {} } } }, "Schmuggel: ein Fels vor der Linse bleibt ungenannt"],
            ["Krone ohne Durchsicht (die Kronen-Stellung, K20)", { schmuggel: { ...gesund.schmuggel, krone: { max: 0.31, hub: 14, taeter: { "Laub baum_tanne": 0.31 } } } }, "Krone: die Durchsicht öffnet das Laub in der Krone nicht"],
            ["ein Ort fehlt", { orte: { ankunft: gesund.orte.ankunft, ufer: gesund.orte.ufer } }, "hang: nicht gemessen"],
            ["das Schilf sticht im Saum aus (GTX 42048540)", { raster: ["foliage|wiegt|jahr:schilf"] }, "Streu-Raster: 1 von 9 wiegenden Stoffen stechen im Saum aus (foliage|wiegt|jahr:schilf)"],
            ["keine Nah-Streu gebaut", { wiegt: 0 }, "Streu-Raster: kein wiegender Streu-Stoff gebaut"],
            ["Linse blind für das Raster", { rasterSchmuggel: { key: "foliage|wiegt", genannt: false } }, "Schmuggel: ein wiegender Streu-Stoff mit Maske bleibt ungenannt"],
            ["das Gewicht je Ecke (aea21f39, der Keil)", { gestalt: { skaliert: true, eckeImGewicht: true } }, "Streu-Gestalt: das Weichen liest die Ecke im Gewicht"],
            ["Linse blind für die Gestalt", { gestaltSchmuggel: { skaliert: true, eckeImGewicht: false } }, "Schmuggel: das Gewicht je Ecke bleibt ungenannt"],
        ]);
        // K4 — DAS BEWEISBILD PRÜFT SICH SELBST (K32, scripts/lib/abnahme-urteil.cjs): dieselbe Nah-Deckung steht in der EINEN
        // Aufnahme jedes Beweisbilds. Die ABNAHME-Zeile nennt jeden eingeschmuggelten Fall beim Namen (Kamera im Laub, Ziel hinter
        // Fels oder außerhalb, Schwarz-, Weiß-, Flachbild, fremder Stand, Bühne, Gerät, null und vakuös), die
        // Beweisbilder vom 13.10. (spec/abnahme) fallen ROT, und die Aufnahme misst, urteilt und wirft (der Vor-Stand ohne Wurf feuert).
        const AU = require("./lib/abnahme-urteil.cjs");
        const fdir = path.join(root, "spec", "abnahme");
        const abnahmeBrueche = AU.abnahmeSelbsttest(fdir);
        check("K4 Selbst-Test: die Abnahme-Zeile nennt jeden eingeschmuggelten Fall und jede Fixture beim Namen", abnahmeBrueche.length === 0, abnahmeBrueche.join(" · "));
        // K5 — DIE SOLL-TAFEL (K63, spec/abnahme/soll-tafel.json, AAAA Schritt 0): je sichtbarer Klasse das Soll (eigen,
        // gerechnet oder GELESEN — KOPF_SOLL aus dem Kern, die Toleranz der Albedo-Tafel), das Budget je LOD-Stufe aus dem
        // Haushalt und EIN Maß, dessen Ist die Linse aus der Rohdatei rechnet (die Messung der Werkbank in der Tafel, die Zeile der
        // Albedo-Tafel). Die Wand: kein Bruch der Tafel (ein Ist von Hand, ein Verweis ohne Ziel oder ohne Leser, ein gerechnetes
        // Band ohne Rechnung, eine Messung über ihrem Rauschen, eine Haushalt-Klasse fehlt), Teilung und Maße geeicht, jeder
        // eingeschmuggelte Bruch fällt beim Namen; ein ROTES Maß ist der Auftrag der nächsten AAAA-Karte, nie ein Bruch der Wand.
        const sollTafel = jsonLesen(path.join(fdir, "soll-tafel.json"));
        // die Quelle des Urteils (abnahme-urteil `sollQuelle`): dieselbe, mit der der Schreiber der Tafel jede Messung prüft
        const sollQ = AU.standLeser(root).sollQuelle();
        const sollBrueche = AU.sollTafelSelbsttest(sollTafel, sollQ);
        check("K5 Selbst-Test: die Soll-Tafel ohne Bruch, Teilung und Maße geeicht, das Ist aus der Rohdatei, jeder Tafel-Bruch beim Namen", sollBrueche.length === 0, sollBrueche.join(" · "));
        const sollU = AU.sollTafelUrteil(sollTafel, sollQ);
        // K5 haar.K1 — DAS FELL AN DER STATION OHNE RAUSCHEN (w10-figur, w20-haar-arm): das Rechenmodell der Schale (tetrapoda
        // `fellStrichProbe`, eine Probe je Szenen-Pixel wie die GPU) am Arm des Station-Wolfs (1,95 Pixel je Strähnen-Zelle) und am
        // Third (0,55): am Arm weiche Striche (Energie des Feindetails 0,05 … ½), am Third glatt; die harte Kante der Locke (Abgabe
        // w20 im Raster 1,4: GTX dbf081c5 arm 0,3645 / third 0,3194), die Locke ohne Raster (GTX 0,441) und die Strich-14-Locke
        // (w10-figur, GTX 0,4268) fallen beim Namen
        const f1 = fadenScope(["tetrapoda-core.js"]).__tetrapodaCore.fellStrichProbe((u8, m, n) => AU.klassenMasse(u8, m, n, n).strich);
        check("K5 haar.K1: Fell am Arm weich, am Third glatt, Mutanten darunter", f1.gruen, JSON.stringify(f1));
        // K5 mensch.K4 — DAS GESICHT UNTER SEINEM LICHT (w12-gesicht, koerper `gesichtSelbsttest`): das gemalte Gesicht liest seine
        // Albedo im Schatten der Kamera des Spiels wie in der Sonne, jede Mutante (Lippe im Ton der Wange, Sklera im Saum der Höhle,
        // Lider über der Iris, das Auge ohne Spur, die Wange ohne Albedo) fällt beim Namen. K5 haar.K2 — DER GLANZ DES HAARS UNTER DEM
        // PIXEL (w27-haar-arm-2, koerper `haarGlanzSelbsttest`; beide über `lichtSelbsttest`): wo ein Pixel mehrere Strähnen deckt,
        // flimmert kein Lappen (das Maß geeicht an K6 der Radeon), sein Band hält die Energie; die Mutanten (ohne Fußabdruck — der
        // Stand w26, Kopf 9,6–10,6 % durchsichtig —, mit dem Wurf der Strähne, die Norm ohne Wurzel) fallen beim Namen
        const g1 = fadenScope(["koerper-core.js"]).__koerperCore.lichtSelbsttest();
        check("K5 mensch.K4: Gesicht und Haar im Licht, jede Mutante beim Namen", g1.length === 0, g1.join(" · "));
        console.log(`   SOLL-TAFEL: ${sollU.rot} von ${sollU.zeilen.length} Klassen ROT (nach Wirkung):`);
        for (const z of sollU.zeilen) console.log(`     ${AU.sollTafelZeile(z)}`);
        selbsttestEnde(errs, "die Kamera-Laub-Linse nennt ihre Täter beim Namen.");
        process.exit(0);
    }


    const t0 = Date.now();
    await server.lausche(PORT);
    const browser = await starteBrowser({ art: BILD ? "linse" : "null", frist: 900000 });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    if (!BILD) await nullRenderer(page);
    // der Dorf-Zug ruht (die Häuser der Mess-Wiese setzt die Linse fest): die Ankunft trägt ihn (`server.zeige`, haushalt genesis)
    // DER START DER WELT — die EINE Stelle jeder Seite der Linse, auch der Prüfbühne und des Körper-Studios (CI 26./27.10.,
    // swiftshader: 43–50 kalte Programme an der Mess-Wiese, der Regen der Front seit fk2-uhr 71 s, der Reload riss nach 60 s
    // hinter `renderPipeline_spiegel:strahl`, gezeichnet vom rAF-Loop zwischen zwei Aufrufen). Auf dem CPU-Raster das Holz
    // kienspan (Lehre 26); die Linse taktet selbst wie unter dem Null-Renderer; die Bühne hält Mittag · Sonne · Sommer über das
    // Wort des Spielers (Wand 3). Gewartet wird in Bau-Ereignissen, nie nach der Wanduhr: vor dem Abschied einer Seite landet
    // jede offene Pipeline (`__erstRuhe`; steht der Bau 10 min ohne Fortschritt, bricht sie beim Namen — auf swiftshader dauert
    // EIN Programm bis Minuten), die neue Welt ist da (`__weltDa`); ein Hänger steht in der Stall-Akte.
    const adresse = BILD && !istHardwareAdapter(browser.adapter) ? "index.html?holz=kienspan" : "index.html";
    const bereit = async (rest = adresse, welt = null) => {
        await page.evaluate(() => window.__erstRuhe?.(() => {}, { erstFristMs: 6e5 }, "der Abschied der Welt"));
        await (welt ? weltTor(page, welt) : server.zeige(page, 0, rest));
        if (rest !== adresse) return;
        await page.evaluate(async () => (await __weltDa((r) => r.state.rendererReady)).state.renderer.setAnimationLoop(null));
        await buehne(page);
    };
    await bereit();
    let m = null;
    // K6 zuerst: der Prüfplatz ist der Ort der Ankunft (die übrigen Teile ziehen um)
    const strafe =
        TEILE.includes("strafe") &&
        (await page
            .evaluate(leibStrafe, { ...STRAFE, ...require("./lib/welt-orte.cjs").messort("genesis"), mass: `${strafeMass}` })
            .catch((e) => ({ err: fehlerStapel(e) })));
    // K8 am selben Platz: das Feld trägt jedes bewegte Ding
    const feld =
        TEILE.includes("feld") &&
        (await page.evaluate(feldZensus, { ...FELD, ...require("./lib/welt-orte.cjs").messort("genesis") }).catch((e) => ({ err: fehlerStapel(e) })));
    if (TEILE.includes("laub")) {
        await page.evaluate(WASSER_INSTALL); // __wasserOrte + __weltOrt: die Orte aus der Welt
        await page.evaluate(leibInstall, { R: LEIB_R }); // der Wagen des Ritts (`gtHolen`)
        m = await page.evaluate(probe, { orte: ORTE, radius: RADIUS, saum: SAUM, nahMax: NAH_DECKUNG_MAX, hubMax: SCHMUGGEL_HUB_M, jeOrt: 5, jeStreu: 2, gw: 48, gh: 27 });
    }
    // K7 nach der Nah-Deckung (die Ankunft steht dort, wo die Welt sie setzte): das Auge steigt an der Mess-Wiese
    const steig = TEILE.includes("steig") && (await page.evaluate(leibSteig, { ...STEIG, x: WIESE.x, z: WIESE.z, blick: WIESE.blick }).catch((e) => ({ err: fehlerStapel(e) })));
    let gang = null;
    let leib = null;
    if (TEILE.includes("leib")) {
        await page.evaluate(leibInstall, { R: LEIB_R });
        leib = { wiese: await page.evaluate(leibWiese, { x: WIESE.x, z: WIESE.z, quote: LEIB_WIESE }) };
        if (TEILE.includes("gang")) {
            await page.evaluate(WASSER_INSTALL); // __weltOrt: der Steilhang aus der Welt
            gang = await page.evaluate(leibGang, { ...GANG, zwei: TEILE.includes("gang2") });
        }
        // die Prüfbühne, geboren wie im Spiel durch die Tür (`weltTor`)
        await bereit(adresse, jsonLesen("spec/pruefbuehne/welt.json"));
        await page.evaluate(leibInstall, { R: LEIB_R });
        leib.hang = await page.evaluate(leibHang, { hang: HANG, n: LEIB_HANG_N });
        leib.proben = [...(leib.wiese.proben || []), ...(leib.hang.proben || [])];
        leib.spruenge = leib.wiese.spruenge;
    }
    await browser.close();
    server.close();

    // DIE MESSUNG ALS AKTE (statt dreier Druck-Tafeln, w12-leib-sicht): jede Zahl je Ort, Sicht, Pose und Gang steht roh in
    // kamera-laub.json im Temp-Ordner — das Urteil je Teil nennt seine Täter beim Namen in seiner Zeile
    const akte = path.join(require("os").tmpdir(), "kamera-laub.json");
    jsonSchreiben(akte, { laub: m, leib, gang, strafe, feld, steig });
    console.log(`  die Akte: ${akte}`);
    if (m) {
        const v = urteil(m);
        check("K1 kein Laub, Strauch oder Fels vor der Linse (Deckung ≤ 2 %), der Schmuggel fällt", v.length === 0, v.length ? "Täter: " + v.join(" · ") : "");
    }
    if (TEILE.includes("leib")) {
        const v = urteilLeib(leib);
        check(`K2 die Linse nie in Fels, Boden oder Box — 0 von ${LEIB_N} Posen, Proben und Sprünge ≤ Vor-Stand`, v.length === 0, v.length ? "Täter: " + v.join(" · ") : "");
    }
    if (TEILE.includes("gang")) {
        for (const [stufe, name] of [
            [1, "K4 der Gang in Third: die Kugel der Linse nie in Fels oder Bau, 0 Nah-Pixel von Fels, Gelände, Rinde und Bau, Ruck p95 ≤ 0,02 m, die Linse nennt den Arm ohne Flügel-Leib"],
            [2, "K4 Staffel 2: der Gang auch im Haus, am Steilhang, beim Sprint"],
        ].slice(0, TEILE.includes("gang2") ? 2 : 1)) {
            const v = urteilGang(gang, stufe);
            check(name, v.length === 0, v.length ? "Täter: " + v.join(" · ") : "");
        }
    }
    if (strafe) {
        const v = urteilStrafe(strafe);
        check(`K6 Strafe am Prüfplatz — ${(strafe.an || []).map(strafeZeile)} · Rückstrahl ${pct(strafe.boden?.an)}`, !v.length, v.join(" · "));
    }
    if (feld) {
        const v = urteilFeld(feld);
        check(`K8 das Feld trägt jedes bewegte Ding — ${feld.an ? feldZeile(feld.an) : "—"} · Schmuggel ${feld.aus ? feldZeile(feld.aus) : "—"}`, !v.length, v.join(" · "));
    }
    if (steig) {
        const v = urteilSteig(steig);
        const tragen = (steig.faecher || []).filter((a) => Number.isFinite(a.grund)).length;
        check(`K7 das Auge steigt: ${tragen} von ${STEIG.saaten + 1} Adressen tragen Grund, ${STEIG.zielM} m nach ${steig.flug?.t700 ?? "—"} s (Taste ${steig.flug?.taste ?? "—"}), keine Stufe kostet mehr als der Leib`, !v.length, v.length ? "Täter: " + v.join(" · ") : "");
        console.log(`   STEIG je Stufe: ${steigZeile(steig)}`);
    }
    console.log(`  Lauf ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    wandEnde(errs, "die Kamera steckt nie in Laub, Strauch, Fels oder Boden.");
});
