/**AnazhRealm V7.82 – Das Ultiversum Vollendet.
 * Hüpfen: Robust, präzise (Y ~1.5), Coyote-Time 0.3s, Gravitation 1.5G, Reibung 0.5.
 * Kollisionen: Kein Tunneling, steepnessThreshold 3.0, wallThickness 2.0, CCD optimiert.
 * Terrain: Flacher (Höhenunterschiede ±5), KI-gesteuerte Steilheitsanpassung, Chat-Steuerung.
 * Kreaturen: Springen (Y ~1.0-1.2 basierend auf Emotionen), intelligente Bewegung (Gruppenbildung, Flucht).
 * KI: Vollständige Kontrolle, optimiert Kollisionen, Physik, Terrain, Selbstheilung.
 * Persistenz: Chat-Befehl „Speichere Zustand“, Download-Option als JSON.
 * Harmonie: Emotionen beeinflussen Physik, Wetter beeinflusst Emotionen, Selbstheilung (FPS, Tunneling).
 * Performance: FPS ~90-120, Frustum Culling optimiert, SimplexNoise gecacht.
 * Chaos und Ordnung, 1 und 0, Liebe und Stabilität – alles in Harmonie.
 */
// ===== DER STAMM — EINE Klasse, EIN Prototyp, je Modul eine Datei (Zerlegung 13.10., Domäne D2) =====
// `AnazhRealm` ist EINE Klasse: dieser Kern (Konstruktor) und die Zonen-Klassen `AnazhRealm_<modul>[_<teil>]` in
// stamm/<modul>[-<teil>].js, je Datei ein Modul der Karte spec/stamm/modul-karte.json. Der Naht-Ruf jeder Datei
// (`_stammZonen`, am Ende dieses Kerns) trägt ihre Glieder beim Laden auf den EINEN Prototyp — ein Zwilling bricht laut
// („Stamm-Zwilling"), eine fehlende Zone ist ein ReferenceError. Die Liste ist die der Stamm-Tags in index.html (jeder
// mit ?v=); Werkzeug liest den Stamm NUR über scripts/lib/stamm.cjs (`text()` ist der virtuelle Stamm). Die Karte druckt
// `npm run atlas` live; die Ratsche (`node scripts/diag-atlas.cjs --check`): jedes Glied in der Datei seines Moduls, kein
// Glied und keine Außen-Konstante doppelt (keine Zeilen-Decke: sie fiel am 01.12.); der Umzug: `node scripts/stamm-umzug.cjs --nach-karte`.
// F1 (gigant-plan §5 — G2 REKURSION, Schnitt 3): der localStorage-SCHATTEN.
// Im sandboxed null-origin-iframe (AnazhRealm IN AnazhRealm) wirft schon der
// GETTER `window.localStorage` SecurityError — 102 Zugriffe im Stamm würden
// reißen. EIN Boot-Guard statt 102 Edits: wirft die Probe, SHADOWT ein
// In-Memory-Shim die Property (die innere Welt lebt ephemer im Speicher —
// die ehrliche Tiefe der Rekursion; die äußere Welt ist nie betroffen).
(function () {
    try {
        void window.localStorage.length;
    } catch (_e) {
        const mem = new Map();
        const shim = {
            get length() {
                return mem.size;
            },
            key: (i) => [...mem.keys()][i] ?? null,
            getItem: (k) => (mem.has(String(k)) ? mem.get(String(k)) : null),
            setItem: (k, v) => void mem.set(String(k), String(v)),
            removeItem: (k) => void mem.delete(String(k)),
            clear: () => void mem.clear(),
        };
        try {
            Object.defineProperty(window, "localStorage", { value: shim, configurable: true });
        } catch (_e2) {
            /* defineProperty verweigert → die Welt bootet ohne Persistenz-Schicht */
        }
    }
})();
class AnazhRealm {
    // ===== ATLAS · Dirigent/kern — Konstruktor · state-Baum · Spiel-Modi · Kamera-Modus · Leucht-Takt =====
    constructor() {
        // ### Learnings ### [Stichwortartig optimieren, korrigieren, ergänzen – nie Wissen löschen!]
        // - Basis aus V7.57 bewahrt, erweitert für Unendlichkeit, Chat als Herz des Nexus in V7.66, Hylomorphismus-Crafting (Materialien × Form × Werkzeug × räumliche Emergenz × Maschinen-Rekursivität) in V7.66, Welten-Ultiversum-Bogen (Multi-Welt + Per-Welt-Seed + Position-Restore + Welt-Tor + Welt-Fusion + Rezepte-Import) in V7.67, Welt-Modifizierbarkeit (Ring 10.5 pro-Chunk-Delta) + Multi-User Position-Sync V1 (Ring 11 V1, WebSocket-Broker) in V7.68, DSL-AST-Broadcast für echtes Welt-Sync (Ring 11 V2) in V7.69, LAN-Fähigkeit + Sync-Korrektheit (Ring 11 V2.1: 0.0.0.0-bind, ws:/wss:-CSP, roomOverride, spawn_*-Embedding, NON_BROADCASTABLE_OPS) in V7.70, Intuitiver Multi-User-Setup (Ring 11.5: Modus-Wahl, Host-Banner mit Einladungs-Code, Auto-Welt-Snapshot beim Join) in V7.71, Welle 6.A — Interaktion-Polish (Wall-Sliding via Player-Friction-0, Erdung-Raycast-Robustheit für Bauwerke) in V7.72, Welle 6.G Phase 1 — Welt-Sinne (fliegende Inseln + Bäume kollidierbar via btBvhTriangleMeshShape/btCylinderShape, drei Dead-Code-DSL-Ops spawn_tree/island/ufo aktiviert, toter needsPhysics-Lazy-Pfad gelöscht) in V7.73, Welle 6.G Phase 1.5 — Hylomorphismus-Unification (Bäume sind jetzt Compound-Architekturen über baum_eiche/baum_kiefer-Baupläne mit Stamm:holz + Krone:laub, eigene spawnTreeAt + _buildTreeCollision gelöscht, Parallelcode → eine Sprache, plus Insel-Visual-Fix mit Underside + Lambert) in V7.74, Welle 6.G Phase 2 — Welt-Affinitäts-Feld (vier SimplexNoise-Schichten lebendig/dichte/glut/magieleitung, Baupläne spawnen wo ihre Compound-Tags resonieren — Wälder/Felsen/Magie-Zonen/Vulkan-Anker emergieren ohne Biome-Tabelle, populateChunkVegetation als Hook in ensureChunkAt + Initial-Worldgen, drei neue Built-in-Baupläne stein_block/kristall_geode/glutbrunnen, Stämme dicker für Spieler-Spürbarkeit, Culling-Tick 1Hz→2Hz, spawn-silent-Opt damit Worldgen die Welt-Effekt-Kaskade nicht überflutet) in V7.75, Welle 6.C2 — Spielmodi (frieden/pfad/schöpfer als Welt-Beziehungs-Schalter, frieden umarmt + pfad verhandelt + schöpfer gehorcht, damagePlayer + applyOpToPart-Stamina modus-gated, set_mode DSL-Op in NON_BROADCASTABLE_OPS, UI-Radio in Einstellungen + Status-Bar #status-mode, worldMeta.gameMode persistiert pro-Welt) in V7.76, Welle 6.C1 — Hylomorphismus-Inventar (27-Slot-Overlay mit Tab-Toggle, Tag-Resonanz emergiert aus Compound-Tags — resoniert summt + brennend glüht + magieleitung schimmert + lebendig sprießt, Audio-Hover-Ping via state.symphony, addToInventory stackt bei gleichem Bauplan-Namen, Inventar-Slot wählen → Hotbar-Slot Klick weist zu, add_to_inventory DSL-Op in NON_BROADCASTABLE_OPS, state.player.inventory[27] persistiert in buildStateSnapshot) in V7.77, Welle 6.A6 + 6.C3 — Maus-Aktionen + Keybindings (LMB abbauen Architektur am Raycast / kein Treffer → modify_terrain-Loch, RMB platzieren = confirmBuild im aktiven Bau-Modus, beide modus-gated mit MOUSE_ACTION_STAMINA_COST=5 in pfad / kostenlos in frieden+schöpfer, DEFAULT_KEYBINDINGS frozen mit 6 Aktionen break/place/confirmBuild/inventory/cancelBuild/jump, Konflikt-Auflösung als Swap statt Leerung, _eventToBindingCode unterstützt KeyboardEvent.code + Mouse0/1/2, Rebind-Capture-Workflow mit Escape-Abbruch, UI-Sektion in Einstellungen-Drawer mit „Ändern"-Button + Standard-Reset, alle 6 Listener konsultieren state.keybindings über _actionForBindingCode, Tab-Listener gated auf !keybindRebind damit Rebind nicht versehentlich Inventar toggelt, plus Vision-§1.2-Schließung _playArchitectureFarewellPing: abklingender Sinus-Ping beim Abbauen einer resoniert≥resonance_mild-Architektur — selber Audio-Graph wie Spawn-Singing, zeitlich gespiegelt; Stein-Block stumm als Vision-Disziplin, plus HUD dynamisch aus _formatBindingCode statt hartkodierte F/RMB/LMB-Strings, setKeybinding + resetKeybindings triggern automatisch HUD-Refresh) in V7.78, Welle 6.H Phase 1 — Kreaturen-Aufträge (drei Tasks wander/follow_player/wait als Beziehungs-Gesten zwischen Spieler und Kreatur, creature.userData.task-Datenmodell, assignCreatureTask als einziger Mutations-Pfad mit Aura-Trigger, _tickCreatureTaskDirection-Schicht in updateCreatures-Loop mit null-Fallback auf heutige Emotion-Logik bei wander, additives CanvasTexture-Aura-Sprite über der Kreatur in HSL-Hue je Task — grünlich für follow / bernstein für wait, drei DSL-Ops creature_task/creature_task_nearest/creature_task_all in NON_BROADCASTABLE_OPS, sechs Chat-Patterns folge mir/komm her/warte/erkunde/alle folgt mir/alle warten, Aura-Lifecycle via _refreshCreatureTaskAura mit Disposal in removeCreature, bewusst KEINE Save-Persistenz — Vision §1.1 Co-Schöpfer-Beziehung wird gesprochen nicht gespeichert, plus V2-Schließungen nach Schöpfer-Selbstaudit: _playCreatureTaskPing mit CREATURE_TASK_PING_FREQ je Task — follow_player=494Hz hell, wait=294Hz ruhig, wander=null stumm (Lösen der Bindung darf still sein), _journalCreatureTask schreibt relationship-Eintrag bei echtem Wechsel mit silent-Option für Spawn-Defaults, assignTaskToNearestCreature bei Leerschlag schreibt Chat-Output 'Keine Kreatur in der Nähe' + reach-Journal-Eintrag, _getCreatureTaskAuraTexture cached geteilte CanvasTexture analog 6.D Player-Aura statt pro Wechsel neu zu erzeugen, _renderTaskStatusUI füllt #status-tasks mit 'N folgen · M warten' bzw '—', describeProgram zeigt distance-Arg wenn gesetzt) in V7.79, Welle 6.H Phase 2A — Kreaturen-Hylomorphismus + Tab-UX (Kreaturen sind jetzt Multi-Mesh-Compounds aus bodyParts × Material — selbe Sprache wie Spieler-Seele 6.D und Architekturen 6.G P1.5; CREATURE_SOULS frozen mit drei Built-in-Identitäten sprite/wesen/geist; applyCreatureSoul-Mutations-Pfad baut Group + tauscht in state.creatures + state.rigidBodies, computeCreatureCompoundTags emergent aus parts via existing computeCompoundTags-Pipeline, Random-Name aus Pool als Identity-Anker, Kreaturen-Drawer UI komplett überarbeitet — Befehl-Buttons folge/komm her/warte/erkunde/alle folgt+warten als data-cmd plus Form-Dropdown vor Spawn-Buttons plus Kreatur-Liste mit Name+Form+Task+Aura-Hint, removeCreature dispoSed nun ganze Group sauber, color-lerp-Pfad in updateCreatures defensive für Groups) in V7.80, Welle 6.H Phase 2B.1 — Kreaturen sammeln + erinnern (Task `gather` mit args.material findet die nächste Architektur mit material in ihren Parts via _findNearestArchitectureWithMaterial, bewegt sich hin, entfernt sie bei haltDist=1.5m und legt sie ins Spieler-Inventar via existing addToInventory — eine Sprache; pro-Kreatur memory[]-Array mit Cap 30 + _creatureRemember-Helper trägt 'gathered'-Einträge mit material+blueprintName+timestamp; CREATURE_TASKS um 'gather' erweitert plus Aura-Hue cyan/200 + Ping-Freq G4/392Hz + describeProgram zeigt material; Chat-Pattern 'sammle <material>' für die 12 Built-in-Materialien plus generic-Pattern; creature_task-DSL-Op akzeptiert string-3rd-arg als material wenn taskName='gather'; gather-Task auto-zu-wander nach material erschöpft mit '_no_material'-memory-Eintrag; Kreatur-Liste zeigt 'sammelt <material>' als Task) in V7.82
        // - Nexus als Herz der Selbstentwicklung, steuert nun alles über Chat, unzerstörbar und unendlich
        // DIE WURF-EBENE (K72): `castShadow` ist ein Bit der Ebenen, bevor der erste Knoten der Welt entsteht
        AnazhRealm._wurfEbene();
        // DIE BILD-UHR (A9): die EINE Shader-Zeit der Welt in Sekunden — die Spiel-Zeit des Takts, der Loop schreibt sie, jedes Bild liest sie
        this._bildZeit = 0;
        this._taktZeit = 0; // DER STEMPEL DES TAKTS an der Wanduhr (Messung) — Regel und Nexus altern auf der Spiel-Zeit (w28-welt-uhr)
        this.state = {
            // ### Kern ###
            renderer: null,
            // Post-Processing-Pipeline (TSL: Bloom + Color-Grading), lazy nach rendererReady gebaut
            // (_ensurePostProcessing). Der Loop ruft postProcessing.renderAsync(), sonst renderer.render().
            postProcessing: null,
            postProcessingFailed: false,
            // Die zeitliche Auflösung der Post-Kette (TRAANode, _ensurePostProcessing): der Knoten, an dem die
            // Dither-Rotation und die Reprojektion hängen, und ihre Reprojektions-Matrix (_traaKameraBewegung).
            traaNode: null,
            _traaR: null,
            // DIE LAUFZEIT-FELDER, die erst ihr Leser anlegt (lazy) — hier mit ihrem Leer-Wert benannt, damit die
            // State-Linse (audit:strict) jeden Lese-Pfad gegen eine Init-Wahrheit prüft und Tippfehler beim Namen nennt.
            scenePass: null, // der Szene-Pass der Post-Kette (_ensurePostProcessing)
            weltMarch: null, // der EINE Welt-March (_weltMarchEnsure)
            // DIE WELT-UHR (s, feld.K2#2): die Summe der Spiel-Takte (`delta`, K21) — der Loop schreibt sie, der Stand und der
            // Mitspieler reichen sie weiter (`_weltUhrNimm`: das Spätere gilt); die Uhr jeder Teil-Simulation (Leben und Gefühl,
            // Brand, Nässe, Wetter-Zug und Front); Schreiben und Lesen in einem Takt sehen denselben Moment, eine Pause ist eine Pause.
            spielZeit: 0,
            // DIE WELT-UHR IN TAKTEN: die Zahl der Spiel-Takte der Heimat-Welt (der Loop zählt sie neben `spielZeit`) — der Eintritt
            // einer Karte blendet an ihr ein (`aEin`, `uLodTakt`), in Takten, nie an Wanduhr oder Auge.
            weltTakt: 0,
            feldPass: null, // der Feld-Pass des Fern-Rings
            deckStreu: null, // die Deck-Streu des Fernfelds
            chunkSaetze: null, // Map Art → Boden-/Wasser-/Bau-Satz (_chunkSatzEin)
            satzStoffe: null, // Map Bau-Satz-Art → { name, mat, wurf } (_bauSatzArt)
            bauSatzSchmutzig: null, // Map Gruppen-Schlüssel → Bau-Satz-Art, deren Bereich sich neu legt (_tickBauSatz)
            bauSatzRaten: null, // Map Gruppen-Schlüssel → der Bereich, der in Raten eintritt (_bauSatzRate)
            dorfRauchSatz: null, // die Rauch-InstancedMesh der Kamine (_rauchZeichnen)
            brandRauchSatz: null, // die Rauch-InstancedMesh der Fahne des Brands (_brandRauch → _rauchZeichnen)
            druckStaubSatz: null, // die Rauch-InstancedMesh des Staubs der Druckwelle (_druckBild → _rauchZeichnen)
            brandFlammenSatz: null, // die Flammen der Front (_brandFlammenZeichnen)
            _regionBundles: null, // Map Region → BundleGroup (_archRegionBundleFor)
            stlWege: null, // der Wege-Pool der Siedlungen
            _chunkIdbHits: 0,
            _chunkIdbHitByKey: null,
            _pfeile: null,
            pfeileStecken: null, // die steckenden Pfeile in Gelände und Bau (_pfeilStecken, im Speicher)
            _deviceLost: null, // der Grund eines verlorenen GPU-Geräts
            _schrittKlang: null,
            _holzExplizit: false,
            creaturesHidden: false,
            _mountVorKamera: null,
            _parkourSlide: null,
            _parkourKletter: 0,
            leibVerb: null, // das Verb an einem Gerät (koerper-core leibVerbTakt, w4-koerper-park)
            _verbLage: null,
            _wandKontaktNx: 0,
            _wandKontaktNz: 0,
            _wandKontaktAt: null,
            _cWasDown: false,
            // WebGPU-Pflicht: false bis renderer.init() async durch ist — der Loop rendert bis dahin nicht.
            // Fehlt navigator.gpu, wirft der Bootstrap mit User-Meldung; kein WebGL-Pfad (NodeMaterials
            // rendern nicht auf WebGLRenderer).
            rendererReady: false,
            // Aktives Canvas-DOM-Element. Initialisiert in createScene.
            scene: null,
            camera: null,
            playerMesh: null,
            groundMesh: null,
            groundHeightField: null,
            // Voxel-Terrain-Bogen Phase 2b — der Voxel-Chunk-Ring. V9.35
            // Phase 5c.2.c.2: der `voxel terrain on/off`-Toggle ist tot,
            // Voxel ist permanent + irreversibel. Default an.
            voxelTerrainActive: true,
            voxelChunks: null,
            voxelChunkGrass: null,
            // DIE NAH-STREU (Waldboden 04.10.): der Kachel-Ring der Studio-Bodenarten um die Kamera —
            // { kacheln: Map<"tx,tz", {items, chunks, senken, zustand}>, senken: Map<"art:v:L:teil", {mesh, bloecke…}> }.
            nahStreu: null,
            // Wasser-Mesh je Voxel-Chunk (Map<key, Mesh|null>) — der EINZIGE Wasser-Render-Pfad (das Zell-Oberkanten-
            // Sheet), gebaut aus entry.waterCells.
            voxelChunkWaterIso: null,
            // V18.381 — das FERN-WASSER-Sheet (Atlas-Kulisse jenseits des Chunk-Rings):
            // { mesh, anchorX/Z, builtRing, builtOutR, quads, builtMs } | null.
            farWater: null,
            // FERN-RING: 3 Schalen-Meshes jenseits des Voxel-Rings, Höhen aus dem EINEN Makro-Gesetz
            // (includeDetail=false). { meshes[3], material, schalen, anchorX/Z, builtRing, cursor, totalVerts,
            //   refreshed, ready } | null. Headless-default AUS (Hook __anazhFernRing).
            fernRing: null,
            voxelPopulatedChunks: null,
            // V9.40-c — Dirty-Queue für Async-Voxel-Rebuild nach Edit.
            dirtyVoxelChunks: null,
            // V9.40-d — Retry-Counter für Rebuild-Versuche pro Chunk (max 3).
            voxelRebuildAttempts: null,
            skybox: null,
            // Live-Uniforms der TSL-Skybox (time, himmelTint, cloudCover), init in createGalaxySkybox();
            // geschrieben von DSL skybox_color, _dayNightApplySkybox und _loopRender (time aus _bildZeit).
            skyboxUniforms: null,
            // V10.0-f-2 — Live-Uniforms des TSL-Stern-Felds (uniform-Knoten):
            // opacity (Tag/Nacht-Fade), pixelRatio (DPR-Konstante). Init in
            // _buildStarField(); mutiert von _dayNightApplyStarField.
            starFieldUniforms: null,
            // Live-Uniforms des TSL-Hydrosphären-Materials (time, flowSpeed, deep/shallow/foam, sunDir, light);
            // init in _ensureHydroSurfaceMaterial(), geschrieben von _loopRender (time aus _bildZeit) +
            // _dayNightApplyWaterMaterials (sunDir, light).
            hydroSurfaceUniforms: null,
            // Defer-Queue für GPU-Disposals. Ein Set, damit geteilte Materials (z. B. ein Compound mit EINEM
            // Material-Singleton) genau EINMAL dispose() bekommen — doppeltes dispose crasht WebGPU
            // ("Buffer used in submit while destroyed"). Drain am _loopRender-Ende via
            // device.queue.onSubmittedWorkDone() — resolved genau, wenn die GPU alle Submits durch hat.
            pendingDisposals: new Set(),
            // Wind-Uniforms (uWindTime/uWindStrength): EIN geteilter Slot für den TSL-positionNode-Wind
            // (Gras, Streu, Baum: `_windUniformsEnsure`); _loopRender schreibt sie pro Frame (Stärke aus dem Wetter).
            windUniforms: null,
            minHeight: 0,
            maxHeight: 0,
            // Kein aktiver Schreiber (Heightfield-Chunks fort; PBR ist die EINE Material-Wahrheit); nur
            // Source-Tests lesen das Feld (defensiv gegen null). null hält audit-strict-STATE konsistent.
            terrainMaterial: null,
            creatures: [],
            creatureEmotions: [],
            // DIE GEFALLENEN (Welle LF kampf): ein Leib, der stirbt, verlässt `creatures` (die Wesen) und liegt hier, bis er
            // versunken ist — der Kreatur-Takt treibt seinen Fall (_tickLeichname), die Sicht liest ihn, kein Wesen-Leser
            leichname: [],
            creatureAnimationTime: 0,
            // Geteiltes horizontales Wasser-Material für Fluss-Ribbons + See-Planes (lazy,
            // _ensureHydroSurfaceMaterial); teilt Farbe/Sonne/Fog mit Meer + Wasserfall.
            hydroSurfaceMaterial: null,
            // V9.43-c — die gerenderten Hydrosphären-Meshes (Fluss-Ribbons,
            // See-Planes, Wasserfall-Planes). Lazy beim Worldgen gebaut, beim
            // Welt-Regen über `_disposeHydrosphereMeshes` abgeräumt.
            hydrosphereMeshes: null,
            // Hydrosphären-Atlas (Flüsse/Seen/Wasserfälle als deterministisches Drainage-Netz), lazy beim
            // Worldgen gebaut; NICHT im Save (aus dem Seed neu berechenbar). Explizit deklariert (State-Audit).
            hydrosphere: null,
            // Globales Wasser-Y-Band { top, bottom } (Welt-Y) aus state.waterLevel + allen See-Spiegeln, nach
            // _computeHydrosphere. ALLE Voxel-Chunks teilen es → Cells außerhalb sind deterministisch
            // (above=AIR, below=WATER) ohne Naht-Drift; spart ~60 % Density-Samples auf Wasser-Chunks.
            hydroBand: null,
            // DIE VERB-TAFEL (leib.K5): Tastatur, Maus und Gamepad schreiben hinein, jedes Verb liest NUR sie (`_verbTafelSammeln`).
            // Analog: vor/quer (−1..1, quer + = links), gas/bremse (0..1), lenken (−1..1, + = links), der Blick seit dem letzten
            // Bild (rad), steigen (−1..1: das gehobene Auge, `_augeHeben`). Digital: sprint · sprung · rutsch · handbremse und
            // `gehalten` (Aktion → gedrückt, der EINE Auslöser).
            verbTafel: {
                vor: 0,
                quer: 0,
                sprint: false,
                sprung: false,
                rutsch: false,
                gas: 0,
                bremse: 0,
                lenken: 0,
                handbremse: false,
                steigen: 0,
                blickGier: 0,
                blickNeig: 0,
                gehalten: {},
            },
            padBelegung: null, // Aktion → "Pad<n>" (die freie Belegung des Gamepads, `_loadKeybindings`)
            _pad: null, // das Gamepad dieses Bilds (Achsen hinter der Totzone, Abzüge, Knöpfe), `_eingabeTakt`
            // 0 ist NULL-SENTINEL, kein spielbarer Zwilling: bei kaltem Kern steht der Spieler sichtbar
            // (_kernPflichtWand nennt den Täter), bei warmem Kern setzt die Boot-Gesetz-Eichung (init) die
            // Kern-Werte VOR dem ersten Loop-Frame.
            speed: 0,
            sprintSpeed: 0,
            jumpPower: 0,
            yaw: 0,
            pitch: 0,
            mouseSensitivity: 0.002,
            isPointerLocked: false,
            // Kamera-Modus: "first" = Egoperspektive (Kamera am Kopf), "third" = Orbit hinter dem Spieler
            // (~6 Einheiten Abstand).
            cameraMode: "first",
            cameraThirdDistance: 6,
            cameraThirdHeight: 2.0,
            // Kein Ammo: physicsWorld bleibt null, rigidBodies leer, die Kollision ist feld-nativ. playerVel
            // (in initPhysics angelegt) ist der EINE Velocity-Speicher: _loopPlayerMovement schreibt,
            // _stepCharacter liest.
            physicsWorld: null,
            rigidBodies: [],
            playerVel: null,
            tmpTransform: null,
            scaleFactor: 1,
            // Der feld-native Kapsel-Controller (_stepCharacter) treibt den Spieler aus dem Dichtefeld: kein
            // per-Chunk-BVH-Build, deterministisch, ein gecarvter Tunnel ist SOFORT begehbar. Die EINZIGE Physik.
            fieldPhysics: true,
            _fieldVy: 0, // die feld-eigene vertikale Geschwindigkeit (world m/s)
            _fieldWasGrounded: false, // war der Spieler im Vorframe geerdet (Boden-Haftung nur dann)
            _replayRec: null, // P4 (Stufe 1) — die laufende Input-Aufnahme (deterministischer Replay)
            _smoothBodyY: null, // geschwindigkeits-begrenzt nachgezogene Körper-Y des Auges (View-Smoothing)
            _camSmoothT: 0, // Zeitstempel des letzten Kamera-Glättungs-Schritts
            _landDip: 0, // aktueller Landungs-Absorption-Versatz des Auges (m, ≤ 0)
            _landImpactPending: 0, // beim Landen erfasstes Aufprall-Tempo (m/s), von der Kamera konsumiert
            _sturzTempo: 0, // das Aufprall-Tempo des letzten Sim-Schritts (m/s), der Sturz liest es (_loopPhysicsSync)
            abilities: {},
            selfAwareness: { components: [], weaknesses: [] },
            logBuffer: [],
            maxLogEntries: 50,
            errorLog: [],
            debugLogging: false,
            lastCameraLog: 0,
            cameraLogInterval: 2.0,
            lastGroundedLog: 0,
            groundedLogInterval: 2.0,
            isJumping: false,
            lastGroundedTime: 0,
            // ZENSUS 17.07. — coyoteTime fiel als State-Zwilling: das Fenster
            // wohnt im koerperstudio-Gesetzbuch (fx.bewegung.sprung.coyoteSec),
            // handleJump liest es via _bewegungsBlock (fail-soft byte-gleich).
            isInAir: false,
            // Das Steilhang-Gesetz wohnt NUR im koerperstudio-Gesetzbuch (fx.bewegung.hang.maxSlopeY); die
            // Leser lesen es direkt via _bewegungsBlock (fail-closed, memoisiert) — kein State-Zwilling.
            // groundNormalY ist 1.0 wenn nicht geerdet (sentinel-flat).
            groundNormalY: 1.0,
            onSteepSlope: false,
            _fpsFrames: 0,
            _fpsElapsed: 0,
            fps: 0,
            forward: new THREE.Vector3(),
            right: new THREE.Vector3(),
            moveDirection: new THREE.Vector3(),
            lastSaveUpdate: 0,
            // der Takt des Speichers (speicher.K1): ein Tod mitten im Schreiben liefert den Stand davor — ≤ 10 s verlangt < 10
            saveInterval: 5.0,
            lastServerSaveUpdate: 0,
            serverSaveInterval: 30.0,
            isServerSaveInFlight: false,
            lastGroundCheck: 0,
            groundCheckInterval: 2.0,
            knowledgeBase: [],
            versionHistory: [],
            maxVersionHistoryEntries: 50,
            maxCreatures: 20,
            currentVersion: "7.71",
            terrainSteepness: 1.0,
            terrainBaseHeight: 0.0,
            weather: "sunny",
            weatherEffectTime: 0, // der Halt einer Messung, wenn < 0 (`_messHalt`); der Zug liest die Welt-Uhr
            // DAS WORT DES SPIELERS über das Wetter (`_setWeather`, Leben-Schau 2): steht es, hält der Wetter-Zug und
            // keine Stimme der Welt dreht das Wetter, bis der Spieler es freigibt („setze wetter frei"); persistiert.
            // Die WÜNSCHE der Welt (Nexus, seine Gesetze, die Emotion, die Wesen — jeder Seite, feld.K2#2): je Wunsch Wort, Quelle
            // und Stempel der Welt-Uhr `w`, die Akte der Fenster, die ein Zug noch zieht (`_wunschNimm`); persistiert.
            wetterWort: null,
            wetterWuensche: [],
            // DER SCHREIBER DES WETTERS (affekt.K4#2): wer das Wetter, das gerade gilt, schrieb — die Quelle am EINEN Schreiber
            // `_setWeather` (der Spieler, sein Gesetz, das Laden), beim Zug der Wunsch, den er zog (Nexus, seine Gesetze, die
            // Emotion, die Wesen), ohne Wunsch die Front („front"); persistiert. Leser: der Kontext der KI (`llmBuildContext`),
            // die Antwort auf „warum regnet es?" (`_wetterWarum`).
            wetterSchreiber: null,
            // Tag-Nacht: timeOfDay 0..1 (0=Mitternacht, 0.25=Aufgang, 0.5=Mittag, 0.75=Untergang), persistiert; ihn
            // schreibt nur der EINE Uhr-Schreiber `_uhrSetzen`. dayLengthMinutes = Echtzeit je Zyklus (Slider 1–60), die
            // Wahl des Spielers (localStorage, nie im Spielstand). Lichter + Skybox leiten sich pro Frame aus timeOfDay ab.
            timeOfDay: 0.5,
            // JAHRESZEIT (Vorlagen-Phaenologie): eine langsame Uhr treibt die Saison; die Foundry
            // backt die Assets in dieser Jahreszeit (Herbst golden, Winter kahl). Auto-Zyklus an,
            // per Chat/DSL setzbar. seasonPhase 0=Fruehling .25=Sommer .5=Herbst .75=Winter. Die Länge des Jahrs ist die des
            // Kalenders (`_kalender().jahrK` Kalender-Zeit: am Standard-Tag 40 min, sie folgt dem Tag).
            season: "summer",
            seasonPhase: 0.375,
            autoSeason: true,
            // ERFINDER-WELLE — DER WELT-KLANG ALS WAHL: welches klang-Rezept (Genesis-Genre)
            // der EINE Lofi-Konsument liest (null = das Host-Rezept KLANG_HOST_RECIPE,
            // byte-alt). Gesetzt aus der Werkstatt („Als Welt-Klang setzen"), persistiert.
            klangPreset: null,
            dayLengthMinutes: AnazhRealm.DAY_LENGTH_DEFAULT_MINUTES,
            _uhrSpielZeit: -Infinity, // der Anker des Gangs der Uhr (`tickDayNight`): der erste Takt setzt ihn
            directionalLight: null, // Reference, in initThreeJS gesetzt
            // Welle 6.G3 V2 (V8.25) — Himmelskörper als sichtbare Meshes.
            // Position folgt _applyDayNightToScene/_updateCelestialBodies.
            sunMesh: null,
            moonMesh: null,
            // DIE LUFT (V18.530): {U, faktor, farbe} — die EINE Luftperspektive (`_luftEnsure`, `scene.fogNode`),
            // gespeist von _dayNightApplyLuft (Tag-Nacht × Wetter × Sonne).
            luft: null,
            // Substanz-Uniforms (TSL: Mikro-Tiefe, Kavitäts-AO, Geologie, Licht-Pool …). Lazy beim ersten
            // Terrain-Material-Build (_ensureAtmoUniforms).
            atmoUniforms: null,
            // V8.28 6.G4.b — Stern-Feld (THREE.Points) + Welt-Wasser-Plane.
            // starField folgt der Kamera + dreht sidereal mit timeOfDay.
            starField: null,
            // true, solange der Spieler SCHWIMMT (die Säule über dem Grund übersteigt seine Brustkorb-Linie,
            // `_stepCharacter`): Auftrieb, Kraul-Tempo, Schwimm-Pose; wer flacher watet, geht.
            playerUnderwater: false,
            // true, wenn die AUGEN des Körpers unter Wasser sind (getaucht).
            playerEyesUnderwater: false,
            // true, wenn die KAMERA unter dem Spiegel liegt — das Medium der Luft (Unterwasser-Trübung, Wasser-Decke
            // von unten); geschrieben von `_applyDayNightToScene`.
            kameraUnterWasser: false,
            // V8.28 6.G4.b — Atmosphäre-Slider (Spieler-Präferenz, persistiert). Der Fog-Distanz-Regler fiel mit dem
            // Nebel (V18.530 — die Luft ist Physik, `LUFT`). (Cel-Stufen sind seit V18.236 gestrichen — PBR ist die EINE Wahrheit.)
            atmosphere: {
                // V17.109 — Schöpfer-getunte Basis-Werte (Browser-Sign-off 04.06.):
                // (die 2.5D-Lichtung fiel mit ferne.K4: der Boden lichtet nach seiner wahren Normale)
                cavityAO: 0.35,
                kantenSchaerfe: 0, // der lokale Kontrast der Post-Kette (F1: aus; der Spieler-Regler bleibt)
                triplanar: 2.0,
                colorVar: 1.5,
                waterCull: 0.0,
                // V18.25 — Schöpfer-getunte Wasser-Werte als Default übernommen (Browser-Sign-off 06.06.). Ufer-Saum
                // und Tiefen-Farbe sind seit dem Durchlass-Gesetz keine Regler mehr (Beer-Lambert über den
                // optischen Weg in Metern, `_ensureHydroSurfaceMaterial`).
                waterDepthFoam: 5.0, // V18.14 M1 — Schaum nur bis dieser ECHTEN Tiefe (m); kleiner = weniger Fluss-Schaum
                waterLakeRipple: 0.65, // V18.17 Phase 3 — See-Wellen-Floor SICHTBAR (0 = flach, 1 = wie Ozean)
                // (waterfallSteep V18.111 gefallen — die A4-Plane ist geschnitten)
                // V17.111 R1 — Schatten-Hebel (= bisherige Licht-Werte, kein
                // Look-Sprung; der Light-Space-Snap ist die eigentliche Heilung).
                shadowRange: 170, // V18.352 — User-CEILING (Frustum-Halbbreite m); 300→170, der Nebel deckte damals >~150 m (bis V18.530) → fern-Schatten waren unsichtbar; tighter = billiger UND schärfer. Ein Rand, kein Stellglied des Reglers (w14-lod-uebergang).
                shadowBias: 1.0, // der Hebel auf das Bias-Gesetz der Kaskaden (_schattenBias: 1 = 0,5 / 0,75 Texel; Akne ↔ Peter-Panning)
                // LOD-Schalter der Bäume (Browser-Toggle); false → _tickArchitectureLOD läuft im No-Op-Pfad,
                // alle Bäume bleiben LOD0.
                treeLOD: true,
                // Canopy-Streaming-Schalter (Default false); true → _tickCanopyStreaming baut 3×3-Region-Chunks
                // um den Spieler.
                canopyStreaming: false,
                // Material-Modus — ohne Leser: _buildToonNodeMaterial baut IMMER PBR (roughness/metalness aus den
                // Material-Tags); der Toon-Pfad ist gestrichen, "toon" wirkt nicht mehr.
                materialMode: "pbr",
                // Stärke des Feld/Emotion-Welt-Tints (Schicht 2+3 in _dayNightComputeTint: glut→warm, awe→kühl,
                // joy→gold). Default 0 = realistischer Himmel (Tag-Nacht + Wetter färben ihn; die Emotion lebt als
                // Wort in #status-emotion). auraK gated alle emotion→sky/light-Terme + den DSL-skyTint-Blend.
                // Vorsicht: der Mittags-Himmel hat kaum Rot (~0.07) — schon kleine Werte kippen ihn nach purpur.
                auraTintStrength: 0,
            },
            // Welle 6.G3 (V8.24) — sanfter Wetter-Übergang. null heißt: kein
            // aktiver Übergang. Ein Wechsel zwischen sunny/rainy interpoliert
            // Skybox-Tint + Symphonie-Filter über WETTER_UEBERGANG_S.
            weatherTransition: null,
            // Sky-Harmonie: die DSL/Mood-Himmelsfarbe BLENDET als Tönung zur Tag-Nacht-Farbe (überschreibt nie)
            // und fadet in beiden Achsen: skyTint lerpt Richtung skyTintTo (Farbe, von skybox_color gesetzt),
            // skyTintStrength rampt Richtung skyTintTarget (skybox_color hebt, decayt langsam).
            skyTint: null,
            skyTintTo: null,
            skyTintStrength: 0,
            skyTintTarget: 0,
            // Der Fauna-Lebenszyklus (Ökologie K2): der Takt der Bestands-Bilanz in der Spiel-Zeit (tickFaunaLifecycle).
            faunaLifecycle: { lastTick: 0 },
            nexusEvolutionQueue: [],
            nexusLastEvolution: 0,
            nexusEvolutionInterval: 24.0, // V18.302 — ruhiger (war 10 s = die „endlose Churn"); perf-gestreckt unter Last
            lastSelfAnalysis: 0,
            // voxel-worker.js baut Density-Grids parallel zum Main-Thread (bit-identischer Spiegel).
            voxelWorker: null,
            voxelWorkerReady: false,
            voxelWorkerNextRequestId: 1,
            voxelWorkerPending: null, // Map<requestId, {resolve, reject}>
            voxelWorkerStateGen: 0, // bump bei jedem state-update, für Test-Sync
            // Async Density-Pfad: fertige Worker-Grids, one-shot (der Build konsumiert + löscht);
            // voxelDensityPending verhindert Doppel-Anfragen; voxelEdit leert den Cache.
            voxelDensityCache: null, // Map<"cx,cz,lod", Float32Array>
            voxelDensityPending: null, // Set<"cx,cz,lod">
            // Basis-Density-Grid je Chunk+LOD OHNE voxelEdits (worldgen-frozen): ein Edit-Rebuild legt nur
            // den billigen Kugel-Delta drauf statt ~126 ms neu zu samplen. Geleert bei Worldgen, distanzbasiert
            // geprunt (Speicher begrenzt).
            voxelBaseDensityCache: null, // Map<"cx,cz,lod", Float32Array>
            voxelWorkerWorldgenSynced: false, // turns true nach erstem Worldgen-State-Sync
            // Voller Chunk-Mesh-Cache vom Worker (positions/normals/indices/colors/waterCells) — der Pfad des
            // Streaming-Pumps; der Density-Cache darüber bleibt nur für den Determinismus-Test.
            voxelMeshCache: null, // Map<"cx,cz,lod", {empty, positions, normals, indices, colors, waterCells, lod}>
            voxelMeshPending: null, // Set<"cx,cz,lod">
            // die vorläufigen Säulen (`_saeuleVorlaeufig`): Map<"saeule:<n>", { x, z, rr, krone, offen, geom }>, n zählt
            saeulenVorlaeufig: null,
            voxelMeshGenAtRequest: null, // Map<"cx,cz,lod", Stand (`_voxelStand`)> für Stale-Filter
            tmpVec1: null,
            tmpVec2: null,
            // Sentinel: -Infinity heißt "noch nie generiert". Mit 0 würde der
            // Cooldown-Check ((performance.now()/1000) - 0 < 30) den allerersten
            // Worldgen blockieren, sodass das Spiel mit leerer Welt startete.
            lastWorldgen: -Infinity,
            worldgenCooldown: 30.0,
            terrainEverGenerated: false,
            lastJumpLog: 0,
            jumpLogInterval: 1.0,
            // Grok-Stimme: narrative Reflexionen, selten (≥ minGapSeconds zwischen Äußerungen). Persistiert
            // nur seenFirstSpawn (eigener localStorage-Key) — sonst wiederholt jeder Reload den Erst-Spawn-Satz.
            grok: {
                // Begleiter-Name (Default "Grok"), editierbar in den Einstellungen, persistiert in localStorage;
                // fließt in den LLM-System-Prompt + das Chat-Label.
                companionName: "Grok",
                // SpeechSynthesis-Stimme des Begleiters (leer = Browser-Default), persistiert in localStorage;
                // reist im companion-say-Broadcast mit, damit Mitspieler den Begleiter an der Stimme erkennen.
                companionVoice: "",
                // Sentinel -Infinity wie bei lastWorldgen: 0 würde den ersten
                // Aufruf vom 30 s-Throttle blocken (3 - 0 < 30). Selbe Logik
                // für jeden Trigger-Cooldown.
                lastSpoke: -Infinity,
                minGapSeconds: 30,
                speechEnabled: false,
                seenFirstSpawn: false,
                idleSince: null,
                rainStartedAt: null,
                recentJumps: [],
                prevIsJumping: false,
                prevWeather: "sunny",
                dialogueBox: null,
                fadeTimeout: null,
                triggers: {
                    idle: { lastFired: -Infinity, cooldown: 180 },
                    jumpBurst: { lastFired: -Infinity, cooldown: 120 },
                    rainLong: { lastFired: -Infinity, cooldown: 240 },
                    // Welle 3 E — Welt-Initiative. journalEvent feuert kurz
                    // nach einem neuen Journal-Eintrag (Erinnerung wird
                    // erzählt), emotionShift bei abrupten Achsen-Sprüngen.
                    journalEvent: { lastFired: -Infinity, cooldown: 90 },
                    emotionShift: { lastFired: -Infinity, cooldown: 60 },
                    // W4 (V17.48) — die KI als Ko-Regulator: tröstet bei anhaltend trüber Stimmung.
                    comfort: { lastFired: -Infinity, cooldown: 45 },
                },
                pool: {
                    firstSpawn: [["begleiter.erstes"]],
                    idle: [["begleiter.still-1"], ["begleiter.still-2"], ["begleiter.still-3"]],
                    jumpBurst: [["begleiter.sprung-1"], ["begleiter.sprung-2"]],
                    rainLong: [["begleiter.regen-1"], ["begleiter.regen-2"]],
                    journalEvent: [["begleiter.erinnerung-1"], ["begleiter.erinnerung-2"], ["begleiter.erinnerung-3"]],
                    emotionShift: [["begleiter.wandel-1"], ["begleiter.wandel-2"]],
                    comfort: [["begleiter.trost-1"], ["begleiter.trost-2"], ["begleiter.trost-3"]],
                },
                // Hilfsfelder für die V2-Trigger
                lastJournalSize: 0,
                emotionsSnapshot: null,
                poolIndex: { firstSpawn: 0, idle: 0, jumpBurst: 0, rainLong: 0, nexus: 0, comfort: 0 },
            },
            // Ring 2 – Nexus-DSL. Interpreter-State; Norm: docs/das-lebendige-feld.md.
            // Pending sind geplante (delay'd) Sub-Programme, die in dslTick()
            // gefeuert werden, sobald `runAt` (Spielzeit in Sekunden) erreicht ist.
            dsl: {
                pending: [],
                nextEntryId: 1,
                // V17.33 Phase A — eigener ID-Strom für stehende Welt-Regeln
                // (Geschwister zu nextEntryId; jede Regel braucht eine stabile
                // ID für die deterministische Regel-RNG, siehe _worldRuleSeed).
                nextRuleId: 1,
                abilities: [],
                history: [],
                historyCap: 500,
                maxConcurrent: 32,
                // Pending-Outcomes (Phase 2 der Multi-Dim-Fitness). Nach jedem
                // Programm-Run wartet der Loop ~5 s, dann liest er Emotion-
                // Delta + Player-Activity und finalisiert die Fitness.
                pendingOutcomes: [],
                outcomeFinalizationDelay: 5.0,
                // die Zahl der finalisierten Outcomes: der Finalizer schreibt Fitness in History und Fähigkeit an ihrem Platz —
                // die Marke des Stands (`_standZeilen` dslHistory · dslAbilities) liest sie
                finalisiert: 0,
            },
            // Stehendes Regel-Registry: je Regel eine nicht verfallende Bindung Bedingung → Effekt,
            // {id, cond, effect, everySec, lastFired, fires, source, ttlSec?, born} (cond/effect = DSL-AST).
            // _tickWorldRules prüft fortlaufend; reaktive Schicht, nicht im frozen Worldgen.
            worldRules: [],
            // Optionale LLM-Stimme, vier Provider: anthropic · google · openrouter · ollama (lokal, kein Key).
            // Je Provider eigener Key + Modell; nur der aktive feuert. Jede Antwort wird zur selben
            // {say, program}-Form geparst und läuft durch die DSL-Sandbox.
            llm: {
                enabled: false,
                provider: "anthropic",
                providerConfig: {
                    anthropic: { apiKey: "", model: "claude-haiku-4-5" },
                    google: { apiKey: "", model: "gemini-2.5-flash" },
                    openrouter: { apiKey: "", model: "meta-llama/llama-3.3-70b-instruct:free" },
                    ollama: {
                        apiKey: "",
                        model: "llama3.2",
                        endpoint: AnazhRealm.OLLAMA_DEFAULT_ENDPOINT,
                        useProxy: false,
                    },
                },
                inFlight: false,
                lastError: null,
                lastResponseAt: -Infinity,
                minGapSeconds: 3.0,
            },
            // Multi-User-Sync via WebSocket-Broker (signaling-server.js): enabled startet die Verbindung,
            // url + room steuern das Ziel; peers = Map<peerId, {pos, mesh}>. lastBroadcastAt
            // drosselt Position-Updates (broadcastIntervalMs), sonst ein Paket je Frame.
            p2p: {
                enabled: false,
                url: AnazhRealm.P2P_DEFAULT_WS_URL,
                peerId: null,
                room: null,
                roomOverride: "",
                ws: null,
                peers: new Map(),
                broadcastIntervalMs: 33,
                lastBroadcastAt: 0,
                lastError: null,
                connected: false,
                // WS-Rejoin: intentionalClose stempelt das BEWUSSTE Ende (shutdownP2PSync) — nur ungewollte Risse
                // planen den Rejoin (Backoff 1 s·2^n, Deckel 30 s, seeded Jitter; _p2pScheduleReconnect).
                // reconnectAttempt heilt erst im open-Handler, NIE im shutdown — der Retry-Loop re-initet über
                // shutdown und verlöre sonst sein Backoff-Gedächtnis.
                intentionalClose: false,
                reconnectAttempt: 0,
                reconnectTimer: null,
                // V18.382 — LOCKSTEP-MP Stufe 2 (nur Inputs übers Netz, default AN):
                // der Sender batcht pro Fixed-Step (seq · yaw · Tasten-Bitmask), der
                // Empfänger simuliert den Fremd-Charakter durch DENSELBEN Schritt-Pfad.
                lockstep: true,
                lockstepDebug: false, // der Haken von gate:mp-sync (e): zeichnet Sende- und Ghost-Spuren auf
                _lockstepSeq: -1,
                _lockstepOut: null,
                _lockstepLastFlush: 0,
                _lockstepTrace: null,
                // Rolle in dieser Welt: "solo" (lokal, p2p aus) | "host" (andere joinen zu mir) | "guest" (Welt
                // ist eine Kopie des Hosts). Runtime-Spiegel von state.worldMeta.role.
                role: "solo",
                pendingWorldSnapshot: false,
                // LAN-Adressen vom signaling-server (welcome-Message): der Host baut die Einladungs-URL mit der
                // LAN-IP statt ws://127.0.0.1, damit Mitspieler ihn erreichen.
                lanAddresses: [],
                // WebRTC-Mesh: rtcPeers hält je Mitspieler RTCPeerConnection + RTCDataChannel; sind ALLE Kanäle
                // offen (_p2pMeshReady), fließen Position/DSL/Soul peer-to-peer (der signaling-server bleibt
                // Rendezvous + Fallback-Relay). meshActive spiegelt das für die UI.
                rtcPeers: new Map(),
                // TURN konfigurierbar (ohne TURN scheitern ~30–40 % der NATs an P2P): localStorage anazhTurn
                // = JSON {urls, username, credential}; reist NIE im Welt-Snapshot (private Infrastruktur).
                // STUN bleibt Default.
                iceServers: (() => {
                    const servers = [{ urls: "stun:stun.l.google.com:19302" }];
                    try {
                        const turn = JSON.parse(localStorage.getItem("anazhTurn") || "null");
                        if (turn && typeof turn.urls === "string") servers.push(turn);
                    } catch (_e) {
                        /* fehlkonfiguriertes TURN-JSON → STUN-only */
                    }
                    return servers;
                })(),
                meshActive: false,
                // Welt-Snapshot über das Mesh: worldXfers puffert eingehende Stücke (xferId → {from, total, parts,
                // received}); nur Stücke vom pendingPullFrom-Peer werden angenommen. _testNoReload unterdrückt den
                // Welt-Wechsel nach dem Resync im Playtest.
                worldXfers: new Map(),
                pendingPullFrom: null,
                _lastXferProgress: null,
                _lastReceivedSnapshotLen: 0,
                // W7 Phase 2 — peerId → Zeitstempel der letzten world-pull-
                // Antwort (Rate-Limit gegen pull-Spam).
                _pullServedAt: new Map(),
                _testNoReload: false,
                // Welt-Bündel über das Mesh — eigener Puffer, kollidiert nie mit Snapshot-Transfers.
                // pendingBundlePull = {peerId, worldId}: nur DESSEN Stücke für DIESE Welt werden angenommen;
                // _bundleServedAt: peerId → letzter bedienter Pull (Rate-Limit gegen Spam).
                bundleXfers: new Map(),
                pendingBundlePull: null,
                _bundleServedAt: new Map(),
                // LLM-Pool: voiceShared = ich teile meine Stimme (opt-in); _voiceServedAt: peerId → letzte
                // bediente Anfrage (Rate-Limit); _voiceRequests: reqId → {cb, timeout} meiner Anfragen.
                voiceShared: false,
                _voiceServedAt: new Map(),
                _voiceRequests: new Map(),
                _voiceReqSeq: 0,
                // W7 Phase 4 — Public-Lobby. published: mein Raum ist
                // browsbar; rooms: die zuletzt geholte Lobby-Liste.
                lobby: { published: false, label: "", rooms: [] },
                // Anwesenheits-Cache: Map<worldId, {fetchedAt, regions: [{region, peers}]}>. Privat per Default —
                // nur ein explizites requestWorldPresence fragt an (opt-in je Welt-Besuch).
                presence: new Map(),
                // Mittragen: Map<worldId, {snapshot, hash, signedAt, pinnedAt, label, authorPubKey}> — eine
                // besuchte Welt opt-in tragen und bei host-abwesenden Joins servieren. Persistiert über
                // pinnedManifest in localStorage (global, nicht je Welt).
                pinnedWorlds: new Map(),
                // Kreatur-Sicht-Sync — remoteCreatures: <peerId>:<netId> →
                // {mesh, …}, die Kreaturen der Mitspieler als Sicht-Schicht.
                remoteCreatures: new Map(),
                _lastCreatureBroadcast: 0,
                // Gruppen-Portal-Einladung eines Mitspielers ({peerId, worldId, label, at}) oder null.
                // Laufzeit-State, nicht im Welt-Save.
                pendingInvite: null,
            },
            // Welt-Identität (Ring 8+): die EINE Vorlage (`_weltMetaVorlage`), die auch
            // jede geladene Welt unterlegt (`_weltMetaWechsel`).
            worldMeta: AnazhRealm._weltMetaVorlage(),
            // Welt-Journal: geordnete Erinnerungen (Genesis, erstes Wetter, erste Kreatur, starke Programme,
            // Emotions-Gipfel). Im Save persistiert; der LLM-System-Prompt blendet einen Auszug ein.
            worldJournal: {
                entries: [],
                entryCap: 200,
                seen: {},
            },
            // Vibe-Pass: souveräne Avatar-Identität (ed25519, lokal erzeugt, welt-unabhängig). Der private
            // Schlüssel lebt NUR im globalen localStorage "anazh.vibePass", NIE im Welt-Save (sonst leckt die
            // Identität in geteilte Welten). Laufzeit-Spiegel, gefüllt von _ensureVibePass().
            vibePass: {
                ready: false,
                createdAt: null,
                publicKeyHex: null,
                fingerprint: null,
                freshlyCreated: false,
                publicKey: null,
                privateKey: null,
                _privateKeyJwk: null,
            },
            // Signierte Welt-Manifeste: welcher WORLD_REGISTRY-Eintrag mit welchem Vibe-Pass versiegelt ist.
            // Spieler-global, NIE im Welt-Save; localStorage "anazh.signedWorlds", Init via _loadSignedWorlds().
            signedWorlds: {},
            // Empfangene Welt-Manifeste (id NICHT in WORLD_REGISTRY): {id, label, desc, world, dsl,
            // authorPubKey, signature, signedHash, reachable}. Spieler-global, localStorage "anazh.customWorlds".
            customWorlds: {},
            // Render-Distanz: Ziel-Ring-Radius in Chunks ((2r+1)² Chunks, Leser klemmen 1..12). Mehr = mehr
            // sichtbare Welt + mehr Generier-Last. Persistiert in localStorage.
            chunkRingRadius: 4,
            // Der AKTIVE Ring (≤ chunkRingRadius): startet klein und wächst Schale um Schale zum Ziel, nie an der
            // Bildrate (`_ringWaechst`, der Strom); headless sofort Ziel. null = lazy-init dort.
            _activeRingRadius: null,
            // Bühnen-Latch: einmal true, bleibt true (Session-Lebenszeit, NICHT persistiert — buildStateSnapshot
            // kopiert einen festen Feld-Satz). Gesetzt von _buehneSteht() (dem EINEN Prädikat), gelesen von allen
            // spielfremden Tick-Quellen (Nexus, Grok-Chatter, Wetter, Saison, Fern-Deko …); der Karten-Bäcker liest sie nie.
            _buehneStand: false,
            symphony: {
                ctx: null,
                enabled: false,
                // Audio-Lautstärken 0..1 als Multiplikatoren auf den GainNode: masterVolume für alle
                // Symphonie-Schichten, creaturePingVolume („Umgebungsgeräusche") für den Bus der Klang-Welt,
                // voiceVolume für die TTS-Stimme (SpeechSynthesisUtterance.volume).
                masterVolume: 1.0,
                creaturePingVolume: 1.0,
                voiceVolume: 1.0,
                masterGain: null,
                spitze: null, // die Spitzen-Wand hinter dem Master { eingang, ausgang } (klang:UMWELT.spitze)
                tierRufe: 0, // Ereignis-Zähler der Tier-Rufe (headless messbar)
                // W4 V2/V3 — die Lofi-Pad-Schicht: eine seed- + emotion-
                // getriebene Akkordfolge (~60 BPM), lazy in initSymphony.
                lofi: null, // { gain, filter, melodyGain, grooveGain, bassGain, noiseBuffer, degree, lastChordAt, rngState }
                // Welle 5 Klang — die Klang-Welt (klang:UMWELT), lazy in initSymphony. Runtime-only, NIE im Save.
                umwelt: null, // { kern, bus, graph, ring, glut, letzteMischung, rufSaat, lage, mix }
                // Leben-Schau 2 — die Stimme der Fahrt (klang:FAHRT), nur im Sattel (_fahrtKlangTick). Runtime-only.
                fahrt: null, // { entry, stimme }
            },
            player: {
                // Avatar-Name, editierbar, persistiert in localStorage; der LLM-System-Prompt nutzt ihn, damit Grok dich beim
                // Namen ansprechen kann. null = unbenannt: wer ihn zeigt, liest den Namen der Tafel (`ui.schoepfer-2`) in
                // der Sprache von jetzt — bis hier stand hier „Schöpfer", ein Wort des Spiels als Daten des Spielers.
                name: null,
                // Ring 5 V2 — Spieler-Seele. Der Mensch (human) + koerper_-Baupläne
                // mit Multi-Mesh-Group + sin/cos-Animation. Ammo-Body bleibt
                // identisch (rein visuell). Default "human".
                soul: "human",
                // Mount-State: null oder entry.id der befahrenen Architektur; der Tick zieht deren Position dem
                // Spieler nach.
                mountedArch: null,
                walkPhase: 0,
                animationLastTick: -Infinity,
                emotions: { joy: 0, awe: 0, sorrow: 0, hope: 0, peace: 0, chaos: 0 },
                mood: { joy: 0, awe: 0, sorrow: 0, hope: 0, peace: 0, chaos: 0 }, // W3 — die langsame Grundstimmung (EMA der Emotion, reaktiv)
                emotionDecayPerSec: 0.005,
                emotionLastTick: -Infinity,
                // der Takt und die Schwelle der Gesetze des Gemüts (`_gemuetGesetze`, je Achse ein Gesetz mit eigenem Takt)
                emotionApplyCooldown: 30,
                emotionThreshold: 0.7,
                // Boosts = temporäre Tag-Modifikationen {source, tagDelta, expiresAt, label}. Quellen: Emotion
                // (>0.7 auf einer Achse → Tag-Delta für 30 s), Welt-Resonanz (nahe Signature-Struktur), Konsum
                // (DSL consume/apply_boost). tickPlayerBoosts filtert + triggert 1×/s; computePlayerStats addiert.
                boosts: [],
                boostLastTriggered: {
                    "emotion:joy": -Infinity,
                    "emotion:awe": -Infinity,
                    "emotion:sorrow": -Infinity,
                    "emotion:hope": -Infinity,
                    "emotion:peace": -Infinity,
                    "emotion:chaos": -Infinity,
                },
                boostLastTick: -Infinity,
                // Der Tod ist feld-nativ: bei HP=0 kehrt DERSELBE Körper am Ursprungs-Anker zurück (kein
                // Gestalt-Tausch), die Welt merkt den Ort (_depositLife) und fühlt sorrow + awe.
                // respawnGraceUntil = kurze Gnade nach der Rückkehr (kein Ping-Pong-Tod).
                respawnGraceUntil: -Infinity,
                deathLastTick: -Infinity,
                // Tod-Wunde: gradueller Tag-Penalty nach der Rückkehr, linear über deathWoundRegenSeconds
                // regeneriert (frisch 1.0 → geheilt 0.0); WOUND_TAG_PENALTY × Intensität fließt in computePlayerStats.
                deathWoundIntensity: 0,
                deathWoundRegenSeconds: 600,
                deathWoundLastTickAt: -Infinity,
                // Equipped-Slots: held (Werkzeug/Waffe: sourceBlueprint.compoundTags × toolWeight) und armor
                // (blueprint.compoundTags × armorWeight) fließen vor den Boosts in computePlayerStats. offhand ist
                // ein Bereitschafts-Slot (Tausch-Key G, am linken Arm) und faltet NIE in die Stats (kein Doppel-Buff).
                equipped: { held: null, offhand: null, armor: null },
                // Inventar: 27 Slots (3 × 9), je {blueprintName, count} oder null. Slots tragen die TAG-PROFILE der
                // Baupläne (Hover: resoniert summt, brennend glüht orange, magieleitung violett). Gefüllt via
                // DSL add_to_inventory oder den Werkstatt-Editor; Drag auf einen Hotbar-Slot legt den Bauplan ab.
                inventory: new Array(27).fill(null),
                // Pfad-Buckets: Histogramm, wo der Spieler sich aufhält (Höhe, Distanz, Wetter, Aktivität), alle
                // pathSampleInterval s inkrementiert; alle Achsen decayen (0.99 je Sample), damit Vorlieben wandern.
                pathBuckets: {
                    height: { low: 0, mid: 0, high: 0 },
                    distance: { center: 0, mid: 0, edge: 0 },
                    weather: { sunny: 0, rainy: 0 },
                    activity: { still: 0, walking: 0, jumping: 0 },
                },
                pathLastSample: -Infinity,
                pathSampleInterval: 2.0,
                // Aktivitäts-Zähler — wird vom Game-Loop gefüllt (Bewegung,
                // Sprünge, Chat-Eingaben) und vom Outcome-Finalizer gelesen.
                recentActivity: { moves: 0, jumps: 0, chats: 0, since: 0 },
            },
            // Bauwerke als Daten (~50 Bytes/Eintrag); der Save hält {type, position, seed, scale}, das Mesh
            // wird aus dem Seed rekonstruiert. Kein Hard-Cap: tickArchitectureCulling baut 1×/s Meshes in
            // cullingRadius auf und disposed ferne — Daten sind die Wahrheit, das Mesh nur Sicht.
            architectures: [],
            // KAMIN-RAUCH (.105): Settlement-Rauchquellen + Teilchen (Lab dorfRauch-Wire).
            dorfRauch: { quellen: [], teilchen: [] },
            // DIE FAHNE DES BRANDS (stoffe.K2#2, `_brandRauch`): ihre Ballen, der Zähler ihres Samens
            brandRauch: { teilchen: [], n: 0 },
            // DER STAUB DER DRUCKWELLE (druckwelle-bild, `_druckStaub` · `_druckBild`): die Saat ihrer Ballen (nach ihrer Zeit), die
            // Ballen in der Luft, die Welt-Uhr ihres letzten Bilds, das Sink-Tempo ihres Korns (das Muster des Satzes zieht mit ihm)
            druckStaub: { saat: [], teilchen: [], uhr: null, sink: 0 },
            architectureNextId: 1,
            // Φ7 (V18.190) — DIE PORTAL-HALLEN: kuratierte Welt-Verzeichnisse.
            // Ein Eintrag ist eine signierte Sammlung von Welt-Adressen (Φ1),
            // die im Raum als Kreis-Anordnung materialisiert werden können
            // (begehbares Linkverzeichnis). Form: Map<hallName, {label,
            // entries: [{address, label}], authorPubKey, sig, signedAt,
            // signedHash, provenance}>. Persistiert über den Snapshot
            // (worldMeta-frei, weltweit lebende Werke; Spieler-global wie
            // Baupläne). Reist über _admitForeignPortalHall (R4-Wand).
            portalHalls: new Map(),
            // Compute-Spende (Geschenk, KEINE Rechen-Währung): Map<inputHash, {outputHash, providedBy,
            // providedAt, sig, status: "fresh"|"verified"|"forged"|"unverified"}>. Gespendete Chunk-Artefakte
            // werden per Stichprobe gegen die LOKAL nachgerechnete Wahrheit bit-gehasht; "forged" revoziert
            // den Anbieter für die ganze Welt.
            computeContributions: new Map(),
            // Array<{commit, version, result, total, providedBy, signedAt, sig}> (rollend, max 64): signierte
            // Peer-Aussagen "ich lief playtest auf commit X mit Resultat Y".
            playtestContributions: [],
            architectureCullingRadius: 150,
            // Max. teure Architektur-Builds je Frame im Culling-Scan: deckelt den Build-Burst beim Eintritt in
            // dichte Regionen (3/Frame ≈ 180/s, eine Region füllt sich in <1 s ohne Spike); Cull ungedeckelt.
            // Die Kollision ist feld-nativ via entry.blockerAABBs, render-unabhängig ab Spawn.
            // Performance-Regelkreis: Sollwert + die vom PID gefahrenen Streaming-Stellgrößen (Default = volle
            // Qualität, der Regler senkt unter Last). perfRegulator:false schaltet die Rückkopplung ab (der
            // Sense misst weiter); perfSense lazy.
            perfTargetMs: 17,
            perfRegulator: true,
            perfSense: null,
            // DIE EINE SZENEN-SKALA (K50): die interne Auflösung der Szene relativ zur Ausgabe (0,5..1), der Regler
            // „Szene-Auflösung“ im Menü, im Snapshot; null = `SZENE_SKALA` (`_szeneSkalaWirk`). Kein Stellglied des Reglers.
            szeneSkala: null,
            _renderScaleApplied: null, // zuletzt via setPixelRatio angewandter DPR-Cap-Wert (Dead-Band gegen Churn)
            untertitel: false, // spielgang.K4 — die Untertitel der Klang-Welt (Einstellungen › Ton & Sicht), gewählt vom Spieler
            // spielgang.K4 — DER ZUGANG (Einstellungen › Ton & Sicht, im Snapshot): die Farbsicht (FARBSICHT.arten), das Sichtfeld
            // (null = KAM_FOV_GRAD), das Kopfwackeln (Landung, Tempo-Sichtfeld) und die Unschärfe der Bewegung (`_zugangTakt`)
            zugang: { farbsicht: "aus", fov: null, wackeln: true, unschaerfe: true },
            // Flugschreiber (Blackbox, KEIN Regler): lazy-init in _flightRecorderTick; sichert die N
            // schlimmsten Frames (aus perfSense) nach anazhRealmPerf.json — dasselbe Rohr wie der State-Save.
            flightRecorder: null,
            _voxelStreamBudgetMs: 5,
            _voxelStreamMaxPerFrame: 6,
            _shadowMinInterval: 1, // V18.264 — Schatten-Cache-Intervall (Regler-gefahren)
            // V12.0-perf.h — deferred-Queue für den Wasser-Iso-Build (Set von
            // "cx,cz"-Keys), per-Frame budgetiert (Streaming-Hitch-Heilung).
            pendingWaterIso: null,
            // Deferred-Queue fürs Gras (Set von Chunk-Keys): _buildVoxelChunkGrass (~34 ms) ist der teuerste
            // Per-Chunk-Posten — synchron im Finalize triebe er Rebuild-Spikes. Der Tick baut ≤1/Frame auf
            // einem ruhigen (nicht-Streaming-)Frame nach; 1 Frame später ist imperzeptibel.
            pendingGrass: null,
            // Chunks, deren OBERFLÄCHE sich änderte (Carve/Fill): ihr Gras MUSS synchron neu (kein Flackern).
            // Struktur-Spawn/Skirt-/LOD-Rebuild ändern die Oberfläche nicht → Gras bleibt; nur der edierte
            // Chunk resettet, nie seine Skirt-Nachbarn.
            grassDirtyChunks: null,
            // Architektur-Instancing (HISM): archFlattenCache = Map<blueprintName, {instanceable, reason,
            // leaves:[{geom, mat, localMatrix}]}> — Bauplan flach in Leaf-Primitive (verschachtelte Baupläne
            // mit komponierter Matrix). archInstanceGroups = Map<"name#leafIdx", {mesh:InstancedMesh,
            // capacity, count, free:[]}> — eine InstancedMesh je Leaf-Gruppe, lazy.
            archFlattenCache: null,
            archInstanceGroups: null,
            // Streu-Laub-Gruppen PRO 256m-REGION keyen: die instanz-bewusste Bounding-Sphere wird lokal →
            // frustumCulled=true lässt die Engine Regionen hinter dem Blick cullen (welt-weit gekeyt spannten sie
            // die ganze Welt, Umsehen cullte nie). false (+ umherlaufen) = A/B.
            useRegionFoliageCull: true,
            // Occlusion-Demotion: ein ferner 3D-Baum hinter dichter Kronen-Masse fällt auf LOD2
            // (AnazhRealm.OCCLUSION-Gitter + _tickArchitectureLOD-Hook). Kein zweiter LOD-Regler — die
            // Schwelle liest _foliageDensityScale. Headless aus (das Gate sieht reine Distanz-LOD); false = A/B.
            useOcclusionDemotion: true,
            // Opaker Kronen-Kern (Icosphere in der Karten-Wolke gegen Overdraw), Default AUS: er machte die
            // Krone zur soliden dunklen Kuppel; die Krone füllen durchscheinende Blatt-Cluster, die
            // Overdraw-Last trägt die LOD/Impostor-Ferne. true = A/B.
            foliageOpaqueCore: false,
            // Schatten-Zwilling: das Anzeige-Laub castet nicht, ein opaker Kronen-Caster
            // (_buildTreeShadowTwinGeometry, SHADOW_TWIN_LAYER) trägt den Schatten. Default an (!== false);
            // false = A/B (die Cards casten selbst, Alpha-Test-Schatten).
            foliageShadowTwin: true,
            // LOD-Pipeline: SSE-Metrik + komplementäres golden-ratio-Dither-Crossfade L0 → L1 → L2-Impostor
            // (kein Pop). lodRef ist die EINE Live-Quelle: treibt die CPU-Distanz (_lodPerceptionDistance) UND
            // die Shader-Blende (state.lodUniforms.uLodRef, pro Frame gespiegelt) → live ohne Rebuild. Default
            // aus AnazhRealm.LOD_DISTANCES.lodRef (Referenz-Höhe: größere Bäume schalten später, kleinere früher).
            // lodMaskOn togglet das Crossfade (false → harte Kanten).
            lodRef: AnazhRealm.LOD_DISTANCES.lodRef,
            lodMaskOn: true,
            // Foundry-Dither-Blende: Crossfade-Maske (__phytoCore.lodCrossfadeMask + _lodCrossfadeMaskNode)
            // UND CPU-Doppel-Mitgliedschaft im Band (_updateFoundryLodBand) schalten ZUSAMMEN an diesem Flag —
            // Maske ohne Band = Coverage-Löcher, Band ohne Maske = opaker Doppel-Draw/Z-Fight. BUILD-ZEIT-Flag
            // (Material-Cache-Key; Live-Toggle wirkt nur auf neue Gruppen) — sofortiges A/B ist state.lodMaskOn
            // (uLodMaskOn: Maske aus ohne Rebuild; das Band bleibt opak stehen, kein Loch).
            foundryCrossfade: true,
            // Mesh-Merge: je Bauplan-Variante EINE merged Geometry je (shape, material)-Gruppe (typisch
            // bark + foliage) → ~2 Draws statt ~80. Map<bpName, {leaves:[{geom, mat, localMatrix=Identity}]}>,
            // gelesen von _archFlattenBlueprint bei bp._isMerged (genVersion ≥ 6). Welt-gebunden: disposed in
            // _loadStateRestoreWorldMeta.
            archMergedGeomCache: null,
            // Bauplan-Datenschicht: Map<name, blueprint>. Built-ins füllt _defaultBlueprints am
            // Konstruktor-Ende; eigene Baupläne kommen dazu und werden persistiert.
            blueprints: {},
            // Hotbar (9 Slots, Bauplan-Name oder null) + Bau-Modus: Tasten 1-9 wählen den Slot — leer lässt
            // den Modus aus, belegt aktiviert den Bauplan (oder toggelt zurück). F baut, ESC verlässt.
            // Der Start-Gurt liest den heutigen Katalog (`_startGurt`, gelegt nach der Buch-Ankunft): bis 07.10. stand
            // hier Felsblock · Wasserfall · Damm (L7 — der Felsblock ist ein Alt-Doppel, im Katalog versteckt).
            hotbar: [null, null, null, null, null, null, null, null, null],
            buildMode: {
                active: false,
                slotIndex: -1,
                blueprintName: null,
                phantomMesh: null,
                phantomDistance: 5,
                // Welle 6.A5 — wird pro tickBuildMode aus dem Raycast-Hit
                // gesetzt: true = stabile (begehbare) Oberfläche unter dem
                // Phantom, false = schwebt frei oder zeigt auf Wand.
                phantomOnGround: false,
            },
        };
        // DIE SCHWERE IST DAS GESETZ DER WELT (ultiversum.K1): kein eigener Wert — sie steht in ihrem Speicher
        // (`worldMeta.gesetz.schwere`, `_weltGesetz`), jeder Leser (Leib, Sprung, Pfeil, Hüpfer) und jedes Wort (die DSL `gravity`)
        // geht durch dieses Paar. Nicht aufzählbar: sie ist kein Glied des Zustands, das ein Welt-Tausch trüge (`_seite`) — sie
        // reist mit dem worldMeta ihrer Welt.
        Object.defineProperty(this.state, "gravity", {
            enumerable: false,
            get() {
                return AnazhRealm._weltGesetz(this.worldMeta).schwere;
            },
            set(v) {
                AnazhRealm._weltGesetzSetzen(this.worldMeta, "schwere", v);
            },
        });
        this.core = {
            initPhysics: this.initPhysics.bind(this),
            startEternalLoop: this.startEternalLoop.bind(this),
        };
        this.nexus = null;
        // Materialien, Werkzeuge und Baupläne: DIE TAFELN DES ZUSTANDS (`_zustandTafeln`, Bau/vorlagen) — EINE Ableitung, die der
        // heiße Tausch ihres Buchs neu fährt (stammTausch); hier nur ihr erster Lauf
        this._zustandTafeln();
        // Custom-Seelen (per DSL erschaffene Charaktere): Map name → {name, label, bodyParts, createdAt},
        // Cap 16, persistiert. Built-in-Seelen liegen in playerSoulDefs.
        this.state.customSouls = {};
        // Konsumables (DSL-definierte "Tränke"): Map name → {name, label, tagBonus, durationSeconds,
        // createdAt}, Cap 32. apply_boost(name) fügt einen Boost hinzu; nur Definition + Aktivierung.
        this.state.consumables = {};
        // die Glieder des Zustands bei der Geburt: was init an ihnen neu setzt, ist die Seite (`_seite`, init)
        this._zustandGeburt = { ...this.state };
    }
    // DER GRUND DER TEILE EINES BUILT-INS (Welle 4 Phase 1+3): ein Teil ohne Material ist „stein", ohne opChain trägt es die
    // billige Default-Kette — der Konstruktor legt die Teile jedes Built-ins so an, eine Art, die am ersten Leser wächst, ihr Wuchs.
    _teileGrund(parts) {
        if (!Array.isArray(parts)) return;
        for (const p of parts) {
            if (!p || typeof p !== "object") continue;
            if (typeof p.material !== "string") p.material = "stein";
            if (!Array.isArray(p.opChain)) p.opChain = this._defaultPartOpChain();
        }
    }
    // Die Setzung des Auges (`_lodAuge`): die Kamera steht jetzt für den Spieler, wo er jetzt steht.
    _lodAugeGesetzt(c) {
        const cam = this.state.camera;
        const pm = this.state.playerMesh && this.state.playerMesh.position;
        if (!cam) return;
        const r = this._lodAugeR || (this._lodAugeR = { cam: new THREE.Vector3(), pl: new THREE.Vector3(), stand: 0 });
        if (c) r.cam.copy(c);
        else cam.getWorldPosition(r.cam);
        if (pm) r.pl.copy(pm);
        else r.pl.set(0, 0, 0);
        r.stand = 2;
    }
    // DAS LEBENDE AUGE DES DASEINS (erleben.bild.kamera S1, „die Welt bleibt ganz“): der EINE Ort, von dem jeder Leser misst, WER
    // DA IST — die Leute einer Siedlung, ihr Werk, ihre Hüllen, ihre Wagen und Stände (der Ring nearM × fernFaktor). Unter einem
    // Rig der Leib des Spielers (das Rig hängt das Auge an ihn; die Stufen messen am Auge, `_lodAuge`), in der freien Sicht das
    // Auge, das zeichnet: die Welt ist eine Funktion (f(Same, t), `_bewohnerAnkunft`), wer dem Auge naht, steht, wo sein Tag ihn
    // sieht. Bis hier las jeder dieser Leser den Leib: über dem Markt von Lusi (Auge 846 64 470, der Leib 290–334 m fern) standen
    // Häuser, Stände und Turm — kein Mensch, kein Wagen, keine Ware. Was der Leib ERLEBT (Ausweichen, Platz, Begegnung, Tausch),
    // misst weiter an ihm.
    _daseinAuge() {
        const st = this.state;
        if (st.cameraMode === "frei" && st.camera) return st.camera.position;
        return st.playerMesh ? st.playerMesh.position : null;
    }
    // DAS MASS DES SPIEGEL-ZIELS: 1/teil des Schirms aus der EINEN Quelle (`_schirm`, Gebot 7 — gate:schirm-monotonie Q);
    // ohne Zeichenpuffer ein Texel, bis der Pass es mit dem Schirm neu anlegt.
    _spiegelZielMass() {
        const g = this._schirm();
        const teil = AnazhRealm.SPIEGEL.teil;
        const m = this._spiegelMass || (this._spiegelMass = { w: 1, h: 1 });
        m.w = Math.max(1, Math.round(g.breite / teil));
        m.h = Math.max(1, Math.round(g.hoehe / teil));
        return m;
    }

