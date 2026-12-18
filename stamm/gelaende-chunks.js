class AnazhRealm_gelaende_chunks {
    // ===== ATLAS · Gelaende/chunks — Voxel-Worker · Chunk-Bau · Streaming · Edits · Dirty-Remesh =====
    // Lazy-Singleton: spawnt den Voxel-Density-Worker (off-thread CPU, integriert
    // seit V9.90, voll engagiert V17.118 — der Mesh-Bau läuft off-main-thread, nur
    // der Spieler-Chunk sync). Der Determinismus-Test bewacht die bit-identische
    // Spiegelung zum Main-Thread. (NICHT GPU — der WebGPU-Density-Compute ist abgeklemmt.)
    // `tausch` (der heiße Tausch des Fadens, `_fadenTausch`): der neue Faden entsteht NEBEN dem alten aus der Quelle von jetzt — er
    // hört wie jeder Voxel-Faden, aber der Wirt hängt ihn erst nach seinem `ack` ein (kein init, kein Eintritt hier)
    _getVoxelWorker(tausch = false) {
        if (this.state.voxelWorker && !tausch) return this.state.voxelWorker;
        if (typeof Worker === "undefined") return null;
        // DER FADEN ENTSTEHT AUS DER EINEN QUELLE (`_fadenQuelle`, w28-faden-quelle): steht ihr Blob noch nicht, kommt der Faden mit
        // ihm — sein init trägt dann die Welt, die bis dahin wartete (`_voxelWeltWartet`, `_hydroWarte`, `_bodenWarte`); der Strom
        // baut bis dahin keinen Chunk im Haupt-Faden (er wartet auf die Hydrosphäre, die nur der Faden rechnet).
        const Q = this._quelleStand();
        if (!Q.url) {
            // die Geburt liest den Stand der Quelle, nie den Wert des Versprechens; bleibt die Adresse aus, nennt die Stufe `faden`
            // des Starts es laut (`START_STUFEN`)
            if (!Q.voxel) Q.voxel = this._fadenQuelle().then(() => Q.url && this._getVoxelWorker());
            return null;
        }
        try {
            const worker = new Worker(Q.url, { name: "voxel" });
            if (!tausch) this._ladeMarke("faden"); // die Stufe des Starts: der Voxel-Faden ist geboren
            // die EINE Tafel der Rückfragen: ein nachgeborener Faden behält sie, die Antworten des alten (eine Kachel im Flug) kommen an
            if (!this.state.voxelWorkerPending) this.state.voxelWorkerPending = new Map();
            worker.onmessage = (e) => {
                const msg = e.data;
                if (!msg || !msg.type) return;
                if (msg.type === "density-grid-result" && msg.requestId) {
                    const pending = this.state.voxelWorkerPending.get(msg.requestId);
                    if (pending) {
                        this.state.voxelWorkerPending.delete(msg.requestId);
                        pending.resolve(new Float32Array(msg.density));
                    }
                } else if (msg.type === "chunk-mesh-result" && msg.requestId) {
                    // Voller Mesh-Build vom Worker: alle 5 Arrays als Transferable (zero-copy).
                    // `empty` = degenerierter Chunk (kein Iso) → Resolve mit Sentinel.
                    const pending = this.state.voxelWorkerPending.get(msg.requestId);
                    if (pending) {
                        this.state.voxelWorkerPending.delete(msg.requestId);
                        if (msg.empty) {
                            pending.resolve({ empty: true, lod: msg.lod | 0, vonPlatte: !!msg.vonPlatte });
                        } else {
                            pending.resolve({
                                empty: false,
                                lod: msg.lod | 0,
                                positions: new Float32Array(msg.positions),
                                // das Ziel der gröberen Stufe je Vertex (K51-2, Geomorph), null in der gröbsten Stufe; das
                                // Morph-Ziel (das der Geomorph beschreibt) und in der gröbsten Stufe Normalen- und Farb-Ziel
                                // sind eigene Kopien des Fadens (Karte hydro-faden: der Haupt-Faden kopiert nie)
                                stufeZiel: msg.stufeZiel ? new Float32Array(msg.stufeZiel) : null,
                                morphZiel: new Float32Array(msg.morphZiel),
                                normalZiel: new Float32Array(msg.normalZiel),
                                farbeZiel: new Float32Array(msg.farbeZiel),
                                normals: new Float32Array(msg.normals),
                                indices: new Uint32Array(msg.indices),
                                colors: new Float32Array(msg.colors),
                                // der Stoff (K17-2): Himmels-Sicht und Schutt je Vertex, die Feuchte des Mooses je Netz
                                himmel: new Float32Array(msg.himmel),
                                schutt: new Float32Array(msg.schutt),
                                felsFeuchte: msg.felsFeuchte,
                                // die Mulde des Gesetzes je Vertex (wetter.K2, gelaende-core `muldeEcken`)
                                mulde: new Float32Array(msg.mulde),
                                // die Zunge der Schneegrenze je Vertex (gelaende-core `schneeZunge`, schnee2): `aZunge`
                                zunge: new Float32Array(msg.zunge),
                                // das Moos des Gesetzes je Vertex (gelaende-core `felsStoff` moosW, B15): `aMoos`
                                moos: new Float32Array(msg.moos),
                                // die Boden-Karte des Netzes (w4-b-boden, gelaende-core `bodenKarte` im Faden): undefined heißt,
                                // der Faden lieferte keine (der Einbau bricht laut), null: das Netz trägt kein Dreieck
                                karte:
                                    msg.karteHoehe === undefined
                                        ? undefined
                                        : msg.karteHoehe && {
                                              hoehe: new Float32Array(msg.karteHoehe),
                                              gruen: new Uint8Array(msg.karteGruen),
                                              zellen: new Int16Array(msg.karteZellen),
                                          },
                                // die Karte der Morph-Ziele (null in der gröbsten Stufe), ihre Lage das Morph-Ziel des Fadens
                                karteZiel: msg.zielHoehe
                                    ? {
                                          hoehe: new Float32Array(msg.zielHoehe),
                                          gruen: new Uint8Array(msg.zielGruen),
                                          zellen: new Int16Array(msg.zielZellen),
                                      }
                                    : null,
                                // DER BODEN KOMMT FERTIG (w4-b-boden2): die Bau-Nummer, unter der der Faden das Netz hält
                                // (sein Geomorph, `_bodenEin`), seine Naht und die Vorlage seines Bereichs im Satz
                                bid: msg.bid,
                                naht: msg.naht,
                                satz: msg.satz,
                                waterCells: new Uint8Array(msg.waterCells),
                                zid: msg.zid || null, // die Zellen behält der Faden unter dieser Nummer (das Wasser-Sheet)
                                vonPlatte: !!msg.vonPlatte, // ein Treffer der Platte des Fadens (der Warm-Start)
                                // die Antwort eines getauschten Fadens (`_fadenTausch`): seine Bau- und Zell-Nummern gelten im neuen
                                // Faden nicht — das Netz reist ganz zu ihm, die Zellen reicht der Main selbst (`_buildVoxelChunkDataFromWorkerMesh`)
                                altFaden: worker !== this.state.voxelWorker,
                                // der Höhlen-Graph (Welle 7): je Dreieck die Zelle seiner Luft + Zellen · Seiten · Portale
                                hoehle: msg.hTri
                                    ? {
                                          tri: new Int32Array(msg.hTri),
                                          n: msg.hN | 0,
                                          knoten: new Float32Array(msg.hKnoten),
                                          muend: new Float32Array(msg.hMuend),
                                          seiten: new Float32Array(msg.hSeiten),
                                          kanten: new Float32Array(msg.hKanten),
                                          rand: new Int32Array(msg.hRand),
                                      }
                                    : null,
                            });
                        }
                    }
                } else if (msg.type === "water-sheet-result" && msg.requestId) {
                    // B1 (V18.345) — der OFF-THREAD-Wasser-Sheet (Streaming, CA-frei).
                    // Die rohen Geometrie-Arrays kommen zero-copy via Transferable;
                    // `_applyWorkerWaterSheet` macht daraus die BufferGeometry + Mesh.
                    const pending = this.state.voxelWorkerPending.get(msg.requestId);
                    if (pending) {
                        this.state.voxelWorkerPending.delete(msg.requestId);
                        if (msg.fehlt) {
                            pending.resolve({ fehlt: msg.fehlt }); // Verweise ohne Zellen im Faden (`_workerBuildWaterSheet`)
                        } else if (msg.empty) {
                            pending.resolve({ empty: true });
                        } else {
                            const blatt = {
                                empty: false,
                                positions: new Float32Array(msg.positions),
                                indices: new Uint32Array(msg.indices),
                            };
                            // jedes Merkmal der Wasser-Ecke aus der EINEN Liste (gelaende-core `WASSER_ECKE`, A250)
                            for (const m of globalThis.__gelaendeCore.WASSER_ECKE)
                                blatt[m.name] = new Float32Array(msg[m.name]);
                            pending.resolve(blatt);
                        }
                    }
                } else if (msg.type === "spiegel-feld-result" && msg.requestId) {
                    // D10 — ein Rechteck des Spiegel-Felds (`_voxelWorkerSpiegel`), zero-copy per Transferable
                    const pending = this.state.voxelWorkerPending.get(msg.requestId);
                    if (pending) {
                        this.state.voxelWorkerPending.delete(msg.requestId);
                        pending.resolve({
                            hoehen: new Uint16Array(msg.hoehen),
                            stoff: new Uint8Array(msg.stoff),
                            hoechste: new Float32Array(msg.hoechste),
                        });
                    }
                } else if (msg.type === "hydro-result" && msg.requestId) {
                    // die Region aus dem Faden (Karte hydro-faden): jedes Feld per Transfer (`hydroAntwort`), der Empfang ist
                    // `_hydroAn`. Flüsse und Seen liest im Spiel niemand: sie kommen als Bytes, ihr erster Leser (Linse, Tor)
                    // entpackt sie einmal (streaming.K5: bis dahin klonten sie 0,7 MB je Minute Fahrt in den Haupt-Faden)
                    const pending = this.state.voxelWorkerPending.get(msg.requestId);
                    if (pending) {
                        this.state.voxelWorkerPending.delete(msg.requestId);
                        const r = msg.region;
                        let d = null;
                        for (const k of ["rivers", "lakes"])
                            Object.defineProperty(r, k, {
                                get: () => (d = d || JSON.parse(new TextDecoder().decode(r.daten)))[k],
                            });
                        pending.resolve(msg);
                    }
                } else if (msg.type === "chunk-wasser-result" && msg.requestId) {
                    // DIE ZELLEN NUR DES WASSERS (`_chunkWasserNeu`, der Takt des Pegels): zero-copy per Transfer
                    const pending = this.state.voxelWorkerPending.get(msg.requestId);
                    if (pending) {
                        this.state.voxelWorkerPending.delete(msg.requestId);
                        pending.resolve({ waterCells: new Uint8Array(msg.waterCells), zid: msg.zid || null });
                    }
                } else if (msg.type === "tuch-gitter-result" && msg.requestId) {
                    // DAS GITTER DES TUCHS AUS DEM FADEN (`_tuchVorbau`, Schnitt 3)
                    const pending = this.state.voxelWorkerPending.get(msg.requestId);
                    if (pending) {
                        this.state.voxelWorkerPending.delete(msg.requestId);
                        pending.resolve(msg.gitter);
                    }
                } else if (msg.type === "genesis-plan-result" && msg.requestId) {
                    // DER GENESIS-ORT AUS DEM FADEN (Pflicht F): der Plan v2 und die Zeit seines Auftrags (`_genesisPlanBestellen`)
                    const pending = this.state.voxelWorkerPending.get(msg.requestId);
                    if (pending) {
                        this.state.voxelWorkerPending.delete(msg.requestId);
                        pending.resolve(msg);
                    }
                } else if (msg.type === "stau-result") {
                    // DER STAU AUS DEM FADEN (`_stauFelder`): die Felder gehen in den Zustand (`_stauAn`)
                    this._stauAn(msg);
                } else if (msg.type === "boden-morph") {
                    // DER GEOMORPH AUS DEM FADEN (w4-b-boden2): je gemorphtem Netz die fertigen Puffer — der Takt legt sie an; der
                    // Morph eines getauschten Fadens fällt (`_fadenTausch`: der neue hält jedes Netz und morpht es neu)
                    if (worker === this._bodenFaden) this._bodenAntwort(msg);
                } else if (msg.type === "ack" && msg.requestId) {
                    const pending = this.state.voxelWorkerPending.get(msg.requestId);
                    if (pending) {
                        this.state.voxelWorkerPending.delete(msg.requestId);
                        pending.resolve(true);
                    }
                } else if (msg.type === "error") {
                    if (msg.requestId) {
                        const pending = this.state.voxelWorkerPending.get(msg.requestId);
                        if (pending) {
                            this.state.voxelWorkerPending.delete(msg.requestId);
                            // der Wurf trägt den Stapel des Fadens (die Zeile, die warf), nie nur die Meldung
                            pending.reject(
                                Object.assign(new Error(msg.message), msg.stapel ? { stack: msg.stapel } : null)
                            );
                        }
                    }
                    this.log(`Voxel-Worker-Fehler (${msg.op}): ${msg.message}`, "ERROR");
                    if (msg.op === "stau") this._stauAn(msg); // der Stau bricht laut (`_stauAn`: `_bruchMelden`)
                    // der Nerv des Treffers (gelaende-core `platteTrefferHaelt`): die Platte hielt das Netz eines fremden Kopfs
                    if (msg.op === "platte") this._bruchMelden("PLATTE: " + msg.message);
                }
            };
            worker.onerror = (err) => {
                this.log(`Voxel-Worker-Fehler: ${err.message}`, "ERROR");
                this.state.voxelWorkerReady = false;
            };
            if (tausch) return worker;
            this.state.voxelWorker = worker;
            // DER FADEN DES BODENS (w4-b-boden2): er hält jedes Netz und morpht die Nähte — derselbe Faden, auch wenn eine
            // Test-Naht den Bau-Weg aushängt (`state.voxelWorker` null, die Wasser-Linse baut synchron): der Ring bleibt sein Spiegel
            this._bodenFaden = worker;
            // DER INIT DER GEBURT (B-K2) trägt den Stand (Seed, Gesetz, voxelEdits); jeder Auftrag reist hinter ihm
            // (`_voxelFadenAuftrag`), nie mit einem neuen init. Kommt der Faden erst nach der Weltgen (der Blob-Weg), trägt dieser
            // init schon die Welt: der Strom darf ihn fragen. Verwirft der Faden ihn, bricht es laut beim Namen.
            this._voxelWorkerSyncState({ op: "init" }).catch((e) => this._stoffBruch("der Voxel-Faden (init)", e));
            // die Eintritte und Austritte des Bodens, die auf einen Faden warteten (der Blob-Weg, `_bodenEin`), hinter seinem init
            for (const [m, t] of this._bodenWarte || []) worker.postMessage(m, t);
            this._bodenWarte = null;
            // DIE REGIONEN DIESER WELT (streaming.K5): der Stand trägt keine — ein Faden, der nach ihrer Bestellung geboren wird,
            // rechnet jede selbst direkt hinter seinem init (ohne Rückfrage: der Main hält sie). Bis dahin baute ein
            // nachgeborener Voxel-Faden jeden Chunk ohne Fluss und See (werk-im-wasser: 0 Häuser an 8 Uferorten, das Bild trocken)
            for (const [key, e] of this._hydroBestellt || [])
                if (e.gepostet) worker.postMessage({ type: "hydro", key, origin: e.origin });
            // die Bestellungen der Weltgen, die auf den Faden warteten (der Blob-Weg), reisen hinter seinem init
            if (this._voxelWeltWartet) for (const post of this._hydroWarte || []) post();
            this._hydroWarte = null;
            return worker;
        } catch (e) {
            // LAUT (K22): ohne Faden baut niemand den Chunk-Stoff — der Bruch meldet sich beim Namen, nie still mit null
            this._stoffBruch("der Voxel-Faden startet nicht", e);
            return null;
        }
    }

    // DIE EINE SKRIPT-QUELLE ALLER FÄDEN (w28-faden-quelle): EIN Faden der Quelle (`_quelleFaden`, geboren mit der Seite aus einem
    // Blob ohne eigene Anfrage) holt jede Datei, die ein Faden lädt oder liest, EINMAL je Adresse (absolut, mit `?v=`) als Blob
    // und reicht sie weiter — den Fäden des Gesetzes die Adresse, aus der sie entstehen (`_fadenQuelle`), Buch und Werk ihre
    // Dateien über je einen eigenen Port (`_foundryQuelleSenden`), der Klang-Werkstatt ihren Kern. Kein Faden stellt eine eigene
    // HTTP-Anfrage für ein Skript, das ein anderer auch lädt: bis hier holte jeder selbst, und im Kalt-Boot blieb ein später hinter
    // dem Cache-Eintrag eines anderen in `HTTP_CACHE_OPEN_OR_CREATE_ENTRY` stehen und startete nie (GTX 1050 kalt am Mess-Server
    // ohne Köpfe 16 von 21 Boots, mit dem Kopf-Satz des echten Servers 12 von 12: das erste Bild kam als kahler Boden; Buch und
    // Werk blieben in 3 von 82 Zeugen-Boots stumm). Der Haupt-Faden liest kein Byte und wartet auf keinen Abruf: holte er selbst
    // (fetch → Blob), las er jeden Blob in Takten des vollen Boots — der Voxel-Faden kam bei 10,3 statt 3,3 s, der erste Chunk bei
    // 13,4 statt 6,6 s. Der Stand am Wirt (EIN Feld, er trägt die Seite): der Faden der Quelle, seine offenen Fragen, die Adresse
    // der Fäden des Gesetzes (`url`, ihr Versprechen `faden`) und die Geburt des Voxel-Fadens, die auf sie wartet (`voxel`).
    _quelleStand() {
        if (this._quelle) return this._quelle;
        const Q = (this._quelle = { worker: null, nr: 1, warte: new Map(), faden: null, url: null, voxel: null });
        const fn = (m) => "function " + m.toString();
        const boot = `(${fn(AnazhRealm._quelleFaden)})(${fn(AnazhRealm._foundryQuelle)}, ${fn(AnazhRealm._modulImporte)});`;
        Q.worker = new Worker(URL.createObjectURL(new Blob([boot], { type: "text/javascript" })), { name: "quelle" });
        Q.worker.onmessage = (e) => {
            const m = e.data;
            const w = m && Q.warte.get(m.nr);
            if (!w) return;
            Q.warte.delete(m.nr);
            if (m.fehler) w.reject(new Error(m.fehler));
            else w.resolve(m);
        };
        // LAUT (K22): ohne den Faden der Quelle entsteht kein Faden — der EINE Melder nennt ihn beim Namen
        Q.worker.onerror = (ev) =>
            this._bruchMelden("QUELLE: der Faden der Quelle fällt — " + ((ev && ev.message) || "Boot-Fehler"));
        return Q;
    }
    // EINE Frage an den Faden der Quelle (die Antwort trägt dieselbe Nummer); `transfer`: die Ports, die er bedienen soll
    _quelleFrage(msg, transfer) {
        const Q = this._quelleStand();
        const nr = Q.nr++;
        return new Promise((resolve, reject) => {
            Q.warte.set(nr, { resolve, reject });
            Q.worker.postMessage(Object.assign({ nr }, msg), transfer || []);
        });
    }
    // DIE PORTS DER QUELLE (w28-faden-quelle): der Wirt reicht jedem Faden in `faeden` einen eigenen Port (`quelle-port`) und
    // fragt den Faden der Quelle (`frage`: `foundry` — die Dateien des Studio-Starts, `dateien` — eine Liste), der jedem Port seine
    // Dateien als Blobs schickt (`{ type: "quelle", tafel: [[Adresse, Blob], …] }`) — Faden zu Faden, der Haupt-Faden reicht nur
    // die Ports. LAUT (K22): fällt die Quelle, bricht es beim Namen.
    _quelleReiche(faeden, frage) {
        const ports = faeden.map((w) => {
            const k = new MessageChannel();
            w.postMessage({ type: "quelle-port", port: k.port2 }, [k.port2]);
            return k.port1;
        });
        this._quelleFrage(Object.assign({ ports }, frage), ports).catch((e) =>
            this._stoffBruch(`die Quelle der Fäden fällt (${frage.type})`, e)
        );
    }
    // DIE QUELLE DER FÄDEN DES GESETZES: jeder Faden (Voxel, Wald, Streu, Fern, Feld, Ort, Kamm) entsteht aus EINEM Blob des
    // Fadens der Quelle — vorn die Tafel der Blob-Adressen seiner Dateien (`FADEN_QUELLE`: die Kerne in Ladefolge, was er spät
    // braucht; `self.__anazhQuelle`), dahinter der Faden; seine `importScripts` lesen nur sie. Gefragt mit der Seite (`init`),
    // damit die Adresse steht, wenn die Weltgen den Faden ruft. LAUT (K22): fällt die Quelle, kommt kein Faden — der Strom wartet
    // auf die Hydrosphäre, die nur er rechnet.
    _fadenQuelle() {
        const S = this._quelleStand();
        if (S.faden) return S.faden;
        const Q = AnazhRealm.FADEN_QUELLE;
        const u = (p) => new URL(`${p}?v=${AnazhRealm.VERSION}`, location.href).href;
        const spaet = Object.fromEntries(Object.entries(Q.spaet).map(([k, p]) => [k, u(p)]));
        // das Versprechen IST die Adresse (fluss 44): df87edc3 hängte `frei` ans Ende der Komma-Kette, es löste mit 0 — und fragte die
        // Weltgen vor der Antwort, kam der Voxel-Faden nie (Meister 4496 6.12. 23:57: seite 0,99 s, heimat nie, `voxelWorker` ungeboren)
        S.faden = this._quelleFrage({ type: "faden", faden: u(Q.faden), kerne: Q.kerne.map(u), spaet })
            .then((m) => {
                S.gesetz = m.gesetz; // das Gesetz der Tafel reicht der heiße Tausch an die lebenden Fäden (`_gesetzFaedenTausch`)
                S.frei = (S.frei | 0) + (m.frei | 0);
                return (S.url = m.url);
            })
            .catch((e) => this._stoffBruch("die Quelle der Fäden des Gesetzes fällt", e));
        return S.faden;
    }
    // DER FADEN DER QUELLE (Quelltext im Faden, er greift auf nichts außerhalb seines Rumpfs zu): je Adresse EIN synchroner Abruf
    // als Blob (`hole`, gemerkt für jede spätere Frage; ein synchroner Abruf steht nie hinter den Skript-Stempeln der Seite an,
    // `_foundryHole`). Fragen: `faden` (die Tafel der Fäden des Gesetzes vor ihrem Faden — Antwort: seine Blob-Adresse),
    // `foundry` (die Dateien des Studio-Starts, `foundryQuelle`, an jeden Port der Studio-Fäden; was einer später braucht — die
    // Quellen des Wirts für den Stempel der Karte —, erbittet er über seinen Port), `dateien` (eine Liste an jeden Port: die
    // Klang-Werkstatt). Ein Abruf, der fällt, antwortet `fehler`. Bis die Karte fragt, holt die Quelle keine Datei des Wirts:
    // reißt ein Reload sie mitten in ihren Abrufen ab, wartete die neue Seite hinter demselben Eintrag (der Fund dieser Welle).
    static _quelleFaden(foundryQuelle, importe) {
        const W = globalThis;
        const tafel = new Map();
        const hole = (u) => {
            if (!tafel.has(u)) {
                const x = new W.XMLHttpRequest();
                x.open("GET", u, false);
                x.responseType = "blob";
                x.send();
                if (x.status !== 200) throw new Error("die Quelle " + u + " antwortet " + x.status);
                tafel.set(u, x.response);
            }
            return tafel.get(u);
        };
        const adressen = new Map();
        const adresse = (u) =>
            adressen.has(u) ? adressen.get(u) : adressen.set(u, URL.createObjectURL(hole(u))).get(u);
        // HÖCHSTENS ZWEI FASSUNGEN JE ADRESSE (studio 7; Erlang/OTP code_loading: „the code of a module can exist in two
        // variants … loading a third version purges the oldest“, erlang.org/doc/system/code_loading): je Datei die Adresse der
        // Fassung davor (`vorig`) und je Faden-Tafel die davor (`boote`) — ein Faden, der den Tausch noch nicht quittierte, liest
        // die vorige; die dritte Ladung gibt die älteste frei. Bis hier blieb jede Blob-Adresse jedes Tauschs bis zum Ende der Seite
        // (je Tausch Text der Datei, die Kopie der Fäden und die Tafel mit voxel-worker.js: fachwerk-core 1,7 MB × 2 + 0,33 MB)
        const vorig = new Map();
        const boote = [];
        const freiGeben = (alt) => (alt ? (URL.revokeObjectURL(alt), 1) : 0);
        W.onmessage = (ev) => {
            const m = ev.data;
            const antwort = (x) => W.postMessage(Object.assign({ nr: m.nr }, x));
            const fehler = (e) => antwort({ fehler: String((e && e.message) || e) });
            try {
                if (m.type === "faden") {
                    const spaet = {};
                    for (const k of Object.keys(m.spaet)) spaet[k] = adresse(m.spaet[k]);
                    // DAS GESETZ DER TAFEL (mp-folge 3, die Platte des Gaus): SHA-256 über die Quellen, die der Faden lädt — die
                    // Kerne in Ladefolge, die späten nach Namen, der Faden zuletzt, je Teil ein Null-Byte dahinter. Die Quelle
                    // rechnet es aus ihren Blobs (ein Faden liest keine Blob-Adresse: die CSP der Seite trägt kein blob: in
                    // connect-src); ein Faden, der etwas merkt, stempelt es damit (voxel-worker `gauPlatteAuf`)
                    const teile = [
                        ...m.kerne,
                        ...Object.keys(m.spaet)
                            .sort()
                            .map((k) => m.spaet[k]),
                        m.faden,
                    ].map(hole);
                    Promise.all(teile.map((b) => b.arrayBuffer()))
                        .then((puffer) => {
                            const alle = new Uint8Array(puffer.reduce((n, p) => n + p.byteLength + 1, 0));
                            let o = 0;
                            for (const p of puffer) (alle.set(new Uint8Array(p), o), (o += p.byteLength + 1));
                            return W.crypto.subtle.digest("SHA-256", alle);
                        })
                        .then((sha) => {
                            const gesetz = Array.from(new Uint8Array(sha), (x) => x.toString(16).padStart(2, "0")).join(""); // prettier-ignore
                            const tafel = { kerne: m.kerne.map(adresse), spaet, gesetz };
                            const vorn = "self.__anazhQuelle = " + JSON.stringify(tafel) + ";\n";
                            const url = URL.createObjectURL(
                                new W.Blob([vorn, hole(m.faden)], { type: "text/javascript" })
                            );
                            boote.push(url);
                            antwort({ url, gesetz, frei: boote.length > 2 ? freiGeben(boote.shift()) : 0 });
                        })
                        .catch(fehler);
                } else {
                    const sende = (t) => {
                        for (const p of m.ports) p.postMessage({ type: "quelle", tafel: t });
                    };
                    if (m.type === "foundry") {
                        // was ein Studio-Faden später braucht (die Quellen des Wirts für den Stempel der Karte), erbittet er über
                        // seinen Port (`dateien`) — eine Datei, die nicht kommt, antwortet `fehlt` beim Namen
                        for (const p of m.ports)
                            p.onmessage = (e) => {
                                const d = e.data;
                                if (!d || d.type !== "dateien") return;
                                try {
                                    p.postMessage({ type: "quelle", tafel: d.urls.map((u) => [u, hole(u)]) });
                                } catch (err) {
                                    p.postMessage({
                                        type: "quelle",
                                        tafel: [],
                                        fehlt: d.urls,
                                        grund: String(err.message),
                                    });
                                }
                            };
                        foundryQuelle(m.b, (u) => Promise.resolve(hole(u)), importe)
                            .then((t) => (sende(t), antwort({})))
                            .catch(fehler);
                    } else if (m.type === "dateien") {
                        sende(m.urls.map((u) => [u, hole(u)]));
                        antwort({});
                    } else if (m.type === "ersetze") {
                        // DER HEISSE TAUSCH (`kernTausch`): die Datei steht ab jetzt im neuen Text, den der Wirt las — jeder Faden,
                        // der danach entsteht, liest ihn; ein stehender Faden lädt ihn auf Zuruf (`_gesetzFaedenTausch`)
                        // — die Antwort nennt, wie viele alte Adressen frei wurden (die Adresse der neuen Fassung entsteht, wenn ein
                        // Faden sie braucht)
                        tafel.set(m.url, m.blob);
                        const frei = freiGeben(vorig.get(m.url));
                        if (adressen.has(m.url)) vorig.set(m.url, adressen.get(m.url));
                        else vorig.delete(m.url);
                        adressen.delete(m.url);
                        antwort({ frei });
                    } else fehler("die Quelle kennt die Frage „" + m.type + "“ nicht");
                }
            } catch (e) {
                fehler(e);
            }
        };
    }

    // Voller State-Snapshot für den Worker (Seed, Gesetz, voxelEdits, …) — reine Daten des Mains, nie empfangene Bytes.
    _voxelWorkerSnapshotState() {
        const seed = AnazhRealm._saatJe(this);
        const snap = {
            seed,
            baseHeight: this.state.terrainBaseHeight || 0,
            waterLevel: typeof this.state.waterLevel === "number" ? this.state.waterLevel : 0,
            // DER ORT AUF DEM PLANETEN (Reise): der Teil `ort` des Gesetzes (die Heimat: null) — der Faden baut dieselbe Tafel
            ort: this._gelaende().ort.teil,
            voxelEdits: this._snapshotVoxelEdits(),
            stau: this.state.waterStau || null, // die Felder des Staus (`_stauFelder`), dieselben im Faden

            // DAS GESETZ DER HYDROSPHÄRE reist mit (Karte hydro-faden): der Faden rechnet mit ihm die Regionen (gelaende-core
            // `hydrosphaere`) und baut dasselbe Bett (Welle L: Freibord und die Bank)
            hydroGesetz: AnazhRealm.HYDROSPHERE,
            // die Kachel-Kante der Hydro-Regionen: das Gelände-Gesetzbuch rechnet den Kachel-Schlüssel aus der Lage
            regionSize: AnazhRealm.HYDROSPHERE.regionSize,
            // Die genVersion-Schleuse reist mit: der Worker-Spiegel gated die Feuchte-Mix-Linie identisch
            // (Legacy-Welten gen < 2 → feuchte = 0).
            genVersion: typeof this._genVersion === "function" ? this._genVersion() : 1,
            // DAS ERBGUT reist in seiner Normalform mit (die Terme der EINEN 2D-Höhe, das Wildnis-Gewicht): der Worker
            // rechnet dieselben Zahlen, nie eine eigene Ableitung.
            erbgut: this._erbgut(),
            // DER ERDBAU DER ORTE (K10) je Schlüssel ganz (relief10): der Faden reiht ihn nach dem Gesetz und leitet Liste, Teile (relief2:
            // der Knoten fremder Trassen) und Normalform aus DEMSELBEN Stand ab (voxel-worker `erdbauGanz`)
            erdbauJe: Object.assign({}, this._erdbauJe()),
            // DIE RÄNDER DER SIEDLUNGEN (w20-wald-kosten, `_ortRaender`): der Wald-Faden pflanzt den Saum am Siedlungsrand
            // (phyto-core `forestOrt`) mit derselben Liste wie der Wirt, der Fern-Faden die Kronen-Deckung
            orte: this._ortRaender(),
            rodung: this._rodungOrte(), // die Orte der Rodung zu diesen Rändern: [x, z, nH] (phyto-core `rodungOrte`)
            // DIE BODEN-PALETTE reist mit: der Worker färbt mit DENSELBEN linearen Zahlen (`attachFieldColors`),
            // kein hartkodierter Spiegel der Farben.
            bodenPalette: AnazhRealm.BODEN_FARBE,
            // (kein Versatz der Schneegrenze: der Faden färbt ohne Schnee, jeder Stoff — Boden, Ferne, Spiegel — legt ihn mit dem
            // Band der Welt darüber, `eisSchnee`, schnee2/schnee4)
            // DER PEGEL DER BINNEN-GEWÄSSER (stoffe.K3-2), den die Welt trägt (`_pegelGilt`; `_pegelTakt` zieht ihn nach)
            pegel: this._pegelGilt(),
            // DIE GEZEIT DES MEERS (planet.wasser.gezeiten), die die Welt trägt (`_gezeitGilt`; `_pegelTakt` zieht sie nach)
            gezeit: this._gezeitGilt(),
            // DER WIESEN-GRUND reist mit (K53): Farbe, Wache und Fleck aus EINER Quelle (`WIESEN_GRUND`)
            wiesenGrund: AnazhRealm.WIESEN_GRUND,
            // DER FELS-STOFF reist mit (K17-2): der Worker baut ihn beim Chunk-Bau (gelaende-core `felsStoff`) mit DENSELBEN
            // Tönen und Schwellen wie der Sync-Bau des Stamms (`FELS_STOFF.basis` · `FELS_STOFF.netz`)
            felsStoff: { basis: AnazhRealm.FELS_STOFF.basis, netz: AnazhRealm.FELS_STOFF.netz },
            // DIE BODEN-KARTE reist mit (w4-b-boden): der Worker rastert sie beim Chunk-Bau (gelaende-core `bodenKarte`) mit
            // DERSELBEN Teilung und Wiesen-Wache wie der Stamm (`_bodenKarteAusMesh`)
            bodenKarte: {
                teilung: AnazhRealm.BODEN_KARTE_TEILUNG,
                gruenSchwelle: AnazhRealm.TERRAIN_GEOLOGY.gruenSchwelle,
            },
            // DIE FORMEN DES BODEN-SATZES reisen mit (w4-b-boden2): der Worker packt jede Vorlage in DENSELBEN Vertex-Formen wie
            // der Satz (`BODEN_SATZ_ATTR`, `_satzForm`)
            bodenSatz: { formen: this._bodenSatzFormen() },
            // DIE PLATTE DES BODENS (Karte hydro-faden): der Faden führt den Warm-Start — ob er gilt, sein Stempel, sein Deckel
            platte: this._chunkPlatte(),
            // DIE KONSTANTEN DER FERNE reisen mit (B2): der Fern-Faden färbt den Horizont mit DENSELBEN Zahlen (`fernAuftrag`), der
            // Wald-Faden pflanzt nach DEMSELBEN Wald-Gesetz (`waldCtx`; bis zur Karte streaming-k5 reiste es mit jedem Auftrag)
            fern: {
                forest: AnazhRealm.FOREST,
                kronenSchatten: AnazhRealm.FERN_FARBE.kronenSchatten,
                geoSchutt: AnazhRealm.TERRAIN_GEOLOGY.schutt,
                felsMittel: AnazhRealm.FELS_STOFF.mittel,
                memo: AnazhRealm.FERN_FARBE.memo,
                geboren: AnazhRealm.WALD_PLAN.geboren, // die Schranke der geborenen Darts (`_waldGeborenRaum`)
                ackerErde: AnazhRealm._ackerErde(), // die Erde des Ackers: die gerodete Parzelle der Ferne (`fernFlurBoden`)
            },
        };
        // DIE REGIONEN reisen nie im Stand: jeder Faden rechnet sie selbst an derselben Stelle seiner Reihe (`_hydroBestellen`),
        // ein später geborener Voxel-Faden hinter seinem init (`_getVoxelWorker`), ein später geborener Neben-Faden bekommt sie
        // vom Voxel-Faden (`_nebenFaden`, per Transfer). Der Stand trägt nur die
        // Welt der Regionen (`hydroWelt`): eine neue räumt sie im Faden. Bis zur Karte streaming-k5 klonte der Haupt-Faden hier
        // Heimat und Kacheln (0,23 MB je Kalt-Boot).
        snap.hydroWelt = this._hydroWelt | 0;
        this._hydroWeltGesandt = snap.hydroWelt; // der Nerv der Reihe (gelaende-core `hydroWeltReiheHaelt`, `_hydroBestellen`)
        // V9.91 (Phase 3) — hydroBand für Cell-Klassifikations-Skip (Cells
        // außerhalb [bottom..top] sind garantiert AIR; spart 30-40% Cells-
        // Iterationen).
        snap.hydroBand = this.state.hydroBand
            ? { top: this.state.hydroBand.top, bottom: this.state.hydroBand.bottom }
            : null;
        return snap;
    }

    _snapshotVoxelEdits() {
        const edits = this.state.worldMeta && this.state.worldMeta.voxelEdits;
        if (!Array.isArray(edits)) return [];
        return edits.map((ed) => ({ ...ed }));
    }

    // DIE ORTE DER RODUNG (same.kopplung.aufwaerts S2): je Rand der Liste [x, z, nH] — die Köpfe zählen die Häuser des Plans,
    // der Rand bleibt dem Saum (phyto-core `rodungOrte`)
    _rodungOrte(raender = this._ortRaender()) {
        return raender.length ? globalThis.__phytoCore.rodungOrte(raender, this._ortRandVon, this._ortPlaene) : raender;
    }

    // DER EINE SENDER DES VOXEL-ZUSTANDS (K60-3): jede Zustands-Nachricht (init · state-set · state-update) reist in
    // derselben Reihe an JEDEN Faden, der am Zustand rechnet — den Voxel-Faden und jeden geborenen Neben-Faden
    // (`_nebenFaden`: Wald, Ferne — ohne Rückfrage-Nummer: seine Nummern sind seine Aufträge). Der Wald-Faden bekommt bei der Geburt
    // EINEN vollen Stand, danach dieselben Deltas wie der Voxel-Faden. Bis zur Prüfung K60-3-1 schickte er sich je
    // Stand-Wechsel (Generation + Edit-ZAHL) den vollen Zustand samt Hydro-Kacheln ein zweites Mal — ein ersetzter Edit bei
    // gleicher Zahl reiste nie, und jeder Wechsel klonte die Welt im Haupt-Faden.
    // DER STAND REIST GANZ (relief10): jede Änderung des Zustands trägt den Erdbau, der sich seit der letzten änderte, je Schlüssel
    // ganz (`_erdbauReist`) — wer immer `worldMeta.erdbau` änderte, ob er es meldete oder nicht; ein voller Stand (init · state-set)
    // legt das Bild des Gereisten neu. Ein Buch, das ein Feld in den Stand legt, erbt es ohne eigene Zeile.
    _voxelZustandPost(msg) {
        if (msg.type === "init" || msg.type === "state-set") this._erdbauReist(true);
        else if (msg.type === "state-update") {
            const je = this._erdbauReist();
            if (je) msg = Object.assign({}, msg, { delta: Object.assign({}, msg.delta, { erdbauJe: je }) });
        }
        // jede Liste der Ränder reist mit ihren Orten der Rodung (die Köpfe aus den Häusern des Plans, `_rodungOrte`)
        if (msg.delta && msg.delta.orte !== undefined && msg.delta.rodung === undefined)
            msg = Object.assign({}, msg, { delta: Object.assign({}, msg.delta, { rodung: this._rodungOrte(msg.delta.orte) }) }); // prettier-ignore
        const w = this.state.voxelWorker;
        if (w) w.postMessage(msg);
        // der Faden, der gerade entsteht (`_fadenTausch`, vor seinem `ack`), hört jede Änderung des Zustands nach seinem init mit
        if (this._voxelWerdend) this._voxelWerdend.postMessage(msg);
        if (!this._nebenFaeden) return;
        const ohne = msg.requestId == null ? msg : Object.assign({}, msg, { requestId: null });
        for (const f of this._nebenFaeden.values()) f.worker.postMessage(ohne);
    }

    // DER STAND VOR DEM AUFTRAG (relief10): änderte sich der Erdbau seit der letzten Zustands-Nachricht, ohne dass einer sie schickte,
    // reist er jetzt — je Schlüssel ganz, vor dem Auftrag, der ihn liest
    _zustandNachreisen() {
        const je = this._erdbauReist();
        if (je) this._voxelZustandPost({ type: "state-update", delta: { erdbauJe: je } });
    }

    // State-Snapshot zum Worker: `op="init"` befüllt erstmalig (ack setzt voxelWorkerReady=true),
    // `op="state-set"` = voller Re-Sync nach Welt-Wechsel/Worldgen. Promise<true> beim ack.
    _voxelWorkerSyncState(opts = {}) {
        const worker = this.state.voxelWorker;
        if (!worker) return Promise.resolve(false);
        const op = opts.op === "state-set" ? "state-set" : "init";
        const requestId = this.state.voxelWorkerNextRequestId++;
        // stateGen bumpt am SEND-Zeitpunkt (der Ack ist nur Bestätigung) — so gilt nach
        // _voxelWorkerSyncWorldgenState deterministisch `syncedGen === stateGen`.
        this.state.voxelWorkerStateGen++;
        // `nach`: geht der Faden im Tausch (`_fadenTausch`), bevor er quittiert, quittiert der neue einen Stand von jetzt
        const promise = new Promise((resolve, reject) => {
            const nach = () => this._voxelWorkerSyncState(opts);
            this.state.voxelWorkerPending.set(requestId, { resolve, reject, nach });
        });
        this._voxelZustandPost({ type: op, snapshot: this._voxelWorkerSnapshotState(), requestId });
        return promise.then(() => {
            this.state.voxelWorkerReady = true;
            return true;
        });
    }

    // DER FADEN TRÄGT DEN STAND (B-K2) — das EINE Prädikat des Strom-Wegs: ab dem init (bzw. state-set) mit dem Stand der
    // Weltgen rechnet der Faden jeden Auftrag an diesem Stand (die Nachrichten eines Ports kommen in ihrer Reihe an); der Ack
    // ist nur Bestätigung. Bis B-K2 fragte der Strom den Faden erst nach dem Ack (`voxelWorkerReady`) und baute bis dahin
    // jeden Chunk im Haupt-Faden (GTX kalt: die Sekunde 3–4 ganz der Sync-Bau, 642 ms).
    _voxelFadenTraegt() {
        return !!(this.state.voxelWorker && this.state.voxelWorkerWorldgenSynced);
    }

    // DER EINE AUFTRAG AN DEN VOXEL-FADEN (B-K2): jeder Rechen-Auftrag reist hinter dem init seiner Geburt (der Stand: Seed,
    // Gesetz, voxelEdits — die Nachrichten eines Ports kommen in ihrer Reihe an), nie mit einem neuen init. Bis B-K2 schickte
    // jeder Auftrag vor dem Ack einen eigenen vollen Stand (`_voxelWorkerSyncState()`: je Auftrag ein Klon der Welt im
    // Haupt-Faden, Lehre 24). DIE REIHE DES PROGRAMMS (streaming.K5): der Auftrag geht SOFORT hinaus, in der Reihe, in der er
    // seine Verweise las — bis sk5-kopie wartete er einen Mikro-Takt auf die Zusage (`worker.zusage`), und eine Freigabe hinter
    // ihm im selben Takt (`zellen-frei` beim Tausch des Chunks) überholte ihn: das Wasser-Blatt fragte nach, und der Main
    // klonte die Zellen des Fadens zurück (0,13 MB je Block, an 607d0c73 0,27 MB in der Minute Fahrt). `msg` bekommt die
    // Rückfrage-Nummer, `transfer` sind seine Puffer (Lehre 24).
    // DER AUFTRAG ÜBERLEBT DEN TAUSCH SEINES FADENS (huelle 7.12., `_fadenTausch`): geht der alte Faden nach der Frist, bestellt
    // `nach` denselben Auftrag beim Faden von jetzt und löst dieselbe Zusage — nur ein Auftrag mit Puffern (sie reisten fort)
    // fällt an seinen Besteller (`tausch` am Fehler), der ihn neu baut.
    _voxelFadenAuftrag(worker, msg, transfer) {
        const requestId = this.state.voxelWorkerNextRequestId++;
        const nach = transfer && transfer.length ? null : () => this._voxelFadenAuftrag(this.state.voxelWorker, msg);
        const promise = new Promise((resolve, reject) => {
            this.state.voxelWorkerPending.set(requestId, { resolve, reject, nach });
        });
        msg.requestId = requestId;
        worker.postMessage(msg, transfer || []);
        return promise;
    }

    // Density-Grid im Worker: Promise<Float32Array> mit (dimX+1)·(dimY+1)·(dimZ+1) Floats, Indizierung
    // identisch zu `_voxelSampleDensityGrid`. Test-Pfad: das Determinismus-Band vergleicht bit-identisch.
    _voxelWorkerComputeDensity(ox, oy, oz, dimX, dimY, dimZ, step) {
        const worker = this._getVoxelWorker();
        if (!worker) return Promise.reject(new Error("voxel-worker not available"));
        return this._voxelFadenAuftrag(worker, { type: "density-grid", ox, oy, oz, dimX, dimY, dimZ, step });
    }

    // Voller Chunk-Mesh im Worker → {empty, positions, indices, normals, colors, waterCells, lod}
    // (`empty` = kein Iso). Density/Iso/Cells/Colors (~145 ms) laufen off-thread; der Main baut nur
    // BufferGeometry + Architektur-Cell-Stempel + BVH + Scene-Attach. Der Auftrag trägt die Flut-Saat der Nachbarn
    // (`_flutSaat`, null ohne Carve im 3×3) — der Worker flutet damit wie der Sync-Bau.
    _voxelWorkerComputeChunkMesh(cx, cz, lod, platte = null) {
        const worker = this._getVoxelWorker();
        if (!worker) return Promise.reject(new Error("voxel-worker not available"));
        // die Saat am Stand der Bestellung — ändert ein Edit den Stand vor der Antwort, verwirft sie der Stand-Filter
        // (`_fetchOrRequestChunkMesh`, `_voxelStand`)
        const saat = this._flutSaat(cx, cz);
        return this._voxelFadenAuftrag(worker, { type: "chunk-mesh", cx, cz, lod: lod | 0, saat, platte });
    }

    // DAS SPIEGEL-FELD off-thread (D10): ein Rechteck der Welt-Zellen (`auftrag`: i0, j0, w, h, texel, bezug, wasserFarbe,
    // baeume, gestalten, block — `spiegelFeldBacken` im Worker) → { hoehen (RGBA-Halbfloat), stoff (RGBA8), hoechste je Block, wasser,
    // hMax } am
    // synchronisierten Zustand. EINE BESTELLUNG GEBIERT NIE (w28-strom-haengt): sie geht an den Faden, der den Stand trägt —
    // `_getVoxelWorker` gebar hier bei ausgehängtem Faden (Test-Naht der Wasser-Linse) einen Zwilling, der den Boden übernahm.
    _voxelWorkerSpiegel(auftrag) {
        const worker = this._voxelFadenTraegt() ? this.state.voxelWorker : null;
        if (!worker) return Promise.reject(new Error("voxel-worker not available"));
        return this._voxelFadenAuftrag(worker, Object.assign({ type: "spiegel-feld" }, auftrag));
    }

    // Die Glättungs-Pässe des Wasser-Blatts (der Regler `waterSheetSmooth`, 0–6) — derselbe Wert wie `_mainWaterSheetCtx`.
    _wasserBlattPaesse() {
        const r =
            this.state.atmosphere && Number.isFinite(this.state.atmosphere.waterSheetSmooth)
                ? Math.round(this.state.atmosphere.waterSheetSmooth)
                : 4;
        return Math.max(0, Math.min(6, r));
    }
    // Trägt das Blatt des Chunks (cx, cz) keine Flut? Keine Zelle WATER im Chunk und in den `pad` Spalten seiner Nachbarn an der
    // gemeinsamen Kante (die Spalten, die der Faden liest; ein fehlender Nachbar liest den Chunk selbst). Leser:
    // `_workerBuildWaterSheet`.
    _blattTrocken(cx, cz, pad) {
        const W = AnazhRealm.CELL_STATE.WATER;
        const vc = this.state.voxelChunks;
        const { dim, dimY } = this._voxelChunkConfig(0);
        const dimSq = dim * dim;
        const mitte = vc.get(`${cx},${cz}`);
        if (mitte && mitte.waterCells && mitte.waterCells.includes(W)) return false;
        const p = Math.min(pad, dim);
        for (let dz = -1; dz <= 1; dz++)
            for (let dx = -1; dx <= 1; dx++) {
                if (!dx && !dz) continue;
                const e = vc.get(`${cx + dx},${cz + dz}`);
                const c = e && e.waterCells;
                if (!c) continue;
                const [i0, i1] = dx < 0 ? [dim - p, dim - 1] : dx > 0 ? [0, p - 1] : [0, dim - 1];
                const [k0, k1] = dz < 0 ? [dim - p, dim - 1] : dz > 0 ? [0, p - 1] : [0, dim - 1];
                for (let k = k0; k <= k1; k++)
                    for (let i = i0; i <= i1; i++)
                        for (let j = 0, o = i + k * dim; j < dimY; j++, o += dimSq) if (c[o] === W) return false;
            }
        return true;
    }

    // DIE NEBEN-FÄDEN DES GESETZES (K60-3, B2): eigene Fäden aus DERSELBEN Quelle wie der Voxel-Faden (`voxel-worker.js`,
    // derselbe Gelände-Kern, dieselben Spiegel) — der Wald-Faden (die Darts) und der Fern-Faden (der Horizont, `_fernAuftrag`).
    // Im Voxel-Faden stünde jeder Auftrag hinter jedem Chunk (K60-3: die Darts kamen 3,5 s nach der Bestellung). Den Zustand
    // bringt der EINE Sender (`_voxelZustandPost`): bei der Geburt ein voller Stand, danach dieselben Nachrichten wie der
    // Voxel-Faden — ein Auftrag rechnet am Zustand, der vor ihm reiste. Ein Wurf des Fadens bricht laut beim Namen.
    // DIE QUITTUNG DER GEBURT (w28-faden-quelle): der Geburts-Stand trägt die erste Nummer des Fadens, sein `ack` ist seine erste
    // Antwort (die Nachrichten eines Ports kommen in ihrer Reihe) — `geboren` und `quittiert` sind der Start des Fadens; antwortet
    // er, ohne die Geburt quittiert zu haben, bricht es beim Namen (sein Stand ist ungewiss).
    _nebenFaden(name) {
        const alle = this._nebenFaeden || (this._nebenFaeden = new Map());
        let f = alle.get(name);
        if (f) return f;
        // der Voxel-Faden zuerst (lazy wie jeder Chunk-Auftrag; er gibt die Regionen) — steht er noch nicht, wartet der Rufer;
        // lebt er und ist nur ausgehängt (eine Test-Naht: `_bodenFaden` ohne `state.voxelWorker`), gibt DIESER die Regionen — kein Zwilling
        const voxel = this.state.voxelWorker || this._bodenFaden || this._getVoxelWorker();
        if (!voxel) return null;
        const worker = new Worker(this._quelleStand().url, { name });
        f = { worker, pending: new Map(), next: 1, geboren: performance.now(), quittiert: null };
        const NAME = name.toUpperCase();
        const Name = name[0].toUpperCase() + name.slice(1);
        const geburt = f.next++;
        f.pending.set(geburt, {
            resolve: () => (f.quittiert = performance.now()),
            reject: (e) =>
                this._bruchMelden(`${NAME}: der ${Name}-Faden verwarf seinen Geburts-Stand — ${e.message}`, e),
        });
        worker.onmessage = (e) => {
            const msg = e.data;
            if (!msg) return;
            if (msg.type === "error")
                this._bruchMelden(`${NAME}: der ${Name}-Faden warf (${msg.op}) — ${msg.message}`, msg.stapel);
            if (f.quittiert == null && msg.requestId !== geburt && !f.ohneQuittung) {
                f.ohneQuittung = true;
                this._bruchMelden(
                    `${NAME}: der ${Name}-Faden antwortet (${msg.type}), ohne seine Geburt zu quittieren — sein Stand ist ungewiss`
                );
            }
            const p = msg.requestId ? f.pending.get(msg.requestId) : null;
            if (!p) return;
            f.pending.delete(msg.requestId);
            if (msg.type === "error")
                p.reject(Object.assign(new Error(msg.message), msg.stapel ? { stack: msg.stapel } : null));
            else p.resolve(msg);
        };
        worker.onerror = (err) => this._bruchMelden(`${NAME}: der ${Name}-Faden brach — ` + (err && err.message), err);
        // der EINE volle Stand bei der Geburt, die Regionen dahinter vom Voxel-Faden über einen Port (`hydro-an`: jede, die er
        // trägt, per Transfer — der Haupt-Faden klont nie eine); jede spätere Änderung bringt der Sender des Zustands
        // (`_voxelZustandPost`), auch jede Bestellung ab jetzt
        const port = new MessageChannel();
        voxel.postMessage({ type: "hydro-an", port: port.port1 }, [port.port1]);
        worker.postMessage(
            { type: "state-set", snapshot: this._voxelWorkerSnapshotState(), hydroVon: port.port2, requestId: geburt },
            [port.port2]
        );
        alle.set(name, f);
        return f;
    }
    _nebenAuftrag(name, msg, transfer) {
        const f = this._nebenFaden(name);
        if (!f) return Promise.reject(new Error("kein Voxel-Faden"));
        this._zustandNachreisen(); // ein Auftrag liest den Stand von jetzt (die Ort-Wahl: Stellen in der Reihe des Erdbaus, `ohne`)
        const requestId = f.next++;
        const nach = transfer && transfer.length ? null : () => this._nebenAuftrag(name, msg); // der Tausch (`_voxelFadenAuftrag`)
        const promise = new Promise((resolve, reject) => f.pending.set(requestId, { resolve, reject, nach }));
        f.worker.postMessage(Object.assign(msg, { requestId }), transfer || []);
        return promise;
    }
    // DER PLANET-FADEN (Reise, Gegner F2 und F8): ein schlanker Faden aus der EINEN Quelle (`_fadenQuelle`) — OHNE den Stand der
    // Welt, ohne Regionen, ohne Zustands-Nachrichten: der Planet ist eine reine Funktion seines Samens und liest keinen Weltzustand
    // (bis hier war er ein voller Neben-Faden, `_nebenFaden`, und rechnete jede Hydro-Kachel der Sitzung ein zweites Mal, 134–282
    // ms je Kachel). Geboren mit seinem ersten LESER, nie mit der Welt: `leser` nennt ihn (`PLANET_LESER`: der Satz „reise“ der
    // Konsole · die Frage der Sonne nach dem Ort der Welt, `_sonnenAnkerFragen`), der Faden trägt ihn als `geweckt` — ein Faden
    // ohne Leser ist der Bruch, den gate:worker-dichte K6 beim Namen nennt. Er lebt über den Welt-Wechsel (er trägt keinen Stand; der
    // Kern merkt Plan, Scheiben und Anker je Samen — die zweite Reise rechnet keinen Plan neu). → das Versprechen der Antwort; ein
    // Wurf des Fadens bricht beim Namen.
    _planetAuftrag(msg, leser) {
        let f = this._planetFadenStand;
        if (!f) {
            const worker = new Worker(this._quelleStand().url, { name: "planet" });
            const geweckt = AnazhRealm.PLANET_LESER.includes(leser) ? leser : null;
            f = this._planetFadenStand = { worker, pending: new Map(), next: 1, geweckt };
            worker.onmessage = (e) => {
                const m = e.data;
                const p = m && m.requestId ? f.pending.get(m.requestId) : null;
                if (m && m.type === "error")
                    this._bruchMelden(`PLANET: der Planet-Faden warf (${m.op}) — ${m.message}`, m.stapel);
                if (!p) return;
                f.pending.delete(m.requestId);
                if (m.type === "error") p.reject(new Error(m.message));
                else p.resolve(m);
            };
            worker.onerror = (err) => {
                this._bruchMelden("PLANET: der Planet-Faden brach — " + (err && err.message), err);
                for (const p of f.pending.values()) p.reject(new Error("der Planet-Faden brach"));
                f.pending.clear();
                this._planetFadenStand = null;
            };
        }
        const requestId = f.next++;
        const nach = () => this._planetAuftrag(msg, leser); // der Tausch (`_voxelFadenAuftrag`)
        const promise = new Promise((resolve, reject) => f.pending.set(requestId, { resolve, reject, nach }));
        f.worker.postMessage(Object.assign({ requestId }, msg, { koerper: this._planetKoerper(msg.koerper) })); // der Leib der Welt reist mit
        return promise;
    }
    // DER TEILUNGS-FADEN (ankunft2 B1b): die Teilung der Schale 0 (`_fernRingTeilung`, voxel-worker `fernTeilung`) ist eine reine
    // Funktion ihres Auftrags — Maske, Lage und Muster reisen mit, sie liest keinen Stand der Welt. Sie steht auf dem kritischen
    // Pfad der Ankunft (der Horizont hält das erste Bild, bis sie den Boden des Bilds trägt) und rechnet Millisekunden; auf einer
    // Ring-Bahn wartete sie hinter allem, was der Faden ungezählt trägt (Stand, Regionen, Krone). Darum ein schlanker Faden aus der
    // EINEN Quelle (`_quelleStand`, wie Planet und Gau) OHNE Stand, in dem nichts anderes wartet. Band: Gyrling 2015 (GDC, Naughty
    // Dog: ein billiger Auftrag des kritischen Pfads steht in einer Reihe mit Vorrang, nie hinter den teuren). Geboren, während der
    // Ring wächst (`_fernRingRefresh`): seine Geburt (die Quelle laden, OMEN 1,2 s) liegt so unter dem Wachsen, nie vor der ersten
    // Teilung; der Tausch des Fadens (`_fadenTausch`) lässt ihn fallen, der nächste Ring gebiert ihn neu. → das Versprechen der
    // Antwort; ein Wurf bricht beim Namen.
    _teilungAuftrag(msg, transfer) {
        const f = this._teilungFaden();
        const requestId = f.next++;
        const promise = new Promise((resolve, reject) => f.pending.set(requestId, { resolve, reject, nach: null }));
        f.worker.postMessage(Object.assign(msg, { requestId }), transfer || []);
        return promise;
    }
    _teilungFaden() {
        let f = this._teilungFadenStand;
        if (!f) {
            const worker = new Worker(this._quelleStand().url, { name: "teilung" });
            f = this._teilungFadenStand = { worker, pending: new Map(), next: 1 };
            worker.onmessage = (e) => {
                const m = e.data;
                const p = m && m.requestId ? f.pending.get(m.requestId) : null;
                if (m && m.type === "error")
                    this._bruchMelden(`TEILUNG: der Teilungs-Faden warf (${m.op}) — ${m.message}`, m.stapel);
                if (!p) return;
                f.pending.delete(m.requestId);
                if (m.type === "error") p.reject(new Error(m.message));
                else p.resolve(m);
            };
            worker.onerror = (err) => {
                this._bruchMelden("TEILUNG: der Teilungs-Faden brach — " + (err && err.message), err);
                for (const p of f.pending.values()) p.reject(new Error("der Teilungs-Faden brach"));
                f.pending.clear();
                this._teilungFadenStand = null;
            };
        }
        return f;
    }
    // DER GAU-FADEN: ein schlanker Faden aus der EINEN Quelle (`_fadenQuelle`, wie der Planet-Faden) — sein Stand trägt NUR die
    // Saat der Welt (`_gauSaatStand`: kein Erdbau, keine Edits, kein Pegel — das Feld eines Gaus liest nur die Saat), seine
    // Hydro-Kacheln rechnet er selbst über dem Gau und lässt sie nach dem Feld fallen. Geboren mit der ersten Frage; eine andere
    // Welt (`welt`: Samen und Welt der Regionen) bekommt einen neuen Stand vor ihrer ersten Frage. → das Versprechen der Antwort;
    // ein Wurf des Fadens bricht beim Namen (kein stiller Weg: ohne den Faden steht kein Gau). Der Faden gehört der Seite
    // (`WELT_GRENZE.wirt` „_gauFadenStand“) und wohnt darum neben dem Planet-Faden, nie in einem Buch der Welt: bis hier griff
    // kreatur-erbe.js ihn selbst, und der Tausch des Buchs nannte die Seite als Grund
    _gauFrage(msg, transfer) {
        let f = this._gauFadenStand;
        if (!f) {
            const worker = new Worker(this._quelleStand().url, { name: "gau" });
            f = this._gauFadenStand = { worker, pending: new Map(), next: 1, welt: null };
            worker.onmessage = (e) => {
                const m = e.data;
                const p = m && m.requestId ? f.pending.get(m.requestId) : null;
                if (m && m.type === "error")
                    this._bruchMelden(`GAU: der Gau-Faden warf (${m.op}) — ${m.message}`, m.stapel);
                if (!p) return;
                f.pending.delete(m.requestId);
                if (m.type === "error") p.reject(new Error(m.message));
                else p.resolve(m);
            };
            worker.onerror = (err) => {
                this._bruchMelden("GAU: der Gau-Faden brach — " + (err && err.message), err);
                for (const p of f.pending.values()) p.reject(new Error("der Gau-Faden brach"));
                f.pending.clear();
                this._gauFadenStand = null;
            };
        }
        const stand = this._gauSaatStand();
        // EIN AUFTRAG EINER GEGANGENEN WELT: hier trifft jeder Auftrag (der erste Ruf, der nach `_fadenQuelle` verspätete, die
        // Nachbestellung nach einem Tausch) die Welt, die JETZT steht; nennt er einen anderen Samen, wurde er vor einem Sprung
        // (`reise`, `heim`) gefasst — er fällt an seinen Besteller (der das Bild der gegangenen Welt ohnehin nie nimmt,
        // `_gauAntwort`), statt den Faden mit fremder Saat zu treffen (19:20: „der Gau-Auftrag nennt den Samen …@44.00_152.00_0“)
        if (msg.samen !== undefined && msg.samen !== stand.seed)
            return Promise.reject(Object.assign(new Error(`der Gau-Auftrag gehört der Welt „${msg.samen}“, es steht „${stand.seed}“`), { welt: true })); // prettier-ignore
        const welt = stand.seed + "|" + stand.hydroWelt;
        if (f.welt !== welt) {
            f.welt = welt;
            f.worker.postMessage({ type: "state-set", snapshot: stand });
        }
        const requestId = f.next++;
        const nach = transfer && transfer.length ? null : () => this._gauFrage(msg); // der Tausch (`_voxelFadenAuftrag`)
        const promise = new Promise((resolve, reject) => f.pending.set(requestId, { resolve, reject, nach }));
        f.worker.postMessage(Object.assign({ requestId }, msg), transfer || []);
        return promise;
    }
    // DER SAMEN DES PLANETEN (Reise, Gegner F1): die Heimat trägt ihn als ihre Saat, eine Reise-Welt im Teil `ort` ihres Gesetzes
    // (`ort.samen`) — nie die Ort-Saat der Reise-Welt (sie gäbe jedem Ziel einen eigenen Planeten).
    _planetSamen() {
        const L = this._gelaende();
        return L.ort.teil ? L.ort.teil.samen : L.seed;
    }
    // DER ORT DER WELT AUF IHREM PLANETEN (Reise): der Anker — der Punkt des Planeten, an dem das Ort-Gesetz der Heimat wahr ist
    // (planet-core `planetAnker` am Samen des Planeten `_planetSamen` und am Ort-Gesetz `ortGesetz()`), gerechnet im Planet-Faden
    // (`_planetAuftrag`) → das Versprechen von { samen, version, breite, laenge (rad), kuesteKm }, EINES je Samen und Sitzung:
    // der Merker `_planetAnkerJe` gehört dem Wirt (`WELT_GRENZE.wirt`, der Anker ist eine reine Funktion des Samens) — das zweite
    // Boot derselben Welt liest ihn und weckt den Faden nicht neu (bis sonnenbahn 2 fiel er mit jeder Welt, jede Ankunft fragte den
    // Faden). Leser (`leser`, `PLANET_LESER`): der Satz „reise“ der Konsole (`chatSystemPatterns`) · die Sonne (`_sonnenAnkerFragen`).
    _planetAnker(leser) {
        const samen = this._planetSamen();
        const je = this._planetAnkerJe || (this._planetAnkerJe = new Map());
        if (!je.has(samen))
            je.set(
                samen,
                this._fadenQuelle().then(() => this._planetAuftrag({ type: "planet-anker", samen }, leser))
            );
        const p = je.get(samen);
        p.catch(() => je.get(samen) === p && je.delete(samen));
        return p;
    }
    // DIE KÜSTEN DER HEIMAT (C70, gelaende-core `gezeitKuesten` im Planet-Faden): { faktor, kuesten } je Samen, EIN Versprechen je
    // Samen und Sitzung wie der Anker. Leser: die Gezeit der Welt (`_gezeitFaktor`) · die Sprosse planet.wasser.gezeiten#3.
    // `ort` (rad, `_planetOrtDerWelt`) misst um den Ort einer Reise-Welt statt um den Anker — EIN Versprechen je Samen und Ort.
    _planetBucht(samen = this._planetSamen(), ort = null) {
        const je = this._planetBuchtJe || (this._planetBuchtJe = new Map());
        const key = ort ? samen + "|" + ort.breite + "|" + ort.laenge : samen;
        if (!je.has(key))
            je.set(
                key,
                this._fadenQuelle().then(() =>
                    this._planetAuftrag(
                        ort
                            ? { type: "planet-bucht", samen, breite: ort.breite, laenge: ort.laenge }
                            : { type: "planet-bucht", samen },
                        "Gezeit"
                    )
                )
            );
        const p = je.get(key);
        p.catch(() => je.get(key) === p && je.delete(key));
        return p;
    }
    // DER ORT DER WELT AUF IHREM PLANETEN (rad) für die Gezeit: eine Reise-Welt trägt Breite/Länge in Grad im Teil `ort`
    // (werkbank-ort `ortTeil`, stamm/gelaende-boden `_reiseSaat`), die Heimat null (der Anker im Planet-Faden).
    _planetOrtDerWelt() {
        const teil = this._gelaende().ort.teil;
        if (!teil || !Number.isFinite(teil.breite) || !Number.isFinite(teil.laenge)) return null;
        return { breite: (teil.breite * Math.PI) / 180, laenge: (teil.laenge * Math.PI) / 180 };
    }
    // DIE SCHICHTFOLGE DER WELT (karte2.planet.zeit.archiv#3–#5): das Gestein unter dem Ort der Welt als Funktion seiner Geschichte —
    // der Planet-Faden fragt den Ort (die Heimat am Anker, eine Reise-Welt am Teil `ort`) zu jeder Zeit der Geschichte (gelaende-core
    // `schichtZeiten`, planet-ort), der Gelände-Kern stapelt sie (gelaende-core `schichtfolgeAus`): je Lage
    // Alter, Fazies und Gestein, die Lücken mit ihren Phasen. Der Kopf der Schichtfolge ist die Höhe des Orts heute im Spiel (Meer +
    // Erd-Höhe × Stauchung des Planeten). EINE je Ort und Sitzung (`_schichtfolgeJe`, eine reine Funktion von Samen, Lage und Zeit).
    // Leser (`leser`, `PLANET_LESER`): die Bohrung (das Graben nennt die Lage).
    _schichtfolgeDerWelt(leser) {
        const L = this._gelaende();
        const teil = L.ort.teil;
        const samen = this._planetSamen();
        const lage = teil
            ? Promise.resolve({ breite: teil.breite, laenge: teil.laenge, zeitMa: teil.zeitMa })
            : this._planetAnker(leser).then((a) => ({
                  breite: (a.breite * 180) / Math.PI,
                  laenge: (a.laenge * 180) / Math.PI,
                  zeitMa: 0,
              }));
        return lage.then((o) => {
            const key = samen + "|" + o.breite + "|" + o.laenge + "|" + o.zeitMa;
            const je = this._schichtfolgeJe || (this._schichtfolgeJe = new Map());
            if (!je.has(key)) {
                // ein Bruch bleibt im Gedächtnis stehen: jeder weitere Grabschlag meldet ihn (kein stiller Neuversuch)
                je.set(
                    key,
                    Promise.all(
                        globalThis.__gelaendeCore
                            .schichtZeiten(o.zeitMa)
                            .map((z) =>
                                this._planetAuftrag(
                                    { type: "planet-ort", samen, breite: o.breite, laenge: o.laenge, zeitMa: z },
                                    leser
                                )
                            )
                    )
                        .then((A) => globalThis.__gelaendeCore.schichtfolgeAus(A, L.waterLevel))
                        // der Boden-Leser (`bodenProfilAn`) liest sie danach ohne Warten: das Gestein des R
                        .then((S) => (this._schichtfolgeSteht = S))
                );
            }
            return je.get(key);
        });
    }
    // DAS WORT DER LAGE an (x, y, z): Gestein, Alter (Ma vor der Zeit der Welt) und Milieu der Schichtfolge `S` (`_schichtfolgeDerWelt`)
    // an der Bank-Fläche des Orts (gelaende-core `schichtfolgeBei`); eine Diskordanz darunter nennt ihre Phasen.
    _schichtfolgeWort(S, x, y, z) {
        const G = globalThis.__gelaendeCore;
        const a = G.schichtfolgeBei(S, this._gelaende(), x, y, z);
        const ma = (t) => Math.round(Math.abs(t)).toLocaleString("de-DE");
        const MILIEU = { meer: "Meer", wueste: "Wüste", land: "Sumpf" };
        if (a.lage < 0) return `Die Grube steht im ${a.gestein} — älter als ${ma(a.alterMa)} Ma.`;
        const l = S.lagen[a.lage];
        const luecke = l.lueckeUnten
            ? `; darunter fehlen ${ma(l.lueckeUnten.vonMa)}–${ma(l.lueckeUnten.bisMa)} Ma (${l.lueckeUnten.phasen.length} Phasen Abtrag)`
            : "";
        return `Die Grube steht im ${a.gestein} (${MILIEU[a.milieu]}), ${ma(a.alterMa)} Ma alt${luecke}.`;
    }
    // DIE STUMMEN FÄDEN (w28-krone-vor-kachel): die Neben-Fäden, die ihre Geburt nie quittierten (`quittiert`: das `ack` ihres
    // Geburts-Stands, die EINE Wahrheit „der Faden lebt“, w28-faden-quelle), während Aufträge bei ihnen offen sind (ohne den
    // Geburts-Stand) → [{ name, offen, seitMs }]. Der Fund (GTX 1050, kalt, Kopf bf2b1a2f): ein spät geborener Faden (der
    // Wald-Faden, geboren mit seinem ersten Auftrag bei 5,6–6,9 s) lud seine Skripte nie, seine Aufträge blieben für immer offen,
    // kein Fehler, kein Bruch — die Pflanzung des ersten Weltbilds hing, bis die Ruhe es freigab. Leser: `_ankunftsBild` bricht
    // ihn beim Namen.
    _faedenStumm() {
        const aus = [];
        for (const [name, f] of this._nebenFaeden || []) {
            const offen = f ? f.pending.size - (f.quittiert == null && f.pending.has(1) ? 1 : 0) : 0;
            if (f && f.quittiert == null && offen > 0)
                aus.push({ name, offen, seitMs: Math.round(performance.now() - f.geboren) });
        }
        return aus;
    }

    // DIE RING-BAHNEN (ankunft2 9.12.): die Scheiben des Fern-Rings rechnen auf `FERN_RING.bahnen` Fäden zugleich — der erste ist der
    // Fern-Faden („fern“, er trägt die Krone; die Teilung hat ihren eigenen Faden, `_teilungAuftrag`), die übrigen „fern-2“ … tragen nur Scheiben; je Scheibe die Bahn mit den wenigsten
    // offenen Aufträgen. Bis hier rechnete der EINE Fern-Faden die 27 Scheiben nach einem Sprung nacheinander (~200 ms je Scheibe): der
    // Horizont hielt das erste Bild 5,5 s, bevor die Teilung begann (Radeon 9.12., Sprung 600 −650, 24 Kerne). → die Namen der Bahnen
    static fernRingBahnen() {
        return Array.from({ length: AnazhRealm.FERN_RING.bahnen }, (_, i) => (i ? "fern-" + (i + 1) : "fern"));
    }
    _fernRingBahn() {
        let wahl = "fern";
        let min = Infinity;
        for (const name of AnazhRealm.fernRingBahnen()) {
            const f = this._nebenFaden(name);
            const n = f ? f.pending.size : Infinity;
            if (n < min) [wahl, min] = [name, n];
        }
        return wahl;
    }

    // DER AUFTRAG DER FERNE (B2): Fern-Ring, Feld-Pass, Fern-Krone und die Linsen fragen den Fern-Faden (`fernAuftrag` im
    // Faden) — mit dem, was die Farbe aus diesem Faden liest: die Studio-Laubfarbe der Arten, der Wasser-Körper, der
    // Meeresspiegel. Die Antwort trägt die Zahlen per Transfer; ohne Faden gibt es keine Ferne (laut, kein Haupt-Faden-Weg).
    // DIE BAHN DES PANORAMAS (B4): das Feld („feld“: 9 216 Punkte von 8 bis 40 km, je Punkt das Gesetz mit dem Flussnetz der
    // fernen Kacheln) rechnet in seinem eigenen Faden neben dem Ring — im EINEN Fern-Faden stand jede Ring-Scheibe hinter ihm
    // (Radeon kalt am Kopf 130ba565: der Fern-Faden 6,6 s belegt, das Feld allein ~4,9 s, der Horizont hing bei 11 %). Das Gitter
    // der Horizont-Karte („gitter“, 65 536 Rufe des Gesetzes nach dem ersten Weltbild) geht dieselbe Bahn — nie vor den Ring.
    // DIE BAHNEN DES RINGS (ankunft2 9.12.): eine Scheibe des Rings („ring“) geht an die Ring-Bahn mit den wenigsten offenen Aufträgen
    // (`_fernRingBahn`), die übrigen Arten an ihre eine Bahn.
    _fernAuftrag(art, msg, transfer) {
        const wl = Number.isFinite(this.state.waterLevel) ? this.state.waterLevel : 0;
        return this._nebenAuftrag(
            art === "feld" || art === "gitter"
                ? "feld"
                : art === "kamm"
                  ? "kamm"
                  : art === "ring"
                    ? this._fernRingBahn()
                    : "fern",
            Object.assign(
                {
                    type: "fern",
                    art,
                    wl,
                    laub: this._fernLaubLinear(),
                    jahr: this._fernJahrArten(),
                    wasser: this._fernWasserKoerper(),
                },
                msg
            ),
            transfer
        );
    }

    // Wasser-Sheet off-thread: der 3×3-Zell-Block geht an den Worker — als Verweis auf seine eigenen Zellen, wo der Main sie
    // unverändert trägt (Karte hydro-faden: bis dahin ein Klon von neun Blöcken je Bestellung, 79,7 MB je Minute Fahrt), sonst
    // als Klon (der Main braucht ihn weiter); der Worker rechnet byte-identisch zu `_computeWaterSheetData` → {empty:true}
    // oder die Geometrie-Arrays. Nur für CA-freie Nachbarschaften (`_waterSheetCaFree`), sonst sync im
    // Main. smoothPasses MUSS exakt `_mainWaterSheetCtx` entsprechen, sonst bricht die byte-Parität.
    _workerBuildWaterSheet(cx, cz) {
        const worker = this._getVoxelWorker();
        if (!worker) return Promise.reject(new Error("voxel-worker not available"));
        const entry = this.state.voxelChunks ? this.state.voxelChunks.get(`${cx},${cz}`) : null;
        if (!entry || !entry.waterCells) return Promise.resolve({ empty: true });
        // DAS TROCKENE BLATT (w15-strom-takt): das Blatt trägt nur Spalten mit Flut (`caColumnScan`: eine Zelle WATER) im Chunk und
        // im Rand-Streifen seiner Nachbarn, so breit wie die Glättung samt Rand (PAD = Pässe + 1; dachlos — der Faden zeichnet kein
        // Live-Dach). Trägt keine dieser Spalten Flut, ist es leer, wie der Faden es rechnete (`_blattTrocken`); der Auftrag geht
        // nicht hinaus. Ein Stempel macht Zellen nur fest, nie nass. Bis w15-strom-takt rechnete der gesättigte Voxel-Faden jedes
        // Blatt (GT 64 m/s, 60 s: 3 023 Blätter, 1 718 davon leer, das Fenster des Boden-Strom in 83 % der Bilder voll).
        if (this._blattTrocken(cx, cz, this._wasserBlattPaesse() + 1)) return Promise.resolve({ empty: true });
        // je Platz i = (dz+1)·3 + (dx+1) des 3×3 ein Verweis auf die Zellen des Fadens (`zellenId`: er baute sie, der Main trägt
        // sie samt der Liste seines Stempels, `zellenFest`) — sonst die eigenen Zellen des Mains (ohne Verweis, und je Verweis,
        // der den Faden verfehlte: `ganz`, die Plätze der Antwort). DER AUFTRAG REIST PER TRANSFER (Lehre 24): die Verweise als
        // EIN Int32Array (`zids`, 0 ohne Verweis), die Stempel als EINE Liste mit Grenzen (`fest`, Platz i in festAb[i]…festAb[i+1]);
        // geklont reisen nur eigene Zellen (`eigen`). Bis sk5-kopie klonte jede Bestellung neun Objekte (0,18 MB je Minute Fahrt).
        const zellen = (ganz) => {
            const [zids, festAb, listen, eigen] = [new Int32Array(9), new Int32Array(10), [], {}];
            let n = 0;
            for (let i = 0; i < 9; i++) {
                const e = i === 4 ? entry : this.state.voxelChunks.get(`${cx + (i % 3) - 1},${cz + ((i / 3) | 0) - 1}`);
                festAb[i] = n;
                if (!e || !e.waterCells) continue;
                if (!e.zellenId || (ganz && ganz.includes(i))) {
                    eigen[i] = e.waterCells;
                    continue;
                }
                zids[i] = e.zellenId;
                if (e.zellenFest) (listen.push(e.zellenFest), (n += e.zellenFest.length));
            }
            festAb[9] = n;
            const fest = new Int32Array(n);
            for (let i = 0, o = 0; i < listen.length; o += listen[i++].length) fest.set(listen[i], o);
            return { zids, festAb, fest, eigen };
        };
        const smoothPasses = this._wasserBlattPaesse();
        // die Plätze, die den Faden verfehlten, wachsen, bis keiner mehr fehlt (höchstens neun Runden): fiel ein Verweis zwischen
        // zwei Runden (der Deckel des Fadens, `zellen-frei` beim Neubau), kam `{ fehlt }` als Blatt an — ein leeres Netz
        const auftrag = (ganz) => {
            const z = zellen(ganz);
            return this._voxelFadenAuftrag(worker, Object.assign({ type: "water-sheet", cx, cz, smoothPasses }, z), [
                z.zids.buffer,
                z.festAb.buffer,
                z.fest.buffer,
            ]).then((r) => (r && r.fehlt ? auftrag((ganz || []).concat(r.fehlt)) : r));
        };
        return auftrag(null);
    }

    // Off-thread (statischer Flood-Sheet) nur, wenn Chunk + 8 Nachbarn nicht in `waterCAActive` sind. Byte-identisch, weil
    // ein settled Chunk am Flood-Spiegel ruht → `_seedWaterLevel` setzt Zellen auf 1 → CA-Delta d == 0 → Main-Sheet ==
    // Worker-Sheet (`diag-worker-watersheet`); der Stau ist Gesetz des Spiegels (`_stauFelder`, im Faden dieselben Felder).
    // Aktiv fließende Chunks tragen ein echtes Delta → SYNC.
    _waterSheetCaFree(cx, cz) {
        const active = this.state.waterCAActive;
        const chunks = this.state.voxelChunks;
        const hasActive = active && active.size > 0;
        for (let dz = -1; dz <= 1; dz++) {
            for (let dx = -1; dx <= 1; dx++) {
                const k = `${cx + dx},${cz + dz}`;
                if (hasActive && active.has(k)) return false;
                // Ein gezeichnetes oder gewünschtes Dach im 3×3 (der Automat lief dort) baut der Main: der Worker kennt
                // es nicht — ein dachloses Worker-Sheet neben einem Main-Sheet mit Dach wäre die Wasser-Naht.
                const e = chunks ? chunks.get(k) : null;
                if (e && (e._caDach || e._caDachOffen)) return false;
            }
        }
        return true;
    }

    // Cache-First-Density für den Streaming-Pfad: Float32Array = Cache-Hit (one-shot, wird konsumiert),
    // null = Worker-Request pending (Pump kommt wieder), undefined = kein Worker → sync-Density.
    // Indizierung MUSS exakt zum `_buildVoxelChunkData`-Aufruf passen (ox-step, oy, oz-step, dim+3,
    // dimY, dim+3, step), sonst Drift. Ändert ein Edit oder ein Welt-Sync im Roundtrip den Stand des Chunks (`_voxelStand`) → Result verworfen.
    _fetchOrRequestChunkDensity(cx, cz, lod) {
        const cfg = this._voxelChunkConfig(lod);
        const { dim, step, span, dimY, floorDrop } = cfg;
        const base = this.state.terrainBaseHeight || 0;
        const ox = cx * span;
        const oz = cz * span;
        const oy = base - floorDrop + globalThis.__gelaendeCore.kachelBandY(this._gelaende(), cx, cz);
        const cacheKey = `${cx},${cz},${lod}`;
        if (this.state.voxelDensityCache && this.state.voxelDensityCache.has(cacheKey)) {
            const cached = this.state.voxelDensityCache.get(cacheKey);
            this.state.voxelDensityCache.delete(cacheKey);
            return cached;
        }
        const worker = this._getVoxelWorker();
        if (!worker) return undefined;
        if (!this.state.voxelDensityPending) this.state.voxelDensityPending = new Set();
        if (this.state.voxelDensityPending.has(cacheKey)) return null;
        this.state.voxelDensityPending.add(cacheKey);
        const expectedStateGen = this._voxelStand(cx, cz, lod);
        // Origin + Sample-Dimensions IDENTISCH zur Main-Thread-Geometry-Calls
        // (V9.42-d-Pad: ox-step + dim+3 in X/Z, vertikal dimY).
        this._voxelWorkerComputeDensity(ox - step, oy, oz - step, dim + 3, dimY, dim + 3, step)
            .then((density) => {
                this.state.voxelDensityPending.delete(cacheKey);
                // Stale-Result-Filter: änderte sich der Stand des Chunks während des Roundtrips (ein Edit in
                // seinem 3×3, ein Welt-Sync), ist das Grid gegen alten State berechnet — verwerfen.
                if (this._voxelStand(cx, cz, lod) !== expectedStateGen) return;
                if (!this.state.voxelDensityCache) this.state.voxelDensityCache = new Map();
                this.state.voxelDensityCache.set(cacheKey, density);
            })
            .catch((err) => {
                this.state.voxelDensityPending.delete(cacheKey);
                this.log(`Voxel-Density-Worker-Fehler (${cacheKey}): ${err.message}`, "ERROR");
            });
        return null;
    }

    // ===== DER WARM-START =====
    // Der ROHE Reply des Fadens (VOR Architektur-Stempel/surfMap) liegt in IndexedDB ("anazhChunkMesh"/"chunks"); der zweite
    // Boot liest den Ring von der Platte. DIE PLATTE LEBT IM FADEN (Karte hydro-faden, Lehre 24: ein IDB-Put klont synchron im
    // Aufrufer) — bis dahin klonte der Haupt-Faden jeden Reply hinein und jeden Treffer heraus (38 MB je Minute Fahrt). Hier
    // nur, was der Faden über sie wissen muss: ob sie gilt (headless AUS; window.__anazhChunkIdb: true → an, diag-warm-start,
    // false → aus) und ihr Deckel. Der SEED lebt im KEY (`_chunkIdbKey`). Den STEMPEL rechnet der Faden selbst aus allem, was
    // das Netz baut (gelaende-core `platteStempel`: das Gesetz seiner Tafel — der SHA-256 der Texte, die er lädt — und die
    // Gesetz-Zahlen dieses Stands); bis A16b trug er hier VERSION, die Hand-Marke `CHUNK_IDB_FORM` und die Nummer des
    // Faden-Tauschs — eine Landung, die eine Zahl des Stamms änderte, las nach kaltem Laden die Netze des alten Kopfs.
    _chunkPlatte() {
        const hook = typeof window !== "undefined" ? window.__anazhChunkIdb : undefined;
        const an =
            typeof indexedDB !== "undefined" &&
            hook !== false &&
            (hook === true || !(this.state.renderer && this.state.renderer._isHeadlessNull));
        // DER STEMPEL TRÄGT NUR, WAS DER SEITE GEHÖRT (Reise, Gegner F3): Version und Form des Replys. Was der WELT gehört — Genese,
        // Erbgut, Ort —, steht im Schlüssel (`_chunkIdbKey`): bis hier leerte jedes fremde Erbgut den GANZEN Speicher, eine
        // Reise-Welt löschte die Platte der Heimat (Heimat → Ziel → Heimat: Treffer 0 von 4). DER DECKEL hält die Welt, in der der
        // Spieler steht, und die Heimat ihres Planeten (`halte`: die Saaten vor dem ersten „|“ des Schlüssels); die Bytes der
        // anderen Welten fallen zuerst.
        const L = this._gelaende();
        const teil = L.ort.teil;
        const halte = teil ? [L.seed, teil.samen] : [L.seed];
        return { an, max: AnazhRealm.CHUNK_IDB_MAX, halte };
    }
    // Der Warm-Start-Key: seed|genese|erbgut[ort]|cx,cz|lod — mehrere Welten teilen den Store; Genese, Erbgut und Ort der Welt
    // stehen im Schlüssel (ein fremdes Erbgut liest nie alte Bytes, keine Welt leert die einer anderen).
    // Der Pegel, der sein Wasser hebt, trägt seinen Schlüssel (`_pegelMarke`, "" wo nichts steigt). Die Schneegrenze nie: der
    // Chunk trägt nur die Zunge (`aZunge`), der Stoff das Band der Welt (schnee2).
    _chunkIdbKey(cx, cz, lod) {
        const L = this._gelaende();
        const genV = typeof this._genVersion === "function" ? this._genVersion() : 1;
        const welt = `${L.seed}|${genV}|${this._erbgut().hash}${L.ort.marke}`;
        const pegel = this._pegelMarke(cx, cz);
        return `${welt}|${cx},${cz}|${lod}` + (pegel ? `|p${pegel}` : "");
    }
    // Warm-Start-Gate (Read UND Write): liegt irgendein Edit in der 3×3-Chunk-Box um (cx,cz)? Wie
    // `_chunkRegionHasCarve`, aber ohne mode-Filter (auch fill ändert die Density). r ≤ 12 < span 43.2
    // und Pad ±1 Cell → die Box deckt den Mesh-Footprint konservativ.
    _chunkFootprintEditFrei(cx, cz) {
        const { span } = this._voxelChunkConfig();
        // der Erdbau eines Orts (K10) formt den Boden wie ein Edit: sein Umkreis liest nie alte Bytes der Platte
        const E = this._erdbauLage();
        if (E) {
            const Z = globalThis.__gelaendeCore.ERDBAU.zelleM;
            for (let a = Math.floor(((cx - 1) * span) / Z); a <= Math.floor(((cx + 2) * span) / Z); a++)
                for (let b = Math.floor(((cz - 1) * span) / Z); b <= Math.floor(((cz + 2) * span) / Z); b++)
                    if (E.zellen.has((a + 32768) * 65536 + (b + 32768))) return false;
        }
        // der Stau eines Werks (`waterStau`, `_stauAn`) flutet die Zellen seines Fensters wie ein Edit: auch dort nie alte Bytes —
        // ein Damm ist ein Bau, kein Edit, und bis ci-werk-wasser las der Faden unter seinem Stausee den Chunk ohne Stau
        for (const f of this.state.waterStau || [])
            if ((f.gx0 + f.w) * f.step > (cx - 1) * span && f.gx0 * f.step < (cx + 2) * span)
                if ((f.gz0 + f.h) * f.step > (cz - 1) * span && f.gz0 * f.step < (cz + 2) * span) return false;
        const edits = this._voxelEditsNah(cx, cz);
        if (!edits.length) return true;
        const loX = (cx - 1) * span,
            hiX = (cx + 2) * span,
            loZ = (cz - 1) * span,
            hiZ = (cz + 2) * span;
        for (let e = 0; e < edits.length; e++) {
            const ed = edits[e];
            if (ed && ed.x >= loX && ed.x <= hiX && ed.z >= loZ && ed.z <= hiZ) return false;
        }
        return true;
    }

    // Cache-First-Mesh für den Streaming-Pfad: {empty, positions, …} = Cache-Hit (`empty` = kein Iso),
    // null = Worker-Request läuft, undefined = kein Worker → sync. Ändert ein Edit den Stand des Chunks (`_voxelStand`) im
    // Roundtrip → Result verworfen. Warm-Start: ein edit-freier Footprint trägt seinen Platten-Schlüssel in den Auftrag — der
    // Faden liest ihn zuerst von seiner Platte und legt jeden frischen Bau dort ab (Karte hydro-faden).
    _fetchOrRequestChunkMesh(cx, cz, lod) {
        const cacheKey = `${cx},${cz},${lod}`;
        if (this.state.voxelMeshCache && this.state.voxelMeshCache.has(cacheKey)) {
            const cached = this.state.voxelMeshCache.get(cacheKey);
            this.state.voxelMeshCache.delete(cacheKey);
            return cached;
        }
        const worker = this._getVoxelWorker();
        if (!worker) return undefined;
        if (!this.state.voxelMeshPending) this.state.voxelMeshPending = new Set();
        if (!this.state.voxelMeshGenAtRequest) this.state.voxelMeshGenAtRequest = new Map();
        if (this.state.voxelMeshPending.has(cacheKey)) return null;
        this.state.voxelMeshPending.add(cacheKey);
        const expectedStateGen = this._voxelStand(cx, cz, lod);
        const pegel = this._pegelMarke(cx, cz); // der Faden hebt sein Wasser mit dem Pegel, den er trägt
        this.state.voxelMeshGenAtRequest.set(cacheKey, expectedStateGen);
        // DER BAU TRÄGT SEINE ADRESSE (A162): die Orte liegen in eigenen Rahmen nah beieinander, der Schlüssel `cx,cz,lod` ist an
        // zwei Adressen derselbe — ein Bau, der vor der Reise bestellt wurde, ist ein Netz des verlassenen Orts und tritt nie ein
        const ort = this._gelaende().ort.marke;
        // die Platte NUR für edit-freie Footprints bei stehender Worldgen-Wahrheit (Lesen und Stiften, auch `empty:true`)
        const platte =
            this.state.voxelWorkerWorldgenSynced && this._chunkFootprintEditFrei(cx, cz)
                ? this._chunkIdbKey(cx, cz, lod)
                : null;
        this._voxelWorkerComputeChunkMesh(cx, cz, lod, platte)
            .then((meshData) => {
                this.state.voxelMeshPending.delete(cacheKey);
                if (this._gelaende().ort.marke !== ort) {
                    this.state.voxelMeshGenAtRequest.delete(cacheKey);
                    this._bodenFrei(meshData);
                    return;
                }
                const jetzt = this._voxelStand(cx, cz, lod);
                const st = this.state;
                const folge = st._kachelVerworfen || (st._kachelVerworfen = new Map());
                const spaet = st._kachelSpaet || (st._kachelSpaet = new Set());
                if (jetzt !== expectedStateGen || this._pegelMarke(cx, cz) !== pegel) {
                    // DIE KACHEL KOMMT (A16b-stillstand): steigt der Stand schneller, als der Faden baut (am Start-Dorf fiel je
                    // 0,5 s ein Grund, `_erdbauGrundFaellt` aus `_spawnSettlementSlot`), fiel jede Antwort hier und die ersten
                    // `DIRTY_IM_FLUG` sperrten die Reihe (OMEN: 16 Kacheln standen 140 s, Stand 2|6110 → 2|6126 in 15 s). Ein
                    // fertiger Bau alten Stands ist jünger als jedes gezeichnete Netz und besser als ein Loch: er tritt SOFORT ein,
                    // die Kachel baut hinten in der Reihe nach (`_kachelSpaet`), bis ein Bau den Stand trifft — keine Zahl hält
                    // den Eintritt. Der Nerv zählt nur als Zeuge die Folge der späten Bauten und nennt den Heber (Kung & Robinson
                    // 1981, ACM TODS 6/2: die optimistische Transaktion, die k-mal in Folge scheitert, verhungert).
                    const n = (folge.get(cacheKey) | 0) + 1;
                    const nerv = AnazhRealm.kachelVerworfenNerv(n, expectedStateGen, jetzt);
                    if (nerv) this._bruchMelden(`STAND-FILTER: Kachel ${cacheKey} ${nerv}`);
                    folge.set(cacheKey, n);
                    // OHNE DAS GESETZ VON JETZT KEIN EINTRITT (A162, Koordinator 16.12.: an −110/60 lag der gezeichnete Boden nach
                    // „steht“ bei 32,9 m, das Gesetz sagte 52,1 m): ein Bau aus einem anderen Welt-Sync (die Form des Ziels kam nach
                    // der Bestellung, `_bodenNeu` → `_voxelWorkerSyncWorldgenState`) ist kein alter Stand, sondern ein anderes
                    // Gesetz — er fällt wie ein Bau des verlassenen Orts, die Kachel bestellt im nächsten Takt neu
                    if (AnazhRealm.kachelGesetzAlt(expectedStateGen, jetzt)) {
                        this.state.voxelMeshGenAtRequest.delete(cacheKey);
                        this._bodenFrei(meshData);
                        return;
                    }
                    spaet.add(`${cx},${cz}`);
                } else {
                    spaet.delete(`${cx},${cz}`);
                    folge.delete(cacheKey);
                }
                this.state.voxelMeshGenAtRequest.delete(cacheKey);
                if (!this.state.voxelMeshCache) this.state.voxelMeshCache = new Map();
                this.state.voxelMeshCache.set(cacheKey, meshData);
                if (meshData.vonPlatte) {
                    // Diagnose-Zähler (Linse diag-warm-start), keine Spiel-Logik
                    this.state._chunkIdbHits = (this.state._chunkIdbHits | 0) + 1;
                    if (!this.state._chunkIdbHitByKey) this.state._chunkIdbHitByKey = new Map();
                    this.state._chunkIdbHitByKey.set(cacheKey, (this.state._chunkIdbHitByKey.get(cacheKey) | 0) + 1);
                }
            })
            .catch((err) => {
                this.state.voxelMeshPending.delete(cacheKey);
                this.state.voxelMeshGenAtRequest.delete(cacheKey);
                this.log(`Voxel-Mesh-Worker-Fehler (${cacheKey}): ${err.message}`, "ERROR");
            });
        return null;
    }

    // Die Zellen eines Chunks aus dem Faden, wie der Main sie trägt: der Architektur-Stempel (Main-only, der Worker kennt keine
    // Architekturen; die Zellen sind IMMER LOD 0 → Stempel-Indizierung mit lod=0), die Nummer des Fadens (`zellenId`, das
    // Wasser-Sheet nimmt sie per Verweis, Karte hydro-faden) samt der Zellen, die der Stempel fest machte (`zellenFest`). Leser:
    // der Bau des Chunks (`_buildVoxelChunkDataFromWorkerMesh`) und der Bau nur seines Wassers (`_chunkWasserNeu`).
    _wasserZellenStempel(cx, cz, cells, zid) {
        if (!cells || !cells.length) return { waterCells: null, zellenId: null, zellenFest: null };
        const lod0Cfg = this._voxelChunkConfig(0);
        const fest = [];
        const oy = this._voxelKachelOy(cx, cz, lod0Cfg);
        this._stampArchitectureSolidCellsInto(cells, cx * lod0Cfg.span, oy, cz * lod0Cfg.span, 0, fest);
        return { waterCells: cells, zellenId: zid || null, zellenFest: fest.length ? new Int32Array(fest) : null };
    }

    // DER PEGEL BAUT NUR DAS WASSER (platz52, A162 — der Sprung der Uhr): wechselt die Marke des Pegels oder der Gezeit eines
    // gezeichneten Chunks (`_pegelTakt`), rechnet der Faden nur seine Zellen neu (`chunk-wasser`, dieselbe Rechnung wie im Bau des
    // Chunks: `chunkWasserZellen`); der Boden liest die Uhr nicht (sein Stand `_voxelStand`: Edit, Chunk, Erdbau), sein Netz bleibt.
    // Die neuen Zellen tragen das Gesetz wie nach einem Neubau (Kappe und Quellen des Automaten fallen, `_finalizeVoxelChunkBuild`),
    // das Wasser des Chunks und seiner nassen Nachbarn baut neu (`_enqueueWaterIso`). Bis hier legte der Takt den ganzen Chunk in
    // `dirtyVoxelChunks`: am Bach 20–22 Chunks und 8,6–12,3 s Boden je Zeit-Schritt (fahrt zeit=0a>50a:3, OMEN, Kopf 3b5f6852).
    // Ohne Faden (`_voxelFadenTraegt`) baut die Kaskade den Chunk, wie sie jeden baut (Stufe 3, der Sync-Bau).
    _chunkWasserNeu(key) {
        const st = this.state;
        const e = st.voxelChunks.get(key);
        if (!e) return;
        const worker = this._voxelFadenTraegt() ? st.voxelWorker : null;
        if (!worker) {
            if (!st.dirtyVoxelChunks) st.dirtyVoxelChunks = new Set();
            st.dirtyVoxelChunks.add(key);
            return;
        }
        const [cx, cz] = key.split(",").map(Number);
        const nr = (e._wasserNr = (e._wasserNr | 0) + 1);
        const frei = (zid) =>
            zid && st.voxelWorker && st.voxelWorker.postMessage({ type: "zellen-frei", keys: [key], zids: [zid] });
        const auftrag = { type: "chunk-wasser", cx, cz, lod: e.lod | 0, saat: this._flutSaat(cx, cz) };
        this._voxelFadenAuftrag(worker, auftrag).then(
            (r) => {
                // überholt: der Chunk fiel, ein Neubau ersetzte ihn (er trug den Stand schon) oder ein jüngerer Auftrag läuft
                if (st.voxelChunks.get(key) !== e || e._wasserNr !== nr) return void frei(r.zid);
                const alt = e.waterCells;
                const s = this._wasserZellenStempel(cx, cz, r.waterCells, worker === st.voxelWorker ? r.zid : null);
                const d = AnazhRealm._wasserNurBruch(alt ? alt.length : 0, s.waterCells ? s.waterCells.length : 0);
                if (d)
                    this._bruchMelden(
                        `WASSER-NUR: Chunk ${key} (LOD ${e.lod | 0}) — der Bau nur des Wassers liefert ${d} Zellen, der Bau des ` +
                            `Chunks ${alt.length} (Schwelle: gleich, beide im Gitter der LOD 0) — Täter voxel-worker ` +
                            `\`chunkWasserZellen\` ↔ gelaende-chunks \`_chunkWasserNeu\` (platz52)`
                    );
                frei(e.zellenId);
                e.waterCells = s.waterCells;
                e.zellenId = s.zellenId;
                e.zellenFest = s.zellenFest;
                e._nass = undefined; // die Marke „nass“ des Pegel-Takts (`_pegelTakt`) gilt den alten Zellen
                if (st.waterCapJ) st.waterCapJ.delete(key);
                if (st.waterSourceCols) st.waterSourceCols.delete(key);
                for (let dz = -1; dz <= 1; dz++)
                    for (let dx = -1; dx <= 1; dx++) {
                        const nb = st.voxelChunks.get(`${cx + dx},${cz + dz}`);
                        if (nb && (nb.waterCells || (dx === 0 && dz === 0))) this._enqueueWaterIso(cx + dx, cz + dz);
                    }
            },
            (err) =>
                this._bruchMelden(
                    `WASSER-NUR: Chunk ${key} — der Faden warf (${(err && err.message) || err}) — Täter voxel-worker \`chunk-wasser\``,
                    err
                )
        );
    }
    // DER NERV DES WASSER-BAUS (platz52, A162): die Zellen aus dem Bau nur des Wassers und die aus dem Bau des Chunks liegen im
    // selben Gitter der LOD 0 (Zellen je Chunk gleich, wo beide Wasser tragen) — wich der Bau des Wassers ins Gitter der Stufe des
    // Chunks aus, griffen Iso-Wasser, Automat und Stempel in fremde Zellen. 0 heißt still, sonst die Zahl der neuen Zellen.
    static _wasserNurBruch(altN, neuN) {
        return altN && neuN && altN !== neuN ? neuN : 0;
    }

    // Synchroner Build aus Worker-Mesh-Data: BufferGeometry, Material-Singleton, Architektur-Stempel auf
    // waterCells (Main-only), kein BVH. Returns `{mesh, kind, waterCells, lod, …}` wie
    // `_buildVoxelChunkData`.
    _buildVoxelChunkDataFromWorkerMesh(cx, cz, lod, meshData, _opts = {}) {
        if (!this.state.scene || typeof THREE === "undefined") return null;
        if (meshData.empty) return { mesh: null, kind: "empty", waterCells: null, lod, hasBVH: false };
        // V18.263 — der Worker LIEFERTE einen fertigen Mesh (der gesunde Pfad);
        // das Perf-Overlay zählt die Rate (0/s beim Laufen ⇒ Worker kommt nicht nach).
        this._perfMark("workerMesh");
        // DIE BYTES DES FADENS SIND DIE ATTRIBUTE (Lehre 24, B-K2): der Faden überträgt jedes Array (Transfer) — der Bau
        // übernimmt sie, statt sie zu kopieren (`Float32BufferAttribute` kopiert jedes Array; bis B-K2 elf Kopien je Chunk).
        // Eine eigene Kopie trägt das Morph-Ziel (der Naht-Morph des Fadens beschreibt seinen Rand, `_bodenTeilLegen`), in der
        // gröbsten Stufe auch Normalen- und Farb-Ziel — der Faden macht sie (`chunkAntwort`, Karte hydro-faden), nie der
        // Haupt-Faden.
        const attr = (a, n) => new THREE.BufferAttribute(a, n);
        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", attr(meshData.positions, 3));
        geom.setAttribute("normal", attr(meshData.normals, 3));
        geom.setAttribute("color", attr(meshData.colors, 3));
        geom.setIndex(attr(meshData.indices, 1));
        // DER GEOMORPH DER STUFE (K51-2): das Ziel jedes Vertex auf dem Netz der nächst gröberen Stufe (der Worker baut es,
        // `stufeZiel`), die Stufe im Morph-Code (`_morphCode`) — der Boden-Stoff wandert im Übergangs-Band dorthin.
        // Fail-closed: eine Stufe unter der gröbsten ohne Ziel spränge am Wechsel.
        const nVm = meshData.positions.length / 3;
        const zielDa = (z) => z && z.length === meshData.positions.length;
        if (
            !(zielDa(meshData.morphZiel) && zielDa(meshData.normalZiel) && zielDa(meshData.farbeZiel)) ||
            ((lod | 0) < 3 && !zielDa(meshData.stufeZiel))
        )
            throw new Error(
                `_buildVoxelChunkDataFromWorkerMesh(${cx},${cz}): der Worker liefert kein Stufen-Ziel (L${lod})`
            );
        geom.setAttribute("aMorphTarget", attr(meshData.morphZiel, 3));
        geom.setAttribute("aMorphWeight", attr(new Float32Array(nVm).fill(this._morphCode(lod, 0)), 1));
        geom.userData.stufeZiel = (lod | 0) < 3 ? meshData.stufeZiel : null;
        // Normale und Stoff-Farbe wandern mit (der Stoff mischt sie mit demselben Faktor) — die gröbste Stufe trägt ihre eigenen
        // (als eigene Kopie des Fadens: das Ziel bleibt das Bild des Baus, was immer später an Normale oder Farbe schreibt)
        geom.setAttribute("aNormalZiel", attr(meshData.normalZiel, 3));
        geom.setAttribute("aFarbeZiel", attr(meshData.farbeZiel, 3));
        // Der Höhlen-Graph (Welle 7, `_voxelHoehlenGraph` ↔ Worker `hoehlenGraph`): fail-closed — ein Boden ohne ihn
        // wüsste nicht, welche Fläche aus dem Himmel zu sehen ist.
        const H = meshData.hoehle;
        if (!H || !H.tri || H.tri.length * 3 !== meshData.indices.length)
            throw new Error(
                `_buildVoxelChunkDataFromWorkerMesh(${cx},${cz}): der Worker liefert keinen passenden Höhlen-Graph`
            );
        geom.hoehle = Object.assign({}, H, { step: this._voxelChunkConfig(lod).step });
        // DER STOFF KOMMT FERTIG (K17-2): Himmels-Sicht, Fels-Stoff (in `colors`) und Schutt baut der Worker, wo er das Netz baut
        // (gelaende-core `himmelsSicht` · `felsStoff`) — hier fällt kein Ruf des Fels-Gesetzes (`gate:hoehlen-sicht` (n)).
        const nV = meshData.positions.length / 3;
        if (
            !meshData.himmel ||
            meshData.himmel.length !== nV ||
            !meshData.schutt ||
            meshData.schutt.length !== nV ||
            !meshData.mulde ||
            meshData.mulde.length !== nV ||
            !meshData.zunge ||
            meshData.zunge.length !== nV ||
            !meshData.moos ||
            meshData.moos.length !== nV
        )
            throw new Error(
                `_buildVoxelChunkDataFromWorkerMesh(${cx},${cz}): der Worker liefert keinen Stoff (Himmels-Sicht · Schutt · Mulde · Zunge · Moos)`
            );
        geom.setAttribute("aHimmel", attr(meshData.himmel, 1));
        geom.setAttribute("aSchutt", attr(meshData.schutt, 1));
        geom.setAttribute("aMulde", attr(meshData.mulde, 1));
        // die Zunge der Schneegrenze (schnee2): der Stoff legt den Schnee mit dem Band der Welt über sie (`_bodenStufenKnoten`)
        geom.setAttribute("aZunge", attr(meshData.zunge, 1));
        // das Moos des Gesetzes je Ecke (B15, gelaende-core `felsStoff` moosW): der Stoff legt dort kein Gras (`_wiese`)
        geom.setAttribute("aMoos", attr(meshData.moos, 1));
        if (meshData.felsFeuchte !== undefined) geom.userData.felsFeuchte = meshData.felsFeuchte;
        // Der CPU-Körper des Chunks (gezeichnet wird er als Bereich im Boden-Satz, `_chunkSatzEin`).
        const mat = this._getVoxelChunkMaterial();
        const mesh = new THREE.Mesh(geom, mat);
        mesh.userData = { voxelChunkX: cx, voxelChunkZ: cz };
        this._flurSpiegelHaelt(meshData, cx, cz); // der Nerv: Faden und Haupt färben den Acker gleich
        // Kein Chunk-BVH (~9 ms/Chunk Lauf-Freeze): die Kollision liest das Dichtefeld direkt
        // (`_stepCharacter`, `_creatureGroundY`), der Mesh ist nur Visual. `hasBVH` bleibt false,
        // bis die letzten Leser entfallen.
        const hasBVH = false;
        // Architektur-Stempel auf waterCells (Main-only, der Worker kennt keine Architekturen);
        // Cells sind IMMER LOD 0 → Stempel-Indizierung mit lod=0. Die Zellen des Chunks sind die des Fadens (`zellenId`) samt
        // der Zellen, die der Stempel fest machte (`zellenFest`): das Wasser-Sheet nimmt sie per Verweis (Karte hydro-faden).
        const { waterCells, zellenId, zellenFest } = this._wasserZellenStempel(
            cx,
            cz,
            meshData.waterCells,
            (!meshData.altFaden && meshData.zid) || null
        );
        // die Karte liest die FERTIGE Farbe (nach dem Stein unter Fels), wie der synchrone Bau — vorher die rohe des
        // Workers: am Spawn-Chunk 27 Grün-Zellen anders als der Sync-Bau (playtest Perf-3.c Boden-Karte)
        // über der Naht (`_bodenKarteNaht`): die Basis des Inneren bleibt für jeden Naht-Morph der Geometrie.
        // DIE KARTE KOMMT FERTIG (w4-b-boden): der Faden rastert sie, wo er das Netz baut (gelaende-core `bodenKarte`, dieselbe
        // Rechnung wie `_bodenKarteAusMesh`) — der Einbau legt sie nur als Lage der Naht ab, wie `_bodenKarteNaht` es täte.
        // Fail-closed: ein Faden ohne Karte (eine alte Platte, ein fremder Faden) bricht laut.
        if (meshData.karte === undefined || ((lod | 0) < 3 && meshData.karte && !meshData.karteZiel))
            throw new Error(`_buildVoxelChunkDataFromWorkerMesh(${cx},${cz}): der Worker liefert keine Boden-Karte`);
        // DIE NAHT UND DER SATZ KOMMEN FERTIG (w4-b-boden2): der Faden hält das Netz unter seiner Bau-Nummer (`bid`, sein Geomorph
        // entsteht dort, `_bodenEin`), reicht seine Naht (gelaende-core `bodenNaht`: die Rand-Vertices und -Dreiecke, die der
        // Teil-Morph und die Karte lesen), die Vorlage seines Bereichs im Satz (`satzVorlage`) und den Geomorph seiner eigenen
        // Naht gegen den Ring, wie der Faden ihn kennt (`teil`, der Einbau legt ihn an). Fail-closed: ein Faden ohne sie (eine alte
        // Platte, ein fremder Faden) bricht laut — der Haupt-Faden rechnet sie nie nach.
        if (!(meshData.bid > 0) || !meshData.naht || !meshData.satz)
            throw new Error(
                `_buildVoxelChunkDataFromWorkerMesh(${cx},${cz}): der Worker liefert keine Naht (Bau-Nummer, Satz)`
            );
        const karte = meshData.karte;
        const naht = (geom.userData.naht = {
            rand: meshData.naht.rand,
            randTri: meshData.naht.randTri,
            lage: null,
            ziel: null,
        });
        geom.userData.bid = meshData.altFaden ? 0 : meshData.bid; // 0: das Netz reist ganz zum neuen Faden (`_bodenEin`)
        geom.userData.satzVorlage = Object.assign(meshData.satz, { nur: naht.rand });
        naht.lage = karte && Object.assign(karte, { ref: meshData.positions });
        // die Karte der Ziele (`_bodenStufeMisch`): ihre Lage ist das Morph-Ziel, das der Faden lieferte (der Satz trägt danach
        // eine eigene Kopie, dieses Feld ändert nichts mehr) — der erste Leser rastert nur, was der Naht-Morph am Saum zog
        naht.ziel = meshData.karteZiel && Object.assign(meshData.karteZiel, { ref: meshData.morphZiel });
        geom.userData.ausFaden = true; // ihr Netz und ihre Karte kamen aus dem Faden (`_bodenKarteNaht` wacht darüber)
        return {
            mesh,
            kind: "filled",
            waterCells,
            zellenId,
            zellenFest,
            lod,
            hasBVH,
            surfMap: karte && karte.hoehe,
            gruenMap: karte && karte.gruen,
            // die Karte der Ziele kommt mit (w4-b-boden2): bis hierher rasterte `_bodenStufeMisch` sie beim ersten Leser nach
            surfMapZiel: naht.ziel ? naht.ziel.hoehe : null,
            teil: meshData.teil || null,
        };
    }

    // V18.275 — liegt der Chunk-Mittelpunkt im Laub-Rand (`_laubRand`, das Gesetz: der Haushalt am gebauten Ring)? Nah → füllen,
    // fern → warten, bis der Ring zu ihm wächst.
    // `pm`: das lebende Auge (`_daseinAuge`, erleben.bild.kamera S1) — der Takt des Wuchses reicht es einmal je Gang durch
    _foliageChunkInRadius(cx, cz, pm = this._daseinAuge()) {
        if (!pm) return true; // kein Spieler (Boot/Test) → nicht gaten
        const fr = this._laubRand();
        const { span } = this._voxelChunkConfig();
        const ccx = cx * span + span / 2,
            ccz = cz * span + span / 2;
        // DER LAUB-RAND DER BAHN (der EINE Rang, w7-rang): der Chunk sät, wenn seine Mitte entlang der Strecke, die der Spieler binnen
        // des Vorlaufs fährt, im Radius liegt (`_bedarfAbstand`; bis w14-strom-tempo an ihren Endpunkten) — sein Wald steht, bevor
        // die Bahn den Rand des Laubs über ihn schiebt. Bis w7-rang säte er erst am Spieler: jeder Baum am Rand trat ungesetzt in
        // den Sichtkegel (streaming.K1, Null-Renderer).
        // vor dem ersten Weltbild sät nur der Chunk im Blick (`_blickDerAnkunft`), die übrigen sät der Nachlauf
        return this._bedarfAbstand(ccx, ccz, pm) <= fr && this._blickDerAnkunft(ccx, ccz, span * Math.SQRT1_2);
    }

    // V18.275 — die Vegetation WÄCHST nach: Chunks, die jenseits des Laub-Rands (`_laubRand`) gebaut wurden, füllen ihre
    // Vegetation, sobald der Rand mit dem gebauten Ring sie erreicht.
    // Budgetiert (sanftes Pop-In statt Freeze). Aufruf am Ende von `_tickVoxelChunkStreaming`.
    // EXISTENZ VOR FRAMERATE (Lehre 13, Prüfer K22-3): über dem Budget drosselt der Frame das TEMPO des Wachstums, nie
    // seine Existenz — je WUCHS_DROSSEL_MS (Wanduhr) wächst EIN Chunk, der nächste zum Spieler. Bis hierher kehrte das
    // Wachstum über dem Budget still um: auf der Radeon (Werkbank, Dorf) war das Budget in 60 von 60 und 160 von 160
    // Takten überschritten, die offenen Chunks im 64-m-Kreis blieben kahl (4 → 4), und ob Wald oder kahler Hügel im Bild
    // stand, entschied allein der frei laufende Boot.
    // DIE RUHE IST DER FIXPUNKT (feld.K3): liegt nach einem Gang kein wartender Chunk im Radius, schläft der Wuchs, bis der
    // Spieler um den Abstand des nächsten (`frei`) weiterging oder die Welt sich regt (`_wuchsSchlaf`: die Chunk-Menge, die
    // Boden-Karte, der Schritt des Rings, der den Laub-Rand rückt — `_ringWaechst`; der Schlaf fragt das Gesetz nie, er hört sein
    // Ereignis) — vorher prüfte er je Bild jeden wartenden Chunk (gate:stand-takt RUHE-SIM, Mess-Wiese 60 s: 32 400 Einheiten).
    _tickFoliageGrowth() {
        const pending = this.state.pendingFoliageChunks;
        if (!pending || pending.size === 0) return;
        const s = this._wuchsSchlaf;
        // DER SCHLAF PRÜFT AM GEMERKTEN AUGE: er merkt das lebende Auge (`_daseinAuge`, erleben.bild.kamera S1 — unter einem Rig
        // der Leib, in der freien Sicht das Auge) samt Sicht und Leib, unter denen er einschlief; solange beide gelten, liest er
        // dessen Lage als Feld — erst ein Wechsel fragt das Auge neu. Bis hier fragte der Takt das Auge VOR der Prüfung: in Ruhe
        // eine Einheit je Bild (gate:stand-takt RUHE-SIM, Mess-Wiese 60 s: 3 600 Einheiten in 3 600 von 3 600 Frames)
        const st = this.state;
        const pm = s && s.sicht === st.cameraMode && s.leib === st.playerMesh ? s.auge : this._daseinAuge();
        // steht der Spieler genau, wo er einschlief, kann die Strecke des Vorlaufs nur schrumpfen (das Tempo klingt ab): der Schlaf
        // hält ohne Ruf (gate:stand-takt RUHE-SIM) — sonst gingen beide Enden der Strecke weniger als `frei`
        const bahnRuht = (sv) => (sv.x - s.vx) ** 2 + (sv.z - s.vz) ** 2 < s.frei * s.frei;
        if (
            s &&
            s.n === pending.size &&
            s.welt === (this._weltRegung | 0) &&
            s.karte === (this._karteRegung | 0) &&
            pm &&
            (pm.x - s.x) ** 2 + (pm.z - s.z) ** 2 < s.frei * s.frei &&
            ((pm.x === s.x && pm.z === s.z) || bahnRuht(this._bedarfVoraus(pm)))
        )
            return;
        this._wuchsSchlaf = null;
        if (this._bepflanzungWartet()) return;
        // der Abstand des nächsten wartenden Chunks jenseits des Radius: so weit kann der Spieler gehen, ohne dass einer
        // hineinwächst; geht ein Gang ohne Wuchs zu Ende, schläft der Takt
        const fr = this._laubRand();
        const { span } = this._voxelChunkConfig();
        let frei = Infinity;
        // DER SCHLAF MISST AN DER BAHN (w14-strom-tempo): ein Chunk wächst, wenn seine Mitte entlang der Strecke des Vorlaufs im
        // Radius liegt (`_foliageChunkInRadius`, `_bedarfAbstand`) — sein Abstand zum Rand ist der zur Strecke, und der Schlaf
        // hält nur, solange beide ihrer Enden weniger als `frei` gingen (die Strecke rückt nie weiter als ihre Enden). Bis
        // w14-strom-tempo maß er am Spieler allein: im GT (63,8 m/s, Vorlauf 191 m) schlief der Wuchs, während die Bahn längst
        // über dem nächsten Chunk stand.
        const v = pm ? this._bedarfVoraus(pm) : null;
        const draussen = (cx, cz) => {
            if (!pm) return;
            const d = this._bedarfAbstand(cx * span + span / 2, cz * span + span / 2, pm) - fr;
            if (d < frei) frei = d;
        };
        const schlafe = () => {
            if (!pm || !(frei > 0)) return;
            this._wuchsSchlaf = {
                n: pending.size,
                welt: this._weltRegung | 0,
                karte: this._karteRegung | 0,
                x: pm.x,
                z: pm.z,
                vx: v ? v.x : pm.x,
                vz: v ? v.z : pm.z,
                frei,
                auge: pm, // das lebende Auge (der Vektor, der mit ihm geht) unter dieser Sicht und diesem Leib
                sicht: st.cameraMode,
                leib: st.playerMesh,
            };
        };
        const ueber = this.state._frameOverBudget;
        const jetzt = typeof performance !== "undefined" ? performance.now() : Date.now();
        if (ueber && this._wuchsNaechster !== undefined && jetzt < this._wuchsNaechster) return;
        // DER EINE RANG DER ANKUNFT in beiden Hälften (`_foundryAuftragD2`, Lehre 25: vor dem ersten Weltbild der Blick zuerst,
        // danach nah zuerst rundum): die wartenden Chunks im Radius nach dem Rang ihrer Mitte — bis gate:ankunft L2a säte der
        // Takt unter dem Budget in der Reihenfolge des Wartens, ein naher Chunk hinter dem Spieler hinter fernen
        const nah = [];
        for (const key of pending) {
            const ci = key.indexOf(",");
            const cx = parseInt(key.slice(0, ci), 10),
                cz = parseInt(key.slice(ci + 1), 10);
            if (!this._foliageChunkInRadius(cx, cz, pm)) {
                draussen(cx, cz); // noch zu fern → warten
                continue;
            }
            nah.push({ key, cx, cz, d: this._foundryAuftragD2({ x: cx * span + span / 2, z: cz * span + span / 2 }) });
        }
        nah.sort((a, b) => a.d - b.d);
        // über dem Budget EIN Chunk je WUCHS_DROSSEL_MS (Instanz-Feld, nie im Spielstand); sonst zwei je Takt — eine Kappe
        // (`_kappeOffen`): unter dem Ladeschirm wächst das Laub bis zur Frist des Lade-Frames
        if (ueber && nah.length) {
            nah.length = 1;
            this._wuchsNaechster = jetzt + AnazhRealm.WUCHS_DROSSEL_MS;
        }
        let n = 0;
        for (const c of nah) {
            if (!this._kappeOffen(n, 2)) return;
            pending.delete(c.key);
            if (this.state.voxelChunks && this.state.voxelChunks.has(c.key)) {
                this._populateVoxelChunkVegetation(c.cx, c.cz);
                n++;
            }
        }
        // geschlafen wird, wenn kein Chunk im Radius mehr wartet (über dem Budget kann hinter dem einen noch einer warten)
        if (!nah.length || (n === 0 && !ueber)) schlafe();
    }

    // Worker-Update bei voxelEdit: nur der Delta-Edit (Atlas unverändert). Die Karte trägt ihn nach — die
    // Generation seiner Chunks steigt (`_voxelStand`), ihre Antworten im Flug fallen beim Eintreffen; aus den Caches
    // fallen nur die Chunks, deren Stand er ändert (sein Karten-Fußabdruck samt 3×3), je LOD. Der Rest der Welt streamt
    // weiter (bis K23 leerte jeder Edit beide Caches der ganzen Welt und verwarf jede Antwort im Flug).
    _voxelWorkerNotifyEdit(ed, anhang = true) {
        if (!this.state.voxelWorker) return;
        const k = this._voxelEditKarte();
        const span = k.span;
        const r = globalThis.__gelaendeCore.editReich(ed); // die Reichweite seiner Form, wie die Karte sie legt
        const cx0 = Math.floor((ed.x - r) / span) - 2;
        const cx1 = Math.floor((ed.x + r) / span) + 2;
        const cz0 = Math.floor((ed.z - r) / span) - 2;
        const cz1 = Math.floor((ed.z + r) / span) + 2;
        for (const cache of [this.state.voxelDensityCache, this.state.voxelMeshCache]) {
            if (!cache || !cache.size) continue;
            for (let cx = cx0; cx <= cx1; cx++)
                for (let cz = cz0; cz <= cz1; cz++)
                    for (let lod = 0; lod <= 3; lod++) {
                        if (cache === this.state.voxelMeshCache) this._bodenFrei(cache.get(`${cx},${cz},${lod}`));
                        cache.delete(`${cx},${cz},${lod}`);
                    }
        }
        if (!anhang) return; // die ganze Liste reist danach (`_standRueckspielen`)
        try {
            this._voxelZustandPost({
                type: "state-update",
                delta: {
                    voxelEditAppend: { x: ed.x, y: ed.y, z: ed.z, r: ed.r, mode: ed.mode, w: ed.w, k: ed.k, dx: ed.dx, dz: ed.dz }, // prettier-ignore
                },
            });
        } catch (e) {
            this.log(`Voxel-Worker-Edit-Sync-Fehler: ${e.message}`, "ERROR");
        }
    }

    // Nach Worldgen: voller Atlas + waterLevel an den Worker; bumpt stateGen →
    // in-flight Requests vom Pre-Worldgen-Stand werden verworfen.
    _voxelWorkerSyncWorldgenState() {
        // V12.0-perf.b — Basis-Density-Cache bei Worldgen leeren (neue Welt =
        // neue Erosion/Tarn/Noise/Hydro → alte Basis ungültig). Worker-
        // unabhängig, daher VOR dem Worker-Early-Return.
        if (this.state.voxelBaseDensityCache) this.state.voxelBaseDensityCache.clear();
        // Hier wird der Voxel-Worker gebootstrappt (VOR der Hydrosphäre: er rechnet sie, Karte hydro-faden) — sonst spawnt
        // ihn nichts. Der Strom fragt den Faden erst, wenn die Heimat im Main steht (`_worldgenComputeAndBuildHydrosphere`),
        // dann schon vor dem Ack (B-K2).
        const neu = !this.state.voxelWorker;
        const worker = this._getVoxelWorker();
        if (!worker) {
            // der Blob-Weg bringt den Faden später: sein init trägt dann diese Welt (`_getVoxelWorker`)
            this._voxelWeltWartet = true;
            return;
        }
        if (this.state.voxelDensityCache) this.state.voxelDensityCache.clear();
        if (this.state.voxelMeshCache) {
            this._bodenFrei(...this.state.voxelMeshCache.values());
            this.state.voxelMeshCache.clear();
        }
        // stateGen bumpt in _voxelWorkerSyncState (send-time). worldgenSynced bleibt ab jetzt true — der
        // Streaming-Pump traut dem Worker; Edits filtern je Chunk (`_voxelStand`). Ein eben geborener Faden trägt diese Welt
        // schon in seinem init — ein state-set dahinter wäre derselbe volle Klon ein zweites Mal (Lehre 24, B-K2).
        if (!neu) this._voxelWorkerSyncState({ op: "state-set" });
    }

    // ### Welten-Generierung ### V7.56
    generateTerrainWithParameters(steepness, baseHeight) {
        this._worldgenCleanupOldObjects();

        // Spieler-Position: first-spawn setzt auf (0,50,0), spätere Regen
        // erhalten die aktuelle Position. wasFirstSpawn wird VOR dem Setzen
        // von terrainEverGenerated gelesen (sowohl im Helfer als auch hier).
        const wasFirstSpawn = !this.state.terrainEverGenerated;
        this._worldgenInitPlayerPosition(wasFirstSpawn);
        this.state.terrainEverGenerated = true;
        if (wasFirstSpawn) this.grokMarkFirstSpawn();

        // V9.38 Phase 5c.2.c.3.b.ii — heightData/minHeight/maxHeight bleiben
        // null/0 in einer Voxel-Welt (voxelTerrain konstant true seit V9.35).
        // Alle Konsumenten sind voxel-aware (`getTerrainHeightAt` → `_voxelSurfaceY`).
        const heightData = null;
        const minHeight = 0;
        const maxHeight = 0;

        // ### Initiale Chunks-Setup ###
        // `voxelChunks` + `voxelChunkGrass` sind die EINE Terrain-Wahrheit (kein Heightfield-State mehr).
        if (!this.state.scaleFactor || this.state.scaleFactor <= 0) {
            this.state.scaleFactor = 1.0;
            this.log("scaleFactor ungültig oder nicht gesetzt, Fallback auf 1.0", "WARNING");
        }

        // V9.38/V9.43-c — `state.vegetation` bleibt als Sammler-Liste
        // (Worldgen-Vegetations-Pass + per-Chunk-Wasserfälle sind tot).
        this.state.vegetation = [];

        // ### Terrain-State ###
        // In der Voxel-Welt sind heightData/minHeight/maxHeight null bzw. 0 (Konsumenten ignorieren sie);
        // terrainSteepness trägt nur noch die Licht-Flachheit des Bodens (`terrainFlatten`) — das Gelände-Gesetz liest es seit
        // K16 nicht (die Landform liegt im Erbgut); terrainBaseHeight ist die Voxel-Anker-Höhe (Killplane-Basis,
        // getTerrainHeightAt-Fallback).
        this.state.groundHeightField = heightData;
        this.state.minHeight = minHeight;
        this.state.maxHeight = maxHeight;
        this.state.terrainSteepness = steepness;
        this.state.terrainBaseHeight = baseHeight;

        this._worldgenBuildVoxelChunkCache();
        // die Heimat entsteht im Faden (Karte hydro-faden): was das Wasser liest, folgt ihr — das Versprechen trägt es
        return this._worldgenComputeAndBuildHydrosphere().then((hydro) => {
            if (!hydro) return false; // eine neuere Welt kam ihr zuvor
            // Kreaturen sind deferierte Boot-Arbeit: `spawnCreatures(10)` (~3 s Skin-Isoflächen) gehört nicht
            // auf den kritischen Pfad — `_bootDeferCreatures` spawnt progressiv NACH der Kontrolle
            // (`_tickBootPhase3`), headless sofort (gate-treu).
            this._bootDeferCreatures(10);
            // DIE ERSTE ANKUNFT (Pflicht F): beim ersten Spawn einer Welt steht der Spieler an der Mitte des Genesis-Orts, dessen
            // Plan mit der Heimat aus dem Faden kam (`_genesisAnkunft`; ohne Plan oder Grund bricht sie laut)
            if (wasFirstSpawn) this._genesisAnkunft();
            return true;
        });
    }

    // Alle alten Welt-Objekte abräumen: groundMesh, creatures (+ creatureEmotions),
    // vegetation, Hydrosphären-Meshes (Fluss/See/Wasserfall).
    _worldgenCleanupOldObjects() {
        if (this.state.groundMesh) {
            this.state.scene.remove(this.state.groundMesh);
            // P3 — kein Ammo-Body mehr am Boden-Mesh.
            this.state.rigidBodies = this.state.rigidBodies.filter((rb) => rb !== this.state.groundMesh);
            this.state.groundMesh = null;
            this.state.groundHeightField = null;
            this.log("Alter Boden entfernt");
        }
        // Log nur bei count > 0 — `if (array)` ist auch für [] wahr (Phantom-Abriss im Boot-Log).
        if (this.state.creatures && this.state.creatures.length) {
            this.state.creatures.forEach((creature) => {
                this.state.scene.remove(creature);
                // P3 — Kreaturen tragen keinen Ammo-Body mehr; nur die rigidBodies-Ref lösen.
                this.state.rigidBodies = this.state.rigidBodies.filter((rb) => rb !== creature);
            });
            this.log(`Alte Kreaturen entfernt (${this.state.creatures.length})`);
        }
        for (const l of this.state.leichname.slice()) this.removeCreature(l); // die Gefallenen gehen mit der alten Welt
        this.state.creatures = [];
        // die Etiketten gehen mit den Leibern — nie die der Wesen, die noch im Stash auf ihre Wiederkehr warten (`_wesenAusstehend`:
        // das Laden setzte beide vor dem Boden, `_bootDeferCreatures` reicht die Etiketten an die Wiederkehr). Bis grund-ohne-fehlalarm
        // fielen sie hier, und jedes Wesen eines geladenen Stands kam „happy“ wieder (GTX 24.11. nach dem Neuladen: 4 Wesen im Stash,
        // 0 Etiketten — der Stand dieses Fensters trug sie so)
        if (!this._wesenAusstehend()) this.state.creatureEmotions = [];
        if (this.state.vegetation && this.state.vegetation.length) {
            this.state.vegetation.forEach((veg) => {
                this.state.scene.remove(veg);
            });
            this.log(`Alte Vegetation entfernt (${this.state.vegetation.length})`);
        }
        this.state.vegetation = [];
        // V9.43-c — Hydrosphären-Meshes (Fluss-Ribbons, See-Planes, Wasserfall-
        // Planes) abräumen. Der V9.43-a-per-Chunk-Wasserfall-Spawner ist abgelöst.
        this._disposeHydrosphereMeshes();
    }

    // Erster Spawn auf (0, 50, 0); spätere Regen-Aufrufe (Nexus terrainFlatten, „Spawne neue Welt")
    // behalten die Position, sonst teleportiert jede Selbstoptimierung den Spieler. Liegt er danach
    // unter dem Boden, fangen Kill-Plane + findSurfaceAbove ab.
    _worldgenInitPlayerPosition(isFirstSpawn) {
        if (!this.state.playerMesh) {
            this.log("Warnung: playerMesh nicht initialisiert – sollte in init() initialisiert sein", "ERROR");
            return;
        }
        this.state.playerMesh.visible = true;
        if (isFirstSpawn) {
            this.state.playerMesh.position.set(0, 50, 0);
            // Feld-nativ: die Velocity nullen, der vertikale Feld-Zustand zurück (kein Ammo-Body).
            if (this.state.playerVel) this.state.playerVel.setValue(0, 0, 0);
            this.state._fieldVy = 0;
            this.log("Welt erstmals gespawnt: Spieler bei (0, 50, 0)");
        } else {
            this.log("Welt regeneriert – Spieler-Position bleibt erhalten", "DEBUG");
        }
    }

    // V9.88 (Welle Perf-3.b — Distance-LOD): `lod` (0 oder 1) wählt die
    // Chunk-Auflösung — LOD 0 = volle Detail (24·24·124 Cells), LOD 1 =
    // 8× weniger Cells (12·12·62 für ferne Chunks). Doc §4 + Helper
    // `_voxelChunkLodFor` für die per-Frame-Entscheidung im Streaming-Tick.
    // V9.90 (Phase 2 — Worker-Density-Cutover): optionaler `preDensityOverride`
    // erlaubt dem Streaming-Pfad, ein vom Worker vorberechnetes Density-Grid
    // einzureichen — der teuerste Sampling-Loop (~91k Vertices für LOD 0)
    // läuft dann im Worker, nicht im Main-Thread. Wenn null, sampelt
    // `_buildVoxelChunkData` synchron wie zuvor (Fallback ohne Worker).
    _buildVoxelChunkData(cx, cz, lod = 0, preDensityOverride = null) {
        if (!this.state.scene) return null;
        // DER CHUNK-STOFF IM HAUPT-FADEN (Lehre 14): jeder Bau hier zählt an seiner Sync-Stelle oder bricht laut (`_fadenUmgangen`)
        this._fadenUmgangen(
            this._voxelFadenTraegt() ? "Chunk-Stoff neben dem Faden" : "Chunk-Stoff, kein Faden trägt den Stand"
        );
        const { dim, step, span, dimY, floorDrop } = this._voxelChunkConfig(lod);
        const base = this.state.terrainBaseHeight || 0;
        const ox = cx * span;
        const oz = cz * span;
        const oy = base - floorDrop + globalThis.__gelaendeCore.kachelBandY(this._gelaende(), cx, cz);
        // Density-Grid EINMAL samplen und an Boden-Mesher + Cell-Build reichen (~71k Dichte-Calls/Chunk).
        // Grid = (dim+4)·(dimY+1)·(dim+4) Vertex-Dichten, Pad bei `ox-step, oz-step`. Kommt es vorberechnet
        // vom Worker, entfällt der Sample-Loop; die Indizierung (ox-step, dim+3, Pad) muss EXAKT zum Worker
        // passen, sonst Drift.
        let terrainDensity;
        if (preDensityOverride && preDensityOverride.length === (dim + 4) * (dimY + 1) * (dim + 4)) {
            // Worker/GPU-Grid direkt nutzen, aber NICHT als Basis cachen: GPU-WGSL rechnet transzendente
            // Funktionen implementation-defined, also nicht bit-identisch zur CPU. Der Base-Cache füllt sich
            // nur aus dem Sync-Pfad (else-Zweig).
            terrainDensity = preDensityOverride;
        } else {
            // V12.0-perf.b — base-gecachter Sync-Pfad. Statt ~126 ms
            // `_terrainDensityAt`-Grid-Sample wird die worldgen-frozen Basis
            // gecacht; nur die billige Form der Edits wird neu aufgelegt.
            terrainDensity = this._voxelEditedDensityGrid(
                `${cx},${cz},${lod}`,
                ox - step,
                oy,
                oz - step,
                dim + 3,
                dimY,
                dim + 3,
                step
            );
        }
        // Pad-Aufruf: Origin um einen `step` versetzt, dimX/Z = `dim + 3` (dim + 1 Skirt + 2·1 Pad),
        // `cropMargin = 1`, smoothIters=1. Mehr Glätt-Iterationen bräuchten 2 Zellen Pad im GETEILTEN
        // Density-Grid (die Wasser-Cells indizieren es bei dim+4) — nie nur hier ändern, sonst Seam-Riss.
        // Die Höhlen-Schicht (Welle 7): der Sicht-Graph der Höhlen-Luft aus demselben Gitter (der Worker baut ihn gleich).
        const hoehle = this._voxelHoehlenGraph(terrainDensity, ox - step, oy, oz - step, dim + 3, dimY, dim + 3, step);
        const geom = this._voxelChunkGeometry(
            ox - step,
            oy,
            oz - step,
            dim + 3,
            dimY,
            dim + 3,
            step,
            undefined,
            1,
            terrainDensity,
            1,
            hoehle
        );
        if (!geom) return { mesh: null, kind: "empty" };
        this._attachVoxelFieldColors(geom);
        this._muldeStoff(geom, lod); // die Mulde des Gesetzes (wetter.K2), derselbe Kern wie im Faden
        // DER GEOMORPH DER STUFE (K51-2): das Ziel jedes Vertex auf dem Netz der nächst gröberen Stufe samt Normale und Stoff-
        // Farbe (derselbe Bau wie im Worker, `_stufeZielNetz`), die Stufe im Morph-Code — die gröbste Stufe trägt ihre eigenen
        {
            const A = geom.attributes;
            let nZ = A.normal.array,
                fZ = A.color.array;
            if (lod < 3) {
                const st = this._stufeZielNetz(A.position.array, A.normal.array, A.color.array, cx, cz, lod + 1);
                A.aMorphTarget.array.set(st.ziel);
                geom.userData.stufeZiel = st.ziel;
                nZ = st.felder[0];
                fZ = st.felder[1];
            }
            A.aMorphWeight.array.fill(this._morphCode(lod, 0));
            geom.setAttribute("aNormalZiel", new THREE.Float32BufferAttribute(new Float32Array(nZ), 3));
            geom.setAttribute("aFarbeZiel", new THREE.Float32BufferAttribute(new Float32Array(fZ), 3));
        }
        // Material-Singleton für alle Chunks (Vertex-Farben leben pro Geometrie; PBR, roughness/metalness
        // aus den Tags). NIEMALS disposen — sonst sterben alle anderen Chunks mit (s. `_disposeVoxelChunk`).
        // Der CPU-Körper des Chunks (gezeichnet als Bereich im Boden-Satz, `_chunkSatzEin`).
        const mat = this._getVoxelChunkMaterial();
        const mesh = new THREE.Mesh(geom, mat);
        mesh.userData = { voxelChunkX: cx, voxelChunkZ: cz };
        // Kein Chunk-BVH (Kollision liest feld-nativ das Dichtefeld). waterCells = EINZIGE Wasser-Wahrheit
        // je Chunk (im entry); das Trocken-Gate spart den ~200-ms-Cell-Bau, null überspringt der Iso-Bau.
        // Cells IMMER in LOD 0 (naht-frei): LOD 0 teilt `terrainDensity`, LOD ≥ 1 sampelt ein LOD-0-Grid.
        let waterCells = null;
        if (this._voxelChunkHasAnyWater(cx, cz)) {
            if (lod === 0) {
                waterCells = this._buildVoxelChunkWaterCells(ox, oy, oz, step, terrainDensity, 0);
            } else {
                // V12.0-perf.b — auch das LOD-0-Zweitgrid (Wasser-Cells für
                // einen LOD-1-Chunk) läuft base-gecacht. Eigener LOD-0-Cache-
                // Key, damit es nicht mit dem LOD-1-Terrain-Grid kollidiert.
                const lod0Cfg = this._voxelChunkConfig(0);
                const lod0Density = this._voxelEditedDensityGrid(
                    `${cx},${cz},0`,
                    ox - lod0Cfg.step,
                    oy,
                    oz - lod0Cfg.step,
                    lod0Cfg.dim + 3,
                    lod0Cfg.dimY,
                    lod0Cfg.dim + 3,
                    lod0Cfg.step
                );
                waterCells = this._buildVoxelChunkWaterCells(ox, oy, oz, lod0Cfg.step, lod0Density, 0);
            }
        }
        const karte = this._bodenKarteNaht(geom, cx, cz, lod, geom.attributes.position.array, "lage");
        return { mesh, kind: "filled", waterCells, lod, surfMap: karte && karte.hoehe, gruenMap: karte && karte.gruen };
    }

    // DIE geteilte Build-Kaskade für Streaming UND Edit-Rebuild: 1 Worker-Mesh-Cache (Main nur
    // BufferGeometry + Architektur-Stempel + BVH) · 2 Worker-Density-Cache · 3 Sync-CPU (base-gecacht).
    // Rückgabe: "pending" · null (Fail/degeneriert) · {mesh, kind, waterCells, lod, hasBVH?}.
    // `forceSync` (die Sync-Stelle beim Namen, `SYNC_STELLEN`; true = die Test-Naht) springt direkt zu Stufe 3 (kein
    // Worker-Roundtrip).
    _acquireVoxelChunkBuild(cx, cz, lod, opts = {}) {
        // Harte Kachel-Garantie am EINEN Build-Eingang: vor jedem Chunk-Bau steht die Hydrosphäre seines Footprints (+64 m Pad
        // für Reads über die Grenze), im Faden entstanden (Karte hydro-faden) — fehlt sie, ist sie bestellt und der Bau wartet.
        // Der Faden trägt sie vor jedem Auftrag dahinter (Nachrichten-Ordnung) → Main und Worker bauen aus derselben Kachel.
        if (!this._hydroSteht(cx, cz)) return "pending";
        if (opts.forceSync) {
            // V18.263 — der Player-Chunk-Sync-Build ist der Freeze-Verdächtige
            // (~239 ms, blockiert den Main-Thread). Der Perf-Sense misst ihn IMMER
            // (µs-Tap), damit der Nexus die Streaming-Last kennt, nicht rät.
            const _t0 = performance.now();
            const stelle = opts.forceSync === true ? "naht" : opts.forceSync;
            const _r = this._syncBauen(stelle, () => this._buildVoxelChunkData(cx, cz, lod));
            this._perfMark("syncBuild", performance.now() - _t0);
            return _r;
        }
        // Stufe 1: Worker-Mesh — sobald der Faden den Stand trägt, nicht erst nach seinem Ack (B-K2).
        const faden = this._voxelFadenTraegt();
        let workerMesh;
        if (faden) {
            workerMesh = this._fetchOrRequestChunkMesh(cx, cz, lod);
            if (workerMesh === null) return "pending";
        }
        // V9.92 Phase 4 — Lazy-BVH-Decision: BVH sofort nur im 2-Ring.
        let buildBVH = true;
        const lpc = this.state.lastPlayerVoxelChunk;
        if (lpc) buildBVH = this._voxelChunkLazyBVHFor(cx, cz, lpc.cx, lpc.cz);
        if (workerMesh) {
            return this._buildVoxelChunkDataFromWorkerMesh(cx, cz, lod, workerMesh, { buildBVH });
        }
        // Keine GPU-Density-Stufe: Worker (Stufe 2) + Sync-CPU (Stufe 3) sind die Wahrheit — ein dritter
        // Makro-Spiegel driftet. Käme WebGPU-Density, dann auf dem Renderer-Device (zero-copy).
        let preDensity = null;
        // Stufe 2: Worker-Density (Fallback wenn Worker-Mesh ineligible/down).
        if (!preDensity && faden) {
            const workerDensity = this._fetchOrRequestChunkDensity(cx, cz, lod);
            if (workerDensity === null) return "pending";
            preDensity = workerDensity;
        }
        // Stufe 3: der Chunk-Stoff im Haupt-Faden (base-gecacht V12.0-perf.b) — im Strom nur, wo KEIN Faden den Stand trägt
        // (kein Worker, ein ausgehängter Faden einer Test-Naht, vor der Weltgen), und dann laut (Lehre 14, `_fadenUmgangen` im
        // Bau): bis B-K2 baute der Strom hier still jeden Chunk bis zum Ack des Fadens (gate:worker-dichte Teil S).
        return this._buildVoxelChunkData(cx, cz, lod, preDensity);
    }

    // DER geteilte Finalize-Schritt beider Pfade: Mesh in die Scene, Entry setzen, Gras + Iso-Wasser +
    // Vegetation. `fresh` muss ein erfolgreicher Build sein. Gibt das Entry zurück oder null
    // (degenerierte Iso-Fläche → {empty:true}).
    _finalizeVoxelChunkBuild(cx, cz, lod, fresh, syncWater = false, altLod = null, stufe = false) {
        const key = `${cx},${cz}`;
        if (fresh.kind === "empty") {
            this.state.voxelChunks.set(key, { empty: true });
            this._weltRegt(true); // die Chunk-Menge regt sich: die Stand-Wache weckt die Fege-Takte (Boden-Stempel)
            return null;
        }
        // DER EINBAU DES FRAMES (K69-2): die nächste Ring-Distanz, in der dieser Frame einen Chunk einbaut — der Neubau-Takt
        // (`_tickDirtyVoxelChunks`) baut danach nur Näheres ein (Lehre 25: NAH zuerst); der Frame-Planer setzt sie zurück.
        {
            const lpc = this.state.lastPlayerVoxelChunk;
            const d = lpc ? Math.max(Math.abs(cx - lpc.cx), Math.abs(cz - lpc.cz)) : 0;
            const b = this.state._bodenEinbau;
            if (b == null || d < b) this.state._bodenEinbau = d;
        }
        // DER SATZ (Welle B): der Boden ist ein BEREICH im Boden-Satz (ein Befehl je Pass für den ganzen Ring);
        // der Chunk-Mesh bleibt der CPU-Körper (Boden-Karte, Geomorph, Stitch-Quelle) und betritt die Szene nie.
        // Worker- und Sync-Bau speisen denselben Eintritt.
        if (fresh.mesh && !fresh.mesh.name) fresh.mesh.name = "voxelChunk:" + key + ":lod" + lod;
        // Fail-closed: jeder Boden-Chunk trägt seinen Höhlen-Graph (Welle 7, `_voxelHoehlenGraph`) — ohne ihn wüsste der
        // Satz nicht, welche Fläche aus dem Himmel zu sehen ist.
        if (!fresh.mesh.geometry.hoehle) throw new Error(`_finalizeVoxelChunkBuild(${key}): Boden ohne Höhlen-Graph`);
        this._chunkSatzEin("boden", key, fresh.mesh.geometry, key);
        // V9.92 — `fresh.hasBVH` true wenn BVH gebaut (Lazy-Decision im Worker-
        // Mesh-Pfad). Sync-Build baut immer BVH → default true.
        const entry = {
            mesh: fresh.mesh,
            waterCells: fresh.waterCells || null,
            zellenId: fresh.zellenId || null, // die Zellen des Fadens (das Wasser-Sheet nimmt sie per Verweis)
            zellenFest: fresh.zellenFest || null, // … samt der Zellen, die der Architektur-Stempel fest machte
            // Die Boden-Karte (der GERENDERTE Boden, `_bodenKarteAusMesh`, beide Pfade): Stand, Gras und Streu
            // lesen sie über den EINEN Leser `_bodenSichtAt` (am Chunk-Rand die Karte des Nachbarn).
            surfMap: fresh.surfMap || null,
            gruenMap: fresh.gruenMap || null,
            surfMapZiel: fresh.surfMapZiel || null, // die Karte der Ziele (`_bodenStufeMisch`), aus dem Faden
            lod,
            hasBVH: typeof fresh.hasBVH === "boolean" ? fresh.hasBVH : true,
        };
        this.state.voxelChunks.set(key, entry);
        // die eigene Naht aus dem Faden, im Takt des Einbaus (`bodenSelbst`: gegen den Ring, wie der Faden ihn beim Bau kannte)
        if (fresh.teil) this._bodenTeilLegen(fresh.teil);
        this._streuFussNeu(cx, cz); // die Streu über ihm steht auf seiner Karte (Gelände H5)
        this._wagenSichtKarte(cx, cz); // … und der stehende Wagen (`_wagenSicht`)
        // DIE NEUEN ZELLEN TRAGEN DAS GESETZ (F3): Kappe und Quellen des Automaten leiten sich aus ihnen neu ab, und mit der
        // neuen Kappe legt `_ensureWaterCALevel` das Level auf das Gesetz. Bis F3 hielt der Automat die Kappe der alten Zellen,
        // wenn der Neubau nach dem Edit kam (der Fußabdruck baut im Worker, bau-faden): der Graben zeichnete trocken.
        if (this.state.waterCapJ) this.state.waterCapJ.delete(key);
        if (this.state.waterSourceCols) this.state.waterSourceCols.delete(key);
        // die Chunk-Menge regt sich: die Stand-Wache weckt die Fege-Takte (Boden-Stempel); ein reiner Stufen-Wechsel (`stufe`,
        // K51-5) regt nur die Boden-Karte — die Menge steht, Wald, Streu und Sichthöhen lesen sie nicht
        this._weltRegt(true, stufe);
        // Gras nur im Nah-Ring (Distanz-Gate unten); Iso-Wasser ist der EINZIGE Wasser-Render-Pfad,
        // Streu-Strukturen idempotent je Chunk einmal. span ist über alle LODs gleich (43.2 m) → derselbe
        // Gras-Build trägt LOD 0 und LOD 1.
        {
            const _pcx = this.state.lastPlayerVoxelChunk ? this.state.lastPlayerVoxelChunk.cx : cx;
            const _pcz = this.state.lastPlayerVoxelChunk ? this.state.lastPlayerVoxelChunk.cz : cz;
            const _gr = Math.max(Math.abs(cx - _pcx), Math.abs(cz - _pcz));
            // Gras-Ring bis Chunk-Distanz 4 (~389 m, Fog-Kante); die Ferne baut DÜNNER (lod ≥ 1 →
            // Dichte-Faktor, s. _buildVoxelChunkGrass). grass-dirty baut sofort, fehlend/LOD-Wechsel queued.
            if (_gr <= 4) {
                const _gKey = `${cx},${cz}`;
                const _gd = this.state.grassDirtyChunks;
                const _hasGrass = this.state.voxelChunkGrass && this.state.voxelChunkGrass.has(_gKey);
                const _gLod = this.state.voxelChunkGrassLod ? this.state.voxelChunkGrassLod.get(_gKey) : undefined;
                if (_gd && _gd.has(_gKey)) {
                    // Welle G-fix — die Oberfläche änderte sich (Carve/Fill): das
                    // (in _disposeVoxelChunk mit keepGrass=false entfernte) Gras
                    // SYNCHRON neu bauen → kein Flackern, nur DIESER Bereich.
                    _gd.delete(_gKey);
                    this._buildVoxelChunkGrass(cx, cz);
                } else if (!_hasGrass) {
                    // Welle A — Streaming/Erst-Build (kein Gras vorhanden): deferred
                    // (≤1/Frame, kein Flackern da kein altes Gras da war).
                    this._enqueueGrass(cx, cz);
                } else if (_gLod !== undefined && _gLod !== lod) {
                    // V18.97 — der Chunk wechselte die LOD-Stufe (fern↔nah):
                    // die Gras-DICHTE passt nicht mehr (fern baut dünner) →
                    // altes Gras weg + deferred neu in der neuen Dichte.
                    this._disposeVoxelChunkGrass(_gKey);
                    this._enqueueGrass(cx, cz);
                }
                // sonst: Gras existiert + Oberfläche unverändert (Nexus-Spawn/
                // Skirt) → es wurde gar nicht disposed → BEHALTEN.
            }
        }
        // Wasser-Iso sonst deferred (~78 ms Surface-Nets, ≤budget/Frame → kein Streaming-Spike). Beim
        // Edit-Rebuild (`syncWater`) SYNCHRON — sonst fehlt der Iso 1–2 Frames am Edit-Punkt (Flackern).
        if (syncWater) this._buildVoxelChunkWaterIsoSurface(cx, cz);
        // Erst-Paint off-thread: ein einstreamender Chunk ist CA-frei → der Worker baut das Sheet byte-identisch.
        // Nicht eligible (kein Worker · aktiv fließende Nachbarn · kein Wasser) → deferred Queue (Sync-Fallback im
        // Tick). DER WASSER-AUTOMAT WACHT NUR, WO DIE WELT ABWEICHT (Welle L, W-W1): Graben, Füllen, ein Damm wecken
        // ihn (`_wakeWaterCA` aus Edit/Stau); ungestörtes Wasser IST das Gesetz. Bis V18.531 weckte jeder einstreamende
        // Wasser-Chunk im Nah-Ring den Automaten — er rechnete den ruhenden Fluss in ganzen 1,8-m-Zellen nach, der
        // Quellen-Pin füllte sie bis 0,9 m über den Spiegel, das Wasser lief in jedes Ufer darunter: am Fluss der
        // Mess-Wiese trugen 81 von 233 trockenen Ufer-Proben Körper-Wasser bis 4,6 m über dem Gras (Tauch-Nebel),
        // und jeder geweckte Chunk zog seine Nachbarn aus dem Worker-Sheet in den Sync-Bau.
        else if (!this._tryWorkerWaterSheet(cx, cz)) this._enqueueWaterIso(cx, cz);
        // Der neue Chunk ist Flood-Wahrheit für seine Nachbarn, deren Iso evtl. gegen ihn als ABWESEND
        // gebaut wurde. Der Iso-Mesher liest alle 8 Nachbarn (inkl. DIAGONALEN) → alle 8 re-enqueuen, nicht
        // nur die Achsen (sonst klebt Wasser an Gebäude-Ecken). Nur wassertragende; idempotent über das Set.
        for (const [nx, nz] of [
            [cx - 1, cz],
            [cx + 1, cz],
            [cx, cz - 1],
            [cx, cz + 1],
            [cx - 1, cz - 1],
            [cx + 1, cz - 1],
            [cx - 1, cz + 1],
            [cx + 1, cz + 1],
        ]) {
            const nb = this.state.voxelChunks.get(`${nx},${nz}`);
            if (nb && nb.waterCells) this._enqueueWaterIso(nx, nz);
        }
        // V18.275 — nur füllen, wenn der Chunk im Laub-Rand liegt (`_laubRand`); sonst wartet er in `pendingFoliageChunks`, bis
        // der Rand mit dem gebauten Ring zu ihm wächst (`_tickFoliageGrowth`).
        if (!this._bepflanzungWartet() && this._foliageChunkInRadius(cx, cz)) {
            this._populateVoxelChunkVegetation(cx, cz);
        } else {
            if (!this.state.pendingFoliageChunks) this.state.pendingFoliageChunks = new Set();
            this.state.pendingFoliageChunks.add(`${cx},${cz}`);
        }
        // DER GEOMORPH DER STUFEN-GRENZE ENTSTEHT IM FADEN (w4-b-boden2, Lehre 14): der Eintritt reist an den Faden, der das Netz
        // hält; er schmiegt diesen Chunk an GROBE Nachbarn, wenn sich der Ring seit dem Bau änderte (die eigene Naht kam mit dem
        // Netz, `fresh.teil`), und morpht jeden Nachbarn des 3×3-Rings, der ihn LIEST (die Folge des
        // Wechsels, K51-4: dessen neue Stufe gröber als seine — die Naht folgt dem neuen Netz — oder dessen alte, `altLod`: die
        // alte Naht fällt) — gelaende-core `bodenMorph`, dieselbe Rechnung; der Takt legt die fertigen Puffer an
        // (`_tickMorphFolge`). Bis hierher morphte der Haupt-Faden den Chunk beim Einbau und seine Nachbarn in der Folge-Schlange
        // (headless kalt bis zum Bild 414 ms Morph, davon 338 in der Folge; Radeon Boden vor dem Bild ≈ 1,0 s).
        this._bodenEin(cx, cz, entry, altLod);
        return entry;
    }

    // DER EINTRITT INS NETZ DES FADENS (w4-b-boden2): der Faden hält jedes Netz, das er baute (`bid`), und spiegelt den Ring in der
    // Reihe seiner Wechsel — dieser Eintritt (`boden-ein`) und jeder Austritt (`boden-aus`, `_disposeVoxelChunk`). Ein Netz des
    // Haupt-Fadens (Sync-Bau, laut: `_fadenUmgangen`) reist ganz mit (Kopien der Lage, Ziele, Stoffe und Karten). Der Regler des
    // Geomorphs reist mit: die Karte des Chunks liest die gezeichnete Lage. Ohne Faden (der Blob-Weg kommt später) wartet der
    // Eintritt auf ihn (`_getVoxelWorker` schickt ihn hinter dem init).
    _bodenEin(cx, cz, entry, altLod) {
        const g = entry.mesh.geometry;
        const u = g.userData;
        const U = this.state.atmoUniforms;
        const At = this.state.atmosphere;
        const msg = {
            type: "boden-ein",
            key: `${cx},${cz}`,
            cx,
            cz,
            lod: Number.isFinite(entry.lod) ? entry.lod : 0,
            alt: altLod,
            gm: U && U.geomorph ? U.geomorph.value : At && Number.isFinite(At.geomorph) ? At.geomorph : 1,
        };
        const transfer = [];
        if (!(u.bid > 0) && !u.netzImFaden) {
            u.netzImFaden = true;
            if (!u.bid) u.bid = -(this._bodenNetzNr = (this._bodenNetzNr | 0) + 1);
            const A = g.attributes;
            const naht = this._bodenNaht(g, cx, cz, msg.lod);
            const k = (a) => (a ? (transfer.push((a = a.slice()).buffer), a) : null);
            const karte = (K) => K && { hoehe: k(K.hoehe), gruen: k(K.gruen), zellen: k(K.zellen), ref: k(K.ref) };
            msg.netz = {
                P: k(A.position.array),
                idx: k(Uint32Array.from(g.index.array)),
                basis: k(u.stufeZiel || A.position.array),
                t: k(A.aMorphTarget.array),
                w: k(A.aMorphWeight.array),
                nrm: k(A.normal.array),
                col: k(A.color.array),
                him: k(A.aHimmel.array),
                sch: k(A.aSchutt.array),
                mul: k(A.aMulde.array),
                zun: k(A.aZunge.array),
                moo: k(A.aMoos.array),
                nZ: k(A.aNormalZiel.array),
                fZ: k(A.aFarbeZiel.array),
                karte: karte(naht.lage),
                ziel: karte(naht.ziel),
            };
        }
        msg.bid = u.bid;
        this._bodenImFlug = (this._bodenImFlug | 0) + 1;
        const w = this._bodenFaden;
        if (w) w.postMessage(msg, transfer);
        else (this._bodenWarte || (this._bodenWarte = [])).push([msg, transfer]);
    }

    // DIE ANTWORT DES FADENS (`boden-morph`): je gemorphtem Netz ein Teil, in der Reihe des Fadens — der Takt legt sie an
    // (`_tickMorphFolge`). Hält der Faden das Netz nicht mehr (`fehlt`: über `BODEN_OHNE_RING` gefallen, ehe der Main es
    // einsetzte), baut der Chunk neu — laut, nie still.
    _bodenAntwort(msg) {
        this._bodenImFlug = Math.max(0, (this._bodenImFlug | 0) - 1);
        if (msg.fehlt) {
            const e = this.state.voxelChunks && this.state.voxelChunks.get(msg.key);
            if (!e || !e.mesh || e.mesh.geometry.userData.bid !== msg.bid) return;
            // DER ZWILLING BEIM NAMEN (w28-strom-haengt): trägt den Boden ein anderer Faden als der, der baut, hält er KEIN
            // gebautes Netz — jeder Neubau fiele wieder (am Fluss-Ort der Strömungs-Probe 7 Neubauten je Sekunde und Chunk,
            // die Welt stand nie). Das bricht laut und baut nicht neu.
            if (this.state.voxelWorker && this._bodenFaden !== this.state.voxelWorker)
                return void this._bruchMelden(
                    `BODEN-NAHT: den Boden trägt ein Zwilling des Voxel-Fadens — er hält das Netz ${msg.key} (${msg.bid}) nicht, der Bau-Faden baute es`
                );
            (this.state.dirtyVoxelChunks || (this.state.dirtyVoxelChunks = new Set())).add(msg.key);
            this.log(`BODEN-NAHT: der Faden hält das Netz ${msg.key} (${msg.bid}) nicht mehr — es baut neu`, "WARNING");
            return;
        }
        const Q = this._bodenTeile || (this._bodenTeile = []);
        for (const t of msg.teile) Q.push(t);
    }

    // DER TAKT DER NAHT (w4-b-boden2): legt jeden Teil an, den der Faden schickte — alle, in seiner Reihe (ein späterer Teil
    // trägt den Stand nach einem früheren; das Anlegen ist billig: Ziele und Codes des Rands, die Karten, das Naht-Band).
    // Bis hierher morphte dieser Takt die Folge-Schlange im Haupt-Faden (fahrt-takt: nah zuerst, mit Frist).
    // Jeder Teil trägt den GANZEN Stand dessen, was er nennt (Ziele und Codes des ganzen Rands, ganze Karten, das ganze Band):
    // mehrere Teile desselben Netzes in einem Takt legt er als EINEN an — je Feld der jüngste —, byte-gleich mit allen nacheinander.
    _tickMorphFolge() {
        const Q = this._bodenTeile;
        if (!Q || !Q.length) return 0;
        const je = new Map();
        for (const t of Q.splice(0)) {
            const k = t.key + "|" + t.bid;
            const a = je.get(k);
            if (!a) je.set(k, t);
            else
                je.set(
                    k,
                    Object.assign(a, t, {
                        tR: t.tR || a.tR,
                        wR: t.tR ? t.wR : a.wR,
                        ziel: t.ziel !== undefined ? t.ziel : a.ziel,
                        karte: t.karte !== undefined ? t.karte : a.karte,
                        nahtNeu: t.nahtNeu || a.nahtNeu,
                        band: t.nahtNeu ? t.band : a.band,
                    })
                );
        }
        let n = 0;
        for (const t of je.values()) if (this._bodenTeilLegen(t)) n++;
        return n;
    }

    // EIN TEIL DES FADENS AN SEIN NETZ: nur an das Netz, unter dessen Bau-Nummer er entstand (ein neuer Bau, ein Austritt, eine
    // vorläufige Gestalt eines Edits — `vorlaeufig`, der Neubau kommt — lassen ihn fallen). Der Rand bekommt Ziele und Codes
    // (der Satz packt nur ihn neu, `_chunkSatzMarke` mit dem Rand), die Karten ihre fertigen Felder (die Karte der Ziele, die
    // `_bodenStufeMisch` bis hierher nachrasterte, die der gezeichneten Lage samt ihrer Lage `ref`), das Naht-Band seine Puffer.
    _bodenTeilLegen(t) {
        const e = this.state.voxelChunks && this.state.voxelChunks.get(t.key);
        if (!e || e.empty || !e.mesh || e.vorlaeufig || e.mesh.geometry.userData.bid !== t.bid) return false;
        const g = e.mesh.geometry;
        const c = t.key.indexOf(",");
        const cx = Number(t.key.slice(0, c)),
            cz = Number(t.key.slice(c + 1));
        const naht = this._bodenNaht(g, cx, cz, e.lod || 0);
        e.hasMorph = t.hasMorph;
        e.nahtGekappt = t.gekappt;
        if (t.tR) {
            const R = naht.rand;
            const T = g.attributes.aMorphTarget.array;
            const W = g.attributes.aMorphWeight.array;
            for (let q = 0; q < R.length; q++) {
                const v = R[q];
                T[v * 3] = t.tR[q * 3];
                T[v * 3 + 1] = t.tR[q * 3 + 1];
                T[v * 3 + 2] = t.tR[q * 3 + 2];
                W[v] = t.wR[q];
            }
            e.surfMapZiel = null;
            this._chunkSatzMarke("boden", t.key, ["aMorphTarget", "aMorphWeight"], R);
        }
        if (t.ziel !== undefined) {
            naht.ziel = t.ziel;
            e.surfMapZiel = t.ziel && t.ziel.hoehe;
        }
        if (t.karte !== undefined) {
            naht.lage = t.karte;
            e.surfMap = t.karte && t.karte.hoehe;
            e.gruenMap = t.karte && t.karte.gruen;
            this._streuFussNeu(cx, cz);
            this._wagenSichtKarte(cx, cz);
        }
        if (t.nahtNeu) this._bodenNahtBandLegen(e, t.key, t.band);
        return true;
    }

    // DAS NAHT-BAND AUS DEM FADEN (A1, gelaende-core `bodenNahtBand`): das alte fällt, ein neues tritt als Bereich
    // `stitch:<chunk>` in den Boden-Satz (dasselbe Material, derselbe Befehl) — seine Puffer und seine Satz-Vorlage kommen fertig;
    // der Band-Mesh bleibt CPU-Körper (Naht-Sonden lesen seine Geometrie).
    _bodenNahtBandLegen(e, key, band) {
        this._chunkSatzAus("boden", "stitch:" + key);
        if (e.lodStitchMesh) {
            this._queueGeometryDispose(e.lodStitchMesh.geometry);
            e.lodStitchMesh = null;
        }
        if (!band) return;
        const bg = new THREE.BufferGeometry();
        const at = (a, n) => new THREE.BufferAttribute(a, n);
        bg.setAttribute("position", at(band.P, 3));
        bg.setAttribute("normal", at(band.N, 3));
        bg.setAttribute("color", at(band.C, 3));
        bg.setAttribute("aMorphTarget", at(band.MT, 3));
        bg.setAttribute("aMorphWeight", at(band.MW, 1));
        bg.setAttribute("aNormalZiel", at(band.NZ, 3));
        bg.setAttribute("aFarbeZiel", at(band.FZ, 3));
        // die Naht trägt die Himmels-Sicht und den Schutt ihrer Quell-Vertices
        bg.setAttribute("aHimmel", at(band.HS, 1));
        bg.setAttribute("aSchutt", at(band.SC, 1));
        bg.setAttribute("aMulde", at(band.MU, 1));
        bg.setAttribute("aZunge", at(band.ZU, 1)); // die Zunge der Schneegrenze ihrer Quell-Vertices (schnee2)
        bg.setAttribute("aMoos", at(band.MO, 1)); // das Moos des Gesetzes ihrer Quell-Vertices (B15)
        bg.setIndex(at(band.I, 1));
        bg.userData.satzVorlage = band.satz;
        bg.userData.ausFaden = true; // sein Satz kommt fertig (`_chunkSatzEin` wacht darüber)
        const mesh = new THREE.Mesh(bg, this._getVoxelChunkMaterial());
        this._chunkSatzEin("boden", "stitch:" + key, bg, key);
        e.lodStitchMesh = mesh;
    }

    // Die gepackten Attribute des Boden-Satzes in ihrer Vertex-Form (`_satzForm`): [Name, Breite, Form, Skalar der 4. Komponente]
    // — der Faden packt jede Vorlage in genau diesen (`bodenSatz` im Stand)
    _bodenSatzFormen() {
        return AnazhRealm.BODEN_SATZ_ATTR.map(([name, is, form, w]) => [
            name,
            is,
            this._satzForm(form) || (w ? "voll4" : null),
            w || null,
        ]).filter((f) => f[2]);
    }

    // Verworfene Antworten des Fadens (ein Stand überholte sie, ein Edit leerte den Cache): er gibt ihre Netze frei
    _bodenFrei(...daten) {
        const bids = daten.filter((d) => d && d.bid > 0).map((d) => d.bid);
        if (bids.length && this._bodenFaden) this._bodenFaden.postMessage({ type: "boden-frei", bids });
    }

    // DIE NAHT DES CHUNKS (gehen-takt, Lehre 25; gelaende-core `bodenNaht`): was ein Naht-Morph berühren KANN, steht mit dem Netz
    // fest — die Rand-Vertices (bis zum Morph-Band an einer Kante) und die Rand-Dreiecke; dazu die letzte Karte je Art samt
    // ihrer Lage (`lage` · `ziel`, `_bodenKarteNaht`). Ein Netz des Fadens bringt sie mit (`_buildVoxelChunkDataFromWorkerMesh`,
    // w4-b-boden2: der Faden hält das ganze Gedächtnis des Morphs); ein Netz des Haupt-Fadens (Sync-Bau) rechnet sie hier aus
    // demselben Kern, einmal je Geometrie.
    _bodenNaht(geom, cx, cz, lod) {
        const u = geom.userData;
        if (u.naht) return u.naht;
        // die Naht eines Faden-Netzes rechnet der Faden (w4-b-boden2): hier wäre sie ein Bau neben ihm — laut beim Namen
        if (u.ausFaden) this._fadenUmgangen("Boden-Naht eines Faden-Netzes");
        const { span, step } = this._voxelChunkConfig(lod);
        const N = globalThis.__gelaendeCore.bodenNaht(
            geom.attributes.position.array,
            geom.index.array,
            cx,
            cz,
            span,
            step
        );
        u.naht = { rand: N.rand, randTri: N.randTri, lage: null, ziel: null };
        return u.naht;
    }

    // DIE BODEN-KARTE ÜBER DER NAHT (gehen-takt): die erste Karte je Geometrie rastert ganz, jede weitere nur die Zellen, über
    // denen ein Dreieck gegen die vorige seine Lage ändert (`_bodenKarteAusMesh` mit `basis`); die Karte ist danach unveränderlich
    // und hält ihre Lage. `art` "lage": die gezeichnete Lage samt Grün (Bau und Naht-Morph, je Ruf ein neuer Puffer), "ziel": die
    // Morph-Ziele, nur die Höhe (`_bodenStufeMisch`; der Attribut-Puffer, darum eine Kopie).
    // `bewegt` ({ rand, randTri }): die vorläufige Gestalt eines Edits (`_editGestaltVorlaeufig`) bewegte genau diese Ecken an
    // Ort und Stelle in `lage` (sie ist die Lage der Karte, ohne Kopie) — gerastert wird unter ihren Dreiecken, nicht am Saum.
    _bodenKarteNaht(geom, cx, cz, lod, lage, art, bewegt = null) {
        if (!geom.index) return null;
        const naht = this._bodenNaht(geom, cx, cz, lod);
        // DIE KARTE EINES FADEN-NETZES RASTERT DER FADEN (w4-b-boden): ihre erste Lage im Haupt-Faden ist ein Bau neben ihm —
        // er zählt an seiner Sync-Stelle oder bricht laut beim Namen (`_fadenUmgangen`, die Faden-Linse liest das Buch). Seit
        // w4-b-boden2 rastert der Faden auch jede weitere (der Naht-Morph, die Karte der Ziele): hier rastert nur die vorläufige
        // Gestalt eines Edits (`bewegt`) — jede andere Lage eines Faden-Netzes ist ein Bau neben ihm
        if (
            (!naht[art] || !bewegt) &&
            geom.userData.ausFaden &&
            geom.index.array.length >= 3 &&
            (art === "lage" || (lod | 0) < 3)
        )
            this._fadenUmgangen(`Boden-Karte (${art}) eines Faden-Netzes`);
        const col = art === "lage" && geom.attributes.color ? geom.attributes.color.array : null;
        // KEINE KOPIE EMPFANGENER BYTES (streaming.K5): die Lage einer vorläufigen Gestalt ist der Puffer, den sie an Ort und
        // Stelle bewegte (der Neubau aus dem Faden ersetzt das Netz, kein Teil des Fadens legt sich bis dahin an,
        // `_bodenTeilLegen`); nur die Karte der Ziele eines Sync-Baus hält ihre Lage als Kopie des Attributs
        const ref = art === "lage" || bewegt ? lage : new Float32Array(lage);
        // DIE KARTE AN ORT UND STELLE (w4-b-boden): jede weitere Karte derselben Geometrie rastert in die Felder der vorigen —
        // keine Kopie je Naht-Morph (die Karte kommt aus dem Faden: der Haupt-Faden kopierte ihre Bytes, Fahrt 12,7 MB/min,
        // gate:worker-dichte K5). Der Stand der Karte zählt jede neue Lage, je Zelle der Stand ihres letzten Wechsels: der
        // Leser einer früheren Lage (`_bodenKartenStehen`) fragt ihn statt einer alten Kopie.
        const alt = naht[art];
        const k = this._bodenKarteAusMesh(ref, geom.index.array, col, cx, cz, lod, alt, bewegt || naht, !!alt);
        if (!k || !alt) return (naht[art] = k && Object.assign(k, { ref }));
        // dieselbe Karte (dieselben Felder, dasselbe Objekt): ihr Stand steigt, die gewechselten Zellen tragen ihn
        alt.stand = (alt.stand | 0) + 1;
        alt.zelleStand = alt.zelleStand || new Uint32Array(alt.hoehe.length);
        for (const z of k.geaendert) alt.zelleStand[z] = alt.stand;
        return Object.assign(alt, { ref, geaendert: k.geaendert });
    }

    // V12.0-perf.a — Fail/Empty/Finalize-Abschluss des Rebuild-Pfads. Bei
    // null (OOM/degeneriert): Retry-Counter (max 3) + re-dirty. Sonst:
    // Finalize. Returnt true bei aufgelöst (empty ODER filled), false bei Fail.
    _completeVoxelRebuild(key, cx, cz, lod, fresh, altLod = null, stufe = false) {
        if (fresh === null) {
            // Build fail (Heap-OOM oder degenerierte Iso-Fläche): Retry-Counter, nach 3 Versuchen {empty:true}.
            // Der nächste Edit auf den Bereich setzt den Counter zurück.
            if (!this.state.voxelRebuildAttempts) this.state.voxelRebuildAttempts = new Map();
            const attempts = (this.state.voxelRebuildAttempts.get(key) || 0) + 1;
            this.state.voxelRebuildAttempts.set(key, attempts);
            if (attempts >= 3) {
                this.state.voxelChunks.set(key, { empty: true });
                this._weltRegt(true); // die Chunk-Menge regt sich: die Stand-Wache weckt die Fege-Takte (Boden-Stempel)
                this.state.voxelRebuildAttempts.delete(key);
                this.log(`Voxel-Chunk ${key}: 3× OOM, als empty markiert`, "INFO");
                return false;
            }
            if (!this.state.dirtyVoxelChunks) this.state.dirtyVoxelChunks = new Set();
            this.state.dirtyVoxelChunks.add(key);
            return false;
        }
        if (this.state.voxelRebuildAttempts) this.state.voxelRebuildAttempts.delete(key);
        // V12.0-perf.h.1 — Edit-Rebuild-Pfad (`_rebuildVoxelChunk` ←
        // Carve/Fill/Architektur): Wasser-Iso SYNCHRON bauen (kein Flacker am
        // Edit-Punkt). Nur der Streaming-Pfad (ferne neue Chunks) deferred.
        this._finalizeVoxelChunkBuild(cx, cz, lod, fresh, true, altLod, stufe);
        return true;
    }

    // Edit-Rebuild erbt die Streaming-Kaskade. forceSync baut SYNC mit dispose-before-build (same-frame,
    // kein Loch). Sonst ASYNC: der alte Chunk bleibt sichtbar bis zum atomaren Swap (build-before-
    // dispose), Pending → dirty behalten; der Skirt-Nachbar-Stale ist sub-cell, dafür kein Frame-Spike.
    _rebuildVoxelChunk(cx, cz, lod = null, opts = {}) {
        if (!this.state.scene) return false;
        if (!this.state.voxelChunks) this.state.voxelChunks = new Map();
        const key = `${cx},${cz}`;
        const oldEntry = this.state.voxelChunks.get(key);
        const useLod = lod !== null ? lod : oldEntry && Number.isFinite(oldEntry.lod) ? oldEntry.lod : 0;
        // die Stufe, die der alte Chunk zeichnete — seine feineren Nachbarn lösen ihre Naht zu ihm (`_finalizeVoxelChunkBuild`)
        const altLod =
            oldEntry && !oldEntry.empty && oldEntry.mesh ? (Number.isFinite(oldEntry.lod) ? oldEntry.lod : 0) : null;
        // DER CHUNK-STOFF ENTSTEHT IM WORKER (Lehre 14, K69-2): jeder Neubau geht über den Worker-Pfad — der alte Mesh
        // bleibt sichtbar bis zum atomaren Swap, die Kollision liest das Dichtefeld (sofort aktuell), die Flut über die
        // Naht reist als Saat mit dem Auftrag (`_flutSaat`). Synchron baut nur, wer es ausdrücklich verlangt
        // (`opts.forceSync`: der Wasser-Fußabdruck eines Baus, `_drainDirtyVoxelChunks`); der Fußabdruck eines Edits baut im
        // Faden, bis dahin trägt das Netz seine vorläufige Gestalt (`_editGestaltVorlaeufig`, bau-faden).
        // Bis K69-2 baute der Neubau den Spieler-Chunk und jeden Chunk mit einem Schnitt im 3×3 synchron, solange der
        // Frame Zeit hatte — am Erdbau eines Dorfs um den Spieler 154–409 ms in EINEM Takt (gate:stand-takt ORT).
        // DER STUFEN-WECHSEL (K51-5): der Streaming-Takt tauscht nur die Stufe eines stehenden Chunks — keine Form-Änderung
        // wartet (kein Carve/Fill am Gras, kein Edit im Dirty-Satz). Er regt nur die Boden-Karte (`_weltRegt(true, true)`),
        // und sein offener Bau gehört dem Streaming-Takt (er bleibt wach, bis der Bau kommt) — nie dem Dirty-Takt, der
        // ohne Stufe die ALTE baute (gehend an der Mess-Wiese: ein Neubau in der alten Stufe je verzögertem Wechsel).
        const formWartet =
            (this.state.grassDirtyChunks && this.state.grassDirtyChunks.has(key)) ||
            (this.state.dirtyVoxelChunks && this.state.dirtyVoxelChunks.has(key));
        const stufe = altLod !== null && lod !== null && lod !== altLod && !formWartet;
        // synchron nur über stehender Wahrheit (`_hydroSteht`): fehlt die Hydrosphäre, wartet auch der Neubau des Fußabdrucks
        const forceSync = !!opts.forceSync && this._hydroSteht(cx, cz);
        // Welle G-fix — das Gras nur disposen, wenn die Oberfläche sich änderte
        // (Carve/Fill markierte den Chunk grass-dirty). Sonst behalten (kein
        // Flackern bei Nexus-Spawn/Skirt/LOD-Rebuild).
        const keepGrass = !(this.state.grassDirtyChunks && this.state.grassDirtyChunks.has(key));
        if (forceSync) {
            // V9.40-d — dispose-before-build (kein Loch, Sync-Build same-frame).
            if (oldEntry) this._disposeVoxelChunk(key, keepGrass, stufe);
            const fresh = this._acquireVoxelChunkBuild(cx, cz, useLod, { forceSync: opts.forceSync });
            return this._completeVoxelRebuild(key, cx, cz, useLod, fresh, altLod, stufe);
        }
        // Async: erst bauen/anfordern, NICHT vorher disposen.
        const fresh = this._acquireVoxelChunkBuild(cx, cz, useLod, { forceSync: false });
        if (fresh === "pending") {
            // Worker/GPU-Request läuft — alter Chunk bleibt sichtbar, dirty
            // behalten, der nächste Tick prüft erneut (Cache-Hit → Swap) — den Stufen-Wechsel der Streaming-Takt
            if (stufe) return false;
            if (!this.state.dirtyVoxelChunks) this.state.dirtyVoxelChunks = new Set();
            this.state.dirtyVoxelChunks.add(key);
            return false;
        }
        // Build fertig/fail → atomarer Swap: alten erst JETZT disposen.
        if (oldEntry) this._disposeVoxelChunk(key, keepGrass, stufe);
        return this._completeVoxelRebuild(key, cx, cz, useLod, fresh, altLod, stufe);
    }

    // Baut einen Voxel-Chunk an (cx, cz) über die geteilte Kaskade; No-op, wenn er existiert. Leeres
    // Dichte-Feld → {empty:true} (kein Re-Mesh je Frame). Fail → Retry-Counter (max 3), der nächste
    // Streaming-Tick versucht erneut. `lod` = Distanz-LOD vom Streaming-Tick (Mismatch → dirty).
    // Pending → null: der Chunk fehlt 1–2 Frames (Pump-Latenz).
    _ensureVoxelChunkAt(cx, cz, lod = 0) {
        if (!this.state.scene) return null;
        if (!this.state.voxelChunks) this.state.voxelChunks = new Map();
        const key = `${cx},${cz}`;
        if (this.state.voxelChunks.has(key)) return this.state.voxelChunks.get(key);
        // EINE Pfad-Quelle mit dem Rebuild: `_buildVoxelChunkData` liefert Mesh UND waterCells (sonst lädt
        // Wasser erst nach einem Edit). Pending → null (nächster Frame); Fail → Retry-Counter, kein re-dirty.
        // Auch der Spieler-Chunk baut async (Kollision ist feld-nativ → kein ~130-ms-Freeze beim Chunk-
        // Crossing); nur der Edit-Rebuild (`_rebuildVoxelChunk`) baut ihn sync.
        const fresh = this._acquireVoxelChunkBuild(cx, cz, lod, { forceSync: false });
        if (fresh === "pending") return null;
        if (fresh === null) {
            if (!this.state.voxelRebuildAttempts) this.state.voxelRebuildAttempts = new Map();
            const attempts = (this.state.voxelRebuildAttempts.get(key) || 0) + 1;
            this.state.voxelRebuildAttempts.set(key, attempts);
            if (attempts >= 3) {
                this.state.voxelChunks.set(key, { empty: true });
                this._weltRegt(true); // die Chunk-Menge regt sich: die Stand-Wache weckt die Fege-Takte (Boden-Stempel)
                this.state.voxelRebuildAttempts.delete(key);
                this.log(`Voxel-Chunk ${key}: 3× OOM beim Stream-Build, als empty markiert`, "INFO");
            }
            return null;
        }
        if (this.state.voxelRebuildAttempts) this.state.voxelRebuildAttempts.delete(key);
        return this._finalizeVoxelChunkBuild(cx, cz, lod, fresh);
    }
    // Legacy-Alias für V10.0-j.d-Code (Geometry-spezifisch).
    _queueGeometryDispose(geometry) {
        this._queueDispose(geometry);
    }

    // Räumt einen Voxel-Chunk: Kollision, Mesh, Geometrie, Material.
    // Idempotent.
    _disposeVoxelChunk(key, keepGrass = false, stufe = false) {
        if (!this.state.voxelChunks) return;
        // V18.275 — ein gepruneter Chunk verlässt auch die Foliage-Warteschlange (kein Leck).
        if (this.state.pendingFoliageChunks) this.state.pendingFoliageChunks.delete(key);
        const entry = this.state.voxelChunks.get(key);
        this._chunkSatzAus("boden", key); // DER SATZ: der Bereich wird frei, der Index legt sich neu
        // die vorläufige Säule über ihm (`_saeuleVorlaeufig`): sein Neubau zeichnet sie (der Stand trägt den Edit) — mit dem
        // letzten Chunk unter ihrem Grundriss geht sie aus dem Satz, im selben Takt, in dem sein Netz eintritt
        const S = this.state.saeulenVorlaeufig;
        if (S && S.size)
            for (const [k, s] of S)
                if (s.offen.delete(key) && !s.offen.size) {
                    this._chunkSatzAus("boden", k);
                    this._queueGeometryDispose(s.geom);
                    S.delete(k);
                }
        // der Faden gibt die Zellen frei, die nur dieser Chunk trug (Karte hydro-faden)
        if (entry && entry.zellenId && this.state.voxelWorker)
            this.state.voxelWorker.postMessage({ type: "zellen-frei", keys: [key], zids: [entry.zellenId] });
        // … und sein Netz: der Spiegel des Rings im Faden trägt es nicht mehr (w4-b-boden2, `boden-aus`)
        const bid = entry && entry.mesh ? entry.mesh.geometry.userData.bid : 0;
        if (bid) {
            const msg = { type: "boden-aus", key, bid };
            if (this._bodenFaden) this._bodenFaden.postMessage(msg);
            else if (this._bodenWarte) this._bodenWarte.push([msg, []]);
        }
        if (entry && entry.mesh) {
            // V10.0-j.d — geometry.dispose deferred (siehe _queueGeometryDispose).
            this._queueGeometryDispose(entry.mesh.geometry);
            // V9.84 Perf-1.a — Material NICHT disposen: Singleton-geteilt.
        }
        // A1 — das Cross-LOD-Stitch-Band des Chunks räumen (sein Bereich im Boden-Satz gehört dem Chunk-Key).
        this._chunkSatzAus("boden", "stitch:" + key);
        if (entry && entry.lodStitchMesh) {
            this._queueGeometryDispose(entry.lodStitchMesh.geometry);
            entry.lodStitchMesh = null;
        }
        // keepGrass: ein Rebuild ohne Oberflächen-Änderung (Struktur-Spawn/Skirt/LOD) behält das Gras (kein
        // Flackern, kein ~34-ms-Rebuild); Prune + oberflächen-ändernde Rebuilds disposen.
        if (!keepGrass) this._disposeVoxelChunkGrass(key);
        // V9.72 (Welle C.2) / V9.75 (Welle C.4+5) — das Iso-Wasser-Mesh
        // disposen (einziger Wasser-Render-Pfad; der alte Quad-Pfad ist weg).
        this._disposeVoxelChunkWaterIso(key);
        // V12.0-perf.h — ausstehenden Wasser-Iso-Build für diesen Chunk
        // verwerfen (Chunk ist weg, nichts mehr zu bauen).
        if (this.state.pendingWaterIso) this.state.pendingWaterIso.delete(key);
        // Welle A — ausstehenden Gras-Build für diesen Chunk verwerfen.
        if (this.state.pendingGrass) this.state.pendingGrass.delete(key);
        this.state.voxelChunks.delete(key);
        this._weltRegt(true, stufe); // die Chunk-Menge regt sich (ein Stufen-Wechsel nur die Boden-Karte, K51-5)
        // V9.40-c — dirty-Marker mit-entfernen, sonst zeigt er auf einen
        // gleich-keyed Chunk, den der Streaming-Ring später frisch baut, und
        // triggert einen unnötigen Rebuild im nächsten Tick.
        if (this.state.dirtyVoxelChunks) this.state.dirtyVoxelChunks.delete(key);
        // Retry-Counter mit-entfernen: sonst stale Einträge je Prune-Zyklus; ein neu gestreamter Chunk an
        // derselben Stelle bekommt frische 3 Versuche.
        if (this.state.voxelRebuildAttempts) this.state.voxelRebuildAttempts.delete(key);
    }

    // Oberflächen-Höhe an (x,z): scannt von oben durchs Oberflächen-Band bis zur ersten Luft→Fest-
    // Grenze (Dichte > 0) — so sitzt Gras auch auf Überhängen auf der Kuppe. null ohne festes Terrain.
    _voxelSurfaceY(x, z) {
        // Scan-Bereich aus `_voxelChunkConfig` (eine Quelle): von knapp unter der Chunk-Decke bis knapp über
        // den Chunk-Boden; `-8`/`+12` sind die Marge, in der nie Terrain liegt.
        const cfg = this._voxelChunkConfig();
        // das Band der Kachel, die diese Spalte trägt (A169, gelaende-core `kachelBandY`): am Vulkan 2 088 m statt fest bis 282,6 m
        const floorY = this._voxelKachelOy(Math.floor(x / cfg.span), Math.floor(z / cfg.span), cfg);
        const top = floorY + cfg.dimY * cfg.step - 8;
        const bottom = floorY + 12;
        // Envelope-Skip: über `macroSurf + ROUGH(12) + 4·step` ist GARANTIERT Luft (dieselbe Zusicherung wie
        // der Band-Skip in `_voxelSampleDensityGrid`). Die Schleife läuft übers selbe y-Gitter (bit-exakt),
        // nur die Dichte-Probe entfällt in der Garantie-Luft (~300 → ~25 Proben/Spalte). Fill-Edits können
        // höher bauen → `_voxelEditsFillTop()` hebt die Grenze; Macro nicht endlich → Voll-Scan.
        // Spalten-Hoist: ~61 % jeder Dichte-Probe ist 2D-Spalten-Arbeit (Makro/Erosion/Hydro) → Kontext
        // EINMAL heben, die Probe liest `_fieldDensityAt(x,y,z,ctx)` — dieselbe Quelle wie die feld-native
        // Kollision, bit-identisch zu `_terrainDensityAt` (`_mitEdits` über base == über baseCol). Die Makro-Höhe der Garantie
        // ist die des Kontexts (`surf`, dieselbe `hoehe` derselben Spalte) — bis K60-2 rechnete die Spalte sie zweimal
        // (Radeon kalt 0,7 s bis zum ersten Weltbild, jeder Wald-Dart fragt fünf Spalten).
        const colCtx = this._terrainColumnContext(x, z);
        const macroSurf = colCtx.surf;
        // DER NERV DES BANDS (A169, O(1) auf der Fläche, die die Spalte ohnehin trägt): liegt sie außerhalb des Bands ihrer Kachel
        const bandRiss = globalThis.__gelaendeCore.kachelBandHaelt(macroSurf, floorY);
        if (bandRiss)
            this._bruchMelden?.(
                `BAND DER KACHEL bei ${Math.round(x)} ${Math.round(z)}: ${bandRiss} — Täter gelaende-core.js kachelBandY`
            );
        const skipAbove = Number.isFinite(macroSurf)
            ? Math.max(macroSurf + 12 + 4 * cfg.step, this._voxelEditsFillTop() + 2)
            : Infinity;
        // DIE FLÄCHE IST FUNKTION (B1b, Satz 8; gelaende-core `flaecheDerSpalte`): ohne Geschichte (Edit, Keller) und ohne Höhle an
        // der Fläche ist die Nullstelle der linearen Dichte die Fläche des Gesetzes — EINE Rechnung statt ~25 Proben der Säule
        // (OMEN 10.12.: 1 069 von 1 069 Spalten gleich dem Scan, max 3,6e-15 m). Der Nerv liest die Dichte an ihr (O(1), Band 0,02 m).
        const G = globalThis.__gelaendeCore;
        const ev = this.state.worldMeta && this.state.worldMeta.voxelEdits;
        const edits =
            ev && ev.length
                ? G.editsAm(G.editKarteSteht(this._editKarte, ev) ? this._editKarte : this._voxelEditKarte(), x, z)
                : undefined;
        const S = G.flaecheDerSpalte(colCtx, edits, colCtx.keller, Math.min(top, skipAbove) - 1.2, bottom + 1.2);
        // der Nerv des Munds (C21, `mundHaelt`, O(1) am Ort, den die Spalte ohnehin trägt): im Fels ab 40°, in seiner Zelle
        const mundRiss = colCtx.mund && G.mundHaelt(colCtx.mund);
        if (mundRiss)
            this._bruchMelden?.(
                `MUND bei ${Math.round(colCtx.mund.x)} ${Math.round(colCtx.mund.z)}: ${mundRiss} — Täter gelaende-core.js muendungDerZelle`
            );
        if (S === S) {
            const riss = G.flaecheHaelt(this._fieldDensityAt(x, S, z, colCtx));
            if (riss)
                this._bruchMelden?.(
                    `FLÄCHE bei ${Math.round(x / 64) * 64} ${Math.round(z / 64) * 64}: ${riss} — Täter gelaende-core.js flaecheDerSpalte/dichteBasis`
                );
            return S;
        }
        let prevAir = true;
        let prevD = null; // Dichte der Luft-Probe 1.2 m darüber (null = Garantie-Luft, nicht gemessen)
        for (let y = top; y >= bottom; y -= 1.2) {
            if (y > skipAbove) continue; // Garantie-Luft — Probe gespart, Gitter unverändert
            const d = this._fieldDensityAt(x, y, z, colCtx);
            const solid = d > 0;
            if (solid && prevAir) {
                // DER NULLDURCHGANG statt des Gitterpunkts: die Oberfläche liegt zwischen der Fels-Probe y und
                // der Luft-Probe y+1.2 — linear interpoliert wie die Marching-Cubes-Kante des Meshs. Der erste
                // Fels-Gitterpunkt lag bis 1,2 m UNTER dem gezeichneten Boden (gemessen 01.10.: Haus, Tiere,
                // Sonden-Kameras eingesunken; Kamera 0,5 m über dem Wert stand im Gelände).
                const dLuft = prevD != null ? prevD : this._fieldDensityAt(x, y + 1.2, z, colCtx);
                // ÜBER DEM BAND (relief3): ist auch die Probe darüber Fels, liegt die Oberfläche über der Decke des Scans — null, nie
                // still die Decke (bis hier antwortete die Spalte mit top + 1,2 m, wo der Boden höher stand)
                if (dLuft > 0) return null;
                // ÜBER EINEM KELLER (S4, `erdbauHohl`) ist die Dichte im Schritt nicht linear: der Boden des Hohlraums ist ein Knick
                // (unter ihm die Dichte des Grunds, über ihm der Abstand zur nächsten Wand) — die Gerade durch die beiden Proben lag
                // in der Sohle des Grabens 0,41 m über dem Boden, den das Feld trägt (49,956 statt 49,548). Dort halbiert die Suche den
                // Schritt, bis er 1,2 / 2^10 m misst; jede Spalte ohne Keller bleibt bei der einen Geraden (byte-gleich).
                if (colCtx.keller) {
                    let [lo, hi, dLo, dHi] = [y, y + 1.2, d, dLuft];
                    for (let i = 0; i < 10; i++) {
                        const m = (lo + hi) / 2;
                        const dm = this._fieldDensityAt(x, m, z, colCtx);
                        if (dm > 0) [lo, dLo] = [m, dm];
                        else [hi, dHi] = [m, dm];
                    }
                    return lo + (hi - lo) * (dLo - dHi > 1e-9 ? dLo / (dLo - dHi) : 0);
                }
                const t = d - dLuft > 1e-9 ? d / (d - dLuft) : 0;
                return y + 1.2 * Math.min(1, Math.max(0, t));
            }
            prevAir = !solid;
            prevD = d;
        }
        return null;
    }

    // ===== FELD-NATIVE KOLLISION =====
    // Die Kollision LIEST das Dichtefeld direkt statt eine Dreiecks-BVH abzuleiten (reine Helfer; der
    // Kapsel-Controller `_stepCharacter` baut darauf). Das Feld ist KEIN SDF → Dichte nur als geklammerter
    // Schritt-Hinweis, der Gradient gibt die Richtung, 2–3× iteriert (collide-and-slide). `ctx` =
    // `_terrainColumnContext(x,z)`: eine vertikale Probe teilt EINEN Spalten-Kontext über alle y.

    // Die kanonische Feld-Dichte für die Kollision: base (optional gehoistet) mit den Edits (`_mitEdits`, die Form des Kerns).
    // > 0 solide, ≤ 0 Luft/Wasser. Liest die Edits → ein gecarvter Tunnel ist SOFORT
    // begehbar (kein BVH-Rebuild, der heute teure Edit-Pfad).
    _fieldDensityAt(x, y, z, ctx) {
        const base = ctx ? globalThis.__gelaendeCore.dichteBasis(x, y, z, ctx) : this._terrainBaseDensityAt(x, y, z);
        const d = this._mitEdits(base, x, y, z);
        // der Keller ist hohl (S4, `erdbauHohl`) — dieselbe Dichte wie `_terrainDensityAt`; ob die Spalte über einem Keller
        // steht, trägt ihr Kontext (`keller`, EINMAL je Spalte gefragt): die Probe des Heiß-Pfads `_voxelSurfaceY` zahlt einen
        // Blick (gemessen: getTerrainHeightAt 1,40 → 2,10 µs, als jede Probe die Lage des Erdbaus fragte)
        const K = ctx ? ctx.keller : this._kellerLage(x, z);
        return K ? globalThis.__gelaendeCore.erdbauHohl(K, x, y, z, d) : d;
    }

    _fieldSolid(x, y, z, ctx) {
        return this._fieldDensityAt(x, y, z, ctx) > 0;
    }

    // Außen-Normale = −∇density/|∇density| (Dichte wächst ins Solide → auf Boden ny > 0). Zentral-
    // Differenzen, das y±e-Paar teilt den Spalten-Kontext. out = {x,y,z,mag} (mag = roher Betrag über
    // 2e, für den Distanz-Hinweis); verschwindender Gradient → Default nach oben.
    _fieldGradient(x, y, z, out) {
        const e = AnazhRealm.FIELD_GRAD_EPS;
        const ctx = this._terrainColumnContext(x, z);
        const gx = this._fieldDensityAt(x + e, y, z) - this._fieldDensityAt(x - e, y, z);
        const gy = this._fieldDensityAt(x, y + e, z, ctx) - this._fieldDensityAt(x, y - e, z, ctx);
        const gz = this._fieldDensityAt(x, y, z + e) - this._fieldDensityAt(x, y, z - e);
        const nx = -gx,
            ny = -gy,
            nz = -gz;
        const mag = Math.sqrt(nx * nx + ny * ny + nz * nz);
        out = out || {};
        if (mag > 1e-6) {
            out.x = nx / mag;
            out.y = ny / mag;
            out.z = nz / mag;
        } else {
            out.x = 0;
            out.y = 1;
            out.z = 0;
        }
        out.mag = mag;
        return out;
    }

    // Drückt EINE Kugel (p, radius) heraus, bis sie AUF der Oberfläche ruht. Signed Distance 1. Ordnung
    // sd ≈ −density·2e/|∇| (positiv außen), Überlappung gap = radius − sd; solange gap > 0 entlang der
    // Außen-Normale um min(gap, radius) schieben (gedeckelt = stabil trotz Nicht-SDF), max
    // FIELD_RESOLVE_ITERS. Mutiert p; true, wenn bewegt; letzte Normale → normalOut.
    _fieldResolveSphere(p, radius, normalOut) {
        const e = AnazhRealm.FIELD_GRAD_EPS;
        const g = {};
        let moved = false;
        for (let it = 0; it < AnazhRealm.FIELD_RESOLVE_ITERS; it++) {
            const dens = this._fieldDensityAt(p.x, p.y, p.z);
            this._fieldGradient(p.x, p.y, p.z, g);
            if (g.mag < 1e-6) break;
            const sd = (-dens * 2 * e) / g.mag; // signed distance, positiv = außerhalb
            const gap = radius - sd;
            if (gap <= 0) break; // Kugel ruht frei (≥ radius außerhalb) — fertig
            const step = Math.min(gap, radius);
            p.x += g.x * step;
            p.y += g.y * step;
            p.z += g.z * step;
            moved = true;
            if (normalOut) {
                normalOut.x = g.x;
                normalOut.y = g.y;
                normalOut.z = g.z;
            }
        }
        return moved;
    }

    // Lokale Kurz-Boden-Probe (nicht der teure `_voxelSurfaceY`-Spalten-Scan): solide Oberkante nahe
    // Start-y, EIN Spalten-Kontext + Bisektion. Start in Luft → abwärts zur ersten Luft→Solid-Grenze;
    // Start im Soliden → AUFWÄRTS zur Solid→Luft-Grenze (sonst clippt der steckende Spieler auf eine
    // Höhlen-Schicht). null ohne Grenze in Reichweite.
    // DAS RASTER DER WELT (K70-N1): die Proben liegen auf y = k · 0,5 m, nie im Abstand von der Start-Höhe — so trägt jeder
    // Ort EINEN Grund, gleich von wo gesucht wird. Bis dahin hing er um bis zu 7,8 mm an der Höhe des Suchenden: ein Werk,
    // das ab seiner eigenen Höhe sucht (`_werkBoden`), fand im Stand je Bild einen anderen Grund (der GT an der Gasse zitterte
    // 0,39 mm je Bild, nie in Ruhe) — zwei Läufe mit verschiedener Vorgeschichte trafen nie denselben Stand (gate:fahr-leben
    // L8: 1,2 mm nach 200 Schritten, CI 38712496194). Nur wenn das Raster-Fach über dem Start Fels trägt (eine Decke) oder
    // unter dem Start Luft (eine dünne Schicht), grenzt die Start-Höhe die Bisektion wie zuvor.
    // `ctx`: die Spalte (x, z), die der Rufer schon hob (der Grund eines Körpers, `_koerperGrund`) — sonst hebt sie die Probe selbst.
    _fieldSurfaceBelow(x, y, z, maxDist, ctx = this._terrainColumnContext(x, z)) {
        const step = 0.5;
        if (this._fieldSolid(x, y, z, ctx)) {
            // Start IM Soliden → aufwärts die Oberkante suchen (Penetrations-Heilung).
            const top = y + maxDist;
            for (let yy = Math.ceil(y / step) * step; yy <= top; yy += step) {
                if (!this._fieldSolid(x, yy, z, ctx)) {
                    // Grenze zwischen yy−step (solid) und yy (Luft) → Bisektion auf die Oberkante.
                    let lo = yy - step,
                        hi = yy;
                    if (lo < y && !this._fieldSolid(x, lo, z, ctx)) lo = y;
                    for (let b = 0; b < 6; b++) {
                        const mid = (lo + hi) / 2;
                        if (this._fieldSolid(x, mid, z, ctx)) lo = mid;
                        else hi = mid;
                    }
                    return lo;
                }
            }
            return null;
        }
        const end = y - maxDist;
        for (let yy = Math.floor(y / step) * step; yy >= end; yy -= step) {
            if (this._fieldSolid(x, yy, z, ctx)) {
                // Grenze zwischen yy (solid) und yy+step (Luft) → Bisektion verfeinern.
                let lo = yy,
                    hi = yy + step;
                if (hi > y && this._fieldSolid(x, hi, z, ctx)) hi = y;
                for (let b = 0; b < 6; b++) {
                    const mid = (lo + hi) / 2;
                    if (this._fieldSolid(x, mid, z, ctx)) lo = mid;
                    else hi = mid;
                }
                return lo;
            }
        }
        return null;
    }

    // Feld-nativer Raycast: DDA-Marsch (fester Schritt 0.2 m = Bau-Präzision) durchs Dichtefeld +
    // Segment-AABB-Test gegen `entry.blockerAABBs`; liefert den NÄCHSTEN Treffer { hit, x, y, z, nx, ny,
    // nz } (Welt-Koords + Außen-Normale). Für Grab/Graben/Platzieren/Decke/Kamera. `o.durchPflanzen`: der Strahl geht durch
    // die Hülle einer Pflanze (Box mit `pflanze`, `_populateBlockerAABBs`) — der Strahl der 3rd-Kamera: eine Pflanze hält sie
    // nie, sie wird durchsichtig (`_kameraDurchsichtNode`). `o.radius` (DIE KUGEL DER KAMERA, K06): der Wurf einer Kugel vom
    // Radius r — jede Box um r aufgeblasen (`_segmentKugelBox`); das Gelände fragt EINEN Mittelstrahl (trifft er, hält die
    // Mitte vor der Ebene des Treffers (r + 2 cm) / cos θ) und den Ring der Kugel (4 Punkte, je r quer zum Strahl) nur an der
    // Stelle, an der sie stehen soll; berührt ein Punkt dort Fels, geht er allein rückwärts (wachsende Schritte, Bisektion),
    // bis der ganze Ring frei ist. `t` ist die Stelle der MITTE: sie steht absolut r vor jeder Fläche. Der Gelände-Marsch
    // endet einen Schritt hinter dem Bau-Treffer. `o.gelaende === false` fragt nur die Bauten. `o.ohne`: EIN Bestand, den der
    // Wurf nicht fragt — das Werk, dessen Rig die Kamera eben verließ (`_kamAb`): ihr Arm gleitet zu ihm, er springt nie.
    _fieldRaycast(sx, sy, sz, ex, ey, ez, o) {
        const durchPflanzen = !!(o && o.durchPflanzen);
        const rad = o && o.radius > 0 ? o.radius : 0;
        const ohne = (o && o.ohne) || null;
        const dx = ex - sx,
            dy = ey - sy,
            dz = ez - sz;
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const out = { hit: false, x: ex, y: ey, z: ez, nx: 0, ny: 1, nz: 0, t: 1 };
        if (len < 1e-6) return out;
        const ux = dx / len,
            uy = dy / len,
            uz = dz / len;
        // (1) STRUKTUREN zuerst — Segment vs solide Part-AABBs (Slab-Methode), nähester Treffer. Gefragt wird die Nachbarschaft der
        // Blocker (`_blockerNetz`): nur die Einträge der Zellen, die die Hülle des Segments überdeckt (dazu die Riesen-Zelle),
        // je Eintrag der Nah-Cull wie immer, je Box ihre Hülle vor dem Slab — eine Box, deren Hülle die des Segments nicht
        // berührt, schneidet es nie (die Marge 1e-6 m trägt die Rundung des Slabs und seinen Kehrwert 1e9). Den Gleichstand
        // zweier Treffer entscheidet die Ordnung des Bestands und der Box wie die Schleife über das Array: die Treffer sind
        // byte-gleich (gate:blocker-netz). Vorher prüfte jeder Strahl jede Box im 80-m-Umkreis — an der Mess-Wiese 22 758
        // Slabs je Strahl der Decken-Probe (ein Strahl je Frame), keine Box berührte das 4,5-m-Segment.
        let structHitT = Infinity,
            sFace = null,
            sSeq = Infinity,
            sBox = 0;
        const arches = this.state.architectures;
        if (arches && arches.length) {
            const N = this._blockerNetz();
            const frage = ++N.frage;
            const M = 1e-6 + rad; // die Kugel: die Hülle des Segments um r weiter
            const qx0 = Math.min(sx, ex) - M,
                qx1 = Math.max(sx, ex) + M,
                qy0 = Math.min(sy, ey) - M,
                qy1 = Math.max(sy, ey) + M,
                qz0 = Math.min(sz, ez) - M,
                qz1 = Math.max(sz, ez) + M;
            const Z = AnazhRealm.BLOCKER_ZELLE;
            let spannen = null; // die Kugel: je berührte Box ihre Spanne (`_segmentKugelBox`)
            const ix0 = Math.floor(qx0 / Z),
                iz0 = Math.floor(qz0 / Z);
            const nx = Math.floor(qx1 / Z) - ix0 + 1;
            const nZellen = nx * (Math.floor(qz1 / Z) - iz0 + 1);
            for (let c = -1; c < nZellen; c++) {
                const zelle = N.zellen.get(
                    c < 0 ? AnazhRealm.BLOCKER_RIESE : (ix0 + (c % nx)) * 2097152 + iz0 + Math.floor(c / nx)
                );
                if (!zelle) continue;
                for (let i = 0; i < zelle.length; i++) {
                    const e = zelle[i];
                    if (e._blockerFrage === frage) continue;
                    e._blockerFrage = frage;
                    if (!e.blockerAABBs || !e.position || e === ohne || this._gerittenesWerk(e)) continue;
                    // V18.464: + _blockerReach (Rand-Parts großer Bauwerke, s. _stepCharacterStructures)
                    const rcCull = 80 + (e._blockerReach || 0);
                    if (Math.abs(e.position.x - sx) > rcCull || Math.abs(e.position.z - sz) > rcCull) continue;
                    // DER STRAHL KENNT JEDE GEZEICHNETE GESTALT (leib.K4): nach den Boxen des Eintrags seine Flügel, wie das Bild
                    // sie zeigt (`_strahlBoxenVon`: das Geländer der Treppe aus der Hülle, der Tür- und Tor-Flügel als Instanz) — in der
                    // Ordnung danach
                    const boxes = e.blockerAABBs;
                    const fl = this._strahlBoxenVon(e);
                    const nB = boxes.length;
                    const seq = e._blockerSeq;
                    for (let bi = 0, n = nB + fl.length; bi < n; bi++) {
                        const bx = bi < nB ? boxes[bi] : fl[bi - nB];
                        if (durchPflanzen && bx.pflanze === true) continue;
                        if (
                            bx.maxX < qx0 ||
                            bx.minX > qx1 ||
                            bx.topY < qy0 ||
                            bx.botY > qy1 ||
                            bx.maxZ < qz0 ||
                            bx.minZ > qz1
                        )
                            continue;
                        if (rad > 0) {
                            const k = this._segmentKugelBox(sx, sy, sz, dx, dy, dz, bx, rad);
                            if (k) (spannen || (spannen = [])).push(Object.assign(k, { box: bx }));
                            continue;
                        }
                        const hitInfo = this._segmentAABB(sx, sy, sz, dx, dy, dz, bx);
                        if (
                            hitInfo &&
                            (hitInfo.t < structHitT ||
                                (hitInfo.t === structHitT && (seq < sSeq || (seq === sSeq && bi < sBox))))
                        ) {
                            structHitT = hitInfo.t;
                            sFace = hitInfo;
                            sSeq = seq;
                            sBox = bi;
                        }
                    }
                }
            }
            // DIE STELLE DER KUGEL (K4): die Mitte hält vor jeder Box, die der dünne Strahl kreuzt, und vor der ersten Haut (der
            // um r aufgeblasenen Box), die die Strecke betritt. Eine Haut AM START (die Mitte steht schon an ihr, binnen 1 mm:
            // die Schulter an der Wand, der Abstieg neben dem GT) hält sie nur, wenn die Stelle noch in ihr läge — verlässt die
            // Strecke sie (über die Kante, von der Wand fort), ist der Weg frei; sonst hält die Mitte an ihrem Eintritt. Führt die
            // Strecke in der Haut TIEFER an die Box (`_hautTiefer`: die Schulter am offenen Tür-Flügel, der Orbit streift ihn),
            // stößt die Kugel sofort an: sie hält am Start — bis leib.K4 glitt der Arm dort durch die Haut (Dorf-Sonde, 3 von 18
            // Häusern: die Linse 0,151 m vor dem Blatt).
            if (spannen) {
                let st = 1;
                for (const k of spannen) {
                    const halt = Math.min(k.roh, k.t * len > 1e-3 ? k.t : Infinity);
                    if (halt < st) {
                        st = halt;
                        sFace = k;
                    }
                }
                for (const k of spannen)
                    if (
                        k.t * len <= 1e-3 &&
                        k.t < st &&
                        (st < k.aus || this._hautTiefer(sx, sy, sz, dx, dy, dz, k.box, Math.min(st, k.aus)))
                    ) {
                        st = k.t;
                        sFace = k;
                    }
                if (sFace) structHitT = st;
            }
        }
        // (2) TERRAIN — DDA durchs Dichtefeld: erster solider Punkt, dann Bisektion + Gradient. Der Gradient liest den Punkt
        // der Fläche (gx/gy/gz), nicht die Stelle der Kugel-Mitte. Der Marsch endet einen Schritt hinter dem Bau-Treffer
        // (billige Filter zuerst, Lehre 25): ein Fels dahinter verliert gegen ihn, ein Fels davor fällt in den Schritt.
        const step = 0.2;
        let bestT = Infinity;
        let gx = sx,
            gy = sy,
            gz = sz;
        let normale = null;
        const marsch = (bis) => {
            for (let d = step; d <= bis; d += step) {
                if (this._fieldSolid(sx + ux * d, sy + uy * d, sz + uz * d)) {
                    // Grenze zwischen d−step (Luft) und d (Solid) → bisektion auf die Oberfläche.
                    let lo = d - step,
                        hi = d;
                    for (let b = 0; b < 8; b++) {
                        const mid = (lo + hi) / 2;
                        if (this._fieldSolid(sx + ux * mid, sy + uy * mid, sz + uz * mid)) hi = mid;
                        else lo = mid;
                    }
                    return hi;
                }
            }
            return Infinity;
        };
        if (!(o && o.gelaende === false)) {
            if (this._fieldSolid(sx, sy, sz)) {
                bestT = 0; // Start schon im Soliden
            } else {
                const d = marsch(structHitT < Infinity ? Math.min(len, structHitT * len + step) : len);
                if (d < Infinity) {
                    gx = sx + ux * d;
                    gy = sy + uy * d;
                    gz = sz + uz * d;
                    bestT = Math.max(0, d - rad) / len;
                    if (rad > 0) {
                        // DIE KUGEL AN DER EBENE DES TREFFERS: ihre Mitte hält (r + 2 cm) / cos θ vor ihm (θ der Einfall gegen die
                        // Normale), am Hang also weiter als r — dieselbe Normale ist die des Ergebnisses
                        normale = this._fieldGradient(gx, gy, gz, {});
                        const cos = -(ux * normale.x + uy * normale.y + uz * normale.z);
                        if (cos > 0.05) bestT = Math.max(0, d - (rad + 0.02) / cos) / len;
                    }
                }
                if (rad > 0) {
                    // DER RING DER KUGEL (K06, Prüfung 1: vier Eckstrahlen marschierten auch ohne Treffer die volle Armlänge,
                    // Feld-Proben je 3rd-Bild 35 → 156): zwei Einheits-Achsen quer zum Strahl (p1 = u × Achse, p2 = u × p1), je
                    // ±r, gefragt nur an der Stelle, an der die Mitte stehen soll (der nähere Treffer von Bau und Gelände). Ein
                    // Ring-Punkt, der schon am Start im Fels liegt, sagt nichts (die Kugel streift ihn am Start) — erst ein
                    // berührender Punkt fragt seinen Start.
                    const ax = Math.abs(uy) > 0.9 ? 1 : 0;
                    const ay = 1 - ax;
                    let p1x = -uz * ay,
                        p1y = uz * ax,
                        p1z = ux * ay - uy * ax;
                    const n1 = Math.hypot(p1x, p1y, p1z) || 1;
                    p1x /= n1;
                    p1y /= n1;
                    p1z /= n1;
                    const p2x = uy * p1z - uz * p1y,
                        p2y = uz * p1x - ux * p1z,
                        p2z = ux * p1y - uy * p1x;
                    const amStart = [null, null, null, null];
                    // der Punkt k des Rings an der Stelle dd: Fels, der nicht schon an seinem Start liegt
                    const punktFest = (k, dd) => {
                        const a = k === 0 ? rad : k === 1 ? -rad : 0;
                        const b = k === 2 ? rad : k === 3 ? -rad : 0;
                        const qx = p1x * a + p2x * b,
                            qy = p1y * a + p2y * b,
                            qz = p1z * a + p2z * b;
                        const px = sx + ux * dd + qx,
                            py = sy + uy * dd + qy,
                            pz = sz + uz * dd + qz;
                        if (!this._fieldSolid(px, py, pz)) return false;
                        if (amStart[k] === null) amStart[k] = this._fieldSolid(sx + qx, sy + qy, sz + qz);
                        if (amStart[k]) return false;
                        gx = px;
                        gy = py;
                        gz = pz;
                        return true;
                    };
                    // der untere Punkt zuerst (der Boden), dann die Seiten, der obere zuletzt
                    const folge = p2y > 0 ? [3, 0, 1, 2] : [2, 0, 1, 3];
                    let stelle = Math.min(bestT, structHitT, 1) * len;
                    for (let runde = 0; runde < 4 && stelle > 0; runde++) {
                        let k = -1;
                        for (const j of folge)
                            if (punktFest(j, stelle)) {
                                k = j;
                                break;
                            }
                        if (k < 0) break;
                        // der berührende Punkt allein rückwärts: wachsende Schritte bis frei, dann die Bisektion auf 5 cm (am Start
                        // ist er frei, jeder Punkt dort ist sein eigener Start); danach fragt die nächste Runde den ganzen Ring
                        normale = null;
                        let hi = stelle,
                            w = 0.2,
                            lo = Math.max(0, hi - w);
                        while (lo > 0 && punktFest(k, lo)) {
                            hi = lo;
                            w *= 2;
                            lo = Math.max(0, hi - w);
                        }
                        while (hi - lo > 0.05) {
                            const mid = (lo + hi) / 2;
                            if (punktFest(k, mid)) hi = mid;
                            else lo = mid;
                        }
                        stelle = lo;
                        bestT = lo / len;
                    }
                }
            }
        }
        // (3) der nähere von Terrain vs Struktur gewinnt.
        if (structHitT < bestT) {
            out.hit = true;
            out.t = structHitT;
            out.x = sx + dx * structHitT;
            out.y = sy + dy * structHitT;
            out.z = sz + dz * structHitT;
            out.nx = sFace.nx;
            out.ny = sFace.ny;
            out.nz = sFace.nz;
        } else if (bestT < Infinity) {
            out.hit = true;
            out.t = bestT;
            out.x = sx + dx * bestT;
            out.y = sy + dy * bestT;
            out.z = sz + dz * bestT;
            const g =
                normale ||
                (rad > 0 ? this._fieldGradient(gx, gy, gz, {}) : this._fieldGradient(out.x, out.y, out.z, {}));
            out.nx = g.x;
            out.ny = g.y;
            out.nz = g.z;
        }
        return out;
    }

    // DIE BOX FÜR DIE KUGEL (K06 · K4, `_fieldRaycast` mit `radius`): die Spanne der Strecke in der um r aufgeblasenen Box —
    // `t` Eintritt (0, wenn die Kugel schon am Start in ihrer Haut steht), `aus` Austritt — und `roh` der Eintritt des dünnen
    // Strahls in die Box selbst (Infinity ohne Schnitt). Bis K4 hielt ein Start in der Haut die Mitte r ENTLANG der Strecke vor
    // der Box: im flachen Winkel stand die Kugel in der Wand (gate:kamera-leib K4 am Haus: 49 von 1096 Bildern, die Linse
    // 0,14 m vor der Fläche); ohne die Haut-Regel fiel der Arm beim Abstieg neben dem GT in das Blickziel (gate:fahr-leben T4).
    // DIE HAUT IST RUND (w22-t4-heil): die Kugel berührt die Box, wo der Abstand ihrer Mitte zur Box (`_boxAbstand`) r erreicht —
    // die um r aufgeblasene Box ist nur die Hülle dieser Haut, an Kante und Ecke steht sie bis r(√3 − 1) = 0,22 m über ihr. Ihre
    // Spanne ist der Kandidat; liegt ein Ende an Kante oder Ecke, sucht das Minimum des Abstands (konvex längs der Strecke,
    // `_boxAbstandMin`) den Kontakt: bleibt es über r, streift die Kugel die Kante und berührt nie, sonst teilt die Bisektion
    // Eintritt und Austritt auf die runde Haut (die Normale aus der Box zur Mitte). Bis hier zählte die eckige Hülle: beim
    // Abstieg in voller Fahrt hob der Arm der Third-Kamera 5 cm neben der Flanke des GT (die Schulter hält KAMERA_SPIEL_M vor
    // ihrer Haut) über die Dachkante, die Mitte blieb 0,368 m vor der Box (r 0,3) — die Ecke der Hülle hielt ihn bei t 0,015,
    // die Kamera sprang 10,8 m auf das Blickziel (gate:fahr-leben T4, absteigen Third 10,84 m je Bild).
    _segmentKugelBox(sx, sy, sz, dx, dy, dz, b, r) {
        const q =
            this._kugelBox ||
            (this._kugelBox = {
                minX: 0,
                maxX: 0,
                minZ: 0,
                maxZ: 0,
                topY: 0,
                botY: 0,
                obb: null,
                ob: { cx: 0, cz: 0, c: 1, s: 0, hx: 0, hz: 0 },
            });
        q.minX = b.minX - r;
        q.maxX = b.maxX + r;
        q.minZ = b.minZ - r;
        q.maxZ = b.maxZ + r;
        q.topY = b.topY + r;
        q.botY = b.botY - r;
        const ob = b.obb;
        if (ob) {
            q.ob.cx = ob.cx;
            q.ob.cz = ob.cz;
            q.ob.c = ob.c;
            q.ob.s = ob.s;
            q.ob.hx = ob.hx + r;
            q.ob.hz = ob.hz + r;
            q.obb = q.ob;
        } else q.obb = null;
        const h = this._segmentAABB(sx, sy, sz, dx, dy, dz, q);
        if (!h) return null;
        const ab = (t, n) => this._boxAbstand(sx + dx * t, sy + dy * t, sz + dz * t, b, n) - r;
        const ein = ab(h.t);
        const aus = ab(h.aus);
        if (ein > 1e-6 || aus > 1e-6) {
            const tm = this._boxAbstandMin(sx, sy, sz, dx, dy, dz, b, h.t, h.aus);
            if (!(ab(tm) <= 0)) return null; // die Kugel streift Kante oder Ecke: sie berührt die Box nie
            if (ein > 1e-6) {
                let [lo, hi] = [h.t, tm];
                for (let i = 0; i < 30 && hi - lo > 1e-7; i++) {
                    const m = (lo + hi) / 2;
                    if (ab(m) > 0) lo = m;
                    else hi = m;
                }
                h.t = hi;
                const n = this._boxNormale || (this._boxNormale = { x: 0, y: 0, z: 0 });
                ab(lo, n);
                [h.nx, h.ny, h.nz] = [n.x, n.y, n.z];
            }
            if (aus > 1e-6) {
                let [lo, hi] = [tm, h.aus];
                for (let i = 0; i < 30 && hi - lo > 1e-7; i++) {
                    const m = (lo + hi) / 2;
                    if (ab(m) > 0) hi = m;
                    else lo = m;
                }
                h.aus = lo;
            }
        }
        const g = this._segmentAABB(sx, sy, sz, dx, dy, dz, b);
        h.roh = g ? g.t : Infinity;
        return h;
    }

    // DER ABSTAND EINES PUNKTS ZUR BOX (Meter, 0 in ihr; gedreht wie `_segmentAABB`) — die EINE Messung der runden Haut
    // (`_segmentKugelBox`, `_hautTiefer`). `n` (optional) trägt die Einheits-Normale aus der Box zum Punkt (Welt).
    _boxAbstand(x, y, z, b, n) {
        const ob = b.obb;
        const qx = ob ? x - ob.cx : x - (b.minX + b.maxX) / 2;
        const qz = ob ? z - ob.cz : z - (b.minZ + b.maxZ) / 2;
        const lx = ob ? qx * ob.c - qz * ob.s : qx;
        const lz = ob ? qx * ob.s + qz * ob.c : qz;
        const gx = Math.sign(lx) * Math.max(0, Math.abs(lx) - (ob ? ob.hx : (b.maxX - b.minX) / 2));
        const gy = y < b.botY ? y - b.botY : y > b.topY ? y - b.topY : 0;
        const gz = Math.sign(lz) * Math.max(0, Math.abs(lz) - (ob ? ob.hz : (b.maxZ - b.minZ) / 2));
        const d = Math.hypot(gx, gy, gz);
        if (n && d > 0) {
            const [ex, ez] = ob ? [gx * ob.c + gz * ob.s, -gx * ob.s + gz * ob.c] : [gx, gz];
            [n.x, n.y, n.z] = [ex / d, gy / d, ez / d];
        }
        return d;
    }

    // Das Minimum des Abstands der Mitte (start + dir·t) zur Box auf [lo, hi]: er ist längs der Strecke konvex (Goldener Schnitt,
    // 24 Schritte) → t.
    _boxAbstandMin(sx, sy, sz, dx, dy, dz, b, lo, hi) {
        const ab = (t) => this._boxAbstand(sx + dx * t, sy + dy * t, sz + dz * t, b);
        const g = (Math.sqrt(5) - 1) / 2;
        for (let i = 0; i < 24; i++) {
            const m1 = hi - g * (hi - lo);
            const m2 = lo + g * (hi - lo);
            if (ab(m1) < ab(m2)) hi = m2;
            else lo = m1;
        }
        return (lo + hi) / 2;
    }

    // FÜHRT DIE STRECKE TIEFER AN DIE BOX? Der Abstand der Mitte zur Box (`_boxAbstand`) ist längs der Strecke konvex: sein
    // Minimum auf [0, bis] (`_boxAbstandMin`) liegt mehr als 1 cm unter dem am Start — dann stößt die Kugel, die am Start schon an
    // der Haut steht, sofort an (die Kante, an der sie entlang streicht, zählt nicht).
    _hautTiefer(sx, sy, sz, dx, dy, dz, b, bis) {
        const tm = this._boxAbstandMin(sx, sy, sz, dx, dy, dz, b, 0, bis);
        return this._boxAbstand(sx + dx * tm, sy + dy * tm, sz + dz * tm, b) < this._boxAbstand(sx, sy, sz, b) - 0.01;
    }

    // Segment-AABB-Schnitt (Slab-Methode) für den Struktur-Raycast. start + dir·t, t ∈ [0,1].
    // Liefert { t, nx, ny, nz } (Eintritts-t + Außen-Normale der getroffenen Fläche) oder null.
    _segmentAABB(sx, sy, sz, dx, dy, dz, b) {
        // DIE GEDREHTE BOX (Haus-Hülle, Welle L): Start und Richtung in den Box-Rahmen, der Schnitt dort, die Normale zurück
        const ob = b.obb;
        if (ob) {
            const qx = sx - ob.cx;
            const qz = sz - ob.cz;
            const lb = this._obbSegBox || (this._obbSegBox = { minX: 0, maxX: 0, minZ: 0, maxZ: 0, topY: 0, botY: 0 });
            lb.minX = -ob.hx;
            lb.maxX = ob.hx;
            lb.minZ = -ob.hz;
            lb.maxZ = ob.hz;
            lb.topY = b.topY;
            lb.botY = b.botY;
            const h = this._segmentAABB(
                qx * ob.c - qz * ob.s,
                sy,
                qx * ob.s + qz * ob.c,
                dx * ob.c - dz * ob.s,
                dy,
                dx * ob.s + dz * ob.c,
                lb
            );
            if (h) {
                const nx = h.nx;
                const nz = h.nz;
                h.nx = nx * ob.c + nz * ob.s;
                h.nz = -nx * ob.s + nz * ob.c;
            }
            return h;
        }
        const inv = (v) => (Math.abs(v) < 1e-9 ? 1e9 : 1 / v);
        const ix = inv(dx),
            iy = inv(dy),
            iz = inv(dz);
        let t1 = (b.minX - sx) * ix,
            t2 = (b.maxX - sx) * ix;
        let tmin = Math.min(t1, t2),
            tmax = Math.max(t1, t2);
        let axis = 0,
            sign = t1 < t2 ? -1 : 1;
        t1 = (b.botY - sy) * iy;
        t2 = (b.topY - sy) * iy;
        const ymin = Math.min(t1, t2),
            ymax = Math.max(t1, t2);
        if (ymin > tmin) {
            tmin = ymin;
            axis = 1;
            sign = t1 < t2 ? -1 : 1;
        }
        tmax = Math.min(tmax, ymax);
        t1 = (b.minZ - sz) * iz;
        t2 = (b.maxZ - sz) * iz;
        const zmin = Math.min(t1, t2),
            zmax = Math.max(t1, t2);
        if (zmin > tmin) {
            tmin = zmin;
            axis = 2;
            sign = t1 < t2 ? -1 : 1;
        }
        tmax = Math.min(tmax, zmax);
        if (tmax < Math.max(0, tmin) || tmin > 1) return null; // kein Schnitt im Segment
        const t = tmin < 0 ? 0 : tmin;
        return {
            t,
            aus: tmax, // der Austritt (die Spanne der Kugel, `_segmentKugelBox`)
            nx: axis === 0 ? sign : 0,
            ny: axis === 1 ? sign : 0,
            nz: axis === 2 ? sign : 0,
        };
    }

    // Höchste Oberkante aller FILL-Edits (gelaende-core `editKrone`): darüber hebt der `_voxelSurfaceY`-Envelope-Skip
    // seine Grenze. Cache per Identität+Länge des Edit-Arrays (push via `_addVoxelEdit`; Welt-Wechsel/Regen
    // tauscht oder leert es). Keine Fill-Edits → −Infinity.
    _voxelEditsFillTop() {
        const meta = this.state.worldMeta;
        const edits = meta && Array.isArray(meta.voxelEdits) ? meta.voxelEdits : null;
        const len = edits ? edits.length : 0;
        const cache = this._editFillTopCache;
        if (cache && cache.edits === edits && cache.len === len) return cache.top;
        const topY = globalThis.__gelaendeCore.editKrone(edits);
        this._editFillTopCache = { edits, len, top: topY };
        return topY;
    }

    _tickVoxelChunkStreaming(playerPos) {
        if (!this.state.voxelTerrainActive || !playerPos) return;
        if (!this.state.voxelChunks) this.state.voxelChunks = new Map();
        const { span } = this._voxelChunkConfig();
        const pcx = Math.floor(playerPos.x / span);
        // V9.92 (Phase 4 — Lazy-BVH): aktuelle Spieler-Chunk-Position
        // zwischenspeichern, damit `_ensureVoxelChunkAt` Lazy-BVH-Decision
        // treffen kann (r ≤ 1 = sofort BVH, r ≥ 2 = lazy).
        this._setLastPlayerVoxelChunk(pcx, Math.floor(playerPos.z / span));
        const pcz = Math.floor(playerPos.z / span);
        this._ringWaechst(); // der Ring um die Zelle dieses Takts
        const { ringRadius } = this._voxelChunkConfig();
        // DAS AUGE DER STUFEN (K51-2): derselbe Punkt wählt die Stufe jedes Chunks und treibt den Geomorph des Boden-Stoffs —
        // das EINE Auge (`_lodAuge`, stufe-ein-auge: in Third die Kamera auf ihrer Kugel, nie der Spieler); der Ring (welche
        // Chunks stehen) bleibt am Spieler, er trägt seinen Körper
        const a0 = this._lodAuge();
        const auge = a0 ? { x: a0.x, y: a0.y, z: a0.z } : playerPos;
        this._stufeAugeTakt(auge);
        // DIE BAHN (der EINE Rang, w7-rang): der Ring um den Spieler UND der Ring um seinen Ort am Ende des Vorlaufs
        // (`_bedarfVoraus`), geordnet nach der Zeit bis Bedarf (`_bedarfWeg`) — was die Bahn braucht, steht, bevor sie ankommt.
        // Bis w7-rang ging der Ring in Chebyshev-Reihe um den Spieler, und ein Voraus fragte 1–2 Chunks in Laufrichtung an: beim
        // GT-Tempo trat der Boden unfertig in den Sichtkegel (streaming.K2, Null-Renderer an main 6eeeb856: 206 von 484 je Stufe).
        const voraus = this._bedarfVoraus(playerPos);
        const vcx = voraus ? Math.floor(voraus.x / span) : pcx;
        const vcz = voraus ? Math.floor(voraus.z / span) : pcz;
        let built = 0;
        // V18.263 — der PID-Regelkreis fährt diese zwei Stellgrößen (statt fix 4/6):
        // unter gemessener Last sinkt das Streaming-Budget → weniger Chunk-Builds pro
        // Frame → kleinerer Spike. `?? 4/6` = sicherer Default (alte Welten/Tests).
        // Beide sind Kappen je Takt (`_kappeOffen`, K60-2): im Lade-Takt baut der Strom bis zur EINEN Frist des Lade-Frames,
        // die er mit jedem Leser des ersten Weltbilds teilt — keine eigene Uhr (bis B4-n1 trug er eigene LADE_TAKT_MS, ein
        // zweiter Lade-Frame im Frame), kein Boden ohne Frist (B4: der Ring-Boden in EINEM Zug, ein Block von 1,4–1,8 s hielt
        // Buch und Leib auf, Radeon kalt Leib 6,3 -> 8,3 s); läuft sie ab, gehört der Takt den Antworten von Buch und Leib.
        // SOLANGE DER ORT DER REISE BAUT (`_reiseBaut`, A162), trägt der Strom den Lade-Frame des Vorhangs, den der Zoom ersetzt:
        // REISE_STROM_MS je Bild ohne Stück-Kappe und ohne die Frist des Takts (RAIL: eine Aufgabe ≤ 50 ms, das Bild des Zooms
        // fließt) — mit 4 ms je Bild standen nach dem Zoom 6 Chunks in 11,5 s (OMEN 17.12. reise 30 31)
        const reise = this._reiseBaut();
        const FRAME_BUDGET_MS = reise
            ? AnazhRealm.REISE_STROM_MS
            : Number.isFinite(this.state._voxelStreamBudgetMs)
              ? this.state._voxelStreamBudgetMs
              : 4;
        const MAX_PER_FRAME = reise
            ? Infinity
            : Number.isFinite(this.state._voxelStreamMaxPerFrame)
              ? this.state._voxelStreamMaxPerFrame
              : 6;
        // DIE STAND-WACHE: steht der Ring (jede Zelle in ihrer Stufe, keiner wartet) und regt sich nichts, geht der Gang
        // nicht — Ring, Prune und Wasser-Weckruf lesen die Stufen-Zelle (`_stufenZelle`: die Spieler-Zelle und das Fach der
        // Lage zwischen den Stufen-Schwellen in Metern, K51-3) und die Chunk-Menge. Nachwuchs läuft weiter.
        const zelleVoraus = voraus ? this._stufenZelle(voraus.x, voraus.z) : "";
        const stufenOrt =
            this._stufenZelle(playerPos.x, playerPos.z) + "|" + zelleVoraus + "|" + this._stufenZelle(auge.x, auge.z);
        if (this._standRuht("strom", 1, stufenOrt, "boden")) {
            this._tickFoliageGrowth();
            return 0;
        }
        // DAS BILD DER ANKUNFT ZUERST (B-Blick): unter dem Ladeschirm geht der Ring erst die Stücke im Bild (`_rangImBild`, mit der
        // halben Diagonale wie der Boden-Term) mit der Frist des Lade-Frames, danach die übrigen mit der Kappe des Spiels (ohne
        // Frist, `_kappeOffen(…, false)`) — die Frist gehört dem Bild. JEDE HÄLFTE TRÄGT IHRE EIGENE KAPPE: Zähler und Uhr beginnen
        // mit ihr, und wie die Hälfte im Bild endet, nimmt der Hälfte außer Bild nie ihren Takt — der Ring steht rundum, wie lange
        // der Ladeschirm auch steht. Bis dahin teilten beide Zähler und Uhr (jeder Neu-Ruf eines Stücks im Flug zählt), und nach
        // dem Umstellen verhungerte der Ring hinter dem Spieler (integ-CI 39514723735: wiese Ring 0 von 2 nach 2224 Takten). Bis
        // B-Blick baute er rundum in Ring-Reihe (GTX kalt: 40 von 122 Ring-Rufen außer Blick, p3/n2010/blick/f5.txt).
        // DIE HÄLFTE AUSSER BILD GEHÖRT DEM LEERLAUF (w4-ankunft-2): unter dem Ladeschirm baut der Takt ein Stück außer Bild nur,
        // wenn der Haupt-Faden seit dem letzten Takt Leerlauf hatte (`_ringLeerlauf`, gesetzt von einem Leerlauf-Ruf ohne Frist,
        // `_imLeerlauf`: er kommt nur, wenn der Faden ruht). Trägt der Faden das Bild ganz (GTX kalt bis zum Bild 97 % belegt),
        // wartet der Ring hinter dem Spieler auf den Nachlauf des Bilds (`_nachlaufTakt`, rundum); wartet das Bild auf die Fäden
        // oder die GPU, baut er in ihrem Leerlauf — der Ring steht rundum, wie lange der Ladeschirm auch steht. Ein wartendes
        // Stück hält den Strom wach. Bis hierher nahm die Hälfte außer Bild jedem Lade-Takt seine Kappe (GTX kalt, B-Blick:
        // 40 Ring-Rufe, 10 Einbauten und 10 Saaten außer Blick, 0,94 s Haupt-Faden vor dem Bild).
        let [haelfte, n, t0, satt] = [null, 0, 0, false];
        const [lade, halb, zellen] = [this._ladeTakt(), span * Math.SQRT1_2, []];
        // DIE EINE FRIST DER BAU-ARBEIT (`_bauFrist`, w19-gang-hitch): der Strom ist ihr erster Leser im Takt (prio 0) — er stellt
        // sie und baut im Spiel nie über sie hinaus (EIN Stück je Takt immer, über beide Hälften); unter dem Ladeschirm gelten die
        // Kappen des Lade-Takts
        const bauFrist = this._bauFrist("strom");
        const weiter = (frist) =>
            this._kappeOffen(++n, MAX_PER_FRAME, frist) &&
            this._kappeOffen(performance.now() - t0, FRAME_BUDGET_MS, frist) &&
            (lade || reise || performance.now() < bauFrist);
        const leerlauf = lade && this._ringLeerlauf === true;
        this._ringLeerlauf = false;
        let [draussen, wartet] = [0, 0];
        const gesehen = new Set();
        const ST = AnazhRealm.BODEN_STUFEN;
        const faehrt = Math.hypot(...this._bedarfTempo()) > this._bedarfFuss() * AnazhRealm.BEDARF.fahrtAb;
        // DIE SEKUNDEN BIS BEDARF (w14-strom-tempo, die Prioritäts-Schlange des Bodens): je Chunk, dem etwas fehlt, die Zeit, bis
        // die Bahn ihn braucht (`_bedarfKastenZeit`) — ein fehlender, bis er in den Ring des Spielers tritt (Kasten-Abstand
        // ≤ Ring · Spanne), ein stehender, bis seine Stufe nicht mehr trägt (Kasten-Abstand unter der Grenze der nächst feineren
        // Stufe samt Vorlauf). Ein Chunk, der gröber werden darf (die Bahn ließ ihn hinter sich), kommt nach allem, was die Bahn
        // braucht — der Faden baut ihn, wenn er sonst nichts zu tun hat. Unter Gleichen (im Stand: keine Zeit) die Zeit bis Bedarf
        // in Metern zu Fuß (`_bedarfWeg`). Bis w14-strom-tempo ordnete der Rang allein nach `_bedarfWeg` der Mitte: im GT (Faden
        // 87 % belegt, L0 81 ms · L1 27 ms · L2 13 ms je Bau) bauten die Vergröberungen hinter dem Spieler (Rang = ihr Abstand)
        // vor den Chunks am Rand des Rings voraus — 294 von 336 verfehlten Boden-Eintritten waren Chunks ohne Netz am Rand.
        const nimm = (cx, cz, mitte) => {
            const key = `${cx},${cz}`;
            if (gesehen.has(key)) return;
            gesehen.add(key);
            // Distanz-LOD: gewünschte LOD aus dem Kasten-Abstand der Bahn; trägt ein Chunk eine ANDERE, baut er neu, sonst
            // nichts (keine Re-Allokation bei stehendem Spieler). N3 — die jetzige LOD fließt in die Wahl (Hysterese am Grat).
            const existing = this.state.voxelChunks.get(key);
            const existingLod = existing && Number.isFinite(existing.lod) ? existing.lod : null;
            const desiredLod = this._voxelChunkLodFor(cx, cz, auge.x, auge.z, existingLod, true);
            if (existing && (existing.empty || (existingLod ?? 0) === desiredLod)) return;
            const [x, z] = [(cx + 0.5) * span, (cz + 0.5) * span];
            const bild = !lade || mitte || this._rangImBild({ x, z }, halb);
            const grob = !!existing && desiredLod > (existingLod ?? 0);
            // DAS VERGRÖBERN WARTET, SOLANGE DIE BAHN FÄHRT (w14-strom-tempo): was die fahrende Bahn hinter sich lässt, räumt die
            // Pflege binnen Sekunden (`_pruneDistantVoxelChunks`) — ein Neubau in gröberer Stufe kostete den Faden die Zeit der
            // Chunks voraus (GT: ~250 Vergröberungen je Minute, der Faden 87 % belegt). Im Stand und im Gang vergröbert er.
            if (grob && faehrt) return;
            // die Grenze in XZ, unter der die Bahn den Chunk braucht: fehlt er, der Ring; steht er gröber, die nächst feinere Stufe
            // samt Vorlauf (im 3D-Abstand der Stufen, `_stufeXZ`: −1, wo die Höhe des Auges allein sie überschreitet)
            const schwelle = !existing
                ? ringRadius * span
                : this._stufeXZ(
                      this._bodenStufeBis(desiredLod < (existingLod ?? 0) ? (existingLod ?? 0) - 1 : 0) + ST.vorlauf
                  );
            const t = mitte
                ? -1
                : grob
                  ? Infinity
                  : this._bedarfKastenZeit(cx * span, (cx + 1) * span, cz * span, (cz + 1) * span, schwelle, playerPos);
            zellen.push([cx, cz, bild, grob, t, mitte ? -1 : this._bedarfWeg(x, z), existing, existingLod, desiredLod]);
        };
        const anker = [[pcx, pcz]]; // der Ring des Spielers und, wo die Bahn die Zelle wechselt, der Ring ihres Orts
        if (vcx !== pcx || vcz !== pcz) anker.push([vcx, vcz]);
        for (const [ax, az] of anker)
            for (let dz = -ringRadius; dz <= ringRadius; dz++)
                for (let dx = -ringRadius; dx <= ringRadius; dx++)
                    nimm(ax + dx, az + dz, ax === pcx && az === pcz && !dx && !dz);
        // im Lade-Takt das Bild zuerst (B-Blick), je Hälfte das Vergröbern zuletzt, dann nach den Sekunden bis Bedarf und der
        // Zeit bis Bedarf in Metern; die Zelle des Spielers vorn (Infinity − Infinity ist NaN: unter Gleichen der nächste Schlüssel)
        zellen.sort((a, b) => (lade ? b[2] - a[2] : 0) || a[3] - b[3] || a[4] - b[4] || a[5] - b[5]);
        for (const [cx, cz, bild, , , , existing, existingLod, desiredLod] of zellen) {
            // die Hälfte beginnt ihre Kappe — im Spiel nur, solange die EINE Frist offen ist (das Pflicht-Stück gilt dem Takt)
            if (bild !== haelfte)
                [haelfte, n, t0, satt] = [
                    bild,
                    0,
                    performance.now(),
                    !lade && built > 0 && performance.now() >= bauFrist,
                ];
            if (satt) continue;
            const key = `${cx},${cz}`;
            // DAS NETZ IM FLUG KOSTET KEINEN PLATZ (w14-strom-tempo): wartet die verlangte Stufe schon im Faden
            // (`voxelMeshPending`), geht der Takt weiter — die Kappe zählt Arbeit (ein Auftrag, ein Einbau), nie das Warten.
            // Bis w14-strom-tempo fragte jeder Takt die Wartenden zuerst neu und zählte sie: im GT (63,8 m/s) füllten 6 Netze
            // im Flug die Kappe, kein neuer Auftrag ging hinaus, und 241 von 355 verfehlten Eintritten waren Chunks am Rand
            // des Rings ohne jeden Auftrag (Fahrt-Probe, Cloud 06.11.).
            // DAS FENSTER DES FADENS (w14-strom-tempo): der Faden baut seine Aufträge der Reihe nach (FIFO) — außerhalb des
            // Ladeschirms gehen höchstens BODEN_IM_FLUG zugleich hinaus, in der Reihe des Rangs; ein fertiges Netz im Cache baut
            // ein. Ohne Fenster lag der Faden im GT hinter Aufträgen für Chunks, die die Bahn längst hinter sich hatte (Fahrt-Probe
            // d4: 1 457 von 1 593 Boden-Eintritten wartend im Flug).
            const P = this.state.voxelMeshPending;
            const baut = !existing || ((existingLod ?? 0) !== desiredLod && !existing.empty);
            if (baut && P && P.has(`${key},${desiredLod}`)) {
                wartet++;
                continue;
            }
            // DER STOFF WARTET AUF SEINEN FADEN (A162, Lehre 14): steht ein Faden, trägt aber den Stand der neuen Welt noch nicht
            // (`_voxelFadenTraegt`: die Heimat im Faden steht aus), baut der Haupt-Faden keinen Chunk-Stoff daneben — er wartet.
            // Bis hier baute der Strom der Reise ohne Stück-Kappe im Haupt-Faden (FADEN-UMGANGEN; OMEN, drei Reisen 46/11: 0).
            if (baut && this.state.voxelWorker && !this._voxelFadenTraegt()) {
                wartet++;
                continue;
            }
            const C = this.state.voxelMeshCache;
            if (
                baut &&
                !lade &&
                P &&
                P.size >= AnazhRealm.BODEN_IM_FLUG &&
                !(C && C.has(`${key},${desiredLod}`)) &&
                this._voxelFadenTraegt()
            ) {
                wartet++;
                continue;
            }
            if (existing) {
                const currentLod = existingLod !== null ? existingLod : 0;
                if (currentLod !== desiredLod && !existing.empty) {
                    if (lade && !bild && !leerlauf) {
                        draussen++;
                        continue;
                    }
                    this._rebuildVoxelChunk(cx, cz, desiredLod);
                    built++;
                    satt = !weiter(bild);
                }
                continue;
            }
            if (lade && !bild && !leerlauf) {
                draussen++;
                continue;
            }
            this._ensureVoxelChunkAt(cx, cz, desiredLod);
            built++;
            // Soft-Budget nach jedem Build (inkl. des letzten `_ensureVoxelChunkAt`): mindestens ein Chunk je
            // Frame und Hälfte auch über Budget — sonst friert das Streaming ein.
            satt = !weiter(bild);
        }
        // die Hälfte außer Bild wartet: der Leerlauf-Ruf (EINER zugleich) gibt dem nächsten Lade-Takt ihre Kappe
        if (draussen && !this._ringLeerlaufBestellt) {
            this._ringLeerlaufBestellt = true;
            this._imLeerlauf(() => {
                this._ringLeerlaufBestellt = false;
                this._ringLeerlauf = true;
            });
        }
        // DER ZEUGE DER MITTE (A162): fehlt die Zelle unter dem Spieler, zählt er die Zeit (je Takt höchstens 100 ms — ein Tab im
        // Hintergrund ist kein Warten) und nennt ab MITTE_FEHLT_MS EINMAL den Halter (`bodenMitteNerv`) — nie stilles Warten
        const mk = `${pcx},${pcz}`;
        if (this.state.voxelChunks.has(mk)) this._mitteFehlt = null;
        else {
            const jetzt = performance.now();
            const f = this._mitteFehlt && this._mitteFehlt.key === mk ? this._mitteFehlt : { key: mk, ms: 0, t: jetzt };
            f.ms += Math.min(100, jetzt - f.t);
            f.t = jetzt;
            this._mitteFehlt = f;
            const P = this.state.voxelMeshPending;
            const nerv =
                !f.gemeldet &&
                AnazhRealm.bodenMitteNerv(f.ms, {
                    faden: !!this.state.voxelWorker,
                    traegt: this._voxelFadenTraegt(),
                    imFlug: !!P && [...P.keys()].some((k) => k.startsWith(mk + ",")),
                    flug: P ? P.size : 0,
                    offen: this.state.voxelWorkerPending ? this.state.voxelWorkerPending.size : 0,
                });
            if (nerv) {
                f.gemeldet = true;
                // trägt der Faden den Stand nicht und steht keine Heimat im Flug, reist der Stand der Welt neu (die Weltgen
                // der Heimat: Stand, Heimat, Genesis-Plan, dann das Zeichen) — einmal je fehlender Mitte
                const H = this._hydroBestellt && this._hydroBestellt.get("heim");
                const neu =
                    this.state.voxelWorker &&
                    !this._voxelFadenTraegt() &&
                    !(H && H.gepostet && !this.state.hydrosphere);
                this._bruchMelden(
                    `BODEN FEHLT: Chunk ${mk} unter dem Spieler ${nerv}${neu ? " · der Stand reist neu (_worldgenComputeAndBuildHydrosphere)" : ""}`
                );
                if (neu)
                    this._worldgenComputeAndBuildHydrosphere().catch((e) =>
                        this._bruchMelden(`BODEN FEHLT: der neue Stand kam nicht — ${(e && e.message) || e}`, e)
                    );
            }
        }
        this._pruneDistantVoxelChunks(playerPos);
        // Ein Bau-Ruf (fertig, wartend oder verworfen) hält den Ring wach — auch ein Stück, das auf den Leerlauf oder seinen
        // Faden wartet; die Chunk-Menge regt die Welt selbst.
        this._standMeldet("strom", 1, false, built > 0 || draussen > 0 || wartet > 0);
        this.state._frameBodenWartet = wartet > 0; // das Terrain arbeitet im Faden: die Deko trägt ihren Boden (scatterDeco)
        // DETERMINISMUS-BOGEN P3 — kein BVH-Pump/Watchdog mehr: die Spieler-Kollision
        // liest das Dichtefeld (`_stepCharacter`), das überall definiert ist (auch unter
        // ungebauten Chunks) → der Spieler kann nicht durchfallen, kein Sync-BVH-Anker nötig.
        this._tickFoliageGrowth(); // V18.275 — die Vegetation wächst nach, wenn der Radius wächst
        // V17.1 — die Bau-Zahl dieses Frames zurückgeben, damit der Loop die
        // Klein-Vegetation NUR streut, wenn der Ring sich gesetzt hat (Terrain-
        // Priorität, wie ein Profi-Engine: erst das Gelände, dann die Deko).
        return built;
    }

    // ### Voxel-Edits: 3D-Graben + Aufschütten ###
    // `carveVoxel` nimmt eine Säule heraus, `fillVoxel` vereinigt sie mit dem Boden (die Form des Kerns, gelaende-core
    // `editForm`: Radius r, halbe Höhe r, oben und unten eben) — beide über `_addVoxelEdit`. Der Edit landet in
    // worldMeta.voxelEdits (persistiert), `_terrainDensityAt` trägt ihn (Grube/Schacht/Turm); die betroffenen Chunks werden neu
    // gemesht.
    // `folge` {w, von, n}: der Stempel des Akts, sein Urheber und die Nummer des Edits im Akt (`_editFolge`, die Rutschung
    // `_hangRutscht`) — ohne ihn der Spieler dieser Seite zur Welt-Uhr
    // DAS EBNEN (relief4, `mode` "ebne"): die Säule steht auf der Fläche des Gesetzes an (x, z) — gelaende-core `hoeheHerkunft`
    // ohne Edits (Grund, Erdbau, Gewässer); der Klick nennt nur den Ort. Jede Seite rechnet dieselbe Höhe aus demselben Gesetz.
    _addVoxelEdit(x, y, z, r, mode, folge = null) {
        if (!this.state.worldMeta) return false;
        if (mode === "ebne" && Number.isFinite(x) && Number.isFinite(z))
            y = globalThis.__gelaendeCore.hoeheHerkunft(this._gelaende(), x, z, null).gewaesser;
        if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return false;
        if (!Array.isArray(this.state.worldMeta.voxelEdits)) this.state.worldMeta.voxelEdits = [];
        const edits = this.state.worldMeta.voxelEdits;
        const radius = Math.max(1, Math.min(12, Number(r) || 3.5));
        // y auf das nutzbare Chunk-Höhen-Band (+ Radius-Marge) klemmen: außerhalb liegen keine Dichte-
        // Zellen, der Edit wirkte nicht, triggerte aber leere Skirt-Remeshes. Weit außerhalb (> r+8) →
        // still verworfen. Band-Grenzen aus `_voxelChunkConfig` (eine Quelle).
        const cfg = this._voxelChunkConfig();
        const floorY = this._voxelKachelOy(Math.floor(x / cfg.span), Math.floor(z / cfg.span), cfg); // A169: das Band der Kachel am Ort
        const ceilY = floorY + cfg.dimY * cfg.step;
        const Y_MIN = floorY - radius - 8;
        const Y_MAX = ceilY + radius + 8;
        if (y < Y_MIN || y > Y_MAX) return false;
        const yClamped = Math.max(floorY - radius, Math.min(ceilY + radius, y));
        const art = mode === "fill" || mode === "ebne" || mode === "kegel" ? mode : "carve";
        // DIE STELLE IN DER EINEN FOLGE (mp-folge, gelaende-core `editEinreihen`): der Edit trägt seinen Stempel und Schlüssel und
        // tritt an seine Stelle — auf jeder Seite dieselbe, gleich, wann er ankam
        const F = folge || this._editFolge(null);
        const k = `${F.von}|${String(F.n | 0).padStart(4, "0")}|${art}|${radius}|${x}|${yClamped}|${z}`;
        // der Kegel trägt seine Achse aus dem Ort (`_kegelAchse`, dieselbe Rechnung wie beim Laden und in `bilanzEdits`)
        const newEdit = this._kegelMitAchse({ x, y: yClamped, z, r: radius, mode: art, w: F.w, k });
        // DIE HERKUNFT DES EREIGNISSES (vorlauf2; die Grube am Markt Debaunert 9.12., zwei Edits ohne Urheber): der Edit trägt den
        // Autor seines Akts und dessen Nummer (`AnazhRealm.editHerkunft`) — der Nerv am Setzer nennt einen ohne beim Namen
        const akt = globalThis.__werkAkt || null;
        Object.assign(newEdit, AnazhRealm.editHerkunft(akt, F, (this.state.p2p && this.state.p2p.peerId) || ""));
        const riss = AnazhRealm.editHerkunftHaelt(newEdit, akt);
        if (riss)
            this._bruchMelden(
                `EDIT OHNE AUTOR: ${riss} bei ${x.toFixed(1)} ${z.toFixed(1)} (gelaende-chunks · vorlauf2)`
            );
        // Kein Deckel (K23): jeder Edit bleibt, Main und Worker tragen dieselbe Liste; die Leser fragen je Chunk (die
        // Karte, `_voxelEditKarte`). Bis K23 verdrängte ein FIFO-Deckel (256) still den ersten — nur im Main.
        globalThis.__gelaendeCore.editEinreihen(edits, newEdit, this._voxelEditKarte(), this._editGen);
        this._editWirkt(newEdit, true);
        // Fill unter sich darf den Spieler nicht begraben (sonst steckt er Meter unter der neuen
        // Oberfläche im Fels) → Rettung. Nur fill schließt ein; carve öffnet.
        if (mode !== "carve") this._rescuePlayerFromEditSolid(x, yClamped, z, radius);
        // Persistenz debounced (~1.2 s nach dem letzten Hit): der nächste Stand reicht dem Speicher-Faden die neuen Edits als
        // Anhang. Der Edit liegt schon in `worldMeta.voxelEdits`; jeder andere Save nimmt ihn sofort mit.
        this._scheduleEditSave();
        return true;
    }

    // DIE FOLGE EINES EDITS IM AKT `ctx` (mp-folge): sein Stempel ist die Welt-Uhr des Akts (der Mitspieler: die beim Absender,
    // `ctx.akt.w`; der Spieler: der Beginn seines Programms, `ctx.startTime` — derselbe Takt, zu dem es reist, `dslRun`), sein
    // Urheber die Kennung des Spielers, der ihn schrieb, `n` die Nummer des Edits im Akt — auf jeder Seite dieselben drei
    _editFolge(ctx) {
        const st = this.state;
        const a = ctx && ctx.akt;
        if (ctx) ctx.editN = (ctx.editN | 0) + 1;
        const w = a ? a.w : ctx ? ctx.startTime : st.spielZeit;
        return { w, von: a ? a.von : (st.p2p && st.p2p.peerId) || "", n: ctx ? ctx.editN : 0 };
    }

    // DIE RÜCKNAHME EINES EREIGNISSES (vorlauf2): der Edit mit der Kennung `id` (`AnazhRealm.editKennung`) fällt aus der Geschichte
    // — kein drittes Ereignis (Aufschütten ist eins und hinterließe eine Schüttung über dem Gesetz), danach steht der Boden aus Saat
    // und übriger Geschichte, wie er kalt geladen stünde. Die Liste ist eine neue (Karte, Speicher, Ferne lesen sie ganz neu), die
    // Wirkung geht den Weg des zurückgespielten Stands (`_editWirkt`, der Faden bekommt die ganze Liste), die Tat des Akts
    // (`_tatSchreiben` in `_erdbauAkt`: graben, ebnen) fällt mit ihm. → { ok, edit, tat, edits } oder { ok: false, grund }
    _editZuruecknehmen(id) {
        const wm = this.state.worldMeta;
        const L = wm && Array.isArray(wm.voxelEdits) ? wm.voxelEdits : [];
        const i = L.findIndex((e) => AnazhRealm.editKennung(e) === id);
        if (i < 0) return { ok: false, grund: `kein Edit ${id} in der Geschichte (${L.length} Edits)` };
        const ed = L[i];
        wm.voxelEdits = L.filter((_, j) => j !== i);
        const T = Array.isArray(wm.taten) ? wm.taten : [];
        const tk = T.findIndex((t) => AnazhRealm.editTatGehoert(ed, t));
        const tat = tk < 0 ? null : T[tk];
        if (tat) wm.taten = T.filter((_, j) => j !== tk);
        this._editWirkt(ed, false);
        this._voxelZustandPost({ type: "state-update", delta: { voxelEdits: this._snapshotVoxelEdits() } });
        this._scheduleEditSave();
        return { ok: true, edit: ed, tat, edits: wm.voxelEdits.length };
    }

    // DIE WIRKUNG EINES EDITS (der EINE Reaktiv-Pfad): Faden, Stau, Gras, Neubau, Wasser — für den neuen Edit (`neu`: der Faden
    // bekommt ihn als Anhang, das stehende Netz trägt seine Säule vorläufig) und für jeden, der mit einem zurückgespielten Stand
    // kam oder fiel (`_standRueckspielen`: der Faden bekommt danach die ganze Liste, der Neubau trägt den Boden ohne ihn).
    _editWirkt(ed, neu) {
        // DIE REICHWEITE DES EDITS (gelaende-core `editReich`): so weit ändert seine Form die Dichte — jeder Neubau, jede
        // Wasser-Kappe, jede Weckung unten deckt sie (der Radius allein ließ die Kehle der Vereinigung im Nachbar-Chunk alt).
        const { x, z } = ed;
        const reich = globalThis.__gelaendeCore.editReich(ed);
        this._bodenFeldVerfaellt(x, z, reich); // das Höhenfeld der Wege (Siedlung/bewohner) folgt der Grube
        // Edit-Delta an den Worker: die Generation der berührten Chunks steigt, ihre Antworten im Flug und im Cache
        // fallen; der Pump fordert frisch nach. No-op ohne gespawnten Worker (vor Worldgen).
        this._voxelWorkerNotifyEdit(ed, neu);
        // der Stau der Werke folgt dem Edit, ehe ein Faden die Chunks neu baut (ein Damm hält, ein Schnitt öffnet ihn)
        this._stauFelder();
        // `_remeshVoxelChunksAround` ist der EINZIGE Reaktiv-Pfad: die Chunks bauen neu, das Cell-Feld
        // klassifiziert die neue Lage (Carve unter waterLevel → WATER, Fill → SOLID) — Cells sind DERIVED,
        // kein Hydro-Recompute. Nur die Footprint-Chunks werden grass-dirty (Oberfläche geändert); die
        // Skirt-Nachbarn behalten ihr Gras.
        if (!this.state.grassDirtyChunks) this.state.grassDirtyChunks = new Set();
        const { span } = this._voxelChunkConfig();
        const fcx0 = Math.floor((x - reich) / span);
        const fcx1 = Math.floor((x + reich) / span);
        const fcz0 = Math.floor((z - reich) / span);
        const fcz1 = Math.floor((z + reich) / span);
        for (let fcx = fcx0; fcx <= fcx1; fcx++) {
            for (let fcz = fcz0; fcz <= fcz1; fcz++) this.state.grassDirtyChunks.add(`${fcx},${fcz}`);
        }
        this._remeshVoxelChunksAround(x, z, reich);
        // DER NEUBAU KOMMT AUS DEM FADEN (Lehre 14): Fußabdruck und Saum bauen über den Neubau-Takt (`_tickDirtyVoxelChunks`,
        // nah zuerst), bis dahin trägt das stehende Netz die Säule (`_editGestaltVorlaeufig`) — dasselbe Bild, in dem der
        // Klick fiel. Bis bau-faden baute der Edit seinen Fußabdruck synchron (`_syncRebuildEditFootprint`, 4 Chunks:
        // 215 ms je Bau-Klick im Haupt-Faden, höchstens 374 ms).
        if (neu) this._editGestaltVorlaeufig(ed);
        // Kappen/Quell-Markierungen/Stau-Felder der Region verwerfen — der Spill-Scan muss die FRISCHEN Zellen sehen (ein
        // Fill kann Damm sein, ein Carve ihn öffnen; die Zellen des Neubaus verwirft `_finalizeVoxelChunkBuild` ebenso), und
        // der Lazy-Neubau legt das Level auf das Gesetz der neuen Zellen (`_ensureWaterCALevel`, F3). Bis F3 säte der Edit das Level
        // vorher aus den alten Zellen (`_preSeedWaterCAForEdit`), damit der Automat den Graben sichtbar fülle — sein Dach
        // stand dabei je Spalte auf einer eigenen Höhe neben dem Spiegel (die zweite Fläche).
        this._invalidateWaterCapsAround(x, z, reich);
        // T4a-2 — den Wasser-Automaten in der Carve-Region + 1-Ring WECKEN: die Zellen änderten sich
        // (neuer Raum geöffnet/verfüllt) → das Wasser strömt nach (active-cell, settled danach inaktiv).
        {
            const { span } = this._voxelChunkConfig();
            const minCX = Math.floor((x - reich) / span) - 1;
            const maxCX = Math.floor((x + reich) / span) + 1;
            const minCZ = Math.floor((z - reich) / span) - 1;
            const maxCZ = Math.floor((z + reich) / span) + 1;
            for (let cx = minCX; cx <= maxCX; cx++) for (let cz = minCZ; cz <= maxCZ; cz++) this._wakeWaterCA(cx, cz);
        }
    }

    carveVoxel(x, y, z, r, folge = null) {
        return this._addVoxelEdit(x, y, z, r, "carve", folge);
    }

    fillVoxel(x, y, z, r, folge = null) {
        return this._addVoxelEdit(x, y, z, r, "fill", folge);
    }

    ebneVoxel(x, y, z, r, folge = null) {
        return this._addVoxelEdit(x, y, z, r, "ebne", folge);
    }

    // DER ERDBAU DES SPIELERS (erdbau#1, 27.11.): EIN Weg für Graben und Aufschütten aus Hand und Wort — der DSL-Op (er reist zu
    // den Mitspielern) und seine Antwort: es gilt nur der Edit, den das Feld trägt (`voxel_carved`/`voxel_filled` im Log des
    // Programms); das Aufschütten zahlt sein Material erst danach (`_voxelFillGate` prüft nur). Bis hier buchte jeder Leser blind:
    // unter dem Halt einer Messung („Welt-Akt gehalten: human wollte voxel_carve“, `_messHalt`) grub der Klick nichts, und das
    // Inventar bekam 5× quarz (Radeon 27.11. am Fluss −714/616: Edits 3 → 3, Boden 22,28 → 22,28). → { getan, gate }; ohne
    // Material (`gate.ok` false) läuft kein Op.
    // Das Ebnen (`mode` "ebne", relief4) kostet nichts und gibt nichts: es legt den Boden zurück, wie das Gesetz ihn trägt.
    _erdbauAkt(mode, x, y, z, r) {
        const fill = mode === "fill";
        const gate = fill ? this._voxelFillGate() : { ok: true, free: true };
        if (!gate.ok) return { getan: false, gate };
        const [op, ev] = fill
            ? ["voxel_fill", "voxel_filled"]
            : mode === "ebne"
              ? ["voxel_ebne", "voxel_geebnet"]
              : ["voxel_carve", "voxel_carved"];
        const res = this.dslRun([op, x, y, z, r], { source: "human" });
        const getan = !!res && res.log.some((e) => e.event === ev);
        if (getan && !gate.free) this._consumeAnyMaterial(gate.cost);
        // die Grube ist eine Tat der Hand am Ort (TAT_NARBE.graben): Narbe im Feld, gelesen vom Nexus (`_nexusLesung`) — bis nexus 4
        // grub die Hand, ohne dass die Welt es wusste
        if (getan && mode === "carve") this._tatSchreiben("graben", x, z, { r });
        else if (getan && mode === "ebne") this._tatSchreiben("ebnen", x, z, { r }); // die Gegen-Tat: sie schließt die Grube im Feld
        return { getan, gate };
    }

    // Die Material-Einheiten im Inventar (alle Material-Slots).
    _materialVorrat() {
        const inv = this.state.player && this.state.player.inventory;
        if (!Array.isArray(inv)) return 0;
        let total = 0;
        for (const slot of inv) if (slot && slot.kind === "material") total += slot.count || 0;
        return total;
    }

    // Zieht `n` Material-Einheiten aus dem Inventar (alle Material-Slots, FIFO); false + Inventar
    // unberührt, wenn nicht genug da ist. Irgendein Material — die Voxel-Farbe kommt aus dem Welt-Feld.
    _consumeAnyMaterial(n) {
        const inv = this.state.player && this.state.player.inventory;
        if (!Array.isArray(inv)) return false;
        if (this._materialVorrat() < n) return false;
        let remaining = n;
        for (let i = 0; i < inv.length && remaining > 0; i++) {
            const slot = inv[i];
            if (slot && slot.kind === "material" && slot.count > 0) {
                const take = Math.min(slot.count, remaining);
                slot.count -= take;
                remaining -= take;
                if (slot.count <= 0) inv[i] = null;
            }
        }
        return true;
    }

    // Modus-Gate fürs Aufschütten (Spiegel von `_buildMaterialGate`): pfad = Material-Kreis (graben
    // gibt, aufschütten kostet COST Material); frieden + schöpfer formen frei. Es PRÜFT nur — bezahlt wird nach dem Edit
    // (`_erdbauAkt`).
    _voxelFillGate() {
        const mode = typeof this.getGameMode === "function" ? this.getGameMode() : "frieden";
        if (mode !== "pfad") return { ok: true, free: true };
        const COST = 4;
        if (this._materialVorrat() >= COST) return { ok: true, free: false, cost: COST };
        return { ok: false, reason: "kein Material" };
    }

    // Liegt ein CARVE-Edit in der 3×3-Chunk-Region um (cx,cz)? Nur dort seedet die Flut aus Nachbar-Zellen (`_flutSaat`,
    // im Sync-Bau wie im Worker-Auftrag), damit sie über die Naht läuft; unberührte Chunks bleiben atlas-only.
    _chunkRegionHasCarve(cx, cz) {
        const edits = this._voxelEditsNah(cx, cz);
        if (!edits.length) return false;
        const { span } = this._voxelChunkConfig();
        const loX = (cx - 1) * span,
            hiX = (cx + 2) * span,
            loZ = (cz - 1) * span,
            hiZ = (cz + 2) * span;
        for (let e = 0; e < edits.length; e++) {
            const ed = edits[e];
            if (
                ed &&
                ed.mode !== "fill" &&
                ed.mode !== "kegel" &&
                ed.x >= loX &&
                ed.x <= hiX &&
                ed.z >= loZ &&
                ed.z <= hiZ
            )
                return true;
        }
        return false;
    }

    // Markiert jeden Chunk, den die Reichweite r eines Edits berührt (±`skirt` Chunks), als dirty;
    // `_tickDirtyVoxelChunks` baut sie verteilt (≤1/Frame, nächster zuerst) statt 9 Sync-Rebuilds im
    // selben Frame. Tests drainen per `_drainDirtyVoxelChunks()`. skirt=1 für Density-Edits (Pad+Crop
    // liest 1 Cell in den Nachbarn → sonst Naht); skirt=0 für Architektur (nur Cell-Stempel, keine
    // Density → ~89 % weniger Rebuilds).
    _remeshVoxelChunksAround(x, z, r, skirt = 1) {
        if (!this.state.voxelChunks || this.state.voxelChunks.size === 0) return;
        if (!this.state.dirtyVoxelChunks) this.state.dirtyVoxelChunks = new Set();
        const { span } = this._voxelChunkConfig();
        const minCX = Math.floor((x - r) / span) - skirt;
        const maxCX = Math.floor((x + r) / span) + skirt;
        const minCZ = Math.floor((z - r) / span) - skirt;
        const maxCZ = Math.floor((z + r) / span) + skirt;
        for (let cx = minCX; cx <= maxCX; cx++) {
            for (let cz = minCZ; cz <= maxCZ; cz++) {
                const key = `${cx},${cz}`;
                if (this.state.voxelChunks.has(key)) {
                    this.state.dirtyVoxelChunks.add(key);
                }
            }
        }
    }

    // DIE VORLÄUFIGE GESTALT EINES EDITS (bau-faden): bis der Neubau aus dem Faden kommt, trägt das stehende Netz die Säule
    // des Kerns (gelaende-core `editForm`: Radius r, oben und unten eben bei y ± r) — jede Ecke in ihr rückt auf die Fläche,
    // der sie zugewandt ist: beim Aufschütten die nach oben gewandte auf die Krone, die nach unten gewandte auf den Fuß, beim
    // Graben umgekehrt. Lage und Morph-Ziel gehen in den Satz (`_chunkSatzMarke`), die Boden-Karte rastert die bewegten
    // Dreiecke der gezeichneten Lage neu (`_bodenKarteNaht` ganz): Fuß, Wiese und Streu lesen die Säule ab dem Bild des
    // Klicks, der Körper steht auf dem Gesetz (Lehre 22). Kein Chunk-Stoff entsteht hier; der Neubau ersetzt das Netz. Trägt
    // kein Netz die Krone eines Aufschüttens (keine Ecke in der Säule: der Block auf einem Bau), zeichnet die Säule sich selbst
    // (`_saeuleVorlaeufig`). Liefert die Zahl der Chunks, deren Netz die Säule trägt.
    _editGestaltVorlaeufig(ed) {
        const vc = this.state.voxelChunks;
        // die Kegel-Decke (C56) ist keine Säule: sie hebt um Dezimeter, der Neubau trägt sie ab dem nächsten Netz
        if (!vc || !vc.size || !(ed.r > 0) || ed.mode === "kegel") return 0;
        const { span, step } = this._voxelChunkConfig();
        // das Ebnen legt die Ecken seiner Säule auf die Fläche des Gesetzes (sein y), Graben und Aufschütten an ihren Rand
        const hh = globalThis.__gelaendeCore.editHalbHoch(ed);
        const ebne = ed.mode === "ebne";
        const [y0, y1, rr, fill] = [ed.y - hh, ed.y + hh, ed.r * ed.r, ed.mode === "fill"];
        // die Säule an der Lage A (Ecke v, ihre Normale in N), an Ort und Stelle → die Ecken, die sie bewegte
        const saeule = (A, N) => {
            const bewegt = [];
            for (let v = 0; v < A.length; v += 3) {
                const [dx, y, dz] = [A[v] - ed.x, A[v + 1], A[v + 2] - ed.z];
                if (dx * dx + dz * dz >= rr || !(y > y0 && y < y1)) continue;
                A[v + 1] = ebne ? ed.y : N[v + 1] >= 0 === fill ? y1 : y0;
                bewegt.push(v / 3);
            }
            return bewegt;
        };
        // der Saum der Karte (gelaende-core `bodenKarte`, `rand.bewegt`): die bewegten Ecken und je Dreieck mit einer von ihnen
        // sein Index-Anfang
        const saum = (I, ecken, nV) => {
            const an = new Uint8Array(nV);
            for (const v of ecken) an[v] = 1;
            const randTri = [];
            for (let t = 0; t + 2 < I.length; t += 3) if (an[I[t]] || an[I[t + 1]] || an[I[t + 2]]) randTri.push(t);
            return { rand: ecken, randTri, bewegt: true };
        };
        // die Chunks, deren Netz (samt Saum, ein Schritt) in die Säule reicht
        const [a0, a1] = [Math.floor((ed.x - ed.r - step) / span), Math.floor((ed.x + ed.r + step) / span)];
        const [b0, b1] = [Math.floor((ed.z - ed.r - step) / span), Math.floor((ed.z + ed.r + step) / span)];
        let n = 0;
        for (let cx = a0; cx <= a1; cx++)
            for (let cz = b0; cz <= b1; cz++) {
                const E = vc.get(`${cx},${cz}`);
                if (!E || E.empty || !E.mesh) continue;
                const g = E.mesh.geometry;
                const [P, N, I] = [g.attributes.position.array, g.attributes.normal.array, g.index && g.index.array];
                // die Lage der Karte (der Puffer des Fadens: die Lage selbst oder die gezeichnete samt Naht-Morph des Saums), ehe
                // die Säule das Netz bewegt — ist sie die Lage selbst, bewegt die Säule sie mit dem Netz
                const naht = this._bodenNaht(g, cx, cz, E.lod || 0);
                const L = (naht.lage && naht.lage.ref) || P;
                const bewegtP = saeule(P, N);
                if (!bewegtP.length) continue;
                // das Netz trägt jetzt eine Gestalt, die der Faden nicht kennt: bis sein Neubau kommt, legt der Takt keinen
                // Morph des Fadens an (`_bodenTeilLegen`) — der Neubau trägt eine neue Bau-Nummer und morpht ganz
                E.vorlaeufig = true;
                const Z = g.attributes.aMorphTarget.array;
                const bewegtZ = saeule(Z, N);
                this._chunkSatzMarke("boden", `${cx},${cz}`, ["position", "aMorphTarget"]);
                // die Karte aus der gezeichneten Lage, die Säule darin an Ort und Stelle wie im Netz (streaming.K5: bis hierher
                // eine Kopie der Lage des Fadens je Chunk und Klick, 0,26 MB in der Minute Fahrt — und war die Lage das Netz
                // selbst, verglich die Karte die bewegte Kopie mit der bewegten Lage und sah die Säule nie)
                const nV = P.length / 3;
                const k = this._bodenKarteNaht(
                    g,
                    cx,
                    cz,
                    E.lod || 0,
                    L,
                    "lage",
                    saum(I, L === P ? bewegtP : saeule(L, N), nV)
                );
                // die Karte der Ziele trägt die Säule im Inneren (`bewegt`, w4-b-boden): der Leser im Übergangs-Band rastert sonst
                // nur, was am Saum zog — sie liegt seit dem Einbau (aus dem Faden), ein Neu-Raster der Lage allein ließe sie alt
                const kz =
                    naht.ziel && (E.lod || 0) < 3
                        ? this._bodenKarteNaht(g, cx, cz, E.lod || 0, Z, "ziel", saum(I, bewegtZ, nV))
                        : null;
                [E.surfMap, E.gruenMap, E.surfMapZiel] = [k && k.hoehe, k && k.gruen, kz && kz.hoehe];
                this._streuFussNeu(cx, cz);
                this._wagenSichtKarte(cx, cz);
                n++;
            }
        if (fill) this._saeuleVorlaeufig(ed);
        return n;
    }

    // DIE SÄULE, DIE KEIN NETZ TRÄGT (w4-fall-wackler): ein Aufschütten, in dessen Säule kein Netz eine Ecke hat — der Block
    // auf einem Bau (dem Dachboden, einem Deck), über einem Grund, dessen Platte den Boden darunter schnitt (gelaende-core
    // `erdbauSchnitt`) —, rückt keine Ecke auf die Krone (`_editGestaltVorlaeufig`): bis zum Neubau aus dem Faden zeichnete
    // NICHTS den Block, auf dem der Leib ab dem Takt des Klicks stand (er steht auf dem Gesetz), der Sicht-Boden unter seinem
    // Fuß war blind (`_bodenSichtAt` null, 9–10 Takte bis zur ersten Antwort des Fadens). gate:fall-waechter B2 Dach sah es,
    // wenn die Landung vor dem Neubau kam: „SOHLE 198 m“ in der CI auf 2 Kernen (3 von 4 Läufen), lokal auf einem Kern. Dann
    // zeichnet die Säule sich selbst — die Form des Kerns (`editForm`: Radius r, eben bei y ± r) als Bereich `saeule:<n>` im
    // Boden-Satz, gefärbt wie jeder Boden (`_attachVoxelFieldColors`); ihre Krone ist der gezeichnete Boden des EINEN Lesers
    // (`_bodenSichtAt`), bis jeder Chunk unter ihrem Grundriss neu gebaut ist (der Stand verwirft jede ältere Antwort des
    // Fadens; `_disposeVoxelChunk` nimmt die Säule mit dem letzten). Liefert ihren Schlüssel oder null (das Netz trägt die
    // Krone über der Mitte, kein Chunk liegt unter ihr).
    _saeuleVorlaeufig(ed) {
        const vc = this.state.voxelChunks;
        if (!this.state.scene || !vc) return null;
        const { span, step } = this._voxelChunkConfig();
        const [r, y0, y1] = [ed.r, ed.y - ed.r, ed.y + ed.r];
        if (this._bodenSichtAt(ed.x, ed.z) >= y1 - step / 2) return null;
        const offen = new Set();
        for (let cx = Math.floor((ed.x - r) / span); cx <= Math.floor((ed.x + r) / span); cx++)
            for (let cz = Math.floor((ed.z - r) / span); cz <= Math.floor((ed.z + r) / span); cz++)
                if (vc.has(`${cx},${cz}`)) offen.add(`${cx},${cz}`);
        if (!offen.size) return null;
        const mitte = `${Math.floor(ed.x / span)},${Math.floor(ed.z / span)}`;
        const ck = offen.has(mitte) ? mitte : offen.values().next().value;
        // die Ecken: 0 die Mitte der Krone, je Rand-Schritt k die Krone (1 + k), der Mantel oben (1 + K + k) und unten
        // (1 + 2K + k), der Fuß (1 + 3K + k), 4K + 1 die Mitte des Fußes — die Normale der Krone zeigt nach oben, die des
        // Mantels nach außen, die des Fußes nach unten
        const K = AnazhRealm.SAEULE_ECKEN;
        const nV = 4 * K + 2;
        const [P, N] = [new Float32Array(nV * 3), new Float32Array(nV * 3)];
        const ecke = (i, x, y, z, nx, ny, nz) => {
            [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2]] = [x, y, z, nx, ny, nz];
        };
        ecke(0, ed.x, y1, ed.z, 0, 1, 0);
        ecke(4 * K + 1, ed.x, y0, ed.z, 0, -1, 0);
        for (let k = 0; k < K; k++) {
            const [c, s] = [Math.cos((2 * Math.PI * k) / K), Math.sin((2 * Math.PI * k) / K)];
            const [x, z] = [ed.x + r * c, ed.z + r * s];
            ecke(1 + k, x, y1, z, 0, 1, 0);
            ecke(1 + K + k, x, y1, z, c, 0, s);
            ecke(1 + 2 * K + k, x, y0, z, c, 0, s);
            ecke(1 + 3 * K + k, x, y0, z, 0, -1, 0);
        }
        // je Rand-Schritt das Dreieck der Krone (von oben gegen den Uhrzeiger), das Viereck des Mantels, das Dreieck des Fußes
        const I = new Uint16Array(12 * K);
        for (let k = 0; k < K; k++) {
            const [j, m, f] = [(k + 1) % K, 1 + K, 1 + 2 * K];
            I.set(
                [0, 1 + j, 1 + k, m + k, m + j, f + j, m + k, f + j, f + k, 4 * K + 1, 1 + 3 * K + k, 1 + 3 * K + j],
                12 * k
            );
        }
        const g = new THREE.BufferGeometry();
        const attr = (a, n) => new THREE.Float32BufferAttribute(a, n);
        g.setAttribute("position", attr(P, 3));
        g.setAttribute("normal", attr(N, 3));
        g.setAttribute("aHimmel", attr(new Float32Array(nV).fill(1), 1)); // unter dem Himmel: die Säule trägt keinen Höhlen-Graph
        g.setIndex(new THREE.BufferAttribute(I, 1));
        this._attachVoxelFieldColors(g); // die Farbe des Bodens am Punkt und der Fels-Stoff, wie jeder Bau im Haupt-Faden
        const E = vc.get(ck);
        g.setAttribute("aMorphTarget", attr(new Float32Array(P), 3)); // kein Geomorph: das Ziel ist die Lage
        g.setAttribute("aMorphWeight", attr(new Float32Array(nV).fill(this._morphCode((E && E.lod) || 0, 0)), 1));
        g.setAttribute("aNormalZiel", attr(new Float32Array(N), 3));
        g.setAttribute("aFarbeZiel", attr(new Float32Array(g.attributes.color.array), 3));
        g.setAttribute("aMulde", attr(new Float32Array(nV), 1)); // die Krone ist gebaut, keine Senke des Gesetzes (wetter.K2)
        g.setAttribute("aMoos", attr(new Float32Array(nV), 1)); // frisch geschüttet: kein Moos (B15)
        const S = this.state.saeulenVorlaeufig || (this.state.saeulenVorlaeufig = Object.assign(new Map(), { n: 0 }));
        const key = `saeule:${++S.n}`;
        this._chunkSatzEin("boden", key, g, ck);
        S.set(key, { x: ed.x, z: ed.z, rr: r * r, krone: y1, offen, geom: g });
        return key;
    }

    // Game-Loop-Hook: der Neubau der dirty Chunks über den Worker, NAH ZUERST (Lehre 25). Je Takt gehen die Aufträge der
    // nächsten `DIRTY_IM_FLUG` voraus (billig, der Worker baut sie nacheinander), eingebaut wird höchstens EINER — der
    // nächste fertige (`_finalizeVoxelChunkBuild`, am Dorf 15–60 ms je Chunk). Hat der Strom-Takt in diesem Frame schon
    // einen Chunk eingebaut (`state._bodenEinbau`, seine Ring-Distanz), wartet ein fertiger, der nicht näher liegt, auf
    // den nächsten Frame: zwei Einbauten trägt ein Frame nur für den nächsten Chunk. Bis K69-2 kam je Frame EIN Chunk
    // dran (Manhattan), sein Auftrag allein im Flug, und der Spieler-Chunk baute synchron. Pending/Fail re-dirtyt
    // `_rebuildVoxelChunk` selbst; ohne Worker baut jeder Neubau synchron — dann einer je Frame.
    _tickDirtyVoxelChunks(playerPos) {
        const dirty = this.state.dirtyVoxelChunks;
        if (!dirty || dirty.size === 0) return;
        if (!this.state.voxelChunks || !playerPos) return;
        const { span } = this._voxelChunkConfig();
        const pcx = Math.floor(playerPos.x / span);
        const pcz = Math.floor(playerPos.z / span);
        const reihe = [];
        for (const key of dirty) {
            // Streaming-Prune kann dirty Chunks aus voxelChunks entfernt haben (Spieler ging weg) — Marker stumm verwerfen.
            if (!this.state.voxelChunks.has(key)) {
                dirty.delete(key);
                if (this.state._kachelSpaet) this.state._kachelSpaet.delete(key);
                if (this.state._kachelWartet) this.state._kachelWartet.delete(key);
                continue;
            }
            const comma = key.indexOf(",");
            const cx = parseInt(key.slice(0, comma), 10);
            const cz = parseInt(key.slice(comma + 1), 10);
            const rang = this._bedarfWeg((cx + 0.5) * span, (cz + 0.5) * span);
            reihe.push({ key, cx, cz, d: Math.max(Math.abs(cx - pcx), Math.abs(cz - pcz)), rang });
        }
        const st = this.state;
        // der EINE Rang (w7-rang): die Zeit bis Bedarf, bis hier Chebyshev — eine Kachel, die spät eintrat (`_kachelSpaet`, ihr
        // Netz ist gezeichnet, nur einen Stand alt), baut hinter jeder ohne frisches Netz nach
        const spaet = st._kachelSpaet;
        const hinten = (c) => (spaet && spaet.has(c.key) ? 1 : 0);
        reihe.sort((a, b) => hinten(a) - hinten(b) || a.rang - b.rang);
        const worker = this._voxelFadenTraegt();
        const imFlug = worker ? AnazhRealm.DIRTY_IM_FLUG : 1;
        const strom = st._bodenEinbau; // die Ring-Distanz des Einbaus, den der Strom in diesem Frame schon tat
        let einbau = false;
        const fertig = (c) => {
            const e = this.state.voxelChunks.get(c.key);
            const lod = e && Number.isFinite(e.lod) ? e.lod : 0;
            return !!(st.voxelMeshCache && st.voxelMeshCache.has(`${c.cx},${c.cz},${lod}`));
        };
        // die Plätze im Flug vergibt EIN Gesetz (`flugReihe`): ein fertiger Chunk wartet ohne Platz, wenn der Frame seinen Einbau hat
        const r = AnazhRealm.flugReihe(
            reihe.length,
            imFlug,
            (i) => (einbau || (Number.isFinite(strom) && reihe[i].d >= strom)) && fertig(reihe[i]),
            (i) => {
                const c = reihe[i];
                dirty.delete(c.key);
                this._rebuildVoxelChunk(c.cx, c.cz);
                const W = st._kachelWartet || (st._kachelWartet = new Map()); // der Zeuge der wartenden Kachel (`kachelWartetNerv`)
                if (dirty.has(c.key)) {
                    const n = (W.get(c.key) | 0) + 1;
                    W.set(c.key, n);
                    const nerv = AnazhRealm.kachelWartetNerv(n, c.d, this._voxelChunkConfig().ringRadius);
                    if (nerv) this._bruchMelden(`KACHEL WARTET: ${c.key} ${nerv}`);
                    return;
                }
                W.delete(c.key);
                einbau = true; // eingebaut (oder aufgegeben)
                if (spaet && spaet.has(c.key)) dirty.add(c.key); // spät eingetreten: der Bau zum jetzigen Stand folgt hinten
            }
        );
        // DER NERV DER GESPERRTEN REIHE (`reiheSperrtNerv`, O(1) im gesunden Takt: er sucht nur, wenn kein Auftrag ging und die
        // Reihe nicht zu Ende lief — das Gesetz macht beides zusammen unmöglich)
        let offen = null;
        if (r.flug === 0 && r.i < reihe.length && !(st.voxelMeshPending && st.voxelMeshPending.size)) {
            for (let j = r.i; j < reihe.length && !offen; j++) if (!fertig(reihe[j])) offen = reihe[j].key;
        }
        st._reiheSperrt = offen ? (st._reiheSperrt | 0) + 1 : 0;
        const sperrt = offen && AnazhRealm.reiheSperrtNerv(st._reiheSperrt, r.i, offen);
        if (sperrt) this._bruchMelden(`REIHE SPERRT: ${sperrt}`);
    }

    // Test-Naht: rebuildet ALLE dirty Chunks sofort an der Sync-Stelle „drain" (sonst liefe der Drain
    // headless gegen den async Worker-Pfad und baute nichts). Im Spiel-Pfad NIE gerufen.
    _drainDirtyVoxelChunks() {
        if (!this.state.dirtyVoxelChunks || this.state.dirtyVoxelChunks.size === 0) return 0;
        const keys = [...this.state.dirtyVoxelChunks];
        let built = 0;
        for (const key of keys) {
            this.state.dirtyVoxelChunks.delete(key);
            if (!this.state.voxelChunks || !this.state.voxelChunks.has(key)) continue;
            const comma = key.indexOf(",");
            const cx = parseInt(key.slice(0, comma), 10);
            const cz = parseInt(key.slice(comma + 1), 10);
            if (this._rebuildVoxelChunk(cx, cz, null, { forceSync: "drain" })) built++;
        }
        // V12.0-perf.h — der Rebuild enqueued den Wasser-Iso (deferred); die
        // Test-Naht braucht ihn sofort → die Wasser-Iso-Queue mit-drainen.
        this._drainPendingWaterIso();
        // Welle A — desgleichen das deferred Gras (sonst sehen Tests, die nach
        // dem Drain `voxelChunkGrass` lesen, leere Chunks).
        this._drainPendingGrass();
        return built;
    }

    generateNewWorld({ force = false } = {}) {
        // Cool-Down verhindert Death-Spirals: ohne ihn rief die Selbstanalyse
        // generateNewWorld() im Sekundentakt, während der Spieler durch das
        // gerade gelöschte Terrain fiel.
        const now = this.state.spielZeit;
        if (!force && now - this.state.lastWorldgen < this.state.worldgenCooldown) {
            this.log(
                `generateNewWorld unterdrückt (Cool-Down, noch ${(this.state.worldgenCooldown - (now - this.state.lastWorldgen)).toFixed(1)}s)`,
                "DEBUG"
            );
            return false;
        }
        // Kein Voxel-Flag-Sync: Voxel ist permanent (`worldMeta.voxelTerrain` via `ensureWorldMeta`). Alte
        // Voxel-Chunks bleiben; der Streaming-Ring + `_pruneDistantVoxelChunks` räumen sie.
        this.state.lastWorldgen = now;
        // Der Foundry-Worker startet VOR dem synchronen Worldgen-Block: er lädt Kerne + wärmt die
        // Bibliothek, während Main die Welt rechnet. Billig (Worker + Posts); das Boot-Gate prüft
        // `_ensureAssetFoundry` selbst (foundry-aus → null) — der Aufrufer dupliziert es nicht.
        if (!this._foundry) this._ensureAssetFoundry(); // ihr Boot-Fehler bricht in ihr selbst laut (K22)
        // das Versprechen der Welt: es erfüllt sich, wenn ihre Heimat aus dem Faden steht (Karte hydro-faden)
        return this.generateTerrainWithParameters(this.state.terrainSteepness, this.state.terrainBaseHeight);
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_gelaende_chunks]);

// ===== ATLAS · Gelaende/chunks — Außen-Konstanten =====
// Eintrags-Deckel des Chunk-Mesh-Stores "anazhChunkMesh" (grobes Überlauf-Ventil der Platte im voxel-worker, `platteLege`,
// kein LRU): LOD-0-Chunk ≈ 0.2–0.6 MB → ~600 Einträge halten den Store unter wenigen hundert MB.
AnazhRealm.CHUNK_IDB_MAX = 600;
// (die FORM des Replys trägt keine Hand-Marke mehr: der Stempel der Platte ist der Fingerabdruck der Texte, die ihn bauen —
// gelaende-core `platteStempel`; ändert sich, was der Worker liefert, ändert sich sein Text und mit ihm das Gesetz der Tafel)
// FERN_FARBE (`fernFarbeTeile` im Fern-Faden, linear): das Kronendach des Waldes aus der Ferne = die Studio-Laubfarbe der Arten
// am Ort × `kronenSchatten` (die Krone beschattet sich selbst: die Eiche, Blatt-Grün 0,195, trägt so 0,062 — die
// Satelliten-Bänder geschlossener Laubwald-Kronen im Sommer, grün ~0,05–0,07); die Saison multipliziert der Leser
// (`uSeasonMul`); der Feld-Pass malt neu, wenn die Saison je Kanal um mehr als `saisonDrift` gewandert ist. Das Wasser
// trägt keine Fern-Farbe: es ist der Wasser-Körper des Gesetzes (`_wasserKoerper`, im Ring der Blick des Wassers).
// `memo` = eine Generation des Fern-Farb-Gedächtnisses im Fern-Faden (zwei Generationen tragen > 2 volle Ringe — der Ring mit
// den Kimm-Schalen bis 1 079 km fragt 30 669 Farb-Knoten; mit 12 288 warf er die nahen Schalen hinaus, jeder Umbau rechnete
// ihre Knoten neu, 1 ms je Knoten, A162 platz52).
// `halmSchatten` dasselbe für die Wiese (`WIESEN_GRUND.farbe`): der Bestand der Halme beschattet sich selbst — das Mittel des
// Halms (grün 0,202) trägt aus der Ferne 0,081, die Satelliten-Bänder der Frischwiese im Sommer (grün ~0,07–0,09); der Farbton
// der Ferne bei 8 km fiel damit von 12,7–25,5° auf 2,7–10,2° von der In-Streuung (ferne.K1#2, Genesis, Mittag, swiftshader).
AnazhRealm.FERN_FARBE = Object.freeze({
    kronenSchatten: 0.32,
    halmSchatten: 0.4,
    saisonDrift: 0.05,
    memo: 32768,
});
// DIE QUELLE DER FÄDEN DES GESETZES (`_fadenQuelle`, w28-faden-quelle): der Faden, seine Kerne in der Folge, in der er sie lädt,
// und was er erst lädt, wenn er es braucht (der Name ist sein Schlüssel im Faden) — jede Datei holt der Wirt EINMAL mit `?v=`.
// Der Samen-Baum (samen-core.js, Welle SAMEN) lädt vor jedem Kern: Wald, Wiese und das späte Fachwerk ziehen aus ihm.
AnazhRealm.FADEN_QUELLE = Object.freeze({
    faden: "voxel-worker.js",
    // der Planet vor dem Gelände: das Gelände liest Jahr und Schwere beim Planeten (cores.manifest.json gelaende `liest` planet) —
    // jeder Faden baut die Tafel der Heimat (`ortGesetz`) mit dem ersten Stand; bis einheit5 kam der Planet spät (`spaet.planet`)
    kerne: Object.freeze([
        "vendor/simplex-noise.js",
        "samen-core.js",
        // der Pflanzen-Kern in seinen Familien (cores.manifest.json phyto `scripts`): sie vor phyto-core.js, der ihre Naht schließt
        "phyto-blatt.js",
        "phyto-geruest.js",
        "phyto-wald.js",
        "phyto-wetter.js",
        "phyto-karte.js",
        "phyto-budget.js",
        "phyto-jahr.js",
        "phyto-core.js",
        "planet-core.js",
        "gelaende-core.js",
    ]),
    // (leben · tetrapoda: der Gau-Faden, `_gauFrage` — das Gesetz der Zeit und der Jagd am Feld des Gaus)
    spaet: Object.freeze({
        // die Stoff-Zeile vor dem Fachwerk: sein Technik-Gesetz (TECHNIK) liest T_schmelz beim Namen (schmiede-core `STOFF_GESETZ`)
        schmiede: "schmiede-core.js",
        // die Stadt vor dem Fachwerk: das Haus-Buch liest Rang, Kacheln und Leute beim Namen (stadt-core `stadtKern()`, stadt-core-1)
        stadt: "stadt-core.js",
        // die Flur vor dem Fachwerk: das Haus-Buch liest Zelge, Garten und Erdbau beim Namen (flur-core `flurKern()`, kern-umzug flur)
        flur: "flur-core.js",
        // das Gesetz der Wehr im Stoff (Mauer, Turm, Zaun) vor dem Fachwerk: das Haus-Buch liest es beim Namen (wehr-core `wehrKern()`, kern-umzug wehr)
        wehr: "wehr-core.js",
        // die Flotte vor dem Fachwerk: der Ring der Wende liest den größten Wagen des Orts beim Namen (vehicle-core `wagenFuer`, e37bd035)
        vehicle: "vehicle-core.js",
        // das Haus-Buch in seinen Familien (cores.manifest.json fachwerk `scripts`): je Familie ein Schlüssel `fachwerk-<familie>` vor
        // `fachwerk`, der ihre Naht schließt — der Faden lädt sie in dieser Folge (voxel-worker `fachwerkLaden`)
        "fachwerk-muehle": "fachwerk-muehle.js",
        "fachwerk-sprache": "fachwerk-sprache.js",
        "fachwerk-zeit": "fachwerk-zeit.js",
        "fachwerk-platz": "fachwerk-platz.js",
        fachwerk: "fachwerk-core.js",
        koerper: "koerper-core.js",
        leben: "leben-core.js",
        tetrapoda: "tetrapoda-core.js",
    }),
});
// DIE LESER DES PLANETEN (`_planetAuftrag`, `_planetAnker`): wer den Planet-Faden wecken darf — der Satz „reise“ der Konsole und
// die Frage der Sonne nach dem Ort der Welt (`_sonnenAnkerFragen`). Ein Faden ohne einen von ihnen trägt `geweckt` null.
AnazhRealm.PLANET_LESER = Object.freeze(["Satz", "Sonne", "Bohrung", "Gezeit", "Lage"]);
// Der Neubau der dirty Chunks (`_tickDirtyVoxelChunks`, K69-2): so viele der nächsten gehen je Takt als Auftrag an den
// Worker voraus (er baut sie nacheinander, ~150 ms je Chunk) — eingebaut wird je Takt höchstens EINER, der nächste fertige.
AnazhRealm.DIRTY_IM_FLUG = 3;
// Die Schwelle des Nervs am Stand-Filter (`_fetchOrRequestChunkMesh`; der Bau tritt immer sofort ein, die Zahl hält nichts):
// so viele Bauten einer Kachel kommen in Folge zu spät, bis der Zeuge spricht (Kung & Robinson 1981: k = 3 Wiederholungen).
AnazhRealm.KACHEL_VERWORFEN_FOLGE = 3;
// DER NERV DER KACHEL (A16b-stillstand, still bis zum Bruch, O(1) auf Werten, die der Filter ohnehin rechnet): kommt eine Kachel
// zum KACHEL_VERWORFEN_FOLGE-ten Mal in Folge zu spät, nennt er den Heber — welches Glied des Stands (`_voxelStand` „welt|gen“) stieg.
// → null (still) oder der Satz des Bruchs.
// DER NERV DER WARTENDEN KACHEL (A157, OMEN 16.12. 01:12: 54 Kacheln am Nullpunkt, 130 km vom Auge, standen vorn in der Reihe und
// kamen je Takt nur wieder in den Neubau-Satz — 0 Kacheln/s): kommt dieselbe Kachel KACHEL_WARTET_FOLGE Takte in Folge aus
// `_rebuildVoxelChunk` unverbaut zurück, nennt er, ob sie fern vom Auge steht (Chebyshev `d` über dem Ring R + 1: ein Halter hält ein
// veraltetes Gedächtnis) oder im Ring (die Kachel des Wassers oder der Faden antwortet nicht). Nielsen 1993, Usability Engineering
// Kap. 5.5: 10 s Grenze der Aufmerksamkeit — 600 Takte bei 60 Bildern/s. → null (still) oder der Satz des Bruchs.
AnazhRealm.KACHEL_WARTET_FOLGE = 600;
AnazhRealm.kachelWartetNerv = (n, d, R) => {
    if (n !== AnazhRealm.KACHEL_WARTET_FOLGE) return null;
    const wo =
        d > R + 1
            ? `fern vom Auge (${d} Chunks, Ring ${R + 1}): ein Halter hält ein veraltetes Gedächtnis (_pruneDistantVoxelChunks, gelaende-fern.js)`
            : `im Ring (${d} Chunks): die Kachel des Wassers (_hydroSteht) oder der Faden (_fetchOrRequestChunkMesh) antwortet nicht`;
    return `wartet ${n} Takte in Folge unverbaut — ${wo}`;
};
AnazhRealm.kachelVerworfenNerv = (n, vorher, jetzt) => {
    if (n !== AnazhRealm.KACHEL_VERWORFEN_FOLGE) return null;
    const [w0, g0] = String(vorher).split("|");
    const [w1, g1] = String(jetzt).split("|");
    const heber =
        w0 !== w1
            ? "der Welt-Sync (voxelWorkerStateGen, _voxelWorkerSyncState)"
            : g0 !== g1
              ? "Edit oder Stau im 3×3 (_chunkGenKarte: _stauAn), Erdbau in der Stufe des Chunks (_erdbauGenKarte: _erdbauWirkt)"
              : "der Pegel (_pegelMarke, wasser-hydro _pegelTakt)";
    return `kam ${n}× in Folge zu spät, Stand ${vorher} → ${jetzt} (Schwelle ${AnazhRealm.KACHEL_VERWORFEN_FOLGE}, Kung & Robinson 1981) · Heber: ${heber} · jeder Bau trat ein, die Kachel baut hinten nach`;
};
// (rein) trägt ein Bau ein anderes Gesetz als die Welt von jetzt? Der Teil vor „|“ ist der Welt-Sync (`_voxelStand`): ein Bau aus
// einem anderen Sync ist eine andere Welt (die Form des Ziels, ein neues Erbgut) — nie ein Stand, der nur einen Edit alt ist
AnazhRealm.kachelGesetzAlt = (vorher, jetzt) => String(vorher).split("|")[0] !== String(jetzt).split("|")[0];
// Selbsttest des Nervs: provoziert feuert er, ohne Bruch schweigt er
if (
    !AnazhRealm.kachelGesetzAlt("2|1", "3|1") ||
    AnazhRealm.kachelGesetzAlt("2|6110", "2|6113") ||
    AnazhRealm.kachelVerworfenNerv(3, "2|6110", "2|6113") === null ||
    AnazhRealm.kachelVerworfenNerv(2, "2|6110", "2|6113") !== null ||
    !/Welt-Sync/.test(AnazhRealm.kachelVerworfenNerv(3, "2|1", "3|1"))
)
    throw new Error("kachelVerworfenNerv: Selbsttest bricht");
if (
    !/fern vom Auge/.test(AnazhRealm.kachelWartetNerv(600, 500, 4)) ||
    !/im Ring/.test(AnazhRealm.kachelWartetNerv(600, 2, 4)) ||
    AnazhRealm.kachelWartetNerv(599, 500, 4) !== null
)
    throw new Error("kachelWartetNerv: Selbsttest bricht");
// DIE PLÄTZE IM FLUG (`_tickDirtyVoxelChunks`, A239; Griff und OMEN 18.12.: nach dem Sprung der Uhr standen 12/24 und 39 Kacheln im
// Blick still, 0 Kacheln/s, „Faden 0“): `imFlug` Plätze je Takt gehen an die, die bestellt oder eingebaut werden — wer wartet (sein
// Netz liegt im Cache, der Frame hat seinen Einbau), geht ohne Platz vorbei. Bis hier zählte die Reihe ihre ersten `imFlug` Einträge:
// drei Wartende sperrten jede ungebaute Kachel dahinter. Little 1961 (L = λ·W): ein Platz, der nichts trägt, senkt den Durchsatz λ.
// `wartet(i)` und `bestelle(i)` laufen in Reihe (der Einbau von i ändert `wartet(i+1)`). → { flug: vergebene Plätze, i: gesehene }
AnazhRealm.flugReihe = (n, imFlug, wartet, bestelle) => {
    let flug = 0;
    let i = 0;
    for (; i < n && flug < imFlug; i++) {
        if (wartet(i)) continue;
        flug++;
        bestelle(i);
    }
    return { flug, i };
};
// DER NERV DER GESPERRTEN REIHE (A239, still bis zum Bruch): steht eine ungebaute Kachel in der Reihe, während der Takt keinen Auftrag
// gab und der Faden leer ist, länger als einen Takt (REIHE_SPERRT_TAKTE), nennt er die Wartenden, die den Platz hielten, und den
// Täter. → null (still) oder der Satz des Bruchs.
AnazhRealm.REIHE_SPERRT_TAKTE = 2;
AnazhRealm.reiheSperrtNerv = (n, gesehen, offen) => {
    if (n !== AnazhRealm.REIHE_SPERRT_TAKTE) return null;
    return `Kachel ${offen} ungebaut, der Faden leer, ${n} Takte ohne Auftrag — ${gesehen} wartende Kacheln (Netz im Cache) hielten die Plätze im Flug · Täter: die Zählung der Plätze (_tickDirtyVoxelChunks → flugReihe, gelaende-chunks.js)`;
};
// Selbsttest: drei Wartende vor zwei Ungebauten — das Gesetz bestellt beide; die Mutante (die alte Zählung: jeder gesehene Eintrag
// kostet einen Platz) bestellt keinen, und am zweiten Takt feuert der Nerv; ohne Bruch schweigt er
{
    const wartet = (i) => i < 3;
    const best = [];
    const r = AnazhRealm.flugReihe(5, 3, wartet, (i) => best.push(i));
    const alt = (n, imFlug) => {
        let flug = 0;
        let i = 0;
        for (; i < n && i < imFlug; i++) if (!wartet(i)) flug++;
        return { flug, i };
    };
    const m = alt(5, 3);
    const sperrt = (x, n) => (x.flug === 0 && x.i < 5 ? AnazhRealm.reiheSperrtNerv(n, x.i, "3,0") : null);
    if (
        best.join() !== "3,4" ||
        r.flug !== 2 ||
        sperrt(r, 2) !== null ||
        !/hielten die Plätze/.test(sperrt(m, 2)) ||
        sperrt(m, 1) !== null
    )
        throw new Error("flugReihe/reiheSperrtNerv: Selbsttest bricht");
}
// DIE TEILUNG DER SCHALE 0 IST EINE FUNKTION IHRES SCHLÜSSELS (A239; `_fernRingTeilung`, gelaende-fern.js): `key` = Maske|Lage
// jetzt, `bestellt` der Schlüssel des letzten Auftrags, `geteilt` [Maske, Lage] der letzten Antwort. → „still“ (nicht bereit oder im
// Flug) · „bestelle“ (zum Schlüssel ging kein Auftrag) · „steht“ (die Teilung trägt ihn) · „fehlt“ (bestellt, gelandet, nicht
// geteilt: der Auftrag ging verloren — der Bruch). Losasso & Hoppe 2004 (Geometry Clipmaps): jede Ebene trägt ihre Lage im selben Bild.
AnazhRealm.teilungLage = (ready, flug, bestellt, geteilt, key) => {
    if (!ready || flug) return "still";
    if (bestellt !== key) return "bestelle";
    return geteilt && `${geteilt[0]}|${geteilt[1]}` === key ? "steht" : "fehlt";
};
// DER NERV DER FEHLENDEN TEILUNG (still bis zum Bruch): ein bereiter Ring ohne Teilung zu seinem Schlüssel bei leerem Flug, länger
// als einen Takt (TEILUNG_FEHLT_TAKTE) → der Satz des Bruchs mit Schlüssel und Stand der Teilung, sonst null
AnazhRealm.TEILUNG_FEHLT_TAKTE = 2;
AnazhRealm.teilungFehltNerv = (n, key, geteilt) => {
    if (n !== AnazhRealm.TEILUNG_FEHLT_TAKTE) return null;
    return `HORIZONT: der Ring steht ${n} Takte ohne Teilung zum Schlüssel ${key} (geteilt ${geteilt ? geteilt.join("|") : "nie"}), kein Auftrag fliegt · Täter: die Bestellung der Teilung (_fernRingTeilung, gelaende-fern.js)`;
};
// Selbsttest: ein verworfener Flug — das Gesetz (der Schlüssel fällt) bestellt neu und der Nerv schweigt; die Mutante (der Schlüssel
// bleibt stehen) bestellt nie, und am zweiten Takt feuert der Nerv; ohne Bruch schweigt er
{
    const lauf = (verwirft) => {
        const T = { flug: false, bestellt: null, geteilt: [3, 7], n: 0, auftraege: 0, bruch: null };
        const key = "3|8";
        for (let t = 0; t < 4; t++) {
            const lage = AnazhRealm.teilungLage(true, T.flug, T.bestellt, T.geteilt, key);
            T.n = lage === "fehlt" ? T.n + 1 : 0;
            T.bruch = T.bruch || AnazhRealm.teilungFehltNerv(T.n, key, T.geteilt);
            if (lage !== "bestelle") continue;
            T.bestellt = key;
            T.auftraege++;
            if (T.auftraege === 1)
                T.bestellt = verwirft ? null : key; // der erste Flug wird verworfen
            else T.geteilt = [3, 8];
        }
        return T;
    };
    const neu = lauf(true);
    const alt = lauf(false);
    if (
        neu.auftraege !== 2 ||
        neu.bruch !== null ||
        neu.geteilt.join() !== "3,8" ||
        alt.auftraege !== 1 ||
        !/ohne Teilung zum Schlüssel 3\|8/.test(alt.bruch) ||
        AnazhRealm.teilungFehltNerv(1, "3|8", null) !== null ||
        AnazhRealm.teilungLage(true, true, null, null, "3|8") !== "still"
    )
        throw new Error("teilungLage/teilungFehltNerv: Selbsttest bricht");
}
// DER RING IST EINE FUNKTION SEINER EDIT-LISTE (A239, Meister-Welt 18.12. 04:37: nach einer neuen Liste — Reise, Rücknahme,
// Erdung — bestellte der ganze Ring sich bei JEDEM Ganz-Stehen neu, 37 Generationen in 27 s, „boden 13056 offen“ in 3 von 3
// Bildern): die volle Bestellung rechnet den Ring mit der Liste, die jetzt gilt, also TRÄGT sie deren Stand (`ringEditStand`);
// bis hier schrieb ihn nur die Deck-Wache am ganzen Ring, und die Edit-Wache davor warf ihn im selben Takt wieder weg.
// Michie 1968 (Nature 218, „Memo functions“): derselbe Schlüssel rechnet 0-mal neu — Band: je Liste höchstens EINE volle Bestellung.
AnazhRealm.ringEditStand = (ed) => ({
    feldEdits: ed,
    feldEditsN: Array.isArray(ed) ? ed.length : 0,
    feldEin: ed && ed.einLog ? ed.einLog.length : 0,
});
// der Schlüssel des Stands ist der INHALT der Liste, nie ihre Identität: die Reise heim legt die Liste der Welt neu an (dieselben
// 21 Edits, ein neues Feld) — gleich ist sie, wenn jeder Edit Feld für Feld gleich ist
AnazhRealm.editGleich = (a, b) => {
    if (a === b) return true;
    if (!a || !b) return false;
    const ka = Object.keys(a);
    if (ka.length !== Object.keys(b).length) return false;
    return ka.every(
        (k) => a[k] === b[k] || (typeof a[k] === "object" && JSON.stringify(a[k]) === JSON.stringify(b[k]))
    );
};
AnazhRealm.editsGleich = (a, b) =>
    a === b ||
    (Array.isArray(a) &&
        Array.isArray(b) &&
        a.length === b.length &&
        a.every((e, i) => AnazhRealm.editGleich(e, b[i])));
// die Lage der Edit-Wache (`_fernRingUmEdits`): "steht" (Liste und Stand gleich) · "gleich" (eine neue Liste mit demselben
// Inhalt: nur die Identität zieht nach, kein Punkt rechnet neu) · "ganz" (eine Liste mit anderem Inhalt oder ein Edit vor dem
// Stand: der Ring rechnet neu) · "anschluss" (die Liste wuchs: nur die Ecken der neuen Edits)
AnazhRealm.ringEditLage = (feldEdits, ed, von, bis) => {
    if (feldEdits === ed && von === bis) return "steht";
    if (feldEdits && feldEdits !== ed && AnazhRealm.editsGleich(feldEdits, ed)) return "gleich";
    return (feldEdits && feldEdits !== ed) || bis < von ? "ganz" : "anschluss";
};
// DER NERV DES PENDELS (still bis zum Bruch): `n` zählt die Takte in Folge, in denen der Ring ganz stand und im selben Takt neu
// bestellt wurde; ab RING_PENDEL (Michie: ein Schlüssel, eine Rechnung — die zweite ist der Bruch) → der Satz, sonst null
AnazhRealm.RING_PENDEL = 2;
AnazhRealm.ringPendel = (n, neuBestellt) => (neuBestellt ? n + 1 : 0);
AnazhRealm.ringPendeltNerv = (n, gen, edN) => {
    if (n !== AnazhRealm.RING_PENDEL) return null;
    return `HORIZONT: der Fern-Ring stand ${n}-mal in Folge ganz und fiel im selben Takt neu (gen ${gen}, ${edN} Edits) — die volle Bestellung trug den Edit-Stand nicht, die Edit-Wache warf sie wieder weg · Täter: stamm/gelaende-fern.js (_fernRingNeuBestellen, _fernRingUmEdits)`;
};
// Selbsttest: die Reise heim (gleicher Inhalt, neues Feld) bestellt 0-mal; die Erdung (anderer Inhalt) bestellt EINMAL, und der
// Nerv schweigt; die Mutante (die Bestellung trägt den Stand nicht) bestellt bei jedem Ganz-Stehen neu, am zweiten feuert der Nerv
{
    const lauf = (traegt, y) => {
        const ed = [{ x: 0, y, z: 0, mode: "carve", w: [1, 2] }];
        const fr = { ...AnazhRealm.ringEditStand([{ x: 0, y: 0, z: 0, mode: "carve", w: [1, 2] }]) };
        Object.assign(fr, { gen: 0, pendel: 0, bruch: null, bestellt: 0 });
        for (let t = 0; t < 4; t++) {
            const gen = fr.gen;
            const lage = AnazhRealm.ringEditLage(fr.feldEdits, ed, ed.length, ed.length);
            if (lage === "gleich") Object.assign(fr, AnazhRealm.ringEditStand(ed));
            if (lage === "ganz") {
                fr.gen++;
                fr.bestellt++;
                if (traegt) Object.assign(fr, AnazhRealm.ringEditStand(ed));
            }
            fr.pendel = AnazhRealm.ringPendel(fr.pendel, fr.gen !== gen);
            fr.bruch = fr.bruch || AnazhRealm.ringPendeltNerv(fr.pendel, fr.gen, ed.length);
        }
        return fr;
    };
    const heim = lauf(true, 0); // die Reise heim: derselbe Inhalt, ein neues Feld
    const neu = lauf(true, 3); // die Erdung: dieselben Edits auf neuem Grund
    const alt = lauf(false, 3);
    if (
        heim.bestellt !== 0 ||
        heim.bruch !== null ||
        neu.bestellt !== 1 ||
        neu.bruch !== null ||
        alt.bestellt !== 4 ||
        !/2-mal in Folge ganz/.test(alt.bruch) ||
        AnazhRealm.ringEditLage(undefined, [], 0, 0) !== "anschluss" ||
        AnazhRealm.ringPendeltNerv(1, 1, 0) !== null
    )
        throw new Error("ringEditStand/ringPendeltNerv: Selbsttest bricht");
}
// DER NERV DER MITTE (A162; Radeon 17.12.: nach `reise 46 11` → `reise heim` stand die Welt ohne Boden, Chunk 0,0 fehlte, der Strom
// wartete still): fehlt die Zelle unter dem Spieler MITTE_FEHLT_MS, nennt er, wer das Warten hält — kein Faden, der Faden ohne den
// Stand der Welt (`_voxelFadenTraegt`), ihr Auftrag im Faden ohne Antwort (`voxelMeshPending`) oder das volle Fenster. Nielsen 1993,
// Usability Engineering Kap. 5.5: 10 s Grenze der Aufmerksamkeit. → null (still) oder der Satz des Bruchs.
AnazhRealm.MITTE_FEHLT_MS = 10000;
AnazhRealm.bodenMitteNerv = (ms, z) => {
    if (!(ms >= AnazhRealm.MITTE_FEHLT_MS)) return null;
    const halter = !z.faden
        ? "kein Voxel-Faden steht (state.voxelWorker)"
        : !z.traegt
          ? "der Faden trägt den Stand der Welt nicht (voxelWorkerWorldgenSynced false: _worldgenComputeAndBuildHydrosphere wartet auf Heimat oder Genesis-Plan)"
          : z.imFlug
            ? `ihr Netz liegt im Faden ohne Antwort (voxelMeshPending ${z.flug}, Faden-Aufträge offen ${z.offen}: _fetchOrRequestChunkMesh)`
            : z.flug >= AnazhRealm.BODEN_IM_FLUG
              ? `das Fenster ist voll (${z.flug} Netze im Flug, BODEN_IM_FLUG ${AnazhRealm.BODEN_IM_FLUG})`
              : "der Strom verlangt sie nicht (Ring, Kappe oder Ladeschirm)";
    return `fehlt seit ${(ms / 1000).toFixed(1)} s (Schwelle ${AnazhRealm.MITTE_FEHLT_MS / 1000} s, Nielsen 1993) — ${halter}`;
};
if (
    AnazhRealm.bodenMitteNerv(9999, { faden: true, traegt: false }) !== null ||
    !/Stand der Welt/.test(AnazhRealm.bodenMitteNerv(10000, { faden: true, traegt: false })) ||
    !/ohne Antwort/.test(
        AnazhRealm.bodenMitteNerv(12000, { faden: true, traegt: true, imFlug: true, flug: 1, offen: 3 })
    )
)
    throw new Error("bodenMitteNerv: Selbsttest bricht");
// Das Fenster des Boden-Strom (`_tickVoxelChunkStreaming`, w14-strom-tempo): so viele Netze im Flug (`voxelMeshPending`, mit
// dem Neubau-Takt) hält der Strom außerhalb des Ladeschirms höchstens — der Faden baut FIFO, das Fenster hält seine Reihe frisch.
AnazhRealm.BODEN_IM_FLUG = 4;
// DIE VORLÄUFIGE SÄULE (`_saeuleVorlaeufig`): so viele Ecken trägt ihr Rand — die Kante des Vielecks liegt bei r = 3,5 m höchstens
// r · (1 − cos(π / 16)) = 7 cm innerhalb des Kreises, dessen Krone der Boden-Leser liest. Wirts-Auflösung.
AnazhRealm.SAEULE_ECKEN = 16;
// DAS WACHSTUM ÜBER BUDGET (`_tickFoliageGrowth`, Lehre 13): je WUCHS_DROSSEL_MS wächst EIN Chunk (der nächste) —
// das Budget drosselt das Tempo, nie die Existenz (dieselbe Garantie wie der Bau über Budget, `_handBauErlaubt`).
AnazhRealm.WUCHS_DROSSEL_MS = 250;
// (P3: SOFT_FLOOR_REST_OFFSET + PLAYER_CHUNK_STALL_MS entfallen — der „weiche Boden"
// + der Sync-BVH-Watchdog sind weg; der Feld-Controller erdet den Spieler direkt aus
// dem Dichtefeld, das überall definiert ist, auch unter ungebauten Chunks.)

// Schrittweite der Zentral-Differenzen im Feld-Gradient (`_fieldGradient`/`_fieldResolveSphere`):
// ≈ halbe Voxel-Schrittweite (eps ≈ λ/2 der Roughness) — fein genug für die echte Normale, grob
// genug gegen Hochfrequenz-Zittern.
AnazhRealm.FIELD_GRAD_EPS = 0.6;

// Max Auswurf-Iterationen pro Kugel (collide-and-slide): typisch 0–2 (flache Penetration), 4 tragen
// auch eine tiefere robust an die Oberfläche; der gesweepte Schritt hält sie radius-beschränkt.
AnazhRealm.FIELD_RESOLVE_ITERS = 4;

// DIE HERKUNFT EINES EDITS (vorlauf2; Grube am Markt Debaunert 9.12. 08:33–08:41: zwei Edits r 3,5 ohne Urheber, niemand konnte den
// Bruch zurückgeben). Jedes Ereignis der Geschichte des Bodens trägt, wer es schrieb, und den Akt, in dem es fiel — CoreProtect
// (Rollback je u:<user> t:<time>, Radius 10 Blöcke als Vorgabe; docs.coreprotect.net/commands): die Rücknahme braucht den Urheber
// jeder Änderung, Soll 100 %. Rein: (Akt der Tür `__werkAkt` | null, Folge {w, von, n}, eigene Kennung) → { autor, akt }
//   · die Rutschung des Hangs (`von` „hang:…“, gelaende-boden `_hangRutscht`) ist das Gesetz, kein Akt;
//   · der Edit eines Mitspielers (`von` ≠ die eigene Kennung) gehört ihm, auch im Fenster eines Akts;
//   · im Akt der Werkbank sein Autor (x-autor bzw. WERKBANK_AUTOR) und seine Nummer; sonst die Hand des Spielers.
AnazhRealm.editHerkunft = function (akt, folge, eigen) {
    const von = (folge && folge.von) || "";
    if (von.startsWith("hang:")) return { autor: "gesetz", akt: 0 };
    if (von && von !== eigen) return { autor: `mitspieler:${von}`, akt: 0 };
    if (akt && akt.autor) return { autor: String(akt.autor), akt: Number(akt.nr) | 0 };
    return { autor: "spieler", akt: 0 };
};
// die Herkunft eines Edits, der ohne sie ankam (ein Stand von vor 9.12., ein Edit, den eine Sitzung vor der Herkunft setzte): beim
// Namen, nie still die Hand des Spielers (`_weltMetaHeil`, platz4)
AnazhRealm.EDIT_HERKUNFT_VOR = Object.freeze({ autor: "vor 9.12.", akt: 0 });
// DER NERV AM SETZER (die Ratsche, O(1) am gesetzten Edit): "" oder der Riss — ein Edit ohne Autor, ohne ganze Akt-Nummer, oder im
// Akt der Werkbank einer, der nicht dessen Autor und Nummer trägt (Schwelle aus der Quelle: 0 Edits ohne Urheber)
AnazhRealm.editHerkunftHaelt = function (ed, akt) {
    if (!ed || typeof ed.autor !== "string" || !ed.autor) return "kein Autor";
    if (!Number.isInteger(ed.akt) || ed.akt < 0) return `Autor ${ed.autor} ohne Akt-Nummer (${ed.akt})`;
    const fremd = ed.autor === "gesetz" || ed.autor.startsWith("mitspieler:");
    if (akt && akt.autor && !fremd && (ed.autor !== String(akt.autor) || ed.akt !== (Number(akt.nr) | 0)))
        return `im Akt ${akt.nr} von ${akt.autor} trägt er ${ed.autor} · ${ed.akt}`;
    return "";
};
// DIE KENNUNG EINES EDITS: FNV-1a (32 Bit, 8 Hex) über x, y, z, r und Art — die Zahlen, die der Speicher verlustfrei trägt
// (Float64, speicher-faden), also dieselbe Kennung vor und nach einem Laden; zwei Edits an derselben Stelle trennt ihr y
AnazhRealm.editKennung = function (ed) {
    const s = `${ed.x}|${ed.y}|${ed.z}|${ed.r}|${ed.mode}`;
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    return (h >>> 0).toString(16).padStart(8, "0");
};
// die Tat, die derselbe Akt neben den Edit schrieb (`_erdbauAkt` → `_tatSchreiben`, x/z auf 1 cm gerundet): graben zum Graben,
// ebnen zum Ebnen, gleicher Radius
AnazhRealm.editTatGehoert = function (ed, t) {
    const tat = { carve: "graben", ebne: "ebnen" }[ed.mode];
    return (
        !!tat && !!t && t.tat === tat && t.r === ed.r && Math.abs(t.x - ed.x) < 0.006 && Math.abs(t.z - ed.z) < 0.006
    );
};
// DER SELBSTTEST (rein, Millisekunden): der Akt der Werkbank, die Hand, der Hang und der Mitspieler tragen je ihren Urheber, der Nerv
// schweigt an ihnen und feuert an der Provokation (ohne Autor, fremde Nummer im Akt); die Kennung ist stabil und trennt y; die Tat
// gehört nur zu ihrem Edit. `herkunft` tauscht das Gesetz (die Mutanten). → [Fehler]
AnazhRealm._editHerkunftSelbsttest = function (herkunft = AnazhRealm.editHerkunft) {
    const f = [];
    const H = AnazhRealm.editHerkunftHaelt;
    const akt = { nr: 712, autor: "praesenz3", was: "erdbau graben" };
    const ed = (a, folge) => ({ x: -1167.981576005812, y: 134.5, z: -645.4060784313724, r: 3.5, mode: "carve", ...herkunft(a, folge, "ich") }); // prettier-ignore
    const fall = [
        ["Akt der Werkbank", ed(akt, { von: "ich" }), akt, "praesenz3", 712],
        ["Hand des Spielers", ed(null, { von: "ich" }), null, "spieler", 0],
        ["Hang im Akt", ed(akt, { von: "hang:3,4" }), akt, "gesetz", 0],
        ["Mitspieler im Akt", ed(akt, { von: "peer9" }), akt, "mitspieler:peer9", 0],
    ];
    for (const [n, e, a, autor, nr] of fall) {
        if (e.autor !== autor || e.akt !== nr) f.push(`${n}: ${e.autor} · ${e.akt} (Soll ${autor} · ${nr})`);
        if (H(e, a)) f.push(`${n}: der Nerv feuerte am Gesetz — ${H(e, a)}`);
    }
    if (!H({ x: 0, y: 0, z: 0, r: 3.5, mode: "carve" }, null)) f.push("der Nerv schwieg am Edit ohne Autor");
    if (!H({ autor: "spieler", akt: 0 }, akt)) f.push("der Nerv schwieg am Edit der Hand im Akt 712");
    const K = AnazhRealm.editKennung;
    const a = { x: -1167.981576005812, y: 134.51373490887497, z: -645.4060784313724, r: 3.5, mode: "carve" };
    const b = { ...a, y: 134.50724392806356 };
    if (!/^[0-9a-f]{8}$/.test(K(a)) || K(a) !== K({ ...a, autor: "x", akt: 3 }) || K(a) === K(b))
        f.push(`die Kennung: ${K(a)} ${K(b)}`);
    const t = { tat: "graben", x: -1167.98, z: -645.41, h: 87.79, r: 3.5 };
    if (
        !AnazhRealm.editTatGehoert(a, t) ||
        AnazhRealm.editTatGehoert({ ...a, mode: "fill" }, t) ||
        AnazhRealm.editTatGehoert({ ...a, r: 5 }, t)
    )
        f.push("die Tat des Edits");
    return f;
};
// die Mutanten: ohne Akt (jeder Edit der Hand) und ohne Gesetz des Hangs bestehen den Selbsttest nicht → [Fehler]
AnazhRealm._editHerkunftMutanten = function () {
    const f = [];
    if (!AnazhRealm._editHerkunftSelbsttest(() => ({ autor: "spieler", akt: 0 })).length)
        f.push("Mutante „ohne Akt“ bestand");
    if (
        !AnazhRealm._editHerkunftSelbsttest((a) => (a ? { autor: a.autor, akt: a.nr } : { autor: "spieler", akt: 0 }))
            .length
    )
        f.push("Mutante „ohne Hang und Mitspieler“ bestand");
    return f;
};
