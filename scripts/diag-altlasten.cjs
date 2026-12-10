#!/usr/bin/env node
// ============================================================================
// DIE RÜCKKEHR-WAND — gate:altlasten (ALTLASTEN-NULL W4)
//
// Gesetz #0: Struktur statt Wachsamkeit. Jeder vollzogene Abschied hinterlässt
// hier seine Zeile — ein gefallener Name kann strukturell nicht in den Stamm
// zurückkehren (grep = 0 auf dem KOMMENTAR-BEREINIGTEN Code; Kommentare dürfen
// die Geschichte erzählen, der CODE darf das Wort nicht mehr tragen — die
// Disziplin). Wächst mit jedem künftigen Abschied: eine Zeile je Name.
//
// Selbst-Test: --selftest injiziert einen verbotenen Namen in eine Kopie und
// beweist, dass die Linse feuert (kein vakuöses Grün).
// ============================================================================
"use strict";
const { scanWarteWand, ausDatei, SELBSTTEST, path, fs, stammLib, jsonLesen, kernRequire, kernFamilien } = require("./lib/welt-boot.cjs");

// Die gefallenen Namen: je Eintrag ein PRÄZISER Token (nie ein generisches Wort — "sprite" träfe THREE.Sprite) und was
// ihn trägt (`fiel`); die Geschichte jedes Schnitts steht in git (Lehre 15).
// die Gründe, die mehrere Tokens tragen (EINE Zeichenkette je Grund)
const F_V503 = "V18.503 — die Welt-Schattenseite trägt der Himmel (_ensureSkyEnvironment)";
const F_D3_SONNE = "D3 — die Sonne ist der Durchlass der EINEN Atmosphäre (_atmoSonne)";
const F_EGO = "Ego-Schatten 0910-5 — die Ich-Regel ist der Ebenen-Schalter (_maskeVorEgo)";
const F_KLANG_REGEN = "Welle 5 Klang — Regen = UMWELT.stimmen.regen aus dem rain-Kanal";
const F_SLOPE = "Welle L — vier Proben im Leib-Rahmen (_slopeProben, _standSicht)";
const F_GROB_TOR = "Integration L — das Grob-Tor liest den Leib (_trefferErreichbar)";
const F_K11 = "K11 — die eigene Uniform des Lichts des Auges (ein Platz des Licht-Pools)";
const F_EINFRIEDUNG = "mauer-im-stoff — Mauer und Zaun im Satz der Einfriedung (_einfriedungLege, der Bau-Stoff der Welt)";
const FORBIDDEN = [
    ["tickPhoenixDeath", "W1a — der Tod ist feld-nativ (_playerDeathRespawn)"],
    ["triggerPhoenixDeath", "W1a"],
    ["preDeathSoul", "W1a — kein Gestalt-Tausch beim Tod"],
    ["phoenixUntil", "W1a — respawnGraceUntil trägt"],
    ["phoenixDurationSeconds", "W1a"],
    ['"phoenix"', "W1a — die Fantasie-Seele"],
    ['"dragon"', "W1a — die Fantasie-Seele"],
    ["glutwesen", "W1b — der Wolf trägt das Raubtier (Gattung)"],
    ["_waechterSoulParts", "W1b — der koerperstudio-Mensch ist DER Menschkörper"],
    ["avatar_waechter", "W1b"],
    ["WAECHTER_DIALS", "W1b"],
    ["_p2pMsgAura", "W1c — aura ist dem Dispatcher unbekannt"],
    ["_p2pEnsurePeerAura", "V18.448 — die Avatar-Aura"],
    ["_p2pBroadcastAura", "V18.448"],
    ...[
        "start_plattform",
        "GENESIS_PLATZ",
        "_genesisPlattform",
        "_genesisScheibe",
        "_genesisGrund",
        "_findOpenSpawnSpot",
        "_ensureGenesisPlatform",
        "_genesisPortalRing",
        "genesisPortalRing",
    ].map((token) => [token, "ort-wirt (Pflicht F) — der Genesis-Ort ist EIN Plan des Ort-Gesetzes, der Wirt liest ihn (_genesisOrt)"]),
    ...[
        "_nachtAnteil",
        "_celestialHorizonFade",
        "_daemmerung",
        "_himmelHell",
        "_himmelGrenzgroesse",
        "_interpolateDayNight",
        "DAY_NIGHT_STOPS",
    ].map((token) => [token, "S7 — die EINE Tag-Achse (_tagAchse)"]),
    ["modify_terrain", "V9.36 — voxel_carve/voxel_fill; KI2 16.10.: der letzte Name in RULE_FORBIDDEN_EFFECT_OPS"],
    ["_chunksTouchedByDisc", "V9.36 — die Heightfield-Schicht von modify_terrain"],
    ["_appendChunkDeltaOp", "V9.36"],
    ["_sanitizeChunkDeltas", "V9.36"],
    ["_applyModifyOpToChunk", "V9.36"],
    ["_rebuildChunkPhysics", "V9.36"],
    ["applyChunkDelta", "V9.36"],
    ["CHUNK_DELTA_OPS_CAP", "V9.36"],
    ["chunkDeltas", "V9.36 — Edits sind EINE Karte je Chunk (_voxelEditKarte)"],
    ...[
        "generateChunk",
        "addTerrainPhysics",
        "extendTerrain",
        "caveData",
        "volcanoData",
        "setVoxelTerrainActive",
        "_setHeightfieldDormant",
        "_restoreVoxelTerrain",
        "calculateTerrainSteepness",
        "ensureChunkAt",
        "_buildChunkGrass",
        "_disposeChunkGrass",
        "_terrainHeightAtWorld",
        "_disposeChunkPhysics",
        "pruneDistantChunks",
        "_chunkGeometry",
        "_buildVoxelChunkWaterfalls",
        "_disposeVoxelChunkWaterfalls",
        "voxelChunkWaterfalls",
        "_buildHydroWaterfall",
        "_waterfallIsRealWall",
        "setWaterfallSteep",
        "_setVoxelWaterIsoVisible",
        "_ensureHorizonMantle",
        "_disposeHorizonMantle",
        "_ensureCanopyShell",
        "_buildCanopyShell",
        "_disposeCanopyShell",
    ].map((token) => [token, "V9.30–V9.39 — das Heightfield fiel, der Boden ist Voxel"]),
    ...["_buildIslandCollision", "_disposeStaticCollision", "_buildTreeCollision", "spawnTreeAt"].map((token) => [token, "Welle 6.G — die Kollision ist feld-nativ, der Baum ein Bauplan"]),
    ...["initIntroDialog", "_introPages", "createDynamicAbility", "codeParser", "developAdvancedPhysics", "developAdvancedRenderer"].map(
        (token) => [token, "UI-Putz und Phase 5 — kein Anleitungs-Modal, kein Laufzeit-Code, der Nexus spricht DSL"]
    ),
    ...["_equipAppendHeldRow", "_equipAppendWeaponRow", "_workshopRenderActions"].map((token) => [token, "V17.91/V18.66 — der EINE Halte-Pfad (wieldBlueprint), der EINE FERTIGEN-Akt"]),
    ...["_chatTryWorldCommand", "_chatTrySystemCommand", "_chatTryAbilityCommand", "_chatTryPersistenceCommand"].map(
        (token) => [token, "E1 — der Chat-Dispatch ist die EINE Tabelle (chatSystemPatterns)"]
    ),
    ["tickPlayerAura", "V18.448"],
    ["_auraHueOut", "V18.448 — kein Aura-Cache am Spieler"],
    ["_ensureAuraSkinShells", "V18.448"],
    ["AURA_TAG_HUE", "V18.448 (CREATURE_TASK_AURA_HUE lebt — anderes System)"],
    ["_buildCreatureSkinGeometry", "KONVERGENZ III — der Baum trägt die Gestalt"],
    ["__bakeSkinGeometry", "KONVERGENZ III — bake-core/bake-worker sind gefallen"],
    ["_bakeSkinRequest", "KONVERGENZ III — das Bäcker-Protokoll"],
    ["_ensureBakeWorker", "KONVERGENZ III — der Bäcker-Worker"],
    ["_attachCreatureSkin", "KONVERGENZ III — die Haut-Anhäng-Naht"],
    ["_addCreatureFace", "KONVERGENZ III — der Baum trägt das ECHTE Gesicht"],
    ["_creatureFaceLOD", "KONVERGENZ III — die Gesichts-LOD-Gruppe"],
    ["CREATURE_FACE_LOD_DIST_SQ", "KONVERGENZ III"],
    ["__anazhHeadlessSkinResCap", "KONVERGENZ III — der Headless-Skin-Res-Knopf"],
    ["_acquireGrassMesh", "V18.492 — kein Halm-Mesh, kein Pool"],
    ["_releaseGrassMesh", "V18.492"],
    ["_drainGrassMeshPool", "V18.492"],
    ["_grassMeshPool", "V18.492"],
    ["_grassConeGeometry", "V18.492"],
    ["GRASS_POOL_CAP", "V18.492"],
    ["GRASS_MAX_BLADES", "V18.492"],
    ["_grassStudioGeometry", "V18.492 — die Studio-Halm-Geometrie"],
    ["_grassInstanceMat", "w4-wiese-nah — der Halm-Stoff ist `_halmStoff`, das Gesetz HALM_GESETZ"],
    ["_tickGrassStage", "V18.492 — der Stufen-Tick lief ins Leere"],
    ["GRASS_TUFT_BLADES", "N7.4 — die Wiese ist Boden-Funktion"],
    ["voxelChunkGrassDensity", "N7.4"],
    ["voxelChunkGrassStage", "V18.492"],
    ["_buildTierBaum", "DIE EINE PIPE — der Stamm-Inline-Baum-Tunnel"],
    ["_tierFernTeile", "DIE EINE PIPE — das Stamm-eigene Fern-System (lod1 kommt aus der Pipe)"],
    ["_buildCreatureHideMaterial", "DIE EINE PIPE — die Look-Interpretation (mp/Studio-Zahlen führen)"],
    ["emissivIntensitaet", "AUGEN-GLUT-SCHNITT — der Bäcker liest kl.ei (die Gesetzbuch-Wahrheit)"],
    ["BatchedMesh", "V18.510 — je Instanz ein Draw unter WebGPU; die InstancedMesh trägt"],
    ["_archBatchGroupFor", "V18.510"],
    ["_archBatchAddGeometry", "V18.510"],
    ["_tickBatchStagingEntlassung", "V18.510 — kein Batch-Staging mehr"],
    ["useBatchedArch", "V18.510"],
    ["archBatches", "V18.510"],
    ["_foundryIdbInit", "V18.511 — die Platte lebt in der Transport-Schale"],
    ["_foundryIdbGet", "V18.511"],
    ["_foundryIdbPut", "V18.511"],
    ["0xc89372", "BOOT-LITERAL-ABSCHIED — die Haut zieht aus der SKIN_TONES-Palette"],
    ["0x241712", "BOOT-LITERAL-ABSCHIED — das Haar zieht aus der HAIR_COLORS-Palette"],
    ["SPECIES_GRAMMAR", "K24 — der Richter wächst aus treeParams der Art (_phytoArt), keine Stamm-Grammatik"],
    ["_phytoDialsFor", "K24 — der dritte Dial-Zwilling (Grammatik-Krone → P)"],
    ["_phytoStudioDials", "K24 — die Art liest _phytoArt, ihr Phänotyp artPhaenotyp"],
    ["_ensureVariantSeedPool", "K24 — der Pool wächst je Art (_variantSeedsFor)"],
    ["_generateVariantSeedPool", "K24 — der Pool wächst je Art (_variantSeedsFor)"],
    ["skeleton.grammar", "K24 — das Laub der Art am Skelett heißt skeleton.laub (aus P)"],
    ["SPECIES_PALETTE_DEFAULT", "K24-N1 — die Rinde des Skeletts ist P.barkA/barkB der Art, kein Ersatz"],
    ["DEFAULT_TREE_FLARE", "K24-N1 — der Wurzelanlauf ist P.flare der Art, die Rippen STAMM_RIPPEN"],
    ["foliageScale", "K24-N1 — ein nie geschriebenes Skelett-Feld, die Leser setzten still 1"],
    ["totalH || 10", "K24-N1 — die Höhe des Skeletts ist P.height, kein Ersatz"],
    ["flareAmp || 0.45", "K24-N1 — der Farn mit Anlauf 0 bekam still 0,45"],
    ['test(sp) ? "oak"', "K24-N1 — die Blatt-Form ist P.leafShape der Art, nie ihr Name"],
    ["SPECIES_PHYTO_DIALS", "DIAL-ZWILLINGS-ABSCHIED — die Studio-Tafel führt (gefühlt == gesehen)"],
    ["SPECIES_PALETTE_GIGANT", "DIAL-ZWILLINGS-ABSCHIED — der Gigant trägt den mammut-Ton der Tafel"],
    ["SPECIES_PALETTE[", "DIAL-ZWILLINGS-ABSCHIED — die Art-Palette wohnt in der Studio-Tafel"],
    ["_heN(", "FAHR-ZWILLINGS-ABSCHIED — _fahrGesetz liest fail-closed, kein Misch-Gesetz"],
    ["maxWalkableSlopeY", "ZWILLINGS-ABSCHIED 19.07. — hang.maxSlopeY via _bewegungsBlock (fail-closed)"],
    ["lodServe", "V18.500 — fachwerk-core L1 = Flächen-Stufe, kindStages [0,1,2] alle serviert"],
    ["fillLight", F_V503],
    ["rimLight", F_V503],
    ["backLight", F_V503],
    ["FILL_LIGHT", "V18.503 — Studio-Füll-Rig nur im Labor"],
    ["RIM_LIGHT", "V18.503 — Studio-Füll-Rig nur im Labor"],
    ["BACK_LIGHT", "V18.503 — Studio-Füll-Rig nur im Labor"],
    ["_weltBrickAlloc", "V18.528 — kein Voxel-Atlas mehr, Felder sind Analog-Sätze"],
    ["_weltBrickHolen", "V18.528 — kein Brick-Dedup, der Kapsel-Cache dedupliziert"],
    ["_weltFeldSpawn", "V18.528 — Feld-Einträge entstehen nur als Kapsel-Satz (_baumKapselFit)"],
    ["_weltFeldRegister", "V18.528 — kein Brick-Register"],
    ["brickCache", "V18.528 — der Kapsel-Cache ist der EINE Dedup"],
    ["freiGross", "V18.528 — kein 64³-Block-Allokator"],
    ["freiKlein", "V18.528 — kein 32³-Einheiten-Allokator"],
    ["atlasDaten", "V18.528 — der 512×512×128-RGBA8-Atlas (128 MB) fiel"],
    ["feldTriAbtast", "V18.528 — der trilineare Brick-March im WGSL fiel"],
    ["feldTriGrad", "V18.528 — der trilineare Brick-Gradient im WGSL fiel"],
    ["_bundleZiegelTick", "V18.528 — der Region-Ziegel (Fern-Cache) fiel, das Ferne trägt der Welt-March"],
    ["_bundleZiegelTod", "V18.528"],
    ["_ziegelBackenAusGruppe", "V18.528 — der Gruppen-Bäcker fiel mit dem Region-Ziegel"],
    ["_waldZiegelBacken", "V18.528 — der Einzel-Baum-Brick war fail-closed, nun physisch fort"],
    ["WALD_ZIEGEL", "V18.528"],
    ["FERN_SCHICHT", "V18.528 — EIN Szene-Pass (Trace .36)"],
    ["FERN_LAYER", "V18.528 — EIN Szene-Pass, die Schalen leben auf Layer 0"],
    ["fernSchicht", "V18.528 — EIN Szene-Pass (Trace .36)"],
    ["_chunkBodenGpuHat", "Welle B — der Boden-Satz hält die CPU-Arrays (Views)"],
    ["_chunkBodenNulle", "Welle B"],
    ["_tickChunkBodenEntlassung", "Welle B"],
    ["_chunkBodenReHydrieren", "Welle B"],
    ["_chunkEntlass", "Welle B — Entlass-Schlange und -Bytes"],
    ["CHUNK_ENTLASS_GNADE_MS", "Welle B"],
    ["_entlassBytes", "Welle B"],
    ["_chunkRehydrierLauf", "Welle B"],
    ["wasserImBundle", "Welle B — das Wasser des Rings ist der Wasser-Satz"],
    ["aShore", "Welle L Q7 — die tote Ufer-Spalte; der Saum ist der optische Weg"],
    ["riverFoam", "Welle L Q7 — der Strähnen-Schaum ohne Gesetz-Grund (W-B1)"],
    ["_playerWaterContext", "Welle L Q6 — das Zell-Dach als Körper-Spiegel (W-K2)"],
    ["_waterCellAt", "Welle L Q6 — der Zell-Leser als dritte Wahrheit, nur noch von einer Probe gerufen"],
    ["FLOW_ADVECT_SPEED", "Welle L Q6 — die Host-Strömung 3,2 m/s neben dem Gesetz 1,2 (W-kD4)"],
    ["FLOW_ADVECT_K", "Welle L Q6 — die Schlupf-Kopplung des Spielers neben der additiven des Tiers"],
    ["convexBulge", "Welle L Q7 — der 1,55-m-Buckel des Querschnitts (W-F2)"],
    ["waterRunSurfaceAt", "Welle L Q7 — die geglättete Lauf-Fläche; der Spiegel selbst ist monoton"],
    ["_tickWaterCANearWake", "Welle L Q6 — die Annäherungs-Weckung (Ufer-Flut W-W1)"],
    ["_wakeWaterCAOnce", "Welle L Q6 — die Einstream-Weckung"],
    ["_caEvaporateSettled", "F3 — die Verdunstung der Zungen über dem Spiegel (die Haut fiel)"],
    ["_preSeedWaterCAForEdit", "F3 — die Vor-Saat des Grabens aus den alten Zellen (sein Dach war die zweite Fläche)"],
    ["WAKE_CA_RADIUS", "Welle L Q6"],
    ["_voxelChunkNearPlayer", "Welle L Q6 — der Nah-Test der Weckung"],
    ["_caWoken", "Welle L Q6"],
    ["waterRenderMode", "Welle L Q7 — der Render-Schalter Zell-Sheet/Zell-Iso"],
    ["_cullWaterUndersides", "Welle L Q7 — die Unterseiten-Schere der Zell-Iso"],
    ['"chunk-water-iso"', "Welle L Q7 — der Kind-Stempel der Zell-Iso"],
    ["select-waterrender", "Welle L Q7 — die Auswahl im Einstellungs-Band"],
    ["_ensureWaterfallMaterial", "Welle L Q7 — die Saat ohne Leser"],
    ["waterfallUniforms", "Welle L Q7"],
    ["waterfallMaterial", "Welle L Q7"],
    ["sys.lastT", "Welle L Q7 — der Regen fiel je Frame im Haupt-Thread; die Lage rechnet der Vertex"],
    ["dt * 42", "Welle L Q7 — die Fall-Zahl des Labors wohnt im REGEN_GESETZ", ["worlds/terrain/phytogenesis.js", "foundry-bruecke.js"]],
    ["aboveWater < 2.0", "Welle L Q7 — die Strand-Glocke trägt bis 0,6 + 1,9 m (imStrand)"],
    ["seg.halfW || 0", "Welle L Q7 — die Halbbreite am Fußpunkt wie im Main (hwA/hwB)"],
    ["kroneAnteil", "Gegenprüfung 07.10. — die Krone nach 0,6 der Bank-Rampe (die Steilwand)"],
    ["carveBankSlope", "Gegenprüfung 07.10. — die Bank-Rampe Tiefe × 1,4; die Bank ist bankNeigung"],
    ["kn.T - y", "Gegenprüfung 07.10. — das Gewicht der Gleit-Zone; die Dichte nimmt Kanal und Damm"],
    ["_nahStreuSpiegel", "Gegenprüfung 07.10. — der Kronen-Sprung des Schilf-Bands (13 Sprünge bis 1,0)"],
    ["_chunkBundleAnker", "Welle B — der Satz ist der EINE Eintritt (_chunkSatzEin / _streuNahEin)"],
    [".iStart", "Welle 6 Boden-Schatten — je Pass ein Abschnitt (_chunkSatzPass), kein Ring-Index"],
    [".iVoll", "Welle 6 — der ganze Satz zeichnet nie; je Pass ein Abschnitt (_chunkSatzAbschnitt)"],
    ["_satzWerferWahl", "Welle 6 — die Werfer-Wahl der Bau-Sätze ist der Abschnitt je Pass (_chunkSatzPass)"],
    ["_chunkSatzVerdraeng", "Welle 6 — kein Abschnitt verdrängt einen anderen; der Index wächst (_chunkSatzUmlegen)"],
    ["_chunkBundleRegionKey", "Welle B"],
    ["_bundleKugelWeite", "Welle B — kein Chunk-Bürger wächst eine Region-Kugel mehr"],
    ["_acquireScatterMesh", "Welle B — der Streu-Satz je Art (_streuNahArt)"],
    ["_releaseScatterMesh", "Welle B"],
    ["_drainScatterMeshPools", "Welle B"],
    ["_scatterMeshPools", "Welle B"],
    ['"deck-streu"', "Welle B — die Deck-Streu ist der zweite Block der Fern-Mesh je Art"],
    ["_archPlacedRegionKey", "Welle B — der platzierte Bau ist global, ein Studio-Leaf keyt nach Geometrie"],
    ["useRegionArchCull", "Welle B"],
    ["ARCH_REGION_CULL_MAX_SPAN", "Welle B"],
    ["p:s:", "Welle B — die platzierte Fern-Superregion"],
    ['"@p:"', "Welle B"],
    ["_archGroupKeyReapable", "Welle B — jede leere Gruppe fällt durch den Leer-Chokepoint"],
    ["_anazhDiaetRid", "Bundle-Wahrheit — die Diät schreibt je Programm und Render, kein Stempel"],
    ["_diaetGeteilteOffen", "Bundle-Wahrheit — das Nachziehen der Abkürzung (8cf8cb5) wird nie integriert"],
    ["useRegionRenderBundles", "Bundle-Wahrheit — kein Kill-Switch, die Bundles sind der EINE Weg"],
    ["_fxaa", "04.10. — TRAA trägt die Kantenglättung (_ensurePostProcessing)"],
    ["taaLite", "04.10. — das nie gesetzte TAA-Flag; uDitherT rotiert, wo state.traaNode steht"],
    ["_foliageResScale", "K50 — die Szenen-Skala ist EINE Größe (_szeneSkalaWirk), kein Stellglied des Reglers"],
    ["foliageResCeiling", "K50 — state.szeneSkala (der Regler „Szene-Auflösung“)"],
    ["_camMotion01", "K50 — die Wahrnehmung las nur der gefallene Laub-Faktor"],
    ["PERF_SCENE_RES_", "K50"],
    ["PERF_FOLIAGE_RES_", "K50 — SZENE_SKALA_MIN"],
    ["PERF_RENDER_SCALE_", "K50 — die Pixel-Kappe trägt _applyRenderScale ohne Skala"],
    ["RES_SCALE_DWELL_MS", "K50"],
    ["_traaVortiefe", "K50 — die Vortiefe im Kanal a der Geschichte (_zeitAufloesung)"],
    ["_traaNeustartZug", "K50 — der Neustart ist ein Frame ohne Geschichte"],
    ["_foundryGruppenKey", "Integration bild-wahrheit — _foundryKoerperKey ist der EINE Körper-Schlüssel"],
    ["viewportLinearDepth", "W7 — _szeneTiefe ist die EINE Szenen-Tiefe (Wasser und Feld-Pass)"],
    ["_cellLodF", "W1 — die Fernform je Art (`_foundryFernForm`), nie die geklemmte Stufe"],
    ['"litter"', "W1 — die Streu-Schicht litter fiel final (kein Totholz-Körper im Studio)"],
    ["_streuGesetzBahnOffen", "Integration 05.10. — _weltMarchGezeichnet, dieselbe Wand wie der Feld-Pass"],
    ["FOUNDRY_KIND_LOD", "Integration 05.10. — _foundryServierStufe, ohne Config KERN-PFLICHT"],
    ['baum_totholz: "eiche"', "Integration 05.10. — Totholz als belaubte Alias-Eiche kehrt nie zurück"],
    ["baum_totholz: Object.freeze", "Integration 05.10. — die Grammatik-Art Totholz fiel final"],
    ["_ensureImpostorAtlas", "W6 — der Canvas-Atlas je Karte (_impostorAtlas: EINE Array-Textur)"],
    ["_impostorAtlasMap", "W6 — die Record-Map je Karte (_impostorAtlas().zellen)"],
    ["_paintStudioAtlasCells", "W6 — das Umdrehen im Haupt-Thread (Studio-Layout lädt ohne Umdrehen)"],
    ["_reframeImpostorFlat", "W6 — der Rahmen reist je Instanz (aRahmen)"],
    ["_bakeImpostorSilhouetteCanvas", "W6 — die Silhouette erreichte das Auge nie"],
    ["_buildImpostorCrossGeometry", "W6 — EIN Einheits-Quad (_impostorQuad)"],
    ["impostorKey", "W6 — EIN Karten-Material (impostorAtlas)"],
    ["_rec.frame", "W6 — die Programm-Konstante der Sichthöhe (|aKarte.w|, der Stempel der L1-Höhe)"],
    ["rttBaked", "W6 — die Zelle ist gebacken"],
    ["rttFailed", "W6 — die Zelle ist gescheitert"],
    ["silhouetteWartend", "W6 — der Zensus zählt wartende Zellen"],
    ["_linearZuSrgb8", "Integration W6 — der Karten-Codec kodiert linear → sRGB (phyto-core)"],
    ["aOccl", "W6 — die Verdeckung ist das Vorzeichen von aKarte.w"],
    ["aZelle", "W6 — die Schicht ist aKarte.x"],
    ["aRahmen", "W6 — der Rahmen ist aKarte.yz"],
    ["aImpX", "W6 — die Ecke ist 2·uv.x − 1"],
    ["LOD_TRI_BUDGET_MUL", "W5 — die Kosten wohnen im Asset (lod.budget.tree[0]), Lehre 19"],
    ["_WIRT_WURF", "Integration W8 — das Budget aller Kerne trägt den Wurf (lod.budget[kind][stufe].schatten)"],
    ["AnazhRealm.LOOK_KLASSEN", "Integration W8 — phyto-core LOOK_KLASSEN / budgetLook ist die EINE Liste"],
    ["FOUNDRY_VERSCHMELZ_VERTS", "Integration W8 — phyto-core BUDGET_GESETZ.verschmelzVerts"],
    ["(lf.castShadow ? 1 : 0)", "Integration W8 — der Flatten verschmilzt nach budgetSippe"],
    ["(n.receiveShadow ? 1 : 0)", "Integration W8 — die Starr-Bindung bindet nach budgetSippe"],
    ["KLEIN_VEGETATION_SPECIES", "Waldboden — die Arten sind Studio-Zeilen (placement.boden)"],
    ["_scatterSpeciesGeometry", "Waldboden — die Gestalt baut das Studio (Foundry)"],
    ["_scatterImpostorGeometry", "Waldboden — das Kreuz-Fernfeld fiel"],
    ["_scatterMaterial(", "Waldboden — der Studio-Stoff (`_foundryTreeMaterial`)"],
    ["_applyScatterMotion", "Waldboden"],
    ["_buildVoxelChunkScatter", "Waldboden — die Nah-Streu hängt am Schirm (`_nahStreuKachel`)"],
    ["_disposeVoxelChunkScatter", "Waldboden"],
    ["_enqueueScatter", "Waldboden"],
    ["_tickPendingScatter", "Waldboden"],
    ["pendingScatter", "Waldboden"],
    ["voxelChunkScatter", "Waldboden — die Kachel trägt ihre Pflanzen (nahStreu.kacheln)"],
    ["_streuNahArt", "Waldboden — die Senke je Art × Gestalt × Stufe × Teil (_streuNahSenke)"],
    ["DEKO_FERNFELD", "Waldboden — jenseits der Nah-Streu trägt der Boden"],
    ["_tickDekoFernfeld", "Waldboden"],
    ["_buildDekoFernfeldSpecies", "Waldboden"],
    ["_dekoFernfeldZustand", "Waldboden"],
    ["_dekoFernSetzen", "Waldboden"],
    ['"deko-fernfeld"', "Waldboden"],
    ["_tickDeckStreu", "Waldboden"],
    ["_buildDeckStreuSpecies", "Waldboden"],
    ["_scatterChunkRng", "Waldboden — der Wurf-Strom je (Zelle, Art) lebt in _nahStreuKachel"],
    ["dekoDensity", "Waldboden — die Last-Dichte ist _effectiveFoliageDensity"],
    ["dekoDichte", "Waldboden — die Kaskade trägt keine Deko-Bänder"],
    ["_understoryNiche", "Waldboden — das Boden-Gesetz ist die EINE Platzierung (bodenGewicht)"],
    ["_undergrowthGroundFactor", "Waldboden"],
    ["_kronenMult", "Waldboden"],
    ["AnazhRealm.KRONEN", "Waldboden"],
    ["blumeFloor", "Waldboden"],
    ["farnFloor", "Waldboden"],
    ["blume_tulpe", "Waldboden — die Blume ist die Studio-Blume"],
    ["blume_klee", "Waldboden — die Blume ist die Studio-Blume"],
    ["blume_mohn", "Waldboden — die Blume ist die Studio-Blume"],
    ["gestruepp_stecher", "Waldboden — das Gestrüpp ist das Studio-Gestrüpp"],
    ["schilf_rohr", "Waldboden — das Schilf ist das Studio-Schilf"],
    ['farn_busch: "strauch"', "Integration Waldboden — das Kraut-Stratum ist der Studio-Farn"],
    ["_streuAlbedo", "Integration Waldboden — die Studio-Arten backen ihre Farbe im Studio (vegFarbe)"],
    ['baum_buche: "mammut"', "Waldboden — baum_buche ist die Studio-Buche"],
    ['baum_karst: "eiche"', "Waldboden — baum_karst ist der Studio-Karst-Baum"],
    ["new THREE.Fog(", "V18.530 — die Luft ist scene.fogNode, kein linearer Nebel"],
    ["_atmosphere(", F_D3_SONNE],
    ["_fATM", F_D3_SONNE],
    ["_nebN", "D3 — die Kuppel liest die Himmels-Sicht der Tafeln (_atmoLutBau), keine Nebel-Kuppel"],
    ["_hazeCol", "D3 — die Kuppel liest die Himmels-Sicht der Tafeln, kein Grau-Schleier"],
    ["mieKeule", "D3 — die Keule zur Sonne trägt die Mie-Phase des Gesetzes (ATMO_GESETZ.mieG)"],
    ["mieAnteil", "D3 — die Keule zur Sonne trägt die Mie-Phase des Gesetzes"],
    ["mieGlanz", "D3 — die Keule zur Sonne trägt die Mie-Phase des Gesetzes"],
    ["nebulaColor", "D3 — der Träger der Tönung heißt himmelTint (die Nebel-Kuppel fiel)"],
    ["_skyEnvTex", "D3 — die Umgebung ist der Wandel-Pass der Himmels-Sicht (rtEq → PMREM), keine CPU-Malerei"],
    ["RAYLEIGH_BETA", "D3 — die Rayleigh-Tiefe wohnt im Gesetz (ATMO_GESETZ.rayleighTiefe)"],
    ["ATMOS_GESETZ", "D3 — das Labor liest ATMO_GESETZ (foundry-core)", ["phyto-core.js", "worlds/terrain/phytogenesis.js"]],
    ["LUFT_GESETZ", "D3 — die Luftmassen-Sonne fiel, die Nacht trägt ATMO_GESETZ.nacht", ["phyto-core.js", "worlds/terrain/phytogenesis.js"]],
    ["_AIR_SOFT", "D3 — keine Luftmassen-Glättung, der Durchlass ist Hillaire", ["worlds/terrain/phytogenesis.js"]],
    ["_moonCol", "D3 — der Mond-Hue ist ATMO_GESETZ.nacht.mond", ["worlds/terrain/phytogenesis.js"]],
    ["_dayNightApplyHemiAndFog", "V18.530 — _dayNightApplyLuft"],
    ["_smoothFogEdge", "V18.530 — kein Lade-Nebel, der Fern-Ring deckt Ungebautes"],
    ["_fogEdgeSmooth", "V18.530"],
    ["_builtGrassRingRadius", "V18.530 — die Gras-Front trieb nur den Lade-Nebel"],
    ["_builtWaterRingRadius", "V18.530 — die Wasser-Front trieb nur den Lade-Nebel"],
    ["AWAKEN_FOG_FAR", "V18.530 — kein Erwachen-Kokon"],
    ["FOG_EDGE", "V18.530 — keine Nebel-Kanten-Trägheit"],
    ["sichtOeffnungM", "V18.530 — keine Höhen-Öffnung, die Luft trägt in jeder Höhe"],
    ["_oeffnungUmgebung", "V18.530"],
    ["_syncAtmoToViewDistance", "V18.530 — kein Ring-gekoppelter Schleier"],
    ["_detailViewDistance", "V18.530"],
    ["hazeFar", "V18.530 — kein Höhen-Melt neben der Luft"],
    ["hazeNear", "V18.530"],
    ["heightWeight", "V18.530 — kein Höhen-Melt in AERIAL"],
    ["heightCap", "V18.530"],
    ["setFogDistance", "V18.530 — der tote Fog-Distanz-Regler"],
    ["fogDistance", "V18.530"],
    ["slider-fog", "V18.530"],
    ["uFogNear", "V18.530 — kein Wasser-eigener Nebel"],
    ...["uIrr", "_feldLichtSync", "_feldEnvIrradianz"].map((token) => [token, "Licht K3 — Wasser, Feld und Panorama lesen das Licht der Welt (_weltLicht)"]),
    ["_fernRingFarbe", "V18.530 — die Fern-Farbe liest die Boden-Farbe + den Wald (_fernFarbeAt)"],
    ["_buildSkyPlanets", "V18.530 — die Wandelsterne leben im Sternfeld"],
    ["_loopSkyboxPlanets", "V18.530 — _loopSkyboxZeit"],
    ["state.planets", "V18.530"],
    ["numPlanets", "V18.530"],
    ["_stlWegeAddStrip", "V18.530 — Wege malen in die Wege-Karte, Zäune in _stlZaunAddStrip"],
    ["_stlWegeEnsurePool", "V18.530 — _stlZaunEnsurePool"],
    ["_stlWegeDisposePool", "V18.530 — _stlWegeDispose (Zaun-Pool + Wege-Karte)"],
    ["state.stlWege", "V18.530 — state.stlZaun / state.wegeKarte"],
    // mauer-im-stoff: Stadtmauer und Zaun zeichnen im Satz der Einfriedung (der Bau-Stoff der Welt, die Gestalt aus fachwerk
    // `mauerNetz` · `zaunNetz`) — die Kiste mit Instanz-Farbe und ihre zwei Pools fielen
    ["_stlZaunAddStrip", F_EINFRIEDUNG],
    ["_stlZaunEnsurePool", F_EINFRIEDUNG],
    ["_stlMauerEnsurePool", F_EINFRIEDUNG],
    ["_stlStreifen", F_EINFRIEDUNG],
    [".stlZaun", F_EINFRIEDUNG],
    [".stlMauer", F_EINFRIEDUNG],
    ['"siedlung-zaun"', F_EINFRIEDUNG],
    ['"siedlung-mauer"', F_EINFRIEDUNG],
    ["wk.formen", "Integration 05.10. — wk.siedlungen (Formen je Siedlung, Hülle)"],
    ["Math.max(f.ex, f.ez)", "Integration 05.10. — _wegeFormRadius: die Diagonale des gedrehten Kastens"],
    ["kronendach: Object.freeze", "Integration 05.10. — _fernFarbeTeile (Art × kronenSchatten), uSeasonMul"],
    ["farbeJeTakt", "Integration 05.10. — das Fern-Farb-Budget (FERN_FARBE.msJeTakt, _fernFarbTakt)"],
    ...[
        "_fernFarbeTeile(", "_fernFarbeMasche(", "_fernFarbeAt(", "_fernRingTeile(",
        "_fernRingFaerben(", "_fernFarbTakt(", "_fernRingGpuMal(", "_feldZeichnerHoehen(",
        "_voxelWorkerHoehen(", "_feldPassFaerben(", "_flussAbdruck(", "_fernSchuttAt(",
        "_fernRingDeckMisch(", "_fernFlussDeckung(",
    ].map((token) => [token, "B2 — der Horizont rechnet im Fern-Faden, der Haupt-Faden-Weg fiel"]),
    ["new Ammo.", "V18.331 — Feld-Physik; die Leck-Linse der CI fiel V18.530"],
    ["Ammo.destroy(", "V18.331 — Feld-Physik; die Leck-Linse der CI fiel V18.530"],
    ["_b1.klinge", "Welle 5 — die Trauer-L1 trägt Strähnen (tree[1].straehne), keine Klinge"],
    ['".klinge fehlt"', "Welle 5 — die Budget-Wand von tree[1].klinge ist mit der Trauer-Klinge gefallen"],
    ["cup, seg)", "Welle 5 — die Segment-Zahl der Trauer-Klinge (pushLeaf seg) ist mit ihr gefallen"],
    ["__foliageAtlasError", "Integration Welle 5 — kein Stoff ohne seinen Atlas (_blattAtlasProbe)"],
    ["_baumGrammatikFit", "05.10. — fern ist der Baum seine Karte (gate:fernwald)"],
    ["_baumKapselFit", "05.10. — _gestaltKapselFit (Fels, Blume der Gesetz-Streu)"],
    ["__baumGrammatik", "05.10. — der Grammatik-Beipack hatte keinen Leser mehr", ["worlds/terrain/phytogenesis.js", "foundry-bruecke.js"]],
    ["sdCappedCone", "05.10. — kein Kegel-Stumpf im Welt-March (nur der Baum-Satz trug ihn)"],
    ["abaum:", "05.10. — die Gesetz-Streu heißt agesetz:, Bäume haben keinen Satz"],
    ["opts.fernNode", "Integration 05.10. — kein Distanz-Schwund in der Karten-Maske (_archKartenHorizont)"],
    ["KARTEN_HORIZONT_SCHWUND_M", "Integration 05.10. — KARTEN_HORIZONT_SAUM_M (Rand je Eintrag)"],
    ["_archInKartenZone", "Integration 05.10. — die EINE Stufen-Wahl (_chooseLODForDistance) trägt fern"],
    ["entry._fernKarte", "Integration 05.10. — kein Zonen-Voll-Stempel (_lodSlotVoll)"],
    ["setWaterShoreWidth", "Welle 5 — der optische Weg in Metern trägt das Ufer"],
    ["setWaterDepthRange", "Welle 5 — der Durchlass trägt die Tiefen-Farbe"],
    ['"slider-watershore"', "Welle 5 — kein Ufer-Regler"],
    ['"slider-waterdepth"', "Welle 5 — kein Tiefen-Regler"],
    ["waterShoreWidth", "Welle 5"],
    ["waterDepthRange", "Welle 5"],
    ["uShoreWidth", "Welle 5"],
    ["uDepthRange", "Welle 5"],
    ["waterThick", "Welle 5 — wegM (optischer Weg in Metern)"],
    ["lakeBaseFoam", "Welle 5 — ruhiges Wasser schäumt nicht"],
    ["const uSkyCol ", "Welle 5 — das Wasser spiegelt die Himmels-Umgebung (_himmelUmgebungTex)"],
    ["skyCol: uSkyCol", "Welle 5 — der Spiegel liest die Himmels-Umgebung"],
    ["WG.tief", "Welle 5 — der Wasser-Körper ist R∞ = 0,33·b_b/(wK+b_b) (WASSER_GESETZ.koerperStreu)"],
    ["_fernFlussFarbe", "K16 — der Fluss der Ferne ist der Wasser-Anteil aNass, gezeichnet mit _wasserBlick"],
    ["FERN_FARBE.wasser", "K16 — die Ferne trägt den Wasser-Körper des Gesetzes (_wasserKoerper), kein Fern-Blau"],
    ["0.0196, 0.0863, 0.1706", "K16 — das Fern-Blau 0x265273 fiel, R∞ aus WASSER_GESETZ"],
    ["_flussBreite", "K16 — die Breite des Flusses ist das Gesetz des Kerns (gelaende-core flussBreite)"],
    ["HC.widthMin", "K16 — jeder Fluss-Punkt trägt seine Breite; das Minimum ist FLUSS_BREITE.min des Kerns"],
    ["ctx.getLevel(", "Welle 5 — das Sheet liest das gezeichnete Dach (getDach, _caDach)"],
    ["getLevel: (", "Welle 5 — der Sheet-Kontext trägt getDach, keinen Live-Pegel"],
    ["_studioGround", "Welle 5 — die Boden-Palette liegt synchron im Terrain-Namensraum (BODEN_FARBE)"],
    ["0.42, 0.44, 0.49", "Welle 5 — der Stein-Zwilling; die Palette ist Studio PORTAL_GROUND linear"],
    ["litTint", "Welle 5 — der Fragment-Waldkern; die Laubstreu folgt den Kronen (_kronenStreuNeu)"],
    ["G.floorMax", "Welle 5 — der Fragment-Waldkern"],
    ["floorMax: 0.55", "Welle 5 — der Deckel des Fragment-Waldkerns"],
    ["const _dryW ", "Welle 5 — die Dürre-Flecken (Albedo × 1,32/1,12/0,6) färbten die Streu orange"],
    [".sub(_dryW)", "Welle 5 — die Dürre-Flecken"],
    ["[0.3, 0.52, 0.22]", "Integration 06.10. — die Insel-Wiese ist BODEN_FARBE.mead"],
    ["[0.4, 0.3, 0.18]", "Integration 06.10. — der Insel-Hang ist BODEN_FARBE.dirt"],
    ["[0.34, 0.32, 0.3]", "Integration 06.10. — der Insel-Fels ist BODEN_FARBE.rock"],
    ["[0.26, 0.38, 0.18]", "Integration 06.10. — das EINE Moos ist TERRAIN_GEOLOGY.mossTint"],
    ["_kronenStreuNeu(`w:", "Integration 06.10. — spawnArchitecture trägt die Krone ein (a:<id>)"],
    ["kronen.neuMalen", "Integration 06.10. — _kronenStreuWeg nimmt eine Krone exakt aus der Summe"],
    ['(emotion === "happy" ? 0.02 : 0.01)', "Welle L kreatur — der Hüpfer startet nur aus bound/pounce"],
    ["_hopV * 0.05", "Welle L kreatur — der Hüpfer integriert auf delta (updateCreatures)"],
    ["impulsProM", "Welle L kreatur — der Abflug ist v0 = √(2·g·h) (creatureJump)", ["tetrapoda-core.js"]],
    ["_hopV = def.hop", "Welle L kreatur — eine Aktion springt über creatureJump (das Sprung-Gesetz)"],
    ["updateGrowth", "Welle L kreatur — die Größe ist bodySize aus der Identität, kein Wachsen-Würfel"],
    ["lastGrowthUpdate", "Welle L kreatur — das Wachsen-Relikt fiel"],
    ["out.set(bestDx, 0, bestDz)", "Welle L kreatur — der Geruchs-Gradient (zentrale Differenz)"],
    ["m.rotation.y = rc.tyaw || 0", "Welle L kreatur — _p2pTickRemoteCreatures zieht die Gier nach"],
    ['"player_jump_power", Number((8', "Welle LF rudel — kein Würfel schreibt die Sprungkraft"],
    ['"player_speed", Number((4', "Welle LF rudel — kein Würfel schreibt das Lauf-Tempo"],
    ['"creatures_size_mul", Number(', "Welle LF rudel — kein Würfel schreibt die Tier-Größe"],
    ["cr.scale.multiplyScalar(f)", "Welle LF rudel — die Tier-Größe ist die bodySize-Achse"],
    ['"time_of_day"', "Leben-Schau 2 — der Zwilling fiel, die Uhr stellt nur set_time_of_day"],
    ["time_of_day: ([value])", "Leben-Schau 2 — der Zwilling time_of_day schrieb die Uhr roh"],
    ["this.state.dayLengthMinutes = state.dayLengthMinutes", "Leben-Schau 2 — die Tag-Länge ist die Wahl des Spielers (localStorage), das Laden setzt sie nie"],
    ["dayLengthMinutes || 8", "Leben-Schau 2 — der Standard ist DAY_LENGTH_DEFAULT_MINUTES (60)"],
    ["player_size_mul", "Welle LF rudel — die Spieler-Skala ohne Gesetz-Achse fiel"],
    ["cr.userData.speedMul =", "Welle LF rudel — der Tempo-Hauch wird gelesen (tempoHauch)"],
    ["TG.signaturen", "Welle LF rudel — das Temperament ist temperamentDerGattung"],
    ["_temperamentSoul", "Welle LF rudel — das Temperament ist je Gattung × Größe gecacht"],
    ["boldFromDichte", "Welle LF rudel — die Natur ist der Mut des Temperaments", ["tetrapoda-core.js"]],
    ["shyFromLebendig", "Welle LF rudel — die Natur ist der Mut des Temperaments", ["tetrapoda-core.js"]],
    ["radiusBaseM", "Welle LF rudel — der Raum je Leib (separation.raumKugel)", ["tetrapoda-core.js"]],
    ["minAbstSq", "Welle LF rudel — die Herde zieht jenseits des Paar-Raums", ["tetrapoda-core.js"]],
    ["fensterSq", "Welle LF rudel — das Herden-Fenster misst im Paar-Raum", ["tetrapoda-core.js"]],
    ["herdeZug", "S6 — die Herde ist ein Verband (tetrapoda verbandZug)", ["tetrapoda-core.js"]],
    ["_flockGrid", "S6 — die Glieder je Verband statt der Gattungs-Zellen (_verbaende)"],
    ["neugierStoppM", "Welle LF rudel — die Neugier hält am Paar-Raum", ["tetrapoda-core.js"]],
    ["scentProbeM", "Welle LF rudel — die Witterung wählt die Beute an der Nase", ["tetrapoda-core.js"]],
    ["this._scentAt(cx + probeStep", "Welle LF rudel — kein Gradient der Witterung"],
    ["S.minDirectional", "witterung-windab — die Witterung ist eine Fahne windab, gegen den Wind 0 (kein Rest-Sockel)"],
    ["S.windFactor", "witterung-windab — die Fahne liest das Tempo des Winds (σ, v(θ)), kein Richtungs-Faktor"],
    ["fleeSpeedBoost", "Welle LF rudel — die Flucht ist der Sprint der Gestalt", ["tetrapoda-core.js"]],
    ["strikeRange", "Welle LF kampf — der Biss ist der Ansprung (_kreaturBissReich)", ["tetrapoda-core.js"]],
    ["pirschStoppM", "Welle LF kampf — die Hetze hält in der Weite des Ansprungs", ["tetrapoda-core.js"]],
    ["kippNachklangSec", "Welle LF kampf — der Leichnam liegt (gefuehl.leichnamSec)", ["schmiede-core.js"]],
    ["_kreaturLebend", "Welle LF kampf — der Leichnam ist kein Wesen (state.leichname)"],
    ["_kreaturZahlLebend", "Welle LF kampf — die Zahl der Wesen ist state.creatures.length"],
    ["_egoVerborgen", F_EGO],
    ["_egoWar", F_EGO],
    ["_gangQ", "Welle LF rudel — das Fuß-Ziel liegt in der Welt (Pfoten-IK _animateTierBaum)"],
    ["OBSTACLE_RAYCAST_MAX_DIST_SQ", "Welle L kreatur — _kreaturHuellenKontakt (kein Strahl je Frame)"],
    ["hasHit = this._runRaycast(", "Welle L kreatur — _kreaturHuellenKontakt"],
    ["this._kronenStreuUmzug(stufe, war, S === fernS)", "Nachbesserung 06.10. — kein Umzug vergisst eine Krone"],
    ["const _cShade =", "Integration 06.10. — der Schatten der echten Krone dunkelt, nie das Feld"],
    ["function canopyLightAt(", "Integration 06.10. — der Worker färbt ohne Kronenlicht-Feld"],
    ["function placementStandForest(", "Integration 06.10. — der Worker-Spiegel des Wald-Stands fiel"],
    ["_p2pDisposeMesh", "Frost-Nachbesserung 08.10. — der Mitspieler-Leib entsorgt über die EINE Regel _disposeSoulGroup"],
    ["UNDERGROWTH_CANOPY_K", "Integration 06.10. — der Worker-Spiegel des Kronenlicht-Felds fiel"],
    ["_k.mul(_T.float(0.42))", "Integration 06.10. — die Streu trägt ihre Albedo, die Krone ihren Schatten"],
    ["WG.licht[0]", "Welle 5 — der Wasser-Körper ist R∞ im Licht des Orts (koerperAlbedo × uIrr)"],
    ["WG.spiegel.dim", "Welle 5 — der Spiegel ist die Himmels-Umgebung × Schlick-Fresnel"],
    ["const mixT = mix(", "Welle 5 — Tief und Flach trennt der Durchlass, kein Noise-Mix"],
    ["vnoise(xz.mul(0.05).add(uTime.mul(0.03)))", "Welle 5 — die Noise-Tönung baseN des Wassers"],
    ["_glutVariant(", "Welle 5 architektur — die Feuerstelle trägt ihre Gestalten im Gesetzbuch"],
    ["GLUT_VARIANTS", "Welle 5 architektur — glutbrunnen streut ohne Formations-Pool"],
    ['prefix: "glut"', "Welle 5 architektur — kein Glut-Pool im SCATTER_VARIANT_POOL"],
    ["row.wirte", "Integration W5-Körper — der Deck-Mantel liegt auf der Haut der Wurzel (Strähnen je Fläche)"],
    ["Math.sqrt(anteil * 3)", "Integration W5-Körper — kein fester Mantel-Radius je Wirt"],
    ["T.neckMid", "Integration W5-Körper — der Hals-Mantel ist eine Röhre entlang des Halses", ["tetrapoda-core.js", "worlds/tetrapoda/tetrapoda.js"]],
    ["art.kopf.auge", "Integration W5-Körper — der Ofen liest kern.tierAuge"],
    ["__TK.tierauge.c,", "Integration W5-Körper — das Lab liest tierAuge", ["worlds/tetrapoda/tetrapoda.js"]],
    ["__TK.tierauge.emissiv", "Integration W5-Körper — die Glut ist ein Anteil der Iris (tierAuge)", ["worlds/tetrapoda/tetrapoda.js"]],
    ["emissiv: 0x442200", "Integration W5-Körper — tierauge trägt glut, keine eigene Farbe", ["tetrapoda-core.js"]],
    ["faustOffset", "Integration W5-Körper — der Griff sitzt auf rig.handMitte (Ofen-Beipack)"],
    ["_applyCreatureAllometry", "Integration W5-Körper — die Glied-Dicke trägt ART_GESTALT.bein"],
    ["ambient.osc1", "Welle 5 Klang — der Drohn; die Welt rauscht aus klang:UMWELT (wind/laub/…)"],
    ["ambient.ambientGain", "Welle 5 Klang — der Drohn"],
    ["symphony.weather)", F_KLANG_REGEN],
    ["symphony.weather;", F_KLANG_REGEN],
    ["_symphonyWeatherTarget", "Welle 5 Klang — Regen = UMWELT.stimmen.regen"],
    ["hydroAudio", "Welle 5 Klang — Ufer/Fluss/Fall aus dem Hör-Ring (_umweltRingProbe)"],
    ["_buildHydroAudioLayer", "Welle 5 Klang — _umweltKlangBauen"],
    ["_tickHydrosphereAudio", "Welle 5 Klang — _umweltKlangTick (Kosten je Frame konstant)"],
    ["_pointSegDist2D(px, pz, pts[k]", "Welle 5 Klang — der Fluss-Segment-Scan je Takt (Kosten ∝ Weltgröße)"],
    ["playCreaturePing", "Welle 5 Klang — _tierRuf (die Stimme folgt dem Körper)"],
    ["creaturePingCount", "Welle 5 Klang — symphony.tierRufe"],
    ["_tagToFrequency", "Welle 5 Klang — UMWELT.tier (Grundton ∝ Körperlänge^−0,9)"],
    ["_tierKoerperLaenge", "Welle 5 Klang — _creatureKoerperLaenge (EINE Körperlänge)"],
    ["_playCreatureTaskPing", "Integration W5-Klang — das Tier antwortet mit seiner Stimme (_tierRuf)"],
    ["CREATURE_TASK_PING_FREQ", "Integration W5-Klang — keine Ping-Tonhöhe je Auftrag"],
    ["CREATURE_SPECIALIZATION_PING_FREQ", "Integration W5-Klang — der Aufstieg ist ein Freuden-Ruf"],
    ["_glutVolumen", "Integration W5-Klang — _glutFlaeche (die Brenn-Fläche)"],
    ["vRefM3", "Integration W5-Klang — UMWELT.stimmen.glut.bettRefM (das Glutbett der Studio-Feuerstelle)", ["klang-core.js", "worlds/klang/klang.js"]],
    ["1 - this._canopyLightAt(px, pz, fussY)", "Integration W5-Klang — die Laub-Deckung ist _kronenStreuAt"],
    ["this._canopyLightAt(x, z, y, m)", "K70 Boden nah — das Bodenlicht der Nah-Wiese ist _bodenLichtFeld"],
    ["(1 - streu * 0.85)", "K70 Boden nah — die Kronen-Karte wirkt einmal, im Licht (_bodenLichtFeld)"],
    ["licht: this._canopyLightAt(", "K70 Boden nah — das Licht der Nah-Streu ist _bodenLichtFeld"],
    ["this._playWaterReactionPing()", "Integration W5-Klang — _playWaterReactionPing(fussabdruecke)"],
    ["feldCull", "05.10. — der Feld-Cull (Compute-Kompaktierung + indirekte Draws) fiel ganz"],
    ["FeldCull", "05.10. — die Linsen-Haken __anazhFeldCull/__anazhFeldCullExtern"],
    ["FELD_CULL", "05.10."],
    ["g.mesh.dispose()", "W6 — _instanzAbschied (die Instanz-Gruppe)"],
    ["P.mesh.dispose()", "W6 — _instanzAbschied (Fundament- und Zaun-Pool)"],
    ["R.mesh.dispose()", "W6 — _instanzAbschied (der Rauch-Satz des Dorfs)"],
    ["a.mesh.dispose()", "W6 — _instanzAbschied (die Senken der Nah-Wiese und der Nah-Streu)"],
    ["_streuNahMesh", "Integration W6 — EINE Senke (_senkeMesh)"],
    ["_nahWieseMesh", "Integration W6 — EINE Senke (_senkeMesh)"],
    ["_nahWieseKachelMeshes", "Welle 6 — die Senken der Nah-Wiese (_nahWieseSenken, _nahWieseBestand)"],
    ["_nahWieseKachelEntsorgen", "Welle 6 — die Kachel trägt nur Daten (_nahWieseKachelFaellt)"],
    ['"nahWiese:" + key', "Welle 6 — kein Mesh je Kachel (nahWiese:L<stufe>:<v>:<teil>)"],
    ["nahWiese:${v}:L${stufe}", "S3 wiese-gestalten — der Name trägt die Stufe vorn (nahWiese:L<stufe>:<v>:<teil>)"],
    ["nw.gruppe", "S3 wiese-gestalten — keine Sammel-Gruppe der Nah-Wiese, die Senke hängt in der Szene"],
    ["__strauchZeile", "Welle 6 — die Holz-Zeile ist die Stufe selbst (stufenRezept, emitTree)", ["worlds/terrain/phytogenesis.js", "foundry-bruecke.js"]],
    ["[4000, 1500, 1400]", "Welle 6 — der Strauch hat kein Rezept 0 (die Klingen-Krone)"],
    ["_chunkSatzLeert", "W7 — _chunkSatzVerdichten (der leere Satz ist der Fall Inhalt 0)"],
    ["s.leerSeit", "W7 — s.ueberSeit (die Frist zählt ab dem Überschreiten der Schwelle, für jeden Satz)"],
    ["this._senkeMesh(a, 64, this.state.scene)", "w27-takt-streu — die Senke der Nah-Streu wächst im Bestand ihrer Familie (_bestandFamilie)"],
    ["positionGeometry.y.mul(wiegen)", "w27-takt-streu — die Höhe der wiegenden Nah-Streu ist Vorlage × Skala der Instanz (_weltNaht)"],
    ['"|wiegt:"', "W7 — EIN wiegender Stoff je Regler, nie je Studio-Skala (|wiegt)"],
    ["kartenSicht", "W7-Vereinigung — die Karten wählt die GPU wie jede globale Gruppe (_instanzWahlGpu)"],
    ...[
        "_instanzWahlPass",
        "_instanzWahlWeg",
        "_instanzWahlLegt",
        "_instanzWahlSteht",
        "_instanzWahlMerke",
        "_instanzSlotStand",
        "_instanzWahlZurueck",
        "_instanzWahlGruppen",
        "_instanzBehalten",
        "_instanzFensterGilt",
        "_instanzFenster(",
        "_wahlRaender",
        "_wahlAbdruck",
        "_wahlWeg",
        "_archGroupTausch",
        "_instanzTausch",
        '"@wahl"',
        "wahlHaupt",
        "wahlSchatten",
        "wahlNeu",
        "_wahlJe",
        "wahlStufe",
    ].map((token) => [token, "w25-gpu-wahl — jede globale Gruppe wählt die GPU (_instanzWahlGpu, das Fenster in PASS_WAHL_WGSL)"]),
    ...["_nahWieseSicht", "_nahWieseFernSatz", "_wieseFernAnker", "_wieseFernWahl", "_wieseFernSchreib", "fernHalt"].map(
        (token) => [token, "w25-gpu-wahl — Nähe, Ferne und Schale der Nah-Wiese wählt die GPU (_nahWieseBestand, _wieseAugeTakt)"]
    ),
    ...[
        "_streuSatzArt",
        "_streuNahSatz",
        "_streuNahBereich",
        "_nahStreuArmlaenge",
        "STREU_SATZ_ATTR",
        "STREU_FEST_ATTR",
        "JAHR_SATZ_ATTR",
        "_satzKernWiege",
        '"aWiege"',
        "_nahWieseZustand",
        "zustandCap",
    ].map((token) => [token, "w27-takt-streu — die Nah-Streu wählt die GPU je Pflanze (_nahStreuBestand, der Zustand jeder Nähe _naheZustand)"]),
    ["_sichtKugel", "W7-Vereinigung — das EINE Gesetz der Pass-Wahl (_passTrifft)"],
    ["_instanzKapselTrifft", "W7-Vereinigung — die Licht-Kapsel gilt jedem Leser (_passTrifft)"],
    ["_instanzWahlLage", "W7-Vereinigung — EINE Lage je Pass für jeden Leser (_passWahlLage)"],
    ["INSTANZ_WAHL", "W7-Vereinigung — die Konstanten des Gesetzes (PASS_WAHL)"],
    ["SICHT_RAND", "W7-Vereinigung — der Rand ist ein Teil des Gesetzes (PASS_WAHL.sichtRand)"],
    ["_hoehlenVerdeckt", "Welle 7 — die Horizont-Sperre (_hoehlenSperre) und der Weg hinaus"],
    ["tor.verdeckt", "Welle 7 — die Mündung trägt ihre Sperre (tor.sperre)"],
    ["_hoehlenAugeGleich(tor,", "W7-Vereinigung — die Sperre gilt je Auge UND je Boden (H.boden)"],
    ["lib/stoff-linse", "Welle G — EINE Shader-Kosten-Linse (scripts/lib/shader-kosten.cjs)", ["scripts/werkbank.cjs", "scripts/playtest.cjs", "scripts/diag-post-kette.cjs"]],
    ["__stoffProgramm", "Welle G — das Programm eines Stoffs liest der Frame-Zensus (__shaderKosten, stoffe)", ["scripts/werkbank.cjs", "scripts/playtest.cjs"]],
    ['cmd === "stoff"', "Welle G — `werkbank shader --stoff`", ["scripts/werkbank.cjs"]],
    ['req.url === "/stoff"', "Welle G — der Weg /shader", ["scripts/werkbank.cjs"]],
    ["feldPassBlick", "Welle G — feldMarch (EIN Satz je Stellvertreter) und feldPanorama (früher Tiefentest)"],
    ["_weltSeitenOrdnen", "Welle G — die Stellvertreter brauchen keine räumliche Ordnung"],
    ["_nebelMaterialFor", "D8 — der Portal-Nebel-Kasten (die Öffnung ist Ziel + Film)"],
    ["_nebelGraph", "D8 — der Volumen-March des Portal-Nebels"],
    ["rec.nebel", "D8 — die Membran trägt keinen Nebel-Kasten mehr"],
    ["portal-nebel", "D8 — die Klasse des Nebel-Kastens", ["spec/profiband/haushalt.json"]],
    ["NEBEL_GESETZ", "D8 — das Nebel-Gesetz (fogDefault · actBase · actOpen)", ["porta-core.js", "worlds/portale/porta.js"]],
    ["nebelAct", "D8 — der Atem des Nebels", ["porta-core.js", "worlds/portale/porta.js"]],
    ["NEBEL_VIS", "D8 — das duale Nebel-Gefühl (glsl-box/tsl-box)", ["porta-core.js"]],
    ["buildFog", "D8 — der Nebel des Labors", ["worlds/portale/porta.js"]],
    ["['fog',", "D8 — der Regler fog (Bodennebel) der Tore", ["porta-core.js", "worlds/portale/porta.js"]],
    ["MG.march", "D8 — der 12-Schritt-March der Membran (MEMBRAN_GESETZ.film)", ["worlds/portale/porta.js"]],
    // fachwerk-buehne (mensch.bau.bauen#1): das Labor zeichnet auf der EINEN Bühne (AnazhHuelle.studio) — sein Licht, seine Uhr,
    // sein Loop und die GLSL-Blende der Dorf-Stufen fielen mit dem r128
    ["setZeit(", "fachwerk-buehne — die Tageszeiten des Labors (die Uhr ist die der Bühne)", ["worlds/fachwerk/fachwerk.js"]],
    ["_LAB_JE_CD", "fachwerk-buehne — das Herdfeuer des Labors als Punktlicht", ["worlds/fachwerk/fachwerk.js"]],
    ["new THREE.HemisphereLight", "fachwerk-buehne — das Licht des Labors (die Bühne trägt das Licht der Welt)", ["worlds/fachwerk/fachwerk.js"]],
    ["new THREE.PointLight", "fachwerk-buehne — das Herdfeuer des Labors", ["worlds/fachwerk/fachwerk.js"]],
    ["dorfBlend", "fachwerk-buehne — die Dither-Blende der Dorf-Stufen (r128-GLSL über onBeforeCompile)", ["worlds/fachwerk/fachwerk.js"]],
    ["renderer.clippingPlanes", "fachwerk-buehne — der Schnitt ist die ClippingGroup der Anatomie", ["worlds/fachwerk/fachwerk.js"]],
    ["requestAnimationFrame(frame)", "fachwerk-buehne — der Loop ist der Takt der Bühne (S.takt)", ["worlds/fachwerk/fachwerk.js"]],
    ["_torPanorama", "D8 — das Host-Panorama der eigenen Welt (Spike); das Ziel kommt aus der Ziel-Welt"],
    ["_torPanoMal", "D8 — die Würfel-Würfe der Heimat (Spike); die Ziel-Welt rendert sich selbst"],
    ["_torPanoKamera", "D8 — die sechs Kameras des Host-Panoramas (Spike)"],
    ["_torZielRahmen", "D8-n1 — der verborgene Rahmen der Ziel-Welt im Spiel; das Studio backt, die Heimat liest"],
    ["_torZielStempel", "D8-n1 — der Stempel je Boot (jede Quelle geholt und gehasht); H5 hält ihn an den Quellen"],
    ["_torZielPlatte", "D8-n1 — die IndexedDB der Ziele; die gebackene Datei ist die Platte"],
    ["_torZielReihe", "D8-n1 — die Reihe der Welt-Aufträge im Spiel"],
    ["anazhTorZiel", "D8-n1 — die IndexedDB der Ziele"],
    ["_weltSeitenPflegen", "Welle G — die Hülle trägt jeder Eintrag selbst (Texel 0/1)"],
    ["_weltSeitenFolge", "Welle G — der Tiefentest der Hardware wählt den nächsten Treffer"],
    ["_weltSeiteDirty", "Welle G — die Seiten-Ebene fiel (auch der Aufruf der Fernwald-Linse)"],
    ["welt-march-seiten", "Welle G — die Seiten-Textur fiel", ["spec/profiband/ratsche-wiese-radeon-ego.json"]],
    ["welt-march-folge", "Welle G — die Folge-Textur fiel", ["spec/profiband/ratsche-wiese-radeon-ego.json"]],
    ["smoke-labs", "Studio-Welle S1 — gate:portal-konformanz (die echte Heimat, die echte Form)", ["package.json"]],
    ["_wsOvDebounce", "Studio-Hülle K41 — die Werkstatt entprellt im EINEN Generator (AnazhHuelle.regler, ruheMs)"],
    ["function announceReady", "Studio-Hülle K41 — die ready meldet die EINE Brücke (AnazhHuelle.bruecke mit manifest)", ["worlds/skeleton/skeleton.js", "worlds/fluid/fluid.js"]],
    ["sliderEls", "Studio-Hülle K41 — die Schieber hält der Generator (regler.eingabe / regler.sync)", ["worlds/garage/garage.js", "worlds/schmiede/schmiede.js"]],
    ["slMap", "Studio-Hülle K41 — params schreibt der Generator, kein Id-Spiegel", ["worlds/koerperstudio/koerperstudio.js"]],
    ["seedInput", "Studio-Hülle K41 — der Same lebt in der Sitzung (sitz.seedSetzen)", ["worlds/klang/klang.js"]],
    ["_sichtSteht", "Welle C — EIN Gesetz der Lage je Pass (_passLageGen, L.gen)"],
    ["_hausTuerBlockerParts", "Welle L — die Haus-Hülle der Stufe (_hausBlockerBoxen, OBB)"],
    ["_slopeProbeV", F_SLOPE],
    ["_slopeProbeH", F_SLOPE],
    ["_siedlungGesetzMemo || AnazhRealm.AUTO_SETTLEMENT", "Welle L — kein Siedlungs-Zwilling (fachwerk SIEDLUNG)"],
    ["_settlementCount", "Welle L — der Bau-Same je Art (_bauSame)"],
    ["_bauSameZaehler", "Gegenprüfung 08.10. — der Zähler des Welt-Stroms reist in worldMeta.bauSame"],
    ["_windBoeAt", "wetter.K5 — der EINE Wind am Ort (_windAt)"],
    ["_worldWindDirAt", "wetter.K5 — der EINE Wind am Ort (_windAt)"],
    ["Math.imul(seedNum, 131)", "Gegenprüfung 08.10. — EIN Same je Werk (_werkSame), vier Kopien fielen"],
    ["kontaktVorher", "D5 — der Kontakt reist im Empfänger zurück (_wandKontaktSetzen)"],
    ['creature.rotation.order !== "YXZ"', "D5 — die Gier-Ordnung YXZ an EINER Stelle (spawnCreatureAt)"],
    ["_fahrVLongPrev", "Welle L Q13 — die Längs-Beschleunigung ist die Reifen-Kraft des Kerns (z.aLong)"],
    ["_ridePitchV", "Welle L Q13 — die Nick-Feder lebt im Fahr-Zustand des Kerns (fNickV)"],
    ["_rideKurvenRollV", "Welle L Q13 — die Wank-Feder lebt im Fahr-Zustand des Kerns (fWankV)"],
    ["_rideHeaveV", "Welle L Q13 — die Hub-Feder lebt im Fahr-Zustand des Kerns (fHubV)"],
    ["_rideYawPrev", "Welle L Q13 — die Quer-Beschleunigung ist die Reifen-Kraft des Kerns (z.aLat)"],
    ["Spring.prototype.step", "Welle L Q13 — die Probefahrt-Feder ist fahrFeder im Kern", ["worlds/garage/garage.js"]],
    // bis w12-fahrzeug-decke gate:vehicle-drive A1 (eine eigene Absenz-Probe mit eigenem Selbsttest)
    ...["maxSteer:", "function carPhys"].map((token) => [token, "N6.1 — die Shell liest VC.FAHR und carPhys des Kerns", ["worlds/garage/garage.js"]]),
    ["zoneMulAt", "Welle L Q8 — die Zone trägt das Urteil (ARENA.zonen, tetrapoda trefferZone)"],
    ["zoneKindAt", "Welle L Q8"],
    ["zoneJuiceAt", "Welle L Q8 — der Hit-Stop liest die Energie des Urteils"],
    ["handlingMul", "Welle L Q8 — ein Phantom-Leser (0 Definitionen)"],
    ["handlingWindF", "Welle L Q8 — die Ausholzeit ist der Anteil der EINEN Dauer ∝ √I"],
    ["_heldSchmiedeFaktor", "Welle L Q8 — die Wirkung des Urteils (_trefferWirkung) statt der Klemme"],
    ["kapselRK", "Welle L Q8 — die Säule fiel, getroffen wird die Gestalt (_kreaturGliedTreffer)"],
    ["kapselY0", "Welle L Q8"],
    ["kapselY1", "Welle L Q8"],
    ["kapselRMin", "Welle L Q8"],
    ["mEffDmgMin", "Welle L Q8 — keine Schadens-Klemme"],
    ["mEffDmgMax", "Welle L Q8"],
    ["mEffRefKg", "Welle L Q8 — die Wirkung ist Energie gegen keRefJ"],
    ["zugJouleRef", "Welle L Q8 — E = ableitenBogen(task).energie (die Studio-Energie)"],
    ["aFlex", "K19 — der Wind liest die Gestalt (`_baumWindStoff`)", ["phyto-core.js"]],
    ["aPhase", "K19 — der Wind liest die Gestalt (`_baumWindStoff`)", ["phyto-core.js"]],
    ["_mergeAttributedGeometries", "K19 — ohne Wind-Attribute ein Zwilling von `_mergeGeometries`"],
    ["useFlexAttr", "K19 — der Pflanzen-Stoff heißt `pflanzenStoff` (er liest kein aFlex)"],
    ["Math.max(0.3, c.scale.x", F_GROB_TOR],
    ["Math.max(0.3, cr.scale.x", F_GROB_TOR],
    ["o.userData && o.userData.gattung", "Integration L — EINE Gattungs-Quelle (_kreaturGattung)"],
    ["creature.userData.gattung", "Integration L — EINE Gattungs-Quelle (_kreaturGattung)"],
    ["u.gattung || u.recipe", "Integration L — EINE Gattungs-Quelle (_kreaturGattung)"],
    ["_genesisLichtung", "Integration L D3 — die Lichtung ist ein Grundriss der Natur-Wand (_grundrissVon)"],
    ["_forestKroneWelt", "Integration L D3 — die Krone eines Wurfs ist _naturKrone (jede Quelle)"],
    ["compileAsync", "Welle K — die Erst-Zeichnung (kein Kompilat neben dem Render)"],
    ["_warmCompilePipeline", "Welle K — die Erst-Zeichnung"],
    ["_bootWarmCompileScene", "Welle K — die Erst-Zeichnung"],
    ["_kompiliere", "Welle K — die Erst-Zeichnung"],
    ["_imKompilat", "Welle K — kein Kompilat, keine Wache"],
    ["_pipeOfenMerke", "Welle K — die Erst-Zeichnung (der Warm-Ofen)"],
    ["_pipeOfenTick", "Welle K — die Erst-Zeichnung (der Warm-Ofen)"],
    ["_pipeOfenDone", "Welle K — die Erst-Zeichnung (der Warm-Ofen)"],
    ["_bundleReifeWache", "Welle K — die Erst-Zeichnung nimmt das Bundle neu auf, wenn die Pipeline steht"],
    ["_foundryWarmedMats", "Welle K — die Erst-Zeichnung"],
    ["_erstPipeline", "Welle K — die Bereitschaft liest den Zustand (_erstWartet), nie das Versprechen"],
    ["_erstNeuAufnehmen", "Welle K — EINE Warteschlange (_erstWartet ohne Pipeline)"],
    ["_menschFern", "S3 kreatur — die Gelenk-Gestalt (_gelenk) und der EINE Schalter _gelenkStufe"],
    ["wrap3", "S3 kreatur — beide Stufen unter EINEM Wrap (_gelenkGestalt)"],
    ["TIER_FERN_DIST_SQ", "S3 kreatur — die Grenze ist das Gesetz des Wechsels (LOD_SCHIRM.fehler.kreatur, _gelenkGrenzen)"],
    ["TIER_FERN_HYST", "S3 kreatur — die Hysterese ist lod.budget.kreatur.hyst (_gelenk.hyst)"],
    ["KREATUR_NAH_MESH", "stufen-gesetz — das Feld der Leiber (_feldGrenzen)"],
    ["_bewohnerFeldGrenze", "stufen-gesetz — das Feld der Leiber (_feldGrenzen)"],
    ["MENSCH_FERN_DIST_SQ", "S3 kreatur — die Grenze ist das Gesetz des Wechsels (LOD_SCHIRM.fehler.koerper, _gelenkGrenzen)"],
    ["_tierFernFolgt", "V18.538 — EIN Skelett: die Grobstufe trägt die Knochen der feinen (_gelenkGestalt)"],
    ["fernStarr", "V18.538 — der Gelenk-Guss bindet die Grobstufe für Tier UND Mensch (S3), kein Tier-Sonderweg", ["foundry-core.js"]],
    ["__wurf", "S3 — der Schatten-Teil (teil schatten) trägt den Wurf, kein Index-Vorsatz", ["foundry-core.js", "worlds/terrain/phytogenesis.js", "foundry-bruecke.js"]],
    // w28-leib-nah: jedes Kleid ist Stoff aus der Haut (koerper `kleidZonen` dicke), der Schuh der Guss des Fußes um seine Dicke —
    // die Voxel-Hülle über Teil-Punkten (der Poncho, zuletzt der Schuh) fiel samt ihrer Maschine und ihren Zonen-Zahlen
    ...["backeHuelle", "stoffHuellen", "__imKleid", "__stoffErbtHaut", "faelltAb", "voxDilate", "voxErode", "voxFill", "_vox_dilate", "_vox_erode", "_vox_fill", "_gauss1d", "_blur3", "inflate:", "z.abstand"].map((token) => [token, "w28-leib-nah — das Kleid aus der Haut, der Schuh aus dem Guss des Fußes (kleidZonen dicke); keine Voxel-Hülle über Teil-Punkten", ["foundry-core.js", "koerper-core.js"]]), // prettier-ignore
    ["lf.wurf", "S3 — der Schatten-Teil ist selbst der Zwilling (_foundryFlattenFor)"],
    ["wurfe", "S3 — das Verschmelzen legt keinen Wurf-Vorsatz mehr nach vorn (_geoVerbinden)"],
    ["_wurfDreiecke", "S3 — der Wurf-Vorsatz der L1-Rinde", ["foundry-core.js"]],
    ["barkFein", "S3 — die Rinde der L1 ist EIN Teil, der Wurf ein eigenes", ["foundry-core.js"]],
    ["nadelKarte", "S3 — der Nadel-Ast ist sein Wedel (tree[Stufe].wedel)", ["foundry-core.js"]],
    ["BLATT_ATLAS_NADEL", "S3 — Zelle 3 ist die Wedel-Zelle (BLATT_ATLAS_WEDEL)", ["foundry-core.js", "phyto-core.js"]],
    ["NADEL_ZWEIG", "S3 — der Maler der Zelle 3 malt den Wedel (WEDEL_ZWEIG)", ["phyto-core.js"]],
    ["_tiefenLeserNeuBinden", "0910-3 A — die Diät (6) trägt jeden Größenwechsel, kein Neubau im resize-Handler"],
    ["_archFachwerkFit", "S3 haus — die Fernform ist die Hülle des Gesetzbuchs (_huelleVon → _archFoundryZiegel)"],
    ["prismFlip", "S3 haus — der Keil trägt seinen Typ (HUELLE_KEIL_TYP: First ±x/±z, Walm)"],
    ["diag-arch-fachwerk-fit", "S3 haus — die Linse des Wirts-Fits; der Fernkörper misst gate:haus-fern", ["package.json", ".github/workflows/check.yml"]],
    ["_kreaturBodenUnter", "Leben-Schau 2 — jeder Körper liest seinen Boden über _koerperBodenUnter"],
    ["_fahrTerrainBoden", "Leben-Schau 2 — die Ebene des Werks liest _werkBoden (den Boden unter ihm)"],
    ["_baumWeltSkala", "Leben-Schau 2 — _studioWeltSkala trägt die Welt-Skala jedes Studio-Werks"],
    ["STUDIO_WORLD_SCALE", "Leben-Schau 2 — die Welt-Skala liest der Kern (__terrainCore.PORTAL_RENDER_CONFIG)"],
    ["STUDIO_TREE_SCALE_MUL", "Leben-Schau 2 — der Wald-Mul liest der Kern (placement.treeScaleMul)"],
    ["_baumHuellenNachBuch", "Leben-Schau 2 — die Stamm-Hülle misst ab dem Spawn in der Welt-Skala"],
    ["_torHuelleGemessen", "Leben-Schau 2 — der Wirt liest TOR_HUELLE, er baut kein Tor nach"],
    ["_isAboveWaterAt", "Schau-2 — die Zwillings-Probe des Lands (jedes Werk fragt `_landAt`)"],
    ["wasser.schuett", "Schau-2 — die zweite Wagen-Masse des Wasser-Terms", ["vehicle-core.js"]],
    ["_wasserVerdraengt", "Schau-2 — das Merk-Feld des Damms (der Zell-Stempel fragt seine Zellen)"],
    ["_stempelImWasser", "Schau-2 — die Weck-Frage am Gesetz samt Rand (die Zellen antworten am Stempel)"],
    ...[
        ["_wildnisY", "wildnisY"],
        ["_erbgutTermY", "termY"],
        ["_macroSurfaceContribution", "ankerBeitrag"],
        ["_ridgeAnkerNoise", "grat"],
        ["_macroRidgeNoise", "gratRauschen (der Strom folgt der Saat)"],
        ["_makeMacroAnker", "ankerAusSaat"],
        ["_erosionDeltaAt", "erosionDelta"],
        ["_erosionFor", "erosionFuer"],
        ["_tarnDeltaAt", "tarnDelta (fiel mit dem Tarn-Pass, K16)"],
        ["_hydroTileKeyFor", "kachelSchluessel"],
        ["MACRO_ANKER_", "MACRO_ANKER (die Literal-Zwillinge des Workers)"],
        ["function terrainMacroSurfaceY(", "hoehe (der Worker-Spiegel)"],
        ["function erbgutTermY(", "termY (der Worker-Spiegel)"],
        ["function macroAnker(", "die Lage reicht macroAnker (der Worker-Spiegel)"],
    ].map(([token, kern]) => [token, `K09a — gelaende-core ${kern}`]),
    ...[
        ["_computeErosion", "die Kachel-Erosion (36 Iterationen, ±26 m, Naht)"],
        ["_erosionIncisionPass", "der Inzisions-Pass der Erosion"],
        ["_thermalErosionPass", "der Talus-Pass der Erosion"],
        ["_worldgenComputeErosionAndTarns", "die Erosion im Worldgen (`_worldgenTarns`)"],
        ["_isValidMacroAnker", "die Anker-Wand (der Anker fiel)"],
        ["_macroSpillpointAnalysis", "die Überlauf-Analyse des Ankers (der Anker fiel)"],
        ["_hydroSeedTarns", "der Tarn-Pass (die Seen sind die Senken des Flussnetzes)"],
        ["_worldgenTarns", "der Tarn-Pass im Worldgen"],
        ["tarnMulde", "die Mulden-Form des Tarns"],
        ["tarnDelta", "die Tarn-Senkung des Wildnis-Terms"],
        ["state.tarns", "die Tarn-Liste im Zustand"],
        ["SCHNEE_PROMINENZ", "die Schnee-Prominenz (die Schneegrenze `schnee` wohnt im Gesetzbuch)"],
        ["SNOW_PROM_", "der Worker-Spiegel der Schnee-Prominenz"],
        ["kontinentBasis", "die Prominenz-Basis der Schneegrenze"],
        ["__feldWgsl", "der WGSL-Spiegel des alten Rausch-Gesetzes (der Feld-Zeichner liest den Kern)"],
    ].map(([token, kern]) => [token, `K16 — ${kern}`]),
    ...[
        ["_bodenFarbeUnterFels", "der Palette-Stein unter Fels (die Höhle trägt den Fels-Stoff, `_felsStoff`)"],
        ["rockTint", "der Fels-Tint des Shaders (der Vertex trägt den Fels-Stoff, die Ferne `FELS_STOFF.mittel`)"],
        ["rockLumMix", "die Säulen-Luminanz auf dem Fels"],
        ["_shadeRock", "die Hex-Abschattung des Werkstatt-Steins (die Töne leitet `felsBasis` ab)"],
        [
            "_himmelsSicht",
            "die Himmels-Sicht im Stamm (K17-2: gelaende-core `himmelsSicht`, der Worker baut sie beim Chunk-Bau)",
        ],
        ["AnazhRealm.HIMMELS_SICHT", "die Länge der Himmels-Sicht im Stamm (gelaende-core `HIMMELS_SICHT`)"],
    ].map(([token, kern]) => [token, `K17 — ${kern}`]),
    ["_augenLichtKlasse", "K15 — die Licht-Klasse des Auges (der Boden-Stoff trägt den Term)"],
    ["_augenLichtRegistrieren", "K15 — der eigene Licht-Knoten in der r184-Bibliothek"],
    ["AugenLichtNode", "K15 — der Punkt-Licht-Knoten hinter TSL.If"],
    ["_AugenLicht", "K15 — die Licht-Klasse des Auges"],
    ["state.augenLicht", "K15 — das Szenen-Licht des Auges (die Uniform `atmoUniforms.augenLicht`)"],
    ["_anazhAtlasTexe", "V18.542 — die Erklärung der Atlanten an die Diät: der Textur-Wächter (`_diaetVorTextur`) sieht jede Textur des Programms"],
    ["atmoUniforms.augenLicht", F_K11],
    ["augenLicht: TSL.uniform", F_K11],
    ["_umweltGlutSweep", "K11 — der Glut-Umlauf des Klangs (das Verzeichnis „glut“)"],
    ["bautenJeFrame", "K11 — der Glut-Umlauf des Klangs (das Verzeichnis „glut“)"],
    ["this._portalLicht ", "K11 — das Szenen-Licht des Tors (ein Bürger des Licht-Pools)"],
    ["new THREE.PointLight(", "K11 — jedes Punktlicht ist ein Platz des Licht-Pools (`_lichtPoolTerm`)"],
    ["_chunkSurfaceAt", "K21 — der EINE Boden-Leser `_bodenSichtAt`"],
    ["_chunkGruenAt", "K21 — `_bodenSichtAt(x, z, aus)` trägt den Grün-Kanal der gewinnenden Karte"],
    ["_chunkKarteAt", "K21 — der EINE Boden-Leser `_bodenSichtAt`"],
    ["_prefetching", "K30-N1 — `f._vorrat` nennt die Phase des Vorrats (`VORRAT_PHASE`)", [
            "scripts/playtest.cjs",
            "scripts/diag-ankunft.cjs",
            "scripts/diag-boot-stage.cjs",
            "scripts/diag-fluss.cjs",
            "scripts/diag-p2p-gestalt.cjs",
            "scripts/diag-praegung-welt.cjs",
            "scripts/diag-regler-wirkt.cjs",
            "scripts/diag-reload-treue.cjs",
            "scripts/diag-studio-uebergabe.cjs",
            "scripts/lib/pack-kanon.cjs",
            "scripts/mint-asset-packs.cjs",
        ]],
    ["_impostorBakePending", "K60-2 — je Bäcker-Bahn eine Karte im Flug (`_impostorBakeFlug`)"],
    // w4-b-pflanzen: das Urteil der Kronen-Schüchternheit ist Kern-Gesetz (phyto-core `forestSteht`), der Bestand trägt es
    ["_forestDartSteht", "w4-b-pflanzen"],
    // eine-huelle: die vier Wände aus der Tür-Zeile (die zweite Hülle desselben Hauses) — jede Stufe des Gesetzbuchs trägt die Solids
    ["_hausKernHuelle", "eine-huelle — die Hülle des Hauses kommt NUR aus dem Gesetzbuch (`_hausHuelleSetzen`, wer wartet: `_hausHuelleHolen`)"],
    ["gpuScatter", "G1 — der Schalter hieß GPU und schaltete die CPU-Streu ab; die Streu hat keinen Schalter"],
    ["uSeite", "18.10. — das Panorama faltet EINE CPU-Faltung je Engine, die GLSL-Faltung fiel", ["worlds/huelle/huelle.js"]],
    // F6 — das additive Licht-Band der Host-Stoffe (Rim, Nacht-Boden, Mond-Rim, der sonnen-blinde Gegenlicht-Glow) leuchtete aus
    // sich selbst, am streifenden Blick der Ferne am stärksten (Karte der Fichte in der Dämmerung 8,3 ×, nachts 4,8 × ihre
    // Gestalt); das Licht ist die EINE Licht-Kette (Lehre 21)
    ...["rimStrength", "NightFloor", "nightFloor", "MoonRim", "moonRim", "responseProfile.detail"].map((token) => [token, "F6 — kein Stoff leuchtet ohne Licht", ["scripts/playtest.cjs"]]),
    // w4-koerper-park — der Ninja-Park IST der Spielplatz der Welt: das Labor geht den EINEN Bewegungs-Takt (koerper `leibPlan`),
    // die Arcade-Zeile und der Zwilling der Sicht fielen mit ihren Lesern, die Welt-Glieder des Takts zogen in den Kern
    ...["NINJA_FEEL", "NINJA_VIS", "playPhysics", "playInput"].map((token) => [token, "w4-koerper-park", ["koerper-core.js", "worlds/koerperstudio/koerperstudio.js"]]),
    ...["_parkourGesetz", "_parkourLuftsprung", "_sprungDeckenKlemme", "_gaitSohle("].map((token) => [token, "w4-koerper-park"]),
    // w24-strauch-saum — eine WGSL-Funktion gibt nie ein Feld zurück: der D3D12-Übersetzer der GTX entrollte binom() 16-fach in
    // der BC5-Ablage der Karte, die frische Welt der Tafel stand nach 2099 Takten nicht (02c89d91, 33c73b16)
    ["-> array<", "w24 — WGSL ohne Feld als Rückgabe"],
    // w26-winter-fichte-2 — emitGrass gebiert den Anker der Ähre auf dem Fuß ihres Stängels: kein Leser (Wirt, Labor, Ferne) sucht
    // ihn per Float-Schlüssel nach (die Nachsuche warf am Schilf, Zug z349)
    ...["halmAehrenFuss", "_aehrenFuesse", "aehrenFussLabor"].map((token) => [token, "w26-winter-fichte-2 — der Anker der Ähre ist geboren", ["phyto-core.js", "worlds/terrain/phytogenesis.js"]]), // prettier-ignore
    // w28-wiese-schale — die Schale fiel ganz: die Ferne der Wiese zeichnet dieselben Büschel UNVERFORMT, die Deckung trägt die Zahl
    // (`_wieseFern`: die Lücke des Strahls bis zur Kappe). Die Schale aus Zacken-Karten (die Senke `nahWiese:Lf:schale`, die Art 7 der
    // Wahl der GPU, ihre Schichten), die Streckung bis `streckMax` mit der Grenze je Büschel über dem Gitter des Bodens — Zacken-Wände
    // im ersten Bild des Spielers (die Beete der Ankunft, der Hang des Dorfs, das Band 10–40 m der Wiese)
    ...["_wieseSchale", "WIESE_SCHALE_SCHICHTEN", "Lf:schale", "aZahn", "wieseSchale(", "streckMax", "_wieseFernGrenzen", "_wieseFernGitter", "_wieseFernFeld", "WIESE_ACHT"].map((token) => [token, "w28-wiese-schale — die Schale und die Streckung der Ferne"]), // prettier-ignore
    // w28-nexus-uhr — die Kosten einer Regel zählen Schritte des Spiels (der Anteil ihres Budgets je Feuern, `kostenSum`), nie die
    // Wandzeit des Effekts: dieselbe Regel wurde je Gerät anders erneuert, eine Pause des Schedulers ließ sie verfallen
    ...["costMsSum", "costBudgetMs"].map((token) => [token, "w28-nexus-uhr — die Regel-Kosten sind ihr Budget-Anteil (kostenSum), nie Wandzeit", ["scripts/playtest.cjs"]]), // prettier-ignore
    // w28-takt-frist — DIE EINE FRIST AB DEM KOPF DES TAKTS (`_fristStellen`): jede Uhr daneben fiel
    ...["BAU_FRIST_MS", "BAU_ALTER_", "_makeFrameBudget", "_deferrableBudgetMs", "FRAME_SCHED_", "SCATTER_SLICE_MS", "PERF_RENDER_CALL_MS"].map((t) => [t, "w28-takt-frist — die EINE Frist (TAKT_FRIST), der Regler liest phase.gpuMs"]),
    // w28-himmel-korn — DAS HIMMELS-LICHT LIEST DASSELBE KORN WIE DIE SONNE: das zweite Bild der Höhe im aoNode (`_mikroStoff`) fiel mit
    // seinen Zahlen in `TERRAIN_BUMP` — im Schlagschatten sprang es je Kiesel 1 : 5,8 (gate:schatten-terminator (K) misst das Bild)
    // … und das Korn ist eine Spalte des Stoffs (die Stoff-Tafel, Zeilen erde und stein), nie wieder EINE Zahl in `TERRAIN_BUMP`
    ...["krume", "kavitaet:", "BUMP.korn"].map((t) => [t, "w28-himmel-korn — das Korn der Albedo ist das EINE Bild der Höhe (_mikroStoff)"]),
    // licht-eine-skala — DIE ERSATZ-LICHTER DER NACHT FIELEN: Ambient (0,04 × nacht + Gefühl) und Hemisphäre (0,1 × nacht) waren
    // Zahlen ohne Quelle; die Nacht nimmt ihr Licht aus der Himmels-Umgebung wie jede Stunde (Def, Maschine, Spiegel, Uniforms)
    ...["ambientLight", "hemiLight", "_dayNightApplyAmbient", "_dayNightApplyHemiUndLuft", "ambientFarbe", "hemiOben", "hemiUnten"].map((t) => [t, "licht-eine-skala — die Nacht trägt die Himmels-Umgebung, kein Ersatz-Licht", ["scripts/playtest.cjs", "welt-licht.js"]]), // prettier-ignore
    // licht-eine-skala P7/P8 — JEDE QUELLE IN DER EINEN SKALA (Wert ÷ `EINHEIT_LX`): die Übersetzung Labor → Welt eines
    // Punktlichts, der zweite Maßstab der Nacht, die Schwelle und Größe der Sterne (ein Punkt im Fußabdruck des Pixels, die
    // Größenklasse in `starField.userData.mags`), die Zahlen ohne Quelle für Sonne, Mond, Funken und Tor
    ...["_laborLichtStaerke", "luxJeEinheit", "sternKontrast", "uGrenze", '"aMag"', "sonneLeucht", "mondGegenHimmel", "FUNKEN.leucht", "uBelicht"].map((t) => [t, "licht-eine-skala — jede Quelle in der EINEN Skala (cd ÷ EINHEIT_LX), die Klasse Erscheinung durch `_erscheinung`", ["scripts/playtest.cjs", "welt-licht.js"]]), // prettier-ignore
    // kosmos-umfang — DER HIMMEL IST EINE FUNKTION DER SAAT (welt-licht.js `kosmos` · `kosmosHimmel` · `kosmosZeit`): der Würfel-Himmel
    // (Mulberry32 aus worldMeta.seed, 2 800 gleichverteilte Punkte, Größen aus einer Zählungs-Kurve) und die drei festen Wandelsterne fielen
    // stern-bild — DAS BILD EINES PUNKTS IST DIE STREU-FUNKTION DES AUGES (`_sternPunkt`, `HIMMEL.sternBild`): der eigene Ton des Felds,
    // die gleiche Kante je Punkt, die Lichtzahl im Stamm und der Leser je Punkt mit Luma 1 fielen
    ...["kTon", "sternAbfall", "_sternLicht", "kernPx", "HIMMEL.sternLx0"].map((t) => [t, "stern-bild — das Licht je Punkt schreibt _sternPunkt (Temperatur, KOSMOS.sternLx0, Streu-Funktion des Auges)", ["scripts/playtest.cjs"]]), // prettier-ignore
    ...["_sternMag", "STERN_HELLSTE", "sternMagSchwach", "sternZaehlung", "wandelsterne", "_sternPixel", "FIX_COUNT"].map((t) => [t, "kosmos-umfang — die Punkte des Himmels sind die Sicht der Kosmos-Funktion (_kosmosJetzt)", ["scripts/playtest.cjs", "welt-licht.js"]]), // prettier-ignore
    // foundry-halten — DER CACHE HÄLT NICHTS ÜBER SEINE LESER HINAUS: der Ruhe-Deckel (jeder Untätige 60 s über seinen letzten
    // Leser hinaus, bis 64 MB) fiel; ein losgelassener Körper fällt im nächsten Takt, ein Leser ohne Senke nach der Gnade einer Hülle
    ...["_foundryRuheDeckel", "FOUNDRY_RUHE_BYTES", "_foundryRuheMs"].map((t) => [t, "foundry-halten — der Cache hält nichts über seine Leser hinaus (_foundryOhneLeser)"]), // prettier-ignore
    // sonnenbahn — DIE LICHT-SCHÄFTE SIND KEIN STELLGLIED: ihr Pegel ist Licht (`GODRAY.pegel` × Gate × Sicht, `_loopRender`); der
    // Hebel des Reglers fiel (er sparte zwischen 0 und 0,8 nichts und pumpte die Mess-Wiese um 0,14 EV mit der Bildzeit)
    ["nachtGrad", "sonnenbahn — das Nacht-Auge steht im letzten Anker der EINEN Tag-Achse (GRENZGROESSE, −18°), keine eigene Tiefe"],
    ...["_godrayScale", "PERF_GODRAY_MAX"].map((t) => [t, "sonnenbahn — der Pegel der Schäfte ist Licht, nie Last (GODRAY.pegel)", ["scripts/playtest.cjs", "scripts/diag-post-kette.cjs"]]), // prettier-ignore
].map(([token, fiel, auch]) => ({ token, fiel, auch }));

// Die Wald-Nischen-Tafel des Gesetzbuchs (phyto-core FOREST_SPECIES): der Mammut des Labors ist in der Welt
// baum_mammut — nie mehr die Buche (die Buche ist eine eigene Studio-Art).
function checkAliasArten(core) {
    if (!core) {
        require("../samen-core.js"); // der Samen-Baum vor jedem Kern (Welle SAMEN)
        kernRequire("phyto-core.js");
    }
    const pc = core || globalThis.__phytoCore;
    if (!pc || typeof pc.forestLabToHost !== "function") return ["phyto-core forestLabToHost fehlt"];
    const e = [];
    if (pc.forestLabToHost("mammut") !== "baum_mammut")
        e.push(`FOREST_SPECIES: mammut → ${pc.forestLabToHost("mammut")} (Soll baum_mammut)`);
    if (pc.forestHostToLab("baum_buche") !== "baum_buche")
        e.push(
            `FOREST_SPECIES: baum_buche → ${pc.forestHostToLab("baum_buche")} (die Buche ist keine Lab-Wald-Nische)`
        );
    return e;
}

// DIE GATTUNG TRÄGT IHRE GESTALT (landmarken-9, leben.pflanzen.arten#1): jede Baum-Art der Welt (`baum_<g>` in
// AnazhRealm.STREU_NAMEN, stamm/studio-bruecke.js) zeichnet die Studio-Art ihres Namens — keine Gattung leiht die Gestalt einer
// fremden (bis landmarken-9 Kiefer → fichte, Erle → weide, Zypresse → tanne: im Blind-Test 4 von 7 Kiefern als Tanne). Die
// Wand nennt die Art und die geliehene Gestalt; OFFEN steht nur, was hier mit Grund steht — und fällt, sobald es heilt.
const GATTUNG_OFFEN = Object.freeze({
    zypresse:
        "tanne — die Säule (Krone 1,35 m auf 18 m, Mantel t^0,18) wuchs als eigene Art, ihre L1 deckte 0,61–0,64 der L0 (Band 0,8): die Wedel-Karte misst ihre Breite zur Mitte des Stücks (foundry-core __wedelBreiten), das lange L1-Stück am kurzen Säulen-Ast wird zum Strich; der Schnitt an der Spanne hebt alle Koniferen (Fichte L1 1,21 ihres Bilds, Kiefer 19 Lagen > 16) — eine Eichung aller Koniferen",
    palme: "weide — der Wuchs der Monokotyle (Stamm ohne Verzweigung, Wedel-Rosette) hat kein Gesetz in phyto-core growSkeleton",
});
// `gestalten`: je Art `baum_<g>` die Gestalt, die der EINE Leser des Platzier-Pfads zeichnet (`_foundryPresetFor`, die Klasse im vm) —
// die Wand liest das Spiel, nie seinen Text (gate:source-probes); der Selbsttest reicht die Täter-Tafel.
function gattungsGestalten() {
    const { AnazhRealm: A } = stammLib.ladeKlasse(path.join(__dirname, ".."));
    const leser = (art) => A.prototype._foundryPresetFor.call({ _foundry: null }, art);
    return Object.fromEntries(
        Object.keys(A.STREU_NAMEN)
            .filter((k) => /^baum_/.test(k))
            .map((k) => [k.slice(5), leser(k)])
    );
}
function checkGattungGestalt(gestalten) {
    const e = [];
    for (const [g, gestalt] of Object.entries(gestalten)) {
        if (GATTUNG_OFFEN[g]) {
            if (gestalt === g) e.push(`Gattungs-Wand: baum_${g} trägt seine Gestalt — die OFFEN-Zeile „${g}“ fällt (GATTUNG_OFFEN)`);
        } else if (gestalt !== g) e.push(`Gattungs-Wand: baum_${g} zeichnet die Gestalt „${gestalt}“ — die Gattung leiht eine fremde (STREU_NAMEN)`);
    }
    for (const g of Object.keys(GATTUNG_OFFEN))
        if (!(g in gestalten)) e.push(`Gattungs-Wand: die OFFEN-Zeile „${g}“ hat keine Art baum_${g} in STREU_NAMEN (GATTUNG_OFFEN)`);
    if (!Object.keys(gestalten).length) e.push("Gattungs-Wand: keine Art baum_<g> in AnazhRealm.STREU_NAMEN (die Wand sieht nichts)");
    return e;
}

// Kommentare strippen, Strings BEWAHREN (die diag-source-probes-Methode:
// zeichenweise, string-bewusst — ein naiver Regex frisst echten Code).
const stripComments = stammLib.ohneKommentare;
const { kinder } = stammLib;

// `auch`: ein Name, der zusätzlich in einer Studio-Datei außerhalb der Stamm-Liste fiel (dort gilt NUR er — das Labor
// trägt eigene Namen, die im Stamm gefallen sind).
function scan(files) {
    const errs = [];
    const root = path.join(__dirname, "..");
    const pruefe = (f, liste) => {
        const code = stripComments(ausDatei(f));
        for (const { token, fiel } of liste) {
            let idx = code.indexOf(token);
            if (idx >= 0) {
                const line = code.slice(0, idx).split("\n").length;
                errs.push(`${path.basename(f)}:${line} trägt "${token}" (fiel: ${fiel})`);
            }
        }
    };
    for (const f of files) pruefe(f, FORBIDDEN);
    // ein Kern in Familien wird ganz gelesen (welt-boot `kernFamilien`: phyto-core.js mit phyto-blatt.js … phyto-jahr.js)
    const richter = (a) => (a !== "scripts/playtest.cjs" ? [...kernFamilien(a), a] : [a, ...fs.readdirSync(path.join(root, "scripts/playtest")).map((f) => "scripts/playtest/" + f)]); // prettier-ignore
    for (const z of FORBIDDEN) for (const a of (z.auch || []).flatMap(richter)) pruefe(path.join(root, a), [z]);
    return errs;
}

// Die Stamm-Dateien, wie index.html sie lädt (scripts/lib/stamm.cjs — die EINE Liste; vor dem Schnitt die eine Datei).
const STAMM = stammLib.dateien(path.join(__dirname, ".."));
// das Gesetzbuch der Himmels-Sicht: der Baustein, der den Wandel-Pass trägt (welt-licht.js `atmoTafeln`; Welt und Studio-Bühne rufen ihn)
const HIMMEL_BUCH = "welt-licht.js";
const WORT_BUCH = stammLib.dateiVon(path.join(__dirname, ".."), "_schreibWorte");

// ULTRAGUSS U2 — DIE ZWILLINGS-WAND: getötete Formel-Zwillinge dürfen nicht
// nachwachsen. Je Zeile: der Formel-Fingerabdruck darf NUR im Gesetzbuch leben.
const ZWILLINGE = [
    {
        fingerprint: "conif = clamp((api - 0.62)",
        gesetzbuch: "phyto-core.js",
        verboten: ["foundry-core.js"],
        fiel: "U2 — der Phänotyp-Zwilling (foundry-core delegiert an treePhenotype)",
    },
    {
        fingerprint: "leafSize: lerp(0.22, 0.6, leaf)",
        gesetzbuch: "phyto-core.js",
        verboten: ["foundry-core.js", ...STAMM],
        fiel: "K24 — der P-Zwilling (deriveParamsPlant delegiert seinen Baum-Zweig an treeParams)",
    },
    {
        fingerprint: "ridges: 14, depth: 0.52",
        gesetzbuch: "phyto-geruest.js",
        verboten: ["foundry-core.js", ...STAMM],
        fiel: "U2b (V18.467) — das Rinden-Gesetz (barkProfile/buildTubeGesetz) wohnt im Pflanzen-Gesetzbuch, foundry-core delegiert",
    },
    {
        fingerprint: "Math.pow(size / 2.4, 0.67)",
        gesetzbuch: "tetrapoda-core.js",
        verboten: ["worlds/tetrapoda/tetrapoda.js", ...STAMM],
        fiel: "U4 — die Tier-Allometrie wohnt im Gesetzbuch (deriveTierParams)",
    },
    {
        fingerprint: "Math.sin(phases[j] - phases[i] - (folge[j] - folge[i]))",
        gesetzbuch: "tetrapoda-core.js",
        verboten: ["worlds/tetrapoda/tetrapoda.js", ...STAMM],
        fiel: "U4 — der CPG-Phasen-Schritt wohnt im Gesetzbuch (cpgStep)",
    },
    {
        fingerprint: "0.818 * H",
        gesetzbuch: "koerper-core.js",
        verboten: ["worlds/koerperstudio/koerperstudio.js", ...STAMM],
        fiel: "U3 — die 6-KH-Loomis-Proportionen wohnen im Gesetzbuch (labProportionen)",
    },
    {
        fingerprint: "(0.62 + p.tone * 0.53) * (1 - p.age * 0.35)",
        gesetzbuch: "koerper-core.js",
        verboten: ["worlds/koerperstudio/koerperstudio.js", ...STAMM],
        fiel: "U3 — die morph()-Dial-Mathe wohnt im Gesetzbuch (labMorph)",
    },
    {
        fingerprint: "reg('deltoid'+(sd===1?'1':'-1')", // (w28-leib-kanon Nummer 4: die Gesäß-Kugel fiel ins Profil des Rumpfs — der Abdruck des Baums ist die Kappe)
        gesetzbuch: "koerper-core.js",
        verboten: ["worlds/koerperstudio/koerperstudio.js", ...STAMM],
        fiel: "KONVERGENZ — der Da-Vinci-Teile-Baum (bauMensch) wohnt NUR im Gesetzbuch; Shell + Stamm bauen per Fabrik-Haken (kein Nachbau, nie wieder)",
    },
    {
        fingerprint: "iris: Object.freeze({ c: 0x2a4a6a",
        gesetzbuch: "koerper-core.js",
        verboten: ["worlds/koerperstudio/koerperstudio.js", ...STAMM],
        fiel: "KONVERGENZ II — die Material-Klassen-Farben wohnen im Gesetzbuch (MATERIAL_KLASSEN); Shell + Stamm LESEN",
    },
    {
        fingerprint: "mahagoni:{hex:0x6a4230", // K57: der Ton nach KOPF_SOLL hautAlbedo (vorher 0x5f3826)
        gesetzbuch: "koerper-core.js",
        verboten: ["worlds/koerperstudio/koerperstudio.js", ...STAMM],
        fiel: "KONVERGENZ II — die Haut-/Haar-Paletten wohnen im Gesetzbuch (SKIN_TONES/HAIR_COLORS); der Genom-Roller pickt aus der Lab-Wahrheit",
    },
    {
        fingerprint: "wristFrac: 1.36",
        gesetzbuch: "koerper-core.js",
        verboten: ["worlds/koerperstudio/koerperstudio.js", ...STAMM],
        fiel: "U3 — das Landmarken-Urteil wohnt im Gesetzbuch (labLandmarks)",
    },
    {
        // (die Tiefe des Paars ist seit eb062ca8 der Streifen, den beide decken — 0,55 der kleineren Tiefe —, nicht mehr der
        // Abstand der Mitten; der Abdruck zieht mit dem Gesetz)
        fingerprint: "if(tief<Math.min(Di,Dj)*0.55) return null",
        gesetzbuch: "fachwerk-core.js",
        verboten: ["worlds/fachwerk/fachwerk.js", ...STAMM],
        fiel: "U6c — das REIHEN-SNAP-Gesetz wohnt im Gesetzbuch (reihenSnap)",
    },
    {
        fingerprint: "Math.max(norm,A.reich[s])",
        gesetzbuch: "fachwerk-platz.js", // die Familie des Platzes (fachwerk-core.js liest sie an der Naht)
        verboten: ["worlds/fachwerk/fachwerk.js", ...STAMM],
        fiel: "U6c — das BRANDWAND-Gesetz wohnt im Gesetzbuch (brandwand)",
    },
    {
        fingerprint: "function bauProgramm(",
        gesetzbuch: "fachwerk-core.js",
        verboten: ["worlds/fachwerk/fachwerk.js", ...STAMM],
        fiel: "U6c, w28-bau-rezept — das Gesetz Haushalt × Nutzung → Form wohnt im Gesetzbuch (bauProgramm; das Labor-Meta-Gesetz fiel)",
    },
    {
        fingerprint: "_SNED=[[0,1],[2,3],[4,5],[6,7]",
        gesetzbuch: "koerper-core.js",
        verboten: ["worlds/koerperstudio/koerperstudio.js", ...STAMM, "foundry-core.js"],
        fiel: "V18.463 — die Hüllen-Maschine (Voxel-Ops + Surface-Nets) wohnt im Gesetzbuch; Shell UND Bäcker LESEN",
    },
    {
        fingerprint: "burgundy:{hex:0x5a2530",
        gesetzbuch: "koerper-core.js",
        verboten: ["worlds/koerperstudio/koerperstudio.js", ...STAMM],
        fiel: "V18.461 — die Stoff-Palette wohnt im Gesetzbuch (CLOTH_COLORS); die Kleid-Zonen (kleidZonen) und die Haar-Streu (haarStreu) sind Kern-Gesetz, beide Leser LESEN",
    },
    {
        fingerprint: "(1 - tipFrac) * Math.pow(t, 1.3)",
        gesetzbuch: "schmiede-core.js",
        verboten: [...STAMM],
        fiel: "U6d — die distale Klingen-Verjüngung (bladeProfile) wohnt im Gesetzbuch (klingenProfil)",
    },
    {
        fingerprint: "Math.pow(w / 0.4, 2)",
        gesetzbuch: "schmiede-core.js",
        verboten: [...STAMM],
        fiel: "U6d — die Hohlkehle des Wirts-Schnitts (bladeProfile) wohnt im Gesetzbuch (klingenProfil)",
    },
    {
        fingerprint: "bladeLen: 1.45",
        gesetzbuch: "schmiede-core.js",
        verboten: [...STAMM],
        fiel: "U6d — die Oakeshott-Proportions-Tabelle wohnt im Gesetzbuch (OAKESHOTT_TYPES, Stamm = Getter-Delegat)",
    },
    // K09a — DAS GELÄNDE HAT SEIN GESETZBUCH: die Makro-Höhe (Wildnis-Term, Erbgut-Terme samt Normalform,
    // Makro-Anker samt Grat-Strom und Massiv-Maske, Erosions- und Tarn-Delta samt Mulden-Form, die Rauheits-Maske, die
    // kontinentale Basis der Schnee-Prominenz) lebt in gelaende-core.js; Stamm, voxel-worker und jede Linse RUFEN sie.
    // Die Abdrücke sind MUSTER, nie ein Variablen-Name: die Prüfung 1 fand `(x + _wpX) * 0.00014 + 7.2` in beiden Farb-
    // Pfaden am engen Abdruck `wx * 0.00014 + 7.2` vorbei. Verboten in jeder Wurzel-Datei und jedem Skript
    // (`gelaendeLeser`); der WGSL-Seh-Spiegel fiel (K16, der Feld-Zeichner liest den Kern), das Terrain-Studio liest ihn mit G2.
    ...[
        [/\*\s*0\.00026\s*\+\s*(?:11\.3|41\.7)\b/, "der Domain-Warp des Wildnis-Terms"],
        [/255\s*\+\s*12\s*\*\s*Math\.tanh\(/, "der Sicherheits-Deckel der Makro-Höhe"],
        // K16 — DIE LANDFORM: die Großform-Felder (Kontinentalität C, Erosion E, Stil), die Spline-Stützpunkte von OFFSET
        // und RELIEF, die drei Ebenen des Flussnetzes und die Querneigung der Aue wohnen im Gesetzbuch.
        [/\+\s*7\.2\s*,[^,;]*?\+\s*3\.8\b/, "die Kontinentalität C der Großform"],
        [/\+\s*33\.1\s*,[^,;]*?\+\s*71\.7\b/, "das Erosions-Feld E der Großform"],
        [/\*\s*0\.000192\s*\+\s*91\.3\b/, "das Stil-Feld (Tafelland) der Großform"],
        [/\[\s*-0\.55\s*,\s*(?:-26|140)\s*\]/, "die Spline-Stützpunkte OFFSET/RELIEF"],
        [/\[\s*1600\s*,\s*400\s*,\s*100\s*\]/, "die drei Ebenen des Flussnetzes"],
        [/\bAUE_QUER\s*=/, "die Querneigung der Aue"],
        // der Abdruck ist die Kuppel über dem Abstand zum Rand (`kuppel * (t.r - r)`), nie das Wort: die Kuppel des Altbaums
        // (phyto `baumLebenslauf`) ist ein anderes Gesetz
        [/kuppel\s*\*\s*\(\s*[\w.]*\br\s*-/, "der Insel-Term des Erbguts"],
        [/\btan[UFWB]\s*:/, "die Normalform des Erbguts (`erbgutNormal`)"],
        // K16b — DIE MESSUNG (`MESSUNG`, `abdruckFeld`, `messStatistik`, `schichtSchritte`): das Raster der Statistik, der
        // Makro-Abdruck und der Schicht-Ort wohnen im Gesetzbuch — die Zahl-Leiste des Studios und die Gelände-Wände RUFEN
        // sie (die Prüfung K16b fand das Schicht-Verfahren als Zwilling in makro-worker und diag-worker-dichte, das Raster
        // in studio.js).
        [
            /Math\.round\(\s*2000\s*\/|\b4010\b|\b268\s*\*\s*30\b|\bn:\s*268\b/,
            "das Mess-Raster der Statistik (MESSUNG.raster)",
        ],
        [/\b852\s*(?:\+|,)\s*(?:\w+\s*\*\s*27|schritt:\s*27)\b/, "der Makro-Abdruck (MESSUNG.abdruck, abdruckFeld)"],
        [
            /\bstil\s*(?:>=|:)\s*0\.8\b|\b8000\s*,\s*8000\b|\bumkreis:\s*8000\b/,
            "der Schicht-Ort der Messung (MESSUNG.schicht, schichtSchritte)",
        ],
    ].map(([muster, was]) => ({
        muster,
        gesetzbuch: "gelaende-core.js",
        verboten: gelaendeLeser(),
        fiel: `K09a — Heimat im Gelände-Gesetzbuch: ${was}`,
    })),
    // K16 — GEFALLEN: die Landform ersetzt die Rausch-Masken, den Ein-Massiv-Anker samt Grat-Strom und Abfall-Profilen,
    // Canyon und Tafelberg als Maske und die Rauheits-Maske. Sie haben kein Zuhause mehr — auch das Gesetzbuch nie wieder.
    ...[
        [/\*\s*0\.00014\s*\+\s*7\.2\b/, "die alte kontinentale Basis (λ 7100 m)"],
        [
            /\*\s*0\.000(?:19\s*\+\s*33\.1|22\s*\+\s*91\.3|35\s*\+\s*19\.3|28\s*\+\s*19\.3)\b/,
            "die Relief-, Stil- und Hochland-Masken des Rausch-Gesetzes",
        ],
        [
            /\*\s*0\.000(?:3\s*\+\s*61\.1|34\s*\+\s*13\.7)\b|\*\s*0\.00105\s*\+\s*8\.3\b/,
            "Canyon und Tafelberg als Maske",
        ],
        // Die Canyon-Maske der Höhlen-Decke (λ 154 m): sie hob die Decke 8 m über den Boden, die Höhle brach als Grube
        // ohne Abfluss durch — am gebauten Boden 15,2 → 4,2 Senken > 1 m je km² (die Täler sind das Flussnetz).
        [/\*\s*0\.0065\s*\+\s*41\.7\b/, "die Canyon-Maske der Höhlen-Decke"],
        [/["'`]-macro-ridge["'`]/, "den Grat-Strom des Makro-Ankers"],
        [/["'`]-macro-anker["'`]/, "den Samen-Strom des Makro-Ankers"],
        [/0\.7071\s*\*\s*1\.65\b/, "die Grat-Domäne des Makro-Ankers"],
        [/\/\s*[\w.]*massivAspect\b/, "die Massiv-Maske des Makro-Ankers"],
        [
            /\/\s*\(?\s*[\w.]*\b(?:massivR|beckenR|talBreite|talTrenchBreite)\b/,
            "die Abfall-Profile des Makro-Ankers (Massiv, Becken, Tal)",
        ],
        [/noise2D\(\s*[\w.]+\s*\*\s*0\.0005\s*,/, "die Rauheits-Maske"],
        [
            /Math\.exp\(\s*-\s*[\w.]+\s*\/\s*[\w.]*twoSig2\b|\btwoSig2\s*:/,
            "die Tarn-Mulde (die Seen sind die Senken des Netzes)",
        ],
    ].map(([muster, was]) => ({
        muster,
        gefallen: true,
        verboten: gelaendeLeser().concat(["gelaende-core.js"]),
        fiel: `K16 — die Landform ersetzt ${was}`,
    })),
    // W1 (Grok-Zwilling G3-4): die Wiese hat EIN Gesetz für Labor und Welt — Labor und Stamm rufen es im Kern.
    ...["L * 1.08 - rk * 0.85 + m * 0.22", "lit * 0.5 + (1 - wet) * 0.5"].map((fingerprint) => ({
        fingerprint,
        gesetzbuch: "foundry-core.js",
        verboten: ["worlds/terrain/phytogenesis.js", ...STAMM],
        fiel: "W1 — die Bodenschicht (groundCover) und der Wiesen-Tint (wiesenTint, bis W1 FIX v27 im Labor) wohnen im Kern",
    })),
    // D3 — DIE EINE ATMOSPHÄRE als MUSTER (Lehre 7: ein Zwillings-Abdruck ist ein Muster, nie ein Variablen-Name): die Luftmasse
    // als Kehrwert der Sonnenhöhe (die Luftmassen-Sonne, `1 / (max(e, 0) + 0,06)`) in keiner Datei, und eine Equirekt-Umgebung
    // nur im Wandel-Pass der Himmels-Sicht (`atmoTafeln`, HIMMEL_BUCH) — jede andere ist eine gemalte Umgebung neben der EINEN.
    {
        muster: /1(?:\.0)?\s*\/\s*\(\s*Math\.max\(\s*[\w.]+\s*,\s*0(?:\.0)?\s*\)\s*\+\s*0\.\d+\s*\)/,
        gefallen: true,
        verboten: gelaendeLeser().concat(["gelaende-core.js"]),
        fiel: "D3 — die Sonne ist der Durchlass der EINEN Atmosphäre (ATMO_RECHNUNG.sonne), keine Luftmasse als Kehrwert der Höhe",
    },
    {
        muster: /\bEquirectangularReflectionMapping\b/,
        gesetzbuch: HIMMEL_BUCH,
        verboten: gelaendeLeser().filter((d) => d.replace(/\\/g, "/") !== HIMMEL_BUCH),
        fiel: "D3 — die Umgebung ist der Wandel-Pass der Himmels-Sicht (_atmoLutBau), keine gemalte Equirekt-Umgebung",
    },
    // Licht K3 — DAS LICHT DER WELT als MUSTER: kein Pass rechnet sein Lambert-Licht selbst (der Faktor 1/π im WGSL, die Neigung
    // gegen die Sonnenhöhe im TSL) — Feld-March und Panorama reichen Albedo und Normale an den EINEN Baustein (`_weltLicht`).
    {
        muster: /\b1\.0\s*\/\s*PI\b|0\.31830988|max\(\s*[\w.]+\.y\s*,\s*0\.2\s*\)/,
        gefallen: true,
        verboten: STAMM,
        fiel: "Licht K3 — Spiegel, Panorama, Feld-March und Wasser rufen den EINEN Baustein weltLicht (_weltLicht)",
    },
    // ein Array-Bereich geht EINMAL in die Queue (`einmal`: der erste Fund im Gesetzbuch ist das Gesetz)
    {
        muster: /\.writeBuffer\([^;]*\.byteOffset\s*\+/,
        gesetzbuch: WORT_BUCH,
        einmal: true,
        verboten: STAMM,
        fiel: "K-ICH-BÜHNE-PUFFER — die Arena rundete neben der EINEN Wort-Schrift (_schreibWorte)",
    },
    // DECKE w3w-studios — das EINE Dreiecks-Raster: wer ein Dreieck rastert, ruft kronen-linse `rasterDreieck`; die Kante der
    // Pixel-Bahn am Raster-Rand ist sein Abdruck. Rest: diag-pflanzen-nah (die Karte w3w-wald schreibt seine Teppich-Deckung neu).
    // (Krone, Bild des Baus, Tor-Wurf, Haus-Maske und -Glas, Kreatur-Umriss rasterten bis dahin je selbst)
    {
        muster: /Math\.min\(\w+ - 1, Math\.(?:ceil\(\(?Math\.max\(|max\(\.\.\.)/,
        gesetzbuch: "scripts/lib/kronen-linse.cjs",
        verboten: gelaendeLeser()
            .filter((d) => /^scripts\/(?!lib\/kronen|diag-pflanzen)/.test(d))
            .concat(baender()),
        fiel: "Decke w3w-studios — das Dreiecks-Raster wohnt in kronen-linse",
    },
    // DECKE w3w-studios — die Erreichbarkeit einer Probe: der Wurf trägt sich selbst (safeEvaluate → WUERFE), Fehler und Wurf liest
    // der EINE Zweig des Läufers (`erreichbar` · `ohneWurf`); der Wächter vor der Probe und der Zweig von Hand sind seine Zwillinge.
    {
        muster: /if \((?:(\w+) && !\1|!(\w+) \|\| \2)\.error\)/,
        gesetzbuch: "scripts/playtest.cjs",
        verboten: baender(),
        fiel: "Decke w3w-studios — der Fehler-Zweig ist erreichbar · ohneWurf",
    },
    {
        muster: /if \(!r( \|\| !(r\.state|st))?\) return\b/,
        gefallen: true,
        verboten: baender().concat(["scripts/playtest.cjs"]),
        fiel: "Decke w3w-studios — der stille Existenz-Wächter einer Probe",
    },
    // w4-knoten-takt — KEIN LEBENDES OBJEKT ALS PROTOTYP: V8 gibt einem Prototyp eine EIGENE Form, jeder Zugriff auf ihn geht
    // den langsamen Weg (die Sicht des Bau-Schlüssels erbte vom Render-Objekt: z119c GTX, Stadt im Stand CPU-Takt p95 +1,07 ms)
    {
        muster: /Object\.create\((?!null)|setPrototypeOf\(/,
        gefallen: true,
        verboten: STAMM,
        fiel: "eine Sicht kopiert, sie erbt nie",
    },
    // WELLE SAMEN — DER EINE GENERATOR als MUSTER (Lehre 7): die zweite Mischung von mulberry32 (`imul(t ^ (t >>> 7), …)`, in jeder
    // Schreibweise) lebt EINMAL — im Samen-Kern (`einmal`: der erste Fund im Gesetzbuch ist das Gesetz). Bis zur Welle stand der
    // Leib fünfzehnmal (foundry · phyto ×3 · porta · klang · fachwerk · schmiede · Himmel · Lofi · Busch · Wiese ×2 · Hülle ·
    // Klang-Labor) und in einer Linse — bit-gleich, aber jede Kopie ein Ort, an dem der Strom auseinanderlaufen konnte.
    {
        muster: /Math\.imul\(\s*(\w+)\s*\^\s*\(?\s*\1\s*>>>\s*7\b/,
        gesetzbuch: "samen-core.js",
        einmal: true,
        verboten: samenLeser(),
        fiel: "Welle SAMEN — jede Kopie ruft den EINEN Generator (samen-core `mulberry32` · `mulberrySchritt` · `salzStrom`)",
    },
    // getreide-feld — KEIN TAKT DER WELT DROSSELT AN DER BILD-UHR: die Bühne hält `_bildZeit` (`uhrHalten`, T 12,5 s); ein Takt, der an
    // ihr zählt, baut unter ihr nach einem Sprung nie neu. Der Acker (`_ackerKoerperTakt`) und das Bild der Stände (`_bestandBildTakt`)
    // zählten an ihr: GTX 1050 am e0300346 bild:acker „kein gezeichnetes Objekt“ — der Halm-Pool stand nach dem Sprung vom Anlauf bei 0.
    // Ein Takt zählt an der Welt-Uhr (`state.spielZeit`); die Bild-Uhr lesen Shader, Wind und Flackern
    {
        muster: /\bconst (\w+) = this\._bildZeit\b[^]{0,400}?\b\1 - [\w.]+[Tt]akt\w* </,
        gefallen: true,
        verboten: STAMM,
        fiel: "getreide-feld — ein Takt zählt an der Welt-Uhr (state.spielZeit), die Bild-Uhr hält die Bühne",
    },
    // getreide-feld 8 — DEN HANG DES ACKERS URTEILT DER PLAN: fachwerk `flurPlan` (`ortPlan` Schritt 5) legt jeden Acker, wo der Pflug trägt
    // (`ortCtx.ackerLand` = gelaende-core `ACKER_LAND`), am Hang darüber die Bank der Terrasse. Ein zweites Urteil im Stamm verwirft
    // still, was ein Plan ausdrücklich stellt: bis Kopf 7 tat es `_ackerLiegt` (siedlung-wege) — gate:weg-boden an der Welt der CI
    // „Acker 0 · Ecke 0“, die Wiese stand im Acker wie ohne ihn
    {
        muster: /\b(?:KG|G|\w*[Gg]elaende\w*)\.acker(?:HangTraegt|Gefaelle)\(/,
        gefallen: true,
        verboten: STAMM,
        fiel: "getreide-feld 8 — den Hang des Ackers urteilt der Plan (fachwerk flurPlan · ortCtx.ackerLand), nie der Wirt",
    },
];

// Die Leser des Samen-Baums (Welle SAMEN): jede Wurzel-Datei samt dem Gesetzbuch (`einmal`), jedes Skript, jede Linse, jedes
// Band und jede Labor-Shell unter worlds/ (ohne ihre Bibliotheken `lib/`).
function samenLeser() {
    const root = path.join(__dirname, "..");
    const shells = fs.readdirSync(path.join(root, "worlds")).flatMap((w) =>
        fs.statSync(path.join(root, "worlds", w)).isDirectory()
            ? fs
                  .readdirSync(path.join(root, "worlds", w))
                  .filter((f) => /\.(?:c|m)?js$/.test(f))
                  .map((f) => `worlds/${w}/${f}`)
            : []
    );
    return [...new Set(gelaendeLeser().concat(["gelaende-core.js"], shells, baender()))];
}

// Die Leser des Gelände-Gesetzes, die es nie nachrechnen: jede JS-Datei der Wurzel außer dem Gesetzbuch und dem Seh-
// Spiegel, jedes Skript und jede Linse (eine Probe misst am Gesetz, nie an ihrer Kopie) und das Gelände-Studio
// (worlds/gelaende: das Panel und sein Makro-Worker). Diese Wand trägt die Muster selbst als Proben und steht nicht in
// der Liste.
function gelaendeLeser() {
    const root = path.join(__dirname, "..");
    // der Stamm aus der EINEN Liste (nach dem Schnitt liegt er unter stamm/, kein readdir der Wurzel sähe ihn)
    const wurzel = fs
        .readdirSync(root)
        .filter((f) => /\.(?:c|m)?js$/.test(f) && f !== "gelaende-core.js" && !stammLib.istStammDatei(f))
        .concat(STAMM);
    const skripte = (d) =>
        fs
            .readdirSync(path.join(root, d))
            .filter((f) => /\.(?:c|m)?js$/.test(f) && f !== "diag-altlasten.cjs")
            .map((f) => d + "/" + f);
    return wurzel.concat(skripte("scripts"), skripte("scripts/lib"), skripte("worlds/gelaende"));
}
// die Bänder des Läufers — alle (w13-kreatur-blick: die sieben, die die Karte spike-ci-konsum ziehen sollte, lesen die
// Erreichbarkeit über `erreichbar`; die Rest-Liste fiel)
function baender() {
    return fs.readdirSync(path.join(__dirname, "playtest")).map((f) => "scripts/playtest/" + f);
}

// `ersatz` (Selbsttest): { datei: Text } liest statt der Platte. Ein Abdruck ist ein Text (`fingerprint`) oder ein
// Muster (`muster`, ohne g-Flag); der Fund nennt Datei, Zeile und Text. Roh-Vorfilter vor dem Kommentar-Abzug, je
// Datei EIN Lesen und EIN Abzug.
function scanZwillinge(ersatz = {}) {
    const root = path.join(__dirname, "..");
    const roh = new Map();
    const lies = (f) => {
        if (f in ersatz) return ersatz[f];
        if (!roh.has(f)) roh.set(f, ausDatei(path.join(root, f)));
        return roh.get(f);
    };
    const code = new Map();
    const ohneKommentar = (f) => {
        if (f in ersatz) return stripComments(ersatz[f]);
        if (!code.has(f)) code.set(f, stripComments(lies(f)));
        return code.get(f);
    };
    const finde = (z, text) => {
        if (z.muster) {
            const m = z.muster.exec(text);
            return m ? { at: m.index, was: m[0] } : null;
        }
        const at = text.indexOf(z.fingerprint);
        return at < 0 ? null : { at, was: z.fingerprint };
    };
    const errs = [];
    for (const z of ZWILLINGE) {
        const name = z.fingerprint ? `"${z.fingerprint}"` : String(z.muster);
        if (z.gefallen) {
            // kein Zuhause: der Term fiel ganz — die verbotenen Dateien schließen das Gesetzbuch ein
        } else if (!(z.gesetzbuch in ersatz) && !fs.existsSync(path.join(root, z.gesetzbuch)))
            errs.push(`Zwillings-Wand: das Gesetzbuch ${z.gesetzbuch} fehlt — ${name} hat kein Zuhause`);
        else if (!finde(z, lies(z.gesetzbuch)))
            errs.push(`Zwillings-Wand: Fingerabdruck ${name} fehlt im Gesetzbuch ${z.gesetzbuch}`);
        for (const f of z.verboten) {
            if (!finde(z, lies(f))) continue;
            const src = ohneKommentar(f);
            const ab = z.einmal && f === z.gesetzbuch ? (finde(z, src) || { at: src.length }).at + 1 : 0;
            const hit = finde(z, src.slice(ab));
            if (!hit) continue;
            const zeile = (i) => src.slice(0, i).split("\n").length;
            errs.push(`Zwillings-Wand: ${f}:${zeile(ab + hit.at)} trägt wieder „${hit.was}"${ab ? ` neben ${zeile(ab)}` : ""} (fiel: ${z.fiel})`);
        }
    }
    return errs;
}

// ULTRAGUSS U3 — DIE BUSTER-LINSE (Lehre 10 als Klasse): JEDER Lab-Kern-Script-
// Tag trägt die AKTUELLE Version — ein stale ?v= serviert den Studios altes
// Gesetz aus dem HTTP-Cache.
function scanLabBuster() {
    // die Wand deckt JEDEN Buster (Kern UND Shell UND Wurzel-Seite) —
    // die Shell-Buster standen bei 18.446 während tetrapoda.js/koerperstudio.js
    // sich bewegten (Cache-Lüge-Klasse). EIN Gesetz: alle ?v= == package.json.
    const root = path.join(__dirname, "..");
    const version = jsonLesen("package.json").version;
    const errs = [];
    const seiten = [path.join(root, "index.html")];
    for (const w of fs.readdirSync(path.join(root, "worlds"))) {
        const idx = path.join(root, "worlds", w, "index.html");
        if (fs.existsSync(idx)) seiten.push(idx);
    }
    for (const idx of seiten) {
        const src = ausDatei(idx);
        const re = /\?v=([0-9.]+)/g;
        let m;
        while ((m = re.exec(src))) {
            if (m[1] !== version) errs.push(`${path.relative(root, idx)} trägt stale ?v=${m[1]} (aktuell ${version})`);
        }
    }
    // AnazhRealm.VERSION driftete vier Wellen lang
    // (18.467 während package.json 18.471 trug) — jeder Flugschreiber-Trace + Panel-Kopf
    // log über die Version. DIESELBE Wand deckt jetzt die Runtime-Konstante: EIN Gesetz,
    // alle Versions-Träger == package.json.
    const stammSrc = stammLib.text(root);
    const vm = stammLib.treffer(stammSrc, null, /AnazhRealm\.VERSION = "([0-9.]+)"/);
    if (!vm) errs.push("AnazhRealm.VERSION nicht gefunden (die Versions-Wand braucht den Anker)");
    else if (vm[1] !== version)
        errs.push(
            `AnazhRealm.VERSION trägt stale "${vm[1]}" (package.json ${version}) — Trace/Panel lügen über die Version`
        );
    // DOKU=VERSION (Schöpfer-Karte §5.6 „Doku = Version"): der Stand-Kopf
    // von CLAUDE.md ist die Chronik-Spitze — trägt er eine andere Version als
    // package.json, LÜGT die Doku relativ zum Code (die 18.490/18.491-Drift-
    // Klasse). DIESELBE Wand, ein weiterer Träger.
    const claude = ausDatei("CLAUDE.md");
    const cm = claude.match(/## Stand \(V([0-9.]+)/);
    if (!cm) errs.push("CLAUDE.md Stand-Kopf nicht gefunden (## Stand (V… — die Doku-Wand braucht den Anker)");
    else if (cm[1] !== version)
        errs.push(
            `CLAUDE.md Stand-Kopf trägt stale V${cm[1]} (package.json ${version}) — die Chronik lügt relativ zum Code`
        );
    return errs;
}

// DIE INSTANZ-WAND: jede InstancedMesh der Welt entsteht im EINEN Chokepoint
// `AnazhRealm._instanzMesh` (Instanz-Matrix als Storage). Ein Bau daran vorbei trägt die Kapazität
// wieder als Uniform-Array-Länge in den Vertex-Shader — ein Programm + eine Pipeline je Kapazität
//. Erlaubt: genau EIN `new THREE.InstancedMesh(`
// (der Chokepoint selbst). Gezählt wird JEDER Bau, auch über einen Alias (`const T = THREE; new T.InstancedMesh(`):
// keine Schreibweise baut an der Wand vorbei.
const INSTANZ_BAU = /new\s+(?:[A-Za-z_$][\w$]*\.)?InstancedMesh\(/g;
function scanInstanzWand(srcRoh) {
    const code = stripComments(srcRoh);
    const treffer = [];
    for (const m of code.matchAll(INSTANZ_BAU)) treffer.push(code.slice(0, m.index).split("\n").length);
    const errs = [];
    if (treffer.length !== 1)
        errs.push(
            `Instanz-Wand: eine InstancedMesh entsteht ${treffer.length}× im Stamm (erlaubt: 1, der Chokepoint _instanzMesh) — Zeilen ${treffer.join(", ")}`
        );
    const k0 = stammLib.kopf(code, "_instanzMesh"); // am Namen (gate:apparat Klinge 3), gezählt ab `static`
    const kopf = k0 < 0 ? -1 : k0 + 5;
    if (kopf < 0 || code.indexOf("new THREE.InstancedMesh(", kopf) - kopf > 200)
        errs.push("Instanz-Wand: der Chokepoint `static _instanzMesh(geom, mat, cap)` trägt den Bau nicht");
    if (!/StorageInstancedBufferAttribute\(m\.instanceMatrix\.array, 16\)/.test(code))
        errs.push("Instanz-Wand: _instanzMesh legt die Matrix nicht als StorageInstancedBufferAttribute an");
    return errs;
}

// DIE ENTSORGUNGS-WAND (AST seit der vierten Nachbesserung): wer Geometrie oder Stoff eines Objekts entsorgt, muss ihr
// BESITZER sein. Jetzt liest acorn den Stamm: jede Entsorgung (`.dispose()` oder
// `_queueDispose`/`_queueGeometryDispose`), deren Ziel aus `.geometry` oder `.material` eines Objekts stammt (direkt,
// über eine Variable, ein Schleifen- oder Rückruf-Element), steht in ihrer Methode — und die Methode in der
// Besitzer-Liste mit genau dieser Art. Rot ist jede Entsorgung außerhalb der Liste und jede tote Zeile der Liste (der
// Besitzer entsorgt die Art nicht mehr). Gruppen mit Welt-Vorlagen entsorgen über `_disposeSoulGroup`; die übrigen
// Zeilen sind die Besitzer eigener frischer Objekte.
const ENTSORGUNG_BESITZER = {
    _disposeSoulGroup: {
        arten: ["geometry"],
        grund: "die EINE Regel jeder Gruppe mit Welt-Vorlagen (geteilte Geometrie nie, Stoffe nie)",
    },
    _workshopRebuildPreviewMesh: {
        arten: ["geometry", "material"],
        grund: "die Bauplan-Vorschau: nur ihre eigenen Teile (geteilte stehen, die Gestalt des Ofens rührt sie nie an)",
    },
    _beinQuerGuss: {
        arten: ["geometry"],
        grund: "die Erd-Gestalt und der Guss je Saat (fremde-physik#1): je Antwort frisch zusammengesetzt (`_ofenAssembleAsset` → `_foundryBuildMesh`), gemessen, nie im Memo",
    },
    _ofenMemoRaeumen: {
        arten: ["geometry"],
        grund: "das Ofen-Memo: eine Vorlage ohne lebenden Leib fällt (das Memo ist ihr Eigentümer)",
    },
    _disposeFoundryGroupGeom: {
        arten: ["geometry"],
        grund: "der Foundry-Cache: eine geräumte Quell-Gruppe ohne lebende Referenz",
    },
    _p2pRefreshPeerNameLabel: { arten: ["material"], grund: "das Namensschild des Peers (Sprite-Stoff je Schild)" },
    _p2pRemovePeer: { arten: ["material"], grund: "das Namensschild des Peers beim Abschied" },
    createGalaxySkybox: { arten: ["geometry", "material"], grund: "die Himmels-Kugel (je Bau frisch)" },
    _buildStarField: { arten: ["geometry", "material"], grund: "das Sternfeld der Kosmos-Funktion beim Neubau (ein neuer Samen; je Bau frisch)" },
    _meteorPunkte: { arten: ["geometry"], grund: "die Sternschnuppen-Menge (je Sternfeld frisch: ihre `PlaneGeometry`; der Stoff gehört dem Sternfeld)" },
    _gangSatzAbschied: { arten: ["geometry", "material"], grund: "die Gang-Sätze (`_gangSatz`, je Satz frisch)" },
    _canopyDisposeChunkByKey: { arten: ["geometry", "material"], grund: "die Kronen-Kachel (je Kachel frisch)" },
    _leibZeichenFrei: {
        arten: ["material"],
        // K13: auch am Ende von Auftrag und Last — die EINE Räum-Methode
        grund: "Aufgaben-Aura und Trage-Sprite des Leibs (je Kreatur frisch) — Fall, Abschied, Ende von Auftrag und Last",
    },
    _spawnVoxelTestChunk: { arten: ["geometry", "material"], grund: "der Test-Chunk" },
    _disposeVoxelChunkWaterIso: { arten: ["geometry"], grund: "das Wasser-Iso-Mesh des Chunks" },
    _bodenNahtBandLegen: { arten: ["geometry"], grund: "das LOD-Naht-Band des Chunks" },
    _disposeVoxelChunk: {
        arten: ["geometry"],
        grund: "Chunk-Mesh und Naht-Band (der Stoff ist das geteilte Singleton und bleibt)",
    },
    _disposeHydrosphereMeshes: { arten: ["geometry"], grund: "die Hydrosphären-Meshes" },
    _ensureFarWaterSheet: { arten: ["geometry"], grund: "das Fern-Wasser-Blatt beim Neubau" },
    _disposeFarWaterSheet: { arten: ["geometry"], grund: "das Fern-Wasser-Blatt" },
    _feldPassDispose: { arten: ["geometry", "material"], grund: "der Feld-Pass (Quad und Stoff)" },
    _fernRingDispose: { arten: ["geometry", "material"], grund: "der Fern-Ring" },
    _kammKroneBau: { arten: ["geometry"], grund: "die Kamm-Krone: ihr altes Netz beim Neubau (ferne.K3)" },
    _kammKroneDispose: { arten: ["geometry"], grund: "die Kamm-Krone (ihr Netz und ihr Gast, Ring-Besitz)" },
    _kammKroneVorbau: { arten: ["geometry"], grund: "der Gast der Kamm-Krone: sein leeres Dreieck, sobald das Netz zeichnete (w28-leben-vorbau)" },
    verifyComputeContribution: { arten: ["geometry", "material"], grund: "das Prüf-Mesh der Compute-Probe" },
    _arenaKlasse: {
        arten: ["geometry"],
        // Gegner Speicher F7 (Runden-Zensus 16.11.): ihre Puffer gehören dem Lager, ihr Entsorgen bucht nur den Abgang
        grund: "die Geometrie-Arena: ihre eigene Hülle (je `_geoNeu` frisch) — die alte beim Neubau, ihre beim Fallen",
    },
    _tickPortalMembranes: {
        arten: ["material"],
        grund: "Membran- und Nebel-Stoff je Tor (die Geometrie gehört dem Memo je Gestalt)",
    },
};
// Die Entsorgungen des Stamms beim Namen: [{ methode, art: "geometry" | "material", zeile, text }].
function entsorgungen(srcRoh) {
    const ast = stammLib.ast(srcRoh); // der EINE Parser des Stamms (je Text einmal)
    const ueberall = (n, f) => {
        f(n);
        kinder(n, (c) => ueberall(c, f));
    };
    // Die Träger einer Art beim Namen, auch in der Mehrzahl und in der Vokabel des Hauses (der Fern-Ring trägt seit K16 je
    // Schale `geos` und je Pass `stoffe` — die Wand sah nur `geometry`/`material` und nannte `_fernRingDispose` tot).
    const TRAEGER_ART = {
        geometry: "geometry",
        geos: "geometry",
        geometrien: "geometry",
        material: "material",
        materials: "material",
        stoffe: "material",
    };
    const traeger = (n) => TRAEGER_ART[gliedName(n)] || null;
    const artVon = (e, bind) => {
        if (!e) return null;
        if (e.type === "Identifier") return bind.get(e.name) || (/Memo$/.test(e.name) ? "memo" : null);
        // ein Memo-Eintrag (`this._xMemo.get(k)`, ein Element von `memo.values()`): er gehört dem Memo, nie dem Leser
        if (e.type === "MemberExpression")
            return (
                traeger(e) ||
                artVon(e.object, bind) ||
                (!e.computed && e.property && /Memo$/.test(e.property.name) ? "memo" : null)
            );
        if (e.type === "ConditionalExpression") return artVon(e.consequent, bind) || artVon(e.alternate, bind);
        if (e.type === "LogicalExpression") return artVon(e.left, bind) || artVon(e.right, bind);
        if (e.type === "ArrayExpression") {
            for (const el of e.elements) {
                const a = artVon(el && el.type === "SpreadElement" ? el.argument : el, bind);
                if (a) return a;
            }
            return null;
        }
        if (e.type === "CallExpression" && e.callee.type === "MemberExpression") {
            const a = artVon(e.callee.object, bind);
            if (a) return a;
            for (const x of e.arguments) {
                const b = artVon(x, bind);
                if (b) return b;
            }
        }
        return null;
    };
    const funde = [];
    const pruefe = (methode, fn) => {
        const bind = new Map();
        for (let runde = 0; runde < 3; runde++)
            ueberall(fn.body, (n) => {
                const setze = (id, a) => {
                    if (id && id.type === "Identifier" && a) bind.set(id.name, a);
                };
                if (n.type === "VariableDeclarator") setze(n.id, artVon(n.init, bind));
                if (n.type === "AssignmentExpression") setze(n.left, artVon(n.right, bind));
                if (n.type === "ForOfStatement" || n.type === "ForInStatement")
                    setze(
                        n.left.type === "VariableDeclaration" ? n.left.declarations[0].id : n.left,
                        artVon(n.right, bind)
                    );
                if (
                    n.type === "CallExpression" &&
                    n.callee.type === "MemberExpression" &&
                    ["forEach", "map", "filter", "some", "every"].includes(n.callee.property.name) &&
                    n.arguments[0] &&
                    /Function/.test(n.arguments[0].type)
                )
                    setze(n.arguments[0].params[0], artVon(n.callee.object, bind));
            });
        ueberall(fn.body, (n) => {
            if (n.type !== "CallExpression" || n.callee.type !== "MemberExpression") return;
            const p = n.callee.property && n.callee.property.name;
            let art = null;
            if (p === "dispose" && !n.arguments.length) art = artVon(n.callee.object, bind);
            else if ((p === "_queueDispose" || p === "_queueGeometryDispose") && n.arguments[0])
                art = artVon(n.arguments[0], bind);
            if (art)
                funde.push({
                    methode,
                    art,
                    zeile: stammLib.zeileVon(srcRoh, n.start),
                    text: srcRoh.slice(n.start, n.end).slice(0, 90),
                });
        });
    };
    const besuche = (n) => {
        if (n.type === "MethodDefinition") return pruefe(n.key.name || n.key.value, n.value);
        if (n.type === "FunctionDeclaration" && n.id) return pruefe(n.id.name, n);
        // Feld- und Objekt-Methoden (`build: () => …`, `x = () => …`) tragen den Namen ihres Schlüssels
        if ((n.type === "Property" || n.type === "PropertyDefinition") && n.value && /Function/.test(n.value.type))
            return pruefe(n.key.name || n.key.value || "?", n.value);
        if (
            n.type === "AssignmentExpression" &&
            n.left.type === "MemberExpression" &&
            n.right &&
            /Function/.test(n.right.type)
        )
            return pruefe(n.left.property.name, n.right);
        kinder(n, besuche);
    };
    besuche(ast);
    return funde;
}
function scanEntsorgungsWand(srcRoh, besitzer = ENTSORGUNG_BESITZER) {
    const errs = [];
    const funde = entsorgungen(srcRoh);
    const deutsch = { geometry: "Geometrie", material: "Stoff", memo: "Memo-Eintrag" };
    for (const f of funde) {
        const b = besitzer[f.methode];
        if (b && b.arten.includes(f.art)) continue;
        errs.push(
            `Entsorgungs-Wand: ${stammLib.ort(path.join(__dirname, ".."), f.zeile)} \`${f.methode}\` entsorgt ${deutsch[f.art]} (\`${f.text}\`) — nicht ihr Besitz: ` +
                `Gruppen mit Welt-Vorlagen entsorgen über \`_disposeSoulGroup\`, eigene frische Objekte ` +
                `nur ihr Besitzer (ENTSORGUNG_BESITZER)`
        );
    }
    for (const [m, b] of Object.entries(besitzer))
        for (const a of b.arten)
            if (!funde.some((f) => f.methode === m && f.art === a))
                errs.push(
                    `Entsorgungs-Wand: tote Zeile der Besitzer-Liste — \`${m}\` entsorgt keine ${deutsch[a]} mehr`
                );
    return errs;
}

// DIE KARTEN-WAND (W6): die Karten-Methoden malen nichts im Haupt-Thread — keine CanvasTexture, kein Canvas, kein
// getContext/putImageData (bis V18.528: je Karte zwei 1024×256-Canvases, Pixel je Zelle umgedreht). Die Schicht
// backt im Welt-Renderer, die GPU legt sie ab (`_karteWeltBacken`, `_karteAblage`, S2).
const KARTEN_METHODEN = [
    "_impostorAtlas",
    "_impostorAtlasTexturen",
    "_karteWeltBacken",
    "_karteAblage",
    "_impostorZelleNeu",
    "_impostorQuad",
    "_impostorAtlasMaterial",
    "_impostorLeaf",
    "_tickImpostorBake",
    "_buildImpostorLeaf",
    "_foundryEnsureImpostorRecord",
    "_foundryBuildImpostorFlat",
];
function scanKartenWand(srcRoh) {
    const code = stripComments(srcRoh);
    const errs = [];
    for (const name of KARTEN_METHODEN) {
        const a = stammLib.kopf(code, name);
        const b = a < 0 ? -1 : code.indexOf("\n    }\n", a);
        if (a < 0 || b < 0) {
            errs.push(`Karten-Wand: die Methode \`${name}\` fehlt (der Atlas braucht den Anker)`);
            continue;
        }
        const rumpf = code.slice(a, b);
        for (const t of ["CanvasTexture", 'createElement("canvas")', "getContext(", "putImageData", "drawImage("])
            if (rumpf.includes(t)) errs.push(`Karten-Wand: \`${name}\` malt wieder (${t})`);
    }
    return errs;
}

// DIE ABSENZ-ERBSCHAFT (V1 Prüf-Diät N1): die Diät strich im Playtest 297 Präsenz-Textproben (Lehre 6); 20 davon
// trugen neben dem Präsenz-Muster ein Absenz-Glied über den Rumpf EINER Methode — das Absenz-Urteil bleibt, hier je Methode.
const METHODEN_OHNE = [
    ["_tickCreatureDrink", ["PING_FREQ"]], // die Stimme des Tiers, kein Sinus-Ping
    ["_halmStoff", ["gust", 'attribute("instanceColor"']], // die Böe lebt im EINEN Wind-Versatz, die Tönung nativ
    ["_applyVegetationResponse", ["uWindTime"]], // EIN Wind-Term
    ["_foundryTreeMaterial", ['attribute("instanceColor"']], // der Stoff liest die Instanz-Tönung nativ
    ["_bodenFarbeAt", ["SNOW_PROM", "_cont0"]], // der Schnee liest die Prominenz des Gelände-Kerns
    ["_vegetationSampleSpawn", ["Math.random"]], // Γ5: Substanz aus Seed-Streams
    ["_nahStreuKachel", ["Math.random"]],
    ["_updateDorfRauch", ["Math.random"]], // der Rauch würfelt aus Saat, Kamin und Welt-Uhr (w28-funktion-welt)
    ["_lofiRandom", ["Math.random"]], // Welle SAMEN: die Harmonie zieht nur aus ihrem Zustand (kein Rückfall ohne Lofi)
    ["dslCtx", ["Math.random", "_samenStrom("]], // Welle SAMEN: je Op ihr Strom aus dem Samen-Baum des Programms (`dsl:op:<n>`)
    ["_hydroRiverAt", ["_terrainMacroSurfaceY"]], // der Fluss liest das Gesetz, nie die Makro-Fläche
    ["_applySubstanceResponse", ["_T.max(_rgb"]], // das Füll-Licht ohne Helligkeits-Klemme
    ["handleJump", ["playerBody"]], // der Sprung schreibt die Geschwindigkeit, kein Physik-Körper
    ["createGalaxySkybox", ["cloudShade", "mx_noise_float"]], // EIN Himmel (D3: die Nebel-Kuppel fiel mit der EINEN Atmosphäre)
    ["_buildPbrNodeMaterial", ["__structAerialError"]], // die Luft aus EINER Quelle
    ["_ensureHydroSurfaceMaterial", ["gerstnerWave", "uSkyCol", "d.x).mul(cos(phase))"]], // die Dünung, der EINE Himmel
    ["_wasserBlick", ["uSkyCol"]],
    ["_dayNightApplyLuft", ["playerEyesUnderwater"]],
    ["_workshopInstallShapeDragDrop", ["cards.forEach"]], // EIN delegierter Zieh-Hörer
    ["_p2pMsgCreaturePos", ["_cpRate"]], // die Kappe lebt im Takt, nie im Empfänger
    ["updateCreatures", ["_runRaycast(", "_fieldRaycast("]], // das Tier stößt mit dem Leib, nie mit dem Strahl
];
function scanAbsenzErbe(srcRoh, liste = METHODEN_OHNE) {
    const code = stripComments(srcRoh);
    const errs = [];
    for (const [name, verboten] of liste) {
        const a = stammLib.kopf(code, name);
        const b = a < 0 ? -1 : code.indexOf("\n    }\n", a);
        if (a < 0 || b < 0) {
            errs.push(`Absenz-Erbe: \`${name}\` fehlt — ihr Absenz-Urteil (${verboten.join(" · ")}) zieht mit um`);
            continue;
        }
        const rumpf = code.slice(a, b);
        for (const t of verboten) if (rumpf.includes(t)) errs.push(`Absenz-Erbe: \`${name}\` trägt wieder "${t}"`);
    }
    return errs;
}

// DIE KLASSE ERSCHEINUNG (licht-eine-skala P8): die EINE Skala gilt für alles außer der Klasse Erscheinung — ihr EINER
// Mechanismus ist `_erscheinung(bildwert)` (stamm/bild-kosten.js: der Bildwert ÷ `_vorBelichtung().k`, vor dem Auge der
// Nacht) samt `_erscheinungStoff(mat)`. (a) Die Mitglieder stehen hier beim NAMEN (Glied, gerufener Name, Zahl der Bezüge):
// jeder Bezug auf einen der zwei Namen in einem anderen Glied (oder einer mehr) ist ROT mit Datei, Zeile und Glied, eine
// Zeile ohne ihre Bezüge ist tot. (b) Wer die Belichtung HERAUSTEILT (`.div(…)`, `/`, `/=` mit `toneMappingExposure`,
// `_vorBelichtung().k | .kBild` im Teiler — auch über einen Namen dafür: eine Variable, das Vor-Belichtungs-Objekt, den
// Parameter eines Glieds, das ein Rufer mit der Belichtung füllt), steht in `BELICHTUNG_TEILER` mit seinem Grund; jeder
// weitere ist ROT. Gelesen am AST (acorn über `stammLib.glieder`, Lehre 6): Kommentare tragen keinen Knoten.
// (Z1) DIE KLASSE HAT GENAU ZEHN NAMEN (Entscheid des Koordinators, licht-eine-skala): die Vereinigung der Namen aller
// Ruf-Stellen ist genau `ERSCHEINUNG_KLASSE`. KORREKTUR (die Daten-Leser): bis hier „genau acht" — das Namensschild eines
// Mitspielers (netz-p2p `_p2pBuildNameLabel`, eine Canvas-Karte, Bildwert) trug seine Karte roh in die EINE Skala; es ist
// der neunte Name. (stern-ring) Der zehnte: die Mond-Scheibe — ihr Datum ist die Leuchtdichte (`mondCd`), ihr BILD die Helligkeit im Maß des an die Scheibe angepassten Auges (CIE L*); die Belichtung der Nacht trug sie über die Schulter, Hochland und Mare standen gleich weiß. (Z2) DER REST OHNE GESETZ ist genau EINER: das Tierauge (tetrapoda-core
// Seh-Klasse `auge`; physisch Rückstrahl, kein Strahler) — es läuft durch `_erscheinung`, ist aber kein Mitglied.
const ERSCHEINUNG_KLASSE = ["Membran-Zielbild", "Filigran", "Saum", "Scheibe", "Rahmen-Glut", "Tor-Beschläge", "Kreatur-Aura", "Platzhalter eines Mitspielers", "Namensschild eines Mitspielers", "Mond-Scheibe"];
const ERSCHEINUNG_REST = ["Tierauge"];
// je Ruf-Stelle: [Glied, gerufener Name, Zahl der Rufe, die Stelle, ihre Namen der Klasse, ihr Rest ohne Gesetz] — die Rufe
// eines Glieds zählen über seine Stellen zusammen
const ERSCHEINUNG_MITGLIEDER = [
    ["_erscheinungStoff", "_erscheinung", 1, "bild-kosten.js — der Marker (unbeleuchtet, mit oder ohne Karte) durch die EINE Stelle", [], []],
    ["_membranGraph", "_erscheinung", 1, "siedlung-tor.js — das Zielbild der Tor-Membran", ["Membran-Zielbild"], []],
    ["_foundryTreeMaterial", "_erscheinung", 1, "studio-stoff.js — der unbeleuchtete Stoff", ["Filigran", "Saum", "Scheibe"], []],
    ["_foundryTreeMaterial", "_erscheinung", 1, "studio-stoff.js — das Emissiv ohne Lichtquelle", ["Rahmen-Glut", "Tor-Beschläge"], ["Tierauge"]],
    ["_foundryTreeMaterial", "_erscheinung", 1, "studio-stoff.js — die Glut je Ecke im Bau-Satz (dieselben Tor-Stoffe im Satz)", ["Rahmen-Glut", "Tor-Beschläge"], []],
    ["_refreshCreatureTaskAura", "_erscheinungStoff", 1, "kreatur-verhalten.js — die Aura der Aufgabe einer Kreatur", ["Kreatur-Aura"], []],
    ["_refreshCreatureCarryingVisual", "_erscheinungStoff", 1, "kreatur-verhalten.js — die Aura der tragenden Kreatur", ["Kreatur-Aura"], []],
    ["_p2pBuildPlaceholderMesh", "_erscheinungStoff", 2, "netz-p2p.js — der Platzhalter eines Mitspielers (Leib, Kopf)", ["Platzhalter eines Mitspielers"], []],
    ["_mondPhase", "_erscheinung", 1, "bild-himmel.js — die Mond-Scheibe im Maß des an sie angepassten Auges (CIE L*), das Kleinere aus ihr und L × k", ["Mond-Scheibe"], []],
    ["_p2pBuildNameLabel", "_erscheinungStoff", 1, "netz-p2p.js — das Namensschild eines Mitspielers (Canvas-Karte)", ["Namensschild eines Mitspielers"], []],
];
const BELICHTUNG_TEILER = [
    ["_erscheinung", 1, "bild-kosten.js — der EINE Mechanismus der Klasse Erscheinung: Bildwert ÷ k, vor dem Auge der Nacht"],
    ["_nachtAuge", 1, "bild-kosten.js — das Auge der Nacht liest die LEUCHTDICHTE des vor-belichteten Bilds (L × k ÷ k) an seiner Stäbchen-Schwelle"],
    // sehen-dunkel: die örtliche Adaption liest wie das Auge der Nacht die Leuchtdichte, nie einen Bildwert
    ["_ortAdaption", 1, "bild-kosten.js — die örtliche Adaption legt die Anpassungs-Leuchtdichte La des vor-belichteten Bilds (÷ k) an das Gesetz der Belichtung (E = La × π ÷ 0,18, Larson 1997)"],
    // KORREKTUR (die Daten-Leser): seit a3663ef5f teilt die Kette dreimal, die Zeile nannte 1 — die Wand stand ROT am Kopf
    // auge-der-art: die dritte Ausgabe `auge` (u.augeBild × gesehen ÷ k) teilt wie farbsicht — vier Teiler
    ["_ensurePostProcessing", 4, "bild-kosten.js — das Ende der Post-Kette nimmt die Vor-Belichtung zurück (÷ k) an DREI Ausgaben (aus · farbsicht · auge: das Bild durch die Zapfen einer Art, auge-der-art), die Tonkurve des Renderers belichtet; die Differenz des lokalen Kontrasts steht in L (÷ k), sonst wüchse ihr Term mit k²"],
    ["_rueckstrahlPass", 1, "bild-schatten.js — der Rückstrahl liest das Szenen-Ziel als Strahldichte zurück, ÷ das k seines Schreibens (kBild)"],
    // KORREKTUR (die Daten-Leser): seit a3663ef5f liest der Spiegel zweimal zurück, die Zeile nannte 1 — die Wand stand ROT am Kopf
    ["_spiegelPass", 2, "bild-sicht.js — der Spiegel-Pass liest das Szenen-Ziel als Strahldichte zurück, ÷ kBild: am Treffer (vier Abgriffe) und am Himmel des Bilds"],
    ["_augenLichtStaerke", 1, "bild-himmel.js — das Licht des Auges eicht die 18-%-Karte der Höhle bei der Belichtung k auf Mittelgrau (das Auge adaptiert wie die Kamera)"],
    // stern-sicht: das Glied Auge → Schirm für Punktquellen — kein Mitglied der Klasse (das Licht des Punkts bleibt lx in der Instanz-Farbe)
    ["_buildStarField", 1, "bild-himmel.js — das Auge eines Punkts: an der Grenzgröße der Tag-Achse steht sein Kern-Pixel auf der Schwelle des Schirms (`sternBild.schwelle`, belichtet), ÷ k desselben Bilds"],
];
// DER PUNKT TEILT DIE BLENDE DES ORTS (himmel1): der Stern steht auf der Schwelle des SCHIRMS — sein Bild teilt die Belichtung
// UND die Blende der örtlichen Adaption an seinem Ort (`blendeBei`), sonst hebt die Kette ihn mit dem Himmel fern der Leuchten
// (Nacht am Dorf × 49): der Stern an der Grenzgröße 49-mal über der Schwelle, sein Saum ein Hof bis 88 Pixel (GTX 1050).
function scanSternBlende(t) {
    const g = stammLib.glieder(t).find((x) => x.name === "_buildStarField");
    if (!g) return ["Stern-Blende: das Glied `_buildStarField` fehlt (bild-himmel.js)"];
    const b = t.slice(g.start, g.ende).replace(/\/\/[^\n]*/g, "").replace(/\s+/g, "");
    const name = (b.match(/const(\w+)=OAU\.blendeBei\(TSL\.screenUV\)/) || [])[1];
    const farbe = (b.match(/starMat\.colorNode=vec4\(TSL\.vec3\(([^;]*?)\),TSL\.step/) || [])[1] || "";
    if (!name || !farbe.includes(`.div(TSL.toneMappingExposure.mul(${name}))`))
        return [
            `Stern-Blende: ${stammLib.ort(path.join(__dirname, ".."), stammLib.zeileVon(t, g.start))} \`_buildStarField\` teilt die Blende des Orts nicht (\`colorNode\` ÷ k × \`blendeBei\`) — die örtliche Adaption hebt jeden Stern mit dem Himmel über seine Schwelle, der Saum wird ein Hof`,
        ];
    return [];
}
const BELICHTUNG_TERM = /\btoneMappingExposure\b|_vorBelichtung\(\)\s*\.\s*k(?:Bild)?\b/;
function scanErscheinungsWand(t, mitglieder = ERSCHEINUNG_MITGLIEDER, teiler = BELICHTUNG_TEILER, klasse = ERSCHEINUNG_KLASSE, rest = ERSCHEINUNG_REST) {
    const root = path.join(__dirname, "..");
    const gl = stammLib.glieder(t);
    const baum = stammLib.ast(t);
    const namen = new Set(gl.map((g) => g.name));
    const wo = (n) => stammLib.ort(root, stammLib.zeileVon(t, n.start));
    const text = (n) => t.slice(n.start, n.end);
    const leer = { al: new Set(), obj: new Set() };
    const namenVon = new Map(gl.map((g) => [g, { al: new Set(), obj: new Set() }]));
    const nameIn = (n) => namenVon.get(stammLib.gliedAn(gl, n.start)) || leer;
    // trägt der Knoten die Belichtung (einen Term oder einen Namen für sie)? Eine Eigenschaft `x.k` liest nur ihr Objekt.
    const traegt = (n, A) => {
        if (BELICHTUNG_TERM.test(text(n).replace(/\s+/g, ""))) return true;
        let r = false;
        const geh = (m) => {
            if (r || !m || typeof m.type !== "string") return;
            if (m.type === "Identifier") return void (r = A.al.has(m.name));
            if (m.type === "MemberExpression" && !m.computed) {
                if (m.object.type === "Identifier" && A.obj.has(m.object.name) && /^k(?:Bild)?$/.test(m.property.name)) r = true;
                return geh(m.object);
            }
            if (m.type === "Property" && !m.computed) return geh(m.value);
            stammLib.kinder(m, geh);
        };
        geh(n);
        return r;
    };
    // ein Argument IST die Belichtung (nicht: eine Rechnung, die sie enthält)
    const istSie = (a, A) =>
        (a.type === "Identifier" && A.al.has(a.name)) ||
        (a.type === "MemberExpression" && /^(?:[\w$]+\.)*toneMappingExposure$|_vorBelichtung\(\)\.k(?:Bild)?$/.test(text(a).replace(/\s+/g, ""))) ||
        (a.type === "MemberExpression" && !a.computed && a.object.type === "Identifier" && A.obj.has(a.object.name) && /^k(?:Bild)?$/.test(a.property.name));
    const ALIAS_ART = new Set(["MemberExpression", "ConditionalExpression", "LogicalExpression", "Identifier"]);
    const aliase = (g, A) =>
        stammLib.wandere(g.knoten, (n) => {
            if (n.type !== "VariableDeclarator" || n.id.type !== "Identifier" || !n.init) return true;
            if (/^this\._vorBelichtung\(\)$/.test(text(n.init).replace(/\s+/g, ""))) A.obj.add(n.id.name);
            else if (ALIAS_ART.has(n.init.type) && traegt(n.init, A)) A.al.add(n.id.name);
            return true;
        });
    for (const g of gl) aliase(g, namenVon.get(g));
    // die Parameter, die ein Rufer mit der Belichtung füllt (EINE Ebene: `AnazhRealm._augenLichtStaerke(h, k)`)
    const param = new Map();
    stammLib.wandere(baum, (n) => {
        if (n.type !== "CallExpression" || n.callee.type !== "MemberExpression" || n.callee.computed) return true;
        const name = n.callee.property.name;
        if (!namen.has(name)) return true;
        const A = nameIn(n);
        n.arguments.forEach((a, i) => {
            if (!istSie(a, A)) return;
            if (!param.has(name)) param.set(name, new Set());
            param.get(name).add(i);
        });
        return true;
    });
    for (const g of gl) {
        const fn = g.knoten.value;
        if (!param.has(g.name) || !fn || !fn.params) continue;
        for (const i of param.get(g.name)) if (fn.params[i] && fn.params[i].type === "Identifier") namenVon.get(g).al.add(fn.params[i].name);
        aliase(g, namenVon.get(g));
    }
    // (a) die Bezüge der Klasse, (b) die Teiler — je Glied gezählt
    const bezug = new Map();
    const teilt = new Map();
    const merke = (M, schl, n) => {
        if (!M.has(schl)) M.set(schl, []);
        M.get(schl).push(n);
    };
    stammLib.wandere(baum, (n) => {
        const g = stammLib.gliedAn(gl, n.start);
        const gn = g ? g.name : "(außerhalb jedes Glieds)";
        if (n.type === "MemberExpression" && !n.computed && (n.property.name === "_erscheinung" || n.property.name === "_erscheinungStoff"))
            merke(bezug, `${gn}|${n.property.name}`, n);
        const A = nameIn(n);
        const istDiv = n.type === "CallExpression" && n.callee.type === "MemberExpression" && !n.callee.computed && n.callee.property.name === "div";
        if ((istDiv && n.arguments[0] && traegt(n.arguments[0], A)) || ((n.type === "BinaryExpression" && n.operator === "/") || (n.type === "AssignmentExpression" && n.operator === "/=")) && traegt(n.right, A))
            merke(teilt, gn, n);
        return true;
    });
    const errs = [];
    const soll = new Map();
    for (const [g, name, z] of mitglieder) soll.set(`${g}|${name}`, (soll.get(`${g}|${name}`) || 0) + z);
    // (Z1) die Vereinigung der Namen ist genau die Klasse, (Z2) der Rest genau einer
    const vereint = (i) => [...new Set(mitglieder.flatMap((m) => m[i] || []))];
    const [namenIst, restIst] = [vereint(4), vereint(5)];
    const fremd = namenIst.filter((n) => !klasse.includes(n));
    const fehlend = klasse.filter((n) => !namenIst.includes(n));
    for (const n of fremd)
        errs.push(`Klasse Erscheinung (Z1): „${n}" an ${mitglieder.filter((m) => (m[4] || []).includes(n)).map((m) => `\`${m[0]}\` (${m[3]})`).join(" · ")} ist kein Name der Klasse — sie hat genau ${klasse.length} (${klasse.join(" · ")})`); // prettier-ignore
    for (const n of fehlend) errs.push(`Klasse Erscheinung (Z1): „${n}" trägt keine Ruf-Stelle — die Klasse hat genau ${klasse.length} Namen beim Ruf`);
    if (restIst.length !== rest.length || restIst.some((n) => !rest.includes(n)))
        errs.push(`Klasse Erscheinung (Z2): der Rest ohne Gesetz ist ${restIst.length} (${restIst.join(" · ") || "keiner"}) an ${mitglieder.filter((m) => (m[5] || []).length).map((m) => `\`${m[0]}\` (${m[3]})`).join(" · ") || "keiner Stelle"} — erlaubt ist genau ${rest.length} (${rest.join(" · ")})`); // prettier-ignore
    for (const [schl, ns] of bezug) {
        const [g, name] = schl.split("|");
        if (ns.length > (soll.get(schl) || 0))
            for (const n of ns)
                errs.push(`Klasse Erscheinung: ${wo(n)} \`${g}\` ruft \`${name}\` — ${soll.has(schl) ? `${ns.length}× (die Liste nennt ${soll.get(schl)})` : "kein Mitglied der Klasse"}: die EINE Skala gilt für alles außer ihr (ERSCHEINUNG_MITGLIEDER)`); // prettier-ignore
    }
    for (const [schl, z] of soll)
        if ((bezug.get(schl) || []).length < z) errs.push(`Klasse Erscheinung: tote Zeile \`${schl.replace("|", "` → `")}\` (${(bezug.get(schl) || []).length} von ${z} Bezügen) — die Liste schrumpft mit dem Code`); // prettier-ignore
    const erlaubt = new Map(teiler.map(([g, z]) => [g, z]));
    for (const [g, ns] of teilt)
        if (ns.length > (erlaubt.get(g) || 0))
            for (const n of ns)
                errs.push(`Belichtungs-Teiler: ${wo(n)} \`${g}\` teilt die Belichtung heraus (\`${text(n).replace(/\s+/g, " ").slice(0, 80)}\`) — ${erlaubt.has(g) ? `${ns.length}× (die Liste nennt ${erlaubt.get(g)})` : "keine erlaubte Stelle"}: Bildwerte gehen durch \`_erscheinung\` (BELICHTUNG_TEILER)`); // prettier-ignore
    for (const [g, z] of erlaubt)
        if ((teilt.get(g) || []).length < z) errs.push(`Belichtungs-Teiler: tote Zeile \`${g}\` (${(teilt.get(g) || []).length} von ${z} Teilern) — die Liste schrumpft mit dem Code`); // prettier-ignore
    return errs;
}

// DIE KLASSE SCHEIN-EMISSIV (licht-eine-skala, 35f5a1013): ein Look-Term, der kein Datum einer Quelle trägt, ist RÜCKWURF des
// Lichts am Ort, nie Emission — als Emission stand er in der EINEN Skala nachts × k (die Figur glühte ohne Quelle, der Regen
// leuchtete weiß). (L) Die Look-Addition des Studio-Stoffs (`_foundryTreeMaterial`: `add` aus Haut-Saum, Fell-Rim, Sheen,
// Strähnen-Glanz, samt jedem Namen für sie) geht nie an `emissiveNode`, und ein Lichtmodell liest sie (`setupLightingModel` →
// `_saumLichtModell`). (R) Die Regen-Schliere (`_ensureRainSystem`) streut das Licht des Orts: ihr `colorNode` liest `uLicht`, und
// der Takt (`_tickRain`) schreibt es aus der Lesung des Lichtmessers (`_belichtungE`). Gelesen am AST (Kommentare tragen keinen
// Knoten); ein Name zählt nur als Leser, nie als Eigenschaft (`.add(` ist ein Ruf, nicht die Look-Addition).
const SCHEIN_WAND = Object.freeze({ look: ["_foundryTreeMaterial", "add"], regen: ["_ensureRainSystem", "uLicht", "_tickRain", "_belichtungE"] });
function scanScheinWand(t, W = SCHEIN_WAND) {
    const root = path.join(__dirname, "..");
    const gl = stammLib.glieder(t);
    stammLib.ast(t);
    const wo = (n) => stammLib.ort(root, stammLib.zeileVon(t, n.start));
    const errs = [];
    const glied = (name) => {
        const g = gl.filter((x) => x.name === name);
        if (g.length !== 1) errs.push(`Schein-Emissiv: das Glied \`${name}\` steht ${g.length}× im Stamm — die Wand zieht mit um`);
        return g.length === 1 ? g[0] : null;
    };
    // liest der Knoten einen der Namen (als Wert, nie als Eigenschaft oder Schlüssel)?
    const liest = (n, namen) => {
        let r = false;
        const geh = (m) => {
            if (r || !m || typeof m.type !== "string") return;
            if (m.type === "Identifier") return void (r = namen.has(m.name));
            if (m.type === "MemberExpression" && !m.computed) return geh(m.object);
            if (m.type === "Property" && !m.computed) return geh(m.value);
            stammLib.kinder(m, geh);
        };
        geh(n);
        return r;
    };
    const ziel = (n, eig) => n.type === "AssignmentExpression" && n.left.type === "MemberExpression" && !n.left.computed && n.left.property.name === eig;
    // (L) die Look-Addition
    const gL = glied(W.look[0]);
    if (gL) {
        const namen = new Set([W.look[1]]);
        for (let neu = true; neu; ) {
            neu = false;
            stammLib.wandere(gL.knoten, (n) => {
                // ein Name FÜR sie (nie die Funktion, die sie schreibt: `term`)
                if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.init && !/Function/.test(n.init.type) && !namen.has(n.id.name) && liest(n.init, namen)) {
                    namen.add(n.id.name);
                    neu = true;
                }
                return true;
            });
        }
        let gelesen = false;
        stammLib.wandere(gL.knoten, (n) => {
            if (ziel(n, "emissiveNode") && liest(n.right, namen))
                errs.push(`Schein-Emissiv: ${wo(n)} \`${W.look[0]}\` setzt die Look-Addition (${[...namen].join(" · ")}) wieder als \`emissiveNode\` — der Saum ist Rückwurf des Lichts am Ort (\`_saumLichtModell\`), nie Emission: in der EINEN Skala glüht die Figur nachts × k`); // prettier-ignore
            if (ziel(n, "setupLightingModel") && liest(n.right, namen)) gelesen = true;
            return true;
        });
        if (!gelesen)
            errs.push(`Schein-Emissiv: \`${W.look[0]}\` (${wo(gL.knoten)}) reicht die Look-Addition (${[...namen].join(" · ")}) keinem Lichtmodell — kein \`setupLightingModel\` liest sie (\`_saumLichtModell\`): Haut-Saum, Fell-Rim und Strähnen-Glanz fallen still`); // prettier-ignore
    }
    // (R) die Regen-Schliere
    const [bau, u, takt, messer] = W.regen;
    const gR = glied(bau);
    if (gR) {
        let farbe = false;
        stammLib.wandere(gR.knoten, (n) => {
            if (ziel(n, "colorNode") && liest(n.right, new Set([u]))) farbe = true;
            return true;
        });
        if (!farbe)
            errs.push(`Schein-Emissiv: \`${bau}\` (${wo(gR.knoten)}) — die Regen-Schliere ohne Licht-Leser: ihr \`colorNode\` liest \`${u}\` nicht, sie zeichnet ihren Ton als Konstante (nachts × k ein weißer Regen)`); // prettier-ignore
    }
    const gT = glied(takt);
    if (gT) {
        let schreibt = false;
        let misst = false;
        const quelle = t.slice(gT.start, gT.ende);
        stammLib.wandere(gT.knoten, (n) => {
            if (n.type === "CallExpression" && t.slice(n.callee.start, n.callee.end).replace(/\s+/g, "").endsWith(`.${u}.value.set`)) schreibt = true; // prettier-ignore
            if (n.type === "MemberExpression" && !n.computed && n.property.name === messer) misst = true;
            return true;
        });
        if (!(schreibt && misst && quelle.includes(u)))
            errs.push(`Schein-Emissiv: \`${takt}\` (${wo(gT.knoten)}) — die Regen-Schliere ohne Licht-Leser: der Takt schreibt \`${u}\` nicht aus der Lesung des Lichtmessers (\`${messer}\`)`); // prettier-ignore
    }
    return errs;
}

// DIE NORMAL-WAND: ein normalNode ist VIEW-space (r184 NodeMaterial.setupNormal → normalView). Welt/Lokal →
// Sicht ist MATRIX.transformDirection(n) (= M·n, three's transformNormalToView); n.transformDirection(MATRIX) rechnet
// Mᵀ·n (three's normalWorld: Sicht → Welt) — das Licht der Krone dreht sonst mit dem Blick.
function scanNormalWand(srcRoh) {
    const code = stripComments(srcRoh);
    const errs = [];
    const re = /normalNode\s*=[^;]*?\.transformDirection\(\s*[\w$.]*(?:ViewMatrix|WorldMatrix)\s*\)/g;
    let m;
    while ((m = re.exec(code)))
        errs.push(
            `Normal-Wand: ${stammLib.ort(path.join(__dirname, ".."), code.slice(0, m.index).split("\n").length)} dreht die Normale mit der ` +
                `transponierten Matrix (n.transformDirection(M) = Mᵀ·n) — Welt → Sicht ist M.transformDirection(n)`
        );
    // DIE QUELLE: ein normalNode-Graph liest nie r184s `normalWorld` — es ist EINE Variable je Programm; las der
    // normalNode (NORMAL-Stufe) sie zuerst, lasen Schatten-Lookup (normalBias), Halbkugel- und Umgebungslicht ihre
    // NORMAL-Fassung (die Geometrie-Normale mit Flächen-Vorzeichen: am Boden nach unten, der Boden lag im eigenen
    // Schatten). Die Geometrie-Normale heißt im Graphen `normalWorldGeometry` (× `faceDirection`). Geprüft wird der
    // Rechte-Hand-Ausdruck jeder normalNode-Zuweisung und transitiv jede lokale Größe (`_name`), die er in seiner Methode liest.
    // Die Methode der Zuweisung am AST (stammLib.glieder, K38-N2): bis dahin suchte ein Kopf-Muster den letzten Kopf davor —
    // ein umbrochener Kopf oder `)` im Default-Parameter gab der Spur die Methode davor (die lokale Größe blieb ungelesen).
    const zuweisung = /([\w$.]+)\.normalNode\s*=\s*([^;]+);/g;
    const quelleRe = /\.normalWorld\b(?!Geometry)/;
    // Der Strip hält jede Zeile (er kennt keine Regex-Literale, sein Text ist kein JS mehr): das Glied liest der AST am
    // Rohtext, die Zuweisung trifft es über ihre Zeile.
    const gl = stammLib.glieder(srcRoh);
    const codeAb = [0];
    for (let i = -1; (i = code.indexOf("\n", i + 1)) !== -1; ) codeAb.push(i + 1);
    while ((m = zuweisung.exec(code))) {
        let lo = 0,
            hi = codeAb.length - 1;
        while (lo < hi) {
            const mid = (lo + hi + 1) >> 1;
            if (codeAb[mid] <= m.index) lo = mid;
            else hi = mid - 1;
        }
        const zeile = lo + 1;
        const g = gl.find((x) => x.zeile <= zeile && zeile <= x.bisZeile);
        // außerhalb jeder Methode (eine Anweisung hinter der Klasse): ab der Zeile nach dem Glied davor
        const davor = g ? null : gl.filter((x) => x.bisZeile < zeile).pop();
        const rumpf = code.slice(g ? codeAb[g.zeile - 1] : davor ? codeAb[davor.bisZeile] : 0, m.index);
        const offen = [m[2]];
        const gesehen = new Set();
        let treffer = null;
        while (offen.length && !treffer) {
            const ausdruck = offen.pop();
            if (quelleRe.test(ausdruck)) treffer = ausdruck.trim().slice(0, 80);
            for (const n of ausdruck.match(/\b_[A-Za-z0-9]+\b/g) || []) {
                if (gesehen.has(n)) continue;
                gesehen.add(n);
                const def = new RegExp(`(?:^|[^\\w$.])${n}\\s*=(?!=)\\s*([^;]+);`, "g");
                let d;
                while ((d = def.exec(rumpf))) offen.push(d[1]);
            }
        }
        if (treffer)
            errs.push(
                `Normal-Wand: ${stammLib.ort(path.join(__dirname, ".."), code.slice(0, m.index).split("\n").length)} — der normalNode-Graph liest ` +
                    `r184s \`normalWorld\` (${treffer}); die Geometrie-Normale ist \`normalWorldGeometry\` × \`faceDirection\``
            );
    }
    return errs;
}

// DIE STOFF-WAND: kein stiller Fang im Render- und Stoff-Bau. Ein FANG ist:
//   (a) ein catch im Stoff- oder Render-Bau, der weder wirft noch ERROR meldet (der Fehler verschwindet, das Bild zeichnet
//       byte-alt weiter);
//   (b) eine Fehler-Variable `window.__…Error` (der Fehler wandert in ein Fach, das kein Spiel-Leser liest);
//   (c) ein AUSSTATTUNGS-WENN: der Bau fragt, ob TSL (THREE.TSL, im Stoff T · _T · TSL …) ein Glied trägt. Der Vendor ist
//       gepinnt (three-bootstrap reicht den Namensraum der Engine, gate:vendor-anker „DIE TÜR DER TSL“ nennt jedes Glied, das
//       die Welt liest und die Tür nicht reicht — r184 fängt den Wurf eines Stoff-Baus selbst und zeichnet ihn leer); das Wenn
//       machte daraus einen Stoff ohne seinen Knoten;
//   (d) ein NULL-KNOTEN: ein Knoten-Bauer, dessen Ergebnis ein Stoff in einen `…Node` setzt, gibt null zurück, oder sein
//       Aufrufer setzt den Knoten nur unter Wenn.
// Stoff-Bau = jede Methode, die TSL liest (ein Bezeichner aus THREE.TSL oder ein Parameter T/TSL, der TSL-Knoten baut);
// Render-Bau = jeder Versuch (try-Block, die Kette vor `promise.catch`), der den Render-Graphen baut oder läuft (DER
// RENDER-BAU unten: am Versuch gemessen, nie am Text des Fangs). Laut ist ein Fang, dessen jeder Pfad bricht (`_stoffBruch`,
// ERROR mit dem Glied beim Namen, oder eine begrenzte Wiederholung, deren Ende bricht) — ein bewusster Zweig steht mit
// Grund und Bild-Leser in STOFF_ZWEIGE (eine tote Zeile ist rot). Im Stoff ist auch jede stille Frage ein Fang: `"x" in T`,
// `!!T.x` frei, `T.x?.(…)`, ein aus TSL gezogenes Glied (`const { pass } = TSL; if (!pass)`), das Ergebnis eines
// Stoff-Bauers (`if (_su)`).
// Die Wand misst den Render-Bau am Versuch, nie am Rumpf-Text, samt dem Render-Lauf (`_loopRender`: r184 baut die Post-Kette
// dort). Bewusst bleibt EIN Zweig ohne Seite: `_blattAtlasProbe` gibt ohne document null, seine drei Leser stehen benannt.
// Die Hülle ist ein Fixpunkt über das, was IM Versuch läuft, der Studio-Faden zählt (`_ensureAssetFoundry` startet ihn,
// seine Antwort baut), und JEDER Pfad muss brechen; die Drossel des Loops (`_loopErrorBoundary`) meldet jeden NEUEN
// Fehler und steht als Zweig mit ihrem Bild.
// DER HÖRER DES FADENS: der Fehler eines Studio-Fadens erreicht keinen catch, sein Fehler-Hörer (`onerror`) IST sein Fang. Studio-Faden ist jeder Worker,
// dessen Antwort einen Bauer ruft oder im Leser eines Studio-Fadens landet (der Bäcker über `_foundryAntwort`); er trägt
// einen Hörer, dessen jeder Pfad bricht. Die Klang-Werkstatt baut nichts und bleibt draußen.
// Ein Fund ist Code (Kommentare geschwärzt), der
// EINE Melder `_bruchMelden` (STOFF_MELDER) ist laut, wenn er nur ERROR meldet und jeder Pfad meldet oder zählt — die Fänge
// des Loops rufen ihn über `_loopErrorBoundary` und brauchen keinen Zweig; ein catch an einem Namen misst, was der Name
// bindet; ein `.then`-Glied, das den gelieferten Wert prüft und ohne Wert zurückkehrt, ist ein Fang (für eine Kette aus
// einer Methode des Stamms spricht die Methode).
// Ein Bau, der in einer Schleife auf die Uhr wartet, geht nach dem Deckel mit halben Daten weiter — er wartet auf das
// EREIGNIS (das Buch: `buchDa`, `_foundryIngestBook` erfüllt es).
const OHNE_SEITE =
    "ohne Seite (kein document: der Node-Prüfstand) gibt es keinen Atlas und kein Bild — mit Seite liefert " +
    "`_ensureFoliageClusterAtlas` den Atlas oder bricht (KERN-PFLICHT)";
const STOFF_ZWEIGE = [
    {
        methode: "_blattAtlasProbe",
        art: "Null-Knoten",
        anker: "gibt null",
        grund: OHNE_SEITE,
        bild: "der Laub-, Schatten- und Blatt-Karten-Stoff lesen den Atlas; gate:pflanzen-nah (F) misst seine Fracht am Bild",
    },
    {
        methode: "_foundryTreeMaterial",
        art: "Null-Knoten",
        anker: "atl = this._blattAtlasProbe",
        grund: OHNE_SEITE,
        bild: "der Laub-Stoff (foliageTex) schneidet die Blattform aus dem Atlas; gate:pflanzen-nah (F)",
    },
    {
        methode: "_foundryTreeMaterial",
        art: "Null-Knoten",
        anker: "atl = this._blattAtlasProbe",
        grund: OHNE_SEITE,
        bild: "der Schatten-Stoff des Laubs wirft max(aDeckt, Atlas-Alpha) — die Blattform im Schatten; gate:pflanzen-nah (F)",
    },
    {
        methode: "_buildPbrNodeMaterial",
        art: "Null-Knoten",
        anker: "_atl = this._blattAtlasProbe",
        grund: OHNE_SEITE,
        bild: "die Blatt-Karte schneidet Alpha und Farbe aus dem Atlas (der EINE Leser); gate:pflanzen-nah (F)",
    },
    // (der Fang des Sandbox-Wegs in `_getVoxelWorker` fiel mit w28-faden-quelle: jeder Faden entsteht aus der EINEN Quelle des
    // Wirts, `_fadenQuelle` — ein Start, der wirft, bricht beim Namen über den Melder)
];
// DER EINE MELDER (Nachbesserung 3): `_bruchMelden` meldet jede NEUE Bruch-Meldung sofort ERROR und dieselbe wieder mit ihrem
// Zähler höchstens alle 2 s (`_stoffBruch` und die Fehler-Grenze des Loops `_loopErrorBoundary` melden über ihn; der Loop
// zeichnet nach einem Frame-Fehler weiter, playtest V18.278 loopSurvivesThrow · errorCounted). Die Wand misst ihn am Code
// (DER MELDER in stoffFaenge): fehlt er, meldet er INFO/WARN oder still, ist er rot — und mit ihm jeder Fang, der ihn ruft.
const STOFF_MELDER = ["_bruchMelden"];
// DER RENDER-BAU (K22 Nachbesserung): was ein try VERSUCHT (sein Block, bei `promise.catch` die Kette davor), nie was sein
// catch sagt — ein Schnitt im catch darf die Wand nie verlassen (bis hierher entschied der Rumpf-Text der Methode, und
// der Schnitt, der `!THREE.TSL` aus `_membranBauFor` nahm, nahm die Methode aus der Wand). Ein Block baut den
// Render-Graphen, wenn er (oder ein Bauer, den er ruft, oder dessen Bauer — zwei Ruf-Glieder; tiefer liegt die
// Spiel-Logik) TSL liest, ein Render-Objekt baut (RENDER_KLASSE, gleich aus welchem Namensraum: `THREE`, `T = THREE`),
// eine Render-Quelle hochlädt (`needsUpdate = true`) oder den Graphen LÄUFT: r184 baut Post-Kette, Szenen-Pass und jede
// Pipeline erst beim ersten render() (Vendor: PostProcessing.render → _update → _quadMesh.render) — der Fang um den Lauf
// fängt den Bau. Die GEOMETRIE gehört dazu (Prüfer K22-3): ein Stoff liest ihre Attribute (`attribute("aLodLevel")`), und
// fehlt ein Attribut, liest r184 still 0 — der catch um die Stufen-Stempel aLodLevel · aH0 · aH0L in `_foundryBuildGroup`
// ließ den Baum ungemaskt doppelt mit seiner Karte stehen, und die Wand sah ihn nicht (sie zählte weder BufferAttribute noch
// setAttribute als Bau). Ein Attribut, eine Geometrie, ein Schreiben in eine Geometrie (`geo.setAttribute`, `setIndex`,
// `addGroup` an einem Träger namens …geo…) baut den Render-Graphen.
const RENDER_KLASSE =
    /^(\w*(Material|Texture|RenderTarget|Node|BufferAttribute|Geometry)|Mesh|InstancedMesh|BatchedMesh|SkinnedMesh|Line|LineSegments|LineLoop|Points|Sprite|PostProcessing|RenderPipeline|WebGPURenderer|QuadMesh)$/;
const RENDER_LAUF = /^(render|renderAsync|compile|compileAsync)$/;
const RENDER_TRAEGER = /renderer|^pp$|postProcessing|pipeline/i;
const GEO_SCHREIBEN = /^(setAttribute|setIndex|addGroup|setDrawRange|computeVertexNormals)$/;
const GEO_TRAEGER = /geo/i;
// DER GLIED-RUF: `e` ruft ein Glied mit festem Namen (`objekt.name(…)`, nicht berechnet) — `name` ein Wort, ein Muster
// oder null (jeder Name), `dies`: das Objekt ist `this`. Die EINE Prüfung, die bis hier jede Fang-Regel selbst ausschrieb.
// DER GLIED-NAME: `k` ist ein festes Glied (`objekt.name`, nicht berechnet) → sein Name, sonst null — die Glied-Prüfung, die
// bis w6-baecker jede Fang-Regel (Träger, TSL, Bau, needsUpdate, onmessage, Fehler-Hörer, …) selbst ausschrieb.
const gliedName = (k) => (k && k.type === "MemberExpression" && !k.computed ? k.property.name : null);
const gliedRuf = (e, name, dies) =>
    e.type === "CallExpression" &&
    e.callee.type === "MemberExpression" &&
    !e.callee.computed &&
    (!dies || e.callee.object.type === "ThisExpression") &&
    (name == null || (name.test ? name.test(e.callee.property.name) : e.callee.property.name === name));
// DER NAME EINES KNOTENS: ein Bezeichner (`geo`) oder sein letztes Glied (`this.geo`), sonst ""
const knotenName = (k) => (k.type === "Identifier" ? k.name : gliedName(k) || "");
function stoffFaenge(srcRoh, zweige = STOFF_ZWEIGE) {
    const acorn = require("acorn");
    const kommentare = [];
    const ast = acorn.parse(srcRoh, {
        ecmaVersion: "latest",
        sourceType: "script",
        locations: true,
        onComment: (_block, _text, start, end) => kommentare.push({ start, end }),
    });
    const gehe = (n, f, eltern = null) => {
        f(n, eltern);
        kinder(n, (c) => gehe(c, f, n));
    };
    // ein Promise-Fang: `….catch((e) => …)` — sein Rückruf ist ein catch, die Kette davor sein Block
    const istPromiseFang = (n) =>
        gliedRuf(n, "catch") && n.arguments.length >= 1 && /Function/.test(n.arguments[0].type);
    // AUFGESCHOBEN läuft, was der Versuch nur ablegt: eine Funktion als Wert eines Objekts (`{ render: () => … }`), an ein
    // Glied gehängt (`el.onclick = () => …`) oder einem Zeitgeber/Hörer übergeben (rAF, setTimeout, addEventListener …) —
    // sie läuft nach dem Versuch, ihr Fehler erreicht seinen catch nie (die Hülle lief über die UI-Räume vom Chat in die
    // Kreatur-Aura). Eine Funktion als Argument (forEach, map, then …) oder in einer Variable läuft im Versuch.
    const ZEITGEBER =
        /^(setTimeout|setInterval|requestAnimationFrame|requestIdleCallback|queueMicrotask|addEventListener|on|once)$/;
    const aufgeschoben = (c, el) => {
        if (!/Function/.test(c.type) || !el) return false;
        if (el.type === "Property" && el.value === c) return true;
        if (el.type === "MethodDefinition" || el.type === "PropertyDefinition") return true;
        if (el.type === "AssignmentExpression" && el.right === c && el.left.type === "MemberExpression") return true;
        if ((el.type === "CallExpression" || el.type === "NewExpression") && el.arguments.includes(c))
            return ZEITGEBER.test(knotenName(el.callee));
        return false;
    };
    // der Versuch ohne seine Fänge: catch-Rümpfe und Promise-Rückrufe zählen nie zum Bau, Aufgeschobenes läuft nicht in ihm
    const geheVersuch = (n, f) => {
        f(n);
        if (n.type === "CatchClause") return;
        if (istPromiseFang(n)) return geheVersuch(n.callee.object, f);
        kinder(n, (c) => {
            if (!aufgeschoben(c, n)) geheVersuch(c, f);
        });
    };
    // der Text eines Funds ist CODE: Kommentare sind geschwärzt (Nachbesserung 3 — ein Zweig, dessen Anker ein Kommentar
    // war, hielt einen leeren catch grün, solange der Kommentar stand)
    const stuecke = [];
    let bis = 0;
    for (const c of kommentare) {
        stuecke.push(srcRoh.slice(bis, c.start), " ".repeat(c.end - c.start));
        bis = c.end;
    }
    stuecke.push(srcRoh.slice(bis));
    const code = stuecke.join("");
    const kurz = (n) => code.slice(n.start, n.end).replace(/\s+/g, " ").trim().slice(0, 90);
    const funde = [];
    const fund = (art, methode, n, was) => funde.push({ art, methode, zeile: n.loc.start.line, was });
    const istThreeTsl = (e) =>
        !!e &&
        e.type === "MemberExpression" &&
        !e.computed &&
        e.object.type === "Identifier" &&
        e.object.name === "THREE" &&
        e.property.name === "TSL";
    // ein Ausdruck, der TSL ist: ein Name von TSL der Methode (`al`) oder THREE.TSL
    const ausAl = (al, e) => !!e && ((e.type === "Identifier" && al.has(e.name)) || istThreeTsl(e));
    const ausTsl = (e) =>
        !!e &&
        (istThreeTsl(e) ||
            (e.type === "MemberExpression" && !e.computed && e.property.name === "TSL") ||
            (e.type === "LogicalExpression" && ausTsl(e.right)) ||
            (e.type === "ConditionalExpression" && ausTsl(e.consequent)));
    const methoden = [];
    gehe(ast, (n) => {
        if (n.type === "MethodDefinition" && n.key && n.value) methoden.push(n);
    });
    const nameVon = (m) => m.key.name || m.key.value;
    const tslApi = (name, rumpf) =>
        new RegExp(
            `\\b${name}\\.(float|vec[234]|uniform|attribute|mix|fract|positionWorld|positionLocal|screenCoordinate|texture)\\b`
        ).test(rumpf);
    // je Methode: die Namen von TSL (`T`, `_T`, `TSL` …) und die Glieder, die aus TSL gezogen sind (`const { pass } = TSL`,
    // `const f = T.fwidth`) — ein Glied als Wahrheitswert ist eine Frage an den Vendor
    const aliase = (m) => {
        const al = new Set();
        const gl = new Set();
        const rumpf = srcRoh.slice(m.value.start, m.value.end);
        for (const p of m.value.params)
            if (p.type === "Identifier" && /^(T|TSL|_T)$/.test(p.name) && tslApi(p.name, rumpf)) al.add(p.name);
        gehe(m.value, (n) => {
            if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && ausTsl(n.init)) al.add(n.id.name);
            if (n.type === "VariableDeclarator" && n.id.type === "ObjectPattern" && n.init)
                for (const p of n.id.properties)
                    if (p.key && p.key.name === "TSL" && p.value && p.value.type === "Identifier") al.add(p.value.name);
        });
        gehe(m.value, (n) => {
            if (n.type !== "VariableDeclarator" || !n.init) return;
            if (n.id.type === "ObjectPattern" && ausAl(al, n.init))
                for (const p of n.id.properties) if (p.value && p.value.type === "Identifier") gl.add(p.value.name);
            if (
                n.id.type === "Identifier" &&
                n.init.type === "MemberExpression" &&
                !n.init.computed &&
                ausAl(al, n.init.object) &&
                n.init.property.name !== "TSL"
            )
                gl.add(n.id.name);
        });
        return { al, gl };
    };
    const name2al = new Map();
    for (const m of methoden) name2al.set(m, aliase(m));
    // (Render-Bau) der direkte Bau: TSL, ein Render-Objekt, ein Hochladen, ein Render-Lauf
    const baut = (n, { al, gl }) => {
        let hit = null;
        geheVersuch(n, (e) => {
            if (hit) return;
            if (istThreeTsl(e)) hit = "liest THREE.TSL";
            else if (gliedName(e) && e.object.type === "Identifier" && al.has(e.object.name))
                hit = "liest TSL (" + e.object.name + ")";
            else if (e.type === "CallExpression" && e.callee.type === "Identifier" && gl.has(e.callee.name))
                hit = "ruft das TSL-Glied " + e.callee.name;
            else if (
                e.type === "NewExpression" &&
                RENDER_KLASSE.test(gliedName(e.callee)) &&
                e.callee.object.type === "Identifier"
            )
                hit = "baut " + e.callee.property.name;
            else if (e.type === "AssignmentExpression" && gliedName(e.left) === "needsUpdate")
                hit = "lädt hoch (needsUpdate)";
            else if (gliedRuf(e, GEO_SCHREIBEN) && GEO_TRAEGER.test(knotenName(e.callee.object)))
                hit = "schreibt die Geometrie (" + e.callee.property.name + ")";
            else if (gliedRuf(e, "postMessage") && /worker/i.test(knotenName(e.callee.object)))
                hit = "schickt dem Faden einen Bau-Auftrag (postMessage)";
            else if (gliedRuf(e, RENDER_LAUF)) {
                const t = knotenName(e.callee.object);
                if (RENDER_TRAEGER.test(t)) hit = "läuft den Render-Graphen (" + t + "." + e.callee.property.name + ")";
            }
        });
        return hit;
    };
    const ruft = (n) => {
        const s = new Set();
        geheVersuch(n, (e) => {
            if (gliedRuf(e, null, true)) s.add(e.callee.property.name);
        });
        return s;
    };
    // DIE HÜLLE: jede Methode, die den Render-Graphen baut — direkt oder über JEDES Ruf-Glied (Fixpunkt, keine Tiefe:
    // bis zur Nachbesserung 2 endete sie nach zwei Gliedern, und ein Bauer drei Glieder tief ließ den Fang still).
    // DER STUDIO-FADEN: wer einen Worker startet, dessen Antwort (`onmessage`) einen Bauer ruft, baut den Render-Graphen
    // mit — der Faden ist seine Quelle (die Foundry: ohne Faden kein Studio-Mesh). Sein Hörer läuft aufgeschoben, darum
    // zählt er nur über den Start im Versuch.
    const startetFaden = (n) => {
        let ja = false;
        geheVersuch(n, (e) => {
            if (e.type === "NewExpression" && e.callee.type === "Identifier" && e.callee.name === "Worker") ja = true;
        });
        return ja;
    };
    const fadenRufe = (n) => {
        const s = new Set();
        if (!startetFaden(n)) return s;
        gehe(n, (e) => {
            if (e.type === "AssignmentExpression" && gliedName(e.left) === "onmessage" && /Function/.test(e.right.type))
                gehe(e.right, (c) => {
                    if (gliedRuf(c, null, true)) s.add(c.callee.property.name);
                });
        });
        return s;
    };
    const renderBauer = new Map(); // Methode → { was, ueber, faden } (ueber: das gerufene Glied, null = direkt)
    const rufe = new Map();
    const faeden = new Map();
    for (const m of methoden) {
        const n = nameVon(m);
        const h = baut(m.value, name2al.get(m));
        if (h && !renderBauer.has(n)) renderBauer.set(n, { was: h, ueber: null });
        const s = rufe.get(n) || new Set();
        for (const x of ruft(m.value)) s.add(x);
        rufe.set(n, s);
        const fr = fadenRufe(m.value);
        if (fr.size) faeden.set(n, fr);
    }
    for (let neu = true; neu;) {
        neu = false;
        for (const [n, xs] of rufe) {
            if (renderBauer.has(n)) continue;
            let x = [...xs].find((y) => renderBauer.has(y));
            let faden = false;
            if (!x && faeden.has(n)) {
                x = [...faeden.get(n)].find((y) => renderBauer.has(y));
                faden = !!x;
            }
            if (x) {
                renderBauer.set(n, { was: null, ueber: x, faden });
                neu = true;
            }
        }
    }
    // die Kette bis zum Bau, beim Namen: `ruft A → B → C (baut Mesh)`, ein Faden als `A ⇢ B`
    const kette = (x) => {
        let t = "ruft " + x;
        let b = renderBauer.get(x);
        for (let i = 0; b?.ueber && i < 24; i++) {
            t += (b.faden ? " ⇢ (Studio-Faden) " : " → ") + b.ueber;
            b = renderBauer.get(b.ueber);
        }
        return t + " (" + (b ? b.was : "?") + ")";
    };
    // die Fehler-Hörer je Studio-Faden einer Methode: { w, art, fn, ort, kette } (fn null = der Faden hat keinen Hörer)
    const HOERER = /^(onerror|onmessageerror)$/;
    const fadenHoerer = (n) => {
        if (!startetFaden(n)) return [];
        const text = (e) => srcRoh.slice(e.start, e.end);
        const istWorker = (e) =>
            !!e && e.type === "NewExpression" && e.callee.type === "Identifier" && e.callee.name === "Worker";
        const faeden = new Map(); // Name des Fadens → { ort, rufe, hoerer }
        gehe(n, (e) => {
            if (e.type === "VariableDeclarator" && e.id.type === "Identifier" && istWorker(e.init))
                faeden.set(e.id.name, { ort: e.init, rufe: new Set(), hoerer: [] });
            else if (e.type === "AssignmentExpression" && istWorker(e.right) && !faeden.has(text(e.left)))
                faeden.set(text(e.left), { ort: e.right, rufe: new Set(), hoerer: [] });
        });
        gehe(n, (e) => {
            let ziel = null;
            let fn = null;
            let art = null;
            if (e.type === "AssignmentExpression" && gliedName(e.left) && /Function/.test(e.right.type)) {
                ziel = text(e.left.object);
                fn = e.right;
                art = e.left.property.name;
            } else if (
                gliedRuf(e, "addEventListener") &&
                e.arguments.length >= 2 &&
                e.arguments[0].type === "Literal" &&
                /Function/.test(e.arguments[1].type)
            ) {
                ziel = text(e.callee.object);
                fn = e.arguments[1];
                art = e.arguments[0].value === "message" ? "onmessage" : "on" + e.arguments[0].value;
            }
            const f = ziel && faeden.get(ziel);
            if (!f) return;
            if (art === "onmessage")
                gehe(fn, (c) => {
                    if (gliedRuf(c, null, true)) f.rufe.add(c.callee.property.name);
                });
            else if (HOERER.test(art)) f.hoerer.push({ art, fn });
        });
        return [...faeden].map(([w, f]) => Object.assign({ w }, f));
    };
    // die Studio-Fäden des Stamms: ein Faden, dessen Antwort einen Bauer ruft, oder dessen Antwort im LESER eines
    // Studio-Fadens landet (der Bäcker liefert seine Karte über `_foundryAntwort` wie die Foundry ihr Mesh — die Antwort
    // erfüllt das Versprechen, das ein Bauer hält); Fixpunkt. Die Klang-Werkstatt bleibt draußen (ihre Antwort baut nichts).
    const studioFaeden = [];
    {
        const alle = [];
        for (const m of methoden) for (const f of fadenHoerer(m.value)) alle.push(Object.assign({ m }, f));
        const leser = new Map(); // Methode → der Studio-Faden, dessen Antwort sie liest
        for (let neu = true; neu;) {
            neu = false;
            for (const f of alle) {
                if (f.kette) continue;
                const x = [...f.rufe].find((y) => renderBauer.has(y));
                const l = x ? null : [...f.rufe].find((y) => leser.has(y));
                if (!x && !l) continue;
                f.kette = x
                    ? "(seine Antwort " + kette(x) + ")"
                    : `(seine Antwort ruft ${l}, den Leser des Studio-Fadens ${leser.get(l)})`;
                for (const y of f.rufe) if (!leser.has(y)) leser.set(y, `${f.w} in ${nameVon(f.m)}`);
                studioFaeden.push(f);
                neu = true;
            }
        }
    }
    // Ein Versuch, der NUR den Faden startet (`worker = new Worker(…)`, sein Hörer hängt danach außerhalb des Versuchs), baut
    // mit, wenn seine Methode baut (Prüfer K22-3: der Sandbox-Fang des Voxel-Fadens gab still null, und der Haupt-Thread
    // baute jeden Chunk selbst; die Klang-Werkstatt baut nichts und bleibt draußen).
    const renderBau = (block, a, methode) => {
        const h = baut(block, a);
        if (h) return h;
        for (const x of ruft(block)) if (renderBauer.has(x)) return kette(x);
        for (const x of fadenRufe(block))
            if (renderBauer.has(x)) return "startet den Studio-Faden, seine Antwort " + kette(x);
        if (startetFaden(block) && renderBauer.has(methode)) {
            const b = renderBauer.get(methode);
            return "startet den Faden der bauenden Methode " + methode + " (" + (b.was || kette(b.ueber)) + ")";
        }
        return null;
    };
    // LAUT ist ein Fang, dessen JEDER Pfad bricht (Nachbesserung 2: bis hierher reichte EIN lauter Satz irgendwo im Rumpf —
    // ein `return null` davor, ein toter Bruch nach `return`, ein Helfer, der nur bedingt wirft, blieben grün). Gezählt wird
    // je Pfad durch den Rumpf, in seiner Reihenfolge: ein Wurf, ein ERROR beim Namen (`this.log(…, "ERROR")` oder ein
    // Bruch-Helfer: eine Methode, deren JEDER Pfad bricht — `_stoffBruch`, `_blendeBruch`, `logError` …), eine BEGRENZTE
    // Wiederholung (der Auftrag kehrt in seine Schlange zurück, und der andere Zweig bricht), oder das Weiterreichen eines
    // Bruchs, der schon gemeldet ist (`if (e.stoff === true) return e`). Still ist jeder Pfad, der den Rumpf verlässt
    // (return · break · continue) oder an seinem Ende ankommt, ehe er brach.
    const flach = (n, f) => {
        f(n);
        kinder(n, (c) => {
            if (!/Function/.test(c.type)) flach(c, f);
        });
    };
    const istLog = (e) => gliedRuf(e, "log", true);
    const istErrorLog = (e) =>
        istLog(e) &&
        e.arguments.length >= 2 &&
        e.arguments[1].type === "Literal" &&
        e.arguments[1].value === "ERROR";
    const bruchHelfer = new Set();
    // DER MELDER (Nachbesserung 3): ein Melder in STOFF_MELDER (`_bruchMelden`) meldet einen Bruch, der jeden Frame
    // wiederkommt, nicht jeden Frame — er ist laut, wenn JEDER `this.log` in ihm ERROR meldet, mindestens einer steht, und
    // jeder Pfad durch ihn ERROR meldet oder den Zähler der Meldung erhöht (`e.n++`: ihr Zähler trägt die nächste Meldung).
    // Bis hierher hielt ein Zweig mit einem KOMMENTAR als Anker die Fänge des Loops grün, und die Drossel selbst durfte INFO
    // melden.
    let zaehltMit = false;
    const istZaehler = (e) =>
        e.type === "UpdateExpression" && e.operator === "++" && e.argument.type === "MemberExpression";
    const lautE = (e) =>
        !!e &&
        (istErrorLog(e) ||
            (e.type === "AwaitExpression" && lautE(e.argument)) ||
            (gliedRuf(e, null, true) && bruchHelfer.has(e.callee.property.name) && e.callee.property.name !== "log"));
    const istSchlangeZurueck = (e) =>
        gliedRuf(e, "push") &&
        /Queue|Schlange/.test(srcRoh.slice(e.callee.object.start, e.callee.object.end));
    const wiederholt = (s) =>
        !!s &&
        ((s.type === "ExpressionStatement" && istSchlangeZurueck(s.expression)) ||
            (s.type === "BlockStatement" && s.body.some(wiederholt)));
    // `if (v.stoff === true)` (oder `v && v.stoff === true`): v ist ein schon gemeldeter Bruch
    const bruchGeprueft = (test) => {
        const aus = new Set();
        gehe(test, (e) => {
            if (
                e.type === "BinaryExpression" &&
                e.operator === "===" &&
                e.right.type === "Literal" &&
                e.right.value === true &&
                gliedName(e.left) === "stoff" &&
                e.left.object.type === "Identifier"
            )
                aus.add(e.left.object.name);
        });
        return aus;
    };
    // die Ausgänge eines Satzes: L (brach) · F (fällt weiter, ungebrochen) · R (verlässt still: return) · B (break/continue)
    const L = "L",
        F = "F",
        R = "R",
        B = "B";
    const vereint = (...xs) => {
        const s = new Set();
        for (const x of xs) for (const y of x) s.add(y);
        return s;
    };
    const pfade = (s, gebrochen = new Set()) => {
        if (!s) return new Set([F]);
        switch (s.type) {
            case "ThrowStatement":
                return new Set([L]);
            case "ExpressionStatement":
                return new Set([lautE(s.expression) || (zaehltMit && istZaehler(s.expression)) ? L : F]);
            case "VariableDeclaration":
                return new Set([s.declarations.some((d) => lautE(d.init)) ? L : F]);
            case "ReturnStatement":
                return new Set([
                    lautE(s.argument) ||
                    (s.argument && s.argument.type === "Identifier" && gebrochen.has(s.argument.name))
                        ? L
                        : R,
                ]);
            case "BreakStatement":
            case "ContinueStatement":
                return new Set([B]);
            case "BlockStatement": {
                let jetzt = new Set([F]);
                for (const x of s.body) {
                    if (!jetzt.has(F)) break; // was nach dem letzten Ausgang steht, ist tot
                    jetzt.delete(F);
                    jetzt = vereint(jetzt, pfade(x, gebrochen));
                }
                return jetzt;
            }
            case "IfStatement": {
                const g2 = vereint(gebrochen, bruchGeprueft(s.test));
                const a = pfade(s.consequent, g2);
                const b = s.alternate ? pfade(s.alternate, gebrochen) : new Set([F]);
                const nurL = (p) => p.size === 1 && p.has(L);
                if ((wiederholt(s.consequent) && nurL(b)) || (nurL(a) && wiederholt(s.alternate))) return new Set([L]);
                return vereint(a, b);
            }
            case "TryStatement": {
                const p = vereint(pfade(s.block, gebrochen), s.handler ? pfade(s.handler.body, gebrochen) : []);
                if (!s.finalizer) return p;
                const f = pfade(s.finalizer, gebrochen);
                return f.has(F) ? p : f;
            }
            case "ForStatement":
            case "ForInStatement":
            case "ForOfStatement":
            case "WhileStatement":
            case "DoWhileStatement": {
                // ein Lauf kann nullmal gehen; break/continue enden in ihm
                const p = pfade(s.body, gebrochen);
                p.delete(B);
                p.add(F);
                return p;
            }
            case "SwitchStatement": {
                const p = new Set([F]);
                for (const c of s.cases)
                    for (const y of pfade({ type: "BlockStatement", body: c.consequent }, gebrochen))
                        p.add(y === B ? F : y);
                return p;
            }
            case "LabeledStatement":
                return pfade(s.body, gebrochen);
            default:
                return new Set([F]);
        }
    };
    const bricht = (s) => {
        const p = pfade(s);
        return p.size === 1 && p.has(L);
    };
    // ein Bruch-Helfer ist KLEIN (≤ 12 Anweisungen, ein Melder, kein Bau) und JEDER seiner Pfade bricht
    const helferKandidat = [];
    for (const m of methoden) {
        let anw = 0;
        flach(m.value.body, (n) => {
            if (/Statement$|Declaration$/.test(n.type) && n.type !== "BlockStatement") anw++;
        });
        if (anw <= 12) helferKandidat.push(m);
    }
    // die Melder zuerst: jeder benannte Melder ist laut (ein Bruch-Helfer) oder ein Fund an seiner stillen Stelle
    const melderTot = [];
    for (const name of STOFF_MELDER) {
        const m = methoden.find((x) => nameVon(x) === name);
        if (!m) {
            melderTot.push({ methode: name, art: "Melder", anker: "die Methode fehlt" });
            continue;
        }
        const logs = [];
        flach(m.value.body, (n) => {
            if (istLog(n)) logs.push(n);
        });
        // DIE FRIST (Prüfer K22-3): ein Zähler ist nur laut, wenn eine Frist (setTimeout) ihn meldet — sonst blieb eine Folge,
        // die vor der nächsten Meldung endete, still. Jeder this.log der Frist meldet ERROR, mindestens einer steht.
        let zaehlt = null;
        const fristLogs = [];
        flach(m.value.body, (n) => {
            if (!zaehlt && istZaehler(n)) zaehlt = n;
            if (
                n.type === "CallExpression" &&
                n.callee.type === "Identifier" &&
                n.callee.name === "setTimeout" &&
                n.arguments.length &&
                /Function/.test(n.arguments[0].type)
            )
                gehe(n.arguments[0], (c) => {
                    if (istLog(c)) fristLogs.push(c);
                });
        });
        // still ist jeder this.log des Melders, der nicht ERROR meldet — auch in einer inneren Funktion (der Frist)
        const alleLogs = [];
        gehe(m.value.body, (n) => {
            if (istLog(n)) alleLogs.push(n);
        });
        const still = alleLogs.filter((n) => !istErrorLog(n));
        const fristFehlt = !!zaehlt && !fristLogs.some(istErrorLog);
        zaehltMit = true;
        const jederPfad = bricht(m.value.body);
        zaehltMit = false;
        if (logs.length && !still.length && jederPfad && !fristFehlt) {
            bruchHelfer.add(name);
            continue;
        }
        // je stille Stelle ein Fund an ihrer Zeile (eine stille Stelle verdeckt nie die nächste)
        if (!logs.length) fund("Fang", name, m, "der Melder meldet still: kein this.log");
        for (const s of still) fund("Fang", name, s, "der Melder meldet still: " + kurz(s));
        if (fristFehlt)
            fund(
                "Fang",
                name,
                zaehlt,
                "der Melder meldet still: der Zähler hat keine Frist, die ihn ERROR meldet (eine Folge, die vor der nächsten Meldung endet, bleibt still)"
            );
        if (logs.length && !still.length && !fristFehlt && !jederPfad)
            fund("Fang", name, m, "der Melder meldet still: ein Pfad meldet weder ERROR noch zählt er");
    }
    for (let neu = true; neu;) {
        neu = false;
        for (const m of helferKandidat) {
            if (bruchHelfer.has(nameVon(m))) continue;
            if (bricht(m.value.body)) {
                bruchHelfer.add(nameVon(m));
                neu = true;
            }
        }
    }
    const laut = (koerper) => (koerper.type === "BlockStatement" ? bricht(koerper) : lautE(koerper));
    // (d) die Knoten-Bauer: `const v = this._m(…)`, danach `if (v …) { x.…Node = … }` oder `x.…Node = v ? … : …`; in einem
    // Stoff jede Frage an das Ergebnis eines Stoff-Bauers (`if (_su)`, `!v`, `v?.x`)
    const stoffMethode = new Set();
    for (const m of methoden) {
        const { al } = name2al.get(m);
        if (al.size > 0 || /\bTHREE\.TSL\b/.test(srcRoh.slice(m.value.start, m.value.end))) stoffMethode.add(m);
    }
    const stoffName = new Set([...stoffMethode].map(nameVon));
    const wirft = (s) =>
        !!s &&
        (s.type === "ThrowStatement" ||
            (s.type === "BlockStatement" && s.body.some((x) => x.type === "ThrowStatement")));
    const bauer = new Map(); // name → [{ methode, zeile }]
    const wennKnoten = [];
    for (const m of methoden) {
        const vars = new Map();
        gehe(m.value, (n) => {
            if (
                n.type === "VariableDeclarator" &&
                n.id.type === "Identifier" &&
                n.init &&
                gliedRuf(n.init, null, true)
            )
                vars.set(n.id.name, n.init.callee.property.name);
        });
        if (!vars.size) continue;
        // gefragt ist der Knoten selbst (`if (v)`, `v ? … : …`, `v && …`), nie ein Glied seines Vertrags (`v.roughNode` trägt
        // der Bauer nur, wenn sein Auftrag es verlangt)
        const nennt = (test) => {
            const t = [];
            gehe(test, (e, el) => {
                if (
                    e.type === "Identifier" &&
                    vars.has(e.name) &&
                    !(el && el.type === "MemberExpression" && el.object === e && !el.optional)
                )
                    t.push(e.name);
            });
            return t;
        };
        const setztKnoten = (n) => /\.\w*Node\s*=(?!=)/.test(srcRoh.slice(n.start, n.end));
        const imStoff = stoffMethode.has(m);
        // jeder Bauer, dessen Ergebnis in einen `…Node` fließt, steht unter der Wand — auch ohne Wenn beim Aufrufer
        gehe(m.value, (n) => {
            if (
                n.type === "AssignmentExpression" &&
                n.left.type === "MemberExpression" &&
                /Node$/.test(n.left.property.name || "")
            )
                gehe(n.right, (e) => {
                    if (e.type === "Identifier" && vars.has(e.name) && !bauer.has(vars.get(e.name)))
                        bauer.set(vars.get(e.name), []);
                });
        });
        const gesehen = new Set();
        const lautGefragt = new Set();
        gehe(m.value, (n) => {
            if (n.type === "ThrowStatement") gehe(n, (c) => lautGefragt.add(c));
            if (n.type === "IfStatement" && wirft(n.consequent)) gehe(n.test, (c) => lautGefragt.add(c));
        });
        gehe(m.value, (n, eltern) => {
            let t = [];
            if (lautGefragt.has(n) || (n.type === "IfStatement" && wirft(n.consequent))) return;
            if (n.type === "IfStatement" && setztKnoten(n.consequent)) t = nennt(n.test);
            else if (
                n.type === "ConditionalExpression" &&
                eltern &&
                eltern.type === "AssignmentExpression" &&
                eltern.left.type === "MemberExpression" &&
                /Node$/.test(eltern.left.property.name || "")
            )
                t = nennt(n.test);
            else if (imStoff) {
                // im Stoff: jede Frage an das Ergebnis eines Stoff-Bauers
                let test = null;
                if (n.type === "IfStatement" || n.type === "ConditionalExpression") test = n.test;
                else if (n.type === "LogicalExpression") test = n.left;
                else if (n.type === "UnaryExpression" && n.operator === "!") test = n.argument;
                else if (n.type === "BinaryExpression" && /^[!=]==?$/.test(n.operator)) test = n;
                else if (n.type === "ChainExpression") test = n;
                if (test)
                    t = nennt(test).filter((v) => stoffName.has(vars.get(v)) && !gesehen.has(v + ":" + test.start));
                if (test) for (const v of t) gesehen.add(v + ":" + test.start);
            }
            for (const v of new Set(t)) {
                const b = vars.get(v);
                if (!bauer.has(b)) bauer.set(b, []);
                bauer.get(b).push({ methode: nameVon(m), zeile: n.loc.start.line });
                wennKnoten.push({
                    methode: nameVon(m),
                    n,
                    was: `${v} = this.${b}(…) setzt seinen Knoten nur unter Wenn`,
                });
            }
        });
    }
    // ein Knoten wird je Stelle einmal genannt (ein `if (!v)` ist ein Wenn, nicht zwei)
    const wennOrt = new Set();
    for (const w of wennKnoten) {
        const k = w.methode + ":" + w.n.loc.start.line + ":" + w.was;
        if (wennOrt.has(k)) continue;
        wennOrt.add(k);
        fund("Null-Knoten", w.methode, w.n, w.was);
    }
    for (const m of methoden) {
        const name = nameVon(m);
        const a = name2al.get(m);
        const { al, gl } = a;
        const stoff = stoffMethode.has(m);
        // (b) die Fehler-Variable — im ganzen Stamm
        gehe(m.value, (n) => {
            if (
                n.type === "AssignmentExpression" &&
                /^__\w*(Error|Fehler)/.test(gliedName(n.left)) &&
                n.left.object.type === "Identifier" &&
                n.left.object.name === "window"
            )
                fund("Fehler-Variable", name, n, `window.${n.left.property.name} (kein Spiel-Leser)`);
        });
        // (a) der Fang: im Stoff jeder catch, sonst jeder catch, dessen Versuch den Render-Graphen baut (try-Block,
        // bei `promise.catch` die Kette davor — hängt der catch an einem Namen, ist der Versuch, was der Name bindet:
        // `const rr = this._buehneRender(…); rr.catch(…)`, Nachbesserung 3)
        const bindung = new Map();
        gehe(m.value, (n) => {
            if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.init) bindung.set(n.id.name, n.init);
        });
        gehe(m.value, (n) => {
            let koerper = null;
            let versuch = null;
            let ort = null;
            if (n.type === "TryStatement" && n.handler) {
                koerper = n.handler.body;
                versuch = n.block;
                ort = n.handler;
            } else if (istPromiseFang(n)) {
                koerper = n.arguments[0].body;
                versuch = n.callee.object;
                if (versuch.type === "Identifier" && bindung.has(versuch.name)) versuch = bindung.get(versuch.name);
                ort = n.arguments[0];
            } else return;
            const bau = stoff ? "im Stoff" : renderBau(versuch, a, name);
            if (bau && !laut(koerper)) fund("Fang", name, ort, `catch ${kurz(koerper)} — der Versuch ${bau}`);
            // der stille Ausstieg der Kette (Nachbesserung 3): ein `.then`-Glied eines bauenden Versuchs prüft den GELIEFERTEN
            // Wert und kehrt ohne Wert zurück (`if (!x) return;` · `return null;`) — die Kette endet erfüllt, kein Bau, kein
            // Bruch, der catch sieht nie etwas (das Kern-Manifest ohne Kern ließ die Foundry so still ungebootet). Für den
            // Wert spricht, wer ihn liefert: eine Kette aus einer Methode des Stamms (`this._x(…)`, auch in Promise.all)
            // meldet dort; geprüft werden Ketten aus fremder Quelle (fetch, ein Versprechen von außen).
            const glieder = [];
            let wurzel = istPromiseFang(n) ? n.callee.object : null;
            while (wurzel && gliedRuf(wurzel, /^(then|catch|finally)$/)) {
                if (wurzel.callee.property.name === "then") glieder.push(wurzel.arguments[0]);
                wurzel = wurzel.callee.object;
            }
            // die Antwort eines Fadens spricht nicht für sich (w28-faden-quelle): was der Faden der Quelle liefert
            // (`_quelleFrage`), kommt von außen wie ein fetch — die Kette prüft es selbst
            const stammRuf = (e) =>
                !!e &&
                e.type === "CallExpression" &&
                e.callee.type === "MemberExpression" &&
                e.callee.object.type === "ThisExpression" &&
                gliedName(e.callee) !== "_quelleFrage";
            const stammQuelle =
                stammRuf(wurzel) ||
                (wurzel &&
                    wurzel.type === "CallExpression" &&
                    wurzel.callee.type === "MemberExpression" &&
                    wurzel.callee.object.type === "Identifier" &&
                    wurzel.callee.object.name === "Promise" &&
                    wurzel.arguments[0] &&
                    wurzel.arguments[0].type === "ArrayExpression" &&
                    wurzel.arguments[0].elements.some(stammRuf));
            if (bau && !stammQuelle)
                for (const cb of glieder) {
                    if (!cb || !/Function/.test(cb.type) || cb.body.type !== "BlockStatement") continue;
                    const namen = new Set();
                    for (const p of cb.params) gehe(p, (x) => x.type === "Identifier" && namen.add(x.name));
                    // was aus dem Gelieferten abgeleitet ist, ist geliefert (`const manifest = JSON.parse(text)`)
                    flach(cb.body, (d) => {
                        if (d.type !== "VariableDeclarator" || !d.init) return;
                        let aus = false;
                        gehe(d.init, (x) => {
                            if (x.type === "Identifier" && namen.has(x.name)) aus = true;
                        });
                        if (aus) gehe(d.id, (x) => x.type === "Identifier" && namen.add(x.name));
                    });
                    const leer = (s) =>
                        !!s &&
                        ((s.type === "ReturnStatement" &&
                            (!s.argument || (s.argument.type === "Literal" && s.argument.value === null))) ||
                            (s.type === "BlockStatement" && s.body.length === 1 && leer(s.body[0])));
                    flach(cb.body, (s) => {
                        if (s.type !== "IfStatement" || !leer(s.consequent)) return;
                        let liest = false;
                        gehe(s.test, (x) => {
                            if (x.type === "Identifier" && namen.has(x.name)) liest = true;
                        });
                        if (liest) fund("Fang", name, s, `.then steigt still aus: ${kurz(s)} — der Versuch ${bau}`);
                    });
                }
        });
        // (a') DER HÖRER DES STUDIO-FADENS: der Fehler eines Fadens erreicht keinen catch — sein Fehler-Hörer (`onerror`,
        // `onmessageerror`, `addEventListener("error", …)`) IST sein Fang. Ein Faden, dessen Antwort einen Bauer ruft, trägt
        // einen Hörer, dessen jeder Pfad bricht; ohne Hörer fällt sein Bruch still (bis zur Nachbesserung 2 schwieg der
        // Bäcker-Hörer, und jede Karte wartete für immer in der Schlange).
        for (const f of studioFaeden) {
            if (f.m !== m) continue;
            if (!f.hoerer.length)
                fund("Fang", name, f.ort, `Hörer fehlt: der Studio-Faden ${f.w} ${f.kette} — sein Bruch fällt still`);
            for (const h of f.hoerer)
                if (!laut(h.fn.body))
                    fund("Fang", name, h.fn, `Hörer ${f.w}.${h.art} ${kurz(h.fn.body)} — der Studio-Faden ${f.kette}`);
        }
        // (a'') DER UHR-DECKEL (Nachbesserung 4): ein Bau, der in einer Schleife auf die Uhr wartet (`await new Promise((r) =>
        // setTimeout(r, …))`), geht nach dem Deckel mit dem weiter, was gerade da ist. Der Vorrat wartete 2 s auf das
        // Studio-Buch und wärmte danach ohne Rezepte (FOUNDRY WARM: fünf kritische Presets fehlen, der Wald am Dorf fiel je
        // nach Takt). Ein Bau wartet auf das EREIGNIS (ein Versprechen), nie auf die Uhr.
        if (renderBauer.has(name))
            gehe(m.value, (n) => {
                if (!/^(For|While|DoWhile)Statement$/.test(n.type)) return;
                let uhr = false;
                gehe(n.body, (x) => {
                    if (
                        x.type === "AwaitExpression" &&
                        x.argument &&
                        x.argument.type === "NewExpression" &&
                        x.argument.callee.type === "Identifier" &&
                        x.argument.callee.name === "Promise"
                    )
                        gehe(x.argument, (y) => {
                            if (
                                y.type === "CallExpression" &&
                                y.callee.type === "Identifier" &&
                                y.callee.name === "setTimeout"
                            )
                                uhr = true;
                        });
                });
                if (uhr) fund("Uhr-Deckel", name, n, `wartet in der Schleife auf die Uhr: ${kurz(n)} — ${kette(name)}`);
            });
        if (!stoff) continue;
        // (c) das Ausstattungs-Wenn: ein Glied von TSL als Wahrheitswert
        const glied = (e) => {
            if (!e) return false;
            if (e.type === "ChainExpression") return glied(e.expression);
            return (
                (e.type === "Identifier" && (al.has(e.name) || gl.has(e.name))) ||
                istThreeTsl(e) ||
                (e.type === "MemberExpression" &&
                    !e.computed &&
                    (ausAl(al, e.object) || (e.object.type === "Identifier" && gl.has(e.object.name))))
            );
        };
        // `wert`: der Ausdruck liefert seinen Wert (`opts.pos || T.positionLocal` — das letzte Glied ist ein Wert, keine
        // Frage); in einer Bedingung ist jedes Glied eine Frage.
        const glieder = (e, aus, wert) => {
            if (!e) return aus;
            if (e.type === "LogicalExpression") {
                glieder(e.left, aus, false);
                glieder(e.right, aus, wert);
            } else if (e.type === "UnaryExpression" && (e.operator === "!" || e.operator === "typeof"))
                glieder(e.argument, aus, false);
            else if (e.type === "BinaryExpression" && e.operator === "in") {
                if (glied(e.right)) aus.push(kurz(e));
            } else if (e.type === "BinaryExpression" && /^[!=]==?$/.test(e.operator)) {
                if (e.left.type === "UnaryExpression" && e.left.operator === "typeof")
                    glieder(e.left.argument, aus, false);
                else if ((glied(e.left) && nichts(e.right)) || (glied(e.right) && nichts(e.left))) aus.push(kurz(e));
            } else if (!wert && glied(e)) aus.push(kurz(e));
            return aus;
        };
        // eine Existenz-Frage vergleicht mit nichts (`T.x == null`, `T.x === undefined`)
        const nichts = (e) =>
            !!e && ((e.type === "Literal" && e.value === null) || (e.type === "Identifier" && e.name === "undefined"));
        // ein optionales Glied fragt still: `T.x?.(…)`, `T?.x`, `T.x?.y` — fehlt es, wird der Knoten undefined
        const optionalFrage = (e) => {
            const aus = [];
            gehe(e, (x) => {
                if (x.type === "MemberExpression" && x.optional && (glied(x.object) || ausAl(al, x.object)))
                    aus.push(kurz(x));
                else if (x.type === "CallExpression" && x.optional && glied(x.callee)) aus.push(kurz(x));
            });
            return aus;
        };
        // eine Frage, die laut bricht, fängt nicht: `if (!T) throw …` und alles im Wurf selbst
        const imWurf = new Set();
        gehe(m.value, (n) => {
            if (n.type === "ThrowStatement") gehe(n, (c) => imWurf.add(c));
        });
        const erledigt = new Set();
        gehe(m.value, (n, eltern) => {
            if (imWurf.has(n) || erledigt.has(n)) return;
            if (n.type === "IfStatement" && wirft(n.consequent)) {
                gehe(n.test, (c) => erledigt.add(c));
                return;
            }
            let test = null;
            let wert = false;
            let g = [];
            if (n.type === "IfStatement" || n.type === "ConditionalExpression") test = n.test;
            else if (
                n.type === "LogicalExpression" &&
                !(eltern && /^(LogicalExpression|UnaryExpression)$/.test(eltern.type)) &&
                !(
                    eltern &&
                    (eltern.type === "IfStatement" || eltern.type === "ConditionalExpression") &&
                    eltern.test === n
                )
            ) {
                test = n;
                wert = true;
            } else if (
                (n.type === "UnaryExpression" && (n.operator === "!" || n.operator === "typeof")) ||
                (n.type === "BinaryExpression" && (n.operator === "in" || /^[!=]==?$/.test(n.operator)))
            )
                test = n; // die Frage steht frei (`const has = !!T.x`, `"x" in T`)
            else if (n.type === "ChainExpression") g = optionalFrage(n);
            if (test) {
                g = glieder(test, [], wert).concat(optionalFrage(test));
                gehe(test, (c) => erledigt.add(c));
            }
            if (g.length)
                fund("Ausstattungs-Wenn", name, n, `fragt ${g.slice(0, 4).join(" · ")}${g.length > 4 ? " …" : ""}`);
        });
    }
    // (d) der Knoten-Bauer gibt null
    for (const m of methoden) {
        const name = nameVon(m);
        if (!bauer.has(name)) continue;
        flach(m.value.body, (n) => {
            if (
                n.type === "ReturnStatement" &&
                (!n.argument || (n.argument.type === "Literal" && n.argument.value === null))
            )
                fund(
                    "Null-Knoten",
                    name,
                    n,
                    `${name} gibt ${n.argument ? "null" : "nichts"} (sein Knoten fehlt still im Stoff)`
                );
        });
    }
    // die bewussten Zweige: je Zeile genau ein Fund (eine tote Zeile ist rot)
    const rest = [];
    const tot = [];
    for (const z of zweige) {
        const i = funde.findIndex((f) => f.methode === z.methode && f.art === z.art && f.was.includes(z.anker));
        if (i < 0) tot.push(z);
        else funde.splice(i, 1);
    }
    for (const f of funde) rest.push(f);
    return { funde: rest, tot: tot.concat(melderTot) };
}
function scanStoffWand(srcRoh, zweige = STOFF_ZWEIGE) {
    const { funde, tot } = stoffFaenge(srcRoh, zweige);
    return funde
        .map((f) => `Stoff-Wand: ${f.art} — Stamm-Zeile ${f.zeile} \`${f.methode}\` ${f.was}`)
        .concat(
            tot.map(
                (z) =>
                    `Stoff-Wand: tote Zeile in STOFF_ZWEIGE — \`${z.methode}\` ${z.art} „${z.anker}" fängt nichts mehr`
            )
        );
}

// DIE TOTEN MARKER (K22 Nachbesserung): ein Prüf-Skript, das `window.__…Error`/`…Fehler` liest, misst nur, solange jemand
// den Marker SCHREIBT (eine Zuweisung, die kein Rücksetzen ist, oder ein push). Der Stamm schreibt keinen mehr (Stoff-Wand
// (b)); ein Marker ohne Schreiber machte eine Prüfzeile vakuös (playtest Opsis S1 D2 · E2 · F3, W-G(b), V17.J, T2 und
// diag-chunk-seam lasen gefallene Marker — dort zählt jetzt der Stoff-Zeuge den Bruch).
function toteMarker(dateien) {
    const re = /window\.(__\w*(?:Error|Fehler)\w*)/g;
    const lebt = new Set();
    const lesen = [];
    for (const { datei, text } of dateien) {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(text))) {
            const nach = text.slice(m.index + m[0].length, m.index + m[0].length + 24);
            if (/^\s*=(?!=)\s*(?!null\b|undefined\b)/.test(nach) || /^\.push\(/.test(nach)) lebt.add(m[1]);
            else lesen.push({ datei, name: m[1], zeile: text.slice(0, m.index).split("\n").length });
        }
    }
    return lesen
        .filter((l) => !lebt.has(l.name))
        .map(
            (l) =>
                `Stoff-Wand: toter Fehler-Marker — ${l.datei}:${l.zeile} liest window.${l.name}, niemand schreibt ihn (die Prüfzeile misst nichts)`
        );
}
function markerDateien(root) {
    const out = [];
    for (const dir of ["scripts", path.join("scripts", "lib")])
        for (const f of fs.readdirSync(path.join(root, dir))) {
            if (!/\.c?js$/.test(f) || f === "diag-altlasten.cjs") continue;
            out.push({
                datei: path.join(dir, f).split(path.sep).join("/"),
                text: ausDatei(path.join(root, dir, f)),
            });
        }
    return out;
}

// DIE STUFEN-WAND: eine Bau-Stufe hat EINE Bedeutung, für das Labor (build(), Knopf L0/L1/L2) wie für
// die Welt (buildInstance). Die Abbildung Stufe → Rezept wohnt in `stufenRezept` (foundry-core); `__lod` schreiben nur
// buildInstance (die Stufe, roh, wie der Labor-Knopf) und emitTree (das Rezept für den Bau, danach zurück auf die Stufe),
// deriveParamsPlant reicht die rohe Stufe an das Gesetz `treeParams` (phyto-core), das sie über dieselbe Abbildung liest
//. Jede weitere Zuweisung an `__lod` im Kern ist eine zweite Bedeutung — rot mit Zeile; fehlt ein Anker, ist die
// Abbildung aus emitTree gewandert oder deriveParamsPlant reicht dem Gesetz eine andere als die rohe Stufe.
const STUFEN_ANKER = [
    "__lod = lod;",
    "__lod = sLod;",
    "__lod = stufenRezept(P.kind, stufe);",
    "__lod = stufe;",
    "treeParams({ api, delta, slim, trop, leaf }, SEED, __lod,",
];
function scanStufenWand(srcRoh) {
    const code = stripComments(srcRoh);
    const errs = [];
    for (const a of STUFEN_ANKER) {
        const n = code.split(a).length - 1;
        if (n !== 1) errs.push(`Stufen-Wand: \`${a}\` steht ${n}× in foundry-core (Soll 1)`);
    }
    for (const m of code.matchAll(/__lod\s*=(?!=)[^;\n]*;?/g)) {
        if (STUFEN_ANKER.includes(m[0])) continue;
        const zeile = code.slice(0, m.index).split("\n").length;
        errs.push(
            `Stufen-Wand: foundry-core.js:${zeile} \`${m[0]}\` gibt der Bau-Stufe eine zweite Bedeutung (stufenRezept)`
        );
    }
    return errs;
}

// DIE PORT-WAND (Integration W6): ein Gate, das einen Port von außen braucht, liest ihn aus EINER eigenen Variable (`<GATE>_PORT`);
// sonst lauscht es frei (`server.lausche(0)`; 29.10. fielen die festen Vorgaben der 55 Linsen ohne Station, die Linsen der Stationen
// tragen ihre bis zu ihrem nächsten Schnitt) — zwei Formen nebeneinander (die geteilte `DIAG_PORT` in 21 Gates, je-Gate-Variablen in den
// übrigen) waren ein Zwilling: eine Serie, die DIAG_PORT setzt, gab allen 21 denselben Port. Rot mit Datei.
// K-WANDUHR: kein Gate steht auf den Ports der Server des Schöpfers (4312, 4313) außer im ANSCHLUSS (die Werkzeuge an seiner
// offenen Welt; die Liste schrumpft nur) — der eigene Port ist welt-boot `eigenePorte`.
const ANSCHLUSS = ["scripts/werkbank.cjs", "scripts/omen-messfolge.cjs", "scripts/leuchtturm.cjs"];
const SCHOEPFER = [/\|\|\s*431[23]\b/, /(?:127\.0\.0\.1|localhost):431[23](?:\/index\.html|\/?["'`])/, /wss?:\/\/(?:127\.0\.0\.1|localhost):431[23]\b/];
function scanPortWand(dateien, anschluss = ANSCHLUSS) {
    const errs = [];
    for (const [name, src] of dateien) {
        const code = stripComments(src);
        if (/process\.env\.DIAG_PORT\b/.test(code))
            errs.push(`Port-Wand: ${name} liest DIAG_PORT — je Gate EINE Variable (<GATE>_PORT)`);
        const m = SCHOEPFER.map((re) => code.match(re)).find(Boolean);
        if (!m !== !anschluss.includes(name)) errs.push(`Port-Wand: ${name} ${m ? "steht auf " + m[0] : "steht im ANSCHLUSS ohne Port"}`);
    }
    return errs;
}
// DIE BOOT-WAND (Z2b-1): Server und Browser jeder Linse startet scripts/lib/welt-boot.cjs (statikServer · starteBrowser)
// — mit dem EINEN Fehler-Sammler, der jeden Seitenfehler, jeden Absturz und jedes console.error ROT mit
// Namen macht. Ein eigener Start (`puppeteer.launch(` · `http.createServer(` · ein `spawn` des save- oder
// signaling-servers, K-WANDUHR: der EINE ist `startProc`, am Ereignis; Kommentare und Texte zählen nicht) ist ROT mit
// Datei; die Rest-Liste nennt die noch nicht gezogenen und darf nur SCHRUMPFEN: eine Zeile, deren Datei nicht mehr
// selbst startet, ist ebenfalls ROT (streichen). Ein neuer Eintrag ist ein Vertrags-Akt im Commit.
const BOOT_REST = [
    // die Werkbank: ihr Steuer-Server ist der JSON-Kanal einer offenen Mess-Welt (kein Statik-Boot), ihre Seiten-Fehler sind das
    // Urteil der Wache der Mess-Folge (omen-messfolge `wachenUrteil`) — der Zug in den Fehler-Sammler schärft dieses Urteil
    // (console.error zählt dann mit) und braucht ein OMEN-ABAB der Mess-Folge, kein Gate
    "scripts/werkbank.cjs",
];
// Gezählt am AST (acorn): ein Aufruf puppeteer.launch(…) oder http.createServer(…) — Kommentare und Texte sind keine Knoten.
function eigenBoots(dateien) {
    const startet = (src) => {
        if (!/\b(?:launch|createServer|spawn)\b/.test(src)) return false;
        let ja = false;
        try {
            stammLib.wandere(stammLib.ast(src), (n) => {
                const c = n.callee || {};
                const [o, p] = [c.object && c.object.name, c.property && c.property.name];
                if ((o === "puppeteer" && p === "launch") || (o === "http" && p === "createServer")) ja = true;
                if (/spawn/.test(c.name || p) && /(?:save|signaling)-server\.js/.test(src.slice(n.start, n.end))) ja = true;
            });
        } catch {
            return /\bpuppeteer\s*\.\s*launch\s*\(|\bhttp\s*\.\s*createServer\s*\(/.test(stripComments(src));
        }
        return ja;
    };
    return dateien.filter(([name, src]) => name !== "scripts/lib/welt-boot.cjs" && startet(src)).map(([name]) => name);
}
function scanBootWand(dateien, rest = BOOT_REST) {
    const eigen = eigenBoots(dateien);
    const errs = [];
    for (const n of eigen)
        if (!rest.includes(n))
            errs.push(`Boot-Wand: ${n} startet Server/Browser selbst — nimm scripts/lib/welt-boot.cjs (statikServer · starteBrowser)`);
    for (const n of rest)
        if (!eigen.includes(n))
            errs.push(`Boot-Wand: ${n} steht auf der Rest-Liste, startet aber nicht mehr selbst — Zeile streichen (sie schrumpft nur)`);
    return errs;
}
// DIE REKURSIONS-WAND (boe-zeit f5851596: `const ergebnis = (a) => ergebnis(a);` brach `werkbank licht` still): ein Helfer, dessen ERSTE
// Tat der Ruf seiner selbst ist (Pfeil-Ausdruck, erste Anweisung, Methode über this), endet nie; ein Basisfall steht davor. Am AST, rot mit Datei:Zeile.
function scanRekursionsWand(dateien, errs = []) {
    const kern = (e) => (e && /^(Await|Chain)Expression$/.test(e.type) ? kern(e.argument || e.expression) : e);
    const erste = (f) => (f.body.type !== "BlockStatement" ? f.body : f.body.body[0] && (f.body.body[0].argument || f.body.body[0].expression));
    for (const [name, src] of dateien)
        stammLib.wandere(stammLib.ast(src), (n) => {
            const [fn, wer] = n.type === "VariableDeclarator" ? [n.init, n.id.name] : n.type === "FunctionDeclaration" ? [n, n.id.name] : n.type === "MethodDefinition" ? [n.value, "this." + n.key.name] : [];
            const c = fn && /Function/.test(fn.type) && kern(erste(fn));
            if (c && c.type === "CallExpression" && src.slice(c.callee.start, c.callee.end) === wer) errs.push(`Rekursions-Wand: ${name}:${src.slice(0, n.start).split("\n").length} \`${wer}\` ruft als erste Tat sich selbst — endet nie`);
        });
    return errs;
}
// DIE HÜLLEN-FORM-WAND (S3 haus, K08): der Wirt liest die Hülle eines Baus in der EINEN Form (N5: `{ stufe, teile }`,
// der Leser `_huelleVon`, fail-closed) — die Zahlen-Zeile `{ stufe, boxen }` fiel mit ee37daf7 als Wirts-Form (sie lebt nur
// im Gesetzbuch, fachwerk-core `huelleAusBoxen`). Die Probe `sockel` kam mit V18.538 und gab dem Wirt noch die alte Zeile —
// ein KERN-PFLICHT-Bruch, den erst playtest 2/3 der CI fand. Kein Wirts-Code (Stamm, Gates, Linsen) trägt `boxen` als
// Objekt-Schlüssel; Kommentare und Texte (die Kern-Ersetzungen von diag-haus-welt) zählen nicht. Rot mit Datei:Zeile.
function ohneTexte(src) {
    const code = stripComments(src);
    let out = "";
    let mode = "code";
    for (let i = 0; i < code.length; i++) {
        const c = code[i];
        if (mode === "code") {
            if (c === "'") mode = "sq";
            else if (c === '"') mode = "dq";
            else if (c === "`") mode = "tpl";
            out += c;
            continue;
        }
        if (c === "\\") {
            out += " " + (code[i + 1] === "\n" ? "\n" : " ");
            i++;
            continue;
        }
        if ((mode === "sq" && c === "'") || (mode === "dq" && c === '"') || (mode === "tpl" && c === "`")) {
            mode = "code";
            out += c;
            continue;
        }
        out += c === "\n" ? c : " ";
    }
    return out;
}
function scanHuellenFormWand(dateien) {
    const errs = [];
    const alt = /[{,]\s*boxen\s*:|[{,]\s*boxen\s*\}|\{\s*boxen\s*,/g;
    for (const [name, src] of dateien) {
        const code = ohneTexte(src);
        for (const m of code.matchAll(alt)) {
            const zeile = code.slice(0, m.index + m[0].indexOf("boxen")).split("\n").length;
            errs.push(
                `Hüllen-Form-Wand: ${name}:${zeile} gibt dem Wirt die alte Hüllen-Zeile (boxen) — die EINE Form trägt teile (N5, _huelleVon)`
            );
        }
    }
    return errs;
}
// DIE ORTS-WAND: eine Probe, die Spieler, Kamera oder Tier an ein Zahlen-Literal (x, z) setzt, trägt
// einen Ort der Welt, in der sie geschrieben wurde — die Landform des Kerns verschob ihn, und drei Gruppen der CI wurden rot
// (der Biss am Hang, der Baum im Haus, die Ankunft im Ursprung). Der Ort kommt aus der Welt (die nächste ebene Stelle, der
// nächste See, `_weltBetreten`), oder die Zeile ist als Bühnen-Station deklariert: `// BÜHNE: <Grund>` auf ihr oder in den
// zwei Zeilen darüber (der Grund sagt, warum der Ort nichts trägt — eigene Szene, Mechanik, nur der Abstand zählt).
// Gelesen wird der Code ohne Kommentare; rot mit Datei:Zeile.
// DIE KLASSE, nicht der Aufruf (Prüfung K16 Runde 2): der Ort reist selten als Literal IM Aufruf — er steht als Orts-
// Tabelle (`{ id: "ufer", x: -872, z: -1127 }`, kamera-laub), als Versatz-Liste (`[[-50, 60], [30, 0]]` um den Start,
// kampf-gefuehl), als Messort-Konstante (`const MESS = { x: -640, z: -410 }`, `o.mess || [-640, -410]`) und wird erst Zeilen
// später gesetzt. In einer Setz-Probe (die Datei setzt Spieler, Kamera oder Tier: `.position.set(`, `.position.x =`,
// `spawnCreatureAt(`) ist darum JEDES Orts-Paar aus Zahlen-Literalen rot — ein Objekt mit x und z, ein Paar als Wert,
// Vorgabe oder Glied einer Liste —, sobald es weiter als `ORT_NAH_M` vom Ursprung seines Bezugs zeigt (darunter liegt die
// Mechanik am gelesenen Ort: der Wolf 1,3 m vor dem Reh). Ein Bau-Ort (`spawnArchitecture`, `spawnSettlement`) trägt das
// Platz-Gesetz des Stamms und ist nicht gemeint. Der Messort der Band-Serie kommt aus EINER Quelle (spec/profiband/
// haushalt.json, `scripts/lib/messort.cjs`), nie als Abschrift.
const ORT_LIT = String.raw`-?\d+(?:\.\d+)?`;
const ORT_MITTE = String.raw`(?:[^,;()]|\((?:[^()]|\([^()]*\))*\))*?`;
const ORT_NAH_M = 20;
const ORTS_MUSTER = [
    new RegExp(
        String.raw`\b(?:playerMesh|pm|camera|cam|kam|kamera|character|tier|wolf|reh|creature|kreatur|phantom)\.position\.set\(\s*${ORT_LIT}\s*,${ORT_MITTE},\s*${ORT_LIT}\s*\)`,
        "g"
    ),
    new RegExp(String.raw`\bspawnCreatureAt\(\s*${ORT_LIT}\s*,${ORT_MITTE},\s*${ORT_LIT}\s*[,)]`, "g"),
    new RegExp(String.raw`\b(?:playerMesh|pm)\.position\.[xz]\s*=\s*${ORT_LIT}\s*;`, "g"),
];
const ORT_SENKE = /\.position\.(?:set\s*\(|[xz]\s*=(?!=))|\bspawnCreatureAt\s*\(/;
const ORT_BAU = /\b(?:spawnArchitecture|spawnSettlement|_spawnSettlementFromExport|materializePortalHall)\s*\(/;
const ORTS_PAARE = [
    // die Orts-Tabelle und die Messort-Konstante: ein Objekt mit x und z aus Literalen
    new RegExp(String.raw`\{[^{}]*?\bx\s*:\s*(${ORT_LIT})\s*,(?:[^{}]*?,)?\s*z\s*:\s*(${ORT_LIT})\s*[,}]`, "g"),
    // das Paar als Wert, Vorgabe oder Listen-Glied (die Versatz-Liste) — nur unter einem Orts-Namen (`ORT_NAME`): ein Paar
    // unter `hue`, `dolch` oder `SONNEN` ist ein Band, kein Ort
    new RegExp(String.raw`(?:[=:(,[]|\|\||\?\?)\s*\[\s*(${ORT_LIT})\s*,\s*(${ORT_LIT})\s*\]`, "g"),
];
// ein Orts-Name ist ein Wort-Glied (ganz, am Anfang vor einem Groß-Glied, oder ein Groß-Glied im camelCase): `ortR`, `mess`,
// `startOrte`, `MESS_ORT` — nie ein Teil (`SEEDS`, `sorted`); die Wasser-Wörter fehlen bewusst (in klang tragen `ufer` und
// `fluss` Frequenz-Bänder, die Orte des Wassers liefert `__wasserOrte`)
const ORT_WORT =
    "ort|orte|mess|messort|spieler|start|ziel|pos|anker|stelle|lichtung|hang|versatz|station|wiese|platz|kandidat|kandidaten";
const ORT_NAME = {
    test: (n) =>
        new RegExp(String.raw`^(?:${ORT_WORT})$`, "i").test(n) ||
        new RegExp(String.raw`^(?:${ORT_WORT})[A-Z0-9_]`).test(n) ||
        new RegExp(String.raw`^(?:${ORT_WORT.toUpperCase()})_`).test(n) ||
        new RegExp(
            String.raw`[a-z0-9](?:${ORT_WORT.replace(/(^|\|)(\w)/g, (_, a, b) => a + b.toUpperCase())})(?:[A-Z0-9_]|$)`
        ).test(n),
};
// der Name, unter dem ein Paar steht: der Schlüssel oder die Bindung direkt davor, im Listen-Glied die der Liste (die
// erste offene Klammer rückwärts), in der Vorgabe (`a.mess || [...]`) der linke Name
function ortsName(code, i) {
    let tiefe = 0;
    let j = i;
    const kopf = code.slice(Math.max(0, i - 80), i + 2);
    const direkt = /([A-Za-z_$][\w$]*)\s*(?:[:=]|\|\||\?\?)\s*\[?$/.exec(kopf.replace(/\s+$/, ""));
    if (direkt) return direkt[1];
    for (; j > 0 && i - j < 4000; j--) {
        const c = code[j];
        if (c === "]") tiefe++;
        else if (c === "[") {
            if (tiefe === 0) break;
            tiefe--;
        }
    }
    const m = /([A-Za-z_$][\w$]*)\s*[:=]\s*(?:\w+\s*\?\s*)?$/.exec(code.slice(Math.max(0, j - 80), j));
    return m ? m[1] : "";
}
// DIE ABSCHRIFT DES MESSORTS: der Platz eines Band-Orts ohne Anker und ohne eigene Welt (die Mess-Wiese, das
// Dorf) steht NUR im Haushalt (spec/profiband/haushalt.json, gelesen über scripts/lib/welt-orte.cjs `messort`) — und
// ein gefallener Platz nirgends mehr. Zwei Zahlen-Literale, die ihn nennen (x, dann z binnen 60 Zeichen, Code ohne
// Kommentare), sind eine Abschrift, gleich in welcher Form und ob die Datei setzt: `stelle(x, z)`, `umstellen(x, z)`,
// `const X = x, Z = z`, die Blick-Tabelle einer Linse. Ein Ort der Reise (`reise`, kultur-aus-klima) steht in SEINER Welt: sein
// Stand ist die Landung des Orts (gelaende-core `ortLandung`, 0, 0), ein Gesetz, kein Platz der Heimat — er nennt keine Abschrift.
const MESSORT_GEFALLEN = [[-900, -850]]; // die Mess-Wiese bis K55
// Ein Platz ist EIN Paar, gleich wie viele Orte auf ihm stehen (die Wiese und ihr gehobenes Auge `wiese-auge`).
function messortPaare() {
    const h = jsonLesen("spec/profiband/haushalt.json");
    const paare = h.messorte
        .filter((o) => !o.anker && !o.bank && !o.reise && Array.isArray(o.spieler))
        .map((o) => o.spieler)
        .concat(MESSORT_GEFALLEN);
    return [...new Map(paare.map((p) => [p.join("/"), p])).values()];
}
const zahlRe = (v) => String.raw`(?<![\w.])` + String(v).replace(/[.]/g, String.raw`\.`) + String.raw`(?![\d.])`;
function scanOrtsWand(dateien) {
    const errs = [];
    const abschrift = messortPaare().map((p) => ({ p, re: new RegExp(zahlRe(p[0]) + String.raw`[\s\S]{0,60}?` + zahlRe(p[1]), "g") }));
    for (const [name, src] of dateien) {
        if (name === "scripts/diag-altlasten.cjs") continue; // die Wand selbst trägt ihre Selbsttest-Sätze als Text
        const code = stripComments(src);
        const roh = src.split("\n");
        const zeilen = code.split("\n");
        const buehne = (zeile) => /\/\/\s*BÜHNE:\s*\S/.test(roh.slice(Math.max(0, zeile - 3), zeile).join("\n"));
        for (const { p, re } of abschrift)
            for (const m of code.matchAll(re)) {
                const zeile = code.slice(0, m.index).split("\n").length;
                if (buehne(zeile)) continue;
                errs.push(
                    `Orts-Wand: ${name}:${zeile} Abschrift des Messorts ${p.join("/")} (${m[0].replace(/\s+/g, " ").slice(0, 60)}) — der Ort kommt aus spec/profiband/haushalt.json (scripts/lib/welt-orte.cjs messort), oder die Zeile trägt // BÜHNE: <Grund>`
                );
            }
        for (const re of ORTS_MUSTER)
            for (const m of code.matchAll(re)) {
                const zeile = code.slice(0, m.index).split("\n").length;
                if (buehne(zeile)) continue;
                errs.push(
                    `Orts-Wand: ${name}:${zeile} setzt an ein Zahlen-Literal (${m[0].replace(/\s+/g, " ").slice(0, 60)}) — der Ort kommt aus der Welt, oder die Zeile trägt // BÜHNE: <Grund>`
                );
            }
        if (!ORT_SENKE.test(code)) continue;
        for (const re of ORTS_PAARE)
            for (const m of code.matchAll(re)) {
                if (Math.max(Math.abs(Number(m[1])), Math.abs(Number(m[2]))) < ORT_NAH_M) continue;
                if (re === ORTS_PAARE[1] && !ORT_NAME.test(ortsName(code, m.index))) continue;
                // die Zeile des Paars selbst (das Listen-Glied beginnt mit dem Komma der Zeile davor)
                const at = re === ORTS_PAARE[1] ? m.index + m[0].lastIndexOf("[") : m.index;
                const zeile = code.slice(0, at).split("\n").length;
                const vor = zeilen[zeile - 1].slice(0, at - code.lastIndexOf("\n", at - 1) - 1 + m[0].length);
                if (ORT_BAU.test(vor) || buehne(zeile)) continue;
                errs.push(
                    `Orts-Wand: ${name}:${zeile} trägt einen Ort als Zahlen-Paar (${m[0].replace(/\s+/g, " ").trim().slice(0, 60)}) in einer Setz-Probe — der Ort kommt aus der Welt, oder die Zeile trägt // BÜHNE: <Grund>`
                );
            }
    }
    return errs;
}
function wirtsDateien(root, files) {
    const gesehen = new Set();
    const aus = [];
    for (const f of files.concat(gateDateien(root).map(([n]) => path.join(root, n)))) {
        const n = path.relative(root, f).split(path.sep).join("/");
        if (gesehen.has(n)) continue;
        gesehen.add(n);
        aus.push([n, ausDatei(f)]);
    }
    return aus;
}
// die Kapitel des Playtests (scripts/playtest) — die Warte-Wand liest sie mit
function playtestDateien(root) {
    const d = "scripts/playtest";
    return fs.readdirSync(path.join(root, d)).filter((f) => /\.cjs$/.test(f)).map((f) => [`${d}/${f}`, ausDatei(path.join(root, d, f))]);
}
function gateDateien(root) {
    const aus = [];
    for (const d of ["scripts", "scripts/lib"])
        for (const f of fs.readdirSync(path.join(root, d)))
            if (/\.cjs$/.test(f)) aus.push([d + "/" + f, ausDatei(path.join(root, d, f))]);
    // die Teile der Werkbank (scripts/lib/werkbank-*.cjs, platz8 A24a) sind EINE Datei mit ihrem Eingang: jede Wand liest sie als scripts/werkbank.cjs
    const teil = ([n]) => /^scripts\/lib\/werkbank-[\w-]+\.cjs$/.test(n);
    const werk = aus.find(([n]) => n === "scripts/werkbank.cjs");
    if (werk) werk[1] += aus.filter(teil).map(([, s]) => "\n{\n" + s + "\n}\n").join(""); // je Teil ein Block: seine Namen bleiben seine
    return aus.filter((e) => !teil(e));
}

// DIE LINSEN TRAGEN DIE WAND MIT: eine Linse in scripts/lib ruft die Stamm-Methoden in der Seite — ein
// gefallener Name dort ist ein toter Aufruf, den erst ein Lauf findet (`werkbank fernwald` rief `_weltSeiteDirty` nach dem
// Abschied der Seiten-Ebene; vier weitere Reste älterer Abschiede lagen dort). Die Gates in scripts/ bleiben draußen: ihre
// Absenz-Proben tragen die gefallenen Namen als Suchtext.
function linsenDateien(root) {
    const d = path.join(root, "scripts", "lib");
    return fs
        .readdirSync(d)
        .filter((f) => /\.c?js$/.test(f) && !/^werkbank-[\w-]+\.cjs$/.test(f)) // die Teile der Werkbank sind keine Linsen (gateDateien)
        .map((f) => path.join(d, f));
}

// DIE BÄNDER RUFEN MIT (z363): ein Band des Läufers (scripts/playtest) ruft die Stamm-Methoden in der Seite am Realm `r` —
// nach w27-takt-streu riefen das Nah-Streu-Band und die Ernte-Probe `r._streuNahBereich(…)`, erst der volle Playtest im Zug
// fand es. Die Bänder tragen gefallene Namen auch als Suchtext ihrer Absenz-Proben, darum zählt dort nur der AUFRUF eines
// gefallenen Methoden-Namens am Realm. `ersatz` (Selbsttest): { datei: Text } statt der Platte.
function scanBandAufrufe(root, ersatz) {
    const ruf = new RegExp(String.raw`\br\s*\.\s*(${FORBIDDEN.map((z) => z.token).filter((t) => /^_\w+$/.test(t)).join("|")})\s*\(`, "g"); // prettier-ignore
    const texte = ersatz || Object.fromEntries(baender().map((f) => [f, ausDatei(path.join(root, f))]));
    return Object.entries(texte).flatMap(([f, t]) => {
        const code = stripComments(t);
        return [...code.matchAll(ruf)].map((m) => `${f}:${code.slice(0, m.index).split("\n").length} ruft r.${m[1]}() (fiel: ${FORBIDDEN.find((z) => z.token === m[1]).fiel})`); // prettier-ignore
    });
}

// DIE STAMM-LESER-WAND (Stamm-Zerlegung): der Name der Stamm-Datei steht als Lese-Ziel — ein String-
// Literal, das die Datei nennt („anazhRealm.js", „/anazhRealm.js", „http://…/anazhRealm.js", mit ?v=) — nur in
// scripts/lib/stamm.cjs. Jeder andere Leser liest den Stamm über die EINE Schnittstelle (stammLib.text · dateien · liefere
// · dateiMit · ort): ein Leser am Namen vorbei sähe nach dem Schnitt nur den Kern (vakuum-grün) oder bräche erst im
// Fenster. Kommentare und Meldungen („anazhRealm.js: … fehlt") dürfen den Namen tragen; gezählt wird je Literal-Token.
const STAMM_NAME_RX = new RegExp(
    "^(?:\\.{0,2}/|https?://[^/]*/)?" + stammLib.ALT.replace(/\./g, "\\.") + "(?:\\?[^\"'`]*)?$"
);
// Ausgenommen: die Schnittstelle selbst.
const STAMM_WERKZEUG = ["scripts/lib/stamm.cjs"];
function stammLeserDateien(root) {
    const aus = [];
    for (const f of fs.readdirSync(root)) if (/\.(?:c|m)?js$/.test(f) && !stammLib.istStammDatei(f)) aus.push(f);
    const geh = (d) => {
        for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
            const rel = d + "/" + e.name;
            if (e.isDirectory()) geh(rel);
            else if (/\.(?:c|m)?js$/.test(e.name) && !STAMM_WERKZEUG.includes(rel)) aus.push(rel);
        }
    };
    geh("scripts");
    return aus;
}
function scanStammLeser(root, ersatz = {}) {
    const acorn = require("acorn");
    const errs = [];
    const dateien = stammLeserDateien(root).concat(
        Object.keys(ersatz).filter((f) => !fs.existsSync(path.join(root, f)))
    );
    for (const rel of dateien) {
        const src = rel in ersatz ? ersatz[rel] : ausDatei(path.join(root, rel));
        // Vorfilter: der Name als Text oder als Regex-Quelle (anazhRealm\.js)
        if (!src.includes(stammLib.ALT) && !src.includes(stammLib.ALT.replace(".", "\\."))) continue;
        let toks = null;
        for (const sourceType of ["script", "module"])
            try {
                toks = [
                    ...acorn.tokenizer(src, {
                        ecmaVersion: "latest",
                        sourceType,
                        locations: true,
                        allowHashBang: true,
                        allowReturnOutsideFunction: true,
                    }),
                ];
                break;
            } catch {
                toks = null;
            }
        if (!toks) {
            errs.push(`Stamm-Leser-Wand: ${rel} ist für acorn unlesbar — die Wand sähe ihre Leser nicht`);
            continue;
        }
        for (const t of toks) {
            if (
                (t.type === acorn.tokTypes.string || t.type === acorn.tokTypes.template) &&
                STAMM_NAME_RX.test(String(t.value))
            )
                errs.push(
                    `Stamm-Leser-Wand: ${rel}:${t.loc.start.line} nennt ${JSON.stringify(t.value)} als Lese-Ziel — der Stamm ` +
                        `liest sich über scripts/lib/stamm.cjs (stammLib.text · dateien · liefere · dateiMit · ort)`
                );
            // ein Stapel-Leser (Rahmen „…/anazhRealm.js:12:5" im Error-Stack, in der Seite) sieht auch die Zonen-Dateien
            if (
                t.type === acorn.tokTypes.regexp &&
                t.value.pattern.includes("anazhRealm\\.js") &&
                !t.value.pattern.includes("stamm\\/")
            )
                errs.push(
                    `Stamm-Leser-Wand: ${rel}:${t.loc.start.line} liest Rahmen nur an /${t.value.pattern}/ — nach dem Schnitt ` +
                        `stehen sie in den Dateien unter stamm/ (das Muster trägt \`\\/stamm\\/[a-z0-9-]+\\.js\` mit)`
                );
        }
    }
    return errs;
}

function main() {
    const root = path.join(__dirname, "..");
    // AUGEN-GLUT-SCHNITT: foundry-core (der Ofen/Bäcker) steht mit in
    // der Wand — Phantom-Leser-Namen dürfen auch dort nicht nachwachsen. Der Welt-March im WGSL (feld-wgsl.js) fiel
    // mit K16 samt dem trilinearen Brick-March (feldTriAbtast/feldTriGrad; die Rückkehr-Wand ist die EINE).
    const files = [...STAMM, "voxel-worker.js", "index.html", "signaling-server.js", "foundry-core.js"]
        .map((f) => path.join(root, f))
        .concat(linsenDateien(root));

    if (SELBSTTEST) {
        // Die Instanz-Wand muss feuern: ein zweiter Bau am Chokepoint vorbei.
        const stamm = stammLib.text(root);
        const instanzFeuert =
            scanInstanzWand(stamm).length === 0 &&
            scanInstanzWand(stamm + "\nconst x = new THREE.InstancedMesh(g, m, 64);\n").length === 1 &&
            scanInstanzWand(stamm + "\nconst T = THREE;\nconst x = new T.InstancedMesh(g, m, 1);\n").length === 1;
        if (!instanzFeuert) {
            console.log("❌ SELBST-TEST: die Instanz-Wand feuert nicht (oder steht heute rot)");
            process.exit(1);
        }
        // Die Entsorgungs-Wand muss feuern — je Form ein Täter, jeder beim Namen (und ein Kommentar darf sie erzählen):
        //   A traverse-Schleife · B Kind-Schleife for…of mit direktem geometry.dispose() · C children.forEach ·
        //   D Zwischen-Variable · E reine Stoff-Schleife material.forEach · F for…of über die Stoff-Liste · G der Regel-
        //   Besitzer entsorgt einen Stoff (Stoffe nie) · H eine tote Zeile der Besitzer-Liste
        const taeter = (name, rumpf) =>
            stammLib.ersetze(stamm, null,
                "class AnazhRealm {\n",
                `class AnazhRealm {\n    // früher: o.geometry.dispose() in jeder Bühne\n    ${name}(o) {\n${rumpf}\n    }\n`
            );
        const regelAnker =
            "            if (node.geometry && !(node.userData && node.userData.sharedGeom)) this._queueDispose(node.geometry);";
        const formen = [
            ["A", taeter("_frostFormA", "        o.traverse((x) => x.geometry && this._queueDispose(x.geometry));"), /`_frostFormA` entsorgt Geometrie/],
            [
                "B",
                taeter("_frostFormB", "        for (const c of o.children) c.geometry.dispose();"),
                /`_frostFormB` entsorgt Geometrie/,
            ],
            [
                "C",
                taeter("_frostFormC", "        o.children.forEach((c) => this._queueDispose(c.geometry));"),
                /`_frostFormC` entsorgt Geometrie/,
            ],
            [
                "D",
                taeter("_frostFormD", "        const g = o.geometry;\n        g.dispose();"),
                /`_frostFormD` entsorgt Geometrie/,
            ],
            [
                "E",
                taeter("_frostFormE", "        o.material.forEach((m) => m.dispose());"),
                /`_frostFormE` entsorgt Stoff/,
            ],
            [
                "F",
                taeter(
                    "_frostFormF",
                    "        const ms = Array.isArray(o.material) ? o.material : [o.material];\n        for (const m of ms) m.dispose();"
                ),
                /`_frostFormF` entsorgt Stoff/,
            ],
            [
                "G",
                stamm.includes(regelAnker)
                    ? stammLib.ersetze(stamm, "_disposeSoulGroup",
                          regelAnker,
                          regelAnker + "\n            if (node.material) this._queueDispose(node.material);"
                      )
                    : null,
                /`_disposeSoulGroup` entsorgt Stoff/,
            ],
            // I ein Memo-Eintrag, direkt entsorgt (die Membran-Geometrie gehört allen Toren ihrer Gestalt)
            [
                "I",
                taeter("_frostFormI", "        this._membranGeoMemo.get(o).dispose();"),
                /`_frostFormI` entsorgt Memo-Eintrag/,
            ],
        ];
        const entsorgungHeil = scanEntsorgungsWand(stamm);
        const formFeuert = formen.map(([id, src, muster]) => {
            const e = src ? scanEntsorgungsWand(src) : [];
            // jede Meldung nennt den Täter (A entsorgt Geometrie UND Stoff: zwei Meldungen, beide beim Namen)
            return { id, ok: e.length >= 1 && e.every((x) => muster.test(x)), e };
        });
        const tot = scanEntsorgungsWand(
            stamm,
            Object.assign({}, ENTSORGUNG_BESITZER, { _gibtEsNicht: { arten: ["geometry"], grund: "Selbsttest" } })
        );
        const totFeuert = tot.length === 1 && /tote Zeile .*`_gibtEsNicht`/.test(tot[0]);
        if (entsorgungHeil.length || formFeuert.some((f) => !f.ok) || !totFeuert) {
            console.log("❌ SELBST-TEST: die Entsorgungs-Wand feuert nicht je Form (oder steht heute rot)", {
                heute: entsorgungHeil,
                formen: formFeuert.filter((f) => !f.ok),
                tot,
            });
            process.exit(1);
        }
        console.log(
            `✅ SELBST-TEST: die Entsorgungs-Wand feuert je Form (A traverse · B for…of · C children.forEach · D Zwischen-Variable · E Stoff-forEach · F Stoff-for…of · G Stoff in der Regel · H tote Zeile · I Memo-Eintrag), heute 0 — ${formFeuert[1].e[0]}`
        );
        // Die Karten-Wand muss feuern: ein Canvas im Schicht-Schreiber.
        const kartenFeuert =
            scanKartenWand(stamm).length === 0 &&
            scanKartenWand(
                stammLib.ersetze(stamm, null,
                    /(\n {4}_karteAblage\([^)]*\) \{)/,
                    '$1\n        const cv = document.createElement("canvas");'
                )
            ).length === 1;
        if (!kartenFeuert) {
            console.log("❌ SELBST-TEST: die Karten-Wand feuert nicht (oder steht heute rot)");
            process.exit(1);
        }
        // Das Absenz-Erbe muss feuern: der Sprung greift wieder zum Physik-Körper.
        const erbeFeuert =
            scanAbsenzErbe(stamm).length === 0 &&
            scanAbsenzErbe(stammLib.ersetze(stamm, null, /(\n {4}handleJump\([^)]*\) \{)/, "$1\n        const k = this.playerBody;"))
                .length === 1;
        if (!erbeFeuert) {
            console.log("❌ SELBST-TEST: das Absenz-Erbe feuert nicht (oder steht heute rot)");
            process.exit(1);
        }
        // Die Normal-Wand muss feuern: eine Welt-Normale, mit der transponierten Kamera-Matrix gedreht.
        // Dazu die Quelle: der Boden-Graph liest wieder r184s `normalWorld`, transitiv über `_nWG` (die
        // Geometrie-Normale des Graphen, beim Boden die des Stufen-Morphs, K51-2).
        const quelleAlt = stammLib.ersetze(stamm, "_buildPbrNodeMaterial",
            "const _nWG = opts.geomorph ? this._bodenStufenKnoten().normalWelt : _Tn.normalWorldGeometry;",
            "const _nWG = _Tn.normalWorld;"
        );
        const normalFeuert =
            scanNormalWand(stamm).length === 0 &&
            scanNormalWand(stamm + "\nmat.normalNode = _T.normalize(n).transformDirection(_T.cameraViewMatrix);\n")
                .length === 1 &&
            scanNormalWand(stamm + "\nmat.normalNode = _T.cameraViewMatrix.transformDirection(_T.normalize(n));\n")
                .length === 0 &&
            quelleAlt !== stamm &&
            scanNormalWand(quelleAlt).filter((e) => /liest r184s `normalWorld`/.test(e)).length === 1;
        if (!normalFeuert) {
            console.log("❌ SELBST-TEST: die Normal-Wand feuert nicht (oder steht heute rot)");
            process.exit(1);
        }
        // Die Stufen-Wand muss feuern: buildInstance bildet die Stufe selbst ab, und emitTree
        // verliert die Abbildung (das Labor bekäme wieder ein anderes Rezept als die Welt).
        const kern = ausDatei("foundry-core.js");
        const zweite = scanStufenWand(kern.replace(STUFEN_ANKER[0], "__lod = lod <= 1 ? 1 : lod;"));
        const ohne = scanStufenWand(
            kern
                .replace(STUFEN_ANKER[2], "")
                .replace(STUFEN_ANKER[4], STUFEN_ANKER[4].replace("__lod", 'stufenRezept("tree", __lod)'))
        );
        const stufenFeuert =
            scanStufenWand(kern).length === 0 &&
            zweite.some((e) => /zweite Bedeutung/.test(e) && /__lod = lod <= 1/.test(e)) &&
            [2, 4].every((i) => ohne.some((e) => e.includes(STUFEN_ANKER[i] + "` steht 0×")));
        if (!stufenFeuert) {
            console.log("❌ SELBST-TEST: die Stufen-Wand feuert nicht (oder steht heute rot)", zweite, ohne);
            process.exit(1);
        }
        console.log(
            `✅ SELBST-TEST: die Stufen-Wand feuert (${zweite.find((e) => /zweite Bedeutung/.test(e))} · ${ohne.length} fehlende Anker)`
        );
        // Die Port-Wand muss feuern: ein Gate, das wieder die geteilte Variable liest (ein Kommentar darf sie nennen).
        const gates = gateDateien(root);
        const geteilt = "process.env." + "DIAG_PORT"; // zusammengesetzt: diese Datei ist selbst ein Gate der Wand
        const portFeuert =
            scanPortWand(gates).length === 0 &&
            scanPortWand([["scripts/diag-x.cjs", `const PORT = Number(${geteilt} || 4400);\n`]]).length === 1 &&
            scanPortWand([["scripts/diag-y.cjs", `// früher: ${geteilt}\nconst PORT = 1;\n`]]).length === 0 &&
            scanPortWand([["scripts/diag-z.cjs", "const PORT = Number(process.env.Z_PORT || 4" + "312);\n"]]).length === 1 &&
            scanPortWand([["scripts/werkbank.cjs", "const s = 1;\n"]]).length === 1;
        // Die Warte-Wand muss feuern: die Bau-Schleife von gate:fahr-leben bis K-WANDUHR, ein eigener Server-Start; still bleibt das EINE Warten
        // und die Frist: eine neue Frist-Schleife ist rot, der REST steht genau auf seiner Zahl (darunter: senken), ein Zähler auf Takte still
        const warte = (src, rest = {}) => scanWarteWand([["scripts/diag-w.cjs", src]], rest).length;
        const frist = "async () => { const dl = performance.now() + 30000; while (!e.fertig && performance.now() < dl) await tick(); };";
        const warteFeuert =
            scanWarteWand(gates.concat(playtestDateien(root))).length === 0 &&
            warte("async () => { for (let i = 0; i < 60 && !e.instanced && !e.mesh; i++) await sleep(50); };") === 1 &&
            warte("for (let s = 0; s < g.mesh.count; s++) n++;") === 0 &&
            warte(frist) === 1 &&
            warte("async () => { while (Date.now() - t0 < FRIST) await sleep(150); };") === 1 &&
            warte("async () => { for (;;) { if (Date.now() - t0 > 9000) break; await tick(); } };") === 1 &&
            warte('async () => { await window.__gebautNach("x").catch(() => {}); };') === 1 &&
            warte('async () => { await __gebautNach("x").catch(() => {}); };') === 1 &&
            ["8000 }).catch(() => {})", "0 }).catch(() => {})", "9 }).catch((e) => { throw e; })"].map((f) => warte(`page.waitForFunction(() => 1, { timeout: ${f};`)).join() === "1,0,0" &&
            warte(frist, { "scripts/diag-w.cjs": 1 }) === 0 &&
            warte(frist, { "scripts/diag-w.cjs": 2 }) === 1 &&
            warte("async () => { for (let n = 0; !e.fertig && n < 120; n++) await tick(); };") === 0 &&
            eigenBoots([["scripts/diag-s.cjs", 'spawn("node", ["save-server.js"]);']]).length === 1;
        if (!warteFeuert) {
            console.log("❌ SELBST-TEST: die Warte-Wand feuert nicht (oder steht heute rot)", scanWarteWand(gates));
            process.exit(1);
        }
        if (!portFeuert) {
            console.log("❌ SELBST-TEST: die Port-Wand feuert nicht (oder steht heute rot)", scanPortWand(gates));
            process.exit(1);
        }
        console.log(`✅ SELBST-TEST: die Port-Wand feuert (${gates.length} Gate-Dateien, DIAG_PORT erkannt)`);
        // Die Boot-Wand muss feuern: ein neuer Eigen-Start (Browser oder Server) ist rot, ein Kommentar und ein Text still,
        // eine Rest-Zeile ohne eigenen Start ist rot (die Liste schrumpft nur), der Baum heute grün.
        const start = "puppeteer" + ".launch({ args: [] })"; // zusammengesetzt: diese Datei trägt selbst keinen Start
        const bootFeuert =
            scanBootWand(gates).length === 0 &&
            scanBootWand([["scripts/diag-neu.cjs", `const b = await ${start};\n`]], []).length === 1 &&
            scanBootWand([["scripts/diag-srv.cjs", "const s = http" + ".createServer((q, r) => r.end());\n"]], []).length === 1 &&
            scanBootWand([["scripts/diag-k.cjs", `// früher: ${start}\nconst t = "${start}";\n`]], []).length === 0 &&
            scanBootWand([["scripts/diag-alt.cjs", "const x = 1;\n"]], ["scripts/diag-alt.cjs"]).length === 1;
        if (!bootFeuert) {
            console.log("❌ SELBST-TEST: die Boot-Wand feuert nicht (oder steht heute rot)", scanBootWand(gates));
            process.exit(1);
        }
        console.log(
            `✅ SELBST-TEST: die Boot-Wand feuert (Eigen-Start und Eigen-Server rot, Kommentar/Text still, tote Rest-Zeile rot; Rest ${BOOT_REST.length})`
        );
        // Die Rekursions-Wand muss feuern: Pfeil (der Täter von f5851596), await, Funktion, Methode über this — Basisfall, Kommentar und fremder Ruf still
        const rek = (src) => scanRekursionsWand([["scripts/diag-r.cjs", src]]).length;
        if (scanRekursionsWand(gateDateien(root)).length || rek("const e = (a) => e(a);\nconst f = async (o) => await f(o);\nfunction g(x) {\n    return g(x);\n}\nclass K {\n    m(a) {\n        return this.m(a);\n    }\n}\n") !== 4 || rek("// const e = (a) => e(a);\nconst h = (n) => (n ? h(n - 1) : 0);\nconst k = (a) => a.e || k2(a);\n"))
            process.exit(console.log("❌ SELBST-TEST: die Rekursions-Wand feuert nicht (oder steht heute rot)") || 1);
        console.log("✅ SELBST-TEST: die Rekursions-Wand feuert (Pfeil, await, Funktion, Methode rot; Basisfall, Kommentar, fremder Ruf still)");
        // Die Hüllen-Form-Wand muss feuern: die alte Zeile als Schlüssel und als Kurzform, über eine Variable gereicht —
        // ein Kommentar und ein Text (die Kern-Ersetzung) dürfen sie tragen, die Form mit teile ist still.
        const wirt = wirtsDateien(root, files);
        const sockel = "r._hausHuelleSetzen(e, { stufe: 0, boxen: [-2, u, -2, 2, o, 2] });\n";
        const huelleRot = scanHuellenFormWand([
            ["scripts/lib/x.cjs", "const a = 1;\n" + sockel],
            ["scripts/y.cjs", "const h = { stufe, boxen };\nr._hausHuelleSetzen(e, h);\n"],
        ]);
        const huelleStill = scanHuellenFormWand([
            ["scripts/z.cjs", "// " + sockel + "const k = " + JSON.stringify(sockel) + ";\nconst n = boxen.length;\n"],
            ["scripts/w.cjs", 'r._hausHuelleSetzen(e, { stufe: 0, teile: [{ art: "box", rolle: "fest" }] });\n'],
        ]);
        const huelleFeuert =
            scanHuellenFormWand(wirt).length === 0 &&
            huelleRot.length === 2 &&
            /x\.cjs:2 /.test(huelleRot[0]) &&
            /y\.cjs:1 /.test(huelleRot[1]) &&
            huelleStill.length === 0;
        if (!huelleFeuert) {
            console.log(
                "❌ SELBST-TEST: die Hüllen-Form-Wand feuert nicht (oder steht heute rot)",
                scanHuellenFormWand(wirt),
                huelleRot,
                huelleStill
            );
            process.exit(1);
        }
        console.log(
            `✅ SELBST-TEST: die Hüllen-Form-Wand feuert (${wirt.length} Wirts-Dateien, ${huelleRot[0]} · Kurzform erkannt)`
        );
        // Die Orts-Wand: ein eingeschmuggelter Satz an ein Zahlen-Literal wird beim Namen und der Zeile genannt; derselbe Satz
        // als Bühnen-Station deklariert, und ein Ort aus der Welt, bleiben still; die Gates von heute stehen grün.
        // Die KLASSE (Prüfung K16 Runde 2): die drei Formen der echten Täter — die Orts-Tabelle (kamera-laub), die
        // Versatz-Liste (kampf-gefuehl), die Messort-Konstante samt Vorgabe (sicht-arbeit, wasser-linse) — werden in einer
        // Setz-Probe beim Namen rot; ein Frequenz-Band unter `ufer`, ein Bau-Anker im Aufruf und ein Paar ohne Setzen bleiben
        // still.
        const SETZT = "pm.position.set(o.x, 0, o.z);\n";
        const ortsRot = scanOrtsWand([
            ["scripts/o.cjs", "const r = window.anazhRealm;\nr.state.playerMesh.position.set(512, 40, -300);\n"],
            ["scripts/p.cjs", 'r.spawnCreatureAt(80, r.getTerrainHeightAt(80, 80) + 1, -80, "calm");\n'],
            ["scripts/t.cjs", 'const ORTE = [\n    { id: "ufer", x: -872, z: -1127 },\n];\n' + SETZT],
            ["scripts/v.cjs", "const ortR = [\n    [-14, 14],\n    [70, 0],\n].find(eben);\n" + SETZT],
            ["scripts/m.cjs", "const MESS = { x: -640, z: -410 };\n" + SETZT],
            ["scripts/d.cjs", "const [MX, MZ] = o.mess || [-640, -410];\n" + SETZT],
        ]);
        const ortsStill = scanOrtsWand([
            ["scripts/q.cjs", "// BÜHNE: eigene Szene\npm.position.set(512, 40, -300);\n"],
            ["scripts/u.cjs", "const O = r.__ebeneStelle();\npm.position.set(O.x, O.y, O.z);\n"],
            ["scripts/k.cjs", "const BAND = { ufer: [60, 900], SEEDS: [7, 12345] };\n" + SETZT],
            ["scripts/b.cjs", 'r.spawnArchitecture("haus", { x: 400, y: 0, z: 400 });\n' + SETZT],
            ["scripts/w.cjs", "const MESS = { x: -640, z: -410 };\n"],
        ]);
        // DIE ABSCHRIFT DES MESSORTS: der Platz der Mess-Wiese aus dem Haushalt und der gefallene Platz, je als Aufruf und
        // als Konstanten-Paar über zwei Zeilen — rot, auch ohne Setzen; derselbe Platz um 1 m versetzt und hinter BÜHNE still.
        const MW = messortPaare()[0];
        const MG = MESSORT_GEFALLEN[0];
        const abschriftRot = scanOrtsWand([
            ["scripts/a.cjs", `umstellen(${MW[0]}, ${MW[1]});\n`],
            ["scripts/g.cjs", `const X = ${MG[0]},\n    Z = ${MG[1]};\n`],
        ]);
        const abschriftStill = scanOrtsWand([
            ["scripts/e.cjs", `umstellen(${MW[0] + 1}, ${MW[1]});\n`],
            ["scripts/f.cjs", `// BÜHNE: der gefallene Ort als Probe\nstelle(${MG[0]}, ${MG[1]});\n`],
        ]);
        if (
            abschriftRot.length !== 2 ||
            !abschriftRot.every((x) => /Abschrift des Messorts/.test(x)) ||
            abschriftStill.length
        ) {
            console.log("❌ SELBST-TEST: die Abschrift des Messorts feuert nicht", abschriftRot, abschriftStill);
            process.exit(1);
        }
        const ortsHeute = scanOrtsWand(gateDateien(root));
        const ortsFeuert =
            ortsRot.length === 6 &&
            /o\.cjs:2 /.test(ortsRot[0]) &&
            /p\.cjs:1 /.test(ortsRot[1]) &&
            /t\.cjs:2 /.test(ortsRot[2]) &&
            /v\.cjs:3 /.test(ortsRot[3]) &&
            /m\.cjs:1 /.test(ortsRot[4]) &&
            /d\.cjs:1 /.test(ortsRot[5]) &&
            ortsStill.length === 0 &&
            ortsHeute.length === 0;
        if (!ortsFeuert) {
            console.log(
                "❌ SELBST-TEST: die Orts-Wand feuert nicht (oder steht heute rot)",
                ortsRot,
                ortsStill,
                ortsHeute
            );
            process.exit(1);
        }
        console.log(
            `✅ SELBST-TEST: die Orts-Wand feuert (${ortsRot[0].split(" setzt")[0]} · spawnCreatureAt, Orts-Tabelle, Versatz-Liste, Messort-Konstante und Vorgabe erkannt; BÜHNE, Welt-Ort, Band, Bau-Anker und Paar ohne Setzen still; ${gateDateien(root).length} Gate-Dateien heute grün)`
        );
        // Die Linsen stehen in der Wand: ein toter Aufruf (`_weltSeiteDirty`, ihn rief die gefallene Fernwald-Bild-Linse) kehrt in
        // eine Kopie der Stand-Linse zurück und wird beim Namen genannt.
        const fernwald = files.find((f) => /[\\/]scripts[\\/]lib[\\/]stand-linse\.cjs$/.test(f));
        const tmpLinse = path.join(require("os").tmpdir(), "altlasten-selftest-linse.cjs");
        let linsenFeuert = false;
        if (fernwald) {
            const quelle = ausDatei(fernwald);
            const anker = "            r._gameLoopTick(t);\n";
            fs.writeFileSync(
                tmpLinse,
                quelle.replace(anker, anker + "            r._weltSeiteDirty(wm, h.feld);\n")
            );
            const t = scan([tmpLinse]);
            fs.unlinkSync(tmpLinse);
            linsenFeuert =
                quelle.includes(anker) &&
                scan([fernwald]).length === 0 &&
                t.length === 1 &&
                /_weltSeiteDirty/.test(t[0]);
        }
        if (!linsenFeuert) {
            console.log(
                "❌ SELBST-TEST: die Linsen (scripts/lib) stehen nicht in der Wand, oder sie feuert dort nicht"
            );
            process.exit(1);
        }
        console.log(
            `✅ SELBST-TEST: die Linsen stehen in der Wand (${linsenDateien(root).length} Dateien in scripts/lib, der tote Aufruf in der Stand-Linse erkannt)`
        );
        // Die Bänder rufen mit: der tote Aufruf aus z363 kehrt in ein Band zurück und wird beim Namen genannt; derselbe Name als
        // Suchtext einer Absenz-Probe, im Kommentar und an einem fremden Objekt bleibt still, die Bänder heute ohne Fund.
        const bandRot = scanBandAufrufe(root, {
            x: 'const v = r._streuNahBereich(s, k);\n// r._streuNahBereich(s, k)\nconst t = "_streuNahBereich";\nq._streuNahBereich(s);\n',
        }).concat(scanBandAufrufe(root));
        if (bandRot.length !== 1 || !/^x:1 ruft r\._streuNahBereich\(\) \(fiel: w27-takt-streu/.test(bandRot[0])) {
            console.log(`❌ SELBST-TEST: die Band-Aufruf-Wand — ${JSON.stringify(bandRot).slice(0, 400)}`);
            process.exit(1);
        }
        console.log("✅ SELBST-TEST: die Band-Aufruf-Wand feuert (r._streuNahBereich im Band beim Namen; Suchtext, Kommentar, fremdes Objekt still; heute 0)"); // prettier-ignore
        // Die Stoff-Wand muss feuern: (1) JEDER laute Bruch des Stamms, wieder still gemacht
        // (sein catch meldet nur WARN, die Zeilen bleiben), ist rot an seiner Zeile — die Wand sieht jeden ihrer Schnitte,
        // gleich ob der Versuch TSL liest, ein Render-Objekt baut, den Graphen läuft oder einen Bauer ruft (bis hierher
        // prüfte der Selbsttest drei Methoden, und vier Schnitte fielen still aus der Wand); (2) je Art ein eingeschmuggelter
        // Fang, auch die stillen Fragen (`in`, `!!` frei, `?.`, ein aus TSL gezogenes Glied, das Ergebnis eines
        // Stoff-Bauers), jeder an seiner Zeile; (3) eine tote Zeile der bewussten Zweige ist rot; (4) ein toter
        // Fehler-Marker in einem Prüf-Skript ist rot; der Stamm heute steht ohne Fang. Zwei Läufe der Wand.
        {
            const ast = stammLib.ast(stamm);
            const brueche = [];
            const geh = (n) => {
                let k = null;
                let ort = null;
                if (n.type === "TryStatement" && n.handler) {
                    k = n.handler.body;
                    ort = n.handler;
                } else if (gliedRuf(n, "catch") && n.arguments.length && /Function/.test(n.arguments[0].type)) {
                    k = n.arguments[0].body;
                    ort = n.arguments[0];
                } else if (
                    n.type === "AssignmentExpression" &&
                    /^(onerror|onmessageerror)$/.test(gliedName(n.left)) &&
                    /Function/.test(n.right.type)
                ) {
                    // der Fehler-Hörer eines Fadens (Fortsetzung der Nachbesserung 2): sein Fang ist sein Rumpf
                    k = n.right.body;
                    ort = n.right;
                }
                if (k && /this\._(stoffBruch|blendeBruch)\(/.test(stamm.slice(k.start, k.end)))
                    brueche.push({ k, zeile: stammLib.zeileVon(stamm, ort.start) });
                kinder(n, geh);
            };
            geh(ast);
            // nur die äußeren Rümpfe: ein innerer Bruch fällt mit seinem äußeren
            const aussen = brueche.filter(
                (b) => !brueche.some((c) => c !== b && c.k.start <= b.k.start && b.k.end <= c.k.end)
            );
            let stumm = stamm;
            for (const b of aussen.slice().sort((x, y) => y.k.start - x.k.start)) {
                const nl = "\n".repeat((stamm.slice(b.k.start, b.k.end).match(/\n/g) || []).length);
                const still =
                    b.k.type === "BlockStatement"
                        ? `{ this.log("still", "WARN");${nl} }`
                        : `this.log("still", "WARN")${nl}`;
                stumm = stumm.slice(0, b.k.start) + still + stumm.slice(b.k.end);
            }
            const erwartet = aussen.map((b) => ({ name: "still gemacht", zeile: b.zeile, muster: /^Fang$/ }));
            const schmuggel = [
                [
                    "in",
                    "mat.aoNode = PC.halmNarbe(A, uv.y, T.float(1.0)).himmel;",
                    'const _hatF = "float" in T; mat.aoNode = PC.halmNarbe(A, uv.y, T.float(1.0)).himmel;',
                    /^Ausstattungs-Wenn$/,
                ],
                [
                    "!! frei",
                    'if (_p("micro") > 0) {',
                    'const _hatF = !!_T.fwidth; if (_p("micro") > 0 && _hatF) {',
                    /^Ausstattungs-Wenn$/,
                ],
                [
                    "?.",
                    "        const ny = T.normalFlat.transformDirection(T.cameraViewMatrix).y;",
                    "        const ny = T.normalFlat?.transformDirection(T.cameraViewMatrix).y;",
                    /^Ausstattungs-Wenn$/,
                ],
                [
                    "Glied aus TSL",
                    "} = TSL;\n            const pp = new PPCtor(",
                    "} = TSL; if (!pass) return null;\n            const pp = new PPCtor(",
                    /^Ausstattungs-Wenn$/,
                ],
                [
                    "Stoff-Bauer gefragt",
                    "_suK.uSeasonMul,",
                    "_suK ? _suK.uSeasonMul : _Ta.vec3(1.0, 1.0, 1.0),",
                    /^Null-Knoten$/,
                ],
                [
                    "Null-Knoten (Aufrufer)",
                    "mat.maskNode = _durch;",
                    "if (_durch) mat.maskNode = _durch;",
                    /^Null-Knoten$/,
                ],
                [
                    "Null-Knoten (Bauer)",
                    'const lu = this._ensureLodUniforms();\n        const n = a === "rinde"',
                    'const lu = this._ensureLodUniforms(); if (!lu.uKamAuge) return null;\n        const n = a === "rinde"',
                    /^Null-Knoten$/,
                ],
                [
                    "Fehler-Variable",
                    "mat.alphaTest = globalThis.__phytoCore.KARTEN_GESETZ.schwelle;",
                    "window.__karteError = null; mat.alphaTest = globalThis.__phytoCore.KARTEN_GESETZ.schwelle;",
                    /^Fehler-Variable$/,
                ],
                // Nachbesserung 3: der Fang des Loops ohne Melder (sein Kommentar bleibt stehen), der Melder meldet INFO, der
                // tote catch an r184s synchronem render(), der stille Ausstieg der Manifest-Kette
                [
                    "Loop-Fang ohne Melder",
                    "            } catch (err) {\n                // Ein Frame-Fehler erstarrt die Welt NICHT mehr (V18.278) — abfangen, loggen, weiter.\n                this._loopErrorBoundary(err);",
                    '            } catch (err) {\n                // Ein Frame-Fehler erstarrt die Welt NICHT mehr (V18.278) — abfangen, loggen, weiter.\n                this.log(String(err), "WARN");',
                    /^Fang$/,
                ],
                [
                    "Melder meldet INFO",
                    '            this.log(akt ? `${text} [Akt ${akt.nr} · ${akt.autor} · ${akt.was}]` : text, "ERROR");\n            return;',
                    '            this.log(akt ? `${text} [Akt ${akt.nr} · ${akt.autor} · ${akt.was}]` : text, "INFO");\n            return;',
                    /^Fang$/,
                ],
                [
                    "toter Render-catch",
                    '        this._buehneRender(p.renderer, p.scene, p.camera, "Werkstatt-Vorschau");',
                    '        const rr = this._buehneRender(p.renderer, p.scene, p.camera, "Werkstatt-Vorschau"); if (rr && typeof rr.catch === "function") rr.catch((e) => this.log(String(e), "INFO"));',
                    /^Fang$/,
                ],
                [
                    // (B3a: die Manifest-Kette fiel — der Faden liest sein Manifest selbst; w28-faden-quelle: die Kette der Quelle der
                    // Fäden des Gesetzes trägt den Fall)
                    "stiller Ausstieg der Kette",
                    "            .then((m) => ((S.gesetz = m.gesetz), (S.url = m.url)))",
                    "            .then((m) => { if (!m) return; S.gesetz = m.gesetz; S.url = m.url; })",
                    /^Fang$/,
                ],
                // Prüfer K22-3: der Melder ohne Frist und die Frist, die INFO meldet (die Fänge um die Stufen-Stempel, die
                // Buch-Anfrage und den Faden-Start prüft (1): jeder laute Bruch still gemacht)
                [
                    "Melder ohne Frist",
                    "        e.n++;\n        e.still++;\n        if (e.frist != null) return;\n        e.frist = setTimeout(() => {",
                    "        e.n++;\n        e.still++;\n        if (e.frist != null) return;\n        e.frist = (() => {",
                    /^Fang$/,
                ],
                [
                    "Frist meldet INFO",
                    '            this.log(`${text} (wieder: ${e.still}× seit der letzten Meldung, ${e.n}× insgesamt)`, "ERROR");',
                    '            this.log(`${text} (wieder: ${e.still}× seit der letzten Meldung, ${e.n}× insgesamt)`, "INFO");',
                    /^Fang$/,
                ],
                [
                    "Uhr-Deckel",
                    "        await f.buchDa;",
                    "        for (let _w = 0; _w < 40 && !f.recipes; _w++) await new Promise((r) => setTimeout(r, 50));",
                    /^Uhr-Deckel$/,
                ],
            ];
            const fehltAnker = [];
            for (const [name, alt, neu, muster] of schmuggel) {
                const t = stammLib.treffer(stumm, null, alt);
                if (!t) {
                    fehltAnker.push(name);
                    continue;
                }
                const i = t.index;
                erwartet.push({ name, zeile: stumm.slice(0, i).split("\n").length, muster });
                stumm = stumm.slice(0, i) + neu + stumm.slice(i + alt.length);
            }
            const heute = scanStoffWand(stamm);
            const { funde, tot } = stoffFaenge(
                stumm,
                STOFF_ZWEIGE.concat([{ methode: "_gibtEsNicht", art: "Fang", anker: "catch", grund: "Selbsttest" }])
            );
            const blind = erwartet.filter((e) => !funde.some((f) => f.zeile === e.zeile && e.muster.test(f.art)));
            const totFeuert = tot.length === 1 && tot[0].methode === "_gibtEsNicht";
            const marker = toteMarker([
                { datei: "probe.cjs", text: "out.ok = !window.__probeError;\nwindow.__lebtFehler = [];" },
            ]);
            const markerFeuert = marker.length === 1 && /__probeError/.test(marker[0]);
            // (5) DIE TIEFE UND DER PFAD (Nachbesserung 2): eingeschmuggelte Methoden — ein Bauer drei Ruf-Glieder unter
            // dem Versuch (die Hülle hat keine Tiefe), ein `return null` vor dem Bruch, ein toter Bruch nach `return`, ein
            // Helfer, der nur bedingt wirft, ein Bruch, der erst im Zeitgeber läuft: jeder ist rot. Und die Gegenprobe: ein
            // Bauer, den der Versuch nur ABLEGT (`{ render: () => … }`, ein Hörer), ist nie ein Fund (die Hülle lief sonst
            // über die UI-Räume vom Chat bis in die Kreatur-Aura).
            const MESH = "this.state.scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial()));";
            const tiefSchmuggel = [
                ["drei Ruf-Glieder tief", 'try { this._sgTief1(g); } catch (e) { this.log("still", "WARN"); }'],
                [
                    "return null vor dem Bruch",
                    `try { ${MESH} } catch (e) { if (!this.state.scene) return null; this._stoffBruch("x", e); }`,
                ],
                ["toter Bruch nach return", `try { ${MESH} } catch (e) { return null; this._stoffBruch("x", e); }`],
                ["Helfer wirft nur bedingt", `try { ${MESH} } catch (e) { this._sgHelfer(e); }`],
                [
                    "Bruch erst im Zeitgeber",
                    `try { ${MESH} } catch (e) { setTimeout(() => this._stoffBruch("x", e), 1); }`,
                ],
                ["Bruch nur im Zweig", `try { ${MESH} } catch (e) { if (e && e.stoff) throw e; }`],
                // der Studio-Faden: ohne Fehler-Hörer, und ein stiller Hörer an einem Faden, der nur den Leser des
                // Foundry-Fadens ruft (der Bäcker liefert so seine Karte)
                ["Faden ohne Hörer", 'const w = new Worker("x"); w.onmessage = () => this._sgTief3(g);'],
                [
                    "Hörer schweigt am Leser",
                    'const w = new Worker("x"); w.onerror = () => {}; w.onmessage = (ev) => this._foundryAntwort(g, ev.data);',
                ],
            ];
            const helfer =
                "    _sgTief1(g) { return this._sgTief2(g); }\n    _sgTief2(g) { return this._sgTief3(g); }\n" +
                "    _sgTief3(g) { return new THREE.Mesh(g, null); }\n" +
                "    _sgHelfer(e) { if (this.state.strikt) throw e; return null; }\n" +
                '    _sgAblage(g) { try { this._uiRooms = { x: { render: () => this._sgTief1(g) } }; window.addEventListener("x", () => this._sgTief3(g)); } catch (e) {} }\n' +
                '    _sgKlang(g) { const w = new Worker("k"); w.onerror = () => {}; w.onmessage = (ev) => { this._sgZahl = ev.data; }; }\n';
            const tiefAnker = (stammLib.treffer(stamm, null, "    // Studio-Dither-Blende als TSL-Knoten") || { index: -1 }).index;
            const tiefQuelle =
                stamm.slice(0, tiefAnker) +
                helfer +
                tiefSchmuggel.map(([, k], i) => `    _sgFang${i}(g) { ${k} }\n`).join("") +
                stamm.slice(tiefAnker);
            const tiefFunde = tiefAnker < 0 ? [] : stoffFaenge(tiefQuelle).funde.filter((f) => /^_sg/.test(f.methode));
            const pfadBlind = tiefSchmuggel
                .filter((_, i) => !tiefFunde.some((f) => f.methode === `_sgFang${i}` && f.art === "Fang"))
                .map(([n]) => n);
            const ablageRot = tiefFunde
                .filter((f) => !/^_sgFang\d$/.test(f.methode))
                .map((f) => `${f.methode}: ${f.was}`);
            if (
                heute.length ||
                blind.length ||
                fehltAnker.length ||
                !totFeuert ||
                !markerFeuert ||
                aussen.length < 20 ||
                tiefAnker < 0 ||
                pfadBlind.length ||
                ablageRot.length
            ) {
                console.log("❌ SELBST-TEST: die Stoff-Wand ist blind (oder steht heute rot)", {
                    heute: heute.slice(0, 5),
                    blind: blind.slice(0, 8).map((e) => `${e.name} :${e.zeile}`),
                    fehltAnker,
                    tot,
                    marker,
                    brueche: aussen.length,
                    tiefAnker,
                    pfadBlind,
                    ablageRot,
                });
                process.exit(1);
            }
            console.log(
                `✅ SELBST-TEST: die Stoff-Wand sieht jeden ihrer ${aussen.length} lauten Brüche still gemacht an seiner Zeile, ` +
                    `${schmuggel.length} Schmuggel je Art (${schmuggel.map((x) => x[0]).join(" · ")}), ` +
                    `${tiefSchmuggel.length} Schmuggel in Tiefe und Pfad (${tiefSchmuggel.map((x) => x[0]).join(" · ")}), ` +
                    `die Ablage (Objekt-Wert, Hörer) und den Faden ohne Bau still, die tote Zweig-Zeile und den toten Fehler-Marker; heute 0`
            );
        }
        // Die Linse muss feuern: verbotenen Token in eine Kopie injizieren.
        const tmp = path.join(require("os").tmpdir(), "altlasten-selftest.js");
        fs.writeFileSync(tmp, 'const x = 1;\nfunction tickPhoenixDeath() {}\n// Kommentar darf "glutwesen" sagen\n');
        const hits = scan([tmp]);
        fs.unlinkSync(tmp);
        const fired = hits.length === 1 && /tickPhoenixDeath/.test(hits[0]);
        console.log(
            fired
                ? "✅ SELBST-TEST: die Wand feuert (1 Injektion erkannt, Kommentar ignoriert)"
                : `❌ SELBST-TEST: ${JSON.stringify(hits)}`
        );
        // Die Alias-Wand muss feuern: eine Tafel, die den Mammut wieder als Buche führt.
        const aliasFeuert =
            checkAliasArten({
                forestLabToHost: (id) => (id === "mammut" ? "baum_buche" : id),
                forestHostToLab: (id) => (id === "baum_buche" ? "mammut" : id),
            }).length === 2;
        console.log(
            aliasFeuert
                ? "✅ SELBST-TEST: die Alias-Wand feuert (der Mammut als Buche erkannt)"
                : "❌ SELBST-TEST: die Alias-Wand feuert nicht"
        );
        // Die Gattungs-Wand muss feuern: die Kiefer wieder als Fichte (beim Namen), die geheilte Palme als stale OFFEN-Zeile.
        const gestalten = gattungsGestalten();
        const gattungHeil = checkGattungGestalt(gestalten);
        const kieferFichte = checkGattungGestalt({ ...gestalten, kiefer: "fichte" });
        const palmeHeil = checkGattungGestalt({ ...gestalten, palme: "palme" });
        const gattungFeuert =
            gattungHeil.length === 0 &&
            kieferFichte.length === 1 &&
            /baum_kiefer zeichnet die Gestalt „fichte“/.test(kieferFichte[0]) &&
            palmeHeil.length === 1 &&
            /OFFEN-Zeile „palme“ fällt/.test(palmeHeil[0]);
        console.log(
            gattungFeuert
                ? "✅ SELBST-TEST: die Gattungs-Wand feuert (die Kiefer als Fichte beim Namen, die geheilte Palme als stale OFFEN-Zeile)"
                : "❌ SELBST-TEST: die Gattungs-Wand feuert nicht " + JSON.stringify({ gattungHeil, kieferFichte, palmeHeil })
        );
        // Die Zwillings-Wand muss feuern (K09a, Prüfung 1): die kontinentale Basis in der Schreibweise der Farb-Pfade
        // (`(x + _wpX) * 0.00014 + 7.2`), die Massiv-Maske im Stamm und eine Linse mit eigener Tarn-Mulde — je beim Namen
        // samt Zeile; ein Kommentar darf jeden Abdruck zitieren.
        const probe = "const state = {};\n";
        const feuert = (datei, zeile, re) =>
            scanZwillinge({ [datei]: probe + zeile + "\n" }).some((e) =>
                new RegExp(`${datei.replace(/[.]/g, "\\.")}:2 trägt wieder .*${re}`).test(e)
            );
        const still = (datei, zeile) =>
            !scanZwillinge({ [datei]: probe + "// " + zeile + "\n" }).some((e) => e.includes(datei + ":"));
        const cont0 = "const c = sandNoise.noise2D((x + _wpX) * lc + 7.2, (z + _wpZ) * lc + 3.8);";
        const maske = "const ax = rxA / anker.massivAspect;";
        const mulde = "tarns.push({ x, z, reach2: r * r, twoSig2: 2 * s * s });";
        // K16b: das Schicht-Verfahren im Makro-Worker des Studios, das Raster im Panel und in der Linse
        const schicht = "maske[k] = G.grossform(L, x, z).stil >= 0.8 ? 1 : 0;";
        const LAMBERT_ZEILE = '"return vec4<f32>(pT.rgb * (l0c * max(l0d.y, 0.0) * (1.0 / PI)), pT.a);"';
        const zwillingFeuert =
            feuert("worlds/gelaende/makro-worker.js", schicht, "Schicht-Ort der Messung") &&
            feuert("worlds/gelaende/studio.js", "const k = cv.width / (268 * 30);", "Mess-Raster der Statistik") &&
            feuert("scripts/diag-worker-dichte.cjs", "const RAND = Math.round(2000 / SCHRITT);", "Mess-Raster") &&
            still("worlds/gelaende/makro-worker.js", schicht) &&
            feuert("voxel-worker.js", cont0, "Kontinentalität C") &&
            feuert(STAMM[0], maske, "Massiv-Maske") &&
            feuert("gelaende-core.js", maske, "Massiv-Maske") &&
            feuert("scripts/playtest.cjs", mulde, "Tarn-Mulde") &&
            feuert("gelaende-core.js", mulde, "Tarn-Mulde") &&
            feuert("worlds/terrain/phytogenesis.js", "const t = lit * 0.5 + (1 - wet) * 0.5;", "Wiesen-Tint") &&
            feuert(STAMM[0], "const p = L * 1.08 - rk * 0.85 + m * 0.22;", "Bodenschicht") &&
            still("voxel-worker.js", cont0) &&
            still(STAMM[0], maske) &&
            feuert(WORT_BUCH, "q.writeBuffer(b, 0, a.buffer, a.byteOffset + 0, 4);".repeat(2), "neben 2 .*Wort-Schrift") &&
            feuert("scripts/diag-tor-fern.cjs", "Math.min(n - 1, Math.ceil(Math.max(a)));", "Raster") &&
            feuert("scripts/playtest/gelaende.cjs", "if (o && !o.error) f();", "Fehler-Zweig") &&
            feuert("scripts/playtest/netz.cjs", "if (!r) return;", "Wächter") &&
            feuert(STAMM[0], LAMBERT_ZEILE, "weltLicht") &&
            feuert(STAMM[0], "Object.create(ro);", "erbt nie") &&
            still(STAMM[0], LAMBERT_ZEILE) &&
            // Welle SAMEN: der Leib des Generators in jeder Schreibweise — im Stamm, in einer Labor-Shell, minifiziert in einem
            // Kern, in einer Linse und zum zweiten Mal im Samen-Kern selbst; der Kommentar bleibt still
            feuert(STAMM[0], "t ^= t + Math.imul(t ^ (t >>> 7), t | 61);", "EINEN Generator") &&
            feuert("worlds/huelle/huelle.js", "t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;", "EINEN Generator") &&
            feuert("porta-core.js", "var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;", "EINEN Generator") &&
            feuert("scripts/diag-regler-wirkt.cjs", "t ^= t + Math.imul(t ^ (t >>> 7), t | 61);", "EINEN Generator") &&
            feuert("samen-core.js", "t = Math.imul(t ^ (t >>> 7), 61 | t); ".repeat(2), "neben 2 .*EINEN Generator") &&
            still(STAMM[0], "t ^= t + Math.imul(t ^ (t >>> 7), t | 61);") &&
            // getreide-feld: der Takt an der Bild-Uhr (die Form des Ackers bis e0300346), der Takt an der Welt-Uhr bleibt still
            feuert(STAMM[0], "const t = this._bildZeit || 0; if (K.takt != null && t - K.takt < AK.taktS) return;", "Welt-Uhr") &&
            // getreide-feld 8: das zweite Hang-Urteil im Wirt (die Form von `_ackerLiegt` bis Kopf 7) feuert
            feuert(STAMM[0], "const g = KG.ackerGefaelle((x, z) => this.getTerrainHeightAt(x, z), wx, wz, fd.ex, fd.ez, 0); if (!KG.ackerHangTraegt(g)) return false;", "urteilt der Plan") &&
            !scanZwillinge({ [STAMM[0]]: probe + "const t = this.state.spielZeit || 0; if (K.takt != null && t - K.takt < AK.taktS) return;\n" }).some((e) => e.includes(STAMM[0] + ":"));
        console.log(
            zwillingFeuert
                ? "✅ SELBST-TEST: die Zwillings-Wand feuert — jeder Abdruck mit Zeile, der Kommentar nicht"
                : "❌ SELBST-TEST: die Zwillings-Wand feuert nicht"
        );
        if (!zwillingFeuert) process.exit(1);
        // Die Wand der Klasse Erscheinung muss feuern — je Mutante am Text des Stamms (im Speicher) beim NAMEN des Glieds:
        // ein Rufer `_erscheinung` in einem fremden Glied · ein `farbe.div(this._vorBelichtung().k)` in einem fremden Glied ·
        // derselbe Teiler über einen Namen (`1 / kk`); ein Kommentar mit beiden bleibt still, eine Zeile ohne Bezug ist tot.
        const anker = "const Lf = globalThis.__fachwerkCore.LICHT_GESETZ.feuer;";
        const amLicht = (zeilen) => stammLib.ersetze(stamm, "_flammenLicht", anker, anker + zeilen);
        const erscheinung = {
            heute: scanErscheinungsWand(stamm),
            rufer: scanErscheinungsWand(stammLib.ersetze(stamm, "_leuchtStaerke", "const L = q.L;", "const L = q.L;\n        this._erscheinung(x);")),
            teiler: scanErscheinungsWand(amLicht("\n        farbe.div(this._vorBelichtung().k);")),
            name: scanErscheinungsWand(amLicht("\n        const kk = this.state.renderer.toneMappingExposure;\n        const w = 1 / kk;")),
            kommentar: scanErscheinungsWand(amLicht("\n        // this._erscheinung(x); farbe.div(this._vorBelichtung().k)")),
            tot: scanErscheinungsWand(stamm, ERSCHEINUNG_MITGLIEDER.concat([["_gibtEsNicht", "_erscheinung", 1, "Selbsttest"]])),
            // (Z1) ein zehnter Name an einer Stelle · (Z2) ein zweiter Rest ohne Gesetz
            zehnter: scanErscheinungsWand(stamm, ERSCHEINUNG_MITGLIEDER.map((m) => (m[0] === "_membranGraph" ? [...m.slice(0, 4), [...m[4], "Laternen-Kopf"], m[5]] : m))), // prettier-ignore
            zweiterRest: scanErscheinungsWand(stamm, ERSCHEINUNG_MITGLIEDER.map((m) => (m[3].includes("Bau-Satz") ? [...m.slice(0, 5), ["Funken"]] : m))), // prettier-ignore
        };
        const einer = (e, rx) => e.length === 1 && rx.test(e[0]);
        const erscheinungFeuert =
            erscheinung.heute.length === 0 &&
            einer(erscheinung.rufer, /^Klasse Erscheinung: stamm\/dirigent-kern\.js:\d+ `_leuchtStaerke` ruft `_erscheinung` — kein Mitglied/) &&
            einer(erscheinung.teiler, /^Belichtungs-Teiler: stamm\/dirigent-kern\.js:\d+ `_flammenLicht` teilt die Belichtung heraus \(`farbe\.div\(this\._vorBelichtung\(\)\.k\)`\)/) &&
            einer(erscheinung.name, /^Belichtungs-Teiler: stamm\/dirigent-kern\.js:\d+ `_flammenLicht` teilt die Belichtung heraus \(`1 \/ kk`\)/) &&
            erscheinung.kommentar.length === 0 &&
            einer(erscheinung.tot, /tote Zeile `_gibtEsNicht` → `_erscheinung`/) &&
            einer(erscheinung.zehnter, /^Klasse Erscheinung \(Z1\): „Laternen-Kopf" an `_membranGraph`/) &&
            einer(erscheinung.zweiterRest, /^Klasse Erscheinung \(Z2\): der Rest ohne Gesetz ist 2 \(Tierauge · Funken\)/);
        console.log(
            erscheinungFeuert
                ? `✅ SELBST-TEST: die Wand der Klasse Erscheinung feuert (fremder Rufer · fremder Teiler · Teiler über einen Namen · tote Zeile · zehnter Name · zweiter Rest, je beim Glied; der Kommentar still; heute 0: Erscheinung ${ERSCHEINUNG_KLASSE.length} Namen · Rest ohne Gesetz ${ERSCHEINUNG_REST.length} (${ERSCHEINUNG_REST.join(", ")}) · ${BELICHTUNG_TEILER.length} Belichtungs-Teiler) — ${erscheinung.rufer[0]} · ${erscheinung.teiler[0]} · ${erscheinung.zehnter[0]} · ${erscheinung.zweiterRest[0]}`
                : `❌ SELBST-TEST: die Wand der Klasse Erscheinung feuert nicht — ${JSON.stringify(erscheinung).slice(0, 900)}`
        );
        if (!erscheinungFeuert) process.exit(1);
        const sternMutant = scanSternBlende(stammLib.ersetze(stamm, "_buildStarField", ".div(TSL.toneMappingExposure.mul(blendeOrt))", ".div(TSL.toneMappingExposure)"));
        const sternFeuert = scanSternBlende(stamm).length === 0 && einer(sternMutant, /^Stern-Blende: stamm\/bild-himmel\.js:\d+ `_buildStarField` teilt die Blende des Orts nicht/);
        console.log(
            sternFeuert
                ? `✅ SELBST-TEST: die Stern-Blende feuert (Mutante „der Stern hebt sich mit der Blende des Orts“) — ${sternMutant[0]}`
                : `❌ SELBST-TEST: die Stern-Blende feuert nicht — heute ${JSON.stringify(scanSternBlende(stamm))} · Mutante ${JSON.stringify(sternMutant)}`
        );
        if (!sternFeuert) process.exit(1);
        // Die Wand der Klasse Schein-Emissiv muss feuern — je Mutante beim NAMEN des Glieds: die Look-Addition wieder als
        // `emissiveNode` (über ihren Namen `saum`) · kein Lichtmodell liest sie · die Schliere ohne `uLicht` im colorNode · der Takt
        // ohne die Lesung des Lichtmessers; derselbe Satz im Kommentar bleibt still.
        const lichtModell = "return AnazhRealm._saumLichtModell(eigen.call(this, builder), saum, streu);";
        const schein = {
            heute: scanScheinWand(stamm),
            emissiv: scanScheinWand(stammLib.ersetze(stamm, "_foundryTreeMaterial", lichtModell, "mat.emissiveNode = saum;\n " + lichtModell)),
            ohneModell: scanScheinWand(stammLib.ersetze(stamm, "_foundryTreeMaterial", lichtModell, "return AnazhRealm._saumLichtModell(eigen.call(this, builder), null, streu);")),
            schliere: scanScheinWand(stammLib.ersetze(stamm, "_ensureRainSystem", "T.materialColor.mul(uLicht).mul(1 / Math.PI)", "T.materialColor")),
            takt: scanScheinWand(stammLib.ersetze(stamm, "_tickRain", "if (E) sys.uLicht.value.set(E[0], E[1], E[2]);", "")),
            kommentar: scanScheinWand(stammLib.ersetze(stamm, "_foundryTreeMaterial", lichtModell, lichtModell + "\n // mat.emissiveNode = saum;")),
        };
        const scheinFeuert =
            schein.heute.length === 0 &&
            einer(schein.emissiv, /^Schein-Emissiv: stamm\/studio-stoff\.js:\d+ `_foundryTreeMaterial` setzt die Look-Addition \(add · saum\) wieder als `emissiveNode`/) &&
            einer(schein.ohneModell, /^Schein-Emissiv: `_foundryTreeMaterial` \(stamm\/studio-stoff\.js:\d+\) reicht die Look-Addition .* keinem Lichtmodell/) &&
            einer(schein.schliere, /^Schein-Emissiv: `_ensureRainSystem` \(stamm\/bild-himmel\.js:\d+\) — die Regen-Schliere ohne Licht-Leser: ihr `colorNode` liest `uLicht` nicht/) &&
            einer(schein.takt, /^Schein-Emissiv: `_tickRain` \(stamm\/bild-himmel\.js:\d+\) — die Regen-Schliere ohne Licht-Leser: der Takt schreibt `uLicht` nicht/) &&
            schein.kommentar.length === 0;
        console.log(
            scheinFeuert
                ? `✅ SELBST-TEST: die Wand der Klasse Schein-Emissiv feuert (Look-Addition als Emission · ohne Lichtmodell · Schliere ohne uLicht · Takt ohne Lichtmesser, je beim Glied; der Kommentar still; heute 0) — ${schein.emissiv[0]} · ${schein.schliere[0]}`
                : `❌ SELBST-TEST: die Wand der Klasse Schein-Emissiv feuert nicht — ${JSON.stringify(schein).slice(0, 900)}`
        );
        if (!scheinFeuert) process.exit(1);
        // Die Stamm-Leser-Wand muss feuern: ein kanonischer Leser am Namen vorbei, ein Server-Patcher am Pfad und ein
        // Stapel-Leser ohne die Zonen-Dateien in einer Kopie — je beim Namen samt Zeile; Kommentar und Meldung bleiben still.
        const leserDatei = "scripts/diag-stamm-leser-probe.cjs";
        const n = stammLib.ALT;
        const leserRot = scanStammLeser(root, {
            [leserDatei]:
                `const fs = require("fs");\nconst path = require("path");\n` +
                `const s = ausDatei(path.join(__dirname, "..", "${n}"));\n` +
                `if (p === "/${n}") x();\n` +
                `if (/${n.replace(".", "\\.")}/.test(rahmen)) y();\n`,
        });
        const leserStill = scanStammLeser(root, {
            [leserDatei]: `// liest ${n}\nconsole.log("${n}: der Leser fehlt");\nif (/${n.replace(".", "\\.")}|\\/stamm\\/\\d\\d[a-z]?\\.js/.test(r)) y();\n`,
        });
        const amOrt = (z) => leserRot.some((e) => e.startsWith(`Stamm-Leser-Wand: ${leserDatei}:${z} `));
        const leserFeuert =
            scanStammLeser(root).length === 0 &&
            leserRot.length === 3 &&
            amOrt(3) &&
            amOrt(4) &&
            amOrt(5) &&
            leserStill.length === 0;
        console.log(
            leserFeuert
                ? `✅ SELBST-TEST: die Stamm-Leser-Wand feuert (Leser am Namen · Patcher am Pfad · Stapel-Leser ohne stamm/ — je mit Zeile; Kommentar, Meldung und das volle Stapel-Muster still; ${stammLeserDateien(root).length} Dateien gesehen)`
                : `❌ SELBST-TEST: die Stamm-Leser-Wand feuert nicht — ${JSON.stringify(leserRot.concat(leserStill)).slice(0, 400)}`
        );
        if (!leserFeuert) process.exit(1);
        process.exit(fired && aliasFeuert && gattungFeuert ? 0 : 1);
    }

    // EIN Lesen des Stamms für alle Wände (werk 16, vorwärts geheilt nach 58d15b23: der zehnte Leser riss die Quelltext-Wand 11 > 10 —
    // jede Wand las den ganzen Stamm selbst, neunmal je Lauf)
    const stammAlle = stammLib.text(root);
    const errs = scan(files)
        .concat(scanBandAufrufe(root))
        .concat(scanZwillinge())
        .concat(scanLabBuster())
        .concat(scanInstanzWand(stammAlle))
        .concat(scanEntsorgungsWand(stammAlle))
        .concat(scanKartenWand(stammAlle))
        .concat(scanAbsenzErbe(stammAlle))
        .concat(scanErscheinungsWand(stammAlle))
        .concat(scanSternBlende(stammAlle))
        .concat(scanScheinWand(stammAlle))
        .concat(scanNormalWand(stammAlle))
        .concat(scanStoffWand(stammAlle))
        .concat(toteMarker(markerDateien(root)))
        .concat(scanStufenWand(ausDatei("foundry-core.js")))
        .concat(scanPortWand(gateDateien(root)))
        .concat(scanWarteWand(gateDateien(root).concat(playtestDateien(root))))
        .concat(scanBootWand(gateDateien(root)))
        .concat(scanRekursionsWand(gateDateien(root)))
        .concat(scanOrtsWand(gateDateien(root)))
        .concat(scanHuellenFormWand(wirtsDateien(root, files)))
        .concat(scanStammLeser(root))
        .concat(checkAliasArten())
        .concat(checkGattungGestalt(gattungsGestalten()));
    if (errs.length) {
        console.log("⛔ DIE RÜCKKEHR-WAND — gefallene Namen im Stamm und in den Linsen:");
        for (const e of errs) console.log("   ❌ " + e);
        process.exit(1);
    }
    console.log(
        `✅ DIE RÜCKKEHR-WAND steht — ${FORBIDDEN.length} gefallene Namen grep=0 in ${files.length} Dateien (Stamm + Linsen in scripts/lib), ${ZWILLINGE.length} Zwillings-Fingerabdrücke wohnen nur im Gesetzbuch, jede InstancedMesh entsteht im EINEN Chokepoint, ${KARTEN_METHODEN.length} Karten-Methoden malen nichts im Haupt-Thread, Erscheinung ${ERSCHEINUNG_KLASSE.length} Namen · Rest ohne Gesetz ${ERSCHEINUNG_REST.length} (${ERSCHEINUNG_REST.join(", ")}) · ${BELICHTUNG_TEILER.length} Belichtungs-Teiler (je Ruf-Stelle beim Glied), kein normalNode dreht mit der transponierten Matrix oder liest r184s normalWorld, kein Stoff fängt still (Stoff-Wand: kein schluckender catch im Render-Bau, keine Fehler-Variable und kein toter Fehler-Marker, kein Wenn um ein TSL-Glied, kein Null-Knoten; ${STOFF_ZWEIGE.length} benannte Zweige mit ihrem Bild (ohne Seite · der Sandbox-Weg des Voxel-Fadens), der EINE Melder meldet jede Meldung ERROR und dieselbe wieder mit Zähler, keine Kette steigt still aus, kein Bau wartet in einer Schleife auf die Uhr), die Bau-Stufe hat EINE Bedeutung (stufenRezept), jedes Gate liest seinen Port aus EINER eigenen Variable, keine Probe setzt Spieler, Kamera oder Tier an ein Zahlen-Literal ohne BÜHNE, kein Wirt gibt eine Hülle in der alten Zeile (boxen statt teile), jede Gruppe mit Welt-Vorlagen entsorgt über die EINE Regel (_disposeSoulGroup), der Name der Stamm-Datei steht als Lese-Ziel nur in scripts/lib/stamm.cjs (${stammLeserDateien(root).length} Dateien gesehen).`
    );
}

main();