    // Läuft der Pass? Das erste Weltbild steht und der Szenen-Pass trägt sein Glanz-Ziel (material.K4): dann spiegelt jede
    // glänzende Fläche durch ihn, Glas, Lack, Metall und Nässe wie das Wasser — bis material.K4 lief er nur, wo Wasser im Bild
    // stand. Gebot 7: die Kosten folgen dem Schirm, ein Pixel ohne Glanz und ohne Wasser verlässt den Pass nach seiner Tiefe,
    // seinem Glanz und vier Zellen. Der Wasser-Satz reist in die Signatur (`S.wasserSatz`, sein Stand).
    // DAS BILD BRAUCHT DAS FELD NIE (w20-lack-spiegel, material.K4#1): bis hier ruhte der Pass ganz, solange das Feld nicht
    // stand — nach jedem Sprung des Auges über das Fenster (Tür, Grundstellung, Teleport) leert `_spiegelFeldFenster` alle
    // Blöcke, und der Worker bäckt sie erst, wenn kein Chunk mehr baut. So lange spiegelten Lack, Glas und Metall die
    // PMREM-Umgebung allein, nie die Welt der Kamera: der GT der Station stand nach der Grundstellung mit flachem Lack, sein
    // Zeilen-r folgte der Schattierung (GTX ed7d3d23 −0,477; swiftshader am Grund der Sitzung, Feld leer: `an` 0 in jedem Bild,
    // Lack −0,422). Jetzt trägt das Feld nur, was es kann (`U.feld`, `_spiegelFeldSteht`): den Wasser-Punkt und den Strahl
    // jenseits des Schirms.
    // AB DEM ERSTEN LADE-BILD (w25-ankunft-block): der Pass zeichnet wie jeder Pass der Post-Kette schon unter dem Ladeschirm — sein
    // Programm entsteht dort im Vorbau (`_einmalRender`), und das erste Weltbild spiegelt wie das Bild danach (das Feld bäckt
    // erst nach dem Bild, `_spiegelFeldTakt`). Bis hier begann er mit dem Bild und baute seine Pipeline synchron (Radeon kalt: der
    // rAF stand danach 1,3–2,2 s).
    _spiegelImBild() {
        const st = this.state;
        const S = this._spiegelFeld();
        for (const s of st.chunkSaetze ? st.chunkSaetze.values() : [])
            if (s.spec && s.spec.name === "wasserSatz") S.wasserSatz = s;
        return !!(st.scenePass && st.scenePass._textures && st.scenePass._textures.glanz);
    }

