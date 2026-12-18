class AnazhRealm_dirigent_ankunft {
    // ===== ATLAS · Dirigent/ankunft — init · das erste Weltbild · Ladeschirm · der Boot =====
    async init() {
        this._ladeMarke("quelle"); // die Seite trägt ihre Skripte: geholt und ausgewertet (das erste Glied des Ladens)
        this.log(`Initialisiere Anazh Realm V${AnazhRealm.VERSION}... Ewigkeit erwacht!`, "INFO");
        // DIE QUELLE DER FÄDEN DES GESETZES kommt mit der Seite (w28-faden-quelle) und als erste Frage an den Faden der Quelle: ihre
        // Adresse steht, wenn die Weltgen den Voxel-Faden ruft (`_getVoxelWorker`); ein Abruf, der fällt, bricht beim Namen
        if (typeof Worker !== "undefined") this._fadenQuelle();
        // DIE STUDIO-FÄDEN KOMMEN MIT DER SEITE (B3a): ihre Kerne sind statisch (`?v=`), nichts in ihnen wartet auf die Welt —
        // sie starten, während der Wirt Spielstand, Gerät und Renderer holt, und das Buch liegt bereit, wenn er steht
        // (`_foundryWirtSteht`). Bis B3a gebar sie erst `generateNewWorld` (Radeon kalt 2,55 s nach der Navigation).
        this._ensureAssetFoundry(true); // ihr Boot-Fehler bricht in ihr selbst laut (K22)
        this._startDorfAmBuch(); // der erste Wartende am Buch: der Export des fälligen Start-Dorfs (B5)
        // Versions-Anzeige (title + .version) aus `AnazhRealm.VERSION` — EIN Wahrheits-Ort, kein
        // hartkodierter String in index.html.
        const versionLabel = `v${AnazhRealm.VERSION}`;
        if (typeof document !== "undefined") {
            try {
                document.title = this._t("kern.seitentitel", { version: versionLabel });
                const versionSpan = document.querySelector(".version");
                if (versionSpan) versionSpan.textContent = versionLabel;
            } catch (e) {
                this.log(`Versions-DOM-Sync-Fehler: ${e.message}`, "WARN");
            }
        }
        // Boot-Eichung: speed/sprintSpeed/jumpPower aus DENSELBEN Kern-Koeffizienten, die
        // recomputePlayerStats später mit den Seelen-Tags füllt — kein zweiter Zahlensatz; die
        // Konstruktor-Werte sind Null-Sentinels (kalter Kern → der Spieler steht sichtbar). try-Wand: der
        // Boot stirbt nie an der Eichung (_kernPflichtWand meldet). hang.maxSlopeY hat keinen State-Seed —
        // seine Leser lesen _bewegungsBlock (fail-closed).
        try {
            const KS = AnazhRealm._bewegungsKoeff("speed");
            const KJ = AnazhRealm._bewegungsKoeff("jumpPower");
            this.state.speed = KS.base + KS.leicht;
            this.state.sprintSpeed = this.state.speed * AnazhRealm._sprintMulGesetz();
            this.state.jumpPower = KJ.base + KJ.leicht;
        } catch (_e) {}
        // Welle 6.C3 — Keybindings VOR allen DOM-Listenern laden. State muss
        // existieren bevor das Settings-Panel rendert (sonst zeigt es leer).
        this.state.keybindings = this._loadKeybindings();
        this.state.padBelegung = this._loadKeybindings(true);
        this.state.keybindRebind = null;
        // Revozierte Schlüssel aus dem globalen localStorage: ein Artefakt mit revoziertem Schlüssel irgendwo
        // in seiner Herkunftskette fällt beim Laden weg. Global, NIE im Welt-Snapshot
        // (SOVEREIGN_STATE.excludedStateKeys); VOR den Welt-Ladern laden, damit sie sieben können.
        this.state.revokedKeys = this._loadRevokedKeys();
        // W14 Phase 2 — signierte Welt-Manifeste aus dem globalen localStorage.
        this.state.signedWorlds = this._loadSignedWorlds();
        // W14 Phase 3 — empfangene (importierte) Welt-Manifeste.
        this.state.customWorlds = this._loadCustomWorlds();
        this.grokInitDOM();
        this.symphonyInitDOM();
        this.initStatusPanel();
        this.playerSoulInitDOM();
        this.cameraModeInitDOM();
        this.gameModeInitDOM();
        // Welle 6.H Phase 2E V2 — proaktive-Sprache-Toggle aufsetzen.
        this.creatureSpeechInitDOM();
        // V8.37 — Einstellungen-Sektionen faltbar machen.
        this._initCollapsibleSettings();
        // Welle 6.X.4 F1 — Begleiter-Name + Avatar-Name laden + binden.
        this.identityInitDOM();
        // W13 Phase 1 — Vibe-Pass-Sektion verkabeln (Render folgt mit
        // _ensureVibePass nach ensureWorldMeta).
        this.vibePassInitDOM();
        // Welle 6.X.4 D2 — Drei Schieber (Master / Pings / Render-Ring).
        this.slidersInitDOM();
        this.keybindingsInitDOM();
        this.inventoryInitDOM();
        this.creatureDrawerInitDOM();
        // W14 Phase 1 — Bibliothek-Drawer rendern (Welt-Registry browsbar).
        this.libraryInitDOM();
        // KI-Übersetzer Phase 1 — die Übersetzer-Sektion verkabeln.
        this.translatorInitDOM();
        // W15 Phase 1 — die Auto-Vendor-Sektion („Welt andocken") verkabeln.
        this.vendorInitDOM();
        // W16 Phase 1 — die „Welt vom Mitspieler holen"-Sektion verkabeln.
        this.meshWorldInitDOM();
        // Ring 6.5 — Hotbar im DOM rendern. Wird hier einmal aufgesetzt;
        // setHotbarSlot löst ein Re-Render aus.
        this._renderHotbarDOM();
        // Die Werkstatt (Liste, Steckbrief, Vorschau) baut, wer sie zeigt: der Vorbau der Bedienung (`_uiVorbau`) oder ihr
        // Öffner (`_workshopHandleDrawerChange`) — nie der Init unter dem Ladeschirm (w16-lade-atem: headless kalt 124 ms, und der
        // Steckbrief des Default-Bauplans ließ die Eiche wachsen).
        this._updateBuildModeHud();
        this.initTopbar();
        this.initConsoleDOM();
        // V8.00 — Resize-Handles für Konsole + alle Drawer (idempotent).
        this.installResizeHandles();
        // Schicht 2 — LLM-Persistenz aus localStorage holen + UI verkabeln.
        this.llmLoadPersisted();
        this.initLlmUI();
        // Ring 11 V1 — P2P-Persistenz aus localStorage + UI-Verkabelung.
        // Auto-Connect erst nach ensureWorldMeta (sonst hätten wir keine
        // worldId als default-Raum).
        this.p2pLoadPersisted();
        this.initP2PUI();
        const weltVerbunden = await this._weltVorlauf();
        this._ladeMarke("stand");
        // Welle 3 F — Welt-Info-Sektion im Welt-Drawer.
        this.initWorldInfoUI();
        // Ring 9 — Welt-Tor Drei-Wahl-Dialog beim Import.
        this.initWeltTorUI();
        // Ring 10 — Welt-Fusion-Dialog.
        this.initWorldFusionUI();

        const canvas = document.getElementById("world-canvas");
        if (!canvas) {
            this.log("Canvas fehlt – Ewigkeit unsichtbar!", "ERROR");
            return;
        }
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // ColorManagement an: sRGB-Farben werden intern linear gerechnet. Canvas-Texturen
        // (`_buildVibePassSprite`, `_creatureAuraTextureCache`, `_buildAuraGradient`) sind SRGBColorSpace
        // getaggt; die gradientMap (Toon-LUT) bleibt LinearSRGBColorSpace — Helligkeit, keine Farbe.
        if (typeof THREE !== "undefined" && THREE.ColorManagement) {
            THREE.ColorManagement.enabled = true;
        }
        // WebGPU ist Pflicht: NodeMaterials rendern ausschließlich auf WebGPURenderer (WebGL-Fallback =
        // schwarze Welt). Ohne WebGPU → klare Meldung statt stiller leerer Welt.
        if (typeof navigator === "undefined" || !navigator.gpu) {
            const msg =
                "AnazhRealm braucht WebGPU. Browser bitte aktualisieren " +
                "(Chrome/Edge 113+, Safari 18+, Firefox mit dom.webgpu.enabled).";
            this.log(msg, "ERROR");
            this._showWebGPUGate();
            throw new Error(msg);
        }
        // JEDES-HOLZ-WELLE — die Holz-Wahl VOR dem Renderer-Bau (der Adapter wird
        // billig vorab befragt; Software-Holz → kienspan: kleiner Ring, kein
        // Antialias, Pixel-Cap 1 — volle NÄHE, weniger FERNE).
        const holz = await this._holzWahl();
        this._applyHolzProfil(holz);
        const holzProf = AnazhRealm.HOLZ_PROFILE[holz] || AnazhRealm.HOLZ_PROFILE.voll;
        this.state._traa = holzProf.antialias !== false; // die Post-Kette liest es (_ensurePostProcessing)
        // DIE TEXTUR-GRENZE DES GERÄTS: r184 fordert das Gerät mit den Grenzen des WebGPU-Standards (16 Texturen je Stufe), der
        // Adapter trägt mehr (Radeon 890M 48). Der Boden-Stoff des Fern-Rings sampelt seit der EINEN Atmosphäre und dem Spiegel des
        // Sees 17 — seine Pipeline wurde abgesagt, der Ring fehlte im Bild und die Beweis-Aufnahme brach an der Mess-Wiese ab
        // (ERST-ZEICHNUNG OFFEN, renderPipeline_MeshStandardNodeMaterial). Das Gerät trägt, was der Adapter trägt — der EINE,
        // den die Holz-Wahl gefragt hat (`_holzWahl`, wie r184 ihn fragt; unter dem forceWebGL-Hook keiner); die Grenzen je
        // Stufe liest jeder Renderer der Seite aus `_rendererGeraet` (G1).
        // Opt-in Headless-Null-Renderer (GPU-frei) für Mechanik-Playtest / Server-Sim, sonst der echte
        // WebGPU-Renderer. trackTimestamp anfordern ist sicher: das vendored r184-Backend fordert
        // timestamp-query nur an, wenn der Adapter es trägt, und schaltet es sonst ab (init() wirft nie);
        // dann bleibt perfSense beim Subtraktions-Proxy ("proxy").
        const renderer = this._nullRendererGewaehlt()
            ? this._makeHeadlessRenderer(canvas)
            : new THREE.WebGPURenderer({
                  canvas,
                  // KEIN MSAA: die Kantenglättung ist die zeitliche Auflösung (TRAA) am Anfang der Post-Kette
                  // (_ensurePostProcessing; das Holz-Profil schaltet sie). MSAA 4× kostete gemessen ~7 ms GPU
                  // und 267 MB VRAM (04.10., Radeon 890M).
                  antialias: false,
                  trackTimestamp: true,
                  // KEIN-WEBGPU-GESCHICHTE — der EINE forceWebGL-Hook (gate:webgl-probe) und die Geräte-Grenzen (G1).
                  ...this._rendererGeraet(),
              });
        // DIE TONKURVE (F1, die Foto-Kette): Khronos PBR Neutral (r184 NeutralToneMapping) — bis zur Schulter (0,76) geht die
        // Farbe des Stoffs unverändert ins Bild (nur der Schwarzpunkt 0,04), darüber rollt sie zu Weiß ohne Farbdrehung. Gemessen
        // gegen ACES (Filmic, Sättigung und Kontrast in der Kurve) und AgX in EINER Welt (Radeon 890M, 15.10.): die Öffnung der
        // Tore C*ab ACES 20,9 · AgX 16,8 · Neutral 23,1 (Soll ≥ 20), der Himmel weiß statt blau ACES 53 % · AgX 69 % · Neutral
        // 40 %, die Wiese C*ab ganzes Bild 24,9 · 21,7 · 31,1 (Soll-Bild 01: 28,3). Die Eichung der Belichtung folgt ihr
        // (BELICHTUNG, 26c: die Kurve und ihre Eichung sind EIN Eintrag). Reine Ausgabe-Stufe; die Belichtung setzt das Licht
        // (`_dayNightApplyBelichtung`).
        __weltLicht.tonKurveSetzen(renderer, THREE);
        renderer.toneMappingExposure = 1.0;
        // V10.0-j.b — Stencil-Buffer global deaktivieren. Three.js' Renderer-
        // Default ist `this.stencil = true` → bei JEDEM RenderPass setzt
        // WebGPUBackend stencilLoadOp + stencilStoreOp. Bei Pure-Depth-Format
        // (V10.0-j.a Shadow-RTT) wirft WebGPU dann „stencilLoadOp must not
        // be set if attachment has no stencil aspect" → CommandEncoder
        // invalidiert → Welt schwarz. Wir nutzen Stencil nirgends → kein
        // visueller Verlust. Plus: Main-Canvas-Depth-Buffer wird Pure-Depth
        // (Depth24Plus statt Depth24PlusStencil8) — 4 Bytes/Pixel statt 5.
        renderer.stencil = false;
        this.log("WebGPU-Renderer instantiiert — init() läuft asynchron …", "INFO");
        // Das Backend-Gesetz an der KLASSE, bevor irgendein Backend der Seite (Welt oder Bühne) ein Attribut anlegt oder sein
        // Device holt (`_backendGesetz`: schmaler Index · Index-Wache · GPU-Wache).
        this._backendGesetz(renderer);
        this._configureRenderer(renderer);
        this.state.rendererReady = false;
        // ein still hängendes init() (Software-Vulkan) nennt die Stufe `gpu` des Starts nach ihrer Frist LAUT (`START_STUFEN`, 25 s)
        renderer
            .init()
            .then(() => {
                this.state.rendererReady = true;
                this._ladeMarke("gpu");
                this.log("WebGPU-Renderer init() abgeschlossen — die Welt rendert jetzt auf der GPU.", "INFO");
                // Trägt das Device timestamp-query? `backend.trackTimestamp` ist die EINE Wahrheit (r184 lässt sie
                // nur mit Feature stehen); `_perfGpuResolveKick` liest dieselbe Flagge pro Frame — hier nur einmal
                // laut benennen, kein Spiegel-Feld.
                try {
                    const tt = renderer.backend && renderer.backend.trackTimestamp === true;
                    this.log(
                        tt
                            ? `GPU-Zeit: timestamp-query aktiv — perfSense misst echtes gpuMs (Quelle „echt").`
                            : `GPU-Zeit: timestamp-query fehlt auf diesem Adapter — der Subtraktions-Proxy bleibt (Quelle „proxy").`,
                        "INFO"
                    );
                } catch (_e) {
                    /* fail-soft — die Quelle-Wahrheit lebt in _perfGpuSample */
                }
                // Backend-Rückfall EINMAL laut benennen: der r184-WebGPURenderer fällt ohne Adapter (oder via
                // forceWebGL-Hook) still auf WebGL2 — dann ruht der WGSL-Konsument (der Fullscreen-Feld-Pass;
                // _gpuComputeFaehig-Wand) und die CPU-Gesetze tragen ganz.
                try {
                    if (!(renderer.backend && renderer.backend.isWebGPUBackend === true)) {
                        this.log(
                            "WebGL2-Rückfall aktiv (kein WebGPU-Backend): der Fullscreen-Feld-Pass ruht — " +
                                "die CPU-Gesetze tragen die Welt GANZ; der Fern-Ring verfeinert auf CPU (+ eigenem WebGPU-Device, falls vorhanden).",
                            "WARN"
                        );
                        AnazhRealm._arenaKann(renderer); // die Geometrie-Arena (G1) fällt mit, laut (`__arenaOhne`, W3)
                    }
                } catch (_e) {
                    /* fail-soft — die Wand selbst urteilt je Konsument */
                }
                this._renderObjektRegister(renderer);
                this._texturAbschied(renderer);
                // Hitch-Telemetrie (d) Upload-Bytes: JEDER Upload läuft durch device.queue.writeBuffer — ein
                // Laufzeit-Wrap hier zählt alles, die vendor-Datei bleibt byte-alt. Idempotent über __anazhTap;
                // Konsum je Frame in _perfSenseFoldFrame.
                try {
                    const q = renderer.backend && renderer.backend.device && renderer.backend.device.queue;
                    if (q && !q.__anazhTap && typeof q.writeBuffer === "function") {
                        const orig = q.writeBuffer.bind(q);
                        q.writeBuffer = (b, off, data, dOff, size) => {
                            const _sz =
                                size != null ? size * (data.BYTES_PER_ELEMENT || 1) : (data && data.byteLength) || 0;
                            this._uploadBytesAcc = (this._uploadBytesAcc || 0) + _sz;
                            // Die Größen-Klasse nennt die Upload-Population: Uniforms (≤16K) vs Instanz-Matrizen (≤256K) vs
                            // Geometrie/Texturen (≥2M). Session-kumulativ, zwei Adds pro Upload.
                            const _B =
                                this._uploadBuckets ||
                                (this._uploadBuckets = { b16K: [0, 0], b256K: [0, 0], b2M: [0, 0], gross: [0, 0] });
                            const _slot =
                                _sz <= 16384 ? _B.b16K : _sz <= 262144 ? _B.b256K : _sz <= 2097152 ? _B.b2M : _B.gross;
                            _slot[0]++;
                            _slot[1] += _sz;
                            return orig(b, off, data, dOff, size);
                        };
                        q.__anazhTap = true;
                    }
                } catch (_e) {
                    /* fail-soft — ohne Tap bleibt uploadBytes ehrlich 0, nie ein Boot-Wurf */
                }
                // die Absage einer asynchronen Pipeline meldet sich laut (r184 verschluckt sie)
                this._erstAbsageWache(renderer);
                this._gestaltSchluessel(renderer); // der Bau-Schlüssel aus dem Stoff-Gesetz (r184s Nodes stehen erst jetzt)
                this._knotenBauEntkernen(renderer); // der Bauer fällt mit seinem Stand (N3)
                // JEDES-HOLZ — DER DEVICE-LOSS-WÄCHTER: stirbt das GPU-Device
                // (Software-Dawn, Treiber-Reset, TDR), wird es LAUT gemeldet +
                // das Gate gezeigt, statt einer weißen Welt mit 60-fps-Lüge.
                try {
                    const dev = renderer.backend && renderer.backend.device;
                    if (dev && dev.lost && typeof dev.lost.then === "function") {
                        dev.lost.then((info) => {
                            this.state._deviceLost = (info && info.reason) || "unknown";
                            const tieferes =
                                this.state._holzProfil === "kienspan"
                                    ? "Dieses Holz trägt selbst kienspan nicht — die Welt braucht eine echte GPU."
                                    : "Versuche ?holz=kienspan (kleiner Ring, keine Schatten, kein AA).";
                            this.log(
                                `GPU-DEVICE VERLOREN (${this.state._deviceLost}) — die Welt kann nicht weiterrendern. ${tieferes}`,
                                "ERROR"
                            );
                            if (typeof this._showWebGPUGate === "function") this._showWebGPUGate();
                        });
                    }
                } catch (_e) {
                    /* Wächter ist fail-soft — ohne lost-Promise kein Wächter */
                }
            })
            .catch((err) => {
                this._ladeschirmStand([["kern.lade-gpu-verweigert", { grund: String(err && err.message) }]]);
                this.log(
                    `WebGPU-Renderer init() scheiterte (${err.message}). ` +
                        "navigator.gpu existiert aber requestAdapter/requestDevice scheitert — " +
                        "Hardware-Adapter nicht verfügbar oder Device-Erschaffung blockiert.",
                    "ERROR"
                );
            });
        this.state.renderer = renderer;
        // Der Null-Renderer zeigt kein Bild, auf das der Ladeschirm warten könnte (sein Loop pumpt nur auf Zuruf):
        // er weicht sofort, die UI der Linsen bleibt klickbar.
        if (renderer._isHeadlessNull) this._weltbildSteht();
        this.log("Renderer initialisiert mit Schattenunterstützung (webgpu)", "INFO");
        this.state.selfAwareness.components.push("renderer");

        const scene = new THREE.Scene();
        this.state.scene = scene;
        this._szeneHaken(scene); // jedes Ding der Welt trägt sein Buch, die Sicht je Pass ihren Preis (Bild/kosten)
        this.log("Szene initialisiert", "INFO");
        this.state.selfAwareness.components.push("scene");

        // V6 (Look-Finale, 2a) — die Saison-Tönungs-Uniform in init() erzeugen
        // (TSL ist geladen; das Gras-Material liest sie später lazy). Der State ist
        // in der audit-strict-Whitelist (abgeleitet aus seasonPhase, nicht im Snapshot).
        this._ensureSeasonUniforms();

        // P0.1 (Bühnen-Ordnung) — das zweite „Galaxy-Skybox erstellt"-Log ist WEG: der
        // Builder loggt sich selbst (createGalaxySkybox-Ende) — die Doppel-Zeile im
        // Schöpfer-Log war EIN Bau mit ZWEI Log-Sites (Builder + Call-Site), kein Doppel-Bau.
        this.createGalaxySkybox();

        // Sonne und Mond (`_sonneMondBauen`: EIN Bauer mit seinem Faden, der Tausch dieses Buchs gießt sie neu)
        this._sonneMondBauen();

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
        directionalLight.position.set(1, 1, 1);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 500;
        // Frustum-Halbbreite aus dem persistierten Schatten-Hebel (Default 170), falls loadState vor der Licht-Erstellung
        // lief; sonst greift setShadowRange in loadState. Den Bias setzt das Gesetz (`_hauptSchattenBias` unten, der Hebel
        // `atmosphere.shadowBias` liest setShadowBias).
        const _atmo = this.state.atmosphere || {};
        const _shRange = Number.isFinite(_atmo.shadowRange) ? Math.max(80, Math.min(400, _atmo.shadowRange)) : 170;
        directionalLight.shadow.camera.left = -_shRange;
        directionalLight.shadow.camera.right = _shRange;
        directionalLight.shadow.camera.top = _shRange;
        directionalLight.shadow.camera.bottom = -_shRange;
        // Shadow-Acne-Schutz: ohne Bias schattet die grobe Map flache, zur Sonne zeigende Flächen selbst
        // (Streifen auf Dächern). normalBias (Sample entlang der Normale) ist der wirksame Acne-Killer,
        // bias nur ein kleiner Tiefen-Nudge; mapSize 2048.
        // Beide aus dem EINEN Gesetz (`_schattenBias`, 0710-12): Texel der Karte = 2 · Reichweite / Kartengröße.
        this._hauptSchattenBias(directionalLight);
        // KRITISCH: nach dem Setzen der Shadow-Camera-Bounds MUSS updateProjectionMatrix() laufen — die
        // OrthographicCamera rechnet sie nur im Konstruktor; sonst ist light.shadow.matrix degeneriert
        // und es fällt nie ein Schatten.
        directionalLight.shadow.camera.updateProjectionMatrix();
        // DIE WURF-EBENE (K72, `_wurfEbene`): die Schatten-Kamera sieht NUR SHADOW_TWIN_LAYER — die Ebene, die `castShadow`
        // jedes Knotens trägt; die Haupt-Kamera (nur Layer 0) sieht sie nie. r184 behält eine Schatten-Maske mit einem Bit
        // jenseits der 0 (`updateShadow`, gate:vendor-anker) und projiziert damit nur Werfer — vorher sah die Kaskade die
        // Welt-Ebene und verwarf 39–72 Nicht-Werfer je Render erst nach Projektion und Sortierung. VOR der CSM-Konstruktion
        // setzen: `light.shadow.clone()` kopiert die Maske in jede Kaskaden-Kamera; der Fallback nutzt dieselbe shadow.camera.
        directionalLight.shadow.camera.layers.set(AnazhRealm.SHADOW_TWIN_LAYER);
        scene.add(directionalLight);
        // Light-Target in den Szenengraph hängen, damit sein matrixWorld pro Frame aktualisiert wird —
        // _applyDayNightToScene setzt es auf den Spieler, das Shadow-Frustum folgt ihm.
        scene.add(directionalLight.target);
        // Schatten-CSM: DREI Kaskaden innerhalb der Schatten-Reichweite (maxFar = die EINE Größe aus
        // `_applyEffectiveShadowRange`, 180–306 m) — die Kontakt-Kaskade bis `SCHATTEN_KASKADE.kontaktM` (15 m, schatten.K1),
        // dann Band 0 bis zur `DETAIL_CASCADE`-Kante (~108 m), dann der Rest bis maxFar. Gemessen 02.10.: die Band-1-Kante
        // (367 m) lag jenseits jeder geregelten Reichweite, die dritte Kaskade klemmte auf 0,95 und deckte einen 5-%-Streifen (285–300 m), für
        // den sie alle Werfer ein drittes Mal zeichnete. Die Box jeder Kaskade misst der Host (`_kaskadenPassen`
        // ersetzt das Addon-updateBefore: Frustum-Scheibe im Licht-Raum statt Diagonal-Quadrat), die Werfer wählt
        // jeder Pass selbst (`_passSicht` an scene.onBeforeRender); `fade` weicht den Übergang. Den Bias setzt jede
        // Kaskade bei ihrem Fit aus dem EINEN Gesetz (`_schattenBias` in `_kaskadeFit`, setShadowBias stellt ihn live),
        // die Karten-Größe folgt der Texel-Dichte (`_kaskadenKarten`). Ohne Vendor-Symbol bleibt die EINE Map.
        if (typeof THREE.CSMShadowNode === "function") {
            try {
                const bands = AnazhRealm.DETAIL_CASCADE;
                const span = this._voxelChunkConfig(0).span; // 43.2 m
                const e0 = (bands[0].maxRing + 0.5) * span; // Band-0-Kante ~108 m
                // DIE KONTAKT-KASKADE davor (schatten.K1): die ersten `kontaktM` Meter in eigener Karte (`texelM[0]`).
                const kontakt = AnazhRealm.SCHATTEN_KASKADE.kontaktM;
                const csm = new THREE.CSMShadowNode(directionalLight, {
                    cascades: 3,
                    maxFar: _shRange * AnazhRealm.SCHATTEN_FERN_FAKTOR, // der Regler fährt es live nach
                    mode: "custom",
                    customSplitsCallback: (cascades, near, far, breaks) => {
                        breaks.push(kontakt / far, Math.min(0.85, e0 / far), 1);
                    },
                });
                csm.fade = true;
                csm._init = (builder) => this._kaskadenGeburt(csm, builder);
                // DIE SONNEN-SICHT über den Kaskaden (`_sonnenSicht`: der Horizont des Gelände-Gesetzes × der Wurf der Wolke):
                // die Kaskaden enden bei maxFar und sehen keinen fernen Grat, keine Wolke — der EINE Knoten der CSM (einmal je
                // Instanz gebaut, ohne laufenden Stapel: der EINE Aufbau in `_configureRenderer`, bild-kosten) trägt die Sicht
                // für jeden Empfänger (Boden, Ring, Gras, Baum, Haus), nah wie fern; `receivedShadowNode` eines Stoffs wirkt
                // nur je Kaskade. Bis w28-ankunft-stapel hielt diese Stelle ein zweites Gedächtnis um den Aufbau.
                csm.anazhSicht = () => this._sonnenSicht();
                // Die Lichter stellt der Haupt-Pass VOR jeder Karte (`_passSicht` → `_kaskadenPassen`). Das Addon
                // stellte sie im Knoten-updateBefore — r184 ruft es NACH den Kaskaden-Pässen (gemessen 04.10.: k0 · k1
                // · Fit), jede Karte lief mit der Box des Vor-Frames. Sein zweiter Schreiber fällt mit:
                // `updateFrustums` (Reichweiten-Wechsel, _applyEffectiveShadowRange) schrieb das Diagonal-Quadrat in
                // jede Kaskaden-Kamera — die Box schreibt EINER, der Fit (Brüche und Frusta rechnet updateFrustums
                // weiter).
                csm.updateBefore = () => {};
                csm._updateShadowBounds = () => {};
                directionalLight.shadow.shadowNode = csm;
                this.state.csmNode = csm;
                this.log("Schatten-CSM aktiv (2 Kaskaden: Band 0 · Rest bis zur Schatten-Reichweite)", "INFO");
            } catch (e) {
                throw this._stoffBruch("die Schatten-Kaskaden (CSM)", e);
            }
        }
        // DIE SICHT JE PASS: der Hauptpass liest das Haupt-Urteil der Region-Bundles, jeder Schatten-Pass sein eigenes
        // (r184 ruft die Szenen-Haken vor der Projektion und nach dem Pass, auch im verschachtelten Schatten-Render) —
        // gesetzt mit der Szene (`_szeneHaken`, Bild/kosten: `_passSichtPreis`).
        // KEIN Studio-Füll-Rig in der Welt (V18.503): Fill · Rim · Back ersetzen im Labor den Himmel, den
        // es nicht hat — die Welt hat ihn (die Himmels-Umgebung aus dem SICHTBAREN Himmel). Gemessen 01.10.
        // an einer 50-%-Fläche: mit Rig las die Schattenseite so hell wie die Sonnenseite (208 vs 214),
        // ohne Rig 145 vs 219 — das Verhältnis der Realität (0,16–0,21).
        // Welle 6.G3 — Refs cachen für tickDayNight. Eine Quelle der Wahrheit
        // (Lights+Skybox werden aus state.timeOfDay abgeleitet pro Frame).
        this.state.directionalLight = directionalLight;
        // DIE LUFT (`scene.fogNode`): die EINE Luftperspektive für jedes Material; Farbe, Extinktion und Sonne
        // synct _applyDayNightToScene. Ungebautes deckt der Fern-Ring (Loch-Deckel), nie ein Nebel-Kokon.
        this._luftEnsure();
        this.log("Beleuchtung hinzugefügt: Ambient (0.6), Directional (1.0) mit Schatten", "INFO");
        // Welle 6.G3 — initialer Lichtstand aus timeOfDay (Default 0.5 = Mittag).
        // Pro-Frame-Tick übernimmt danach.
        if (typeof this._applyDayNightToScene === "function") {
            this._applyDayNightToScene();
        }

        const camera = new THREE.PerspectiveCamera(
            AnazhRealm.KAM_FOV_GRAD,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.state.camera = camera;
        this.log("Kamera initialisiert", "INFO");
        this.state.selfAwareness.components.push("camera");

        // DIE SPUR (spielgang.K1): ihre Aufnahme hört vor jedem Hörer der Seite, ihr Abspieler liegt bereit, bevor die Welt kommt —
        // sie gehört der Seite
        await this._spurAnlegen();
        // DIE SEITE (`_weltAbschied`): was init bis hier schrieb, trägt jeder Welt-Wechsel am Ort — die Felder am Wirt, die
        // Glieder des Zustands, die init neu setzte (Renderer, Szene, Himmel, Licht, Uniformen, Eingabe, Einstellungen), und
        // die Gestalten der Szene; was ab hier entsteht, gehört der Welt (Leib, Stand, Gelände, Leben) und fällt mit ihr
        const geburt = this._zustandGeburt;
        delete this._zustandGeburt;
        this._seite = {
            felder: new Set(Object.keys(this)),
            zustand: Object.keys(this.state).filter(
                (k) => !AnazhRealm.WELT_GRENZE.ankunft.includes(k) && geburt[k] !== this.state[k]
            ),
            szene: new Set(scene.children),
        };
        this._seite.felder.add("_seite");
        this._ladeMarke("seite");
        await this._weltAnkunft();
        this._ladeMarke("heimat");
        // die Welt steht: Eingabe, Tor und Schleife der Seite (nur init — der Welt-Wechsel am Ort trägt sie weiter)
        // DIE EINGABE HAT VORRANG (spielgang.K3): jede Taste und jeder Zeiger-Druck stempelt ihre Zeit, vor jedem anderen Hörer —
        // der Vorbau der Bedienung baut nur, wenn sie ruht (`_eingabeRuht`). Der Stempel steht VOR dem Fänger des Ladeschirms
        // (w25-ankunft-block): wer unter ihm W hält, will gehen — bis hier endete seine Taste im Fänger, die Eingabe „ruhte“, und
        // gleich nach dem Bild baute der Vorbau das Tuch (kalt: `folger`/`tuchGitter` 312–387 ms je Aufgabe vor der Kontrolle auf der Radeon, 441 ms auf der GTX).
        for (const art of ["keydown", "pointerdown"])
            window.addEventListener(art, () => (this._eingabeT = performance.now()), true);
        // DER LADESCHIRM HÄLT JEDE TASTE (Gegenprüfung Runde 2; Integration V18.536, Gelb 2 der dritten v1-Gegenprüfung): EIN
        // Fänger in der Capture-Phase des Fensters läuft vor jedem anderen Hörer (Spiel, Omnibox Strg+K, Schubladen-Esc,
        // Werkstatt-Tasten, Portal-Weitergabe, Chat-Feld) — solange der Ladeschirm steht, endet jedes Tasten-Ereignis hier.
        // Vorher hielt nur der Spiel-Hörer an: Strg+K öffnete die Omnibox hinter dem Ladeschirm und führte Befehle aus. Die
        // Taste des Browsers (Neuladen, Zoom) bleibt ihm (kein preventDefault).
        for (const art of ["keydown", "keyup"])
            window.addEventListener(
                art,
                (event) => {
                    if (this._ladeschirmSteht()) event.stopImmediatePropagation();
                },
                true
            );
        window.addEventListener("keydown", (event) => {
            // Ist ein Portal offen, ist die Heimat-Welt eingefroren: nur Esc verlässt das Portal, alle anderen
            // Tasten sind gesperrt. Mit Fokus im iframe meldet die Sub-Welt Esc selbst (skeleton.js →
            // {type:"exit"}).
            if (this._portalOverlay) {
                if (event.key === "Escape" && this._verbTaste("cancelBuild", true)) event.preventDefault();
                return;
            }
            // Wenn der Fokus in einem Eingabe-Feld liegt (Chat), keine
            // Spiel-Aktionen aus den Tasten lösen — sonst tippt der User
            // "1" und es geht in den Bau-Modus statt in den Chat.
            const target = event.target;
            const inInput =
                target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
            // Inventar offen + Esc → schließen (der Auslöser, `_verbTaste` cancelBuild). WASD/Space/Hotbar laufen weiter (nur
            // Maus-Look ist gesperrt, via exitPointerLock beim Öffnen).
            if (this.state.inventoryOpen && event.key === "Escape") {
                if (this._verbTaste("cancelBuild", true)) event.preventDefault();
                return;
            }
            // Rebind-Capture: die nächste Taste wird gefangen; Escape bricht ab, jeder andere Code bindet via
            // _completeKeybindRebind.
            if (this.state.keybindRebind && !inInput) {
                const code = this._eventToBindingCode(event);
                if (code) {
                    this._completeKeybindRebind(code);
                    event.preventDefault();
                }
                return;
            }
            // keys-Setzung erst NACH dem inInput-Check — sonst läuft der Avatar beim Tippen im Chat.
            if (inInput) return;
            // DAS GESPRÄCH (Leben-Schau 07.10., L3): die Chat-Taste (Enter) öffnet das Feld — vorher öffneten Enter, T und
            // „/" nichts, der Spieler musste Esc drücken und ins Feld klicken. Keine Spiel-Taste fällt dabei an. Liegt der
            // Fokus auf einem bedienbaren Element (`_uiBedienFokus`) oder hat ein Element die Taste schon verbraucht, gehört
            // sie ihm (Gegenprüfung Runde 1: Enter auf einem Knopf öffnete zusätzlich den Chat und nahm ihm den Fokus).
            if (this._actionForBindingCode(event.code) === "chat") {
                if (event.defaultPrevented || this._uiBedienFokus(target)) return;
                if (this._chatOeffnen()) event.preventDefault();
                return;
            }
            // DIE TASTATUR in die Verb-Tafel (leib.K5): die Aktion der Taste (die EINE Tasten-Tafel · Esc · Fähigkeit) an den
            // EINEN Auslöser — er hält sie (`gehalten`), der Sammler liest das Halten.
            const aktion = this._tastenAktion(event);
            if (aktion && this._verbTaste(aktion, true)) event.preventDefault();
        });
        window.addEventListener("keyup", (event) => {
            // das Lösen der Aktion beendet ihr Halten (Gehen, Zoom, Mahlen)
            const aktion = this._tastenAktion(event);
            if (aktion) this._verbTaste(aktion, false);
        });
        // DIE TASTEN-WAND (Welle L, Befund V-k4): verliert das Fenster den Fokus (Fensterwechsel), wird die Seite
        // unsichtbar oder fällt der Zeiger-Lock, erreicht das keyup der gehaltenen Taste diese Seite nie — W blieb
        // gedrückt, der Avatar lief 4,63 m in 278 Frames ohne Taste. Jeder dieser Wechsel löst ALLE Tasten.
        window.addEventListener("blur", () => this._alleTastenLos());
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden") this._alleTastenLos();
        });
        this.log("Tastatureingaben initialisiert: WASD, Space, Shift", "INFO");

        // Maus-Listener-Bindung als Methode (initial-Canvas).
        this._attachWorldCanvasInputListeners(canvas);
        // Scrollrad zyklt durch die Hotbar-Slots (deltaY > 0 → nächster, Modulo 9). Listener auf `window`
        // (Capture), nicht auf canvas: ohne Pointer-Lock (Drawer offen) sähe der Canvas das Event nicht.
        // Die Werkstatt-CAD-Canvas stoppt ihr Wheel-Event selbst (stopPropagation) — CAD-Zoom bleibt.
        window.addEventListener(
            "wheel",
            (event) => {
                if (this.state.inventoryOpen) return;
                if (this.state.keybindRebind) return;
                // Toleranter Pfad statt strict isPointerLocked: das Mausrad wirkt, wenn das Event aus dem
                // Welt-Canvas kommt, kein Drawer offen ist (uiActiveDrawer null) und kein Form-Input fokussiert ist.
                const target = event.target;
                const inInput =
                    target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
                if (inInput) return;
                // Wenn ein Drawer offen ist (target im Drawer), Native-Scroll lassen.
                if (target && typeof target.closest === "function" && target.closest(".drawer")) return;
                // CAD-Werkstatt-Canvas hat eigenen Wheel-Handler (Zoom),
                // den nicht überschreiben.
                if (target && typeof target.closest === "function" && target.closest("#workshop-preview-canvas"))
                    return;
                event.preventDefault();
                this._verbTaste(event.deltaY > 0 ? "slotVor" : "slotZurueck", true);
            },
            { passive: false, capture: true }
        );
        document.addEventListener("pointerlockchange", () => {
            this.state.isPointerLocked = document.pointerLockElement === canvas;
            // IM SPIEL (spielgang.K3): mit dem Zeiger gehört das Bild der Welt — Menü-Leiste, Status-Zeile, Konsole weichen
            document.body.classList.toggle("im-spiel", this.state.isPointerLocked);
            // V17.55 W1 — verliert der Spieler den Lock (Esc/UI), stoppt das Mahlen und jede gehaltene Taste (V-k4).
            if (!this.state.isPointerLocked) this._alleTastenLos();
            this.log(`Pointer-Lock: ${this.state.isPointerLocked ? "Aktiv" : "Inaktiv"}`, "INFO");
        });
        // DIE MAUS dreht über die Verb-Tafel: das Bild verbraucht den Blick vor der Sim (`_eingabeTakt`), wie den Stick
        document.addEventListener("mousemove", (event) => {
            if (this.state.isPointerLocked) {
                this.state.verbTafel.blickGier -= event.movementX * this.state.mouseSensitivity;
                this.state.verbTafel.blickNeig -= event.movementY * this.state.mouseSensitivity;
            }
        });
        this.log("Maussteuerung für Kamera initialisiert", "INFO");

        window.addEventListener("resize", () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            renderer.setSize(window.innerWidth, window.innerHeight);
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            // B4 (V18.130) — die CSM-Frusta hängen an der Kamera-Projektion
            // (Addon-Vertrag: „call every time you change camera settings").
            if (this.state.csmNode && this.state.csmNode.camera) this.state.csmNode.updateFrustums();
            // DER SCHIRM folgt dem Wechsel, nicht erst dem nächsten Takt (`_schirmMessen`, mit ihm die Schwellen der Stufen): ein Bild
            // ohne Takt danach (die ruhende Welt der Aufnahme) zeichnete die Zeit-Auflösung in der alten Größe — dunkel, gerastert
            // (Radeon, Dorf 1920 → 640: lod.K4 Luma-Sprung 8,1 % statt 1,8 %, der Boden 0,17 statt 0,53)
            this._schirmMessen();
            this._stufenSchirm();
            // setSize legt Szene-Tiefe und Tiefen-Abbild im nächsten Frame neu an; die Leser folgen der neuen Textur über die
            // EINE Refresh-Entscheidung der Diät (Vorher-Textur-Wächter, `_diaetVorTextur`) — wie bei jedem anderen Wechsel
            // der Pixel-Ratio. Kein Neubau hier: der frühere Wasser-Neubau war ein Zwilling des Wächters (0910-3 A).
            this.log("Fenstergröße angepasst", "INFO");
        });

        // Das Feld: Enter sendet und gibt die Welt zurück, Esc gibt sie ohne Senden zurück (L3: nach dem Senden blieb
        // der Fokus im Feld, W tippte ein „w", der Avatar stand).
        const chatInput = document.getElementById("chat-input");
        chatInput.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                const satz = chatInput.value.trim();
                if (satz) this.processChatCommand(satz);
                this._chatSchliessen();
                event.preventDefault();
            } else if (event.key === "Escape") {
                this._chatSchliessen();
                event.preventDefault();
            }
        });
        this.log("Chat-Steuerung initialisiert", "INFO");

        const fileInput = document.getElementById("state-file-input");
        if (fileInput) {
            fileInput.addEventListener("change", (event) => {
                const file = event.target.files && event.target.files[0];
                if (file) this.handleStateFile(file);
            });
            this.log("State-Import (Lade Datei) initialisiert", "INFO");
        }

        // Voxel ist permanent ab Init (`state.voxelTerrainActive = true`); die initialen Chunks streamt der
        // Ring im Game-Loop — keine Welt-Init-Geste nötig.

        this._weltAnschluss(weltVerbunden);
        this.core.startEternalLoop();
        this._ladeMarke("schleife");
        this.log("Hauptschleife gestartet – Ultiversum pulsiert!", "INFO");
    }

    // DIE VORLADE DER WELT (init und der Welt-Wechsel am Ort, `_weltAmOrt`): Identität, Erbgut, Pass, Rolle, Physik, Nexus der
    // aktiven Welt. → ob die Welt verbunden erwacht (Rolle host oder guest)
    async _weltVorlauf() {
        // Aktive Welt-Identität VOR ensureWorldMeta laden, sonst triggert fresh=true (neue UUID + Genesis)
        // für eine bestehende Welt. Migriert nebenbei einen Legacy-Single-Welt-Save. DIE RETTUNGS-KETTE DES BOOTS
        // (Gegenprüfung Runde 4): erst der IndexedDB-Stand der aktiven Welt (V18.151, Faden #6), dann fragt die Vorlade die
        // EINE Kette (IndexedDB ⇄ Abbild am Stempel → .bak), BEVOR ensureWorldMeta eine neue Id vergibt.
        await this._idbPreload();
        this._preloadActiveWorldMeta();
        this.ensureWorldMeta();
        // EINE NEUE WELT NUR, WENN DIE KETTE LEER IST — UND DANN LAUT: was gefunden wurde, warum frisch.
        if (this._bootLeer) {
            const b = this._bootLeer;
            // der Satz an den Spieler aus der Tafel; der Befund ist die Diagnose der Speicher-Kette (ihre Glieder, die Meldung
            // des Browsers) und steht, wie sie das Log trägt
            const befund = this._befundZeilen(b.befund);
            const satz = b.id ? ["rede.welt-fehlt", { welt: b.id, befund }] : ["rede.kein-stand", { befund }];
            this.log(AnazhRealm._tIn("de", satz[0], satz[1]), b.id ? "ERROR" : "INFO");
            this._chatEcho(satz);
        }
        // Die Empfänger-Wand des Erbguts (fail-closed): ein Erbgut, das dieser Build nicht trägt, lässt die Welt nicht
        // erwachen — der Wurf landet auf dem Ladeschirm (`_bootAnazhRealm`), nie fährt sie still als Wildnis.
        this._erbgut();
        // Vibe-Pass laden oder beim ersten Erwachen erzeugen — nach ensureWorldMeta, damit die
        // Genesis-Erinnerung ins Journal der aktiven Welt fließt (die Identität ist welt-unabhängig).
        await this._ensureVibePass();
        // Welle 6.E2 — Intro-Overlay beim ersten Welt-Start. Liest seen.intro
        // aus dem soeben hydrierten worldJournal + localStorage `anazh.ui.skipIntro`.
        this._firstWorldWelcome();
        // Auto-Connect, wenn der Spieler die Verbindung aktiv gelassen hat oder worldMeta.role host/guest
        // ist (welt-intrinsischer Modus); ensureWorldMeta lief schon, die worldId ist Raum-Default.
        // Die Absicht setzt die Tür selbst (initP2PSync); Guests bekamen vom Importer hostInfo.url ins localStorage
        // gespeichert, p2pLoadPersisted oben hat das schon aufgenommen. Verbunden wird erst mit stehendem Leib (vor der
        // Hauptschleife, unten): vorher kannte der Partner die Seite den ganzen Weltbau lang, ohne dass ein Takt von ihr kam.
        const weltRolle = this.state.worldMeta ? this.state.worldMeta.role : null;
        const weltVerbunden = weltRolle === "host" || weltRolle === "guest";
        if (weltVerbunden) this.state.p2p.role = weltRolle;
        try {
            await this.core.initPhysics();
            this.log("Physik erfolgreich initialisiert", "INFO");
        } catch (error) {
            this.log(`Physik fehlgeschlagen: ${error.message} – Ohne Physik fortfahren`, "ERROR");
            this.state.physicsWorld = null;
        }

        try {
            this.initializeNexus();
            this.log("Nexus erfolgreich initialisiert", "INFO");
        } catch (error) {
            this.log(`Nexus-Initialisierung fehlgeschlagen: ${error.message} – Ohne Nexus fortfahren`, "ERROR");
        }
        return weltVerbunden;
    }

    // DIE ANKUNFT DER WELT (init und der Welt-Wechsel am Ort): der Leib, der Stand der aktiven Welt, das Buch in ihr, ihr
    // Gelände — erst dann Eingabe, Tor und Schleife.
    async _weltAnkunft() {
        const scene = this.state.scene;
        // Spieler-Mesh = THREE.Group als Anker (Position + Skalierung); applyPlayerSoul füllt ihn — EIN Pfad
        // für initialen Bau und späteren Wechsel.
        const initialGroup = new THREE.Group();
        initialGroup.position.set(0, 20, 0);
        initialGroup.visible = true;
        scene.add(initialGroup);
        this.state.playerMesh = initialGroup;
        const initialSoul =
            this.state.player.soul && this.playerSoulDefs[this.state.player.soul] ? this.state.player.soul : "human";
        // Der Avatar-Bau blockt den Boot nicht: die Skin-Isosurface ist die große synchrone Blockade
        // (~1.9 s bei res 56). Headless baut synchron (das Gate braucht den Avatar sofort); sonst
        // deferiert — bis dahin ist der Spieler die leere Anker-Group (Physik/Kamera/Bewegung laufen).
        // applyPlayerSoul trägt den Physik-Body aufs fertige Mesh über.
        if (this.state.renderer && this.state.renderer._isHeadlessNull) {
            this._syncBauen("naht", () => this.applyPlayerSoul(initialSoul)); // der Null-Renderer des Gates (`SYNC_STELLEN`)
        } else {
            this.state._deferredAvatarSoul = initialSoul;
        }
        this.log("Spieler erstellt: Position (0, 20, 0), Soul + Schatten aktiviert", "INFO");
        this.state.selfAwareness.components.push("playerMesh");

        // Kein Ammo-Spieler-Body: der Spieler läuft feld-nativ (`_stepCharacter`) — horizontale
        // Intent-Velocity in `state.playerVel` (angelegt in `initPhysics`), Vertikale in `_fieldVy`,
        // Kollision liest das Dichtefeld.
        this.state.playerVel.setValue(0, 0, 0);
        this.state._fieldVy = 0;
        this.state.selfAwareness.components.push("fieldController");

        // Der Zustand der aktiven Welt: dieselbe Rettungs-Kette wie die Vorlade (IndexedDB ⇄ Abbild → .bak; der IDB-Stand
        // des Boot-Vorlaufs wird hier verbraucht).
        this.loadState();
        this._buildWaterPlane(); // das Meer DIESER Welt (ihr Ort-Gesetz, Reise) — nie der Spiegel der Welt davor
        this._foundryWirtSteht(); // das Buch, das mit der Seite kam, geht jetzt in die Welt (B3a)
        // die Welt steht, wenn ihre Heimat aus dem Voxel-Faden kommt (Karte hydro-faden): erst dann Eingabe, Tor und Schleife
        await this.generateNewWorld();
    }

    // DER ANSCHLUSS DER ANGEKOMMENEN WELT (init und der Welt-Wechsel am Ort): das Tor des Wohnens, dann die Leitung.
    // SONNE UND MOND — EIN Bauer mit seinem Faden (A143b; bis hier legte init sie, und jeder Tausch dieses Buchs lud die Seite kalt:
    // „geänderte Bauer ohne Faden: init“). Gezogen aus init (Fowler 1999, „Refactoring“, Extract Method: der Rumpf zieht in eine
    // eigene Methode, das Verhalten bleibt) — der Tausch gießt sie über _sonneMondFaden neu, die Welt steht wie kalt geladen
    _sonneMondBauen() {
        const scene = this.state.scene;
        // Sonne + Mond als emissive Sphere-Meshes; die Position setzt _updateCelestialBodies(angle)
        // (Mond gegenüber). Die Sonne trägt den echten Winkel (`HIMMEL.sonneWinkelGrad`, aus 380 m 1,76 m Radius) —
        // 12 m waren 3,6° (sieben Sonnen breit) und deckten den HDR-Hof der Skybox als graue Scheibe.
        const _H = AnazhRealm.HIMMEL;
        const sunGeo = new THREE.SphereGeometry(
            _H.koerperAbstandM * Math.tan(((_H.sonneWinkelGrad / 2) * Math.PI) / 180),
            16,
            16
        );
        // Sonne und Mond hinter der EINEN Wolke (`_hinterDerWolke`, wie das Sternfeld)
        const sunMat = AnazhRealm._himmelImUnendlichen(
            this._hinterDerWolke(
                new THREE.MeshBasicNodeMaterial({
                    color: 0xffe8b0,
                    fog: false,
                    transparent: true,
                    opacity: 0.95,
                })
            )
        );
        const sunMesh = new THREE.Mesh(sunGeo, sunMat);
        sunMesh.name = sunMat.name = "himmel-sonne"; // der Stoff trägt den Namen seiner Art (A143b)
        sunMesh.frustumCulled = false; // immer rendern (Himmelskörper)
        scene.add(sunMesh);
        this.state.sunMesh = sunMesh;
        // die runde Scheibe (stern-ring): 64 × 32 — 16 × 16 zeigte am Rand ein Vieleck, sobald der Blick ihn traf
        const moonGeo = new THREE.SphereGeometry(9, 64, 32);
        const moonMat = AnazhRealm._himmelImUnendlichen(
            this._hinterDerWolke(
                new THREE.MeshBasicNodeMaterial({
                    // die Scheibe des Vollmonds: ihre Leuchtdichte in der EINEN Skala (`HIMMEL.mondCd`), ADDIERT zum Himmel vor ihr; ihr
                    // Ton auf Luma 1 (`_lichtLinear`, die EINE Norm der Lichtfarbe) — bis hier trug 0xd0d4e0 Luma 0,659 mit: 1 648 statt
                    // 2 500 cd/m²
                    color: this._lichtLinear({ farbe: 0xd0d4e0 }, new THREE.Color()).multiplyScalar(
                        AnazhRealm.HIMMEL.mondCd / __weltLicht.EINHEIT_LX
                    ),
                    fog: false,
                    transparent: true,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false,
                })
            )
        );
        // die Phase der Scheibe (`_mondPhase`, stamm/bild-himmel.js: Lommel–Seeliger, die Uniform der Sonne)
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);
        moonMesh.userData.sonne = this._mondPhase(moonMat);
        moonMesh.name = moonMat.name = "himmel-mond";
        moonMesh.frustumCulled = false;
        scene.add(moonMesh);
        this.state.moonMesh = moonMesh;
        this.log("Himmelskörper hinzugefügt (Sonne + Mond)", "INFO");
    }
    // der Faden (STAMM_FAEDEN): die alten Körper gehen mit Geometrie und Stoff, _sonneMondBauen legt sie aus dem Gesetz von jetzt;
    // die Lage setzt das nächste Bild (_updateCelestialBodies) → die Zahl der neu gegossenen Körper
    _sonneMondFaden() {
        const st = this.state;
        for (const m of [st.sunMesh, st.moonMesh]) {
            if (!m) continue;
            if (m.parent) m.parent.remove(m);
            m.geometry && m.geometry.dispose();
            m.material && m.material.dispose();
        }
        this._sonneMondBauen();
        return 2;
    }
    _weltAnschluss(weltVerbunden) {
        // W18-D — wohnt der Spieler in einer Fremd-Welt, kehrt der Boot
        // durch das Tor zurück (die Heimat trägt darunter eingefroren).
        this._portalDwellingBootReturn();
        // eine Welt, die ein Welt-Tor gebar, trägt ihr Heimtor (ultiversum.K1)
        this._heimTorSetzen();
        // der Leib steht, die Schleife beginnt: jetzt erst die Leitung (s. o., Auto-Connect)
        if (this.state.p2p.enabled || weltVerbunden) this.initP2PSync(null);
    }

    // Kein Renderer-Hot-Swap nach WebGL: NodeMaterials rendern nur auf WebGPURenderer (schwarze Welt).

    // DAS ERSTE WELTBILD (Leben-Schau 07.10., L2): ein neuer Spieler sah als erstes Bild die schwarze Leinwand unter fertiger
    // UI — gemessen auf der Radeon 3,7 s bis 25,5 s nach dem Laden (der Weltbau hält den Haupt-Thread), dann sprang die Welt
    // herein. Der Ladeschirm (index.html, `#ladeschirm`) steht ab dem ersten Bild der Seite (sein Glimmen läuft im
    // Compositor weiter, auch wenn der Weltbau den Haupt-Thread hält) und weicht nach dem ersten Frame, in dem das Weltbild
    // FERTIG ist (`_weltbildFehlt` leer): Gegenprüfung Runde 1 — er wich, sobald der eigene Chunk stand, das erste Weltbild
    // (Radeon, 15,9 s) zeigte die Welt ohne einen Baum und die Portale als Platzhalter. Bis dahin sagt die Stand-Zeile, worauf
    // die Welt wartet. Ruht die Arbeit (dieselbe Lücke WELTBILD_STILL_MS lang, nichts wächst), weicht er LAUT: das Log nennt,
    // was fehlt — ein Bau, den das Studio nie liefert, hält den Spieler nie vor der Welt fest.
    _ankunftsBild() {
        const st = this.state;
        if (st._weltbildDa) {
            if (st._nachlauf != null) this._nachlaufTakt();
            return true;
        }
        // das erste Weltbild wartet nur auf die tragenden Terme (A16b, `ankunftHaelt`): die Nachfüller füllen nach, während es spielt
        const luecken = this._weltbildLuecken().filter((l) => AnazhRealm.ankunftHaelt(l.term));
        this._ladeTerme(luecken);
        const fehlt = luecken.map((l) => l.satz);
        if (fehlt.length) {
            const jetzt = performance.now();
            if (st._weltbildErsteFrage == null) this._ladeMarke("frage");
            const sig = fehlt.join(" · ");
            if (st._weltbildErsteFrage == null) st._weltbildErsteFrage = jetzt;
            // DIE RUHE IST RUHE (K60): die Uhr läuft nur, solange für keine Lücke etwas unterwegs ist (`arbeitet`). Befund
            // Prüfung K60-1 (m1-6B, Radeon kalt unter Fremdlast): Ring 1 von 4 s bis 19 s, das Buch kam nach 19,6 s — die
            // Stand-Zeile blieb gleich, während beide Fäden arbeiteten, und der Ladeschirm wich nach 15 s „Ruhe" mit dem
            // halben Bild (kein Baum, kein Horizont). Was nie kommt, fängt der Deckel.
            if (st._weltbildLuecke !== sig || luecken.some((l) => l.arbeitet)) {
                st._weltbildLuecke = sig;
                st._weltbildLueckeSeit = jetzt;
            }
            // DER DECKEL (Gegenprüfung Runde 2): eine Lücke, deren Zahl ständig flackert, setzte die Ruhe-Uhr je Wechsel neu
            // und hielt den Ladeschirm ohne Grenze — nach WELTBILD_DECKEL_MS ab der ersten Frage weicht er laut wie bei Ruhe.
            const gedeckelt = jetzt - st._weltbildErsteFrage >= AnazhRealm.WELTBILD_DECKEL_MS;
            if (!st.playerMesh || (!gedeckelt && jetzt - st._weltbildLueckeSeit < AnazhRealm.WELTBILD_STILL_MS)) {
                this._ladeschirmStand(luecken.map((l) => l.zeile));
                return false;
            }
            const taeter = luecken.map((l) => this._lueckeTaeter(l)).filter(Boolean);
            // EIN BÜRGER OHNE AUSSICHT BRICHT BEIM NAMEN (w28-bild-ganz): steht das Bild, während ein Programm noch aussteht (ein
            // verlorenes Gerät, ein Bau ohne Ende), ist es nicht ganz — das ist ein Bruch über den EINEN Melder, nie nur ein Wort
            for (const l of luecken)
                if (l.term === "zeichnung")
                    this._bruchMelden(
                        `WELTBILD NICHT GANZ: das erste Weltbild steht, ${this._lueckeTaeter(l)} — ${l.n} ` +
                            `${l.n === 1 ? "Programm kam" : "Programme kamen"} nicht (${gedeckelt ? "Deckel" : "Ruhe"})`
                    );
            // EIN FADEN, DER NIE ANTWORTETE, UND EINE OFFENE PFLANZUNG BRECHEN BEIM NAMEN (w28-krone-vor-kachel): geben Ruhe oder
            // Deckel ein Bild frei, dem der Wald fehlt, ist es nicht ganz — bis hier stand dafür nur ein Wort im Log (WARN), und
            // ein Faden ohne `ack` blieb ganz ungenannt (`_faedenStumm`: GTX 1050 kalt, das erste Bild kahler Boden ohne Baum)
            const stumm = this._faedenStumm();
            const frei = `${gedeckelt ? "Deckel" : "Ruhe"} nach ${Math.round((jetzt - st._weltbildErsteFrage) / 100) / 10} s`;
            for (const s of stumm)
                this._bruchMelden(
                    `WELTBILD NICHT GANZ: das erste Weltbild steht ohne: ${sig} — der ${s.name[0].toUpperCase() + s.name.slice(1)}-Faden ` +
                        `antwortete nie (kein ack seit seiner Geburt vor ${Math.round(s.seitMs / 100) / 10} s, ${s.offen} Aufträge offen; ${frei})`
                );
            for (const l of luecken)
                if (l.term === "pflanzung")
                    this._bruchMelden(
                        `WELTBILD NICHT GANZ: das erste Weltbild steht mit offener Pflanzung (${l.satz}; ${frei})` +
                            (stumm.length ? "" : " — kein Faden ist stumm")
                    );
            this.log(
                (gedeckelt
                    ? `Das erste Weltbild steht ohne: ${sig} — der Deckel von ${AnazhRealm.WELTBILD_DECKEL_MS} ms ist erreicht.`
                    : `Das erste Weltbild steht ohne: ${sig} — die Arbeit ruhte ${AnazhRealm.WELTBILD_STILL_MS} ms.`) +
                    (taeter.length ? ` Täter: ${taeter.join(" · ")}` : ""),
                "WARN"
            );
        } else if (this._fernbildVoraus()) {
            // DAS BILD AUS DER FERNE STEHT (B2, `_fernbildDa`): jedes Ding im Blick trägt seine billigste ganze Stufe — der
            // Schirm bleibt, ab jetzt wählt jedes seine Stufe am Abstand und die Lücken zählen sie (`_stufeOffen`). Bis hier
            // wich er hier, und die Kronen glitten über 90 Bilder unter der Hand des Spielers von der Karte zu ihrer Stufe
            // (ankunft.K2, Radeon kalt 8ef49bef: 2,86 % Lücke, 85 % davon in den Kronen der drei nahen Laubbäume). Radeon kalt
            // ABAB je 3 Läufe: Lücke 1,17–3,03 → 0,02–0,04 %, t(Kontrolle) kalt 11,6–15,6 → 11,8–12,5 s (5322b4d2).
            st._fernbildDa = performance.now();
            this._ladeMarke("fernbild");
            return false;
        }
        this._weltbildSteht();
        return true;
    }

    // DER TÄTER EINER LÜCKE beim Namen (Gebot 10): das erste Ding, das sie offen hält (`zeuge` aus `_weltbildLuecken`) — seine Art,
    // Stufe und Abstand und warum es hält: ungebaut (keine Instanz, kein Mesh), vor seiner Stufe am Abstand (nach dem Bild aus der
    // Ferne) oder eine Stufe, deren Arena weder zeichnete noch vorbaute (`_stufeOffen`, ihr Schlüssel). null ohne Zeugen.
    _lueckeTaeter(l) {
        const e = l && l.zeuge;
        // der Wartende des Bilds (`_bildWartet`, der Term „zeichnung"): sein Objekt, sein Stoff, das Etikett seiner Pipeline
        if (e && e.programm) return `${e.programm} nicht gezeichnet`;
        if (!e || !e.position) return null;
        const p = this.state.playerMesh ? this.state.playerMesh.position : e.position;
        const wer = `${this._foundryPresetForEntry(e) || e.type} L${e._lodLevel} in ${Math.round(Math.hypot(e.position.x - p.x, e.position.z - p.z))} m`;
        if (!this._archIsRendered(e)) return `${wer} ungebaut`;
        if (!this._imStufenVorlauf(e) && e._lodAmAbstand !== true) return `${wer} vor seiner Stufe am Abstand`;
        const E = this._erstZeichnung;
        const G = this.state.archInstanceGroups;
        const offen = (e.instSlots || [])
            .map((ref) => [ref.key, G && G.get(ref.key)])
            .filter(([, g]) => g && g.mesh.layers.mask & 1)
            .filter(([, g]) => !(g.mesh.__arena && E && this._arenaImBild(E, g.mesh.__arena)))
            .map(([k]) => k);
        return `${wer} ${this._imStufenVorlauf(e) ? "im Stufen-Vorlauf" : "auf seiner Stufe"}, ${offen.length ? "Arena ohne Programm: " + offen.join(", ") : "wartet auf das Bild nach seinen Arenen"}`;
    }

    // Der EINE Schreiber des ersten Weltbilds: seine Zeit (`_weltbildDa`, ab Navigation — gate:boot-stage liest sie), das
    // Ereignis für jeden Wartenden (`_weltbildKommt`), dann weicht der Ladeschirm — über der Stufe am Abstand (`_fernbildDa`).
    _weltbildSteht() {
        const st = this.state;
        st._weltbildDa = performance.now();
        this._ladeMarke("weltbild");
        this._foundryErneuernFrei(); // die letzte Fassung trug das Bild — jetzt baut jeder Studio-Faden sie nach (einheit15)
        st._nachlauf = 0;
        st._rundumDa = null;
        const w = st._weltbildWarten;
        st._weltbildWarten = null;
        if (w) w.erfuellt(st._weltbildDa);
        this._ladeschirmWeg();
        this._spielerTat("ankunft"); // der Spieler ist da: das Laden ist keine Ruhe (leben-core tatLesung)
    }
    // DER KOPF DER ANKUNFTS-KETTE geht mit dem Buch (`_foundryIngestBook`, B5), vor jedem Baum ins Werk: der Leib des Spielers
    // (`_ofenSpielerVorlagen`, die Stufe seines ersten Bilds — K60-2: bestellte erst der nächste Takt, stand der Guss hinter
    // zwölf Bäumen); er wartet im Werk hinter dem Blatt-Atlas. Das Start-Dorf ist ein WARTENDER am Buch (`_startDorfAmBuch`,
    // K22): rief der Ingest seinen Export, schloss die Dorf-Kette über die Ort-Wahl (`_ortWahl`) einen Zeit-Kreis
    // zurück in den Ingest (gate:v1-pfad W7).
    _buchKoepfe() {
        if (this.state._deferredAvatarSoul) this._ofenSpielerVorlagen();
    }

    // DIE ANKUNFT AUS DER FERNE (B2, die EINE Zahl der Ankunfts-Stufe): bis das Bild aus der Ferne steht (`_fernbildDa`), misst
    // jede Stufen-Wahl jedes Ding, als stünde der Spieler ANKUNFT_FERNE-mal weiter weg — der Baum trägt seine Karte (die
    // Höhen-Stufe L1 und der Bake, nie die L0), der Bau seine Grobstufe (die L2 und ihr Wurf): dieses Bild wartet auf keine
    // feinere Stufe als die billigste ganze. Danach misst sie am Abstand (1), noch unter dem Ladeschirm: jede Baum-Gestalt
    // verfeinert durch ihr bestehendes Band (Lehre 26), der Bau nach seinen Grenzen, und das erste Weltbild steht erst über
    // der Stufe am Abstand (`_stufeOffen`). Bis ankunft.K2 glitt der Faktor erst nach dem Weltbild über 90 gezeichnete Bilder
    // auf 1 — der Spieler hielt die Kontrolle über Kronen mitten im Band-Wechsel. Die Ferne ist kein Zustand der Hysterese
    // (`_archStufeUrteil`, w4-genesis-tore): was sie setzte, wählt danach am Abstand — das Ring-Tor in 11 m trägt seine L1, nie
    // die L2 der Ankunft. Zwei Leser, EINE Zahl: die Wahrnehmungs-Distanz der Karten-Arten (`_lodPerceptionDistance`, CPU-Wahl
    // UND Shader-Maske `uLodPerf`) und die Grenzen der Bauten (`_tickArchitectureLOD`, `_foundryLodForEntry`). Ohne
    // Studio-Welt trägt keine Karte: 1.
    _ankunftsFerne() {
        const st = this.state;
        return !st._weltbildDa && !st._fernbildDa && this._foundryEnabled() ? AnazhRealm.ANKUNFT_FERNE : 1;
    }
    // Steht das Bild aus der Ferne noch aus? Unter dem Ladeschirm, solange jede Stufen-Wahl die Ferne misst — die EINE Frage für
    // den Schritt in `_ankunftsBild` und den Term „zeichnung" (`_weltbildLuecken`); der Null-Renderer kennt die Stufe nicht.
    _fernbildVoraus() {
        return this._ankunftsFerne() > 1 && this._ladeTakt();
    }

    // DER STUFEN-VORLAUF (profiband K4 „keine Hänger", Hänger-Linse 25.10.) — das Gegenstück der Ferne: unter dem Ladeschirm
    // trägt je Karten-Art der nächste Baum im ersten Blick seine L1 (die Höhen-Stufe, die seine Karte schon dockte), voll
    // gehalten und ohne Band-Partner, damit das Programm jeder Stufen-Arena in jedem Pass entsteht, bevor der Spieler die
    // Kontrolle hat. Befund headless (Mess-Wiese, `haenger 60 --wandern bahn`, 4 von 4 Sitzungen): der EINE einmalige Auftrag
    // im Gang war der kalte Programm-Schlüssel der Tannen-Arena (1–2 Knoten-Bauten Σ 52–158 ms, 2–4 Shader-Module, 1–2
    // Pipelines); die Radeon (loadScale 0,01–0,06) trifft die L1-Grenze erst im Gang — je Sitzung EIN GPU-Hänger 200–243 ms —,
    // die GTX (0,29–0,57) vor der Messung. Einmal gebaut, bleibt das Programm der Sitzung (`_renderObjekteLoesen`: der
    // Knoten-Bau gehört seinem Schlüssel, die Pipeline dem Cache). Die Wahl läuft je Lade-Bild mit den Lücken
    // (`_weltbildLuecken`), der Baum hält das Bild als wachsender („bauten"), bis seine Arenen zeichneten (`_stufeOffen`);
    // die Kaskaden, deren Box er nicht trifft, baut der Vorbau der Erst-Zeichnung nach dem Bild (`_vorbauWahl`). Er trägt seine L1
    // bis zum Bild aus der Ferne (`_fernbildDa`) — danach wählt er unter dem Ladeschirm am Abstand. Der Null-Renderer baut keine
    // Programme: dort wählt sie nie.
    _stufenVorlaufWahl(p, R, imBlick) {
        const st = this.state;
        if (st._weltbildDa || st._fernbildDa || !st.renderer || st.renderer._isHeadlessNull) return;
        const V =
            this._vorlauf ||
            (this._vorlauf = {
                arten: new Map(),
                eintraege: new WeakSet(),
                artVon: new Map(),
                t: 0,
            });
        const jetzt = performance.now();
        if (jetzt - V.t < AnazhRealm.LADE_BILD_MS) return;
        V.t = jetzt;
        const best = new Map();
        // (die Nähe des Spielers aus dem Blocker-Netz, nie der Bestand — dieselbe Frage wie die Bauten der Lücken, ankunft5)
        for (const e of this._blockerUmPlatz(p.x, p.z, R, [])) {
            if (!e || !e.position || !e._lodSpecies || !Number.isFinite(e._lodVariantIndex)) continue;
            const d2 = (e.position.x - p.x) ** 2 + (e.position.z - p.z) ** 2;
            if (d2 > R * R || !imBlick(e.position.x, e.position.z)) continue;
            if (!V.artVon.has(e._lodSpecies)) {
                const preset = this._foundryPresetForEntry(e);
                V.artVon.set(e._lodSpecies, preset && this._foundryPresetIsTree(preset) ? preset : null);
            }
            const preset = V.artVon.get(e._lodSpecies);
            if (!preset || V.arten.has(preset) || (best.has(preset) && best.get(preset).d2 <= d2)) continue;
            if (this._foundryStufeBereit(e, preset, 1)) best.set(preset, { e, d2 });
        }
        for (const [preset, { e }] of best) {
            V.arten.set(preset, e);
            V.eintraege.add(e);
            this._cullWecken(e); // seine Wunsch-Stufe wechselt: schlief er auf einer Zusage (`_schlafen`), fragt er neu
        }
        if (best.size) this._bauRegt(); // die Stufen-Wahl geht
    }
    _imStufenVorlauf(e) {
        const st = this.state;
        return !!this._vorlauf && !st._weltbildDa && !st._fernbildDa && this._vorlauf.eintraege.has(e);
    }
    // STEHT DIE STUFE IM BILD? (unter dem Ladeschirm, „bauten" in `_weltbildLuecken`) — der Vorlauf-Baum trägt seine L1, nach
    // dem Bild aus der Ferne (`_fernbildDa`) jedes Ding, dessen Stufe der Takt wählt (`_archStufeWaehlt`), seine Wahl am Abstand
    // (`_lodAmAbstand`, `_archStufeUrteil`). Trägt ein Baum dann eine feine Stufe (L0, L1 — seine Karte stand schon im Bild aus
    // der Ferne), tritt die Probe seines Programms dazu wie beim Vorlauf; ein Bau nicht (ein Fels auf seiner Grobstufe zeichnet nie
    // im Hauptbild: zacken L2 in 38 m hielt den Schirm bis zur Ruhe-Uhr, Radeon kalt ae066b23). Die Probe: jede seiner Gruppen,
    // die das Hauptbild sieht, trat in ihre Arena, die Arena zeichnete (`gezeichnet` der Erst-Zeichnung) ODER fand sich ohne
    // Draw (`_arenaImBild`: keine ihrer Instanzen fällt in den Kegel der Kamera — ihr Vorbau ist vorgemerkt und baut nach dem
    // Bild), und danach lief ein weiteres Bild auf dieser Stufe (die GPU-Leine zählt sie): in ihm zeichnete jede Kaskade, in die
    // er wirft — ein Wurf-Teil (Ebene 0 aus) lebt nur in den Kaskaden. Befund b-ankunft (Radeon kalt, main 8f1802b1, 4 von 4 Läufen): die Rinde der Birke in 31 m am Rand des Blicks
    // zeichnete nie, ihr Programm stand vorgebaut — der Baum hielt das Bild, bis die Ruhe-Uhr nach 15 s laut wich (das halbe
    // Weltbild). Ohne Arena (WebGL2) zeichnet der Zeichner im Bild.
    _stufeOffen(e) {
        const st = this.state;
        const vorlauf = this._imStufenVorlauf(e);
        if (!vorlauf && !(st._fernbildDa && !st._weltbildDa && this._archStufeWaehlt(e))) return false;
        if (vorlauf ? e._lodLevel !== 1 : e._lodAmAbstand !== true) return true;
        if (!e.instSlots || !e.instSlots.length) return vorlauf;
        if (!vorlauf && !(e._lodSpecies && e._lodLevel <= 1)) return false;
        const L = this._gpuLeine;
        if (AnazhRealm.__arenaOhne || !L) return false;
        const G = st.archInstanceGroups;
        const E = this._erstZeichnung;
        for (const ref of e.instSlots) {
            const g = G && G.get(ref.key);
            if (!g || (g.mesh.layers.mask & 1) === 0) continue;
            const a = g.mesh.__arena;
            if (!a || !E || !this._arenaImBild(E, a)) return true;
        }
        const B = this._stufeBild || (this._stufeBild = new WeakMap());
        let b = B.get(e);
        if (!b || b.lod !== e._lodLevel) B.set(e, (b = { lod: e._lodLevel, n: L.gerendert }));
        return L.gerendert <= b.n;
    }
    // Hat die Arena ihr erstes Bild hinter sich? Sie zeichnete, ihr Vorbau baute, oder sie fand sich ohne Draw und merkte ihn
    // für nach dem Bild vor (die Erst-Zeichnung, `_configureRenderer`)
    _arenaImBild(E, a) {
        return E.gezeichnet.has(a) || E.vorgebaut.has(a) || E.vorgemerkt.has(a);
    }

    // DER BLICK DES ERSTEN BILDS (B3d; ankunft1 der Stumpf): das erste Weltbild ist, was der Spieler sieht — der Kegelstumpf der
    // Haupt-Kamera vom Auge der Stufen (`_lodAuge`; in Third die Kamera auf ihrer Kugel) in der EINEN Vorwärts-Richtung mit ihrem
    // Nick (`state.yaw`, `state.pitch`, `_blickVorn`), so breit und hoch wie ihr Bildwinkel (fov × aspect), dazu die Kugel um das
    // Auge, die den Spieler trägt (sein Abstand + nahM) — das Gesetz ist der Schirm-Wert (`AnazhRealm._schirmVon`, Cesium 3D Tiles
    // 2019). Befund OMEN 1610-ankunft-menge (GTX kalt): das Tor wartete rundum auf die ganze Mesh-Zone und jede Karte — 33,4 von 71
    // Bahn-Sekunden lagen außer Blick. Bis ankunft1 war der Blick ein waagrechter Kegel ohne Nick plus 15° Rand je Seite
    // (`randGrad`): das erste Bild wartete auf einen Streifen, den der Schirm nicht zeigt — bei 16:9 und 75° ein Viertel mehr Kegel
    // (2 × 15° auf 108°). Gemerkt je Stand von Kamera, Gier, Nick, Bildwinkel, Bildhöhe und Spieler: der Rang der Foundry-Schlange
    // fragt ihn je Wartenden. null = kein Spieler.
    _ersterBlick() {
        const st = this.state;
        const pm = st.playerMesh;
        if (!pm) return null;
        const cam = st.camera;
        const c = cam ? cam.position : pm.position;
        const p = pm.position;
        const yaw = Number.isFinite(st.yaw) ? st.yaw : 0;
        const nick = Number.isFinite(st.pitch) ? st.pitch : 0;
        const fov = cam && cam.fov > 0 ? cam.fov : 75;
        const asp = cam && cam.aspect > 0 ? cam.aspect : 1;
        const el = st.renderer && st.renderer.domElement;
        const h = el && el.height > 0 ? el.height : globalThis.innerHeight > 0 ? globalThis.innerHeight : 1080;
        const B = this._ersterBlickWert;
        if (
            B &&
            B.yaw === yaw &&
            B.nick === nick &&
            B.fov === fov &&
            B.asp === asp &&
            B.h === h &&
            B.cx === c.x &&
            B.cy === c.y &&
            B.cz === c.z &&
            B.px === p.x &&
            B.py === p.y &&
            B.pz === p.z
        )
            return B;
        const auge = this._lodAuge();
        const S = AnazhRealm._schirmVon(
            auge,
            this._blickVorn(yaw, nick),
            fov,
            asp,
            h,
            Math.hypot(p.x - auge.x, p.y - auge.y, p.z - auge.z) + AnazhRealm.ERSTER_BLICK.nahM
        );
        return (this._ersterBlickWert = Object.assign(S, { yaw, nick, fov, asp, h, cx: c.x, cy: c.y, cz: c.z, px: p.x, py: p.y, pz: p.z })); // prettier-ignore
    }
    // Liegt ein Ding (Mitte x/z, Radius r in m, Höhe y — ohne sie der Fuß des Spielers) im Blick des ersten Bilds? Schneidet seine
    // Kugel den Stumpf (`_imSchirm`) — die Frage des RANGS: was der Schirm zeigt, geht zuerst. Ohne Spieler liegt alles darin.
    _imErstenBlick(x, z, r, y) {
        const B = this._ersterBlick();
        if (!B) return true;
        const D = this._schirmDing || (this._schirmDing = { x: 0, y: 0, z: 0, r: 0 });
        D.x = x;
        D.y = Number.isFinite(y) ? y : B.py;
        D.z = z;
        D.r = r > 0 ? r : 0;
        return AnazhRealm._imSchirm(D, B);
    }
    // HÄLT DAS DING DAS ERSTE BILD? (ankunft1) — die Frage der LÜCKE: sein Schirm-Wert (`_schirmWert`, Pixel seines Durchmessers)
    // erreicht die Fehler-Grenze (`SCHIRM.ssePx`, Cesium 16 px): fehlt es, fehlt dem Bild mehr als ein Fehler, den die Profis dulden.
    // Darunter strömt es nach dem Bild nach (der Rang trägt es weiter im Blick zuerst). Ohne Spieler hält alles.
    _haeltErstesBild(x, z, r, y) {
        return this._schirmWertVon(x, z, r, y) >= AnazhRealm.SCHIRM.ssePx;
    }
    _schirmWertVon(x, z, r, y) {
        const B = this._ersterBlick();
        if (!B) return Infinity;
        const D = this._schirmDing || (this._schirmDing = { x: 0, y: 0, z: 0, r: 0 });
        D.x = x;
        D.y = Number.isFinite(y) ? y : B.py;
        D.z = z;
        D.r = r > 0 ? r : 0;
        return AnazhRealm._schirmWert(D, B);
    }
    // Der Schlüssel des Blicks im Rang der Foundry-Schlange (`_foundryAuftragD2`): bis das erste Weltbild steht, trägt ein Ding
    // außer Blick ERSTER_BLICK.ausserD2 obenauf — nah zuerst gilt in beiden Hälften; `_weltbildSteht` nimmt ihn wieder ab.
    // DER BLICK ZUERST AUCH NACH DEM SPRUNG (ankunft3): solange der Wald einer Ankunft im Blick offen ist (`_ankunftWaldOffen`: ein
    // Sprung, eine andere Welt), trägt er ihn wieder — jede Schlange, die nach dem EINEN Rang reiht (Pflanzung, Saat, Foundry,
    // Karten), nimmt zuerst, was der Schirm am neuen Ort zeigt. Nur der Rang, nie die Lücke: was außer Blick liegt, wartet nicht
    // (`_blickDerAnkunft` bleibt rundum). Bis hier reihte nach dem ersten Weltbild jede Schlange rundum nah zuerst: an −2600 −7300
    // (7.12.) setzte die Pflanzung 1 587 Bäume rundum, während 865 im Blick warteten.
    // `r` (optional, B1c): der Radius des Dings — der Pflanz-Chunk, auf den eine Zelle des Walds wartet (`_waldHalterBlick`)
    _blickRang(x, z, r) {
        const E = AnazhRealm.ERSTER_BLICK;
        const nurBlick = !this.state._weltbildDa || !!this._sprungVorhang || this._ankunftWaldOffen();
        return !nurBlick || this._imErstenBlick(x, z, r > 0 ? r : E.dingM) ? 0 : E.ausserD2;
    }
    // Der Term „dorf“ des Plans (B1d, `_weltbildLuecken`): liegt ein Plan vor (geplant `_autoSettlementPendingOrt`, unterwegs
    // `_stlWegePending`, fällig `_dorfWiederkehrZelle`), hält er die Ankunft nur mit seinem Ort im Blick (`imBlick`, Radius das Reich
    // des Orts). Der Nerv `dorfPlanHaelt`: ein Plan außer Blick über 3 s, während ein Ort im Blick fällig ist, bricht beim Namen.
    // → true, wenn ein Plan vorliegt (im Blick oder nicht: dann gründet kein Start-Dorf dahinter).
    _dorfPlanLuecke(p, imBlick, luecke) {
        const geplant = !!this._autoSettlementPendingKey;
        const unterwegs = geplant ? this._autoSettlementPendingOrt : this._stlWegePending;
        const faellig = !unterwegs && !geplant && this._autoSettlementChannelLive() && this._dorfWiederkehrZelle(p);
        const o = faellig ? faellig[1] : unterwegs;
        if (!o && !geplant) return false;
        const da = !o || !Number.isFinite(o.x) || imBlick(o.x, o.z, this._siedlungMehrM(o.nH));
        // DER EINE HALTER MIT NAMEN UND ZAHL (B1d): der Plan, der Export unterwegs oder der fällige Ort und wer den Platz hält —
        // bis B1d hielt der nackte Satz „das Dorf kehrt wieder“ die Stufe bauten an der OMEN 160 s, ohne dass einer ihn nannte
        const q = this._autoSettlementQueue;
        const platz = q ? `der Platz trägt den Zug ${q.cellKey} (${q.plan ? q.plan.slots.length - q.idx : "?"} Lose)` : "der Platz ist frei"; // prettier-ignore
        const halter = geplant
            ? `Plan ${this._autoSettlementPendingKey} unterwegs`
            : faellig
              ? `Ort ${faellig[0]} (${faellig[1].nH} Häuser) fällig, ${platz}`
              : `Export ${unterwegs.k || "?"} (${unterwegs.nH} Häuser) unterwegs`;
        if (da)
            luecke("dorf", [geplant ? "ankunft.dorf-geplant" : "ankunft.dorf-kehrt"], !faellig, 1, undefined, halter);
        // der Nerv des Platzes (`dorfPlatzWeicht`): ein fälliger Ort, vor dem ein Zug ohne Haus im Blick den Platz über
        // DORF_PLAN.haltS hält, bricht beim Namen — der Takt hätte ihn weichen lassen müssen (`_dorfZugWeicht`)
        if (!(faellig && q && !q.gang)) this._dorfPlatzSeit = 0;
        else if (!this._dorfPlatzSeit)
            this._dorfPlatzSeit = performance.now(); // Instanz-Feld (die _editSaveTimer-Klasse)
        else if (this._dorfPlatzSeit > 0) {
            const g = AnazhRealm.dorfPlanHaelt(false, (performance.now() - this._dorfPlatzSeit) / 1000);
            if (g && AnazhRealm.dorfPlatzWeicht(this._dorfZugImSchirm(q, p), true)) {
                this._dorfPlatzSeit = -1;
                this._bruchMelden(`DORF-PLATZ: ${halter} — ${g} — Täter stamm/siedlung-ort.js _dorfZugWeicht`);
            }
        }
        if (!da && unterwegs && !unterwegs.gemeldet && Number.isFinite(unterwegs.seit)) {
            const wk = this._autoSettlementChannelLive() && this._dorfWiederkehrZelle(p);
            const g =
                wk && imBlick(wk[1].x, wk[1].z, this._siedlungMehrM(wk[1].nH))
                    ? AnazhRealm.dorfPlanHaelt(false, (performance.now() - unterwegs.seit) / 1000)
                    : "";
            if (g) {
                unterwegs.gemeldet = true;
                this._bruchMelden(
                    `DORF-PLAN bei ${Math.round(o.x)}/${Math.round(o.z)}: ${g} (Ort im Blick ${wk[0]}) — Täter stamm/siedlung-ort.js _dorfWiederkehrZelle (dorfOrtRang)`
                );
            }
        }
        return true;
    }
    // Gilt ein Ding (Mitte x/z, Radius r) für die Ankunft JETZT? Bis das erste Weltbild steht nur im Blick, danach rundum —
    // die EINE Frage hinter dem Rang der Schlange und der Pflanzung (Lehre 14/25): die Saat eines Chunks (`_foliageChunkInRadius`),
    // eine neue Streu-Region (`_tickScatterStreaming`), der Baum der Pflanz-Schlange (`_tickPendingVegSpawns`, über
    // `_rangImErstenBlick`) und die Kachel der Nah-Wiese, ihrer Ferne und der Nah-Streu (`_nahKachelWartet`) außer Blick warten
    // auf den Nachlauf. Bis hierher säte, streute und setzte der Lade-Takt den ganzen
    // Ring vor dem Bild — je länger der Boot, desto mehr (Radeon kalt, die Kalt-Zeile: die Klasse Pflanzen 5,5–6,4 s Haupt-Faden
    // bei 34–52 s, mit der Frage 2,2 s bei 13 s; bei 11 s Boot trägt der Blick allein 1,7–2,2 s, fast ganz Streu).
    // UNTER DEM VORHANG DES SPRUNGS (ankunft2, `_sprungVorhangWache`) wartet außer Blick wieder, was vor dem ersten Weltbild wartet:
    // der neue Ort steht im Schirm zuerst, der Rest folgt, sobald er fiel
    _blickDerAnkunft(x, z, r) {
        return (!!this.state._weltbildDa && !this._sprungVorhang) || this._imErstenBlick(x, z, r);
    }
    // Der Rang eines Auftrags (`_foundryAuftragD2`) im Blick des ersten Bilds: außer Blick trägt er ERSTER_BLICK.ausserD2. Die
    // Frage gilt nur VOR dem Bild — danach ist der Blick rundum: ein Rang ohne Ort (Vorrat, Karte ohne Leser: ∞) läge sonst
    // für immer außer Blick, und die Pumpe gäbe ihm nur die leere Bahn (CI 39003506058, gate:takt T5–T8: im Flug 1 statt 12).
    _rangImErstenBlick(rang) {
        return (!!this.state._weltbildDa && !this._sprungVorhang) || rang < AnazhRealm.ERSTER_BLICK.ausserD2;
    }
    // Liegt der Leser (`wo`: Ort, Zahl d² mit Blick-Schlüssel oder ein Rang-Datensatz) im Blick? Die Frage der LÜCKE, nie des
    // Rangs: vor und nach dem Bild dieselbe (`_imErstenBlick`; eine Zahl trägt den Blick nur vor dem Bild, `_blickRang`). Leser:
    // die Karte (`_karteImBlick` an ihren Lesern, neu je Blick) und der Wecker der Streu (`_bildWartet`). Bis ankunft.K2 fragten sie
    // den Rang (`_rangImBild`), der ab dem Bild alles hineinnimmt — `_weltbildFehlt()` zählte nach der Kontrolle jede Karte der
    // Back-Schlange und jedes aufgeschobene Wald-Stück im Blick (Radeon kalt 8ef49bef: 3 ferne Bäume, 4 Wald-Stücke offen).
    _rangImBlick(wo) {
        const w = wo && wo.rangSatz === true ? wo.wo : wo;
        if (w && typeof w === "object")
            return (
                Number.isFinite(w.x) &&
                Number.isFinite(w.z) &&
                this._haeltErstesBild(w.x, w.z, AnazhRealm.ERSTER_BLICK.dingM)
            );
        return Number.isFinite(w) && w < AnazhRealm.ERSTER_BLICK.ausserD2;
    }

    // Was dem ersten Weltbild fehlt — leer heißt: es steht. Je Lücke ein Satz für die Stand-Zeile (mit ihrer Zahl, die sinkt,
    // solange die Welt wächst): der Boden bis zum Existenz-Boden des Rings (RING_EXIST_FLOOR, sein Sprung unter dem Ladeschirm), der
    // Horizont, der Leib, das Buch der Studios — und IM BLICK (`_imErstenBlick`, B3d) jeder Bau und Baum der Mesh-Zone
    // (`architectureCullingRadius`) gezeichnet, jede Streu-Region, die der Streamer holt, gebaut (`_streuWartet`: keine fehlt,
    // keine wartet auf ihr Asset), keine Karte offen, deren Leser im Blick steht, kein Dorf der Ankunft im Werden (fällig, im
    // Export oder mit Häusern im Blick in der Schlange). Was dahinter liegt, folgt nah zuerst (der Rundblick, gate:ankunft L2a).
    // Jede Lücke hat ihren Leser im ersten Frame; der Vorrat (`_foundryPrefetchLibrary`) hat keinen und hält das Bild nie
    // (K30: das Tor wartete auf `f._prefetching` — Wagen, Siedlungs-Probe, alle Gestalten des Buchs; kalt 25–30 s). Der
    // Stufen-Vorlauf (`_stufenVorlaufWahl`) hält es als wachsender Baum: sein Leser ist der erste Schritt in den Wald, je
    // Karten-Art EIN Baum, gedockt mit seiner Karte.
    _weltbildFehlt(rundum) {
        return this._weltbildLuecken(rundum).map((l) => l.satz);
    }

    // DER HORIZONT IST GETEILT, SOBALD ER DEN BODEN DES BILDS TRÄGT (ankunftg2; Schöpfer 7.12.: „keine Stufe öffnet sich wieder, die
    // schon geschlossen hatte“): die Schale 0 hält das Bild, bis eine Teilung geliefert ist (`T.geteilt`, `_fernRingTeilung`), die zur
    // Lage steht und zu der Maske, bei der der Boden des Bilds (`boden`: jeder Chunk bis RING_EXIST_FLOOR im Blick, rundum jeder)
    // zuletzt ganz wurde (`fr._bodenGanz`). Jede Regung der Maske danach — ein Chunk außer Blick, eine Stufe des Rings dahinter —
    // urteilt die Naht neu, ohne ein Loch im Bild: der Ring zeichnet mit der Teilung, die den Boden des Bilds schon trägt. Fehlt dem
    // Bild wieder Boden, gilt die strenge Frage, bis er ganz ist. Bis hier hielt jede Regung den Term: an 4490 (Reload 7.12. 08:50Z,
    // GTX 1050) schloss der Horizont nach 121,6 s, öffnete mit 52 Ständen der Maske immer wieder und hielt die Stufe boden bis 258,4 s.
    // Band: Unreal World Partition — eine Zelle ist geladen, wenn die Quelle des Streamings sie hat; was danach außer Sicht nachlädt,
    // hält kein `bBlockOnSlowLoading`.
    _horizontOffen(fr, boden, rundum) {
        const G = fr._bodenGanz || (fr._bodenGanz = { blick: null, rundum: null });
        const k = rundum ? "rundum" : "blick";
        if (boden) G[k] = null;
        else if (G[k] == null) G[k] = fr.maske.ver | 0;
        if (this._fernRingGeteilt(fr)) return false;
        const g = fr.teilung.geteilt;
        return !(g && g[1] === (fr.xzGen | 0) && G[k] != null && g[0] >= G[k]);
    }
    // der Halter des Horizonts in einer Zeile (die Uhr der Ankunft nennt ihn je Stufe, `_ankunftHalter`)
    _horizontHalter(fr, rundum) {
        const G = fr._bodenGanz || {};
        const g = fr.teilung.geteilt;
        const ganz = G[rundum ? "rundum" : "blick"];
        const T = fr.teilung;
        const U = fr._fadenMs;
        const s = (t) => (t != null ? ((performance.now() - t) / 1000).toFixed(1) : "?");
        return `Teilung der Schale 0 (gelaende-fern _fernRingTeilung: Maske ${fr.maske.ver | 0} · geteilt ${g ? g[0] : "nie"}${g && g[1] !== (fr.xzGen | 0) ? " (andere Lage)" : ""} · Boden des Bilds ganz ${ganz == null ? "nicht" : `bei ${ganz}`}${T.flug ? ` · im Flug seit ${s(T.flugT0)} s an ${T.bahn} hinter ${T.vorIhr | 0}` : ""}${T.uhr ? ` · die letzte wartete ${Math.round(T.uhr[0])} ms, rechnete ${Math.round(T.uhr[1])}, zurück ${Math.round(T.uhr[2])}` : ""} · Ring ganz seit ${s(fr._bereitT)} s, gewachsen in ${fr._bereitT && fr._bestelltT ? ((fr._bereitT - fr._bestelltT) / 1000).toFixed(1) : "?"} s (die letzte Antwort des Fadens nach ${fr._alleDaT && fr._bestelltT ? ((fr._alleDaT - fr._bestelltT) / 1000).toFixed(1) : "?"} s; ${U ? `Faden ms Boden ${Math.round(U[0])} · Krone ${Math.round(U[1])} · Nass+Fluss ${Math.round(U[2])} · Farbe+Dach ${Math.round(U[3])} in ${U[4]} Scheiben` : "Faden ms ?"}) · Runde ${T.runden | 0})`; // prettier-ignore
    }

    // DIE TERME DES ERSTEN WELTBILDS (K60): je Leser des ersten Frames EIN Term mit Namen aus der Liste `WELTBILD_TERME` und
    // seinem Satz. Die Ankunfts-Linse (gate:ankunft L2a) liest die Liste und stellt je Term einen Fall her — ein Term ohne
    // Fall ist ROT beim Namen (die Pflanz-Schlange kam in K60 ohne Fall dazu: ihr Streichen wäre grün geblieben).
    // `rundum`: jede Richtung zählt (der Nachlauf, `_nachlaufTakt`), nicht nur der Blick.
    _weltbildLuecken(rundum) {
        const st = this.state;
        const out = [];
        // `arbeitet`: für diese Lücke ist etwas unterwegs (ein Faden baut an ihr) — die Ruhe-Uhr von `_ankunftsBild` steht;
        // `n`: so viele Löcher trägt sie (der Rundblick zählt sie); `zeuge`: das erste Ding, das sie offen hält — weicht der
        // Ladeschirm laut, nennt sein Satz den Täter (`_lueckeTaeter`)
        // `halter` (optional): WAS die Lücke hält, in einer Zeile mit Buch und Stelle (die Uhr der Ankunft nennt je Stufe den
        // Term, der sie am längsten hielt, mit dieser Zeile — `_ankunftStufenTakt`)
        const luecke = (term, zeile, arbeitet, n, zeuge, halter) =>
            out.push({
                term,
                zeile,
                satz: AnazhRealm._tIn("de", zeile[0], zeile[1]),
                arbeitet: !!arbeitet,
                n: n > 0 ? n : 1,
                zeuge,
                ...(halter ? { halter } : {}),
            });
        const pm = st.playerMesh;
        if (!pm) {
            luecke("welt", ["ankunft.welt"]);
            return out;
        }
        // im Blick (B3d): ein Ding mit seinem Radius (ERSTER_BLICK.dingM), ein Boden-Stück mit seiner halben Diagonale — es hält das
        // Bild, wenn sein Schirm-Wert die Fehler-Grenze erreicht (`_haeltErstesBild`, ankunft1: nur was der Stumpf zeigt, nie ein Rand)
        const ding = AnazhRealm.ERSTER_BLICK.dingM;
        const imBlick = (x, z, r, y) => !!rundum || this._haeltErstesBild(x, z, r > 0 ? r : ding, y);
        const { span } = this._voxelChunkConfig();
        const chunkImBlick = (cx, cz) => imBlick((cx + 0.5) * span, (cz + 0.5) * span, span * Math.SQRT1_2);
        // DER BODEN IM BILD (B-Blick): der Ring bis zum Existenz-Boden, soweit die Ankunft ihn sieht — der Chunk des Spielers
        // immer, rundum (der Nachlauf) jeder; was dahinter liegt, baut der Ring in jedem Takt mit seiner eigenen Kappe (`_tickVoxelChunkStreaming`).
        // Bis B-Blick wartete das Bild auf den Boden hinter dem Spieler (GTX kalt: 40 von 122 Ring-Rufen und 10 von 44 Einbauten
        // außer Blick, 0,8 s Haupt-Faden; p3/n2010/blick/f5.txt).
        const pc = st.lastPlayerVoxelChunk;
        const F = AnazhRealm.RING_EXIST_FLOOR;
        let boden = pc ? 0 : 1;
        for (let dz = -F; pc && dz <= F; dz++)
            for (let dx = -F; dx <= F; dx++) {
                const e = st.voxelChunks && st.voxelChunks.get(`${pc.cx + dx},${pc.cz + dz}`);
                if (!(e && (e.mesh || e.empty)) && (!(dx || dz) || chunkImBlick(pc.cx + dx, pc.cz + dz))) boden++;
            }
        // DER BODEN IM NEUBAU (A134, 15.12.: nach `tausch gelaende-core.js` baute die Welt 73 Kacheln neu, 51 → 16 über 44 s, die
        // Ankunft stand nach 10 s — eine Kachel im Neubau-Satz trägt ihr altes Gitter, der Ring oben sah sie als gebaut): jede
        // Kachel im Blick, die `_tickDirtyVoxelChunks` noch neu baut, und jede eines Boden-Tauschs, dessen neue Hydrosphäre noch
        // nicht kam (`_bodenNeu` markiert erst nach ihr), ist offener Boden — bis sie aus dem neuen Buch steht
        const neu = AnazhRealm.bodenNeubauOffen(st.dirtyVoxelChunks, st.voxelChunks, this._bodenNeuLauf, (k) => {
            const [cx, cz] = k.split(",").map(Number);
            return !!pc && cx === pc.cx && cz === pc.cz ? true : chunkImBlick(cx, cz);
        });
        if (boden || neu)
            luecke(
                "boden",
                ["ankunft.boden", { n: boden + neu }],
                (st.voxelWorkerPending && st.voxelWorkerPending.size > 0) || neu > 0,
                boden + neu,
                undefined,
                neu
                    ? `${neu} Kacheln im Neubau (_tickDirtyVoxelChunks, gelaende-chunks.js; _bodenNeu, studio-bruecke.js)`
                    : undefined
            );
        // DIE REISE IM BAU (A162): bis Form, Querschnitt, Boden, Pflanzen und Genesis am Ziel liefen, kennt die Welt weder Kacheln
        // im Neubau noch ein Dorf — ohne diesen Term meldete „steht“ die leere Lücke vor dem ersten Bau (`_ortTausch`, netz-portal.js)
        const reise = this._reiseLauf;
        if (reise) {
            const g = reise.glieder.length ? reise.glieder[reise.glieder.length - 1][0] : "Anfang";
            luecke("reise", ["ankunft.welt"], true, 1, reise.adresse, `der Bau der Reise nach ${reise.adresse} läuft, zuletzt ${g} (_ortTausch, netz-portal.js)`); // prettier-ignore
        }
        // DER GEZEICHNETE BODEN UNTER DEN FÜSSEN (A162): nach dem Bau hält der Term, bis die Fläche, die das Auge sieht, am Spieler
        // auf dem Gesetz des Ziels liegt (`reiseSichtBruch`, ≤ 1 m) — bis hier meldete „steht“ den Spieler über dem Netz der
        // Heimat (:4496 −1168 −652: gezeichnet 132,7 m, Gesetz 30,8 m). Hält er über 10 s, bricht er beim Namen (Zeuge, nie Tor)
        const sicht = !reise && this._reiseSicht;
        if (sicht) {
            const p = pm.position;
            // ZEHN PUNKTE UM DAS AUGE (Koordinator 16.12.: an −110/60 lag der gezeichnete Boden 30 m neben den Füßen bei 32,9 m,
            // das Gesetz sagte 52,1 m, und „steht“ fiel doch): der Term hält, bis jede Stelle des Rings auf dem Gesetz liegt
            let satz = null;
            for (const [x, z] of AnazhRealm.reiseSichtRing(p.x, p.z)) {
                // über einem Keller trägt das Feld den Raum des Hauses, das Netz nicht (gelaende-boden.js `_kellerLage`): dort sind
                // gezeichneter Boden und Gesetz nie gleich, das Haus deckt die Stelle — der Ring fragt sie nicht (OMEN heim −16 −49:
                // Netz null, Gesetz 64,7 m, das Auge hing 119 s über dem Ort, sobald der Grund des Dorfs mit der Ankunft lag)
                if (this._kellerLage(x, z)) continue;
                // das Netz glättet den Knick an der Kante einer Erdbau-Fläche: es darf in der Hülle des Gesetzes um die Stelle liegen
                // (`reiseSichtHuelle`; OMEN heim −74 54: Netz 61,63, Gesetz 60,60 flach neben dem Hang, das Auge hing 31 s)
                const [lo, hi] = AnazhRealm.reiseSichtHuelle((a, b) => this._voxelSurfaceY(a, b), x, z);
                satz = AnazhRealm.reiseSichtBruch(this._bodenSichtAt(x, z), this._voxelSurfaceY(x, z), 1, lo, hi);
                if (satz) {
                    satz = `${satz} bei ${Math.round(x)} ${Math.round(z)}`;
                    break;
                }
            }
            // KEIN LEIB DER VERLASSENEN ADRESSE (A167, `_ortLeiberFremd`, siedlung-wege.js): „steht“ erst, wenn Massen, Pflaster und
            // Zaun am Ziel nur seine eigenen sind — bis hier meldete die Reise „steht“ über dem Pflaster der Heimat (OMEN 16.12.)
            if (!satz) sicht.boden = true; // der Boden liegt: der Ort baut nicht mehr (`_reiseBaut`), die übrigen Bauer gehen
            const fremd = satz ? 0 : this._ortLeiberFremd();
            if (fremd) satz = `${fremd} Leiber der verlassenen Adresse gezeichnet`;
            const ms = Math.round(performance.now() - sicht.t0);
            if (!satz) {
                sicht.G.sichtMs = ms;
                this._reiseSicht = null;
            } else {
                luecke("reise", ["ankunft.welt"], true, 1, sicht.adresse, `${satz} (_ortTausch, netz-portal.js)`);
                if (ms > 10000 && !sicht.gemeldet) {
                    sicht.gemeldet = true;
                    this._bruchMelden(`REISE: ${satz} seit ${ms} ms an ${Math.round(p.x)} ${Math.round(p.z)} (${sicht.adresse}; ${this._reiseChunkStand(satz)}; Täter gelaende-boden.js _bodenNeu)`); // prettier-ignore
                }
            }
        }
        // DER HORIZONT (K60): der Fern-Ring zeigt seine Schalen erst ganz (`fr.ready`), das Feld-Panorama die Ferne erst
        // gemalt (`panoLaeufe`). Seit K60 zeichnet unter dem Ladeschirm die Scheibe den Ring allein (`_tickFernRing`) —
        // ohne diesen Term stand das Bild ohne Horizont (Prüfung K60-1: in 1 von 4 Kalt-Läufen am Kopf).
        if (this._fernRingGilt()) {
            const fr = st.fernRing;
            const fp = st.feldPass;
            if (!fr || !fr.ready)
                luecke(
                    "horizont",
                    [
                        "ankunft.horizont-waechst",
                        { pct: fr && fr.totalVerts ? Math.floor((100 * fr.cursor) / fr.totalVerts) : 0 },
                    ],
                    false,
                    1,
                    undefined,
                    fr
                        ? `Ring wächst (gelaende-fern _fernRingRefresh: seit ${((performance.now() - (fr._bestelltT || 0)) / 1000).toFixed(1)} s · Cursor ${fr.cursor} von ${fr.totalVerts} · bestellt ${fr.auftrag | 0} · im Flug ${fr.flug | 0} · hängen ${fr.einhaengen.length})` // prettier-ignore
                        : "kein Ring"
                );
            // die Teilung der Schale 0 im Fern-Faden (`_fernRingTeilung`, w14-ankunft-weg): bis sie den Boden des Bilds trägt,
            // zeichnete der Ring frei über dem Gebauten (`_horizontOffen`)
            else if (this._horizontOffen(fr, boden, rundum))
                luecke("horizont", ["ankunft.horizont-geteilt"], true, 1, undefined, this._horizontHalter(fr, rundum));
            // das Panorama malt nur, wer die Ferne auf der GPU zeichnet (`_weltMarchGezeichnet`; der Linsen-Hook trägt den Pass
            // auch headless, dort malt nie ein Panorama)
            else if (fp && this._weltMarchGezeichnet() && !(fp.panoLaeufe > 0))
                luecke("horizont", ["ankunft.horizont-gemalt"]);
        }
        // DAS LICHT DES ORTS (S7): die Belichtung steht aus dem Licht erst, wenn die Bestrahlungs-Tafel der EINEN Atmosphäre liegt
        // (`_belichtungAnker`, `_himmelsBestrahlung`) — bis dahin trüge das erste Bild die Belichtung des Ladens (1,0) und
        // spränge mit der ersten Tafel (Prüfung S7 Runde 2: die Ankunft in Dämmerung oder Nacht).
        if (!st._belichtungSteht) luecke("licht", ["ankunft.licht"], true);
        // DER LEIB DES SPIELERS (K60-2): sein Guss kommt aus dem Faden (`_leibBereit`, die zwei Vorlagen nach dem Buch) — bis
        // er steht, ist der Spieler der leere Anker, und kein Bild zeigt die Welt ohne ihn.
        if (st._deferredAvatarSoul) luecke("leib", ["ankunft.leib"], !!this._foundry);
        // DAS BILD IST GEZEICHNET (w28-bild-ganz): jeder Term hier zählt, was GESETZT ist — dieser, was das letzte Bild der
        // Welt-Szene zeichnen wollte und nicht zeichnete (`_bildWartet`: sein Knoten-Bau wartet oder seine Pipeline entsteht).
        // Ohne ihn stand das erste Weltbild ohne Karten-Wald, am Zweit-Boot ohne Boden (GTX 1050). Er arbeitet, solange er
        // offen ist (der GPU-Prozess übersetzt): die Ruhe-Uhr steht, der Deckel bricht beim Namen (`_ankunftsBild`). Er gilt dem
        // BILD, das der Ladeschirm freigibt: das Bild aus der Ferne davor (`_fernbildVoraus`) ist eine Stufe des Baus — hielte er
        // sie, entstünden die Programme der Stufen am Abstand erst nach denen der Ferne, eins nach dem andern statt zugleich;
        // und der Nachlauf (`rundum`) fragt die Welt hinter dem Spieler, dort zeichnet keiner.
        const wartet = rundum || this._fernbildVoraus() ? { n: 0 } : this._bildWartet();
        if (wartet.n)
            luecke(
                "zeichnung",
                wartet.n === 1 ? ["ankunft.zeichnung-eins"] : ["ankunft.zeichnung", { n: wartet.n }],
                true,
                wartet.n,
                wartet.zeuge
            );
        // DER ENTWURF BAUT SEINE NÄHE (A136, feld-dsl.js `_entwurfNaeheTakt`): ein gesetzter Entwurf im Blick, dessen Bauer die
        // Nähe des Auges noch baut, ist ein Bau, der läuft — das erste Bild zeigte sonst den gröberen Leib ohne die Streifen des Kleids
        const entwurfBaut = this._entwurfOffen();
        if (entwurfBaut)
            luecke("bauten", ["ankunft.bauten", { n: entwurfBaut }], true, entwurfBaut, null, "stamm/feld-dsl.js _entwurfNaeheTakt"); // prettier-ignore
        if (!this._foundryEnabled()) return out;
        const f = this._foundry;
        if (this._foundryBuchOffen()) {
            luecke("buch", ["ankunft.buch"], !!(f && f.worker));
            return out;
        }
        // DIE BUCH-UHR IN DEN LÜCKEN (ankunft5): im Takt trägt jeder Gang seinen Namen (`_perfSenseLap`) — die offene Ankunft fragt
        // die Lücken je Bild (`_ankunftStufenTakt`), bis hier stand ihr ganzer Preis als EIN Glied (Markt 4496 7.12.: 4,8 ms je Bild)
        const uhr = this._imTakt === true;
        if (uhr) this._perfSenseLap("_weltbildLuecken");
        // DAS TOR FRAGT AM ORT, DER LÄDT (ankunft2 10.12., B1b; Epic 2022, UE World Partition: der Player Controller IST die Streaming
        // Source, der Ladezustand jeder Zelle folgt allein ihr): jeder Streamer baut am Auge, das zeichnet (`_daseinAuge`, in der freien
        // Sicht die Kamera) — das Tor zählt seine Lücken am selben Ort. Bis hier zählte es am Leib: Radeon 10.12. in freier Sicht, reise
        // 600 −650, der Leib am Ziel, das Auge 1 768 m daheim — 6 Streu-Regionen „fehlt“, die kein Streamer je baute, bis zum Deckel 10 s
        const p = this._daseinAuge() || pm.position;
        const weicht = AnazhRealm._torOrtWeicht(p, this._streuQuelle, AnazhRealm.SCATTER.regionM);
        // der Zeuge urteilt erst nach einem Takt der Streu: wechselt das Auge (Sicht frei ↔ Leib, ein Sprung), zeigt `_streuQuelle`
        // bis zum nächsten Takt auf das alte — das ist kein fremder Ort, der Streamer zieht im nächsten Takt nach (LAPTOP 10.12.
        // „zählt bei −1 0, die Streu baut bei −1140 −659“ zwischen zwei Takten). Weicht er auch nach seinem Takt, ist es der Bruch.
        const takt = this._streuTakt | 0;
        this._torOrtTakt = weicht ? (this._torOrtTakt != null ? this._torOrtTakt : takt) : null;
        const steht = !!weicht && takt > this._torOrtTakt;
        if (steht && !this._torOrtGemeldet) this._bruchMelden(weicht);
        this._torOrtGemeldet = steht;
        const R = Number.isFinite(st.architectureCullingRadius) ? st.architectureCullingRadius : 150;
        this._stufenVorlaufWahl(p, R, imBlick);
        let ungebaut = 0;
        let zeuge = null;
        // DIE BAUTEN DER ANKUNFT AUS DER NÄHE, NIE AUS DEM BESTAND (ankunft5, Gebot 7): gefragt sind die Einträge im Radius der
        // Mesh-Zone um den Spieler — die Plätze des Blocker-Netzes um ihn (`_blockerUmPlatz`, Zellen BLOCKER_ZELLE m, in der Ordnung
        // des Bestands: der Zeuge bleibt derselbe). Bis hier ging die offene Ankunft je Bild jeden Eintrag der Welt (Markt Daetert
        // 4496 7.12.: 14 681 Einträge, 4,5 ms je Bild, solange „bauten“ offen stand). EIN BLICK MIT DEM CULL (A17): ein Haus der
        // Stadt, das der Kegel des Culls nicht trägt (`_stadtAusserKegel` — seine Kiste IST sein Bild, der Cull baut es dort nie),
        // ist keine Lücke; bis hier fragte der Term den Kegel der Kamera, der Cull den des Auges, und wo sie auseinanderlagen,
        // hielt ein Haus „ohne Bild“ die Ankunft, das nie gebaut wurde (OMEN, alemannisch #244348 in 63 m: 17 902 s).
        // EIN PRÄDIKAT MIT DER KETTE (ankunft2, A17): ohne Bild ist, was die Kette an seinem Abstand zeigen soll und nicht zeigt —
        // `_archImBild` (Mesh oder Instanz, der Satz im March, die Masse am Los; jenseits seines Pixel-Horizonts wählt sie KEIN Bild,
        // dort fehlt nichts). Bis hier fragte der Term nur Mesh und Instanz: ein Baum jenseits seines Karten-Rands, eine Fernform im
        // March hielten die Bauten, die die Abnahme des Blicks schon im Bild zählte (OMEN am Heim: 18 von 283 ohne Mesh, alle 18 im
        // Bild nach der Kette, 7 jenseits des Pixel-Horizonts; am Sprung 2600 -2400 hielt eine Birke in 135 m den Vorhang bis 12,7 s)
        // DIE FERNEN BAUTEN SIND NACHFÜLLER (A16b, Nähe vor Ferne): ein Bau jenseits der Nähe der Ankunft (`ankunftFern` mit
        // `ANKUNFT_NAH_ANTEIL` des Radius) zählt „bauten.fern“, der den Vorhang nie hält — OMEN 15.12., Sprung 802 m: 220 Bauten im
        // Blick ohne Bild, zuerst eine Tanne, hielten das erste Bild bis an den Deckel 10 s
        const nahR = R * AnazhRealm.ANKUNFT_NAH_ANTEIL;
        let bautenFern = 0;
        const nah = this._ankunftNah || (this._ankunftNah = []);
        nah.length = 0;
        this._blockerUmPlatz(p.x, p.z, R, nah);
        for (const e of nah) {
            if (!e || !e.position) continue;
            const dx = e.position.x - p.x;
            const dz = e.position.z - p.z;
            if (
                dx * dx + dz * dz <= R * R &&
                (!this._archImBild(e) || this._stufeOffen(e)) &&
                imBlick(e.position.x, e.position.z, 0, e.position.y) &&
                !this._stadtAusserKegel(e)
            ) {
                if (AnazhRealm.ankunftFern(Math.sqrt(dx * dx + dz * dz), nahR, 0)) bautenFern++;
                else zeuge = ungebaut++ ? zeuge : e;
            }
        }
        if (bautenFern) luecke("bauten.fern", ["ankunft.bauten", { n: bautenFern }], false, bautenFern, undefined, `Bauten ${bautenFern} fern im Blick (jenseits ${Math.round(nahR)} m) ohne Bild`); // prettier-ignore
        // der Zähler des Blick-Bauers der Bauten (`BAUER_BLICK.bau` · `.stufen`, A16b): nie mehr Bauten im Blick als in der Nähe
        if (!AnazhRealm.blickZaehlerHaelt(ungebaut + bautenFern, nah.length))
            this._bruchMelden(`BAUTEN IM BLICK: ${this._bautenBlickOffen | 0} -> ${ungebaut} ohne Bild, mehr als ${nah.length} in der Nähe (dirigent-ankunft.js, Täter A16b)`); // prettier-ignore
        this._bautenBlickOffen = ungebaut;
        nah.length = 0;
        // DER NERV DER ANKUNFT (ankunft1, die Ratsche): der Zeuge, der die Bauten hält, trägt am Schirm mindestens die Fehler-Grenze —
        // sonst wartet das erste Bild auf ein Ding, das der Schirm nicht zeigt (`_ankunftNerv`; O(1), still bis zum Bruch)
        if (zeuge && !rundum) {
            const w = this._schirmWertVon(zeuge.position.x, zeuge.position.z, ding, zeuge.position.y);
            const grund = AnazhRealm._ankunftNerv(w, AnazhRealm.SCHIRM.ssePx);
            // … und der Zeuge steht diesseits seines Pixel-Horizonts, wenn ihm das Bild fehlt (`_ankunftBautFremd`, ankunft2 A17)
            const fremd = AnazhRealm._ankunftBautFremd(this._archIsRendered(zeuge), this._archUnterPixel(zeuge));
            if (fremd)
                this._bruchMelden(`ANKUNFT WARTET AUF EINEN BAU, DEN DIE KETTE NICHT ZEIGT: ${this._foundryPresetForEntry(zeuge) || zeuge.type} #${zeuge.seed >>> 0} ${fremd} (Täter: stamm/dirigent-ankunft.js _weltbildLuecken, Term bauten fragt nicht _archImBild)`); // prettier-ignore
            if (grund)
                this._bruchMelden(`ANKUNFT WARTET AUF UNSICHTBARES: ${this._foundryPresetForEntry(zeuge) || zeuge.type} #${zeuge.seed >>> 0} in ${Math.round(Math.hypot(zeuge.position.x - p.x, zeuge.position.z - p.z))} m hält die Bauten und ${grund} (Täter: stamm/dirigent-ankunft.js _weltbildLuecken)`); // prettier-ignore
        }
        // der Halter beim Namen (ankunft5): der erste Eintrag, der die Bauten hält — Art, Same, Abstand und ob ihm das Bild oder die Stufe fehlt
        if (ungebaut)
            luecke("bauten", ["ankunft.bauten", { n: ungebaut }], false, ungebaut, zeuge, `Bauten ${ungebaut} im Blick, zuerst ${this._foundryPresetForEntry(zeuge) || zeuge.type} #${zeuge.seed >>> 0} in ${Math.round(Math.hypot(zeuge.position.x - p.x, zeuge.position.z - p.z))} m: ${this._archIsRendered(zeuge) ? "die Stufe steht nicht (_stufeOffen)" : `ohne Bild (_archIsRendered${zeuge._verkehrWagen ? ", ein Wagen" : ""}${zeuge._cullEimer != null ? `, schläft im Eimer ${zeuge._cullEimer}` : ""})`}`); // prettier-ignore
        if (uhr) this._perfSenseLap("_stufeOffen");
        // DAS DORF DER ANKUNFT (K60-4): ein Haus, das noch kein Eintrag ist, zählt „bauten" nicht — das Start-Dorf ist fällig
        // (`_startDorfFaellig`, noch nicht bestellt), sein Export ist unterwegs (`_autoSettlementPendingKey`: der Plan und die
        // Ort-Wahl) oder seine Häuser der Mesh-Zone stehen in der Schlange (`_autoSettlementQueue`). Ohne den Term stand das
        // erste Weltbild in 4 von 5 Kalt-Läufen am Kopf von K60-3 ohne das Start-Dorf (Nicht-Baum-Einträge 107 statt 134).
        if (this._dorfTaktLebt()) {
            const q = this._autoSettlementQueue;
            // (die Häuser, die der Zug noch baut — keins, solange jedes auf den Spieler in seinem Grund wartet, `_dorfZugBaut`)
            const haeuser = this._dorfZugImBlick(q, p, R, imBlick);
            // der Zähler des Blick-Bauers dorf (`BAUER_BLICK.dorf`, A16b): nie mehr als der Zug noch hebt (`blickZaehlerHaelt`)
            if (q && !AnazhRealm.blickZaehlerHaelt(haeuser, q.plan ? q.plan.slots.length - q.idx : 0))
                this._bruchMelden(`DORF IM BLICK: ${this._dorfBlickOffen | 0} -> ${haeuser} Lose im Blick, mehr als der Zug noch hebt (dirigent-ankunft.js, Täter A16b)`); // prettier-ignore
            this._dorfBlickOffen = haeuser;
            if (haeuser) luecke("dorf", ["ankunft.dorf-haeuser", { n: haeuser }], false, haeuser);
            // DER PLAN HÄLT NUR IM BLICK (B1d, Cesium 2019: was außer Blick liegt, wartet hinten): der Plan (`_autoSettlementPendingOrt`)
            // und der Ort aus dem Gedächtnis (speicher.K3: sein Export ist unterwegs, `_stlWegePending`, oder er ist fällig,
            // `_dorfWiederkehrZelle` im Rang des Blicks) halten die Ankunft, wenn ihr Ort im Blick liegt. Bis B1d hielt jeder Plan,
            // auch der einer Zelle außer Blick (OMEN, Sprung an das Dorf 2,7: „das Dorf kehrt wieder“ hielt die Stufe bis 18,7 s).
            else if (
                !this._dorfPlanLuecke(p, imBlick, luecke) &&
                !q &&
                this._autoSettlementChannelLive() &&
                this._startDorfFaellig(p)
            )
                luecke("dorf", ["ankunft.dorf-gegruendet"]);
        }
        // Die Pflanz-Schlange (`pendingVegSpawns`, K60): ein gepflanzter Baum der Mesh-Zone, der noch nicht gesetzt ist, ist
        // noch kein Eintrag — ohne diesen Term stand das Bild vor ihm, und er wuchs im Bild nach.
        let gesetzt = 0;
        for (const t of st.pendingVegSpawns || []) {
            const q = t && t.position;
            if (q && (q.x - p.x) ** 2 + (q.z - p.z) ** 2 <= R * R && imBlick(q.x, q.z)) gesetzt++;
        }
        // Die Saat (K60-3): ein gebauter Chunk im Laub-Radius, dessen Pflanzung aussteht (`pendingFoliageChunks` — er wartete auf
        // den Radius, `_tickFoliageGrowth` sät zwei je Takt), hat noch keinen Baum in der Schlange: ohne ihn stand das Bild im
        // Takt, in dem der Radius wuchs, bevor sein Wald gesät war.
        let saat = 0;
        for (const key of st.pendingFoliageChunks || []) {
            const ci = key.indexOf(",");
            const cx = Number(key.slice(0, ci));
            const cz = Number(key.slice(ci + 1));
            if (st.voxelChunks && st.voxelChunks.has(key) && this._foliageChunkInRadius(cx, cz) && chunkImBlick(cx, cz))
                saat++;
        }
        const laub = saat;
        // Der Pflanz-Gang, der auf den Plan seines Walds wartet (`_waldPflanzWarten`, K69 — die Stufe nach der Saat): sein Chunk
        // trägt noch keinen Baum — ohne diesen Term wich der Ladeschirm, und der Wald der Mesh-Zone wuchs im Bild nach (K69-2).
        // Die Saat im Takt (`_saatOffen`, `_tickSaat`): ein Chunk, dessen Proben oder Wald noch gesät werden, wie die Pflanzung.
        for (const PW of [this._waldPflanzWarten, this._saatOffen && this._saatOffen.keys()]) {
            if (!PW) continue;
            for (const key of PW) {
                const i = key.indexOf(",");
                const cx = Number(key.slice(0, i));
                const cz = Number(key.slice(i + 1));
                if (((cx + 0.5) * span - p.x) ** 2 + ((cz + 0.5) * span - p.z) ** 2 <= R * R && chunkImBlick(cx, cz))
                    saat++;
            }
        }
        // DER PLAN DES WALDS IM BLICK, AUCH JENSEITS DER MESH-ZONE (same.preis P1): jede bestellte Zelle der Schlange des Walds
        // (`_waldPlanSchlange`, bestellt von ihren Lesern: Streu, Promotion, Karte), deren Kasten der Blick der Ankunft schneidet
        // — ohne ihren Plan trägt sie weder Baum noch Karte. Bis hier wich der Ladeschirm, sobald die Mesh-Zone stand: Radeon,
        // Meister-Welt kalt 4.12. 17:34, das Weltbild nach 33,2 s, danach 1 980 offene Stücke des Walds (t 144 s), 1 690 (t 183 s),
        // gebaut nur noch in der EINEN Scheibe je Bild (die Frist stand 10 ms vor dem Kopf) — der Wald wuchs im Bild nach.
        const C = AnazhRealm.FOREST.cell;
        const dartMemo = this._forestDartMemo;
        const gang = saat - laub;
        // DIE FERNE ZELLE IST EIN NACHFÜLLER (A16b, ANKUNFT_NACH „pflanzung.fern“): jenseits von Nahring und Saum trägt sie im
        // ersten Bild das Dach ihrer Deckung (gelaende-fern `fernDachInnen`), ihr Plan füllt nach. Bis hier hielten sie den Vorhang
        // bis zum Deckel: OMEN, Sprung 837 m an −1640 820 (15.12.), 232 Zellen des Plans offen beim Fall nach 10 s
        let fern = 0;
        for (const [k, g] of this._waldPlanSchlange || []) {
            if (dartMemo && dartMemo.has(k)) continue;
            const x = (g[0] + 0.5) * C;
            const z = (g[1] + 0.5) * C;
            if (!imBlick(x, z, C * Math.SQRT1_2)) continue;
            if (AnazhRealm.ankunftFern(Math.hypot(x - p.x, z - p.z) - C * Math.SQRT1_2, R)) fern++;
            else saat++;
        }
        if (fern) luecke("pflanzung.fern", ["ankunft.pflanzung", { teile: [["ankunft.boeden-bepflanzt", { n: fern }]] }], false, fern, undefined, `Plan ${fern} ferne Zellen im Blick unter dem Dach (vegetation-wiese _tickWaldPlan)`); // prettier-ignore
        const plan = saat - laub - gang;
        if (gesetzt || saat)
            luecke(
                "pflanzung",
                [
                    "ankunft.pflanzung",
                    {
                        teile: [
                            gesetzt && ["ankunft.baeume-gepflanzt", { n: gesetzt }],
                            saat && ["ankunft.boeden-bepflanzt", { n: saat }],
                        ].filter(Boolean),
                    },
                ],
                // DIE PFLANZUNG ARBEITET (same.preis P1): ihr Bauer pflanzt in jedem Lade-Takt, ihr Plan reist im Wald-Faden — die
                // Ruhe-Uhr steht, solange sie offen ist, und nur der Deckel (WELTBILD_DECKEL_MS) gibt das Bild ohne sie frei. Bis hier
                // wich der Ladeschirm nach 15 s gleicher Zahl: Radeon, Meister-Welt kalt 4.12. 17:43, das Weltbild nach 39,5 s mit
                // „183 Bäume werden gepflanzt“, danach 264 Bäume im Blick offen bis t 196 s (die EINE Scheibe je Bild)
                true,
                gesetzt + saat,
                undefined,
                // der Halter beim Namen: der Plan des Walds (die Zellen im Blick ohne Darts — die ganze Schlange, im Flug zum
                // Wald-Faden, das Dart-Gedächtnis des Stands), der Pflanz-Gang, die Saat und die gesetzten Bäume
                [
                    plan &&
                        `Plan ${plan} Zellen im Blick (vegetation-wiese _tickWaldPlan: Schlange ${this._waldPlanSchlange ? this._waldPlanSchlange.size : 0} · im Flug ${this._waldFlug ? this._waldFlug.size : 0} · Gedächtnis ${dartMemo ? dartMemo.size : 0}${((u) => (u ? ` · ${u}` : ""))(this._waldUhrZeile())})`,
                    gang && `Pflanz-Gang ${gang} Chunks (_waldPflanzWarten/_saatOffen)`,
                    laub && `Saat ${laub} Chunks (pendingFoliageChunks)`,
                    gesetzt &&
                        `gesetzt ${gesetzt} Bäume (pendingVegSpawns${((u) => (u ? `; ${u}` : ""))(this._pflanzUhrZeile())})`,
                ]
                    .filter(Boolean)
                    .join(" · ")
            );
        // DIE GLIEDER DER PFLANZUNG (ankunft3): der Plan, der Gang, die Saat und die gesetzten Bäume je für sich — die Uhr der Ankunft
        // führt jedes als eigenen Term der Stufe wald (`_ankunftOffen`), mit seinem Verlauf: bis hier hielt EIN Term „pflanzung“ alle
        // vier, und am Sprung an −4200 5100 (7.12.) las niemand, ob 940 gesetzte Bäume oder die eine Zelle des Plans ohne Flug die
        // Stufe bis 75,4 s hielten
        if (gesetzt || saat)
            out[out.length - 1].teile = {
                plan: plan,
                gang: gang,
                saat: laub,
                gesetzt: gesetzt,
            };
        if (uhr) this._perfSenseLap("_weltbildLuecken");
        const SC = AnazhRealm.SCATTER;
        const streuGrund = [];
        const warten = this._streuWartet(
            p,
            streuGrund,
            (rx, rz) => imBlick((rx + 0.5) * SC.regionM, (rz + 0.5) * SC.regionM, SC.regionM * Math.SQRT1_2),
            !rundum
        );
        if (uhr) this._perfSenseLap("_streuWartet");
        // die Streu-Regionen, die im Blick warten (ankunft3): die Zeile der Streu am Tor liest sie (`BAUER_BLICK.scatterDeco`)
        if (!rundum) this._streuBlickOffen = warten;
        if (warten) {
            const je = {};
            for (const g of streuGrund) {
                const w = g.slice(g.indexOf(" ") + 1);
                je[w] = (je[w] | 0) + 1;
            }
            // die Region, die auf ihr Asset der Gießerei wartet, ist ein Nachfüller (A16b, ANKUNFT_NACH „streu.asset“): sie hält
            // nie das erste Bild, sie füllt nach — der Rest (fehlt, Scheibe offen) trägt die Stufe wald
            const asset = Math.min(warten, je["wartet auf ihr Asset"] | 0);
            const H = Object.entries(je).map(([w, n]) => `${n} ${w}`);
            const zeile = `Streu ${warten} Regionen: ${H.join(", ")} (vegetation-streu _streuRegionWartet, zuerst ${streuGrund[0]})`; // prettier-ignore
            if (warten - asset) luecke("streu", ["ankunft.streu", { n: warten - asset }], false, warten - asset, undefined, zeile); // prettier-ignore
            if (asset) luecke("streu.asset", ["ankunft.streu", { n: asset }], false, asset, undefined, zeile);
        }
        // die Karte zählt, deren Leser der Kegel JETZT zeigt (`_karteImBlick`, dieselbe Frage, die ihren Rang in der Schlange
        // setzt, `karteRang` — vor und nach dem Bild `_rangImBlick`); ein Schlüssel ohne Zelle zählt immer. Die Karte im DRIFT des Jahrs
        // (`_jahrDrift`, eine Stufe vorwärts, sie backt in der Scheibe je Bild nach) ist keine Lücke: ihre Schicht von eben zeichnet
        // (karte-puls1: sonst stand die Welt bis 30 s je Stufe „offen karten“, und jeder `blick` wartete auf sie)
        const zellen = this._impostorAtlas().zellen;
        const imBild = (k) => {
            const z = zellen.get(k);
            return !z || (z._jahrDrift !== true && (!!rundum || this._karteImBlick(z)));
        };
        // der Zeuge: der Schlüssel der ersten Karte im Blick (der Nerv des stillen Halters nennt ihn, `halterStill`)
        // DIE FERNE KARTE IST EIN NACHFÜLLER (A16b, ANKUNFT_NACH „karten.fern“, `ankunftFern`): steht ihr nächster Leser
        // (`_karteD2`) jenseits von Nahring und Saum, trägt im ersten Bild das Dach ihrer Deckung, sie backt nach. Bis hier hielten sie
        // den Vorhang bis zum Deckel: OMEN 15.12., Sprung 802 m, 40 Karten im Blick, die nächste in 185 m, erstes Bild nach 10 s
        let karten = 0;
        let kartenFern = 0;
        let ersteKarte;
        for (const k of this._impostorBakeQueue || []) {
            if (!imBild(k)) continue;
            const z = zellen.get(k);
            if (z && AnazhRealm.ankunftFern(Math.sqrt(this._karteD2(z)), R)) kartenFern++;
            else if (karten++ === 0) ersteKarte = k;
        }
        // der Nerv der Ferne (O(1)): nah und fern zusammen nie mehr als die Schlange — sonst zählt der Term doppelt, was er teilt
        if (!AnazhRealm.blickZaehlerHaelt(karten + kartenFern, (this._impostorBakeQueue || []).length))
            this._bruchMelden(`KARTEN DER ANKUNFT: ${karten} nah + ${kartenFern} fern, mehr als die Schlange ${(this._impostorBakeQueue || []).length} (dirigent-ankunft.js _weltbildLuecken, Täter A16b)`); // prettier-ignore
        if (kartenFern) luecke("karten.fern", ["ankunft.karten", { n: kartenFern }], false, kartenFern, undefined, `Karten ${kartenFern} fern im Blick unter dem Dach (stoff-karte _impostorBakeQueue)`); // prettier-ignore
        if (karten) luecke("karten", ["ankunft.karten", { n: karten }], false, karten, ersteKarte, `Karten ${karten} im Blick (stoff-karte _impostorBakeQueue: Schlange ${this._impostorBakeQueue.length})`); // prettier-ignore
        return out;
    }

    // DER NACHLAUF (B3d): ab dem ersten Bild baut die Welt hinter dem Spieler weiter wie unter dem Ladeschirm — kein
    // Frame-Budget hält sie an (`_frameOverBudget`: Regler und Takt lesen `state._nachlauf`) —, bis rundum steht, was das Bild
    // im Blick verlangte (`_weltbildLuecken(true)` leer, `_rundumDa`), höchstens RUNDBLICK_BILDER Takte; danach laut, was fehlt.
    // Ohne ihn baute ein Frame über PERF_TARGET_MS nichts (gate:ankunft, Null-Renderer: 1 042 Takte bis zum ganzen Rundblick, ein
    // Felsbogen in 119 m ungebaut) — vorher baute ihn das Tor unter dem Ladeschirm. Radeon kalt: rundum 0,10–0,18 s nach dem Bild.
    _nachlaufTakt() {
        const st = this.state;
        const fehlt = this._weltbildLuecken(true);
        if (!fehlt.length) {
            st._rundumDa = performance.now();
            st._nachlauf = null;
        } else if (++st._nachlauf >= AnazhRealm.RUNDBLICK_BILDER) {
            st._nachlauf = null;
            this.log(
                `Der Rundblick steht nach ${AnazhRealm.RUNDBLICK_BILDER} Takten ohne: ${fehlt.map((l) => l.satz).join(" · ")}`,
                "WARN"
            );
        }
    }

    // Die Wahl des Renderers, bevor er steht: der Null-Renderer (GPU-frei, opt-in der Linsen) oder der echte. EINE Frage für
    // `init` und die Studio-Fäden, die vor ihm geboren werden (Platte, Bäcker — `_ensureAssetFoundry`, B3a).
    _nullRendererGewaehlt() {
        return typeof window !== "undefined" && !!window.__anazhHeadlessNullRenderer;
    }

    // Die Stand-Zeile des Ladeschirms (nur solange er steht): `zeilen` = [[schlüssel, werte], …] der Sprach-Tafel, je Zeile ein
    // Knoten mit seinem Schlüssel (`_tSetze`, der Wechsel der Sprache füllt ihn neu, `_sprachDom`), verbunden mit „ · ". Nur eine
    // neue Lage berührt das DOM (der Ladeschirm fragt je Takt).
    _ladeschirmStand(zeilen) {
        if (typeof document === "undefined") return;
        const el = document.getElementById("ladeschirm-stand");
        if (!el) return;
        const sig = JSON.stringify(zeilen);
        if (el._standSig === sig) return;
        el._standSig = sig;
        el.textContent = "";
        zeilen.forEach(([schluessel, werte], i) => {
            if (i) el.appendChild(document.createTextNode(" · "));
            el.appendChild(this._tSetze(document.createElement("span"), schluessel, werte));
        });
    }

    // DAS LADEN IN GLIEDERN (einheit14, same.entfaltung.schirm#1; Schöpfer 6.12.: „die omen wartet gerade 12min bis die welt
    // geladen“ — die Glieder kannte kein Gerät): je Seite EINMAL die Sekunde ab der Navigation, in der ein Glied des Boots schloss
    // (`marken`: quelle — die Skripte geholt und ausgewertet · gpu · stand · seite · heimat · schleife · frage — die erste Frage des
    // Ladeschirms · fernbild · weltbild), und je Term des ersten Weltbilds (`_weltbildLuecken`, worauf der Ladeschirm wartet) die
    // Sekunde, in der er zuerst und zuletzt offen stand, mit dem Meisten, das er trug. Lückenlos: was zwischen `frage` und
    // `weltbild` liegt, hält der Term, der zuletzt schloss. `/akt` → `ankunft.glieder` trägt es von jedem Gerät, ohne Mess-Reihe.
    // Band: Walton (web.dev „Optimize LCP“, 2023) — das Laden fällt in Teile ohne Lücke und Überlapp, die Summe IST das Bild;
    // Pollard (web.dev, 2024): die meisten Ursprünge mit schlechtem LCP laden das Bild < 10 % der Zeit, der Rest ist Warten davor.
    _ladeMarke(name) {
        const G = this._ladeGlieder || (this._ladeGlieder = { marken: {}, terme: {} });
        if (G.marken[name] != null) return;
        G.marken[name] = +(performance.now() / 1000).toFixed(2);
        if (name === "quelle") this._ladeUhrHoeren(G);
        // DIE UHR DER STUFEN (`START_STUFEN`): jede Stufe, die an dieser Marke beginnt, stellt ihre Frist — kein Takt, kein zweites Buch
        if (typeof setTimeout === "undefined") return;
        for (const S of AnazhRealm.START_STUFEN)
            if (S.ab === name)
                setTimeout(() => {
                    if (G.marken[S.marke] != null || G.marken.schleife != null) return;
                    // die hängende Stufe beim Namen: Log, Ladeschirm und die Tür (`_startHaengt`, ihre Treppe nennt sie)
                    this._startHaengt = { stufe: S.marke, was: S.was, ab: S.ab, abS: G.marken[name], frist: S.frist };
                    this.log(`START HÄNGT: die Stufe „${S.marke}“ schloss ${S.frist} s nach „${name}“ (${G.marken[name]} s) nicht — sie wartet auf ${S.was}`, "ERROR"); // prettier-ignore
                    this._ladeschirmStand([[S.schluessel, { stufe: S.marke, s: S.frist }]]);
                }, S.frist * 1000);
    }
    _ladeTerme(luecken) {
        const G = this._ladeGlieder;
        if (!G || G.marken.weltbild != null) return;
        const s = +(performance.now() / 1000).toFixed(2);
        for (const l of luecken) {
            const T = G.terme[l.term] || (G.terme[l.term] = { ab: s, bis: s, max: 0 });
            T.bis = s;
            if (l.n > T.max) T.max = l.n;
        }
    }
    // das Bild für die Tür (`_ankunftStufenBild` der Ankunft „laden“): die Marken nach der Zeit, die Terme nach ihrem Schließen
    // (der zuerst genannte hielt das Weltbild am längsten) als [term, ab s, bis s, das Meiste offen]
    _ladeGliederBild() {
        const G = this._ladeGlieder;
        if (!G) return null;
        return {
            marken: Object.fromEntries(Object.entries(G.marken).sort((a, b) => a[1] - b[1])),
            terme: Object.entries(G.terme)
                .sort((a, b) => b[1].bis - a[1].bis)
                .map(([t, T]) => [t, T.ab, T.bis, T.max]),
            // DIE UHR DER SEITE BIS `quelle` (`_ladeUhr`): HTML → erster Skript-Abruf, das Bild, das ihn hielt, der Draht je Skript
            uhr: this._ladeUhrBild(),
            // DIE LETZTE FASSUNG IM ERSTEN BILD (einheit15, `_foundryErneuertZaehlen`): Körper aus ihr gezeigt · im Neubau byte-gleich ·
            // ersetzt · noch offen, und die Sekunde (ab Navigation) des letzten Neubaus — nie still, nie auf Dauer byte-alt
            erneuert: this._ladeErneuert(),
            // WOHER DIE KÖRPER KAMEN (einheit16, `_drahtBild`): vom Draht (ein Geschwister trug sie) · von der eigenen Platte · im Werk
            // gebaut — und was diese Welt den Geschwistern gab; ein stiller Neubau sieht nie wie ein Holen aus
            draht: this._drahtBild(),
            // WOHER DIE ORTSPLÄNE KAMEN (einheit17, `_ortWahlGeholt`): Antworten der Ort-Wahl von der Platte · vom Draht · im Ort-Faden
            // gerechnet, der längste im Faden (s) — ein zweites Laden am selben Gesetz rechnet keinen
            plaene: this._ortPlanLauf
                ? (({ platte, draht, gerechnet, laengsterS, ohnePlatte }) => ({ platte, draht, gerechnet, laengsterS, ohnePlatte }))(this._ortPlanLauf) // prettier-ignore
                : null,
        };
    }
    // DIE UHR DER SEITE BIS `quelle` (ankunftg4, same.massstab.sprung#1; GTX 1050 4490 7.12., Heilung 10:03Z in einem frischen Browser,
    // gelesen an der stehenden Seite: HTML nach 0,33 s, das erste Bild der Seite hielt den Parser 11,75 s — Stil und Layout ab 1,23 s —,
    // der erste Skript-Abruf erst bei 13,59 s; die Abrufe warteten bis 14,1 s auf ihren Versand, das letzte Skript vor `quelle` kam bei
    // 45,93 s — angefragt erst bei 45,92 s, ein Glied des Modul-Graphs von three —, `quelle` bei 49,72 s; zwischen 14,8 und 49,3 s lief
    // KEIN langes Bild: die „36 s Auswertung“ waren Warten auf den Draht, nie Auswertung). Je Laden einmal: HTML (`responseEnd`), der
    // erste Skript-Abruf und das Bild, das den Parser dazwischen hielt (`hielt`, mit dem Beginn von Stil und Layout), das längste
    // Warten eines Skripts vor seinem Versand (`stau`), das Skript, das zuletzt kam (`da`), das zuletzt angefragte (`spaet`), die Zeit
    // vom letzten bis `quelle` (`aus`) und die Skripte, die in langen Bildern liefen (`skripte`, s) — `/akt.ankunft.glieder.uhr`.
    // Band: W3C Long Animation Frames (Chrome 123, 2024) — ein Bild über 50 ms ist lang, „Stil und Layout“ = Ende − styleAndLayoutStart,
    // je Skript sourceURL und Dauer; W3C Resource Timing 2 — startTime → requestStart ist das Warten vor dem Versand
    _ladeUhrHoeren(G) {
        G.bilder = undefined; // undefined: die gepufferten Bilder kamen noch nicht · null: die Seite kennt keine langen Bilder
        const PO = globalThis.PerformanceObserver;
        if (!PO || !(PO.supportedEntryTypes || []).includes("long-animation-frame")) return void (G.bilder = null);
        const bis = G.marken.quelle * 1000;
        const o = new PO((l) => {
            o.disconnect();
            G.bilder = l
                .getEntries()
                .filter((f) => f.startTime < bis)
                .map((f) => ({ ab: f.startTime, d: f.duration, stil: f.styleAndLayoutStart || 0, skripte: (f.scripts || []).map((x) => [x.sourceURL || x.invoker || "", x.duration]) })); // prettier-ignore
        });
        o.observe({ type: "long-animation-frame", buffered: true });
    }
    _ladeUhrBild() {
        const G = this._ladeGlieder;
        if (!G || G.marken.quelle == null || G.bilder === undefined || typeof performance === "undefined") return null;
        if (G.uhr === undefined) G.uhr = this._ladeUhr(performance.getEntriesByType("navigation")[0], performance.getEntriesByType("resource"), G.bilder, G.marken.quelle); // prettier-ignore
        return G.uhr;
    }
    // (rein) `nav` der Eintrag der Navigation, `res` die Abrufe, `bilder` die langen Bilder vor `quelle` ({ ab, d, stil, skripte:
    // [[url, ms]] } | null: ungelesen), `quelle` s → die Uhr in s ab der Navigation | null (kein Skript kam vor `quelle`)
    _ladeUhr(nav, res, bilder, quelle) {
        const s = (ms) => Math.round(ms / 10) / 100;
        const name = (u) =>
            String(u || "")
                .replace(/^\w+:\/\/[^/]+\//, "")
                .replace(/\?.*$/, "");
        const q = quelle * 1000;
        const sk = (res || []).filter((e) => /\.m?js(\?|$)/.test(e.name) && e.responseEnd > 0 && e.responseEnd <= q);
        if (!nav || !sk.length) return null;
        const meist = (f) => sk.reduce((a, e) => (f(e) > f(a) ? e : a));
        const erst = meist((e) => -e.startTime);
        const html = nav.responseEnd;
        const halt = bilder ? bilder.filter((f) => f.ab < erst.startTime && f.ab + f.d > html) : null;
        const lang = halt && halt.reduce((a, f) => (!a || f.d > a.d ? f : a), null);
        const stau = meist((e) => (e.requestStart > 0 ? e.requestStart - e.startTime : 0));
        const [da, spaet] = [meist((e) => e.responseEnd), meist((e) => e.startTime)];
        const je = new Map();
        for (const f of bilder || []) for (const [u, d] of f.skripte) je.set(name(u), (je.get(name(u)) || 0) + d);
        const wer =
            lang && lang.skripte.length
                ? name(lang.skripte.reduce((a, x) => (x[1] > a[1] ? x : a))[0])
                : "das Bild der Seite";
        return {
            html: s(html),
            skript: s(erst.startTime),
            hielt: !halt ? "ungelesen (die Seite kennt keine langen Bilder)" : lang ? { ab: s(lang.ab), dauer: s(lang.d), stil: lang.stil ? s(lang.stil) : null, wer, bilder: halt.length, summe: s(halt.reduce((a, f) => a + f.d, 0)) } : null, // prettier-ignore
            stau: [name(stau.name), s(stau.requestStart > 0 ? stau.requestStart - stau.startTime : 0)],
            da: [name(da.name), s(da.responseEnd)],
            spaet: [name(spaet.name), s(spaet.startTime)],
            aus: s(q - da.responseEnd),
            skripte: [...je]
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([u, d]) => [u, s(d)]),
            quelle,
        };
    }
    _ladeErneuert() {
        const E = this._foundry && this._foundry.erneuert;
        if (!E) return null;
        const offen = E.alt - E.gleich - E.ersetzt;
        return { alt: E.alt, gleich: E.gleich, ersetzt: E.ersetzt, offen, letzteS: E.letzte == null ? null : Math.round(E.letzte / 10) / 100 }; // prettier-ignore
    }

    // Der Ladeschirm weicht: nach dem ersten fertigen Weltbild, oder dem WebGPU-Tor (das Tor IST die Antwort — unter dem
    // Ladeschirm läge es unsichtbar). Er weicht IM SELBEN BILD (A16b, EINE Quelle mit `ankunft.steht`): bis hier blendete er
    // 0,7 s aus (`transition: opacity`, verborgen nach 750 ms) — die Ankunft stand, der Schleier lag noch halb über ihr, und
    // zweimal schoss die Schau des Koordinators den Schleier statt der Welt. Cerny 2019: das Ladebild hält, bis der Ort steht —
    // dann ist das nächste Bild die Welt.
    _ladeschirmWeg() {
        if (typeof document === "undefined") return;
        const el = document.getElementById("ladeschirm");
        if (!el || el.hidden) return;
        clearTimeout(el._wegUhr);
        el.classList.add("weg");
        el.hidden = true;
    }
    // Der Ladeschirm steht wieder (der Vorhang des Sprungs, `_sprungVorhangWache`): derselbe Schirm wie beim Laden, sein Weichen
    // von eben (die Uhr von `_ladeschirmWeg`) verfällt
    _ladeschirmAuf(zeilen) {
        if (typeof document === "undefined") return;
        const el = document.getElementById("ladeschirm");
        if (!el) return;
        clearTimeout(el._wegUhr);
        el.hidden = false;
        el.classList.remove("weg");
        if (zeilen) this._ladeschirmStand(zeilen);
    }

    // DER STAND DES CHUNKS am Punkt des Rings, der den Term der Reise hält (A162, der Zeuge `REISE:` nennt seinen Grund): gebaut?
    // in welcher Stufe, mit Netz, mit Karte der Lage, im Neubau — und wie viele Teile der Naht der Faden noch trägt
    _reiseChunkStand(satz) {
        const m = /bei (-?\d+) (-?\d+)/.exec(satz || "");
        const st = this.state;
        if (!m || !st.voxelChunks || !this._voxelChunkConfig) return "Chunk ?";
        const span = this._voxelChunkConfig(0).span;
        const key = `${Math.floor(+m[1] / span)},${Math.floor(+m[2] / span)}`;
        const e = st.voxelChunks.get(key);
        const dirty = st.dirtyVoxelChunks && st.dirtyVoxelChunks.has(key) ? " im Neubau" : "";
        const a = st.stufeAuge;
        const auge = `Auge ${st.camera ? Math.round(st.camera.position.y) : "?"} m, Stufen-Höhe ${a && a.h > 0 ? Math.round(a.h) : 0} m`; // prettier-ignore
        const flug = `Naht im Faden ${this._bodenImFlug | 0}, Teile wartend ${(this._bodenTeile || []).length}, Chunks ${st.voxelChunks.size}`; // prettier-ignore
        if (!e) return `Chunk ${key} fehlt${dirty} · ${auge} · ${flug}`;
        const z = [e.empty ? "leer" : e.mesh ? "Netz" : "ohne Netz", e.vorlaeufig ? "vorläufig" : "", e.surfMap ? "Karte" : "ohne Karte"]; // prettier-ignore
        return `Chunk ${key} Stufe ${e.lod | 0} ${z.filter(Boolean).join(" ")}${dirty} · ${auge} · ${flug}`;
    }

    // DER VORHANG DES SPRUNGS (ankunft2, D9 Ankunft/Schlange; Satz 8 der Denkweise: „nach einem SPRUNG steht die Welt im ersten
    // gezeigten Bild so, wie sie dort kalt geladen stünde“): springt der Spieler über den geladenen Ring hinaus (`ringRadius` ×
    // Chunk — der Ort liegt außer der Welt, die um ihn stand) und steht der Schirm dort nicht, ist der Sprung eine Ankunft wie das
    // Laden: der EINE Ladeschirm steht wieder, der Lade-Takt des Boots trägt die Arbeit (`_ladeTakt`: kein Bild zeigt die Welt, jede
    // Schlange hat ihre volle Frist), was außer dem Schirm liegt, wartet (`_blickDerAnkunft`, `_rangImErstenBlick`), und er fällt im
    // ersten Bild, in dem keine Stufe des Schirms (`ANKUNFT_VORHANG.stufen`) mehr offen ist (`_schirmSteht`, gefragt von der Uhr der
    // Ankunft, `_ankunftStufenTakt`). Bis hier zeigte das erste Bild nach `reise 600 -650` (4496 9.12.) Boden, Wald und Streu offen,
    // sie blendeten nach: ΔBild 6,2–33,3, gestanden erst nach 8,1–8,3 s. Steht der Schirm am neuen Ort schon (der gehaltene Ort,
    // `_stromHalten`), steht kein Vorhang. Spätestens am Deckel fällt er laut: der Nerv ERSTES BILD HALB nennt, was offen blieb
    // (`_vorhangUrteil`). Gerufen am Kopf jedes Takts, vor seinem Bild — das erste Bild des Sprungs zeichnet schon unter ihm.
    // Band: Cerny (Sony, Wired 2019) — Schnellreise in Spider-Man PS4 Pro 15 s → PS5 0,8 s, das Ladebild hält, bis der Ort steht;
    // Unreal World Partition `bStreamingSourceShouldBlockOnSlowStreaming` — die Quelle des Streamings hält, bis ihre Zellen da sind.
    _sprungVorhangWache() {
        const st = this.state;
        const pm = st.playerMesh;
        if (!st._weltbildDa || !pm || !st.renderer || st.renderer._isHeadlessNull) return;
        const jetzt = performance.now();
        if (this._sprungVorhang) {
            // der Deckel hier, am Kopf jedes Takts — fällt die Uhr der Ankunft aus, steht der Vorhang trotzdem nie länger
            if ((jetzt - this._sprungVorhang.t0) / 1000 >= AnazhRealm.ANKUNFT_VORHANG.deckelS)
                this._sprungVorhangZu(this._ankunftOffen(), jetzt);
            return;
        }
        const L = this._ankuenfte;
        const U = L && L[L.length - 1];
        // die Reise trägt ihren Vorhang selbst: das Auge steigt über den Ort, solange er tauscht (A162, `reiseZoomHoehe`)
        if (!U || !this._voxelChunkConfig || st._reiseZoom) return;
        const K = this._voxelChunkConfig(0);
        const weitM = Math.hypot(pm.position.x - U.px, pm.position.z - U.pz);
        if (!(weitM > K.ringRadius * K.span)) return;
        const Z = this._ankunftOffen();
        const offen = AnazhRealm._schirmSteht(Z, AnazhRealm.ANKUNFT_VORHANG.stufen);
        if (!offen.length) return;
        this._sprungVorhang = { t0: jetzt, weitM: Math.round(weitM), offen0: offen };
        this._ladeschirmAuf(Z.zeilen);
    }
    // Fällt der Vorhang? (die Uhr der Ankunft je Bild und der Deckel am Kopf des Takts): das Urteil `_vorhangUrteil` über die offenen
    // Stufen des Schirms — fällt er, trägt die Ankunft die Sekunde ihres ersten gezeigten Bilds (`gezeigt`) und was darin offen war
    // (`gezeigtOffen`, leer im Soll); fiel er am Deckel, meldet der Nerv den Bruch beim Namen. → true, wenn er fiel
    _sprungVorhangZu(Z, jetzt) {
        const V = this._sprungVorhang;
        if (!V) return false;
        const s = (jetzt - V.t0) / 1000;
        const u = AnazhRealm._vorhangUrteil(
            AnazhRealm._schirmSteht(Z, AnazhRealm.ANKUNFT_VORHANG.stufen),
            s,
            AnazhRealm.ANKUNFT_VORHANG.deckelS
        );
        if (!u.faellt) {
            this._ladeschirmStand(Z.zeilen || []);
            return false;
        }
        this._sprungVorhang = null;
        const L = this._ankuenfte;
        const A = L && L[L.length - 1];
        if (A) Object.assign(A, { gezeigt: +s.toFixed(1), gezeigtOffen: u.offen, vorhang: { weitM: V.weitM, offen0: V.offen0 } }); // prettier-ignore
        this._ladeschirmWeg();
        if (u.halb)
            this._bruchMelden(`${u.halb} (Sprung ${V.weitM} m; Täter: stamm/dirigent-ankunft.js _sprungVorhangWache)`);
        return true;
    }

    // Steht der Ladeschirm (die DOM-Wahrheit: da und nicht verborgen — er weicht im selben Bild, `_ladeschirmWeg`)? Solange gehört
    // keine Taste der Welt, und `ankunft.steht` fragt dieselbe Zeile (`ankunftSchleierHaelt`).
    _ladeschirmSteht() {
        if (typeof document === "undefined") return false;
        const el = document.getElementById("ladeschirm");
        return !!el && !el.hidden;
    }

    // RUHT DIE EINGABE? (spielgang.K3) — seit VORBAU_RUHE_MS keine Taste, kein Zeiger-Druck (der Stempel der Capture-Hörer):
    // dann darf der Vorbau der Bedienung bauen; ein Bau mitten in der Eingabe hielte ihr nächstes Bild.
    _eingabeRuht() {
        const t = this._eingabeT;
        return t === undefined || performance.now() - t >= AnazhRealm.VORBAU_RUHE_MS;
    }

    // Maus-Listener (Pointer-Lock-Click + Mousedown-Action) als Methode.
    // Wird in createScene am initial-Canvas gerufen.
    _attachWorldCanvasInputListeners(canvas) {
        if (!canvas) return;
        canvas.addEventListener("click", () => {
            // Welle 6.C1 Drag-Fix: Inventar offen → Canvas-Click NICHT
            // re-locken. Sonst würde ein Klick neben das Overlay den
            // Pointer-Lock wieder aktivieren und Drag&Drop tot machen. Dasselbe für jede offene Schublade (Welle L).
            if (this.state.inventoryOpen || this._uiSchubladeOffen()) return;
            if (document.pointerLockElement === canvas) return;
            try {
                const p = canvas.requestPointerLock();
                if (p && typeof p.catch === "function") p.catch(() => {}); // Ablehnung (Policy, ohne Fokus) ist kein Seiten-Fehler
            } catch (_e) {
                /* der synchrone Wurf ebenso: der nächste Klick fängt den Zeiger */
            }
        });
        // Maus-Aktionen (abbauen/platzieren) nur mit aktivem Pointer-Lock, geschlossenem Inventar und geschlossener
        // Schublade (Drag&Drop hat eigene Listener): IST DIE UI OFFEN, IST DER CANVAS TAUB (Welle L, Befund V-D2 — mit
        // offener Werkstatt und gefangenem Zeiger gruben 4 Klicks auf „Bauplan …" 4 Krater r 3,5 m). Im Rebind-Capture
        // bindet der erste Maus-Button die Aktion.
        canvas.addEventListener("mousedown", (event) => {
            if (this.state.keybindRebind) {
                const code = this._eventToBindingCode(event);
                if (code) {
                    this._completeKeybindRebind(code);
                    event.preventDefault();
                }
                return;
            }
            // der Knopf an den EINEN Auslöser: Halten mahlt (`_tickHarvest`), Loslassen löst den gespannten Bogen
            if (!this.state.isPointerLocked) return;
            const aktion = this._actionForBindingCode(this._eventToBindingCode(event));
            if (aktion && this._verbTaste(aktion, true)) event.preventDefault();
        });
        canvas.addEventListener("mouseup", (event) => {
            const aktion = this._actionForBindingCode(this._eventToBindingCode(event));
            if (aktion) this._verbTaste(aktion, false);
        });
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_dirigent_ankunft]);

