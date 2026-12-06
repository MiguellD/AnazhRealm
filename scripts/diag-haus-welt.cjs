// diag-haus-welt.cjs — DAS HAUS DER WELT IST BEGEHBAR, WIE ES GEZEICHNET IST (gate:haus-welt). Die Linse ruft die ECHTEN
// Pfade (headless, Null-Renderer): `spawnSettlement` (das Drehbuch-Dorf 7/18), die Foundry liefert die Stufen, der Spieler
// geht über den Sim-Schritt (`_stepFixedSim`, W-Taste):
//   W1  TÜR: vom Podest vor der Haustür geht der Körper 1 m hinter die Schwelle — je Haus, gedrehte eingeschlossen
//   W2  DIELE: drinnen steht der Fuß auf der Diele des Gesetzbuchs (± 3 cm; das Gesetzbuch rechnet die Probe selbst)
//   W4  GRUNDRISS: keine Natur (die Arten des Terrain-Studios) im Grundriss eines Hauses des Drehbuch-Dorfs, keine Natur
//       (Eintrag, Streu-Zelle, Kachel-Pflanze) auf Straße, Feldweg, Platz, Anger oder Acker des Dorfs (die Wege-Karte).
//   W4b DAS FERNE DORF: ein Dorf entsteht 300 m vom Spieler — keine lebende Streu-Zelle in seinen Häusern, auch nicht, wenn
//       die Region unter ihm neu baut; der Spieler läuft hin — kein Natur-Eintrag, keine Streu-Zelle, keine Kachel-Pflanze
//       im Grundriss. Alle Quellen setzen durch EINE Wand (`_naturSetzen`); gewartet wird auf den Konsum, nie auf Takte.
//   W5  KOLLISION == OPTIK: an jedem Punkt eines 0,5-m-Rasters im Kern-Grundriss urteilt die Welt-Kapsel (der Löser
//       `_resolveCapsuleVsAABB` gegen die Boxen des Hauses) wie das Gesetzbuch (dieselbe Wand-Regel gegen seine Solids) ≥ 97 % —
//       JE EBENE (Keller, jede Diele, Dachboden), und kein fremdes Werk hält dort den Leib (der Struktur-Löser des Spielers);
//       JE GIER: jedes feste Teil jedes Baus kollidiert bei 30° wie bei 0° (der Chokepoint `_blockerComputePartAABB`)
//   W6  DER FRONTALE ANLAUF: je Kultur läuft der Körper von 6 m vor der Front durch die Tür — mit der Hülle des Fernkörpers allein
//       (EINE Hülle je Haus: davor keine Blocker) und während die Fernstufe 2 bzw. 1 steht; vor der Schwelle höchstens 1,3 m über dem Boden, nie 1 m
//       darunter, der Korridor ist begehbar (stetig, solide)
//   W7  BAU IM BAU: kein Haus des Drehbuch-Dorfs steht in einem Bau, der vor ihm stand, vor keiner Haustür dessen Wand;
//       derselbe Akt ein zweites Mal am selben Anker: kein Haus, Brunnen oder Stand des zweiten Dorfs steht im ersten
//   W8  DIE LICHTUNG: der Freiraum des Genesis-Orts (fachwerk GENESIS_ORT.freiraum, der Plan bestimmt beide Radien) ist ein
//       Grundriss derselben Wand — über ihm keine Krone, keine Kachel-Pflanze, auf dem Band bis zur Reichweite der Nah-Streu
//       davor wachsen sie (die Probe sieht); der Hain der KI wächst weder dort noch im Grundriss eines Dorf-Hauses (Gegenprobe
//       150 m weiter: er wächst), jede Absage nennt den Grund der Natur-Wand (NATUR_WAND_GRUND). DER ORT: kein Element des
//       Plans fällt still (die Absage der Wurzel steht beim Namen, `_genesisAbsagen`), ein Damm räumt den Hain aus seinen Boxen.
//   W10 SPIELGANG: Tür, Keller, jeder Lauf bis zum Dachboden, auch am Spur-Rand — kein Hub > 0,3 m je Schritt, kein Tier im Haus;
//       mit der Phase start JEDES Haus des Start-Dorfs (aus seinem Plan); sein Innen-Bild misst siedlung.K1 Staffel 2 in der Sitzung
//   W9  DAS GRUND-DATUM (S4): je Box des Körper-Satzes (fachwerk `grundVon`) kein Büschel der Nah-Wiese, dessen Halme
//       hineinreichen, keine Erde über der Diele; `--bild`: Halm- und Boden-Pixel je Box 0, Third vor jedem Haus 0, das Haus
//       des Spielers setzt die Werkstatt; am See und am Fluss der Mess-Wiese je Ego und Third kein Halm unter dem Spiegel.
//       ABBAU · PLAN · WAISE · ZUG · AUSSTATTUNG: der Grund fällt mit dem Bau, liegt vor seiner Hülle, trägt stets einen Bau;
//       der Zug des Start-Dorfs überlebt Sperre und Reload, Brunnen, Laternen und Stände stehen am Ort des Plans.
//   W11 DER FREMD-SLOT (bauen.K2 Staffel 2, Phase fremd): ein Haus mit Keller, über die Werkstatt auf die Gasse des Dorfs gesetzt —
//       der Plan des Orts legt Gasse und Feldweg um seine Platte (Plan und Wege-Karte vorher im Grundriss, nachher nicht), sein
//       Erdbau ist byte-gleich seinem Ein-Slot-Plan und im Plan `fest`, der Gang (W10) führt in den Keller ohne Hub.
//   W12 DIE WAND VOR DEM BILD (Fund abb94b0dcc, Node, `--wand` allein): ein Haus, dessen Bereich in Raten in den Satz tritt, zählt nicht als Bild —
//       Masse, Welt-March-Satz und Stellvertreter weichen erst dem ganzen Bau (`_archBildGanz`); die letzte Rate weckt ihn
//   --selftest: je Defekt serviert der Server die Basis-Zeile des Stamms — GENAU die Probe dieses Defekts wird rot;
//   die Welt eines Selbsttests fährt nur die Phase seines Täters (haus · lichtung · bau · w4 · w4b · w6), der Hauptlauf alle.
//   node scripts/diag-haus-welt.cjs [--selftest [--nur=promotion,nahstreu]] [--phasen=lichtung]
"use strict";
const {
    statikServer,
    starteBrowser,
    nullRenderer,
    warteAufWelt,
    teilAus,
    ROOT,
    hauptLauf,
    pngDatei, SELBSTTEST, path, fs, stammLib, jsonSchreiben, akteUrteil, PROBE_WARTET, selbstWelt } = require("./lib/welt-boot.cjs");
const { WASSER_INSTALL } = require("./lib/wasser-linse.cjs");

const SELBST = SELBSTTEST;
// --nur=promotion,nahstreu: nur diese Selbsttests (der Hauptlauf fährt immer)
const NUR = (process.argv.find((a) => a.startsWith("--nur=")) || "--nur=").slice(6).split(",").filter(Boolean);
// --phasen=lichtung,w4: der Hauptlauf fährt nur diese Phasen (eine gezielte Messung; ohne die Option alle)
const PHASEN = (process.argv.find((a) => a.startsWith("--phasen=")) || "--phasen=").slice(9).split(",").filter(Boolean);
// --bild: W9 aus dem Ausgabe-Bild, echter Renderer (lokal unter dem GPU-Schloss); der Lauf fährt nur die Phase grund
const BILD = process.argv.includes("--bild");

// W12 DIE WAND VOR DEM BILD (haus-wand, Fund abb94b0dcc; Node, vor jedem Browser — `--wand` fährt sie allein): die echten Methoden
// des Stamms (`_archBildGanz`, `_bauSatzBildSteht`, `_stadtMasseStand`) an einem Doppel-Zustand. Ein fränkisches Haus der Stadt tritt
// zum ersten Mal auf: Dach (680 Ecken) und Glas (164) stehen im Satz, die Wand (11 220) tritt in Raten ein. „Ohne Wand“ heißt: seine
// Masse wich, während die Wand in Raten stand — an Markt Daetert stand so das Satteldach über ≈ 40 dunklen Scheiben (Radeon 16:5x).
// Soll 0; nach der letzten Rate weckt der Bereich das Haus, und die Masse weicht. SELBST-TEST: mit der Basis (der Vorgänger weicht
// dem gezeichneten Bau, `_archIsRendered`) steht das Haus ohne Wand (1).
function wandProbe(basis) {
    const vm = require("vm");
    const ctx = vm.createContext({ AnazhRealm: function () {}, THREE: {}, globalThis: {}, _stammZonen: () => {} });
    for (const [f, k] of [
        ["stamm/siedlung-bauten.js", "AnazhRealm_siedlung_bauten"],
        ["stamm/siedlung-satz.js", "AnazhRealm_siedlung_satz"],
        ["stamm/siedlung-wege.js", "AnazhRealm_siedlung_wege"],
    ])
        vm.runInContext(
            fs.readFileSync(path.join(ROOT, f), "utf8").split(/\nAnazhRealm\./)[0] + `\n;globalThis.${k} = ${k};`,
            ctx
        );
    const [B, S, W] = ["bauten", "satz", "wege"].map((k) => ctx.globalThis["AnazhRealm_siedlung_" + k].prototype);
    const geweckt = [];
    const r = {
        _archIsRendered: B._archIsRendered,
        _archBildGanz: basis ? B._archIsRendered : B._archBildGanz,
        _bauSatzBildSteht: S._bauSatzBildSteht,
        _stadtMasseStand: W._stadtMasseStand,
        _cullWecken: (e) => (geweckt.push(e), r.state.stadtFerne.schmutz.add(e)),
        _stadtMasseSchreiben: (F, e, j, an) => (e.anH[j] = an ? 1 : 0),
    };
    const gruppe = (teil, n) => ({ key: "f:fraenkisch|2|ov:w12:" + teil, satz: "bauSatz|s2", liveCount: 1, slotEntry: [], geom: { attributes: { position: { count: n } } } }); // prettier-ignore
    const [dach, wand, glas] = [gruppe(0, 680), gruppe(1, 11220), gruppe(3, 164)];
    const haus = { type: "haus_fraenkisch", instanced: true, instSlots: [dach, wand, glas].map((g) => ({ key: g.key, slot: 0 })), _masse: true }; // prettier-ignore
    for (const g of [dach, wand, glas]) g.slotEntry[0] = haus;
    const satz = { bloecke: new Map([dach, glas].map((g) => [g.key, { bau: { cnt: 1 } }])) };
    const los = { e: { anH: new Uint8Array([1]) }, j: 0, weg: false };
    r.state = {
        archInstanceGroups: new Map([dach, wand, glas].map((g) => [g.key, g])),
        chunkSaetze: new Map([["bauSatz|s2", satz]]),
        bauSatzRaten: new Map([[wand.key, { key: wand.key }]]),
        satzStoffe: new Map([["bauSatz|s2", { name: "bauSatz" }]]),
        stadtFerne: { von: new Map([[haus, los]]), schmutz: new Set([haus]) },
    };
    r._stadtMasseStand();
    const ohneWand = !los.e.anH[0] && !(satz.bloecke.has(wand.key) && !r.state.bauSatzRaten.has(wand.key)) ? 1 : 0;
    r.state.bauSatzRaten.delete(wand.key); // die letzte Rate: der Bereich wird Bürger
    satz.bloecke.set(wand.key, { bau: { cnt: 1 } });
    r._bauSatzBildSteht(wand);
    r._stadtMasseStand();
    return { ohneWand, geweckt: geweckt.length, masseDanach: los.e.anH[0] };
}
function wandUrteil() {
    const [w, b] = [wandProbe(false), wandProbe(true)];
    const f = [];
    if (w.ohneWand !== 0 || w.geweckt !== 1 || w.masseDanach !== 0)
        f.push(`W12 Wand: Häuser ohne Wand ${w.ohneWand} (Soll 0), geweckt ${w.geweckt}, Masse danach ${w.masseDanach}`);
    if (b.ohneWand !== 1) f.push(`W12 SELBST-TEST: die Basis (\`_archIsRendered\`) lässt ${b.ohneWand} Häuser ohne Wand — die Wand ist blind`); // prettier-ignore
    console.log(`  W12 Wand vor dem Bild: Häuser ohne Wand ${w.ohneWand} (Basis ${b.ohneWand}), geweckt ${w.geweckt}`);
    for (const x of f) console.log("  ❌ " + x);
    return f.length;
}
if (process.argv.includes("--wand")) process.exit(wandUrteil() ? 1 : 0);

// DIE DEFEKTE (spec/haus-welt/defekte.json, die Folge der Selbsttests): je Defekt [[die Phase seiner Welt, die Proben, die er
// rot macht], die Basis-Zeilen [geheilte Form im Stamm, Basis-Form] bzw. [Datei, geheilt, Basis] bzw. am Glied { glied, basis }].
// Was jeder bricht:
//   huelle: die Blocker lesen die Hülle des Gesetzbuchs nicht (am Glied `_hausBlockerBoxen`): keine Böden, Tritte, Innenwände
//   obb: die gedrehte Box als achsparallele Welt-AABB gelesen
//   grundriss: die Natur wirft in den Grundriss, und das Dorf räumt nicht · die Wand des Orts (`_ortWand`) trägt den
//       Grundriss für die Natur-Wand und den Solitär · die Räumung lebt an der Wurzel (`spawnArchitecture`) und an der
//       Ankunft der Hülle (`_hausHuelleSetzen`)
//   streu: die Streu der Region räumt nicht, wenn das Dorf kommt
//   streuwand: die Streu-Zelle läuft an der Wand vorbei (der Neubau der Region)
//   promotion: die Promotion läuft an der Wand vorbei (und Region wie Neubau lassen die Zellen stehen — sonst erreicht
//       keine den Ring)
//   nahstreu: die Nah-Streu läuft an der Wand vorbei
//   lichtung: DIE LICHTUNG (W8): die Wand kennt die Flächen des Genesis-Orts nicht
//   platz: DER FREIRAUM IST NUR DER KERN: die Wand hält 0,3 des Freiraums frei
//   ortabsage: DIE ABSAGE DER WURZEL (W8 Ort): die Wurzel sagt einem Tor des Plans ab (`tat`) — der Wirt muss es beim Namen
//       melden, nie still als stehend buchen
//   baugrund: EIN BAU OHNE HAUS-ZEILE TRÄGT KEINEN GRUNDRISS: Tor, Esse, Brunnen, Damm — die Natur wirft in ihn,
//       nichts räumt
//   weg: DIE WAND KENNT DEN WEG NICHT: Weg, Platz und Acker eines Dorfs urteilen nur über die Wiese
//   dach: DAS WERK IM STEIN: der Satz setzt seine Werke auf den Boden des Gesetzes, nie auf den Bau, der dort trägt
//   lichtungwald: eine Quelle geht an der Wand vorbei: die Wald-Schlange setzt ihre Würfe direkt
//   kihain: eine Quelle geht an der Wand vorbei: der Hain der KI (`spawn_studio`) setzt seine Natur direkt — an der
//       Plattform UND im Haus
//   stumm: die Wand nimmt still: der Hain fällt ohne Absage — der Chat sagte „gewachsen" bei 0 Bäumen
//   fernstufe: die Fernstufe trägt ihre Bounding-Box statt der Solids des Gesetzbuchs (das Gesetzbuch reist über den
//       Worker — auch der Fernkörper: der Anlauf am kalten Haus stößt an seine Box)
//   zweithuelle: das Haus des Studios trägt vor seiner ersten Lieferung Blocker aus einer zweiten Quelle (am Glied
//       `_hausHuelleKommt`: der Bauplan der Art statt keiner Hülle — bis eine-huelle vier Wände aus der Tür-Zeile)
//   fernleer: der Fernkörper trägt keine Hülle (der Stand vor eine-huelle): das kalte Haus bekommt sie nie
//   bauwand: die Siedlung baut ohne Bau-Wand (ein Haus darf in einem bestehenden Bau stehen): die Slot-Quelle, die
//       Ort-Wahl (`_ortTraegtWirt`) und ihr Urteil vor dem Plan im Faden (fachwerk `ortImBau`, w28-stadt-grammatik) lesen
//       dieselbe Wand — der Defekt nimmt sie allen dreien (mit zweien wich der Ort im Faden aus: der Selbsttest war blind, z397)
//   stab:
//   kletter: W10: der Stab (die Brüstung) trägt · der Spieler klettert an jeder gestreiften Wand · an keiner
//   startslot: W10: jeder Slot des Start-Dorfs östlich seiner Mitte fällt geschlossen — das Dorf steht nicht ganz
//   tierbau: W10: der Bau räumt den Wurf des Felds nicht, am Deckel der Tiere
//   wand:
//   grundkeller: W9: der Erdbau kennt keinen Keller
//   grundbueschel: W9: der Kreis des Büschels ohne seine Skala (die Weite der Vorlage gilt je Skala 1)
//   abbau: W9: der Abbau lässt den Grund liegen
//   grundplan: W9: der Grund wartet auf die Hülle
//   riegel: W9: die Hülle wartet nicht auf den Grund (der Riegel in `_hausHuelleSetzen` fehlt; die Linse erzwingt die Folge
//       Hülle vor Grund im Ort-Faden — ohne Riegel ROT in jedem Lauf)
//   vorplatz: W9 SLOT: das gesetzte Haus legt seinen Plan ohne Vorplatz
//   fremdslot: W11: der Plan kennt keinen Fremd-Slot (die Gasse läuft durch das gesetzte Haus) · das Haus auf dem
//       Erdbau eines Orts legt keinen Grund (sein Keller ist Erde)
//   fremdkeller:
//   netzindex: W11: die Tür am Netz überlebt ihr Netz (gemerkt neben dem Grund statt an ihm, der Stand vor netz-index) — nach
//       dem Tausch des Plans hängt sie an einem Knoten des alten Grunds
//   waise: W9: der geschlossene Slot lässt seinen Grund liegen
//   ausstattung: W9: der Plan stellt einen Brunnen in ein Haus (in die Mitte seines ersten Loses — bis w28-stadt-grammatik
//       legte der Defekt nur das Weichen ab: am Markt der Stadt-Grammatik stand kein ungeprüfter Brunnen mehr vor einem Haus,
//       der Selbsttest war blind, z397)
//   zugreload: W9: die Wiederkehr nach dem Reload reiht die offenen Slots nicht ein
//   verblassen: W9: das Verblassen nimmt nur den Eintrag
//   kipp: W5 je Gier: das gekippte Teil fällt auf die Welt-AABB seiner Ecken (am Glied `_blockerComputePartAABB`: der Stand
//       vor haus-gang — das Kreuz der Mühle stand als Kasten im Nachbarhaus)
//   schacht: W10: das Gesetzbuch trägt das Maß des Schachts nicht (`dims.stairX0/X1/Z0` — ein Kommentar mitten in der Zeile
//       schluckte die Schlüssel, raum-funktion), der Gang um den Lauf zielte ins NaN
const DEFEKTE = require("../spec/haus-welt/defekte.json").defekte;
// EIN DEFEKT AM GLIED (`{ glied, basis }`, front-druckwelle): die Basis-Form tritt zur Laufzeit an die Stelle des Glieds — der
// Server hängt sie an die Datei, die es trägt (`dateiVon`: der Name im Stamm, nie der Text seines Rumpfs), `basis` ist ein
// Ausdruck `(alt) => function`, und eine Marke der Seite (`__defektLief`) nennt, dass die Basis in ihrer Welt lief. Ein Schnitt
// im Rumpf lässt den Defekt stehen (zwei Zeilen-Defekte fielen so: `_grundrissRaeumen(entry)` bekam ein zweites Argument, die
// Hülle der Boxen eine dritte Bedingung — „geheilte Zeile fehlt"); fällt das Glied, nennt ihn der Lauf.
const amGlied = (z) => !Array.isArray(z);
const patchZiel = (z) =>
    amGlied(z)
        ? ["/" + (stammLib.dateiVon(ROOT, z.glied) || stammLib.dateien(ROOT)[0]), "das Glied " + z.glied, z.basis]
        : z.length === 3
          ? z
          : ["/" + (stammLib.dateiMit(ROOT, z[0]) || stammLib.dateien(ROOT)[0]), z[0], z[1]];
const gliedBasis = (z) =>
    `\n;(() => { const [P, n] = [AnazhRealm.prototype, ${JSON.stringify(z.glied)}]; const alt = P[n]; ` +
    `if (typeof alt !== "function") throw new Error("DEFEKT AM GLIED: " + n + " steht nicht am Prototyp"); ` +
    `const neu = (${z.basis})(alt); ` +
    `P[n] = function (...a) { (window.__defektLief || (window.__defektLief = {}))[n] = true; return neu.apply(this, a); }; })();\n`;

// DIE WELTEN NEBENEINANDER (HAUS_WELT_PARALLEL, höchstens 4): je Platz ein EIGENER Server (HAUS_WELT_PORT + Platz) mit dem
// Patch SEINER Welt, je Welt ein eigener Browser-Kontext
const PARALLEL = Math.max(1, Number(process.env.HAUS_WELT_PARALLEL) || Math.min(4, require("os").cpus().length));
const PORT_BASIS = Number(process.env.HAUS_WELT_PORT) || 0;
// --teil=k/n: die CI fährt die Welten in n Gruppen — Teil k trägt die Welten i (0 = der Hauptlauf, dann die Selbsttests)
// mit i mod n = k - 1; jede Welt urteilt in GENAU einem Teil.
const TEIL = teilAus(process.argv);
const imTeil = (i) => !TEIL || i % TEIL.n === TEIL.k - 1;
// eine Patch-Zeile [geheilt, basis] gilt der Stamm-Datei, die sie trägt (`dateiMit`), [datei, geheilt, basis] der genannten
// (das Gesetzbuch reist über den Foundry-Worker: /fachwerk-core.js)
const machServer = (platz) =>
    statikServer({
        root: ROOT,
        wandle: (p, data) => {
            const z = platz.z;
            const meine = data && z?.patch ? z.patch.map((q) => [...patchZiel(q), q]).filter((x) => x[0] === p) : [];
            if (!meine.length) return data;
            let txt = data.toString("utf8");
            for (const [, geheilt, basis, q] of meine) {
                if (amGlied(q)) {
                    if (!stammLib.dateiVon(ROOT, q.glied)) z.fehler.push(`das Glied ${q.glied} steht in keiner Datei des Stamms`);
                    else txt += gliedBasis(q);
                } else if (!txt.includes(geheilt)) z.fehler.push(`geheilte Zeile fehlt in ${p} („${geheilt.slice(0, 70)}…")`);
                else {
                    txt = txt.replace(geheilt, basis);
                    z.angewandt.add(p + "|" + geheilt);
                }
            }
            return Buffer.from(txt, "utf8");
        },
    });