    // DAS FELD STEHT: sein Fenster liegt und ein Block ist gebacken (die Höchste über dem Leeren) — der Pass liest es als
    // `U.feld` (der Wasser-Punkt, der Strahl jenseits des Schirms), die Signatur weckt ihn, sobald es steht.
    _spiegelFeldSteht() {
        const S = this.state.spiegelFeld;
        return !!(S && S.mitte && S.hMax > -1e4);
    }

    // NACH DEM BILD (`_loopRender`, nur auf der Post-Kette — der Szenen-Pass trägt die Tiefe des gezeichneten Wassers): der
    // Pass rechnet aus Tiefe und Ansicht DIESES Bilds, das Wasser des nächsten reprojiziert in diese Ansicht. Läuft er nicht
    // (ohne Post-Kette, nach einem Bruch, seine Pipeline im Vorbau), liest jeder Leser den Himmel allein (`an` 0); das Feld
    // schaltet ihn nie ab (`_spiegelImBild`). Er ZAHLT NUR BEI ÄNDERUNG (Gebot 7, `_spiegelPassWach`): steht das Bild,
    // liest das Wasser den Spiegel des letzten Laufs in dessen Ansicht (die Reprojektion ist exakt) — bis D10-n1 rechnete er
    // jedes Bild neu (0,17–0,43 ms CPU je Bild im Stand, Radeon, See).
    _spiegelPassZeichne() {
        const st = this.state;
        const L = st.spiegelLeser;
        if (!L) return;
        const an = !!st.scenePass && !st.spiegelBruch && this._spiegelImBild();
        if (!an) {
            L.an.value = 0;
            return;
        }
        try {
            // `an` 0: das Ziel ist alt (der Pass ruhte, ein Sprung des Auges, `_loopRender`, seine Pipeline im Vorbau) — er rechnet
            // in jedem Fall; `an` steht erst, wenn er ganz zeichnete
            if (this._spiegelPassWach(L) || L.an.value === 0) L.an.value = this._spiegelPassRechne(L) ? 1 : 0;
        } catch (err) {
            // laut beim Namen (der EINE Melder), danach liest das Wasser den Himmel allein — nie still byte-alt
            st.spiegelBruch = true;
            L.an.value = 0;
            this._stoffBruch(
                "der Spiegel-Pass (D10, material.K4) — Wasser, Glas, Lack und Metall spiegeln nur den Himmel",
                err
            );
        }
    }

    // WAS DER PASS LIEST, IST SEINE SIGNATUR: das Auge (`ruheM`), der Blick (`ruheRad`), die Projektion, der Stand des Felds
    // (jede Antwort des Workers, jedes Leeren, jede Kronen-Farbe), der Stand des Wasser-Satzes und das Ziel-Maß exakt, das Licht der Welt (`_weltLicht`)
    // und die EINE Luft auf `ruheLicht`. Weicht eine Größe von der des letzten Laufs ab, rechnet er neu und merkt sie.
    _spiegelPassWach(L) {
        const st = this.state;
        const K = AnazhRealm.SPIEGEL;
        const S = st.spiegelFeld;
        const e = st.camera.matrixWorld.elements;
        const pr = st.camera.projectionMatrix.elements;
        const m = this._spiegelZielMass();
        let sig = L.sig;
        if (!sig) {
            const lu = st.luft && st.luft.U;
            sig = L.sig = {
                neu: new Float64Array(64),
                alt: new Float64Array(64),
                da: false,
                zeit: 0,
                bilder: 0,
                k: 0,
                proj: [0, 5, 8, 9, 10, 14],
                licht: [
                    ...Object.values(this._weltLicht().U),
                    lu && lu.farbe,
                    lu && lu.sonneFarbe,
                    lu && lu.beta,
                ].filter(Boolean),
            };
        }
        const v = sig.neu;
        let k = 0;
        // Lage: Auge (m) und Blick (die z-Achse der Welt-Matrix, Bogenmaß)
        v[k++] = e[12];
        v[k++] = e[13];
        v[k++] = e[14];
        v[k++] = e[8];
        v[k++] = e[9];
        v[k++] = e[10];
        // exakt: Projektion, Stand des Felds, Stand des gezeichneten Wassers (seine Tiefe trägt den Wasser-Punkt), Ziel-Maß
        for (const i of sig.proj) v[k++] = pr[i];
        v[k++] = S.stand;
        v[k++] = this._spiegelFeldSteht() ? 1 : 0; // das Feld steht: der Pass trägt Wasser und Ferne neu
        v[k++] = S.wasserSatz ? S.wasserSatz.stand : -1;
        v[k++] = this._weltLicht().stand; // die Himmels-Sonde des Lichts der Welt
        v[k++] = m.w;
        v[k++] = m.h;
        // Licht und Luft
        const licht = k;
        for (const u of sig.licht) {
            const x = u.value;
            if (typeof x === "number") v[k++] = x;
            else if (x && (x.isColor || x.isVector3)) {
                v[k++] = x.isColor ? x.r : x.x;
                v[k++] = x.isColor ? x.g : x.y;
                v[k++] = x.isColor ? x.b : x.z;
            }
        }
        const a = sig.alt;
        let wach = !sig.da || sig.k !== k;
        for (let i = 0; !wach && i < k; i++) {
            const d = Math.abs(v[i] - a[i]);
            wach = i < 3 ? d > K.ruheM : i < 6 ? d > K.ruheRad : i < licht ? d !== 0 : d > K.ruheLicht;
        }
        // DAS BILD LEBT (A1): der Spiegel liest das gezeichnete Bild — Wind im Laub, ziehende Wolken, ein Tier am Ufer —, im
        // Stand neu je `bildRuheMs` UND frühestens nach `bildRuheBilder` Bildern (A1-n1: die Uhr allein trug bei 30 fps jedes
        // 15. Bild, über dem 5-%-Rand des p95; gezählt in Bildern trägt der Lauf im Stand nie das p95, bei jeder Bildrate)
        const jetzt = performance.now();
        sig.bilder++;
        if (!wach && jetzt - sig.zeit > K.bildRuheMs && sig.bilder >= K.bildRuheBilder) wach = true;
        if (wach) {
            a.set(v);
            sig.k = k;
            sig.da = true;
            sig.zeit = jetzt;
            sig.bilder = 0;
        }
        return wach;
    }

    // Der Lauf des Passes: Ziel in 1/teil des Schirms, Ansicht dieses Bilds, das Feld-Fenster, das Quad der Post-Kette — als
    // Einmal-Render (`_einmalRender`): true, wenn er ganz zeichnete (seine Pipeline stand).
    _spiegelPassRechne(L) {
        const st = this.state;
        const P = this._spiegelPass();
        const S = st.spiegelFeld;
        const rend = st.renderer;
        const cam = st.camera;
        const m = this._spiegelZielMass();
        // ein Fenster-Wechsel legt das Ziel neu an; der Versions-Sprung zeigt es dem Wächter der Diät (`_diaetVorTextur`)
        if (L.rt.width !== m.w || L.rt.height !== m.h) {
            L.rt.setSize(m.w, m.h);
            L.rt.texture.needsUpdate = true;
        }
        // die Matrizen DIESES Bilds (der Render rechnete sie, die Zeit-Auflösung nahm ihren Versatz zurück)
        P.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
        P.U.vp.value.copy(P.vp);
        P.U.invVP.value.copy(P.vp).invert();
        // dieselbe Rückrechnung um das Auge (die Ansicht ohne ihre Lage): die Normale aus der Tiefe (`_spiegelPass`)
        P.U.invVPr.value.copy(cam.matrixWorldInverse).setPosition(0, 0, 0).premultiply(cam.projectionMatrix).invert();
        P.U.auge.value.setFromMatrixPosition(cam.matrixWorld);
        cam.getWorldDirection(P.U.vorn.value);
        P.U.nah.value = cam.near;
        P.U.p10.value = cam.projectionMatrix.elements[10];
        P.U.p14.value = cam.projectionMatrix.elements[14];
        // das Feld trägt nur den Strahl jenseits des Schirms und den Wasser-Punkt: bäckt es (`feld` 0), spiegelt der Pass das Bild
        const feld = this._spiegelFeldSteht();
        P.U.feld.value = feld ? 1 : 0;
        if (feld) {
            P.U.mitte.value.set(S.mitte[0], S.mitte[1]);
            P.U.hMax.value = S.hMax + 2;
        }
        P.U.texel.value.set(1 / m.w, 1 / m.h);
        const vor = rend.getRenderTarget();
        rend.setRenderTarget(L.rt);
        const ganz = this._einmalRender(P.quad, () => P.quad.render(rend));
        rend.setRenderTarget(vor);
        if (ganz) L.vp.value.copy(P.vp);
        return ganz;
    }
    // DER ABSCHIED EINER GEBUNDENEN TEXTUR (die Klasse „Destroyed texture … used in a submit": szene:tiefenabbild, spiegel:strahl,
    // horizont-karte): r184 legt ein Ziel, das eine Bindegruppe schon hält, beim ersten Bild oder einem Größen-Wechsel neu an
    // (`updateRenderTarget` → `updateTexture` → `destroyTexture`) — mitten im Frame, während ein offener Befehls-Puffer oder ein
    // aufgenommenes Bündel die alte Textur bindet; der ganze Befehls-Puffer fiel aus. Die EINE Regel für jede solche Textur, an
    // der KLASSE der Textur-Verwaltung (jeder Renderer der Seite): die alte GPU-Textur fällt erst nach den Submits dieser Aufgabe,
    // und jedes Bündel der Welt nimmt neu auf (seine Aufnahme hält die alte Bindegruppe); die losen Leser frischt der Wächter der
    // Diät auf (`_diaetVorTextur`). Die frühere Fenster-Linse (jeder Größen-Schritt, jede Meldung beim Namen) fiel am 19.11.
    // DIE GEWACHSENE TEXTUR (Karten-Atlas, Bogen- und Ziel-Atlas der Tore): ein Atlas wächst IN SEINER Textur (neues Bild,
    // needsUpdate) und geht denselben Weg — r184 lädt eine gewöhnliche Textur in ihre alte GPU-Form, die neue Form legt diese
    // Regel an (die Schichten-Updates fallen: die neue Form lädt ganz). Bis 16.10. baute jedes Wachsen eine NEUE Textur, tauschte
    // den Knoten-Wert und entsorgte die alte — doch die Vorlage des Programms bindet die Textur seines Baus, und `Bindings._init`
    // lädt sie für jedes neue Render-Objekt hoch, bevor `update()` den Knoten liest: die entsorgte stieg wieder auf und blieb
    // (Mess-Wiese, Radeon: Karten-Atlas 16 neben 20 Schichten, +4,0 MB VRAM). Die Wand: gate:foundry-impostor C5.
    _texturAbschied(renderer) {
        const inst = renderer && renderer._textures;
        const P = inst && Object.getPrototypeOf(inst);
        if (!P || P.__anazhAbschied || typeof P.updateTexture !== "function") return;
        P.__anazhAbschied = true;
        const welt = this;
        const roh = P.updateTexture;
        P.updateTexture = function (t, o) {
            const d = this.get(t);
            const ziel = t.isRenderTargetTexture || t.isDepthTexture || t.isFramebufferTexture;
            const anders = d.initialized === true && d.version !== t.version;
            // die Form der GPU-Textur einer gewöhnlichen Textur (nie die geteilte Vorgabe-Textur: die fällt nie)
            const formTraeger = !ziel && t.isStorageTexture !== true && t.isExternalTexture !== true;
            const s = formTraeger && (anders || d.initialized !== true) ? this.getSize(t) : null;
            const form = s ? s.width + "x" + s.height + "x" + s.depth : null;
            const gewachsen =
                anders && form !== null && d.isDefaultTexture === false && d.__form !== undefined && d.__form !== form;
            const neu = (ziel && anders && d.bindGroups && d.bindGroups.size > 0) || gewachsen;
            const g = neu ? this.backend.get(t) : null;
            const alt = g ? [g.texture, g.msaaTexture].filter(Boolean) : [];
            for (const x of alt) {
                const weg = Object.getPrototypeOf(x).destroy;
                x.destroy = () => Promise.resolve().then(() => weg.call(x));
            }
            // Der Sampler lebt in den Backend-Daten der Textur (`updateSampler`) und die Sampler-Bindung steht VOR der Textur-
            // Bindung: er folgt der neuen Form, sonst fehlt er der nächsten Bindegruppe (die Post-Kette fiel am 16.10. so beim
            // Wachsen des Karten-Atlas, „Required member is undefined").
            const sampler = gewachsen ? { sampler: g.sampler, samplerKey: g.samplerKey } : null;
            if (gewachsen) {
                this.backend.destroyTexture(t);
                d.isDefaultTexture = undefined;
                if (t.layerUpdates && t.layerUpdates.size > 0) t.clearLayerUpdates();
            }
            const aus = roh.call(this, t, o);
            if (form !== null && d.isDefaultTexture === false) d.__form = form;
            if (gewachsen) {
                const n = this.backend.get(t);
                if (n.sampler === undefined && sampler.sampler !== undefined) Object.assign(n, sampler);
                this.info.destroyTexture(t);
                this.info.createTexture(t);
            }
            // JEDES Bündel der Szene — die Region-Bündel und jede Leib-Hülle (`_leibHuelle`): ein Leib, der nach dem Abschied
            // weiter abspielte, band die alte Horizont-Karte (E2, Radeon: 595 Meldungen „Destroyed texture … used in a submit",
            // Himmel und Bündel fielen aus dem Bild). Der Gang ist selten (erstes Bild, Größen-Wechsel, Wachsen eines Atlas).
            const sc = welt.state.scene;
            if (alt.length && sc && this.backend.get(t).texture !== alt[0])
                sc.traverse((o) => {
                    if (o.isBundleGroup === true) o.needsUpdate = true;
                });
            return aus;
        };
    }