// ===== ATLAS · Dirigent/ankunft — Außen-Konstanten =====
AnazhRealm.DETAIL_CASCADE = Object.freeze([
    // Band 0 ist 5×5 (maxRing 2): seine Kante (~108 m) teilt Kaskade 0 und 1 des Schattens. (Die Deko-Bänder fielen 04.10.
    // mit dem Klein-Vegetations-Zwilling: die Nah-Streu hängt am Schirm.)
    Object.freeze({ maxRing: 2, aiDiv: 1 }), // Band 0 — ≤ 130 m (5×5): volles Detail
    Object.freeze({ maxRing: 8, aiDiv: 1 }), // Band 1 — ≤ 346 m: die geliebte Mittelsicht
    Object.freeze({ maxRing: 10, aiDiv: 3 }), // Band 2 — ≤ 432 m: ferner Ring
    Object.freeze({ maxRing: Infinity, aiDiv: 6 }), // Band 3 — ≤ 518 m
]);
// ZWILLINGS-ABSCHIED (18.07.) — der EINE Sprint-Faktor-Leser, fail-closed
// (dieselbe Domänen-Disziplin wie _bewegungsKoeff — kein stiller ×2-Zwilling).
AnazhRealm._sprintMulGesetz = function () {
    const m = AnazhRealm.Gesetz("koerper:bewegung.sprintMul", null);
    if (Number.isFinite(m) && m > 0) return m;
    return AnazhRealm._kernPflichtBruch("koerper:bewegung.sprintMul");
};
// DIE FAHR-TASTEN (Leben-Schau 2, fahr-bahn — Befund: in der Tastenliste fehlten E und die Handbremse): die Verben der Fahrt und
// die Aktion der EINEN Tasten-Tafel (`DEFAULT_KEYBINDINGS`), deren Halten sie lesen — der Sammler der Verb-Tafel
// (`_verbTafelSammeln`: Gas · Bremse · Lenkung · Handbremse), die Hilfe (`_hilfeZeilen`) und der Tacho (`_fahrAnzeige`) nennen
// die Taste aus der Belegung (`_fahrTastenZeile`). Gas ist das Vorwärts, die Bremse das Rückwärts, die Lenkung links und rechts,
// die Handbremse der Sprint: eine Umbelegung trägt Gehen und Fahrt zugleich.
AnazhRealm.FAHR_TASTEN = Object.freeze({
    einsteigen: Object.freeze(AnazhRealm._etikett({ aktion: "einsteigen", etikett: ["fahrt.taste.einsteigen"] })),
    gas: Object.freeze(AnazhRealm._etikett({ aktion: "vor", etikett: ["fahrt.taste.gas"] })),
    bremse: Object.freeze(AnazhRealm._etikett({ aktion: "zurueck", etikett: ["fahrt.taste.bremse"] })),
    lenken: Object.freeze(
        AnazhRealm._etikett({ aktionen: Object.freeze(["links", "rechts"]), etikett: ["fahrt.taste.lenken"] })
    ),
    handbremse: Object.freeze(AnazhRealm._etikett({ aktion: "sprint", etikett: ["fahrt.taste.handbremse"] })),
});
// DAS ZURÜCK (KeyboardEvent.code → Aktion, `_tastenAktion`): Esc verlässt den Bau, schließt das Inventar und das Portal — auch wenn
// cancelBuild umgebunden ist; der Browser löst mit Esc den Zeiger-Fang, keine andere Aktion kann sie tragen. Jede andere Taste
// lebt in der freien Belegung (`DEFAULT_KEYBINDINGS`), das Gamepad bindet dieselben Aktionen frei (PAD_BELEGUNG).
AnazhRealm.TASTEN_FEST = Object.freeze({ Escape: "cancelBuild" });
// DAS ERSTE WELTBILD (`_ankunftsBild`): steht dieselbe Lücke so lange (ms), ohne dass etwas wächst, weicht der Ladeschirm
// laut — das Log nennt, was fehlt (ein Bau, den das Studio nie liefert, hält den Spieler nie vor der Welt fest).
AnazhRealm.WELTBILD_STILL_MS = 15000;
// DER BODEN IM NEUBAU (rein, O(Neubau)): wie viele Kacheln, die `imBlick(key)` nennt, noch nicht aus dem neuen Buch stehen — im
// Neubau-Satz `dirty` mit altem Gitter (ein Loch ohne Gitter zählt der Ring selbst), oder eines Boden-Tauschs `lauf`, dessen neue
// Hydrosphäre noch nicht kam. Band: Nielsen 1993 — ein Bild, das während des Umbaus zeigt, lügt über den Stand; 0 offen = steht.
AnazhRealm.bodenNeubauOffen = function (dirty, chunks, lauf, imBlick) {
    let n = 0;
    const alt = (k) => {
        const e = chunks && chunks.get(k);
        return !!e && !!(e.mesh || e.empty);
    };
    if (lauf && lauf.hydro === "neu" && !lauf.hydroDa) {
        for (const k of lauf.chunks || []) if (alt(k) && imBlick(k)) n++;
        return n;
    }
    if (dirty) for (const k of dirty) if (alt(k) && imBlick(k)) n++;
    return n;
};
// DER START HAT KEINE STUMME STUFE (fluss 44; Schöpfer 6.12. ≈ 23:38: „alle 3 geräte betroffen“ — die Meister-Welt stand 23:57 nach
// `seite` 0,99 s ohne `heimat`, kein Wort der Seite): jedes Warten zwischen `quelle` und `schleife` ist eine Stufe mit ihrer Marke
// (`_ladeMarke`), der Marke, ab der sie läuft (`ab`), und ihrer Frist in s; schließt sie nicht, sagt die Seite LAUT welche, worauf
// sie wartet und seit wann (Log, Ladeschirm, `_startHaengt` für die Treppe der Tür). Gesund (Radeon 6.12.): quelle 1,17 · stand
// 1,45 · seite 2,21 · gpu 2,48 · heimat 3,14 · schleife 3,14 s. Band: systemd (Poettering 2010) — jede Einheit hat einen Namen und
// `TimeoutStartSec` 90 s, der Start sagt „A start job is running for …“; die GPU behält ihre 25 s (das Holz rät dann zum Kienspan).
AnazhRealm.START_STUFEN = Object.freeze([
    { marke: "stand", ab: "quelle", frist: 90, was: "die Vorlade der Welt (`_weltVorlauf`: IndexedDB-Stand, Pass, Physik)", schluessel: "kern.lade-stufe-stumm" }, // prettier-ignore
    { marke: "gpu", ab: "stand", frist: 25, was: "das Gerät der Grafikkarte (`renderer.init`)", schluessel: "kern.lade-gpu-stumm" }, // prettier-ignore
    { marke: "seite", ab: "stand", frist: 90, was: "Holz, Renderer, Szene, Himmel und Spur der Seite", schluessel: "kern.lade-stufe-stumm" }, // prettier-ignore
    { marke: "faden", ab: "seite", frist: 90, was: "die Geburt des Voxel-Fadens aus der Quelle (`_fadenQuelle` → `_getVoxelWorker`)", schluessel: "kern.lade-stufe-stumm" }, // prettier-ignore
    { marke: "heimat", ab: "faden", frist: 300, was: "die Heimat aus dem Voxel-Faden (`generateNewWorld`)", schluessel: "kern.lade-stufe-stumm" }, // prettier-ignore
    { marke: "schleife", ab: "heimat", frist: 90, was: "Eingabe, Tor und Hauptschleife (`_weltAnschluss`)", schluessel: "kern.lade-stufe-stumm" }, // prettier-ignore
]);
// Der Deckel des ersten Weltbilds (ms ab der ersten Frage): danach weicht der Ladeschirm laut, auch wenn die Lücke nie ruht
// (ihre Zahl flackert). Auf der Radeon stand das ganze Weltbild nach 31,8 s.
AnazhRealm.WELTBILD_DECKEL_MS = 60000;
// Die Ruhe der Eingabe (ms, spielgang.K3): so lange nach der letzten Taste und dem letzten Zeiger-Druck baut kein Vorbau der
// Bedienung (`_eingabeRuht`).
AnazhRealm.VORBAU_RUHE_MS = 300;
// DIE ANKUNFT AUS DER FERNE (B2, `_ankunftsFerne`): bis das Bild aus der Ferne steht (`_fernbildDa`), misst jede Stufen-Wahl
// so, als stünde der Spieler ANKUNFT_FERNE-mal weiter weg — jedes Ding trägt seine billigste GANZE Stufe (der Baum seine Karte,
// der Bau seine Grobstufe); danach, noch unter dem Ladeschirm, am Abstand.
AnazhRealm.ANKUNFT_FERNE = 128;
// DER BLICK DES ERSTEN BILDS (B3d, `_ersterBlick`): der Rand je Seite über den halben Bildwinkel (Grad), die Kugel um das
// Auge über den Abstand zum Spieler hinaus (m), der Radius eines Dings (m) und der Schlüssel, den ein Auftrag außer Blick vor
// dem Bild auf seinem Rang trägt (d², über jeder Welt-Distanz). Der RUNDBLICK (gate:ankunft L2a): gleich nach der Kontrolle
// dreht die Kamera in RUNDBLICK_BILDER Takten einmal ganz herum, und kein Takt zeigt ein Loch in seinem Blick.
AnazhRealm.ERSTER_BLICK = Object.freeze({ nahM: 6, dingM: 12, ausserD2: 1e12 });
// DER SCHIRM-WERT EINES DINGS (ankunft1, D9 Ankunft/Schlange; reine Funktionen ohne Zustand der Welt — sie tauschen mit diesem Buch): was ein Ding
// am Schirm trägt, in Pixeln seines Durchmessers — der Kegelstumpf der Kamera (Auge, Vorwärts mit Nick, Bildwinkel × Seitenverhältnis),
// eine Kugel mit Radius r schneidet ihn (die Ebenen-Probe mit Saum r · √(1 + tan²)), ihr Bild ist 2r / Tiefe · Pixel je tan. Fehlt ein
// Ding im Bild, ist sein Bildfehler sein ganzer Durchmesser — es hält das erste Bild nur, wenn er die Fehler-Grenze überschreitet:
// Cesium 3D Tiles 2019, maximumScreenSpaceError 16 px (die Kachel verfeinert erst über 16 px Fehler). In der Kugel `nah` um das Auge
// (der Spieler, sein Schatten, sein Boden) trägt jedes Ding ∞; außer dem Stumpf 0. `schirmVon` → der Stumpf (rundum, wenn der Blick
// senkrecht steht: dann trägt jedes Ding ∞) · `imSchirm` → schneidet die Kugel den Stumpf · `schirmWert` → Pixel · `ankunftNerv` →
// der Grund, wenn ein Ding das Bild hält, das der Schirm unter der Grenze trägt (null sonst).
AnazhRealm.SCHIRM = Object.freeze({ ssePx: 16 });
AnazhRealm._schirmVon = function (e, f, fovGrad, aspekt, hoehePx, nahM) {
    const n = Math.hypot(f.x, f.y, f.z);
    if (!(n > 0) || !(fovGrad > 0 && fovGrad < 180) || !(aspekt > 0) || !(hoehePx > 0))
        throw new Error("_schirmVon: Vorwärts, Bildwinkel, Seitenverhältnis und Höhe in Pixeln müssen tragen");
    const fx = f.x / n;
    const fy = f.y / n;
    const fz = f.z / n;
    const rn = Math.hypot(fz, fx);
    const tanV = Math.tan((fovGrad * Math.PI) / 360);
    const tanH = tanV * aspekt;
    const S = { ex: e.x, ey: e.y, ez: e.z, fx: fx, fy: fy, fz: fz, nah: nahM > 0 ? nahM : 0, rundum: !(rn > 1e-3) };
    S.rx = -fz / (rn || 1);
    S.rz = fx / (rn || 1);
    S.ux = -S.rz * fy;
    S.uy = S.rz * fx - S.rx * fz;
    S.uz = S.rx * fy;
    S.tanH = tanH;
    S.tanV = tanV;
    S.kH = Math.sqrt(1 + tanH * tanH);
    S.kV = Math.sqrt(1 + tanV * tanV);
    S.pxJeTan = hoehePx / (2 * tanV);
    return S;
};
// die Tiefe des Dings im Stumpf (≥ −r), −∞ außer ihm, +∞ in der Kugel `nah`
AnazhRealm._schirmTiefe = function (d, S) {
    const r = d.r > 0 ? d.r : 0;
    const dx = d.x - S.ex;
    const dy = d.y - S.ey;
    const dz = d.z - S.ez;
    if (S.rundum || Math.hypot(dx, dy, dz) <= S.nah + r) return Infinity;
    const zf = dx * S.fx + dy * S.fy + dz * S.fz;
    if (zf < -r) return -Infinity;
    if (Math.abs(dx * S.rx + dz * S.rz) - S.tanH * zf > r * S.kH) return -Infinity;
    if (Math.abs(dx * S.ux + dy * S.uy + dz * S.uz) - S.tanV * zf > r * S.kV) return -Infinity;
    return zf;
};
AnazhRealm._imSchirm = function (d, S) {
    return AnazhRealm._schirmTiefe(d, S) > -Infinity;
};
AnazhRealm._schirmWert = function (d, S) {
    const zf = AnazhRealm._schirmTiefe(d, S);
    if (zf === Infinity) return Infinity;
    if (zf === -Infinity) return 0;
    const r = d.r > 0 ? d.r : 0;
    return ((2 * r) / Math.max(zf, r, 1e-6)) * S.pxJeTan;
};
AnazhRealm._ankunftNerv = function (wert, ssePx) {
    const g = Number.isFinite(ssePx) ? ssePx : AnazhRealm.SCHIRM.ssePx;
    if (wert > 0 && wert >= g) return null;
    return wert > 0
        ? "trägt am Schirm " + Math.round(wert * 10) / 10 + " px unter der Fehler-Grenze " + g + " px"
        : "liegt außer dem Schirm (Wert 0)";
};
// DER NERV DES EINEN PRÄDIKATS (ankunft2, A17): ein Bau, der die Ankunft „ohne Bild“ hält, steht diesseits seines Pixel-Horizonts —
// jenseits trägt er 0 Pixel und 0 Nutzen (Funkhouser, Sequin 1993: Ziel 0,1 s je Bild), die Kette wählt dort kein Bild, und wer auf
// ihn wartet, wartet auf ein Ding, das kein Cull baut. → null still · der Grund
AnazhRealm._ankunftBautFremd = function (gerendert, unterPixel) {
    return !gerendert && unterPixel
        ? "steht jenseits seines Pixel-Horizonts (_archUnterPixel: die Kette wählt dort kein Bild)"
        : null;
};
// der Beweis (ankunft1, in der Seite: `lies` ruft ihn): leer = jedes Gesetz des Schirm-Werts hält; der provozierte Bruch muss den Nerv wecken
AnazhRealm._schirmSelbsttest = function (G) {
    const g = (G || AnazhRealm.SCHIRM).ssePx;
    const bruch = [];
    const S = AnazhRealm._schirmVon({ x: 0, y: 1.7, z: 0 }, { x: 0, y: 0, z: 1 }, 75, 16 / 9, 1080, 6);
    const w = function (x, y, z, r) {
        return AnazhRealm._schirmWert({ x: x, y: y, z: z, r: r }, S);
    };
    if (w(0, 1.7, 100, 12) !== (24 / 100) * (1080 / (2 * Math.tan((75 * Math.PI) / 360))))
        bruch.push("schirmWert: 2r/Tiefe · Pixel je tan");
    if (w(0, 1.7, -100, 12) !== 0) bruch.push("schirmWert: was hinter dem Auge liegt, trägt nicht 0");
    if (w(0, 1.7, 3, 0) !== Infinity) bruch.push("schirmWert: die Kugel nah trägt nicht ∞");
    // der Rand: in 100 m Tiefe reicht der Stumpf seitlich tan(H) · 100 m; ein Ding knapp außer ihm (Saum r · kH) fällt
    const randX = S.tanH * 100;
    if (!(w(randX + 0.9 * S.kH, 1.7, 100, 1) > 0)) bruch.push("schirmWert: ein Ding im Saum des Rands fällt");
    if (w(randX + 1.1 * S.kH, 1.7, 100, 1) !== 0) bruch.push("schirmWert: ein Ding jenseits des Rands trägt");
    // der Nick: blickt das Auge 60° hinab, liegt der Horizont in 500 m über dem Bild
    const N = AnazhRealm._schirmVon(
        { x: 0, y: 20, z: 0 },
        { x: 0, y: -Math.sin(Math.PI / 3), z: Math.cos(Math.PI / 3) },
        75,
        16 / 9,
        1080,
        6
    );
    if (AnazhRealm._imSchirm({ x: 0, y: 20, z: 500, r: 1 }, N))
        bruch.push("imSchirm: der Nick hebt den Horizont nicht aus dem Bild");
    if (!AnazhRealm._imSchirm({ x: 0, y: 0, z: 12, r: 1 }, N))
        bruch.push("imSchirm: der Boden vor dem Auge fehlt unter dem Nick");
    if (!AnazhRealm._schirmVon({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 }, 75, 1, 1080, 6).rundum)
        bruch.push("schirmVon: der senkrechte Blick ist nicht rundum");
    // die Grenze: ein Baum mit 5 m Radius in 1000 m trägt < 16 px und hält nicht, in 100 m hält er
    if (AnazhRealm._ankunftNerv(w(0, 1.7, 1000, 5), g) === null)
        bruch.push("ankunftNerv: ein ferner Baum unter 16 px weckt den Nerv nicht");
    if (AnazhRealm._ankunftNerv(w(0, 1.7, 100, 5), g) !== null)
        bruch.push("ankunftNerv: ein naher Baum über 16 px weckt den Nerv");
    if (AnazhRealm._ankunftNerv(0, g) === null)
        bruch.push("ankunftNerv: ein Ding außer dem Schirm weckt den Nerv nicht");
    // das eine Prädikat: ein ungebauter Bau jenseits seines Pixel-Horizonts weckt den Nerv, diesseits und gebaut bleibt er still
    if (AnazhRealm._ankunftBautFremd(false, true) === null)
        bruch.push("ankunftBautFremd: ein Halter jenseits des Pixel-Horizonts weckt den Nerv nicht");
    if (AnazhRealm._ankunftBautFremd(false, false) !== null || AnazhRealm._ankunftBautFremd(true, true) !== null)
        bruch.push("ankunftBautFremd: ein Halter diesseits oder ein gebauter weckt den Nerv");
    return bruch;
};
// DER VORHANG DES SPRUNGS (ankunft2, `_sprungVorhangWache`; reine Funktionen ohne Zustand der Welt): die Stufen des Schirms, die
// das erste gezeigte Bild tragen muss (der Boden, die Bauten, der Wald samt Streu und Gras — ANKUNFT_TERME), und der Deckel (s),
// an dem er laut fällt. Die Leute und die Wagen kommen im gezeigten Bild an, wie beim Laden. Band: Cerny (Wired 2019) — die
// Schnellreise der Generation vor der SSD 15 s, danach 0,8 s; der Deckel liegt darunter, das Soll (≤ 3 s) trägt das K.
AnazhRealm.ANKUNFT_VORHANG = Object.freeze({ stufen: Object.freeze(["boden", "bauten", "wald"]), deckelS: 10 });
// `_schirmSteht(Z, stufen)` → die offenen Stufen des Schirms als „<stufe> <n>“ (leer: der Schirm steht) — Z ist die Antwort von
// `_ankunftOffen` (je Stufe die Zahl der Löcher IM BLICK)
AnazhRealm._schirmSteht = function (Z, stufen) {
    const out = [];
    for (const k of stufen || []) {
        const n = Z && Number.isFinite(Z[k]) ? Z[k] : 0;
        if (n > 0) out.push(k + " " + n);
    }
    return out;
};
// `_vorhangUrteil(offen, s, deckelS)` → { faellt, offen, halb }: er fällt, wenn der Schirm steht, oder am Deckel — dann ist das erste
// Bild HALB, und `halb` ist der Satz des Nervs (null im Soll)
AnazhRealm._vorhangUrteil = function (offen, s, deckelS) {
    const o = Array.isArray(offen) ? offen : [];
    const amDeckel = !(s < deckelS);
    const faellt = o.length === 0 || amDeckel;
    return {
        faellt: faellt,
        offen: o,
        halb: faellt && o.length ? "ERSTES BILD HALB: der Vorhang des Sprungs fiel am Deckel " + deckelS + " s nach " + Math.round(s * 10) / 10 + " s, im Schirm offen " + o.join(", ") : null, // prettier-ignore
    };
};
// DER NERV DES SCHLEIERS (A16b, rein, O(1)): `ankunft.steht` und der Ladeschirm sind EINE Wahrheit — steht die Ankunft (`steht`
// trägt eine Sekunde), liegt kein Schleier über dem Bild (`schleier`: das Element da und nicht verborgen, auch im Ausblenden).
// → der Satz des Bruchs, null im Gesetz. Schwelle 0: Cerny 2019, das Ladebild hält, bis der Ort steht, danach zeigt das Bild die Welt
AnazhRealm.ankunftSchleierHaelt = function (steht, schleier, art) {
    if (!(Number.isFinite(steht) && schleier === true)) return null;
    return `STEHT BEI HÄNGENDEM SCHLEIER: die Ankunft „${art || "?"}“ steht seit ${steht} s, der Ladeschirm liegt noch über dem Bild — eine Schau schösse den Schleier statt der Welt (Schwelle 0, Cerny 2019; Täter: wer den Schirm hob, ohne dass die Uhr der Ankunft ihn fallen lässt — stamm/dirigent-ankunft.js _ladeschirmAuf, stamm/speicher-laden.js _weltWechsel)`; // prettier-ignore
};
if (
    !AnazhRealm.ankunftSchleierHaelt(2.4, true, "sprung") ||
    AnazhRealm.ankunftSchleierHaelt(null, true, "sprung") ||
    AnazhRealm.ankunftSchleierHaelt(2.4, false, "sprung")
)
    throw new Error(
        "ankunftSchleierHaelt: der Selbsttest des Nervs „steht bei hängendem Schleier“ reisst (dirigent-ankunft.js)"
    );
