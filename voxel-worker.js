// =============================================================================
// voxel-worker.js — AnazhRealm Worker für Voxel-Density-Sampling
//
// V9.89 (Welle Perf-3.c Phase 1 — Worker-Foundation): mirror der Density-Pipeline
// aus dem Stamm (`stamm/`) für den Web-Worker-Kontext. Der Worker bekommt einen
// State-Snapshot per `init`-Message (Seed, Atlas, voxelEdits,
// baseHeight, waterLevel), Delta-Updates bei Welt-Mutationen, und beantwortet
// `density-grid`-Requests mit einem Float32Array via Transferable (zero-copy).
//
// Heilige Lektion gewahrt (der Stamm bleibt EINE Klasse): dies ist eine
// BAUSTELLE (separate Ausführungs-Umgebung), kein Domäne-Modul-Split. Die
// Funktions-Namen + Logik spiegeln 1:1 die Main-Thread-Implementierung — wer
// einen Algorithmus dort ändert, MUSS hier mit-wandern (Determinismus-Test im
// playtest verifiziert bit-identische Output bei jedem Lauf).
//
// Profi-Vorbild Subnautica/NMS/Astroneer: Welt-Density läuft in Workers parallel
// zum Main-Thread, dieser braucht nur noch Iso-Meshing + Collision-BVH (~30 ms).
//
// Stand V18.31 (integriert seit V9.90, voll engagiert seit V17.118): der Worker
// baut die Density-Grids OFF-THREAD; der Main-Thread meshet (Iso) + sync't nur
// noch den Spieler-Chunk, ferne Chunks warten auf den Worker (V17.118 — der
// ~71-ms-Sync-Bau war die Streaming-Spike-Wurzel). Der Determinismus-Test
// (playtest) bewacht weiter die bit-identische Spiegelung zum Main-Thread.
// HINWEIS: dies ist CPU-Parallelität (eigener Thread, Subnautica/NMS-Vorbild),
// NICHT GPU — der WebGPU-Density-COMPUTE-Pfad wurde abgeklemmt (V14.6/V17.20).
// =============================================================================

// Vendor-`simplex-noise.js` prüft `typeof window !== 'undefined'` für sein
// Global-Export; in Worker-Scope existiert das nicht. Shim VOR importScripts
// macht das Export auf `self.SimplexNoise` sichtbar (Worker-Standard-Pattern,
// bricht KEINE Vendor-Logik — die IIFE legt SimplexNoise auf window.X, und
// window === self in unserem Shim).
self.window = self;
// DIE EINE QUELLE DES WIRTS (w28-faden-quelle): jeder Faden entsteht aus EINEM Blob des Wirts (`_fadenQuelle`) — vorn die Tafel
// der Blob-Adressen (`self.__anazhQuelle`): die Kerne in Ladefolge (`FADEN_QUELLE.kerne`: simplex-noise, der Samen-Baum, der
// Phyto-Kern, das Gelände-Gesetzbuch — DIESELBEN Dateien wie der Main-Thread, kein Spiegel) und was er spät lädt (`spaet`).
// Kein Faden stellt eine eigene HTTP-Anfrage für ein Skript, das ein anderer auch lädt: bis hier hingen spät geborene Fäden im
// Kalt-Boot hinter dem Cache-Eintrag eines anderen und starteten nie. Ohne Tafel bricht der Faden beim Laden (fail-closed, nie
// ein Weg über die URL).
const QUELLE = self.__anazhQuelle;
if (!QUELLE || !Array.isArray(QUELLE.kerne) || !QUELLE.spaet)
    throw new Error("voxel-worker: geboren ohne die Quelle des Wirts (`_fadenQuelle`)");
importScripts(...QUELLE.kerne);
// DAS FACHWERK SPÄT, mit dem Kern, den es beim Namen liest: sein Technik-Gesetz (TECHNIK) liest T_schmelz der Stoff-Zeile
// (schmiede-core `STOFF_GESETZ`) — die Schmiede lädt vor ihm (welt-boot `KERN_LIEST` in Node); die Stadt (stadt-core `stadtKern()`:
// Rang, Kacheln, die Leute eines Hauses) lädt vor ihm, sein Laden liest sie schon (stadt-core-1)
function fachwerkLaden() {
    if (!self.__schmiedeCore) importScripts(QUELLE.spaet.schmiede);
    if (!self.__stadtCore) importScripts(QUELLE.spaet.stadt);
    if (!self.__flurCore) importScripts(QUELLE.spaet.flur); // die Flur (flur-core `flurKern()`, kern-umzug flur)
    if (!self.__wehrCore) importScripts(QUELLE.spaet.wehr); // das Gesetz der Wehr im Stoff (Mauer, Turm, Zaun) (wehr-core `wehrKern()`, kern-umzug wehr)
    if (!self.__vehicleCore) importScripts(QUELLE.spaet.vehicle); // die Flotte des Orts: der Ring der Wende liest wagenFuer (fachwerk `liest` vehicle; vehicle liest planet + schmiede, beide stehen schon)
    // die Familien des Haus-Buchs (`spaet` `fachwerk-<familie>`, in der Folge des Manifests) vor ihm, der ihre Naht schließt
    if (!self.__fachwerkCore)
        for (const k of Object.keys(QUELLE.spaet)) if (k.startsWith("fachwerk-")) importScripts(QUELLE.spaet[k]);
    if (!self.__fachwerkCore) importScripts(QUELLE.spaet.fachwerk);
}

// K09a — DAS GELÄNDE-GESETZBUCH (gelaende-core.js): die EINE 2D-Höhe. Der Worker reicht seinen `state` als Gelände-Lage (seed ·
// noise · baseHeight · waterLevel · erbgut · regionSize). Fehlt der Kern, wirft der Worker beim Laden (fail-closed, nie still eine
// eigene Höhe). DIE BINDUNG FOLGT DEM TAUSCH (fluss 6, Meister 23:42: ein Zug fachwerk + flur + gelaende warf im Faden
// „ctx.klimaAt fehlt“ — `G` hielt das ALTE gelaende-core neben dem neuen flur-core): `gelaendeBinden` läuft beim Laden und nach
// jedem `kern-neu`; jedes Glied des Fadens liest `G` und `KANAL_FELDER` erst beim Rechnen
let G, KANAL_FELDER;
function gelaendeBinden() {
    G = self.__gelaendeCore;
    if (!G || typeof G.hoehe !== "function") throw new Error("voxel-worker: gelaende-core fehlt");
    // die Zahlen je Segment des gepackten Kanal-Index (gelaende-core `hydroBuildCarveIndex`)
    KANAL_FELDER = G.KANAL_FELDER;
}
gelaendeBinden();

// State-Container — wird per init-Message gesetzt + per state-update-Delta gepflegt.
const state = {
    seed: null,
    noise: null,
    ort: null, // die Tafel des Orts (`ortGesetz`), gesetzt mit jedem vollen Stand
    baseHeight: 0,
    waterLevel: 0,
    hydrosphere: null, // { ready, originX, originZ, cell, dim, kanal, bucketSize, bucketsDim, lakeBedCell, lakeW, lakeNear, water:{waterY, waterKind, waterLauf, wattK} }
    hydroTiles: null, // A3 (V18.132) — Map key → tile, die fernen Kacheln (gleicher Feld-Satz wie hydrosphere)
    hydroWelt: null, // die Welt der Regionen (`_hydroWelt` des Mains): eine neue im Stand räumt sie
    hydroBand: null, // V9.91 — { top, bottom } für Cell-Klassifikation-Skip
    voxelEdits: [], // Array of { x, y, z, r, mode } — die EINE Liste, ohne Deckel; gelesen über die Edit-Karte
    hydroComputing: false,
    // DAS GESETZ DER HYDROSPHÄRE des Mains (`HYDROSPHERE`: Zelle, Bank, Damm, Freibord, Bett — Karte hydro-faden): der Faden
    // rechnet mit ihm die Regionen (gelaende-core `hydrosphaere`) und baut mit ihm den Kanal. Fehlt es, wirft der Bau.
    hydroGesetz: null,
    // V18.181-merge-Λ Sub 3h — Γ1-Lesart-4 (V18.178, clever-gauss): die Genese-
    // Schleuse. Fehlt im Snap (Legacy-Welt) → 1 → feuchteAt = 0 (kein Erde-
    // Boden-Drift); Genese-2 (neue Welt) → 2 → der Boden atmet.
    genVersion: 1,
    // die Kachel-Kante der Hydro-Regionen (Main `HYDROSPHERE.regionSize`) — der Kachel-Schlüssel des Gesetzbuchs liest sie
    regionSize: null,
    // DAS ERBGUT der Welt in der Normalform des Mains (`_erbgut()`: { terme, wildnis, hash }) — die Terme der EINEN
    // 2D-Höhe. Der Main schickt es mit jedem Snapshot; fehlt es, wirft der Auswerter (fail-closed, nie still Wildnis).
    erbgut: null,
    // der Erdbau der Orte (K10, gelaende-core `erdbauNormal`) oder null, je Schlüssel sein Stand (`worldMeta.erdbau` des Mains,
    // relief10) und Liste und Teile, aus ihm abgeleitet (`erdbauGanz`) — gesetzt nur zusammen
    erdbau: null,
    erdbauJe: null,
    erdbauRoh: null,
    erdbauTeile: null,
    // die Ränder der Siedlungen [x, z, rand] (`_ortRaender` des Mains, w20-wald-kosten): der Saum am Siedlungsrand des Walds
    orte: [],
    // DER FELS-STOFF des Mains (`FELS_STOFF.basis` · `FELS_STOFF.netz`, K17-2): die Töne und Schwellen, mit denen
    // `buildChunkMesh` den Stoff baut (gelaende-core `felsStoff`). Fehlt er, wirft der Bau (fail-closed).
    felsStoff: null,
};

// DIE NÄHTE GEHEN VOR (w4-b-boden2): ein Bau (50–200 ms) hielte jeden Eintritt des Bodens hinter sich — fahrend wartete die
// Naht der Nachbarn p95 20 Takte (die Folge-Schlange des Haupt-Fadens hielt 6). Die Nachrichten des Bodens nimmt der Faden
// sofort; jeder andere Auftrag geht in seiner Reihe (`reihe`), je einer in einem eigenen Takt — dazwischen kommt jeder Eintritt,
// der während eines Baus ankam, zum Zug. Die Reihe der übrigen bleibt, wie der Main sie schickte.
// DIE EINE REIHE (w4-b-boden3): fehlen einem Neben-Faden noch die Regionen des Voxel-Fadens (`hydroVom`), HÄLT sie — jede
// Nachricht wartet in ihr, auch eine des Bodens, und nach der letzten Region geht sie weiter, wie der Main sie schickte. Bis
// w4-b-boden3 nahm eine zweite Liste (`warten`) die Nachricht auf, die der Takt gerade zog, und legte sie nach den Regionen HINTER
// die übrigen der Reihe: der Fern-Faden rechnete die Ring-Scheiben 1 und 2 vor der 0 (warten [1], Reihe [2, 3, 4]), und der Ring
// hängte vier Scheiben in einem Takt ein (gate:fern-ring auf dem Linux-Läufer 2048 > 3 × 512, CI 41256591761).
const BODEN_SOFORT = new Set(["boden-ein", "boden-aus", "boden-frei"]);
const reihe = [];
let reiheHaelt = false;
// WAS DIE REIHE HÄLT (platz7 16.12., FADEN-QUITTUNG): der Grund und seit wann — `kern-neu` an einer haltenden Reihe nennt ihn dem
// Wirt sofort (`haelt`), bevor er quittiert; bis hier stand die Wartezeit ohne Auftrag in keiner Zeile (`gelaufen` zählt Aufträge)
let haeltGrund = null;
let haeltSeit = 0;
function reiheHalten(grund) {
    reiheHaelt = true;
    haeltGrund = grund;
    haeltSeit = performance.now();
}
const reiheTakt = new MessageChannel();
// DIE ZEIT DER REIHE (fluss 25): je gelaufener Auftrag sein Typ, seine Nummer und seine Dauer, die letzten 64 — `kern-neu` nennt
// dem Wirt, was zwischen seiner Ankunft (die Nummer der Reihe, keine Uhr) und seinem Zug rechnete (der Halter einer späten
// Quittung beim Namen, nie geraten). Die Dauer ist Messung (spec/uhr/geraetezeit.json `reiheSchritt`)
const gelaufen = [];
let reiheNr = 0;
function reiheSchritt() {
    if (reiheHaelt || !reihe.length) return; // die letzte Region stößt sie wieder an (`hydroVom`)
    const e = reihe.shift();
    const t0 = performance.now();
    nachricht(e);
    // DIE DECKE DES NETZES (B21, gelaende-core `netzDecke`): an der Grenze der Reihe hält kein Auftrag einen Knoten — hier fällt
    // ein Netz-Gedächtnis über `NETZ_DECKEL` ganz, und der Nerv nennt den Ort, der allein mehr hielt
    const decke = G.netzDecke();
    if (decke) self.postMessage({ type: "error", op: "netz-decke", message: decke });
    gelaufen.push({ typ: (e.data && e.data.type) || "?", nr: ++reiheNr, ms: performance.now() - t0 });
    if (gelaufen.length > 64) gelaufen.shift();
    if (reihe.length) reiheTakt.port2.postMessage(0);
}
reiheTakt.port1.onmessage = reiheSchritt;
// DIE REGIONEN GEHEN VOR (w26-ankunft-horizont): `hydro-an` liest nur den Stand der Regionen — es tritt hinter die letzte
// Nachricht der Reihe, die ihn ändert (`REGIONEN_STAND`), vor jeden Auftrag dahinter; die Regionen, die es reicht, sind dieselben
// wie am Ende der Reihe. Bis hier stand es hinter jedem Chunk-Auftrag, und der neue Neben-Faden hielt seine ganze Reihe: GTX 1050
// kalt am Kopf 87537d3f warteten Fern- und Feld-Faden 1,8–1,9 s auf 17 Chunks, bevor Ring und Feld rechnen durften.
const REGIONEN_STAND = new Set(["init", "state-set", "state-update", "hydro"]);
self.onmessage = function (e) {
    if (!reiheHaelt && e.data && BODEN_SOFORT.has(e.data.type)) return void nachricht(e);
    if (e.data && e.data.type === "kern-neu") {
        e.data.an = reiheNr; // die Ankunft des Tauschs: die Nummer der Reihe (`gelaufen`)
        if (reiheHaelt && e.data.port)
            e.data.port.postMessage({ haelt: haeltGrund || "?", seitMs: Math.round(performance.now() - haeltSeit), reihe: reihe.length }); // prettier-ignore
    }
    if (e.data && e.data.type === "hydro-an") {
        let i = reihe.length;
        while (i > 0 && !REGIONEN_STAND.has(reihe[i - 1].data && reihe[i - 1].data.type)) i--;
        reihe.splice(i, 0, e);
        if (reihe.length === 1) reiheTakt.port2.postMessage(0);
        return;
    }
    if (reihe.push(e) === 1) reiheTakt.port2.postMessage(0);
};
function nachricht(e) {
    const msg = e.data;
    if (!msg || !msg.type) return;
    try {
        if (msg.type === "init" || msg.type === "state-set") {
            if (!msg.snapshot || !("ort" in msg.snapshot))
                throw new Error("voxel-worker: der Stand trägt keinen Teil `ort` (die Heimat: null)");
            applyStateSnapshot(msg.snapshot);
            if (msg.hydroVon) hydroVom(msg.hydroVon);
            self.postMessage({ type: "ack", op: msg.type, requestId: msg.requestId || null });
        } else if (msg.type === "state-update") {
            applyStateDelta(msg.delta);
            self.postMessage({ type: "ack", op: "state-update", requestId: msg.requestId || null });
        } else if (msg.type === "hydro") {
            // DIE HYDROSPHÄRE IM FADEN (Karte hydro-faden, Lehre 14): die Heimat (`key` "heim") oder eine ferne Kachel entsteht
            // HIER, an DERSELBEN Stelle der Zustands-Reihe in jedem Faden (der EINE Sender `_voxelZustandPost`) — der Voxel-Faden
            // antwortet dem Main per Transfer (`hydroAntwort`), ein Neben-Faden behält sie nur. Jeder Auftrag dahinter liest sie.
            // EINE RECHNUNG JE REGION (platz3 16.12., der Speicher der Reise): ein Neben-Faden rechnet sie nie selbst — er wartet an
            // dieser Stelle seiner Reihe auf die Kopie des Voxel-Fadens (`hydroVom`, der Port bleibt offen); bis hier rechneten bis zu
            // zwölf Fäden jede Kachel einer Reise selbst (je Kachel 429 ms, 9 Kacheln 80 MB Abfall je Faden: die Spitze über 4 GB)
            if (hydroPort) return void hydroErwarten(msg.key);
            let h;
            try {
                h = hydroRegion(msg.key, msg.origin || null);
            } catch (err) {
                // der Wurf geht beim Namen an den Main (unten); die Neben-Fäden warten nicht auf eine Region, die nie kommt
                for (const p of hydroNeben)
                    p.postMessage({ key: msg.key, fehler: String((err && err.message) || err) });
                throw err;
            }
            for (const p of hydroNeben) {
                const a = hydroAntwort(h, false);
                p.postMessage({ key: msg.key, region: a.region }, a.transfer);
            }
            if (msg.requestId) {
                const a = hydroAntwort(h, true);
                self.postMessage(
                    { type: "hydro-result", requestId: msg.requestId, key: msg.key, region: a.region },
                    a.transfer
                );
            }
        } else if (msg.type === "netz-sprung") {
            // DER SPRUNG DES SPIELERS (B21, der EINE Erkenner `_stromSprung` über den EINEN Sender): das Netz-Gedächtnis des
            // verlassenen Orts fällt an derselben Stelle der Reihe in jedem Faden — der Auftrag dahinter rechnet wie kalt geladen
            G.netzLassen();
        } else if (msg.type === "hydro-geht") {
            // DIE KACHELN FOLGEN DEM BLICK (w28-speicher-ring): was der Haupt-Faden aus seinem Register der Zell-Gedächtnisse
            // fallen ließ (`_hydroGeht`), lässt jeder Faden an derselben Stelle seiner Reihe — das Band folgt den bleibenden
            // (eine schon gekommene Ankunft in `hydroDa` bleibt: sie antwortet der Bestellung DAHINTER — sie hier zu löschen hielt
            // die Reihe des Neben-Fadens ewig in `hydroErwarten`, Meister 16.12. 07:44)
            for (const key of msg.keys || []) if (state.hydroTiles) state.hydroTiles.delete(key);
            hydroBandNeu();
        } else if (msg.type === "kern-neu") {
            // DER HEISSE TAUSCH IM FADEN (heiss-tausch-1, der Wirt `_gesetzFaedenTausch`): das Buch `ns` steht im neuen Text —
            // was dieser Faden spät lädt, liest er ab jetzt von der neuen Adresse; trägt er das Buch schon, lädt er es jetzt neu
            // (an derselben Stelle der Reihe: jeder Auftrag dahinter liest das neue Buch). Wirft der Text, bricht es beim Namen.
            // DIE BESTÄTIGUNG (fluss 23, der Wirt `_gesetzFaedenTausch`): an den Port die Quellen des Namensraums, wie DIESER Faden ihn
            // jetzt fährt (`[Schlüssel, Quelle, Name]` je Funktion, die Form von `_nsQuellen`) — der Wirt urteilt mit derselben Regel
            // wie am Haupt-Faden; `quellen: null`, wenn der Faden das Buch nicht trägt; ein Wurf geht beim Namen an den Port
            try {
                if (msg.name && QUELLE.spaet[msg.name]) QUELLE.spaet[msg.name] = msg.url;
                if (self[msg.ns]) importScripts(msg.url);
                // DER GAU FOLGT SEINEM GESETZ (jung1, lebenszyklus#2): der Kern des Gaus (`gauKerne`) ist eine Schließung über das
                // Buch, das ihn baute, sein Lauf (`gaue`) und sein Feld (`gauFelder`, tetrapoda `lebensraumAm`) sind Gedächtnisse
                // dieses Buchs — sie fallen mit ihm; der nächste Auftrag rechnet unter dem neuen Gesetz ab der Platte seines Stempels
                // oder ab Takt 0, wie ein kalt geladener Faden. Bis hier rechnete der Gau nach dem Tausch von leben-core mit dem
                // alten Kern weiter (die Setzzeit der Kuh erreichte die Welt erst nach einem Neu-Laden)
                if (msg.ns === "__lebenCore" || msg.ns === "__tetrapodaCore") {
                    gauKerne.clear();
                    gaue.clear();
                    if (msg.ns === "__tetrapodaCore") gauFelder.clear();
                }
                // der Plan je Samen (`planetPlaene`) ist ein Gedächtnis des Planeten-Buchs — er fällt mit ihm (werkzeug1 B20: bis hier
                // las die Lage nach dem Tausch von planet-core den Plan des alten Buchs, ein neuer Typ zeigte sich erst nach Neu-Laden)
                if (msg.ns === "__planetCore") planetPlaene.clear();
                gelaendeBinden(); // die Bindungen beim Laden folgen dem neuen Buch (sonst rechnet der Faden gemischt alt + neu)
                // das Gedächtnis der Mulden rechnete das alte Gelände-Buch (`muldeEcken`) — es fällt mit ihm (takt 4, `_bodenNeu`)
                if (msg.ns === "__gelaendeCore") muldeMemo.clear();
                // die Normalform des Erdbaus ist eine Ableitung des Buchs (ihre Tafel ist seine Form, gelaende-core `ErdbauTafel`) —
                // sie entsteht aus demselben Stand neu, die Liste ohne Bänke mit ihr (`ortWahl`); bis fluss 54 las das neue Buch die
                // Normalform des alten („TF.zelle is not a function“ im Ort-Faden nach dem Tausch)
                if (msg.ns === "__gelaendeCore" && state.erdbauJe) Object.assign(state, erdbauGanz(state.erdbauJe));
                if (msg.ns === "__gelaendeCore") [state.erdbauBau, state.erdbauBauVon] = [null, null];
                // das Gesetz der neuen Tafel (die Quelle rechnet es über den neuen Text): der Stempel der Platte trägt es (`platteAuf`)
                // — und der Schlüssel der Platte des Gaus mit ihm: bis hier hielt `gauPlatte.gesetz` den Stempel des ersten Öffnens,
                // der Gau las nach dem Tausch von leben-core die Punkte des alten Gesetzes von der Platte (jung1, lebenszyklus#2)
                if (typeof msg.gesetz === "string") QUELLE.gesetz = msg.gesetz;
                if (typeof msg.gesetz === "string" && gauPlatte.gesetz) gauPlatte.gesetz = msg.gesetz;
            } catch (e) {
                if (msg.port) msg.port.postMessage({ fehler: String((e && e.message) || e) });
                throw e;
            }
            if (msg.port) {
                const ns = self[msg.ns];
                const quellen = ns ? Object.keys(ns).filter((k) => typeof ns[k] === "function").map((k) => [k, Function.prototype.toString.call(ns[k]), ns[k].name]) : null; // prettier-ignore
                // was vor ihm rechnete, seit er ankam: je Typ Zahl und Zeit, die längsten drei (`_fadenQuittZeile` des Wirts)
                const je = new Map();
                for (const g of gelaufen)
                    if (g.nr > msg.an) {
                        const v = je.get(g.typ) || je.set(g.typ, { typ: g.typ, n: 0, ms: 0 }).get(g.typ);
                        v.n++;
                        v.ms += g.ms;
                    }
                const vor = [...je.values()].sort((a, b) => b.ms - a.ms).slice(0, 3).map((v) => ({ typ: v.typ, n: v.n, ms: Math.round(v.ms) })); // prettier-ignore
                msg.port.postMessage({ quellen, vor });
            }
        } else if (msg.type === "hydro-an") {
            // DIE REGIONEN AN EINEN NEBEN-FADEN: ein Faden, der nach einer Bestellung geboren wurde, rechnete sie nicht — dieser
            // Faden reicht ihm jede, die er trägt (alle Bestellungen vor dem Port stehen hier schon), je eine Kopie per Transfer.
            // Der Haupt-Faden klont nie eine Region (bis zur Karte streaming-k5 klonte sein Geburts-Stand sie, 0,23 MB je Boot).
            const regionen = [...(state.hydroTiles || [])];
            if (state.hydrosphere) regionen.unshift(["heim", state.hydrosphere]);
            for (const [key, h] of regionen) {
                const a = hydroAntwort(h, false);
                msg.port.postMessage({ key, region: a.region }, a.transfer);
            }
            msg.port.postMessage({ fertig: true });
            hydroNeben.push(msg.port); // jede Region ab jetzt reist an ihn, sobald sie hier steht (die Bestellung oben)
        } else if (msg.type === "density-grid") {
            const { ox, oy, oz, dimX, dimY, dimZ, step, requestId } = msg;
            const density = computeDensityGrid(ox, oy, oz, dimX, dimY, dimZ, step);
            self.postMessage({ type: "density-grid-result", requestId, density: density.buffer }, [density.buffer]);
        } else if (msg.type === "chunk-mesh") {
            // V9.91 (Phase 3): voller Chunk-Mesh-Build im Worker, die Arrays per Transfer (`chunkAntwort`). DIE PLATTE IM FADEN
            // (Karte hydro-faden, Lehre 24): trägt der Auftrag den Schlüssel seines Warm-Starts (`platte`, nur edit-freie
            // Footprints), liest der Faden ihn zuerst von der Platte und legt jeden frischen Bau dort ab — der Haupt-Faden
            // klont nie mehr einen Reply in die IndexedDB oder aus ihr. Die Flut-Saat der Nachbarn (Main `_flutSaat`, null
            // ohne Carve im 3×3) reist als Daten mit dem Auftrag.
            // DER BAU STEHT IM STAND SEINES SCHLÜSSELS (A16b-platte): der Main schneidet den Schlüssel aus dem Stand, den er bis
            // zum Auftrag sandte — der Faden trägt an dieser Stelle der Reihe genau ihn. Das Lesen der Platte HÄLT die Reihe bis
            // zum Bau (wie der Gau): bis hier liefen die Zustands-Nachrichten dahinter (Erdbau eines Orts, Pegel, Regionen)
            // während des IndexedDB-Wegs, und der Bau unter dem NEUEN Stand lag unter dem ALTEN Schlüssel (am Moos-Fleck −128/222
            // las der nächste Boot einen Bach ohne den Grund des Dorfs)
            if (msg.platte) {
                reiheHalten("platte");
                plattePost(msg, reiheNr).then(() => {
                    reiheHaelt = false;
                    if (reihe.length) reiheTakt.port2.postMessage(0);
                });
            } else chunkPost(msg, null);
        } else if (msg.type === "boden-ein") {
            // DER EINTRITT EINES NETZES (w4-b-boden2): der Geomorph seiner Naht und der Nachbarn, die es lesen (`bodenEin`)
            bodenEin(msg);
        } else if (msg.type === "boden-aus") {
            // der Main trägt das Netz nicht mehr (Abbau, Prune, der Tausch eines Neubaus vor seinem Sync-Bau)
            if (bodenRing.get(msg.key) === msg.bid) bodenRing.delete(msg.key);
            bodenNeuAus(msg.key, msg.bid);
            bodenOhneRing.delete(msg.bid);
            boeden.delete(msg.bid);
        } else if (msg.type === "boden-frei") {
            // Netze, die der Main verwarf, ohne sie einzusetzen (ein Stand überholte sie)
            for (const b of msg.bids) if (bodenOhneRing.delete(b)) bodenFaellt(b);
        } else if (msg.type === "zellen-frei") {
            // der Main trägt die Zellen nicht mehr: nur sie fallen, ein neuerer Bau desselben Chunks bleibt
            msg.keys.forEach((k, i) => {
                const l = (zellen.get(k) || []).filter((b) => b.zid !== msg.zids[i]);
                if (l.length) zellen.set(k, l);
                else zellen.delete(k);
            });
        } else if (msg.type === "chunk-wasser") {
            // DER PEGEL BAUT NUR DAS WASSER (A162, der Sprung der Uhr): wechselt die Marke des Pegels oder der Gezeit eines Chunks
            // (`_pegelTakt`, die Änderung des Stands kam davor in der Reihe), rechnet der Faden nur seine Zellen neu — der Boden liest
            // die Uhr nicht, sein Netz bleibt. Bis hier baute jeder Zeit-Schritt den ganzen Chunk neu (Dichte, Netz, Farbe, Karte):
            // am Bach 20–22 Chunks, 8,6–12,3 s Boden je Schritt der Uhr.
            const cells = chunkWasserZellen(msg.cx, msg.cz, msg.lod | 0, msg.saat || null);
            const zid = cells.byteLength ? zellenHalten(msg.cx, msg.cz, cells) : null;
            self.postMessage({ type: "chunk-wasser-result", requestId: msg.requestId, waterCells: cells.buffer, zid }, [
                cells.buffer,
            ]);
        } else if (msg.type === "water-sheet") {
            // B1 (V18.345) — der Wasser-Sheet OFF-THREAD (Streaming, CA-frei). Der Main
            // sendet den 3×3-Zell-Block (eigener Chunk + 8 Nachbarn, je Verweis, eigene
            // Zellen oder nichts), der Worker baut das Sheet (byte-identisch zu `_computeWaterSheetData`)
            // + transferiert die Geometrie-Arrays zurück. Main macht nur BufferGeometry +
            // Mesh (`_applyWorkerWaterSheet`). `getDach` undefined → dachlos (der Main baut jede
            // Nachbarschaft mit gezeichnetem Dach selbst, `_waterSheetCaFree`).
            const { cx, cz, requestId, smoothPasses, zids, festAb, fest, eigen } = msg;
            // DIE ZELLEN DES FADENS (Karte hydro-faden): ein Verweis (`zids[i]`, Platz i = (dz+1)·3 + (dx+1)) nimmt die Zellen, die
            // dieser Faden für den Chunk baute und unverändert beim Main liegen (`zellen`); fehlt einer, nennt die Antwort ihn, und
            // der Main fragt mit genau diesen Zellen nach (`eigen`; bis zur Karte streaming-k5 mit allen neun: 2,9 MB je Minute
            // Fahrt). Verweise und Stempel reisen per Transfer (sk5-kopie).
            const fehlt = [];
            const cells = Array.from({ length: 9 }, (_, i) => {
                if (!(zids[i] > 0)) return eigen[i] || null;
                const z = (zellen.get(cx + ((i % 3) - 1) + "," + (cz + ((i / 3) | 0) - 1)) || []).find(
                    (b) => b.zid === zids[i]
                );
                if (!z) {
                    fehlt.push(i);
                    return null;
                }
                if (festAb[i + 1] === festAb[i]) return z.cells;
                // der Architektur-Stempel des Mains: seine Zellen sind fest (`_stampArchitectureSolidCellsInto`)
                const k = z.cells.slice();
                for (let j = festAb[i]; j < festAb[i + 1]; j++) k[fest[j]] = CELL_STATE.SOLID;
                return k;
            });
            if (fehlt.length) {
                self.postMessage({ type: "water-sheet-result", requestId, fehlt });
                return;
            }
            const ctx = {
                smoothPasses: smoothPasses | 0,
                getCells: (ncx, ncz) => {
                    const dx = ncx - cx;
                    const dz = ncz - cz;
                    if (dx < -1 || dx > 1 || dz < -1 || dz > 1) return null;
                    return cells[(dz + 1) * 3 + (dx + 1)] || null;
                },
                getDach: () => undefined,
            };
            const data = buildWaterSheetGeometry(cx, cz, ctx);
            if (!data) {
                self.postMessage({ type: "water-sheet-result", requestId, empty: true });
            } else {
                const positions = new Float32Array(data.positions);
                const indices = new Uint32Array(data.indices);
                const out = {
                    type: "water-sheet-result",
                    requestId,
                    empty: false,
                    positions: positions.buffer,
                    indices: indices.buffer,
                };
                const tr = [positions.buffer, indices.buffer];
                // jedes Merkmal der Wasser-Ecke aus der EINEN Liste (gelaende-core `WASSER_ECKE`, A250)
                for (const m of G.WASSER_ECKE) {
                    const a = new Float32Array(data[m.name]);
                    out[m.name] = a.buffer;
                    tr.push(a.buffer);
                }
                self.postMessage(out, tr);
            }
        } else if (msg.type === "fern") {
            // DER HORIZONT IM FADEN (B2, `fernAuftrag`): Höhe, Nässe und Fern-Farbe der Ferne an DEMSELBEN Zustand wie jeder
            // Chunk — per Transfer zurück (Lehre 24); der Main lädt nur hoch und hängt ein.
            const r = fernAuftrag(msg);
            self.postMessage(Object.assign({ type: "fern-result", requestId: msg.requestId }, r.antwort), r.transfer);
        } else if (msg.type === "fern-teilung") {
            // die Uhr der Teilung (ankunft2 B1b): Ankunft und Ende im Faden auf der Uhr der Seite (`timeOrigin`) — der Wirt
            // trennt Warten und Rechnen (`T.uhr`, der Halter des Horizonts)
            const an = performance.timeOrigin + performance.now();
            const r = fernTeilung(msg);
            r.antwort.uhr = [an, performance.timeOrigin + performance.now()];
            self.postMessage(
                Object.assign({ type: "fern-teilung-result", requestId: msg.requestId }, r.antwort),
                r.transfer
            );
        } else if (msg.type === "spiegel-feld") {
            // DAS SPIEGEL-FELD (D10): ein Rechteck der Welt-Zellen — die Höhen (untere Fläche, Basis und Dach der Krone, ihre
            // Gestalt) als RGBA-Halbfloat, der Stoff der unteren Fläche als RGBA8 — aus dem GEBAUTEN Boden dieses Workers
            // (`spiegelFeldBacken`); per Transfer zurück (Lehre 24).
            const daten = spiegelFeldBacken(msg);
            self.postMessage(
                {
                    type: "spiegel-feld-result",
                    requestId: msg.requestId,
                    hoehen: daten.hoehen.buffer,
                    stoff: daten.stoff.buffer,
                    hoechste: daten.hoechste.buffer,
                },
                [daten.hoehen.buffer, daten.stoff.buffer, daten.hoechste.buffer]
            );
        } else if (msg.type === "wald-darts" || msg.type === "wuchs") {
            // DIE SCHLANGE IM FADEN (B-Wald): der Auftrag wartet in `waldAuftraege`, der Faden rechnet je Takt den nächsten
            // (`waldTakt`) — ein später bestellter naher überholt die fernen, die vor ihm reisten; der Wuchs eines Bauplans
            // (w4-b-pflanzen, `wuchsRechnen`) steht in derselben Schlange
            waldAuftraege.push(msg);
            waldWecken();
        } else if (msg.type === "wald-rang") {
            // DER RANG GILT DEM JETZT (A16b): der Main reicht nach einem Sprung des Orts oder des Blicks je wartendem Auftrag
            // seinen Rang neu (`_waldNeuReihen`, `nr` → `rang`) — bis hier rechnete der Faden mit dem Rang vom Senden, und am
            // kalten Sprung 1640 −820 (OMEN 15.12.) warteten 1 052 Zellen im Blick hinter 4 587 im Flug vom alten Ort
            const neu = new Map();
            for (let i = 0; i < msg.nr.length; i++) neu.set(msg.nr[i], msg.rang[i]);
            for (const a of waldAuftraege) if (a.nr && neu.has(a.nr)) a.rang = neu.get(a.nr);
            waldBasis = msg.basis;
        } else if (msg.type === "streu-region") {
            // DIE STREU DER REGION IM FADEN (B-Streu): Felder und Würfe jeder Schicht (phyto-core `streuRegion`) per Transfer
            // zurück (Lehre 24) — der Haupt-Faden urteilt nur, was sein Zustand trägt, und setzt die Instanzen (`_scatterPass`)
            const w = self.__phytoCore.streuRegion(Object.assign(msg, { leser: STREU_LESER }));
            self.postMessage(
                { type: "streu-region-result", requestId: msg.requestId, wuerfe: w.map((a) => a.buffer) },
                w.map((a) => a.buffer)
            );
        } else if (msg.type === "saat-feld") {
            // DIE SAAT IM FADEN (w15-strom-takt, `saatFeld`): die Felder der Proben eines Chunks per Transfer zurück (Lehre 24) —
            // der Haupt-Faden urteilt nur (Affinität, Würfe, Land) und setzt (`_vegetationSampleSpawn`)
            const feld = saatFeld(msg);
            self.postMessage({ type: "saat-feld-result", requestId: msg.requestId, feld: feld.buffer }, [feld.buffer]);
        } else if (msg.type === "ort-wahl") {
            // DIE ORT-WAHL IM FADEN (siedlung.K5, `ortWahl`): die Antwort trägt den Plan v2 des ersten Kandidaten, der jedes Haus
            // im groben Raster trägt (`wand` true: auch im Raster der Wand) — der Wirt prüft an ihm die Bauten und den Spieler
            self.postMessage(Object.assign({ type: "ort-wahl-result", requestId: msg.requestId }, ortWahl(msg)));
        } else if (msg.type === "genesis-plan") {
            // DER GENESIS-ORT IM FADEN (Pflicht F · B): der erste Auftrag nach der Heimat-Hydrosphäre — der Plan v2 per Antwort,
            // bevor ein Chunk des Spawn-Rings rechnet (`genesisPlan`)
            self.postMessage(
                Object.assign({ type: "genesis-plan-result", requestId: msg.requestId }, genesisPlan(msg))
            );
        } else if (msg.type === "ort-raster") {
            // DAS HÖHEN-RASTER DER TRASSE (siedlung.K3): der Grund im Rahmen `rahmen` (fachwerk `trasseRahmen`) um den Ort x/z am
            // Zustand des Gesetzes (gelaende-core `hoehenRaster`) — der Wirt reicht es dem Export, dessen Gassen ihm folgen
            const raster = G.hoehenRaster(state, msg.x, msg.z, msg.rahmen);
            // DAS WASSER DES RASTERS (die Stadt-Grammatik, fachwerk `hoeheAusRaster` nass): je Zelle im Umkreis `nass.r`, ob das
            // Urteil der Ort-Wahl (`ortNass` mit ihrem W und M, ohne Erdbau) an einem ihrer 25 Punkte (im Fünftel ihrer Kante,
            // 1,8 m in der Zelle der Metropole: ein Bach ist schmaler als die Zelle, im Drittel 3 m ginge er zwischen den Punkten
            // durch) Wasser nennt — der Plan stellt dort kein Los, keine Gasse und keine Laterne hin, statt dass die Ort-Wahl
            // den ganzen Ort rückt (nH 300 samt den Höhen 0,32 s im Faden)
            const transfer = [raster.h.buffer];
            if (msg.nass) {
                const { x0, z0, d, n } = raster;
                raster.nass = new Uint8Array(n * n);
                for (let j = 0; j < n; j++)
                    for (let i = 0; i < n; i++) {
                        const [x, z] = [x0 + i * d, z0 + j * d];
                        if (Math.hypot(x, z) > msg.nass.r) continue;
                        for (let k = 0; k < 25 && !raster.nass[i + j * n]; k++)
                            if (
                                ortNass(
                                    msg.nass,
                                    null,
                                    msg.x + x + ((k % 5) - 2) * (d / 5),
                                    msg.z + z + (((k / 5) | 0) - 2) * (d / 5)
                                )
                            )
                                raster.nass[i + j * n] = 1;
                    }
                transfer.push(raster.nass.buffer);
            }
            self.postMessage({ type: "ort-raster-result", requestId: msg.requestId, raster }, transfer);
        } else if (msg.type === "ort-weg") {
            // DER FELDWEG ZWISCHEN ZWEI ORTEN (fahrzeug.K2): das Raster seines Rahmens am Zustand des Gesetzes und sein Lauf
            // über dem Grund von den Wegen des einen Orts (a) zu denen des anderen (b, fachwerk `wegZwischen`) — beides im
            // Faden, der Wirt legt die Punkte (`_wegenetzLegen`)
            fachwerkLaden();
            const raster = G.hoehenRaster(state, msg.x, msg.z, msg.rahmen);
            // das Wasser des Gesetzes über die Breite des Wegs (`wegHalbM` um den Punkt des Rasters): das Urteil der Ort-Wahl
            // (`ortNass`, ohne Erdbau) — am Punkt allein fädelte er zwischen zwei Armen eines Bachs, die Räder im Wasser
            const nass = (x, z) =>
                [0, 0, msg.wegHalbM, 0, -msg.wegHalbM, 0, 0, msg.wegHalbM, 0, -msg.wegHalbM].some(
                    (v, i, R) => i % 2 === 0 && ortNass(msg, null, msg.x + x + v, msg.z + z + R[i + 1])
                );
            // der Lauf des EINEN Fluss-Netzes (`hydroRiverAt`): der Feldweg quert ihn, nie längs (bruecke-quert, `querGrad`)
            const fluss = (x, z) => hydroRiverAt(msg.x + x, msg.z + z);
            const pts = self.__fachwerkCore.wegZwischen(raster, msg.a, msg.b, msg.sperren, nass, fluss);
            // je Punkt sein Wasser (dasselbe Urteil) und die Höhe des Gesetzes: die Brücken des Feldwegs (fachwerk `brueckenAmWeg`)
            self.postMessage({
                type: "ort-weg-result",
                requestId: msg.requestId,
                pts,
                nass: pts ? pts.map((p) => nass(p.x, p.z)) : null,
                ys: pts ? pts.map((p) => G.hoehe(state, msg.x + p.x, msg.z + p.z, true)) : null,
            });
        } else if (msg.type === "planet-bucht") {
            // DIE KÜSTEN DER HEIMAT AUF DEM PLANETEN (C70, gelaende-core `gezeitKuesten`): die Buchten des Planeten-Reliefs um den
            // Anker und der Faktor der nächsten — die Gezeit der Welt (`_gezeitFaktor` des Wirts) und die Sprosse lesen sie
            self.postMessage(
                Object.assign({ type: "planet-bucht-result", requestId: msg.requestId }, planetBucht(msg))
            );
        } else if (msg.type === "planet-anker") {
            // DER ANKER DES PLANETEN IM FADEN (Reise, `planetAnker`): der Ort der Welt auf ihrem Planeten — bestellt nach dem
            // ersten Weltbild (`_planetAnker` des Wirts), nie davor
            self.postMessage(
                Object.assign({ type: "planet-anker-result", requestId: msg.requestId }, planetAnker(msg))
            );
        } else if (msg.type === "planet-sonne") {
            // DIE SONNE DER ZEIT (karte2 planet.kosmos.sterne#1, planet-core `sternEpoche`): der Stern des Körpers zur Zeit der Welt
            // gegen heute — L, R, T_eff; dieselbe Funktion, aus der das Klima den Fluss liest
            const plan = planetPlanVon(msg.samen, msg.koerper);
            self.postMessage(
                Object.assign(
                    { type: "planet-sonne-result", requestId: msg.requestId, samen: msg.samen, zeitMa: msg.zeitMa },
                    self.__planetCore.sternEpoche(plan.koerper, msg.zeitMa)
                )
            );
        } else if (msg.type === "planet-luft") {
            // DIE LUFT DES PLANETEN ÜBER DIE ÄONEN (karte2.leben.oeko.stoffe#6, planet-core `sauerstoffGeschichte`): nur der Plan des
            // Samens (kein Anker, keine Scheibe) — der Sprung, die Bändereisen und O₂ in PAL zur Zeit der Frage
            const plan = planetPlanVon(msg.samen, msg.koerper);
            const P = self.__planetCore;
            self.postMessage(
                Object.assign(
                    { type: "planet-luft-result", requestId: msg.requestId, samen: msg.samen, zeitMa: msg.zeitMa },
                    P.sauerstoffGeschichte(plan),
                    { o2Pal: P.sauerstoffPal(plan, msg.zeitMa) }
                )
            );
        } else if (msg.type === "planet-feld") {
            // DAS FELD DES PLANETEN (Karte 2 planet.geologie.inneres#1, erleben.sinne.feld#1; planet-core `planetMagnetfeld`): nur der
            // Plan des Samens — das Feld am Ort (Grad) für die Nadel des Kompasses und das Polarlicht, dazu die Probe des Gesetzes an
            // 20 Orten der Kugel (`planetFeldProbe`: Inklination gegen den Dipol, Deklinationen, Oval, Nadel gegen den Pol).
            // Leser: der Satz „kompass“ der Konsole (stamm/feld-leben.js)
            const plan = planetPlanVon(msg.samen, msg.koerper);
            const P = self.__planetCore;
            const RAD = Math.PI / 180;
            self.postMessage({
                type: "planet-feld-result",
                requestId: msg.requestId,
                samen: msg.samen,
                version: P.VERSION,
                feld: P.planetMagnetfeld(plan, msg.breite * RAD, msg.laenge * RAD),
                probe: P.planetFeldProbe(plan, 20),
            });
        } else if (msg.type === "planet-streifen") {
            // DER MESSFLUG ÜBER DEN RÜCKEN (Karte 2 planet.geologie.inneres#2; planet-core `planetPolaritaet`, `planetStreifenProbe`):
            // die Saat der Welt und vier Nachbar-Saaten (`<Samen>#1…#4`) — je Saat fünf Flüge quer über einen aktiven Rücken, die
            // Polarität des Bodens nach seinem Alter links gegen rechts; dazu die Umpolungen der letzten Ma der Saat der Welt.
            // Leser: der Satz „kompass“ der Konsole (stamm/feld-leben.js)
            const plan = planetPlanVon(msg.samen, msg.koerper); // lädt den Kern (der Flug kann der erste Auftrag des Fadens sein)
            const P = self.__planetCore;
            const saaten = [msg.samen, 1, 2, 3, 4].map((s, i) => (i ? msg.samen + "#" + s : s));
            const je = saaten.map((s) => {
                const r = P.planetStreifenProbe(planetPlanVon(s, msg.koerper), 5);
                return {
                    samen: s,
                    fluege: r.fluege,
                    symMedian: r.symMedian,
                    breitenAsym: r.breitenAsymMedian,
                    streifenMittel: r.streifenMittel,
                };
            });
            let umpol = 0;
            for (let t = 0, v = 1; t >= -1; t -= 0.001) {
                const q = P.planetPolaritaet(plan, t);
                if (q !== v) umpol++;
                v = q;
            }
            const sym = je.filter((s) => s.symMedian >= P.UMPOL.symmetrischAb).length;
            self.postMessage({
                type: "planet-streifen-result",
                requestId: msg.requestId,
                samen: msg.samen,
                version: P.VERSION,
                saaten: je,
                symProzent: (100 * sym) / je.length,
                umpolLetzteMa: umpol,
            });
        } else if (msg.type === "planet-platten") {
            // DIE PLATTEN-PROBE (Karte 2 planet.geologie.platten#4; planet-core `planetPlattenProbe`): die Saat der Welt und 99
            // Nachbar-Saaten (`<Samen>#1…#99`) desselben Körpers — Hypsometrie gegen ETOPO1 (KS), der größte Zug des Rücken-Netzes,
            // Gipfel über 2 km an der Konvergenz. Leser: der Satz „platten“ der Konsole (stamm/feld-leben.js)
            planetPlanVon(msg.samen, msg.koerper); // lädt den Kern
            const P = self.__planetCore;
            const plaene = [];
            for (let i = 0; i < 100; i++) plaene.push(planetPlanVon(i ? msg.samen + "#" + i : msg.samen, msg.koerper));
            const r = P.planetPlattenProbe(plaene);
            const s0 = r.saaten[0];
            self.postMessage({
                type: "planet-platten-result",
                requestId: msg.requestId,
                samen: msg.samen,
                version: P.VERSION,
                n: r.saaten.length,
                ksMedian: r.ksMedian,
                ksUnterSoll: r.ksUnterSoll,
                netzProzent: r.netzProzent,
                konvergenzProzent: r.konvergenzProzent,
                gipfel: r.gipfel,
                saat: { ks: s0.ks, netzAnteil: s0.netzAnteil, zuege: s0.zuege, landAnteil: s0.landAnteil },
            });
        } else if (msg.type === "planet-krater") {
            // DER NÄCHSTE NAPF (Karte 2 planet.geologie.einschlag#1, #2; planet-core `planetKraterNaechst`): der nächste frische
            // einfache Krater vom Ort, den ein Auge aus der Luft liest und der Boden der Welt trägt (das Gesetz `KRATER.zielWahl`, B17),
            // mit dem Punkt seines Ost-Rands (Grad: dort setzt die Reise den Spieler ab), dazu die Pi-Skalierung an den drei Vorbildern
            // (`kraterVorbildAbw`). Leser: der Satz „krater“ der Konsole (stamm/feld-leben.js)
            const plan = planetPlanVon(msg.samen, msg.koerper);
            const P = self.__planetCore;
            const RAD = Math.PI / 180;
            const k = P.planetKraterNaechst(
                plan,
                msg.breite * RAD,
                msg.laenge * RAD,
                msg.zeitMa,
                Math.PI * plan.koerper.radiusKm, // der ganze Planet bis zum Gegenpunkt: ein trockener Napf liegt oft jenseits 12 800 km
                P.KRATER.zielWahl
            );
            // der Nerv des Ziels (O(1) auf dem Wert der Wahl): ein Napf über P/PET 0,2 wird im Spiel zum See (UNEP 1992)
            const bruch = P.kraterZielHaelt(k, P.KRATER.zielWahl);
            if (bruch)
                throw new Error(`planet-krater: Ziel P/PET ${bruch.wert} > ${bruch.schwelle} — Täter ${bruch.taeter}`);
            const rM = plan.koerper.radiusKm * 1000;
            self.postMessage({
                type: "planet-krater-result",
                requestId: msg.requestId,
                samen: msg.samen,
                version: P.VERSION,
                krater: k && {
                    breite: k.breite / RAD,
                    laenge: k.laenge / RAD,
                    randBreite: k.breite / RAD,
                    randLaenge: (k.laenge + k.dM / 2 / (rM * Math.cos(k.breite))) / RAD,
                    abstandKm: Math.sqrt(k.x * k.x + k.z * k.z) / 1000,
                    dM: k.dM,
                    tiefeM: k.tiefeM,
                    randM: k.randM,
                    alterMa: k.alterMa,
                    impaktorM: k.impaktorM,
                    energieMt: k.energieMt,
                    trocken: k.trocken,
                },
                vorbilder: P.kraterVorbildAbw(),
            });
        } else if (msg.type === "planet-drift") {
            // DIE DRIFT DER JAHRE (`planetDriftAuftrag`): bestellt von der Reise in die Jahre
            self.postMessage(
                Object.assign({ type: "planet-drift-result", requestId: msg.requestId }, planetDriftAuftrag(msg))
            );
        } else if (msg.type === "planet-lagerstaette") {
            // DIE LAGERSTÄTTEN DER ZEIT (`planetLagerstaetteAuftrag`): bestellt von der Reise
            self.postMessage(
                Object.assign(
                    { type: "planet-lagerstaette-result", requestId: msg.requestId },
                    planetLagerstaetteAuftrag(msg)
                )
            );
        } else if (msg.type === "planet-ort") {
            // DER ORT AUF DEM PLANETEN (Reise, `planetOrtAuftrag`): bestellt vom Satz „reise <Breite> <Länge> [<Zeit>]“
            self.postMessage(
                Object.assign({ type: "planet-ort-result", requestId: msg.requestId }, planetOrtAuftrag(msg))
            );
        } else if (msg.type === "stau") {
            // DER STAU IM FADEN (`stauRechnen`): der Voxel-Faden antwortet dem Main (`stau-result`, er trägt die Rückfrage-Nummer),
            // die Felder als Kopie per Transfer (Lehre 24; er behält seine), wenn eines kam, fiel oder neu ist, und die Fenster,
            // deren Zellen fallen; ein Neben-Faden behält sie nur
            const r = stauRechnen(msg);
            if (msg.requestId) {
                const anders = r ? r.anders.map(({ gx0, gz0, w, h, step }) => ({ gx0, gz0, w, h, step })) : [];
                const felder = anders.length
                    ? r.felder.map((f) => Object.assign({}, f, { fillY: f.fillY.slice() }))
                    : null;
                self.postMessage(
                    { type: "stau-result", requestId: msg.requestId, welt: msg.welt, felder, anders },
                    felder ? felder.map((f) => f.fillY.buffer) : []
                );
            }
        } else if (msg.type === "tuch-gitter") {
            // DAS GITTER DES TUCHS IM FADEN (w28-preis-ort, Schnitt 3): derselbe Kern wie im Haupt-Faden (koerper-core
            // `tuchGitter`, spät geladen aus der EINEN Quelle), dieselben Zahlen — der Wirt reicht die Felder seiner Meshes, die
            // der Kern liest (Lage, Normale, Haut-Gewichte, Index, Bindung), und bekommt das Gitter per Transfer (Lehre 24). Bis
            // hier rechnete der Vorbau es am Haupt-Faden in EINEM Takt (Radeon, Mess-Wiese: 159 ms).
            if (!self.__koerperCore) importScripts(QUELLE.spaet.koerper);
            const form = (f) => ({
                bindMatrix: { elements: f.bind },
                userData: { __lage: f.lage },
                geometry: {
                    userData: { __lageAn: f.lageAn },
                    index: f.idx ? { array: f.idx } : null,
                    attributes: {
                        position: { array: f.pos, count: f.n },
                        normal: f.nrm ? { array: f.nrm } : undefined,
                        skinIndex: { array: f.si },
                        skinWeight: { array: f.sw, normalized: f.swN },
                    },
                },
            });
            const g = self.__koerperCore.tuchGitter(
                msg.sim.map(form),
                msg.folge.map(form),
                msg.haut.map(form),
                msg.webe
            );
            // jeder Puffer EINMAL (ein Feld kann eine Ansicht auf den Puffer eines anderen sein)
            const puffer = new Set();
            const sammle = (x) => {
                if (!x || typeof x !== "object") return;
                if (ArrayBuffer.isView(x)) return void puffer.add(x.buffer);
                for (const k in x) sammle(x[k]);
            };
            sammle(g);
            self.postMessage({ type: "tuch-gitter-result", requestId: msg.requestId, gitter: g }, [...puffer]);
        } else if (msg.type === "gau") {
            // DER GAU IM FADEN (Leben C2a, `gauAuftrag`): der Bestand eines Gaus bis zu einem Takt, mit den Akten der Seite — der
            // Stand reist per Transfer (Lehre 24). Braucht er die Platte (`gauPlatteVorrat`), HÄLT die Reihe, bis sie gelesen ist
            const vorrat = gauPlatteVorrat(msg);
            const fertig = vorrat ? vorrat.then((v) => gauAntwort(msg, v)) : gauAntwort(msg, null);
            if (!fertig) return;
            reiheHalten("gau-platte");
            fertig
                .catch(
                    (err) =>
                    self.postMessage({ type: "error", op: msg.type, requestId: msg.requestId || null, message: String(err && err.message ? err.message : err), stapel: err && err.stack ? String(err.stack) : null }) // prettier-ignore
                )
                .then(() => {
                    reiheHaelt = false;
                    if (reihe.length) reiheTakt.port2.postMessage(0);
                });
        } else if (msg.type === "gau-geht") {
            gauGeht(msg.gx, msg.gz);
        } else if (msg.type === "ping") {
            self.postMessage({ type: "pong", requestId: msg.requestId || null });
        }
    } catch (err) {
        // der Stapel reist mit (`stapel`): der Main wirft ihn weiter, jede Linse nennt die Zeile im Faden, die warf (z44: die
        // Meldung „reading '0'“ allein verbarg `fernAuftrag`)
        self.postMessage({
            type: "error",
            op: msg.type,
            requestId: msg.requestId || null,
            message: String(err && err.message ? err.message : err),
            stapel: err && err.stack ? String(err.stack) : null,
        });
    }
}

// ── DER GAU-WIRT (Kapitel Leben, C2a) ────────────────────────────────────────────────────────────────────────────────────────
// Der Bestand der Gattungen unter dem Gesetz der Zeit und der Jagd (leben-core `bestand`: Beute und Jäger) lebt je GAU — n × n
// Regionen an Welt-Koordinaten — in DIESEM Faden (der Gau-Faden des Wirts, `_gauFrage`: ein schlanker Faden aus der EINEN
// Quelle, sein Stand trägt nur die Saat). Ein Gau ist eine Funktion von (Samen der Welt, Gau, Takt, Akte der Seite):
//   das FELD  je Region zn × zn Zellen, je Zelle die Boden-Klasse (tetrapoda `bodenKlasseAm` aus Fluss-Rand, Hang der Saat und
//             Bestandsdichte des Walds — die EINE Formel, die `_bodenKlasseAt` des Stamms ruft) → der Lebensraum der Beute (LR)
//             und das Substrat der Äsung (S: gelaende-core `weltFeld`, die Stimme „lebendig“ — die Quelle von `worldFieldAt`).
//             EINMAL je Gau gebaut; die Hydro-Kacheln über dem Gau rechnet der Faden selbst und lässt sie danach fallen.
//   der STAND leben-core `gauAnfang` an der GEBURT des Gaus (`gauGeburtAm`: voller Gründer-Bestand ≤ 2·GAU_SPUR Takte vor dem
//             Auftrag, nie nach seinem ersten Akt), `gauBis` bis zum Takt des Auftrags mit den Akten; ein
//             Stand, der hereinreist (`stand`, Laden oder Mitspieler), ersetzt ihn. Ein Auftrag VOR dem Stand des Gaus oder mit
//             anderen Akten als den gewirkten rechnet ab dem jüngsten PUNKT des Laufs, der vor ihm und vor seinem ersten neuen
//             Akt liegt (`GAU_PUNKT`, die Antwort nennt ihn: `zeit.abPunkt`), ohne einen solchen ab der Geburt (`zeit.geburt`).
// Auftrag: { samen, gx, gz, x0, z0, n, seite, zn, beute, saat, wirt, takt, akte, lesen?, packen?, stand?, tode? }
// Antwort: { gx, gz, takt, beute, jaeger, rudel, feld { land, zellen, kSumme }, zeit, reviere?, stand?, tode? }
// Ein Gau, den die Seite nicht mehr hält, geht (`gau-geht`: Feld und Lauf — sein Stand lebt als Bytes bei der Seite).
// DIE SPUR (`spur` je Gau): die Köpfe der Beute je Revier an jedem Takt des Laufs — der Takt der Altlast liest sie an SEINEM
// Takt (Mehrspieler-Gleichlauf: das Bild der Seite steht auf ihrer Zeit, der Takt auf der des Felds), auch wenn er weit hinter dem
// Gau steht (eine Region holt ihre Stunde nach); der Fraß je Zelle an den letzten GAU_SPUR Takten (die Stunde des Aufholens,
// BESTAND_REGION.aufholS 3600 s / taktS 10, und ein Rand)
const GAU_SPUR = 400;
// DIE PUNKTE DES LAUFS (mp-folge 3, Gebot 7: Kosten an der Änderung, nie am Alter der Welt): je `takte` Takte der Stand des
// Gaus als Bytes (leben-core `gauPack` — derselbe Stand, der in den Spielstand und zum Mitspieler reist), die jüngsten `zahl`
// (24 × 16 Takte: die Stunde der Spur und ein Rand). Ein Akt, der nach seinem Takt ankommt (der Mitspieler unter Last, die Seite
// nach dem Reload), rechnet ab dem Punkt vor ihm — bis hier rechnete JEDER ab Takt 0: am Gau 0,0 nach dem Reload auf 2 Kernen
// stand der Faden mit Takt 322 über 200 s ohne Antwort (gate:mp-sync, der Spion des Gau-Fadens: „Akt vor dem Stand: AB NULL“).
const GAU_PUNKT = Object.freeze({ takte: 16, zahl: 24 });
// DIE PLATTE DES GAUS (mp-folge 3, Gebot 7: die Welt ist eine Funktion, kein Sack): ein neuer Faden — ein Reload, ein zweites
// Boot — rechnete Feld und Lauf jedes Gaus ab der Saat (2 Kerne nach dem Reload: Feld 13–77 s mit 25 Hydro-Kacheln, 296–334
// Takte 19–64 s, die erste Antwort 119–245 s; gate:mp-sync, der Spion des Gau-Fadens). Die Platte MERKT die Funktion unter dem
// Schlüssel ALL ihrer Eingaben (IndexedDB „anazhGau“): das Gesetz (SHA-256 der Quellen, die dieser Faden lädt — die Kerne,
// die späten, sein Rumpf; `gauGesetzSha`: ein geändertes Gesetz trifft keinen Eintrag), die Welt des
// Stands (`gauStand`: der Hash von `_gauSaatStand`) und der Gau (Feld, Saat, Wirt). Je Gau EIN Eintrag: sein Feld und die
// jüngsten `punkte` Punkte des Laufs; je Auftrag, der ein Feld oder einen Punkt braucht, den der Faden nicht hält, liest er die
// Platte, bevor die Reihe weitergeht. Ein Punkt trägt, wenn er den Auftrag trägt (`gauTraegt`) UND vor der Spur liegt, die der
// Auftrag liest (`spurAb`): die Spur danach rechnet der Faden Takt für Takt, byte-gleich. Der Deckel: die `gaue` zuletzt
// geschriebenen. Fällt die Platte, rechnet der Faden aus der Saat — laut in jeder Antwort (`zeit.platte`), nie byte-alt.
const GAU_PLATTE = Object.freeze({ punkte: 4, gaue: 8 });
const gauPlatte = { auf: null, db: null, gesetz: null, tot: false, grund: null };
// der Name eines Eintrags (FNV-1a über zwei Saaten, 64 Bit); der Eintrag trägt seinen vollen Schlüssel und wird an ihm geprüft
function gauName(s) {
    let [a, b] = [2166136261, 0x9e3779b9];
    for (let i = 0; i < s.length; i++) {
        const c = s.charCodeAt(i);
        a = Math.imul(a ^ c, 16777619);
        b = Math.imul(b ^ c, 2246822519);
    }
    return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
}
// DAS GESETZ DES FADENS: der SHA-256 der Quellen, die er lädt — die Quelle rechnet ihn aus ihren Blobs und legt ihn in die
// Tafel vor dem Faden (`_quelleFaden`: `__anazhQuelle.gesetz`); eine Tafel ohne Gesetz öffnet keine Platte (laut)
function gauGesetzSha() {
    const g = QUELLE.gesetz;
    if (typeof g !== "string" || !/^[0-9a-f]{64}$/.test(g))
        return Promise.reject(new Error("die Tafel der Quelle trägt kein Gesetz (__anazhQuelle.gesetz)"));
    return Promise.resolve(g);
}
function gauPlatteAuf() {
    if (gauPlatte.auf) return gauPlatte.auf;
    const tot = (e) => {
        gauPlatte.tot = true;
        gauPlatte.grund = String((e && e.message) || e || "die IndexedDB fällt");
        return null;
    };
    gauPlatte.auf = gauGesetzSha()
        .then((sha) => {
            gauPlatte.gesetz = sha;
            return new Promise((ok, fall) => {
                const req = self.indexedDB.open("anazhGau", 1);
                req.onupgradeneeded = () => req.result.createObjectStore("gau");
                req.onerror = () => fall(req.error);
                req.onsuccess = () => ok((gauPlatte.db = req.result));
            });
        })
        .catch(tot);
    return gauPlatte.auf;
}
// der Schlüssel eines Gaus auf der Platte: Gesetz · Welt des Stands · Gau
function gauPlatteSchluessel(key) {
    return gauPlatte.gesetz + "|" + state.gauStand + "|" + key;
}
// WAS DER AUFTRAG VON DER PLATTE BRAUCHT (synchron entschieden): null — nichts, der Faden hält Feld und Lauf; sonst das
// Versprechen von { roh?, punkt?, platte } (der Faden liest, die Reihe hält)
function gauPlatteVorrat(msg) {
    if (!state.gauPlatte || msg.stand || gauPlatte.tot || !self.indexedDB) return null;
    const { feldKey, key } = gauSchluessel(msg);
    const e = gaue.get(key);
    const spur = !!msg.lesen && msg.spurAb != null;
    const feld = !gauFelder.has(feldKey);
    const punkt = !(e && e.g) || !gauSpurTraegt(msg, e);
    if (!feld && !punkt) return null;
    return gauPlatteAuf().then((db) => {
        const v = { roh: null, punkt: null, platte: { an: !!db, feld: false, punkt: null } };
        if (!db) return v;
        const S = gauPlatteSchluessel(key);
        return new Promise((ok, fall) => {
            const g = db.transaction("gau", "readonly").objectStore("gau").get(gauName(S));
            g.onsuccess = () => ok(g.result);
            g.onerror = () => fall(g.error);
        }).then((E) => {
            if (!E || E.k !== S) return v;
            if (feld && E.fk === feldKey && E.S && E.LR) [v.roh, v.platte.feld] = [{ S: E.S, LR: E.LR }, true];
            if (!punkt) return v;
            const zeilen = (msg.akte || []).map((a) => JSON.stringify(a));
            let P = null;
            for (const p of E.punkte || [])
                if (
                    gauTraegt(msg, zeilen, p.takt, p.aktN, p.akte) &&
                    (!spur || p.takt < Math.max(msg.spurAb, gauGeburtAm(msg))) &&
                    (!P || p.takt > P.takt)
                )
                    P = p;
            if (P) [v.punkt, v.punkte, v.platte.punkt] = [P, E.punkte, P.takt];
            return v;
        });
    });
}
// DER EINTRAG EINES GAUS vor seiner Antwort: sein Feld und die jüngsten Punkte, wenn sie sich änderten; der Deckel hält die
// zuletzt geschriebenen `GAU_PLATTE.gaue` (die Liste „__gaue“). → null (nichts zu schreiben) oder das Versprechen der STEHENDEN
// Transaktion: die Antwort geht erst danach (ein Reload beendet den Faden — ein Eintrag, der dann noch im Flug war, ging verloren:
// G6, der Faden nach `terminate` fand nur den Punkt 0). Ein Fehler macht die Platte tot (laut in der nächsten Antwort).
function gauPlatteLege(L) {
    const db = gauPlatte.db;
    if (!L || !db || gauPlatte.tot || !state.gauPlatte) return null;
    const P = L.e.punkte.slice(-GAU_PLATTE.punkte);
    const marke = L.feldKey + "#" + P.map((p) => p.takt + ":" + p.aktN).join(",");
    if (L.e.platteMarke === marke) return null;
    L.e.platteMarke = marke;
    const S = gauPlatteSchluessel(L.key);
    const name = gauName(S);
    const fall = (e) => (
        (gauPlatte.tot = true),
        (gauPlatte.grund = String((e && e.message) || e || "der Eintrag fällt"))
    );
    return new Promise((fertig) => {
        let tx;
        try {
            tx = db.transaction("gau", "readwrite");
        } catch (e) {
            return void (fall(e), fertig());
        }
        const st = tx.objectStore("gau");
        let g;
        try {
            st.put({ k: S, fk: L.feldKey, S: L.roh.S, LR: L.roh.LR, punkte: P }, name);
            g = st.get("__gaue");
        } catch (e) {
            fall(e);
            tx.abort();
            return void fertig();
        }
        g.onsuccess = () => {
            const liste = (Array.isArray(g.result) ? g.result : []).filter((n) => n !== name);
            liste.push(name);
            while (liste.length > GAU_PLATTE.gaue) st.delete(liste.shift());
            st.put(liste, "__gaue");
        };
        tx.oncomplete = () => fertig();
        tx.onabort = () => (fall(tx.error), fertig());
    });
}
const gaue = new Map();
const gauFelder = new Map();
const gauKerne = new Map();
function gauGeht(gx, gz) {
    const vorn = JSON.stringify([gx, gz]).slice(0, -1) + ",";
    for (const m of [gaue, gauFelder]) for (const k of [...m.keys()]) if (k.startsWith(vorn)) m.delete(k);
}
let gauWelt = null;
// DER KERN VOR SEINEM LESER (A239, Koordinator 18.12.): wer ein spätes Buch liest, lädt es an EINER Stelle — `gauGeburtAm` las
// `__lebenCore`, bevor `gauKern` es lud (der Lese-Pfad der Platte und `gauSpurTraegt` kommen vor dem ersten Kern), und der Faden
// warf „reading 'gauGeburt'“ (seit 02:13 an :4496) → der Kern des Namens `ns`, geladen höchstens einmal
function kernAm(wirt, ns, url, laden) {
    if (!wirt[ns]) laden(url);
    return wirt[ns];
}
{
    let n = 0;
    const w = {}, laden = (u) => (n++, (w.__lebenCore = { u })); // prettier-ignore
    const k = kernAm(w, "__lebenCore", "leben", laden), k2 = kernAm(w, "__lebenCore", "leben", laden); // prettier-ignore
    const mutante = ((x) => x.__lebenCore)({}); // der Leser ohne Laden: so stand gauGeburtAm vor dem ersten Kern
    if (!k || k !== k2 || n !== 1 || mutante !== undefined) throw new Error("kernAm: Selbsttest bricht");
}
const spaetLaden = (u) => importScripts(u);
function gauKern(wirt) {
    kernAm(self, "__tetrapodaCore", QUELLE.spaet.tetrapoda, spaetLaden);
    kernAm(self, "__lebenCore", QUELLE.spaet.leben, spaetLaden);
    const key = JSON.stringify(wirt);
    let K = gauKerne.get(key);
    if (!K) {
        const T = self.__tetrapodaCore;
        const f = wirt.feld;
        // K je Zelle = die Formel des Stamms (`_kreaturBestand`): Lebensraum × Fläche × Nahrung nach der Kost an der Äsung
        const kZelle = (aes, lr) => lr * f.ha * T.bestandNahrung(f.diet, aes, 0);
        K = self.__lebenCore.bestand(
            Object.assign({}, wirt, { feld: Object.assign({}, f, { kZelle }), samen: self.__samenCore.samenStrom })
        );
        gauKerne.set(key, K);
    }
    return K;
}
// DAS FELD EINES GAUS aus der Saat (EINMAL je Gau und Feld-Gesetz der Welt, `gauFelder`): S und LR je Zelle
function gauFeldBauen(msg, zeit) {
    const { x0, z0, n, seite, zn } = msg;
    const T = kernAm(self, "__tetrapodaCore", QUELLE.spaet.tetrapoda, spaetLaden);
    const L = T.LEBENSRAUM_GESETZ;
    // die stehende Hydro-Wahrheit über dem Gau, Kachel für Kachel (dieselbe Teilung wie `_ensureHydroTilesAround` des Stamms, die
    // Heimat „0,0“ als `heim`): der Faden hält die Heimat (ohne sie liest das Gesetzbuch keine Kachel, gelaende-core
    // `hydroRegion`) und je EINE ferne Kachel, liest die Zellen des Gaus in ihr und lässt sie fallen
    const size = state.regionSize;
    const half = size / 2;
    const kachel = (v) => Math.floor((v + half) / size);
    const [Z, N] = [zn * zn, n * n];
    const [S, LR] = [new Float64Array(N * Z), new Float64Array(N * Z)];
    // die Leser der Saat für den Lebensraum am Ort (tetrapoda `lebensraumAm` — dasselbe Gesetz liest das Heim im Stamm,
    // `_lebensraumAm`): die Boden-Klasse (`bodenKlasseAm`), die Wildnis des Erbguts, die Hüllen der Orte des Gaus (`msg.orte`, der
    // Stamm reicht sie, `_lebensraumOrte`) und das Land der Saat (Höhe der Saat über dem Spiegel des Lands). Bis herde2 fragte
    // das Feld nur die Boden-Klasse: die Zellen einer Siedlung und eines Sees trugen die Herde wie eine Wiese.
    const aus = {};
    const welt = {
        flussRand: (x, z) => G.flussRand(state, x, z),
        hang: (x, z) => (G.hoehe(state, x, z, true, aus), aus.hang),
        bestand: (x, z) => self.__phytoCore.forestStandDensity(forestFbm, x, z, undefined, waldOrte(), welt.hang),
        wildnis: () => !!state.erbgut && state.erbgut.wildnis > 0,
        orte: T.ortFeld(msg.orte, msg.orteZelleM),
        land: (x, z) => {
            const h = G.hoehe(state, x, z, true);
            return !(h < G.landSpiegel(state, x, z, h));
        },
    };
    // die Hydro-Wahrheit, die der Faden für die Seite trägt (Heimat, Kacheln, Band — der Grund jedes Chunks und jeder Kachel, die
    // die Seite danach bestellt), steht nach dem Feld wieder, wie sie war: das Feld rechnet in seiner eigenen (Abdruck am Kopf
    // herde-gesetz: ohne das wichen an der Wiese 10 von 20 Hydro-Kacheln und an Genesis 5 Chunks im Wasser von der Basis ab)
    const vorH = [state.hydrosphere, state.hydroTiles, state.hydroBand];
    const k0 = performance.now();
    [state.hydrosphere, state.hydroTiles] = [null, null];
    hydroRegion("heim", null);
    zeit.kacheln++;
    zeit.hydroMs = performance.now() - k0;
    for (let rx = kachel(x0 * seite); rx <= kachel((x0 + n) * seite); rx++)
        for (let rz = kachel(z0 * seite); rz <= kachel((z0 + n) * seite); rz++) {
            if (rx || rz) {
                const h0 = performance.now();
                state.hydroTiles = null;
                hydroRegion(rx + "," + rz, { x: rx * size - half, z: rz * size - half });
                zeit.kacheln++;
                zeit.hydroMs += performance.now() - h0;
            }
            for (let i = 0; i < N; i++) {
                const [ix, iz] = [x0 + (i % n), z0 + Math.floor(i / n)];
                // die Region liegt mit keiner Zelle in dieser Kachel
                if (
                    kachel((ix + 1) * seite) < rx ||
                    kachel(ix * seite) > rx ||
                    kachel((iz + 1) * seite) < rz ||
                    kachel(iz * seite) > rz
                )
                    continue;
                for (let a = 0; a < zn; a++)
                    for (let b = 0; b < zn; b++) {
                        const [x, z] = [(ix + (a + 0.5) / zn) * seite, (iz + (b + 0.5) / zn) * seite];
                        if (kachel(x) !== rx || kachel(z) !== rz) continue;
                        const lr = T.lebensraumAm(msg.beute, welt, x, z, L);
                        if (!(lr > 0)) continue;
                        const j = i * Z + a * zn + b;
                        LR[j] = lr;
                        S[j] = worldFieldAt(x, z).lebendig;
                    }
            }
        }
    // die Kacheln des Felds gehen wieder (der Speicher folgt dem Blick: ein Gau hält sein Feld, nie die Hydrosphäre)
    [state.hydrosphere, state.hydroTiles, state.hydroBand] = vorH;
    zeit.feldOhneHydroMs = performance.now() - k0 - zeit.hydroMs;
    return { S, LR };
}
// das Feld am Kern des Wirts (leben-core `gauFeld`) und seine Summe bei leerer Fraß-Schicht: Land (Reviere mit Lebensraum),
// Zellen der Beute, Σ K
function gauFeldAm(K, n, roh) {
    const F = K.gauFeld({ W: n, H: n, S: roh.S, LR: roh.LR });
    const Kap = new Float64Array(n * n);
    K.feldTakt(F, new Float64Array(roh.S.length), Kap);
    let [land, zellen, kSumme] = [0, 0, 0];
    for (let i = 0; i < n * n; i++) ((land += F.C[i] > 0 ? 1 : 0), (zellen += F.C[i]), (kSumme += Kap[i]));
    return { F, summe: { land, zellen, kSumme } };
}
// der Schlüssel des Felds und des Gaus (dieselben im Faden und auf der Platte)
function gauSchluessel(msg) {
    const feldKey = JSON.stringify([msg.gx, msg.gz, msg.x0, msg.z0, msg.n, msg.seite, msg.zn, msg.beute, msg.orteSig]);
    return { feldKey, key: [feldKey, msg.saat, JSON.stringify(msg.wirt)].join("|") };
}
// EIN STAND TRÄGT DEN AUFTRAG (am Takt `takt`, `aktN` Akte gewirkt, ihre Zeilen `gewirkt`), wenn der Auftrag nicht vor ihm liegt,
// seine Akte mit den gewirkten beginnen und sein erster neuer Akt nicht vor ihm liegt — dieselbe Regel für den Lauf, jeden Punkt
// und jeden Punkt der Platte
function gauTraegt(msg, zeilen, takt, aktN, gewirkt) {
    const akte = msg.akte || [];
    return (
        msg.takt >= takt &&
        gewirkt.length >= aktN &&
        zeilen.length >= aktN &&
        gewirkt.slice(0, aktN).every((s, k) => s === zeilen[k]) &&
        !(zeilen.length > aktN && akte[aktN].takt < takt)
    );
}
// DIE GEBURT DES GAUS: ein Lauf ohne Punkt beginnt mit dem Gründer-Bestand höchstens zwei Spur-Längen vor dem Auftrag, nie nach
// seinem ersten Akt — der erste Auftrag kostet ≤ 2·GAU_SPUR Takte statt des Welt-Alters (leben-core `gauGeburt`)
function gauGeburtAm(msg) {
    return kernAm(self, "__lebenCore", QUELLE.spaet.leben, spaetLaden).gauGeburt(msg.takt, msg.akte || [], GAU_SPUR);
}
// DIE SPUR, die der Auftrag liest (`spurAb`), trägt ein Lauf, der sie Takt für Takt ab `spurErst` rechnete — oder der nicht später
// geboren ist, als eine neue Geburt es wäre (vor der Geburt hat der Gau keine Spur); sonst rechnet der Faden ab der Geburt
function gauSpurTraegt(msg, e) {
    return !(msg.lesen && msg.spurAb != null) || msg.spurAb >= e.spurErst || e.spurErst <= gauGeburtAm(msg);
}
// DIE ANTWORT EINES GAUS: der Auftrag (mit dem Vorrat der Platte), der Eintrag auf der Platte, die Antwort per Transfer
// → null (beantwortet) oder das Versprechen der Antwort, die nach dem Eintrag auf der Platte geht
function gauAntwort(msg, vorrat) {
    const a = gauAuftrag(msg, vorrat);
    const post = () => self.postMessage(Object.assign({ type: "gau-result", requestId: msg.requestId }, a.antwort), a.transfer); // prettier-ignore
    const lege = gauPlatteLege(a.lege);
    if (!lege) return (void post(), null);
    return lege.then(post);
}
function gauAuftrag(msg, vorrat) {
    if (state.seed !== msg.samen)
        throw new Error(
            "voxel-worker: der Gau-Auftrag nennt den Samen „" + msg.samen + "“, der Faden trägt „" + state.seed + "“"
        );
    if (state.erdbau) throw new Error("voxel-worker: der Gau-Faden liest nur die Saat — sein Stand trägt einen Erdbau");
    // eine andere Welt (Samen und Welt der Regionen des Stands) räumt die Gaue der alten
    const welt = state.seed + "|" + state.hydroWelt;
    if (gauWelt !== welt) (gaue.clear(), gauFelder.clear(), (gauWelt = welt));
    const K = gauKern(msg.wirt);
    const zeit = { neu: false, kacheln: 0, hydroMs: 0, feldMs: 0, abNull: false, abPunkt: null, abPlatte: null, takte: 0, rechenMs: 0, packMs: 0, punktMs: 0 }; // prettier-ignore
    // die Platte in der Antwort (laut: an, was sie trug, warum sie fiel)
    zeit.platte = vorrat ? vorrat.platte : { an: !!state.gauPlatte && !gauPlatte.tot && !!gauPlatte.db, feld: false, punkt: null }; // prettier-ignore
    if (gauPlatte.tot) zeit.platte.tot = gauPlatte.grund;
    const { feldKey, key } = gauSchluessel(msg);
    let roh = gauFelder.get(feldKey);
    if (!roh && vorrat && vorrat.roh) gauFelder.set(feldKey, (roh = vorrat.roh));
    if (!roh) {
        const f0 = performance.now();
        roh = gauFeldBauen(msg, zeit);
        zeit.feldMs = performance.now() - f0;
        zeit.neu = true;
        gauFelder.set(feldKey, roh);
    }
    let e = gaue.get(key);
    // EIN GAU TRÄGT EINEN LAUF: der Lauf desselben Felds unter einer anderen Saat oder einem anderen Wirt (das Jahr sprang,
    // `setSeason`) ist das Gedächtnis einer anderen Eingabe — er fällt, die Platte hält ihn für die Rückkehr (jung1, lebenszyklus#2)
    if (!e) for (const k of gaue.keys()) if (k.startsWith(feldKey + "|")) gaue.delete(k);
    if (!e) gaue.set(key, (e = Object.assign(gauFeldAm(K, msg.n, roh), { gx: msg.gx, gz: msg.gz, g: null, akte: [], spurErst: 0 }))); // prettier-ignore
    const N = msg.n * msg.n;
    // die Köpfe der Beute je Takt ab `spurUnten` lückenlos (je Takt und Revier 2 Byte — ein Tag der Welt 69 kB je Gau), der Fraß
    // je Zelle im Ring der letzten GAU_SPUR Takte (den liest nur der gestempelte Leser des Felds, nahe am Jetzt)
    if (!e.spurT)
        [e.spurT, e.spurN, e.spurF, e.spurUnten] = [new Int32Array(GAU_SPUR).fill(-1), new Int16Array(64 * N), new Float32Array(GAU_SPUR * N * e.F.Z), 0]; // prettier-ignore
    // DIE TODE JE TAKT UND REVIER im selben Ring (oeko.zerfall#1): Köpfe der Beute und der Jäger, die der Schritt zu diesem Takt
    // fällte (leben-core `stirbAn`, `ereignis.tod` — das Revier `wo` ist der Ort des Leichnams); die Seite legt sie als Aas in den
    // Boden (`_gauAas`). Ein Takt ohne Schritt (der erste nach einem Stand) trägt keine Tode.
    if (!e.spurTod) e.spurTod = new Int16Array(GAU_SPUR * N * 2);
    const hatF = (k) => e.spurT[k % GAU_SPUR] === k;
    const merke = () => {
        const [k, z] = [e.g.z.takt, e.g.z];
        const s0 = (k % GAU_SPUR) * N * 2;
        if (e.spurT[k % GAU_SPUR] !== k) {
            e.spurTod.fill(0, s0, s0 + 2 * N);
            for (const d of (z.ereignis && z.ereignis.tod) || [])
                e.spurTod[s0 + 2 * d.wo + (d.t.g === "jaeger" ? 1 : 0)]++;
        }
        const q = (k - e.spurUnten) * N;
        if (q + N > e.spurN.length) {
            const neu = new Int16Array(Math.max(2 * e.spurN.length, q + N));
            neu.set(e.spurN);
            e.spurN = neu;
        }
        for (let i = 0; i < N; i++) e.spurN[q + i] = z.beute[i].length;
        const s = k % GAU_SPUR;
        e.spurT[s] = k;
        for (let i = 0; i < N; i++) for (let c = 0; c < e.F.Z; c++) e.spurF[(s * N + i) * e.F.Z + c] = K.frassAm(e.g, i, c); // prettier-ignore
    };
    const akte = msg.akte || [];
    const zeilen = akte.map((a) => JSON.stringify(a));
    if (!e.punkte) e.punkte = [];
    if (msg.stand) {
        // der Stand reist herein: er trägt, wie viele Akte in ihm schon wirkten (`aktN`) — die Liste des Auftrags beginnt mit ihnen
        e.g = K.gauEntpack(msg.stand, e.F);
        e.akte = zeilen.slice(0, e.g.aktN);
        // vor dem Stand kennt der Faden keinen Takt: die Spur beginnt an ihm (ein Leser davor liest seinen ersten), kein Punkt
        e.spurT.fill(-1);
        e.spurUnten = e.g.z.takt;
        e.spurErst = 0;
        e.punkte.length = 0;
    } else if (vorrat && vorrat.punkt) {
        // EIN PUNKT VON DER PLATTE (`gauPlatteVorrat` wählte ihn: er trägt den Auftrag und liegt vor seiner Spur) setzt den Lauf;
        // die Spur beginnt an ihm, voll ist sie erst nach ihm (`spurErst`: sein eigener Takt trägt keinen Schritt, keine Tode)
        const P = vorrat.punkt;
        e.g = K.gauEntpack(P.bytes, e.F);
        e.akte = P.akte.slice();
        e.spurT.fill(-1);
        e.spurUnten = P.takt;
        e.spurErst = P.takt + 1;
        // die Punkte des Eintrags bis zu ihm bleiben Punkte des Laufs (der Eintrag danach trägt sie weiter, nie nur den einen)
        e.punkte = (vorrat.punkte || [P]).filter((p) => p.takt <= P.takt).sort((a, b) => a.takt - b.takt);
        zeit.abPlatte = P.takt;
    }
    const traegt = (takt, aktN, gewirkt) => gauTraegt(msg, zeilen, takt, aktN, gewirkt);
    const spurTraegt = gauSpurTraegt(msg, e);
    // derselbe Lauf geht weiter; sonst der jüngste Punkt, der den Auftrag trägt; sonst ab der Geburt des Gaus (`gauGeburtAm`)
    if (!(e.g && spurTraegt && traegt(e.g.z.takt, e.g.aktN, e.akte))) {
        const alt = e.g ? e.g.z.takt : -1;
        let p = spurTraegt ? e.punkte.length - 1 : -1;
        while (p >= 0 && !traegt(e.punkte[p].takt, e.punkte[p].aktN, e.punkte[p].akte)) p--;
        if (p >= 0) {
            const P = e.punkte[p];
            e.g = K.gauEntpack(P.bytes, e.F);
            zeit.abPunkt = P.takt;
            // die Punkte danach und die Spur nach ihm galten den alten Akten (die Spur am Punkt selbst bleibt: ihr Schritt ist derselbe)
            e.punkte.length = p + 1;
            for (let k = P.takt + 1; k <= alt; k++) if (e.spurT[k % GAU_SPUR] === k) e.spurT[k % GAU_SPUR] = -1;
        } else {
            zeit.abNull = !!e.g;
            const geburt = gauGeburtAm(msg);
            zeit.geburt = geburt;
            e.g = K.gauAnfang(e.F, msg.saat, { takt: geburt });
            e.spurUnten = geburt;
            e.spurErst = geburt;
            e.spurT.fill(-1);
            e.punkte.length = 0;
        }
    }
    // ein Punkt je GAU_PUNKT.takte Takte, nachdem die Akte seines Takts wirkten (der Lauf und jeder Punkt stehen nach `gauBis`)
    const punkt = () => {
        const k = e.g.z.takt;
        if (k % GAU_PUNKT.takte || (e.punkte.length && e.punkte[e.punkte.length - 1].takt >= k)) return;
        const p0 = performance.now();
        e.punkte.push({ takt: k, aktN: e.g.aktN, akte: zeilen.slice(0, e.g.aktN), bytes: K.gauPack(e.g) });
        if (e.punkte.length > GAU_PUNKT.zahl) e.punkte.shift();
        zeit.punktMs += performance.now() - p0;
    };
    const [r0, von] = [performance.now(), e.g.z.takt];
    // Takt für Takt derselbe Lauf wie `gauBis` am Ziel (je Takt wirken die Akte bis zu ihm), jeder Takt in die Spur
    K.gauBis(e.g, e.g.z.takt, akte);
    merke();
    punkt();
    while (e.g.z.takt < msg.takt) (K.gauBis(e.g, e.g.z.takt + 1, akte), merke(), punkt());
    e.akte = zeilen;
    zeit.rechenMs = performance.now() - r0;
    zeit.takte = e.g.z.takt - von;
    const z = e.g.z;
    let [beute, jaeger] = [0, 0];
    for (const l of z.beute) beute += l.length;
    for (const R of z.rudel) jaeger += R.tiere.length;
    const antwort = { gx: msg.gx, gz: msg.gz, takt: z.takt, beute, jaeger, rudel: z.rudel.length, feld: e.summe, zeit };
    const transfer = [];
    // DIE LESE-NAHT je Revier: Köpfe, Tiere (mit Verband und Mutter) und der Fraß je Zelle am Takt
    if (msg.lesen)
        antwort.reviere = msg.lesen.map((i) => ({
            i,
            koepfe: K.koepfe(z, i),
            tiere: K.tiereIn(z, i),
            frass: Array.from({ length: e.F.Z }, (_, c) => K.frassAm(e.g, i, c)),
            // das Feld des Reviers aus der Saat: je Zelle das Substrat der Äsung und der Lebensraum der Beute
            s: Array.from(e.F.S.subarray(i * e.F.Z, (i + 1) * e.F.Z)),
            lr: Array.from(e.F.LR.subarray(i * e.F.Z, (i + 1) * e.F.Z)),
        }));
    // die Spur der gelesenen Reviere ab `spurAb` (nie vor dem ersten Takt, den der Faden hält): je Takt eine Zeile
    if (msg.lesen && msg.spurAb != null) {
        const ab = Math.min(msg.takt, Math.max(msg.spurAb, e.spurUnten));
        const L = msg.lesen;
        const n = msg.takt - ab + 1;
        const beute = new Int16Array(n * L.length);
        for (let k = 0; k < n; k++)
            for (let j = 0; j < L.length; j++) beute[k * L.length + j] = e.spurN[(ab + k - e.spurUnten) * N + L[j]];
        // und der Fraß je Zelle (Takt, Revier, Zelle): der gestempelte Leser des Felds liest ihn an SEINEM Takt (`_gauFrassAm`)
        const Z = e.F.Z;
        // (NaN, wo der Ring den Takt nicht mehr hält — die Seite merkt dort nur die Köpfe)
        const frass = new Float32Array(n * L.length * Z).fill(NaN);
        for (let k = 0; k < n; k++)
            for (let j = 0; hatF(ab + k) && j < L.length; j++) {
                const q = (((ab + k) % GAU_SPUR) * N + L[j]) * Z;
                frass.set(e.spurF.subarray(q, q + Z), (k * L.length + j) * Z);
            }
        // und die Tode (Takt, Revier, [Beute, Jäger]); −1, wo der Ring den Takt nicht mehr hält
        const tod = new Int16Array(n * L.length * 2).fill(-1);
        for (let k = 0; k < n; k++)
            for (let j = 0; hatF(ab + k) && j < L.length; j++) {
                const q = (((ab + k) % GAU_SPUR) * N + L[j]) * 2;
                tod.set(e.spurTod.subarray(q, q + 2), (k * L.length + j) * 2);
            }
        antwort.spur = { von: ab, unten: e.spurUnten, beute, frass, tod };
        transfer.push(beute.buffer, frass.buffer, tod.buffer);
    }
    // die Tode des letzten Takts (nur eine Linse fragt sie, Takt für Takt): Kennung, Gattung, Ursache, Revier
    if (msg.tode) antwort.tode = (z.ereignis ? z.ereignis.tod : []).map((d) => ({ id: d.t.id, g: d.t.g, ursache: d.ursache, wo: d.wo })); // prettier-ignore
    if (msg.packen) {
        const p0 = performance.now();
        antwort.stand = K.gauPack(e.g);
        zeit.packMs = performance.now() - p0;
        transfer.push(antwort.stand.buffer);
    }
    return { antwort, transfer, lege: { feldKey, key, roh, e } };
}

// DIE ANTWORT EINES CHUNKS (per Transfer, Lehre 24): die Arrays des Baus; das Morph-Ziel (`morphZiel`, das der Geomorph des
// Mains beschreibt) und in der gröbsten Stufe Normalen- und Farb-Ziel sind eigene Kopien — sie entstehen hier im Faden, nie im
// Haupt-Faden (bis zur Karte hydro-faden kopierte `_buildVoxelChunkDataFromWorkerMesh` sie: 2,5 MB je Minute Fahrt).
function chunkAntwort(mesh, lod, cx, cz) {
    if (mesh.empty) return { type: "chunk-mesh-result", empty: true, lod: lod | 0 };
    const grob = !mesh.stufeZiel;
    // DER BODEN KOMMT FERTIG (w4-b-boden2): die Naht des Netzes (gelaende-core `bodenNaht`) und die Vorlage seines Bereichs im
    // Boden-Satz (`satzVorlage`: die Vertex-Form der gepackten Attribute, die Viertel samt Höhlen-Zellen, je Zelle die Hülle und
    // die feste Kiste des Rands) — der Haupt-Faden legt sie nur an (`_chunkSatzEin`); bis hierher packte, sortierte und umhüllte
    // er jedes Netz beim Einbau selbst
    const cfg = voxelChunkConfig(lod);
    const naht = G.bodenNaht(mesh.positions, mesh.indices, cx, cz, cfg.span, cfg.step);
    const BS = state.bodenSatz;
    if (!BS) throw new Error("chunkAntwort: die Formen des Boden-Satzes fehlen im Worker-Zustand (bodenSatz)");
    const n = mesh.positions.length / 3;
    const satz = G.satzVorlage(
        BS.formen,
        {
            position: mesh.positions,
            normal: mesh.normals,
            color: mesh.colors,
            aMorphWeight: new Float32Array(n).fill(G.morphCode(lod, 0)),
            aMorphTarget: grob ? mesh.positions : mesh.stufeZiel,
            aNormalZiel: grob ? mesh.normals : mesh.normalZiel,
            aHimmel: mesh.himmel,
            aFarbeZiel: grob ? mesh.colors : mesh.farbeZiel,
            aSchutt: mesh.schutt,
            aMulde: mesh.mulde,
        },
        mesh.indices,
        { tri: mesh.hTri, n: mesh.hN },
        naht.rand
    );
    return {
        naht,
        satz,
        type: "chunk-mesh-result",
        empty: false,
        lod: lod | 0,
        positions: mesh.positions.buffer,
        // das Ziel der gröberen Stufe je Vertex (K51-2), null in der gröbsten Stufe
        stufeZiel: grob ? null : mesh.stufeZiel.buffer,
        morphZiel: (grob ? mesh.positions : mesh.stufeZiel).slice().buffer,
        normalZiel: (grob ? mesh.normals.slice() : mesh.normalZiel).buffer,
        farbeZiel: (grob ? mesh.colors.slice() : mesh.farbeZiel).buffer,
        normals: mesh.normals.buffer,
        indices: mesh.indices.buffer,
        colors: mesh.colors.buffer,
        // der Stoff (K17-2): Himmels-Sicht und Schutt je Vertex, die Feuchte des Mooses je Netz
        himmel: mesh.himmel.buffer,
        schutt: mesh.schutt.buffer,
        felsFeuchte: mesh.felsFeuchte,
        // die Mulde des Gesetzes je Vertex (wetter.K2, gelaende-core `muldeEcken`): wo der Regen als Pfütze steht
        mulde: mesh.mulde.buffer,
        // die Zunge der Schneegrenze je Vertex (gelaende-core `schneeZunge`, schnee2): der Boden-Stoff legt den Schnee mit dem
        // Band der Welt darüber (`aZunge`), die Farbe trägt keinen
        zunge: mesh.zunge.buffer,
        moos: mesh.moos.buffer,
        // die Boden-Karte des Netzes (w4-b-boden): Höhe, Grün und je Dreieck sein Zellen-Rechteck — null ohne Dreieck
        karteHoehe: mesh.karte ? mesh.karte.hoehe.buffer : null,
        karteGruen: mesh.karte ? mesh.karte.gruen.buffer : null,
        karteZellen: mesh.karte ? mesh.karte.zellen.buffer : null,
        // die Karte der Morph-Ziele (die gröbste Stufe trägt keine: ihr Ziel ist die Lage)
        zielHoehe: mesh.karteZiel ? mesh.karteZiel.hoehe.buffer : null,
        zielGruen: mesh.karteZiel ? mesh.karteZiel.gruen.buffer : null,
        zielZellen: mesh.karteZiel ? mesh.karteZiel.zellen.buffer : null,
        waterCells: mesh.waterCells.buffer,
        // der Höhlen-Graph (Welle 7): je Dreieck die Zelle seiner Luft + Zellen · Seiten · Portale
        hTri: mesh.hTri.buffer,
        hN: mesh.hN,
        hKnoten: mesh.hKnoten.buffer,
        hMuend: mesh.hMuend.buffer,
        hSeiten: mesh.hSeiten.buffer,
        hKanten: mesh.hKanten.buffer,
        hRand: mesh.hRand.buffer,
        vertCount: mesh.positions.length / 3,
        indexCount: mesh.indices.length,
    };
}

// DIE ZELLEN DES FADENS (Karte hydro-faden): je Chunk die Wasser-Zellen seiner letzten Bauten (`ZELLEN_JE_CHUNK`, der Main trägt
// beim Stufen-Wechsel noch den älteren, bis der neuere eintritt), je Bau seine Nummer (`zid`) — das Wasser-Sheet nimmt sie
// per Verweis statt eines Klons von neun Zell-Blöcken je Bestellung (79,7 MB je Minute Fahrt bis zur Karte). Der Main gibt
// einen Bau frei, wenn er ihn nicht mehr trägt (`zellen-frei`); ein verworfener fällt mit dem Deckel.
const zellen = new Map();
const ZELLEN_JE_CHUNK = 4;
let zellenNr = 0;

// Der Reply an den Main, die Puffer per Transfer: die Zellen behält der Faden als Kopie (`zellen`), die Platte bekommt den
// Reply VOR dem Transfer (ihr Put klont hier im Faden).
function chunkPost(msg, a, an) {
    const antwort =
        a || chunkAntwort(buildChunkMesh(msg.cx, msg.cz, msg.lod, msg.saat || null), msg.lod, msg.cx, msg.cz);
    if (!a && msg.platte) {
        const nerv = platteStandHaelt(an, reiheNr);
        if (nerv) self.postMessage({ type: "error", op: "platte", message: nerv + " · " + msg.platte });
        else platteLege(msg.platte, antwort);
    }
    // der Faden hält das Netz (`bodenHalten`) und morpht seine eigene Naht gleich mit dem Bau (`bodenSelbst`): der Main legt
    // sie mit dem Einbau an, im selben Takt wie das Netz
    if (!antwort.empty) {
        antwort.bid = bodenHalten(antwort, msg.cx, msg.cz, msg.lod | 0);
        antwort.teil = bodenSelbst(boeden.get(antwort.bid));
    }
    const transfer = puffer(antwort);
    if (antwort.waterCells && antwort.waterCells.byteLength)
        antwort.zid = zellenHalten(msg.cx, msg.cz, antwort.waterCells);
    antwort.requestId = msg.requestId;
    self.postMessage(antwort, transfer);
}

// der Faden behält eine Kopie der Zellen eines Baus unter einer neuen Nummer (`zid`) — der Bau des Chunks und der Bau nur
// seines Wassers (`chunk-wasser`) legen sie hier ab, das Wasser-Sheet nimmt sie per Verweis
function zellenHalten(cx, cz, waterCells) {
    const zid = ++zellenNr;
    const k = cx + "," + cz;
    const l = (zellen.get(k) || []).concat({ zid, cells: new Uint8Array(waterCells.slice(0)) });
    zellen.set(k, l.slice(-ZELLEN_JE_CHUNK));
    return zid;
}

// DIE PUFFER EINER ANTWORT (Lehre 24): jeder ArrayBuffer in ihr, auch in verschachtelten Feldern (Naht, Satz, Teile) — je
// einmal; der Faden schickt nie einen Puffer, den er selbst hält
function puffer(o, aus = [], seen = new Set()) {
    if (!o || typeof o !== "object") return aus;
    if (o instanceof ArrayBuffer) {
        if (!seen.has(o)) {
            seen.add(o);
            aus.push(o);
        }
        return aus;
    }
    if (ArrayBuffer.isView(o)) return puffer(o.buffer, aus, seen);
    for (const k in o) puffer(o[k], aus, seen);
    return aus;
}

// ═══ DER BODEN IM FADEN (w4-b-boden2, Lehre 14 · 24) ═══
// Der Faden hält jedes Netz, das er baut (`boeden`, je Bau-Nummer `bid`: Lage, Index, Ziel der Stufe, Morph-Ziel und -Code,
// der Stoff des Naht-Bands, die Karten, die Naht samt Gedächtnis), und je Chunk das Netz, das der Main trägt (`bodenRing`, der
// Spiegel seines Rings: der Main meldet jeden Eintritt `boden-ein` und Austritt `boden-aus` in der Reihe seiner Wechsel). Ein
// Eintritt morpht den Chunk und jeden feineren Nachbarn, der ihn in seiner neuen oder alten Stufe liest (die Folge des Wechsels,
// K51-4) — gelaende-core `bodenMorph` · `bodenNahtBand` · `bodenKarte`, die Rechnung, die bis hierher der Haupt-Faden trug
// (`_applyCrossLodGeomorph`, `_tickMorphFolge`, die Ziel-Karte in `_bodenStufeMisch`) — und schickt je gemorphtem Netz die
// fertigen Puffer (`boden-morph`); der Main legt sie an (`_bodenTeilLegen`). Ein Netz, das der Main nie einsetzt (verworfen,
// ein Stand überholte es), fällt mit `boden-frei` oder über `BODEN_OHNE_RING` als ältestes.
const boeden = new Map();
const bodenRing = new Map();
const bodenOhneRing = new Map(); // bid → true, in der Reihe der Bauten
// so viele Netze hält der Faden, die der Main (noch) nicht einsetzt — der Cache des Mains trägt eine Handvoll; ein älteres fällt,
// und setzt der Main es doch ein, antwortet der Faden `fehlt` und der Chunk baut neu (`_bodenAntwort`)
const BODEN_OHNE_RING = 64;
let bodenNr = 0;
const kopieF = (b) => new Float32Array(b.slice(0));

// Das Netz eines Replys in den Halt des Fadens (Kopien: die Puffer des Replys gehen per Transfer an den Main) → seine `bid`
function bodenHalten(a, cx, cz, lod) {
    const P = kopieF(a.positions);
    const N = a.naht;
    const kopieI = (x) => x.slice();
    const r = bodenNetz({
        bid: ++bodenNr,
        cx,
        cz,
        lod,
        P,
        idx: new Uint32Array(a.indices.slice(0)),
        basis: a.stufeZiel ? kopieF(a.stufeZiel) : P,
        t: kopieF(a.morphZiel),
        nrm: kopieF(a.normals),
        col: kopieF(a.colors),
        him: kopieF(a.himmel),
        sch: kopieF(a.schutt),
        mul: kopieF(a.mulde),
        zun: kopieF(a.zunge),
        moo: kopieF(a.moos),
        nZ: kopieF(a.normalZiel),
        fZ: kopieF(a.farbeZiel),
        karte: a.karteHoehe
            ? {
                  hoehe: kopieF(a.karteHoehe),
                  gruen: new Uint8Array(a.karteGruen.slice(0)),
                  zellen: new Int16Array(a.karteZellen.slice(0)),
                  ref: P,
              }
            : null,
        ziel: a.zielHoehe
            ? {
                  hoehe: kopieF(a.zielHoehe),
                  gruen: new Uint8Array(a.zielGruen.slice(0)),
                  zellen: new Int16Array(a.zielZellen.slice(0)),
                  ref: null,
              }
            : null,
        naht: {
            rand: kopieI(N.rand),
            randSeite: N.randSeite.map(kopieI),
            randTri: kopieI(N.randTri),
            seite: N.seite.map(kopieI),
            seiteV: N.seiteV.slice(),
        },
    });
    if (r.ziel) r.ziel.ref = r.basis; // die Lage der Ziel-Karte: das Morph-Ziel des Baus (unveränderlich, wie `basis`)
    bodenOhneRing.set(r.bid, true);
    if (bodenOhneRing.size > BODEN_OHNE_RING) {
        const alt = bodenOhneRing.keys().next().value;
        bodenOhneRing.delete(alt);
        bodenFaellt(alt);
    }
    return r.bid;
}
// ein Netz, das der Main nie einsetzt, fällt aus dem Halt — und aus dem Voraus-Spiegel (`bodenNeu`)
function bodenFaellt(bid) {
    const r = boeden.get(bid);
    if (r) bodenNeuAus(r.key, bid);
    boeden.delete(bid);
}

// Ein Netz in den Halt: sein Morph-Code (die Stufe, Naht 0), das Gedächtnis seiner Naht, kein Morph, kein Band
function bodenNetz(r) {
    r.key = r.cx + "," + r.cz;
    if (!r.w) r.w = new Float32Array(r.P.length / 3).fill(G.morphCode(r.lod, 0));
    if (!r.naht) {
        const cfg = voxelChunkConfig(r.lod);
        r.naht = G.bodenNaht(r.P, r.idx, r.cx, r.cz, cfg.span, cfg.step);
    }
    Object.assign(r.naht, { kand: [], treffer: [], gesetzt: false, morph: null, kanten: null });
    r.hasMorph = false;
    r.bandObj = null;
    boeden.set(r.bid, r);
    return r;
}

// DIE KARTE EINER LAGE (Spiegel von `_bodenKarteNaht`): `art` "karte" die gezeichnete Lage samt Grün, "ziel" die Morph-Ziele
// (eine Kopie der Lage: sie wandert weiter) — die erste rastert ganz, jede weitere nur, was gegen ihre Lage zog, an Ort und Stelle
function bodenKarteNaht(r, lage, art) {
    const BK = state.bodenKarte;
    const ref = art === "karte" ? lage : new Float32Array(lage);
    const alt = r[art];
    const k =
        r.idx.length < 3
            ? null
            : G.bodenKarte(
                  ref,
                  r.idx,
                  art === "karte" ? r.col : null,
                  r.cx,
                  r.cz,
                  voxelChunkConfig(r.lod),
                  BK.teilung,
                  BK.gruenSchwelle,
                  alt,
                  r.naht,
                  !!alt
              );
    if (!k || !alt) return (r[art] = k && { hoehe: k.hoehe, gruen: k.gruen, zellen: k.zellen, ref });
    alt.ref = ref;
    return alt;
}
const karteKopie = (k) =>
    k && { hoehe: k.hoehe.slice(), gruen: k.gruen.slice(), zellen: k.zellen.slice(), ref: k.ref.slice() };

// Der Geomorph eines Netzes gegen den Ring (`bodenMorph`): hat er etwas geändert, ein Teil mit den fertigen Puffern — die Ziele
// und Codes des Rands, die Karte der gezeichneten Lage, die Karte der Ziele, das Naht-Band samt seiner Satz-Vorlage
function bodenTeil(r, nachbar, gm, teile) {
    const m = G.bodenMorph(r, nachbar, voxelChunkConfig, gm);
    if (!m) return;
    const teil = { key: r.key, bid: r.bid, hasMorph: m.hasMorph, gekappt: m.gekappt };
    if (m.lage) {
        const R = r.naht.rand;
        const tR = new Float32Array(R.length * 3);
        const wR = new Float32Array(R.length);
        for (let q = 0; q < R.length; q++) {
            const v = R[q];
            tR[q * 3] = r.t[v * 3];
            tR[q * 3 + 1] = r.t[v * 3 + 1];
            tR[q * 3 + 2] = r.t[v * 3 + 2];
            wR[q] = r.w[v];
        }
        Object.assign(teil, { tR, wR });
        // DIE KARTE DER ZIELE (`_bodenStufeMisch`): ihre Lage sind die Morph-Ziele — bis hierher rasterte der Haupt-Faden sie,
        // wenn ein Leser sie nach dem Morph fragte; jetzt kommt sie mit ihm (die gröbste Stufe trägt keine)
        if (r.lod < 3) teil.ziel = karteKopie(bodenKarteNaht(r, r.t, "ziel"));
    }
    if (m.karte) teil.karte = karteKopie(bodenKarteNaht(r, m.L, "karte"));
    if (m.nahtNeu) {
        teil.nahtNeu = true;
        const B = m.band;
        teil.band =
            B &&
            Object.assign(B, {
                satz: G.satzVorlage(
                    state.bodenSatz.formen,
                    {
                        position: B.P,
                        normal: B.N,
                        color: B.C,
                        aMorphWeight: B.MW,
                        aMorphTarget: B.MT,
                        aNormalZiel: B.NZ,
                        aHimmel: B.HS,
                        aFarbeZiel: B.FZ,
                        aSchutt: B.SC,
                        aMulde: B.MU,
                    },
                    B.I,
                    null,
                    null
                ),
            });
    }
    teile.push(teil);
}

// der Nachbar im Spiegel des Rings (das Netz, das der Main an seiner Stelle trägt)
const bodenNachbar = (x, z) => {
    const b = bodenRing.get(x + "," + z);
    return b === undefined ? null : boeden.get(b) || null;
};
// … und der Nachbar, wie ihn der Main beim Einbau tragen wird: sein jüngster Bau, den der Main noch nicht einsetzte
// (`bodenNeu` — der Main setzt in der Reihe der Bauten ein), sonst der Spiegel
const bodenNeu = new Map();
const bodenVoraus = (x, z) => boeden.get(bodenNeu.get(x + "," + z)) || bodenNachbar(x, z);
const bodenNeuAus = (key, bid) => bodenNeu.get(key) === bid && bodenNeu.delete(key);
// DER STAND DER EIGENEN NAHT: `bodenMorph` liest von den Nachbarn nur, was je Bau-Nummer unveränderlich ist (Stufe, Lage,
// Index, ihre Kandidaten) und nur von den GRÖBEREN — ihre Nummern und der Regler bestimmen die eigene Naht ganz
function bodenStand(r, gm, nachbar) {
    let s = String(gm);
    for (let dx = -1; dx <= 1; dx++)
        for (let dz = -1; dz <= 1; dz++) {
            const nb = dx || dz ? nachbar(r.cx + dx, r.cz + dz) : null;
            s += "," + (nb && nb.lod > r.lod ? nb.bid : "");
        }
    return s;
}
// DIE EIGENE NAHT MIT DEM BAU: der Faden morpht das neue Netz gegen den Ring, wie der Main ihn beim Einbau tragen wird
// (`bodenVoraus`; `bodenGm`: der Regler des letzten Eintritts), und merkt sich den Stand — der Main legt den Teil mit dem
// Einbau an; der Eintritt rechnet nur neu, wenn der Ring dann anders steht (bis hierher kam die Naht gehend 3–8 Takte nach
// dem Netz, fahrend 9–22)
let bodenGm = 1;
function bodenSelbst(r) {
    const teile = [];
    bodenTeil(r, bodenVoraus, bodenGm, teile);
    r.stand = bodenStand(r, bodenGm, bodenVoraus);
    bodenNeu.set(r.key, r.bid);
    return teile[0] || null;
}

// DER EINTRITT EINES NETZES IN DEN RING (`boden-ein`, `_bodenEin` des Mains): der Spiegel trägt es, der Geomorph geht über das
// Netz (nur bei neuem Stand, `bodenSelbst`) und jeden feineren Nachbarn, der es liest (neue Stufe gröber als seine oder die
// alte `alt`) — ein Netz des Haupt-Fadens (Sync-Bau) reist ganz mit (`netz`)
function bodenEin(msg) {
    bodenGm = msg.gm;
    let r = boeden.get(msg.bid);
    if (!r && msg.netz) r = bodenNetz(Object.assign(msg.netz, { bid: msg.bid, cx: msg.cx, cz: msg.cz, lod: msg.lod }));
    if (!r) return void self.postMessage({ type: "boden-morph", key: msg.key, bid: msg.bid, fehlt: true, teile: [] });
    const vor = bodenRing.get(msg.key);
    if (vor !== undefined && vor !== r.bid) boeden.delete(vor);
    bodenRing.set(msg.key, r.bid);
    bodenNeuAus(msg.key, r.bid);
    bodenOhneRing.delete(r.bid);
    const teile = [];
    const folge = []; // die Nachbarn, die der Eintritt morphte (gate:chunk-satz (p) liest sie: keiner, der ihn nicht liest)
    if (r.stand !== bodenStand(r, msg.gm, bodenNachbar)) bodenTeil(r, bodenNachbar, msg.gm, teile);
    for (let dx = -1; dx <= 1; dx++)
        for (let dz = -1; dz <= 1; dz++) {
            if (dx === 0 && dz === 0) continue;
            const nb = bodenNachbar(r.cx + dx, r.cz + dz);
            if (!nb) continue;
            if (!(r.lod > nb.lod || (msg.alt != null && msg.alt > nb.lod))) continue;
            folge.push(nb.key);
            bodenTeil(nb, bodenNachbar, msg.gm, teile);
        }
    const antwort = { type: "boden-morph", key: msg.key, bid: r.bid, teile, folge };
    self.postMessage(antwort, puffer(antwort));
}

// DIE PLATTE DES BODENS (Warm-Start, V18.484 — seit der Karte hydro-faden im Faden): der rohe Reply eines edit-freien Chunks
// liegt in IndexedDB ("anazhChunkMesh"/"chunks"), der zweite Boot liest den Ring von ihr. Stempel (`state.platte.stempel`:
// Version · Generation · Erbgut · Form) ungleich → leeren; ein Fehler → nur noch Bau (`tot`); voll (`max`) → leeren —
// die Korrektheit hängt nie an ihr. Der Main sagt, ob sie gilt (`state.platte.an`: headless aus).
// DER STEMPEL IST DER FINGERABDRUCK ALL SEINER EINGABEN (A16b, gelaende-core `platteStempel`): das Gesetz des Fadens
// (`QUELLE.gesetz`, SHA-256 der Texte, die er lädt; ein heißer Tausch reicht das neue nach) und die Gesetz-Zahlen des Mains im
// Stand. Ohne Gesetz bleibt die Platte zu (nie ein Stempel aus Leerstelle: bis hier hieß er dann „…|“ für jeden Kopf). Jeder
// Eintrag trägt seinen Stempel, der Treffer wird an ihm geprüft (`platteTrefferHaelt`)
const platte = { auf: null, db: null, stempel: null, tot: false, zahl: 0, von: null, gesetz: null, recht: null };
function platteAuf() {
    const P = state.platte;
    if (!P || !P.an || platte.tot || !self.indexedDB) return Promise.resolve(null);
    // die FORM des Fadens im Stempel (A16b-platte): die Einträge vor der haltenden Reihe (`platteStandHaelt`) trugen ein Netz
    // unter fremdem Stand bei gleichem Gesetz — der Stempel ändert sich mit der Form, die Platte fällt EINMAL ganz
    const recht = (s) => s && s + "|stand";
    if (platte.von !== P || platte.gesetz !== QUELLE.gesetz)
        [platte.von, platte.gesetz, platte.recht] = [P, QUELLE.gesetz, recht(G.platteStempel(QUELLE.gesetz, state))];
    const stempel = platte.recht;
    if (!stempel) return Promise.resolve(null);
    if (platte.auf && platte.stempel === stempel) return platte.auf;
    platte.stempel = stempel;
    platte.db = null;
    platte.auf = new Promise((ok) => {
        const tot = () => {
            platte.tot = true;
            ok(null);
        };
        const req = self.indexedDB.open("anazhChunkMesh", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("chunks");
        req.onerror = tot;
        req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction("chunks", "readwrite");
            const st = tx.objectStore("chunks");
            const g = st.get("__stamp");
            g.onsuccess = () => {
                if (g.result !== stempel) {
                    st.clear();
                    st.put(stempel, "__stamp");
                    platte.zahl = 1;
                } else st.count().onsuccess = (e) => (platte.zahl = e.target.result | 0);
            };
            tx.oncomplete = () => ok((platte.db = db));
            tx.onerror = tot;
        };
    });
    return platte.auf;
}
// DER NERV DES STANDS (A16b-platte): ein Bau, der auf die Platte geht, rechnet im Stand seines Auftrags — zwischen der Ankunft
// (die Nummer der Reihe `an`, vor ihrem eigenen Schritt) und dem Bau lief kein anderer Auftrag (`bau` = an + 1). Sonst ist der
// Eintrag ein Netz unter fremdem Stand: er geht nicht auf die Platte, der Nerv nennt beide Nummern (Satz 8: ein Gedächtnis
// ist nie falsch; Gray & Reuter 1993, Kap. 7: die Lesung gilt nur im Stand, unter dem ihr Schlüssel gebildet wurde)
function platteStandHaelt(an, bau) {
    if (bau === an + 1) return null;
    return "PLATTE: der Bau rechnete nach Auftrag " + an + " erst bei Reihe " + bau + " — " + (bau - an - 1) + " Aufträge liefen dazwischen, sein Stand ist nicht der seines Schlüssels (Täter: voxel-worker plattePost, die Reihe hielt nicht)"; // prettier-ignore
}
if (platteStandHaelt(4, 5) || !platteStandHaelt(4, 7))
    throw new Error("voxel-worker: der Nerv des Platten-Stands schweigt beim Bruch oder feuert ohne ihn");
function plattePost(msg, an) {
    return platteAuf()
        .then(
            (db) =>
                db &&
                new Promise((ok) => {
                    const g = db.transaction("chunks", "readonly").objectStore("chunks").get(msg.platte);
                    g.onsuccess = () => {
                        const e = g.result;
                        // kein Eintrag, einer ohne Stempel (die Form davor) oder ein heißer Tausch kam unterwegs: bauen
                        if (!e || !e.netz || platte.gesetz !== QUELLE.gesetz) return ok(null);
                        const nerv = G.platteTrefferHaelt(e.stempel, platte.stempel);
                        if (nerv) self.postMessage({ type: "error", op: "platte", message: nerv + " · " + msg.platte });
                        ok(nerv ? null : e.netz);
                    };
                    g.onerror = () => ok(null);
                })
        )
        .then((p) => {
            // ein Reply ohne Morph-Ziel, Boden-Karte, Naht, Satz-Vorlage oder Mulde (wetter.K2) ist eine alte Form: der Faden baut frisch
            if (
                p &&
                !p.empty &&
                (!p.morphZiel ||
                    p.karteHoehe === undefined ||
                    p.zielHoehe === undefined ||
                    !p.naht ||
                    !p.satz ||
                    !p.mulde ||
                    !p.zunge ||
                    !p.moos)
            )
                p = null;
            if (p) p.vonPlatte = true;
            chunkPost(msg, p || null, an);
        })
        .catch((err) =>
            self.postMessage({ type: "error", op: "chunk-mesh", requestId: msg.requestId, message: String(err) })
        );
}
// der Put klont SOFORT (synchron, hier im Faden) — vor dem Transfer, der die Puffer abgibt; die Platte steht, denn der Auftrag
// mit Schlüssel wartete auf sie (`plattePost`)
function platteLege(key, antwort) {
    const db = platte.db;
    if (!db || platte.tot || platte.gesetz !== QUELLE.gesetz) return; // gebaut nach einem Gesetz, unter dem die Platte nicht steht

    try {
        const st = db.transaction("chunks", "readwrite").objectStore("chunks");
        // DER DECKEL (Reise, Gegner F3): zuerst fallen die Bytes der Welten, die der Stand nicht hält (`halte`: die Welt hier und
        // die Heimat ihres Planeten) — reicht das nicht, fällt alles
        if (platte.zahl >= state.platte.max && !platte.kehrt) {
            const halte = state.platte.halte || [];
            let rest = 0;
            platte.kehrt = true;
            st.openCursor().onsuccess = (e) => {
                const c = e.target.result;
                if (c) {
                    const k = String(c.key);
                    if (k === "__stamp" || halte.some((h) => k.startsWith(h + "|"))) rest++;
                    else c.delete();
                    return void c.continue();
                }
                platte.zahl = rest;
                platte.kehrt = false;
                if (rest >= state.platte.max) {
                    st.clear();
                    st.put(platte.stempel, "__stamp");
                    platte.zahl = 1;
                }
            };
        }
        st.put({ stempel: platte.stempel, netz: antwort }, key).onerror = () => (platte.tot = true);
        platte.zahl++;
    } catch (_e) {
        platte.tot = true;
    }
}

// DIE ORT-WAHL IM FADEN (siedlung.K5, K10): der Auftrag des Wirts (`_ortWahl`) — der Export `plan`, der Wunsch `origin`,
// die Ringe `W` (ORT_WAHL), `M` (WERK_LAND_M), der Spieler `spieler` {x, z, frei} und je Slot das Raster seines Fundaments
// (`raster`: plan-lokal je Slot die Punkte lx, lz des Wirts-Rasters `_fundamentRaster` im Schritt grob und in dem der Wand,
// `grobN`/`wandN` Punkte je Slot, `radius` die Reichweite des Grundrisses, NaN ohne). Ab dem Kandidaten `ab` rechnet der
// Faden je Ort der Ringe den Plan v2 (fachwerk `ortPlan`, dieselbe Gelände-Funktion: gelaende-core `hoehe` am Zustand samt
// dem Erdbau früherer Orte, das Wasser des Gesetzes `atlasWaterLevelAt`) und urteilt, ob er jedes Haus trägt (`ortTraegt`).
// Das Welt-Wasser des Plans (ctx.wasserAt: Haus und Brücken-Etikett) ist DASSELBE Urteil `ortNass` über dem Boden vor dem Plan:
// bis K5 kannte es nur den Spiegel über dem ungeformten Boden, nie den Fluss — sein Kanal liegt unter dem Spiegel, sein Damm
// darüber —, der Plan stellte Häuser in Kanal und Damm, und erst `ortTraegt` warf den Ort (nH 300: jeder der 231 Kandidaten,
// 8–48 Häuser und 4–22 Laternen in der Gestalt des Gewässers, der Faden rechnete 8–19 s). Ein Ort, an dem das Wasser ein Haus
// nimmt (fachwerk `ortImWasser`), trägt den Plan nie ganz: er fällt, bevor sein Plan entsteht. Rückgabe { index (−1: kein Ort,
// der Wunsch), v2, wand, abstandM, kandidaten (die Pläne der Ringe), ms }. Billige Urteile zuerst (Lehre 25): der Faden gibt den
// Ort nach dem groben Raster, der Wirt urteilt die Bauten, und erst sein Sieger (`msg.wand`: sein Index) zahlt das Raster der
// Wand (nH 300: 155 000 Punkte, ~1 s) an seinem Plan, neu gerechnet (der Faden hält keinen Zustand zwischen zwei Aufträgen: zwei
// Wahlen im Flug teilen ihn) — fällt er dort, rechnet der Faden ab dem nächsten weiter.
function ortWahl(msg) {
    fachwerkLaden();
    const FC = self.__fachwerkCore;
    const { plan, origin, W } = msg;
    const t0 = self.performance.now(); // `ms` je Antwort liest der Wirt (`_ortWahlImFaden` → `_ortWahlMass.ms`, gate:settlement `ortMass`)
    // DER ORT, DER WELT IST, RECHNET NEU (bauen.K2 Staffel 2, `_ortNeuPlanen`): `ohne` [von, bis) nimmt seinen eigenen Erdbau aus
    // der Höhe — wie bei seiner Wahl, bevor er lag; `fest` sind die Fremd-Slots seines Umkreises (fachwerk `ortPlan` ctx.fest)
    // DER PLAN LIEST DEN GRUND DER BAUTEN, NIE DIE BÄNKE (gate:settlement O, mensch.nahrung.flur S2): die Bänke der Terrassen
    // früherer Orte (`acker`, fachwerk `flurErdbau`) sind Acker — ein Ort, der über sie wächst, baut auf dem Grund (der Belag
    // schlägt den Acker), sein Plan liest sie nie. Bis hier las er sie: die Bänke des Nachbarn (-7,-7) hoben die Gassen des
    // Auto-Dorfs, sein Plan wich vom Studio (roads 8/8 verschieden). Die Liste ohne Bänke hält der Faden je Stand der Reihe.
    const roh = state.erdbauRoh || [];
    let L = state;
    // die Teil-Liste trägt ihre Herren mit (relief2, gelaende-core `erdbauTeileOhne`): der Knoten fremder Trassen gilt auch hier
    const teil = (bleibt) =>
        G.erdbauNormal(
            roh.filter((p, i) => bleibt(i)),
            G.erdbauTeileOhne(state.erdbauTeile, bleibt)
        );
    if (msg.ohne)
        L = Object.assign({}, state, { erdbau: teil((i) => !roh[i].acker && (i < msg.ohne[0] || i >= msg.ohne[1])) });
    else if (roh.some((p) => p.acker)) {
        if (state.erdbauBauVon !== roh) [state.erdbauBau, state.erdbauBauVon] = [teil((i) => !roh[i].acker), roh];
        L = Object.assign({}, state, { erdbau: state.erdbauBau });
    }
    // DIE GEMARKUNG (flur4, erdbau S3): die Anker der Nachbarn und der eigene (`_gemarkungAnker`) — die Flur endet an der
    // Mittelsenkrechten (flur-core `flurPlan` ctx.nachbarn · ctx.anker)
    const ctx = Object.assign(
        G.ortCtx(L, (x, z) => ortNass(msg, null, x, z, L)),
        { fest: msg.fest || [], nachbarn: msg.nachbarn || [], anker: msg.anker || null }
    );
    // DER STEHENDE BAU VOR DEM PLAN (siedlung.K5, Lehre 25: billige Urteile zuerst): die Boxen der Bauten um die Suche
    // (`msg.bauten`, der Wirt `_ortBauten`) — ein Ort, an dem ein Haus des Exports in einem stehenden Bau steht (fachwerk
    // `ortImBau`: Grundriss oder Türvorplatz schneiden eine Box, deren Oberkante über dem Boden des Hauses samt der Stufe des
    // Leibs liegt — das Urteil der Bau-Wand `_bauFrei`), fällt, bevor sein Plan entsteht; `imBau` zählt sie (der Wirt: die
    // Wahl ist berührt). Den Boden rechnet der Faden nur, wo ein Grundriss eine Box schneidet (`ortPlan` ctx.nurBoden: die
    // Höhen ohne den Rest des Plans). Bis hier rechnete er den ganzen Plan, und
    // erst der Wirt wies ihn ab (`_ortTraegtWirt`): C-K5 OHNE VORLAUF, nH 300 in der Zelle eines stehenden Dorfs, 35 von 47.
    const B = msg.bauten;
    const wand = B && B.quader.length && msg.raster.fp ? FC.ortBauWand(msg.raster.fp, B.quader) : null;
    const hochAm = (o) => {
        let y;
        return (si) => {
            if (y === undefined) y = FC.ortPlan(plan, o, Object.assign({}, ctx, { nurBoden: true })).boden;
            return y ? y[si] + B.stufe : Infinity; // ohne Boden (das Wasser nahm einen Slot) urteilt der Plan
        };
    };
    let i = 0;
    let kandidaten = 0;
    let imBau = 0;
    // WORAN EIN KANDIDAT FÄLLT (w28-stadt-grammatik, die Wand beim Namen): vor dem Plan das nasse Haus und der nasse Platz
    // (`ortImWasser`), am Plan die nasse Laterne, das nasse Fundament-Raster und der Spieler (`ortTraegt`) — bis hier nannte
    // die Wahl nur die Zahl ihrer Pläne (C-K5 OHNE VORLAUF: 9 Pläne einer Wahl ohne Grund)
    const faellt = { wasser: 0, platz: 0, laterne: 0, raster: 0, spieler: 0 };
    // DER PLAN, DER DAS WASSER LAS, STEHT AN SEINEM WUNSCH (w28-stadt-grammatik, fachwerk `liestWasser`: die Stadt der Grammatik —
    // Los, Gasse, Laterne und Trasse wichen dem Wasser um den Wunsch aus): verschoben passt er nirgends, die Ringe sind für
    // ihn keine Suche. (1) DER NASSE PLATZ RÜCKT DEN WUNSCH: seinen Platz kann der Plan nicht rücken (die Mitte seines
    // Gerippes) — liegt er am Wunsch im Wasser, nennt die Wahl den ersten Ort der Ringe mit trockenem Platz (25 Punkte je Ort,
    // kein Plan), und der Export rechnet DORT neu (`_ortMitTrasse`: die Wahl rückte). (2) Sonst urteilt sie nur am Wunsch; was
    // dort nass bleibt, wirft die Wand (die Antwort ohne Ort, wie nach erschöpften Ringen). Bis hier lief der Plan des Wunschs
    // über alle Ringe: gate:settlement C-K5, die Stadt nH 300 — 219 von 221 Kandidaten nahm das Wasser ein Haus, 9 Pläne einer
    // Wahl ohne Ort (alter Kopf: 2), der Teleport ins Erwachen stand über 4 300 Takte ohne erstes Haus.
    let ringe = W.ringe;
    if (plan.liestWasser && W.ringe > 0) {
        ringe = 0;
        if (msg.ab === 0 && msg.wand !== 0 && FC.platzImWasser(plan, origin, ctx)) {
            faellt.platz++;
            for (let ring = 1, k = 1; ring <= W.ringe; ring++) {
                const n = Math.ceil(2 * Math.PI * ring);
                for (let j = 0; j < n; j++, k++) {
                    const a = (2 * Math.PI * j) / n;
                    const o = {
                        x: origin.x + Math.cos(a) * ring * W.schrittM,
                        z: origin.z + Math.sin(a) * ring * W.schrittM,
                    };
                    if (FC.platzImWasser(plan, o, ctx)) {
                        faellt.platz++;
                        continue;
                    }
                    kandidaten++;
                    return {
                        index: k,
                        v2: FC.ortPlan(plan, o, ctx),
                        wand: true,
                        abstandM: ring * W.schrittM,
                        kandidaten,
                        imBau,
                        faellt,
                        ms: self.performance.now() - t0,
                    };
                }
            }
        }
    }
    for (let ring = 0; ring <= ringe; ring++) {
        const n = ring ? Math.ceil(2 * Math.PI * ring) : 1;
        for (let j = 0; j < n; j++, i++) {
            if (i < msg.ab) continue;
            const a = (2 * Math.PI * j) / n;
            const o = { x: origin.x + Math.cos(a) * ring * W.schrittM, z: origin.z + Math.sin(a) * ring * W.schrittM };
            const aus = (k, wand) => ({
                index: i,
                v2: k,
                wand,
                abstandM: ring * W.schrittM,
                kandidaten,
                imBau,
                faellt,
                ms: self.performance.now() - t0,
            });
            const imWasser = i !== msg.wand ? FC.ortImWasser(plan, o, ctx) : -1;
            if (imWasser >= 0) {
                faellt[imWasser >= plan.slots.length ? "platz" : "wasser"]++;
                continue;
            }
            if (i !== msg.wand && wand && FC.ortImBau(plan, o, wand, hochAm(o)) >= 0) {
                imBau++;
                continue;
            }
            const k = FC.ortPlan(plan, o, ctx);
            kandidaten++;
            // grob zuerst (`grobM`: ein Kanal ist Meter breit, die nassen Orte fallen dort), das Raster der Wand am Sieger des Wirts
            if (i === msg.wand) {
                if (ortTraegt(msg, k, false, faellt)) return aus(k, true);
            } else if (ortTraegt(msg, k, true, faellt)) return aus(k, false);
        }
    }
    return {
        index: -1,
        v2: FC.ortPlan(plan, origin, ctx),
        abstandM: null,
        kandidaten,
        imBau,
        faellt,
        ms: self.performance.now() - t0,
    };
}
// TRÄGT DER PLAN v2 `k` JEDES HAUS des Exports? Jeder Punkt des Fundament-Rasters (`grob` im Schritt ORT_WAHL.grobM, sonst
// im Raster der Wand, 0,5 m) und jede Laterne liegt mit dem Boden, den der Erdbau des Plans baut, mindestens `M` über dem
// Wasser des Gesetzes an dieser Höhe — das Urteil der Wand (`_fundamentLand`) über dem Boden des Plans —, die Gestalt des
// Gewässers (`gewaesserForm`: Damm, Kanal, See-Becken) verschiebt ihn um höchstens `bodenTolM`, und kein Haus berührt den
// Spieler. Die Bauten (`_bauFrei`) urteilt der Wirt am Sieger.
function ortTraegt(msg, k, grob, faellt = {}) {
    const plan = msg.plan;
    if (!k || !Array.isArray(k.slots) || k.slots.length !== plan.slots.length) return false;
    const E = G.erdbauNormal(k.erdbau);
    const nass = (x, z) => ortNass(msg, E, x, z);
    for (const l of k.laternen || []) if (l && nass(k.ort.x + l.x, k.ort.z + l.z)) return (faellt.laterne++, false);
    const R = msg.raster;
    const sp = msg.spieler;
    let p = 0;
    for (let si = 0; si < k.slots.length; si++) {
        const sl = k.slots[si];
        const nG = R.grobN[si];
        const nW = R.wandN[si];
        const p0 = p;
        p += nG + nW;
        if (!(R.radius[si] >= 0)) continue;
        const wx = k.ort.x + sl.x;
        const wz = k.ort.z + sl.z;
        if (sp && Math.hypot(sp.x - wx, sp.z - wz) < R.radius[si] + sp.frei) return (faellt.spieler++, false);
        const ry = sl.phi || 0;
        const c = Math.cos(ry);
        const sn = Math.sin(ry);
        const von = grob ? p0 : p0 + nG;
        const bis = grob ? p0 + nG : p0 + nG + nW;
        for (let q = von; q < bis; q++) {
            const lx = R.lx[q];
            const lz = R.lz[q];
            if (nass(wx + lx * c + lz * sn, wz - lx * sn + lz * c)) return (faellt.raster++, false);
        }
    }
    return true;
}
// DAS WASSER DES ORTS an (x, z): der Boden (gelaende-core `hoehe` samt dem Erdbau früherer Orte, darauf der Erdbau `E` des
// Plans, null: der Boden vor dem Plan) verschiebt die Gestalt des Gewässers (`gewaesserForm`) um mehr als `bodenTolM`, oder er
// liegt weniger als `M` über dem Wasser des Gesetzes. Leser: das Welt-Wasser des Plans (`ortWahl`) und `ortTraegt`.
function ortNass(msg, E, x, z, L = state) {
    const h0 = G.hoehe(L, x, z, true);
    const he = E ? G.erdbauY(E, x, z, h0) : h0;
    const h = G.gewaesserForm(he, 0, hydrosphereCarveAt(x, z, L), hydrosphereLakeAt(x, z, L));
    if (Math.abs(h - he) > msg.W.bodenTolM) return true;
    return h < landWaterLevelAt(x, z, h, L) + msg.M;
}

// DER GENESIS-ORT IM FADEN (Pflicht F, der Prüfplatz · B: der Plan ist der erste Auftrag nach der Heimat-Hydrosphäre): der
// Plan v1 des Ort-Gesetzes (fachwerk `genesisLayout`: die Saat des Orts `saat`, die Welten der Tore `welten`) auf der
// Gelände-Funktion DIESES Fadens (`ortPlan` art genesis → Plan v2 samt Erdbau; das Welt-Wasser der Wege ist das Urteil der
// Ort-Wahl, `ortNass` mit `W` und `M`), `fest` an 0/0. Trägt das Gesetz dort den Kern nicht — die Fläche des Felds liegt mehr
// als 6 m unter der Makro-Höhe (ein Kavernen-Boden), Wasser des Gesetzes steht weniger als 1,5 m unter ihr, oder der Grund
// unter dem Kern samt Saum steigt steiler als die Böschung des Erdbaus (gelaende-core `ERDBAU.boeschung`) —, rückt der Ort
// auf den ersten tragenden Punkt der Ring-Spirale (je 12 m bis 240 m, 8 Richtungen; keiner: 0/0) — eine reine Funktion von
// Saat und Gesetz (Lehre 7): kein Ort-Faden, keine Hydro-Kachel außer der Heimat. Rückgabe { plan, ms, gerueckt }.
function genesisPlan(msg) {
    fachwerkLaden();
    const FC = self.__fachwerkCore;
    const t0 = self.performance.now();
    const v1 = FC.genesisLayout(msg.saat, msg.welten);
    const r = FC.GENESIS_ORT.kern.r + FC.ORT_GESETZ.saumM;
    // DIE LAGE DER GEBURT: Saat und Gesetz dieses Fadens — ohne Erdbau (auch nicht den eigenen, der nach dem Laden im Stand des
    // Fadens liegt), ohne Edits, ohne Stau, ohne ferne Hydro-Kachel. Der Plan nach dem Neuladen ist so derselbe wie bei der
    // Geburt. Bis hier las er den Zustand des Fadens: nach dem Laden plante er auf seinem eigenen Erdbau (der Abdruck
    // genesis:…:4b9e99ac → 5a4f6978 → 3a02b730 je neuer Frage, 6 von 6 an main ff45017 und db711ae0), der Ort zog um, der Grund unter seinem Kreis
    // wechselte — gate:mp-sync (e) „Reload … boden VERSCHIEDEN“, sobald eine Rutschung im Kreis lag (1 von 5 Läufen).
    const L = Object.assign({}, state, {
        erdbau: null,
        erdbauRoh: null,
        voxelEdits: null,
        stau: null,
        hydroTiles: null,
    });
    const traegt = (x, z) => {
        const surf = voxelSurfaceY(x, z, false, L);
        if (surf === null || !Number.isFinite(surf)) return false;
        const makro = terrainColumnContext(x, z, L).surf;
        if (Number.isFinite(makro) && surf < makro - 6) return false;
        if (surf < landWaterLevelAt(x, z, surf, L) + 1.5) return false;
        let lo = Infinity;
        let hi = -Infinity;
        for (let k = 0; k <= 12; k++) {
            const a = (k / 12) * 2 * Math.PI;
            const h = G.hoehe(L, x + (k ? Math.cos(a) * r : 0), z + (k ? Math.sin(a) * r : 0), true);
            lo = Math.min(lo, h);
            hi = Math.max(hi, h);
        }
        return (hi - lo) / (2 * r) <= G.ERDBAU.boeschung;
    };
    let o = { x: 0, z: 0 };
    let gerueckt = false;
    if (!traegt(0, 0))
        for (let rr = 12; rr <= 240 && !gerueckt; rr += 12)
            for (let k = 0; k < 8 && !gerueckt; k++) {
                const x = Math.round(Math.cos((k / 8) * 2 * Math.PI) * rr);
                const z = Math.round(Math.sin((k / 8) * 2 * Math.PI) * rr);
                if (traegt(x, z)) [o, gerueckt] = [{ x, z }, true];
            }
    // DER FREMDE ORT TRÄGT KEINEN PRÜFPLATZ (w28-reise-ort: `ortGesetz(teil).siedlung.platz` 0) — die Antwort ist die Ankunft allein
    const plan = L.ort.siedlung.platz
        ? FC.ortPlan(
              v1,
              o,
              G.ortCtx(L, (x, z) => ortNass(msg, null, x, z, L))
          )
        : null;
    return Object.assign({ plan, ms: self.performance.now() - t0, gerueckt }, plan ? null : { ankunft: o });
}
// DER ANKER DES PLANETEN IM FADEN (Reise, Schnitt 1): der Ort der Welt auf ihrem Planeten — der Punkt, an dem das Ort-Gesetz
// der Heimat wahr ist (planet-core `planetAnker` am Ort-Gesetz des Gelände-Kerns, `ortGesetz()`: EINE Tafel, kein Nachbau im
// Faden). Der Planet bekommt den Samen des PLANETEN (`msg.samen`, der Wirt `_planetSamen`: die Saat der Heimat, nie die Ort-Saat
// einer Reise-Welt) und den Körper `PLANET_ERDE` (sein Jahr ist das des Ort-Gesetzes; ein zweites bricht im Kern beim Namen, R5).
// Der Kern lädt mit den Kernen jedes Fadens (`QUELLE.kerne`, vor dem Gelände) im schlanken Planet-Faden (`_planetAuftrag`: ohne den Stand der Welt). Eine reine
// Funktion des Samens (Lehre 7) — sie liest weder die Lage dieses Fadens noch eine Uhr (was sie kostet, misst die Linse, K6).
// Rückgabe { samen, version, breite, laenge (rad), kuesteKm }. Der Plan entsteht einmal je Samen im Faden (der Kern merkt
// Scheiben und Anker je Plan).
// DER KÖRPER DES AUFTRAGS (Karte 2 planet.kopplung.bahn-klima#2): ein Auftrag darf den Körper seines Planeten nennen
// (`msg.koerper`: Neigung, Tag, …) — die Felder überschreiben PLANET_ERDE, derselbe Samen trägt dieselbe Geografie. Vorher baute
// der Faden jeden Plan mit PLANET_ERDE, ein genannter Körper fiel still (die Neigung 0 antwortete wie die Erde). Jedes Feld ist eine
// Zahl des Plan-Gesetzes (`planetPlan`), `gebunden` heißt: die Drehung dauert das Jahr. Ein fremdes oder nicht-endliches Feld bricht
// laut — der Plan fiele sonst still auf seinen Zufall zurück (`zahl` im Kern).
const KOERPER_FELDER = [
    "radiusKm",
    "g",
    "wasserKm",
    "krustenAnteil",
    "freibordKm",
    "neigungRad",
    "tagStunden",
    "jahrTage",
    "drehsinn",
    "sternFluss",
    "alterMa",
    "bodenAlterMaxMa",
    "shelfKm",
    "kernAnteil",
];
function planetKoerper(k, erde) {
    if (k === undefined || k === null) return null;
    if (typeof k !== "object") throw new Error("planet: koerper ist kein Objekt (" + typeof k + ")");
    const out = Object.assign({}, erde);
    for (const f of Object.keys(k)) {
        if (f === "gebunden") {
            if (typeof k.gebunden !== "boolean") throw new Error("planet: koerper.gebunden ist kein Wahrheitswert");
            continue;
        }
        if (!KOERPER_FELDER.includes(f)) throw new Error("planet: koerper." + f + " ist kein Feld des Plan-Gesetzes");
        if (!Number.isFinite(k[f])) throw new Error("planet: koerper." + f + " ist keine endliche Zahl (" + k[f] + ")");
        out[f] = k[f];
    }
    if (k.gebunden === true) {
        const t = out.jahrTage * 24;
        if (k.tagStunden !== undefined && k.tagStunden !== t)
            throw new Error(
                "planet: koerper gebunden, aber tagStunden " + k.tagStunden + " ist nicht das Jahr (" + t + " h)"
            );
        out.tagStunden = t;
    }
    return KOERPER_FELDER.every((f) => out[f] === erde[f]) ? null : out;
}
const planetPlaene = new Map();
function planetPlanVon(samen, koerper) {
    const P = self.__planetCore;
    const k = planetKoerper(koerper, P.PLANET_ERDE);
    const key = k ? samen + "|" + JSON.stringify(k) : samen;
    let plan = planetPlaene.get(key);
    if (!plan) {
        plan = P.planetPlan(samen, k || P.PLANET_ERDE); // der Körper der Erde trägt das Jahr des Ort-Gesetzes (R5 bricht sonst beim Namen)
        planetPlaene.set(key, plan);
    }
    return plan;
}
function planetBucht(msg) {
    const plan = planetPlanVon(msg.samen, msg.koerper);
    const P = self.__planetCore;
    // der ORT der Welt (rad): eine Reise-Welt misst ihre eigene nächste Küste, die Heimat den Anker (C70: der Faktor gilt am Ort)
    const A = Number.isFinite(msg.breite) && Number.isFinite(msg.laenge) ? msg : P.planetAnker(plan, 0, G.ortGesetz());
    const hoeheAt = G.gezeitPlanetHoehe(P, P.planetScheibe(plan, 0), A.breite, A.laenge, plan.koerper.radiusKm * 1e3);
    const K = G.gezeitKuesten(hoeheAt, 0);
    return { samen: msg.samen, faktor: K.faktor, kuesten: K.kuesten };
}
function planetAnker(msg) {
    const plan = planetPlanVon(msg.samen, msg.koerper); // der Leib der Welt (`_planetAuftrag`): die Heimat steht auf IHREM Planeten
    const P = self.__planetCore;
    const A = P.planetAnker(plan, 0, G.ortGesetz());
    // der Körper reist mit: die Sonnenbahn der Welt liest Schiefe und Drehsinn des Planeten, der Mond seinen Radius (die
    // Parallaxe, `_sonnenBahn`)
    const K = plan.koerper;
    return {
        samen: msg.samen,
        version: P.VERSION,
        breite: A.breite,
        laenge: A.laenge,
        kuesteKm: A.kuesteKm,
        neigungRad: K.neigungRad,
        drehsinn: K.drehsinn,
        radiusKm: K.radiusKm,
    };
}
// DER ORT AUF DEM PLANETEN IM FADEN (Reise, Schnitt 3): EIN Auftrag für Ort UND Zeit — die Scheibe zur Zeit `zeitMa` (die Zeit ist
// der dritte Parameter derselben Funktion, kein eigener Pfad), `planetOrt` an der Lage (Grad) → NUR das Δ zum Anker (die
// skalaren Felder, die das Ort-Gesetz liest: gelaende-core `ortGesetz`), dazu das Urteil Land oder Meer an der Lage (die Höhe
// des Planeten, Band 16 km) und die Küste. Eine reine Funktion von Samen, Lage und Zeit — sie liest weder den Stand des Fadens
// noch eine Uhr. Rückgabe { samen, version, breite, laenge, zeitMa, land, hoeheM, kuesteKm, stauchung, delta }.
function planetOrtAuftrag(msg) {
    const plan = planetPlanVon(msg.samen, msg.koerper);
    const P = self.__planetCore;
    const RAD = Math.PI / 180;
    // DIE RODUNG (karte2.leben.oeko.stoffe#5, planet-core `planetRodung`): die Frage trägt Rodungen [{ breite, laenge (Grad), radiusKm }] —
    // dieselbe Scheibe, deren Rückführung über dem gerodeten Wald fällt; ohne sie die Scheibe selbst (der Gegenlauf)
    const S0 = P.planetScheibe(plan, msg.zeitMa);
    const S =
        Array.isArray(msg.rodung) && msg.rodung.length
            ? P.planetRodung(
                  S0,
                  msg.rodung.map((r) => ({ breite: r.breite * RAD, laenge: r.laenge * RAD, radiusKm: r.radiusKm }))
              )
            : S0;
    // das Δ misst gegen den Anker der HEIMAT auf demselben Planeten (Samen und Leib der Welt, `_planetAuftrag`) — Heimat und Ort
    // stehen unter derselben Schwere
    const o = P.planetOrt(S, msg.breite * RAD, msg.laenge * RAD, G.ortGesetz(), undefined, plan);
    const p = {};
    P.planetPunkt(S, msg.breite * RAD, msg.laenge * RAD, 16, p);
    const d = o.delta;
    // die Küste der Zeit (planet-core `planetKuesteDerZeit`): Land und Küste am Meer der Zeit (Eis der Bahn + Treibhaus), nie am Meer der Scheibe
    const k = P.planetKuesteDerZeit(p.hoeheM, p.kont, o.meer.versatzErdM);
    const lagerstaette = P.planetLagerstaette(plan, msg.breite * RAD, msg.laenge * RAD, msg.zeitMa);
    return {
        samen: msg.samen,
        version: P.VERSION,
        breite: msg.breite,
        laenge: msg.laenge,
        zeitMa: msg.zeitMa,
        land: k.land,
        hoeheM: p.hoeheM,
        kuesteKm: k.kuesteKm,
        // DIE SCHWERE DES PLANETEN (Karte 2 leben.evolution.fremde-physik#1): die Schwere des Körpers, unter dem dieser Planet gerechnet
        // ist (`plan.koerper.g`, im Zeichen des Welt-Gesetzes: m/s² nach unten) — die Reise-Welt liest ihre Schwere HIER (netz-portal
        // `_reiseBetreten`), so steht ihr Leib unter demselben g wie das Relief ihres Planeten (Gipfel ∝ 1/g, Weisskopf 1975)
        schwere: -plan.koerper.g,
        // DER WALD UND SEIN REGEN (karte2.leben.oeko.stoffe#5): der Niederschlag des Orts (Erd-mm im Jahr), sein Wald (0 … 1, roh — das Δ
        // unter `delta.wuchs` ist das Verhältnis zum Anker) und wohin der Wind weht (Spiel-x Ost, z Süd) — die Station misst daran das Lee einer Rodung
        // DIE LUFT DER ZEIT (karte2.leben.oeko.stoffe#6, planet-core `sauerstoffGeschichte`): O₂ in PAL zur Zeit der Frage, der Sprung
        // des Plans (Ma) und die Lagen der Bändereisen davor
        atmo: Object.assign({}, o.atmo),
        regen: { mm: o.regenMm, wald: o.wuchs.wald, windX: o.wetter.windX, windZ: o.wetter.windZ },
        // die Stauchung s_v des Orts (planetOrt: Spiel-m = s_v · Erd-m, aus dem Ort-Gesetz gelesen): der Leser rechnet das Meer in
        // Erd-Metern mit der Zahl des Kerns, nie mit einer eigenen (Karte 2 planet.zeit.klimageschichte#2: −21 ka gegen −120 m)
        stauchung: o.stauchung,
        // DAS FELD DES ORTS (Karte 2 planet.geologie.inneres#1, planet-core `planetMagnetfeld`: der Dipol des Kerns, schief zur
        // Drehachse) — Nord/Ost/Unten in nT, Inklination, Deklination, der geomagnetische Pol und das Polarlicht-Oval
        feld: P.planetMagnetfeld(plan, msg.breite * RAD, msg.laenge * RAD),
        // DIE ZONE DES ORTS (Karte 2 planet.geologie.gebirge#1): Kollision (das aktive Orogen) oder Kraton (alte Kruste ohne Orogen) —
        // der Leser der Station misst daran das Einfallen der Wände (gelaende-core `felsEinfall`); dieselbe Probe wie `hoeheM`
        orogenAktiv: p.orogenAktiv,
        orogenAlterMa: p.orogenAlterMa,
        orogenStaerke: p.orogenStaerke,
        krusteAlterMa: o.krusteAlterMa,
        // DIE LAGERSTÄTTE des Orts (karte2 planet.geologie.lagerstaette#1, planet-core `planetLagerstaette`): die Genese aus der
        // Geschichte seiner Kruste — Leser: die Reise (stamm/feld-leben.js, der Nerv `lagerstaetteHaelt`)
        lagerstaette,
        // DER GROSS-TERM (gelaende-core `grossTerm`): das Feld der Planeten-Höhe um den Ort, nur auf Wunsch der Geburt (`gross: true`,
        // die Reise) — 4 225 Punkte, kein Frager einer Station zahlt es
        ...(msg.gross === true ? { gross: P.planetGrossFeld(S, msg.breite * RAD, msg.laenge * RAD, o.stauchung) } : {}),
        // DER VULKAN DES ORTS (A145, planet-core `planetVulkanDesOrts`): der Eintrag von `planetVulkane` am Ort mit seiner Mitte in m —
        // nur auf Wunsch des Rufers der Gelände-Form (stamm/feld-dsl.js `_gelaendeFormRufen`)
        ...(msg.vulkan === true ? { vulkan: P.planetVulkanDesOrts(S, msg.breite * RAD, msg.laenge * RAD) } : {}),
        delta: {
            klima: {
                sommer: d.klima.sommer,
                winter: d.klima.winter,
                tagAmp: d.klima.tagAmp,
                sommerPhase: d.klima.sommerPhase,
                spendeVerh: d.klima.spendeVerh,
            },
            meer: { waterLevelM: d.meer.waterLevelM },
            wetter: {
                regenQuote: d.wetter.regenQuote,
                sturmQuote: d.wetter.sturmQuote,
                nebelQuote: d.wetter.nebelQuote,
            },
            wuchs: { decke: d.wuchs.decke, wald: d.wuchs.wald },
            eis: { zeit: d.eis.zeit },
            // der Fels der Lagerstätte (C26, planet-core LAGER_SETTING `fels` — die EINE Zeile, die auch der Orts-Griff liest): die
            // Genese wird der Stein des Orts — die Heimat trägt keinen (def 0), das Δ ist der Wert selbst; Leser gelaende-core
            // `felsGeologie` → `felsLagerStoff`; ebenso das Gestein der Wand (C14, gelaende-core `ortGestein` → `felsGeoGestein`)
            wildnis: G.ortWildnis(d.wildnis, lagerstaette, p, o.krusteAlterMa),
            // die Krater trägt das Δ nicht: sie sind eine Funktion des Teils (planet-core `kraterDesOrts`, B17)
        },
        // DER KOHLENSTOFF DER PFLANZEN am Ort (karte2.leben.oeko.stoffe#3, planet-core `pflanzenKohlenstoff`): t C je Hektar, die
        // Produktion (g Trockenmasse je m² und Jahr) und ihre Verweilzeit — der Satz der Reise nennt ihn
        kohlenstoff: Object.assign({}, o.kohlenstoff),
        // DIE CO₂-SÄGE der Halbkugel des Orts (karte2.leben.oeko.stoffe#4, planet-core `co2Saege`): ppm von Spitze zu Spitze im Jahr —
        // der Satz der Reise nennt sie
        co2: Object.assign({}, o.co2),
        // das Biom des Orts (planet-core `planetBiom`: Köppen mit Namen, Hauptklasse, Whittaker) — die Station liest daran Tropenwald (Af) und Steppe (BS)
        biom: Object.assign({ koeppenName: P.KOEPPEN[o.biom.koeppen] }, o.biom),
        // DAS PLANKTON DES MEERS AM ORT (karte2.leben.wasser.netz#2, rhythmen#2): das EINE Gesetz (gelaende-core `planktonJahr`,
        // `streuSchicht`) über der Säule des Orts (die Tiefe des Planeten-Punkts), der Breite, der Schiefe und der Schwere des Körpers und dem
        // kalten Auftrieb des Rand-Stroms (planet-core `auftrieb`, × 1 m/d über 30 m Schicht: Huyer 1983, 1–10 m/d) — der Monat der
        // Blüte nach dem lokalen Frühjahr und die Tiefe der Streuschicht am Mittag und um Mitternacht der Tag-und-Nacht-Gleiche
        // (phase 0). An Land null. Leser: der Satz der Reise auf das Meer (stamm `chat.befehl.reise.meer`).
        plankton: k.land
            ? null
            : planktonAmOrt(msg.breite * RAD, plan.koerper, o.meer.versatzErdM - p.hoeheM, o.auftrieb),
    };
}
// DIE LAGERSTÄTTEN DER ZEIT (karte2 planet.geologie.lagerstaette#1): an 48 Orten gleicher Fläche die Genese aus der Geschichte der
// Kruste (planet-core `planetLagerstaette`), die Probe der Profi-Tafel (`lagerstaettePasst`), das Urteil der Jury aus der Form
// (`lagerstaetteJury`) und der Nerv (`lagerstaetteHaelt`) — Leser: die Reise (stamm/feld-leben.js, die Zeile der Sprosse).
function planetLagerstaetteAuftrag(msg) {
    const plan = planetPlanVon(msg.samen, msg.koerper);
    const P = self.__planetCore;
    const RAD = Math.PI / 180;
    const n = 48;
    let mit = 0,
        passt = 0,
        jury = 0,
        halte = 0;
    const genesen = { magmatisch: 0, metamorph: 0, sedimentaer: 0 },
        brueche = [];
    for (let i = 0; i < n; i++) {
        const b = Math.asin(1 - (2 * (i + 0.5)) / n),
            l = (((i * 137.508) % 360) - 180) * RAD;
        const L = P.planetLagerstaette(plan, b, l, msg.zeitMa);
        halte += L.halte;
        const nerv = P.lagerstaetteHaelt(L);
        if (nerv) brueche.push(nerv);
        if (L.genese === "keine") continue;
        mit++;
        genesen[L.genese]++;
        if (P.lagerstaettePasst(plan, b, l, msg.zeitMa, L)) passt++;
        if (P.lagerstaetteJury(L) === L.genese) jury++;
    }
    return {
        n,
        mit,
        halte,
        genesen,
        brueche,
        passtPct: mit ? (100 * passt) / mit : 0,
        juryPct: mit ? (100 * jury) / mit : 0,
    };
}
// DIE DRIFT DER JAHRE IM FADEN (Karte 2 planet.zeit.klimageschichte#1, planet-core `treibhausDrift`): derselbe Ort heute und nach
// `jahre` Jahren an 48 Orten gleicher Fläche (planetOrt → die Tafel des Gelände-Kerns `ortGesetz`: Sommer, Winter, Schneegrenze) und
// an 20 Küsten-Orten (0,5–30 km zur Küste, gesucht am Relief-Punkt, nach den Jahren auf demselben Boden) — die Erwärmung im Mittel, der Weg der Schneegrenze in Erd-Metern
// (Spiel-m ÷ Stauchung) und der Rückzug der Küste gegen Δh ÷ Neigung (beide in Erd-Metern). Leser: die Reise in die Jahre (stamm/feld-leben.js).
function planetDriftAuftrag(msg) {
    const plan = planetPlanVon(msg.samen, msg.koerper);
    const P = self.__planetCore;
    const RAD = Math.PI / 180;
    const og = G.ortGesetz();
    const Z = [0, msg.jahre / 1e6];
    const S = Z.map((z) => P.planetScheibe(plan, z));
    const ort = (i, b, l, Sx, z) => {
        const o = P.planetOrt(Sx || S[i], b * RAD, l * RAD, og, undefined, plan);
        const p = {};
        P.planetPunkt(Sx || S[i], b * RAD, l * RAD, 16, p);
        const k = P.planetKuesteDerZeit(p.hoeheM, p.kont, o.meer.versatzErdM);
        const T = G.ortGesetz({
            samen: msg.samen,
            version: P.VERSION,
            breite: b,
            laenge: l,
            zeitMa: z === undefined ? Z[i] : z,
            delta: o.delta,
        });
        return { o, p, k, T };
    };
    const n = 48;
    const lagen = [];
    for (let i = 0; i < n; i++)
        lagen.push([(Math.asin(1 - (2 * (i + 0.5)) / n) * 180) / Math.PI, ((i * 137.508) % 360) - 180]);
    const heute = lagen.map(([b, l]) => ort(0, b, l));
    // die Drift nach `jahre`: Wärme im Mittel aller 48 Orte, über Land (Land heute und dann) die lokale Sommer-Erwärmung und der
    // Weg der Schneegrenze in Erd-Metern (`schneeBandM` ÷ Stauchung)
    const drift = (jahre) => {
        const z = jahre / 1e6;
        const Sx = P.planetScheibe(plan, z);
        let dT = 0;
        let dS = 0;
        let dL = 0;
        let nS = 0;
        lagen.forEach(([b, l], i) => {
            const [a, c] = [heute[i], ort(1, b, l, Sx, z)];
            dT +=
                (c.T.klimaHeute.sommer + c.T.klimaHeute.winter - a.T.klimaHeute.sommer - a.T.klimaHeute.winter) / 2 / n;
            if (!(a.k.land && c.k.land)) return;
            dS += (c.T.schneeBandM - a.T.schneeBandM) / a.o.stauchung;
            dL += c.T.klimaHeute.sommer - a.T.klimaHeute.sommer;
            nS++;
        });
        return { jahre, dT, dS: nS ? dS / nS : NaN, dL: nS ? dL / nS : NaN, nS };
    };
    // DIE SCHNEEGRENZE BEI +2 °C AM ORT (Karte 2 planet.zeit.klimageschichte#1): die Bedingung „+2 °C“ gilt am gemessenen Land —
    // das Jahr der Drift wird gesucht, in dem der Sommer über Land im Mittel um 2 K wärmer ist (Sekante auf der Treibhaus-Rampe,
    // ≤ 6 Schritte, bis |ΔT − 2| < 0,02 K); dort steht der Hub der Schneegrenze und sein Hub je Grad. Band der
    // Profis: Nullgrad- und Schneegrenze steigen mit dem Gradienten der Luft, 1 K ÷ 6,5 K/km ≈ 154 m/K (MeteoSchweiz CH2025:
    // Nullgradgrenze ≈ +200 m bei 1,5 K, ≈ +700 m bei 3 K global ≈ 4,5 K Sommer in den Alpen)
    const D = [drift(msg.jahre)];
    let [j0, j1] = [0, msg.jahre];
    let [t0, t1] = [0, D[0].dL];
    for (let s = 0; s < 6 && Math.abs(D[D.length - 1].dL - 2) >= 0.02 && t1 !== t0; s++) {
        const j = Math.max(1, j1 + ((2 - t1) * (j1 - j0)) / (t1 - t0));
        D.push(drift(j));
        [j0, t0, j1, t1] = [j1, t1, j, D[D.length - 1].dL];
    }
    // die Rampe trägt Schwellen (das Eis eines Orts schmilzt, sein Sommer springt um 1–3 K): es gilt das Jahr, dessen Land-Sommer
    // am nächsten bei +2 K liegt
    const Z2 = D.reduce((u, v) => (Math.abs(v.dL - 2) < Math.abs(u.dL - 2) ? v : u));
    const R = [];
    for (let k0 = 0; R.length < 20 && k0 < 800; k0++) {
        const b = (Math.asin(((k0 * 0.6180339887) % 1) * 2 - 1) * 180) / Math.PI;
        const l = ((k0 * 137.508) % 360) - 180;
        const p = {};
        P.planetPunkt(S[0], b * RAD, l * RAD, 16, p);
        if (!(Math.abs(p.kont) < 30 && Math.abs(p.kont) > 0.5)) continue;
        // derselbe Boden nach den Jahren (planet-core `planetOrtDerZeit`): die Küste fährt mit ihrer Platte (≈ 3 m in 100 a) — gemessen
        // wird ihr Weg auf dem Boden, nie die Drift der Platte unter einer festen Lage
        const q = P.planetOrtDerZeit(plan, b * RAD, l * RAD, 0, Z[1]);
        if (!q.existiert) continue;
        const [a, c] = [ort(0, b, l), ort(1, q.breite / RAD, q.laenge / RAD)];
        const ist = Math.abs(c.k.kuesteKm - a.k.kuesteKm) * 1000;
        const dh = Math.abs(c.o.meer.versatzErdM - a.o.meer.versatzErdM);
        const neig = Math.abs(a.p.hoeheM) / Math.max(1, Math.abs(a.k.kuesteKm) * 1000);
        if (dh > 0 && neig > 0) R.push(ist / (dh / neig));
    }
    return {
        jahre: msg.jahre,
        dTGrad: D[0].dT,
        schneegrenzeDeltaErdM: D[0].dS,
        landPunkte: D[0].nS,
        jahreBei2K: Z2.jahre,
        dTLokalGrad: Z2.dL,
        schneeHubBei2KErdM: Z2.dS,
        schneeHubJeKErdM: Z2.dS / Z2.dL,
        kuesteJeSoll: R.length ? R.reduce((u, v) => u + v, 0) / R.length : NaN,
        kuestenPunkte: R.length,
        meerDeltaErdM: P.planetKlimaGlobal(plan, Z[1]).meerTreibhausM,
    };
}
function planktonAmOrt(breite, koerper, tiefeM, auftrieb) {
    const neigung = koerper.neigungRad;
    const g = koerper.g;
    const zufuhr = (auftrieb || 0) / 30;
    const t = Math.max(1, tiefeM);
    const J = G.planktonJahr(breite, neigung, t, zufuhr, g);
    let iMax = 0;
    for (let i = 1; i < J.chl.length; i++) if (J.chl[i] > J.chl[iMax]) iMax = i;
    const tag = G.streuSchicht(breite, neigung, 0, 0.5, t, zufuhr, g);
    const nacht = G.streuSchicht(breite, neigung, 0, 0, t, zufuhr, g);
    // DER FISCH FOLGT DER PRIMÄRPRODUKTION (karte2.leben.wasser.netz#3): das Netz des Orts aus der Produktion derselben Säule
    // (tetrapoda `fischNetz`, Ryther 1969) — Stufen, Transfer, Schwarm und Räuber; der Satz der Reise nennt sie
    const T = kernAm(self, "__tetrapodaCore", QUELLE.spaet.tetrapoda, spaetLaden);
    const N = T.fischNetz(J.pp, T.FISCH_GESETZ);
    // DAS GRÖSSENSPEKTRUM DER SÄULE (karte2.leben.wasser.netz#4): vom Phytoplankton der Mischschicht bis zum Wal (tetrapoda
    // `fischSpektrum`) — [Masse g, Biomasse g/m²] je Stufe; der Satz der Reise nennt seine Klassen
    const S = T.fischSpektrum(J.pp, J.phytoC, T.FISCH_GESETZ);
    const sig = (v) => Number(v.toPrecision(4));
    return {
        bluetheMonat: Math.round(((iMax + 0.5) / J.chl.length) * 12 * 100) / 100,
        chlMax: Math.round(J.chl[iMax] * 1000) / 1000,
        chlMittel: Math.round(J.mittel * 1000) / 1000,
        dslMittagM: Math.round(tag.tiefeM),
        dslNachtM: Math.round(nacht.tiefeM),
        tiefeM: Math.round(t),
        zufuhr: Math.round(zufuhr * 1e4) / 1e4,
        ppGC: Math.round(J.pp * 10) / 10,
        fisch: {
            stufen: Math.round(N.stufen * 100) / 100,
            transfer: Math.round(N.transfer * 1000) / 1000,
            schwarmG: Number(N.schwarmG.toPrecision(4)),
            raeuberG: Number(N.raeuberG.toPrecision(4)),
        },
        spektrum: S && {
            klassen: S.klassen.map(([m, bm]) => [sig(m), sig(bm)]),
            ppmr: sig(S.ppmr),
            zelleUm: Math.round(S.zelleUm * 10) / 10,
        },
    };
}

// DIE SCHLANGE DES WALDS IM FADEN (B-Wald): die Schlange des Main schickt jede bestellte Zelle sofort (`_waldFadenSchicken`,
// alle Aufträge im Flug); hier wartet jeder Auftrag, und der Faden rechnet je Takt EINEN — den mit dem kleinsten `rang` (der
// Abstand² seiner nächsten Zelle zum Spieler beim Senden; ohne Rang 0, eine Frage) — und kehrt danach in seine Nachrichten
// zurück: jede neue Nachricht des Zustands und jeder neue Auftrag kommen vor dem nächsten an. In der Reihe der Ankunft (alle
// im Flug, ohne diese Schlange) warteten GTX kalt die nahen Zellen (8–54 m) 3,8 s hinter 712 fernen (p3/n1910/bwald, B0).
const waldAuftraege = [];
let waldBasis = 0; // die letzte Basis des Rangs, die der Main reichte (`wald-rang`, A16b)
const waldTakt = new self.MessageChannel();
let waldWach = false;
function waldWecken() {
    if (waldWach || !waldAuftraege.length) return;
    waldWach = true;
    waldTakt.port2.postMessage(0);
}
// DIE REIHE ZUERST (w28-wald-rang): die Reihe des Fadens (`reihe`) reicht je Takt EINE Nachricht — der Takt des Walds kam nach
// jeder dran und fand in seiner Schlange genau den einen Auftrag, den sie eben gereicht hatte: er rechnete in der Reihe der
// Ankunft, die Wahl nach `rang` hatte nie eine Wahl. Solange die Reihe Nachrichten trägt, wartet der Wald einen Takt (jede
// Nachricht des Zustands und jeder Auftrag, die schon reisten, stehen dann vor ihm). GTX 1050 kalt, main 63655917, 29 von 29
// Aufträgen in Sende-Reihe: der Faden rechnete erst acht Aufträge in 210–424 m (5 + 3, bestellt 6,6–6,9 s), die 16 Zellen
// unter dem Spieler (bestellt 7,1–7,5 s, Rang 8–19 m) kamen als 13.–17. bei 12,6–13,6 s — sein Wald-Stück pflanzte zuletzt.
waldTakt.port1.onmessage = () => {
    waldWach = false;
    if (reihe.length && !reiheHaelt) return void waldWecken();
    let i = 0;
    for (let k = 1; k < waldAuftraege.length; k++)
        if ((waldAuftraege[k].rang || 0) < (waldAuftraege[i].rang || 0)) i = k;
    const msg = waldAuftraege.splice(i, 1)[0];
    try {
        if (msg.type === "wuchs") wuchsRechnen(msg);
        else waldDarts(msg);
    } catch (err) {
        self.postMessage({
            type: "error",
            op: msg.type,
            requestId: msg.requestId || null,
            message: String(err && err.message ? err.message : err),
            stapel: err && err.stack ? String(err.stack) : null,
        });
    }
    waldWecken();
};

// DER BESTAND DES WALDS (K60-3, w4-b-pflanzen): je Wald-Zelle ihre STEHENDEN Darts — die geborenen (phyto-core
// `planForestCell` mit den Lesern DIESES Fadens), die das Urteil der Kronen-Schüchternheit trägt (phyto-core `forestStehende`,
// die geborenen Darts der Zellen ±2) — derselbe Bestand wie `_forestCellDarts` im Main, Wort für Wort (gate:worker-dichte
// Teil W), am Zustand, wenn er rechnet: mindestens dem, der vor dem Auftrag reiste (Hydro-Kacheln, Erdbau, Edits; einen
// Erdbau seit dem Auftrag verwirft der Main). DIE GEBORENEN DARTS merkt der Faden je Stand des Main-Gedächtnisses (`stand`:
// Same, Buch, Hydrosphäre, Fall, Erdbau — `_waldStandSchluessel`): die Nachbar-Zellen eines Auftrags sind die Zellen des
// nächsten. Gepackt per Transfer: je Dart WALD_FELDER Zahlen, die Art als Index in `arten`; der Main legt sie ins
// Dart-Gedächtnis seines Stands (`_waldDartsAn`) und urteilt keinen Dart mehr (bis w4-b-pflanzen reisten alle geborenen,
// headless kalt bis zum Bild 58 562, von denen der Haupt-Faden jeden selbst urteilte).
// Ein Erdbau mit Kasten fällt nur die Zellen seines Kastens (`waldFaellt`), voll fallen die ältesten (`geborenRaum`); bis
// w14-strom-tempo legte jeder Erdbau (ein neuer Stand) und jedes volle Gedächtnis den Bestand ganz neu an.
// DAS GEDÄCHTNIS HÄLT DIE ZAHLEN, NICHT DIE OBJEKTE (stadt-am-schirm, Gebot 7): je Zelle ihre geborenen Darts gepackt,
// WALD_GEBOREN Zahlen je Dart [x, z, Art, s, T, prio, keep, totRoll, rotY, seed, surfaceY, schluss, gelichtet] in EINEM
// Float64Array, die Art als Index in `arten`; ein Auftrag entpackt die Zellen, die er liest, EINMAL (`imAuftrag`: dasselbe Feld
// je Zelle, an ihm hängen die Kassen des Urteils im Kern), sie fallen mit ihm. Bis hier hielt es die Dart-Objekte, an ihnen die
// Fächer und Fenster des Urteils (phyto-core `_zellFaecher` · `_fensterMemo` · `_dachMemo` · `_vorherMemo`) — headless 29,2 kB je
// Zelle, und die Fenster überlebender Zellen hielten die gefallenen Nachbarn fest: an der Schranke wuchs der Heap weiter
// (120² Zellen, dann 600 m Gang: 440 → 611 MB bei 15 432 → 13 377 Zellen); gepackt 3,2 kB je Zelle.
// DAS URTEIL HÄLT, WAS DER HAUPT-FADEN LIEST: je gefragte Zelle ihre stehenden Darts (`forestStehende`, rein in den Geborenen
// ihrer Zellen ±FOREST_URTEIL_REICH) als die Zeile der Antwort, WALD_GEBOREN Zahlen je Dart, die Art als Index in `arten` —
// ein Auftrag nach einem verworfenen (ein Erdbau seit dem Auftrag, `_waldDartsAn`) kopiert sie, statt Fenster und Fächer neu
// zu rechnen; ein Erdbau fällt sie im Kasten ±FOREST_URTEIL_REICH (`waldFaellt`).
const WALD_GEBOREN = 13;
let waldGeboren = { stand: null, karte: new Map(), urteil: new Map(), arten: [], artIdx: new Map() };
function waldPacken(W, a) {
    const p = new Float64Array(a.length * WALD_GEBOREN);
    for (let i = 0, j = 0; i < a.length; i++, j += WALD_GEBOREN) {
        const d = a[i];
        let ai = W.artIdx.get(d.sp);
        if (ai === undefined) W.artIdx.set(d.sp, (ai = W.arten.push(d.sp) - 1));
        [p[j], p[j + 1], p[j + 2], p[j + 3], p[j + 4], p[j + 5]] = [d.x, d.z, ai, d.s, d.T, d.prio];
        [p[j + 6], p[j + 7], p[j + 8], p[j + 9], p[j + 10], p[j + 11]] = [
            d.keep,
            d.totRoll,
            d.rotY,
            d.seed,
            d.surfaceY,
            d.schluss,
        ];
        p[j + 12] = d.gelichtet ? 1 : 0;
    }
    return p;
}
// die Darts einer Zelle, wie `planForestCell` sie gebiert (dieselben Felder in derselben Reihe, `gelichtet` nur am genommenen)
function waldEntpacken(W, p) {
    const a = new Array(p.length / WALD_GEBOREN);
    for (let i = 0, j = 0; j < p.length; i++, j += WALD_GEBOREN) {
        const d = {
            x: p[j],
            z: p[j + 1],
            sp: W.arten[p[j + 2]],
            s: p[j + 3],
            T: p[j + 4],
            prio: p[j + 5],
            keep: p[j + 6],
        };
        [d.totRoll, d.rotY, d.seed, d.surfaceY, d.schluss] = [p[j + 7], p[j + 8], p[j + 9], p[j + 10], p[j + 11]];
        if (p[j + 12]) d.gelichtet = true;
        a[i] = d;
    }
    return a;
}
// Der Kasten [ga, gb, ha, hb] der Wald-Zellen, deren geborene Darts ein Erdbau fällt (`_forestDartsFallen` des Mains): der
// Wald-Faden verliert sie (je "cx,cz"); die Kamm-Krone (je cx · 2^20 + cz) die Zellen, deren Stand sie lesen — den Kasten
// ±FOREST_URTEIL_REICH (das Fenster des Urteils).
function waldFaellt(kaesten) {
    const R = self.__phytoCore.FOREST_URTEIL_REICH;
    for (const [ga, gb, ha, hb] of kaesten) {
        for (let gx = ga; gx <= gb; gx++) for (let gz = ha; gz <= hb; gz++) waldGeboren.karte.delete(gx + "," + gz);
        for (let gx = ga - R; gx <= gb + R; gx++)
            for (let gz = ha - R; gz <= hb + R; gz++) {
                waldGeboren.urteil.delete(gx + "," + gz);
                kammStand.neu.delete(gx * 1048576 + gz);
                kammStand.alt.delete(gx * 1048576 + gz);
            }
    }
}
// DIE SCHRANKE DER GEBORENEN (Mirror `AnazhRealm._waldGeborenRaum`): über `cap` fallen die ältesten bis auf drei Viertel.
function geborenRaum(karte, cap) {
    if (karte.size <= cap) return 0;
    const weg = karte.size - ((cap * 3) >> 2);
    let n = 0;
    for (const k of karte.keys()) {
        if (n >= weg) break;
        karte.delete(k);
        n++;
    }
    return n;
}
function waldDarts(msg) {
    const z = msg.zellen;
    const n = (z.length / 2) | 0;
    const ctx = waldCtx(msg);
    if (msg.stand == null || waldGeboren.stand !== msg.stand)
        waldGeboren = {
            stand: msg.stand == null ? null : msg.stand,
            karte: new Map(),
            urteil: new Map(),
            arten: [],
            artIdx: new Map(),
        };
    geborenRaum(waldGeboren.karte, fernK().geboren);
    geborenRaum(waldGeboren.urteil, fernK().geboren);
    const W = waldGeboren;
    const imAuftrag = new Map();
    const geboren = (cx, cz) => {
        const k = cx + "," + cz;
        let a = imAuftrag.get(k);
        if (a) return a;
        const p = W.karte.get(k);
        if (p) a = waldEntpacken(W, p);
        else W.karte.set(k, waldPacken(W, (a = self.__phytoCore.planForestCell(cx, cz, msg.seedInt, ctx))));
        imAuftrag.set(k, a);
        return a;
    };
    const pack = ctx.F.pack;
    const arten = [];
    const lokal = []; // Index in W.arten → Index in `arten` dieser Antwort (in der Reihe des ersten Auftritts)
    const anzahl = new Int32Array(n);
    const zeilen = new Array(n);
    let summe = 0;
    for (let k = 0; k < n; k++) {
        const kk = z[k * 2] + "," + z[k * 2 + 1];
        let u = W.urteil.get(kk);
        if (!u) {
            const out = self.__phytoCore.forestStehende(z[k * 2], z[k * 2 + 1], geboren, pack);
            u = new Float64Array(out.length * WALD_GEBOREN);
            for (let i = 0, j = 0; i < out.length; i++, j += WALD_GEBOREN) {
                const d = out[i];
                let ai = W.artIdx.get(d.sp);
                if (ai === undefined) W.artIdx.set(d.sp, (ai = W.arten.push(d.sp) - 1));
                [u[j], u[j + 1], u[j + 2], u[j + 3], u[j + 4], u[j + 5]] = [d.x, d.z, ai, d.s, d.T, d.prio];
                [u[j + 6], u[j + 7], u[j + 8], u[j + 9]] = [d.keep, d.totRoll, d.rotY, d.seed];
                [u[j + 10], u[j + 11]] = [d.surfaceY == null ? NaN : d.surfaceY, d.schluss];
                u[j + 12] = d.alter == null ? 1 : d.alter;
            }
            W.urteil.set(kk, u);
        }
        zeilen[k] = u;
        anzahl[k] = u.length / WALD_GEBOREN;
        summe += u.length;
    }
    const werte = new Float64Array(summe);
    for (let k = 0, o = 0; k < n; k++) {
        const u = zeilen[k];
        werte.set(u, o);
        for (let j = o + 2; j < o + u.length; j += WALD_GEBOREN) {
            const gi = werte[j];
            let ai = lokal[gi];
            if (ai === undefined) ai = lokal[gi] = arten.push(W.arten[gi]) - 1;
            werte[j] = ai;
        }
        o += u.length;
    }
    self.postMessage(
        {
            type: "wald-darts-result",
            requestId: msg.requestId,
            anzahl: anzahl.buffer,
            werte: werte.buffer,
            arten,
            // der Rang, mit dem der Faden ihn wählte, und die Basis, die er dabei kannte (`wald-rang`) — der Zeuge des Main
            // (`waldReiheHaelt`) vergleicht ihn mit dem Rang des Jetzt
            rang: msg.rang,
            basis: waldBasis,
        },
        [anzahl.buffer, werte.buffer]
    );
}

// DER WUCHS IM FADEN (w4-b-pflanzen, Lehre 14 + 24): das Skelett eines gewachsenen Bauplans — phyto-core `growSkeleton` mit dem
// Phänotyp `P` des Wirts (`_wuchsPlan`) am Strom seines Genoms (`genomStrom` aus dem Zustand `h`, `_rollGenome(...).zustand`),
// gepackt per Transfer (`wuchsPacken`); der Wirt legt es in seinen Vorrat (`_wuchsBestellen`) und baut daraus den Bauplan
// (`_wuchsSkelett`). Bis w4-b-pflanzen wuchs jeder Busch des Strauch-Teppichs im Haupt-Faden.
function wuchsRechnen(msg) {
    const pc = self.__phytoCore;
    const f = pc.wuchsPacken(pc.growSkeleton(msg.P, pc.genomStrom(msg.h)));
    self.postMessage({ type: "wuchs-result", requestId: msg.requestId, zahlen: f.buffer }, [f.buffer]);
}

// =============================================================================
// DIE LESER DES WALDS (K60-3) — Mirror der Welt-Leser, die `_forestCellDarts` dem Wald-Plan reicht (Oberfläche · Wasser ·
// Steilheit · Feuchte · fbm · Ort). Bei jeder Anpassung dort: hier mit-wandern (gate:worker-dichte Teil W vergleicht die
// Darts Main = Worker Wort für Wort).
// =============================================================================

// Mirror von `_voxelSurfaceY`: von oben durchs Band bis zur ersten Luft→Fest-Grenze, der Nulldurchgang linear.
function voxelSurfaceY(x, z, gitter, L = state) {
    const cfg = voxelChunkConfig(0);
    const floorY = kachelOy(Math.floor(x / cfg.span), Math.floor(z / cfg.span), cfg, L); // A169: das Band der Kachel
    const top = floorY + cfg.dimY * cfg.step - 8;
    const bottom = floorY + 12;
    const colCtx = terrainColumnContext(x, z, L);
    // DER KELLER IST HOHL (S4): die Fläche ist eine Probe des FELDS wie `_voxelSurfaceY` des Mains (`_fieldDensityAt`: die
    // Spalte über einem Keller, gelaende-core `erdbauKeller`, liest `erdbauHohl` je Probe) — das Gitter des Netzes nie. Bis
    // b-feuchte las der Faden hier die Dichte ohne Keller: an den Spalten über einem Keller fielen Steilheit und Würfe der Streu
    // (Fels 2219 gegen 2246 an der Region des Spielers) und des Walds anders als im Haupt-Faden. `gitter`: der Boden des Netzes
    // ohne Keller (die Hydrosphäre, deren Becken nie im Keller liegt).
    const E = L.erdbau;
    const K = !gitter && E && E.hohl && G.erdbauKeller(E, x, z) ? E : null;
    const feld = (y) => {
        const d = terrainDensityAtCol(x, y, z, colCtx, L);
        return K ? G.erdbauHohl(K, x, y, z, d) : d;
    };
    const macroSurf = colCtx.surf;
    const skipAbove = Number.isFinite(macroSurf)
        ? Math.max(macroSurf + 12 + 4 * cfg.step, editsFillTop(L) + 2)
        : Infinity;
    // DIE FLÄCHE IST FUNKTION (B1b, wie `_voxelSurfaceY` des Mains; gelaende-core `flaecheDerSpalte`): ohne Geschichte die Fläche
    // des Gesetzes, sonst die Säule
    const S = G.flaecheDerSpalte(colCtx, editsDerSpalte(x, z, L), K, Math.min(top, skipAbove) - 1.2, bottom + 1.2);
    if (S === S) return S;
    let prevAir = true;
    let prevD = null;
    for (let y = top; y >= bottom; y -= 1.2) {
        if (y > skipAbove) continue;
        const d = feld(y);
        const solid = d > 0;
        if (solid && prevAir) {
            const dLuft = prevD != null ? prevD : feld(y + 1.2);
            if (dLuft > 0) return null; // über dem Band (relief3, wie `_voxelSurfaceY` des Wirts): null, nie still die Decke
            const t = d - dLuft > 1e-9 ? d / (d - dLuft) : 0;
            return y + 1.2 * Math.min(1, Math.max(0, t));
        }
        prevAir = !solid;
        prevD = d;
    }
    return null;
}

function voxelGitterY(x, z) {
    return voxelSurfaceY(x, z, true);
}

// Wie `_voxelEditsFillTop`: die Krone der Füll-Edits (`G.editKrone`), gemerkt je Edit-Liste und Länge.
let fillTopMerk = null;
function editsFillTop(L = state) {
    const edits = L.voxelEdits;
    const len = edits ? edits.length : 0;
    if (fillTopMerk && fillTopMerk.edits === edits && fillTopMerk.len === len) return fillTopMerk.top;
    const topY = G.editKrone(edits);
    fillTopMerk = { edits, len, top: topY };
    return topY;
}

// DIE SAAT DES FADENS (Welle saat-argument): der EINE Leser der Saat, die der Stand der Welt brachte (`applyStateSnapshot`) — ein
// Faden ohne sie bricht beim Namen, statt still die Eingangs-Welt zu rechnen (bis hier zwei Kopien von „anazh-realm-seed“).
function saatDesFadens() {
    if (typeof state.seed !== "string" || !state.seed)
        throw new Error("voxel-worker: der Faden trägt noch keine Saat (vor dem Stand der Welt gelesen)");
    return state.seed;
}

// Mirror von `_forestFbm` (der Wald-Rausch am Same + ":forest").
let waldRausch = null;
function forestFbm(px, pz) {
    const seed = saatDesFadens();
    if (!waldRausch || waldRausch.seed !== seed) waldRausch = { seed, n: new SimplexNoise(seed + ":forest") };
    const n = waldRausch.n;
    const a = (n.noise2D(px, pz) + 1) * 0.5;
    const b = (n.noise2D(px * 2.7 + 11.3, pz * 2.7 - 5.9) + 1) * 0.5;
    return a * 0.65 + b * 0.35;
}

// Mirror von `_placementStandAt(x, z, "forest")`: der Stand des Bestands (phyto-core FOREST_PACK.bestand) aus derselben Saat.
function waldStand(x, z) {
    forestFbm(0, 0);
    const f = fernK().forest.standFreq;
    return waldRausch.n.noise2D(x * f, z * f);
}

// Der Schnee des Sommers am Boden (die Waldgrenze, phyto-core `forestWaldgrenze`): gelaende-core `schnee`, Versatz 0 — wie der Wirt.
function waldSchnee(x, z, y) {
    return G.schnee(state, y, x, z, 0);
}
// Die Höhenstufe des Walds (phyto-core `forestStufe`): die Höhe im Maß derselben Waldgrenze (gelaende-core `waldStufe`).
function waldStufe(x, z, y) {
    return G.waldStufe(state, y, x, z);
}

// Der Abstand jenseits des nächsten Siedlungsrands (der Saum, phyto-core `forestOrt`): dieselbe Liste wie der Wirt (`_ortRaender`).
function waldOrt(x, z) {
    return self.__phytoCore.forestOrtAbstand(state.orte, x, z);
}

// Die Orte der Rodung (`state.rodung`, phyto-core `rodungOrte`: je Rand von `state.orte` [x, z, nH], die Häuser seines Plans) —
// reisen mit jeder Liste der Ränder; ein Rand ohne sie ist ein Bruch, nie still ein Wald ohne Rodung.
function waldOrte() {
    if (state.orte && state.orte.length && !(Array.isArray(state.rodung) && state.rodung.length === state.orte.length))
        throw new Error("Wald: die Orte der Rodung fehlen zu " + state.orte.length + " Rändern (`rodung` im Stand)");
    return state.rodung;
}

// Mirror von `_ortFrei`: trägt der Grund an (x, z) eine Krone vom Radius T, ohne einen Erdbau zu berühren?
function ortFrei(x, z, T) {
    const E = state.erdbau;
    if (!E) return true;
    const Zm = G.ERDBAU.zelleM;
    const liste = E.zellen.get((Math.floor(x / Zm) + 32768) * 65536 + (Math.floor(z / Zm) + 32768));
    if (!liste) return true;
    for (const i of liste) {
        const p = E.splats[i];
        if (p.frei) continue;
        if (p.acker) continue; // wie der Wirt: die Bank der Terrasse ist Acker, nie der Grund des Orts
        let d;
        if (p.platte) {
            const dx = x - p.cx;
            const dz = z - p.cz;
            const u = Math.max(0, Math.abs(dx * p.c - dz * p.s) - p.ex);
            const v = Math.max(0, Math.abs(dx * p.s + dz * p.c) - p.ez);
            d = Math.hypot(u, v);
        } else {
            let q = p.len2 > 0 ? ((x - p.x0) * p.dx + (z - p.z0) * p.dz) / p.len2 : 0;
            q = q < 0 ? 0 : q > 1 ? 1 : q;
            d = Math.max(0, Math.hypot(x - (p.x0 + p.dx * q), z - (p.z0 + p.dz * q)) - p.hw);
        }
        if (d < T) return false;
    }
    return true;
}

// Der ctx des Wald-Plans — Mirror des ctx in `_forestCellDarts` (der Boden reist vom Oberflächen- zum Wasser-Leser).
function waldCtx(msg) {
    let bodenX = NaN;
    let bodenZ = NaN;
    let bodenY = null;
    return {
        F: fernK().forest, // das Wald-Gesetz des Stands (FOREST), nie je Auftrag
        baseH: state.baseHeight || 0,
        extras: msg.extras,
        fbm: forestFbm,
        stand: waldStand,
        schnee: waldSchnee,
        stufe: waldStufe,
        ort: waldOrt,
        orte: waldOrte(), // die Rodung je Einwohner (phyto-core `rodungFaktor`): dieselbe Liste wie der Saum
        wuchs: state.ort.wuchs, // der Wuchs des Orts (die Tafel `ortGesetz`): Trockengrenze, Nadel- und Laubholz
        surfaceYAt: (x, z) => {
            bodenX = x;
            bodenZ = z;
            bodenY = voxelSurfaceY(x, z);
            return bodenY;
        },
        waterYAt: (x, z) => landWaterLevelAt(x, z, x === bodenX && z === bodenZ ? bodenY : voxelSurfaceY(x, z)),
        slopeAt: bodenSteilheit,
        feuchteAt: (x, z, sy) => feuchteAt(x, z, sy),
        ortFrei: (x, z, T) => ortFrei(x, z, T),
    };
}
// Mirror von `_slopeAt` am Sampler `getTerrainHeightAt` ±2 m (die Oberfläche, ohne sie die Basis): die Steilheit des Walds und
// der Streu-Felder (`streuRegion`).
function bodenHoehe(x, z) {
    const vy = voxelSurfaceY(x, z);
    return typeof vy === "number" && Number.isFinite(vy) ? vy : state.baseHeight || 0;
}
// `aus` (optional): das Gefälle selbst ({ gx, gz }, dy/dx und dy/dz) — der Fels-Stoff der Ferne liest daraus seine Normale.
function bodenSteilheit(x, z, aus) {
    const yE = bodenHoehe(x + 2, z);
    const yW = bodenHoehe(x - 2, z);
    const yN = bodenHoehe(x, z - 2);
    const yS = bodenHoehe(x, z + 2);
    const ok = Number.isFinite(yE) && Number.isFinite(yW) && Number.isFinite(yN) && Number.isFinite(yS);
    const gx = ok ? (yE - yW) / 4 : 0;
    const gz = ok ? (yS - yN) / 4 : 0;
    if (aus) {
        aus.gx = gx;
        aus.gz = gz;
    }
    return Math.hypot(gx, gz);
}
// DIE LESER DER STREU (B-Streu): die Felder der Region (phyto-core `streuRegion`) an DIESEM Zustand — dieselben Leser wie der Bake
// des Haupt-Fadens (`_streuLeser`); die Byte-Wand Main = Faden fährt gate:scatter-slice (checkBandScatterScheibe).
const STREU_LESER = {
    surfaceYAt: voxelSurfaceY,
    slopeAt: bodenSteilheit,
    feuchteAt: (x, z, sy) => feuchteAt(x, z, sy),
    fieldAt: worldFieldAt,
};

// DIE SAAT-FELDER EINES CHUNKS (w15-strom-takt): je Probe des n×n-Rasters des Chunks (cx, cz) — derselbe Ort wie `_tickSaat`
// — die Fläche (`voxelSurfaceY`, NaN ohne), die Feuchte an ihr und ohne sie (der Rückfall der Probe), die Steilheit am Sampler
// ±2 m (`bodenHoehe`, die Wand der Art) und ±1 m (`_slopeAt` am Boden, die Ökologie der Platzierung) und den Stand des Walds und
// der Wiese (Mirror `_placementStandAt`: der Rausch am Same + ":forest" / ":meadow", die Frequenz reist im Auftrag). Dieselben
// Leser wie die Streu (`STREU_LESER`, Byte-Wand gate:scatter-slice); der Haupt-Faden liest das Feld in `_vegetationSampleSpawn`.
const SAAT_FELD_K = 7;
let standRausch = null;
function placementStand(x, z, art, freq) {
    const seed = saatDesFadens();
    if (!standRausch || standRausch.seed !== seed) standRausch = { seed };
    const k = art === "meadow" ? ":meadow" : ":forest";
    const n = standRausch[k] || (standRausch[k] = new SimplexNoise(seed + k));
    return n.noise2D(x * freq, z * freq);
}
function saatFeld({ cx, cz, span, n, freqWald, freqWiese }) {
    const f = new Float64Array(n * n * SAAT_FELD_K);
    const step = span / n;
    const fl = (x, z) => {
        const y = voxelSurfaceY(x, z);
        return y === null || !Number.isFinite(y) ? NaN : y;
    };
    for (let i = 0; i < n * n; i++) {
        const xi = i % n,
            zi = (i / n) | 0;
        const x = cx * span + (xi + 0.5) * step;
        const z = cz * span + (zi + 0.5) * step;
        const o = i * SAAT_FELD_K;
        const y = fl(x, z);
        f[o] = y;
        if (!Number.isFinite(y)) continue;
        const fe = feuchteAt(x, z, y);
        f[o + 1] = fe;
        f[o + 2] = Number.isFinite(fe) ? fe : feuchteAt(x, z);
        const dhx = (bodenHoehe(x + 2, z) - bodenHoehe(x - 2, z)) / 4;
        const dhz = (bodenHoehe(x, z + 2) - bodenHoehe(x, z - 2)) / 4;
        f[o + 3] = Math.sqrt(dhx * dhx + dhz * dhz);
        const [yE, yW, yN, yS] = [fl(x + 1, z), fl(x - 1, z), fl(x, z - 1), fl(x, z + 1)];
        f[o + 4] =
            Number.isFinite(yE) && Number.isFinite(yW) && Number.isFinite(yN) && Number.isFinite(yS)
                ? Math.hypot((yE - yW) / 2, (yS - yN) / 2)
                : 0;
        f[o + 5] = placementStand(x, z, "forest", freqWald);
        f[o + 6] = placementStand(x, z, "meadow", freqWiese);
    }
    return f;
}

// DER STAND KOMMT GANZ AN ODER GAR NICHT (relief10; Band: Quake 3, Carmack 1999 — der Empfänger legt einen Stand erst an, wenn
// er ganz gelesen ist, jedes Feld reist mit seinem ganzen Wert gegen die Basis, die er hält): `standNeu` rechnet jedes Feld des
// Stands (`snap`, ein voller Stand oder ein Delta) in ein NEUES Objekt, ohne `state` zu berühren — erst nach dem letzten Feld legt
// `applyStateSnapshot`/`applyStateDelta` es in EINEM Zug an. Wirft ein Feld, trägt der Faden den alten Stand ganz, und die nächste
// Nachricht rechnet an ihm weiter. Bis relief10 setzte jede Zeile ihr Feld sofort: warf die Normalform des Erdbaus, stand die
// neue Liste schon im Faden und die Normalform war die alte — OMEN 6.12., Markt Daetert: „die Teile des Erdbaus zählen 10706
// Splats, die Liste 10704“, danach warf JEDE Nachricht im Ort-, Streu- und Feld-Faden (3 794 Würfe in fünf Minuten, `roh[i].acker`),
// Siedlungen 19 → 2, erst ein Neuladen heilte. Ein Buch, das ein Feld in den Stand legt, schreibt es hier nach `neu` — es erbt das Ganze.
function standNeu(snap, delta) {
    const neu = {};
    if (snap.seed && snap.seed !== state.seed) {
        neu.seed = snap.seed;
        neu.noise = G.lageRausch(snap.seed, SimplexNoise);
    }
    if (typeof snap.baseHeight === "number") neu.baseHeight = snap.baseHeight;
    if (typeof snap.waterLevel === "number") neu.waterLevel = snap.waterLevel;
    // DAS ORT-GESETZ DER WELT (Reise): der Teil `ort` ihres Gesetzes (die Heimat: null) → die Tafel des Gelände-Kerns, Pflicht
    // jeder Lage (`ortDer`); ein VOLLER Stand ohne ihn bricht beim Namen (`nachricht`), ein Delta ohne ihn lässt ihn stehen
    if ("ort" in snap) neu.ort = G.ortGesetz(snap.ort);
    // eine neue Welt räumt die Regionen (der Stand trägt keine: jeder Faden rechnet sie, ein Neben-Faden bekommt sie vom Voxel-Faden);
    // ein Delta ohne Welt (`applyStateDelta`) räumt nichts
    if (snap.hydroWelt !== undefined && snap.hydroWelt !== state.hydroWelt) {
        neu.hydroWelt = snap.hydroWelt;
        neu.hydrosphere = null;
        neu.hydroTiles = null;
    }
    if (snap.hydroBand !== undefined) neu.hydroBand = snap.hydroBand;
    if (snap.voxelEdits !== undefined) neu.voxelEdits = snap.voxelEdits;
    // DER STAU DER WERKE (gelaende.K2 (b)): ein Faden, der nach dem Stau geboren wurde, bekommt die Felder im Stand; danach
    // rechnet er sie selbst (`stauRechnen`) — der Spiegel des Kerns liest sie (`L.stau`)
    if (snap.stau !== undefined) neu.stau = snap.stau;
    if (snap.hydroGesetz) neu.hydroGesetz = snap.hydroGesetz;
    // V18.181-merge-Λ Sub 3h — Γ1-Lesart-4 (V18.178): genVersion-Schleuse mit-laden.
    if (typeof snap.genVersion === "number") neu.genVersion = snap.genVersion;
    // Die Boden-Palette des Mains (Studio PORTAL_GROUND nach dem Farb-Gesetz, linear) — dieselben Zahlen.
    if (snap.bodenPalette) neu.bodenPalette = snap.bodenPalette;
    // Der Pegel der Binnen-Gewässer (stoffe.K3-2), den der Main trägt (`_pegelGilt`) — dieselbe Tafel (null: nichts steigt).
    if (snap.pegel !== undefined) neu.pegel = snap.pegel;
    // Die Gezeit des Meers (planet.wasser.gezeiten), die der Main trägt (`_gezeitGilt`: { stunde, k }) — derselbe Träger.
    if (snap.gezeit !== undefined) neu.gezeit = snap.gezeit;
    // Der Wiesen-Grund des Mains (K53, `WIESEN_GRUND`: Farbe, Wache, Fleck) — dieselben Zahlen.
    if (snap.wiesenGrund) neu.wiesenGrund = snap.wiesenGrund;
    if (typeof snap.regionSize === "number") neu.regionSize = snap.regionSize;
    if (snap.erbgut !== undefined) neu.erbgut = snap.erbgut;
    // DIE PLATTE DES GAUS (mp-folge 3, `gauPlatteVorrat`): ob sie gilt, und die Welt dieses Stands als Teil ihres Schlüssels
    if ("gauPlatte" in snap) {
        neu.gauPlatte = snap.gauPlatte === true;
        neu.gauStand = gauName(JSON.stringify(Object.assign({}, snap, { gauPlatte: undefined })));
    }
    // DER ERDBAU DER ORTE (K10) JE SCHLÜSSEL GANZ (relief10): `erdbauJe` trägt je Ort seine ganze Liste — der volle Stand jeden, das
    // Delta jeden geänderten, null für einen gefallenen (der EINE Sender des Wirts, `_voxelZustandPost`). Liste, Teile (die Herren
    // der Reihe, relief2: der Knoten fremder Trassen) und Normalform leitet der Faden aus DEMSELBEN Stand ab (`erdbauGanz`). Bis
    // relief10 kam die Liste als Zuwachs (`erdbauDazu` an `erdbauAn`, die Stellen `erdbauOhne`) und die Teile daneben als Zahl des
    // Wirts: ein Zuwachs, der den Faden nicht erreichte (der Plan eines Orts, dessen Splats als Menge gleich blieben, `wirkt` leer),
    // ließ ihn für immer halb.
    if (snap.erdbauJe !== undefined)
        Object.assign(neu, erdbauGanz(G.erdbauJeMit(delta ? state.erdbauJe : null, snap.erdbauJe)));
    // DIE RÄNDER DER SIEDLUNGEN (w20-wald-kosten, `_ortRaender` des Mains): dieselbe Liste wie der Wald-Plan des Wirts
    if (snap.orte !== undefined) neu.orte = snap.orte;
    if (snap.rodung !== undefined) neu.rodung = snap.rodung; // die Orte der Rodung zu diesen Rändern (phyto-core `rodungOrte`)
    if (snap.felsStoff) neu.felsStoff = snap.felsStoff;
    // DIE BODEN-KARTE (w4-b-boden): Teilung und Wiesen-Wache des Stamms (`BODEN_KARTE_TEILUNG`, `TERRAIN_GEOLOGY`) — dieselben Zahlen
    if (snap.bodenKarte) neu.bodenKarte = snap.bodenKarte;
    // DIE FORMEN DES BODEN-SATZES (w4-b-boden2): je gepacktem Attribut [Name, Breite, Vertex-Form, Skalar der 4. Komponente] —
    // dieselben, mit denen der Satz des Mains packt (`BODEN_SATZ_ATTR`, `_satzForm`)
    if (snap.bodenSatz) neu.bodenSatz = snap.bodenSatz;
    // DIE KONSTANTEN DER FERNE (B2): FOREST, die Selbstbeschattung der Krone, Schutt-Gewicht, Fels-Mittel, Gedächtnis
    if (snap.fern) neu.fern = snap.fern;
    // DIE PLATTE DES BODENS (Karte hydro-faden): ob sie gilt, ihr Stempel und ihr Deckel
    if (snap.platte) neu.platte = snap.platte;
    return neu;
}
// Der Erdbau aus EINEM Stand je Schlüssel (gelaende-core `erdbauStand`): die Liste in der Folge des Gesetzes, ihre Teile, die Normalform
function erdbauGanz(je) {
    const { roh, teile } = G.erdbauStand(je);
    return { erdbauJe: je, erdbauRoh: roh, erdbauTeile: teile, erdbau: G.erdbauNormal(roh, teile) };
}

function applyStateSnapshot(snap) {
    if (!snap) return;
    Object.assign(state, standNeu(snap, false));
}

function applyStateDelta(delta) {
    if (!delta) return;
    // Delta-Update: nur explizit gesetzte Felder werden ersetzt. voxelEdits wird
    // entweder vollständig ersetzt (full sync) oder wächst um einen Edit — ohne Deckel, wie im Main, an SEINER Stelle der EINEN
    // Folge (mp-folge, gelaende-core `editEinreihen`: Stempel und Schlüssel reisen mit) — dieselbe Liste wie im Haupt-Faden
    if (delta.voxelEditAppend) {
        if (!Array.isArray(state.voxelEdits)) state.voxelEdits = [];
        G.editEinreihen(state.voxelEdits, delta.voxelEditAppend, editKarte, null);
        return;
    }
    const neu = standNeu(delta, true);
    // DER WALD FÄLLT IN SEINEN KÄSTEN (w14-strom-tempo, ankunftg3 `_forestDartsFallen`): mit dem Erdbau, der ihn wirft, verlieren die
    // Gedächtnisse (`waldGeboren` je Kasten die Zellen [ga, gb] × [ha, hb], `kammStand` ihr Fenster dazu) — im selben Zustand, kein
    // Wald-Takt dazwischen. Bis w14-strom-tempo trug der Stand des Mains den Erdbau, und jeder Ort warf beide ganz.
    if (delta.waldFall) waldFaellt(delta.waldFall);
    Object.assign(state, neu);
}

// DIE EDIT-KARTE (K23): das Gesetz des Kerns (`G.editKarte`) über der EINEN Liste `state.voxelEdits` — je Chunk die Edits,
// deren Reichweite ihn samt einem Chunk Rand berührt; Identität und Länge der Liste halten sie frisch.
let editKarte = null;
function editKarteFrisch() {
    const edits = Array.isArray(state.voxelEdits) ? state.voxelEdits : null;
    if (G.editKarteSteht(editKarte, edits)) return editKarte; // die stehende Karte: zwei Vergleiche (ek-schleife)
    return (editKarte = G.editKarte(editKarte, edits, voxelChunkConfig(0).span, null));
}
// die Edits, die den Chunk (cx, cz) samt einem Chunk Rand berühren können
function editsNah(cx, cz) {
    return G.editsNah(editKarteFrisch(), cx, cz);
}

// =============================================================================
// Die Dichte des Bodens: das Gesetz des Kerns (gelaende-core `dichteGitter`, `gitterMitEdits`, `dichteSpalte`,
// `dichteBasis`, `dichte`) am Zustand dieses Fadens — derselbe Rechner wie der Stamm (gate:worker-dichte, `--kern`).
// =============================================================================

// Das Gitter eines Chunks ((dimX+1)·(dimY+1)·(dimZ+1) Ecken): Band und Basis, darauf die Edits des Gitter-Kastens.
function computeDensityGrid(ox, oy, oz, dimX, dimY, dimZ, step) {
    const [Nx, Ny, Nz] = [dimX + 1, dimY + 1, dimZ + 1];
    const basis = G.dichteGitter(state, ox, oy, oz, Nx, Ny, Nz, step);
    const edits = G.editsImKasten(editKarteFrisch(), ox, ox + dimX * step, oz, oz + dimZ * step);
    return G.gitterMitEdits(state, basis, ox, oy, oz, Nx, Ny, Nz, step, edits);
}
// die Spalte (x, z) der Dichte (die Höhe, die Decke der Höhle, Kanal und See-Becken — einmal je Spalte)
function terrainColumnContext(x, z, L = state) {
    return G.dichteSpalte(L, x, z, {});
}
// die Dichte an (x, y, z) über der Spalte ctx, mit den Edits der Karte am Punkt — nie, solange der Faden eine Region der
// Hydrosphäre rechnet (`hydroComputing`): sie ist f(Saat, Gesetz), nie f(Edits). Bis speicher-zwei las ihr Fluss-Spiegel
// (`hydroSampleRiverSurfaces`, `hydroRiverSpiegel`) den Boden samt Gruben — eine Grube am Bach der Mess-Wiese senkte den
// Spiegel stromab um 9 cm, aber erst beim nächsten Boot: die Wiederkehr zeichnete Fluss, Ufer und Boden anders (speicher.K4).
// Die Lage `L` trägt die Edits des Zustands oder keine (`genesisPlan`: die Lage der Geburt liest die Basis) — die Karte ist die
// EINE des Zustands.
function terrainDensityAtCol(x, y, z, ctx, L = state) {
    return G.mitEdits(G.dichteBasis(x, y, z, ctx), x, y, z, editsDerSpalte(x, z, L));
}
// DIE GESCHICHTE DER SPALTE (B1b, wie `_editsDerSpalte` des Mains): die Edits ihres Chunks, undefined ohne Edit
function editsDerSpalte(x, z, L = state) {
    return !L.hydroComputing && L.voxelEdits && L.voxelEdits.length ? G.editsAm(editKarteFrisch(), x, z) : undefined;
}
// die EINE Punkt-API: die Dichte an (x, y, z) samt Edits
function terrainDensityAt(x, y, z) {
    return terrainDensityAtCol(x, y, z, terrainColumnContext(x, z));
}

// DER STAU IM FADEN (gelaende.K2 (b), Lehre 14): die Felder der Werke (gelaende-core `stauFelder`) an DIESEM Zustand — der
// Auftrag des Mains (`_stauFelder`: die Werke, die Regel `CA_STAU`) reist über den EINEN Sender an jeden Faden, jeder rechnet ihn
// an derselben Stelle seiner Reihe (das Gedächtnis `stauMerk` je Faden). Der Boden ist der des Feldes (`voxelSurfaceY`, sonst
// die Höhe), wie im Stamm; während der Rechnung liest die Lage das Gesetz ohne Stau. Ohne Hydrosphäre hält kein Werk Wasser.
let stauMerk = null;
function stauRechnen(msg) {
    const h = state.hydrosphere;
    if (!(h && h.ready)) return null;
    const alt = state.stau;
    state.stau = null;
    let r;
    try {
        // der Boden des Staus ist das Feld (relief3: kein stiller Rückfall auf das Gesetz ohne Gewässer und Edits — laut)
        const boden = (x, z) => {
            const y = voxelSurfaceY(x, z);
            if (y == null) throw new Error(`voxel-worker: der Stau fragt den Boden an ${x}/${z}, das Feld trägt dort keine Oberfläche im Band`); // prettier-ignore
            return y;
        };
        const kacheln = state.hydroTiles ? state.hydroTiles.size : 0;
        r = G.stauFelder(
            state,
            msg.werke,
            msg.gesetz,
            voxelChunkConfig(0).step,
            boden,
            stauMerk,
            state.voxelEdits || [],
            kacheln
        );
    } finally {
        state.stau = alt;
    }
    stauMerk = r.merk;
    state.stau = r.felder;
    return r;
}

// DIE REGION ENTSTEHT IM FADEN (Karte hydro-faden): das Gesetz `hydrosphaere` des Gelände-Kerns an DIESEM Zustand, die
// Fläche ungecarvt (`hydroComputing` hält den Kanal aus, wie der Stamm es bis dahin im Haupt-Faden tat); danach das
// globale Band über alle Regionen (gelaende-core `hydroBand`, derselbe Rechner wie `_computeHydroBand` im Stamm).
function hydroRegion(key, origin) {
    if (!state.hydroGesetz)
        throw new Error("voxel-worker: die Hydrosphäre ohne ihr Gesetz (hydroGesetz fehlt im Zustand)");
    const zweimal = hydroZweimal(hydroPort, key);
    if (zweimal) self.postMessage({ type: "error", op: "hydro-zweimal", message: zweimal });
    state.hydroComputing = true;
    let h;
    try {
        h = G.hydrosphaere(state, state.hydroGesetz, voxelGitterY, origin);
    } finally {
        state.hydroComputing = false;
    }
    hydroSetzen(key, h);
    return h;
}
function hydroSetzen(key, h) {
    if (key === "heim") state.hydrosphere = h;
    else (state.hydroTiles || (state.hydroTiles = new Map())).set(key, h);
    hydroBandNeu();
}
// das globale Band über alle Regionen, die der Faden trägt (gelaende-core `hydroBand`, derselbe Rechner wie `_computeHydroBand`)
function hydroBandNeu() {
    const regionen = [state.hydrosphere].concat(state.hydroTiles ? [...state.hydroTiles.values()] : []);
    state.hydroBand = G.hydroBand(typeof state.waterLevel === "number" ? state.waterLevel : 0, regionen);
}

// Die Antwort an einen Faden (Lehre 24): jedes Feld der Region reist per Transfer — der Faden behält seine eigenen und kopiert
// sie hier (die Kopie liegt im Faden, nie im Haupt-Faden): die Felder, der Kanal und für den Main (`daten`) Flüsse und Seen
// als Bytes ihres JSON (im Spiel liest sie niemand, erst ein Leser entpackt sie, `hydro-result` im Main); die Fälle (wenige je
// Kachel, der Klang liest sie) und die Zahlen reisen als Daten.
function hydroAntwort(h, daten) {
    const { rivers, lakes, kanal: k, ...rest } = h;
    const kanal = { seg: k.seg.slice(), ab: k.ab.slice(), idx: k.idx.slice() };
    const felder = {
        lakeBedCell: h.lakeBedCell.slice(),
        lakeW: h.lakeW.slice(),
        lakeNear: h.lakeNear.slice(),
        water: {
            waterY: h.water.waterY.slice(),
            waterKind: h.water.waterKind.slice(),
            waterLauf: h.water.waterLauf.slice(),
            // die Flut-Schwelle des Watts je Zelle (gelaende-core `hydroWatt`, die Gezeit)
            wattK: h.water.wattK.slice(),
        },
    };
    const region = Object.assign(rest, felder, { kanal, fluesse: rivers.length, seen: lakes.length });
    if (daten) region.daten = new self.TextEncoder().encode(JSON.stringify({ rivers, lakes }));
    // DAS BAND REIST MIT (platz3 16.12.): der Neben-Faden liest von Flüssen und Seen nur ihren höchsten Spiegel (gelaende-core
    // `hydroBand`: `lake.level`, `p.S`) — er bekommt genau den, sonst lag sein Band tiefer als das des Voxel-Fadens
    else {
        let S = -Infinity;
        for (const f of rivers) for (const p of f.points || []) if (Number.isFinite(p.S) && p.S > S) S = p.S;
        region.rivers = Number.isFinite(S) ? [{ points: [{ S }] }] : [];
        region.lakes = lakes.map((l) => ({ level: l.level }));
    }
    const transfer = [kanal.seg, kanal.ab, kanal.idx, felder.lakeBedCell, felder.lakeW, felder.lakeNear]
        .concat(
            felder.water.waterY,
            felder.water.waterKind,
            felder.water.waterLauf,
            felder.water.wattK,
            daten ? region.daten : []
        )
        .map((a) => a.buffer);
    return { region, transfer };
}

// DIE REGIONEN VOM VOXEL-FADEN (ein Neben-Faden, geboren nach ihrer Bestellung): die Reihe hält, bis der Port sie gebracht hat
// (`hydro-an`) — jede Nachricht hinter seinem Stand wartet in ihr, derselbe Zustand wie in jedem Faden, der sie selbst rechnete.
// DER PORT BLEIBT (platz3 16.12.): nach `fertig` bringt er jede Region, die der Voxel-Faden auf eine Bestellung rechnet — der
// Neben-Faden hält seine Reihe an der Bestellung, bis sie da ist (`hydroErwarten`), eine früher gekommene liegt schon (`hydroDa`).
let hydroPort = null; // der Neben-Faden: der Port vom Voxel-Faden (der Voxel-Faden selbst trägt keinen)
const hydroNeben = []; // der Voxel-Faden: die Ports seiner Neben-Fäden
// JE ANKUNFT GENAU EINE BESTELLUNG (platz1 16.12., Meister 07:44: Reise weg und heim, die Ankunft stand 140 s am Horizont): nach
// `fertig` antwortet jede Ankunft eines Schlüssels der nächsten `hydro`-Nachricht desselben Schlüssels in der Reihe (der EINE
// Sender ordnet beide Fäden gleich) — sie liegt hier in Folge und wird erst AN IHRER Stelle der Reihe gesetzt; ein `hydro-geht`
// davor lässt sie liegen (sie gehört der Bestellung dahinter), zwei frühe Ankünfte zählen zwei
const hydroDa = new Map(); // Schlüssel → die Ankünfte vor ihrer Bestellung, in Folge
let hydroWartet = null;
function hydroAnkunftSetzen(key, a) {
    if (!a.fehler) hydroSetzen(key, a.region);
}
function hydroVom(port) {
    hydroPort = port;
    reiheHalten("die Regionen der Geburt (hydroVom)");
    let fertig = false;
    const los = () => {
        reiheHaelt = false;
        if (reihe.length) reiheTakt.port2.postMessage(0);
    };
    port.onmessage = (e) => {
        if (e.data.fertig) return void ((fertig = true), los());
        if (!fertig) return void hydroAnkunftSetzen(e.data.key, e.data);
        if (hydroWartet === e.data.key) {
            hydroWartet = null;
            hydroAnkunftSetzen(e.data.key, e.data);
            los();
        } else {
            const da = hydroDa.get(e.data.key);
            if (da) da.push(e.data);
            else hydroDa.set(e.data.key, [e.data]);
        }
    };
}
function hydroErwarten(key) {
    const da = hydroDa.get(key);
    if (da) {
        if (da.length <= 1) hydroDa.delete(key);
        return void hydroAnkunftSetzen(key, da.shift());
    }
    hydroWartet = key;
    reiheHalten(`die Region ${key} vom Voxel-Faden (hydroErwarten)`);
}
// DER NERV „EINE RECHNUNG JE REGION“ (platz3 16.12.): ein Faden mit Port vom Voxel-Faden rechnet keine Region — rechnet er doch,
// trägt jede Reise wieder je Faden 9 × 429 ms und 80 MB Abfall (node, Kasten 3 × 3 Kacheln an 20 km). O(1), still ohne Port.
function hydroZweimal(port, key) {
    return port
        ? `HYDRO: ein Neben-Faden rechnete die Region ${key} selbst — EINE Rechnung je Region im Voxel-Faden`
        : null;
}

// Die Region (Heimat oder Kachel), der Fluss-Kanal und das See-Becken an (x, z): das Gesetz des Kerns (`G.hydroRegion`,
// `G.flussKanal`, `G.seeBecken`) am Zustand dieses Fadens.
function hydroFor(x, z) {
    return G.hydroRegion(state, x, z);
}
function hydrosphereCarveAt(x, z, L = state) {
    return G.flussKanal(L, x, z);
}
function hydrosphereLakeAt(x, z, L = state) {
    return G.seeBecken(L, x, z);
}

// DAS SPIEGEL-FELD (D10, der See spiegelt die Welt): je Zelle (Kante `texel` m) des Rechtecks [i0, i0 + w) × [j0, j0 + h)
// die Flächen, die ein gespiegelter Strahl trifft — der GEBAUTE Boden (die Nullstelle der Spalten-Dichte samt
// Fluss-Kanal, See-Becken und Edits, `terrainDensityAtCol`: die 2D-Höhe trägt den Seegrund nicht), darüber das Wasser des
// Orts (`waterLevelAt`) und die Kronen der stehenden Bäume (je Laub-Teil ihrer GEZEICHNETEN Krone das Ellipsoid seiner Zelle,
// der Beipack `__krone` des Foundry-Workers über das Kronen-Buch des Wirts). Rückgabe: `hoehen` RGBA-Halbfloat über `bezug` (die
// untere Fläche, Basis und Dach der Kronen-Schicht, ihre Gestalt + 1), `stoff` RGBA8 (die Albedo der unteren Fläche linear als
// Wurzel — die EINE Boden-Farbe `attachFieldColors` = `_bodenFarbeAt`, das Laub der Gestalt, der Wasser-Körper R∞ —, A die Art:
// 0 Boden, 1 Wasser, 2 Laub, 3 Bau: der Kasten eines Baus, `msg.bauten`) und je Block die Höchste.
const spiegelGestalten = [];
// der GEBAUTE Boden an (x, z): die Nullstelle der Spalten-Dichte, zwei Newton-Schritte von der Gesetz-Höhe aus
function spiegelBoden(x, z) {
    const ctx = terrainColumnContext(x, z);
    let y = ctx.surf;
    for (let k = 0; k < 2; k++) {
        const d = terrainDensityAtCol(x, y, z, ctx);
        if (Math.abs(d) < 40) y += d;
    }
    return y;
}
function spiegelFeldBacken(msg) {
    const { i0, j0, w, h, texel, bezug } = msg;
    // DER SAUM: eine Zelle rund um das Rechteck. Die Höchste eines Blocks (`hoechste`) muss jeden Wert decken, den der Pass
    // in ihm filtert, und der LinearFilter greift bis eine Zelle über den Block-Rand.
    const W2 = w + 2,
        H2 = h + 2,
        N2 = W2 * H2;
    const unten = new Float32Array(N2); // die untere Fläche: Boden, Wasser oder die Säule eines Buschs
    const basis = new Float32Array(N2); // die Schicht der Krone: Basis und Dach (keine Krone: beide = unten)
    const dach = new Float32Array(N2);
    const krone = new Uint16Array(N2); // Gestalt der Krone + 1 (0: keine)
    const art = new Uint8Array(N2); // die untere Fläche: 0 Boden, 1 Wasser, 2 Laub
    const F = new Float32Array(N2 * 3);
    const pos = new Float32Array(W2 * 3);
    for (let j = -1; j <= h; j++) {
        const z = (j0 + j + 0.5) * texel;
        for (let i = -1; i <= w; i++) {
            const x = (i0 + i + 0.5) * texel;
            const y = spiegelBoden(x, z);
            const p = (j + 1) * W2 + i + 1;
            const wl = waterLevelAt(x, z);
            // das Wasser 0,6 m unter seinem Spiegel: der Strahl, der von ihm aufsteigt, trifft es nie, eine höhere Stufe
            // (der Fluss über der Mündung) hält ihn
            if (wl > y + 0.05) {
                art[p] = 1;
                unten[p] = wl - 0.6;
            } else unten[p] = y;
            pos[(i + 1) * 3] = x;
            pos[(i + 1) * 3 + 1] = y;
            pos[(i + 1) * 3 + 2] = z;
        }
        F.set(attachFieldColors(pos), (j + 1) * W2 * 3);
    }
    // die Gestalten reisen einmal (Index → { teile [cx, cy, cz, rXZ, rY] je Laub-Teil, farbe }), die Bäume je Auftrag:
    // [x, y, z, Skala, cos θ, sin θ, Gestalt] (θ die Drehung um y; y NaN: der Fuß der Streu ist der gebaute Boden).
    // DIE KRONE IST EINE SCHICHT: je Zelle die Spanne jedes Laub-Teils (Unter- bis Oberkante seines Ellipsoids); reicht sie
    // bis an die untere Fläche (der Busch, die Fichte), wächst die Säule, sonst die Schicht der Krone — darunter läuft der
    // Strahl hindurch zum Ufer-Busch und zum Boden unter dem Schirm.
    for (const g of msg.gestalten || []) spiegelGestalten[g.i] = g;
    const B = msg.baeume;
    const x0 = (i0 - 1) * texel,
        z0 = (j0 - 1) * texel;
    const laubFarbe = new Map();
    // der Saum der Krone: eine Zelle zählt zur Krone, wenn das Laub-Teil sie berührt, nicht erst, wenn es ihre Mitte deckt
    // (das Raster der Mitten ließ zwischen den Laub-Ballen Löcher, durch die der Spiegel den Himmel las)
    const saum = msg.kronenSaum;
    if (!Number.isFinite(saum)) throw new Error("spiegelFeldBacken: kronenSaum fehlt im Auftrag");
    // DIE BAUTEN (w28 Glasturm): je Kasten des Box-Satzes eines Baus [minX, minZ, maxX, maxZ, Oberkante, Albedo r, g, b] hebt
    // die untere Fläche jeder Zelle, die er berührt, auf seine Oberkante (Art 3) — die dünne Wand (0,3 m) zählt in jeder Zelle,
    // die sie schneidet, nie erst an deren Mitte. Bis hier kannte das Feld keinen Bau: der Strahl der Scheibe lief durch das
    // Haus gegenüber in den Wald dahinter. Die Krone über dem Dach bleibt Schicht, die bis an das Dach reicht Säule.
    // Je Kasten [Mitte x, z, Halbachse u (x, z), Halbachse v (x, z), Oberkante, Albedo r, g, b]: gedreht, wie der Bau steht.
    const BT = msg.bauten;
    const bauFarbe = new Map();
    const halb = texel / 2;
    for (let t = 0; BT && t + 9 < BT.length; t += 10) {
        const cx = BT[t],
            cz = BT[t + 1],
            ux = BT[t + 2],
            uz = BT[t + 3],
            vx = BT[t + 4],
            vz = BT[t + 5],
            oben = BT[t + 6];
        const lu = Math.hypot(ux, uz),
            lv = Math.hypot(vx, vz);
        if (!(lu > 0) || !(lv > 0)) continue;
        const ex = Math.abs(ux) + Math.abs(vx) + halb,
            ez = Math.abs(uz) + Math.abs(vz) + halb;
        const ia = Math.max(0, Math.floor((cx - ex - x0) / texel)),
            ib = Math.min(W2 - 1, Math.floor((cx + ex - x0) / texel)),
            ja = Math.max(0, Math.floor((cz - ez - z0) / texel)),
            jb = Math.min(H2 - 1, Math.floor((cz + ez - z0) / texel));
        for (let jj = ja; jj <= jb; jj++)
            for (let ii = ia; ii <= ib; ii++) {
                const dx = x0 + (ii + 0.5) * texel - cx,
                    dz = z0 + (jj + 0.5) * texel - cz;
                if (Math.abs(dx * ux + dz * uz) / lu > lu + halb || Math.abs(dx * vx + dz * vz) / lv > lv + halb)
                    continue;
                const p = jj * W2 + ii;
                if (oben <= unten[p]) continue;
                unten[p] = oben;
                art[p] = 3;
                bauFarbe.set(p, t);
            }
    }
    for (let t = 0; B && t + 6 < B.length; t += 7) {
        const gi = B[t + 6];
        const g = spiegelGestalten[gi];
        if (!g) continue;
        const s = B[t + 3],
            c = B[t + 4],
            sn = B[t + 5];
        const T = g.teile;
        const fuss = Number.isFinite(B[t + 1]) ? B[t + 1] : spiegelBoden(B[t], B[t + 2]);
        for (let k = 0; k + 4 < T.length; k += 5) {
            const lx = T[k] * s,
                lz = T[k + 2] * s;
            const cx = B[t] + lx * c + lz * sn,
                cz = B[t + 2] - lx * sn + lz * c,
                cy = fuss + T[k + 1] * s;
            const r = T[k + 3] * s + saum,
                ry = T[k + 4] * s;
            const ia = Math.max(0, Math.floor((cx - r - x0) / texel)),
                ib = Math.min(W2 - 1, Math.floor((cx + r - x0) / texel));
            const ja = Math.max(0, Math.floor((cz - r - z0) / texel)),
                jb = Math.min(H2 - 1, Math.floor((cz + r - z0) / texel));
            for (let jj = ja; jj <= jb; jj++)
                for (let ii = ia; ii <= ib; ii++) {
                    const dx = x0 + (ii + 0.5) * texel - cx,
                        dz = z0 + (jj + 0.5) * texel - cz;
                    const q = (dx * dx + dz * dz) / (r * r);
                    if (q >= 1) continue;
                    const halb = ry * Math.sqrt(1 - q);
                    const o = cy + halb,
                        u = cy - halb;
                    const p = jj * W2 + ii;
                    if (o <= unten[p]) continue;
                    if (u <= unten[p] + 1) {
                        unten[p] = o;
                        art[p] = 2;
                        laubFarbe.set(p, g.farbe);
                    } else if (!krone[p]) {
                        krone[p] = gi + 1;
                        basis[p] = u;
                        dach[p] = o;
                    } else {
                        if (o > dach[p]) {
                            dach[p] = o;
                            krone[p] = gi + 1;
                        }
                        if (u < basis[p]) basis[p] = u;
                    }
                }
        }
    }
    const kroneFarbe = (p) => (spiegelGestalten[krone[p] - 1] || { farbe: [0.035, 0.07, 0.022] }).farbe;
    // eine Schicht, die bis an die untere Fläche reicht, ist die Säule
    for (let p = 0; p < N2; p++) {
        if (krone[p] && basis[p] <= unten[p] + 1) {
            if (dach[p] > unten[p]) {
                unten[p] = dach[p];
                art[p] = 2;
                laubFarbe.set(p, kroneFarbe(p));
            }
            krone[p] = 0;
        }
        if (!krone[p]) basis[p] = dach[p] = unten[p];
    }
    const hoehen = new Uint16Array(w * h * 4);
    const stoff = new Uint8Array(w * h * 4);
    const wk = msg.wasserFarbe;
    // die Albedo als Wurzel in 8 Bit (das dunkle Laub 0,03 trägt so 4 % statt 13 % Stufe)
    const wurzel = (v) => Math.max(0, Math.min(255, Math.round(Math.sqrt(Math.max(v, 0)) * 255)));
    for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
            const p = (j + 1) * W2 + i + 1,
                o = (j * w + i) * 4;
            hoehen[o] = zuHalb(unten[p] - bezug);
            hoehen[o + 1] = zuHalb(basis[p] - bezug);
            hoehen[o + 2] = zuHalb(dach[p] - bezug);
            hoehen[o + 3] = zuHalb(krone[p]);
            const f =
                art[p] === 1
                    ? wk
                    : art[p] === 2
                      ? laubFarbe.get(p)
                      : art[p] === 3
                        ? BT.subarray(bauFarbe.get(p) + 7, bauFarbe.get(p) + 10)
                        : [F[p * 3], F[p * 3 + 1], F[p * 3 + 2]];
            stoff[o] = wurzel(f[0]);
            stoff[o + 1] = wurzel(f[1]);
            stoff[o + 2] = wurzel(f[2]);
            stoff[o + 3] = art[p];
        }
    // DIE HÖCHSTE je Block (`block` × `block` Zellen samt Saum, über dem Bezug): steht der gespiegelte Strahl über ihr, trifft
    // er im Block nichts (er steigt) und springt an dessen Rand — der Busch von 2 m fällt nie mehr durch einen Schritt von 3 m.
    const b = msg.block,
        bw = w / b,
        bh = h / b;
    const hoechste = new Float32Array(bw * bh);
    for (let bj = 0; bj < bh; bj++)
        for (let bi = 0; bi < bw; bi++) {
            let m = -30000;
            for (let jj = bj * b; jj <= bj * b + b + 1; jj++)
                for (let ii = bi * b; ii <= bi * b + b + 1; ii++) {
                    const p = jj * W2 + ii;
                    const v = Math.max(unten[p], dach[p]);
                    if (v > m) m = v;
                }
            hoechste[bj * bw + bi] = m - bezug;
        }
    return { hoehen, stoff, hoechste };
}

// float32 → IEEE-Halbfloat (gerundet; über 65504 unendlich, unter 2^−24 null) — die Bits, die ein HalfFloat-Ziel trägt
const _halbF = new Float32Array(1),
    _halbU = new Uint32Array(_halbF.buffer);
function zuHalb(v) {
    _halbF[0] = v;
    const x = _halbU[0];
    const sign = (x >>> 16) & 0x8000;
    const e = ((x >>> 23) & 0xff) - 112;
    let m = x & 0x7fffff;
    if (e >= 31) return sign | 0x7c00;
    if (e <= 0) {
        if (e < -10) return sign;
        m = (m | 0x800000) >>> (1 - e);
        return sign | ((m + 0x1000) >>> 13);
    }
    return sign | ((e << 10) + ((m + 0x1000) >>> 13));
}

// =============================================================================
// V9.91 (Welle Perf-3.c Phase 3 — voller Chunk-Mesh im Worker)
// Mirror der Meshing-Pipeline aus dem Stamm:
//   _voxelChunkConfig, _voxelExtractSurfaceVertices, _voxelEmitQuadIndices,
//   _voxelLaplacianSmoothPositions, _voxelCropPad, _voxelGradientNormals,
//   _buildVoxelChunkWaterCells (OHNE Architektur-Stempel — Main-only),
//   _attachVoxelFieldColors (worldFieldAt + waterLevelAt), plus die
//   Hilfsfunktionen _waterLevelAt + _hydroRiverAt.
// Bei JEDER Anpassung dort: hier mit-wandern. Determinismus-Test fängt Drift.
// =============================================================================

const CELL_STATE = { AIR: 0, WATER: 1, SOLID: 2 };

function voxelChunkConfig(lod) {
    // T8 (mirror) — DAS WEITE BAND: floorDrop 90→135, dimY 200→232 (Decke base+282.6, Tiefsee-Abgrund
    // gefasst). Vertikal-Span 232·1.8 = 116·3.6 = 58·7.2 = 29·14.4 = 417.6 m (LOD-invariant). Der Band-Skip
    // in computeDensityGrid hält die Kosten. MUSS bit-identisch zum Main-`_voxelChunkConfig` bleiben
    // (Determinismus-Wand: Worker-Mesh/Cells == Main).
    if ((lod | 0) >= 3) return { dim: 3, step: 14.4, span: 43.2, dimY: 29, floorDrop: 135, lod: 3 };
    if ((lod | 0) >= 2) return { dim: 6, step: 7.2, span: 43.2, dimY: 58, floorDrop: 135, lod: 2 };
    if ((lod | 0) >= 1) return { dim: 12, step: 3.6, span: 43.2, dimY: 116, floorDrop: 135, lod: 1 };
    return { dim: 24, step: 1.8, span: 43.2, dimY: 232, floorDrop: 135, lod: 0 };
}
// Mirror von `_voxelKachelOy` (A169): der Boden des Bands der Kachel (cx, cz) — gelaende-core `kachelBandY`, 0 im Tiefland
function kachelOy(cx, cz, cfg = voxelChunkConfig(0), L = state) {
    return (L.baseHeight || 0) - cfg.floorDrop + G.kachelBandY(L, cx, cz);
}

// DAS WELT-FELD an (x, z) am Samen dieses Fadens: die Ströme und die Formel sind Kern (gelaende-core `weltFeldRausch` ·
// `weltFeld` — dieselben, die der Stamm ruft, `worldFieldAt`).
let worldField = null;
function worldFieldAt(x, z) {
    if (!state.seed) return { lebendig: 0, dichte: 0, glut: 0, magieleitung: 0 };
    if (!worldField || worldField.seed !== state.seed) worldField = G.weltFeldRausch(SimplexNoise, state.seed);
    return G.weltFeld(worldField, state.genVersion, x, z);
}

// Der Fluss an (x, z), der Spiegel quer, der nächste Fluss-Rand, der Bezug der Ufer-Bänder und der Spiegel des Wassers: das
// Gesetz des Kerns (`G.flussAm`, `G.spiegelQuer`, `G.flussRand`, `G.wasserSpiegel`, `G.atlasSpiegel`) am Zustand dieses Fadens.
function hydroSpiegelQuer(x, z) {
    return G.spiegelQuer(state, x, z);
}
function hydroRiverAt(x, z) {
    return G.flussAm(state, x, z);
}
function hydroDistAt(x, z) {
    return G.flussRand(state, x, z);
}
// der Bezug der Ufer-Bänder in RUHE (`G.uferSpiegel`, wie der Wirt `_waterLevelAt`; die Gezeit trägt `G.wasserSpiegel` an der Lage)
function waterLevelAt(x, z, aus) {
    return G.uferSpiegel(state, x, z, aus);
}
function atlasWaterLevelAt(x, z, terrainTopY, aus) {
    return G.atlasSpiegel(state, x, z, terrainTopY, aus);
}
// der Spiegel des LANDS (gelaende-core `landSpiegel`: das höchste Hochwasser) — was bleibt, fragt ihn: der Wald, der Genesis-Ort, das
// Wasser des Orts
function landWaterLevelAt(x, z, terrainTopY, L = state) {
    return G.landSpiegel(L, x, z, terrainTopY);
}

// der Fluss-Spiegel quer über einer Spalte, die ein Schnitt berührt (F3, `G.schnittSpiegel`)
function schnittSpiegel(x, z, step) {
    return G.schnittSpiegel(state, editKarteFrisch(), x, z, step);
}

// V18.181-merge-Λ Sub 3h — Γ1-Lesart-4 (V18.178, clever-gauss): DAS FEUCHTE-
// FELD im Worker. Bit-identischer Spiegel von Main `_hydroDistAt` +
// `_feuchteAt`. Der V18.166-Γ1-Kern ließ den Worker die Feuchte NICHT kennen,
// weil sie nur in Spawn/Streu/Boden-LESERN auf der Main-Seite lebte. Die
// VISUELLE Lesart-4 läuft jetzt auch im Worker (er baut die Chunk-Field-Colors,
// V9.91-Phase-3 — der Mesh-Color-Pfad gehört dem Worker). Ohne diese zwei
// Funktionen würde der `mix(dampEarth, …)` des Mains gegen die Worker-Naht
// ab Frame 1 driften (Determinismus-Wand rot).
//
// HARDKODIERTE KONSTANTEN (V17.100-Lehre): jede Runtime-Tunable im Mirror
// würde den bit-Vertrag brechen. Bei einer AnazhRealm.FEUCHTE-Änderung im
// Main hier mit-ziehen.
const FEUCHTE_FLUSS_REICHWEITE = 26;
const FEUCHTE_HOEHE_NAH = 1.5;
const FEUCHTE_HOEHE_FERN = 7;
const FEUCHTE_HOEHE_GEWICHT = 0.85; // V6 (Look-Finale, 3): 0.6→0.85 — bit-identischer Spiegel von AnazhRealm.FEUCHTE.hoeheGewicht (das FEUCHTE-DACH gehoben)

// `fussM` (optional, die Ferne): die Kante der Fläche, für die der Punkt steht — jedes Fluss-Band trägt sein Mittel über sie
// (`flussAbdruck`, Mirror `_feuchteAt`).
function feuchteAt(x, z, surfY, fussM) {
    if (state.genVersion < 2) return 0;
    const ab = fussM > 0 ? flussAbdruck(x, z, fussM) : null;
    let fluss = 0;
    if (ab) {
        for (let i = 0; i < ab.n; i++) {
            const m = kastenMittel(stammFeuchte, ab.dist[i], fussM, Math.max(1, ab.hw[i]), FEUCHTE_FLUSS_REICHWEITE);
            if (m > fluss) fluss = m;
        }
    } else {
        const r = hydroDistAt(x, z);
        if (Number.isFinite(r.dist)) {
            const inner = Math.max(1, r.halfW);
            const outer = inner + FEUCHTE_FLUSS_REICHWEITE;
            const t = Math.max(0, Math.min(1, (outer - r.dist) / (outer - inner)));
            fluss = t * t * (3 - 2 * t);
        }
    }
    let hoehe = 0;
    if (Number.isFinite(surfY)) {
        const uf = { see: 0, fluss: null, ufer: 0 };
        waterLevelAt(x, z, uf);
        const band = (above) => {
            const t = Math.max(0, Math.min(1, (FEUCHTE_HOEHE_FERN - above) / (FEUCHTE_HOEHE_FERN - FEUCHTE_HOEHE_NAH)));
            return t * t * (3 - 2 * t) * FEUCHTE_HOEHE_GEWICHT;
        };
        hoehe = band(surfY - uf.see);
        if (ab) for (let i = 0; i < ab.n; i++) hoehe = Math.max(hoehe, ab.mu[i] * band(surfY - ab.sp[i]));
        else if (uf.fluss !== null) hoehe = Math.max(hoehe, uf.ufer * band(surfY - uf.fluss));
    }
    return Math.max(0, Math.min(1, Math.max(fluss, hoehe)));
}

// V18.230 (Ω-OPSIS Säule II Ω-O6) — das PFAD-FELD, Worker-Spiegel (bit-identisch
// zum Main _pathFieldAt): die Fluss-Bänke als getrampelte Erde.
// `fussM` (optional, die Ferne): die Bank trägt ihr Mittel über die Fläche des Punkts (`flussAbdruck`), je Bezug (Mirror).
function pathFieldAt(x, z, surfY, fussM) {
    if (state.genVersion < 2) return 0;
    const bankW = 4.5;
    if (fussM > 0 && Number.isFinite(surfY)) {
        const ab = flussAbdruck(x, z, fussM);
        if (!ab.n) return 0;
        const niedrigF = (above) => (above < 0 || above > 5 ? 0 : 1);
        const ufF = { see: 0, fluss: null, ufer: 0 };
        waterLevelAt(x, z, ufF);
        const nSee = niedrigF(surfY - ufF.see);
        let p = 0;
        for (let i = 0; i < ab.n; i++) {
            const innerF = Math.max(1, ab.hw[i]);
            const mSee = nSee ? kastenMittel(stammPfad, ab.dist[i], fussM, innerF, bankW) * nSee : 0;
            const mFluss = niedrigF(surfY - ab.sp[i])
                ? kastenMittel(stammPfadUfer, ab.dist[i], fussM, innerF, bankW, ab.hw[i], ab.kappa[i])
                : 0;
            p = Math.max(p, mSee, mFluss);
        }
        return p;
    }
    const r = hydroDistAt(x, z);
    if (!Number.isFinite(r.dist)) return 0;
    const inner = Math.max(1, r.halfW);
    const d = r.dist - inner;
    if (d < 0 || d > bankW) return 0;
    const band = 1 - d / bankW;
    if (!Number.isFinite(surfY)) return band * band;
    const uf = { see: 0, fluss: null, ufer: 0 };
    waterLevelAt(x, z, uf);
    const niedrig = (above) => (above < 0 || above > 5 ? 0 : 1);
    let w = niedrig(surfY - uf.see);
    if (uf.fluss !== null) w = Math.max(w, uf.ufer * niedrig(surfY - uf.fluss));
    return band * band * w;
}

// B1 (V18.345) — Mirror von `_caColumnScan`: scannt eine Zell-Spalte top-down nach
// Flood-/Live-/Solid-Dach. `level` ist im Worker-Streaming-Pfad immer null (CA-frei =
// nur Flood + Solid) — der wantLive-Zweig läuft nie, bleibt aber 1:1 für die bit-Parität.
function caColumnScan(cells, level, colBase, dimSq, dimY) {
    const WATER = CELL_STATE.WATER;
    const SOLID = CELL_STATE.SOLID;
    const wantLive = !!level;
    let floodTopJ = -1,
        liveTopJ = -1,
        liveFrac = 0,
        solidTopJ = -1;
    for (let j = dimY - 1; j >= 0; j--) {
        const idx = colBase + j * dimSq;
        const c = cells[idx];
        if (floodTopJ < 0 && c === WATER) floodTopJ = j;
        if (solidTopJ < 0 && c === SOLID) solidTopJ = j;
        if (wantLive && liveTopJ < 0 && c !== SOLID && level[idx] > 0.5) {
            liveTopJ = j;
            liveFrac = level[idx];
        }
        if (floodTopJ >= 0 && solidTopJ >= 0 && (!wantLive || liveTopJ >= 0)) break;
    }
    return { floodTopJ, liveTopJ, liveFrac, solidTopJ };
}

// B1 (V18.345) — DER WASSER-SHEET-WORKER-MIRROR: bit-identischer Spiegel von Main
// `_computeWaterSheetData` (Stamm). Die EINE pure-typed-array-Mathematik des
// Zell-Oberkanten-Sheets — `ctx.getCells(ncx,ncz)` liest den gesendeten 3×3-Zell-Block,
// `ctx.getDach` ist im Streaming-Pfad immer undefined (dachlos → nur Flood). Liefert
// plain Arrays {positions, indices, aFlow, aWave, aDepth, aSlope} oder null. MUSS Zeile
// für Zeile mit dem Main wandern (diag-worker-watersheet, maxDiff 0). Substitutionen vs
// Main: this._voxelChunkConfig→voxelChunkConfig, this.state.terrainBaseHeight→state.baseHeight,
// this._caColumnScan→caColumnScan, this._atlasWaterLevelAt→atlasWaterLevelAt,
// this._hydroRiverAt→hydroRiverAt, this._hydrosphereLakeAt→hydrosphereLakeAt,
// AnazhRealm.CELL_STATE→CELL_STATE. Die Mathe ist character-identisch.
function buildWaterSheetGeometry(cx, cz, ctx) {
    const cfg0 = voxelChunkConfig(0);
    const dim = cfg0.dim,
        dimY = cfg0.dimY,
        step = cfg0.step,
        span = cfg0.span;
    const ox = cx * span;
    const oz = cz * span;
    const oy = kachelOy(cx, cz, cfg0);
    const dimSq = dim * dim;
    const waterLevel = typeof state.waterLevel === "number" ? state.waterLevel : 0;
    const SMOOTH_PASSES = ctx.smoothPasses;
    const PAD = SMOOTH_PASSES + 1;
    const GW = dim + 2 * PAD;
    const topG = new Float64Array(GW * GW).fill(NaN);
    const solidG = new Float64Array(GW * GW);
    const depthG = new Float64Array(GW * GW);
    // RUHENDES Wasser je Spalte (Mirror): das Dach IST der Spiegel des Gesetzes — die Vertices tragen ihn an ihrem Ort.
    const ruhG = new Uint8Array(GW * GW);
    for (let ck = -PAD; ck < dim + PAD; ck++) {
        for (let ci = -PAD; ci < dim + PAD; ci++) {
            const gi = ci + PAD + (ck + PAD) * GW;
            let ncx = cx,
                ncz = cz,
                li = ci,
                lk = ck;
            if (li < 0) {
                ncx -= 1;
                li += dim;
            } else if (li >= dim) {
                ncx += 1;
                li -= dim;
            }
            if (lk < 0) {
                ncz -= 1;
                lk += dim;
            } else if (lk >= dim) {
                ncz += 1;
                lk -= dim;
            }
            let src = ctx.getCells(cx, cz);
            let srcCX = cx,
                srcCZ = cz;
            let dryFallback = false;
            if (ncx !== cx || ncz !== cz) {
                const nb = ctx.getCells(ncx, ncz);
                if (nb) {
                    src = nb;
                    srcCX = ncx;
                    srcCZ = ncz;
                } else {
                    li = Math.max(0, Math.min(dim - 1, ci));
                    lk = Math.max(0, Math.min(dim - 1, ck));
                    src = ctx.getCells(cx, cz);
                    srcCX = cx;
                    srcCZ = cz;
                    dryFallback = true;
                }
            }
            // Flood + Boden aus den Zellen, das Live-Dach aus dem gezeichneten Dach (Mirror; im Worker dachlos).
            const dach = ctx.getDach(srcCX, srcCZ);
            const sc = caColumnScan(src, null, li + lk * dim, dimSq, dimY);
            const live = dach ? dach[li + lk * dim] : -1;
            solidG[gi] = sc.solidTopJ >= 0 ? oy + sc.solidTopJ * step : oy;
            if (dryFallback) continue;
            if (sc.floodTopJ < 0) {
                if (dach && live >= 0) {
                    // V18.377 — depthG global als kontinuierliche Tiefe (tops − geglättetes Bett).
                    topG[gi] = oy + live * step;
                }
                continue;
            }
            // die geleerte Spalte ist trocken (Mirror K37; Doku im Main)
            if (dach && live < 0) continue;
            const faceY = oy + (sc.floodTopJ + 1) * step;
            const wx = ox + (ci + 0.5) * step;
            const wz = oz + (ck + 0.5) * step;
            // Mirror: das Ufer-Urteil liest die Unterkante der obersten festen Zelle, gefragt an Mitte und vier Ecken (Doku im Main)
            let L = atlasWaterLevelAt(wx, wz, solidG[gi]);
            for (let e = 0; e < 4; e++) {
                const le = atlasWaterLevelAt(ox + (ci + (e & 1)) * step, oz + (ck + (e >> 1)) * step, solidG[gi]);
                if (le > L) L = le;
            }
            if (L === -Infinity) L = schnittSpiegel(wx, wz, step); // die Flut des Schnitts (Mirror F3)
            // die Deck-Zelle (4b): bis zur Unterkante der Zelle unter dem Dach (Doku im Main)
            let top = L > -Infinity ? Math.max(faceY - 2 * step, Math.min(faceY + step, L)) : faceY;
            let ruht = L > -Infinity && top === L;
            if (dach) {
                const floodRel = (sc.floodTopJ + 1) * step;
                let d = live * step - floodRel; // live ≥ 0 (Doku im Main)
                if (d > -0.05 && d < 0.05) d = 0;
                if (d !== 0) ruht = false;
                top += Math.max(-14, Math.min(4, d));
            }
            topG[gi] = top;
            ruhG[gi] = ruht ? 1 : 0;
            // depthG (aDepth) wird GLOBAL als kontinuierliche Tiefe gesetzt (V18.377, s.u.).
        }
    }
    const SOLID_CS = CELL_STATE.SOLID;
    for (let ck = -PAD; ck < dim + PAD; ck++) {
        for (let ci = -PAD; ci < dim + PAD; ci++) {
            const gi = ci + PAD + (ck + PAD) * GW;
            if (!Number.isNaN(topG[gi])) continue;
            let nbTop = -Infinity;
            if (ci + 1 < dim + PAD) {
                const v = topG[gi + 1];
                if (!Number.isNaN(v) && v > nbTop) nbTop = v;
            }
            if (ci - 1 >= -PAD) {
                const v = topG[gi - 1];
                if (!Number.isNaN(v) && v > nbTop) nbTop = v;
            }
            if (ck + 1 < dim + PAD) {
                const v = topG[gi + GW];
                if (!Number.isNaN(v) && v > nbTop) nbTop = v;
            }
            if (ck - 1 >= -PAD) {
                const v = topG[gi - GW];
                if (!Number.isNaN(v) && v > nbTop) nbTop = v;
            }
            if (nbTop === -Infinity) continue;
            let ncx = cx,
                ncz = cz,
                li = ci,
                lk = ck;
            if (li < 0) {
                ncx -= 1;
                li += dim;
            } else if (li >= dim) {
                ncx += 1;
                li -= dim;
            }
            if (lk < 0) {
                ncz -= 1;
                lk += dim;
            } else if (lk >= dim) {
                ncz += 1;
                lk -= dim;
            }
            let src = ctx.getCells(cx, cz);
            if (ncx !== cx || ncz !== cz) {
                const nb = ctx.getCells(ncx, ncz);
                if (nb) src = nb;
                else {
                    li = Math.max(0, Math.min(dim - 1, ci));
                    lk = Math.max(0, Math.min(dim - 1, ck));
                    src = ctx.getCells(cx, cz);
                }
            }
            const colBase = li + lk * dim;
            const fromJ = Math.min(dimY - 1, Math.floor((nbTop - oy) / step) + 1);
            let gj = -1;
            for (let j = fromJ; j >= 0; j--) {
                if (src[colBase + j * dimSq] === SOLID_CS) {
                    gj = j;
                    break;
                }
            }
            solidG[gi] = gj >= 0 ? oy + gj * step : oy;
        }
    }
    // V18.475 — DAS HÖHEN-GATE DES DACH-BLURS (Mirror zu `_computeWaterSheetData`,
    // Herleitung dort): ein Nachbar zählt nur bei |top_nb − top_roh| ≤ K·step (K=2) —
    // der Blur mittelt keine Plateau- und Tal-Dächer mehr über die Klippe (Phantom-
    // Wasserfälle). ROH gegen ROH = pass-invariant + naht-symmetrisch. Byte-identisch.
    const BLUR_GATE = step * 2;
    const topRawG = Float64Array.from(topG);
    let cur = topG;
    let buf = new Float64Array(GW * GW);
    for (let pass = 0; pass < SMOOTH_PASSES; pass++) {
        buf.fill(NaN);
        for (let g = 0; g < GW * GW; g++) {
            if (Number.isNaN(cur[g])) continue;
            const gx = g % GW;
            const gz = (g / GW) | 0;
            let sum = 0;
            let n = 0;
            for (let dz2 = -1; dz2 <= 1; dz2++) {
                for (let dx2 = -1; dx2 <= 1; dx2++) {
                    const nx = gx + dx2;
                    const nz = gz + dz2;
                    if (nx < 0 || nz < 0 || nx >= GW || nz >= GW) continue;
                    const ng = nx + nz * GW;
                    const v = cur[ng];
                    if (!Number.isNaN(v)) {
                        // V18.475 — das Höhen-Gate (s.o.): nur Dächer derselben Etage.
                        if (Math.abs(topRawG[ng] - topRawG[g]) > BLUR_GATE) continue;
                        sum += v;
                        n++;
                    }
                }
            }
            buf[g] = sum / n;
        }
        const t = cur;
        cur = buf;
        buf = t;
    }
    const tops = cur;
    const colTop = (ci, ck) => tops[ci + PAD + (ck + PAD) * GW];
    const colWet = (ci, ck) => !Number.isNaN(colTop(ci, ck));
    const slopeG = new Float32Array(GW * GW);
    for (let gz = 1; gz < GW - 1; gz++) {
        for (let gx = 1; gx < GW - 1; gx++) {
            const g = gx + gz * GW;
            const t0 = tops[g];
            if (Number.isNaN(t0)) continue;
            let mx = 0;
            for (const nb of [g - 1, g + 1, g - GW, g + GW]) {
                const tn = tops[nb];
                let d = 0;
                if (!Number.isNaN(tn)) d = Math.abs(t0 - tn) / step;
                else if (solidG[nb] < t0 - 3) d = Math.min(4, (t0 - solidG[nb]) / step);
                if (d > mx) mx = d;
            }
            slopeG[g] = mx;
        }
    }
    // V18.375 — DIE NAHT-WURZEL: aDepth + aSlope geglättet (Mirror zu `_computeWaterSheetData`).
    // `tops` (Position) war geglättet, aber depthG/slopeG (die Amplituden-Treiber rippleAmt/
    // whitewater) blieben roh per-Zelle → sprangen am steilen Lauf + an der Chunk-Grenze = das
    // konzentrische Naht-Muster. Wet-only Box-Blur über das padded GW-Grid (reicht über die Grenze
    // → beide Nachbarn rechnen am Rand denselben Wert = naht-frei). Byte-identisch zum Main.
    // V18.378 — Pass-Zahl ≤ SMOOTH_PASSES (passt exakt in den PAD wie `tops`; +1 reichte 1 Zelle
    // über den Pad → asymmetrische Rand-Trunkierung → die gemessene 8,4-cm-aDepth-Naht).
    const _smoothWetAttr = (arr, passes = SMOOTH_PASSES) => {
        const out = new Float64Array(GW * GW);
        for (let pass = 0; pass < passes; pass++) {
            for (let g = 0; g < GW * GW; g++) {
                if (Number.isNaN(tops[g])) {
                    out[g] = arr[g];
                    continue;
                }
                const gx = g % GW;
                const gz = (g / GW) | 0;
                let sum = 0;
                let nn = 0;
                for (let dz2 = -1; dz2 <= 1; dz2++) {
                    for (let dx2 = -1; dx2 <= 1; dx2++) {
                        const nx = gx + dx2;
                        const nz = gz + dz2;
                        if (nx < 0 || nz < 0 || nx >= GW || nz >= GW) continue;
                        const ng = nx + nz * GW;
                        if (Number.isNaN(tops[ng])) continue;
                        // V18.475 — dasselbe HÖHEN-GATE wie der tops-Blur (Mirror):
                        // Bett/Slope/Flow bluten nicht über die Klippe.
                        if (Math.abs(topRawG[ng] - topRawG[g]) > BLUR_GATE) continue;
                        sum += arr[ng];
                        nn++;
                    }
                }
                out[g] = nn > 0 ? sum / nn : arr[g];
            }
            for (let g = 0; g < GW * GW; g++) arr[g] = out[g];
        }
    };
    // V18.377 — KONTINUIERLICHE TIEFE (Mirror zu _computeWaterSheetData): depth = kontinuierliche
    // Oberfläche (tops) − kontinuierliches Bett (solidG mit demselben wet-only Box-Blur geglättet)
    // statt der zell-quantisierten (floodTopJ−solidTopJ)·step → der Shader blendet die Tiefen-Farbe
    // weich über die ganze Breite statt in „drei Linien". Byte-identisch zum Main.
    // V18.378 — die WAHRE Dicke: Bett-OBERFLÄCHE = solidG + step; KEINE zweite Glättung der
    // Differenz (smooth−smooth ist naht-exakt; ein Blur darüber überschritte den Pad — die Naht).
    const bedG = new Float64Array(GW * GW);
    for (let g = 0; g < GW * GW; g++) bedG[g] = solidG[g] + step;
    _smoothWetAttr(bedG);
    for (let g = 0; g < GW * GW; g++) depthG[g] = Number.isNaN(tops[g]) ? 0 : Math.max(0, tops[g] - bedG[g]);
    // V18.378 — slope ist eine ABLEITUNG (tops ±1) → ein Pass weniger hält den Kegel im PAD.
    const slopeGS = new Float64Array(GW * GW);
    for (let g = 0; g < GW * GW; g++) slopeGS[g] = slopeG[g];
    _smoothWetAttr(slopeGS, Math.max(0, SMOOTH_PASSES - 1));
    for (let g = 0; g < GW * GW; g++) slopeG[g] = slopeGS[g];
    // V18.379 — die Strömung als geglättetes Spalten-Feld (Mirror zu _computeWaterSheetData):
    // ein Feld-Sample pro Spalte + wet-only Box-Blur statt 9 roher Samples pro Vertex → kein
    // Regime-Patchwork (riverness/flowMix lasen das Rauschen), naht-exakt per PAD-Mathe.
    const flowXG = new Float64Array(GW * GW);
    const flowZG = new Float64Array(GW * GW);
    for (let gz = 0; gz < GW; gz++) {
        for (let gx = 0; gx < GW; gx++) {
            const g = gx + gz * GW;
            if (Number.isNaN(tops[g])) continue; // Strömung lebt auf dem WASSER (Anker 0)
            const wxc = ox + (gx - PAD + 0.5) * step;
            const wzc = oz + (gz - PAD + 0.5) * step;
            const rv = hydroRiverAt(wxc, wzc);
            if (rv && (rv.flowX || rv.flowZ)) {
                const m = Math.hypot(rv.flowX, rv.flowZ) || 1;
                flowXG[g] = rv.flowX / m;
                flowZG[g] = rv.flowZ / m;
            }
        }
    }
    _smoothWetAttr(flowXG);
    _smoothWetAttr(flowZG);
    const NV = dim + 1;
    // Mirror: die Merkmale der Ecke aus der EINEN Liste (gelaende-core `WASSER_ECKE`, A250); aMeer ist das Gewicht des Meers
    // je Vertex (`atlasSpiegel` aus.meer), die Ruhe-Höhe unten
    const ECKE = G.wasserEckeNeu();
    const { positions, aDepth, aMeer } = ECKE;
    const indices = [];
    const MEER = {};
    const vmap = new Int32Array(NV * NV).fill(-1);
    const vertIsAnchor = [];
    // V18.375 — Vertex-Jitter gegen das Gitter-Moiré (Mirror zu `_computeWaterSheetData`): das
    // regelmäßige Wasser-Vertex-Gitter aliast am grazing-Blick; ein welt-deterministischer, steigungs-
    // skalierter horizontaler Versatz bricht das Raster (kein Moiré mehr). Naht-sicher (globaler Index),
    // byte-identisch zum Main (Math.imul/>>>0).
    const _jhash = (a, b) => {
        let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296 - 0.5;
    };
    const _jitAmp = step * 0.6;
    const addVert = (i, k) => {
        const vi = i + k * NV;
        if (vmap[vi] >= 0) return vmap[vi];
        const wx = ox + i * step;
        const wz = oz + k * step;
        let sum = 0;
        let n = 0;
        let rohMin = Infinity;
        let rohMax = -Infinity;
        let ruht = true;
        let dsum = 0;
        let sfx = 0;
        let sfz = 0;
        let slopeMax = 0;
        let anchor = Infinity;
        for (const [aci, ack] of [
            [i - 1, k - 1],
            [i, k - 1],
            [i - 1, k],
            [i, k],
        ]) {
            const gi2 = aci + PAD + (ack + PAD) * GW;
            const v = colTop(aci, ack);
            if (!Number.isNaN(v)) {
                sum += v;
                n++;
                if (topRawG[gi2] < rohMin) rohMin = topRawG[gi2];
                if (topRawG[gi2] > rohMax) rohMax = topRawG[gi2];
                if (!ruhG[gi2]) ruht = false;
                dsum += depthG[gi2];
                sfx += flowXG[gi2];
                sfz += flowZG[gi2];
                if (slopeG[gi2] > slopeMax) slopeMax = slopeG[gi2];
            }
            const sv = solidG[gi2];
            if (sv < anchor) anchor = sv;
        }
        // V18.375 — UNIFORMER Jitter (keine Steigungs-Skala, Mirror zu _computeWaterSheetData): die
        // per-Chunk-`slopeMax`-Skala wich am Rand minimal ab → horizontaler Riss = der vertikale
        // Streifen. Uniform → Rand-Vertices fallen exakt zusammen; horizontaler Jitter auf flachem
        // Wasser unsichtbar, nur steiles Wasser wird ent-gittert.
        const _jdir = _jhash(cx * dim + i, cz * dim + k) * _jitAmp;
        const _jdir2 = _jhash(cz * dim + k + 8191, cx * dim + i + 131071) * _jitAmp;
        // Mirror: ruhendes Wasser trägt den Spiegel des Gesetzes am Ort des Vertex, gehalten zwischen die rohen Dächer
        let surfY = anchor - 0.5;
        let meer = 0;
        if (n > 0 && ruht) {
            const Lv = atlasWaterLevelAt(wx + _jdir, wz + _jdir2, Infinity, MEER);
            const Lq = Lv > -Infinity ? Lv : hydroSpiegelQuer(wx + _jdir, wz + _jdir2);
            surfY = Lq > -Infinity ? Math.max(rohMin, Math.min(rohMax, Lq)) : rohMax;
            meer = Lv > -Infinity && MEER.meer === 1 && surfY === Lq ? 1 : 0;
        } else if (n > 0) surfY = sum / n;
        const depthM = n > 0 ? dsum / n : 0;
        const id = positions.length / 3;
        vertIsAnchor[id] = n === 0;
        // aFlow (V18.379) — Mittel der 4 geglätteten Nachbar-Spalten (sfx/sfz im wet-Loop).
        const flowN = n > 0 ? n : 1;
        const avFx = sfx / flowN;
        const avFz = sfz / flowN;
        // die Ecke schreibt das EINE Gesetz der Wasser-Haut (gelaende-core `wasserEcke`, A245) — Welt und Spiegel des Laufs
        G.wasserEcke(
            ECKE,
            state,
            waterLevel,
            wx + _jdir,
            surfY,
            wz + _jdir2,
            wx,
            wz,
            avFx,
            avFz,
            depthM,
            n > 0 ? slopeMax : 0,
            meer,
            n > 0,
            hydrosphereLakeAt
        );
        vmap[vi] = id;
        return id;
    };
    const VERT_SPLIT = step * 3;
    const dupVert = (srcId, nx, ny, nz, slopeOverride, meer) => {
        const id = positions.length / 3;
        positions.push(nx, ny, nz);
        G.wasserEckeKopie(ECKE, srcId, { aSlope: slopeOverride, aMeer: meer });
        return id;
    };
    for (let k = 0; k < dim; k++) {
        for (let i = 0; i < dim; i++) {
            if (!(colWet(i, k) || colWet(i - 1, k) || colWet(i + 1, k) || colWet(i, k - 1) || colWet(i, k + 1)))
                continue;
            const v00 = addVert(i, k);
            const v10 = addVert(i + 1, k);
            const v01 = addVert(i, k + 1);
            const v11 = addVert(i + 1, k + 1);
            const y00 = positions[v00 * 3 + 1];
            const y10 = positions[v10 * 3 + 1];
            const y01 = positions[v01 * 3 + 1];
            const y11 = positions[v11 * 3 + 1];
            const hi = Math.max(y00, y10, y01, y11);
            const lo = Math.min(y00, y10, y01, y11);
            const anyAnchor = vertIsAnchor[v00] || vertIsAnchor[v10] || vertIsAnchor[v01] || vertIsAnchor[v11];
            if (anyAnchor || hi - lo <= VERT_SPLIT) {
                indices.push(v00, v10, v01, v11, v01, v10);
                continue;
            }
            const dX = Math.abs((y00 + y01) / 2 - (y10 + y11) / 2);
            const dZ = Math.abs((y00 + y10) / 2 - (y01 + y11) / 2);
            let hiA, hiB, loA, loB;
            if (dX >= dZ) {
                if ((y00 + y01) / 2 >= (y10 + y11) / 2) {
                    hiA = v00;
                    hiB = v01;
                    loA = v10;
                    loB = v11;
                } else {
                    hiA = v10;
                    hiB = v11;
                    loA = v00;
                    loB = v01;
                }
            } else if ((y00 + y10) / 2 >= (y01 + y11) / 2) {
                hiA = v00;
                hiB = v10;
                loA = v01;
                loB = v11;
            } else {
                hiA = v01;
                hiB = v11;
                loA = v00;
                loB = v10;
            }
            const lipY = (positions[hiA * 3 + 1] + positions[hiB * 3 + 1]) / 2;
            const lipMeer = aMeer[hiA] && aMeer[hiB] ? 1 : 0;
            const dA = dupVert(loA, positions[loA * 3], lipY, positions[loA * 3 + 2], undefined, lipMeer);
            const dB = dupVert(loB, positions[loB * 3], lipY, positions[loB * 3 + 2], undefined, lipMeer);
            const rep = (v) => (v === loA ? dA : v === loB ? dB : v);
            indices.push(rep(v00), rep(v10), rep(v01), rep(v11), rep(v01), rep(v10));
            const cA = dupVert(loA, positions[loA * 3], lipY, positions[loA * 3 + 2], 4, lipMeer);
            const cB = dupVert(loB, positions[loB * 3], lipY, positions[loB * 3 + 2], 4, lipMeer);
            const fA = dupVert(loA, positions[loA * 3], positions[loA * 3 + 1], positions[loA * 3 + 2], 4, aMeer[loA]);
            const fB = dupVert(loB, positions[loB * 3], positions[loB * 3 + 1], positions[loB * 3 + 2], 4, aMeer[loB]);
            indices.push(cA, fA, cB, fB, cB, fA);
            indices.push(cB, fB, cA, fA, cA, fB);
        }
    }
    if (indices.length === 0) return null;
    const hubBau = G.gezeitHub(state);
    for (let v = 0; v < aMeer.length; v++)
        if (aMeer[v]) {
            positions[3 * v + 1] -= hubBau;
            aDepth[v] -= hubBau;
        }
    return Object.assign(ECKE, { indices });
}

// =============================================================================
// Surface-Nets-Meshing (Mirror der `_voxelChunkGeometry`-Subroutinen)
// =============================================================================

const EDGES = [
    [0, 1],
    [0, 2],
    [0, 4],
    [1, 3],
    [1, 5],
    [2, 3],
    [2, 6],
    [3, 7],
    [4, 5],
    [4, 6],
    [5, 7],
    [6, 7],
];

// T3 (Terrain-Kohärenz-Plan §4 — Manifold Dual Contouring): die Schärfe-Regler. MÜSSEN
// bit-identisch zu `AnazhRealm.DC_LAMBDA`/`DC_SHARP_MOVE2` (Main) sein — Determinismus-Wand:
// Worker- + Main-gebaute Chunks teilen den Seed → ihre Boundary-Vertices müssen koinzident
// bleiben (V9.42-b). Bei einer Änderung BEIDE Stellen gleichschalten.
const DC_LAMBDA = 0.1;
const DC_SHARP_MOVE2 = 0.04;

function extractSurfaceVertices(density, ox, oy, oz, dimX, dimY, dimZ, step) {
    const Nx = dimX + 1;
    const Ny = dimY + 1;
    const gi = (i, j, k) => i + j * Nx + k * Nx * Ny;
    const ci = (i, j, k) => i + j * dimX + k * dimX * dimY;
    const solid = (v) => v > 0;
    const cellVert = new Int32Array(dimX * dimY * dimZ).fill(-1);
    const positions = [];
    const vertCells = [];
    const sharp = []; // T3 — pro Vertex: 1, wenn das QEF eine echte FEATURE-Ecke fand
    const LAMBDA = DC_LAMBDA;
    for (let k = 0; k < dimZ; k++) {
        for (let j = 0; j < dimY; j++) {
            for (let i = 0; i < dimX; i++) {
                const corner = new Array(8);
                let mask = 0;
                for (let c = 0; c < 8; c++) {
                    const cx = i + (c & 1);
                    const cy = j + ((c >> 1) & 1);
                    const cz = k + ((c >> 2) & 1);
                    corner[c] = density[gi(cx, cy, cz)];
                    if (solid(corner[c])) mask |= 1 << c;
                }
                if (mask === 0 || mask === 0xff) continue;
                // Mass-Point + QEF-Akkumulation (Dual Contouring) — identisch zum Main-Mirror.
                let vx = 0;
                let vy = 0;
                let vz = 0;
                let count = 0;
                let a00 = 0,
                    a01 = 0,
                    a02 = 0,
                    a11 = 0,
                    a12 = 0,
                    a22 = 0;
                let b0 = 0,
                    b1 = 0,
                    b2 = 0;
                for (const [a, b] of EDGES) {
                    if (solid(corner[a]) === solid(corner[b])) continue;
                    const da = corner[a];
                    const db = corner[b];
                    const denom = da - db;
                    const t = Math.abs(denom) > 1e-9 ? da / denom : 0.5;
                    const ax = a & 1;
                    const ay = (a >> 1) & 1;
                    const az = (a >> 2) & 1;
                    const bx = b & 1;
                    const by = (b >> 1) & 1;
                    const bz = (b >> 2) & 1;
                    const px = ax + (bx - ax) * t;
                    const py = ay + (by - ay) * t;
                    const pz = az + (bz - az) * t;
                    vx += px;
                    vy += py;
                    vz += pz;
                    count++;
                    let gx =
                        (corner[1] - corner[0]) * (1 - py) * (1 - pz) +
                        (corner[3] - corner[2]) * py * (1 - pz) +
                        (corner[5] - corner[4]) * (1 - py) * pz +
                        (corner[7] - corner[6]) * py * pz;
                    let gy =
                        (corner[2] - corner[0]) * (1 - px) * (1 - pz) +
                        (corner[3] - corner[1]) * px * (1 - pz) +
                        (corner[6] - corner[4]) * (1 - px) * pz +
                        (corner[7] - corner[5]) * px * pz;
                    let gz =
                        (corner[4] - corner[0]) * (1 - px) * (1 - py) +
                        (corner[5] - corner[1]) * px * (1 - py) +
                        (corner[6] - corner[2]) * (1 - px) * py +
                        (corner[7] - corner[3]) * px * py;
                    const glen = Math.sqrt(gx * gx + gy * gy + gz * gz);
                    if (glen < 1e-9) continue;
                    gx /= glen;
                    gy /= glen;
                    gz /= glen;
                    const d = gx * px + gy * py + gz * pz;
                    a00 += gx * gx;
                    a01 += gx * gy;
                    a02 += gx * gz;
                    a11 += gy * gy;
                    a12 += gy * gz;
                    a22 += gz * gz;
                    b0 += gx * d;
                    b1 += gy * d;
                    b2 += gz * d;
                }
                if (count === 0) continue;
                const s = 1 / count;
                const cx = vx * s,
                    cy = vy * s,
                    cz = vz * s;
                a00 += LAMBDA;
                a11 += LAMBDA;
                a22 += LAMBDA;
                b0 += LAMBDA * cx;
                b1 += LAMBDA * cy;
                b2 += LAMBDA * cz;
                let fx = cx,
                    fy = cy,
                    fz = cz,
                    isSharp = 0;
                const det =
                    a00 * (a11 * a22 - a12 * a12) - a01 * (a01 * a22 - a12 * a02) + a02 * (a01 * a12 - a11 * a02);
                if (Math.abs(det) > 1e-9) {
                    const inv = 1 / det;
                    const m00 = a11 * a22 - a12 * a12,
                        m01 = a02 * a12 - a01 * a22,
                        m02 = a01 * a12 - a02 * a11;
                    const m11 = a00 * a22 - a02 * a02,
                        m12 = a01 * a02 - a00 * a12;
                    const m22 = a00 * a11 - a01 * a01;
                    fx = (m00 * b0 + m01 * b1 + m02 * b2) * inv;
                    fy = (m01 * b0 + m11 * b1 + m12 * b2) * inv;
                    fz = (m02 * b0 + m12 * b1 + m22 * b2) * inv;
                    if (fx < 0) fx = 0;
                    else if (fx > 1) fx = 1;
                    if (fy < 0) fy = 0;
                    else if (fy > 1) fy = 1;
                    if (fz < 0) fz = 0;
                    else if (fz > 1) fz = 1;
                    const dxm = fx - cx,
                        dym = fy - cy,
                        dzm = fz - cz;
                    if (dxm * dxm + dym * dym + dzm * dzm > DC_SHARP_MOVE2) isSharp = 1;
                }
                cellVert[ci(i, j, k)] = positions.length / 3;
                vertCells.push(i, j, k);
                sharp.push(isSharp);
                positions.push(ox + (i + fx) * step, oy + (j + fy) * step, oz + (k + fz) * step);
            }
        }
    }
    return { positions, vertCells, cellVert, sharp };
}

// Mit `lab` (Höhlen-Zelle je Gitter-Punkt, `hoehlenGraph`) trägt `triZelle` je Dreieck die Zelle des Luft-Endes seiner
// Kante (−1: Himmels-Luft) — identisch zum Main (`_voxelEmitQuadIndices`).
function emitQuadIndices(density, cellVert, dimX, dimY, dimZ, lab = null, triZelle = null) {
    const Nx = dimX + 1;
    const Ny = dimY + 1;
    const gi = (i, j, k) => i + j * Nx + k * Nx * Ny;
    const ci = (i, j, k) => i + j * dimX + k * dimX * dimY;
    const solid = (v) => v > 0;
    const cv = (i, j, k) => {
        if (i < 0 || j < 0 || k < 0 || i >= dimX || j >= dimY || k >= dimZ) return -1;
        return cellVert[ci(i, j, k)];
    };
    const indices = [];
    const quad = (a, b, c, d, parity, zelle) => {
        if (a < 0 || b < 0 || c < 0 || d < 0) return;
        if (parity & 1) {
            indices.push(a, b, d, b, c, d);
        } else {
            indices.push(a, b, c, a, c, d);
        }
        if (triZelle) triZelle.push(zelle, zelle);
    };
    const luft = (p0, p1, s0) => (lab ? lab[s0 ? p1 : p0] : -1);
    for (let k = 0; k <= dimZ; k++) {
        for (let j = 0; j <= dimY; j++) {
            for (let i = 0; i <= dimX; i++) {
                const p0 = gi(i, j, k);
                const s0 = solid(density[p0]);
                const parity = (i + j + k) & 1;
                if (i < dimX && j > 0 && k > 0 && s0 !== solid(density[gi(i + 1, j, k)])) {
                    quad(
                        cv(i, j - 1, k - 1),
                        cv(i, j, k - 1),
                        cv(i, j, k),
                        cv(i, j - 1, k),
                        parity,
                        luft(p0, gi(i + 1, j, k), s0)
                    );
                }
                if (j < dimY && i > 0 && k > 0 && s0 !== solid(density[gi(i, j + 1, k)])) {
                    quad(
                        cv(i - 1, j, k - 1),
                        cv(i, j, k - 1),
                        cv(i, j, k),
                        cv(i - 1, j, k),
                        parity,
                        luft(p0, gi(i, j + 1, k), s0)
                    );
                }
                if (k < dimZ && i > 0 && j > 0 && s0 !== solid(density[gi(i, j, k + 1)])) {
                    quad(
                        cv(i - 1, j - 1, k),
                        cv(i, j - 1, k),
                        cv(i, j, k),
                        cv(i - 1, j, k),
                        parity,
                        luft(p0, gi(i, j, k + 1), s0)
                    );
                }
            }
        }
    }
    return indices;
}

// DIE HÖHLEN-SCHICHT (Welle 7) — Spiegel von `_voxelHoehlenGraph` (MUSS bit-identisch): Himmels-Luft über der obersten
// festen Ecke ihrer Spalte, Höhlen-Luft darunter; Zelle = Höhlen-Luft-Komponente je Chunk-Teil (Zelle 0 = die
// versiegelten), Mündung = Höhlen-Luft waagerecht neben Himmels-Luft, Portal = 6-Nachbarn verschiedener Zellen, Rand-Band =
// bis einen Schritt jenseits der Chunk-Kante.
function hoehlenGraph(density, ox, oy, oz, dimX, dimY, dimZ, step) {
    const Nx = dimX + 1;
    const Ny = dimY + 1;
    const Nz = dimZ + 1;
    const NxNy = Nx * Ny;
    const N = NxNy * Nz;
    const top = new Int32Array(Nx * Nz).fill(-1);
    for (let k = 0; k < Nz; k++)
        for (let i = 0; i < Nx; i++)
            for (let j = Ny - 1; j >= 0; j--)
                if (density[i + j * Nx + k * NxNy] > 0) {
                    top[i + k * Nx] = j;
                    break;
                }
    const hoehle = (p, i, j, k) => density[p] <= 0 && j < top[i + k * Nx];
    // DIE TEILUNG der Zellen (MUSS gleich in Main und Worker): je Chunk-Seite TEIL Kacheln, je SCHICHT Gitter-Ebenen eine
    // Lage — eine kleine Zelle hält das Rechteck der Portal-Sicht eng (Werkbank 06.10., Mess-Wiese: Viertel ohne Lagen
    // 13,8k, 4 × 4 Kacheln mit Lagen 7,5k Höhlen-Dreiecke im Hauptbild bei derselben Mündungs-Wahl).
    const TEIL = 4,
        SCHICHT = 8;
    const kachel = (i, dim) => {
        const t = Math.floor(((i - 1) * TEIL) / dim);
        return t < 0 ? 0 : t >= TEIL ? TEIL - 1 : t;
    };
    const teil = (i, j, k) => kachel(i, dimX - 3) + TEIL * kachel(k, dimZ - 3) + TEIL * TEIL * Math.floor(j / SCHICHT);
    const lab = new Int32Array(N).fill(-1);
    const stapel = new Int32Array(N);
    let nRoh = 0;
    for (let p = 0; p < N; p++) {
        if (lab[p] >= 0) continue;
        const i = p % Nx;
        const j = ((p / Nx) | 0) % Ny;
        const k = (p / NxNy) | 0;
        if (!hoehle(p, i, j, k)) continue;
        const v = teil(i, j, k);
        lab[p] = nRoh;
        let sp = 0;
        stapel[sp++] = p;
        const tritt = (q, qi, qj, qk) => {
            if (lab[q] >= 0 || !hoehle(q, qi, qj, qk) || teil(qi, qj, qk) !== v) return;
            lab[q] = nRoh;
            stapel[sp++] = q;
        };
        while (sp > 0) {
            const q = stapel[--sp];
            const qi = q % Nx;
            const qj = ((q / Nx) | 0) % Ny;
            const qk = (q / NxNy) | 0;
            if (qi + 1 < Nx) tritt(q + 1, qi + 1, qj, qk);
            if (qi > 0) tritt(q - 1, qi - 1, qj, qk);
            if (qj + 1 < Ny) tritt(q + Nx, qi, qj + 1, qk);
            if (qj > 0) tritt(q - Nx, qi, qj - 1, qk);
            if (qk + 1 < Nz) tritt(q + NxNy, qi, qj, qk + 1);
            if (qk > 0) tritt(q - NxNy, qi, qj, qk - 1);
        }
        nRoh++;
    }
    const LEER = [2147483647, -2147483648];
    const luftB = new Int32Array(nRoh * 6);
    // die Mündungen je Komponente und Fach (4 × 4 × 4 Gitter-Punkte): eine kleine Box hält die Horizont-Probe und das Licht-
    // Rechteck eng (eine Komponente trägt oft Mündungen über die ganze Höhe einer Schlucht-Wand)
    const mundM = new Map();
    const mund = (c, i, j, k, i2, k2) => {
        const key = c * 4096 + (i >> 2) + 8 * ((k >> 2) + 8 * (j >> 2));
        let B = mundM.get(key);
        if (!B) mundM.set(key, (B = [c, LEER[0], LEER[0], LEER[0], LEER[1], LEER[1], LEER[1]]));
        dehne(B, 1, i, j, k);
        dehne(B, 1, i2, j, k2);
    };
    const seitB = new Int32Array(nRoh * 24);
    for (let c = 0; c < nRoh; c++) {
        for (let a = 0; a < 3; a++) {
            luftB[c * 6 + a] = LEER[0];
            luftB[c * 6 + 3 + a] = LEER[1];
        }
        for (let sd = 0; sd < 4; sd++)
            for (let a = 0; a < 3; a++) {
                seitB[c * 24 + sd * 6 + a] = LEER[0];
                seitB[c * 24 + sd * 6 + 3 + a] = LEER[1];
            }
    }
    const dehne = (B, o, i, j, k) => {
        if (i < B[o]) B[o] = i;
        if (j < B[o + 1]) B[o + 1] = j;
        if (k < B[o + 2]) B[o + 2] = k;
        if (i > B[o + 3]) B[o + 3] = i;
        if (j > B[o + 4]) B[o + 4] = j;
        if (k > B[o + 5]) B[o + 5] = k;
    };
    const offen = new Uint8Array(nRoh);
    const paare = [];
    const himmel = (q, qi, qj, qk) => density[q] <= 0 && qj > top[qi + qk * Nx];
    for (let p = 0; p < N; p++) {
        const c = lab[p];
        if (c < 0) continue;
        const i = p % Nx;
        const j = ((p / Nx) | 0) % Ny;
        const k = (p / NxNy) | 0;
        dehne(luftB, c * 6, i, j, k);
        if (i <= 2) dehne(seitB, c * 24, i, j, k);
        if (i >= dimX - 3) dehne(seitB, c * 24 + 6, i, j, k);
        if (k <= 2) dehne(seitB, c * 24 + 12, i, j, k);
        if (k >= dimZ - 3) dehne(seitB, c * 24 + 18, i, j, k);
        if (i <= 2 || i >= dimX - 3 || k <= 2 || k >= dimZ - 3) offen[c] = 1;
        if (i + 1 < Nx && himmel(p + 1, i + 1, j, k)) {
            mund(c, i, j, k, i + 1, k);
            offen[c] = 1;
        }
        if (i > 0 && himmel(p - 1, i - 1, j, k)) {
            mund(c, i, j, k, i - 1, k);
            offen[c] = 1;
        }
        if (k + 1 < Nz && himmel(p + NxNy, i, j, k + 1)) {
            mund(c, i, j, k, i, k + 1);
            offen[c] = 1;
        }
        if (k > 0 && himmel(p - NxNy, i, j, k - 1)) {
            mund(c, i, j, k, i, k - 1);
            offen[c] = 1;
        }
        if (i + 1 < Nx && lab[p + 1] >= 0 && lab[p + 1] !== c) {
            paare.push(c, lab[p + 1], i, j, k, i + 1, j, k);
            offen[c] = offen[lab[p + 1]] = 1;
        }
        if (j + 1 < Ny && lab[p + Nx] >= 0 && lab[p + Nx] !== c) {
            paare.push(c, lab[p + Nx], i, j, k, i, j + 1, k);
            offen[c] = offen[lab[p + Nx]] = 1;
        }
        if (k + 1 < Nz && lab[p + NxNy] >= 0 && lab[p + NxNy] !== c) {
            paare.push(c, lab[p + NxNy], i, j, k, i, j, k + 1);
            offen[c] = offen[lab[p + NxNy]] = 1;
        }
    }
    const zelleVon = new Int32Array(nRoh);
    let n = 1;
    for (let c = 0; c < nRoh; c++) zelleVon[c] = offen[c] ? n++ : 0;
    for (let p = 0; p < N; p++) if (lab[p] >= 0) lab[p] = zelleVon[lab[p]];
    const wx = (i) => ox + i * step;
    const wy = (j) => oy + j * step;
    const wz = (k) => oz + k * step;
    const knoten = new Float32Array(n * 6);
    const seiten = new Float32Array(n * 24);
    for (let z = 0; z < n; z++) {
        for (let a = 0; a < 3; a++) {
            knoten[z * 6 + a] = Infinity;
            knoten[z * 6 + 3 + a] = -Infinity;
        }
        for (let sd = 0; sd < 4; sd++)
            for (let a = 0; a < 3; a++) {
                seiten[z * 24 + sd * 6 + a] = Infinity;
                seiten[z * 24 + sd * 6 + 3 + a] = -Infinity;
            }
    }
    const vereine = (Z, zo, B, bo) => {
        if (B[bo] > B[bo + 3]) return;
        const v = [wx(B[bo]), wy(B[bo + 1]), wz(B[bo + 2]), wx(B[bo + 3]), wy(B[bo + 4]), wz(B[bo + 5])];
        for (let a = 0; a < 3; a++) {
            if (v[a] < Z[zo + a]) Z[zo + a] = v[a];
            if (v[3 + a] > Z[zo + 3 + a]) Z[zo + 3 + a] = v[3 + a];
        }
    };
    for (let c = 0; c < nRoh; c++) {
        const z = zelleVon[c];
        vereine(knoten, z * 6, luftB, c * 6);
        for (let sd = 0; sd < 4; sd++) vereine(seiten, z * 24 + sd * 6, seitB, c * 24 + sd * 6);
    }
    const portal = new Map();
    for (let q = 0; q < paare.length; q += 8) {
        const a = zelleVon[paare[q]];
        const b = zelleVon[paare[q + 1]];
        const lo = a < b ? a : b;
        const hi = a < b ? b : a;
        const key = lo * n + hi;
        let B = portal.get(key);
        if (!B) portal.set(key, (B = [lo, hi, Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]));
        const pts = [
            [paare[q + 2], paare[q + 3], paare[q + 4]],
            [paare[q + 5], paare[q + 6], paare[q + 7]],
        ];
        for (const [i, j, k] of pts) {
            const x = wx(i),
                y = wy(j),
                zz = wz(k);
            if (x < B[2]) B[2] = x;
            if (y < B[3]) B[3] = y;
            if (zz < B[4]) B[4] = zz;
            if (x > B[5]) B[5] = x;
            if (y > B[6]) B[6] = y;
            if (zz > B[7]) B[7] = zz;
        }
    }
    // die Mündungs-Boxen [Zelle, Box] in Fund-Folge (eine versiegelte Komponente trägt keine)
    const muend = new Float32Array(mundM.size * 7);
    let om = 0;
    for (const B of mundM.values()) {
        muend[om++] = zelleVon[B[0]];
        muend[om++] = wx(B[1]);
        muend[om++] = wy(B[2]);
        muend[om++] = wz(B[3]);
        muend[om++] = wx(B[4]);
        muend[om++] = wy(B[5]);
        muend[om++] = wz(B[6]);
    }
    const kanten = new Float32Array(portal.size * 8);
    let o = 0;
    for (const B of portal.values()) for (let a = 0; a < 8; a++) kanten[o++] = B[a];
    // (5) die RAND-EBENEN: je Höhlen-Punkt auf einer Chunk-Kante (−x: i = 1 · +x: i = dimX − 2 · −z: k = 1 · +z: k = dimZ − 2)
    // [Seite, j, u (k bzw. i), Zelle] — derselbe Welt-Punkt liegt im Gitter des Nachbarn auf seiner Gegen-Kante (gleiche
    // Stufe: dieselben Indizes), dort verknüpft der Haupt-Thread die Zellen exakt (`_hoehlenVerknuepfe`).
    const randL = [];
    for (let k = 0; k < Nz; k++)
        for (let j = 0; j < Ny; j++) {
            const a = lab[1 + j * Nx + k * NxNy];
            if (a > 0) randL.push(0, j, k, a);
            const b = lab[dimX - 2 + j * Nx + k * NxNy];
            if (b > 0) randL.push(1, j, k, b);
        }
    for (let i = 0; i < Nx; i++)
        for (let j = 0; j < Ny; j++) {
            const a = lab[i + j * Nx + NxNy];
            if (a > 0) randL.push(2, j, i, a);
            const b = lab[i + j * Nx + (dimZ - 2) * NxNy];
            if (b > 0) randL.push(3, j, i, b);
        }
    const rand = Int32Array.from(randL);
    return { lab, n, knoten, muend, seiten, kanten, rand };
}

function laplacianSmoothPositions(positions, indices, iterations = 1, sharp = null) {
    if (indices.length < 3) return;
    const vertCount = positions.length / 3;
    const neighborSets = new Array(vertCount);
    for (let v = 0; v < vertCount; v++) neighborSets[v] = new Set();
    for (let t = 0; t + 2 < indices.length; t += 3) {
        const ia = indices[t];
        const ib = indices[t + 1];
        const ic = indices[t + 2];
        neighborSets[ia].add(ib);
        neighborSets[ia].add(ic);
        neighborSets[ib].add(ia);
        neighborSets[ib].add(ic);
        neighborSets[ic].add(ia);
        neighborSets[ic].add(ib);
    }
    const lambda = 0.5;
    const smoothed = new Array(positions.length);
    for (let iter = 0; iter < iterations; iter++) {
        for (let v = 0; v < vertCount; v++) {
            const nbrs = neighborSets[v];
            const cnt = nbrs.size;
            // T3 — feature-bewusst: scharfe QEF-Vertices bleiben UNgesmootht (identisch zum Main).
            if (cnt === 0 || (sharp && sharp[v])) {
                smoothed[v * 3] = positions[v * 3];
                smoothed[v * 3 + 1] = positions[v * 3 + 1];
                smoothed[v * 3 + 2] = positions[v * 3 + 2];
                continue;
            }
            let sx = 0;
            let sy = 0;
            let sz = 0;
            for (const n of nbrs) {
                sx += positions[n * 3];
                sy += positions[n * 3 + 1];
                sz += positions[n * 3 + 2];
            }
            const ax = sx / cnt;
            const ay = sy / cnt;
            const az = sz / cnt;
            smoothed[v * 3] = positions[v * 3] + lambda * (ax - positions[v * 3]);
            smoothed[v * 3 + 1] = positions[v * 3 + 1] + lambda * (ay - positions[v * 3 + 1]);
            smoothed[v * 3 + 2] = positions[v * 3 + 2] + lambda * (az - positions[v * 3 + 2]);
        }
        for (let i = 0; i < positions.length; i++) positions[i] = smoothed[i];
    }
}

function cropPad(positions, indices, vertCells, dimX, dimZ, cropMargin, triZelle = null) {
    if (cropMargin <= 0 || positions.length === 0) return;
    const vc = positions.length / 3;
    const remap = new Int32Array(vc).fill(-1);
    const keptPos = [];
    let kept = 0;
    for (let v = 0; v < vc; v++) {
        const ciV = vertCells[v * 3];
        const ckV = vertCells[v * 3 + 2];
        if (ciV < cropMargin || ciV >= dimX - cropMargin || ckV < cropMargin || ckV >= dimZ - cropMargin) {
            continue;
        }
        remap[v] = kept++;
        keptPos.push(positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]);
    }
    const keptIdx = [];
    const keptZelle = [];
    for (let t = 0; t + 2 < indices.length; t += 3) {
        const a = remap[indices[t]];
        const b = remap[indices[t + 1]];
        const c = remap[indices[t + 2]];
        if (a >= 0 && b >= 0 && c >= 0) {
            keptIdx.push(a, b, c);
            if (triZelle) keptZelle.push(triZelle[t / 3]);
        }
    }
    positions.length = 0;
    for (let i = 0; i < keptPos.length; i++) positions.push(keptPos[i]);
    indices.length = 0;
    for (let i = 0; i < keptIdx.length; i++) indices.push(keptIdx[i]);
    if (triZelle) {
        triZelle.length = 0;
        for (let i = 0; i < keptZelle.length; i++) triZelle.push(keptZelle[i]);
    }
}

function gradientNormals(positions, density, ox, oy, oz, step, Nx, Ny, Nz) {
    const normals = new Float32Array(positions.length);
    // V18.113 — B3-ROLLBACK (mirror, Narbe): der Geometrie-Bake erzeugte
    // Schatten-Akne (normalBias braucht die ECHTE Oberflächen-Normale);
    // die Lichtung flacht im Material-normalNode (main-only Render).
    const eps = step * 1.5;
    const NxNy = Nx * Ny;
    const NxMax = Nx - 1;
    const NyMax = Ny - 1;
    const NzMax = Nz - 1;
    const lookup = (x, y, z) => {
        const fx = (x - ox) / step;
        const fy = (y - oy) / step;
        const fz = (z - oz) / step;
        const i = Math.floor(fx);
        const j = Math.floor(fy);
        const k = Math.floor(fz);
        if (i < 0 || j < 0 || k < 0 || i >= NxMax || j >= NyMax || k >= NzMax) {
            // Fallback: synchron-Density (selten am Edge nach Crop+Smooth).
            return terrainDensityAt(x, y, z);
        }
        const tx = fx - i;
        const ty = fy - j;
        const tz = fz - k;
        const base = i + j * Nx + k * NxNy;
        const d000 = density[base];
        const d100 = density[base + 1];
        const d010 = density[base + Nx];
        const d110 = density[base + 1 + Nx];
        const d001 = density[base + NxNy];
        const d101 = density[base + 1 + NxNy];
        const d011 = density[base + Nx + NxNy];
        const d111 = density[base + 1 + Nx + NxNy];
        const d00 = d000 * (1 - tx) + d100 * tx;
        const d10 = d010 * (1 - tx) + d110 * tx;
        const d01 = d001 * (1 - tx) + d101 * tx;
        const d11 = d011 * (1 - tx) + d111 * tx;
        const d0 = d00 * (1 - ty) + d10 * ty;
        const d1 = d01 * (1 - ty) + d11 * ty;
        return d0 * (1 - tz) + d1 * tz;
    };
    // G1 (Goldstandard-Mesh, V18.372) — Worker-Mirror der konformen Rand-Normale (s. Stamm
    // `_voxelGradientNormals`): in der Rand-Schale (≤3 Zellen vom Grid-Rand) den Gradienten via
    // terrainDensityAt (reine Funktion der Welt-Position) → beide Nachbarn rechnen identische
    // Normale → keine Lichtungs-Naht. Innen: schneller Trilinear. Determinismus-Byte-Test: identisch.
    const gx0 = ox;
    const gx1 = ox + (Nx - 1) * step;
    const gz0 = oz;
    const gz1 = oz + (Nz - 1) * step;
    const boundMargin = 3 * step;
    for (let v = 0; v < positions.length; v += 3) {
        const px = positions[v];
        const py = positions[v + 1];
        const pz = positions[v + 2];
        const useSample =
            px - gx0 < boundMargin || gx1 - px < boundMargin || pz - gz0 < boundMargin || gz1 - pz < boundMargin;
        const L = useSample ? terrainDensityAt : lookup;
        const gx = L(px + eps, py, pz) - L(px - eps, py, pz);
        const gy = L(px, py + eps, pz) - L(px, py - eps, pz);
        const gz = L(px, py, pz + eps) - L(px, py, pz - eps);
        const len = Math.hypot(gx, gy, gz);
        if (len < 1e-6) {
            normals[v] = 0;
            normals[v + 1] = 1;
            normals[v + 2] = 0;
        } else {
            normals[v] = -gx / len;
            normals[v + 1] = -gy / len;
            normals[v + 2] = -gz / len;
        }
    }
    return normals;
}

// =============================================================================
// Per-Vertex-Field-Colors (Mirror von _attachVoxelFieldColors)
// =============================================================================

// Die Farbe trägt keinen Schnee (schnee2 das Netz, schnee4 Ferne und Spiegel): jeder Stoff, der sie liest, legt ihn mit dem Band
// der Welt (`eisSchnee`) über — der Boden über die Zunge jeder Ecke (`schneeZungen`, Stamm `_bodenStufenKnoten`), der Spiegel am
// Treffer; ein Sprung der Jahreszeit baut kein Netz und kein Feld neu
function attachFieldColors(positions) {
    const n = positions.length / 3;
    const colors = new Float32Array(n * 3);
    const c = BODEN_FARBE_TMP;
    for (let i = 0; i < n; i++) {
        bodenFarbe(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2], c, undefined);
        colors[i * 3] = c[0];
        colors[i * 3 + 1] = c[1];
        colors[i * 3 + 2] = c[2];
    }
    return colors;
}

// DIE ZUNGE DER SCHNEEGRENZE je Ecke (gelaende-core `schneeZunge`, schnee2): der Teil der Schneehöhe, der nie mit der Zeit
// wandert — das Attribut `aZunge` des Boden-Stoffs
function schneeZungen(positions) {
    const n = positions.length / 3;
    const z = new Float32Array(n);
    for (let i = 0; i < n; i++) z[i] = G.schneeZunge(state, positions[i * 3], positions[i * 3 + 2]);
    return z;
}

// DIE EINE BODEN-FARBE DES FADENS (Mirror von \`_bodenFarbeAt\`, bit-identisch; gate:worker-dichte): jeder Chunk-Vertex
// (\`attachFieldColors\`, ohne fussM) und die Ferne (\`fernFarbeTeile\`, B2: mit fussM — die Flecken, die die Fläche nicht
// auflöst, tragen ihr Mittel aus phyto-core \`forestOktavMittel\`, die Fluss-Bänder ihr Mittel über den Abdruck
// \`flussAbdruck\`). Die Palette und der Wiesen-Grund kommen vom Main (Schnappschuss \`bodenPalette\` · \`wiesenGrund\`) —
// ohne sie färbt der Faden nicht (laut, kein stiller Ersatz). Die Sichtbarkeit der Feuchte und die Flechte sind hardkodiert
// (V17.100-Lehre: bit-Vertrag mit \`AnazhRealm.FEUCHTE\` · \`AnazhRealm.LICHEN\`, bei Änderung beide mit-ziehen).
const BODEN_FARBE_TMP = new Float64Array(3);
const BODEN_FEUCHTE = { x: NaN, y: NaN, z: NaN, fussM: NaN, f: 0 };
const KAHL_TMP = [0, 0, 0];
const BODEN_HANG = { gx: 0, gz: 0 };
let bodenGerodet = false; // trug der letzte Ruf von `bodenFarbe` eine gerodete Parzelle (der Ring liest es für sein Kronendach)
function bodenFarbe(x, y, z, out, fussM) {
    if (!state.bodenPalette) throw new Error("bodenFarbe: die Boden-Palette fehlt im Worker-Zustand (bodenPalette)");
    // die Erde in der Farbe des Klimas (gelaende-core `ortErde`, gemerkt je Ort): DIESELBE Funktion wie der Main
    const P = G.ortErde(state.bodenPalette, state);
    const WG = state.wiesenGrund;
    if (!WG || !state.noise)
        throw new Error("bodenFarbe: der Wiesen-Grund (wiesenGrund) oder das Rauschen fehlt im Worker-Zustand");
    const ss = (e0, e1, v) => {
        let t = (v - e0) / (e1 - e0);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        return t * t * (3 - 2 * t);
    };
    const sandNoise = state.noise;
    const f = worldFieldAt(x, z);
    const c = [P.rock[0], P.rock[1], P.rock[2]];
    const mix = (target, t) => {
        c[0] += (target[0] - c[0]) * t;
        c[1] += (target[1] - c[1]) * t;
        c[2] += (target[2] - c[2]) * t;
    };
    mix(P.mead, ss(0.25, 0.85, f.lebendig));
    // DER BODEN ATMET: nach earth, vor lava/snow/sed/strand; y ist die Oberfläche
    const feuchte = feuchteAt(x, z, y, fussM);
    // gemerkt für den Fels-Stoff der Ferne am selben Punkt (`fernFarbeTeile` → gelaende-core `felsStoffPunkt`)
    BODEN_FEUCHTE.x = x;
    BODEN_FEUCHTE.y = y;
    BODEN_FEUCHTE.z = z;
    BODEN_FEUCHTE.fussM = fussM;
    BODEN_FEUCHTE.f = feuchte;
    const nass = ss(0.3, 0.85, feuchte);
    mix(P.wet, nass);
    // Kein Kronendach im Vertex (wie Main, 06.10.): die Streu unter den echten Kronen legt der Boden-Stoff auf.
    let lichenCluster = (sandNoise.noise2D(x * 0.04 + 7.7, z * 0.04 - 3.3) + 1) * 0.5;
    const oktav = fussM > 0 ? self.__phytoCore.forestOktavMittel : null;
    if (oktav) lichenCluster += (0.5 - lichenCluster) * oktav(fussM, 1 / 0.04); // das Simplex-Mittel ist 0,5
    // DER WUCHS DES ORTS (Reise, Welle 3 — Mirror von \`_bodenFarbeAt\`, bit-identisch): vor der Zeit der Gräser liegt Streu statt
    // Wiesen-Grund; wo der Regen die Krautschicht nicht trägt, liegt der Grund kahl (\`kahlGrund\`), die Feuchte des Bodens hält ihn
    // am Wasser. In der Heimat beide Gewichte 0.
    const W = state.ort.wuchs;
    mix(P.lit, 1 - W.gras);
    const kahl = 1 - (W.decke + (W.oase - W.decke) * nass);
    if (kahl > 0) mix(G.kahlGrund(P, W, lichenCluster, KAHL_TMP), kahl);
    const lichenMix = ss(0.5, 0.9, feuchte) * ss(0.5, 0.85, f.dichte || 0) * lichenCluster * 0.22;
    mix(P.flechte, lichenMix);
    mix(P.basalt, ss(0.48, 1.02, f.glut) * 0.65); // dunkles Basalt, gekappt
    G.formStoffMisch(state, x, z, c); // A154: der Stoff der Gelände-Form (Tephra, Lava, Bewuchs) — DIESELBE Zeile wie der Main
    // Der Magie-Akzent in Flecken.
    let magieFleck = ss(0.6, 0.85, (sandNoise.noise2D(x * 0.09 + 3.1, z * 0.09 - 8.7) + 1) * 0.5);
    if (oktav) magieFleck += (fleckMittel(sandNoise) - magieFleck) * oktav(fussM, 1 / 0.09);
    mix(P.magie, ss(0.55, 1.0, f.magieleitung) * magieFleck * 0.3);
    // Schlick und Strand über beiden Bezügen: See/Meer voll, der Fluss mit seiner Kronen-Blende; mit fussM trägt jedes
    // Fluss-Band das Mittel seiner Kronen-Blende über die Fläche (\`flussAbdruck\`, je Segment sein Spiegel).
    const uf = { see: 0, fluss: null, ufer: 0 };
    waterLevelAt(x, z, uf);
    const ab = fussM > 0 ? flussAbdruck(x, z, fussM) : null;
    const aboveWater = y - uf.see;
    const aboveFluss = !ab && uf.fluss !== null ? y - uf.fluss : null;
    let schlick = ss(-0.5, -4, aboveWater);
    // DAS KORN DER SOHLE (Mirror von \`_bodenFarbeAt\`, bit-identisch): wo der Fluss den Grund trägt, ist das Sediment sein Korn
    // (gelaende-core \`korn\` → \`sedimentFarbe\`) — EINE Frage des Felds je Vertex, nur am Fluss; mit fussM tragen die Bänder des
    // Abdrucks den Fluss (\`flussAbdruck\`)
    let flussSchlick = aboveFluss !== null ? uf.ufer * G.flussSohle(aboveFluss) : 0;
    const seeSchlick = schlick;
    let kornFarbe = null;
    const kornAm = () => kornFarbe || (kornFarbe = G.sedimentFarbe(P, G.korn(state, x, z), [0, 0, 0]));
    const amFluss = (f, s0, z0) => (f > s0 ? z0.map((v, k) => v + (kornAm()[k] - v) * (1 - s0 / f)) : z0);
    const imStrand = (a) => a !== null && a > -1.3 && a < 2.5;
    let flussStrand = false;
    if (ab)
        for (let i = 0; i < ab.n; i++) {
            flussSchlick = Math.max(flussSchlick, ab.mu[i] * G.flussSohle(y - ab.sp[i]));
            if (ab.bank[i] > 0 && imStrand(y - ab.sp[i])) flussStrand = true;
        }
    // DIE BANK DES KANALS (Mirror von \`_bodenFarbeAt\`, gelaende-core \`flussBank\`): das Ufer-Band trägt bis an den Saum der
    // Bank, die der Kanal schneidet; mit fussM ihr Mittel über die Fläche (\`flussAbdruck\`, je Segment)
    const bank = ab ? null : G.flussBank(state, x, z);
    const aboveBank = bank !== null ? y - bank.spiegel : null;
    if (imStrand(aboveBank)) flussStrand = true;
    if (flussSchlick > schlick) schlick = flussSchlick;
    // Das Watt (die Gezeit, gelaende-core wattSchlick): wo das Meer den Grund mehr als ein Achtel der Zeit deckt, liegt Schlick
    if (uf.watt) schlick = Math.max(schlick, G.wattSchlick(aboveWater));
    mix(amFluss(flussSchlick, seeSchlick, P.sediment), schlick);
    if (imStrand(aboveWater) || (uf.ufer > 0 && imStrand(aboveFluss)) || flussStrand) {
        const widthNoise = (sandNoise.noise2D(x * 0.0018, z * 0.0018) + 1) * 0.5;
        const intenseNoise = (sandNoise.noise2D(x * 0.0034 + 17, z * 0.0034 - 9) + 1) * 0.5;
        if (widthNoise > 0.18) {
            const width = 0.5 + 1.4 * widthNoise;
            const intensity = 0.25 + 0.55 * intenseNoise;
            const glocke = (a) => Math.max(0, 1 - Math.abs(a - 0.6) / width);
            let shoreBlend = glocke(aboveWater);
            const seeBlend = shoreBlend;
            let flussBlend = aboveFluss !== null ? uf.ufer * glocke(aboveFluss) : 0;
            if (bank !== null) flussBlend = Math.max(flussBlend, bank.w * glocke(aboveBank));
            if (ab) for (let i = 0; i < ab.n; i++) flussBlend = Math.max(flussBlend, ab.bank[i] * glocke(y - ab.sp[i]));
            if (flussBlend > shoreBlend) shoreBlend = flussBlend;
            mix(amFluss(flussBlend, seeBlend, P.sand), shoreBlend * intensity);
        }
    }
    // die PFADE: die Fluss-Bänke als getrampelte, gepackte Erde
    const pathF = pathFieldAt(x, z, y, fussM);
    if (pathF > 0.01) mix(P.dirt, pathF * 0.6);
    // DER WIESEN-GRUND (K53): wo die Wache Grün sagt, deckt das Mittel des Halms den Grund; die Fläche, die den Fleck nicht
    // auflöst (\`fussM\`), trägt sein Mittel.
    const gruen = ss(0, WG.schwelle, c[1] - 0.5 * (c[0] + c[2]));
    if (gruen > 0) {
        let fleck = (sandNoise.noise2D(x * 0.13 + 5.3, z * 0.13 - 2.9) + 1) * 0.5;
        if (oktav) fleck += (0.5 - fleck) * oktav(fussM, WG.rauschM);
        // der Tint des Orts im Mittel (w28-wiese-schale) — dieselbe Zeile wie _bodenFarbeAt
        const tw = Math.min(8, Math.max(0, feuchte * 8)),
            tj = Math.min(7, Math.floor(tw)),
            tf = tw - tj;
        const tc = (k) => WG.farbe[k] * (WG.tint[tj * 3 + k] + (WG.tint[tj * 3 + 3 + k] - WG.tint[tj * 3 + k]) * tf);
        mix([tc(0), tc(1), tc(2)], gruen * (0.5 + 0.5 * fleck));
    }
    // DER BODEN DER GERODETEN PARZELLE IST IHRE NUTZUNG IN JEDER NÄHE (platz52, A162; Kaplan 2009 S. 3020: gerodet wird das
    // nutzbare Land, Domesday Acker 35 % · Weide 25 %): bis hier malte nur der Ring die Rodung als Acker und Weide
    // (`fernFarbeTeile`), die Ecke des Chunks trug den wilden Grund — um 1400/0 lagen 40 von 44 Ring-Ecken auf gerodetem Land,
    // Grün-Index des Rings 0,0435 gegen das Mittel der nahen Ecken 0,0182: das graubraune Quadrat nach jeder Ankunft. Jetzt
    // rufen Chunk und Ring DIESE Zeile; die Steile ist die der Ecke (ohne `fussM` ±2 m, mit ihr die der Masche).
    const PC = self.__phytoCore;
    const hang = () => (fussM > 0 ? fernSteilheit(x, z, fussM, BODEN_HANG) : bodenSteilheit(x, z));
    bodenGerodet = !fernOhneRodung && PC.rodungFaktor(waldOrte(), x, z, hang) === 0;
    if (bodenGerodet) fernFlurBoden(PC.rodungParzelle(x, z), c);
    // DER SCHNEE IST KEINE FARBE DES FADENS (schnee2 das Netz, schnee4 Ferne und Spiegel): die Schneegrenze ist Gesetz
    // (gelaende-core \`schnee\`) und liegt über allem, was der Grund trägt — jeder Stoff legt sie zuletzt mit dem Band der Welt
    // (`eisSchnee`) über die Zunge des Orts: der Boden je Ecke (`aZunge`), die Ferne je Punkt (`fernFarbeTeile` `schnee`).
    out[0] = c[0];
    out[1] = c[1];
    out[2] = c[2];
    return out;
}

// =============================================================================
// Water-Cells (Mirror von _buildVoxelChunkWaterCells, OHNE Architektur-Stempel)
// =============================================================================

function buildChunkWaterCells(ox, oy, oz, step, lod, density, saat = null) {
    const cfg = voxelChunkConfig(lod);
    const dim = cfg.dim;
    const dimY = cfg.dimY;
    const cells = new Uint8Array(dim * dim * dimY);
    const band = state.hydroBand;
    const bandTop = band ? band.top : Infinity;
    const Nx = dim + 4;
    const Ny = dimY + 1;
    const NxNy = Nx * Ny;
    // V13.8 — verbundenes Wasser via 3D-Flood-Fill (Mirror von `_buildVoxelChunk-
    // WaterCells`, V9.89-Disziplin). Ersetzt per-Spalten-Klassifikation + airAbove-
    // Pass: füllt NUR Zellen, die durch nicht-soliden Raum unter dem Body-Spiegel
    // mit einer echten Atlas-Quelle VERBUNDEN sind → kein Bergwand-Bluten, keine
    // Unterwasser-Luftblasen. Seeds aus dem globalen Atlas (in-chunk + OOB-Ring) →
    // seam-frei. Der Architektur-Stempel bleibt Main-only (kein State im Worker).
    const dimSq = dim * dim;
    const cellD = (i, j, k) => {
        const a = j * Nx + (k + 1) * NxNy;
        const b = (j + 1) * Nx + (k + 1) * NxNy;
        const c = j * Nx + (k + 2) * NxNy;
        const e = (j + 1) * Nx + (k + 2) * NxNy;
        const i1 = i + 1;
        const i2 = i + 2;
        return (
            (density[i1 + a] +
                density[i2 + a] +
                density[i1 + b] +
                density[i2 + b] +
                density[i1 + c] +
                density[i2 + c] +
                density[i1 + e] +
                density[i2 + e]) *
            0.125
        );
    };
    let jMax = Math.floor((bandTop - oy) / step);
    if (jMax >= dimY) jMax = dimY - 1;
    for (let j = 0; j <= jMax; j++) {
        const baseJ = j * dimSq;
        for (let k = 0; k < dim; k++) {
            const baseK = k * dim;
            for (let i = 0; i < dim; i++) {
                if (cellD(i, j, k) > 0) cells[i + baseK + baseJ] = CELL_STATE.SOLID;
            }
        }
    }
    const WATER = CELL_STATE.WATER;
    const AIR = CELL_STATE.AIR;
    // Welle H (mirror): AQUIFER — tiefe Höhlen-Zellen über dem Wassertisch trocken.
    const aquiferY = typeof state.waterLevel === "number" ? state.waterLevel : 0;
    const colSurf = new Float64Array(dim * dim);
    for (let k = 0; k < dim; k++) {
        const cz = oz + (k + 0.5) * step;
        for (let i = 0; i < dim; i++) colSurf[i + k * dim] = G.hoehe(state, ox + (i + 0.5) * step, cz, true);
    }
    // Fels über der Zelle (Mirror, ohne Bau-Stempel): unter offenem Himmel ist eine Zelle nie Höhle (`aquiferTrocken`).
    const colFels = new Float64Array(dimSq).fill(-Infinity);
    for (let idx0 = 0; idx0 < dimSq; idx0++) {
        for (let j = jMax; j >= 0; j--) {
            if (cells[idx0 + j * dimSq] !== CELL_STATE.SOLID) continue;
            colFels[idx0] = oy + j * step;
            break;
        }
    }
    const caveDry = (i, k, cy) => aquiferTrocken(cy, colSurf[i + k * dim], aquiferY, cy < colFels[i + k * dim]);
    // DER BODEN JE SPALTE (Mirror): der tiefste Null-Durchgang der Dichte an den vier Ecken der Spalte.
    const colBoden = new Float64Array(dimSq);
    {
        const jTop = Math.min(dimY, jMax + 1);
        for (let k = 0; k < dim; k++) {
            for (let i = 0; i < dim; i++) {
                let b = Infinity;
                let gelaende = false;
                for (let e = 0; e < 4; e++) {
                    const g = i + 1 + (e & 1) + (k + 1 + (e >> 1)) * NxNy;
                    for (let j = jTop; j >= 0; j--) {
                        const dS = density[g + j * Nx];
                        if (!(dS > 0)) continue;
                        gelaende = true;
                        const dD = j + 1 <= dimY ? density[g + (j + 1) * Nx] : 1;
                        if (dD <= 0) b = Math.min(b, oy + j * step + (step * dS) / (dS - dD));
                        break;
                    }
                }
                colBoden[i + k * dim] = gelaende ? b : colSurf[i + k * dim];
            }
        }
    }
    // U-W1/U-W3 (mirror von _buildVoxelChunkWaterCells; MUSS bit-identisch):
    // die EINE kanonische Wasserspiegel-Höhe colL PRO SPALTE (terrain-gated mit dem Boden der Spalte, gefragt an der
    // Mitte und den vier Ecken) + jede Zelle füllt nur bis colL[ihre Spalte] — kein propagierter Quell-Spiegel,
    // keine Über-Füllung; BFS-Konnektivität bleibt.
    const colL = new Float64Array(dimSq);
    const colSrc = new Uint8Array(dimSq);
    const spalteL = (i, k, boden) => {
        let l = atlasWaterLevelAt(ox + (i + 0.5) * step, oz + (k + 0.5) * step, boden);
        for (let e = 0; e < 4; e++) {
            const le = atlasWaterLevelAt(ox + (i + (e & 1)) * step, oz + (k + (e >> 1)) * step, boden);
            if (le > l) l = le;
        }
        return l;
    };
    for (let k = 0; k < dim; k++) {
        for (let i = 0; i < dim; i++) {
            const idx0 = i + k * dim;
            colL[idx0] = spalteL(i, k, colBoden[idx0]);
            if (colL[idx0] === -Infinity)
                colL[idx0] = schnittSpiegel(ox + (i + 0.5) * step, oz + (k + 0.5) * step, step);
            colSrc[idx0] = spalteL(i, k, Infinity) > -Infinity ? 1 : 0;
        }
    }
    for (let k = 0; k < dim; k++) {
        const cz = oz + (k + 0.5) * step;
        if (atlasWaterLevelAt(ox - 0.5 * step, cz, Infinity) > -Infinity) colSrc[0 + k * dim] = 1;
        if (atlasWaterLevelAt(ox + (dim + 0.5) * step, cz, Infinity) > -Infinity) colSrc[dim - 1 + k * dim] = 1;
    }
    for (let i = 0; i < dim; i++) {
        const cxw = ox + (i + 0.5) * step;
        if (atlasWaterLevelAt(cxw, oz - 0.5 * step, Infinity) > -Infinity) colSrc[i + 0 * dim] = 1;
        if (atlasWaterLevelAt(cxw, oz + (dim + 0.5) * step, Infinity) > -Infinity) colSrc[i + (dim - 1) * dim] = 1;
    }
    // Reaktive Flut über die Chunkgrenze (Mirror von `_buildVoxelChunkWaterCells`, MUSS bit-identisch): die Flut-Saat der
    // Nachbarn (Main `_flutSaat`: je Rand-Spalte West · Ost · Nord · Süd, ob die angrenzende Spalte des Nachbarn nass ist)
    // seedet den OOB-Ring auch aus den nassen Nachbar-ZELLEN — ein Carve-Kanal läuft über die Naht.
    if (saat)
        for (let q = 0; q < dim; q++) {
            if (saat[q]) colSrc[0 + q * dim] = 1;
            if (saat[dim + q]) colSrc[dim - 1 + q * dim] = 1;
            if (saat[2 * dim + q]) colSrc[q + 0 * dim] = 1;
            if (saat[3 * dim + q]) colSrc[q + (dim - 1) * dim] = 1;
        }
    // V18.125 — KÜSTEN-AQUIFER (Mirror von `_buildVoxelChunkWaterCells`, MUSS
    // bit-identisch): jede Atlas-lose Spalte, deren himmel-offenes ECHTES
    // Terrain (erste SOLID-Zelle von oben) klar unter dem Wassertisch liegt,
    // wird Aquifer-Quelle. Begründung + Messung im Main-Kommentar.
    const SHELF_MIN_DEPTH = 1.0;
    for (let k = 0; k < dim; k++) {
        const baseK = k * dim;
        for (let i = 0; i < dim; i++) {
            const idx0 = i + baseK;
            if (colSrc[idx0]) continue;
            const lvl0 = colL[idx0];
            if (lvl0 > -Infinity && lvl0 > aquiferY + 1e-6) continue;
            let topJ = -1;
            for (let j = jMax; j >= 0; j--) {
                if (cells[idx0 + j * dimSq] === CELL_STATE.SOLID) {
                    topJ = j;
                    break;
                }
            }
            if (topJ < 0) continue;
            const topCy = oy + (topJ + 0.5) * step;
            if (topCy < aquiferY - SHELF_MIN_DEPTH) {
                colL[idx0] = lvl0 > -Infinity ? lvl0 : aquiferY;
                colSrc[idx0] = 1;
            }
        }
    }
    const queue = [];
    const seedColumn = (i, k) => {
        const idx0 = i + k * dim;
        if (!colSrc[idx0]) return;
        const lvl = colL[idx0];
        if (!(lvl > -Infinity)) return;
        const baseK = k * dim;
        for (let j = 0; j <= jMax; j++) {
            const cy = oy + (j + 0.5) * step;
            if (cy > lvl) break;
            const cidx = i + baseK + j * dimSq;
            if (cells[cidx] === AIR && !caveDry(i, k, cy)) {
                cells[cidx] = WATER;
                queue.push(cidx);
            }
        }
    };
    for (let k = 0; k < dim; k++) for (let i = 0; i < dim; i++) seedColumn(i, k);
    const pushN = (ni, nk, nj) => {
        if (ni < 0 || nk < 0 || ni >= dim || nk >= dim || nj < 0 || nj > jMax) return;
        const cy = oy + (nj + 0.5) * step;
        if (cy > colL[ni + nk * dim]) return;
        const nidx = ni + nk * dim + nj * dimSq;
        if (cells[nidx] === AIR && !caveDry(ni, nk, cy)) {
            cells[nidx] = WATER;
            queue.push(nidx);
        }
    };
    for (let qh = 0; qh < queue.length; qh++) {
        const cidx = queue[qh];
        const j = (cidx / dimSq) | 0;
        const rem = cidx - j * dimSq;
        const k = (rem / dim) | 0;
        const i = rem - k * dim;
        pushN(i + 1, k, j);
        pushN(i - 1, k, j);
        pushN(i, k + 1, j);
        pushN(i, k - 1, j);
        pushN(i, k, j + 1);
        pushN(i, k, j - 1);
    }
    // 4b) DIE DECK-ZELLE (Mirror von `_buildVoxelChunkWaterCells` 4b, MUSS bit-identisch): eine Spalte, deren Spiegel über
    //    ihrem Boden und unter der Mitte ihrer ersten freien Zelle liegt, trägt ihr Wasser in dieser Zelle — eine Quell-Spalte
    //    immer, eine Ufer-Spalte, wenn sie an Wasser grenzt.
    const deckZelle = (i, k) => {
        const idx0 = i + k * dim;
        const lvl = colL[idx0];
        if (!(lvl > -Infinity)) return -1;
        let topJ = -1;
        for (let j = jMax; j >= 0; j--) {
            const c = cells[idx0 + j * dimSq];
            if (c === AIR) continue;
            if (c === CELL_STATE.SOLID) topJ = j;
            break;
        }
        if (topJ < 0 || topJ + 1 > jMax) return -1;
        const deckIdx = idx0 + (topJ + 1) * dimSq;
        const topCy = oy + (topJ + 0.5) * step;
        if (cells[deckIdx] !== AIR || topCy + step <= lvl || !(lvl > topCy - 0.5 * step)) return -1;
        if (!(cellD(i, topJ, k) > 0) || !(lvl > colBoden[idx0])) return -1;
        return deckIdx;
    };
    const nassOben = new Uint8Array(dimSq);
    const offen = [];
    for (let idx0 = 0; idx0 < dimSq; idx0++) {
        for (let j = jMax; j >= 0; j--) {
            const c = cells[idx0 + j * dimSq];
            if (c === AIR) continue;
            if (c === WATER) {
                nassOben[idx0] = 1;
                offen.push(idx0);
            }
            break;
        }
    }
    for (let idx0 = 0; idx0 < dimSq; idx0++) {
        if (!colSrc[idx0] || nassOben[idx0]) continue;
        const d = deckZelle(idx0 % dim, (idx0 / dim) | 0);
        if (d < 0) continue;
        cells[d] = WATER;
        nassOben[idx0] = 1;
        offen.push(idx0);
    }
    for (let h = 0; h < offen.length; h++) {
        const i = offen[h] % dim;
        const k = (offen[h] / dim) | 0;
        for (const [ni, nk] of [
            [i + 1, k],
            [i - 1, k],
            [i, k + 1],
            [i, k - 1],
        ]) {
            if (ni < 0 || nk < 0 || ni >= dim || nk >= dim) continue;
            const n0 = ni + nk * dim;
            if (nassOben[n0]) continue;
            const d = deckZelle(ni, nk);
            if (d < 0) continue;
            cells[d] = WATER;
            nassOben[n0] = 1;
            offen.push(n0);
        }
    }
    // 5) ROBUSTE 3D-KONNEKTIVITÄT (V13.14, Mirror von `_skyOpenWaterFilter`):
    //    Wasser existiert nur, wo es durch Wasser mit der offenen Atmosphäre
    //    verbunden ist. Ersetzt den per-Spalten-Trocken-Pass (V13.12), der
    //    Überhang-Buchten fälschlich trocknete. MUSS bit-identisch zum Main
    //    sein (Determinismus → keine Naht worker/main).
    skyOpenWaterFilter(cells, dim, dimY, jMax);
    // ARCHITEKTUR-STEMPEL läuft NICHT im Worker — bleibt Main-only
    // (Architektur-State ist nicht im Worker-Snapshot, soll auch nicht sein).
    return cells;
}

// Mirror von `AnazhRealm._aquiferTrocken` (bit-identisch): trockene Höhle nur unter Fels, tiefer als 18 m
// (AnazhRealm.AQUIFER_TIEFE_M) unter der Makro-Fläche und über dem Wassertisch.
function aquiferTrocken(cy, makroY, tischY, unterFels) {
    return unterFels && cy < makroY - 18 && cy > tischY;
}

// V13.14 — Worker-Mirror von `_skyOpenWaterFilter` (bit-identisch). Siehe den
// ausführlichen Kommentar im Stamm. Zwei Floods: (A) Sky-Air vom Dach,
// (B) Keep = WATER an Sky-Air oder durch Wasser damit verbunden; Rest -> AIR.
function skyOpenWaterFilter(cells, dimC, dimYC, jMaxC) {
    const AIR = CELL_STATE.AIR;
    const WATER = CELL_STATE.WATER;
    const SOLID = CELL_STATE.SOLID;
    const dq = dimC * dimC;
    const topJ = dimYC - 1;
    const skyAir = new Uint8Array(dq * dimYC);
    const stack = [];
    for (let k = 0; k < dimC; k++) {
        for (let i = 0; i < dimC; i++) {
            const idx = i + k * dimC + topJ * dq;
            if (cells[idx] === AIR) {
                skyAir[idx] = 1;
                stack.push(idx);
            }
        }
    }
    const tryAir = (ni, nk, nj) => {
        if (ni < 0 || nk < 0 || ni >= dimC || nk >= dimC || nj < 0 || nj >= dimYC) return;
        const nidx = ni + nk * dimC + nj * dq;
        if (skyAir[nidx] || cells[nidx] !== AIR) return;
        skyAir[nidx] = 1;
        stack.push(nidx);
    };
    while (stack.length) {
        const idx = stack.pop();
        const j = (idx / dq) | 0;
        const rem = idx - j * dq;
        const k = (rem / dimC) | 0;
        const i = rem - k * dimC;
        tryAir(i + 1, k, j);
        tryAir(i - 1, k, j);
        tryAir(i, k + 1, j);
        tryAir(i, k - 1, j);
        tryAir(i, k, j + 1);
        tryAir(i, k, j - 1);
    }
    const keep = new Uint8Array(dq * dimYC);
    const wstack = [];
    const hasSkyNbr = (i, k, j, idx) =>
        (j < topJ && skyAir[idx + dq]) ||
        (j > 0 && skyAir[idx - dq]) ||
        (i + 1 < dimC && skyAir[idx + 1]) ||
        (i > 0 && skyAir[idx - 1]) ||
        (k + 1 < dimC && skyAir[idx + dimC]) ||
        (k > 0 && skyAir[idx - dimC]);
    for (let j = 0; j <= jMaxC; j++) {
        for (let k = 0; k < dimC; k++) {
            for (let i = 0; i < dimC; i++) {
                const idx = i + k * dimC + j * dq;
                if (cells[idx] === WATER && !keep[idx] && hasSkyNbr(i, k, j, idx)) {
                    keep[idx] = 1;
                    wstack.push(idx);
                }
            }
        }
    }
    const tryWater = (ni, nk, nj) => {
        if (ni < 0 || nk < 0 || ni >= dimC || nk >= dimC || nj < 0 || nj > jMaxC) return;
        const nidx = ni + nk * dimC + nj * dq;
        if (keep[nidx] || cells[nidx] !== WATER) return;
        keep[nidx] = 1;
        wstack.push(nidx);
    };
    while (wstack.length) {
        const idx = wstack.pop();
        const j = (idx / dq) | 0;
        const rem = idx - j * dq;
        const k = (rem / dimC) | 0;
        const i = rem - k * dimC;
        tryWater(i + 1, k, j);
        tryWater(i - 1, k, j);
        tryWater(i, k + 1, j);
        tryWater(i, k - 1, j);
        tryWater(i, k, j + 1);
        tryWater(i, k, j - 1);
    }
    for (let idx = 0; idx < cells.length; idx++) {
        if (cells[idx] === WATER && !keep[idx]) cells[idx] = AIR;
    }
    void SOLID;
}

// Trocken-Gate-Mirror (Atlas-Strict, V9.87). Wenn false → keine Cells nötig.
function chunkHasAnyWater(cx, cz, lod) {
    const cfg = voxelChunkConfig(lod);
    const span = cfg.span;
    const ox = cx * span;
    const oz = cz * span;
    const waterLevel = typeof state.waterLevel === "number" ? state.waterLevel : 0;
    const edits = editsNah(cx, cz);
    if (edits.length) {
        for (let e = 0; e < edits.length; e++) {
            const ed = edits[e];
            if (!ed || ed.mode === "fill") continue; // Graben und Ebnen öffnen
            const r = ed.r;
            if (!Number.isFinite(r) || r <= 0) continue;
            if (ed.y - r >= waterLevel) continue;
            if (ed.x + r < ox || ed.x - r > ox + span) continue;
            if (ed.z + r < oz || ed.z - r > oz + span) continue;
            return true;
        }
    }
    const hHome = state.hydrosphere;
    if (!hHome || !hHome.ready) return false;
    // A3 (V18.132) — Mirror des Main-Umbaus: alle Regionen des Footprints.
    const regions = [];
    for (const pp of [
        [ox, oz],
        [ox + span, oz],
        [ox, oz + span],
        [ox + span, oz + span],
    ]) {
        const hr = hydroFor(pp[0], pp[1]);
        if (hr && hr.ready && regions.indexOf(hr) < 0) regions.push(hr);
    }
    for (const h of regions) {
        if (h.water && h.water.waterKind) {
            const c0i = Math.floor((ox - h.originX) / h.cell) - 1;
            const c1i = Math.floor((ox + span - h.originX) / h.cell) + 1;
            const c0j = Math.floor((oz - h.originZ) / h.cell) - 1;
            const c1j = Math.floor((oz + span - h.originZ) / h.cell) + 1;
            const wK = h.water.waterKind;
            for (let cj = c0j; cj <= c1j; cj++) {
                for (let ci = c0i; ci <= c1i; ci++) {
                    if (ci < 0 || cj < 0 || ci >= h.dim || cj >= h.dim) continue;
                    const kind = wK[ci + cj * h.dim];
                    if (kind === 1 || kind === 2) return true;
                }
            }
        }
        if (h.kanal) {
            const b0i = Math.floor((ox - h.originX) / h.bucketSize);
            const b1i = Math.floor((ox + span - h.originX) / h.bucketSize);
            const b0j = Math.floor((oz - h.originZ) / h.bucketSize);
            const b1j = Math.floor((oz + span - h.originZ) / h.bucketSize);
            for (let bj = b0j; bj <= b1j; bj++) {
                for (let bi = b0i; bi <= b1i; bi++) {
                    if (bi < 0 || bj < 0 || bi >= h.bucketsDim || bj >= h.bucketsDim) continue;
                    const kb = bi + bj * h.bucketsDim;
                    if (h.kanal.ab[kb + 1] > h.kanal.ab[kb]) return true;
                }
            }
        }
    }
    // (4) V17.117 (H3) + V18.125 — Mirror des MAKRO-DIP-Predicates (siehe
    // `_voxelChunkHasAnyWater`): globaler Ozean beyond-region UND der Küsten-
    // Aquifer in-region. Bit-identisch zum Main.
    const OCEAN_GATE_MARGIN = 16;
    {
        const thr = waterLevel + OCEAN_GATE_MARGIN;
        for (let gj = 0; gj <= 4; gj++) {
            for (let gi = 0; gi <= 4; gi++) {
                const sx = ox + (gi / 4) * span;
                const sz = oz + (gj / 4) * span;
                if (G.hoehe(state, sx, sz, true) < thr) return true;
            }
        }
    }
    return false;
}

// =============================================================================
// Voller Chunk-Build (Iso-Mesh + Cells + Colors)
// =============================================================================

// Das grobe Netz der Stufe `grobLod` um den Chunk-Ursprung (ox, oz) mit einer Zelle Polster vor der Kante — derselbe Bau wie der
// Chunk jener Stufe samt Normale und Stoff (Feld-Farbe, Himmels-Sicht, Fels) — und je feinem Vertex sein Ziel darauf: Lage,
// Normale, Farbe (Spiegel von `_stufeZielNetz` im Stamm, dasselbe Gesetz `stufeZiel` aus gelaende-core).
function stufeZielNetz(fein, feinNormal, feinFarbe, ox, oy, oz, grobLod) {
    const g = voxelChunkConfig(grobLod);
    const gs = g.step;
    const gox = ox - 2 * gs;
    const goz = oz - 2 * gs;
    const gd = g.dim + 4;
    const leer = () =>
        G.stufeZiel(fein, new Float32Array(0), new Uint32Array(0), gs, [
            { fein: feinNormal, grob: new Float32Array(0), einheit: true },
            { fein: feinFarbe, grob: new Float32Array(0) },
        ]);
    const dichte = computeDensityGrid(gox, oy, goz, gd, g.dimY, gd, gs);
    const sv = extractSurfaceVertices(dichte, gox, oy, goz, gd, g.dimY, gd, gs);
    if (sv.positions.length === 0) return leer();
    const hoehle = hoehlenGraph(dichte, gox, oy, goz, gd, g.dimY, gd, gs);
    const triZelle = [];
    const idx = emitQuadIndices(dichte, sv.cellVert, gd, g.dimY, gd, hoehle.lab, triZelle);
    laplacianSmoothPositions(sv.positions, idx, 1, sv.sharp);
    cropPad(sv.positions, idx, sv.vertCells, gd, gd, 1, triZelle);
    if (sv.positions.length === 0) return leer();
    const normalen = gradientNormals(sv.positions, dichte, gox, oy, goz, gs, gd + 1, g.dimY + 1, gd + 1);
    const lage = new Float32Array(sv.positions);
    const farben = attachFieldColors(lage);
    const iU = new Uint32Array(idx);
    const nV = lage.length / 3;
    const himmel = G.himmelsSicht(iU, Int32Array.from(triZelle), nV, gs);
    const FS = state.felsStoff;
    G.felsStoff(state, FS.basis, FS.netz, lage, normalen, iU, himmel, farben, nV, feuchteAt);
    return G.stufeZiel(fein, lage, iU, gs, [
        { fein: feinNormal, grob: normalen, einheit: true },
        { fein: feinFarbe, grob: farben },
    ]);
}

// das Gedächtnis der Höhen des Mulden-Gitters (gelaende-core `muldeEcken`; der Kern leert es je Lage)
const muldeMemo = new Map();
// DIE ZELLEN DES WASSERS EINES CHUNKS — die EINE Rechnung für den Bau des Chunks und den Bau nur seines Wassers (`chunk-wasser`,
// der Takt des Pegels und der Gezeit): immer im Gitter der LOD 0 (naht-frei über die Stufen), in LOD 0 aus dem Gitter des
// Bodens (`density`, falls der Bau es schon hat), sonst aus einem eigenen LOD-0-Gitter derselben Band-Skip-Quelle; ohne Wasser
// im Chunk das leere Zeichen (`Uint8Array(0)`).
function chunkWasserZellen(cx, cz, lod, saat, density) {
    if (!chunkHasAnyWater(cx, cz, lod)) return new Uint8Array(0);
    const cfg = voxelChunkConfig(lod);
    const c0 = voxelChunkConfig(0);
    const ox = cx * cfg.span;
    const oz = cz * cfg.span;
    const oy = kachelOy(cx, cz, cfg);
    const d =
        lod === 0 && density
            ? density
            : computeDensityGrid(ox - c0.step, oy, oz - c0.step, c0.dim + 3, c0.dimY, c0.dim + 3, c0.step);
    return buildChunkWaterCells(ox, oy, oz, c0.step, 0, d, saat);
}

function buildChunkMesh(cx, cz, lod, saat = null) {
    const cfg = voxelChunkConfig(lod);
    const { dim, step, span, dimY } = cfg;
    const ox = cx * span;
    const oz = cz * span;
    const oy = kachelOy(cx, cz, cfg);
    // Pad+Crop: sample bei (ox-step, oz-step), dim+3, cropMargin=1.
    const sampleOx = ox - step;
    const sampleOz = oz - step;
    const sampleDimX = dim + 3;
    const sampleDimY = dimY;
    const sampleDimZ = dim + 3;
    const Nx = sampleDimX + 1;
    const Ny = sampleDimY + 1;
    const Nz = sampleDimZ + 1;
    // Density-Grid einmal samplen — über die EINE Band-Skip-Quelle `computeDensityGrid`
    // (Mirror von `_voxelSampleDensityGrid`): nur das Oberflächen-Band ruft terrainDensityAt,
    // fern davon konstant ±1 (keine Iso → kein Sign-Change). BYTE-IDENTISCH zur Vollauswertung
    // (diag-chunk-band: maxDiff 0 über position/normal/color/index), aber ~3× weniger Noise-Calls
    // (der teure Posten). VORHER duplizierte buildChunkMesh die volle k·j·i-Schleife, während der
    // Main-Mesh-Pfad (_buildVoxelChunkData) längst band-skippt — das schliesst die Worker-Divergenz
    // (eine Quelle, kein Parallelpfad; identische Indizierung i + j·Nx + k·Nx·Ny).
    const density = computeDensityGrid(sampleOx, oy, sampleOz, sampleDimX, sampleDimY, sampleDimZ, step);
    // Surface-Nets-Mesh aufbauen.
    const { positions, vertCells, cellVert, sharp } = extractSurfaceVertices(
        density,
        sampleOx,
        oy,
        sampleOz,
        sampleDimX,
        sampleDimY,
        sampleDimZ,
        step
    );
    if (positions.length === 0) return { empty: true };
    // Die Höhlen-Schicht (Welle 7): der Sicht-Graph aus demselben Gitter, je Dreieck die Zelle seiner Luft.
    const hoehle = hoehlenGraph(density, sampleOx, oy, sampleOz, sampleDimX, sampleDimY, sampleDimZ, step);
    const triZelle = [];
    const indices = emitQuadIndices(density, cellVert, sampleDimX, sampleDimY, sampleDimZ, hoehle.lab, triZelle);
    // DIE STUFE IM NETZ (A164, gelaende-core `steilKanten`): wo die Säulen steiler als 45° steigen, stehen Kopf und Fuß als Ecke
    G.steilKanten(
        state,
        density,
        sampleOx,
        oy,
        sampleOz,
        sampleDimX,
        sampleDimY,
        sampleDimZ,
        step,
        positions,
        vertCells,
        sharp
    );
    laplacianSmoothPositions(positions, indices, 1, sharp);
    cropPad(positions, indices, vertCells, sampleDimX, sampleDimZ, 1, triZelle);
    // DER BODEN FÄLLT IM GRUND DES HAUSES (S4, gelaende-core `erdbauSchnitt`): vor Normalen, Stoff und Stufen-Ziel
    G.erdbauSchnitt(state.erdbau, positions, indices, triZelle);
    if (positions.length === 0) return { empty: true };
    // DIE MASCHE AM EDIT (relief6, gelaende-core `editVerfeinern`): wo ein Edit die Fläche ändert, teilt sich das Netz bis
    // `step / 4`, seine Ecken liegen auf der Fläche des Gesetzes mit den Edits, eine Ecke an jeder Grenze des Profils — ohne
    // Graben im Kasten byte-gleich
    const editsKasten = G.editsImKasten(editKarteFrisch(), ox - step, ox + span + step, oz - step, oz + span + step);
    const masche = G.editVerfeinern(state, positions, indices, triZelle, editsKasten, step);
    const normals = gradientNormals(positions, density, sampleOx, oy, sampleOz, step, Nx, Ny, Nz);
    if (masche)
        for (let i = 0; i < masche.ecken.length; i++)
            normals.set(masche.normalen.subarray(3 * i, 3 * i + 3), 3 * masche.ecken[i]);
    // V9.91 — positions VOR colors zu Float32 konvertieren. Sonst rechnet
    // `attachFieldColors` mit Float64-Werten, Main hat aber Float32 (via
    // THREE.Float32BufferAttribute) — sub-pixel Float-Drift bei colors
    // (maxDelta ~1.19e-7, der Float32-Epsilon). Float32-First erzwingt
    // identische Eingangs-Werte für die Color-Mix-Pipeline.
    const positionsF32 = new Float32Array(positions);
    const colors = attachFieldColors(positionsF32);
    // DER STOFF ENTSTEHT, WO DAS NETZ ENTSTEHT (K17-2): Himmels-Sicht, Fels-Stoff (in `colors`) und Schutt aus dem EINEN
    // Gelände-Kern — derselbe Code wie im Sync-Bau des Mains (`_felsStoff`), der Main setzt nur die Attribute. Bis K17-2 rechnete
    // der Main ihn je Chunk nach (Mess-Wiese Σ 59,4 ms je Ring).
    const FS = state.felsStoff;
    if (!FS) throw new Error("buildChunkMesh: der Fels-Stoff fehlt im Worker-Zustand (felsStoff)");
    const indicesU32 = new Uint32Array(indices);
    const hTri = Int32Array.from(triZelle);
    const nV = positionsF32.length / 3;
    const himmel = G.himmelsSicht(indicesU32, hTri, nV, step);
    const fels = G.felsStoff(
        state,
        FS.basis,
        FS.netz,
        positionsF32,
        normals,
        indicesU32,
        himmel,
        colors,
        nV,
        feuchteAt
    );
    // DER BODEN UNTER DER DECKE (relief4, gelaende-core `editAnschnitt`): wo ein Edit die Fläche öffnet, trägt der Vertex den
    // Stoff des Schnitts (Unterboden, darunter Fels) und keine Decke — vor der Boden-Karte, die diese Farbe liest
    const unterDecke = G.editAnschnitt(
        state,
        FS.basis,
        FS.netz,
        positionsF32,
        normals,
        colors,
        nV,
        editsKasten,
        fels.schutt
    );
    // DIE BODEN-KARTE ENTSTEHT, WO DAS NETZ ENTSTEHT (w4-b-boden): gelaende-core `bodenKarte` über der FERTIGEN Lage und Farbe
    // (nach dem Stein unter Fels), dieselbe Rechnung wie der Sync-Bau des Stamms (`_bodenKarteAusMesh`) — der Main setzt sie nur
    // ein (`_buildVoxelChunkDataFromWorkerMesh`). Bis hierher rasterte der Haupt-Faden jede Karte beim Einbau (headless kalt
    // ~4,5 ms je Chunk, GTX `_bodenKarteAusMesh` 176 ms Selbstzeit bis zum Bild).
    const BK = state.bodenKarte;
    if (!BK) throw new Error("buildChunkMesh: die Boden-Karte fehlt im Worker-Zustand (bodenKarte)");
    const karte = G.bodenKarte(positionsF32, indicesU32, colors, cx, cz, cfg, BK.teilung, BK.gruenSchwelle, null, null);
    // DIE MULDE ENTSTEHT, WO DAS NETZ ENTSTEHT (wetter.K2): gelaende-core `muldeEcken` — die Senke des Gesetzes je Vertex, in der
    // der Regen als Pfütze steht; das Gedächtnis des Gitters teilt der Faden über seine Netze (`muldeMemo`)
    const mulde = G.muldeEcken(state, positionsF32, nV, lod, muldeMemo, unterDecke);
    const zunge = schneeZungen(positionsF32); // die Zunge der Schneegrenze je Ecke (`aZunge`, schnee2)
    // DAS ZIEL DER GRÖBEREN STUFE (K51-2, Geomorph nach CDLOD): das Netz der Stufe lod+1 desselben Orts, eine grobe Zelle
    // weiter nach unten gepolstert (das Gitter beginnt zwei grobe Schritte vor dem Chunk, der Crop behält die Zelle vor der
    // Kante — sie ist die Saum-Zelle des unteren Nachbarn, so trifft jeder geteilte Vertex in beiden Chunks dieselbe Fläche),
    // sonst derselbe Bau wie der Chunk der Stufe lod+1; je Vertex sein Ziel samt Normale und Stoff-Farbe (gelaende-core
    // `stufeZiel`). Stufe 3 ist die gröbste.
    const stufe = lod < 3 ? stufeZielNetz(positionsF32, normals, colors, ox, oy, oz, lod + 1) : null;
    // DIE KARTE DES ZIELS (K51-2, w4-b-boden): die Boden-Karte der Morph-Ziele (ohne Grün, wie `_bodenStufeMisch` sie liest) —
    // der Main rastert danach nur, was ein Naht-Morph oder ein Edit an den Zielen bewegt
    const karteZiel = stufe
        ? G.bodenKarte(stufe.ziel, indicesU32, null, cx, cz, cfg, BK.teilung, BK.gruenSchwelle, null, null)
        : null;
    // V9.93 (Wasser-LOD-Naht-Heilung): Wasser-Cells IMMER LOD 0 für naht-
    // freie Wasseroberflächen über LOD-Boundaries hinweg. Für LOD-0-Chunks
    // teilen wir die schon gesampelte `density` (V9.81-Sharing wirkt). Für
    // LOD-1-Chunks samplen wir ein zweites Density-Grid bei LOD 0 (98k
    // Vertices statt 16k) — Mehrkosten bounded durch V9.87-Atlas-Strict-
    // Gate (Hochland-LOD-1-Chunks haben kein Wasser, kein Mehraufwand).
    const waterCells = chunkWasserZellen(cx, cz, lod, saat, density);
    return {
        empty: false,
        positions: positionsF32,
        stufeZiel: stufe ? stufe.ziel : null,
        normalZiel: stufe ? stufe.felder[0] : null,
        farbeZiel: stufe ? stufe.felder[1] : null,
        indices: indicesU32,
        normals,
        colors,
        himmel,
        schutt: fels.schutt,
        felsFeuchte: fels.feuchte,
        mulde,
        zunge,
        moos: fels.moosW, // das Moos des Gesetzes je Ecke (`aMoos`, B15): der Stoff legt dort kein Gras
        karte,
        karteZiel,
        waterCells,
        hTri,
        hN: hoehle.n,
        hKnoten: hoehle.knoten,
        hMuend: hoehle.muend,
        hSeiten: hoehle.seiten,
        hKanten: hoehle.kanten,
        hRand: hoehle.rand,
    };
}

// =============================================================================
// DIE FERNE IM FADEN (B2): der Horizont entsteht hier, nicht im Haupt-Faden. Der Fern-Ring, der Feld-Pass und die Fern-
// Krone des nahen Bodens fragen je Auftrag (`type: "fern"`, `art`: ring · feld · krone · teile) das EINE Gelände-
// Gesetzbuch (Höhe, Schutt) und die EINE Fern-Farbe (Boden unter dem Kronendach, Deckung, Fluss-Anteil) an DEMSELBEN
// Zustand wie jeder Chunk; zurück reisen die Zahlen per Transfer (Lehre 24). Was die Farbe aus dem Haupt-Faden liest
// (die Studio-Laubfarbe der Arten, der Wasser-Körper, die Saison, der Meeresspiegel), reist als Eingabe mit dem Auftrag.
// Bis B2 rechnete der Haupt-Faden all das selbst (Radeon kalt bis zum ersten Bild 3,89 s in `_tickFernRing`, Spike B1).
// =============================================================================

// DER KASTEN QUER ZUM FLUSS (Mirror `AnazhRealm._kastenMittel`): das Mittel eines Ufer-Bands b(|u|) über [d − F/2, d + F/2]
// aus der Stammfunktion des Bands C(s) = ∫₀ˢ b — exakt für ein gerades Segment, stetig in d.
function kastenMittel(C, d, F, p, q, r, s) {
    const a = d - F / 2;
    const b = d + F / 2;
    return (a >= 0 ? C(b, p, q, r, s) - C(a, p, q, r, s) : C(b, p, q, r, s) + C(-a, p, q, r, s)) / F;
}
// die Kronen-Blende: 1 bis zur Kanal-Kante `hw`, smoothstep auf 0 über `kappa` bis zur Krone
function stammUfer(s, hw, kappa) {
    let w = (s - hw) / kappa;
    w = w < 0 ? 0 : w > 1 ? 1 : w;
    return Math.min(s, hw) + kappa * (w - w * w * w + (w * w * w * w) / 2);
}
// das Fluss-Band der Feuchte: 1 bis `inner`, smoothstep auf 0 über `reich`
function stammFeuchte(s, inner, reich) {
    const q = s < inner ? inner : s > inner + reich ? inner + reich : s;
    const v = (inner + reich - q) / reich;
    return Math.min(s, inner) + reich * (0.5 - v * v * v + (v * v * v * v) / 2);
}
// die Bank: (1 − (u − inner) / bank)² auf [inner, inner + bank]
function stammPfad(s, inner, bank) {
    let q = (s - inner) / bank;
    q = q < 0 ? 0 : q > 1 ? 1 : q;
    return (bank * (1 - (1 - q) * (1 - q) * (1 - q))) / 3;
}
// die Bank × die Kronen-Blende: auf [inner, Ende] ein Polynom 5. Grades — Gauß-Legendre mit drei Knoten ist exakt
function stammPfadUfer(s, inner, bank, hw, kappa) {
    const e = Math.min(s, inner + bank, hw + kappa);
    if (!(e > inner)) return 0;
    const m = (inner + e) / 2;
    const h = (e - inner) / 2;
    const f = (u) => {
        const b = 1 - (u - inner) / bank;
        let w = (u - hw) / kappa;
        w = w < 0 ? 0 : w > 1 ? 1 : w;
        return b * b * (1 - w * w * (3 - 2 * w));
    };
    const k = h * Math.sqrt(0.6);
    return h * ((5 / 9) * f(m - k) + (8 / 9) * f(m) + (5 / 9) * f(m + k));
}

// DIE FLÜSSE UNTER EINEM ABDRUCK (K16): je Segment in Reichweite (die Buckets bis F/2 weiter) Abstand, Halbbreite, Weite der
// Bank bis zur Krone, Spiegel, das Mittel der Kronen-Blende und das der Bank des Kanals (`flussBank`) über den Abdruck — die
// Leser (Feuchte, Pfad, Schlick, Strand) falten ihre Bänder genauso und nehmen das Maximum der Segmente. Der Abdruck wächst
// ohne Kappe.
const flussAbdruckMemo = {
    x: NaN,
    z: NaN,
    F: NaN,
    h: null,
    bereit: false,
    n: 0,
    seg: [],
    dist: new Float64Array(32),
    hw: new Float64Array(32),
    kappa: new Float64Array(32),
    sp: new Float64Array(32),
    mu: new Float64Array(32),
    bank: new Float64Array(32),
};
// der Stempel je Segment eines Kanals (`flussAbdruck`): je Anfrage eine neue Zahl, ein Segment mit ihr ist geurteilt — gemerkt je
// Kanal (ein neuer Kanal, eine neue Liste); läuft die Zahl über, beginnt die Marke von vorn
const KANAL_STEMPEL = new WeakMap();
function kanalStempel(kanal) {
    let S = KANAL_STEMPEL.get(kanal);
    const n = (kanal.seg.length / KANAL_FELDER) | 0;
    if (!S || S.marke.length < n) KANAL_STEMPEL.set(kanal, (S = { marke: new Uint32Array(n), n: 0 }));
    if (++S.n > 0xfffffffe) (S.marke.fill(0), (S.n = 1));
    return S;
}
function flussAbdruck(x, z, F) {
    const A = flussAbdruckMemo;
    const h = hydroFor(x, z);
    const bereit = !!(h && h.ready && h.kanal);
    if (A.x === x && A.z === z && A.F === F && A.h === h && A.bereit === bereit) return A;
    A.x = x;
    A.z = z;
    A.F = F;
    A.h = h;
    A.bereit = bereit;
    A.n = 0;
    if (!bereit) return A;
    const kanal = h.kanal;
    const reich = FEUCHTE_FLUSS_REICHWEITE;
    const weite = state.hydroGesetz.dammBreite + state.hydroGesetz.bankWeite;
    const bs = h.bucketSize;
    const bd = h.bucketsDim;
    const bi0 = Math.floor((x - h.originX) / bs);
    const bj0 = Math.floor((z - h.originZ) / bs);
    const nb = Math.ceil(F / 2 / bs);
    // EIN SEGMENT, EIN URTEIL JE ABDRUCK (ankunft2 B1b): das Segment steht in jedem Bucket seiner Reichweite (gelaende-core
    // `addSeg`: Kasten + Krone + Damm + Böschung), der Abdruck läuft (2·nb + 1)² Buckets — ohne Stempel urteilte er dasselbe
    // Segment je Bucket neu (Fern-Ring nach dem Sprung 600 −650 an der OMEN: die Suche 3,8 s Faden von 14,3 s, die Farbe hielt den
    // Horizont bis 4,6–7,8 s). Der Stempel je Segment (`kanalStempel`) urteilt es einmal: ein verworfenes fällt beim nächsten
    // Bucket genauso (Abstand und Reichweite hängen nur an Punkt und Segment), ein genommenes stand schon in der Liste — die Menge
    // ist dieselbe, die Leser nehmen das Maximum (byte-gleich). Band: Ericson 2005, Real-Time Collision Detection §7.7.1 — ein
    // Objekt in mehreren Zellen eines Rasters wird je Anfrage mit einem Zeitstempel nur einmal geprüft.
    const S = kanalStempel(kanal);
    const stempel = S.n;
    for (let bj = bj0 - nb; bj <= bj0 + nb; bj++) {
        if (bj < 0 || bj >= bd) continue;
        for (let bi = bi0 - nb; bi <= bi0 + nb; bi++) {
            if (bi < 0 || bi >= bd) continue;
            const kb = bj * bd + bi;
            for (let q = kanal.ab[kb]; q < kanal.ab[kb + 1]; q++) {
                const si = kanal.idx[q];
                if (S.marke[si] === stempel) continue;
                S.marke[si] = stempel;
                const o = si * KANAL_FELDER;
                const ax = kanal.seg[o];
                const az = kanal.seg[o + 1];
                const bx = kanal.seg[o + 2];
                const bz = kanal.seg[o + 3];
                const hwA = kanal.seg[o + 4];
                const hwB = kanal.seg[o + 5];
                const dA = kanal.seg[o + 6];
                const dB = kanal.seg[o + 7];
                const sA = kanal.seg[o + 8];
                const sB = kanal.seg[o + 9];
                const ex = bx - ax;
                const ez = bz - az;
                const len2 = ex * ex + ez * ez || 1;
                let t = ((x - ax) * ex + (z - az) * ez) / len2;
                if (t < 0) t = 0;
                else if (t > 1) t = 1;
                const dist = Math.hypot(x - (ax + ex * t), z - (az + ez * t));
                const hw = hwA + (hwB - hwA) * t;
                const kappa = Math.max(1e-3, (dA + (dB - dA) * t) / state.hydroGesetz.bankNeigung);
                if (dist - F / 2 >= Math.max(Math.max(1, hw) + reich, hw + kappa + weite)) continue;
                if (A.n === A.dist.length)
                    for (const key of ["dist", "hw", "kappa", "sp", "mu", "bank"]) {
                        const neu = new Float64Array(A[key].length * 2);
                        neu.set(A[key]);
                        A[key] = neu;
                    }
                const n = A.n++;
                A.seg[n] = si;
                A.dist[n] = dist;
                A.hw[n] = hw;
                A.kappa[n] = kappa;
                A.sp[n] = sA + (sB - sA) * t;
                A.mu[n] = kastenMittel(stammUfer, dist, F, hw, kappa);
                // die Bank des Kanals (gelaende-core \`flussBank\`): 1 bis zur Krone, smoothstep auf 0 über dammBreite + bankWeite
                A.bank[n] = kastenMittel(stammUfer, dist, F, hw + kappa, weite);
            }
        }
    }
    return A;
}

// Das Mittel des Magie-Flecks (ss(0,6, 0,85, Rauschen)) über die Verteilung des Rauschens selbst — 32 × 32 Proben, einmal je
// Rausch-Instanz (Mirror `_fleckMittel`).
let fleckMerk = null;
function fleckMittel(noise) {
    if (fleckMerk && fleckMerk.noise === noise) return fleckMerk.wert;
    let m = 0;
    for (let i = 0; i < 32; i++)
        for (let j = 0; j < 32; j++) {
            let t = ((noise.noise2D(i * 7.31 + 0.37, j * 7.31 + 0.71) + 1) * 0.5 - 0.6) / 0.25;
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            m += t * t * (3 - 2 * t);
        }
    fleckMerk = { noise, wert: m / 1024 };
    return fleckMerk.wert;
}

// DIE KONSTANTEN DER FERNE: `state.fern` (Schnappschuss: FOREST, kronenSchatten, Schutt-Gewicht, Fels-Mittel, Gedächtnis)
// und je Auftrag die Laubfarbe der fünf Arten und der Wasser-Körper (`fernAuftrag`). Fehlt etwas, bricht die Ferne laut.
let fernLaub = null;
let fernWasser = null;
// DAS JAHR DER FÜNF ARTEN (w21-laub-jahr-fern, `_fernJahrArten` im Main): je Art ihre Rinde (linear, der Wipfel des Phänotyps)
// und ob sie ihr Laub wirft (der Phänotyp: keine Konifere) — die Teile des Jahrs (`fernFarbeTeile` `jahr`) tragen daraus den
// Laub werfenden Anteil des Dachs und seine kahle Krone.
let fernJahr = null;
function fernK() {
    const K = state.fern;
    if (!K || !K.forest) throw new Error("Fern-Faden: die Konstanten der Ferne fehlen im Zustand (fern)");
    return K;
}

// DAS GEWICHT DES SCHUTTS aus EINEM Höhen-Ruf (Mirror `AnazhRealm._fernSchuttVon`): der Schutthang oder die Wand des Erdbaus.
function fernSchuttVon(aus) {
    const s = aus.schutt > 0 ? aus.schutt : 0;
    const w = aus.wand > 0 ? 1 / fernK().geoSchutt : 0;
    return w > s ? w : s;
}
// DER SCHUTTHANG EINES HÖHEN-RUFS (das Schicht-Gesetz, `hoehe(…, aus).schutt`): was der Fels-Stoff der Ferne vom Rufer liest —
// die Wand des Erdbaus und den Fächer fragt er selbst (`felsStoffPunkt`).
function fernSchutthang(aus) {
    return aus.schutt > 0 ? aus.schutt : 0;
}
const FERN_SCHUTT_AUS = { hang: 0, schutt: 0, wand: 0 };
function fernSchutthangAt(x, z) {
    G.hoehe(state, x, z, false, FERN_SCHUTT_AUS);
    return fernSchutthang(FERN_SCHUTT_AUS);
}
// DER FELS-STOFF DER FERNE (boden#1, die Naht Nah-Erde ↔ Fern-Mittel): DERSELBE Punkt des Gesetzes wie die Nähe (gelaende-core
// `felsStoffPunkt` mit `fern`): das Moos der feuchten Erde, der Fächer unter der Wand, der Anschnitt des Erdbaus in seiner Erde und
// der Schutthang — Moos-Fleck und Fels-Ton als ihr Mittel über die Kante der Abtastung (`fussM`). Bis hier mischte der Faden nur
// den Schutt zum Fels-Mittel (`fernSchutt`, K17-2): Anschnitt, Fächer und Moos fehlten der Ferne (an 16 von 29 Posen eine Naht).
const FERN_FELS_GEFAELLE = { gx: 0, gz: 0 };
let fernFelsO = null;
// DIE STEILHEIT DER MASCHE (takt 7; Schöpfer 6.12.: „wir speichern, entfalten dinge aus dem samen die der ort trägt aber der
// bildschirm nicht sieht“): eine Abtastung der Ferne mit Fuß (`fussM` > 0, Feld und Ring) liest das Gefälle ±2 m an der Fläche,
// die sie zeichnet — gelaende-core `hoehe` ohne Detail mit dem Fuß (`netzStufe`: Ebenen, deren Kante × 2,5 kürzer ist als der
// Fuß, trägt die Masche nicht), dieselbe Zahl wie die Höhe des Felds. Bis hier fragte sie die Voxel-Fläche (`bodenSteilheit`, 4
// Spalten-Suchen voller Tiefe je Abtastung, 36 je Texel): der Feld-Faden baute die 100-m-Ebene des Netzes über 40 km — Meister
// 4496 am Markt, Halde des Fadens 13:38: 292 MB in `N.knoten`, Ebene 2 ≈ 600 000 Knoten gegen 38 000 der Ebene 1.
function fernSteilheit(x, z, fussM, aus) {
    const y = (px, pz) => G.hoehe(state, px, pz, false, undefined, fussM);
    const gx = (y(x + 2, z) - y(x - 2, z)) / 4;
    const gz = (y(x, z + 2) - y(x, z - 2)) / 4;
    aus.gx = Number.isFinite(gx) ? gx : 0;
    aus.gz = Number.isFinite(gz) ? gz : 0;
    return Math.hypot(aus.gx, aus.gz);
}
function fernFelsStoff(x, y, z, out, fussM, schutthang) {
    const FS = state.felsStoff;
    if (!FS) throw new Error("Fern-Farbe: der Fels-Stoff fehlt im Worker-Zustand (felsStoff)");
    if (!fernFelsO || fernFelsO.netz !== FS.netz) fernFelsO = { netz: FS.netz, o: Object.assign({}, FS.netz) };
    const o = fernFelsO.o;
    o.fuss = fussM > 0 ? fussM : FS.netz.fuss;
    const sl = fussM > 0 ? fernSteilheit(x, z, fussM, FERN_FELS_GEFAELLE) : bodenSteilheit(x, z, FERN_FELS_GEFAELLE);
    const ny = 1 / Math.sqrt(1 + sl * sl);
    const nz = -FERN_FELS_GEFAELLE.gz * ny;
    const fm = fussM > 0 ? fussM : 0;
    const fe = (px, pz, py) =>
        px === BODEN_FEUCHTE.x &&
        pz === BODEN_FEUCHTE.z &&
        py === BODEN_FEUCHTE.y &&
        fm === (BODEN_FEUCHTE.fussM > 0 ? BODEN_FEUCHTE.fussM : 0)
            ? BODEN_FEUCHTE.f
            : feuchteAt(px, pz, py, fm);
    G.felsStoffPunkt(state, FS.basis, o, x, y, z, ny, out, fe, FERN_FELS_AUS, nz, schutthang);
    // der Teil des Grunds, der den Schnee trägt (schnee4): der Schutt trägt ihn nicht, wie am nahen Boden (`_bodenStufenKnoten`:
    // Schnee × (1 − Fels)); sein Gewicht ist `aus.schutt` × `o.schutt` (gelaende-core `felsStoffPunkt`)
    const ws = FERN_FELS_AUS.schutt * o.schutt;
    FERN_FELS_AUS.frei = ws < 1 ? 1 - ws : 0;
    return sl;
}
const FERN_FELS_AUS = { fels: 0, schutt: 0, moos: 0, anschnitt: 0, frei: 1 };

// DER FLUSS IN DER MASCHE (K16): der Anteil einer Masche (halbe Kante `hs` m; 0 = ein Punkt), den das Wasser eines Flusses
// deckt — Kasten-Filter des Querschnitts über das nächste Segment.
function fernFlussDeckung(x, z, hs, aus) {
    const fl = hydroDistAt(x, z);
    if (aus) aus.spiegel = fl.spiegel;
    if (!(fl.dist < Infinity)) return 0;
    const w = fl.halfW;
    if (!(hs > 0)) return fl.dist <= w ? 1 : 0;
    return Math.max(0, Math.min(fl.dist + hs, w) - Math.max(fl.dist - hs, -w)) / (2 * hs);
}
function fernFlussTeil(x, z, out, hs) {
    const c = fernFlussDeckung(x, z, hs);
    out[7] = c;
    if (c > 0) out[6] *= 1 - c;
    return out;
}

// DIE NÄSSE DER FERNE (K16): die Form des Gewässers, die die Dichte des Chunks trägt (Kanal, Damm, See-Becken — dieselbe
// Formel wie `terrainBaseDensityCol` bei y = 0), und sein Spiegel aus der EINEN Wasser-Wahrheit (`atlasWaterLevelAt`, der
// Körper ohne Fluss); vor der Hydrosphäre der Meeresspiegel.
// `teile` (optional, ab `o`): die Teile des Spiegels (gelaende-core `spiegelTeile`; vor der Hydrosphäre das Meer, `spiegelMeer`) —
// der Fern-Ring setzt sie zu jeder Stufe der Gezeit zusammen
function fernNass(x, z, law, wl, aus, teile, o) {
    const h = state.hydrosphere;
    if (!h || !h.ready || state.hydroComputing) {
        aus.y = law;
        aus.spiegel = wl;
        if (teile) G.spiegelMeer(teile, o, wl);
        return law < wl;
    }
    const edits = state.voxelEdits && state.voxelEdits.length ? G.editsAm(editKarteFrisch(), x, z) : null;
    const y = G.bodenY(state, x, z, law, edits); // der EINE 2D-Boden des Kerns (relief3: Gewässer nie auf einer Fläche)
    aus.y = y;
    if (teile) G.spiegelTeile(state, x, z, y, teile, o);
    atlasWaterLevelAt(x, z, y, aus);
    aus.spiegel = aus.koerper;
    return y < aus.spiegel;
}

// Der ctx der Nische (phyto-core `forestNische`): die Feuchte unter demselben Abdruck (`fussM`).
let fernNischeCtxMerk = null;
function fernNischeCtx() {
    if (fernNischeCtxMerk && fernNischeCtxMerk.F === fernK().forest) return fernNischeCtxMerk;
    const ctx = {
        F: fernK().forest,
        baseH: 0,
        fussM: 0,
        fbm: forestFbm,
        stufe: waldStufe, // die Höhenstufe der Arten (phyto-core `forestStufe`)
        feuchteAt: (px, pz, sy) => feuchteAt(px, pz, sy, ctx.fussM),
    };
    fernNischeCtxMerk = ctx;
    return ctx;
}

// DIE TEILE EINES FERN-PUNKTS: `out` = [Boden r, g, b · Kronendach r, g, b · Deckung · Wasser-Anteil] (linear). Das Kronendach
// ist die Studio-Laubfarbe der Arten, die der Wald-Generator HIER würfelt (phyto-core `forestNische`), × die Selbstbeschattung
// der Krone; die Deckung ist der gepflanzte Bestand (`forestKronenDeckung`). `fuss` = die Masche, für die der Punkt steht
// (dann das Mittel über sie, `fernFarbeMasche`); `fussM` die Kante einer Abtastung; `schutt` das Gewicht des Schutts aus dem
// Höhen-Ruf, der `y` gab (null: EIN eigener Ruf). `jahr` (optional, w21-laub-jahr-fern): DIE TEILE DES JAHRS je
// Einheit Kronen-Deckung — [Laub der Laub werfenden Arten r, g, b · ihr Anteil an der Deckung · ihre Rinde r, g, b (× Anteil) ·
// ihr Laub in der Tönung des Herbsts ihrer Art r, g, b] (phyto-core `kroneJahrTeile`, `KRONE_JAHR.teile` Zahlen), wie das Dach ×
// Selbstbeschattung; der Leser legt Präsenz und Tönung darüber (phyto-core `kroneImJahr`).
const FERN_KRONEN = [];
// DAS BILD OHNE DIE RODUNG (same.kopplung.aufwaerts S2, phyto-core `rodungBildpaar`): der Auftrag „teile“ mit `ohneRodung` rechnet
// die Fern-Farbe, wie sie ohne die Rodung je Einwohner stünde (`rodungFaktor` 1) — nur für seine Dauer, jeder andere Ruf rodet
let fernOhneRodung = false;
// DER BODEN DER GERODETEN PARZELLE IST IHRE NUTZUNG (same.kopplung.aufwaerts S2, phyto-core `rodungFaktor` 0): gerodetes Land ist
// Acker oder Weide, nie der Waldboden — die Albedo trennt sie aus dem All (Laubwald 0,15–0,18, Nadelwald 0,08–0,15, Gras 0,25,
// nackter Boden 0,17: Markvart & Castañer 2003, Betts & Ball 1997, nach der Albedo-Tafel der Wikipedia). Der Acker trägt die
// Farbe, die der Boden-Stoff des nahen Ackers mischt (siedlung-wege `_zelgenTakt`: die Frucht nach ihrer Deckung, das Grün der
// Stoppel und der Brache, darunter die Erde des Ackers `_ackerErde`) — aus der Ferne ihr Mittel über das Jahr der Zelge
// (fachwerk `flurZelge`, phyto `ackerStand`, Tag für Tag); die Weide den Rasen der Gemarkung (`WIESEN_GRUND`, nach dem Wuchs des
// Orts, siedlung-wege `_gemarkungWeide`). Bis hier lag unter der gerodeten Parzelle dieselbe Boden-Farbe wie unter dem Wald
// (bodenΔ 0,00): das Bildpaar der Tat trug nur die fehlenden Kronen, wo der Wald dünn stand ΔE 4,2–4,56 (Soll ≥ 5).
let fernFlurMerk = null;
let fernZelgeZiel = null; // S10: wohin `fernFlurBoden` die Zelge des Ackers schreibt (nur im Ruf von `fernFarbeTeile`)
function fernFlurBoden(h, out) {
    const P = self.__phytoCore,
        WG = state.wiesenGrund,
        erde = state.fern && state.fern.ackerErde,
        jt = state.ort && state.ort.klimaHeute && state.ort.klimaHeute.jahrTage;
    if (!self.__flurCore) importScripts(QUELLE.spaet.flur);
    const FZ = self.__flurCore.flurZelge;
    if (!P || typeof P.ackerStand !== "function" || !P.ACKER_GESETZ || typeof FZ !== "function")
        throw new Error("Fern-Farbe: phyto `ackerStand` oder fachwerk `flurZelge` fehlen (KERN-PFLICHT)");
    if (!WG || !Array.isArray(erde) || !(jt > 0))
        throw new Error(
            "Fern-Farbe: die Erde des Ackers (fern.ackerErde), der Wiesen-Grund oder die Tage des Jahrs fehlen"
        );
    if (
        !fernFlurMerk ||
        fernFlurMerk.WG !== WG ||
        fernFlurMerk.erde !== erde ||
        fernFlurMerk.jt !== jt ||
        fernFlurMerk.P !== P
    ) {
        const AG = P.ACKER_GESETZ,
            wg = WG.farbe,
            lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)),
            ernte = { sommer: AG.frucht.ernteTag, winter: AG.winter.ernteTag },
            zelgen = [0, 1, 2].map((k) => {
                const m = [0, 0, 0];
                for (let t = 0; t < jt; t++) {
                    const r = FZ(k, 0, t, jt, ernte);
                    const st = r.weide ? null : P.ackerStand(r.tage, r.frucht === "winter" ? AG.winter : undefined);
                    const s = st ? [16, 8, 0].map((b) => lin(((st.farbe >> b) & 255) / 255)) : wg;
                    const d = st ? st.deckung : 0,
                        dg = d + (1 - d) * (r.gruen || 0);
                    for (let i = 0; i < 3; i++) m[i] += (erde[i] * (1 - dg) + s[i] * d + wg[i] * (dg - d)) / jt;
                }
                return m;
            });
        fernFlurMerk = { WG, erde, jt, P, zelgen };
    }
    // die Nutzung der Parzelle: die unteren 16 Bit ihres Hashs (phyto `rodungParzelle`; die oberen entschieden die Rodung, h < q),
    // gleich verteilt — Acker im Anteil des Domesday-Lands (Acker 35 %, Weide und Wiese 25 %, flur-core `anteilAcker`), sonst Weide
    const F = self.__flurCore.FLUR_GESETZ,
        A = F.anteilAcker / (F.anteilAcker + 0.25),
        u = (h * 65536) % 1;
    if (u < A) {
        const z = Math.min(2, Math.floor((3 * u) / A));
        const c = fernFlurMerk.zelgen[z];
        [out[0], out[1], out[2]] = [c[0], c[1], c[2]];
        if (fernZelgeZiel) fernZelgeZiel[z] = 1; // S10: der Ring trägt die Zelge als Wert, der Tag liegt im Stoff
        return out;
    }
    const W = state.ort.wuchs,
        k = W.decke * W.gras,
        wg = WG.farbe;
    for (let i = 0; i < 3; i++) out[i] += (wg[i] - out[i]) * k;
    return out;
}
// `schnee` (optional, schnee4): DER SCHNEE DES PUNKTS ALS WERT, nie als Farbe — [die Zunge der Grenze (gelaende-core
// `schneeZunge`, m), der Teil des Grunds, der ihn trägt (1 − Schutt, `fernFelsStoff`)]; der Stoff legt ihn mit dem Band der
// Welt darüber (`eisSchnee`: glatt(Band, y + Zunge) × frei, Stamm `_schneeAufFarbe`) — ein Sprung der Jahreszeit bestellt nichts.
// `zelge` (optional, S10): DER ACKER DES PUNKTS JE ZELGE ALS WERT — der Teil seines Bodens, den eine Parzelle der Zelge k deckt;
// seine Farbe trägt das Jahresmittel, der Stoff legt den Tag der Welt darüber (`_fernZelgenUniform`: heute − Mittel, `_zelgenTakt`).
function fernFarbeTeile(x, y, z, out, fuss, fussM, schutt, jahr, dicht, schnee, zelge) {
    if (schutt == null) schutt = fernSchutthangAt(x, z);
    if (fuss)
        return fernFlussTeil(
            x,
            z,
            fernFarbeMasche(x, z, out, fuss, jahr, dicht, schnee, zelge),
            Math.max(fuss.ht, fuss.hr)
        );
    if (fussM === undefined)
        return fernFlussTeil(x, z, fernFarbeTeile(x, y, z, out, null, 0, schutt, jahr, dicht, schnee, zelge), 0);
    const core = self.__phytoCore;
    if (
        !core ||
        typeof core.forestNische !== "function" ||
        typeof core.forestBestand !== "function" ||
        typeof core.forestKronenDeckung !== "function"
    )
        throw new Error("Fern-Farbe: phyto-core forestNische/forestBestand/forestKronenDeckung fehlen (KERN-PFLICHT)");
    if (!fernLaub) throw new Error("Fern-Farbe: die Studio-Laubfarbe der Arten fehlt im Auftrag (laub)");
    if (zelge) zelge.fill(0);
    fernZelgeZiel = zelge || null;
    bodenFarbe(x, y, z, out, fussM); // trägt die Nutzung der gerodeten Parzelle selbst (`bodenGerodet`)
    fernZelgeZiel = null;
    const gerodet = bodenGerodet;
    const steil = fernFelsStoff(x, y, z, out, fussM, schutt); // der Fels trägt den Stoff der Form im Kern (A187, `felsStoffPunkt`)
    // der Fels und sein Moos decken den Acker wie seine Farbe (`felsStoffPunkt`: C += (t − C)·w, Moos × (1 − Moos)); die Rodung
    // liegt nur am sanften Hang (phyto `rodungFaktor`), dort ist w ≈ 0
    if (zelge && (zelge[0] || zelge[1] || zelge[2])) {
        const A = FERN_FELS_AUS;
        const frei = Math.max(0, A.frei - A.fels) * (1 - Math.min(1, A.moos));
        for (let c = 0; c < 3; c++) zelge[c] *= frei;
    }
    if (schnee) {
        schnee[0] = G.schneeZunge(state, x, z);
        schnee[1] = FERN_FELS_AUS.frei;
    }
    const K = fernK();
    const ctx = fernNischeCtx();
    const B = core.forestBestand(ctx.fbm, x, z, fussM > 0 ? fussM : 0);
    const sd = B.sd;
    ctx.baseH = state.baseHeight || 0;
    ctx.fussM = fussM > 0 ? fussM : 0;
    ctx.wuchs = state.ort.wuchs; // der Wuchs des Orts dieses Stands (die Tafel `ortGesetz`)
    const N = core.forestNische(x, z, y, sd, ctx);
    const L = fernLaub;
    const w = [N.wF, N.wT, N.wE, N.wB, N.wW];
    const C = K.forest.crown;
    if (!FERN_KRONEN.length || FERN_KRONEN.C !== C) {
        FERN_KRONEN.length = 0;
        for (const art of ["baum_kiefer", "baum_tanne", "baum_eiche", "baum_birke", "baum_erle"])
            FERN_KRONEN.push([0, C[art], art]); // die Art nennt ihre Ertragstafel (phyto-core FOREST_ERTRAG)
        FERN_KRONEN.C = C;
    }
    for (let i = 0; i < 5; i++) FERN_KRONEN[i][0] = w[i];
    // die Rodung je Einwohner am Hang der Masche (ohne sie: das Bildpaar der Tat): ihren Boden legt `bodenFarbe`, hier fällt die Krone
    out[6] =
        core.forestKronenDeckung(
            sd,
            B.geburt,
            FERN_KRONEN,
            K.forest,
            waldStand(x, z),
            waldSchnee(x, z, y),
            waldOrt(x, z),
            state.ort.wuchs.wald,
            steil,
            gerodet ? 0 : 1
        ) * G.formWuchs(state, x, z); // A154: auf frischer Tephra und Lava steht kein Wald (der Bewuchs der Form)
    const S = K.kronenSchatten;
    let summe = 0;
    let r = 0;
    let g = 0;
    let b = 0;
    for (let i = 0; i < 5; i++) {
        summe += w[i];
        r += w[i] * L[i][0];
        g += w[i] * L[i][1];
        b += w[i] * L[i][2];
    }
    const k = summe > 0 ? S / summe : 0;
    out[3] = r * k;
    out[4] = g * k;
    out[5] = b * k;
    if (jahr) {
        const J = fernJahr;
        if (
            !J ||
            !Array.isArray(J.rinde) ||
            !Array.isArray(J.wirft) ||
            !Array.isArray(J.herbst) ||
            J.rinde.length !== 5 ||
            J.wirft.length !== 5 ||
            J.herbst.length !== 5
        )
            throw new Error("Fern-Farbe: das Jahr der Arten fehlt im Auftrag (jahr: rinde · wirft · herbst)");
        core.kroneJahrTeile(w, L, J, S, jahr);
    }
    // DIE DICHTE DES DACHS (B6, phyto-core `forestDachDichte`): je Art ihre Kronen-Fläche × Deckung — das Dach im Blick liest sie
    if (dicht) core.forestDachDichte(FERN_KRONEN, out[6], dicht);
    return out;
}

// DER FUSSABDRUCK DER FERN-FARBE (K16): das Mittel der Masche (`fuss` = { ax, az, ht, hr }) als Kasten über die längere
// Maschen-Seite × 1,5 auf dem GEMEINSAMEN Gitter des Kerns (gelaende-core `fernMaschenGitter`, Crow 1984: der Kasten aus
// Knoten-Werten statt aus eigenen Proben) — jeder Knoten wird einmal gerechnet und von allen Maschen gelesen, die ihn decken
// (vorher 9 eigene Proben je Punkt); exakt für jede Saison (Deckung ā = ⟨a⟩, Krone ⟨k·a⟩/ā, Boden (⟨c⟩ − ⟨c·a⟩)/(1 − ā)) —
// die Teile des Jahrs je Einheit Deckung wie die Krone (⟨j·a⟩/ā).
const FERN_JAHR_T = self.__phytoCore.KRONE_JAHR.teile; // die Zahlen der Teile des Jahrs je Punkt (`kroneJahrTeile`)
const FERN_MASCHE_S = new Float64Array(10);
const FERN_MASCHE_JS = new Float64Array(FERN_JAHR_T);
const FERN_MASCHE_DS = new Float64Array(5);
const FERN_MASCHE_SNS = new Float64Array(4);
const FERN_MASCHE_ZS = new Float64Array(3);
const FERN_GITTER_OUT = {
    stufe: 0,
    L: 0,
    ix0: 0,
    iz0: 0,
    nx: 0,
    nz: 0,
    wx: new Float64Array(8),
    wz: new Float64Array(8),
};
const FERN_KNOTEN_AUS = { hang: 0, schutt: 0, wand: 0 };
// DAS GEDÄCHTNIS DER KNOTEN (ein Gedächtnis einer Funktion: der Schlüssel trägt Knoten und Stufe, die Saat, die Orte, die Rodung
// und die Generation des Rings leeren es); `proben` zählt die gerechneten Knoten — die Uhr der Scheibe liest sie (Nerv
// `fernMascheZuTeuer`).
let fernGitterMemo = { neu: new Map(), alt: new Map(), seed: null, gen: -1, orte: null, rodung: null };
let fernGitterProben = 0;
let fernRingGefaerbt = 0;
let fernGitterGen = -1;
function fernGitterKnoten(ix, iz, L, stufe) {
    const M = fernGitterMemo;
    if (M.seed !== state.seed || M.gen !== fernGitterGen || M.orte !== state.orte || M.rodung !== state.rodung)
        fernGitterMemo = {
            neu: new Map(),
            alt: new Map(),
            seed: state.seed,
            gen: fernGitterGen,
            orte: state.orte,
            rodung: state.rodung,
        };
    const G2 = fernGitterMemo;
    const key = (stufe * 4194304 + ix + 2097152) * 4194304 + iz + 2097152;
    let f = G2.neu.get(key);
    if (f) return f;
    if (!(f = G2.alt.get(key))) {
        const x = ix * L;
        const z = iz * L;
        // die Höhe des Knotens mit seinem Fuß (2 L): Ebenen des Netzes unter der Kante der Box trägt der Knoten nicht (`netzStufe`)
        const y = G.hoehe(state, x, z, false, FERN_KNOTEN_AUS, 2 * L);
        const J = 8 + FERN_JAHR_T;
        f = new Float32Array(J + 10);
        fernFarbeTeile(
            x,
            y,
            z,
            f.subarray(0, 8),
            null,
            2 * L,
            fernSchutthang(FERN_KNOTEN_AUS),
            f.subarray(8, J),
            f.subarray(J, J + 5),
            f.subarray(J + 5, J + 7),
            f.subarray(J + 7, J + 10)
        );
        fernGitterProben++;
    }
    if (G2.neu.size >= fernK().memo) {
        G2.alt = G2.neu;
        G2.neu = new Map();
    }
    G2.neu.set(key, f);
    return f;
}
function fernFarbeMasche(x, z, out, fuss, jahr, dicht, schnee, zelge) {
    const S = FERN_MASCHE_S;
    const SJ = FERN_MASCHE_JS;
    const SD = FERN_MASCHE_DS;
    const SN = FERN_MASCHE_SNS;
    const SZ = FERN_MASCHE_ZS;
    S.fill(0);
    SJ.fill(0);
    SD.fill(0);
    SN.fill(0);
    SZ.fill(0);
    const g = G.fernMaschenGitter(x, z, fuss.ht, fuss.hr, FERN_GITTER_OUT);
    const J = 8 + FERN_JAHR_T;
    for (let i = 0; i < g.nx; i++) {
        const wx = g.wx[i];
        if (wx <= 0) continue;
        for (let j = 0; j < g.nz; j++) {
            const w = wx * g.wz[j];
            if (w <= 0) continue;
            const t = fernGitterKnoten(g.ix0 + i, g.iz0 + j, g.L, g.stufe);
            const a = t[6];
            // der Schnee des Grunds im Mittel wie seine Farbe (je Knoten das Gewicht seines freien Bodens, 1 − Deckung)
            for (let c = 0; c < 2; c++) {
                SN[c] += w * t[J + 5 + c] * (1 - a);
                SN[2 + c] += w * t[J + 5 + c];
            }
            for (let c = 0; c < 3; c++) {
                SZ[c] += w * t[J + 7 + c] * (1 - a); // die Zelgen sind ein Teil des Bodens: ihr Mittel wie seine Farbe
                S[c] += w * t[c];
                S[3 + c] += w * t[c] * a;
                S[6 + c] += w * t[3 + c] * a;
            }
            S[9] += w * a;
            for (let c = 0; c < FERN_JAHR_T; c++) SJ[c] += w * t[8 + c] * a;
            for (let c = 0; c < 5; c++) SD[c] += w * t[J + c];
        }
    }
    // die Gewichte summieren zu 1 (der Selbsttest des Kerns): ⟨·⟩ ist die gewichtete Summe
    const a = S[9];
    const frei = 1 - a;
    for (let c = 0; c < 3; c++) {
        out[c] = frei > 1e-6 ? (S[c] - S[3 + c]) / frei : S[c];
        out[3 + c] = a > 1e-6 ? S[6 + c] / a : 0;
    }
    out[6] = a;
    if (jahr) for (let c = 0; c < FERN_JAHR_T; c++) jahr[c] = a > 1e-6 ? SJ[c] / a : 0;
    if (dicht) for (let c = 0; c < 5; c++) dicht[c] = SD[c];
    if (schnee) for (let c = 0; c < 2; c++) schnee[c] = frei > 1e-6 ? SN[c] / frei : SN[2 + c];
    if (zelge) for (let c = 0; c < 3; c++) zelge[c] = frei > 1e-6 ? SZ[c] / frei : 0;
    return out;
}

// DAS GEDÄCHTNIS DER RING-FARBEN (zwei Generationen à `memo` Punkte): Schnapp-Punkte sind ganzzahlig, der Schlüssel trägt die
// Maschen-Breite in Viertel-Oktaven — ein Re-Anker rechnet nur, was neu ist; die Saat oder die Generation des Mains (`memo`:
// jeder Abschied des Rings, wie bis B2 das Gedächtnis im Haupt-Faden) leert es.
// Ein Eintrag trägt die acht Teile, die des Jahrs (`fernFarbeTeile` `jahr`, FERN_JAHR_T), die fünf der Dichte des Dachs und die
// zwei des Schnees (`fernFarbeTeile` `schnee`: Zunge, frei — kein Wert der Jahreszeit, der Schlüssel braucht sie nicht).
let fernMemo = { neu: new Map(), alt: new Map(), seed: null, gen: -1 };
function fernRingTeile(x, z, law, fuss, schutt, gen) {
    // die Ränder der Siedlungen (`state.orte`, der Saum am Siedlungsrand) tragen die Kronen-Deckung: eine neue Liste leert es
    if (
        fernMemo.seed !== state.seed ||
        fernMemo.gen !== gen ||
        fernMemo.orte !== state.orte ||
        fernMemo.rodung !== state.rodung
    )
        fernMemo = { neu: new Map(), alt: new Map(), seed: state.seed, gen, orte: state.orte, rodung: state.rodung };
    const key = x * 4194304 + z + Math.round(4 * Math.log2(Math.max(1, fuss.ht))) * 17592186044416;
    let f = fernMemo.neu.get(key);
    if (f) return f;
    if (!(f = fernMemo.alt.get(key))) {
        const J = 8 + FERN_JAHR_T;
        f = new Float32Array(J + 10);
        fernFarbeTeile(
            x,
            law,
            z,
            f.subarray(0, 8),
            fuss,
            undefined,
            schutt,
            f.subarray(8, J),
            f.subarray(J, J + 5),
            f.subarray(J + 5, J + 7),
            f.subarray(J + 7, J + 10)
        );
        fernRingGefaerbt++;
    }
    if (fernMemo.neu.size >= fernK().memo) {
        fernMemo.alt = fernMemo.neu;
        fernMemo.neu = new Map();
    }
    fernMemo.neu.set(key, f);
    return f;
}

// DIE KAMM-KRONE (ferne.K3, w10-ferne, `_kammKroneTakt`): die Bäume DESSELBEN Bestands, deren Krone den Kamm gegen den Himmel
// trägt (phyto-core `forestKammKronen`) — der Plan (`planForestCell`) mit dem FERN-LESER des Bodens: die Fläche ist das Gesetz
// ohne Detail (dieselbe Funktion, die der Ring zeichnet und die Station als Kamm misst, `_terrainMacroSurfaceY(x, z, false)`),
// Wasser, Steilheit (±2 m wie `bodenSteilheit`), Feuchte, Ort und Same wie der Wald-Faden (`waldCtx`); das Urteil der
// Kronen-Schüchternheit ist das EINE `forestStehende`. Per Transfer zurück: je Baum KAMM_FELDER Zahlen, die Arten.
// DAS GEDÄCHTNIS HÄLT, WAS SEIN LESER LIEST (stadt-am-schirm, Gebot 7): je Band-Zelle ihre stehenden Kronen des Dachs
// (`forestStehende` nurDach) gepackt, KAMM_ZELLE Zahlen je Baum [x, z, Art, s, T, Fuß] in EINEM Float64Array, die Art als Index
// in `arten` — je Same und Stand (`stand` des Mains), die Zellen des Ankers (`neu`) und des letzten (`alt`), bis der neue seinen
// Kreis gelesen hat. Die geborenen Darts (`planForestCell`) leben nur im Auftrag: bis hier hielt das Gedächtnis sie selbst, mit
// Fächern und Fenstern ≈ 10 kB je Zelle, bis 65 536 Zellen — an der Stadt 490 MB, 82 % des kamm-Fadens (Radeon, s = 48).
const KAMM_ZELLE = 6;
const KAMM_LEER = new Float64Array(0);
let kammStand = { schluessel: null, anker: null, az: 0, neu: new Map(), alt: new Map(), arten: [], artIdx: new Map() };
function kammPacken(KS, stehen) {
    if (!stehen.length) return KAMM_LEER;
    const p = new Float64Array(stehen.length * KAMM_ZELLE);
    for (let i = 0, j = 0; i < stehen.length; i++, j += KAMM_ZELLE) {
        const t = stehen[i];
        let ai = KS.artIdx.get(t.sp);
        if (ai === undefined) KS.artIdx.set(t.sp, (ai = KS.arten.push(t.sp) - 1));
        [p[j], p[j + 1], p[j + 2], p[j + 3], p[j + 4], p[j + 5]] = [t.x, t.z, ai, t.s, t.T, t.surfaceY];
    }
    return p;
}
function kammKrone(msg) {
    const pc = self.__phytoCore;
    if (!pc || typeof pc.forestKammKronen !== "function")
        throw new Error("Kamm-Krone: phyto-core forestKammKronen fehlt (KERN-PFLICHT)");
    const schluessel = state.seed + "|" + msg.seedInt + "|" + msg.stand;
    if (kammStand.schluessel !== schluessel)
        kammStand = { schluessel, anker: null, az: 0, neu: new Map(), alt: new Map(), arten: [], artIdx: new Map() };
    const KS = kammStand;
    const anker = msg.ax + "," + msg.az;
    if (KS.anker !== anker) [KS.anker, KS.az, KS.alt, KS.neu] = [anker, 0, KS.neu, new Map()];
    KS.az += (msg.azBis == null ? 2 * Math.PI : msg.azBis) - (msg.azVon || 0);
    const law = (x, z) => G.hoehe(state, x, z, false);
    let [bx, bz, by] = [NaN, NaN, null];
    const ctx = {
        F: fernK().forest,
        baseH: state.baseHeight || 0,
        extras: msg.extras,
        fbm: forestFbm,
        stand: waldStand,
        schnee: waldSchnee,
        stufe: waldStufe,
        ort: waldOrt,
        orte: waldOrte(), // die Rodung je Einwohner (phyto-core `rodungFaktor`): dieselbe Liste wie der Saum
        wuchs: state.ort.wuchs,
        surfaceYAt: (x, z) => {
            [bx, bz, by] = [x, z, law(x, z)];
            return by;
        },
        waterYAt: (x, z) => landWaterLevelAt(x, z, x === bx && z === bz ? by : law(x, z)),
        slopeAt: (x, z) => Math.hypot((law(x + 2, z) - law(x - 2, z)) / 4, (law(x, z + 2) - law(x, z - 2)) / 4),
        feuchteAt: (x, z, sy) => feuchteAt(x, z, sy),
        ortFrei: (x, z, T) => ortFrei(x, z, T),
    };
    // die geborenen Darts der Zellen, die dieser Auftrag liest (Band-Zellen und ihr Fenster ±FOREST_URTEIL_REICH): sie
    // fallen mit ihm
    const imAuftrag = new Map();
    const geboren = (cx, cz) => {
        const k = cx * 1048576 + cz;
        let a = imAuftrag.get(k);
        if (!a) imAuftrag.set(k, (a = pc.planForestCell(cx, cz, msg.seedInt, ctx)));
        return a;
    };
    const stehende = (cx, cz) => {
        const k = cx * 1048576 + cz;
        let p = KS.neu.get(k);
        if (!p) {
            if ((p = KS.alt.get(k))) KS.alt.delete(k);
            else p = kammPacken(KS, pc.forestStehende(cx, cz, geboren, ctx.F.pack, true));
            KS.neu.set(k, p);
        }
        const out = new Array(p.length / KAMM_ZELLE);
        for (let i = 0, j = 0; j < p.length; i++, j += KAMM_ZELLE)
            out[i] = { x: p[j], z: p[j + 1], sp: KS.arten[p[j + 2]], s: p[j + 3], T: p[j + 4], surfaceY: p[j + 5] };
        return out;
    };
    const t0 = self.performance ? self.performance.now() : Date.now();
    // DAS AUGE (B5): die Höhe der Kamera über dem Grund des Ankers — der Umriss gilt dem Blick, der ihn sieht (bis B5 vier feste
    // Augen 2/25/60/120 m: aus 190 m sah die Kamera Kämme, die keines von ihnen trug)
    if (!Number.isFinite(msg.augeY)) throw new Error("Kamm-Krone: das Auge fehlt im Auftrag (augeY)");
    const grundY = law(msg.ax, msg.az);
    const r = pc.forestKammKronen({
        ax: msg.ax,
        az: msg.az,
        grundY,
        augen: [msg.augeY - grundY],
        dVon: msg.dVon,
        dBis: msg.dBis,
        azN: msg.azN,
        azVon: msg.azVon,
        azBis: msg.azBis,
        marsch: msg.marsch,
        hMax: msg.hMax,
        tiefeM: msg.tiefeM,
        saumM: msg.saumM,
        cell: ctx.F.cell,
        hoehe: law,
        stehende,
        art: (sp) => msg.arten[sp] || null,
    });
    if (KS.az >= 2 * Math.PI - 1e-9) KS.alt = new Map(); // der Anker las seinen Kreis: die Zellen des letzten fallen
    const ms = (self.performance ? self.performance.now() : Date.now()) - t0;
    return {
        antwort: { baeume: r.baeume, arten: r.arten, zellen: r.zellen, rufe: r.rufe, kandidaten: r.kandidaten, ms },
        transfer: [r.baeume.buffer],
    };
}

// DER AUFTRAG DER FERNE. ring: je Punkt (x, z, Masche ht/hr, Reihen-Radius, Bau-Zone) die Gesetzes-Höhe (in der Bau-Zone
// mit dem vollen Gesetz gemischt, die Deck-Mischung), der Schutt, Fläche und Spiegel des Bodens (`fernNass`), der Fluss der
// Masche (Anteil und Spiegel) und die Teile (trocken; nasse Punkte jenseits der Bau-Zone tragen keine — dort setzt der Main
// nur den Spiegel). feld: je Texel die Höhe (f32 wie das Feld) und die Fern-Farbe × Saison (y, r, g, b). krone: je Punkt das
// Kronendach sRGB in 8 Bit und die Deckung (Wasser 0). teile: die Teile an Punkten (die Linsen) — mit `y` an der Höhe, sonst am
// Gesetz; mit `ht` als Masche; `roh` ohne den Fluss-Anteil (fussM 0); `nurHoehe` nur Höhe, Schutt und Nässe.
// DIE KRONE IN DER MASCHE (bauen.K4, der Fern-Ring zeigt den Edit): die höchste Fläche des Felds (`voxelSurfaceY`) über der
// Mitte jedes Füll-Edits in der Masche des Ring-Punkts — der ungerundeten um den Anker (ax, az): Winkel `ang` ± ht / rad (die
// halbe Winkel-Breite π/W), Radius rad/√q … rad·√q (q der Reihen-Faktor der Schale); die Maschen tilen die Schale, je Mitte
// trägt sie EINE Ecke (die gezeichnete liegt auf dem Snap-Gitter). Fern zeigt sich ein Turm, ein Damm, eine Schüttung als das
// Maximum ihrer Masche (die Silhouette); −Infinity ohne Füll-Edit darin. `merk` hält je Mitte die Fläche für einen Auftrag.
function fernKrone(ax, az, rad, ang, ht, q, merk) {
    const edits = state.voxelEdits;
    let top = -Infinity;
    if (!edits || !edits.length) return top;
    const [lo, hi, halb] = [rad / Math.sqrt(q), rad * Math.sqrt(q), ht / rad];
    for (const e of edits) {
        if (!e || e.mode !== "fill") continue;
        const re = Math.hypot(e.x - ax, e.z - az);
        const da = Math.atan2(e.z - az, e.x - ax) - ang;
        if (!(re > lo && re <= hi) || Math.abs(da - 2 * Math.PI * Math.round(da / (2 * Math.PI))) > halb) continue;
        const key = e.x + "," + e.z;
        if (!merk.has(key)) merk.set(key, voxelSurfaceY(e.x, e.z) ?? -Infinity);
        top = Math.max(top, merk.get(key));
    }
    return top;
}

// DIE TEILUNG DER SCHALE 0 IM FADEN (w14-ankunft-weg, FUND 06.11. `stamm/gelaende-fern.js:1782`): je Dreieck frei · Naht ·
// getragen nach der Regel des maskNode (`fernTeilungKlassen`), dazu die zwei Index-Listen fester Länge (frei, Naht; die
// Rest-Plätze entartet) und die Ecken der Naht-Dreiecke (`randV`) — per Transfer zurück (Lehre 24); der Haupt-Faden setzt nur
// die Listen ein (`_fernRingTeilung`). Bis hier urteilte er jede Regung der Maske selbst: swiftshader kalt bis zum ersten
// Bild 281–353 ms (`_fernRingKlassen` 186–268), Radeon 134 ms. Eingang: die Maske (`daten` n×n×4, Zelle0 i0/j0), die Lage
// der Schale 0 (`P`), ihr volles Index-Muster (`I`), das alte Urteil mit dem Fenster der Regung (`alt`, K51-4).
function fernTeilung(msg) {
    const { P, I, alt } = msg;
    const nT = I.length / 3;
    const klasse = new Uint8Array(nT);
    const sMax = fernTeilungKlassen(msg.daten, msg.n, msg.i0, msg.j0, msg.span, P, I, klasse, alt);
    const frei = new I.constructor(I.length);
    const naht = new I.constructor(I.length);
    const randV = new Uint8Array(P.length / 3);
    let kf = 0;
    let kn = 0;
    for (let t = 0; t < nT; t++) {
        if (klasse[t] === 2) continue;
        const ziel = klasse[t] === 0 ? frei : naht;
        const o = klasse[t] === 0 ? kf : kn;
        ziel[o] = I[t * 3];
        ziel[o + 1] = I[t * 3 + 1];
        ziel[o + 2] = I[t * 3 + 2];
        if (klasse[t] === 0) kf += 3;
        else kn += 3;
    }
    for (let o = 0; o < kn; o++) randV[naht[o]] = 1;
    return {
        antwort: { klasse, sMax, frei, naht, randV, n: [kf / 3, kn / 3, nT - (kf + kn) / 3] },
        transfer: [klasse.buffer, frei.buffer, naht.buffer, randV.buffer],
    };
}
// DAS URTEIL JE DREIECK (rein; der CPU-Spiegel des maskNode über den Kasten eines Dreiecks, ± `eps` gegen die f32-Rundung
// des Fragments). FREI (0): kein gezeichneter Chunk liegt im Kasten ± (1½ s_max + eps) — kein Punkt darin ist Chunk oder
// Band eines Chunks (`_fernRingRegel` 0 überall). GETRAGEN (2): jede Zelle im Kasten ± eps ist gezeichnet, und wo der
// Kasten ein Band der Zelle berührt (unten bis 1½ w, oben ab span − ½ w, w = die größte Stufe der 3 × 3 wie im Knoten),
// trägt der Nachbar jenseits (gezeichnet, dieselbe Stufe), in der Ecke auch der schräge (`_fernRingRegel` 2 überall).
// Sonst NAHT (1): dort urteilt der Knoten je Fragment.
function fernTeilungKlassen(D, n, i0, j0, span, P, I, klasse, alt) {
    const eps = 0.05;
    // DIE ZELLEN EINMAL JE URTEIL (Lehre 25, w4-ankunft): gezeichnet (`bz`), Stufe (`sz`) und die größte Stufe der 3 × 3
    // (`wz`, die Breite jedes Saums) je Zelle, dazu die Summen-Tafel der gezeichneten (`q`, (n+1)²) — ein Dreieck fragt
    // „frei" in vier Lesern statt Zelle um Zelle und den Saum in einem statt neun; dieselben Zahlen (f64), dasselbe Urteil
    const nn = n * n;
    const bz = new Uint8Array(nn);
    const sz = new Float64Array(nn);
    const wz = new Float64Array(nn);
    const q = new Int32Array((n + 1) * (n + 1));
    let sMax = 0;
    let a0 = n;
    let a1 = -1;
    let b0 = n;
    let b1 = -1;
    for (let b = 0; b < n; b++)
        for (let a = 0; a < n; a++) {
            const z = b * n + a;
            if (D[z * 4] / 255 > 0.5) {
                bz[z] = 1;
                sz[z] = (D[z * 4 + 1] / 255) * 25.5;
                sMax = Math.max(sMax, sz[z]);
                a0 = Math.min(a0, a);
                a1 = Math.max(a1, a);
                b0 = Math.min(b0, b);
                b1 = Math.max(b1, b);
            }
            q[(b + 1) * (n + 1) + a + 1] =
                bz[z] + q[b * (n + 1) + a + 1] + q[(b + 1) * (n + 1) + a] - q[b * (n + 1) + a];
        }
    for (let b = 0; b < n; b++)
        for (let a = 0; a < n; a++) {
            let w = 0;
            for (let db = Math.max(0, b - 1); db <= Math.min(n - 1, b + 1); db++)
                for (let da = Math.max(0, a - 1); da <= Math.min(n - 1, a + 1); da++) w = Math.max(w, sz[db * n + da]);
            wz[b * n + a] = w;
        }
    const B = (a, b) => a >= 0 && b >= 0 && a < n && b < n && bz[b * n + a] === 1;
    const S = (a, b) => (B(a, b) ? sz[b * n + a] : 0);
    const rand = 1.5 * sMax + eps;
    // DAS FENSTER (`alt`, K51-4): das Urteil eines Dreiecks liest die Zellen im Kasten ± rand und deren Nachbarn — liegt keine
    // geänderte Zelle darin, gilt sein altes Urteil; wechselt die größte Stufe (`sMax`, die Breite jedes Saums), alle neu
    const F = alt && alt.sMax === sMax ? alt.fenster : null;
    for (let t = 0; t < klasse.length; t++) {
        const p = I[t * 3] * 3;
        const r3 = I[t * 3 + 1] * 3;
        const r = I[t * 3 + 2] * 3;
        const x0 = Math.min(P[p], P[r3], P[r]);
        const x1 = Math.max(P[p], P[r3], P[r]);
        const z0 = Math.min(P[p + 2], P[r3 + 2], P[r + 2]);
        const z1 = Math.max(P[p + 2], P[r3 + 2], P[r + 2]);
        if (
            F &&
            (Math.floor((x1 + rand) / span) - i0 + 1 < F[0] ||
                Math.floor((x0 - rand) / span) - i0 - 1 > F[2] ||
                Math.floor((z1 + rand) / span) - j0 + 1 < F[1] ||
                Math.floor((z0 - rand) / span) - j0 - 1 > F[3])
        ) {
            klasse[t] = alt.klasse[t];
            continue;
        }
        // frei: kein gezeichneter Chunk im Kasten ± rand
        const ra0 = Math.max(a0, Math.floor((x0 - rand) / span) - i0);
        const ra1 = Math.min(a1, Math.floor((x1 + rand) / span) - i0);
        const rb0 = Math.max(b0, Math.floor((z0 - rand) / span) - j0);
        const rb1 = Math.min(b1, Math.floor((z1 + rand) / span) - j0);
        const n1 = n + 1;
        if (
            ra0 > ra1 ||
            rb0 > rb1 ||
            q[(rb1 + 1) * n1 + ra1 + 1] - q[rb0 * n1 + ra1 + 1] - q[(rb1 + 1) * n1 + ra0] + q[rb0 * n1 + ra0] === 0
        ) {
            klasse[t] = 0;
            continue;
        }
        // getragen: jede Zelle im Kasten ± eps gezeichnet, jedes berührte Band vom Nachbarn getragen
        let getragen = true;
        const ca0 = Math.floor((x0 - eps) / span) - i0;
        const ca1 = Math.floor((x1 + eps) / span) - i0;
        const cb0 = Math.floor((z0 - eps) / span) - j0;
        const cb1 = Math.floor((z1 + eps) / span) - j0;
        for (let a = ca0; a <= ca1 && getragen; a++)
            for (let b = cb0; b <= cb1 && getragen; b++) {
                if (!B(a, b)) {
                    getragen = false;
                    break;
                }
                const s = S(a, b);
                const w = wz[b * n + a];
                const ox = (a + i0) * span;
                const oz = (b + j0) * span;
                const uX = Math.max(x0 - eps, ox) - ox < 1.5 * w;
                const oX = Math.min(x1 + eps, ox + span) - ox > span - 0.5 * w;
                const uZ = Math.max(z0 - eps, oz) - oz < 1.5 * w;
                const oZ = Math.min(z1 + eps, oz + span) - oz > span - 0.5 * w;
                const tr = (da, db) => B(a + da, b + db) && S(a + da, b + db) === s;
                getragen =
                    (!uX || tr(-1, 0)) &&
                    (!oX || tr(1, 0)) &&
                    (!uZ || tr(0, -1)) &&
                    (!oZ || tr(0, 1)) &&
                    (!(uX && uZ) || tr(-1, -1)) &&
                    (!(uX && oZ) || tr(-1, 1)) &&
                    (!(oX && uZ) || tr(1, -1)) &&
                    (!(oX && oZ) || tr(1, 1));
            }
        klasse[t] = getragen ? 2 : 1;
    }
    return sMax;
}

// DAS DACH IM BLICK (B6, phyto-core `forestDachImBlick`) eines Punkts im Abstand `dist` (waagrecht) und `hoch` unter dem Auge:
// die Höhe des Walds gegen den Himmel (eben gerechnet, n = +y: v·n = hoch ÷ Strahl, wie das Feld) und die TOLERANZ DES AUGES —
// um wie viele Meter darf das Auge steigen oder sinken, bis das Dach am Schirm um 1 Bildpunkt wandert (`brennweite` px je m in 1 m
// Abstand, der Schirm des Wirts: `_brennweite`). `aus` = [Dach, Toleranz]. Leer (keine Dichte) → [0, ∞].
// DER WEG ENDET AM FUSS DER ECKE (erleben.bild.ferne S1, die Zacken): eine Ecke trägt nur die Kronen über ihrem Fuß — `fussM` m
// längs des Blicks (die radiale Tiefe der Masche, die Kante des Texels). Der Blick läuft durch die Schicht der Wipfel (Dicke H, die
// höchste Art am Ort) über höchstens `fussM` waagrecht: weg ≤ fussM / H, also v·n ≥ H / fussM (nie unter dem senkrechten Weg 1).
// Bis hier lief der streifende Weg bis 1 000 (die Grenze der Rechnung, `KRONE_BLICK.wegMax`): jede Ecke mit 1 % Deckung stand
// auf voller Wipfel-Höhe, die Nachbar-Ecke ohne Wald auf 0 — vom Dorf aus 0 ↔ 25 m zwischen Ecken im Abstand 13 m, im Bild
// spitze Pyramiden über der Ebene. Die Lücke über die Weglänge ist Beer–Lambert (Chason, Baldocchi & Huston 1991, P = e^(−G·L·weg)).
function fernDachImBlick(dicht, dist, hoch, brennweite, aus, fussM) {
    const pc = self.__phytoCore;
    const J = fernJahr;
    if (!J || !Array.isArray(J.hoehe) || J.hoehe.length !== 5)
        throw new Error("Fern-Dach: die Wipfel-Höhen der Arten fehlen im Auftrag (jahr.hoehe)");
    if (!(brennweite > 0)) throw new Error("Fern-Dach: die Brennweite des Schirms fehlt im Auftrag (brennweite)");
    // ein PUNKT (Masche 0, die Ecke des Rings als Bezug des Felds) hat den Fuß 0: sein Blick ist der senkrechte (v·n = 1) — nur
    // ein fehlender oder negativer Fuß bricht (gate:worker-dichte, TEIL M: bis relief4 warf der Punkt, der Auftrag „ring" fiel)
    if (!(fussM >= 0))
        throw new Error("Fern-Dach: der Fuß der Ecke fehlt (fussM, die Tiefe der Masche längs des Blicks)");
    let leer = true;
    let H = 0;
    for (let c = 0; c < 5; c++)
        if (dicht[c] > 0) {
            leer = false;
            if (J.hoehe[c] > H) H = J.hoehe[c];
        }
    if (leer || !FERN_KRONEN.length) return ((aus[0] = 0), (aus[1] = Infinity), aus);
    const vnFuss = Math.min(1, H / fussM);
    const strahl = (h) => Math.max(Math.abs(h) / Math.hypot(dist, h), vnFuss);
    const d0 = pc.forestDachImBlick(FERN_KRONEN, dicht, J.hoehe, strahl(hoch));
    const d1 = pc.forestDachImBlick(FERN_KRONEN, dicht, J.hoehe, strahl(hoch + 1));
    const pxJeM = brennweite / Math.hypot(dist, hoch);
    aus[0] = d0;
    aus[1] = 1 / Math.max(Math.abs(d1 - d0) * pxJeM, 1e-9);
    return aus;
}

function fernAuftrag(msg) {
    // DAS GITTER DER HORIZONT-KARTE (ferne.K4, `_horizontGitterTakt`): nz Zeilen à nx Punkte ab (x0, z0) im Abstand d — die Höhe
    // des Gesetzes ohne Detail (dieselbe Funktion wie `_terrainMacroSurfaceY(x, z, false)` im Main), per Transfer zurück.
    if (msg.art === "gitter") {
        const hoehen = new Float32Array(msg.nx * msg.nz);
        for (let j = 0; j < msg.nz; j++)
            for (let i = 0; i < msg.nx; i++)
                hoehen[j * msg.nx + i] = G.hoehe(state, msg.x0 + i * msg.d, msg.z0 + j * msg.d, false);
        return { antwort: { hoehen }, transfer: [hoehen.buffer] };
    }
    if (msg.art === "kamm") return kammKrone(msg);
    fernLaub = msg.laub;
    fernWasser = msg.wasser;
    fernJahr = msg.jahr;
    const p = msg.punkte;
    const n = (p.length / 2) | 0;
    const wl = msg.wl;
    const aus = { hang: 0, schutt: 0, wand: 0 };
    const nass = { y: 0, spiegel: 0, koerper: 0 };
    if (msg.art === "ring") {
        const law = new Float64Array(n);
        const voll = new Float64Array(n).fill(NaN);
        const schutt = new Float32Array(n);
        const nassY = new Float64Array(n);
        const spiegel = new Float64Array(n);
        // DIE GEZEIT IM RING (planet.wasser.gezeiten): je Punkt die Teile seines Spiegels (gelaende-core `spiegelTeile`) — der Wirt
        // setzt sie zu jeder Stufe der Gezeit zusammen (`_fernRingY`); `spiegel` ist ihre Summe zur Stufe des Fadens
        const TS = G.SPIEGEL_TEILE;
        const spiegelTeile = new Float64Array(n * TS);
        const flussC = new Float64Array(n);
        const flussSp = new Float64Array(n);
        const teile = new Float32Array(n * 8).fill(NaN);
        const jahr = new Float32Array(n * FERN_JAHR_T); // die Teile des Jahrs je Punkt (`fernFarbeTeile` `jahr`)
        const schnee = new Float32Array(n * 2); // der Schnee je Punkt als Wert (`fernFarbeTeile` `schnee`: Zunge, frei)
        const zelge = new Float32Array(n * 3); // der Acker je Zelge als Wert (S10, `fernFarbeTeile` `zelge`)
        const krone = new Float64Array(n);
        // DAS DACH DES PUNKTS (B6, `fernDachImBlick`): die Höhe des Walds gegen den Himmel vom Auge (`augeY`) — der Stoff des Rings
        // hebt ihn um sie, wo kein echter Wald zeichnet (`_fernDachLift`), `law` bleibt das Gesetz des Bodens. `dachTol`: um so viele
        // Meter darf das Auge steigen oder sinken, bis ein Dach jenseits der Bau-Zone (dort trägt es der Boden-Satz) am Schirm um
        // 1 px wandert — dann bestellt der Wirt neu (`_fernDachAuge`)
        const dach = new Float64Array(n);
        const dachTol = new Float64Array([Infinity]);
        const dd = [0, 0];
        if (!Number.isFinite(msg.augeY)) throw new Error("Fern-Ring: das Dach braucht das Auge (augeY)");
        const fl = { spiegel: NaN };
        const fuss = { ax: 0, az: 0, ht: 0, hr: 0 };
        const deck = msg.deckZoneRad;
        const kronen = new Map();
        // DIE UHR DER SCHEIBE (ankunft2 B1b, der Halter des Horizonts): ms je Glied des Punkts — Boden · Krone · Nass und Fluss · Farbe
        // und Dach — die Antwort trägt sie, der Wirt summiert sie je Ring (`fr._fadenMs`); [4] die gerechneten Knoten des Gitters,
        // [5] die gefärbten Punkte (der Nerv `fernMascheZuTeuer` liest beide)
        const uhr = new Float64Array(6);
        fernGitterGen = msg.memo | 0;
        const proben0 = fernGitterProben;
        const punkte0 = fernRingGefaerbt;
        let tu = performance.now();
        const lap = (i) => {
            const t = performance.now();
            uhr[i] += t - tu;
            tu = t;
        };
        for (let k = 0; k < n; k++) {
            const x = p[k * 2];
            const z = p[k * 2 + 1];
            tu = performance.now();
            // die Kimm-Schalen fragen mit ihrer Masche (gelaende-core `netzStufe`), die festen mit 0 = das ganze Netz (platz52 A162)
            let L = G.hoehe(state, x, z, false, aus, msg.fussM[k]);
            const s = fernSchuttVon(aus);
            const sh = fernSchutthang(aus);
            const zone = msg.zone[k] === 1;
            lap(0);
            // die Krone der Füll-Edits in der Masche hebt das Gesetz; der Ring legt sie auch über Naht und Feld (`_fernRingY`)
            // der Anker der Masche je Punkt (A154): der Ring um das Auge, die Schale einer Gelände-Form um ihren Schlot
            fuss.ax = msg.fax[k];
            fuss.az = msg.faz[k];
            krone[k] = fernKrone(fuss.ax, fuss.az, msg.rad[k], msg.ang[k], msg.ht[k], msg.q[k], kronen);
            lap(1);
            if (zone) {
                const V = G.hoehe(state, x, z, true);
                voll[k] = V;
                const rad = msg.rad[k];
                if (rad <= deck * 1.35) {
                    const w = rad <= deck ? 1 : (deck * 1.35 - rad) / (deck * 0.35);
                    L = L + (V - L) * w - 0.3 * w;
                }
            }
            law[k] = L = Math.max(L, krone[k]);
            schutt[k] = s;
            lap(0);
            fernNass(x, z, L, wl, nass, spiegelTeile, k * TS);
            nassY[k] = nass.y;
            spiegel[k] = nass.spiegel;
            fuss.ht = msg.ht[k];
            fuss.hr = msg.hr[k];
            flussC[k] = fernFlussDeckung(x, z, Math.max(fuss.ht, fuss.hr), fl);
            flussSp[k] = fl.spiegel;
            lap(2);
            // die Farbe des Bodens trägt jeder Punkt, den eine Stunde der Gezeit freilegt (nur der immer nasse spart sie)
            if (!zone && nass.y < G.spiegelNiedrigst(spiegelTeile, k * TS, nass.y, wl, state.gezeit && state.gezeit.faktor)) continue; // prettier-ignore
            const f = fernRingTeile(x, z, L, fuss, sh, msg.memo | 0);
            teile.set(f.subarray(0, 8), k * 8);
            jahr.set(f.subarray(8, 8 + FERN_JAHR_T), k * FERN_JAHR_T);
            schnee.set(f.subarray(13 + FERN_JAHR_T, 15 + FERN_JAHR_T), k * 2);
            zelge.set(f.subarray(15 + FERN_JAHR_T, 18 + FERN_JAHR_T), k * 3);
            fernDachImBlick(
                f.subarray(8 + FERN_JAHR_T, 13 + FERN_JAHR_T),
                msg.weit[k], // der Abstand zum Auge (in der Schale einer Form nicht ihr Radius)
                msg.augeY - nass.y,
                msg.brennweite,
                dd,
                2 * fuss.hr
            );
            // DER ORT LICHTET DAS DACH (w28-orte-horizont): die Masche einer Ecke ist am Horizont breiter als der Rand eines Orts
            // (1,6–2,5 km: 150–265 m gegen 100–150 m) — ihre Dichte trägt den Wald um ihn, und das Dach stand über seinen Häusern
            // (bis 28 m). Es ist 0, wo der nächste Rand (`waldOrt`, die Ränder `state.orte`) näher liegt als die halbe Masche (`fuss.ht`
            // · `fuss.hr`), und wächst über die nächste halbe linear auf das volle: keine Ecke eines Dreiecks über dem Ort trägt Kronen —
            // der Preis des groben Rings: die Lichtung erscheint in der Ferne bis eine Masche größer als nah
            const halb = Math.max(fuss.ht, fuss.hr);
            dach[k] = dd[0] * Math.min(1, Math.max(0, waldOrt(x, z) / halb - 1));
            if (!zone && dd[1] < dachTol[0]) dachTol[0] = dd[1];
            lap(3);
        }
        uhr[4] = fernGitterProben - proben0;
        uhr[5] = fernRingGefaerbt - punkte0;
        const antwort = {
            uhr,
            law,
            voll,
            schutt,
            nassY,
            spiegel,
            spiegelTeile,
            flussC,
            flussSp,
            teile,
            jahr,
            schnee,
            zelge,
            krone,
            dach,
            dachTol,
        };
        return { antwort, transfer: Object.values(antwort).map((a) => a.buffer) };
    }
    if (msg.art === "feld") {
        const daten = new Float32Array(n * 4);
        // DER SCHNEE DES TEXELS ALS WERT (schnee4): der Teil der Farbe, den der Grund trägt und der den Schnee trägt — (1 − Dach im
        // Blick) × (1 − Wasser) × frei (`fernFarbeTeile` `schnee`); das Panorama legt den Schnee mit dem Band der Welt über ihn
        // (`eisSchnee` an der Höhe des Treffers). Die Zunge trägt die Masche des Felds nicht (418–934 m über Rauschen ohne Mittel).
        const schnee = new Float32Array(n);
        const tn = new Float32Array(2);
        let dBlick = 0;
        let hMax = -Infinity;
        if (!(msg.naht > 0) || !(msg.hr > 0) || !(msg.azN > 0))
            throw new Error("Fern-Feld: die Masche des Felds fehlt (naht · hr · azN)");
        const fuss = { ax: msg.ax, az: msg.az, ht: 0, hr: msg.hr };
        const t = new Float32Array(8);
        const tj = new Float32Array(FERN_JAHR_T);
        const td = new Float32Array(5);
        const dd = [0, 0];
        const R = fernWasser;
        const sai = msg.saison;
        // DAS JAHR DES FELDS (w21-laub-jahr-fern): die Krone liest Präsenz und Tönung des Bilds nach DEMSELBEN Gesetz wie
        // Ring und Boden (phyto-core `kroneImJahr`, Zahlen-Algebra) — das Laub fällt, die Nadel steht, die kahle Krone deckt
        const pc = self.__phytoCore;
        if (!pc || typeof pc.kroneImJahr !== "function" || !Number.isFinite(msg.praesenz))
            throw new Error("Fern-Feld: das Jahr der Krone fehlt (phyto-core kroneImJahr · praesenz)");
        // der Herbst je Art (jahreslauf#2): das Gewicht der Herbst-Stütze und die Tönung der Stütze
        if (!Number.isFinite(msg.herbst) || !fernJahr || !Array.isArray(fernJahr.stuetze))
            throw new Error("Fern-Feld: der Herbst je Art fehlt (herbst · jahr.stuetze)");
        const Sh = fernJahr.stuetze;
        // DIE KRONE IM BLICK (B4, phyto-core `kroneImBlick`): das Dach deckt auf dem Weg des Blicks vom Auge (`augeY`) zum Texel —
        // das Feld ist eben gerechnet (n = +y: v·n = Höhe ÷ Abstand), wie die Lücke von oben bisher in jeden Blick
        if (typeof pc.kroneImBlick !== "function" || !Number.isFinite(msg.augeY))
            throw new Error("Fern-Feld: die Krone im Blick fehlt (phyto-core kroneImBlick · augeY)");
        const Z = pc.WIND_ZAHLEN;
        const pr = msg.praesenz;
        const kanal = (c, S, vn) => {
            const j = pc.kroneImJahr(Z, pr, S, t[3 + c], tj[c], tj[3], tj[4 + c], tj[7 + c], msg.herbst, Sh[c]);
            const jd = Math.max(j.deckung, 1e-4);
            const d = pc.kroneImBlick(Z, t[6] * jd, vn, 1);
            dBlick = d;
            return (t[c] + (j.farbe / jd - t[c]) * d) * (1 - t[7]) + R[c] * t[7];
        };
        for (let k = 0; k < n; k++) {
            const px = p[k * 2];
            const pz = p[k * 2 + 1];
            // DIE MASCHE DES TEXELS (w28-feld-fuss): das Feld nennt dem Gesetz die Weite seiner Masche (die Wurzel ihrer
            // Fläche: Azimut-Breite am Radius × radiale Zeile, 418 m an 8 km … 934 m an 40 km) — der Kern liest die Ebenen
            // des Netzes, die sie trägt (gelaende-core `netzStufe`). Die Reihe AN DER NAHT (ihre Mitte näher als eine
            // Zeile am Rand des Rings, `msg.naht`) fragt wie der Ring, ohne Fuß: beide Seiten tragen dort dieselbe Zahl.
            const dist = Math.hypot(px - msg.ax, pz - msg.az);
            fuss.ht = (Math.PI * dist) / msg.azN;
            const masche = dist - msg.naht < 2 * msg.hr ? 0 : Math.sqrt(4 * fuss.ht * msg.hr);
            // die Höhe und der Schutt in f32, wie das Feld sie trägt
            const law = Math.fround(G.hoehe(state, px, pz, false, aus, masche));
            const s = Math.fround(fernSchutthang(aus));
            const wet = fernNass(px, pz, law, wl, nass);
            const y = wet ? nass.spiegel : nass.y;
            let r = R[0];
            let g = R[1];
            let b = R[2];
            let yD = y;
            if (!wet) {
                fernFarbeTeile(px, y, pz, t, fuss, undefined, s, tj, td, tn);
                const vn = (msg.augeY - y) / Math.hypot(dist, msg.augeY - y);
                r = kanal(0, sai.r, vn);
                g = kanal(1, sai.g, vn);
                b = kanal(2, sai.b, vn);
                schnee[k] = (1 - dBlick) * (1 - t[7]) * tn[1];
                // DAS DACH DES FELDS (B6): die Fläche des Panoramas trägt den Wald wie der Ring (`fernDachImBlick`)
                yD = y + fernDachImBlick(td, dist, msg.augeY - y, msg.brennweite, dd, 2 * msg.hr)[0];
            }
            daten[k * 4] = yD;
            daten[k * 4 + 1] = r;
            daten[k * 4 + 2] = g;
            daten[k * 4 + 3] = b;
            if (yD > hMax) hMax = yD;
        }
        return { antwort: { daten, schnee, hMax }, transfer: [daten.buffer, schnee.buffer] };
    }
    if (msg.art === "krone") {
        const rgba = new Uint8Array(n * 4);
        // die Teile des Jahrs in zwei Schichten der Fern-Karte (w21-laub-jahr-fern): [Laub der Laub werfenden Arten sRGB ·
        // ihr Anteil] und [ihre Rinde × Anteil sRGB · 1], je Schicht n Texel
        const jahr = new Uint8Array(n * 8);
        // dazu das Laub in der Tönung des Herbsts seiner Art (jahreslauf#2, Schicht 5 der Fern-Karte, sRGB · 1)
        const herbst = new Uint8Array(n * 4);
        const t = new Float32Array(8);
        const tj = new Float32Array(FERN_JAHR_T);
        // DAS DACH DES NAHEN BODENS (B6): je Texel die Höhe des Walds im Blick vom Auge des Backens (`auge` x, y, z) in Stufen von
        // `dachStufe` m (`AnazhRealm.FERN_DACH_STUFE`) (Schicht 4 der Fern-Karte, Alpha, linear) — der Boden-Stoff hebt den Grund um sie, wo kein echter Wald
        // zeichnet (`_fernDachLift`); `dachTol` wie der Ring
        const dachA = new Uint8Array(n * 4);
        const dachTol = new Float64Array([Infinity]);
        const td = new Float32Array(5);
        const dd = [0, 0];
        const A = msg.auge;
        if (!A || !Number.isFinite(A.x) || !Number.isFinite(A.y) || !Number.isFinite(A.z) || !(msg.dachStufe > 0))
            throw new Error(
                "Fern-Krone (nah): das Dach braucht das Auge des Backens und seine Stufe (auge · dachStufe)"
            );
        const sRGB = (c) => {
            const v = c <= 0 ? 0 : c >= 1 ? 1 : c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
            return Math.round(v * 255);
        };
        const lin = (c) => Math.round(Math.max(0, Math.min(1, c)) * 255);
        // die Kante eines Texels (der Fuß seines Dachs, `fernDachImBlick`): der Abstand zweier Nachbarn der Zeile
        const texelM = n > 1 ? Math.hypot(p[2] - p[0], p[3] - p[1]) : 0;
        for (let k = 0; k < n; k++) {
            const x = p[k * 2];
            const z = p[k * 2 + 1];
            const o = k * 4;
            // Wasser trägt keine Krone (der Ring: Deckung 0 auf dem Spiegel)
            if (fernNass(x, z, G.hoehe(state, x, z, false, aus), wl, nass)) continue;
            fernFarbeTeile(x, nass.y, z, t, undefined, undefined, fernSchutthang(aus), tj, td);
            fernDachImBlick(td, Math.hypot(x - A.x, z - A.z), A.y - nass.y, msg.brennweite, dd, texelM);
            dachA[o + 3] = Math.min(255, Math.round(dd[0] / msg.dachStufe));
            if (dd[1] < dachTol[0]) dachTol[0] = dd[1];
            rgba[o] = sRGB(t[3]);
            rgba[o + 1] = sRGB(t[4]);
            rgba[o + 2] = sRGB(t[5]);
            rgba[o + 3] = lin(t[6]);
            jahr[o] = sRGB(tj[0]);
            jahr[o + 1] = sRGB(tj[1]);
            jahr[o + 2] = sRGB(tj[2]);
            jahr[o + 3] = lin(tj[3]);
            jahr[n * 4 + o] = sRGB(tj[4]);
            jahr[n * 4 + o + 1] = sRGB(tj[5]);
            jahr[n * 4 + o + 2] = sRGB(tj[6]);
            jahr[n * 4 + o + 3] = 255;
            herbst[o] = sRGB(tj[7]);
            herbst[o + 1] = sRGB(tj[8]);
            herbst[o + 2] = sRGB(tj[9]);
            herbst[o + 3] = 255;
        }
        return {
            antwort: { rgba, jahr, herbst, dach: dachA, dachTol },
            transfer: [rgba.buffer, jahr.buffer, herbst.buffer, dachA.buffer],
        };
    }
    if (msg.art === "teile") {
        fernOhneRodung = msg.ohneRodung === true;
        try {
            return fernTeile(msg, n, p, wl, aus, nass);
        } finally {
            fernOhneRodung = false;
        }
    }
    throw new Error("Fern-Faden: unbekannte Art des Auftrags (" + msg.art + ")");
}
// der Auftrag „teile“: je Punkt die Teile der Fern-Farbe, die Höhe des Gesetzes, der Schutt und die Nässe
function fernTeile(msg, n, p, wl, aus, nass) {
    {
        const teile = new Float32Array(n * 8);
        const jahrA = new Float32Array(n * FERN_JAHR_T); // die Teile des Jahrs (w21-laub-jahr-fern), wie der Ring sie trägt
        const law = new Float64Array(n);
        const schutt = new Float32Array(n);
        const nassA = new Uint8Array(n);
        const t = new Float32Array(8);
        const tj = new Float32Array(FERN_JAHR_T);
        const fuss = msg.ht ? { ax: msg.ax, az: msg.az, ht: 0, hr: 0 } : null;
        for (let k = 0; k < n; k++) {
            const x = p[k * 2];
            const z = p[k * 2 + 1];
            const L = G.hoehe(state, x, z, msg.detail === true, aus);
            const s = fernSchuttVon(aus);
            law[k] = L;
            schutt[k] = s;
            nassA[k] = fernNass(x, z, L, wl, nass) ? 1 : 0;
            if (msg.nurHoehe) continue;
            const y = msg.y ? msg.y[k] : L;
            if (fuss) {
                fuss.ht = msg.ht[k];
                fuss.hr = msg.hr[k];
            }
            const sh = fernSchutthang(aus);
            if (msg.roh && fuss) fernFarbeMasche(x, z, t, fuss, tj);
            else if (msg.roh) fernFarbeTeile(x, y, z, t, null, 0, sh, tj);
            else fernFarbeTeile(x, y, z, t, fuss, undefined, sh, tj);
            teile.set(t, k * 8);
            jahrA.set(tj, k * FERN_JAHR_T);
        }
        return {
            antwort: { teile, jahr: jahrA, law, schutt, nass: nassA },
            transfer: [teile.buffer, jahrA.buffer, law.buffer, schutt.buffer, nassA.buffer],
        };
    }
}