    // Hilfsmethode für UI/Tests: zählt Architekturen in Spieler-Nähe.
    countArchitecturesNearPlayer(radius = 60) {
        const playerPos = this.state.playerMesh ? this.state.playerMesh.position : null;
        if (!playerPos) return { near: 0, total: this.state.architectures.length };
        const radiusSq = radius * radius;
        let near = 0;
        for (const entry of this.state.architectures) {
            const dx = entry.position.x - playerPos.x;
            const dz = entry.position.z - playerPos.z;
            if (dx * dx + dz * dz <= radiusSq) near++;
        }
        return { near, total: this.state.architectures.length };
    }

    // Ring 5 V2 Vorbereitung — Kamera-Modus (Erst-/Dritte-Person).
    // DIE KAMERA-FÜHRUNG (K16b, der Anschluss eines Studios an die Welt-Engine): `fn(camera, t, spielerPos)` setzt je Frame
    // die Kamera statt der Spieler-Kamera (`_loopCamera`); null gibt sie dem Spieler zurück. Leser: das Gelände-Studio
    // (Makro-Flug, langsamer Orbit; „Augenhöhe" = null).
    kameraFuehren(fn) {
        this._kameraFuehrung = typeof fn === "function" ? fn : null;
    }

    // DIE SICHTEN DES SPIELERS (erleben.bild.kamera S1, `AnazhRealm.SICHTEN`): Ego, Third und die FREIE Sicht — in ihr ist die
    // Kamera das Auge, kein Rig setzt sie auf den Kopf zurück (`_freieSicht`); der Leib bleibt, wo er steht, und bekommt beim
    // Verlassen Gier und Neigung zurück, die er trug. Der Wechsel in die freie Sicht und aus ihr weckt den Gang des Haus-Culls
    // (sein Anker ist ab jetzt ein anderes Auge). Gemerkt (localStorage, Spielstand `sicht`) wird die Sicht des LEIBS, nie die freie.
    setCameraMode(mode) {
        const next = AnazhRealm.SICHTEN.includes(mode) ? mode : "first";
        const vor = this.state.cameraMode;
        if (next === "frei" && vor !== "frei")
            this._frei = { von: vor === "third" ? "third" : "first", gier0: this.state.yaw, nick0: this.state.pitch, gier: this.state.yaw, nick: this.state.pitch, t: 0 }; // prettier-ignore
        if (vor === "frei" && next !== "frei" && this._frei)
            [this.state.yaw, this.state.pitch] = [this._frei.gier0, this._frei.nick0];
        if ((vor === "frei") !== (next === "frei")) this._standWecken("archCull");
        this.state.cameraMode = next;
        this._applyEgoSicht(); // T7 — der Modus-Schalter trägt die Sicht-Regel sofort (EINE Naht)
        this._leibWunsch(); // B5 — zeigt das erste Bild nun die Gestalt, kommt die feine Stufe jetzt; danach baut der Schalter nichts
        const toggle = typeof document !== "undefined" ? document.getElementById("camera-mode-toggle") : null;
        if (toggle && next !== "frei") {
            toggle.setAttribute("aria-pressed", next === "third" ? "true" : "false");
            toggle.textContent = next === "third" ? this._t("kern.sicht-third") : this._t("kern.sicht-first");
        }
        try {
            if (next !== "frei") localStorage.setItem("anazhRealmCameraMode", next);
        } catch {
            // Persistenz nicht hart erforderlich; pro-Session reicht.
        }
        this.log(`Kamera-Modus: ${next}`, "INFO");
    }

    // === Spielmodi (frieden / pfad / schöpfer) ===
    // frieden — Welt umarmt (kein HP/Tod/Stamina-Kosten) · pfad — verhandelt (HP/Stamina/Tod aktiv) ·
    // schöpfer — gehorcht (kein Schaden, voller Zugang). Persistiert in worldMeta.gameMode (pro Welt),
    // gespiegelt nach state.gameMode für Gate-Reads. setGameMode ist der EINZIGE Mutations-Pfad
    // (beide + UI-Latches + Status-Bar + Save).
    static get GAME_MODES() {
        return this._einmal("GAME_MODES", Object.freeze(["frieden", "pfad", "schöpfer"]));
    }
    // je Modus der Schlüssel seines Namens in der Sprach-Tafel (die Status-Leiste `#status-mode` spricht ihn)
    static get SPIELMODUS_NAMEN() {
        return this._einmal(
            "SPIELMODUS_NAMEN",
            Object.freeze({ frieden: "modus.frieden", pfad: "modus.pfad", schöpfer: "modus.schoepfer" })
        );
    }

    setGameMode(mode) {
        const canonical = AnazhRealm.GAME_MODES.includes(mode) ? mode : "frieden";
        this._weltMetaDa().gameMode = canonical;
        this.state.gameMode = canonical;
        // HP bei frieden→pfad-Wechsel NICHT zurücksetzen: der Spieler
        // bringt seinen Zustand mit (Vision: Welt-Beziehung ändert sich,
        // nicht der Spieler).
        this._renderGameModeUI();
        // Welle 6.H Phase 2C — Bau-HUD muss bei Modus-Wechsel mit: aus
        // pfad raus → Kosten-Zeile verschwindet; in pfad rein → Kosten-Zeile
        // erscheint. Defensiv (Test-Edge-Cases vor Init).
        if (typeof this._updateBuildModeHud === "function") this._updateBuildModeHud();
        try {
            this.saveState();
        } catch {
            // saveState-Fehler nicht hart blockend — Modus lebt in state.
        }
        if (typeof this.log === "function") {
            const labels = { frieden: "Frieden", pfad: "Pfad", schöpfer: "Schöpfer" };
            this.log(`Welt-Beziehung: ${labels[canonical] || canonical}`, "INFO");
        }
        return canonical;
    }

    // UI-Render-Pfad: aktualisiert Radio + Status-Bar nach Mode-Wechsel.
    // Idempotent — kann ohne State-Wechsel aufgerufen werden.
    _renderGameModeUI() {
        if (typeof document === "undefined") return;
        const mode = this.getGameMode();
        // Radio-Buttons in Einstellungen-Drawer
        const radios = document.querySelectorAll('input[name="game-mode-radio"]');
        radios.forEach((r) => {
            r.checked = r.value === mode;
        });
        // Status-Bar-Item
        const statusItem = document.getElementById("status-mode");
        if (statusItem) {
            statusItem.textContent = AnazhRealm._tafelName(AnazhRealm.SPIELMODUS_NAMEN, mode);
        }
    }

    gameModeInitDOM() {
        if (typeof document === "undefined") return;
        const radios = document.querySelectorAll('input[name="game-mode-radio"]');
        radios.forEach((r) => {
            r.addEventListener("change", () => {
                if (r.checked) this.setGameMode(r.value);
            });
        });
        this._renderGameModeUI();
    }

    // Welle 6.H Phase 2E V2 — Proaktive-Sprache-Toggle. localStorage als
    // Wahrheit (überlebt Reload + Welt-Wechsel); state-Spiegel für Runtime-
    // Checks. Default ON (das Leben der Welt soll sichtbar sein).
    creatureSpeechInitDOM() {
        if (typeof document === "undefined") return;
        // Initial-Wert aus localStorage, sonst true.
        let enabled = true;
        if (typeof localStorage !== "undefined") {
            const raw = localStorage.getItem("anazh.creatureProactiveSpeech");
            if (raw === "0" || raw === "false") enabled = false;
        }
        this.state.creatureProactiveSpeechEnabled = enabled;
        const cb = document.getElementById("creature-speech-toggle");
        if (cb) {
            cb.checked = enabled;
            cb.addEventListener("change", () => {
                this.state.creatureProactiveSpeechEnabled = !!cb.checked;
                if (typeof localStorage !== "undefined") {
                    try {
                        localStorage.setItem("anazh.creatureProactiveSpeech", cb.checked ? "1" : "0");
                    } catch {
                        /* quota / private mode → silent */
                    }
                }
                this.log(cb.checked ? "Kreaturen-Stimmen aktiv" : "Kreaturen-Stimmen ruhen", "INFO");
            });
        }
    }

    // Einstellungen-Sektionen faltbar, generisch: der <h3> jeder <section> toggelt .collapsed (CSS blendet
    // den Rest aus). Falt-Zustand als Map in localStorage; Default alle offen. Idempotent — schon
    // verdrahtete Header (.collapsible-header) werden übersprungen.
    _initCollapsibleSettings() {
        // V17.37 D-2 — generisch: dasselbe Falt-Muster für die Einstellungen UND den HOF
        // (UI-Putz: Kreaturen + Fähigkeiten + Gesetze + Befehle vereint — der Ort, an dem
        // die Kommunikation zusammentrifft; einklappbare Sektionen halten ihn übersichtlich).
        this._initCollapsibleDrawer("einstellungen", "anazh.settings.collapsed");
        this._initCollapsibleDrawer("kreaturen", "anazh.hof.collapsed");
        // V18.34 — dasselbe EINE Falt-System auch im Ich/Inventar (kein zweites — V9.82):
        // die Sektionen tragen h4-Header; „Mehr: Wechseln & Markieren" ist default-collapsed
        // (der intuitive Pfad ist Was-du-trägst + Rezeptbuch; die Dropdowns sind die Tiefe).
        this._initCollapsibleSections("#inventory-overlay", "anazh.ich.collapsed", "h4");
    }

    _initCollapsibleDrawer(drawerName, storageKey) {
        // Dünner Wrapper auf den generischen Pfad — ein Drawer, h3-Header (V18.34: das EINE
        // Falt-System; das Inventar nutzt denselben Pfad mit #inventory-overlay + h4).
        this._initCollapsibleSections(`.drawer[data-drawer="${drawerName}"]`, storageKey, "h3");
    }