// der Beweis (ankunft2, in der Seite: `lies` ruft ihn): leer = das Gesetz des Vorhangs hält; der provozierte Bruch (der Deckel mit
// offenem Wald) muss den Nerv wecken, der stehende Schirm darf es nie
AnazhRealm._vorhangSelbsttest = function () {
    const bruch = [];
    const V = AnazhRealm.ANKUNFT_VORHANG;
    const voll = { boden: 0, bauten: 0, wald: 0, leute: 7, wagen: 1 };
    if (AnazhRealm._schirmSteht(voll, V.stufen).length) bruch.push("schirmSteht: Leute und Wagen halten den Vorhang");
    if (AnazhRealm._schirmSteht({ boden: 2, wald: 4 }, V.stufen).join() !== "boden 2,wald 4")
        bruch.push("schirmSteht: offener Boden und Wald stehen nicht beim Namen");
    const steht = AnazhRealm._vorhangUrteil([], 1.2, V.deckelS);
    if (!steht.faellt || steht.halb !== null)
        bruch.push("vorhangUrteil: der stehende Schirm fällt nicht oder weckt den Nerv");
    const wartet = AnazhRealm._vorhangUrteil(["wald 4"], 2, V.deckelS);
    if (wartet.faellt) bruch.push("vorhangUrteil: offener Wald vor dem Deckel lässt den Vorhang fallen");
    const halb = AnazhRealm._vorhangUrteil(["wald 4"], V.deckelS, V.deckelS);
    if (!halb.faellt || !/ERSTES BILD HALB/.test(halb.halb || "")) bruch.push("vorhangUrteil: der Deckel mit offenem Wald weckt den Nerv nicht"); // prettier-ignore
    if (!AnazhRealm._vorhangUrteil(["boden 1"], NaN, V.deckelS).faellt) bruch.push("vorhangUrteil: eine Uhr ohne Zahl hält den Vorhang für immer"); // prettier-ignore
    if (!AnazhRealm._horizontWaechstZuLang(0, 10500, V.deckelS)) bruch.push("horizontWaechstZuLang: ein Ring, der 10,5 s wuchs, weckt den Nerv nicht"); // prettier-ignore
    if (AnazhRealm._horizontWaechstZuLang(0, 4900, V.deckelS) || AnazhRealm._horizontWaechstZuLang(null, 4900, V.deckelS)) bruch.push("horizontWaechstZuLang: ein Ring in der Frist (oder ohne Uhr) feuert"); // prettier-ignore
    if (!AnazhRealm._ringBahnenRuhen(4800, [200, 300, 200, 2000, 26], 5)) bruch.push("ringBahnenRuhen: ein Ring, der 4,8 s bei 2,7 s Faden-Zeit auf 5 Bahnen wuchs, weckt den Nerv nicht"); // prettier-ignore
    if (AnazhRealm._ringBahnenRuhen(2400, [200, 300, 200, 9900, 26], 5) || AnazhRealm._ringBahnenRuhen(800, [0, 0, 0, 100, 1], 5) || AnazhRealm._ringBahnenRuhen(4800, null, 5)) bruch.push("ringBahnenRuhen: ein Ring, dessen Bahnen zugleich rechneten (oder unter 1 s, oder ohne Uhr), feuert"); // prettier-ignore
    // die Masche und die Bahnen des Rings sind Gesetz im Kern (gelaende-core `fernMaschenSelbsttest`), der Stamm fragt nur nach
    for (const f of globalThis.__gelaendeCore.fernMaschenSelbsttest()) bruch.push(`fernMaschen: ${f}`);
    const W = AnazhRealm.TEILUNG_WARTEN_MS;
    if (!AnazhRealm._teilungWartetZuLang([1600, 4, 1], W)) bruch.push("teilungWartetZuLang: eine Teilung, die 1,6 s vor ihrem Faden wartete, weckt den Nerv nicht"); // prettier-ignore
    if (AnazhRealm._teilungWartetZuLang([3, 900, 1], W) || AnazhRealm._teilungWartetZuLang(null, W)) bruch.push("teilungWartetZuLang: eine Teilung, die rechnete statt wartete (oder ohne Uhr), feuert"); // prettier-ignore
    if (!AnazhRealm._ringFreiUeberLage([28, 45], [28, 46], 300) || !AnazhRealm._ringFreiUeberLage([28, 46], [29, 46], 300)) bruch.push("ringFreiUeberLage: 100 freie Dreiecke zu alter Lage oder Maske wecken den Nerv nicht"); // prettier-ignore
    if (AnazhRealm._ringFreiUeberLage([28, 45], [29, 46], 0) || AnazhRealm._ringFreiUeberLage([29, 46], [29, 46], 300) || AnazhRealm._ringFreiUeberLage(undefined, [29, 46], 300)) bruch.push("ringFreiUeberLage: frei 0, der eigene Stand (oder ungeteilt) feuert"); // prettier-ignore
    if (!AnazhRealm._torOrtWeicht({ x: 600, z: -650 }, { x: -1168, z: -652 }, 256)) bruch.push("torOrtWeicht: Tor am Leib, Streu am Auge 1 768 m fern, weckt den Nerv nicht"); // prettier-ignore
    if (AnazhRealm._torOrtWeicht({ x: 0, z: 0 }, { x: 200, z: 0 }, 256) || AnazhRealm._torOrtWeicht({ x: 0, z: 0 }, null, 256)) bruch.push("torOrtWeicht: ein Ort in der Region (oder ohne Streamer) feuert"); // prettier-ignore
    // DIE NACHFÜLLER (A16b): blick, verkehr, streu.asset halten nicht, pflanzung und streu halten; der Nerv feuert einmal nach meldeS
    if (AnazhRealm.ankunftHaelt("blick") || AnazhRealm.ankunftHaelt("streu.asset") || !AnazhRealm.ankunftHaelt("pflanzung") || !AnazhRealm.ankunftHaelt("streu")) bruch.push("ankunftHaelt: ein Nachfüller hält oder ein tragender Term hält nicht"); // prettier-ignore
    const NA = { steht: 2, nach: { leute: null, wagen: 5 } },
        NS = 2 + AnazhRealm.HALTER_STILL.meldeS;
    if (AnazhRealm.ankunftNachUrteil(NA, { leute: 3, wagen: 0 }, NS).join() !== "leute") bruch.push("ankunftNachUrteil: ein offener Nachfüller nach meldeS weckt den Nerv nicht"); // prettier-ignore
    if (AnazhRealm.ankunftNachUrteil(NA, { leute: 3, wagen: 0 }, NS + 1).length || AnazhRealm.ankunftNachUrteil({ steht: 2, nach: {} }, { leute: 3 }, NS - 1).length) bruch.push("ankunftNachUrteil: ein gemeldeter oder junger Nachfüller feuert"); // prettier-ignore
    return bruch;
};
// DER NERV „DAS TOR FRAGT AM FREMDEN ORT“ (ankunft2 B1b, die Ratsche von `_weltbildLuecken`): das Tor zählt seine Lücken am Ort, an
// dem der Streu-Streamer baut (`_streuQuelle`, der Ort seines letzten Takts) — liegen beide weiter als eine Region (SCATTER.regionM)
// auseinander, wartet das Tor auf Regionen, die kein Streamer baut, bis zum Deckel. O(1) je Frage, still, solange beide ein Ort sind.
AnazhRealm._torOrtWeicht = function (tor, strom, regionM) {
    if (!tor || !strom) return null;
    const d = Math.hypot(tor.x - strom.x, tor.z - strom.z);
    if (!(d > regionM)) return null;
    return `TOR FRAGT AM FREMDEN ORT: das erste Weltbild zählt bei ${Math.round(tor.x)} ${Math.round(tor.z)}, die Streu baut bei ${Math.round(strom.x)} ${Math.round(strom.z)} — ${Math.round(d)} m, Schwelle eine Region ${regionM} m (Epic 2022: geladen ist, was die Streaming Source hat; Täter: stamm/dirigent-ankunft.js _weltbildLuecken)`; // prettier-ignore
};
// DER NERV „TEILUNG WARTET“ (ankunft2 B1b, die Ratsche des Teilungs-Fadens `_teilungAuftrag`): in seinem Faden wartet nichts vor
// der Teilung der Schale 0 — wartete sie länger als die Grenze des Flusses (Nielsen 1993: 1 s), kam ein anderer Auftrag hinein.
// Vor dem Schnitt stand sie auf einer Ring-Bahn: OMEN Sprung 600 −650, der Horizont hielt 5,5 s. `uhr` = [Warten, Rechnen, zurück] ms.
// DER NERV „FREI ÜBER ALTER LAGE“ (A16b, die Ratsche von `_fernRingAlleNaht`): die Dreiecke der Schale 0, die ohne Maske zeichnen
// (frei), gelten nur zur Lage, die ihre Teilung urteilte — verließ der Ring sie (`xzGen`), zeichnet frei 0 und die ganze Schale
// trägt die Naht (Losasso & Hoppe 2004: der gröbere Ring ist hohl, sein Inneres trägt die feinere Stufe). O(1) je Takt.
// `geteilt`, `jetzt` = [Maske, Lage] der Teilung und des Rings; `freiN` = Zeichen-Bereich der freien Dreiecke (Indizes).
AnazhRealm._ringFreiUeberLage = function (geteilt, jetzt, freiN) {
    if (!geteilt || !jetzt || (geteilt[0] === jetzt[0] && geteilt[1] === jetzt[1]) || !(freiN > 0)) return null;
    return `FREI ÜBER ALTER LAGE: die Schale 0 zeichnet ${freiN / 3} Dreiecke ohne Maske, geteilt zu Maske ${geteilt[0]} · Lage ${geteilt[1]}, der Ring steht bei ${jetzt[0]} · ${jetzt[1]} — sie decken das Gebaute (Schwelle 0 Dreiecke, Losasso & Hoppe 2004; Täter: stamm/gelaende-fern.js _fernRingAlleNaht)`; // prettier-ignore
};
AnazhRealm.TEILUNG_WARTEN_MS = 1000;
AnazhRealm._teilungWartetZuLang = function (uhr, schwelleMs) {
    return !!uhr && uhr[0] > schwelleMs;
};
// DER NERV „HORIZONT WÄCHST LÄNGER ALS DER VORHANG“ (ankunft2 B1b, die Ratsche der Uhr der Scheibe): wuchs der Fern-Ring von seiner
// Bestellung bis ganz länger als der Deckel des Vorhangs (ANKUNFT_VORHANG.deckelS — so lange hält höchstens ein Sprung sein Bild),
// hält der Horizont das erste Bild über den Vorhang hinaus; der Satz nennt die Faden-Zeit je Glied des Punkts. O(1) je Ring.
// Gemessen an der OMEN (Sprung 600 −650): 4,7–9,8 s gewachsen, die Farbe trug 93 % der Faden-Zeit.
AnazhRealm._horizontWaechstZuLang = function (bestelltT, bereitT, deckelS) {
    return Number.isFinite(bestelltT) && Number.isFinite(bereitT) && (bereitT - bestelltT) / 1000 > deckelS;
};
// DER NERV „DIE BAHNEN DES RINGS RUHEN“ (ankunft2 10.12., B1b, die Ratsche von `fernRingBahnenVon`): wuchs der Ring länger als das
// Doppelte seiner Faden-Zeit geteilt durch seine Bahnen (`uhr` = `fr._fadenMs`, die Summe je Glied, [4] die Scheiben) und länger als die
// Grenze des Flusses (Nielsen 1993: 1 s), rechneten die Bahnen nicht zugleich — die Kerne trugen andere Arbeit, oder eine Bahn
// stand. O(1) je Ring, Werte, die die Uhr der Scheibe ohnehin rechnet. Vorher (3 Bahnen, OMEN): 4,8 s gewachsen bei 10,6 s Faden-Zeit.
AnazhRealm._ringBahnenRuhen = function (wandMs, uhr, bahnen) {
    if (!uhr || !(wandMs > 1000) || !(bahnen > 0)) return null;
    const summe = uhr[0] + uhr[1] + uhr[2] + uhr[3];
    if (!(wandMs > (2 * summe) / bahnen)) return null;
    return `DIE BAHNEN DES RINGS RUHEN: der Fern-Ring wuchs ${(wandMs / 1000).toFixed(1)} s bei ${(summe / 1000).toFixed(1)} s Faden-Zeit in ${uhr[4] | 0} Scheiben auf ${bahnen} Bahnen — mehr als das Doppelte der geteilten Zeit (${((2 * summe) / bahnen / 1000).toFixed(1)} s; Täter: gelaende-core.js fernRingBahnenVon)`; // prettier-ignore
};
AnazhRealm.RUNDBLICK_BILDER = 120;
// Der Takt der Stufen-Wahl in der Ankunft (`_tickArchitectureLOD`, `_tickScatterLod`, vor dem Weltbild): Wechsel der Bauten,
// Wechsel und Scan der Streu je Bild — die Wahl hält mit der Maske Schritt (sonst 5 · 4 · 160).
AnazhRealm.ANKUNFT_TAKT = Object.freeze({ bau: 32, streu: 16, streuScan: 640 });
// Three.js lädt als ESM über das Bootstrap-Module; dieses defer-Script kann trotz document order vor
// ihm laufen (großer Addon-Graph). Der AnazhRealm-Constructor nutzt `new THREE.Vector3()` → auf
// `window.THREE` warten, BEVOR er gerufen wird (Polling alle 10 ms).
// EIN BOOT JE SEITE (studio 9; Meister 4496 7.12.: der heiße Tausch 769 trug dieses Buch, `stammTausch` führt seinen GANZEN Text
// aus — auch diesen Ruf am Ende —, und eine zweite Welt bootete neben der ersten: Quelle, Speicher-, Voxel- und jeder Neben-Faden
// zweimal, 13 → 26 Isolate, die Seite 852 MB, 2 900 von 4 096 MB im Käfig, zehn Minuten später V8-OOM). Lebt eine Welt in der
// Seite, bootet der zweite Lauf nichts und nennt seinen Rufer: im Lauf eines Stamm-Tauschs (`globalThis.__stammTausch`) eine
// Zeile WARN, jeder andere Rufer ist ein Bruch beim Namen (der EINE Melder) — nie still; nur ein Laden der Seite bootet neu.
// Band: Vite/ESM-HMR (vite.dev/guide/api-hmr) — der Kopf-Code eines Moduls läuft bei JEDEM heißen Tausch neu, ein Seiteneffekt
// darf nur einmal stehen; Erlang/OTP code_loading — höchstens zwei Fassungen eines Moduls, nie zwei Prozesse für dieselbe Rolle
function _bootAnazhRealm() {
    const lebt = typeof window !== "undefined" && window.anazhRealm;
    if (lebt) {
        const rufer = String(new Error().stack || "").split("\n")[2] || "";
        const text = `BOOT: die Welt lebt — ein zweiter Boot der Seite bootet nicht (Rufer ${rufer.trim() || "unbekannt"})`;
        if (globalThis.__stammTausch) lebt.log(`STAMM-TAUSCH: ${text}`, "WARN");
        else lebt._bruchMelden(text);
        return;
    }
    if (typeof window !== "undefined" && typeof window.THREE === "undefined") {
        setTimeout(_bootAnazhRealm, 10);
        return;
    }
    const anazhRealm = new AnazhRealm();
    // Globale Referenz für DevTools-Debug und automatisierten Playtest.
    if (typeof window !== "undefined") {
        window.anazhRealm = anazhRealm;
    }
    // die Wahl der Sprache in den Einstellungen (spielgang.K5) hört ab dem ersten Bild
    anazhRealm._sprachWahlInit();
    // DAS ERWACHEN: das Versprechen des Boots samt der Heimat aus dem Faden (true: die Welt steht, false: der Boot brach) —
    // die Welt-Warte jeder Linse (`__weltDa`) taktet erst danach; bis dahin taktet sie nur die Schleife des Boots.
    const erwachen = Promise.resolve(anazhRealm.init());
    anazhRealm.erwacht = erwachen.then(
        () => true,
        () => false
    );
    // Ein Boot, der scheitert, sagt es auf dem Ladeschirm (nie ein stummes Warten).
    erwachen.catch((e) => {
        anazhRealm._ladeschirmStand([["kern.lade-erwachen-fehl", { grund: String((e && e.message) || e) }]]);
        throw e;
    });
}
// DIE SPRACHE ZUERST (spielgang.K5): index.html trägt nur Schlüssel — die Tafel füllt jede Zeile, bevor der Boot wartet.
if (typeof document !== "undefined") AnazhRealm._sprachDom(document);
_bootAnazhRealm();