async function proben(phasen) {
    const s = r.state;
    const A = r.constructor;
    const FC = window.__fachwerkCore;
    // DIE PHASEN: haus (W1 W2 W4c W5 W10 je Haus), start (dazu jedes Haus des Start-Dorfs), sohle,
    // lichtung, bau (W8), w4, w4b, w6, grund (W9) — der Hauptlauf fährt alle in zwei Welten, ein Selbsttest nur die seines Täters
    const P = new Set(phasen);
    // DER WARTENDE BEIM NAMEN (los-huelle): jede Probe stempelt, worauf sie wartet, BEVOR sie wartet (welt-boot `__probeWartet`) —
    // kehrt ein Versprechen der Seite nie zurück, nennt die Stall-Akte sie im Urteil („die Probe …“, `akteUrteil`)
    const wartet = (name) => window.__probeWartet?.(name);
    const o = { haeuser: [], phasen: [...P] };
    if (!FC || typeof FC.HAUS !== "function") return { fehler: "__fachwerkCore fehlt" };
    const pm = s.playerMesh;
    const DT = A.FIXED_DT || 1 / 60;
    let t = 5000;
    const pumpe = async (n) => {
        for (let k = 0; k < n; k++) {
            try {
                r._gameLoopTick(performance.now());
            } catch {}
            if (k % 8 === 0) await sleep(10);
        }
    };
    // DAS WARTEN IM EREIGNIS (welt-boot `__deckel`): Takt um Takt, bis `bis()` gilt — der Deckel zählt nur Takte, in denen die
    // Welt nichts offen hat (`_weltOffen`): unter Last wartet die Probe auf den Bau, nie auf eine Takt-Zahl.
    // „Der Bau steht nicht" (der Deckel voll, die Welt ruht) ist ein Befund (false); eine Welt, die offen steht, ohne sich zu
    // rühren, wirft beim Namen. Bis w11-wackler brach zudem eine Gang-Zahl (4 × max = 480) das Warten, auch während die Welt
    // baute (das Dorf im Flug hält `_weltOffen` offen): unter Last (4 Welten parallel + 16 Last-Fäden) braucht das Dorf 60–678
    // Gänge, die Schranke schnitt es ab, und jede Probe am Haus fuhr blind (Selbsttest kihain in Teil 1, obb in Teil 2); das
    // ferne Dorf schlief dafür 100 ms je Gang.
    const warteBis = async (bis, n, max) => {
        let ja = false;
        try {
            for (const weiter = window.__deckel("haus-welt", max); !(ja = bis()) && weiter(); )
                await pumpe(n);
        } catch (f) {
            if (/^DIE WELT HÄNGT/.test(f.message)) throw f;
        }
        return ja;
    };
    // DIE RUHE AM ORT (x, z): sein Chunk steht, die Wald-Schlange ist leer, die Nah-Streu hat jede gewollte Kachel gebaut
    // (`nahStreu.offen` 0) — 20 Proben in Folge nach `vor` Takten; gezählt wird der Konsum, nie eine Takt-Zahl. Ohne Ort
    // (x null) nur Schlange und Streu.
    const ruheAn = async (x, z, vor = 60) => {
        const span = r._voxelChunkConfig(0).span;
        let [ruhig, k] = [0, 0];
        const steht = () => {
            const e =
                x == null || (s.voxelChunks && s.voxelChunks.get(`${Math.floor(x / span)},${Math.floor(z / span)}`));
            const ns = s.nahStreu;
            return (
                k++ > vor &&
                e &&
                (x == null || e.surfMap) &&
                !s.pendingVegSpawns?.length &&
                ns &&
                ns.kacheln.size > 0 &&
                ns.offen === 0
            );
        };
        await warteBis(() => (ruhig = steht() ? ruhig + 1 : 0) >= 20, 4, 1500);
        return ruhig >= 20;
    };
    // eine lebende Streu-Zelle (ihre Instanz-Slots oder ihr Feld-Wurf)
    const lebt = (c) => c.slots?.length || c.feld;
    // jede Streu-Zelle jeder Region
    const streuZellen = () =>
        [...((s.scatterRegions && s.scatterRegions.values()) || [])].flatMap((g) => g.cells || []);
    // die Streu-Regionen im ±40-m-Kreuz um (x, z)
    const regionenUm = (x, z) => {
        const q = new Set();
        for (const dx of [-40, 0, 40])
            for (const dz of [-40, 0, 40])
                q.add(`${Math.floor((x + dx) / A.SCATTER.regionM)},${Math.floor((z + dz) / A.SCATTER.regionM)}`);
        return q;
    };
    // die Streu steht: jede Region gebaut, ohne Foundry-Aufschub (`_streuRegionWartet`)
    const regionenStehen = (q) => [...q].every((k) => !r._streuRegionWartet(k));
    // ── das Drehbuch-Dorf 7/18, der Akt des Chats „dorf 7 18" — AN EINEM HANG: der nächste 16-m-Ring (160–480 m um den
    // Start) mit einem trockenen Ort (kein Wasser im 40-m-Kreis), dessen Gefälle über ±8 m 0,3–0,6 ist, darin der steilste ──
    let dorfOrt = null;
    const hh = (x, z) => r.getTerrainHeightAt(x, z);
    const rund = (v, k = 100) => Math.round(v * k) / k;
    const gierVon = (e) => Math.round((((e.rotationY || 0) * 180) / Math.PI) % 360);
    const gruende = () => (r._erdbauLage() || {}).gruende || [];
    {
        const nass = (x, z) => {
            const ws = r._atlasWaterLevelAt(x, z, hh(x, z));
            return Number.isFinite(ws) && ws > hh(x, z) - 0.3;
        };
        const hang = (x, z) => r._slopeAt(x, z, hh, 8); // die EINE Steilheit über ±8 m
        const trocken = (x, z) => {
            if (nass(x, z)) return false;
            for (let b = 0; b < 12; b++)
                for (const rr of [20, 40])
                    if (nass(x + Math.cos((b * Math.PI) / 6) * rr, z + Math.sin((b * Math.PI) / 6) * rr)) return false;
            return true;
        };
        for (let ring = 10; ring <= 30 && !dorfOrt; ring++)
            for (let k = 0; k < 8 * ring; k++) {
                const a = (k / (8 * ring)) * Math.PI * 2;
                const x = pm.position.x + Math.cos(a) * ring * 16;
                const z = pm.position.z + Math.sin(a) * ring * 16;
                const g = hang(x, z);
                if (g >= 0.3 && g <= 0.6 && (!dorfOrt || g > dorfOrt.hang) && trocken(x, z))
                    dorfOrt = { x, y: hh(x, z), z, hang: g };
            }
        o.dorfOrt = dorfOrt
            ? {
                  x: Math.round(dorfOrt.x),
                  z: Math.round(dorfOrt.z),
                  hang: rund(dorfOrt.hang, 1000),
              }
            : null;
    }
    const start = { x: pm.position.x, y: pm.position.y, z: pm.position.z };
    o.startOrt = { x: Math.round(start.x), z: Math.round(start.z) };
    const vorBau = new Set(s.architectures);
    let steht = false;
    r.spawnSettlement(
        dorfOrt ? { seed: 7, nH: 18, position: { x: dorfOrt.x, y: dorfOrt.y, z: dorfOrt.z } } : { seed: 7, nH: 18 }
    ).then(() => (steht = true));
    const dorfHaeuser = () =>
        s.architectures.filter((e) => e.type && e.type.startsWith("haus_") && e.tuer && e.fundament);
    // der Export reist durch den Foundry-Worker, der Akt hebt über den Zug: warten, bis er steht (im Takt, nie an der Uhr —
    // bis w4-ssa-C schlief jeder Gang 100 ms dazu)
    wartet("Drehbuch-Dorf 7/18: spawnSettlement steht");
    await warteBis(() => steht, 4, 120);
    const H = dorfHaeuser();
    o.gesamt = H.length;
    const dorfMitte = { x: start.x, z: start.z };
    if (H.length) {
        dorfMitte.x = H.reduce((a, e) => a + e.position.x, 0) / H.length;
        dorfMitte.z = H.reduce((a, e) => a + e.position.z, 0) / H.length;
    }
    // die Probe des Gesetzbuchs je Haus (Rezept + Stempel + Same → HAUS, die Merge-Ordnung von `buildInstance`: der Same des
    // Stempels vor dem des Eintrags): Diele und Flights — je Haus EINMAL gebaut (w4-ssa-C: die Wahl der Vorlage, W9 und der Abbau
    // bauten dasselbe Haus bis zu dreimal; `HAUS(…).build` ist das Teuerste der Seite neben dem Sim-Schritt)
    const gebaut = new Map();
    // DER HAKEN DER HÜLLE GEHT MIT DER PROBE (w28-balken-speicher): `setze` legt seinen Lauscher über `r._hausHuelleSetzen`; bis
    // hier blieb er nach der Probe stehen und hielt ihren ganzen Kontext — `gebaut` mit jedem ungebackenen Haus des Gesetzbuchs
    // (vegetation.K4#1, Radeon: 243 038 Geometrien, Heap nach drei Bereinigungen 1 387,9 MB, ohne den Haken 520,9 MB). Am Ende
    // der Probe steht der Wirt, wie sie ihn fand.
    const hakenVor = Object.getOwnPropertyDescriptor(r, "_hausHuelleSetzen");
    const gesetz = (e) => {
        if (gebaut.has(e)) return gebaut.get(e);
        const kultur = e.type.slice(5);
        const pre = FC.PRESETS && FC.PRESETS[kultur];
        if (!pre) return null;
        const P = FC.hausParams(pre, e.studioOv || null);
        if (!(e.studioOv && e.studioOv.seed != null)) P.seed = e.seed;
        const Hh = FC.HAUS(window.THREE, FC.mat, P);
        Hh.build({ gelaende: false });
        gebaut.set(e, Hh);
        return Hh;
    };
    // ein trockener Ort 150 m um M, 60 m von jedem Haus (`wild`: die Wildnis trägt ihn), null ohne
    const ort150 = (M, wild) =>
        ring(M, [150], 16).find(
            ([gx, gz]) =>
                r._landAt(gx, gz, 0.5) &&
                (!wild || r._wildnisTraegt(gx, gz)) &&
                !s.architectures.some((e) => e.fundament && Math.hypot(e.position.x - gx, e.position.z - gz) < 60)
        ) || null;
    // das 5 × 5-Raster über den Grundriss eines Hauses (`_grundrissVon`), 0,1 m innen
    const raster5 = (e, f) =>
        [0, 1, 2, 3, 4].flatMap((i) =>
            [0, 1, 2, 3, 4].map((j) => welt(e, f.ox + (f.ex - 0.1) * (i / 2 - 1), f.oz + (f.ez - 0.1) * (j / 2 - 1)))
        );
    const welt = (e, lx, lz) => {
        const c = Math.cos(e.rotationY || 0);
        const sn = Math.sin(e.rotationY || 0);
        return { x: e.position.x + lx * c + lz * sn, z: e.position.z - lx * sn + lz * c };
    };
    const lokal = (e, x, z) => {
        const c = Math.cos(e.rotationY || 0);
        const sn = Math.sin(e.rotationY || 0);
        const dx = x - e.position.x;
        const dz = z - e.position.z;
        return { x: dx * c - dz * sn, z: dx * sn + dz * c };
    };
    const stell = (x, y, z) => {
        pm.position.set(x, y, z);
        s._fieldVy = 0;
        if (s.playerVel?.setValue) s.playerVel.setValue(0, 0, 0);
        if (s._fixedSimPos) s._fixedSimPos.copy(pm.position);
        for (let k = 0; k < 20; k++) r._stepFixedSim((t += DT), DT);
    };
    // die Orte auf Ringen um m (je 8 auf den Radien rs)
    const ring = (m, rs, n = 8) =>
        rs.flatMap((rr) =>
            Array.from({ length: n }, (_, a) => [
                m.x + Math.cos((a / n) * Math.PI * 2) * rr,
                m.z + Math.sin((a / n) * Math.PI * 2) * rr,
            ])
        );
    // ein Haus des Rezepts `vor` auf dem ersten der Orte mit Land, frei im 14-m-Kreis, an dem `gut(x, z)` nach dem Bau der
    // Boden-Karten gilt, samt Hülle; null: keiner. Gesetzt wie vom Spieler: die Werkstatt prägt das Rezept (`ws.studioOv`,
    // ein eigener Körper über den Steuer-Passagier `__w9`), das Phantom steht am Ort, `confirmBuild` setzt (schöpfer);
    // `frei` false: auch auf dem Erdbau eines Orts (W11)
    const setze = async (vor, id, orte, gut = () => true, phi = 0.6, frei = true) => {
        for (const [x, z] of vor ? orte : []) {
            if (!r._landAt(x, z, 0.5) || (frei && !r._ortFrei(x, z, 14))) continue;
            wartet(`setze ${id} bei ${Math.round(x)}/${Math.round(z)}`);
            stell(x, hh(x, z) + 2, z);
            await warteBis(() => !!r._bodenSichtChunks(x - 8, z - 8, x + 8, z + 8), 5, 200);
            if (!gut(x, z)) continue;
            const ws = s.workshop || (s.workshop = {});
            (ws.studioOv || (ws.studioOv = {}))[r._foundryPresetForEntry(vor)] = { ...vor.studioOv, __w9: id };
            const [modus, ni, bm] = [r.getGameMode(), r._newArchId, s.buildMode];
            r.setGameMode("schöpfer");
            r._bauModusFuer(vor.type);
            if (bm.phantomMesh) bm.phantomMesh.position.set(x, hh(x, z), z);
            if (bm.phantomMesh) bm.phantomMesh.rotation.y = phi;
            r._newArchId = () => id;
            // W9 PLAN, DIE WETTFAHRT ERZWUNGEN: der Ort-Faden liefert den Plan dieses Hauses erst, wenn seine Hülle angekommen ist —
            // die ungünstige Folge in jedem Lauf, nie ein Würfel der Last (bis hier stand W9 Plan an a244e512 in 5 von 6 Läufen
            // grün): ohne den Riegel des Stamms (`_hausHuelleSetzen` wartet auf `_grundOffen`) kommt die Hülle auf dem
            // ungeschnittenen Feld an. Die Linse hängt nie: nach 60 s ohne Hülle liefert der Faden doch.
            let huelleDa = null;
            const huelleKam = new Promise((q) => (huelleDa = q));
            const fristW9 = setTimeout(huelleDa, 60000);
            const owVor = Object.getOwnPropertyDescriptor(r, "_ortWahlImFaden");
            const ow = r._ortWahlImFaden;
            r._ortWahlImFaden = function (plan, o2) {
                const p = ow.apply(this, arguments);
                const en = s.architectures.find((a) => a.id === id);
                const meins = en && o2 && Math.hypot(o2.x - en.position.x, o2.z - en.position.z) < 0.05;
                return meins ? Promise.all([p, huelleKam]).then((v) => v[0]) : p;
            };
            const hs = r._hausHuelleSetzen; // W9 PLAN: die Gründe an seiner Mitte, wenn die Hülle seines Körpers ankommt
            r._hausHuelleSetzen = function (en, hu) {
                // die Wettfahrt beim Namen: kam die Hülle, während der Grund im Ort-Faden lag (`_grundOffen`), hält sie der Riegel
                if (en.id === id && r._grundOffen && r._grundOffen.has(en)) en.__w9Wartet = (en.__w9Wartet || 0) + 1;
                if (en.id === id) huelleDa();
                if (en.id === id && !en._hausHuelle)
                    en.__w9Plan = gruende().filter(
                        (g) => Math.hypot(g.cx - en.position.x, g.cz - en.position.z) < 0.05
                    ).length;
                return hs.call(this, en, hu);
            };
            try {
                o.werkstatt = r.confirmBuild();
            } finally {
                [r._newArchId, ws.studioOv] = [ni, {}];
                r._clearBuildMode();
                r.setGameMode(modus);
            }
            const e = s.architectures.find((a) => a.id === id);
            if (e)
                await window
                    .__gebautNach(e, { fertig: () => !!e._hausHuelle, bau: () => {}, takt: () => pumpe(4), max: 300 })
                    .catch(() => null);
            clearTimeout(fristW9);
            huelleDa();
            if (owVor) Object.defineProperty(r, "_ortWahlImFaden", owVor);
            else delete r._ortWahlImFaden;
            if (e?._hausHuelle) return e;
        }
        return null;
    };
    const FUSS = A.PLAYER_FOOT_OFFSET;
    // DER SLOT DES DORF-HAUSES vor (sein Plan v2 im Gedächtnis des Orts) und, mit dem gesetzten Haus e derselben Gestalt, dessen
    // Erdbau (`haus:`) und ob er byte-gleich dem Ein-Slot-Plan des Slots an seinem Ort und Boden ist (W9 SLOT, W11)
    const slotVon = (vor, e) => {
        for (const v of vor ? r._ortPlaene.values() : [])
            for (const d of v.slots)
                if (Math.hypot(v.ort.x + d.x - vor.position.x, v.ort.z + d.z - vor.position.z) < 0.05) {
                    if (!e) return { v };
                    const { x, y, z } = e.position;
                    const welt = s.worldMeta.erdbau[`haus:${Math.round(x * 100)},${Math.round(z * 100)}`] || [];
                    const ctx = window.__gelaendeCore.ortCtx(r._gelaende());
                    const soll = FC.ortPlan({ slots: [{ ...d, y: y - 0.5 }] }, { x: x - d.x, z: z - d.z }, ctx);
                    return { welt, byte: JSON.stringify(welt) === JSON.stringify(soll.erdbau) };
                }
        return {};
    };
    // W11 DER FREMD-SLOT (bauen.K2 Staffel 2): ein Haus mit Keller in der Gestalt eines Dorf-Hauses, gesetzt wie vom Spieler auf
    // die Gasse des Drehbuch-Dorfs (der erste Punkt seiner Wege 14 m von jedem Haus des Plans): im Raster 5 × 5 seines Grundrisses
    // liegen vorher Punkte auf einer Weg-Form der Wege-Karte des Orts, nachher keiner; sein Erdbau ist byte-gleich dem
    // Ein-Slot-Plan des Dorf-Slots derselben Gestalt, der Plan nennt seine Platte (`fest`); der Gang (W10) führt in den Keller
    // ohne Hub
    let fe = null;
    if (P.has("fremd")) {
        wartet("W11 Fremd-Slot");
        const kv = H.find((e) => gesetz(e).cellar);
        const { v } = slotVon(kv);
        const w = (o.w11 = {});
        const fuss = (x, z) => raster5({ position: { x, z }, rotationY: kv.rotationY }, r._grundrissVon(kv));
        const aufWeg = (q) =>
            s.wegeKarte.siedlungen.some(
                (b) => b.plan === v && b.formen.some((f) => f.typ === "segment" && A._wegeFormAbstand(f, q.x, q.z) < 0)
            );
        const karte = (x, z) => fuss(x, z).filter(aufWeg).length;
        // die Punkte der Gassen des Plans, 14 m von jedem Haus des Plans
        const orte = (v ? v.roads : []).flatMap((rd) => rd.pts.map((q) => [v.ort.x + q.x, v.ort.z + q.z]));
        const frei = ([x, z]) => v.slots.every((d) => Math.hypot(v.ort.x + d.x - x, v.ort.z + d.z - z) > 14);
        // W11 NETZ-INDEX (netz-index): der Fremd-Slot rechnet den Plan des Orts neu (`_ortNeuRechnen`: sein Wege-Netz fällt) — ein
        // Index in ein Netz überlebt sein Netz nie: nach dem Tausch hängt die Tür jedes Stands an einem Knoten des LEBENDEN
        // Grunds (`_bewohnerTuerAm`), und die Wache geht ihren Gang am neuen Grund (ohne Wurf im Loop: welt-boot `loop-wurf`).
        // Bis netz-index trug der Stand die Knoten-Zahl seiner Geburt: am Start-Dorf Tür-Knoten 415 im Grund von 406 Knoten,
        // tetrapoda `wegBaum` warf im Spiel-Loop
        const ortS = () => [...(r._bewohnerSiedlungen || new Map()).values()].find((S) => S.plan === v);
        const staendeVon = (S) =>
            S && S.liste
                ? S.liste.flatMap((b) => A.BEWOHNER.staende.map((k) => b.orte[k] && b.orte[k].tuerVor && [b, b.orte[k]]).filter(Boolean)) // prettier-ignore
                : [];
        wartet("W11 Netz-Index: die Liste der Bewohner am Ort");
        await warteBis(() => !!(ortS() && ortS().liste && !ortS().listeWerk), 4, 400);
        const G0 = ortS() && ortS().netzGrund;
        if (G0) for (const [, q] of staendeVon(ortS())) r._bewohnerTuerAm(G0, q.tuerVor);
        w.netz = { vor: G0 ? G0.knoten.length : null, staende: staendeVon(ortS()).length };
        // (das Buch des EINEN Melders vor dem Tausch: ein Wurf des Gangs ist, was danach neu in ihm steht)
        const buchVor = new Set(r._bruchBuch ? r._bruchBuch.keys() : []);
        fe = await setze(
            kv,
            "w11-fremd",
            orte.filter(frei),
            (x, z) => (w.vorher = karte(x, z)) > 0,
            kv && kv.rotationY,
            false
        );
        await warteBis(() => !(r._grundOffen || []).size && !(r._ortNeuOffen || []).size, 4, 200);
        wartet("W11 Netz-Index: der Gang der Wache am neuen Grund");
        const amNeuen = () => {
            const S = ortS();
            return !!(S && S.netzGrund && S.netzGrund !== G0 && S.standGrund === S.netzGrund && !S.listeWerk);
        };
        await warteBis(amNeuen, 4, 400);
        // DER GANG AM NEUEN GRUND GEHT IM LOOP (netz-raten): ging ihn die Wache nicht von selbst (kein Wechsel einer Hülle nach dem
        // Tausch), vergisst sie ihr Buch (`wegeStand`) — der Bewohner-Takt prüft jeden Stand neu (`_bewohnerWacheTakt`, trifft null), im
        // Werk des Takt-Planers unter der Grenze des Loops, wie im Spiel; sein Wurf steht im Buch des EINEN Melders (`_bruchBuch`).
        // Bis hier ging die Probe den Gang selbst in einem eigenen try/catch (ein Zwilling der Grenze, welt-boot `__handTakt`): ob
        // derselbe Wurf in der Probe oder im Loop fiel, entschied das Rennen — im Loop fiel die Wand (z690, die Welt „netzindex")
        if (!amNeuen() && ortS() && ortS().liste) {
            ortS().wegeStand = -Infinity;
            await warteBis(amNeuen, 4, 400);
        }
        const wurfImGang = [...(r._bruchBuch ? r._bruchBuch.keys() : [])].find(
            (k) => !buchVor.has(k) && /^Loop-Frame-Fehler/.test(k) && /_bewohnerStandPruefen/.test(k)
        );
        const wurf = wurfImGang ? wurfImGang.replace(/^Loop-Frame-Fehler[^:]*: /, "").split("\n")[0].slice(0, 160) : null; // prettier-ignore
        const G1 = ortS() && ortS().netzGrund;
        const fremdeTuer = G1
            ? staendeVon(ortS()).filter(([, q]) => {
                  const a = r._bewohnerTuerAm(G1, q.tuerVor);
                  return a && G1.knoten[a.i] !== a.k;
              })
            : [];
        const [fb, fq] = fremdeTuer[0] || [];
        Object.assign(w.netz, {
            nach: G1 ? G1.knoten.length : null,
            neu: !!G1 && G1 !== G0,
            gang: amNeuen() || (wurf ? "wurf" : false),
            wurf,
            fremd: fremdeTuer.length,
            erster: fq ? `${fb.beruf || fb.rolle} #${fb.seed} am Stand ${fq.x.toFixed(1)}/${fq.z.toFixed(1)}: Tür-Knoten ${r._bewohnerTuerAm(G1, fq.tuerVor).i}` : null, // prettier-ignore
        });
        const sl = fe && slotVon(kv, fe);
        if (sl)
            Object.assign(w, {
                typ: fe.type,
                nachher: karte(fe.position.x, fe.position.z),
                byte: sl.byte,
                fest: (v.fest || []).length,
            });
    }
    // W10 DAS START-DORF (siedlung.K1 Staffel 2): der Takt der Welt hebt es am Genesis-Ort (der Hook führt), gegangen wird JEDES
    // Haus seines Plans — der Plan v2 im Gedächtnis des Orts (`_ortPlaene` unter `settlementCells.start.ort`), je Haus-Slot
    // (`_slotBauplan`) das Haus an seinem Ort; ein Slot ohne Haus ist ROT. Dazu die ersten 8 des Drehbuch-Dorfs am Hang.
    // Das Start-Dorf ist nur am Genesis-Ort fällig (`_startDorfFaellig`, nearM): wer die Phase fährt, steht dort (vegetation.K4: die
    // Probe am Ort genesis — an der Mess-Wiese, 1,1 km davon, wartete die Phase ihren Deckel ab und maß kein Haus).
    const SD = [];
    if (P.has("start")) {
        const takt = window.__anazhAutoSettlement;
        window.__anazhAutoSettlement = true;
        stell(start.x, start.y + 1, start.z);
        wartet("W10 Start-Dorf: Zelle start, Zug und Wege");
        const zelle = () => (s.worldMeta?.settlementCells || {}).start;
        await warteBis(() => !!zelle() && !r._autoSettlementQueue && !r._stlWegePending, 1, 1200);
        window.__anazhAutoSettlement = takt;
        const c = zelle();
        const plan = c && r._ortPlaene && r._ortPlaene.get(c.ort);
        const slots = (plan?.slots || []).filter((sl) => /^haus_/.test(r._slotBauplan(sl, r._foundry) || ""));
        o.startDorf = { slots: slots.length, fehlt: [] };
        for (const sl of slots) {
            const [x, z] = [c.x + sl.x, c.z + sl.z];
            const e = s.architectures.find((a) => a.tuer && Math.hypot(a.position.x - x, a.position.z - z) < 0.05);
            if (e) SD.push(e);
            else o.startDorf.fehlt.push(`${sl.kultur}@${Math.round(x)}/${Math.round(z)}`);
        }
    }
    // W5 JE GIER (haus-gang): ein Bau kollidiert in jeder Gier wie in Gier 0. Je Bauplan mit Teilen, der kein Gewächs ist (der
    // Bau des Orts: Mühle, Brunnen, Stand, Damm), stellt der EINE Chokepoint (`_blockerComputePartAABB`) die Box jedes festen
    // Teils bei Gier 0 und bei 30°; auf einem Raster um das Teil urteilt die Kapsel in Rumpf-Höhe im Rahmen des Werks gleich
    // (≥ 97 %). Die Probe fragt den Chokepoint, nie ein stehendes Werk: sie hängt an keinem Wind und keinem Platz des Plans.
    // Bis hier stand jedes gekippte Teil als Welt-AABB seiner Ecken (104 von 1 191 festen Teilen, das Kreuz der Bockwindmühle bei 30°: 65,3 % gleich).
    if (P.has("haus")) {
        const [gier, rW, STEP] = [Math.PI / 6, A.PLAYER_WALL_RADIUS, A.PLAYER_STEP_UP];
        const [c, sn] = [Math.cos(gier), Math.sin(gier)];
        const wg = (o.w5gier = { gierGrad: 30, bauten: 0, teile: 0, gekippt: 0, min: 100, taeter: [] });
        for (const [name, bp] of Object.entries(s.blueprints || {})) {
            if (!Array.isArray(bp.parts) || r._istNatur({ type: name })) continue;
            wg.bauten++;
            const wo = (g) => ({ type: name, position: { x: 0, y: 0.5, z: 0 }, rotationY: g, scale: 1 });
            bp.parts.forEach((part, i) => {
                if (!r._isPartSolid(part)) return;
                const [b0, bG] = [r._blockerComputePartAABB(wo(0), part), r._blockerComputePartAABB(wo(gier), part)];
                if (!b0 || !bG) return;
                wg.teile++;
                const pr = part.rotation || {};
                if (pr.x || pr.z) wg.gekippt++;
                const [mx, mz] = [(b0.minX + b0.maxX) / 2, (b0.minZ + b0.maxZ) / 2];
                const R = Math.hypot(b0.maxX - b0.minX, b0.maxZ - b0.minZ) / 2 + 2 * rW;
                const y0 = b0.topY - STEP - 0.05;
                let [gleich, n] = [0, 0];
                for (let u = -20; u <= 20; u++)
                    for (let v = -20; v <= 20; v++) {
                        const [x, z] = [mx + (u / 20) * R, mz + (v / 20) * R];
                        const [p0, pG] = [{ x, z }, { x: x * c + z * sn, z: -x * sn + z * c }];
                        const [gx, gz] = [pG.x, pG.z];
                        r._resolveCapsuleVsAABB(b0, p0, y0, y0 + 2 * FUSS, rW, -Infinity, {});
                        r._resolveCapsuleVsAABB(bG, pG, y0, y0 + 2 * FUSS, rW, -Infinity, {});
                        n++;
                        if (Math.hypot(p0.x - x, p0.z - z) > 1e-3 === Math.hypot(pG.x - gx, pG.z - gz) > 1e-3) gleich++;
                    }
                const p = rund((gleich / n) * 100, 10);
                wg.min = Math.min(wg.min, p);
                if (!(p >= 97)) wg.taeter.push(`${name} Teil ${i} (${part.shape}) ${p} %`);
            });
        }
    }
    for (const e of (P.has("haus") ? [...SD, ...H.slice(0, 8)] : []).concat(fe || [])) {
        const h = {
            typ: e.type,
            gierGrad: gierVon(e),
            start: SD.includes(e),
            fremd: e === fe,
        };
        o.haeuser.push(h);
        // die Stufe 0 holen: der Spieler steht am Haus, bis die Foundry die Hülle der Stufe 0 liefert
        stell(e.position.x, e.position.y + 3, e.position.z);
        // im Bau-Ereignis, nie in Takten
        const l0 = () => e._servedLod === 0 && !!e._hausHuelle && e._hausHuelle.stufe === 0;
        wartet(`Haus ${o.haeuser.length} ${e.type}${h.start ? " (Start-Dorf)" : ""}: Stufe 0 und Gang`);
        await window.__gebautNach(e, { fertig: l0, bau: () => {}, takt: () => pumpe(10), max: 40 }).catch(() => null);
        h.stufe = e._servedLod;
        h.huelle = e._hausHuelle ? e._hausHuelle.stufe : null;
        const Hh = gesetz(e);
        if (!Hh) {
            h.fehler = "kein Gesetzbuch";
            continue;
        }
        const tu = e.tuer;
        const base = e.position.y - 0.5;
        // W10 TIER IM HAUS: kein Leib in der Fundament-Box vor dem Gang (der Wurf des Felds weicht dem Bau, `_naturRaeumen`)
        const fu = r._grundrissVon(e);
        // die Saat: ein Wurf des Felds genau in der Box (`precise`, ohne Spieler-Klemme), am Deckel weicht der fernste Leib
        const sp = welt(e, fu.ox, fu.oz);
        const weit = (c) => Math.hypot(c.position.x - sp.x, c.position.z - sp.z);
        for (let k = 0; k < 64 && s.creatures.length >= s.maxCreatures; k++)
            r.removeCreature(s.creatures.reduce((m, c) => (weit(c) > weit(m) ? c : m)));
        const saat = r.spawnCreatureAt(sp.x, e.position.y + 1, sp.z, undefined, null, { precise: true });
        if (saat) saat.userData.feldWurf = true;
        h.saat = !!saat && r._grundrissRaeumen(e) >= 0;
        h.tiere = s.creatures
            .map((c) => [c, lokal(e, c.position.x, c.position.z)])
            .filter(([, q]) => Math.abs(q.x - fu.ox) <= fu.ex && Math.abs(q.z - fu.oz) <= fu.ez)
            .map(([c]) => c.userData.gattung + " " + (c.position.y - base).toFixed(2));
        // W10 DER SPIELGANG (siedlung.K1): EIN Gang ohne Versetzen, je Sim-Schritt der Hub, je Ziel Rest und Fuß
        const dm = Hh.dims || {};
        const fls = (dm.flights || []).filter((f) => f.x1 - f.x0 > 0.3);
        const kf = fls.find((f) => f.atLevel === "keller");
        const auf = fls
            .filter((f) => f !== kf)
            .sort((a, b) => a.base - b.base || (a.atLevel === "attic") - (b.atLevel === "attic"));
        const g = (h.gang = {
            hub: 0,
            fehlt: [],
            keller: !!kf,
            dach: auf.some((f) => f.atLevel === "attic"),
        });
        const eg = dm.levelsY[0];
        const xm = (f) => (f.x0 + f.x1) / 2;
        const oben = (f) => f.zFoot + f.dir * (f.N * f.go + 0.4);
        // die Seite um den Schacht, die im Haus liegt: lehnt er an der Giebelwand (der Werk-Bau, fachwerk SCHACHT_S), führt der Weg
        // nur an seiner offenen Seite herum (bis w28-haus-technik-1 k0 zielte der Gang hinter den Schacht in die Wand: renaissance
        // „fuß attic-um 0.96 m neben“, dann fiel der Leib durch das Loch)
        const seite = (rechts) => {
            const innen = dm.W / 2 - 0.5;
            if (rechts ? dm.stairX1 + 0.6 > innen : dm.stairX0 - 0.6 < -innen) rechts = !rechts;
            return rechts ? dm.stairX1 + 0.6 : dm.stairX0 - 0.6;
        };
        // DER SCHACHT TRÄGT SEIN MASS (raum-funktion): der Gang um den Lauf liest `dims.stairX0/X1/Z0` des Gesetzbuchs — fehlt
        // eines, zielte er ins NaN und meldete „0,12 m neben“ am Dachboden (ein Kommentar schluckte die Schlüssel der Zeile)
        g.schacht = fls.length ? ["stairX0", "stairX1", "stairZ0"].filter((k) => !Number.isFinite(dm[k])) : [];
        const ziel = (name, lx, lz, soll) => {
            const w = welt(e, lx, lz);
            let kl = 0;
            for (let k = 0, ruhe = 0; ruhe < 10; k++) {
                halt.vor = !ruhe && k < 500 && Math.hypot(w.x - pm.position.x, w.z - pm.position.z) > 0.2;
                if (!halt.vor) ruhe++;
                // wie ein Mensch: führt der Weg in eine Wand (≤ 45° neben ihrer Normalen), geht er an ihr entlang, nie hinein
                let [dx, dz] = [w.x - pm.position.x, w.z - pm.position.z];
                const dn = dx * s._wandKontaktNx + dz * s._wandKontaktNz;
                if (
                    s._simZeit - s._wandKontaktAt < window.__koerperCore.leibGesetz().parkour.kontaktFrischeSec &&
                    dn < -Math.SQRT1_2 * Math.hypot(dx, dz)
                )
                    [dx, dz] = [dx - dn * s._wandKontaktNx, dz - dn * s._wandKontaktNz];
                s.yaw = Math.atan2(dx, dz);
                const y0 = pm.position.y;
                r._stepFixedSim((t += DT), DT);
                kl += s._parkourKletter > 0;
                if (pm.position.y - y0 > g.hub)
                    [g.hub, g.wo] = [
                        pm.position.y - y0,
                        `${name}: Fuß ${(y0 - FUSS - base).toFixed(2)} → ${(pm.position.y - FUSS - base).toFixed(2)} m`,
                    ];
            }
            const rest = Math.hypot(w.x - pm.position.x, w.z - pm.position.z);
            const fuss = pm.position.y - FUSS - base;
            // wer nie in eine Wand drückt, klettert nie
            if (rest > 0.4 || Math.abs(fuss - soll) > 0.35 || kl)
                g.fehlt.push(
                    `${name} ${rest.toFixed(2)} m neben, Fuß ${fuss.toFixed(2)}/${soll.toFixed(2)}, ${kl} Schritte geklettert`
                );
            [g.x, g.z] = [lx, lz];
        };
        // W1 TÜR: vom Podest-Rand vor der Tür 1,8 m nach innen, an der Zarge entlang (der Körper streift sie)
        const vor = welt(e, tu.x + tu.w / 2 - 0.3, tu.z - 0.25);
        stell(vor.x, base + 0.75 + FUSS, vor.z);
        ziel("tür", tu.x + tu.w / 2 - 0.3, tu.z + 1.8, NaN);
        const l = lokal(e, pm.position.x, pm.position.z);
        // W2 DIELE: der Fuß steht auf einer Fläche des Gesetzbuchs — die nächste Solid-Oberkante, deren Grundfläche den
        // Kapsel-Kreis trifft (das Gesetzbuch rechnet sie selbst, nie die Blocker der Welt)
        const fussL = pm.position.y - FUSS - base;
        const rK = A.PLAYER_WALL_RADIUS || 0.35;
        let best = Infinity;
        for (const so of Hh.solids || []) {
            const qx = Math.max(so.min[0], Math.min(l.x, so.max[0]));
            const qz = Math.max(so.min[2], Math.min(l.z, so.max[2]));
            if ((qx - l.x) ** 2 + (qz - l.z) ** 2 > rK * rK) continue;
            const d = fussL - so.max[1];
            if (Math.abs(d) < Math.abs(best)) best = d;
        }
        h.dieleCm = Number.isFinite(best) ? rund(best * 100, 10) : null;
        // W1 DIE TÜR LIEGT NIE IM BODEN: das Gelände am Tür-Vorplatz liegt nie über der Diele hinter der Schwelle (die
        // Oberkante des Gesetzbuchs 0,5 m hinter der Tür) — Toleranz 0,2 m, die Feinform des sichtbaren Meshes (Lehre 22)
        {
            let schwelle = -Infinity;
            for (const so of Hh.solids || [])
                if (
                    so.min[0] <= tu.x &&
                    tu.x <= so.max[0] &&
                    so.min[2] <= tu.z + 0.5 &&
                    tu.z + 0.5 <= so.max[2] &&
                    so.max[1] < 1.6
                )
                    schwelle = Math.max(schwelle, so.max[1]);
            h.vorplatzUeberM = Number.isFinite(schwelle) ? rund(hh(vor.x, vor.z) - base - schwelle) : null;
        }
        // W4c DER GRUNDRISS DECKT DAS HAUS: die Solids des Gesetzbuchs liegen in der Fundament-Box des Eintrags (Mitte
        // {ox,oz} + halbe Maße {ex,ez}, haus-lokal) — Podest, Natur-Wand und Räumen lesen sie
        {
            const f = r._grundrissVon(e);
            let ueber = 0;
            for (const so of Hh.solids || []) {
                ueber = Math.max(
                    ueber,
                    f.ox - f.ex - so.min[0],
                    so.max[0] - (f.ox + f.ex),
                    f.oz - f.ez - so.min[2],
                    so.max[2] - (f.oz + f.ez)
                );
            }
            h.grundrissUeberM = rund(ueber);
        }
        // W5 KOLLISION == OPTIK JE EBENE (haus-gang): die Welt-Kapsel gegen die Gesetzbuch-Wand-Regel je Rasterpunkt, auf jeder
        // Ebene des Hauses — Keller, jede Diele, Dachboden. Die Welt urteilt mit den Boxen DIESES Hauses (`optikProzent`, die
        // schwächste Ebene) UND mit dem Struktur-Löser des Spielers (`_stepCharacterStructures`: jeder Blocker der
        // Nachbarschaft): hält er den Leib, wo weder das Gesetzbuch noch die eigenen Boxen eine Wand tragen, steht ein fremdes
        // Werk im Haus — der Täter beim Namen (`fremdWerk`: Werk@Gier Teil i × Punkte je Ebene). Bis hier maß W5 nur die Diele
        // gegen die eigenen Boxen: das Kreuz der Mühle (ein gekipptes Teil als Welt-AABB) hielt den Leib auf drei Ebenen des
        // Nachbarhauses, und nur der Gang (W10) stieß daran.
        {
            const STEP = A.PLAYER_STEP_UP;
            const rW = A.PLAYER_WALL_RADIUS || 0.35;
            const kontakt = [s._wandKontaktNx, s._wandKontaktNz, s._wandKontaktAt];
            // haus-lokal knapp über der Fläche: die EG-Diele 0,66, jede weitere Diele ebenso weit über ihrem Maß
            const ebenen = dm.levelsY.map((y, k) => [String(k), k ? y + 0.11 : 0.66]);
            if (kf) ebenen.unshift(["keller", kf.base + 0.14]);
            const estrich = auf.find((f) => f.atLevel === "attic");
            if (estrich) ebenen.push(["dach", estrich.base + estrich.N * estrich.rise + 0.02]);
            const fremd = new Map();
            h.optikEbenen = [];
            for (const [ebene, fussY] of ebenen) {
                const [y0, y1] = [base + fussY, base + fussY + 2 * FUSS];
                let gleich = 0;
                let n = 0;
                for (let gx = -tu.W / 2 + 0.25; gx < tu.W / 2; gx += 0.5)
                    for (let gz = -tu.D / 2 + 0.25; gz < tu.D / 2; gz += 0.5) {
                        // das Gesetzbuch: eine Box, deren Oberkante über der Stufe-hoch-Linie liegt und die den Körper
                        // (Fuß … Fuß + 2·FUSS) schneidet, ist Wand, wenn der Kreis sie berührt — die Regel des Kapsel-Lösers
                        let gesetzWand = false;
                        for (const so of Hh.solids || []) {
                            if (!(so.max[1] > fussY + STEP && so.min[1] < fussY + 2 * FUSS)) continue;
                            const qx = Math.max(so.min[0], Math.min(gx, so.max[0]));
                            const qz = Math.max(so.min[2], Math.min(gz, so.max[2]));
                            if ((qx - gx) ** 2 + (qz - gz) ** 2 < rW * rW) {
                                gesetzWand = true;
                                break;
                            }
                        }
                        const w = welt(e, gx, gz);
                        // der Löser der Kapsel je Box (`_resolveCapsuleVsAABB`) gegen die Boxen DIESES Hauses
                        const pos = { x: w.x, z: w.z };
                        for (const bx of e.blockerAABBs || []) r._resolveCapsuleVsAABB(bx, pos, y0, y1, rW, -Infinity);
                        const weltWand = Math.hypot(pos.x - w.x, pos.z - w.z) > 1e-3;
                        n++;
                        if (weltWand === gesetzWand) gleich++;
                        if (weltWand || gesetzWand) continue;
                        // die Welt des Spielers: frei im Gesetzbuch und in den eigenen Boxen — wer schiebt dennoch?
                        const alle = { x: w.x, z: w.z };
                        r._stepCharacterStructures(alle, y0, y1, rW, null, null);
                        if (!(Math.hypot(alle.x - w.x, alle.z - w.z) > 1e-3)) continue;
                        for (const b of r._blockerNahe(w.x, w.z, rW + 1e-6, -Infinity, []))
                            (b === e ? [] : b.blockerAABBs || []).forEach((bx, i) => {
                                const q = { x: w.x, z: w.z };
                                r._resolveCapsuleVsAABB(bx, q, y0, y1, rW, -Infinity);
                                if (!(Math.hypot(q.x - w.x, q.z - w.z) > 1e-3)) return;
                                const name = `${b.type}@${gierVon(b)}° Teil ${i} Ebene ${ebene}`;
                                fremd.set(name, (fremd.get(name) || 0) + 1);
                            });
                    }
                const p = n ? rund((gleich / n) * 100, 10) : null;
                h.optikEbenen.push(`${ebene}:${p}`);
                if (h.optikProzent === undefined || !(p >= h.optikProzent)) h.optikProzent = p;
            }
            h.fremdWerk = [...fremd].map(([name, punkte]) => `${name} × ${punkte}`);
            // die Frage der Linse schreibt die Parkour-Wand des Spielers nicht: der Gang danach liest nur seine eigenen Kontakte
            [s._wandKontaktNx, s._wandKontaktNz, s._wandKontaktAt] = kontakt;
        }
        if (kf || auf.length) {
            // jenseits des Schachts: um ihn herum — hinter dem Fuß des Laufs auf der Seite des Körpers, davor auf der des
            // Ziels (quer durch den Lauf stieg der Körper auf seine Tritte: Haus 732469 neben der Tür, 0,46 m)
            const hin = (name, lx, lz, soll) => {
                const sr = seite((g.z > dm.stairZ0 ? g.x : lx) > (dm.stairX0 + dm.stairX1) / 2);
                if (g.z < dm.stairZ0 !== lz < dm.stairZ0) {
                    ziel(name + "-um", sr, g.z, NaN);
                    ziel(name + "-um", sr, lz, NaN);
                }
                ziel(name, lx, lz, soll);
            };
            if (kf) {
                const kt = kf.zFoot + kf.dir * (kf.N * kf.go + 0.4);
                hin("keller-kopf", xm(kf), kt, eg);
                ziel("keller", xm(kf), kf.zFoot - kf.dir * 0.6, kf.base + 0.12);
                ziel("keller-auf", xm(kf), kt, eg);
            }
            for (const f of auf) {
                hin(`fuß ${f.atLevel}`, xm(f), f.zFoot - f.dir * 0.6, f.base);
                ziel(`lauf ${f.atLevel}`, xm(f), oben(f), f.base + f.N * f.rise);
            }
            for (const f of kf ? [kf, ...auf] : auf)
                for (const v of [-0.12, 0.12]) {
                    const a = welt(e, xm(f) + v, f.zFoot - f.dir * 0.5);
                    stell(a.x, base + f.base + 0.1 + FUSS, a.z);
                    ziel(`rand ${f.atLevel} ${v}`, xm(f) + v, oben(f), f.base + f.N * f.rise);
                }
        }
        // DIE WAND: frontal gegen die Wand neben der Tür klettert der Körper (gewolltes Klettern trägt) — ausgeruht: die Wand
        // misst das Klettern, nie die Ausdauer, die die Wände der Häuser davor zehrten (mit dem Start-Dorf 27 Häuser je Welt,
        // die letzten kletterten erschöpft 0,27 m)
        const wx = tu.x + (tu.x < 0 ? 1 : -1) * (tu.w / 2 + 0.7);
        const [wv, wz] = [welt(e, wx, tu.z - 0.7), welt(e, wx, tu.z + 1)];
        s.player.stamina = s.player.staminaMax;
        stell(wv.x, base + 0.75 + FUSS, wv.z);
        let [wy, wmax] = [0, -Infinity];
        for (let k = 0; k < 120; k++) {
            [halt.vor, s.yaw] = [k >= 30, Math.atan2(wz.x - wv.x, wz.z - wv.z)];
            r._stepFixedSim((t += DT), DT);
            if (k === 29) wy = pm.position.y;
            if (k >= 29) wmax = Math.max(wmax, pm.position.y);
        }
        [halt.vor, g.wand] = [false, rund(wmax - wy)];
    }
    // W9 (Kopf): Erde 5 cm über der Diele, Raster 0,25 m; `--bild`: je Box zwei Blicke aus dem Ausgabe-Pfad (Halm-Pixel gegen
    // das Bild ohne die Büschel der Box, Boden-Pixel aus der Maske des Boden-Satzes), artifacts/haus-welt/grund-*.png
    // das Grund-Datum eines Hauses (fachwerk `grundVon`): die Boxen des Körper-Satzes (`traegt` 0: der Grund ist ihr Boden)
    const grundDes = (e) => {
        const Hh = gesetz(e);
        const gd = FC.grundVon({ H: Hh });
        return {
            Hh,
            sc: (e.scale > 0 ? e.scale : 1) * (e._hausHuelleSkala > 0 ? e._hausHuelleSkala : 1),
            base: e.position.y - 0.5,
            kasten: gd.boxen.map(([x0, x1, z0, z1, traegt], j) => ({ art: gd.arten[j], x0, x1, z0, z1, traegt })),
        };
    };
    // die Büschel der Nah-Wiese über dem Rechteck (je Kachel einmal)
    const bueschelIn = (x0, z0, x1, z1) => {
        const [KW, l] = [A.NAH_WIESE.kachel, []];
        for (let tx = Math.floor(x0 / KW); tx <= Math.floor(x1 / KW); tx++)
            for (let tz = Math.floor(z0 / KW); tz <= Math.floor(z1 / KW); tz++)
                l.push(...(r._nahWieseKachelBueschel(tx, tz) || []));
        return l;
    };
    let sbE = null; // das Haus des Spielers (W9 mit `--bild`)
    if (P.has("grund")) {
        wartet("Phase grund");
        const BILD = P.has("bild");
        o.w9 = { bild: BILD, haeuser: [] };
        const [WB, HB, cam] = [480, 270, s.camera];
        let tick = null;
        if (BILD) {
            // Takt um Takt wie der Hauptlauf — `pumpe(1)` schlief je Takt 10 ms dazu (das Einschwingen schläft selbst je 5 Takte)
            await window.__weltStehtNach(() => {
                try {
                    r._gameLoopTick(performance.now());
                } catch {
                    // ein Wurf des Takts bricht das Einschwingen nie (wie `pumpe`)
                }
            });
            window.__buehne();
            s.renderer.setAnimationLoop(null); // der Loop ruht (Lehre 17)
            tick = r._tickNahWiese;
        }
        // ein Schuss aus dem Ausgabe-Pfad: `aus` unsichtbar, die Büschel `innen` ([Karte, Kante, Schlüssel, Kachel, Index]) fort.
        // DER BESTAND IST DIE EINE QUELLE (w28-natur-wand-auge): seit w25-gpu-wahl (e9894afd) liest die Wahl der GPU den Bestand
        // (`_nahWieseBestand`), der einen Block NUR bei Geburt und Tod einer Kachel schreibt — die Basis einer stehenden Kachel
        // liest niemand mehr. Bis hier nullte der Schuss sie und setzte `neu`: das Bild O war das Bild G, jeder Halm 0 px und
        // die Gegenprobe 0 px (Radeon und GTX seit 11.11., 0 von 0). Jetzt fällt jede betroffene Kachel (Nähe UND Ferne, die
        // dieselben Büschel jenseits der Übergabe zeichnet) wie im Spiel und wird ohne diese Büschel neu geboren
        // (`_nahWieseKachelDaten`, derselbe Bau wie der Takt); danach kehrt die alte Kachel zurück (Tod und Geburt noch einmal).
        const schuss = async (aus, innen) => {
            const je = new Map(); // die Kachel → [Karte, Kante, Schlüssel, Kachel, die fortfallenden Indizes]
            for (const [M, K, key, k, i] of innen) (je.get(k) || je.set(k, [M, K, key, k, new Set()]).get(k))[4].add(i);
            for (const m of aus) m.visible = false;
            for (const [M, K, key, k, weg] of je.values()) {
                const [tx, tz] = key.split(",").map(Number);
                M.set(key, Object.assign({}, k, { bloecke: [] }, r._nahWieseKachelDaten(tx, tz, k.bueschel.filter((_, i) => !weg.has(i)), K))); // prettier-ignore
            }
            const bestand = () => {
                s.nahWiese.neu = true;
                r._nahWieseBestand();
            };
            if (je.size) bestand();
            r._tickNahWiese = aus.length || innen.length ? () => 0 : tick;
            window.__bundlesNeu();
            try {
                return (await window.__ausgabeAufnahme(WB, HB, 1, { satz: "messung" })).u8;
            } finally {
                for (const m of aus) m.visible = true;
                for (const [M, , key, k] of je.values()) M.set(key, k);
                if (je.size) bestand();
                r._tickNahWiese = tick;
                window.__bundlesNeu();
            }
        };
        const anders = (X, Y, i) => Math.max(...[0, 1, 2].map((c) => Math.abs(X[i + c] - Y[i + c]))) > 18;
        const [TSL, gruen] = [THREE.TSL, (M, k) => M[k + 1] > M[k] + 60 && M[k + 1] > M[k + 2] + 60];
        // DIE MASKE: der Stoff zeichnet `farbe(Albedo)` unbeleuchtet, `aus` unsichtbar
        const maske = async (stoff, farbe, aus) => {
            const alt = stoff.outputNode;
            [stoff.outputNode, stoff.needsUpdate] = [TSL.vec4(farbe(stoff.colorNode && stoff.colorNode.xyz), 1), true];
            try {
                return await schuss(aus, []);
            } finally {
                [stoff.outputNode, stoff.needsUpdate] = [alt, true];
            }
        };
        // trifft der Strahl des Pixels den gezeichneten Boden (`_bodenSichtAt`), solange er `bleibt(x, z)`?
        const trifft = (px, py, bleibt) => {
            const v = new THREE.Vector3(((px + 0.5) / WB) * 2 - 1, 1 - ((py + 0.5) / HB) * 2, 0.5)
                .unproject(cam)
                .sub(cam.position)
                .normalize();
            for (let t = 0, ueber = false; t < 16; t += 0.03) {
                const [x, y, z] = [cam.position.x + v.x * t, cam.position.y + v.y * t, cam.position.z + v.z * t];
                if (!bleibt(x, z)) return false;
                const g = r._bodenSichtAt(x, z);
                if (g == null) continue;
                if (ueber && y <= g) return true;
                ueber = y > g;
            }
            return false;
        };
        // die Natur der Nähe im Bild: die Senken der Nah-Streu und der Nah-Wiese (jede zeichnet in der Arena ihres Stoffs)
        const natur = () =>
            [
                ...[...(s.nahStreu ? s.nahStreu.senken.values() : [])].map((x) => x.mesh),
                ...[...s.nahWiese.senken.values()].map((x) => x.mesh),
            ].filter(Boolean);
        // EIN BLICK aus dem Ausgabe-Pfad (die Kamera steht; die Natur — Nah-Wiese und Nah-Streu — wirft keinen Schatten, wie
        // `werkbank bild --klasse`): das Bild ohne `aus`, dasselbe ohne die Büschel `weg(bu)` und die Meshes `ohne` (Halm: was
        // sich ändert), die Maske des Boden-Satzes ohne Natur und `aus` (grüne Albedo — die Halm-Schicht des Boden-Stoffs —
        // grün, sonst Magenta); je Pixel `je(k, G, O, Mk)` (G und O null: nichts fiel fort), das Bild als PNG.
        // NUR WAS EINE ZAHL LIEST (w4-ssa-C): nimmt der Blick nichts fort (kein Büschel `weg`, kein Mesh `ohne`), sind G und O
        // dasselbe Bild — der Halm ist 0, ohne Schuss; die Maske (sie zählt den Boden) ist dann das Bild des Blicks. `boden`
        // false: ein Blick, der keinen Boden-Pixel zählt (Third und Gegenprobe), schießt keine Maske. Bis dahin fielen je Box-Blick
        // und Third G und Maske ungelesen (vegetation.K4: 293 → 84 Aufnahmen an 29 Häusern, 404 → 112 an den 43 des eigenen Boots).
        const blick = async (weg, je, aus = [], ohne = [], boden = true) => {
            cam.updateMatrixWorld(true);
            const innen = [];
            const NW = A.NAH_WIESE;
            const karten = [[s.nahWiese.kacheln, NW.kachel], [s.nahWiese.fern ? s.nahWiese.fern.kacheln : new Map(), NW.fern.kachel]]; // prettier-ignore
            for (const [M, K] of karten)
                for (const [key, k] of M)
                    for (const [j, bu] of (k.bueschel || []).entries()) if (weg(bu)) innen.push([M, K, key, k, j]);
            const leer = !innen.length && !ohne.length;
            if (leer && !boden) return { innen: 0, png: null };
            // die Nah-Sätze dieses Auges, wie sie der Schuss G baute (der Ausgabe-Pfad schwingt sie ein) — die Maske verbirgt jeden
            if (leer) for (const t of ["_tickNahWiese", "_tickNahStreu"]) for (let i = 0; i < 200 && r[t]() > 0; i++);
            const wurf = natur().map((m) => [m, m.castShadow, (m.castShadow = false)]);
            try {
                const G = leer ? null : await schuss(aus, []);
                const O = leer ? null : await schuss([...aus, ...ohne], innen);
                const stoff = s.chunkSaetze.get("boden").mesh.material;
                const Mk = !boden
                    ? null
                    : await maske(
                          stoff,
                          (alb) =>
                              TSL.select(
                                  alb.y.sub(alb.x.add(alb.z).mul(0.5)).greaterThan(0.02),
                                  TSL.vec3(0, 1, 0),
                                  TSL.vec3(1, 0, 1)
                              ),
                          [...natur(), ...aus]
                      );
                const B = G || Mk;
                for (let k = 0; k < B.length; k += 4) je(k, G, O, Mk);
                return { innen: innen.length, png: window.__png(B, WB, HB) };
            } finally {
                for (const [m, c] of wurf) m.castShadow = c;
            }
        };
        // Halm-Pixel gegen das Bild ohne `weg`, Boden-Pixel (grün; `jeder`: jeder Grund) mit dem Strahl im Boden, solange `bleibt`;
        // ohne `bleibt` trifft kein Strahl den Boden der Box (Third, Gegenprobe): Boden 0, ohne Maske
        const halmBoden = async (weg, bleibt, jeder) => {
            const z = { halm: 0, boden: 0 };
            const b = await blick(
                weg,
                (k, G, O, Mk) => {
                    if (G) z.halm += anders(G, O, k);
                    if (!bleibt) return;
                    const grund = gruen(Mk, k) || (jeder && Mk[k] > Mk[k + 1] + 60 && Mk[k + 2] > Mk[k + 1] + 60);
                    z.boden += grund && trifft((k / 4) % WB, Math.floor(k / 4 / WB), bleibt);
                },
                [],
                [],
                !!bleibt
            );
            return Object.assign(z, b);
        };
        // DAS HAUS DES SPIELERS AUF DER WIESE (`--bild`): am Nadelwald-Hang des Dorfs wächst kaum ein Büschel — ein Haus mit
        // Anbau steht gesetzt auf dem ersten Ort um den Start, an dem die Nah-Wiese im 16-m-Kreis ≥ 60 Büschel baut
        const HS = [...H, ...SD.filter((e) => !H.includes(e))]; // ein Haus des Start-Dorfs, das nach dem Akt stand
        if (BILD) {
            const vor = H.find((v) => (gesetz(v).masse || []).some((m) => m.art === "anbau"));
            o.w9.suche = { typ: vor ? vor.type : null, orte: [] };
            const wiese = (x, z) => {
                const n = bueschelIn(x - 8, z - 8, x + 8, z + 8).length;
                o.w9.suche.orte.push([Math.round(x), Math.round(z), n]);
                return n >= 60;
            };
            sbE = await setze(vor, "s4-spieler", [...ring(start, [48, 96, 144, 300]), [-278, -1038]], wiese);
            if (sbE) {
                HS.push(sbE);
                const [x, z, n] = o.w9.suche.orte[o.w9.suche.orte.length - 1];
                o.w9.spieler = { typ: vor.type, x, z, wiese: n };
            }
        }
        // W9 SLOT (bauen.K2): ein Haus in der Gestalt eines Dorf-Hauses, gesetzt wie vom Spieler auf dem ersten Ort mit Gefälle
        // ≥ 15 % über ±4 m, trägt den Erdbau des Dorf-Slots derselben Gestalt — byte-gleich dem Plan v2 (fachwerk `ortPlan`) des
        // Slots aus dem Gedächtnis des Orts an seinem Ort und Boden; die Platte des Vorplatzes ist Boden (Dichte ±0,3 m)
        const vs = H.find((e) => e.tuer);
        const sw = (o.w9.slot = {});
        // die EINE Steilheit über ±4 m
        const hang = (x, z) => (sw.hang = r._slopeAt(x, z, hh, 4)) >= 0.15;
        const se = vs && (await setze(vs, "w9-slot", ring(dorfMitte, [60, 90, 120, 160]), hang, vs.rotationY));
        // der Erdbau zählt, wenn er liegt (die Folge Grund vor Hülle urteilt W9 Plan)
        await warteBis(() => !(r._grundOffen || []).size, 4, 200);
        const { welt: eb, byte } = (se && slotVon(vs, se)) || {};
        if (eb) {
            const vp = eb.find((q) => q.vorplatz >= 0) || {};
            const erde = (dy) => +(r._terrainDensityAt(vp.cx, vp.y + dy, vp.cz) > 0);
            Object.assign(sw, { typ: se.type, splats: eb.length, byte, boden: erde(-0.3) - erde(0.3) });
            HS.push(se);
        }
        for (const e of HS) {
            const { Hh, sc, base, kasten: boxen } = grundDes(e);
            const h = {
                typ: e.type,
                id: e.id,
                start: SD.includes(e),
                spieler: e === sbE, // das Haus des Spielers (vegetation.K4: Staffel 1 richtet ohne es, Staffel 2 verlangt es)
                sc: rund(sc, 1000),
                koerper: [],
            };
            o.w9.haeuser.push(h);
            const solids = Hh.solids || [];
            // die Diele des Gesetzbuchs an (lx, lz) haus-lokal: die Oberkante der Solids bis 1,2 m; -Infinity, wo keiner trägt
            const diele = (lx, lz) => {
                let d = -Infinity;
                for (const so of solids)
                    if (so.min[0] <= lx && lx <= so.max[0] && so.min[2] <= lz && lz <= so.max[2] && so.max[1] < 1.2)
                        d = Math.max(d, so.max[1]);
                return d;
            };
            // trägt die Welt an (lx, ly, lz) haus-lokal Erde? 1 oder 0
            const erde = (lx, ly, lz, p = welt(e, lx * sc, lz * sc)) =>
                +(r._terrainDensityAt(p.x, base + ly * sc, p.z) > 0);
            const frei = (lx, ly, lz, m) =>
                !solids.some((so) => [lx, ly, lz].every((q, k) => so.min[k] - m < q && q < so.max[k] + m));
            // liegt (x, z) (Welt) in der Box, `rand` m vor ihrer Wand (negativ: darüber hinaus)?
            const inBox = (m, x, z, rand) => {
                const l = lokal(e, x, z);
                const [lx, lz] = [l.x / sc, l.z / sc];
                return lx > m.x0 + rand && lx < m.x1 - rand && lz > m.z0 + rand && lz < m.z1 - rand;
            };
            // der Spieler steht im Haupthaus, bis die Hülle der Stufe 0 und die Boden-Karten um das Haus
            // stehen, mit `--bild` dazu die Nah-Wiese
            const ecken = boxen.flatMap((m) => [
                welt(e, m.x0 * sc, m.z0 * sc),
                welt(e, m.x1 * sc, m.z1 * sc),
                welt(e, m.x0 * sc, m.z1 * sc),
                welt(e, m.x1 * sc, m.z0 * sc),
            ]);
            const [mx0, mx1] = [Math.min(...ecken.map((p) => p.x)), Math.max(...ecken.map((p) => p.x))];
            const [mz0, mz1] = [Math.min(...ecken.map((p) => p.z)), Math.max(...ecken.map((p) => p.z))];
            const kartenDa = () => r._bodenSichtChunks(mx0 - 1, mz0 - 1, mx1 + 1, mz1 + 1);
            const steht = () =>
                e._hausHuelle &&
                e._servedLod === 0 &&
                kartenDa() &&
                (!BILD || (s.nahWiese && s.nahWiese.offen === 0 && s.nahWiese.kacheln.size > 0));
            stell(e.position.x, e.position.y + 1, e.position.z);
            let ruhig = 0;
            await warteBis(() => (ruhig = steht() ? ruhig + 1 : 0) >= 3, 5, 120);
            [h.stufe, h.steht] = [e._servedLod, !!steht()];
            const bueschel = bueschelIn(mx0 - 2, mz0 - 2, mx1 + 2, mz1 + 2);
            h.ring = bueschel.length;
            // DIE WEITE DER VORLAGE: die weiteste Halm-Spitze der gezeichneten Büschel je Skala 1 — ein Büschel, dessen Kreis
            // eine Box berührt, steckt seine Halme in sie, auch durch die Wand
            for (const V of s.nahWiese.vorlagen.values())
                for (const a of V.senken)
                    for (let i = 0, P = a.geo.attributes.position, v = new THREE.Vector3(); i < P.count; i++) {
                        v.fromBufferAttribute(P, i).applyMatrix4(a.lokal);
                        o.w9.weite = Math.max(o.w9.weite || 0, Math.hypot(v.x, v.z));
                    }
            const W = o.w9.weite || 0;
            for (const m of boxen) {
                const b = { art: m.art, bueschel: 0, dichte: 0, proben: 0, halm: 0, boden: 0, blicke: 0, png: [] };
                h.koerper.push(b);
                for (const q of bueschel) if (inBox(m, q.x, q.z, (-W * q.s) / sc)) b.bueschel++;
                for (let lx = m.x0 + 0.2; lx <= m.x1 - 0.2; lx += 0.25)
                    for (let lz = m.z0 + 0.2; lz <= m.z1 - 0.2; lz += 0.25) {
                        const d = diele(lx, lz);
                        if (Number.isFinite(d))
                            [b.proben, b.dichte] = [b.proben + 1, b.dichte + erde(lx, d + 0.05, lz)];
                    }
                if (!BILD) continue;
                // zwei Blicke je Box über die Diagonalen, sonst aus der Mitte auf die Ecken; das Auge 1,3 m über der Diele, frei
                const i = 0.45;
                const E4 = [
                    [m.x0 + i, m.z0 + i],
                    [m.x1 - i, m.z1 - i],
                    [m.x1 - i, m.z0 + i],
                    [m.x0 + i, m.z1 - i],
                ];
                const M0 = [(m.x0 + m.x1) / 2, (m.z0 + m.z1) / 2];
                // DAS RASTER DER BOX (w28-natur-wand-auge): stehen Diagonalen und Mitte im Bau (Treppe, Kamin, Innenwand im Haupthaus),
                // sucht das Auge auf dem 0,5-m-Raster der Box weiter, je Auge das fernste freie Ziel des 1-m-Rasters zuerst — bis
                // hier blieb eine solche Box „ungemessen (ohne freies Auge)“ (Radeon 3e4f99cd: 7 von 58, je die Box haupt)
                const raster = (d) => {
                    const l = [];
                    for (let x = m.x0 + i; x <= m.x1 - i + 1e-6; x += d) for (let z = m.z0 + i; z <= m.z1 - i + 1e-6; z += d) l.push([x, z]); // prettier-ignore
                    return l;
                };
                const ziele = raster(1);
                const weiter = function* () {
                    for (const a of raster(0.5)) {
                        const fern = ziele.filter((q) => Math.hypot(q[0] - a[0], q[1] - a[1]) >= 1.5);
                        yield* fern.sort((p, q) => Math.hypot(q[0] - a[0], q[1] - a[1]) - Math.hypot(p[0] - a[0], p[1] - a[1])).map((q) => [a, q, true]); // prettier-ignore
                    }
                };
                const paare = (function* () {
                    yield* [[E4[0], E4[1]], [E4[1], E4[0]], [E4[2], E4[3]], [E4[3], E4[2]], ...E4.map((q) => [M0, q])];
                    yield* weiter();
                })();
                const dm = Number.isFinite(diele(...M0)) ? diele(...M0) : 0.5;
                const genommen = new Set(); // im Raster je Auge EIN Blick (das zweite Auge steht woanders)
                for (const [[ax, az], [zx, zz], imRaster] of paare) {
                    if (imRaster && genommen.has(ax + "," + az)) continue;
                    if (b.blicke >= 2) break;
                    const da = Number.isFinite(diele(ax, az)) ? diele(ax, az) : dm;
                    const dz = Number.isFinite(diele(zx, zz)) ? diele(zx, zz) : dm;
                    const ay = da + 1.3;
                    if (!frei(ax, ay, az, 0.25)) continue;
                    const strahl = Array.from({ length: 19 }, (_, j) => (j + 1) * 0.05).map((t) => [
                        ax + (zx - ax) * t,
                        ay + (dz - ay) * t,
                        az + (zz - az) * t,
                    ]);
                    if (!strahl.every((q) => Math.hypot(q[0] - zx, q[1] - dz, q[2] - zz) < 0.3 || frei(...q, 0.02)))
                        continue;
                    b.blicke++;
                    genommen.add(ax + "," + az);
                    const [p, q] = [welt(e, ax * sc, az * sc), welt(e, zx * sc, zz * sc)];
                    cam.position.set(p.x, base + ay * sc, p.z);
                    cam.lookAt(q.x, base + dz * sc, q.z);
                    // ist der Grund der Boden der Box (der Turm), zählt nur der Halm
                    const z9 = await halmBoden(
                        (bu) => inBox(m, bu.x, bu.z, (-W * bu.s) / sc),
                        (x, z) => inBox(m, x, z, 0.1),
                        m.traegt
                    );
                    [b.halm, b.boden, b.innen] = [
                        b.halm + z9.halm,
                        b.boden + z9.boden,
                        Math.max(b.innen || 0, z9.innen),
                    ];
                    b.png.push(z9.png);
                }
            }
            // (W10 DAS INNEN-BILD — der dunkelste Innen-Blick gegen den Boden im Schatten — misst siedlung.K1 Staffel 2 in der Welt
            // der Sitzung, `startDorfInnen`; die Kopie hier lief seit 29.10. in keiner Wand und keiner Station mehr, nur ungelesen
            // in vegetation.K4: je Box-Blick ein Schuss mehr, je Haus des Start-Dorfs einer — w4-ssa-C)
            if (!BILD) continue;
            // THIRD VOR DEM HAUS: die Kamera 5 m vor der Front, 2,6 m über dem Grund, auf die Mitte des Hauses — die Büschel jeder
            // Box gegen das Bild ohne sie; DIE GEGENPROBE: vor der Tür des Hauses des Spielers ändern die Büschel das Bild (alle
            // fort), sonst ist der Blick blind
            const [zv, zh] = [Math.min(...boxen.map((m) => m.z0)), Math.max(...boxen.map((m) => m.z1))];
            const vor = (dz, dy, zz, yz) => {
                const [p, q] = [welt(e, 0, dz * sc), welt(e, 0, zz * sc)];
                cam.position.set(p.x, hh(p.x, p.z) + dy, p.z);
                cam.lookAt(q.x, yz(q), q.z);
            };
            vor(zv - 5, 2.6, (zv + zh) / 2, () => base + sc);
            h.third = await halmBoden((bu) => boxen.some((m) => inBox(m, bu.x, bu.z, (-W * bu.s) / sc)), null);
            if (e !== sbE) continue;
            vor(zv - 3, 1.6, zv - 9, (q) => hh(q.x, q.z));
            h.gegenprobe = (await halmBoden(() => true, null)).halm;
        }
        // DAS WASSER (`--bild`): 10 m vor dem Ufer des Sees und im Fluss der Mess-Wiese (`__wasserOrte`) je Ego (1,6 m über dem
        // Ufer, 1,5 m landein) und Third (4,5 m dahinter, 2,6 m hoch) auf den EINEN Spiegel (`_koerperWasser`): wo das Wasser
        // vorn liegt (die Maske des Wasser-Stoffs), ändert die Natur das Bild ohne Wasser-Klasse nie (Halm-Pixel) und trägt der
        // Grund keine Halm-Schicht (Boden-Pixel); am Gesetz steht keine Pflanze im gezeichneten Wasser (`__wasserFlora`, das
        // Schilf nach seinem Ufer-Band). Die Gegenprobe: vor dem Spiegel (am Ufer) ändert die Natur das Bild.
        const orte = BILD ? await window.__wasserOrte({}) : {};
        o.w9.wasser = [];
        for (const [ort, q] of [
            ["see", orte.see && { x: orte.see.ufer[0] - 10, z: orte.see.ufer[1] }],
            ["fluss", orte.fluss],
        ]) {
            // das Ufer: der nächste Punkt mit Land (20 cm über dem Spiegel) auf acht Strahlen
            let [d, n] = [0, null];
            while (q && !n && (d += 0.5) < 40)
                n = [0, 1, 2, 3, 4, 5, 6, 7]
                    .map((a) => ({ x: Math.cos((a * Math.PI) / 4), z: Math.sin((a * Math.PI) / 4) }))
                    .find((v) => r._landAt(q.x + v.x * d, q.z + v.z * d, 0.2));
            if (!n) continue;
            const L = { x: q.x + n.x * (d + 1.5), z: q.z + n.z * (d + 1.5) };
            stell(L.x, hh(L.x, L.z) + 1, L.z);
            const da = () =>
                r._bodenSichtChunks(q.x - 20, q.z - 20, q.x + 20, q.z + 20) && !s.nahWiese.offen && !s.nahStreu.offen;
            let ruhig = 0;
            await warteBis(() => (ruhig = da() ? ruhig + 1 : 0) >= 3, 5, 200);
            const fl = window.__wasserFlora({ fenster: [q.x - 30, q.z - 30, q.x + 30, q.z + 30] });
            const w = {
                ort,
                x: Math.round(q.x),
                z: Math.round(q.z),
                wiese: fl.wiese.imWasser,
                streu: fl.streu.imWasser,
                blicke: [],
            };
            for (const [sicht, zurueck, hoch] of [
                ["ego", 0, 1.6],
                ["third", 4.5, 2.6],
            ]) {
                const [ex, ez] = [L.x + n.x * zurueck, L.z + n.z * zurueck];
                cam.position.set(ex, hh(ex, ez) + hoch, ez);
                cam.lookAt(q.x, r._koerperWasser(q.x, q.z, -Infinity), q.z);
                const [z, wasser] = [{ sicht, spiegel: 0, halm: 0, boden: 0, gegen: 0 }, []];
                const Wm = await maske(s.hydroSurfaceMaterial, () => TSL.vec3(0, 0, 1), []);
                s.scene.traverse((m) => m.isMesh && m.material === s.hydroSurfaceMaterial && wasser.push(m));
                const je = (k, G, O, Mk) => {
                    const [unter, a] = [Wm[k + 2] > 200 && Wm[k] < 60 && Wm[k + 1] < 60, !!G && anders(G, O, k)];
                    [z.spiegel, z.halm, z.gegen] = [z.spiegel + unter, z.halm + (unter && a), z.gegen + (!unter && a)];
                    z.boden += unter && gruen(Mk, k);
                };
                w.blicke.push(Object.assign(z, await blick(() => false, je, wasser, natur())));
            }
            o.w9.wasser.push(w);
        }
        if (BILD) r._tickNahWiese = tick;
    }
    // W7 BAU IM BAU: Grundriss (Raster 5 × 5) und Tür-Vorplatz (1,2 m vor der Front, 3 × 2) jedes Dorf-Hauses gegen die
    // Boxen jedes Baus, der vor dem Dorf stand und nicht weicht (Natur und Würfe des Felds weichen, `_weichtDemBau`; das Haus
    // räumt sie) — eine Box zählt über dem Boden des Hauses (+ Stufe)
    if (P.has("haus")) {
        wartet("Phase haus");
        const STEP = A.PLAYER_STEP_UP;
        const w7 = { haeuser: H.length, imBau: 0, taeter: [] };
        // je Bau aus `vor` (nah, er weicht nicht) die Punkte des Hauses `e` in seinen Boxen: Mitte, Grundriss 5 × 5 (der EINE
        // Grundriss-Leser `_grundrissVon`), mit `tuer` der Vorplatz
        const imBau = (e, vor, tuer) => {
            const [f, tu, boden] = [e.fundament && r._grundrissVon(e), e.tuer, e.position.y - 0.5];
            const pkt = [{ x: e.position.x, z: e.position.z }, ...(f ? raster5(e, f) : [])];
            if (tuer && tu && Number.isFinite(tu.w))
                for (let i = 0; i <= 2; i++)
                    for (const dz of [0.3, 1.1]) pkt.push(welt(e, tu.x + (tu.w / 2 - 0.05) * (i - 1), tu.z - dz));
            const nah = (b) =>
                Math.hypot(b.position.x - e.position.x, b.position.z - e.position.z) <= 40 + (b._blockerReach || 0);
            return [...vor]
                .filter((b) => b !== e && b.blockerAABBs && b.position && nah(b) && !r._weichtDemBau(b))
                .map((b) => [
                    b,
                    pkt.filter((q) =>
                        b.blockerAABBs.some((bx) => bx.topY > boden + STEP && r._boxAbstand2(bx, q.x, q.z) === 0)
                    ).length,
                ])
                .filter(([, n]) => n);
        };
        for (const e of H)
            for (const [b, n] of imBau(e, vorBau, true))
                if (w7.imBau++ < 4) w7.taeter.push(`${e.type}@${gierVon(e)}°in ${b.type} (${n} Punkte)`);
        // das zweite Dorf: derselbe Akt am Anker des ersten (worldMeta.settlementCells „d:7@x,z")
        const zelle = Object.entries(s.worldMeta?.settlementCells || {}).find(([k]) =>
            k.startsWith("d:7@")
        );
        if (zelle) {
            const vorBau2 = new Set(s.architectures);
            wartet("W7 zweiter Akt 7/18 am Anker des ersten: spawnSettlement");
            // DER ZWEITE AKT KEHRT ZURÜCK (los-huelle): mit seiner Bilanz — gehoben, und jedes Los, das nicht steht, beim Namen
            // (`abgelehnt`: der Spieler im Grund; `gefallen`: die Wand, an der es fiel)
            const r2 = await r.spawnSettlement({ seed: 7, nH: 18, position: { x: zelle[1].x, y: start.y, z: zelle[1].z } });
            w7.akt2 = r2
                ? {
                      placed: r2.placed,
                      skipped: r2.skipped,
                      abgelehnt: (r2.abgelehnt || []).length,
                      gefallen: (r2.gefallen || []).length,
                      wer: [...(r2.abgelehnt || []), ...(r2.gefallen || []).map((g) => `${g.rolle} #${g.seed}: ${g.wand}`)].slice(0, 3),
                  }
                : null;
            await pumpe(8);
            const neu = s.architectures.filter(
                (e) => !vorBau2.has(e) && /^(haus_|brunnen_|marktstand_)/.test(e.type || "")
            );
            [w7.zweitesDorf, w7.zweitesImBau] = [neu.length, 0];
            for (const e of neu) {
                const [b] = imBau(e, vorBau2);
                if (b && w7.zweitesImBau++ < 4 && w7.taeter.length < 4)
                    w7.taeter.push(`zweites Dorf: ${e.type} in ${b[0].type}`);
            }
        }
        o.w7 = w7;
    }
    // W4 GRUNDRISS: keine Natur im Grundriss — nach dem Pumpen der Natur-Schlange. Was Natur ist und was dem Bau weicht,
    // fragt die Linse den Stamm (`_istNatur`, `_weichtDemBau`: die Natur und jeder Wurf des Felds, die Feuerstelle des
    // Menschen ist Bau).
    const imGrundrissVon = (liste, x, z) => {
        for (const hs of liste) {
            const lx = lokal(hs, x, z);
            const f = r._grundrissVon(hs);
            if (Math.abs(lx.x - f.ox) <= f.ex && Math.abs(lx.z - f.oz) <= f.ez) return hs;
        }
        return null;
    };
    const naturImHaus = (liste) => {
        let imHaus = 0;
        let natur = 0;
        const taeter = [];
        for (const e of s.architectures) {
            if (!r._weichtDemBau(e)) continue;
            natur++;
            const hs = imGrundrissVon(liste, e.position.x, e.position.z);
            if (hs) {
                imHaus++;
                if (taeter.length < 6) taeter.push(e.type + "@" + hs.type);
            }
        }
        return { natur, imHaus, taeter };
    };
    // die lebende Streu (Instanz-Slots oder Gesetz-Platz) im Grundriss — je Schicht
    const streuImHaus = (liste) => {
        const je = {};
        let n = 0;
        let zellen = 0;
        for (const c of streuZellen().filter(lebt)) {
            zellen++;
            if (!imGrundrissVon(liste, c.x, c.z)) continue;
            n++;
            je[c.layer] = (je[c.layer] || 0) + 1;
        }
        return { zellen, imHaus: n, je };
    };
    // W8 DIE LICHTUNG (Kopf): auf der Plattform, bis Chunk, Wald-Schlange und Nah-Streu ruhen, 120 m daneben, bis die
    // Regionen über ihr neu bauen (innerhalb 64 m baut keine Streu), wieder auf ihr, bis der Promotions-Ring promotet ist.
    // der Hain der KI: je Ort `spawn_tree` (4 Bäume im 2,5-m-Kreis) und `spawn_studio` (eine Eiche genau am Ort); `bleibt`
    // lässt ihn stehen (sonst fällt er nach der Zählung)
    const hain = (x, z, bleibt, quelle = "test") => {
        const y = (hh(x, z) || 0) + 0.5;
        const vor = new Set(s.architectures);
        const fehler = [];
        const weicht = { haus: 0, lichtung: 0, bau: 0 };
        for (const prog of [
            ["spawn_tree", ["at", x, y, z], 4],
            ["spawn_studio", "eiche", ["at", x, y, z], 1],
        ]) {
            try {
                const res = r.dslRun(prog, { source: quelle });
                for (const e of res.log || [])
                    if (e.event === "ergebnis")
                        for (const k of ["haus", "lichtung", "bau"]) weicht[k] += (e.gruende && e.gruende[k]) || 0;
            } catch (e) {
                fehler.push(String(e).slice(0, 80));
            }
        }
        const neu = s.architectures.filter((e) => !vor.has(e) && r._istNatur(e));
        if (!bleibt) for (const e of neu) r.removeArchitecture(e);
        return { neu, fehler, weicht };
    };
    if (P.has("lichtung")) {
        wartet("Phase lichtung");
        const w8 = {};
        o.w8 = w8;
        // DER FREIRAUM DES GENESIS-ORTS (Pflicht F): um die Mitte des Plans steht keine Krone, kein Busch, kein Fels (fachwerk
        // GENESIS_ORT.freiraum) — die Natur-Wand liest die Flächen des Plans (`_genesisFlaeche`); bis zum Plan war es die Lichtung
        // einer Stein-Scheibe samt dem Ring der Tore
        const M = r._genesisMitte();
        const FR = window.__fachwerkCore.GENESIS_ORT.freiraum.r;
        if (!M || !r._genesisPlan) w8.fehler = "kein Genesis-Ort (der Plan der Welt kam nicht)";
        else {
            const L = { x: M.x, z: M.z, r: FR };
            const yM = r.getTerrainHeightAt(L.x, L.z);
            w8.plattform = [rund(L.x, 10), rund(L.z, 10), FR];
            // die Reichweite eines Wurfs über die Scheibe: ein Baum mit seiner Krone (der EINE Leser), alles andere mit seinem Ort
            const krone = (art, groesse) => r._naturKrone(art, { scale: groesse });
            const abstand = (x, z) => Math.hypot(x - L.x, z - L.z);
            stell(L.x, yM + 2.2, L.z);
            w8.ruhe = await ruheAn(L.x, L.z);
            // DER PLATZ: der Ort-Takt setzt ihn am Genesis-Ort (headless ruht der Takt, die Probe ruft das Glied)
            for (let i = 0; i < 3; i++) r._genesisOrt(pm.position);
            // die Tore räumen, die Nah-Streu wächst durch die Wand nach: ruhen lassen wie zuvor
            await ruheAn(null, null, 20);
            const tore = s.architectures.filter(
                (a) => a && /^welt_/.test(a.type) && Math.hypot(a.position.x - L.x, a.position.z - L.z) < 30
            );
            w8.tore = tore.length;
            // DIE ABSAGEN DER WURZEL (der Zähler des Wirts, `_genesisAbsagen`: id → Grund) — kein Element des Plans fällt still
            w8.absagen = [...(r._genesisAbsagen || [])];
            // DIE KACHEL-PFLANZEN AM RAND DES FREIRAUMS (der Freiraum des Plans bestimmt beide Radien): der Spieler steht auf seinem
            // Rand, die Nah-Streu (`NAH_STREU.radius` um die Kamera) reicht hinein und hinaus — innen (d < r) ist jede Pflanze ein
            // Bruch, außen bis r + Reichweite beweist sie, dass die Probe sieht. Bis hierher stand die Kamera in der Mitte und zählte im
            // 30-m-Kreis: im Freiraum r 32 trug er keine Pflanze, die Linse konnte nie GRÜN werden.
            w8.band = L.r + A.NAH_STREU.radius;
            w8.pflanzen = w8.aufScheibe = 0;
            const rand = ring(L, [L.r]).find(([qx, qz]) => r._landAt(qx, qz, 0.5) && Number.isFinite(hh(qx, qz)));
            if (!rand) w8.fehler = "kein Land am Rand des Freiraums";
            else {
                stell(rand[0], hh(...rand) + 2.2, rand[1]);
                w8.ruhe = w8.ruhe && (await ruheAn(...rand));
                for (const kk of (s.nahStreu && s.nahStreu.kacheln.values()) || [])
                    for (const it of kk.items || []) {
                        const d = abstand(it.x, it.z);
                        if (d < L.r) w8.aufScheibe++;
                        else if (d <= w8.band) w8.pflanzen++;
                    }
            }
            // DIE STREU der Lichtung: innerhalb 64 m um den Spieler baut keine Region Streu (`SCATTER.innerM`) — der Spieler
            // steht 120 m daneben, die Regionen über der Plattform bauen neu (durch die Wand). Der Aufbau zählt die lebenden
            // Zellen dieser neu gebauten Regionen (die Menge, über die die Wand urteilt); der 40-m-Kreis steht als Zahl daneben.
            let keysW8 = null;
            {
                const fx =
                    ring(L, [120], 16).find(([qx, qz]) => r._landAt(qx, qz, 0.5) && Number.isFinite(hh(qx, qz))) ||
                    null;
                if (fx) {
                    stell(fx[0], hh(fx[0], fx[1]) + 3, fx[1]);
                    await pumpe(20);
                    const keys = regionenUm(L.x, L.z);
                    for (const k of keys) r._disposeScatterRegion(k);
                    keysW8 = keys;
                    await warteBis(() => regionenStehen(keys), 2, 1500);
                    await pumpe(10);
                    w8.streuSteht = regionenStehen(keys);
                }
                w8.zellen = 0;
                w8.zellenNeu = 0;
                w8.zellenUeber = 0;
                w8.je = {};
                for (const [rk, region] of (s.scatterRegions && s.scatterRegions.entries()) || [])
                    for (const c of region.cells || []) {
                        if (!lebt(c)) continue;
                        const d = abstand(c.x, c.z);
                        if (d < 40) w8.zellen++;
                        if (keysW8 && keysW8.has(rk)) w8.zellenNeu++;
                        if (d < L.r + (c.promotable ? krone(c.species, c.scale) : 0)) {
                            w8.zellenUeber++;
                            w8.je[c.layer] = (w8.je[c.layer] || 0) + 1;
                        }
                    }
                stell(L.x, yM + 2.2, L.z);
                await pumpe(20);
            }
            // der Promotions-Ring um die Plattform (wie W4b: die Promotion lebt ohne warme Foundry)
            {
                const PR = A.SCATTER.promoteM;
                const rest = () => {
                    let n = 0;
                    for (const c of streuZellen())
                        if (
                            c.promotable &&
                            c.promotedId == null &&
                            c.slots &&
                            (c.x - L.x) ** 2 + (c.z - L.z) ** 2 <= PR * PR &&
                            !r._scatterIsCellPromoted(c.x, c.z, c.layer || "tree")
                        )
                            n++;
                    return n;
                };
                window.__anazhGateNoFoundry = true;
                try {
                    await warteBis(() => rest() <= 0, 4, 1500);
                } finally {
                    window.__anazhGateNoFoundry = false;
                }
                w8.promoRest = rest();
                await pumpe(10);
            }
            w8.baeume = 0;
            w8.naturUeber = 0;
            w8.taeter = [];
            for (const e of s.architectures) {
                if (!r._istNatur(e) || !e.position) continue;
                const d = abstand(e.position.x, e.position.z);
                if (d < 60 && /^baum_/.test(e._lodSpecies || e.type)) w8.baeume++;
                if (e.werk === true) continue; // ein Baum des Plans (Allee, Saum) steht nach dem Gesetz des Orts
                const k = krone(e._lodSpecies || e.type, e.scale);
                if (d < L.r + k) {
                    w8.naturUeber++;
                    if (w8.taeter.length < 6) w8.taeter.push(`${e.type} ${d.toFixed(1)} m (Krone ${k.toFixed(1)} m)`);
                }
            }
            const kiP = hain(L.x, L.z);
            w8.kiPlattform = kiP.neu.filter(
                (e) => abstand(e.position.x, e.position.z) < L.r + krone(e._lodSpecies || e.type, e.scale)
            ).length;
            w8.kiFehler = kiP.fehler;
            w8.kiWeichtPlattform = kiP.weicht.lichtung; // 5 Würfe, jeder benannt
            // DER SATZ: der Spieler auf der Plattform sagt „pflanz mir eine eiche" (vor ihm, in der Lichtung) — der Chat nennt
            // die Lichtung, nie „gewachsen" bei 0 Bäumen
            {
                const el = document.getElementById("chat-output");
                const t0 = el ? el.innerText.length : 0;
                const vorC = new Set(s.architectures);
                stell(L.x, yM + 2.2, L.z);
                try {
                    wartet("W8 Hain der KI: pflanz mir eine eiche");
                    await r.processChatCommand("pflanz mir eine eiche");
                } catch (e) {
                    w8.kiFehler.push(String(e).slice(0, 80));
                }
                const neuC = s.architectures.filter((e) => !vorC.has(e) && r._istNatur(e));
                w8.chatBaeume = neuC.filter(
                    (e) => abstand(e.position.x, e.position.z) < L.r + krone(e._lodSpecies || e.type, e.scale)
                ).length;
                w8.chatGewachsen = neuC.length;
                for (const e of neuC) r.removeArchitecture(e);
                w8.chatSatz = el ? el.innerText.slice(t0).replace(/\s+/g, " ").trim().slice(0, 240) : null;
                w8.lichtungGrund = r._t(A.NATUR_WAND_GRUND.lichtung); // der Grund der Natur-Wand im Satz (die EINE Quelle des Worts, eine Zeile der Tafel)
            }
            // DER HAIN IM HAUS fragt das Haus, das am weitesten vor dem Freiraum des Genesis-Orts steht: am Freiraum fällt ein
            // Wurf mit der Krone seiner Art benannt an der Lichtung, bevor die Wand des Hauses ihn sieht (bau-rezept-tuer: das erste
            // Haus, haus_provenzalisch 43 m vor der Mitte, „lichtung 5 · haus 0“ — die Probe war blind für die Wand des Hauses)
            const mitteVon = (h) => welt(h, r._grundrissVon(h).ox, r._grundrissVon(h).oz);
            const fern = (h) => (r._grundrissVon(h) ? Math.hypot(mitteVon(h).x - L.x, mitteVon(h).z - L.z) : -1);
            const h0 = H.reduce((a, h) => (!a || fern(h) > fern(a) ? h : a), null);
            if (h0) {
                const mitte = mitteVon(h0);
                const kiH = hain(mitte.x, mitte.z);
                w8.kiHaus = kiH.neu.filter((e) => imGrundrissVon([h0], e.position.x, e.position.z)).length;
                w8.kiWeichtHaus = kiH.weicht.haus;
                w8.kiHausTyp = h0.type;
            }
            // die Gegenprobe: ein trockener Ort 150 m von der Plattform, 60 m von jedem Haus
            const g8 = ort150(L);
            w8.gegenprobe = g8 ? hain(...g8).neu.length : null;
        }
    }
    // W8 BAU — DER GRUNDRISS JEDES BAUS: an einem trockenen Ort 150 m von der Plattform (60 m von jedem Haus) wächst der
    // Hain und bleibt, dann entsteht dort ein Damm (ein Bau ohne Haus-Zeile — seine Hülle sind Blocker-Boxen): kein Baum
    // bleibt in seinen Boxen (die Räumung der Wurzel), der zweite Hain mitten im Damm wächst nicht in sie und nennt den Bau
    if (P.has("bau")) {
        wartet("Phase bau");
        const wb = {};
        o.bau = wb;
        const M0 = r._genesisMitte() || start;
        const ort = ort150(M0, true);
        const inBau = (bau, x, z) =>
            (bau.blockerAABBs || []).some((b) => {
                const ob = b.obb;
                if (!ob) return x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;
                const dx = x - ob.cx;
                const dz = z - ob.cz;
                return Math.abs(dx * ob.c - dz * ob.s) <= ob.hx && Math.abs(dx * ob.s + dz * ob.c) <= ob.hz;
            });
        if (!ort) wb.fehler = "kein trockener Ort 150 m vom Genesis-Ort";
        else {
            const [gx, gz] = ort;
            // der Hain des Felds: der Wurf der Saat (die Marke `feldWurf` wie `_enqueueVegetationSpawn`) — seit nexus 1 baut der Nexus
            // keinen Hain mehr (`dslRun`, die Wand des Felds)
            const vorher = [0, 1, 2, 3]
                .map((i) => r.spawnArchitecture("baum_eiche", { x: gx + ((i % 2) * 4 - 2), y: (hh(gx, gz) || 0) + 0.5, z: gz + ((i >> 1) * 4 - 2) }, { seed: 9100 + i, silent: true, feldWurf: true, ausGesetz: true })) // prettier-ignore
                .filter(Boolean);
            const damm = r.spawnArchitecture(
                "damm",
                { x: gx, y: (hh(gx, gz) || 0) + 0.5, z: gz },
                { silent: true, precise: true }
            );
            if (!damm || !damm.blockerAABBs) wb.fehler = "der Damm entstand nicht";
            else {
                wb.vorher = vorher.filter((e) => inBau(damm, e.position.x, e.position.z)).length;
                wb.rest = vorher.filter(
                    (e) => s.architectures.includes(e) && inBau(damm, e.position.x, e.position.z)
                ).length;
                const kiB = hain(gx, gz);
                wb.ki = kiB.neu.filter((e) => inBau(damm, e.position.x, e.position.z)).length;
                wb.kiWeicht = kiB.weicht.bau;
                // DAS WERK AUF DEM BAU (`_bauDachUnter`): der Satz des Menschen setzt eine Feuerstelle über die höchste Box des
                // Damms — sie steht AUF ihm (ihre Basis an seiner Oberkante), nie in seinem Stein (bis zum Plan maß es die Scheibe)
                const ob = damm.blockerAABBs.reduce((p, q) => (q.topY > p.topY ? q : p));
                const wx = (ob.minX + ob.maxX) / 2;
                const wz = (ob.minZ + ob.maxZ) / 2;
                const dach = Math.max(
                    ...damm.blockerAABBs.filter((q) => wx >= q.minX && wx <= q.maxX && wz >= q.minZ && wz <= q.maxZ).map((q) => q.topY)
                );
                const vorW = new Set(s.architectures);
                r.dslRun(["spawn_studio", "feuerstelle", ["at", wx, dach + 0.5, wz], 1], { source: "test" });
                const werk = s.architectures.find((e) => !vorW.has(e) && e.position);
                wb.werkTief = werk ? rund(dach - (werk.position.y - 0.5)) : null;
                if (werk) r.removeArchitecture(werk);
                r.removeArchitecture(damm);
            }
            for (const e of vorher) if (s.architectures.includes(e)) r.removeArchitecture(e);
        }
    }
    if (P.has("w4")) {
        wartet("Phase w4");
        stell(dorfMitte.x, (hh(dorfMitte.x, dorfMitte.z) || start.y) + 3, dorfMitte.z);
        await pumpe(200);
        // DER WURF IN DEN GRUNDRISS: je Haus ein Wurf jeder Art des Felds in seine Mitte, durch die EINE Natur-Wand
        // (`_naturSetzen`) — keiner steht
        const wurf = [];
        for (const hs of H) {
            const f = r._grundrissVon(hs);
            const m = welt(hs, f.ox, f.oz);
            for (const t of A.FELD_WURF) {
                const e = r._naturSetzen(
                    t,
                    { x: m.x, y: (hh(m.x, m.z) || 0) + 0.5, z: m.z },
                    {
                        silent: true,
                        seed: 4711,
                    }
                );
                if (e) wurf.push(e);
            }
        }
        o.w4 = naturImHaus(H);
        o.w4.wurf = H.length * A.FELD_WURF.length;
        for (const e of wurf) if (s.architectures.includes(e)) r.removeArchitecture(e);
        // W4 WEG: keine Natur (Eintrag, lebende Streu-Zelle, Kachel-Pflanze) auf Straße, Feldweg, Platz, Anger oder Acker
        // eines Dorfs und auf Weg und Pflaster des Genesis-Orts — die Formen der Wege-Karte mit ihrem EINEN Abstand
        // (`_wegeFormAbstand`, derselbe, mit dem der Boden sie malt; bis hierher rechnete die Linse ihn eigens, ein Zwilling ohne
        // die Flächen eines Plans); auf dem Gras-Anger gilt seine Grenze (`sperr`, das Gesetzbuch: kein Baum tiefer als 1 m im
        // Anger), der Rasen eines Plans ist kein Weg (`sperr` −∞)
        {
            const formen = [];
            for (const b of (s.wegeKarte && s.wegeKarte.siedlungen) || []) formen.push(...b.formen);
            const w = { formen: formen.length, natur: 0, aufWeg: 0, taeter: [] };
            const pruef = (art, x, z, quelle) => {
                w.natur++;
                for (const f of formen)
                    if (A._wegeFormAbstand(f, x, z) < (f.sperr !== undefined ? f.sperr : 0)) {
                        w.aufWeg++;
                        if (w.taeter.length < 6)
                            w.taeter.push(
                                `${art} (${quelle}) auf ${f.typ === "segment" ? "Weg" : f.kanal === 1 ? "Acker" : "Platz"}`
                            );
                        return;
                    }
            };
            for (const e of s.architectures)
                if (e.position && r._istNatur(e)) pruef(e.type, e.position.x, e.position.z, "Eintrag");
            for (const c of streuZellen().filter(lebt)) pruef(c.species || c.layer, c.x, c.z, "Streu");
            for (const kk of (s.nahStreu && s.nahStreu.kacheln.values()) || [])
                for (const it of kk.items || []) pruef("Kachel-Pflanze", it.x, it.z, "Nah-Streu");
            o.w4weg = w;
        }
    }
    // das ferne Dorf (W4b) steht 300 m vom Start — W6 meidet seinen Ort auch, wenn W4b nicht läuft. Die Richtung kommt aus der
    // Regel der Welt: jede Streu-Region unter ihm (±40 m) liegt in der Reichweite des Spielers am Start
    // (`_streuRegionInReichweite`), der Ort ist Land.
    let fx = start.x + 300;
    let fz = start.z;
    const fernKandidaten = [];
    {
        const RMf = A.SCATTER.regionM;
        const p0 = { x: start.x, z: start.z };
        for (const [x, z] of ring(start, [300], 16)) {
            let ok = r._landAt(x, z, 0.5);
            for (const dx of [-40, 0, 40])
                for (const dz of [-40, 0, 40])
                    if (ok && !r._streuRegionInReichweite(Math.floor((x + dx) / RMf), Math.floor((z + dz) / RMf), p0))
                        ok = false;
            if (ok) fernKandidaten.push({ x, z });
        }
        if (fernKandidaten.length) {
            fx = fernKandidaten[0].x;
            fz = fernKandidaten[0].z;
        }
        o.fernOrt = { x: Math.round(fx), z: Math.round(fz) };
    }
    if (P.has("w4b")) {
        wartet("Phase w4b");
        // W4b (Kopf): 300 m vom Spieler (das Auto-Dorf ab 260 m, `AUTO_SETTLEMENT.nearM`), die Streu steht schon; dann
        // läuft der Spieler hin, der Promotions-Ring (64 m) macht aus Streu-Bäumen echte Bäume
        stell(start.x, start.y + 3, start.z);
        await pumpe(60);
        // die Streu steht vor dem Dorf (wie im Spiel): jede Region unter dem Dorf-Ort gebaut (`regionenStehen`)
        // der Ort des fernen Dorfs: der dichteste 40-m-Kreis der Zellen 200–360 m vom Start, auf Land, jede Region unter ihm
        // in Reichweite (`_streuWartet`) — die Probe braucht Zellen unter den Häusern
        const p0 = { x: start.x, z: start.z };
        await warteBis(() => !(r._streuWartet(p0) > 0), 4, 1500);
        const voll = [];
        for (const c of streuZellen().filter(lebt)) voll.push(c);
        let best = null;
        for (const c of voll) {
            const d = Math.hypot(c.x - start.x, c.z - start.z);
            if (d < 200 || d > 360 || !r._landAt(c.x, c.z, 0.5)) continue;
            if (![...regionenUm(c.x, c.z)].every((q) => r._streuRegionInReichweite(...q.split(",").map(Number), p0)))
                continue;
            let n = 0;
            for (const q of voll) if (Math.hypot(q.x - c.x, q.z - c.z) < 40) n++;
            if (!best || n > best.n) best = { x: c.x, z: c.z, n };
        }
        if (best) {
            fx = best.x;
            fz = best.z;
            o.fernOrt = { x: Math.round(fx), z: Math.round(fz), zellen: best.n };
        }
        const dorfRegionen = regionenUm(fx, fz);
        const streuSteht = () => regionenStehen(dorfRegionen);
        await warteBis(streuSteht, 4, 1500);
        let vorZellen = 0;
        for (const c of streuZellen()) if (lebt(c) && Math.hypot(c.x - fx, c.z - fz) < 40) vorZellen++;
        const vorDorf = new Set(s.architectures);
        let fernSteht = false;
        r.spawnSettlement({ seed: 23, nH: 14, position: { x: fx, y: hh(fx, fz), z: fz } }).then(
            () => (fernSteht = true)
        );
        const fernHaeuser = () =>
            s.architectures.filter((e) => !vorDorf.has(e) && e.type && e.type.startsWith("haus_") && e.fundament);
        await warteBis(() => fernSteht, 4, 120);
        const FH = fernHaeuser();
        o.w4b = { haeuser: FH.length, streuVorher: { steht: streuSteht(), zellen: vorZellen }, fern: streuImHaus(FH) };
        // unter den Häusern: die Zellen, die das Haus geräumt hat, und die, die noch leben (ohne Zellen dort ist W4b blind)
        o.w4b.unterHaus = { lebend: 0, geraeumt: 0 };
        for (const c of streuZellen())
            if (imGrundrissVon(FH, c.x, c.z)) {
                if (lebt(c)) o.w4b.unterHaus.lebend++;
                else if (c.promotedId == null) o.w4b.unterHaus.geraeumt++;
            }
        // die Region unter dem Dorf baut neu (Rückkehr, Nach-Dünnen, Foundry-Refill): sie setzt durch die Wand
        {
            const RM = A.SCATTER.regionM;
            const keys = new Set();
            // nur Regionen in der Reichweite des Spielers: eine Region außer Reichweite fehlt nach der Regel der Welt und baut
            // nie neu
            for (const hs of FH) {
                const rx = Math.floor(hs.position.x / RM);
                const rz = Math.floor(hs.position.z / RM);
                if (r._streuRegionInReichweite(rx, rz, pm.position)) keys.add(`${rx},${rz}`);
            }
            for (const k of keys) r._disposeScatterRegion(k);
            await warteBis(() => regionenStehen(keys), 2, 1500);
            await pumpe(10);
            o.w4b.neubau = streuImHaus(FH);
            o.w4b.neubau.steht = regionenStehen(keys);
            o.w4b.neubau.grund = [...keys].map((q) => q + " " + (r._streuRegionWartet(q) || "steht")).join(", ");
        }
        // hinlaufen: der Spieler steht in der Mitte der Häuser, bis die Chunks um ihn stehen und die Promotion (3 je Takt)
        // durch ist (die Nah-Streu der Kamera reicht 24 m — die Mitte des Dorfs, nicht sein Anker)
        let mx = 0;
        let mz = 0;
        for (const hs of FH) {
            mx += hs.position.x / Math.max(1, FH.length);
            mz += hs.position.z / Math.max(1, FH.length);
        }
        stell(mx, (hh(mx, mz) || start.y) + 3, mz);
        // (1) mit warmer Foundry: die Ruhe unter dem Spieler (`ruheAn`)
        o.w4b.ruhe = await ruheAn(mx, mz);
        o.w4b.nahStreu = streuImHaus(FH);
        // die Nah-Streu um die Kamera (Farn, Blume, Kiesel der Kachel): keine Pflanze im Grundriss
        {
            let n = 0;
            let imHaus = 0;
            for (const k of (s.nahStreu && s.nahStreu.kacheln.values()) || [])
                for (const it of k.items || []) {
                    n++;
                    if (imGrundrissVon(FH, it.x, it.z)) imHaus++;
                }
            o.w4b.kachel = { pflanzen: n, imHaus };
        }
        // (2) DIE PROMOTION lebt nur ohne warme Foundry (im Spiel der Boot-Spalt vor dem Buch): der Gate-Schalter
        // `__anazhGateNoFoundry`, gewartet, bis jede Baum-Zelle im Promotions-Ring promotet ist
        {
            const PR = A.SCATTER.promoteM;
            const ring = () => {
                let rest = 0;
                let promoviert = 0;
                for (const c of streuZellen()) {
                    if (!c.promotable || (c.x - pm.position.x) ** 2 + (c.z - pm.position.z) ** 2 > PR * PR) continue;
                    if (c.promotedId != null) promoviert++;
                    else if (c.slots && !r._scatterIsCellPromoted(c.x, c.z, c.layer || "tree")) rest++;
                }
                return { rest, promoviert };
            };
            o.w4b.promoWarm = ring();
            window.__anazhGateNoFoundry = true;
            try {
                await warteBis(() => ring().rest <= 0, 4, 1500);
            } finally {
                window.__anazhGateNoFoundry = false;
            }
            o.w4b.promo = ring();
            await pumpe(10);
        }
        o.w4b.nah = naturImHaus(FH);
    }
    if (P.has("w6")) {
        wartet("Phase w6");
        // W6 (Kopf): je Kultur (marokkanisch, viktorianisch, alemannisch) ein Haus wie ein Slot am Hang, die Front bergauf;
        // der Lauf beginnt 6 m vor der Front, (a) mit der Hülle des Fernkörpers allein, (b) 60 m bzw. 20 m vor der Mitte, bis
        // die Stufe 2 bzw. 1 steht (der Sim-Schritt ruft keinen LOD-Takt).
        o.w6 = [];
        const KULT = ["marokkanisch", "viktorianisch", "alemannisch"];
        const orte = [];
        for (const k of KULT) {
            const w = { kultur: k };
            o.w6.push(w);
            const P = FC.hausParams(FC.PRESETS[k], null);
            P.seed = 7;
            const Hh = FC.HAUS(window.THREE, FC.mat, P);
            Hh.build({ gelaende: false });
            const dm = Hh.dims;
            const tu = { x: dm.tuer.x, z: dm.tuer.z, w: dm.tuer.w, h: dm.tuer.h, y: dm.tuer.y, W: dm.W, D: dm.D };
            // der Footprint aus den Solids des Gesetzbuchs (beim Hof-Haus reicht er 14 m vor den Ursprung): Mitte + halbe Maße
            let x0 = Infinity;
            let x1 = -Infinity;
            let z0 = Infinity;
            let z1 = -Infinity;
            for (const so of Hh.solids) {
                x0 = Math.min(x0, so.min[0]);
                x1 = Math.max(x1, so.max[0]);
                z0 = Math.min(z0, so.min[2]);
                z1 = Math.max(z1, so.max[2]);
            }
            const fu = { ex: (x1 - x0) / 2, ez: (z1 - z0) / 2, ox: (x0 + x1) / 2, oz: (z0 + z1) / 2 };
            // der Ort: trocken, der Footprint trägt höchstens 4 m Höhenunterschied; die Gier dreht die Front bergauf
            let ort = null;
            const verworfen = {};
            for (let d = 70; d <= 520 && !ort; d += 10)
                for (const [cx, cz] of ring(start, [d], 48)) {
                    if (ort) break;
                    if (orte.some((q) => Math.hypot(q.x - cx, q.z - cz) < 70)) continue;
                    if (Math.hypot(cx - fx, cz - fz) < 120 || Math.hypot(cx - dorfMitte.x, cz - dorfMitte.z) < 90)
                        continue;
                    if (!r._landAt(cx, cz, 0.5)) continue;
                    const gx = (hh(cx + 4, cz) - hh(cx - 4, cz)) / 8;
                    const gz = (hh(cx, cz + 4) - hh(cx, cz - 4)) / 8;
                    if (!Number.isFinite(gx) || !Number.isFinite(gz) || Math.hypot(gx, gz) < 0.02) continue;
                    const gier = Math.atan2(-gx, -gz); // haus-lokal −z (die Front) = Welt (−sin, −cos) = bergauf
                    const c = Math.cos(gier);
                    const sn = Math.sin(gier);
                    let lo = Infinity;
                    let hi = -Infinity;
                    for (let lx = x0; lx <= x1 + 0.01; lx += Math.max(1, (x1 - x0) / 6))
                        for (let lz = z0; lz <= z1 + 0.01; lz += Math.max(1, (z1 - z0) / 8)) {
                            const h = hh(cx + lx * c + lz * sn, cz - lx * sn + lz * c);
                            lo = Math.min(lo, h);
                            hi = Math.max(hi, h);
                        }
                    // die Front bergauf: die Vorderkante trägt den höchsten Punkt (das Podest liegt vorn auf Gelände-Höhe); kein
                    // Buckel im Footprint über den Ecken (der Slot setzt das Haus auf die höchste Ecke — ein Buckel stünde im Haus)
                    const vorn = hh(cx + fu.ox * c + (z0 - 0.5) * sn, cz - fu.ox * sn + (z0 - 0.5) * c);
                    let ecken = -Infinity;
                    for (const [lx, lz] of [
                        [x0, z0],
                        [x1, z0],
                        [x0, z1],
                        [x1, z1],
                        [fu.ox, fu.oz],
                    ])
                        ecken = Math.max(ecken, hh(cx + lx * c + lz * sn, cz - lx * sn + lz * c));
                    if (!(
                        Number.isFinite(hi) &&
                        hi - lo <= 5 &&
                        hi <= ecken + 0.1 &&
                        Number.isFinite(vorn) &&
                        vorn >= hi - 0.6
                    ))
                        continue;
                    // der Anlauf-Korridor ist begehbar (2 m breit um die Tür-Achse, 7 m vor der Front bis zur Front, 0,5-m-Raster):
                    // die oberste Feld-Fläche (`getTerrainHeightAt`) stetig — höchstens 1 m je Schritt — und 1 m darunter solide (die
                    // Fläche interpoliert das 1,2-m-Raster des Felds)
                    let grund = null;
                    for (const lx of [tu.x - 1, tu.x, tu.x + 1]) {
                        let hVor = null;
                        for (let lz = z0 - 7; lz <= z0 + 0.01 && !grund; lz += 0.5) {
                            const px = cx + lx * c + lz * sn;
                            const pz = cz - lx * sn + lz * c;
                            const h = hh(px, pz);
                            if (!Number.isFinite(h) || (hVor !== null && Math.abs(h - hVor) > 1.0)) grund = "stetig";
                            else if (!r._fieldSolid(px, h - 1.0, pz)) grund = "fels";
                            hVor = h;
                        }
                        if (grund) break;
                    }
                    // die Wände des Slots selbst (Wasser über Grundriss und Vorplatz, kein Bau im Weg): sonst fällt er am Ort, den
                    // die Suche fand
                    if (
                        !grund &&
                        (!r._fundamentLand(cx, cz, gier, fu, tu, globalThis.__fachwerkCore.ORT_GESETZ.saumM) ||
                            !r._bauFrei(cx, cz, gier, fu, tu, hi))
                    )
                        grund = "wand";
                    if (grund) verworfen[grund] = (verworfen[grund] || 0) + 1;
                    else ort = { x: cx, z: cz, hMax: hi, gier };
                }
            if (!ort) {
                w.fehler = "kein Ort (Korridor verworfen: " + JSON.stringify(verworfen) + ")";
                continue;
            }
            orte.push(ort);
            // die Solids der Hülle (die EINE Hüllen-Form, S3: je Box ein Teil mit rolle "fest")
            // (der gepackte Speicher: je Teil ein Code, Rolle in den Bits 2–4 — nur "sicht" zählt nicht)
            const huelleVon = (e) =>
                e._hausHuelle && e._hausHuelle.code
                    ? Array.from(e._hausHuelle.code).filter((c) => r.constructor.HUELLE_ROLLE[(c >> 2) & 7] !== "sicht").length
                    : 0;
            // der Weg (haus-lokal): frontal auf die Tür; beim Hof-Haus durch das Tor, rechts am Brunnen vorbei (das Gesetz des
            // Hofs: zC = Front − Hof-Tiefe, Torriegel 2,8 m, Brunnen mittig im Hof)
            const wegpunkte = [];
            if (dm.grundriss === "hof" || Hh.grundriss === "hof") {
                const zF = tu.z;
                const zC = zF - Math.max(5, Math.min(9, tu.W));
                const wz = (zF + zC + 2.8) / 2;
                wegpunkte.push([0, zC - 0.6], [0, zC + 2.8 + 0.4], [1.5, wz], [0, zF - 0.7]);
            }
            wegpunkte.push([tu.x, tu.z + 1.8]);
            const anlauf = (e) => {
                const vor = welt(e, tu.x, z0 - 6);
                stell(vor.x, (hh(vor.x, vor.z) || e.position.y) + 1.0, vor.z);
                // der Weg wird verfolgt: der Körper bleibt über dem Boden unter ihm (dem Gelände-Gesetz, auf Podest und Diele der
                // Haus-Basis) — höchstens eine Stufe darüber vor der Schwelle (nie über eine Mauer), nie darunter (nie in ein Loch)
                const base = e.position.y - 0.5;
                for (const [lx, lz] of wegpunkte) {
                    const q = welt(e, lx, lz);
                    for (let k = 0; k < 500; k++) {
                        if (Math.hypot(q.x - pm.position.x, q.z - pm.position.z) < 0.2) break;
                        s.yaw = Math.atan2(q.x - pm.position.x, q.z - pm.position.z);
                        halt.vor = true;
                        r._stepFixedSim((t += DT), DT);
                        const lq = lokal(e, pm.position.x, pm.position.z);
                        const gel = hh(pm.position.x, pm.position.z);
                        const fuss = pm.position.y - FUSS;
                        const ueber = rund(fuss - Math.max(gel, base));
                        const unter = rund(fuss - gel);
                        if (lq.z < tu.z - 0.3 && !(ueber <= w.hochM)) {
                            w.hochM = ueber;
                            w.hochOrt = [rund(lq.x), rund(lq.z)];
                        }
                        if (!(unter >= w.tiefM)) {
                            w.tiefM = unter;
                            // der Sturz-Ort: haus-lokal, das Gelände-Gesetz über der Basis, das Feld 0,3 m unter dem Gesetz
                            w.tiefOrt = [rund(lq.x), rund(lq.z), rund(gel - base)];
                            w.tiefFeld = r._fieldSolid(pm.position.x, gel - 0.3, pm.position.z) ? "solide" : "Luft";
                        }
                    }
                    halt.vor = false;
                    for (let k = 0; k < 10; k++) r._stepFixedSim((t += DT), DT);
                }
                return rund(lokal(e, pm.position.x, pm.position.z).z - tu.z);
            };
            // (a) das Haus des Slots: er geht den Weg jedes Siedlungs-Hauses (`_spawnSettlementSlot`: Ecken, Podest, Grundriss
            // räumt) — Spawn und Anlauf im selben Takt
            const c = Math.cos(ort.gier);
            const sn = Math.sin(ort.gier);
            const slot = {
                kultur: k,
                x: ort.x,
                z: ort.z,
                phi: ort.gier,
                seed: 7,
                tuer: tu,
                obb: {
                    cx: ort.x + fu.ox * c + fu.oz * sn,
                    cz: ort.z - fu.ox * sn + fu.oz * c,
                    phi: ort.gier,
                    ex: fu.ex,
                    ez: fu.ez,
                },
            };
            const vorSlot = new Set(s.architectures);
            // K10: der Slot geht den Weg des Plans v2 — `_ortWahl` legt seinen Boden y und den Erdbau, bevor das Haus
            // steht (je Haus ein eigener Ort: der Samen trägt die Kultur)
            wartet(`W6 Anlauf ${slot.kultur || ""}: _ortWahl des Slots`);
            const v2 = await r._ortWahl(
                { seed: 700 + orte.length, slots: [slot], roads: [], laternen: [] },
                { x: 0, z: 0 }
            );
            const slotV2 = v2 && Array.isArray(v2.slots) ? v2.slots[0] : null;
            if (slotV2) r._spawnSettlementSlot(slotV2, { x: 0, z: 0 }, r._foundry);
            const e = s.architectures.find((q) => !vorSlot.has(q) && q.type === "haus_" + k);
            if (!e) {
                w.fehler = "Slot fiel";
                continue;
            }
            // der Anlauf-Korridor (2 m breit, 6 m vor der Front bis zur Front) ist frei: die Natur darin räumt die Linse wie
            // einen Weg (ein Baum im Weg ist kein Haus-Befund)
            for (const q of s.architectures.slice()) {
                if (q === e || !r._istNatur(q)) continue;
                const lq = lokal(e, q.position.x, q.position.z);
                if (Math.abs(lq.x - tu.x) <= 2 && lq.z >= z0 - 7 && lq.z <= z0) r.removeArchitecture(q);
            }
            w.gierGrad = Math.round((ort.gier * 180) / Math.PI);
            // EINE HÜLLE JE HAUS (eine-huelle): im Takt des Spawns trägt das Haus keine Hülle und KEINE Blocker (vier Wände aus
            // der Tür-Zeile waren eine zweite Hülle desselben Hauses). DAS KALTE HAUS: der Spieler wartet jenseits der Mesh-Zone,
            // keine Stufe wird gezeigt — die Lieferung des Fernkörpers allein bringt die Solids des Gesetzbuchs
            // (`_hausHuelleHolen`), dann der Anlauf durch die Tür
            w.vorBoxen = e.blockerAABBs ? e.blockerAABBs.length : 0;
            w.vorHuelle = huelleVon(e);
            const kalt = welt(e, fu.ox, fu.oz - ((s.architectureCullingRadius || 150) + 40));
            stell(kalt.x, (hh(kalt.x, kalt.z) || e.position.y) + 3, kalt.z);
            wartet(`W6 Anlauf ${k}: die Hülle aus der Lieferung des Fernkörpers`);
            const holen = typeof r._hausHuelleHolen === "function" ? () => r._hausHuelleHolen(e) : () => false;
            await window.__gebautNach(e, { fertig: holen, bau: () => {}, takt: () => pumpe(10), max: 60 }).catch(() => null);
            const fernPreset = r._foundryPresetForEntry(e);
            const fernFlat = fernPreset ? r._foundryFlattenFor(e, fernPreset, r._foundryFernStufe(fernPreset)) : null;
            w.fernLiefert = fernFlat && fernFlat.huelle && fernFlat.huelle.code ? fernFlat.huelle.code.length : 0;
            w.fernHuelle = huelleVon(e);
            w.fernGezeigt = r._archIsRendered(e) ? e._servedLod : null;
            w.fernDrinM = anlauf(e);
            // (b) die Fernstufen: der Spieler wartet 60 m (Stufe 2) bzw. 20 m (Stufe 1) vor der Mitte, bis die Foundry liefert
            w.fern = [];
            for (const abstand of [60, 20]) {
                const weg = welt(e, fu.ox, fu.oz - abstand);
                stell(weg.x, (hh(weg.x, weg.z) || e.position.y) + 3, weg.z);
                const soll = abstand > 40 ? 2 : 1;
                await window
                    .__gebautNach(e, {
                        fertig: () => e._hausHuelle && e._servedLod === soll,
                        bau: () => {},
                        takt: () => pumpe(10),
                        max: 60,
                    })
                    .catch(() => null);
                w.fern.push({ stufe: e._servedLod, huelle: huelleVon(e), drinM: anlauf(e) });
            }
        }
    }
    // W9 ABBAU: ein Dorf-Haus (Grund im Erdbau des Orts) und ein gesetztes Haus (eigener Erdbau `haus:`) fallen über
    // `removeArchitecture` — kein Grund an ihrer Mitte, der Boden schließt jede Box mit eigenem Boden, der Keller trägt Erde.
    // Danach misst keine Phase dieses Dorf.
    if (P.has("grund")) {
        wartet("Phase grund");
        o.w9 = o.w9 || {};
        o.w9.abbau = [];
        const dorf = H.find((e) => gesetz(e).cellar) || H[0];
        const gesetzt = sbE || s.architectures.find((e) => e.id === "w9-slot");
        for (const [art, e] of [
            ["dorf", dorf],
            ["gesetzt", gesetzt],
        ]) {
            const a = { art, plan: e && e.__w9Plan, wartet: (e && e.__w9Wartet) || 0 };
            o.w9.abbau.push(a);
            if (!e) {
                a.fehler = "kein Haus";
                continue;
            }
            const { Hh, sc, base, kasten: boxen } = grundDes(e);
            const mitten = boxen
                .filter((m) => m.traegt)
                .map((m) => welt(e, ((m.x0 + m.x1) / 2) * sc, ((m.z0 + m.z1) / 2) * sc));
            const ke = Hh.cellar;
            const kp = ke ? welt(e, ((ke.x0 + ke.x1) / 2) * sc, ((ke.z0 + ke.z1) / 2) * sc) : null;
            const ky = ke ? base + (ke.floorY + 0.3) * sc : 0;
            const [x, z] = [e.position.x, e.position.z];
            const lage = () => ({
                gruende: gruende().filter((g) => Math.abs(g.cx - x) < 0.05 && Math.abs(g.cz - z) < 0.05).length,
                offen: mitten.filter((p) => r._bodenSichtAt(p.x, p.z) == null).length,
                kellerErde: kp ? +(r._terrainDensityAt(kp.x, ky, kp.z) > 0) : null,
            });
            const karten = () => r._bodenSichtChunks(x - 10, z - 10, x + 10, z + 10);
            // der Boden um das Haus steht, geschnitten im Grund: 3 ruhige Takte
            stell(x, e.position.y + 1, z);
            let [ruhig, k9] = [0, 0];
            await warteBis(() => (ruhig = k9++ >= 6 && karten() && lage().offen ? ruhig + 1 : 0) >= 3, 5, 120);
            a.vorher = lage();
            a.boxen = mitten.length;
            a.weg = r.removeArchitecture(e);
            k9 = 0;
            await warteBis(() => k9++ >= 6 && karten() && !lage().offen, 5, 60);
            a.nachher = lage();
        }
        // W9 WAISE: das Start-Dorf wächst, ein Bau sperrt seinen letzten Slot, nach dem dritten Haus fällt der Zug wie mit der
        // Seite (Reload), ein Haus verblasst — danach trägt jeder Grund einen Bau an seiner Mitte. ZUG: jeder andere Slot steht.
        // AUSSTATTUNG: Brunnen, Laternen und Stände stehen am Ort des Plans.
        const takt = window.__anazhAutoSettlement;
        const t0 = performance.now();
        window.__anazhAutoSettlement = true;
        // der Zug ist ein Bauer der EINEN Frist (w28-stadt-netz): ohne Frist hebt EIN Schritt das ganze Dorf, kein Gang sähe ihn
        // nach dem dritten Haus (die Probe fuhr blind, Reload 0) — bis zum Reload ist seine Frist verbraucht: ein Haus je Schritt
        const fristAlt = r._bauFrist;
        r._bauFrist = function (wer) {
            return wer === "dorf" ? 0 : fristAlt.apply(this, arguments);
        };
        stell(start.x, start.y + 1, start.z);
        const zellen = () => s.worldMeta?.settlementCells || {};
        let q = null;
        await warteBis(() => !!(q = r._autoSettlementQueue) || !!zellen().start, 1, 600);
        const sl = q && q.plan.slots[q.plan.slots.length - 1];
        const ort = sl && { x: q.origin.x + sl.x, y: sl.y + 0.5, z: q.origin.z + sl.z };
        const sperre = ort && r.spawnArchitecture("brunnen_dorf", ort, { silent: true });
        await warteBis(() => !(q && r._autoSettlementQueue === q && q.idx < 3), 1, 1200);
        const reload = q && r._autoSettlementQueue === q && q.idx < q.plan.slots.length ? q.idx : 0;
        r._bauFrist = fristAlt;
        if (reload) {
            // der Reload des Spiels mitten im Erwachen: der Zug fällt, der Ort kehrt aus seinem Gedächtnis wieder (speicher.K3)
            r._autoSettlementQueue = null;
            r._stlWegeKeys.delete(q.cellKey);
        }
        // der Zug des Start-Dorfs (samt seinem Rebuild) ist leer, bevor der Takt ein nächstes Dorf beginnt
        const zugLebt = () => r._autoSettlementQueue || r._stlWegePending || (q && !r._stlWegeKeys.has(q.cellKey));
        const zugOffen = !(await warteBis(() => !zugLebt() && !!zellen().start, 1, 1200));
        window.__anazhAutoSettlement = takt;
        const an = (x, z, typ) => (e) =>
            e !== sperre &&
            (!typ || e.type === typ) &&
            e.position &&
            Math.hypot(e.position.x - x, e.position.z - z) < 0.05;
        const slots = q ? q.plan.slots : [];
        const amSlot = (t) => s.architectures.find(an(q.origin.x + t.x, q.origin.z + t.z));
        const haeuser = slots.filter(amSlot).length;
        // der Täter beim Namen: jeder freie Slot ohne Bau (der letzte trägt die Sperre), mit Kultur, Rolle, Ort und dem Grund des Orts
        const fehlt = slots.slice(0, -1).flatMap((t, i) =>
            amSlot(t)
                ? []
                : [`#${i} ${t.kultur}/${t.rolle || "wohnhaus"} ${Math.round(q.origin.x + t.x)}/${Math.round(q.origin.z + t.z)}`]
        );
        const zaehle = (liste, typ, kappe) => {
            const l = (liste || []).filter(Boolean).slice(0, kappe);
            return [
                l.filter((b) => s.architectures.some(an(q.origin.x + b.x, q.origin.z + b.z, typ(b)))).length,
                l.length,
            ];
        };
        const ausstattung = q && {
            brunnen: zaehle(q.plan.brunnen, () => "brunnen_dorf", 5),
            laternen: zaehle(
                (q.plan.laternen || []).filter((l) => l && (!l.wand || (slots[l.slot] && amSlot(slots[l.slot])))),
                (l) => r._laterneBauplan(l, "linse"), // der EINE Leser der Gestalt (die Sorte des Plans, fachwerk `leuchteGestalt`)
                Infinity
            ),
            staende: zaehle(q.plan.staende, () => "marktstand_dorf", 3),
        };
        // DAS VERBLASSEN (der stille Abbau, `removeArchitecture` still — der Schlaf eines Orts): ein Haus des Dorfs verblasst
        const verblasst = slots.map(amSlot).find(Boolean);
        if (verblasst) r.removeArchitecture(verblasst, { still: true });
        const gr = gruende();
        const ohne = gr.filter((g) => !s.architectures.some(an(g.cx, g.cz)));
        o.w9.waise = {
            start: !!zellen().start,
            gruende: gr.length,
            gesperrt: !!sperre,
            ohne: ohne.map((g) => `${Math.round(g.cx)}/${Math.round(g.cz)}`),
            slots: slots.length,
            haeuser,
            fehlt,
            reload,
            zugOffen,
            ausstattung,
            verblasst: !!verblasst,
            ms: Math.round(performance.now() - t0),
        };
    }
    pm.position.set(start.x, start.y, start.z);
    if (hakenVor) Object.defineProperty(r, "_hausHuelleSetzen", hakenVor);
    else delete r._hausHuelleSetzen;
    gebaut.clear();
    return o;
}