    _initCollapsibleSections(rootSelector, storageKey, headerSel = "h3") {
        if (typeof document === "undefined") return;
        const drawer = document.querySelector(rootSelector);
        if (!drawer) return;
        let stored = {};
        try {
            stored = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
        } catch {
            stored = {};
        }
        const sections = drawer.querySelectorAll("section.section, section.settings-section");
        sections.forEach((sec, i) => {
            const header = sec.querySelector(headerSel);
            if (!header || header.classList.contains("collapsible-header")) return;
            const key = sec.id || `${rootSelector}-sec-${i}`;
            header.classList.add("collapsible-header");
            header.setAttribute("role", "button");
            header.setAttribute("tabindex", "0");
            // Default-collapsed (z.B. das Entwickler-Render-Tuning): zu, solange der
            // Spieler nichts anderes wählte (kein localStorage-Eintrag für diese Sektion).
            const collapsed = key in stored ? stored[key] : sec.classList.contains("default-collapsed");
            if (collapsed) sec.classList.add("collapsed");
            const toggle = () => {
                sec.classList.toggle("collapsed");
                stored[key] = sec.classList.contains("collapsed");
                try {
                    localStorage.setItem(storageKey, JSON.stringify(stored));
                } catch {
                    /* quota / private mode → silent */
                }
            };
            // V18.80 — ein Klick/Tasten-Druck auf ein „?"-Help-Dot IM Header faltet NICHT (es
            // zeigt nur den P12-Hinweis; der Hinweis lebt jetzt im Header statt als Textwand).
            const onHelpDot = (event) => !!(event.target && event.target.closest && event.target.closest(".help-dot"));
            header.addEventListener("click", (event) => {
                if (onHelpDot(event)) return;
                toggle();
            });
            header.addEventListener("keydown", (event) => {
                if (onHelpDot(event)) return;
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggle();
                }
            });
        });
    }

    // Stats-HUD über der Hotbar: SVG-Bars für HP + Stamina; Hover zeigt die langsamen Stats im Tooltip.
    // Refresh im Game-Loop, gedrosselt auf ~10 Hz.
    tickStatsHud(currentTime) {
        if (typeof document === "undefined") return;
        const last = this.state._statsHudLastTick || 0;
        if (currentTime - last < 0.1) return; // 10 Hz Throttle
        this.state._statsHudLastTick = currentTime;
        this._untertitelTakt();
        const hpFill = document.getElementById("stats-hud-hp-fill");
        const hpText = document.getElementById("stats-hud-hp-text");
        const stamFill = document.getElementById("stats-hud-stam-fill");
        const stamText = document.getElementById("stats-hud-stam-text");
        if (!hpFill || !hpText || !stamFill || !stamText) return;
        // hp/hpMax setzt erst recomputePlayerStats — rendert das HUD davor, gilt stats.hpMax für beide
        // (voll statt Schock-Anzeige 0/100 beim Boot).
        const p = this.state.player || {};
        const computedStats = p.stats || {};
        const fallbackHpMax = computedStats.hpMax || 100;
        const fallbackStamMax = computedStats.staminaMax || 100;
        const hp = Math.max(0, Math.round(typeof p.hp === "number" ? p.hp : fallbackHpMax));
        const hpMax = Math.max(1, Math.round(typeof p.hpMax === "number" ? p.hpMax : fallbackHpMax));
        const stam = Math.max(0, Math.round(typeof p.stamina === "number" ? p.stamina : fallbackStamMax));
        const stamMax = Math.max(1, Math.round(typeof p.staminaMax === "number" ? p.staminaMax : fallbackStamMax));
        const hpRatio = Math.max(0, Math.min(1, hp / hpMax));
        const stamRatio = Math.max(0, Math.min(1, stam / stamMax));
        // Welle 6.X.4 B3 V8.14 — neue Bar-Breite 166 (von 158), zusätzlicher
        // Glow-Strip oben drauf folgt derselben Breite.
        // Jeder Wert über den EINEN HUD-Schreiber (`_hudSchreib`): im Stand schreibt der 10-Hz-Takt nichts.
        this._hudSchreib(hpFill, 166 * hpRatio, "width");
        this._hudSchreib(document.getElementById("stats-hud-hp-glow"), 166 * hpRatio, "width");
        this._hudSchreib(stamFill, 166 * stamRatio, "width");
        this._hudSchreib(document.getElementById("stats-hud-stam-glow"), 166 * stamRatio, "width");
        this._hudSchreib(hpText, `${hp}/${hpMax}`);
        this._hudSchreib(stamText, `${stam}/${stamMax}`);
        // Mana-Row: Welt-Gesten kosten in pfad Mana (derselbe Kosten-Walker wie das Nexus-Wirk-Budget);
        // dritte Row derselben Familie (eine Quelle, eine Throttle), NUR in pfad sichtbar.
        const manaRow = document.getElementById("stats-hud-mana-row");
        let manaMangel = false;
        if (manaRow) {
            const isPfad = typeof this.getGameMode === "function" && this.getGameMode() === "pfad";
            if (manaRow.hidden !== !isPfad) manaRow.hidden = !isPfad;
            if (isPfad) {
                const manaMax = Math.max(1, Math.round(typeof p.manaMax === "number" ? p.manaMax : 40));
                const mana = Math.max(0, Math.round(typeof p.mana === "number" ? p.mana : manaMax));
                const manaRatio = Math.max(0, Math.min(1, mana / manaMax));
                manaMangel = mana < manaMax;
                this._hudSchreib(document.getElementById("stats-hud-mana-fill"), 166 * manaRatio, "width");
                this._hudSchreib(document.getElementById("stats-hud-mana-glow"), 166 * manaRatio, "width");
                this._hudSchreib(document.getElementById("stats-hud-mana-text"), `${mana}/${manaMax}`);
            }
        }
        // V8.14 — HP-niedrig-Pulse: bei < 30 % bekommt der HUD eine
        // pulsierende rote Aura via CSS-Animation. Über 30 % wieder ruhig.
        const hud = document.getElementById("stats-hud");
        if (hud) {
            if (hpRatio < 0.3) hud.classList.add("stats-hud-low");
            else hud.classList.remove("stats-hud-low");
            // DIE FLÄCHE NACH GESETZ (spielgang.K3): die Leiste zeigt, was der Spieler braucht. Ruht jede ihrer Größen —
            // Leben und Ausdauer voll, Mana voll (oder außerhalb von pfad), kein Bogen gespannt — seit STATS_RUHE_S, weicht
            // sie (`ruht`); jede Abweichung holt sie im selben Takt zurück, der Bogen frame-genau (`_bogenHudZeige`).
            const regt = hp < hpMax || stam < stamMax || manaMangel || !!p._bogenDraw;
            if (regt) this.state._statsHudRegtT = currentTime;
            const seit = this.state._statsHudRegtT;
            this._statsHudRuht(!regt && (seit === undefined || currentTime - seit >= AnazhRealm.STATS_RUHE_S));
        }
        // Tooltip alle 1 s aktualisieren (slow stats ändern sich selten —
        // nur bei Soul/Equipped/Boost-Wechsel). Throttle damit Hover keine
        // permanenten Re-Builds triggert.
        const ttLast = this.state._statsHudTooltipLastTick || 0;
        if (currentTime - ttLast < 1.0) return;
        this.state._statsHudTooltipLastTick = currentTime;
        // M5 (V18.157, Befund 15) — die Boost-Chips zählen LIVE (im selben 1-s-Takt).
        this._tickBoostChips();
        const tooltip = document.getElementById("stats-hud-tooltip");
        if (!tooltip) return;
        const stats = (this.state.player && this.state.player.stats) || null;
        if (!stats) {
            this._hudSchreib(tooltip, this._t("kern.stats-leer"));
            return;
        }
        const lines = [
            this._t("kern.stat-schaden", { wert: (stats.damage || 0).toFixed(1) }),
            this._t("kern.stat-rueckschlag", { wert: (stats.knockback || 0).toFixed(1) }),
            // KAMPF-GEFÜHL — das Tempo liest die EINE Schwung-Quelle (Schwünge/s =
            // 1/Dauer ∝ 1/√I des Gehaltenen), nicht mehr die attackSpeed-Tag-Parallel-
            // Wahrheit (die als Kreatur-Profil weiterlebt — ihr Körper ist ihre Substanz).
            this._t("kern.stat-angriffstempo", { wert: (1 / this._playerSwingDauer()).toFixed(2) }),
            this._t("kern.stat-geschwindigkeit", { wert: (stats.speed || 0).toFixed(2) }),
            this._t("kern.stat-sprungkraft", { wert: (stats.jumpPower || 0).toFixed(2) }),
            this._t("kern.stat-praezision", { wert: (stats.precision || 0).toFixed(2) }),
            this._t("kern.stat-verteidigung", { wert: (stats.defense || 0).toFixed(1) }),
            this._t("kern.stat-magie-resist", { wert: (stats.magicResist || 0).toFixed(2) }),
            this._t("kern.stat-hitze-resist", { wert: (stats.heatResist || 0).toFixed(2) }),
        ];
        // Plus equipped + boosts kurz
        const eq = (this.state.player && this.state.player.equipped) || {};
        if (eq.tool) lines.push(this._t("kern.stat-werkzeug", { wert: eq.tool }));
        if (eq.weapon) lines.push(this._t("kern.stat-waffe", { wert: eq.weapon }));
        if (eq.armor) lines.push(this._t("kern.stat-ruestung", { wert: eq.armor }));
        const boosts = (this.state.player && this.state.player.boosts) || [];
        const now = this.state.spielZeit; // die Boosts laufen auf der Welt-Uhr ab (`addPlayerBoost`)
        const activeBoosts = boosts.filter((b) => b.expiresAt > now);
        if (activeBoosts.length > 0) {
            lines.push(this._t("kern.stat-boosts", { wert: activeBoosts.length }));
        }
        // <br>-getrennt damit das Tooltip schmal bleibt
        this._hudSchreib(tooltip, lines.join("<br>"), "html");
    }

    // ### Atmosphäre-Wurzel-Helper ###
    // Jede Atmosphäre-Schicht emergiert aus dem System, nicht aus Tabellen. Methoden mit dem
    // ATMOSPHERE-Marker prüft audit-strict (Atmosphäre-Hardcode-Audit: if-Type-Maps, Magic-Hz).

    // [ATMOSPHERE] Affinity-Pick: der Kandidat, dessen Compound-Tags am stärksten mit dem Welt-Feld an
    // (x, z) resonieren — Dot-Product über lebendig/dichte/glut/magieleitung, plus noise-Anteil (sonst
    // immer dieselbe Soul je Region). Liefert {pick, scoreMap} (Tests prüfen die Diskrimination).
    _affinityPickFromCandidates(candidates, fieldAtPos, noise = 0.15, rng = this._faunaRng()) {
        if (!Array.isArray(candidates) || candidates.length === 0) {
            return { pick: null, scoreMap: {} };
        }
        if (!fieldAtPos || typeof fieldAtPos !== "object") {
            // Ohne Welt-Feld kein Affinity-Pick → erster Kandidat
            return { pick: candidates[0], scoreMap: {} };
        }
        const axes = ["lebendig", "dichte", "glut", "magieleitung"];
        let bestPick = null;
        let bestScore = -Infinity;
        const scoreMap = {};
        for (const cand of candidates) {
            const tags = cand.tags || {};
            let score = 0;
            for (const ax of axes) {
                const fieldVal = fieldAtPos[ax] || 0;
                const tagVal = tags[ax] || 0;
                score += fieldVal * tagVal;
            }
            // Noise: kleine Streuung, damit nicht jeder Spawn identisch ist — aus dem Strom des Aufrufers (Γ5)
            score += (rng() - 0.5) * noise;
            scoreMap[cand.name || cand.id || "(unnamed)"] = score;
            if (score > bestScore) {
                bestScore = score;
                bestPick = cand;
            }
        }
        return { pick: bestPick, scoreMap };
    }

    // [ATMOSPHERE] Emotion-Modulator (pure): wendet die sechs Emotions-Achsen einer modSpec an
    // ({ joy: +0.1, awe: ×1.5, … }): Präfix '×' bzw. `mul` multipliziert, '+' bzw. `add` addiert
    // (Default additiv).
    _emotionModulate(baseValue, modSpec, emotions) {
        if (typeof baseValue !== "number" || !Number.isFinite(baseValue)) return baseValue;
        const e = emotions || (this.state.player && this.state.player.emotions) || {};
        const axes = ["joy", "awe", "sorrow", "hope", "peace", "chaos"];
        let result = baseValue;
        for (const ax of axes) {
            if (!modSpec || modSpec[ax] === undefined || modSpec[ax] === null) continue;
            const eVal = Math.max(0, Math.min(1, e[ax] || 0));
            const m = modSpec[ax];
            if (typeof m === "number") {
                result += m * eVal; // Additiv-Default
            } else if (m && typeof m === "object") {
                if (typeof m.mul === "number") result *= 1 + (m.mul - 1) * eVal;
                if (typeof m.add === "number") result += m.add * eVal;
            }
        }
        return result;
    }

    // DER LICHT-TAKT (K11) — der EINE Schreiber des Licht-Pools und der Fenster-Glut, je Bild vor dem Render (`_gameLoopTick`).
    // Die Plätze gehen an die Leuchtquellen, deren Reichweite dem Auge am nächsten kommt (`_leuchtQuellen`: das Licht des
    // Auges, jede Glut und jede Quelle mit Datum im Verzeichnis (die Laternen der Pläne), das wache Tor; neu gewählt, wenn ein
    // Eingang der Wahl wechselt (`_leuchtWahlLage`), nach `wahlM` Weg und nach jedem Sprung der Uhr, `_uhrSetzen`). Ein Platz hält seine Quelle, solange sie gewählt
    // ist; eine abgewählte blendet in `blendeS` aus, erst der freie Platz nimmt die nächste auf, und sie blendet ein — kein Licht springt. Die Stärke je Bild: das Emitter-
    // Datum in Candela ÷ die Einheit der EINEN Skala (`_leuchtStaerke`) × Masse (die Fläche der Glut) × Flackern auf der
    // Bild-Uhr (fachwerk `lichtFlackern`) × Schaltplan (`_lichtSchaltplan`) × Blende. Der Ort steht in der Welt (der Stoff rechnet
    // ihn mit der Kamera seines Renderers). Unabhängig vom Klang. Lesbar für Linsen: `_leuchtPool.plaetze` (Quelle, Welt-Ort,
    // Stärke, Reichweite, Abfall, Kern, lineare Farbe, Himmels-Ersatz, Blende). Die Farbe aus der Farbtemperatur (`_lichtLinear`).
    // DER LICHT-TAKT IST EIN GANG DER STUNDE (A210, Paket 6): jeder Zeitplan in ihm (die Glut je Datum, die Wahl, die Stärke
    // jedes Platzes, die Karte) liest EINE Lage der Zeitpläne (`_zeitplanFest`) — bis hier rechnete jeder Ruf die Sonne für sich
    _leuchtTakt() {
        return this._zeitplanFest(() => this._leuchtTaktGang());
    }

    _leuchtTaktGang() {
        const st = this.state;
        const atmo = st.atmoUniforms;
        const cam = st.camera;
        if (!atmo || !cam) return; // vor der Welt: kein Stoff liest den Pool
        const LP = AnazhRealm.LICHT_POOL;
        const LG = globalThis.__fachwerkCore.LICHT_GESETZ;
        const pool =
            this._leuchtPool ||
            (this._leuchtPool = {
                t: -Infinity,
                uhr: -Infinity,
                x: NaN,
                y: NaN,
                z: NaN,
                wahl: [],
                alle: [],
                halter: new Array(LP.plaetze).fill(null),
                blende: new Float32Array(LP.plaetze),
                plaetze: [],
            });
        // DIE GLUT IST EIN GEDÄCHTNIS (A210; Band: Epic UE 4.26 „Cached Shadow Maps“ (2020) — das Stehende einmal, nicht je Bild):
        // ihre Farbe je Datum ist eine Funktion von Gesetz (`LICHT_GESETZ`, `EINHEIT_LX`) und Stunde (die Lage der Zeitpläne) — bei
        // Tag und in tiefer Nacht steht sie, und die Bühne der Meister-Welt zahlte sie je Bild (17.12.: 0,11–0,29 ms bei Tag, nichts
        // brannte). Sie rechnet nur, wenn ein Eingang wechselt oder ihr Wert nicht mehr der geschriebene ist (ein Tausch des Stoffs)
        const zp = this._zeitplanJetzt();
        const gl = pool.glut || (pool.glut = { LG: null, WL: null, nacht: NaN, abend: null, farbe: new Map() });
        const glutGleich = gl.LG === LG && gl.WL === __weltLicht && gl.nacht === zp.nacht && gl.abend === zp.abend;
        for (const k in atmo.lichtGlut) {
            const v = atmo.lichtGlut[k].value;
            const f = gl.farbe.get(k);
            if (glutGleich && f && f[0] === v.r && f[1] === v.g && f[2] === v.b) continue;
            this._lichtLinear(LG[k], v).multiplyScalar(
                (this._leuchtFlaeche(LG[k]) / __weltLicht.EINHEIT_LX) * this._lichtSchaltplan(LG[k])
            );
            if (f) [f[0], f[1], f[2]] = [v.r, v.g, v.b];
            else gl.farbe.set(k, [v.r, v.g, v.b]);
        }
        [gl.LG, gl.WL, gl.nacht, gl.abend] = [LG, __weltLicht, zp.nacht, zp.abend];
        const cp = cam.position;
        // Wahl-Takt und Blende sind ein GANG zu ihrem Fixpunkt (ein, aus), keine Phase des Bilds: sie gehen mit der Wanduhr
        // wie das Laden — unter der stehenden Bild-Uhr der Bühne (A9) blendete sonst keine Quelle je ein
        const jetzt = performance.now() / 1000;
        const schritt = Math.max(0, jetzt - pool.uhr) / LP.blendeS;
        pool.uhr = jetzt;
        // DIE GLIEDER DES LICHT-TAKTS IN DER BUCH-UHR (A210, Paket 6): die Kachel der Meister-Welt nannte „_leuchtTakt 4,7 ms“ als
        // EINEN Teil (17.12. 15:51), node maß Wahl + Karte 0,026 ms — jeder Schnitt hier gibt die Zeit seit dem letzten seinem Glied
        // (Glut und Plätze bleiben `_leuchtTakt`, der Rest heißt nach seiner Methode); eine Lesung der Wanduhr je Glied (Tracy ≈ 2 ns).
        this._perfSenseLap("_leuchtTakt");
        this._leuchtWahl(pool, cam, jetzt);
        this._perfSenseLap("_leuchtWahl");
        // die Plätze: gewählt bleibt und blendet ein, abgewählt blendet aus, der freie Platz nimmt die nächste Gewählte
        const H = pool.halter;
        for (let k = 0; k < H.length; k++) {
            const neu = H[k] && pool.wahl.find((w) => w.id === H[k].id);
            if (neu) {
                H[k] = neu;
                pool.blende[k] = Math.min(1, pool.blende[k] + schritt);
            } else if (H[k]) {
                pool.blende[k] = Math.max(0, pool.blende[k] - schritt);
                if (pool.blende[k] === 0) H[k] = null;
            }
        }
        for (const w of pool.wahl) {
            if (H.some((h) => h && h.id === w.id)) continue;
            const frei = H.indexOf(null);
            if (frei < 0) break;
            H[frei] = w;
            pool.blende[frei] = Math.min(1, schritt);
        }
        const c = this._leuchtC || (this._leuchtC = new THREE.Color());
        const t = this._bildZeit; // das Flackern auf der Bild-Uhr (A9)
        pool.plaetze.length = 0;
        for (let k = 0; k < H.length; k++) {
            const q = H[k];
            const lage = atmo.lichtLage[k].value;
            const farbe = atmo.lichtFarbe[k].value;
            const roh = q ? this._leuchtStaerke(q, t) : 0;
            const I = roh * pool.blende[k];
            // DER NERV DER WAHL (A210): die Wahl nimmt nur, was brennt (`_leuchtQuellen`) — ein gewählter Platz ohne Stärke ist
            // ein Licht, das die gemerkte Wahl alt hält: ein Eingang fehlt in `_leuchtWahlLage` (EINMAL je Quelle laut). Mutante
            // „ohne-nacht“ (die Stunde fehlt im Schlüssel): nach dem Sprung auf Tag 181 alte Quellen, der Nerv feuert; ohne sie still
            if (q && !(roh > 0) && pool.wahl.includes(q) && !(pool.alt || (pool.alt = new Set())).has(q.id)) {
                pool.alt.add(q.id);
                this._bruchMelden(`LICHT ALT GEWÄHLT: ${q.quelle} bei ${(+q.x).toFixed(1)} ${(+q.z).toFixed(1)} steht im Platz ${k} mit Stärke ${roh} (Schwelle > 0, die Wahl nimmt nur Brennendes) — ein Eingang der Wahl fehlt im Schlüssel · Täter stamm/dirigent-kern.js _leuchtWahlLage (platz50)`); // prettier-ignore
            }
            if (!(I > 0)) {
                lage.set(0, 0, 0, 0);
                farbe.set(0, 0, 0, 0);
                atmo.lichtErsatz[k].value = 0;
                atmo.lichtKern[k].value = 0;
                continue;
            }
            if (q.quelle === "stahl") this._stahlGlut(); // das Licht des Stahls folgt der Hand und seiner Glut je Bild
            const L = q.L;
            // das Licht des Auges folgt ihm je Bild
            if (q.quelle === "auge") {
                q.x = cp.x;
                q.y = cp.y;
                q.z = cp.z;
            }
            lage.set(q.x, q.y, q.z, L.reichweiteM);
            this._lichtLinear(L, c);
            // der Bezug des Abfalls in 1 m (fachwerk `lichtAbfall`): der Stoff rechnet (d² + k²)^(−abfall/2), die Stärke trägt (1 + k²)^(abfall/2)
            const k2 = L.kernM * L.kernM;
            const In = I * Math.pow(1 + k2, L.abfall / 2);
            farbe.set(c.r * In, c.g * In, c.b * In, L.abfall);
            atmo.lichtErsatz[k].value = L.ersatz ? 1 : 0;
            atmo.lichtKern[k].value = k2;
            pool.plaetze.push({
                quelle: q.quelle,
                x: q.x,
                y: q.y,
                z: q.z,
                staerke: I,
                reichweite: L.reichweiteM,
                abfall: L.abfall,
                kern: L.kernM,
                farbe: [c.r, c.g, c.b],
                ersatz: !!L.ersatz,
                blende: pool.blende[k],
            });
        }
        this._perfSenseLap("_leuchtTakt");
        // DIE LICHT-KARTE: jede Quelle ohne Platz trägt ihr Licht dort (`_lichtKarteTakt`)
        this._lichtKarteTakt(pool, cam);
        this._perfSenseLap("_lichtKarteTakt");
        // DER WURF (schatten.K5): die wichtigste Quelle im Blick wirft — derselbe Platz, seine Karte (`_lichtWurfTakt`)
        this._lichtWurfWenn(pool, cam);
        this._perfSenseLap("_lichtWurfWenn");
    }

    // DER WURF ZIEHT AN SEINER ÄNDERUNG (studio14 7.12.; Gebot 7 — Band: Epic, UE 4.26 „Cached Shadow Maps“ (2020): das Stehende
    // gecacht, drei Punktlichter Shadow Depths 14,89 → 0,9 ms): bis hier fragte der Licht-Takt den Wurf (`_lichtWurfTakt`) in jedem
    // Bild, und der zog seinen Würfel im Takt neu (sechs Seiten der ganzen Szene alle 3–8 Bilder, ob sich etwas regte oder nicht) —
    // an 4851 nachts 3,05 ms je Bild im Glied `_leuchtTakt` (STROM 7.12. 20:18, Pegel 0,34 ↔ 3,69 ms, je nachdem, ob die Laterne
    // wichtig genug war zu werfen). Jetzt fragt er ihn nur, wenn sich sein Grund ändert: die Plätze und ihre Lage, die Belichtung
    // (in Viertel-Blenden), die Kamera (1 m, ≈ 3°: die Wahl der Wichtigsten folgt dem Auge), die Spur eines Werfers, den der letzte
    // Würfel zeichnete (`_wurfZahl`: Lage, Drehung, Versionen der Instanzen — ein Leib, der geht, ein Satz, der rückt), und die Tiere
    // in der Reichweite der Quelle. Nach einem Grund fragt er ihn `LICHT_WURF.takt` + 1 Bilder lang (der Wurf zieht in seinem Takt
    // genau einmal), dann ruht er. Der Wind im Schatten einer Laterne zieht nicht mehr nach.
    // JE SEITE NACH IHREM PREIS (A210, Paket 6 — Band: Epic, UE5 „Virtual Shadow Maps“ (2022): nur die Seiten, die bewegte Geometrie
    // berührt, zeichnen neu; UE 4.26: drei Punktlichter 14,89 → 0,9 ms): ein Wesen, das am Markt geht, zog bis hier den GANZEN
    // Würfel (sechs Mal die Szene) — 37 Wesen in der Reichweite: `_lichtWurfWenn` 2,2–5,9 ms im Mittel, ein Wurf hielt ein Bild
    // 40,6 ms (Meister-Welt nachts, 17.12. 17:14). Jetzt trägt jede Regung nur die Seiten, in die sie wirft (`wurfSeiten`), in
    // `offen`; die Wache zieht EINE offene Seite (die am längsten offene), wenn ihre Schuld beglichen ist (Gebot 7: die Kosten an
    // der Änderung). Eine neue Wahl oder Lage zieht den Würfel ganz (alle Seiten zeichnen von einer neuen Quelle).
    _lichtWurfWenn(pool, cam) {
        // DIE SCHULD: jedes Bild trägt ein, was es kostete (Wache, Seite, ganzer Zug), und zahlt `seiteMs` ab — eine Seite zieht erst,
        // wenn die Schuld beglichen ist; so hält das Mittel über jedes Fenster ≤ `seiteMs`, gleich was eine Seite am Gerät kostet
        const t0 = performance.now();
        this._lichtWurfSchau(pool, cam);
        const Wa = this._lichtWurfK && this._lichtWurfK.wache;
        if (Wa) Wa.schuld = Math.max(0, Wa.schuld + performance.now() - t0 - AnazhRealm.LICHT_WURF.seiteMs);
    }

    _lichtWurfSchau(pool, cam) {
        const W = this._lichtWurfK;
        if (!W || W.neu) return this._lichtWurfZug(pool, cam, W);
        const LW = AnazhRealm.LICHT_WURF;
        const Wa = this._lichtWurfWache(W);
        Wa.bild++;
        const sig = Wa.neu;
        const [best, l] = this._lichtWurfSig(pool, cam, W, sig);
        const L = W.licht;
        let grund = sig.length !== Wa.sig.length;
        for (let i = 0; !grund && i < sig.length; i++) grund = sig[i] !== Wa.sig[i];
        let offen = 0;
        if (W.id && L) {
            // die Wesen in der Reichweite: je Seite eine Zahl über die Wesen, deren Leib (Kugel `wesenM` über dem Fuß) in sie wirft
            const P = L.position;
            const r2 = L.distance * L.distance;
            const H = Wa.wesenNeu;
            H.fill(0);
            for (const c of this.state.creatures || []) {
                const p = c && c.position;
                if (!p || (p.x - P.x) ** 2 + (p.z - P.z) ** 2 > r2) continue;
                let h = Math.round(p.x * 4);
                h = (Math.imul(h, 31) + Math.round(p.z * 4)) | 0;
                h = (Math.imul(h, 31) + Math.round((c.rotation ? c.rotation.y : 0) * 20)) | 0;
                const m = AnazhRealm.wurfSeiten(p.x - P.x, p.y + LW.wesenM - P.y, p.z - P.z, LW.wesenM);
                for (let k = 0; k < 6; k++) if ((m >> k) & 1) H[k] = (Math.imul(H[k], 31) + h) | 0;
            }
            for (let k = 0; k < 6; k++) if (H[k] !== Wa.wesen[k]) offen |= 1 << k;
            [Wa.wesen, Wa.wesenNeu] = [H, Wa.wesen];
        }
        // die Spur der Werfer des letzten Würfels (dieselbe Spur wie die Karte des Stehenden der Kaskaden, `_schattenTeilWacht`):
        // ein Leib, der rückt, trägt die Seiten seiner alten und seiner neuen Kugel; ein Satz von Instanzen, der nur seine Version hob
        // (Glied 4 der Spur), die Seiten, in denen eine Instanz in der Reichweite rückte (`_wurfNah`); jede andere Regung alle
        if (!grund && W.id && L) {
            const NZ = AnazhRealm.WURF_SPUR,
                NB = AnazhRealm.WURF_BEZUG;
            const SATZ = 4;
            for (let j = 0; offen !== 63 && j < Wa.werfer.length; j++) {
                const o = Wa.werfer[j];
                Wa.zj.length = 0;
                Wa.bj.length = 0;
                this._wurfZahl(o, Wa.zj, Wa.bj);
                let alle = false;
                for (let q = 0; !alle && q < NB; q++) alle = Wa.bj[q] !== Wa.bezug[j * NB + q];
                let satz = false,
                    spur = false;
                for (let q = 0; q < NZ; q++)
                    if (Wa.zj[q] !== Wa.zahl[j * NZ + q]) {
                        if (q === SATZ) satz = true;
                        else spur = true;
                    }
                if (alle || (spur && o.instanceMatrix)) offen = 63;
                else if (spur) {
                    const m = this._wurfMaske(o, L.position);
                    offen |= Wa.maske[j] | m;
                    Wa.maske[j] = m;
                } else if (satz) {
                    this._wurfNah(o, L.position, L.distance, Wa.nj, 0);
                    for (let k = 0; k < 6; k++) if (Wa.nj[k] !== Wa.nah[j * 6 + k]) offen |= 1 << k;
                    for (let k = 0; k < 6; k++) Wa.nah[j * 6 + k] = Wa.nj[k];
                }
                for (let q = 0; q < NZ; q++) Wa.zahl[j * NZ + q] = Wa.zj[q];
                for (let q = 0; q < NB; q++) Wa.bezug[j * NB + q] = Wa.bj[q];
            }
        }
        for (let k = 0; k < 6; k++) if ((offen >> k) & 1 && !((Wa.offen >> k) & 1)) Wa.seit[k] = Wa.bild;
        Wa.offen |= offen;
        if (grund) {
            [Wa.sig, Wa.neu] = [sig, Wa.sig];
            Wa.nach = LW.takt + 1;
        }
        if (Wa.nach <= 0 && Wa.offen && Wa.schuld <= 0) {
            // EINE Seite: die am längsten offene
            let k0 = -1;
            for (let k = 0; k < 6; k++) if ((Wa.offen >> k) & 1 && (k0 < 0 || Wa.seit[k] < Wa.seit[k0])) k0 = k;
            return this._lichtWurfZug(pool, cam, W, 1 << k0);
        }
        if (Wa.nach <= 0) {
            // DER NERV DER WACHE (A210): ruht der Würfel, steht er dort, wo die Wahl wirft — derselbe Platz, dieselbe Lage, dieselbe
            // Reichweite. Steht er anderswo, fehlt dem Schlüssel ein Eingang des Würfels (Mutante „ohne-lage“: die Laterne rückt
            // 2 m, der Würfel bleibt — der Nerv feuert; ohne sie still). O(1) auf Werten, die die Wahl ohnehin las
            if (l && L && W.id === pool.halter[best].id && !Wa.bruch) {
                const P = L.position;
                if (P.x !== l.x || P.y !== l.y || P.z !== l.z || L.distance !== l.w) {
                    Wa.bruch = true;
                    this._bruchMelden(`WURF STEHT ALT: der Würfel von ${W.id} ruht bei ${P.x.toFixed(2)} ${P.y.toFixed(2)} ${P.z.toFixed(2)} r ${L.distance}, die Wahl wirft bei ${l.x.toFixed(2)} ${l.y.toFixed(2)} ${l.z.toFixed(2)} r ${l.w} (Schwelle: gleich, der Würfel zeichnet von der Lage der Quelle) — ein Eingang fehlt im Schlüssel der Wache · Täter stamm/dirigent-kern.js _lichtWurfWenn (platz50)`); // prettier-ignore
                }
            }
            return;
        }
        Wa.nach--;
        this._lichtWurfZug(pool, cam, W);
    }

    // DER SCHLÜSSEL IST DIE WAHL, NICHT IHRE EINGÄNGE (A210, Paket 6 — Band: UE 4.26 „Cached Shadow Maps“, s. o.): der Würfel
    // zeichnet die Szene von der Lage EINER Quelle aus; Auge, Belichtung und die Plätze der anderen Quellen gehen nur über die
    // Wahl (`_lichtWurfWahl`, dieselbe reine Funktion wie im Wurf) in sein Bild. Bis hier stand jede ihrer Eingänge im Schlüssel:
    // ein Schritt (1 m), ein Blick (≈ 3°), eine Viertelblende, eine Laterne fern im Pool zog den ganzen Würfel neu, obwohl dieselbe
    // Quelle am selben Ort warf (Meister-Welt nachts am Markt: `_lichtWurfWenn` 1,5–1,8 ms je Bild, 17.12. 16:26). Ein ganzer Zug
    // (`_lichtWurfZug`) legt ihn als den gezeichneten ab — die Wache zieht danach nicht noch einmal ganz
    _lichtWurfSig(pool, cam, W, sig) {
        sig.length = 0;
        const best = this._lichtWurfWahl(pool, cam, W);
        const l = best < 0 ? null : this.state.atmoUniforms.lichtLage[best].value;
        if (l) sig.push(best, pool.halter[best].id, l.x, l.y, l.z, l.w);
        else sig.push(-1);
        return [best, l];
    }

    // DAS GEDÄCHTNIS DER WACHE (je Wurf): die Wahl, die Werfer des Würfels mit Spur, Seiten und Zahl je Seite, die Wesen je Seite,
    // die offenen Seiten und seit wann, die Schuld. Ihr Schlüssel trägt den Code, der sie baute (`bau`, Satz 8 der Denkweise: ein
    // Gedächtnis trägt jede Eingabe): nach einem Tausch dieses Buchs baut die neue Funktion ihre Wache neu, wie kalt geladen — bis
    // bba1c201f5 lebte die Wache des alten Codes weiter (ohne `wesenNeu`), nachts warf `_lichtWurfSchau` in jedem Bild (Akt 219/220,
    // 3572 Würfe, die Meister-Welt lud neu). DER SCHLÜSSEL IST DIE FORM, NICHT DAS FUNKTIONS-OBJEKT (Tausch-Bild, A210 — Band: RAIL /
    // W3C Long Tasks, 50 ms je Aufgabe): jeder Tausch dieses Buchs gibt der Funktion ein neues Objekt, auch bei gleichem Text — die
    // Wache fiel und zog im ersten Bild danach den GANZEN Würfel (sechs Mal die Szene, am Markt ein Bild 40,6 ms; der Tausch hielt das
    // Bild 105–119 ms, Meister-Welt 17.12. 17:40/17:55). Trägt die alte Wache jedes Feld der neuen in derselben Art
    // (`wurfWacheTraegt`), ist sie dasselbe Gedächtnis derselben Eingänge und bleibt; eine neue Form baut neu wie kalt geladen
    _lichtWurfWache(W) {
        const alt = W.wache;
        if (alt && alt.bau === this._lichtWurfWache) return alt;
        const neu = this._lichtWurfWacheNeu();
        if (alt && AnazhRealm.wurfWacheTraegt(alt, neu)) return ((alt.bau = neu.bau), alt);
        // NERV wurf-steht-alt: fiel eine Wache beim Tausch, zeichnet das erste Bild alle 6 Seiten neu (Soll 0, gemessen 25,4 ms)
        if (alt) this._bruchMelden("WURF-STEHT-ALT (wurf-steht-alt): die Wache des Wurfs fiel beim Tausch, das erste Bild zeichnet 6 Seiten neu (Soll 0) · stamm/dirigent-kern.js _lichtWurfWache"); // prettier-ignore
        return (W.wache = neu);
    }

    _lichtWurfWacheNeu() {
        const sechs = () => [0, 0, 0, 0, 0, 0];
        return {
            bau: this._lichtWurfWache,
            sig: [],
            neu: [],
            werfer: [],
            drin: new Set(),
            zahl: [],
            bezug: [],
            nah: [],
            maske: [],
            zj: [],
            bj: [],
            nj: sechs(),
            wesen: sechs(),
            wesenNeu: sechs(),
            offen: 0,
            seit: sechs(),
            bild: 0,
            schuld: 0,
            nach: 0,
        };
    }

    // EIN RUF DES WURFS (`_lichtWurfWenn`): zieht er seinen Würfel, merkt die Wache, was er zeichnete — jeden Werfer mit seiner Spur,
    // seinen Seiten und seiner Zahl je Seite; zog er nur Seiten (`seiten`), kommen die neuen Werfer hinzu, die alten bleiben. Seinen
    // Preis trägt die Schuld der Wache (`_lichtWurfWenn`)
    _lichtWurfZug(pool, cam, W0, seiten = 63) {
        // r184 setzt im Zug des Würfels (`updateShadow`) seine eigene Zeichen-Funktion — gemerkt wird darum IN `renderShadow`, um sie herum
        const R = this.state.renderer;
        const roh = W0 && W0.roh;
        const rs = roh && typeof roh.renderShadow === "function" ? roh.renderShadow : null;
        const eigen = !!roh && Object.prototype.hasOwnProperty.call(roh, "renderShadow");
        const k0 = W0 ? W0.karten : -1;
        const gezeichnet = rs && R && typeof R.getRenderObjectFunction === "function" ? new Set() : null;
        if (gezeichnet)
            roh.renderShadow = function (frame) {
                const f = R.getRenderObjectFunction();
                R.setRenderObjectFunction(function (o, s, c, g, m, gr, l, cl, p) {
                    gezeichnet.add(o);
                    return f ? f(o, s, c, g, m, gr, l, cl, p) : R.renderObject(o, s, c, g, m, gr, l, cl, p);
                });
                try {
                    return rs.call(this, frame);
                } finally {
                    R.setRenderObjectFunction(f);
                }
            };
        try {
            this._lichtWurfTakt(pool, cam, seiten);
        } finally {
            if (gezeichnet) {
                if (eigen) roh.renderShadow = rs;
                else delete roh.renderShadow;
            }
        }
        const W = this._lichtWurfK;
        if (!W || W.karten === k0) return;
        const Wa = this._lichtWurfWache(W);
        Wa.offen &= ~W.seiten;
        if (!gezeichnet) return;
        const P = W.licht.position;
        if (W.seiten === 63) {
            Wa.werfer.length = Wa.zahl.length = Wa.bezug.length = Wa.nah.length = Wa.maske.length = 0;
            Wa.drin.clear();
            this._lichtWurfSig(pool, cam, W, Wa.sig);
            Wa.nach = 0;
        }
        for (const o of gezeichnet) {
            if (Wa.drin.has(o)) continue;
            Wa.drin.add(o);
            const j = Wa.werfer.push(o) - 1;
            this._wurfZahl(o, Wa.zahl, Wa.bezug);
            this._wurfNah(o, P, W.licht.distance, Wa.nah, j * 6);
            Wa.maske[j] = this._wurfMaske(o, P);
        }
    }

    // DER SCHREIBER DER LICHT-KARTE (`LICHT_KARTE`, gelesen von `_lichtKarteTerm`): jede Quelle der Wahl (`pool.alle`) ohne Platz —
    // die ein- oder ausblendende mit 1 − ihrer Blende — trägt in jede Zelle ihrer Reichweite, je Lage über dem Boden, E · (Quelle −
    // Lage)/d (E = Stärke ohne Flackern × fachwerk `lichtAbfall`, dasselbe Gesetz wie der Platz) und E · Farbe (`_lichtKarteFleck`).
    // DIE KOSTEN AN DER ÄNDERUNG (Gebot 7, Lehre 25): die Karte hält je Quelle ihren Beitrag (`beitrag`: Stärke und Ort) — ändert
    // sich die Stärke einer Quelle (Blende, Schaltplan, Glut), trägt sie nur ihren Unterschied ein (ihr Fleck, nie die Karte), kommt
    // eine hinzu oder geht eine, ebenso. EINE NEUE MITTE (nach `nachM` Weg) baut die Karte neu im Hintergrund des Takts (Lehre 14):
    // je Bild Quellen bis `bauMs` und höchstens `hoehenJeBild` Höhen des Bodens, nur unter einem Fleck (`_lichtKarteFleck`) — die
    // alte Mitte trägt, bis die neue steht (ihr Gitter deckt den Weg). Hochgeladen wird nach jeder Änderung das Rechteck,
    // das sie traf. Bis hier schrieb die Karte jede Änderung ganz: 42 Laternen der Stadt 20,1 ms je Schrift (Radeon,
    // nacht-lichter-2), je Blendstufe einmal.
    _lichtKarteTakt(pool, cam) {
        const LK = this.state.atmoUniforms.lichtKarte;
        if (!LK) return;
        const t0 = performance.now();
        const K = AnazhRealm.LICHT_KARTE;
        const n = K.texel;
        const zm = K.zelleM;
        // DAS GITTER FOLGT SEINEM GESETZ (licht6, heißer Tausch): trägt die Textur nicht `texel`, schreibt die Karte nicht — die
        // Stoffe legen das Gitter ihres Gesetzes an, wenn sie bauen (`_lichtKarteTerm`), dann baut die Karte von vorn. Bis hier
        // legte der Takt dasselbe Gitter neu an: die gebundenen Stoffe zeichneten mit der freigegebenen Textur, das Bild stand schwarz
        if (LK.gitter.image.width !== n) return void (this._lichtKarteZ = null);
        // der Boden einer Zelle ist NaN, bis ein Fleck ihn fragt (`_lichtKarteFleck`)
        const gitter = () => ({
            boden: new Float32Array(n * n).fill(NaN),
            d: [new Float64Array(n * n * 3), new Float64Array(n * n * 3)],
            c: new Float64Array(n * n * 3),
            e: new Float64Array(n * n),
        });
        const Z =
            this._lichtKarteZ ||
            (this._lichtKarteZ = {
                mx: NaN,
                mz: NaN,
                g: null,
                beitrag: new Map(),
                bau: null,
                hoehen: new Map(),
                schriften: 0,
                baue: 0,
                flecken: 0,
                hoehenGefragt: 0,
                msMax: 0,
                bauMs: 0,
                offen: 0,
                soll: null,
                pruefen: false,
            });
        Z.hoehenRest = K.hoehenJeBild; // die Höhen dieses Bilds (`_lichtKarteFleck`)
        // DAS SOLL: je Quelle ohne Platz ihre Stärke × (1 − Blende), die Blende in `blendeStufen` Stufen. DIE KOSTEN AN DER
        // ÄNDERUNG (nacht-fenster-glas, Gebot 7): die Stärken der Wahl rechnet die Karte, wenn die Wahl wechselt (`pool.alle`) oder
        // die Stunde ihren Schaltplan (`_zeitplanJetzt`), je Bild nur die Quellen der Plätze — und den Unterschied prüft sie nur, wenn
        // sich eins davon regte, ein Rest offen blieb oder eine neue Mitte steht. Das Dorf trägt je wachem Fenster eine Quelle: bis
        // hier rechnete jedes Bild jede Quelle der Wahl samt ihrem Schaltplan (je Quelle die Sonne).
        const S = this._zeitplanFest(() => {
            const g = this._zeitplanJetzt();
            const A = Z.soll;
            if (
                A &&
                A.alle === pool.alle &&
                A.nacht === g.nacht &&
                A.abend === g.abend &&
                A.plan === this._lichtZeitplan
            )
                return A;
            const basis = new Map();
            for (const q of pool.alle) {
                if (q.quelle === "auge" || q.quelle === "stahl" || q.L.ersatz) continue;
                const I = this._leuchtStaerke(q, 0, true);
                if (I > 0) basis.set(q.id, { q, I, x: q.x, y: q.y, z: q.z });
            }
            const plan = this._lichtZeitplan;
            return (Z.soll = {
                alle: pool.alle,
                nacht: g.nacht,
                abend: g.abend,
                plan,
                basis,
                soll: basis,
                platz: [],
                neu: true,
            });
        });
        const platz = [];
        for (let k = 0; k < pool.halter.length; k++) {
            const h = pool.halter[k];
            if (!h || !S.basis.has(h.id) || platz.some((p) => p[0] === h.id)) continue;
            platz.push([h.id, Math.round((1 - pool.blende[k]) * K.blendeStufen) / K.blendeStufen]);
        }
        let regt = S.neu;
        if (
            regt ||
            platz.length !== S.platz.length ||
            platz.some((p, i) => p[0] !== S.platz[i][0] || p[1] !== S.platz[i][1])
        ) {
            const soll = new Map(S.basis);
            for (const [id, w] of platz) {
                const b = S.basis.get(id);
                if (w > 0) soll.set(id, { q: b.q, I: b.I * w, x: b.x, y: b.y, z: b.z });
                else soll.delete(id);
            }
            Object.assign(S, { soll, platz, neu: false });
            regt = true;
        }
        const soll = S.soll;
        // LICHT WEG GEHT VOR (mensch.netz.stoffwechsel S1, `_lichtKarteWeg`): eine ERLOSCHENE Quelle verlässt die Karte am Anfang des
        // Takts — vor dem Bau der neuen Mitte, vor dem halben Fleck, vor jedem Zugang —, im Budget des Takts; Licht hinzu darf warten
        const weg = Z.g ? this._lichtKarteWeg(Z, S, soll, t0 + K.bauMs, LK) : null;
        // DIE NEUE MITTE im Hintergrund: erst die Höhen, dann die Quellen des Solls, je Bild bis zur Frist
        const cp = cam.position;
        // DIE MITTE SCHIEBT (nacht-licht-klasse, Gebot 7): steht ein Gitter, wartet die neue Mitte, bis kein Fleck halb steht
        // (`Z.teil`: dann ist das Gitter genau die Summe seiner Beiträge), und trägt es verschoben mit (`_lichtKarteSchub`) — neu
        // rechnet sie nur den Streifen, den der Weg freilegt. Bis hier baute jede Mitte alle Flecken des Solls neu (je Laterne
        // 15 400 Zellen × 2 Lagen): nach jeden 12 m die ganze Karte.
        if (!Z.bau && !(Math.hypot(cp.x - Z.mx, cp.z - Z.mz) <= K.nachM) && !(Z.g && Z.teil && Z.teil.length)) {
            const [tx, tz] = [Math.round(cp.x / zm), Math.round(cp.z / zm)];
            Z.bau = (Z.g && this._lichtKarteSchub(Z, tx, tz, LK.gitter.image.data)) || {
                tx,
                tz,
                g: gitter(),
                beitrag: new Map(),
                liste: null,
                i: 0,
                j: null,
                ms: 0,
            };
        }
        if (Z.bau) {
            const B = Z.bau;
            // DER GRUND DER BÜHNE (studio12): der Wirt einer Bühne der Hülle hat kein Feld — sein Gelände ist ihr Grund, die Ebene in
            // der Höhe `grundDerBuehne` (huelle `B.stelle`); bis hier fragte die Karte dort das Gesetz der Saat (93 m über dem Grund)
            const grund = this.state.grundDerBuehne;
            if (typeof grund === "number" && !B.grund) B.grund = !!B.g.boden.fill(grund);
            // DIE MITTE FRAGT KEINEN BODEN (platz50, Gebot 7): die Höhen fragt erst der Fleck, Zeile um Zeile unter seiner Reichweite
            // (`_lichtKarteFleck`). Bis hier fragte jede neue Mitte alle 256² Zellen, bevor ein Fleck schrieb — ohne eine Quelle
            // (OMEN 17.12., Tag, 0 Quellen: `_leuchtTakt` 2,25 ms je Bild, 7 Höhen je Frist, 9 363 Bilder bis die Mitte stand).
            if (!B.liste) B.liste = [...soll.values()].map((s) => ({ s, r: null }));
            // je Zeile die Spanne der Zellen, die ein Fleck dieser Mitte schrieb ([von, bis]; leer: von > bis)
            if (!B.spanne) B.spanne = Int32Array.from({ length: 2 * n }, (_, k) => (k & 1 ? -1 : n));
            const tb = performance.now();
            // je Quelle ihr Fleck Zeile um Zeile bis zur Frist (`B.j`: die Zeile, an der der nächste Takt weiterschreibt), im
            // Schub nur im freigelegten Rechteck `r`
            while (B.i < B.liste.length && performance.now() - t0 < K.bauMs) {
                const { s, r } = B.liste[B.i];
                const f = this._lichtKarteFleck(B.g, B.tx * zm, B.tz * zm, s, s.I, B.j, t0 + K.bauMs, r);
                for (let j = f ? f.rand[1] : 1, sp = B.spanne; f && j <= f.rand[3]; j++)
                    [sp[2 * j], sp[2 * j + 1]] = [Math.min(sp[2 * j], f.rand[0]), Math.max(sp[2 * j + 1], f.rand[2])];
                if (f && f.weiter != null) {
                    B.j = f.weiter;
                    break;
                }
                B.j = null;
                if (!r) B.beitrag.set(s.q.id, s);
                B.i++;
            }
            // die Bänder der neuen Mitte entstehen Zeile um Zeile in ihrer eigenen Ablage (`_lichtKarteHalb`), bis zur Frist —
            // nur die Spannen, die ein Fleck schrieb (eine Zelle ohne Fleck trägt 0, wie die frische Ablage)
            if (B.i >= B.liste.length) {
                B.ablage = B.ablage || new Uint16Array(LK.gitter.image.data.length);
                const sp = B.spanne;
                B.halb = B.halb || [...Array(n).keys()].filter((j) => sp[2 * j] <= sp[2 * j + 1]).map((j) => [sp[2 * j], j, sp[2 * j + 1], j]); // prettier-ignore
                B.zeile = B.zeile || 0;
                for (; B.zeile < B.halb.length && performance.now() - t0 < K.bauMs; B.zeile++)
                    this._lichtKarteHalb(B.g, B.ablage, B.halb[B.zeile]);
            }
            B.ms += performance.now() - tb;
            if (B.i >= B.liste.length && B.zeile >= B.halb.length) {
                // die neue Mitte steht, die Beiträge sind ihre; der Speicher der Höhen trägt, was die Streifen fragten, und
                // fällt erst über zwei Gitter (licht6: bis hier baute jede Mitte ihn neu, 256² Einträge in einem Takt)
                if (Z.hoehen.size > 2 * n * n) Z.hoehen.clear();
                Object.assign(Z, {
                    g: B.g,
                    beitrag: B.beitrag,
                    mx: B.tx * zm,
                    mz: B.tz * zm,
                    bau: null,
                    teil: [], // die halb geschriebenen Flecken trafen das alte Gitter: die neue Mitte prüft ihre Beiträge
                    bauMs: B.ms,
                    pruefen: true, // ihre Beiträge sind das Soll, als ihr Bau begann: der Unterschied prüft sie
                });
                Z.baue++;
                LK.gitter.image.data.set(B.ablage);
                LK.gitter.needsUpdate = true;
                LK.mitte.value.set(Z.mx, Z.mz);
                Z.schriften++;
            }
        }
        if (!Z.g || !(regt || Z.offen > 0 || Z.pruefen))
            return void (Z.msMax = Math.max(Z.msMax, performance.now() - t0));
        Z.pruefen = false;
        // DER UNTERSCHIED je Quelle: was geht, kommt oder seine Stärke ändert (> `stufe` relativ), trägt nur seinen Fleck — die
        // nächste zuerst (am Auge), bis zur Frist `bauMs` und höchstens `zellenJeBild` Zellen hochzuladen; der Rest bleibt Unterschied
        // und folgt im nächsten Bild (die Nacht bricht
        // an: 42 Laternen der Stadt kamen in EINEM Takt, 23,8 ms). EIN FLECK ÜBER DIE FRIST (nacht-gasse-licht): der Fleck schreibt
        // Zeile um Zeile (`_lichtKarteFleck`); was die Frist unterbrach, steht als Auftrag in `Z.teil` (sein Beitrag gilt schon) und
        // schreibt im nächsten Takt zuerst weiter — erst ein leerer Auftrag nimmt den nächsten Unterschied.
        const frist = t0 + K.bauMs;
        const teil = Z.teil || (Z.teil = []);
        // die Rechtecke [i0, j0, i1, j1], die hochladen, je Fleck eines — nie ihre Hülle: zwei Flecken an entgegengesetzten Rändern
        // trugen die Zellen dazwischen mit; `flaeche` ist ihre Summe
        const raender = [];
        let flaeche = weg ? weg.zellen : 0;
        const dazu = (r4) => {
            if (!r4) return;
            raender.push(r4);
            flaeche += (r4[2] - r4[0] + 1) * (r4[3] - r4[1] + 1);
        };
        const schreibe = () => {
            while (teil.length) {
                const a = teil[0];
                // der Rest der Zellen dieses Bilds: der Fleck schreibt nie mehr, als der Takt hochladen darf
                const rest = K.zellenJeBild - flaeche;
                if (rest <= 0) return;
                const f = this._lichtKarteFleck(Z.g, Z.mx, Z.mz, a.s, a.I, a.j, frist, null, rest);
                if (f) dazu(f.rand);
                if (f && f.weiter != null) return void (a.j = f.weiter);
                teil.shift();
                if (performance.now() >= frist) return;
            }
        };
        schreibe();
        const wechsel = [];
        for (const [id, alt] of Z.beitrag) {
            const s = soll.get(id);
            const ort = !!s && s.x === alt.x && s.y === alt.y && s.z === alt.z;
            if (!ort || Math.abs(s.I - alt.I) > K.stufe * alt.I) wechsel.push([id, alt, s, ort]);
        }
        for (const [id, s] of soll) if (!Z.beitrag.has(id)) wechsel.push([id, null, s, false]);
        const nah = ([, alt, s]) => {
            const q = s || alt;
            return (q.x - cp.x) * (q.x - cp.x) + (q.z - cp.z) * (q.z - cp.z);
        };
        if (wechsel.length > 1) wechsel.sort((a, b) => nah(a) - nah(b));
        Z.offen = wechsel.length;
        for (const [id, alt, s, ort] of wechsel) {
            if (teil.length || (raender.length && (performance.now() >= frist || flaeche >= K.zellenJeBild))) break;
            Z.offen--;
            if (ort) teil.push({ s, I: s.I - alt.I, j: null });
            else {
                if (alt) teil.push({ s: alt, I: -alt.I, j: null });
                if (s) teil.push({ s, I: s.I, j: null });
            }
            if (s) Z.beitrag.set(id, s);
            else Z.beitrag.delete(id);
            schreibe();
        }
        Z.offen += teil.length;
        if (raender.length) {
            for (const r4 of raender) this._lichtKarteHalb(Z.g, LK.gitter.image.data, r4);
            LK.gitter.needsUpdate = true;
            Z.schriften++;
        }
        Z.msMax = Math.max(Z.msMax, performance.now() - t0);
    }

    // DIE ENTNAHME DER ERLOSCHENEN (Leser: `_lichtKarteTakt`, am Anfang des Takts): jeder Beitrag der Karte, dessen Quelle das Soll
    // verließ, weil ihr Licht ERLOSCHEN ist (`_lichtErloschen`), reiht seinen Fleck mit −I VORN in die Aufträge (`Z.teil`, `weg`) und
    // schreibt sie bis zur Frist des Takts und `zellenJeBild` — der Rest folgt im nächsten Takt, wieder zuerst. Ein halber Fleck
    // derselben Quelle schreibt erst seinen Rest. Was das Soll nur durch Entfernung oder die Wahl des Pools verlässt, lebt (`S.lebt`,
    // je Soll einmal gefragt) und bleibt im Unterschied nach der Nähe. Bis hier aß der Bau einer neuen Mitte die Frist des Takts, der
    // Unterschied schrieb danach eine Zeile je Takt, und ein halber Fleck sperrte die Reihe: die getrennte Laterne trug nach einem
    // Sprung bis 5 s Licht (Welt 2,−14, GTX). → { n, zellen } | null
    _lichtKarteWeg(Z, S, soll, frist, LK) {
        const K = AnazhRealm.LICHT_KARTE;
        const lebt = S.lebt || (S.lebt = new Set());
        const teil = Z.teil || (Z.teil = []);
        const aus = { n: 0, zellen: 0 };
        const lade = (f) => {
            if (!f) return;
            this._lichtKarteHalb(Z.g, LK.gitter.image.data, f.rand);
            LK.gitter.needsUpdate = true;
            aus.zellen += (f.rand[2] - f.rand[0] + 1) * (f.rand[3] - f.rand[1] + 1);
        };
        for (const [id, alt] of Z.beitrag) {
            if (soll.has(id) || lebt.has(id)) continue;
            if (!this._lichtErloschen(id, alt)) {
                lebt.add(id);
                continue;
            }
            for (let k = 0; k < teil.length; k++)
                if (teil[k].s.q.id === id) (lade(this._lichtKarteFleck(Z.g, Z.mx, Z.mz, teil[k].s, teil[k].I, teil[k].j)), teil.splice(k--, 1)); // prettier-ignore
            Z.beitrag.delete(id);
            teil.unshift({ s: alt, I: -alt.I, j: null, weg: true });
            aus.n++;
        }
        while (teil.length && teil[0].weg && aus.zellen < K.zellenJeBild && performance.now() < frist) {
            const a = teil[0];
            const f = this._lichtKarteFleck(Z.g, Z.mx, Z.mz, a.s, a.I, a.j, frist, null, K.zellenJeBild - aus.zellen);
            lade(f);
            if (f && f.weiter != null) {
                a.j = f.weiter;
                break;
            }
            teil.shift();
        }
        if (aus.zellen) Z.schriften++;
        return aus.n || aus.zellen ? aus : null;
    }

    // ERLOSCHEN ist eine Quelle, deren Laterne an einer getrennten Leitung hängt (`_laterneDunkel`) oder deren Schaltplan sie jetzt
    // löscht (Stärke 0, `_leuchtStaerke`) — nicht die, die nur fern ist. Ein Fenster (Kennung `{haus, fenster}`) fragt sein Haus.
    _lichtErloschen(id, alt) {
        const e = id && id.haus ? id.haus : id;
        if (e && e._netz && this._laterneDunkel(e)) return true;
        return !(this._leuchtStaerke(alt.q, 0, true) > 0);
    }

    // DER SCHUB DER MITTE (`_lichtKarteTakt`, Gebot 7: die Kosten am Weg, nie an der Zahl der Lichter): die neue Mitte (tx, tz)
    // trägt das stehende Gitter `Z.g` und seine Ablage `ablage` verschoben mit — jede Zelle, die alt und neu innen liegt, behält
    // ihre Summe (dieselbe Lage der Welt: zelleM 1, die Mitten ganzzahlig, die Abstände exakt); der neue Rand trägt 0. Neu
    // gerechnet werden nur die freigelegten Rechtecke: je Beitrag des alten Gitters sein Fleck darin (die Beiträge bleiben, der
    // Unterschied zum Soll folgt nach dem Bau, `pruefen`), die Bänder ihrer Zeilen und der Rand. 12 m Weg legen 12 von 142
    // Spalten frei — ein Zwölftel der Flecken. Ein Sprung über das halbe Gitter baut ganz (→ null).
    _lichtKarteSchub(Z, tx, tz, ablage) {
        const K = AnazhRealm.LICHT_KARTE;
        const n = K.texel;
        const di = tx - Math.round(Z.mx / K.zelleM);
        const dj = tz - Math.round(Z.mz / K.zelleM);
        if (!(Math.abs(di) < n / 2 && Math.abs(dj) < n / 2)) return null;
        // die innen getragenen Spalten und Zeilen der neuen Mitte
        const [ci0, ci1] = [Math.max(1, 1 - di), Math.min(n - 2, n - 2 - di)];
        const [cj0, cj1] = [Math.max(1, 1 - dj), Math.min(n - 2, n - 2 - dj)];
        const schiebe = (alt, k, baender = 1, leer = 0) => {
            const neu = new alt.constructor(alt.length).fill(leer);
            for (let b = 0; b < baender; b++)
                for (let j = cj0, o = b * n * n * k; j <= cj1; j++) {
                    const von = o + ((j + dj) * n + ci0 + di) * k;
                    neu.set(alt.subarray(von, von + (ci1 - ci0 + 1) * k), o + (j * n + ci0) * k);
                }
            return neu;
        };
        const g = Z.g;
        const frei = [];
        for (const [u, v] of [
            [1, ci0 - 1],
            [ci1 + 1, n - 2],
        ])
            if (u <= v) frei.push([u, 1, v, n - 2]);
        for (const [u, v] of [
            [1, cj0 - 1],
            [cj1 + 1, n - 2],
        ])
            if (u <= v) frei.push([ci0, u, ci1, v]);
        const liste = [];
        for (const s of Z.beitrag.values()) for (const r of frei) liste.push({ s, r });
        // die Bänder schreibt der Bau nur, wo ein Fleck im freigelegten Rechteck schrieb (`B.spanne`); der neue Rand trägt 0
        return {
            tx,
            tz,
            g: {
                boden: schiebe(g.boden, 1, 1, NaN),
                d: [schiebe(g.d[0], 3), schiebe(g.d[1], 3)],
                c: schiebe(g.c, 3),
                e: schiebe(g.e, 1),
            },
            beitrag: new Map(Z.beitrag),
            liste,
            i: 0,
            j: null,
            ms: 0,
            ablage: schiebe(ablage, 4, 3),
            schub: [di, dj],
        };
    }

    // DIE BÄNDER DER KARTE in Halb-Float (`_lichtKarteNeu`: d0 ab Zelle 0, d1 ab n², c ab 2n², d0.w die Höhe des Bodens) aus dem
    // Gitter `G` in die Ablage `g`, im Rechteck [i0, j0, i1, j1] der Zellen; eine Zelle ohne Licht (Σ E ≤ 1e−12: was ein Unterschied
    // auslöschte) trägt 0.
    _lichtKarteHalb(G, g, [i0, j0, i1, j1]) {
        const K = AnazhRealm.LICHT_KARTE;
        const n = K.texel;
        const halb = THREE.DataUtils.toHalfFloat;
        const s = K.skala;
        const h = (v) => halb(Math.max(-65000, Math.min(65000, v)));
        const { d, c, e, boden } = G;
        const [b1, b2] = [4 * n * n, 8 * n * n];
        for (let j = j0; j <= j1; j++)
            for (let i = i0; i <= i1; i++) {
                const t = j * n + i;
                const et = e[t] > 1e-12 ? e[t] : 0;
                for (let a = 0; a < 3; a++) {
                    g[4 * t + a] = h(et > 0 ? d[0][3 * t + a] * s : 0);
                    g[b1 + 4 * t + a] = h(et > 0 ? d[1][3 * t + a] * s : 0);
                    g[b2 + 4 * t + a] = h(et > 0 ? c[3 * t + a] / et : 0);
                }
                // eine Zelle, die kein Fleck nach ihrem Boden fragte (NaN), trägt 0 — sie ist dunkel, ihr d trägt nichts
                g[4 * t + 3] = h(boden[t] === boden[t] ? boden[t] : 0);
            }
    }

    // DER FLECK EINER QUELLE in der Karte (`_lichtKarteTakt`): ihre Stärke `I` (negativ: sie geht) in jede Zelle ihrer Reichweite um
    // die Mitte (mx, mz), je Lage über dem Boden der Zelle — Vektor E · (Quelle − Lage)/d, E · Farbe, E (fachwerk `lichtAbfall`, das
    // Gesetz des Platzes). Der Rand des Gitters trägt nie (das Band blutet nicht). → das Rechteck der Zellen [i0, j0, i1, j1] | null.
    // DAS GLAS STRAHLT VOR SEINE WAND (nacht-fenster-glas): eine Quelle mit Normale (`normale`, das wache Fenster, `_leuchtQuellen`)
    // ist eine Lambert-Fläche — ihr Licht × cos θ zur Normale, hinter der Wand (cos θ ≤ 0) trägt keine Zelle.
    // ZEILE UM ZEILE BIS ZUR FRIST (nacht-gasse-licht, Gebot 7): ab der Zeile `ab` (null: die erste), nach jeder Zeile der Blick auf
    // die Uhr — `weiter` ist die nächste Zeile oder null, wenn der Fleck steht. Die Zellen eines Flecks wachsen mit dem Quadrat
    // seiner Reichweite (28 m: 2 480 Zellen, 70 m: 15 374): am Stück trug ein Fleck sie alle in EINEN Takt, jetzt höchstens die
    // Frist — die Kosten hängen am Takt, nie an der Größe des Lichts. → { rand: [i0, jA, i1, jE], weiter } | null
    // IM RECHTECK `clip` [i0, j0, i1, j1] (der Schub der Mitte, `_lichtKarteSchub`): nur seine Zellen.
    // HÖCHSTENS `zellen` (der Unterschied, `zellenJeBild`): was er schreibt, lädt sein Takt hoch (`_lichtKarteHalb`, je Zelle zwölf
    // Halbe) — eine Laterne von 70 m deckt die ganze Karte, ihr Fleck bis zur Frist lud 19 881 Zellen in EINEN Takt (Dorf 21,9 ms).
    _lichtKarteFleck(G, mx, mz, s, I, ab = null, frist = Infinity, clip = null, zellen = Infinity) {
        const K = AnazhRealm.LICHT_KARTE;
        const n = K.texel;
        const zm = K.zelleM;
        const L = s.q.L;
        const R = L.reichweiteM;
        const N = s.q.normale;
        const FC = globalThis.__fachwerkCore;
        const farbe = this._lichtKarteC || (this._lichtKarteC = new THREE.Color());
        this._lichtLinear(L, farbe);
        const [l0, l1] = K.lagenM;
        const kl = clip || [1, 1, n - 2, n - 2];
        const i0 = Math.max(kl[0], Math.floor((s.x - R - mx) / zm + n / 2 - 0.5));
        const i1 = Math.min(kl[2], Math.ceil((s.x + R - mx) / zm + n / 2 - 0.5));
        const j0 = Math.max(kl[1], Math.floor((s.z - R - mz) / zm + n / 2 - 0.5));
        const j1 = Math.min(kl[3], Math.ceil((s.z + R - mz) / zm + n / 2 - 0.5));
        if (i0 > i1 || j0 > j1) return null;
        const { d, c, e, boden } = G;
        // DER BODEN NUR UNTER DEM FLECK (platz50, Gebot 7; Epic 2021, Virtual Shadow Maps der UE5: 16 384² virtuelle Texel in Seiten
        // zu 128², angelegt nur, wo ein Pixel sie braucht): je Zeile erst die fehlenden Höhen ihrer Spanne, bis zur Frist und zum Rest
        // `hoehenRest` des Bilds, mindestens eine je Ruf — fehlt eine, bleibt die Zeile ungeschrieben und ist `weiter`.
        const Z = this._lichtKarteZ;
        const memo = Z && Z.hoehen;
        const [tx, tz] = [Math.round(mx / zm), Math.round(mz / zm)];
        let geholt = 0;
        const jA = ab == null ? j0 : Math.max(j0, ab);
        let j = jA;
        for (; j <= j1; j++) {
            if (j > jA && (performance.now() >= frist || (j - jA) * (i1 - i0 + 1) >= zellen)) break;
            let fehlt = false;
            for (let i = i0, t = j * n + i0; i <= i1; i++, t++) {
                if (boden[t] === boden[t]) continue;
                if (geholt && (performance.now() >= frist || (Z && Z.hoehenRest <= 0))) {
                    fehlt = true;
                    break;
                }
                const key = (tx + i - n / 2) * 1048576 + (tz + j - n / 2);
                let h = memo && memo.get(key);
                if (h === undefined) {
                    h = this.getTerrainHeightAt((tx + i + 0.5 - n / 2) * zm, (tz + j + 0.5 - n / 2) * zm);
                    if (memo) memo.set(key, h);
                    if (Z) (Z.hoehenGefragt++, Z.hoehenRest--);
                }
                geholt++;
                boden[t] = h;
            }
            if (fehlt) break;
            const vz = s.z - (mz + (j + 0.5 - n / 2) * zm);
            for (let i = i0; i <= i1; i++) {
                const vx = s.x - (mx + (i + 0.5 - n / 2) * zm);
                if (vx * vx + vz * vz >= R * R) continue;
                const vor = N ? -(N[0] * vx + N[2] * vz) : 1; // (Zelle − Quelle) · Normale: davor > 0
                if (!(vor > 0)) continue;
                const t = j * n + i;
                for (let l = 0; l < 2; l++) {
                    const vy = s.y - (boden[t] + (l ? l1 : l0));
                    // die Länge ohne Math.hypot (V8: 9,4 → 5,4 ms je 42 Laternen im Node-Maß)
                    const dd = Math.sqrt(vx * vx + vy * vy + vz * vz);
                    const ee = N ? (I * FC.lichtAbfall(L, dd) * vor) / dd : I * FC.lichtAbfall(L, dd);
                    if (!(ee !== 0)) continue;
                    const D = d[l];
                    D[3 * t] += (ee * vx) / dd;
                    D[3 * t + 1] += (ee * vy) / dd;
                    D[3 * t + 2] += (ee * vz) / dd;
                    c[3 * t] += ee * farbe.r;
                    c[3 * t + 1] += ee * farbe.g;
                    c[3 * t + 2] += ee * farbe.b;
                    e[t] += ee;
                }
            }
        }
        if (j > j1) {
            this._lichtKarteZ.flecken++;
            if (I > 0) this._quelleWirktNerv(G, mx, mz, s, I);
        }
        return { rand: [i0, jA, i1, j - 1], weiter: j > j1 ? null : j };
    }

    // DER NERV DER WIRKUNG (licht6, welt-licht `quelleWirkt`; Karte 2 erleben.bild.nacht#2): wo ein Fleck der Karte fertig steht,
    // liest er an seinem Fuß (unter der Leuchte, 1 m vor dem wachen Glas) die Bestrahlung des Bodens, die das Gitter ohnehin trägt
    // (alle Quellen, die Lage am Boden), gegen das Gesetz dieser Quelle dort und das Licht ohne Leuchten (`_belichtungE`) — O(1) je
    // Fleck, nur in 50 m um das Auge (das Wort der Sprosse). Eine Quelle, deren Gesetz den Fleck trägt und das Bild nicht (der Rand
    // schnitt ihn, die Wahl ließ sie fallen, eine Zahl brach), meldet `_bruchMelden` einmal je Quelle mit Ort und Täter.
    _quelleWirktNerv(G, mx, mz, s, I) {
        const cam = this.state.camera;
        if (!cam || (s.x - cam.position.x) ** 2 + (s.z - cam.position.z) ** 2 > 2500) return;
        const K = AnazhRealm.LICHT_KARTE;
        const [n, zm, N, L] = [K.texel, K.zelleM, s.q.normale, s.q.L];
        const [fx, fz] = N ? [s.x + N[0], s.z + N[2]] : [s.x, s.z];
        const [i, j] = [Math.floor((fx - mx) / zm + n / 2), Math.floor((fz - mz) / zm + n / 2)];
        const t = i >= 0 && i < n && j >= 0 && j < n ? j * n + i : -1;
        const M = this._quelleWirktGemeldet || (this._quelleWirktGemeldet = new Set());
        // DER BODEN UNTER DEM FUSS (platz50): der Fleck steht, also fragte er jede Zeile seines Rechtecks — sein Fuß im Inneren trägt
        // eine Höhe; NaN heißt, er schrieb ohne Boden (`_lichtKarteFleck`), sein Licht fiel ins Leere
        if (i > 0 && i < n - 1 && j > 0 && j < n - 1 && G.boden[t] !== G.boden[t] && !M.has(s.q.id))
            return void (M.add(s.q.id), this._bruchMelden(`LICHT OHNE BODEN: ${s.q.quelle} bei ${s.x.toFixed(1)} ${s.z.toFixed(1)} — der Fleck steht, die Höhe unter seinem Fuß NaN (Schwelle: jede Zelle eines stehenden Flecks hat ihren Boden) · Täter stamm/dirigent-kern.js _lichtKarteFleck (platz50)`)); // prettier-ignore
        const [vx, vz] = [s.x - fx, s.z - fz];
        const vy = s.y - ((t >= 0 ? G.boden[t] : s.y - 1) + K.lagenM[0]);
        const dd = Math.sqrt(vx * vx + vy * vy + vz * vz);
        if (!(dd > 0) || !(vy > 0)) return;
        const lambert = N ? -(N[0] * vx + N[2] * vz) / dd : 1;
        const EL = __weltLicht.EINHEIT_LX;
        const eGesetz = I * globalThis.__fachwerkCore.lichtAbfall(L, dd) * lambert * (vy / dd) * EL;
        const ist = t >= 0 ? G.d[0][3 * t + 1] * EL : 0;
        const E = this._belichtungE;
        const eu = Math.max(1e-4, E ? (0.2126 * E[0] + 0.7152 * E[1] + 0.0722 * E[2]) * EL : 0);
        const B = __weltLicht.quelleWirkt(4 * Math.PI * eGesetz * dd * dd, dd, Math.log2(ist), Math.log2(eu));
        if (!B || M.has(s.q.id)) return;
        M.add(s.q.id);
        this._bruchMelden(`LICHT OHNE WIRKUNG (welt-licht quelleWirkt, licht6): ${s.q.quelle} bei ${s.x.toFixed(1)} ${s.z.toFixed(1)} — ihr Gesetz trägt ${B.gesetz.toFixed(2)} EV über der Umgebung (${eu.toPrecision(3)} lx), das Bild ${B.ist.toFixed(2)} EV (Schwelle ${__weltLicht.QUELLE_WIRKT.evFleck} EV) · Täter stamm/dirigent-kern.js _lichtKarteFleck`); // prettier-ignore
    }

    // DIE WAHL DES ORTS (der eine Schritt, den Licht-Takt, Lichtmesser und Licht-Karte teilen): jede brennende Quelle im Umkreis
    // nach ihrem Rang (`_leuchtQuellen`, `alle`) — die `plaetze` mit dem höchsten Rang tragen Glanz und Wurf (`wahl`), jede andere
    // trägt ihr Licht in der Karte (`_lichtKarteTakt`): EIN Licht, nah und fern derselben Wahl — neu, wenn ein Eingang wechselt
    // (`_leuchtWahlLage`), nach `wahlM` Weg und nach jedem Sprung der Uhr (`_uhrSetzen` setzt `t` auf −∞). DIE WAHL IST EIN
    // GEDÄCHTNIS IHRER EINGÄNGE (A210): bis hier rechnete sie je 0,25 s Wanduhr neu (7 von 100 Bildern am stehenden Ort, 180 Quellen
    // je Wahl, jede eine neue Liste — die Karte baute ihre Basis jedes Mal neu); ohne Änderung steht sie jetzt, bei einer genau
    // einmal (Unity, Fall CullAllVisibleLights: 2–3 % der Bildzeit für eine Liste nur gebackener Lichter, die sich nie änderte;
    // OpenMW 2015 c23609e2: die Licht-Liste gilt weiter, bis ihr Eingang wechselt — kein Takt). DAS GLAS NIMMT
    // NIE EINEN PLATZ (nacht-fenster-glas): eine Quelle mit Normale (das wache Fenster) trägt ihr Licht in der Karte — die Plätze
    // (Glanz, Wurf) gehören den Leuchten.
    _leuchtWahl(pool, cam, jetzt = performance.now() / 1000) {
        const LP = AnazhRealm.LICHT_POOL;
        const cp = this._lodAuge() || cam.position; // das EINE Auge der Stufen
        // DIE WAHL REICHT SO WEIT WIE DIE KARTE (licht6): jede Quelle bis `LICHT_KARTE.umkreisM` trägt ihr Licht (die Karte), die
        // Plätze (Glanz, Wurf) nehmen nur die im Kreis des Pools — bis hier war `LICHT_POOL.umkreisM` die Grenze JEDER Wirkung
        const R = Math.max(LP.umkreisM, AnazhRealm.LICHT_KARTE.umkreisM);
        const L = this._leuchtLage || (this._leuchtLage = new Float64Array(24));
        const n = this._leuchtWahlLage(cam, cp.x, cp.z, R, L);
        const liste = this._blockerMit("licht");
        const A = pool.lage;
        let gleich =
            A &&
            pool.t > -Infinity &&
            pool.liste === liste &&
            pool.plan === this._lichtZeitplan &&
            Math.hypot(cp.x - pool.x, cp.y - pool.y, cp.z - pool.z) < LP.wahlM;
        for (let i = 0; gleich && i < n; i++) gleich = A[i] === L[i];
        if (gleich) return;
        (pool.lage || (pool.lage = new Float64Array(L.length))).set(L);
        [pool.liste, pool.plan, pool.t] = [liste, this._lichtZeitplan, jetzt];
        pool.x = cp.x;
        pool.y = cp.y;
        pool.z = cp.z;
        const q = this._zeitplanFest(() => this._leuchtQuellen(cp.x, cp.y, cp.z, R, this._leuchtKegel(cam)));
        q.sort((a, b) => a.rang - b.rang);
        pool.wahl = [];
        const nah = LP.umkreisM * LP.umkreisM;
        for (const s of q)
            if (!s.normale && (s.x - cp.x) ** 2 + (s.z - cp.z) ** 2 <= nah && pool.wahl.push(s) >= LP.plaetze) break;
        pool.alle = q;
    }

    // DER SCHLÜSSEL DER WAHL (A210): jede Größe, die `_leuchtQuellen` liest und die nicht Auge (`wahlM`), Verzeichnis (die Liste
    // „licht" wechselt mit jedem Eintritt) oder Zeitplan-Gesetz (`_lichtZeitplan`) ist, als Zahl in `L` — die Stunde (Nacht auf
    // 1/64 für den Rang; dazu das STÜCK des Zeitplans: er ist stückweise linear mit Knoten bei Nacht 0, ½ und 1, eine Leuchte mit
    // morgen 0 erlischt genau am Knoten ½ — mitten in einer 1/64-Stufe, 04:55 am Markt —, ihr Brennen wechselt nur an einem
    // Knoten; Abend), die Blickrichtung (1/20) und das Bildfeld (1/100) des Kegels, jeder Eintrag im Umkreis
    // (Lage, Gier, Skala, Fenster der Hülle, Leitung), Brand und Lava je Schritt der Welt-Uhr, der Stahl an der Hand (10 K), Auge
    // und Tor (da, ¼ EV, Ort). Rückgabe: die Zahl der Felder. Ein Feld, das fehlt, hält das Licht alt (der Nerv `_leuchtTakt`).
    _leuchtWahlLage(cam, x, z, R, L) {
        const zp = this._zeitplanJetzt();
        const m = cam.matrixWorld.elements;
        const p = cam.projectionMatrix.elements;
        let [s, n] = [0, 0];
        for (const e of this._blockerMit("licht")) {
            const o = e.position;
            if (!o || (o.x - x) * (o.x - x) + (o.z - z) * (o.z - z) > R * R) continue;
            const f = e._hausHuelle && Array.isArray(e._hausHuelle.fenster) ? e._hausHuelle.fenster.length : -1;
            const ry = Number.isFinite(e.rotationY) ? e.rotationY : 0;
            const sk = Number.isFinite(e.scale) ? e.scale : 1;
            const tot = e._netz && this._laterneDunkel(e) ? 1 : 0;
            s += ++n * (o.x * 0.7071 + o.y * 0.3183 + o.z * 1.4142 + ry * 2.7183 + sk * 3.1416 + f * 5.77 + tot * 7.39);
        }
        const bf = this.state.brandFeld;
        const glut = bf && bf.size && bf.glutBlock ? bf.glutBlock.size : 0;
        const lava = this._lavaGuesse().length;
        const st = this._stahl;
        const [au, tor] = [this._augenLeuchte, this._portalLeuchte];
        const ev = (q) => (q ? Math.round(4 * Math.log2(q.L.cd + 1e-9)) : -1e9);
        const W = [
            Math.round(zp.nacht * 64),
            zp.nacht <= 0 ? 0 : zp.nacht < 0.5 ? 1 : zp.nacht === 0.5 ? 2 : zp.nacht < 1 ? 3 : 4,
            zp.abend ? 1 : 0,
            Math.round(m[8] * 20),
            Math.round(m[9] * 20),
            Math.round(m[10] * 20),
            Math.round(p[0] * 100),
            Math.round(p[5] * 100),
            n,
            s,
            glut,
            lava,
            glut || lava ? Math.floor(this.state.spielZeit / AnazhRealm.BRAND.schrittS) : 0,
            st && this.state.playerMesh ? Math.round(st.T / 10) : -1,
            ev(au),
            ev(tor),
            tor ? tor.x * 0.7071 + tor.y * 0.3183 + tor.z * 1.4142 : 0,
        ];
        for (let i = 0; i < W.length; i++) L[i] = W[i];
        return W.length;
    }

    // DIE LEUCHTDICHTE DER LEUCHTENDEN FLÄCHE eines Datums (cd/m², nacht-lichter): das Fenster trägt seine (`cdM2`, die Fläche
    // eines erleuchteten Raums, flach), das Glas einer Leuchte die Scheibe, von innen beleuchtet — je Luma seiner Vertex-Farbe
    // (fachwerk `laterneGlasJeLuma`: die Mitte des Masts `glasStreu` · E ÷ π, E aus der Lichtstärke; die Ecke trägt im Ton die
    // Bestrahlung dort, fachwerk `laterneGlasTon`) — der Stoff multipliziert die Luma der Ecke (`_leuchtStoff`). Ein Datum ohne beides leuchtet nicht als
    // Fläche (das Herdfeuer: sein Leib ist der Stoff `feuer`). Bis nacht-lichter trug der Kopf der Laterne eine eigene Leuchtdichte
    // (`cdM2` 640, flach über das ganze Glas) neben seiner Lichtstärke.
    _leuchtFlaeche(L) {
        if (L.cdM2 > 0) return L.cdM2;
        if (!(L.glasStreu > 0)) return 0;
        return globalThis.__fachwerkCore.laterneGlasJeLuma(L);
    }

    // DER POOL AM BODEN DES ORTS (licht1 8.12.; sonnenbahn 2, abend-brand — der Lichtmesser): die Beleuchtungsstärke, die die Leuchten
    // des Orts auf den Boden um das Auge werfen (rgb, Welt-Einheiten, zu `w` addiert in `aus`), gelesen an den Punkten des Orts
    // (`_poolPunkteAmOrt`: Ringe um das Auge auf der Höhe des Bodens — eine Funktion von Ort und Boden, nie eine Lesung des Bilds;
    // bis licht1 je Kachel des GANZEN Bilds EIN Punkt der letzten Messung, `rueckstrahlLeser.punkte`: nach jedem Sprung des Orts
    // trug das erste Bild die Leuchten des Bilds davor, und die Blende hing am Blick, nicht am Ort), je Punkt
    // dieselbe Stärke, derselbe Abfall, dieselbe Farbe wie im Stoff (`_leuchtTakt`, fachwerk `lichtAbfall`), ohne Flackern (der
    // Messer mittelt), auf der waagrechten Karte (× cos θ der Quelle über dem Punkt — M1, wie die Sonne mit dem Sinus ihrer Höhe).
    // Das Licht des Auges und der Himmels-Ersatz zählen nicht: der Messer misst die Lichter des Orts. DAS FENSTER DES MESSERS
    // (`MESSER_FENSTER`, das Band der Profis): je Kachel das Verhältnis ihres Lichts (Himmel + Pool) zum Licht des Himmels, in
    // Blenden (log₂; der Himmel und jeder Boden ohne Pool 0), gemittelt zwischen dem 10. und dem 90. Perzentil — wie die
    // Auto-Belichtung von Unreal ihr Log-Histogramm über den ganzen Schirm (`FCameraExposureSettings` LowPercent 10 /
    // HighPercent 90): die Glut und die Punkte an ihrem Leib (der Kern des Abfalls) führen nicht. Gemessen (GTX 1050, Prüfbühne,
    // das Feuer aus 2 m, je k Boden 1–3 m · Feuerkreis · Sättigung): 20 000 → 39,6 · 0,255 · 0,776; 30 000 → 51,3 · 0,315 · 0,702;
    // 50 000 → 71,3 · 0,403 · 0,639. Das Fenster über das ganze Bild schließt 2,53 Stufen (k 26 054 gegen die Nacht ohne Feuer
    // 150 415): Boden 46,9 (main 73,5), Feuerkreis 0,293, Sättigung 0,727. Das Flächen-Mittel der unteren Bildhälfte schloss 4,69
    // Stufen (Boden 18, Feuerkreis 0,127), ihr Fenster 4,11 (Boden 23,4, Sättigung 0,902): die Kamera der Nacht gleicht jedes
    // Licht über dem Mond ganz aus, und die untere Hälfte des Bilds sah nur den Kreis des Feuers. Am Tag trägt der Pool neben der
    // Sonne nichts: das Verhältnis ist 1, die Kurve des Tags bleibt. Ohne Messung (kein Bild: der Null-Renderer, vor der ersten
    // Lesung) trägt er das Licht AM AUGE (unten, `eAuge`): es gibt keinen Boden, den er läse, aber den Platz, auf dem das Auge
    // steht. Leser: die Belichtung (`_belichtungAusLicht`). Bis
    // nacht-lichter las der Messer nur Sonne, Mond und Himmel (unter der Laterne jede Wand 2 100-mal über Bild-Weiß); bis
    // sonnenbahn 2 las er den Pool auf einer waagrechten Fläche AM AUGE (`_poolAmAuge`, jede Quelle unter dem Auge 0): das Feuer
    // am Boden war ihm blind — die Belichtung des S0-Schusses mit und ohne Feuer 149 434,762, das Feuer +53 % über main, die
    // Abend-Stadt brannte aus (Wort des Koordinators 25.11.: der Sonderweg „nur über dem Auge“ fällt).
    // DER BEZUG DES FENSTERS IST NIE DUNKLER ALS DIE NACHT DER REF (belichtung-daemmerung): die Stufen jeder Kachel zählen gegen
    // das Licht des Himmels, mindestens aber gegen `BELICHTUNG.nachtRefE` (0,0963 lx: der Vollmond gegenüber bei −20°, die Nacht,
    // an der die Stufen der Kamera hängen) — eine Leuchte wiegt in jeder dunklen Nacht gleich, mit dem Mond am Himmel oder ohne
    // ihn. Über dem Bezug (der Tag, die Dämmerung bis −9°) dieselben Bits; die Nacht mit dem Mond am Himmel liegt meist darunter
    // (genesis, der Mond 19° hoch: Himmel 1,5e-6) und wiegt mit — ihre Belichtung 16,73 → 16,62 EV, Median-Luma 69 → 66.
    // Quelle: Unreal Engine, Auto Exposure — Min EV100 „limits the lower brightness the camera can adapt within“ (zu tief: „the viewport image appears too bright“)
    // Bis hier wog jede Kachel gegen den Himmel der Stunde: seit der Mond auf seiner Bahn reist (w28-kosmos-bahn), steht er um
    // Mitternacht auch unter dem Horizont, und gegen das Sternen-Licht (2,84e-8) stand der beleuchtete Boden zehn Stufen über
    // den Kacheln ohne Leuchte — das Fenster mittelte beide, die Blende blieb drei Stufen zu weit. Genesis, Radeon, a7b7a4b1, die
    // zwei Laternen in 9,6 und 23,1 m: Pool 5,00e-7 (mit Mond am Himmel 4,02e-6), 36 % des Bilds ausgebrannt, Median-Luma 122
    // (mit Mond 69 und 0,3 %), nach dem Wort Mitternacht 44 % der Pixel bei Luma ≥ 235. Das helle Fenster der Profis allein
    // (Unreal: 70–80 % bis 80–95 %) schlösse am selben Bild 5,5 Stufen (Median unter 5) und nähme der Mond-Nacht 1,8.
    // DIE WAHL DES ORTS ZUR UHR, NIE DIE BLENDE DES BILDS (licht.K1: die Kamera folgt dem Licht des Orts, steht die Uhr, stehen
    // Leuchten UND Messer im selben Bild): der Messer stellt eine fällige Wahl selbst (`_leuchtWahl` — nach dem Uhr-Wort liest er
    // vor dem nächsten Licht-Takt) und liest die gewählten Quellen in voller Stärke; die Blende (`blendeS`) ist der Übergang des
    // Bilds zwischen zwei Plätzen. Bis hier las er die Plätze × ihre Blende, und das Uhr-Wort (`setTimeOfDay` → ein Anwenden des
    // Tags) fand die Wahl der alten Stunde: unter der Bühne kamen die Laternen erst mit dem nächsten Schuss in die Belichtung
    // (gate:tag-achse:echt, genesis Uhr 0, Radeon: Bild 1–7 nach dem Wort Pool 0, k 50 721; `frisch` Pool 7,96e-6, k 34 391 —
    // ASYNC 0,56 EV, Soll 0,05).
    _poolAmOrt(w, aus) {
        aus[0] = w[0];
        aus[1] = w[1];
        aus[2] = w[2];
        this._poolE = 0;
        const pool = this._leuchtPool;
        const cam = this.state.camera;
        if (!pool || !cam) return aus;
        this._leuchtWahl(pool, cam);
        const c = this._poolBildC || (this._poolBildC = new THREE.Color());
        const FC = globalThis.__fachwerkCore;
        // DAS AUGE IM LICHT DES PLATZES (stern-ring 2): das Auge passt sich an das Licht an, in dem es STEHT, nicht nur an das, was
        // das Bild zeigt — sein Maß ist die zylindrische Beleuchtungsstärke am Auge (EN 13201-2, das Maß des Fußgängers: E_z =
        // E_n · sin γ ÷ π, γ der Winkel des Strahls gegen die Senkrechte; eine Quelle unter dem Auge zählt wie eine darüber). Der
        // Messer liest nie weniger als sie. Bis stern-ring 2 las er nur die Kacheln des Bilds: der Blick in den Himmel unter den
        // Laternen von Genesis sah den Platz in < 10 % der Kacheln, das Fenster (10.–90. Perzentil) ließ ihn fallen, die Blende
        // öffnete auf den Boden der Nacht (k 13 394 → 142 559, 3,4 Stufen) — der Vordergrund brannte um Mitternacht orange aus.
        // DAS LICHT AM AUGE BRAUCHT KEINE LESUNG (himmel2, FUND 38a6ef1b59): es steht vor dem Fenster, auch vor der ersten Lesung
        // des Messers und am Null-Renderer — der Platz des Auges ist ein Datum des EINEN Pools, nie ein Bild. Bis hier kehrte der
        // Messer ohne Punkte vor ihm um und das erste Nachtbild trug den Himmel allein: GTX 1050 kalt k 391 650 gegen das Gesetz
        // 7 992 (× 49, 5,6 Stufen, Boden und Wände flächig orange), und der Deckel der Ankunft war der einzige Ausgang. Band (EN
        // 13201-2: P2 Ē 10 lx waagrecht, SC 3–7,5 lx halbzylindrisch): das Licht am Auge trägt 0,3–0,75 des Bodens, das erste Bild
        // steht höchstens 1,7 Stufen neben dem Gesetz der Lesung, nie 5,6.
        const cp = cam.position;
        let eAuge = 0;
        for (const q of pool.alle) {
            if (q.quelle === "auge" || q.L.ersatz) continue;
            const [vx, vy, vz] = [q.x - cp.x, q.y - cp.y, q.z - cp.z];
            const d = Math.hypot(vx, vy, vz);
            if (!(d > 0 && d < q.L.reichweiteM)) continue;
            let lambert = 1;
            if (q.normale) {
                const vor = -(q.normale[0] * vx + q.normale[2] * vz);
                if (!(vor > 0)) continue;
                lambert = vor / d;
            }
            const I = this._leuchtStaerke(q, 0, true);
            if (!(I > 0)) continue;
            this._lichtLinear(q.L, c);
            const lu = I * (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b);
            eAuge += (lu * FC.lichtAbfall(q.L, d) * (Math.hypot(vx, vz) / d) * lambert) / Math.PI;
        }
        const P = this._poolPunkteGedaechtnis(cp);
        const e = P.n > 0 ? Math.max(this._poolFenster(w, P, pool, c, FC), eAuge) : eAuge;
        if (!(e > 0)) return aus;
        // der Pool des Messers ist Licht ohne eigene Farbe (die Belichtung liest die Luma): gleich auf jeden Kanal
        aus[0] += e;
        aus[1] += e;
        aus[2] += e;
        this._poolE = e;
        return aus;
    }

    // DIE PUNKTE DES ORTS SIND EIN GEDÄCHTNIS (karte4 9.12., Gebot 7: Kosten an Schirm und Änderung): die Punkte sind eine Funktion der
    // Zelle des Auges (`poolOrtZelle`, Kante `POOL_ORT.zelleM`) und des Bodens (Saat, Basis, Erdbau, Gewässer) — ihr Schlüssel trägt jede
    // Eingabe, gerechnet wird an der MITTE der Zelle, nie am Auge: zwei Bilder derselben Zelle lesen dieselben Punkte, und das Fenster des
    // Messers (`_poolFenster`, sein Merker hängt an `P`) liest, was es rechnete. Bis hier entstand `P` je Bild neu — 97 Höhen des Bodens
    // und der Pool aller 255 Quellen je Bild (Radeon, Markt Debaunert, Nacht: `_poolAmOrt` 2,5 ms, die Blende 2,7 ms je Bild)
    _poolPunkteGedaechtnis(cp) {
        const st = this.state;
        const meta = st.worldMeta;
        const edits = meta && Array.isArray(meta.voxelEdits) ? meta.voxelEdits : null;
        const h = st.hydrosphere;
        const boden = [AnazhRealm._saatJe(this), st.terrainBaseHeight, edits ? edits.length : 0, h && h.ready ? 1 : 0, st.hydroTiles ? st.hydroTiles.size : 0].join(":"); // prettier-ignore
        const [ix, iz] = AnazhRealm.poolOrtZelle(cp.x, cp.z, AnazhRealm.POOL_ORT.zelleM);
        const G = this._poolOrtMerk;
        if (G !== undefined && G.ix === ix && G.iz === iz && G.boden === boden && G.edits === edits) {
            // DER NERV DER ZELLE (die Ratsche, O(1) an jedem Treffer): die Mitte der gemerkten Punkte liegt höchstens eine halbe
            // Diagonale der Zelle vom Auge — sonst läse der Messer den Boden eines anderen Orts
            const riss = AnazhRealm.poolOrtHaelt(G.P.xyz[0], G.P.xyz[2], cp.x, cp.z, AnazhRealm.POOL_ORT.zelleM);
            if (riss && riss !== G.riss) this._bruchMelden(`POOL-ORT ALT: ${riss} · Täter: stamm/dirigent-kern.js _poolPunkteGedaechtnis`); // prettier-ignore
            G.riss = riss;
            return G.P;
        }
        const Z = AnazhRealm.POOL_ORT.zelleM;
        const P = this._poolPunkteAmOrt({ x: ix * Z, z: iz * Z });
        this._poolOrtMerk = { ix, iz, boden, edits, P, riss: null };
        return P;
    }

    // DIE PUNKTE DES ORTS (licht1 8.12., Leser `_poolAmOrt`): `POOL_ORT.ringeM` Ringe um das Auge (x, z) mit je `POOL_ORT.je` Punkten
    // und der Fuß des Auges, jeder auf der Höhe des Bodens (`getTerrainHeightAt`, dieselbe Oberfläche, die Leib und Netz tragen). Je
    // Ring gleich viele Punkte: wie das Bild zeigt der Kreis den nahen Boden so groß wie den fernen (die Perspektive). Gerechnet je Ruf
    // — kein Gedächtnis, das ein Erdbau überlebte; der Pool-Merker des Fensters hält nur innerhalb eines Rufs. → { xyz, n, kacheln }
    _poolPunkteAmOrt(cp) {
        const R = AnazhRealm.POOL_ORT;
        const n = R.ringeM.length * R.je + 1;
        const xyz = new Float32Array(3 * n);
        const setze = (i, x, z) => (
            (xyz[3 * i] = x),
            (xyz[3 * i + 1] = this.getTerrainHeightAt(x, z)),
            (xyz[3 * i + 2] = z)
        );
        setze(0, cp.x, cp.z);
        let i = 1;
        for (const r of R.ringeM)
            for (let j = 0; j < R.je; j++) {
                const a = ((j + 0.5 * (i & 1)) / R.je) * 2 * Math.PI;
                setze(i++, cp.x + r * Math.cos(a), cp.z + r * Math.sin(a));
            }
        return { xyz, n, kacheln: n };
    }

    // DAS FENSTER DES MESSERS über die Punkte des Orts (`_poolAmOrt`): der Pool je Punkt, dann die Blenden zwischen den
    // Perzentilen (`MESSER_FENSTER`) — 0 ohne eine Kachel im Licht einer Quelle
    _poolFenster(w, P, pool, c, FC) {
        const X = P.xyz;
        // DIE GANZE WAHL (nacht-lichter-2): der Messer liest jede Quelle, die leuchtet — die Plätze UND die Karte (`pool.alle`);
        // bis nacht-lichter-2 las er nur die `plaetze` Gewählten, und unter 42 Laternen der Gasse stand die Blende von vieren.
        // Die Kosten folgen dem Schirm (höchstens eine Kachel je Punkt) und der Wahl, nie der Welt: jenseits der Reichweite fällt
        // ein Punkt vor dem Gesetz. DIE KOSTEN AN DER ÄNDERUNG (nacht-fenster-glas): der Pool je Punkt hängt an der Messung (`P`), der
        // Wahl und dem Schaltplan der Stunde — steht alles, liest der Messer, was er rechnete (nur der Stahl an der Hand wandert je
        // Bild: mit ihm rechnet er jede Lesung). Das wache Glas strahlt nur vor seine Wand (Lambert, wie in der Karte).
        const M = this._zeitplanFest(() => {
            const g = this._zeitplanJetzt();
            const A = this._poolBildMerk;
            const plan = this._lichtZeitplan;
            if (A && A.P === P && A.alle === pool.alle && A.nacht === g.nacht && A.abend === g.abend && A.plan === plan)
                return A;
            // je Punkt sein Pool (Luma, Welt-Einheiten) — gesammelt über jede Quelle, dann das Fenster über die Punkte
            const je =
                this._poolBildJe && this._poolBildJe.length >= P.n
                    ? this._poolBildJe
                    : (this._poolBildJe = new Float64Array(P.kacheln || P.n));
            je.fill(0, 0, P.n);
            let farbig = 0;
            let wandert = false;
            // der Kasten der Punkte: eine Quelle, deren Reichweite ihn nicht berührt, trägt keinem Punkt (sie fällt vor der Schleife)
            const kasten = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
            for (let i = 0; i < P.n; i++)
                for (let a = 0; a < 3; a++) {
                    kasten[a] = Math.min(kasten[a], X[3 * i + a]);
                    kasten[a + 3] = Math.max(kasten[a + 3], X[3 * i + a]);
                }
            const weg = (q, a) => Math.max(kasten[a] - q, 0, q - kasten[a + 3]);
            for (const q of pool.alle) {
                if (q.quelle === "auge" || q.L.ersatz) continue;
                if (q.quelle === "stahl") wandert = true;
                const R = q.L.reichweiteM;
                if (Math.hypot(weg(q.x, 0), weg(q.y, 1), weg(q.z, 2)) > R + 1e-6) continue;
                const I = this._leuchtStaerke(q, 0, true);
                if (!(I > 0)) continue;
                const N = q.normale;
                const R2 = R * R;
                this._lichtLinear(q.L, c);
                const lu = I * (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b);
                for (let i = 0; i < P.n; i++) {
                    const dy = q.y - X[3 * i + 1];
                    if (!(dy > 0)) continue;
                    const vx = q.x - X[3 * i];
                    const vz = q.z - X[3 * i + 2];
                    let d;
                    let lambert = 1;
                    if (N) {
                        // das Glas: nur vor seiner Wand und in seiner Reichweite, die Länge ohne Math.hypot
                        const vor = -(N[0] * vx + N[2] * vz);
                        const d2 = vx * vx + dy * dy + vz * vz;
                        if (!(vor > 0 && d2 < R2)) continue;
                        d = Math.sqrt(d2);
                        lambert = vor / d;
                    } else d = Math.hypot(vx, dy, vz);
                    if (!(d < R)) continue;
                    const e = FC.lichtAbfall(q.L, d) * (dy / d) * lambert;
                    if (e > 0) ((je[i] += lu * e), farbig++);
                }
            }
            const merk = { P, alle: pool.alle, nacht: g.nacht, abend: g.abend, plan, je, farbig };
            this._poolBildMerk = wandert ? null : merk;
            return merk;
        });
        const { je, farbig } = M;
        if (!farbig) return 0;
        // das Fenster: log₂((Himmel + Pool) ÷ Himmel) je Kachel des Bilds, sortiert, gemittelt zwischen den Perzentilen — eine
        // Kachel ohne Punkt (der Himmel) trägt das Licht des Himmels allein: 0 Stufen
        const wl = Math.max(0.2126 * w[0] + 0.7152 * w[1] + 0.0722 * w[2], AnazhRealm.BELICHTUNG.nachtRefE);
        const N = Math.max(P.n, P.kacheln || 0);
        const st =
            this._poolBildStufen && this._poolBildStufen.length >= N
                ? this._poolBildStufen
                : (this._poolBildStufen = new Float64Array(N));
        for (let i = 0; i < N; i++) st[i] = i < P.n ? Math.log2(1 + je[i] / wl) : 0;
        const reihe = st.subarray(0, N).sort();
        const [lo, hi] = AnazhRealm.MESSER_FENSTER;
        const a = Math.min(N - 1, Math.floor(lo * N));
        const b = Math.max(a + 1, Math.ceil(hi * N));
        let s = 0;
        for (let i = a; i < b; i++) s += reihe[i];
        return wl * (2 ** (s / (b - a)) - 1);
    }

    // DIE LICHTFARBE einer Quelle, linear, in die Farbe `c` (K11b): ein Wärmestrahler trägt seine Farbtemperatur (`kelvin`,
    // fachwerk `lichtFarbe` über den Planck-Ort) — das Feuer, die Glut, die Laterne, die Fenster und das Licht des Auges. Das
    // Tor ist kein Wärmestrahler: sein Datum (porta GLUT_GESETZ) trägt die Farbe als sRGB-Absicht, die das FARB-GESETZ linear
    // rechnet. Ein Datum ohne beides ist ein Bruch des Vertrags (laut, kein stiller Ersatz).
    // DIE FARBE TRÄGT DIE LEUCHTDICHTE 1 (licht-eine-skala, S10): ein Datum in cd, cd/m² oder lx ist photometrisch — die Farbe,
    // die es trägt, hat die Luma 1, sonst steht nur Y(Farbe) seines Werts im Bild. Bis hier kam die Farbe auf den hellsten
    // Kanal 1 (fachwerk `lichtFarbe`): der Herd trug 1,39 lx statt 3,5 lx in 2 m (Y 0,396 bei 2 000 K), die Laterne 0,76 statt
    // 2,0 lx am Boden.
    _lichtLinear(L, c) {
        if (L.kelvin > 0) c.setRGB(...globalThis.__fachwerkCore.lichtFarbe(L.kelvin));
        else if (L.farbe == null) throw new Error("_lichtLinear: die Leuchtquelle trägt weder kelvin noch farbe");
        else c.set(L.farbe);
        return c.multiplyScalar(1 / (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b));
    }

    // DAS LICHT EINER FLAMMEN-FLÄCHE (w28-brand-nacht) vom Halbmesser `r` m → { L, masse }. AN der Flamme (d → 0) trägt eine
    // Fläche die Bestrahlung ihres Scheins — EINE Zahl, bei Tag und Nacht dieselbe (das Licht einer
    // Flamme hängt weder an der Stunde noch an der Belichtung der Kamera): Masse·(1 + k²)/k² = Schein, mit dem KERN k = ihrem
    // Halbmesser (fachwerk `lichtAbfall`: die Ausdehnung der Quelle, wie die Membran des Tors). Nah bleibt ihr Licht so unter
    // dem Deckel, fern wächst es mit ihrer Fläche (∝ k²/d²), ihre Reichweite mit ihrem Halbmesser (höchstens zwei Zellen).
    // Farbe, Abfall und Flackern sind die des Feuers (`LICHT_GESETZ.feuer`), sein Zeitplan nicht: der hebt das Herdfeuer
    // nachts × 45 über einen Platz aus Stein. Bis hier leuchtete der Brand als Herdfeuer-Punkt × `BRAND.licht` 4 × Zeitplan:
    // nachts stand die Bestrahlung in 1 m bei 565 (am Tag 6,4), das Gras 1–6 m um die Front brannte weiß aus, die Flammen gingen
    // unter, der Rauch stand als helle Scheiben. WIDERLEGT: das Licht am Bild-Ton der Flamme (× ziel ÷ Belichtung) — die Nacht
    // stimmte, am Tag (Belichtung 0,51) trug die Flamme 22 statt 7,5 und färbte Gras und Rauch orange. Je Viertelmeter ein Datum.
    // DIE EINE SKALA (licht-eine-skala, P8): die Fläche trägt ihre LEUCHTDICHTE `cdM2` (ohne Wort die der Flamme, fachwerk
    // `FEUER_LEUCHTDICHTE` 15 000 cd/m²; die Lava die des schwarzen Körpers ihrer Temperatur, `glutLeuchtdichte`) — ihre
    // Lichtstärke ist Leuchtdichte × Fläche, π·k²·cdM2 ÷ (1 + k²) cd im Abfall des Datums (AN der Fläche π·cdM2 lx, die
    // Bestrahlung vor einem Lambert-Strahler). Bis hier trug sie `schein` 7,5 Welt-Einheiten (120 000 lx) ohne Quelle.
    _flammenLicht(r, cdM2 = globalThis.__fachwerkCore.FEUER_LEUCHTDICHTE) {
        const Lf = globalThis.__fachwerkCore.LICHT_GESETZ.feuer;
        const k = Math.max(Lf.kernM, Math.round(r * 4) / 4);
        const M = this._flammenLichter || (this._flammenLichter = new Map());
        if (!M.has(k)) {
            const reichweiteM = Math.min(2 * AnazhRealm.LIFE_FIELD.cell, (Lf.reichweiteM * k) / Lf.kernM);
            M.set(k, Object.freeze({ ...Lf, cd: 1, zeit: null, schaltet: false, kernM: k, reichweiteM }));
        }
        return { L: M.get(k), masse: (Math.PI * cdM2 * k * k) / (1 + k * k) };
    }

    // DIE STÄRKE einer Quelle zur Bild-Uhr t (K11, A9; licht-eine-skala P8): ihre Lichtstärke in Candela (`L.cd`, lx in 1 m)
    // × Flackern × Schaltplan × Masse ÷ die Einheit der EINEN Skala (`EINHEIT_LX`) — die EINE Stelle, an der ein Pool-Licht in
    // den Maßstab der Welt tritt. Ein Datum ohne `cd` bricht laut. Bis hier lief die Zahl des Labors × π × Zeitplan: das
    // Herdfeuer trug nachts × 45 (2,3 Mio. lx in 1 m im einen Maßstab). `ruhig`: ohne Flackern (der Lichtmesser, `_poolAmOrt`).
    _leuchtStaerke(q, t, ruhig) {
        const L = q.L;
        if (!(L.cd >= 0))
            throw new Error(`_leuchtStaerke: die Quelle „${q.quelle || "?"}“ trägt keine Lichtstärke (cd)`);
        const fl = L.flacker && !ruhig ? L.flacker.amp * globalThis.__fachwerkCore.lichtFlackern(L, t, q.phase) : 0;
        return ((L.cd * (1 + fl)) / __weltLicht.EINHEIT_LX) * q.masse * this._lichtSchaltplan(L);
    }

    // DER SICHTKEGEL der Licht-Wahl (K10 × K11): das Frustum der Kamera des Bildes, je Wahl aus ihren Matrizen.
    _leuchtKegel(cam) {
        const F = this._leuchtFrustum || (this._leuchtFrustum = new THREE.Frustum());
        const m = this._leuchtKegelM || (this._leuchtKegelM = new THREE.Matrix4());
        cam.updateMatrixWorld();
        return F.setFromProjectionMatrix(
            m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
            cam.coordinateSystem
        );
    }

    // DIE LEUCHTQUELLEN um das Auge (x, y, z) im Umkreis R (K11), je mit stabiler Kennung (`id`) und Rang (der Abstand des
    // Auges zur Kugel ihrer Reichweite, 0 in ihr — dann der Abstand selbst, das Nächste zuerst): das Licht des Auges
    // (`_augenLeuchte`, am Auge: Rang 0), jeder Eintrag des Verzeichnisses „licht" (`_blockerMit`, gestempelt beim Eintritt)
    // mit seinem Emitter-Datum (`_lichtDatum`) — die Masse folgt der Fläche: trägt die Studio-Gestalt das Datum, ist es ihres
    // (Masse = Skala²); eine Glut ohne Datum der Gestalt trägt das Herdfeuer im Verhältnis ihrer Fläche zum Glutbett der
    // Studio-Feuerstelle (klang `bettRefM`, der Bezug des Knisterns); die Laterne eines Plans ist so ein Eintrag (die Gestalt
    // `laterne_dorf`, ihr Datum LICHT_GESETZ.laterne) — und das wache Tor (`_portalLeuchte`). Eine Quelle, die jetzt nicht brennt (Zeitplan 0), steht nicht zur Wahl.
    // Mit dem Sichtkegel `F` (`_leuchtKegel`) rangiert jede Quelle, deren Reichweiten-Kugel ihn nicht berührt, hinter allen,
    // die ihn berühren: sie erhellt kein Pixel des Bildes — die Laterne hinter dem Rücken nahm sonst den Platz der Laterne
    // vor dem Auge (die Gasse nachts: 1 von 6 Laternen im Bild hell). Freie Plätze nehmen sie weiter (das Drehen blendet).
    _leuchtQuellen(x, y, z, R, F) {
        const out = [];
        const t = this._bildZeit; // das Flackern auf der Bild-Uhr (A9)
        const kugel = F ? this._leuchtKugel || (this._leuchtKugel = new THREE.Sphere()) : null;
        const nimm = (id, q) => {
            const d = Math.hypot(q.x - x, q.y - y, q.z - z);
            if (d > R + q.L.reichweiteM || !(this._leuchtStaerke(q, t) > 0)) return;
            const imKegel = !F || F.intersectsSphere(kugel.set(kugel.center.set(q.x, q.y, q.z), q.L.reichweiteM));
            // DER RANG NACH DEM BEITRAG AM SCHIRM (nacht-lichter): zuerst jede Quelle, deren Fleck im Bild liegt (die Kugel ihrer
            // Höhe um den Kopf — dort fällt das meiste ihres Lichts), unter ihnen nach dem, was sie ans Auge trägt: ihre Stärke im
            // Abstand des Auges (I ÷ (d² + k² + 1)); dann die, deren Reichweite den Kegel nur streift; hinter dem Kegel der Abstand
            // (das Drehen blendet). Bis hier rangierte der Abstand zur Kugel der Reichweite: die Wandlaterne 17,9 m hinter dem
            // Bildrand nahm den Platz der Wandlaterne 19 m im Bild (Dorf P0, Radeon: 3 von 4 sichtbaren Quellen mit Fleck).
            const k2 = q.L.kernM * q.L.kernM;
            const fleck =
                !F || F.intersectsSphere(kugel.set(kugel.center.set(q.x, q.y, q.z), (q.L.hoeheM || 1) + q.L.kernM));
            const rang = fleck ? -this._leuchtStaerke(q, t, true) / (d * d + k2 + 1) : (imKegel ? 1e8 : 1e9) + d;
            out.push(Object.assign(q, { id, rang }));
        };
        const auge = this._augenLeuchte;
        if (auge) nimm(auge, Object.assign({}, auge, { x, y, z }));
        const bett = AnazhRealm._umweltGesetz().UMWELT.stimmen.glut.bettRefM;
        const bezug = (Math.PI / 4) * bett * bett;
        // DAS WACHE GLAS (nacht-fenster-glas, die Klasse „jede Quelle der Nacht geht durch den EINEN Lichtweg“): je wachem Fenster
        // eines Hauses (`_fensterVon`) EINE Quelle 0,05 m vor seiner Wand — die Leuchtdichte, die das Glas zeigt, als Lambert-Fläche
        // seiner Größe (`_fensterLicht`); ihr Licht trägt die Karte (nie ein Platz, `_leuchtWahl`) in den Halbraum vor der Wand
        // (`_lichtKarteFleck`). Brennt kein Fenster zur Stunde (Schaltplan 0, der Tag), fragt die Wahl kein Glas. Bis hier leuchtete
        // das Glas nur als Stoff: der Boden vor dem Haus stand im Mondlicht.
        const fensterAn = this._lichtSchaltplan(globalThis.__fachwerkCore.LICHT_GESETZ.fenster) > 0;
        for (const e of this._blockerMit("licht")) {
            const p = e.position;
            if (!p || (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z) > R * R) continue;
            if (fensterAn)
                for (const f of this._fensterVon(e))
                    nimm(f.kennung, {
                        quelle: "fenster",
                        x: f.x,
                        y: f.y,
                        z: f.z,
                        normale: f.normale,
                        L: f.L,
                        leibM: 0,
                        masse: 1,
                        phase: 0,
                    });
            const L = this._lichtDatum(e);
            // das Datum ging mit dem Bauplan (das Verzeichnis stempelt beim Eintritt); das Haus allein mit wachem Glas trägt nur dieses
            if (!L || L === globalThis.__fachwerkCore.LICHT_GESETZ.fenster) continue;
            const sk = Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1;
            const gestalt = !!this._lichtDatumDerGestalt(e);
            const a = gestalt ? 0 : this._glutFlaeche(e);
            // der Scheinwerfer steht `vorM` vor der Mitte (+x des Werks ist vorn); sein Nerv (vehicle-core scheinwerferHaelt, Valeo 2024)
            // prüft den Anteil, den der Schaltplan ohnehin rechnet — still bis zum Bruch, dann EINMAL je Werk laut
            const vor = L.vorM ? L.vorM * sk : 0;
            const ry = vor && Number.isFinite(e.rotationY) ? e.rotationY : 0;
            if (vor && !e._scheinwerferBrach) {
                const b = globalThis.__vehicleCore.scheinwerferHaelt(
                    this._lichtSchaltplan(L),
                    this._zeitplanJetzt().nacht
                );
                if (b) (e._scheinwerferBrach = true), this._bruchMelden(`SCHEINWERFER „${e.type}“: ${b} — Täter vehicle-core SCHEINWERFER.zeit oder dirigent-kern _lichtSchaltplan (platz3)`); // prettier-ignore
            }
            // DER LEIB DER QUELLE (schatten.K5): die Gestalt trägt ihren Kopf (fachwerk `lichtLeib`, die nahe Ebene des Wurfs); eine
            // Glut ohne Gestalt brennt `hoeheM` über IHREM Bett (`_glutBett`) — das Licht der Esse stand 0,35 m über dem Boden IN
            // ihrem Herd (Feuerbox 1,1 m, das Bett darauf), und jede Wand des Herds warf ihr ganzes Licht
            nimm(e, {
                quelle: e.type,
                x: p.x + vor * Math.cos(ry),
                y: p.y - 0.5 + ((gestalt ? 0 : this._glutBett(e)) + (L.hoeheM || 0)) * sk,
                z: p.z - vor * Math.sin(ry),
                L,
                leibM: gestalt ? this._lichtLeibDerGestalt(e) * sk : 0,
                masse: a > 0 ? a / bezug : sk * sk,
                phase: (((p.x * 12.9898 + p.z * 78.233) % 6.2832) + 6.2832) % 6.2832,
            });
        }
        // DER BRAND (feld.K3#2): jede glühende Zelle des Felds um das Auge (`_brandGlutUm`, die Blöcke ihres letzten Schritts) leuchtet
        // als FLAMMEN-FLÄCHE (`_flammenLicht`) vom Ort ihrer stärksten Flamme (`_brandOrt`). DIE FLÄCHE IST DIE IHRER FLAMMEN
        // (nacht1 7.12.): die Front in der Zelle mal ihrer Byram-Länge, ∫ L ds (`_brandFrontGang` … `flaeche`; Byram 1959:
        // L = 0,0775·I^0,46 m, das trockene Gras am Markt 0,35–0,48 m) — die Lichtstärke ist Leuchtdichte × Fläche, der Halbmesser
        // der Scheibe gleicher Fläche √(A/π); gemessen je `schrittS` der Welt-Uhr an der Zelle, die Masse folgt der Glut. Bis hier
        // war es die VERBRANNTE Ellipse (a = Alter·R/(1 + ecc), √(a·b), höchstens die halbe Zelle): nach 1 000 s trug jede Zelle des
        // Grasbrands eine Flammen-Scheibe von 8 m Halbmesser, 46 400 cd, deren Kern nicht abfiel — 26 700 lx in 7 m von einer
        // Front aus 0,48 m hohen Flammen (4851, Dorfmarkt 04:26: der Messer las 13 900 lx, k 0,99, die Nacht stand flach orange)
        const [cs, S, uhr] = [AnazhRealm.LIFE_FIELD.cell, AnazhRealm.BRAND.schrittS, this.state.spielZeit];
        this._brandGlutUm(x, z, R, (b) => {
            const o = b.ort || this._brandOrt(b);
            if ((o.x - x) * (o.x - x) + (o.z - z) * (o.z - z) > R * R) return;
            if (!(uhr >= b.flammeVon && uhr < b.flammeVon + S))
                [b.flamme, b.flammeVon] = [this._brandFrontGang(b, uhr, 0, null, true), Math.floor(uhr / S) * S];
            if (!(b.flamme > 0)) return;
            const F = this._flammenLicht(Math.sqrt(b.flamme / Math.PI));
            nimm(b, { quelle: "brand", x: o.x, y: o.y, z: o.z, L: F.L, masse: F.masse * b.glut, phase: o.phase });
        });
        // DIE LAVA (stoffe.K3-2 · w28-lava-zuendet): jede glühende Decke leuchtet als FLAMMEN-FLÄCHE ihrer Zelle (`_flammenLicht`,
        // der Weg des Brands: ihre Leuchtdichte die des schwarzen Körpers am Ausbruch, fachwerk `glutLeuchtdichte`; an der
        // Decke π × Leuchtdichte ÷ EINHEIT_LX, fern wächst ihr Licht mit ihrer Fläche), die Masse folgt ihrer
        // Glut (`_lavaZustand`). Bis hier stand sie als Herdfeuer-Punkt × `BRAND.licht` 1 m über ihrer Mitte: nachts brannte die
        // Kruste dort weiß-rosa aus, die Risse verloren ihr Orange, und der Schein reichte kaum über ihren Rand.
        const lavaLicht = this._flammenLicht(cs / 2, globalThis.__fachwerkCore.glutLeuchtdichte(this._lavaSpanne()[1]));
        for (const a of this._lavaGuesse()) {
            if ((a.x - x) * (a.x - x) + (a.z - z) * (a.z - z) > R * R) continue;
            const g = this._lavaZustand(a).glut;
            if (!(g > 0)) continue;
            const phase = (((a.x * 12.9898 + a.z * 78.233) % 6.2832) + 6.2832) % 6.2832;
            nimm(a, { quelle: "lava", x: a.x, y: a.y, z: a.z, L: lavaLicht.L, masse: lavaLicht.masse * g, phase });
        }
        // DER STAHL DER ESSE (stoffe.K3-2): das glühende Gerät leuchtet an der Hand in der Farbe seiner Temperatur (`_stahlGlut`)
        const stahl = this._stahlGlut();
        if (stahl) nimm(stahl, stahl);
        const tor = this._portalLeuchte;
        if (tor) nimm(tor, Object.assign({}, tor));
        return out;
    }

    // DAS EMITTER-DATUM eines Eintrags (K11): die Zeile `fx.licht` des Studio-Rezepts seiner Gestalt (`studioGestalt` im
    // Gesetzbuch fachwerk, synchron geladen — die Feuerstelle trägt LICHT_GESETZ.feuer, dasselbe Rezept, das das Buch der Welt
    // reist: recipes.json), sonst für jede Glut (Brenn-Fläche > 0) das Herdfeuer des Gesetzbuchs, sonst für ein Haus mit wachem
    // Glas (`_fensterVon`, nacht-fenster-glas) das Fenster des Gesetzbuchs. null: keine Leuchtquelle.
    _lichtDatum(entry) {
        if (entry && entry._netz && this._laterneDunkel(entry)) return null; // die Leitung getrennt: kein Licht (mensch.netz.stoffwechsel S1)
        const FC = globalThis.__fachwerkCore;
        const L = this._lichtDatumDerGestalt(entry);
        if (L) return L;
        if (this._glutFlaeche(entry) > 0) return FC.LICHT_GESETZ.feuer;
        return this._fensterVon(entry).length ? FC.LICHT_GESETZ.fenster : null;
    }

    // DIE WACHEN FENSTER EINES HAUSES in der Welt (nacht-fenster-glas): je Zeile der Hülle (fachwerk `fensterZeile` [cx, cy, cz, w,
    // h, nx, nz], haus-lokal: das wache Glas, seine Mitte, seine Normale aus dem Körper, an dessen Wand es sitzt) die Mitte des Glases
    // 0,05 m vor der Wand, die Normale, die Fläche w·h, ihr Licht (`_fensterLicht`) und eine feste Kennung je Haus und Fenster (der
    // Fleck der Karte hält sie über jeden Wechsel der Stufe — die Zeile ist in jeder Stufe dieselbe). Die Lage wie die Decken
    // (`_deckenVon`): Gier, Skala der Hülle, 0,5 m unter der Lage. Gemerkt am Eintrag, bis Hülle, Lage, Gier oder Skala wechseln.
    _fensterVon(e) {
        const hu = e && e._hausHuelle;
        const zeilen = hu && Array.isArray(hu.fenster) ? hu.fenster : null;
        if (!zeilen || !zeilen.length || !e.position) return [];
        const k = Number.isFinite(e._hausHuelleSkala) ? e._hausHuelleSkala : 1;
        const ry = Number.isFinite(e.rotationY) ? e.rotationY : 0;
        const { x: px, y: py, z: pz } = e.position;
        const m = e._fensterMerk;
        if (m && m.zeilen === zeilen && m.k === k && m.ry === ry && m.x === px && m.y === py && m.z === pz)
            return m.fenster;
        const [co, si] = [Math.cos(ry), Math.sin(ry)];
        const kennung = e._fensterKennung || (e._fensterKennung = []);
        const fenster = zeilen.map(([cx, cy, cz, w, h, nx, nz], i) => {
            const [wx, wz] = [nx * co + nz * si, nz * co - nx * si];
            return {
                kennung: kennung[i] || (kennung[i] = { haus: e, fenster: i }),
                x: px + (cx * co + cz * si) * k + wx * 0.05,
                y: py - 0.5 + cy * k,
                z: pz + (cz * co - cx * si) * k + wz * 0.05,
                normale: Object.freeze([wx, 0, wz]),
                flaeche: w * h * k * k,
                L: this._fensterLicht(w * h * k * k),
            };
        });
        e._fensterMerk = { zeilen, k, ry, x: px, y: py, z: pz, fenster };
        return fenster;
    }

    // DAS LICHT EINES WACHEN FENSTERS der Fläche A m² (nacht-fenster-glas): das Glas ist eine Lambert-Fläche der Leuchtdichte des
    // Gesetzbuchs (`LICHT_GESETZ.fenster` `cdM2`, dieselbe, die der Stoff des Glases zeigt) — wie die Flammen-Fläche (`_flammenLicht`)
    // eine Scheibe gleicher Fläche: Kern k = √(A/π), Lichtstärke π·k²·cdM2 ÷ (1 + k²) cd im Abfall 2 (AN dem Glas π·cdM2 lx, fern
    // cdM2·A ÷ d²), die Reichweite aus ihr (fachwerk `lichtReichweiteM`); Farbe und Schaltplan die des Fensters. Je Fläche ein Datum.
    _fensterLicht(A) {
        const FC = globalThis.__fachwerkCore;
        const M = this._fensterLichter || (this._fensterLichter = new Map());
        const a = Math.round(A * 1000) / 1000;
        let L = M.get(a);
        if (!L) {
            const Lf = FC.LICHT_GESETZ.fenster;
            const k = Math.sqrt(a / Math.PI);
            const cd = (Math.PI * Lf.cdM2 * k * k) / (1 + k * k);
            L = Object.freeze({
                ...Lf,
                cd,
                kernM: k,
                abfall: 2,
                reichweiteM: FC.lichtReichweiteM({ cd, kernM: k, abfall: 2 }),
            });
            M.set(a, L);
        }
        return L;
    }

    // Das Emitter-Datum der Studio-Gestalt eines Eintrags (`fx.licht` ihres Rezepts) oder null.
    _lichtDatumDerGestalt(entry) {
        const FC = globalThis.__fachwerkCore;
        const bp = this.state.blueprints && typeof entry.type === "string" ? this.state.blueprints[entry.type] : null;
        const pre = bp && typeof bp.studioGestalt === "string" ? FC.PRESETS[bp.studioGestalt] : null;
        if (pre && pre.fx && pre.fx.licht) return pre.fx.licht;
        return this._scheinwerferDatum(entry);
    }

    // DER SCHEINWERFER EINES FAHRZEUGS (A76): trägt das Rezept des Fahrzeug-Kerns eine Lampe (`fx.scheinwerfer`: Lichtstrom,
    // Farbe, Kopf, Zeitplan), rechnet der Wirt ihr Datum mit dem Gesetz jeder Leuchte (cd = lm ÷ 4π, fachwerk `lichtFlammeM`,
    // `lichtReichweiteM`) — dieselbe Quelle im EINEN Lichtweg wie die Laterne, geschaltet vom Zeitplan der Tag-Achse. Je Rezept gemerkt.
    _scheinwerferDatum(entry) {
        const id = typeof entry.type === "string" && entry.type.startsWith("fahrzeug_") ? entry.type.slice(9) : null;
        const vc = id ? globalThis.__vehicleCore : null;
        const S = vc && vc.PRESETS[id] && vc.PRESETS[id].fx ? vc.PRESETS[id].fx.scheinwerfer : null;
        if (!S) return null;
        const memo = this._scheinwerferMemo || (this._scheinwerferMemo = new Map());
        let L = memo.get(S);
        if (!L) {
            const FC = globalThis.__fachwerkCore;
            L = Object.assign({}, S, { cd: Math.round((10 * S.lm) / (4 * Math.PI)) / 10 });
            L.kernM = FC.lichtFlammeM(L);
            L.reichweiteM = FC.lichtReichweiteM(L);
            memo.set(S, L);
        }
        return L;
    }

    // Der Leib der Studio-Gestalt eines Eintrags um ihren Licht-Mittelpunkt (fachwerk `lichtLeib`: der Glas-Kopf einer Leuchte;
    // 0 für eine Gestalt ohne Kopf, die Feuerstelle) — in der Größe des Rezepts, die Skala des Eintrags trägt der Rufer.
    _lichtLeibDerGestalt(entry) {
        const bp = this.state.blueprints && typeof entry.type === "string" ? this.state.blueprints[entry.type] : null;
        return bp && typeof bp.studioGestalt === "string" ? globalThis.__fachwerkCore.lichtLeib(bp.studioGestalt) : 0;
    }

    // DAS BETT EINER GLUT ohne Gestalt (m, vor der Skala des Eintrags): der tiefste Fuß ihrer Glut-Teile (`material` glut, die
    // Teile, deren Fläche `_glutFlaeche` misst) — dort brennt das Herdfeuer des Gesetzbuchs (LICHT_GESETZ.feuer `hoeheM` „über
    // dem Bett"). Auf dem Boden 0 (der Glutbrunnen: Kugel 0,18 ± 0,18), die Esse trägt ihr Bett auf dem Herd. Je Bauplan gemerkt.
    _glutBett(entry) {
        const memo = this._glutBettMemo || (this._glutBettMemo = new Map());
        let b = memo.get(entry.type);
        if (b === undefined) {
            const bp = this.state.blueprints && this.state.blueprints[entry.type];
            const fuesse = (bp && Array.isArray(bp.parts) ? bp.parts : [])
                .filter((pt) => pt && pt.material === "glut" && pt.size && pt.position)
                .map((pt) => (+pt.position.y || 0) - (+pt.size.y || 0) / 2);
            b = fuesse.length ? Math.max(0, Math.min(...fuesse)) : 0;
            memo.set(entry.type, b);
        }
        return b;
    }

    // DER SCHALTPLAN EINER LEUCHTQUELLE (licht-eine-skala P8): der Anteil brennender Quellen zur Stunde — ihr Zeitplan
    // (`_lichtZeitplan`) bezogen auf seinen größten Wert, nur wo das Datum `schaltet` (Laterne, Fenster); sonst 1: ein Feuer
    // brennt bei Tag und Nacht mit derselben Lichtstärke (sein `zeit` trägt die Belichtung des Labors).
    _lichtSchaltplan(L) {
        if (!L.schaltet || !L.zeit) return 1;
        const m = Math.max(L.zeit.mittag, L.zeit.morgen, L.zeit.abend, L.zeit.nacht);
        return m > 0 ? this._lichtZeitplan(L.zeit) / m : 0;
    }

    // DER ZEITPLAN EINER LEUCHTQUELLE (K11, fachwerk LICHT_GESETZ `zeit`: mittag · morgen · abend · nacht; ohne Zeitplan 1)
    // auf der EINEN Tag-Achse der Welt: ihr Kanal `nacht` (`_tagAchse`: 0 über dem Horizont, 1 ab −6° Sonnenhöhe)
    // führt stückweise linear vom Mittag über die Dämmerung (Morgen vor, Abend nach der Mitte des Tages) in die Nacht.
    _lichtZeitplan(z) {
        if (!z) return 1;
        const { nacht: n, abend } = this._zeitplanJetzt();
        const daemmer = abend ? z.abend : z.morgen;
        return n <= 0.5
            ? z.mittag + (daemmer - z.mittag) * (n / 0.5)
            : daemmer + (z.nacht - daemmer) * ((n - 0.5) / 0.5);
    }

    // DIE STUNDE DER ZEITPLÄNE (nacht-fenster-glas): der Kanal `nacht` der EINEN Tag-Achse (`_tagAchse` der Sonnenhöhe) und die
    // Hälfte des Tages (Abend ab der Mitte) — im Gang einer Wahl, der Karte oder des Messers (`_zeitplanFest`) EINMAL gerechnet;
    // bis hier rechnete jede Quelle je Ruf die Sonne (das Dorf trägt je wachem Fenster eine Quelle).
    _zeitplanJetzt() {
        const g = this._zeitplanGang;
        if (g && g.lage) return g.lage;
        const t = typeof this.state.timeOfDay === "number" ? this.state.timeOfDay : 0.5;
        const lage = { nacht: this._tagAchse(this._sonnenRichtung().y).nacht, abend: !(((t % 1) + 1) % 1 < 0.5) };
        if (g) g.lage = lage;
        return lage;
    }

    // DER GANG EINER STUNDE: `f` läuft unter EINER Lage der Zeitpläne (`_zeitplanJetzt`, beim ersten Bedarf gerechnet) — ein Gang
    // im Gang trägt die äußere; danach gilt wieder jeder Ruf für sich (eine Linse, die die Uhr stellt, liest die neue Stunde).
    _zeitplanFest(f) {
        if (this._zeitplanGang) return f();
        this._zeitplanGang = { lage: null };
        try {
            return f();
        } finally {
            this._zeitplanGang = null;
        }
    }
}

