// werkbank.cjs — DIE WERKBANK der Look-Arbeit: EINE Welt bleibt offen, Fragen gehen per Befehl hinein, eine Methode aus
// dem Arbeitsbaum wird in die laufende Seite getauscht, das Bild ist in Sekunden da.
//
//   node scripts/werkbank.cjs start [--port 4490] [--holz voll|nah|kienspan] [--ort <id>]  Welt + Steuer-Server (bleibt offen)
//   node scripts/werkbank.cjs umstellen <x> <z>            Spieler setzen, einschwingen
//   node scripts/werkbank.cjs umstellen --ort <id> [--pose p] [--sicht ego|third] an einen MESSORT (spec/profiband/haushalt.json
//                                                           `messorte`): Spieler, Blick, Dorf-Zug, Ort-Takt und Sicht; buehne betritt ihre Welt;
//                                                           mit `anlauf` schwingt der Ort dort ein (Gründung, Stadt), `dach` stellt aufs Dach
//   node scripts/werkbank.cjs bild <px> <py> <pz> <lx> <ly> <lz> [--datei f.png] [--w 640 --h 360] [--ziel name] [--wahl N]
//                                      [--uhr 0..1] [--wetter rainy] [--saison winter] Bühne + echter Frame (Ausgabe-Pfad)
//                                      [--klasse <regex>] [--spieler] [--abstand [--kanten 30,60]] [--ist <id>[:L<n>|:wirkung]] [--fov v]
//                                      [--regler voll|frei] das Bild des Auges zeigt die VOLLE Welt (Regler bei 1, Laub-Dichte 1);
//                                      `frei` den Stand des Geräts (die Klassen-Messung `--klasse`/`--ort`/`--ist` bleibt `frei`)
//                                      [--zeit Δt] [--bewegung KeyW[:m]] | bild --selbsttest  DIE SICHTBARE BÖE (vegetation.K2): Luma-Varianz 0–15 m am Kamm
//                                                           und im Tal der Böe über dem Rausch-Boden bei Wind 0
//                                                           DIE KLASSEN IM BILD (spec/abnahme/soll-tafel.json): Teilung, Rauschen und Maße je Klasse;
//                                                           `--ist` schreibt in die Tafel, `--arm <m>` die Kamera <m> vor die Fläche des Ego-Blicks
//   node scripts/werkbank.cjs methode <name> [--terrain] [--quelle datei]  Methode aus dem Stamm live tauschen
//                                                           (`--quelle` ein anderer Stand; --terrain das Chunk-Material neu)
//   node scripts/werkbank.cjs tausch <datei|kern>         DER HEISSE TAUSCH: das Gesetzbuch neu in der offenen Seite (Stamm `kernTausch`),
//                                                           die Welt leitet seine Erzeugnisse neu ab, bis sie steht; Exit 1 beim Bruch;
//                                                           ein Buch ohne Tausch in der Sitzung (`neuLaden`) lädt die Seite laut neu
//   node scripts/werkbank.cjs folge [--takt 60] [--einmal] [--lebt] [--von origin/<zweig>] [--tafel <pm-baum> --geraet radeon|gtx] | --selbsttest  DIE OFFENE WELT FOLGT DEM MAIN
//                                                           (oder dem Zweig eines anderen Geräts, `--von`): holt den Stand im Takt,
//                                                           führt ihn in den Baum (hält beim Konflikt, der Baum bleibt ganz), tauscht die
//                                                           Bücher der Landung heiß, lädt bei einer Stamm-Datei neu; ein neuer Bruch, ein Wurf
//                                                           des Loops oder ein Sprung der Arbeit am Schirm (Zeichen-Aufrufe, Dreiecke je Bild;
//                                                           die Bildzeit nur mit ihr oder über dem Doppelten) steht ROT beim Namen der Landung
//   node scripts/werkbank.cjs eval '<js>'                  Funktionsrumpf in der Seite (r = Welt, T = THREE) — ein AKT der Tür (er schreibt)
//   node scripts/werkbank.cjs lies '<js>'                  derselbe Rumpf, der nur LIEST: neben jedem Akt, nie in der Reihe
//   node scripts/werkbank.cjs albedo --tafel [--datei f.json] [--ordner d]  DIE WELT-SEITE DER ALBEDO-TAFEL (je Klasse ihr Exemplar,
//                                                           jede Stufe zu jeder Uhr der Tafel; die Zählung je Mesh-Klasse fiel mit material-k3-stufen)
//                                                           (spec/farbe/albedo-tafel.json, Eichung 0,180; Nachzug diag-albedo-tafel.cjs --nachziehen)
//   node scripts/werkbank.cjs licht [--uhr u] [--ist <id>]  DIE LICHT-BILANZ (18-%-Karte, je Licht, unter der Bühne zur Uhr u —
//                                                           ohne Uhr Mittag; `--ist` in die Soll-Tafel, K5 urteilt sie mit dem Soll ihrer Uhr)
//   node scripts/werkbank.cjs licht --tag [--kurz] [--orte genesis,wiese,wiese:third] [--eigen] [--ordner d] [--datei f.json]
//                                                           DIE TAG-ACHSE (licht.K1): je Ort und Sicht die Uhr-Kurve aus dem Ausgabe-Pfad,
//                                                           je Ort EINE Zeile `TAG <ort> ROT|GRUEN:` mit den sechs Zahlen des Solls
//                                                           (gate:tag-achse:echt die Wand der Karte, gate:tag-achse:bahn die ganze Bahn)
//   node scripts/werkbank.cjs licht --luft [--ort genesis] [--eigen] [--wetter stormy [--zug]] | --selbsttest  DIE LUFT IM BILD
//                                                           (Koschmieder je Kanal, Farbton, Sonnenseite, fernes Weiß; Rand und Kante an
//                                                           Hügel und Gipfel; im Wetter die Sicht, mit --zug klar → Wort → klar je Sekunde)
//   node scripts/werkbank.cjs licht --tafeln [--eigen] [--verzoegert n] | --selbsttest  DIE TAFELN DER ATMOSPHÄRE SIND GEZEICHNET
//                                                           (Ist je Tafel, die verzögerte Pipeline von Ψ_ms, die Mutante: gate:tafel-ganz:echt)
//   node scripts/werkbank.cjs licht --laub [eiche,birke] [--ordner d] [--karte --uhr u,u] | --selbsttest  DAS LAUB IM GEGENLICHT
//   node scripts/werkbank.cjs licht --kontakt [--zuwachs] [--uhr 0.5,0.3] [--bilder d] | --selbsttest  DER KONTAKT-SCHATTEN (schatten.K1)
//   node scripts/werkbank.cjs licht --nacht [stadt-voll:third,dorf:third,wiese:third] [--bilder d] [--datei f] | --selbsttest
//                                                           DIE NACHT-LICHTER (erleben.bild.nacht): Bodenfleck je Quelle in 50 m, Kelvin
//   node scripts/werkbank.cjs licht --naesse [wiese,wiese:third,dorf] [--bilder d] [--datei f] | --selbsttest  DIE NÄSSE (wetter.K2)
//   node scripts/werkbank.cjs zaehlen [px py pz lx ly lz] [--alle]  DER DRAW-ZÄHLER je Pass (scripts/lib/draw-zaehler.cjs)
//   node scripts/werkbank.cjs puffer [--top n]             DIE PUFFER-LINSE: jeder Geometrie-Puffer beim Halter nach GC
//   node scripts/werkbank.cjs puffer --gang [min]          DER GANG (profiband K5): Heap ≤ 5 MB/min, VRAM ≤ 2 MB zurück
//   node scripts/werkbank.cjs fluss                        DIE FLUSS-LINSE des Foundry-Kanals (scripts/lib/fluss-linse.cjs)
//   node scripts/werkbank.cjs diaet [frames] [--modus ruhe|drehen|gehen] [--tiere halten|frei] | diaet --selbsttest
//                                                           DIE DIÄT-LINSE: Arbeit der Observer-Diät und Bundles je Frame (scripts/lib/diaet-linse.cjs)
//   node scripts/werkbank.cjs takt [sek] [--ein s] [--wandern bahn|fahrt|aus] [--json datei] | takt --auswerten <x.roh.json>
//                                                           DIE TAKT-SPITZE je Methode beim Gehen oder Fahren (scripts/lib/haenger-linse.cjs)
//   node scripts/werkbank.cjs stand [n] [--ein s] [--ruhe max-s] [--regler voll|frei] [--tiere frei|halten] [--sim s]
//                                                           DIE STAND-LINSE: die Fege-Takte im Stand, Folge B A A B (scripts/lib/stand-linse.cjs)
//   node scripts/werkbank.cjs sicht [--ruhe n] [--sonne n] [--drehen n] [--dreh-grad g] [--gehen n] [--tag laeuft|steht]
//                                                           [--ein s] [--regler voll] DIE SICHT-LINSE je Frame im echten Loop (scripts/lib/sicht-linse.cjs)
//   node scripts/werkbank.cjs lauf [sek] [--ein s] [--regler frei|voll] [--tiere halten|frei|n] [--wetter w] [--ruhe max-s] [--wandern bahn|kreis] [--luecke s]
//                                                           | lauf --selbsttest — DER ECHTE LAUF: Frame- und GPU-Zeit, Befehle, Dreiecke und VRAM je Frame und Pass;
//                                                           `kreis` geht eine Runde in [sek] Spiel-s und zählt die Tiere im Bild (`KREIS`, tiere.K5)
//   node scripts/werkbank.cjs lauf --buehne herde [--art wolf] [--kontakt] [--ordner d] DIE BÜHNE DER HERDE (Probe herde-bild): Kamera H
//                                                           40 m quer, stehen → äsen → ziehen → flucht, S1–S5; `--kontakt` der Bogen 4 × 3
//   node scripts/werkbank.cjs latenz [--proben 50] [--sicht ego,third] [--verb gehen,wechsel,springen,einsteigen,hieb] [--json datei] | --selbsttest | --verzugprobe
//                                                           DIE LATENZ (leib.K1): Taste → erstes Bild mit bewegtem Leib, je Sicht × Verb, ROT über 50 ms
//   node scripts/werkbank.cjs bedienung [--runden 3]       DIE BEDIENUNG (spielgang.K3): HUD-Deckung im Bild des Spielers, INP über HUD und Menü
//   node scripts/werkbank.cjs bedienung --staffel 2        K3#2: jeder sichtbare Text von HUD und Menü ≥ 16 px und in seinem Kasten,
//                                                           die Belegung frei (der Knopf „vor“, KeyO durch den Reload, der Leib
//                                                           ≥ 0,1 m; `taeter` · `blind`) — der Kasten hält ab 800 px, headless 640 x 360
//                                                           nicht (das Ich): dort `--echt`
//   node scripts/werkbank.cjs haenger [sek] [--ein s] [--regler voll|frei] [--tiere frei|halten] [--wandern bahn|sprung]
//                                                           [--schwelle ms] [--probe] [--json datei] | haenger --auswerten <x.roh.json>
//                                                           DIE HÄNGER-LINSE: jeder Frame über der Schwelle mit Ursache (scripts/lib/haenger-linse.cjs)
//   node scripts/werkbank.cjs schirm [--datei f.png]         DER SCHIRM: das präsentierte Canvas nach 1 s echtem Loop
//   node scripts/werkbank.cjs fenster <w> <h>               Viewport wechseln wie ein Spieler (resize-Ereignis); `takte` > 0 nur nach einem Wechsel des Schirms
//   node scripts/werkbank.cjs stufen [--ort dorf] [--eigen]  DIE STUFEN AM SCHIRM: das Bild in 1080 Zeilen trägt die Stufen der Welt,
//                                                           die ab dem Boot in 1080 Zeilen lebte (`start --fenster 1920x1080`); der Täter daneben
//   node scripts/werkbank.cjs gpu-bank [n] [--runden r]      DIE GPU-BANK: GPU-Zeit je Frame, n Frames ohne rAF
//   node scripts/werkbank.cjs zerlegen [--runden r] [--n frames] [--nur a,b] [--json datei] [--bilder [ordner]]
//                                                           [--selbsttest [--last iter]] DIE GPU-ZERLEGUNG je Verbraucher, ABBA (scripts/lib/zerlege-linse.cjs)
//   node scripts/werkbank.cjs ziele [--n frames] [--json datei]
//                                                           DER ZIEL-ZENSUS: jede GPU-Textur mit Erzeuger, Schreibern, Lesern (scripts/lib/ziel-zensus.cjs)
//   node scripts/werkbank.cjs shader [--nur <regex>] [--top n] [--ordner d]
//                                                           [--stoff boden [--gegen alt.wgsl] [--datei neu.wgsl]] | shader --selbsttest
//                                                           DIE SHADER-KOSTEN je gezeichnetem Programm (scripts/lib/shader-kosten.cjs)
//   node scripts/werkbank.cjs band [--ort <id>] [--datei f.json] [--proben n] [--cap sek]
//                                                           DIE BAND-LINSE gegen Haushalt und Ratsche des Orts (spec/profiband/, scripts/lib/band-urteil.cjs)
//   node scripts/werkbank.cjs weg [--datei f.json] [--ratsche r.json]   DER WEG DES SPEICHERS: Heap nach GC je Pose der Ratsche, Urteil H8 (scripts/lib/speicher-proben.cjs)
//   node scripts/werkbank.cjs runde [--datei f.json] [--nur a|b|reise]   DIE RUNDE DES SPEICHERS: dieselbe Runde zweimal (reise: je Runde zwei ferne Orte), Zensus an der Start-Pose
//   node scripts/werkbank.cjs ratsche [--ort <id>] <band-*.json | messfolge-*.json …> [--nur vram] [--neu]
//                                                           DIE RATSCHE aus ≥ 4 Läufen eines Orts × Geräts × Sicht; `--neu` der Re-Mint (nur Node)
//   node scripts/werkbank.cjs gpu-fehler                     DIE GPU-FEHLER-LINSE nach `start --gpu-fehler` (scripts/lib/gpu-fehler.cjs)
//   node scripts/werkbank.cjs abdruck [--datei f.json] [--orte genesis,wiese,dorf] [--takte 240]  DER ABDRUCK DER WELT (headless, ohne
//                                                           laufende Werkbank; scripts/lib/abdruck.cjs): je Ort und benanntem Ding ein Inhalt-Hash
//   node scripts/werkbank.cjs abdruck --gegen <datei|sha> [--mit f.json]  nennt je Domäne die Dinge, die anders sind (Exit 0)
//   node scripts/werkbank.cjs abdruck --a-gegen-a | --selbsttest  DIE LINSE „derselbe Kopf zweimal = 0 anders" (Exit 1 beim Namen)
//   node scripts/werkbank.cjs studio <name> reihe [--nach "<code>"] [--sichten "a=x,y,z>x,y,z;b=…"] [--fov f] [--neben r.jpg[,r2.jpg]]
//                                                           [--mass "<code>"]  DER STUDIO-GRIFF (`studioBefehl`): die leichte Seite worlds/<name> dieses Baums
//                                                           als SLAVE der Hauptwerkbank (ein Reiter in der Werkstatt ihrer Welt, `studioHalter`); jede Änderung
//                                                           einer gelesenen Datei fährt von selbst EINEN Zug: laden → LAST → --nach → Sichten → --mass → Bogen
//                                                           Vorher · Nachher · Referenz auf artifacts/werkbank/studio-<tür>.jpg
//   node scripts/werkbank.cjs studio <name> sieh [--seit <zug>]   wartet ≤ 60 s auf den Zug nach dem letzten Speichern: Zeilen + Bild
//   node scripts/werkbank.cjs studio <name> [eval|lesen "<code>" | bild [--neben r] [--datei f.png] [--kamera x,y,z --ziel x,y,z [--fov f]]
//                                                           [--sicht <Knopf>] | tausch | ende] [--wort a,b] [--werk '<json>'|null] [--query q]
//                                                           [--tuer 4470] [--meister <tür der Hauptwerkbank>, sonst git config werkbank.welt]
//   node scripts/werkbank.cjs studio                        je Slave des Geräts (Türen 4470–4479) eine Zeile: Studio · Baum · Zug · Alter · Fehler
//   node scripts/werkbank.cjs kopf <kern>                    DER VERTRAGS-AKT EINES KERNS in EINEM Griff (`kopfBefehl`): prägt die Goldens seines Vertrags
//                                                           (diag-<kern>-contract, MINT_FORCE) und den Umschlag (mint-asset-goldens, MINT_NUR_DATEN) neu und
//                                                           nennt in EINER Zeile die Fälle, die gegen HEAD anders sind — das Signal ist diese Zeile, nicht das Rot
//   node scripts/werkbank.cjs blick [--gier <rad>] [--nick <rad>] [--datei f.jpg] | blick --selbsttest
//                                                           DER BLICK DES SPIELERS (`blickBefehl`): der Frame der ersten Person nach dem letzten
//                                                           Pass, mit Pose, Alter und `_weltOffen()` — verweigert, solange die Welt baut
//   node scripts/werkbank.cjs reload | status | stop
//
// DIE MESS-SERIE: jeder `start` fährt ein eigenes Browser-Profil (ERST-Boot), jedes `reload` einen ZWEIT-Boot; `--serie <name>`
// hält das Profil unter artifacts/werkbank/profil-<name>. `start --echt [--seite <url>]` fährt die ECHTE GPU im Fenster gegen den
// save-server (`npm start`, :4312), ohne `--echt` headless an der Weiche des Start-Rezepts (`[linse-gpu]` nennt den Adapter);
// Zeit-Urteile (band, gpu-bank) zählen nur mit `--echt` unter dem GPU-Schloss. `bild` nimmt py/ly mit `+` über dem Boden.
"use strict";
require("./lib/kein-fenster.cjs"); // KEIN FENSTER: kein Kind dieses Werkzeugs öffnet eine Konsole (Schöpfer 4.12.: „du basht 100 fenster“)
const { fehlerText, statikServer, startePuppeteer, browserUebernehmen, browserAbgeben, werkbankRuf, attrappeAn, selbsttestTuer, werkbankTor, seitenAbbruch, ROOT: root, selbsttestEnde, sleep, hauptLauf, argOpt: opt, pngDatei, WARTEN_SEITE, ausDatei, path, fs, stammLib, jsonLesen, jsonSchreiben, ortZug, halteBis } = require("./lib/welt-boot.cjs");
const http = require("http");
const AA = require("./lib/ausgabe-aufnahme.cjs");
const { AUSGABE_INSTALL, wetterUrteil, buehneSelbsttest, nahFolgtSelbsttest, schussSelbsttest } = AA;
const LL = require("./lib/licht-linsen.cjs");
// die Fälle eines Selbsttests [ist, soll] (soll: Wert oder Muster), die nicht treffen — Nässe und Laub-Licht
const istSoll = (f) => f.filter(([ist, soll]) => (soll instanceof RegExp ? !soll.test(ist) : ist !== soll));
const { ZAEHLER_INSTALL, FALTE_INSTALL, gangLauf, heapStichprobe } = require("./lib/draw-zaehler.cjs");
const { FLUSS_INSTALL } = require("./lib/fluss-linse.cjs");
const SICHT = require("./lib/sicht-linse.cjs");
const DIAET = require("./lib/diaet-linse.cjs");
const STAND = require("./lib/stand-linse.cjs");
const SP = require("./lib/schirm-proben.cjs"); // die Stufen am Schirm (`stufen`)
const { GPU_FEHLER_INSTALL, GPU_FEHLER_OBJEKT } = require("./lib/gpu-fehler.cjs");
const BAND = require("./lib/band-urteil.cjs");
const ZL = require("./lib/zerlege-linse.cjs");
const SK = require("./lib/shader-kosten.cjs");
const AT = require("./lib/albedo-tafel.cjs");
// DIE WIESE des Messorts: die EINE Messung und ihr Urteil, in die Seite getragen beim Umstellen
const { WIESE_INSTALL, BELEG_INSTALL } = require("./lib/welt-orte.cjs");
// DER VRAM-ABGRIFF (jede GPU-Allokation beim Namen, dazu der Grund des Ziel-Zensus) — EINE Quelle für Werkbank und Gates.
const { vramAbgriff } = require("./lib/vram-abgriff.cjs");
const ZZ = require("./lib/ziel-zensus.cjs");
const HL = require("./lib/haenger-linse.cjs");
const WW = require("./lib/wirt-wache.cjs");

// DIE MESSUNG IN DIE SOLL-TAFEL (`bild --klasse … --ist <id>[:L<n>|:wirkung]`, `licht --ist <id>`): das Werkzeug
// schreibt, was es gemessen hat, in die EINE Tafel (spec/abnahme/soll-tafel.json, wie `--nachziehen` die Albedo-Tafel) — Ist
// und Täter rechnet die Linse daraus (abnahme-urteil `sollTafelUrteil`); von Hand steht dort keine Zahl.
const SOLL_TAFEL = path.join(root, "spec", "abnahme", "soll-tafel.json");
// der Ordner einer Datei, die das Werkzeug schreibt
const ordnerFuer = (datei) => fs.mkdirSync(path.dirname(datei), { recursive: true });
const jsonAb = (datei, o) => (ordnerFuer(datei), jsonSchreiben(datei, o));
// die Ablage der Werkbank (artifacts/werkbank); `zeitAblage`: die gewählte Datei, sonst <name>-<Zeit>.<endung> in der Ablage
const ablage = (...teile) => path.join(root, "artifacts", "werkbank", ...teile);
const zeitAblage = (wahl, name, endung) => path.resolve(wahl || ablage(`${name}-${Date.now()}.${endung}`));
// DER ORT DER BILDER DER TAFEL (abnahme-urteil `bildPfadFehler`): je Ziel `--ist <id>[:teil]` EIN Name unter
// artifacts/soll-tafel/ (gitignored, lokal) — Bild, Maske und Begleit-JSON nebeneinander
const sollAblage = (ziel, endung) => {
    const d = path.join(root, "artifacts", "soll-tafel");
    fs.mkdirSync(d, { recursive: true });
    return path.join(d, String(ziel).replace(/:/g, "-") + endung);
};
// der Stand des Arbeitsbaums für jedes Begleit-JSON: `gitStand` und der Code-Abdruck jeder Quelle (abnahme-urteil)
const AU = require("./lib/abnahme-urteil.cjs");
const { luma709 } = AU;
const { stammVersion, pruefsumme, kernStand, sollQuelle, gitStand } = AU.standLeser(root);
// DER EINE SCHUSS (W1-n1, abnahme-urteil `schussVon`): das erste Ziel von „a,b:L1,…" trägt den Schuss mit dem Abdruck der
// Quellen ALLER Ziele, jedes weitere NENNT es; geschrieben wird einmal, nach der Prüfung jeder Zeile
function sollIstSchreiben(ziele, messung) {
    const text = ausDatei(SOLL_TAFEL);
    const t = JSON.parse(text);
    const liste = String(ziele).split(",").filter(Boolean);
    const orte = liste.map((ziel) => [t.klassen.find((x) => x.id === ziel.split(":")[0]), ziel.split(":")[1], ziel]);
    for (const [k, teil, ziel] of orte)
        if (!k || (teil && teil !== "wirkung" && !/^L\d$/.test(teil)))
            throw new Error(`--ist ${ziel}: keine Klasse der Soll-Tafel oder Teil unbekannt (L<n> je Stufe, wirkung)`);
    // DER STAND (abnahme-urteil `messStand`): die Version des Stamms und die Prüfsumme jeder Quelle der Klasse, wie sie
    // beim Messen auf der Platte standen — ändert sich eine, ist das Ist veraltet
    messung.stand = Object.assign({}, messung.stand, { version: messung.stand.version || stammVersion() });
    messung.quellen = Object.fromEntries([...new Set(orte.flatMap(([k]) => k.quellen || []))].map((d) => [d, pruefsumme(d)]));
    orte.forEach(([k, teil], i) => {
        const s = i ? liste[0] : messung;
        if (teil === "wirkung") (k.wirkung = k.wirkung || {}).messung = s;
        // je Stufe ein Schuss (`milchweiss`: die Tore des Schusses in der Stufe L<n>)
        else if (teil) (k.mass.messung = Object(k.mass.messung) === k.mass.messung ? k.mass.messung : {})[teil] = s;
        else k.mass.messung = s;
    });
    // DER SCHREIBER PRÜFT (abnahme-urteil `sollIstAbweisung`): in die Tafel fällt nur, was die Linse liest — ein Schuss,
    // in dem die Klasse nicht zeichnete (der L1-Schuss 14 s nach dem Umstellen: Membran und Nebel ohne Tor), bricht laut
    const ab = AU.sollIstAbweisung(JSON.parse(text), t, sollQuelle());
    if (ab.length)
        throw new Error(`--ist ${ziele}: die Linse liest die Messung nicht — ${ab.join(" · ")} — die Tafel bleibt, wie sie war`);
    fs.writeFileSync(SOLL_TAFEL, tafelText(t) + "\n");
    return `${liste.join(", ")} → spec/abnahme/soll-tafel.json`;
}
// DIE TAFEL IN IHRER FORM (F1 + L2, Wachstums-Wand): eine Zahlen-Reihe steht auf EINER Zeile, und jede Teil-Klasse einer Messung
// (`klassen` unter einem `werkzeug`) steht auf EINER Zeile — eine Neumessung ersetzt ihre Zeilen, ein neues Maß-Feld wächst die
// Tafel nie
function tafelText(v, ein = "") {
    if (Array.isArray(v) && v.every((x) => x === null || typeof x !== "object")) return `[${v.map((x) => JSON.stringify(x)).join(", ")}]`;
    if (!v || typeof v !== "object") return JSON.stringify(v);
    const innen = ein + "    ";
    const jeZeile = (k) => k === "klassen" && v.werkzeug && v[k] && typeof v[k] === "object" && !Array.isArray(v[k]);
    const wert = (k) =>
        jeZeile(k) && Object.keys(v[k]).length
            ? "{\n" +
              Object.keys(v[k]).map((n) => `${innen}    ${JSON.stringify(n)}: ${JSON.stringify(v[k][n])}`).join(",\n") +
              "\n" +
              innen +
              "}"
            : tafelText(v[k], innen);
    const teile = Array.isArray(v)
        ? v.map((x) => innen + tafelText(x, innen))
        : Object.keys(v).map((k) => `${innen}${JSON.stringify(k)}: ${wert(k)}`);
    if (!teile.length) return Array.isArray(v) ? "[]" : "{}";
    return (Array.isArray(v) ? "[\n" : "{\n") + teile.join(",\n") + "\n" + ein + (Array.isArray(v) ? "]" : "}");
}
const argv = process.argv.slice(2);
const hat = (k) => argv.includes("--" + k);
const SELBST = hat("selbsttest"); // `<befehl> --selbsttest`: das Urteil ohne Welt
const PORT = Number(opt("--port", process.env.WERKBANK_PORT || 4490));
const SEITEN_PORT = PORT - 1;
// Das Holz-Profil der Welt: ohne Wahl erkennt sie swiftshader und fährt „kienspan" (ohne Schatten,
// kleiner Ring) — Kosten-Fragen für das Schöpfer-Holz stellen `--holz voll`.
const HOLZ = opt("--holz", process.env.WERKBANK_HOLZ || "");
const ECHT = hat("echt");
// DIE GPU-FEHLER-LINSE nur auf Zuruf (`start --gpu-fehler`): sie hüllt jeden Draw in eine JS-Probe — eine Zeit-Messung
// (lauf, gpu-bank, band) liefe sonst mit ihrer Last.
const GPU_FEHLER = hat("gpu-fehler");
// DER MESSORT VOR DEM BOOT (`start --ort <id>`): ein Ort ohne Dorf-Zug (`dorfZug: false` im Haushalt) sperrt den Auto-Zug ab
// dem ersten Skript der Seite — sonst käme ein im Boot losgegangener Auftrag danach an, und jeder Boot mäße eine andere Szene.
// `umstellen --ort` stellt den Ort, wie er im Haushalt steht — der Dorf-Ort schaltet den Zug dort wieder an.
const START_ORT = argv[0] === "start" ? opt("--ort", null) : null;
// DAS FENSTER DER SITZUNG (`start --fenster <B>x<H>`, w28-probe-schirm): die Welt lebt ab dem Boot in dieser Größe; ohne Wort 640 × 360
// DIE ÜBERGABE DER TÜR (`start --uebergabe --port P`, werk 7 5.12.): der neue Prozess übernimmt den LEBENDEN Browser der Werkbank an
// Port P und ihre Ports, statt Browser und Welt neu zu gebären — neuer Tür-Code lebt ohne Neu-Laden der Seite (unten `starte`)
const UEBERGABE = argv[0] === "start" && hat("uebergabe");
// DIE SEITE OHNE WELT (`start --ohne-welt`): die Tür über einer leeren Seite mit einem Zähler (`__seitenId`, `__ticks`) — der Beweis
// der Übergabe an einer Wegwerf-Tür, ohne eine zweite Welt zu laden (7,8 GB); jedes Laden geht dorthin, nie zu `index.html`
const OHNE_WELT = argv[0] === "start" && hat("ohne-welt");
const LEER_SEITE = "data:text/html,<title>werkbank-ohne-welt</title><script>window.__seitenId=Math.random().toString(36).slice(2);window.__ticks=0;window.r=null;window.THREE=null;setInterval(()=>window.__ticks++,100)</script>"; // prettier-ignore
const START_FENSTER = (() => {
    const m = /^(\d+)x(\d+)$/.exec(String(opt("--fenster", process.env.WERKBANK_FENSTER || "640x360")));
    if (!m) throw new Error("--fenster erwartet <Breite>x<Höhe>, z. B. 1920x1080");
    return { width: +m[1], height: +m[2], deviceScaleFactor: 1 };
})();
// DIE SEITE der echten Welt: `--seite` (oder WERKBANK_SEITE) hat EINE Bedeutung — die URL des save-servers
// (Ursprung, z. B. http://localhost:4312), nie eine Portnummer. Alles andere bricht laut ab, statt still eine
// falsche Adresse („5312/") zu bauen.
const ECHT_SEITE = (() => {
    const s = String(opt("--seite", process.env.WERKBANK_SEITE || "http://localhost:4312"));
    if (!/^https?:\/\/[^/\s]+\/?$/.test(s))
        throw new Error(`--seite/WERKBANK_SEITE erwartet die URL des save-servers (http://host:port), nicht „${s}"`);
    return s.replace(/\/$/, "");
})();
const SERIE = opt("--serie", process.env.WERKBANK_SERIE || "");
// DAS LANGSAME GERÄT AM SCHNELLEN (`start --drossel <n>`, w28-welt-steht): der Haupt-Faden der Seite läuft n-mal langsamer (CDP
// `Emulation.setCPUThrottlingRate`, die Sitzung bleibt angehängt, über jede Ladung) — die GTX 1050 mit dem i7-950 von 2009 an der
// Radeon nachgestellt: was die Welt beim „steht" noch nicht zeichnete, zeigt sich hier, nie erst auf dem fremden Läufer
const DROSSEL = +opt("--drossel", 0) || 0;
// … und sein GPU-Prozess (`start --pipeline-verzug <ms>`): die asynchronen Pipelines stehen in EINER Schlange, jede <ms> nach der
// vorigen — die GTX 1050 übersetzt kalt (leerer Treiber-Cache) in einer Schlange auf dem alten Kern, was nach dem Bild bestellt
// wird, steht hinten; die Drossel des Haupt-Fadens allein bremst den GPU-Prozess nie
const PIPELINE_VERZUG = +opt("--pipeline-verzug", 0) || 0;
// … und seine Platte (`start --abruf-verzug <ms> [--abruf-muster <regex>]`): jede Antwort eines Abrufs der Seite (mit Muster: nur,
// deren Adresse es trifft) kommt <ms> später — die kalte HDD der GTX 1050 (der zweite Start liest aus dem Cache des Systems)
const ABRUF_VERZUG = +opt("--abruf-verzug", 0) || 0;
const ABRUF_MUSTER = opt("--abruf-muster", "");

// ── Client ──────────────────────────────────────────────────────────────────────────────────────
const rufe = (weg, nutzlast) => werkbankRuf(PORT, weg, nutzlast);
const evalRuf = (code) => rufe("/eval", { code });
// EIN eval, das die Welt nur LIEST, aber die Tür halten muss (der Stand der Folge hält den Loop an und misst 45 Takte — kein Macher
// darf dazwischen): ein Akt der Art „liest“ (Koordinator 4.12.: er bricht das Fenster des Preises nicht)
const liestRuf = (code) => rufe("/eval", { code, art: "liest" });
// DER RUF NEBEN DEM HALTENDEN AKT (die Tür, koordinator 4.12. „keine warteschlangen“): was die Welt nur LIEST oder nur ihre Stimme
// setzt (Bruch-Buch, Streifen) — die Karte, die Stimme vor und nach dem Tausch, der Nerv, das Tafel-Lesen der Folge — geht über
// `/lesen` an der Reihe vorbei; nur tausch · probe · umstellen · reload · bild · eval halten die Tür. Eine Werkbank vor ihrem
// Neustart (ihr `/akt` trägt kein `laut`) kennt den Weg nicht — dann durch die Tür
let nebenWeg = null;
const nebenRuf = async (code) => {
    if (nebenWeg === null) nebenWeg = Array.isArray((await rufe("/akt").catch(() => ({}))).laut) ? "/lesen" : "/eval";
    return rufe(nebenWeg, nebenWeg === "/eval" ? { code, art: "liest" } : { code });
};
// DER LESE-RUF DER TAFEL (Koordinator 4.12.): Stand und Preis der Folge gehen NUR über `/lesen` — nie ein Akt der Tür, nie ein Bruch des
// Fensters; eine Werkbank ohne `/lesen` gibt keine Akte (der Grund steht), nie ein eval an seiner Stelle
const leseRuf = (code) => rufe("/lesen", { code });
// DER NAME EINES eval-TEXTS (w28-seiten-stille): `werkbank/eval/<Name>.js` — der Name des Rufers (`name`), sonst die erste benannte
// Funktion des Texts (die Probe der Punkte-Maschine: „return (async function startDorfInnen(o) {…})(r, T, …)"), sonst die Nummer des Rufs
let evalNummer = 0;
const evalName = (b) => {
    const n = (b && b.name) || (String((b && b.code) || "").match(/\bfunction\*?\s+([A-Za-z_$][\w$]*)/) || [])[1] || "ruf-" + ++evalNummer;
    return "werkbank/eval/" + String(n).replace(/[^\w$.-]/g, "_") + ".js";
};
const umstellen = (o) => rufe("/umstellen", o);
const ergebnis = (a) => a.ergebnis || { fehler: a.fehler || "kein Ergebnis" };
// DAS ENDE eines Befehls: die Antwort (ein Satz oder das JSON) und der Exit — 0 nur, wenn `gruen`; ein Fehler ist nie grün
const endeMit = (t, gruen) => (console.log(typeof t === "string" ? t : JSON.stringify(t, null, 1)), process.exit(gruen ? 0 : 1));
// DAS URTEIL AM ENDE EINES BEFEHLS: `fehler` als Zeichenkette ist sein Versagen, `zeit` das Urteil der Böe (`bild --zeit`, `zeit.rot`).
// Eine Ausgabe, die unter `zeit` anderes trägt, ist ROT beim Namen, und ihr Inhalt steht trotzdem da — bis 25.11. brach das Ende
// mit TypeError ab und verlor sie (`umstellen --ort ufer` nach 869 s, die Zeit des Orts unter `zeit`; sie heißt `ortZeit`)
const befehlUrteil = (o) =>
    o?.zeit != null && !Array.isArray(o.zeit.rot)
        ? { gruen: false, befund: "die Ausgabe trägt `zeit` ohne das Urteil der Böe (`zeit.rot`) — die Zeit eines Orts heißt `ortZeit`" }
        : { gruen: !!o && !(typeof o.fehler === "string" || o.zeit?.rot.length) };
// `--eigen`: die Welt als Kind von `start` am EINEN Tor (welt-boot `werkbankTor`, bereit am Ereignis), gestoppt am Ende
const eigeneWelt = async (zusatz, tor) => (hat("eigen") ? ((tor = werkbankTor(PORT, zusatz)), await tor.bereit, tor.stop) : null);
// `--datei`: das Ergebnis dorthin; das Ende eines Urteils `{ urteil, befunde }` unter seinem Namen
const dateiAb = (o) => opt("--datei") && jsonAb(path.resolve(opt("--datei")), o);
const urteilEnde = (name, u) => endeMit(`${name} ${u.urteil}${u.befunde.length ? ": " + u.befunde.join(" | ") : ""}`, u.urteil === "GRUEN");

// DIE SICHTBARE BÖE (vegetation.K2 Staffel 1, `bild --zeit Δt`): die zeitliche Luma-Varianz zweier Ausgabe-Bilder (Rec. 709 auf
// sRGB 0–255, `luma709`, Δt auseinander unter der Bild-Uhr der Bühne) auf den Pixeln der Maske `nah` (0–15 m), in der Seite `__boeVarianz`.
// Das Urteil: das Nah-Feld trägt ≥ 5 % des Bilds (NAH), am Kamm der Böe liegt die Varianz ≥ 2× über dem Rausch-Boden (die Paare
// bei Wind 0, nie unter 1 Stufe²; RAUSCH-BODEN), und der Kamm bewegt ≥ 2× so viel wie das Tal (LAUFZEIT) — die EINE wandernde Böe
// (WIND_BOE) erreicht den Ort zu ihrer Laufzeit; Flimmern oder ein eigener Sinus je Schicht hebt beide gleich. Je Zeitpunkt zwei
// Paare in Quadratur der Halm-Phase (uWindTime · 1,7 in `_windSwayOffset`, `viertel` = π/2 / 1,7 s): cos² + sin² hebt die Phase
// des Halms heraus, Kamm und Tal unterscheidet nur die Böe.
const BOE = { nahM: 15, viertel: Math.PI / 2 / 1.7 };
function boeVarianz(a, b, nah) {
    let s = 0,
        n = 0;
    for (let p = 0; p < nah.length; p++) if (nah[p]) (n += 1), (s += (luma709(b, p * 4) - luma709(a, p * 4)) ** 2);
    return n && s / n;
}
// `nah` zählt das Nah-Feld in 2,5 % des Bilds; `rot` nennt nah, ueber (Rausch-Boden) und lauf (Laufzeit) unter 2 beim Namen
const boeUrteil = ({ nahAnteil: n, kamm: K, tal: T }) => {
    const z = { nah: n * 40, ueber: K.v / Math.max(K.boden, 1), lauf: (K.v - K.boden) / Math.max(T.v - T.boden, 1e-3) };
    return Object.assign(z, { rot: Object.keys(z).filter((x) => z[x] < 2) });
};
// Der Selbsttest ohne Welt: die Varianz misst ΔY² nur im Nah-Feld; der Lauf an der Mess-Wiese und eine Böe über Flimmern sind GRÜN,
// Wind 0 (die Mutante), Flimmern allein, ein Sinus je Schicht ohne Böe (Kamm ≈ Tal) und ein Bild ohne Nah-Feld ROT beim Namen.
function boeSelbsttest() {
    const f = Math.abs(boeVarianz([10, 10, 10, 0, 9], [13, 13, 13, 0, 0], [1, 0]) - 9) > 1e-9 ? ["ΔY² im Nah-Feld"] : [];
    for (const [n, kv, tv, b, soll] of [[0.5, 3006, 843, 0, ""], [0.5, 1e-3, 0, 1e-3, "ueber,lauf"], [0.5, 30, 28, 20, "ueber,lauf"], [0.5, 90, 50, 40, ""], [0.5, 1470, 1427, 0, "lauf"], [0.01, 3006, 843, 0, "nah"]]) {
        const rot = boeUrteil({ nahAnteil: n, kamm: { v: kv, boden: b }, tal: { v: tv, boden: b } }).rot.join();
        if (rot !== soll) f.push(`${soll} ≠ ${rot}`);
    }
    // das Ende des Befehls liest `zeit` nur als Urteil der Böe — Täter: `umstellen` mit der Zeit des Orts unter `zeit` → ROT beim Namen
    for (const [n, o, gruen, befund] of [
        ["Böe grün", { zeit: { rot: [] } }, true, false],
        ["Böe rot", { zeit: { rot: ["lauf"] } }, false, false],
        ["Ort mit ortZeit", { ort: { id: "ufer" }, ortZeit: { uhr: 0.35, wetter: "sunny" } }, true, false],
        ["Täter: die Zeit des Orts unter zeit", { ort: { id: "ufer" }, zeit: { worte: ["setze uhrzeit 0.35"], uhr: 0.35 } }, false, true],
    ]) {
        const u = befehlUrteil(o);
        if (u.gruen !== gruen || !!u.befund !== befund) f.push(`Ende ${n}: ${JSON.stringify(u)}`);
    }
    return f;
}

// DER TIER-ZÄHLER (Seiten-Kontext): die Tiere streuen zwischen Boots stark und stören jede ABAB-Folge — je Messung steht
// ihre Zahl daneben, ein Weltzustand, kein
// Urteil: gesamt, im Sichtkegel des Hauptbilds (die Körper-Kugel des Spiels, `_kreaturAusserBlick` — dieselbe Frage wie Ruhe,
// Satz und `lauf --wandern kreis`; davon nah ≤ `ANALOG_NAH_M`), mit Schatten-Wurf je Kaskade (ein sichtbarer werfender Leib,
// dessen Körper-Kugel das Frustum der Kaskaden-Kamera trifft), die Arten (die Gattung) gesamt und im Sichtkegel.
function tierZahl() {
    const T = THREE;
    const st = r.state;
    const frustum = (kam) => kam && r._frustumVon(kam, true);
    const cam = st.camera;
    const csm = st.csmNode;
    const dl = st.directionalLight;
    const kf = (csm?.lights?.length ? csm.lights.map((l) => l?.shadow?.camera) : dl?.shadow ? [dl.shadow.camera] : []).map(frustum);
    const nahM = r._feldGrenzen(false).ein; // die Nah-Grenze des lebenden Schirms (bis 3.12. ANALOG_NAH_M, der Schirm des Solls)
    const aus = { gesamt: 0, sicht: 0, sichtNah: 0, schatten: {}, arten: {}, artenSicht: {} };
    kf.forEach((_, i) => (aus.schatten["k" + i] = 0));
    const sicht = frustum(cam), kugel = new T.Sphere();
    for (const c of st.creatures) {
        const u = c.userData, art = u.gattung || u.soul || "?";
        aus.gesamt++;
        aus.arten[art] = (aus.arten[art] || 0) + 1;
        if (!r._kreaturAusserBlick(c, sicht, 0)) {
            aus.sicht++;
            aus.artenSicht[art] = (aus.artenSicht[art] || 0) + 1;
            if (cam.position.distanceTo(c.position) <= nahM) aus.sichtNah++;
        }
        let wirft = false;
        c.traverseVisible((n) => (wirft = wirft || (n.isMesh && n.castShadow)));
        kugel.set(c.position, u._ruheKugelR).center.y += u._ruheKugelH;
        if (wirft) kf.forEach((f, i) => f?.intersectsSphere(kugel) && aus.schatten["k" + i]++);
    }
    return aus;
}

// DAS EINSCHWINGEN DER BAND-MESSUNG (Seiten-Kontext): der Spiel-Takt läuft mit der Bühne (Mittag · Sonne · Sommer),
// bis der Bau ruht — die Foundry-Schlange leer und kein Auftrag im Flug, kein Karten-Bake offen, kein Streu-Nachschub,
// keine aufgeschobene Streu-Region, kein Chunk im Bau, kein Dorf-Export unterwegs und keine wachsende Siedlung (der
// Messort dorf läuft mit dem Dorf-Zug; die EINE Liste `einschwingOffen`, band-urteil), und die Zahl der Chunks, der
// lebenden Instanzen und der
// ungebauten Bauten in der Mesh-Zone steht
// still — `ruhig` Takte am Stück. Ein Bau, der in Ruhe ungebaut bleibt (Bake-Lücke), steht im Ergebnis. Deckel `capMs`:
// dann `eingeschwungen: false`, und die Ratsche verweigert den Nachzug.
function bandEinschwingen(k) {
    return (async () => {
        const st = r.state;
        const RUHIG = k.ruhig || 30;
        // DIE VOLLE WELT: der Regler maß hier Takte mit 50 ms Pause (65 ms je Frame) und drosselte auf loadScale 0 —
        // je nach Vorgeschichte stand die Messung auf einer anderen Welt (Streu-Stufen, Laub-Radius). Die Decke geht hoch
        // (`perfTargetMs` 1000, wie `lauf --regler voll`), der PID wächst auf 1: das Band misst die volle Welt. Die
        // Werkbank setzt die Decke nach den Proben zurück.
        if (window.__bandDecke == null) window.__bandDecke = st.perfTargetMs;
        st.perfTargetMs = 1000;
        const t0 = performance.now();
        const dl = t0 + (k.capMs || 240000);
        let takte = 0,
            ruhig = 0,
            vor = null,
            o = {};
        const stand = () => {
            let instanzen = 0;
            if (st.archInstanceGroups)
                for (const g of st.archInstanceGroups.values()) instanzen += g.mesh ? g.mesh.count : 0;
            const ls = st.perfSense ? +st.perfSense.loadScale.toFixed(3) : 1;
            return { chunks: st.voxelChunks ? st.voxelChunks.size : 0, instanzen, ungebaut: __ungebaut(), loadScale: ls };
        };
        while (performance.now() < dl) {
            // DER TAKT UND SEIN BILD (`__werkTakt`, wie der Takt des Orts in `/umstellen` seit 4f098fa6): bis 31.10. schlief das
            // Band je Takt 50 ms — am Messort genesis (ferne.K2#2) trugen die 40 Takte des Einschwingens und 5 × 20 Takte zwischen
            // den Proben 7 s Schlaf, nie das Werk
            const bild = __werkTakt();
            takte++;
            // was die Welt noch baut — die EINE Liste (band-urteil `einschwingOffen`, mit der Dorf-Wache des Messorts dorf)
            o = __einschwingOffen(r);
            const s = stand();
            if (s.loadScale < 1) o.loadScale = s.loadScale;
            if (vor) for (const key of Object.keys(s)) if (s[key] !== vor[key]) o[key] = `${vor[key]}→${s[key]}`;
            vor = s;
            ruhig = Object.keys(o).length ? 0 : ruhig + 1;
            if (takte >= 40 && ruhig >= RUHIG) break;
            await bild;
        }
        return {
            eingeschwungen: ruhig >= RUHIG,
            takte,
            ms: Math.round(performance.now() - t0),
            stand: vor,
            offen: Object.keys(o).length ? o : null,
        };
    })();
}

// DIE PROBEN DER BAND-MESSUNG (Seiten-Kontext): `n` Zähl-Frames, zwischen zweien `zwischen` Spiel-Takte mit der Bühne
// (die Tiere wandern, der Takt rechnet weiter) — die Werkbank nimmt je Klasse × Pass das Maximum (`zensusMax`).
function bandProben(k) {
    return (async () => {
        const proben = [];
        for (let i = 0; i < (k.n || 6); i++) {
            if (i) for (let t = 0; t < (k.zwischen || 20); t++) await __werkTakt(); // ein Bild je Takt, wie das Einschwingen
            __buehne();
            try {
                if (r.state.fernRing) r._tickFeldPass(r.state.fernRing);
            } catch {}
            proben.push(await __drawZensus({ alle: true }));
        }
        return proben;
    })();
}

// DER POP UNTER BEWEGUNG (lod.K2 Staffel 1, die Messung der Station: koordination `bericht/2910-lod-k5/pop.js`; Seiten-Code, `r`
// die Welt): im Ego-Auge an der Mess-Wiese 4 m/s ins Offene, EINE Sekunde = 4 m in 8 Schritten zu 0,5 m. Je Schritt dieselbe Pose
// zweimal aus dem Ausgabe-Pfad (1920 × 1080): A mit dem Stand der Welt vom vorigen Ort, B nach 12 Takten des Spiels am neuen — jeder
// Pixel mit ΔLuma > 18 (Rec. 709) ist ein Pop, den keine Bewegung erklärt (die Blende dithert in beiden dieselbe Folge); die Treue
// nimmt A ein zweites Mal und bricht an jedem Byte. Je Schritt beim Namen, was zwischen A und B eintrat: die Karten-Dinge, die zum
// ersten Mal gezeichnet stehen (Zahl, nächster Abstand), und die Bauten, die ihre Stufe wechselten.
// DER LICHTMESSER DER TREUE (w28-pop-treue): zwei Aufnahmen derselben Szene zeichnen mit derselben Belichtung und demselben Boden
// des Rückstrahls (`info.licht` des gezählten Bilds, `__ausgabeAufnahme`) — sonst trug der erste Schuss den Lichtmesser seiner
// Vorgeschichte (`_rueckstrahlJetzt`: beide Böden unter der Belichtung des Schusses davor gemessen, die Aufwärm-Bilder unter der
// neuen; GTX 1050 an der Mess-Wiese: Boden 0,3866915 ↔ 0,3864365, die Treue 16 496 Bytes). Leer = gleich.
function treueLicht(a, b) {
    if (!a || !b || !Array.isArray(a.boden) || !Array.isArray(b.boden)) return "DER LICHTMESSER: ungemessen (das gezählte Bild trägt kein `info.licht`)";
    const z = (v) => v.map((x) => +x.toPrecision(7)).join("/");
    const t = [];
    if (a.k !== b.k) t.push(`die Belichtung ${+a.k.toPrecision(7)} ↔ ${+b.k.toPrecision(7)}`);
    if (z(a.boden) !== z(b.boden)) t.push(`der Boden des Rückstrahls ${z(a.boden)} ↔ ${z(b.boden)}`);
    return t.length ? `DER LICHTMESSER: ${t.join(", ")} — der erste Schuss maß unter dem Licht seiner Vorgeschichte (_rueckstrahlJetzt)` : "";
}

function treueLichtSelbsttest() {
    const g = { k: 0.51881, boden: [0.386436, 0.488962, 0.106928] };
    const f = [];
    if (treueLicht(g, { ...g, boden: [...g.boden] }) !== "") f.push("gleiches Licht nennt einen Täter");
    if (!/Boden des Rückstrahls 0\.3866915/.test(treueLicht({ ...g, boden: [0.3866915, 0.488962, 0.106928] }, g))) f.push("der Boden von main (0,3866915 ↔ 0,386436) bleibt ungenannt");
    if (!/Belichtung 0\.5219376 ↔ 0\.51881/.test(treueLicht({ ...g, k: 0.5219376 }, g))) f.push("die Belichtung des Schusses davor bleibt ungenannt");
    if (!/ungemessen/.test(treueLicht({ k: 1 }, g))) f.push("ein Bild ohne Boden gilt als gleich");
    return f;
}

// DER WURF DER STUFE (w28-pop-treue): eine Kachel der Wiese (Nähe, Ferne), die zwischen A und B neu baute, wirft an derselben
// Zelle dieselben Büschel — unter dem Anteil BEIDER Bauten (die Ferne baut mit dem Auge mehr dazu, nie anders). Ein Büschel, das
// dort fehlt oder dazukommt, warf die Stufe der Chunks (GTX 1050 an der Mess-Wiese, Schritt 4: drei Chunks 2→1, 31 Kacheln der
// Ferne neu, 18 Büschel weg und 19 dazu — 426 der 591 Pop-Pixel um sie). `alt`, `neu`: { anteil, zellen: [[gi|gj, o]] }.
// Rückgabe: { weg, dazu } — die Zellen beim Namen.
function wurfWechsel(alt, neu) {
    const a = Math.min(alt.anteil, neu.anteil);
    const [A, B] = [alt, neu].map((k) => new Set(k.zellen.filter((z) => z[1] < a).map((z) => z[0])));
    return { weg: [...A].filter((c) => !B.has(c)), dazu: [...B].filter((c) => !A.has(c)) };
}

function wurfWechselSelbsttest() {
    const f = [];
    const k = { anteil: 0.5, zellen: [["1|1", 0.1], ["1|2", 0.3]] };
    const w = (a, b) => wurfWechsel(a, b);
    if (w(k, k).weg.length + w(k, k).dazu.length) f.push("derselbe Wurf nennt einen Wechsel");
    const mehr = { anteil: 0.8, zellen: [...k.zellen, ["2|2", 0.7]] };
    if (w(k, mehr).weg.length + w(k, mehr).dazu.length) f.push("die Ferne, die mit dem Auge mehr dazu baut, gilt als Wechsel");
    const anders = { anteil: 0.5, zellen: [["1|1", 0.1], ["3|3", 0.2]] };
    const r = w(k, anders);
    if (r.weg.join() !== "1|2" || r.dazu.join() !== "3|3") f.push("das getauschte Büschel (1|2 weg, 3|3 dazu) bleibt ungenannt");
    return f;
}

// DIE KACHEL FÄLLT ERST MIT IHREM NACHFOLGER (w28-pop-treue): eine Kachel der Wiese (Nähe n, Ferne f) oder der Nah-Streu (s), deren
// Boden, Wasser oder Weite sich ändert, steht mit ihrem alten Satz, bis ihr Neubau sie ablöst — nie ein Takt ohne sie. `reihe`:
// je Takt die stehenden Kacheln (Familie:Schlüssel); `steht[t]`: vor Takt t stand die Welt, es regte sich nur die Boden-Karte
// (der Zwang des Gangs — das Gesetz will jede Kachel weiter); `frei`: die Kacheln, die das Gesetz gehen und wiederkommen lässt
// (die Kachel der Ferne, in der das Auge steht: ganz diesseits der Übergabe trägt sie nichts). Ein LOCH: die Kachel stand in
// t − 1, fehlt in t und steht später wieder (`dauer` Takte) — oder fehlt, während die Welt steht (`dauer` null: sie blieb weg).
// GTX 1050 an der Mess-Wiese, Schritt 4 (drei Chunks 2→1): 46 Kacheln der Ferne fehlten im zweiten Schuss, zwölf Takte nach
// ihrem Fall; der Gegenlauf ohne Wechsel der Stufe (74 Kacheln fallen einmal) popte 159 statt ~30 px.
// Rückgabe: die Löcher beim Namen [{ key, t, dauer }].
function kachelLoch(reihe, steht, frei) {
    const [aus, faellt] = [[], new Map()];
    for (let t = 1; t < reihe.length; t++) {
        for (const key of reihe[t - 1]) if (!reihe[t].has(key) && !frei.has(key)) faellt.set(key, t);
        for (const [key, t0] of faellt)
            if (reihe[t].has(key)) (aus.push({ key, t: t0, dauer: t - t0 }), faellt.delete(key));
    }
    for (const [key, t0] of faellt) if (steht[t0]) aus.push({ key, t: t0, dauer: null });
    return aus;
}

function kachelLochSelbsttest() {
    const f = [];
    const R = (...takte) => takte.map((s) => new Set(s.split(" ").filter(Boolean)));
    const L = (reihe, steht = [], frei = []) => kachelLoch(reihe, steht, new Set(frei)).map((x) => `${x.key}@${x.t}×${x.dauer}`).join(); // prettier-ignore
    if (L(R("n:1,1 f:0,0", "n:1,1 f:0,0", "n:1,1 f:0,0"))) f.push("der stehende Bestand nennt ein Loch");
    if (L(R("n:1,1 n:2,1", "n:2,1", "n:2,1 n:3,1"))) f.push("die Kachel, die den Ring verlässt, und die, die ihn betritt, gelten als Loch");
    if (L(R("f:0,0", "", "", "f:0,0")) !== "f:0,0@1×2") f.push("die Kachel, die zwei Takte fehlt und wiederkommt (f:0,0@1×2), bleibt ungenannt");
    if (L(R("f:0,0 f:1,0", "f:1,0", "f:0,0 f:1,0"), [], ["f:0,0"])) f.push("die Kachel der Ferne unter dem Auge gilt als Loch");
    if (L(R("s:4,4", "", ""), [false, true, true]) !== "s:4,4@1×null") f.push("die Kachel, die bei stehender Welt wegbleibt (s:4,4@1×null), bleibt ungenannt");
    if (L(R("s:4,4", "", ""), [false, false, false])) f.push("die Kachel, die im Gehen den Ring verlässt, gilt bei stehender Welt als Loch");
    return f;
}

// DIE GRÖSSE DER FERNE AM NEUBAU (w28-pop-treue): eine Kachel der Ferne, die zwischen A und B neu baute, zeichnet jedes Büschel,
// das blieb, in derselben GRÖSSE (v · s, `_halmFerne`) — das Gesetz der Ferne am Auge des Schusses über der FRACHT der Instanz
// (der Fuß, die Ebene des Gesetzes in Element 3 und 7, die Ordnung in 11: der Puffer der Senke, den der Stoff und die Wahl der
// GPU lesen). Springt sie, würfelte der Neubau das Gesetz neu: bis w28-pop-treue las es die Stand-Ebene der Stufen-Karte (GTX
// 1050 an der Mess-Wiese, die drei Schritte mit Wechsel 2→1: 7 von 261 gebliebenen Büscheln sprangen um > 0,1, bis 0,00 → 2,50;
// der Gang ohne das Lebende 550 Pop-Pixel, mit der Ebene des Gesetzes 288). `alt`, `neu`: [[Zelle, Größe]]. Rückgabe: die
// Sprünge über `tol` beim Namen [[Zelle, alt, neu]] — eine Größe, die keine Zahl ist, ist ein Sprung.
function groesseWechsel(alt, neu, tol = 0.1) {
    const A = new Map(alt);
    return neu.filter(([z, g]) => A.has(z) && !(Math.abs(g - A.get(z)) <= tol)).map(([z, g]) => [z, A.get(z), g]);
}

function groesseWechselSelbsttest() {
    const f = [];
    const k = [["1|1", 1], ["1|2", 0.4], ["2|2", 0]];
    if (groesseWechsel(k, k).length) f.push("dieselbe Größe nennt einen Sprung");
    if (groesseWechsel(k, [...k, ["3|3", 2.5]]).length) f.push("das Büschel, das die Ferne mit dem Auge dazu baut, gilt als Sprung");
    if (groesseWechsel(k, [["1|1", 1.05], ["1|2", 0.35]]).length) f.push("eine Größe im Band (≤ 0,1) gilt als Sprung");
    const r = groesseWechsel(k, [["1|1", 1], ["1|2", 2.5], ["2|2", 0]]);
    if (r.length !== 1 || r[0].join() !== "1|2,0.4,2.5") f.push("das Büschel, das am Neubau von 0,4 auf 2,5 springt, bleibt ungenannt");
    if (groesseWechsel(k, [["1|1", NaN]]).length !== 1) f.push("eine Fracht ohne Zahl (NaN) gilt als gleich");
    return f;
}

// DIE KONTROLLE IM STAND (w28-pop-treue): zwei Schüsse am Start, zwölf Takte dazwischen, der Spieler steht. OHNE DAS LEBENDE popt
// die Welt dort 0 Pixel — sonst zählte der Gang als Pop, was sich im Stand regt, und die Linse nennt es; MIT ihm steht die Zahl,
// die das Lebende je Paar trägt (es bewegt sich selbst und steht in keinem Schuss des Gangs: GTX 1050 an der Mess-Wiese 68–89 px
// je Paar, 45–50 % der Zahl des Gangs bis hier). `stand`: { ohne, mit, versteckt, regt } — `versteckt` die Dinge, die der Griff
// des Lebenden fand (der Leib des Spielers steht immer: 0 heißt, der Griff ist blind); `regt` die Täter-Klassen, deren Zeichner
// zwischen den zwei Schüssen ohne das Lebende Lage, Instanz-Puffer oder Zahl wechselten (der Täter beim Namen: die Pools der
// Vögel hießen `vogel`, außerhalb der Familie `tier:` — 1–10 px je Paar). Rückgabe: der Bruch beim Namen oder null.
function standKontrolle(stand) {
    const S = stand || {};
    if (!Number.isInteger(S.ohne) || !Number.isInteger(S.mit)) return "DIE KONTROLLE IM STAND: ungemessen";
    if (!(S.versteckt > 0)) return "DIE KONTROLLE IM STAND: ungemessen — der Griff des Lebenden fand nichts, nicht einmal den Leib des Spielers";
    if (S.ohne > 0) return `DIE WELT POPT IM STAND: ${S.ohne} px ohne das Lebende (mit ihm ${S.mit}) — der Gang zählt als Pop, was sich im Stand regt: ${S.regt?.length ? S.regt.join(" · ") : "kein Zeichner wechselte Lage, Instanz-Puffer oder Zahl (der Täter schreibt im Stoff)"}`; // prettier-ignore
    return null;
}

function standKontrolleSelbsttest() {
    const f = [];
    if (standKontrolle({ ohne: 0, mit: 89, versteckt: 138 }) !== null) f.push("die stehende Welt mit bewegtem Leben gilt als Bruch");
    if (!/POPT IM STAND: 12 px.*im Stoff/.test(standKontrolle({ ohne: 12, mit: 89, versteckt: 138 }) || "")) f.push("die Welt, die im Stand 12 px popt, bleibt ungenannt");
    if (!/regt: vogel \(Instanz-Puffer\) ×1 · brand/.test(standKontrolle({ ohne: 10, mit: 28, versteckt: 137, regt: ["vogel (Instanz-Puffer) ×1", "brand (Zahl) ×2"] }) || "")) f.push("der Täter des Stands (der Pool der Vögel) bleibt ungenannt"); // prettier-ignore
    if (!/ungemessen/.test(standKontrolle({ mit: 89, versteckt: 138 }) || "")) f.push("ein Gang ohne Kontrolle gilt als gemessen");
    if (!/Griff/.test(standKontrolle({ ohne: 0, mit: 0, versteckt: 0 }) || "")) f.push("der blinde Griff des Lebenden (0 versteckt) gilt als gemessen");
    return f;
}

function popGang(treueLicht, wurfWechsel, kachelLoch, groesseWechsel) {
    return (async () => {
        const cam = st.camera, W = 1920, H = 1080, pm = st.playerMesh.position, start = pm.clone(), y = (p) => r._voxelSurfaceY(p.x, p.z);
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).setY(0).normalize();
        st.renderer.setAnimationLoop(null);
        window.__buehne({});
        let licht = null; // das Licht des zuletzt gezählten Bilds (`info.licht`): Belichtung und Boden des Rückstrahls
        // DAS LEBENDE STEHT IN KEINEM SCHUSS DES GANGS (`standKontrolle`): was sich selbst bewegt — die Täter-Klassen `spieler`,
        // `bewohner`, `tier:*` und `vogel` des EINEN Namens (`_taeterKlasse`: der Leib des Spielers, jeder Bewohner, jedes Tier,
        // die Pools der Fauna und der Vögel, `_kleintierZeichnen` — die Familie, die auch die Stufen-Wache ausnimmt, ausgabe-aufnahme
        // `STUFEN_OHNE`) — ist kein Pop der Welt; `mitLeben` zeichnet es (die Kontrolle im Stand)
        const lebt = (o) => /^(spieler$|bewohner$|tier:|vogel$)/.test(r._taeterKlasse(o));
        // WAS SICH REGT (der Täter der Kontrolle im Stand beim Namen): je sichtbarem Zeichner außer dem Lebenden seine Lage, der
        // Stand seines Instanz-Puffers und seine Zahl — gelesen gleich nach dem Schuss, am Auge des Schusses
        const zensus = () => {
            const m = new Map();
            st.scene.traverse((o) => {
                if (!(o.isMesh || o.isPoints || o.isSprite || o.isLine) || lebt(o)) return;
                for (let p = o; p; p = p.parent) if (!p.visible) return;
                m.set(o, [o.matrixWorld.elements.join(), o.instanceMatrix ? o.instanceMatrix.version : -1, o.count ?? -1]);
            });
            return m;
        };
        const regung = (za, zb) => {
            const R = new Map(), zaehl = (k) => R.set(k, (R.get(k) || 0) + 1);
            for (const [o, b] of zb) {
                const a = za.get(o);
                if (!a) zaehl(`${r._taeterKlasse(o)} (neu)`);
                else ["Lage", "Instanz-Puffer", "Zahl"].forEach((n, i) => a[i] !== b[i] && zaehl(`${r._taeterKlasse(o)} (${n})`));
            }
            for (const o of za.keys()) if (!zb.has(o)) zaehl(`${r._taeterKlasse(o)} (fort)`);
            return [...R].sort((p, q) => q[1] - p[1]).slice(0, 8).map(([k, n]) => `${k} ×${n}`);
        };
        let versteckt = 0;
        const schuss = async (p, mitLeben = false) => {
            cam.fov = r.constructor.KAM_FOV_GRAD;
            cam.updateProjectionMatrix();
            cam.position.set(p.x, y(p) + 1.7, p.z);
            cam.lookAt(p.x + fwd.x * 50, y(p) + 1.7, p.z + fwd.z * 50);
            cam.updateMatrixWorld(true);
            const weg = [];
            if (!mitLeben) st.scene.traverse((o) => (o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.visible && lebt(o) && ((o.visible = false), weg.push(o))); // prettier-ignore
            versteckt = weg.length;
            try {
                const f = await __ausgabeAufnahme(W, H, 1, { satz: "messung" }); // sie beginnt Folge und Dither neu (uDitherT 0)
                aus.kosten.push([f.info.drawCalls, f.info.triangles]); // Befehle und Dreiecke des gezählten Bilds
                licht = f.info.licht;
                return f.u8;
            } finally {
                for (const o of weg) o.visible = true;
            }
        };
        const popPixel = (a, b) => {
            let n = 0;
            for (let k = 0; k < W * H * 4; k += 4) if (Math.abs(luma709(a, k) - luma709(b, k)) > 18) n++;
            return n;
        };
        // DER BESTAND JE TAKT (`kachelLoch`): die stehenden Kacheln der Nähe, der Ferne und — soweit sie zeichnet — der Nah-Streu,
        // dieselben Karten, die der Bestand liest (`_nahWieseBestand`, `_nahStreuBestand`); `ort` der Schritt des Gangs
        const [reihe, steht, orte, frei] = [[], [], [], new Set()];
        const KF = r.constructor.NAH_WIESE.fern.kachel;
        const takt = async (ort, ruhe) => {
            r._gameLoopTick(performance.now());
            const [nw, ns, m] = [st.nahWiese, st.nahStreu, new Set()];
            for (const key of nw ? nw.kacheln.keys() : []) m.add("n:" + key);
            for (const key of nw && nw.fern ? nw.fern.kacheln.keys() : []) m.add("f:" + key);
            for (const [key, k] of ns ? ns.kacheln : []) if (k.senken && k.senken.size) m.add("s:" + key);
            (reihe.push(m), steht.push(ruhe), orte.push(ort));
            frei.add(`f:${Math.floor(cam.position.x / KF)},${Math.floor(cam.position.z / KF)}`);
            await sleep(5);
        };
        let schritt = 0;
        const geh = async (p) => {
            pm.set(p.x, y(p) + 0.05, p.z);
            for (let t = 0; t < 12; t++) await takt(schritt, false);
        };
        const stufe = (e) => [(e._lodLevel ?? -1) * 7 + (e._lodBandLevel | 0), r._archIsRendered(e)]; // Stufe, gezeichnet
        // die Kacheln der Wiese je Schuss (Familie:Kachel → Kachel): der Wurf der Stufe vergleicht jede, die zwischen A und B neu baute
        const kacheln = () => {
            const nw = st.nahWiese, m = new Map();
            for (const [n, K] of [["nah", nw && nw.kacheln], ["fern", nw && nw.fern && nw.fern.kacheln]]) for (const [key, k] of K || []) m.set(n + ":" + key, k); // prettier-ignore
            return m;
        };
        const wurf = (k) => ({ anteil: k.anteil ?? 1, zellen: (k.bueschel || []).map((b) => [b.gi + "|" + b.gj, b.o]) });
        // DIE FRACHT DER FERNE je Schuss (`groesseWechsel`): je stehendem Block der Ferne aus dem Puffer seiner Senke — den lesen der
        // Stoff (`_halmFerne`) und die Wahl der GPU (Art 6) —, je Büschel die Zelle, der Fuß, die Ebene des Gesetzes, die Ordnung
        const fracht = () => {
            const nw = st.nahWiese, m = new Map();
            for (let v = 0; v < 2; v++) {
                const [F, l2] = [nw.bestand && nw.bestand["fern" + v], nw.vorlagen.get(v + ":L2")];
                const arr = l2 && l2.fern[0] && l2.fern[0].mesh ? l2.fern[0].mesh.instanceMatrix.array : null;
                for (const b of F && arr ? F.bloecke.values() : []) {
                    const liste = m.get(b.k) || m.set(b.k, []).get(b.k);
                    b.k.bueschel.filter((q) => q.vorlage === v).forEach((q, n) => liste.push([q.gi + "|" + q.gj, ...[12, 13, 14, 3, 7, 11].map((e) => arr[(b.s + n) * 16 + e])])); // prettier-ignore
                }
            }
            return m;
        };
        // die Größe im Stoff (v · hoehe, `_wieseFernHalm`) je Büschel einer Fracht am Auge `A` (`_wieseAuge`): das Gesetz der Ferne in Zahlen
        const groesse = (liste, A) => {
            const AR = r.constructor, NW = AR.NAH_WIESE, Z = globalThis.__phytoCore.WIND_ZAHLEN;
            return liste.map(([zelle, x, y2, z, gx, gz, o]) => {
                const d = Math.hypot(x - A.x, z - A.z);
                const G = AR._wieseFern(Z, d, AR._wieseFuss(Z, x - A.x, y2 - A.y, z - A.z, -gx, 1, -gz, A.h));
                const v = Math.max(0, Math.min(1, (G.anteil * (1 + NW.fern.rand) - o) / Math.max(1e-6, G.anteil * NW.fern.rand)));
                return [zelle, d < NW.radius ? 0 : v * AR._wieseFernHalm(Z, G.skala).hoehe];
            });
        };
        const aus = { schritte: [], popPixel: 0, kosten: [], wurf: [], groesse: { kacheln: 0, bueschel: 0, sprung: [] } };
        try {
            // DIE KONTROLLE IM STAND (`standKontrolle`): am Start, der Spieler steht — ohne das Lebende, dann mit ihm
            schritt = "Stand";
            await geh(start);
            const paar = async (mit) => {
                const a = await schuss(start, mit), [n, za] = [versteckt, zensus()];
                await geh(start);
                const b = await schuss(start, mit);
                return [popPixel(a, b), n, regung(za, zensus())];
            };
            const [ohne, mit] = [await paar(false), await paar(true)];
            aus.stand = { ohne: ohne[0], mit: mit[0], versteckt: ohne[1], regt: ohne[2] };
            for (let i = 0; i < 8; i++) {
                schritt = i;
                const p1 = start.clone().addScaledVector(fwd, (i + 1) / 2);
                await geh(start.clone().addScaledVector(fwd, i / 2));
                const kA = kacheln(), gA = fracht();
                const vor = new Map(st.architectures.filter(Boolean).map((e) => [e, stufe(e)]));
                const folgen = () => r.constructor.__arenaFolgen | 0, fA = folgen();
                // die Zahl der GPU-Wahl je Glied und Kamera nach dem Schuss (`zug.gpuZahl`, ein Bild Verzug) — wählt A anders als A2?
                const zahlen = async (z = new Map()) => { await sleep(80); for (const ar of r.constructor.__arenen.values()) for (const [k, zug] of ar._zuege || []) for (const [m, n] of zug.gpuZahl || []) z.set(`${r._taeterKlasse(m).slice(0, 40)}·${m.id}@${k === cam ? "auge" : "k" + k.id}`, n); return z; }; // prettier-ignore
                const a = await schuss(p1), lA = licht, zA = await zahlen();
                if (aus.treue === undefined) {
                    // der Täter beim Namen: jede Senke der GPU-Wahl, die in A außerhalb ihrer Arena stand (sie zeichnete ohne Wahl oder nicht)
                    const ohne = [];
                    st.scene.traverse((o) => o.__wahlGpu === true && !o.__arena && ohne.push(o.name || o.uuid.slice(0, 8)));
                    const [a2, lA2, fA2, zA2] = [await schuss(p1), licht, folgen(), await zahlen()];
                    const wahl = [...new Set([...zA.keys(), ...zA2.keys()])].filter((k) => zA.get(k) !== zA2.get(k)).map((k) => `${k} ${zA.get(k) ?? "-"}→${zA2.get(k) ?? "-"}`); // prettier-ignore
                    aus.treue = a.reduce((n, x, k) => n + (x !== a2[k]), 0);
                    aus.licht = treueLicht(lA, lA2); // der Lichtmesser beim Namen — auch, wenn die Bytes gleich sind
                    // der Ort beim Namen: abweichende Pixel je Feld (4 × 3, Zeilen oben → unten), der größte Luma-Sprung, und ob ein
                    // dritter Schuss dem zweiten gleicht (A unfertig) oder nicht (die Szene flackert)
                    const ort = (x, y) => { const f = Array(12).fill(0); let d = 0; for (let k = 0; k < W * H * 4; k += 4) if (x[k] !== y[k] || x[k + 1] !== y[k + 1] || x[k + 2] !== y[k + 2]) { const i = k / 4; f[Math.floor(((i / W) | 0) * 3 / H) * 4 + Math.floor((i % W) * 4 / W)]++; d = Math.max(d, Math.abs(luma709(x, k) - luma709(y, k))); } return `${f.join("/")} max ΔY ${d.toFixed(0)}`; }; // prettier-ignore
                    if (aus.treue || aus.licht) throw new Error(`die Treue: zwei Aufnahmen derselben Szene weichen in ${aus.treue} Bytes ab${aus.licht ? " — " + aus.licht : ""} — Felder ${ort(a, a2)}; A2↔A3 ${ort(a2, await schuss(p1))}; Arena-Folgen vor A ${fA}, bis A2 ${fA2 - fA}; Wahl A↔A2 ${wahl.length} von ${zA.size} Zügen anders${wahl.length ? ": " + wahl.slice(0, 8).join(", ") : ""}${ohne.length ? ` — in A ohne Arena: ${ohne.join(", ")}` : ""}`); // prettier-ignore
                }
                await geh(p1);
                const b = await schuss(p1);
                const [gB, auge] = [fracht(), r._wieseAuge(cam.position)];
                for (const [key, k] of kacheln()) {
                    const alt = kA.get(key);
                    if (!alt || alt === k) continue;
                    const w = wurfWechsel(wurf(alt), wurf(k));
                    if (w.weg.length + w.dazu.length) aus.wurf.push(`${i}:${key} −${w.weg.length}/+${w.dazu.length} (${w.weg.concat(w.dazu).slice(0, 2).join(" ")})`); // prettier-ignore
                    // DIE GRÖSSE DER FERNE AM NEUBAU: wo der Bestand den neuen Block schrieb (sonst zeichnete B noch den alten)
                    if (!key.startsWith("fern:") || !gA.has(alt) || !gB.has(k)) continue;
                    const [ga, gb] = [groesse(gA.get(alt), auge), groesse(gB.get(k), auge)];
                    const da = new Set(ga.map((x) => x[0]));
                    aus.groesse.kacheln++;
                    aus.groesse.bueschel += gb.filter((x) => da.has(x[0])).length;
                    for (const [z, g0, g1] of groesseWechsel(ga, gb)) aus.groesse.sprung.push(`${i}:${key}:${z} ${(+g0).toFixed(2)}→${(+g1).toFixed(2)}`); // prettier-ignore
                }
                const s = { pop: popPixel(a, b), ein: [], wechsel: 0 };
                for (const e of st.architectures) {
                    const v = e && vor.get(e);
                    if (e && r._archIsRendered(e) && !v?.[1]) s.ein.push(Math.round(Math.hypot(e.position.x - p1.x, e.position.z - p1.z)));
                    else if (v && v[0] !== stufe(e)[0]) s.wechsel++;
                }
                aus.popPixel += s.pop;
                aus.schritte.push(s);
            }
            // DER ZWANG (der Wechsel der Stufe ohne Zufall, nach den gezählten Bildern): die Welt kommt zur Ruhe, dann sagt die
            // Boden-Karte JEDER stehenden Kachel einmal „dein Boden steht nicht mehr“ (`_bodenKartenStehen`, geweckt wie am Wechsel
            // der Stufe: `_weltRegt(true, true)`) — jede baut neu, keine fehlt dabei einen Takt
            const offen = () => (st.nahWiese ? st.nahWiese.offen | 0 : 0) + (st.nahStreu ? st.nahStreu.offen | 0 : 0);
            let ruhe = 0;
            for (let t = 0; t < 360 && ruhe < 6; t++) (await takt("Ruhe", false), (ruhe = offen() ? 0 : ruhe + 1));
            const zwang = new Set();
            for (const K of [st.nahWiese.kacheln, st.nahWiese.fern.kacheln]) for (const k of K.values()) zwang.add(k.chunkKarten);
            for (const k of st.nahStreu ? st.nahStreu.kacheln.values() : []) if (k.chunks) zwang.add(k.chunks);
            const [P, n] = [Object.getPrototypeOf(r), zwang.size];
            r._bodenKartenStehen = function (c) { return zwang.delete(c) ? false : P._bodenKartenStehen.call(this, c); }; // prettier-ignore
            try {
                r._weltRegt(true, true);
                for (let t = 0; ruhe >= 6 && t < 60; t++) await takt("Zwang", true);
            } finally {
                delete r._bodenKartenStehen;
            }
            // … und baut zu Ende: die Welt ruht wieder (jeder Neubau unter dem Auge der Linse), EIN Bild trägt ihre Blöcke in die
            // Arena — die Block-Treue liest das letzte Bild (bis hier ließ der Zwang die Welt mitten im Neubau: 23 + 17 Instanzen
            // der Ferne standen seit dem letzten Bild neu im Puffer, „fremd“)
            let danach = 0;
            for (let t = 0; ruhe >= 6 && t < 480 && danach < 6; t++) (await takt("Zwang", true), (danach = offen() ? 0 : danach + 1));
            await schuss(start.clone().addScaledVector(fwd, 4));
            // gezwungen: so viele Kacheln hörten das Nein (0 = die Sonde maß nichts: kein Takt fragte seine Karten)
            aus.zwang = { kacheln: n, gezwungen: n - zwang.size, ruhe: ruhe >= 6, danach: danach >= 6 };
            aus.loch = kachelLoch(reihe, steht, frei).map((x) => `${orte[x.t]}:${x.key} ×${x.dauer ?? "bleibt"}`);
        } finally {
            pm.copy(start);
        }
        aus.laub = r._laubRand();
        aus.anteilJeSekunde = +((100 * aus.popPixel) / (W * H)).toFixed(4); // 4 m bei 4 m/s: EINE Sekunde
        return aus;
    })();
}

// DAS PROFIL DER SERIE KEHRT NICHT WIEDER (die Geister-Welt, 4.12.): Chrome stellt die Tabs eines Profils wieder her, wenn es
// „weitermachen, wo du aufgehört hast“ trägt (`session.restore_on_startup` 1) oder der letzte Lauf nicht sauber endete (`exit_type`
// „Crashed“ — die Werkbank endet am Signal). Vor dem Start: sauber beendet, Start mit der neuen Seite (5) — die gemessene Serie
// (Platten-Cache, Shader-Cache) bleibt, nur die alte Sitzung fällt
function serieOhneWiederkehr(profil) {
    const datei = path.join(profil, "Default", "Preferences");
    let p;
    try {
        p = JSON.parse(fs.readFileSync(datei, "utf8"));
    } catch {
        return; // ein neues Profil trägt noch keine Sitzung
    }
    p.profile = Object.assign(p.profile || {}, { exit_type: "Normal", exited_cleanly: true });
    p.session = Object.assign(p.session || {}, { restore_on_startup: 5 });
    fs.writeFileSync(datei, JSON.stringify(p));
    for (const d of ["Sessions", "Current Session", "Current Tabs", "Last Session", "Last Tabs"]) fs.rmSync(path.join(profil, "Default", d), { recursive: true, force: true }); // prettier-ignore
}

// DAS PROFIL VOR DEM START — NUR vor einem Browser-START (werk10, 5.12. 18:41: `uebergabe --port 4496` fiel an
// `serieOhneWiederkehr`, die alte Tür blieb stehen): bei `--uebergabe` startet kein Browser, das Profil gehört dem LEBENDEN
// (Windows hält seine Dateien, `rmSync` wirft) — kein Anlegen, kein Schreiben, kein Löschen; `serieNeu` kommt aus dem Status der
// alten Tür (`/uebergabe` → `A.serieNeu`), nie von der Platte. Gibt `serieNeu` zurück (bei der Übergabe null: die alte Tür nennt es)
function profilVorStart(profil, { uebergabe }) {
    if (uebergabe || !profil) return uebergabe ? null : true; // ohne --serie: das Scratch-Profil des Starters, jeder Start ist neu
    const neu = !fs.existsSync(profil);
    fs.mkdirSync(profil, { recursive: true });
    serieOhneWiederkehr(profil);
    return neu;
}
// der Selbsttest der Entscheidung an einem Wegwerf-Profil: die Übergabe lässt jedes Byte stehen, der Start räumt die Sitzung
function profilVorStartSelbsttest() {
    const os = require("os");
    const fehler = [];
    const p = fs.mkdtempSync(path.join(os.tmpdir(), "werk-profil-"));
    const pref = path.join(p, "Default", "Preferences");
    fs.mkdirSync(path.join(p, "Default", "Sessions"), { recursive: true });
    const roh = JSON.stringify({ profile: { exit_type: "Crashed" }, session: { restore_on_startup: 1 } });
    fs.writeFileSync(pref, roh);
    try {
        if (profilVorStart(p, { uebergabe: true }) !== null) fehler.push("Übergabe: serieNeu kam von der Platte");
        if (fs.readFileSync(pref, "utf8") !== roh) fehler.push("Übergabe: Preferences des lebenden Browsers beschrieben");
        if (!fs.existsSync(path.join(p, "Default", "Sessions"))) fehler.push("Übergabe: Sessions des lebenden Browsers gelöscht");
        if (profilVorStart(p, { uebergabe: false }) !== false) fehler.push("Start: ein bestehendes Profil hieß neu");
        if (JSON.parse(fs.readFileSync(pref, "utf8")).session.restore_on_startup !== 5) fehler.push("Start: die alte Sitzung kehrte wieder"); // prettier-ignore
        if (fs.existsSync(path.join(p, "Default", "Sessions"))) fehler.push("Start: Sessions blieb");
    } finally {
        fs.rmSync(p, { recursive: true, force: true });
    }
    return fehler;
}

// ── Server ──────────────────────────────────────────────────────────────────────────────────────
async function starte() {
    // DIE WEICHE DER CI (welt-boot `starteBrowser`): die Werkbank zeichnet — eine CPU-Gruppe der CI trägt sie nie, ihre Stelle ist
    // die Karte (check.yml `echt`). Bis w27-swift-raus fuhren gate:nah-fern und gate:schatten-terminator so still swiftshader.
    if (process.env.CI_KLASSE === "cpu")
        throw new Error("CI_KLASSE=cpu: die Werkbank zeichnet — ihre Stelle ist die Karte");
    const { linsenWebGpuArgs, adapterZeile, echteWebGpuArgs } = require("./lib/software-gpu.cjs");
    const seiten = statikServer();
    if (ECHT) {
        // Der Flugschreiber schreibt nur vom save-server-Ursprung (isSaveServerHost) — ohne ihn kein Echt-Lauf.
        const da = await new Promise((r) =>
            http.get(ECHT_SEITE + "/", (res) => (res.resume(), r(res.statusCode === 200))).on("error", () => r(false))
        );
        if (!da) throw new Error(`--echt braucht den save-server auf ${ECHT_SEITE} (npm start)`);
    } else if (!UEBERGABE) await seiten.lausche(SEITEN_PORT); // die Übergabe lauscht erst, wenn die alte Tür ging (unten)
    // DIE ÜBERGABE: das Profil des lebenden Browsers nennt die alte Tür (`/status` · `boot.profil`) — die erste Geburt übernimmt ihn
    let uebernimm = null;
    if (UEBERGABE) {
        const alt = await werkbankRuf(PORT, "/status").catch((e) => ({ fehler: e.message }));
        if (!alt.boot || !alt.boot.profil) throw new Error(`start --uebergabe: die Tür :${PORT} nennt kein Profil — ${String(alt.fehler || JSON.stringify(alt)).slice(0, 300)}`); // prettier-ignore
        // ein Browser, den die alte Tür als Kind startete (ihr Code vor der Übergabe), stürbe mit ihrem Ende (der Job des Prozesses unter
        // Windows) — die Welt fiele: dann KEINE Übergabe, sondern das Wort, was zuerst geschehen muss
        if (!alt.boot.abgeloest) throw new Error(`start --uebergabe: der Browser der Tür :${PORT} ist ihr Kind, nicht abgelöst — er stürbe mit ihr. Die Tür EINMAL mit diesem Code neu starten, danach übergibt sie sich ohne Laden`); // prettier-ignore
        uebernimm = { profil: alt.boot.profil, serie: alt.boot.serie || null };
    }
    // DAS PROFIL DER MESS-SERIE: ohne eigenes Profil legte puppeteer je Start ein namenloses an — jede Zahl war eine
    // Erst-Boot-Zahl („17 von 319 von der Platte"). Benannt (`--serie`) unter der Ablage, sonst das Scratch-Profil des EINEN
    // Starters (welt-boot `startePuppeteer`: es stirbt mit dem Browser, am Prozess-Ende und am Signal, ein toter Lauf wird gefegt).
    const profil = SERIE && ablage("profil-" + SERIE.replace(/[^a-z0-9_-]+/gi, "_"));
    const serieNeu = profilVorStart(profil, { uebergabe: UEBERGABE });
    const bootArt = () => (boot.serieNeu && boot.ladungen <= 1 ? "erst" : "zweit");
    // die Boot-Zeile jeder Messung: Erst- oder Zweit-Boot, die Serie und die Ladungen der Seite
    const bootZeile = () => ({ art: bootArt(), serie: boot.serie, ladungen: boot.ladungen });
    // DIE WELT HEILT SICH SELBST (fluss 3, Schöpfer 4.12. 20:41: „deine werkbank abgestürzt, nicht bemerkt oder gewollt?“ — die
    // Meister-Welt starb 20:37 am V8-OOM, die Werkbank lebte mit totem Browser weiter, jeder Akt fiel, 5 min tote Welt bis zur Hand):
    // Browser und Seite entstehen in EINER Geburt (`geburt`), die der Tod wieder ruft (`heilen`, unten bei der Tür) — derselbe
    // Prozess, dieselbe Tür, dieselbe Serie; was über den Tod reist (Fehler, Tausche, der Kopf der Welt, die Wachen), steht davor
    let browser = null;
    let page = null;
    let abbrechen = null;
    let kopfCdp = null; // die Sitzung der Seite für den Speicher je Akt (`speicherLesen`)
    // DIE BELEGUNG: der Lauf ruft die Spur vor seinem ersten gemessenen Takt an (`/lauf`)
    const spur = { an: null };
    let wirt = null; // DIE WIRT-WACHE zwischen `/wirt` nimm und gib: { heapVor } — solange trägt jeder `/eval` die Marke
    const totArbeit = new Set(); // die Arbeit jedes tragenden Rufers, bis sie in der Seite endet (unten, `x-rufer`; ihr Leser: `/wirt` gib)
    const TOT_ENDE_MS = 30000; // so lange wartet die Wache auf sie: ein Bild oder ein Schlaf weit, ein synchroner Schritt bis zum Abbruch (≤ 11 s)
    const fehler = [];
    const zerstoert = { n: 0 };
    // DIE TAUSCHE SEIT DEM LADEN DER SEITE (omen-c, der Leser an der stehenden Welt): jeder Tausch der Tür mit Autor, Datei und der
    // Prüfsumme der Fassung, die die Seite las (`tauschMerken`) — `/akt` nennt je Eintrag, ob sie am Kopf gebucht ist. Ein neues
    // Dokument (`load`) beginnt die Liste neu; eine Datei der Welt, die der Baum beim Laden ungebucht trug, steht als Autor „laden“
    const tauschSeitLaden = [];
    // DER KOPF DER WELT (die Folge vergleicht Welt ↔ Linie, nie Baum ↔ Linie): beim Laden der Kopf des Baums, nach jedem ganzen
    // Schritt der Folge der Kopf, den sie brachte (`/weltkopf`); `/akt` und `werkbank karte` nennen ihn
    const welt = { kopf: null, ladeKopf: null };
    // WAS DIE WELT TRÄGT (fluss 4, die Tür sagt die Wahrheit): je Datei der Text, den die Seite nach ihrem letzten Tausch las — der
    // Stand, auf den eine Probe zurücktauscht. Ohne Eintrag trägt sie die Fassung ihres Ladens (`welt.ladeKopf`). Bis hier tauschte die
    // Probe auf `git show <welt.kopf>` zurück: lag ein GRÜNER Schub derselben Datei noch nicht im Baum der Welt, nahm jede spätere Probe
    // ihn still heraus, und die Folge (sie liest den letzten Tausch je Datei) meldete „die Welt trägt … schon“ über dem alten Stand
    // (stamm/gelaende-fern.js, 4.12. 21:36)
    const weltTraegt = new Map();
    // Der Zeuge des vollen Stempel-Pools (r184 warnt nur EINMAL je Seite — warnOnce): die Zahl zählt
    // `__stempelWache` (scripts/lib/zerlege-linse.cjs), die Warnung belegt, dass es geschah.
    const stempelWarnung = { n: 0 };
    // Der Tod der Seite beim NAMEN: jedes Ende (Absturz, Schließen, Navigation) landet mit Uhrzeit im Werkbank-Log — und fortgeschrieben
    // in `artifacts/werkbank/seite-<Port>.log` (OMEN 4.12. 20:48: das Log der Werkbank fiel beim Neustart ihres Starters, die Absturz-
    // Zeile mit ihm; diese Datei wird nur fortgeschrieben, nie neu angelegt)
    const todLog = ablage(`seite-${PORT}.log`);
    const tod = (was) => {
        const z = `[seite] ${new Date().toISOString()} ${was}`;
        console.log(z);
        if (!/^navigiert /.test(was)) fs.promises.mkdir(path.dirname(todLog), { recursive: true }).then(() => fs.promises.appendFile(todLog, z + "\n")).catch(() => {}); // prettier-ignore
    };
    // DER ZUSTAND DER HEILUNG (`heilen`): `an` trägt Grund und Beginn, solange die Welt neu entsteht; `ende` setzt `/stop` (ein gewollter Tod heilt nie)
    const heil = { an: null, n: 0, ende: false };
    // `aufruf`: Baum und Schalter dieser Tür — die Übergabe (`tuerUebergeben`) startet den Nachfolger genau so
    const boot = { serie: SERIE || null, profil: profil || null, serieNeu, ladungen: 0, aufruf: { datei: __filename, argv: process.argv.slice(2) }, code: werkzeugStempel() }; // prettier-ignore
    berichtEin(); // der Bericht des tödlichen Fehlers (fluss 23): die Tür schreibt ihn, `berichtVon` nennt ihn
    const geburt = async () => {
    const ueber = uebernimm;
    uebernimm = null; // nur die erste Geburt übernimmt — die Heilung gebiert neu
    if (ueber) browser = await browserUebernehmen(ueber.profil, { protocolTimeout: 10800000 });
    else browser = await startePuppeteer({
        __rezept: ECHT ? "echt" : "linse", // der Start nennt sein Rezept (welt-boot startePuppeteer, z396)
        abgeloest: true, // der Browser überlebt seinen Prozess — die Tür kann sich übergeben (welt-boot starteAbgeloest)
        tuer: PORT, // die Tür der offenen Welt startet (und heilt) ihren Browser selbst; jede andere fällt an der Schranke (welt-boot `zweiteWeltUrteil`)
        headless: !ECHT,
        userDataDir: profil,
        protocolTimeout: 10800000,
        defaultViewport: ECHT ? { width: 1920, height: 1080 } : null, // deviceScaleFactor: puppeteers Vorgabe 1
        // Echt: der Hardware-Adapter im Fenster; sonst die Weiche (lokal der Hardware-Adapter headless, in der CI swiftshader)
        // — die Schalter je Plattform trägt das EINE Rezept.
        args: ECHT ? [...echteWebGpuArgs(), "--window-size=1940,1200"] : linsenWebGpuArgs(),
    });
    // /status NENNT DAS PROFIL IMMER (`boot.profil`): die Proben der Punkte-Maschine hängen sich über sein DevToolsActivePort an
    // den Browser der Sitzung — die Serie ihr benanntes, sonst das Scratch-Profil des Starters (`browser.profil`). Bis hier nannte
    // /status ohne --serie keins (z216, w11-profil-leck): neun Stationen der Sitzung blieben an jedem Kopf UNGEMESSEN.
    boot.profil = profil || browser.profil;
    boot.abgeloest = !!browser.abgeloest; // /status nennt es: nur ein abgelöster Browser überlebt die Übergabe
    await adapterZeile(browser);
    // übernommen: die Seite der Werkbank SUCHEN (die Welt oder die Seite ohne Welt), nie laden, nie eine fremde schließen
    page = ueber ? (await browser.pages()).find((p) => istWeltSeite(p.url()) || p.url().startsWith(LEER_SEITE.slice(0, 40))) : await browser.newPage(); // prettier-ignore
    if (!page) throw new Error(`start --uebergabe: der Browser von ${ueber.profil} trägt keine Seite der Werkbank (${(await browser.pages()).map((p) => p.url().slice(0, 60)).join(" | ")})`); // prettier-ignore
    if (!ueber)
    // DER BROWSER TRÄGT GENAU DIE EINE SEITE DER WERKBANK (4.12., `start --serie meister3`: Chrome stellte aus dem gehaltenen Profil die
    // Sitzung des alten Laufs wieder her — eine zweite Welt-Seite neben der neuen, zwei Welten auf EINER GPU): die Wurzel ist das
    // Profil (`serieOhneWiederkehr` vor dem Start: sauber beendet, Start ohne Wiederherstellung); was dennoch neben der Seite der
    // Werkbank steht — eine wiederhergestellte Seite, der leere Start-Tab —, schließt der Start und nennt es beim Namen
    for (const p of await browser.pages()) {
        if (p === page) continue;
        const url = p.url();
        await p.close().catch(() => {});
        if (url && url !== "about:blank") console.log(`[start] geschlossen: eine zweite Seite ${url} — der Browser trägt genau die eine Welt der Werkbank`); // prettier-ignore
    }
    if (DROSSEL > 1) {
        await (await page.target().createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: DROSSEL });
        console.log(`[drossel] Haupt-Faden ×${DROSSEL}`);
    }
    if (PIPELINE_VERZUG > 0) {
        await page.evaluateOnNewDocument((ms) => {
            const P = globalThis.GPUDevice && GPUDevice.prototype;
            if (!P) return;
            let schlange = Promise.resolve();
            for (const n of ["createRenderPipelineAsync", "createComputePipelineAsync"]) {
                const ur = P[n];
                P[n] = function (d) {
                    const p = ur.call(this, d);
                    const steht = schlange.then(() => p).then((x) => new Promise((ja) => setTimeout(() => ja(x), ms)));
                    schlange = steht.catch(() => {});
                    return steht;
                };
            }
        }, PIPELINE_VERZUG);
        console.log(`[drossel] jede asynchrone Pipeline +${PIPELINE_VERZUG} ms`);
    }
    if (ABRUF_VERZUG > 0) {
        await page.evaluateOnNewDocument(
            (ms, muster) => {
                const ur = globalThis.fetch;
                const trifft = new RegExp(muster || ".");
                globalThis.fetch = function (...a) {
                    const p = ur.apply(this, a);
                    if (!trifft.test(String(a[0] && a[0].url ? a[0].url : a[0]))) return p;
                    return p.then((r) => new Promise((ja) => setTimeout(() => ja(r), ms)));
                };
            },
            ABRUF_VERZUG,
            ABRUF_MUSTER
        );
        console.log(`[drossel] jeder Abruf der Seite${ABRUF_MUSTER ? ` /${ABRUF_MUSTER}/` : ""} +${ABRUF_VERZUG} ms`);
    }
    // DER ABBRUCH DER SEITE (welt-boot `seitenAbbruch`, w18-mensch-deckel): angelegt, solange die Seite ruht; der Leser ist der Rufer,
    // der vor seiner Antwort stirbt (`x-rufer`, unten) — die Zeile `[abbruch]` im Log nennt ihn
    abbrechen = await seitenAbbruch(page);
    kopfCdp = await page.createCDPSession();
    if (!ECHT) await page.setViewport(START_FENSTER);
    await page.exposeFunction("__spurAn", () => spur.an && spur.an());
    await page.evaluateOnNewDocument(WARTEN_SEITE); // die Seiten-Werkzeuge jeder Seite (`r`, sleep, das Warten), wie welt-boot
    await page.evaluateOnNewDocument(FALTE_INSTALL);
    await page.evaluateOnNewDocument(require("./lib/gesicht-proben.cjs").GESICHT_INSTALL); // die Proben der Iris (`bild --klasse …:kopf/`)
    await page.evaluateOnNewDocument(vramAbgriff);
    // DER AKT ÜBER DAS NEU-LADEN (die EINE Tür, unten): ein Akt, der die Seite neu lädt, bleibt ihr Akt — sein Name wandert über den
    // Speicher der Sitzung; `__bruchZeilen` liest das Bruch-Buch mit dem Akt jeder Zeile (Nummer · Autor · Befehl)
    await page.evaluateOnNewDocument(() => {
        try {
            window.__werkAkt = JSON.parse(sessionStorage.getItem("werkAkt") || "null");
        } catch {
            window.__werkAkt = null;
        }
        window.__bruchZeilen = () =>
            [...((window.r && window.r._bruchBuch) || new Map())].map(([k, e]) =>
                e && e.akt ? `${k} [Akt ${e.akt.nr} · ${e.akt.autor} · ${e.akt.was}]` : k
            );
    });
    // DER PIXEL-ZENSUS (`start --pixel`, scripts/lib/pixel-zensus.cjs): Deskriptor je Pipeline und Text je Modul ab Dokument-Start
    if (hat("pixel")) await page.evaluateOnNewDocument(require("./lib/pixel-zensus.cjs").PIXEL_INSTALL);
    // DIE GPU-FEHLER-LINSE (V-D7): jede WebGPU-Validierung mit Pass und Objekt beim Namen (scripts/lib/gpu-fehler.cjs).
    if (GPU_FEHLER) await page.evaluateOnNewDocument(GPU_FEHLER_INSTALL);
    if (START_ORT) await ortZug(page, START_ORT);
    page.on("load", () => {
        tauschSeitLaden.splice(0);
        weltTraegt.clear();
        welt.kopf = welt.ladeKopf = gitRuf("rev-parse", "HEAD").stdout.trim() || null;
        // auch an der echten Seite (`--echt --seite`: der Server des Baums, 4851 und der Meister): was der Baum beim Laden schmutzig trug, nennt
        // die Tür — eine Seite, die einen anderen Baum liest, trägt höchstens eine Datei zu viel (der Leser schließt dann aus, nie still ein)
        const kopf = gitRuf("rev-parse", "HEAD").stdout.trim();
        require("child_process").execFile("git", ["--no-optional-locks", "status", "--porcelain", "--untracked-files=no"], { cwd: root, maxBuffer: 1 << 24 }, (e, aus) => {
            for (const z of e ? [] : String(aus).split("\n")) {
                const datei = z.slice(3).trim().replace(/^.* -> /, "");
                if (!datei || FOLGE_OHNE_WELT.test(datei)) continue;
                let blob = null;
                try {
                    const buf = fs.readFileSync(path.join(root, datei));
                    blob = gitBlob(datei, buf);
                    if (!weltTraegt.has(datei)) weltTraegt.set(datei, buf.toString("utf8"));
                } catch {}
                tauschSeitLaden.push({ nr: null, autor: "laden", datei, seit: Date.now(), kopf, blob, amKopf: gitRuf("rev-parse", "-q", "--verify", `${kopf}:${datei}`).stdout.trim() }); // prettier-ignore
            }
        });
    });
    page.on("pageerror", (e) => fehler.push(fehlerText(e).split("\n")[0]));
    const diese = page;
    const dieser = browser;
    page.on("error", (e) => tod("ABSTURZ " + fehlerText(e)));
    page.on("close", () => tod("GESCHLOSSEN"));
    page.on("framenavigated", (f) => {
        if (f === diese.mainFrame()) tod("navigiert " + f.url());
    });
    // DER TOD RUFT DIE HEILUNG (`heilen`): der Riss des Browsers kommt an jedem Tod an — die Wache des Starters (welt-boot
    // `todesWache`) schließt ihn nach dem Absturz der Seite, ein Abschuss von außen trennt ihn selbst; nur der eigene, der jetzt trägt
    browser.on("disconnected", () => {
        tod("Browser getrennt");
        if (dieser === browser && heil.bereit && !heil.ende) void heilen(dieser.todGrund ? `ABSTURZ der Seite: ${dieser.todGrund}` : "der Browser riss ohne Abbau (der Prozess ist fort)", { browser: true });
    });
    // WebGPU-Validierung meldet sich nur als Konsolen-Fehler (kein pageerror) — die Wahrheit über schwarze Bilder.
    page.on("console", (m) => {
        if (/Destroyed texture|Destroyed buffer/.test(m.text())) zerstoert.n++;
        if (/TimestampQueryPool \[render\]: Maximum number of queries exceeded/.test(m.text())) stempelWarnung.n++;
        if (m.type() === "error" || /WebGPU|GPUValidation|Invalid/.test(m.text()))
            fehler.push(("[konsole] " + m.text()).split("\n").slice(0, 3).join(" | ").slice(0, 400));
        if (fehler.length > 200) fehler.splice(0, fehler.length - 200);
    });
    };
    await geburt();
    const loopAus = () => page.evaluate("__loop()"); // die Welt steht zwischen den Befehlen
    // ein Seiten-Werkzeug beim Namen (`window[name](k)`)
    const seite = (name, k) => page.evaluate((n, k) => window[n](k), name, k);
    const lade = async (nav) => {
        boot.ladungen++;
        if (OHNE_WELT) return void (await page.goto(LEER_SEITE));
        const basis = ECHT ? ECHT_SEITE : `http://127.0.0.1:${SEITEN_PORT}`;
        await (nav ||
            page.goto(`${basis}/index.html${HOLZ ? `?holz=${HOLZ}` : ""}`, {
                waitUntil: "domcontentloaded",
                timeout: 60000,
            }));
        // DIE WELT LIEGT VORN (koordinator 4.12.: nach dem Schließen einer Geister-Seite lag ein leerer Tab vorn — die Welt bekam 8 min
        // kein Bild, `requestAnimationFrame` steht in einem verdeckten Tab, ein Tausch der Folge hielt die Tür 484 s): jede Ladung holt sie
        await page.bringToFront();
        await einrichten();
    };
    // DIE WERKZEUGE DER SEITE (nach jedem Laden; die Übergabe richtet sie in der LEBENDEN Seite neu ein — der neue Tür-Code lebt ohne Laden)
    const einrichten = async () => {
        // DIE SEITE IST BEREIT, WENN IHR MOTOR STEHT (Koordinator 5.12.: die GTX 4490 stand nach `/reload` tot, jede eval warf „THREE
        // is not defined“): das Modul `vendor/three-bootstrap.js` setzt `window.THREE` vor jedem defer-Buch (WHATWG: Module vor defer,
        // beide vor DOMContentLoaded) — fehlt THREE hier, lud es nicht und kein Buch des Stamms lebt. Die Ladung bricht beim Namen
        // samt dem Wurf des Browsers, statt eine Seite ohne Motor als geladen zu melden; der Herzschlag heilt sie (`gebrochen`)
        if (await page.evaluate(() => typeof THREE === "undefined"))
            throw new Error(`BOOT GEBROCHEN: THREE fehlt nach dem Laden der Seite — vendor/three-bootstrap.js lud nicht${fehler.filter((z) => /three|bootstrap|module|Modul|net::/i.test(z)).slice(-2).map((z) => ` · ${z}`).join("")}`); // prettier-ignore
        for (const i of [AUSGABE_INSTALL, LL.LINSEN_INSTALL, ZAEHLER_INSTALL, BAND.EINSCHWING_INSTALL, FLUSS_INSTALL, DIAET.DIAET_INSTALL, SICHT.SICHT_INSTALL])
            await page.evaluate(i);
        // DIE LEBENDE WELT (`welt.lebt`, die Folge sagt es): die Seite weiß es selbst — `__weltStehtNach` wartet dann nie auf Ruhe
        await page.evaluate((l) => void (window.__weltLebt = l), !!welt.lebt);
        // DER TAKT DER WERKBANK: die Bühne, der Ort und ein Takt des Loops (ein Wurf des Loops bricht die Probe nicht), sein
        // Versprechen ist das nächste Bild — wer im Schritt der Seite taktet (Ort, Band, Albedo-Tafel), wartet darauf, nie an der
        // Wanduhr (Lehre 26; bis 31.10. schliefen Band und Tafel je Takt 50 ms, der Ort trug denselben Takt als Zwilling); dazu die
        // ungebauten Werke in der Mesh-Zone (`architectureCullingRadius` um den Spieler)
        await page.evaluate(() => {
            // DER LOOP der Werkbank: an (der Spiel-Loop über rAF) oder aus (die Welt steht zwischen den Befehlen)
            window.__loop = (an, r = anazhRealm) => r.state.renderer.setAnimationLoop(an ? (t) => r._gameLoopTick(t) : null);
            window.__werkTakt = () => {
                try {
                    __buehne();
                    if (window.__ortSchritt) __ortSchritt();
                    r._gameLoopTick(performance.now());
                } catch (e) {
                    window.__werkWurf = String((e && e.message) || e); // der Wurf beim Namen (Leser: `folge`) — er bricht die Probe weiter nicht
                }
                return new Promise(requestAnimationFrame);
            };
            window.__ungebaut = (r = anazhRealm, st = r.state, pm = st.playerMesh.position) =>
                (st.architectures || []).filter(
                    (e) =>
                        (e.position.x - pm.x) ** 2 + (e.position.z - pm.z) ** 2 <= (st.architectureCullingRadius || 0) ** 2 &&
                        !r._archIsRendered(e)
                ).length;
        });
        // dazu die Orte aus der Welt (`__weltOrt`: eben · hang · hangfuss · ufer — der Wasser-Ort der Soll-Tafel, K63-n4)
        for (const i of [`window.__tierZahl = ${tierZahl};`, STAND.STAND_INSTALL, require("./lib/welt-orte.cjs").WELT_ORTE_INSTALL, ZL.ZERLEGE_INSTALL, SK.SHADER_INSTALL, ZZ.ZIEL_INSTALL, HL.HAENGER_INSTALL])
            await page.evaluate(i);
        // DIE SEITE IST GELADEN, WENN IHR ERSTES BILD DIE KETTE ENTSCHIED (w18-grund-post): die Post-Kette entsteht erst im ersten
        // gezeichneten Bild (`_ensurePostProcessing` in `_loopRender`), und `loopAus` hält die Welt danach still. Bis hier galt die Seite
        // mit dem Backend als geladen — vor ihrem ersten Bild: nach `/reload` stand die Kette in 2 von 3 Ladungen nie (Radeon 94d9c5a6,
        // die Tür der Grundstellung), und die Sitzung endete an „zeichner.postKette fort“ (GTX und Radeon, 102 von 113 Stationen
        // UNGEMESSEN). Gewartet wird, bis das Spiel die Kette gebaut hat — oder seine Weiche sie fallen ließ (`postProcessingFailed`)
        // oder das Gerät verloren ist: beides nennt danach die Zeichenkette der Sitzung beim Namen, nie hängt die Ladung daran (alle
        // drei setzt erst der bereite Renderer)
        await page.evaluate(() => __weltDa(() => st.postProcessing || st.postProcessingFailed || st._deviceLost));
        if (GPU_FEHLER) await page.evaluate(GPU_FEHLER_OBJEKT);
    };
    if (!UEBERGABE) {
        await lade();
        if (!OHNE_WELT) await loopAus();
    } else if (!OHNE_WELT) {
        welt.lebt = await page.evaluate(() => !!window.__weltLebt); // ihr Wort gilt weiter (die Folge sagte es der alten Tür)
        await einrichten();
    }

    // DER ORT (spec/profiband/haushalt.json `messorte`): mit `--ort` steht der Spieler am Ort und blickt in seine Richtung,
    // der Dorf-Zug folgt dem Ort, und der Ort-Takt läuft in JEDEM Takt der Werkbank (`__ortSchritt`). Ohne `--ort` bleiben
    // Zug und Blick, der Ort-Takt ist leer.
    // Der Ort, an dem die Werkbank zuletzt umstellte (`umstellen --ort`) — die Albedo-Tafel nennt ihn.
    let aktOrt = null;
    // DER STAND dieser Aufstellung ([x, z], wie `umstellen` ihn meldet): an einem Ort mit Pose aus dem Plan (`ortPose`) der Messort
    // der Band — die Spec trägt dort keinen (stadt) oder nur den Start (dorf), `/band` las `ort.spieler` und brach (w27-ort-pose)
    let aktStand = null;
    // DIE SICHT des gestellten Orts: Ego oder Third-Person — der Ort wird in ihr aufgestellt, die Band richtet die
    // Ratsche dieses Orts × Geräts × Sicht.
    let aktSicht = null;
    // DIE STICHPROBE DES JS-HEAPS (`/puffer` mit `stichprobe`, draw-zaehler `heapStichprobe`): EINE offene Sitzung — ein Ablösen
    // beendete das Sampling
    let stichCdp = null;
    // DIE WELT DES ORTS (Toggle-Ort, haushalt.json `welt`): die Prüfbühne ist eine geborene Welt — sie betritt die
    // Seite wie im Spiel durch DIE TÜR (`importWorldBeside` mit `reload`: Sperre, Zeiger, Wechsel am Ort). Steht die Seite schon in ihr
    // (derselbe slug), bleibt sie; ein Import, der nicht greift, oder eine Seite, die danach in einer anderen Welt steht, bricht laut.
    const weltDesOrts = async (ort) => {
        const json = jsonLesen(path.join("spec", ort.welt));
        const slug = json.worldMeta?.slug;
        if (!slug) throw new Error(`Messort ${ort.id}: die Welt ${ort.welt} trägt keinen worldMeta.slug`);
        const steht = () => page.evaluate((s) => st.worldMeta?.slug === s, slug);
        if (await steht()) return { slug, neu: false };
        // DIE ANKUNFT WIE IM SPIEL: die Ziel-Welt kommt mit laufendem Takt an (der Neuladen bootete die Seite mit ihm bis
        // `loopAus`), bis ihr Genesis-Ort steht — erst ihr Takt am Ankunfts-Ort setzt ihn (`_tickGenesisOrt`: jedes Tor des Plans
        // auf seinem Slot, `worldMeta.genesisOrt.steht`); mit ruhendem Takt stand die Prüfbühne ohne ihn (nur ihre 7 Prüfkörper,
        // die Nah-Deckung der Aufnahme fand keine Instanz-Gruppe)
        const res = await page.evaluate((j) => {
            const x = r.importWorldBeside(j, { reload: true });
            return x?.ok ? (__loop(1), { id: x.worldId }) : { fehler: JSON.stringify(x).slice(0, 200) };
        }, json);
        if (res.fehler)
            throw new Error(`Messort ${ort.id}: die Welt ${ort.welt} ließ sich nicht importieren (${res.fehler})`);
        // DER HAKEN DES START-ORTS (w4-proben-tempo, 30.10.): `start --ort <ohne Dorf-Zug>` legt `__anazhAutoSettlement = false` vor JEDE
        // Ladung — in der Ziel-Welt lebte der Dorf-Takt darum nie, und mit ihm nie ihr Genesis-Ort (`_dorfTaktLebt` in `_tickGenesisOrt`,
        // stamm/siedlung-ort.js:2776): die Ankunft wartete ohne Frist (die Sitzung bootet seit 30.10. mit `--ort wiese`; schatten.K1#1 GTX
        // 379e5f56 ≥ 90 s „zuletzt: fenster“, swiftshader 28 min ohne Ring). Die Ankunft hebt ihn wie im Spiel, bis der Ring steht; den
        // Zug des Orts stellt danach `umstellen` (die Bühne: dorfZug false)
        await lade(
            page.evaluate(() => {
                delete window.__anazhAutoSettlement;
                return __weltDa(() => st.worldMeta.genesisOrt?.steht);
            })
        );
        await loopAus();
        if (!(await steht())) throw new Error(`Messort ${ort.id}: nach dem Wechsel steht die Seite nicht in ${slug}`);
        return { slug, neu: true, id: res.id };
    };
    // DIE REISE DES ORTS (haushalt.json `reise`, kultur-aus-klima): der Ort liegt an einer anderen Stelle des Planeten der Welt — die
    // Werkbank spricht den Satz des Spielers („reise <Breite> <Länge>“) durch die EINE Tür der Konsole (`_chatDispatchLegacyCommand`:
    // der Planet-Faden rechnet den Ort, `_reiseBetreten` gebiert seine Welt, der Wechsel am Ort), wie im Spiel; die Welt des Orts ist eine
    // Funktion von Samen, Lage und VERSION, nie eine Hand-Pose. Steht die Seite schon an ihm, bleibt sie. Antwortet der Satz mit Meer, der
    // Form oder einer Absage, oder steht die Seite danach an einem anderen Ort, bricht die Aufstellung laut.
    const reiseDesOrts = async (ort) => {
        const [b, l] = ort.reise.split(/\s+/).slice(1).map((s) => Math.round(Number(s.replace(",", ".")) * 100) / 100);
        const da = () => page.evaluate(([b, l]) => { const t = r._gelaende().ort.teil; return !!t && t.breite === b && t.laenge === l; }, [b, l]); // prettier-ignore
        if (await da()) return { satz: ort.reise, neu: false };
        const res = await page.evaluate(async (satz) => {
            const aus = [];
            __loop(1);
            r._chatDispatchLegacyCommand(satz, null, (z) => aus.push(z));
            await __weltDa(() => aus.length > 0);
            const zeile = aus.map((z) => (Array.isArray(z) ? z[0] : String(z))).join(" · ");
            if (!aus.some((z) => Array.isArray(z) && z[0] === "chat.befehl.reise.ziel")) return { fehler: `${zeile} ${JSON.stringify(aus).slice(0, 300)}` };
            if ((await r.erwacht) === false) return { fehler: "die Welt des Orts erwacht nicht" };
            await __weltDa(() => r.state.voxelWorkerReady);
            const t = r._gelaende().ort.teil;
            return { zeile, welt: r.state.worldMeta.worldId, saat: r.state.worldMeta.seed, ort: t && [t.breite, t.laenge] };
        }, ort.reise);
        await loopAus();
        if (res.fehler) throw new Error(`Messort ${ort.id}: „${ort.reise}“ kam nicht an — ${res.fehler}`);
        if (!(await da())) throw new Error(`Messort ${ort.id}: nach „${ort.reise}“ steht die Seite bei ${res.ort}, nicht bei ${b} ${l}`);
        return Object.assign({ satz: ort.reise, neu: true }, res);
    };
    // Der Adapter-Text des Geräts (WebGPU `adapterInfo`: Hersteller · Architektur · Beschreibung) — EIN Leser für Albedo und Band.
    const geraetInfo = () =>
        page.evaluate(async () => {
            const a = navigator.gpu ? await navigator.gpu.requestAdapter() : null;
            const i = a?.info ? a.info : null;
            return i ? [i.vendor, i.architecture, i.description].filter(Boolean).join(" ") : null;
        });
    const umstellen = (x, z, o) =>
        page.evaluate(
            async (x, z, o) => {
                // DER ANKER des Orts (haushalt.json `anker`): die Stamm-Methode nennt, wo der Ort in DIESER Welt steht —
                // steht er mehr als 1 m neben dem Spieler-Platz der Spec, bricht die Aufstellung laut ab (sonst urteilte
                // die Messung über einen leeren Rand).
                if (o?.anker) {
                    const a = r[o.anker]();
                    if (!a || !Number.isFinite(a.x) || !Number.isFinite(a.z) || Math.hypot(a.x - x, a.z - z) > 1)
                        throw new Error(
                            `Messort ${o.ort}: der Anker ${o.anker} steht bei ${a ? a.x + " " + a.z : "?"}, der Ort bei ${x} ${z} — ` +
                                "der Ort wandert mit der Welt (spec/profiband/haushalt.json)"
                        );
                }
                window.__ortTakt = o?.takt || [];
                // die Zeit des Orts (unten, nach den Worten) — bis dahin hält die Bühne Mittag, Sonne und Sommer
                window.__ortZeit = null;
                // DIE STELLGRÖSSEN des Orts (Toggle-Ort, haushalt.json `stell`): der Regler hält sie je Takt fest — sonst
                // wanderten Lade-Ring (und mit ihm der Laub-Rand, `_laubRand`) je Sitzung (der Ring wächst nur bei Kopfraum und vollem Ring,
                // `_activeRingRadius`) und mit ihnen die Bank. `ring` setzt Ziel UND aktiven Ring, wie der Null-Renderer es tut.
                const FELD = {
                    architectureCullingRadius: ["architectureCullingRadius"],
                    dichte: ["_foliageDensityScale"],
                    perfTargetMs: ["perfTargetMs"],
                    ring: ["chunkRingRadius", "_activeRingRadius"],
                };
                const stell = o?.stell || null;
                for (const k of Object.keys(stell || {}))
                    if (!FELD[k])
                        throw new Error(
                            `Messort ${o.ort}: unbekannte Stellgröße „${k}" (${Object.keys(FELD).join(", ")})`
                        );
                window.__ortStell = stell
                    ? () => {
                          for (const [k, v] of Object.entries(stell)) for (const f of FELD[k]) r.state[f] = v;
                      }
                    : null;
                window.__ortSchritt = () => {
                    if (window.__ortStell) __ortStell();
                    const pm = r.state.playerMesh.position;
                    for (const m of window.__ortTakt) r[m](pm);
                };
                if (window.__ortStell) __ortStell();
                if (o && Number.isFinite(o.gier)) {
                    r.state.yaw = o.gier;
                    r.state.pitch = 0;
                }
                // DIE GRÜNDUNG (haushalt.json `gruendung`, die Stadt): Same und Größe aus dem Wort, der Ort am Anker der Spec (bis w25-stadt-takt-3 sprach der Spieler sein Wort am Anlauf mit dem Blick des Orts, wie im
                // Spiel (Chat)) — die Siedlung steht danach am Anker der Spec (±1 mm, sonst laut: die Ort-Wahl wanderte mit der Welt; der
                // Richter des Verkehrs stellt die Stadt genau dorthin — bis w12-verkehr ±1 m, und 0,28 m daneben stand eine andere
                // Stadt: 295 statt 300 Häuser, vier statt einer Wende, gate:fahr-leben --verkehr GRÜN, die Radeon 7 von 20); eine Welt,
                // die sie trägt, gründet nicht neu. Die Bahn des Orts (`bahn`, die Hauptgasse) liegt Meter für Meter auf ihrem Weg (`_aufWeg`).
                const g = o?.gruendung;
                const zellen = () => Object.values(r.state.worldMeta.settlementCells || {});
                const steht = () =>
                    !!g && !!zellen().find((c) => String(c.seed) === g.wort.split(" ")[1] && Math.hypot(c.x - g.anker[0], c.z - g.anker[1]) <= 1e-3);
                // DER ANLAUF (haushalt.json `anlauf`): dort steht der Spieler zuerst und schwingt ein — er gründet die Stadt, der Zug baut
                // kein Haus auf ihm, eine Stadt erwacht erst, wenn er naht —, dann steht er am Ort: am Boden oder auf dem Dach (`dach`, m).
                // DER ANLAUF GRÜNDET, ER MISST NICHTS (Runde 4 GTX an 6066c757: 5 von 21 Stationen an stadt-voll „Frist der Probe 64 s
                // gerissen“ ohne eine Zeile): die Sitzung stellt vor dem Deckel um (punkte.cjs probeOrt), die Probe ruft `K.messort` noch
                // einmal, und je Ruf ging der Spieler 437 m vor die STEHENDE Stadt — ihr Verkehr fiel (nearM 260 m) und wuchs neu: Ruf 2
                // 74,2 s (die Welt am Anlauf 13,8 · der Verkehr 20,1 · die Welt an der Pose 38,9), Ruf 1 124,5 s. Steht die Stadt des Orts
                // schon an ihrem Anker, tritt der Spieler gleich an ihn; der Verkehr und die Pose warten unten wie nach dem Anlauf
                const gegruendet = steht();
                const a = gegruendet ? g.anker : o?.anlauf || [x, z];
                r.state.playerMesh.position.set(a[0], r._voxelSurfaceY(a[0], a[1]) + 1.8, a[1]);
                window.__ortBahn = o?.bahn || null;
                if (g) {
                    // DER SPIELER STEHT SICHER, BEVOR ER SPRICHT (koordinator 4.12.): am Anlauf wartet das Wort, bis der Boden um ihn
                    // gebaut ist (der innere Ring, `_builtRingRadius` ≥ 1), dann tritt er neu auf den Grund — bis hier sprach er im
                    // ersten Takt am Anlauf, über einem Boden, den `_voxelSurfaceY` noch aus der Ferne las, und fiel oder stand im Hang
                    if (!steht()) {
                        await __gebautNach(`Messort ${o.ort}: der Boden am Anlauf vor dem Wort`, {
                            fertig: () => r._builtRingRadius() >= 1,
                            takt: __werkTakt,
                            max: 1800,
                            warum: () => `der Ring steht bei ${r._builtRingRadius()}`,
                        });
                        r.state.playerMesh.position.set(a[0], r._voxelSurfaceY(a[0], a[1]) + 1.8, a[1]);
                    }
                    if (!steht()) {
                        // DIE STADT AM ANKER DER SPEC, nie am Fenster (w25-stadt-takt-3): das Wort ohne Ort misst den Anker vor dem
                        // Spieler durch den Bildwinkel der Welt-Kamera (`_siedlungsAnker`, fov × Seitenverhältnis) — das Fenster des
                        // Windows-Läufers rückte die Stadt um 5,3 mm (GTX 048c472e: 662,7171/422,3055 statt 662,7200/422,3099), und
                        // jede Probe am Ort stand still. Gegründet wird mit dem Ort des Ankers, wie der Richter des Verkehrs
                        // (fahr-proben `verkehr`); ein Wunsch-Ort, der den Spieler nicht berührt, bleibt, wie er ist.
                        const [, seed, nH] = g.wort.split(" ").map(Number);
                        // DER AKT IST DIE BEREIT-BEDINGUNG (w27-ort-pose): die Probe wartet auf sein Versprechen (`spawnSettlement`,
                        // Buch · Export · Ort-Wahl im Faden · Zug), dann urteilt sie mit den Zellen. Bis hier zählte ein Deckel jeden
                        // Gang ohne Takt (120 × 250 ms): 30 s Wanduhr, und die GTX 1050 brauchte länger — „DER BAU STEHT NICHT: die
                        // Gründung nach 120 Takten" an stadt und stadt-voll (78d37554, 41 s); davor zählte er nur stille Gänge (900 s).
                        // Das Gesetz der Siedlung im Buch zuerst (wie der Richter des Verkehrs): sonst gab der Akt nach seiner Frist
                        // (45 s) an der kalten GTX 1050 ohne Stadt auf
                        await __weltDa(() => AnazhRealm._siedlungGesetz());
                        await r.spawnSettlement({ verlangt: "human", seed, nH, position: { x: g.anker[0], y: 0, z: g.anker[1] } });
                    }
                    if (!steht())
                        throw new Error(`Messort ${o.ort}: „${g.wort}" steht nicht am Anker ${g.anker} (${JSON.stringify(zellen())})`);
                }
                if (o) window.__anazhAutoSettlement = o.dorfZug; // der Zug des Orts (haushalt.json `dorfZug`)
                if (o?.kamera) r.setCameraMode(o.kamera);
                // DIE ZEIT DES ORTS (haushalt.json `zeit`, messort-zeit): eine Szene ist ein Ort mit Uhr, Tag und Wetter, und dies ist ihr
                // EINER Leser. Er spricht sie mit den Worten des Spielers (band-urteil `ortZeitWorte`): die Sätze gehen durch den Chat
                // (`processChatCommand` → DSL, Quelle „human“), der Tag durch den Welt-Akt `set_season` (das Programm der Welt-KI zum
                // Wort „fruehling“). Der Halt der Messung (`_messHalt`) verweigert jeden Welt-Akt und jedes Wetter-Wort: er weicht nur
                // für die Worte, wie in der Bühne (`__wetterSetzen`), und der Übergang des Wetters fällt. Dann prüft der Leser die
                // Welt, nie die Worte: Uhr, Wetter und Saison, die sie nahm, gegen die Zeit des Orts — sonst bricht er laut. Die Bühne
                // hält danach, was die Welt nahm (`__ortZeit`, ausgabe-aufnahme `buehne`), je Takt und in jedem Bild. NACH DEM SPRUNG
                // DER UHR WARTET ER, BIS DAS BILD STEHT: der Himmel der neuen Stunde frisch (wie `__weltStehtWarten` vor dem Schuss),
                // und das Einschwingen unten wartet auf das Licht des Orts (`_bildSichtSteht` in `_weltSteht`) — sonst trüge die
                // Belichtung die Stunde davor, und der Boden brennt aus.
                let zeit = null;
                if (o?.zeit) {
                    const Z = o.zeit;
                    for (const s of Z.saetze)
                        if (!r.parseChatToDsl(s)) throw new Error(`Messort ${o.ort}: „${s}“ ist kein Satz des Spielers (zeit)`);
                    const halt = st.weatherEffectTime;
                    st.weatherEffectTime = 0;
                    const log = [];
                    try {
                        for (const s of Z.saetze) r.processChatCommand(s);
                        for (const a of Z.akte) log.push(...(r.dslRun(a, { source: "human" })?.log || []));
                    } finally {
                        st.weatherEffectTime = halt;
                        window.__wetterHalten();
                    }
                    window.__uebergangFaellt(r);
                    const soll = {
                        uhr: Z.soll.uhr,
                        wetter: r.parseChatToDsl(`setze wetter ${Z.soll.wetter}`).program[1],
                        saison: AnazhRealm.JAHRESZEITEN[String(Z.soll.tag).toLowerCase()],
                    };
                    const ist = { uhr: st.timeOfDay, wetter: st.weather, saison: st.season };
                    const bruch = Object.keys(soll)
                        .filter((k) => (k === "uhr" ? !(Math.abs(ist.uhr - soll.uhr) <= 1e-9) : ist[k] !== soll[k]))
                        .map((k) => `${k} ${ist[k]}, der Ort will ${soll[k]}`);
                    if (bruch.length)
                        throw new Error(`Messort ${o.ort}: die Zeit steht nicht — ${bruch.join(" · ")} (Log ${JSON.stringify(log).slice(0, 300)})`);
                    window.__ortZeit = ist;
                    r._applyDayNightToScene();
                    await r._himmelFrisch();
                    r._applyDayNightToScene();
                    zeit = Object.assign({ worte: [...Z.saetze, ...Z.akte.map((a) => JSON.stringify(a))] }, window.__ortZeit);
                }
                // eingeschwungen, wenn der Ring an seinem Ziel gebaut ist, dann DIE WELT STEHT (A9, `__weltStehtNach` hält den Regler) —
                // in Bau-Ereignissen, nie an der Wanduhr. Der Ort schwingt unter REGLER VOLL ein (die Bedingung der Messung, E): der Ring
                // steht an seinem Ziel, gehalten wie `stell.ring`, nie nach der Last der Nachbarn auf der geteilten GPU (A9, Mess-Wiese:
                // Ring 2 statt 4, boden-nah 2,391 statt 1,814 — die nahen Kronen fehlten)
                const ziel = stell?.ring ? stell.ring : Math.min(12, st.chunkRingRadius || 4);
                const decke = st.perfTargetMs;
                st.perfTargetMs = 1000;
                // DER TAKT DES ORTS geht im Schritt der Seite (der Takt der Werkbank und sein Bild, `__werkTakt`; bis 31.10. sein eigener
                // Zwilling) — bis 30.10. schlief er 50 ms je Takt: an der Radeon (Mess-Sitzung, Ort wiese) waren 27–30 s von 40–48 s
                // Ring-Zeit dieser Schlaf (537–607 Takte × 50 ms), nicht das Streaming; die Ankunft des Spielers geht im Bild-Takt
                const takt = () => {
                    if (st._activeRingRadius < ziel) st._activeRingRadius = ziel;
                    return __werkTakt();
                };
                let takte;
                try {
                    takte = await __gebautNach(`Messort ${o ? o.ort : `${x} ${z}`}: der Ring ${ziel}`, {
                        fertig: () => r._builtRingRadius() >= ziel,
                        takt,
                        max: 1800,
                        warum: () => `der Ring steht bei ${r._builtRingRadius()}`,
                    });
                    takte += await __weltStehtNach(takt);
                    // die Bahn der Gründung erst, wenn die Welt am Anlauf steht: der Zug legt die Wege der Stadt nach ihrem Gedächtnis
                    const k = (g && o.bahn) || [];
                    for (let i = 1; i < k.length; i++)
                        for (let s = 0, l = Math.hypot(k[i][0] - k[i - 1][0], k[i][1] - k[i - 1][1]); s <= l; s++) {
                            const x = k[i - 1][0] + ((k[i][0] - k[i - 1][0]) * s) / l, z = k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * s) / l;
                            if (!r._aufWeg(x, z, 0)) throw new Error(`Messort ${o.ort}: die Bahn verlässt die Gasse bei ${x.toFixed(1)} ${z.toFixed(1)}`);
                        }
                    // DIE STADT STEHT, BEVOR DIE POSE FRAGT (w27-ort-pose-voll): `_ortPose` bricht beim Namen, solange der Verkehr
                    // einer städtischen Siedlung nicht steht — er entsteht mit ihrer Liste, wenn der Spieler naht (`_tickBewohner`,
                    // binnen `nearM` 260 m; der Anlauf liegt 264 m vor stadt und 437 m vor stadt-voll). Der Ort tritt an den Anker
                    // seiner Gründung, bis jede städtische Siedlung im Nah-Ring ihren Verkehr trägt. Bis hier fragte der erste Gang
                    // vom Anlauf: die Pose kam ohne Spur (die Mitte des Platzes), dort weckte der Spieler die Stadt, und erst der
                    // zweite Gang sah die Spur — still
                    if (o?.ortPose) {
                        // DER ORT IST EINE FUNKTION DES PLANS, NICHT DES WACHEN STANDS (fluss 2, 4.12.: `umstellen --ort dorf` aus 1,8 km brach mit
                        // „_ortPose: keine Siedlung binnen 200 m um -1168 -652“ — die Siedlung wacht erst, wenn der Spieler naht,
                        // `_tickBewohner`): der Spieler tritt an den Anker (die Gründung oder der Ort der Spec), und der Ort wartet im
                        // Takt der Welt, bis die Siedlung dort wacht; erst dann fragt die Pose
                        const a = g ? g.anker : [x, z];
                        r.state.playerMesh.position.set(a[0], r._voxelSurfaceY(a[0], a[1]) + 1.8, a[1]);
                        const wach = () => [...(r._bewohnerSiedlungen || new Map()).values()].some((S) => !S.gemeldet && Math.hypot(S.ox - a[0], S.oz - a[1]) < 200); // prettier-ignore
                        takte += await __gebautNach(`Messort ${o.ort}: die Siedlung am Anker`, {
                            fertig: wach,
                            takt,
                            max: 1800,
                            warum: () => `keine wache Siedlung binnen 200 m um ${a.map((v) => Math.round(v)).join(" ")}`,
                        });
                        const [p, nah] = [r.state.playerMesh.position, AnazhRealm.AUTO_SETTLEMENT.nearM];
                        const schlaeft = () =>
                            [...(r._bewohnerSiedlungen || new Map()).values()].filter(
                                (S) => S.plan.staedtisch && !S.verkehr && Math.hypot(S.ox - p.x, S.oz - p.z) <= nah
                            );
                        takte += await __gebautNach(`Messort ${o.ort}: der Verkehr der Siedlung`, {
                            fertig: () => !schlaeft().length,
                            takt,
                            max: 1800,
                            warum: () => `ohne Verkehr im Nah-Ring: ${schlaeft().map((S) => S.key).join(", ")}`,
                        });
                    }
                    // DIE MENGE STEHT, BEVOR DER ORT STEHT (Koordinator 4.12. 01:50, A's Leser `_bewohnerMengeSteht`): ein Messort, dessen
                    // Bild Bewohner verlangt (`imBild.bewohner`), steht erst, wenn jede Siedlung mit Plan binnen `nearM` um seinen Anker
                    // ihre Menge trägt — Liste, Werk und Leute wie `_weltOffen` sie zählt. Gefragt im Takt der Welt, kein Schlaf, kein
                    // Sekunden-Deckel (der Deckel zählt nur Gänge, in denen weder die Welt noch eine nahe Menge Arbeit offen hat). Bis hier las stadt-voll gleich nach
                    // dem Umstellen: absicht#1, absicht#2 und generationen#1 „keine Bewohner am Messort“ (die Liste stand 150–190 s nach
                    // Loop-an, die Leute ≈ 400 s danach)
                    if (o?.imBild?.bewohner) {
                        if (typeof r._bewohnerMengeSteht !== "function") throw new Error(`Messort ${o.ort}: der Leser r._bewohnerMengeSteht fehlt`);
                        const [a, nah] = [g ? { x: g.anker[0], z: g.anker[1] } : r.state.playerMesh.position, AnazhRealm.AUTO_SETTLEMENT.nearM];
                        const nahe = () =>
                            [...(r._bewohnerSiedlungen || new Map()).values()].filter((S) => S && S.plan && Math.hypot(S.ox - a.x, S.oz - a.z) <= nah);
                        const offen = () => nahe().filter((S) => !r._bewohnerMengeSteht(S));
                        takte += await __gebautNach(`Messort ${o.ort}: die Menge der Siedlung`, {
                            fertig: () => nahe().length > 0 && !offen().length,
                            takt,
                            max: 1800,
                            // ein Gang zählt nicht, solange an einer nahen Menge gearbeitet wird (Liste im Werk, Leute in der Ankunft)
                            offen: () => offen().some((S) => S.listeWerk || S.liste),
                            warum: () => (nahe().length ? `die Menge steht nicht: ${offen().map((S) => S.key).join(", ")}` : `keine Siedlung mit Plan binnen ${nah} m`),
                        });
                    }
                    // DIE POSE AUS DEM PLAN (`ortPose`, w27-ort-pose): der Ort steht auf dem Platz seiner Siedlung und blickt auf
                    // ihren ersten freien Bau (`_ortPose`) — gerechnet hier, nie eine Zahl der Spec. IN ZWEI GÄNGEN: der Bestand der
                    // Welt um den Platz (`_blockerUmPlatz`) ist erst gebaut, wenn der Spieler dort steht — der zweite Gang
                    // fragt den Blick am Platz neu (nur noch den Blick: die Spur steht seit dem Warten oben schon im ersten, der
                    // Stand beider Gänge ist derselbe). Ohne Siedlung, Platz, Verkehr oder freien Bau bricht der Stamm beim Namen
                    for (let gang = o?.ortPose ? 2 : 1; gang--; ) {
                        // DIE POSE WARTET AUF IHREN STAND (w28-stadt-grammatik): das Gesetz der Pose sagt selbst, welcher Bruch mit dem
                        // Takt der Welt vergeht (`_ortPose` wirft ihn mit der Marke `warten`: der Verkehr steht noch nicht · an der
                        // Trasse trägt die Route keines fahrenden Wagens gerade einen Stand — in der geschlossenen Bauflucht der Stadt
                        // nicht an jedem Meter). Jeder Gang wartet bei JEDER Regel Takt um Takt genau auf diese Marke und fragt dann
                        // ohne einen Takt dazwischen; ein Bruch ohne Marke wirft sofort beim Namen, der Deckel nennt den letzten
                        // Grund. Bis hier fragte der Ort an der Trasse, sobald EIN Wagen fuhr (ein Stellvertreter): am Messort stadt
                        // brach er mit „kein Stand an der Trasse (1 Wagen in Fahrt von 9)“, 41 Takte später trug die Pose
                        if (o?.ortPose) {
                            let grund = "";
                            takte += await __gebautNach(`Messort ${o.ort}: der Stand der Pose`, {
                                fertig: () => {
                                    try {
                                        r._ortPose(g ? g.anker : [x, z], o.ortPose);
                                        return true;
                                    } catch (e) {
                                        if (!e.warten) throw e;
                                        grund = e.message;
                                        return false;
                                    }
                                },
                                takt,
                                max: 1800,
                                warum: () => grund,
                            });
                        }
                        var P = o?.ortPose && r._ortPose(g ? g.anker : [x, z], o.ortPose);
                        if (P) [x, z, r.state.yaw, r.state.pitch] = [P.x, P.z, P.gier, P.nick || 0]; // der Nick der Pose (trasse: über die Dächer der Wagen, die dem Auge entgegenfahren)
                        if (o?.anlauf || P) {
                            // DIE HÖHE DES DACHS AUS DER LESUNG DER STATION (Koordinator 4.12. 02:45; die Hand-Zahl 186 m stand unter
                            // B's neuem Turm 28 m zu tief, Träger 122,07): `dach` ist eine Zahl oder die Quelle `{ quelle: "turm", zelle }`
                            // — die Traufe des höchsten Turms des Orts, `_fernOrt(zelle).turm.dachY` (begehbar: das Flachdach), dieselbe
                            // Lesung wie mensch.stadt.vertikal S2; der Spieler tritt auf seinen Turm (turm.x/z). Fehlt sie: Bruch beim Namen
                            let dach = o.dach;
                            if (dach && typeof dach === "object") {
                                const q = dach;
                                const t = q.quelle === "turm" && q.zelle ? (await r._fernOrt(q.zelle))?.turm : null;
                                dach = t ? t.dachY : NaN;
                                if (!Number.isFinite(dach) || !Number.isFinite(t.x) || !Number.isFinite(t.z))
                                    throw new Error(`Messort ${o.ort}: das Dach der Quelle fehlt (${JSON.stringify(q)} → ${t ? `turm ${t.x}/${t.z} dachY ${t.dachY}` : "kein Turm"})`);
                                [x, z] = [t.x, t.z];
                            }
                            r.state.playerMesh.position.set(x, dach ? dach + AnazhRealm.PLAYER_FOOT_OFFSET : r._voxelSurfaceY(x, z) + 1.8, z);
                            takte += await __weltStehtNach(takt);
                            // der Träger der Kapsel (`_stepCharacter`): steht der Spieler auf dem Bau in der Höhe des Dachs? DAS DACH WARTET
                            // AUF SEINEN TRÄGER im Takt der Welt (4.12. c9120327: der Spieler fiel durch den Turm auf den Grund, Träger 116,15,
                            // ohne Struktur — die Kiste des Dachs stand noch nicht): bis sie trägt, tritt er je Takt neu auf die Höhe des Dachs;
                            // trägt sie nie, wirft der Deckel beim Namen
                            if (dach)
                                takte += await __gebautNach(`Messort ${o.ort}: das Dach bei ${dach} m`, {
                                    fertig: () => {
                                        const ja = !!r.state._kapselStruktur && Math.abs(r.state._kapselTraegerY - dach) < 0.5;
                                        if (!ja) r.state.playerMesh.position.set(x, dach + AnazhRealm.PLAYER_FOOT_OFFSET, z);
                                        return ja;
                                    },
                                    takt,
                                    max: 1800,
                                    warum: () => `kein Dach bei ${dach} m (Träger ${r.state._kapselTraegerY}, Struktur ${!!r.state._kapselStruktur})`,
                                });
                        }
                    }
                } finally {
                    st.perfTargetMs = decke;
                }
                // DAS GEHOBENE AUGE (`auge` m, same.massstab.spanne#1): der Ort steht über dem Leib — die Höhe des Verbs `steigen`
                // (`augeHoehe`, der Leser `_augeHeben` im Loop der Kamera), die Welt schwingt am gehobenen Auge ein. Steht das Auge
                // nicht auf seiner Höhe über dem Grund der Saat (`_augeAn`), bricht der Ort beim Namen
                let auge = null;
                if (o?.auge) {
                    r.state.augeHoehe = o.auge;
                    takte += await __weltStehtNach(takt);
                    const c = r.state.camera.position;
                    auge = +(c.y - r._augeAn(null, c.x, c.z, 0)).toFixed(2);
                    if (!(Math.abs(auge - o.auge) <= 0.5))
                        throw new Error(`Messort ${o.ort}: das Auge steht ${auge} m über dem Grund statt ${o.auge} m (augeHoehe ${r.state.augeHoehe})`);
                }
                // ein Dorf, das vor dem Ort losging (ein Ort ohne Dorf-Zug, der Zug lief im Boot): sein Plan schwebt — Wege und
                // Platz stehen, der Wald weicht, das Dorf wächst nie. Beim Namen (die Folge startet mit `start --ort`).
                const q = r._autoSettlementQueue;
                const dorfSchwebt =
                    o?.dorfZug === false && (q || r._autoSettlementPendingKey)
                        ? q?.plan?.slots
                            ? `Plan ${q.idx}/${q.plan.slots.length} (Zelle ${q.cellKey})`
                            : `Export ${r._autoSettlementPendingKey || "?"}`
                        : null;
                return {
                    takte,
                    steht: r._weltSteht(),
                    spieler: [x, z],
                    blick: P && [P.ziel.x, P.ziel.z],
                    chunks: r.state.voxelChunks ? r.state.voxelChunks.size : 0,
                    gier: +r.state.yaw.toFixed(4),
                    dorfZug: window.__anazhAutoSettlement !== false,
                    // was das Dorf am Ende des Umzugs noch baut (`_dorfOffen`): die lebende Welt baut es nach dem Akt weiter
                    dorfOffen: r._dorfOffen ? r._dorfOffen() : null,
                    ortTakt: window.__ortTakt,
                    dorfSchwebt,
                    // der Weg des Spielers: „gegangen“ (über den Anlauf: gegründet oder die Stadt fehlte) · „stand“ (die Stadt stand
                    // am Anker, kein Anlauf) · null (ein Ort ohne Anlauf)
                    anlauf: o?.anlauf ? (gegruendet ? "stand" : "gegangen") : null,
                    auge,
                    // die Zeit des Orts: seine Worte und was die Welt nahm (nur ein Ort mit `zeit` trägt sie) — unter `ortZeit` wie
                    // `__ortZeit`: der Schlüssel `zeit` ist das Urteil der Böe (`bild --zeit`, `zeit.rot` am Ende des Befehls), und
                    // unter ihm brach `umstellen --ort ufer` nach 869 s am Ende mit TypeError ab (25.11.)
                    ...(zeit && { ortZeit: zeit }),
                };
            },
            x,
            z,
            o || null
        );

    const bild = (k) =>
        page.evaluate(async (k) => {
            // DER TOD DES RUFERS IN DER SEITE (werkbank-abbruch, 29.11.): die Epoche des Abbruchs (welt-boot `seitenAbbruch`) trifft nur
            // einen Schlaf oder Takt, der VOR ihr begann — das Bild prüft sie darum nach jeder Phase selbst und wirft beim Namen
            const e0 = globalThis.__abbruchEpoche;
            const lebt = (wo) => {
                if (globalThis.__abbruchEpoche !== e0) throw new Error(`ABGEBROCHEN: der Rufer ist fort (${wo})`);
            };
            const rend = r.state.renderer;
            const boden = (x, z, v) =>
                typeof v === "string" && v[0] === "+" ? r._voxelSurfaceY(x, z) + Number(v.slice(1)) : Number(v);
            // DAS GESICHT (`--gesicht <m>`): die Kamera steht <m> vor dem Kopf des Spielers (sein Kopf-Gelenk, 8 cm darüber
            // die Augenhöhe, seine Blick-Richtung) und blickt ihn an — die Pose kommt aus dem Leib, nie von Hand
            let gpos = null;
            if (k.gesicht != null) {
                const T = THREE;
                const pm = r.state.playerMesh;
                let kopf = null;
                pm.updateMatrixWorld(true);
                pm.traverse((o) => {
                    if (!kopf && o.name === "head") kopf = o;
                });
                if (!kopf) throw new Error("--gesicht: der Spieler trägt kein Kopf-Gelenk „head“");
                const h = kopf.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.08, 0));
                const fw = new T.Vector3(0, 0, 1).applyQuaternion(pm.getWorldQuaternion(new T.Quaternion()));
                const c = h.clone().addScaledVector(fw, Number(k.gesicht));
                gpos = [c.x, c.y, c.z, h.x, h.y, h.z];
            }
            const bundlesNeu = window.__bundlesNeu;
            // DIE ARMLÄNGE (material.K2, `--arm <m> --klasse <regex>`): der Ego-Blick des Spielers (das Rig `_loopCamera`) zielt auf
            // die Klasse IM AUSGABE-BILD — die Tiefe mit und ohne ihre Objekte trennt ihre Pixel, der Strahl des Auges geht durch das
            // nächste zur Bildmitte, die Kamera steht <m> vor dem Treffer auf ihm; zeigt der Blick keines, ist die Pose ROT beim
            // Namen. Bis mk2-mikro traf der Arm die Bildmitte (durch die Pflanzen, `_fieldRaycast`): die Kuppe des Fels im Gras lag
            // daneben, die Station maß 0 Fels-Pixel. `mitte(S, i)`: der Welt-Punkt des Tiefe-Pixels i (ohne i die Bildmitte).
            const mitte = (S, i = (S.th >> 1) * S.tw + (S.tw >> 1)) => S.punkt(i);
            if (k.arm != null) {
                if (r.state.cameraMode !== "first" || !k.klasse) throw new Error("--arm: Ego (--sicht ego) und --klasse");
                for (let i = 0; i < 30; i++) r._loopCamera(performance.now() + i * 100);
                const a = r.state.camera.position.clone();
                const tiefe = async () => (await __ausgabeAufnahme(64, 36, 1, { satz: "messung", tiefe: true }), await __spiegelDaten());
                const re = new RegExp(k.klasse),
                    aus = [],
                    S = await tiefe();
                r.state.scene.traverse((o) => o.visible === true && o.isMesh && re.test(r._taeterKlasse(o)) && aus.push(o));
                aus.forEach((o) => (o.visible = false));
                bundlesNeu();
                const O = await tiefe();
                aus.forEach((o) => (o.visible = true));
                bundlesNeu();
                const ab = (j) => ((j % S.tw) - S.tw / 2) ** 2 + (Math.floor(j / S.tw) - S.th / 2) ** 2;
                let i = -1;
                S.tiefe.forEach((z, j) => z !== O.tiefe[j] && (i < 0 || ab(j) < ab(i)) && (i = j));
                if (i < 0) throw new Error(`--arm: POSE /${k.klasse}/ steht nicht im Ausgabe-Bild des Ego-Blicks (${aus.length} Objekte)`);
                const hit = mitte(S, i);
                const c = hit.clone().addScaledVector(hit.clone().sub(a).normalize(), -Number(k.arm));
                gpos = [c.x, c.y, c.z, hit.x, hit.y, hit.z];
            }
            const px = gpos ? gpos[0] : Number(k.px),
                pz = gpos ? gpos[2] : Number(k.pz),
                lx = gpos ? gpos[3] : Number(k.lx),
                lz = gpos ? gpos[5] : Number(k.lz);
            const py = gpos ? gpos[1] : boden(px, pz, k.py),
                ly = gpos ? gpos[4] : boden(lx, lz, k.ly);
            // DIE POSE IST ENDLICH (GTX 3.12.: ein `/bild` ohne Pose stellte die Kamera auf NaN, jeder Takt warf vor dem Zeichnen, die
            // Welt fror ohne rote Zeile ein — an der EINEN Welt eines Geräts hält das jeden Macher an): der Akt fällt vor dem Griff
            if (![px, py, pz, lx, ly, lz].every((v) => Number.isFinite(v)))
                throw new Error("bild: die Pose ist nicht endlich (Ort " + [px, py, pz].join("/") + ", Ziel " + [lx, ly, lz].join("/") + ") — sechs Zahlen `px py pz lx ly lz` oder `--gesicht`/`--arm`");
            rend.setAnimationLoop(null);
            // DIE KLASSE (die Soll-Tafel): das Bild in voller Puffer-Größe — Dither und Kanten leben im Pixel des Schirms
            if (k.klasse) {
                const db = rend.getDrawingBufferSize(new THREE.Vector2());
                k.w = Math.round(db.x);
                k.h = Math.round(db.y);
            }
            // die Kamera VOR der Bühne: die Bühne setzt Tag und Nacht neu, und das Licht des Auges steht an der Kamera
            // (`_dayNightApplyAugenLicht`, seine Stärke aus dem Himmel am Auge) — danach gesetzt, stand es an der Kamera des
            // letzten Schusses (das Auge in der Höhle schwarz, Helligkeit 0, das Licht lag draußen unter dem Himmel)
            const cam = r.state.camera,
                fov0 = cam.fov; // `--fov v`: das Blickfeld (vertikal) dieses Schusses, danach wieder das des Spiels
            if (k.fov) (cam.fov = Number(k.fov)), cam.updateProjectionMatrix();
            // DIE SONDE NIMMT DIE FREIE SICHT DES SPIELS (erleben.bild.kamera S1, `setCameraMode("frei")`): in ihr ist die Kamera das
            // Auge, kein Rig setzt sie je Takt auf den Kopf des Spielers zurück — der Haus-Cull und jede Stufen-Wahl messen von der
            // Pose, die das Bild zeichnet. Bis hier stellte die Sonde die Kamera hinter den Rücken des Rigs: der Cull (er läuft nach
            // dem Rig) bestellte für den Kegel des Spielers (Markt von Lusi, 846 64 470 → 800 57 430: 32 Häuser im Bild diesseits
            // 150 m als Kiste der Ferne, in der freien Sicht 0). Nach dem Schuss wieder die Sicht des Spiels (`__bildSichtZurueck`).
            window.__bildSichtZurueck = () => {
                const v = window.__bildSicht;
                window.__bildSicht = null;
                if (v && r.state.cameraMode === "frei") r.setCameraMode(v);
            };
            if (r.state.cameraMode !== "frei") (window.__bildSicht = r.state.cameraMode), r.setCameraMode("frei");
            cam.position.set(px, py, pz);
            cam.lookAt(lx, ly, lz + 1e-4);
            cam.updateMatrixWorld(true);
            // `--uhr u` (0..1, 0,5 = Mittag): die Bühne mit Sonne und Sommer zu dieser Stunde — die Uhr ist ihr Wort (`__buehne`
            // liest `k.uhr`, dieselbe EINE Uhr wie die Licht-Bilanz der Zelle; bis w4-himmel-uhr stand die Welt erst auf Mittag, dann
            // sprang der Uhr-Schreiber); Himmel und Umgebung springen mit ihr, die Leuchtquellen folgen ihr (der Pool zu seinem
            // Fixpunkt in der Bühne)
            __buehne(k);
            if (r.state.playerMesh) r.state.playerMesh.visible = !!k.spieler;
            // DAS ZIEL des Bilds ist der Blick-Punkt: die Aufnahme prüft, ob es im Bild und frei ist, und die Blick-Wahl
            // sucht bis zu `wahl` Posen um den Ort (Standard drei Runden, 42; `--wahl 0` schießt nur die genannte Pose).
            // Das Ziel einer Pose aus dem Leib (`--gesicht`, `--arm`) ist der Kopf oder die Fläche auf Armlänge, kein Werk hinter
            // einer Kuppe: sein Fuß (ausgabe-aufnahme `punkte`, ein Ziel 0,6–40 m über dem Boden) liegt unter dem Bild — 0,7 m vor
            // dem Gesicht 1,4 m tiefer, haar.K2#1 „Ziel Blickziel nicht im Bild (ndc [0,0])“ auf beiden Geräten —, `fuss: false`
            // `k.fuss === false` (die Zellen am Spawn): das Ziel ist der Anker des Blicks im Ring, kein Werk — sein Fuß ist kein Beweis
            const ziel = { x: lx, y: ly, z: lz, name: k.ziel || "Blickziel", benannt: !!k.ziel, punkte: k.punkte, fuss: gpos ? false : k.fuss !== "false" && k.fuss };
            const wahl = k.wahl != null ? Number(k.wahl) : 42;
            // DAS TIER STEHT (w28-linse-wahr, C): zwischen Wahl und Schuss hält der Halter die Tiere an ihrem Ort (`__halten` tiere, x/z) —
            // bis hier ging das Tier am Ziel fort, ehe der Schuss fiel (nah/tier-wiese, -genesis, -stadt, -dorf: GRÜN ohne Tier)
            const hielt = !!window.__gehalten?.has("tiere");
            __halten(["tiere"]);
            // DIE WAHL VOR DEM EINEN SCHUSS (w18-abnahme-sicht-3): die Blick-Wahl stellt die Kamera (sie urteilt ihre Pose in deren Welt), der
            // Schuss steht dort und trägt ihr Ergebnis. Bis dahin lief die Wahl in einem ersten ganzen Schuss, dessen Bild der zweite
            // verwarf (zweimal Erst-Zeichnung, Rückstrahl, 33 Bilder und Abnahme). Ohne Wahl (`--wahl 0`) wartet der Schuss, bis die Welt
            // an der Pose steht (`__weltStehtWarten`), und jeder Schuss beginnt seine Geschichte neu
            if (wahl > 0 && window.__buehneUhr) await __weltStehtWarten();
            lebt("die Welt stand");
            // DAS BILD ZEIGT, WAS DER SPIELER SIEHT (erleben.bild.kamera S1, „Schärfe wie im Spiel“): das Bild des Blicks — ohne
            // Klassen-Teilung (`--klasse`) und ohne Zeit-Paare (`--zeit`), die die Szene wie eine Station messen — zeichnet in der Skala
            // des Spiels an diesem Gerät: der Halter der Skala (`__halten` skala, w28-bild-preis: der Inhalt einer Station urteilt nie das
            // Gerät) steht für diesen Akt offen (`__offen`), wie im Preis-Lauf. Bis hier zeichnete jedes Bild der Macher in SZENE_SKALA
            // 0,75 statt in der des Spiels — das Gesetz des Standbilds nannte jedes unscharf (Daetert 5.12.: 11 von 11)
            const skalaOffen = !k.klasse && k.zeit == null && !(window.__offen ||= new Set()).has("skala") && !!window.__offen.add("skala");
            let auf;
            try {
                const gewaehlt = wahl > 0 ? await __blickWahl({ ziel, wahl }) : null;
                lebt("die Blick-Wahl");
                try {
                    if (r.state.fernRing) r._tickFeldPass(r.state.fernRing);
                } catch {}
                // das ROTE Bild kommt zurück (`rotBild`: die Werkbank legt es als `*-rot.png` ab und meldet ROT), das Bild aus Bewegung
                // wartet auf keine stehende Welt (`bewegt`)
                auf = await __ausgabeAufnahme(k.w, k.h, 1, { ziel, wahl: gewaehlt, rotBild: true, bewegt: !!k.bewegt });
                lebt("die Aufnahme");
                // DAS SPIELBILD AN DER POSE (erleben.bild.kamera S1, „Licht wie im Spiel“): nahm das Gesetz den Schuss als Standbild
                // (`_standbildTuer`), zeichnet die Welt EIN Bild wie im Loop an derselben Pose auf die Leinwand — dort bucht es und misst
                // sein Licht. Bis hier stellte `__bildSichtZurueck` (unten) die Sicht des Spielers zurück, ehe ein Spielbild an der Pose
                // fiel: das Licht-Maß blieb offen (Daetert 5.12.: 11 von 11)
                if (r._standbildTuer) window.__loopBild();
            } finally {
                if (!hielt) window.__gehalten.delete("tiere");
                if (skalaOffen) window.__offen.delete("skala");
            }
            // Die Welt RUHT zwischen den Befehlen (nur `umstellen` tickt): im Leerlauf fraß der Loop unter
            // swiftshader ~3 Kerne und verfälschte jede andere Messung.
            // die Tiefe und Kamera des Schusses (A13, die Achse der Spiegel-Treue), ehe ein weiterer Schuss sie überschreibt
            const spiegel = (window.__letzteSpiegel = k.klasse ? auf.tiefe : null);
            const u8 = auf.u8,
                W = k.w,
                H = k.h;
            // DIE KLASSEN IM BILD (scripts/lib/abnahme-urteil.cjs): an derselben Pose unter der EINEN Uhr G, G2 (das
            // Rauschen) und je Teil-Klasse (`_taeterKlasse`) O ohne sie; jedes Pixel höchstens EINER Klasse, die Maße aus dem Bild. `k.abstand`: je 2×2-Block der Teilung der Strahl der Block-Mitte bis zum gezeichneten Boden
            // (`_bodenSichtAt`), gezählt je Klasse in Abstands-Bändern, dazu cos θ des Blicks je Band. Solange Objekte verborgen
            // sind, ruhen die Schreiber im Render-Pfad: die Nah-Wiese (ihr Takt setzt je Kachel `visible`) und der Blick des Bilds
            // (`_ruheImBild`: die Plätze des Tier-Satzes setzen über `_instanzZahl` ihr `visible`, ein geweckter Leib sein Feld —
            // tiere.K1 Herde am Hang: der Hirsch im Satz zeichnete in G und O und fehlte der Maske); jedes Bündel nimmt neu auf,
            // danach steht alles wie vorher.
            let klasse = null;
            if (k.klasse) {
                const re = new RegExp(k.klasse);
                const zeichnet = (o) =>
                    o.visible === true && !!o.geometry && (o.isMesh || o.isLine || o.isPoints || o.isSprite);
                // DER KOPF IN STOFFEN (die Kopf-Klasse des Stamms, `_kopfKlasse`): jeder Leib eines Menschen — der Spieler, jeder
                // Bewohner — teilt sich in `<leib>:kopf/<Stoff>` und `<leib>:leib/<Stoff>`; wählt der Ausdruck den Leib selbst
                // (`^spieler$`), ist er EINE Klasse, sonst zeigt die Teilung jeden Stoff des Kopfs für sich (`^bewohner:kopf/`).
                // Bis w4-bewohner-wache teilte die Werkbank selbst, nur den Spieler und nur unter `--gesicht`
                const teilName = (o) => {
                    const [grob, fein] = r._kopfKlasse(o);
                    return re.test(grob) ? grob : fein;
                };
                const teile = new Map();
                const nimm = (kl, o) => teile.set(kl, [...(teile.get(kl) || []), o]);
                // DER BAU-SATZ IN BEREICHEN (`_bauSatzArt` · `_tickBauSatz`): ein Bau-Satz zeichnet die Instanz-Gruppen
                // vieler Exemplare als EIN Mesh — die Teilung führt jeden Bereich beim Namen seiner Gruppe (`_taeterGruppe`:
                // Exemplar und Stufe, f:drachentor:L1), nie den Satz. Ein Bereich verbirgt sich, indem er den Satz verlässt
                // (`_chunkSatzAus`), und kehrt über den EINEN Weg zurück (`_bauSatzMarke` → `_tickBauSatz`); ein Nur-Wurf-Satz
                // zeichnet nie ins Bild und bleibt, wie er ist.
                const bauSaetze = new Map();
                for (const [art, s] of r.state.chunkSaetze || [])
                    if (s.mesh?.userData?.bauSatz && !s.spec.nurWurf)
                        bauSaetze.set(s.mesh, { art, s });
                // DIE KARTE IN ARTEN (w4-laub-karte): der EINE Karten-Atlas zeichnet jede Art aus EINER Gruppe
                // (`IMPOSTOR_ATLAS_GRUPPE`) — die Teilung führt jede Art beim Namen ihrer Zelle (`_instanzKlasse`: `fimp:<art>:L2`,
                // die Schicht der Instanz in aKarte.x), nie die Gruppe: das Urteil der schlechtesten Teil-Klasse sieht die Art, ein Mittel über
                // den Atlas verbarg sie. Eine Art verbirgt sich, indem ihre Instanzen für den Schuss unter die Welt ziehen (die
                // Matrix, gemerkt an der Slot-Marke `slotRef` — die Wahl je Pass ordnet die Slots um), und kehrt danach an ihre
                // Marke zurück.
                const kg = r.state.archInstanceGroups?.get(r.constructor.IMPOSTOR_ATLAS_GRUPPE),
                    arten = new Map();
                if (kg?.mesh?.geometry.attributes.aKarte) {
                    const art = new Map([...r._kartenAtlas.zellen.values()].map((z) => [z.idx, r.constructor._instanzKlasse(z.key)]));
                    for (let i = 0; i < kg.liveCount; i++) {
                        const kl = art.get(Math.round(kg.mesh.geometry.attributes.aKarte.array[i * 4]));
                        arten.set(kl, [...(arten.get(kl) || []), kg.slotRef[i]]);
                    }
                }
                r.state.scene.traverse((o) => {
                    if (!zeichnet(o)) return;
                    const bs = bauSaetze.get(o);
                    if (bs) {
                        // ruft die Klasse den Satz beim Namen (`^formationenSatz$`, material.K2), sind seine Bereiche EINE Klasse
                        for (const key of bs.s.bloecke.keys()) {
                            const kl = re.test(o.name) ? o.name : r._taeterGruppe(key);
                            if (re.test(kl)) nimm(kl, { bereich: true, art: bs.art, key, mesh: o });
                        }
                        return;
                    }
                    if (o === kg?.mesh && arten.size) return arten.forEach((refs, kl) => re.test(kl) && nimm(kl, { refs, mesh: o, y: [] }));
                    const kl = teilName(o);
                    if (re.test(kl)) nimm(kl, o);
                });
                if (!teile.size)
                    throw new Error(
                        `Klasse /${k.klasse}/: kein gezeichnetes Objekt in der Szene — die Soll-Messung braucht ihr Exemplar`
                    );
                const namen = [...teile.keys()].sort();
                if (namen.length > 250) throw new Error(`Klasse /${k.klasse}/: ${namen.length} Teil-Klassen (höchstens 250)`);
                const alle = [].concat(...teile.values());
                // der Wurf eines Bereichs ist der seines Satzes: der Satz wirft für die Messung nicht
                const wurf = new Map(alle.map((o) => (o.bereich || o.refs ? o.mesh : o)).map((o) => [o, o.castShadow]));
                // die Instanzen einer Karten-Art: unter die Welt (y −10⁷) und zurück auf ihre Höhe, am Slot ihrer Marke
                const zieht = (o, weg) => {
                    const a = o.mesh.instanceMatrix.array;
                    o.refs.forEach((f, j) => {
                        const i = f.slot * 16 + 13;
                        if (weg) o.y[j] = a[i];
                        a[i] = weg ? -1e7 : o.y[j];
                    });
                    o.mesh.instanceMatrix.needsUpdate = true;
                    r._archMeshBundleTouch(o.mesh);
                };
                // DIE VERBORGENE BLEIBT VERBORGEN (abnahme-urteil `verborgenHalten`): der Takt jedes Bilds stempelt die Zahl der
                // Senken (die Nah-Streu `_nahStreuBestand` → `_instanzZahl`, visible = n > 0) — ohne die Wache zeigte er die
                // verborgene Klasse wieder, ihr Fehlen änderte keine Tiefe (luftwasser.K4#1, Radeon 105c9bd3: 96 Blumen gezeichnet,
                // Blüten-Pixel 0 an jedem Ort)
                const verborgen = new Set();
                const verbirg = (o) =>
                    o.bereich ? r._chunkSatzAus(o.art, o.key) : o.refs ? zieht(o, true) : (verborgen.add(o), (o.visible = false));
                const zeig = (o) =>
                    o.bereich ? r._bauSatzMarke(o.key, o.art) : o.refs ? zieht(o, false) : (verborgen.delete(o), (o.visible = true));
                const ruhen = ["_tickNahWiese", "_ruheImBild"].map((m) => [m, Object.hasOwn(r, m), r[m]]);
                for (const [m] of ruhen) r[m] = () => 0;
                const verborgenLassen = __verborgenHalten(r.constructor, verborgen);
                // verbirgt der Schuss die Strähnen des Spielers, ist sein Kopf kahl: die Kappe gehört zum Haar (`_kopfKahl`, haar.K2)
                const schuss = async (aus) => {
                    for (const o of aus) verbirg(o);
                    r._kopfKahl(aus);
                    bundlesNeu();
                    try {
                        return (await __ausgabeAufnahme(W, H, 1, { satz: "messung", rueckstrahl: aus.length ? "halten" : null })).u8; // ohne Teil steht das Licht von unten wie in G
                    } finally {
                        for (const o of aus) zeig(o);
                        r._kopfKahl([]);
                        r._tickBauSatz(Infinity);
                        bundlesNeu();
                    }
                };
                // DIE KENNUNG DER KLASSE (w28-kante-mass, abnahme-urteil `kennTeilung`): je Schuss ohne Teil `KENN_N` Bilder der Tiefe des
                // Szenen-Passes ab dem Neubeginn der Folge (`__ausgabeAufnahme` tiefe: dieselbe TRAA-Folge und Dither-Phase wie das
                // Bild, ohne Farbe und Geschichte; `__spiegelDaten` je Bild). Ein gemessener Stoff, der keine Tiefe schreibt (der Film
                // der Membran), schreibt sie für diese Bilder — sonst trüge er keine Kennung —, danach steht jeder Stoff wie vorher.
                // `auge`: die Spur des Auges (`gesichtMasse` spur) liest die WIRKUNG seines Fehlens im Bild, nur für sie ein Farb-Schuss.
                const KENN_N = 8;
                const auge = (n) => /:kopf\/auge$/.test(n);
                const ohneTiefe = new Set(
                    [...wurf.keys()].flatMap((o) => [].concat(o.material || [])).filter((s) => s && s.depthWrite === false)
                );
                const tiefen = async (aus) => {
                    for (const s of ohneTiefe) ((s.depthWrite = true), (s.needsUpdate = true));
                    for (const o of aus) verbirg(o);
                    r._kopfKahl(aus);
                    bundlesNeu();
                    try {
                        await __ausgabeAufnahme(64, 36, 1, { satz: "messung", tiefe: true });
                        for (const D = []; ; window.__loopBild()) {
                            const S = await __spiegelDaten();
                            D.push(S.tiefe);
                            if (D.length >= KENN_N) return { D, tw: S.tw, th: S.th };
                        }
                    } finally {
                        for (const o of aus) zeig(o);
                        r._kopfKahl([]);
                        r._tickBauSatz(Infinity);
                        for (const s of ohneTiefe) ((s.depthWrite = false), (s.needsUpdate = true));
                        bundlesNeu();
                    }
                };
                // DIE KARTE OHNE IHRE RINDE (w28-karte-stamm, für abnahme-urteil `rindeAus`): die Zellen des Atlas, die im Bild
                // Instanzen tragen, backen einmal OHNE ihre Texel unter dem Kronen-Fuß — die Wahl der Ablage (`KARTE_RECHNER_WGSL`
                // bc1) hält für diesen Gang zusätzlich die Zeile des Texels gegen `saum.fuss` seines Rings, derselbe Fuß, an dem
                // das Gesetz Band und Stamm trennt —, ein Schuss; dann backen sie wieder ganz, ein Schuss. Der Satz der Programme
                // ohne Rinde bleibt je Sitzung stehen (ein Bau), der Satz der Welt kehrt unberührt zurück. Trägt die Ablage die
                // Zeile der Wahl nicht mehr, bricht die Messung laut — nie zählt die Rinde still wieder als Laub.
                const karteRinde = async (fn) => {
                    const A = r.constructor,
                        text = A.KARTE_RECHNER_WGSL,
                        WAHL = "let o = kk > 0.0 && (kk > gr || (kk == gr && (y - gf.y) * gf.z + (x - gf.x) < gj));";
                    if (typeof text !== "string" || text.split(WAHL).length !== 2)
                        throw new Error("die Rinde der Karte: die Ablage (KARTE_RECHNER_WGSL bc1) trägt die Zeile ihrer Wahl nicht");
                    const at = r._kartenAtlas,
                        schicht = kg.mesh.geometry.attributes.aKarte.array,
                        imBild = new Set(Array.from({ length: kg.liveCount }, (_, i) => Math.round(schicht[i * 4])));
                    const backe = async (wgsl, satz) => {
                        A.KARTE_RECHNER_WGSL = wgsl;
                        r._karteRechnerSatz = satz;
                        const q = r._impostorBakeQueue || (r._impostorBakeQueue = []);
                        for (const z of at.zellen.values()) {
                            if (!z || !z.gebacken || z.gescheitert || !imBild.has(z.idx)) continue;
                            z._weltNeu = true;
                            if (!q.includes(z.key)) q.push(z.key);
                        }
                        // der EINE Deckel (welt-boot `deckel`): solange die Schlange der Karten trägt, hat die Welt offen
                        // (`_weltOffen().karten`) — er wirft beim Namen, wenn sie hängt, nie an der Wanduhr
                        for (const weiter = __deckel("die Karte der Laub-Linse backt (ohne Rinde und wieder ganz)", 120); q.length && weiter(); ) {
                            r._tickImpostorBake();
                            await sleep(25);
                        }
                    };
                    // DIE PLATTE BLEIBT UNBERÜHRT: ein Bake reicht seine Bytes auf die Platte der Schale, solange die Zelle ihren
                    // Liefer-Schein trägt (`z._liefer`, `_karteAblage`) — die Karte ohne Rinde läge dort unter dem Gesetz-SHA der
                    // ganzen. Für beide Gänge ruht der Schein jeder Zelle und kehrt danach zurück.
                    const welt = r._karteRechnerSatz,
                        scheine = new Map([...at.zellen.values()].filter(Boolean).map((z) => [z, z._liefer]));
                    let ohne;
                    try {
                        for (const z of scheine.keys()) z._liefer = null;
                        await backe(
                            text.replace(WAHL, WAHL.slice(0, -1) + " && (f32(y - gf.y) + 0.5) * f32(1u << p.k) <= saum.fuss[gv0 / jeRing()];"),
                            window.__karteSatzOhneRinde
                        );
                        window.__karteSatzOhneRinde = r._karteRechnerSatz;
                        ohne = await fn();
                    } finally {
                        try {
                            await backe(text, welt);
                        } finally {
                            for (const [z, schein] of scheine) z._liefer = schein;
                        }
                    }
                    return { ohne, voll: await fn() };
                };
                try {
                    for (const o of wurf.keys()) o.castShadow = false;
                    const G = await schuss([]);
                    const G2 = await schuss([]);
                    const Os = [];
                    for (const n of namen) Os.push(auge(n) ? await schuss(teile.get(n)) : null);
                    const tK = performance.now();
                    const KG = await tiefen([]);
                    const Z = [];
                    for (const n of namen) Z.push(__kennZaehl(KG.D, (await tiefen(teile.get(n))).D));
                    // die Kennung beim Namen: Bilder, Skala der Tiefe, Zeit, und wie viele Tiefe-Pixel von G zwischen dem ersten und
                    // dem letzten Bild wechseln (die Blende dithert: 0 hieße, die Bilder stünden still und die Deckung wäre EIN Bild)
                    const kenn = { n: KENN_N, tw: KG.tw, th: KG.th, ms: Math.round(performance.now() - tK), wechsel: 0 };
                    for (let s = 0, a = KG.D[0], b = KG.D[KENN_N - 1]; s < a.length; s++) kenn.wechsel += a[s] !== b[s];
                    // DAS BILD OHNE FILM (D8, K5 milchweiss): misst die Tafel die Membran, zeichnet derselbe Schuss sie noch einmal
                    // mit ihrem Ziel allein (`__membranOhneFilm`) — Milch ist, was der Film dem Ziel hinzufügt, nie ein blasses Ziel
                    let ohneFilm = null;
                    if (teile.has("portal-membran")) {
                        __membranOhneFilm(true);
                        try {
                            ohneFilm = await schuss([]);
                        } finally {
                            __membranOhneFilm(false);
                        }
                    }
                    const schwelle = 18;
                    const rauschen = __bildRauschen(G, G2, W, H, schwelle);
                    const { teil, misch, gemischt } = __kennTeilung(Z, KENN_N, KG.tw, KG.th, W, H);
                    // DIE RINDE DER KARTE IST KEIN LAUB (w28-karte-stamm, abnahme-urteil `rindeAus`): trägt die Teilung Arten des
                    // Karten-Atlas, verlässt jedes Pixel, das die Karte ohne Rinde von der ganzen trennt, seine Klasse — es ist Außen
                    // wie das Holz der Netz-Stufen (bis hier las der gerade Stamm der Karte als Laub-Kante). `rinde` nennt je Art die
                    // Zahl und `treu`, wie weit der Schuss nach dem Gang von G abweicht (die Karte steht wieder wie vorher). Wer nur
                    // Pixel zählt (`nurPixel`), zählt die Karte samt Stamm: kein Bake-Gang je Schuss.
                    const kartenTeil = namen.map((n) => teile.get(n).some((o) => o.refs));
                    let rinde = null;
                    if (!k.nurPixel && kartenTeil.some(Boolean)) {
                        const paar = await karteRinde(() => tiefen([]));
                        const zahl = __rindeAus(teil, __kennZaehl(paar.voll.D, paar.ohne.D), KENN_N, KG.tw, KG.th, W, H, kartenTeil);
                        let anders = 0;
                        for (let s = 0, a = paar.voll.D[0], b = KG.D[0]; s < a.length; s++) anders += a[s] !== b[s];
                        rinde = {
                            pixel: Object.fromEntries(namen.map((n, j) => [n, zahl[j]]).filter((_e, j) => kartenTeil[j])),
                            treu: +(anders / KG.D[0].length).toFixed(6), // der Anteil der Tiefe, die nach dem Bake-Gang anders steht als in G
                        };
                    }
                    // die Teilung des Schusses für ein folgendes `eval` (der Pulk der Herde, tiere.K1): je Pixel 1 + Index in `namen`
                    window.__letzteTeilung = { teil, namen, W, H };
                    const klassen = {};
                    // das Außen der Silhouette (`klassenMasse` kante): kein gemessener Teil — Himmel, Boden, Holz
                    const aussen = new Uint8Array(W * H);
                    for (let p = 0; p < W * H; p++) aussen[p] = teil[p] === 0 ? 1 : 0;
                    // DIE TREUE ZUM ZIEL (D8, abnahme-urteil `zielTreue`): je Pixel der Membran-Klasse der Strahl der Kamera auf die Ebene
                    // jeder wachen Membran, von dort die Stellvertreter-Kugel (`MEMBRAN_GESETZ.film.kugel`) → das Ziel-Panorama
                    // (`r._torZielDaten(rec)`). r = Spearman zwischen der Luma des Bilds und der des Ziels
                    // — rang-treu über Belichtung, Tonkurve und sRGB. Die Welle (≤ Amplitude) und die Brechung des Films sind nicht gerechnet.
                    const zielTreue = (m) => {
                        const T = THREE;
                        const cam = r.state.camera;
                        cam.updateMatrixWorld(true);
                        const recs = [];
                        for (const rec of r._portalMembranes ? r._portalMembranes.values() : []) {
                            if (!rec.mesh || !rec.mesh.visible || !rec.mesh.parent) continue;
                            const Z = r._torZielDaten(rec);
                            if (!Z)
                                return { r: null, pixel: 0, grund: `die Membran ${rec.entry.type} hält kein Ziel-Panorama` };
                            const film = rec.tor.gesetz.film;
                            if (!film || !(film.kugel > 0)) return { r: null, pixel: 0, grund: "MEMBRAN_GESETZ ohne film.kugel" };
                            rec.mesh.updateMatrixWorld(true);
                            recs.push({ Z, inv: rec.mesh.matrixWorld.clone().invert(), mu: rec.tor.mu, R: rec.tor.mu.height * film.kugel });
                        }
                        const o = new T.Vector3(),
                            q = new T.Vector3(),
                            ol = new T.Vector3(),
                            dl = new T.Vector3();
                        const bild = [],
                            ziel = [];
                        for (let y = 0; y < H; y++)
                            for (let x = 0; x < W; x++) {
                                const p = y * W + x;
                                if (m[p] !== 1) continue;
                                o.setFromMatrixPosition(cam.matrixWorld);
                                q.set(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5).unproject(cam).sub(o).normalize().add(o);
                                let best = null;
                                for (const R of recs) {
                                    ol.copy(o).applyMatrix4(R.inv);
                                    dl.copy(q).applyMatrix4(R.inv).sub(ol);
                                    if (Math.abs(dl.z) < 1e-9) continue;
                                    const t = -ol.z / dl.z;
                                    if (t <= 0 || (best && t >= best.t)) continue;
                                    const hx = ol.x + dl.x * t,
                                        hy = ol.y + dl.y * t;
                                    const mu = R.mu;
                                    const u = (hx - mu.left) / mu.spanW;
                                    if (!(u >= 0 && u <= 1) || hy < mu.baseY) continue;
                                    const fi = u * (mu.profil.length - 1),
                                        i0 = Math.floor(fi),
                                        i1 = Math.min(mu.profil.length - 1, i0 + 1);
                                    const top = mu.baseY + (mu.profil[i0] + (mu.profil[i1] - mu.profil[i0]) * (fi - i0)) * mu.height;
                                    if (hy > top) continue;
                                    best = { t, R, hx, hy, d: dl.clone().normalize() };
                                }
                                if (!best) continue;
                                const { R, d } = best;
                                const ox = best.hx,
                                    oy = best.hy - R.mu.centerY;
                                const bq = ox * d.x + oy * d.y,
                                    cq = ox * ox + oy * oy - R.R * R.R;
                                const tq = -bq + Math.sqrt(Math.max(bq * bq - cq, 0));
                                const vx = ox + d.x * tq,
                                    vy = oy + d.y * tq,
                                    vz = d.z * tq;
                                const vl = Math.hypot(vx, vy, vz) || 1;
                                const uu = Math.atan2(vz / vl, vx / vl) / (2 * Math.PI) + 0.5;
                                const vv = Math.asin(Math.max(-1, Math.min(1, vy / vl))) / Math.PI + 0.5;
                                const Z = R.Z;
                                const zx = Math.min(Z.w - 1, Math.max(0, Math.floor(uu * Z.w))),
                                    zy = Math.min(Z.h - 1, Math.max(0, Math.floor(vv * Z.h)));
                                const zi = (zy * Z.w + zx) * 4;
                                ziel.push(luma709(Z.daten, zi));
                                bild.push(luma709(u8, p * 4));
                            }
                        const P = bild.length;
                        if (P < 50) return { r: null, pixel: P, grund: "kein Pixel der Klasse trifft eine Apertur" };
                        const raenge = (a) => {
                            const idx = a.map((_v, i) => i).sort((i, j) => a[i] - a[j]);
                            const rg = new Float64Array(a.length);
                            for (let k = 0; k < idx.length; ) {
                                let e = k;
                                while (e + 1 < idx.length && a[idx[e + 1]] === a[idx[k]]) e++;
                                for (let z = k; z <= e; z++) rg[idx[z]] = (k + e) / 2;
                                k = e + 1;
                            }
                            return rg;
                        };
                        const ra = raenge(bild),
                            rb = raenge(ziel);
                        const mittel = (P - 1) / 2;
                        let sab = 0,
                            saa = 0,
                            sbb = 0;
                        for (let i = 0; i < P; i++) {
                            sab += (ra[i] - mittel) * (rb[i] - mittel);
                            saa += (ra[i] - mittel) ** 2;
                            sbb += (rb[i] - mittel) ** 2;
                        }
                        if (!(saa > 0 && sbb > 0)) return { r: null, pixel: P, grund: "Bild oder Ziel ohne Struktur in der Öffnung" };
                        return { r: +(sab / Math.sqrt(saa * sbb)).toFixed(3), pixel: P, grund: null };
                    };
                    // DIE MASSE, DIE DAS URTEIL LIEST (w4-proben-tempo2, 31.10.): `nurPixel` zählt je Klasse nur ihre Pixel — ein
                    // Aufrufer, der nur sie liest (das Jahr der Vegetation, die Wiese, die Herde am Hang), trug je Schuss die ganzen Maße
                    // (Zweiton, Milch, Kante, Spiegel, Mikro; Radeon 2134b209 1,1–3,6 s je Schuss, an den Kronen 4,7 von 20,5 s). Die Pixel
                    // zählt der Gang, der die Maske legt (w4-stationen-schnell-a: ein `filter(Boolean)` je Klasse dahinter trug vier Klassen
                    // der Wiese 145 ms je Schuss auf 1920 × 1080)
                    namen.forEach((n, j) => {
                        const m = new Uint8Array(W * H);
                        let px = 0;
                        for (let p = 0; p < W * H; p++) px += m[p] = teil[p] === j + 1 ? 1 : 0;
                        const mb = /^portal-membran$/.test(n);
                        const ms = k.nurPixel ? { pixel: px } : __klassenMasse(u8, m, W, H, aussen, mb ? ohneFilm : null, spiegel);
                        if (mb && ms.pixel) ms.ziel = zielTreue(m);
                        if (ms.pixel) klassen[n] = Object.assign({ objekte: teile.get(n).length }, ms);
                    });
                    // DIE FARBE JE KLASSE (der Inhalt des Orts, `inhaltUrteil`): das Mittel ihrer Pixel in linearem Licht
                    if (k.inhalt) {
                        const s = namen.map(() => [0, 0, 0]);
                        for (let p = 0, i = 0; p < W * H; p++, i += 4)
                            if (teil[p]) for (let c = 0; c < 3; c++) s[teil[p] - 1][c] += srgbLin(u8[i + c]);
                        namen.forEach((n, j) => klassen[n] && (klassen[n].farbe = s[j].map((x) => +(x / klassen[n].pixel).toFixed(5))));
                    }
                    // DIE PROBEN DES GESICHTS: je Vertex des Kopfs sein Zug (Iris am Gelenk, auf der
                    // Kopf-Haut der Ton seiner Ecke, `aTon` — koerper `menschTon`: Haut, Lippe, Höhle, Haar-Kappe), projiziert auf den
                    // Schirm; `K.gesichtMasse` (koerper-core) liest das BILD dort, wo die Teilung den Teil des Vertex zeigt. Die Töne
                    // kommen aus dem Leib selbst, nie von Hand — bis mensch.K4 aus der Farbe der Ecke, die die Verdeckung der Haut dunkelt.
                    // Die Maße gehören der Klasse, die die Kopf-Haut eines Leibs wählt (mensch-kopf `^spieler:kopf/`, `^bewohner:kopf/`);
                    // wählt sie sie nicht (haar `^spieler:kopf/hair$`), misst sie kein Gesicht — bis dahin warf jeder Haar-Schuss „keine
                    // Kopf-Haut am Gelenk head“ (haar.K2#1 third, beide Geräte). DAS GESICHT IST EINES: das des sichtbaren gewählten
                    // Leibs, der der Kamera am nächsten steht (`_leibWurzel`, `_menschLeib`: der Spieler oder ein Bewohner — vor
                    // der Wache steht um 7,2 Uhr die zweite daneben; ein Bewohner außerhalb der Nah-Wahl trägt sichtbare Teile unter
                    // seiner verborgenen Wurzel, am Start-Dorf 77 von 81 Leibern); die Pose (`--gesicht` vor dem Spieler oder die
                    // Kamera vor einem Bewohner) ist nur die Pose. Bis w4-bewohner-wache kannte das Gesicht nur den Spieler unter
                    // `--gesicht`.
                    let gesicht = null;
                    const kopfHaut = /:kopf\/(haut|skin)$/;
                    if (namen.some((n) => kopfHaut.test(n))) {
                        const T = THREE;
                        const K = window.__koerperCore;
                        if (!K || typeof K.menschTon !== "function" || typeof K.gesichtMasse !== "function" || !K.KOPF_SOLL)
                            throw new Error("--gesicht: koerper-core ohne menschTon/gesichtMasse/KOPF_SOLL in der Seite");
                        const ab = (L) => L.position.distanceTo(cam.position);
                        const [wahlLeib] = namen
                            .filter((n) => kopfHaut.test(n))
                            .flatMap((n) => teile.get(n).map(r._leibWurzel, r))
                            .filter((L) => L.visible)
                            .sort((a, b) => ab(a) - ab(b));
                        const knochen = (o, i) => {
                            const si = o.geometry.attributes.skinIndex,
                                sw = o.geometry.attributes.skinWeight;
                            if (!si || !o.skeleton) return o.parent?.name === "head" ? "head" : null;
                            let best = null,
                                bw = 0;
                            for (let c = 0; c < 4; c++) {
                                const wt = sw.getComponent(i, c);
                                if (wt > bw) {
                                    bw = wt;
                                    best = o.skeleton.bones[si.getComponent(i, c)].name;
                                }
                            }
                            return best;
                        };
                        const ZUG = new Map([
                            [K.menschTon("skin"), "haut"],
                            [K.menschTon("lips"), "lippe"],
                            [K.menschTon("socket"), "hoehle"],
                            [K.menschTon("haarKappe"), "kappe"],
                            [K.menschTon("braue"), "braue"],
                        ]);
                        const v = new T.Vector3();
                        // DIE ALBEDO DER ECKE (das Licht des Gesichts, `gesichtMasse` weiss): ihre Farbe im Guss (linear), für einen
                        // Bewohner mal dem Verhältnis seiner Palette zu der seiner Gestalt am Ton der Ecke (`_tonFaktor`, die Ton-Tafel)
                        const tafel = r.state.tonTafel?.image ? r.state.tonTafel.image : null;
                        const albedo = (o, i) => {
                            const c = o.geometry.attributes.color;
                            if (!c) return null;
                            const a = [c.getX(i), c.getY(i), c.getZ(i)];
                            const z = o.userData?.__ton;
                            const ta = o.geometry.attributes.aTon;
                            if (z && tafel && ta && (z[0] || z[1])) {
                                const t = Math.round(ta.getX(i));
                                const zeile = (j) => tafel.data.subarray((j * tafel.width + t) * 4, (j * tafel.width + t) * 4 + 3);
                                const [x, y] = [zeile(z[0]), zeile(z[1])];
                                for (let ch = 0; ch < 3; ch++) a[ch] *= x[ch] / Math.max(1e-4, y[ch]);
                            }
                            return a;
                        };
                        const roh = [];
                        let minY = Infinity,
                            maxY = -Infinity,
                            nm = 0;
                        const mitte = new T.Vector3();
                        for (const [n, os] of teile) {
                            if (!/:kopf\/(auge|haut|skin)$/.test(n)) continue;
                            const kix = namen.indexOf(n) + 1;
                            for (const o of os) {
                                if (r._leibWurzel(o) !== wahlLeib) continue;
                                // DAS BILD DER ECKE (`gesichtMasse` bild): ob die Kamera dieses Schusses ihr Teil zeichnet (seine Ebene).
                                // Der Wurf-Zwilling (die Grobstufe auf SHADOW_TWIN_LAYER, `_gelenkStufe`) trägt dieselbe Klasse und
                                // wirft nur; bis w14-gesicht-fern lagen seine 6 299 Ecken der Kopf-Haut als Haut-Proben in jedem
                                // Bildpunkt von Lippe und Höhle (Kamera des Spiels, Radeon 341ad089: 198 von 198 Lippen-Proben in
                                // zwei Zonen, gesicht 0,333 mit Lippe und Höhle ungemessen). Mitte und Haarlinie liest nur der Kopf im Bild.
                                const bild = o.layers.test(cam.layers);
                                const pa = o.geometry.attributes.position;
                                const gf = /\/auge$/.test(n) ? __gesichtFlaeche(o, cam, T) : null; // die Fläche je Ecke (lib/gesicht-proben)
                                for (let i = 0; i < pa.count; i++) {
                                    const kn = knochen(o, i);
                                    let z = null,
                                        seite = null;
                                    if (/\/auge$/.test(n) && /^iris[LR]$/.test(kn)) {
                                        z = "iris";
                                        seite = kn;
                                    } else if (kn === "head" && /\/(haut|skin)$/.test(n)) {
                                        const ta = o.geometry.attributes.aTon;
                                        if (!ta) throw new Error(`--gesicht: ${n} trägt keinen Ton je Ecke (aTon, koerper menschTon)`);
                                        z = ZUG.get(Math.round(ta.getX(i))) || null;
                                    }
                                    if (!z) continue;
                                    o.getVertexPosition(i, v);
                                    v.applyMatrix4(o.matrixWorld);
                                    if (bild && z !== "iris" && z !== "braue") {
                                        minY = Math.min(minY, v.y);
                                        maxY = Math.max(maxY, v.y);
                                        mitte.add(v);
                                        nm++;
                                    }
                                    const ndc = v.clone().project(cam);
                                    roh.push({
                                        z,
                                        seite,
                                        bild,
                                        k: kix,
                                        a: z === "iris" ? null : albedo(o, i),
                                        g: z === "iris" ? gf[i] : undefined,
                                        w: v.clone(),
                                        d: v.distanceTo(cam.position),
                                        x: Math.floor(((ndc.x + 1) / 2) * W),
                                        y: Math.floor(((1 - ndc.y) / 2) * H),
                                    });
                                }
                            }
                        }
                        mitte.divideScalar(Math.max(1, nm));
                        const zurCam = cam.position.clone().sub(mitte);
                        const yHaar = minY + K.KOPF_SOLL.haarLinie * (maxY - minY);
                        const median = {};
                        for (const sd of ["irisL", "irisR"]) {
                            const ds = roh
                                .filter((p) => p.bild && p.seite === sd)
                                .map((p) => p.d)
                                .sort(aufsteigend);
                            median[sd] = ds.length ? rang(ds) : null;
                        }
                        // DER STRAHL DER KAMERA ZUR IRIS (KOPF_SOLL augeFrei: „Strahl", die Lider sind das Rig): je vordere Iris-Probe,
                        // ob der Strahl von der Kamera dieses Schusses sie erreicht, ohne Haut, Lid, Braue oder Haar des Kopfs zu kreuzen —
                        // die Verdeckung ist Geometrie und gilt unter jedem Bildpunkt; das Bild zeigt, DASS das Auge steht (`spur`).
                        // Bis w12-gesicht entschied das Pixel allein: an der Kamera des Spiels (6 m) trägt die Iris 1,3 Bildpunkte
                        const decke = [];
                        for (const [n, os] of teile)
                            if (!/:kopf\/auge$/.test(n)) for (const o of os) if (o.isMesh && r._leibWurzel(o) === wahlLeib) decke.push(o);
                        for (const o of decke) (o.isSkinnedMesh ? o : o.geometry).computeBoundingSphere();
                        const strahl = new T.Raycaster();
                        const richt = new T.Vector3();
                        // der Täter beim Namen: je verdeckte Probe die Klasse des ersten Treffers (Haut, Haar und Braue), das Lid als
                        // `<leib>:kopf/lid` — das Lid in seiner Lage ist die Lidspalte (lib/gesicht-proben `gesichtStrahl`, `gesichtMasse` lid)
                        const decktZu = {};
                        const frei = (p) => {
                            const s = __gesichtStrahl(strahl, richt, cam, p, decke, knochen);
                            const nm = s.treffer ? r._kopfKlasse(s.treffer)[1] : s.lid ? `${r._menschLeib(wahlLeib)}:kopf/lid` : null;
                            if (nm) decktZu[nm] = (decktZu[nm] || 0) + 1;
                            return s;
                        };
                        const proben = roh
                            .filter((p) => p.x >= 0 && p.y >= 0 && p.x < W && p.y < H)
                            .map((p) => {
                                const vorn = p.z === "iris" ? p.d < median[p.seite] : p.w.clone().sub(mitte).dot(zurCam) > 0;
                                const fr = p.z === "iris" && vorn ? frei(p) : null;
                                return {
                                    ...p,
                                    frei: fr ? fr.frei : undefined,
                                    lid: fr ? fr.lid : undefined,
                                    vorn,
                                    kalotte: p.z !== "iris" && p.w.y > yHaar,
                                };
                            });
                        const haarK = namen.map((n, j) => (n === `${r._menschLeib(wahlLeib)}:kopf/hair` ? j + 1 : 0)).filter(Boolean);
                        if (!nm) throw new Error("--gesicht: keine Kopf-Haut am Gelenk head");
                        // DIE SPUR DES AUGES (`gesichtMasse` augeFrei): je Teil des Auges, wo sein Fehlen das Pixel über der Schwelle
                        // ändert — dort steht es im Bild, auch wo ein Lid den Bildpunkt mit ihm teilt (die Iris unter einem Bildpunkt)
                        const spur = {};
                        namen.forEach((n, j) => {
                            if (!/:kopf\/auge$/.test(n)) return;
                            const O = Os[j],
                                m = new Uint8Array(W * H);
                            for (let p = 0, i = 0; p < W * H; p++, i += 4)
                                m[p] = Math.abs(G[i] - O[i]) + Math.abs(G[i + 1] - O[i + 1]) + Math.abs(G[i + 2] - O[i + 2]) > schwelle ? 1 : 0;
                            spur[j + 1] = m;
                        });
                        const ungefenstert = K.gesichtMasse(u8, teil, W, H, proben, haarK, { gemischt, spur });
                        // DAS GESICHT IM MESS-FENSTER (w27-traa-fenster): an der Kamera des Spiels trägt die Iris ≈ 1 Bildpunkt, Lippe
                        // und Höhle wenige — ihre Züge las die Linse nach der Phase des Bildpunkts (gesicht 0,667 / 0,5 und lippeA
                        // 12,62 / 14,25 / 15,08 an derselben Pose, 6,11–6,13 m). Derselbe Blick, dieselbe Welt, k-fach vergrößert um
                        // die Mitte des Kopfs: die zeitliche Auflösung trägt das Fenster (`state.messFenster`, bild-kosten), die Teilung,
                        // die Spur und die Proben stehen im Fenster; Strahl, Vorderseite und Kalotte bleiben die des Spiels. Wählt die
                        // TRAA es nicht (kein Träger), misst die Linse nichts — sonst läse sie wieder die Phase.
                        const fk = 4; // vierfach: die Iris von ≈ 1 auf ≈ 4 Bildpunkte je Achse (≥ 2 × 2 rein, koerper `gesichtMasse`)
                        const mc = mitte.clone().project(cam);
                        const F = { k: fk, cx: (mc.x + 1) / 2, cy: (1 - mc.y) / 2, getragen: 0 };
                        // DIE WAHL STEHT (Bedingung des Koordinators): die Lage des Hauptbilds (`_passLageGen`, ihre Generation) vor
                        // und nach den Fenster-Schüssen — wählt jeder Pass aus der Projektion des Spiels (`_wahlMatrix`), bleibt sie
                        // dieselbe, und jeder Leser (Abschnitte, Instanzen, Streu, Werfer) behält die Wahl des Spiel-Bilds
                        // — dazu die Kaskaden (Projektion und Lage jeder Schatten-Kamera, größte Abweichung im Fenster-Schuss)
                        const lageGen = () => r._passLagen?.get("haupt")?.gen ?? null;
                        const kaskaden = () => (r.state.csmNode?.lights || []).flatMap((l) => [...l.shadow.camera.projectionMatrix.elements, ...l.shadow.camera.matrixWorld.elements]); // prettier-ignore
                        const [genVor, kVor] = [lageGen(), kaskaden()];
                        r.state.messFenster = F;
                        const Gf = [],
                            Osf = [];
                        let genErst = null,
                            kIn = [],
                            KGf = null;
                        const Zf = [];
                        try {
                            Gf.push(await schuss([]));
                            [genErst, kIn] = [lageGen(), kaskaden()];
                            for (const n of namen) Osf.push(auge(n) ? await schuss(teile.get(n)) : null);
                            KGf = await tiefen([]);
                            for (const n of namen) Zf.push(__kennZaehl(KGf.D, (await tiefen(teile.get(n))).D));
                        } finally {
                            delete r.state.messFenster;
                        }
                        const wahl = { gen: [genVor, genErst, lageGen()] };
                        wahl.steht = wahl.gen.every((g) => g === genVor);
                        wahl.kaskaden = kVor.length === kIn.length && kVor.length ? Math.max(...kVor.map((x, i) => Math.abs(x - kIn[i]))) : null;
                        const fenster = { k: fk, mitte: [+F.cx.toFixed(4), +F.cy.toFixed(4)], getragen: F.getragen, wahl };
                        if (!F.getragen || !wahl.steht) {
                            const grund = !F.getragen
                                ? "das Mess-Fenster ohne Träger (die zeitliche Auflösung setzte es nicht) — die Linse läse die Phase des Bildpunkts"
                                : `die Wahl folgte dem Fenster (Lage des Hauptbilds ${wahl.gen.join(" → ")}) — die Linse mäße eine andere Welt als die gezeichnete`;
                            gesicht ={ augeFrei: null, augeFreiGrund: grund, lippeL: null, lippeA: null, hoehleL: null, hoehleA: null, haarDeckung: null, weiss: null, irisDecke: decktZu, fenster, ungefenstert }; // prettier-ignore
                        } else {
                            const tf = __kennTeilung(Zf, KENN_N, KGf.tw, KGf.th, W, H);
                            const camF = cam.clone();
                            camF.setViewOffset(W * fk, H * fk, F.cx * W * fk - W / 2, F.cy * H * fk - H / 2, W, H);
                            const vf = new T.Vector3();
                            const probenF = proben
                                .map((p) => {
                                    vf.copy(p.w).project(camF);
                                    return { ...p, x: Math.floor(((vf.x + 1) / 2) * W), y: Math.floor(((1 - vf.y) / 2) * H) };
                                })
                                .filter((p) => p.x >= 0 && p.y >= 0 && p.x < W && p.y < H);
                            const spurF = {};
                            namen.forEach((n, j) => {
                                if (!/:kopf\/auge$/.test(n)) return;
                                const [Gx, O] = [Gf[0], Osf[j]],
                                    m = new Uint8Array(W * H);
                                for (let p = 0, i = 0; p < W * H; p++, i += 4)
                                    m[p] = Math.abs(Gx[i] - O[i]) + Math.abs(Gx[i + 1] - O[i + 1]) + Math.abs(Gx[i + 2] - O[i + 2]) > schwelle ? 1 : 0;
                                spurF[j + 1] = m;
                            });
                            gesicht = Object.assign(K.gesichtMasse(Gf[0], tf.teil, W, H, probenF, haarK, { gemischt: tf.gemischt, spur: spurF }), {
                                irisDecke: decktZu,
                                fenster,
                                ungefenstert,
                            });
                        }
                    }
                    let abstand = null;
                    if (k.abstand) {
                        const T = THREE;
                        // die Bänder: die festen Ringe des Gesetzes (vegetation.K1: 2–5 · 5–10 · 10–20 · 20–40 m) und der Ring der Nah-Wiese
                        // (ihr Radius in DIESER Welt) sind Kanten
                        const ring = r.constructor.NAH_WIESE ? r.constructor.NAH_WIESE.radius : null;
                        // `--kanten a,b`: weitere Kanten für EINE Messung (wiese-fern: die Deckung der Ferne 30–60 m)
                        const baender = [...new Set([0, 2, 5, 10, 20, 40, ring, 80, 200, ...(k.kanten || [])].filter((x) => x != null))].sort( // prettier-ignore
                            (a, b2) => a - b2
                        );
                        const zahl = {},
                            cosS = baender.slice(1).map(() => 0),
                            cosN = baender.slice(1).map(() => 0),
                            ftK = new Map(); // DIE FARBTON-STREUUNG (W1): je 2-m-Kachel des Bodens in 2–5 m die Proben
                        const pos = cam.position.clone();
                        const v = new T.Vector3();
                        const band = (d) => {
                            for (let b = 0; b < baender.length - 1; b++) if (d < baender[b + 1]) return b;
                            return -1;
                        };
                        // DER MARSCH JE POSE EINMAL (w4-stationen-schnell-a): der Treffer je 2×2-Block hängt nur an der Kamera und am
                        // gezeichneten Boden, nie an Saison, Uhr oder Klasse — ein Schuss an derselben Kamera über demselben Boden (das
                        // Jahr der Vegetation: drei Jahreszeiten an EINER Pose, vegetation.K5) liest den Treffer des vorigen
                        // (`window.__abstandSpeicher`); ein Block, den der vorige nicht marschierte, marschiert jetzt. Die Matrizen der
                        // Kamera und der Abdruck des Bodens (je Chunk Stufe, Netz und der INHALT seiner Karte und seiner Ziel-Karte; das
                        // Auge der Stufen, der Geomorph, die vorläufigen Säulen — alles, was `_bodenSichtAt` liest) fallen den Speicher
                        // bei jeder Änderung. Bis dahin rief jeder Wiesen-Schuss `_bodenSichtAt` ~20,8 Mio.-mal (≈ 1 µs je Ruf, die
                        // Mess-Wiese in der Null-Welt 20,5 s; GTX b4bcf19c je Wiesen-Schuss 30 s, die Krone 6–8 s). DER INHALT, NIE DIE
                        // IDENTITÄT (w12-wintergras): die Saison baut die Chunks im Band der Schneegrenze und am Pegel neu (`_schneeTakt`,
                        // `_pegelTakt`: neue Farbe, dieselben Höhen) — der Abdruck aus Eintrag, Karte und Netz fiel mit jedem Neubau, die
                        // Wiese des Jahrs marschierte an EINER Kamera dreimal (Radeon 79595d21: 19,2 · 17,4 · 16,4 s)
                        const abdruck = () => {
                            const a = [...cam.matrixWorld.elements, ...cam.projectionMatrix.elements, W, H, st.stufeAuge?.x, st.stufeAuge?.z];
                            for (const [k, e] of st.voxelChunks) a.push(k, e.lod, !e.mesh, e.surfMap?.join(), e.surfMapZiel?.join());
                            for (const s of st.saeulenVorlaeufig?.values() || []) a.push(s.x, s.z, s.rr, s.krone);
                            return a.concat(st.atmoUniforms?.geomorph?.value);
                        };
                        let speicher = window.__abstandSpeicher;
                        const vor = abdruck();
                        if (!(speicher?.abdruck?.length === vor.length && vor.every((x, i) => x === speicher.abdruck[i])))
                            speicher = window.__abstandSpeicher = { treffer: new Float64Array(W * H).fill(NaN) };
                        for (let y0 = 0; y0 < H; y0 += 2)
                            for (let x0 = 0; x0 < W; x0 += 2) {
                                let jemand = false;
                                for (let q = 0; q < 4; q++) {
                                    const x = x0 + (q & 1),
                                        y = y0 + (q >> 1);
                                    if (x < W && y < H && teil[y * W + x]) jemand = true;
                                }
                                if (!jemand) continue;
                                v.set(((x0 + 1) / W) * 2 - 1, -(((y0 + 1) / H) * 2 - 1), 0.5)
                                    .unproject(cam)
                                    .sub(pos)
                                    .normalize();
                                if (v.y >= -1e-4) continue;
                                // der Strahl bis zum gezeichneten Boden: Schritte wachsen mit dem Abstand, dann halbiert
                                const blk = y0 * W + x0;
                                let hit = speicher.treffer[blk];
                                if (Number.isNaN(hit)) {
                                    let t0 = 0,
                                        t = 0.2;
                                    hit = -1;
                                    while (t < baender[baender.length - 1]) {
                                        const gy = r._bodenSichtAt(pos.x + v.x * t, pos.z + v.z * t);
                                        if (gy != null && pos.y + v.y * t <= gy) {
                                            let a = t0,
                                                b = t;
                                            for (let it = 0; it < 8; it++) {
                                                const m2 = (a + b) / 2;
                                                const g2 = r._bodenSichtAt(pos.x + v.x * m2, pos.z + v.z * m2);
                                                if (g2 != null && pos.y + v.y * m2 <= g2) b = m2;
                                                else a = m2;
                                            }
                                            hit = b;
                                            break;
                                        }
                                        t0 = t;
                                        t += Math.max(0.05, 0.04 * t);
                                    }
                                    speicher.treffer[blk] = hit;
                                }
                                if (hit < 0) continue;
                                const d = Math.hypot(v.x * hit, v.z * hit);
                                const bi = band(d);
                                if (bi < 0) continue;
                                const kk = d >= 2 && d < 5 && x0 + 1 < W && y0 + 1 < H && `${Math.floor((pos.x + v.x * hit) / 2)},${Math.floor((pos.z + v.z * hit) / 2)}`;
                                if (kk) __farbtonProbe(ftK.get(kk) || ftK.set(kk, [0, 0, 0, 0]).get(kk), u8, (y0 * W + x0) * 4, W);
                                // DER WEG IST KEINE LÜCKE DER WIESE (w24-wiese-ferne): ein Boden-Pixel, dessen Treffer auf dem Weg liegt (das EINE
                                // Pfad-Feld `_pfadFeldAt` über der Hälfte — dort steht keine Karte der Ferne), zählt als `bodenSatz:weg`, nie als
                                // Grund der Wiese (vegetation.K1 liest als Grund nur `bodenSatz`): bis dahin hielt ein Ring nur „satt", solange Gras
                                // den Weg bedeckte (Mess-Wiese, 20–40 m: 581 Pixel Weg, LAI 0,88)
                                const weg = r._pfadFeldAt(pos.x + v.x * hit, pos.z + v.z * hit, pos.y + v.y * hit) > 0.5;
                                for (let q = 0; q < 4; q++) {
                                    const x = x0 + (q & 1),
                                        y = y0 + (q >> 1);
                                    const c = x < W && y < H ? teil[y * W + x] : 0;
                                    if (!c) continue;
                                    const n = weg && namen[c - 1] === "bodenSatz" ? "bodenSatz:weg" : namen[c - 1];
                                    (zahl[n] || (zahl[n] = baender.slice(1).map(() => 0)))[bi]++;
                                    cosS[bi] += -v.y;
                                    cosN[bi]++;
                                }
                            }
                        // der Abdruck NACH dem Marsch: was der Leser unterwegs anlegt (die Ziel-Karte eines Chunks im Geomorph), trägt der
                        // nächste Schuss schon — derselbe Boden
                        speicher.abdruck = abdruck();
                        abstand = {
                            baender,
                            ring,
                            augeUeberBoden: +(pos.y - (r._bodenSichtAt(pos.x, pos.z) || 0)).toFixed(2),
                            cos: cosS.map((s, b) => (cosN[b] ? +(s / cosN[b]).toFixed(4) : null)),
                            klassen: zahl,
                            farbton: { kachel: 2, band: [2, 5], belichtung: +r.state.renderer.toneMappingExposure.toFixed(4) },
                        };
                        abstand.farbton.kacheln = [...ftK].map(([kk, a]) => [kk, a[0], +a[1].toFixed(3), +a[2].toFixed(3), a[3]]);
                    }
                    // die Maske: jede Klasse in ihrem Ton über dem Bild, der Rest blau-grau
                    const ton = [
                        [255, 80, 80],
                        [80, 255, 80],
                        [80, 120, 255],
                        [255, 220, 60],
                        [255, 80, 255],
                        [60, 230, 230],
                        [255, 150, 40],
                        [180, 120, 255],
                    ];
                    const mu8 = new Uint8Array(W * H * 4);
                    for (let p = 0; p < W * H; p++) {
                        const i = p * 4;
                        const c = teil[p];
                        if (c) {
                            const f = ton[(c - 1) % ton.length];
                            for (let ch = 0; ch < 3; ch++) mu8[i + ch] = Math.round(0.6 * u8[i + ch] + 0.4 * f[ch]);
                        } else {
                            const g = 0.25 * luma709(u8, i);
                            mu8[i] = g;
                            mu8[i + 1] = g;
                            mu8[i + 2] = g + 40;
                        }
                        // das Alpha setzt `__png` deckend (welt-boot)
                    }
                    klasse = {
                        ausdruck: k.klasse,
                        schwelle,
                        rauschen,
                        misch,
                        kenn,
                        rinde,
                        toene: namen.map((n, j) => `${n}=${ton[j % ton.length].join("/")}`),
                        klassen,
                        abstand,
                        gesicht,
                        // die Armlänge, wie die Tiefe der Bildmitte sie misst
                        arm: k.arm == null ? undefined : { soll: +k.arm, ist: +(mitte(spiegel) || cam.position).distanceTo(cam.position).toFixed(3) },
                        maske: __png(mu8, W, H),
                    };
                } finally {
                    for (const [o, c] of wurf) o.castShadow = c;
                    bundlesNeu();
                    r._schattenAlleNeu();
                    verborgenLassen();
                    for (const [m, eigen, alt] of ruhen)
                        if (eigen) r[m] = alt;
                        else delete r[m];
                }
            }
            // DIE ZEIT (`--zeit Δt`, vegetation.K2): an der Pose des Bilds je Paar zwei Ausgabe-Bilder Δt auseinander unter der
            // Bild-Uhr der Bühne (`__buehneUhr.T`), am Kamm und im Tal der Böe in der Mitte des Nah-Felds (7,5 m vor dem Auge; das
            // größte und das kleinste Böen-Maß des EINEN Winds am Ort `_windAt` in der Minute ab der Bühnen-Uhr — die Laufzeit der
            // wandernden Böe bis dorthin); je Paar der Rausch-Boden derselben Uhren bei Wind 0 (die Böen-Drift `_windWob` 0: Gras
            // und Krone ruhen). Das Nah-Feld (0–15 m) aus der Tiefe des Schusses (`mitte`); die Varianz misst `boeVarianz`.
            // Headless (swiftshader, Mess-Wiese, Δt 0,25 s): Kamm 2999 über Boden 0,001, Tal 878 — Kamm/Tal 3,42, Nah-Feld 53,6 %;
            // Wind 0 (`_windWob` 0) ROT, Kamm = Boden.
            let zeit = null;
            if (k.zeit != null) {
                const U = window.__buehneUhr,
                    T0 = U.T,
                    S = auf.tiefe,
                    nah = new Uint8Array(W * H);
                for (let p = 0; p < W * H; p++) {
                    const P = mitte(S, Math.floor(((Math.floor(p / W) + 0.5) * S.th) / H) * S.tw + Math.floor((((p % W) + 0.5) * S.tw) / W));
                    nah[p] = P?.distanceTo(cam.position) <= k.nahM ? 1 : 0;
                }
                const q = cam.getWorldDirection(new THREE.Vector3()).setY(0).setLength(k.nahM / 2).add(cam.position),
                    boe = Array.from({ length: 1200 }, (_, i) => [T0 + i / 20, r._windAt(q.x, q.z, T0 + i / 20).boe]).sort((a, b) => a[1] - b[1]),
                    wob = Object.getOwnPropertyDescriptor(r, "_windWob");
                const schuss = async (t, still) => {
                    U.T = t;
                    if (still) r._windWob = () => 0;
                    try {
                        return new Uint8Array((await __ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8);
                    } finally {
                        if (wob) Object.defineProperty(r, "_windWob", wob);
                        else delete r._windWob;
                    }
                };
                const paar = async ([t, boe]) => {
                    const o = { t, boe, v: 0, boden: 0 };
                    for (const tq of [t, t + k.viertel]) {
                        const [a, b, a0, b0] = [await schuss(tq), await schuss(tq + k.zeit), await schuss(tq, 1), await schuss(tq + k.zeit, 1)];
                        o.v += __boeVarianz(a, b, nah);
                        o.boden += __boeVarianz(a0, b0, nah);
                        o.bilder = o.bilder || [__png(a, W, H), __png(b, W, H)];
                    }
                    return o;
                };
                try {
                    zeit = { dt: k.zeit, nahAnteil: nah.reduce(addiere, 0) / (W * H), tempo: r._boeWeg(T0 + 1) - r._boeWeg(T0), kamm: await paar(boe.at(-1)), tal: await paar(boe[0]) };
                } finally {
                    U.T = T0;
                }
            }
            const lum = (i) => luma709(u8, i);
            let n = 0,
                l = 0,
                k2 = 0;
            for (let y = Math.floor(H / 2); y < H - 1; y++)
                for (let x = 0; x < W - 1; x++) {
                    const i = (y * W + x) * 4;
                    const a = lum(i);
                    l += a;
                    k2 += Math.abs(a - lum(i + 4)) + Math.abs(a - lum(i + W * 4));
                    n++;
                }
            (cam.fov = fov0), cam.updateProjectionMatrix();
            window.__bildSichtZurueck();
            return {
                kamera: auf.abnahme.pose.kamera.map((v) => +v.toFixed(2)),
                abnahme: auf.abnahme,
                hell: +(l / n).toFixed(1),
                kontrast: +(k2 / (2 * n)).toFixed(2),
                dc: auf.info.drawCalls,
                dreiecke: auf.info.triangles,
                ms: Math.round(auf.ms),
                klasse,
                zeit,
                png: __png(u8, W, H),
            };
        }, k).finally(() => page.evaluate(() => void (window.__bildSichtZurueck && window.__bildSichtZurueck())).catch(() => {})); // ein Bruch im Bild lässt die Welt nie in der freien Sicht stehen

    // DIE EINE TÜR IN DIE OFFENE WELT (heiss-tausch-2 Scheibe A; Wort des Schöpfers 3.12. 10:40 „kriegen wir das nicht robuster
    // hin“): jeder Ruf, der die Welt berührt (Bild, eval, Tausch, umstellen, Neu-Laden, der Schritt der Folge …), ist ein AKT mit
    // Nummer · Autor (`x-autor`, sonst „unbenannt“) · Befehl und geht durch EINE Reihe — einer zur Zeit, in der Folge seiner Ankunft
    // (das Postfach eines Erlang-Prozesses: eine Nachricht nach der anderen). Wer wartet, liest den Halter beim Namen (`/akt`, frei:
    // der Rufer fragt ihn, solange er wartet); ein Rufer, der vor seinem Beginn geht, verlässt die Reihe still für die anderen;
    // jeder Bruch der Seite trägt den Akt, in dessen Fenster er fiel (`__werkAkt`, `_bruchMelden`). Bis hier liefen die Rufe
    // ineinander: am 3.12. 10:25 fiel ein Bild in das Neu-Laden der Folge, beide standen 10 min stumm, danach stand „ROT: DIE WELT
    // STEHT NICHT MEHR … der Rufer ist fort“ am Kopf eines anderen. Frei (kein Akt): nur, was die Welt nicht berührt
    // `je`: das Gedächtnis der Tür je Autor (sein letzter Akt: Nummer, Befehl, Beginn) — `werkbank wer` liest es an `/akt`
    // `schritte`: der IPERKA-Stand je Autor (scripts/lib/schritt.cjs, brief1 5.12.) — `/akt` → `schritte`, `dauern` die des Tages je Buchstabe
    const tuer = { nr: 0, halter: null, reihe: [], je: new Map(), letzter: null, schritte: new Map(), dauern: {} };
    const SCHRITT_LIB = require("./lib/schritt.cjs");
    // DIE LESE-AKTE NEBEN DEM HALTENDEN AKT (koordinator 4.12., die Tür B): `/status` und `/lesen` (ein eval, der nur liest — `karte`)
    // ändern die Welt nicht und gehen an der Reihe vorbei; bis hier wartete jede Karte hinter einem Bild des Meisters (> 60 s)
    const TUER_FREI = new Set(["/akt", "/stop", "/weltkopf", "/status", "/lesen", "/schritt"]);
    // DER HALTENDE AKT ENDET LAUT (die Tür B): wer die Welt länger als TUER_HALT_MS hält, dessen Arbeit bricht die Werkbank ab, sein
    // Rufer bekommt den Fehler mit Namen und Dauer (nie 0 byte), das Bruch-Buch und `/akt` (`laut`) nennen ihn; ausgenommen der
    // Umzug (ein halber zerbricht die Welt) und die Folge (sie hat Vorrang und führt die Welt an die Linie)
    const TUER_HALT_MS = 60000;
    // die Akte, die am neuen Buch messen (fluss 25, `_fadenQuittAbwarten`), und wie lange sie auf die Quittung eines Fadens warten:
    // die Hälfte der Frist der Tür — der Rest bleibt der Arbeit des Akts
    const QUITT_WEG = /^\/(eval|bild|schirm|probe|sieh|sicht|zaehlen|stufen|einschwingen|licht|albedo|gang|lauf|fluss|zerlegen)$/;
    const QUITT_FRIST_MS = 30000;
    // das Gedächtnis der Welt nach der Probe (Seite, `/probe`): je Schlüssel von `worldMeta`, den die Probe bewegte, der Stand davor;
    // trug sie den Erdbau oder die Zellen der Orte, leiten die Pläne sich am Buch von jetzt neu ab (`_ortePlaeneNeu`). → { zurueck: [Schlüssel] }
    const PROBE_GEDAECHTNIS_ZURUECK = async () => {
        const V = window.__probeGedaechtnis;
        delete window.__probeGedaechtnis;
        if (!V) return { rot: "kein Stand vor der Probe" };
        const w = r.state.worldMeta || (r.state.worldMeta = {});
        const zurueck = [];
        for (const k of new Set([...Object.keys(V), ...Object.keys(w)])) {
            if (JSON.stringify(w[k]) === V[k]) continue;
            zurueck.push(k);
            if (V[k] === undefined) delete w[k];
            else w[k] = JSON.parse(V[k]);
        }
        const orte = zurueck.some((k) => k === "erdbau" || k === "settlementCells");
        if (orte && typeof r._ortePlaeneNeu === "function") r._ortePlaeneNeu(["ortPlan", "exportSettlement"]);
        return { zurueck, ...(orte ? { orteNeu: true } : {}) };
    };
    // die Frist eines Bilds an der lebenden Welt (Regler und Ruhe zusammen): Nielsen 1993, 10 s — die Grenze, an der der Autor bei seiner Aufgabe bleibt
    const BILD_FRIST_MS = 10000;
    // die Frist des Schusses selbst (seit dem Beginn des Bild-Akts): 25 s vor der Wand der Tür bleiben für Rücklese, Abnahme und PNG
    const BILD_SCHUSS_MS = TUER_HALT_MS - 25000;
    const tuerLaut = [];
    // die Akte, die ihren Rufer nicht überleben (unten, KEIN AKT ÜBERLEBT SEINEN RUFER): 4 s Gnade, der Abbruch antwortet binnen 1 s
    // AUCH DER EVAL (koordinator, 4.12. 02:25 am Meister): Akt 185 (holz · eval) hielt die Tür 369 s nach dem Tod seines Rufers — ein
    // Versprechen in der Seite, das nie endet; zwei Macher standen dahinter, die Welt brauchte den Neustart. Der Umzug bleibt ausgenommen
    const [VERWAIST_WEG, VERWAIST_MS] = [/^\/(bild|tausch|eval)\b/, 4000];
    // die Wege, die die Welt umziehen: ihr Rufer bricht sie nie ab (unten, DER UMZUG LÄUFT ZU ENDE)
    const UMZUG_WEG = /^\/(umstellen|reload|heilen)\b/; // die Heilung (`heilen`) ist ein Umzug: sie läuft zu Ende, laut je TUER_HALT_MS
    // ein Tausch merkt sich die Fassung, die der Server der Seite JETZT trägt (git-Prüfsumme, Zeilenenden wie der Baum), und den Kopf;
    // ein Griff, der nicht liest, bleibt ohne Prüfsumme — ungebucht (fail-closed)
    const tauschMerken = async (akt, dateien) => {
        const kopf = gitRuf("rev-parse", "HEAD").stdout.trim();
        const genannt = [];
        for (const u of dateien) {
            let datei = String(u), blob = null;
            try {
                const basis = new URL(".", page.url()), url = new URL(u, basis);
                datei = decodeURIComponent(url.pathname).slice(decodeURIComponent(basis.pathname).length);
                const r = await fetch(url.origin + url.pathname, { cache: "no-store" });
                if (r.ok) {
                    const buf = Buffer.from(await r.arrayBuffer());
                    blob = gitBlob(datei, buf);
                    weltTraegt.set(datei, buf.toString("utf8"));
                }
            } catch {}
            genannt.push(datei);
            tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei, seit: Date.now(), kopf, blob, amKopf: gitRuf("rev-parse", "-q", "--verify", `${kopf}:${datei}`).stdout.trim() }); // prettier-ignore
        }
        return genannt;
    };
    // DER TAUSCH IN DER SEITE (die EINE Naht für `/tausch` und `/probe`): `stammTausch` · `fadenTausch` · `kernTausch` lesen ihren Text
    // wie immer über `fetch` — trägt der Akt den Text selbst (`texte`: Pfad → Inhalt, aus dem Baum des Rufers oder vom Kopf der Welt),
    // antwortet die Seite für genau diese Pfade mit ihm, solange der Tausch läuft; jede andere Datei geht an den Server der Seite.
    // So tauscht die Welt einen Stand, den ihr Baum nie trägt.
    // DER GELADENE TEXT KOMMT VON DER TÜR (fluss 22, `getragen`): je Datei, die das Urteil vergleicht (die Zeile des Kerns und die
    // Zeilen, die ihn lesen, oder das Buch), legt die Tür VOR dem Tausch den Text in `_buchTexte`, den die Seite trägt — aus der
    // EINEN Quelle `weltFassung` (der letzte Tausch, sonst `git show <Kopf des Ladens>`), nur wo die Seite noch keinen eigenen hat.
    // Bis hier las die Seite den Speicher des Browsers, den ihr eigener Abruf eben neu geschrieben hatte
    const ladeText = new Map(); // `${ladeKopf}:${datei}` → Text (ein Kopf ändert sich nie; ein git-Ruf ≈ 0,6 s)
    const getragenFuer = async (arg, texte) => {
        const dateien = new Set(arg.datei ? [arg.datei] : []);
        if (arg.kern) {
            let M = [];
            try {
                M = JSON.parse((texte && texte["cores.manifest.json"]) || fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
            } catch {}
            for (const c of M) if (c && (c.id === arg.kern || (c.liest || []).includes(arg.kern))) for (const d of c.scripts) dateien.add(d);
        }
        const hat = new Set(await page.evaluate((ds) => ds.filter((d) => r._buchTexte && r._buchTexte.has(d)), [...dateien]));
        const aus = {};
        for (const k of ladeText.keys()) if (!k.startsWith(`${welt.ladeKopf}:`)) ladeText.delete(k); // ein neues Laden, ein neuer Kopf
        for (const d of dateien) {
            if (hat.has(d)) continue;
            try {
                aus[d] = weltTraegt.has(d) ? weltTraegt.get(d) : ladeText.get(`${welt.ladeKopf}:${d}`);
                if (aus[d] === undefined) ladeText.set(`${welt.ladeKopf}:${d}`, (aus[d] = weltFassung(weltTraegt, d, welt.ladeKopf, (ref) => gitRuf("show", ref)))); // prettier-ignore
            } catch {
                delete aus[d]; // die Datei trug der Kopf des Ladens nicht: unbekannt, das Urteil sagt „bauer“ laut
            }
        }
        return aus;
    };
    // die Probe fragt das Urteil VOR dem Tausch (`kernUrteil`): derselbe geladene Text liegt vorher in der Seite
    const getragenLegen = async (arg, texte) =>
        page.evaluate((getragen) => {
            const B = r._buchTexte || (r._buchTexte = new Map());
            for (const [d, t] of Object.entries(getragen)) if (!B.has(d)) B.set(d, t);
        }, await getragenFuer(arg, texte));
    const seitenTausch = async (arg, texte) =>
        page.evaluate(
            async (id, datei, texte, getragen) => {
                const B = r._buchTexte || (r._buchTexte = new Map());
                for (const [d, t] of Object.entries(getragen)) if (!B.has(d)) B.set(d, t);
                const echt = window.fetch;
                const basis = decodeURIComponent(new URL(".", location.href).pathname);
                if (texte)
                    window.fetch = (u, o) => {
                        const p = decodeURIComponent(new URL(typeof u === "string" ? u : u.url, location.href).pathname).slice(basis.length);
                        if (texte[p] === undefined) return echt(u, o);
                        return Promise.resolve(new Response(texte[p], { status: 200, headers: { "Content-Type": "text/javascript" } }));
                    };
                try {
                    if (datei && datei === AnazhRealm.FADEN_QUELLE.faden) return { ok: await r.fadenTausch(datei) };
                    return { ok: datei ? await r.stammTausch(datei) : await r.kernTausch(id) };
                } catch (e) {
                    return { fehler: String((e && e.message) || e) };
                } finally {
                    window.fetch = echt;
                }
            },
            arg.kern || null,
            arg.datei || null,
            texte || null,
            await getragenFuer(arg, texte)
        );
    // DIE STIMME DER WELT IM AKT (die Probe, vorher und nachher): das Bruch-Buch, der Wurf, je Sprosse ihr Rot, die Bildzeit (Median
    // von 15 Takten der Werkbank) — gelesen in der Seite, ohne zweiten Akt
    const seitenStimme = () =>
        page.evaluate(async () => {
            const t = [];
            for (let i = 0; i < 15; i++) {
                const a = performance.now();
                await __werkTakt();
                t.push(performance.now() - a);
            }
            t.sort((x, y) => x - y);
            // je Sprosse der schlechteste Wert je Wort und ihre Orte mit den Wörtern, die dort reißen (`schubUrteil`: neu rot oder schlechter)
            const haelt = (m) => m.wert !== null && (m.richtung === "≤" ? m.wert <= m.soll : m.richtung === "<" ? m.wert < m.soll : m.richtung === ">" ? m.wert > m.soll : m.wert >= m.soll); // prettier-ignore
            const S = [...(r._sprossenStand || new Map())];
            const je = S.map(([id, s]) => [id, { masse: (s.masse || []).map((m) => [m.wort, m.wert, m.richtung, m.soll]), orte: (s.jeOrt || []).map((o) => [o.ort, o.masse.filter((m) => !haelt(m)).map((m) => m.wort).join(", ")]) }]); // prettier-ignore
            return { wurf: window.__werkWurf || null, sprossen: S.map(([id, s]) => [id, s.schweigt ? "STILL: " + s.schweigt : s.rot.join(", ")]), sprossenJe: je, ms: +t[7].toFixed(1) }; // prettier-ignore
        }).then(async (s) => Object.assign(await page.evaluate(BRUCH_STAND_JS), s));
    // DER RUF IM AKT (die Probe fährt ihren inneren Akt — `/eval`, `/bild`, `/schirm` — durch denselben Server, ohne die Tür ein
    // zweites Mal anzustehen): das Zeichen des haltenden Akts und das Geheimnis dieser Werkbank
    const IM_AKT_GEHEIM = require("crypto").randomBytes(12).toString("hex");
    const imAktRuf = (akt, weg, last) =>
        new Promise((ja, nein) => {
            const q = http.request({ host: "127.0.0.1", port: PORT, path: weg, method: "POST", agent: false, headers: { "Content-Type": "application/json", "x-im-akt": String(akt.nr), "x-akt-geheim": IM_AKT_GEHEIM, "x-autor": akt.autor } }, (a) => { // prettier-ignore
                let d = "";
                a.on("data", (c) => (d += c));
                a.on("end", () => {
                    try {
                        ja(JSON.parse(d));
                    } catch {
                        nein(new Error(`${weg} im Akt: keine Antwort (${d.length} byte)`));
                    }
                });
            });
            q.on("error", nein);
            q.end(JSON.stringify(last || {}));
        });
    // gebucht: die getauschte Fassung ist Byte für Byte die des Kopfs von jetzt — oder die des Kopfs von damals, und der von jetzt
    // trägt dieselbe Datei bis auf die Nummer der Versions-Stufe (`tauschGebuchtJe`); das Urteil je (Kopf damals, jetzt, Datei, Fassung)
    // einmal. DIE KOSTEN AN DER ÄNDERUNG (fluss 20, Gebot 7; Meister 5.12. 16:51: der Tausch-Akt der Folge hielt die Tür 65 s — fünf
    // git-Rufe je Tausch seit dem Laden, 62 Akte, ≈ 0,94 s je Ruf, die Frist riss, die Seite lud neu): `nur` (die Dateien DIESES Tauschs)
    // wählt VOR jedem git-Ruf, und die offenen Einträge fragen git zusammen — zwei Rufe, nie einer je Akt der Geschichte
    const tauschGebucht = new Map();
    let tauschGebuchtAm = null;
    // DER KOPF DES BAUMS FÜR `/akt` (fluss 24; Meister 5.12.: `/akt` kostete 68–81 ms, ein git-Ruf synchron im Faden der Tür — jeder
    // wartende Rufer fragt `/akt` je 1,5 s, sechs Wartende hielten die Tür ≈ 0,3 s je Sekunde zu, jeder Lese-Ruf stand dahinter):
    // der Kopf gilt KOPF_FRIST_MS, dann frisch — der Faden der Tür rechnet nie git für jeden Blick
    const KOPF_FRIST_MS = 2000;
    const kopfJetzt = { sha: null, um: 0 };
    const tauschBild = (nur = null) => {
        const liste = nur ? tauschSeitLaden.filter((t) => nur.includes(t.datei)) : tauschSeitLaden;
        if (!liste.length) return [];
        if (nur || Date.now() - kopfJetzt.um > KOPF_FRIST_MS) Object.assign(kopfJetzt, { sha: gitRuf("rev-parse", "HEAD").stdout.trim(), um: Date.now() }); // prettier-ignore
        const jetzt = kopfJetzt.sha;
        if (tauschGebuchtAm !== jetzt) (tauschGebucht.clear(), (tauschGebuchtAm = jetzt)); // der Schlüssel trägt den Kopf: ein alter ist tot
        const k = (t) => [t.kopf, t.datei, t.blob].join("|");
        const offen = [...new Map(liste.filter((t) => !tauschGebucht.has(k(t))).map((t) => [k(t), t])).values()];
        try {
            for (const [t, v] of tauschGebuchtJe(offen, jetzt)) tauschGebucht.set(k(t), v);
        } catch (e) {
            console.log(`[tür] gebucht ungelesen (${offen.length} Einträge, bleiben ungebucht): ${String(e.message || e).slice(0, 160)}`);
        }
        return liste.map((t) => ({ nr: t.nr, autor: t.autor, datei: t.datei, ...(t.methode ? { methode: t.methode } : {}), seitS: Math.round((Date.now() - t.seit) / 1000), kopf: t.kopf.slice(0, 10), blob: t.blob, gebucht: tauschGebucht.get(k(t)) === true })); // prettier-ignore
    };
    const aktBild = (a) => a && { nr: a.nr, autor: a.autor, was: a.was, id: a.id, seitS: Math.round((Date.now() - (a.seit || a.ankunft)) / 1000), ...(a.haelt && { haelt: a.haelt[a.haelt.length - 1] }) }; // prettier-ignore
    const aktZeile = (a) => `Akt ${a.nr}: ${a.autor} · ${a.was}, seit ${Math.round((Date.now() - a.seit) / 1000)} s`;
    const tuerWeiter = () => {
        if (tuer.halter || !tuer.reihe.length) return;
        const a = (tuer.halter = tuer.reihe.splice(tuerWahl(tuer.reihe, tuer.letzter), 1)[0]);
        tuer.letzter = a.autor;
        a.seit = Date.now();
        a.los(true);
        // die Folge ist frei, nur ihr TAUSCH und ihr STAND nicht (koordinator 4.12.: ein Tausch der Folge hielt die Tür 484 s, ihr Stand
        // wartete auf eine lebende Welt) — fällt der Tausch, lädt sie neu; fällt der Stand, steht er beim Namen
        if (!UMZUG_WEG.test(a.weg || "") && a.weg !== "/probe" && (a.autor !== "folge" || /^\/(tausch|eval)\b/.test(a.weg || ""))) a.uhr = setTimeout(() => tuerHaltLaut(a), TUER_HALT_MS); // prettier-ignore
        // der Umzug läuft zu Ende, doch er schweigt nie: je TUER_HALT_MS nennt die Welt, wer ihn hält (`umzugHalter`) — im Log, in `/akt`
        // (`halter.haelt`, die wartenden Rufer lesen es) und in seiner Antwort (`haelt`)
        else if (UMZUG_WEG.test(a.weg || "")) a.uhr = setInterval(() => umzugHaelt(a), TUER_HALT_MS);
    };
    const umzugHaelt = async (a) => {
        if (tuer.halter !== a) return;
        const h = await page
            .evaluate(() => [r._weltOffen ? r._weltOffen() : null, globalThis.__wartet || null, r._weltStand || null])
            .then(([o, w, s]) => umzugHalter(o, w, s), (e) => `die Seite antwortet nicht (${String((e && e.message) || e).slice(0, 120)})`); // prettier-ignore
        if (tuer.halter !== a) return;
        const text = `TÜR: Akt ${a.nr} (${a.autor} · ${a.was}) zieht die Welt seit ${Math.round((Date.now() - a.seit) / 1000)} s um — er läuft zu Ende; es hält: ${h}`; // prettier-ignore
        (a.haelt || (a.haelt = [])).push(text);
        console.log(`[tür] ${text}`);
        tuerLaut.push({ nr: a.nr, autor: a.autor, was: a.was, s: Math.round((Date.now() - a.seit) / 1000), um: new Date().toISOString(), haelt: h }); // prettier-ignore
        tuerLaut.splice(0, Math.max(0, tuerLaut.length - 20));
    };
    const tuerHaltLaut = async (a) => {
        if (tuer.halter !== a) return;
        // DER AKT OHNE ERGEBNIS NENNT, WAS HIELT (fluss 25; Meister 5.12.: vier Bilder von stadt 3 und wuchs 3 endeten an der Frist, der
        // Rufer las nur „hielt die Welt 60 s“): was die Seite in diesem Augenblick baut und worauf sie wartet (`umzugHalter`, dieselbe Lesung
        // wie am Umzug), in höchstens 1 s gelesen
        const h = await Promise.race([page.evaluate(() => [r._weltOffen ? r._weltOffen() : null, globalThis.__wartet || null, r._weltStand || null]).then(([o, w, s]) => umzugHalter(o, w, s), () => null), sleep(1000).then(() => null)]); // prettier-ignore
        if (tuer.halter !== a) return;
        const text = `TÜR: Akt ${a.nr} (${a.autor} · ${a.was}) hielt die Welt ${Math.round((Date.now() - a.seit) / 1000)} s — beendet (Frist ${TUER_HALT_MS / 1000} s; teile die Arbeit in Akte unter der Frist)${h ? ` — in der Seite hielt: ${h}` : " — die Seite antwortete in 1 s nicht (ihr Haupt-Faden rechnet)"}`; // prettier-ignore
        a.verwaist = true;
        if (a.laut) a.laut(text);
        const n = await abbrechen();
        console.log(`[tür] ${text} · ${n} Abbruch`);
        tuerLaut.push({ nr: a.nr, autor: a.autor, was: a.was, s: Math.round((Date.now() - a.seit) / 1000), um: new Date().toISOString() });
        tuerLaut.splice(0, Math.max(0, tuerLaut.length - 20));
        await page.evaluate((t) => r._bruchMelden(t), text).catch(() => {});
        tuerAus(a);
    };
    const tuerAus = (a) => {
        clearTimeout(a.uhr);
        if (tuer.halter === a) tuer.halter = null;
        else if (tuer.reihe.includes(a)) (tuer.reihe.splice(tuer.reihe.indexOf(a), 1), a.los(false));
        tuerWeiter();
    };
    // DER SPEICHER DER SEITE AM ENDE JEDES AKTS (fluss 3, 4.12.: die Meister-Welt starb 20:37 am V8-OOM „young object promotion failed“ in
    // einem Isolat von 137 MB, bei 17,7 GB freiem Commit des Systems — das Abbild, Parameter der Ausnahme 0xe0000008: Größe 0 · Grenze
    // 63,0 GB · frei 17,7 GB, partition_alloc oom.cc): die Grenze ist der Käfig der Zeiger, EIN Käfig von 4 GiB für ALLE Isolate einer
    // Seite — Haupt-Faden und jeder Faden (V8 docs heap/pointer-compression: „a single cage shared across all isolates in a process“).
    // Gelesen je Akt, ohne Mess-Lauf: der belegte Heap (`totalSize`, CDP Runtime.getHeapUsage) der Seite und jedes ihrer Fäden, die
    // Grenze der Seite (`performance.memory.jsHeapSizeLimit`, gedeckelt am Käfig), der Ort des Spielers (der Ort der Heilung) und die
    // Sprossen, die jetzt ROT stehen (das Gedächtnis des fremden Rots, `/probe`). Ein Faden, der binnen SPEICHER.fristMs nicht antwortet
    // (er rechnet), zählt als still — nie wartet die Tür auf ihn
    const SPEICHER = Object.freeze({ kaefigMb: 4096, rotAnteil: 0.75, fristMs: 400, standMs: 60000, gcMs: 5000 });
    const speicher = { mb: null, stand: null, lesungen: [], je: new Map(), grenzeMb: null };
    const sprossenRot = new Map(); // je Sprosse der letzte Augenblick, an dem die Welt sie ROT trug (`speicherLesen`, `/probe`)
    const speicherLesen = async () => {
        const frist = (p) => Promise.race([p.catch(() => null), sleep(SPEICHER.fristMs).then(() => null)]);
        const mb = (h) => (h ? h.totalSize / 1048576 : 0);
        const [kopf, w] = await Promise.all([
            frist(kopfCdp.send("Runtime.getHeapUsage")),
            frist(page.evaluate(() => {
                const p = window.st && st.playerMesh && st.playerMesh.position;
                const rot = [...((window.r && r._sprossenStand) || new Map())].filter(([, s]) => s && !s.schweigt && s.rot && s.rot.length).map(([id]) => id); // prettier-ignore
                return { ort: p && Number.isFinite(p.x) ? [Math.round(p.x), Math.round(p.z)] : null, grenze: performance.memory ? performance.memory.jsHeapSizeLimit : null, rot }; // prettier-ignore
            })),
        ]);
        if (!kopf) return null;
        const faeden = await Promise.all(page.workers().map((f) => frist(f.client.send("Runtime.getHeapUsage"))));
        if (w && w.ort) heil.ort = w.ort;
        if (w) for (const id of w.rot) sprossenRot.set(id, Date.now());
        const grenze = Math.min(SPEICHER.kaefigMb, w && w.grenze ? w.grenze / 1048576 : SPEICHER.kaefigMb);
        return { mb: mb(kopf) + faeden.reduce((s, h) => s + mb(h), 0), seite: mb(kopf), faeden: faeden.length, still: faeden.filter((h) => !h).length, grenze }; // prettier-ignore
    };
    // die Zeile des Akts und sein Urteil: das Delta gegen den Akt davor, je Autor · Befehl summiert (`/akt` nennt die größten — der Täter
    // des Wachstums beim Namen); über der Schwelle (SPEICHER.rotAnteil des Käfigs: das letzte Viertel trägt den Zuwachs eines Akts und die
    // Evakuierung des Mark-Compact, an der die Seite starb) ROT mit Autor und Befehl — die Werkbank lädt die Welt am Ort neu, BEVOR sie stirbt
    const speicherZeile = async (akt) => {
        let s = await speicherLesen().catch(() => null);
        if (!s) return "";
        // WAS STEHT, NICHT DER HUB (fluss 4; Meister 4.12.: die Tür zeigte 21:41:09 2 783 MB, 21:41:42 1 731 — über 1 GB fiel mit dem
        // Aufräumen in 30 s): die Zeile je Autor rechnet am STAND (das Minimum der Lesungen der letzten SPEICHER.standMs), nie am Hub eines
        // Akts; und bevor die Schwelle die Welt neu lädt, räumt die Werkbank selbst auf (HeapProfiler.collectGarbage in Seite und Fäden)
        // und urteilt über das, was danach steht
        if (s.mb >= SPEICHER.rotAnteil * s.grenze && akt.weg !== "/heilen") {
            const gc = (c) => Promise.race([c.send("HeapProfiler.collectGarbage").catch(() => null), sleep(SPEICHER.gcMs)]);
            await Promise.all([gc(kopfCdp), ...page.workers().map((f) => gc(f.client))]);
            s = (await speicherLesen().catch(() => null)) || s;
        }
        const jetzt = Date.now();
        speicher.lesungen = (speicher.lesungen || []).filter((l) => jetzt - l.t <= SPEICHER.standMs).concat({ t: jetzt, mb: s.mb });
        const stand = Math.min(...speicher.lesungen.map((l) => l.mb));
        const d = speicher.stand == null ? 0 : stand - speicher.stand;
        speicher.stand = stand;
        speicher.mb = s.mb;
        speicher.grenzeMb = s.grenze;
        const k = `${akt.autor} · ${akt.was.split(" ")[0]}`;
        const j = speicher.je.get(k) || { mb: 0, n: 0 };
        speicher.je.set(k, { mb: j.mb + d, n: j.n + 1 });
        const zeile = ` · Speicher ${Math.round(s.mb)} MB, stehend ${Math.round(stand)} (${d >= 0 ? "+" : ""}${Math.round(d)}) in ${s.faeden + 1} Isolaten (Seite ${Math.round(s.seite)}${s.still ? `, ${s.still} Fäden still` : ""}) von ${Math.round(s.grenze)}`; // prettier-ignore
        if (s.mb >= SPEICHER.rotAnteil * s.grenze && akt.weg !== "/heilen") {
            const text = `SPEICHER ROT: Akt ${akt.nr} (${akt.autor} · ${akt.was}) hob die Seite auf ${Math.round(s.mb)} MB (${d >= 0 ? "+" : ""}${Math.round(d)}) von ${Math.round(s.grenze)} — über ${Math.round(SPEICHER.rotAnteil * 100)} % des Käfigs; die Werkbank lädt die Welt am Ort neu, bevor sie stirbt`; // prettier-ignore
            tod(text);
            void heilen(text, { browser: false });
        }
        return zeile;
    };
    // DIE HEILUNG (fluss 3): stirbt die Seite (der Browser riss) oder steht ihr Speicher ROT, bringt die Werkbank die Welt SELBST zurück —
    // als Akt der Tür vor jedem Wartenden (der Haltende fällt an der toten Seite von selbst): ein neuer Browser am selben Profil (nach dem
    // Tod) oder die Seite neu (vor ihm), dann der Ort des Spielers (`heil.ort`, am Ende jedes Akts gelesen) und die lebende Bühne. Solange
    // sie läuft, antwortet jeder freie Ruf „DIE WELT HEILT seit n s“ (die Folge liest es, `/akt` trägt `heilt`), jeder Akt wartet in der
    // Reihe; das Ende steht im Log, in `seite-<Port>.log` und als Streifen über der neuen Seite. Fällt die Geburt, versucht sie es
    // nach HEIL_PAUSE_MS neu, dreimal — dann steht die Welt laut tot (`heil.tot`), nie still
    const HEIL_PAUSE_MS = 10000;
    // der Stand des Herzschlags (`bildPuls`): `aktEnde` das Ende des letzten Akts, der die Welt änderte (Umstellen, Neu-Laden, Tausch,
    // Heilung — danach lädt die Seite, ihr stummer Haupt-Faden ist ein Stau, kein Tod), `geheilt` die Zeit der letzten Heilung des Schlags
    const puls = { stand: null, jetzt: null, tot: null, laeuft: false, aktEnde: null, geheilt: null };
    async function heilen(grund, { browser: neu = false } = {}, versuch = 1) {
        if (heil.an || heil.ende) return;
        const t0 = Date.now();
        heil.an = { grund, seit: t0, n: ++heil.n, neu };
        tod(`HEILUNG ${heil.n}${versuch > 1 ? ` (Versuch ${versuch})` : ""}: ${grund} — die Werkbank bringt die Welt am Ort zurück`);
        const akt = { nr: ++tuer.nr, autor: "werkbank", was: "heilen", weg: "/heilen", id: "", ankunft: t0, art: "aendert" };
        const drin = new Promise((ja) => (akt.los = ja));
        tuer.reihe.unshift(akt);
        tuerWeiter();
        await drin;
        const ort = heil.ort;
        let fiel = null;
        try {
            if (neu) {
                await browser.close().catch(() => {});
                if (SERIE) serieOhneWiederkehr(profil);
                await geburt();
                stichCdp = null;
                wirt = null;
            }
            await lade();
            await loopAus();
            const fern = ort && (await page.evaluate(([x, z]) => Math.hypot(st.playerMesh.position.x - x, st.playerMesh.position.z - z) > r._voxelChunkConfig(0).span, ort)); // prettier-ignore
            if (fern) await umstellen(ort[0], ort[1], { ort: `${ort[0]} ${ort[1]}`, dorfZug: true });
            if (welt.lebt) await page.evaluate(() => (window.__buehneAus && __buehneAus(), __loop(true)));
            speicher.mb = null;
            const text = `DIE WELT HEILTE nach ${((Date.now() - t0) / 1000).toFixed(0)} s: ${grund} — ${neu ? "Browser und Seite" : "die Seite"} neu, der Spieler am Ort ${ort ? ort.join(" ") : "des Starts"} (Heilung ${heil.n})`; // prettier-ignore
            tod(text);
            await page.evaluate((t) => (r._bruchMelden(t), r._kernBanner("heil-banner", t)), text).catch(() => {});
            const diese = page;
            setTimeout(() => diese === page && page.evaluate(() => r._kernBanner("heil-banner", null)).catch(() => {}), 120000).unref();
        } catch (e) {
            fiel = fehlerText(e).split("\n")[0];
            tod(`HEILUNG ${heil.n} FIEL nach ${((Date.now() - t0) / 1000).toFixed(0)} s: ${fiel}`);
        } finally {
            heil.an = null;
            puls.aktEnde = Date.now();
            tuerAus(akt);
        }
        if (!fiel) return (heil.tot = null);
        if (versuch >= 3) return void tod((heil.tot = `DIE WELT IST TOT: drei Heilungen fielen (zuletzt ${fiel}) — die Werkbank braucht die Hand`)); // prettier-ignore
        setTimeout(() => void heilen(grund, { browser: true }, versuch + 1), HEIL_PAUSE_MS).unref();
    }
    // DER HERZSCHLAG DER TÜR (fluss 8, `bildUrteil`): je `BILD_PULS.alleMs` EIN Lese-Wert der Seite (nie ein Akt, nie ein Pixel); ist das
    // Bild tot, steht es mit Grund im Log und in `seite-<Port>.log`, `/akt` trägt es (`bild`, `tot`), das Bruch-Buch der Seite nennt es,
    // und die Werkbank heilt die Welt am Ort (`heilen` — dieselbe Heilung wie beim Tod des Browsers); die Folge sagt es ROT
    const bildPuls = async () => {
        if (puls.laeuft || !heil.bereit || heil.ende) return;
        puls.laeuft = true;
        try {
            const ruht = heil.an ? "die Welt heilt" : tuer.halter || tuer.reihe.length ? "ein Akt hält die Tür" : !welt.lebt ? "die Welt ruht zwischen den Akten (ohne folge --lebt)" : null; // prettier-ignore
            const s = ruht ? null : await Promise.race([page.evaluate(BILD_PULS_SEITE).catch(() => null), sleep(BILD_PULS.evalMs).then(() => null)]); // prettier-ignore
            // begann während des Lesens ein Akt oder die Heilung, ruht der Schlag (der Akt hält den Loop gewollt an)
            const spaet = heil.an || tuer.halter || tuer.reihe.length ? "ein Akt hält die Tür" : null;
            const u = bildUrteil(puls.stand, s, { jetzt: Date.now(), ruht: ruht || spaet, aktEnde: puls.aktEnde });
            puls.stand = u.stand;
            puls.jetzt = u.bild;
            // DIE LEISTUNG DER WELT (werk11): `_leistung` der Seite (FPS · Bildzeit · p95 · leitstand_ms), derselbe Wert wie die Leiste — `/akt` → `leistung`
            if (s && s.leistung) puls.leistung = s.leistung;
            if (!u.tot) return void (puls.tot = null);
            if (puls.tot) return; // derselbe Tod steht schon, die Heilung läuft oder fiel laut
            puls.tot = u.tot;
            // die Heilung folgt dem Grund: ein verdeckter Tab kommt nach vorn, ein ausgeschalteter Loop läuft wieder — alles andere lädt
            // die Welt am Ort neu (ein Neu-Laden heilte keinen verdeckten Tab: ohne requestAnimationFrame entsteht kein erstes Bild)
            const steht = s && /^kein neues Bild/.test(u.tot);
            // DIE HEILUNG KREIST NIE (Koordinator 5.12.: OMEN 4851 lud nach dem Umstellen neu, ein Gerät, das minutenlang lädt, kreiste
            // Laden → Stau → „tot“ → Laden): heilte der Schlag dieselbe Welt eben schon (`heilKreist`), hört er auf und sagt es laut
            const kreist = !steht && heilKreist(puls.geheilt, Date.now());
            const griff = steht && s.verdeckt ? "der Tab kommt nach vorn" : steht && s.loop === false ? "der Loop läuft wieder" : kreist ? `die Heilung kreist (die letzte vor ${Math.round((Date.now() - puls.geheilt) / 1000)} s) — die Werkbank lädt NICHT erneut, die Welt braucht die Hand` : "die Werkbank lädt die Welt am Ort neu"; // prettier-ignore
            const text = `DAS BILD IST TOT: ${u.tot} — ${griff}`;
            tod(text);
            await Promise.race([page.evaluate((t) => r._bruchMelden(t), text).catch(() => {}), sleep(BILD_PULS.evalMs)]);
            if (steht && s.verdeckt) await page.bringToFront().catch((e) => tod(`der Tab kam nicht nach vorn: ${fehlerText(e).split("\n")[0]}`));
            else if (steht && s.loop === false) await Promise.race([page.evaluate(() => (window.__buehneAus && __buehneAus(), __loop(true))).catch(() => {}), sleep(BILD_PULS.evalMs)]); // prettier-ignore
            else if (!kreist) {
                puls.geheilt = Date.now();
                void heilen(text, { browser: false });
            }
        } finally {
            puls.laeuft = false;
        }
    };
    // ein Wurf des Schlags steht beim Namen und reißt nie die Werkbank (eine verworfene Zusage beendete den Prozess)
    setInterval(() => void bildPuls().catch((e) => tod(`der Herzschlag des Bilds warf: ${fehlerText(e).split("\n")[0]}`)), BILD_PULS.alleMs).unref(); // prettier-ignore
    heil.bereit = true;
    const steuer = http.createServer((req, res) => {
        let d = "";
        req.on("data", (c) => (d += c));
        req.on("end", async () => {
            let akt = null;
            const send = (o) => {
                if (res.headersSent) return;
                res.setHeader("Content-Type", "application/json");
                // jede Antwort trägt ihre Dauer und ihren Akt — ein Akt dazu, wie lange er in der Reihe wartete (`wartete`, ms: der Rufer
                // sieht, ob sein Lesen neben die Reihe gehört, `lies`)
                // DER SCHRITT OHNE RUF: ein Tausch-Akt ist R (der erste nach E) oder ein Versuch in K mit seinem Urteil; und jede Antwort an
                // einen Autor trägt vorn, was sein Koordinator ihm legte (`schritt --an`) — kein Warten, kein Postfach
                const wer = String(req.headers["x-autor"] || "");
                if (akt && akt.weg === "/tausch") {
                    const r = SCHRITT_LIB.schrittFort(tuer.schritte.get(akt.autor), { zug: !o.fehler }, Date.now(), tuer.dauern);
                    if (r.e) tuer.schritte.set(akt.autor, r.e);
                    if (r.zeile) SCHRITT_LIB.schrittAn(tuer.schritte, akt.autor, r.zeile, "tür", Date.now());
                }
                const koordinator = wer && wer !== "unbenannt" ? SCHRITT_LIB.schrittAbholen(tuer.schritte, wer) : [];
                res.end(JSON.stringify(Object.assign({ ms: Date.now() - t0 }, akt ? { akt: akt.nr, ...(akt.seit ? { wartete: akt.seit - akt.ankunft } : {}), ...(akt.quitt ? { quittung: akt.quitt } : {}) } : {}, o, koordinator.length ? { koordinator } : {}))); // prettier-ignore
            };
            let b = {};
            try {
                b = d ? JSON.parse(d) : {};
            } catch {}
            const t0 = Date.now();
            // DIE HEILUNG UND DER SPEICHER IN `/akt` (fluss 3): `heilt` (Grund, seit), `tot` (drei Heilungen fielen), der Speicher der Seite und je
            // Autor · Befehl, was seine Akte am Speicher ließen (die größten zuerst — der Täter des Wachstums beim Namen)
            const speicherBild = () => ({ mb: speicher.mb == null ? null : Math.round(speicher.mb), stehendMb: speicher.stand == null ? null : Math.round(speicher.stand), grenzeMb: speicher.grenzeMb && Math.round(speicher.grenzeMb), je: [...speicher.je].sort((a, b) => b[1].mb - a[1].mb).slice(0, 8).map(([k, v]) => `${k}: ${v.mb >= 0 ? "+" : ""}${Math.round(v.mb)} MB in ${v.n} Akten`) }); // prettier-ignore
            const heiltBild = () => (heil.an ? { grund: heil.an.grund, seitS: Math.round((Date.now() - heil.an.seit) / 1000), n: heil.an.n } : null);
            if (req.url === "/akt") SCHRITT_LIB.schrittAltern(tuer.schritte, Object.fromEntries(tuer.je), Date.now()); // der Beendete verlässt das Gedächtnis
            if (req.url === "/akt") return send({ halter: aktBild(tuer.halter), reihe: tuer.reihe.map(aktBild), je: Object.fromEntries(tuer.je), tausch: tauschBild(), ladeSchmutz: tauschSeitLaden.filter((t) => t.autor === "laden").map((t) => t.datei), welt: welt.kopf, laut: tuerLaut, heilt: heiltBild(), tot: heil.tot || puls.tot || null, bild: puls.jetzt, leistung: puls.leistung || null, lebt: !!welt.lebt, speicher: speicherBild(), haushalt: werkJson(WERK_HAUSHALT), wunden: ((werkJson(WERK_WUNDEN) || {}).taeter || []).map((w) => ({ kopf: w.kopf, baum: path.basename(w.baum), geraet: w.geraet, s: w.s, um: w.um })), schritte: SCHRITT_LIB.schrittBild(tuer.schritte, tuer.dauern, Date.now(), Object.fromEntries(tuer.je)) }); // prettier-ignore
            // DER IPERKA-STAND (`werkbank.cjs schritt`): { buchstabe, zeile } vom Macher, { an, zeile } vom Koordinator, { lande } vom Griff `lande`
            if (req.url === "/schritt") {
                const von = String(req.headers["x-autor"] || "unbenannt");
                if (von === "unbenannt") return send({ fehler: "schritt: der Rufer trägt keinen Namen — WERKBANK_AUTOR=<name>" });
                if (b.an) return (SCHRITT_LIB.schrittAn(tuer.schritte, String(b.an), String(b.zeile || ""), von, Date.now()), send({ gelegt: String(b.an) })); // prettier-ignore
                const r = SCHRITT_LIB.schrittFort(tuer.schritte.get(von), b.lande !== undefined ? { lande: String(b.lande) } : { buchstabe: b.buchstabe, zeile: b.zeile }, Date.now(), tuer.dauern); // prettier-ignore
                if (r.fehler) return send({ fehler: r.fehler });
                tuer.schritte.set(von, r.e);
                return send({ schritt: SCHRITT_LIB.schrittBild(new Map([[von, r.e]]), tuer.dauern, Date.now())[von] });
            }
            // ein freier Ruf an die Seite, während sie neu entsteht (oder tot steht), fällt laut mit dem Grund — nie ein Wurf der toten Seite
            if ((heil.an || heil.tot) && req.url !== "/stop" && TUER_FREI.has(req.url)) return send({ fehler: heil.an ? `DIE WELT HEILT seit ${heiltBild().seitS} s — ${heil.an.grund}` : heil.tot, heilt: heiltBild() }); // prettier-ignore
            if (req.url === "/weltkopf") {
                // `lebt`: die Folge sagt, die Welt LEBT zwischen den Akten (`folge --lebt`) — jeder Akt gibt am Ende seine Bühne zurück
                if (typeof b.lebt === "boolean") {
                    welt.lebt = b.lebt;
                    await page.evaluate((l) => void (window.__weltLebt = l), b.lebt).catch(() => {});
                }
                const k = b.kopf && gitRuf("rev-parse", "-q", "--verify", `${b.kopf}^{commit}`).stdout.trim();
                if (k) welt.kopf = k;
                welt.geteilt = true; // eine Folge meldet sich: die Welt ist geteilt (die Tür des Orts gehört dem Meister)
                return send(k || !b.kopf ? { welt: welt.kopf, lebt: !!welt.lebt } : { fehler: `kein Kopf: ${b.kopf}` });
            }
            const imAkt = req.headers["x-akt-geheim"] === IM_AKT_GEHEIM && tuer.halter && String(tuer.halter.nr) === String(req.headers["x-im-akt"]); // prettier-ignore
            // DIE TÜR SAGT DIE WAHRHEIT (fluss 6): an der geteilten Welt (eine Folge meldete sich, oder der Meister startete sie) stellt
            // NUR der Meister den Spieler um — jeder andere Rufer fällt beim Namen, der Spieler bleibt, wo er steht
            const rufer = String(req.headers["x-autor"] || "unbenannt");
            if (req.url === "/umstellen" && (welt.geteilt || process.env.WERKBANK_AUTOR === "meister") && rufer !== "meister")
                return send({ fehler: `umstellen nimmt die geteilte Welt nur vom Meister — „${rufer}“ abgelehnt, der Spieler bleibt, wo er steht` }); // prettier-ignore
            // ein Tausch ohne Ziel (weder kern noch datei noch zug) kommt von einem Rufer, der neuer ist als diese Tür: sein Wort
            // fällt mit dem Satz statt mit `kernTausch(null)` und dem Wurf des Banners
            if (req.url === "/tausch" && !b.kern && !b.datei && !b.zug && !b.dateien && !b.selbsttest)
                return send({ fehler: "Rufer neuer als die Tür — Werkbank neu starten (der Tausch trägt weder kern noch datei)", ohneZiel: true }); // prettier-ignore
            if (!TUER_FREI.has(req.url) && !imAkt) {
                const ding = b.kern || (STAMM_BUCH.test(String(b.datei)) ? b.datei : "") || b.ort || b.name || ""; // das getauschte Buch, der Ort — nie die Datei eines Bilds
                akt = { nr: ++tuer.nr, autor: String(req.headers["x-autor"] || "unbenannt"), was: req.url.slice(1) + (ding ? " " + ding : ""), id: String(req.headers["x-akt-id"] || ""), ankunft: Date.now() }; // prettier-ignore
                akt.weg = req.url;
                // DIE ART DES AKTS (Koordinator 4.12., der Ring der Meister-Welt brach an jedem Lese-Takt der Folge): „liest“ nur ein eval,
                // dessen Rufer es so erklärt (`art: "liest"`, der Neben-Ruf einer Werkbank ohne `/lesen`); jeder andere Akt ändert die Welt
                // oder führt die Kamera (tausch, probe, bild, umstellen, reload, eval …) und bricht das Fenster des Preises
                akt.art = req.url === "/eval" && b && b.art === "liest" ? "liest" : "aendert";
                akt.laut = (text) => send({ fehler: text, laut: true });
                const vor = tuer.halter;
                const drin = new Promise((ja) => (akt.los = ja));
                res.on("close", () => {
                    if (!res.writableEnded && tuer.halter !== akt && tuer.reihe.includes(akt)) {
                        console.log(`[tür] Akt ${akt.nr} (${akt.autor} · ${akt.was}): der Rufer ging vor seinem Beginn — die Reihe läuft weiter`);
                        tuerAus(akt);
                    }
                });
                // DIE FOLGE HAT VORRANG (die Tür B): sie tritt vor jeden wartenden Akt, der nicht selbst die Folge ist — die Welt
                // steht an der Linie, bevor ein Macher an ihr misst (heute stand der Meister 16–27 Köpfe hinter ihr)
                tuerEinreihen(tuer.reihe, akt);
                if (vor) console.log(`[tür] Akt ${akt.nr} (${akt.autor} · ${akt.was}) wartet auf ${aktZeile(vor)}`);
                tuerWeiter();
                if (!(await drin)) return; // der Rufer ging, bevor er dran war: sein Akt endet ohne einen Griff
                const wartete = Date.now() - akt.ankunft;
                console.log(`[tür] Akt ${akt.nr} beginnt: ${akt.autor} · ${akt.was}${wartete > 500 ? ` (wartete ${Math.round(wartete / 1000)} s)` : ""}`);
                tuer.je.set(akt.autor, { nr: akt.nr, was: akt.was, seit: Date.now() });
                const zeichen = { nr: akt.nr, autor: akt.autor, was: akt.was, art: akt.art };
                await page
                    .evaluate((a) => {
                        window.__werkAkt = a;
                        try {
                            sessionStorage.setItem("werkAkt", JSON.stringify(a));
                        } catch {}
                    }, zeichen)
                    .catch(() => {});
            }
            // DER RUFER TRÄGT SEINE ARBEIT (w18-mensch-deckel): wer über `werkbankRuf` ruft (Kopf `x-rufer: traegt`), dessen Arbeit lebt in
            // der Seite, solange er lebt — stirbt er vor der Antwort (der Deckel der Punkte-Maschine beendet den Prozess der Probe), bricht
            // die Werkbank sie ab (welt-boot `seitenAbbruch`). Ein Ruf mit eigener Frist (der Zapfen der Sitzung, die Grundstellung) trägt den Kopf
            // nie: seine Frist ist kein Abbruch. Bis hier rechnete die Seite nach dem Deckel weiter (Radeon 5fb21e29: mensch.K1#1 am
            // Deckel 45 s, die Grundstellung vor mensch.K5#1 „/eval ohne Antwort binnen 60 s“, die Sitzung tot)
            // DIE ARBEIT DES RUFERS (rauch-nan Kopf 3): von ihrem Eingang bis zu ihrem Ende in der Seite steht sie in `totArbeit`, mit der
            // Zeit seines Tods — die Wache (`/wirt` gib, der Läufer ruft sie erst nach dem Ende der Probe) liest erst, wenn keine mehr läuft (an der Radeon las sie den Kontext einer Leiter, die über ihren
            // Deckel Bild um Bild weiter wartete: „Kontext gehalten“, aufwaerts#1 UNGEMESSEN)
            const lauf = { weg: req.url, name: "", tot: 0, fertig: false };
            lauf.ende = new Promise((ja) => (lauf.endet = ja));
            // ein freier Ruf (`/lesen`, `/status`) läuft neben dem Halter: stirbt SEIN Rufer, bricht nichts ab — der Abbruch träfe die Arbeit des Halters
            if (req.headers["x-rufer"] === "traegt" && !TUER_FREI.has(req.url)) {
                totArbeit.add(lauf);
                res.on("close", async () => {
                    if (res.writableEnded || lauf.fertig) return;
                    lauf.tot = Date.now();
                    // DER UMZUG LÄUFT ZU ENDE (omen-c, 4.12.): ein abgebrochenes Umstellen oder Neu-Laden hinterlässt eine halb umgezogene
                    // Welt (4851 am b4c89f79: `umstellen stadt-voll` nach 400 s abgebrochen — der Spieler auf [NaN, 70,5, NaN], 1 Chunk);
                    // er hält die Tür bis zu seinem Ende, nie ein Abbruch mitten im Zug
                    if (UMZUG_WEG.test(req.url)) return console.log(`[abbruch] ${req.url}${lauf.name ? " " + lauf.name : ""}: der Rufer ist fort — der Umzug läuft zu Ende (ein halber Umzug zerbricht die Welt)`); // prettier-ignore
                    console.log(`[abbruch] ${req.url}${lauf.name ? " " + lauf.name : ""}: der Rufer ist fort, ${await abbrechen()} Abbruch`);
                });
            }
            // KEIN AKT ÜBERLEBT SEINEN RUFER (omen-c, 4.12.): ein Bild oder Tausch, dessen Rufer vor der Antwort ging, hält die Tür höchstens
            // `VERWAIST_MS` weiter — dann bricht die Werkbank die Arbeit in der Seite ab (`abbrechen`, die Epoche zuerst) und die Reihe läuft
            // weiter; das späte Ende des Akts räumt die Marke des Nächsten nicht. Bis hier hielt das Bild von mensch.bau.innen#3 (Akt 441,
            // die Probe tot an ihrer Frist) die Tür der 4851 über 6 min, ein Tausch (Akt 73) 450 s — jede Probe danach stand an ihrem Deckel
            if (akt && VERWAIST_WEG.test(req.url)) {
                const fort = () => {
                    if (res.writableEnded || lauf.fertig) return;
                    const tot = Date.now();
                    setTimeout(async () => {
                        if (lauf.fertig || tuer.halter !== akt) return;
                        akt.verwaist = true;
                        const n = await abbrechen();
                        console.log(`[tür] Akt ${akt.nr} (${akt.autor} · ${akt.was}): der Rufer ist seit ${((Date.now() - tot) / 1000).toFixed(1)} s fort — ${n} Abbruch, die Reihe läuft weiter`); // prettier-ignore
                        tuerAus(akt);
                    }, VERWAIST_MS);
                };
                // ging der Rufer schon, ehe dieser Akt hier ankam (zwischen seinem Beginn und hier liegt die Marke in der Seite): sofort
                if (!res.socket || res.socket.destroyed) fort();
                else res.on("close", fort);
            }
            // DIE STEMPEL-WACHE (scripts/lib/zerlege-linse.cjs): sobald der Pool steht, zählt sie jede verweigerte Abfrage.
            const stempel = () =>
                page
                    .evaluate(() => (window.__stempelWache ? __stempelWache() : null))
                    .then((w) => Object.assign({ warnung: stempelWarnung.n }, w || {}))
                    .catch(() => null);
            // DER KURZE LAUF vor dem Bild des Spielers (Schirm, Bedienung): 1 s einschwingen, 0,5 s echter Loop, die Tiere gehalten
            const kurzLauf = (regler) => page.evaluate(ZL.lauf, { sek: 0.5, ein: 1, regler, tiere: "halten" });
            // der Stempel zählt die Abfragen, die ein AKT verweigert bekam — ein freier Ruf (`/lesen`, `/status`) trägt keinen Akt und
            // zahlt keinen zweiten Ruf an die Seite (fluss 24: ein Lese-Ruf waren zwei page.evaluate, je ≈ ein Bild der Welt)
            if (akt) await stempel();
            try {
                // DER AKT MISST AM NEUEN BUCH (fluss 25; Meister 5.12.: 18 Tausche „fährt unbestätigt“, die Probe von stadt 3 exportierte den
                // Plan am alten Buch): steht nach einem Tausch die Quittung eines Fadens offen (er rechnete noch, als `kern-neu` kam), wartet
                // jeder Akt, der die Welt misst oder ändert, sie ab — die Antwort nennt die Wartezeit je Faden (`quittung`), nach
                // QUITT_FRIST_MS fällt er LAUT mit dem Namen des Fadens und dem, was vor ihm rechnet (die Seite `_fadenQuittAbwarten`)
                if (akt && QUITT_WEG.test(req.url)) {
                    const q = await page.evaluate((f) => (typeof r._fadenQuittAbwarten === "function" ? r._fadenQuittAbwarten(f) : null), QUITT_FRIST_MS).catch((e) => ({ fehler: fehlerText(e).split("\n")[0] })); // prettier-ignore
                    if (q && q.fehler) return akt.laut(q.fehler);
                    if (q) akt.quitt = q;
                }
                // DER SCHIRM: was der Spieler sieht — der präsentierte Canvas nach einer Sekunde echter Loop.
                if (req.url === "/schirm") {
                    await kurzLauf(b.regler || "frei");
                    await page.evaluate("__loop(1)");
                    await sleep(300);
                    const datei = zeitAblage(b.datei, "schirm", "png");
                    ordnerFuer(datei);
                    await page.screenshot({ path: datei });
                    await loopAus();
                    // DER LEIB GANZ AM SCHIRM (leib-nah-ganz, ausgabe-aufnahme `leiberMessen`): die Tiefe des letzten Bilds des echten Loops —
                    // jeder Leib näher als 6 m zeichnet jedes seiner Teile, sonst steht er ROT beim Namen (Leib, Teil, Stoff)
                    const leiber = await page.evaluate(async () => {
                        const nahe = anazhRealm.state.scenePass ? __leiberNah() : [];
                        return nahe.length ? __leiberMessen(await __spiegelDaten(), nahe) : null;
                    });
                    return send({ datei, leiber });
                }
                // DAS FENSTER (scripts/lib/schirm-proben.cjs `fensterRoute`): Viewport wechseln wie ein Spieler (Fenster ziehen, Vollbild) —
                // wechselte der Schirm seit dem letzten Takt der Welt, lebt sie an ihm, ehe der Befehl antwortet; sonst `takte: 0`, sofort
                if (req.url === "/fenster") return send(await SP.fensterRoute(page, b));
                // DIE STUFEN AM SCHIRM (`werkbank stufen`, scripts/lib/schirm-proben.cjs): der Weg jedes Bilds mit dem Stufen-Zensus davor und danach
                if (req.url === "/stufen") return send(await SP.stufenRoute(page, b));
                if (req.url === "/latenz") {
                    const cdp = await page.target().createCDPSession(), proben = {}, vp = page.viewport();
                    const taste = { gehen: ["KeyW", "w", 87], wechsel: ["KeyV", "v", 86], springen: ["Space", " ", 32], einsteigen: ["KeyE", "e", 69] }; // hieb klickt
                    const tu = (verb, type, [code, key, vk] = taste[verb] || []) =>
                        code
                            ? cdp.send("Input.dispatchKeyEvent", { type, code, key, windowsVirtualKeyCode: vk })
                            : cdp.send("Input.dispatchMouseEvent", { type: type === "keyDown" ? "mousePressed" : "mouseReleased", x: vp.width / 2, y: vp.height / 2, button: "left", clickCount: 1 });
                    for (const type of ["keyDown", "keyUp"]) await tu("hieb", type); // der Klick fängt den Zeiger, wie beim Spieler
                    await page.evaluate(HL.latenzAn, { verzug: +b.verzug || 0 });
                    let bildMs = null;
                    try {
                        for (const sicht of String(b.sichten).split(","))
                            for (const verb of String(b.verben).split(",")) {
                                const reihe = (proben[`${sicht}/${verb}`] = []);
                                for (let i = 0; i < +b.proben; i++) {
                                    const s = sicht === "ego" ? "first" : "third";
                                    if (!taste[verb] && verb !== "hieb") throw new Error(`latenz: kein Verb ${verb}`);
                                    if (!(await page.evaluate((s, z, v) => __latenz.bereit(s, z, v), s, verb !== "wechsel", verb))) {
                                        reihe.push({ unruhe: true });
                                        if (reihe.filter((p) => p.unruhe).length < 3) continue;
                                        throw new Error(`latenz ${sicht}/${verb}: keine Ruhe (8 stille in 240 Bildern) — der Leib steht nicht`);
                                    }
                                    await tu(verb, "keyDown");
                                    if (verb === "hieb") await tu(verb, "keyUp"); // gehalten mahlte der Hieb nach
                                    reihe.push(await page.evaluate(() => __latenz.treffer()));
                                    await tu(verb, "keyUp");
                                }
                            }
                    } finally {
                        bildMs = await page.evaluate(() => __latenz.ende());
                        await cdp.detach();
                    }
                    return send(Object.assign(HL.latenzUrteil(proben, bildMs), { ort: aktOrt }));
                }
                // DIE BEDIENUNG (spielgang.K3): die HUD-Maske aus dem Bild des Spielers (Canvas + DOM, der Loop steht) — der
                // Anteil der Pixel, die sich mit verborgenem HUD ändern —, dann HUD (Klick je Hotbar-Platz) und Menü (Tab und I,
                // Esc schließt) als echte Eingabe im laufenden Loop; die INP je Gruppe misst das Bedienungs-Ohr (`_bedienungInp`).
                if (req.url === "/bedienung") {
                    const r = "anazhRealm";
                    // DIE STAFFEL 2 (spielgang.K3#2): die EINE Seiten-Probe (`__bedienung2`, welt-boot) vor und nach dem echten Reload
                    if (+b.staffel === 2) {
                        await page.evaluate("__loop(1)");
                        const vor = await page.evaluate("__bedienung2()");
                        await lade();
                        await page.waitForFunction(`!${r}._ladeschirmSteht()`, { timeout: 600000 });
                        await page.evaluate("__loop(1)");
                        const o = await page.evaluate((v) => __bedienung2(v), vor);
                        await loopAus();
                        return send(Object.assign(o, { ort: aktOrt }));
                    }
                    await kurzLauf("frei");
                    if (await page.evaluate(`${r}._ladeschirmSteht()`)) throw new Error("bedienung: der Ladeschirm steht — kein Bild des Spielers");
                    // der Klick fängt den Zeiger wie beim Spieler: im Spiel (`body.im-spiel`), die Übergänge laufen aus
                    await page.bringToFront();
                    await page.keyboard.press("Escape"); // jede offene Schublade fällt, wie beim Spieler
                    await page.click("#world-canvas"); // die Mitte der Leinwand, wie der Spieler
                    // der Fang ist ein EREIGNIS: `pointerlockchange` kommt nach dem Klick über den Browser-Prozess zurück — die
                    // Linse wartet auf ihn (bis 2 s), statt den Zustand im selben Atemzug zu lesen (GTX c351b318 „OHNE
                    // Zeiger-Fang", 13,33 %; headless am alten Lesen 2 von 8 Läufen); ohne Fang bleibt imSpiel false
                    const imSpiel = await page
                        .waitForFunction(`${r}.state.isPointerLocked && Promise.all(document.getAnimations().map((a) => a.finished))`, { timeout: 2000 })
                        .then(Boolean, () => false);
                    await page.addStyleTag({ content: "body.__ohne-hud *:not(#world-canvas) { visibility: hidden !important; }" });
                    const bild = async (an) => (await page.evaluate(`document.body.classList.toggle("__ohne-hud", ${!an})`), AU.pngLesen(await page.screenshot()));
                    const [mit, ohne] = [await bild(true), await bild(false), await bild(true)];
                    await page.evaluate("document.exitPointerLock()");
                    let deckt = 0;
                    for (let i = 0; i < mit.u8.length; i += 4) deckt += [0, 1, 2].some((k) => Math.abs(mit.u8[i + k] - ohne.u8[i + k]) > 12);
                    const bilder = () => page.evaluate("new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))");
                    await page.evaluate("__loop(1)");
                    const inp = {};
                    for (const art of ["hud", "menue"]) {
                        await page.evaluate(`${r}._inp.je.clear(); ${r}._inp.n0 = performance.interactionCount`);
                        for (let i = 0; i < +b.runden; i++)
                            for (const ziel of art === "hud" ? await page.$$("#hotbar .hotbar-slot") : ["Tab", "Tab", "KeyI", "Escape"]) {
                                await (art === "hud" ? ziel.click() : page.keyboard.press(ziel));
                                await bilder();
                            }
                        inp[art] = await page.evaluate(`${r}._bedienungInp()`);
                    }
                    await loopAus();
                    return send({ deckungPct: +((100 * deckt) / (mit.W * mit.H)).toFixed(2), bild: [mit.W, mit.H], imSpiel, inp, ort: aktOrt });
                }
                if (req.url === "/gpu-bank")
                    return send(
                        await page.evaluate(ZL.gpuBank, { n: +b.n || 12, runden: +b.runden || 3 })
                    );
                // DIE WACHEN der Mess-Folge (scripts/omen-messfolge.cjs, nach jedem Schritt): der Stempel-Pool, das Buch des
                // Wetter-Spions seit `seit` und das des Welt-Akt-Spions seit `seitWelt`, der gestellte Ort (Aufstellung,
                // Dorf-Zug, Ort-Takt, Gier, Spieler), das Fenster (Viewport und Zeichen-Puffer), die Seiten-Fehler — das Urteil
                // spricht die Folge (`wachenUrteil`); dazu die Tiere (`tierZahl`: ein Weltzustand neben jeder Messung, kein
                // Urteil).
                if (req.url === "/wache") {
                    const w = await page.evaluate(
                        (a) => {
                            const st = r.state;
                            const pm = st.playerMesh.position;
                            const db = st.renderer.getDrawingBufferSize(new THREE.Vector2());
                            return {
                                wetter: __wetterBuch(a.seit),
                                weltakt: __weltaktBuch(a.seitWelt),
                                ort: {
                                    dorfZug: window.__anazhAutoSettlement !== false,
                                    ortTakt: window.__ortTakt || [],
                                    gier: st.yaw,
                                    spieler: [pm.x, pm.z].map((x) => +x.toFixed(1)),
                                    kamera: st.cameraMode,
                                },
                                fenster: { innen: [window.innerWidth, window.innerHeight], puffer: [db.x, db.y] },
                                tiere: __tierZahl(),
                                version: r.constructor.VERSION,
                            };
                        },
                        { seit: Number(b.seit) || 0, seitWelt: Number(b.seitWelt) || 0 }
                    );
                    w.ort.ort = aktOrt;
                    w.ort.sicht = BAND.sichtSchluessel(BAND.ladeSpec().haushalt, w.ort.kamera);
                    return send(
                        Object.assign(w, {
                            stempel: await stempel(),
                            boot: bootZeile(),
                            echt: ECHT,
                            fehler: fehler.slice(),
                            zerstoert: zerstoert.n,
                        })
                    );
                }
                if (req.url === "/status") {
                    const s = OHNE_WELT ? { ohneWelt: await page.evaluate(() => ({ id: window.__seitenId, ticks: window.__ticks })) } : await page.evaluate(() => {
                        const st = anazhRealm.state;
                        const p = st.playerMesh.position;
                        return {
                            spieler: [p.x, p.y, p.z].map((v) => +v.toFixed(1)),
                            chunks: st.voxelChunks ? st.voxelChunks.size : 0,
                            wetter: st.weather,
                            saison: st.season,
                        };
                    });
                    return send(
                        Object.assign(s, {
                            boot: Object.assign({ art: bootArt() }, boot),
                            zerstoert: zerstoert.n,
                            stempel: await stempel(),
                            fehler: fehler.slice(-12),
                            gpuFehler: await page.evaluate(() => {
                                const F = window.__gpuFehler;
                                return F ? { device: F.device.length, drawsOhneSlot: F.draws.length } : null;
                            }),
                        })
                    );
                }
                // DIE GPU-FEHLER-LINSE (V-D7): jede Device-Meldung und jeder Draw ohne gesetzten Vertex-Slot, mit Objekt.
                if (req.url === "/gpu-fehler") {
                    // `--selbsttest`: ein zerstörter Quell-Puffer einer Kopie MUSS als zerstörte Bindung beim Namen stehen
                    if (b.selbsttest) await page.evaluate(() => { const d = st.renderer.backend.device, U = GPUBufferUsage, [q, z] = [0, 1].map(() => d.createBuffer({ size: 16, usage: U.COPY_SRC | U.COPY_DST })), e = d.createCommandEncoder({ label: "selbsttest" }); e.copyBufferToBuffer(q, 0, z, 0, 16); const c = e.finish(); q.destroy(); d.queue.submit([c]); }); // prettier-ignore
                    return send(await page.evaluate(() => window.__gpuFehler || { fehlt: "Abgriff nicht installiert" }));
                }
                if (req.url === "/umstellen") {
                    if (b.ort) {
                        const { ort, haushalt } = BAND.ladeSpec(b.ort);
                        // die Sicht des Orts: verlangt (`--sicht`) oder Ego, der Start jeder Welt — nie die zuletzt gespeicherte
                        // (`anazhRealmCameraMode` überlebt im Profil der Serie den Zweit-Boot)
                        const sicht = b.sicht || "ego";
                        if (!haushalt.sichten[sicht])
                            throw new Error(`keine Sicht „${sicht}" (${Object.keys(haushalt.sichten).join(", ")})`);
                        aktOrt = ort.id;
                        aktSicht = sicht;
                        const welt = ort.welt ? await weltDesOrts(ort) : null;
                        const reise = ort.reise ? await reiseDesOrts(ort) : null;
                        // DIE POSE (Toggle-Ort): eine Station des Orts mit eigenem Spieler-Platz und Blick
                        const pose = b.pose ? (ort.posen || []).find((p) => p.id === b.pose) : null;
                        if (b.pose && !pose)
                            throw new Error(
                                `Messort ${ort.id}: keine Pose „${b.pose}" (posen: ${(ort.posen || []).map((p) => p.id).join(", ")})`
                            );
                        const stelle = pose || ort;
                        // ein Ort mit Pose aus dem Plan (`ortPose`) trägt keine: er beginnt am Anlauf
                        const o = await umstellen(...(stelle.spieler || stelle.anlauf), {
                            ort: ort.id,
                            ortPose: ort.ortPose,
                            anker: ort.anker || null,
                            gier: stelle.blick && BAND.ortGier(stelle),
                            dorfZug: ort.dorfZug,
                            takt: ort.ortTakt,
                            stell: ort.stell || null,
                            kamera: haushalt.sichten[sicht].kamera,
                            gruendung: ort.gruendung || null,
                            bahn: ort.bahn || null,
                            anlauf: ort.anlauf || null,
                            dach: ort.dach || null,
                            auge: ort.auge || null,
                            // die Zeit des Orts (`zeit`): die Worte des EINEN Lesers und die Zeit, gegen die er die Welt prüft
                            zeit: ort.zeit ? Object.assign(BAND.ortZeitWorte(ort.zeit), { soll: ort.zeit }) : null,
                        });
                        aktStand = o.spieler;
                        // DIE WIESE: ein Ort mit Wiesen-Gesetz (`wiese`) hält es in der Welt, die eben stand — dieselbe
                        // Messung wie gate:profiband H1 (scripts/lib/welt-orte.cjs), dazu das Gras der gebauten Boden-Karte. Ein
                        // Ort, der keine Wiese ist, bricht die Aufstellung laut.
                        let wiese = null;
                        if (ort.wiese && !pose) {
                            wiese = await page.evaluate(
                                (install, x, z, blick, S) => {
                                    (0, eval)(install + "\n//# sourceURL=werkbank/wiese.js");
                                    const m = __wieseMessen(r, x, z, blick, S);
                                    return { messung: m, befunde: __wieseUrteil(m, S, true) };
                                },
                                WIESE_INSTALL,
                                ort.spieler[0],
                                ort.spieler[1],
                                ort.blick,
                                ort.wiese
                            );
                            if (wiese.befunde.length)
                                throw new Error(`Messort ${ort.id} ist keine Wiese: ${wiese.befunde.join(" · ")}`);
                        }
                        // DER BELEG: ein Ort am Wasser (`beleg`, messort-zeit) hält seine Art in der Welt, die eben stand —
                        // dieselbe Messung wie gate:profiband H1 (scripts/lib/welt-orte.cjs `belegMessen`): das Meer und der
                        // Watt-Hang, der Fluss und der Jungwuchs. Die Zahlen urteilt H1 am Gesetz (die Welt hebt den Fluss mit
                        // ihrem Pegel); hier stehen sie in der Antwort. Ein Ort, der seinen Beleg nicht trägt, bricht laut.
                        let beleg = null;
                        if (ort.beleg && !pose) {
                            beleg = await page.evaluate(
                                (install, x, z, blick, B) => {
                                    (0, eval)(install + "\n//# sourceURL=werkbank/beleg.js");
                                    const m = __belegMessen(r, x, z, blick, __belegSicht(r, __wieseMessen, __wieseGesetz));
                                    return { messung: m, befunde: __belegUrteil(m, B, false) };
                                },
                                BELEG_INSTALL,
                                ort.spieler[0],
                                ort.spieler[1],
                                ort.blick,
                                ort.beleg
                            );
                            if (beleg.befunde.length)
                                throw new Error(`Messort ${ort.id} trägt seinen Beleg nicht: ${beleg.befunde.join(" · ")}`);
                        }
                        return send(Object.assign({ ort: ort.id, sicht, pose: pose ? pose.id : null, welt, ...(reise && { reise }), spieler: stelle.spieler, wiese, ...(beleg && { beleg }) }, o, akt && akt.haelt && { haelt: akt.haelt })); // prettier-ignore
                    }
                    aktOrt = null;
                    aktSicht = null;
                    aktStand = null;
                    // DIE FREIE STELLE IST EIN ORT OHNE SPEC (OMEN D 4.12.: `umstellen 619 -3497` brachte Zelle 2,−14 nach 250 s nicht,
                    // arch 0; `--ort hochhaus-dach` am selben Fleck ließ 27 Bauten wachsen): derselbe EINE Weg wie `--ort`, mit dem Zug der
                    // Welt wie im Spiel (`dorfZug` an). Bis hier ging sie ohne Ort, und der Haken `__anazhAutoSettlement` des VORIGEN Orts
                    // blieb stehen — nach wiese, genesis, buehne, kueste oder ufer (`dorfZug: false`) erwachte an keiner freien Stelle je
                    // ein Dorf, die Seite lebte, der Zug schlief
                    const o = await umstellen(+b.x, +b.z, { ort: `${+b.x} ${+b.z}`, dorfZug: true });
                    return send(Object.assign(o, akt && akt.haelt && { haelt: akt.haelt }));
                }
                if (req.url === "/bild") {
                    // DER TOD DES RUFERS (werkbank-abbruch, 29.11.): der /bild ist eine Kette von Schritten im Knoten (umstellen → bild),
                    // jeder ein eigener page.evaluate mit frischer Epoche — starb der Rufer dazwischen, lief der nächste Schritt zu Ende
                    // (platten#1 GTX 1060: „endete 25.3 s · 46.0 s · 30.3 s nach dem Tod des Rufers“). Nach jedem Schritt prüft er `lauf.tot`
                    const lebt = (wo) => {
                        if (lauf.tot) throw new Error(`ABGEBROCHEN: der Rufer ist fort (${wo}, ${((Date.now() - lauf.tot) / 1000).toFixed(1)} s nach seinem Tod)`);
                    };
                    // DIE KAMERA NIMMT IHRE POSE, DER SPIELER BLEIBT (fluss 4, 4.12.: „wetter 4“ maß den Spieler der Meister-Welt nach
                    // EINEM Bild-Akt von 0/0 auf −64/−48, später auf −1055/−560 — der Akt setzte ihn still auf die xz-Lage seiner
                    // Kamera, sobald sie mehr als einen Chunk neben ihm stand; vier Machern wanderte die Welt unter den Füßen weg). Die
                    // Welt lädt um den Spieler: steht die Kamera auf einem Chunk, den die Welt trägt, zeigt das Bild sie von dort, mit dem
                    // Abstand beim Namen (`spieler`: Ring, Wald und Stufen der Nähe stehen am Spieler — laub-kante, fimp:atlas:L2 0,6737);
                    // trägt die Welt am Ort der Kamera keinen Chunk, fällt der Akt ROT beim Namen — wer das Nah-Bild dort braucht, stellt
                    // den Spieler OFFEN um (`umstellen x z`), nie der Bild-Akt
                    const lage = await page.evaluate((x, z) => {
                        const p = st.playerMesh.position, S = r._voxelChunkConfig(0).span; // prettier-ignore
                        const frei = Number.isFinite(x) && Number.isFinite(z);
                        return { vorher: [+p.x.toFixed(2), +p.z.toFixed(2)], abstandM: frei ? Math.round(Math.hypot(p.x - x, p.z - z)) : 0, spanM: S, ring: r._voxelChunkConfig(0).ringRadius, geladen: !frei || st.voxelChunks.has(`${Math.floor(x / S)},${Math.floor(z / S)}`) }; // prettier-ignore
                    }, +b.px, +b.pz);
                    if (!lage.geladen)
                        throw new Error(`bild: die Kamera (${b.px} ${b.pz}) steht ${lage.abstandM} m vom Spieler (${lage.vorher.join(" ")}), jenseits der Welt, die um ihn geladen ist (Ring ${lage.ring} je ${lage.spanM} m) — \`umstellen ${Math.round(+b.px)} ${Math.round(+b.pz)}\` stellt den Spieler offen dorthin; der Bild-Akt zieht ihn nie um`); // prettier-ignore
                    // DIE BEWEGUNG (`--bewegung <Taste>[:m]`, w28-linse-wahr F): das Bild AUS Bewegung — der Loop läuft mit der gehaltenen
                    // Taste, bis sie den Leib m Meter trug (5; `halteBis`, am Ereignis), dann ruht er MIT der Taste: die Welt friert mitten im
                    // Gang ein (sie steht nie: `bewegt`), der Schuss steht an der Kamera des Spiels. Bis hier ruhte der Loop zwischen den
                    // Befehlen, und die Fahrt der Augen-Karte (W gehalten) zeigte acht pixelgleiche Bilder
                    const taste = b.bewegung ? String(b.bewegung).split(":") : null;
                    if (taste) {
                        const weg = Number(taste[1]) || 5;
                        const p0 = await page.evaluate(() => (__loop(true), [pm.position.x, pm.position.z]));
                        const h = await halteBis(page, { taste: taste[0], ziel: (p, d) => Math.hypot(pm.position.x - p[0], pm.position.z - p[1]) >= d, args: [p0, weg], los: async () => (await page.evaluate(() => __loop(false)), await page.keyboard.up(taste[0])) }); // prettier-ignore
                        if (!h.erreicht) throw new Error(`ABNAHME ROT [--bewegung ${b.bewegung}: die Taste trug den Leib in ${h.ms} ms keine ${weg} m]`);
                        const kam = await page.evaluate(() => {
                            r._loopCamera(performance.now());
                            const c = r.state.camera;
                            return [...c.position.toArray(), ...c.getWorldDirection(new THREE.Vector3()).multiplyScalar(20).add(c.position).toArray()];
                        });
                        Object.assign(b, { px: kam[0], py: kam[1], pz: kam[2], lx: kam[3], ly: kam[4], lz: kam[5], wahl: 0, bewegt: true });
                    }
                    // DER INHALT DES ORTS (`imBild`, w27-ort-pose; D der Augen-Karte, w28-linse-wahr): was der Ort IST, zeigt das Bild — je
                    // Klasse der Teilung ein Mindest-Anteil seiner Pixel und das Band ihrer Farbe (`inhaltUrteil`); ein Messort ohne imBild ist
                    // ROT. Der Anteil gilt der Leinwand der Klasse (1920 × 1080: dort zählt die Teilung, nie in `--w`/`--h`). DIE FAMILIE EINES
                    // SCHLÜSSELS (`inhaltFamilie`), EIN Leser für den Ausdruck und das Urteil
                    const spec = b.ort ? BAND.ladeSpec(b.ort) : null;
                    const inhalt = spec?.ort.imBild;
                    if (b.ort && !(inhalt && Object.keys(inhalt).length)) throw new Error(`ABNAHME ROT [der Messort ${b.ort} trägt kein imBild — sein Inhalt bliebe ungefragt]`); // prettier-ignore
                    // der Inhalt liest je Klasse Pixel und Farbe — die Maße der Tafel (`nurPixel` aus) nur, wo sie geschrieben wird
                    if (inhalt) [b.klasse, b.inhalt, b.nurPixel] = [Object.keys(inhalt).map((k) => AA.inhaltFamilie(k).source).join("|"), true, !b.ist && !b.messung];
                    // DIE LEINWAND: die Klasse misst im Pixel des Schirms (1920 × 1080 wie ihre Messungen), jedes andere Bild in seinem Maß —
                    // das Fenster wie ein Spieler (`/fenster`), nie kleiner als das Bild (die Abnahme: `leinwandRot`); danach das Fenster der Sitzung
                    const vp = page.viewport();
                    const [vw, vh] = b.klasse ? [1920, 1080] : vp ? [Math.max(vp.width, +b.w || 640), Math.max(vp.height, +b.h || 360)] : [];
                    const fenster = !!vw && !(vp && vp.width === vw && vp.height === vh);
                    if (fenster) {
                        await page.setViewport({ width: vw, height: vh, deviceScaleFactor: 1 });
                        await page.waitForFunction((w) => st.renderer.domElement.clientWidth === w, {}, vw);
                    }
                    if (b.zeit != null) await page.evaluate(`window.__boeVarianz = ${boeVarianz}`);
                    // DIE VOLLE WELT IM BILD (`--regler voll|frei`; 3.12. 01:41, Folge-Welt der Radeon, Ort dorf): der Regler des Spiels
                    // zielt auf 17 ms (PERF_TARGET_MS) — an einem Gerät mit drei offenen Welten und dem Puls (Bildzeit 130 ms) stand er
                    // nach zehn Minuten bei loadScale 0, die Laub-Dichte am Boden 0,22: 178925 Dreiecke und 71 Zeichen-Aufrufe statt
                    // 390904 und 108. Jedes Bild des Auges zeigte diese ausgedünnte Welt, und ein Bildpaar vorher ↔ nachher verglich zwei
                    // Stände des Reglers. Das Bild des Auges zeigt das GESETZ, nicht die Mitlast (wie das Band: `bandEinschwingen`): die
                    // Decke geht hoch, der Loop läuft, bis loadScale und Dichte bei 1 stehen (gemessen 10 s), danach die Decke zurück.
                    // Die Klassen-Messung (`--klasse`, `--ort`, `--ist`) bleibt beim Stand ihrer Tafel (`frei`), bis sie neu geschrieben ist
                    const regler = b.regler || (b.klasse || b.ort || b.ist ? "frei" : "voll");
                    if (!/^(voll|frei)$/.test(regler)) throw new Error(`--regler erwartet voll oder frei, nicht „${regler}“`);
                    let o;
                    let voll = null;
                    // DIE FRIST DES BILDS AN DER LEBENDEN WELT (koordinator 4.12.: ein Bild an der Meister-Welt endete an der 60-s-Wand —
                    // es wartete auf eine Welt ohne Regung, die unter `folge --lebt` nie kommt): ab hier BILD_FRIST_MS für Regler und
                    // Ruhe zusammen, danach schießt es und nennt, was noch strömte. Die Tafel (`--ist`) schreibt nur eine stehende Welt
                    // Die Frist ist ein EREIGNIS der Seite (zwei Uhren setzen `__standUm` und — 4 s früher, Raum für den Schuss —
                    // `__standReglerUm`), nie ein Vergleich mit der Wanduhr in der Schleife (die Warte-Wand, welt-boot `scanWarteWand`)
                    // DIE FRIST DES SCHUSSES (fluss 25; Koordinator 5.12. 23:31: seit 22:52 entstand an der Meister-Welt kein `bild` eines Machers,
                    // 14 Akte starben stumm an der 60-s-Wand — gemessen 23:38 an drei eigenen Akten, auch `--wahl 0`: die Welt zeichnete 3 Bilder
                    // je Sekunde, p95 2,5 s je Bild, der Schuss braucht Erst-Zeichnung + 33 Bilder Geschichte): ab BILD_SCHUSS_MS schließt der
                    // Schuss Erst-Zeichnung und Geschichte, wo sie stehen, und schreibt es ins Bild (`__bildKurz` → `buehne.stroemte`) —
                    // ein Bild mit ehrlichem Vermerk statt keines. Nach dem Akt fällt jede Frist (`__standFrist` aus), kein fremder Schuss erbt sie
                    await page.evaluate((f, fs) => { clearTimeout(window.__standUhr), clearTimeout(window.__standReglerUhr), clearTimeout(window.__bildBisUhr); window.__standFrist = !!f; window.__standUm = window.__standReglerUm = window.__bildBisUm = false; if (f) (window.__standUhr = setTimeout(() => (window.__standUm = true), f)), (window.__standReglerUhr = setTimeout(() => (window.__standReglerUm = true), f - 4000)), (window.__bildBisUhr = setTimeout(() => (window.__bildBisUm = true), fs)); window.__standStroemte = window.__standRegler = window.__bildKurz = null; }, welt.lebt && !b.ist ? BILD_FRIST_MS : 0, BILD_SCHUSS_MS); // prettier-ignore
                    try {
                        lebt("vor dem Bild");
                        if (regler === "voll")
                            voll = await page.evaluate(async () => {
                                const s = r.state;
                                // ohne Regler (der Boot vor dem ersten Takt) und am Null-Renderer (die Dichte steht dort voll) gibt es nichts zu heben
                                if (!s.perfSense || (s.renderer && s.renderer._isHeadlessNull)) return null;
                                const decke = s.perfTargetMs;
                                const stand = () => ({ loadScale: +s.perfSense.loadScale.toFixed(3), dichte: +(s._foliageDensityScale ?? 1).toFixed(3) });
                                const istVoll = (q) => q.loadScale >= 0.999 && q.dichte >= 0.999;
                                const vorher = stand();
                                const t0 = performance.now();
                                if (!istVoll(vorher)) {
                                    s.perfTargetMs = 1000;
                                    __loop(true);
                                    // das EINE Warten (welt-boot `deckel`, jeder Gang zählt: 240 × 250 ms): wächst der Regler nicht zur vollen
                                    // Welt, wirft der Deckel beim Namen — die Decke steht dann wieder, wo sie war
                                    try {
                                        // an der lebenden Welt endet das Warten an der Frist des Bilds und steht beim Namen (`__standStroemte`)
                                        for (const weiter = __deckel("der Regler wächst zur vollen Welt (loadScale 1, Laub-Dichte 1)", 240, false); !istVoll(stand()) && !window.__standReglerUm && weiter(); ) await sleep(250); // prettier-ignore
                                        if (!istVoll(stand())) window.__standRegler = `der Regler stand an der Frist bei ${JSON.stringify(stand())}`;
                                    } catch (e) {
                                        s.perfTargetMs = decke;
                                        throw e;
                                    } finally {
                                        __loop();
                                    }
                                }
                                return { decke, vorher, ms: Math.round(performance.now() - t0) };
                            });
                        lebt("die volle Welt");
                        o = await bild(Object.assign({ w: 640, h: 360, nahM: BOE.nahM, viertel: BOE.viertel }, b));
                    } finally {
                        if (voll && voll.decke != null) await page.evaluate((d) => void (r.state.perfTargetMs = d), voll.decke);
                        if (fenster) await page.setViewport(vp);
                        await page.evaluate(() => { clearTimeout(window.__standUhr), clearTimeout(window.__standReglerUhr), clearTimeout(window.__bildBisUhr); window.__standFrist = window.__bildBisUm = false; }).catch(() => {}); // prettier-ignore
                    }
                    lebt("das Bild");
                    // die Lage des Spielers vor ↔ nach dem Akt (der Beweis: der Bild-Akt verschiebt ihn um 0 m)
                    const nach = await page.evaluate(() => [+st.playerMesh.position.x.toFixed(2), +st.playerMesh.position.z.toFixed(2)]);
                    o.spieler = { vorher: lage.vorher, nachher: nach, verschobenM: +Math.hypot(nach[0] - lage.vorher[0], nach[1] - lage.vorher[1]).toFixed(2), kameraAbstandM: lage.abstandM, ...(lage.abstandM > lage.spanM && { nah: `die Kamera steht ${lage.abstandM} m vom Spieler — Wald, Ring und Stufen der Nähe stehen an ihm, das Bild zeigt die Welt, wie sie um ihn geladen ist` }) }; // prettier-ignore
                    if (voll) o.regler = { voll: true, vorher: voll.vorher, ms: voll.ms };
                    // DAS URTEIL DES BILDS: die Abnahme der Seite (`rot`, das Bild kommt auch ROT zurück), der Inhalt des Orts und seine Ratsche
                    // (`bekannt`: ROT wie an main reißt nicht, `ortUrteil`); ein ROT-Bild liegt als `*-rot.png` neben seinem Grund
                    const m = o.abnahme;
                    const kopfAlt = m.ok ? "ABNAHME GRÜN" : `ABNAHME ROT [${m.rot.map((q) => q.grund).join(" · ")}]`;
                    const rot = m.rot.map((q) => ({ schluessel: AA.rotSchluessel(q, m), grund: q.grund }));
                    // die Uhr des Bilds: das Wort der Zelle, sonst die Zeit des Orts, die die Bühne hält (`__ortZeit`), sonst Mittag
                    const uhrBild = b.uhr != null ? b.uhr : await page.evaluate(() => (window.__ortZeit ? window.__ortZeit.uhr : null));
                    const iu = inhalt && AA.inhaltUrteil(inhalt, spec.haushalt.inhaltBand, o.klasse?.klassen, m.bild.w * m.bild.h, uhrBild);
                    if (iu) rot.push(...iu.rot), (m.inhalt = iu);
                    const U = AA.ortUrteil(rot, spec?.ort.bekannt, b.ort);
                    [m.zeile, m.urteil] = [U.kopf + m.zeile.slice(kopfAlt.length) + (iu ? ` · ${iu.zeile}` : ""), U.u];
                    if (m.buehne && m.buehne.stroemte) m.zeile += ` · STRÖMTE an der Frist ${BILD_FRIST_MS / 1000} s: ${m.buehne.stroemte}`;
                    if (b.ist && U.u !== "GRÜN") throw new Error(`--ist ${b.ist}: das Bild ist nicht GRÜN, die Tafel bleibt — ${m.zeile}`);
                    const datei = zeitAblage(b.datei, "bild", "png").replace(/\.png$/i, U.u === "GRÜN" ? ".png" : "-rot.png");
                    ordnerFuer(datei);
                    pngDatei(datei, o.png);
                    delete o.png;
                    // DIE ZEIT: die zwei Bilder am Kamm neben dem Bild (`-zeit-0.png`, `-zeit-1.png`), das Urteil der Böe dazu
                    if (o.zeit) {
                        o.zeit.kamm.bilder.forEach((u, i) => pngDatei(datei.replace(/\.png$/i, `-zeit-${i}.png`), u));
                        delete o.zeit.kamm.bilder, delete o.zeit.tal.bilder;
                        Object.assign(o.zeit, boeUrteil(o.zeit));
                    }
                    // DIE KLASSE: die Maske neben dem Bild, die Maße im Begleit-JSON
                    if (o.klasse) {
                        const mdatei = datei.replace(/\.png$/i, "") + ".maske.png";
                        pngDatei(mdatei, o.klasse.maske);
                        o.klasse.maske = mdatei;
                        if (b.arm != null) o.klasse.urteil = AU.armUrteil(o.klasse);
                        o.abnahme.klasse = o.klasse;
                    }
                    // DAS BEGLEIT-JSON: die Abnahme des Bilds mit dem Stand des Arbeitsbaums (SHA, geändert ja/nein)
                    o.abnahme.stand.sha = gitStand();
                    // DIE MESSUNG DER KLASSE: der Block, den `--ist <id>[:L<n>|:wirkung]` in die Soll-Tafel schreibt und die Zellen am Spawn
                    // (`b.messung`, die Station zug/a-spawn.sh im Zweig koordination) je Zelle urteilen — ihr Bild beim Namen der Zelle
                    const kl = o.klasse;
                    const messung = (bild) => ({
                        werkzeug: "bild",
                        datum: new Date().toISOString(),
                        stand: { ...o.abnahme.stand },
                        geraet: { backend: o.abnahme.geraet.backend, adapter: o.abnahme.geraet.adapter },
                        leinwand: [o.abnahme.bild.w, o.abnahme.bild.h],
                        kamera: o.kamera,
                        ausdruck: kl.ausdruck,
                        schwelle: kl.schwelle,
                        rauschen: kl.rauschen,
                        misch: kl.misch,
                        klassen: kl.klassen,
                        abstand: kl.abstand,
                        gesicht: kl.gesicht || null,
                        bild,
                    });
                    if (b.messung && kl) o.messung = messung();
                    if (b.ist) {
                        if (!kl) throw new Error("--ist braucht --klasse (die Teilung des Bilds)");
                        if (!Object.keys(kl.klassen).length)
                            throw new Error(`--ist ${b.ist}: die Klasse zeichnet kein Pixel im Bild — die Tafel bleibt, wie sie war`);
                        // DER ORT DES BILDS (abnahme-urteil `bildPfadFehler`): das Bild der Tafel liegt beim Namen des
                        // Ziels unter artifacts/soll-tafel/ (gitignored, lokal) — nie im Scratch, auf den die Tafel nicht zeigen
                        // darf; kopiert erst, wenn die Tafel die Messung genommen hat (eine abgewiesene ersetzt kein Bild)
                        // MEHRERE ZIELE (D8, `--ist tor-fern:L1,tor-bunt:L1,tor-ziel:L1`): derselbe Schuss misst je Ziel sein
                        // Maß — das erste Ziel trägt den Schuss, jedes weitere nennt ihn (W1-n1, `sollIstSchreiben`)
                        const ziele = String(b.ist).split(",").filter(Boolean);
                        const ablage = sollAblage(ziele[0], ".png");
                        o.ist = sollIstSchreiben(b.ist, messung(path.relative(root, ablage).split(path.sep).join("/")));
                        if (ablage !== datei) {
                            fs.copyFileSync(datei, ablage);
                            fs.copyFileSync(kl.maske, sollAblage(ziele[0], ".maske.png"));
                        }
                    }
                    const begleit = datei.replace(/\.png$/i, "") + ".abnahme.json";
                    jsonSchreiben(begleit, o.abnahme);
                    if (b.ist && sollAblage(String(b.ist).split(",")[0], ".png") !== datei)
                        fs.copyFileSync(begleit, sollAblage(String(b.ist).split(",")[0], ".abnahme.json"));
                    const zeile = o.abnahme.zeile;
                    delete o.abnahme;
                    if (U.u === "ROT") throw new Error(`${zeile} · ROT-Bild ${datei}`);
                    return send(Object.assign(o, { abnahme: zeile, datei, gesamtMs: Date.now() - t0 }));
                }
                // zwischen `/wirt` nimm und gib trägt jeder Rumpf die Marke der Wirt-Wache (scripts/lib/wirt-wache.cjs `evalRumpf`)
                if (req.url === "/eval" || req.url === "/lesen") {
                    // DER NAME DES TEXTS (w28-seiten-stille, die Stille mit Arbeit an siedlung.K1#2 12.11.: jeder Rahmen der Probe hieß
                    // „(ohne Datei)"): der eval-Text trägt `//# sourceURL=werkbank/eval/<Name>.js` — der Name des Rufers (`name`),
                    // sonst die erste benannte Funktion des Texts, sonst die Nummer des Rufs. Jeder Stapel, jede Halden-Stichprobe und
                    // jede Akte nennt so die Stelle der Probe. Der Rumpf endet auf einer eigenen Zeile: ein Text, der mit einem
                    // Zeilen-Kommentar schließt, nimmt das Ende des Rahmens nicht mehr mit.
                    const url = evalName(b);
                    lauf.name = url;
                    const o = await page.evaluate(
                        (rumpf, code, marke) =>
                            new Function("r", "T", "__wirtMarke", rumpf)(r, THREE, marke ? (0, eval)(`(${marke})`)(window, code) : null),
                        WW.evalRumpf(b.code, url),
                        b.code,
                        wirt ? String(WW.wirtMarke) : null
                    );
                    return send({ ergebnis: o });
                }
                // DIE WIRT-WACHE (scripts/lib/wirt-wache.cjs; Leser: der Läufer der Punkte-Maschine vor dem Preis-Lauf): `nimm` vor der
                // Probe (das Gedächtnis der Seite, der Heap nach dem Collector, die Marken an), `gib` nach ihr — jede Abweichung am Wirt
                // beim Namen und zurück, die Marken, deren Kontext noch jemand hält, der Heap danach und das Urteil (UNGEMESSEN beim Grund)
                if (req.url === "/wirt") {
                    const heap = async () => {
                        const cdp = await page.target().createCDPSession();
                        for (let i = 0; i < 3; i++) await cdp.send("HeapProfiler.collectGarbage");
                        const u = await cdp.send("Runtime.getHeapUsage");
                        await cdp.detach();
                        return +((u.usedSize + u.backingStorageSize) / 1048576).toFixed(1);
                    };
                    const lies = (gib) => page.evaluate((c) => new Function("r", c)(r), WW.wirtCode(gib));
                    if (!b.gib) {
                        const g = await lies(false);
                        wirt = { heapVor: b.heap ? await heap() : null };
                        await page.evaluate(() => delete window.__wirtMarken);
                        return send({ genommen: true, glieder: g.glieder, heapVor: wirt.heapVor });
                    }
                    const vor = wirt;
                    wirt = null;
                    // ERST ENDET DIE ARBEIT TOTER RUFER (rauch-nan Kopf 3): sie endet an ihrem nächsten Schlaf oder Bild mit ihrem finally
                    // (welt-boot `sleep` · `seitenTakt`); eine abgebrochene, deren Versprechen niemand mehr hält, meldet der Collector
                    // („Promise was collected“). Was nach TOT_ENDE_MS noch läuft, steht beim Namen — UNGEMESSEN, nie ein Urteil über ihr
                    const t1 = Date.now();
                    const andere = () => [...totArbeit].filter((l) => l !== lauf); // die Wache selbst (ein Ruf der Werkbank-Zeile trägt) wartet nie auf sich
                    if (andere().length) await heap();
                    if (andere().length) await Promise.race([Promise.all(andere().map((l) => l.ende)), sleep(TOT_ENDE_MS)]);
                    const tot = andere().map((l) => `${l.weg}${l.name ? " " + l.name : ""} (${l.tot ? "Rufer tot seit " + ((Date.now() - l.tot) / 1000).toFixed(1) + " s" : "Rufer lebt"})`);
                    if (Date.now() - t1 > 100) console.log(`[wirt] wartete ${Date.now() - t1} ms auf die Arbeit der Probe${tot.length ? ", läuft noch: " + tot.join(" | ") : ""}`);
                    let ab = await lies(true);
                    // die Seite ist neu seit `nimm` (eine Probe lud sie): an ihr steht nichts der Probe; das Gedächtnis nimmt der nächste `nimm`
                    if (vor && ab.fehler) ab = { anders: [], wie: {}, erklaert: [], bleibt: [], neu: true };
                    const heapNach = b.heap ? await heap() : null;
                    const haelt = await page.evaluate((m) => (0, eval)(`(${m})`)(window), String(WW.markenLies));
                    return send(Object.assign(WW.wirtUrteil({ ab: vor ? ab : { fehler: "nimm fehlt" }, haelt, heapVor: vor && vor.heapVor, heapNach, tot }), { neu: !!ab.neu, totMs: Date.now() - t1 }));
                }
                // DER HEISSE TAUSCH EINES KERNS (heiss-tausch-1): die offene Seite liest das Gesetzbuch neu (`kernTausch`, die EINE Tür des
                // Stamms) und leitet ab, was die Welt aus ihm erzeugt — danach EIN Takt der Werkbank ohne Wurf, und `bild` (das selbst
                // einschwingt) zeigt die Änderung in derselben Sitzung. Ein Tausch, der bricht,
                // nennt den Grund (das alte Buch bleibt); eine Linse, die am Wirt das alte Buch findet (`alt`), ebenso.
                if (req.url === "/tausch" && Array.isArray(b.zug)) {
                    // DER ZUG TAUSCHT ATOMAR (Koordinator 4.12. 18:10: der Kopf von tag berührte dirigent-takt.js UND
                    // siedlung-bewohner.js; die Folge tauschte das erste Buch, der erste Takt lief, das zweite fehlte — „this._bewohnerOffen
                    // is not a function“, Neu-Laden; ebenso dirigent-ankunft): alle Bücher eines Kopfs (`zug`: je { kern } oder { datei })
                    // tauschen bei stehendem Loop (die lebende Welt tickt sonst in jedem `await` des Tauschs), DANN der erste Takt.
                    // Band: webpack HMR — ein Update wendet alle geänderten Module eines Hashs an, bevor ein Handler läuft
                    const t0 = Date.now();
                    const lebt = await page.evaluate(() => (__loop(), !!window.__weltLebt));
                    const zug = [];
                    const griffDateien = [];
                    const name = (x) => x.kern || x.datei;
                    try {
                        // die Reihe des Zugs ist die des Lesens (`zugReihe`), wie auch immer der Rufer sie reichte
                        for (const x of zugReihe(b.zug, jsonLesen("cores.manifest.json"))) {
                            const o = await seitenTausch(x, null);
                            if (o.fehler) return send({ kern: name(x), fehler: o.fehler, zug, ms: Date.now() - t0 });
                            if (o.ok.neuLaden) {
                                console.log(`[tür] LÄDT NEU: ${name(x)} — ${o.ok.neuLaden}`); // der Grund vor dem Laden (fluss 21)
                                await lade();
                                await loopAus();
                                return send(Object.assign(o.ok, { kern: name(x), zug, neuGeladen: true, stehtMs: Date.now() - t0 }));
                            }
                            griffDateien.push(...(await tauschMerken(akt, x.datei ? [o.ok.datei || x.datei, ...(o.ok.mit || [])] : o.ok.dateien || [])));
                            // je Faden „fährt neu“ (fluss 23: die Fäden bestätigen ihren Tausch; wer alt fährt, steht in `alt`)
                            zug.push({ kern: name(x), ms: o.ok.ms, alt: o.ok.alt || [], ...(o.ok.wartet ? { wartet: o.ok.wartet } : {}), ...(o.ok.fahrtNeu ? { fahrtNeu: o.ok.fahrtNeu } : {}), ...(o.ok.amOrt ? { amOrt: o.ok.amOrt } : {}) }); // prettier-ignore
                        }
                        const t = await page.evaluate(async () => ((window.__werkWurf = null), await __werkTakt(), window.__werkWurf));
                        if (t) return send({ kern: zug.map((z) => z.kern).join(" + "), fehler: `der erste Takt nach dem Zug (${zug.length} Bücher) warf: ${t}`, zug, ms: Date.now() - t0 }); // prettier-ignore
                        return send({ zug, takte: 1, stehtMs: Date.now() - t0, griff: griffZeilen(tauschBild(griffDateien), griffDateien, akt.autor) });
                    } finally {
                        if (lebt) await page.evaluate(() => __loop(true)).catch(() => {});
                    }
                }
                if (req.url === "/tausch") {
                    const t0 = Date.now();
                    // ein Buch des Stamms (`datei`, heiss-tausch-2) tauscht durch `stammTausch`, der Faden des Gesetzes durch
                    // `fadenTausch`, ein Kern durch `kernTausch`
                    const o = await seitenTausch(b, null);
                    if (o.fehler) return send({ kern: b.kern || b.datei, fehler: o.fehler, ms: Date.now() - t0 });
                    // ein Buch, das die Sitzung nicht tauscht (`KERN_TAUSCH[id].neuLaden`), sagt es laut — die Werkbank lädt die Seite
                    // neu, die Antwort trägt den Grund und die Zeit (nie ein stiller Rückfall)
                    if (o.ok.neuLaden) {
                        console.log(`[tür] LÄDT NEU: ${b.kern || b.datei} — ${o.ok.neuLaden}`); // der Grund vor dem Laden (fluss 21)
                        await lade();
                        await loopAus();
                        return send(Object.assign(o.ok, { neuGeladen: true, stehtMs: Date.now() - t0 }));
                    }
                    const griffDateien = await tauschMerken(akt, b.datei ? [o.ok.datei || b.datei, ...(o.ok.mit || [])] : o.ok.dateien || []);
                    // NACH DEM TAUSCH STEHT DIE WELT, WENN DAS BUCH GELADEN IST UND DER NÄCHSTE TAKT OHNE WURF LIEF (koordinator 4.12.,
                    // gemessen von „form“: ein Türhalt von 390 s lag nicht im Tausch, er lag in `__weltStehtNach` — eine lebende Welt
                    // regt sich immer, 120 von 120 Takten Regung aus `_pflanzGang`, `_kronenStreu`, `_tickVoxelChunkStreaming`). Das
                    // Einschwingen gehört dem, der danach misst (`bild`, die Stimme der Folge) — nie der Tür des Tauschs
                    const t = await page.evaluate(async () => ((window.__werkWurf = null), await __werkTakt(), window.__werkWurf));
                    if (t) return send({ kern: b.kern || b.datei, fehler: `der erste Takt nach dem Tausch warf: ${t}`, ms: Date.now() - t0 });
                    return send(Object.assign(o.ok, { takte: 1, stehtMs: Date.now() - t0, griff: griffZeilen(tauschBild(griffDateien), griffDateien, akt.autor) }));
                }
                // DIE PROBE (koordinator 4.12., Wort des Schöpfers „keine warteschlangen, wir dürfen nicht träge werden“): der Macher
                // bringt den INHALT seiner Dateien aus dem eigenen Baum (`texte`), die Welt tauscht ihn heiß, fährt den inneren Akt
                // (`innen`: eval · bild · schirm, oder keiner — dann nur die Stimme), und tauscht im `finally` den Stand ihres Kopfs zurück
                // (`git show <welt.kopf>:<datei>`) — wirft der Akt, läuft die Frist ab oder stirbt der Rufer, die Welt steht wieder am Kopf.
                // Der Baum der Welt wird nie beschrieben. Alles in EINEM Türhalt unter TUER_HALT_MS; ein Buch, das nicht heiß tauscht, bricht
                // die Probe vor jedem Griff. Bis hier: fünf Schritte des Machers (cp · tausch · Akt · checkout · tausch) und WIP im Baum der Welt
                if (req.url === "/probe") {
                    const t0 = Date.now();
                    const texte = b.texte || {};
                    const kopf = welt.kopf || gitRuf("rev-parse", "HEAD").stdout.trim();
                    // der Stand, den die Welt JETZT trägt (`weltTraegt`, sonst die Fassung ihres Ladens) — dorthin tauscht die Probe zurück
                    const traegt = (d) => weltFassung(weltTraegt, d, welt.ladeKopf || kopf, (ref) => gitRuf("show", ref));
                    const manifest = JSON.parse(texte["cores.manifest.json"] || traegt("cores.manifest.json"));
                    const args = [];
                    for (const d of Object.keys(texte).filter((x) => x !== "cores.manifest.json")) {
                        const z = manifest.find((c) => c.scripts.includes(d));
                        const arg = z ? { kern: z.id, dateien: ["cores.manifest.json", ...z.scripts] } : { datei: d, dateien: [d] };
                        if (!args.some((x) => (x.kern || x.datei) === (arg.kern || arg.datei))) args.push(arg);
                    }
                    // der Text der Probe je Tausch: die Dateien des Rufers, das Übrige des Kerns vom Kopf der Welt
                    const hinText = (x) => Object.fromEntries(x.dateien.map((d) => [d, texte[d] !== undefined ? texte[d] : traegt(d)]));
                    const rueckText = (x) => Object.fromEntries(x.dateien.map((d) => [d, traegt(d)]));
                    const frist = Math.max(5000, TUER_HALT_MS - 5000 - Number(b.rueckMs || 0));
                    // der Loop der lebenden Welt steht, solange die Probe tauscht und misst (sonst tickt sie in jedem await zwischen
                    // zwei Büchern eines Kopfs — der Zug ist atomar), danach lebt sie weiter
                    const lebt = await page.evaluate(() => (__loop(), !!window.__weltLebt));
                    const vor = await seitenStimme();
                    // DIE PROBE HINTERLÄSST NICHTS (fluss 25; Meister 5.12.: die Probe-Akte von stadt 3 setzten das Gedächtnis des Start-Orts
                    // auf 282 Häuser — der Tausch ließ den Ort am neuen Buch wachsen, `_ortePlaeneNeu` → `_ortWaechst`, der Rücktausch
                    // schrumpft ihn nie): das Gedächtnis der Welt (`worldMeta`, je Schlüssel) steht vor dem ersten Griff in der Seite; nach
                    // dem Rücktausch kehrt jeder Schlüssel, den die Probe bewegte, zurück, der Plan der Orte leitet sich am alten Buch neu ab,
                    // und die Antwort nennt beim Namen, was zurückkam (`gedaechtnis`)
                    await page.evaluate(() => { const w = r.state.worldMeta || {}; window.__probeGedaechtnis = Object.fromEntries(Object.keys(w).map((k) => [k, JSON.stringify(w[k])])); }); // prettier-ignore
                    const hin = [];
                    const aus = { kopf: kopf.slice(0, 10), baum: b.baum || null, tausch: [], vorher: vor };
                    try {
                        // DIE ANKUNFT IST EIN URTEIL ÜBER DIE ÄNDERUNG (fluss 19, `kernUrteil` der Seite über DIESE Texte, nie die Zeile):
                        // verlangt ein geänderter Bauer der Welt die Ankunft am Ort, stünden vorher ↔ nachher nicht in derselben Welt, und der
                        // Rücktausch hieße eine zweite — die Probe nimmt es nicht, VOR jedem Griff, beim Namen; der Ofen und ein Kommentar fließen
                        for (const x of args.filter((y) => y.kern)) {
                            await getragenLegen(x, texte);
                            const u = await page.evaluate((id, t) => r.kernUrteil(id, t), x.kern, hinText(x));
                            if (u.ankunft) throw new Error(`${x.kern} kommt am Ort neu an — geändert ${u.geaendert.slice(0, 4).join(", ") || "(der Rumpf)"}, verlangt von ${u.welt.slice(0, 4).join(", ")} (Urteil nach ${Date.now() - t0} ms) — die Probe nimmt es nicht, die Folge tauscht es`); // prettier-ignore
                        }
                        for (const x of zugReihe(args, manifest)) {
                            const o = await seitenTausch(x, hinText(x));
                            if (o.fehler) throw new Error(`Tausch ${x.kern || x.datei}: ${o.fehler}`);
                            hin.push(x);
                            if (o.ok.neuLaden) throw new Error(`${x.kern || x.datei} tauscht nicht heiß (${o.ok.neuLaden}) — die Probe trägt nur heiß tauschbare Bücher`);
                            aus.tausch.push(`${x.kern || x.datei} ${o.ok.ms || ""}`.trim());
                            // ein Bauer der Welt (`stammTausch` → `amOrt`): die Welt kam am Ort neu an, der Zustand reiste — vorher ↔ nachher
                            // stehen in zwei Ankünften, das sagt die Antwort beim Namen (der Rücktausch kommt ebenso am Ort an)
                            if (o.ok.amOrt) (aus.amOrt = aus.amOrt || []).push(`${x.datei}: ${o.ok.amOrt}`);
                        }
                        // die Fäden quittieren den Tausch der Probe, bevor ihr innerer Akt oder ihre Stimme misst (`_fadenQuittAbwarten`)
                        const q = await page.evaluate((f) => (typeof r._fadenQuittAbwarten === "function" ? r._fadenQuittAbwarten(f) : null), Math.min(QUITT_FRIST_MS, Math.max(1000, frist - (Date.now() - t0) - 5000))); // prettier-ignore
                        if (q) aus.quittung = q;
                        if (b.innen) {
                            const rest = frist - (Date.now() - t0);
                            let uhr = null;
                            const ab = new Promise((_, nein) => (uhr = setTimeout(() => nein(new Error(`der innere Akt ${b.innen.weg} lief über die Frist der Probe (${Math.round(frist / 1000)} s)`)), rest))); // prettier-ignore
                            try {
                                aus.innen = await Promise.race([imAktRuf(akt, b.innen.weg, b.innen.last), ab]);
                            } catch (e) {
                                await abbrechen();
                                throw e;
                            } finally {
                                clearTimeout(uhr);
                            }
                        }
                        aus.nachher = await seitenStimme();
                        // DER SCHUB IST DER TAUSCH (Koordinator 4.12. K1, Wort des Schöpfers „sauberer p2p fluss, ohne konflikte“): trägt der
                        // Akt `bleibt` (der Kopf des Schubs), urteilt die Welt selbst — ein neuer Bruch, ein Wurf oder eine Sprosse, die
                        // GRÜN → ROT kippt, ist ROT und tauscht zurück; sonst BLEIBT der Tausch, gemerkt mit der Fassung des Schubs (die
                        // Folge erkennt sie am Blob und tauscht nicht noch einmal)
                        if (b.bleibt) {
                            // DAS FREMDE ROT HÄLT NICHT (fluss 3, 4.12.: „auge 7“ hielt dreimal an mensch.nahrung.erdbau S3 — ein Rot, das in der
                            // lebenden Welt schon vor seinem Kopf stand, an keinem seiner Bücher): ein Kipp GRÜN → ROT hält nur, wenn der Kopf
                            // die Leiter trägt oder die Welt die Sprosse vor dem Akt nie ROT trug (`sprossenRot`); sonst steht er als FREMD
                            const k = schubUrteil(vor, aus.nachher, new Set(b.leitern || urteilLeitern(Object.values(texte))), sprossenRot, akt.seit); // prettier-ignore
                            aus.fremd = k.fremd;
                            aus.rot = k.eigen;
                            if (!aus.rot.length) {
                                for (const d of Object.keys(texte)) tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei: d, seit: Date.now(), kopf: String(b.bleibt), blob: gitBlob(d, Buffer.from(texte[d])), amKopf: "" }); // prettier-ignore
                                for (const x of hin) for (const [d, t] of Object.entries(hinText(x))) weltTraegt.set(d, t);
                                hin.splice(0);
                                aus.bleibt = true;
                            }
                        }
                    } catch (e) {
                        aus.fehler = String((e && e.message) || e);
                    } finally {
                        // DER STAND DES KOPFS KOMMT ZURÜCK, was auch geschah; bricht der Rücktausch, lädt die Welt neu (laut), nie still mit dem Text der Probe
                        for (const x of hin.reverse()) {
                            const o = await seitenTausch(x, rueckText(x)).catch((e) => ({ fehler: String(e.message || e) }));
                            if (!o.fehler) continue;
                            aus.rueckRot = `Rücktausch ${x.kern || x.datei}: ${o.fehler} — die Welt lädt neu`;
                            await page.evaluate((t) => r._bruchMelden(t), "PROBE: " + aus.rueckRot).catch(() => {});
                            await lade();
                            await loopAus();
                            break;
                        }
                        aus.zurueck = hin.map((x) => x.kern || x.datei);
                        aus.gedaechtnis = await page.evaluate(PROBE_GEDAECHTNIS_ZURUECK).catch((e) => ({ rot: String((e && e.message) || e) }));
                        if (aus.gedaechtnis && aus.gedaechtnis.rot) await page.evaluate((t) => r._bruchMelden(t), `PROBE: das Gedächtnis der Welt kehrt nicht zurück — ${aus.gedaechtnis.rot}`).catch(() => {}); // prettier-ignore
                        if (lebt) await page.evaluate(() => __loop(true)).catch(() => {});
                    }
                    return send(Object.assign(aus, { probeMs: Date.now() - t0, griff: griffZeilen(tauschBild(Object.keys(texte)), Object.keys(texte), akt.autor) }));
                }
                if (req.url === "/methode") {
                    // `--quelle <datei>`: die Methode aus einem anderen Stand (die Basis eines A/B in EINER Welt)
                    // die Quelle ist eine Stamm-Datei oder ein Baum (scripts/lib/stamm.cjs: beide Formen, laut)
                    const quelle = stammLib.text(b.quelle ? path.resolve(b.quelle) : root);
                    // die Methode am AST (scripts/lib/stamm.cjs `glieder`, Lehre 12): ihr Funktions-Ausdruck mit async und Gang
                    const g = stammLib.glieder(quelle).find((x) => x.name === b.name && x.art === "method" && !x.statisch), f = g?.knoten.value;
                    if (!f) return send({ fehler: `Methode ${b.name} nicht gefunden` });
                    // der getauschte Rumpf beim Namen (`werkbank/methode/<Name>.js`, wie /eval): ein Stapel nennt den Tausch, nie „(ohne Datei)"
                    const src = `(${f.async ? "async " : ""}function${f.generator ? "*" : ""} ${b.name}${quelle.slice(f.start, f.end)})\n//# sourceURL=werkbank/methode/${String(b.name).replace(/[^\w$]/g, "_")}.js`; // prettier-ignore
                    const o = await page.evaluate(
                        (name, src, terrain) => {
                            const fn = (0, eval)(src);
                            Object.getPrototypeOf(r)[name] = fn;
                            const aus = { getauscht: name };
                            if (terrain) {
                                const alt = r.state.voxelChunkMaterial;
                                r.state.voxelChunkMaterial = null;
                                const neu = r._getVoxelChunkMaterial();
                                let n = 0;
                                r.state.scene.traverse((m) => {
                                    if (m.material === alt) {
                                        m.material = neu;
                                        n++;
                                    }
                                });
                                aus.chunksNeu = n;
                            }
                            return aus;
                        },
                        b.name,
                        src,
                        !!b.terrain
                    );
                    // eine Methode ist kein Buch am Kopf: sie steht ohne Prüfsumme in den Tauschen seit dem Laden — ungebucht
                    const quelleD = b.quelle ? path.relative(root, path.resolve(b.quelle)).replace(/\\/g, "/") : "(Baum)";
                    tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei: quelleD, methode: b.name, seit: Date.now(), kopf: gitRuf("rev-parse", "HEAD").stdout.trim(), blob: null, amKopf: "" }); // prettier-ignore
                    return send(o);
                }
                if (req.url === "/albedo" && b.nahFern) {
                    // DIE ALBEDO NAH GEGEN FERN: Boden-Satz gegen Fern-Ring an derselben Stelle, das Urteil in Node.
                    // Den Takt treibt die Route selbst wie `umstellen` (danach läuft kein
                    // Loop: einmal stand die Welt 120 s bei 9 Chunks und bereit 0). Steht sie am Deckel nicht, misst die Linse
                    // trotzdem und urteilt laut — mit dem Zustand der Welt (`welt`) beim Namen.
                    // DAS QUADRAT DER LINSE ist das 5 × 5 der Chunks um den Chunk des SPIELERS (die Linse wählt ihre Orte um
                    // ihn): jeder steht im Boden-Satz oder ist leer. `_builtRingRadius` misst um `lastPlayerVoxelChunk` — in
                    const welt = await page.evaluate(async () => {
                        const st = r.state;
                        const t0 = performance.now();
                        const quadrat = () => {
                            const satz = st.chunkSaetze?.get("boden");
                            const span = r._voxelChunkConfig().span;
                            const pp = st.playerMesh.position;
                            const cx = Math.floor(pp.x / span),
                                cz = Math.floor(pp.z / span);
                            const fehlt = [];
                            for (let dx = -2; dx <= 2; dx++)
                                for (let dz = -2; dz <= 2; dz++) {
                                    const key = `${cx + dx},${cz + dz}`;
                                    const e = st.voxelChunks ? st.voxelChunks.get(key) : null;
                                    if (!e?.empty && !satz?.bloecke.has(key)) fehlt.push(key);
                                }
                            return { chunk: `${cx},${cz}`, fehlt };
                        };
                        let q = quadrat(),
                            takte = 0;
                        // DIE KARTE GEHÖRT DIESEM ORT: ihr Anker ist die Chunk-Mitte des Spielers in der Größe des Rings
                        // (`_fernKroneNahTakt`) — bereit 1 ohne Job hiess nach dem Umstellen zweimal von acht: die Karte des alten
                        // Orts (Welt stand nach 2 Takten), dann füllte sie neu und der Boden mischte im Schuss nichts (ROT „Karte“).
                        const karteHier = (k) => {
                            const a = k?.anker;
                            const span = r._voxelChunkConfig().span;
                            const ring = Math.max(1, Math.min(12, st.chunkRingRadius || 4));
                            const p = st.playerMesh.position;
                            return (
                                !!a &&
                                k.U.bereit.value === 1 &&
                                !k.job &&
                                a.x === (Math.floor(p.x / span) + 0.5) * span &&
                                a.z === (Math.floor(p.z / span) + 0.5) * span &&
                                a.groesse === span * (2 * ring + 1 + r.constructor.FERN_KRONE_NAH.rand)
                            );
                        };
                        const zustand = (gestanden) => {
                            const k = st.fernKroneNah;
                            return {
                                gestanden,
                                ms: Math.round(performance.now() - t0),
                                takte,
                                chunk: q.chunk,
                                fehlt: q.fehlt,
                                gebaut: r._builtRingRadius(),
                                ring: st.chunkRingRadius,
                                imBau: st.voxelMeshPending ? st.voxelMeshPending.size : 0,
                                karte: k ? (karteHier(k) ? 1 : 0) : null,
                            };
                        };
                        const steht = () => {
                            if (!(st.chunkRingRadius >= 2)) st.chunkRingRadius = 2;
                            if (!(st._activeRingRadius >= 2)) st._activeRingRadius = 2;
                            const k = st.fernKroneNah;
                            const baut = st.voxelMeshPending?.size > 0;
                            q = quadrat();
                            return q.fehlt.length === 0 && !baut && (!k || karteHier(k));
                        };
                        const takt = async () => {
                            __werkTakt();
                            takte++;
                            await sleep(50);
                        };
                        return __gebautNach("das Quadrat der Linse", { fertig: steht, takt, max: 1800 }).then(
                            () => zustand(true),
                            () => (steht(), zustand(false))
                        );
                    });
                    // DER UPLOAD IM HAUPTBILD, VOR der Linse in der stehenden Welt: die Linse schießt in
                    // einem eigenen Pass — dort baut jedes Render-Objekt neu und lädt jede Textur frisch, das Hauptbild nicht
                    // (die Observer-Diät refresht nur, was sich ändert). Die Daten-Bilder des Boden-Stoffs (Fern-Krone,
                    // Wege-Karte, Kronen-Streu) heben ihre Version, dann laufen drei Takte der Welt: jede muss die GPU erreichen
                    // (r184 `_textures`), sonst zeichnet der Boden im Spiel ein altes Bild. Vor dem Textur-Wächter der Diät
                    // hielt die GPU 20 Takte lang die alte.
                    const upload = await page.evaluate(async () => {
                        const st = r.state;
                        const rend = st.renderer;
                        const texe = [];
                        if (st.fernKroneNah) texe.push(st.fernKroneNah.tex);
                        if (st.wegeKarte) texe.push(st.wegeKarte.stufen[0].tex, st.wegeKarte.stufen[0].kronen.tex); // je Art EINE Array-Textur
                        const gpu = (t) => {
                            const d = rend._textures.get(t);
                            return d && Number.isFinite(d.version) ? d.version : -1;
                        };
                        // DIE BILDER: ein Takt zeichnet nur, wenn die GPU-Leine frei ist (`_gpuLeineFrei`) — im Software-Holz
                        // zeichneten drei Takte hintereinander kein Bild (die Probe war blind). Gezählt wird `_loopRender`.
                        let gezeichnet = 0;
                        const eigen = Object.hasOwn(r, "_loopRender");
                        const altRender = r._loopRender;
                        r._loopRender = function (...a) {
                            gezeichnet++;
                            return altRender.apply(this, a);
                        };
                        // je Gang die Abgabe der GPU: danach ist die Leine frei, der nächste Takt zeichnet
                        const bilder = async (n) => {
                            const ziel = gezeichnet + n;
                            for (const weiter = __deckel("die Bilder der Linse", 120, false); gezeichnet < ziel && weiter(); ) {
                                try {
                                    if (window.__buehne) __buehne();
                                    r._gameLoopTick(performance.now());
                                } catch {}
                                await rend.backend.device.queue.onSubmittedWorkDone();
                            }
                            return n - Math.max(0, ziel - gezeichnet);
                        };
                        // DIE RUHE: jede Änderung am Boden-Satz (ein Chunk tritt ein, der Geomorph schreibt) refresht sein
                        // Render-Objekt und lädt dabei jede Textur mit — die Probe gilt nur in drei Bildern, in denen der Satz
                        // ruht (nach der Linse lud das Neu-Aufnehmen der Bündel jede Textur ohnehin: blind). Ruht er in fünf
                        // Versuchen nie, urteilt die Probe laut.
                        const satzV = () => {
                            const s = st.chunkSaetze?.get("boden");
                            const g = s?.geom;
                            if (!g) return "leer";
                            let v = g.id + ":" + (g.index ? g.index.version : -1);
                            for (const k in g.attributes) v += ":" + g.attributes[k].version;
                            return v;
                        };
                        let versuche = 0,
                            ruhig = false,
                            soll = null,
                            danach = 0;
                        try {
                            while (versuche < 5 && !ruhig) {
                                versuche++;
                                await bilder(versuche === 1 ? 10 : 5);
                                const v0 = satzV();
                                soll = texe.map((t) => {
                                    t.needsUpdate = true;
                                    return t.version;
                                });
                                danach = await bilder(3);
                                ruhig = satzV() === v0;
                            }
                        } finally {
                            if (eigen) r._loopRender = altRender;
                            else delete r._loopRender;
                        }
                        return {
                            ruhig,
                            versuche,
                            bilder: danach,
                            texe: texe.map((t, i) => ({ name: t.name, soll: soll[i], gpu: gpu(t) })),
                        };
                    });
                    const m = await seite("__nahFernSicht", {});
                    m.welt = welt;
                    m.upload = upload;
                    const u = LL.nahFernUrteil(m);
                    const aus = Object.assign({ messung: m }, u);
                    if (b.datei) jsonSchreiben(path.resolve(b.datei), aus);
                    return send(
                        Object.assign(aus, { datei: b.datei ? path.resolve(b.datei) : null })
                    );
                }
                if (req.url === "/albedo") {
                    // DIE WELT-SEITE DER ALBEDO-TAFEL: dieselbe Linse, je Tafel-Zeile Exemplar · Klasse · Stoff.
                    const t = AT.ladeTafel();
                    // DAS AUGE DER STUFE (`exemplar.stufe`, K63-n7, S8) wählt die Stufe JEDES Exemplars neu — jede solche Zeile misst in ihrem eigenen Gang NACH
                    // den übrigen, die Karte der Eichung liest der erste Gang — nur er schießt sie (`eichen`)
                    // DIE UHR-SPALTEN (`uhren`, material.K3 Staffel 2): jede Stufen-Zeile misst zu jeder Uhr der Tafel — die erste ist
                    // die Bühne (Mittag), jede weitere steht als `<id>@<uhr>`. Alle Uhren einer Zeile in IHREM Gang (w13-gtx-proben): die
                    // gestellte Stufe trägt jede Uhr — bis dahin je Uhr ein Gang, 21 statt 11, an der GTX die Tafel über ihrer Frist
                    const nahZ = t.zeilen.filter((z) => Number.isInteger(z.welt.exemplar.stufe)),
                        liste = [];
                    for (const zeilen of [t.zeilen.filter((z) => !nahZ.includes(z)), ...nahZ.map((z) => [z])])
                        liste.push(...(await seite("__albedoSicht", { zeilen, w: 640, h: 400, uhren: zeilen.length > 1 ? [0.5] : t.uhren, eichen: zeilen.length > 1 })));
                    const ordner = path.resolve(b.ordner || ablage("albedo-tafel"));
                    fs.mkdirSync(ordner, { recursive: true });
                    const welt = {};
                    let eichung = null;
                    for (const e of liste) {
                        if (e.png) {
                            pngDatei(path.join(
                                    ordner,
                                    "welt-" + String(e.id || e.name).replace(/[^a-z0-9_-]+/gi, "_") + ".png"
                                ), e.png);
                            delete e.png;
                        }
                        if (e.name === "graukarte") eichung = e.gesamt ? e.gesamt.Y : null;
                        else
                            welt[e.id] = e.gesamt
                                ? {
                                      Y: e.gesamt.Y,
                                      rgb: e.gesamt.rgb,
                                      pixel: e.pixel,
                                      zuege: e.zuege,
                                      stoffe: e.stoffe,
                                      gesetzt: e.gesetzt,
                                      stufen: e.stufen,
                                  }
                                : { Y: null, fehler: e.fehler || "kein Pixel" };
                    }
                    const geraet = await geraetInfo();
                    const spieler = await page.evaluate(() => {
                        const p = st.playerMesh.position;
                        return [p.x, p.z].map((v) => +v.toFixed(1));
                    });
                    const messung = {
                        datum: new Date().toISOString(),
                        // der Stand der Welt-Seite (abnahme-urteil `kernStand`): Version und Prüfsumme jedes Kerns
                        stand: kernStand(),
                        echt: ECHT,
                        geraet,
                        ort: aktOrt,
                        spieler,
                        eichung,
                        welt,
                    };
                    const datei = path.resolve(b.datei || path.join(ordner, `welt-${Date.now()}.json`));
                    jsonAb(datei, messung);
                    // Das Urteil gegen das LABOR-Ist der Tafel (die Labor-Seite misst diag-albedo-tafel.cjs --labor).
                    const g = { labor: {}, welt, karten: {}, eichung: { welt: eichung, labor: {} } };
                    for (const z of t.zeilen) if (z.ist) g.labor[z.id] = z.ist.labor;
                    for (const [sid, k] of Object.entries(t.karten)) {
                        if (k.ist) g.karten[sid] = k.ist;
                        g.eichung.labor[sid] = t.karte.albedo;
                    }
                    const u = AT.tafelUrteil(t, g);
                    return send({ urteil: u.urteil, tabelle: AT.tafelTabelle(u), datei, ordner });
                }
                // DIE SHADER-KOSTEN-LINSE (scripts/lib/shader-kosten.cjs): ein echter Frame (Bühne), je gezeichnetem Programm
                // die statischen Kosten seines erzeugten Fragments; `--ordner` legt je Programm das WGSL ab. `--stoff` hält die
                // Programme eines Stoffs (SK.STOFFE) gegen sein Budget (`--gegen` daneben, `--datei` sichert). `rot`
                // sammelt jeden Bruch beim Namen — der Befehl endet dann mit Exit 1.
                if (req.url === "/shader") {
                    const stoff = b.stoff ? SK.STOFFE[b.stoff] : null;
                    if (b.stoff && !stoff)
                        return send({
                            fehler: `unbekannter Stoff „${b.stoff}" (STOFFE: ${Object.keys(SK.STOFFE).join(", ")})`,
                        });
                    if ((b.gegen || b.datei) && !stoff)
                        return send({
                            fehler: "--gegen und --datei gelten den Programmen eines Stoffs (--stoff <name>)",
                        });
                    const rot = [];
                    const zustand = {};
                    for (const [n, s] of Object.entries(SK.STOFFE)) zustand[n] = s.zustand;
                    const liste = await page.evaluate(async (stoffe) => {
                        __buehne();
                        return __shaderKosten({ frames: 1, stoffe });
                    }, zustand);
                    if (!liste.length) rot.push("kein Programm im Frame (die Linse ist blind)");
                    const alle = liste
                        .map((p) =>
                            Object.assign(
                                {
                                    programm: p.programm,
                                    objekte: p.objekte,
                                    klassen: p.klassen,
                                    stoffe: p.stoffe,
                                    wgsl: p.fragment,
                                },
                                SK.wgslKosten(p.fragment)
                            )
                        )
                        .sort((x, y) => y.abtastungen.unbedingt - x.abtastungen.unbedingt || y.ops - x.ops);
                    const nur = b.nur ? new RegExp(b.nur) : null;
                    const zeilen = alle.filter(
                        (p) => !nur || nur.test(p.programm) || p.klassen.some(([k]) => nur.test(k))
                    );
                    if (b.ordner) {
                        const ordner = path.resolve(b.ordner);
                        fs.mkdirSync(ordner, { recursive: true });
                        zeilen.forEach((z, i) =>
                            fs.writeFileSync(
                                path.join(
                                    ordner,
                                    `${String(i).padStart(3, "0")}-${z.programm.replace(/[^a-z0-9._-]+/gi, "_")}.wgsl`
                                ),
                                z.wgsl
                            )
                        );
                    }
                    const top = Math.max(1, Number(b.top) || 30);
                    const pad = (x, n) => String(x).padStart(n);
                    const tabelle = [
                        `DIE SHADER-KOSTEN je Programm (statisch, erzeugtes Fragment-WGSL, je Fragment) · ${zeilen.length} Programme${nur ? " (" + b.nur + ")" : ""}`,
                        "Abtastungen: gesamt · unbedingt · im Zweig · in Schleife | Ladungen | Schleifen | Rauschen |   Ops | Objekte | Programm [Stoff] (Klassen)",
                        ...zeilen
                            .slice(0, top)
                            .map(
                                (z) =>
                                    `${pad(z.abtastungen.gesamt, 4)} ${pad(z.abtastungen.unbedingt, 4)} ${pad(z.abtastungen.zweig, 4)} ${pad(z.abtastungen.schleife, 4)} | ${pad(z.ladungen, 4)} | ${pad(z.schleifen, 3)} | ${pad(z.rauschen, 3)} | ${pad(z.ops, 5)} | ${pad(z.objekte, 4)} | ${z.programm}` +
                                    (z.stoffe.length ? " [" + z.stoffe.join(", ") + "]" : "") +
                                    (z.klassen.length > 1
                                        ? " (" + z.klassen.map(([k, n]) => k + " ×" + n).join(", ") + ")"
                                        : "")
                            ),
                    ].join("\n");
                    let stoffBericht = null;
                    if (stoff) {
                        const progs = alle.filter((z) => z.stoffe.includes(b.stoff));
                        if (!progs.length)
                            rot.push(
                                `der Stoff ${b.stoff} (state.${stoff.zustand}) zeichnet in diesem Frame kein Programm (die Linse ist blind)`
                            );
                        const vor = b.gegen ? SK.wgslKosten(ausDatei(path.resolve(b.gegen))) : null;
                        if (vor && !vor.einstieg)
                            rot.push(`--gegen ${b.gegen}: kein Fragment-Einstieg (die Linse ist blind)`);
                        if (b.datei)
                            progs.forEach((z, i) => {
                                const d = path.resolve(i ? b.datei.replace(/(\.wgsl)?$/, `-${i + 1}.wgsl`) : b.datei);
                                ordnerFuer(d);
                                fs.writeFileSync(d, z.wgsl);
                            });
                        for (const z of progs)
                            rot.push(...SK.kostenUrteil(z, stoff.budget, `${b.stoff} (${z.programm})`));
                        const namen = (z) =>
                            Object.keys(z.rauschNamen).length
                                ? "\nRausch-Aufrufe: " +
                                  Object.entries(z.rauschNamen)
                                      .map(([f, c]) => f + " ×" + c)
                                      .join(" · ")
                                : "";
                        stoffBericht = {
                            name: b.stoff,
                            budget: stoff.budget,
                            programme: progs.length,
                            tabelle: progs
                                .map(
                                    (z, i) =>
                                        `STOFF ${b.stoff} — Programm ${i + 1}/${progs.length}: ${z.programm} (${z.objekte} Objekte)\n` +
                                        SK.kostenTabelle(z, vor) +
                                        namen(z)
                                )
                                .join("\n\n"),
                        };
                    }
                    return send({
                        programme: zeilen.length,
                        tabelle,
                        stoff: stoffBericht,
                        rot,
                        ordner: b.ordner || null,
                    });
                }
                if (req.url === "/diaet") {
                    const o = await seite("__diaetLauf", b);
                    return send(Object.assign(o, { urteil: DIAET.diaetUrteil(o) }));
                }
                // DAS EINSCHWINGEN DES BANDS als eigener Ruf: der Pixel-Zensus schwingt mit derselben EINEN Funktion ein, die
                // Regler-Decke steht danach wieder
                if (req.url === "/einschwingen") {
                    const o = await page.evaluate(bandEinschwingen, { capMs: Number(b.capMs) || 240000, ruhig: Number(b.ruhig) || 30 });
                    await page.evaluate(() => {
                        if (window.__bandDecke != null) st.perfTargetMs = window.__bandDecke;
                        window.__bandDecke = null;
                    });
                    return send(o);
                }
                if (req.url === "/stand") {
                    const o = await seite("__standLauf", {
                        n: Number(b.n) || 120,
                        ein: b.ein != null ? Number(b.ein) : 5,
                        ruhe: b.ruhe != null ? Number(b.ruhe) : 120,
                        regler: b.regler || "voll",
                        tiere: b.tiere || "frei",
                        sim: b.sim != null ? Number(b.sim) : 60,
                    });
                    return send(
                        Object.assign(o, {
                            urteil: STAND.standUrteil(o),
                            fehler: fehler.slice(-5),
                        })
                    );
                }
                if (req.url === "/sicht") {
                    const o = await seite("__sichtLauf", {
                        ein: Number(b.ein) || 5,
                        ruhe: b.ruhe != null ? Number(b.ruhe) : 120,
                        sonne: b.sonne != null ? Number(b.sonne) : 0,
                        drehen: b.drehen != null ? Number(b.drehen) : 360,
                        drehGrad: b.drehGrad != null ? Number(b.drehGrad) : 1,
                        gehen: b.gehen != null ? Number(b.gehen) : 120,
                        tag: b.tag || "laeuft",
                        regler: b.regler || "voll",
                    });
                    return send(Object.assign(o, { urteil: SICHT.sichtUrteil(o) }));
                }
                if (req.url === "/fluss") {
                    const o = await page.evaluate(() => {
                        const i = __flussLinse();
                        return i?.installiert ? i : __flussBericht();
                    });
                    return send(o);
                }
                // DIE PUFFER-LINSE: nach erzwungenem GC jeder Geometrie-Puffer beim Halter (szene · bild · ruhend · verwaist,
                // `__pufferZensus`), der VRAM je Schlüssel, der Heap (JS + Typed-Arrays) und mit `halter` jeder Typed-Array-Pfad.
                const pufferStand = async (halter, top) => {
                    const cdp = await page.target().createCDPSession();
                    for (let i = 0; i < 2; i++) await cdp.send("HeapProfiler.collectGarbage");
                    const u = await cdp.send("Runtime.getHeapUsage");
                    await cdp.detach();
                    const o = await page.evaluate(
                        async (halter, top) => {
                            await __drawZensus({ top: 1 });
                            __kehrausJetzt();
                            // DER ZENSUS VOR DER LISTE: erst `__pufferZensus` bucht jeden Puffer auf seinen Halter (sonst `buf:?`)
                            const puffer = __pufferZensus(),
                                texturen = __texturZensus(),
                                v = window.__vram || {},
                                mb = (x) => +((x || 0) / 1048576).toFixed(1);
                            return {
                                texturen,
                                vram: !(v.nTexturen + v.nPuffer > 0) ? null : {
                                    mb: mb(v.puffer + v.texturen),
                                    puffer: mb(v.puffer),
                                    texturen: mb(v.texturen),
                                    spitze: mb(v.spitze),
                                    gc: mb(v.gc),
                                    liste: __vramBericht(top),
                                },
                                puffer,
                                halter: halter ? __heapHalter(r, 8) : null,
                            };
                        },
                        halter,
                        top
                    );
                    return Object.assign(o, { heapMB: +((u.usedSize + u.backingStorageSize) / 1048576).toFixed(1) });
                };
                if (req.url === "/puffer") {
                    const o = await pufferStand(false, Number(b.top) || 30);
                    // `stichprobe: "an"` setzt nach den GC das Sampling auf, `"lies"` nennt die seither lebenden Bytes beim Besteller
                    if (b.stichprobe) o.js = await heapStichprobe((stichCdp = stichCdp || (await page.target().createCDPSession())), b.stichprobe); // prettier-ignore
                    return send(o);
                }
                // DIE HALDE NACH HALTER (scripts/lib/halde-halter.cjs): nach zwei GC EIN Schnappschuss der V8-Halde als Datei, jede
                // Selbst-Größe auf dem Pfad ab r, über den sie zuerst erreicht wird — die Tafel der Halter über alle Bytes, nicht nur Typed-Arrays
                if (req.url === "/halde") {
                    const datei = path.resolve(b.datei || "halde.heapsnapshot");
                    const cdp = await page.target().createCDPSession();
                    for (let i = 0; i < 2; i++) await cdp.send("HeapProfiler.collectGarbage");
                    const u = await cdp.send("Runtime.getHeapUsage");
                    const ws = fs.createWriteStream(datei);
                    cdp.on("HeapProfiler.addHeapSnapshotChunk", (e) => ws.write(e.chunk));
                    await cdp.send("HeapProfiler.takeHeapSnapshot", { reportProgress: false });
                    await new Promise((ok) => ws.end(ok));
                    await cdp.detach();
                    const o = require("./lib/halde-halter.cjs").halter(datei, { tiefe: Number(b.tiefe) || 3, top: Number(b.top) || 60, tief: b.tief || [] }); // prettier-ignore
                    return send(Object.assign(o, { datei, heapMB: +((u.usedSize + u.backingStorageSize) / 1048576).toFixed(1) })); // prettier-ignore
                }
                if (req.url === "/faeden") return send(await require("./lib/speicher-proben.cjs").fadenHeap(page, !!b.gc));
                if (req.url === "/gang")
                    return send(await gangLauf(page, pufferStand, b));
                if (req.url === "/zaehlen") {
                    const o = await page.evaluate(async (k) => {
                        __buehne();
                        if (k.px != null) {
                            const boden = (x, z, v) =>
                                typeof v === "string" && v[0] === "+"
                                    ? r._voxelSurfaceY(x, z) + Number(v.slice(1))
                                    : Number(v);
                            const cam = r.state.camera;
                            cam.position.set(+k.px, boden(+k.px, +k.pz, k.py), +k.pz);
                            cam.lookAt(+k.lx, boden(+k.lx, +k.lz, k.ly), +k.lz + 1e-4);
                            cam.updateMatrixWorld(true);
                        }
                        try {
                            if (r.state.fernRing) r._tickFeldPass(r.state.fernRing);
                        } catch {}
                        return __drawZensus({ top: 16, alle: !!k.alle });
                    }, b);
                    return send(o);
                }
                // DIE BAND-LINSE: ein Zähl-Frame (alle Klassen) + der VRAM je Erzeuger + die Szenen-Puffer je Klasse +
                // die GPU-Bank (nur mit GPU-Device) + der Fluss — geurteilt gegen Haushalt und Ratsche (spec/profiband).
                if (req.url === "/band") {
                    // DIE BAND-MESSUNG: einschwingen (bis der Bau ruht), Proben (das Maximum je Klasse × Pass), dann der
                    // VRAM je Erzeuger, die Szenen-Puffer je Klasse, der Fluss und die GPU-Bank — geurteilt gegen Haushalt
                    // und Ratsche (spec/profiband).
                    // Ein Toggle-Ort (bank) trägt keine Ratsche: das Band bricht VOR dem Messen laut.
                    BAND.ratscheVon(BAND.ladeSpec(b.ort));
                    // DAS GERÄT und DIE SICHT: sie wählen die Ratsche — der Adapter-Text gegen die Muster des Haushalts, der
                    // Kamera-Modus des Stamms; ohne Schlüssel richtet keine Ratsche (das Urteil nennt es `ungemessen`).
                    const hh = BAND.ladeSpec(b.ort).haushalt;
                    const geraetText = await geraetInfo();
                    const kamera = await page.evaluate(() => st.cameraMode);
                    const geraet = { schluessel: BAND.geraetSchluessel(hh, geraetText), text: geraetText };
                    const sicht = BAND.sichtSchluessel(hh, kamera);
                    const bandSpec =
                        geraet.schluessel && sicht
                            ? BAND.ladeSpec(b.ort, { geraet: geraet.schluessel, sicht })
                            : BAND.ladeSpec(b.ort);
                    // DIE STEMPEL-WACHE je Phase: welche Frames den Pool füllen, ohne ihn aufzulösen, steht beim Namen.
                    const w0 = await stempel();
                    const messung = await page.evaluate(bandEinschwingen, {
                        capMs: Number(b.capMs) || 240000,
                        ruhig: Number(b.ruhig) || 30,
                    });
                    const w1 = await stempel();
                    const proben = await page.evaluate(bandProben, { n: Number(b.proben) || 6, zwischen: 20 });
                    const w2 = await stempel();
                    // DER SPEICHER NACH DEM COLLECTOR (`pufferStand`): gemessen wird das Lebende, nicht die Laune des GC.
                    const roh = Object.assign(await pufferStand(false, 1e5), await page.evaluate(() => {
                        // Die Regler-Decke zurück (bandEinschwingen hob sie für die volle Welt).
                        if (window.__bandDecke != null) st.perfTargetMs = window.__bandDecke;
                        window.__bandDecke = null;
                        const pm = st.playerMesh.position;
                        return { spieler: [pm.x, pm.z].map((x) => +x.toFixed(1)), fluss: window.__flussBericht ? __flussBericht() : null };
                    }));
                    const gpu = await page.evaluate(ZL.gpuBank, { n: 12, runden: 3 });
                    const w3 = await stempel();
                    const ue = (a, c) =>
                        a && c && Number.isFinite(c.ueberlauf) ? c.ueberlauf - (a.ueberlauf || 0) : null;
                    const stempelBand = w3
                        ? {
                              einschwingen: ue(w0, w1),
                              proben: ue(w1, w2),
                              bank: ue(w2, w3),
                              seitBoot: w3.ueberlauf,
                              warnung: w3.warnung,
                              spitze: w3.spitze,
                              pool: w3.pool,
                              taeter: w3.taeter,
                              urteil: w3.ueberlauf === 0 && w3.warnung === 0 ? "GRUEN" : "ROT",
                          }
                        : null;
                    const { haushalt, ort } = bandSpec;
                    const ratsche = BAND.ratscheVon(bandSpec);
                    const zensus = BAND.zensusMax(proben);
                    const u = BAND.bandUrteil({
                        zensus,
                        vram: roh.vram,
                        texturen: roh.texturen,
                        gpu: gpu && !gpu.fehler ? gpu : null,
                        haushalt,
                        ratsche,
                        ort,
                        ratscheDatei:
                            bandSpec.ratscheDatei ||
                            `(Gerät ${geraet.schluessel || "? — " + (geraetText || "kein Adapter")} × Sicht ${sicht || "? — " + kamera})`,
                    });
                    // Der Foundry-Kanal dieser Ladung über alle Antwort-Arten (asset · impostor · book …): Platte gegen
                    // Neubau — im Zweit-Boot der Serie die Neubau-Zahl, die der Spieler beim zweiten Start bezahlt.
                    let fl = null;
                    for (const k of Object.values(roh.fluss?.kanal || {})) {
                        fl = fl || { n: 0, platte: 0, mb: 0, platteMb: 0, neuMb: 0 };
                        for (const f of Object.keys(fl)) fl[f] += k[f] || 0;
                    }
                    if (fl) for (const f of ["mb", "platteMb", "neuMb"]) fl[f] = +fl[f].toFixed(1);
                    const am = ort.ortPose ? aktStand : ort.spieler;
                    const amMessort = !!am && Math.hypot(roh.spieler[0] - am[0], roh.spieler[1] - am[1]) <= 8;
                    // DER GESTELLTE ORT (die Orts-Wache, `BAND.ortGestellt`): was beim Zählen wirklich stand — der Ort der
                    // letzten Aufstellung, der Dorf-Zug, der Ort-Takt, die Gier —, nicht nur der Ort, den der Aufruf nennt.
                    const zustand = Object.assign(
                        { ort: aktOrt },
                        await page.evaluate(() => ({
                            dorfZug: window.__anazhAutoSettlement !== false,
                            ortTakt: window.__ortTakt || [],
                            gier: st.yaw,
                        })),
                        { sicht }
                    );
                    Object.assign(u, {
                        kamera: proben.length ? proben[proben.length - 1].kamera : null,
                        spieler: roh.spieler,
                        amMessort,
                        zustand,
                        ortGestellt: BAND.ortGestellt(ort, zustand, aktSicht),
                        geraet,
                        sicht,
                        version: await page.evaluate(() => r.constructor.VERSION),
                        ratscheDatei: bandSpec.ratscheDatei,
                        boot: bootZeile(),
                        messung: Object.assign({ proben: proben.length }, messung),
                        fluss: fl,
                        gpu,
                        stempel: stempelBand,
                        puffer: roh.puffer,
                        unbenannt: zensus.unbenannt,
                        frameMs: proben.map((z) => z.frameMs),
                        programme: proben.length ? proben[proben.length - 1].programme : null,
                        // je Probe die Summe je Pass: die Streuung, aus der die Toleranz der Ratsche kommt
                        proben: proben.map((z) => z.passe),
                    });
                    const datei = zeitAblage(b.datei, "band", "json");
                    ordnerFuer(datei);
                    // Das ROHE der Messung reist mit: `werkbank ratsche` urteilt eine Serie neu (gegen den Haushalt von
                    // heute) und nimmt ihre Hülle — nie einen einzelnen Lauf.
                    Object.assign(u, {
                        echt: ECHT,
                        roh: { zensus: zensus.klassen, vram: roh.vram, texturen: roh.texturen },
                    });
                    jsonSchreiben(datei, u);
                    const sb = stempelBand;
                    return send({
                        urteil: u.urteil,
                        linse: u.linse,
                        stempel: sb,
                        tabelle:
                            BAND.bandTabelle(u) +
                            (sb
                                ? `\nSTEMPEL-POOL ${sb.urteil}: ${sb.seitBoot} verweigerte Abfragen seit Boot (Einschwingen ` +
                                  `${sb.einschwingen} · Proben ${sb.proben} · Bank ${sb.bank}), Warnung ${sb.warnung}, Spitze ` +
                                  `${sb.spitze}${sb.pool ? "/" + sb.pool.max : ""}` +
                                  (sb.taeter && Object.keys(sb.taeter).length
                                      ? " — Täter: " +
                                        Object.entries(sb.taeter)
                                            .sort((x, y) => y[1] - x[1])
                                            .slice(0, 4)
                                            .map(([k, n]) => `${k} ${n}`)
                                            .join(" · ")
                                      : "")
                                : "\nSTEMPEL-POOL: kein Pool (kein timestamp-query)"),
                        datei,
                    });
                }
                // DER ZIEL-ZENSUS (scripts/lib/ziel-zensus.cjs `zensusDer`, EIN Leser mit gate:ziel-zensus): n Frames der Bank-Runde,
                // jede Textur mit Erzeuger, Schreibern und Lesern je Pass, der Inhalt der Farb-Texturen zurück → das Urteil über die
                // Täter-Klassen. Den Schmuggel (je Klasse ein Täter, beim Namen rot, danach restlos fort) trägt die EINE Wand
                // gate:ziel-zensus — bis 31.10. stand hier sein Zwilling mit 5 der 6 Täter, den kein Befehl rief.
                if (req.url === "/ziele") {
                    const { z, lesen, u } = await ZZ.zensusDer(page, Number(b.n) || 12);
                    if (!z || z.fehler) return send({ fehler: z?.fehler || "keine Antwort", rot: u.rot });
                    const datei = zeitAblage(b.json, "ziele", "json");
                    jsonAb(datei, { zensus: z, lesen, urteil: u });
                    return send({ ok: u.rot.length === 0, tabelle: ZZ.zielTabelle(u, z), rot: u.rot, datei });
                }
                // DIE GPU-ZERLEGUNG (scripts/lib/zerlege-linse.cjs): Inventur (ein Zähl-Frame + Pass-Baum + Frame-Anatomie) →
                // Schalter aus dem echten Weg → ABBA je Schalter mit der Bank-Runde → Beleg je Schalter → Tabelle.
                if (req.url === "/zerlegen") {
                    const n = Number(b.n) || 12;
                    const runden = Math.max(4, Number(b.runden) || 4);
                    const kette = ZL.KETTE.map((x) => x.uniform);
                    let last = null;
                    // der Pool beginnt leer: die Aufnahmen einer Linse davor ließen ihn voll (Radeon nach `licht --kontakt`: Spitze
                    // 2048/2048, die ersten Bank-Bilder der Zerlegung ohne Abfrage, STEMPEL-POOL ROT 30)
                    await page.evaluate(() => st.renderer.resolveTimestampsAsync("render"));
                    const zw0 = await stempel();
                    if (b.selbsttest) {
                        await page.evaluate(() => {
                            window.__zerlegeVorSelbst = __zerlegeZustand();
                        });
                        last = await seite("__zerlegeLast", {
                            an: true,
                            iter: Number(b.last) || 96,
                        });
                        if (!last || last.fehler) return send(Object.assign({ fehler: "Selbsttest-Last" }, last || {}));
                    }
                    try {
                        const inv = await seite("__zerlegeInventur", { n, kette });
                        if (inv.fehler) return send(inv);
                        const { haushalt } = BAND.ladeSpec();
                        const sch = ZL.zerlegeSchalter(inv, haushalt, {
                            nur: b.nur ? String(b.nur).split(",") : null,
                            unbekannteImmer: !!b.selbsttest,
                        });
                        const roh = await seite("__zerlegeMessen", {
                            schalter: sch.schalter,
                            n,
                            runden,
                            bilder: !!b.bilder,
                        });
                        if (roh.fehler) return send(roh);
                        // Die Bilder des Belegs (Ausgabe-Pfad, AN einmal, AUS je Schalter) in den Ordner, nie ins JSON.
                        let ordner = null;
                        if (b.bilder) {
                            ordner = path.resolve(
                                typeof b.bilder === "string"
                                    ? b.bilder
                                    : ablage(`zerlegen-${Date.now()}`)
                            );
                            fs.mkdirSync(ordner, { recursive: true });
                            const schreibe = (name, png) =>
                                pngDatei(path.join(ordner, name), png);
                            if (roh.bildAn) schreibe("00-an.png", roh.bildAn);
                            delete roh.bildAn;
                            roh.schalter.forEach((e, i) => {
                                if (e.beleg?.bild) {
                                    schreibe(
                                        `${String(i + 1).padStart(2, "0")}-${e.id.replace(/[^a-z0-9_-]+/gi, "_")}-aus.png`,
                                        e.beleg.bild
                                    );
                                    delete e.beleg.bild;
                                }
                            });
                        }
                        const a = ZL.zerlegeAuswerten(roh, sch.schalter);
                        let selbst = null;
                        if (last) {
                            await seite("__zerlegeLast", { an: false });
                            last.weg = true;
                            const inv2 = await seite("__zerlegeInventur", { n: 3, kette });
                            const zurueck = await page.evaluate(() =>
                                __zerlegeVergleich(window.__zerlegeVorSelbst, __zerlegeZustand())
                            );
                            const z = a.zeilen.find((x) => x.id === "pass:zerlege-selbsttest");
                            const toleranzMs = +Math.max(1, 0.35 * last.alleinMs).toFixed(2);
                            selbst = {
                                iter: last.iter,
                                ziel: last.ziel,
                                alleinMs: last.alleinMs,
                                alleinWerte: last.alleinWerte,
                                deltaMs: z ? z.deltaMs : null,
                                streuungMs: z ? z.streuungMs : null,
                                // die Stempel-Probe: was der r184-Pass-Stempel von dieser bekannten Last sieht
                                stempelMs: a.stempelJePass ? a.stempelJePass["zerlege-selbsttest"] : null,
                                toleranzMs,
                                gefunden: !!z,
                                plausibel:
                                    !!z &&
                                    Math.abs(z.deltaMs - last.alleinMs) <= toleranzMs &&
                                    z.deltaMs > 2 * z.streuungMs,
                                verschwunden: !inv2.passe.some((p) => p.name === "zerlege-selbsttest"),
                                zurueck,
                            };
                            selbst.urteil =
                                selbst.gefunden && selbst.plausibel && selbst.verschwunden && !zurueck.length
                                    ? "GRUEN"
                                    : "ROT";
                        }
                        // Die Stempel der Zerlegung gelten nur ohne verweigerte Abfrage in ihrer Dauer (`__stempelWache`).
                        const zw1 = await stempel();
                        const stempelZ =
                            zw0 && zw1
                                ? {
                                      imZerlegen: zw1.ueberlauf - (zw0.ueberlauf || 0),
                                      seitBoot: zw1.ueberlauf,
                                      warnung: zw1.warnung,
                                      spitze: zw1.spitze,
                                      pool: zw1.pool,
                                  }
                                : null;
                        const datei = zeitAblage(b.json, "zerlegen", "json");
                        jsonAb(datei, {
                            echt: ECHT,
                            boot: bootZeile(),
                            inventur: inv,
                            schalter: sch,
                            auswertung: a,
                            roh,
                            selbsttest: selbst,
                            stempel: stempelZ,
                        });
                        let tabelle = ZL.zerlegeTabelle(a, inv, sch);
                        if (selbst)
                            tabelle +=
                                `\n\nSELBSTTEST ${selbst.urteil}: eingeschmuggelter Vollbild-Pass (${selbst.iter} Runden sin/cos, ` +
                                `${selbst.ziel.join("×")}) allein ${selbst.alleinMs} ms, als Posten pass:zerlege-selbsttest ` +
                                `${selbst.gefunden ? selbst.deltaMs + " ± " + selbst.streuungMs + " ms" : "NICHT GEFUNDEN"} ` +
                                `(Toleranz ± ${selbst.toleranzMs} ms: ${selbst.plausibel ? "plausibel" : "NICHT plausibel"}); ` +
                                `ohne ihn: Posten ${selbst.verschwunden ? "verschwunden" : "NOCH DA"}, Zustand ` +
                                `${selbst.zurueck.length ? "NICHT zurück (" + selbst.zurueck.join(" · ") + ")" : "zurück"}` +
                                `\nSTEMPEL-PROBE: der r184-Pass-Stempel derselben Last zeigt ${selbst.stempelMs} ms ` +
                                `(${selbst.stempelMs != null && selbst.alleinMs ? Math.round((100 * selbst.stempelMs) / selbst.alleinMs) : "–"} % ` +
                                "ihrer Kosten allein) — so viel Fragment-Arbeit sehen die Stempel dieses Geräts";
                        if (stempelZ)
                            tabelle +=
                                `\nSTEMPEL-POOL ${stempelZ.imZerlegen === 0 ? "GRUEN" : "ROT"}: ${stempelZ.imZerlegen} verweigerte ` +
                                `Abfragen in der Zerlegung (seit Boot ${stempelZ.seitBoot}, Warnung ${stempelZ.warnung}), Spitze ` +
                                `${stempelZ.spitze}${stempelZ.pool ? "/" + stempelZ.pool.max : ""}`;
                        const ok =
                            !a.zurueck.length &&
                            !a.fenster.some((e) => !e.geschluckt) &&
                            a.zeilen.every((z) => z.geschaltet !== false) &&
                            (!selbst || selbst.urteil === "GRUEN") &&
                            (!stempelZ || stempelZ.imZerlegen === 0);
                        return send({
                            tabelle,
                            ok,
                            datei,
                            ordner,
                            selbsttest: selbst,
                            stempel: stempelZ,
                        });
                    } finally {
                        if (last && !last.weg) await seite("__zerlegeLast", { an: false });
                    }
                }
                // DIE EINE SPUR (CDP-Trace) um den Lauf (`ZL.lauf`, scripts/lib/zerlege-linse.cjs), nur im Mess-Fenster: die Belegung liest den Faden (`BELEGUNG_SPUR`,
                // `belegungAuswerten`), Profil und Hänger-Linse lesen Stichproben aus derselben Spur (`HL.spurProfil`) — nie ein
                // zweites Instrument; ein langer Hänger-Lauf nimmt nur Marken, Stichproben und die Aufträge des GPU-Prozesses
                // (`gpu`: eine Leine ohne Auftrag der Seite heißt nach ihm) — der Faden voll sprengt den Puffer.
                const laufMitSpur = async (k, kategorien) => {
                    const cdp = await page.target().createCDPSession(), ev = [];
                    cdp.on("Tracing.dataCollected", (e) => e.value.forEach((x) => ev.push(x)));
                    let an = false, o;
                    spur.an = () => cdp.send("Tracing.start", { traceConfig: { includedCategories: kategorien } }).then(() => (an = true));
                    try {
                        o = await page.evaluate(ZL.lauf, Object.assign({ regler: b.regler || "voll", tiere: b.tiere || "halten", wetter: b.wetter, spur: true }, k));
                    } finally {
                        spur.an = null;
                        const komplett = an && new Promise((r) => cdp.once("Tracing.tracingComplete", r));
                        if (an) await cdp.send("Tracing.end").then(() => komplett);
                        await cdp.detach();
                    }
                    return { o, ev };
                };
                // DER BODEN DES GERÄTS (w27-belegung-boden, `ZL.bodenAuswerten`): vor dem Lauf die LEERE WebGPU-Leinwand in einer zweiten
                // Seite DESSELBEN Browsers (dieselben Schalter, derselbe Ursprung), so groß wie die Leinwand des Spiels, mit derselben Spur
                // — 2 s Anlauf, `sek` s gemessen. Scheitert sie, trägt der Boden den Grund beim Namen, und die Belegung steht UNGEMESSEN.
                const bodenMessen = async (sek = 6) => {
                    let p = null;
                    try {
                        const masse = await page.evaluate(() => ["width", "height"].map((k) => document.getElementById("world-canvas")[k]));
                        p = await browser.newPage();
                        if (page.viewport()) await p.setViewport(page.viewport());
                        await p.goto(`${ECHT ? ECHT_SEITE : `http://127.0.0.1:${SEITEN_PORT}`}/cores.manifest.json`);
                        await p.bringToFront();
                        await p.evaluate(ZL.bodenLeinwand, masse);
                        await sleep(2000);
                        const cdp = await p.target().createCDPSession(), ev = [];
                        cdp.on("Tracing.dataCollected", (e) => ev.push(...e.value));
                        await cdp.send("Tracing.start", { traceConfig: { includedCategories: ZL.BELEGUNG_SPUR } });
                        await sleep(sek * 1000);
                        const komplett = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
                        await cdp.send("Tracing.end").then(() => komplett);
                        return Object.assign(ZL.bodenAuswerten(ev), { leinwand: masse, sek });
                    } catch (e) {
                        return { quelle: "leere WebGPU-Leinwand", fehler: fehlerText(e).split("\n")[0] };
                    } finally {
                        if (p) await p.close().catch(() => {});
                        await page.bringToFront();
                    }
                };
                const PROBEN = ["blink.user_timing", "disabled-by-default-v8.cpu_profiler", "gpu"];
                if (req.url === "/lauf") {
                    const boden = await bodenMessen();
                    const { o, ev } = await laufMitSpur(
                        { sek: Number(b.sek) || 20, ein: b.ein != null ? Number(b.ein) : 30, ruhe: Number(b.ruhe) || 0, regler: b.regler || "frei", wandern: b.wandern, luecke: Number(b.luecke) || 0 },
                        ZL.BELEGUNG_SPUR
                    );
                    o.belegung = ZL.belegungAuswerten(ev, { boden });
                    o.stempel.warnung = stempelWarnung.n;
                    if (o.wetterHalt) o.wetterHalt = wetterUrteil(o.wetterHalt);
                    return send(Object.assign(o, { fehler: fehler.slice(-5) }));
                }
                // DIE HÄNGER-LINSE (scripts/lib/haenger-linse.cjs): der echte Lauf (`ZL.lauf`, `k.haenger`) mit den Stichproben der
                // Spur (1 ms), je Frame über der Schwelle die Ursache beim Namen (TAKT · NEBEN · GC · GPU und die Engstelle);
                // `spitze` urteilt die Takt-Spitze (`takt`), `wandern: bahn` geht die Bahn der OMEN-Zellen „geht".
                if (req.url === "/haenger") {
                    const { o: l, ev } = await laufMitSpur({
                        sek: Number(b.sek) || 120,
                        ein: b.ein != null ? Number(b.ein) : 10,
                        tiere: b.tiere || "frei",
                        wandern: b.wandern || "aus",
                        probe: !!b.probe,
                        haenger: true,
                    }, PROBEN);
                    const roh = Object.assign(l.haenger, { bahnM: l.bahnM, wandern: b.wandern, wetterHalt: wetterUrteil(l.wetterHalt) });
                    const sp = HL.spurProfil(ev);
                    const a = HL.linseWerten(roh, sp, b);
                    const datei = zeitAblage(b.json, b.spitze ? "takt" : "haenger", "json");
                    jsonAb(datei, Object.assign({ echt: ECHT, boot: bootZeile() }, a));
                    // Das ROHE (Takte + Stichproben der Spur) daneben: `haenger --auswerten <roh>` urteilt es neu, ohne Welt
                    fs.writeFileSync(datei.replace(/\.json$/, "") + ".roh.json", JSON.stringify({ roh, spur: sp }));
                    const { tabelle, befunde, cpuMs, taeter } = a;
                    return send({ tabelle, befunde, cpuMs, taeter, wetterHalt: roh.wetterHalt, datei });
                }
                if (req.url === "/licht") {
                    // die Uhr der Zelle (`licht --uhr u`, die Zellen am Spawn mit `b.uhr`): die Bühne steht zu ihr, ohne Uhr Mittag
                    const o = await seite("__lichtBilanz", { uhr: b.uhr });
                    // DIE MESSUNG IN DIE SOLL-TAFEL (`licht --ist <id>`, als Block der Zellen am Spawn mit `b.messung`): E an der waagrechten
                    // Karte, alle Lichter und nur die Umgebung (der Himmel), unter der Uhr der Bühne (K5 liest das Soll ihrer Uhr)
                    const me = {
                        werkzeug: "licht",
                        datum: new Date().toISOString(),
                        stand: { sha: gitStand() },
                        geraet: { adapter: await page.evaluate(() => __abnahmeMessen({}).geraet.adapter) },
                        uhr: o.uhr,
                        E_alle: o.alle?.oben?.E,
                        E_umgebung: o.umgebung?.oben?.E,
                        // die senkrechten Karten im Himmel allein (D3): zum Körper des Richtlichts und von ihm weg (`umgebungAzimut`)
                        E_umgebung_zurSonne: o.umgebung?.zurSonne?.E,
                        E_umgebung_vonSonne: o.umgebung?.vonSonne?.E,
                        // je Licht-Art die waagrechte Karte mit der Umgebung (die Variante trägt sie, `scene.environmentNode`): der Täter
                        // der Nacht beim Namen — der Mond (Ambient und Hemi fielen in licht-eine-skala)
                        E_richt: o.DirectionalLight?.oben?.E,
                        // die Farbe an der waagrechten Karte (linear): das Richtlicht mit der Umgebung und die Umgebung allein (`mondTon`)
                        L_richt: o.DirectionalLight?.oben?.L,
                        L_umgebung: o.umgebung?.oben?.L,
                        // die Sonne (nachts unter dem Horizont: dann trägt der Mond das Richtlicht)
                        sonnenRichtung: o.sonnenRichtung,
                    };
                    if (b.ist) o.ist = sollIstSchreiben(b.ist, me);
                    if (b.messung) o.messung = me;
                    return send(o);
                }
                if (req.url === "/reload") {
                    await lade();
                    await loopAus();
                    return send({ neu: true });
                }
                // DIE TÜR ÜBERGIBT SICH (`start --uebergabe`, werk 7): ein Akt der Tür — was vor ihm in der Reihe stand, fuhr zu Ende; was
                // hinter ihm wartet, fällt LAUT mit der Nummer des neuen Prozesses (nie still). Die alte Tür gibt ihren Stand ab (der Kopf der
                // Welt, was sie trägt, die Tausche seit dem Laden, das Gedächtnis je Autor, die Heilungen, die Ladungen), schließt Tür und
                // Seiten-Server, nimmt die Hörer ihres Endes ab, löst den Browser und endet 0 — der neue lauscht im selben Augenblick
                if (req.url === "/uebergabe") {
                    heil.ende = true; // die Heilung gehört jetzt dem neuen Prozess
                    const ab = tuer.reihe.splice(0);
                    for (const a of ab) {
                        a.laut(`DIE TÜR ÜBERGIBT SICH an den Prozess ${b.pid} (Akt ${akt.nr}) — dein Akt ${a.nr} lief nicht; ruf erneut, die neue Tür antwortet am selben Port`); // prettier-ignore
                        a.los(false);
                    }
                    const stand = { pid: process.pid, welt: { kopf: welt.kopf, ladeKopf: welt.ladeKopf, lebt: !!welt.lebt, geteilt: !!welt.geteilt }, weltTraegt: [...weltTraegt], tauschSeitLaden, tuer: { nr: tuer.nr, je: [...tuer.je], schritte: [...tuer.schritte], dauern: tuer.dauern }, heilN: heil.n, ladungen: boot.ladungen, serieNeu: boot.serieNeu, abgewiesen: ab.map((a) => a.nr) }; // prettier-ignore
                    res.on("finish", () => {
                        seiten.close();
                        steuer.close();
                        steuer.closeAllConnections();
                        tod(`ÜBERGABE an den Prozess ${b.pid}: Tür und Seiten-Server zu, der Browser lebt bei ihm weiter`);
                        browserAbgeben(browser).finally(() => process.exit(0));
                    });
                    return send({ uebergabe: stand });
                }
                if (req.url === "/stop") {
                    heil.ende = true; // ein gewollter Tod heilt nie
                    send({ stop: true });
                    // Ports SOFORT frei geben (sonst fände ein Neustart :4489 noch belegt).
                    seiten.close();
                    steuer.close();
                    // Eine tote Seite lässt close() werfen — der catch unten sendete dann ein zweites Mal
                    // (ERR_HTTP_HEADERS_SENT) und riss den Prozess ohne Chrome-Abbau herunter.
                    // das Scratch-Profil stirbt mit dem Browser (welt-boot `startePuppeteer`), ein benanntes (`--serie`) bleibt
                    await browser.close().catch((e) => tod("close: " + (fehlerText(e))));
                    process.exit(0);
                }
                send({ fehler: "unbekannter Weg " + req.url });
            } catch (e) {
                // der Fehler mit seinen ersten Rahmen (der Täter beim Namen, nicht nur die Meldung)
                send({
                    fehler: fehlerText(e).split("\n")[0],
                    stapel: String(e?.stack || "")
                        .split("\n")
                        .slice(1, 5)
                        .map((s) => s.trim()),
                });
            } finally {
                lauf.fertig = true;
                lauf.endet();
                if (totArbeit.delete(lauf) && lauf.tot) console.log(`[abbruch] ${lauf.weg}${lauf.name ? " " + lauf.name : ""}: endete ${((Date.now() - lauf.tot) / 1000).toFixed(1)} s nach dem Tod des Rufers`);
                // DER AKT ENDET: die Seite trägt seinen Namen nicht weiter, der Nächste der Reihe tritt ein
                if (akt) {
                    if (akt.art === "aendert") puls.aktEnde = Date.now(); // danach lädt die Seite: ihr Stau ist kein Tod (`bildUrteil`)
                    if (!akt.verwaist)
                        await page
                            .evaluate(() => {
                                window.__werkAkt = null;
                            try {
                                sessionStorage.removeItem("werkAkt");
                            } catch {}
                        })
                        .catch(() => {});
                    // DIE WELT LEBT ZWISCHEN DEN AKTEN (`welt.lebt`, die Folge sagt es): die Bühne des Akts geht (`__buehneAus`: der Tag
                    // geht, das Jahr läuft, das Wetter zieht) und der Loop läuft — bis hier stand die Meister-Welt nach dem ersten Bild
                    // für immer auf Mittag (4.12. 14:42: Uhr 0,5 über 37 s, Tag-Länge 1e12, Saison fest, Halt −1e9)
                    // — auch nach dem Umzug (`umstellen`, `reload`; koordinator 4.12.: nach `umstellen --ort` stand die Welt der Folge auf
                    // „Zeit 12:00“, die Uhr floss nicht): wer die Welt umzieht, gibt sie lebend zurück
                    if (welt.lebt && !akt.verwaist)
                        await page.evaluate(() => (window.__buehneAus && __buehneAus(), __loop(true))).catch(() => {});
                    // DER SPEICHER LIEST NACH DER TÜR (fluss 24; Meister 5.12.: „Akt 449 endet nach 8,5 s“ — die Heap-Lesung je Isolat
                    // und ihr Aufräumen hielten die Tür bis 5 s nach dem Ende der Arbeit): der Nächste tritt ein, dann steht die Zeile
                    const dauer = ((Date.now() - akt.seit) / 1000).toFixed(1);
                    tuerAus(akt);
                    const sz = await speicherZeile(akt);
                    console.log(`[tür] Akt ${akt.nr} endet nach ${dauer} s${lauf.tot ? " (der Rufer ging mitten im Akt)" : ""}${sz}`); // prettier-ignore
                }
            }
        });
    });
    // DIE ÜBERGABE (werk 7): erst jetzt, da alles bereit steht, gibt die alte Tür ab — die Lücke ist ihr Schließen bis zu diesem Lauschen
    // (EADDRINUSE heißt: sie schließt noch, der Versuch kommt nach 5 ms wieder, höchstens 5 s)
    const lauscheBis = (srv, port) =>
        new Promise((ja, nein) => {
            const t0 = Date.now();
            const versuch = () => {
                srv.once("error", (e) => (e.code === "EADDRINUSE" && Date.now() - t0 < 5000 ? setTimeout(versuch, 5) : nein(e)));
                srv.listen(port, "127.0.0.1", () => (srv.removeAllListeners("error"), ja()));
            };
            versuch();
        });
    if (UEBERGABE) {
        const u = await werkbankRuf(PORT, "/uebergabe", { pid: process.pid });
        const tAb = Date.now();
        if (!u.uebergabe) throw new Error(`start --uebergabe: die alte Tür gab nicht ab — ${String(u.fehler || JSON.stringify(u)).slice(0, 300)}`); // prettier-ignore
        if (!ECHT) await lauscheBis(seiten, SEITEN_PORT);
        await lauscheBis(steuer, PORT);
        const lueckeMs = Date.now() - tAb;
        const A = u.uebergabe;
        Object.assign(welt, A.welt);
        for (const [k, v] of A.weltTraegt) weltTraegt.set(k, v);
        tauschSeitLaden.splice(0, tauschSeitLaden.length, ...A.tauschSeitLaden);
        tuer.nr = Math.max(tuer.nr, A.tuer.nr);
        for (const [k, v] of A.tuer.je) tuer.je.set(k, v);
        for (const [k, v] of A.tuer.schritte || []) tuer.schritte.set(k, v);
        Object.assign(tuer.dauern, A.tuer.dauern || {});
        heil.n = A.heilN;
        [boot.ladungen, boot.serieNeu] = [A.ladungen, A.serieNeu];
        // der Akt der Übergabe endet in der Seite (die alte Tür ging vor seinem Ende), die lebende Welt läuft weiter
        await page.evaluate((l) => { window.__werkAkt = null; try { sessionStorage.removeItem("werkAkt"); } catch {} if (l && window.__loop) (window.__buehneAus && __buehneAus(), __loop(true)); }, !!welt.lebt).catch(() => {}); // prettier-ignore
        console.log(`WERKBANK ÜBERNAHM die Tür :${PORT} vom Prozess ${A.pid} — Lücke ${lueckeMs} ms, Seiten-Ladungen ${boot.ladungen} (unverändert), abgewiesen ${A.abgewiesen.length ? A.abgewiesen.join(", ") : "keiner"}`); // prettier-ignore
    } else await new Promise((r) => steuer.listen(PORT, "127.0.0.1", r));
    console.log(`WERKBANK bereit: Steuer 127.0.0.1:${PORT} · Seite :${SEITEN_PORT}`);
}

// DER ABDRUCK DER WELT (`abdruck`, scripts/lib/abdruck.cjs): schreiben (`--datei`), vergleichen (`--gegen <datei|sha>`, je Domäne
// beim Namen), die Linse „A gegen A = 0 anders" (`--a-gegen-a`, Exit 1 beim Namen) und ihr Selbsttest (`--selbsttest`, ohne Welt)
async function abdruckBefehl() {
    const AB = require("./lib/abdruck.cjs");
    if (SELBST)
        return selbsttestEnde(
            await AB.abdruckSelbsttest(),
            "dieselbe Welt mit anderen Erzeugungs-ids und anderer Folge ist 0 anders, ebenso ein Einschwingen, das 800 Takte länger baut, und ein Bau, der später ankommt; die Erzeugungs-ID im Schlüssel, die Wanduhr im Pool, der Zeit-Takt im Einschwingen und das Leben neben dem Bau fallen ROT beim Namen ihres Dings"
        );
    const kopf = () => require("child_process").execSync("git rev-parse HEAD", { cwd: root }).toString().trim();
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
// WAS DIE WELT NICHT LÄDT: Werkzeug, Soll, Blätter — eine Landung nur dort berührt die offene Welt nicht
const FOLGE_OHNE_WELT = /^(scripts|spec|docs|spike|cloud-post|node_modules|\.github|\.claude)\/|\.md$|^package(-lock)?\.json$|^\.[^/]+$/;
// DIE BILDZEIT WANDERT MIT DER MITLAST (2.12., Radeon, vier Landungen: 45,4 → 45,5 · 31,7 → 37,5 · 27,5 → 43,8 · 33,8 → 47,3 ms —
// das „vor“ der nächsten lag jedes Mal unter dem „nach“ der vorigen; daneben liefen zwei Macher und der Puls): ihr Sprung allein
// nannte viermal ROT und keinen Täter. Was die Mitlast NICHT bewegt, ist die Arbeit, die das Bild verlangt — Zeichen-Aufrufe und
// Dreiecke je Bild (der Zähler des Renderers, gemittelt über dieselben 45 Takte; an der stehenden Welt 24 Takte lang ± 2 %).
// ROT ist darum der Sprung der ARBEIT (`arbeit`); die Bildzeit urteilt nur noch MIT ihr oder über dem Doppelten (`allein`),
// darunter steht sie als Zahl in der Zeile der Folge, beim Namen als Mitlast.
const FOLGE_BILDZEIT = Object.freeze({ faktor: 1.25, ms: 3, allein: 2, arbeit: 1.1 }); // +25 % UND +3 ms (ein Takt Rauschen ist kein Sprung)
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
function folgeUrteil(vor, nach, taeter = [], kann = null) {
    const B = FOLGE_BILDZEIT;
    const rot = [];
    const offen = [];
    const tat = `Bildzeit ${vor.ms} → ${nach.ms} ms · ${vor.dc} → ${nach.dc} Zeichen-Aufrufe, ${vor.dreiecke} → ${nach.dreiecke} Dreiecke`;
    const wander = blickWandert(vor.blick, nach.blick);
    if (wander) return { rot, offen, tat: `${tat} · kein Urteil an Zeit und Arbeit: ${wander}` };
    const arbeit = nach.dc > vor.dc * B.arbeit || nach.dreiecke > vor.dreiecke * B.arbeit;
    const wer = !arbeit ? [] : klassenSprung(vor.klassen, nach.klassen);
    const eigen = kann ? wer.filter((x) => kann(x.klasse)) : wer;
    const fremd = !!kann && wer.length > 0 && !eigen.length; // keine Gruppe, die stieg, steht in einer Zeile des Kopfs
    const nenn = (l) => l.map((x) => `${x.klasse}${x.neu ? " (neu)" : ""} +${x.dTris} Dreiecke${x.dObj ? ` ${x.dObj > 0 ? "+" : ""}${x.dObj} Objekte` : ""}`).join(", "); // prettier-ignore
    const gruppen = !wer.length ? (vor.klassen && nach.klassen ? " · keine Gruppe stieg im Blick" : " · die Gruppen fehlen (die Welt gab keine)") : ` · gestiegen im Blick: ${nenn([...eigen, ...wer.filter((x) => !eigen.includes(x))])}`; // prettier-ignore
    const koepfe = !taeter.length ? "" : ` · Täter-Kopf ${taeter[0]}${taeter.length > 1 ? ` (+${taeter.length - 1} weitere an der Seite: ${taeter.slice(1, 3).map((t) => t.split(" ")[0]).join(", ")})` : ""}`; // prettier-ignore
    const sprung = `die Arbeit am Schirm springt: ${vor.dc} → ${nach.dc} Zeichen-Aufrufe, ${vor.dreiecke} → ${nach.dreiecke} Dreiecke je Bild`;
    if (arbeit && fremd) offen.push(`${sprung} — die Welt ist seit dem Kopf anders, keine Zeile des Kopfs nennt die Gruppe: ${nenn(wer)} (ohne Täter)`); // prettier-ignore
    else if (arbeit) rot.push(`${sprung}${gruppen}${koepfe}`);
    const zeit = nach.ms > vor.ms * B.faktor && nach.ms - vor.ms > B.ms;
    const zeitRot = zeit && (arbeit ? !fremd : nach.ms > vor.ms * B.allein);
    if (zeitRot) rot.push(`die Bildzeit springt: ${vor.ms} → ${nach.ms} ms`);
    else if (zeit && arbeit && fremd) offen.push(`die Bildzeit springt mit der Arbeit, die der Kopf nicht trägt: ${vor.ms} → ${nach.ms} ms`);
    const mitlast = zeit && !arbeit && !zeitRot ? " (bei gleicher Arbeit am Schirm: die Mitlast des Geräts, kein Befund)" : "";
    return { rot, offen, tat: `Bildzeit ${vor.ms} → ${nach.ms} ms${mitlast} · ${vor.dc} → ${nach.dc} Zeichen-Aufrufe, ${vor.dreiecke} → ${nach.dreiecke} Dreiecke` }; // prettier-ignore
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
const kopfKann = (diff) => (klasse) => {
    const n = klasseName(klasse);
    if (!n) return false;
    return new RegExp(`(^|[^\\w-])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\w-]|$)`, "m").test(diff);
};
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
    return null;
}
// je Grund EINE Zeile (rein): die Zahl der Meldungen und die erste
const bruchFremdZeilen = (l) => { const je = new Map(); for (const [g, z] of l) (je.get(g) || je.set(g, []).get(g)).push(z); return [...je].map(([g, zs]) => `der Betrieb (${g}), nicht der Kopf: ${zs.length} Meldung${zs.length > 1 ? "en" : ""} — ${zs[0].replace(/^Bruch-Buch: /, "").slice(0, 160)}`); }; // prettier-ignore
// die Sprossen, die reißen (rein): je Sprosse EINE Zeile mit der Zahl ihrer Orte — OFFEN, nie ROT
function stimmeOffen(nach) {
    const je = new Map();
    for (const b of nach.bruch) {
        const m = SPROSSE_BRUCH.exec(b);
        if (!m) continue;
        const o = /· am Ort (\S+)/.exec(b);
        const e = je.get(m[1]) || je.set(m[1], { wort: b.slice(m[0].length).replace(/ · am Ort .*$/, "").replace(/ \[Akt .*$/, ""), orte: new Set() }).get(m[1]); // prettier-ignore
        if (o) e.orte.add(o[1]);
    }
    return [...je].map(([id, e]) => `Sprosse ${id} reißt${e.orte.size ? ` an ${e.orte.size} Ort${e.orte.size > 1 ? "en" : ""}` : ""}: ${e.wort.slice(0, 140)}`); // prettier-ignore
}
// die Stimme der offenen Welt JETZT, ohne Takt (der Tausch geht seine Takte selbst): das Bruch-Buch und der Wurf
// und je Sprosse ihr Urteil (`_sprossenStand`: die Wörter, die reißen; leer heißt GRÜN) — der Reflex nennt, welche Leiter am Tausch kippte
const weltStimme = async () => (await nebenRuf(`return { ...${BRUCH_STAND_JS}, wurf: window.__werkWurf || null, sprossen: [...(r._sprossenStand || new Map())].map(([id, s]) => [id, s.schweigt ? 'STILL: ' + s.schweigt : s.rot.join(', ')]) };`)).ergebnis; // prettier-ignore
// der Tausch des Machers unter der Stimme der Welt: `tat` tauscht oder lädt; ein neuer Bruch steht ROT in der Konsole UND als
// Streifen über dem Spiel (`_kernBanner`), der Ausgang ist 1 — eine Kette `tausch && bild` hält am Bruch
async function unterStimme(was, tat, reflex = null) {
    const vor = await weltStimme();
    const o = await tat();
    if (o && (o.fehler || (o.alt && o.alt.length))) {
        if (reflex) await reflexEnde(was, reflex, vor, null);
        return o;
    }
    const nach = await weltStimme();
    // DER SCHADEN DES AUTORS (fluss 1): zwischen vorher und nachher stehen auch die Akte der anderen, die an der Tür vor ihm dran waren
    // (4.12.: sechs Brüche aus „Akt 1155 · auge · eval“ standen als Bruch eines Tauschs von fluss) — ein Bruch, der einen fremden Akt
    // trägt, steht beim Namen dieses Akts, ROT ist nur der eigene (ohne Akt oder im Akt des Autors)
    const ich = opt("--autor", process.env.WERKBANK_AUTOR || "");
    const fremdAkt = (z) => ((m) => m && m[1] !== ich)(/\[Akt \d+ · ([^·\]]+?) · [^\]]*\]\s*$/.exec(z));
    const alle = stimmeNeu(vor, nach);
    const rot = alle.filter((z) => !fremdAkt(z));
    for (const z of alle.filter(fremdAkt)) console.log("  fremd (nicht dein Akt): " + z.split("\n")[0].slice(0, 240));
    await nebenRuf(`r._kernBanner("tausch-banner", ${JSON.stringify(rot.length ? `${was} ROT · ${rot[0].slice(0, 160)}` : null)}); return true;`);
    if (reflex) await reflexEnde(was, reflex, vor, nach);
    if (rot.length) {
        console.log(JSON.stringify(o, null, 1));
        for (const x of rot) console.log("  ROT: " + x);
        console.log(`${was}: die Welt meldet ${rot.length} neuen Bruch — sie steht, aber sie ist nicht heil`);
        process.exit(1);
    }
    return o;
}
// DER NERV (welt-nerv 1; Wort des Schöpfers 2.12.: „nervenströme, die schmerzen erzeugen, der riss der haut, des gliedes
// erkennbar“): Format, Lint, Namen, Verträge sind Glieder EINER Kette (package.json `nerv:glieder`). Jeder heiße Tausch und jedes Neuladen gibt
// den IMPULS: `nervImpuls` startet `werkbank.cjs nerv` losgelöst — der Macher wartet nie. Der Nerv feuert über den Glieder-Läufer
// (`glieder-lauf.cjs --nerv`) nur die Glieder, deren gelerntes Empfangsfeld eine bewegte Datei berührt, und jede offene Wunde;
// jedes Rot spricht in der OFFENEN WELT: als Zeile `NERV <glied>: <seine rote Zeile>` im Bruch-Buch (`_bruchMelden`, der EINE
// Melder) und als Streifen über dem Spiel, bis das Glied wieder grün feuert.
const nervGlied = (cmd) => {
    const [kopf, zweit] = cmd.replace(/^node (scripts\/)?/, "").replace(/^npm run /, "").split(" ");
    return kopf.replace(/\.(cjs|js|mjs)$/, "") + (zweit && zweit.startsWith("--") ? " " + zweit : "");
};
// die Schmerz-Zeilen eines Nerv-Urteils (rein): je rotem Glied EINE, mit dem Namen des Glieds und seinem letzten roten Wort
// DAS GLIED, DAS AN DER GRENZE FIEL, IST EINE WUNDE (fluss 23; diag-wetter-wache --quelle erreichte die 50 s nie, und die Wunde kam nie
// beim Macher an — der Läufer schrieb `ende`, die Zeilen lasen nur `rot`): EINE Zeile für alle Grenz-Glieder, die ersten vier beim Namen
// (am Meister fielen 41 auf einmal — je Glied eine Zeile war eine Flut; `node --check x.js` heißt x.js, nicht --check)
const grenzName = (c) => (/^node -(-check|c) /.test(c) ? c.split(" ").pop() : nervGlied(c));
const nervZeilen = (u) => {
    const g = u.grenze || [];
    const zahl = g.length > 1 ? `en ${g.length} Glieder` : " 1 Glied";
    const namen = g.slice(0, 4).map(grenzName).join(", ") + (g.length > 4 ? " …" : "");
    return [
        ...u.rot.map((x) => `NERV ${nervGlied(x.cmd)}: ${(x.worte[x.worte.length - 1] || "Ausgang " + x.ausgang).slice(0, 300)}`),
        ...(g.length ? [`NERV an der ${u.ende || "Lebensgrenze"} fiel${zahl} ungeurteilt (${namen}) — sie feuern im nächsten Impuls vorn (sofort: der Griff \`nerv ganz\`)`] : []), // prettier-ignore
    ];
};
// WER DER NERV IST (rein): der Autor des Rufers und sein Baum — der Text für Zeile und Streifen, der Name seines Streifens
const nervWo = (autor, kopf, wip) => {
    const a = String(autor || "ohne Autor");
    return { text: `${a} · Baum ${kopf || "?"}${wip ? "+WIP" : ""}`, id: "nerv-banner-" + a.replace(/[^\w-]/g, "_") };
};
// DER STREIFEN GEHÖRT DEM, DER DIE DATEI BERÜHRTE (Koordinator 4.12. 19:39: drei rote NERV-Streifen über einem Sechstel der
// Meister-Welt — wetter mit diag-studio-vertrag an gelaende-core §9, tag und form mit „die Instanz-Wand feuert nicht“, keiner davon
// ein Buch dessen, der tauschte; dieselbe Klasse wie der Haken, b34d8ff9): die Dateien, die eine rote Zeile nennt (`pfad.js` oder
// `buch:zeile`), als Namen ohne Endung — rein
const nervDateien = (z) => [...new Set([...String(z).matchAll(/\b((?:[\w-]+\/)*[\w.-]+?)(?:\.(?:c?js|mjs|json|md|html)\b|:\d+)/g)].map((m) => m[1].split("/").pop().replace(/\.(c?js|mjs|json|md|html)$/, "")).filter((n) => !/^\d|^https?$/.test(n)))]; // prettier-ignore
// eigen: die Zeile nennt eine Datei, die der Autor berührte (`eigen`: Pfade seines Baums seit der Linie und sein WIP) — rein
const nervEigen = (z, eigen) => { const n = new Set(eigen.map((d) => d.split("/").pop().replace(/\.(c?js|mjs|json|md|html)$/, ""))); return nervDateien(z).some((d) => n.has(d)); }; // prettier-ignore
// der Impuls schreibt sein Log in den Baum (artifacts/glieder-lauf/nerv.log): Ablösung, Grenze und Urteil des Läufers stehen dort
// `buecher` (die Folge nach der Landung): genau die Bücher des gezogenen Kopfs feuern ihre Glieder, Autor „folge“
function nervImpuls(buecher = null) {
    const dir = path.join(root, "artifacts", "glieder-lauf");
    const log = path.join(dir, "nerv.log");
    fs.mkdirSync(dir, { recursive: true });
    try {
        if (fs.statSync(log).size > 1 << 20) fs.renameSync(log, log + ".alt");
    } catch (e) {}
    const fd = fs.openSync(log, "a");
    const env = buecher ? { ...process.env, WERKBANK_AUTOR: "folge" } : process.env;
    require("child_process").spawn(process.execPath, [__filename, "nerv", ...(buecher ? [buecher.join(","), "--folge"] : []), "--port", String(PORT)], { cwd: root, detached: true, stdio: ["ignore", fd, fd], windowsHide: true, env }).unref(); // prettier-ignore
    fs.closeSync(fd);
}
// die Befehlszeile eines Prozesses (Windows: Win32_Process) — die Ablösung beendet nur den Nerv DIESES Baums, nie eine fremde PID,
// die das Schloss nach einem Absturz zufällig wieder trägt
function nervBefehlszeile(pid) {
    const cp = require("child_process");
    if (process.platform !== "win32") return cp.spawnSync("ps", ["-o", "args=", "-p", String(pid)], { encoding: "utf8" }).stdout || "";
    return cp.spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", `(Get-CimInstance Win32_Process -Filter 'ProcessId=${Number(pid)}').CommandLine`], { encoding: "utf8", windowsHide: true }).stdout || "";
}
async function nervSelbsttest() {
    const f = [];
    const z = "NERV diag-wetter-wache --quelle: ❌ ROT — stamm/gelaende-fern.js:12 liest die Wanduhr";
    if (!nervEigen(z, ["stamm/gelaende-fern.js"]) || nervEigen(z, ["stamm/dienst.js"])) f.push("nervEigen: der Streifen gehört dem Buch, das das Glied nennt");
    if (nervWo("fluss24", "1a2b3c4d", false).text !== "fluss24 · Baum 1a2b3c4d") f.push(`nervWo: ${nervWo("fluss24", "1a2b3c4d", false).text}`);
    // die Schranke: die lebende Tür des Geräts (oder 4496) fällt vor dem ersten Byte, die eigene Attrappe antwortet
    let getroffen = 0;
    const lebend = require("http").createServer((q, a) => (getroffen++, a.end("{}")));
    await new Promise((ja) => lebend.listen(0, "127.0.0.1", ja));
    const fiel = await werkbankRuf(lebend.address().port, "/lesen", { code: "return 1" }).then(() => null, (e) => e.message);
    if (!fiel || !/ein Selbsttest ruft nie eine lebende Tür/.test(fiel) || getroffen) f.push(`die lebende Tür hörte den Selbsttest (${getroffen} Rufe, ${fiel})`);
    attrappeAn(lebend.address().port);
    const da = await werkbankRuf(lebend.address().port, "/akt", {}).then(() => "Antwort", (e) => e.message);
    if (da !== "Antwort" || getroffen !== 1) f.push(`die eigene Attrappe antwortet nicht: ${da}`);
    lebend.close();
    if (selbsttestTuer(4496, true, true) !== null || selbsttestTuer(4496, false, false) !== null || !selbsttestTuer(4496, true, false)) f.push("selbsttestTuer: frei in der CI und ohne Selbsttest, sonst fällt der Ruf");
    return f;
}
async function nervBefehl(wort) {
    const dir = path.join(root, "artifacts", "glieder-lauf");
    const schloss = path.join(dir, "nerv.lauf");
    fs.mkdirSync(dir, { recursive: true });
    const uhr = () => new Date().toTimeString().slice(0, 8);
    const offenVon = () => {
        try {
            const o = jsonLesen("artifacts/glieder-lauf/nerv-letzt.json");
            return (o.offen || []).map(nervGlied).join(", ") || "nichts";
        } catch (e) {
            return "kein Urteil";
        }
    };
    // EIN Nerv je Baum, und der JÜNGSTE gilt (Koordinator 4.12. 20:33: ein Nerv lief 30 min mit dem Code von vor dem Fenster-Schnitt,
    // ein zweiter stand 6 min): ein neuer Impuls löst den laufenden ab — dessen Baum endet, was er nicht las, steht im Log und feuert
    // im neuen Läufer vorn (`offen` in nerv-letzt.json)
    let halter = 0;
    try {
        halter = Number(fs.readFileSync(schloss, "utf8"));
        process.kill(halter, 0);
    } catch (e) {
        if (e.code !== "EPERM") halter = 0;
    }
    if (halter && halter !== process.pid) {
        const zeile = nervBefehlszeile(halter).toLowerCase().split("\\").join("/");
        if (zeile.includes(__filename.toLowerCase().split("\\").join("/")) && / nerv\b/.test(zeile)) {
            GL().baumEnde(halter);
            console.log(`${uhr()} nerv ${process.pid}: löst Nerv ${halter} ab — er las nicht mehr: ${offenVon()}`);
        }
    }
    fs.writeFileSync(schloss, String(process.pid));
    const meinSchloss = () => {
        try {
            return Number(fs.readFileSync(schloss, "utf8")) === process.pid;
        } catch (e) {
            return false;
        }
    };
    // DIE LEBENSGRENZE (der Impuls; ein Ruf mit Wort von Hand, `ganz` oder eine Liste, ist kein Reflex): der Läufer endet selbst an
    // seiner Grenze (glieder-lauf NERV_GRENZE_MS); hängt er darüber, endet dieser Nerv samt Läufer und nennt, was nicht gelesen wurde
    let kind = null;
    const grenzeMs = GL().NERV_GRENZE_MS + 7000;
    const grenze = wort
        ? null
        : setTimeout(async () => {
              if (kind) GL().baumEnde(kind.pid);
              console.log(`${uhr()} nerv ${process.pid}: endet an seiner Lebensgrenze ${grenzeMs / 1000} s — nicht mehr gelesen: ${offenVon()}`);
              // was nicht mehr gelesen wurde, steht als Wunde (fluss 23): im Urteil (`grenze`, der Wunden-Kopf liest es) und in der Welt
              try {
                  const v = jsonLesen("artifacts/glieder-lauf/nerv-letzt.json");
                  if (!v.grenze || !v.grenze.length) Object.assign(v, { grenze: v.offen || [], ende: `Lebensgrenze des Nervs ${grenzeMs / 1000} s`, laeuft: 0 }); // prettier-ignore
                  fs.writeFileSync(letzt, JSON.stringify(v, null, 1));
                  u = v;
                  await Promise.race([sprich(true), sleep(3000)]);
              } catch (e) {
                  console.log(`${uhr()} nerv ${process.pid}: die Wunde der Grenze steht nicht — ${(e && e.message) || e}`);
              }
              if (meinSchloss()) fs.rmSync(schloss, { force: true });
              process.exit(2);
          }, grenzeMs);
    const letzt = path.join(dir, "nerv-letzt.json");
    let u;
    // der Schmerz in der offenen Welt, je Glied SOFORT (das Urteil des Läufers wächst in nerv-letzt.json): eine neue rote Zeile
    // geht einmal ins Bruch-Buch, der Streifen nennt das erste rote Glied und wie viele noch feuern; steht keine Werkbank am
    // Port, bleibt das Urteil in der Konsole und in nerv-letzt.json
    const gesagt = new Set();
    // WESSEN NERV (Koordinator 4.12.: „NERV ROT diag-start-rezept“ stand über der Meister-Welt ohne Namen und ohne Zeile — der Nerv
    // feuert im Baum des Rufers von `tausch`/`probe`/`reload`, samt seinem WIP, und malte den EINEN Streifen der Welt; das Grün
    // eines anderen Baums nahm ihn ab): jede Zeile und der Streifen tragen Autor und Baum (Kopf, +WIP), jeder Autor hat SEINEN
    // Streifen (`nerv-banner-<autor>`) — nur sein Grün nimmt ihn ab; die Folge spiegelt jeden Streifen ins Log (`streifenWechsel`)
    const wo = nervWo(process.env.WERKBANK_AUTOR, gitRuf("rev-parse", "--short=8", "HEAD").stdout.trim(), !!gitRuf("status", "--porcelain", "--untracked-files=no").stdout.trim()); // prettier-ignore
    // was der Autor berührte: sein Baum seit der Linie und sein WIP; je fremder Datei ihr Besitzer (das Wort vor dem Doppelpunkt im
    // Betreff ihres letzten Kopfs)
    // gerufen von der Folge (`<bücher> --folge`): die Bücher des gelandeten Kopfs sind das Eigene — ihr Rot steht als Streifen über
    // der Welt, und die Folge spiegelt ihn ins Log (`streifenWechsel`) beim Namen von Kopf und Glied
    const eigen = hat("folge") ? wort.split(",").filter(Boolean) : [...gitRuf("diff", "--name-only", "origin/welt...HEAD").stdout.split("\n"), ...gitRuf("diff", "--name-only", "HEAD").stdout.split("\n")].filter(Boolean); // prettier-ignore
    const besitzer = (z) => [...new Set(nervDateien(z).map((d) => { const f = gitRuf("ls-files", "--", `*${d}.js`, `*${d}.cjs`, `*${d}.json`).stdout.split("\n")[0]; const b = f && gitRuf("log", "-1", "--no-merges", "--format=%s", "--", f).stdout; return (/^([\w-]+):/.exec(b || "") || [])[1]; }).filter(Boolean))].join("/") || "ohne Datei"; // prettier-ignore
    const sprich = async (ende) => {
        const roh = nervZeilen(u);
        const zeilen = roh.map((z) => (nervEigen(z, eigen) ? `${z} [${wo.text}]` : `${z} [Besitzer ${besitzer(z)} · gerufen von ${wo.text}]`));
        const seine = zeilen.filter((z, i) => nervEigen(roh[i], eigen));
        const neu = zeilen.filter((z) => !gesagt.has(z));
        if (!neu.length && !ende) return;
        for (const z of neu) gesagt.add(z), console.log(z);
        const rest = u.laeuft ? ` · noch ${u.laeuft} Glieder feuern` : "";
        // der Streifen trägt nur die Zeilen an Büchern des Autors; jede andere steht im Bruch-Buch (die Folge liest es) beim Besitzer
        const streifen = seine.length ? `NERV ROT · ${wo.text} (${seine.length} ${seine.length === 1 ? "Glied" : "Glieder"}${rest}) · ${seine[0].slice(5, 215)}` : null;
        await nebenRuf(`for (const z of ${JSON.stringify(neu)}) r._bruchMelden(z); r._kernBanner(${JSON.stringify(wo.id)}, ${JSON.stringify(streifen)}); return true;`).catch((e) => console.log(`nerv: keine offene Welt an Port ${PORT} (${String(e.message).slice(0, 80)}) — der Schmerz steht nur hier`));
    };
    try {
        const t0 = Date.now();
        kind = require("child_process").spawn(process.execPath, ["scripts/glieder-lauf.cjs", "nerv:glieder", "--nerv", ...(wort ? [wort] : [])], { cwd: root, stdio: "inherit", windowsHide: true });
        const aus = new Promise((ok) => kind.on("exit", ok));
        for (let fertig = false; !fertig; ) {
            fertig = await Promise.race([aus.then(() => true), sleep(1000).then(() => false)]);
            // erst das Urteil DIESES Laufs (der Läufer schreibt es beim Start neu), nie die Zeilen des vorigen
            if (!fs.existsSync(letzt) || fs.statSync(letzt).mtimeMs < t0) continue;
            u = jsonLesen("artifacts/glieder-lauf/nerv-letzt.json");
            await sprich(fertig);
        }
        if (!u) throw new Error("nerv: der Glieder-Läufer schrieb kein Urteil (artifacts/glieder-lauf/nerv-letzt.json)");
        // der Läufer endete mitten im Feuer: kein grüner Nerv, sondern ein Bruch des Nervs selbst — er steht im Streifen
        if (u.laeuft) {
            const text = `NERV ${wo.text}: der Glieder-Läufer endete mit ${u.laeuft} ausstehenden Gliedern (Ausgang ${kind.exitCode})`;
            await nebenRuf(`r._bruchMelden(${JSON.stringify(text)}); r._kernBanner(${JSON.stringify(wo.id)}, ${JSON.stringify(text)}); return true;`).catch(() => {});
            throw new Error(text);
        }
    } finally {
        if (grenze) clearTimeout(grenze);
        if (meinSchloss()) fs.rmSync(schloss, { force: true });
    }
    if (u.rot.length) process.exit(1);
}
// DAS PORTRÄT (`bild --portraet [bewohner|spieler] [--profil] [--nah m] [--wer <Vorname>]`, werk 5 5.12.): das Gesicht eines Menschen DER
// WELT von vorn (oder im Profil) auf Augenhöhe aus `--nah` m (0,9), im Licht der Welt, mit dem Leib, den die Welt reicht, weil die
// Kamera nah ist. Dreimal scheiterte es an `bild` mit der Pose vor dem Kopf (tag 20, tag 21, der Koordinator: Kamera 0,9 m vor dem
// Spieler → der Markt von oben, „Sicht 0.0 % · Blickziel im Bild frei 8.04 m“): die Blick-Wahl (ausgabe-aufnahme `blickWahl`, 42 Posen)
// verwarf die genannte Pose und stieg je Runde vier Meter, und ein Bewohner trug am Auge des Spielers (9 m) keinen Leib — die Nah-Wahl
// misst vom Auge der Stufen (`_lodAuge`, die gesetzte Kamera), aber nur im Takt (`_tickBewohner`), den der Schuss ohne Wahl nie gibt.
// Darum am Rufer (die Pipeline fließt, die Tür bleibt): (1) ein Akt setzt die Kamera vor den Kopf, lässt die Welt takten, bis die
// Nah-Wahl ihm den Leib gab, und hält die Bewohner (`__halten`, derselbe Halter wie der Schuss); (2) der Schuss an der Pose ohne Wahl;
// (3) der Halt fällt. Band (Porträt-Fotografie, 85 mm: Kopf und Schultern aus 1,2–1,5 m ≈ 16° Blickfeld): aus 0,9 m trägt Kopf und
// Schultern (≈ 0,5 m) ein Blickfeld von 2·atan(0,25/0,9) ≈ 31° — `--fov` 30 ist der Standard des Porträts.
// DAS TIER (`--portraet tier [--wer <Art|Gattung|Name>]`, werk 7 5.12.): dasselbe Porträt am nächsten Tier der Welt (`state.creatures`),
// das Auge auf Augenhöhe vor dem Kopf (`headGroup` + ¼ der Spanne Richtung Schnauze), vorn = Hals → Kopf (der Kopf wendet sich, der
// Leib nicht), Profil = seine linke Seite. Der Abstand ∝ dem Tier statt fest: die Kopf-Schulter-Spanne K (`headGroup` ↔ `legFL`, der
// Fuchs 0,22 m, der Bär 0,51 m) füllt wie am Menschen (Kopf-Gelenk ↔ Schulter ≈ 0,2 m in 0,5 m Bild) 1/2,5 der Bildhöhe:
// nah = 1,25·K / tan(fov/2). Band (Tier-Porträt, Kopf und Schultern formatfüllend, TechRadar/REI: 200–400 mm aus 5–10 m auf 24 mm
// Sensorhöhe ⇒ Bildhöhe 0,3–1,2 m): Fuchs 0,55 m, Bär 1,3 m. Der Halt `tiere` (x/z, derselbe Halter wie der Schuss) steht ab der
// Wahl; die Stufe wählt das Auge der gesetzten Kamera (`_leiberAmAuge`) ohne Takt.
async function portraetSetzen(r, T, o) {
    const st = r.state,
        pm = st.playerMesh;
    const kopfVon = (g) => {
        let h = null;
        g.updateMatrixWorld(true);
        g.traverse((x) => !h && x.name === "head" && (h = x));
        return h;
    };
    let g = pm,
        b = null,
        tier = null,
        name = null,
        wer = "spieler";
    const knochen = (n) => {
        let h = null;
        g.traverse((x) => !h && x.name === n && (h = x));
        return h && h.getWorldPosition(new T.Vector3());
    };
    const hielt = !!window.__gehalten?.has(o.art === "tier" ? "tiere" : "bewohner");
    if (o.art === "tier") {
        const klein = (w) => String(w ?? "").toLowerCase();
        let best = null;
        for (const c of st.creatures || []) {
            const u = c && c.userData;
            if (!u || u.dying || u.hp <= 0 || (o.wer && ![u.soul, u.gattung, u.name].some((w) => klein(w) === klein(o.wer)))) continue; // prettier-ignore
            const d = Math.hypot(c.position.x - pm.position.x, c.position.z - pm.position.z);
            if (!best || d < best.d) best = { c, d };
        }
        if (!best) throw new Error(`--portraet tier: ${o.wer ? `kein Tier „${o.wer}“ (Art, Gattung oder Name)` : "kein Tier"} lebt in der Welt (${(st.creatures || []).length} Wesen)`); // prettier-ignore
        [tier, g] = [best.c, best.c];
        const u = tier.userData;
        wer = `${u.name || "?"} (${u.soul || u.gattung}, ${best.d.toFixed(1)} m vom Spieler)`;
        name = u.name;
        __halten(["tiere"]);
    }
    if (o.art === "bewohner") {
        let best = null;
        for (const [ort, S] of r._bewohnerSiedlungen || [])
            for (const x of S.liste || []) {
                const l = x.leib;
                // ohne Namen der stehende Erwachsene: der Sitzende an der Tafel wendet den Kopf dem Gegenüber zu (Koordinator 5.12.:
                // sein Profil zeigte Ohr und Hinterkopf, der Fehlertext versprach „steht still“)
                if (!l || x.drinnen || x.amSteuer || (o.wer ? x.vorname !== o.wer : x.weg || x.rolle === "kind" || r._bewohnerSitzen(x))) continue; // prettier-ignore
                const d = Math.hypot(l.position.x - pm.position.x, l.position.z - pm.position.z);
                if (!best || d < best.d) best = { x, d, ort };
            }
        if (!best) throw new Error(`--portraet bewohner: ${o.wer ? `„${o.wer}“ steht nicht draußen` : "kein Erwachsener steht draußen still"} in einer lebenden Siedlung um den Spieler`); // prettier-ignore
        [b, g, wer] = [best.x, best.x.leib, `${best.x.vorname} (${best.x.rolle}, ${best.ort}, ${best.d.toFixed(1)} m vom Spieler)`];
        name = best.x.vorname;
    }
    // DAS GESICHT VORN (waagrecht): beim Tier Hals → Kopf, beim Menschen +z des Kopf-Gelenks; dazu vorn des Leibs (+z der Gruppe). Die
    // Seite liest es nach dem Schuss noch einmal (`__portraetVorn`): der Winkel Blickachse ↔ Gesicht ist das Gesetz des Bilds
    const vorn = () => {
        g.updateMatrixWorld(true);
        const [H, N] = tier ? ["headGroup", "neckRoot"].map(knochen) : [null, null];
        const h = tier ? null : kopfVon(g);
        const k = H && N ? H.clone().sub(N) : new T.Vector3(0, 0, 1).applyQuaternion((h || g).getWorldQuaternion(new T.Quaternion()));
        const l = new T.Vector3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new T.Quaternion()));
        return { kopf: [k.x, k.z], leib: [l.x, l.z] };
    };
    window.__portraetVorn = vorn;
    const pose = () => {
        if (tier) {
            tier.updateMatrixWorld(true);
            const [H, N, S] = ["headGroup", "neckRoot", "legFL"].map(knochen);
            if (!H || !N || !S) throw new Error(`--portraet tier: ${wer} trägt kein Gerüst (headGroup ${!!H}, neckRoot ${!!N}, legFL ${!!S})`); // prettier-ignore
            const K = H.distanceTo(S);
            const fw = H.clone().sub(N).setY(0);
            if (fw.lengthSq() < 1e-6) fw.set(0, 0, 1).applyQuaternion(tier.quaternion).setY(0);
            fw.normalize();
            const c = H.clone().addScaledVector(fw, 0.25 * K);
            const nah = o.nahM ?? (1.25 * K) / Math.tan(((o.fov || 30) * Math.PI) / 360);
            const e = c.clone().addScaledVector(o.profil ? new T.Vector3(fw.z, 0, -fw.x) : fw, nah);
            // der Grund am Auge: steigt der Hang zur Kamera, steht sie 15 cm über ihm statt in ihm
            const grund = r._koerperBodenUnter(e.x, e.y + 2, e.z);
            if (Number.isFinite(grund) && e.y < grund + 0.15) e.y = grund + 0.15;
            return { p: [...e.toArray(), ...c.toArray()].map((v) => +v.toFixed(3)), K: +K.toFixed(3), nah: +nah.toFixed(2) };
        }
        const h = kopfVon(g);
        // die Augenhöhe: 8 cm über dem Kopf-Gelenk (wie `--gesicht`); die Richtung: das Gesicht — vorn (+z des KOPFS: der Leib wendet
        // den Kopf dem Geschehen zu, bis kopfMaxRad über dem Rumpf) oder seine Seite (+x)
        const c = h ? h.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.08, 0)) : g.position.clone().add(new T.Vector3(0, 1.6 * (g.scale.y || 1), 0)); // prettier-ignore
        const fw = new T.Vector3(o.profil ? 1 : 0, 0, o.profil ? 0 : 1).applyQuaternion((h || g).getWorldQuaternion(new T.Quaternion()));
        fw.y = 0;
        const e = c.clone().addScaledVector(fw.normalize(), o.nahM);
        return { p: [...e.toArray(), ...c.toArray()].map((v) => +v.toFixed(3)), kopf: !!h };
    };
    if (!b && !tier) return { pose: pose().p, wer, name, hielt };
    // DER LEIB AM AUGE: die Kamera (die freie Sicht des Spiels) steht vor dem Kopf, die Welt taktet, die Nah-Wahl gibt ihm den Leib
    const modus = st.cameraMode;
    if (modus !== "frei") r.setCameraMode("frei");
    const setz = () => {
        const q = pose().p;
        st.camera.position.set(q[0], q[1], q[2]);
        st.camera.lookAt(q[3], q[4], q[5] + 1e-4);
        st.camera.updateMatrixWorld(true);
    };
    const t0 = performance.now();
    try {
        setz();
        __loop(true);
        const traegt = () => (tier ? (r._leiberAmAuge(), r._leibGezeichnet(g) && g.visible) : b.nah && g.visible && g.userData.rig && kopfVon(g)); // prettier-ignore
        while (!traegt() && performance.now() - t0 < 8000) await new Promise((j) => setTimeout(j, 200)), setz();
    } finally {
        __loop(!!window.__weltLebt);
        if (modus !== "frei") r.setCameraMode(modus);
    }
    if (tier) {
        if (!g.visible) throw new Error(`--portraet tier: ${wer} zeichnete in ${Math.round(performance.now() - t0)} ms keinen nahen Leib am Auge (${tier.userData._satz ? "im Satz" : "im Feld"})`); // prettier-ignore
        const q = pose();
        return { pose: q.p, wer, name, hielt, leibMs: Math.round(performance.now() - t0), K: q.K, nah: q.nah };
    }
    if (!(b.nah && g.userData.rig)) throw new Error(`--portraet: ${wer} bekam in ${Math.round(performance.now() - t0)} ms keinen Leib (nah ${!!b.nah}, rig ${!!g.userData.rig}, leibOffen der Welt) — die Nah-Wahl am Auge gab ihn nicht`); // prettier-ignore
    __halten(["bewohner"]);
    return { pose: pose().p, wer, name, hielt, leibMs: Math.round(performance.now() - t0) };
}
async function portraet(art) {
    if (!/^(bewohner|spieler|tier)$/.test(art || "")) throw new Error(`--portraet erwartet bewohner, spieler oder tier, nicht „${art}“`);
    const fov = Number(opt("--fov") || 30);
    const arg = { art, profil: hat("profil"), nahM: opt("--nah") != null ? Number(opt("--nah")) : art === "tier" ? null : 0.9, wer: opt("--wer"), fov }; // prettier-ignore
    const datei = zeitAblage(opt("--datei"), "portraet", "png");
    const jpg = /\.jpe?g$/i.test(datei);
    const soll = hat("profil") ? 90 : 0;
    const grad = (a, b) => Math.round((Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1)))) * 180) / Math.PI); // prettier-ignore
    const halt = { bewohner: "bewohner", tier: "tiere" }[art];
    let vor, o, winkel, hielt;
    const versuche = [];
    try {
        // DAS GESETZ DES BILDS (Koordinator 5.12.): der Winkel zwischen der Achse Kopf → Kamera und dem Gesicht beim Schuss — frontal 0°,
        // im Profil 90° (die Nasenspitze am Rand des Kopfs), je ± 10°. Der Halt hält Ort und Takt, nie den Kopf: das Tier äst und
        // wendet ihn, solange der Schuss taktet (das Reh 5.12.: 11° nach 10 s) — darum zielt der Griff bis zu dreimal neu auf
        // denselben Leib (`name`), jeder Versuch steht im Ergebnis; danach ROT mit dem Winkel statt eines stillen falschen Bilds
        for (let k = 0; k < 3; k++) {
            const ant = await rufe("/eval", { code: `return await (${portraetSetzen})(r, T, ${JSON.stringify(k && vor.name ? { ...arg, wer: vor.name } : arg)});`, name: "portraet" }); // prettier-ignore
            vor = ant.ergebnis;
            if (!vor) throw new Error(`--portraet: die Seite setzte kein Porträt — ${String(ant.fehler || JSON.stringify(ant)).slice(0, 400)}`);
            hielt ??= vor.hielt;
            const last = { ...bildLast(vor.pose), datei: jpg ? datei.replace(/\.jpe?g$/i, ".png") : datei, wahl: 0, fov, spieler: art === "spieler", ziel: vor.wer, fuss: "false" }; // prettier-ignore
            for (const d of [last.datei, last.datei.replace(/\.png$/i, "-rot.png")]) fs.rmSync(d, { force: true }); // das Bild DIESES Schusses
            o = await rufe("/bild", last);
            const v = (await rufe("/eval", { code: "const v = window.__portraetVorn?.(); delete window.__portraetVorn; return v || null;", name: "portraet-vorn" })).ergebnis; // prettier-ignore
            if (!v) throw new Error("--portraet: die Seite las das Gesicht nach dem Schuss nicht — ohne Winkel kein Porträt");
            const [ex, , ez, cx, , cz] = vor.pose;
            winkel = { kopf: grad([ex - cx, ez - cz], v.kopf), leib: grad([ex - cx, ez - cz], v.leib), soll };
            versuche.push(winkel.kopf);
            if (Math.abs(winkel.kopf - soll) <= 10) break;
        }
    } finally {
        if (halt && hielt === false) await rufe("/eval", { code: `window.__gehalten?.delete("${halt}"); return 1;`, name: "portraet-frei" });
    }
    // die Ablage im Format des Namens: ein `.jpg` wandelt die Seite (die Leinwand der Welt kodiert, Node trägt keinen Kodierer)
    const pngDatei = jpg ? datei.replace(/\.jpe?g$/i, ".png") : datei;
    const png = [pngDatei, pngDatei.replace(/\.png$/i, "-rot.png")].find((d) => fs.existsSync(d));
    let ab = png;
    if (jpg && png) {
        const b64 = fs.readFileSync(png).toString("base64");
        const code = `const t = atob("${b64}"), u = new Uint8Array(t.length); for (let k = 0; k < t.length; k++) u[k] = t.charCodeAt(k); const i = await createImageBitmap(new Blob([u], { type: "image/png" })); const c = new OffscreenCanvas(i.width, i.height); c.getContext("2d").drawImage(i, 0, 0); const b = new Uint8Array(await (await c.convertToBlob({ type: "image/jpeg", quality: 0.92 })).arrayBuffer()); let s = ""; for (let k = 0; k < b.length; k += 32768) s += String.fromCharCode.apply(null, b.subarray(k, k + 32768)); return btoa(s);`; // prettier-ignore
        ab = png.endsWith("-rot.png") ? datei.replace(/(\.jpe?g)$/i, "-rot$1") : datei;
        const j = await rufe("/lesen", { code, name: "portraet-jpg" });
        if (typeof j.ergebnis !== "string") throw new Error(`--portraet: die Seite kodierte kein JPEG (${j.fehler || "ohne Ergebnis"}) — das Bild liegt als ${png}`);
        fs.writeFileSync(ab, Buffer.from(j.ergebnis, "base64"));
        fs.rmSync(png);
    }
    if (Math.abs(winkel.kopf - soll) > 10) throw new Error(`ROT --portraet: das Gesicht stand in ${versuche.length} Schüssen ${versuche.join("° · ")}° zur Achse Kopf → Kamera, das ${soll ? "Profil" : "Frontal-Bild"} verlangt ${soll}° ± 10 (Leib ${winkel.leib}°) — das Bild ${ab} zeigt nicht das Gesicht`); // prettier-ignore
    // `kameraKopfM` ist der Abstand des Bilds; der Abstand der Kamera zum SPIELER (`spielerAbstandM`, die Welt lädt um ihn) steht daneben
    return { portraet: { wer: vor.wer, art, profil: hat("profil"), kameraKopfM: vor.nah ?? arg.nahM, K: vor.K ?? null, winkel, versuche, pose: vor.pose, leibMs: vor.leibMs ?? null, datei: ab }, zeile: o.abnahme && o.abnahme.zeile, spielerAbstandM: o.spieler?.kameraAbstandM ?? null, spielerVerschobenM: o.spieler?.verschobenM ?? null, ...(o.fehler && { fehler: o.fehler }) }; // prettier-ignore
}
// DER PLAN EINER FOLGE (rein): je geänderter Datei, was die offene Welt tut — `kerne` tauschen heiß, `laden` lädt die Seite neu
// DIE LAST EINES BILDS (`bild px py pz lx ly lz` und die Schalter; dieselbe für `bild` und den inneren Akt der `probe`)
const bildLast = (a) => ({
        px: a[0],
        py: a[1],
        pz: a[2],
        lx: a[3],
        ly: a[4],
        lz: a[5],
        datei: opt("--datei"),
        uhr: opt("--uhr") && Number(opt("--uhr")),
        wetter: opt("--wetter"),
        saison: opt("--saison"),
        w: Number(opt("--w", 640)),
        h: Number(opt("--h", 360)),
        ziel: opt("--ziel"),
        wahl: opt("--wahl"),
        klasse: opt("--klasse"),
        ort: opt("--ort"),
        spieler: argv.includes("--spieler"),
        abstand: argv.includes("--abstand"),
        kanten: opt("--kanten") ? opt("--kanten").split(",").map(Number) : null,
        gesicht: opt("--gesicht"),
        arm: opt("--arm"),
        ist: opt("--ist"),
        fov: opt("--fov"),
        fuss: opt("--fuss"),
        zeit: opt("--zeit") && Number(opt("--zeit")),
        bewegung: opt("--bewegung"),
        regler: opt("--regler"),
    });
// DIE REIHE DER TÜR (rein): ein Akt der Folge tritt vor jeden wartenden Akt, der nicht selbst die Folge ist; jeder andere hinten an
const tuerEinreihen = (reihe, akt) => {
    // die Übergabe der Tür tritt vor alle (fluss 23): hinter ihr wartet jeder Akt nur die Lücke von 1–4 ms, vor ihr stirbt sie
    if (akt.autor === "uebergabe") return reihe.unshift(akt), reihe;
    const vorne = akt.autor === "folge" ? reihe.findIndex((x) => x.autor !== "folge") : -1;
    if (vorne < 0) reihe.push(akt);
    else reihe.splice(vorne, 0, akt);
    return reihe;
};
// WER ALS NÄCHSTER DIE WELT HÄLT (rein, fluss 24; Meister 5.12.: einheit4 wartete 18–28 s auf Lese-Akte von 0,3 s, während die Folge
// zweimal vor ihm eintrat): kein Autor zweimal nacheinander, solange ein anderer wartet — die Reihe sonst wie `tuerEinreihen` sie legt
// (Übergabe und Heilung vorn, die Folge vor den Machern). Band: Deficit Round Robin (Shreedhar & Varghese, SIGCOMM 1995) mit dem
// Quantum EIN Akt je Runde — die Wartezeit eines Autors ist höchstens ein Akt je anderem wartenden Autor. → der Index in `reihe`
const TUER_IMMER_VORN = new Set(["uebergabe", "werkbank"]);
const tuerWahl = (reihe, letzter) => {
    if (!reihe.length) return -1;
    if (TUER_IMMER_VORN.has(reihe[0].autor) || !letzter) return 0;
    const i = reihe.findIndex((a) => a.autor !== letzter);
    return i < 0 ? 0 : i;
};
// WER DEN UMZUG HÄLT (OMEN D 4.12.: `umstellen --ort hochhaus-dach` hielt die Welt 442 s, und nur das Ende sagte „Welt steht nicht
// nach 8400 Takten“): der Umzug läuft zu Ende (ein halber zerbricht die Welt), doch je TUER_HALT_MS nennt die Welt beim Namen, worauf
// er wartet — die Schleife (`__wartet` des EINEN Deckels, welt-boot `deckel`) und das Offene der Welt (`_weltOffen`: chunks = der
// Strom, foundry/dorf = die Bauten, huellen = die Hülle …), dazu was die Ruhe zuletzt brach (`_weltStand`). Rein: die Seite reicht
// ihre drei Lesungen, die Zeile entsteht hier
const umzugHalter = (offen, wartet, stand) =>
    `${wartet ? `${wartet.name} seit Takt ${wartet.n}` : "keine wartende Schleife"} · offen: ${Object.entries(offen || {}).filter(([, v]) => v).map(([k, v]) => (v === true ? k : `${k} ${v}`)).join(" · ") || "nichts"}${stand && stand.grund ? ` · die Ruhe brach zuletzt: ${stand.grund}` : ""}`; // prettier-ignore
// EIN BUCH DES STAMMS (heiss-tausch-2): es tauscht heiß (`stammTausch`), nie lädt seine Landung die Seite neu
const STAMM_BUCH = /^stamm\/[\w-]+\.js$/;
// DIE NAHT DES TAUSCHS (`stammTausch`, `kernTausch`): trägt ein Kopf sie mit anderen Büchern, tauscht SIE zuerst — jeder weitere Griff
// läuft im neuen Text (fluss 2, 4.12.: der Schub dc267ebb tauschte dienst.js vor studio-bruecke.js, und die alte Naht urteilte ROT an
// dem, was die neue heilte). Eine Regel für Schub, Probe, Folge und Tür: `zugReihe`
const TAUSCH_NAHT = "stamm/studio-bruecke.js";
// DIE REIHE EINES ZUGS (rein; fluss 26 — Meister 6.12. 01:0x: der heiße Tausch nach sechs nachgeholten Köpfen lud fachwerk VOR samen,
// „fachwerk-core.js:3878 samenKern(...).samenOrt.knuth is not a function — das alte Buch bleibt“, am OMEN 4851 hing die Welt dafür an
// d4276af2; die Folge reihte die Kerne nach dem Diff, also nach dem Alphabet): die Naht zuerst, dann die Kerne in der Folge ihres
// Lesens — jeder nach den Kernen, die er beim Namen liest (cores.manifest.json `liest`, transitiv), und nach der ersten Zeile des
// Manifests (der Samen-Baum: jeder Kern zieht aus ihm, welt-boot `studioKern`/`fadenQuellen`), bei Gleichstand die Zeile des Manifests;
// dann jedes andere Buch, wie gegeben. Ein Glied der Reihe ist ein Pfad oder { kern } / { datei }. Band: Kahn, CACM 1962 (topologische
// Ordnung eines DAG in O(V+E)); webpack HMR wendet ein Update von den Blättern des Abhängigkeitsgraphen zu ihren Lesern an
function kernRang(manifest) {
    const M = Array.isArray(manifest) ? manifest : [];
    const je = new Map(M.map((c) => [c.id, c]));
    const rang = new Map();
    const kreis = new Set();
    const im = new Set();
    const besuche = (id) => {
        if (rang.has(id) || !je.has(id)) return;
        if (im.has(id)) return void kreis.add(id);
        im.add(id);
        for (const d of new Set([...(M[0] && id !== M[0].id ? [M[0].id] : []), ...(je.get(id).liest || [])])) besuche(d);
        im.delete(id);
        rang.set(id, rang.size);
    };
    for (const c of M) besuche(c.id);
    return { rang, kreis: [...kreis] };
}
function zugReihe(liste, manifest, datei = (x) => (typeof x === "string" ? x : x && x.datei), kern = (x) => x && x.kern) {
    const M = Array.isArray(manifest) ? manifest : [];
    const { rang } = kernRang(M);
    const id = (x) => kern(x) || (M.find((c) => (c.scripts || []).includes(datei(x))) || {}).id || null;
    const naht = liste.filter((x) => datei(x) === TAUSCH_NAHT);
    const rest = liste.filter((x) => datei(x) !== TAUSCH_NAHT);
    const kerne = rest.map((x, i) => ({ x, i, r: rang.has(id(x)) ? rang.get(id(x)) : null })).filter((e) => e.r !== null).sort((a, b) => a.r - b.r || a.i - b.i); // prettier-ignore
    return [...naht, ...kerne.map((e) => e.x), ...rest.filter((x) => !rang.has(id(x)))];
}
// DIE BÜCHER, DIE NUR KALT TAUSCHEN (OMEN D 4.12.: der Probe-Tausch von stamm/dirigent-kern.js brach im Akt mit „die Naht selbst
// lädt kalt“ — D spielte per eval ein): gelesen aus der EINEN Regel der Naht (`stammTausch` in stamm/studio-bruecke.js am Stand `ref`:
// `datei === "<buch>"`), nie eine zweite Liste. Die Folge lädt ihre Landung neu statt sie zu tauschen; `tausch` und `probe` sagen es
// VOR der Tür in einer Zeile und nennen den kalten Weg
// (`text`: die Naht am Stand `ref`, schon gelesen — der Halter des Studios liest sie neben dem Zug, nie im Takt seiner Schleife)
function kaltBuecher(ref = "HEAD", text = null) {
    const q = text != null ? text : gitRuf("show", `${ref}:${TAUSCH_NAHT}`).stdout;
    const a = q.indexOf("async stammTausch(");
    const kopf = a < 0 ? "" : q.slice(a, q.indexOf("throw bruch(", a));
    return [...kopf.matchAll(/datei === "([\w/.-]+\.js)"/g)].map((m) => m[1]);
}
// DIE TEILE DER SEITE, DIE HEISS TAUSCHEN (fluss 23; Meister 5.12.: Landung 4e0c8e6a lud die Welt 67 s neu für worlds/huelle/huelle.js):
// die Studio-Seiten, die die Welt-Seite lädt, und die Prozessoren des Audio-Fadens — gelesen aus der EINEN Regel der Naht
// (`static _seitenTeil` in stamm/studio-bruecke.js am Stand `ref`: ihre regulären Ausdrücke), nie eine zweite Liste
function seitenTeile(ref = "HEAD", text = null) {
    const q = text != null ? text : gitRuf("show", `${ref}:${TAUSCH_NAHT}`).stdout;
    const a = q.indexOf("static _seitenTeil(");
    const kopf = a < 0 ? "" : q.slice(a, q.indexOf("\n    }", a));
    return [...kopf.matchAll(/\/(\^[^\n]+?\$)\/\.test\(/g)].map((m) => new RegExp(m[1]));
}
const KALT_WEG = "der kalte Weg: schiebe den Kopf auf welt — die Folge lädt die Seite neu — oder probiere an deiner eigenen Welt (`werkbank.cjs start --port <frei>`, `reload`)"; // prettier-ignore
// die Absage ist eine Zeile und Exit 1, nie ein ABSTURZ mit Stapel: die Welt blieb unberührt
const kaltNein = (text) => (console.error("KALT " + text), process.exit(1));
// DIE EINE REGEL DER FÄDEN IM SELBSTTEST (`tausch --selbsttest`, die Klasse des Baums im vm, `stammLib.ladeKlasse`; `teile` ein
// anderer Stand des Stamms): ein Kommentar ist kein neues Gesetz (`_codeKern`), Leeren ist kein Bauen (`_bauerWarum`), ein Bauer der
// Welt nimmt die Ankunft am Ort (`_kammKroneMesh`: das Netz der Kamm-Krone, sein Rufer legt es in `state.kammKrone`; `_rauchZeichnen`
// über die Tafel des Takts), ein Bauer der Seite lädt laut (`_windUniformsEnsure`: `state.windUniforms` reist mit jeder Welt;
// `_weltNaht`: `_weltNahtKnoten` am Wirt) — und die Mutante, die die Seite nicht fragt, besteht nicht
function stammRegelSelbsttest(teile) {
    const f = [];
    let K;
    try {
        K = stammLib.ladeKlasse(root, teile ? { teile } : {});
    } catch (e) {
        return [`die Klasse lädt nicht: ${String(e.message).slice(0, 160)}`];
    }
    const A = K.AnazhRealm;
    const r = require("vm").runInContext("new AnazhRealm()", K.ctx);
    if (typeof A._codeKern !== "function" || typeof r._bauerFaden !== "function" || typeof r._stammHerkunft !== "function")
        return ["die Naht trägt die Regel nicht (`_codeKern`, `_stammHerkunft`, `_bauerFaden`): jeder geänderte Bauer ohne Faden beim Namen lädt die Welt neu"]; // prettier-ignore
    const gleich = (a, b, soll, was) => (A._codeKern(a) === A._codeKern(b)) === soll || f.push(`_codeKern: ${was}`);
    gleich("f() {\n    // alt\n    return 1; // x\n}", "f() {\n    // neu, zwei Zeilen\n    // lang\n    return 1;\n}", true, "nur Kommentar und Umbruch trennt sie — derselbe Code");
    gleich("f() { return 1; }", "f() { return 2; }", false, "eine Zahl ändert den Code");
    gleich('f() { return "a // b"; }', 'f() { return "a // c"; }', false, "ein // in einer Zeichenkette ist kein Kommentar");
    gleich("f(s) { return s.replace(/\\/\\/x/g, 1); }", "f(s) { return s.replace(/\\/\\/y/g, 1); }", false, "ein regulärer Ausdruck mit // bleibt");
    gleich("f(a) { return `${a /* c */}x`; }", "f(a) { return `${a}x`; }", true, "ein Kommentar in ${…} einer Schablone fällt");
    gleich("f(a) { return `${a}//x`; }", "f(a) { return `${a}//y`; }", false, "ein // in einer Schablone bleibt");
    gleich("f(a) {\n    return a\n    (b);\n}", "f(a) {\n    return a (b);\n}", false, "ein Zeilenwechsel bleibt ein Zeichen (ASI)");
    r.state.farWater = { isObject3D: true };
    const w1 = r._bauerWarum("x() { this.state.farWater = null; }").join();
    const w2 = r._bauerWarum("x() { this.state.farWater = m; }").join();
    if (w1 !== "" || w2 !== "state.farWater") f.push(`_bauerWarum: Leeren ${JSON.stringify(w1)} (Soll ""), Setzen ${JSON.stringify(w2)} (Soll "state.farWater")`); // prettier-ignore
    delete r.state.farWater;
    // die Seite wie nach init: die Felder, die der Konstruktor schrieb; die Szene leer
    r._seite = { felder: new Set(Object.keys(r)), zustand: [], szene: new Set() };
    const H = r._stammHerkunft();
    const regel = (k, H2 = H) => r._bauerFaden(k, H2);
    for (const k of ["_kammKroneMesh", "_kammKroneTakt", "_rauchZeichnen"]) {
        const u = regel(k);
        if (!u.amOrt) f.push(`${k}: ein Bauer der Welt nimmt die Ankunft am Ort, nicht ${JSON.stringify(u)}`);
    }
    for (const [k, glied] of [["_windUniformsEnsure", "state.windUniforms"], ["_weltNaht", "r._weltNahtKnoten"]]) {
        const u = regel(k);
        if (!u.grund || !u.grund.includes(glied)) f.push(`${k}: ein Bauer der Seite lädt laut beim Namen ${glied}, nicht ${JSON.stringify(u)}`); // prettier-ignore
    }
    const blind = { ...H, greift: (m) => ({ seite: [], welt: H.greift(m).welt.concat(H.greift(m).seite) }) };
    if (!regel("_windUniformsEnsure", blind).amOrt) f.push("die Mutante, die die Seite nicht fragt, besteht nicht — die Probe trägt sie nicht");
    const ohneSeite = Object.create(r);
    ohneSeite._seite = undefined;
    const u0 = ohneSeite._bauerFaden("_kammKroneMesh", ohneSeite._stammHerkunft());
    if (!u0.grund) f.push("ohne `_seite` (die Seite stand nie) gehört alles der Seite — die Regel nahm die Ankunft: " + JSON.stringify(u0)); // prettier-ignore
    // DER BEWEIS AM NAMENSRAUM (fluss 22, `_nsFaehrt`): die Seite fährt den alten Rumpf von `a` — ROT, auch wenn der getragene Text
    // falsch der neue ist (der Fall samen 7ebc674f); ein Kommentar ist keine alte Fassung; die weitergereichte fremde Funktion zählt nie
    if (typeof A._nsFaehrt !== "function") return f.concat("die Naht trägt den Beweis am Namensraum nicht (`_nsFaehrt`)");
    const buch = (a) => `var __xCore = (function () {\n    function a(s) {\n        ${a}\n    }\n    function b() {\n        return 2;\n    }\n    return Object.freeze({ a, b, c: globalThis.__fremd });\n})();`; // prettier-ignore
    const [altT, neuT, komT] = [buch("return s + 1;"), buch("return s + 2;"), buch("// nur ein Wort\n        return s + 1;")];
    const ns = require("vm").runInContext(`globalThis.__fremd = function flurPlan() { return 9; }; ${altT}; __xCore`, K.ctx);
    const nf = (t, g) => A._nsFaehrt(ns, t, g).alt.join(",");
    if (nf(neuT, altT) !== "a") f.push(`_nsFaehrt: die Seite fährt a alt — Soll „a“, Ist „${nf(neuT, altT)}“`);
    if (nf(neuT, neuT) !== "a") f.push(`_nsFaehrt: mit falschem getragenem Text (= neu) bleibt a alt — Ist „${nf(neuT, neuT)}“`);
    if (nf(komT, altT) !== "") f.push(`_nsFaehrt: ein Kommentar ist keine alte Fassung — Ist „${nf(komT, altT)}“`);
    if (nf(altT, altT) !== "" || A._nsFaehrt(ns, altT, altT).n !== 2) f.push("_nsFaehrt: die getragene Fassung fährt a und b (2 geprüft), die fremde c zählt nie"); // prettier-ignore
    // DER FADEN URTEILT MIT DERSELBEN REGEL (fluss 23, voxel-worker `kern-neu` → `_quellenFahren`): die Quellen, die ein Faden
    // schickt, der das alte Buch fährt, sind ROT; die eines Fadens am neuen Text GRÜN
    if (typeof A._quellenFahren !== "function" || typeof A._nsQuellen !== "function") return f.concat("die Naht trägt das Urteil der Fäden nicht (`_quellenFahren`, `_nsQuellen`)"); // prettier-ignore
    const qAlt = A._nsQuellen(ns);
    if (A._quellenFahren(qAlt, neuT, altT).alt.join() !== "a") f.push("_quellenFahren: ein Faden am alten Text fährt a alt — nicht erkannt");
    const nsNeu = require("vm").runInContext(`${neuT}; __xCore`, K.ctx);
    if (A._quellenFahren(A._nsQuellen(nsNeu), neuT, altT).alt.length) f.push("_quellenFahren: ein Faden am neuen Text steht ROT");
    return f;
}
// DIE BÜCHER DER WURZEL (heiss-tausch-2 k4): was index.html als Skript der Wurzel lädt und kein Kern des Manifests ist (welt-licht.js)
const wurzelBuecher = (html, manifest) =>
    [...String(html).matchAll(/src="([\w-]+\.js)[?"]/g)].map((m) => m[1]).filter((d) => !manifest.some((c) => c.scripts.includes(d)));
// DER FADEN DES GESETZES (heiss-tausch-2 Scheibe D): die Datei, aus der Voxel-, Neben-, Planet- und Gau-Faden entstehen (stamm
// `FADEN_QUELLE.faden`, gelesen am Stand der Landung) — sie tauscht heiß (`stammTausch` → `_fadenTausch`), nie lädt sie die Seite neu
const fadenBuch = (quelle) => [...String(quelle).matchAll(/FADEN_QUELLE = Object\.freeze\(\{\s*faden: "([\w-]+\.js)"/g)].map((m) => m[1]);
// DER KERN EINER DATEI (EINE Regel für den Plan der Folge und das Hauptbuch der Werkstatt `buchVon`): der erste Kern des Manifests,
// dessen Skripte sie trägt — derselbe Name, unter dem der Tausch ihn nimmt
const kernVon = (d, manifest) => manifest.find((c) => c.scripts.includes(d));
// DIE STUDIO-SEITEN DER WELT (fluss 21): was die Welt-Seite `index.html` unter worlds/ als Skript oder Blatt lädt (heute die Hülle,
// das Gelände- und das Wolken-Studio) — jede andere Seite unter worlds/ gehört dem REITER ihres Studios, der seinem Baum von selbst folgt
const weltStudioSeiten = (html) => [...String(html).matchAll(/(?:src|href)="(worlds\/[^"?]+)/g)].map((m) => m[1]);
// die Daten eines Studios (`worlds/<studio>/*.json`) liest nur seine eigene Seite — flur.js `daetert.json`, gelaende/studio.js
// `bedienung.json` erst hinter `?studio=gelaende` (Meister-Folge 5.12. 21:00: „neu geladen (worlds/flur/daetert.json)“ bei laufenden Machern)
const REITER_SEITE = /^worlds\/(.+\.(js|html|css)|[\w-]+\/.+\.json)$/;
// DIE FORM, IN DER DIE SEITE DAS MANIFEST LIEST (rein; fluss 23, Meister-Folge 5.12. 21:02: drei `liest`-Zeilen luden die Welt neu):
// beim Laden id · scripts · ns · vertrag je Zeile in ihrer Reihe, beim Tausch holt `kernTausch` die Zeile frisch — `liest` und jedes
// andere Feld lesen nur Werkzeuge in node (welt-boot, glieder-lauf, diag-studio-vertrag). Die Antwort: die Zeilen, deren Form wechselte
const manifestForm = (m) => (Array.isArray(m) ? m : []).map((c) => JSON.stringify([c && c.id, c && c.scripts, c && c.ns, c && c.vertrag])); // prettier-ignore
function manifestFormWechsel(alt, neu) {
    const [a, n] = [manifestForm(alt), manifestForm(neu)];
    if (a.length === n.length && a.every((z, i) => z === n[i])) return [];
    const ids = new Set();
    for (const z of [...a.filter((x) => !n.includes(x)), ...n.filter((x) => !a.includes(x))]) ids.add(JSON.parse(z)[0]);
    return ids.size ? [...ids] : ["die Reihe der Kerne"];
}
function folgePlan(dateien, manifest, wurzel = [], kalt = [], seite = [], teil = []) {
    const kerne = [];
    const laden = [];
    const stamm = [];
    const reiter = [];
    for (const d of dateien) {
        const z = kernVon(d, manifest);
        if (z) kerne.includes(z.id) || kerne.push(z.id);
        else if (kalt.includes(d)) laden.push(d); // die Naht des Tauschs selbst: die Seite lädt neu (`kaltBuecher`)
        else if (STAMM_BUCH.test(d) || wurzel.includes(d)) stamm.push(d);
        // eine Studio-Seite, die die Welt nicht lädt, lädt die Welt nie neu (bis fluss 21: 4 von 11 Neu-Ladungen der Meister-Folge
        // am 5.12. trugen nur worlds/garage/garage.js oder worlds/tetrapoda/*, Bildzeit 36,7 → 71,8 ms an der GTX)
        else if (REITER_SEITE.test(d) && !seite.includes(d)) reiter.push(d);
        // ein Teil der Seite, der heiß tauscht (`seitenTeile`, fluss 23): die Studio-Seite der Welt, der Prozessor des Klangs
        else if (teil.some((re) => re.test(d))) stamm.push(d);
        else if (!FOLGE_OHNE_WELT.test(d)) laden.push(d);
    }
    return { kerne, laden, stamm, reiter };
}
// DER GRUND STEHT VOR DEM LADEN (fluss 21; Meister 5.12. 18:50:13: die Folge lud, der Grund stand erst 66 s später im Log): je Datei
// die Regel, die sie kalt macht, und der Kopf — gesagt, BEVOR die Seite lädt (rein)
const folgeLadeGrund = (laden, kalt, ziel, form = null) =>
    `${laden.map((d) => `${d} (${kalt.includes(d) ? "die Naht des Tauschs selbst" : d === "cores.manifest.json" && form && form.length ? `die Ladeform der Seite wechselt: ${form.join(", ")}` : "kein heißer Weg: weder Kern, Stamm, Wurzel noch Faden"})`).join(", ")} · Kopf ${String(ziel).slice(0, 8)}`; // prettier-ignore
const gitRuf = (...arg) => require("child_process").spawnSync("git", arg, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
const gitZeile = (g) => String(g.stderr || g.stdout || "").trim().split("\n")[0];
// die git-Prüfsumme eines Inhalts unter dem Pfad `d` (dieselben Filter wie der Baum: eol=lf) — der Vergleich mit dem Blob des Kopfs
const gitBlob = (d, inhalt) => {
    const g = require("child_process").spawnSync("git", ["hash-object", "--path=" + d, "--stdin"], { cwd: root, input: inhalt, encoding: "utf8" });
    return g.status === 0 ? g.stdout.trim() : null;
};
// VIELE OBJEKTE IN EINEM git-RUF (`git cat-file --batch`, `--batch-check` mit `nurKennung`): je Name (`<ref>:<pfad>` oder eine
// Kennung) der Inhalt als Buffer bzw. die Kennung, null, wo git ihn nicht kennt — die Kosten an der Zahl der Rufe, nie der Namen
function gitObjekte(namen, nurKennung = false, ruf = (arg, input) => require("child_process").spawnSync("git", arg, { cwd: root, input, maxBuffer: 1 << 29 })) {
    const aus = new Map();
    if (!namen.length) return aus;
    const g = ruf(["cat-file", nurKennung ? "--batch-check" : "--batch"], namen.join("\n") + "\n");
    if (g.status !== 0) throw new Error(`git cat-file: ${String(g.stderr || "").trim().split("\n")[0]}`);
    const b = Buffer.from(g.stdout);
    let i = 0;
    for (const n of namen) {
        const nl = b.indexOf(10, i);
        if (nl < 0) throw new Error(`git cat-file: die Antwort endet vor ${n}`);
        const kopf = b.toString("utf8", i, nl).split(" ");
        i = nl + 1;
        const da = kopf.length === 3 && /^[0-9a-f]{40,64}$/.test(kopf[0]);
        if (!da || nurKennung) {
            aus.set(n, da ? kopf[0] : null);
            continue;
        }
        aus.set(n, b.subarray(i, i + Number(kopf[2])));
        i += Number(kopf[2]) + 1;
    }
    return aus;
}
// GEBUCHT JE EINTRAG (rein bis auf `objekte`): ein Tausch (`kopf` damals, `datei`, `blob`, `amKopf`) ist am Kopf `jetzt` gebucht, wenn
// seine Fassung die des Kopfs von jetzt ist — oder die des Kopfs von damals, und der von jetzt trägt dieselbe Datei bis auf die
// Nummer der Versions-Stufe (die Regel von `folgeGeaendert`: die Folge schrieb nur die Nummer weiter). Höchstens ZWEI git-Rufe für
// alle Einträge (die Kennungen, dann nur die Texte der Versions-Frage) → Map Eintrag → Urteil
function tauschGebuchtJe(liste, jetzt, objekte = gitObjekte) {
    const aus = new Map();
    const mit = liste.filter((t) => t.blob);
    for (const t of liste) if (!t.blob) aus.set(t, false);
    if (!mit.length) return aus;
    const amJetzt = (t) => `${jetzt}:${t.datei}`;
    const id = objekte([...new Set(mit.map(amJetzt))], true);
    const frage = mit.filter((t) => t.blob !== id.get(amJetzt(t)) && t.blob === t.amKopf && t.kopf !== jetzt && id.get(amJetzt(t)));
    for (const t of mit) if (!frage.includes(t)) aus.set(t, t.blob === id.get(amJetzt(t)));
    if (!frage.length) return aus;
    const T = objekte([...new Set(frage.flatMap((t) => [t.blob, amJetzt(t), `${t.kopf}:package.json`, `${jetzt}:package.json`]))]);
    const nummer = (ref) => {
        try {
            return JSON.parse(T.get(`${ref}:package.json`).toString("utf8")).version || null;
        } catch {
            return null;
        }
    };
    const ohne = (buf, v) => (buf && v ? buf.toString("utf8").split(v).join("§V") : null);
    for (const t of frage) {
        const a = ohne(T.get(t.blob), nummer(t.kopf));
        aus.set(t, a != null && a === ohne(T.get(amJetzt(t)), nummer(jetzt)));
    }
    return aus;
}
const gitText = (...arg) => {
    const g = gitRuf(...arg);
    if (g.status !== 0) throw new Error(`git ${arg.join(" ")}: ${gitZeile(g)}`);
    return g.stdout.trim();
};
// WAS ZWISCHEN ZWEI STÄNDEN WIRKLICH ANDERS IST: die Versions-Stufe jeder Landung schreibt ihre Nummer in jede versionierte Datei
// (index.html `?v=`, der Stamm) — eine Datei, die sich NUR in der Nummer unterscheidet, ist dieselbe (sonst lüde jede Landung neu)
function folgeGeaendert(basis, ziel) {
    const nummer = (ref) => JSON.parse(gitText("show", `${ref}:package.json`)).version;
    const [va, vb] = [nummer(basis), nummer(ziel)];
    const text = (ref, d, v) => {
        const g = gitRuf("show", `${ref}:${d}`);
        return g.status === 0 ? g.stdout.split(v).join("§V") : null;
    };
    return gitText("diff", "--name-only", basis, ziel)
        .split("\n")
        .filter((d) => d && !FOLGE_OHNE_WELT.test(d) && text(basis, d, va) !== text(ziel, d, vb));
}
// DIE GRUPPEN IM BLICK (Seite, `(${blickKlassen})()`, Koordinator 4.12. Kopf 11): je Täter-Klasse des Stamms (`r._taeterKlasse`, die
// Namen des Draw-Zählers) ihre Objekte und Dreiecke, die im Kegel der Kamera ANGELEGT sind — sichtbar, im Frustum (Hüllkugel), Index
// bzw. Ecken im Zeichenbereich × Instanzen. Eine Obergrenze VOR der Auslese der GPU (Compute-Auslese, indirekte Züge, Stufen-Wahl
// zählt sie nicht): sie nennt, welche Gruppe wuchs, die Summe der Arbeit bleibt der Zähler des Renderers. Gemessen an der Meister-Welt
// 4.12. 16:40: 5 ms, 188 Objekte, 48 Klassen — der genaue Draw-Zähler (`__drawZensus`, Bündel neu, alle Kaskaden) riss dort die
// 60-s-Wand der Tür und kommt darum nicht in die Folge
function blickKlassen() {
    const F = r._frustumVon(st.camera); // der EINE Bau des Frustums (stamm/dirigent-takt.js), nie ein eigenes
    const je = {};
    const geh = (o) => {
        if (!o.visible) return;
        const g = o.geometry;
        if (o.isMesh && g) {
            if (o.frustumCulled !== false && !g.boundingSphere && g.computeBoundingSphere) g.computeBoundingSphere();
            if (o.frustumCulled === false || !g.boundingSphere || F.intersectsObject(o)) {
                const roh = g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0;
                const bereich = g.drawRange && Number.isFinite(g.drawRange.count) ? Math.min(roh, g.drawRange.count) : roh;
                const inst = o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? (g.instanceCount ?? 1) : 1;
                const e = je[r._taeterKlasse(o)] || (je[r._taeterKlasse(o)] = [0, 0]);
                e[0]++;
                e[1] += Math.round((bereich / 3) * inst);
            }
        }
        for (const c of o.children) geh(c);
    };
    geh(st.scene);
    return je;
}
// DIE STIMME DER WELT (ein eval in der offenen Seite): der Loop ruht, die Welt steht (`__weltStehtNach`), 45 Takte — das Bruch-Buch,
// der Wurf des Takts, der Median der Bildzeit, die Arbeit je Bild (Zeichen-Aufrufe und Dreiecke aus dem Zähler des Renderers, das
// Mittel der 45 Takte — die Kaskaden des Schattens wechseln je Bild, der Median spränge zwischen ihnen); `lebt` lässt den
// Spiel-Loop danach laufen (die Welt lebt zwischen den Takten der Folge)
const folgeStand = async (lebt) => {
    await folgeBereit();
    const antwort = await liestRuf(
            `__loop(); window.__werkWurf = null; await __weltStehtNach(__werkTakt); const t = []; const q = r.state.renderer.info.render; let dc = 0, dr = 0;
for (let i = 0; i < 45; i++) { const a = performance.now(); await __werkTakt(); t.push(performance.now() - a); dc += q.drawCalls; dr += q.triangles; }
t.sort((x, y) => x - y);
const z0 = performance.now(); const klassen = (${blickKlassen})();
if (${!!lebt}) { if (window.__buehneAus) __buehneAus(); __loop(true); }
const offen = typeof r._weltOffen === "function" ? Object.fromEntries(Object.entries(r._weltOffen()).filter((e) => e[1])) : null;
const sprossen = [...(r._sprossenStand || new Map())].map(([id, s]) => [id, s.schweigt ? "STILL: " + s.schweigt : s.rot.join(", ")]);
const c = r.state.camera; const blick = c ? [...c.position.toArray(), ...c.quaternion.toArray()].map((v) => +v.toFixed(3)) : null;
return { ...${BRUCH_STAND_JS}, wurf: window.__werkWurf, takte: t, dc: dc / 45, dreiecke: dr / 45, klassen, zensusMs: Math.round(performance.now() - z0), offen, sprossen, blick };`
    );
    // die Welt gibt keinen Stand (ein Wurf im Mess-Takt, die Seite mitten im Laden): ihr eigener Fehler steht beim Namen — am 2.12.
    // 23:14 fiel die Schleife hier an „reading 'dc' of undefined“ und folgte dem main zwölf Minuten nicht, ohne dass es jemand las
    const s = antwort && antwort.ergebnis;
    if (!s) throw new Error(`folge: die offene Welt gibt keinen Stand — ${String((antwort && (antwort.fehler || JSON.stringify(antwort))) || "leere Antwort").slice(0, 300)}`);
    // der Zähler fehlt (kein Renderer, ein anderer Name): laut, nie ein stilles 0 → 0, das jeden Sprung verschluckt
    if (!(s.dc > 0 && s.dreiecke > 0)) throw new Error(`folge: der Zähler des Renderers gibt keine Arbeit je Bild (Zeichen-Aufrufe ${s.dc}, Dreiecke ${s.dreiecke})`);
    // der Median ist der EINE Rang (welt-boot `rang`), nie ein Griff von Hand in die Reihe
    return { bruch: s.bruch, wurf: s.wurf, ms: +rang(s.takte).toFixed(1), dc: Math.round(s.dc), dreiecke: Math.round(s.dreiecke), klassen: s.klassen, zensusMs: s.zensusMs, offen: s.offen, sprossen: s.sprossen || [], blick: s.blick || null, bruchSeit: s.bruchSeit, t: s.t }; // prettier-ignore
};
// DAS BILD LEBT ODER IST TOT (fluss 8, Schöpfer 5.12. ≈ 00:00: „die werkbank der gtx1050 sicher seit 10min schwarz“ — die Tür der
// 4490 antwortete, `/akt` sagte `tot: null`, kein Log trug eine Zeile, der Schöpfer war das erste Messgerät): eine Tür, die antwortet,
// ist nicht gesund, solange die Seite kein Bild liefert. Der Herzschlag der Tür (`BILD_PULS.alleMs`) liest je Schlag EINEN Wert der
// Seite ohne Pixel und ohne Warten auf ein Bild (`BILD_PULS_SEITE`): den Zähler der Bilder (`renderer.info.render.calls`, er zählt
// jedes `render()` und fällt nie), die Zeichen-Rufe des letzten Bilds (`drawCalls` — `autoReset` ist aus, `_loopRender` setzt ihn je
// gezeichnetem Bild zurück, er trägt also immer das letzte ganze Bild), Ladeschirm, Welt-Wechsel am Ort, Loop, Sichtbarkeit, Gerät.
// `bildUrteil` (rein): steht der Zähler bei bereiter Welt `standMs`, zeichnet das Bild 0 Rufe so lange, antwortet die Seite so lange
// nicht oder ist das Gerät verloren → tot mit Grund; ein Ladeschirm ist kein totes Bild, er hat seine eigene Frist (Laden `ladeMs`,
// Welt-Wechsel am Ort `tauschMs`); ein Akt an der Tür, die Heilung und eine Welt ohne `folge --lebt` ruhen gewollt (der Zähler zählt
// neu). Gemeldet wird spätestens `standMs + alleMs` = 30 s nach dem letzten Bild.
// Quelle: Kubernetes „Configure Liveness, Readiness and Startup Probes“ — Liveness fängt den Prozess, der läuft, aber nicht vorankommt (periodSeconds 10 · failureThreshold 3); Startup deckt das Hochfahren (30 × 10 = 300 s), erst danach urteilt Liveness
const BILD_PULS = Object.freeze({ alleMs: 10000, standMs: 20000, tauschMs: 120000, ladeMs: 300000, evalMs: 1500, kreisMs: 600000 });
// DIE HEILUNG KREIST (rein): heilte der Schlag dieselbe Welt schon binnen `kreisMs` (zwei Ladefristen), lädt er sie nicht erneut
const heilKreist = (geheilt, jetzt) => geheilt != null && jetzt - geheilt < BILD_PULS.kreisMs;
const BILD_PULS_SEITE = `(() => { const r = window.anazhRealm, st = r && r.state, R = st && st.renderer, herkunft = Math.round(performance.timeOrigin);
if (typeof THREE === "undefined" && document.readyState !== "loading") return { herkunft, gebrochen: "THREE fehlt nach dem Laden der Seite (vendor/three-bootstrap.js lud nicht)" };
if (!R || !R.info || !R.info.render) return { herkunft, nein: "der Stamm lebt nicht" };
return { herkunft, bilder: R.info.render.calls, rufe: R._isHeadlessNull ? null : R.info.render.drawCalls, bereit: st.rendererReady === true, lade: typeof r._ladeschirmSteht === "function" && r._ladeschirmSteht(), tausch: !!r._weltTausch, loop: typeof R.getAnimationLoop === "function" ? !!R.getAnimationLoop() : null, verloren: !!st._deviceLost, verdeckt: document.visibilityState === "hidden", leistung: typeof r._leistung === "function" ? r._leistung() : null }; })()`; // prettier-ignore
// `bildUrteil(vor, s, z)` → { stand, tot, ruht, bild }: `vor` der Stand des letzten Schlags (null beim ersten), `s` die Antwort der
// Seite (null: keine binnen `evalMs`), `z` = { jetzt, ruht } (ruht: der Grund der gewollten Ruhe oder null)
function bildUrteil(vor, s, z) {
    const P = BILD_PULS, j = z.jetzt, sek = (ms) => Math.round(ms / 1000); // prettier-ignore
    const v = vor || { herkunft: null, bilder: null, seit: j, antwort: j, lade: null, leer: null };
    const bild = (n, tot) => ({ bilder: n.bilder, rufe: s && s.rufe != null ? s.rufe : null, seitS: sek(j - n.seit), lade: n.lade ? sek(j - n.lade) : null, tot }); // prettier-ignore
    if (z.ruht) {
        const n = { ...v, herkunft: s ? s.herkunft : v.herkunft, bilder: s ? s.bilder : v.bilder, seit: j, antwort: j, lade: null, leer: null }; // prettier-ignore
        return { stand: n, tot: null, ruht: z.ruht, bild: { ...bild(n, null), ruht: z.ruht } };
    }
    if (!s) {
        // DIE STUMME SEITE, DIE LÄDT (Koordinator 5.12., OMEN 4851 00:45: Nami lud nach dem Umstellen, der Haupt-Faden stand 22 s, der
        // Schlag lud sie neu): sagte die Seite zuletzt „ich lade“ (`v.lade`) oder endete eben ein Akt, der die Welt änderte (`z.aktEnde`:
        // Umstellen, Neu-Laden, Tausch, Heilung — die Tür weiß es selbst), gilt für ihr Schweigen die Frist des Ladens, nicht die des Bilds
        const laedt = v.lade != null || (z.aktEnde != null && v.antwort - z.aktEnde < P.ladeMs); // ihre letzte Antwort fiel ins Laden
        const frist = laedt ? P.ladeMs : P.standMs;
        const tot = j - v.antwort >= frist ? `die Seite antwortet seit ${sek(j - v.antwort)} s nicht (der Haupt-Faden steht${laedt ? `, Frist des Ladens ${sek(frist)} s` : ""})` : null; // prettier-ignore
        return { stand: v, tot, ruht: null, bild: bild(v, tot) };
    }
    const neu = s.herkunft !== v.herkunft;
    const lief = neu || (Number.isFinite(s.bilder) && s.bilder > v.bilder);
    const n = { herkunft: s.herkunft, bilder: s.bilder, antwort: j, seit: lief ? j : v.seit, lade: null, leer: neu ? null : v.leer };
    if (s.verloren) return { stand: n, tot: "das Gerät der GPU ist verloren (device lost) — kein Bild kommt mehr", ruht: null, bild: bild(n, "device lost") }; // prettier-ignore
    // eine geladene Seite ohne Motor lädt nie mehr fertig: kein Ladeschirm, keine Frist — tot beim ersten Schlag
    if (s.gebrochen) return { stand: n, tot: `${s.gebrochen} — die Welt kommt nie an`, ruht: null, bild: bild(n, s.gebrochen) }; // prettier-ignore
    if (s.nein || s.lade || s.tausch || !s.bereit) {
        n.lade = v.lade != null && !neu ? v.lade : j;
        n.seit = j;
        const frist = s.tausch ? P.tauschMs : P.ladeMs;
        const was = s.nein || (s.tausch ? "der Welt-Wechsel am Ort steht" : s.lade ? "der Ladeschirm steht" : "der Renderer ist nicht bereit");
        const tot = j - n.lade >= frist ? `${was} seit ${sek(j - n.lade)} s (Frist ${sek(frist)} s) — die Welt kommt nicht an` : null; // prettier-ignore
        return { stand: n, tot, ruht: null, bild: bild(n, tot) };
    }
    if (v.lade != null) n.seit = j; // der Ladeschirm fiel eben: die Frist des Bilds zählt ab hier
    // ein Bild ohne einen Zeichen-Ruf bei bereiter Welt (schwarz): es zählt ab dem ersten Schlag, der es sah
    n.leer = s.rufe === 0 ? (n.leer != null ? n.leer : lief ? j : null) : null;
    const warum = s.verdeckt ? "der Tab der Welt ist verdeckt — requestAnimationFrame steht" : s.loop === false ? "der Spiel-Loop ist aus, obwohl die Welt lebt" : "der Loop läuft, die Seite zeichnet nicht"; // prettier-ignore
    const tot =
        j - n.seit >= P.standMs
            ? `kein neues Bild seit ${sek(j - n.seit)} s bei bereiter Welt (${s.bilder} Bilder) — ${warum}`
            : n.leer != null && j - n.leer >= P.standMs
              ? `das Bild zeichnet seit ${sek(j - n.leer)} s 0 Zeichen-Rufe bei bereiter Welt (schwarz, ${s.bilder} Bilder)`
              : null;
    return { stand: n, tot, ruht: null, bild: bild(n, tot) };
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
// DIE WELT IST BEREIT FÜR DEN STAND (Koordinator 4.12. 17:17: nach dem Neu-Laden von phyto hielt der Stand-Akt der Folge — Akt 38,
// ein eval — die Tür 60 s und fiel an ihrer Frist, die Welt stand ab 17:18; der Streifen „DIE WELT STEHT NICHT MEHR“ blieb stehen und
// ein Macher hielt ihn für wahr): die Folge wartet VOR dem Akt in Lese-Rufen im Takt (`/lesen`, an der Tür vorbei), bis der Stamm
// lebt, das Buch da ist und ein Bild der lebenden Welt unter FOLGE_BEREIT.bildMs dauert — 45 Mess-Takte passen dann in die Frist der
// Tür. Wer länger als `sagMs` wartet, steht EINMAL im Log; nach `maxMs` gibt die Welt keinen Stand (beim Grund), ohne einen Halter
const FOLGE_BEREIT = Object.freeze({ bildMs: 900, alleMs: 2000, sagMs: 60000, maxMs: 600000 });
const FOLGE_BEREIT_SEITE = `const r = window.anazhRealm;
if (!r || typeof r._gameLoopTick !== "function" || !r.state || !r.state.renderer) return { nein: "der Stamm lebt nicht" };
if (r._bepflanzungWartet && r._bepflanzungWartet()) return { nein: "das Buch fehlt" };
if (r._ladeschirmSteht()) return { nein: "der Ladeschirm steht" };
if (!window.__weltLebt) return { ms: 0 };
const a = performance.now(); await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
const ms = Math.round((performance.now() - a) / 2);
return ms > ${FOLGE_BEREIT.bildMs} ? { nein: "ein Bild der lebenden Welt dauert " + ms + " ms" } : { ms };`;
async function folgeBereit(lies = (code) => leseRuf(code), uhr = () => Date.now(), warte = sleep, sag = console.log, bereit = WELT_BEREIT) {
    const t0 = uhr();
    let grund = "keine Antwort", gesagt = false; // prettier-ignore
    for (;;) {
        const a = await lies(FOLGE_WELT_SEITE).catch((e) => ({ fehler: String((e && e.message) || e) }));
        const e = a && a.ergebnis;
        weltSteht(bereit, e, uhr(), (z) => sag(`FOLGE ${new Date().toTimeString().slice(0, 5)}: ${z}`));
        if (e && !e.nein) return { wartMs: uhr() - t0, bildMs: e.ms };
        grund = (e && e.nein) || (a && a.fehler) || grund;
        if (!gesagt && uhr() - t0 >= FOLGE_BEREIT.sagMs) (gesagt = true), sag(`FOLGE ${new Date().toTimeString().slice(0, 5)}: der Stand wartet auf die Welt seit ${Math.round((uhr() - t0) / 1000)} s — ${grund} (Lese-Rufe, keine Tür)`); // prettier-ignore
        if (uhr() - t0 >= FOLGE_BEREIT.maxMs) throw new Error(`folge: die Welt wird binnen ${FOLGE_BEREIT.maxMs / 1000} s nicht bereit für den Stand — ${grund}`); // prettier-ignore
        await warte(FOLGE_BEREIT.alleMs);
    }
}
// DIE WELT TRÄGT IHREN RING (Koordinator 4.12. (8b)): eine Welt ist JUNG, bis sie bereit ist (FOLGE_BEREIT_SEITE) und danach
// `ringMs` lebte — so lange sammelt die Folge neu ladende Köpfe; ab `maxMs` nach ihrem Laden ist keine Welt mehr jung (keine Landung
// wartet ewig auf eine Welt, die nie bereit wird). `folgeJung(bereit, sag, lies, jetzt)` → null (sie trug ihn, oder ihr Alter ist
// unbekannt — nie hält ein Lese-Fehler eine Landung) oder der Satz, bis wann sie sammelt (stabil je Welt: die Zeile steht EINMAL)
const FOLGE_SAMMEL = Object.freeze({ ringMs: 60000, maxMs: 600000 });
const FOLGE_WELT_SEITE = `const g = await (async () => { ${FOLGE_BEREIT_SEITE} })(); return { herkunft: Math.round(performance.timeOrigin), ...g };`; // prettier-ignore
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
    if (gesehen) sag(`die Welt steht nach ${Math.round((jetzt - e.herkunft) / 1000)} s (Laden ${new Date(e.herkunft).toTimeString().slice(0, 8)} → bereit: Buch da, Ladeschirm weg, ein Bild ≤ ${FOLGE_BEREIT.bildMs} ms)`); // prettier-ignore
}
async function folgeJung(bereit, sag, lies = (code) => leseRuf(code), jetzt = () => Date.now()) {
    const a = await lies(FOLGE_WELT_SEITE).catch(() => null);
    const e = a && a.ergebnis;
    if (!e || !Number.isFinite(e.herkunft)) return null;
    const um = (t) => new Date(t).toTimeString().slice(0, 8);
    weltSteht(bereit, e, jetzt(), sag);
    if (jetzt() - e.herkunft >= FOLGE_SAMMEL.maxMs) return null;
    const b = bereit.get(e.herkunft);
    if (!b) return `die Welt (geladen ${um(e.herkunft)}) ist noch nicht bereit — sie lädt neu, sobald sie ihren Ring trug, spätestens ${um(e.herkunft + FOLGE_SAMMEL.maxMs)}`; // prettier-ignore
    return jetzt() - b >= FOLGE_SAMMEL.ringMs ? null : `die Welt trägt ihren Ring für die Tafel bis ${um(b + FOLGE_SAMMEL.ringMs)}`;
}
// EINE WELT OHNE STAND (rein): der Wurf des Stands als Wert, und das Wort der Folge dazu — nach der Landung kein Stand: ROT beim
// Namen (neu gebrochen oder weiter gebrochen); vorher keiner, jetzt einer: GEHEILT (kein Vergleich von Zeit und Arbeit — es gibt
// kein Vorher); beide stehen: null, das Urteil an Zeit und Arbeit fährt
// ZWEI FENSTER GLEICHEN SICH (rein): die Arbeit am Schirm steht (Zeichen-Aufrufe und Dreiecke je ≤ 3 %) und die Bildzeit fällt nicht
// mehr (≤ 20 % auseinander) — die Welt baut nicht mehr. Höchstens FOLGE_RUHE_FENSTER Fenster (je 45 Takte) wartet die Folge darauf
const FOLGE_RUHE_FENSTER = 24;
const folgeRuhig = (a, b) => Math.abs(b.dreiecke - a.dreiecke) <= 0.03 * a.dreiecke && Math.abs(b.dc - a.dc) <= 0.03 * a.dc && Math.abs(b.ms - a.ms) <= 0.2 * Math.max(a.ms, b.ms);
const folgeOhneStand = (e) => ({ fehlt: String((e && e.message) || e).replace(/^folge: /, "").slice(0, 260) });
const folgeSteht = (vorFehlt, nachFehlt) =>
    nachFehlt
        ? { rot: `${vorFehlt ? "die Welt steht weiter nicht" : "DIE WELT STEHT NICHT MEHR"} — ${nachFehlt}` }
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
const folgeStreifen = (o) => {
    if (!o.rot.length) return o.tat.length > 1 ? null : undefined;
    const stand = o.rot.find((x) => FOLGE_STAND_ROT.test(x));
    // EIN SATZ (fluss 25; Meister 5.12.: die Leiste stand zweizeilig mit Betreff und Gruppen-Liste): der Täter als Hash und Autor, die
    // erste rote Zeile bis zu ihrem ersten Glied — die ganze Zeile steht im Log der Folge
    const wer = stand ? `${FOLGE_STAND_TAETER} (Zug auf ${o.ziel.slice(0, 8)})` : ((o.taeter || [])[0] || o.landungen[0] || o.ziel.slice(0, 8)).split(" ").slice(0, 2).join(" ").replace(/:$/, ""); // prettier-ignore
    const satz = (stand || o.rot[0]).replace(/ · Täter-Kopf .*$/, "").replace(/^Bruch-Buch: /, "").split(" · ")[0];
    return `FOLGE ROT · ${wer} · ${satz.length > 120 ? satz.slice(0, 119) + "…" : satz}`;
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
    return { kopf, zeile, um, geraet, port };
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
        .map((x) => ({ kopf: String(x.kopf), zeile: String(x.zeile || "").slice(0, 200), um: x.um, geraet: String(x.geraet || "?").slice(0, 40), port: Number(x.port) || null })); // prettier-ignore
}
// rein: Wunden (eigene und fremde) × die Bäume des Blatts (je Baum `gelandet` [{ h }]) → die Wunden an einem Kopf eines Baums dieses
// Geräts, je mit `baum`, `h` und `getragen` (das erste Tragen, nachgeführt in `getragen`: Map Schlüssel → ms)
function wundenAmTaeter(wunden, baeume, getragen, jetzt) {
    const aus = [];
    for (const w of wunden)
        for (const [baum, B] of Object.entries(baeume || {})) {
            const k = (B.gelandet || []).find((g) => g.h.startsWith(w.kopf) || w.kopf.startsWith(g.h));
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
// DIE WELT KOMMT ZUR RUHE (`stand` gibt je Ruf ein Fenster): Fenster um Fenster, bis eines seinem Vorgänger gleicht (`folgeRuhig`);
// die Stimme der Welt zählt über ALLE Fenster — eine Zeile des Bruch-Buchs oder ein Wurf des ersten Fensters geht nicht verloren.
// Kein Stand → { fehlt }; sonst der Stand des letzten Fensters mit `fenster` (wie viele) und `ruhig` (kam sie zur Ruhe)
async function folgeRuhe(stand) {
    let s = await stand().catch(folgeOhneStand);
    let fenster = 1;
    let ruhig = false;
    for (; !s.fehlt && !ruhig && fenster < FOLGE_RUHE_FENSTER; fenster++) {
        const n = await stand().catch(folgeOhneStand);
        if (n.fehlt) return n;
        ruhig = folgeRuhig(s, n);
        // die Zeilen ALLER Fenster, je Zeile ihr erstes Sehen (`bruchSeit` bleibt an seiner Zeile — `stimmeSteht` liest es je Index)
        const seit = new Map();
        for (const x of [s, n]) (x.bruch || []).forEach((b, i) => seit.has(b) || seit.set(b, Array.isArray(x.bruchSeit) ? x.bruchSeit[i] : null)); // prettier-ignore
        s = { ...n, bruch: [...seit.keys()], bruchSeit: [...seit.values()], wurf: n.wurf || s.wurf };
    }
    return s.fehlt ? s : { ...s, fenster, ruhig };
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
    if (git(["merge-base", "--is-ancestor", "HEAD", ziel]).status === 0) return null;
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
            const m = treiber
                ? require("child_process").spawnSync(
                      treiber.replace(/%([OABPL])/g, (_, c) => ({ O: `"${f[0]}"`, A: `"${f[1]}"`, B: `"${f[2]}"`, P: `"${pfad}"`, L: "7" })[c]), // prettier-ignore
                      { shell: true, cwd: git(["rev-parse", "--show-toplevel"]).stdout.trim(), encoding: "utf8" }
                  )
                : git(["merge-file", "-p", "--quiet", f[1], f[0], f[2]]);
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
            const blobZiel = git(["rev-parse", "-q", "--verify", `${ziel}:${d}`]).stdout.trim();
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
// DIE RÜCKBAU-WAND AN JSON LIEST SCHLÜSSEL, NIE ZEILEN (fluss 24; Fund des OMEN 5.12.: `recipes.json` ist EINE Zeile — jede neue Prägung
// „nahm“ die Zeile der fremden Landung b26deffb, deren Werte sie trug; das OMEN landete mit `--nimmt` und prüfte je Schlüssel von Hand).
// Rein: `fassungen` [{ kopf, text }] — die Basis (kopf null), dann je Landung an der Datei bis zur Linie, alt nach neu; `kopfText` der Stand
// des Machers. Ein Blatt (Pfad → Wert) fällt zurück, wenn eine Landung es setzte, die Linie es trägt und der Kopf wieder den Wert davor
// trägt — ein Schlüssel, den der Macher ANDERS setzt, ist seine Entscheidung, kein Rückbau. → [{ datei, kopf, schluessel }]
// Band: der dreiseitige Abgleich je Schlüssel (git merge-file auf Zeilen, jsondiffpatch und RFC 6902 auf Pfaden) — die Einheit des
// Konflikts ist die Einheit der Bedeutung, hier der Pfad
const jsonBlaetter = (v, p = "", aus = new Map()) => {
    if (v && typeof v === "object" && Object.keys(v).length) for (const k of Object.keys(v)) jsonBlaetter(v[k], p ? `${p}.${k}` : k, aus);
    else aus.set(p, JSON.stringify(v));
    return aus;
};
function landeJsonZurueck(datei, fassungen, kopfText) {
    const B = fassungen.map((f) => (f.text == null ? new Map() : jsonBlaetter(JSON.parse(f.text))));
    const gesetzt = new Map(); // Pfad → { kopf, alt, neu } der letzten Landung, die ihn bewegte
    for (let i = 1; i < B.length; i++)
        for (const p of new Set([...B[i - 1].keys(), ...B[i].keys()])) if (B[i - 1].get(p) !== B[i].get(p)) gesetzt.set(p, { kopf: fassungen[i].kopf, alt: B[i - 1].get(p), neu: B[i].get(p) }); // prettier-ignore
    const L = B[B.length - 1], H = jsonBlaetter(JSON.parse(kopfText)); // prettier-ignore
    return [...gesetzt].filter(([p, w]) => L.get(p) === w.neu && H.get(p) !== w.neu && H.get(p) === w.alt).map(([p, w]) => ({ datei, kopf: w.kopf, schluessel: p })); // prettier-ignore
}
// das Urteil über die Betreffe (rein): je Kopf des Schubs eine Zahl, kein Siegel-Wort, keine Marke der vollen Batterie
function landeBetreff(betreffe, siegel) {
    const aus = [];
    for (const b of betreffe) {
        const s = siegel(b);
        if (s) aus.push(`„${b.slice(0, 60)}“ trägt das Siegel-Wort „${s}“ (BETRIEBSGESETZ 1)`);
        if (!/\d/.test(b)) aus.push(`„${b.slice(0, 60)}“ trägt keine Zahl (vorher → nachher)`);
        if (LANDE.marke.test(b)) aus.push(`„${b.slice(0, 60)}“ trägt ${b.match(LANDE.marke)[0]} — die Batterie fährt der Zug, nie der Kopf`);
    }
    return aus;
}
// DIE VORAUSSETZUNGEN DES TAKTS (rein; fluss 22, Fund der GTX: ein frischer Arbeitsbaum ohne `node_modules` fiel im Takt mit
// MODULE_NOT_FOUND und sagte nur „ROT im Takt“): ein Rot nennt seine Ursache dort, wo der Macher sie behebt — je fehlender
// Voraussetzung EINE Zeile mit dem Handgriff, der sie herstellt, VOR dem Kopf. `ist`: { dateien: Set der vorhandenen Pfade unter
// dem Baum, hooksPath, haupt: der Hauptbaum des Klons (seine `node_modules` tragen die anderen Bäume als Verknüpfung) }
const LANDE_TAKT_BRAUCHT = Object.freeze([
    ["node_modules/prettier/bin/prettier.cjs", "Prettier"],
    ["node_modules/eslint/bin/eslint.js", "Lint (eslint)"],
    ["node_modules/acorn/package.json", "diag-atlas und der Stamm-Leser (acorn)"],
]);
function landeVoraussetzungen(ist) {
    const aus = [];
    const fehlt = LANDE_TAKT_BRAUCHT.filter(([d]) => !ist.dateien.has(d)).map(([, was]) => was);
    if (fehlt.length)
        aus.push(`dem Baum fehlt node_modules für ${fehlt.join(", ")} — der Takt fiele mit MODULE_NOT_FOUND. Handgriff: ${ist.haupt ? `\`New-Item -ItemType Junction -Path node_modules -Target "${ist.haupt}\\node_modules"\` (PowerShell, im Baum; wie die anderen Bäume des Klons)` : "`npm ci`"}`); // prettier-ignore
    if (ist.hooksPath !== "scripts/hooks" || !ist.dateien.has("scripts/hooks/pre-push"))
        aus.push(`der Takt im Schub ist aus (core.hooksPath „${ist.hooksPath || "leer"}“${ist.dateien.has("scripts/hooks/pre-push") ? "" : ", scripts/hooks/pre-push fehlt"}) — der Schub ginge ungeprüft. Handgriff: \`git config core.hooksPath scripts/hooks\``); // prettier-ignore
    return aus;
}
// das verlorene Rennen um die Linie (rein): die Zeile von git, die sagt, ein anderer schob zuerst
// eine Runde kostet seit dem Urteil nach Inhalt Sekunden (fluss 27), darum fünf statt drei
const LANDE_RENNEN = 5;
// ein RENNEN ist nur, was die Linie abweist — nie ein Haken (pre-push), der rot hält (bis hier war `[rejected]` eine Zeichen-Klasse
// und jeder Fehler ein Rennen: der rote Takt schob dreimal). Der Haken, der die Linie weiter fand und den Kopf umstellte
// (scripts/hooks/pre-push.cjs `umstellen`), meldet ein Rennen (fluss 27, GTX 6.12.: „HAKEN: umgestellt auf die Linie … schiebe neu“
// hieß rot, der Macher rief `lande` neu, jeder Ruf ≈ 4 min)
const landeRennen = (fehler) => {
    const s = String(fehler || "");
    if (/HAKEN: (?:umgestellt auf die Linie|die Linie ging weiter)/.test(s)) return true;
    return /cannot lock ref|fetch first|non-fast-forward|\[rejected\]|failed to update ref/i.test(s) && !/HAKEN|hook declined|pre-push/i.test(s);
};
// DIE GLIEDER DER BÜCHER DES SCHUBS (fluss 25, `landeBefehl` (c')): der Glieder-Läufer im Baum über genau diese Bücher, sein Urteil
// (artifacts/glieder-lauf/nerv-letzt.json) als { rot: [cmd], zeilen: [Zeile], ungeurteilt: [cmd], zeile }. DAS URTEIL DER LANDUNG IST
// GANZ (fluss 26; Kopf 85f244f2 6.12. 01:39: der Nerv feuerte 24 von 97 Gliedern unter seiner Lebensfrist, 68 standen aufgeschoben und
// hielten nicht — darunter diag-wetter-wache --quelle, das die Folge danach rot nannte): `lande:<bücher>` feuert JEDES berührte Glied
// (glieder-lauf `NERV_LANDE_GRENZE_MS`), und ein Glied, das nicht geurteilt wurde, ist kein Grün
function landeGlieder(buecher, baum) {
    const t = Date.now();
    if (!buecher.length) return { rot: [], zeilen: [], ungeurteilt: [], zeile: "LANDE · Glieder: der Schub trägt kein Buch" };
    const k = require("child_process").spawnSync(process.execPath, ["scripts/glieder-lauf.cjs", "nerv:glieder", "--nerv", "lande:" + buecher.join(",")], { cwd: baum, encoding: "utf8", timeout: GL().NERV_LANDE_GRENZE_MS + 15000, windowsHide: true, maxBuffer: 1 << 26 }); // prettier-ignore
    let u = null;
    try {
        const d = path.join(baum, "artifacts", "glieder-lauf", "nerv-letzt.json");
        if (fs.statSync(d).mtimeMs >= t) u = JSON.parse(fs.readFileSync(d, "utf8"));
    } catch {}
    const s = ((Date.now() - t) / 1000).toFixed(1);
    if (!u) return { rot: [], zeilen: [], ungeurteilt: [`der Glieder-Läufer schrieb kein Urteil (Ausgang ${k.status}${k.error ? ", " + k.error.message : ""})`], zeile: `LANDE · Glieder: kein Urteil nach ${s} s` }; // prettier-ignore
    const ungeurteilt = [...new Set([...(u.grenze || []), ...(u.offen || [])])];
    const schranke = u.schranke || [];
    const zeile = `LANDE · Glieder der ${buecher.length} Bücher: ${u.gefeuert} von ${u.von} feuerten in ${s} s${u.inhalt ? ` (${u.inhalt} davon aus dem Inhalt, ohne Lauf)` : ""} — ${(u.rot || []).length} rot${ungeurteilt.length ? `, ${ungeurteilt.length} NICHT geurteilt (${u.ende || "?"}: ${ungeurteilt.slice(0, 4).map(grenzName).join(", ")}${ungeurteilt.length > 4 ? " …" : ""})` : ""}${schranke.length ? ` · ${schranke.length} brauchen die stehende Welt (${schranke.slice(0, 3).map(grenzName).join(", ")}) — sie urteilt die Batterie am main` : ""}`; // prettier-ignore
    return { rot: (u.rot || []).map((x) => x.cmd), amKopf: new Map((u.rot || []).map((x) => [x.cmd, { code: x.ausgang, aus: x.aus || x.worte.join("\n") }])), zeilen: nervZeilen({ rot: u.rot || [] }), ungeurteilt, ende: u.ende || null, zeile }; // prettier-ignore
}
// DIE ROTEN SÄTZE EINES GLIEDS (rein): jede Zeile mit ❌ oder ROT und seine letzten Worte (`nervWorte`), ohne Zeilennummern und Dauern —
// derselbe Befund an der Linie und am Kopf ist derselbe Satz, auch wenn der Kopf Zeilen darüber einfügte; eine Zahl im Befund bleibt
const landeRotSaetze = (aus) => {
    const roh = String(aus || "").split(/\r?\n/).filter((z) => /❌|(?<![A-Za-zÄÖÜäöüß])ROT(?![A-Za-zÄÖÜäöüß])/.test(z));
    return new Set([...roh, ...GL().nervWorte(aus)].map((z) => z.replace(/([\w.-]+):\d+(?:[:,]\d+)*/g, "$1:#").replace(/\b\d+(?:[.,]\d+)?\s?(?:ms|s)\b/g, "# s").replace(/\s+/g, " ").trim()).filter(Boolean)); // prettier-ignore
};
// DAS EIGENE ROT (rein; fluss 26 — `--trotz` fiel: bis hier nahm der Macher ein Rot als „fremd“ von Hand, und ein eigenes kam mit
// durch, sobald ein fremdes daneben stand): je rotem Glied { cmd, h: {code, aus} am Kopf, l: {code, aus} an der Linie | null } → das
// Rot ist EIGEN, wenn die Linie nicht lief, grün ist oder der Kopf einen roten Satz trägt, den die Linie nicht trägt; sonst stand es
// beweisbar schon VOR dem Kopf an der Linie (fremd) → { eigen: [{ cmd, saetze }], fremd: [cmd] }
function landeEigenesRot(je) {
    const eigen = [];
    const fremd = [];
    for (const { cmd, h, l } of je) {
        if (!h || h.code === 0) continue; // am Kopf im Gegenlauf grün: kein Rot (der Nerv sah eines, das nicht steht)
        const H = [...landeRotSaetze(h.aus)];
        if (!l || l.code === 0) eigen.push({ cmd, saetze: H.slice(-2), linie: l ? "grün an der Linie" : "an der Linie nicht gelaufen" });
        else {
            const L = landeRotSaetze(l.aus);
            const neu = H.filter((z) => !L.has(z));
            if (neu.length) eigen.push({ cmd, saetze: neu.slice(-2), linie: "rot an der Linie, der Kopf trägt neue Sätze" });
            else fremd.push(cmd);
        }
    }
    return { eigen, fremd };
}
// DER GEGENLAUF (fluss 26): die roten Glieder an der Linie (ihr Text am Kopf steht im Urteil der Landung), im selben Baum mit demselben Läufer — der Baum steht für den Lauf
// an der Linie (`checkout --detach`) und kehrt zu seinem Zweig zurück. Kosten nur am Rot: ein grüner Schub läuft nie zweimal
async function landeGegenlauf(cmds, amKopf, linie, zweig) {
    // dieselbe Bedingung wie am Kopf: das Feld jedes Reflexes (package.json `reflexe` des Stands) wird mitgeschrieben und geprüft —
    // ohne sie hieß ein REFLEX-FELD-Rot der Linie „grün an der Linie“ (die eigene Landung 6.12. 02:46: 13 Falsch-Eigen an haushalt.cjs)
    const lauf = async (c) => {
        const felder = GL().reflexFelder(jsonLesen("package.json").reflexe);
        const fdir = fs.mkdtempSync(path.join(require("os").tmpdir(), "gegenlauf-"));
        try {
            return await GL().lauf(c, { faeden: Math.min(GL().NERV_LANDE_FAEDEN, c.length), still: true, feld: fdir, feldNur: felder, felder, schluessel: GL().urteilSchluessel(GL().inhaltStand(null, root), felder), rotAusInhalt: true }); // prettier-ignore
        } finally {
            fs.rmSync(fdir, { recursive: true, force: true });
        }
    };
    const h = { erg: cmds.map((c) => amKopf.get(c)) }; // der Text am Kopf steht im Urteil der Landung (glieder-lauf `aus`)
    // DAS URTEIL DER LINIE LIEGT EINMAL JE GERÄT (fluss 27; die Nacht 6.12.: 9 fremde Rote an jeder Landung, jeder Macher lief sie im
    // eigenen Baum nach, 78–97 s je Landung): der Inhalt der Linie ohne Auschecken — hat ein Baum dieses Geräts (ein Macher, die
    // Folge der Meister-Welt) das Glied an diesem Inhalt schon geurteilt, liest der Gegenlauf es; nur der Rest läuft
    const ausInhalt = (() => {
        try {
            const st = GL().inhaltStand(linie, root);
            const sk = GL().urteilSchluessel(st, GL().reflexFelder(JSON.parse(gitRuf("show", `${linie}:package.json`).stdout).reflexe));
            return cmds.map((c) => { const u = GL().urteilLesen(sk(c)); return u && u.cmd === c ? { code: u.code, aus: u.aus } : null; }); // prettier-ignore
        } catch {
            return cmds.map(() => null);
        }
    })();
    if (ausInhalt.every(Boolean)) {
        console.log(`LANDE · Gegenlauf: alle ${cmds.length} roten Glieder an der Linie ${linie.slice(0, 8)} sind am Gerät schon geurteilt (aus dem Inhalt, kein Auschecken)`); // prettier-ignore
        return cmds.map((cmd, i) => ({ cmd, h: h.erg[i], l: ausInhalt[i] }));
    }
    const co = gitRuf("checkout", "-q", "--detach", linie);
    if (co.status !== 0) return cmds.map((cmd, i) => ({ cmd, h: h.erg[i], l: null }));
    let l = null;
    try {
        l = await lauf(cmds);
    } finally {
        const z = gitRuf("checkout", "-q", zweig);
        if (z.status !== 0) console.error(`LANDE · der Baum steht an der Linie ${linie.slice(0, 8)} und kehrt nicht zu ${zweig} zurück: ${gitZeile(z)} — \`git checkout ${zweig}\``); // prettier-ignore
    }
    return cmds.map((cmd, i) => ({ cmd, h: h.erg[i], l: l ? l.erg[i] : null }));
}
async function landeBefehl() {
    const t0 = Date.now();
    const BETRIEB = require("./diag-betriebsgesetz.cjs");
    const g = (...a) => gitRuf(...a);
    const rot = (z) => (console.error(`LANDE ROT · ${z} — nichts gelandet (${((Date.now() - t0) / 1000).toFixed(1)} s)`), process.exit(1)); // prettier-ignore
    const autor = opt("--autor", process.env.WERKBANK_AUTOR || "");
    if (!autor) rot("der Macher trägt keinen Namen — WERKBANK_AUTOR=<name>");
    const gemein = g("rev-parse", "--path-format=absolute", "--git-common-dir").stdout.trim();
    const vor = landeVoraussetzungen({
        dateien: new Set(["scripts/hooks/pre-push", ...LANDE_TAKT_BRAUCHT.map(([d]) => d)].filter((d) => fs.existsSync(path.join(root, d)))), // prettier-ignore
        hooksPath: g("config", "--get", "core.hooksPath").stdout.trim(),
        haupt: gemein && path.resolve(path.dirname(gemein)) !== path.resolve(root) ? path.resolve(path.dirname(gemein)) : null, // der Hauptbaum selbst: `npm ci`
    });
    if (vor.length) rot(vor.join(" | "));
    const zweig = g("symbolic-ref", "--short", "-q", "HEAD").stdout.trim();
    if (!zweig) rot("der Baum steht auf keinem Zweig (losgelöster Kopf)");
    const iM = argv.indexOf("-m");
    // `-m <Betreff>` oder `-F <Datei>` (Betreff und Rumpf, wie git commit -F)
    const iF = argv.indexOf("-F");
    const betreff = iM >= 0 ? String(argv[iM + 1] || "") : iF >= 0 ? String(argv[iF + 1] || "") : "";
    const nimmt = argv.flatMap((x, i) => (argv[i - 1] === "--nimmt" ? [x] : []));
    // (a) der Index wird der Kopf — mit dem Bild dessen, was er trägt (bis hier die Zeile `git diff --cached --stat` im Brief)
    const index = g("diff", "--cached", "--stat").stdout.trim();
    if (betreff && !index) rot("-m ohne Index — `git add` die Dateien des Zugs");
    if (index && !betreff) rot("der Index trägt einen Zug ohne Betreff — `-m \"<Betreff mit Zahl>\"`");
    const offenB = g("diff", "--name-only").stdout.trim();
    if (offenB) rot(`dein Baum trägt Ungesichertes außerhalb des Index (${offenB.split("\n").slice(0, 4).join(", ")}) — nimm es in den Zug (\`git add\`) oder lege es ab, die Linie stellt nur einen sauberen Baum um`); // prettier-ignore
    if (index) {
        console.log(index);
        const c = g("commit", "-q", iM >= 0 ? "-m" : "-F", betreff);
        if (c.status !== 0) rot(`der Kopf entsteht nicht: ${gitZeile(c)}`);
    }
    // die Linie in den eigenen FETCH_HEAD (`--refmap=`: kein Schloss auf dem geteilten Ref)
    const hol = g("fetch", "-q", "--refmap=", "origin", "+refs/heads/welt");
    if (hol.status !== 0) rot(`die Linie kommt nicht: ${gitZeile(hol)}`);
    const L = g("rev-parse", "FETCH_HEAD").stdout.trim();
    const reflog = g("reflog", "show", "--format=%H%x09%ct%x09%gs", zweig).stdout.split("\n").filter(Boolean).map((z) => { const [sha, s, ...m] = z.split("\t"); return { sha, ms: +s * 1000, msg: m.join("\t") }; }); // prettier-ignore
    const roh = landeBasis(reflog, Date.now()) || g("rev-parse", "HEAD").stdout.trim();
    const basis = g("merge-base", roh, L).stdout.trim();
    if (g("merge-base", "--is-ancestor", L, "HEAD").status !== 0) {
        const r = g("-c", "core.editor=true", "rebase", "-q", L);
        if (r.status !== 0) {
            const k = g("diff", "--name-only", "--diff-filter=U").stdout.split("\n").filter(Boolean);
            g("rebase", "--abort");
            rot(`die Linie (${L.slice(0, 8)}) und dein Kopf ändern dieselben Zeilen in ${k.join(", ") || gitZeile(r)} — mische von Hand`);
        }
    }
    const H = g("rev-parse", "HEAD").stdout.trim();
    const koepfe = g("rev-list", `${L}..${H}`).stdout.split("\n").filter(Boolean);
    if (!koepfe.length) rot(`dein Kopf trägt nichts über der Linie (${L.slice(0, 8)})`);
    // (b) fremde Zeilen: was der Unterschied Linie → Kopf wegnimmt, je Zeile ihr Kopf an der Linie
    const eigen = landeEigen(reflog);
    const fremd = new Map();
    for (const z of g("log", "--format=%H%x09%an%x09%s", `${basis}..${L}`).stdout.split("\n").filter(Boolean)) {
        const [sha, an, s] = z.split("\t");
        if (!eigen.has(s)) fremd.set(sha, { autor: (/^([\w-]+):/.exec(s) || [])[1] || an, betreff: s });
    }
    // nur Dateien, die eine fremde Landung berührte UND dein Kopf ändert (die Kosten am Schnitt, nie an der Größe der Datei)
    const [beruehrt, zeilen] = [new Set(), []];
    let jetzt = null;
    for (const z of g("log", "--format=>%H", "--name-only", `${basis}..${L}`).stdout.split("\n").filter(Boolean))
        z.startsWith(">") ? (jetzt = z.slice(1)) : fremd.has(jetzt) && beruehrt.add(z);
    const beideAlle = g("diff", "--name-only", L, H).stdout.split("\n").filter((d) => d && beruehrt.has(d));
    // ein JSON-Buch urteilt je Schlüssel (`landeJsonZurueck`), jedes andere je Zeile (blame); ein JSON, das sich nicht liest, je Zeile
    const fassung = (ref, d) => { const s = g("show", `${ref}:${d}`); return s.status === 0 ? s.stdout : null; }; // prettier-ignore
    const beide = [];
    for (const d of beideAlle) {
        if (!/\.json$/i.test(d)) {
            beide.push(d);
            continue;
        }
        try {
            const koepfeDerDatei = g("log", "--reverse", "--format=%H", `${basis}..${L}`, "--", d).stdout.split("\n").filter(Boolean);
            zeilen.push(...landeJsonZurueck(d, [{ kopf: null, text: fassung(basis, d) }, ...koepfeDerDatei.map((k) => ({ kopf: k, text: fassung(k, d) }))], fassung(H, d) ?? "null")); // prettier-ignore
        } catch {
            beide.push(d);
        }
    }
    // eigener Ruf statt util.promisify: kein-fenster.cjs hüllt execFile, die Hülle trägt die zweiteilige Antwort nicht
    const blame = (cmd, arg, o) => new Promise((ok, nein) => require("child_process").execFile(cmd, arg, o, (e, stdout) => (e ? nein(e) : ok({ stdout }))));
    const je = [];
    for (const block of beide.length ? g("diff", "-U0", "--no-color", "--no-ext-diff", L, H, "--", ...beide).stdout.split(/^diff --git /m).slice(1) : []) { // prettier-ignore
        const datei = (/^--- a\/(.+)$/m.exec(block) || [])[1];
        const L0 = [...block.matchAll(/^@@ -(\d+)(?:,(\d+))? /gm)].map((m) => [+m[1], m[2] == null ? 1 : +m[2]]).filter(([, n]) => n > 0); // prettier-ignore
        // je Datei EIN blame, alle zugleich (ein git-Ruf kostet hier ≈ 0,6 s; nacheinander trug die Gegenprobe 23 s)
        if (datei && L0.length) je.push(blame("git", ["blame", "--porcelain", ...L0.flatMap(([a, n]) => ["-L", `${a},${a + n - 1}`]), L, "--", datei], { cwd: root, maxBuffer: 1 << 28, windowsHide: true }).then((b) => { for (const m of b.stdout.matchAll(/^([0-9a-f]{40}) \d+ \d+/gm)) zeilen.push({ datei, kopf: m[1] }); })); // prettier-ignore
    }
    await Promise.all(je);
    const zurueck = landeFremd(zeilen, fremd, nimmt);
    if (zurueck.length) rot(`dein Stand nähme eine fremde Landung seit deiner Basis ${basis.slice(0, 8)} zurück: ${zurueck.join(" | ")} — hole die Datei von der Linie und setze nur deine Zeilen (bewusst: --nimmt <kopf>)`); // prettier-ignore
    // (d) die Betreffe
    const offen = (() => {
        try {
            const st = JSON.parse(g("show", BETRIEB.KARTE_STAND).stdout);
            return st.sprossen === BETRIEB.KARTE_SPROSSEN && Number.isInteger(st.heute) ? BETRIEB.KARTE_SPROSSEN - st.heute : null;
        } catch {
            return null; // unlesbar zählt als offen (die Wand wird nie still grün)
        }
    })();
    const bf = landeBetreff(g("log", "--format=%s", `${L}..${H}`).stdout.split("\n").filter(Boolean), (s) => BETRIEB.siegelBefund(s, offen)); // prettier-ignore
    if (bf.length) rot(bf.join(" | "));
    if (hat("trocken")) return console.log(`LANDE TROCKEN · ${koepfe.length} Kopf/Köpfe auf ${L.slice(0, 8)} stünden bereit, fremde Zeilen 0 — kein Schub (${((Date.now() - t0) / 1000).toFixed(1)} s)`); // prettier-ignore
    // (c') DIE GLIEDER DER BERÜHRTEN BÜCHER VOR DEM SCHUB (fluss 25; Meister 5.12.: die Glieder feuerten erst an der Folge NACH der
    // Landung, „FOLGE NERV feuert die Glieder der 3 Bücher am Kopf …“, und stadt 3 las „80 nicht abgeurteilte Prüfglieder an der
    // 57-s-Grenze“ nach seinem Schub; Band: Memon et al., ICSE-SEIP 2017 (Google TAP) — vor dem Einreichen laufen die Ziele, die die
    // Änderung erreicht, nach ihm das Ganze): der Glieder-Läufer feuert im EIGENEN Baum genau die Glieder, deren Feld die Bücher des
    // Schubs tragen, JEDES (fluss 26: das Urteil der Landung ist ganz); die Antwort trägt die Wunden vorn. Ein rotes Glied hält den
    // Schub beim Namen, es sei denn, der Gegenlauf an der Linie zeigt es dort mit denselben Sätzen (fremd); ein Glied, das nicht
    // geurteilt wurde, hält ebenso. Dafür fiel der
    // Impuls der Folge nach jeder Landung (er feuerte dieselben Glieder ein zweites Mal, nachdem es zu spät war)
    if (hat("trotz")) console.log("LANDE · --trotz fiel (fluss 26): ein Rot ist fremd nur, wenn es an der Linie selbst rot steht — der Gegenlauf prüft es");
    // DAS URTEIL ÜBER DEM STAND `Lx` (fluss 27): dieselbe Wand an jeder Basis — die Glieder der Bücher Lx..Kopf, ihr Inhalt schon
    // geurteilt (glieder-lauf `urteilSchluessel`) läuft nicht noch einmal; wanderte nur die Basis und berührte die fremde Landung kein
    // Feld, kostet das Neu-Urteil Sekunden
    const urteile = async (Lx) => {
        const buecher = g("diff", "--name-only", Lx, "HEAD").stdout.split("\n").filter(Boolean);
        const gl = landeGlieder(buecher, root);
        console.log(gl.zeile);
        const haelt = gl.ungeurteilt.map((c) => `${grenzName(c)} nicht geurteilt (${gl.ende || "kein Urteil"}) — ein ungeurteiltes Glied ist kein Grün`); // prettier-ignore
        if (gl.rot.length) {
            const t1 = Date.now();
            const urteil = landeEigenesRot(await landeGegenlauf(gl.rot, gl.amKopf, Lx, zweig));
            console.log(`LANDE · Gegenlauf an der Linie ${Lx.slice(0, 8)} (${((Date.now() - t1) / 1000).toFixed(1)} s): ${urteil.eigen.length} eigen, ${urteil.fremd.length} fremd${urteil.fremd.length ? ` — stand schon vor deinem Kopf rot: ${urteil.fremd.map(nervGlied).join(", ")} (sein Täter liest es an der Folge)` : ""}`); // prettier-ignore
            haelt.push(...urteil.eigen.map((x) => `${nervGlied(x.cmd)} (${x.linie}): ${x.saetze.join(" · ").slice(0, 300)}`));
        }
        if (haelt.length) rot(`${haelt.length} Glied${haelt.length > 1 ? "er" : ""} deines Kopfs: ${haelt.join(" | ")} — heile es im Baum`); // prettier-ignore
    };
    await urteile(L);
    // (e) der Schub — der Takt des Hakens fährt die Glieder (c). DAS RENNEN UM DIE LINIE (fluss 25; fluss 27, GTX 6.12.: drei verlorene
    // Rennen in Folge, je 233–265 s): VOR JEDEM Schub die Linie frisch; ging sie weiter, stellt sich der Kopf darüber und urteilt neu —
    // aus dem Inhalt, also nur, was die fremde Landung im Feld eines Glieds bewegte. Ein verlorenes Rennen (git oder der Haken, der
    // umstellte) ist die nächste Runde, höchstens LANDE_RENNEN, jede laut. Band: Uber SubmitQueue (EuroSys 2019) — unabhängige
    // Änderungen (kein gemeinsames Ziel) landen ohne neuen Bau
    let kopfNun = H;
    let Lnun = L;
    let verloren = 0;
    for (let runde = 1; ; runde++) {
        const neu = g("fetch", "-q", "--refmap=", "origin", "+refs/heads/welt");
        if (neu.status !== 0) rot(`die Linie kommt vor dem Schub nicht: ${gitZeile(neu)}`);
        const L2 = g("rev-parse", "FETCH_HEAD").stdout.trim();
        // `Lnun` = die Basis des letzten Urteils; der Haken kann den Kopf schon umgestellt haben (dann steht L2 im Kopf, geurteilt ist er nicht)
        if (L2 !== Lnun) {
            const t2 = Date.now();
            const rb = g("merge-base", "--is-ancestor", L2, "HEAD").status === 0 ? { status: 0 } : g("-c", "core.editor=true", "rebase", "-q", L2);
            if (rb.status !== 0) {
                g("rebase", "--abort");
                rot(`die Linie ging weiter (${L2.slice(0, 8)}) und ändert dieselben Zeilen — mische von Hand`);
            }
            const fremdD = g("diff", "--name-only", Lnun, L2).stdout.split("\n").filter(Boolean);
            console.log(`LANDE · die Linie ging weiter ${Lnun.slice(0, 8)} → ${L2.slice(0, 8)} (${fremdD.length} fremde Dateien) — neu über ihr, Urteil nach Inhalt`); // prettier-ignore
            await urteile(L2);
            console.log(`LANDE · Neu-Urteil über ${L2.slice(0, 8)}: ${((Date.now() - t2) / 1000).toFixed(1)} s`);
        }
        Lnun = L2;
        kopfNun = g("rev-parse", "HEAD").stdout.trim();
        const s = require("child_process").spawnSync("git", ["push", "-q", "origin", "HEAD:welt"], { cwd: root, encoding: "utf8", stdio: ["ignore", "inherit", "pipe"] }); // prettier-ignore
        if (s.stderr) process.stderr.write(s.stderr);
        if (s.status === 0) break;
        if (!landeRennen(s.stderr) || runde >= LANDE_RENNEN) rot(`der Schub fiel${runde > 1 ? ` in Runde ${runde}` : ""} (oben die Zeile des Takts oder der Linie)`); // prettier-ignore
        verloren++;
        console.error(`LANDE · Runde ${runde}: das Rennen um welt verloren (${String(s.stderr).trim().split("\n").pop().slice(0, 120)}) — die nächste Runde holt die Linie`); // prettier-ignore
    }
    kopfNun = g("rev-parse", "HEAD").stdout.trim();
    console.log(`LANDE · ${koepfe.length} Kopf/Köpfe auf welt, Kopf ${kopfNun.slice(0, 10)} über ${Lnun.slice(0, 8)}${Lnun !== L ? ` (die Linie ging ${L.slice(0, 8)} → ${Lnun.slice(0, 8)} weiter, verlorene Rennen ${verloren})` : ""} · ${autor} · ${((Date.now() - t0) / 1000).toFixed(1)} s`); // prettier-ignore
    // die Landung ist A im IPERKA-Stand des Machers (scripts/lib/schritt.cjs) — an der stehenden Welt des Geräts, ohne Warten
    const weltTuer = Number(g("config", "--get", "werkbank.welt").stdout.trim()) || 0;
    if (weltTuer) await werkbankRuf(weltTuer, "/schritt", { lande: `${kopfNun.slice(0, 10)} · ${g("log", "-1", "--format=%s", kopfNun).stdout.trim()}` }, AbortSignal.timeout(2000)).catch(() => {}); // prettier-ignore
    // DER MACHER NIMMT SEIN STUDIO MIT (fluss 24; Fund des Schöpfers 5.12.: Kacheln und Reiter beendeter Macher standen weiter): der
    // Halter DIESES Baums (`studio-<tür>.ziel.json` in seiner Ablage, `/akt` nennt den Baum) schließt seinen Reiter — arbeitet der Macher
    // weiter, öffnet sein nächster `studio`-Ruf ihn neu
    for (const t of studioHalterDesBaums()) {
        const s = await werkbankRuf(t, "/akt").catch(() => null);
        if (!s || s.baum !== path.basename(root)) continue;
        await werkbankRuf(t, "/studio", { verb: "ende" }).catch(() => {});
        console.log(`LANDE · der Studio-Reiter ${s.studio || "?"} (Halter ${s.pid}, Tür :${t}) schließt mit der Landung`);
    }
}
// die Türen der Studio-Halter, die DIESER Baum hält (ihr Ziel-Blatt in seiner Ablage)
function studioHalterDesBaums() {
    try {
        return fs.readdirSync(path.join(root, "artifacts", "werkbank")).map((f) => /^studio-(\d+)\.ziel\.json$/.exec(f)).filter(Boolean).map((m) => +m[1]); // prettier-ignore
    } catch {
        return [];
    }
}
function landeSelbsttest() {
    const f = [];
    const BETRIEB = require("./diag-betriebsgesetz.cjs");
    const h = 3600e3;
    const R = [{ sha: "c3", ms: 10 * h, msg: "rebase (finish): x" }, { sha: "c2", ms: 9 * h, msg: "commit: fluss: a 1 → 2" }, { sha: "c1", ms: 8 * h, msg: "reset: moving to origin/welt" }, { sha: "c0", ms: 1 * h, msg: "branch: Created from origin/welt" }]; // prettier-ignore
    const b = [landeBasis(R, 10 * h), landeBasis(R, 20 * h), landeBasis(R, 40 * h)].join();
    if (b !== "c0,c1,") f.push(`landeBasis: ${b}, Soll c0,c1, (der älteste Stand im Fenster, über ein reset hinweg)`);
    const e = [...landeEigen([...R, { sha: "c4", msg: "commit (amend): fluss: b 3 → 4" }, { sha: "c5", msg: "rebase (pick): fluss: c 5" }])].join("|"); // prettier-ignore
    if (e !== "fluss: a 1 → 2|fluss: b 3 → 4|fluss: c 5") f.push(`landeEigen: ${e}`);
    const fremd = new Map([["aaaa1111", { autor: "satz", betreff: "satz: die Zeile 0 → 1" }]]);
    const z = landeFremd([{ datei: "stamm/x.js", kopf: "aaaa1111" }, { datei: "stamm/x.js", kopf: "aaaa1111" }, { datei: "stamm/x.js", kopf: "bbbb" }], fremd); // prettier-ignore
    if (z.join() !== "stamm/x.js · Kopf aaaa1111 · Autor satz („satz: die Zeile 0 → 1“) · 2 Zeilen") f.push(`landeFremd: ${z.join()}`);
    if (landeFremd([{ datei: "stamm/x.js", kopf: "aaaa1111" }], fremd, ["aaaa"]).length) f.push("landeFremd: --nimmt aaaa nimmt den Kopf nicht");
    // ein einzeiliges JSON-Golden: die fremde Prägung bleibt in jedem Schlüssel → still; fällt ein Schlüssel zurück → beim Namen
    const J = [{ kopf: null, text: '{"a":1,"b":{"c":2},"e":[1,2]}' }, { kopf: "aaaa1111", text: '{"a":1,"b":{"c":3},"d":4,"e":[1,2]}' }];
    const j1 = landeJsonZurueck("r.json", J, '{"a":5,"b":{"c":3},"d":4,"e":[1,2,9]}');
    const j2 = landeJsonZurueck("r.json", J, '{"a":5,"b":{"c":2},"e":[1,2]}').map((x) => x.schluessel).join();
    const j3 = landeJsonZurueck("r.json", J, '{"a":1,"b":{"c":7},"d":4,"e":[1,2]}');
    if (j1.length || j2 !== "b.c,d" || j3.length) f.push(`landeJsonZurueck: eigene Prägung ${JSON.stringify(j1)} · Rückbau ${j2}, Soll b.c,d · anders gesetzt ${JSON.stringify(j3)}`); // prettier-ignore
    const jz = landeFremd(landeJsonZurueck("r.json", J, '{"a":1,"b":{"c":2},"e":[1,2]}'), fremd);
    if (jz.join() !== "r.json · Kopf aaaa1111 · Autor satz („satz: die Zeile 0 → 1“) · 2 Schlüssel (b.c, d)") f.push(`landeFremd an JSON: ${jz.join()}`);
    const bt = landeBetreff(["fluss: a 1 → 0", "fluss: alles fertig 2", "fluss: ohne Zahl", "fluss: 3 [ci voll]"], (s) => BETRIEB.siegelBefund(s, 5)); // prettier-ignore
    if (bt.length !== 3 || !/fertig/.test(bt[0]) || !/keine Zahl/.test(bt[1]) || !/ci voll/.test(bt[2])) f.push(`landeBetreff: ${bt.join(" | ")}`);
    if (BETRIEB.siegelBefund("x: RUND 1", 0) !== null) f.push("landeBetreff: bei Karte 2 ganz gebucht ist das Siegel legal");
    // die Voraussetzungen des Takts: ein frischer Baum ohne node_modules und ohne Haken nennt beide mit Handgriff, ein ganzer keinen
    const alle = new Set(["scripts/hooks/pre-push", ...LANDE_TAKT_BRAUCHT.map(([d]) => d)]);
    const v0 = landeVoraussetzungen({ dateien: new Set(["scripts/hooks/pre-push"]), hooksPath: "", haupt: "C:\\haupt" });
    if (v0.length !== 2 || !v0[0].includes('-Target "C:\\haupt\\node_modules"') || !/Prettier, Lint/.test(v0[0]) || !v0[1].includes("git config core.hooksPath scripts/hooks")) f.push(`landeVoraussetzungen: frischer Baum ${v0.join(" | ")}`); // prettier-ignore
    if (landeVoraussetzungen({ dateien: alle, hooksPath: "scripts/hooks", haupt: null }).length) f.push("landeVoraussetzungen: ein ganzer Baum hält");
    if (!/npm ci/.test(landeVoraussetzungen({ dateien: new Set(["scripts/hooks/pre-push"]), hooksPath: "scripts/hooks", haupt: null })[0] || "")) f.push("landeVoraussetzungen: der Hauptbaum ohne node_modules nennt `npm ci` nicht"); // prettier-ignore
    // DAS EIGENE ROT (fluss 26): grün an der Linie → eigen; derselbe Befund mit verschobener Zeile und anderer Dauer → fremd; ein neuer
    // Satz neben dem fremden → eigen (der Fall 85f244f2: WANDUHR werkstatt-hud neben einem stehenden Rot); im Gegenlauf grün → kein Rot
    const W = (z, s) => ({ code: 1, aus: `prüft …\n❌ ROT — 1 Verletzung(en): (W) WANDUHR _logbuchTat — werkstatt-hud:${z} performance.now\n(${s} s)\n` });
    const er = landeEigenesRot([
        { cmd: "a", h: W(633, "2.1"), l: { code: 0, aus: "GRÜN" } },
        { cmd: "b", h: W(640, "3.4"), l: W(633, "2.9") },
        { cmd: "c", h: { code: 1, aus: W(640, "1").aus + "❌ (W) WANDUHR _feldWerkUhr — werkstatt-hud:2319 performance.now\n" }, l: W(633, "1") },
        { cmd: "d", h: W(1, "1"), l: null },
        { cmd: "e", h: { code: 0, aus: "" }, l: W(1, "1") },
        // die Liste der Stellen rückt mit, wenn der Kopf Zeilen darüber einfügt (fluss 26, die eigene Landung: diag-altlasten „Warte-Wand:
        // scripts/werkbank.cjs:421,5422,… (11 Frist-Schleifen, REST 1)“ stand an der Linie mit anderen Nummern)
        { cmd: "f", h: { code: 1, aus: "❌ Warte-Wand: scripts/werkbank.cjs:421,5422,8004 urteilt an der Wanduhr (11 Frist-Schleifen, REST 1)" }, l: { code: 1, aus: "❌ Warte-Wand: scripts/werkbank.cjs:421,5390,7980 urteilt an der Wanduhr (11 Frist-Schleifen, REST 1)" } }, // prettier-ignore
    ]);
    // DAS RENNEN (fluss 27): der Haken, der den Kopf auf die weitergegangene Linie umstellte, ist ein Rennen; sein Rot im Takt nie
    const rn = [
        [" ! [rejected]        HEAD -> welt (fetch first)", true],
        ["HAKEN: umgestellt auf die Linie (ab12cd34) — dein Kopf ist jetzt 99887766 ohne Merge; schiebe neu (derselbe Befehl)\nerror: failed to push some refs", true], // prettier-ignore
        ["HAKEN: die Linie ging weiter — `git pull --rebase origin welt` und schiebe neu (kein Merge auf der Linie)", true],
        ["HAKEN: der Schub auf welt HÄLT — ROT im Takt\nerror: failed to push some refs\n ! [remote rejected] (pre-push hook declined)", false],
        ["HAKEN: die Linie (ab12cd34) und dein Kopf ändern dieselben Zeilen in a.js — mische von Hand", false],
    ].filter(([z, soll]) => landeRennen(z) !== soll);
    if (rn.length) f.push(`landeRennen: ${rn.map(([z, soll]) => `„${z.slice(0, 50)}“ Soll ${soll}`).join(" | ")}`);
    if (er.eigen.map((x) => x.cmd).join() !== "a,c,d" || er.fremd.join() !== "b,f" || !/_feldWerkUhr/.test((er.eigen[1] || { saetze: [] }).saetze.join())) f.push(`landeEigenesRot: eigen ${er.eigen.map((x) => x.cmd + " " + x.saetze.join("/")).join(" | ")} · fremd ${er.fremd.join()} — Soll eigen a,c,d (c nennt _feldWerkUhr) · fremd b,f`); // prettier-ignore
    return f;
}
// der Kopf, an dem ein Tausch der Folge fiel (die Welt blieb an ihrem): bis zur nächsten Landung fragt kein Schritt ihn noch einmal
let folgeFiel = null;
// EIN SCHRITT DER FOLGE: null — die Welt trägt den Stand `von`; sonst { ziel, landungen, tat, rot, haelt }
async function folgeSchritt(lebt, von, w = {}) {
    // `von` am Remote (origin/<zweig>) holt der Schritt selbst; ein lokaler Stand steht schon im Klon
    const fern = /^origin\/(.+)$/.exec(von);
    const refAm = () => gitRuf("rev-parse", "--verify", "-q", von).stdout.trim() || null;
    const vorher = fern ? refAm() : null;
    const holen = fern ? gitRuf("fetch", "-q", "origin", fern[1]) : { status: 0 };
    const nachher = holen.status !== 0 ? refAm() : null;
    const haelt = folgeHolHaelt(holen.status, vorher, nachher, (a, b) => gitRuf("merge-base", "--is-ancestor", a, b).status === 0); // prettier-ignore
    if (haelt) return { haelt: "git fetch " + von + ": " + gitZeile(holen), landungen: [], tat: [], rot: [] };
    const ziel = gitText("rev-parse", von);
    // DIE WELT TRÄGT IHREN KOPF (`/akt` welt: der Kopf, den die Seite zuletzt ganz trug — beim Laden, nach jedem ganzen Schritt):
    // verglichen wird Welt ↔ Linie, nie Baum ↔ Linie — wer den Baum ohne Tausch bewegte, ließ die Welt hinter sich, und die Folge
    // holt sie nach. Eine Welt ohne diese Zahl (vor dem Neustart der Werkbank) steht am Kopf des Baums
    const akt = await rufe("/akt").catch(() => ({}));
    const vorn = (a, b) => gitRuf("merge-base", "--is-ancestor", a, b).status === 0;
    const kopf = gitText("rev-parse", "HEAD");
    const welt = akt.welt && vorn(akt.welt, kopf) ? akt.welt : kopf;
    const baumDa = vorn(ziel, kopf);
    // die Welt steht am Kopf — oder ein Tausch fiel an DIESEM Kopf (`folgeFiel`): sein ROT steht, die nächste Landung tauscht vorwärts
    if (baumDa && (welt === kopf || folgeFiel === kopf)) return null;
    const basis = gitText("merge-base", welt, ziel);
    const landungen = gitText("log", "--no-merges", "--format=%h %an: %s", `${basis}..${baumDa ? kopf : ziel}`).split("\n").filter(Boolean).map((z) => z.slice(0, 150)); // prettier-ignore
    // die Köpfe dieses Schritts beim ganzen Namen (auch die Merges): je Kopf legt die Folge ihr Urteil ab (`urteilAblegen`)
    const koepfe = gitText("rev-list", `${basis}..${baumDa ? kopf : ziel}`).split("\n").filter(Boolean);
    const o = { ziel, landungen, koepfe, tat: [], rot: [], haelt: null };
    if (welt !== kopf) o.tat.push(`die Welt stand an ${welt.slice(0, 8)}, der Baum an ${kopf.slice(0, 8)} — sie holt ${gitText("rev-list", "--count", `${welt}..${kopf}`)} Köpfe nach`); // prettier-ignore
    const dateien = [...new Set([...folgeGeaendert(basis, ziel), ...(welt !== kopf ? folgeGeaendert(welt, kopf) : [])])];
    o.dateien = dateien;
    // DIE UNGEBUCHTE ARBEIT DES BAUMS (`folgeWip`): ihr Autor ist der letzte Tausch der Welt an der Datei; ein echter Konflikt hält,
    // VOR jedem Griff, und steht beim Autor (Bruch-Buch `an <autor>:`, `werkbank karte`)
    const autorVon = (d) => [...(akt.tausch || [])].reverse().map((t) => t.datei === d && !/^(laden|folge)$/.test(t.autor) ? t.autor : null).find(Boolean) || null; // prettier-ignore
    const wip = baumDa ? { faelle: [], konflikt: [] } : folgeWip(folgeGit(root), root, ziel, autorVon);
    if (wip.konflikt.length) {
        const z = wip.konflikt.map((k) => `${k.d} (WIP ${k.autor || "ohne Autor"}, Linie ${k.linie.join("/")}: ${k.grund})`).join(", ");
        o.haelt = `Konflikt des WIP mit ${von} an ${z} — nichts angefasst, der Autor führt (git merge-file <datei> HEAD:<datei> ${von}:<datei>)`;
        for (const k of wip.konflikt)
            await nebenRuf(`r._bruchMelden(${JSON.stringify(`an ${k.autor || "den Autor des WIP"}: FOLGE HÄLT an ${k.d} — dein WIP und ${k.linie.join("/")} auf der Linie (${k.grund}); mische dreiseitig und speichere, die Folge zieht im nächsten Takt`)}); return 1;`).catch(() => null); // prettier-ignore
        return o;
    }
    // der Konflikt mit dem eigenen Zweig hält, BEVOR git den Baum anfasst (`folgeKonflikt`: ein Wegwerf-Index, nie der Baum)
    const k = baumDa ? null : folgeKonflikt(folgeGit(root), gitText("merge-base", "HEAD", ziel), ziel);
    if (k && k.werkzeug) {
        o.haelt = `Werkzeug-Fehler der Probe (kein Konflikt): ${k.werkzeug}`;
        return o;
    }
    if (k) {
        o.haelt = `Konflikt des eigenen Zweigs mit ${von} an ${k.an.join(", ")} — von Hand führen`;
        return o;
    }
    // DIE FOLGE ÜBERLEBT EINEN main, DER NICHT STEHT (2.12. 23:13, main f2250502: die Welt stand 57 min nicht; die Schleife fiel am
    // Stand und hätte die Heilung nie geholt — der Vorher-Stand einer Welt, die nicht steht, wirft bei jeder weiteren Landung):
    // ohne Vorher-Stand folgt sie trotzdem, die Heilung kommt als nächste Landung.
    // Der Plan steht VOR dem Merge, am Manifest der Landung (`git show` — der Baum trägt es noch nicht): er entscheidet das Vorher.
    const manifestZiel = JSON.parse(gitText("show", `${ziel}:cores.manifest.json`));
    const faeden = fadenBuch(gitText("show", `${ziel}:stamm/gelaende-chunks.js`));
    const [htmlZiel, nahtZiel] = [gitText("show", `${ziel}:index.html`), gitText("show", `${ziel}:${TAUSCH_NAHT}`)];
    const kaltZiel = kaltBuecher(ziel, nahtZiel);
    const plan = folgePlan(dateien, manifestZiel, [...wurzelBuecher(htmlZiel, manifestZiel), ...faeden], kaltZiel, weltStudioSeiten(htmlZiel), seitenTeile(ziel, nahtZiel)); // prettier-ignore
    if (plan.reiter.length) o.tat.push(`${plan.reiter.join(", ")} gehört dem Reiter des Studios — die Welt lädt es nicht`);
    // das Manifest trägt, solange die Form der Seite bleibt (`manifestFormWechsel`): eine neue `liest`-Zeile lädt nie neu
    const formWechsel = plan.laden.includes("cores.manifest.json") ? manifestFormWechsel(JSON.parse(gitText("show", `${welt}:cores.manifest.json`)), manifestZiel) : null; // prettier-ignore
    if (formWechsel && !formWechsel.length) {
        plan.laden = plan.laden.filter((d) => d !== "cores.manifest.json");
        o.tat.push("cores.manifest.json wechselt nur Felder, die die Seite nie liest (id · scripts · ns · vertrag gleich) — kein Neu-Laden");
    }
    // DER EIGENE KOPF AM HASH (K1): ein Buch, dessen Fassung am Ziel die Welt schon trägt (der `tausch` seines Autors ließ
    // sie GRÜN in der Welt, `/akt` tausch[].blob), tauscht die Folge nicht noch einmal — ein Kern nur, wenn alle seine bewegten Bücher
    // die Bücher der Seite, die dieser Schritt in die Welt trägt (der Stoff des Zurück, `folgeZurueck`)
    o.buecher = [...new Set([...plan.stamm, ...manifestZiel.filter((c) => plan.kerne.includes(c.id)).flatMap((c) => c.scripts).filter((d) => dateien.includes(d))])]; // prettier-ignore
    o.basis = basis;
    const amZiel = (d) => gitRuf("rev-parse", "-q", "--verify", `${ziel}:${d}`).stdout.trim();
    const traegt = folgeTraegt(akt.tausch, amZiel);
    const schonDa = [...plan.stamm.filter(traegt), ...plan.kerne.filter((k) => { const b = (manifestZiel.find((c) => c.id === k) || { scripts: [] }).scripts.filter((d) => dateien.includes(d)); return b.length > 0 && b.every(traegt); })]; // prettier-ignore
    if (schonDa.length) {
        plan.stamm = plan.stamm.filter((d) => !schonDa.includes(d));
        plan.kerne = plan.kerne.filter((k) => !schonDa.includes(k));
        o.tat.push(`die Welt trägt ${schonDa.join(", ")} schon (der Schub des Autors) — kein zweiter Tausch`);
    }
    const beruehrt = plan.kerne.length || plan.laden.length || plan.stamm.length;
    // DIE FOLGE SAMMELT NEU LADENDE KÖPFE (Koordinator 4.12. (8b): 29 von 70 Schritten luden heute neu, die Welt wurde nie älter als
    // ≈ 5 min, der Preis FEHLTE an jedem — „der Ring trägt nur 39–45 s“): solange die Welt ihren Ring für die Tafel noch nicht trug
    // (`w.jung`, FOLGE_SAMMEL), zieht ein Schritt, der neu laden müsste, nicht — er sammelt, die Tafel liest weiter; ein Schritt ohne
    // Neu-Laden geht sofort. Kein Kopf wartet länger als bis zum Ring der Welt (spätestens FOLGE_SAMMEL.maxMs nach ihrem Laden)
    if (plan.laden.length && w.jung && welt === kopf) {
        o.sammelt = `${landungen.length} Köpfe vor dem Neu-Laden (${plan.laden.slice(0, 3).join(", ")}${plan.laden.length > 3 ? " …" : ""}) — ${w.jung}`;
        return o;
    }
    const stand = () => folgeStand(lebt);
    // das Vorher ist die Welt, wie sie steht — kein Laden VOR dem Schritt (bis hier lud ein neu ladender Schritt ohne frischen Stand
    // zweimal, nur damit Zeit und Arbeit frisch gegen frisch stünden; über ein Neu-Laden urteilen sie jetzt nicht, unten)
    const vor = !beruehrt ? null : await stand().catch(folgeOhneStand);
    const halt = baumDa ? null : folgeZug(folgeGit(root), root, ziel, wip.faelle);
    if (halt) {
        o.haelt = halt;
        return o;
    }
    if (wip.faelle.length) o.tat.push(`WIP mitgenommen: ${wip.faelle.map((x) => `${x.d} ${x.fall}`).join(", ")}`);
    if (!beruehrt) {
        await rufe("/weltkopf", { kopf: gitText("rev-parse", "HEAD") }).catch(() => null);
        o.tat.push("keine Datei der Seite — die Welt bleibt");
        return o;
    }
    if (plan.laden.length) {
        console.log(`FOLGE ${new Date().toTimeString().slice(0, 5)} LÄDT NEU: ${folgeLadeGrund(plan.laden, kaltZiel, ziel, formWechsel)}`);
        await rufe("/reload");
        o.tat.push(`neu geladen (${plan.laden.slice(0, 4).join(", ")}${plan.laden.length > 4 ? ` … ${plan.laden.length}` : ""})`);
    } else {
        // DER KOPF TAUSCHT ALS EIN ZUG (die Werkbank `/tausch { zug }`): alle Bücher bei stehendem Loop, dann EIN erster Takt — bis
        // hier tauschte die Folge Buch für Buch, und der Takt nach dem ersten lief gegen das alte zweite (4.12.: tag, dirigent-ankunft)
        const zug = zugReihe([...plan.kerne.map((k) => ({ kern: k })), ...plan.stamm.map((d) => ({ datei: d }))], manifestZiel);
        const tausche = (z) => rufe("/tausch", { zug: z }).catch((e) => ({ fehler: String((e && e.message) || e), riss: true }));
        let t = await tausche(zug);
        // DIE TÜR ANTWORTETE NICHT ≠ DER TAUSCH FIEL (fluss 20; Meister 5.12. 16:51: die Frist der Tür endete den Tausch-Akt nach 65 s —
        // der Tausch selbst lag nach 395 ms in der Seite, die Zeit fraß die Buchführung danach —, die Folge las „fiel“ und lud die Seite
        // 117 s neu): endet die Frist den Akt (`laut`) oder reißt die Verbindung, fragt die Folge, was die Seite trägt (`/akt` tausch,
        // die Fassung je Buch am Blob), und tauscht nur, was noch fehlt — EINMAL
        if (folgeOhneAntwort(t)) {
            const traegtNun = folgeTraegt((await rufe("/akt").catch(() => ({}))).tausch, amZiel);
            const buecherVon = (x) => (x.datei ? [x.datei] : (manifestZiel.find((c) => c.id === x.kern) || { scripts: [] }).scripts.filter((d) => dateien.includes(d))); // prettier-ignore
            // ein Kern ohne Bücher im Manifest trägt nichts (fluss 21: bis hier hieß die leere Liste „getragen“ — every über nichts)
            const fehlt = zug.filter((x) => { const b = buecherVon(x); return !b.length || !b.every(traegtNun); }); // prettier-ignore
            o.tat.push(`die Tür antwortete nicht (${String(t.fehler).slice(0, 120)}) — die Seite trägt ${zug.length - fehlt.length} von ${zug.length} Büchern am Ziel${fehlt.length ? ", der Rest tauscht noch einmal" : ""}`); // prettier-ignore
            t = fehlt.length ? await tausche(fehlt) : { zug: zug.map((x) => ({ kern: x.kern || x.datei })), stehtMs: t.ms || 0 };
        }
        for (const z of t.zug || []) if (z.alt && z.alt.length) o.rot.push(`Tausch ${z.kern}: am Wirt hält das alte Buch — ${z.alt.join(", ")}`);
        // ein Faden, der noch rechnete, quittiert, sobald er dran ist — der nächste Akt (die Stimme der Folge) wartet ihn ab (fluss 25)
        for (const z of t.zug || []) if (z.wartet && z.wartet.length) o.tat.push(`${z.kern}: ${z.wartet.join(", ")}`);
        const kern = t.kern || zug.map((x) => x.kern || x.datei).join(" + ");
        if (t.fehler) {
            // DAS BUCH, DAS NICHT TAUSCHT, LÄDT DIE SEITE NICHT (fluss 20, Wort des Schöpfers 5.12.: „sofern etwas ändert das durch die
            // pipline fliesst … müsste es auch ohne neustart gehen“; Band: Erlang/OTP release_handler — schlägt die Installation fehl,
            // läuft der alte Stand weiter; Vite HMR — der Fehler steht, bis die nächste Änderung ihn heilt): ROT beim Namen als Streifen,
            // die Welt bleibt an ihrem Kopf (`/weltkopf` nicht gesetzt), die nächste Landung tauscht das Buch vorwärts (`folgeFiel`
            // hält den Schritt bis dahin still). Neu laden heißt nur noch, was erklärt kalt ist (`plan.laden`)
            o.tauschFiel = `Tausch ${kern}: ${t.fehler}`;
            o.rot.push(o.tauschFiel);
            folgeFiel = gitText("rev-parse", "HEAD");
            o.tat.push(`kein Neu-Laden: die Welt bleibt an ${welt.slice(0, 8)} für ${kern} — die nächste Landung tauscht vorwärts`);
        } else if (t.neuGeladen) o.tat.push(`neu geladen (${kern} — ${t.neuLaden}, ${t.stehtMs} ms)`);
        else {
            o.tat.push(`${t.zug.map((z) => `${z.kern}${z.ms ? ` ${z.ms} ms` : ""}${z.fahrtNeu && z.fahrtNeu.length ? ` (fährt neu: ${z.fahrtNeu.join(", ")})` : ""}`).join(" + ")} heiß getauscht${t.zug.length > 1 ? ` als EIN Zug` : ""} (${t.stehtMs} ms)`); // prettier-ignore
            const amOrt = t.zug.filter((z) => z.amOrt).map((z) => z.kern);
            if (amOrt.length) o.tat.push(`am Ort neu angekommen (${amOrt.join(" + ")} — der Zustand reiste, die Seite blieb warm)`);
        }
    }
    // die Welt trägt jetzt den Kopf des Baums (ein Neuladen setzt ihn selbst beim Laden) — nur, wenn kein Tausch fiel
    if (!o.tauschFiel) (folgeFiel = null), await rufe("/weltkopf", { kopf: gitText("rev-parse", "HEAD") }).catch(() => null);
    // DIE WELT KOMMT ZUR RUHE, BEVOR SIE VERGLICHEN WIRD (3.12.: zwei rote Landungen nach dem Neuladen — fa2a0ad8 „310646 → 355975
    // Dreiecke, 33.9 → 68.9 ms“ und d4f0d180 „307935 → 378287 Dreiecke“; BEIDE waren der Vergleich einer lange laufenden mit einer
    // frisch geladenen Welt, keine Landung trug den Sprung): verglichen wird das erste Fenster, das seinem Vorgänger gleicht
    // (`folgeRuhe`); kommt die Welt in FOLGE_RUHE_FENSTER nicht zur Ruhe, steht DAS beim Namen in der Zeile
    const nach = await folgeRuhe(stand);
    Object.assign(o, { vor, nach });
    const steht = folgeSteht(vor.fehlt, nach.fehlt);
    if (steht) {
        // die Landungen dieses Schritts stehen beim Namen im Streifen (die jüngste zuerst) — der Täter oder der Heiler
        if (steht.rot) o.rot.push(steht.rot);
        else o.tat.push(steht.tat);
        return o;
    }
    // ein Bruch steht EINMAL: den gebrochenen Tausch meldet der Stamm auch ins Bruch-Buch — dieselbe Zeile zählt nicht zweimal
    const betrieb = [];
    for (const z of stimmeNeu(vor, nach)) {
        const g = bruchFremd(z);
        if (g) betrieb.push([g, z]);
        else if (!o.rot.some((x) => x.includes(z.replace(/^Bruch-Buch: /, "")))) o.rot.push(z);
    }
    // was wiederkam, aber schon stand, gehört nicht diesem Schritt — es steht EINMAL in seiner eigenen Zeile, nie im Rot (kein Banner dem
    // jüngsten Kopf); eine Sprosse, die reißt, ist OFFEN (fluss 25)
    o.steht = stimmeSteht(vor, nach).map((z) => z.slice(0, 220));
    o.offen = [...stimmeOffen(nach), ...bruchFremdZeilen(betrieb)];
    // DIE TÄTER-KÖPFE: die Landungen dieses Schritts, die eine Datei der Seite berührten (`dateien`), die jüngste zuerst
    const range = `${basis}..${baumDa ? kopf : ziel}`;
    o.taeter = dateien.length ? gitText("log", "--no-merges", "--format=%h %an: %s", range, "--", ...dateien).split("\n").filter(Boolean).map((z) => z.slice(0, 150)) : []; // prettier-ignore
    // der Kopf trägt nur, was eine seiner Zeilen nennt (`kopfKann` über den Diff seiner Dateien der Seite, fluss 25)
    const u = folgeUrteil(vor, nach, o.taeter, dateien.length ? kopfKann(gitText("diff", "-U3", basis, baumDa ? kopf : ziel, "--", ...dateien)) : null); // prettier-ignore
    // DIE WELT IM BAU IST KEIN VERGLEICH (3.12. 00:22, Landung fa2a0ad8: „Bildzeit 33.9 → 68.9 ms, 310646 → 355975 Dreiecke · ROT“,
    // zehn Minuten später an derselben Welt 33.2 ms und 303595): sagt die Welt nach dem Neuladen selbst, ihr erstes Bild sei nicht
    // ganz (offene Pflanzung), dann ist DAS die rote Zeile — Zeit und Arbeit einer Welt im Bau urteilen nicht über die Landung
    const imBau = o.rot.some((x) => /WELTBILD NICHT GANZ/.test(x));
    // ZEIT UND ARBEIT URTEILEN NUR IN DER STEHENDEN WELT (Koordinator 4.12. 19:00: Radeon „31,2 → 63,5 ms, 1 601 326 → 1 187 074
    // Dreiecke“ mit dem Nachher in einer Welt im Boot, OMEN 4851 „63 → 458 Zeichen-Aufrufe“ — beide über ein Neu-Laden, beide mit
    // dem letzten Kopf als Täter; 3.12. lagen fa2a0ad8 und d4f0d180 ebenso; same.preis urteilt seit welt 6c09fb9a als Tor nur über
    // die stehende Welt — ein Richter für den Preis, nicht zwei): lud der Schritt die Seite, steht der Vergleich STILL mit Grund
    const geladen = o.tat.find((t) => /^(neu geladen|am Ort neu angekommen)/.test(t));
    if (!imBau && !geladen) o.rot.push(...u.rot), o.offen.push(...u.offen);
    // DIE GESETZ-ZEILE DES SCHRITTS: eine Sprosse, die in DERSELBEN Welt GRÜN → ROT kippt (heiß getauscht, kein Neu-Laden) — sie steht
    // ROT und ist der Stoff des Zurück (`folgeZurueck`)
    const wechsel = imBau || geladen ? [] : sprossenWechsel(vor.sprossen || [], nach.sprossen || []);
    o.kipp = wechsel.filter((z) => /: GRÜN → ROT/.test(z));
    o.gruen = wechsel.filter((z) => /→ GRÜN/.test(z)); // das Delta nach oben: neu grün (fluss 25)
    o.rot.push(...o.kipp);
    o.tat.push(imBau ? `${u.tat} · kein Urteil an Zeit und Arbeit: die Welt ist im Bau` : geladen ? `${u.tat} · STILL an Zeit und Arbeit: ${geladen.replace(/ \(.*$/, "")} — vorher ↔ nachher stehen nicht in derselben Welt (der Preis urteilt an der stehenden)` : u.tat); // prettier-ignore
    const ruhe = (wer, s) => (s.ruhig ? `${wer} ruhig im Fenster ${s.fenster}` : `${wer} NICHT zur Ruhe gekommen in ${s.fenster} Fenstern — der Vergleich steht an einer Welt im Bau`);
    o.tat.push(ruhe("nachher", nach));
    return o;
}
// DAS ZURÜCK DER MEISTER-FOLGE (Koordinator 4.12. K2, Wort des Schöpfers „sauberer p2p fluss, ohne konflikte“; Band: die Merge-Queue —
// Mergify und GitHub nehmen die Anträge seit dem letzten grünen Stand als EIN Bündel, bricht es, halbieren sie es, bis der Täter
// allein steht, und werfen ihn aus der Schlange, ohne die Linie anzuhalten; Jane Street „never break the build“ — der Rückbau ist
// der Normalfall, nicht der Notfall): kippt im Schritt eine Sprosse GRÜN → ROT (`o.kipp`), halbiert die Folge die Köpfe des Bündels
// IN DER LEBENDEN WELT (`/probe` mit dem Stand OHNE die halbe Menge — die Welt tauscht zurück auf ihren Kopf), bis EIN Kopf übrig ist,
// und beweist ihn zweimal: ohne ihn GRÜN, mit ihm (derselbe Stand wie jetzt) ROT. Erst dann `git revert` auf der Linie mit dem
// Betreff „folge: zurück <kopf> · <rote Gesetz-Zeile>“. Nur die Meister-Folge (ZURUECK.port), nie ohne Beweis, je Kopf EIN Versuch
const ZURUECK = Object.freeze({ port: 4496, maxKoepfe: 8 });
const zurueckVersucht = new Set();
// die Halbierung (rein bis auf `hilft`): C — die Köpfe, der jüngste zuerst; `hilft(S)` → true (ohne S ist die Welt GRÜN) · false ·
// null (kein Beweis möglich: der Rückbau mischt nicht, eine Datei fehlt). → { taeter, wege } — `wege`: je Probe die Menge und ihr Urteil
async function zurueckHalbiere(C, hilft) {
    let c = C.slice();
    const wege = [];
    while (c.length > 1) {
        const h = c.slice(0, Math.ceil(c.length / 2));
        const r = await hilft(h);
        wege.push([h.length, r]);
        if (r === null) return { taeter: null, wege };
        c = r ? h : c.slice(h.length);
    }
    const r = c.length ? await hilft(c) : null;
    wege.push([c.length, r]);
    return { taeter: r ? c[0] : null, wege };
}
// der Baum OHNE die Köpfe S (jüngster zuerst) über `kopf` — in einem Wegwerf-Index (der Arbeitsbaum bleibt), null wenn ein Rückbau
// nicht sauber mischt
function zurueckBaum(git, S, kopf) {
    const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "folge-zurueck-"));
    try {
        const env = { GIT_INDEX_FILE: path.join(tmp, "index") };
        if (git(["read-tree", kopf], env).status !== 0) return null;
        for (const h of S) {
            const d = git(["diff", "--binary", `${h}^`, h]);
            if (d.status !== 0) return null;
            fs.writeFileSync(path.join(tmp, "d.patch"), d.stdout);
            if (git(["apply", "--cached", "-R", path.join(tmp, "d.patch")], env).status !== 0) return null;
        }
        const t = git(["write-tree"], env);
        return t.status === 0 ? t.stdout.trim() : null;
    } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
    }
}
// der Betreff des Zurück (rein): kein Siegel-Wort der Linie (gate:betriebsgesetz liest den Betreff), höchstens 180 Zeichen
const zurueckBetreff = (kopf, zeile) => `folge: zurück ${kopf.slice(0, 8)} · ${String(zeile).replace(/^SPROSSE /, "").replace(/\b(fertig|RUND|vollendet|vollzogen|Schluss|SCOPE ZU)\b/gi, "…")}`.slice(0, 180); // prettier-ignore
// die Sprossen eines Kipps (rein): „SPROSSE <id>: GRÜN → ROT (…)“ → <id>
const kippIds = (kipp) => kipp.map((z) => (/^SPROSSE (.+?): GRÜN → ROT/.exec(z) || [])[1]).filter(Boolean);
async function folgeZurueck(o, uhr) {
    const git = folgeGit(root);
    const ids = kippIds(o.kipp || []);
    const buecher = new Set(o.buecher || []);
    const geaendert = (h) => gitText("diff-tree", "--no-commit-id", "--name-only", "-r", h).split("\n").filter((d) => buecher.has(d));
    const C = gitText("rev-list", "--no-merges", `${o.basis}..HEAD`).split("\n").filter((h) => h && !zurueckVersucht.has(h) && geaendert(h).length).slice(0, ZURUECK.maxKoepfe); // prettier-ignore
    if (!ids.length || !C.length) return null;
    const kopf = gitText("rev-parse", "HEAD");
    const rotIn = (st) => ids.filter((id) => { const z = (st.sprossen || []).find((x) => x[0] === id); return z && z[1] && !/^STILL/.test(z[1]); }); // prettier-ignore
    // je Probe: der Stand der Bücher von S in `baum` (ohne S, oder der Kopf selbst) — die Welt tauscht ihn heiß und zurück
    const probe = async (S, baum) => {
        const texte = {};
        for (const d of [...new Set(S.flatMap(geaendert))]) {
            const g = gitRuf("show", `${baum}:${d}`);
            if (g.status !== 0) return null; // eine gelöschte Datei tauscht nicht heiß
            texte[d] = g.stdout;
        }
        const a = await rufe("/probe", { texte, baum: "folge-zurueck" }).catch((e) => ({ fehler: String(e.message || e) }));
        return a.fehler || !a.nachher ? null : a.nachher;
    };
    const hilft = async (S) => {
        const t = zurueckBaum(git, S, kopf);
        const n = t && (await probe(S, t));
        return !n ? null : rotIn(n).length === 0 && !n.wurf;
    };
    const { taeter, wege } = await zurueckHalbiere(C, hilft);
    for (const h of C) zurueckVersucht.add(h);
    const weg = wege.map(([n, r]) => `${n} Köpfe ${r === null ? "ohne Beweis" : r ? "GRÜN ohne sie" : "ROT ohne sie"}`).join(" → ");
    if (!taeter) return `ZURÜCK geprüft, kein Täter bewiesen (${C.length} Köpfe, ${ids.join(", ")}: ${weg}) — nichts zurückgebaut`;
    // DER GEGENBEWEIS: derselbe Kopf MIT dem Täter (der Stand von jetzt) ist ROT — sonst war es die Welt, nicht der Kopf
    const mit = await probe([taeter], kopf);
    if (!mit || !rotIn(mit).length) return `ZURÜCK: ohne ${taeter.slice(0, 8)} GRÜN, mit ihm ${mit ? "auch GRÜN" : "ohne Beweis"} — die Welt kippte, nicht der Kopf; nichts zurückgebaut (${weg})`; // prettier-ignore
    const betreff = zurueckBetreff(taeter, o.kipp.find((z) => z.includes(rotIn(mit)[0])) || o.kipp[0]);
    const rumpf = `Bewiesen in der lebenden Welt :${PORT}: ${weg}; mit ${taeter.slice(0, 8)} ROT (${rotIn(mit).join(", ")}), ohne ihn GRÜN.\n\n${gitText("log", "-1", "--format=%h %an: %s", taeter)}`; // prettier-ignore
    const rv = git(["revert", "--no-commit", taeter]);
    if (rv.status !== 0) {
        git(["revert", "--abort"]);
        return `ZURÜCK: ${taeter.slice(0, 8)} bewiesen, doch git revert mischt nicht (${gitZeile(rv)}) — der Autor führt`;
    }
    const c = git(["commit", "-q", "-m", betreff, "-m", rumpf]);
    if (c.status !== 0) {
        git(["reset", "-q", "--merge"]);
        return `ZURÜCK: ${taeter.slice(0, 8)} bewiesen, der Commit fiel (${gitZeile(c)})`;
    }
    const ps = git(["push", "-q", "origin", "HEAD:" + String(opt("--von", "origin/welt")).replace(/^origin\//, "")]);
    if (ps.status !== 0) {
        git(["reset", "-q", "--keep", "HEAD~1"]);
        return `ZURÜCK: ${taeter.slice(0, 8)} bewiesen, der Schub fiel (${gitZeile(ps)}) — der Rückbau liegt nicht auf der Linie`;
    }
    return `ZURÜCK ${gitText("rev-parse", "--short=8", "HEAD")}: ${betreff}`;
}
// DAS URTEIL DER WELT JE KOPF (Koordinator 4.12. Kopf 9, Wort des Schöpfers: „beim hotswap müssen wir es direkt merken … hätten die
// macher bei der integration, den hotswaps ihre einflüsse direkt gesehen, hätten sie es beheben können“): die Folge schrieb je
// Schritt alles, was die Welt am Tausch spürt, in EIN Log, das nur der Koordinator las — der Nerv endete bei ihm statt beim Schneider
// (flur erfuhr 20 min später, dass seine Flur als Strichcode über den Hängen lag). Jetzt legt sie je gezogenem Kopf EIN Urteil ab:
// Tausch-Art und Grund, Bildzeit · Aufrufe · Dreiecke · `_weltOffen` vorher → nachher in derselben Welt, die Gesetz-Zeilen der Leitern
// der berührten Bücher GRÜN/ROT mit Wort, die Zeilen der Tafel samt Bild-Posten, das Alter der Welt — `urteil <kopf>` gibt es dem
// Autor zurück, der Haken nennt den Befehl am Ende jedes Schubs. Der Ort ist der gemeinsame git-Ordner aller Bäume
// (`--git-common-dir`): ein Kopf heißt in jedem Baum gleich — kein Zeiger, kein Server-Weg. Kein Prüfer, keine Messung: Zustellung
const URTEIL = Object.freeze({ dir: "werkbank-urteil", wartMs: 1200000, taktMs: 3000 });
const urteilOrt = (port = PORT) => path.join(path.resolve(root, gitText("rev-parse", "--git-common-dir")), URTEIL.dir, String(port));
const urteilKurz = (s) => (!s ? null : s.fehlt ? { fehlt: s.fehlt } : { ms: s.ms, dc: s.dc, dreiecke: s.dreiecke, offen: s.offen || null });
// die Leitern, deren Gesetz ein Buch spricht (`_sprosse("<leiter>", n, …)`, stamm/dienst.js) — rein
function urteilLeitern(texte) {
    const aus = new Set();
    for (const t of texte) for (const m of String(t || "").matchAll(/_sprosse\(\s*["'`]([\w.]+)["'`]/g)) aus.add(m[1]);
    return aus;
}
// die Gesetz-Zeilen dieser Leitern im Stand der Welt (`[id, wort]` wie `weltStimme`: leer GRÜN, „STILL: …“, sonst die reißenden Wörter) — rein
const urteilGesetz = (sprossen, leitern) =>
    (sprossen || []).filter(([id]) => leitern.has(String(id).replace(/ S\d+$/, ""))).map(([id, w]) => ({ id, urteil: !w ? "GRÜN" : /^STILL: /.test(w) ? "STILL" : "ROT", ...(w ? { wort: w } : {}) })); // prettier-ignore
// das Urteil eines Schritts (rein): `stand` getauscht · sammelt · haelt; ein vorläufiges überschreibt nie ein getauschtes
function urteilAus(o, welt = {}, zeit = new Date().toISOString()) {
    const stand = o.sammelt ? "sammelt" : o.haelt ? "haelt" : "getauscht";
    return { stand, grund: o.sammelt || o.haelt || null, schritt: o.ziel, tat: o.tat, rot: o.rot, vorher: urteilKurz(o.vor), nachher: urteilKurz(o.nach), gesetz: welt.gesetz || [], weltAlterS: welt.alterS == null ? null : welt.alterS, tafel: [], landungen: o.landungen, zeit }; // prettier-ignore
}
function urteilAblegen(koepfe, u, ort = urteilOrt()) {
    fs.mkdirSync(ort, { recursive: true });
    for (const k of koepfe) {
        const d = path.join(ort, k + ".json");
        if (u.stand !== "getauscht" && fs.existsSync(d) && JSON.parse(fs.readFileSync(d, "utf8")).stand === "getauscht") continue;
        fs.writeFileSync(d, JSON.stringify({ kopf: k, ...u }, null, 1));
    }
}
const URTEIL_SEITE = "const S = r._sprossenStand || new Map(); return { sprossen: [...S].map(([id, s]) => [id, s.schweigt ? 'STILL: ' + s.schweigt : s.rot.join(', ')]), alterS: Math.round((Date.now() - performance.timeOrigin) / 1000) };"; // prettier-ignore
// die Welt nach dem Schritt (EIN Lese-Ruf, keine Tür): die Gesetz-Zeilen der Leitern, deren Bücher der Schritt berührte, und ihr Alter
async function urteilWelt(o) {
    const texte = (o.dateien || []).filter((d) => /\.js$/.test(d)).map((d) => gitRuf("show", `HEAD:${d}`).stdout);
    const w = (await leseRuf(URTEIL_SEITE)).ergebnis || {};
    return { gesetz: urteilGesetz(w.sprossen, urteilLeitern(texte)), alterS: w.alterS };
}
// die Zeilen für den Autor (rein)
function urteilZeilen(u) {
    const z = (s) => (!s ? "—" : s.fehlt ? `kein Stand (${s.fehlt.slice(0, 80)})` : null);
    const offen = (s) => (s && s.offen ? Object.entries(s.offen).map(([k, v]) => `${k} ${v}`).join(", ") || "nichts" : "?");
    const v = u.vorher, n = u.nachher; // prettier-ignore
    const aus = [`URTEIL ${u.kopf.slice(0, 8)} — ${u.stand === "getauscht" ? `die Welt zog ihn im Schritt ${String(u.schritt).slice(0, 8)}${u.weltAlterS == null ? "" : `, die Welt ist ${u.weltAlterS} s alt`}` : `${u.stand === "sammelt" ? "die Folge sammelt" : "die Folge hält"}: ${u.grund}`} (${u.zeit})`]; // prettier-ignore
    if (u.stand !== "getauscht") return aus;
    aus.push(`  ${u.tat.join(" · ")}`);
    if (v || n) aus.push(z(v) || z(n) ? `  vorher ${z(v) || v.ms + " ms"} → nachher ${z(n) || n.ms + " ms"}` : `  Bildzeit ${v.ms} → ${n.ms} ms · ${v.dc} → ${n.dc} Aufrufe · ${v.dreiecke} → ${n.dreiecke} Dreiecke · offen ${offen(v)} → ${offen(n)}`); // prettier-ignore
    for (const r of u.rot) aus.push(`  ROT: ${r}`);
    for (const g of u.gesetz) aus.push(`  GESETZ ${g.id} ${g.urteil}${g.wort ? ": " + g.wort : ""}`);
    if (!u.gesetz.length) aus.push("  GESETZ: kein `_sprosse` in den berührten Büchern");
    for (const t of u.tafel) aus.push(`  TAFEL ${t}`);
    return aus;
}
// `urteil [<kopf>] --port <n>`: EIN Lese-Ruf je Takt (die Ablage und `/akt`, frei an der Tür), bis die Folge den Kopf getauscht hat;
// Ausgang 1 bei ROT der Welt oder eines Gesetzes, 2 ohne Urteil
async function urteilBefehl(was) {
    const ohneUrteil = (z) => (console.log(z), process.exit(2));
    const kopf = gitText("rev-parse", `${was || "HEAD"}^{commit}`);
    const datei = path.join(urteilOrt(), kopf + ".json");
    gitRuf("fetch", "-q", "origin", "welt");
    if (!fs.existsSync(datei) && gitRuf("merge-base", "--is-ancestor", kopf, "origin/welt").status !== 0)
        return ohneUrteil(`URTEIL ${kopf.slice(0, 8)}: der Kopf liegt nicht auf origin/welt — die Folge zieht nur die Linie (schiebe ihn)`); // prettier-ignore
    let gesagt = null;
    // gezählt wird in Takten des Lesens (URTEIL.taktMs), nie an der Wanduhr (die Warte-Wand)
    for (let takt = 0; ; takt++) {
        const u = fs.existsSync(datei) ? JSON.parse(fs.readFileSync(datei, "utf8")) : null;
        if (u && u.stand === "getauscht") {
            for (const z of urteilZeilen(u)) console.log(z);
            process.exitCode = u.rot.length || u.gesetz.some((g) => g.urteil === "ROT") ? 1 : 0;
            return;
        }
        if (u && gesagt !== u.stand + u.grund) (gesagt = u.stand + u.grund), console.log(urteilZeilen(u)[0]);
        if (!u) {
            const welt = (await rufe("/akt").catch(() => ({}))).welt;
            if (welt && gitRuf("merge-base", "--is-ancestor", kopf, welt).status === 0) return ohneUrteil(`URTEIL ${kopf.slice(0, 8)}: die Welt trägt ihn (Kopf ${welt.slice(0, 8)}), aber die Folge legte kein Urteil ab — sie zog ihn vor ihrem Urteil-Code`); // prettier-ignore
            if (!gesagt) (gesagt = "wartet"), console.log(`URTEIL ${kopf.slice(0, 8)}: die Folge hat ihn noch nicht gezogen (Welt an ${String(welt || "?").slice(0, 8)}) — ich warte`); // prettier-ignore
        }
        if (takt * URTEIL.taktMs >= URTEIL.wartMs) {
            process.exitCode = 2;
            return console.log(`URTEIL ${kopf.slice(0, 8)}: kein Urteil binnen ${URTEIL.wartMs / 60000} min`);
        }
        await sleep(URTEIL.taktMs);
    }
}
// DER GRIFF (Koordinator 4.12. K2, Band: Unreal Multi-User Editing — ein Asset, das ein anderer in der Sitzung geändert und nicht
// gespeichert hat, trägt sein Zeichen im Content Browser, wer es dennoch ändert, sieht WER; das Schloss bleibt freiwillig): je Datei
// eines Tauschs die anderen Autoren, deren Tausch derselben Datei ungelandet (`gebucht` falsch) jünger als GRIFF_MS in der Welt
// steht, je Autor der jüngste — rein über `tauschBild`; kein Schloss, nur der Name
const GRIFF_MS = 1800000;
function griffZeilen(bild, dateien, autor) {
    const je = new Map();
    for (const t of bild || []) {
        if (!dateien.includes(t.datei) || t.autor === autor || t.autor === "laden" || t.gebucht || t.seitS * 1000 >= GRIFF_MS) continue;
        const k = t.datei + "|" + t.autor;
        if (!je.has(k) || je.get(k).seitS > t.seitS) je.set(k, t);
    }
    return [...je.values()].map((t) => `${t.datei} hält ${t.autor} seit ${Math.max(1, Math.round(t.seitS / 60))} min (Kopf ${String(t.kopf).slice(0, 8)}, ungelandet)`); // prettier-ignore
}
// trägt die Welt diese Fassung (rein): der letzte Tausch je Datei seit dem Laden (`/akt` tausch, mit Blob) gleich der Fassung am Ziel
function folgeTraegt(tausch, amZiel) {
    const letzt = new Map();
    for (const t of tausch || []) letzt.set(t.datei, t.blob || null);
    return (d) => !!letzt.get(d) && letzt.get(d) === amZiel(d);
}
// DER STAND DER WELT STATT EINER ZEILE JE AKTE (Koordinator 4.12. (d): von 583 roten Zeilen der Meister-Folge an 79 Schritten waren
// 421 „Preis FEHLT“ je Tafel-Akte — derselbe Grund an jeder Akte, kein Macher kann ihn heilen): ein Grund, den nur die Welt trägt,
// steht EINMAL als Stand-Zeile, wieder erst, wenn er wechselt (Ziffern und die Liste der Akte gleich)
const standGesagt = new Map();
const standSchluessel = (g) => String(g).replace(/\d+(\.\d+)?/g, "n").replace(/Akt n [^·]*· [^·]*?(?= · |\s*$)/g, "Akt").replace(/(Akt)( · Akt)+/g, "$1").trim(); // prettier-ignore
function standSag(uhr, klasse, grund, sag = console.log) {
    const k = standSchluessel(grund);
    if (standGesagt.get(klasse) === k) return false;
    standGesagt.set(klasse, k);
    sag(`FOLGE ${uhr()} STAND DER WELT: ${grund}`);
    return true;
}
// DIE TAFEL-AKTE AUS DEM NERV (Hebel 1, scripts/lib/tafel-akte.cjs): `folge --tafel <pm-baum> --geraet <klasse>` liest nach jedem
// Takt den Stand der Gesetze (`_sprossenStand`, wie `karte`) und schreibt je nächster Sprosse einer Leiter, die GRÜN steht, ihre Akte
// nach punkte-maschine — nur an einem sauberen Kopf von origin/welt oder origin/main (`gelandet`: liegt er schon im main), der Preis
// aus derselben Welt (`punkte.cjs welt-preis` im pm-Baum). Ein Grund ohne Akte steht je Kopf und Wortlaut EINMAL in der Zeile.
const tafelGemeldet = new Set();
// DER BILD-POSTEN DES BLIND-RICHTERS (koordinator 4.12., Kopf 10: 346 Sprossen der Karte 2 tragen einen Blind-Teil, `tafel-buch`
// hält sie bis zur Akte des Blind-Richters — und kein Bild kam passiv): trägt eine neue Ort-Akte der Folge den Blind-Teil ihrer
// Wortliste (`tafel.blind`) und steht die Welt an ihrem Ort, nimmt die Folge mit dem Weg von `blick` EIN Bild (kein Akt, kein Türhalt,
// keine Kamera) und legt es mit Kopf, Ort, Pose, Uhr der Welt und der Referenz (die Referenz-Tafel am Zweig koordination, `BLIND_POSTEN.referenz`: die Ordner,
// die die Leiter richten) als Posten nach artifacts/werkbank/blind-posten/<leiter>.<n>/ — dort liest ihn der Blind-Richter
// (vision/pruefer/paare.cjs `--spiel`). Die Akte trägt Pfad, Hash und Maße des Postens. Ein Ort ohne Lage (ein Name statt x,z) oder
// mehr als BLIND_POSTEN.nahM neben dem Spieler bekommt keinen Posten — beim Namen
const BLIND_POSTEN = Object.freeze({ nahM: 32, dir: "blind-posten", referenz: "origin/koordination:referenz/TAFEL.md" });
function referenzFuer(tafelMd, leiter) {
    const aus = [];
    for (const z of String(tafelMd || "").split("\n")) {
        const c = z.split("|").map((x) => x.trim());
        const ordner = /^`([^`]+)`$/.exec(c[1] || "");
        if (ordner && (c[5] || "").split(/\s*·\s*/).includes(leiter)) aus.push(`referenz/bogen/${ordner[1]}.jpg`);
    }
    return aus;
}
async function blindPosten(akten, k, k8, geraet) {
    const blind = akten.filter((a) => a.akte.tafel && Array.isArray(a.akte.tafel.blind) && a.akte.tafel.blind.length);
    if (!blind.length) return [];
    const zahlen = (s) => (String(s || "").match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    const [px, pz] = zahlen(k.ort);
    const amOrt = (a) => {
        const z = zahlen(a.akte.welt.ort);
        if (z.length < 2) return a.akte.welt.ort ? `der Ort „${a.akte.welt.ort}“ nennt keine Lage` : null;
        const d = Math.hypot(z[z.length - 2] - px, z[z.length - 1] - pz);
        return d <= BLIND_POSTEN.nahM ? null : `der Ort ${a.akte.welt.ort} liegt ${Math.round(d)} m neben dem Spieler`;
    };
    const hier = blind.filter((a) => !amOrt(a));
    const zeilen = blind.filter((a) => amOrt(a)).map((a) => `${a.id} kein Bild-Posten — ${amOrt(a)}`);
    if (!hier.length) return zeilen;
    const t0 = Date.now();
    const pose = await leseRuf("const c = r.state.camera; const d = c.getWorldDirection(new THREE.Vector3()); return { kamera: c.position.toArray().map((v) => +v.toFixed(2)), blick: d.toArray().map((v) => +v.toFixed(3)), fov: c.fov, gier: +r.state.yaw.toFixed(3), nick: +r.state.pitch.toFixed(3), uhr: +r.state.timeOfDay.toFixed(4), saison: r.state.season, wetter: r.state.weather };").then((t) => t.ergebnis); // prettier-ignore
    const jpg = await blickNehmen({ blind: true });
    const ms = Date.now() - t0;
    const sha = require("crypto").createHash("sha256").update(jpg).digest("hex");
    const md = gitRuf("show", BLIND_POSTEN.referenz);
    const name = `${k8}-${geraet}-${px}_${pz}-${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}`;
    for (const a of hier) {
        const dir = ablage(BLIND_POSTEN.dir, `${a.akte.leiter}.${a.akte.sprosse}`);
        fs.mkdirSync(dir, { recursive: true });
        const posten = { leiter: a.akte.leiter, sprosse: a.akte.sprosse, sha: a.akte.sha, geraet, ort: a.akte.welt.ort || k.ort, spieler: k.ort, pose, blind: a.akte.tafel.blind, urteil: a.akte.tafel.urteil, referenz: md.status === 0 ? referenzFuer(md.stdout, a.akte.leiter) : [], bild: { datei: name + ".jpg", sha256: sha, bytes: jpg.length, ms, quelle: "werkbank blick (Page.captureScreenshot, kein Akt)" } }; // prettier-ignore
        fs.writeFileSync(path.join(dir, name + ".jpg"), jpg);
        fs.writeFileSync(path.join(dir, name + ".json"), JSON.stringify(posten, null, 1));
        a.akte.blindPosten = { datei: path.relative(root, path.join(dir, name + ".jpg")).split(path.sep).join("/"), sha256: sha, bytes: jpg.length, ms, pose, referenz: posten.referenz }; // prettier-ignore
        zeilen.push(`${a.id} BILD-POSTEN ${a.akte.blindPosten.datei} (${Math.round(jpg.length / 1024)} KB, ${ms} ms, kein Akt) · Blind: ${a.akte.tafel.blind.join(" · ").slice(0, 80)} · Referenz ${posten.referenz.join(", ") || "keine in referenz/TAFEL.md"}`); // prettier-ignore
    }
    return zeilen;
}
// `zu`: jede Zeile dieses Takts für das Urteil des Kopfs (`urteilAblegen`). Ein Grund ohne Akte steht im Log nur, wenn der vorige
// Takt ihn nicht schon trug — je Wortlaut, nie je Kopf (4.12.: 33 Zeilen „keine Akte“, dieselben 18 Gründe an jedem neuen Kopf). Der
// Takt, der die Gründe ganz las (nach `K.nicht`), ersetzt die Menge; einer, der früher endet, ergänzt sie nur
let tafelVorher = new Set();
async function folgeTafel(pm, geraet, uhr, zu = []) {
    const T = require("./lib/tafel-akte.cjs");
    const jetzt = new Set();
    const sag = (was) => {
        zu.push(was);
        const k = was.replace(/^[0-9a-f]{8} /, "");
        if (!tafelVorher.has(k)) console.log(`FOLGE ${uhr()} TAFEL: ${was}`);
        tafelVorher.add(k), jetzt.add(k);
    };
    const kopf = gitText("rev-parse", "HEAD");
    const k8 = kopf.slice(0, 8);
    // die Vorstufe der Sauberkeit (Koordinator 4.12.): nur Arbeit in einer Datei, die die Seite lädt (index.html + FADEN_QUELLE der
    // Fäden), hindert. `-z` am rohen stdout: gitText kürzt die erste Porcelain-Zeile um ihr Leerzeichen („tamm/…“, 4496 4.12.);
    // ein Umbenennen (R/C) trägt den alten Pfad als eigenen Eintrag dahinter
    const roh = gitRuf("status", "--porcelain", "-z", "--untracked-files=no").stdout.split("\0");
    const wip = [];
    for (let i = 0; i < roh.length; i++) if (roh[i]) wip.push(roh[i].slice(3)), /^[RC]/.test(roh[i]) && i++; // prettier-ignore
    // die Listen am Kopf (`git show`, wie der Plan der Folge): trägt index.html oder das Stamm-Buch der FADEN_QUELLE selbst Arbeit, lädt
    // die Seite es — es hindert ohnehin; sonst ist der Kopf der Baum
    const quellen = gitText("grep", "-l", "FADEN_QUELLE = Object.freeze(", "HEAD", "--", "stamm").split("\n").filter(Boolean);
    const H = T.arbeitHindert(wip, T.geladeneDateien(gitText("show", "HEAD:index.html"), quellen.map((q) => gitText("show", q))));
    if (H.hindert.length) return sag(`${k8} keine Akte — der Baum trägt ungebuchte Arbeit, die die Seite lädt: ${H.hindert.slice(0, 3).join(", ")}${H.hindert.length > 3 ? " …" : ""}`); // prettier-ignore
    for (const z of ["welt", "main", T.TAFEL.zweig]) gitRuf("fetch", "-q", "origin", z);
    const auf = (z) => gitRuf("merge-base", "--is-ancestor", kopf, "origin/" + z).status === 0;
    const gelandet = auf("main");
    if (!gelandet && !auf("welt")) return sag(`${k8} keine Akte — der Kopf liegt weder auf origin/welt noch auf origin/main`);
    // DER STAND OHNE BAU (4.12., 4496 14:22: „TAFEL WIRFT: read ECONNRESET“ — der Ruf trug je Sprosse ihr ganzes `bau`): nur, was
    // die Akte liest; nur über /lesen (kein Akt, kein Bruch des Preis-Fensters); reißt er, steht der Grund — nie ein Wurf, nie ein eval
    const STAND = "const S = r._sprossenStand || new Map(); const jetzt = r.state.spielZeit; const p = r.state.playerMesh.position; return { sprossen: [...S].map(([id, s]) => ({ id, masse: s.masse, rot: s.rot, wo: s.wo, orte: s.orte, raum: s.raum, schweigt: s.schweigt, jeOrt: s.jeOrt, richter: s.richter, akt: s.akt, seitS: Math.round(jetzt - s.seit) })), ort: Math.round(p.x) + ',' + Math.round(p.z), saat: typeof r._saat === 'function' ? r._saat() : null };"; // prettier-ignore
    const t = await leseRuf(STAND).catch((e) => ({ fehler: `/lesen: ${e.message}` }));
    const k = t && t.ergebnis;
    if (!k) return zu.push(`keine Akte — die Welt gibt ihren Stand nicht`), standSag(uhr, "lesen", `die Tafel liest den Stand nicht (${String((t && t.fehler) || "leer").slice(0, 120)})`); // prettier-ignore
    const buch = T.buchAus(JSON.parse(gitText("show", `origin/${T.TAFEL.zweig}:${T.TAFEL.karte}`)));
    // die Wortliste (plan/worte.json, `punkte.cjs worte`): fehlt sie am Zweig, gilt der Übergang über SPROSSE_RICHTER
    const wl = gitRuf("show", `origin/${T.TAFEL.zweig}:${T.TAFEL.worte}`);
    const worte = wl.status === 0 ? T.worteAus(JSON.parse(wl.stdout)) : null;
    const K = T.kandidaten({ sprossen: k.sprossen, buch, worte, kopf, gelandet, geraet, port: PORT, ort: k.ort, saat: k.saat, datum: new Date().toISOString() }); // prettier-ignore
    for (const x of K.nicht) sag(`${k8} ${x.id} keine Akte — ${x.grund}`);
    // DAS TOR (same.preis): keine Leiter des Buchs, keine Akte — sein Urteil einmal je Stand (GRÜN, ROT beim Wort, STILL beim Grund)
    for (const x of K.tore || []) standSag(uhr, "tor " + x.id, `TOR ${x.id} (Ship-Tor v1.0, keine Leiter des Buchs, keine Akte): ${x.urteil}${x.rot.length && x.urteil === "ROT" ? " — " + x.rot.join(", ") : ""}${x.grund ? " — " + x.grund : ""} · ${x.masse.map((w) => w.wort + " " + (typeof w.wert === "number" ? Math.round(w.wert * 10) / 10 : "—") + " (" + w.richtung + " " + w.soll + ")").join(" · ")}`); // prettier-ignore
    tafelVorher = jetzt;
    for (const a of K.akten) if (H.frei.length) a.akte.welt.arbeitFrei = H.frei; // die Arbeit im Baum, die die Seite nie lädt (beim Namen)
    const neu = K.akten.filter((a) => !tafelGemeldet.has(a.datei) && gitRuf("cat-file", "-e", `origin/${T.TAFEL.zweig}:${T.TAFEL.dir}/${a.datei}`).status !== 0);
    if (!neu.length) return null;
    // DER PREIS IST PASSIV (Koordinator 4.12., Wort des Schöpfers 15:00: „das system, das sich selbst passiv automatisch hält“): kein
    // Ruhe-Tor, kein Warten, keine Fahrt, kein Kern-Zähler — EIN Lese-Akt (/lesen, kein Akt der Tür) am Bild-Zeit-Ring der Welt
    // (stamm/dirigent-regler.js `_preisFenster`: p95/max der letzten 60 s), dazu VRAM (der Abgriff, ohne GC: strenger) und Heap
    // (performance.memory, ohne GC: strenger). Brach ein Akt, ein Tausch oder ein Neu-Laden das Fenster, fehlt der Preis beim Namen der
    // Marke — die Zahlen stehen als Zeuge daneben (die Mitlast der Macher ist nie der Preis des Spiels). Der Preis wirft nie die Akte
    const PREIS = "const F = typeof r._preisFenster === 'function' ? r._preisFenster() : { fehlt: 'die Welt trägt den Ring nicht (stamm/dirigent-regler.js _preisFenster)' }; const v = window.__vram, m = performance.memory; return { F, vram_mb: v && v.nTexturen + v.nPuffer > 0 ? Math.round((v.puffer + v.texturen) / 104857.6) / 10 : null, heap_mb: m ? Math.round(m.usedJSHeapSize / 104857.6) / 10 : null };"; // prettier-ignore
    const pr = await leseRuf(PREIS).catch((e) => ({ fehler: "/lesen: " + e.message }));
    const pe = pr && pr.ergebnis,
        F = pe && pe.F;
    const p = !F
        ? { fehlt: "der Ring der Bildzeit gab nichts (" + String((pr && pr.fehler) || "leer").slice(0, 160) + ")" }
        : F.fehlt
          ? { fehlt: F.fehlt }
          : F.stehtNicht
            ? { fehlt: F.stehtNicht, fenster: { ...F, vram_mb: pe.vram_mb, heap_mb: pe.heap_mb } }
            : !F.sauber
            ? { fehlt: "das Fenster brach: " + F.brach.join(" · "), fenster: { ...F, vram_mb: pe.vram_mb, heap_mb: pe.heap_mb } }
            : { preis: { bild_p95_ms: F.bild_p95_ms, bild_max_ms: F.bild_max_ms, bilder: F.bilder, sekunden: F.sekunden, vram_mb: pe.vram_mb, heap_mb: pe.heap_mb, fenster: { sauber: true }, quelle: "passiv: der Bild-Zeit-Ring der Welt (" + F.sekunden + " s, kein Akt, kein Tausch, kein Neu-Laden im Fenster), VRAM und Heap ohne GC — EIN Lese-Akt" } }; // prettier-ignore
    for (const a of neu) a.akte.preis = p.preis || { fehlt: p.fehlt || "der Ring ohne Preis", ...(p.fenster ? { fenster: p.fenster } : {}) };
    // der Bild-Posten des Blind-Richters (nach dem Preis: das Bild bricht kein Fenster, es ist kein Akt); reißt er, steht der Grund
    for (const z of await blindPosten(neu, k, k8, geraet).catch((e) => [`kein Bild-Posten — ${e.message}`])) zu.push(z), console.log(`FOLGE ${uhr()} TAFEL ${z}`); // prettier-ignore
    const s = T.schiebe(folgeGit(root), neu, { nachricht: `tafel: ${neu.map((a) => a.id + " " + a.akte.tafel.urteil).join(" · ")} am ${k8}${gelandet ? " (gelandet)" : " (welt)"} · ${geraet} · Preis ${p.preis ? "p95 " + p.preis.bild_p95_ms + " ms" : "fehlt"}` }); // prettier-ignore
    if (s.fehler) return standSag(uhr, "git", `die Tafel schiebt ihre Akte nicht — ${s.fehler}`);
    for (const a of neu) tafelGemeldet.add(a.datei);
    // der fehlende Preis ist der Stand der Welt, nie die Zeile der Akte (`standSag`): die Akte trägt ihn ganz
    if (p.fehlt) standSag(uhr, "preis", `der Preis fehlt — ${p.fehlt}`);
    else standGesagt.delete("preis");
    for (const a of neu) {
        const z = `TAFEL-AKTE ${a.id} ${a.akte.tafel.urteil}${a.akte.tafel.wo ? " am Ort " + a.akte.tafel.wo : ""} · Kopf ${k8}${gelandet ? " (gelandet)" : " (welt)"} · ${a.akte.preis.fehlt ? "ohne Preis (Stand der Welt)" : "Preis p95 " + a.akte.preis.bild_p95_ms + " ms, max " + a.akte.preis.bild_max_ms + " ms, VRAM " + a.akte.preis.vram_mb + " MB"} → ${T.TAFEL.zweig} ${String(s.commit || "").slice(0, 8)} ${T.TAFEL.dir}/${a.datei}`; // prettier-ignore
        zu.push(z);
        console.log(`FOLGE ${uhr()} ${z}`);
    }
    return s;
}
// `folge [--takt 60] [--einmal] [--lebt] [--tafel <pm-baum> --geraet <klasse>]`: die Schleife (still, solange der Baum main trägt; ein Halt steht je Stand einmal)
async function folgeBefehl() {
    if (SELBST) {
        const f = [];
        const M = [
            { id: "koerper", scripts: ["koerper-core.js"] },
            { id: "phyto", scripts: ["phyto-core.js", "foundry-core.js"] },
        ];
        const soll = (dateien, kerne, laden, stamm = "") => {
            const p = folgePlan(dateien, M, wurzelBuecher(`<script src="koerper-core.js?v=1"></script><script src="welt-licht.js?v=1" defer></script>`, M)); // prettier-ignore
            if (p.kerne.join() !== kerne || p.laden.join() !== laden || p.stamm.join() !== stamm) f.push(`folgePlan(${dateien.join(", ")}) = [${p.kerne.join()}] [${p.laden.join()}] [${p.stamm.join()}], Soll [${kerne}] [${laden}] [${stamm}]`); // prettier-ignore
        };
        // DAS BILD LEBT ODER IST TOT (`bildUrteil`, `bildZeile`): der Zähler steht → tot nach der Frist (≤ 30 s gemeldet); er läuft mit
        // 0 Rufen bei bereiter Welt → tot; der Ladeschirm → nicht tot bis zu seiner Frist; das lebende Bild, ein Akt, die ruhende Welt → nie
        {
            const S = (o) => ({ herkunft: 1, bilder: 100, rufe: 900, bereit: true, lade: false, tausch: false, loop: true, verloren: false, verdeckt: false, ...o }); // prettier-ignore
            const lauf = (proben, aktEnde = null) => {
                let st = null, erst = null; // prettier-ignore
                for (const [t, s, ruht] of proben) {
                    const u = bildUrteil(st, s, { jetzt: t * 1000, ruht: ruht || null, aktEnde });
                    st = u.stand;
                    if (u.tot && erst == null) erst = [t, u.tot];
                }
                return erst;
            };
            const steht = lauf([[0, S()], [10, S({ bilder: 160 })], [20, S({ bilder: 160 })], [30, S({ bilder: 160 })], [40, S({ bilder: 160 })]]); // prettier-ignore
            if (!steht || steht[0] !== 30 || !/kein neues Bild seit 20 s/.test(steht[1])) f.push(`bildUrteil Zähler steht: ${JSON.stringify(steht)}`); // prettier-ignore
            const leer = lauf([[0, S()], [10, S({ bilder: 160, rufe: 0 })], [20, S({ bilder: 220, rufe: 0 })], [30, S({ bilder: 280, rufe: 0 })]]); // prettier-ignore
            if (!leer || leer[0] !== 30 || !/0 Zeichen-Rufe/.test(leer[1])) f.push(`bildUrteil 0 Rufe bei bereit: ${JSON.stringify(leer)}`);
            const lade = lauf([[0, S({ lade: true, bilder: 3 })], [10, S({ lade: true, bilder: 3 })], [200, S({ lade: true, bilder: 3 })], [250, S({ bilder: 9 })], [260, S({ bilder: 70 })]]); // prettier-ignore
            if (lade) f.push(`bildUrteil Ladeschirm ist kein totes Bild: ${JSON.stringify(lade)}`);
            const ladeEwig = lauf([[0, S({ lade: true })], [150, S({ lade: true })], [300, S({ lade: true })]]);
            if (!ladeEwig || ladeEwig[0] !== 300 || !/Ladeschirm steht seit 300 s/.test(ladeEwig[1])) f.push(`bildUrteil Ladeschirm über der Frist: ${JSON.stringify(ladeEwig)}`); // prettier-ignore
            const wechsel = lauf([[0, S({ tausch: true, lade: true })], [120, S({ tausch: true, lade: true })]]);
            if (!wechsel || !/Welt-Wechsel am Ort steht seit 120 s/.test(wechsel[1])) f.push(`bildUrteil Welt-Wechsel über der Frist: ${JSON.stringify(wechsel)}`); // prettier-ignore
            const lebend = lauf([0, 10, 20, 30, 40, 50].map((t) => [t, S({ bilder: 100 + 60 * t })]));
            if (lebend) f.push(`bildUrteil lebendes Bild: ${JSON.stringify(lebend)}`);
            const akt = lauf([[0, S()], [10, S(), "ein Akt hält die Tür"], [20, S(), "ein Akt hält die Tür"], [30, S(), "ein Akt hält die Tür"], [40, S({ bilder: 101 })]]); // prettier-ignore
            if (akt) f.push(`bildUrteil ein Akt hält den Loop gewollt: ${JSON.stringify(akt)}`);
            // die stumme Seite nach einem Akt der Welt (Umstellen → Laden): 22 s Stau ist kein Tod, erst die Frist des Ladens; ohne Akt tot nach 20 s
            const stau = lauf([[0, S()], [10, null], [32, null], [40, S({ bilder: 400 })]], 0);
            if (stau) f.push(`bildUrteil stumme Seite nach dem Umstellen ist Stau, kein Tod: ${JSON.stringify(stau)}`);
            const stauEwig = lauf([[0, S()], [100, null], [200, null], [300, null]], 0);
            if (!stauEwig || stauEwig[0] !== 300 || !/Frist des Ladens 300 s/.test(stauEwig[1])) f.push(`bildUrteil stumme Seite über der Ladefrist: ${JSON.stringify(stauEwig)}`); // prettier-ignore
            const laedtStumm = lauf([[0, S({ lade: true })], [10, null], [100, null], [200, S({ bilder: 5 })]]);
            if (laedtStumm) f.push(`bildUrteil Ladeschirm, dann stumm: ${JSON.stringify(laedtStumm)}`);
            if (!heilKreist(1000, 1000 + 300000) || heilKreist(1000, 1000 + 700000) || heilKreist(null, 5)) f.push("heilKreist: zweimal binnen 600 s kreist, danach nicht, nie geheilt nie"); // prettier-ignore
            const ohneMotor = lauf([[0, { herkunft: 2, gebrochen: "THREE fehlt nach dem Laden der Seite" }]]);
            if (!ohneMotor || ohneMotor[0] !== 0 || !/THREE fehlt/.test(ohneMotor[1])) f.push(`bildUrteil Seite ohne THREE ist tot beim ersten Schlag: ${JSON.stringify(ohneMotor)}`); // prettier-ignore
            const stumm = lauf([[0, S()], [10, null], [20, null], [30, null]]);
            if (!stumm || stumm[0] !== 20 || !/antwortet seit 20 s nicht/.test(stumm[1])) f.push(`bildUrteil die Seite antwortet nicht: ${JSON.stringify(stumm)}`); // prettier-ignore
            const neu = lauf([[0, S({ bilder: 5000 })], [10, S({ herkunft: 2, bilder: 4 })], [20, S({ herkunft: 2, bilder: 60 })]]);
            if (neu) f.push(`bildUrteil eine neue Seite zählt neu: ${JSON.stringify(neu)}`);
            const z1 = bildZeile(null, { bild: { tot: "kein neues Bild seit 20 s" } });
            const z2 = bildZeile(z1.wort, { heilt: { grund: "DAS BILD IST TOT: x", seitS: 4 }, bild: { tot: "x" } });
            const z3 = bildZeile(z2.wort, { bild: { tot: null, bilder: 80, rufe: 700 } });
            const z4 = bildZeile(z3.wort, { bild: { tot: null } });
            const z5 = bildZeile(null, {});
            if (!/^ROT: DAS BILD IST TOT/.test(z1.zeile) || !/^ROT: DIE WELT HEILT seit 4 s/.test(z2.zeile) || !/^GEHEILT: .*80 Bilder, 700/.test(z3.zeile) || z4.zeile || z5.zeile) f.push(`bildZeile: ${JSON.stringify([z1, z2, z3, z4, z5])}`); // prettier-ignore
        }
        soll(["koerper-core.js", "scripts/werkbank.cjs", "CLAUDE.md", "package.json"], "koerper", "");
        soll(["phyto-core.js", "foundry-core.js"], "phyto", "");
        soll(["koerper-core.js", "stamm/dienst.js", ".github/workflows/check.yml", "spec/abnahme/soll-tafel.json"], "koerper", "", "stamm/dienst.js");
        soll(["stamm/siedlung-bewohner.js", "index.html"], "", "index.html", "stamm/siedlung-bewohner.js");
        // die Studio-Seite worlds/fachwerk/index.html gehört dem Reiter (fluss 21): bis hier lud sie die Welt neu
        soll(["index.html", "worlds/fachwerk/index.html", "worlds/tor-ziele.json", ".gitignore"], "", "index.html,worlds/tor-ziele.json");
        soll(["welt-licht.js", "koerper-core.js"], "koerper", "", "welt-licht.js");
        // der Faden des Gesetzes tauscht heiß: sein Name kommt aus der Quelle des Stamms, nie aus einer Liste der Werkbank
        const faden = fadenBuch('AnazhRealm.FADEN_QUELLE = Object.freeze({\n    faden: "voxel-worker.js",\n    kerne: []');
        if (faden.join() !== "voxel-worker.js") f.push(`fadenBuch = [${faden.join()}], Soll [voxel-worker.js]`);
        {
            const p = folgePlan(["voxel-worker.js", "stamm/dienst.js"], M, faden);
            if (p.laden.length || p.stamm.join() !== "voxel-worker.js,stamm/dienst.js") f.push(`folgePlan(voxel-worker.js) = laden [${p.laden.join()}] stamm [${p.stamm.join()}], Soll laden [] stamm [voxel-worker.js,stamm/dienst.js]`); // prettier-ignore
        }
        // DIE FOLGE HÄLT SICH SELBST: ein Buch des Werkzeugs, dessen Platte sich nach dem ersten Blick änderte, steht beim Namen (ein
        // später geladenes zählt ab seinem ersten Blick, ein Buch außerhalb von scripts/ nie); der Hüter lebt, ein toter Prozess nicht
        {
            const L = (n) => path.join(root, "scripts", "lib", n);
            const t = { [__filename]: 1, [L("a.cjs")]: 1, [L("b.cjs")]: 5, [path.join(root, "x.js")]: 1 };
            const cache = [L("a.cjs"), path.join(root, "x.js")];
            const blick = eigenerCode(() => cache, (f) => t[f]);
            const b0 = blick().join();
            (t[L("a.cjs")] = 2), (t[path.join(root, "x.js")] = 9), cache.push(L("b.cjs"));
            const b1 = blick().join();
            t[L("b.cjs")] = 6;
            const b2 = blick().join();
            if (`${b0} | ${b1} | ${b2}` !== " | scripts/lib/a.cjs | scripts/lib/a.cjs,scripts/lib/b.cjs") f.push(`eigenerCode: ${b0} | ${b1} | ${b2}`); // prettier-ignore
            if (!folgeHueterLebt(process.pid) || folgeHueterLebt(2147483646)) f.push("folgeHueterLebt: der eigene Prozess lebt nicht oder ein toter lebt");
        }
        // DER STAND WARTET IN LESE-RUFEN (nie ein Halter über die Frist), sagt es EINMAL ab 60 s und gibt nach 600 s beim Grund auf;
        // der Streifen nennt beim Rot des Stands den Akt als Täter, die Streifen der Welt stehen je Wechsel EINMAL im Log; der Nerv
        // trägt Autor und Baum und seinen eigenen Streifen
        {
            let t = 0;
            const gesagt = [];
            const antworten = [{ fehler: "ECONNREFUSED" }, { ergebnis: { nein: "das Buch fehlt" } }, ...Array(40).fill({ ergebnis: { nein: "ein Bild der lebenden Welt dauert 4100 ms" } }), { ergebnis: { ms: 31 } }]; // prettier-ignore
            const b = await folgeBereit(async () => antworten.shift(), () => t, async (ms) => void (t += ms), (z) => gesagt.push(z));
            if (b.bildMs !== 31 || b.wartMs !== 84000 || gesagt.length !== 1 || !/seit 60 s — ein Bild der lebenden Welt dauert 4100 ms/.test(gesagt[0])) f.push(`folgeBereit: ${JSON.stringify(b)} · ${gesagt.join(" | ")}`); // prettier-ignore
            t = 0;
            const nie = await folgeBereit(async () => ({ ergebnis: { nein: "der Stamm lebt nicht" } }), () => t, async (ms) => void (t += ms), () => {}).then(() => "gab auf nie", (e) => e.message); // prettier-ignore
            if (!/binnen 600 s nicht bereit für den Stand — der Stamm lebt nicht/.test(nie)) f.push(`folgeBereit ohne Welt: ${nie}`);
            // der Augenblick der Bereitschaft steht am Blick, der sie zuerst sah (nach 9 s), nie am späteren Kopf des Takts; eine
            // Welt, deren Laden die Folge nie sah, nennt keinen
            {
                t = 1000;
                const B = new Map(), z = []; // prettier-ignore
                const w = [{ ergebnis: { herkunft: 0, nein: "der Ladeschirm steht" } }, { ergebnis: { herkunft: 0, nein: "das Buch fehlt" } }, { ergebnis: { herkunft: 0, ms: 20 } }]; // prettier-ignore
                await folgeBereit(async () => w.shift(), () => t, async (ms) => void (t += 2 * ms), (x) => z.push(x), B);
                t = 99000;
                const j = await folgeJung(B, (x) => z.push(x), async () => ({ ergebnis: { herkunft: 0, ms: 20 } }), () => t);
                const B2 = new Map();
                await folgeBereit(async () => ({ ergebnis: { herkunft: 0, ms: 20 } }), () => t, async () => {}, (x) => z.push(x), B2);
                if (B.get(0) !== 9000 || z.length !== 1 || !/die Welt steht nach 9 s .*Ladeschirm weg/.test(z[0]) || j !== null || B2.get(0) !== 99000) f.push(`weltSteht: ${B.get(0)} · ${B2.get(0)} · ${z.join(" | ")} · ${j}`); // prettier-ignore
            }
            const o = { ziel: "49ff06e4db00", landungen: ["49ff06e4db wetter: x"], taeter: ["49ff06e4db wetter: x"], tat: ["neu geladen (phyto)"], rot: ["DIE WELT STEHT NICHT MEHR — die offene Welt gibt keinen Stand — TÜR: Akt 38 (folge · eval) hielt die Welt 60 s"] }; // prettier-ignore
            const s1 = folgeStreifen(o);
            const s2 = folgeStreifen({ ...o, rot: ["Bildzeit 8 → 40 ms · Täter-Kopf 49ff06e4db wetter: x"] });
            const s3 = folgeStreifen({ ...o, tat: ["keine Datei der Seite"], rot: [] });
            if (!/^FOLGE ROT · der Stand-Akt der Folge, nicht die Landung \(Zug auf 49ff06e4\) · DIE WELT STEHT NICHT MEHR/.test(s1) || s2 !== "FOLGE ROT · 49ff06e4db wetter · Bildzeit 8 → 40 ms" || s3 !== undefined || folgeStreifen({ ...o, tat: ["a", "b"], rot: [] }) !== null) f.push(`folgeStreifen: ${s1} | ${s2} | ${s3}`); // prettier-ignore
            // die Wunde zum Täter (fluss 26): ein Rot mit Täter-Kopf steht, das Rot des Stands und ein Schritt ohne Rot nie; dieselbe Zeile einmal
            const wu = folgeWunde({ ...o, rot: ["Bruch-Buch: KERN-TAUSCH fachwerk: wirft beim Laden · Täter-Kopf 85f244f2 x"], taeter: ["85f244f2 MiguellD: feld: y"] }, 5, "RADEON", 4496); // prettier-ignore
            let blatt = { wunden: [{ kopf: "85f244f2", zeile: "KERN-TAUSCH fachwerk: wirft beim Laden", um: 1 }, { kopf: "aaaa111", zeile: "z", um: 0 }] };
            folgeWundeAblegen(wu, () => blatt, (b) => (blatt = b));
            if (!wu || wu.kopf !== "85f244f2" || wu.zeile !== "KERN-TAUSCH fachwerk: wirft beim Laden" || folgeWunde({ ...o, taeter: ["85f244f2 x"] }, 5, "R", 1) !== null || folgeWunde({ ...o, rot: [], taeter: ["85f244f2 x"] }, 5, "R", 1) !== null || blatt.wunden.map((x) => x.um).join() !== "5,0") f.push(`folgeWunde: ${JSON.stringify(wu)} · Blatt ${JSON.stringify(blatt)}`); // prettier-ignore
            // der Rückweg (fluss 27): die Wunde eines fremden Geräts trifft den Baum, der den Kopf landete — einmal, mit dem ersten Tragen;
            // eine alte und eine ohne Kopf fallen im Sieb (die Mutante „gelandet nie lesen“ trüge sie an jedem Baum)
            const jw = Date.now();
            const gs = folgeWundenSieben([{ kopf: "85f244f2", zeile: "Z", um: jw - 30e3, geraet: "GTX", port: 4490 }, { kopf: "nein", zeile: "x", um: jw }, { kopf: "abcdef12", zeile: "alt", um: jw - 2 * WERK.arbeitMs }], jw); // prettier-ignore
            const gt = new Map();
            const wt = wundenAmTaeter([...gs, ...gs], { "/a": { gelandet: [{ h: "85f244f2aaaa" }] }, "/b": { gelandet: [{ h: "1234567" }] } }, gt, jw);
            const wt2 = wundenAmTaeter(gs, { "/a": { gelandet: [{ h: "85f244f2aaaa" }] } }, gt, jw + 9000);
            const wz = wundenZeilen({ um: jw, baeume: { [path.resolve("/a")]: { offen: [], gelandet: [] } }, taeter: wt.map((x) => ({ ...x, baum: path.resolve("/a") })) }, path.resolve("/a"), null, null, jw).filter((z) => /^FOLGE @GTX: Z · an deinem Kopf 85f244f2aa/.test(z)); // prettier-ignore
            if (gs.length !== 1 || wt.length !== 1 || wt[0].baum !== "/a" || wt[0].s !== 30 || wt2[0].s !== 30 || wz.length !== 1) f.push(`Rückweg der Wunde: Sieb ${gs.length} · am Täter ${JSON.stringify(wt)} · nach 9 s ${wt2.length && wt2[0].s} · Zeilen ${wz.length}`); // prettier-ignore
            const fiel = "Tausch stamm/dirigent-takt.js + stamm/siedlung-bewohner.js: der erste Takt nach dem Zug (2 Bücher) warf: x";
            {
            const bild = [
                { autor: "tag", datei: "stamm/x.js", seitS: 720, kopf: "abcdef1234", gebucht: false },
                { autor: "tag", datei: "stamm/x.js", seitS: 900, kopf: "0000000000", gebucht: false },
                { autor: "flur", datei: "stamm/x.js", seitS: 60, kopf: "1111111111", gebucht: true },
                { autor: "wald", datei: "stamm/x.js", seitS: 2400, kopf: "2222222222", gebucht: false },
                { autor: "laden", datei: "stamm/x.js", seitS: 30, kopf: "3333333333", gebucht: false },
                { autor: "fluss", datei: "stamm/x.js", seitS: 10, kopf: "4444444444", gebucht: false },
                { autor: "dorf", datei: "stamm/y.js", seitS: 10, kopf: "5555555555", gebucht: false },
            ];
            const g = griffZeilen(bild, ["stamm/x.js"], "fluss");
            if (g.join("|") !== "stamm/x.js hält tag seit 12 min (Kopf abcdef12, ungelandet)") f.push("der Griff nennt nur den ungelandeten fremden Tausch derselben Datei unter 30 min, je Autor den jüngsten: " + JSON.stringify(g)); // prettier-ignore
        }
        {
            // das Zurück: die Halbierung findet jeden Täter in höchstens log2(n)+1 Proben; ohne Beweis oder ohne GRÜN baut sie nichts zurück
            const C = ["h1", "h2", "h3", "h4", "h5"];
            for (const t of C) {
                const r = await zurueckHalbiere(C, async (S) => S.includes(t));
                if (r.taeter !== t || r.wege.length > 4) f.push(`zurueckHalbiere findet ${t} nicht in ≤ 4 Proben: ${JSON.stringify(r)}`);
            }
            if ((await zurueckHalbiere(C, async () => null)).taeter !== null) f.push("ohne Beweis nennt die Halbierung einen Täter");
            if ((await zurueckHalbiere(C, async () => false)).taeter !== null) f.push("ohne GRÜN nennt die Halbierung einen Täter");
            if (zurueckBetreff("abcdef1234567", "SPROSSE weg.x S3: GRÜN → ROT (fertig RUND)") !== "folge: zurück abcdef12 · weg.x S3: GRÜN → ROT (… …)") f.push("der Betreff des Zurück trägt ein Siegel-Wort: " + zurueckBetreff("abcdef1234567", "SPROSSE weg.x S3: GRÜN → ROT (fertig RUND)")); // prettier-ignore
            if (kippIds(["SPROSSE weg.x S3: GRÜN → ROT (a)", "SPROSSE b S1: ohne Zeile → GRÜN"]).join() !== "weg.x S3") f.push("kippIds liest die gekippte Sprosse nicht");
            // der Baum ohne einen Kopf in einem Wegwerf-Klon: der Rückbau des mittleren Kopfs über den jüngsten; ein Rückbau, der nicht mischt, ist null
            const d = fs.mkdtempSync(path.join(require("os").tmpdir(), "zurueck-selbst-"));
            const git = folgeGit(d);
            const g = (...a) => git(a).stdout.trim();
            try {
                g("init", "-q", "-b", "welt");
                g("config", "user.email", "folge@selbst");
                g("config", "user.name", "folge");
                const z = (a, b, c) => fs.writeFileSync(path.join(d, "x.js"), [a, "m1", "m2", "m3", b, "m4", "m5", "m6", c, ""].join("\n"));
                z("a0", "b0", "c0");
                g("add", "-A");
                g("commit", "-q", "-m", "basis");
                z("a1", "b0", "c0");
                g("commit", "-q", "-am", "h1");
                z("a1", "b1", "c0");
                g("commit", "-q", "-am", "h2");
                const h2 = g("rev-parse", "HEAD");
                z("a1", "b1", "c1");
                g("commit", "-q", "-am", "h3");
                const t = zurueckBaum(git, [h2], g("rev-parse", "HEAD"));
                const x = t && g("show", t + ":x.js");
                if (x !== ["a1", "m1", "m2", "m3", "b0", "m4", "m5", "m6", "c1"].join("\n")) f.push("zurueckBaum baut den mittleren Kopf nicht zurück: " + JSON.stringify(x));
                z("a1", "b9", "c1");
                g("commit", "-q", "-am", "h4 an derselben Zeile");
                if (zurueckBaum(git, [h2], g("rev-parse", "HEAD")) !== null) f.push("zurueckBaum mischt einen Rückbau, der nicht mischt");
            } finally {
                fs.rmSync(d, { recursive: true, force: true });
            }
        }
        const s4 = folgeStreifen({ ...o, tat: ["a", "kein Neu-Laden: …"], rot: [fiel], tauschFiel: fiel });
            if (!s4 || !s4.includes("der erste Takt nach dem Zug")) f.push(`folgeStreifen: ein gefallener Tausch steht nicht als Streifen: ${s4}`);
            // die Tür antwortete nicht (ihre Frist, ein Riss) ≠ der Tausch fiel beim Namen
            const ohne = [{ fehler: "TÜR: Akt 381 … beendet (Frist 60 s …)", laut: true }, { fehler: "/tausch: read ECONNRESET", riss: true }, { fehler: "der erste Takt warf: x" }, { zug: [] }].map(folgeOhneAntwort).join(); // prettier-ignore
            if (ohne !== "true,true,false,false") f.push(`folgeOhneAntwort: ${ohne}, Soll true,true,false,false`);
            // das verlorene Schloss: Ref vorwärts → weiter; Ref still oder rückwärts (Netz, Zwang) → hält; ein ganzer Fetch hält nie
            {
                const vorn = (a, b) => a === "A" && b === "B";
                const hol = [[1, "A", "B"], [1, null, "B"], [1, "A", "A"], [1, "A", null], [1, "B", "A"], [0, "A", null]].map((x) => folgeHolHaelt(x[0], x[1], x[2], vorn)).join(); // prettier-ignore
                if (hol !== "false,false,true,true,true,false") f.push(`folgeHolHaelt: ${hol}, Soll false,false,true,true,true,false`);
            }
            // die Daten eines Studios gehören dem Reiter, das Manifest trägt ohne Form-Wechsel (Meister-Folge 5.12. 21:00 und 21:02)
            {
                const pj = folgePlan(["worlds/flur/daetert.json", "worlds/gelaende/bedienung.json", "worlds/tor-ziele.json"], [], [], [], [], []);
                if (pj.reiter.join() !== "worlds/flur/daetert.json,worlds/gelaende/bedienung.json" || pj.laden.join() !== "worlds/tor-ziele.json") f.push(`folgePlan Studio-Daten: ${JSON.stringify(pj)}`); // prettier-ignore
                const m0 = [{ id: "a", scripts: ["a.js"], ns: "__a", vertrag: "a.js" }, { id: "b", scripts: ["b.js"], ns: "__b" }];
                const mLiest = [{ ...m0[0], liest: ["b"] }, { ...m0[1], liest: ["a"], spur: "x" }];
                const mNeu = [m0[0], { ...m0[1], scripts: ["b.js", "b2.js"] }, { id: "c", scripts: ["c.js"], ns: "__c" }];
                const fw = [manifestFormWechsel(m0, mLiest), manifestFormWechsel(m0, mNeu), manifestFormWechsel(m0, [m0[1], m0[0]])].map((x) => x.join("/")).join(" | "); // prettier-ignore
                if (fw !== " | b/c | die Reihe der Kerne") f.push(`manifestFormWechsel: „${fw}“, Soll „ | b/c | die Reihe der Kerne“`);
                const gm = folgeLadeGrund(["cores.manifest.json"], [], "b26deffbb3", ["c"]);
                if (gm !== "cores.manifest.json (die Ladeform der Seite wechselt: c) · Kopf b26deffb") f.push(`folgeLadeGrund Manifest: ${gm}`);
                const echt = JSON.parse(fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
                if (manifestFormWechsel(echt, echt.map((c) => ({ ...c, liest: [...(c.liest || []), "planet"] }))).length) f.push("manifestFormWechsel: eine neue liest-Zeile am echten Manifest wechselt die Form"); // prettier-ignore
            }
            // die Studio-Seite gehört dem Reiter: worlds/tetrapoda/* lädt die Welt nie neu; die Hülle (index.html lädt sie) und der
            // Prozessor des Klangs tauschen heiß (`seitenTeile` aus der Naht dieses Baums, fluss 23), ein Blatt der Seite lädt neu
            {
                const seite = weltStudioSeiten('<script src="worlds/huelle/huelle.js?v=1" defer></script><link href="worlds/x/a.css">');
                const teil = seitenTeile("HEAD", fs.readFileSync(path.join(root, TAUSCH_NAHT), "utf8"));
                const p = folgePlan(["worlds/tetrapoda/tetrapoda.js", "worlds/tetrapoda/index.html", "worlds/huelle/huelle.js", "worlds/tor-ziele.json", "klang-motor.worklet.js", "worlds/x/a.css"], [], [], [], seite, teil); // prettier-ignore
                if (teil.length !== 2 || seite.join() !== "worlds/huelle/huelle.js,worlds/x/a.css" || p.reiter.join() !== "worlds/tetrapoda/tetrapoda.js,worlds/tetrapoda/index.html" || p.stamm.join() !== "worlds/huelle/huelle.js,klang-motor.worklet.js" || p.laden.join() !== "worlds/tor-ziele.json,worlds/x/a.css") f.push(`folgePlan Reiter: teil ${teil.length} seite [${seite}] reiter [${p.reiter}] stamm [${p.stamm}] laden [${p.laden}] — Soll teil 2, reiter tetrapoda.js,index.html, stamm huelle.js,klang-motor.worklet.js, laden tor-ziele.json,a.css`); // prettier-ignore
                const g = folgeLadeGrund(["stamm/dirigent-kern.js", "worlds/x/a.css"], ["stamm/dirigent-kern.js"], "7ee5513882");
                if (g !== "stamm/dirigent-kern.js (die Naht des Tauschs selbst), worlds/x/a.css (kein heißer Weg: weder Kern, Stamm, Wurzel noch Faden) · Kopf 7ee55138") f.push(`folgeLadeGrund: ${g}`); // prettier-ignore
            }
            // die Kosten an der Änderung (`tauschGebuchtJe`): zwei Rufe für jede Zahl von Einträgen, dasselbe Urteil wie je Eintrag
            {
                const tx = { "J:a.js": "x 2.0 y", "K:a.js": "x 1.0 y", "J:package.json": '{"version":"2.0"}', "K:package.json": '{"version":"1.0"}', b1: "x 1.0 y", b2: "anders" }; // prettier-ignore
                const kennung = { "J:a.js": "bJ", "J:c.js": "b3" };
                let n = 0;
                const ob = (namen, nk) => (n++, new Map(namen.map((x) => [x, nk ? kennung[x] || null : tx[x] != null ? Buffer.from(tx[x]) : null])));
                const L = [{ kopf: "K", datei: "a.js", blob: "b1", amKopf: "b1" }, { kopf: "K", datei: "a.js", blob: "b2", amKopf: "b1" }, { kopf: "K", datei: "c.js", blob: "b3", amKopf: "" }, { kopf: "K", datei: "a.js", blob: null, amKopf: "" }]; // prettier-ignore
                const L60 = Array.from({ length: 60 }, (_, i) => L[i % 4]);
                const u = tauschGebuchtJe(L60, "J", ob);
                if (n !== 2 || L.map((t) => u.get(t)).join() !== "true,false,true,false") f.push(`tauschGebuchtJe: ${n} Rufe für 60 Einträge, Urteile ${L.map((t) => u.get(t)).join()} — Soll 2 Rufe, true,false,true,false`); // prettier-ignore
                const g2 = gitObjekte(["x", "y:z"], false, () => ({ status: 0, stdout: Buffer.from("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa blob 3\nabc\ny:z missing\n") })); // prettier-ignore
                if (String(g2.get("x")) !== "abc" || g2.get("y:z") !== null) f.push(`gitObjekte liest die Antwort von cat-file falsch: ${[...g2].join(" | ")}`);
            }
            const g = new Map();
            const w = [streifenWechsel(g, [["nerv-banner-form", "NERV ROT · form"]]), streifenWechsel(g, [["nerv-banner-form", "NERV ROT · form"]]), streifenWechsel(g, [])].map((z) => z.join("/")).join(" | "); // prettier-ignore
            if (w !== "STREIFEN nerv-banner-form: NERV ROT · form |  | STREIFEN nerv-banner-form FÄLLT") f.push(`streifenWechsel: ${w}`);
            // die Welt sammelt, bis sie bereit war und ihren Ring trug; ein Lese-Fehler hält nie; nach maxMs ist sie nie jung
            {
                let jetzt = 100000;
                const B = new Map(), z = [], k = { herkunft: 100000 }; // prettier-ignore
                const J = (e) => folgeJung(B, (x) => z.push(x), async () => (e ? { ergebnis: { ...k, ...e } } : { fehler: "weg" }), () => jetzt); // prettier-ignore
                const j1 = await J({ nein: "das Buch fehlt" });
                jetzt += 40000;
                const j2 = await J({ ms: 30 });
                jetzt += 30000;
                const j3 = await J({ ms: 30 });
                jetzt += 31000;
                const j4 = await J({ ms: 30 });
                const j5 = await J(null);
                jetzt = 100000 + FOLGE_SAMMEL.maxMs;
                B.clear();
                const j6 = await J({ nein: "der Stamm lebt nicht" });
                if (!/noch nicht bereit/.test(j1) || !/trägt ihren Ring für die Tafel bis/.test(j2) || j2 !== j3 || j4 !== null || j5 !== null || j6 !== null || z.length !== 1 || !/^die Welt steht nach 40 s/.test(z[0])) f.push(`folgeJung: ${[j1, j2, j3, j4, j5, j6].join(" | ")} · ${z.join(" | ")}`); // prettier-ignore
            }
            // der Streifen gehört dem, der die Datei berührte: ein Selbsttest-Rot ohne Datei und ein Rot an fremden Büchern malen keinen
            const NZ = ["NERV diag-studio-vertrag: ❌ ROT — 3 Verletzung(en): gelaende-core.js: §9 Gesetz-Kern", "NERV diag-altlasten --selftest: ❌ SELBST-TEST: die Instanz-Wand feuert nicht (oder steht heute rot)", "NERV diag-wetter-wache --quelle: ❌ (W) WANDUHR _kronenFeldKandidaten — gelaende-fern:1482 performance.now", "NERV diag-altlasten: ❌ Entsorgungs-Wand: stamm/gelaende-fern.js:1568"]; // prettier-ignore
            const ne = (eigen) => NZ.map((z) => (nervEigen(z, eigen) ? 1 : 0)).join("");
            if (ne(["stamm/siedlung-bewohner.js", "scripts/werkbank.cjs"]) !== "0000" || ne(["stamm/gelaende-fern.js"]) !== "0011" || ne(["gelaende-core.js"]) !== "1000") f.push(`nervEigen: ${ne(["stamm/siedlung-bewohner.js"])} ${ne(["stamm/gelaende-fern.js"])} ${ne(["gelaende-core.js"])}`); // prettier-ignore
            const n = nervWo("form", "1a2b3c4d", true);
            if (n.text !== "form · Baum 1a2b3c4d+WIP" || n.id !== "nerv-banner-form" || nervWo("", "x", false).id !== "nerv-banner-ohne_Autor") f.push(`nervWo: ${JSON.stringify(n)}`); // prettier-ignore
        }
        // DIE NAHT LÄDT KALT: ihr Name kommt aus `stammTausch` des Stamms (nie eine Liste der Werkbank), die Folge lädt ihre Landung neu
        {
            const kalt = kaltBuecher();
            if (kalt.join() !== "stamm/dirigent-kern.js") f.push(`kaltBuecher = [${kalt.join()}], Soll [stamm/dirigent-kern.js] (stammTausch in stamm/studio-bruecke.js)`); // prettier-ignore
            const zr = zugReihe([{ kern: "phyto" }, { datei: "stamm/dienst.js" }, { datei: TAUSCH_NAHT }], []).map((x) => x.kern || x.datei).join();
            if (zr !== `${TAUSCH_NAHT},phyto,stamm/dienst.js`) f.push(`zugReihe = [${zr}], Soll [${TAUSCH_NAHT},phyto,stamm/dienst.js] (die Naht tauscht vor jedem Buch)`); // prettier-ignore
            // DIE REIHE DES LESENS (fluss 26): der Samen-Baum vor jedem Kern, jeder Kern nach dem, was er liest (transitiv), am echten Manifest
            const echtM = jsonLesen("cores.manifest.json");
            const zk = (l) => zugReihe(l, echtM).map((x) => x.kern || x.datei || x).join();
            for (const [l, soll] of [
                [[{ kern: "fachwerk" }, { kern: "samen" }], "samen,fachwerk"],
                [[{ datei: "stamm/x.js" }, { kern: "fachwerk" }, { kern: "vehicle" }, { kern: "planet" }], "planet,vehicle,fachwerk,stamm/x.js"],
                [["fachwerk-core.js", TAUSCH_NAHT, "samen-core.js", "stamm/y.js"], `${TAUSCH_NAHT},samen-core.js,fachwerk-core.js,stamm/y.js`],
            ])
                if (zk(l) !== soll) f.push(`zugReihe(${l.map((x) => x.kern || x.datei || x).join()}) = [${zk(l)}], Soll [${soll}] (ein Kern tauscht nach dem, was er liest)`); // prettier-ignore
            const kr = kernRang(echtM);
            if (kr.kreis.length) f.push(`cores.manifest.json liest im Kreis: ${kr.kreis.join(", ")} — ein Zug hat dann keine Reihe`);
            if (kernRang([{ id: "a", liest: ["b"] }, { id: "b", liest: ["a"] }]).kreis.join() !== "a") f.push("kernRang: der Kreis a ↔ b steht nicht beim Namen");
            const p = folgePlan(["stamm/dirigent-kern.js", "stamm/dienst.js"], M, [], kalt);
            if (p.laden.join() !== "stamm/dirigent-kern.js" || p.stamm.join() !== "stamm/dienst.js") f.push(`folgePlan(dirigent-kern) = laden [${p.laden.join()}] stamm [${p.stamm.join()}], Soll laden [stamm/dirigent-kern.js] stamm [stamm/dienst.js]`); // prettier-ignore
        }
        // DIE PROBE DER LANDUNG in einem Wegwerf-Klon: Vorlauf (keine Probe) · sauberer Dreiweg · echter Konflikt beim Pfad ·
        // gelöscht ↔ geändert · ein Wurf von git ist ein Werkzeug-Fehler, nie ein Konflikt
        {
            const fs = require("fs");
            const d = fs.mkdtempSync(path.join(require("os").tmpdir(), "folge-selbst-"));
            const git = folgeGit(d);
            const g = (...a) => {
                const r = git(a);
                if (r.status !== 0) throw new Error(`Selbsttest git ${a.join(" ")}: ${r.stderr}`);
                return r.stdout.trim();
            };
            const schreib = (n, t) => fs.writeFileSync(path.join(d, n), t);
            const zeilen = (n, a, b) => [...Array(n)].map((_, i) => (i === a ? b : "z" + i)).join("\n") + "\n";
            try {
                g("init", "-q", "-b", "basis");
                g("config", "user.email", "folge@selbst");
                g("config", "user.name", "folge");
                schreib("a.txt", zeilen(20, -1));
                schreib("b.txt", "b\n");
                g("add", "-A");
                g("commit", "-q", "-m", "basis");
                const basis = g("rev-parse", "HEAD");
                schreib("a.txt", zeilen(20, 2, "main"));
                g("commit", "-q", "-am", "main");
                const ziel = g("rev-parse", "HEAD");
                const pruef = (wo, soll) => {
                    const k = folgeKonflikt(git, g("merge-base", "HEAD", wo), wo);
                    const ist = JSON.stringify(k && (k.werkzeug ? "werkzeug" : k.an));
                    if (ist !== JSON.stringify(soll)) f.push(`folgeKonflikt ${JSON.stringify(soll)}: ${ist}`);
                };
                g("checkout", "-q", basis);
                pruef(ziel, null); // Vorlauf: HEAD ist Vorfahr
                g("checkout", "-q", "-b", "eigen", basis);
                schreib("a.txt", zeilen(20, 17, "eigen"));
                g("commit", "-q", "-am", "eigen sauber");
                pruef(ziel, null); // sauberer Dreiweg in derselben Datei
                schreib("a.txt", zeilen(20, 2, "anders"));
                g("commit", "-q", "-am", "eigen Konflikt");
                pruef(ziel, ["a.txt"]); // dieselbe Zeile, zwei Fassungen
                // derselbe Dreiweg unter einem Treiber des Pfads: der Treiber richtet (wie git selbst), nie der blanke Zeilen-Dreiweg
                g("config", "merge.nimm.driver", `node -e "require('fs').copyFileSync(process.argv[2],process.argv[1])" %A %B`);
                schreib(".gitattributes", "a.txt merge=nimm\n");
                pruef(ziel, null);
                fs.rmSync(path.join(d, ".gitattributes"));
                g("checkout", "-q", "-b", "weg", basis);
                g("rm", "-q", "a.txt");
                g("commit", "-q", "-m", "weg");
                pruef(ziel, ["a.txt"]); // gelöscht ↔ geändert
                const k = folgeKonflikt(git, "0000000000000000000000000000000000000000", ziel);
                if (!(k && k.werkzeug && /git read-tree \(git version/.test(k.werkzeug))) f.push(`folgeKonflikt Wurf: ${JSON.stringify(k)}`);
                // DIE FOLGE MIT WIP: gleich · gemischt · Fortsetzung desselben Autors · der fremde Konflikt hält, nichts angefasst;
                // danach zieht der Baum auf die Linie und jede Datei trägt ihren Fall
                g("checkout", "-q", "-b", "linie", basis);
                for (const n of ["c.txt", "d.txt", "e.txt"]) schreib(n, zeilen(20, -1));
                g("add", "-A");
                g("commit", "-q", "-m", "basis wip");
                const wipBasis = g("rev-parse", "HEAD");
                for (const [n, wer] of [["a.txt", "holz"], ["c.txt", "holz"], ["d.txt", "form"], ["e.txt", "holz"]]) {
                    schreib(n, zeilen(20, 2, "linie " + n));
                    g("commit", "-q", "-am", `${wer}: ${n}`);
                }
                const linie = g("rev-parse", "HEAD");
                g("checkout", "-q", wipBasis);
                schreib("a.txt", zeilen(20, 2, "linie a.txt")); // gleich
                schreib("c.txt", zeilen(20, 17, "wip")); // gemischt
                schreib("d.txt", zeilen(20, 2, "form weiter")); // Fortsetzung von form
                schreib("e.txt", zeilen(20, 2, "form anders")); // fremd: holz änderte die Zeile
                const w1 = folgeWip(git, d, linie, () => "form");
                const fall = (w) => w.faelle.map((x) => `${x.d} ${x.fall}`).join(", ") + " | " + w.konflikt.map((x) => `${x.d} ${x.autor}/${x.linie.join("/")}`).join(", "); // prettier-ignore
                if (fall(w1) !== "a.txt gleich, c.txt gemischt, d.txt fortsetzung | e.txt form/holz") f.push(`folgeWip: ${fall(w1)}`);
                if (g("rev-parse", "HEAD") !== wipBasis || fs.readFileSync(path.join(d, "e.txt"), "utf8") !== zeilen(20, 2, "form anders")) f.push("folgeWip fasste den Baum an");
                g("checkout", "-q", "HEAD", "--", "e.txt");
                const w2 = folgeWip(git, d, linie, () => "form");
                const h = folgeZug(git, d, linie, w2.faelle);
                const lies = (n) => fs.readFileSync(path.join(d, n), "utf8");
                const c = lies("c.txt").split("\n");
                if (h || g("rev-parse", "HEAD") !== linie || c[2] !== "linie c.txt" || c[17] !== "wip" || lies("d.txt") !== zeilen(20, 2, "form weiter") || g("status", "--porcelain", "--untracked-files=no") !== "M c.txt\n M d.txt".trim()) // prettier-ignore
                    f.push(`folgeZug: ${h} · HEAD ${g("rev-parse", "HEAD") === linie} · c ${c[2]}/${c[17]} · status ${JSON.stringify(g("status", "--porcelain", "--untracked-files=no"))}`); // prettier-ignore
            } finally {
                fs.rmSync(d, { recursive: true, force: true });
            }
        }
        // DIE TÜR: die Folge tritt vor die wartenden Macher, hinter eine wartende Folge; ein Ruf, den die Werkbank mit 0 byte schließt, ist ein Fehler beim Namen
        {
            const reihe = (...n) => n.map((autor) => ({ autor }));
            const z = (r) => r.map((x) => x.autor).join(",");
            const t1 = z(tuerEinreihen(reihe("holz", "form"), { autor: "folge" }));
            const t2 = z(tuerEinreihen(reihe("folge", "holz"), { autor: "folge" }));
            const t3 = z(tuerEinreihen(reihe("folge"), { autor: "holz" }));
            if (`${t1} | ${t2} | ${t3}` !== "folge,holz,form | folge,folge,holz | folge,holz") f.push(`tuerEinreihen: ${t1} | ${t2} | ${t3}`);
            // die Übergabe tritt vor alle, auch vor die Folge (fluss 23); ihr Kind entsteht erst an der freien Tür, sonst nennt sie den Halter
            const t4 = z(tuerEinreihen(reihe("folge", "holz"), { autor: "uebergabe" }));
            if (t4 !== "uebergabe,folge,holz") f.push(`tuerEinreihen uebergabe: ${t4}`);
            // kein Autor zweimal, solange ein anderer wartet — die Übergabe und die Heilung bleiben vorn, ein Autor allein läuft weiter
            const wahl = [[reihe("folge", "einheit4"), "folge"], [reihe("folge", "einheit4"), "einheit4"], [reihe("folge", "folge"), "folge"], [reihe("uebergabe", "x"), "uebergabe"], [reihe("werkbank", "x"), "werkbank"], [reihe("a", "b"), null], [[], "a"]].map(([q, l]) => tuerWahl(q, l)).join(); // prettier-ignore
            if (wahl !== "1,0,0,0,0,0,-1") f.push(`tuerWahl: ${wahl}, Soll 1,0,0,0,0,0,-1`);
            const akte = [{ halter: { nr: 197, autor: "stadt2", was: "probe" }, reihe: [] }, { halter: null, reihe: [{}] }, { halter: null, reihe: [] }]; // prettier-ignore
            const gesagt = [];
            const frei = await tuerFreiAbwarten((x) => gesagt.push(x), 5000, async () => akte.shift());
            if (!(frei >= 400) || !/Akt 197: stadt2 · probe/.test(gesagt[0] || "")) f.push(`tuerFreiAbwarten: wartete ${frei} ms, sagte ${JSON.stringify(gesagt)}`); // prettier-ignore
            const nie = await tuerFreiAbwarten(() => {}, 300, async () => ({ halter: { nr: 5, autor: "x", was: "bild" }, reihe: [] })).then(() => "frei", (e) => e.message); // prettier-ignore
            if (!/blieb \d+ s belegt \(Akt 5: x · bild\) — kein Kind entstand/.test(nie)) f.push(`tuerFreiAbwarten an belegter Tür: ${nie}`);
            if (!/^[0-9a-f]{12}$/.test(werkzeugStempel())) f.push(`werkzeugStempel: ${werkzeugStempel()}`);
            // wer den Umzug hält: die Schleife, das Offene ohne die Nullen, der letzte Bruch der Ruhe
            const h1 = umzugHalter({ chunks: 4, foundry: 0, dorf: 27, huellen: 3 }, { name: "Messort hochhaus-dach: das Dach bei 122 m", n: 8400 }, { grund: "Fege-Takt strom" }); // prettier-ignore
            const h2 = umzugHalter({ chunks: 0 }, null, null);
            if (h1 !== "Messort hochhaus-dach: das Dach bei 122 m seit Takt 8400 · offen: chunks 4 · dorf 27 · huellen 3 · die Ruhe brach zuletzt: Fege-Takt strom" || h2 !== "keine wartende Schleife · offen: nichts") f.push(`umzugHalter: ${h1} | ${h2}`); // prettier-ignore
            const leer = require("http").createServer((q, a) => q.on("data", () => {}).on("end", () => a.end()));
            await new Promise((ja) => leer.listen(0, "127.0.0.1", ja));
            attrappeAn(leer.address().port);
            const w = await werkbankRuf(leer.address().port, "/akt", {}).then((o) => "Antwort " + JSON.stringify(o), (e) => e.message);
            leer.close();
            if (!/0 byte/.test(w)) f.push(`werkbankRuf bei 0 byte: ${w}`);
        }
        // WAS DIE WELT NEU MELDET: eine alte Zeile schweigt, eine neue steht beim Namen, derselbe Wurf zählt nicht zweimal
        const st = (vor, nach, soll, was) => {
            const z = stimmeNeu({ bruch: [], wurf: null, ...vor }, { bruch: [], wurf: null, ...nach }).join(" | ");
            if (z !== soll) f.push(`stimmeNeu ${was}: „${z}“, Soll „${soll}“`);
        };
        st({ bruch: ["A"] }, { bruch: ["A"] }, "", "die alte Zeile schweigt");
        st({ bruch: ["A"] }, { bruch: ["A", "BEWOHNER: kein Weg"] }, "Bruch-Buch: BEWOHNER: kein Weg", "die neue Zeile steht beim Namen");
        st({ wurf: "x" }, { wurf: "x" }, "", "derselbe Wurf zählt nicht zweimal");
        st({}, { wurf: "TypeError: y" }, "der Loop wirft: TypeError: y", "der neue Wurf steht beim Namen");
        // DER SCHMERZ DES NERVS: je rotem Glied eine Zeile mit seinem Namen und seinem letzten roten Wort; ein grüner Nerv schweigt
        const nz = nervZeilen({ rot: [{ cmd: "node scripts/diag-betriebsgesetz.cjs", ausgang: 1, worte: ["❌ erste", "❌ Zitat-Wand: der Name _x fehlt"] }, { cmd: "npm run lint", ausgang: 2, worte: [] }] }).join(" | ");
        if (nz !== "NERV diag-betriebsgesetz: ❌ Zitat-Wand: der Name _x fehlt | NERV lint: Ausgang 2") f.push("nervZeilen: „" + nz + "“");
        const ng = [nervGlied("eslint stamm phyto-core.js worlds/gelaende"), nervGlied("node scripts/diag-altlasten.cjs --selftest"), nervGlied("node scripts/format-teile.cjs --selftest stamm")].join(" | ");
        if (ng !== "eslint | diag-altlasten --selftest | format-teile --selftest") f.push("nervGlied: „" + ng + "“");
        if (nervZeilen({ rot: [] }).length) f.push("nervZeilen: ein grüner Nerv spricht");
        // das Glied, das an der Grenze fiel, spricht beim Namen (fluss 23) — auch im Wunden-Kopf des Machers
        const grz = nervZeilen({ rot: [], ende: "Lebensgrenze 50 s", grenze: ["node scripts/diag-wetter-wache.cjs --quelle"] }).join(" | ");
        if (grz !== "NERV an der Lebensgrenze 50 s fiel 1 Glied ungeurteilt (diag-wetter-wache --quelle) — sie feuern im nächsten Impuls vorn (sofort: der Griff `nerv ganz`)") f.push(`nervZeilen an der Grenze: ${grz}`); // prettier-ignore
        const grw = wundenZeilen(null, "/b", { u: { rot: [], laeuft: 0, ende: "Lebensgrenze 50 s", grenze: ["node scripts/diag-wetter-wache.cjs --quelle"] }, um: Date.now() }, null, Date.now()); // prettier-ignore
        if (!grw.some((z) => z.startsWith("NERV an der Lebensgrenze 50 s fiel 1 Glied ungeurteilt (diag-wetter-wache --quelle)"))) f.push(`wundenZeilen an der Grenze: ${JSON.stringify(grw)}`); // prettier-ignore
        // die Flut fällt: 41 Grenz-Glieder sind EINE Zeile, `node --check x.js` heißt x.js (Meister 5.12.)
        const grf = nervZeilen({ rot: [], ende: "Lebensgrenze 50 s", grenze: ["node --check a.js", "node --check b.js", "node scripts/c.cjs --x", "npm run d", "node --check e.js"] }); // prettier-ignore
        if (grf.length !== 1 || !grf[0].includes("fielen 5 Glieder ungeurteilt (a.js, b.js, c --x, d …)")) f.push(`nervZeilen Flut: ${JSON.stringify(grf)}`); // prettier-ignore
        // DIE WELT OHNE STAND: neu gebrochen ROT beim Namen, weiter gebrochen ROT, geheilt eine Tat, beide stehen → das Urteil fährt
        const fs0 = folgeOhneStand(new Error("folge: die offene Welt gibt keinen Stand — Zeit um")).fehlt;
        const sw = [folgeSteht(null, fs0), folgeSteht(fs0, fs0), folgeSteht(fs0, null), folgeSteht(null, null)].map((x) => (x ? x.rot || x.tat : "null")).join(" | ");
        if (sw !== "DIE WELT STEHT NICHT MEHR — die offene Welt gibt keinen Stand — Zeit um | die Welt steht weiter nicht — die offene Welt gibt keinen Stand — Zeit um | GEHEILT: die Welt steht wieder (vorher: die offene Welt gibt keinen Stand — Zeit um) | null") f.push("folgeSteht: „" + sw + "“");
        // DIE RUHE: gleiche Arbeit und gleiche Zeit sind ruhig; fallende Dreiecke (die Welt baut ab) oder fallende Zeit sind es nicht
        const ru = [folgeRuhig({ ms: 33, dc: 92, dreiecke: 303000 }, { ms: 34, dc: 93, dreiecke: 305000 }), folgeRuhig({ ms: 85, dc: 103, dreiecke: 378000 }, { ms: 60, dc: 98, dreiecke: 340000 }), folgeRuhig({ ms: 85, dc: 92, dreiecke: 303000 }, { ms: 40, dc: 92, dreiecke: 303000 })].join();
        if (ru !== "true,false,false") f.push("folgeRuhig: " + ru);
        // DIE RUHE ÜBER FENSTER: eine Welt, die abbaut, gibt ihr erstes ruhiges Fenster (das vierte) und die Stimme ALLER Fenster;
        // ein Fenster ohne Stand gibt { fehlt }, kein halbes Urteil
        const reihe = (fenster) => () => { const s = fenster.shift(); return s instanceof Error ? Promise.reject(s) : Promise.resolve(s); }; // prettier-ignore
        const w = (dreiecke, ms, bruch = []) => ({ ms, dc: 92, dreiecke, bruch, wurf: null });
        const r1 = await folgeRuhe(reihe([w(378000, 85, ["A"]), w(340000, 60), w(305000, 34), w(304000, 33)]));
        if (`${r1.fenster} ${r1.ruhig} ${r1.dreiecke} ${r1.bruch}` !== "4 true 304000 A") f.push(`folgeRuhe: ${r1.fenster} ${r1.ruhig} ${r1.dreiecke} ${r1.bruch}`);
        const r2 = await folgeRuhe(reihe([w(378000, 85), new Error("folge: die offene Welt gibt keinen Stand — Zeit um")]));
        if (r2.fehlt !== "die offene Welt gibt keinen Stand — Zeit um" || "ruhig" in r2) f.push("folgeRuhe ohne Stand: " + JSON.stringify(r2));
        // DAS URTEIL AN ZEIT UND ARBEIT: die Mitlast (Bildzeit allein, unter dem Doppelten) urteilt nie, die Arbeit am Schirm immer
        const urteil = (nach, muster, was) => {
            const u = folgeUrteil({ ms: 30, dc: 120, dreiecke: 500000 }, { ms: 30, dc: 120, dreiecke: 500000, ...nach });
            if (muster ? !u.rot.some((x) => muster.test(x)) : u.rot.length) f.push(`folgeUrteil ${was}: [${u.rot.join(" | ")}] · ${u.tat}`);
            return u;
        };
        if (!/Mitlast des Geräts/.test(urteil({ ms: 47 }, null, "Bildzeit +57 % bei gleicher Arbeit urteilt nicht").tat)) f.push("folgeUrteil: die Mitlast steht nicht beim Namen in der Zeile"); // prettier-ignore
        urteil({ dc: 126, dreiecke: 520000, ms: 32 }, null, "+5 % Arbeit, +2 ms urteilt nicht");
        urteil({ dc: 140 }, /Arbeit am Schirm springt: 120 → 140 Zeichen-Aufrufe/, "+17 % Zeichen-Aufrufe ROT beim Namen");
        urteil({ dreiecke: 600000 }, /500000 → 600000 Dreiecke/, "+20 % Dreiecke ROT beim Namen");
        urteil({ dc: 140, ms: 47 }, /Bildzeit springt: 30 → 47 ms/, "Bildzeit MIT der Arbeit ROT");
        urteil({ ms: 61 }, /Bildzeit springt: 30 → 61 ms/, "Bildzeit über dem Doppelten allein ROT");
        // WER STIEG: die Gruppe mit dem größten Anstieg der Dreiecke zuerst, eine neue beim Namen, eine gefallene nie; der Täter-Kopf vorn
        {
            const kv = { "f:eiche:L0": [10, 100000], "g:chunk": [40, 300000], "tier:reh": [2, 5000] };
            const kn = { "f:eiche:L0": [12, 160000], "g:chunk": [40, 290000], "bauSatz:dorf": [30, 140000], "tier:reh": [2, 5000] };
            const u = folgeUrteil({ ms: 30, dc: 52, dreiecke: 405000, klassen: kv }, { ms: 30, dc: 84, dreiecke: 595000, klassen: kn }, ["fe50b3c7 micha: omen-a: DICHTE-Schnitt", "0ab41c45 x: y"]); // prettier-ignore
            const soll = "die Arbeit am Schirm springt: 52 → 84 Zeichen-Aufrufe, 405000 → 595000 Dreiecke je Bild · gestiegen im Blick: bauSatz:dorf (neu) +140000 Dreiecke +30 Objekte, f:eiche:L0 +60000 Dreiecke +2 Objekte · Täter-Kopf fe50b3c7 micha: omen-a: DICHTE-Schnitt (+1 weitere an der Seite: 0ab41c45)"; // prettier-ignore
            if (u.rot[0] !== soll) f.push(`folgeUrteil wer stieg: ${u.rot[0]}`);
            const ohne = folgeUrteil({ ms: 30, dc: 52, dreiecke: 405000 }, { ms: 30, dc: 84, dreiecke: 595000 });
            if (!/die Gruppen fehlen \(die Welt gab keine/.test(ohne.rot[0] || "")) f.push(`folgeUrteil ohne Gruppen: ${ohne.rot[0]}`);
        }
        // DER KOPF TRÄGT NUR, WAS ER BERÜHREN KANN (fluss 25): die zwei Falsch-Rot der Meister-Folge 5.12. als reine Fälle — e724f1f3
        // (verkehr, stellt das Bild ferner Wagen früher) und a1b64a38 (flur, die Gehre als Keil) gießen keine der Gruppen, die stiegen
        {
            const d1 = "-                if (!ruht && !zwischen) this._verkehrNachKamera(); // das ferne Bild\n+                    if (!ruht) this._verkehrNachKamera();";
            const e1 = folgeUrteil({ ms: 34.8, dc: 89, dreiecke: 329410, klassen: { "nahWiese:L1": [3, 100000], bauSatz: [10, 50000], vogel: [1, 1000] } }, { ms: 75.5, dc: 100, dreiecke: 551983, klassen: { "nahWiese:L1": [4, 383424], bauSatz: [15, 115230], vogel: [2, 35580] } }, ["e724f1f3223 micha: verkehr: das ferne Bild"], kopfKann(d1)); // prettier-ignore
            if (e1.rot.length || !/keine Zeile des Kopfs nennt die Gruppe: nahWiese:L1/.test(e1.offen[0] || "")) f.push(`folgeUrteil e724f1f3: rot ${JSON.stringify(e1.rot)} offen ${JSON.stringify(e1.offen)}`); // prettier-ignore
            const d2 = "+    // die Gehre ist EIN Keil am Stoß\n+    const keil = gehreKeil(stoss, flur);";
            const e2 = folgeUrteil({ ms: 61.3, dc: 101, dreiecke: 539434, klassen: {} }, { ms: 62.2, dc: 202, dreiecke: 522509, klassen: { "bewohner-satz": [7, 316120], "f:kompakt_fwd:L0": [12, 25376], "UNBENANNT:Mesh": [64, 17376] } }, ["a1b64a38f3d MiguellD: flur: die Gehre"], kopfKann(d2)); // prettier-ignore
            if (e2.rot.length || !e2.offen.length) f.push(`folgeUrteil a1b64a38: rot ${JSON.stringify(e2.rot)}`);
            // der echte Täter: sein Diff nennt die Gruppe — ROT mit Täter-Kopf
            const e3 = folgeUrteil({ ms: 30, dc: 52, dreiecke: 405000, klassen: { bauSatz: [10, 100] } }, { ms: 30, dc: 84, dreiecke: 595000, klassen: { bauSatz: [30, 190100] } }, ["abc12345 x: y"], kopfKann("+    m.name = \"bauSatz\";")); // prettier-ignore
            if (!/Täter-Kopf abc12345/.test(e3.rot[0] || "")) f.push(`folgeUrteil echter Täter: ${JSON.stringify(e3)}`);
            // der Blick wanderte: kein Urteil
            const e4 = folgeUrteil({ ms: 30, dc: 52, dreiecke: 405000, blick: [0, 90, 0, 0, 0, 0, 1] }, { ms: 30, dc: 84, dreiecke: 595000, blick: [12, 90, 0, 0, 0, 0, 1] }); // prettier-ignore
            if (e4.rot.length || !/der Blick wanderte 12\.0 m/.test(e4.tat)) f.push(`folgeUrteil Blick: ${JSON.stringify(e4)}`);
            if (klasseName("f:kompakt_fwd:L0") !== "kompakt_fwd" || klasseName("UNBENANNT:Mesh") !== null || klasseName("tier:reh") !== "reh" || kopfKann("Drehung")("tier:reh")) f.push("klasseName/kopfKann: der Name der Gruppe als Wort"); // prettier-ignore
            // die offene Sprosse ist OFFEN, nie ROT; dieselbe Form mit neuem Ort ist kein neuer Bruch; der Betrieb ist nicht der Kopf
            const sp = (o) => `SPROSSE same.kopplung.aufwaerts S2 ROT: bildpaar_10km_delta_e_sonst_max 14.99 (Soll ≤ 1) · am Ort ${o}`;
            const bw = (x) => `BEWOHNER: wohnhaus #431794 — der Ort ${x}/-541.6 im Dorf-Plan „Daetert" erreicht keinen Weg frei`;
            const nS = stimmeNeu({ bruch: [bw("-478.4")], wurf: null }, { bruch: [bw("-376.7"), sp("51,82"), sp("99,78"), "ORT: neu"], wurf: null });
            if (nS.join("|") !== "Bruch-Buch: ORT: neu") f.push(`stimmeNeu Form/Sprosse: ${JSON.stringify(nS)}`);
            const oS = stimmeOffen({ bruch: [sp("51,82"), sp("99,78")] });
            if (oS.length !== 1 || !/same\.kopplung\.aufwaerts S2 reißt an 2 Orten/.test(oS[0])) f.push(`stimmeOffen: ${JSON.stringify(oS)}`);
            const bf = ["Bruch-Buch: TÜR: Akt 785 (wuchs3 · bild) hielt die Welt 60 s [Akt 785 · wuchs3 · bild]", "Bruch-Buch: werkstatt: das Buch x ist 2× offen [Akt 18 · folge · tausch]", "Bruch-Buch: NERV diag-x: ❌ y [Besitzer ohne Datei · gerufen von stadt3 · Baum 7e63d762]", "Bruch-Buch: DIE WELT HEILTE nach 6 s", "Bruch-Buch: BEWOHNER: neu [Akt 773 · folge · eval]"].map(bruchFremd); // prettier-ignore
            if (bf.join("|") !== "aus dem Akt von wuchs3|die Werkstatt|der Nerv eines Baums|die Tür|") f.push(`bruchFremd: ${bf.join("|")}`);
            const fd = folgeDelta({ rot: [], gruen: ["SPROSSE a S1: ROT → GRÜN"], offen: ["x"], steht: ["y", "z"] });
            if (fd !== "GRÜN · Delta: neu rot 0, neu grün 1 · offen 1 · steht 2") f.push(`folgeDelta: ${fd}`);
        }
        // DER SCHLECHTESTE ORT UND DIE MINDESTZAHL (Schranke b, Koordinator 4.12.): `_sprosse` aus stamm/dienst.js am Kopf, an einer
        // Attrappe der Welt — ein Ort ⇒ die Zeile urteilt schon (GRÜN, `orte` 1; die Mindestzahl hält allein tafel-buch über die Akten
        // aller Geräte), drei Orte mit einem schlechten ⇒ ROT mit dem schlechtesten Wert und seinem Ort, eine Welt-Zeile urteilt an EINEM Ort
        {
            const q = gitText("show", "HEAD:stamm/dienst.js");
            // die Methode am NAMEN (gate:apparat Klinge 3: `stammLib.methodeAm`), nie an ihrer Parameter-Liste
            const m = stammLib.kopf(q, "_sprosse") < 0 ? null : stammLib.methodeAm(q, "_sprosse");
            if (!m || !/\braum\b/.test(m.args)) f.push("_sprosse: die Methode mit Geltungsraum fehlt in stamm/dienst.js am Kopf");
            else {
                // DER SAMMLER DES WIRTS: `_wirtSammler` am Kopf trägt Stand und Orte in die Grenze ein, der Abschied liest die Eintragung
                const ws = stammLib.kopf(q, "_wirtSammler") < 0 ? null : stammLib.methodeAm(q, "_wirtSammler");
                const AR = { SPROSSE_RICHTER: {}, WELT_GRENZE: { sammler: new Set() } };
                const sp = new Function("AnazhRealm", "return function _sprosse(" + m.args + ") {" + m.rumpf + "}")(AR); // prettier-ignore
                const W = { state: { spielZeit: 0 }, meld: [], _bruchMelden(z) { this.meld.push(z); } }; // prettier-ignore
                if (!ws) f.push("_wirtSammler fehlt in stamm/dienst.js am Kopf (der Nerv fiele mit jedem Wechsel)");
                else W._wirtSammler = new Function("AnazhRealm", "return function _wirtSammler(" + ws.args + ") {" + ws.rumpf + "}")(AR); // prettier-ignore
                const M = (v) => [{ wort: "ks", wert: v, richtung: "≤", soll: 0.25 }];
                const S = () => W._sprossenStand.get("t.flur S2");
                sp.call(W, "t.flur", 2, M(0.1), "ort-a");
                const s1 = S();
                if (!(s1.schweigt === null && !s1.rot.length && s1.orte === 1 && !W.meld.length)) f.push("_sprosse ein Ort urteilt nicht (die Stille unter drei Orten fiel, das Buch hält die Mindestzahl): " + JSON.stringify(s1)); // prettier-ignore
                // ROT an einem Ort spricht auch (ohne Melder: der Ort hielt dort nie)
                sp.call(W, "t.eins", 1, M(0.9), "ort-x");
                const e1 = W._sprossenStand.get("t.eins S1");
                if (!(e1.schweigt === null && e1.rot.join() === "ks" && e1.orte === 1 && !W.meld.length)) f.push("_sprosse ein Ort ROT: " + JSON.stringify(e1)); // prettier-ignore
                sp.call(W, "t.flur", 2, M(1.0), "ort-b");
                sp.call(W, "t.flur", 2, M(0.2), "ort-c");
                const s3 = S();
                if (!(s3.schweigt === null && s3.rot.join() === "ks" && s3.masse[0].wert === 1 && s3.masse[0].ort === "ort-b" && s3.orte === 3)) f.push("_sprosse drei Orte, einer schlecht ⇒ ROT am schlechtesten: " + JSON.stringify(s3)); // prettier-ignore
                // DIE STILLE ZEILE (Koordinator 4.12., same.preis): `still` ⇒ die Zeile schweigt mit dem Grund, ein Wert über dem Soll ist kein
                // ROT und kein Bruch (die Boot-Lesung mit 50 ms)
                {
                    const n0 = W.meld.length;
                    sp.call(W, "t.preis", 1, [{ wort: "bild_p95_ms", wert: 50, richtung: "≤", soll: 34 }], undefined, null, "welt", "Welt steht nicht (offen: wald 1200, spielZeit 67 s)"); // prettier-ignore
                    const st = W._sprossenStand.get("t.preis S1");
                    if (!(st && st.schweigt === "Welt steht nicht (offen: wald 1200, spielZeit 67 s)" && !st.rot.length && W.meld.length === n0)) f.push("_sprosse still: " + JSON.stringify(st) + " · Melder " + (W.meld.length - n0)); // prettier-ignore
                    sp.call(W, "t.preis", 1, [{ wort: "bild_p95_ms", wert: 50, richtung: "≤", soll: 34 }], undefined, null, "welt");
                    const st2 = W._sprossenStand.get("t.preis S1");
                    if (!(st2.schweigt === null && st2.rot.join() === "bild_p95_ms" && W.meld.length === n0 + 1)) f.push("_sprosse ohne still (stehende Welt): " + JSON.stringify(st2)); // prettier-ignore
                }
                // die Ort-Akte: je Ort die Werte DIESES Orts (`jeOrt`), daraus schreibt die Folge je Ort eine Akte
                const jo = JSON.stringify((s3.jeOrt || []).map((x) => [x.ort, x.masse[0].wert]));
                if (jo !== '[["ort-a",0.1],["ort-b",1],["ort-c",0.2]]') f.push("_sprosse je Ort die eigenen Werte (jeOrt): " + jo);
                sp.call(W, "t.flur", 2, M(0.1), "ort-b"); // der Ort heilt ⇒ GRÜN über alle drei
                if (S().rot.length || S().masse[0].wert !== 0.2) f.push("_sprosse der geheilte Ort zählt neu: " + JSON.stringify(S()));
                sp.call(W, "t.himmel", 1, M(0.1), "", null, "welt");
                const sw = W._sprossenStand.get("t.himmel S1");
                if (!(sw.schweigt === null && !sw.rot.length && sw.raum === "welt" && sw.orte === 1)) f.push("_sprosse eine Welt-Zeile urteilt an einem Ort: " + JSON.stringify(sw)); // prettier-ignore
                // DIE STRENGE RICHTUNG (Koordinator 4.12.: „0 bei „> 0“ ⇒ ROT“): „>“/„<“ reißen an der Grenze, „≥“/„≤“ halten dort
                const R = (r, wert) => (sp.call(W, "t.streng", 1, [{ wort: "w", wert, richtung: r, soll: 0 }], "", null, "welt"), W._sprossenStand.get("t.streng S1").rot.join()); // prettier-ignore
                const streng = [R(">", 0), R(">", 0.5), R("≥", 0), R("<", 0), R("<", -0.5), R("≤", 0)].join("|");
                if (streng !== "w|||w||") f.push("_sprosse die strenge Richtung (> 0 bei 0 ⇒ ROT, ≥ 0 bei 0 ⇒ GRÜN; < ebenso): " + streng);
                const ein = [...AR.WELT_GRENZE.sammler].sort().join();
                if (ein !== "_sprossenOrte,_sprossenStand") f.push("_sprosse trägt Stand und Orte nicht als Sammler des Wirts ein: " + (ein || "keiner")); // prettier-ignore
                if (!/const bleibtFeld = [^\n]*G\.sammler\.has\(k\)/.test(gitText("show", "HEAD:stamm/speicher-laden.js")))
                    f.push("der Abschied (stamm/speicher-laden.js bleibtFeld) liest WELT_GRENZE.sammler nicht: der Nerv fiele mit jedem Wechsel");
            }
        }
        // DER PREIS AUS DEM RING (Koordinator 4.12., passiv): `_preisFenster` aus stamm/dirigent-regler.js am Kopf an einem Ring von
        // Hand — 60 s ohne Akt: sauber mit p95/max; ein Akt eines Machers im Fenster bricht es beim Namen; der eigene Lese-Akt nicht;
        // ein junger Ring (Neu-Laden) bricht es
        {
            const q = gitText("show", "HEAD:stamm/dirigent-regler.js");
            // die Methoden am NAMEN (gate:apparat Klinge 3: `stammLib.methodeAm`), nie an ihrer Parameter-Liste
            const amNamen = (name, AR, vor = "") => {
                if (stammLib.kopf(q, name) < 0) return null;
                const m = stammLib.methodeAm(q, name);
                return new Function("AnazhRealm", vor + "return function " + name + "(" + m.args + ") {" + m.rumpf + "}")(AR);
            };
            const pf = amNamen("_preisFenster", { BILD_RING_S: 60, BILD_RING_HZ: 144 });
            if (!pf) f.push("_preisFenster fehlt in stamm/dirigent-regler.js am Kopf");
            else {
                const ring = (alter, akt) => {
                    const L = 8640, R = { ms: new Float32Array(L), t: new Float64Array(L), akt: new Int32Array(L), i: 0, n: 0, start: performance.now() - alter * 1000, akte: new Map([[7, { name: "holz · tausch stamm/x.js", art: "aendert" }], [9, { name: "folge · lesen", art: "aendert" }], [11, { name: "folge · eval", art: "liest" }]]) }; // prettier-ignore
                    for (let k = 0; k < 1800; k++) {
                        R.ms[R.i] = k === 900 ? 120 : 20 + (k % 10);
                        R.t[R.i] = performance.now() - (1800 - k) * 33;
                        R.akt[R.i] = akt && k > 1000 && k < 1010 ? akt : 0;
                        R.i++, R.n++;
                    }
                    return { state: { flightRecorder: { bildRing: R } } };
                };
                const p1 = pf.call(ring(600, 0));
                const p2 = pf.call(ring(600, 7));
                globalThis.__werkAkt = { nr: 9 };
                const p3 = pf.call(ring(600, 9));
                globalThis.__werkAkt = null;
                const p4 = pf.call(ring(20, 0));
                const p5 = pf.call(ring(600, 11)); // ein Akt der Art „liest“ (der Neben-Ruf der Folge) bricht nicht
                const z = [p1.sauber, p1.bild_p95_ms, p1.bild_max_ms, p2.sauber, p2.brach.join(), p3.sauber, p4.sauber, /^Neu-Laden vor 20/.test(p4.brach[0] || ""), p5.sauber].join(" | "); // prettier-ignore
                if (z !== "true | 29 | 120 | false | Akt 7 holz · tausch stamm/x.js | true | false | true | true") f.push("_preisFenster: " + z);
                // DER RING TRÄGT GEZEICHNETE BILDER (Koordinator 4.12.): 30 Bilder/s des Browsers, 100 und 200 Takte/s (Warten der Werkbank
                // treibt Takte ohne Bild) ⇒ je Bild EIN Platz, die Takt-Zeit gesammelt; die Deckung 60 s, das p95 die Zeit je Bild (≈ 33 ms)
                const AR = { BILD_RING_S: 60, BILD_RING_HZ: 144 };
                const tick = amNamen("_bildRingTick", AR);
                if (!tick) f.push("_bildRingTick fehlt in stamm/dirigent-regler.js am Kopf");
                else {
                    const pf2 = amNamen("_preisFenster", AR);
                    for (const hz of [100, 200]) {
                        const fr = {}, dt = 1000 / hz;
                        let jetzt = 1e6, geschrieben = 0;
                        for (let k = 0; k < hz * 120; k++) (jetzt += dt), (geschrieben += tick(fr, dt, jetzt, Math.floor(jetzt / (1000 / 30))) ? 1 : 0); // prettier-ignore
                        const P = pf2.call({ state: { flightRecorder: fr } });
                        const zz = [Math.round(geschrieben / 120), P.sauber, P.bilder >= 1795 && P.bilder <= 1805, P.bild_p95_ms >= 33 && P.bild_p95_ms <= 40].join(" | ");
                        if (zz !== "30 | true | true | true") f.push("_bildRingTick bei 30 Bildern/s und " + hz + " Takten/s: " + zz + " (" + JSON.stringify(P).slice(0, 160) + ")");
                    }
                    // DER RING TRÄGT 60 s BEI JEDER BILDRATE (Koordinator 4.12., Radeon an c1d17345 „trägt nur 45.7 s“): 300 Bilder/s über
                    // 120 s — 16 von 17 Bildern 0,6–1,6 ms, jedes 17. 30–48 ms (Mittel ≈ 3,3 ms) — ⇒ das Fenster ist ganz und sauber, p95
                    // und max gleich denen der VOLLEN Liste, die Zahl der Bilder bis auf einen Platz am Rand
                    {
                        const fr = {}, voll = [];
                        let jetzt = 1e6;
                        for (let k = 0; k < 300 * 120; k++) {
                            const ms = k % 17 === 0 ? 30 + (k % 7) * 3 : 0.6 + (k % 11) / 10;
                            jetzt += ms;
                            tick(fr, ms, jetzt, jetzt);
                            voll.push([jetzt, ms]);
                        }
                        const fenster = voll.filter(([t]) => t >= jetzt - 60000).map(([, ms]) => ms).sort((x, y) => x - y);
                        const P = pf2.call({ state: { flightRecorder: fr } });
                        const r2 = (x) => Math.round(x * 100) / 100;
                        const hz = Math.round(voll.length / ((jetzt - 1e6) / 1000));
                        const zz = [hz >= 290, P.sauber, P.bild_p95_ms === r2(fenster[Math.ceil(0.95 * fenster.length) - 1]), P.bild_max_ms === r2(fenster[fenster.length - 1]), Math.abs(P.bilder - fenster.length) <= 16].join(" | "); // prettier-ignore
                        // DIE STEHENDE WELT ZUERST (Koordinator 4.12.): 120 s Boot mit 50 ms je Bild und offenem Wald ⇒ kein Preis, „Welt steht
                        // nicht (offen: wald 1200, spielZeit 67 s)“; nur leute offen ⇒ „leute kreist“; danach 80 s leer ⇒ sauber. Die Zeile
                        // same.preis (`_preisZeile`) gibt den Grund als `still` an _sprosse — nie ROT
                        {
                            const ARp = { BILD_RING_S: 60, BILD_RING_HZ: 144, PREIS_RUHE_S: 65, PREIS_ZEILE: { leiter: "same.preis", p95: 34, max: 101, takt: 10 } }; // prettier-ignore
                            const tickP = amNamen("_bildRingTick", ARp), pfP = amNamen("_preisFenster", ARp), pz = amNamen("_preisZeile", ARp); // prettier-ignore
                            if (!pz) f.push("_preisZeile fehlt in stamm/dirigent-regler.js am Kopf");
                            else {
                                let offen = { wald: 1200, leute: 0 }, t0 = 1e6;
                                const welt = { state: { spielZeit: 67, flightRecorder: {} }, _weltOffen: () => offen, rufe: [], _sprosse(...a) { this.rufe.push(a); } }; // prettier-ignore
                                welt._preisFenster = pfP;
                                welt._preisZeile = pz;
                                const lauf = (s) => { for (let k = 0; k < s * 20; k++) (t0 += 50), tickP.call(welt, welt.state.flightRecorder, 50, t0, t0); }; // prettier-ignore
                                lauf(120);
                                const boot = pfP.call(welt);
                                const zBoot = welt.rufe[welt.rufe.length - 1] || [];
                                offen = { wald: 0, leute: 2882 };
                                lauf(30);
                                const leute = pfP.call(welt);
                                offen = { wald: 0, leute: 0 };
                                lauf(80);
                                const steht = pfP.call(welt);
                                const zSteht = welt.rufe[welt.rufe.length - 1] || [];
                                const zp = [boot.sauber, boot.stehtNicht, zBoot[6], leute.stehtNicht, steht.sauber, steht.bild_p95_ms, zSteht[6] === null, zSteht[0], zSteht[5]].join(" | "); // prettier-ignore
                                if (zp !== "false | Welt steht nicht (offen: wald 1200, spielZeit 67 s) | Welt steht nicht (offen: wald 1200, spielZeit 67 s) | leute kreist (Welt steht nicht: leute 2882) | true | 50 | true | same.preis | welt") f.push("Preis an der stehenden Welt: " + zp); // prettier-ignore
                            }
                        }
                        if (zz !== "true | true | true | true | true") f.push("_bildRingTick bei " + hz + " Bildern/s: " + zz + " (" + JSON.stringify(P).slice(0, 200) + ", voll p95 " + fenster[Math.ceil(0.95 * fenster.length) - 1] + " max " + fenster[fenster.length - 1] + " n " + fenster.length + ")"); // prettier-ignore
                    }
                }
            }
        }
        f.push(...require("./lib/tafel-akte.cjs").selbsttest().map((x) => "Tafel-Akte: " + x));
        // die Referenz des Bild-Postens: die Ordner aus der Referenz-Tafel (`BLIND_POSTEN.referenz`), deren Spalte „richtet“ die Leiter nennt — nie ein Teilwort
        const rt = "| Ordner | a | b | c | richtet |\n|---|---|---|---|---|\n| `gebaeude-epoche` | x | y | z | mensch.bau.huelle · mensch.stadt.form |\n| `licht` | x | y | z | erleben.bild.nacht |"; // prettier-ignore
        const rz = [referenzFuer(rt, "mensch.bau.huelle").join(","), referenzFuer(rt, "mensch.bau").length, referenzFuer(rt, "erleben.bild.nacht").join(",")].join(" | "); // prettier-ignore
        if (rz !== "referenz/bogen/gebaeude-epoche.jpg | 0 | referenz/bogen/licht.jpg") f.push("referenzFuer: " + rz);
        // die Helligkeit des Blicks: ein PNG je Filter (0 · 1 Sub · 2 Up · 3 Mittel · 4 Paeth) liest dieselben Pixel; ein schwarzes
        // Bild liegt unter BLICK_SCHWARZ, ein graues (Luma 128) darüber
        const pngAus = (pix, W, H, filter) => {
            const zeilen = [];
            for (let y = 0; y < H; y++) {
                const z = pix.subarray(y * W * 3, (y + 1) * W * 3), v = y ? pix.subarray((y - 1) * W * 3, y * W * 3) : Buffer.alloc(W * 3); // prettier-ignore
                const k = Buffer.alloc(W * 3);
                for (let i = 0; i < W * 3; i++) {
                    const a = i >= 3 ? z[i - 3] : 0, b = v[i], c = i >= 3 ? v[i - 3] : 0, p = a + b - c; // prettier-ignore
                    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); // prettier-ignore
                    k[i] = (z[i] - [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter]) & 255;
                }
                zeilen.push(Buffer.from([filter]), k);
            }
            const stueck = (art, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); return Buffer.concat([l, Buffer.from(art, "latin1"), d, Buffer.alloc(4)]); }; // prettier-ignore
            const ihdr = Buffer.alloc(13);
            ihdr.writeUInt32BE(W, 0), ihdr.writeUInt32BE(H, 4), (ihdr[8] = 8), (ihdr[9] = 2);
            return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), stueck("IHDR", ihdr), stueck("IDAT", require("zlib").deflateSync(Buffer.concat(zeilen))), stueck("IEND", Buffer.alloc(0))]); // prettier-ignore
        };
        const bunt = Buffer.alloc(5 * 4 * 3);
        for (let i = 0; i < bunt.length; i++) bunt[i] = (i * 37 + 11) & 255;
        const hSoll = JSON.stringify(pngHelle(pngAus(bunt, 5, 4, 0)));
        for (const fi of [1, 2, 3, 4]) if (JSON.stringify(pngHelle(pngAus(bunt, 5, 4, fi))) !== hSoll) f.push(`pngHelle: Filter ${fi} liest ${JSON.stringify(pngHelle(pngAus(bunt, 5, 4, fi)))} statt ${hSoll}`); // prettier-ignore
        const schwarz = pngHelle(pngAus(Buffer.alloc(48), 4, 4, 0)), grau = pngHelle(pngAus(Buffer.alloc(48, 128), 4, 4, 2)); // prettier-ignore
        const istSchwarz = (h) => h.mittel < BLICK_SCHWARZ.mittel && h.max < BLICK_SCHWARZ.max;
        if (!istSchwarz(schwarz) || istSchwarz(grau) || grau.mittel !== 128) f.push(`BLICK_SCHWARZ: schwarz ${JSON.stringify(schwarz)} · grau ${JSON.stringify(grau)}`); // prettier-ignore
        // DAS URTEIL JE KOPF: die Leitern der Bücher, ihre Zeilen im Stand, die Ablage (ein vorläufiges überschreibt kein getauschtes),
        // die Zeilen für den Autor; DER STAND DER WELT: derselbe Grund (andere Ziffern, andere Akte) steht einmal
        const lt = urteilLeitern(['this._sprosse("mensch.nahrung.flur", 2, [', "x._sprosse( 'leben.wasser.rhythmen', n"]);
        if ([...lt].join() !== "mensch.nahrung.flur,leben.wasser.rhythmen") f.push(`urteilLeitern: ${[...lt].join()}`);
        const gz = urteilGesetz([["mensch.nahrung.flur S2", ""], ["mensch.nahrung.flur S3", "deckung"], ["leben.wasser.rhythmen S1", "STILL: kein Fall"], ["planet.wetter.extreme S1", "x"]], lt); // prettier-ignore
        if (gz.map((g) => g.urteil).join() !== "GRÜN,ROT,STILL" || gz[1].wort !== "deckung") f.push(`urteilGesetz: ${JSON.stringify(gz)}`);
        const uo = fs.mkdtempSync(path.join(require("os").tmpdir(), "urteil-selbst-"));
        const ust = { ms: 30, dc: 90, dreiecke: 300000, offen: { chunks: 2 } };
        urteilAblegen(["aaaa"], urteilAus({ ziel: "zz", landungen: [], tat: ["stamm/x.js heiß getauscht (40 ms)"], rot: ["die Bildzeit springt: 30 → 70 ms"], vor: ust, nach: { ...ust, ms: 70, offen: {} } }, { gesetz: gz, alterS: 400 }), uo); // prettier-ignore
        urteilAblegen(["aaaa", "bbbb"], urteilAus({ ziel: "zz", sammelt: "2 Köpfe vor dem Neu-Laden", landungen: [], tat: [], rot: [] }), uo);
        const ua = JSON.parse(fs.readFileSync(path.join(uo, "aaaa.json"), "utf8")), ub = JSON.parse(fs.readFileSync(path.join(uo, "bbbb.json"), "utf8")); // prettier-ignore
        fs.rmSync(uo, { recursive: true, force: true });
        if (ua.stand !== "getauscht" || ub.stand !== "sammelt") f.push(`urteilAblegen: ${ua.stand}/${ub.stand} statt getauscht/sammelt`);
        const uz = urteilZeilen(ua).join("\n");
        if (!/400 s alt/.test(uz) || !/Bildzeit 30 → 70 ms · 90 → 90 Aufrufe/.test(uz) || !/offen chunks 2 → nichts/.test(uz) || !/ROT: die Bildzeit/.test(uz) || !/GESETZ mensch.nahrung.flur S3 ROT: deckung/.test(uz)) f.push(`urteilZeilen: ${uz}`); // prettier-ignore
        const tr = folgeTraegt([{ datei: "a.js", blob: "b1" }, { datei: "a.js", blob: "b2" }, { datei: "c.js", blob: null }], (d) => (d === "a.js" ? "b2" : "x"));
        if (!tr("a.js") || tr("c.js") || tr("d.js") || folgeTraegt([{ datei: "a.js", blob: "b1" }, { datei: "a.js", blob: "b2" }], () => "b1")("a.js")) f.push("folgeTraegt: der letzte Tausch je Datei mit Blob gleich dem Ziel trägt, sonst nicht"); // prettier-ignore
        const sz = [];
        for (const g of ["das Fenster brach: Akt 12 form · probe · Akt 13 folge · eval", "das Fenster brach: Akt 99 auge · bild", "kein Bild in den letzten 5 s (der Loop steht)", "das Fenster brach: Akt 7 folge · eval"]) standSag(() => "00:00", "preis-selbst", g, (z) => sz.push(z)); // prettier-ignore
        if (sz.length !== 3) f.push(`standSag: ${sz.length} Zeilen statt 3 (derselbe Grund mit anderen Akten steht einmal) — ${sz.join(" | ")}`);
        // das fremde Rot hält nicht (`schubUrteil`): erdbau kippt GRÜN → ROT, stand 60 s vor dem Akt ROT, der Diff nennt die Leiter nicht →
        // fremd; flur kippt neu (nie ROT gesehen) → eigen; dieselbe Leiter im Diff → eigen; ein Rot älter als das Fenster → eigen
        const st0 = (sp, bruch = [], je) => ({ bruch, wurf: null, sprossen: sp, ...(je && { sprossenJe: je }) });
        const kv = st0([["mensch.nahrung.erdbau S3", ""], ["mensch.nahrung.flur S2", ""], ["leben.tiere.arten S1", "a"]]);
        const kn = st0([["mensch.nahrung.erdbau S3", "terrassen_ueber_schwelle_pct"], ["mensch.nahrung.flur S2", "deckung"], ["leben.tiere.arten S1", "b"]]); // prettier-ignore
        const kg = new Map([["mensch.nahrung.erdbau S3", 940000]]);
        const k1 = schubUrteil(kv, kn, new Set(), kg, 1000000, 1000000), k2 = schubUrteil(kv, kn, new Set(["mensch.nahrung.erdbau"]), kg, 1000000, 1000000), k3 = schubUrteil(kv, kn, new Set(), kg, 1700000, 1700000); // prettier-ignore
        if (k1.eigen.length !== 1 || !/flur/.test(k1.eigen[0]) || k1.fremd.length !== 1 || !/vor 60 s/.test(k1.fremd[0]) || k2.eigen.length !== 2 || k3.eigen.length !== 2) f.push(`schubUrteil Kipp: ${JSON.stringify([k1, k2.eigen.length, k3.eigen.length])}`); // prettier-ignore
        // DER FALL „auge“ (4.12., sechsmal gehalten): erdbau stand vor dem Tausch ROT (7 von 8 Orten unter 80), eine neue Bruch-Zeile
        // derselben Sprosse am Ort 594043044 hielt den Schub — bis hier ROT, jetzt fremd; derselbe Fall mit schlechterem Wert hält
        const eb = "SPROSSE mensch.nahrung.erdbau S3 ROT: terrassen_ueber_schwelle_pct 12.5 (Soll ≥ 80) · am Ort 594043044 [Akt 81 · auge · probe]";
        const ej = (w, orte) => [["mensch.nahrung.erdbau S3", { masse: [["terrassen_ueber_schwelle_pct", w, "≥", 80]], orte }]];
        const ev = st0([["mensch.nahrung.erdbau S3", "terrassen_ueber_schwelle_pct"]], [], ej(5, [["594043044", ""], ["496348792", "terrassen_ueber_schwelle_pct"]])); // prettier-ignore
        const en = (w) => st0([["mensch.nahrung.erdbau S3", "terrassen_ueber_schwelle_pct"]], [eb], ej(w, [["594043044", "terrassen_ueber_schwelle_pct"], ["496348792", "terrassen_ueber_schwelle_pct"]])); // prettier-ignore
        const a1 = schubUrteil(ev, en(5), new Set()), a2 = schubUrteil(ev, en(2), new Set()), a3 = schubUrteil({ ...ev, sprossenJe: undefined }, { ...en(5), sprossenJe: undefined }, new Set()); // prettier-ignore
        if (a1.eigen.length || !/stand vor deinem Tausch schon ROT/.test(a1.fremd[0] || "") || a2.eigen.length !== 1 || !/5 → 2/.test(a2.eigen[0]) || a3.eigen.length) f.push(`schubUrteil auge: ${JSON.stringify([a1, a2, a3])}`); // prettier-ignore
        // DER ORT DES SPIELERS (netz.gestalt S1, „auge“): GRÜN vor dem Tausch, ROT nur an einem Ort, den die Welt erst danach sah → fremd;
        // reißt ein Ort, den sie kannte → eigen
        const nj = (orte) => [["mensch.netz.gestalt S1", { masse: [["saaten", 1, "≥", 3]], orte }]];
        const nv = st0([["mensch.netz.gestalt S1", ""]], [], nj([["a", ""], ["b", ""], ["c", ""]]));
        const n1 = schubUrteil(nv, st0([["mensch.netz.gestalt S1", "saaten"]], [], nj([["a", ""], ["b", ""], ["c", ""], ["d", "saaten"]])), new Set()); // prettier-ignore
        const n2 = schubUrteil(nv, st0([["mensch.netz.gestalt S1", "saaten"]], [], nj([["a", "saaten"], ["b", ""], ["c", ""]])), new Set());
        if (n1.eigen.length || !/am Ort des Spielers/.test(n1.fremd[0] || "") || n2.eigen.length !== 1) f.push(`schubUrteil Ort: ${JSON.stringify([n1, n2])}`); // prettier-ignore
        // ein neuer Bruch ohne Sprosse und ein neuer Wurf bleiben eigen
        const b1 = schubUrteil(st0([]), { ...st0([], ["BEWOHNER: x"]), wurf: "TypeError" }, new Set());
        if (b1.eigen.length !== 2) f.push(`schubUrteil Bruch: ${JSON.stringify(b1)}`);
        // DER RÜCKTAUSCH (stamm/gelaende-fern.js, 4.12. 21:36): ein GRÜNER Schub (Text „neu“) steht in der Welt, ihr gemeldeter Kopf trägt
        // noch „alt“ — die Probe danach tauschte auf `git show <welt.kopf>` zurück („alt“), jetzt auf das, was die Welt trug („neu“)
        const zeig = (ref) => (ref === "lade:stamm/x.js" ? { status: 0, stdout: "alt" } : { status: 128, stdout: "" });
        const wt = new Map([["stamm/x.js", "neu"]]);
        if (weltFassung(wt, "stamm/x.js", "lade", zeig) !== "neu" || weltFassung(new Map(), "stamm/x.js", "lade", zeig) !== "alt") f.push("weltFassung: die Probe tauscht auf den Text zurück, den die Welt trug"); // prettier-ignore
        // DAS STEHENDE BRUCH, DAS WIEDERKAM (9ee62210 flur, „Marktstand 0 in ‚Miwert‘“): vor trug es nicht (aus dem Buch von 64 gefallen),
        // eine Stimme sah es aber vor `vor.t` — nicht neu, es steht beim Namen; ein Bruch, zum ersten Mal nach `vor.t` gesehen, ist neu
        const mz = "BEWOHNER: Marktstand 0 in ‚Miwert‘ — kein Händler [Akt 900 · folge · tausch]";
        const sv = { bruch: ["x"], wurf: null, t: 2000 }, sn = { bruch: ["x", mz, "NEU: y"], bruchSeit: [100, 500, 2500], wurf: null, t: 3000 }; // prettier-ignore
        const sN = stimmeNeu(sv, sn), sS = stimmeSteht(sv, sn);
        if (sN.length !== 1 || !/NEU: y/.test(sN[0]) || sS.length !== 1 || !/Miwert.*steht seit/.test(sS[0]) || stimmeNeu({ bruch: ["x"], wurf: null }, sn).length !== 2) f.push(`stimmeNeu/stimmeSteht: ${JSON.stringify([sN, sS])}`); // prettier-ignore
        return selbsttestEnde(f, "das Urteil der Folge: die Arbeit am Schirm (Zeichen-Aufrufe, Dreiecke) nennt den Sprung, die Bildzeit nur mit ihr oder über dem Doppelten, die Mitlast steht beim Namen und urteilt nie; der Plan der Folge: das Buch eines Kerns tauscht heiß (zwei Dateien eines Kerns EIN Tausch), ein Buch des Stamms tauscht heiß (sein Gesetz neu, sein Zustand bleibt), eine Seite (index.html) lädt neu, Werkzeug · Soll · Blätter berühren die Welt nicht; die Probe der Landung trägt an jeder git-Fassung (Vorlauf ohne Probe, Dreiweg im Wegwerf-Index, Konflikt beim Pfad, ein Wurf von git als Werkzeug-Fehler)");
    }
    const takt = Math.max(10, Number(opt("--takt", 60))) * 1000;
    const lebt = hat("lebt");
    const von = String(opt("--von", "origin/main"));
    // DIE TAFEL-AKTE AUS DEM NERV (`folgeTafel`): der pm-Baum (punkte.cjs für den Preis) und die Klasse des Geräts
    const tafel = opt("--tafel", "");
    const geraet = String(opt("--geraet", ""));
    if (tafel && !require("./lib/tafel-akte.cjs").TAFEL.klassen.includes(geraet)) throw new Error(`folge --tafel: --geraet ${require("./lib/tafel-akte.cjs").TAFEL.klassen.join("|")} fehlt (die Klasse des Geräts, die Akte trägt sie)`);
    const uhr = () => new Date().toTimeString().slice(0, 5);
    // DIE FOLGE HÄLT SICH SELBST (`folgeHueter`): die Schleife läuft im Kind; der Hüter startet es neu, wenn es sein eigenes Werkzeug
    // nachzog (`FOLGE_NEU`) oder starb — `--einmal` bleibt ein Lauf ohne Hüter
    if (!hat("einmal") && !process.env.WERKBANK_FOLGE_HUETER) return folgeHueter(uhr);
    const eigen = hat("einmal") ? null : eigenerCode();
    if (eigen) berichtEin(), totenschein(PORT, (z) => console.log(`FOLGE ${uhr()}: ${z}`));
    if (eigen) setInterval(() => folgeHueterLebt(Number(process.env.WERKBANK_FOLGE_HUETER)) || process.exit(0), 2000).unref(); // prettier-ignore
    const banner = (text) => nebenRuf(`r._kernBanner("folge-banner", ${JSON.stringify(text)}); return true;`);
    if (lebt) await evalRuf("if (window.__buehneAus) __buehneAus(); __loop(true); return true;");
    await rufe("/weltkopf", { lebt: !!lebt }).catch(() => null);
    console.log(`FOLGE ${uhr()}: die offene Welt (Port ${PORT}) folgt ${von} — Takt ${takt / 1000} s${lebt ? ", die Welt lebt" : ""}${tafel ? ` · Tafel-Akten (${geraet}, Preis aus ${tafel})` : ""}`);
    let gehalten = null;
    let wurf = null;
    let standRot = false;
    const streifen = new Map();
    // DAS ALTER DER WELT (FOLGE_SAMMEL): je geladener Seite (`performance.timeOrigin`) der Augenblick, an dem die Folge sie bereit
    // sah — EINE Zeile „die Welt steht nach n s“ je Laden (die Boot-Zeit, Laden → bereit, an jedem Blick gelesen: `weltSteht`)
    const bereit = WELT_BEREIT;
    let gesammelt = null;
    // DAS URTEIL JE KOPF (`urteilAblegen`): reißt die Ablage, steht es beim Namen — nie still
    let urteilOffen = null;
    const urteilFehlt = (f) => {
        try {
            f();
        } catch (e) {
            console.log(`FOLGE ${uhr()} URTEIL nicht abgelegt — ${String((e && e.message) || e).slice(0, 200)}`);
        }
    };
    let bildWort = null;
    // der Code, den diese Folge fährt, und die Übergabe der Tür im Takt (`folgeUebergabeTakt`)
    const meinCode = eigen ? werkzeugStempel() : null;
    let uebergabe = { offen: !!eigen, ab: 0 };
    for (;;) {
        // DAS BILD DER WELT (`bildZeile`, der Herzschlag der Tür): je Takt ein freier Ruf `/akt` — tot oder heilend steht ROT in der
        // nächsten Zeile, das Wiederkommen als GEHEILT. Die Tür vergaß die lebende Welt (sie startete neu, die Folge nicht): die Folge
        // sagt es ihr wieder, sonst ruht der Herzschlag gewollt und sähe kein totes Bild
        const tuerBild = await rufe("/akt").catch(() => null);
        uebergabe = await folgeUebergabeTakt(uebergabe, meinCode, tuerBild, (z) => console.log(`FOLGE ${uhr()}: ${z}`));
        if (lebt && tuerBild && tuerBild.lebt === false) {
            await evalRuf("if (window.__buehneAus) __buehneAus(); __loop(true); return true;").catch(() => null);
            await rufe("/weltkopf", { lebt: true }).catch(() => null);
            console.log(`FOLGE ${uhr()}: die Tür trug die lebende Welt nicht (neu gestartet?) — die Welt lebt wieder, ihr Herzschlag urteilt`);
        }
        const bz = bildZeile(bildWort, tuerBild);
        bildWort = bz.wort;
        if (bz.zeile) console.log(`FOLGE ${uhr()} ${bz.zeile}`);
        const jung = await folgeJung(bereit, (z) => console.log(`FOLGE ${uhr()}: ${z}`));
        // die Schleife lebt weiter, was immer ein Schritt wirft (die Seite mitten im Laden, die Werkbank kurz weg): der Wurf steht
        // je Wortlaut EINMAL laut in der Zeile, der nächste Takt versucht es neu — eine tote Folge sieht keine Heilung
        const o = await folgeSchritt(lebt, von, { jung }).catch((e) => {
            const wort = String((e && e.message) || e).slice(0, 300);
            if (wurf !== wort) console.log(`FOLGE ${uhr()} WIRFT: ${wort}`);
            wurf = wort;
            if (hat("einmal")) throw e;
            return undefined;
        });
        if (o !== undefined) wurf = null;
        if (o && o.sammelt) {
            if (gesammelt !== o.ziel + o.sammelt) console.log(`FOLGE ${uhr()} SAMMELT vor ${von} ${o.ziel.slice(0, 8)}: ${o.sammelt}`), urteilFehlt(() => urteilAblegen(o.koepfe, urteilAus(o))); // prettier-ignore
            gesammelt = o.ziel + o.sammelt;
        } else if (o && o.haelt) {
            if (gehalten !== o.ziel + o.haelt) console.log(`FOLGE ${uhr()} HÄLT${o.ziel ? ` vor ${von} ` + o.ziel.slice(0, 8) : ""}: ${o.haelt}`), urteilFehlt(() => urteilAblegen(o.koepfe || [], urteilAus(o))); // prettier-ignore
            gehalten = o.ziel + o.haelt;
        } else if (o) {
            gehalten = gesammelt = null;
            // DIE ZEILE JE KOPF IST FÜR JEDES GERÄT GLEICH (fluss 25): Kopf · Delta (neu rot · neu grün) · offen · steht — nur das neue Rot färbt
            console.log(`FOLGE ${uhr()} → ${von} ${o.ziel.slice(0, 8)} (${o.landungen.length} Commits): ${o.tat.join(" · ")} · ${folgeDelta(o)}`);
            for (const l of o.landungen.slice(0, 6)) console.log("    " + l);
            for (const x of o.rot) console.log(`  ROT${FOLGE_STAND_ROT.test(x) ? ` (Täter: ${FOLGE_STAND_TAETER})` : ""}: ${x}`);
            for (const x of o.gruen || []) console.log(`  GRÜN: ${x}`);
            for (const x of o.offen || []) console.log(`  OFFEN: ${x}`);
            if (o.steht && o.steht.length) console.log(`  STEHT (färbt den Kopf nicht): ${o.steht.slice(0, 3).join(" | ")}${o.steht.length > 3 ? ` … ${o.steht.length}` : ""}`);
            standRot = o.rot.some((x) => FOLGE_STAND_ROT.test(x)) || (standRot && !(o.tat.length > 1));
            const welt = await urteilWelt(o).catch((e) => ({ gesetz: [{ id: "die Welt", urteil: "STILL", wort: `ihr Stand fehlt — ${String(e.message).slice(0, 120)}` }] })); // prettier-ignore
            urteilOffen = { koepfe: o.koepfe, u: urteilAus(o, welt) };
            urteilFehlt(() => urteilAblegen(urteilOffen.koepfe, urteilOffen.u));
            if (o.kipp && o.kipp.length && PORT === ZURUECK.port && !hat("einmal")) {
                const z = await folgeZurueck(o, uhr).catch((e) => `ZURÜCK warf — ${String((e && e.message) || e).slice(0, 200)}`);
                if (z) console.log(`FOLGE ${uhr()} ${z}`), urteilOffen.u.rot.push(z);
            }
            // DIE GLIEDER NACH DER LANDUNG FIELEN (fluss 25): `lande` feuert die Glieder der berührten Bücher VOR dem Schub im Baum des
            // Machers (`landeGlieder`) — der Impuls der Folge danach feuerte dieselben ein zweites Mal, nachdem es zu spät war
            const s = folgeStreifen(o);
            if (s !== undefined) await banner(s).catch((e) => console.log(`FOLGE ${uhr()}: der Streifen erreicht die Welt nicht — ${String(e.message).slice(0, 120)}`)); // prettier-ignore
            try {
                folgeWundeAblegen(folgeWunde(o, Date.now(), require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40), PORT)); // das Gerät beim Namen (bis fluss 27 fiel `\w` beim Einsetzen: „--------“)
            } catch (e) {
                console.log(`FOLGE ${uhr()}: die Wunde steht nicht im Blatt — ${String((e && e.message) || e).slice(0, 120)}`);
            }
        } else if (standRot) {
            // DER STREIFEN FÄLLT MIT DER HEILUNG: steht ein Rot des Stands, liest die Folge in jedem Takt ohne Landung den Stand neu —
            // gibt die Welt ihn, fällt der Streifen mit EINER Zeile; bis hier blieb „DIE WELT STEHT NICHT MEHR“ stehen, als sie längst stand
            const n = await folgeStand(lebt).catch(folgeOhneStand);
            if (!n.fehlt) {
                standRot = false;
                console.log(`FOLGE ${uhr()} GEHEILT: die Welt steht wieder (Bildzeit ${n.ms} ms, ${n.dc} Zeichen-Aufrufe) — der Streifen fällt`); // prettier-ignore
                await banner(null).catch(() => {});
            }
        }
        // DER SPIEGEL DER STREIFEN: jeder Streifen über der Welt (außer dem eigenen) steht beim Erscheinen, Wechseln und Fallen EINMAL im
        // Log — kein Streifen am Schirm ohne Zeile (Koordinator 4.12.: „NERV ROT diag-start-rezept“ stand am Schirm, in keinem Log)
        await leseRuf(FOLGE_STREIFEN_SEITE)
            .then((a) => {
                for (const z of streifenWechsel(streifen, (a && a.ergebnis) || [])) console.log(`FOLGE ${uhr()} ${z}`);
            })
            .catch(() => {});
        const zu = [];
        if (tafel && !(o && o.haelt)) await folgeTafel(tafel, geraet, uhr, zu).catch((e) => standSag(uhr, "lesen", `die Tafel wirft — ${String((e && e.message) || e).slice(0, 240)}`)); // prettier-ignore
        // die Zeilen der ersten Tafel nach dem Schritt gehören in das Urteil seiner Köpfe
        if (urteilOffen) urteilFehlt(() => urteilAblegen(urteilOffen.koepfe, { ...urteilOffen.u, tafel: zu }));
        urteilOffen = null;
        if (hat("einmal")) return endeMit(o ? "" : `FOLGE ${uhr()}: der Baum trägt ${von}`, !(o && (o.haelt || o.rot.length)));
        const neu = eigen && eigen();
        if (neu && neu.length) {
            console.log(`FOLGE ${uhr()}: ihr eigenes Werkzeug kam mit der Landung (${neu.join(", ")}) — sie startet mit dem neuen Code neu`); // prettier-ignore
            // der Code der TÜR kam mit (werkbank.cjs, scripts/lib): die Tür übergibt sich an ihren Nachfolger, die Welt lädt nicht neu
            if (neu.some((f) => /^scripts\/(werkbank\.cjs|lib\/)/.test(f)))
                await tuerUebergeben((z) => console.log(`FOLGE ${uhr()}: ${z}`)).then(
                    (z) => console.log(`FOLGE ${uhr()}: die Tür lebt mit dem neuen Code — ${z}`),
                    (e) => console.log(`FOLGE ${uhr()}: die Tür übergab sich NICHT — ${e.message}`)
                );
            process.exit(FOLGE_NEU);
        }
        await sleep(takt);
    }
}
// DIE ÜBERGABE DER TÜR (werk 7 5.12.; `uebergabe --port P` und die Folge, wenn eine Landung den Code der Tür nachzog): der Nachfolger
// startet mit dem Aufruf der Tür (`/status` · `boot.aufruf`: ihr Baum, ihre Schalter) und `--uebergabe`, abgelöst, sein Log ist
// `artifacts/werkbank/tuer-<Port>.log`; gewartet wird auf seine Zeile „ÜBERNAHM“ oder seinen Tod — dann der Grund aus seinem Log
// DIE ÜBERGABE WARTET IHRE REIHE AB, BEVOR IHR KIND ENTSTEHT (fluss 23; Meister 5.12. 18:53 und 20:11: das Kind wartete 10–12 s
// hinter einem laufenden Akt — „stadt2 · probe“ — und starb nativ mit 0xC0000409, die Tür blieb alt bis zur nächsten Landung ihres
// Codes). Band: Envoy hot restart — der neue Prozess steht erst ganz bereit, dann übernimmt er die Sockel, der alte leert seine
// laufende Arbeit (`--drain-time-s` 600 s, `--parent-shutdown-time-s` 900 s, envoyproxy.io/docs/envoy/latest/operations/cli), nie
// wird laufende Arbeit abgeschnitten; hier: das Kind entsteht erst an einer FREIEN Tür (kein Halter, leere Reihe), tritt vor jeden
// Akt (`tuerEinreihen`), die Lücke bleibt die von heute (1–4 ms). Bleibt die Tür TUER_UEBERGABE_WARTE_MS belegt (zwei Fristen eines
// Akts), entsteht kein Kind: die Folge sagt es und versucht es im nächsten Takt (`folgeUebergabeTakt`)
const TUER_UEBERGABE_WARTE_MS = 120000;
async function tuerFreiAbwarten(sag = (z) => console.log(z), warteMs = TUER_UEBERGABE_WARTE_MS, akt = () => rufe("/akt")) {
    const t0 = Date.now();
    let gesagt = 0;
    for (;;) {
        const a = await akt().catch(() => null);
        if (a && !a.halter && !(a.reihe || []).length) return Date.now() - t0;
        const wer = a && a.halter ? `Akt ${a.halter.nr}: ${a.halter.autor} · ${a.halter.was}` : a ? `${a.reihe.length} Akte in der Reihe` : "die Tür antwortet nicht"; // prettier-ignore
        if (Date.now() - t0 >= warteMs) throw new Error(`die Tür :${PORT} blieb ${Math.round((Date.now() - t0) / 1000)} s belegt (${wer}) — kein Kind entstand, die Übergabe versucht es im nächsten Takt`); // prettier-ignore
        if (Date.now() - gesagt >= 15000) sag(`die Übergabe der Tür :${PORT} wartet ihre Reihe ab — ${wer}`), (gesagt = Date.now());
        await sleep(250);
    }
}
// DER STEMPEL DES WERKZEUGS (fluss 23): der Inhalt von werkbank.cjs und scripts/lib/*.cjs — die Tür trägt ihn ab ihrem Start (`/status`
// boot.code), die Folge vergleicht ihn mit dem Code, den sie selbst fährt: weicht er ab, übergibt sich die Tür (auch dann, wenn die
// Übergabe der vorigen Folge fiel)
function werkzeugStempel(dir = root) {
    const h = require("crypto").createHash("sha1");
    const lib = path.join(dir, "scripts", "lib");
    for (const f of [path.join(dir, "scripts", "werkbank.cjs"), ...fs.readdirSync(lib).filter((x) => x.endsWith(".cjs")).sort().map((x) => path.join(lib, x))]) h.update(fs.readFileSync(f)); // prettier-ignore
    return h.digest("hex").slice(0, 12);
}
// DER BERICHT EINES TOTEN KINDS (fluss 23): die Folge und die Tür schalten beim Start den Bericht des tödlichen Fehlers ein
// (`process.report.reportOnFatalError`, Node schreibt ihn mit nativem und JS-Stapel, nodejs.org/api/report.html); `berichtVon(pid)`
// nennt ihn, sonst „kein Bericht“ (der Abbruch kam ohne tödlichen Fehler von Node — ein nativer Schnellabbruch)
const BERICHTE = () => ablage("berichte");
function berichtEin() {
    try {
        fs.mkdirSync(BERICHTE(), { recursive: true });
        process.report.directory = BERICHTE();
        process.report.reportOnFatalError = true;
    } catch (e) {
        console.error(`[bericht] der Bericht des tödlichen Fehlers ist aus — ${(e && e.message) || e}`);
    }
}
// DER TOTENSCHEIN DER FOLGE (fluss 23; Meister 5.12. 16:51, 20:16, 20:26: „STARB: Ausgang 3221226505“ ohne eine Zeile davor, der Hüter
// lief mit dem Code seines Starts und sah die Ausgabe seines Kinds nie): das Kind schreibt seine letzte Zeile und die letzten drei
// seiner Fehlerausgabe in `folge-<Port>-letzte.json`; ein Ende durch Node (Exit, auch FOLGE_NEU) setzt `sauber`. Die nächste Folge liest
// den Schein beim Start: starb die vorige unsauber, steht sie beim Namen — letzte Zeile, Fehlerausgabe, Bericht — im Folge-Log
function totenschein(port, sag) {
    const datei = ablage(`folge-${port}-letzte.json`);
    try {
        const v = JSON.parse(fs.readFileSync(datei, "utf8"));
        if (v && v.pid !== process.pid && !v.sauber && !folgeHueterLebt(v.pid))
            sag(`die vorige Folge (Prozess ${v.pid}, seit ${v.seit}) starb ohne Ende durch Node — letzte Zeile: ${String(v.aus || "—").slice(0, 200)} · Fehlerausgabe: ${(v.err || []).join(" | ").slice(0, 400) || "—"} · ${berichtVon(v.pid)}`); // prettier-ignore
    } catch {}
    const s = { pid: process.pid, seit: new Date().toTimeString().slice(0, 8), aus: "", err: [], sauber: false };
    const schreib = () => {
        try {
            fs.writeFileSync(datei, JSON.stringify(s));
        } catch {}
    };
    const haken = (strom, merke) => {
        const w = strom.write.bind(strom);
        strom.write = (c, ...rest) => {
            const z = String(c).split("\n").map((x) => x.trim()).filter(Boolean);
            if (z.length) z.forEach(merke), schreib();
            return w(c, ...rest);
        };
    };
    haken(process.stdout, (x) => (s.aus = x));
    haken(process.stderr, (x) => s.err.push(x) > 3 && s.err.shift());
    process.on("exit", () => ((s.sauber = true), schreib()));
    schreib();
}
function berichtVon(pid) {
    try {
        const f = fs.readdirSync(BERICHTE()).filter((x) => x.includes(`.${pid}.`)).sort().pop();
        if (!f) return "kein Bericht";
        const b = JSON.parse(fs.readFileSync(path.join(BERICHTE(), f), "utf8"));
        const js = ((b.javascriptStack && b.javascriptStack.stack) || [])[0] || "";
        return `Bericht ${path.relative(root, path.join(BERICHTE(), f))}: ${(b.header && b.header.event) || "?"}${js ? ` · ${String(js).trim()}` : ""}`.slice(0, 300); // prettier-ignore
    } catch {
        return "kein Bericht";
    }
}
async function tuerUebergeben(sag = (z) => console.log(z)) {
    const s = await rufe("/status").catch((e) => ({ fehler: e.message }));
    const auf = s.boot && s.boot.aufruf;
    if (!auf || !s.boot.abgeloest) throw new Error(`die Tür :${PORT} ${auf ? "trägt ihren Browser als Kind (er stürbe mit ihr)" : `nennt keinen Aufruf (${String(s.fehler || "ihr Code ist älter als die Übergabe").slice(0, 160)})`} — sie übernimmt neuen Code erst nach EINEM Neustart mit diesem`); // prettier-ignore
    const wartete = await tuerFreiAbwarten(sag);
    const log = ablage(`tuer-${PORT}.log`);
    fs.mkdirSync(path.dirname(log), { recursive: true });
    const ab = fs.existsSync(log) ? fs.statSync(log).size : 0;
    const fd = fs.openSync(log, "a");
    const kind = require("child_process").spawn(process.execPath, [auf.datei, ...auf.argv.filter((x) => x !== "--uebergabe"), "--uebergabe"], { cwd: path.resolve(path.dirname(auf.datei), ".."), detached: true, stdio: ["ignore", fd, fd], windowsHide: true, env: { ...process.env, WERKBANK_AUTOR: "uebergabe" } }); // prettier-ignore
    fs.closeSync(fd);
    let tot = null;
    kind.on("exit", (c) => (tot = c));
    kind.unref();
    for (const t0 = Date.now(); ; await sleep(250)) {
        const neu = fs.readFileSync(log).subarray(ab).toString("utf8");
        const z = /^WERKBANK ÜBERNAHM.*$/m.exec(neu);
        if (z) return `${z[0]} (Prozess ${kind.pid}, Log ${path.relative(root, log)}${wartete > 1000 ? `, wartete ${Math.round(wartete / 1000)} s auf die freie Tür` : ""})`; // prettier-ignore
        if (tot != null || Date.now() - t0 > 180000) throw new Error(`die Übergabe der Tür :${PORT} fiel (${tot != null ? `Ausgang ${tot}` : "180 s ohne Übernahme"}): ${neu.trim().split("\n").slice(-3).join(" | ").slice(0, 400)} · ${berichtVon(kind.pid)}`); // prettier-ignore
    }
}
// DIE ÜBERGABE IM NÄCHSTEN TAKT (fluss 23): trägt die Tür einen anderen Code als die Folge (`werkzeugStempel`, `/status` boot.code; eine
// Tür ohne Stempel ist älter), übergibt sie sich, sobald sie frei ist — fällt es, sagt die Folge es und versucht es nach 60 s wieder.
// Eine Tür aus einem anderen Baum oder ohne Aufruf übergibt die Folge nie. → der neue Zustand { offen, ab }
async function folgeUebergabeTakt(z, mein, tuerBild, sag) {
    if (!z.offen || Date.now() < z.ab || !tuerBild || tuerBild.halter || (tuerBild.reihe || []).length) return z;
    const s = await rufe("/status").catch(() => null);
    const auf = s && s.boot && s.boot.aufruf;
    if (!s) return { offen: true, ab: Date.now() + 60000 };
    if (!auf || !s.boot.abgeloest || path.resolve(path.dirname(auf.datei), "..") !== path.resolve(root) || s.boot.code === mein) return { offen: false, ab: 0 }; // prettier-ignore
    return tuerUebergeben(sag).then(
        (w) => (sag(`die Tür trug anderen Code (${s.boot.code || "ohne Stempel"} ≠ ${mein}) — sie lebt mit dem der Folge: ${w}`), { offen: false, ab: 0 }), // prettier-ignore
        (e) => (sag(`die Tür übergab sich NICHT — ${e.message} · nächster Versuch in 60 s`), { offen: true, ab: Date.now() + 60000 })
    );
}
// DER HÜTER DER FOLGE (Koordinator 4.12. 17:03: die Folge endete nach < 60 s ohne Fehlerzeile mit Ausgang 127, während sie 16 Köpfe
// nachzog, darunter scripts/werkbank.cjs — und bis hier lief jede Folge nach einer Landung ihres eigenen Werkzeugs mit dem alten
// Code im Speicher und dem neuen auf der Platte, gemischt, sobald sie ein Buch erst später lud): die Schleife lebt im Kind, der Hüter
// ist nur diese Funktion. Zieht das Kind sein Werkzeug nach, endet es mit `FOLGE_NEU` und einer Zeile, der Hüter startet es sofort
// neu; stirbt es anders, nennt er Ausgang, Signal und Dauer in EINER Zeile und startet sofort neu — dreimal binnen 10 min, dann
// bleibt er liegen (Exit 1), nie eine Schleife des Absturzes. Das Kind lebt nur, solange sein Hüter lebt (`folgeHueterLebt`)
const FOLGE_NEU = 75;
async function folgeHueter(uhr) {
    const tode = [];
    for (;;) {
        const t0 = Date.now();
        const kind = require("child_process").spawn(process.execPath, [__filename, ...process.argv.slice(2)], { cwd: root, stdio: "inherit", windowsHide: true, env: { ...process.env, WERKBANK_FOLGE_HUETER: String(process.pid) } }); // prettier-ignore
        const [code, signal] = await new Promise((ja) => kind.on("exit", (c, s) => ja([c, s])).on("error", (e) => ja([null, e.message])));
        if (code === FOLGE_NEU) continue;
        tode.push(Date.now());
        const n = tode.filter((t) => Date.now() - t < 600000).length;
        console.log(`FOLGE ${uhr()} STARB: Ausgang ${code == null ? "—" : code}${signal ? ` (${signal})` : ""} nach ${Math.round((Date.now() - t0) / 1000)} s — ${n >= 3 ? `${n}-mal binnen 10 min, der Hüter bleibt liegen` : "der Hüter startet sie sofort neu (drei Tode binnen 10 min halten ihn)"}`); // prettier-ignore
        if (n >= 3) process.exit(1);
    }
}
const folgeHueterLebt = (pid) => {
    try {
        return process.kill(pid, 0), true;
    } catch (e) {
        return e.code === "EPERM";
    }
};
// DER EIGENE CODE DER FOLGE (`eigenerCode()` → Prüfer): je Buch des Werkzeugs, das der Prozess geladen hat (`require.cache` unter
// scripts/), seine Zeit auf der Platte beim ersten Blick; der Prüfer nennt jedes, dessen Platte sich danach änderte
function eigenerCode(cache = () => Object.keys(require.cache), zeit = (f) => fs.statSync(f).mtimeMs) {
    const unter = path.join(root, "scripts") + path.sep;
    const stand = new Map();
    const blick = () => {
        const neu = [];
        for (const f of [...new Set([__filename, ...cache()])].filter((f) => f.startsWith(unter))) {
            let t;
            try {
                t = zeit(f);
            } catch {
                continue;
            }
            if (!stand.has(f)) stand.set(f, t);
            else if (stand.get(f) !== t) neu.push(path.relative(root, f).replace(/\\/g, "/"));
        }
        return neu;
    };
    blick();
    return blick;
}

// DIE MACHER DER LINIE (Wort des Schöpfers 3.12.: „das system die verbundenen macher selbst erkennt, die geräte ziehen die offenen
// sprossen aus dem systemheraus, passend zu ihrem spezialisierten bereich“): ERKANNT, nie eingetragen — der Präfix eines Schubs auf
// der Linie ist der Name des Machers (`wege: …`), die Dateien seiner Schübe sind seine Bücher, die Leitern seiner Betreffe sein
// Feld. Macher ist, wer binnen `aktivH` Stunden schob; Bücher und Leitern zählen über `bereichH`; `stillMin` ohne Schub und Akt: still
const MACHER_LINIE = Object.freeze({ von: "origin/welt", aktivH: 12, bereichH: 72, stillMin: 20 });
const LEITER_WORT = /\b([a-z]+(?:\.[a-z]+){2,})(?:\s*(?:S|#)(\d+))?/g;
function macherDerLinie() {
    const L = MACHER_LINIE;
    const roh = gitText("log", L.von, "--no-merges", `--since=${L.bereichH} hours ago`, "--format=%x01%ct%x09%s", "--name-only");
    const jetzt = Date.now() / 1000;
    const je = new Map();
    for (const block of roh.split("\x01").filter(Boolean)) {
        const [kopf, ...dateien] = block.split("\n").filter(Boolean);
        const tab = kopf.indexOf("\t");
        const [t, betreff] = [Number(kopf.slice(0, tab)), kopf.slice(tab + 1)];
        const m = /^([a-z][a-z0-9-]*):\s/.exec(betreff);
        if (!m) continue;
        const k = je.get(m[1]) || je.set(m[1], { name: m[1], t: 0, betreff: "", ziel: null, schuebe: 0, buecher: new Map(), leitern: new Map() }).get(m[1]); // prettier-ignore
        k.schuebe++;
        if (t > k.t) {
            [k.t, k.betreff] = [t, betreff];
            const z = [...betreff.matchAll(LEITER_WORT)][0];
            k.ziel = z ? { l: z[1], n: z[2] ? Number(z[2]) : null } : null;
        }
        for (const d of dateien) if (!/^package(-lock)?\.json$/.test(d)) k.buecher.set(d, (k.buecher.get(d) || 0) + 1);
        for (const x of betreff.matchAll(LEITER_WORT)) k.leitern.set(x[1], (k.leitern.get(x[1]) || 0) + 1);
    }
    return [...je.values()].filter((k) => jetzt - k.t <= L.aktivH * 3600).map((k) => ({ ...k, vorMin: Math.round((jetzt - k.t) / 60) })); // prettier-ignore
}
// DER BEREICH EINER FRONT (plan/fronten.json, Zweig koordination): der Macher, der ihre Leiter in seinen Betreffen am häufigsten
// nennt; sonst der BESITZER eines Buchs ihres Worts (der Täter beim Namen: `stamm/x.js`, `planet-core.js:264`) — wer es in ≥ 2
// Schüben trug und öfter als jeder andere (ein Buch, das viele gleich oft berühren, gehört keinem)
function frontBereich(f, macher) {
    const best = (zahl) => macher.map((k) => [k, zahl(k)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || a[0].vorMin - b[0].vorMin)[0]; // prettier-ignore
    const L = best((k) => k.leitern.get(f.l) || 0);
    if (L) return { macher: L[0].name, warum: `die Leiter steht in ${L[1]} seiner Betreffe`, buecher: [] };
    const buecher = [...new Set([...String(f.wert || "").matchAll(/(?:[\w-]+\/)*[\w-]+\.(?:js|cjs)\b/g)].map((m) => (m[0].includes("/") || fs.existsSync(path.join(root, m[0])) || !fs.existsSync(path.join(root, "stamm", m[0])) ? m[0] : "stamm/" + m[0])))]; // prettier-ignore
    // ein Buch der Welt (Werkzeug, Soll, Blätter tragen kein Gesetz: `FOLGE_OHNE_WELT`)
    for (const d of buecher.filter((x) => !FOLGE_OHNE_WELT.test(x))) {
        const [a, b] = macher.map((k) => [k, k.buecher.get(d) || 0]).sort((x, y) => y[1] - x[1]);
        if (a && a[1] >= 2 && !(b && b[1] === a[1])) return { macher: a[0].name, warum: `${a[1]} seiner Schübe tragen ${d}`, buecher };
    }
    return { macher: null, buecher };
}
const frontenLesen = () => {
    gitRuf("fetch", "-q", "origin", "koordination");
    return JSON.parse(gitText("show", "origin/koordination:plan/fronten.json"));
};

// DER REFLEX AM TAUSCH (fluss 1; Wort des Schöpfers 4.12.: „direkt im system den einfluss, schnittstellen erkennen, fehler direkt
// ausmerzen“): `tausch <buch>` antwortet dem Autor binnen REFLEX.fristMs zusätzlich mit dem Urteil der Glieder der Vorab-Statik
// (package.json `check:vorab`, die Kette, die der Zug vor jeder Landung fährt), deren erklärtes Feld (`reflexe`) das Buch berührt und
// deren bekannte Zeit ≤ REFLEX.kurzMs ist, mit Lint und Format des Buchs allein, mit den gekippten Sprossen der Welt und dem EINFLUSS
// (die geänderten Funktionen, ihre Leser mit Datei:Zeile, die Leitern der Karte 2 am Buch). Die langen Glieder stehen beim Namen mit
// ihrer Zeit — sie feuert der Nerv (`nervImpuls`). Ein Rot ist eine Zeile `NERV <glied>: …` im Bruch-Buch beim Autor, nie ein Tor: der
// Tausch läuft durch, sein Ausgang bleibt der der Welt. Bis hier erfuhr der Macher ein Rot der Vorab-Statik erst am Zug (≈ 4 min) oder
// gar nicht — die Linie stand am 4.12. dreimal (P-Ferne · WANDUHR · Schwere als Literal) und trug 7 rote Goldens.
// Band: Mokhov, Mitchell, Peyton Jones 2018 (Build Systems à la Carte, Minimalität) — nur, was transitiv vom Buch abhängt;
// Nielsen 1993 (Usability Engineering, 10 s: die Grenze, an der der Autor bei seiner Aufgabe bleibt).
// `form`: die schnelle Form eines langen Glieds — am Tausch fährt sie, das volle Glied feuert der Nerv (diag-profiband: das Gelände der
// Orte trägt 9 der 10 s, die Wände der Wiese 1 s). `faeden`: so viele zugleich, das kürzeste zuerst (an der Meister-Welt teilt der
// Reflex die Kerne mit der Welt, den Nerven und den anderen Machern — 15 zugleich trugen am 4.12. jedes Glied über das Fünffache)
// Im Schub fährt der Reflex nicht mehr (Koordinator 5.12.: der Haken hielt 51–244 s an den Gliedern der Vorab-Statik): dort laufen nur
// die Glieder des Takts (scripts/hooks/pre-push.cjs); die Glieder am Buch feuert der Nerv nach der Landung (`folge` → `nervImpuls`)
const REFLEX = Object.freeze({ fristMs: 10000, kurzMs: 12000, faeden: 8, leser: 6, zeiten: "artifacts/glieder-lauf/reflex.json", form: { "node scripts/diag-profiband.cjs": "node scripts/diag-profiband.cjs --nur-wiese" } }); // prettier-ignore
const GL = () => require("./glieder-lauf.cjs");
// die bekannten Zeiten je Glied (ms): die KÜRZESTE, die eine Kette des Geräts je maß (glieder-lauf schreibt je Skript eine Datei, der
// Reflex die seine) — die Mitlast bläht jede Zeit (am 4.12. unter 74 % Last das Fünffache); lang ist, was auch im besten Lauf lang war
function reflexZeiten() {
    const dir = path.join(root, "artifacts", "glieder-lauf");
    const z = {};
    for (const d of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
        if (!/^[\w-]+\.json$/.test(d) || d === "nerv-letzt.json") continue;
        try {
            for (const [c, ms] of Object.entries(jsonLesen(path.join(dir, d)))) if (typeof ms === "number" && ms > 0) z[c] = Math.min(z[c] || Infinity, ms);
        } catch {}
    }
    return z;
}
// DER PLAN DES REFLEXES (rein): `dateien` die getauschten Bücher → { kurz, lang, ohne } aus der Kette, den Feldern und den Zeiten. Ein
// Glied ohne erklärtes Feld fragt git und feuert immer (wie im Nerv); ein Glied ohne bekannte Zeit feuert und lernt sie
function reflexPlan(dateien, skripte, reflexe, zeiten, kurzMs = REFLEX.kurzMs) {
    const { glieder, reflexFelder, feuert, feuertGlied } = GL();
    const felder = reflexFelder(reflexe);
    const beruehrt = glieder("check:vorab", skripte).filter((c) => !felder.has(c) || feuertGlied(c, felder.get(c), dateien));
    const form = (c) => REFLEX.form[c] || c;
    const lang = beruehrt.filter((c) => !REFLEX.form[c] && zeiten[c] > kurzMs);
    const voll = beruehrt.filter((c) => REFLEX.form[c]);
    // das Buch allein durch Lint und Format: eslint nur über die Bücher, die das Lint-Glied der Kette (`lint`) SELBST lintet — seine
    // Pfade sind die EINE Liste (OMEN A 4.12.: der Reflex lintete jedes bewegte Buch, sobald eines im Feld lag, und rief zwei falsche
    // Rote, die `lint` nie sieht: scripts/lib/verkehrsnetz-proben.cjs `__dirname`, stadt-core.js `self` — Node- und Worker-Bücher
    // außerhalb seiner Liste); dieselbe eslint.config.mjs, kein zweites Profil
    const lint = glieder("lint", skripte).find((c) => c.startsWith("eslint "));
    const buecher = dateien.filter((d) => /\.(c?js|mjs)$/.test(d));
    const lintPfade = lint ? lint.split(/\s+/).slice(1).filter((x) => !x.startsWith("-")).map((x) => x.replace(/\/+$/, "")) : [];
    const gelintet = buecher.filter((d) => lintPfade.some((p) => d === p || d.startsWith(p + "/")));
    const eigen = [
        ...(gelintet.length ? [`eslint ${gelintet.join(" ")}`] : []),
        ...(buecher.length ? [`prettier --check ${buecher.join(" ")}`] : []),
    ];
    const kurz = beruehrt.filter((c) => !lang.includes(c)).map(form);
    return { kurz: [...eigen, ...kurz.sort((x, y) => (zeiten[x] || 0) - (zeiten[y] || 0))], lang, voll, n: beruehrt.length };
}
// DER LAUF DES REFLEXES: REFLEX.faeden Glieder zugleich, das kürzeste zuerst; an der Frist bricht er die Übrigen ab (nur eigene
// PIDs) und nennt sie beim Namen — ihre Zeit lernt er als lang, das nächste Mal feuert sie der Nerv. `bericht` spricht zum Autor,
// SOBALD das Urteil steht oder die Frist fällt — nie erst nach dem Tausch (der Akt wartet an der Tür und schwingt ein: 42 s am 4.12.)
function reflexStart(dateien, { fristMs = REFLEX.fristMs } = {}) {
    const cp = require("child_process");
    const t0 = Date.now();
    const pkg = jsonLesen("package.json");
    const zeiten = reflexZeiten();
    dateien = dateien.map((d) => String(d).replace(/\\/g, "/"));
    const plan = reflexPlan(dateien, pkg.scripts, pkg.reflexe, zeiten);
    const env = GL().umgebung();
    const laeuft = new Map();
    const fertig = [];
    const reihe = plan.kurz.slice();
    let aus = false;
    const faden = async () => {
        while (reihe.length && !aus) {
            const cmd = reihe.shift();
            await new Promise((ok) => {
                const t = Date.now();
                const p = cp.spawn(cmd, { cwd: root, env, shell: true, windowsHide: true });
                laeuft.set(cmd, p);
                const teile = [];
                p.stdout.on("data", (d) => teile.push(d));
                p.stderr.on("data", (d) => teile.push(d));
                p.on("error", (e) => teile.push(Buffer.from(`Start-Fehler: ${e.message}`)));
                p.on("close", (code) => {
                    if (laeuft.delete(cmd)) fertig.push({ cmd, code: code === null ? 1 : code, ms: Date.now() - t, aus: Buffer.concat(teile).toString("utf8") });
                    ok();
                });
            });
        }
    };
    const alle = Promise.all(Array.from({ length: Math.min(REFLEX.faeden, reihe.length) }, faden));
    const urteil = (async () => {
        // die Frist als eigene Uhr, nach dem Urteil gelöscht: ein offener `sleep(fristMs)` hielt den Prozess bis zur Frist am Leben
        // (der Haken im Schub wartete 41 s auf ein Urteil von 7,8 s)
        let fristUhr;
        await Promise.race([alle, new Promise((ok) => (fristUhr = setTimeout(ok, fristMs)))]);
        clearTimeout(fristUhr);
        aus = true;
        const ab = [...laeuft.keys(), ...reihe];
        for (const [, p] of laeuft) {
            if (process.platform === "win32") cp.spawn("taskkill", ["/pid", String(p.pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" }); // der Baum des Glieds, ohne auf den Abbruch zu warten
            else p.kill("SIGKILL");
        }
        laeuft.clear();
        // gelernt wird nur eine ganze Zeit (ein abgebrochenes Glied behält seine beste und fällt an der Frist wieder beim Namen)
        try {
            const alt = fs.existsSync(path.join(root, REFLEX.zeiten)) ? jsonLesen(REFLEX.zeiten) : {};
            for (const x of fertig) if (!/^(eslint|prettier) /.test(x.cmd) && !Object.values(REFLEX.form).includes(x.cmd)) alt[x.cmd] = Math.min(alt[x.cmd] || Infinity, x.ms); // prettier-ignore
            jsonAb(path.join(root, REFLEX.zeiten), alt);
        } catch {}
        return { ms: Date.now() - t0, fristMs, plan, zeiten, rot: fertig.filter((x) => x.code !== 0), gruen: fertig.filter((x) => x.code === 0), ab };
    })();
    // der Bericht an den Autor: zuerst der Einfluss (git, während die Glieder laufen), dann das Urteil
    const bericht = (async (was) => {
        await sleep(50);
        for (const z of einflussZeilen(dateien)) console.log(z);
        const r = await urteil;
        const s = (ms) => (ms / 1000).toFixed(1) + " s";
        console.log(`REFLEX ${was()} · ${s(r.ms)}: ${r.plan.n} Glieder der Vorab-Statik am Buch, ${r.rot.length ? r.rot.length + " ROT" : "kein Rot"} · ${r.gruen.length} grün${r.ab.length ? ` · über der Frist ${s(r.fristMs)} nicht geurteilt (der Nerv feuert sie): ${r.ab.map(gliedName).join(", ")}` : ""}`); // prettier-ignore
        for (const x of r.rot) console.log(`  ROT ${gliedName(x.cmd)} (${s(x.ms)})\n    ${GL().nervWorte(x.aus).join("\n    ")}`);
        if (r.gruen.length) console.log(`  GRÜN: ${r.gruen.map((x) => `${gliedName(x.cmd)} ${s(x.ms)}`).join(" · ")}`);
        const lang = [...r.plan.lang.map((c) => `${gliedName(c)} ${s(r.zeiten[c])}`), ...r.plan.voll.map((c) => `${gliedName(c)} voll (am Tausch: ${gliedName(REFLEX.form[c])})`)]; // prettier-ignore
        if (lang.length) console.log(`  lang, nicht am Tausch (der Nerv feuert sie): ${lang.join(" · ")}`);
        return r;
    })(() => reflex.was);
    const reflex = { dateien, bericht, was: "" };
    return reflex;
}
// DAS ENDE DES REFLEXES nach dem Tausch: die gekippten Sprossen der Welt (vorher → nachher), jedes Rot als Zeile `NERV <glied>: …`
// (die Form des Nervs, `nervZeilen`) im Bruch-Buch der Welt — im Akt des Autors; danach erst der Impuls des Nervs (er teilt die Kerne
// nicht mit dem Reflex) für die langen und die übrigen Glieder
async function reflexEnde(was, reflex, vor, nach) {
    const r = await reflex.bericht;
    for (const z of vor && nach ? sprossenWechsel(vor.sprossen, nach.sprossen) : []) console.log("  " + z);
    const zeilen = r.rot.map((x) => {
        const w = GL().nervWorte(x.aus);
        return `NERV ${gliedName(x.cmd)}: ${(w[w.length - 1] || "Ausgang " + x.code).slice(0, 300)}`;
    });
    if (zeilen.length) await nebenRuf(`for (const z of ${JSON.stringify(zeilen)}) r._bruchMelden(z); return true;`).catch((e) => console.log(`REFLEX: das Bruch-Buch der Welt an Port ${PORT} nahm die Zeilen nicht — ${String(e.message).slice(0, 120)}`)); // prettier-ignore
    nervImpuls();
    return r;
}
const gliedName = (c) => c.replace(/^node scripts[/]/, "").replace(/[.]cjs\b/, "");
// DIE LEITERN AM BUCH (EINE Quelle für den Reflex und `karte --buch`): die Gesetz-Zeilen `_sprosse("<leiter>", n, …)` des Buchs mit
// ihrer Zeile und die Fronten der Karte 2, deren Wort (`wert`) das Buch nennt — gelesen am Stand von origin/punkte-maschine ohne Netz
function leiternAmBuch(datei, fronten) {
    let text = "";
    try {
        text = fs.readFileSync(path.join(root, datei), "utf8");
    } catch {}
    const zeile = (i) => text.slice(0, i).split("\n").length;
    const gesetz = [...text.matchAll(/_sprosse\(\s*"([a-z]+(?:\.[a-z]+)+)",\s*(\d+)/g)].map((m) => ({ l: m[1], n: Number(m[2]), zeile: zeile(m.index) }));
    const name = path.basename(datei);
    const front = (fronten || []).filter((f) => new RegExp(`(^|[^\\w-])${name.replace(/[.-]/g, "\\$&")}\\b`).test(String(f.wert || "")));
    return { gesetz, front };
}
// DER STAND DER KARTE ohne Netz: die Fronten und die Karte 2 am origin/punkte-maschine, wie der letzte fetch ihn sah, mit seinem Alter
function karteStand() {
    const ref = "origin/punkte-maschine";
    const t = Number(gitRuf("log", "-1", "--format=%ct", ref).stdout.trim()) || 0;
    const lies = (d) => {
        const g = gitRuf("show", `${ref}:${d}`);
        return g.status === 0 ? JSON.parse(g.stdout) : null;
    };
    return { ref, alterMin: t ? Math.round((Date.now() / 1000 - t) / 60) : null, fronten: lies("plan/fronten.json") || [], karte: lies("vision/meisterkarte-2.json"), lies };
}
// DER EINFLUSS EINES SCHNITTS (am AST, stammLib `glieder` · `gliedAn` · `rufe` — EINE Zuordnung für jede Linse): die Glieder (Methoden
// des Stamms) oder benannten Funktionen (die Kerne), deren Rumpf der Schnitt berührt — gegen HEAD, sonst gegen origin/welt — und ihre
// Leser im Stamm und in den Kernen mit Datei:Zeile und dem Glied, in dem sie rufen
const EINFLUSS_BUECHER = () => [...fs.readdirSync(path.join(root, "stamm")).filter((f) => f.endsWith(".js")).map((f) => "stamm/" + f), ...fs.readdirSync(root).filter((f) => /-core\.js$/.test(f))]; // prettier-ignore
function funktionenImSchnitt(datei) {
    let d = gitRuf("diff", "-U0", "HEAD", "--", datei).stdout;
    if (!d.trim()) d = gitRuf("diff", "-U0", "origin/welt", "--", datei).stdout;
    if (!d.trim()) return { namen: [], grund: "kein Schnitt gegen HEAD und origin/welt" };
    let t;
    try {
        t = fs.readFileSync(path.join(root, datei), "utf8");
        stammLib.ast(t);
    } catch (e) {
        return { namen: [], grund: `das Buch parst nicht: ${String(e.message).slice(0, 120)}` };
    }
    const ab = [0];
    for (let i = t.indexOf("\n"); i !== -1; i = t.indexOf("\n", i + 1)) ab.push(i + 1);
    const gl = stammLib.glieder(t);
    const namen = new Set();
    for (const m of d.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
        const i = ab[Math.min(Math.max(0, Number(m[1]) - 1), ab.length - 1)];
        const g = stammLib.gliedAn(gl, i);
        if (g) {
            namen.add(g.name);
            continue;
        }
        // ein Kern ohne Klasse: die innerste benannte Funktion um die Stelle
        let innen = null;
        stammLib.wandere(stammLib.ast(t), (n) => {
            if (n.start > i || n.end <= i) return false;
            const name = n.type === "FunctionDeclaration" && n.id ? n.id.name : n.type === "VariableDeclarator" && n.id && n.id.type === "Identifier" && n.init && /Function/.test(n.init.type) ? n.id.name : null; // prettier-ignore
            if (name) innen = name;
            return true;
        });
        if (innen) namen.add(innen);
    }
    return { namen: [...namen], grund: namen.size ? "" : "der Schnitt liegt außerhalb benannter Funktionen" };
}
function leserVon(namen) {
    const je = new Map(namen.map((n) => [n, []]));
    for (const d of EINFLUSS_BUECHER()) {
        let t;
        try {
            t = fs.readFileSync(path.join(root, d), "utf8");
            for (const r of stammLib.rufe(t)) if (je.has(r.name)) je.get(r.name).push(`${d}:${stammLib.zeileVon(t, r.start)}${r.glied ? " " + r.glied : ""}`);
        } catch {}
    }
    return je;
}
function einflussZeilen(dateien) {
    const aus = [];
    const K = karteStand();
    for (const d of dateien) {
        const fn = funktionenImSchnitt(d);
        const je = leserVon(fn.namen);
        const leser = fn.namen.map((n) => {
            const L = je.get(n);
            return `${n} ← ${L.length ? L.slice(0, REFLEX.leser).join(", ") + (L.length > REFLEX.leser ? ` (+${L.length - REFLEX.leser})` : "") : "kein Leser im Stamm und in den Kernen"}`;
        });
        const { gesetz, front } = leiternAmBuch(d, K.fronten);
        const leitern = [...gesetz.map((x) => `${x.l} S${x.n} (Gesetz-Zeile :${x.zeile})`), ...front.map((f) => `${f.l} S${f.front} (Wort der Front)`)];
        aus.push(`EINFLUSS ${d}: ${fn.namen.length ? `${fn.namen.length} Funktionen im Schnitt` : fn.grund}${leser.length ? "\n    " + leser.join("\n    ") : ""}`);
        aus.push(`  Leitern am Buch (Stand ${K.ref} vor ${K.alterMin ?? "?"} min): ${leitern.length ? [...new Set(leitern)].join(" · ") : "keine"}`);
    }
    return aus;
}
// DIE GEKIPPTEN SPROSSEN (rein): je Sprosse, deren Urteil zwischen zwei Ständen der Welt wechselte (`_sprossenStand`), EINE Zeile
function sprossenWechsel(vor, nach) {
    const v = new Map(vor || []);
    const aus = [];
    for (const [id, rot] of nach || []) {
        const alt = v.has(id) ? v.get(id) : undefined;
        if (alt === rot) continue;
        const w = (r) => (r === undefined ? "ohne Zeile" : /^STILL: /.test(r || "") ? r : r ? `ROT (${r})` : "GRÜN");
        aus.push(`SPROSSE ${id}: ${w(alt)} → ${w(rot)}`);
    }
    return aus;
}
// DAS ROT DES SCHUBS (rein; `/probe` mit `bleibt` UND der Rufer `schub` — EIN Urteil an beiden Enden): aus zwei Stimmen der Welt
// (vor ↔ nach dem Tausch, `seitenStimme`) das Rot, das MIT dem Kopf neu kam (`eigen`, hält) und das, was schon stand (`fremd`, beim
// Namen, hält nie). Ein neuer Bruch ohne Sprosse und ein neuer Wurf sind eigen. Eine Sprosse — ihr Kipp GRÜN → ROT oder ihre neue Zeile
// „SPROSSE … ROT:“ im Bruch-Buch — ist eigen, wenn der Diff des Kopfs ihre Leiter nennt (`leitern`), sonst nur, wenn sie MIT ihm neu
// rot wurde oder schlechter: stand sie vor dem Tausch schon ROT mit denselben Wörtern und keinem schlechteren Wert (`sprossenJe`:
// je Wort der schlechteste Wert ihrer Orte), ist sie fremd; reißt sie nur an Orten, die die Welt vor dem Tausch nicht kannte (der Ort
// des Spielers, nicht der Kopf), ist sie fremd; trug die Welt sie binnen FREMD_FENSTER_MS vor `seit` ROT (`rotGesehen`), ist sie
// fremd. Bis fluss 4 ging jede neue Bruch-Zeile ungeprüft ins Rot: „auge“ hielt sechsmal an mensch.nahrung.erdbau S3, das an 7 von 8
// Orten seit dem Akt 79 der Folge ROT stand (21:46, Meister-Welt)
const FREMD_FENSTER_MS = 600000; // so lange gilt ein Rot der lebenden Welt als stehend (die Folge liest sie je 15 s)
// DIE FASSUNG, DIE DIE WELT TRÄGT (rein bis auf `show`): der zuletzt getauschte Text der Datei, sonst ihr Text am Kopf des Ladens — der
// Stand, auf den eine Probe zurücktauscht (nie der Kopf, den die Folge zuletzt meldete: er trägt einen GRÜNEN Schub erst nach der Landung)
function weltFassung(traegt, d, ladeKopf, show) {
    if (traegt.has(d)) return traegt.get(d);
    const g = show(`${ladeKopf}:${d}`);
    if (g.status !== 0) throw new Error(`probe: ${d} trägt die Welt nicht (nicht am Kopf ihres Ladens ${String(ladeKopf).slice(0, 8)}) — eine neue Datei lädt kalt`); // prettier-ignore
    return g.stdout;
}
function schubUrteil(vor, nach, leitern, rotGesehen = null, seit = 0, jetzt = Date.now()) {
    const V = new Map(vor.sprossen || []), N = new Map(nach.sprossen || []); // prettier-ignore
    const JV = new Map(vor.sprossenJe || []), JN = new Map(nach.sprossenJe || []); // prettier-ignore
    const rotW = (w) => (w && !/^STILL: /.test(w) ? String(w).split(", ") : null);
    const urteil = new Map();
    const richte = (id) => {
        if (urteil.has(id)) return urteil.get(id);
        const v = rotW(V.get(id)), n = rotW(N.get(id)), jv = JV.get(id), jn = JN.get(id); // prettier-ignore
        // je Wort der schlechteste Wert vor ↔ nach (`[wort, wert, richtung, soll]`): schlechter heißt weiter vom Soll in seiner Richtung
        const schlechter = (jn?.masse || []).filter(([w, x, r]) => { const a = (jv?.masse || []).find((m) => m[0] === w); return a && x !== null && a[1] !== null && (r === "≤" || r === "<" ? x > a[1] : x < a[1]); }).map(([w, x]) => `${w} ${(jv.masse.find((m) => m[0] === w) || [])[1]} → ${x}`); // prettier-ignore
        const rotOrte = (jn?.orte || []).filter(([, w]) => w).map(([o]) => o);
        const kannte = new Set((jv?.orte || []).map(([o]) => o));
        const zuletzt = rotGesehen ? rotGesehen.get(id) : null;
        let u = null;
        if (leitern.has(id.replace(/ S\d+$/, ""))) u = null;
        else if (v && n && n.every((w) => v.includes(w)) && !schlechter.length) u = `stand vor deinem Tausch schon ROT (${v.join(", ")}), kein Wert schlechter`; // prettier-ignore
        else if (jv && rotOrte.length && rotOrte.every((o) => !kannte.has(o))) u = `reißt nur an Orten, die die Welt erst nach dem Tausch sah (${rotOrte.slice(0, 3).join(", ")}) — sie kippt am Ort des Spielers, nicht an deinem Kopf`; // prettier-ignore
        else if (!schlechter.length && zuletzt != null && zuletzt < seit && seit - zuletzt <= FREMD_FENSTER_MS) u = `die Welt trug sie ROT vor deinem Kopf (zuletzt vor ${Math.round((jetzt - zuletzt) / 1000)} s)`; // prettier-ignore
        const r = { eigen: !u, grund: u && `${u}, dein Kopf trägt die Leiter nicht`, schlechter };
        urteil.set(id, r);
        return r;
    };
    const aus = { eigen: [], fremd: [] };
    const nimm = (z, id) => {
        const r = richte(id);
        if (r.eigen) aus.eigen.push(r.schlechter.length ? `${z} — schlechter: ${r.schlechter.join(", ")}` : z);
        else aus.fremd.push(`${z} — ${r.grund}`);
    };
    for (const z of stimmeNeu(vor, nach, true)) {
        const m = /^Bruch-Buch: SPROSSE (\S+ S\d+) ROT: /.exec(z);
        if (m) nimm(z, m[1]);
        else aus.eigen.push(z);
    }
    for (const z of sprossenWechsel(vor.sprossen, nach.sprossen)) if (/: GRÜN → ROT/.test(z)) nimm(z, z.replace(/^SPROSSE (.+?): .*$/, "$1"));
    return aus;
}

// DIE HELLIGKEIT EINES PNG (`pngHelle(puffer)` → { mittel, max, n } in Luma 0–255, Rec. 709): 8 bit, RGB oder RGBA, ohne Zeilensprung
// — der kleine Schnappschuss der Leinwand-Mitte, an dem der Blick ein schwarzes Bild beim Namen nennt (kein Dekoder im Baum)
function pngHelle(png) {
    if (png.readUInt32BE(0) !== 0x89504e47) throw new Error("pngHelle: kein PNG");
    let o = 8, W = 0, H = 0, typ = 0, tiefe = 0; // prettier-ignore
    const idat = [];
    while (o < png.length) {
        const len = png.readUInt32BE(o), art = png.toString("latin1", o + 4, o + 8); // prettier-ignore
        if (art === "IHDR") (W = png.readUInt32BE(o + 8)), (H = png.readUInt32BE(o + 12)), (tiefe = png[o + 16]), (typ = png[o + 17]);
        if (art === "IDAT") idat.push(png.subarray(o + 8, o + 8 + len));
        o += 12 + len;
    }
    const bpp = typ === 6 ? 4 : typ === 2 ? 3 : 0;
    if (tiefe !== 8 || !bpp) throw new Error(`pngHelle: Farbtyp ${typ} · ${tiefe} bit wird nicht gelesen`);
    const roh = require("zlib").inflateSync(Buffer.concat(idat));
    const z = W * bpp;
    let vor = Buffer.alloc(z), summe = 0, max = 0; // prettier-ignore
    for (let y = 0; y < H; y++) {
        const f = roh[y * (z + 1)];
        const zl = Buffer.from(roh.subarray(y * (z + 1) + 1, (y + 1) * (z + 1)));
        for (let i = 0; i < z; i++) {
            const a = i >= bpp ? zl[i - bpp] : 0, b = vor[i], c = i >= bpp ? vor[i - bpp] : 0; // prettier-ignore
            const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); // prettier-ignore
            zl[i] = (zl[i] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]) & 255;
        }
        for (let x = 0; x < W; x++) {
            const l = 0.2126 * zl[x * bpp] + 0.7152 * zl[x * bpp + 1] + 0.0722 * zl[x * bpp + 2];
            (summe += l), (max = Math.max(max, l));
        }
        vor = zl;
    }
    return { mittel: +(summe / (W * H)).toFixed(2), max: Math.round(max), n: W * H };
}
// DAS SCHWARZE BILD IST KEIN ERFOLG (4851 4.12.: über der Leinwand stand `#webgpu-gate`, obwohl die Welt in WebGPU zeichnete; ohne
// das Tor war die Leinwand im Schnappschuss schwarz — der Blick meldete es als Bild): ein sichtbares Tor oder eine Mitte der Leinwand
// unter BLICK_SCHWARZ (die Luma eines unbeleuchteten Bildschirms; die dunkelste Nacht trägt Himmel, Sterne, Lichter darüber) wirft
const BLICK_SCHWARZ = Object.freeze({ mittel: 2, max: 12 });
// DER ANSCHLUSS AN DEN BROWSER EINER WERKBANK (die EINE Naht für den Bild-Posten der Folge und den Slave des Studios): `/status` der
// Tür nennt das Profil der Sitzung (frei an der Tür), sein `DevToolsActivePort` den Browser-Endpunkt (der Endpunkt einer Seite weist
// eine zweite Verbindung ab). Rohes CDP, flach: wer hier spricht, hängt sich NUR an Ziele, die er selbst nennt — kein Auto-Anhängen,
// kein Halt neuer Ziele (puppeteer 24 `connect` setzt beides am ganzen Browser und fragt seinen Ziel-Filter erst NACH dem Anhängen:
// cdp/TargetManager.js `initialize` · `#onAttachedToTarget`). → { cdp(methode, parameter, sitzung), hoere(f), ende(), profil }
async function browserAnschluss(port, wer) {
    const s = await werkbankRuf(port, "/status");
    const profil = s && s.boot && s.boot.profil;
    if (!profil) throw new Error(`${wer}: die Werkbank :${port} nennt kein Profil — ${JSON.stringify(s).slice(0, 160)}`);
    let dt;
    try {
        dt = fs.readFileSync(path.join(profil, "DevToolsActivePort"), "utf8").split(/\r?\n/);
    } catch (e) {
        throw new Error(`${wer}: das Profil ${profil} trägt keinen DevTools-Port — ${e.message}`);
    }
    const ws = new WebSocket(`ws://127.0.0.1:${dt[0]}${dt[1]}`);
    const offen = new Map();
    const hoerer = new Set();
    let nr = 0;
    const cdp = (method, params, sessionId) =>
        new Promise((ja, nein) => {
            const id = ++nr;
            offen.set(id, { ja, nein, method });
            ws.send(JSON.stringify({ id, method, params: params || {}, ...(sessionId ? { sessionId } : {}) }));
        });
    ws.onmessage = (m) => {
        const d = JSON.parse(m.data);
        if (d.id === undefined) return hoerer.forEach((h) => h(d));
        const o = offen.get(d.id);
        if (!o) return;
        offen.delete(d.id);
        if (d.error) o.nein(new Error(`${wer}: ${o.method} — ${d.error.message}`));
        else o.ja(d.result);
    };
    await new Promise((ja, nein) => ((ws.onopen = ja), (ws.onerror = (e) => nein(new Error(`${wer}: der DevTools-Port ${dt[0]} nahm die Verbindung nicht — ${e.message || "Fehler"}`))))); // prettier-ignore
    // reißt die Verbindung, fällt jede offene Frage beim Namen, und die Hörer erfahren es (`__zu`)
    ws.onclose = () => {
        for (const o of offen.values()) o.nein(new Error(`${wer}: der Browser der Werkbank :${port} schloss die Verbindung (${o.method})`));
        offen.clear();
        hoerer.forEach((h) => h({ method: "__zu" }));
    };
    return { cdp, hoere: (h) => hoerer.add(h), ende: () => ws.close(), profil };
}
// die Seite der Welt im Browser einer Werkbank (rein): `index.html` an der Wurzel des Servers, nie ein Studio unter /worlds/
const istWeltSeite = (url) => /^https?:\/\/[^/]+\/index\.html(?:[?#]|$)/.test(String(url || ""));
// DER BLICK OHNE AKT (die EINE Naht für `blick` und den Bild-Posten der Folge): das Bild der Welt, wie sie gerade steht —
// `Page.captureScreenshot` über den DevTools-Port des Profils der Sitzung (`/status` nennt es, frei an der Tür), keine Kamera, keine
// Bühne, kein Takt, keine Tür. → JPEG-Puffer; bricht beim Namen, nie still
async function blickNehmen({ blind = false } = {}) {
    // die Welt-Seite suchen, flach anhängen, das Bild nehmen, lösen — der Browser und die Seite der Werkbank bleiben unberührt
    const { cdp, ende } = await browserAnschluss(PORT, "blick");
    let uhr;
    const frist = new Promise((_, nein) => (uhr = setTimeout(() => (ende(), nein(new Error("blick: die Seite gab binnen 15 s kein Bild"))), 15000)));
    const nimm = async () => {
        const { targetInfos } = await cdp("Target.getTargets");
        // die Welt-Seite ist das `index.html` an der Wurzel ihres Servers — nie ein Studio (`/worlds/<name>/index.html`); die Reiter der
        // Werkstatt sind Rahmen IN ihr, kein eigenes Ziel (`studioHalter`)
        const seite = targetInfos.find((t) => t.type === "page" && istWeltSeite(t.url));
        if (!seite) throw new Error(`blick: keine Welt-Seite im Browser (${targetInfos.map((t) => t.type + " " + t.url).join(" | ").slice(0, 200)})`);
        const { sessionId } = await cdp("Target.attachToTarget", { targetId: seite.targetId, flatten: true });
        // BLIND (der Bild-Posten): nur die Leinwand — die Bänder von NERV und FOLGE nennen Kopf und Macher (4496 4.12.: „FOLGE ROT ·
        // fe50b3c784 micha: omen-a …“ stand über dem Bild), das HUD nennt Welt und Werkzeug; ein Urteil ohne Namen sieht keins davon.
        // `visibility` (kein Umbau des Layouts, die Leinwand bleibt sichtbar unter verborgenen Eltern), nach dem Bild wieder weg
        const BLIND_CSS = "(() => { let s = document.getElementById('__blindPosten'); if (!s) { s = document.createElement('style'); s.id = '__blindPosten'; s.textContent = '* { visibility: hidden !important } canvas { visibility: visible !important }'; document.head.appendChild(s); } })()"; // prettier-ignore
        const SICHT = "(() => { const g = document.getElementById('webgpu-gate'); const s = g && getComputedStyle(g); const tor = g && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0 && g.getClientRects().length ? g.textContent.replace(/\\s+/g, ' ').trim().slice(0, 100) : null; const c = [...document.querySelectorAll('canvas')].map((x) => x.getBoundingClientRect()).sort((a, b) => b.width * b.height - a.width * a.height)[0]; const r = window.anazhRealm, w = r && typeof r._werkstattListe === 'function' ? r._werkstattListe().find((x) => x.vorn) : null; return JSON.stringify({ tor, c: c && [c.x, c.y, c.width, c.height], werkstatt: w ? w.name + (w.baum ? ' (' + w.baum + ')' : '') : null }); })()"; // prettier-ignore
        const sicht = JSON.parse((await cdp("Runtime.evaluate", { expression: SICHT, returnByValue: true }, sessionId)).result.value);
        if (sicht.tor) throw new Error(`blick ROT: über der Welt steht das Tor #webgpu-gate („${sicht.tor}“) — kein Bild der Welt`);
        if (!sicht.c || sicht.c[2] < 2) throw new Error("blick ROT: die Seite trägt keine Leinwand");
        // ein Studio vorn in der Werkstatt: die Welt ruht unter ihm — sein Rahmen ist nie ein Weltbild (der Grund beim Namen, kein Bild)
        if (sicht.werkstatt) throw new Error(`blick: in der Werkstatt steht das Studio ${sicht.werkstatt} vorn — die Welt ruht, kein Weltbild (der Reiter „Werkbank“ oder Esc gibt sie frei)`); // prettier-ignore
        if (blind) await cdp("Runtime.evaluate", { expression: BLIND_CSS }, sessionId);
        try {
            // die Mitte der Leinwand (die Hälfte je Achse, ohne Bänder und Leiste), auf 64 px Breite: ihre Helligkeit
            const [cx, cy, cw, ch] = sicht.c;
            const probe = (await cdp("Page.captureScreenshot", { format: "png", clip: { x: cx + cw / 4, y: cy + ch / 4, width: cw / 2, height: ch / 2, scale: 64 / (cw / 2) } }, sessionId)).data; // prettier-ignore
            const h = pngHelle(Buffer.from(probe, "base64"));
            if (h.mittel < BLICK_SCHWARZ.mittel && h.max < BLICK_SCHWARZ.max) throw new Error(`blick ROT: die Leinwand ist schwarz (Luma der Mitte ${h.mittel} im Mittel, ${h.max} hellstes Pixel, ${h.n} Pixel) — die Seite gab kein Bild der Welt`); // prettier-ignore
            return Buffer.from((await cdp("Page.captureScreenshot", { format: "jpeg", quality: 90, optimizeForSpeed: true }, sessionId)).data, "base64"); // JPEG: ein PNG der vollen Leinwand kam an der Radeon binnen 20 s nicht, JPEG in 0,5 s
        } finally {
            if (blind) await cdp("Runtime.evaluate", { expression: "document.getElementById('__blindPosten')?.remove()" }, sessionId);
            await cdp("Target.detachFromTarget", { sessionId });
        }
    };
    try {
        return await Promise.race([frist, nimm()]);
    } finally {
        clearTimeout(uhr);
        ende();
    }
}

// ── DER BLICK DES SPIELERS (`blick [--gier <rad>] [--nick <rad>] [--datei f.jpg]`, fluss 5.12. nach der Vorlage der GTX
// `koordination:bericht/0512-werkzeug/blick-spieler.cjs`): ein Bild der Welt ist erst ein Befund, wenn seine Kamera bekannt ist und
// die Welt steht (DENKWEISE, Rückfall-Zeichen der GTX und Radeon). EIN Akt über `/akt` und `/eval` der Tür, kein Neustart der
// Werkbank: die Kamera der ersten Person mit Gier und Nick (ohne Angabe die des Spielers), nach BLICK_BILDER Bildern der Frame
// NACH dem letzten Pass auf die Leinwand (≤ 1280 × 720, JPEG) — Pose, Alter seit dem Laden, `_weltOffen()` und die Tür in der Antwort
// und in `<bild>.abnahme.json`. VERWEIGERT, solange ein Feld von `_weltOffen()` nicht 0 ist: kein Bild, die offenen Felder beim Namen;
// das Warten liegt beim Rufer, nie in der eval. Sicht, Gier und Nick stehen nach dem Bild wieder, wie der Spieler sie trug.
// Profis: Playwright `toHaveScreenshot` nimmt ein Bild erst, wenn zwei Bilder nacheinander gleich sind (Animationen aus, Schwelle
// 0,2 je Pixel) — feste Kamera und stehende Szene vor dem Vergleich; die Welt weht und lebt, ihr „steht“ ist `_weltOffen()` = 0
const BLICK_BILDER = 20;
// DIE KURZE SPANNE (fluss 25, Koordinator 5.12. 23:31): an der lebenden Meister-Welt steht `_weltOffen()` nie auf 0 — `leute` wuchs
// 1 274 → 1 431 in einer Minute (gelesen 23:35–23:38), der Blick wartete 120 s und fiel ohne Bild. Gewartet wird höchstens BLICK_WARTE.s
// auf die Felder, die das Bild an der Pose braucht (alle außer BLICK_HINTERGRUND — die Leute wachsen im Hintergrund nach); danach
// nimmt der Blick das Bild TROTZDEM (`trotz`) und schreibt die offenen Felder in Antwort und Abnahme. Band: Playwright
// `toHaveScreenshot` wartet 5 s auf zwei gleiche Bilder und urteilt dann, es wartet nie unbegrenzt
const BLICK_WARTE = Object.freeze({ s: 20, alleMs: 1000 });
const BLICK_HINTERGRUND = ["leute"];
const BLICK_SPIELER = (gier, nick, bilder = BLICK_BILDER, trotz = false) => `const st = r.state, TH = T || window.THREE;
    const o = typeof r._weltOffen === "function" ? r._weltOffen() || {} : null, offen = {};
    const alter = { seitLadenS: +(performance.now() / 1000).toFixed(1), spielZeit: +(+st.spielZeit || 0).toFixed(1) };
    if (!o) return { verweigert: "die Welt trägt kein _weltOffen()", offen, alter };
    for (const k in o) if (o[k]) offen[k] = o[k];
    const weltOffen = { ...o };
    if (Object.keys(offen).length && !${!!trotz}) return { verweigert: "die Welt baut noch", offen, weltOffen, alter };
    const R = st.renderer, cam = st.camera;
    if (!R || !cam) return { verweigert: "die Welt trägt keinen Renderer oder keine Kamera", offen, weltOffen, alter };
    const vor = { modus: st.cameraMode, gier: st.yaw, nick: st.pitch };
    const soll = { modus: "first", gier: ${gier == null ? "vor.gier" : +gier}, nick: ${nick == null ? "vor.nick" : +nick} };
    const orig = R.render;
    let n = 0, fang = false, kand = null, bild = null, pk = null, pose = null;
    const haltePose = () => { cam.updateMatrixWorld(true); const p = cam.getWorldPosition(new TH.Vector3()), d = cam.getWorldDirection(new TH.Vector3());
        const L = st.playerMesh && st.playerMesh.position;
        return { modus: st.cameraMode, gier: +(+st.yaw).toFixed(3), nick: +(+st.pitch).toFixed(3), fov: cam.fov, kamera: p.toArray().map((v) => +v.toFixed(2)),
            blick: d.toArray().map((v) => +v.toFixed(3)), spieler: L ? [L.x, L.y, L.z].map((v) => +v.toFixed(2)) : null }; };
    try {
        if (vor.modus !== soll.modus) r.setCameraMode(soll.modus);
        st.yaw = soll.gier; st.pitch = soll.nick;
        if (vor.modus !== soll.modus || vor.gier !== soll.gier || vor.nick !== soll.nick) await new Promise((ok) => setTimeout(ok, 1500));
        R.render = function (szene, kamera, ...x) {
            if (kamera === cam) { if (kand && !bild) (bild = kand), (pose = pk); if (++n === ${+bilder}) fang = true; }
            const v = orig.call(this, szene, kamera, ...x);
            // nur ein Pass auf die Leinwand zählt (nie ein Ziel wie Schatten oder Spiegel); der letzte vor dem nächsten Spieler-Pass gilt
            if (fang && !bild && !(R.getRenderTarget && R.getRenderTarget())) {
                const L = R.domElement, s = Math.min(1, 1280 / L.width, 720 / L.height), c = document.createElement("canvas");
                [c.width, c.height] = [Math.round(L.width * s), Math.round(L.height * s)];
                c.getContext("2d").drawImage(L, 0, 0, c.width, c.height);
                kand = c.toDataURL("image/jpeg", 0.9); pk = pk || haltePose();
            }
            return v; };
        const t0 = performance.now();
        // ruht die Welt unter einem Studio der Werkstatt (ihre Schleife steht), tickt der Blick sie selbst — er stirbt nie an ihr
        const ruht = () => r._werkstatt && r._werkstatt.ruhe;
        while (!bild && performance.now() - t0 < 20000) { if (ruht()) r._gameLoopTick(performance.now()); await new Promise((ok) => setTimeout(ok, ruht() ? 16 : 50)); }
    } finally {
        R.render = orig;
        [st.yaw, st.pitch] = [vor.gier, vor.nick];
        if (st.cameraMode !== vor.modus) r.setCameraMode(vor.modus);
    }
    const zurueck = st.cameraMode === vor.modus && st.yaw === vor.gier && st.pitch === vor.nick;
    return { bild, n, pose, weltOffen, alter, zurueck, vor, ...(${!!trotz} && { offen, trotz: true }) };`;
// DER BEFUND EINER ANTWORT (rein, der Selbsttest liest ihn): Bild nur aus einer Antwort ohne offenes Feld, sonst der Grund beim Namen
function blickBefund(a) {
    const e = (a && a.ergebnis) || null;
    if (!e) return { bild: null, grund: `die Tür gab kein Ergebnis — ${String((a && a.fehler) || JSON.stringify(a)).slice(0, 200)}` };
    const offen = Object.entries(e.offen || {}).filter(([, v]) => v);
    if (e.verweigert || (offen.length && !e.trotz))
        return { bild: null, grund: `VERWEIGERT: ${e.verweigert || "die Welt baut noch"}${offen.length ? ` — offen ${offen.map(([k, v]) => `${k} ${v}`).join(" · ")}` : ""}`, offen: Object.fromEntries(offen), e }; // prettier-ignore
    if (!e.bild) return { bild: null, grund: `kein Frame binnen 20 s (${e.n || 0} Bilder der Spieler-Kamera) — läuft der Loop der Welt?`, e };
    return { bild: Buffer.from(String(e.bild).split(",")[1] || "", "base64"), grund: null, e, ...(offen.length && { offen: Object.fromEntries(offen) }) };
}
async function blickBefehl() {
    const t0 = Date.now();
    const zahl = (k) => (opt(k) == null ? null : Number(opt(k)));
    const [gier, nick] = [zahl("--gier"), zahl("--nick")];
    if ([gier, nick].some((v) => v !== null && !Number.isFinite(v))) throw new Error("blick: --gier und --nick nehmen Radiant (Zahl)");
    const akt = await rufe("/akt").catch((e) => ({ fehler: e.message }));
    if (akt.fehler) throw new Error(`blick: die Tür :${PORT} antwortet nicht — ${akt.fehler}`);
    const tuer = { welt: akt.welt ? String(akt.welt).slice(0, 10) : null, halter: akt.halter || null, ungebucht: (akt.tausch || []).filter((t) => !t.gebucht).map((t) => `${t.nr} ${t.autor} ${t.datei}`) }; // prettier-ignore
    // DER BLICK WARTET LESEND, NIE ABGEWIESEN (fluss 24; Meister 5.12.: ein Blick fiel 35-mal „die Welt baut noch“ — jeder Versuch ein
    // Akt in der Reihe): solange `_weltOffen()` ein Feld trägt, fragt der Rufer neben der Reihe (`/lesen`, je BLICK_WARTE.alleMs) und
    // nimmt die Tür erst, wenn die Welt steht; bis `--warte` s (BLICK_WARTE.s). Band: Kubernetes readiness — der Verkehr geht erst an
    // einen Dienst, der bereit IST, die Probe fragt, nie der Auftrag
    const warteBis = t0 + 1000 * Number(opt("--warte", BLICK_WARTE.s));
    let B = null, abgewiesen = 0, gesagt = 0; // prettier-ignore
    for (;;) {
        const w = await rufe("/lesen", { code: `const o = typeof r._weltOffen === 'function' ? r._weltOffen() || {} : {}; return Object.fromEntries(Object.entries(o).filter((e) => e[1] && !${JSON.stringify(BLICK_HINTERGRUND)}.includes(e[0])));`, name: "blick-steht" }).catch((e) => ({ fehler: e.message })); // prettier-ignore
        const offen = w && w.ergebnis && Object.keys(w.ergebnis).length ? w.ergebnis : null;
        const trotz = Date.now() > warteBis;
        if (!offen || trotz) {
            B = blickBefund(await rufe("/eval", { code: BLICK_SPIELER(gier, nick, BLICK_BILDER, true), name: "blick-spieler" }));
            if (B.bild || !B.offen || trotz) break;
            abgewiesen++;
        } else if (Date.now() - gesagt > 15000) {
            console.error(`BLICK :${PORT} wartet lesend auf die stehende Welt — offen ${Object.entries(offen).map(([k, v]) => `${k} ${v}`).join(" · ")} (seit ${Math.round((Date.now() - t0) / 1000)} s, bis ${Math.round((warteBis - t0) / 1000)} s)`); // prettier-ignore
            gesagt = Date.now();
        }
        await sleep(BLICK_WARTE.alleMs);
    }
    if (abgewiesen) console.error(`BLICK :${PORT}: ${abgewiesen}× nach dem Lesen doch offen (die Welt regte sich zwischen Lesen und Akt)`);
    const e = B.e || {};
    const al = e.alter ? `Welt seit ${e.alter.seitLadenS} s geladen, Spielzeit ${e.alter.spielZeit} s` : "Alter unbekannt";
    const tz = `Tür: Welt ${tuer.welt || "?"}${tuer.halter ? ` · hielt Akt ${tuer.halter.nr} ${tuer.halter.autor} · ${tuer.halter.was}` : ""}${tuer.ungebucht.length ? ` · ungebucht ${tuer.ungebucht.join(", ")}` : " · kein ungebuchter Tausch"}`; // prettier-ignore
    if (!B.bild) {
        console.log(`BLICK :${PORT} ${B.grund} · ${al} · ${tz} — erneut rufen, wenn die Welt steht`);
        process.exitCode = 2;
        return;
    }
    const datei = zeitAblage(opt("--datei", ""), "blick", "jpg");
    ordnerFuer(datei);
    fs.writeFileSync(datei, B.bild);
    const p = e.pose || {};
    const zeile = { bild: datei, wann: new Date().toISOString(), port: PORT, autor: process.env.WERKBANK_AUTOR || opt("--autor", ""), pose: p, alter: e.alter, weltOffen: e.weltOffen, ...(B.offen && { offen: B.offen }), zurueck: e.zurueck, vor: e.vor, tuer, bilder: e.n }; // prettier-ignore
    jsonAb(datei.replace(/\.(jpe?g|png)$/i, "") + ".abnahme.json", zeile);
    console.log(`BLICK :${PORT} ${datei} (${Math.round(B.bild.length / 1024)} KB, ${Date.now() - t0} ms) · Pose ${p.modus} Gier ${p.gier} Nick ${p.nick} fov ${p.fov} · Kamera ${(p.kamera || []).join(",")} → ${(p.blick || []).join(",")} · Spieler ${(p.spieler || []).join(",")}`); // prettier-ignore
    const of = Object.entries(B.offen || {}).map(([k, v]) => `${k} ${v}`).join(" · ");
    console.log(`  ${al} · ${of ? `TROTZ OFFEN nach ${Math.round((warteBis - t0) / 1000)} s: ${of}` : `_weltOffen() alle 0 (${Object.keys(e.weltOffen || {}).length} Felder)`} · Sicht ${e.zurueck ? "zurück wie vorher" : "NICHT zurück"} (${e.vor.modus}, Gier ${(+e.vor.gier).toFixed(3)}, Nick ${(+e.vor.nick).toFixed(3)}) · ${tz}`); // prettier-ignore
    if (!e.zurueck) process.exitCode = 1;
}
function blickSelbsttest() {
    const f = [];
    const a = blickBefund({ ergebnis: { verweigert: "die Welt baut noch", offen: { chunks: 3, wald: 1 }, bild: "data:image/jpeg;base64,AAAA" } });
    if (a.bild || !/chunks 3/.test(a.grund) || !/wald 1/.test(a.grund)) f.push(`ein offenes Feld gab ${a.bild ? "ein Bild" : "keinen Namen"}: ${a.grund}`);
    const b = blickBefund({ ergebnis: { offen: { karten: 2 }, bild: "data:image/jpeg;base64,AAAA" } });
    if (b.bild || !/karten 2/.test(b.grund)) f.push(`ein offenes Feld ohne Wort gab ein Bild: ${b.grund}`);
    const c = blickBefund({ ergebnis: { offen: {}, bild: "data:image/jpeg;base64,/9j/AA==", n: 21 } });
    if (!c.bild || c.bild[0] !== 0xff || c.grund) f.push("die stehende Welt gab kein Bild");
    const d = blickBefund({ ergebnis: { offen: { leute: 1403, chunks: 2 }, trotz: true, bild: "data:image/jpeg;base64,/9j/AA==", n: 21 } });
    if (!d.bild || !d.offen || d.offen.leute !== 1403) f.push("nach der kurzen Spanne gab die offene Welt kein Bild oder verschwieg ihre Felder");
    if (blickBefund({ fehler: "eval brach" }).bild) f.push("ein Fehler der Tür gab ein Bild");
    if (blickBefund({ ergebnis: { offen: {}, bild: null, n: 0 } }).bild) f.push("eine Antwort ohne Frame gab ein Bild");
    // die Welt-Seite, nie ein Studio-Slave im selben Browser
    if (!istWeltSeite("http://localhost:4396/index.html") || !istWeltSeite("http://127.0.0.1:4490/index.html?welt=1")) f.push("istWeltSeite erkennt die Welt nicht");
    if (istWeltSeite("http://127.0.0.1:53766/worlds/portale/index.html") || istWeltSeite("about:blank")) f.push("istWeltSeite nahm ein Studio oder eine leere Seite");
    try {
        new Function("r", "T", "return (async () => {" + BLICK_SPIELER(0.5, -0.1) + "\n})()");
        new Function("r", "T", "return (async () => {" + BLICK_SPIELER(null, null) + "\n})()");
        new Function("r", "T", "return (async () => {" + BLICK_SPIELER(null, null, BLICK_BILDER, true) + "\n})()");
    } catch (e) {
        f.push(`der Code des Blicks lässt sich nicht lesen: ${e.message}`);
    }
    return f;
}

// ── DER STUDIO-GRIFF (fluss, Schöpfer 5.12.: „wieso nicht die dinge im leichten studio … und erst am schluss im gesamtsystem“ ·
// 13:53: „Studio headless, wieso nicht als slaves in der hauptwerkbank? … wieso nicht echtzeit“) ──
// `studio <name> [reihe|sieh|eval|lesen|bild|tausch|ende]`: die leichte Seite `worlds/<name>/index.html` DIESES Baums als SLAVE der
// Hauptwerkbank des Geräts — ein REITER in der Werkstatt ihrer Welt (Schöpfer 5.12. 15:24: „oben im ui ein studio tab … wie in einem
// browser mehrere tabs“; rohes CDP über `browserAnschluss`, ihre Tür aus `git config werkbank.welt`), gehalten von EINEM Halter-Prozess
// an der Studio-Tür (`--tuer`, 4470–4479). Kein eigener Browser, kein Fenster neben der Welt (bis 5.12. eines je Studio); verdeckt
// zeichnet der Rahmen nur im Zug, vorn ruht die Welt (stamm/werkstatt-hud.js `_werkstattStand`); der Halter fasst NUR seinen Reiter an
// und schließt beim Ende nur ihn. Das Studio prüft das Werk (Gestalt, Maß, Gesetz), die Welt prüft das Bild (DENKWEISE Satz 3).
// ECHTZEIT: der Halter kennt jede Datei, die die Seite las (Pfad und Stand), prüft sie im Takt STUDIO_TAKT_MS und fährt, sobald eine
// sich änderte und der Baum STUDIO_STILL_MS ruht, EINEN Zug (`studioTakt`): laden → LAST → `--nach` → die Sichten (STUDIO_POSE) →
// `--mass` → der Bogen Vorher (erster Zug der Reihe) · Nachher · Referenz mit der Zeile, auf der festen Adresse `studio-<tür>.jpg`.
// Der Macher: einmal `reihe`, dann Edit → `sieh` → Bild lesen. Profis: webpack `watchOptions.aggregateTimeout` (Vorgabe 20 ms, Beispiel
// 600 ms: Änderungen einer Ruhe = EIN Bau) · Flutter Hot Reload, Edit → Bild 978 ms (Beispiel der Doku) · Unity „Prefab Mode in isolation“.
const STUDIO_TUER = Number(opt("--tuer", process.env.WERKBANK_STUDIO_TUER || 4470));
// DER HERZSCHLAG EINES MACHERS (fluss 24): 10 min ohne Laut, und er lebt nicht — der Wächter führt ihn nicht mehr als Arbeiter
// (`werkArbeiterEnde`), sein Halter schließt den Reiter. Band: Slack „away“ nach 10 min ohne Regung (Slack Developer Docs)
const HERZ_MS = 10 * 60000;
const STUDIO_RUHE_MS = HERZ_MS; // ohne Ruf und ohne Zug schließt der Halter nach HERZ_MS selbst sein Fenster (bis 5.12.: 30 min) — kein verwaistes
const STUDIO_TAKT_MS = 250; // der Blick auf die gelesenen Dateien
const STUDIO_STILL_MS = 150; // so lange ruht der Baum, bevor ein Zug fährt (alle Dateien einer Änderung = EIN Zug)
const STUDIO_LUECKE_MS = 1500; // so lange ruht eine gelesene Datei, die fehlt oder leer ist (`studioTakt`, die Lücke eines Checkouts)
const STUDIO_REISE = "anazh.huelle.reise"; // der Schlüssel des reisenden Werks der Hülle (worlds/huelle/huelle.js `REISE`)
// die Seite des Studios (nur ein Name unter worlds/ mit index.html, nie ein Pfad hinaus)
function studioSeite(name, wurzel = root) {
    const alle = () => fs.readdirSync(path.join(wurzel, "worlds")).filter((n) => fs.existsSync(path.join(wurzel, "worlds", n, "index.html")));
    if (!/^[\w-]+$/.test(String(name || "")) || !fs.existsSync(path.join(wurzel, "worlds", name, "index.html")))
        throw new Error(`studio: „${name || ""}“ ist kein Studio dieses Baums — ${alle().join(" · ")}`);
    return `worlds/${name}/index.html`;
}
// die Dateien, die sich seit dem Lesen der Seite änderten (gelesen: Datei → Stand beim Lesen, `null` = fehlte beim Lesen; eine
// verschwundene zählt, eine fehlende erst, wenn sie entsteht); `mitStand` hängt Stand UND Größe an („a.js@123#4096“, der Abdruck des
// Takts) — ein `git checkout`, das die Datei erst kürzt und dann schreibt, gab zwei Züge (Fund werk 2, 5.12.: der erste las sie halb
// geschrieben); die Ruhe fährt erst, wenn Größe und Stand zweimal nacheinander gleich stehen (`studioTakt`)
function studioGeaendert(gelesen, stand = (d) => fs.statSync(d).mtimeMs, mitStand = false, groesse = (d) => fs.statSync(d).size) {
    const ab = [];
    for (const [d, t] of gelesen) {
        let s = "weg";
        try {
            s = stand(d);
        } catch {}
        if (t === null ? s === "weg" : s !== "weg" && !(s > t)) continue;
        const r = path.relative(root, d).replace(/\\/g, "/");
        let g = "weg";
        if (mitStand && s !== "weg")
            try {
                g = groesse(d);
            } catch {}
        ab.push(mitStand ? `${r}@${s}#${g}` : r);
    }
    return ab;
}
// DER TAKT DER ECHTZEIT (rein): `abdruck` = die geänderten Dateien mit Stand (leer = nichts geändert). Ein Zug fährt erst, wenn der
// Abdruck seit `still` ms gleich blieb — ein Macher, der drei Dateien speichert, bekommt EINEN Zug, nicht drei halbe
// DIE LÜCKE (abgenommen 5.12., `git checkout -- koerper-core.js`: Zug 18 lud die Seite, als das Buch fehlte — `__koerperCore` undefiniert —,
// Zug 19 nach ihm; Vermutung: git löscht und legt neu an, die Lücke überdauerte die Ruhe): eine gelesene Datei, die fehlt oder leer ist,
// ruht erst nach STUDIO_LUECKE_MS — ein echtes Löschen fährt danach seinen Zug, ein Neuanlegen fährt nur EINEN
function studioTakt(z, abdruck, jetzt, still = STUDIO_STILL_MS) {
    if (!abdruck) return { abdruck: "", seit: null, zug: false };
    if (abdruck !== z.abdruck) return { abdruck, seit: jetzt, zug: false };
    const ruhe = /@weg#|#0(||$)/.test(abdruck) ? Math.max(still, STUDIO_LUECKE_MS) : still;
    return { abdruck, seit: z.seit, zug: jetzt - z.seit >= ruhe };
}
// DIE SICHTEN DER REIHE (rein): „frontal=0,1.10,0.55>0,1.10,0;profil=…“ → [{ name, ort, ziel }] — Ort > Ziel in Metern
function studioSichten(text) {
    return String(text || "")
        .split(";")
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => {
            const m = /^([\w-]+)=([^>]+)>(.+)$/.exec(t);
            if (!m) throw new Error(`studio reihe --sichten: „${t}“ — erwartet name=x,y,z>x,y,z (Ort > Ziel in Metern)`);
            return { name: m[1], ort: studioDrei(m[2], `--sichten ${m[1]} Ort`), ziel: studioDrei(m[3], `--sichten ${m[1]} Ziel`) };
        });
}
// DIE ZEILE DES MASSES (rein): `mass` aus `--mass` = { name: zahl | { wert, band: [lo, hi] } }, `vor` = das Maß des Zugs davor; je
// Kennwert Wert (Δ gegen den Zug davor) [Band], ROT außerhalb des Bands → { zeile, rot }
function studioMassZeile(mass, vor) {
    if (mass == null) return { zeile: "", rot: false };
    if (typeof mass !== "object") return { zeile: `MASS ${String(mass).slice(0, 160)}`, rot: false };
    const w = (x) => (x && typeof x === "object" ? x.wert : x);
    const f = (n) => (typeof n === "number" ? String(+n.toFixed(3)) : JSON.stringify(n));
    let rot = false;
    const teile = Object.entries(mass).map(([k, x]) => {
        const v = w(x), a = vor && typeof vor === "object" ? w(vor[k]) : undefined; // prettier-ignore
        const d = typeof v === "number" && typeof a === "number" && v !== a ? ` (${v > a ? "+" : "−"}${f(Math.abs(v - a))})` : "";
        const b = x && typeof x === "object" && Array.isArray(x.band) ? x.band : null;
        const aus = !!b && !(v >= b[0] && v <= b[1]);
        if (aus) rot = true;
        return `${k} ${f(v)}${d}${b ? ` [${b[0]}…${b[1]}]${aus ? " ROT" : ""}` : ""}`;
    });
    return { zeile: `MASS ${teile.join(" · ")}${rot ? " · ROT" : ""}`, rot };
}
// ein geworfener Fehler der Seite in einer Zeile, mit Datei:Zeile (`Runtime.exceptionThrown` · `Runtime.evaluate`)
function studioCdpFehler(x) {
    if (!x) return "Fehler ohne Angabe";
    const t = (x.exception && (x.exception.description || x.exception.value)) || x.text || "Fehler";
    const ort = x.url ? ` (${x.url.replace(/^https?:\/\/[^/]+\//, "").replace(/\?.*$/, "")}:${(x.lineNumber || 0) + 1})` : "";
    return (String(t).split("\n")[0] + ort).slice(0, 300);
}
// DER HAKEN DER SEITE (vor ihrem ersten Skript, ohne eine Zeile im Studio): die Brücke der Hülle (`AnazhHuelle.bruecke(opt)`) und jede
// Bühne (`AnazhHuelle.buehne`) merken sich — so spricht der Griff dieselben Wörter wie die Welt durchs Tor (`opt.wort`), liest das Werk
// (`opt.werk`), seine Kamera (`opt.panorama`) und wartet, bis das Licht der Bühne steht (`B.steht`)
function STUDIO_INSTALL() {
    const S = (window.__studio = { bruecke: null, buehnen: [] });
    let H;
    Object.defineProperty(window, "AnazhHuelle", {
        configurable: true,
        enumerable: true,
        get: () => H,
        set(v) {
            if (v && typeof v.bruecke === "function" && !v.bruecke.__studio) {
                const b = v.bruecke;
                v.bruecke = Object.assign(function (o) {
                    S.bruecke = o || {};
                    return b.apply(this, arguments);
                }, { __studio: true });
            }
            if (v && typeof v.buehne === "function" && !v.buehne.__studio) {
                const u = v.buehne;
                v.buehne = Object.assign(function () {
                    const B = u.apply(this, arguments);
                    if (B) S.buehnen.push(B);
                    return B;
                }, { __studio: true });
            }
            H = v;
        },
    });
}
// DER STAND DES WERKS in der Seite: das Werk der Brücke, sein Maß gegen das Werk der Welt (huelle `werkMass` · `werkUrteil`) und die Pose
const STUDIO_STAND = `(async () => {
    const S = window.__studio || {}, b = S.bruecke, H = window.AnazhHuelle;
    let werk = null, mass = null, urteil = null, pose = null;
    try { werk = b && b.werk ? b.werk() : null; } catch (e) { werk = { fehler: String(e.message || e) }; }
    try { mass = H && H.werkMass ? H.werkMass() : null; urteil = mass && H.werkUrteil ? H.werkUrteil(mass) : null; } catch (e) { mass = { fehler: String(e.message || e) }; }
    try {
        const q = b && b.panorama ? await b.panorama() : null, k = q && q.kamera, T = (q && q.THREE) || window.THREE;
        if (k && T) { k.updateMatrixWorld(true); const p = k.getWorldPosition(new T.Vector3()), d = k.getWorldDirection(new T.Vector3());
            pose = { ort: p.toArray().map((v) => +v.toFixed(3)), blick: d.toArray().map((v) => +v.toFixed(3)), fov: k.fov }; }
    } catch (e) { pose = { fehler: String(e.message || e) }; }
    const sichten = [...document.querySelectorAll("[data-ansicht]")].map((k) => k.textContent.trim());
    return { bruecke: !!b, reise: !!(b && b.reise), werk, mass, urteil, pose, sichten, fenster: [innerWidth, innerHeight] };
})()`;
// DIE LAST DES WERKS (der passive Nerv der Werkstatt, Schöpfer 5.12.: „hotswaps, wir erkennen ob alles stabil bleibt, und weiter
// gehts“): nach JEDEM Laden der Seite baut der Kern, der die Art trägt (wie `werkMass`: `PARAMS_BY_KIND` + `buildInstance`), das Werk
// der Brücke in jeder Stufe seiner Art (`PORTAL_RENDER_CONFIG.lod.kindStages`) und zählt Dreiecke, Meshes und die Bauzeit (die
// kleinste aus höchstens drei Bauten in 250 ms) gegen die Zeile seines Budgets — für jedes Studio der Bühne, ohne Griff von Hand.
// Über der Zeile dünnt das Detail-Gesetz still aus: darum steht die Mesh-Zahl gegen das Laden davor
// DAS WERK DER REIHE (Fund der Abnahme werk 2, 5.12.: die Zeile las „gate kathedrale Same 1“ der Brücke, während `--nach` einen
// Menschen goss): trägt die Reihe ein `--nach`, misst die Last das Werk, das `--nach` zurückgibt ({ kind|art, preset|rezept, seed }),
// sonst `window.__g.userData.werk`; baut kein Kern die Art (oder fehlt der Same), zählt sie die gegossene Gruppe `window.__g` — und
// kennt sie kein Werk, sagt sie es laut, nie das der Brücke
function STUDIO_LAST(a) {
    const S = window.__studio || {}, b = S.bruecke; // prettier-ignore
    const art = (x) => (x && typeof x === "object" && (x.kind || x.art) && (x.preset || x.rezept) ? { kind: x.kind || x.art, preset: x.preset || x.rezept, seed: Number.isInteger(x.seed) ? x.seed : null, ov: x.ov, lod: x.lod | 0 } : null); // prettier-ignore
    let w = null, von = "Brücke"; // prettier-ignore
    const G = a && a.reihe ? window.__g : null;
    if (a && a.reihe) {
        w = art(a.nach) || art(G && G.userData && G.userData.werk);
        von = art(a.nach) ? "--nach" : "window.__g";
        if (!w) return { werk: null, unbekannt: "Werk der Reihe unbekannt — --nach gab kein Werk { kind, preset, seed } und window.__g.userData.werk fehlt" }; // prettier-ignore
    } else {
        try {
            w = art(b && b.werk ? b.werk() : null);
        } catch {}
        if (!w) return null;
    }
    const name = `${w.kind} ${w.preset} Same ${w.seed == null ? "?" : w.seed}`;
    const K = Object.keys(window)
        .filter((n) => /^__\w+Core$/.test(n))
        .map((n) => window[n])
        .filter((k) => k && k.PARAMS_BY_KIND && k.PARAMS_BY_KIND[w.kind] && typeof k.buildInstance === "function")[0];
    if (!K || w.seed == null) {
        if (!G || typeof G.traverse !== "function") return a && a.reihe ? { werk: name, von, unbekannt: `kein Kern baut die Art ${w.kind} (buildInstance) und keine Gruppe window.__g` } : null; // prettier-ignore
        const z = { stufe: w.lod, zeile: null, ms: null, buehne: true, tris: 0, meshes: 0 };
        G.traverse((o) => {
            if (!o.isMesh || !o.geometry) return;
            z.meshes += 1;
            z.tris += ((o.isInstancedMesh ? o.count : 1) * (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count)) / 3;
        });
        z.tris = Math.round(z.tris);
        return { werk: name, von, stufen: [z] };
    }
    const lod = (K.PORTAL_RENDER_CONFIG && K.PORTAL_RENDER_CONFIG.lod) || {};
    const stufen = (lod.kindStages && lod.kindStages[w.kind]) || [0];
    const zeilen = (lod.budget && lod.budget[w.kind]) || {};
    return {
        werk: name,
        von,
        stufen: stufen.map((s) => {
            const z = { stufe: s, zeile: zeilen[s] && zeilen[s].tris ? zeilen[s].tris : null, ms: Infinity };
            // DER STEIN AUSSER DER ZEILE (E8.1): die Zeile, die `ohneVerband` nennt, zählt den Stein dieses Verbands nicht — wie der
            // Bau selbst (fachwerk buildInstance `ohneStein`), der Ausgang (phyto-core `budgetFrei`, Stoff `mat.verband`) und die
            // Kosten-Leiste der Seite (huelle „Stein frei“). Bis hier stand das Haus hier ROT, wo es nur durch seinen Backstein über
            // der Zeile lag (viktorianisch Same 3: 149 306 roh, 38 206 gegen 132 000)
            const vb = zeilen[s] && zeilen[s].ohneVerband > 0 ? zeilen[s].ohneVerband : 0;
            try {
                const t0 = performance.now();
                for (let i = 0; i < 3 && (i === 0 || performance.now() - t0 < 250); i++) {
                    const t = performance.now(), g = K.buildInstance(w.preset, w.seed, s, w.ov); // prettier-ignore
                    z.ms = Math.min(z.ms, performance.now() - t);
                    z.tris = z.meshes = z.frei = 0;
                    g.traverse((o) => {
                        if (!o.isMesh || !o.geometry) return;
                        const n = o.isInstancedMesh ? o.count : 1;
                        z.meshes += 1;
                        const d = (n * (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count)) / 3;
                        if (vb && o.material && o.material.userData && o.material.userData.__verband === vb) z.frei += d;
                        z.tris += d;
                    });
                }
                z.tris = Math.round(z.tris);
                z.frei = Math.round(z.frei);
                z.ms = +z.ms.toFixed(1);
            } catch (e) {
                z.fehler = String(e.message || e).slice(0, 160);
                z.ms = null;
            }
            return z;
        }),
    };
}
// die Zeile der Last: je Stufe „Dreiecke von Zeile (Δ) · Meshes (Δ) · ms“, ROT über der Zeile; `vor` = das Laden davor (dasselbe Werk)
function studioLastZeile(last, vor) {
    if (last.unbekannt) return `  LAST ${last.werk ? `${last.werk} (${last.von}) — ` : ""}${last.unbekannt}`;
    const t = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
    const d = (a, b) => (b == null || a === b ? "" : ` (${a > b ? "+" : "−"}${t(Math.abs(a - b))})`);
    let rot = false;
    const teile = last.stufen.map((s) => {
        if (s.fehler) return ((rot = true), `Stufe ${s.stufe} BAUT NICHT: ${s.fehler}`);
        const v = vor && vor.werk === last.werk ? vor.stufen.find((x) => x.stufe === s.stufe && !x.fehler) : null;
        const ueber = s.zeile != null && s.tris - (s.frei || 0) > s.zeile;
        if (ueber) rot = true;
        const duenn = v && s.meshes < v.meshes ? " FALLEN" : "";
        return `Stufe ${s.stufe} ${t(s.tris)}${s.zeile != null ? " von " + t(s.zeile) : ""} Dreiecke${d(s.tris, v && v.tris)}${s.frei > 0 ? " (Stein frei " + t(s.frei) + ")" : ""}${ueber ? " ÜBER DER ZEILE" : ""} · ${s.meshes} Meshes${d(s.meshes, v && v.meshes)}${duenn} · ${s.buehne ? "gegossen von der Bühne" : s.ms + " ms"}`; // prettier-ignore
    });
    return `  LAST ${last.werk}${last.von && last.von !== "Brücke" ? ` (${last.von})` : ""} · ${teile.join(" | ")} · ${rot ? "ROT" : "GRÜN"}${vor && vor.werk === last.werk ? "" : " · erstes Laden, kein Vorher"}`;
}
// DIE POSE DES STUDIO-BILDS (`bild --kamera x,y,z --ziel x,y,z [--fov f]`): das Bild im Winkel der Referenz, Vorher und Nachher mit
// derselben Kamera — ein Klon der Kamera der Brücke (`panorama().kamera`) an Ort und Ziel, gezeichnet durch das EINE Tor der Bühne
// (`B.werkSteht` · `B.bild`, der Vorbau und die Treue der Welt), ohne Bühne durch `renderer.render` der Brücke; die Leinwand im selben
// Takt gelesen. Wie Playwright `toHaveScreenshot`: das Bild gilt, wenn zwei Bilder nacheinander gleich sind (höchstens 12), sonst
// steht es UNRUHIG beim Namen. Danach weckt ein `resize` die Seite, die wieder mit ihrer eigenen Kamera zeichnet
async function STUDIO_POSE({ ort, ziel, fov, merke }) {
    const S = window.__studio || {}, b = S.bruecke; // prettier-ignore
    const q = b && b.panorama ? await b.panorama() : null;
    const T = (q && q.THREE) || window.THREE;
    if (!q || !q.kamera || !T) return { fehlt: "die Brücke der Seite trägt kein panorama() mit Kamera — kein Eingang für eine gesetzte Pose" };
    const B = (S.buehnen || []).find((x) => x.renderer && x.renderer.domElement === (q.renderer || {}).domElement) || (S.buehnen || [])[0] || null;
    const K = q.kamera.isPerspectiveCamera ? q.kamera.clone() : new T.PerspectiveCamera(fov || 35, innerWidth / innerHeight, 0.05, 600);
    if (fov) K.fov = fov;
    K.up.set(0, 1, 0);
    K.position.set(ort[0], ort[1], ort[2]);
    K.lookAt(new T.Vector3(ziel[0], ziel[1], ziel[2]));
    K.updateProjectionMatrix();
    K.updateMatrixWorld(true);
    const R = B ? B.renderer : q.renderer;
    const zeichne = B ? () => B.bild(K) : () => (q.renderer.render(q.scene, K), true);
    const takt = () => new Promise((ok) => requestAnimationFrame(() => ok()));
    if (B && B.werkSteht) await B.werkSteht(K);
    // je Bild EIN Abzug der Leinwand im Takt des Zeichnens (eine 2D-Kopie), verglichen an einem Daumen von 256 px Breite — kodiert wird
    // nur das letzte (ein PNG je Versuch kostete am Studio-Slave ≈ 2 s je Sicht); `merke` legt es als Leinwand in die Seite (der Bogen
    // des Zugs liest es dort, kein Weg durch node)
    const fang = () => {
        const L = R.domElement, c = new OffscreenCanvas(L.width, L.height); // prettier-ignore
        c.getContext("2d").drawImage(L, 0, 0);
        return c;
    };
    const daumen = (c) => {
        const d = new OffscreenCanvas(256, Math.max(1, Math.round((256 * c.height) / c.width)));
        const g = d.getContext("2d", { willReadFrequently: true });
        g.drawImage(c, 0, 0, d.width, d.height);
        return g.getImageData(0, 0, d.width, d.height).data;
    };
    let alt = null, n = 0, bild = null; // prettier-ignore
    for (; n < 12; n++) {
        let ok = false;
        for (let j = 0; j < 120 && !(ok = zeichne()); j++) await takt();
        if (!ok) return { fehlt: "die Bühne gab binnen 120 Takten kein Bild frei (B.darf)" };
        bild = fang();
        const d = daumen(bild);
        if (alt && d.length === alt.length && d.every((v, i) => v === alt[i])) break;
        alt = d;
        await takt();
    }
    let url = null;
    if (merke) (window.__studioSicht = window.__studioSicht || {})[merke] = bild;
    else {
        const blob = await bild.convertToBlob({ type: "image/png" });
        url = await new Promise((ok) => {
            const f = new FileReader();
            f.onload = () => ok(f.result);
            f.readAsDataURL(blob);
        });
    }
    const d = K.getWorldDirection(new T.Vector3());
    dispatchEvent(new Event("resize"));
    return { url, gleich: n < 12 ? n + 1 : null, pose: { ort, ziel, blick: d.toArray().map((v) => +v.toFixed(3)), fov: K.fov, gesetzt: true, durch: B ? "Bühne" : "panorama" } }; // prettier-ignore
}
// DIE SICHT DER SEITE (`bild --sicht <Name>`): ein Knopf `[data-ansicht]` der Seite (die Garage: Perspektive · Isometrie · Seite), über
// ihren echten Weg geklickt; das Bild gilt, wenn zwei Abzüge nacheinander gleich sind (die Kugel rastet gedämpft ein)
function STUDIO_SICHT(n) {
    const alle = [...document.querySelectorAll("[data-ansicht]")];
    const k = alle.find((x) => x.dataset.ansicht === n || x.textContent.trim().toLowerCase() === String(n).toLowerCase());
    if (!k) return { fehlt: alle.length ? `die Seite bietet die Sicht „${n}“ nicht — ${alle.map((x) => x.textContent.trim()).join(" · ")}` : "die Seite bietet keine Sichten ([data-ansicht])" }; // prettier-ignore
    k.click();
    return { sicht: k.textContent.trim() };
}
// die Pose in einer Zeile (Kopf des Rufers, Etikett des `--neben`-Bilds): gesetzt Ort → Ziel, sonst Ort → Blick der Seite, dazu fov, Sicht
function studioPoseZeile(p) {
    if (!p || !p.ort) return "Pose unbekannt";
    const z = (v) => v.map((x) => +(+x).toFixed(2)).join(",");
    return `Pose ${p.gesetzt ? "gesetzt " + z(p.ort) + " → Ziel " + z(p.ziel) : z(p.ort) + " → Blick " + z(p.blick)} fov ${p.fov}${p.sicht ? " · Sicht " + p.sicht : ""}`; // prettier-ignore
}
// DER HALTER TRÄGT SEINEN CODE (fluss 5.12.: das Etikett „+ cripts/werkbank.cjs“ der Garage neben dem 911 schrieb ein Halter, dessen
// Code ein ungebuchter Stand des Griffs war — ein Halter lebt 30 min, der Rufer ändert sich mit jedem Edit): der Stand von werkbank.cjs
// und welt-boot.cjs beim Start; weicht er vom Stand auf der Platte ab, schließt der Rufer den Halter und weckt einen neuen
const studioCode = () => [__filename, path.join(__dirname, "lib", "welt-boot.cjs")].map((d) => Math.round(fs.statSync(d).mtimeMs)).join(",");
const STUDIO_CODE = studioCode();
// die Pose aus dem Ruf: „x,y,z“ → [x, y, z] (drei endliche Zahlen) oder ein Fehler beim Namen
function studioDrei(wort, was) {
    const v = String(wort).split(",").map(Number);
    if (v.length !== 3 || !v.every(Number.isFinite)) throw new Error(`studio: ${was} erwartet x,y,z in Metern — „${wort}“`);
    return v;
}
// DIE HAUPTWERKBANK DES GERÄTS (die Tür, an deren Browser der Slave hängt): `--meister <tür>`, sonst `git config werkbank.welt` (die Folge
// schreibt sie, alle Bäume des Klons lesen sie) — keine Vorgabe, kein Rückfall auf einen eigenen Browser
function studioMeister() {
    const t = String(opt("--meister", "") || gitRuf("config", "--get", "werkbank.welt").stdout.trim());
    if (!/^\d+$/.test(t)) throw new Error("studio: dieses Gerät nennt keine Hauptwerkbank (`git config werkbank.welt` leer, kein `--meister <tür>`) — sie steht mit `node scripts/werkbank.cjs start --echt --port 4496`"); // prettier-ignore
    return Number(t);
}
// DER IMPULS ZUM MEISTER (Schöpfer 3.12.: „sie pushen ihre änderung zum master, er erkennt ob es mutanten gibt, ungewollte verletzung
// bei der neuen bindung, ein impuls durch die geänderten verlinkungen“ · 5.12.: „wieso nicht echtzeit“): nach jedem Zug des Slaves gehen
// die geänderten Bücher der Welt über die EINE Naht `/probe` der Hauptwerkbank — Texte aus diesem Baum → heißer Tausch → der innere
// Akt der Reihe (`--welt`) → der Stand des Kopfs zurück im `finally` —, die Antwort steht im Blatt des Zugs. Profis: Vite HMR
// (vite.dev/guide/api-hmr) tauscht, was eine Grenze annimmt, und lädt laut ganz neu, was `decline()` sagt — hier: ein Kern, ein Buch des
// Stamms oder der Wurzel tauschen heiß — ob ein Kern dabei am Ort ankäme, urteilt die Probe über DIESE Änderung (`kernUrteil`, fluss 19;
// sie sagt laut ab, VOR jedem Griff), nie eine Liste der Zeilen (fluss 20: `kernAmOrt` las das Feld `amOrt`, das keine Zeile mehr
// trägt, und fiel still leer); ein kaltes Buch (`kaltBuecher`, ein Skript, das nur mit der Seite lädt) geht nur auf Zuruf; was die Welt
// nicht liest, geht nie. Band: Speichern → Urteil der Welt ≤ 10 s (Nielsen 1993, die Grenze, an der der Autor bei seiner Aufgabe
// bleibt; BILD_FRIST_MS)
const STUDIO_WELT_WARTE_MS = 20000; // so lange wartet ein Impuls auf eine Tür, die ein anderer Akt hält — dann laut ausgelassen
// WELCHE BÜCHER GEHEN (rein): K = { manifest, wurzel (Bücher der Wurzel + Faden), kalt (`kaltBuecher`), seite (jedes Skript von
// index.html) } → { geht, zuruf: [{ d, grund, kalt }], ohne } — `kalt` geht auch von Hand nie (der Tausch spräche einen Bruch)
function studioWeltPlan(dateien, K) {
    const o = { geht: [], zuruf: [], ohne: [] };
    for (const d of dateien) {
        const z = K.manifest.find((c) => c.scripts.includes(d));
        if (d === "cores.manifest.json") o.geht.push(d);
        else if (z) o.geht.push(d);
        else if (K.kalt.includes(d)) o.zuruf.push({ d, grund: "tauscht nur kalt (die Naht des Tauschs)", kalt: true });
        else if (STAMM_BUCH.test(d) || K.wurzel.includes(d)) o.geht.push(d);
        // ein Teil der Seite, der heiß tauscht (`seitenTeile`, fluss 23): die Studio-Seite, die die Welt lädt, der Prozessor des Klangs
        else if ((K.teil || []).some((re) => re.test(d)) && (K.seite.includes(d) || !/^worlds\//.test(d))) o.geht.push(d);
        else if (d === "index.html" || K.seite.includes(d)) o.zuruf.push({ d, grund: "lädt nur mit der Seite (kein Buch des heißen Tauschs)", kalt: true }); // prettier-ignore
        else o.ohne.push(d);
    }
    return o;
}
// DER INNERE AKT DER REIHE (rein): `--welt "eval <code>"` · `"bild px py pz lx ly lz"` (das Bild der Welt → Spalte WELT, `datei`) ·
// `"stimme"` (nur Bruch-Buch, Wurf, Sprossen, Bildzeit) → der `innen` der Naht `/probe`
function studioWeltAkt(text, datei) {
    const t = String(text || "").trim();
    const art = t.split(/\s+/)[0];
    const rest = t.slice(art.length).trim();
    if (art === "stimme" && !rest) return null;
    if (art === "eval" && rest) return { weg: "/eval", last: { code: rest, name: "studio-welt" } };
    if (art === "bild") {
        const v = rest.split(/[\s,]+/).filter(Boolean).map(Number);
        if (v.length !== 6 || !v.every(Number.isFinite)) throw new Error(`studio reihe --welt bild: sechs Zahlen px py pz lx ly lz — „${rest}“`);
        return { weg: "/bild", last: { px: v[0], py: v[1], pz: v[2], lx: v[3], ly: v[4], lz: v[5], datei, w: 640, h: 360 } };
    }
    throw new Error(`studio reihe --welt: „${t}“ — eval <code> · bild px py pz lx ly lz · stimme`);
}
// DIE ZEILEN DER WELT (rein, wie der Rufer `probe`): Kopf, Tausch, Bildzeit, jede gekippte Sprosse, jede NEUE Bruch-Zeile ROT, der Akt
function studioWeltZeilen(a, art, meister) {
    const v = a.vorher || {}, n = a.nachher || null; // prettier-ignore
    const neu = n ? stimmeNeu({ bruch: [], ...v }, { bruch: [], ...n }) : [];
    const imAkt = a.innen && a.innen.fehler;
    const rot = !!(a.fehler || a.rueckRot || neu.length || imAkt);
    const z = [{ text: `WELT :${meister} ${rot ? "ROT" : "GRÜN"} · Kopf ${a.kopf || "?"} · getauscht ${(a.tausch || []).join(" · ") || "nichts"} · zurück ${(a.zurueck || []).join(" · ") || "nichts"} · ${a.probeMs} ms im Akt${n ? ` · Bildzeit ${v.ms} → ${n.ms} ms` : ""}`, rot }]; // prettier-ignore
    for (const s of n ? sprossenWechsel(v.sprossen || [], n.sprossen || []) : []) z.push({ text: "  " + s, rot: /→ ROT/.test(s) });
    for (const b of neu) z.push({ text: "  ROT " + String(b).split("\n")[0].slice(0, 300), rot: true });
    if (a.innen && !imAkt) z.push({ text: `  ${art}: ${JSON.stringify(a.innen.ergebnis !== undefined ? a.innen.ergebnis : a.innen.datei || "").slice(0, 300)}`, rot: false }); // prettier-ignore
    if (imAkt) z.push({ text: "  ROT im Akt: " + String(imAkt).slice(0, 300), rot: true });
    if (a.fehler) z.push({ text: "  ROT " + String(a.fehler).slice(0, 300), rot: true });
    if (a.rueckRot) z.push({ text: "  ROT " + String(a.rueckRot).slice(0, 300), rot: true });
    if (a.amOrt) z.push({ text: "  am Ort neu angekommen: " + a.amOrt.join(" · "), rot: false });
    return { zeilen: z, rot };
}
// DER BOGEN (eine Funktion der Seite des Slaves, kein Bild-Werkzeug, kein zweiter Browser): je Reihe die Zellen (Vorher · Nachher ·
// Referenz oder Studio · Referenz) in gleicher Höhe, jede mit ihrem Titel, darunter die Zeilen; ROT steht rot. Eine Zelle ist eine
// Sicht dieses Zugs (`sicht`: die Leinwand, die STUDIO_POSE mit `merke` in der Seite ließ) oder ein Bild als base64 (über
// `createImageBitmap(Blob)` gelesen — die CSP der Studios lässt `fetch(data:)` nicht zu); `merke: <name>` gibt die Zelle in ihrer
// Bogen-Größe als JPEG zurück (Vorher und Referenz reisen so ab dem zweiten Zug klein). → { bild (base64), gemerkt: { name: base64 } }
async function STUDIO_BOGEN({ reihen, zeilen, hoehe, art = "image/png" }) {
    const b64 = async (blob) => {
        const u = new Uint8Array(await blob.arrayBuffer());
        let s = "";
        for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
        return btoa(s);
    };
    const lies = (z) => {
        if (z && z.sicht) return (window.__studioSicht || {})[z.sicht] || null;
        if (!z || !z.b64) return null;
        const s = atob(z.b64), u = new Uint8Array(s.length); // prettier-ignore
        for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
        return createImageBitmap(new Blob([u], { type: z.art || "image/png" }));
    };
    const bm = [];
    for (const r of reihen) bm.push(await Promise.all(r.zellen.map(lies)));
    const H = hoehe, KOPF = 18, RAND = 8, ZH = 16; // prettier-ignore
    const breit = (b) => (b ? Math.round((b.width * H) / b.height) : Math.round(H * 0.6));
    const spalten = [];
    reihen.forEach((r, i) => r.zellen.forEach((_, j) => (spalten[j] = Math.max(spalten[j] || 0, breit(bm[i][j])))));
    const W = Math.max(640, spalten.reduce((a, b) => a + b + RAND, RAND));
    const proZeile = Math.max(40, Math.floor((W - 2 * RAND) / 7.3));
    const umbruch = [];
    for (const z of zeilen) for (let i = 0, t = String(z.text); i < t.length || i === 0; i += proZeile) umbruch.push({ text: t.slice(i, i + proZeile), rot: z.rot });
    const Ht = RAND + reihen.length * (KOPF + H + RAND) + umbruch.length * ZH + RAND;
    const c = new OffscreenCanvas(W, Ht);
    const g = c.getContext("2d");
    g.fillStyle = "#111";
    g.fillRect(0, 0, W, Ht);
    g.font = "12px monospace";
    g.textBaseline = "top";
    const gemerkt = {};
    for (let i = 0; i < reihen.length; i++) {
        let x = RAND;
        const y = RAND + i * (KOPF + H + RAND);
        for (let j = 0; j < reihen[i].zellen.length; j++) {
            const z = reihen[i].zellen[j], b = bm[i][j], w = breit(b); // prettier-ignore
            g.fillStyle = z.fehlt || !b ? "#f55" : "#ccc";
            g.fillText(`${reihen[i].name} · ${z.titel}${z.fehlt ? " — " + z.fehlt : b ? "" : " — kein Bild"}`.slice(0, Math.floor(spalten[j] / 7.3)), x, y + 2); // prettier-ignore
            if (b) g.drawImage(b, x, y + KOPF, w, H);
            else ((g.strokeStyle = "#f55"), g.strokeRect(x + 0.5, y + KOPF + 0.5, w - 1, H - 1));
            if (b && z.merke) {
                const k = new OffscreenCanvas(w, H);
                k.getContext("2d").drawImage(b, 0, 0, w, H);
                gemerkt[z.merke] = await b64(await k.convertToBlob({ type: "image/jpeg", quality: 0.92 }));
            }
            x += spalten[j] + RAND;
        }
    }
    umbruch.forEach((z, k) => {
        g.fillStyle = z.rot ? "#f55" : "#eee";
        g.fillText(z.text, RAND, RAND + reihen.length * (KOPF + H + RAND) + k * ZH);
    });
    return { bild: await b64(await c.convertToBlob(art === "image/png" ? { type: art } : { type: art, quality: 0.92 })), gemerkt };
}
const STUDIO_BOGEN_HOEHE = 420;
const studioBildArt = (d) => ({ ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" })[path.extname(d).toLowerCase()];
// DER HALTER (`studio --halter`, gestartet vom ersten Ruf, abgekoppelt): Statik-Server dieses Baums (welt-boot `statikServer`, ohne Cache,
// jede gelesene Datei mit ihrem Stand), EIN Reiter in der Werkstatt der Welt-Seite der Hauptwerkbank (`browserAnschluss`, rohes CDP,
// flach an der Welt-Seite, nur am eigenen Rahmen), die Tür, der Takt der Echtzeit.
// DER BAUM UNTER DEM URSPRUNG DER WELT (Schöpfer 5.12. 15:33: „sofern etwas ändert das durch die pipeline fliesst … müsste es auch ohne
// neustart gehen“): der Rahmen lädt `<Ursprung der Welt>/__baum/<baum>/worlds/<name>/index.html` — CDP `Fetch` an der Welt-Seite
// fängt genau diesen Pfad und erfüllt ihn aus dem Statik-Server DIESES Baums (Köpfe des echten Servers, COEP der Welt erfüllt);
// derselbe Ursprung (CSP `frame-src 'self'`), kein Neustart des Seiten-Dienstes, keine Datei in fremdem Baum. Profis: Chrome DevTools
// „Local Overrides“ und Playwright `page.route` erfüllen Anfragen genauso am Netz-Rand der Seite (Fetch.requestPaused → fulfillRequest)
const STUDIO_REITER = (tuer) => `tuer-${tuer}`;
async function studioHalter() {
    const meister = studioMeister();
    const gelesen = new Map();
    const seiten = statikServer({
        keinCache: true,
        wandle: (p, d) => {
            const fp = path.join(root, p);
            try {
                gelesen.set(fp, d ? fs.statSync(fp).mtimeMs : null);
            } catch {
                gelesen.set(fp, null);
            }
            return d;
        },
    });
    await seiten.lausche(0);
    const { cdp, hoere, ende } = await browserAnschluss(meister, "studio");
    const ZIEL = ablage(`studio-${STUDIO_TUER}.ziel.json`), REIHE = ablage(`studio-${STUDIO_TUER}.reihe.json`); // prettier-ignore
    const BILD = ablage(`studio-${STUDIO_TUER}.jpg`), ZUG = ablage(`studio-${STUDIO_TUER}.zug.json`); // prettier-ignore
    const sag = (t) => console.log(`[studio] ${new Date().toISOString()} ${t}`);
    // DIE WELT-SEITE (die eine Seite im Browser der Hauptwerkbank, `istWeltSeite`): flach anhängen — der Halter spricht nur mit
    // seinem Rahmen (Kontext und Netz des Rahmens), nie mit der Welt selbst, außer über die Werkstatt (`_werkstatt…`)
    const { targetInfos } = await cdp("Target.getTargets");
    const weltSeite = targetInfos.find((t) => t.type === "page" && istWeltSeite(t.url));
    if (!weltSeite) throw new Error(`studio: keine Welt-Seite im Browser der Hauptwerkbank :${meister} (${targetInfos.map((t) => t.type + " " + t.url).join(" | ").slice(0, 200)})`); // prettier-ignore
    const ursprung = new URL(weltSeite.url).origin;
    const BAUM = path.basename(root);
    if (!/^[\w-]+$/.test(BAUM)) throw new Error(`studio: der Name des Baums „${BAUM}“ taugt nicht als Pfad (nur Buchstaben, Ziffern, - und _)`);
    const ID = STUDIO_REITER(STUDIO_TUER), RAHMEN = `werkstatt-${ID}`; // prettier-ignore
    const { sessionId: S } = await cdp("Target.attachToTarget", { targetId: weltSeite.targetId, flatten: true });
    jsonAb(ZIEL, { reiter: ID, welt: weltSeite.targetId, pid: process.pid, meister });
    const fehler = [];
    let geworfen = 0;
    let geladenWarter = null;
    let zu = false;
    let rahmenId = null;
    const kontexte = new Map(); // die Ausführungs-Kontexte (Haupt-Welt je Rahmen): id → frameId
    const meinKontext = (id) => kontexte.get(id) === rahmenId && rahmenId !== null;
    // die Welt-Seite fragen (nur die Werkstatt: `anazhRealm._werkstatt…`)
    const welt = async (ausdruck) => {
        const r = await cdp("Runtime.evaluate", { expression: `(() => { const r = window.anazhRealm; if (!r || typeof r._werkstattOeffne !== "function") throw new Error("die Welt trägt keine Werkstatt der Studios (_werkstattOeffne) — ihr Stamm ist älter als dieser Halter"); return ${ausdruck}; })()`, returnByValue: true }, S); // prettier-ignore
        if (r.exceptionDetails) throw new Error(studioCdpFehler(r.exceptionDetails));
        return r.result.value;
    };
    const schluss = async (grund) => {
        if (zu) return;
        zu = true;
        sag(`schließt: ${grund}`);
        await welt(`r._werkstattSchliesse(${JSON.stringify(ID)})`).catch(() => {});
        await cdp("Fetch.disable", {}, S).catch(() => {});
        await cdp("Target.detachFromTarget", { sessionId: S }).catch(() => {});
        try {
            fs.unlinkSync(ZIEL);
        } catch {}
        ende();
        process.exit(0);
    };
    // DIE AUSLIEFERUNG DES BAUMS: jede Anfrage unter `/__baum/<baum>/` aus dem Statik-Server dieses Baums (dort steht, was der Rahmen
    // las — der Takt der Echtzeit liest `gelesen`), mit dessen Köpfen; bricht sie, scheitert die Anfrage laut im Rahmen (Fehler-Zeile)
    const PRAEFIX = `/__baum/${BAUM}`;
    const liefere = (p) => {
        const u = new URL(p.request.url);
        const weg = u.pathname.slice(PRAEFIX.length) + u.search;
        const nein = (e) => (fehler.push(`[Auslieferung] ${weg}: ${e.message}`), cdp("Fetch.failRequest", { requestId: p.requestId, errorReason: "Failed" }, S).catch(() => {})); // prettier-ignore
        http.get({ host: "127.0.0.1", port: seiten.address().port, path: weg || "/" }, (res) => {
            const teile = [];
            res.on("data", (c) => teile.push(c));
            res.on("end", () => cdp("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: res.statusCode, responseHeaders: Object.entries(res.headers).map(([name, value]) => ({ name, value: String(value) })), body: Buffer.concat(teile).toString("base64") }, S).catch(nein)); // prettier-ignore
        }).on("error", nein);
    };
    hoere((d) => {
        if (d.method === "__zu") return void schluss("der Browser der Hauptwerkbank schloss die Verbindung");
        if (d.method === "Target.detachedFromTarget" && d.params && d.params.sessionId === S) return void schluss("die Welt-Seite ging zu");
        if (d.sessionId !== S) return;
        const p = d.params || {};
        if (d.method === "Fetch.requestPaused") return void liefere(p);
        if (d.method === "Runtime.executionContextCreated" && p.context.auxData && p.context.auxData.isDefault) kontexte.set(p.context.id, p.context.auxData.frameId); // prettier-ignore
        else if (d.method === "Runtime.executionContextDestroyed") kontexte.delete(p.executionContextId);
        else if (d.method === "Runtime.executionContextsCleared") kontexte.clear();
        else if (d.method === "Runtime.exceptionThrown" && meinKontext(p.exceptionDetails.executionContextId)) (geworfen++, fehler.push(studioCdpFehler(p.exceptionDetails))); // prettier-ignore
        else if (d.method === "Runtime.consoleAPICalled" && p.type === "error" && meinKontext(p.executionContextId)) {
            const t = (p.args || []).map((a) => (a.value !== undefined ? a.value : a.description || "")).join(" ");
            if (!/favicon|^Failed to load resource/.test(t)) fehler.push(("[konsole] " + t).slice(0, 300));
        } else if (d.method === "Network.responseReceived" && p.frameId === rahmenId && p.response && p.response.status >= 400 && !/favicon/.test(p.response.url)) // prettier-ignore
            fehler.push(`[${p.response.status}] ${p.response.url.replace(/^https?:\/\/[^/]+/, "")}`);
        else if (d.method === "Page.frameStoppedLoading" && p.frameId === rahmenId && geladenWarter) geladenWarter();
    });
    for (const x of ["Page.enable", "Runtime.enable", "Network.enable"]) await cdp(x, {}, S);
    await cdp("Fetch.enable", { patterns: [{ urlPattern: `${ursprung}${PRAEFIX}/*`, requestStage: "Request" }] }, S);
    // der Haken vor dem ersten Skript — nur im EIGENEN Rahmen (der Name des Rahmens), nie in der Welt oder einem fremden Reiter
    const nurImRahmen = (code) => `if (window.name === ${JSON.stringify(RAHMEN)}) { ${code} }`;
    await cdp("Page.addScriptToEvaluateOnNewDocument", { source: nurImRahmen(`(${STUDIO_INSTALL})()`) }, S);
    // der Reiter: öffnen (idempotent — ein freigegebener Rahmen entsteht neu), den Rahmen im Baum der Seite finden
    const reiter = async (name) => {
        const o = await welt(`r._werkstattOeffne(${JSON.stringify({ id: ID, name, welt: `__baum/${BAUM}/${studioSeite(name)}`, baum: BAUM, macher: process.env.WERKBANK_AUTOR || null, neutral: true, src: false, zieht: true })})`); // prettier-ignore
        const such = (b) => (b.frame.name === RAHMEN ? b.frame.id : (b.childFrames || []).map(such).find(Boolean) || null);
        rahmenId = such((await cdp("Page.getFrameTree", {}, S)).frameTree);
        if (!rahmenId) throw new Error(`studio: der Rahmen ${RAHMEN} steht nicht im Baum der Welt-Seite`);
        return o;
    };
    const rahmenKontext = () => [...kontexte].filter(([, f]) => f === rahmenId).map(([id]) => id).pop();
    const werte = async (ausdruck) => {
        const contextId = rahmenKontext();
        if (!contextId) throw new Error(`studio: der Rahmen ${RAHMEN} trägt keinen Kontext (nicht geladen?)`);
        const r = await cdp("Runtime.evaluate", { expression: ausdruck, contextId, awaitPromise: true, returnByValue: true }, S);
        if (r.exceptionDetails) throw new Error(studioCdpFehler(r.exceptionDetails));
        return r.result.value;
    };
    const ruf = (f, arg) => werte(`(${f})(${arg === undefined ? "" : JSON.stringify(arg)})`);
    // die Übersicht der Leiste: Zug · Urteil · Sekunden Speichern → Blatt (Gesetz 3)
    // DAS LETZTE BLATT reist mit (werkstatt-hud `_werkstattKacheln`: die Kachel am Rand der Welt): der Bogen an der festen Adresse, sobald er
    // neu geschrieben ist — EINMAL je Blatt, nie je Meldung
    let blattStand = 0;
    const blattNeu = () => {
        const t = fs.existsSync(BILD) ? fs.statSync(BILD).mtimeMs : 0;
        if (!t || t === blattStand) return {};
        blattStand = t;
        return { blatt: "data:image/jpeg;base64," + fs.readFileSync(BILD).toString("base64") };
    };
    const melde = (felder) => welt(`r._werkstattMelde(${JSON.stringify(ID)}, ${JSON.stringify({ ...felder, ...blattNeu() })})`).catch((e) => sag(`die Leiste nahm die Meldung nicht: ${e.message}`)); // prettier-ignore
    // die Seite ohne Pose: die größte Leinwand des Rahmens nach einem Bild (ein verdeckter Rahmen zeigt sich keinem Abzug der Welt)
    const abzug = async () => {
        const b = await werte(`(async () => { await new Promise((r) => requestAnimationFrame(() => r())); const c = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0]; if (!c) throw new Error("der Rahmen trägt keine Leinwand"); return c.toDataURL("image/png").split(",")[1]; })()`); // prettier-ignore
        return Buffer.from(b, "base64");
    };
    // die Seite zeichnet selbst: zwei gleiche Abzüge nacheinander, höchstens 12 (die Sicht rastet gedämpft ein)
    const ruhigesBild = async () => {
        let alt = null;
        for (let i = 1; i <= 12; i++) {
            const png = await abzug();
            if (alt && png.equals(alt)) return { png, gleich: i };
            alt = png;
            await sleep(120);
        }
        return { png: alt, gleich: null };
    };
    // der Stand des Baums (Kopf + ungebuchte Dateien): zwei git-Rufe, je ≈ 1 s an der Radeon — sie laufen NEBEN dem Zug, nie in seiner Reihe
    const gitNeben = (...arg) => new Promise((ok) => require("child_process").execFile("git", arg, { cwd: root, maxBuffer: 1 << 24, windowsHide: true }, (e, out) => ok(e ? "" : String(out)))); // prettier-ignore
    const baumStand = async () => {
        const [kopf, diff] = await Promise.all([gitNeben("rev-parse", "--short", "HEAD"), gitNeben("diff", "--name-only", "HEAD")]);
        return { baum: `${path.basename(root)} ${kopf.trim()}`, schmutzig: diff.split("\n").filter(Boolean) };
    };
    const z = { name: null, query: "", worte: [], werk: null, geladen: 0, last: null };
    // DAS LADEN (der eine Weg jedes Zugs): die Seite neu, bis die Brücke rief und jede Bühne steht, dann die Wörter der Welt
    const laden = async () => {
        const t0 = Date.now();
        gelesen.clear();
        fehler.length = 0;
        geworfen = 0;
        // das gereichte Werk reist über sessionStorage; OHNE Werk nimmt derselbe Haken es zurück (OMEN 5.12.: `--werk null` trug das
        // alte Werk über jedes Laden weiter — der Haken setzte nur, löschte nie)
        const K = JSON.stringify(STUDIO_REISE);
        const reise = (await cdp("Page.addScriptToEvaluateOnNewDocument", { source: nurImRahmen(z.werk ? `sessionStorage.setItem(${K}, ${JSON.stringify(JSON.stringify(z.werk))})` : `sessionStorage.removeItem(${K})`) }, S)).identifier; // prettier-ignore
        await reiter(z.name);
        const url = `${ursprung}${PRAEFIX}/${studioSeite(z.name)}${z.query ? "?" + z.query : ""}`;
        try {
            const geladen = new Promise((ja, nein) => {
                const u = setTimeout(() => ((geladenWarter = null), nein(new Error(`studio: ${url} lud nicht binnen 120 s`))), 120000);
                geladenWarter = () => ((geladenWarter = null), clearTimeout(u), ja());
            });
            const n = await cdp("Page.navigate", { url, frameId: rahmenId }, S);
            if (n.errorText) throw new Error(`studio: ${url} — ${n.errorText}`);
            await geladen;
        } finally {
            await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: reise }, S).catch(() => {});
        }
        // die Brücke: ≤ 30 s — nach dem ersten geworfenen Fehler nur noch 1,5 s (ein Syntax-Fehler steht sofort, nie erst nach 30 s)
        let bruecke = false;
        const tb = Date.now();
        let erst = null;
        while (Date.now() - tb < 30000) {
            if ((bruecke = await werte("!!(window.__studio && window.__studio.bruecke)").catch(() => false))) break;
            if (geworfen && !erst) erst = Date.now();
            if (erst && Date.now() - erst > 1500) break;
            await sleep(100);
        }
        const steht = `Promise.race([(async () => { const S = window.__studio || {}; for (const B of S.buehnen || []) await B.steht; for (let i = 0; i < 4; i++) await new Promise((r) => requestAnimationFrame(r)); return true; })(), new Promise((r) => setTimeout(() => r(false), 30000))])`; // prettier-ignore
        if (bruecke) {
            if (!(await werte(steht).catch(() => false))) fehler.push("die Bühne stand nicht binnen 30 s (B.steht)");
            for (const w of z.worte)
                if (!(await werte(`(() => { const b = window.__studio.bruecke; return b && b.wort ? (b.wort(${JSON.stringify(w)}), true) : false; })()`).catch(() => false))) // prettier-ignore
                    fehler.push(`die Brücke trägt das Wort „${w}“ nicht`);
            if (z.worte.length) await werte(steht).catch(() => {});
        } else fehler.unshift(`die Brücke rief nicht (${geworfen ? "nach einem geworfenen Fehler" : "30 s"}) — kein Werk im Studio`);
        z.geladen = Date.now();
        sag(`geladen ${url} in ${Date.now() - t0} ms${bruecke ? "" : " — ohne Brücke"}`);
        return { url, ladeMs: Date.now() - t0, bruecke };
    };
    // DIE REIHE (`studio <name> reihe …`): steht einmal, gemerkt in studio-<tür>.reihe.json (ein neuer Halter findet sie und ihr Vorher)
    let reihe = null;
    try {
        reihe = jsonLesen(REIHE);
    } catch {}
    let zugNr = (reihe && reihe.zug) || 0;
    let fertigNr = zugNr;
    let letzter = null;
    try {
        letzter = jsonLesen(ZUG);
    } catch {}
    let ruhe = null;
    const wecke = () => (clearTimeout(ruhe), (ruhe = setTimeout(() => void schluss("30 min ohne Ruf und ohne Zug"), STUDIO_RUHE_MS)));
    // DER ZUG (der EINE Weg, von selbst nach der Ruhe oder auf `reihe`/`tausch`): laden → LAST → --nach → Sichten → --mass → Bogen
    const zug = async (grund, ab = []) => {
        wecke();
        const t0 = Date.now();
        const bs = baumStand();
        const R = reihe && reihe.name === z.name ? reihe : { name: z.name, sichten: [], vorher: {} };
        // Speichern → Bild: vom jüngsten Stand der geänderten Dateien (ohne Änderung: vom Ruf) bis zum Bild auf der Platte
        const gespeichert = Math.max(0, ...ab.map((x) => Number(String(x).split("@").pop().split("#")[0]) || 0)) || t0;
        const o = { nr: ++zugNr, grund, studio: z.name, wann: new Date().toISOString(), gespeichert, getauscht: ab.map((x) => String(x).replace(/@[^@]*$/, "")), fehler: [], schritte: {} }; // prettier-ignore
        // die Zeit je Schritt (ms): wo ein Zug seine Sekunden lässt, steht in seiner Zeile
        let tS = t0;
        const schritt = (n) => ((o.schritte[n] = Date.now() - tS), (tS = Date.now()));
        // DER IMPULS ZUM MEISTER fährt MIT dem Zug los, nicht nach ihm (abgenommen 5.12.: hinter dem Zug stand das Urteil der Welt 20,5 s nach
        // dem Speichern, der Zug allein 9,3 s): die Texte kommen aus dem Baum, die Welt braucht das Blatt nicht — nur ihre Zeilen warten auf es
        o.welt = weltAnstoss(o, R, grund, false, bs);
        try {
            Object.assign(o, await laden());
        } catch (e) {
            o.fehler.push(fehlerText(e).split("\n")[0]);
        }
        schritt("laden");
        const nachEval = async (was, code) => {
            try {
                return await werte(`(async () => { ${code}\n})()\n//# sourceURL=werkbank/studio/${z.name}-${was}.js`);
            } catch (e) {
                o.fehler.push(`--${was}: ${fehlerText(e).split("\n")[0]}`);
                return undefined;
            }
        };
        if (R.nach) o.nach = await nachEval("nach", R.nach);
        schritt("nach");
        // die Last NACH `--nach`: sie misst das Werk der Reihe (`STUDIO_LAST`), nie still das der Brücke
        try {
            const last = await ruf(STUDIO_LAST, { reihe: !!R.nach, nach: o.nach === undefined ? null : o.nach });
            if (last) Object.assign(o, { last, lastVor: z.last }), (z.last = last);
        } catch (e) {
            o.fehler.push(`LAST: ${fehlerText(e).split("\n")[0]}`);
        }
        schritt("last");
        const sichten = R.sichten && R.sichten.length ? R.sichten : [{ name: "seite" }];
        // das Nachher bleibt als Leinwand in der Seite (STUDIO_POSE `merke`); nur die Seite ohne Pose reist als PNG
        const nachher = {};
        for (const v of sichten) {
            try {
                if (!v.ort) nachher[v.name] = { b64: (await ruhigesBild()).png.toString("base64") };
                else {
                    const p = await ruf(STUDIO_POSE, { ort: v.ort, ziel: v.ziel, fov: R.fov || null, merke: v.name });
                    if (p.fehlt) throw new Error(p.fehlt);
                    nachher[v.name] = { sicht: v.name };
                }
            } catch (e) {
                o.fehler.push(`Sicht ${v.name}: ${fehlerText(e).split("\n")[0]}`);
            }
        }
        schritt("sichten");
        if (R.mass) o.mass = await nachEval("mass", R.mass);
        schritt("mass");
        const mz = studioMassZeile(o.mass, letzter && letzter.studio === z.name ? letzter.mass : null);
        o.fehler.unshift(...fehler.filter((f) => !o.fehler.includes(f)));
        const lastZeile = o.last ? studioLastZeile(o.last, o.lastVor).trim() : "";
        // das Vorher: der erste Zug der Reihe (eine neue Reihe nimmt ein neues), gemerkt in Bogen-Größe; die Referenz ebenso, einmal je Stand
        const erster = R === reihe && !reihe.vorherZug;
        const vorherZug = erster ? o.nr : R.vorherZug || null;
        Object.assign(o, await bs, { massZeile: mz.zeile, massRot: mz.rot, lastZeile, vorherZug });
        o.speichernBisBildS = +((Date.now() - gespeichert) / 1000).toFixed(1);
        const klein = (d) => {
            try {
                return { b64: fs.readFileSync(d).toString("base64"), art: studioBildArt(d) };
            } catch (e) {
                return { fehlt: e.code || e.message };
            }
        };
        const neben = R.neben || [];
        const refKlein = (i) => {
            const d = neben[i], k = ablage(`studio-${STUDIO_TUER}.referenz-${i}.jpg`); // prettier-ignore
            const stand = `${d}@${fs.existsSync(d) ? fs.statSync(d).mtimeMs : "weg"}@${STUDIO_BOGEN_HOEHE}`;
            if (R.referenz && R.referenz[i] === stand && fs.existsSync(k)) return klein(k);
            return { ...klein(d), merke: `referenz-${i}`, stand };
        };
        const reihen = sichten.map((v, i) => {
            const n = Math.min(i, neben.length - 1);
            const nh = nachher[v.name];
            return {
                name: v.name,
                zellen: [
                    erster && nh ? { titel: `VORHER Zug ${o.nr}`, ...nh, merke: `vorher-${v.name}` } : R.vorher && R.vorher[v.name] ? { titel: `VORHER Zug ${vorherZug}`, ...klein(R.vorher[v.name]) } : null, // prettier-ignore
                    { titel: `NACHHER Zug ${o.nr}`, ...(nh || { fehlt: "kein Bild" }) },
                    neben.length ? { titel: `REFERENZ ${path.basename(neben[n])}`, ...refKlein(n) } : null,
                ].filter(Boolean),
            };
        });
        const zeilen = [
            { text: `STUDIO ${z.name} · Zug ${o.nr} (${grund}) · Baum ${o.baum}${o.schmutzig.length ? " + " + o.schmutzig.join(", ") : ""} · Speichern → Zug ${o.speichernBisBildS} s${o.getauscht.length ? " · getauscht " + o.getauscht.join(", ") : ""}${o.nach !== undefined ? " · nach → " + JSON.stringify(o.nach).slice(0, 80) : ""}`, rot: false }, // prettier-ignore
            ...(lastZeile ? [{ text: lastZeile, rot: /ROT/.test(lastZeile) }] : []),
            ...(mz.zeile ? [{ text: mz.zeile, rot: mz.rot }] : []),
            ...o.fehler.slice(0, 6).map((f) => ({ text: `FEHLER ${f}`, rot: true })),
        ];
        try {
            const b = await ruf(STUDIO_BOGEN, { reihen, zeilen, hoehe: STUDIO_BOGEN_HOEHE, art: "image/jpeg" });
            fs.writeFileSync(BILD, Buffer.from(b.bild, "base64"));
            o.bild = BILD;
            for (const [k, w] of Object.entries(b.gemerkt || {})) {
                const d = ablage(`studio-${STUDIO_TUER}.${k}.jpg`);
                fs.writeFileSync(d, Buffer.from(w, "base64"));
                if (k.startsWith("vorher-")) (reihe.vorher[k.slice(7)] = d), (reihe.vorherZug = o.nr);
                else if (reihe && reihe.name === z.name) (reihe.referenz = reihe.referenz || {})[k.slice(9)] = reihen.flatMap((r) => r.zellen).find((c) => c.merke === k).stand; // prettier-ignore
            }
        } catch (e) {
            // kein stilles Alt-Bild: scheitert der Bogen, fällt das Bild an der festen Adresse
            fs.rmSync(BILD, { force: true });
            o.bild = null;
            o.fehler.push(`der Bogen brach: ${fehlerText(e).split("\n")[0]}`);
        }
        if (reihe) jsonAb(REIHE, { ...reihe, zug: o.nr });
        bogen = o.bild ? { nr: o.nr, reihen, zeilen } : null;
        schritt("bogen");
        o.speichernBisBildS = +((Date.now() - gespeichert) / 1000).toFixed(1);
        o.zugMs = Date.now() - t0;
        letzter = o;
        fertigNr = o.nr;
        jsonAb(ZUG, o);
        // die Leiste der Werkstatt: Zug · Urteil (ROT: ein Fehler, eine Last über der Zeile, ein Maß außerhalb des Bands) · Speichern → Blatt
        o.urteil = o.fehler.length || /ROT/.test(lastZeile) || mz.rot ? "ROT" : "GRÜN";
        await melde({ zug: o.nr, urteil: o.urteil, sek: o.speichernBisBildS, text: zeilen.map((x) => x.text).join(" · ").slice(0, 600) });
        sag(`Zug ${o.nr} (${grund}) in ${o.zugMs} ms, Speichern → Bild ${o.speichernBisBildS} s${o.fehler.length ? " · FEHLER " + o.fehler[0] : ""}`);
        return o;
    };
    // ── DER IMPULS (`studioWeltPlan` · `studioWeltAkt` · `studioWeltZeilen`): EIN Impuls zugleich; ein Zug, der während eines Impulses
    // fertig wird, wartet als EINER (der jüngste), nie als Schlange — die Welt urteilt über den Stand des Baums, nicht über jeden Zwischenstand
    let bogen = null;
    let weltLauf = null;
    let weltWunsch = null;
    const weltOffen = () => !!weltLauf || !!weltWunsch;
    const weltDatei = ablage(`studio-${STUDIO_TUER}.welt.png`);
    // was die Welt liest, aus DIESEM Baum: Manifest, Bücher der Wurzel und Faden, die kalten Bücher, die Skripte der Seite
    const weltKenntnis = async () => {
        const manifest = jsonLesen("cores.manifest.json");
        const html = ausDatei(path.join(root, "index.html"));
        const wurzel = [...wurzelBuecher(html, manifest), ...fadenBuch(ausDatei(path.join(root, "stamm/gelaende-chunks.js")))];
        const seite = [...html.matchAll(/src="([^"?]+)/g)].map((m) => m[1]);
        const naht = await gitNeben("show", `HEAD:${TAUSCH_NAHT}`);
        return { manifest, wurzel, kalt: kaltBuecher("HEAD", naht), seite, teil: seitenTeile("HEAD", naht) };
    };
    // der Stand eines Impulses als Zeile (ohne Antwort der Welt): ausgelassen, nur auf Zuruf, wartet — laut, nie still
    const weltNur = (o, text, rot = false) => ({ zeilen: [{ text, rot }], rot, fertig: true, speichernBisWeltS: +((Date.now() - (o.gespeichert || Date.now())) / 1000).toFixed(1) }); // prettier-ignore
    const weltAnstoss = (o, R, grund, hand = false, bs = null) => {
        if (!hand && (!R || R.welt === undefined || R.name !== z.name)) return null;
        if (weltWunsch && weltWunsch.o !== o) weltWunsch.o.welt = weltNur(weltWunsch.o, `WELT — übersprungen: Zug ${o.nr} trägt den jüngeren Stand`);
        weltWunsch = { o, R, grund, hand, bs };
        if (!weltLauf)
            weltLauf = (async () => {
                while (weltWunsch) {
                    const w = weltWunsch;
                    weltWunsch = null;
                    let e = null;
                    try {
                        e = await weltImpuls(w);
                    } catch (x) {
                        e = weltNur(w.o, `WELT ROT — der Impuls brach: ${fehlerText(x).split("\n")[0]}`, true);
                    }
                    w.o.welt = e;
                    // das Urteil der Welt steht in der Leiste, sobald es kam (ein ROT der Welt färbt den Reiter)
                    if (letzter === w.o && e.fertig) await melde({ urteil: e.rot || w.o.urteil === "ROT" ? "ROT" : "GRÜN", sek: e.bisBlattS ?? e.speichernBisWeltS });
                    if (letzter === w.o || !letzter) jsonAb(ZUG, w.o);
                    sag(`Welt zu Zug ${w.o.nr}: ${e.zeilen[0].text}`);
                }
            })().finally(() => (weltLauf = null));
        return { zeilen: [{ text: "WELT: der Impuls fährt", rot: false }], fertig: false };
    };
    const weltImpuls = async ({ o, R, grund, hand, bs }) => {
        const K = await weltKenntnis();
        const dateien = [...new Set([...(o.getauscht || []), ...(o.schmutzig || (bs ? (await bs).schmutzig : []))])];
        const plan = studioWeltPlan(dateien, K);
        const imZug = studioWeltPlan(o.getauscht || [], K);
        const zuruf = (p) => p.zuruf.map((x) => `${x.d}: ${x.grund}`).join(" · ");
        // ein Zug, der kein Buch der Welt änderte, fragt sie nicht (die Reihe fragt einmal: der Stand der Welt am Anfang)
        if (!hand && grund !== "Reihe" && !imZug.geht.length && !imZug.zuruf.length) return weltNur(o, `WELT — kein Buch der Welt in Zug ${o.nr} (${(o.getauscht || []).join(", ") || "nichts getauscht"}): die Welt urteilt nicht`); // prettier-ignore
        if (!hand && plan.zuruf.length) return weltNur(o, `WELT nur auf Zuruf — ${zuruf(plan)}: \`studio ${o.studio} welt\` fährt den Impuls von Hand`); // prettier-ignore
        const kalt = plan.zuruf.filter((x) => x.kalt);
        const geht = [...plan.geht, ...plan.zuruf.filter((x) => !x.kalt).map((x) => x.d)];
        const vorweg = kalt.length ? [{ text: `  KALT, nie im Impuls: ${kalt.map((x) => `${x.d}: ${x.grund}`).join(" · ")} — ${KALT_WEG}`, rot: false }] : []; // prettier-ignore
        // die Tür: hält ein anderer Akt sie, wartet der Impuls höchstens STUDIO_WELT_WARTE_MS und sagt es
        const tw = Date.now();
        let h = null;
        let wer = null;
        for (;;) {
            const t = await werkbankRuf(meister, "/akt").catch((e) => ({ fehler: e.message }));
            if (t.fehler) return weltNur(o, `WELT ROT — die Tür :${meister} antwortet nicht: ${t.fehler}`, true);
            h = t.halter;
            if (h) wer = h;
            if (!h || Date.now() - tw >= STUDIO_WELT_WARTE_MS) break;
            await sleep(250);
        }
        if (h) return weltNur(o, `WELT WARTET NICHT LÄNGER — die Tür :${meister} hält Akt ${h.nr} (${h.autor} · ${h.was}, seit ${h.seitS} s): der Impuls zu Zug ${o.nr} ist nach ${STUDIO_WELT_WARTE_MS / 1000} s ausgelassen — der nächste Zug oder \`studio ${o.studio} welt\``); // prettier-ignore
        const gewartet = Date.now() - tw;
        const mit = geht.some((d) => K.manifest.some((c) => c.scripts.includes(d))) && !geht.includes("cores.manifest.json") ? ["cores.manifest.json"] : []; // prettier-ignore
        const texte = Object.fromEntries(zugReihe([...geht, ...mit], K.manifest).filter((d) => fs.existsSync(path.join(root, d))).map((d) => [d, fs.readFileSync(path.join(root, d), "utf8")])); // prettier-ignore
        const art = String(R && R.welt != null ? R.welt : "stimme").split(/\s+/)[0];
        fs.rmSync(weltDatei, { force: true });
        const nebenZug = fertigNr < o.nr; // die Probe beginnt, während das Studio noch zieht
        const a = await werkbankRuf(meister, "/probe", { texte, baum: path.basename(root), innen: studioWeltAkt(R && R.welt != null ? R.welt : "stimme", weltDatei) }); // prettier-ignore
        const W = studioWeltZeilen(a, art, meister);
        W.zeilen.splice(1, 0, ...vorweg);
        if (wer) W.zeilen.splice(1, 0, { text: `  die Tür hielt Akt ${wer.nr} (${wer.autor} · ${wer.was}) — der Impuls wartete ${(gewartet / 1000).toFixed(1)} s`, rot: false }); // prettier-ignore
        const bildW = a.innen && a.innen.datei && fs.existsSync(a.innen.datei) ? a.innen.datei : null;
        // das Blatt des Zugs trägt die Welt: ihre Zeilen unter denen des Studios, ihr Bild als Spalte WELT — nur, solange kein jüngerer Zug stand
        const s = +((Date.now() - o.gespeichert) / 1000).toFixed(1);
        // die Bildzeit der Welt nahm die Probe, während das Studio im selben Browser zog: sie steht dann beim Namen, nie als Maß des Kopfs
        W.zeilen[0].text += ` · Speichern → Urteil der Welt ${s} s${hand ? " (von Hand)" : ""}${nebenZug || fertigNr < o.nr ? " · Bildzeit neben dem Zug des Studios" : ""}`;
        await inKette(async () => {
            if (letzter !== o || !bogen || bogen.nr !== o.nr) return;
            const zelle = bildW ? { titel: `WELT :${meister}`, b64: fs.readFileSync(bildW).toString("base64"), art: studioBildArt(bildW) } : null; // prettier-ignore
            const reihen = bogen.reihen.map((r, i) => ({ name: r.name, zellen: [...r.zellen.map(({ merke, ...c }) => c), ...(i === 0 && zelle ? [zelle] : [])] })); // prettier-ignore
            const b = await ruf(STUDIO_BOGEN, { reihen, zeilen: [...bogen.zeilen, ...W.zeilen], hoehe: STUDIO_BOGEN_HOEHE, art: "image/jpeg" });
            fs.writeFileSync(BILD, Buffer.from(b.bild, "base64"));
        });
        return { ...W, fertig: true, speichernBisWeltS: s, bisBlattS: +((Date.now() - o.gespeichert) / 1000).toFixed(1), bild: bildW, kopf: a.kopf, probeMs: a.probeMs }; // prettier-ignore
    };
    // DIE KETTE: Züge und Akte der Tür nacheinander, nie zwei zugleich an derselben Seite
    let kette = Promise.resolve();
    let laufend = 0;
    // ein verdeckter Rahmen zeichnet nur, solange ein Glied der Kette läuft (Gesetz 2 der Werkstatt: `_werkstattZug`)
    const zieht = (an) => (rahmenId || an ? welt(`r._werkstattZug(${JSON.stringify(ID)}, ${an})`).catch(() => {}) : null);
    const inKette = (f) => {
        laufend++;
        const p = kette.then(async () => (await zieht(true), f())).finally(() => (laufend--, laufend || zieht(false)));
        kette = p.catch(() => {});
        return p;
    };
    const offen = () => laufend > 0 || (!!z.name && studioGeaendert(gelesen).length > 0);
    // DER TAKT: ändert sich eine gelesene Datei und ruht der Baum STUDIO_STILL_MS, fährt EIN Zug — kein Griff des Machers
    let takt = { abdruck: "", seit: null };
    const tick = () => {
        if (z.name && !laufend) {
            const ab = studioGeaendert(gelesen, undefined, true);
            takt = studioTakt(takt, ab.join("|"), Date.now());
            if (takt.zug) {
                takt = { abdruck: "", seit: null };
                inKette(() => zug("Änderung", ab)).catch((e) => sag(`Zug brach: ${fehlerText(e)}`));
            }
        }
        setTimeout(tick, takt.abdruck ? STUDIO_STILL_MS : STUDIO_TAKT_MS);
    };
    // SIEH (außerhalb der Kette): der Zug nach dem letzten Speichern — wartet ≤ 60 s, solange ein Zug fährt oder eine Änderung ansteht,
    // dann ≤ 90 s auf das Urteil der Welt (Tür 20 s + die Frist der Probe); `ohneWelt` nur auf das Studio
    const sieh = async (seit, ohneWelt) => {
        const t0 = Date.now();
        const soll = seit != null ? Number(seit) + 1 : offen() ? fertigNr + 1 : fertigNr;
        while (Date.now() - t0 < 60000 && (fertigNr < soll || offen())) await sleep(100);
        const t1 = Date.now();
        if (!ohneWelt) while (Date.now() - t1 < 90000 && weltOffen()) await sleep(100);
        return { zug: letzter, gewartetMs: Date.now() - t0, offen: offen(), weltOffen: weltOffen(), soll };
    };
    // DER IMPULS VON HAND (`studio <name> welt`, außerhalb der Kette): der Stand des Baums zum Zug davor, auch ein Kern des Bodens
    const weltHand = async () => {
        if (!letzter) throw new Error("noch kein Zug — erst `studio <name> reihe …`");
        weltAnstoss(letzter, reihe, "Zuruf", true);
        while (weltOffen()) await sleep(100);
        return { zug: letzter };
    };
    // DER STAND EINER ANTWORT der Akte eval · lesen · bild · oeffne: Studio, Parameter, Werk, Maß, Pose, die Fehler der Seite
    const stand = async () => ({ studio: z.name, query: z.query, worte: z.worte, gereicht: z.werk, ...(await werte(STUDIO_STAND)), fehler: fehler.slice(0, 20), ...(await baumStand()) }); // prettier-ignore
    const tat = async (b) => {
        const v = b.verb;
        if (v === "ende") return { ende: true };
        // die Parameter bleiben stehen, bis ein Ruf sie nennt (ein anderes Studio beginnt bei seiner Vorgabe)
        const da = b.name === z.name;
        const soll = { name: b.name, query: b.query ?? (da ? z.query : ""), worte: b.worte ?? (da ? z.worte : []), werk: b.werk !== undefined ? b.werk : da ? z.werk : null }; // prettier-ignore
        const neu = !da || soll.query !== z.query || JSON.stringify(soll.worte) !== JSON.stringify(z.worte) || JSON.stringify(soll.werk) !== JSON.stringify(z.werk); // prettier-ignore
        Object.assign(z, soll);
        if (v === "reihe") {
            reihe = { name: z.name, nach: b.nach || null, sichten: b.sichten || [], fov: b.fov || null, neben: b.neben || [], mass: b.mass || null, welt: b.welt, vorher: {}, vorherZug: null }; // prettier-ignore
            return { zug: await zug("Reihe") };
        }
        const ab = z.geladen ? studioGeaendert(gelesen, undefined, true) : [];
        let o = {};
        if (v === "tausch" || neu || ab.length || !z.geladen) o.zug = await zug(v === "tausch" ? "tausch" : neu || !z.geladen ? "öffnen" : "Änderung", ab);
        o.seitLadenS = +((Date.now() - z.geladen) / 1000).toFixed(1);
        if (v === "eval" || v === "lesen") {
            const t0 = Date.now();
            try {
                o.ergebnis = await werte(`(async () => { ${b.code}\n})()\n//# sourceURL=werkbank/studio/${z.name}.js`);
            } catch (e) {
                o.fehler = fehlerText(e).split("\n")[0];
            }
            o.ms = Date.now() - t0;
        }
        if (v === "bild" && b.sicht) {
            const s = await ruf(STUDIO_SICHT, b.sicht);
            if (s.fehlt) throw new Error(`studio ${z.name} bild --sicht: ${s.fehlt}`);
            o.sicht = s.sicht;
        }
        const f = o.fehler;
        o = { ...o, ...(await stand()) };
        if (f) o.fehler = f;
        if (v === "bild") {
            let png = null;
            if (b.kamera) {
                const p = await ruf(STUDIO_POSE, { ort: b.kamera, ziel: b.ziel, fov: b.fov || null });
                if (p.fehlt) throw new Error(`studio ${z.name} bild --kamera: ${p.fehlt}`);
                png = Buffer.from(p.url.split(",")[1], "base64");
                Object.assign(o, { pose: p.pose, gleichNach: p.gleich });
            } else {
                const r = await ruhigesBild();
                png = r.png;
                o.gleichNach = r.gleich;
                // die Pose nach dem Einrasten (vor ihm las der Stand die Kugel unterwegs)
                if (o.sicht) o.pose = { ...((await werte(STUDIO_STAND)).pose || {}), sicht: o.sicht };
            }
            if (!o.gleichNach) o.unruhig = "zwei Bilder nacheinander blieben verschieden (12 Versuche) — die Seite steht nicht";
            const h = pngHelle(png);
            if (h.mittel < BLICK_SCHWARZ.mittel && h.max < BLICK_SCHWARZ.max) o.schwarz = `die Leinwand ist schwarz (Luma ${h.mittel} im Mittel, ${h.max} hellstes Pixel)`;
            let bild = png;
            // die Referenz im selben Bild: derselbe Bogen wie der Zug (Studio · Referenz), keine zweite Seite
            if (b.neben) {
                const studioZeile = `STUDIO ${z.name} · ${o.werk ? `${o.werk.kind} ${o.werk.preset} Same ${o.werk.seed}` : "ohne Werk"} · ${studioPoseZeile(o.pose)} · Baum ${o.baum}${o.schmutzig.length ? " + " + o.schmutzig.join(", ") : ""}`; // prettier-ignore
                const reihen = [{ name: z.name, zellen: [{ titel: "STUDIO", b64: png.toString("base64") }, { titel: `REFERENZ ${path.basename(b.neben)}`, b64: fs.readFileSync(b.neben).toString("base64"), art: studioBildArt(b.neben) }] }]; // prettier-ignore
                bild = Buffer.from((await ruf(STUDIO_BOGEN, { reihen, zeilen: [{ text: studioZeile, rot: false }], hoehe: 720 })).bild, "base64");
            }
            ordnerFuer(b.datei);
            fs.writeFileSync(b.datei, bild);
            jsonAb(b.datei.replace(/\.png$/i, "") + ".abnahme.json", { bild: b.datei, neben: b.neben || null, wann: new Date().toISOString(), luma: h, ...o });
            o.bild = b.datei;
        }
        return o;
    };
    const tuer = http.createServer((req, res) => {
        let d = "";
        req.on("data", (c) => (d += c));
        req.on("end", () => {
            const antwort = (o) => (res.writeHead(200, { "Content-Type": "application/json" }), res.end(JSON.stringify(o)));
            // `/akt` trägt kein Feld `halter` und kein `reihe` (werkbankRuf liest beide als Akte, die an der Tür warten)
            if (req.url === "/akt") return antwort({ studio: z.name, zug: fertigNr, alterS: letzter ? Math.round((Date.now() - Date.parse(letzter.wann)) / 1000) : null, fehler: letzter ? letzter.fehler.length : 0, ersterFehler: letzter && letzter.fehler[0] ? letzter.fehler[0] : null, baum: path.basename(root), pid: process.pid, code: STUDIO_CODE, meister, hatReihe: !!(reihe && reihe.name === z.name) }); // prettier-ignore
            wecke();
            let b = {};
            try {
                b = JSON.parse(d || "{}");
            } catch {}
            if (req.url === "/sieh") return void sieh(b.seit, b.ohneWelt).then(antwort, (e) => antwort({ fehler: fehlerText(e).split("\n")[0] }));
            if (req.url === "/welt") return void weltHand().then(antwort, (e) => antwort({ fehler: fehlerText(e).split("\n")[0] }));
            inKette(() => tat(b)).then(antwort, (e) => antwort({ fehler: fehlerText(e).split("\n")[0] }));
            if (b.verb === "ende") kette.then(() => setTimeout(() => void schluss("ende"), 50));
        });
    });
    await new Promise((ja, nein) => tuer.once("error", nein).listen(STUDIO_TUER, "127.0.0.1", ja));
    process.on("SIGINT", () => void schluss("SIGINT"));
    process.on("SIGTERM", () => void schluss("SIGTERM"));
    wecke();
    tick();
    sag(`Tür :${STUDIO_TUER} offen, Seiten :${seiten.address().port}, Reiter ${ID} in der Werkstatt der Welt ${ursprung} (Hauptwerkbank :${meister}), Baum unter ${PRAEFIX}, Halter ${process.pid}`); // prettier-ignore
}
// DIE ZEILEN EINES ZUGS (rein, `sieh` · `reihe` · `tausch`): Kopf · LAST · MASS · FEHLER · BILD
function studioZugZeilen(o) {
    if (!o) return ["STUDIO: noch kein Zug — erst `studio <name> reihe …`"];
    return [
        `STUDIO ${o.studio} · Zug ${o.nr} (${o.grund}${o.vorherZug ? `, Vorher = Zug ${o.vorherZug}` : ""}) · Speichern → Bild ${o.speichernBisBildS} s${o.schritte ? ` (${Object.entries(o.schritte).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)}`).join(" · ")})` : ""}${o.getauscht && o.getauscht.length ? " · getauscht " + o.getauscht.join(", ") : ""} · Baum ${o.baum}${o.schmutzig && o.schmutzig.length ? " + " + o.schmutzig.join(", ") : ""}`, // prettier-ignore
        ...(o.lastZeile ? ["  " + o.lastZeile] : []),
        ...(o.massZeile ? ["  " + o.massZeile] : []),
        ...(o.fehler && o.fehler.length ? [`  FEHLER ${o.fehler.slice(0, 3).join(" | ")}`] : []),
        `  BILD ${o.bild || "KEINS (der Bogen brach)"}`,
        ...(o.welt ? o.welt.zeilen.map((z) => "  " + z.text) : []),
    ];
}
// DER KOPF EINES KERNS (`kopf <kern>`, Schöpfer 5.12.: versteckte Prüfschleifen benennen und abbauen): ein Kopf an einem Kern mit
// Goldens brauchte drei Griffe von Hand (Vertrag rot → MINT_FORCE → Umschlag rot → MINT_NUR_DATEN → beide noch einmal, ≈ 2 min am
// vehicle-core). Ein Rot, das immer nur neu geprägt wird, ist ein Ritual: der Griff prägt beides in EINEM Lauf und nennt, WELCHE
// Fälle gegen HEAD anders sind — der Macher liest, ob genau die Fälle seines Kopfs darin stehen. Für jeden Kern: trägt er einen
// eigenen Vertrag mit Goldens (`scripts/diag-<kern>-contract.cjs`), prägt der ihn; der Umschlag (Rezepte · Welt-Parameter ·
// Render-Konfig aller Kerne) folgt immer
function kopfAnders(alt, neu) {
    if (alt === neu) return null;
    let A, N;
    try {
        A = alt ? JSON.parse(alt) : {};
        N = JSON.parse(neu);
    } catch {
        return { von: null, namen: [] };
    }
    const feld = (j) => (j && j.cases && typeof j.cases === "object" ? j.cases : j && j.files && typeof j.files === "object" ? j.files : j || {});
    const a = feld(A), n = feld(N); // prettier-ignore
    return { von: Object.keys(n).length, namen: [...new Set([...Object.keys(a), ...Object.keys(n)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(n[k])) };
}
function kopfBefehl(a) {
    const kern = String(a[0] || "").replace(/-core(\.js)?$/, "");
    const kerne = fs.readdirSync(root).filter((d) => /-core\.js$/.test(d)).map((d) => d.replace(/-core\.js$/, "")); // prettier-ignore
    if (!kerne.includes(kern)) throw new Error(`kopf: „${a[0] || ""}“ ist kein Kern dieses Baums — ${kerne.join(" · ")}`);
    const t0 = Date.now();
    const lauf = (datei, env) => {
        const t = Date.now();
        const r = require("child_process").spawnSync(process.execPath, [path.join("scripts", datei)], { cwd: root, env: { ...process.env, ...env }, encoding: "utf8", maxBuffer: 1 << 26, windowsHide: true }); // prettier-ignore
        return { datei, exit: r.status, s: ((Date.now() - t) / 1000).toFixed(1), ende: ((r.stdout || "") + (r.stderr || "")).trim().split("\n").slice(-4) };
    };
    const vertrag = `diag-${kern}-contract.cjs`;
    const eigen = fs.existsSync(path.join(root, "scripts", vertrag)) && /MINT_FORCE|goldenWand/.test(ausDatei(path.join(root, "scripts", vertrag)));
    const laeufe = [];
    if (eigen) laeufe.push(lauf(vertrag, { MINT_FORCE: "1" }));
    laeufe.push(lauf("mint-asset-goldens.cjs", { MINT_NUR_DATEN: "1" }));
    const anders = gitText("status", "--porcelain", "--untracked-files=all", "--", "spec")
        .split("\n")
        .map((z) => z.trim().replace(/^\S+\s+/, ""))
        .filter((d) => /golden\/.*\.json$/.test(d))
        .map((d) => ({ d, x: kopfAnders(gitRuf("show", `HEAD:${d}`).stdout || "", ausDatei(path.join(root, d))) }))
        .filter((e) => e.x);
    const teile = anders.map(({ d, x }) => {
        const n = x.namen;
        return `${path.basename(d)} ${n.length}${x.von != null ? " von " + x.von : ""} (${n.slice(0, 8).join(", ")}${n.length > 8 ? ", … +" + (n.length - 8) : ""})`;
    });
    const rot = laeufe.filter((l) => l.exit !== 0);
    console.log(`KOPF ${kern} · ${teile.length ? "anders gegen HEAD: " + teile.join(" · ") : "kein Fall anders gegen HEAD — der Kopf ändert keinen Vertrag"} · ${laeufe.map((l) => `${l.datei.replace(/\.cjs$/, "")} ${l.exit === 0 ? "GRÜN" : "ROT"} ${l.s} s`).join(" · ")}${eigen ? "" : " · kein eigener Vertrag mit Goldens, nur der Umschlag"} · ${((Date.now() - t0) / 1000).toFixed(1)} s`); // prettier-ignore
    for (const l of rot) console.log(`  ROT ${l.datei} (Exit ${l.exit}):\n    ${l.ende.join("\n    ")}`);
    process.exitCode = rot.length ? 1 : 0;
}
// DER RUFER (`studio <name> [verb] …`): weckt den Halter, wenn die Tür nicht antwortet, und spricht EINEN Akt; `studio` ohne Namen nennt
// je Slave des Geräts eine Zeile
async function studioBefehl(a) {
    const [name, verb = "oeffne"] = a;
    const lebtAn = (t) => werkbankRuf(t, "/akt").then((x) => x, () => null);
    if (!name) {
        const z = [];
        for (let t = 4470; t <= 4479; t++) {
            const s = await lebtAn(t);
            if (s) z.push(`STUDIO :${t} ${s.studio || "-"} · Baum ${s.baum || "?"} · Zug ${s.zug}${s.alterS != null ? ` vor ${s.alterS} s` : ""}${s.fehler ? ` · ${s.fehler} FEHLER: ${s.ersterFehler}` : ""} · Halter ${s.pid} · Slave der Werkbank :${s.meister}`); // prettier-ignore
        }
        // DIESELBE Liste aus der Seite (die Leiste der Werkstatt): jeder Reiter, auch der des Spielers — neben der Reihe der Tür (`/lesen`)
        let meister = null;
        try {
            meister = studioMeister();
        } catch {}
        const l = meister ? await werkbankRuf(meister, "/lesen", { code: "return typeof r._werkstattListe === 'function' ? r._werkstattListe() : null" }).catch((e) => ({ fehler: e.message })) : null; // prettier-ignore
        if (l && Array.isArray(l.ergebnis)) for (const x of l.ergebnis) z.push(`REITER :${meister} ${x.name} · ${x.baum ? (x.macher ? x.macher + " · " : "") + x.baum : "Welt"} · Zug ${x.zug ?? "-"} · ${x.urteil || "ohne Urteil"}${x.sek != null ? " " + x.sek + " s" : ""}${x.vorn ? " · VORN" : ""}${x.lebt ? "" : " · ruht (Rahmen frei)"}`); // prettier-ignore
        else if (meister) z.push(`REITER :${meister} — die Liste der Werkstatt kam nicht (${(l && (l.fehler || JSON.stringify(l.ergebnis))) || "?"})`);
        return console.log(z.length ? z.join("\n") : "STUDIO: kein Slave an den Türen 4470–4479");
    }
    const ruf = (b) => werkbankRuf(STUDIO_TUER, "/studio", b);
    const lebt = () => lebtAn(STUDIO_TUER);
    if (verb === "ende") {
        const s = await lebt();
        if (!s) return console.log(`STUDIO: an der Tür :${STUDIO_TUER} hält kein Halter — nichts offen`);
        await ruf({ verb: "ende" });
        return console.log(`STUDIO ${s.studio || "-"} geschlossen (Halter ${s.pid} endet, sein Reiter in der Werkstatt der Welt schließt; die Welt bleibt)`);
    }
    if (!["oeffne", "reihe", "sieh", "eval", "lesen", "bild", "tausch", "welt"].includes(verb)) throw new Error(`studio: das Verb „${verb}“ kennt der Griff nicht — oeffne · reihe · sieh · welt · eval · lesen · bild · tausch · ende`); // prettier-ignore
    studioSeite(name);
    const t0 = Date.now();
    // `sieh [--ohne-welt]`: der Zug und das Urteil der Welt · `welt`: der Impuls von Hand (auch ein Kern des Bodens, nie ein kaltes Buch)
    if (verb === "sieh" || verb === "welt") {
        if (!(await lebt())) throw new Error(`studio ${name} ${verb}: an der Tür :${STUDIO_TUER} hält kein Halter — erst \`studio ${name} reihe …\``);
        const o = verb === "welt" ? await werkbankRuf(STUDIO_TUER, "/welt", {}) : await werkbankRuf(STUDIO_TUER, "/sieh", { ...(opt("--seit") != null ? { seit: Number(opt("--seit")) } : {}), ohneWelt: hat("ohne-welt") }); // prettier-ignore
        if (o.fehler && typeof o.fehler === "string") throw new Error(`studio ${name} ${verb}: ${o.fehler}`);
        console.log(studioZugZeilen(o.zug).join("\n") + (o.offen ? `\n  NOCH OFFEN nach ${Math.round(o.gewartetMs / 1000)} s: ein Zug fährt oder eine Änderung steht an — erneut \`sieh\`` : "") + (o.weltOffen ? "\n  DIE WELT URTEILT NOCH — erneut `sieh`" : "")); // prettier-ignore
        if (!o.zug || (o.zug.fehler && o.zug.fehler.length) || o.offen || (o.zug.welt && o.zug.welt.rot)) process.exitCode = 1;
        return;
    }
    const vorher = await lebt();
    if (vorher && vorher.code !== studioCode()) {
        console.log(`STUDIO: der Halter ${vorher.pid} fährt einen älteren Code als der Baum (${vorher.code || "ohne Stand"} ↔ ${studioCode()}) — er schließt, ein neuer wacht`); // prettier-ignore
        await ruf({ verb: "ende" }).catch(() => {});
        for (let i = 0; i < 40 && (await lebt()); i++) await sleep(250);
    }
    if (!(await lebt())) {
        // der Slave braucht die Hauptwerkbank: steht sie nicht, EIN Satz mit der Start-Zeile — kein eigener Browser, kein Rückfall
        const meister = studioMeister();
        const s = await werkbankRuf(meister, "/status").catch(() => null);
        if (!s || !s.boot || !s.boot.profil) throw new Error(`studio: an der Tür :${meister} steht keine Hauptwerkbank — das Studio öffnet nur als Fenster in ihrem Browser; sie steht mit \`node scripts/werkbank.cjs start --echt --port ${meister}\``); // prettier-ignore
        const log = ablage(`studio-${STUDIO_TUER}.log`);
        ordnerFuer(log);
        const fd = fs.openSync(log, "a");
        // der Halter trägt den Namen des Rufers (`werkbankAutor`): sein Impuls steht an der Tür des Meisters als dessen Akt, nie „unbenannt“
        const kind = require("child_process").spawn(process.execPath, [__filename, "studio", "--halter", "--tuer", String(STUDIO_TUER), "--meister", String(meister)], { cwd: root, detached: true, stdio: ["ignore", fd, fd], windowsHide: true, env: { ...process.env, WERKBANK_AUTOR: opt("--autor", process.env.WERKBANK_AUTOR || "studio") } }); // prettier-ignore
        kind.unref();
        let tot = null;
        kind.once("exit", (c) => (tot = c));
        while (!(await lebt())) {
            if (tot !== null || Date.now() - t0 > 90000) throw new Error(`studio: der Halter stand nicht an der Tür :${STUDIO_TUER} (${tot !== null ? "endete mit " + tot : "90 s"}) — ${log}`); // prettier-ignore
            await sleep(250);
        }
    }
    // nur genannte Parameter reisen (`--query`, `--wort a,b`, `--werk '{"kind","preset","seed","ov"}'`); `--werk null` nimmt das Werk zurück
    const b = { name, verb };
    if (opt("--query") != null) b.query = String(opt("--query"));
    if (opt("--wort") != null) b.worte = String(opt("--wort")).split(",").filter(Boolean);
    if (opt("--werk") != null) b.werk = JSON.parse(opt("--werk"));
    if (verb === "eval" || verb === "lesen") b.code = a[2] || "";
    const fov = () => {
        if (opt("--fov") == null) return undefined;
        const f = Number(opt("--fov"));
        if (!(f > 1 && f < 170)) throw new Error(`studio: --fov in Grad (1–170) — „${opt("--fov")}“`);
        return f;
    };
    const bildDatei = (d) => {
        const p = path.resolve(d);
        if (!studioBildArt(p)) throw new Error(`studio: ${d} ist kein Bild (png, jpg, webp)`);
        if (!fs.existsSync(p)) throw new Error(`studio: die Referenz ${p} fehlt`);
        return p;
    };
    if (verb === "reihe") {
        // DIE REIHE steht einmal: --nach (nach JEDEM Laden in der Seite) · --sichten · --fov · --neben (eine Referenz je Sicht oder eine
        // für alle) · --mass (Kennwerte { name: zahl | { wert, band } })
        if (opt("--nach") != null) b.nach = String(opt("--nach"));
        if (opt("--mass") != null) b.mass = String(opt("--mass"));
        // DER IMPULS ZUM MEISTER (`studioWeltAkt`): nach jedem Zug der innere Akt in der Hauptwerkbank — die Form steht vor der Tür
        if (opt("--welt") != null) studioWeltAkt((b.welt = String(opt("--welt"))), "x.png");
        b.sichten = studioSichten(opt("--sichten", ""));
        b.fov = fov();
        b.neben = opt("--neben") ? String(opt("--neben")).split(",").map(bildDatei) : [];
    }
    if (verb === "bild") {
        b.datei = zeitAblage(opt("--datei", ""), `studio-${name}`, "png");
        if (opt("--neben")) b.neben = bildDatei(opt("--neben"));
        // DIE POSE (`--kamera x,y,z --ziel x,y,z [--fov f]`, beide oder keins) und die SICHT der Seite (`--sicht <Knopf>`)
        if (opt("--sicht") != null) b.sicht = String(opt("--sicht"));
        if ((opt("--kamera") != null) !== (opt("--ziel") != null)) throw new Error("studio bild: --kamera und --ziel nur zusammen (Ort und Blickpunkt in Metern)");
        if (opt("--kamera") != null) Object.assign(b, { kamera: studioDrei(opt("--kamera"), "--kamera"), ziel: studioDrei(opt("--ziel"), "--ziel") });
        b.fov = fov();
    }
    const o = await ruf(b);
    if (verb === "reihe" || verb === "tausch") {
        if (o.fehler && typeof o.fehler === "string") throw new Error(`studio ${name} ${verb}: ${o.fehler}`);
        console.log(studioZugZeilen(o.zug).join("\n") + `\n  (${Date.now() - t0} ms) — ab jetzt: Edit → \`studio ${name} sieh\` → Bild lesen`);
        if (o.zug && o.zug.fehler.length) process.exitCode = 1;
        return;
    }
    const werkZeile = o.werk && !o.werk.fehler ? `${o.werk.kind} ${o.werk.preset} Same ${o.werk.seed}` : "ohne Werk";
    const massZeile = o.mass && o.mass.buehne ? ` · Maß Bühne ${o.mass.buehne.join("×")} m ↔ Welt ${o.mass.welt.join("×")} m ${o.urteil && o.urteil.length ? "ROT" : "GRÜN"}` : "";
    const saat = o.gereicht && !o.reise ? ` · SAAT NICHT GELESEN: die Brücke des Studios trägt kein reise() — das gereichte Werk (Same ${o.gereicht.seed}) fällt still` : ""; // prettier-ignore
    const kopf = `STUDIO ${name} ${verb}${o.zug ? ` · Zug ${o.zug.nr} (${o.zug.grund}) in ${o.zug.zugMs} ms${o.zug.getauscht.length ? " (Tausch: " + o.zug.getauscht.join(", ") + ")" : ""}` : ` · Seite steht seit ${o.seitLadenS} s`} · ${werkZeile}${massZeile}${o.pose && o.pose.ort ? ` · ${studioPoseZeile(o.pose)}` : ""} · ${Date.now() - t0} ms${saat}`; // prettier-ignore
    console.log(kopf);
    if (o.zug && o.zug.lastZeile) console.log("  " + o.zug.lastZeile);
    if (o.bild) console.log(`  BILD ${o.bild}${o.schwarz ? " — ROT: " + o.schwarz : ""}${o.unruhig ? " — UNRUHIG: " + o.unruhig : ` · steht nach ${o.gleichNach} Bildern`} · Abnahme ${o.bild.replace(/\.png$/i, "")}.abnahme.json`); // prettier-ignore
    if (o.sichten && o.sichten.length) console.log(`  SICHTEN der Seite (--sicht): ${o.sichten.join(" · ")}`);
    if ("ergebnis" in o) console.log(JSON.stringify(o.ergebnis, null, 1));
    if (o.fehler && o.fehler.length) console.log(`  FEHLER der Seite: ${[].concat(o.fehler).join(" | ")}`);
    if (o.urteil && o.urteil.length) console.log(`  MASS ROT: ${o.urteil.join(" | ")}`);
    if (typeof o.fehler === "string" || o.schwarz) process.exitCode = 1;
}
function studioSelbsttest() {
    const f = [];
    const nein = (n) => {
        try {
            studioSeite(n);
            f.push(`studioSeite nahm „${n}“`);
        } catch {}
    };
    ["../garage", "garage/../../x", "", "kein-studio-xyz"].forEach(nein);
    if (studioSeite("garage") !== "worlds/garage/index.html") f.push("studioSeite garage");
    const g = new Map([[path.join(root, "a.js"), 10], [path.join(root, "b.js"), 10], [path.join(root, "weg.js"), 10], [path.join(root, "fehlt.js"), null], [path.join(root, "neu.js"), null]]); // prettier-ignore
    const platte = { "a.js": 10, "b.js": 11, "neu.js": 12 };
    const stand = (d) => {
        if (!(path.basename(d) in platte)) throw new Error("ENOENT");
        return platte[path.basename(d)];
    };
    const ist = studioGeaendert(g, stand).join();
    if (ist !== "b.js,weg.js,neu.js") f.push(`studioGeaendert: ${ist}, Soll b.js,weg.js,neu.js (die geänderte, die verschwundene, die entstandene — nie die gleiche, nie die weiter fehlende)`); // prettier-ignore
    if (studioGeaendert(g, stand, true, () => 7)[0] !== "b.js@11#7") f.push("studioGeaendert mitStand trägt Stand und Größe nicht");
    // die halb geschriebene Datei: gleicher Stand, andere Größe — die Ruhe beginnt neu, kein Zug
    let h = studioTakt({ abdruck: "", seit: null }, "a@1#0", 1000);
    h = studioTakt(h, "a@1#4096", 1200);
    if (h.zug || h.seit !== 1200) f.push("studioTakt fuhr über eine Datei, deren Größe in der Ruhe wuchs");
    // die Lücke: eine fehlende oder leere Datei fährt erst nach STUDIO_LUECKE_MS
    for (const l of ["a@weg#weg", "b@3#1|a@5#0"]) {
        const x = studioTakt({ abdruck: "", seit: null }, l, 1000);
        if (studioTakt(x, l, 1300).zug) f.push(`studioTakt fuhr in der Lücke ${l} nach 300 ms`);
        if (!studioTakt(x, l, 1000 + STUDIO_LUECKE_MS).zug) f.push(`studioTakt fuhr nach der Lücke ${l} nicht`);
    }
    if (!studioTakt(studioTakt({ abdruck: "", seit: null }, "a@5#10", 1000), "a@5#10", 1200).zug) f.push("studioTakt: eine volle Datei wartet auf die Lücke");
    // der Impuls: welche Bücher gehen, welche nur auf Zuruf, welche nie
    // ein Kern des Bodens geht wie jeder Kern: ob er am Ort ankäme, urteilt die Probe über die Änderung (`kernUrteil`), nie die Zeile
    const K = { manifest: [{ id: "koerper", scripts: ["koerper-core.js"] }, { id: "gelaende", scripts: ["gelaende-core.js"] }], wurzel: ["welt-licht.js"], kalt: ["stamm/dirigent-kern.js"], seite: ["worlds/huelle/huelle.js", "welt.css"], teil: seitenTeile("HEAD", fs.readFileSync(path.join(root, TAUSCH_NAHT), "utf8")) }; // prettier-ignore
    const p = studioWeltPlan(["koerper-core.js", "stamm/bauen.js", "welt-licht.js", "gelaende-core.js", "stamm/dirigent-kern.js", "worlds/huelle/huelle.js", "klang-motor.worklet.js", "welt.css", "worlds/portale/index.html", "worlds/portale/x.js", "scripts/x.cjs"], K); // prettier-ignore
    if (p.geht.join() !== "koerper-core.js,stamm/bauen.js,welt-licht.js,gelaende-core.js,worlds/huelle/huelle.js,klang-motor.worklet.js") f.push(`studioWeltPlan geht: ${p.geht.join()}`); // prettier-ignore
    if (p.zuruf.map((x) => `${x.d}:${x.kalt}`).join() !== "stamm/dirigent-kern.js:true,welt.css:true") f.push(`studioWeltPlan zuruf: ${JSON.stringify(p.zuruf)}`); // prettier-ignore
    if (p.ohne.join() !== "worlds/portale/index.html,worlds/portale/x.js,scripts/x.cjs") f.push(`studioWeltPlan ohne: ${p.ohne.join()}`);
    if (studioWeltAkt("stimme") !== null || studioWeltAkt("eval return r._weltOffen()").last.code !== "return r._weltOffen()") f.push("studioWeltAkt stimme/eval");
    if (studioWeltAkt("bild 1 2 3 4 5 6", "w.png").last.lz !== 6 || studioWeltAkt("bild 1 2 3 4 5 6", "w.png").last.datei !== "w.png") f.push("studioWeltAkt bild");
    for (const w of ["bild 1 2 3", "eval", "schau", ""]) {
        try {
            studioWeltAkt(w, "w.png");
            f.push(`studioWeltAkt nahm „${w}“`);
        } catch {}
    }
    // die Zeilen der Welt: eine NEUE Bruch-Zeile ist ROT, eine stehende nicht; ein Kipp → ROT ist rot
    const W = studioWeltZeilen({ kopf: "abc", tausch: ["koerper 120"], zurueck: ["koerper"], probeMs: 900, vorher: { ms: 12, bruch: ["alt"], t: 5, sprossen: [["a#1", ""]] }, nachher: { ms: 13, bruch: ["alt", "neu"], bruchSeit: [1, 9], t: 9, sprossen: [["a#1", "dc"]] }, innen: { ergebnis: { chunks: 0 } } }, "eval", 4496); // prettier-ignore
    if (!W.rot || !W.zeilen.some((z) => z.rot && /Bruch-Buch: neu/.test(z.text)) || W.zeilen.some((z) => /Bruch-Buch: alt/.test(z.text)) || !W.zeilen.some((z) => z.rot && /SPROSSE a#1: GRÜN → ROT/.test(z.text))) f.push(`studioWeltZeilen: ${JSON.stringify(W.zeilen)}`); // prettier-ignore
    if (studioWeltZeilen({ kopf: "abc", probeMs: 1, vorher: { ms: 1, bruch: [] }, nachher: { ms: 1, bruch: [] }, innen: { ergebnis: 1 } }, "eval", 4496).rot) f.push("studioWeltZeilen: eine stille Welt ROT"); // prettier-ignore
    if (!/Werk der Reihe unbekannt/.test(studioLastZeile({ werk: null, unbekannt: "Werk der Reihe unbekannt — x" }))) f.push("studioLastZeile nennt das unbekannte Werk nicht");
    // der Takt: eine Änderung fährt erst nach der Ruhe EINEN Zug; ändert sie sich in der Ruhe, beginnt die Ruhe neu; nichts geändert = nichts
    let t = studioTakt({ abdruck: "", seit: null }, "a@1", 1000);
    if (t.zug) f.push("studioTakt fuhr ohne Ruhe");
    t = studioTakt(t, "a@1|b@2", 1100);
    if (t.zug || t.seit !== 1100) f.push("studioTakt: eine zweite Datei in der Ruhe beginnt die Ruhe nicht neu");
    if (!studioTakt(t, "a@1|b@2", 1250).zug) f.push("studioTakt fuhr nach 150 ms Ruhe nicht");
    if (studioTakt(t, "", 5000).zug) f.push("studioTakt fuhr ohne Änderung");
    // die Sichten und das Maß
    const s = studioSichten("frontal=0,1.10,0.55>0,1.10,0;profil=0.55,1.1,0.02>0,1.1,0.02");
    if (s.length !== 2 || s[1].name !== "profil" || s[0].ort.join() !== "0,1.1,0.55") f.push(`studioSichten: ${JSON.stringify(s)}`);
    try {
        studioSichten("frontal=0,1,0");
        f.push("studioSichten nahm eine Sicht ohne Ziel");
    } catch {}
    const mz = studioMassZeile({ nase: { wert: 52, band: [45, 50] }, kinn: 3 }, { nase: { wert: 50 }, kinn: 3 });
    if (!mz.rot || !/nase 52 \(\+2\) \[45…50\] ROT/.test(mz.zeile) || /kinn 3 \(/.test(mz.zeile)) f.push(`studioMassZeile: ${mz.zeile}`);
    if (studioMassZeile({ nase: { wert: 47, band: [45, 50] } }).rot) f.push("studioMassZeile: im Band ROT");
    // pose und Zeile
    if (studioDrei("0,-0.6,5.5", "x").join() !== "0,-0.6,5.5") f.push("studioDrei las 0,-0.6,5.5 nicht");
    for (const w of ["1,2", "1,2,x", "", "1,2,3,4"]) {
        try {
            studioDrei(w, "--kamera");
            f.push(`studioDrei nahm „${w}“`);
        } catch {}
    }
    const pz = studioPoseZeile({ ort: [0, 0.7, 6], ziel: [0, 0.6, 0], fov: 34, gesetzt: true });
    if (pz !== "Pose gesetzt 0,0.7,6 → Ziel 0,0.6,0 fov 34") f.push(`studioPoseZeile gesetzt: ${pz}`);
    if (!/Blick .* Sicht Seite$/.test(studioPoseZeile({ ort: [1, 2, 3], blick: [0, 0, -1], fov: 34, sicht: "Seite" }))) f.push("studioPoseZeile nennt Blick und Sicht nicht");
    if (studioPoseZeile(null) !== "Pose unbekannt") f.push("studioPoseZeile ohne Pose");
    // der Bogen und der Haken lassen sich lesen (sie laufen in der Seite)
    try {
        new Function(`return (${STUDIO_BOGEN})`)();
        new Function(`return (${STUDIO_INSTALL})`)();
    } catch (e) {
        f.push(`der Code der Seite lässt sich nicht lesen: ${e.message}`);
    }
    return f;
}

// ═══ DAS HAUPTBUCH DER WERKSTATT (werk 6, 5.12.; Schöpfer: „siehst du auf jedem gerät, über die p2p verbindung, in der werkstatt,
// welche bücher ausgecheckt? … die mastersitzung (welche worker in dieser arbeiten) und die slavesitzungen und ihre worker?“) ═══
// Die TATSACHE statt der Erklärung im Plan-Blatt des Koordinators: welche Bücher ein Macher offen hält, steht in seinem Baum — die Dateien, die er gegen
// die Linie änderte (`git diff --name-only <Basis>`, Basis = merge-base HEAD origin/welt, dazu die unverfolgten), abgebildet auf
// Bücher (`buchVon`: der Kern des Manifests wie im Tausch, das Studio `worlds/<name>`, sonst die Datei). EIN Wächter je Gerät
// (`buch --wache`, abgelöst vom Rufer wie der Halter des Studios) liest die Bäume, die in der letzten Stunde arbeiteten, und sendet
// den Stand des Geräts als `werk-stand` in den Raum der Werkstatt (stamm/netz-p2p.js `_p2pMsgWerkStand`, dort steht der Vertrag
// `state.werkstatt.buch`): bei jeder Änderung (Datei-Ereignis im Baum, WERK.ruheMs Ruhe), beim Beitritt eines Teilnehmers und als
// Erneuerung alle WERK.erneuernMs; die Liste der Bäume gleicht er alle WERK.abgleichMs ab (nur `stat`). `buch` liest das Hauptbuch
// der lebenden Welt (`/lesen`, ohne die Tür) als Tabelle. Die Rolle: `meister` ist das Gerät, an dem der Signal-Dienst des Raums steht
// Bänder: eine Stunde ohne Tausch ist Rückfall (CLAUDE.md, der Betrieb) → ein Baum ohne Regung seit WERK.arbeitMs ist kein Arbeiter;
// Yjs awareness (y-protocols): Erneuerung nach outdatedTimeout/2 = 15 s
const WERK = Object.freeze({ raum: "werkstatt", pv: 1, arbeitMs: 3600e3, erneuernMs: 15e3, ruheMs: 300, abgleichMs: 60e3, groesse: 60000, vorschauB: 36864, eigenMs: 6 * 3600e3, stillMs: HERZ_MS, landeMs: 5 * 60000, schwarz: { luma: 40, anteil: 0.92 } }); // prettier-ignore
// DIE SEITE IM RAUM, gelesen im Abgleich des Wächters (ein JS-Ausdruck im Lese-Akt `werk-welt`, `r` ist die Welt): ihr Sockel
// (`_werkRaum`, stamm/netz-p2p.js `_werkRaumAuf`), ihr Wunsch im Profil (localStorage `anazh.werkstatt.raum`) und ihr Buch
const RAUM_SEITE = `(() => { const R = r._werkRaum, B = r.state.werkstatt && r.state.werkstatt.buch; let wunsch = null; try { wunsch = localStorage.getItem("anazh.werkstatt.raum"); } catch {} return { traegt: typeof r._werkRaumAuf === "function", sockel: !!R && !R.zu, peerId: R ? R.peerId : null, url: R ? R.url : null, offen: !!(B && B.raum && B.raum.offen), fehler: (B && B.raum && B.raum.fehler) || null, wunsch, buch: !!B }; })()`; // prettier-ignore
// DAS URTEIL ÜBER DEN RAUM DER SEITE (rein; fluss 24): null = sie hält ihn (oder es ist nichts zu urteilen); `{ neu: true, text }` =
// sie hält ihn NICHT und der Wächter tritt für sie bei; `{ neu: false, text }` = ihr Sockel ringt selbst (er heilt mit seiner Formel).
// `imRaum` sind die Teilnehmer, die der Dienst DIESEM Wächter nannte (null, solange er selbst nicht im Raum steht) — steht ihr
// Teilnehmer darin, hält sie den Raum am selben Dienst, gleich unter welcher Adresse sie ihn ruft
function raumUrteil(seite, imRaum, { tuer, broker } = {}) {
    if (!seite || typeof seite !== "object" || seite.traegt === false) return null; // keine Welt, oder eine Welt ohne Raum-Griff
    const wer = `die Seite der Tür :${tuer}`;
    if (seite.sockel && seite.peerId && imRaum && imRaum.has(seite.peerId)) return null;
    if (!seite.sockel) return { neu: true, text: `${wer} hielt keinen Raum (${seite.wunsch ? `Wunsch ${seite.wunsch} ohne Sockel` : "kein Wunsch im Profil"})` }; // prettier-ignore
    if (seite.offen && imRaum) return { neu: true, text: `${wer} hielt den Sockel ${seite.url}, doch der Dienst an ${broker} kennt ihren Teilnehmer ${seite.peerId} nicht` }; // prettier-ignore
    if (!seite.offen && seite.fehler) return { neu: false, text: `${wer}: Sockel zu (${seite.fehler}) — er tritt mit seiner Formel neu bei` }; // prettier-ignore
    return null; // offen ohne eigenen Raum-Blick, oder der Sockel öffnet gerade
}
function raumUrteilSelbsttest() {
    const f = [];
    const im = new Set(["w-a"]);
    const halt = { traegt: true, sockel: true, peerId: "w-a", url: "ws://x:4313", offen: true, fehler: null, wunsch: "ws://x:4313", buch: true }; // prettier-ignore
    const fall = (name, soll, ist) => (soll === (ist ? (ist.neu ? "neu" : "ringt") : "haelt") ? 0 : f.push(`${name}: ${ist ? JSON.stringify(ist) : "null"} statt ${soll}`)); // prettier-ignore
    fall("hält", "haelt", raumUrteil(halt, im, { tuer: 1 }));
    fall("Profil gelöscht, Sockel zu (der Fund der GTX)", "neu", raumUrteil({ ...halt, sockel: false, peerId: null, offen: false, wunsch: null }, im, { tuer: 1 })); // prettier-ignore
    fall("Wunsch ohne Sockel", "neu", raumUrteil({ ...halt, sockel: false }, im, { tuer: 1 }));
    fall("offen, dem Dienst unbekannt", "neu", raumUrteil({ ...halt, peerId: "w-b" }, im, { tuer: 1, broker: "ws://x:4313" }));
    fall("Sockel ringt", "ringt", raumUrteil({ ...halt, offen: false, fehler: "der Signal-Dienst antwortet nicht" }, new Set(), { tuer: 1 })); // prettier-ignore
    fall("Wächter selbst ohne Raum", "haelt", raumUrteil({ ...halt, peerId: "w-b" }, null, { tuer: 1 }));
    fall("keine Welt", "haelt", raumUrteil(null, im, { tuer: 1 }));
    const t = raumUrteil({ ...halt, sockel: false, wunsch: null }, im, { tuer: 4496 });
    if (!t || !/:4496/.test(t.text) || !/kein Wunsch/.test(t.text)) f.push(`die Wunde nennt Tür und Grund nicht: ${t && t.text}`);
    // DAS ENDE EINES MACHERS (`werkBaumEnde` · `werkArbeiterEnde`)
    const K = "abcdef0123456789abcdef0123456789abcdef01";
    const soll = (name, ist, wahr) => (!!ist === wahr ? 0 : f.push(`${name}: ${JSON.stringify(ist)}`));
    soll("gelandet, sauber, eigene Tat → beendet", werkBaumEnde({ offen: 0, zuletztEigen: true, kopf: K, basis: K, um: 1 }), true);
    soll("frischer Checkout auf der Linie (keine Tat) → nie beendet", werkBaumEnde({ offen: 0, zuletztEigen: false, kopf: K, basis: K }), false); // prettier-ignore
    soll("ein offenes Buch → nicht beendet", werkBaumEnde({ offen: 1, zuletztEigen: true, kopf: K, basis: K }), false);
    soll("Kopf neben der Linie (nicht gelandet) → nicht beendet", werkBaumEnde({ offen: 0, zuletztEigen: true, kopf: K, basis: "0".repeat(40) }), false); // prettier-ignore
    const j = 1e12;
    const e = { kopf: "abcdef0123", um: j - 60e3 };
    soll("lebt (eben ein Laut)", werkArbeiterEnde(j - 5e3, null, j), false);
    soll("still über HERZ_MS (das OMEN: 13 min, offenes Buch)", werkArbeiterEnde(j - 13 * 60e3, null, j), true);
    soll("9 min still lebt noch", werkArbeiterEnde(j - 9 * 60e3, null, j), false);
    const b = werkArbeiterEnde(j - 30e3, e, j);
    if (!b || b.grund !== "beendet" || b.kopf !== "abcdef0123") f.push(`gelandet nennt „beendet · Kopf“ nicht: ${JSON.stringify(b)}`);
    soll("nach der Landung ein späterer Laut → arbeitet weiter", werkArbeiterEnde(e.um + WERK.landeMs + 60e3, e, j), false);
    return f;
}
// die eigenen Taten im Ref-Log eines Baums: ein Commit (auch amend) und jeder umgesetzte Kopf eines Rebase — nie der Start eines Rebase,
// nie ein Pull, nie ein Checkout (sie zeigen auf fremde Köpfe)
const WERK_EIGEN_TAT = /^(commit( \(amend\))?|(rebase|pull --rebase) \((pick|continue|reword|squash|fixup)\)):/;
// DAS WUNDEN-BLATT DES GERÄTS (werk10): der Wächter schreibt, was er ohnehin weiß — je Baum seine offenen Dateien mit Rückbau und
// fremder Landung, seine eigenen Köpfe, dazu die Bücher der anderen Geräte aus dem Raum und den Baum der Linie (die Folge) —, damit
// der Wunden-Kopf jeder Antwort NUR LIEST (eine Datei, kein git, keine Seite: eine Frage an die Seite kostete 57–1 396 ms)
const WERK_WUNDEN = path.join(require("os").tmpdir(), "anazh-werk-wunden.json");
// DER HAUSHALT DES GERÄTS (scripts/lib/haushalt.cjs, brief2 6.12.): der Wächter liest die Transkripte am Gerät, trägt `haushalt` im Stand
// durch den Raum und schreibt EIN Blatt mit allen gehörten Geräten (Leser: die Tür `/akt` → `haushalt`, `werkbank.cjs brief`); die
// Eichung (`werkbank.cjs haushalt eiche <prozent> <hh:mm>`, EIN Akt je Fenster) liegt am Gerät und reist im Stand zu allen Geräten
const { HAUSHALT_BLATT: WERK_HAUSHALT, HAUSHALT_EICHE: WERK_EICHE } = require("./lib/haushalt.cjs");
const werkJson = (p) => {
    try {
        return JSON.parse(fs.readFileSync(p, "utf8"));
    } catch {
        return null;
    }
};
// der Haushalt im Stand (rein): gedeckelt, nur Zahlen und Namen
const werkHaushaltStand = (H) => (H ? { beginn: H.fenster ? H.fenster.beginn : null, ende: H.fenster ? H.fenster.ende : null, quelle: H.fenster ? H.fenster.quelle : null, usd: +H.usd.toFixed(3), usdH: +H.usdH.toFixed(3), laufend: H.laufend, macherH: H.macherH == null ? null : +H.macherH.toFixed(3), je: H.je.slice(0, 12).map((z) => ({ name: z.name, modell: z.modell, usd: +z.usd.toFixed(3), usdH: +z.usdH.toFixed(3), lebt: z.lebt })), modell: Object.fromEntries(Object.entries(H.modell).map(([k, v]) => [k, +v.toFixed(3)])) } : null); // prettier-ignore
const buchVon = (d, manifest) => {
    const z = kernVon(d, manifest);
    if (z) return z.id;
    const w = /^worlds\/([\w.-]+)\//.exec(d);
    return w ? `worlds/${w[1]}` : d;
};
// der Broker des Raums: `--broker` (bleibt in `git config werkbank.broker`, alle Bäume des Klons), sonst der Dienst am Gerät
function werkBroker() {
    const neu = opt("--broker", "");
    if (neu) {
        if (!/^wss?:\/\/[\w.[\]:-]+\/?$/.test(neu)) throw new Error(`--broker erwartet ws://<host>:<port>, nicht „${neu}“`);
        // geschrieben nur bei einer Änderung (der Wächter startet mit `--broker` — sein Start schreibt nichts)
        if (gitRuf("config", "--get", "werkbank.broker").stdout.trim() !== neu) gitRuf("config", "werkbank.broker", neu);
        return neu;
    }
    return gitRuf("config", "--get", "werkbank.broker").stdout.trim() || "ws://127.0.0.1:4313";
}
// die Bäume des Klons mit ihrer Verwaltung (`<gemeinsam>/worktrees/<id>`): Pfad, Zweig und die Zeit ihrer letzten Regung in git
// (HEAD-Log, Index) — nur `stat`, kein git-Ruf je Baum
// die Regung eines Baums in git (sein Verwaltungs-Verzeichnis `admin`: HEAD-Log, Index, HEAD) — nur `stat`
const werkRegung = (admin) => Math.max(0, ...["logs/HEAD", "index", "HEAD"].map((f) => { try { return fs.statSync(path.join(admin, f)).mtimeMs; } catch { return 0; } })); // prettier-ignore
let werkGemein = null; // das gemeinsame git-Verzeichnis des Klons, EINMAL gefragt (jeder git-Ruf ≈ 1,2 s unter Last)
function werkBaeume() {
    const gemein = werkGemein || (werkGemein = path.resolve(root, gitRuf("rev-parse", "--git-common-dir").stdout.trim()));
    const regung = werkRegung;
    const out = [];
    let wt = [];
    try {
        wt = fs.readdirSync(path.join(gemein, "worktrees"));
    } catch {
        /* ein Klon ohne weitere Bäume */
    }
    out.push({ pfad: path.dirname(gemein), regung: regung(gemein), admin: gemein });
    for (const id of wt) {
        const admin = path.join(gemein, "worktrees", id);
        let pfad;
        try {
            pfad = path.dirname(fs.readFileSync(path.join(admin, "gitdir"), "utf8").trim());
        } catch {
            continue;
        }
        if (fs.existsSync(pfad)) out.push({ pfad: path.resolve(pfad), regung: regung(admin), admin });
    }
    return out;
}
// DIE PRÜFSUMME EINES INHALTS, wie git sie dem Blob gibt (sha1 über „blob <n>\0“ + Inhalt; Text mit CRLF zuerst nach LF — das
// `* text=auto eol=lf` der .gitattributes): der Vergleich einer gespeicherten Datei mit der Basis ohne einen git-Ruf (gemessen an der
// Radeon unter Last: jeder git-Ruf ≈ 1,2 s, schon `git --version`)
function werkBlob(buf) {
    if (!buf.includes(0) && buf.includes(13)) buf = Buffer.from(buf.toString("latin1").replace(/\r\n/g, "\n"), "latin1");
    return require("crypto").createHash("sha1").update(`blob ${buf.length}\0`).update(buf).digest("hex");
}
// DER BAUM EINES ARBEITERS (die Tatsache): `voll` liest die Basis (merge-base HEAD origin/welt), ihre Blobs (`ls-tree`) und die Dateien,
// die git sieht (`ls-files -c -o --exclude-standard`) — drei git-Rufe, nur wenn der Baum neu regsam wird oder git sich in ihm regte;
// `datei` urteilt über EINE gespeicherte Datei ohne git (`werkBlob` gegen den Blob der Basis); `stand` nennt Zweig, Bücher mit der
// Zeit ihres letzten Schreibens und den letzten Zug seines Studios. git ohne optionale Sperren: das Lesen schreibt keinen Index (sonst
// hielte der Wächter jeden Baum durch sein eigenes Lesen „regsam“)
// die Linie im FETCH_HEAD eines Baums (rein): die Zeile „<sha>\t\tbranch 'welt' of …“, sonst null
function werkLinieAusFetch(text) {
    const m = /^([0-9a-f]{40})\t[^\t\n]*\tbranch 'welt' of /m.exec(String(text || ""));
    return m ? m[1] : null;
}
function werkBaum(pfad, manifest, admin = null) {
    const g = (...a) => new Promise((ja) => require("child_process").execFile("git", ["--no-optional-locks", "-C", pfad, ...a], { encoding: "utf8", maxBuffer: 1 << 26, windowsHide: true }, (e, out) => ja(e ? "" : out))); // prettier-ignore
    // offen: Datei → mtime; kenn: Datei → {mt, blob}; alt: Datei → { h: die jüngste Landung an ihr, blobs: ihre Stände VOR den Landungen };
    // zurueck: Datei → die Landung, die ihr Stand zurückdrehen würde (DIE GEGENPROBE)
    // vor: Datei → { h, wer } die jüngste FREMDE Landung der Linie seit der Basis an einer offenen Datei; gelandet: die eigenen Köpfe
    // des Baums (sein Ref-Log: commit · rebase-pick, ≤ WERK.eigenMs alt) mit ihren Dateien — beides nur für den Wunden-Kopf am Gerät
    const B = { zweig: null, basis: null, blobs: new Map(), offen: new Map(), kenn: new Map(), alt: new Map(), zurueck: new Map(), vor: new Map(), gelandet: [] }; // prettier-ignore
    const datei = async (d, neuSehen = true) => {
        const voll = path.join(pfad, d);
        let st = null;
        try {
            st = fs.statSync(voll);
        } catch {
            /* gelöscht */
        }
        if (st && !st.isFile()) return;
        const basisBlob = B.blobs.get(d);
        if (!st) return basisBlob ? B.offen.set(d, null) : B.offen.delete(d); // gelöscht: offen, wenn die Basis sie trug
        if (!basisBlob) {
            // neu gegen die Basis: offen, wenn git sie sieht (nicht ignoriert) — EIN Ruf nur für eine unbekannte Datei
            if (!B.kenn.has(d) && neuSehen && (await g("check-ignore", "--", d)).trim()) return;
            B.kenn.set(d, { mt: st.mtimeMs, gleich: false });
            return B.offen.set(d, Math.round(st.mtimeMs));
        }
        const k = B.kenn.get(d);
        const blob = k && k.mt === st.mtimeMs && k.blob ? k.blob : werkBlob(fs.readFileSync(voll));
        B.kenn.set(d, { mt: st.mtimeMs, blob });
        const a = blob !== basisBlob && B.alt.get(d);
        if (a && a.blobs.has(blob)) B.zurueck.set(d, a.h);
        else B.zurueck.delete(d);
        if (blob === basisBlob) B.offen.delete(d);
        else B.offen.set(d, Math.round(st.mtimeMs));
    };
    const voll = async () => {
        // DIE BASIS IST DIE JÜNGSTE LINIE, DIE DER BAUM KENNT (brief2 6.12.; Falsch-Rot 01:40: zehn Konflikt-Zeilen „doppelt offen“):
        // `lande` und die Folge holen die Linie in den EIGENEN FETCH_HEAD (`--refmap=`, kein Schloss am geteilten Ref) — origin/welt
        // des Klons bleibt alt, und gegen ihn stand jede seither gelandete fremde Datei im rebasten Baum „offen“. Die Basis ist der
        // gemeinsame Vorfahr von HEAD mit origin/welt UND der Linie im FETCH_HEAD des Baums (git merge-base A B C: A gegen B ∪ C)
        let fetch = null;
        try {
            fetch = werkLinieAusFetch(fs.readFileSync(path.join(admin || path.join(pfad, ".git"), "FETCH_HEAD"), "utf8"));
        } catch {
            /* der Baum holte nie */
        }
        const [basis, zweig, kopf] = await Promise.all([g("merge-base", "HEAD", "origin/welt", ...(fetch ? [fetch] : [])), g("rev-parse", "--abbrev-ref", "HEAD"), g("rev-parse", "HEAD")]); // prettier-ignore
        if (!basis.trim()) return false;
        B.zweig = zweig.trim() === "HEAD" ? null : zweig.trim();
        B.kopf = kopf.trim();
        if (B.basis !== basis.trim()) {
            B.basis = basis.trim();
            B.blobs = new Map();
            B.kenn.clear();
            // -z: Pfade roh, ohne die Anführung, die git Umlauten gibt
            for (const z of (await g("ls-tree", "-r", "-z", "--full-tree", B.basis)).split("\0")) {
                const m = /^100\d+ blob ([0-9a-f]{40})\t(.+)$/s.exec(z);
                if (m) B.blobs.set(m[2], m[1]);
            }
            // ein gescheiterter Ruf ist keine leere Basis (sonst stünde jede Datei offen): der nächste Blick fragt neu
            if (!B.blobs.size) return (B.basis = null), false;
        }
        // der volle Blick fragt git (es kennt die unveränderten Dateien aus dem Index, ohne sie zu lesen); die Blobs der Basis tragen
        // danach jedes einzelne Speichern
        // dazu der INDEX (werk10): ein gestufter Stand, dessen Arbeitsbaum der Basis gleicht (relief 1: der Index fremder Dateien stand vor
        // deren Landung), sieht `diff <basis>` nicht — `diff --cached` sieht ihn, die Gegenprobe unten prüft ihn
        const [geaendert, neu, gestuft] = await Promise.all([g("diff", "--name-only", "-z", B.basis), g("ls-files", "-z", "-o", "--exclude-standard"), g("diff", "--cached", "--name-only", "-z", B.basis)]); // prettier-ignore
        B.offen.clear();
        for (const d of [...new Set([...geaendert.split("\0"), ...neu.split("\0"), ...gestuft.split("\0")])].filter(Boolean)) {
            let um = null;
            try {
                um = Math.round(fs.statSync(path.join(pfad, d)).mtimeMs);
            } catch {
                /* gelöscht: offen ohne Zeit */
            }
            B.offen.set(d, um);
            if (!B.blobs.has(d)) B.kenn.set(d, { mt: um, gleich: false });
        }
        // DIE GEGENPROBE (OMEN 5.12.: zweimal stand der Index eines Baums für FREMDE Dateien auf dem Stand vor deren Landung — sein
        // Commit hätte sie zurückgedreht): trägt eine offene Datei (Arbeitsbaum oder Index) einen Stand, den sie VOR einer Landung der
        // Linie hatte, steht beim Buch die jüngste Landung an ihr — „würde <hash> zurückdrehen“. Zwei git-Rufe je vollem Blick
        B.alt = new Map();
        B.zurueck.clear();
        const kand = [...B.offen.keys()].filter((d) => B.blobs.has(d)).slice(0, 40);
        if (kand.length) {
            const [gesch, index] = await Promise.all([g("log", "-n", "300", "--format=%x01%h", "--raw", "--no-abbrev", B.basis, "--", ...kand), g("diff", "--cached", "--raw", "--no-abbrev", B.basis, "--", ...kand)]); // prettier-ignore
            let h = null;
            for (const z of gesch.split("\n")) {
                if (z.startsWith("\x01")) h = z.slice(1).trim();
                const m = h && /^:\d+ \d+ ([0-9a-f]{40}) [0-9a-f]{40} \w+\t(.+)$/.exec(z);
                if (m) (B.alt.get(m[2]) || B.alt.set(m[2], { h, blobs: new Set() }).get(m[2])).blobs.add(m[1]);
            }
            const imIndex = new Map();
            for (const z of index.split("\n")) {
                const m = /^:\d+ \d+ [0-9a-f]{40} ([0-9a-f]{40}) \w+\t(.+)$/.exec(z);
                if (m) imIndex.set(m[2], m[1]);
            }
            for (const d of kand) {
                const a = B.alt.get(d);
                if (!a) continue;
                let wb = null;
                try {
                    wb = werkBlob(fs.readFileSync(path.join(pfad, d)));
                } catch {
                    /* gelöscht */
                }
                if (wb) B.kenn.set(d, { mt: fs.statSync(path.join(pfad, d)).mtimeMs, blob: wb });
                if (a.blobs.has(wb) || a.blobs.has(imIndex.get(d))) B.zurueck.set(d, a.h);
            }
        }
        // DIE WUNDEN DER HAND (werk10): fremde Landungen seit der Basis an den offenen Dateien (der Rückbau, BEVOR er entsteht) und die
        // eigenen Köpfe mit ihren Dateien (das Rot der Folge an ihnen) — zwei git-Rufe je vollem Blick, gelesen vom Wunden-Kopf
        const offenDa = [...B.offen.keys()].slice(0, 40);
        const [linie, reflog] = await Promise.all([offenDa.length ? g("log", "--format=%x01%h%x09%s", "--name-only", `${B.basis}..origin/welt`, "--", ...offenDa) : "", g("log", "-g", "-n", "30", "--format=%x01%h%x09%ct%x09%gs", "--name-only", "HEAD")]); // prettier-ignore
        B.vor = new Map();
        for (const k of linie.split("\x01").slice(1)) {
            const [kopf, ...dat] = k.split("\n");
            const [h, betreff] = kopf.split("\t");
            for (const d of dat.filter(Boolean)) if (!B.vor.has(d)) B.vor.set(d, { h, wer: (/^([\w-]+):/.exec(betreff || "") || [])[1] || "?" }); // prettier-ignore
        }
        B.gelandet = [];
        let zuletztEigen = null; // die jüngste Regung des Ref-Logs (ohne Start und Ende eines Rebase): eine eigene Tat?
        for (const k of reflog.split("\x01").slice(1)) {
            const [kopf, ...dat] = k.split("\n");
            const [h, ct, gs] = kopf.split("\t");
            if (zuletztEigen === null && !/^(rebase|pull)\b[^:]*\((start|finish)\)/.test(gs || "")) zuletztEigen = WERK_EIGEN_TAT.test(gs || ""); // prettier-ignore
            if (Date.now() - Number(ct) * 1000 > WERK.eigenMs || !WERK_EIGEN_TAT.test(gs || "")) continue;
            if (!B.gelandet.some((x) => x.h === h)) B.gelandet.push({ h, um: Number(ct) * 1000, dateien: dat.filter(Boolean) });
        }
        B.ende = werkBaumEnde({ offen: B.offen.size, zuletztEigen, kopf: B.kopf, basis: B.basis, um: B.gelandet[0] && B.gelandet[0].um }); // prettier-ignore
        return true;
    };
    return { voll, datei, stand: () => (B.basis ? werkBaumStand(pfad, manifest, B) : null) };
}
function werkBaumStand(pfad, manifest, B) {
    const je = new Map();
    for (const [d, um] of B.offen) {
        const b = buchVon(d, manifest);
        je.set(b, Math.max(je.get(b) || 0, um || 0) || null);
    }
    const zweig = B.zweig || "HEAD";
    const zj = new Map();
    for (const [d, h] of B.zurueck) if (!zj.has(buchVon(d, manifest))) zj.set(buchVon(d, manifest), h);
    // der letzte Zug des Studios dieses Baums (der Halter schreibt `artifacts/werkbank/studio-<tür>.zug.json`): Zug · Urteil · Sekunden
    let reiter = null;
    const ab = path.join(pfad, "artifacts", "werkbank");
    try {
        const z = fs.readdirSync(ab).filter((f) => /^studio-\d+\.zug\.json$/.test(f)).map((f) => ({ f, um: fs.statSync(path.join(ab, f)).mtimeMs })).sort((a, b) => b.um - a.um)[0]; // prettier-ignore
        if (z && Date.now() - z.um < WERK.arbeitMs) {
            const o = JSON.parse(fs.readFileSync(path.join(ab, z.f), "utf8"));
            const rot = o.urteil === "ROT" || (Array.isArray(o.fehler) && o.fehler.length) || o.massRot || /ROT/.test(o.lastZeile || "");
            reiter = { studio: o.studio || null, tuer: +/\d+/.exec(z.f)[0], zug: o.nr ?? null, urteil: o.urteil || (rot ? "ROT" : "GRÜN"), s: o.speichernBisBildS ?? null, blatt: o.bild ? path.basename(o.bild) : null, um: Math.round(z.um) }; // prettier-ignore
        }
    } catch {
        /* kein Studio an diesem Baum */
    }
    // DAS BILD DES ARBEITERS (die Kachel der Werkstatt): das Blatt seines Zugs, sonst sein letztes Bild der Welt in seinem Baum
    // (das letzte Blatt eines Studios, `schirm`/`bild`/`blick` unter artifacts/werkbank — jedes Alter: ein Arbeiter, der sich regt, zeigt
    // sein letztes Bild) — der Wächter reist es verkleinert (`werk-blatt`)
    let bild = null;
    try {
        const kand = reiter && reiter.blatt ? [reiter.blatt] : fs.readdirSync(ab).filter((f) => /^(studio-\d+\.jpg|(schirm|bild|blick)\b.*\.(png|jpe?g))$/i.test(f) && !/\.maske\./.test(f)); // prettier-ignore
        for (const f of kand) {
            const st = fs.statSync(path.join(ab, f));
            if (!bild || st.mtimeMs > bild.um) bild = { pfad: path.join(ab, f), um: Math.round(st.mtimeMs), groesse: st.size }; // prettier-ignore
        }
    } catch {
        /* ohne Ablage kein Bild */
    }
    const S = { zweig: zweig === "HEAD" ? null : zweig, buecher: [...je].map(([buch, um]) => ({ buch, um, ...(zj.has(buch) ? { zurueck: zj.get(buch) } : {}) })).sort((a, b) => (b.um || 0) - (a.um || 0)), reiter, bild }; // prettier-ignore
    // was am Gerät bleibt (nie im Raum): die Dateien des Baums mit Rückbau und fremder Landung, seine eigenen Köpfe — der Wunden-Kopf
    Object.defineProperty(S, "ende", { enumerable: false, value: B.ende || null }); // `werkBaumEnde`: gelandet und ruhig
    Object.defineProperty(S, "lokal", { enumerable: false, value: { offen: [...B.offen.keys()].slice(0, 200).map((d) => ({ d, buch: buchVon(d, manifest), ...(B.zurueck.has(d) ? { zurueck: B.zurueck.get(d) } : {}), ...(B.vor.has(d) ? { vor: B.vor.get(d) } : {}) })), gelandet: B.gelandet.slice(0, 12) } }); // prettier-ignore
    return S;
}
// die gespürten Dateien eines Baums `b` ({ regung, admin, baum }): regte sich git, urteilt der volle Blick, sonst jede Datei (`gespuert`)
async function werkSpuer(b, dateien) {
    const r = b.admin ? werkRegung(b.admin) : b.regung;
    if (r !== b.regung) (b.regung = r), await b.baum.voll();
    else for (const d of dateien) await b.baum.datei(d);
    return b.baum.stand();
}
// OFFEN IST NUR DIE UNGELANDETE EIGENE ÄNDERUNG (Selbsttest, brief2 6.12.) an einem Wegwerf-Klon: (a) ein Baum, rebast auf die Linie im
// eigenen FETCH_HEAD bei altem origin/welt, hält nur seine Datei offen — nie die fremde Landung dazwischen; (b) ein checkout über eine
// fremde Landung hält nichts offen; (c) zwei Bäume mit derselben ungelandeten Datei halten sie BEIDE offen (der echte Doppel-Schnitt)
async function werkOffenSelbsttest() {
    const f = [];
    const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "werk-offen-"));
    const git = (cwd, ...a) => require("child_process").execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "core.autocrlf=false", "-C", cwd, ...a], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }); // prettier-ignore
    const schreib = (cwd, d, t) => fs.writeFileSync(path.join(cwd, d), t);
    try {
        const O = path.join(tmp, "o.git");
        const K = path.join(tmp, "k");
        const X = path.join(tmp, "x");
        git(tmp, "init", "-q", "--bare", O);
        git(tmp, "clone", "-q", O, K);
        git(K, "checkout", "-q", "-b", "welt");
        for (const d of ["a.txt", "b.txt", "c.txt"]) schreib(K, d, d + "\n");
        git(K, "add", ".");
        git(K, "commit", "-q", "-m", "c0");
        git(K, "push", "-q", "origin", "welt");
        git(K, "fetch", "-q", "origin", "welt");
        const c0 = git(K, "rev-parse", "HEAD").trim();
        // die fremde Landung c1 (c.txt) aus einem anderen Klon — origin/welt in K bleibt c0
        git(tmp, "clone", "-q", "-b", "welt", O, X);
        schreib(X, "c.txt", "fremd\n");
        git(X, "commit", "-q", "-am", "c1");
        git(X, "push", "-q", "origin", "welt");
        const baum = (name, rev) => {
            const p = path.join(tmp, name);
            git(K, "worktree", "add", "-q", "--detach", p, rev);
            return { p, admin: path.resolve(K, git(p, "rev-parse", "--git-dir").trim()) };
        };
        const offen = async (T) => {
            const W = werkBaum(T.p, [], T.admin);
            if (!(await W.voll())) return null;
            return W.stand().buecher.map((x) => x.buch).sort();
        };
        // (a) T1 holt die Linie wie `lande` (`--refmap=` → nur FETCH_HEAD), schneidet a.txt und rebast auf sie
        const T1 = baum("t1", c0);
        schreib(T1.p, "a.txt", "eigen1\n");
        git(T1.p, "commit", "-q", "-am", "eigen1");
        git(T1.p, "fetch", "-q", "--refmap=", "origin", "+refs/heads/welt");
        git(T1.p, "rebase", "-q", "FETCH_HEAD");
        if (git(K, "rev-parse", "origin/welt").trim() !== c0) f.push("der Wegwerf-Klon rückte origin/welt — der Fall (a) prüft nichts");
        const a = await offen(T1);
        if (JSON.stringify(a) !== JSON.stringify(["a.txt"])) f.push(`(a) rebast auf FETCH_HEAD bei altem origin/welt: offen ${JSON.stringify(a)} statt ["a.txt"] (die fremde Landung c.txt zählt mit)`); // prettier-ignore
        // (b) T2 auf c0, ein checkout über die fremde Landung (FETCH_HEAD) — gespürt wie im Wächter
        const T2 = baum("t2", c0);
        const W2 = { regung: werkRegung(T2.admin), admin: T2.admin, baum: werkBaum(T2.p, [], T2.admin) };
        await W2.baum.voll();
        git(T2.p, "fetch", "-q", "--refmap=", "origin", "+refs/heads/welt");
        git(T2.p, "checkout", "-q", "--detach", "FETCH_HEAD");
        const b = (await werkSpuer(W2, ["c.txt"])).buecher.map((x) => x.buch);
        if (b.length) f.push(`(b) ein checkout über eine fremde Landung hält ${JSON.stringify(b)} offen`);
        // (c) T2 schneidet a.txt ungelandet wie T1: beide halten a.txt
        schreib(T2.p, "a.txt", "eigen2\n");
        const c = (await werkSpuer(W2, ["a.txt"])).buecher.map((x) => x.buch);
        if (!c.includes("a.txt") || !(a || []).includes("a.txt")) f.push(`(c) der echte Doppel-Schnitt an a.txt steht nicht in beiden Bäumen (T1 ${JSON.stringify(a)}, T2 ${JSON.stringify(c)})`); // prettier-ignore
    } catch (e) {
        f.push(`der Wegwerf-Klon fiel: ${String(e.message).split("\n")[0]}`);
    } finally {
        try {
            fs.rmSync(tmp, { recursive: true, force: true });
        } catch {
            /* Windows hält eine Datei: das Temp räumt sie */
        }
    }
    return f;
}
// DAS ENDE EINES MACHERS (rein; fluss 24, Fund des Schöpfers 5.12.: „omen hat noch geöffnete Kacheln, aber kein Arbeiter mehr“ — drei
// Einträge 10 · 13 · 18 min alt standen als Arbeiter mit Kachel): GELANDET heißt kein offenes Buch, die jüngste Regung des Ref-Logs ist
// eine eigene Tat (kein Checkout, kein Reset) und der Kopf liegt auf der Linie (merge-base = HEAD) — der Baum eines frisch begonnenen
// Machers (Checkout, noch keine Tat) ist nie „beendet“
function werkBaumEnde({ offen, zuletztEigen, kopf, basis, um }) {
    return !offen && zuletztEigen === true && kopf && kopf === basis ? { kopf: kopf.slice(0, 10), um: um || null } : null;
}
// LEBT DER ARBEITER? Sein Herzschlag ist die jüngste seiner Regungen (Ref-Log und Index des Baums, ein gespeichertes Buch, ein Akt an
// der Tür, ein Zug seines Studios); schweigt er WERK.stillMs, lebt er nicht. Band: Slack setzt „away“ nach 10 min ohne Regung im
// Client (Slack Developer Docs, user presence) — ein Macher der Linie `welt` tauscht im 10-s-Takt; 10 min = 40 Erneuerungen à 15 s
// ohne einen Laut. Was nicht lebt, reist als EINE Zeile („beendet · Kopf …“ / „still seit …“), nie als Arbeiter, nie als Kachel
function werkArbeiterEnde(aktivUm, ende, jetzt = Date.now()) {
    // nach der Landung: was in WERK.landeMs folgt, ist die Landung selbst (Rebase, Haken, Schub, das Bild danach); ein späterer Laut
    // (ein Akt, ein Zug) heißt, er arbeitet weiter
    if (ende && (!ende.um || aktivUm <= ende.um + WERK.landeMs)) return { grund: "beendet", kopf: ende.kopf };
    if (jetzt - aktivUm > WERK.stillMs) return { grund: "still", kopf: ende ? ende.kopf : null };
    return null;
}
// DER STAND DES GERÄTS aus den Bäumen und der Tür (`/akt`: je Autor der letzte Akt — der Autor heißt wie sein Zweig oder sein Baum)
function werkGeraetStand(staende, je, broker, seit, ort) {
    const arbeiter = [];
    const beendet = [];
    for (const [pfad, s] of staende) {
        if (!s.stand) continue;
        const baum = path.basename(pfad);
        const name = [s.stand.zweig, baum].find((n) => n && je[n] && Date.now() - je[n].seit < WERK.arbeitMs) || s.stand.zweig || baum; // prettier-ignore
        const a = je[name] ? { was: String(je[name].was || ""), um: je[name].seit } : null;
        const aktivUm = Math.max(s.regung || 0, ...s.stand.buecher.map((b) => b.um || 0), a ? a.um : 0, s.stand.reiter ? s.stand.reiter.um : 0); // prettier-ignore
        if (Date.now() - aktivUm > WERK.arbeitMs) continue;
        const tot = werkArbeiterEnde(aktivUm, s.stand.ende);
        if (tot) {
            beendet.push({ name, baum, ...tot, um: Math.round(aktivUm) });
            continue;
        }
        // DER SCHRITT IN IPERKA reist AM ARBEITER (brief2 6.12.: als eigenes Feld `schritte` neben den Arbeitern fiel er im Sieb der Welt,
        // stamm/netz-p2p.js `_werkStandSieben` — kein Arbeiter keines Geräts trug ihn im Leitstand): der Eintrag der Tür unter seinem
        // Namen, seinem Zweig oder seinem Baum (der Autor heißt wie einer davon); nur ein lebender Arbeiter trägt einen Schritt
        const schritt = [name, s.stand.zweig, baum].map((n) => n && (ort.schritte || {})[n]).find(Boolean) || null;
        const A = { name, baum, zweig: s.stand.zweig, aktivUm: Math.round(aktivUm), akt: a, reiter: s.stand.reiter, buecher: s.stand.buecher.slice(0, 48), ...(schritt ? { schritt } : {}) }; // prettier-ignore
        // ohne Bild im Baum: sein letzter `schirm`/`bild` an der Tür (abgelegt im Baum der Tür als `<art>-<ms>.png`, ohne Namen — der
        // Akt des Autors nennt die Zeit: das erste Bild bis 120 s nach seinem Akt)
        const anTuer = !s.stand.bild && a && /^(schirm|bild)\b/.test(a.was) ? (ort.bilder || []).find((b) => b.um >= a.um - 2000 && b.um <= a.um + 120e3) : null; // prettier-ignore
        Object.defineProperty(A, "bild", { value: s.stand.bild || anTuer || null, enumerable: false }); // der Pfad bleibt am Gerät, nur die Vorschau reist
        arbeiter.push(A);
    }
    arbeiter.sort((x, y) => y.aktivUm - x.aktivUm);
    const host = (/^wss?:\/\/([^:/]+)/.exec(broker) || [])[1] || "";
    const lokal = ["127.0.0.1", "localhost", ...Object.values(require("os").networkInterfaces()).flat().map((i) => i && i.address)].includes(host); // prettier-ignore
    return { type: "werk-stand", pv: WERK.pv, geraet: require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40), rolle: lokal ? "meister" : "slave", tuer: ort.tuer, kopf: ort.kopf, welt: ort.welt || null, broker, seit, haushalt: ort.haushalt || null, eiche: ort.eiche || null, wunden: (ort.wunden || []).slice(0, 8), arbeiter: arbeiter.slice(0, 16), beendet: beendet.sort((x, y) => y.um - x.um).slice(0, 8) }; // prettier-ignore
}
// DIE VERKLEINERTE VORSCHAU (Schöpfer 5.12.: „zwei spalten ganz rechts alle vorschau“): das Bild eines Arbeiters reist als JPEG
// ≤ WERK.vorschauB im eigenen Umschlag `werk-blatt` (EIN Bild je Nachricht — der Signal-Dienst trägt ≤ 64 KiB) und NUR, wenn sich
// das Bild änderte (Pfad · Zeit · Größe), nie im Takt; ein Stand bleibt ≈ 2 KB. Verkleinert wie das Blatt zusammengesetzt wird: auf
// der Leinwand der Seite (`/lesen` an der Tür des Geräts, OffscreenCanvas — Node trägt keinen Kodierer). Band (Ross MultiViewer:
// eine Quelle je Box, ≈ 480 px Breite für ein Viertel eines 1080p-Rasters)
const WERK_VORSCHAU = `const t = atob(B64), u = new Uint8Array(t.length); for (let k = 0; k < t.length; k++) u[k] = t.charCodeAt(k); const i = await createImageBitmap(new Blob([u])); let aus = null; for (const w of [480, 360, 280]) for (const q of [0.7, 0.55, 0.4]) { if (aus && aus.bytes <= GRENZE) break; const h = Math.round((i.height * Math.min(w, i.width)) / i.width), c = new OffscreenCanvas(Math.min(w, i.width), h); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); const b = new Uint8Array(await (await c.convertToBlob({ type: "image/jpeg", quality: q })).arrayBuffer()); let s = ""; for (let k = 0; k < b.length; k += 32768) s += String.fromCharCode.apply(null, b.subarray(k, k + 32768)); aus = { b64: btoa(s), bytes: b.length, w: c.width, h: c.height }; } const k = new OffscreenCanvas(64, 36), kx = k.getContext("2d"); kx.drawImage(i, 0, 0, 64, 36); const px = kx.getImageData(0, 0, 64, 36).data; let dunkel = 0; for (let k2 = 0; k2 < px.length; k2 += 4) if (0.2126 * px[k2] + 0.7152 * px[k2 + 1] + 0.0722 * px[k2 + 2] < BLICK_MAX) dunkel++; aus.schwarz = dunkel / (px.length / 4) >= SCHWARZ_ANTEIL; return aus;`; // prettier-ignore
// DER WÄCHTER DES GERÄTS (`buch --wache`): Teilnehmer im Raum der Werkstatt, Leser der Bäume — Kosten an der Änderung
async function buchWache() {
    // DER WÄCHTER LIEST NUR (relief 1, 5.12.: nach `checkout -b` im Baum des Wächters stand der Index für fünf fremde Dateien vor deren
    // Landung): jeder git-Ruf dieses Prozesses und seiner Kinder ohne optionale Sperren — kein `status`/`diff` schreibt je einen
    // aufgefrischten Index zurück (git: GIT_OPTIONAL_LOCKS=0 ist der Schalter für Hintergrund-Prozesse)
    process.env.GIT_OPTIONAL_LOCKS = "0";
    const broker = werkBroker();
    const seit = Date.now();
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
    const baeume = new Map(); // pfad → { regung, stand, wacht, frist }
    let ws = null, offen = false, gesendet = "", je = {}; // prettier-ignore
    // die Teilnehmer des Raums, wie der Dienst sie DIESEM Wächter nennt (welcome · peer-join · peer-leave), und die letzte Wunde des Raums
    const imRaum = new Set();
    let raumWunde = null;
    const sag = (t) => console.log(`[buch ${new Date().toLocaleTimeString("de-DE")}] ${t}`);
    const ort = { tuer: +(gitRuf("config", "--get", "werkbank.welt").stdout.trim() || PORT), kopf: "" };
    const blaetter = new Map(); // Arbeiter → { key, data }: die letzte Vorschau je Arbeiter, gesendet bei Änderung und beim Beitritt
    let malt = Promise.resolve();
    const verkleinere = async (name, bild, key) => {
        const t0 = Date.now();
        // die Platzhalter vor den Bytes (ein Base64 kann „GRENZE“ tragen). SCHWARZ heißt: ≥ WERK.schwarz.anteil der Fläche dunkler als
        // WERK.schwarz.luma — ein Blatt trägt Kopf- und Fußzeilen in Schrift, und die leere Leinwand eines Studios ist dunkelgrau (Luma ≈ 20),
        // nie schwarz: das Maß des Blicks (hellstes Pixel < 12) sah die Kachel nie. Gemessen an den 15 Blättern des Leitstands 5.12. 22:02:
        // leer 94–97 % (einheit5, omen-netz-4/5/6, omen-d-kirche …), die Figur auf dunkler Bühne (stadt3) 84 %, Welt-Bilder 4–38 %
        const code = WERK_VORSCHAU.replace("GRENZE", String(WERK.vorschauB)).replace("BLICK_MAX", String(WERK.schwarz.luma)).replace("SCHWARZ_ANTEIL", String(WERK.schwarz.anteil)).replace("B64", JSON.stringify(fs.readFileSync(bild.pfad).toString("base64"))); // prettier-ignore
        const v = (await werkbankRuf(ort.tuer, "/lesen", { code, name: "werk-vorschau" })).ergebnis;
        if (!v || typeof v.b64 !== "string") throw new Error("die Seite kodierte keine Vorschau");
        const data = JSON.stringify({ type: "werk-blatt", pv: WERK.pv, geraet: require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40), name, sum: require("crypto").createHash("sha1").update(key).digest("hex").slice(0, 12), um: bild.um, w: v.w, h: v.h, schwarz: v.schwarz === true, b64: v.b64 }); // prettier-ignore
        if (data.length > WERK.groesse) return sag(`Vorschau ${name}: ${data.length} B über dem Umschlag — sie bleibt am Gerät`);
        const B = blaetter.get(name);
        if (!B || B.key !== key) return;
        B.data = data;
        if (offen) ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, an: "nah", data }));
        sag(`Vorschau ${name}: ${(v.bytes / 1024).toFixed(1)} KiB · ${v.w}×${v.h} · ${Date.now() - t0} ms vom Bild bis zum Raum`);
    };
    const vorschauen = (S) => {
        for (const a of S.arbeiter) {
            if (!a.bild) continue;
            const key = `${a.bild.pfad}|${a.bild.um}|${a.bild.groesse}`;
            if (blaetter.has(a.name) && blaetter.get(a.name).key === key) continue;
            blaetter.set(a.name, { key, data: null });
            malt = malt.then(() => verkleinere(a.name, a.bild, key)).catch((e) => sag(`Vorschau ${a.name}: ${e.message}`));
        }
    };
    const sendeBlaetter = () => {
        // DAS BILD REIST NUR, WO ES GESEHEN WIRD (werk11): `an: "nah"` — der Signal-Dienst reicht es an den Meister (die Teilnehmer an
        // seinem Gerät) und an das eigene Gerät, nie an einen fremden Slave (signaling-server.js `nahAn`); ein Dienst älteren Codes
        // überliest das Feld und reicht es allen (der Slave verwirft es dann, stamm/netz-p2p.js `_p2pMsgWerkBlatt`)
        for (const B of blaetter.values()) if (B.data && offen) ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, an: "nah", data: B.data })); // prettier-ignore
    };
    // das Wunden-Blatt des Geräts (`WERK_WUNDEN`, gelesen von `wundenKopf`): geschrieben bei jedem Stand und jedem fremden Stand,
    // ersetzt im Ganzen (umbenannt, nie halb gelesen)
    const fremd = new Map(); // Gerät → { gehoert, haushalt, arbeiter: [{ name, buecher: [buch] }] } aus dem Raum
    let haushaltLeser = null; // scripts/lib/haushalt.cjs: liest jede Transkript-Datei ab ihrem letzten Byte
    const getragen = new Map(); // Wunde (Kopf + Zeile) → wann DIESES Gerät sie zuerst an einem eigenen Kopf trug
    const schreibeWunden = () => {
        const o = { um: Date.now(), geraet: require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40), linie: ort.linie || null, baeume: {}, fremd: Object.fromEntries(fremd), raum: raumWunde }; // prettier-ignore
        for (const [p, s] of baeume) if (s.stand && s.stand.lokal) o.baeume[path.resolve(p)] = { name: s.stand.zweig || path.basename(p), ...s.stand.lokal }; // prettier-ignore
        o.taeter = wundenAmTaeter([...(ort.wunden || []), ...[...fremd.values()].flatMap((F) => F.wunden || [])], o.baeume, getragen, Date.now());
        try {
            fs.writeFileSync(WERK_WUNDEN + ".neu", JSON.stringify(o));
            fs.renameSync(WERK_WUNDEN + ".neu", WERK_WUNDEN);
        } catch (e) {
            sag(`Wunden-Blatt: ${e.message}`);
        }
    };
    const sende = (immer = false) => {
        schreibeWunden();
        const S = werkGeraetStand(baeume, je, broker, seit, ort);
        vorschauen(S);
        let data = JSON.stringify(S);
        while (data.length > WERK.groesse && S.arbeiter.some((a) => a.buecher.length > 4)) {
            for (const a of S.arbeiter) a.buecher = a.buecher.slice(0, Math.max(4, a.buecher.length >> 1));
            data = JSON.stringify(S);
        }
        const neu = data.replace(/"seit":\d+,/, "") !== gesendet;
        if (!offen || (!immer && !neu)) return;
        gesendet = data.replace(/"seit":\d+,/, "");
        ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, data }));
        // „gesendet“ sagt nur, was der Dienst nahm; ob die Seite der Tür ihn LIEST, sagt der letzte Abgleich (`raumUrteil`) im selben Satz
        if (neu) sag(`Stand gesendet: ${S.arbeiter.length} Arbeiter, ${S.arbeiter.reduce((n, a) => n + a.buecher.length, 0)} Bücher · ${ort.raumHaelt === false ? "die Seite der Tür hielt den Raum NICHT (Wunde, neu beigetreten)" : ort.raumHaelt ? "die Seite der Tür hält den Raum" : "die Seite der Tür noch ungeprüft"}`); // prettier-ignore
    };
    // EIN Baum spürt eine gespeicherte Datei (`fs.watch`): nach WERK.ruheMs Ruhe urteilt er über genau diese Dateien, ohne git
    // GIT SCHREIBT NICHT FÜR DEN MACHER (brief2 6.12.; Falsch-Rot 02:04:26: ein `checkout` in AnazhRealm-licht schrieb die Dateien von
    // 1,5 h Landungen, jede stand gegen die alte Basis „offen“ — 48 Bücher, 50 s lang, bis zum nächsten Abgleich): regte sich git im
    // Baum (Ref-Log, Index, HEAD — `werkRegung`), sind die gespürten Dateien die von checkout · rebase · pull, und der volle Blick
    // gegen die neue Basis urteilt; nur ein Speichern ohne git-Regung urteilt Datei für Datei
    const gespuert = (pfad) => async () => {
        const b = baeume.get(pfad);
        if (!b || !b.stand) return;
        const dateien = [...b.dateien];
        b.dateien.clear();
        b.stand = await werkSpuer(b, dateien);
        sende();
    };
    const AUSSEN = /^(\.git|node_modules|artifacts|test-results|\.claude)(\/|$)/;
    const abgleich = async () => {
        try {
            const a = await fetch(`http://127.0.0.1:${ort.tuer}/akt`, { signal: AbortSignal.timeout(5000) });
            const t = await a.json();
            je = t.je || {};
            ort.schritte = t.schritte || {}; // der IPERKA-Stand je Autor reist am Arbeiter im Stand des Geräts (`A.schritt`, stamm/werkstatt-hud.js liest ihn)
        } catch {
            je = {}; // die Tür schweigt: kein Akt, die Bäume bleiben die Tatsache
        }
        // DER BAUM DER TÜR IST DIE LINIE, kein Arbeiter (die Folge zieht ihn; mitten in ihrem Zug stünden seine Dateien „offen“): sein
        // Pfad ist der Baum des Programms der Tür (`/status` boot.aufruf.datei = <baum>/scripts/werkbank.cjs). Bis 6.12. las der
        // Wächter den Ursprung des PROFILS — ein Profil außerhalb des Baums (GTX: „himmel2“, Tür 4490; OMEN: „offen“) ließ den Baum
        // der Tür als ewig lebenden Arbeiter stehen. Gelesen, bis die Tür ihn nennt, dann EINMAL
        if (!ort.linie)
            try {
                const st = await (await fetch(`http://127.0.0.1:${ort.tuer}/status`, { signal: AbortSignal.timeout(20000) })).json();
                const datei = st.boot && st.boot.aufruf && st.boot.aufruf.datei;
                ort.linie = datei ? path.resolve(path.dirname(String(datei)), "..") : null;
                if (ort.linie) sag(`die Linie steht im Baum ${path.basename(ort.linie)} (der Baum der Tür) — kein Arbeiter`);
            } catch {
                /* die Tür schweigt: der nächste Abgleich fragt neu */
            }
        const [kopf, linieBlob] = (await new Promise((ja) => require("child_process").execFile("git", ["rev-parse", "origin/welt", "origin/welt:scripts/werkbank.cjs"], { cwd: root, windowsHide: true }, (e, o) => ja(o || "")))).trim().split(/\s+/); // prettier-ignore
        // DIE BASIS FOLGT DER LINIE (Falsch-Rot 5.12.: tag24 schob 18:03:45 auf die Linie, sein Baum regte sich danach nicht, seine drei
        // gelandeten Bücher standen 474 s „offen“ gegen die alte Basis): rückt die Linie, schaut jeder Baum neu (merge-base HEAD origin/welt)
        const linieNeu = !!kopf && ort.kopf !== kopf.slice(0, 10);
        ort.kopf = (kopf || "").slice(0, 10);
        if (linieNeu) for (const b of baeume.values()) b.regung = -1;
        // DER WÄCHTER TRÄGT DEN CODE DER LINIE (wie die Folge, `FOLGE_NEU`): landet scripts/werkbank.cjs, löst ihn ein Wächter aus einem
        // Baum ab, der diesen Stand trägt (zuerst der Baum der Tür) — er übernimmt Zeichen und Log, dieser endet
        // (nur der Wächter des Zeichens — ein zweiter Prozess löst nie den des Geräts ab)
        const imZeichen = (() => { try { return JSON.parse(fs.readFileSync(WERK_ZEICHEN, "utf8")).pid === process.pid; } catch { return false; } })(); // prettier-ignore
        // EIN WÄCHTER JE GERÄT: nennt das Zeichen einen anderen lebenden Wächter (zwei Weckrufe zugleich, `werkWacheWecken`), endet dieser
        const anderer = (() => { try { const p = JSON.parse(fs.readFileSync(WERK_ZEICHEN, "utf8")).pid; return p !== process.pid && (process.kill(p, 0), true); } catch { return false; } })(); // prettier-ignore
        if (anderer) {
            sag(`das Zeichen nennt einen anderen lebenden Wächter — dieser endet`);
            return void setTimeout(() => process.exit(0), 100);
        }
        if (imZeichen && linieBlob && /^[0-9a-f]{40}$/.test(linieBlob) && linieBlob !== WERK_CODE) {
            // NUR AUS DEM BAUM DER LINIE (werk11, 5.12.: 20:09:48 löste ein Wächter aus dem Macher-Baum AnazhRealm-licht ab — der Baum
            // trug den Code, weil sein Macher eben landete; der Nachfolger starb binnen 1 s stumm, das Wunden-Blatt schwieg 23 min): ein
            // Macher-Baum trägt WIP und wechselt unter dem Wächter; der Baum der Tür folgt nur der Linie — trägt er den Code noch nicht,
            // wartet der Wächter auf den nächsten Abgleich (die Folge zieht binnen 15 s)
            const neu = [ort.linie].filter(Boolean).map((p) => path.join(p, "scripts", "werkbank.cjs")).find((d) => { try { return werkBlob(fs.readFileSync(d)) === linieBlob; } catch { return false; } }); // prettier-ignore
            if (neu) {
                const kind = werkWacheStarte(neu, broker, [1, 2]);
                sag(`die Linie trägt neuen Code des Wächters (${linieBlob.slice(0, 10)}): abgelöst von pid ${kind.pid} aus ${path.basename(path.resolve(path.dirname(neu), ".."))} — dieser endet`); // prettier-ignore
                try {
                    if (ws) ws.close();
                } catch {
                    /* schon zu */
                }
                setTimeout(() => process.exit(0), 500);
                return;
            }
        }
        // die Bilder der Tür (`schirm`/`bild` ohne `--datei`): Name trägt die Zeit
        try {
            const ab = path.join(ort.linie || root, "artifacts", "werkbank");
            ort.bilder = fs.readdirSync(ab).map((f) => [f, /^(?:schirm|bild)-(\d{13})\.png$/.exec(f)]).filter(([, m]) => m && Date.now() - +m[1] < WERK.arbeitMs).map(([f, m]) => ({ pfad: path.join(ab, f), um: +m[1], groesse: fs.statSync(path.join(ab, f)).size })).sort((x, y) => x.um - y.um); // prettier-ignore
        } catch {
            ort.bilder = [];
        }
        // DIE WELT DES GERÄTS in einer Zeile (der Kopf der Werkstatt je Gerät): das p95 ihrer Leiste (`_leistung`, stamm/werkstatt-hud.js
        // — dieselbe Quelle wie die Leiste oben, nie ein Augenblick der Bildzeit: werk11, der Kopf trug 208,8 ms bei 114 ms in der Leiste)
        // und ob ihre Folge rot steht (das rote Band der Folge an ihr)
        try {
            const w = (await werkbankRuf(ort.tuer, "/lesen", { code: `(r.state.werkstatt || (r.state.werkstatt = {})).hier = ${JSON.stringify(require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40))}; const L = typeof r._leistung === "function" ? r._leistung() : null, b = document.getElementById("kern-banner-saeule"); return { p95: L && Number.isFinite(L.p95) ? Math.round(L.p95) : null, folge: b && /FOLGE ROT/.test(b.textContent || "") ? "ROT" : "GRÜN", seite: ${RAUM_SEITE} };`, name: "werk-welt" })).ergebnis; // prettier-ignore
            ort.welt = w && typeof w === "object" ? { p95: w.p95 ?? null, folge: w.folge === "ROT" ? "ROT" : "GRÜN" } : null;
            // DER WÄCHTER PRÜFT, OB SEINE SEITE DEN RAUM HÄLT (fluss 24; Fund der GTX 5.12.: `anazh.werkstatt.raum` null, `state.werkstatt.buch`
            // fehlte, der Schöpfer sah keine Kacheln, und jeder Takt sagte „Stand gesendet“): je Abgleich das Urteil `raumUrteil` über die
            // Seite (ihr Sockel, ihr Wunsch im Profil) gegen die Teilnehmer, die der Dienst DIESEM Wächter nannte — fehlt sie, tritt der
            // Wächter für sie neu bei (`_werkRaumAuf`, derselbe Griff wie der Knopf) und sagt es als Wunde vorn. Band: Kubernetes readiness ≠
            // liveness — ein Dienst gilt erst als bereit, wenn die Probe ihn BEWEIST, nie weil sein Prozess lebt
            const u = raumUrteil(w && w.seite, offen ? imRaum : null, { tuer: ort.tuer, broker });
            ort.raumHaelt = !u || !u.neu;
            if (u && u.neu) {
                const auf = (await werkbankRuf(ort.tuer, "/lesen", { code: `return typeof r._werkRaumAuf === "function" ? r._werkRaumAuf(${JSON.stringify(broker)}) : { ok: false, grund: "die Welt trägt _werkRaumAuf nicht" };`, name: "werk-raum" })).ergebnis; // prettier-ignore
                raumWunde = { text: `${u.text} — ${auf && auf.ok ? `neu beigetreten an ${broker}` : `der Beitritt fiel: ${(auf && auf.grund) || "keine Antwort"}`}`, um: Date.now() }; // prettier-ignore
                sag(`WUNDE: ${raumWunde.text}`);
                schreibeWunden();
            } else if (u) sag(`Raum: ${u.text}`);
        } catch {
            ort.welt = null;
        }
        // DIE WUNDEN DER FOLGE DIESES GERÄTS (ihr Blatt im Baum der Linie, `folgeWundeAblegen`) reisen im Stand zu jedem Gerät
        ort.wunden = ort.linie ? folgeWundenSieben((werkJson(path.join(ort.linie, "artifacts", "werkbank", "folge-wunden.json")) || {}).wunden) : []; // prettier-ignore
        // DER HAUSHALT: die eigene Eichung (jünger als die gehörte gilt), die Transkripte ab ihrem letzten Byte, das Blatt aller Geräte
        const eiche = werkJson(WERK_EICHE);
        if (eiche && Number.isFinite(eiche.um) && (!ort.eiche || eiche.um > ort.eiche.um)) ort.eiche = eiche;
        try {
            ort.haushalt = werkHaushaltStand((haushaltLeser || (haushaltLeser = require("./lib/haushalt.cjs").haushaltLeser())).lies(Date.now(), ort.eiche)); // prettier-ignore
            const ich = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
            const geraete = { [ich]: ort.haushalt, ...Object.fromEntries([...fremd].filter(([, F]) => F.haushalt && Date.now() - F.gehoert < WUNDE_STILL_MS).map(([g, F]) => [g, F.haushalt])) }; // prettier-ignore
            fs.writeFileSync(WERK_HAUSHALT + ".neu", JSON.stringify({ um: Date.now(), ich, eiche: ort.eiche || null, geraete }));
            fs.renameSync(WERK_HAUSHALT + ".neu", WERK_HAUSHALT);
        } catch (e) {
            sag(`Haushalt: ${e.message}`);
        }
        const regsam = new Set();
        const voll = [];
        for (const t of werkBaeume()) {
            if (ort.linie && t.pfad.toLowerCase() === ort.linie.toLowerCase()) continue;
            const name = path.basename(t.pfad);
            const alt = baeume.get(t.pfad);
            const akt = Object.entries(je).some(([n, v]) => (n === name || (alt && alt.stand && alt.stand.zweig === n)) && Date.now() - v.seit < WERK.arbeitMs); // prettier-ignore
            if (Date.now() - t.regung > WERK.arbeitMs && !akt && !(alt && Date.now() - alt.fremd < WERK.arbeitMs)) continue;
            regsam.add(t.pfad);
            let b = alt;
            if (!b) {
                b = { regung: -1, admin: t.admin, baum: werkBaum(t.pfad, manifest, t.admin), stand: null, wacht: null, frist: null, fremd: 0, dateien: new Set() }; // prettier-ignore
                baeume.set(t.pfad, b);
                try {
                    b.wacht = fs.watch(t.pfad, { recursive: true }, (_, f) => {
                        const d = String(f || "").replace(/\\/g, "/");
                        if (!d || AUSSEN.test(d)) return;
                        b.fremd = Date.now();
                        b.dateien.add(d);
                        clearTimeout(b.frist);
                        b.frist = setTimeout(gespuert(t.pfad), WERK.ruheMs);
                    });
                } catch (e) {
                    sag(`${name}: keine Wache über den Baum (${e.message}) — er folgt dem Abgleich`);
                }
            }
            // git regte sich im Baum (Zweig, Commit, Index): der volle Blick, sonst nichts
            if (b.regung !== t.regung)
                voll.push(
                    (async () => {
                        const t0 = Date.now();
                        b.regung = t.regung;
                        if (await b.baum.voll()) b.stand = b.baum.stand();
                        sag(`${name}: voller Blick in ${Date.now() - t0} ms · ${b.stand ? b.stand.buecher.length : "—"} Bücher offen`);
                    })()
                );
        }
        await Promise.all(voll);
        for (const [p, b] of baeume)
            if (!regsam.has(p)) {
                if (b.wacht) b.wacht.close();
                baeume.delete(p);
            }
        sende();
    };
    const verbinde = () => {
        ws = new WebSocket(broker);
        ws.addEventListener("open", () => {
            offen = true;
            ws.send(JSON.stringify({ type: "join", room: WERK.raum, peerId: `wache-${require("os").hostname().slice(0, 20)}-${process.pid}` })); // prettier-ignore
            sag(`im Raum ${WERK.raum} am ${broker}`);
            sende(true);
            sendeBlaetter();
        });
        ws.addEventListener("message", (ev) => {
            let m = null;
            try {
                m = JSON.parse(String(ev.data));
            } catch {
                /* Daten, keine Befehle */
            }
            if (m && m.type === "welcome" && Array.isArray(m.peers)) (imRaum.clear(), m.peers.slice(0, 64).forEach((p) => typeof p === "string" && imRaum.add(p))); // prettier-ignore
            if (m && m.type === "peer-join" && typeof m.peerId === "string") imRaum.add(m.peerId);
            if (m && m.type === "peer-leave" && typeof m.peerId === "string") imRaum.delete(m.peerId);
            if (m && m.type === "peer-join") sende(true), sendeBlaetter(); // beim Beitritt: der Neue sieht Stand und Bilder sofort
            // der Stand eines ANDEREN Geräts: seine Bücher gehen ins Wunden-Blatt (der Konflikt an einem eigenen Buch)
            if (m && m.type === "subworld-net" && m.worldId === WERK.raum && typeof m.data === "string" && m.data.length < 2 * WERK.groesse) { // prettier-ignore
                let s = null;
                try {
                    s = JSON.parse(m.data);
                } catch {
                    /* kein Stand */
                }
                const ich = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
                if (s && s.type === "werk-stand" && typeof s.geraet === "string" && s.geraet !== ich && Array.isArray(s.arbeiter)) {
                    if (s.eiche && Number.isFinite(s.eiche.um) && (!ort.eiche || s.eiche.um > ort.eiche.um)) ort.eiche = s.eiche; // die jüngste Eichung gilt an jedem Gerät
                    fremd.set(s.geraet.slice(0, 40), { gehoert: Date.now(), haushalt: s.haushalt && typeof s.haushalt === "object" && Number.isFinite(s.haushalt.usd) ? s.haushalt : null, wunden: folgeWundenSieben(s.wunden), arbeiter: s.arbeiter.slice(0, 16).map((a) => ({ name: String(a.name || "?").slice(0, 40), buecher: (Array.isArray(a.buecher) ? a.buecher : []).slice(0, 48).map((b) => String((b && b.buch) || "").slice(0, 100)).filter(Boolean) })) }); // prettier-ignore
                    schreibeWunden();
                }
            }
        });
        ws.addEventListener("close", () => {
            offen = false;
            imRaum.clear();
            setTimeout(verbinde, 5000);
        });
        ws.addEventListener("error", () => {});
    };
    // EIN Abgleich zugleich; rückt die Linie (ihr Ref-Log im gemeinsamen git-Verzeichnis), gleicht er nach 2 s Ruhe sofort ab
    let laeuft = null;
    const gleicheAb = () => laeuft || (laeuft = abgleich().catch((e) => sag(`Abgleich: ${e.message}`)).finally(() => (laeuft = null))); // prettier-ignore
    await gleicheAb();
    verbinde();
    setInterval(gleicheAb, WERK.abgleichMs);
    try {
        let frist = null;
        const gemein = path.resolve(root, gitRuf("rev-parse", "--git-common-dir").stdout.trim());
        fs.watch(path.join(gemein, "logs", "refs", "remotes", "origin"), (_, f) => {
            if (String(f || "") !== "welt") return;
            clearTimeout(frist);
            frist = setTimeout(gleicheAb, 2000);
        });
    } catch (e) {
        sag(`die Linie ohne Wache (${e.message}) — sie folgt dem Abgleich`);
    }
    setInterval(() => sende(true), WERK.erneuernMs);
    sag(`wacht über ${baeume.size} regsame Bäume (pid ${process.pid})`);
    await new Promise(() => {});
}
// DER WÄCHTER LÄUFT EINMAL JE GERÄT (sein Zeichen im Temp des Geräts): lebt er nicht, startet ihn der Rufer abgelöst
// Der Wächter trägt seinen Code im Zeichen (`code`, der Blob seiner werkbank.cjs beim Start): ein Wächter älteren Codes, dessen
// Rufer den Stand der Linie trägt, wird abgelöst (wie der Halter, `studioCode`) — danach erneuert er sich selbst (`abgleich`)
const WERK_CODE = werkBlob(fs.readFileSync(__filename));
const WERK_ZEICHEN = path.join(require("os").tmpdir(), "anazh-werk-wache.json");
function werkWacheStarte(datei, broker, stdio) {
    const kind = require("child_process").spawn(process.execPath, [datei, "buch", "--wache", "--port", String(PORT), "--broker", broker], { cwd: path.resolve(path.dirname(datei), ".."), detached: true, stdio: ["ignore", ...stdio], windowsHide: true, env: { ...process.env, WERKBANK_AUTOR: "buch" } }); // prettier-ignore
    kind.unref();
    fs.writeFileSync(WERK_ZEICHEN, JSON.stringify({ pid: kind.pid, broker, baum: path.basename(path.resolve(path.dirname(datei), "..")), code: werkBlob(fs.readFileSync(datei)), seit: Date.now() })); // prettier-ignore
    return kind;
}
function werkWacheSichern(broker) {
    let alt = null;
    try {
        const z = JSON.parse(fs.readFileSync(WERK_ZEICHEN, "utf8"));
        process.kill(z.pid, 0);
        const linie = gitRuf("rev-parse", "origin/welt:scripts/werkbank.cjs").stdout.trim();
        if (z.broker === broker && (z.code === linie || WERK_CODE !== linie)) return { pid: z.pid, neu: false };
        alt = z.pid;
    } catch {
        /* kein lebender Wächter */
    }
    fs.mkdirSync(ablage(), { recursive: true });
    const fd = fs.openSync(ablage("buch-wache.log"), "a");
    const kind = werkWacheStarte(__filename, broker, [fd, fd]);
    if (alt)
        try {
            process.kill(alt);
        } catch {
            /* schon fort */
        }
    return { pid: kind.pid, neu: true, abgeloest: alt };
}
const werkVor = (um, jetzt) => (um ? (jetzt - um < 90e3 ? `vor ${Math.round((jetzt - um) / 1000)} s` : jetzt - um < 5400e3 ? `vor ${Math.round((jetzt - um) / 60e3)} min` : `vor ${((jetzt - um) / 3600e3).toFixed(1)} h`) : "—"); // prettier-ignore
// DIE TABELLE DES HAUPTBUCHS (rein): Geräte mit ihren Arbeitern, dann Buch · wer · Gerät · zuletzt · Zug/Urteil, dann die Konflikte
function werkBuchTafel(B) {
    const j = B.jetzt;
    const z = [`HAUPTBUCH DER WERKSTATT · Raum ${WERK.raum} am ${B.raum.url || "—"} · ${B.raum.offen ? "offen" : `zu${B.raum.fehler ? ` (${B.raum.fehler})` : ""}`} · ${Object.keys(B.geraete).length} Geräte`]; // prettier-ignore
    const zeilen = [];
    for (const [g, S] of Object.entries(B.geraete)) {
        z.push(``, `${g} · ${S.rolle} · Tür ${S.tuer ?? "—"} · Linie ${S.kopf || "—"} · gehört ${werkVor(S.gehoert, j)}${S.alt ? " · ALT" : ""} · ${S.arbeiter.length} Arbeiter`); // prettier-ignore
        for (const a of S.arbeiter) {
            const r = a.reiter ? ` · Studio ${a.reiter.studio} Zug ${a.reiter.zug} ${a.reiter.urteil || ""}${a.reiter.s != null ? ` ${a.reiter.s} s` : ""}` : ""; // prettier-ignore
            z.push(`  ${a.name.slice(0, 20).padEnd(20)} ${String(a.baum).slice(0, 24).padEnd(24)} ${String(a.zweig || "—").slice(0, 16).padEnd(16)} regte sich ${werkVor(a.aktivUm, j)}${a.akt ? ` · Akt ${a.akt.was} ${werkVor(a.akt.um, j)}` : ""}${r} · ${a.buecher.length} Bücher`); // prettier-ignore
            for (const b of a.buecher) zeilen.push([b.buch, a.name, g, werkVor(b.um, j), a.reiter ? `Zug ${a.reiter.zug} ${a.reiter.urteil || ""}` : "—"]); // prettier-ignore
        }
    }
    const rot = new Set(B.konflikte.map((k) => k.buch));
    const breit = [4, 3, 5].map((_, i) => Math.min(48, Math.max(["Buch", "wer", "Gerät"][i].length, ...zeilen.map((r) => r[i].length))));
    z.push("", ` ${"Buch".padEnd(breit[0])}  ${"wer".padEnd(breit[1])}  ${"Gerät".padEnd(breit[2])}  zuletzt      Zug/Urteil`);
    for (const r of zeilen.sort((a, b) => a[0].localeCompare(b[0])))
        z.push(`${rot.has(r[0]) ? "!" : " "}${r[0].slice(0, 48).padEnd(breit[0])}  ${r[1].padEnd(breit[1])}  ${r[2].padEnd(breit[2])}  ${r[3].padEnd(11)}  ${r[4]}`); // prettier-ignore
    z.push("", `KONFLIKTE ${B.konflikte.length}${B.konflikte.map((k) => `\n  ROT ${k.buch}: ${k.wer.map((w) => `${w.name} @ ${w.geraet} (${werkVor(w.um, j)})${w.zurueck ? ` würde Landung ${w.zurueck} zurückdrehen` : ""}`).join(" · ")}`).join("")}`); // prettier-ignore
    return z.join("\n");
}
// DER LESE-GRIFF (`buch [--broker ws://<ip>:4313]`): der Wächter des Geräts steht, die Welt hält den Raum (sonst EIN Akt, der den
// Wunsch in ihren Speicher legt), dann die Tabelle aus `state.werkstatt.buch` der lebenden Welt
async function buchBefehl() {
    const broker = werkBroker();
    const w = werkWacheSichern(broker);
    const lies = async () => (await rufe("/lesen", { code: "return r._werkBuchLesen ? r._werkBuchLesen() : null", name: "buch" })).ergebnis; // prettier-ignore
    let B = await lies();
    if (!B) throw new Error("buch: die Welt trägt das Hauptbuch nicht — stamm/netz-p2p.js steht nicht an ihr (`tausch stamm/netz-p2p.js` oder die Folge)"); // prettier-ignore
    if (B.raum.url !== broker) {
        const o = (await rufe("/eval", { code: `return r._werkRaumAuf(${JSON.stringify(broker)});`, name: "werkstatt-raum" })).ergebnis; // prettier-ignore
        if (!o || !o.ok) throw new Error(`buch: die Welt nahm den Raum nicht — ${JSON.stringify(o)}`);
    }
    const ich = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
    const t0 = Date.now();
    while (!(B && B.raum.offen && B.geraete[ich]) && Date.now() - t0 < 10000) {
        await new Promise((ja) => setTimeout(ja, 250));
        B = await lies();
    }
    console.log(werkBuchTafel(B));
    console.log(`\nWächter pid ${w.pid}${w.neu ? " (neu gestartet)" : ""} · Log ${ablage("buch-wache.log")}`);
    return null;
}

// ═══ DER WUNDEN-KOPF (werk10, 5.12.; Schöpfer 18:28: „was sind noch fehler die der macher nicht in echtzeit sieht, ers durch deren
// koordinator … Wir wollen uns selbst keine wände bauen, sondern werkzeuge um besser zu werden“): der Schmerz landet in der Hand, die
// schnitt. Jede Antwort der Werkbank an einen Autor (`WUNDEN_BEFEHLE`, EIN Ort: `hauptLauf`) beginnt mit SEINEN offenen Wunden — je
// EINE Zeile mit Quelle, Datei und Alter: (a) das Nerv-Rot seines Baums, (b) ein Buch, das ein anderer Arbeiter auch offen hält, (c) das
// Rot der Folge an einem seiner eigenen Köpfe, (d) der Rückbau einer Landung und jede fremde Landung seit seinem Stand an einer Datei,
// die er offen hat. Nichts offen = keine Zeile. Gelesen wird nur, was schon geschrieben steht (das Wunden-Blatt des Wächters, die
// Urteile der Nerven) — kein git, keine Seite, kein Warten. Band: ISA-101 / ANSI/ISA-101.01-2015 (High-Performance-HMI: Farbe und
// Text nur für das Abnormale, das Normale schweigt; Hollifield et al., „The High Performance HMI Handbook“ 2008: ein Alarm verlangt
// eine Handlung — EEMUA 191: ≤ 1 Alarm je 10 min im Normalbetrieb, die Zeile steht nur, solange die Wunde offen ist)
const WUNDEN_BEFEHLE = new Set(["tausch", "studio", "bild", "schirm", "eval", "probe", "buch", "reload", "karte", "blick", "urteil", "lesen", "lies"]); // prettier-ignore
const WUNDE_STILL_MS = 120e3; // ein Gerät, dessen Stand so lange schweigt, hält kein Buch mehr (stamm/netz-p2p.js WERK_RAUM.fallMs)
// die Zeilen (rein): `blatt` das Wunden-Blatt, `baum` der Pfad des Rufers, `nerv` sein Nerv-Urteil { u, um }, `folge` das der Linie
function wundenZeilen(blatt, baum, nerv, folge, jetzt) {
    const z = [];
    const ich = blatt && blatt.baeume ? blatt.baeume[baum] : null;
    const offen = ich ? ich.offen : [];
    const eigen = [...offen.map((o) => o.d), ...(ich ? ich.gelandet.flatMap((g) => g.dateien) : [])];
    // (a) das Nerv-Rot des eigenen Baums: jede Zeile an einer eigenen Datei oder ohne Datei (die Zeile an fremder Datei trägt der Besitzer)
    if (nerv && nerv.u && Array.isArray(nerv.u.rot) && !nerv.u.laeuft)
        for (const x of nervZeilen(nerv.u))
            if (!nervDateien(x).length || nervEigen(x, eigen)) z.push(`${x.slice(0, 220)} · ${werkVor(nerv.um, jetzt)} (artifacts/glieder-lauf/nerv-letzt.json)`); // prettier-ignore
    // (b) das Buch, das ein anderer offen hält: ein anderer Baum am Gerät oder ein Arbeiter eines anderen Geräts
    const buecher = new Set(offen.map((o) => o.buch));
    const halter = new Map();
    for (const [p, B] of Object.entries((blatt && blatt.baeume) || {}))
        if (p !== baum) for (const o of B.offen) if (buecher.has(o.buch)) halter.set(o.buch, [...(halter.get(o.buch) || []), `${B.name}@${blatt.geraet}`]); // prettier-ignore
    for (const [g, F] of Object.entries((blatt && blatt.fremd) || {}))
        if (jetzt - F.gehoert < WUNDE_STILL_MS) for (const a of F.arbeiter) for (const b of a.buecher) if (buecher.has(b)) halter.set(b, [...(halter.get(b) || []), `${a.name}@${g}`]); // prettier-ignore
    for (const [b, wer] of halter) z.push(`BUCH ${b}: auch offen bei ${[...new Set(wer)].join(" · ")} (Hauptbuch)`);
    // (c) das Rot der Folge an einem eigenen Kopf: ihr Nerv-Urteil, je roter Zeile an einer Datei eines eigenen Kopfs
    if (folge && folge.u && Array.isArray(folge.u.rot) && ich)
        for (const x of nervZeilen(folge.u)) {
            const k = ich.gelandet.find((g) => nervEigen(x, g.dateien));
            if (k) z.push(`FOLGE ${x.slice(5, 220)} · an deinem Kopf ${k.h} · ${werkVor(folge.um, jetzt)} (${folge.datei})`);
        }
    // (c') die Wunde, die eine Folge (dieses oder eines anderen Geräts) an einem eigenen Kopf nannte (`wundenAmTaeter`)
    for (const w of (blatt && blatt.taeter) || [])
        if (path.resolve(w.baum).toLowerCase() === path.resolve(baum).toLowerCase())
            z.push(`FOLGE @${w.geraet}: ${w.zeile} · an deinem Kopf ${w.h} · ${werkVor(w.um, jetzt)} (getragen nach ${w.s} s)`);
    // (d) der Rückbau, BEVOR er entsteht: ein Stand, der eine Landung zurückdreht, und jede fremde Landung seit dem eigenen Stand
    for (const o of offen) {
        if (o.zurueck) z.push(`RÜCKBAU ${o.d}: dein Stand würde Landung ${o.zurueck.slice(0, 11)} zurückdrehen (Index oder Baum vor ihr)`); // prettier-ignore
        if (o.vor) z.push(`FREMD ${o.d}: Landung ${o.vor.h.slice(0, 11)} (${o.vor.wer}) seit deinem Stand — erst \`git pull --rebase origin welt\``); // prettier-ignore
    }
    // (e) die Seite der Tür hielt den Raum der Werkstatt nicht (der Wächter prüft es je Abgleich und tritt selbst neu bei, `raumWunde`):
    // die Kacheln standen leer, während jeder Stand „gesendet“ hieß — EINE Stunde lang vorn, dann Geschichte
    if (blatt && blatt.raum && jetzt - blatt.raum.um < WERK.arbeitMs) z.push(`WÄCHTER: ${blatt.raum.text} · ${werkVor(blatt.raum.um, jetzt)}`);
    // das Blatt selbst schweigt: der Wächter des Geräts steht nicht (dann sieht die Hand nichts — das ist selbst eine Wunde)
    if (!blatt) z.push("WÄCHTER: kein Wunden-Blatt am Gerät — `node scripts/werkbank.cjs buch` startet den Wächter");
    else if (jetzt - blatt.um > 3 * WERK.abgleichMs) z.push(`WÄCHTER: das Wunden-Blatt schweigt seit ${werkVor(blatt.um, jetzt).replace(/^vor /, "")} (${WERK_WUNDEN})`); // prettier-ignore
    // der Baum der Linie (die Welt der Tür, `blatt.linie`) ist kein Macher-Baum — der Wächter überspringt ihn gewollt (werk11: die Zeile
    // stand in jeder Antwort an den Meister, Falsch-Rot lehrt Weghören)
    else if (!ich && Object.keys(blatt.baeume).length && !(blatt.linie && path.resolve(blatt.linie).toLowerCase() === path.resolve(baum).toLowerCase())) z.push(`WÄCHTER: der Baum ${path.basename(baum)} steht nicht im Wunden-Blatt (regte sich nicht in der letzten Stunde, oder der Wächter sah ihn noch nicht)`); // prettier-ignore
    return z;
}
// DER WÄCHTER STIRBT NIE STUMM (werk11, 5.12.: sein Nachfolger starb 20:09 binnen 1 s, das Wunden-Blatt schwieg 23 min, jede Antwort
// nannte es nur): steht das Zeichen des Geräts (es lief hier schon ein Wächter) und lebt sein Prozess nicht, weckt die nächste Antwort
// der Werkbank ihn — aus dem Baum der Linie (`blatt.linie`, der Baum der Tür, ohne WIP), sonst aus diesem Baum, mit dem Dienst seines
// Zeichens; sein Log ist `artifacts/werkbank/buch-wache.log` jenes Baums. Ein Gerät ohne Zeichen bleibt ohne Wächter
function werkWacheWecken(linie) {
    let z;
    try {
        z = JSON.parse(fs.readFileSync(WERK_ZEICHEN, "utf8"));
    } catch {
        return null;
    }
    let lebt = true;
    try {
        process.kill(z.pid, 0);
    } catch (e) {
        lebt = !!(e && e.code === "EPERM"); // er lebt unter fremdem Recht
    }
    // DER ALTE WÄCHTER WIRD ABGELÖST, WO ER SICH NICHT SELBST ABLÖST (fluss 27; brief 2 6.12.: an OMEN und GTX suchte der alte Wächter
    // den neuen Code im falsch gelesenen Linien-Baum, beide riefen `buch` von Hand): trägt das Zeichen einen anderen Code als diese
    // Antwort UND als die Linie (der seltene Weg — erst dann ein git-Ruf), löst ihn die Antwort ab, aus dem Baum, der den Code der Linie
    // trägt: dem Baum der Linie im Blatt, sonst diesem, wenn er sauber auf der Linie steht (ein Macher-Baum mit WIP nie)
    if (lebt) {
        if (z.code === WERK_CODE || z.pid === process.pid) return null;
        const L = gitRuf("rev-parse", "origin/welt:scripts/werkbank.cjs").stdout.trim();
        if (!/^[0-9a-f]{40}$/.test(L) || z.code === L) return null;
        const traegt = (b) => gitRuf("hash-object", path.join(b, "scripts", "werkbank.cjs")).stdout.trim() === L;
        const sauber = () => WERK_CODE === L && gitRuf("rev-parse", "HEAD").stdout.trim() === gitRuf("rev-parse", "origin/welt").stdout.trim() && !gitRuf("status", "--porcelain", "--untracked-files=no").stdout.trim(); // prettier-ignore
        const von = linie && traegt(linie) ? path.resolve(linie) : sauber() ? root : null;
        if (!von) return null;
        fs.mkdirSync(path.join(von, "artifacts", "werkbank"), { recursive: true });
        const fd = fs.openSync(path.join(von, "artifacts", "werkbank", "buch-wache.log"), "a");
        const kind = werkWacheStarte(path.join(von, "scripts", "werkbank.cjs"), z.broker || werkBroker(), [fd, fd]);
        try {
            process.kill(z.pid);
        } catch {
            /* schon fort oder fremdes Recht */
        }
        return { alt: z.pid, pid: kind.pid, baum: path.basename(von) };
    }
    const baum = linie && fs.existsSync(path.join(linie, "scripts", "werkbank.cjs")) ? path.resolve(linie) : root;
    fs.mkdirSync(path.join(baum, "artifacts", "werkbank"), { recursive: true });
    const fd = fs.openSync(path.join(baum, "artifacts", "werkbank", "buch-wache.log"), "a");
    const kind = werkWacheStarte(path.join(baum, "scripts", "werkbank.cjs"), z.broker || werkBroker(), [fd, fd]);
    return { tot: z.pid, pid: kind.pid, baum: path.basename(baum) };
}
function wundenKopf() {
    const t0 = process.hrtime.bigint();
    const json = (p) => {
        try {
            return { u: JSON.parse(fs.readFileSync(p, "utf8")), um: fs.statSync(p).mtimeMs };
        } catch {
            return null;
        }
    };
    const blatt = (json(WERK_WUNDEN) || {}).u || null;
    const baum = path.resolve(root);
    const nerv = json(path.join(baum, "artifacts", "glieder-lauf", "nerv-letzt.json"));
    const linie = blatt && blatt.linie && path.resolve(blatt.linie) !== baum ? path.join(blatt.linie, "artifacts", "glieder-lauf", "nerv-letzt.json") : null; // prettier-ignore
    const folge = linie ? Object.assign(json(linie) || {}, { datei: linie }) : null;
    let z = wundenZeilen(blatt, baum, nerv, folge, Date.now());
    const geweckt = process.env.CI ? null : werkWacheWecken(blatt && blatt.linie);
    if (geweckt) z = [geweckt.alt ? `WÄCHTER: trug alten Code (pid ${geweckt.alt}) — abgelöst aus ${geweckt.baum} (pid ${geweckt.pid}), ohne Hand-Griff` : `WÄCHTER: lag tot (pid ${geweckt.tot}) — geweckt aus ${geweckt.baum} (pid ${geweckt.pid}); das Blatt steht nach seinem ersten Abgleich`, ...z.filter((x) => !/^WÄCHTER:/.test(x))]; // prettier-ignore
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    if (process.env.WERK_WUNDEN_MS) console.log(`WUNDEN-KOPF ${ms.toFixed(1)} ms · ${z.length} Zeilen`);
    if (!z.length) return;
    console.log(`WUNDEN ${z.length} · ${path.basename(baum)}${blatt ? ` · Blatt ${werkVor(blatt.um, Date.now())}` : ""}`);
    // ein Vermerk heißt nie ROT/❌ (scripts/lib/urteil-zeile.cjs): die Wunde ist nicht das Urteil DIESES Befehls
    for (const x of z) console.log("  " + x.replace(/[❌⛔]\s*/g, "").replace(/(?<![A-Za-zÄÖÜäöüß])ROT(?![A-Za-zÄÖÜäöüß])/g, "rot")); // prettier-ignore
    console.log("");
}

// DER HAKEN SETZT SICH SELBST (Koordinator 4.12. Kopf 12): `start`, `folge` und `reflex` setzen `core.hooksPath` auf scripts/hooks,
// wenn der Klon keinen trägt (alle Arbeitsbäume eines Klons erben ihn), und sagen es in EINER Zeile; ein anderer Pfad bleibt, beim Namen
function hakenSetzen() {
    const ist = gitRuf("config", "--get", "core.hooksPath").stdout.trim();
    if (ist === "scripts/hooks") return;
    if (ist) return console.log(`HAKEN: core.hooksPath steht auf „${ist}“ — der Takt im Schub (scripts/hooks/pre-push) bleibt aus`);
    const g = gitRuf("config", "core.hooksPath", "scripts/hooks");
    console.log(g.status === 0 ? "HAKEN: core.hooksPath = scripts/hooks gesetzt — ein Schub auf welt fährt ab jetzt den Takt (scripts/hooks/pre-push: Prettier, node --check, Lint, Atlas)" : `HAKEN: core.hooksPath nicht gesetzt — ${gitZeile(g)}`); // prettier-ignore
}
hauptLauf(async () => {
    const cmd = argv[0];
    if (["start", "folge", "reflex"].includes(cmd) && !SELBST) hakenSetzen();
    // DER WUNDEN-KOPF: jede Antwort an einen Autor beginnt mit seinen offenen Wunden (nie am Wächter selbst, nie im Selbsttest)
    if (WUNDEN_BEFEHLE.has(cmd) && !SELBST && !hat("wache")) wundenKopf();
    // DIE STEHENDE WELT DES GERÄTS (Meister 23:38): die Folge schreibt den Port der Welt, der sie folgt, an DIE Stelle, an der der Haken
    // ihn liest (`git config werkbank.welt`, neben core.hooksPath, alle Bäume des Klons) — nie ein fester Port im Haken
    if (cmd === "folge" && !SELBST) gitRuf("config", "werkbank.welt", String(PORT));
    if (cmd === "start" && SELBST) return selbsttestEnde(profilVorStartSelbsttest(), "die Übergabe fasst das Profil des lebenden Browsers nie an (Preferences byte-gleich, Sessions bleibt, serieNeu aus der alten Tür); der Start räumt die alte Sitzung"); // prettier-ignore
    if (cmd === "start") return starte();
    // der Autor des Akts (die EINE Tür): `--autor`, `WERKBANK_AUTOR`, die Folge heißt sonst „folge“ — kein Ruf ohne Namen
    if (cmd === "folge" && !process.env.WERKBANK_AUTOR) process.env.WERKBANK_AUTOR = "folge";
    // DER NAME IST PFLICHT, wer eine OFFENE Welt beim Port ruft (3.12.: die Akte am Meister hießen „unbenannt“ — welt-boot
    // `werkbankAutor` fiel still auf das Wort zurück, kein Macher setzte ihn): ohne `--autor`/`WERKBANK_AUTOR` hält der Ruf vor
    // dem ersten Griff. Frei: die eigene Welt (`--eigen`, das Tor der Gates ruft über WERKBANK_PORT), der Selbsttest, CI
    const autor = opt("--autor", process.env.WERKBANK_AUTOR || "");
    if (argv.includes("--port") && !hat("eigen") && !SELBST && !process.env.CI && !["start", "abdruck", "wer", "ziel", "urteil"].includes(cmd) && (!autor || autor === "unbenannt"))
        throw new Error(`${cmd}: der Rufer trägt keinen Namen — \`--autor <name>\` oder WERKBANK_AUTOR=<name> (dein Präfix auf der Linie: leib, wege, holz, karte …); die Welt bleibt unberührt`); // prettier-ignore
    const a = argv.slice(1).filter((x, i, arr) => !x.startsWith("--") && !(i > 0 && arr[i - 1].startsWith("--")));
    let o;
    // DER STUDIO-GRIFF (`studioBefehl`): die leichte Seite eines Studios ohne Welt — der Werktisch; die Welt ist die Abnahme
    if (cmd === "studio" && SELBST) return selbsttestEnde(studioSelbsttest(), "der Studio-Griff nimmt nur Namen unter worlds/ mit index.html (kein Pfad hinaus, kein leerer), sieht die geänderte, verschwundene und entstandene Datei, nie die gleiche, und fährt EINEN Zug erst nach 150 ms Ruhe; Sichten und Maß lesen sich, ROT außerhalb des Bands"); // prettier-ignore
    if (cmd === "studio") return hat("halter") ? studioHalter() : studioBefehl(a);
    // DAS HAUPTBUCH DER WERKSTATT (`buchBefehl`): die Tabelle aus der lebenden Welt; `--wache` ist der Wächter des Geräts
    if (cmd === "buch" && SELBST) return selbsttestEnde([...raumUrteilSelbsttest(), ...(await werkOffenSelbsttest())], "offen ist nur die ungelandete eigene Änderung (rebast auf FETCH_HEAD bei altem origin/welt: nur die eigene Datei; ein checkout über fremde Landungen: nichts; derselbe ungelandete Schnitt in zwei Bäumen: beide); der Wächter erkennt die Seite ohne Raum (Profil gelöscht, Wunsch ohne Sockel, dem Dienst unbekannt) als Wunde mit Neu-Beitritt, den ringenden Sockel als Wort ohne Eingriff, die haltende Seite als still; ein gelandeter Macher reist als „beendet · Kopf“, ein 10 min stiller als „still“, nie als Arbeiter, ein frischer Checkout nie als beendet"); // prettier-ignore
    if (cmd === "buch") return hat("wache") ? buchWache() : buchBefehl();
    // DER BRIEF ALS GRIFF (scripts/lib/brief.cjs, brief1 5.12.): der stehende Teil eines Briefs aus den Quellen, die fünf Fächer leer
    if (cmd === "brief") {
        if (hat("blaetter")) gitRuf("config", "werkbank.blaetter", String(opt("--blaetter", "")).replace(/\\/g, "/"));
        const tuer = hat("port") ? PORT : 0; // ohne `--port` die stehende Welt des Geräts (git config werkbank.welt)
        const lies = (port, code, ms) => werkbankRuf(port, "/lesen", { code }, AbortSignal.timeout(ms));
        const ctx = { root, baum: opt("--baum", ""), blaetter: opt("--blaetter", ""), port: tuer, lies, wundenBlatt: WERK_WUNDEN, wundenZeilen, nervEigen, werkVor, leiterWort: LEITER_WORT }; // prettier-ignore
        return console.log(await require("./lib/brief.cjs").brief(a[0], ctx));
    }
    // DER IPERKA-STAND (scripts/lib/schritt.cjs): `schritt <I|P|E|R|K|A> "<zeile>"` nennt der Tür den Übergang, `schritt --an <autor>
    // "<zeile>"` legt dem Macher eine Zeile vor seine nächste Antwort, `schritte` druckt alle Macher des Geräts (`/akt` → `schritte`)
    if (cmd === "schritt" && SELBST) return selbsttestEnde(require("./lib/schritt.cjs").schrittSelbsttest(), "der erste Zug nach E ist R, drei Züge ohne Ziel stellen A? mit EINER Zeile, ein Zug ohne Ruf bleibt ?, die Zeile des Koordinators kommt genau einmal, ein Schritt über dem Doppelten des Tages-Medians trägt lang"); // prettier-ignore
    // DER HAUSHALT (brief2 6.12.): `haushalt` die Tafel aller Geräte aus dem Blatt des Wächters; `haushalt eiche <prozent> <hh:mm>` EIN
    // Akt je Fenster mit den zwei Zahlen der App des Kontos — Reset und „USD je Prozent“, danach zählt das System allein (die Eichung
    // reist im Stand des Wächters zu allen Geräten)
    if (cmd === "haushalt") {
        const HL = require("./lib/haushalt.cjs");
        if (SELBST) return selbsttestEnde(HL.haushaltSelbsttest(), "eine Antwort wiegt in USD nach der Preisliste (Cache-Lesen, Cache-Schreiben 5 min/1 h, Ausgabe), Zeilen ohne Antwort und synthetische zählen nicht, das Fenster endet am geeichten Reset und beginnt danach mit der ersten Antwort, der Platz für Macher rechnet aus dem Drittel des Geräts"); // prettier-ignore
        const blatt = werkJson(WERK_HAUSHALT);
        if (argv[1] === "eiche") {
            const p = Number(String(argv[2] || "").replace(",", "."));
            const m = /^(\d{1,2}):(\d{2})$/.exec(String(argv[3] || ""));
            if (!(p > 0 && p <= 100) || !m) throw new Error("haushalt eiche <prozent 1–100> <hh:mm des Resets> — die zwei Zahlen der App des Kontos");
            const jetzt = Date.now();
            const d = new Date(jetzt);
            d.setHours(+m[1], +m[2], 0, 0);
            const reset = d.getTime() > jetzt ? d.getTime() : d.getTime() + 24 * 3600e3;
            if (reset - jetzt > HL.HAUSHALT.fensterMs) throw new Error(`haushalt eiche: der Reset ${argv[3]} liegt mehr als 5 h vorn`);
            const ich = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
            const eigen = HL.haushaltLeser().lies(jetzt, { reset }).usd;
            const fremd = Object.entries((blatt && blatt.geraete) || {}).filter(([g, G]) => g !== ich && G && Number.isFinite(G.usd)).reduce((s, [, G]) => s + G.usd, 0); // prettier-ignore
            const eiche = { um: jetzt, von: ich, prozent: p, reset, usdAlle: +(eigen + fremd).toFixed(3) };
            fs.writeFileSync(WERK_EICHE, JSON.stringify(eiche));
            console.log(`HAUSHALT GEEICHT: ${p} % bei ${HL.usdText(eiche.usdAlle)} aller Geräte (dieses ${HL.usdText(eigen)}) → 1 % ≈ ${HL.usdText(eiche.usdAlle / p)} · Reset ${argv[3]} — der Wächter trägt es ab seinem nächsten Abgleich zu allen Geräten`); // prettier-ignore
            return null;
        }
        return console.log(HL.haushaltTafel(blatt, Date.now()).join("\n"));
    }
    if (cmd === "schritt" || cmd === "schritte") {
        const tuer = hat("port") ? PORT : Number(gitRuf("config", "--get", "werkbank.welt").stdout.trim()) || PORT;
        const S = require("./lib/schritt.cjs");
        if (cmd === "schritte") return console.log(S.schritteTafel((await werkbankRuf(tuer, "/akt")).schritte));
        if (!autor) throw new Error("schritt: WERKBANK_AUTOR=<name> — der Stand gehört einem Macher");
        const an = opt("--an", "");
        const o = await werkbankRuf(tuer, "/schritt", an ? { an, zeile: a[0] || "" } : { buchstabe: a[0], zeile: a[1] || "" });
        if (o.fehler) throw new Error(o.fehler);
        return console.log(an ? `SCHRITT: an ${o.gelegt} gelegt — vorn in seiner nächsten Antwort` : S.schritteTafel({ [autor]: o.schritt }).split("\n").slice(1).join("\n").trim()); // prettier-ignore
    }
    // DER VERTRAGS-AKT EINES KERNS in einem Griff (`kopfBefehl`): Goldens und Umschlag prägen, die geänderten Fälle beim Namen
    if (cmd === "kopf") return kopfBefehl(a);
    // DER ABDRUCK (w28-funktion-welt): ohne laufende Werkbank — er bootet seine eigene Null-Welt
    if (cmd === "abdruck") return abdruckBefehl();
    // DIE OFFENE WELT FOLGT DEM MAIN (welt-folgt-main-1): die Schleife neben der laufenden Werkbank
    if (cmd === "folge") return folgeBefehl();
    // DER GRIFF DES MACHERS (`landeBefehl`): EIN Akt vom Index bis welt
    if (cmd === "lande" && SELBST) return selbsttestEnde(landeSelbsttest(), "die Basis des Machers ist der älteste Stand seiner Sitzung (über ein reset hinweg), eigene Köpfe nennt sein Reflog, eine fremde zurückgenommene Zeile steht mit Datei · Kopf · Autor (--nimmt nimmt sie), ein Betreff ohne Zahl, mit Siegel-Wort oder Batterie-Marke fällt; ein rotes Glied ist eigen, wenn die Linie es grün trägt oder der Kopf einen neuen roten Satz trägt");
    if (cmd === "lande") return landeBefehl();
    // DIE TÜR ÜBERGIBT SICH (`uebergabe --port P`): ihr Nachfolger mit dem neuen Code übernimmt den lebenden Browser, die Welt lädt nicht
    if (cmd === "uebergabe") return console.log(await tuerUebergeben());
    // DAS URTEIL DER WELT JE KOPF (`urteilBefehl`): was die Folge beim Tausch dieses Kopfs spürte, zurück an den Autor
    if (cmd === "urteil") return urteilBefehl(a[0]);
    // DER NERV: `nerv [a,b|lerne]` feuert die berührten Glieder der Statik und spricht ihr Rot in die offene Welt
    // `nerv --selbsttest` (fluss 24): bis hier überlas der Nerv den Schalter und feuerte echt — der Läufer aller Glieder und zwei fremde
    // ROT-Zeilen im Bruch-Buch der Meister-Welt. Jetzt: die reinen Glieder des Nervs ohne Port, und die Schranke jedes Selbsttests
    if (cmd === "nerv" && SELBST) return selbsttestEnde(await nervSelbsttest(), "der Nerv malt seinen Streifen nur an eigene Bücher, nennt Autor und Baum, und ein Selbsttest erreicht keine lebende Tür (die Schranke in werkbankRuf fällt vor dem ersten Byte, die eigene Attrappe antwortet)"); // prettier-ignore
    if (cmd === "nerv") return nervBefehl(a[0] && !String(a[0]).startsWith("--") ? a[0] : "");
    // DER REFLEX OHNE WELT (koordinator 4.12.: kein Macher fährt mehr `check:vorab` ganz — 1,8 GB Spitze, Minuten): dieselbe Wahl wie am
    // Tausch (`reflexPlan`: die Glieder der Vorab-Statik, deren Feld die Bücher berührt, ein Selbsttest nur an seinem Prüfer), binnen
    // REFLEX.fristMs; ohne Bücher die geänderten des Baums. Rot = Exit 1
    if (cmd === "reflex") {
        const dateien = a.length ? a : [...gitText("diff", "--name-only", "HEAD").split("\n"), ...gitText("ls-files", "-o", "--exclude-standard").split("\n")].filter(Boolean); // prettier-ignore
        if (!dateien.length) return console.log("REFLEX: kein Buch bewegt — nichts zu prüfen");
        const reflex = reflexStart(dateien);
        reflex.was = `ohne Welt (${dateien.length} Bücher)`;
        const r = await reflex.bericht;
        if (r.rot.length) process.exitCode = 1;
        return;
    }
    // DIE TAFEL DER SPROSSEN: nur, was die Gesetze selbst sagen — der Stand (`_sprossenStand`, stamm/dienst.js `_sprosse`) und ihre
    // Zeilen im Bruch-Buch; kein Mess-Code. Eine Sprosse, deren Gesetz noch nicht sprach (kein Fall, kein Takt), steht nicht da
    // DIE SPROSSEN AM BUCH (`karte --buch <datei>`, ohne Welt): je Sprosse, die das Buch trägt (Gesetz-Zeile `_sprosse`) oder deren Front
    // es nennt, die Maß-Namen, die ihr Gesetz tragen muss — gelesen aus der EINEN Wortliste der Punkte-Maschine (`plan/worte.json`, von
    // `punkte.cjs worte` aus dem Richter der Karte 2), nie eine zweite; je Wort, ob das Buch es schon schreibt. So weiß der Macher vor dem
    // ersten Tausch, welches Wort seiner Sprosse fehlt
    // DER BLICK DES SPIELERS (`blickBefehl`): der Frame der Welt mit bekannter Kamera, erst wenn sie steht. Der frühere Blick ohne Akt
    // (Bildschirm-Abzug über den DevTools-Port, ohne Pose und ohne `_weltOffen`) fiel als Befehl — er bleibt allein der Bild-Posten der
    // Folge (`blickNehmen`), dessen Bild ein Urteil ohne Namen sieht, nie ein Befund des Machers
    if (cmd === "blick" && SELBST) return selbsttestEnde(blickSelbsttest(), "der Blick gibt kein Bild, solange ein Feld von _weltOffen() offen ist (die Felder beim Namen), ein Bild nur aus der stehenden Welt, und sein Code liest sich"); // prettier-ignore
    if (cmd === "blick") return blickBefehl();
    if (cmd === "karte" && hat("buch")) {
        const d = String(opt("--buch", "")).replace(/\\/g, "/");
        if (!d) throw new Error("karte --buch <datei>: welches Buch?");
        const K = karteStand();
        const W = K.lies("plan/worte.json");
        if (!W) throw new Error(`karte --buch: ${K.ref} trägt plan/worte.json nicht — die Wortliste der Punkte-Maschine fehlt`);
        let text = "";
        try {
            text = fs.readFileSync(path.join(root, d), "utf8");
        } catch {
            throw new Error(`karte --buch: das Buch ${d} liegt nicht im Baum`);
        }
        const { gesetz, front } = leiternAmBuch(d, K.fronten);
        const je = new Map(W.sprossen.map((s) => [`${s.leiter}#${s.n}`, s]));
        const ziele = [...gesetz.map((x) => ({ l: x.l, n: x.n, wo: `Gesetz-Zeile :${x.zeile}` })), ...front.map((f) => ({ l: f.l, n: f.front, wo: "Wort der Front" }))];
        console.log(`KARTE AM BUCH ${d} (Stand ${K.ref} vor ${K.alterMin ?? "?"} min, Wortliste ${W.sprossen.length} Sprossen): ${ziele.length} Sprossen`);
        for (const z of ziele.filter((z, i, a) => a.findIndex((y) => y.l === z.l && y.n === z.n) === i)) {
            const s = je.get(`${z.l}#${z.n}`);
            const worte = s ? s.woerter.map((w) => `${text.includes(w.wort) ? "trägt" : "FEHLT"} ${w.wort} (${w.richtung} ${w.soll}${w.einheit ? " " + w.einheit : ""})`) : [];
            console.log(`  ${z.l} S${z.n} (${z.wo}): ${!s ? "nicht in der Wortliste" : worte.length ? worte.join(" · ") : `kein eindeutiges Maß — ${s.grund || "der Richter nennt keins"}`}`);
        }
        return;
    }
    if (cmd === "karte") {
        const t = await nebenRuf(
            "const S = r._sprossenStand || new Map(); const jetzt = r.state.spielZeit; return { sprossen: [...S].map(([id, s]) => ({ id, ...s, seitS: Math.round(jetzt - s.seit) })), bruch: __bruchZeilen().filter((z) => z.startsWith('SPROSSE ') || z.startsWith('TÜR:') || z.includes('FOLGE HÄLT')), sprosse: typeof r._sprosse };"
        );
        const k = t && t.ergebnis;
        if (!k) throw new Error(`karte: die offene Welt an Port ${PORT} antwortet nicht — ${String((t && t.fehler) || "leer").slice(0, 200)}`);
        if (k.sprosse !== "function") throw new Error("karte: die Welt trägt `_sprosse` nicht (stamm/dienst.js) — kein Gesetz kann seine Sprosse nennen");
        console.log(`KARTE an Port ${PORT}: ${k.sprossen.length} Sprossen sprechen aus ihrem Gesetz`);
        // DER KOPF DER WELT gegen die Linie (`/akt` welt): wie weit die Welt hinter origin/welt steht, in Köpfen
        const weltKopf = (await rufe("/akt").catch(() => ({}))).welt;
        gitRuf("fetch", "-q", "origin", "welt");
        const linie = gitRuf("rev-parse", "-q", "--verify", "origin/welt").stdout.trim();
        const hinter = weltKopf && linie ? gitRuf("rev-list", "--count", `${weltKopf}..${linie}`).stdout.trim() : "";
        console.log(`  WELT an ${weltKopf ? weltKopf.slice(0, 8) : "? (die Werkbank führt ihren Kopf erst nach dem Neustart)"}, Linie an ${linie.slice(0, 8)}${hinter !== "" ? `, ${hinter} Köpfe hinter` : ""}`);
        for (const s of k.sprossen) {
            const m = s.masse.map((x) => `${x.wort} ${x.wert === null ? "ohne Zahl" : x.wert} (${x.richtung} ${x.soll})`).join(" · ");
            const akt = s.akt ? ` · Akt ${s.akt.nr} ${s.akt.autor} ${String(s.akt.was).slice(0, 40)}` : "";
            console.log(`  ${s.schweigt ? "STILL" : s.rot.length ? "ROT " : "GRÜN"} ${s.id}: ${m}${s.wo ? " · am Ort " + s.wo : ""}${s.schweigt ? " · " + s.schweigt : s.orte > 1 ? " · schlechtester von " + s.orte + " Orten" : s.raum === "ort" && s.orte === 1 ? " · 1 Ort (die Mindestzahl hält das Buch)" : ""} · so seit ${s.seitS} s${akt}`);
        }
        for (const z of k.bruch) console.log("  BRUCH-BUCH: " + z.slice(0, 300));
        return endeMit("", !k.sprossen.some((s) => s.rot.length));
    }
    // WER: die verbundenen Macher, erkannt aus der Linie (`macherDerLinie`) und der Tür der offenen Welt (`/akt`: frei, kein Akt) —
    // Name · Gerät · Bereich · letzter Schub · letzter Akt · Ziel · still seit; die Gäste der Sitzung, wenn die Tür binnen 1,5 s frei ist
    if (cmd === "wer") {
        if (!process.env.WERKBANK_AUTOR) process.env.WERKBANK_AUTOR = "wer"; // der Blick auf die Gäste ist ein Akt beim Namen
        const L = MACHER_LINIE;
        const macher = macherDerLinie();
        const tuer = await rufe("/akt").catch((e) => ({ fehler: e.message }));
        const je = tuer.je || null;
        const gast = await werkbankRuf(PORT, "/lesen", { code: "const P = r.state.p2p && r.state.p2p.peers; return P ? [...P].map(([id, e]) => ({ id: String(id).slice(0, 10), name: e.soulName || e.avatarName || null, rolle: e.worldRole, regtS: e.lastMovedAt ? Math.round((performance.now() - e.lastMovedAt) / 1000) : null })) : [];" }, AbortSignal.timeout(1500)).catch(() => null); // prettier-ignore
        const min = (ms) => Math.round((Date.now() - ms) / 60000);
        console.log(`WER an der Linie ${L.von} (Schub binnen ${L.aktivH} h) und an der Tür :${PORT}: ${macher.length} Macher beim Namen`);
        for (const k of macher.sort((a, b) => a.vorMin - b.vorMin)) {
            const akt = je && je[k.name];
            const imGang = [tuer.halter, ...(tuer.reihe || [])].find((x) => x && x.autor === k.name);
            const geraet = akt || imGang ? `Tür :${PORT}` : `fern (kein Akt an der Tür :${PORT}${je ? "" : " seit ihrem Start lesbar"})`;
            const bereich = [...k.buecher].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([d, n]) => `${d} ${n}`).join(", ");
            const aktText = akt ? `Akt ${akt.nr} ${akt.was} vor ${min(akt.seit)} min` : imGang ? `Akt ${imGang.nr} ${imGang.was} jetzt` : "—";
            const still = Math.min(k.vorMin, akt ? min(akt.seit) : Infinity, imGang ? 0 : Infinity);
            console.log(`  ${k.name} · ${geraet} · Bereich ${bereich} · Schub vor ${k.vorMin} min „${k.betreff.slice(k.name.length + 2, k.name.length + 92)}“ · ${aktText} · Ziel ${k.ziel ? k.ziel.l + (k.ziel.n ? " S" + k.ziel.n : "") : "—"}${still > L.stillMin ? ` · STILL seit ${still} min` : ""}`); // prettier-ignore
        }
        const ohne = Object.keys(je || {}).filter((n) => !macher.some((k) => k.name === n));
        if (ohne.length) console.log(`  an der Tür ohne Schub auf der Linie: ${ohne.map((n) => `${n} (Akt ${je[n].nr}, vor ${min(je[n].seit)} min)`).join(" · ")}`); // prettier-ignore
        if (!je) console.log(`  die Tür :${PORT} führt ihr Gedächtnis je Autor erst nach dem Neustart ihrer Werkbank — jetzt: ${tuer.halter ? `Akt ${tuer.halter.nr} ${tuer.halter.autor} · ${tuer.halter.was}` : "frei"}, Reihe ${(tuer.reihe || []).length}`); // prettier-ignore
        const g = gast && gast.ergebnis;
        console.log(g ? `  Gäste der Sitzung: ${g.length ? g.map((x) => `${x.id} ${x.name || "ohne Namen"} (${x.rolle || "?"}, regte sich vor ${x.regtS ?? "?"} s)`).join(" · ") : "keine"}` : `  Gäste der Sitzung: nicht gelesen — die Tür hält einen Akt (${tuer.halter ? tuer.halter.autor + " · " + tuer.halter.was : "?"})`); // prettier-ignore
        return;
    }
    // ZIEL: die nächste offene Front im Bereich des Machers (`frontBereich`), mit ihrem Wort; die Front im letzten Betreff eines
    // ANDEREN Machers ist vergeben, die im eigenen läuft und kommt zuerst
    if (cmd === "ziel") {
        const wer = opt("--autor", process.env.WERKBANK_AUTOR || "");
        if (!wer) throw new Error("ziel: `--autor <name>` (dein Präfix auf der Linie)");
        const macher = macherDerLinie();
        if (!macher.some((k) => k.name === wer)) throw new Error(`ziel: „${wer}“ schob binnen ${MACHER_LINIE.aktivH} h nicht auf ${MACHER_LINIE.von} — kein Bereich erkannt (Macher: ${macher.map((k) => k.name).join(", ")})`); // prettier-ignore
        const fronten = frontenLesen();
        const je = fronten.map((f) => ({ f, b: frontBereich(f, macher) }));
        const vergeben = new Map(macher.filter((k) => k.ziel && k.name !== wer).map((k) => [k.ziel.l, k.name]));
        const eigen = macher.find((k) => k.name === wer);
        const meine = je.filter((x) => x.b.macher === wer && !vergeben.has(x.f.l));
        const z = meine.find((x) => eigen.ziel && x.f.l === eigen.ziel.l) || meine[0];
        const zahl = (m) => je.filter((x) => x.b.macher === m).length;
        console.log(`FRONTEN mit Bereich ${je.filter((x) => x.b.macher).length} von ${fronten.length} (${macher.map((k) => `${k.name} ${zahl(k.name)}`).join(", ")}) · ohne Buch im Wort ${je.filter((x) => !x.b.macher && !x.b.buecher.length).length} · Buch ohne Macher ${je.filter((x) => !x.b.macher && x.b.buecher.length).length}`); // prettier-ignore
        if (!z) return endeMit(`ZIEL für ${wer}: keine offene Front in deinem Bereich (${zahl(wer)} erkannt, vergeben an andere: ${[...vergeben].map(([l, m]) => l + " → " + m).join(", ") || "keine"})`, false); // prettier-ignore
        const f = z.f;
        // das Wort der Front trägt ihr Urteil (ROT/GRÜN): hier ist es ein Auftrag, kein Urteil dieses Befehls — klein geschrieben
        const klein = (s) => String(s || "").replace(/(ROT|GRÜN)(?![a-zäöü])/g, (w) => w.toLowerCase());
        console.log(`ZIEL für ${wer}${eigen.ziel && f.l === eigen.ziel.l ? " (läuft, dein letzter Schub)" : ""}: ${f.l} S${f.front} · gebucht ${f.heute} von ${f.n} · Ursache ${klein(f.ursache)}`); // prettier-ignore
        console.log(`  Wort: ${klein(f.wert) || "—"}`);
        console.log(`  Bereich: ${z.b.warum}${z.b.buecher.length ? " · Bücher " + z.b.buecher.join(", ") : ""} · weitere offen in deinem Bereich: ${meine.length - 1}`); // prettier-ignore
        return;
    }
    if (cmd === "status") o = await rufe("/status");
    else if (cmd === "umstellen") {
        // die Stelle fällt schon am Rufer (wie `bild`): ohne `--ort` sind x und z Zahlen. „umstellen stadt-voll“ (das `--ort` vergessen)
        // setzte den Spieler an NaN NaN — die Seite hing 600 s („Messort NaN NaN: der Ring 4“) und stand danach nie (Meister 4.12., dreimal)
        if (opt("--ort") == null && !([0, 1].every((i) => a[i] != null && Number.isFinite(Number(a[i])))))
            throw new Error("umstellen: der Ort fehlt oder ist keine Zahl (" + a.slice(0, 2).join(" ") + ") — `umstellen <x> <z>` oder `umstellen --ort <id>`; die Welt bleibt unberührt");
        o = await umstellen({ x: a[0], z: a[1], ort: opt("--ort"), pose: opt("--pose"), sicht: opt("--sicht") });
    }
    else if (cmd === "bild" && SELBST) {
        selbsttestEnde(boeSelbsttest(), "die Zeit-Linse (`--zeit`) misst ΔY² im Nah-Feld, nennt die Böe der Mess-Wiese GRÜN, Wind 0 am Rausch-Boden, einen Sinus je Schicht an der Laufzeit und ein Bild ohne Nah-Feld beim Namen ROT; das Ende des Befehls nennt die Zeit eines Orts unter `zeit` ROT beim Namen");
        // DIE BILD-LINSEN (w28-linse-wahr): Leib vor der Linse, leeres Ziel, Inhalt des Orts, Leinwand, der Punkt, der durchfällt, die Ratsche,
        // der Leib ganz (leib-nah-ganz)
        selbsttestEnde(await AA.bildLinsenSelbsttest(), "die Bild-Linsen nennen den Leib vor der Linse, das leere Ziel, Gras in Magenta, die hochgerechnete Leinwand, den Fuß unter dem Bild, den Baum des Samens ohne Stufe, den Baum, der nach dem Sprung im Saum seines Orts fällt, und den nahen Leib ohne sein Teil ROT beim Namen, jede Mutante von main besteht nicht");
        selbsttestEnde(await SP.fensterSelbsttest(), "`/fenster` antwortet am gleichen Fenster ohne Takt, auch wenn die Welt nicht steht, und lässt sie nach einem Wechsel des Schirms an ihm leben; die Mutanten (main 01a6714a, der Stand vor w28-probe-schirm) bestehen nicht");
        process.exit(0);
    } else if (cmd === "bild" && opt("--portraet") != null) o = await portraet(opt("--portraet"));
    else if (cmd === "bild") {
        // die Pose fällt schon am Rufer (er trägt das Werkzeug seines Baums, die offene Welt das ihres Starts): ohne `--gesicht`/`--arm`
        // sind Ort und Ziel in x und z Zahlen, die Höhen genannt
        if (opt("--gesicht") == null && opt("--arm") == null && !([0, 2, 3, 5].every((i) => a[i] != null && Number.isFinite(Number(a[i]))) && a[1] != null && a[4] != null))
            throw new Error("bild: die Pose fehlt oder ist keine Zahl (" + a.slice(0, 6).join(" ") + ") — `bild px py pz lx ly lz` oder `--gesicht`/`--arm`; die Welt bleibt unberührt");
        o = await rufe("/bild", bildLast(a));
    } else if (cmd === "methode")
        o = await rufe("/methode", { name: a[0], terrain: hat("terrain"), quelle: opt("--quelle") });
    else if (cmd === "tausch" && SELBST) {
        // DER REFLEX AM TAUSCH ohne Welt: die Wahl der Glieder (Feld, Zeit, Lint und Format des Buchs allein), die gekippten Sprossen,
        // und an der echten Kette: die vier Klassen vom 4.12. (P-Ferne, WANDUHR, Schwere als Literal, Golden) stehen am Tausch ihres Buchs
        const f = [];
        const soll = (ist, s, was) => JSON.stringify(ist) === JSON.stringify(s) || f.push(`${was}: ${JSON.stringify(ist)}, Soll ${JSON.stringify(s)}`);
        const sk = { "check:vorab": "node --check a.js && node scripts/x.cjs && node scripts/lang.cjs && node scripts/frei.cjs", lint: "eslint stamm a.js" };
        const rx = { "node --check a.js": "liest: a.js", "node scripts/x.cjs": "liest: stamm/", "node scripts/lang.cjs": "liest: stamm/", "eslint stamm a.js": "liest: stamm/ a.js" }; // prettier-ignore
        const p = reflexPlan(["stamm/b.js"], sk, rx, { "node scripts/lang.cjs": 30000 }, 12000);
        soll(p.kurz, ["eslint stamm/b.js", "prettier --check stamm/b.js", "node scripts/x.cjs", "node scripts/frei.cjs"], "das Buch des Stamms feuert sein Feld, das Glied ohne Feld, Lint und Format des Buchs allein");
        soll(p.lang, ["node scripts/lang.cjs"], "das lange Glied steht bei den langen");
        soll(reflexPlan(["b.json"], sk, rx, {}, 12000).kurz, ["node scripts/frei.cjs"], "ein Blatt ohne Feld: nur das Glied, das git fragt");
        // eslint nur über die Bücher der Liste des Lint-Glieds: ein Node-Buch (scripts/) und ein Kern außerhalb der Liste nie (OMEN A 4.12.)
        soll(reflexPlan(["stamm/b.js", "scripts/lib/c.cjs", "stadt-core.js", "a.js"], sk, rx, {}, 12000).kurz[0], "eslint stamm/b.js a.js", "eslint nur über die Liste des Lint-Glieds"); // prettier-ignore
        soll(sprossenWechsel([["a S1", ""], ["b S2", ""]], [["a S1", "x"], ["b S2", ""], ["c S1", ""]]), ["SPROSSE a S1: GRÜN → ROT (x)", "SPROSSE c S1: ohne Zeile → GRÜN"], "die gekippten Sprossen"); // prettier-ignore
        const pkg = jsonLesen("package.json");
        const echt = (d) => reflexPlan([d], pkg.scripts, pkg.reflexe, {}, Infinity).kurz.map(gliedName);
        for (const [d, g, klasse] of [
            ["stamm/vegetation-wiese.js", "diag-profiband --nur-wiese", "P-Ferne"],
            ["stamm/kreatur-fauna.js", "diag-wetter-wache --quelle", "WANDUHR"],
            ["stamm/kreatur-fauna.js", "diag-pipeline-constitution", "Schwere als Literal"],
            ["fachwerk-core.js", "diag-settlement --nur-golden", "Golden der Siedlung"],
        ])
            if (!echt(d).includes(g)) f.push(`${klasse}: der Tausch von ${d} feuert ${g} nicht (${echt(d).join(", ")})`);
        f.push(...stammRegelSelbsttest(process.env.STAMM_REGEL_GEGEN ? stammLib.teileVon(root, process.env.STAMM_REGEL_GEGEN) : null)); // prettier-ignore
        selbsttestEnde(f, "der Reflex wählt am Tausch die Glieder der Vorab-Statik, deren Feld das Buch trägt, und Lint und Format des Buchs allein; ein Langes steht beim Namen; P-Ferne, WANDUHR, Schwere als Literal und das Golden der Siedlung feuern am Tausch ihres Buchs; die EINE Regel der Fäden: ein Kommentar baut nichts neu, Leeren ist kein Bauen, ein Bauer der Welt kommt am Ort neu an, ein Bauer der Seite lädt laut beim Namen"); // prettier-ignore
        process.exit(0);
    } else if (cmd === "tausch") {
        // `tausch <datei|kern>`: die Datei nennt ihren Kern über das Manifest (cores.manifest.json `scripts`)
        const w = String(a[0] || "");
        const zeile = jsonLesen("cores.manifest.json").find((c) => c.id === w || c.scripts.includes(path.basename(w)));
        // ein Buch des Stamms (heiss-tausch-2): `tausch stamm/<buch>.js` — die Seite tauscht sein Gesetz, sein Zustand bleibt
        const wb = w.replace(/\\/g, "/");
        // ein Buch der Wurzel (kein Kern des Manifests) prüft die Seite selbst an ihren Skripten (stammTausch)
        const buch = !zeile && (STAMM_BUCH.test(wb) || /^[\w-]+\.js$/.test(wb) || seitenTeile().some((re) => re.test(wb))) ? wb : null;
        if (!zeile && !buch) throw new Error(`tausch: „${w}" ist weder ein Kern des Manifests (cores.manifest.json) noch ein Buch des Stamms`);
        if (buch && kaltBuecher().includes(buch)) kaltNein(`tausch: ${buch} tauscht nur kalt (die Naht des Tauschs selbst, stamm/studio-bruecke.js stammTausch) — keine Tür genommen; ${KALT_WEG}`); // prettier-ignore
        // DER TAUSCH TRÄGT NUR DEN KOPF DER WELT (koordinator 4.12.: WIP im Baum der Meister-Welt hielt die Folge viermal an einem Tag):
        // eine Datei dieses Baums, die vom Kopf der Welt abweicht, geht als PROBE in die Welt (Inhalt im Akt, der Kopf kommt zurück)
        const weltKopf = (await rufe("/akt").catch(() => ({}))).welt || "HEAD";
        const ab = (buch ? [buch] : zeile.scripts).filter((d) => gitRuf("hash-object", "--", d).stdout.trim() !== gitRuf("rev-parse", "-q", "--verify", `${weltKopf}:${d}`).stdout.trim()); // prettier-ignore
        if (ab.length)
            throw new Error(`tausch: ${ab.join(", ")} weicht vom Kopf der Welt ${weltKopf.slice(0, 8)} ab — die Welt tauscht nur ihren Kopf; dein Stand geht als Probe: \`werkbank probe ${ab.join(" ")} -- karte\` (oder \`-- eval "…"\`, \`-- bild …\`)`); // prettier-ignore
        // der Reflex am Tausch (er spricht binnen REFLEX.fristMs, der Nerv feuert nach ihm, `reflexEnde`)
        const reflex = reflexStart(buch ? [buch] : zeile.scripts);
        reflex.was = `tausch ${buch || zeile.id}`;
        // antwortet die Welt nicht, spricht der Reflex trotzdem, bevor der Fehler fällt (das Urteil des Buchs hängt nicht an der Welt)
        o = await (buch ? unterStimme(`tausch ${buch}`, () => rufe("/tausch", { datei: buch }), reflex) : unterStimme(`tausch ${zeile.id}`, () => rufe("/tausch", { kern: zeile.id }), reflex)).catch(async (e) => { // prettier-ignore
            await reflex.bericht;
            throw e;
        });
        if (o.fehler || (o.alt && o.alt.length)) {
            console.log(JSON.stringify(o, null, 1));
            process.exit(1);
        }
    }
    else if (cmd === "eval" && SELBST) {
        // DER NAME DES eval-TEXTS (w28-seiten-stille, `eval --selbsttest`, ohne Welt): drei Rufer, drei Namen; derselbe Rahmen wie /eval (WW.evalRumpf)
        // nennt im Stapel `werkbank/eval/<Name>.js:<Zeile>` und baut auch über einem Text, der mit einem Zeilen-Kommentar endet — der
        // alte Rahmen (`{ ${code} })();` auf EINER Zeile) brach dort mit „Unexpected end of input"
        const f = [];
        const soll = (b, n) => evalName(b) === n || f.push(`evalName(${JSON.stringify(b).slice(0, 70)}) = ${evalName(b)}, Soll ${n}`);
        soll({ code: "return (async function startDorfInnen(o) { })(r, T, {})" }, "werkbank/eval/startDorfInnen.js");
        soll({ name: "g5.js:startDorfInnen", code: "return 1" }, "werkbank/eval/g5.js_startDorfInnen.js");
        soll({ code: "return 1 + 1" }, "werkbank/eval/ruf-1.js");
        const code = "return (function probe() { throw new Error('stelle'); })() // ein Kommentar am Ende";
        const stapel = await Promise.resolve()
            .then(() => new Function("r", "T", "__wirtMarke", WW.evalRumpf(code, evalName({ code })))(null, null, null))
            .then(() => "kein Wurf", (e) => String(e && e.stack));
        if (!/at probe \(werkbank\/eval\/probe\.js:\d+:\d+\)/.test(stapel)) f.push("der Stapel nennt die Stelle nicht: " + stapel.split("\n").slice(0, 2).join(" | "));
        let alt = "baut";
        try { new Function("r", "T", "__wirtMarke", "return (async () => { void __wirtMarke; " + code + " })();"); } catch (e) { alt = e.message; } // prettier-ignore
        if (alt === "baut") f.push("die Mutante (der alte Rahmen) baut über dem End-Kommentar — der Fall misst nichts");
        selbsttestEnde(f, "der eval-Text der Werkbank trägt seinen Namen in jedem Stapel (werkbank/eval/probe.js), der alte Rahmen bricht am End-Kommentar (" + alt + ")");
        return;
    } else if (cmd === "eval") {
        o = await evalRuf(a[0]);
        // DAS LESEN GEHÖRT NEBEN DIE REIHE (fluss 24; Meister 5.12.: Lese-evals von 0,3 s warteten 18–41 s hinter probe und bild): wartete
        // ein eval spürbar und lief kurz, sagt die Antwort den Griff, der neben der Reihe läuft — die Art erklärt der Rufer, nie die Tür
        if (o && o.wartete > 2000 && o.ms - o.wartete < 1500) console.error(`TÜR: dein eval wartete ${(o.wartete / 1000).toFixed(1)} s in der Reihe und lief ${((o.ms - o.wartete) / 1000).toFixed(1)} s — liest er nur, ruf \`lies "<code>"\`: er läuft neben jedem Akt`); // prettier-ignore
    }
    // `lies "<code>"` (auch `lesen`): ein eval, der die Welt nur LIEST — neben dem haltenden Akt, nie in der Reihe (Leser/Schreiber
    // getrennt: SQLite WAL „readers do not block writers and a writer does not block readers“; CDP: Runtime.evaluate neben einem
    // laufenden Bild). Die Art steht am Griff, nie geraten am Text
    else if (cmd === "lesen" || cmd === "lies") o = await rufe("/lesen", { code: a[0] });
    else if (cmd === "probe") {
        // `probe <datei …> [--port n] -- <eval "<code>" | bild px py pz lx ly lz … | schirm | karte>`: der Inhalt der Dateien aus DIESEM
        // Baum geht in die Welt, der innere Akt fährt, der Kopf der Welt kommt zurück — EIN Türhalt (der Server, `/probe`)
        const k = argv.indexOf("--");
        const dateien = (k < 0 ? argv.slice(1) : argv.slice(1, k)).filter((x) => !x.startsWith("--") && fs.existsSync(path.join(root, x))).map((x) => x.replace(/\\/g, "/")); // prettier-ignore
        if (!dateien.length) throw new Error("probe: keine Datei dieses Baums genannt — `probe stamm/<buch>.js -- eval \"return …\"`");
        const kaltHier = dateien.filter((d) => kaltBuecher().includes(d));
        if (kaltHier.length) kaltNein(`probe: ${kaltHier.join(", ")} tauscht nur kalt (die Naht des Tauschs selbst, stamm/studio-bruecke.js stammTausch) — keine Tür genommen; ${KALT_WEG}`); // prettier-ignore
        const hinten = k < 0 ? [] : argv.slice(k + 1);
        const pos = hinten.slice(1).filter((x, i, arr) => !x.startsWith("--") && !(i > 0 && arr[i - 1].startsWith("--")));
        const innen = { eval: () => ({ weg: "/eval", last: { code: pos[0] } }), bild: () => ({ weg: "/bild", last: bildLast(pos) }), schirm: () => ({ weg: "/schirm", last: { regler: opt("--regler"), datei: opt("--datei") } }), karte: () => null }; // prettier-ignore
        if (hinten[0] && !innen[hinten[0]]) throw new Error(`probe: der innere Akt „${hinten[0]}“ ist keiner von eval · bild · schirm · karte`);
        const M = jsonLesen("cores.manifest.json");
        const mit = dateien.some((d) => M.some((c) => c.scripts.includes(d))) && !dateien.includes("cores.manifest.json") ? ["cores.manifest.json"] : [];
        const texte = Object.fromEntries(zugReihe([...dateien, ...mit], jsonLesen("cores.manifest.json")).map((d) => [d, fs.readFileSync(path.join(root, d), "utf8")]));
        const reflex = reflexStart(dateien);
        reflex.was = `probe ${dateien.join(" ")}`;
        // antwortet die Welt nicht, spricht der Reflex trotzdem, bevor der Fehler fällt (wie am Tausch)
        o = await rufe("/probe", { texte, baum: path.basename(root), innen: hinten[0] ? innen[hinten[0]]() : null }).catch(async (e) => {
            await reflex.bericht;
            throw e;
        });
        const v = o.vorher || {};
        const n = o.nachher || null;
        console.log(`PROBE ${dateien.join(" ")} aus ${o.baum} am Kopf der Welt ${o.kopf}: getauscht ${(o.tausch || []).join(" · ") || "nichts"} · zurück ${(o.zurueck || []).join(" · ") || "nichts"} · ${o.probeMs} ms im Akt`); // prettier-ignore
        if (n) console.log(`  Bildzeit ${v.ms} → ${n.ms} ms (Median von 15 Takten)`);
        for (const z of n ? sprossenWechsel(v.sprossen || [], n.sprossen || []) : []) console.log("  " + z);
        const rot = n ? stimmeNeu(v, n) : [];
        for (const z of rot) console.log("  ROT: " + z.split("\n")[0].slice(0, 300));
        if (o.innen) console.log("  " + hinten[0] + ": " + JSON.stringify(o.innen.ergebnis !== undefined ? o.innen.ergebnis : o.innen).slice(0, 2000));
        await reflexEnde(reflex.was, reflex, n ? v : null, n);
        if (o.fehler || o.rueckRot || rot.length || (o.innen && o.innen.fehler)) {
            if (o.fehler) console.log("  ROT: " + o.fehler);
            if (o.innen && o.innen.fehler) console.log("  ROT im Akt: " + o.innen.fehler);
            if (o.rueckRot) console.log("  ROT: " + o.rueckRot);
            process.exit(1);
        }
        return;
    }
    else if (cmd === "pop" && SELBST) return selbsttestEnde([...treueLichtSelbsttest(), ...wurfWechselSelbsttest(), ...kachelLochSelbsttest(), ...groesseWechselSelbsttest(), ...standKontrolleSelbsttest()], "die Treue des Gangs nennt den Lichtmesser beim Namen: den Boden von main (0,3866915 ↔ 0,386436), die Belichtung des Schusses davor und ein Bild ohne `info.licht`; gleiches Licht ist leer — der Wurf der Stufe nennt das getauschte Büschel, nie das, das die Ferne mit dem Auge dazu baut — das Loch der Kachel nennt die, die fehlt und wiederkommt, und die, die bei stehender Welt wegbleibt; nie die am Ring und nie die Kachel der Ferne unter dem Auge — die Größe der Ferne nennt das Büschel, das am Neubau springt (0,4 → 2,5) und die Fracht ohne Zahl, nie das dazu gebaute — die Kontrolle im Stand nennt die Welt, die ohne das Lebende popt, und den blinden Griff");
    else if (cmd === "pop") {
        // DER POP UNTER BEWEGUNG (`popGang`) an der Mess-Wiese im Ego-Auge, 1920 × 1080 — `--eigen` in eigener Welt (`gate:pop`, der
        // Messplatz des GPU-Probe-Dienstes); die Zahl misst, der Richter ist die Station lod.K2#1. Je Schritt die Pop-Pixel, `*` ein
        // Stufen-Wechsel, `+n@d` n Karten-Dinge zum ersten Mal gezeichnet, das nächste in d m
        const halt = await eigeneWelt(["--ort", "wiese"]); // frisch an der Mess-Wiese, wie die Station
        try {
            await rufe("/fenster", { w: 1920, h: 1080 });
            await umstellen({ ort: "wiese", sicht: "ego" });
            o = ergebnis(await evalRuf(`return await (${popGang})(${treueLicht}, ${wurfWechsel}, ${kachelLoch}, ${groesseWechsel});`));
            o.block = ergebnis(await evalRuf(`return await (${SICHT.blockTreue})();`)); // die Blöcke des letzten Bilds (sicht-linse)
            o.bank = await rufe("/gpu-bank", {}); // die GPU-Zeit je Bild am Ende des Gangs (`gpuBank`)
            // DER BAUM VOR DEM ORT (w28-ort-vor-wald): der Sprung an den Messort dorf (590 m, der Dorf-Zug lebt — an der Wiese ruhte er,
            // dort stand kein Ort und kein Wald), dann warten, bis die Orte liegen (`__baumFallWarten`): jeder Baum des Walds, der
            // danach im Laub-Rand fällt, stand vor dem Grund seines Orts — der Pop, den kein Schritt erklärt (`baumFallUrteil`)
            ergebnis(await evalRuf("return __baumFallHaken();"));
            const ab = ergebnis(await evalRuf("return performance.now();"));
            await umstellen({ ort: "dorf" });
            const w = ergebnis(await evalRuf("return await __baumFallWarten();"));
            o.baumFall = Object.assign(ergebnis(await evalRuf(`return __baumFall(${ab});`)), w);
        } finally {
            halt?.();
        }
        const je = (o.schritte || []).map((s) => s.pop + (s.wechsel ? "*" : "") + (s.ein.length ? `+${s.ein.length}@${Math.min(...s.ein)}` : ""));
        if (typeof o.fehler === "string") console.log(`lod.K2#1 ROT — der Gang brach: ${o.fehler}`.slice(0, 590));
        if (je.length) console.log(`lod.K2#1 ${o.anteilJeSekunde <= 0.05 ? "GRÜN" : "ROT"} ${o.anteilJeSekunde} % Pop-Pixel/s (${o.popPixel} px) · ${je.join("/")} · Laub ${o.laub} · dc, Dreiecke ${o.kosten.at(-1)} · GPU ${o.bank.gpuJeFrameMs} ms, CPU ${o.bank.cpuJeFrameMs} ms je Bild`);
        const B = o.block || {}, rot = (B.rot || []).concat(B.fehler ? [B.fehler] : [], B.glieder > 0 ? [] : ["LEER: kein Glied einer Arena der Wahl im Hauptbild"], /^BLIND|^$/.test(B.selbsttest || "") ? [`SELBSTTEST ${B.selbsttest || "fehlt"}`] : []);
        console.log(rot.length ? `BLOCK-TREUE ROT:\n  ${rot.join("\n  ")}` : `BLOCK-TREUE GRÜN ${B.glieder} Blöcke treu · Selbsttest nennt ${B.selbsttest}`);
        // DAS URTEIL TRÄGT DEN EXIT (w28-probe-urteil): „lod.K2#1 ROT“ stand im Log, `fehler` setzte nur die Block-Treue — GRÜN über ROT
        const pop = je.length && !(o.anteilJeSekunde <= 0.05) ? [`lod.K2#1 ROT ${o.anteilJeSekunde} % Pop-Pixel/s > 0,05`] : [];
        // DER WURF DER STUFE beim Namen (`wurfWechsel`): je neu gebaute Kachel die getauschten Büschel (Schritt:Familie:Kachel −weg/+dazu)
        const L = o.wurf || [];
        if (!Array.isArray(o.wurf)) pop.push("DER WURF DER STUFE: ungemessen");
        else if (L.length) pop.push(`DER WURF DER STUFE: ${L.length} neu gebaute Kacheln werfen an denselben Zellen andere Büschel (${L.slice(0, 4).join(", ")}) — der Wurf liest die Stufe der Chunks`); // prettier-ignore
        console.log(L.length ? `WURF ROT ${L.length} Kacheln` : Array.isArray(o.wurf) ? "WURF GRÜN: jede neu gebaute Kachel wirft dieselben Büschel" : "WURF ungemessen");
        // DIE KACHEL FÄLLT ERST MIT IHREM NACHFOLGER (`kachelLoch`): jede Kachel, die einen Takt fehlte (Schritt:Familie:Kachel ×Takte),
        // im Gang und unter dem Zwang; ein Zwang, den keine Kachel hörte, maß nichts
        const [Z, LO] = [o.zwang || {}, o.loch];
        const je2 = (n) => (LO || []).filter((x) => x.includes(n)).length;
        if (!Array.isArray(LO)) pop.push("DAS LOCH DER KACHEL: ungemessen");
        else if (!Z.ruhe) pop.push("DAS LOCH DER KACHEL: ungemessen — die Welt kam vor dem Zwang nicht zur Ruhe (360 Takte)");
        else if (!(Z.gezwungen > 0)) pop.push(`DAS LOCH DER KACHEL: ungemessen — der Zwang erreichte 0 von ${Z.kacheln} Kacheln`);
        else if (!Z.danach) pop.push("DAS LOCH DER KACHEL: ungemessen — die Welt kam nach dem Zwang nicht zur Ruhe (480 Takte)");
        else if (LO.length) pop.push(`DAS LOCH DER KACHEL: ${LO.length} Kacheln fielen vor ihrem Nachfolger (Nähe ${je2(":n:")}, Ferne ${je2(":f:")}, Streu ${je2(":s:")} — ${LO.slice(0, 5).join(", ")})`); // prettier-ignore
        console.log(!Array.isArray(LO) || !Z.ruhe || !(Z.gezwungen > 0) || !Z.danach ? "LOCH ungemessen" : LO.length ? `LOCH ROT ${LO.length} Kacheln (Nähe ${je2(":n:")}, Ferne ${je2(":f:")}, Streu ${je2(":s:")}) · Zwang ${Z.gezwungen} von ${Z.kacheln}` : `LOCH GRÜN: keine Kachel fehlte einen Takt · Zwang ${Z.gezwungen} von ${Z.kacheln} Kacheln`); // prettier-ignore
        // DIE GRÖSSE DER FERNE AM NEUBAU (`groesseWechsel`): je neu gebauter Kachel der Ferne die Büschel, deren Größe im Stoff springt
        // (Schritt:Kachel:Zelle alt→neu); ohne eine neu gebaute Kachel im Bestand beider Schüsse maß die Linse nichts
        const GR = o.groesse || {};
        if (!(GR.kacheln > 0) || !(GR.bueschel > 0)) pop.push("DIE GRÖSSE DER FERNE: ungemessen — keine neu gebaute Kachel der Ferne stand in beiden Schüssen im Bestand");
        else if (GR.sprung.length) pop.push(`DIE GRÖSSE DER FERNE: ${GR.sprung.length} von ${GR.bueschel} Büscheln springen am Neubau ihrer Kachel (${GR.sprung.slice(0, 4).join(", ")}) — das Gesetz der Ferne liest, was der Neubau ändert`); // prettier-ignore
        console.log(!(GR.kacheln > 0) || !(GR.bueschel > 0) ? "GRÖSSE ungemessen" : GR.sprung.length ? `GRÖSSE ROT ${GR.sprung.length} von ${GR.bueschel} Büscheln` : `GRÖSSE GRÜN: ${GR.bueschel} Büschel in ${GR.kacheln} neu gebauten Kacheln der Ferne halten ihre Größe`); // prettier-ignore
        // DIE KONTROLLE IM STAND (`standKontrolle`): ohne das Lebende popt die stehende Welt 0 Pixel; mit ihm die Zahl, die es je Paar trägt
        const sU = standKontrolle(o.stand);
        if (sU) pop.push(sU);
        console.log(sU ? `STAND ROT: ${sU}` : `STAND GRÜN: 0 px ohne das Lebende (${o.stand.versteckt} Dinge) · mit ihm ${o.stand.mit} px je Paar — es steht in keinem Schuss des Gangs`);
        if (rot.length) pop.push("BLOCK-TREUE ROT"); // ein fremder Block, ein blinder Selbsttest oder kein geprüftes Glied
        // der Baum vor dem Ort nach dem Sprung: ohne seinen Befund (der Gang brach davor) ist er ungemessen — ROT, nie still
        const bf = o.baumFall ? AA.baumFallUrteil(o.baumFall) : { rot: ["BAUM VOR DEM ORT: ungemessen — kein Sprung"], zeile: "" };
        console.log(`lod.K2#1 Baum vor dem Ort ${bf.rot.length ? "ROT" : "GRÜN"}: ${bf.rot.length ? bf.rot.join(" · ") + " — " : ""}${bf.zeile}`); // prettier-ignore
        pop.push(...bf.rot);
        if (pop.length && typeof o.fehler !== "string") o.fehler = pop.join(" · ");
    }
    else if (cmd === "bedienung") o = await rufe("/bedienung", { runden: opt("--runden", 3), staffel: opt("--staffel") });
    else if (cmd === "albedo" && hat("nah-fern")) {
        // DIE ALBEDO NAH GEGEN FERN: je Ort im Chunk-Quadrat Boden-Satz gegen Fern-Ring aus 420 m, dazu das Gesetz an
        // der Stelle; `--selbsttest` (ohne Welt) prüft das Urteil: im Band grün (auch ein Ring, der im Band seiner Abtastung
        // rauscht), der Boden-Satz doppelt so hell rot mit dem Täter Boden-Satz, ein Ring neben dem Gesetz mit dem Täter
        // Fern-Ring, zu wenige Orte, ein leerer Schuss, ein fehlendes Gesetz und eine Karte, die nicht steht, laut.
        if (SELBST) {
            const ort = (klasse, x, nY, fY, nG, gY) => ({
                klasse,
                ort: [x, 0],
                deckung: klasse === "wald" ? 0.9 : 0.3,
                nah: { n: 4096, Y: nY, rgb: [nY * 0.8, nY * (nG || 1.1), nY * 0.5] },
                fern: { n: 4096, Y: fY, rgb: [fY * 0.8, fY * 1.1, fY * 0.5] },
                gesetz: { Y: gY || fY },
            });
            const ruhig = ["wald", "wald", "wald", "wiese", "wiese", "wiese"].map((k, i) =>
                ort(k, i * 50, 0.06, 0.058)
            );
            const f = [];
            // das Urteil, wenn der erste Ort `x` ist und die übrigen ruhig stehen
            const nf = (orte, mehr) => LL.nahFernUrteil({ orte, ...mehr }), erst = (x) => nf(ruhig.map((o, i) => (i ? o : x)));
            const pruefe = (name, u, muss) => {
                const ok = muss ? u.befunde.some((b) => muss.test(b)) : u.befunde.length === 0;
                if (!ok) f.push(`${name}: ${u.befunde.join(" · ") || "(grün)"}`);
            };
            pruefe("im Band", nf(ruhig), null);
            pruefe(
                "main (Boden doppelt so hell)",
                erst(ort("wald", 0, 0.115, 0.056)),
                /^NAH-FERN wald 0\/0 .*Y 0.115 gegen Fern-Ring Y 0.056 \(\+105 %\).*Täter Boden-Satz \+105 %/
            );
            pruefe(
                "der Ring neben dem Gesetz",
                erst(ort("wald", 0, 0.055, 0.075, 1.1, 0.056)),
                /Täter Fern-Ring \+34 %/
            );
            pruefe(
                "das Rauschen des Rings im Band",
                erst(ort("wald", 0, 0.055, 0.066, 1.1, 0.056)),
                null
            );
            pruefe(
                "ohne Gesetz",
                erst(Object.assign(ort("wald", 0, 0.06, 0.06), { gesetz: null })),
                /ohne das Gesetz an der Stelle/
            );
            pruefe("zu wenige Wiesen-Orte", nf(ruhig.slice(0, 4)), /NAH-FERN wiese: 1 Orte/);
            pruefe(
                "leerer Schuss",
                LL.nahFernUrteil({
                    orte: ruhig.concat([Object.assign(ort("wiese", 400, 0.06, 0.06), { nah: { n: 0 } })]),
                }),
                /leerer Schuss/
            );
            pruefe("Karte steht nicht", nf(ruhig, { nahKarte: 0 }), /NAH-FERN Karte: .*bereit 0/);
            const frisch = [
                { name: "fern-krone-nah", soll: 4, gpu: 4 },
                { name: "wege-karte:nah", soll: 21, gpu: 21 },
            ];
            const hoch = (texe, ruhigOk, bilder) => ({
                ruhig: ruhigOk !== false,
                versuche: 1,
                bilder: bilder == null ? 3 : bilder,
                texe,
            });
            pruefe(
                "das Hauptbild lädt jedes Daten-Bild",
                nf(ruhig, { upload: hoch(frisch) }),
                null
            );
            pruefe(
                "ein Daten-Bild bleibt alt",
                LL.nahFernUrteil({
                    orte: ruhig,
                    upload: hoch([frisch[0], { name: "kronen-streu:nah", soll: 18, gpu: 17 }]),
                }),
                /NAH-FERN Upload: kronen-streu:nah — die GPU hält Version 17, der Schreiber hob sie auf 18/
            );
            pruefe(
                "die Upload-Probe ohne Bild",
                nf(ruhig, { upload: hoch([]) }),
                /die Probe ist blind/
            );
            pruefe(
                "die Upload-Probe ohne gezeichnetes Bild",
                nf(ruhig, { upload: hoch(frisch, true, 0) }),
                /NAH-FERN Upload: 0 von 3 Bildern gezeichnet/
            );
            pruefe(
                "die Upload-Probe in einer Welt, die nie ruht",
                nf(ruhig, { upload: hoch(frisch, false) }),
                /NAH-FERN Upload: der Boden-Satz ruhte in 1 Versuchen nie drei Takte/
            );
            pruefe(
                "die Welt steht",
                nf(ruhig, { welt: { gestanden: true, ms: 900, chunk: "-21,-20", fehlt: [] } }),
                null
            );
            pruefe(
                "die Welt stand nicht",
                LL.nahFernUrteil({
                    orte: ruhig,
                    welt: {
                        gestanden: false,
                        ms: 120000,
                        chunk: "-21,-20",
                        fehlt: ["-19,-18"],
                        gebaut: 1,
                        ring: 2,
                        imBau: 3,
                        karte: 1,
                    },
                }),
                /NAH-FERN Welt: das Quadrat der Linse stand nach 120 s nicht \(Chunk -21,-20, fehlt 1: -19,-18/
            );
            pruefe(
                "ein Schuss, der nicht stillsteht",
                erst(Object.assign(ort("wald", 0, 0.06, 0.058), { nah: { n: 4096, Y: 0.6, rgb: [0.6, 0.6, 0.6], still: false, spur: { hell: [[4096, 0.69]] } } })),
                /NAH-FERN wald 0\/0: der Schuss nah stand nicht still oder wiederholte sich nicht/
            );
            pruefe(
                "ein Paar, das sich in vier Runden nicht wiederholt",
                LL.nahFernUrteil({
                    orte: ruhig.map((o, i) => {
                        if (i) return o;
                        const w = ort("wald", 0, 0.06, 0.058);
                        w.fern.wiederholt = false;
                        return Object.assign(w, { runden: 4, verworfen: [[0.06, 0.15]] });
                    }),
                }),
                /NAH-FERN wald 0\/0: der Schuss fern stand nicht still oder wiederholte sich nicht \(Runden 4/
            );
            selbsttestEnde(f, "das Nah-Fern-Urteil nennt die zwei Farben derselben Stelle beim Namen");
            process.exit(0);
        }
        o = await rufe("/albedo", { nahFern: true, datei: opt("--datei") });
        if (o?.zeilen) {
            const w = o.messung?.welt;
            if (w)
                console.log(
                    `  Welt ${w.gestanden ? "steht" : "STAND NICHT"} nach ${w.ms} ms (${w.takte} Takte): Chunk ${w.chunk}, ` +
                        `fehlt ${w.fehlt.length}, gebaut ${w.gebaut}, Ring ${w.ring}, im Bau ${w.imBau}, Karte ${w.karte}`
                );
            for (const z of o.zeilen)
                console.log(
                    `  ${z.klasse.padEnd(5)} ${z.ort.join("/").padEnd(12)} Deckung ${z.deckung} · nah Y ${z.nahY} · fern Y ${z.fernY} · ` +
                        `${(z.dY * 100).toFixed(0)} % · Gesetz Y ${z.gesetzY}: nah ${z.nahGesetz} (Grün ${z.gruenNah}), fern ${z.fernGesetz} (Grün ${z.gruenFern}) · Runden ${z.runden}`
                );
            const up = o.messung?.upload;
            if (up)
                console.log(
                    `  Upload im Hauptbild (${up.ruhig ? "ruhig" : "UNRUHIG"}, Versuch ${up.versuche}, ${up.bilder} Bilder): ` +
                        (up.texe || []).map((u) => `${u.name} GPU ${u.gpu}/${u.soll}`).join(" · ")
                );
            for (const b of o.befunde) console.log("  ROT " + b);
            console.log(
                o.befunde.length
                    ? "\n❌ NAH-FERN ROT — zwei Farben derselben Stelle"
                    : "\n✅ NAH-FERN GRÜN — EINE Boden-Farbe je Ort"
            );
            if (o.datei) console.log(o.datei);
            process.exit(o.befunde.length ? 1 : 0);
        }
    } else if (cmd === "albedo") {
        // die Tafel (`--tafel` bleibt das Wort der Rufer); ein Fehler der Tafel ist nie grün
        o = await rufe("/albedo", { ordner: opt("--ordner"), datei: opt("--datei") });
        if (o?.tabelle) endeMit(o.tabelle + "\n\n" + o.datei + "\n" + o.ordner, o.urteil === "GRUEN");
        endeMit(o);
    } else if (cmd === "licht" && hat("tag")) {
        // DIE TAG-ACHSE (S7, W7): je Messort (`--orte`, Standard der Spawn und die Mess-Wiese in Ego; die Sicht nach dem
        // Doppelpunkt, `wiese:third`) die Uhr-Kurve aus dem Ausgabe-Pfad (`__tagKurve`), ihre Nachtastung (`tagFeinUhren`) und ihr
        // Urteil `tagKurveUrteil` (licht-linsen.cjs); `--kurz` und `--eigen` die Wand der Karte, `--ordner d` die Bilder,
        // `--datei f.json` die Messung.
        const halt = await eigeneWelt();
        const welt = {};
        const kurve = (uhren, png, taeter) => evalRuf(`return await __tagKurve(${JSON.stringify({ uhren, png, taeter })});`);
        try {
            for (const wahl of String(opt("--orte", "genesis,wiese")).split(",")) {
                const [ort, sicht = "ego"] = wahl.split(":");
                await umstellen({ ort, sicht });
                const a = await kurve(hat("kurz") ? LL.TAG_UHREN_KURZ : LL.TAG_UHREN, !!opt("--ordner"));
                const m = (welt[wahl] = ergebnis(a));
                for (const z of m.zeilen || []) {
                    if (z.png) pngDatei(path.resolve(opt("--ordner"), `tag-${wahl.replace(":", "-")}-${z.uhr}.png`), z.png);
                    delete z.png;
                }
                const f = m.zeilen && (await kurve(LL.tagFeinUhren(m.zeilen), false)).ergebnis;
                if (f) (m.fein = f.zeilen), Object.assign(m.schreiber, f.schreiber);
                // DER TÄTER-PASS (licht-stetig): an beiden Uhren jedes reißenden Schritts das Bild in seine Beiträge zerlegt
                // (`teile`: Sonne, Wurf, Himmel, Sterne, Lampen unter der gehaltenen Kamera) — das Urteil nennt den Träger der Stufe
                const tu = LL.tagTaeterUhren((m.zeilen || []).concat(m.fein || []));
                const t = tu.length && (await kurve(tu, false, true)).ergebnis;
                if (tu.length) m.taeter = (t && t.zeilen) || []; // ohne Zeilen nennt die Wand die Stufe „ohne Täter-Pass“
                if (t) Object.assign(m.schreiber, t.schreiber);
            }
        } finally {
            if (halt) await halt();
        }
        dateiAb(welt);
        const u = LL.tagKurveUrteil(welt);
        console.log(JSON.stringify(u.kurven, null, 1));
        // je Ort die sechs Zahlen und sein Urteil in EINER Zeile (der Probe-Post liest die Zeilen mit ROT/GRUEN)
        for (const [ort, z] of Object.entries(u.zahlen)) console.log(`TAG ${ort} ${u.befunde.some((b) => b.includes(` ${ort}: `)) ? "ROT" : "GRUEN"}: ${z}`);
        urteilEnde("TAG-ACHSE", u);
    } else if (cmd === "licht" && hat("kontakt")) {
        // DER KONTAKT-SCHATTEN (schatten.K1): `kontaktSicht` an der Platte saat-s7-platte der Prüfbühne je Uhr, das Urteil `kontaktUrteil`
        // (Staffel 1 am Fuß; `--zuwachs` dazu Staffel 2, der Zuwachs je m — der Richter des Gesetzes im `_schattenFilter`: die Text-Probe
        // des Radius fiel mit w12-kontakt-zuwachs, unter der alten Summe der Radien misst der Zuwachs am Mittag 0,503 cm je m, ROT beim
        // Namen). Bühne und Platte stehen EINMAL vor den Uhren (die Uhr springt in der Sicht): je Uhr zwei Umstellen kosteten an der
        // Radeon drei kalte Ringe, 17,9 s
        const fehl = LL.kontaktSelbsttest();
        console.log(`KONTAKT Selbsttest ${fehl.length ? "ROT: " + fehl.join(" | ") : "4/4"}`);
        if (fehl.length || SELBST) process.exit(fehl.length ? 1 : 0);
        const welt = {};
        const P = require("../spec/pruefbuehne/welt.json").architectures.find((a) => a.id === "saat-s7-platte");
        await umstellen({ ort: "buehne", sicht: "ego" });
        await umstellen({ x: P.position.x, z: P.position.z - 8 });
        for (const uhr of opt("--uhr", "0.5").split(",").map(Number)) {
            const o = { uhr, png: !!opt("--bilder"), platte: P.id };
            const m = (welt[uhr] = ergebnis(await evalRuf(`return await (${LL.kontaktSicht})(${JSON.stringify(o)});`)));
            for (const [pose, p] of Object.entries(m?.posen || {}))
                if (p.png) pngDatei(path.resolve(opt("--bilder"), `kontakt-${uhr}-${pose}.png`), p.png), delete p.png;
        }
        const rot = Object.entries(welt).flatMap(([uhr, m]) => LL.kontaktUrteil(m, hat("zuwachs")).befunde.map((b) => `Uhr ${uhr} ${b}`));
        console.log(JSON.stringify(welt, null, 1));
        endeMit(`KONTAKT ${rot.length ? "ROT: " + rot.join(" | ") : "GRUEN"}`, !rot.length);
    } else if (cmd === "licht" && hat("nacht")) {
        // DIE NACHT-LICHTER (erleben.bild.nacht S1 · S2): je Ort und Sicht `nachtSicht` an der Pose des Spiels um Mitternacht — der
        // Bodenfleck je sichtbarer Quelle in 50 m mit Karte und ohne (der Pool allein), die Kelvin-Farbe je Quelle, die Kosten einer
        // Schrift der Karte; das Urteil `nachtUrteil`, je Ort EINE Zeile `NACHT <ort> ROT|GRUEN:`. `--selbsttest` ohne Welt.
        const fehl = LL.nachtSelbsttest();
        console.log(`NACHT Selbsttest ${fehl.length ? "ROT: " + fehl.join(" | ") : "10/10"}`);
        if (fehl.length || SELBST) process.exit(fehl.length ? 1 : 0);
        const halt = await eigeneWelt();
        const welt = {};
        try {
            const orte = /^[a-z]/.test(opt("--nacht", "")) ? opt("--nacht").split(",") : ["stadt-voll:third", "dorf:third", "wiese:third"];
            for (const wahl of orte) {
                const [ort, sicht = "ego"] = wahl.split(":");
                await umstellen({ ort, sicht });
                const m = (welt[wahl] = ergebnis(await evalRuf(`return await (${LL.nachtSicht})(${JSON.stringify({ png: !!opt("--bilder") })});`)));
                if (m.png) pngDatei(path.resolve(opt("--bilder"), `nacht-${wahl.replace(":", "-")}.png`), m.png), delete m.png;
            }
        } finally {
            if (halt) await halt();
        }
        dateiAb(welt);
        const u = LL.nachtUrteil(welt);
        console.log(JSON.stringify(welt, null, 1));
        for (const [ort, z] of Object.entries(u.zahlen)) console.log(`NACHT ${ort} ${u.befunde.some((b) => b.startsWith(`${ort}: `)) ? "ROT" : "GRUEN"}: ${z}`);
        urteilEnde("NACHT", u);
    } else if (cmd === "licht" && hat("naesse")) {
        // DIE NÄSSE (wetter.K2): Selbsttest Basis, Nässe ohne Dach, Regen im Haus und nasse Punkte unter dem Dach bei Median 1 (die
        // Gefache von main 5fb21e29: 5 716 von 13 141), nasser Marktstand, helles Regenbild ROT
        const m = (aussen, innen, regenbild, ri = 0, dach = 2, nass = 0) => ({ aussen: { n: 400, verhaeltnis: aussen }, innen: { n: 400, verhaeltnis: innen, nass }, dicht: 1, glanz: 16, regen: { innen: ri, aussen: 9 }, dachBauten: { n: 2, trocken: dach }, regenbild });
        const f = [
            [LL.naesseUrteil({ wiese: m(1.0, null, 1.08) }).befunde.join(), /wiese Nässe porös draußen 1 außerhalb.*Regenbild 1\.08/],
            [LL.naesseUrteil({ dorf: m(0.62, 0.64, 0.7) }).befunde.join(), /dorf innen unter dem Dach 0\.64 außerhalb/],
            [LL.naesseUrteil({ dorf: m(0.62, 1, 0.7, 7, 0, 0.435) }).befunde.join(), /Dach 0\.435 außerhalb.*7 Regen-Punkte innen.*trocken 0\/2/],
            [LL.naesseUrteil({ wiese: m(0.66, null, 0.7), dorf: m(0.62, 1.01, 0.7) }).urteil, "GRUEN"],
            [LL.naesseUrteil({}).urteil, "ROT"],
        ];
        // DAS GESETZ AM STAMM (planet.kopplung.wetter-welt#3): die Formel des Stoffs unter der Zahlen-Algebra im Band von Lekner &
        // Dorf; die Mutante „Albedo zum Quadrat“ (das Gesetz bis main 9502aa0e) ist ROT beim Namen `_naesseGesetz`
        const NG = LL.naesseGesetzAusStamm(root);
        const quadrat = (A, albedo, rauh, metall, w) => ({ faktor: A.mix(A.k(1), albedo, A.mul(w, A.sub(A.k(1), metall))) });
        f.push([LL.naesseGesetzBefunde(NG.gesetz, NG.naesse).join(" | "), ""]);
        f.push([LL.naesseGesetzBefunde(quadrat, NG.naesse).join(" | "), /^_naesseGesetz: Albedo 0\.02 nass × 0\.02, Lekner–Dorf 0\.4\d+.*Luma porös nass\/trocken 0\.2\d* außerhalb/]); // prettier-ignore
        for (const b of LL.naesseGesetzBefunde(NG.gesetz, NG.naesse)) console.log(`NÄSSE GESETZ ROT: ${b}`);
        const fehl = istSoll(f);
        console.log(`NÄSSE Selbsttest: ${f.length - fehl.length}/${f.length}`);
        if (fehl.length || SELBST) process.exit(fehl.length ? 1 : 0);
        const halt = await eigeneWelt();
        const welt = {};
        try {
            // je Ort die Sicht nach dem Doppelpunkt (`wiese:third`, sonst Ego): im Dorf stellt die Probe die Kamera an die Schwelle
            for (const wahl of /^(wiese|dorf)/.test(opt("--naesse", "")) ? opt("--naesse").split(",") : ["wiese", "wiese:third", "dorf"]) {
                const [ort, sicht = "ego"] = wahl.split(":");
                await umstellen({ ort, sicht });
                const lauf = (o) => evalRuf(`return await (${LL.naesseSicht})(${JSON.stringify(o)});`);
                let dach;
                // DIE STÄNDE DES DORFS: am Ort wählt der Spieler das Haus (das nächste mit Hülle und Tür, seine Schwelle) und den
                // nächsten Dach-Bau, dann tritt er an den Dach-Bau (der Dach-Pool trägt die Dächer um ihn) und an die Schwelle. Bis
                // 30.10. kehrte er dazwischen an den Ort zurück, nur um das Haus zu wählen — ein Umstellen mehr, dasselbe Haus
                if (ort === "dorf") {
                    const s = (await lauf({ ort, haus: true })).ergebnis.schwelle;
                    const z = (await lauf({ ort, dach: "ziel" })).ergebnis.ziel;
                    if (z) await umstellen({ x: z[0] + 3, z: z[1] + 3 });
                    dach = z ? (await lauf({ ort, dach: "pruefen" })).ergebnis : { n: 0, trocken: 0 };
                    await umstellen({ x: s[0], z: s[2] });
                }
                const a = await lauf({ ort, png: !!opt("--bilder") });
                welt[wahl] = Object.assign(ergebnis(a), dach && { dachBauten: dach });
                for (const [i, png] of (welt[wahl].png || []).entries())
                    pngDatei(path.resolve(opt("--bilder"), `naesse-${wahl}-${["klar", "frisch", "nass"][i]}.png`), png);
                delete welt[wahl].png;
            }
        } finally {
            if (halt) await halt();
        }
        dateiAb(welt);
        const u = LL.naesseUrteil(welt);
        console.log(JSON.stringify(welt, null, 1));
        urteilEnde("NÄSSE", u);
    } else if (cmd === "licht" && hat("tafeln")) {
        // DIE TAFELN DER ATMOSPHÄRE SIND GEZEICHNET (w28-tafel-ganz): in der Welt am Messort Genesis das Ist jeder Tafel, die Probe der
        // verzögerten Pipeline von Ψ_ms und die Mutante (das alte `_einmalRender`), Urteil `tafelGanzUrteil`; `--selbsttest` ohne Welt.
        selbsttestEnde(LL.tafelGanzSelbsttest());
        if (SELBST) process.exit(0);
        const halt = await eigeneWelt();
        let m;
        try {
            // am Messort steht die Welt (ihre Tafeln, ihr Weltbild) — der Ruf direkt nach dem Start fände die Ziele der Tafeln leer
            await umstellen({ ort: "genesis", sicht: "ego" });
            m = ergebnis(await evalRuf(`return await __tafelGanz(${JSON.stringify({ verzoegert: Number(opt("--verzoegert", 3)) })});`));
        } finally {
            if (halt) await halt();
        }
        dateiAb(m);
        if (m.fehler) throw new Error("TAFELN: " + m.fehler);
        const u = LL.tafelGanzUrteil(m);
        for (const b of u.befunde) console.log("  ROT " + b);
        endeMit(`TAFELN ${u.urteil} · dunkles Ende ${m.dunkel ? `${Number(m.dunkel.sterneLx).toPrecision(3)} lx unter Sternen allein (Soll ${m.dunkel.sollLx}, mit Mond ${Number(m.dunkel.mitMondLx).toPrecision(3)})` : "—"} · Wolke von unten ${JSON.stringify(m.wolke)} · Ist ${JSON.stringify(m.ist.tafeln)} · verzögert ${m.probe.takte} Takte, frisch ${m.probe.frisch} · Mutante leer-frisch im Takt ${m.mutante && m.mutante.frischLeer}`, u.urteil === "GRUEN");
    } else if (cmd === "licht" && hat("luft")) {
        // DIE LUFT IM BILD (ferne-luft): `luftTiefe` vom Hügel am Ort (`--ort`, Standard Genesis: offen) je Uhr der Referenz,
        // zu Mittag dazu vom Gipfel (das Höchste des Gesetzes binnen 3 km, Auge 40 m); das Urteil `luftTiefeUrteil` gegen die
        // externe Referenz spec/farbe/luft-referenz.json. `--wetter <wort>` misst nur vom Hügel die Sicht im Wetter (Ferne K5),
        // mit `--zug` den Wetter-Zug klar → Wort → klar, die Ausgabe-Luma je Sekunde (Licht K5); Urteil `wetterLuftUrteil`.
        const ref = jsonLesen(path.join(__dirname, "../spec/farbe/luft-referenz.json"));
        const fehl = LL.luftTiefeSelbsttest(ref);
        // der Selbsttest: grauer β, Kante 21 %, Linie, leere Messung, Sicht 1800 m, Sprung 0,5 EV/s und der Ton je Pixel beim Namen ROT
        selbsttestEnde(fehl);
        if (SELBST) process.exit(0);
        const halt = await eigeneWelt();
        const seite = async (f, o) =>
            ergebnis(await evalRuf(`const kantenLinie = ${LL.kantenLinie}, luftBetaRef = ${LL.luftBetaRef}, luftAufgeloest = ${LL.luftAufgeloest}, farbTon = ${LL.farbTon}, tonDesBands = ${LL.tonDesBands}; return await (${f})(${JSON.stringify(o)});`));
        const wort = opt("--wetter");
        const zug = wort && argv.includes("--zug");
        const mittag = { ...ref, uhren: [0.5] };
        let m;
        try {
            await umstellen({ ort: opt("--ort", "genesis"), sicht: "ego" });
            m = zug ? { wort, ...(await seite(LL.wetterZug, { wort, sek: 60 })) } : await seite(LL.luftTiefe, { ref: wort ? mittag : ref, augeM: 120, wetter: wort });
            const g = !wort && (await rufe("/eval", {
                code: "const p = r.state.playerMesh.position; let g = [0, 0, -1e9]; for (let x = -3e3; x <= 3e3; x += 50) for (let z = -3e3; z <= 3e3; z += 50) " +
                    "{ const y = r._terrainMacroSurfaceY(p.x + x, p.z + z, false); if (y > g[2]) g = [p.x + x, p.z + z, y]; } return g;",
            })).ergebnis;
            if (g) {
                await umstellen({ x: g[0], z: g[1] });
                m.gipfel = Object.assign({ ort: g.map(Math.round) }, await seite(LL.luftTiefe, { ref: mittag, augeM: 40 }));
            }
        } finally {
            if (halt) await halt();
        }
        dateiAb(m);
        if (m.fehler) throw new Error("LUFT: " + m.fehler);
        const w = wort && LL.wetterLuftUrteil(m, ref);
        if (zug) endeMit(`ZUG ${w.zug.gruen ? "GRUEN" : "ROT"} · Sprung ${JSON.stringify(w.zug.sprung)} EV/s (Soll ≤ ${ref.wetter.zugEvS}) · klar → ${wort} → klar gezogen ${w.zug.gezogen}, ${m.reihe.length} s`, w.zug.gruen);
        if (wort) endeMit(`SICHT ${w.sicht.gruen ? "GRUEN" : "ROT"} · Sicht im Wetter ${wort} ${w.sicht.ist} m (Soll ${ref.wetter.sichtSturmM} ±${ref.wetter.band * 100} %, ${w.sicht.n} Azimute)`, w.sicht.gruen);
        const u = LL.luftTiefeUrteil(m, ref);
        for (const b of u.befunde.map((x) => "ROT " + x).concat(u.offen.map((x) => "OFFEN " + x))) console.log("  " + b);
        endeMit(`LUFT ${u.urteil} · ${Object.entries(u.staffel).map((e) => e.join(" ")).join(" · ")} (offen: ${Object.keys(ref.offen).join(", ")})`, u.urteil === "GRUEN");
    } else if (cmd === "licht" && hat("laub")) {
        // DAS LAUB IM GEGENLICHT: je Art der nächste Baum, der Spieler am Augen-Ort (die Stufe folgt ihm), Gegenlicht
        // gegen Auflicht; das Urteil `laubLichtUrteil` (≥ 1,3, Labor ± 10 % wo gemessen). `--selbsttest` ohne Welt.
        if (SELBST) {
            const m = (v) => ({ verhaeltnis: v, gegen: { Y: v }, auf: { Y: 1 }, stoffe: "laub" });
            const fz = (v, dL, dC) => ({ paar: "fern/nah", stufe: "bodenSatz → fern-ring", karte: { verhaeltnis: v, dL, dC } });
            const lu = (welt, labor) => LL.laubLichtUrteil({ welt, labor });
            const f = [
                [lu({ eiche: m(1.4) }).urteil, "GRUEN"],
                [
                    lu({ eiche: m(0.3) }).befunde.join(),
                    /eiche: Gegenlicht\/Auflicht 0\.3 < 1\.3/,
                ],
                [lu({ eiche: m(1.4) }, { eiche: { verhaeltnis: 1.0 } }).urteil, "ROT"],
                [
                    lu({ eiche: m(1.4) }, { eiche: { verhaeltnis: 1.35 } }).urteil,
                    "GRUEN",
                ],
                // das Labor misst unter EINEM Licht: gegen die Welt-Seite `sonne`, nie gegen die volle Licht-Kette
                [
                    lu({ eiche: Object.assign(m(1.4), { sonne: { verhaeltnis: 1.0 } }) }, { eiche: { verhaeltnis: 1.4 } }).befunde.join(),
                    /Welt 1 gegen Labor 1\.4 \(nur Sonne\)/,
                ],
                [lu({ birke: { fehler: "keine Laub-Senke" } }).urteil, "ROT"],
                // die Karte gegen ihre Gestalt (A7) — ROT beim Namen
                [lu({ fichte: { stufe: "f:fichte:L1", karte: { verhaeltnis: 1.24, dL: 3.7, dC: 1.4 } } }).befunde.join(), /KARTE fichte: Karte\/Gestalt \(f:fichte:L1\) Luma 1\.24/],
                [lu({ fichte: { karte: { verhaeltnis: 1.04, dL: 0.8, dC: -0.8 } } }).urteil, "GRUEN"],
                // die Karte in der Nacht (F6): ROT beim Namen der Stunde
                [lu({ "fichte@0": { stufe: "f:fichte:L1", karte: { verhaeltnis: 4.737, dL: 16.6, dC: 2.73 } } }).befunde.join(), /KARTE fichte@0: Karte\/Gestalt \(f:fichte:L1\) Luma 4\.737/],
                // ohne das Band die Wirts-Zahlen (Rauheit 0,9, Mikro-Kavität): die Karte nachts 0,544 ihrer Gestalt — ROT nach unten
                [lu({ "fichte@0": { stufe: "f:fichte:L1", karte: { verhaeltnis: 0.544, dL: -3.86, dC: -0.53 } } }).befunde.join(), /KARTE fichte@0: Karte\/Gestalt \(f:fichte:L1\) Luma 0\.544/],
                // die ganze Normale im zum Auge gekippten Rahmen: mittags 1,278 — ROT nach oben
                [lu({ "fichte@0.5": { stufe: "f:fichte:L1", karte: { verhaeltnis: 1.278, dL: 4.21, dC: -1.75 } } }).urteil, "ROT"],
                [lu({ eiche: { karte: { verhaeltnis: 1.02, dL: 0.3, dC: 4.2 } } }).urteil, "ROT"],
                [LL.laubLichtUrteil({}).urteil, "ROT"],
                // DIE FERNE JE STUNDE (F6): Fern-Ring gegen Boden-Satz nachts über Mittag ROT beim Namen
                [lu({ "ring@0.5": fz(1.072, 1.97, -7.21), "ring@0": fz(1.604, 7.04, -4.17) }).befunde.join(), /FERN ring@0: fern\/nah gegen Mittag \(bodenSatz → fern-ring\) Luma 1\.496/],
                [lu({ "ring@0.5": fz(1.038, 0.96, -5.6), "ring@0": fz(1.047, 0.45, -2.82) }).urteil, "GRUEN"],
                [JSON.stringify(lu({ "haus@0.5": fz(0.788, -5.35, -1.7), "haus@0": fz(0.763, -4.17, 1.04) }).zeilen[1]), /"karte":0\.968.*"mittag":0\.788/],
                [lu({ "haus@0": fz(0.763, -4.17, 1.04) }).befunde.join(), /FERN haus@0: ohne die Zeile zu Mittag/],
                // die Krone von oben: Zwei-Strom-Band über der gemessenen Blatt-Albedo
                [LL.kronenReflexionSoll(0.164, [0.5, 1]).join("/"), "0.0705/0.099"],
                [LL.kronenObenUrteil({ welt: { fichte: { oben: { R: 0.08, A: 0.164, tau: [0.5, 1] } } } }).urteil, "GRUEN"],
                [
                    LL.kronenObenUrteil({ welt: { fichte: { oben: { R: 0.15, A: 0.164, tau: [0.5, 1] } } } }).befunde.join(),
                    /fichte: Reflexion 0\.15 außerhalb \[0\.0705, 0\.099\].*besonnte Schale/,
                ],
                [LL.kronenObenUrteil({ welt: { fichte: { oben: { R: 0.03, A: 0.164, tau: [0.5, 1] } } } }).urteil, "ROT"],
                [LL.kronenObenUrteil({ welt: { fichte: { fehler: "keine Laub-Senke" } } }).urteil, "ROT"],
                [LL.kronenObenUrteil({}).urteil, "ROT"],
                ...LL.tagKurveSelbsttest(),
                ...LL.tlqSelbsttest(),
            ];
            const fehl = istSoll(f);
            endeMit(`LAUB-LICHT Selbsttest: ${f.length - fehl.length}/${f.length}`, !fehl.length);
        }
        const welt = {};
        // Das Exemplar je Art: das nächste zum Messort Wiese (spec/profiband/haushalt.json) — derselbe Baum in jedem Lauf.
        // `--ort genesis`: die Bäume der Ankunft (A7, die Karte gegen ihre Gestalt)
        const wiese = require("../spec/profiband/haushalt.json").messorte.find((m) => m.id === (opt("--ort") || "wiese"));
        // `--oben`: dasselbe Exemplar lotrecht von oben, die Reflexion der Krone gegen das Zwei-Strom-Band
        // (`kronenObenUrteil`). Die Arten stehen hinter `--laub`, ohne Liste eiche,birke (ein folgender Schalter ist keine Art).
        const oben = hat("oben");
        const arten = opt("--laub") && !String(opt("--laub")).startsWith("--") ? opt("--laub") : "eiche,birke";
        // DAS SPIEL-AUGE (S2b): `--wechsel f` das Auge im f-fachen Abstand, ab dem das Spiel die Karte zeigt, `--auge h` die
        // Augenhöhe (Ego 1,6 · Third 3,5), `--hang g` ein Exemplar am Hang (Gefälle ≥ g), das Auge talwärts
        // DIE STUNDEN (F6): `--uhr 0.5,0.25,0` misst jede Art je Stunde (Mittag · Dämmerung · Nacht) — die Karte antwortet dem
        // Licht der Uhr wie ihre Gestalt; die Zeile heißt `<art>@<uhr>`
        const uhren = opt("--uhr") === undefined ? [null] : String(opt("--uhr")).split(",").map(Number);
        // DIE FERNE JE STUNDE (F6): zwei Namen der Liste gehen den Weg der Karte (dasselbe Auge, zwei Stufen) — `ring` Boden-Satz
        // gegen Fern-Ring am Messort, `haus` L0 gegen L2 im Spiel-Abstand am Messort dorf (der Dorf-Zug baut es beim Spieler)
        const dorf = require("../spec/profiband/haushalt.json").messorte.find((m) => m.id === "dorf");
        // `--eigen` die Wand der Karte (gate:licht-weg:echt): die Welt als Kind, gestoppt nach der letzten Zeile
        const halt = await eigeneWelt();
        try {
            // DER PLAN JE ART (w4-proben-tempo2, 31.10.): Exemplar und Auge einer Art hängen nie an der Uhr — jede Uhr nach der ersten ruft
            // den Plan nur der Stunde wegen (sein Ruf stellt sie) und schwingt ein, wo der Spieler nach der Zeile davor steht — am Auge des
            // Plans, die Schüsse stellen nur die Kamera (`auge`); bis dahin je Uhr der Gang zum Anker, der Plan samt seinem Einschwingen und
            // der Gang zurück ans Auge
            for (const art of String(arten).split(",")) { let plan = null; for (const uhr of uhren) {
                const zeile = uhr == null ? art : `${art}@${uhr}`;
                // DER LICHTWEG (Licht K3): `panorama`, `feld`, `spiegel` und `wasser` (eine Zahl stellt die Fläche senkrecht, Grad neben
                // der Sonne) — die graue Fläche im Licht der Welt gegen das Licht des Wegs
                if (/^(panorama|feld|spiegel|wasser)\d*$/.test(art)) {
                    if (!Object.keys(welt).length) await umstellen({ ort: "dorf" }); // der Feld-Pass steht erst im Takt
                    welt[zeile] = ergebnis(await evalRuf(`return await __lichtWeg({ weg: "${art}", uhr: ${uhr} });`)); // ein Wurf des Wegs reist als `fehler` beim Namen
                    continue;
                }
                const [haus, boden] = [art === "haus", art === "ring"];
                const anker = haus || boden ? dorf.spieler : wiese.spieler;
                if ((haus || boden) && !(welt[`haus@${uhren[0]}`] || welt[`ring@${uhren[0]}`])) await umstellen({ ort: "dorf" });
                const spiel = `wechsel: ${Number(opt("--wechsel", 0)) || 0}, augeH: ${Number(opt("--auge", 1.7)) || 1.7}, hang: ${Number(opt("--hang", 0)) || 0}, uhr: ${uhr}, haus: ${haus}, boden: ${boden}`;
                const c = `return await __laubGegenlicht(Object.assign({ art: ${JSON.stringify(art)} }, __o));`;
                const ein = () => hat("karte") && rufe("/lauf", { sek: 5, ein: 8, ruhe: 120, regler: "voll" });
                // `--abstand m`: der Augen-Ort so weit vom Fuß (die Stufe folgt dem Spieler: nah L0, weiter L1)
                const planRuf = () => rufe("/eval", { code: `const __o = { plan: true, anker: ${JSON.stringify(anker)}, abstand: ${Number(opt("--abstand", 8)) || 8}, ${spiel} }; ${c}` });
                if (plan) await planRuf(), await ein();
                else {
                    // am Anker stehen: welche Bäume eine nahe Stufe (eine Laub-Senke) tragen, folgt dem Spieler
                    await umstellen({ x: anker[0], z: anker[1] });
                    // die Stufen der Gestalten schwingen ein (nach dem Umstellen fehlt dem Plan der Karte die Laub-Senke)
                    for (let i = 0; i < (hat("karte") ? 6 : 1) && !(plan && !plan.fehler); i++, await ein()) plan = (await planRuf()).ergebnis;
                    if (!plan || plan.fehler) {
                        welt[zeile] = plan || { fehler: "kein Plan" };
                        plan = null;
                        continue;
                    }
                    await umstellen({ x: plan.auge[0], z: plan.auge[1] });
                    await ein();
                }
                // `--karte` (A7): dasselbe Auge, erst die Gestalt in ihrer Stufe, dann die Karte (Schwellen 0,3/0,6 m), danach zurück
                // — auch der Boden: Boden-Satz und Fern-Ring aus dem fernen Auge der Naht (zwei Augen maßen den Blickwinkel mit, Licht K3)
                const k = (n) => evalRuf(`const __o = { ziel: ${JSON.stringify(plan.ziel)}, auge: ${JSON.stringify(boden ? plan.fern : plan.auge)}, karte: ${n}, stufe: ${haus ? (n === 1 ? 0 : 2) : null}, ${spiel} }; ${c}`);
                // `plan.l1` hält das Exemplar im Spiel-Abstand auf L1, 0,6 m jede Krone auf der Karte, null stellt zurück; das Haus: Schuss 1
                // in L0 (`t01`: beide Schwellen über dem Auge), Schuss 2 in L2 (`stufe`, sonst urteilt die Linse laut)
                const stufen = async (t12, t01) => {
                    const D = "const D = r.constructor.LOD_DISTANCES; window.__karteD = window.__karteD || [D.thresh01, D.thresh12];";
                    // die nahen Bäume wählen sofort neu, am Abstand ohne Zustand: die neuen Schwellen sind eine neue Epoche der Grenzen
                    // (`_stufenSchirm` → `_tickArchitectureLOD`, w8-linsen-blick — bis dahin stand das Exemplar im Karten-Schuss auf L0)
                    await evalRuf(t12 == null ? `${D} [D.thresh01, D.thresh12] = window.__karteD; window.__karteD = null; return 1;` : `${D} D.thresh01 = ${t01 == null ? `Math.min(window.__karteD[0], ${t12} / 2)` : t01}; D.thresh12 = ${t12}; return 1;`);
                    await ein();
                };
                if (hat("karte")) {
                    if (haus) await stufen(plan.l1, plan.l1);
                    else if (opt("--wechsel") && !boden) await stufen(plan.l1);
                    // die Gestalt des Exemplars kann noch reisen (L1 im Bau): bis zu drei Läufe mehr, sonst urteilt die Linse laut
                    for (let i = 0; i < 4 && ((await k(1)).ergebnis || {}).fehler; i++) await ein();
                    if (!boden) await stufen(0.6);
                }
                const w = hat("karte")
                    ? (await k(2)).ergebnis
                    : (await evalRuf(`const __o = { ziel: ${JSON.stringify(plan.ziel)}, oben: ${oben} }; ${c}`)).ergebnis;
                if (hat("karte") && !boden) await stufen(null);
                const ordner = opt("--ordner");
                if (w?.karte && ordner)
                    w.karte.png.forEach((p, i) => pngDatei(path.join(ordner, `karte-${zeile}-${i ? "karte" : "gestalt"}.png`), p));
                if (w?.karte) delete w.karte.png;
                if (w?.oben?.png) {
                    if (ordner)
                        pngDatei(path.join(ordner, `krone-${art}-oben.png`), w.oben.png);
                    delete w.oben.png;
                }
                if (w?.gegen)
                    for (const k of ["gegen", "auf"]) {
                        if (ordner)
                            pngDatei(path.join(ordner, `laub-${art}-${k}.png`), w[k].png);
                        delete w[k].png;
                    }
                welt[zeile] = w;
            } }
        } finally {
            if (halt) await halt();
        }
        if (oben) {
            const u = LL.kronenObenUrteil({ welt });
            console.log(JSON.stringify({ welt, zeilen: u.zeilen }, null, 1));
            urteilEnde("KRONE-OBEN", u);
        }
        const u = LL.laubLichtUrteil({ welt });
        // `--datei`: die Welt-Seite für das Labor-Urteil (diag-albedo-tafel.cjs --laub --welt <datei>)
        dateiAb({ welt });
        console.log(JSON.stringify({ welt, zeilen: u.zeilen }, null, 1));
        urteilEnde("LAUB-LICHT", u);
    } else if (cmd === "licht") o = await rufe("/licht", { ist: opt("--ist"), uhr: opt("--uhr") && Number(opt("--uhr")) });
    else if (cmd === "fluss") o = await rufe("/fluss", {});
    else if (cmd === "puffer" && hat("gang")) {
        o = await rufe("/gang", { min: opt("--gang") });
        console.log(JSON.stringify(o, null, 1));
        endeMit(o.urteil && !o.urteil.length ? "GANG GRÜN" : "GANG ROT", o.urteil && !o.urteil.length);
    } else if (cmd === "puffer" && hat("halde"))
        o = await rufe("/halde", { datei: opt("--halde"), tiefe: opt("--tiefe"), top: opt("--top"), tief: argv.filter((x, k) => argv[k - 1] === "--tief") }); // prettier-ignore
    else if (cmd === "puffer") o = await rufe("/puffer", { top: opt("--top") });
    else if (cmd === "wirt" && SELBST) {
        selbsttestEnde(await WW.wirtSelbsttest(), "die Wirt-Wache nennt jeden Haken am Wirt (r, Prototyp, r.state, window) und setzt ihn zurück, die Marke sieht den Kontext, den eine Probe hält, hält sie ihn über der Schwelle, ist der Preis UNGEMESSEN — die Welt, die sie baute, nicht; die Mutante von main (der Haken der Hülle) besteht nicht");
        process.exit(0);
    } else if (cmd === "wirt") o = await rufe("/wirt", { gib: hat("gib"), heap: hat("heap") });
    else if (cmd === "diaet") {
        if (SELBST) {
            const f = DIAET.selbsttest();
            // der Selbsttest: das Diät-Urteil nennt die Wiederholung im Stand, den Refresh ohne Änderung, die Prüfung ohne
            // Meldung und eine blinde Linse beim Namen
            selbsttestEnde(f);
            process.exit(0);
        }
        o = await rufe("/diaet", {
            frames: a[0],
            modus: opt("--modus", "ruhe"),
            grad: opt("--grad"),
            tiere: opt("--tiere", "halten"),
        });
        if (o?.urteil) endeMit(o, !o.urteil.length);
    } else if (cmd === "stand")
        o = await rufe("/stand", {
            n: a[0],
            ein: opt("--ein"),
            ruhe: opt("--ruhe"),
            regler: opt("--regler", "voll"),
            tiere: opt("--tiere", "frei"),
            sim: opt("--sim"),
        });
    else if (cmd === "sicht")
        o = await rufe("/sicht", {
            ruhe: opt("--ruhe"),
            sonne: opt("--sonne"),
            drehen: opt("--drehen"),
            drehGrad: opt("--dreh-grad"),
            gehen: opt("--gehen"),
            tag: opt("--tag", "laeuft"),
            ein: opt("--ein"),
            regler: opt("--regler", "voll"),
        });
    else if (cmd === "zaehlen")
        o = await rufe(
            "/zaehlen",
            Object.assign(
                { alle: hat("alle") },
                a.length >= 6 ? { px: a[0], py: a[1], pz: a[2], lx: a[3], ly: a[4], lz: a[5] } : {}
            )
        );
    else if (cmd === "weg" || cmd === "runde") {
        // der Weg des Speichers (H8) · die Runde des Speichers (dieselbe Runde zweimal, Zensus an der Start-Pose)
        const o = await require("./lib/speicher-proben.cjs")[cmd === "weg" ? "wegFahrt" : "rundeFahrt"]({ umstellen, rufe });
        endeMit(o.text, o.gruen);
    } else if (cmd === "band") {
        o = await rufe("/band", {
            ort: opt("--ort"),
            datei: opt("--datei"),
            proben: opt("--proben"),
            capMs: opt("--cap") ? Number(opt("--cap")) * 1000 : undefined,
        });
        if (o?.tabelle) endeMit(o.tabelle + "\n\n" + (o.datei || ""), o.urteil === "GRUEN" && (!o.stempel || o.stempel.urteil === "GRUEN"));
    } else if (cmd === "ratsche") {
        // DIE RATSCHE AUS EINER SERIE (nur Node): ≥ 4 eingeschwungene Band-Messungen aus Erst- UND Zweit-Boot an EINEM Ort ×
        // Gerät × Sicht und EINER Version; die Hülle zieht nur bei sauberer LINSE nach (setzt, senkt, hebt nie), `--neu`
        // ist der RE-MINT. Die Serie: jede .json der Befehlszeile (`--neu` ist ein Schalter ohne Wert).
        const dateien = argv
            .slice(1)
            .filter((x) => /\.json$/i.test(x))
            .map((f) => path.resolve(f));
        const laeufe = dateien.map((f) => {
            const j = jsonLesen(f);
            const e = Array.isArray(j.schritte) ? j.schritte.find((x) => x.name === "band") : null;
            return e ? e.ergebnis?.messung || null : j;
        });
        const neu = hat("neu");
        const nurVram = opt("--nur") === "vram";
        const fehler = [];
        if (laeufe.length < 4) fehler.push(`${laeufe.length} Läufe — die Serie braucht mindestens vier`);
        const eins = (name, werte) => {
            const w = [...new Set(werte)];
            if (w.length !== 1 || w[0] == null) fehler.push(`${name} ${w.join(" / ") || "?"} — die Serie steht an EINEM ${name}`);
            return w[0];
        };
        const ortId = eins("Ort", laeufe.map((u) => (u ? u.ort : null)));
        const geraet = eins("Gerät", laeufe.map((u) => (u?.geraet ? u.geraet.schluessel : null)));
        const sicht = eins("Sicht", laeufe.map((u) => (u ? u.sicht : null)));
        const version = eins("Version", laeufe.map((u) => (u ? u.version : null)));
        if (opt("--ort") && opt("--ort") !== ortId) fehler.push(`--ort ${opt("--ort")}, die Serie steht an ${ortId}`);
        if (fehler.length) endeMit("Ratsche NICHT nachgezogen:\n  " + fehler.join("\n  "));
        const ratscheSpec = BAND.ladeSpec(ortId, { geraet, sicht });
        const { haushalt, ort } = ratscheSpec;
        const alt = BAND.ratscheVon(ratscheSpec);
        if (!alt) endeMit(`Ratsche NICHT nachgezogen: ${ratscheSpec.ratscheDatei} fehlt — jeder Ort × Gerät × Sicht trägt seine Datei`);
        const ratsche = neu ? BAND.ratscheNeu(alt) : alt;
        const boots = new Set(laeufe.map((u) => u.boot && u.boot.art));
        if (!boots.has("erst") || !boots.has("zweit"))
            fehler.push(`Boot-Arten ${[...boots].join("/")} — Erst- UND Zweit-Boot`);
        laeufe.forEach((u, i) => {
            const n = path.basename(dateien[i]);
            if (!u.roh) fehler.push(`${n}: kein Rohes (eine Messung vor der Serien-Ratsche)`);
            if (u.echt !== true) fehler.push(`${n}: nicht die echte GPU (start --echt)`);
            if (u.amMessort !== true) fehler.push(`${n}: nicht am Messort ${ort.id} ${ort.ortPose ? "(Pose aus dem Plan)" : ort.spieler.join(" ")}`);
            // Die Orts-Wache: der Lauf stand im Zustand des Orts (Aufstellung, Dorf-Zug, Ort-Takt, Blick, Sicht).
            for (const f of BAND.ortGestellt(ort, u.zustand, sicht)) fehler.push(`${n}: ${f}`);
            if (!u.messung || u.messung.eingeschwungen !== true) fehler.push(`${n}: nicht eingeschwungen`);
        });
        if (fehler.length) endeMit("Ratsche NICHT nachgezogen:\n  " + fehler.join("\n  "));
        const h = BAND.bandHuelle(laeufe.map((u) => u.roh));
        const u = BAND.bandUrteil(Object.assign({ haushalt, ratsche: alt, ort, ratscheDatei: ratscheSpec.ratscheDatei }, h));
        Object.assign(u, { messung: null, boot: null });
        console.log(BAND.bandTabelle(u));
        // `--nur vram` zieht nur den Speicher nach: dann zählen nur die Speicher-Befunde der LINSE; der Re-Mint lässt die
        // Ratschen-Zeilen der alten Ratsche aus (er ersetzt sie), Haushalt, Namen und Lecks nie.
        const linse = (u.rot || []).filter((r) => ["unbenannt", "haushalt", "ratsche", "leck"].includes(r.art));
        const sperrt = nurVram ? BAND.vramBefunde(u) : neu ? linse.filter((r) => r.art !== "ratsche") : linse;
        if (sperrt.length) endeMit("\nRatsche NICHT nachgezogen: LINSE ROT — erst die Befunde heilen:\n  " + sperrt.map((r) => r.text).join("\n  "));
        const r = BAND.ratscheNachziehen(
            ratsche,
            u,
            {
                datum: new Date().toISOString(),
                version,
                ort: ort.id,
                geraet,
                geraetText: laeufe[0].geraet.text,
                sicht,
                eingeschwungen: true,
                neu: neu || undefined,
                laeufe: laeufe.length,
                boots: laeufe.map((x) => x.boot.art + "/" + x.boot.ladungen),
                dateien: dateien.map((d) => path.basename(d)),
            },
            opt("--nur")
        );
        // Was der Re-Mint HEBT, steht beim Namen (der Commit trägt es): jede Zeile über der alten Ratsche.
        const hebt = [];
        if (neu)
            for (const [id, rz] of Object.entries(r.ratsche.klassen))
                for (const [p, z] of Object.entries(rz))
                    for (const g of ["befehle", "dreiecke"]) {
                        const a0 = ((alt.klassen[id] || {})[p] || {})[g];
                        if (z[g] != null && a0 != null && z[g] > a0) hebt.push(`${id}.${p}.${g} ${a0} → ${z[g]}`);
                    }
        BAND.schreibeRatsche(ratscheSpec.ratscheDatei, r.ratsche);
        endeMit(
            `\nRatsche ${ratscheSpec.ratscheDatei} (Ort ${ort.id} × ${geraet} × ${sicht}, V${version}) ` +
                `${neu ? "NEU GEMINTET" : "nachgezogen"} (${r.aenderungen.length}): ${r.aenderungen.join(" · ") || "nichts fiel"}` +
                (neu ? `\nDer Re-Mint hebt ${hebt.length} Zeilen: ${hebt.join(" · ") || "keine"}` : ""),
            true
        );
    } else if (cmd === "lauf" && opt("--buehne")) {
        // DIE ISOLIERTE BÜHNE DER HERDE (`lauf --buehne herde [--art wolf] [--kontakt] [--ordner d] [--eigen]`): die Probe herde-bild der
        // Familie gate:kreatur-takt (scripts/lib/kreatur-proben.cjs — derselbe Wurf, derselbe Takt, die Kamera H 40 m quer, der Fahrplan
        // stehen → äsen → ziehen → flucht) in der laufenden Welt; `--kontakt` schießt je Zustand drei Bilder im Ausgabe-Pfad (Schirm-Größe,
        // die Tiere frei) von H und je eines von der nahen Kamera N und fügt den Kontaktbogen (je Zustand die Zeile H, darunter N).
        // Abgelegt: kontakt-<art>.jpg, die zwölf Bilder H, die zwölf N (-nah), mess-<art>.json (S1–S5 mit Einheit).
        // Exit 1 nur, wenn die Bühne selbst nicht misst (Wurf, Bewegung, Bilder); das Soll S1–S5 steht als Zeile, ROT ist der Stand.
        if (opt("--buehne") !== "herde") endeMit(`--buehne kennt „herde“, nicht „${opt("--buehne")}“`);
        const KP = require("./lib/kreatur-proben.cjs");
        const art = opt("--art", "hirsch") === "wolf" ? "wolf" : "hirsch";
        const halt = await eigeneWelt();
        const t0 = Date.now();
        // die EINE Warte der Familie (diag-kreatur-takt `bereit` + `einschwingen`): erwacht samt Voxel-Worker, dann steht die Welt
        const a1 = await rufe("/eval", {
            name: "herdeBild",
            code: `if (!window.__fehlt) { ${require("./lib/welt-boot.cjs").CODE_OF_SEITE} } await window.__weltDa((r) => r.state.voxelWorkerReady); await window.__weltStehtNach(() => { try { r._gameLoopTick(performance.now()); } catch {} }); return await (${KP.KREATUR_PROBEN_SRC})(r, T, ${JSON.stringify({ proben: ["herde-bild"], art, bilder: hat("kontakt") })});`, // prettier-ignore
        });
        if (halt) halt();
        const z = ergebnis(a1)["herde-bild"];
        if (!z || z.fehler) endeMit(`BÜHNE ROT: ${z ? z.fehler : JSON.stringify(a1).slice(0, 600)}`);
        const ordner = path.resolve(opt("--ordner") || ablage(`herde-${art}-${Date.now()}`));
        fs.mkdirSync(ordner, { recursive: true });
        const jpgAb = (datei, url) => fs.writeFileSync(path.join(ordner, datei), Buffer.from(url.split(",")[1], "base64"));
        for (const b of z.jpg || []) jpgAb(`bild-${art}-${b.zustand}-${b.t}s.jpg`, b.jpg);
        for (const b of z.jpgNah || []) jpgAb(`bild-${art}-${b.zustand}-${b.t}s-nah.jpg`, b.jpg);
        if (z.bogen) jpgAb(`kontakt-${art}.jpg`, z.bogen);
        const u = KP.urteil("herde-bild", z);
        const mess = Object.assign({}, z, { jpg: undefined, jpgNah: undefined, bogen: undefined, wandMs: Date.now() - t0, urteil: u.ok ? "GRÜN" : "ROT", befunde: u.grund ? u.grund.split(" · ") : [] }); // prettier-ignore
        jsonAb(path.join(ordner, `mess-${art}.json`), mess);
        const zeile = (s) => mess.befunde.filter((b) => b.startsWith(s + ":") || b.startsWith(s + " "));
        for (const s of ["S1", "S2", "S3", "S4", "S5"]) {
            const rot = zeile(s);
            const ungemessen = s === "S5" && art !== "wolf";
            console.log(`${s} ${ungemessen ? "ungemessen (S5 urteilt --art wolf)" : rot.length ? "ROT — " + rot.join(" · ") : "GRÜN"}`);
        }
        console.log(`BÜHNE ${z.n}/${z.soll} ${z.art}, Bewegung ${z.bewegungM} m, Stufen äsen Leib ${z.phasen[1].leib} · Satz ${z.phasen[1].satz} · fern ${z.phasen[1].fern}, ${z.ms} ms ohne Bilder, ${z.schussMs} ms Bilder → ${ordner}`); // prettier-ignore
        const kaputt = [
            z.n !== z.soll && `der Wurf trägt ${z.n} von ${z.soll}`,
            !(z.bewegungM > 1) && `die Tiere stehen (Bewegung ${z.bewegungM} m)`,
            hat("kontakt") && !(z.bogen && z.jpg.length === 12 && (z.jpgNah || []).length === 12) && `der Bogen trägt ${(z.jpg || []).length} von 12 Bildern H und ${(z.jpgNah || []).length} von 12 N`,
        ].filter(Boolean);
        endeMit(kaputt.length ? `BÜHNE ROT: ${kaputt.join(" · ")}` : "BÜHNE GRÜN — sie misst; das Soll S1–S5 steht oben", !kaputt.length); // prettier-ignore
    } else if (cmd === "lauf") {
        if (SELBST) {
            selbsttestEnde([...ZL.zweiGipfelSelbsttest(), ...ZL.belegungSelbsttest(), ...buehneSelbsttest(), ...nahFolgtSelbsttest(), ...schussSelbsttest().map((x) => "Schuss: " + x)], "die Pass-Teilung trennt zwei Gipfel " +
                "(rein = der untere, anteilOben genau) und lässt einhöckrige Pässe ganz; die Belegung nennt eine Pflicht-Last je " +
                "Bild beim Klassen-Namen über dem Boden des Geräts (Spiel ohne Last auf einem schnellen und einem langsamen GRÜN, mit 1,0 ms " +
                "Last auf beiden ROT, mit 0,3 ms GRÜN, ohne Leer-Messung UNGEMESSEN beim Namen) und lässt vertagbare Zeitgeber im " +
                "Bild-Fenster GRÜN; die Bühne stellt n Tiere im Ring auf Land, " +
                "füllt nur auf und bricht ohne Platz laut; der Schuss lässt die Leiber am Auge wählen (der Schuss ohne _leiberAmAuge ROT)");
            process.exit(0);
        }
        o = await rufe("/lauf", {
            sek: a[0],
            ein: opt("--ein"),
            regler: opt("--regler", "frei"),
            tiere: opt("--tiere", "halten"),
            wetter: opt("--wetter"),
            ruhe: opt("--ruhe", 0),
            wandern: opt("--wandern"),
            luecke: opt("--luecke", 0),
        });
        if (o.kreis) console.log("KREIS " + JSON.stringify(o.kreis));
        // DIE LÜCKE DER BAHN (`--luecke s` mit `--wandern bahn|fahrt`): je Schuss die Lücke je Kachel gegen dieselbe Pose in Ruhe
        if (o.bahnLuecke) {
            const je = o.bahnLuecke.je, ganz = je.filter((x) => x.luecke <= ZL.LUECKE_SOLL).length;
            console.log("LUECKE " + ganz + " von " + je.length + " Bildern ganz (Lücke je Kachel ≤ " + 100 * ZL.LUECKE_SOLL + " %), max " + (100 * Math.max(0, ...je.map((x) => x.luecke))).toFixed(2) + " % · " + JSON.stringify(je));
        }
        // Die Wetter-Wache (ein Lauf, der das Wetter nicht hält) und die Belegung enden mit Exit 1 und nennen den Täter.
        const rot = [
            o.wetterHalt?.urteil === "ROT" && `WETTER-WACHE ROT: ${o.wetterHalt.taeter.join(" · ")}`,
            // UNGEMESSEN (der Boden des Geräts fehlt) urteilt nicht GRÜN: Exit 1 beim Namen wie ROT
            /^(ROT|UNGEMESSEN)$/.test(o.belegung?.urteil || "") && `BELEGUNG ${o.belegung.urteil}: ${o.belegung.befund}`,
            o.buehnenTiere < Number(opt("--tiere")) && `BÜHNE ROT: ${o.buehnenTiere} von ${opt("--tiere")} Tieren stehen am Ende`,
        ].filter(Boolean);
        if (rot.length) endeMit(JSON.stringify(o, null, 1) + "\n" + rot.join("\n"));
    } else if (cmd === "haenger" || cmd === "takt") {
        // `takt` ist die Takt-Spitze des Gehens (Bahn, 30 s nach 2 s Einschwingen), `haenger` die Hänger über der Schwelle
        const spitze = cmd === "takt";
        if (SELBST) {
            const f = HL.selbsttest();
            // der Selbsttest: die Hänger-Linse nennt Takt-Last, Neben-Last, Collector, GPU-Warten nach synchronen Pipelines und den
            // Auftrag des GPU-Prozesses beim Namen, die Takt-Marken legen die Stichproben der Spur auf die Takte; die Takt-Spitze
            // nennt eine 3-ms-Last je 10. Takt allein beim Namen und ist ohne Last GRÜN, in Fahrt ein computeVertexNormals im Takt
            // beim Namen und einen stehenden Wagen; die Halter der Ankunft nennen jede Aufgabe ≥ 50 ms vor dem ersten Bild mit
            // Funktion und Datei:Zeile, nie eine danach, und sind blind ROT; ein verlorener ProfileChunk reißt keine Linse und
            // steht beim Namen
            selbsttestEnde(f);
            process.exit(0);
        }
        // `--auswerten <x.roh.json>`: ein gesicherter Lauf neu geurteilt (nur Node — eine andere Schwelle, eine neue Linse)
        if (opt("--auswerten")) {
            const { roh, spur } = jsonLesen(opt("--auswerten"));
            const w = HL.linseWerten(roh, spur, { spitze, schwelle: opt("--schwelle"), posten: opt("--posten") });
            console.log(w.tabelle);
            if (w.befunde.length) console.log("\nLINSE ROT:\n  " + w.befunde.join("\n  "));
            process.exit(w.befunde.length ? 1 : 0);
        }
        o = await rufe("/haenger", {
            spitze,
            sek: opt("--sek", a[0] || (spitze ? 30 : undefined)),
            ein: opt("--ein", spitze ? 2 : undefined),
            regler: opt("--regler", "voll"),
            tiere: opt("--tiere", "frei"),
            wetter: opt("--wetter"),
            wandern: opt("--wandern", spitze ? "bahn" : "aus"),
            schwelle: opt("--schwelle", 100),
            posten: opt("--posten"),
            probe: hat("probe"),
            json: opt("--json"),
        });
        if (!o || o.fehler || !o.tabelle) endeMit(o);
        console.log(o.tabelle + "\n\n" + o.datei);
        if (o.befunde.length) console.log("\nLINSE ROT:\n  " + o.befunde.join("\n  "));
        process.exit(o.befunde.length ? 1 : 0);
    } else if (cmd === "schirm") {
        o = await rufe("/schirm", { datei: opt("--datei"), regler: opt("--regler", "frei") });
        // DER SCHIRM-ANTEIL DER OBERFLÄCHE vorn (werk 12, scripts/lib/schirm-proben.cjs `oberflaecheAnteil`): jedes Bild nennt, wie
        // viel die Oberfläche von ihm deckt — lesend neben dem Akt, die Tür bleibt, wie sie ist
        const flaeche = await rufe("/lesen", { code: `return (${SP.oberflaecheRechtecke})()`, name: "oberflaeche" }).catch(() => null); // prettier-ignore
        if (flaeche && flaeche.ergebnis && flaeche.ergebnis.teile) console.log(SP.oberflaecheZeile((o.oberflaeche = SP.oberflaecheAnteil(flaeche.ergebnis)))); // prettier-ignore
        const L = o && o.leiber;
        if (L && L.n) console.log(`LEIBER ${L.ganz ? "GRÜN" : "ROT"}: ${L.n - L.halb} von ${L.n} Leibern näher als ${L.nahM} m ganz (${L.teile} Teile)${L.ganz ? "" : " — " + L.fehlt.join(", ")}`);
        if (L && !L.ganz) endeMit(o, false);
    }
    else if (cmd === "fenster") o = await rufe("/fenster", { w: a[0], h: a[1] });
    else if (cmd === "gpu-fehler") {
        o = await rufe("/gpu-fehler", { selbsttest: SELBST });
        const Z = o.zerstoert || [], s = Z.find((z) => z.pass === "selbsttest");
        if (SELBST) endeMit(s && /destroy/.test(s.zerstoerer) ? `SELBSTTEST GRÜN — die zerstörte Bindung steht beim Namen: ${s.weg}, ${s.zerstoerer.slice(0, 120)}` : `SELBSTTEST ROT — blind (${Z.length} genannt)`, !!s); // prettier-ignore
        if (Z.length) console.log(`ZERSTÖRTE BINDUNG ROT ×${Z.length}: ${Z.slice(0, 3).map((z) => `${z.pass} · ${z.weg} · ${z.objekt || "?"} · ${z.zerstoerer}`).join(" | ")}`.slice(0, 1200)); // prettier-ignore
    }
    else if (cmd === "gpu-bank") o = await rufe("/gpu-bank", { n: a[0], runden: opt("--runden", 3) });
    else if (cmd === "latenz") {
        if (SELBST) {
            selbsttestEnde(HL.latenzSelbsttest(), "das Latenz-Urteil nennt jede fehlende Größe beim Namen"); // ohne Welt: das Urteil
            process.exit(0);
        }
        // die Verzug-Probe (in der Welt): 3 Bilder Verzug im Eingabe-Pfad sind ROT und heben den Median um mindestens 2 Bilder
        const reihe = { proben: opt("--proben", 50), sichten: opt("--sicht", "ego,third"), verben: opt("--verb", "gehen,wechsel") };
        const selbst = hat("verzugprobe"), klein = { proben: 12, sichten: "ego", verben: "gehen" };
        o = await rufe("/latenz", selbst ? klein : reihe);
        const mit = selbst && (await rufe("/latenz", Object.assign({ verzug: 3 }, klein)));
        if (opt("--json")) jsonSchreiben(opt("--json"), selbst ? { ohne: o, mit } : o);
        for (const x of [o, mit].filter(Boolean)) {
            for (const [n, e] of Object.entries(x.reihen || {})) console.log(n, JSON.stringify(e));
            console.log(`LATENZ ${x.urteil} (Bild ${x.bildMs} ms) ${x.rot ? x.rot.join(" · ") : x.fehler}`);
        }
        const g = (x) => ((x.reihen || {})["ego/gehen"] || {}).p50; // ein Lauf mit `fehler` trägt keine Reihe
        const hub = mit && +(g(mit) - g(o)).toFixed(1);
        const gut = selbst ? mit.urteil === "ROT" && hub >= 2 * o.bildMs : o.urteil === "GRÜN";
        if (selbst) console.log(`VERZUGPROBE ${gut ? "GRÜN" : "ROT"}: Verzug 3 Bilder hebt p50 um ${hub} ms ${o.fehler || mit.fehler || ""}`);
        process.exit(gut ? 0 : 1);
    }
    else if (cmd === "kante") o = await AU.laubKanteGang({ rufe, umstellen, evalRuf, eigeneWelt, ergebnis }); // lod.K1#1, gate:laub-kante
    else if (cmd === "stufen") endeMit(...(await SP.stufenGang({ rufe, umstellen, eigeneWelt, opt, hat }))); // gate:schirm-stufen
    else if (cmd === "ziele") {
        o = await rufe("/ziele", { n: opt("--n"), json: opt("--json") });
        if (o?.tabelle) endeMit(o.tabelle + "\n" + o.datei, o.ok);
        endeMit(o);
    } else if (cmd === "zerlegen") {
        const bi = argv.indexOf("--bilder");
        o = await rufe("/zerlegen", {
            runden: opt("--runden"),
            n: opt("--n"),
            nur: opt("--nur"),
            json: opt("--json"),
            bilder: bi < 0 ? false : argv[bi + 1] && !argv[bi + 1].startsWith("--") ? argv[bi + 1] : true,
            selbsttest: SELBST,
            last: opt("--last"),
        });
        if (o?.tabelle) endeMit(o.tabelle + "\n\n" + o.datei + (o.ordner ? "\n" + o.ordner : ""), o.ok);
        if (!o || o.fehler) endeMit(o);
    } else if (cmd === "shader") {
        if (SELBST) {
            const f = SK.selbsttest();
            // der Selbsttest: die Shader-Kosten-Linse zählt Orte, Arten, Arbeit, Rauschen und den Stoff-Graph, das Urteil nennt
            // jeden Bruch
            selbsttestEnde(f);
            process.exit(0);
        }
        o = await rufe("/shader", {
            nur: opt("--nur"),
            top: opt("--top", 30),
            ordner: opt("--ordner"),
            stoff: opt("--stoff"),
            gegen: opt("--gegen"),
            datei: opt("--datei"),
        });
        // Ein Fehler ist nie grün: ohne Tabelle und Urteil endet der Befehl mit Exit 1.
        if (!o || o.fehler || !o.tabelle || !Array.isArray(o.rot)) endeMit(o);
        console.log(o.tabelle + (o.ordner ? "\n" + o.ordner : ""));
        if (o.stoff)
            console.log("\n" + o.stoff.tabelle + "\nBudget " + o.stoff.name + " " + JSON.stringify(o.stoff.budget));
        endeMit(o.rot.length ? "\nROT:\n  " + o.rot.join("\n  ") : "\nGRÜN", !o.rot.length);
    } else if (cmd === "reload") {
        nervImpuls();
        o = await unterStimme("reload", () => rufe("/reload"));
    }
    else if (cmd === "stop") o = await rufe("/stop");
    else {
        endeMit(ausDatei(__filename).split('"use strict"')[0].trimEnd());
    }
    // `fehler` als Zeichenkette ist das Versagen des Befehls; als Liste ist es das Konsolen-Buch der Sitzung (pageerror und
    // WebGPU-Meldungen, auch INFO) — ein Buch urteilt nicht, und `[]` ist wahr: status · wache · stand · lauf endeten immer mit 1.
    // `bild --zeit`: die Böe ROT (`zeit.rot`) endet mit Exit 1
    const u = befehlUrteil(o);
    if (u.befund) console.error("ROT: " + u.befund);
    endeMit(o, u.gruen);
});
