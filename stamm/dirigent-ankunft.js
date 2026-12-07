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
        sunMesh.name = "himmel-sonne";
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
        moonMesh.name = "himmel-mond";
        moonMesh.frustumCulled = false;
        scene.add(moonMesh);
        this.state.moonMesh = moonMesh;
        this.log("Himmelskörper hinzugefügt (Sonne + Mond)", "INFO");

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
        const luecken = this._weltbildLuecken();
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
        this._ersterBlickAus();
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

    // DER BLICK DES ERSTEN BILDS (B3d): das erste Weltbild ist, was der Spieler sieht — der waagrechte Kegel der Haupt-Kamera
    // vom Auge der Stufen (`_lodAuge`; in Third die Kamera auf ihrer Kugel) in der EINEN Vorwärts-Richtung (`state.yaw`,
    // `_blickVorn`), so breit wie ihr Bildwinkel (fov × aspect) plus ERSTER_BLICK.randGrad je Seite, dazu die Kugel um das
    // Auge, die den Spieler trägt (sein Abstand + nahM). Befund OMEN 1610-ankunft-menge (GTX kalt): das Tor wartete rundum auf
    // die ganze Mesh-Zone und jede Karte — 33,4 von 71 Bahn-Sekunden lagen außer Blick. Gemerkt je Stand von Kamera, Gier,
    // Bildwinkel und Spieler: der Rang der Foundry-Schlange fragt ihn je Wartenden. null = kein Spieler.
    _ersterBlick() {
        const st = this.state;
        const pm = st.playerMesh;
        if (!pm) return null;
        const cam = st.camera;
        const c = cam ? cam.position : pm.position;
        const p = pm.position;
        const yaw = Number.isFinite(st.yaw) ? st.yaw : 0;
        const fov = cam && cam.fov > 0 ? cam.fov : 75;
        const asp = cam && cam.aspect > 0 ? cam.aspect : 1;
        const B = this._ersterBlickWert;
        if (
            B &&
            B.yaw === yaw &&
            B.fov === fov &&
            B.asp === asp &&
            B.cx === c.x &&
            B.cz === c.z &&
            B.px === p.x &&
            B.pz === p.z
        )
            return B;
        const E = AnazhRealm.ERSTER_BLICK;
        const auge = this._lodAuge();
        const v = this._blickVorn(yaw, 0);
        return (this._ersterBlickWert = {
            yaw,
            fov,
            asp,
            cx: c.x,
            cz: c.z,
            px: p.x,
            pz: p.z,
            ex: auge.x,
            ez: auge.z,
            fx: v.x,
            fz: v.z,
            halb: Math.atan(Math.tan((fov * Math.PI) / 360) * asp) + (E.randGrad * Math.PI) / 180,
            nah: Math.hypot(p.x - auge.x, p.z - auge.z) + E.nahM,
        });
    }
    // Liegt ein Ding (Mitte x/z, Radius r in m) im Blick des ersten Bilds? Ohne Spieler liegt alles darin. `schirm`: nur der
    // Bildwinkel selbst, ohne den Rand ERSTER_BLICK.randGrad — was der Schirm JETZT zeigt (der Rang des Dorf-Zugs, `_dorfZug`).
    _imErstenBlick(x, z, r, schirm) {
        const B = this._ersterBlick();
        if (!B) return true;
        const dx = x - B.ex;
        const dz = z - B.ez;
        const d = Math.hypot(dx, dz);
        const rr = r > 0 ? r : 0;
        const halb = schirm ? B.halb - (AnazhRealm.ERSTER_BLICK.randGrad * Math.PI) / 180 : B.halb;
        if (d <= B.nah + rr || halb >= Math.PI) return true;
        const w = Math.acos(Math.max(-1, Math.min(1, (dx * B.fx + dz * B.fz) / d)));
        return w - Math.asin(Math.min(1, rr / d)) <= halb;
    }
    // Der Schlüssel des Blicks im Rang der Foundry-Schlange (`_foundryAuftragD2`): bis das erste Weltbild steht, trägt ein Ding
    // außer Blick ERSTER_BLICK.ausserD2 obenauf — nah zuerst gilt in beiden Hälften; `_weltbildSteht` nimmt ihn wieder ab.
    // DER BLICK ZUERST AUCH NACH DEM SPRUNG (ankunft3): solange der Wald einer Ankunft im Blick offen ist (`_ankunftWaldOffen`: ein
    // Sprung, eine andere Welt), trägt er ihn wieder — jede Schlange, die nach dem EINEN Rang reiht (Pflanzung, Saat, Foundry,
    // Karten), nimmt zuerst, was der Schirm am neuen Ort zeigt. Nur der Rang, nie die Lücke: was außer Blick liegt, wartet nicht
    // (`_blickDerAnkunft` bleibt rundum). Bis hier reihte nach dem ersten Weltbild jede Schlange rundum nah zuerst: an −2600 −7300
    // (7.12.) setzte die Pflanzung 1 587 Bäume rundum, während 865 im Blick warteten.
    _blickRang(x, z) {
        const E = AnazhRealm.ERSTER_BLICK;
        const nurBlick = !this.state._weltbildDa || this._ankunftWaldOffen();
        return !nurBlick || this._imErstenBlick(x, z, E.dingM) ? 0 : E.ausserD2;
    }
    // Gilt ein Ding (Mitte x/z, Radius r) für die Ankunft JETZT? Bis das erste Weltbild steht nur im Blick, danach rundum —
    // die EINE Frage hinter dem Rang der Schlange und der Pflanzung (Lehre 14/25): die Saat eines Chunks (`_foliageChunkInRadius`),
    // eine neue Streu-Region (`_tickScatterStreaming`), der Baum der Pflanz-Schlange (`_tickPendingVegSpawns`, über
    // `_rangImErstenBlick`) und die Kachel der Nah-Wiese, ihrer Ferne und der Nah-Streu (`_nahKachelWartet`) außer Blick warten
    // auf den Nachlauf. Bis hierher säte, streute und setzte der Lade-Takt den ganzen
    // Ring vor dem Bild — je länger der Boot, desto mehr (Radeon kalt, die Kalt-Zeile: die Klasse Pflanzen 5,5–6,4 s Haupt-Faden
    // bei 34–52 s, mit der Frage 2,2 s bei 13 s; bei 11 s Boot trägt der Blick allein 1,7–2,2 s, fast ganz Streu).
    _blickDerAnkunft(x, z, r) {
        return !!this.state._weltbildDa || this._imErstenBlick(x, z, r);
    }
    // Der Rang eines Auftrags (`_foundryAuftragD2`) im Blick des ersten Bilds: außer Blick trägt er ERSTER_BLICK.ausserD2. Die
    // Frage gilt nur VOR dem Bild — danach ist der Blick rundum: ein Rang ohne Ort (Vorrat, Karte ohne Leser: ∞) läge sonst
    // für immer außer Blick, und die Pumpe gäbe ihm nur die leere Bahn (CI 39003506058, gate:takt T5–T8: im Flug 1 statt 12).
    _rangImErstenBlick(rang) {
        return !!this.state._weltbildDa || rang < AnazhRealm.ERSTER_BLICK.ausserD2;
    }
    // Liegt der Leser (`wo`: Ort, Zahl d² mit Blick-Schlüssel oder ein Rang-Datensatz) im Blick? Die Frage der LÜCKE, nie des
    // Rangs: vor und nach dem Bild dieselbe (`_imErstenBlick`; eine Zahl trägt den Blick nur vor dem Bild, `_blickRang`). Leser:
    // die Karte (`z._imBlick`, `_foundryBuildImpostorFlat`) und der Wecker der Streu (`_bildWartet`). Bis ankunft.K2 fragten sie
    // den Rang (`_rangImBild`), der ab dem Bild alles hineinnimmt — `_weltbildFehlt()` zählte nach der Kontrolle jede Karte der
    // Back-Schlange und jedes aufgeschobene Wald-Stück im Blick (Radeon kalt 8ef49bef: 3 ferne Bäume, 4 Wald-Stücke offen).
    _rangImBlick(wo) {
        const w = wo && wo.rangSatz === true ? wo.wo : wo;
        if (w && typeof w === "object")
            return (
                Number.isFinite(w.x) &&
                Number.isFinite(w.z) &&
                this._imErstenBlick(w.x, w.z, AnazhRealm.ERSTER_BLICK.dingM)
            );
        return Number.isFinite(w) && w < AnazhRealm.ERSTER_BLICK.ausserD2;
    }
    // Steht das Bild, fällt der Blick-Schlüssel aus dem Bedarf jeder Karte — ab jetzt gilt nah zuerst rundum. Der Rang eines
    // Auftrags, der eine solche Zahl trägt, misst sie frisch (`_foundryAuftragD2`, B5: in Schlange, Flug und Wächter derselbe).
    _ersterBlickAus() {
        const A = AnazhRealm.ERSTER_BLICK.ausserD2;
        const ab = (v) => (Number.isFinite(v) && v >= A ? v - A : v);
        for (const z of this._impostorAtlas().zellen.values()) z._bedarfD2 = ab(z._bedarfD2);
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
        return `Teilung der Schale 0 (gelaende-fern _fernRingTeilung: Maske ${fr.maske.ver | 0} · geteilt ${g ? g[0] : "nie"}${g && g[1] !== (fr.xzGen | 0) ? " (andere Lage)" : ""} · Boden des Bilds ganz ${ganz == null ? "nicht" : `bei ${ganz}`}${fr.teilung.flug ? " · im Flug" : ""})`; // prettier-ignore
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
        // im Blick (B3d): ein Ding mit seinem Radius (ERSTER_BLICK.dingM), ein Boden-Stück mit seiner halben Diagonale
        const ding = AnazhRealm.ERSTER_BLICK.dingM;
        const imBlick = (x, z, r) => !!rundum || this._imErstenBlick(x, z, r > 0 ? r : ding);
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
        if (boden)
            luecke(
                "boden",
                ["ankunft.boden", { n: boden }],
                st.voxelWorkerPending && st.voxelWorkerPending.size > 0,
                boden
            );
        // DER HORIZONT (K60): der Fern-Ring zeigt seine Schalen erst ganz (`fr.ready`), das Feld-Panorama die Ferne erst
        // gemalt (`panoLaeufe`). Seit K60 zeichnet unter dem Ladeschirm die Scheibe den Ring allein (`_tickFernRing`) —
        // ohne diesen Term stand das Bild ohne Horizont (Prüfung K60-1: in 1 von 4 Kalt-Läufen am Kopf).
        if (this._fernRingGilt()) {
            const fr = st.fernRing;
            const fp = st.feldPass;
            if (!fr || !fr.ready)
                luecke("horizont", [
                    "ankunft.horizont-waechst",
                    { pct: fr && fr.totalVerts ? Math.floor((100 * fr.cursor) / fr.totalVerts) : 0 },
                ]);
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
        const p = pm.position;
        const R = Number.isFinite(st.architectureCullingRadius) ? st.architectureCullingRadius : 150;
        this._stufenVorlaufWahl(p, R, imBlick);
        let ungebaut = 0;
        let zeuge = null;
        // DIE BAUTEN DER ANKUNFT AUS DER NÄHE, NIE AUS DEM BESTAND (ankunft5, Gebot 7): gefragt sind die Einträge im Radius der
        // Mesh-Zone um den Spieler — die Plätze des Blocker-Netzes um ihn (`_blockerUmPlatz`, Zellen BLOCKER_ZELLE m, in der Ordnung
        // des Bestands: der Zeuge bleibt derselbe). Bis hier ging die offene Ankunft je Bild jeden Eintrag der Welt (Markt Daetert
        // 4496 7.12.: 14 681 Einträge, 4,5 ms je Bild, solange „bauten“ offen stand)
        const nah = this._ankunftNah || (this._ankunftNah = []);
        nah.length = 0;
        this._blockerUmPlatz(p.x, p.z, R, nah);
        for (const e of nah) {
            if (!e || !e.position) continue;
            const dx = e.position.x - p.x;
            const dz = e.position.z - p.z;
            if (
                dx * dx + dz * dz <= R * R &&
                (!this._archIsRendered(e) || this._stufeOffen(e)) &&
                imBlick(e.position.x, e.position.z)
            )
                zeuge = ungebaut++ ? zeuge : e;
        }
        nah.length = 0;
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
            let haeuser = 0;
            // (die Häuser, die der Zug noch baut — keins, solange jedes auf den Spieler in seinem Grund wartet, `_dorfZugBaut`)
            if (q && q.plan && Array.isArray(q.plan.slots) && q.origin && this._dorfZugBaut(q))
                for (let i = q.idx; i < q.plan.slots.length; i++) {
                    const s = q.plan.slots[q.reihe[i]];
                    const hx = s && q.origin.x + s.x;
                    const hz = s && q.origin.z + s.z;
                    if (s && (hx - p.x) ** 2 + (hz - p.z) ** 2 <= R * R && imBlick(hx, hz)) haeuser++;
                }
            if (haeuser) luecke("dorf", ["ankunft.dorf-haeuser", { n: haeuser }], false, haeuser);
            else if (this._autoSettlementPendingKey) luecke("dorf", ["ankunft.dorf-geplant"], true);
            // der Ort aus dem Gedächtnis (speicher.K3): sein Export ist unterwegs, oder er ist fällig
            else if (this._stlWegePending || (this._autoSettlementChannelLive() && this._dorfWiederkehrZelle(p)))
                luecke("dorf", ["ankunft.dorf-kehrt"], !!this._stlWegePending);
            else if (!q && this._autoSettlementChannelLive() && this._startDorfFaellig(p))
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
        for (const [k, g] of this._waldPlanSchlange || [])
            if (!(dartMemo && dartMemo.has(k)) && imBlick((g[0] + 0.5) * C, (g[1] + 0.5) * C, C * Math.SQRT1_2)) saat++;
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
            const H = Object.entries(je).map(([w, n]) => `${n} ${w}`);
            luecke("streu", ["ankunft.streu", { n: warten }], false, warten, undefined, `Streu ${warten} Regionen: ${H.join(", ")} (vegetation-streu _streuRegionWartet, zuerst ${streuGrund[0]})`); // prettier-ignore
        }
        // die Karte zählt, deren Leser im Blick stand, als er sie verlangte (`z._imBlick`, `_foundryBuildImpostorFlat` —
        // vor und nach dem Bild dieselbe Frage, `_rangImBlick`); ein Schlüssel ohne Zelle zählt immer
        const zellen = this._impostorAtlas().zellen;
        const imBild = (k) => {
            const z = zellen.get(k);
            return !z || !!rundum || z._imBlick === true;
        };
        let karten = 0;
        for (const k of this._impostorBakeQueue || []) if (imBild(k)) karten++;
        if (karten) luecke("karten", ["ankunft.karten", { n: karten }], false, karten, undefined, `Karten ${karten} im Blick (stoff-karte _impostorBakeQueue: Schlange ${this._impostorBakeQueue.length})`); // prettier-ignore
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
    // Ladeschirm läge es unsichtbar).
    _ladeschirmWeg() {
        if (typeof document === "undefined") return;
        const el = document.getElementById("ladeschirm");
        if (!el || el.hidden) return;
        el.classList.add("weg");
        setTimeout(() => {
            el.hidden = true;
        }, 750);
    }

    // Steht der Ladeschirm (die DOM-Wahrheit: da, nicht versteckt, nicht im Weichen)? Solange gehört keine Taste der Welt.
    _ladeschirmSteht() {
        if (typeof document === "undefined") return false;
        const el = document.getElementById("ladeschirm");
        return !!el && !el.hidden && !el.classList.contains("weg");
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

    // DIE HORIZONT-KARTE (ferne.K4, `HORIZONT_KARTE` — Horizon Mapping nach Max 1988, die Gelände-Selbstbeschattung von Far Cry 5
    // und Ghost of Tsushima): der Schatten, den das Gelände-Gesetz selbst wirft, für jeden Empfänger nah und fern. Die Kaskaden
    // tragen bis zu ihrer Reichweite (an der Mess-Wiese 270 m) und sehen keinen Grat dahinter. Zwei Teile, EINE Größe:
    //   DAS GITTER — die Höhe des Gesetzes (`gelaende-core` `hoehe`, ohne Detail: dieselbe Funktion wie `_terrainMacroSurfaceY`
    //     (x, z, false)) auf `gitter`² Punkten im Abstand `zelleM` um den Anker des Rings, gerechnet im Feld-Faden
    //     (`_fernAuftrag("gitter")`, `_horizontGitterTakt`), über dem Bezug (Meeresspiegel) als r16f;
    //   DIE KARTE — je Texel die SCHATTEN-HÖHE zur Sonne: H = max_s (h(x + â·s) − s · tan h☉) über den Marsch s = 60 … 3 000 m
    //     (`schrittM` × `schritte`, dieselbe Bahn wie die Station), dazu der Weg s* des Grats, der Boden des Gitters und der Grat
    //     des Bodens (tan des höchsten Horizonts zur Sonne über ihm, `_horizontHimmel`) (rgba16f,
    //     `karte`² Texel über dem Quadrat des Gitters) — ein Schirm-Pass über das Gitter (`pass`), neu gemalt, wenn das Licht sich
    //     um `lichtRad` dreht oder ein Gitter kommt (`_horizontKarteTakt`).
    // Ein Empfänger in der Höhe y liegt im Licht, wenn y über H steht — der Halbschatten so breit, wie die Sonne (`sonneTan`) ihn
    // über s* zieht (`_horizontSicht`). Die Höhe des Empfängers ist seine eigene (Boden, Dach, Krone), nie die des Gitters.
    // Bis ferne.K4 sah das Licht die drei Schalen des Rings orthografisch (Licht-Tiefe, Max-Blende, Bias 105–210 m am Abend):
    // der Grat der Ferne war die Masche des Rings (164 m quer bei 5 km), der Schatten hinter ihm Zufall der Masche (Radeon
    // 5fba36ea: Schatten-/Lichthang 0,4766).
    _horizontKarte() {
        const st = this.state;
        if (st.horizontKarte) return st.horizontKarte;
        const T = typeof THREE !== "undefined" ? THREE.TSL : null;
        if (!T || !THREE.RenderTarget || !THREE.DataTexture || !THREE.DataUtils)
            throw new Error("Die Horizont-Karte: THREE trägt TSL/RenderTarget/DataTexture/DataUtils nicht (Vendor)");
        const H = AnazhRealm.HORIZONT_KARTE;
        const n = H.gitter;
        const hoehen = new THREE.DataTexture(
            new Uint16Array(n * n).fill(THREE.DataUtils.toHalfFloat(-H.leerM)),
            n,
            n,
            THREE.RedFormat,
            THREE.HalfFloatType
        );
        hoehen.name = "horizont-karte";
        hoehen.minFilter = THREE.LinearFilter;
        hoehen.magFilter = THREE.LinearFilter;
        hoehen.generateMipmaps = false;
        hoehen.needsUpdate = true;
        // die Karte in ihrer eigenen Auflösung (`karte`² Texel über demselben Quadrat wie das Gitter: `zuUv` ist normiert)
        const rt = new THREE.RenderTarget(H.karte, H.karte, {
            type: THREE.HalfFloatType,
            format: THREE.RGBAFormat,
            depthBuffer: false,
            generateMipmaps: false,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
        });
        rt.name = "horizont-karte";
        rt.texture.name = "horizont-karte";
        const U = this._uniformHeimatTeilen({
            ursprung: T.uniform(new THREE.Vector2()),
            bezug: T.uniform(0),
            licht: T.uniform(new THREE.Vector3(0, 1, 0)),
            aktiv: T.uniform(0),
        });
        const zuUv = (xz) => xz.sub(U.ursprung).div(H.zelleM).add(0.5).div(n);
        const pass = AnazhRealm._schirmDreieck(
            () =>
                T.Fn(() => {
                    const xz = U.ursprung.add(T.uv().mul(n).sub(0.5).mul(H.zelleM));
                    const flach = T.max(T.length(U.licht.xz), 1e-4);
                    const a = U.licht.xz.div(flach);
                    const tanH = U.licht.y.div(flach);
                    const best = T.float(-H.leerM).toVar();
                    const weg = T.float(0).toVar();
                    // der Boden des Gitters am Texel (`_horizontBoden`: der Empfänger, der das Gesetz nur nähert, liest ihn
                    // aus DERSELBEN Abtastung wie die Schatten-Höhe — ein eigener Sampler sprengte den Ring-Stoff, 17 > 16)
                    const boden = T.texture(hoehen, zuUv(xz)).level(0).r.toVar();
                    // DER GRAT DES BODENS (w25-ferne-licht-2): tan des höchsten Horizonts zur Sonne über dem Boden des Texels,
                    // max (h − h₀)/s über denselben Marsch — der Grat-Himmel (`_horizontHimmel`) liest ihn im Alpha
                    const steil = T.float(-1).toVar();
                    for (let k = 1; k <= H.schritte; k++) {
                        const s = k * H.schrittM;
                        const q = zuUv(xz.add(a.mul(s)));
                        const drin = AnazhRealm._imEinheitsQuadrat(q);
                        const h = T.texture(hoehen, q).level(0).r;
                        const z = T.mix(T.float(-H.leerM), h.sub(tanH.mul(s)), drin);
                        weg.assign(T.select(z.greaterThan(best), T.float(s), weg));
                        best.assign(T.max(best, z));
                        steil.assign(T.max(steil, T.mix(T.float(-1), h.sub(boden).div(s), drin)));
                    }
                    return T.vec4(best, weg, boden, steil);
                })(),
            "horizont-karte"
        );
        st.horizontKarte = {
            rt,
            hoehen,
            U,
            pass,
            zuUv,
            licht: new THREE.Vector3(),
            mitte: null,
            stand: 0,
            gemalt: -1,
            bereit: false,
            flug: false,
            gen: 0,
            gebrochen: false,
            malZahl: 0,
        };
        return st.horizontKarte;
    }

    // DIE SICHT DES GELÄNDES zum Licht am Welt-Punkt `p` (0 Schatten … 1 Licht): die Schatten-Höhe der Karte über ihm gegen seine
    // eigene Höhe, weich über den halben Halbschatten der Sonnen-Scheibe am Weg des Grats (mindestens `bandM`); außerhalb der Karte
    // und vor dem ersten Gitter 1. Ohne Zweig (eine Abtastung je Fragment, `level(0)`): kein Knoten entsteht in einem `If`
    // (Lehre 26, B7 in gate:wasser-leben:bild).
    _horizontSicht(p) {
        const T = THREE.TSL;
        const K = this._horizontKarte();
        const H = AnazhRealm.HORIZONT_KARTE;
        const q = K.zuUv(p.xz);
        const t = T.texture(K.rt.texture, q).level(0);
        const band = T.max(T.float(H.bandM), t.g.mul(AnazhRealm.SCHATTEN_KASKADE.sonneTan * 0.5));
        const licht = T.smoothstep(t.r.sub(band), t.r.add(band), p.y.sub(K.U.bezug));
        return T.mix(T.float(1), licht, AnazhRealm._imEinheitsQuadrat(q).mul(K.U.aktiv));
    }

    // DER BODEN DES GESETZES für einen Empfänger, der das Gesetz nur NÄHERT (der Fern-Ring): der Punkt, an dem der Blick des
    // Auges durch `p` das Gesetz TRIFFT (der Boden des Gitters, Kanal b der Karte, bilinear wie die Schatten-Höhe daneben), wo
    // die Masche des Empfängers (`masche`, m) gröber steht als das Gitter —
    // über eine Gitter-Zelle weich (`zelleM` … 2 · `zelleM`, am Ring 0,23 … 0,54 km vom Anker); näher und
    // ohne Karte (`aktiv` 0) seine eigene Lage. Der Leser setzt ihn als `receivedShadowPositionNode` und als Ort der Normale
    // (`_fernNeigungNormale`): die Kaskaden, die Sonnen-Sicht (`_sonnenSicht`, `shadowPositionWorld`), der Grat-Himmel und die
    // Licht-Normale lesen DIESELBE Position. Bis ferne.K4 prüfte der Ring die Schatten-Höhe des Gesetzes gegen seine Masche,
    // die zwischen den Ecken bei 4–7 km ±50 m neben dem Gesetz steht: von 42 Hängen der Station (Sonne 5°, Dorf, swiftshader)
    // lagen 11 im Schatten hell und 5 im Licht dunkel.
    // DER TREFFER (w25-ferne-licht-4): bis hier las der Ring das Gesetz lotrecht unter seiner Sehne — der Blick aber trifft die
    // Sehne, wo das Gesetz nicht ist: an den 21 Schattenorten der Station (Dorf, aus 1 500 m) stand die Masche −34 … +44 m neben
    // dem Gesetz, das Pixel des Orts zeigte das Licht des Gesetzes bis 365 m daneben, an drei Orten einen Hang, der von der Sonne
    // weg zeigt. Der Strahl vom Auge durch `p` sucht den Schnitt mit dem Boden des Gitters über eine Masche — vor der Sehne,
    // wo sie unter dem Gesetz steht, sonst hinter ihr — in `treffer.schritte` gleichen Schritten, dann `treffer.halbieren` Mal
    // halbiert (Relief Mapping, Policarpo & Oliveira 2005); findet er keinen, bleibt der Ort lotrecht unter der Sehne. Gemessen
    // (swiftshader voll, Dorf, Sonne 5°, ohne Luft, 21/64 Orte, 640×360): am Pixel des Orts 0,4539 → 0,3537, der Schattenhang trägt
    // kein Sonnenlicht mehr aus dem Nachbarn der Sehne.
    // DIE HIMMELS-SICHT DES GRATS (ferne.K4; Horizon-Based Ambient Occlusion aus der EINEN Karte): der Grat, der dem Empfänger in `p`
    // die Sonne nimmt, verdeckt ihm auch den Himmel unter seinem Horizontwinkel α zur Sonne — dort steht die Aureole, der hellste
    // Himmel des Abends. α aus der Karte: die größere Untergrenze aus dem Punkt, der den Schatten wirft — tan α ≥ (H − y) / s* + tan h☉
    // (die Schatten-Höhe H über dem Weg s* des Grats, y die Höhe des Empfängers) — und dem Grat des Bodens (Alpha: max (h − h₀)/s
    // über dem Boden h₀ des Texels) abzüglich (y − h₀) je kürzestem Schritt; ohne Grat 0. Der Punkt des Schattens allein ist nicht
    // der Grat: ein Berg 3 km fern wirft ihn, der Kamm 200 m vor dem Hang steht höher (Dorf, Sonne 5°: die Karte las 8,1° im
    // Median, das Gesetz 10,3°, nahe Grate bis 10° zu flach). Das verdeckte Band 0 … α über `gratRad` beidseits des Azimuts der Sonne (die Karte kennt den
    // Horizont nur zur Sonne: der Grat gilt dort als Wand) trägt je Abtastung die Strahlung des Himmels in Richtung ω (die
    // Himmels-Sicht der Atmosphäre, `himmelFarbe`) × max(n·ω, 0) × Δω/π — der Abzug von der mittleren Strahlung der
    // Bestrahlung (`_spiegelUmgebung`). Außerhalb der Karte und wo sie ruht 0. Bis ferne.K4 sah der Hang hinter dem Grat den
    // ganzen Himmel; die freie 18-%-Karte 45 m über dem Dorf verliert nichts (Himmel 0,662 ↔ 0,684). Bis w25-ferne-licht las die
    // Strahlung die Umgebung der Stoffe in der Rauheit 0,5: ihre Keule mittelte am Horizont den Boden darunter, der Grat nahm dem
    // Schattenhang bei Sonne 5° 3,6 % seines Himmels (Dorf, swiftshader voll) — die Himmels-Sicht im Band (±30°, bis zum Grat
    // 11,6°) trägt 18,8 % (CPU-Nachbau der Tafeln, exakt integriert), die drei Abtastungen der Tafel schätzen es auf +18 %.
    // Mit dem Grat des Bodens nimmt der Term an den Schatten-Hängen der Station 10–25 % (Median 14 %, ein Schirm-Pass am Punkt
    // des Gesetzes mit seiner Normale; die PMREM-Stufe 1 trifft die Kosinus-Bestrahlung der Tafel auf 7 %).
    // Die drei Abtastungen (−⅔, 0, +⅔ · `gratRad` um das Azimut der Sonne) laufen in EINER Schleife (wie `falte`, K17-3): die
    // Strahlung steht einmal im Programm — ausgeschrieben stand sie dreimal in jedem Stoff (Boden der Bühne S0: +9 580 Zeichen).
    // Sie teilen die Höhe el: die Breite der Tafel (`himmelBreite`) und das Azimut der Sonne stehen einmal vor der Schleife, je
    // Abtastung nur die Lage um ±⅔ · `gratRad` versetzt (bis hier je Abtastung asin, acos und atan der vollen Richtung).
    _horizontHimmel(p, n) {
        const T = THREE.TSL;
        const K = this._horizontKarte();
        const H = AnazhRealm.HORIZONT_KARTE;
        const A = this._atmoLutBau();
        return T.Fn(() => {
            const q = K.zuUv(p.xz).toVar();
            const t = T.texture(K.rt.texture, q).level(0).toVar();
            const L = K.U.licht;
            const flach = T.max(T.length(L.xz), 1e-4).toVar();
            // tan α: das Größere zweier Untergrenzen des Horizonts über dem Empfänger in der Höhe y — der Punkt, der den Schatten
            // wirft ((H − y)/s* + tan h☉), und der Grat des Bodens (Alpha) abzüglich der Höhe über dem Boden je kürzestem Schritt
            const y = p.y.sub(K.U.bezug).toVar();
            const tanA = T.max(
                T.max(
                    t.r.sub(y).div(T.max(t.g, H.schrittM)).add(L.y.div(flach)),
                    t.a.sub(T.max(y.sub(t.b), 0).div(H.schrittM))
                ),
                0
            ).toVar();
            // DAS GEWICHT DES BANDS (sin α × Δω/π, 0 außerhalb der Karte, wo sie ruht und ohne Grat) VOR der Schleife: die drei
            // Abtastungen laufen nur, wo es trägt (w20-fern-hang: sie liefen auf jedem Pixel jedes Stoffs und wurden erst am Ende
            // genullt — gpu-bank GTX wiese-ego 22,8 → 29,9 ms). Wo es 0 ist, war das Produkt 0; wo nicht, rechnet derselbe Term.
            // Was die Schleife liest, steht vor dem Zweig (Lehre 26): `n` baut der Stoff, die Karte und das Licht dieser Rumpf.
            // Gemessen (Radeon 890M, gpu-bank in EINER Welt, der Term je Runde getauscht, Median aus 4): wiese-ego 27,7 → 26,6 ms
            // (ohne Term 26,2), genesis-ego 17,3 → 16,7 ms (15,9). Mittags trägt das Band an der Wiese auf 96 % des Bodens (1 km).
            const w = tanA
                .div(T.sqrt(tanA.mul(tanA).add(1)))
                .mul((2 * H.gratRad) / (3 * Math.PI))
                .mul(AnazhRealm._imEinheitsQuadrat(q))
                .mul(K.U.aktiv)
                .toVar();
            const summe = T.vec3(0).toVar();
            T.If(w.greaterThan(0), () => {
                const el = T.atan(tanA).mul(0.5).toVar();
                const [ce, se] = [T.cos(el).toVar(), T.sin(el).toVar()];
                const a = L.xz.div(flach).toVar();
                const v = A.himmelBreite(el).toVar();
                const u = T.atan(a.y, a.x)
                    .div(2 * Math.PI)
                    .add(1)
                    .toVar();
                T.Loop(3, ({ i }) => {
                    const d = T.float(i)
                        .sub(1)
                        .mul((2 / 3) * H.gratRad)
                        .toVar();
                    const [c, s] = [T.cos(d), T.sin(d)];
                    const dir = T.vec3(
                        a.x.mul(c).sub(a.y.mul(s)).mul(ce),
                        se,
                        a.x.mul(s).add(a.y.mul(c)).mul(ce)
                    ).toVar();
                    // die Strahlung des Himmels in Richtung dir: die Himmels-Sicht der Atmosphäre (`himmelFarbe`) an ihrer Lage
                    const tx = A.himmelTexelUv(T.vec2(u.add(d.div(2 * Math.PI)).fract(), v));
                    summe.addAssign(A.himmelFarbe(null, tx).mul(T.max(n.dot(dir), 0)));
                });
            });
            return summe.mul(w);
        })();
    }

    _horizontBoden(p, masche) {
        const T = THREE.TSL;
        const K = this._horizontKarte();
        const H = AnazhRealm.HORIZONT_KARTE;
        const [n, m] = [H.treffer.schritte, H.treffer.halbieren];
        return T.Fn(() => {
            const boden = (xz) => T.texture(K.rt.texture, K.zuUv(xz)).level(0).b.add(K.U.bezug);
            const w = T.smoothstep(H.zelleM, 2 * H.zelleM, masche)
                .mul(AnazhRealm._imEinheitsQuadrat(K.zuUv(p.xz)))
                .mul(K.U.aktiv)
                .toVar();
            const d = T.normalize(p.sub(T.cameraPosition)).toVar();
            // die Höhe des Strahls über dem Gesetz im Abstand t (m längs des Blicks) von der Sehne
            const ueber = (t) => p.y.add(d.y.mul(t)).sub(boden(p.xz.add(d.xz.mul(t))));
            const L = T.float(masche).toVar();
            const a = T.select(ueber(T.float(0)).lessThan(0), L.negate(), T.float(0)).toVar();
            const [lo, hi, fund] = [a.toVar(), a.add(L).toVar(), T.float(0).toVar()];
            T.Loop(n, ({ i }) => {
                const t = a.add(L.mul(T.float(i).add(1).div(n))).toVar();
                const unter = ueber(t).lessThanEqual(0).toVar();
                const offen = fund.equal(0);
                hi.assign(T.select(offen.and(unter), t, hi));
                lo.assign(T.select(offen.and(unter.not()), t, lo));
                fund.assign(T.select(unter, T.float(1), fund));
            });
            T.Loop(m, () => {
                const mitte = lo.add(hi).mul(0.5).toVar();
                const oben = ueber(mitte).greaterThan(0).toVar();
                lo.assign(T.select(oben, mitte, lo));
                hi.assign(T.select(oben, hi, mitte));
            });
            const t = T.select(fund.greaterThan(0), lo.add(hi).mul(0.5), T.float(0)).mul(w);
            const xz = p.xz.add(d.xz.mul(t)).toVar();
            return T.vec3(xz.x, T.mix(p.y, boden(xz), w), xz.y);
        })();
    }

    // DIE SONNEN-SICHT am Welt-Punkt `p` (Vorgabe: die Schatten-Position des Empfängers, `shadowPositionWorld` — dieselbe, die
    // die Kaskaden lesen: `receivedShadowPositionNode` des Stoffs, sonst `positionWorld`): was das direkte Licht von Sonne oder
    // Mond jenseits der Kaskaden trifft — der Horizont des Gelände-Gesetzes (`_horizontSicht`, ferne.K4) × der Wurf der Wolke
    // (`_wolkenSchatten`, licht.K4). Leser: der EINE Knoten der Kaskaden (jeder Empfänger der Welt; er stellt die Schatten-
    // Position, bevor er sie liest), der Licht-Baustein von Feld und Panorama (`_weltLicht`) und der Lichtmesser der Kamera am
    // Welt-Punkt jeder Probe seines Passes (`_rueckstrahlPass`, die Sicht des Bildes). Bis ferne.K4 las die Sonnen-Sicht
    // `positionWorld`, die Kaskade die Position des Stoffs: die Karte des Baums (ihre Tiefe) und der Ring (sein Boden) sahen zwei.
    _sonnenSicht(p) {
        const w = p || THREE.TSL.shadowPositionWorld;
        return this._horizontSicht(w).mul(this._wolkenSchatten(w));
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
AnazhRealm.ERSTER_BLICK = Object.freeze({ randGrad: 15, nahM: 6, dingM: 12, ausserD2: 1e12 });
AnazhRealm.RUNDBLICK_BILDER = 120;
// Der Takt der Stufen-Wahl in der Ankunft (`_tickArchitectureLOD`, `_tickScatterLod`, vor dem Weltbild): Wechsel der Bauten,
// Wechsel und Scan der Streu je Bild — die Wahl hält mit der Maske Schritt (sonst 5 · 4 · 160).
AnazhRealm.ANKUNFT_TAKT = Object.freeze({ bau: 32, streu: 16, streuScan: 640 });
// DIE HORIZONT-KARTE (ferne.K4, `_horizontKarte`): das Gitter des Gesetzes und die Schatten-Höhe zur Sonne, je `gitter`² Texel
// im Abstand `zelleM` — ±12,3 km um die Mitte: der Ring (8 km), sein Anker-Weg (`nachM`) und der Marsch (3 km) liegen darin.
// Der Marsch zur Sonne geht `schritte` × `schrittM` (60 … 3 000 m, die Bahn der Station). Das Gitter kommt aus dem Feld-Faden
// in Aufträgen à `zeilenJeAuftrag` Zeilen (12 288 Rufe des Gesetzes: das Feld drängt dazwischen), erst nach dem ersten
// Weltbild (die Ankunft trägt es nie) und neu, wenn der Anker `nachM` gewandert ist. Neu gemalt wird die Karte, wenn das Licht
// sich um `lichtRad` dreht (0,05°: am Grat in 3 km 2,6 m Schatten-Höhe) oder ein Gitter kommt — nie je Frame. `bandM` ist der
// halbe Halbschatten mindestens (Gitter und r16f), `leerM` die Höhe, die kein Gelände trägt (außerhalb, vor der ersten Antwort).
// `luftProben` die Punkte, an denen der Luftschatten (`_luftEnsure`) die Karte längs des Blicks liest; `gratRad` die halbe Breite
// des Grats um das Azimut der Sonne, dessen Himmel er dem Empfänger nimmt (`_horizontHimmel`). Die Leser der Karte: jeder
// Empfänger der Sonne (`_sonnenSicht`) und des Himmels (`_horizontHimmel`), der Fern-Ring an ihrem Boden (`_horizontBoden`), die
// Luft (`luftSicht`) und der Lichtmesser der Kamera (im Pass der Sicht des Bildes: `_sonnenSicht` an jeder Probe,
// `_rueckstrahlPass`); gate:schatten-terminator (H) malt einen bekannten Grat und liest Karte, Ring und Luft.
// DAS GITTER IN DER AUFLÖSUNG DES GRATS (w25-ferne-licht-3): ein Kamm zwischen zwei Gitter-Punkten steht bilinear zu tief, ein
// Tal zu hoch — der Grat zur Sonne trägt beides. An den 21 Schatten-Hängen der Station (Dorf, Sonne 5°) las die Karte auf 96 m
// den Grat im Mittel 3,05° zu flach (Median 9,2° gegen 11,6° des Gesetzes), auf 48 m 1,34°, auf 32 m 0,77° (CPU-Nachbau des
// Passes, je Gitter und Karte); die Physik der Orte (Hillaire, Band ±30°) trägt mit dem Grat des Gesetzes Ls/Ll 0,33, mit dem der
// 96-m-Karte 0,41. Das Bild (swiftshader voll, Dorf, Sonne 5°, ohne Luft): am Ort des Gesetzes auf dem gezeichneten Ring
// 0,487 → 0,419 (der Grat nimmt dem Schattenhang median 13 → 16 % seines Himmels), die Station ferne.K4 (das Pixel des
// projizierten Orts, 640×360) 0,4458 → 0,4385. Speicher: Gitter r16f 768² 1 152 KB + Karte rgba16f `karte`² 800 KB (H, s*, Boden, Grat), zusammen 1,91 MB in
// der Ratsche der Klasse (spec/profiband/ratsche-*-gtx-*.json: 0,5 MB + 2 MB Toleranz; bis hier 256² à 96 m + 220², 0,494 MB).
// Die Karte in der Auflösung des Gitters (256², 0,625 MB) trug am Dorf (swiftshader, Sonne 5°, 65 Orte) das Urteil des
// Gesetzes an 55 Orten, 220² an 54, 192² an 52, 128² an 51 — der Ring-Stoff trägt 16 von 16 Texturen, den Boden liest er
// darum aus der Karte, nie aus dem Gitter. Der Lichtmesser der Kamera führt hier keine eigene Messung mehr (laub-messer: bis
// dahin 4 × 8 Strahlen der unteren Bildhälfte auf die Ebene unter dem Auge, der Grat auf der CPU nachgerechnet, die Höhen des
// Gitters dazu als Float32 im Main, 2,25 MB) — er liest die Sicht des Bildes (`_bildSonnenSicht`).
AnazhRealm.HORIZONT_KARTE = Object.freeze({
    gitter: 768,
    karte: 320,
    zelleM: 32,
    schrittM: 60,
    schritte: 50,
    nachM: 1000,
    zeilenJeAuftrag: 16,
    lichtRad: (0.05 * Math.PI) / 180,
    bandM: 1.5,
    leerM: 10000,
    luftProben: 8,
    gratRad: (30 * Math.PI) / 180,
    treffer: Object.freeze({ schritte: 8, halbieren: 4 }),
});

// 1 im Einheits-Quadrat [0, 1]², sonst 0 (ein TSL-vec2): die Karte gilt nur über ihrem Gitter.
AnazhRealm._imEinheitsQuadrat = function (q) {
    const T = THREE.TSL;
    return T.step(0, q.x).mul(T.step(q.x, 1)).mul(T.step(0, q.y)).mul(T.step(q.y, 1));
};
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