// DIE NAHT (scripts/lib/stamm.cjs schreibt und liest sie): jede Datei unter stamm/ trägt mit ihrem Naht-Ruf die Glieder
// ihrer Zonen-Klasse auf AnazhRealm — je Glied sein Deskriptor; erst die Methoden und Accessoren, dann die statischen
// Felder (wie die Klassen-Auswertung). Ein Zwilling bricht laut.
/* exported _stammZonen */
function _stammZonen(Ziel, zonen) {
    const tragen = (quelle, ziel, aus, felder) => {
        for (const k of Reflect.ownKeys(quelle)) {
            if (aus.includes(k)) continue;
            const d = Object.getOwnPropertyDescriptor(quelle, k);
            if (felder !== (d.enumerable === true)) continue;
            if (Object.prototype.hasOwnProperty.call(ziel, k))
                throw new Error(`Stamm-Zwilling: ${String(k)} (${quelle.name || quelle.constructor.name})`);
            Object.defineProperty(ziel, k, d);
        }
    };
    const statisch = ["length", "name", "prototype"];
    for (const Z of zonen) {
        tragen(Z.prototype, Ziel.prototype, ["constructor"], false);
        tragen(Z, Ziel, statisch, false);
    }
    for (const Z of zonen) tragen(Z, Ziel, statisch, true);
}