function urteil(o) {
    const f = [];
    if (o.fehler) return [o.fehler];
    const P = new Set(o.phasen);
    // das Dorf 7/18 trägt jede Probe am Haus (W4 W8 W9 W10): ohne Haus ist sie blind, nie grün
    if (!(o.gesamt >= 1))
        f.push(`Aufbau: das Dorf 7/18 trägt ${o.gesamt} Häuser — jede Probe am Haus ist blind`);
    if (P.has("haus")) {
        const hs = o.haeuser.filter((h) => !h.fehler);
        if (!(hs.length >= 6)) f.push(`Aufbau: ${hs.length} Häuser geprüft (Soll ≥ 6)`);
        const gedreht = hs.filter(
            (h) => Math.abs(((h.gierGrad % 90) + 90) % 90) > 5 && Math.abs(((h.gierGrad % 90) + 90) % 90) < 85
        );
        if (!(gedreht.length >= 2)) f.push(`Aufbau: ${gedreht.length} gedrehte Häuser (Soll ≥ 2)`);
        const nichtL0 = hs.filter((h) => h.stufe !== 0 || h.huelle !== 0);
        if (nichtL0.length)
            f.push(`Aufbau: ${nichtL0.length} Häuser ohne Stufe 0 / Hülle 0 (${nichtL0.map((h) => h.typ).join(" ")})`);
        const ohneSchwelle = hs.filter((h) => h.vorplatzUeberM == null);
        if (ohneSchwelle.length)
            f.push(`W1 Tür: ${ohneSchwelle.length} Häuser ohne Diele hinter der Schwelle im Gesetzbuch (Vorbedingung)`);
        const begraben = hs.filter((h) => h.vorplatzUeberM > 0.2);
        if (begraben.length)
            f.push(
                `W1 Tür: ${begraben.length} von ${hs.length} Türen liegen im Boden — der Vorplatz steht über der Diele (${begraben.map((h) => h.typ + "@" + h.gierGrad + "°:+" + h.vorplatzUeberM + " m").join(" ")}; Soll ≤ 0,2 m)`
            );
        const diele = hs.filter((h) => !(Math.abs(h.dieleCm) <= 3));
        if (diele.length)
            f.push(
                `W2 Diele: ${diele.length} Häuser mit dem Fuß neben der Diele (${diele.map((h) => h.typ + ":" + h.dieleCm + " cm").join(" ")})`
            );
        const gang = hs.filter((h) => h.gang);
        if (gang.length < 3 || !gang.some((h) => h.gang.keller) || !gang.some((h) => h.gang.dach))
            f.push(`W10 Aufbau: ${gang.length} Gänge (Soll ≥ 3, mit Keller, mit Dachboden)`);
        const tier = hs.filter((h) => h.tiere?.length);
        if (hs.some((h) => !h.saat)) f.push("W10 Saat blind");
        if (tier.length) f.push(`W10 Tier im Haus: ${tier.map((h) => h.typ + " " + h.tiere).join(" · ")}`);
        const hub = gang.filter((h) => !(h.gang.hub <= 0.3));
        if (hub.length) f.push(`W10 Anti-Clip-Hub: ${hub.map((h) => h.typ + " " + h.gang.wo).join(" · ")}`);
        const wand = gang.filter((h) => !(h.gang.wand > 0.5));
        if (wand.length)
            f.push(`W10 Wand: ${wand.map((h) => h.typ + " " + h.gang.wand).join(" · ")} m geklettert (Soll > 0,5)`);
        const schacht = gang.filter((h) => h.gang.schacht.length);
        if (schacht.length)
            f.push(
                `W10 Schacht ohne Maß: ${schacht.map((h) => h.typ + " trägt dims." + h.gang.schacht.join("/") + " nicht").join(" · ")}`
            );
        const zu = gang.filter((h) => h.gang.fehlt.length);
        if (zu.length)
            f.push(
                `W10 Spielgang: ${zu.map((h) => h.typ + "@" + h.gierGrad + "° " + h.gang.fehlt.join(", ")).join(" · ")}`
            );
        const optik = hs.filter((h) => !(h.optikProzent >= 97));
        if (optik.length)
            f.push(
                `W5 Kollision == Optik: ${optik.length} Häuser unter 97 % (${optik.map((h) => h.typ + "@" + h.gierGrad + "° " + (h.optikEbenen || []).join("/") + " %").join(" · ")})`
            );
        const fremd = hs.filter((h) => h.fremdWerk && h.fremdWerk.length);
        if (fremd.length)
            f.push(
                `W5 Kollision == Optik, ein fremdes Werk hält den Leib im Haus: ${fremd.map((h) => h.typ + "@" + h.gierGrad + "° ← " + h.fremdWerk.join(", ")).join(" · ")}`
            );
        const wg = o.w5gier;
        if (!wg || !(wg.gekippt >= 1))
            f.push(`W5 Aufbau: je Gier blind — ${wg ? `${wg.teile} feste Teile, ${wg.gekippt} gekippt` : "keine Probe"}`);
        else if (wg.taeter.length)
            f.push(
                `W5 Kollision == Optik je Gier: ${wg.taeter.length} von ${wg.teile} festen Teilen der Bauten kollidieren bei ${wg.gierGrad}° anders als bei 0° (${wg.taeter.slice(0, 8).join(" · ")}; Soll ≥ 97 %)`
            );
        if (!o.w7 || !(o.w7.haeuser >= 6))
            f.push(`W7 Aufbau: ${o.w7 ? o.w7.haeuser : "?"} Dorf-Häuser abgetastet (Soll ≥ 6)`);
        else if (o.w7.zweitesDorf !== undefined && !(o.w7.akt2 && o.w7.akt2.skipped <= o.w7.akt2.abgelehnt + o.w7.akt2.gefallen))
            f.push(
                `W7 zweiter Akt: ${o.w7.akt2 ? `${o.w7.akt2.placed} gehoben, ${o.w7.akt2.skipped} übersprungen, davon beim Namen ${o.w7.akt2.abgelehnt} abgelehnt + ${o.w7.akt2.gefallen} gefallen` : "keine Bilanz (der Akt gab null)"} — jedes Los, das nicht steht, trägt seinen Grund`
            );
        else if (o.w7.imBau || o.w7.zweitesImBau || !Number.isFinite(o.w7.zweitesDorf))
            f.push(
                `W7 Bau im Bau: ${o.w7.imBau} Häuser in einem früheren Bau oder mit der Tür an seiner Wand, zweites Dorf am selben Anker ${o.w7.zweitesImBau}/${o.w7.zweitesDorf} im ersten (${o.w7.taeter.join(" · ") || "Akt fehlt"})`
            );
        const ueber = hs.filter((h) => !(h.grundrissUeberM <= 0.05));
        if (ueber.length)
            f.push(
                `W4c Grundriss deckt das Haus nicht: ${ueber.map((h) => h.typ + " " + h.grundrissUeberM + " m").join(" ")} (die Solids ragen aus der Fundament-Box)`
            );
    }
    if (P.has("w6")) {
        const w6 = (o.w6 || []).filter((w) => !w.fehler);
        if (w6.length < 3)
            f.push(
                `W6 Aufbau: ${w6.length} von 3 Häusern (${(o.w6 || []).map((w) => w.kultur + ":" + (w.fehler || "ok")).join(" ")})`
            );
        if (!w6.some((w) => w.vorHuelle === 0)) f.push("W6 Aufbau: kein Haus vor der ersten Lieferung des Studios gemessen");
        const ueberMauer = w6.filter((w) => !(w.hochM <= 1.3));
        if (ueberMauer.length)
            f.push(
                `W6 Aufbau: der Anlauf lief vor der Schwelle über dem Boden (${ueberMauer.map((w) => w.kultur + " " + w.hochM + " m @" + w.hochOrt).join(" ")} — über eine Mauer, nicht durch die Tür)`
            );
        const imLoch = w6.filter((w) => !(w.tiefM >= -1));
        if (imLoch.length)
            f.push(
                `W6 Aufbau: der Körper fiel unter das Gelände (${imLoch.map((w) => w.kultur + " " + w.tiefM + " m @" + w.tiefOrt + " Feld " + w.tiefFeld).join(" ")} — der Ort trägt nicht, kein Tür-Befund)`
            );
        // EINE HÜLLE JE HAUS (eine-huelle): vor der ersten Lieferung keine Blocker; am kalten Haus bringt die Lieferung des
        // Fernkörpers die Hülle, und der Körper geht mit ihr durch die Tür
        const zweite = w6.filter((w) => w.vorHuelle === 0 && w.vorBoxen > 0);
        if (zweite.length)
            f.push(
                `W6 EINE Hülle: vor der ersten Lieferung des Studios trägt ${zweite.map((w) => w.kultur + " " + w.vorBoxen + " Boxen").join(", ")} (eine zweite Hülle neben der des Gesetzbuchs; Soll 0)`
            );
        const fernOhne = w6.filter((w) => !(w.fernLiefert > 0) || !(w.fernHuelle > 0));
        if (fernOhne.length)
            f.push(
                `W6 EINE Hülle: die Lieferung des Fernkörpers bringt dem kalten Haus keine Hülle (${fernOhne.map((w) => w.kultur + " Lieferung " + w.fernLiefert + " Teile, am Haus " + w.fernHuelle).join(", ")}; Soll die Solids des Gesetzbuchs)`
            );
        const fernZuA = w6.filter((w) => w.fernHuelle > 0 && !(w.fernDrinM >= 1));
        if (fernZuA.length)
            f.push(
                `W6 Fern-Hülle: am kalten Haus (die Hülle des Fernkörpers) ${fernZuA.map((w) => w.kultur + " " + w.fernDrinM + " m").join(", ")} vor bzw. hinter der Schwelle (Soll ≥ 1)`
            );
        const fernAlle = [];
        for (const w of w6) for (const fz of w.fern || []) fernAlle.push(Object.assign({ kultur: w.kultur }, fz));
        const stufen = new Set(fernAlle.filter((fz) => fz.stufe >= 1 && fz.huelle > 0).map((fz) => fz.stufe));
        if (!stufen.has(1) || !stufen.has(2))
            f.push(`W6 Aufbau: Fernstufen mit Hülle angelaufen: ${[...stufen].join("/") || "keine"} (Soll 1 und 2)`);
        const fernZu = fernAlle.filter((fz) => fz.stufe >= 1 && fz.huelle > 0 && !(fz.drinM >= 1));
        if (fernZu.length)
            f.push(
                `W6 Fernstufe: frontal ${fernZu.map((fz) => fz.kultur + "@L" + fz.stufe + " " + fz.drinM + " m").join(", ")} hinter der Schwelle (Soll ≥ 1)`
            );
    }
    if (P.has("lichtung")) {
        const w = o.w8;
        if (!w || w.fehler) f.push(`W8 Aufbau: ${w ? w.fehler : "Probe fehlt"}`);
        else {
            if (!w.ruhe) f.push("W8 Aufbau: Chunk, Wald-Schlange und Nah-Streu kamen am Genesis-Ort nicht zur Ruhe");
            if (w.promoRest > 0)
                f.push(`W8 Aufbau: ${w.promoRest} Baum-Zellen im Promotions-Ring des Genesis-Orts blieben offen`);
            if (!(w.baeume >= 3))
                f.push(
                    `W8 Aufbau: ${w.baeume} Bäume im 60-m-Kreis des Genesis-Orts (Soll ≥ 3 — sonst sieht die Probe keinen Wald)`
                );
            if (!w.streuSteht || !(w.zellenNeu >= 20))
                f.push(
                    `W8 Aufbau: ${w.zellenNeu} lebende Streu-Zellen in den neu gebauten Regionen um den Genesis-Ort (im 40-m-Kreis ${w.zellen})${w.streuSteht ? "" : " (die Regionen kamen nicht zur Ruhe)"} (Soll ≥ 20)`
                );
            if (!(w.pflanzen >= 20))
                f.push(`W8 Aufbau: ${w.pflanzen} Kachel-Pflanzen vor dem Freiraum bis r ${w.band} m (Soll ≥ 20)`);
            if (w.absagen.length) f.push(`W8 Ort: die Wurzel sagte ab: ${w.absagen.join(" · ")}`);
            if (!(w.tore >= 1))
                f.push(`W8 Aufbau: ${w.tore} Tore um die Mitte (der Ort-Takt setzte keins)`);
            if (!(w.gegenprobe >= 1))
                f.push(
                    `W8 Aufbau: der Hain der KI wuchs 150 m weiter nicht (${w.gegenprobe}; ${(w.kiFehler || []).join(" ")}) — die Probe ist blind`
                );
            const ueber = [];
            if (w.naturUeber) ueber.push(`${w.naturUeber} Natur-Einträge (${w.taeter.join(" · ")})`);
            if (w.zellenUeber) ueber.push(`${w.zellenUeber} Streu-Zellen ${JSON.stringify(w.je)}`);
            if (w.aufScheibe) ueber.push(`${w.aufScheibe} Kachel-Pflanzen auf dem Platz`);
            if (w.kiPlattform) ueber.push(`${w.kiPlattform} Bäume der KI`);
            if (ueber.length) f.push(`W8 Lichtung: über dem Freiraum des Genesis-Orts (r ${w.plattform[2]} m) ${ueber.join(", ")}`);
            if (w.kiHaus) f.push(`W8 Hain im Haus: ${w.kiHaus} Bäume der KI im Grundriss von ${w.kiHausTyp}`);
            const stumm = [];
            if (!w.kiHaus && !(w.kiWeichtHaus >= 1))
                stumm.push(`der Hain im Haus fiel ohne Eintrag (ergebnis haus ${w.kiWeichtHaus})`);
            if (!w.kiPlattform && !(w.kiWeichtPlattform >= 1))
                stumm.push(`der Hain im Freiraum fiel ohne Eintrag (ergebnis lichtung ${w.kiWeichtPlattform})`);
            if (
                w.chatGewachsen === 0 &&
                !((w.chatSatz || "").includes(w.lichtungGrund) && !/gewachsen|gepflanzt/.test(w.chatSatz || ""))
            )
                stumm.push(
                    `der Chat sagt „${w.chatSatz}" bei 0 Bäumen (Soll: der Grund der Natur-Wand „${w.lichtungGrund}", nie „gewachsen")`
                );
            if (w.chatBaeume) stumm.push(`der Satz pflanzte ${w.chatBaeume} Bäume in den Freiraum`);
            if (stumm.length) f.push(`W8 Absage: ${stumm.join(" · ")}`);
        }
    }
    if (P.has("bau")) {
        const wb = o.bau;
        if (!wb || wb.fehler || !(wb.vorher >= 1))
            f.push(
                `W8 Aufbau: ${wb ? wb.fehler || `${wb.vorher} Bäume des Hains standen in den Boxen des Damms` : "Bau-Probe fehlt"} (Soll ≥ 1 — sonst sieht die Probe keinen Bau)`
            );
        else {
            const bau = [];
            if (wb.rest) bau.push(`${wb.rest} von ${wb.vorher} Bäumen blieben in den Boxen des Damms`);
            if (wb.ki) bau.push(`${wb.ki} Bäume der KI wuchsen in den Damm`);
            else if (!(wb.kiWeicht >= 1)) bau.push(`der Hain im Damm fiel ohne Eintrag (ergebnis bau ${wb.kiWeicht})`);
            if (bau.length) f.push(`W8 Bau: ${bau.join(" · ")}`);
            if (!(Math.abs(wb.werkTief) <= 0.05))
                f.push(`W8 Dach: die Feuerstelle des Satzes steht ${wb.werkTief} m unter der Oberkante des Damms (Soll auf ihm, ± 5 cm)`);
        }
    }
    if (P.has("w4") && o.w4 && o.w4.imHaus)
        f.push(`W4 Grundriss: ${o.w4.imHaus} Natur-Einträge im Grundriss eines Hauses (${o.w4.taeter.join(" ")})`);
    if (P.has("w4")) {
        const w = o.w4weg;
        if (!w || !(w.formen >= 10) || !(w.natur >= 50))
            f.push(
                `W4 Aufbau: ${w ? w.formen : "?"} Formen der Wege-Karte, ${w ? w.natur : "?"} Natur-Stücke (Soll ≥ 10 und ≥ 50 — sonst sieht die Probe keinen Weg)`
            );
        else if (w.aufWeg)
            f.push(`W4 Weg: ${w.aufWeg} Natur-Stücke auf Weg, Platz und Acker des Dorfs (${w.taeter.join(" · ")})`);
    }
    if (P.has("w4b")) {
        if (!o.w4b || !(o.w4b.haeuser >= 8))
            f.push(`W4b Aufbau: ${o.w4b ? o.w4b.haeuser : "?"} Häuser im fernen Dorf (Soll ≥ 8)`);
        else {
            if (!(o.w4b.fern.zellen >= 50))
                f.push(`W4b Aufbau: ${o.w4b.fern.zellen} lebende Streu-Zellen im Ring (Soll ≥ 50)`);
            if (!o.w4b.streuVorher || !o.w4b.streuVorher.steht || !(o.w4b.streuVorher.zellen >= 20))
                f.push(
                    `W4b Aufbau: die Streu stand nicht, bevor das Dorf kam (${o.w4b.streuVorher ? (o.w4b.streuVorher.steht ? "Regionen gebaut" : "Regionen offen") + ", " + o.w4b.streuVorher.zellen + " Zellen im Dorf-Kreis" : "?"}; Soll gebaut, ≥ 20)`
                );
            const unterN = o.w4b.unterHaus ? o.w4b.unterHaus.lebend + o.w4b.unterHaus.geraeumt : 0;
            if (!(unterN >= 5))
                f.push(
                    `W4b Aufbau: unter den Häusern des fernen Dorfs standen ${unterN} Streu-Zellen (Soll ≥ 5 — sonst sieht die Probe keinen Täter)`
                );
            if (o.w4b.fern.imHaus)
                f.push(
                    `W4b Fern-Streu: ${o.w4b.fern.imHaus} Streu-Zellen in den Häusern des fernen Dorfs (${JSON.stringify(o.w4b.fern.je)})`
                );
            if (!o.w4b.neubau || !o.w4b.neubau.steht || !(o.w4b.neubau.zellen >= 50))
                f.push(
                    `W4b Aufbau: die Region baute ${o.w4b.neubau ? o.w4b.neubau.zellen : "?"} Zellen neu${o.w4b.neubau && !o.w4b.neubau.steht ? ` (ohne zur Ruhe zu kommen: ${o.w4b.neubau.grund})` : ""} (Soll ≥ 50, gebaut)`
                );
            else if (o.w4b.neubau.imHaus)
                f.push(
                    `W4b Neubau: ${o.w4b.neubau.imHaus} Streu-Zellen der neu gebauten Region in den Häusern (${JSON.stringify(o.w4b.neubau.je)})`
                );
            if (!o.w4b.ruhe)
                f.push(
                    `W4b Aufbau: Chunk, Wald-Schlange und Nah-Streu kamen am Dorf nicht zur Ruhe (${o.w4b.kachel ? o.w4b.kachel.pflanzen : "?"} Kachel-Pflanzen)`
                );
            if (!o.w4b.promo || !(o.w4b.promo.promoviert >= 1) || o.w4b.promo.rest > 0)
                f.push(
                    `W4b Aufbau: die Promotion lief nicht durch (${o.w4b.promo ? o.w4b.promo.promoviert + " promotet, " + o.w4b.promo.rest + " offen" : "?"} im Ring; Soll ≥ 1, 0 offen)`
                );
            if (o.w4b.kachel?.imHaus)
                f.push(
                    `W4b Nah-Streu: ${o.w4b.kachel.imHaus} von ${o.w4b.kachel.pflanzen} Kachel-Pflanzen im Grundriss`
                );
            if (o.w4b.nah.imHaus)
                f.push(
                    `W4b Promotion: nach dem Hinlaufen ${o.w4b.nah.imHaus} Natur-Einträge im Grundriss (${o.w4b.nah.taeter.join(" ")})`
                );
            if (o.w4b.nahStreu.imHaus)
                f.push(
                    `W4b Rest-Streu: nach dem Hinlaufen ${o.w4b.nahStreu.imHaus} Streu-Zellen im Grundriss (${JSON.stringify(o.w4b.nahStreu.je)})`
                );
        }
    }
    // W9 DAS GRUND-DATUM
    // jedes Haus des Plans steht, mit der Phase haus ist jedes gegangen (das Innen-Bild urteilt siedlung.K1 Staffel 2)
    if (P.has("fremd")) {
        const [w, g] = [o.w11 || {}, (o.haeuser.find((h) => h.fremd) || {}).gang];
        const { netz: nz, ...w0 } = w;
        if (!(w0.vorher > 0 && w0.nachher === 0 && w0.byte && w0.fest)) f.push(`W11 Fremd-Slot: ${JSON.stringify(w0)}`);
        const umfang = nz ? `Grund vor dem Tausch ${nz.vor} Knoten, danach ${nz.nach}` : "";
        if (!nz || !(nz.staende > 0) || !nz.neu || !nz.gang)
            f.push(`W11 Netz-Index: blind — kein Gang der Wache an einem neuen Grund des Orts (${JSON.stringify(nz)})`);
        if (nz && nz.wurf) f.push(`W11 Netz-Index: der Gang der Wache am neuen Grund wirft — ${nz.wurf} (${umfang}; ${nz.erster || "-"})`); // prettier-ignore
        if (nz && nz.fremd)
            f.push(
                `W11 Netz-Index: ${nz.fremd} von ${nz.staende} Türen der Stände hängen an einem Knoten außerhalb des lebenden Grunds — ${nz.erster} (${umfang})`
            );
        if (!(g?.keller && g.hub <= 0.3 && !g.fehlt.some((x) => x.startsWith("keller"))))
            f.push(`W10 Anti-Clip-Hub im Fremd-Slot: ${JSON.stringify(g)}`);
    }
    if (P.has("start")) {
        const sd = o.startDorf || { slots: 0, fehlt: [] };
        const gang = o.haeuser.filter((h) => h.start && h.gang).length;
        if (!(sd.slots >= 1) || sd.fehlt.length || (P.has("haus") && gang !== sd.slots))
            f.push(`W10 Start-Dorf: ${gang} von ${sd.slots} Häusern des Plans gegangen ${sd.fehlt.join(" ")}`);
    }
    if (P.has("grund")) {
        const w9 = o.w9 || {};
        const hs = w9.haeuser || [];
        const boxen = hs.flatMap((h) => h.koerper);
        const summe = (feld) => boxen.reduce((a, b) => a + (b[feld] || 0), 0);
        const je = (w) => JSON.stringify(boxen.reduce((m, b) => (w(b) && (m[b.art] = (m[b.art] || 0) + w(b)), m), {}));
        const mit = (w) => `in ${hs.filter((h) => h.koerper.some(w)).length} von ${hs.length} Häusern ${je(w)}`;
        const gesehen = boxen.filter((b) => b.blicke > 0);
        const bildW = (b) => (b.halm + b.boden > 20 ? b.halm + b.boden : 0);
        if (!boxen.length || !hs.some((h) => h.ring > 0))
            f.push(`W9 Aufbau: blind — ${boxen.length} Boxen, kein Büschel`);
        if (!(w9.weite > 0)) f.push("W9 Weite: blind — keine Vorlage der Nah-Wiese");
        if (summe("bueschel"))
            f.push(`W9 Büschel: ${summe("bueschel")} im Körper-Satz ${mit((b) => b.bueschel)}, Weite ${w9.weite} m`);
        if (summe("dichte"))
            f.push(
                `W9 Dichte: Erde in ${summe("dichte")} von ${summe("proben")} Zellen über der Diele ${mit((b) => b.dichte)}`
            );
        if (w9.bild && !gesehen.length) f.push("W9 Bild: blind — kein freies Auge in einer Box");
        else if (w9.bild && !hs.some((h) => h.gegenprobe > 0))
            f.push("W9 Bild: blind — die Gegenprobe sieht keinen Halm");
        if (w9.bild && gesehen.some(bildW))
            f.push(`W9 Bild: Halm ${summe("halm")} + Boden ${summe("boden")} px ${mit(bildW)}`);
        // THIRD und WASSER: je Haus Halm/Boden vor ihm; je Wasser die Pflanzen darin am Gesetz und je Sicht Spiegel, Halm, Grund
        // und Gegenprobe — blind ohne Spiegel (500 px) oder Gegenprobe
        const [z9, wl] = [w9Zeile(w9), w9.wasser || []];
        if (w9.bild && hs.some((h) => !h.third || bildW(h.third))) f.push(`W9 Third: ${JSON.stringify(z9.third)} px`);
        const nass = (w) => w.wiese + w.streu || w.blicke.some((z) => z.spiegel < 500 || z.halm + z.boden > 20);
        if (w9.bild && (wl.length < 2 || wl.some((w) => nass(w) || !w.blicke.some((z) => z.gegen))))
            f.push(`W9 Wasser: ${JSON.stringify(z9.wasser)}`);
        const ab = w9.abbau || [];
        const blind = ab.filter((a) => a.fehler || !(a.vorher.gruende > 0 && a.vorher.offen > 0));
        if (ab.length < 2 || blind.length)
            f.push(
                `W9 Abbau: blind — ${ab.length < 2 ? "kein Abbau" : blind.map((a) => a.art + " " + (a.fehler || JSON.stringify(a.vorher)))}`
            );
        const bleibt = ab.filter(
            (a) => !a.fehler && (a.nachher.gruende || a.nachher.offen || a.nachher.kellerErde === 0)
        );
        if (bleibt.length)
            f.push(`W9 Abbau: der Grund überlebt den Bau ${bleibt.map((a) => a.art + JSON.stringify(a.nachher))}`);
        const sw = w9.slot || {};
        if (!(sw.hang >= 0.15 && sw.byte && sw.boden === 1)) f.push(`W9 Slot: ${JSON.stringify(sw)}`);
        const pl = ab.find((a) => a.art === "gesetzt" && !a.fehler);
        if (pl && pl.plan !== 1) f.push(`W9 Plan: ${pl.plan} Gründe bei der Ankunft der Hülle (Soll 1)`);
        const wa = w9.waise || {};
        const au = wa.ausstattung;
        if (!(wa.start && wa.gruende && wa.gesperrt && wa.reload && wa.verblasst))
            f.push(
                `W9 Waise: blind — Start, Gründe, Sperre, Reload, Verblassen ${[wa.start, wa.gruende, wa.gesperrt, wa.reload, wa.verblasst]}`
            );
        else if (wa.ohne.length) f.push(`W9 Waise: ${wa.ohne.length} von ${wa.gruende} Gründen ohne Bau (${wa.ohne})`);
        if (wa.zugOffen) f.push("W9 Zug: blind — der Zug lebt");
        else if (wa.gesperrt && wa.haeuser < wa.slots - 1)
            f.push(
                `W9 Zug: ${wa.haeuser} von ${wa.slots - 1} freien Slots stehen${wa.fehlt && wa.fehlt.length ? " — ohne Bau " + wa.fehlt.join(" · ") : ""}`
            );
        if (wa.start && !(au && au.brunnen[1] && au.laternen[1]))
            f.push("W9 Ausstattung: blind — kein Brunnen, keine Laterne");
        else if (au && Object.values(au).some(([n, soll]) => n < soll)) f.push(`W9 Ausstattung: ${JSON.stringify(au)}`);
    }
    return f;
}