// ===== ATLAS · Dirigent/kern — Außen-Konstanten =====
// Welle 4 Phase 1 — Material-Tag-Achsen. Zehn Felder aus Konzept §2.2,
// kondensiert. Alle Werte 0..1. MATERIAL_TAG_DEFAULTS startet jeden Tag
// auf 0, damit `_defaultMaterials` nur die positiven Felder setzen muss.
// Welle 6.D Etappe 1 — Stat-Ableitung aus Tag-Profil. Sechs Spieler-Stats
// (HP-Max, Damage, Speed, JumpPower, Stamina-Max, Präzision) + zwei Resistenzen
// (MagicResist, HeatResist). Jede Formel nimmt das `tags`-Objekt und gibt
// eine Zahl zurück. Konstanten sind so gewählt, dass Mensch sich nahe an
// den heutigen Default-Werten (speed=6, jumpPower=12) bewegt, Phönix
// schneller+höher aber fragiler, Drache zäher aber langsamer.
//
// Wenn Du diese Werte tunen willst: dieselben Formeln bleiben, nur die
// Multiplikatoren ändern. Test-Setup (Welle 6.D Diskrimination) prüft die
// Verhältnisse, nicht die absoluten Zahlen.
//
// V9.86 — die einzige Versions-Quelle. Vorher (V7.82-Stand) war der String
// hardcoded in `log()` und der Init-Message — verlässlich versions-falsch
// nach jedem Bump. Jetzt: eine Klassen-Konstante, von beiden Stellen
// gelesen. Bei Version-Bumps nur HIER editieren + parallel zu
// `package.json`/`index.html` mitziehen (Doku-Disziplin).
// V18.491.88 — vehicle LEHREN Host-Leser/Chat (Spiegel porta-messen); iframe-Crossfade = Redesign later.
AnazhRealm.VERSION = "18.546.658";
// Die Terme des ersten Weltbilds (`_weltbildLuecken`, K60): je Leser des ersten Frames ein Name — gate:ankunft L2a stellt je
// Term einen Fall her, ein Term ohne Fall ist ROT.
AnazhRealm.WELTBILD_TERME = Object.freeze([
    "welt",
    "boden",
    "horizont",
    "licht",
    "leib",
    "zeichnung",
    "buch",
    "bauten",
    "pflanzung",
    "streu",
    "karten",
    "dorf",
]);
// DAS FENSTER DES LICHTMESSERS (`_poolAmOrt`): die Perzentile der Punkte des Bilds, zwischen denen der Messer ihre Blenden
// mittelt — das Band der Profis (Unreal `FCameraExposureSettings`: LowPercent 10, HighPercent 90 — das Log-Histogramm der
// Belichtung, gemittelt zwischen ihnen)
AnazhRealm.MESSER_FENSTER = Object.freeze([0.1, 0.9]);
// DIE PUNKTE DES ORTS (`_poolPunkteAmOrt`, licht1 8.12.): Ringe um das Auge bis 38 m — der Boden, den der Blick der Ego-Sicht im unteren
// Bild trägt (fov 75°, Auge 1,7 m: die Bildmitte trifft den Boden in ≈ 2 m … ∞, die untere Hälfte 1,3–40 m) —, je Ring 12 Punkte
// `zelleM` die Kante der Zelle des Auges, an deren Mitte die Punkte stehen (`_poolPunkteGedaechtnis`) — ein Sechstel des gröbsten
// Rechengitters der Straßenbeleuchtung (EN 13201-3: Abstand der Rechenpunkte D ≤ 3 m), ein Drittel des innersten Rings
AnazhRealm.POOL_ORT = Object.freeze({ ringeM: Object.freeze([1.5, 3, 5, 8, 12, 18, 26, 38]), je: 12, zelleM: 0.5 });
// rein (karte4 9.12.): die Zelle des Auges (x, z) bei der Kante `Z` → [ix, iz]; ihre Mitte ist (ix·Z, iz·Z)
AnazhRealm.poolOrtZelle = (x, z, Z) => [Math.round(x / Z), Math.round(z / Z)];
// rein, DER NERV DER ZELLE (karte4 9.12.): steht die Mitte (mx, mz) der gemerkten Punkte höchstens eine halbe Diagonale der Zelle vom Auge
// (x, z)? → null | Text. Die Schwelle ist das Gesetz der Zelle selbst (Z·√2/2; EN 13201-3: das Gitter des Messers, D ≤ 3 m)
AnazhRealm.poolOrtHaelt = (mx, mz, x, z, Z) => {
    const d = Math.hypot(mx - x, mz - z);
    const s = (Z * Math.SQRT2) / 2;
    return d > s + 1e-6
        ? `die Punkte des Messers stehen ${d.toFixed(2)} m vom Auge, die Zelle trägt höchstens ${s.toFixed(2)} m`
        : null;
};
// der Selbsttest der Zelle und ihres Nervs (rein): provoziert feuert er, sonst bleibt er still → [Fehler]
AnazhRealm._poolOrtSelbsttest = () => {
    const f = [];
    const Z = 0.5;
    const [ix, iz] = AnazhRealm.poolOrtZelle(10.24, -3.76, Z);
    if (ix !== 20 || iz !== -8) f.push(`die Zelle von (10,24, −3,76): ${ix}, ${iz} statt 20, −8`);
    if (AnazhRealm.poolOrtHaelt(ix * Z, iz * Z, 10.24, -3.76, Z)) f.push("Auge in seiner Zelle: der Nerv feuerte");
    if (!AnazhRealm.poolOrtHaelt(10, -4, 10.6, -4, Z)) f.push("provoziert (Mitte 0,6 m vom Auge): der Nerv schwieg");
    const [jx, jz] = AnazhRealm.poolOrtZelle(10.26, -3.74, Z);
    if (AnazhRealm.poolOrtHaelt(jx * Z, jz * Z, 10.26, -3.74, Z)) f.push("Auge am Rand der Zelle: der Nerv feuerte");
    return f;
};
// DER EINE MELDER (`_bruchMelden`, K22): dieselbe Bruch-Meldung wieder meldet sich höchstens alle BRUCH_WIEDER_MS mit ihrem
// Zähler; das Buch hält die jüngsten BRUCH_BUCH_MAX Meldungen
AnazhRealm.BRUCH_WIEDER_MS = 2000;
AnazhRealm.BRUCH_BUCH_MAX = 64;
// DIE SYNC-STELLEN (streaming.K4): nur hier baut der Haupt-Faden, was ein Faden baut — der Wasser-Fußabdruck eines Baus, die
// Test-Naht (forceSync: true, der Null-Renderer des Gates), `_drainDirtyVoxelChunks`; jeder andere Bau bricht laut
// (`_fadenUmgangen`), sein Rufer ist der erste Rahmen außerhalb der Bau-Kette
AnazhRealm.SYNC_STELLEN = ["fussabdruck", "naht", "drain"];
AnazhRealm.SYNC_KETTE = [
    "_fadenUmgangen",
    "_syncBauen",
    "_bodenKarteNaht",
    "_bodenNaht",
    "_chunkSatzEin",
    "_buildVoxelChunkData",
    "_acquireVoxelChunkBuild",
    "_rebuildVoxelChunk",
    "_ofenVorlage",
    "_ofenKreaturTemplate",
    "_ofenMenschTemplate",
    // der Wuchs eines Spawn-Bauplans (w4-b-pflanzen, `_wuchsSkelett`): der Täter ist, wer den Spawn wachsen ließ
    "_wuchsSkelett",
    "_growTreeBlueprintRich",
    "_growTreeBlueprint",
    "_growTreeBlueprintForSpawn",
];
// Das Ego-Auge über dem Leib-Zentrum (m): das Rig setzt die Ego-Kamera hier, das Auge der Stufen steht hier, bevor eine
// Kamera gesetzt ist (`_lodAuge`).
AnazhRealm.EGO_AUGE_M = 1.6;
// DIE SICHTEN, die die Welt nimmt (`setCameraMode`): Ego, Third, die freie Sicht (`_freieSicht`, erleben.bild.kamera S1)
AnazhRealm.SICHTEN = Object.freeze(["first", "third", "frei"]);
// DIE FREIE SICHT: das Tempo des Auges (m/s; im Sprint × `sprint`)
AnazhRealm.FREI_SICHT = Object.freeze({ tempoMS: 12, sprint: 4 });
// Die Ruhe der Lebens-Leiste (s, spielgang.K3): so lange ruht jede ihrer Größen, bevor sie weicht (`tickStatsHud`).
AnazhRealm.STATS_RUHE_S = 2;
// TRÄGT DIE ALTE WACHE DIE FORM DER NEUEN (`_lichtWurfWache`, nach einem Tausch): jedes Feld der neuen steht in der alten in derselben
// Art — Zahl, Liste (eine Liste fester Länge in derselben Länge), Menge. Rein, O(Felder), einmal je Tausch
AnazhRealm.wurfWacheTraegt = function (alt, neu) {
    for (const k of Object.keys(neu)) {
        if (k === "bau") continue;
        const a = alt[k],
            n = neu[k];
        if (Array.isArray(n)) {
            if (!Array.isArray(a) || (n.length && a.length !== n.length)) return false;
        } else if (n instanceof Set) {
            if (!(a instanceof Set)) return false;
        } else if (typeof a !== typeof n) return false;
    }
    return true;
};