// die Zahlen des Grund-Datums: Summen über die Boxen, Gegenprobe, Abbau vorher/nachher, Waise und Zug
const w9Zeile = (w) => ({
    haeuser: w.haeuser.length,
    weite: w.weite,
    summe: ["bueschel", "dichte", "halm", "boden", "blicke"].map((k) =>
        w.haeuser.reduce((a, h) => a + h.koerper.reduce((q, b) => q + b[k], 0), 0)
    ),
    gegenprobe: w.haeuser.map((h) => h.gegenprobe).filter((g) => g != null),
    third: w.haeuser.map((h) => h.third && [h.third.halm, h.third.boden]),
    wasser: (w.wasser || []).map((x) => [
        x.ort,
        x.wiese,
        x.streu,
        x.blicke.map((z) => [z.spiegel, z.halm, z.boden, z.gegen]),
    ]),
    abbau: w.abbau,
    slot: w.slot,
    waise: w.waise && { ...w.waise, ohne: w.waise.ohne.length },
});

// die Kopf-Zeile: je Haus W1 W2 W4c W5, dann die Zahlen jeder Phase (ohne Täter-Listen, die nennt das Urteil)
function zeile(o) {
    if (o.fehler) return o.fehler;
    const hs = o.haeuser.filter((h) => !h.fehler);
    const je = (k) => hs.map((h) => h[k]).join("/");
    return (
        `Dorf-Ort ${JSON.stringify(o.dorfOrt)}, Start ${o.startOrt.x}/${o.startOrt.z} · ${hs.length} Häuser, Start-Dorf ` +
        `${hs.filter((h) => h.start).length}/${o.startDorf ? o.startDorf.slots : "–"} · ` +
        (hs.length
            ? `Gier ${je("gierGrad")}° · W1 Vorplatz über der Diele ${je("vorplatzUeberM")} m · W2 Diele ${je("dieleCm")} cm · ` +
              `W4c Überstand ${je("grundrissUeberM")} m · W5 Optik ${je("optikProzent")} % · `
            : "") +
        JSON.stringify(
            {
                W5: o.w5gier,
                W4: o.w4,
                weg: o.w4weg,
                fern: o.fernOrt,
                W4b: o.w4b,
                W8: o.w8,
                bau: o.bau,
                W7: o.w7,
                W6: o.w6,
                W11: o.w11,
            },
            (k, v) => (/^(taeter|je|kiFehler)$/.test(k) ? undefined : v)
        ) +
        (o.w9 ? ` · W9 ${JSON.stringify(w9Zeile(o.w9))}` : "")
    );
}

hauptLauf(async () => {
    const browser = await starteBrowser({ art: BILD ? "linse" : "null", frist: 900000 });
    const t0 = Date.now();
    let rot = wandUrteil(); // W12: Node, vor der ersten Welt
    let selbst = [];
    let welten = 0;
    try {
        const lauf = async (inj, phasen, platz) => {
            const z = { patch: inj ? DEFEKTE[inj][1] : null, fehler: [], angewandt: new Set() };
            platz.z = z;
            // je Lauf ein eigener Browser-Kontext: kein Speicherstand (Save, IndexedDB) des Vorlaufs reist in die nächste
            // Welt (ein gespeichertes Dorf stünde sonst unter dem neu gegründeten)
            const kontext = await browser.createBrowserContext();
            const page = await kontext.newPage();
            // die Seite einer Defekt-Welt meldet ihren Defekt, nie einen Fehler der Wand (welt-boot `selbstWelt`: der Wurf gehört der
            // Welt, die ihn warf — bis netz-raten fiel die Wand am Wurf im Loop der Welt „netzindex", je nach Rennen, z690)
            if (inj) selbstWelt(page, inj);
            page.setDefaultTimeout(880000);
            if (!BILD) await nullRenderer(page);
            // das Bild misst Schatten: auf dem Software-Adapter das Holz nah (kienspan schaltet die Schatten aus)
            const holz = BILD && require("./lib/software-gpu.cjs").linsenGpu() === "software" ? "?holz=nah" : "";
            await platz.server.zeige(page, 180000, "index.html" + holz, "networkidle0");
            await warteAufWelt(page, 180000);
            await page.evaluate(() =>
                window.__weltStehtNach(() => {
                    try {
                        r._gameLoopTick(performance.now());
                    } catch {}
                })
            );
            if (BILD) await page.evaluate(require("./lib/ausgabe-aufnahme.cjs").AUSGABE_INSTALL + WASSER_INSTALL);
            // der Stempel des Wartenden muss die Seite erreichen (welt-boot `pulsSeite`): ohne ihn nennte die Akte keinen Täter
            if ((await page.evaluate(() => typeof window.__probeWartet)) !== "function")
                z.fehler.push("die Seite trägt kein __probeWartet — die Akte nennte den Wartenden nicht");
            const o = await page.evaluate(proben, phasen);
            // ein Defekt am Glied ist angewandt, wenn seine Basis in dieser Welt lief (die Marke der Seite)
            const lief = await page.evaluate(() => window.__defektLief || {});
            for (const q of (z.patch || []).filter(amGlied)) if (lief[q.glied]) z.angewandt.add(patchZiel(q).slice(0, 2).join("|"));
            await kontext.close();
            platz.z = null;
            for (const zeile of z.patch || []) {
                const [d, g] = patchZiel(zeile);
                if (!z.angewandt.has(d + "|" + g)) z.fehler.push(`nie angewandt: ${d} („${g.slice(0, 60)}…")`);
            }
            return { o, pf: z.fehler.slice() };
        };
        // die Welten im Pool: höchstens PARALLEL zugleich, die Ergebnisse in der Reihenfolge der Aufträge
        const pool = async (auftraege) => {
            const erg = new Array(auftraege.length);
            let naechster = 0;
            const arbeiter = async (k) => {
                // der Platz k: EIN Server, der den Patch der Welt liefert, die gerade auf ihm fährt
                const platz = { z: null };
                const server = machServer(platz);
                platz.server = await server.lausche(PORT_BASIS ? PORT_BASIS + k : 0);
                try {
                    while (naechster < auftraege.length) {
                        const i = naechster++;
                        erg[i] = await auftraege[i](platz);
                    }
                } finally {
                    server.close();
                }
            };
            await Promise.all(Array.from({ length: Math.min(PARALLEL, auftraege.length) }, (_, k) => arbeiter(k)));
            return erg;
        };
        if (SELBST) {
            // DER WARTENDE BEIM NAMEN (los-huelle): eine Probe, die nie zurückkehrt — die Akte nennt sie im Urteil, auch wenn nach
            // ihrem Stempel noch GL-Stempel kamen; ohne Stempel sagt sie es
            const fall = (stempel) => akteUrteil({ puls: { an: 0 }, luecke: 500, stapel: null, cpu: { renderer: 0, gpu: 0 }, stempel });
            const mit = fall([`11:00:00.000 ${PROBE_WARTET} W7 zweiter Akt 7/18`, "11:00:01.000 gl.getError (synchron #4)"]);
            const ohne = fall(["11:00:01.000 gl.getError (synchron #4)"]);
            const okW = /^AWAIT .* · die Probe W7 zweiter Akt 7\/18$/.test(mit) && / · keine Probe stempelte$/.test(ohne);
            console.log(`  ${okW ? "✅" : "❌"} Selbsttest „der Wartende beim Namen": die Akte nennt die Probe, die nie zurückkehrt — ${mit}`);
            if (!okW) rot++;
            // je Täter: die Phase seiner Welt (sie fährt nur, was ihr Selbsttest rot machen soll — der Hauptlauf fährt alle),
            // dann die Proben, die er rot macht
            selbst = Object.keys(DEFEKTE)
                .filter((k) => !NUR.length || NUR.includes(k))
                .map((inj) => ({ inj, soll: DEFEKTE[inj][0].slice(1), phasen: DEFEKTE[inj][0].slice(0, 1) }));
        }
        // der Hauptlauf zuerst (die längsten Welten), dann die Selbsttests — alle im Pool; der Hauptlauf in zwei Welten: das
        // Start-Dorf wächst in der Phase start, in der anderen lässt W9 Waise es wachsen
        const haupt = (
            BILD
                ? [["grund", "bild", "start"]]
                : PHASEN.length
                  ? [PHASEN]
                  : [
                        ["haus", "start", "fremd"],
                        ["lichtung", "bau", "w4", "w4b", "w6", "grund"],
                    ]
        ).map((ph) => (platz) => lauf(null, ph, platz));
        const auftraege = [...haupt, ...selbst.map((s) => (platz) => lauf(s.inj, s.phasen, platz))];
        const meine = auftraege.map((_, i) => i).filter(imTeil);
        const erg = new Array(auftraege.length);
        (await pool(meine.map((i) => auftraege[i]))).forEach((e, j) => (erg[meine[j]] = e));
        welten = meine.length;
        const selbstErg = erg.slice(haupt.length);
        if (selbst.length) {
            for (let i = 0; i < selbst.length; i++) {
                if (!selbstErg[i]) continue; // die Welt eines anderen Teils
                const { inj, soll } = selbst[i];
                const { o, pf } = selbstErg[i];
                const f = urteil(o);
                const trifft = (x) => f.find((y) => x.split("|").some((a) => y.startsWith(a)));
                const fehlt = soll.filter((x) => !trifft(x));
                const ok = pf.length === 0 && fehlt.length === 0;
                const beleg = soll
                    .map((x) => trifft(x) || `${x}: grün (blind! ${f.join(" | ") || "kein Urteil"})`)
                    .join(" | ");
                console.log(
                    `  ${ok ? "✅" : "❌"} Selbsttest „${inj}" macht ${soll.join(" + ")} rot — ${pf.length ? pf.join("; ") : beleg}`
                );
                if (!ok) rot++;
            }
        }
        for (const hl of erg.slice(0, haupt.length).filter(Boolean)) {
            const { o } = hl;
            if (o.w9) {
                fs.mkdirSync(path.join(ROOT, "artifacts/haus-welt"), { recursive: true });
                // je Bild eine Datei (artifacts/haus-welt/<name>.png), das JSON trägt den Namen
                const bild = (x, name) => {
                    for (const [v, png] of [].concat(x.png || []).entries())
                        pngDatei(path.join(ROOT, `artifacts/haus-welt/${name}-${v}.png`), png);
                    x.png = name;
                };
                o.w9.haeuser.forEach((h, i) => {
                    if (h.png) bild(h, `grund-${i}-aussen`);
                    (h.koerper || []).forEach((b, j) => bild(b, `grund-${i}-${j}-${b.art}`));
                    if (h.third) bild(h.third, `grund-${i}-third`);
                });
                for (const w of o.w9.wasser || []) for (const z of w.blicke) bild(z, `wasser-${w.ort}-${z.sicht}`);
            }
            console.log("  " + zeile(o));
            const f = urteil(o);
            for (const x of f) console.log("  ❌ " + x);
            rot += f.length;
            if (process.env.HAUS_WELT_JSON) jsonSchreiben(process.env.HAUS_WELT_JSON, o);
        }
    } finally {
        await browser.close();
    }
    console.log(
        `  ${welten} Welten${TEIL ? ` (Teil ${TEIL.k}/${TEIL.n})` : ""}, ${PARALLEL} zugleich, ${Math.round((Date.now() - t0) / 1000)} s`
    );
    console.log(rot ? `❌ gate:haus-welt ROT (${rot})` : "✅ gate:haus-welt grün");
    process.exit(rot ? 1 : 0);
});
