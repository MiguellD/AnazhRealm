class AnazhRealm_bild_sicht {
    // ===== ATLAS · Bild/sicht — Szene-Tiefe · Spiegel · Feld-Pass · Panorama =====
    // DIE EINE SZENEN-TIEFE: Wasser (bis V18.529 der Modul-Knoten der linearen Tiefe) und Feld-Pass (ein zweiter
    // `viewportDepthTexture()`) zogen zwei Kopien derselben Szenen-Tiefe (gemessen 04.10.: zwei „szene:tiefenkopie" am
    // Szene-Ziel) — beide Leser lesen diesen EINEN Knoten. DAS TIEFEN-ABBILD (0710-1 P2, Runde 2, Frage 1): beide Leser
    // schreiben selbst Tiefe (Wasser `depthWrite`, der March seine Fragment-Tiefe), also braucht ihr Lesen eine Kopie im
    // Pass-Bruch — r184 kennt keinen nur-lesend angehängten Tiefen-Anhang. Aber keiner braucht sie Pixel für Pixel: das
    // Wasser rechnet den optischen Weg zum Grund (weiche Ufer), der March bricht an der Szenen-Tiefe ab (dahinter verwürfe
    // ihn der Tiefentest). Die volle Kopie (depth24plus, 7,9 MB bei 1080p) wird ein Abbild in halber BREITE, je Texel die
    // FERNSTE Tiefe seines waagrechten Pixel-Paars (r32float, 4,0 MB): der March läuft am Rand höchstens einen Pixel weiter
    // (der Test verwirft), das Wasser liest an der Kante eines Gegenstands im Wasser den Grund dahinter, nie den Gegenstand.
    // DIE ZEILE BLEIBT GANZ (Integration Welle L wasser × K host-vram, 08.10.): das Paar liegt in EINER Zeile — der Grund
    // entfernt sich mit der Bild-Zeile, nie innerhalb einer; das 2×2-Maximum las die Hälfte der Pixel eine Zeile weiter, und
    // das Wasser der Welle L (der Durchlass und das Ufer-Band aus dem optischen Weg) zeigte das: über hellem Grund 6 Stufen
    // dunkler als mit r184s Tiefe, am Pfahl 7 von 38 Kanten-Pixeln bis 14 Luma (gate:post-kette (e)/(f)); mit dem Paar 0
    // und 0. Gezeichnet im Pass-Bruch des Hauptbilds (`_tiefenAbbild`); der WebGL2-Rückfall und der Null-Renderer behalten
    // r184s Viewport-Tiefe.
    // DER WERT IST EIN SKALAR: r184s Viewport-Tiefe ist ein Knoten auf einer Tiefen-Textur (Typ float); das Abbild ist eine
    // r32float-Farbtextur, ihr Knoten liefert vec4 (d, 0, 0, 1). Roh weitergereicht, rechnete das Wasser seinen optischen Weg
    // als vec4 — der Durchlass (Beer-Lambert) weitete `vec3(wK)` und die Luma-Gewichte auf vec4 mit 1,0 und zählte die vierte
    // Komponente mit (gemessen 07.10., GTX 1060, Nord-Ufer: das Becken türkis statt grau, 99/131/116 → 114/166/147). Die
    // Leser bekommen `.x`; `_szeneTiefeKnoten` bleibt der Textur-Knoten (Zug, Zerleg-Linse, gate:post-kette).
    _szeneTiefe() {
        if (this._szeneTiefeWert) return this._szeneTiefeWert;
        const rend = this.state.renderer;
        const T = THREE.TSL;
        if (!rend || rend._isHeadlessNull || !rend.backend || rend.backend.isWebGPUBackend !== true) {
            this._szeneTiefeKnoten = T.viewportDepthTexture();
            this._szeneTiefeKnoten.defaultFramebuffer.name = "szene:tiefenkopie";
            this._szeneTiefeWert = this._szeneTiefeKnoten;
            return this._szeneTiefeWert;
        }
        const abbild = new THREE.DataTexture(new Float32Array(1), 1, 1, THREE.RedFormat, THREE.FloatType);
        abbild.name = "szene:tiefenabbild";
        // ein Ziel ohne hochgeladene Daten: r184 legt es an, gezeichnet wird es im Pass-Bruch
        abbild.isRenderTargetTexture = true;
        abbild.minFilter = THREE.NearestFilter;
        abbild.magFilter = THREE.NearestFilter;
        abbild.generateMipmaps = false;
        // JEDES PIXEL LIEST DAS PAAR, DAS ES ENTHÄLT (Gegenprüfung 0710-3): ganzzahlig, x / 2, y ganz. Vorher las `screenUV` mit
        // Nearest bei uv = (x + 0,5)/W eine Textur der Breite ceil(W/2) — bei UNGERADER Leinwand traf jedes ungerade x der
        // rechten Hälfte (ungerade Höhe: der unteren) den Nachbar-Block (x+1, x+2): neben einem Gegenstand vor dem Wasser las
        // das Wasser den Gegenstand, ein heller Saum von 1 px (Radeon, TRAA, 1921×1081: 57–85 von ~290 Kanten-Pixeln +8 Luma;
        // gate:post-kette (f), 321×241: 11 von 31 bis 45,5), der March verlor 1 px eines fernen Körpers.
        const knoten = T.texture(abbild).load(T.ivec2(T.screenCoordinate.xy).div(T.ivec2(2, 1)));
        // je Render EINMAL, ausgelöst vom ersten Leser, der zeichnet — hinter dem späten Zug der Sicht (E9, `_sichtAusloeser`)
        knoten.updateBeforeType = "render";
        knoten.updateBefore = (frame) => this._tiefenAbbild(frame, abbild, "leser");
        this._szeneTiefeKnoten = knoten;
        this._szeneTiefeWert = knoten.x;
        return this._szeneTiefeWert;
    }

    // DER SAUM GEGEN DIE TIEFE (Soft Particles, w12-brand-rauch): ein durchscheinender Körper ohne Tiefe (Rauch, Flamme) läuft
    // gegen die Szene aus, statt an ihr zu schneiden — 0 dort, wo er die Szene berührt, 1 ab `m` Metern (Knoten oder Zahl) davor,
    // der Abstand in Metern längs der Sicht aus derselben EINEN Szenen-Tiefe, die Wasser und Feld-Pass lesen (`_szeneTiefe`).
    _tiefenSaum(m) {
        const T = THREE.TSL;
        const meter = T.cameraFar.sub(T.cameraNear);
        return T.linearDepth(this._szeneTiefe())
            .sub(T.linearDepth(T.depth))
            .mul(meter)
            .div(T.max(T.float(m), T.float(1e-3)))
            .clamp(0, 1);
    }

    // DER ZUG DES TIEFEN-ABBILDS: im Hauptbild (Post-Kette oder Direktpfad — die Szene mit der Spiel-Kamera) bricht r184s
    // eigener Weg den Pass (`backend.copyFramebufferToTexture`: Pass beenden, auf demselben Encoder kopieren, mit `load` neu
    // beginnen); kopiert wird in eine 1×1-Attrappe der Szenen-Tiefe, und genau diese eine Encoder-Kopie wird zum Abbild-Pass
    // (ein Vollbild-Dreieck lädt je Pixel des Abbilds das waagrechte Paar der Szenen-Tiefe und schreibt sein Maximum). So
    // bleibt der Bruch
    // r184s Choreographie (gate:vendor-anker pinnt sie), und die Tiefe des Hauptbilds steht im Abbild, bevor der erste
    // Leser zeichnet.
    // ZWEI ZEITPUNKTE (E9 S5): "sicht" bricht vor dem späten Zug (die Pyramide misst darin), "leser" danach — Wasser,
    // Feld-Pass, Rauch-Saum, Spiegel lesen die Tiefe MIT den spät gezeichneten Haufen; zog die Sicht nichts spät, kein 2. Bruch.
    _tiefenAbbild(frame, abbild, punkt) {
        const st = this.state;
        const rend = frame.renderer;
        if (frame.scene !== st.scene || frame.camera !== st.camera) return;
        const ctx = rend._currentRenderContext;
        if (!ctx || !ctx.depthTexture) return;
        const A0 = this._tiefenAbbildGpu || {};
        if (punkt === "leser" && A0.render === frame.renderId && !A0.spaet) return;
        const be = rend.backend;
        const quelle = be.get(ctx.depthTexture).texture;
        if (!quelle) return;
        const w = Math.max(1, Math.ceil(quelle.width / 2)),
            h = Math.max(1, quelle.height);
        if (abbild.image.width !== w || abbild.image.height !== h) {
            abbild.image = { data: null, width: w, height: h };
            abbild.needsUpdate = true;
        }
        rend._textures.updateTexture(abbild);
        const ziel = be.get(abbild).texture;
        // der Satz des Abbilds ist ein Gedächtnis seines Gesetzes (`_gpuGedaechtnis`, schnee6): Gerät UND Text im Schlüssel — bis
        // hier merkte er sich ohne Schlüssel, ein neues Gerät oder ein Tausch des Texts zeichnete mit der alten Pipeline
        const code =
            "@group(0) @binding(0) var tiefe: texture_depth_2d;\n" +
            "@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {\n" +
            "    let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));\n" +
            "    return vec4f(p * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0), 0.0, 1.0);\n" +
            "}\n" +
            "@fragment fn fs(@builtin(position) p: vec4f) -> @location(0) vec4f {\n" +
            "    let q = vec2i(textureDimensions(tiefe)) - vec2i(1, 1);\n" +
            "    let b = vec2i(i32(p.x) * 2, i32(p.y));\n" +
            "    var d = 0.0;\n" +
            "    for (var i = 0; i < 2; i++) { d = max(d, textureLoad(tiefe, min(b + vec2i(i, 0), q), 0)); }\n" +
            "    return vec4f(d, 0.0, 0.0, 1.0);\n" +
            "}\n";
        const A = this._gpuGedaechtnis(this, "_tiefenAbbildGpu", [be.device, code], () => {
            const modul = be.device.createShaderModule({
                label: "szene:tiefenabbild",
                code,
            });
            // die 1×1-Attrappe der Szenen-Tiefe: r184 kopiert im Pass-Bruch in sie, die Kopie wird zum Abbild-Pass
            const bruch = new THREE.DepthTexture(1, 1);
            bruch.name = "szene:tiefenabbild:bruch";
            return {
                pipe: be.device.createRenderPipeline({
                    label: "szene:tiefenabbild",
                    layout: "auto",
                    vertex: { module: modul, entryPoint: "vs" },
                    fragment: { module: modul, entryPoint: "fs", targets: [{ format: "r32float" }] },
                    primitive: { topology: "triangle-list" },
                }),
                attrappe: bruch,
                rechteck: new THREE.Vector4(0, 0, 1, 1),
                quelle: null,
                ziel: null,
            };
        });
        if (A.quelle !== quelle || A.ziel !== ziel) {
            A.gruppe = be.device.createBindGroup({
                layout: A.pipe.getBindGroupLayout(0),
                entries: [{ binding: 0, resource: quelle.createView({ aspect: "depth-only" }) }],
            });
            A.ansicht = ziel.createView();
            A.quelle = quelle;
            A.ziel = ziel;
        }
        A.attrappe.type = quelle.format === "depth32float" ? THREE.FloatType : THREE.UnsignedIntType;
        rend._textures.updateTexture(A.attrappe);
        A.attrappeGpu = be.get(A.attrappe).texture;
        // die Marke für den Ziel-Zensus: die Kopie hierher findet nie statt, der Haken zeichnet sie ins Abbild
        if (A.attrappeGpu) A.attrappeGpu.__umleitung = "szene:tiefenabbild";
        // DER HAKEN AN DER ENCODER-KOPIE liegt EINMAL (Gegenprüfung 0710-3: vorher je Frame ein- und ausgehängt — jede
        // Zuweisung an `GPUCommandEncoder.prototype` verwirft, was der Motor über die Methode aller Aufrufer annahm); scharf
        // ist er nur für die Dauer des EINEN Bruchs (`A.scharf`, try/finally), jede andere Kopie fährt r184 unverändert.
        if (!A.haken) {
            const E = GPUCommandEncoder.prototype;
            const kopieRoh = E.copyTextureToTexture;
            E.copyTextureToTexture = function (von, nach, groesse) {
                if (!A.scharf || !nach || nach.texture !== A.attrappeGpu)
                    return kopieRoh.call(this, von, nach, groesse);
                const pass = this.beginRenderPass({
                    label: "szene:tiefenabbild",
                    colorAttachments: [
                        { view: A.ansicht, loadOp: "clear", storeOp: "store", clearValue: [1, 0, 0, 1] },
                    ],
                });
                pass.setPipeline(A.pipe);
                pass.setBindGroup(0, A.gruppe);
                pass.draw(3);
                pass.end();
                // DIE SICHT (Bild/tiefe): auf demselben Encoder, bevor der Szenen-Pass wieder beginnt — die Pyramide dieses
                // Bilds und der späte Zug der Bau-Sätze
                A.bruch(this);
                return undefined;
            };
            A.haken = true;
        }
        // der Schirm der Tiefe des Hauptbilds — die Pyramide der Sicht misst in ihm
        A.w = quelle.width;
        A.h = quelle.height;
        if (!A.bruch) A.bruch = (enc) => this._sichtTiefeBruch(enc, A);
        A.render = frame.renderId;
        A.spaet = false; // trägt der späte Zug Aufträge, setzt es der Bruch der Sicht (`_sichtTiefeBruch`)
        A.scharf = true;
        try {
            be.copyFramebufferToTexture(A.attrappe, ctx, A.rechteck);
        } finally {
            A.scharf = false;
        }
    }

    // DER TAUSCH DES TIEFEN-KNOTENS: die Leser der Szenen-Tiefe (der EINE Knoten `_szeneTiefe` — auf WebGPU das
    // Tiefen-Abbild, im Rückfall r184s ViewportDepthTextureNode) sind das Wasser (weiche Ufer) und der Feld-Pass (die
    // Tiefen-Grenze des Marchs). Wechselt der KNOTEN selbst (eine Linse tauscht `_szeneTiefeKnoten`/`_szeneTiefeWert` für
    // ein A/B in EINER Welt: gate:post-kette (e), die Werkbank), ändert sich der Shader-Graph beider Leser: das Wasser-
    // Material wird frisch gebaut (die Uniform-Werte reisen mit), der Feld-Pass fällt und baut sich im nächsten
    // Fern-Ring-Takt neu. Ein Größenwechsel braucht das nie — die neu angelegte TEXTUR desselben Knotens trägt die Diät
    // (Vorher-Textur-Wächter, `_diaetVorTextur`); der resize-Handler baute hier bis 0910-3 A einen Zwilling davon.
    _tiefenKnotenTausch() {
        const st = this.state;
        if (st.feldPass) this._feldPassDispose();
        const alt = st.hydroSurfaceMaterial;
        if (!alt) return 0;
        const altU = st.hydroSurfaceUniforms || {};
        st.hydroSurfaceMaterial = null;
        const neu = this._ensureHydroSurfaceMaterial();
        if (!neu) {
            st.hydroSurfaceMaterial = alt;
            return 0;
        }
        const neuU = st.hydroSurfaceUniforms || {};
        for (const k of Object.keys(altU)) {
            const a = altU[k],
                n = neuU[k];
            if (!a || !n || a === n || a.value == null) continue;
            if (n.value && typeof n.value.copy === "function") n.value.copy(a.value);
            else n.value = a.value;
        }
        // Szene (inkl. Bundles) UND die Chunk-Wasser-Ablage — ein gerade ausgehängtes Mesh nähme sonst das
        // entsorgte Material wieder mit in die Welt.
        let umgehaengt = 0;
        const haenge = (o) => {
            if (!o || o.material !== alt) return;
            o.material = neu;
            umgehaengt++;
            // jedes Bündel über dem Netz zeichnet neu (das Chunk-Wasser liegt in Untergruppen der Regions-Bündel)
            const riss = AnazhRealm.buendelStumm(o, AnazhRealm.buendelMarke(o), "bild-sicht _tiefenKnotenTausch");
            if (riss) this._bruchMelden(riss);
        };
        st.scene.traverse(haenge);
        if (st.voxelChunkWaterIso) for (const m of st.voxelChunkWaterIso.values()) haenge(m);
        alt.dispose();
        return umgehaengt;
    }

    // Der EINE Wasser-Shader für alle Iso-Wasser-Meshes (Ozean + See + Fluss): `aWave` ∈ [0,1]
    // (Ozean-Anteil, skaliert die Wellen; weich 0 am Ufer → kein Küsten-Riss), `aFlow` (Gefälle-
    // Tangente, die Strömung trägt das Bild stromab). Sonne/Licht/Fog speist `_applyDayNightToScene`.
    // DER WASSER-KÖRPER (K16, die Naht des Wassers): was die optisch tiefe Wassersäule zurückstreut, R∞ = 0,33 · b_b / (a + b_b)
    // je Kanal (Gordon 1975; a = die Absorption wK des Gesetzes, b_b = seine Rückstreuung `koerperStreu`, 1/m) — EINE Formel
    // für den Wasser-Stoff und jeden Fern-Leser (Ring, Feld-Pass). Bis K16 trug die Ferne ein eigenes Fern-Blau
    // (`FERN_FARBE.wasser`, 0x265273): der Fluss im Ring 4,8× heller als der gebaute (Luma 0,255 gegen 0,053).
    // DURCH DIE FLÄCHE (A12-n1): die Strahldichte unter Wasser tritt um n² verdünnt aus (L/n² bleibt über die Grenze erhalten;
    // n je Kanal aus der Stoff-Zeile wasser, `_wasserOptik` — bis w28 rückwärts aus dem eingetragenen Fresnel des Terrain-
    // Gesetzes, f0 0,02 → n 1,329 für jede Farbe) — der Körper zeigt R∞/n², den Fresnel (1 − F) legt der Blick darauf
    // (`_wasserBlick`). Bis A12-n1 trat er unverdünnt aus: 1,77× zu hell, das Blau des Körpers deckte das Bild im Spiegel
    // (der See zu blau, spiegelTreue an der Tafel 0,52).
    // DIE ZAHLEN DES KÖRPERS (unter-wasser): `wK` die Absorption a je Kanal, `koerperStreu` die Rückstreuung b_b (je Kanal oder
    // eine Zahl für alle) — die Welt reicht das Medium ihres Gewässers (`_wasserMedium`: a, bb aus gelaende-core
    // `gewaesserOptik`); bis unter-wasser die Look-Zahl `wK` und b_b 0,1 für jedes Wasser.
    static _wasserKoerper(WG, n) {
        const bb = (i) => (Array.isArray(WG.koerperStreu) ? WG.koerperStreu[i] : WG.koerperStreu);
        return WG.wK.map((k, i) => (0.33 * bb(i)) / (k + bb(i)) / (n[i] * n[i]));
    }
    // der Körper des Gewässer-Typs `art` (R∞/n² je Kanal) bei mittlerem Abfluss — der Wasser-Stoff, die Ferne
    _wasserKoerperArt(art) {
        const M = this._wasserMedium(0, 0, art);
        return AnazhRealm._wasserKoerper({ wK: M.a, koerperStreu: M.bb }, this._wasserOptik().n);
    }
    // DER TAKT DES KÖRPERS (plankton-gesetz): Körper und Durchlass je Typ im Wasser-Stoff folgen dem Medium des Typs jetzt (das
    // Plankton der Phase des Jahrs) — geschrieben nur, wenn das Medium wechselt (das Medium ist je Klasse EIN Objekt). Rufer: die
    // Tag-Nacht-Sprache (`_dayNightApplyLuft`).
    _wasserTypTakt() {
        const U = this.state.hydroSurfaceUniforms;
        const T = U && U.koerperTyp;
        if (!T) return;
        for (const art of Object.keys(T)) {
            const M = this._wasserMedium(0, 0, art);
            if (T[art].medium === M) continue;
            T[art].medium = M;
            T[art][0].value.set(...this._wasserKoerperArt(art));
            T[art][1].value.set(...M.kd);
        }
    }

    // DAS SPIEGEL-FELD (D10, der See spiegelt die Welt): n × n Zellen à texel m um das Auge aus dem GEBAUTEN Boden des Workers
    // (`spiegelFeldBacken`) — die Höhen (`tex`, RGBA-Halbfloat: die untere Fläche, Basis und Dach der Kronen-Schicht, ihre
    // Gestalt + 1), der Stoff der unteren Fläche (`stoffTex`, RGBA8: Albedo als Wurzel, die Art), die Farbe jeder Krone
    // (`laubTex`, je Gestalt eine Zeile) und die Höchste je Block (`hTex`). Die Zelle (I, J) liegt im Platz (I mod n,
    // J mod n): die Textur wiederholt sich, der Pass greift mit Welt-Koordinaten zu, und eine Drift backt nur die Streifen, die
    // das Fenster betreten — ihre Plätze sind sofort leer, nie die Zelle von früher.
    _spiegelFeld() {
        const st = this.state;
        if (st.spiegelFeld) return st.spiegelFeld;
        const K = AnazhRealm.SPIEGEL;
        const n = K.n;
        const leer = THREE.DataUtils.toHalfFloat(-30000);
        const daten = new Uint16Array(n * n * 4);
        for (let p = 0; p < daten.length; p += 4) daten[p] = daten[p + 1] = daten[p + 2] = leer;
        const tex = new THREE.DataTexture(daten, n, n, THREE.RGBAFormat, THREE.HalfFloatType);
        tex.name = "spiegel:feld";
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.minFilter = tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        tex.needsUpdate = true;
        // die Höchste je Block (der Sprung des Passes): nb × nb Blöcke im selben Wiederhol-Raster, leer −30 000 m
        const nb = n / K.block;
        const hoechste = new Float32Array(nb * nb).fill(-30000);
        const hTex = new THREE.DataTexture(hoechste, nb, nb, THREE.RedFormat, THREE.FloatType);
        hTex.name = "spiegel:hoechste";
        hTex.minFilter = hTex.magFilter = THREE.NearestFilter;
        hTex.generateMipmaps = false;
        hTex.needsUpdate = true;
        const stoff = new Uint8Array(n * n * 4);
        const stoffTex = new THREE.DataTexture(stoff, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
        stoffTex.name = "spiegel:stoff";
        stoffTex.minFilter = stoffTex.magFilter = THREE.NearestFilter;
        stoffTex.generateMipmaps = false;
        stoffTex.needsUpdate = true;
        // die Kronen-Farben als Halbfloat: eine Farbe trägt keine 32 bit (gate:ziel-zensus FORMAT, am Bach der Mess-Wiese)
        const laub = new Uint16Array(K.laubFarben * 4);
        const laubTex = new THREE.DataTexture(laub, K.laubFarben, 1, THREE.RGBAFormat, THREE.HalfFloatType);
        laubTex.name = "spiegel:laub";
        laubTex.minFilter = laubTex.magFilter = THREE.NearestFilter;
        laubTex.generateMipmaps = false;
        laubTex.needsUpdate = true;
        st.spiegelFeld = {
            n,
            texel: K.texel,
            daten,
            tex,
            nb,
            hoechste,
            hTex,
            stoff,
            stoffTex,
            laub,
            laubTex,
            leer,
            // der Bezug der Höhe (der Meeresspiegel): ±256 m um ihn trägt der Halbfloat auf 0,125 m
            bezug: Number.isFinite(st.waterLevel) ? st.waterLevel : 0,
            I0: null,
            J0: null,
            mitte: null,
            auftraege: [],
            imFlug: false,
            // die Antwort des Workers bis zu ihrem Eintrag im Takt (`_spiegelFeldTakt`)
            antwort: null,
            hMax: -30000,
            wasser: 0,
            baumZahl: -1,
            nachlese: 0,
            gestalten: new Map(),
            // die Kronen-Gestalten, die der Worker noch nicht kennt (`_spiegelKronen`)
            gestaltenNeu: [],
            // der Stand des Felds: jede Änderung einer seiner Texturen (der Pass liest ihn in seiner Signatur)
            stand: 0,
        };
        return st.spiegelFeld;
    }

    // DER TAKT DES SPIEGEL-FELDS (je Takt der Welt, vor dem Bild — nie im Bild selbst): driftet das Auge weiter als
    // SPIEGEL.drift, wandert das Fenster; stehen neue Kronen darin, backt die Nachlese es neu. Ein Auftrag fliegt zur Zeit und
    // nur, wenn der Worker keinen Chunk baut (das Streamen hat Vorrang, Lehre 13) und das erste Weltbild steht (die Ankunft
    // trägt keinen Spiegel); seine Antwort trägt der nächste Takt ein (`_spiegelFeldEintrag`) — ein Bild der ruhenden Welt
    // (die Bühne, eine Linse, die Werkbank zwischen Befehlen) bäckt nichts und sieht keine Antwort landen. Bestellt wird nur,
    // wenn der Faden den Stand trägt (`_voxelFadenTraegt`, das EINE Prädikat): bis w28-strom-haengt fragte der Takt den Ack
    // und bestellte auch bei ausgehängtem Faden — die Bestellung gebar einen Zwilling, der fortan den Boden trug.
    _spiegelFeldTakt() {
        const st = this.state;
        const rend = st.renderer;
        if (!st._weltbildDa || !st.camera || !rend || rend._isHeadlessNull || !this._voxelFadenTraegt()) return;
        const K = AnazhRealm.SPIEGEL;
        const S = this._spiegelFeld();
        const ant = S.antwort;
        if (ant) {
            S.antwort = null;
            S.imFlug = false;
            try {
                this._spiegelFeldEintrag(S, ant.a, ant.r);
            } catch (e) {
                this._stoffBruch("das Spiegel-Feld (der Eintrag einer Antwort)", e);
            }
        }
        const auge = st.camera.getWorldPosition(this._spiegelAuge || (this._spiegelAuge = new THREE.Vector3()));
        const jetzt = performance.now();
        if (!S.mitte || Math.hypot(auge.x - S.mitte[0], auge.z - S.mitte[1]) > K.drift) this._spiegelFeldFenster(auge);
        else if (!S.auftraege.length && !S.imFlug && jetzt - S.nachlese > K.nachleseMs) {
            const z = this._spiegelKronen(S.I0 * S.texel, S.J0 * S.texel, S.n * S.texel, S.n * S.texel, S, true);
            S.nachlese = jetzt;
            if (z !== S.baumZahl) {
                S.baumZahl = z;
                this._spiegelFeldAuftraege(S, S.I0, S.J0, S.n, S.n, false);
            }
        }
        if (S.imFlug || !S.auftraege.length || st.voxelWorkerPending.size > 0) return;
        const a = S.auftraege[0];
        const t = S.texel;
        const kr = this._spiegelKronen(a.i0 * t, a.j0 * t, a.w * t, a.h * t, S, false);
        S.auftraege.shift();
        S.imFlug = true;
        // jede Gestalt reist einmal: die, die der Worker noch nicht kennt
        const gestalten = S.gestaltenNeu.splice(0);
        this._voxelWorkerSpiegel({
            i0: a.i0,
            j0: a.j0,
            w: a.w,
            h: a.h,
            texel: t,
            bezug: S.bezug,
            wasserFarbe: this._fernWasserKoerper(),
            baeume: kr.baeume,
            bauten: kr.bauten,
            gestalten,
            block: AnazhRealm.SPIEGEL.block,
            kronenSaum: AnazhRealm.SPIEGEL.kronenSaum,
        })
            .then((r) => {
                // die Antwort wartet auf den Takt (im Flug bis zum Eintrag: `_weltOffen` zählt sie)
                S.antwort = { a, r };
            })
            .catch((e) => {
                S.imFlug = false;
                S.gestaltenNeu.unshift(...gestalten);
                this._stoffBruch("das Spiegel-Feld (Worker-Auftrag spiegel-feld)", e);
            });
    }

    // DER EINTRAG EINER ANTWORT (im Takt, `_spiegelFeldTakt`): Höhen, Stoff und die Höchste je Block des Auftrags `a` ins Feld.
    _spiegelFeldEintrag(S, a, r) {
        const n = S.n;
        const D = S.daten;
        // nur Zellen im HEUTIGEN Fenster (ein Auftrag aus einem verlassenen Fenster schreibt seine Schnittmenge)
        for (let j = 0; j < a.h; j++) {
            const J = a.j0 + j;
            if (J < S.J0 || J >= S.J0 + n) continue;
            const zeile = (((J % n) + n) % n) * n;
            for (let i = 0; i < a.w; i++) {
                const I = a.i0 + i;
                if (I < S.I0 || I >= S.I0 + n) continue;
                const o = (zeile + (((I % n) + n) % n)) * 4,
                    q = (j * a.w + i) * 4;
                // die Wasser-Zellen des Fensters zählen genau: der Platz verliert seine alte Art, gewinnt die neue
                S.wasser += (r.stoff[q + 3] === 1 ? 1 : 0) - (S.stoff[o + 3] === 1 ? 1 : 0);
                for (let k = 0; k < 4; k++) {
                    D[o + k] = r.hoehen[q + k];
                    S.stoff[o + k] = r.stoff[q + k];
                }
            }
        }
        const b = AnazhRealm.SPIEGEL.block,
            nb = S.nb,
            bw = a.w / b;
        for (let q = 0; q < r.hoechste.length; q++) {
            const I = a.i0 / b + (q % bw),
                J = a.j0 / b + Math.floor(q / bw);
            if (I < S.I0 / b || I >= (S.I0 + n) / b || J < S.J0 / b || J >= (S.J0 + n) / b) continue;
            S.hoechste[(((J % nb) + nb) % nb) * nb + (((I % nb) + nb) % nb)] = r.hoechste[q];
        }
        S.hTex.needsUpdate = true;
        S.stoffTex.needsUpdate = true;
        S.hMax = this._spiegelHoechsteAller(S);
        S.tex.needsUpdate = true;
        S.stand++;
    }

    // DAS FENSTER WANDERT: n × n Zellen um das Auge. Backen nur die Streifen, die neu ins Fenster treten (ihre Plätze leer,
    // bis der Worker sie füllt); offene Aufträge behalten ihren Teil im neuen Fenster (die Antwort schreibt ohnehin nur ihre
    // Schnittmenge) — ganz neu nur beim ersten Fenster oder einem Sprung über die Kante. Bis D10-n1 leerte jede Drift mit
    // offenen Aufträgen das ganze Feld: bei schneller Fahrt spiegelte der See den Himmel. Die Ecke liegt auf dem Raster der
    // Blöcke: jeder Auftrag trägt ganze Blöcke, ihre Höchste rechnet der Worker allein.
    _spiegelFeldFenster(auge) {
        const S = this._spiegelFeld();
        const n = S.n,
            t = S.texel,
            b = AnazhRealm.SPIEGEL.block;
        const I0 = b * Math.round((auge.x / t - n / 2) / b),
            J0 = b * Math.round((auge.z / t - n / 2) / b);
        const aI = S.I0,
            aJ = S.J0;
        const ganz = aI == null || Math.abs(I0 - aI) >= n || Math.abs(J0 - aJ) >= n;
        S.I0 = I0;
        S.J0 = J0;
        S.mitte = [(I0 + n / 2) * t, (J0 + n / 2) * t];
        const offen = S.auftraege.splice(0);
        if (ganz) {
            this._spiegelFeldAuftraege(S, I0, J0, n, n, true);
            return;
        }
        for (const a of offen) {
            const i0 = Math.max(a.i0, I0),
                i1 = Math.min(a.i0 + a.w, I0 + n),
                j0 = Math.max(a.j0, J0),
                j1 = Math.min(a.j0 + a.h, J0 + n);
            if (i1 > i0 && j1 > j0) S.auftraege.push({ i0, j0, w: i1 - i0, h: j1 - j0 });
        }
        // der Streifen der Spalten, die neu sind (über alle Zeilen), dann der der Zeilen über die alten Spalten
        const iA = I0 > aI ? aI + n : I0,
            iB = I0 > aI ? I0 + n : aI;
        if (iB > iA) this._spiegelFeldAuftraege(S, iA, J0, iB - iA, n, true);
        const jA = J0 > aJ ? aJ + n : J0,
            jB = J0 > aJ ? J0 + n : aJ;
        const sA = Math.max(I0, aI),
            sB = Math.min(I0 + n, aI + n);
        if (jB > jA && sB > sA) this._spiegelFeldAuftraege(S, sA, jA, sB - sA, jB - jA, true);
    }

    // Ein Rechteck der Zellen in Aufträge zu höchstens SPIEGEL.zeilen × n Zellen, nah am Auge zuerst; `leeren` setzt seine
    // Plätze sofort leer (A = −30 000 m: kein Strahl trifft dort, bis der Worker füllt).
    _spiegelFeldAuftraege(S, i0, j0, w, h, leeren) {
        const n = S.n,
            b = AnazhRealm.SPIEGEL.block;
        if (leeren) {
            for (let j = j0; j < j0 + h; j++) {
                const zeile = (((j % n) + n) % n) * n;
                for (let i = i0; i < i0 + w; i++) {
                    const o = (zeile + (((i % n) + n) % n)) * 4;
                    if (S.stoff[o + 3] === 1) S.wasser--;
                    S.daten[o] = S.daten[o + 1] = S.daten[o + 2] = S.leer;
                    S.daten[o + 3] = 0;
                    S.stoff[o] = S.stoff[o + 1] = S.stoff[o + 2] = S.stoff[o + 3] = 0;
                }
            }
            const nb = S.nb;
            for (let J = j0 / b; J < (j0 + h) / b; J++)
                for (let I = i0 / b; I < (i0 + w) / b; I++)
                    S.hoechste[(((J % nb) + nb) % nb) * nb + (((I % nb) + nb) % nb)] = -30000;
            S.hMax = this._spiegelHoechsteAller(S);
            S.tex.needsUpdate = true;
            S.hTex.needsUpdate = true;
            S.stoffTex.needsUpdate = true;
            S.stand++;
        }
        const zahl = Math.max(b, b * Math.floor((AnazhRealm.SPIEGEL.zeilen * n) / w / b));
        for (let j = j0; j < j0 + h; j += zahl) S.auftraege.push({ i0, j0: j, w, h: Math.min(zahl, j0 + h - j) });
        // die ganze Schlange nah am Auge zuerst (die Mitte des Fensters)
        const mi = S.I0 + n / 2,
            mj = S.J0 + n / 2;
        const ferne = (a) => Math.hypot(a.i0 + a.w / 2 - mi, a.j0 + a.h / 2 - mj);
        S.auftraege.sort((a, c) => ferne(a) - ferne(c));
    }

    // Die Höchste des ganzen Fensters (der Deckel des Passes, `hMax`): das Maximum der Höchsten je Block — sie fällt mit dem
    // Block, der das Fenster verlässt (bis D10-n1 wuchs sie mit jeder Antwort und fiel nie).
    _spiegelHoechsteAller(S) {
        let m = -30000;
        for (let q = 0; q < S.hoechste.length; q++) if (S.hoechste[q] > m) m = S.hoechste[q];
        return m;
    }

    // DIE KRONEN IM SPIEGEL: die stehenden Pflanzen im Rechteck (x0, z0, w, h; 20 m Rand für die Krone), wie das Bild sie
    // zeichnet — nah die Einträge um das Rechteck (die Plätze des Blocker-Netzes je Quadrat seiner kurzen Kante, Lehre 25: nie
    // der Bestand der Welt) mit der Gestalt ihrer Hülle (`_huelleG`), 64–384 m die Baum- und Strauch-Zellen der Streu
    // (`_spiegelStreuGestalt`). Jede Krone liest das Kronen-Buch (`_foundryBaumKrone`: die Krone, die der Foundry-Worker mit
    // dem Körper gebaut hat, Beipack `__krone`) — eine Pflanze ohne Krone im Buch zeichnet auch das Bild noch nicht (ihre
    // Höhen-Stufe lädt) und fehlt, bis die Nachlese sie zählt. Je Gestalt reisen einmal ihre Laub-Teile und ihre Farbe; die
    // Streu reist ohne Höhe (NaN: ihr Fuß ist der gebaute Boden des Workers, wie ihre Instanz auf dem Boden steht). `nurZahl`
    // zählt die Kronen des Rechtecks (die Nachlese). Bis D10-n2 leitete der Spiegel jede Kronen-Gestalt im Haupt-Faden ab
    // (`skelettDerGestalt`, am See bis 51 ms je Gestalt, der Takt bis 59 ms in einem Bild) und lief über den Bestand.
    _spiegelKronen(x0, z0, w, h, S, nurZahl) {
        const baeume = nurZahl ? null : [];
        const bauten = nurZahl ? null : [];
        let zahl = 0;
        if (!this._foundryEnabled()) return nurZahl ? 0 : { baeume: new Float32Array(0), bauten: new Float32Array(0) };
        const R = 20;
        const drin = (x, z) => x >= x0 - R && x <= x0 + w + R && z >= z0 - R && z <= z0 + h + R;
        const setze = (krone, x, y, z, s, th) => {
            zahl++;
            if (nurZahl) return;
            let gi = S.gestalten.get(krone);
            if (gi === undefined) {
                gi = krone.teile.length ? S.gestalten.size : -1;
                S.gestalten.set(krone, gi);
                if (gi >= 0) S.gestaltenNeu.push({ i: gi, teile: krone.teile, farbe: krone.farbe });
                // die Farbe der Krone in ihrer Zeile (`laubTex`): der Pass liest sie an der Gestalt der Schicht
                if (gi >= 0 && gi < S.laub.length / 4) {
                    const h = THREE.DataUtils.toHalfFloat;
                    S.laub.set([h(krone.farbe[0]), h(krone.farbe[1]), h(krone.farbe[2]), h(1)], gi * 4);
                    S.laubTex.needsUpdate = true;
                    S.stand++;
                }
            }
            if (gi >= 0) baeume.push(x, y, z, s, Math.cos(th), Math.sin(th), gi);
        };
        // die Einträge: je Quadrat der kurzen Kante entlang der langen eine Frage an die Plätze (ein Streifen von 768 × 32 m
        // fragte als EIN Quadrat das ganze Fenster)
        const kurz = Math.max(Math.min(w, h), 1),
            lang = Math.max(w, h);
        const stuecke = Math.max(1, Math.round(lang / kurz));
        const nah = S.nah || (S.nah = []),
            gesehen = S.nahGesehen || (S.nahGesehen = new Set());
        nah.length = 0;
        gesehen.clear();
        for (let q = 0; q < stuecke; q++) {
            const c = ((q + 0.5) * lang) / stuecke;
            const n0 = nah.length;
            const weite = Math.max(lang / stuecke, kurz) / 2 + R;
            this._blockerUmPlatz(w >= h ? x0 + c : x0 + w / 2, w >= h ? z0 + h / 2 : z0 + c, weite, nah);
            let k = n0;
            for (let i = n0; i < nah.length; i++)
                if (!gesehen.has(nah[i])) {
                    gesehen.add(nah[i]);
                    nah[k++] = nah[i];
                }
            nah.length = k;
        }
        if (!S.arten) S.arten = new WeakMap();
        const tab = this._foundry && this._foundry.recipes;
        for (const e of nah) {
            const p = e.position;
            // DER BAU IM SPIEGEL (w28 Glasturm): ein stehender Bau reist mit den Kästen seines Box-Satzes (`_spiegelBauKaesten`,
            // dieselbe Gestalt, die den Leib hält) — der Strahl, der den Schirm verlässt, trifft im Feld die
            // Wand des Hauses gegenüber, nie den Wald dahinter (der Glasturm am Markt spiegelte Wald und Wiese hinter dem
            // Nachbarhaus, Radeon 3.12.: grüne Fläche der Turm-Wand 11,8 %). Was wandert (der Wagen, der freie Körper) und die
            // Natur (ihre Krone trägt sie) reisen nicht als Bau.
            if (
                p &&
                e.blockerAABBs &&
                e.blockerAABBs.length &&
                drin(p.x, p.z) &&
                !e._frei &&
                !(e.affordances && e.affordances.moveable) &&
                !this._istNatur(e)
            ) {
                zahl++;
                if (!nurZahl) this._spiegelBauKaesten(e, bauten);
                continue;
            }
            if (!p || !Number.isInteger(e._huelleG) || !drin(p.x, p.z)) continue;
            // je Eintrag gemerkt: sein Preset, wenn es wächst (Baum, Strauch), seine Welt-Skala und die Krone seiner Gestalt —
            // neu gelesen, wenn die Gestalt der Hülle oder die Prägung wechselt
            let a = S.arten.get(e);
            if (a === undefined) {
                const pr = this._foundryPresetForEntry(e);
                const rec = pr && tab ? tab[pr] : null;
                a =
                    rec && (rec.kind === "tree" || rec.kind === "shrub")
                        ? { preset: pr, k: this._studioWeltSkala(e) }
                        : null;
                S.arten.set(e, a);
            }
            if (!a) continue;
            if (a.g !== e._huelleG || a.ov !== e.studioOv) {
                a.g = e._huelleG;
                a.ov = e.studioOv;
                a.krone = undefined;
            }
            if (!a.krone) a.krone = this._foundryBaumKrone(a.preset, a.g, this._artifactStudioOv(e));
            if (!a.krone) continue;
            const s = (Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1) * a.k;
            setze(a.krone, p.x, p.y - 0.5, p.z, s, Number.isFinite(e.rotationY) ? e.rotationY : 0);
        }
        const regionen = this.state.scatterRegions;
        const regM = AnazhRealm.SCATTER.regionM;
        if (regionen instanceof Map)
            for (const region of regionen.values()) {
                // eine Region, die das Rechteck samt Rand nicht berührt, fragt keine Zelle
                const rx = region.regX * regM,
                    rz = region.regZ * regM;
                if (rx > x0 + w + 2 * R || rx + regM < x0 - 2 * R || rz > z0 + h + 2 * R || rz + regM < z0 - 2 * R)
                    continue;
                for (const zelle of region.cells || []) {
                    if (!zelle || !drin(zelle.x, zelle.z) || zelle.form === "boden" || zelle.wartet) continue;
                    const sg = this._spiegelStreuGestalt(zelle, S);
                    if (!sg) continue;
                    // die Krone der Gestalt wechselt nie (das Buch räumt nie): einmal gefunden, gemerkt — bis die Zelle die
                    // Gestalt ihres Orts wechselt (`_spiegelStreuGestalt`)
                    if (!sg.krone) sg.krone = this._foundryBaumKrone(sg.preset, sg.g, null);
                    if (sg.krone) setze(sg.krone, sg.x, NaN, sg.z, sg.s, sg.yaw);
                }
            }
        return nurZahl ? zahl : { baeume: new Float32Array(baeume), bauten: new Float32Array(bauten) };
    }
    // Die Kästen eines Baus für das Spiegel-Feld (`_spiegelKronen`): je Box seines Box-Satzes (`blockerAABBs`) [Mitte x, z,
    // Halbachse u (x, z), Halbachse v (x, z), Oberkante, Albedo linear r, g, b] — achsparallel, die Albedo die Farbe der Zeile
    // ihres Stoffs (`state.materials[stoff]`, im Arbeitsraum linear).
    _spiegelBauKaesten(e, out) {
        const mats = this.state.materials || {};
        const merk = this._spiegelBauFarbe || (this._spiegelBauFarbe = new Map());
        const c = this._spiegelBauC || (this._spiegelBauC = new THREE.Color());
        for (const b of e.blockerAABBs) {
            if (!b || !(b.maxX > b.minX) || !(b.maxZ > b.minZ) || !Number.isFinite(b.topY)) continue;
            const m = mats[b.stoff] || mats.stein;
            let f = merk.get(m);
            if (!f) {
                c.setHex(m && typeof m.color === "number" ? m.color : 0x808080);
                f = [c.r, c.g, c.b];
                merk.set(m, f);
            }
            const hx = (b.maxX - b.minX) / 2,
                hz = (b.maxZ - b.minZ) / 2;
            out.push(b.minX + hx, b.minZ + hz, hx, 0, 0, hz, b.topY, f[0], f[1], f[2]);
        }
    }

    // DIE GESTALT EINER STREU-ZELLE im Spiegel (gemerkt je Zellen-Datensatz): ihr Preset, die Gestalt, die Drehung und der Ort,
    // die ihre Materialisierung trägt (`_scatterMaterializeCell`: der EINE Streu-Same → `_foundryVariantFor`, dieselbe Gestalt
    // auf jeder Bahn), die Skala × die Welt-Skala des Presets. Null für Zellen ohne Baum oder Strauch der Foundry. Das
    // Gedächtnis gilt, solange die Zelle ihre Gestalt trägt — antwortet ihr Ort neu, materialisiert sie neu (`_tickScatterLod`).
    _spiegelStreuGestalt(zelle, S) {
        if (!S.zellen) S.zellen = new WeakMap();
        let sg = S.zellen.get(zelle);
        if (sg !== undefined && (sg === null || sg.g === zelle.gestalt)) return sg;
        sg = null;
        const preset = Number.isInteger(zelle.gestalt) ? this._foundryPresetFor(zelle.species) : null;
        const rec = preset && this._foundry && this._foundry.recipes ? this._foundry.recipes[preset] : null;
        if (rec && (rec.kind === "tree" || rec.kind === "shrub")) {
            const k = this._foundryWorldScaleMatrix(preset).elements[0];
            sg = {
                preset,
                g: zelle.gestalt,
                x: zelle.x,
                z: zelle.z,
                s: zelle.scale * (Number.isFinite(k) && k > 0 ? k : 1),
                yaw: Number.isFinite(zelle.yaw) ? zelle.yaw : 0,
                krone: undefined,
            };
        }
        S.zellen.set(zelle, sg);
        return sg;
    }

    // DIE LAGE IM SCHIRM (w28-lichtschacht): Welt → Schirm-UV, das EINE Gesetz jedes Lesers, der einen Punkt der Welt im Bild
    // sucht — `x`, `y` die NDC des Punkts (Clip ÷ w), die Schirm-UV die von r184s `screenUV`: oben links, y nach UNTEN (WebGPU
    // fragCoord; unter WebGL2 dreht ScreenNode die Zeile, `h − y`). Aus TSL-Knoten ein Knoten, aus Zahlen zwei Zahlen (die CPU,
    // `Vector3.project`). Bis hier rechnete jeder Leser selbst, die Godrays (`_loopRender`) y nach OBEN: ihr Marsch lief zur an
    // der Bildmitte gespiegelten Sonne — im Raum stiegen die Strahlen vom Fenster an die Decke (Dachfuge 16.11., GTX 6f3c713d,
    // 17 Uhr: Mittel der hellen Pixel 0,6741, ohne Godrays 0,0752).
    static _schirmUV(x, y) {
        if (typeof x === "number") return [x * 0.5 + 0.5, 0.5 - y * 0.5];
        return THREE.TSL.vec2(x.mul(0.5).add(0.5), THREE.TSL.float(0.5).sub(y.mul(0.5)));
    }

    // DER LESER DES SPIEGELS (D10): das Ziel des Passes, die Ansicht, aus der er rechnete (der Wasser-Stoff reprojiziert seinen
    // Welt-Punkt in sie — der Pass läuft nach dem Bild, das Wasser liest ihn im nächsten), und ob er lief. Angelegt mit dem
    // Wasser-Stoff in 1/teil des Schirms (`_spiegelZielMass`).
    _spiegelLeser() {
        const st = this.state;
        if (st.spiegelLeser) return st.spiegelLeser;
        const T = THREE.TSL;
        const m = this._spiegelZielMass();
        const rt = new THREE.RenderTarget(m.w, m.h, {
            type: THREE.HalfFloatType,
            depthBuffer: false,
        });
        rt.name = rt.texture.name = "spiegel:strahl";
        rt.texture.minFilter = rt.texture.magFilter = THREE.LinearFilter;
        rt.texture.generateMipmaps = false;
        // Ansicht und Schalter wechseln je Bild: sie reisen in der GETEILTEN renderGroup (`_uniformHeimatTeilen`, das Pflicht-Paar
        // der Observer-Diät) — als Objekt-Uniform fror der Wasser-Satz die Ansicht seines ersten Bilds ein (D10-n1: der Spiegel
        // stand nur im linken Viertel des Schirms, der Rest las den Himmel)
        st.spiegelLeser = Object.assign(
            { rt },
            this._uniformHeimatTeilen({ vp: T.uniform(new THREE.Matrix4()), an: T.uniform(0) })
        );
        return st.spiegelLeser;
    }

    // DER GLANZ EINES PIXELS (material.K4, das Glanz-Ziel des Szenen-Passes): wie sehr die gezeichnete Fläche spiegelt — 1 bis
    // zur Rauheit `glanzRauheit[0]`, 0 ab `glanzRauheit[1]`, der Klarlack (Lack, Klingen-Stahl) mit seiner eigenen. Nur ein
    // Stoff, der Glanz trägt, spiegelt: r184 setzt `specularColor` in jedem Standard- und Physical-Stoff (0,04 bzw. aus ior);
    // ein Basic- oder Lambert-Stoff (Wasser, Himmel, Funken, Schatten-Quads) setzt ihn nie, seine Variable bleibt WGSL-null.
    // Das Wasser erkennt der Pass an seiner Zelle (`_spiegelPass`).
    _glanzKnoten() {
        const T = THREE.TSL;
        const [a, b] = AnazhRealm.SPIEGEL.glanzRauheit;
        const glatt = (r) => T.float(1).sub(T.smoothstep(a, b, r));
        const g = T.max(glatt(T.roughness), T.clearcoat.mul(glatt(T.clearcoatRoughness)));
        const traegt = T.max(T.specularColor.r, T.max(T.specularColor.g, T.specularColor.b)).greaterThan(1e-3);
        return T.vec4(T.select(traegt, g, T.float(0)), 0, 0, 1);
    }

    // DIE EINE UMGEBUNG (material.K4, `scene.environmentNode`): was jeder Standard- und Physical-Stoff spiegelt — Glas, Lack,
    // Metall, nasser Stein —, aus EINER Quelle mit dem Wasser: der Spiegel-Pass (`_spiegelPass`, das Ziel des Lesers) am
    // Welt-Punkt des Fragments in der Ansicht seines Laufs, wo er die Fläche deckte, sonst der Himmel der EINEN Atmosphäre
    // (die PMREM-Umgebung, `_skyEnvRT`) in Richtung und Stufe, die r184s Umgebungs-Licht reicht (`getUV`, `getTextureLevel`).
    // Der Spiegel trägt nur die glatte Fläche (Gewicht 1 − smoothstep(`glanzRauheit`) der Stufe, wie sein Glanz-Ziel); das
    // Umgebungs-Licht (Stufe 1, die Bestrahlung) liest den Himmel und unten den gezeichneten Boden (schatten.K4). Bis
    // material.K4 spiegelte jeder Stoff außer dem Wasser den Himmel ohne Szene (die IBL des PMREM).
    _spiegelUmgebung(quelle) {
        if (this._spiegelUmgebungK) return this._spiegelUmgebungK;
        this._spiegelUmgebungQuelle = quelle;
        const T = THREE.TSL;
        const L = this._spiegelLeser();
        // EIN Knoten des Himmels für jeden Stoff (wie r184s Umgebung): er frischt seine PMREM-Stufen einmal je Render; die
        // Umgebung trägt den Himmel je Einheit des Lichts, das Licht jetzt reist in der geteilten Gruppe — das EINE Gesetz der
        // Umgebung der Stoffe (welt-licht.js `himmelDerStoffe`), dasselbe, das die Bühne der Studios jedem Stoff reicht
        const U = this._atmoLutBau().U;
        const himmel = __weltLicht.himmelDerStoffe(quelle, U);
        const [a, b] = AnazhRealm.SPIEGEL.glanzRauheit;
        const N = Object.getPrototypeOf(THREE.InstanceNode);
        // DIE UNTERE HEMISPHÄRE (schatten.K4, `_rueckstrahlHalbraum`, dasselbe Gesetz wie das Licht der Welt): in der Bestrahlung
        // (r184 reicht die Stufe als Konstante, die Richtung ist die Normale) ersetzt der gezeichnete Boden den Boden der
        // Atmosphäre — gewichtet mit dem Anteil des Halbraums unter dem Horizont, den die Fläche sieht, (1 − n.y)/2: der Boden
        // selbst empfängt nichts von sich, die senkrechte Wand die Hälfte, die Unterseite alles. DIE BESTRAHLUNG ERKANNT: r184
        // reicht ihre Stufe als Variable über der Konstanten 1 (`float(1)` in einer VarNode, gelesen am Vendor 03.11.) — bis
        // dahin fragte der Zweig nur `isConstNode`, nahm nie, und jede Bestrahlung las den Spiegel mit dem Gewicht 0 (eine Abtastung je Fragment für nichts).
        const wirt = this;
        const konstant = __weltLicht.stufeKonstant;
        class SpiegelUmgebung extends N {
            constructor() {
                super("vec3");
                this.umgebungGen = wirt._umgebungGenZahl = (wirt._umgebungGenZahl | 0) + 1;
                // der Satz der Uniformen, den dieser Knoten in jeden Stoff goss (`himmelDerStoffe`: PMREM × `U.licht`) — der Nerv
                // `_umgebungTot` liest an ihm, ob ein Stoff auf dem lebenden Satz der Tafeln steht
                this.atmoU = U;
            }
            setup(builder) {
                // die Umgebung einer älteren Fassung (die der Szene, `_umgebungNeuBauen`) gießt die von jetzt: ein Stoff, der nach dem
                // Tausch neu baut, trägt das Gesetz von jetzt
                const jetzt = wirt._spiegelUmgebungK;
                if (jetzt && jetzt.umgebungGen > this.umgebungGen) return jetzt;
                wirt._umgebungGoss(builder.material);
                const stufe = builder.context.getTextureLevel ? builder.context.getTextureLevel(this, builder) : null;
                if (!stufe) return himmel;
                if (konstant(stufe)) {
                    // die Bestrahlung: der Himmel, den der Grat dem Empfänger lässt (`_horizontHimmel`, ferne.K4), und der Boden;
                    // die Strahlung im Band des Grats ist die Himmels-Sicht der Atmosphäre selbst (die Luft bindet ihre Tafel in
                    // jedem Stoff schon)
                    const n = builder.context.getUV(this, builder);
                    // der Ort des Empfängers: die Schatten-Position seines Stoffs (der Ring: der Boden des Gesetzes), sonst
                    // positionWorld — `shadowPositionWorld` steht nur in Stoffen, die Schatten empfangen. Der Grat nimmt nur, wo
                    // der Renderer Schatten zeichnet (`_wirftImStoff`: unter kienspan ruht die Karte)
                    const ort = builder.material.receivedShadowPositionNode || T.positionWorld;
                    // der Himmel als Füll-Licht trägt den Ton des Bands (D75, `bestrahlungTonKnoten`), der Boden darunter seinen eigenen:
                    // das Band trifft nur den Himmel — der Boden der Atmosphäre, den der Rückstrahl gleich ersetzt, steht außerhalb
                    const RL = wirt._rueckstrahlLeser();
                    const frei = __weltLicht.bestrahlungTonKnoten(
                        wirt._wirftImStoff(T.max(himmel.sub(wirt._horizontHimmel(ort, n)), T.vec3(0)), himmel),
                        RL.atmo.mul(RL.an).mul(T.float(1).sub(n.y).mul(0.5))
                    );
                    // DER BAU NIMMT DEN HIMMEL (w28-innenlicht): unter einer Decke trägt die Bestrahlung das Raum-Licht ihres
                    // Körpers (`_raumHimmel`, die EINE Zahl des Gesetzbuchs); der Boden — der gezeichnete, Boden der Atmosphäre
                    // und Rückstrahl zusammen, `boden` × `an` — seinen eigenen Faktor (`_raumUnten`): im Raum und unter dem Dach
                    // sieht die Untersicht den Boden des Raums, nicht den besonnten
                    const raum = wirt._raumHimmel(T);
                    const boden = RL.boden.mul(RL.an).mul(T.float(1).sub(n.y).mul(0.5));
                    return T.max(
                        wirt
                            ._rueckstrahlHalbraum(frei, n)
                            .mul(raum)
                            .add(boden.mul(wirt._raumUnten(T).sub(raum))),
                        T.vec3(0)
                    );
                }
                // die Strahlung (der Spiegel der glatten Fläche): im Raum spiegelt sie den Himmel des Raums, nicht den von draußen
                const raum = wirt._raumHimmel(T);
                const clip = L.vp.mul(T.vec4(T.positionWorld, 1));
                const w = T.max(clip.w, 1e-4);
                const uv = AnazhRealm._schirmUV(clip.x.div(w), clip.y.div(w));
                const drin = T.step(0, uv.x).mul(T.step(uv.x, 1)).mul(T.step(0, uv.y)).mul(T.step(uv.y, 1));
                const k = drin
                    .mul(T.step(0, clip.w))
                    .mul(L.an)
                    .mul(T.float(1).sub(T.smoothstep(a, b, stufe)));
                const sp = T.texture(L.rt.texture, uv).level(T.float(0));
                return sp.rgb.mul(k).add(himmel.mul(raum).mul(T.float(1).sub(sp.a.mul(k))));
            }
        }
        this._spiegelUmgebungK = T.nodeObject(new SpiegelUmgebung());
        return this._spiegelUmgebungK;
    }

    // DER FADEN DER UMGEBUNG (der Tausch eines Buchs der Wurzel, `WURZEL_FAEDEN`): der Knoten der Umgebung goss beim Bau das Gesetz
    // des Lichts (`himmelDerStoffe`, `bestrahlungTonKnoten`), jeder Stoff der Szene goss den Knoten in seinen Shader — der Faden baut
    // den Knoten neu aus dem Namensraum von jetzt und lässt jeden Stoff der Szene neu bauen (`needsUpdate`); die Zahlen der CPU, die
    // ein Stempel hält (`_himmelsIrradianz`), rechnen neu. Zurück: die Zahl der neu gebauten Stoffe.
    // IN SCHEIBEN ÜBER DIE BILDER (diaet6 7.12.; wie `_werkStoffNeu`): bis hier trat der neue Knoten an die Stelle der Szene — r184
    // trägt die Kennung der Umgebung der Szene im Schlüssel JEDES Render-Objekts (`Nodes.getCacheKey`, `customCacheKey` = id), und
    // alle Programme bauten im selben Bild neu (4496, Tausch stoff-dach.js: 16 Pipelines, 55 Programme, Bildzeit 50 → 206 ms,
    // SELBST-RÜCKZUG). Jetzt bleibt der Knoten der Szene stehen; jeder Stoff, der die Umgebung GOSS (`_umgebungGoss`), nimmt den neuen
    // als eigenen (`envNode`, r184 MeshStandardNodeMaterial.setupEnvironment liest ihn vor dem der Szene: sein Schlüssel wechselt, nur
    // er baut neu) — `UMGEBUNG_JE_BILD` Stoffe je Bild; ein Stoff, der danach neu baut, gießt über den Knoten der Szene den von jetzt
    // (`setup`). Band: Unreal, PSO Precaching (Epic 2023) — Programme entstehen verteilt statt im Bild, das sie braucht.
    _umgebungNeuBauen() {
        const sc = this.state.scene;
        const alt = this._spiegelUmgebungK;
        // die Szene steht auf einer Fassung der EINEN Umgebung (jede Fassung dieses Buchs, auch die einer Seite, die vor diesem
        // Faden lud — dieselbe Klasse beim Namen), nie auf einer fremden
        const unsere = (k) => !!k && (k === alt || (k.constructor && k.constructor.name === "SpiegelUmgebung"));
        if (!sc || !alt || !unsere(sc.environmentNode)) return 0;
        this._spiegelUmgebungK = null;
        const neu = this._spiegelUmgebung(this._spiegelUmgebungQuelle);
        this._himmelsIrrStempel = null;
        // die Stoffe, die den Knoten gossen (das Verzeichnis), und JEDER Standard-Stoff der Szene, der auf einem toten Satz der
        // Tafeln steht (`_umgebungTot`) — bis hier nahm eine Seite mit Verzeichnis nur dessen Stoffe: an der 4851 standen 47 im
        // Verzeichnis, 405 Stoffe der Szene lasen die Umgebung, 358 blieben auf den toten Uniformen eines Rücktauschs (nacht2 8.12.)
        const stoffe = new Set();
        const R = this._umgebungStoffe;
        if (R)
            for (const ref of [...R]) {
                const m = ref.deref();
                if (m) stoffe.add(m);
                else R.delete(ref);
            }
        for (const m of this._umgebungTot().stoffe) stoffe.add(m);
        // DER KNOTEN DER SZENE BLEIBT (seine Kennung steht im Schlüssel jedes Render-Objekts), aber er trägt die Klasse von jetzt: ein
        // Knoten aus einer Fassung vor der Weiterleitung (ohne `umgebungGen`) reicht im Bau nie an den neuesten weiter — jeder Stoff,
        // der später ohne eigene Umgebung baut, goss sonst seine toten Uniformen. Mit der Klasse von jetzt und der Fassung 0 gibt
        // sein `setup` den neuesten Knoten (`jetzt`), und er nennt dessen Satz
        const szene = sc.environmentNode;
        if (!(szene.umgebungGen >= 0)) {
            Object.setPrototypeOf(szene, Object.getPrototypeOf(neu));
            szene.umgebungGen = 0;
        }
        if (szene !== neu) szene.atmoU = neu.atmoU;
        // nie einen fremden eigenen Knoten der Umgebung (ein Stoff mit eigener envNode behält ihn)
        const reihe = [...stoffe].filter((m) => !m.envNode || unsere(m.envNode));
        const lauf = (this._umgebungLauf = (this._umgebungLauf | 0) + 1);
        const Z = (this._umgebungScheiben = { stoffe: reihe.length, bilder: 0 });
        const scheibe = () => {
            if (lauf !== this._umgebungLauf) return;
            for (let i = 0; i < AnazhRealm.UMGEBUNG_JE_BILD && reihe.length; i++) {
                const m = reihe.shift();
                m.envNode = neu;
                m.needsUpdate = true;
            }
            Z.bilder++;
            if (reihe.length) requestAnimationFrame(scheibe);
        };
        scheibe();
        return Z.stoffe;
    }
    // DER NERV DER TOTEN UMGEBUNG (nacht2 8.12.): jeder Standard-Stoff der Szene, dessen Umgebung (sein eigener Knoten, sonst der der
    // Szene) auf einem anderen Satz Uniformen gegossen wurde als dem lebenden der Tafeln (`state.atmoLut.U`, den der Takt schreibt) —
    // ein Knoten ohne Satz (gegossen vor diesem Nerv) zählt als tot. → { stoffe, n } (n die Zahl der Stoffe auf toten Uniformen)
    _umgebungTot() {
        const sc = this.state.scene;
        const A = this.state.atmoLut;
        const stoffe = [];
        if (!sc || !A) return { stoffe, n: 0 };
        const gesehen = new Set();
        sc.traverse((o) => {
            for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) {
                if (!m || !m.isMeshStandardMaterial || gesehen.has(m)) continue;
                gesehen.add(m);
                const k = m.envNode || sc.environmentNode;
                if (k && k.constructor && k.constructor.name === "SpiegelUmgebung" && k.atmoU !== A.U) stoffe.push(m);
            }
        });
        return { stoffe, n: stoffe.length };
    }
    // DER STOFF GOSS DIE UMGEBUNG (`SpiegelUmgebung.setup`, je Bau einmal): das Verzeichnis, das `_umgebungNeuBauen` neu baut
    _umgebungGoss(m) {
        if (!m) return;
        const W = this._umgebungGegossen || (this._umgebungGegossen = new WeakSet());
        if (W.has(m)) return;
        W.add(m);
        (this._umgebungStoffe || (this._umgebungStoffe = new Set())).add(new WeakRef(m));
    }

    // DER PASS DES SPIEGELS (D10, A1): je Pixel in 1/teil der Ausgabe, dessen Tiefe (der Szenen-Pass, das GEZEICHNETE Wasser)
    // an einer Wasser-Zelle des Felds liegt, der gespiegelte Strahl ZUERST im Bild (die Tiefe und Farbe des Szenen-Passes:
    // jede gezeichnete Gestalt lagetreu, A1 — bis dahin spiegelte nur, was das Feld kannte: Boden und die Kronen im Kronen-Buch
    // auf 2-m-Zellen, A0 an der Tafel ein Baum, blockig, spiegelTreue 0,318), dann jenseits des Schirms gegen die Höhe des
    // Felds — `schritte` Schritte: über der
    // Höchsten des Blocks der Sprung an seinen Rand, darunter Lipschitz-Schritte gegen die Rest-Höhe (höchstens `fein` Zellen),
    // `halbierungen` und die Sekante; am Treffer die Albedo im
    // Licht der Welt (`_weltLicht` an der Normale des Felds) unter der EINEN Luft längs des
    // gespiegelten Wegs. Ausgabe (Strahlung, Treffer); ohne Versatz je Pixel (die Zeit-Auflösung mittelt Kanten, kein Rauschen).
    // DER EINE SPIEGEL (material.K4): derselbe Strahl trägt jede glänzende Fläche (das Glanz-Ziel des Szenen-Passes,
    // `_glanzKnoten`) — gespiegelt an der Normale ihrer Tiefe statt an der Waagrechten des Wassers, ihr Bild vor ihrer Ebene;
    // jeder Standard- und Physical-Stoff liest ihn über die EINE Umgebung (`_spiegelUmgebung`), das Wasser wie bisher.
    _spiegelPass() {
        const st = this.state;
        if (st.spiegelPass) return st.spiegelPass;
        const T = THREE.TSL;
        const { Fn, Loop, If, Break, float, vec2, vec3, vec4, uniform, texture, screenUV, max, abs, smoothstep, mix } =
            T;
        const { normalize, dot, ivec2, select, floor, mod, step, min, exp, Continue } = T;
        const K = AnazhRealm.SPIEGEL;
        const HG =
            AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
        const S = this._spiegelFeld();
        const L = this._spiegelLeser();
        const WL = this._weltLicht();
        // die EINE Luft (Pflicht jeder Szene: `_luftEnsure` legt sie an, der Pass läuft nur mit Szene und Szenen-Pass)
        this._luftEnsure();
        const luft = st.luft;
        const tiefe = T.texture(st.scenePass.getTextureNode("depth").value);
        // die Tiefe der Szene OHNE das Wasser (das Abbild `_szeneTiefe`, sein Fernstes je waagrechtem Paar): woran der Treffer
        // erkennt, dass er Wasser ist — fehlt es (kein WebGPU-Abbild), bricht der Pass laut
        this._szeneTiefe();
        const abbildTex = this._szeneTiefeKnoten && this._szeneTiefeKnoten.value;
        if (!abbildTex || abbildTex.name !== "szene:tiefenabbild")
            throw new Error("SPIEGEL-PASS: das Tiefen-Abbild der Szene (`_szeneTiefe`) fehlt");
        const abbild = T.texture(abbildTex);
        // DER GLANZ DES BILDS (material.K4, `_glanzKnoten`): woran der Pass jede spiegelnde Fläche erkennt, die nicht Wasser ist —
        // fehlt das Ziel (der Szenen-Pass ohne MRT), bricht der Pass laut
        const glanzTex = st.scenePass._textures && st.scenePass._textures.glanz;
        if (!glanzTex || glanzTex.format !== THREE.RedFormat)
            throw new Error("SPIEGEL-PASS: das Glanz-Ziel des Szenen-Passes (`_glanzKnoten`) fehlt");
        const glanzBild = T.texture(glanzTex);
        // das Bild des Szenen-Passes (linear, vor Zeit-Auflösung und Tönung): der Spiegel liest die Strahlung, die es zeichnet
        const farbe = st.scenePass.getTextureNode().value;
        const webgpuRaum = st.renderer.coordinateSystem === THREE.WebGPUCoordinateSystem;
        const U = {
            invVP: uniform(new THREE.Matrix4()),
            // die Rückrechnung um das Auge (Projektion × Drehung der Ansicht, ohne ihre Lage): die Normale der glänzenden Fläche
            invVPr: uniform(new THREE.Matrix4()),
            vp: uniform(new THREE.Matrix4()),
            auge: uniform(new THREE.Vector3()),
            // die Blick-Achse (w eines Punkts = sein Abstand längs ihr), die Nah-Ebene und die Tiefen-Zeilen der Projektion
            vorn: uniform(new THREE.Vector3()),
            nah: uniform(0.1),
            p10: uniform(-1),
            p14: uniform(-0.1),
            mitte: uniform(new THREE.Vector2()),
            bezug: uniform(S.bezug),
            hMax: uniform(0),
            // ein Texel des Pass-Ziels in uv (1/Breite, 1/Höhe)
            texel: uniform(new THREE.Vector2(1, 1)),
            // DAS FELD STEHT (1) oder bäckt nach einem Sprung des Auges (0, `_spiegelFeldSteht`): ohne Feld spiegelt der Pass das
            // Bild allein — kein Wasser-Punkt (seine Zellen sind leer), kein Strahl jenseits des Schirms (dort der Himmel des Rests)
            feld: uniform(0),
        };
        const kante = S.n * S.texel;
        const feld = (xz) => texture(S.tex, xz.div(kante)).level(float(0));
        const feldZelle = texture(S.tex);
        const stoffZelle = texture(S.stoffTex);
        const laubZeile = texture(S.laubTex);
        const hoechste = texture(S.hTex);
        const blockM = K.block * S.texel;
        // DER ABSTAND ZUR WELT längs der Senkrechten an p (Höhe y über dem Bezug, die gefilterten Höhen s): negativ im Boden
        // (unter der unteren Fläche) oder in der Krone (zwischen Basis und Dach), sonst der Abstand zur nächsten Fläche
        const abstand = (y, s) => min(y.sub(s.r), max(s.g.sub(y), y.sub(s.b)));
        // die Tiefe der Szene in Metern längs der Blick-Achse (die Tiefen-Zeilen p10, p14 der Projektion des Laufs)
        const linear = (dd) => U.p14.div((webgpuRaum ? dd : dd.mul(2).sub(1)).add(U.p10));
        // DAS WASSER IM BILD (A12) — erkannt an dem, was es IST, nie an einer Höhe (A12-n1): der Texel `tx` der Szenen-Tiefe (in
        // Metern `wz`) zeigt Wasser, wo vor der Szene ohne das Wasser (das Tiefen-Abbild, gezogen im Pass-Bruch, ehe Wasser, Marsch
        // und Transparentes zeichnen) eine Fläche um mehr als `bildSchicht` näher liegt und er nicht vor dem Nachbarn seines
        // waagrechten Paars steht (das Abbild hält je Paar das Fernste: ein Halm von 1 px vor dem See trüge sonst dessen Grund).
        // Ohne Fläche im Abbild (die Ferne des Marschs) ist es kein Wasser. EIN Prädikat für den Wasser-Punkt des Passes und für
        // den Treffer seines Strahls (`kandidat`).
        const wasserImBild = (tx, wz) => {
            const schicht = wz.mul(K.bildSchicht[0]).add(K.bildSchicht[1]);
            const dOpak = abbild.load(ivec2(floor(tx.x.mul(0.5)), tx.y)).r;
            const paarX = min(tx.x.add(1).sub(mod(tx.x, 2.0).mul(2)), vec2(tiefe.size()).x.sub(1));
            const wPaar = linear(tiefe.load(ivec2(paarX, tx.y)).r);
            return dOpak
                .lessThan(0.99999)
                .and(linear(dOpak).sub(wz).greaterThan(schicht))
                .and(wz.greaterThan(wPaar.sub(schicht)));
        };
        const mat = new THREE.MeshBasicNodeMaterial();
        mat.name = "spiegel:strahl";
        mat.fog = false;
        mat.depthTest = false;
        mat.depthWrite = false;
        mat.fragmentNode = Fn(() => {
            const aus = vec4(0).toVar();
            const d = tiefe.load(ivec2(screenUV.mul(vec2(tiefe.size())))).r;
            If(d.lessThan(0.99999), () => {
                const ndc = vec4(
                    screenUV.x.mul(2).sub(1),
                    float(1).sub(screenUV.y).mul(2).sub(1),
                    webgpuRaum ? d : d.mul(2).sub(1),
                    1
                );
                const w4 = U.invVP.mul(ndc);
                const P = w4.xyz.div(w4.w).toVar();
                // der Wasser-Punkt: eine der vier Zellen um ihn ist Wasser (Art 1) und der gezeichnete Spiegel liegt an ihrem
                // (0,6 m tiefer gebackenen) Spiegel — der Strahl steigt von ihm auf, das Wasser des Orts trifft er nie. Bis A1
                // fragte nur die Zelle unter dem Punkt: am Ufer liegt das gezeichnete Wasser bis in die Land-Zellen, dort las der
                // See den Himmel (Treppen der 2-m-Zellen an der fernen Uferlinie). Der Ort fragt die Lage (er deckt jedes
                // gezeichnete Wasser samt Saum), der Treffer im Bild fragt das Abbild (unten): was ER ist, nie wo er liegt.
                const aufWasser = (pt) => {
                    const zw = floor(pt.xz.div(S.texel).sub(0.5));
                    const zelle = (di, dj) => {
                        const pl = ivec2(mod(zw.add(vec2(di, dj)), float(S.n)));
                        return abs(stoffZelle.load(pl).a.mul(255).sub(1.0))
                            .lessThan(0.5)
                            .and(abs(pt.y.sub(U.bezug).sub(feldZelle.load(pl).r.add(0.6))).lessThan(1.5));
                    };
                    return zelle(0, 0).or(zelle(1, 0)).or(zelle(0, 1)).or(zelle(1, 1));
                };
                const imFeld = (pt) => {
                    const rel = pt.xz.sub(U.mitte).div(kante);
                    return max(abs(rel.x), abs(rel.y)).lessThan(0.48);
                };
                const tiefeGr0 = vec2(tiefe.size());
                const glaenzt = glanzBild
                    .load(ivec2(screenUV.mul(vec2(glanzBild.size()))))
                    .r.greaterThan(K.glanzSchwelle);
                // DER WASSER-PUNKT (seegang#1): das Feld trägt ihn, wo es steht (der flache Saum am Ufer, dessen Wasser das Abbild
                // nicht trennt), das BILD überall (`wasserImBild` am eigenen Texel; eine glänzende Fläche — die Scheibe — trägt die
                // Normale ihrer Tiefe, nie die des Wassers). Bis seegang-spiegel fragte nur das Feld: jedes Wasser jenseits seiner
                // 368 m, unter einem Feld, das nach einem Sprung noch bäckt, und dort, wo die Gezeit den Spiegel über den gebackenen
                // hob (die Marsch im Hochwasser), las im Wasser-Stoff den Himmel der Atmosphäre allein (`_wasserBlick`, Deckung 0) —
                // die blasse Ebene ohne Ufer, Wolke und Welle.
                const wasser = aufWasser(P)
                    .and(imFeld(P))
                    .and(U.feld.greaterThan(0.5))
                    .or(wasserImBild(floor(screenUV.mul(tiefeGr0)), linear(d)).and(glaenzt.not()))
                    .toVar();
                If(wasser.or(glaenzt), () => {
                    const v = normalize(P.sub(U.auge));
                    // DIE FLÄCHE DES SPIEGELS (material.K4): das Wasser liegt waagrecht (sein Gesetz), jede andere glänzende Fläche
                    // (Glas, Lack, Metall, nasser Stein) trägt die Normale ihrer Tiefe — je Achse der Nachbar mit dem kleineren
                    // Sprung (an einer Kante der Fläche, nie über sie), zum Auge gewandt.
                    // UM DAS AUGE GERECHNET (w27-studio-mesh, `invVPr`): die Nachbarn als Punkte relativ zum Auge — ihre Differenz
                    // trägt die Mantisse ganz. Bis hier standen sie in Welt-Koordinaten (`invVP`): die Auslöschung von 32 Bit
                    // wuchs mit dem Abstand vom Ursprung (Prüfbühne, 400 m: ~3 mm Lage auf 5 mm Texel) — die Normale sprang von
                    // Texel zu Texel um 2–3°, und Lack, Scheibe und Klinge lasen den Himmel gesprenkelt (eine Zeile über das Dach
                    // des GT: 0,18 · 1,15 · 0,71 · 0,30 · 0,17 · 0,45; Station studios.K4, Radeon da0e790f: garage 23,5 %).
                    const n = vec3(0, 1, 0).toVar();
                    const R = vec3(v.x, abs(v.y), v.z).toVar();
                    If(wasser.not(), () => {
                        const welt = (q) => {
                            const qq = T.clamp(q, vec2(0), tiefeGr0.sub(1));
                            const dq = tiefe.load(ivec2(qq)).r;
                            const uq = qq.add(0.5).div(tiefeGr0);
                            const h = U.invVPr.mul(
                                vec4(
                                    uq.x.mul(2).sub(1),
                                    float(1).sub(uq.y).mul(2).sub(1),
                                    webgpuRaum ? dq : dq.mul(2).sub(1),
                                    1
                                )
                            );
                            return h.xyz.div(h.w);
                        };
                        const tq = floor(screenUV.mul(tiefeGr0));
                        const pc = welt(tq).toVar();
                        const naeher = (a, b) => select(a.length().lessThan(b.length()), a, b);
                        const dx = naeher(welt(tq.add(vec2(1, 0))).sub(pc), pc.sub(welt(tq.sub(vec2(1, 0)))));
                        const dy = naeher(welt(tq.add(vec2(0, 1))).sub(pc), pc.sub(welt(tq.sub(vec2(0, 1)))));
                        const nn = normalize(T.cross(dx, dy));
                        n.assign(select(dot(nn, pc).greaterThan(0.0), nn.negate(), nn));
                        R.assign(T.reflect(v, n));
                    });
                    // DER SPIEGEL DES BILDS (A1): der gespiegelte Strahl als Strecke im Schirm gegen die Tiefe des Szenen-Passes —
                    // was das Bild zeichnet (Baum jeder Art, Haus, Fels, Ufer, Leib, Wolke), steht im See, wo es steht, in der
                    // Auflösung des Bilds. Die Strecke endet bei `bildWeit` m oder vor der Nah-Ebene (steiler Blick: der Strahl
                    // läuft auf die Kamera zu), Schritte gleich im Schirm, die Tiefe je Schritt perspektivisch richtig (1/w
                    // linear); ein Schritt hinter der gezeichneten Fläche um weniger als ihre Dicke ist ein Treffer, die
                    // Halbierungen legen ihn auf den Rand. Verlässt die Strecke den Schirm, trägt das Feld den Rest des Strahls.
                    const cP = U.vp.mul(vec4(P, 1.0));
                    const rv = dot(R, U.vorn);
                    const tMax = select(
                        rv.lessThan(-1e-4),
                        min(cP.w.sub(U.nah.mul(2.0)).div(rv.negate()), float(K.bildWeit)),
                        float(K.bildWeit)
                    );
                    const cE = U.vp.mul(vec4(P.add(R.mul(tMax)), 1.0));
                    const iwP = float(1).div(cP.w),
                        iwE = float(1).div(max(cE.w, 1e-4));
                    const uvP = AnazhRealm._schirmUV(cP.x.mul(iwP), cP.y.mul(iwP));
                    const uvE = AnazhRealm._schirmUV(cE.x.mul(iwE), cE.y.mul(iwE));
                    const du = uvE.sub(uvP);
                    const austritt = (u, dd) =>
                        select(
                            dd.greaterThan(1e-6),
                            float(1).sub(u).div(dd),
                            select(dd.lessThan(-1e-6), u.negate().div(dd), float(1e6))
                        );
                    const sMax = min(min(austritt(uvP.x, du.x), austritt(uvP.y, du.y)), float(1.0));
                    const raus = sMax.lessThan(0.999);
                    const tiefeGr = vec2(tiefe.size());
                    const bild = vec3(0).toVar();
                    const bildW = float(0).toVar();
                    const sVor = float(0).toVar();
                    const wVor = cP.w.toVar();
                    // wo der Strahl HINTER einer gezeichneten Fläche verschwand (tiefer als ihre Dicke: der Busch am Ufer
                    // verdeckt, was er trifft) — von dort trägt ihn das Feld; −1: er blieb sichtbar
                    const sDeck = float(-1).toVar();
                    Loop(K.bildSchritte, ({ i }) => {
                        // dicht am Wasser-Punkt fein (das Ufer an der Linie ist wenige Pixel hoch), zum Ende der Strecke weit
                        const q0 = float(i).add(1).div(K.bildSchritte);
                        const s = T.pow(q0, float(K.bildDichte)).mul(sMax);
                        const ws = float(1).div(mix(iwP, iwE, s));
                        const uv = mix(uvP, uvE, s);
                        const tx = floor(uv.mul(tiefeGr));
                        const dz = tiefe.load(ivec2(tx)).r;
                        // die Mitte des Texels, dessen Tiefe gilt: streifend trägt ein halber Texel 0,07 m Höhe auf 100 m
                        const uc = tx.add(0.5).div(tiefeGr);
                        const wz = linear(dz);
                        const dicke = max(abs(ws.sub(wVor)).mul(2.0), ws.mul(K.bildDicke[0]).add(K.bildDicke[1]));
                        // was der Strahl trifft, steht ÜBER dem Wasser (`bildUfer` m): die Fläche des Sees selbst ist nie sein
                        // Bild — streifend liegt ihre Tiefe je Schirm-Zeile Meter weit auseinander (bis A1 die Streifen am Ufer).
                        // Die Höhe des Texels rechnet nur ein Kandidat (hinter der Fläche, innerhalb ihrer Dicke), nie jeder Schritt
                        const kandidat = float(0).toVar();
                        If(dz.lessThan(0.99999).and(ws.greaterThan(wz)).and(ws.sub(wz).lessThan(dicke)), () => {
                            const h4 = U.invVP.mul(
                                vec4(
                                    uc.x.mul(2).sub(1),
                                    float(1).sub(uc.y).mul(2).sub(1),
                                    webgpuRaum ? dz : dz.mul(2).sub(1),
                                    1
                                )
                            );
                            // DAS WASSER IST NIE SEIN BILD (A12, `wasserImBild`): so fällt der Kamm, der Buckel des Wasser-Dachs, die
                            // höhere Fläche dahinter — und jedes Ding an der Wasserlinie bleibt. Bis A12-n1 hielt eine Höhe (±1,5 m um
                            // den Spiegel in 2×2 Zellen à 2 m): Pfahl, Halm, der Watende, der Wagen in der Furt und der Ufer-Busch
                            // verloren an der Linie ihr Bild (Prüfer A12: unter dem Pfahl 13 Zeilen, der Spiegel des 1,2-m-Stumpfs ganz)
                            const wasserTexel = wasserImBild(tx, wz);
                            // vor der Fläche des Spiegels (über dem Wasser, vor der Scheibe) um `bildUfer`; ein Wasser-Texel ist
                            // nur dem Wasser nie sein Bild — die Scheibe am See zeigt den See
                            kandidat.assign(
                                select(
                                    dot(h4.xyz.div(h4.w).sub(P), n)
                                        .greaterThan(K.bildUfer)
                                        .and(wasserTexel.and(wasser).not()),
                                    float(1),
                                    float(0)
                                )
                            );
                        });
                        If(sDeck.lessThan(0.0).and(dz.lessThan(0.99999)).and(ws.sub(wz).greaterThanEqual(dicke)), () =>
                            sDeck.assign(sVor)
                        );
                        If(kandidat.greaterThan(0.5), () => {
                            const sa = sVor.toVar(),
                                sb = s.toVar();
                            for (let k = 0; k < K.bildHalb; k++) {
                                const sm = sa.add(sb).mul(0.5);
                                const um = mix(uvP, uvE, sm);
                                const hinter = float(1)
                                    .div(mix(iwP, iwE, sm))
                                    .greaterThan(linear(tiefe.load(ivec2(um.mul(tiefeGr))).r));
                                If(hinter, () => sb.assign(sm)).Else(() => sa.assign(sm));
                            }
                            const uvT = mix(uvP, uvE, sb);
                            // die Farbe über die Fläche EINES Pass-Texels (1/teil des Schirms, ~3 × 3 Texel des Szenen-Bilds): vier
                            // bilineare Abgriffe um den Treffer — ein einzelner Abgriff tastete das Bild unter (A1-n1: Salz-Rauschen und
                            // Mosaik im Spiegel von Laub und Schilf)
                            const fu = U.texel.mul(0.25);
                            // das Szenen-Ziel hält L × k (`_vorBelichtung`): der Spiegel liest L
                            const kBild = this._vorBelichtung().kBild;
                            const tap = (dx, dy) =>
                                texture(farbe, uvT.add(fu.mul(vec2(dx, dy))))
                                    .level(float(0))
                                    .rgb.div(kBild);
                            bild.assign(tap(-1, -1).add(tap(1, -1)).add(tap(-1, 1)).add(tap(1, 1)).mul(0.25));
                            // DIE LUFT DES GESPIEGELTEN WEGS (seegang#1): das Bild trägt den Treffer H unter der Luft Auge → H; der
                            // Spiegel trägt ihn unter der Luft P → H, die Luft Auge → P legt der Stoff des Wassers selbst auf (die
                            // EINE Luft, `scene.fogNode`). Die Luft des Auges fällt heraus (die Mischung umgekehrt), die des Wegs
                            // kommt hinein — wie im Feld (`luft.mische(strahl, P, q)`). Koschmieder 1924: Sicht = 3,912 / β; im Regen
                            // β 1,5·10⁻³ /m (Sicht 2,5 km). Bis seegang#1 trug der Spiegel die Luft Auge → P zweimal: im Regen
                            // spiegelTreue 0,23–0,44 an der Bucht, mit der Luft der Sonne 0,81–0,83.
                            const dT = tiefe.load(ivec2(uvT.mul(tiefeGr))).r;
                            const hT = U.invVP.mul(
                                vec4(
                                    uvT.x.mul(2).sub(1),
                                    float(1).sub(uvT.y).mul(2).sub(1),
                                    webgpuRaum ? dT : dT.mul(2).sub(1),
                                    1
                                )
                            );
                            const H = hT.xyz.div(hT.w);
                            const fA = luft.faktor(U.auge, H);
                            const roh = bild.sub(luft.farbe(U.auge, H).mul(fA)).div(max(vec3(1).sub(fA), vec3(1e-3)));
                            bild.assign(luft.mische(max(roh, vec3(0)), P, H));
                            // am Schirm-Rand blendet der Treffer in den Rest des Strahls (das Feld, der Himmel): keine Naht
                            bildW.assign(
                                smoothstep(
                                    0.0,
                                    K.bildRand,
                                    min(min(uvT.x, float(1).sub(uvT.x)), min(uvT.y, float(1).sub(uvT.y)))
                                )
                            );
                            Break();
                        });
                        sVor.assign(s);
                        wVor.assign(ws);
                    });
                    // DAS FELD trägt nur, was der Schirm nicht zeigt: der Strahl ab dem Punkt, an dem er verdeckt verschwand,
                    // sonst jenseits seines Austritts (die Weite längs des Strahls aus dem Schirm-Anteil, perspektivisch:
                    // s·(1/wE) / mix(1/wP, 1/wE, s)); trifft das Bild, ruht es. Bis A1-n2 trug das Feld nur den Austritt: der
                    // hinter dem Ufer-Busch verschwundene Strahl las den Dunst am Horizont — ein Band ohne Spiegel unter jedem Ufer
                    const tVon = (s) => tMax.mul(s.mul(iwE)).div(mix(iwP, iwE, s));
                    const verdeckt = sDeck.greaterThanEqual(0.0);
                    const t = max(float(1.25), select(verdeckt, tVon(sDeck), tVon(sMax))).toVar();
                    const tVor = t.toVar();
                    const gVor = float(0.01).toVar();
                    If(raus.or(verdeckt).and(bildW.lessThan(1.0)).and(U.feld.greaterThan(0.5)), () => {
                        Loop(K.schritte, () => {
                            const p = P.add(R.mul(t));
                            const rel = p.xz.sub(U.mitte).div(kante);
                            If(max(abs(rel.x), abs(rel.y)).greaterThan(0.5), () => Break());
                            const y = p.y.sub(U.bezug);
                            // über der Höchsten des Felds: der steigende Strahl trifft nichts mehr, der sinkende (der Spiegel einer
                            // Scheibe, eines Lacks: material.K4) fällt bis zu ihr
                            If(y.greaterThan(U.hMax), () => {
                                If(R.y.greaterThanEqual(0.0), () => Break());
                                t.addAssign(y.sub(U.hMax).div(R.y.negate()).add(0.01));
                                tVor.assign(t);
                                gVor.assign(0.01);
                                Continue();
                            });
                            // DER SPRUNG: über der Höchsten seines Blocks trifft der Strahl darin nichts, solange er über ihr bleibt — er
                            // springt an den Rand des Blocks oder, sinkend, bis auf die Höchste (die Höchste deckt den Filter bis dort)
                            const zb = floor(p.xz.div(blockM));
                            const hb = hoechste.load(ivec2(mod(zb, float(S.nb)))).r;
                            If(y.greaterThan(hb), () => {
                                const randX = zb.x.add(step(0.0, R.x)).mul(blockM);
                                const randZ = zb.y.add(step(0.0, R.z)).mul(blockM);
                                const sprung = min(
                                    min(
                                        abs(randX.sub(p.x)).div(max(abs(R.x), 1e-5)),
                                        abs(randZ.sub(p.z)).div(max(abs(R.z), 1e-5))
                                    ),
                                    select(R.y.lessThan(0.0), y.sub(hb).div(R.y.negate()), float(1e6))
                                );
                                tVor.assign(t.add(sprung));
                                gVor.assign(y.add(R.y.mul(sprung)).sub(hb));
                                t.assign(tVor.add(0.05));
                                Continue();
                            });
                            const g = abstand(y, feld(p.xz));
                            If(g.lessThan(0.0), () => {
                                const ta = tVor.toVar(),
                                    tb = t.toVar(),
                                    gA = gVor.toVar(),
                                    gB = g.toVar();
                                for (let k = 0; k < K.halbierungen; k++) {
                                    const m = ta.add(tb).mul(0.5);
                                    const pm = P.add(R.mul(m));
                                    const gm = abstand(pm.y.sub(U.bezug), feld(pm.xz));
                                    If(gm.lessThan(0.0), () => {
                                        tb.assign(m);
                                        gB.assign(gm);
                                    }).Else(() => {
                                        ta.assign(m);
                                        gA.assign(gm);
                                    });
                                }
                                const q = P.add(R.mul(ta.add(tb.sub(ta).mul(gA.div(max(gA.sub(gB), 1e-4))))));
                                const yq = q.y.sub(U.bezug);
                                const sq = feld(q.xz);
                                // WAS DEN STRAHL HIELT: die Krone (ihre Schicht ist näher als die untere Fläche) oder die untere Fläche
                                const kroneTraf = max(sq.g.sub(yq), yq.sub(sq.b)).lessThan(yq.sub(sq.r));
                                // ihr Stoff aus der Zelle, die ihn hielt: die höchste der vier Zellen um q (das Dach bzw. die untere
                                // Fläche), nie das Filter-Mittel (zwischen Krone und Wasser mischte es die Marken)
                                const zq = floor(q.xz.div(S.texel).sub(0.5));
                                const platz = (di, dj) => ivec2(mod(zq.add(vec2(di, dj)), float(S.n)));
                                const hoch = (a, b, kanal) =>
                                    select(feldZelle.load(b)[kanal].greaterThan(feldZelle.load(a)[kanal]), b, a);
                                const wahl = (kanal) =>
                                    hoch(
                                        hoch(platz(0, 0), platz(1, 0), kanal),
                                        hoch(platz(0, 1), platz(1, 1), kanal),
                                        kanal
                                    );
                                const zDach = wahl("b"),
                                    zUnten = wahl("r");
                                const kroneFarbe = laubZeile.load(
                                    ivec2(max(feldZelle.load(zDach).a.sub(1.0), 0.0), 0)
                                ).rgb;
                                const st0 = stoffZelle.load(zUnten);
                                const art = st0.a.mul(255);
                                // der Boden (Art 0) trägt den Schnee als Wert (schnee4): das Band der Welt am Treffer, die Zunge im
                                // Mittel der Zelle (0) — der Faden backt ihn nicht in die Farbe (`attachFieldColors`)
                                const albedo = this._schneeAufFarbe(
                                    T,
                                    st0.rgb.mul(st0.rgb),
                                    q.y,
                                    float(0.0),
                                    select(art.lessThan(0.5), float(1.0), float(0.0))
                                );
                                const e = S.texel;
                                const hx = feld(q.xz.add(vec2(e, 0))).r.sub(feld(q.xz.sub(vec2(e, 0))).r);
                                const hz = feld(q.xz.add(vec2(0, e))).r.sub(feld(q.xz.sub(vec2(0, e))).r);
                                const nrm = normalize(vec3(hx.negate(), 2 * e, hz.negate()));
                                // DAS LICHT DES TREFFERS (`_weltLicht`, der EINE Baustein): Laub streut Sonne und Himmel in jede Richtung —
                                // an Flanke und Dach das Licht einer waagrechten Fläche, tiefer in der Krone (die Unterseite des Schirms)
                                // durch das Laub darüber (Beer-Lambert, e-Länge laubTiefe, über dem Himmelslicht laubGrund); die untere
                                // Fläche unter einer Krone im Licht durch deren Dicke, der Boden mit seiner Normale (D10-n2: die Krone als
                                // Säule bis zum Boden zeichnete den Ufer-Busch unter dem Schirm schwarz). Bis Licht K3 trug der Boden einen
                                // eigenen Term (0,3 + 0,7·N·L/max(sun.y, 0,2) × die Bestrahlung des Wassers): in der Dämmerung zu dunkel.
                                const durch = (dicke) =>
                                    mix(float(K.laubGrund), float(1.0), exp(max(dicke, 0.0).div(-K.laubTiefe)));
                                const oben = vec3(0, 1, 0);
                                const strahl = select(
                                    kroneTraf,
                                    kroneFarbe.mul(durch(sq.b.sub(yq))).mul(WL.at(oben)),
                                    albedo
                                        .mul(durch(sq.b.sub(sq.g)))
                                        // das Laub (Art 2) streut nach oben, Boden und Bau (Art 3: die Wand) tragen ihre Normale
                                        .mul(WL.at(select(abs(art.sub(2.0)).lessThan(0.5), oben, nrm)))
                                );
                                const rq = q.xz.sub(U.mitte).div(kante);
                                // trifft der Strahl eine höhere Wasser-Fläche (der Fluss oberhalb der Mündung steigt in Stufen), sieht er
                                // ihren Spiegel — streifend den Himmel: kein Treffer, das Wasser liest den Himmel (D10-n1: der Körper
                                // des Flusses zeichnete das Ufer schwarz)
                                const wasserTraf = kroneTraf.not().and(abs(art.sub(1.0)).lessThan(0.5));
                                aus.assign(
                                    vec4(
                                        luft.mische(strahl, P, q),
                                        float(1)
                                            .sub(smoothstep(0.42, 0.5, max(abs(rq.x), abs(rq.y))))
                                            .mul(select(wasserTraf, float(0.0), float(1.0)))
                                    )
                                );
                                Break();
                            });
                            tVor.assign(t);
                            gVor.assign(g);
                            // unter der Höchsten: Schritte von höchstens `fein` Zellen — kein Busch fällt mehr hindurch
                            t.addAssign(
                                min(max(g.mul(0.9), t.mul(K.wachs).add(S.texel * 0.25)), float(S.texel * K.fein))
                            );
                        });
                    });
                    // DER HIMMEL DES BILDS: bleibt die Strecke im Schirm ohne Treffer, steht in Richtung R der gezeichnete Himmel
                    // (Kuppel mit Wolken, Sonne, Mond — Tiefe 1,0) an der Stelle, an der R im Unendlichen liegt: er IST der
                    // Spiegel. Deckt dort ein Ding den Himmel, das der Strahl nicht traf, rechnet der Pass die Himmels-Sicht (unten);
                    // was das Feld vom verdeckten Strahl hielt, liegt davor
                    If(raus.not().and(bildW.lessThan(1.0)).and(aus.a.lessThan(1.0)), () => {
                        const cI = U.vp.mul(vec4(R, 0.0));
                        const iwI = float(1).div(max(cI.w, 1e-6));
                        const uvI = AnazhRealm._schirmUV(cI.x.mul(iwI), cI.y.mul(iwI));
                        const imBild = cI.w
                            .greaterThan(0.0)
                            .and(min(uvI.x, uvI.y).greaterThan(0.0))
                            .and(max(uvI.x, uvI.y).lessThan(1.0));
                        If(imBild.and(tiefe.load(ivec2(uvI.mul(tiefeGr))).r.greaterThan(0.99999)), () => {
                            // der Himmel des Bilds in L: das Szenen-Ziel hält L × k (`_vorBelichtung`)
                            const himmelBild = texture(farbe, uvI).level(float(0)).rgb.div(this._vorBelichtung().kBild);
                            aus.assign(vec4(mix(himmelBild, aus.rgb, aus.a), 1.0));
                        });
                    });
                    // DER HIMMEL DES RESTS (A1-n1): wo weder Bild noch Feld den Strahl ganz deckt, die Himmels-Sicht der Kuppel in
                    // Richtung R (`_himmelSicht`, die EINE Atmosphäre mit ihren Wolken) — im Pass, in 1/teil, nur bei Änderung;
                    // bis A1-n1 rechnete das Wasser sie je eigenem Pixel in jedem Bild (Wasser 5,36 → 6,47 ms, Radeon). Der Pass
                    // deckt jedes Wasser-Pixel ganz (Bild über Feld über Himmel, Deckung 1), sonst schreibt er Null: die
                    // Ausgabe ist vorab multipliziert, die bilineare Abtastung des Wassers mischt am Ufer richtig.
                    const rest = aus.rgb.toVar();
                    If(aus.a.lessThan(1.0).and(bildW.lessThan(1.0)), () => {
                        const Rh = normalize(vec3(R.x, max(R.y, float(HG.hor[0])), R.z));
                        rest.assign(mix(this._himmelSicht(Rh), aus.rgb, aus.a));
                    });
                    aus.assign(vec4(mix(rest, bild, bildW), 1.0));
                });
            });
            return aus;
        })();
        // DAS VOLLBILD ist ein Pass der Post-Kette: das Quad ihrer Klasse (`pp._quadMesh`, wie der Resolve der Zeit-Auflösung —
        // EIN Dreieck, keine Szene, kein Licht, keine Luft der Welt); fehlt sie, bricht der Pass LAUT (Vendor-Drift). Bis
        // D10-n1 zeichnete eine eigene Szene mit Ortho-Kamera über `renderer.render` neben der Bühne (gate:v1-pfad W2).
        const pp = st.postProcessing;
        const Quad = pp && pp._quadMesh && pp._quadMesh.constructor;
        if (typeof Quad !== "function") throw new Error("SPIEGEL-PASS: Quad der Post-Kette fehlt (Vendor-Drift)");
        const quad = new Quad(mat);
        quad.name = "spiegel:strahl";
        st.spiegelPass = { quad, mat, U, vp: new THREE.Matrix4() };
        void L;
        return st.spiegelPass;
    }

    // DAS HEIM DER WASSER-UNIFORMS (A31b): die Takt-Uniforms des Wassers wohnen unabhängig von seinem Material. Die Leser (Schnee-
    // Decke, Fern-Wasser, Feld-Panorama, Stoff-Material) holen sie hier, statt das Material zu bauen — so zieht die Gesetz-Hülle
    // der Karten (`gesetzHuelle`, stoff-karte.js) den Wasser-Shader nicht mehr in ihren Schlüssel, und ein heißer Tausch am
    // Wasser-Stoff baut keine Karte neu. Band: Speichern bis Bild <= 3 s (Nielsen 1993: 1 s Fluss / 10 s Aufmerksamkeit; React Fast
    // Refresh 2019: 1-2 s), je geänderter Eingabe höchstens ein Neubau (Mokhov et al. 2018).
    _hydroUniformen() {
        const st = this.state;
        if (st.hydroSurfaceUniforms) return st.hydroSurfaceUniforms;
        const uniform = THREE.TSL.uniform;
        const WG =
            AnazhRealm.Gesetz("terrain:WASSER_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:WASSER_GESETZ");
        const atmoW = st.atmosphere || {};
        st.hydroSurfaceUniforms = this._uniformHeimatTeilen({
            time: uniform(0.0),
            flowSpeed: uniform(WG.wellen.adv),
            flowPeriod: uniform(AnazhRealm.WASSER_WELLE.phase),
            foam: uniform(new THREE.Color().setRGB(WG.schaum.farbe[0], WG.schaum.farbe[1], WG.schaum.farbe[2])),
            sunDir: uniform(new THREE.Vector3(1, 1, 1).normalize()),
            sunCol: uniform(new THREE.Color(1, 0.96, 0.85)),
            light: uniform(1.0),
            // emotion ist der V14-Haken.
            emotion: uniform(0.0),
            minDepth: uniform(Number.isFinite(atmoW.waterCull) ? atmoW.waterCull : 0.0025),
            depthFoam: uniform(Number.isFinite(atmoW.waterDepthFoam) ? atmoW.waterDepthFoam : 1.2),
            lakeRipple: uniform(0),
            wind: uniform(0.06),
            eisNull: uniform(new THREE.Vector4(1e6, 1e6, 1e6, 1e6)),
            eisVoll: uniform(new THREE.Vector4(1e6, 1e6, 1e6, 1e6)),
            eisSchnee: uniform(new THREE.Vector2(1e6, 1e6 + 1)),
            eisMeer: uniform(new THREE.Vector2(-1e6, 0)),
            gezeit: uniform(this._gezeitHubBild()),
        });
        return st.hydroSurfaceUniforms;
    }

    _ensureHydroSurfaceMaterial() {
        if (this.state.hydroSurfaceMaterial) return this.state.hydroSurfaceMaterial;
        if (typeof THREE === "undefined") return null;
        const tracerRiss = AnazhRealm.wasserTracerRiss(AnazhRealm.WASSER_TRACER);
        if (tracerRiss && typeof this._bruchMelden === "function") this._bruchMelden(tracerRiss);
        const glanzRiss = AnazhRealm.wasserGlanzRiss(AnazhRealm.WASSER_GLANZ);
        if (glanzRiss && typeof this._bruchMelden === "function") this._bruchMelden(glanzRiss);
        // MeshBasicNodeMaterial (TSL), NUR WebGPU (kein WebGL-Fallback — ohne WebGPU zeigt sich der Banner).
        // Wellen-Displacement, Tangenten-Kreuzprodukt-Normale, Schaum aus dem Gesetz, Blinn-Phong-Spec, Fresnel-
        // Alpha (die Luft: scene.fogNode); Attribute aFlow (vec2), aWave, aDepth, aSlope (float). Live-Uniforms in
        // state.hydroSurfaceUniforms (Schlüssel ohne u-Präfix, TSL-Konvention), mutiert von
        // _loopRender (time aus _bildZeit) + _dayNightApplyWaterMaterials (sunDir, light).
        const TSL = THREE.TSL;
        const {
            uniform,
            attribute,
            vec2,
            vec3,
            vec4,
            float,
            mat3,
            positionLocal,
            modelWorldMatrix,
            modelNormalMatrix,
            cameraPosition,
            dot,
            length,
            mix,
            smoothstep,
            clamp,
            fract,
            floor,
            max,
            normalize,
            cross,
            select: cond,
            Fn,
            uint,
            int,
            abs,
            // V13.5 (Schicht 3) — Tiefenpuffer-Knoten für die pro-Pixel-Uferlinie.
            linearDepth,
            depth,
            cameraNear,
            cameraFar,
            exp,
            // die Weißkappe (Monahan: der Anteil ein Potenzgesetz des Winds, die Schwelle aus √(−ln W))
            pow,
            sqrt,
            log,
        } = TSL;
        void mat3; // potenzielle Alternative zu modelNormalMatrix

        // Das Studio-Gesetz WASSER_GESETZ (lebt NUR in foundry-core/__terrainCore; dieselben Zahlen injiziert das
        // Studio-GLSL): Beer-Lambert-Absorption wK (1/m) · Schlick-Fresnel · Sonnen-Glanz · Schaum. Der Leser ist
        // fail-closed, keine Kopie hier.
        const WG =
            AnazhRealm.Gesetz("terrain:WASSER_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:WASSER_GESETZ");
        // Die Live-Uniforms (uniform-Knoten mit .value-Setter). Die Strömung des Bilds ist die des Gesetzes
        // (`wellen.adv`, m/s im Kern — dieselbe Zeile, die das Studio-Bach-Bild trägt): Strähnen, Kräusel und Glitzer
        // reiten DASSELBE Wasser (bis V18.531 1,5 · 0,5 · 0,9 m/s, drei Literale).
        // Die Uniforms selbst wohnen in `_hydroUniformen` (ihr Heim, unabhängig vom Material): die Leser holen sie dort,
        // das Material hängt dieselben Objekte ein.
        const HU = this._hydroUniformen();
        const uTime = HU.time;
        const uFlowSpeed = HU.flowSpeed;
        // DIE FLUSS-PHASE (Flowmap mit Rücksetzung, Vlachos/Portal 2): jede advektierte Lage wandert höchstens eine Phase
        // weit (v · P Meter) und kehrt dann zurück; zwei Lagen, um eine halbe Phase versetzt, die Dreiecks-Blende
        // versteckt die Rücksetzung. Bis V18.531 war der Versatz `uTime · v` — mit der Spielzeit unbegrenzt, und wo die
        // Strömung quer zum Fluss ausblendet, wuchs sein Gefälle mit: frisch weich, nach Minuten Höhenlinien-Bänder, nach
        // einer Stunde Rauschen (das weiße Zebra, gate:wasser-leben B2).
        const uFlowPeriod = HU.flowPeriod;
        const phaseA = fract(uTime.div(uFlowPeriod));
        const phaseB = fract(uTime.div(uFlowPeriod).add(0.5));
        const phaseBlend = abs(phaseA.mul(2.0).sub(1.0)); // 0 → Lage A allein, 1 → Lage B allein (A kehrt zurück)
        const flussWegA = phaseA.mul(uFlowPeriod).mul(uFlowSpeed); // Meter stromab, beschränkt
        const flussWegB = phaseB.mul(uFlowPeriod).mul(uFlowSpeed);
        const LAGE_B = vec2(17.3, 31.7); // die zweite Lage liest ein anderes Stück desselben Rauschens
        // DER WASSER-KÖRPER: was die optisch tiefe Wassersäule zurückstreut — R∞ = 0,33 · b_b / (a + b_b) je Kanal
        // (Gordon 1975; a und b_b das Medium des Gewässers, `_wasserMedium`, unten je Ecke gemischt: `koerperAlbedo`). Bis
        // unter-wasser die Look-Zahl wK mit b_b 0,1 für jedes Wasser: 0,005/0,016/0,025. Bis 05.10. stand hier das tiefe
        // Anzeige-Blau des Studios (exp(−wK·tief), als sRGB-Absicht dekodiert 0,0003/0,027/0,107): aus 45 m ein
        // leuchtendes Königsblau. Schaum: weiß, eine diffuse Fläche.
        const uFoam = HU.foam;
        // Das Licht des Orts (unten, am Ort des Fragments: `licht`) und der Glanz in der Rayleigh-Sonnenfarbe (uSunCol × uLight = die
        // Sonne selbst).
        const uSunCol = HU.sunCol;
        const uSunDir = HU.sunDir;
        const uLight = HU.light;
        // uEmotion ist der Kopplungs-Haken (0 = neutral). Die Regler initialisiert der persistierte Atmosphäre-
        // Wert (Settings-Slider, überlebt Reload), sonst Default.
        const uEmotion = HU.emotion;
        // Mindest-Wasser-Dicke (Meter optischer Weg): Fragmente darunter fallen per alphaTest (der 16-m-Atlas-
        // Spiegel blutet minimal über Voxel-Grate → flaches Blatt); tiefes Wasser bleibt. Default 0 (der
        // Durchlass macht dünnes Wasser schon durchsichtig), live über setWaterCull.
        const uMinDepth = HU.minDepth;
        // V18.14 — die MAKRO-bewusste Schaum-Tiefe (M1): der Schaum schäumt nur, wo die
        // ECHTE Wassertiefe `aDepth` < uDepthFoam (die echte Uferlinie), NICHT den ganzen
        // flachen Fluss (gemessen median 1.31 m). In METERN (nicht Lineardepth), Slider.
        const uDepthFoam = HU.depthFoam;
        // V18.17 (Phase 3 sichtbar) — der See-Wellen-FLOOR: auch See/Fluss (aWave=0) bekommen
        // diesen Anteil der Wellen-Amplitude → SICHTBARES sanftes Kräuseln (Default 0.2 statt der
        // zu subtilen 0.06; 0 = flach, 1 = wie Ozean). Ein persistierter Slider-Wert wird respektiert.
        // C61: die Kräusel-Stärke aus dem Wind (`kraeuselAusWind`), Schreiber `_wasserWindTakt` je Bild in Welt und Bühne
        const uLakeRipple = HU.lakeRipple;
        // DER WIND BEWEGT DAS WASSER (W-R3): die Wind-Zeile des Gesetzes (WASSER_GESETZ.wind, Amplitude × (w0 + w1·Wind))
        // skaliert Kräuselung, Dünung und Glitzer — `uWind` ist der Wind des Wetters (0 ruhig … 1 Sturm, Schreiber
        // `_dayNightApplyWaterMaterials`). Bis V18.531 las die Welt die Zeile nicht: Sturm und Sonne zeigten denselben See.
        const uWind = HU.wind;
        // DAS EIS (stoffe.K3): je Knoten der Säule die Höhe, über der das Eis beginnt und über der es trägt (`_eisLinien`,
        // Schreiber `_dayNightApplyWaterMaterials`; ohne Schreiber nie).
        const uEisNull = HU.eisNull;
        const uEisVoll = HU.eisVoll;
        // der Schnee auf dem Eis: das Band der Schneegrenze in Welt-Höhe (`_eisSchneeBand`, derselbe Schreiber)
        const uEisSchnee = HU.eisSchnee;
        // das Meer: Spiegel und Dicke des Meereises (B18, `meerEis`; ohne Schreiber kein Meer-Anteil)
        const uEisMeer = HU.eisMeer;
        const windF = float(WG.wind[0]).add(uWind.mul(WG.wind[1]));

        // 2D-Hash + Value-Noise. Der Hash ist pcg2d (Jarzynski & Olano 2020, derselbe wie `_pcg2d`) auf dem ganzzahligen
        // Gitterpunkt: nur u32-Multiplikation, Addition, Xor und Shift — auf jedem Adapter bit-gleich. Bis K40 war er
        // fract(sin(dot(p, ·)) · 43758): WGSL lässt sin außerhalb ±π beliebig ungenau, das Gitter wächst mit Welt-Ort und
        // Wasser-Uhr (die Kräusel-Lage driftet uTime · 0,02) — auf dem Radeon zerfiel die Stromschnelle nach einer Stunde
        // zum Zebra (Kanten-Dichte 1,436 × der bei 60 s, swiftshader rechnete sin genau: 1,027).
        const PCG_A = uint(1664525);
        const PCG_C = uint(1013904223);
        const hash2 = Fn(([p]) => {
            const x0 = uint(int(p.x)).mul(PCG_A).add(PCG_C);
            const y0 = uint(int(p.y)).mul(PCG_A).add(PCG_C);
            const x1 = x0.add(y0.mul(PCG_A));
            const y1 = y0.add(x1.mul(PCG_A));
            const x2 = x1.bitXor(x1.shiftRight(uint(16)));
            const y2 = y1.bitXor(y1.shiftRight(uint(16)));
            const x3 = x2.add(y2.mul(PCG_A));
            const x4 = x3.bitXor(x3.shiftRight(uint(16)));
            return float(x4).mul(1.0 / 4294967296.0);
        }).setLayout({ name: "wasserHash", type: "float", inputs: [{ name: "p", type: "vec2" }] });
        // DAS RAUSCHEN als EINE WGSL-Funktion (w28-licht-kern, wie `rauschEbene` in K17-3): rein über seiner Lage, dieselbe
        // Rechnung wie ausgeschrieben — ausgeschrieben stand es je Probe im Programm (Dünung, Kräuselung in drei Normal-Proben,
        // Fluss, Glitzer: GTX 1050 kalt, 547 Zeilen und ≈ 58 von 106 KB des Wasser-Programms, das als eines der letzten vor
        // dem ersten Weltbild übersetzt).
        const vnoise = Fn(([p]) => {
            const i = floor(p);
            const f = fract(p);
            const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));
            return mix(
                mix(hash2(i), hash2(i.add(vec2(1.0, 0.0))), u.x),
                mix(hash2(i.add(vec2(0.0, 1.0))), hash2(i.add(vec2(1.0, 1.0))), u.x),
                u.y
            );
        }).setLayout({ name: "wasserRauschen", type: "float", inputs: [{ name: "p", type: "vec2" }] });

        // Organische Dünung: drei DEKORRELIERTE value-noise-Oktaven mit eigener Drift-Richtung → runde,
        // ungerichtete Hügel. Nie Gerstner/Sinus: `dot(xz, dir)` gibt per Konstruktion parallele Kämme
        // (Raster/Chevron). smoothstep-Interpolation → stetige Ableitungen, glatte Normale (kein Speckle).
        // `aWaveV` skaliert die Amplitude. Shader-only (Sheet-Daten unberührt, kein Worker-Mirror).
        const oceanSwell = Fn(([xz]) => {
            const t = uTime;
            const [F, D] = [AnazhRealm.WASSER_WELLE.frequenz, AnazhRealm.WASSER_WELLE.duenung];
            const w1 = vnoise(xz.mul(F[0]).add(vec2(t.mul(0.06), t.mul(0.04)))).sub(0.5);
            const w2 = vnoise(xz.mul(F[1]).add(vec2(t.mul(-0.05), t.mul(0.07)))).sub(0.5);
            const w3 = vnoise(xz.mul(F[2]).add(vec2(t.mul(0.08), t.mul(-0.06)))).sub(0.5);
            const h = w1.mul(D[0]).add(w2.mul(D[1])).add(w3.mul(D[2]));
            return vec3(float(0.0), h, float(0.0));
        });

        // === VERTEX-STAGE: Gerstner-Wellen-Displacement + Tangenten-Normale.
        // Per-Vertex-Attribute aFlow/aWave (+ aDepth, aSlope unten). aWave gated die
        // Wellen-Amplitude (Ozean voll, See/Fluss still) → kein Riss am Ufer.
        const aFlowV = attribute("aFlow", "vec2");
        const aWaveV = attribute("aWave", "float");
        // DER SEEGANG IST FETCH-BEGRENZT (planet.wasser.seegang; das Band und seine Quelle: gelaende-core STREICH, Sverdrup–Munk–
        // Bretschneider, SPM 1984): `aStreich` = √(F/fRef) des Orts (der Kern, je Vertex des Sheets), der Wind am Wasser U (m/s, das
        // Wind-Gesetz wie die Weißkappe) — die Dünung trägt Hs(F, U)/Hs(fRef, U) = min(f, U/U_voll)/min(1, U/U_voll). Die Bucht der
        // Station seegang#1 (F 1 814 m) wogt im Regen-Wind (U 6,5 m/s) mit 19 % der offenen See, die offene See (F ≥ 50 km) ganz.
        // Bis seegang-spiegel 4 trug jedes Wasser auf Meereshöhe die Dünung der offenen See (aWave = die Höhen-Rampe allein): die
        // Bucht trug Hs 1,44 m (das Band an ihr: 0,14 m) und ihr Wasser stieg über den Steg des Anlegers (Bahn 0,2 m über dem Spiegel)
        const aStreichV = attribute("aStreich", "float");
        const streichS = uWind
            .mul(
                (AnazhRealm.WIND_BOE.mitte * globalThis.__phytoCore.WIND_FELD.sturmMS) /
                    globalThis.__gelaendeCore.streichUvoll(this.state.gravity)
            )
            .max(1e-4);
        const streichK = aStreichV.min(streichS).div(streichS.min(float(1.0)));
        // Die Wind-Zeile hat zwei Glieder: w0 ist die Dünung der offenen See (sie läuft auch bei Flaute), w1·Wind die See des Winds.
        // Die See des Winds trägt k; die Dünung erreicht das Wasser nur durch seine Öffnung zur offenen See und trägt f selbst —
        // hinter der Öffnung im Lee ist die gebeugte Welle ≤ 0,5 der einlaufenden (EM 1110-2-1100 II-7: K = 0,5 an der
        // Schattengrenze, tiefer im Lee kleiner); die Bucht (f 0,19) liegt im Lee, die offene See (f 1) trägt sie ganz.
        const seegangF = float(WG.wind[0]).mul(aStreichV).add(uWind.mul(WG.wind[1]).mul(streichK));
        // V18.14 — der MAKRO-Kontext: die echte Wassertiefe (L−Bett) pro Vertex.
        // DIE GEZEIT IM BILD (planet.wasser.gezeiten #1): der Vertex des Meers liegt in seiner Ruhe-Höhe (`aMeer` 1, der Sheet-Bau
        // `_computeWaterSheetData`), der Hub der Stufe, die jetzt gilt (`uGezeit` = `_gezeitHubBild`, derselbe, den der Körper in
        // `_wasserNetzHoehe` addiert), hebt Fläche und Säule — kein Neubau je Stufe für die Höhe
        const uGezeit = HU.gezeit;
        const aMeerV = attribute("aMeer", "float");
        const gezeitHebt = uGezeit.mul(aMeerV);
        const aDepthV = attribute("aDepth", "float").add(gezeitHebt).max(float(0.0));
        // aSlope = |∇top| der Wasser-Oberfläche je Vertex (vom Zell-Sheet aus den geglätteten Spalten-
        // Dächern; Lippen/Vorhänge hoch) — treibt das Wildwasser (steile Läufe schäumen weiß).
        const aSlopeV = attribute("aSlope", "float");
        // Gefrorenes Wasser wogt und kräuselt nicht (`fluessig` 0): die Deckung des Eises (`_eisDeckung`) an der Welt-Höhe
        // und der Säule, die auch die Farbe liest.
        const eisU = { eisNull: uEisNull, eisVoll: uEisVoll, eisSchnee: uEisSchnee, eisMeer: uEisMeer };
        const fluessig = float(1.0).sub(
            this._eisDeckung(TSL, eisU, modelWorldMatrix.mul(vec4(positionLocal, 1.0)).y.add(gezeitHebt), aDepthV)
        );

        const p = positionLocal.add(vec3(float(0.0), gezeitHebt, float(0.0)));
        // Welt-verankert: mesh.position = (0,0,0), positionLocal.xz = Welt-xz. Offene SEE (`aWaveV`) trägt
        // `oceanSwell`; See + Fluss eine organische, advektierte Mehr-Oktav-Noise-Kräuselung (keine Sinus-
        // Kämme, kein fixes Gitter → keine parallelen Linien/6-Ecke an Konfluenzen); der Fluss driftet
        // stromab (flowMix·flowDir), der See steht. Amplitude `uLakeRipple`, tiefenskaliert. Shader-only.
        const flowMag = aFlowV.length();
        // Weite flowMix-Rampe (0.03–0.30): ein kleiner aFlow-Versatz am Bett-Naht-Rand gibt keine harte
        // Kräuselungs-Kante (sonst bliebe die Chunk-Naht im Fluss sichtbar).
        const flowMix = smoothstep(float(0.03), float(0.3), flowMag); // 0 still (See/Ozean) → 1 Fluss
        const flowDir = aFlowV.div(flowMag.max(float(0.0001)));
        // Kräusel-Amplitude = Floor 0.3 + weite aDepth-Rampe (0.4→4.0 m): aDepth springt an Bett-Nähten
        // minimal — eine harte Rampe machte daraus eine sichtbare Linie. Shader-only.
        // DAS STILLE WASSER STEHT (A12): was das Kräuseln treibt, ist eine Zeile des Gesetzes (`WASSER_WELLE.treiber`): t0
        // trägt die STRÖMUNG (der Fluss wirbelt auch ohne Wind, flowMix), t1 · Wind der Wind über jedem Wasser; der See ohne
        // Strömung kräuselt nur im Wind (Wind 0: ein Spiegel). Bis A12 kräuselte er mit der Normal-Zeile `wind` (w0 + w1 ·
        // Wind) auch in der Flaute: an der Tafel (Wind 0,06) bis ±0,75 m Hub auf 14 m Welle — der Fresnel des streifenden
        // Blicks (1–5°) sprang mit Neigung und Hub je Pixel und zerlegte das Spiegelbild in dunkle Flecken (spiegelTreue Ego
        // 0,463 → 0,563, Third 0,545 → 0,563). Die Hülle `_wasserHubM` liest denselben Treiber.
        // C61: der Wind-Anteil ist die Neigung nach Cox & Munk (`uLakeRipple` = `kraeuselAusWind`, je Bild `_wasserWindTakt`),
        // nie mehr ein gehaltener Regler × Wind (der See kräuselte ∝ Regler · U statt ∝ √U)
        const kraeuselWind = float(AnazhRealm.WASSER_WELLE.treiber[0])
            .mul(flowMix)
            .add(uLakeRipple.mul(AnazhRealm.WASSER_WELLE.treiber[1]));
        const rippleAmt = float(AnazhRealm.WASSER_WELLE.kraeuselDecke)
            .mul(float(0.3).add(smoothstep(float(0.4), float(4.0), aDepthV).mul(float(0.7))))
            .mul(kraeuselWind);
        // EINE Displace-Quelle (Ozean-Gerstner + organische Kräuselung) für alle 3 Normal-Samples.
        const surfDisp = Fn(([xz]) => {
            // Offene See: organische Dünung, nur wo aWaveV hoch — ×(1−flowMix), weil auch Binnenwasser
            // aWaveV > 0 trägt; fließende Flüsse bekommen nur die advektierte Kräuselung, die Mündung blendet
            // weich. Der Rest-Moiré im steilen Lauf-Kern kommt von der Fresnel-Lesart (s. `fres`-Block).
            const ocean = oceanSwell(xz).mul(aWaveV).mul(float(1.0).sub(flowMix)).mul(seegangF);
            // See + Fluss: organische, advektierte Kräuselung (stromab in Flüssen, still in Seen) — zwei Lagen der
            // Fluss-Phase, je höchstens eine Phase weit getragen.
            // Kräusel-Oktaven klar UNTER der Mesh-Nyquist (~1,8-m-Raster → 3,6 m): 0.07 ≈ 14 m, 0.12 ≈ 8 m,
            // Hoch-Oktave leiser (0.4); die Amplitude 2.2·rippleAmt bleibt. Das Kern-Muster steiler Läufe ist
            // nicht die Amplitude, sondern die Fresnel-Lesart der Steilflächen-Normale (s. `fres`-Block).
            // Gilt für See UND Fluss; der Ozean trägt `oceanSwell`.
            const K = AnazhRealm.WASSER_WELLE;
            const kraeuselLage = (weg, versatz) => {
                const q = xz.sub(flowDir.mul(weg.mul(flowMix))).add(versatz);
                // die Wind-Drift nur im stehenden Wasser: im Strom trägt der Fluss das Muster (C76, Richtung)
                return vnoise(q.mul(float(0.07)).add(uTime.mul(float(0.02)).mul(float(1.0).sub(flowMix)))).add(
                    vnoise(q.mul(float(0.12))).mul(float(K.oktave))
                );
            };
            const rippleH = mix(kraeuselLage(flussWegA, vec2(0.0, 0.0)), kraeuselLage(flussWegB, LAGE_B), phaseBlend)
                .sub(float(K.mitte))
                .mul(float(K.kraeusel));
            const ripple = vec3(float(0.0), rippleH.mul(rippleAmt), float(0.0));
            return ocean.add(ripple).mul(fluessig);
        });
        const disp = surfDisp(p.xz);
        const pd = p.add(disp);
        const vWave = disp.y;

        // Normale aus Tangenten-Kreuzprodukt (3 Samples: pd, px, pz) — alle durch surfDisp,
        // damit die stromab-Welle die Normale (Sonnen-Glitzer) korrekt trägt.
        // Bei ruhiger See (aWaveV=0, rippleAmt klein) degeneriert das Kreuzprodukt sauber zu (0, 1, 0).
        const e = float(1.4);
        const pxBase = vec3(p.x.add(e), p.y, p.z);
        const pzBase = vec3(p.x, p.y, p.z.add(e));
        const pxPos = pxBase.add(surfDisp(vec2(p.x.add(e), p.z)));
        const pzPos = pzBase.add(surfDisp(vec2(p.x, p.z.add(e))));
        const nrmRaw = normalize(cross(pzPos.sub(pd), pxPos.sub(pd)));
        // n.y < 0 → flip (sicherer Up-Vektor) via cond-Knoten.
        const nrmFlipped = cond(nrmRaw.y.lessThan(0.0), nrmRaw.mul(-1.0), nrmRaw);

        // World-Position des displaced Vertex (für Lighting + Fog).
        const wp = modelWorldMatrix.mul(vec4(pd, 1.0));
        const vWorldPos = wp.xyz;
        // World-Raum-Normale via modelNormalMatrix (mat3 inverse-transpose).
        // Bei Wasser-Mesh (nur Translation, keine Skalierung) identisch zu
        // mat3(modelMatrix) — die V8.44-Lehre.
        const vNormalWorld = normalize(modelNormalMatrix.mul(nrmFlipped));
        // DAS LICHT DES ORTS: E/π einer waagrechten Fläche aus dem EINEN Baustein (`_weltLicht`: Sonne und Himmel —
        // dieselben Quellen wie jedes Mesh), die direkte Sonne mal der SONNEN-SICHT am Ort des Wassers (`_sonnenSicht`: der
        // Horizont des Gelände-Gesetzes × der Wurf der Wolke — dieselbe Sicht, die die Kaskaden jedem Empfänger der Welt geben).
        // Das Wasser ist MeshBasic, kein Empfänger der Kaskaden: bis w28-wasser-sicht trug es die Sonne auch hinter dem Grat und
        // unter der Wolke — der Glanz stand im Schatten des Ufers, der Körper hell wie in der Sonne. Glanz und Licht lesen
        // dieselbe Sicht (`_wasserBlick` `sonne`).
        const sonne = this._sonnenSicht(vWorldPos);
        const licht = this._weltLicht().at(vec3(0, 1, 0), null, sonne);

        // === FRAGMENT-STAGE: Wasserfarbe + Foam + Spec + Fresnel-Alpha (die Luft: scene.fogNode).
        const xz = vWorldPos.xz;
        // Normale nach oben gezwungen (cond-flip wie Vertex-Pfad).
        const nUpRaw = normalize(vNormalWorld);
        const n = cond(nUpRaw.y.lessThan(0.0), nUpRaw.mul(-1.0), nUpRaw);

        // === DER OPTISCHE WEG (Meter, pro Pixel) ===
        // Der Tiefenpuffer (Terrain dahinter, `_szeneTiefe`) minus dieses Fragment als Sicht-Tiefe in METERN
        // (`linearDepth` ist [0,1] über cameraNear…cameraFar), auf den Sicht-Strahl gestreckt (Strahl-Länge ÷
        // Sicht-Tiefe des Fragments): der Weg des Lichts vom Grund durchs Wasser ins Auge — ~0 an der Uferlinie, die
        // weiche Kante folgt dem Terrain, egal wie grob das Mesh. Bis V18.530 las das Ufer die [0,1]-Tiefe roh gegen
        // Viewport-Regler (Saum 0,0305, Schaum ×12): die Luft hob cameraFar auf 8500 m → der Saum war 259 m breit (die
        // Seen standen bei Alpha 0,4 statt durchscheinend), der Ufer-Schaum 3 km (Blick-Tour 07: weiß wie Eis).
        const sceneLin = linearDepth(this._szeneTiefe());
        const fragLin = linearDepth(depth);
        const _tiefeM = cameraFar.sub(cameraNear);
        const _fragTiefeM = fragLin.mul(_tiefeM).add(cameraNear).max(float(1e-3));
        const wegM = max(sceneLin.sub(fragLin), float(0.0))
            .mul(_tiefeM)
            .mul(length(cameraPosition.sub(vWorldPos)).div(_fragTiefeM));
        // DAS GEWÄSSER DER ECKE (unter-wasser): der Körper und sein Durchlass je Typ aus dem EINEN Medium (`_wasserMedium`:
        // R∞ und K_d der Optik des Gesetzes, dieselbe, die die Kamera unter dem Spiegel liest), gemischt nach dem, was die Ecke
        // vom Gewässer weiß — der Ozean-Anteil `aWave` (das Meer) und die Strömung (`riverness`, 0 See … 1 Lauf; die Ecke kennt
        // die Breite des Laufs nicht: jeder Lauf trägt hier den Körper des Bachs, bei mittlerem Abfluss); stehend der See. Bis
        // unter-wasser trug jedes Wasser über dem Spiegel die Look-Zahl `wK` (6,5/2,0/1,2) und b_b 0,1: ein Körper für alle.
        const fmag = length(aFlowV);
        const riverness = smoothstep(float(0.04), float(0.5), fmag);
        // DAS JAHR DES KÖRPERS (plankton-gesetz): Körper und Durchlass sind Uniforms — das Plankton des Typs wechselt mit der Phase
        // des Jahrs (`_wasserTypTakt`: je Wechsel der Klasse des Mediums, nie je Bild); bis plankton-gesetz backte der Stoff sie als
        // Konstante: der See trug im Winter das Grün des Sommers.
        const koerperTyp = {};
        const typ = (art) =>
            (koerperTyp[art] = [
                uniform(new THREE.Vector3(...this._wasserKoerperArt(art))),
                uniform(new THREE.Vector3(...this._wasserMedium(0, 0, art).kd)),
            ]);
        const [tSee, tLauf, tMeer] = ["see", "bach", "meer"].map(typ);
        const jeTyp = (i) => mix(mix(tSee[i], tLauf[i], riverness), tMeer[i], aWaveV.clamp(0.0, 1.0));
        const koerperAlbedo = jeTyp(0);
        // DER DURCHLASS (Beer-Lambert, K_d des Gewässers je Kanal): der Weg vom Grund zum Auge plus der Weg des
        // Lichts vom Spiegel zum Grund (die Säulen-Tiefe aDepth) — am Ufer scheint der Grund durch (T → 1), im
        // Tiefen deckt der Wasser-Körper (T → 0).
        const durchlass = exp(jeTyp(1).mul(wegM.add(aDepthV)).negate());
        const T = dot(durchlass, vec3(0.2126, 0.7152, 0.0722));

        // DER SCHAUM IST DAS GESETZ: WASSER_GESETZ.schaum kennt das Ufer und den Kamm, das Studio schäumt nur dort —
        // hier die Ufer-Linie aus dem optischen Weg (unten), der Ozean-Kamm (aWave) und das Wildwasser am Steil-Lauf
        // (aSlope). Bis V18.531 lag ein Strähnen-Schaum ohne Gesetz über jedem Fluss (Schwelle 0,44 unter dem Rausch-
        // Mittel: ~60 % der Fläche bis 0,7 gedeckt, gate:wasser-leben B1) und ein Ufer-Band aus dem Attribut `aShore`,
        // das jeder Schreiber mit 0 füllte (je Pixel zwei Rauschen und ein Sinus für ×0).
        const fdir = aFlowV.div(max(fmag, float(0.0001)));
        // Die Fluss-Phase im Bild: je Lage der Weg stromab × der örtliche Strömungs-Anteil fmag (0 im See). Das Muster
        // lebt STABIL in Welt-XZ und wird nur verschoben — nie `dot(xz, fdir)`: |xz| ist ein Hebelarm, eine kleine
        // Drehung in Kurven springt den Noise-Input (Zickzack-Moiré).
        const strom = (weg, versatz) => xz.sub(fdir.mul(weg.mul(fmag))).add(versatz);
        const advA = strom(flussWegA, vec2(0.0, 0.0));
        const advB = strom(flussWegB, LAGE_B);
        // Die Wildwasser-Strähnen (0.11 ≈ 9 m, unter der Mesh-Nyquist ~3,6 m), zwei Lagen der Phase.
        const riverS1 = mix(vnoise(advA.mul(0.11)), vnoise(advB.mul(0.11)), phaseBlend);
        // DIE WEISSKAPPE IST DAS GESETZ (w28-wasser-sicht, WASSER_GESETZ.schaum.weisskappe): der Wind am Wasser in 10 m Höhe
        // (U = Stärke × die Mitte der Böe × `WIND_FELD.sturmMS`, m/s — das Wind-Gesetz des Kerns) gibt den Anteil der See, den
        // brechende Kämme decken (Monahan: W = a·U^b), die Quantil-Kurve der Dünung die Schwelle q über der normierten Höhe h
        // (die Dünung des Orts ÷ ihr Maximum 0,5 · Σ duenung · aWave · Wind-Zeile): über q liegt genau W. Die Deckung der Kappe ist
        // `schaum.kamm`; `aWave` (Ozean) gated, `riverness` (0 See … 1 Fluss, die taperende aFlow-Rampe 0.04→0.5) blendet sie in
        // der Mündung aus. Bis w28-wasser-sicht schäumte jede Welle über 0,62 der Wellen-Höhe mit 0,6 — in jeder Flaute (Wind
        // 0,06 trägt noch 75 % der Dünung): weiße Kamm-Flecken auf ruhiger See.
        const WK = WG.schaum.weisskappe;
        const [qa, qb, qc] = WK.quantil;
        const uMS = uWind.mul(AnazhRealm.WIND_BOE.mitte * globalThis.__phytoCore.WIND_FELD.sturmMS).max(0.01);
        const kappeW = pow(uMS, float(WK.monahan[1])).mul(WK.monahan[0]).clamp(1e-6, 0.3);
        const kappeS = sqrt(log(kappeW).negate());
        const kappeQ = float(qa).add(kappeS.mul(qb)).add(kappeS.mul(kappeS).mul(qc));
        const duenungMax = float(0.5 * AnazhRealm.WASSER_WELLE.duenung.reduce((a, b) => a + b, 0))
            .mul(aWaveV)
            .mul(seegangF) // die Kappe deckt W des Winds auch auf der kurzen Dünung (die Höhe normiert an ihrem eigenen Maximum)
            .max(1e-3);
        const crest = smoothstep(kappeQ.sub(0.03), kappeQ.add(0.03), vWave.div(duenungMax)).mul(aWaveV);
        const foam = crest.mul(WG.schaum.kamm).mul(float(1.0).sub(riverness));

        // Uferlinien-Schaum aus der Tiefe: ein heller Saum genau am Wasser-Rand, pro Pixel terrain-folgend.
        // Glitzer glatt (0.8 + 0.2·noise) — stärkere Speckel-Varianz machte das Band als distinkte Textur lesbar.
        const shoreSparkle = float(0.8).add(vnoise(xz.mul(0.5).add(uTime.mul(0.2))).mul(0.2));
        // Der Schaum-Saum sitzt an der Uferlinie UND ist auf echte flache Tiefe gegated (`realShallow`:
        // aDepth < uDepthFoam m) → nur die echte Kante schäumt, nicht der ganze flache Fluss.
        const realShallow = float(1.0).sub(smoothstep(float(0.0), uDepthFoam, aDepthV));
        // Das Ufer-Band des Schaums: der optische Weg unter dem Ufer-Maß des Gesetzes (WASSER_GESETZ.schaum.ufer,
        // 0,26 m), weiche Rampe, Spitze 0,3.
        const foamShore = float(1.0).sub(smoothstep(float(0.0), float(WG.schaum.ufer), wegM));
        // DER SAUM SCHÄUMT NUR, WO DIE WELLE BRICHT (Kopf 3, die helle Glasnaht): Schaum am Ufer ist Luft, die eine brechende Welle
        // einschlägt — sie bricht, wo ihre Höhe H die Tiefe d um den Brecher-Index übersteigt, H ≥ γ·d mit γ = 0,78 (McCowan 1894,
        // „On the highest wave of permanent type“, Phil. Mag. 38). H ist die Höhe Kamm–Tal der Dünung am Ort (2 × ihre Amplitude
        // `duenungMax`); Bach und ruhiger See tragen keine (aWave 0): an ihrer Linie steht kein Schaum, sondern das nasse Ufer.
        // Bis hier schäumte JEDE flache Kante mit 0,3 — am Bach von Fresnid ein weißes Glas-Band beidseits (fluss-breite 1–4: dort
        // steht eine dunkle Linie).
        const bricht = clamp(duenungMax.mul(2.0).div(aDepthV.max(1e-3).mul(0.78)), 0.0, 1.0);
        const depthFoam = foamShore.mul(realShallow).mul(shoreSparkle).mul(0.3).mul(bricht);
        // Detail-Fade mit der Kamera-Distanz (70 → 200 m): die hochfrequenten Schaum-Strähnen + Schimmer-
        // Noise aliasen ab ~100 m zu Moiré. Basis-/Tiefen-Farbe und Sonnen-Glitzern bleiben. Render-only.
        const camDist = length(cameraPosition.sub(vWorldPos));
        // V18.373 — der Fade greift früher (70→45 m): das hochfrequente Kräuselungs-/Schaum-Detail
        // beruhigt sich schon im Mittelfeld (das konzentrische Fluss-Moiré) statt erst fern.
        const detailFade = float(1.0).sub(smoothstep(float(45.0), float(190.0), camDist));
        // Wildwasser: steile Wasser-Oberfläche (aSlope ab 1.2, Vorhang ~4 voll) schäumt weiß — nah als
        // Strähnen (riverS1) auf klarem Wasser (Basis 0.25, kein Vollverputz), fern flach-weiß (das Makro-
        // Feature bleibt, nur das Mikro-Detail fadet). Moderate Hänge bleiben klares Wasser.
        const whitewater = smoothstep(float(1.2), float(3.2), aSlopeV).mul(
            float(0.25).add(riverS1.mul(0.75).mul(detailFade))
        );
        // V14-Emotions-Haken: uEmotion > 0 hebt den Schaum des GESETZES an (die Welt atmet im Wasser: Ufer, Kamm, Wildwasser
        // schäumen bis doppelt), nie Schaum, wo das Gesetz keinen hat; 0 = das Bild des Gesetzes. Bis K16 legte die Stimmung
        // + 0,25 · uEmotion über JEDES Wasser — der ruhige Fluss trug bei der Boot-Stimmung 0,9 ein Schaum-Grau (Makro 300 m
        // Luma 0,387 gegen den Ring 0,106), das der Blick des Wassers (`_wasserBlick`) nicht kennt.
        // Schaumflocken treiben mit dem Strom (Fujita, Muste & Kruger 1998 LSPIV: Oberflaechen-Tracer tragen den Fluss im Bild,
        // diffus weiss, aus jeder Richtung sichtbar); dieselben zwei Lagen der Fluss-Phase, 0 im See. Die Dichte ist das Gesetz
        // `WASSER_TRACER` (Keane & Adrian 1992: N_I ≥ 5 je Fenster); die Schwelle greift JE LAGE, dann blendet die Phase —
        // vor der Schwelle gemischt fiel die Varianz bei der halben Blende auf 1/√2 und die Flocken starben im Takt der Phase.
        // Die Flocke ist OPAK (Schaum ist Luft im Film, er deckt den Spiegel): ihre Deckung ist die Fläche, ihr Weiß `TR.hell` —
        // bis hier mischte sie 0,42 über den Spiegel, im Sonnenglanz trug sie keine Textur (210°/9 m: 3 von 12 Blöcken)
        const TR = AnazhRealm.WASSER_TRACER;
        // die Flocke steht nur, wo das Wasser BRICHT (Steilheit `bruchVon` … `bruchAb`): der ruhige Lauf trägt keine, er zeigt
        // Spiegel, Tiefe und Grund — bis hier lag das Muster über jedem Bach (Pose -1154 1070: grau 31 % des Streifens)
        const flockBricht = smoothstep(float(TR.bruchVon), float(TR.bruchAb), aSlopeV);
        const fleck = (q) =>
            smoothstep(float(TR.schwelle), float(TR.schwelle + 0.1), vnoise(q.mul(TR.frequenz).add(41.7)));
        const flockDeck = clamp(
            mix(fleck(advA), fleck(advB), phaseBlend)
                .mul(flockBricht)
                .mul(smoothstep(0.1, 0.4, fmag))
                .mul(detailFade)
                .mul(fluessig)
                .mul(uEmotion.add(1.0)),
            0.0,
            1.0
        );
        const foamD = clamp(max(max(foam, depthFoam).mul(detailFade), whitewater).mul(uEmotion.add(1.0)), 0.0, 1.0);

        // Flow-ausgerichtete Mikro-Kräuselung der NORMALE (Fragment-Stage): das Sonnen-Glitzern wandert
        // stromab. Bewusst KEIN Vertex-Displacement (Narben-Wand: kein Querschnitt, keine Naht).
        // Advektiertes Mehr-Oktav-Noise statt `sin(dot(xz,fdir))` (parallele Glitzer-Linien), dieselben zwei Lagen
        // der Fluss-Phase; Amplitude ∝ `fmag` (0 im See) × `detailFade`.
        // Flow-Kräuselung in der Fragment-Stufe (unter der Mesh-Nyquist ~2 m): die Windsee `WASSER_GLANZ`, Amplitude 0.2,
        // `detailFade` 45 m — glättet Fragment-Aliasing auf ruhigem/Rand-Wasser. Das Kern-Muster steiler Läufe sitzt
        // nicht hier, sondern an der Fresnel/Steilflächen-Normale (s. `fres`-Block). Shader-only.
        // Die Kapillar-Oktave (λ ≈ 0,45 m, nah eingeblendet): Fujita 1998 LSPIV — Textur kleiner als das Fenster,
        // sonst Blenden-Problem; arXiv 1607.04139 (2016) c_min 0,23 m/s ≪ Strom 1,2 m/s → sie reitet auf dem Fluss.
        const feinNah = float(1.0).sub(smoothstep(15.0, 40.0, camDist));
        // Neigung der Kapillaren: rms ≈ 0,09 (Cox & Munk 1954: σ² = 0,003 + 0,00512·U, U 3–5 m/s → σ 0,1–0,17) — die Strömung
        // trägt sie (Turbulenz des Betts), nicht der Wind: Stärke ∝ fmag, ohne windF
        const feinStaerke = float(0.6).mul(feinNah).mul(fmag).mul(detailFade).mul(fluessig);
        const fein = (q) => vnoise(q.mul(2.2).add(23.1)).sub(0.5);
        // DER GLANZ-TRÄGER IST DIE WINDSEE DES BACHS (`WASSER_GLANZ`, JONSWAP λp ≈ 0,19 m): kleiner als das LSPIV-Fenster, reitet
        // er mit dem Strom und versetzt beim Wechsel der Lagen nur Zentimeter; nah eingeblendet wie die Kapillaren (unter dem Pixel
        // wird er die Rauheit der Fläche, nie Moiré). Bis C76c: Meter-Oktaven 0,14 / 0,32 je m.
        const glanzF = 1 / AnazhRealm.wasserGlanzLambda(AnazhRealm.WASSER_GLANZ);
        const glanzOber = AnazhRealm.WASSER_GLANZ.ober;
        const glitzerLage = (q) =>
            vnoise(q.mul(glanzF))
                .add(vnoise(q.mul(glanzF * glanzOber).add(11.3)).mul(0.35))
                .sub(0.675)
                .mul(feinNah);
        const flowRipple = mix(glitzerLage(advA), glitzerLage(advB), phaseBlend)
            .mul(float(0.2).mul(fmag).mul(windF).mul(detailFade).mul(fluessig))
            .add(mix(fein(advA), fein(advB), phaseBlend).mul(feinStaerke));
        // die Kapillaren kippen die Fläche in BEIDE Achsen (isotrop, Cox & Munk 1954) — sonst trägt nur der Blick längs Textur
        const LAGE_Q = vec2(5.7, 9.1);
        const querRipple = mix(fein(advA.add(LAGE_Q)), fein(advB.add(LAGE_Q)), phaseBlend).mul(feinStaerke);
        const nFlow = normalize(
            n.add(
                vec3(
                    fdir.x.mul(flowRipple).sub(fdir.y.mul(querRipple)),
                    float(0.0),
                    fdir.y.mul(flowRipple).add(fdir.x.mul(querRipple))
                )
            )
        );
        const viewDir = normalize(cameraPosition.sub(vWorldPos));
        const { eigen, fres } = this._wasserBlick(TSL, WG, {
            n: nFlow,
            ort: vWorldPos,
            viewDir,
            T,
            koerper: koerperAlbedo,
            irr: licht,
            sonne,
            sunCol: uSunCol,
            sunDir: uSunDir,
            light: uLight,
            eis: this._eisDeckung(TSL, eisU, vWorldPos.y, aDepthV),
            eisSchnee: this._eisSchneeDeckung(TSL, eisU, vWorldPos.y),
        });
        const fw = foamD.mul(0.7);
        // DIE DECKUNG (Standard-Blending: Bild = C·α + Grund·(1−α)): der Grund kommt mit T·(1−F)·(1−fw) durch, also
        // α = 1 − T·(1−F)·(1−fw) und C = (fw·Schaum + (1−fw)·eigen) / α — am Ufer scheint der Grund (α → F),
        // im Tiefen deckt der dunkle Körper, unter flachem Winkel der Himmel (F → 1). α ≥ F ≥ 0,02: kein Pol.
        // DER GRUND UNTER DEM SPIEGEL IST DUNKLER (omen-b 4.12., der Bach ist Gras): das Licht, das den Grund erreicht, trat durch den
        // Spiegel (1 − F der Sonne), und was der Grund ins Wasser streut, verlässt es nur gebrochen — die Strahldichte fällt um
        // 1/n² (Mobley 1994, „Light and Water“ §4.3, das n²-Gesetz der Strahldichte), den Rest hält die Total-Reflexion im Wasser.
        // n aus dem Fresnel der Stoff-Zeile (F0 = ((n − 1)/(n + 1))², Grün). Bis hier sah das Auge den Grund durch den Spiegel wie
        // durch Luft: der flache Bach an der Mühle von Fresnid (0,35 m) dunkelte sein Bett nur um ein Fünftel und las als Erdweg.
        // Im Tiefen deckt der Körper (T → 0): dort ändert sich nichts; bei 0 m Tiefe bleibt der Grund sichtbar (× η ≈ 0,55).
        const wf0 = this._wasserOptikLeser(TSL).f0.y;
        const wn = float(1.0)
            .add(sqrt(wf0))
            .div(float(1.0).sub(sqrt(wf0)));
        const sonneN = clamp(normalize(uSunDir).y, 0.0, 1.0);
        const fSonne = wf0.add(
            float(1.0)
                .sub(wf0)
                .mul(pow(float(1.0).sub(sonneN), float(5.0)))
        );
        const grundDurch = float(1.0).sub(fSonne).div(wn.mul(wn));
        // die Flocken liegen als eigene Lage ÜBER Spiegel und Schaum: C·α = d·hell·Schaum + (1−d)·(fw·Schaum + (1−fw)·eigen)
        const alpha = float(1.0).sub(
            T.mul(grundDurch).mul(float(1.0).sub(fres)).mul(float(1.0).sub(fw)).mul(float(1.0).sub(flockDeck))
        );
        const farbe = mix(mix(eigen, uFoam.mul(licht), fw), uFoam.mul(licht).mul(TR.hell), flockDeck).div(
            max(alpha, float(1e-3))
        );

        // Die Luft legt der EINE Luft-Knoten auf (`scene.fogNode`, mat.fog) — kein eigener Wasser-Nebel.

        // Dünnes Wand-Bluten pro Pixel cullen: optischer Weg < uMinDepth (m) → Alpha 0, das Fragment fällt per
        // mat.alphaTest weg. Bei uMinDepth = 0 unverändert; tiefes Wasser bleibt.
        // DAS WASSER WEICHT DER LINIE (A157): wo das Werk der Linie steht (`_linieLoch`, dasselbe Band wie der Boden in
        // wasser-zellen), trägt sein eigenes Wasser den Lauf — bis hier lag die Hydrosphäre darunter als Rechteck mit harter Kante.
        const alphaCulled = cond(wegM.lessThan(uMinDepth).or(this._linieLoch(THREE.TSL, vWorldPos)), float(0.0), alpha);

        const mat = new THREE.MeshBasicNodeMaterial();
        mat.name = "wasser"; // die Art (A143b): der EINE Stoff aller Wasser-Sätze
        mat.positionNode = pd;
        // DER MESS-MODUS DES SPIEGELS (Kopf 3, nur im Akt — nie im Bild): `_spiegelMess` beim Bau schreibt R = F (der Fresnel, den
        // das Wasser je Pixel liest), G = 0,5 als Eich-Marke der Ausgabe, B = der Schaum fw, deckend und ohne Luft; der Akt baut das
        // Material mit ihm (`_tiefenKnotenTausch`), liest das Bild und baut es im selben Akt ohne ihn neu. Messer: spiegel_anteil =
        // F ÷ F_exakt(θ je Pixel).
        const mess = this._spiegelMess === true;
        mat.colorNode = mess ? vec4(fres, float(0.5), fw, float(1.0)) : vec4(farbe, alphaCulled);
        if (mess) mat.fog = false;
        mat.transparent = true;
        // V13.9 — Cull-Schwelle: Fragmente mit Alpha≈0 (oben gecullt) werden verworfen. 0.0001 liegt weit unter
        // dem minimalen echten Wasser-Alpha (F ≥ 0,02), discardet also NUR die gecullten.
        mat.alphaTest = 0.0001;
        // V9.49-c — depthWrite an: das vereinte Wasser-Mesh schreibt Tiefe,
        // also kann nichts mehr durch eine andere Wasserfläche scheinen.
        mat.depthWrite = true;
        // V9.49-f — polygonOffset: an streifender Schnitt-Linie (flaches
        // Wasser ⟂ sanft geneigtes Terrain) wäre sonst Flimmern → Wasser
        // minimal in Tiefe schieben, opakes Terrain gewinnt Gleichstände.
        mat.polygonOffset = true;
        mat.polygonOffsetFactor = 1;
        mat.polygonOffsetUnits = 1;
        // Wasser ist eine einseitige FLÄCHE: die Iso-Wicklung zeigt nach INNEN → BackSide zeigt die
        // Oberseite von oben, von unten wird sie gecullt (kein Wasser unter der Karte). Den Unterwasser-
        // Blick trägt der Voll-Bild-Tint (playerEyesUnderwater), nicht das Mesh.
        mat.side = THREE.BackSide;

        // koerperTyp ist ein Knoten des Materials (kein Takt-Uniform), er reist mit dem Heim zu den Lesern.
        HU.koerperTyp = koerperTyp;
        // UNIFORM-HEIMAT (Pflicht-Paar der Diät, die jeder Welt-Stoff bei seiner Erst-Zeichnung trägt): alle Takt-Uniforms
        // des Wassers sind geteilt → der Monitor darf auf die equals()-Bahn.
        this._uniformHeimatTeilen(HU);
        this.state.hydroSurfaceMaterial = mat;
        return mat;
    }

    // Zeichen-Device des Feld-Panoramas: ZUERST das des Renderers (r184 WebGPUBackend, geteilt), sonst lazy ein eigenes
    // (memoisiert; der Null-Renderer hat keins, swiftshader-Vulkan liefert echtes WebGPU).
    _feldZeichnerDevice() {
        try {
            const be = this.state.renderer && this.state.renderer.backend;
            const dev = be && be.device;
            if (dev && typeof dev.createShaderModule === "function") return dev;
        } catch (_e) {}
        return null;
    }
    _feldZeichnerEigenDevice() {
        if (this._feldZeichnerEigenDevP !== undefined) return this._feldZeichnerEigenDevP;
        const gpu = typeof navigator !== "undefined" ? navigator.gpu : null;
        if (!gpu) return (this._feldZeichnerEigenDevP = Promise.resolve(null));
        this._feldZeichnerEigenDevP = gpu
            .requestAdapter()
            .then((ad) => (ad ? ad.requestDevice() : null))
            .catch(() => null);
        return this._feldZeichnerEigenDevP;
    }

    // ===== DER FELD-PASS: die Ferne ohne Schalen-Geometrie =====
    // Jenseits der letzten Schale das PANORAMA (null Vertices, Kosten am Schirm) und davor der Analog-March — zwei
    // Draws mit EINER Aufgabe je Draw, die Kosten an den Pixeln, die etwas zeigen (Welle G, 06.10.): ein Vollbild-Draw,
    // der seine Tiefe im Fragment schreibt, verliert den frühen Tiefentest der GPU — der March lief für jedes der
    // 2,07 Mio. Pixel bei 1080p, auch hinter naher Geometrie (OMEN, GTX 1060: 2,40 ms für 1,3 % des Bildes).
    //   DER MARCH: je Analog-Satz EIN Stellvertreter (seine Welt-Hülle, ein Gesetz-Block je PLATZ die Hülle der Platz-
    //     Kugel) rasterisiert als Rückseite — nur Pixel, deren Strahl die Hülle trifft, marchen, und jedes nur den EINEN
    //     Satz (bzw. Platz) seines Stellvertreters; die Tiefe des Treffers schreibt das Fragment, der Tiefentest der
    //     Hardware wählt den nächsten Treffer über alle Stellvertreter.
    //   DAS PANORAMA: Vollbild-Dreieck auf der festen Tiefe 0,999999 OHNE Fragment-Tiefe — der frühe Tiefentest verwirft
    //     jedes Pixel, vor dem Szene oder Satz stehen; nur Himmels-Pixel schlagen das Panorama nach.
    // Höhen und Farben aus dem Fern-Faden (`_feldPassMal`) als polares Höhen+Farb-Feld (RGBA-Textur); das Fragment liest nur Texturen (kein
    // Gesetz im Fragment → keine Drift). Ohne Device/TSL kein Pass, die Schalen tragen den Blick.
    _feldPassEnsure(_fr) {
        const st = this.state;
        if (!st.scene || typeof THREE === "undefined") return null;
        // Fähigkeits-Wand am BACKEND: das Fragment ist rohes WGSL (TSL.wgslFn), das auf dem WebGL2-
        // Rückfall existiert, aber nie kompiliert — eine Existenz-Prüfung ist blind. Ohne WebGPU kein Pass
        // (die Schalen tragen den Blick, der Boot-Log nennt es einmal). Der __anazhFernRing-Hook ist der
        // Linsen-Seam (gate:fern-ring Band 8).
        if (!this._weltMarchGezeichnet() && !(typeof window !== "undefined" && window.__anazhFernRing === true))
            return null;
        const TSL = THREE.TSL;
        // DER EINE WELT-MARCH: Feld-Liste + Kapsel-Liste sind Pass-Bindings — ohne das
        // Organ existiert der Pass nicht (die Schalen tragen, byte-alt).
        const wm = this._weltMarchEnsure();
        // DIE LUFT: der Pass dunstet mit denselben Knoten wie jedes Mesh (Szene und THREE stehen hier, `_luftEnsure`
        // bricht ohne TSL-Organe laut).
        const luft = this._luftEnsure();
        const P = AnazhRealm.FELD_PASS;
        const PN = AnazhRealm.FELD_PANO;
        const W = AnazhRealm.WELT_MARCH;
        const daten = new Float32Array(P.az * P.rad * 4);
        const tex = new THREE.DataTexture(daten, P.az, P.rad, THREE.RGBAFormat, THREE.FloatType);
        tex.name = "feld-pass-ring";
        tex.minFilter = THREE.NearestFilter;
        tex.magFilter = THREE.NearestFilter;
        tex.needsUpdate = true;
        // DAS PANORAMA (Schattierungs-Persistenz): rgb = Rampen-Farbe, a =
        // Treffer-Distanz (0 = Himmel). Gebacken vom Compute (_feldPanoramaMal),
        // gelesen vom billigen Fragment — der 96-Schritt-March je Pixel ist tot.
        // In HALBER Genauigkeit (rgba16float, w28-preis-ort): fp16 trägt die Distanz in KM auf 2⁻¹¹ relativ (≤ 20 m bei 40 km, endlich bis 65 504 km — in Metern wurde jeder Treffer jenseits 65,5 km ∞, unter
        // der Auflösung des Dunsts) und die Farbe wie jedes HDR-Ziel — 0,94 MB statt 1,88 im Grafikspeicher. Die Werte des
        // Compute bleiben Float32, das Setzen wandelt (`_feldPanoramaMal`); Float16Array trägt jeder Chrome ab 135.
        if (typeof globalThis.Float16Array !== "function")
            throw new Error("FELD-PANORAMA: Float16Array fehlt (Browser vor Chrome 135)");
        const panoDaten = new globalThis.Float16Array(PN.az * PN.elev * 4);
        const panoTex = new THREE.DataTexture(panoDaten, PN.az, PN.elev, THREE.RGBAFormat, THREE.HalfFloatType);
        panoTex.name = "feld-pass-panorama";
        panoTex.minFilter = THREE.NearestFilter;
        panoTex.magFilter = THREE.NearestFilter;
        panoTex.needsUpdate = true;
        // DER SCHNEE DES PANORAMAS ALS WERT (schnee4): je Texel des Felds der Teil seiner Farbe, der den Schnee trägt (der Fern-Faden,
        // `feld` `schnee`: Grund × frei), je Texel des Panoramas derselbe am Treffer — das Fragment legt den Schnee mit dem Band der
        // Welt (`eisSchnee`) an der Höhe des Treffers darüber; ein Sprung der Jahreszeit malt kein Feld und kein Panorama neu
        const datenSchnee = new Float32Array(P.az * P.rad);
        const panoSchnee = new globalThis.Float16Array(PN.az * PN.elev);
        const panoSchneeTex = new THREE.DataTexture(panoSchnee, PN.az, PN.elev, THREE.RedFormat, THREE.HalfFloatType);
        panoSchneeTex.name = "feld-pass-panorama-schnee";
        panoSchneeTex.minFilter = THREE.NearestFilter;
        panoSchneeTex.magFilter = THREE.NearestFilter;
        panoSchneeTex.needsUpdate = true;
        // DER UMRISS JE SPALTE (A-Treppe platz1; Max 1988, Horizon Mapping: der Horizont einer Richtung ist das Maximum des
        // Höhenwinkels ihres Profils): je Azimut-Spalte die Elevation, über der kein Strahl mehr Boden trifft, relativ zur Mitte
        // des Bands — das Fragment legt die Grenze Feld/Himmel linear zwischen die Spalten; bis hier schnitt die Deckung der
        // Zeilen (≥ ½) sie je Spalte (0,47° ≈ 10 px) als Stufe
        const umrissDaten = new globalThis.Float16Array(PN.az);
        const umrissTex = new THREE.DataTexture(umrissDaten, PN.az, 1, THREE.RedFormat, THREE.HalfFloatType);
        umrissTex.name = "feld-pass-panorama-umriss";
        umrissTex.minFilter = THREE.NearestFilter;
        umrissTex.magFilter = THREE.NearestFilter;
        umrissTex.needsUpdate = true;
        // DIE KARTE DER KUGEL (A208): der Planet-Faden backt um den Anker je Azimut und logarithmischem Ring Farbe und Meer
        // (`planetKimmKarte`, planet-core); das Fragment liest je Bildpunkt jenseits des Felds, ob die Kugel dort Land oder Meer
        // trägt — bis A208 trug jeder Bildpunkt EINEN Wasseranteil (kimm.w 0,526), die Kugel war überall halb Meer
        const KK = AnazhRealm.KIMM_KARTE;
        const karteDaten = new globalThis.Float16Array(KK.az * KK.ringe * 4);
        const karteTex = new THREE.DataTexture(karteDaten, KK.az, KK.ringe, THREE.RGBAFormat, THREE.HalfFloatType);
        karteTex.name = "feld-pass-kimm-karte";
        karteTex.minFilter = THREE.NearestFilter;
        karteTex.magFilter = THREE.NearestFilter;
        karteTex.needsUpdate = true;
        const U = {
            camPos: TSL.uniform(new THREE.Vector3()),
            // Blick-Projektion (ohne TRAA-Versatz, je Takt aus der Kamera) und ihre Inverse: die Stellvertreter
            // rasterisieren mit DERSELBEN Matrix, aus der das Fragment seinen Strahl zieht — jedes Pixel, dessen
            // Strahl den Satz trifft, liegt in der Hülle seines Stellvertreters.
            vp: TSL.uniform(new THREE.Matrix4()),
            invVP: TSL.uniform(new THREE.Matrix4()),
            // Innenrand und Höhen-Deckel des gemalten Felds (der Panorama-Bake liest sie, _feldPanoramaRechnen)
            rMin: TSL.uniform(8000),
            hMax: TSL.uniform(500),
            elevMax: TSL.uniform(PN.elevMax),
            // die Mitte der Zeilen-Ballung = die Kimm −acos(R/(R+h)) des Bakes, nie 0 (C3, _feldPanoramaRechnen)
            elevMitte: TSL.uniform(0),
            // 1/(2R) des Körpers: der Treffer des Panoramas liegt d²/2R über seinem flachen Bild (C3, `punktKugel`)
            kruemm: TSL.uniform(0),
            // die Kugel je Pixel (C3, `feldPanorama`): (R, Meer, Feldrand rMax) und ihre Farbe (rgb, Teil mit Schnee) aus dem Bake
            kimm: TSL.uniform(new THREE.Vector4(0, 0, 0, 0)),
            kugel: TSL.uniform(new THREE.Vector4(0, 0, 0, 0)),
            // die Karte der Kugel (A208): (r0 m, ln(r1/r0), gilt 0|1, –) — ohne Karte trägt die Kugel kein Meer
            karteM: TSL.uniform(new THREE.Vector4(KK.r0M, 1, 0, 0)),
            // DAS AUGE DES BAKES (B14e): xyz, wo das Panorama gebacken wurde; w = 1, solange das Auge des Bilds im Schlüssel
            // steht (rebakeDist/rebakeHoehe) — sonst rechnet `feldPanorama` die Kugel-Funktion am Auge des Bilds
            panoAuge: TSL.uniform(new THREE.Vector4(0, 0, 0, 0)),
            nah: TSL.uniform(0.1),
            fern: TSL.uniform(9000),
            fwd: TSL.uniform(new THREE.Vector3(0, 0, -1)),
        };
        // DAS LICHT DER WELT: March und Panorama lesen den EINEN Baustein (`_weltLicht`) — dieselben Quellen, dieselbe BRDF wie jedes Mesh
        const WL = this._weltLicht();
        // DIE HEIMAT DES TAKTS (Pflicht-Paar der Diät, E1): jeder Wert des Satzes wechselt je Takt (Kamera, Licht) und gilt
        // dem EINEN Pass — als geteilte renderGroup lädt er EINMAL je Render statt einer Objekt-Gruppe, die je Wechsel
        // lädt (der Uniform-Wächter fand `camPos` · `invVP` · `l0d` 17.10. je Bild).
        this._uniformHeimatTeilen(U);
        // Das kompakte Teil der Gesetz-Streu (ein Stein, ein Blütenkopf) als rauer Ellipsoid: Noise-Term im GRÖSSEN-
        // normierten Raum ((p−c)/hn) — Amplitude UND Frequenz skalieren mit dem Teil, der Gradient ist größen-invariant
        // (sonst ∝ hn: Streifen, Lipschitz-Bruch). (Der Kegel-Stumpf der Baum-Sätze fiel 05.10. mit ihnen.)
        const sdEllipsoidRauFn = TSL.wgslFn(
            "fn sdEllipsoidRau(p: vec3<f32>, c: vec3<f32>, h: vec3<f32>) -> f32 {\n" +
                "    let q = (p - c) / h;\n" +
                "    let hn = min(h.x, min(h.y, h.z));\n" +
                "    let d0 = (length(q) - 1.0) * hn;\n" +
                "    let s = (p - c) * (1.5 / hn);\n" +
                "    let n = sin(dot(s, vec3<f32>(2.17, 3.31, 1.79))) * sin(dot(s, vec3<f32>(1.41, 2.63, 3.97)));\n" +
                "    return d0 + hn * 0.035 * n;\n" +
                "}"
        );
        const gradEllipsoidRauFn = TSL.wgslFn(
            "fn gradEllipsoidRau(p: vec3<f32>, c: vec3<f32>, h: vec3<f32>) -> vec3<f32> {\n" +
                "    let d = p - c;\n" +
                "    let q = d / h;\n" +
                "    let hn = min(h.x, min(h.y, h.z));\n" +
                "    let f0 = vec3<f32>(2.17, 3.31, 1.79);\n" +
                "    let f1 = vec3<f32>(1.41, 2.63, 3.97);\n" +
                "    let s = d * (1.5 / hn);\n" +
                "    let a0 = dot(s, f0);\n" +
                "    let a1 = dot(s, f1);\n" +
                "    let g0 = hn * d / max(h * h * length(q), vec3<f32>(1e-6));\n" +
                "    let gn = 0.035 * 1.5 * (cos(a0) * sin(a1) * f0 + sin(a0) * cos(a1) * f1);\n" +
                "    return g0 + gn;\n" +
                "}"
        );
        // DER KEIL DER HÜLLEN-FORM (S3, N5 — `HUELLE_KEIL_TYP`): der Kasten c ± h, oben geschnitten von der Ebene vom First
        // (die Kante bei +z · −z · +x · −x, Typ 2 · 3 · 4 · 5, volle Höhe) zur Gegenkante (Höhe 0); der Walm (0..1, im
        // Bruchteil des Typs: Typ + 0,49 · walm) schneidet die zwei Stirnen mit derselben Neigung — von (1 − walm) der Höhe
        // an der Stirn bis zum First, der um walm × Tiefe kürzer wird. Dieselbe Regel wie das Gitter des Gesetzbuchs
        // (fachwerk-core `_keilFlaechen`); ohne Walm ist Typ 2/3 das Dach-Prisma des Welt-March von gestern, byte-gleich.
        const keilKopf =
            "    let d = p - c;\n" +
            "    let qb = abs(d) - h;\n" +
            "    let db = length(max(qb, vec3<f32>(0.0))) + min(max(qb.x, max(qb.y, qb.z)), 0.0);\n" +
            "    let typ = floor(w + 0.001);\n" +
            "    let walm = clamp((w - typ) / 0.49, 0.0, 1.0);\n" +
            "    let xa = typ > 3.5;\n" +
            "    let hR = select(h.z, h.x, xa);\n" +
            "    let hU = select(h.x, h.z, xa);\n" +
            "    let dR = select(d.z, d.x, xa);\n" +
            "    let dU = select(d.x, d.z, xa);\n" +
            "    let s = select(-1.0, 1.0, typ < 2.5 || (typ > 3.5 && typ < 4.5));\n" +
            "    let invL = 1.0 / max(length(vec2<f32>(h.y, hR)), 1e-6);\n" +
            "    let ebene = (d.y * hR - s * dR * h.y) * invL;\n" +
            "    let walmE = select(-1e30, ((d.y - h.y * (1.0 - 2.0 * walm)) * hR + (abs(dU) - hU) * h.y) * invL, walm > 0.0005);\n";
        const sdKeilFn = TSL.wgslFn(
            "fn sdKeil(p: vec3<f32>, c: vec3<f32>, h: vec3<f32>, w: f32) -> f32 {\n" +
                keilKopf +
                "    return max(db, max(ebene, walmE));\n" +
                "}"
        );
        const gradKeilFn = TSL.wgslFn(
            "fn gradKeil(p: vec3<f32>, c: vec3<f32>, h: vec3<f32>, w: f32) -> vec3<f32> {\n" +
                keilKopf +
                "    if (walmE > db && walmE >= ebene) {\n" +
                "        let gU = sign(dU) * h.y;\n" +
                "        return select(vec3<f32>(gU, hR, 0.0), vec3<f32>(0.0, hR, gU), xa);\n" +
                "    }\n" +
                "    if (ebene > db) {\n" +
                "        let gR = -s * h.y;\n" +
                "        return select(vec3<f32>(0.0, hR, gR), vec3<f32>(gR, hR, 0.0), xa);\n" +
                "    }\n" +
                "    if (qb.x >= qb.y && qb.x >= qb.z) { return vec3<f32>(sign(d.x), 0.0, 0.0); }\n" +
                "    if (qb.y >= qb.z) { return vec3<f32>(0.0, sign(d.y), 0.0); }\n" +
                "    return vec3<f32>(0.0, 0.0, sign(d.z));\n" +
                "}"
        );
        // Die Kapsel-Liste liegt 2D (Zeilen à textureDimensions.x Texel): eine 1D-Zeile stieß ans garantierte WebGPU-
        // Limit (8192 Texel = 4096 Kapseln, 04.10. zu 59 % belegt, als die Fern-Streu ins Gesetz zog).
        const kapselTexelFn = TSL.wgslFn(
            "fn kapselTexel(k: texture_2d<f32>, i: i32) -> vec4<f32> {\n" +
                "    let b = i32(textureDimensions(k, 0).x);\n" +
                "    return textureLoad(k, vec2<i32>(i % b, i / b), 0);\n" +
                "}"
        );
        // DER STELLVERTRETER (Vertex): Instanz i = Feld-Eintrag i / gesetzBlock, Platz i % gesetzBlock. Ein Analog-Satz
        // trägt seine Welt-Hülle (Platz 0), ein Gesetz-Block je belegtem Platz die Hülle der Platz-Kugel; alles andere
        // (leerer Slot, ungenutzter Platz) fällt außerhalb des Clip-Raums und erzeugt kein Fragment. Der Saum (2 mrad +
        // 2 cm) hält Silhouetten, die ihre Hülle berühren, gegen Rundung im Raster. Die Clip-Tiefe hinter der fernen Ebene
        // klemmt auf die Ebene: das Fragment schreibt seine Tiefe selbst, die Raster-Tiefe entscheidet nur die Deckung.
        // DER TEIL IM JAHR (saison-am-laub, `FELD_JAHR_WGSL` neben seinem Schreiber): Laub und Blüte ziehen sich und tönen, der Rest steht
        const jahrPunktFn = TSL.wgslFn(AnazhRealm.FELD_JAHR_WGSL);
        // DAS FENSTER IM KASTEN (huelle-fenster, `HUELLE_FENSTER_WGSL` neben seinem Träger): liest nur das Raster eines Kastens (pB.w < 0)
        const fensterTonFn = TSL.wgslFn(AnazhRealm.HUELLE_FENSTER_WGSL);
        const sv = `${W.gesetzBlock}u`;
        const stellvertreter = TSL.wgslFn(
            "fn feldStellvertreter(i: u32, ecke: vec3<f32>, vp: mat4x4<f32>, camPos: vec3<f32>, liste: texture_2d<f32>, kapseln: texture_2d<f32>) -> vec4<f32> {\n" +
                "    let aus = vec4<f32>(2.0, 2.0, 2.0, 1.0);\n" +
                `    let j = i32(i / ${sv});\n` +
                `    let platz = i32(i % ${sv});\n` +
                `    let ty = j / ${W.spalten};\n` +
                `    let bx = (j % ${W.spalten}) * 8;\n` +
                "    let t0 = textureLoad(liste, vec2<i32>(bx, ty), 0);\n" +
                "    if (t0.w > -0.5) { return aus; }\n" +
                "    let t1 = textureLoad(liste, vec2<i32>(bx + 1, ty), 0);\n" +
                "    var lo = t0.xyz;\n" +
                "    var hi = t1.xyz;\n" +
                "    if (t1.w < -0.5) {\n" +
                "        if (platz >= i32(-t0.w + 0.5)) { return aus; }\n" +
                "        let gA = kapselTexel(kapseln, i32(-t1.w - 0.5) + platz * 2);\n" +
                "        if (gA.w < 0.001) { return aus; }\n" +
                "        lo = gA.xyz - vec3<f32>(gA.w);\n" +
                "        hi = gA.xyz + vec3<f32>(gA.w);\n" +
                "    } else if (platz > 0) {\n" +
                "        return aus;\n" +
                "    }\n" +
                "    let saum = 0.002 * length((lo + hi) * 0.5 - camPos) + 0.02;\n" +
                "    let p = mix(lo - vec3<f32>(saum), hi + vec3<f32>(saum), ecke);\n" +
                "    let c = vp * vec4<f32>(p, 1.0);\n" +
                "    return vec4<f32>(c.xy, min(c.z, c.w * 0.9999999), c.w);\n" +
                "}",
            [kapselTexelFn]
        );
        // DER MARCH (Fragment): der EINE Satz bzw. Platz des Stellvertreters. Liste je Feld (8 Texel):
        // [wAABB.min|d] [wAABB.max|einheit] [inv r0] [inv r1] [inv r2] [lokalMin|Schwund] [lokalGroesse|·] [·] — der
        // Strahl zieht in den GLIED-Raum (Knochen-Matrix = Animation), die Normale kommt aus dem SDF-Gradienten und die
        // Sonne beleuchtet (kein Nacht-Glühen). Rückgabe: rgb + Strahl-Länge (0 = kein Treffer → verworfen).
        const march = TSL.wgslFn(
            "fn feldMarch(ndc: vec2<f32>, i: u32, camPos: vec3<f32>, invVP: mat4x4<f32>, nah: f32, fern: f32, fwd: vec3<f32>, szeneTiefe: f32, schirm: vec2<f32>, ditherT: f32, saison: vec3<f32>, praesenz: vec3<f32>, liste: texture_2d<f32>, kapseln: texture_2d<f32>) -> vec4<f32> {\n" +
                "    let kein = vec4<f32>(0.0);\n" +
                "    let fern4 = invVP * vec4<f32>(ndc.x, ndc.y, 1.0, 1.0);\n" +
                "    // DER SCHWUND: dieselbe Interleaved-Gradient-Blende wie die Studio-Stufen (__phytoCore.lodDitherIGN)\n" +
                "    let schwundIgn = fract(52.9829189 * fract(schirm.x * 0.06711056 + schirm.y * 0.00583715) + ditherT);\n" +
                "    let fernP = fern4.xyz / fern4.w;\n" +
                "    let dir = normalize(fernP - camPos);\n" +
                "    let PI = 3.14159265358979;\n" +
                "    var bestT = 1e30;\n" +
                "    var getroffen = false;\n" +
                "    // DIE TIEFEN-GRENZE: steht vor diesem Pixel schon Geometrie (die Szenen-Tiefe vor dem Feld-Pass),\n" +
                "    // traced der March nur bis dorthin — dahinter verwürfe ihn der Tiefentest ohnehin (der Pass schreibt\n" +
                "    // seine Tiefe selbst, der Test fällt erst nach dem Fragment).\n" +
                "    if (szeneTiefe < 0.9999999) {\n" +
                "        let vzS = fern * nah / max(fern - szeneTiefe * (fern - nah), 1e-6);\n" +
                "        bestT = vzS / max(dot(dir, fwd), 1e-4);\n" +
                "    }\n" +
                "    var bestRgb = vec3<f32>(0.0);\n" +
                "    var bestN = vec3<f32>(0.0, 1.0, 0.0);\n" +
                "    let inv = 1.0 / dir;\n" +
                `    let j = i32(i / ${sv});\n` +
                `    let platz = i32(i % ${sv});\n` +
                `    let ty = j / ${W.spalten};\n` +
                `    let bx = (j % ${W.spalten}) * 8;\n` +
                "    let t0 = textureLoad(liste, vec2<i32>(bx, ty), 0);\n" +
                "    let d = t0.w;\n" +
                "    if (d > -0.5) { return kein; }\n" + // 0 = leer; negativ = ANALOG-Satz (−Anzahl der Primitive)
                "    let t1 = textureLoad(liste, vec2<i32>(bx + 1, ty), 0);\n" +
                "    let tA = (t0.xyz - camPos) * inv;\n" +
                "    let tB = (t1.xyz - camPos) * inv;\n" +
                "    let tMin3 = min(tA, tB);\n" +
                "    let tMax3 = max(tA, tB);\n" +
                "    let tN = max(max(tMin3.x, tMin3.y), max(tMin3.z, 0.5));\n" +
                "    let tF = min(tMax3.x, min(tMax3.y, tMax3.z));\n" +
                "    if (tF <= tN || tN >= bestT) { return kein; }\n" +
                "    let lm4 = textureLoad(liste, vec2<i32>(bx + 5, ty), 0);\n" +
                "    if (lm4.w > 0.0 && schwundIgn < lm4.w) { return kein; }\n" + // der Satz dithert aus, sein Mesh übernimmt
                "    let r0 = textureLoad(liste, vec2<i32>(bx + 2, ty), 0);\n" +
                "    let r1 = textureLoad(liste, vec2<i32>(bx + 3, ty), 0);\n" +
                "    let r2 = textureLoad(liste, vec2<i32>(bx + 4, ty), 0);\n" +
                "    let lm = lm4.xyz;\n" +
                "    let lg = textureLoad(liste, vec2<i32>(bx + 6, ty), 0).xyz;\n" +
                "    let c4 = vec4<f32>(camPos, 1.0);\n" +
                "    let oL = vec3<f32>(dot(r0, c4), dot(r1, c4), dot(r2, c4));\n" +
                "    let dL = vec3<f32>(dot(r0.xyz, dir), dot(r1.xyz, dir), dot(r2.xyz, dir));\n" +
                "    let invL = 1.0 / dL;\n" +
                "    let lA = (lm - oL) * invL;\n" +
                "    let lB = (lm + lg - oL) * invL;\n" +
                "    let lMin3 = min(lA, lB);\n" +
                "    let lMax3 = max(lA, lB);\n" +
                "    let tN2 = max(tN, max(lMin3.x, max(lMin3.y, lMin3.z)));\n" +
                "    let tF2 = min(tF, min(lMax3.x, min(lMax3.y, lMax3.z)));\n" +
                "    if (tF2 <= tN2) { return kein; }\n" +
                "    // ═══ DER ANALOG-MARCH (Schöpfer-Wort „analog!“) ═══\n" +
                "    // Sphere-Tracing der Kapsel-GESETZE im Glied-Raum: der Schritt\n" +
                "    // IST die Distanz (adaptiv), die Normale ist der EXAKTE SDF-\n" +
                "    // Gradient — digitalisiert wird nur hier, am Schirm-Pixel.\n" +
                "    let anzahl = i32(-d + 0.5);\n" +
                "    if (t1.w < -0.5) {\n" +
                "        // ═══ DAS VERTEILUNGS-GESETZ (Klein-Streu je Kachel): der EINE Platz des Stellvertreters ═══\n" +
                "        // [Pos|Hüllradius][yaw|scale|po|anzahl]: Kugel-Vortest, dann Sphere-Tracing des GETEILTEN\n" +
                "        // Vorlagen-Satzes im Platz-Raum (rotY(−yaw), /scale) — die Matrix bleibt Identität.\n" +
                "        let basis = i32(-t1.w - 0.5);\n" +
                "        let gA = kapselTexel(kapseln, basis + platz * 2);\n" +
                "        let oc = gA.xyz - camPos;\n" +
                "        let bq = dot(oc, dir);\n" +
                "        let disc = bq * bq - dot(oc, oc) + gA.w * gA.w;\n" +
                "        if (platz < anzahl && gA.w >= 0.001 && disc > 0.0) {\n" +
                "            let sq = sqrt(disc);\n" +
                "            let tGa = max(bq - sq, tN2);\n" +
                "            let tGe = min(min(bq + sq, tF2), bestT);\n" +
                "            if (tGe > tGa) {\n" +
                "                let gB = kapselTexel(kapseln, basis + platz * 2 + 1);\n" +
                "                let cy = cos(gB.x);\n" +
                "                let sy = sin(gB.x);\n" +
                "                let sk = max(gB.y, 1e-4);\n" +
                "                let ow = camPos - gA.xyz;\n" +
                "                let oP = vec3<f32>(cy * ow.x - sy * ow.z, ow.y, sy * ow.x + cy * ow.z) / sk;\n" +
                "                let dP = vec3<f32>(cy * dir.x - sy * dir.z, dir.y, sy * dir.x + cy * dir.z) / sk;\n" +
                "                let poG = i32(gB.z + 0.5);\n" +
                "                let anzG = i32(gB.w + 0.5);\n" +
                "                var tG = tGa;\n" +
                "                for (var s2: i32 = 0; s2 < 32; s2 = s2 + 1) {\n" +
                "                    if (tG >= tGe) { break; }\n" +
                "                    let pP = oP + dP * tG;\n" +
                "                    var dmG = 1e30;\n" +
                "                    var nkG = 0;\n" +
                "                    for (var k2: i32 = 0; k2 < anzG; k2 = k2 + 1) {\n" +
                "                        let qA = kapselTexel(kapseln, poG + k2 * 2);\n" +
                "                        let qB = kapselTexel(kapseln, poG + k2 * 2 + 1);\n" +
                "                        let jq = jahrPunkt(pP, qA, qB, praesenz);\n" +
                "                        if (jq.w < 0.02) { continue; }\n" +
                "                        let pQ = jq.xyz;\n" +
                "                        var dkG = 0.0;\n" +
                "                        if (qA.w >= 0.0) {\n" +
                "                            let ba2 = qB.xyz - qA.xyz;\n" +
                "                            let pa2 = pQ - qA.xyz;\n" +
                "                            let h2 = clamp(dot(pa2, ba2) / max(dot(ba2, ba2), 1e-8), 0.0, 1.0);\n" +
                "                            dkG = length(pa2 - ba2 * h2) - qA.w;\n" +
                "                        } else if (qB.w < 0.5) {\n" +
                "                            let q2 = abs(pQ - qA.xyz) - qB.xyz;\n" +
                "                            dkG = length(max(q2, vec3<f32>(0.0))) + min(max(q2.x, max(q2.y, q2.z)), 0.0);\n" +
                "                        } else if (qB.w < 1.5) {\n" +
                "                            // ELLIPSOID (pB.w≈1), rau\n" +
                "                            dkG = sdEllipsoidRau(pQ, qA.xyz, qB.xyz);\n" +
                "                        } else {\n" +
                "                            // KEIL (pB.w = Typ 2..5 + 0,49·Walm): der Kasten, oben geschnitten (sdKeil)\n" +
                "                            dkG = sdKeil(pQ, qA.xyz, qB.xyz, qB.w);\n" +
                "                        }\n" +
                "                        dkG = dkG * jq.w;\n" +
                "                        if (dkG < dmG) { dmG = dkG; nkG = k2; }\n" +
                "                    }\n" +
                "                    if (dmG * sk < 0.008) {\n" +
                "                        bestT = tG;\n" +
                "                        getroffen = true;\n" +
                "                        let qA = kapselTexel(kapseln, poG + nkG * 2);\n" +
                "                        let qB = kapselTexel(kapseln, poG + nkG * 2 + 1);\n" +
                "                        var gvG = vec3<f32>(0.0);\n" +
                "                        var ciG: u32 = 0u;\n" +
                "                        let pJ = jahrPunkt(pP, qA, qB, praesenz).xyz;\n" +
                "                        if (qA.w >= 0.0) {\n" +
                "                            let ba2 = qB.xyz - qA.xyz;\n" +
                "                            let pa2 = pJ - qA.xyz;\n" +
                "                            let h2 = clamp(dot(pa2, ba2) / max(dot(ba2, ba2), 1e-8), 0.0, 1.0);\n" +
                "                            gvG = pa2 - ba2 * h2;\n" +
                "                            ciG = u32(qB.w);\n" +
                "                        } else if (qB.w < 0.5) {\n" +
                "                            let q2 = pJ - qA.xyz;\n" +
                "                            let aq2 = abs(q2) - qB.xyz;\n" +
                "                            if (aq2.x >= aq2.y && aq2.x >= aq2.z) { gvG = vec3<f32>(sign(q2.x), 0.0, 0.0); }\n" +
                "                            else if (aq2.y >= aq2.z) { gvG = vec3<f32>(0.0, sign(q2.y), 0.0); }\n" +
                "                            else { gvG = vec3<f32>(0.0, 0.0, sign(q2.z)); }\n" +
                "                            ciG = u32(-qA.w - 1.0);\n" +
                "                        } else if (qB.w < 1.5) {\n" +
                "                            // ELLIPSOID-Normale (analytischer Noise-Gradient)\n" +
                "                            gvG = gradEllipsoidRau(pJ, qA.xyz, qB.xyz);\n" +
                "                            ciG = u32(-qA.w - 1.0);\n" +
                "                        } else {\n" +
                "                            // KEIL-Normale: Kasten-Seite, Dach-Ebene oder Walm (gradKeil)\n" +
                "                            gvG = gradKeil(pJ, qA.xyz, qB.xyz, qB.w);\n" +
                "                            ciG = u32(-qA.w - 1.0);\n" +
                "                        }\n" +
                "                        if (dot(gvG, gvG) < 1e-10) {\n" +
                "                            bestN = -dir;\n" +
                "                        } else {\n" +
                "                            // Platz-Raum → Welt: rotY(+yaw); uniforme Skala dreht die Richtung nicht\n" +
                "                            bestN = normalize(vec3<f32>(cy * gvG.x + sy * gvG.z, gvG.y, cy * gvG.z - sy * gvG.x));\n" +
                "                        }\n" +
                "                        bestRgb = vec3<f32>(f32((ciG >> 16u) & 255u), f32((ciG >> 8u) & 255u), f32(ciG & 255u)) / 255.0 * select(vec3<f32>(1.0), saison, jahrPunkt(pP, qA, qB, vec3<f32>(0.0)).w < 0.5);\n" +
                "                        bestRgb = fensterTon(bestRgb, qB.w, pJ - qA.xyz, qB.xyz, gvG);\n" +
                "                        break;\n" +
                "                    }\n" +
                "                    tG = tG + max(dmG * sk, 0.004);\n" +
                "                }\n" +
                "            }\n" +
                "        }\n" +
                "    } else {\n" +
                "        let po = i32(t1.w + 0.5);\n" +
                "        let lenDL = max(length(dL), 1e-6);\n" +
                "        var tK = tN2;\n" +
                "        for (var s: i32 = 0; s < 40; s = s + 1) {\n" +
                "            if (tK >= tF2 || tK >= bestT) { break; }\n" +
                "            let pL = oL + dL * tK;\n" +
                "            var dm = 1e30;\n" +
                "            var nk = 0;\n" +
                "            for (var k: i32 = 0; k < anzahl; k = k + 1) {\n" +
                "                let pA = kapselTexel(kapseln, po + k * 2);\n" +
                "                let pB = kapselTexel(kapseln, po + k * 2 + 1);\n" +
                "                let jq = jahrPunkt(pL, pA, pB, praesenz);\n" +
                "                if (jq.w < 0.02) { continue; }\n" +
                "                let pQ = jq.xyz;\n" +
                "                var dk = 0.0;\n" +
                "                if (pA.w >= 0.0) {\n" +
                "                    let ba = pB.xyz - pA.xyz;\n" +
                "                    let pa = pQ - pA.xyz;\n" +
                "                    let hh = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);\n" +
                "                    dk = length(pa - ba * hh) - pA.w;\n" +
                "                } else if (pB.w < 0.5) {\n" +
                "                    // BOX (pA.w < 0, pB.w≈0): Zentrum|−(farbe+1) · Halbmaße\n" +
                "                    let q = abs(pQ - pA.xyz) - pB.xyz;\n" +
                "                    dk = length(max(q, vec3<f32>(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0);\n" +
                "                } else if (pB.w < 1.5) {\n" +
                "                    // ELLIPSOID (pB.w≈1), rau\n" +
                "                    dk = sdEllipsoidRau(pQ, pA.xyz, pB.xyz);\n" +
                "                } else {\n" +
                "                    // KEIL (pB.w = Typ 2..5 + 0,49·Walm): der Kasten, oben geschnitten (sdKeil)\n" +
                "                    dk = sdKeil(pQ, pA.xyz, pB.xyz, pB.w);\n" +
                "                }\n" +
                "                dk = dk * jq.w;\n" +
                "                if (dk < dm) { dm = dk; nk = k; }\n" +
                "            }\n" +
                "            if (dm < 0.008) {\n" +
                "                bestT = tK;\n" +
                "                getroffen = true;\n" +
                "                let pA = kapselTexel(kapseln, po + nk * 2);\n" +
                "                let pB = kapselTexel(kapseln, po + nk * 2 + 1);\n" +
                "                var gvK = vec3<f32>(0.0);\n" +
                "                var ci: u32 = 0u;\n" +
                "                let pJ = jahrPunkt(pL, pA, pB, praesenz).xyz;\n" +
                "                if (pA.w >= 0.0) {\n" +
                "                    let ba = pB.xyz - pA.xyz;\n" +
                "                    let pa = pJ - pA.xyz;\n" +
                "                    let hh = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);\n" +
                "                    gvK = pa - ba * hh;\n" +
                "                    ci = u32(pB.w);\n" +
                "                } else if (pB.w < 0.5) {\n" +
                "                    // BOX-Normale: die Achse der größten Überschreitung trägt\n" +
                "                    let q = pJ - pA.xyz;\n" +
                "                    let aq = abs(q) - pB.xyz;\n" +
                "                    if (aq.x >= aq.y && aq.x >= aq.z) { gvK = vec3<f32>(sign(q.x), 0.0, 0.0); }\n" +
                "                    else if (aq.y >= aq.z) { gvK = vec3<f32>(0.0, sign(q.y), 0.0); }\n" +
                "                    else { gvK = vec3<f32>(0.0, 0.0, sign(q.z)); }\n" +
                "                    ci = u32(-pA.w - 1.0);\n" +
                "                } else if (pB.w < 1.5) {\n" +
                "                    // ELLIPSOID-Normale (analytischer Noise-Gradient)\n" +
                "                    gvK = gradEllipsoidRau(pJ, pA.xyz, pB.xyz);\n" +
                "                    ci = u32(-pA.w - 1.0);\n" +
                "                } else {\n" +
                "                    // KEIL-Normale: Kasten-Seite, Dach-Ebene oder Walm (gradKeil)\n" +
                "                    gvK = gradKeil(pJ, pA.xyz, pB.xyz, pB.w);\n" +
                "                    ci = u32(-pA.w - 1.0);\n" +
                "                }\n" +
                "                if (dot(gvK, gvK) < 1e-10) {\n" +
                "                    bestN = -dir;\n" +
                "                } else {\n" +
                "                    bestN = normalize(vec3<f32>(\n" +
                "                        r0.x * gvK.x + r1.x * gvK.y + r2.x * gvK.z,\n" +
                "                        r0.y * gvK.x + r1.y * gvK.y + r2.y * gvK.z,\n" +
                "                        r0.z * gvK.x + r1.z * gvK.y + r2.z * gvK.z));\n" +
                "                }\n" +
                "                bestRgb = vec3<f32>(f32((ci >> 16u) & 255u), f32((ci >> 8u) & 255u), f32(ci & 255u)) / 255.0 * select(vec3<f32>(1.0), saison, jahrPunkt(pL, pA, pB, vec3<f32>(0.0)).w < 0.5);\n" +
                "                bestRgb = fensterTon(bestRgb, pB.w, pJ - pA.xyz, pB.xyz, gvK);\n" +
                "                break;\n" +
                "            }\n" +
                "            tK = tK + max(dm / lenDL, 0.004);\n" +
                "        }\n" +
                "    }\n" +
                "    if (!getroffen) { return kein; }\n" +
                "    // DER TREFFER FÜR DAS LICHT DER WELT (`_weltLicht`, `feldAlbedo`/`feldNormale`): Albedo und Normale als Halb-Floats,\n" +
                "    // je Paar das obere um +2 verschoben — der Exponent des f32 ist nie 0, kein Denormal fällt der Hardware zum Opfer\n" +
                "    return vec4<f32>(bitcast<f32>(pack2x16float(vec2<f32>(bestRgb.r, bestRgb.g + 2.0))), bitcast<f32>(pack2x16float(vec2<f32>(bestRgb.b, bestN.x + 2.0))), bitcast<f32>(pack2x16float(vec2<f32>(bestN.y, bestN.z + 2.0))), bestT);\n" +
                "}",
            [sdEllipsoidRauFn, gradEllipsoidRauFn, sdKeilFn, gradKeilFn, kapselTexelFn, jahrPunktFn, fensterTonFn] // der raue Ellipsoid, der Keil, die 2D-Kapsel-Liste + der Teil im Jahr
        );
        const feldAlbedo = TSL.wgslFn(
            "fn feldAlbedo(p: vec4<f32>) -> vec3<f32> {\n" +
                "    let rg = unpack2x16float(bitcast<u32>(p.x));\n" +
                "    return vec3<f32>(rg.x, rg.y - 2.0, unpack2x16float(bitcast<u32>(p.y)).x);\n" +
                "}"
        );
        const feldNormale = TSL.wgslFn(
            "fn feldNormale(p: vec4<f32>) -> vec3<f32> {\n" +
                "    let yz = unpack2x16float(bitcast<u32>(p.z));\n" +
                "    return normalize(vec3<f32>(unpack2x16float(bitcast<u32>(p.y)).y - 2.0, yz.x, yz.y - 2.0));\n" +
                "}"
        );
        // DAS PANORAMA (Fragment): Richtung aus invVP → Azimut/Elevation → Panorama-Texel (quadratische Elevation-Umkehr)
        // → Farbe unter dem Licht der Welt; die Luft legt der Pass-Knoten auf. Rückgabe: rgb + Treffer-Distanz (0 =
        // Himmel → verworfen). textureDimensions braucht f32/i32-Casts (WGSL-Spec).
        // DIE KARTE JE BILDPUNKT (A208): jenseits des Felds liest der Treffer die Karte der Kugel um den Anker (Spalte = Azimut
        // atan2(z, x), Zeile = ln(d/r0)/ln(r1/r0)), bilinear über vier Texel, die Spalten im Kreis → (Albedo linear, nass 0…1);
        // ohne Karte (gilt 0) trägt die Kugel nichts — nie ein Mittel
        const kimmKarte = TSL.wgslFn(
            "fn kimmKarte(karte: texture_2d<f32>, karteM: vec4<f32>, xz: vec2<f32>) -> vec4<f32> {\n" +
                "    if (karteM.z < 0.5) { return vec4<f32>(0.0); }\n" +
                "    let dim = textureDimensions(karte, 0);\n" +
                "    let W = i32(dim.x);\n" +
                "    let H = i32(dim.y);\n" +
                "    let d = max(length(xz), karteM.x);\n" +
                "    let fx = (atan2(xz.y, xz.x) / (2.0 * 3.14159265358979) + 0.5) * f32(W) - 0.5;\n" +
                "    let fy = clamp(log(d / karteM.x) / karteM.y * f32(H) - 0.5, 0.0, f32(H - 1));\n" +
                "    let ax = fx - floor(fx);\n" +
                "    let ay = fy - floor(fy);\n" +
                "    let xa = ((i32(floor(fx)) % W) + W) % W;\n" +
                "    let xb = (xa + 1) % W;\n" +
                "    let ya = i32(floor(fy));\n" +
                "    let yb = min(ya + 1, H - 1);\n" +
                "    let n0 = mix(textureLoad(karte, vec2<i32>(xa, ya), 0), textureLoad(karte, vec2<i32>(xb, ya), 0), ax);\n" +
                "    let n1 = mix(textureLoad(karte, vec2<i32>(xa, yb), 0), textureLoad(karte, vec2<i32>(xb, yb), 0), ax);\n" +
                "    return mix(n0, n1, ay);\n" +
                "}"
        );
        // DIE KUGEL (C3): ihr LAND trägt je Bildpunkt die Albedo der Karte des Planeten (A208, `kimmKarte`: planet-core
        // `planetKugelPunkt` am Treffer), ihr Meer legt `meerAuf` aus derselben Karte darüber, der Schnee nach demselben Gesetz wie im
        // Feld (Teil mit Schnee `kugel.a` aus dem Bake); t = 0 heißt Himmel. Bis A208 trug jeder Bildpunkt EINE Farbe, das Mittel des Rands
        const kugelFarbe = TSL.wgslFn(
            "fn kugelFarbe(camPos: vec3<f32>, dir: vec3<f32>, t: f32, kugel: vec4<f32>, band: vec2<f32>, schnee: vec3<f32>, zungeTafel: texture_2d<f32>, karte: texture_2d<f32>, karteM: vec4<f32>) -> vec4<f32> {\n" +
                "    if (t <= 0.0) { return vec4<f32>(0.0); }\n" +
                "    let treffer = camPos + dir * t;\n" +
                "    let decke = smoothstep(band.x, band.y, treffer.y + schneeZunge(zungeTafel, treffer.xz)) * kugel.a;\n" +
                "    return vec4<f32>(mix(kimmKarte(karte, karteM, treffer.xz).rgb, schnee, decke), t);\n" +
                "}",
            [this._schneeZungeFn(TSL), kimmKarte]
        );
        const panorama = TSL.wgslFn(
            "fn feldPanorama(ndc: vec2<f32>, camPos: vec3<f32>, invVP: mat4x4<f32>, elevMax: f32, elevMitte: f32, pano: texture_2d<f32>, panoSchnee: texture_2d<f32>, umriss: texture_2d<f32>, band: vec2<f32>, schnee: vec3<f32>, zungeTafel: texture_2d<f32>, kimm: vec4<f32>, kugel: vec4<f32>, panoAuge: vec4<f32>, karte: texture_2d<f32>, karteM: vec4<f32>) -> vec4<f32> {\n" +
                "    let fern4 = invVP * vec4<f32>(ndc.x, ndc.y, 1.0, 1.0);\n" +
                "    let fernP = fern4.xyz / fern4.w;\n" +
                "    let dir = normalize(fernP - camPos);\n" +
                "    let PI = 3.14159265358979;\n" +
                "    // DIE KUGEL JE PIXEL (C3): jenseits des Felds (t > rMax) trifft der Strahl die Kugel R um den Fuß des Auges im Abstand\n" +
                "    // t = (R+h)·k/(−dir.y + √(dir.y² − k)), k = h(2R+h)/(R+h)² — die Kimm liegt exakt acos(R/(R+h)) tief, an der lebenden\n" +
                "    // Kamera, nie aus Bake-Zeilen; bis C3 kam die Strecke bilinear aus Zeilen, ihr Dunst stieg in Stufen\n" +
                "    var kT = 0.0;\n" +
                "    let hA = camPos.y - kimm.y;\n" +
                "    if (kimm.x > 0.0 && hA > 0.0 && dir.y < 0.0) {\n" +
                "        let Rh = kimm.x + hA;\n" +
                "        let kK = hA * (2.0 * kimm.x + hA) / (Rh * Rh);\n" +
                "        let D = dir.y * dir.y - kK;\n" +
                "        if (D >= 0.0) { kT = Rh * kK / (sqrt(D) - dir.y); }\n" +
                "    }\n" +
                "    // DER SPEICHER GILT NUR AM SCHLÜSSEL (B14e): die Strecke des Texels zählt vom Auge des Bakes; steht das Auge des Bilds\n" +
                "    // außerhalb (Sprung, Flug aus 10 km), trägt jeder Boden-Strahl die Kugel-Funktion mit seinem eigenen Weg — bis B14e\n" +
                "    // lag der Texel-Weg vom Spieler-Auge am hohen Auge an (16 km Boden mit dem Dunst von 0,4 km), und unter 20° fiel er weg\n" +
                "    if (panoAuge.w < 0.5) { return kugelFarbe(camPos, dir, kT, kugel, band, schnee, zungeTafel, karte, karteM); }\n" +
                "    let kugelT = select(0.0, kT, kT > kimm.z);\n" +
                "    let e = asin(clamp(dir.y, -1.0, 1.0)) - elevMitte;\n" +
                "    if (abs(e) > elevMax) { return kugelFarbe(camPos, dir, kugelT, kugel, band, schnee, zungeTafel, karte, karteM); }\n" +
                "    let dim = textureDimensions(pano, 0);\n" +
                "    let a = atan2(dir.z, dir.x);\n" +
                "    let u = clamp(a / (2.0 * PI) + 0.5, 0.0, 0.9999);\n" +
                "    var sV = sqrt(abs(e) / max(elevMax, 1e-6));\n" +
                "    if (e < 0.0) { sV = -sV; }\n" +
                "    let v = clamp(sV * 0.5 + 0.5, 0.0, 0.9999);\n" +
                "    // DIE GRENZE IST DER UMRISS (A-Treppe platz1; Max 1988 Horizon Mapping): je Azimut-Spalte die Elevation, über der kein\n" +
                "    // Strahl Boden trifft, linear zwischen den Spalten-Mitten — darüber Himmel, darunter Feld. Die Farbe tragen die\n" +
                "    // Treffer unter den vier Texeln (K16, bilinear); bis hier zog die Deckung der Zeilen (≥ ½) die Grenze, je Spalte\n" +
                "    // (0,47° ≈ 10 px bei 1280/35°) eine Stufe von bis zu 6 px an jeder Flanke ferner Berge\n" +
                "    let W = i32(dim.x);\n" +
                "    let H = i32(dim.y);\n" +
                "    let fx = u * f32(dim.x) - 0.5;\n" +
                "    let fy = v * f32(dim.y) - 0.5;\n" +
                "    let tx = fx - floor(fx);\n" +
                "    let ty = fy - floor(fy);\n" +
                "    let x0 = ((i32(floor(fx)) % W) + W) % W;\n" +
                "    let x1 = (x0 + 1) % W;\n" +
                "    let hor = mix(textureLoad(umriss, vec2<i32>(x0, 0), 0).r, textureLoad(umriss, vec2<i32>(x1, 0), 0).r, tx);\n" +
                "    if (e > hor) { return kugelFarbe(camPos, dir, kugelT, kugel, band, schnee, zungeTafel, karte, karteM); }\n" +
                "    // unter dem Umriss, die Zeilen darüber schon Himmel: die Farbe aus der nächsten Zeile darunter (höchstens drei)\n" +
                "    let txW = clamp(tx, 0.001, 0.999);\n" +
                "    let tyW = clamp(ty, 0.001, 0.999);\n" +
                "    var y0 = 0;\n" +
                "    var y1 = 0;\n" +
                "    var p00 = vec4<f32>(0.0);\n" +
                "    var p10 = vec4<f32>(0.0);\n" +
                "    var p01 = vec4<f32>(0.0);\n" +
                "    var p11 = vec4<f32>(0.0);\n" +
                "    var w00 = 0.0;\n" +
                "    var w10 = 0.0;\n" +
                "    var w01 = 0.0;\n" +
                "    var w11 = 0.0;\n" +
                "    var deck = 0.0;\n" +
                "    for (var s: i32 = 0; s < 4; s = s + 1) {\n" +
                "        y0 = clamp(i32(floor(fy)) - s, 0, H - 1);\n" +
                "        y1 = clamp(i32(floor(fy)) + 1 - s, 0, H - 1);\n" +
                "        p00 = textureLoad(pano, vec2<i32>(x0, y0), 0);\n" +
                "        p10 = textureLoad(pano, vec2<i32>(x1, y0), 0);\n" +
                "        p01 = textureLoad(pano, vec2<i32>(x0, y1), 0);\n" +
                "        p11 = textureLoad(pano, vec2<i32>(x1, y1), 0);\n" +
                "        w00 = (1.0 - txW) * (1.0 - tyW) * select(0.0, 1.0, p00.a != 0.0);\n" +
                "        w10 = txW * (1.0 - tyW) * select(0.0, 1.0, p10.a != 0.0);\n" +
                "        w01 = (1.0 - txW) * tyW * select(0.0, 1.0, p01.a != 0.0);\n" +
                "        w11 = txW * tyW * select(0.0, 1.0, p11.a != 0.0);\n" +
                "        deck = w00 + w10 + w01 + w11;\n" +
                "        if (deck > 1e-4) { break; }\n" +
                "    }\n" +
                "    if (deck <= 1e-4) { return kugelFarbe(camPos, dir, kugelT, kugel, band, schnee, zungeTafel, karte, karteM); }\n" +
                "    let pT = (p00 * w00 + p10 * w10 + p01 * w01 + p11 * w11) / deck;\n" +
                "    // DAS MEER OHNE TEXEL (A154 platz7): ein nasser Texel (Strecke negativ) trägt die Strecke des Pixels zur Kugel des Meers\n" +
                "    // (kT), nie die seiner Texel-Mitte — die bilineare Strecke der Mitten lag bis hier über oder unter der Fläche, `meerAuf`\n" +
                "    // las je Azimut-Spalte und Elevations-Zeile nass oder trocken: die Treppe aus Blöcken hinter der Kante\n" +
                "    let kM = kT > 0.0;\n" +
                "    let tM = (select(abs(p00.a) * 1000.0, kT, kM && p00.a < 0.0) * w00 + select(abs(p10.a) * 1000.0, kT, kM && p10.a < 0.0) * w10\n" + // prettier-ignore
                "        + select(abs(p01.a) * 1000.0, kT, kM && p01.a < 0.0) * w01 + select(abs(p11.a) * 1000.0, kT, kM && p11.a < 0.0) * w11) / deck;\n" + // prettier-ignore
                "    // DER SCHNEE (schnee4, dasselbe Gesetz wie `_schneeAufFarbe`: glatt(Band, y + Zunge) × frei; die Zunge des Kerns am\n" +
                "    // Treffer, schnee7 `_schneeZungeFn` — bis hier 0): der Teil, der ihn trägt, an denselben vier Texeln; der Treffer aus seiner Distanz\n" + // prettier-ignore
                "    let fT = (textureLoad(panoSchnee, vec2<i32>(x0, y0), 0).r * w00 + textureLoad(panoSchnee, vec2<i32>(x1, y0), 0).r * w10\n" +
                "        + textureLoad(panoSchnee, vec2<i32>(x0, y1), 0).r * w01 + textureLoad(panoSchnee, vec2<i32>(x1, y1), 0).r * w11) / deck;\n" +
                "    let treffer = camPos + dir * tM;\n" +
                "    let decke = smoothstep(band.x, band.y, treffer.y + schneeZunge(zungeTafel, treffer.xz)) * fT;\n" +
                "    // die Rampen-Farbe ist Albedo (das Licht der Welt legt der Pass-Knoten auf, die Normale oben)\n" +
                "    return vec4<f32>(mix(pT.rgb, schnee, decke), tM);\n" +
                "}",
            [this._schneeZungeFn(TSL), kugelFarbe]
        );
        // Der Schirm-Strahl beider Fragmente: NDC aus dem Pixel, derselbe Strahl (invVP · NDC) wie im WGSL — die Luft
        // dunstet Feld und Panorama mit denselben Knoten wie jedes Mesh (`_luftEnsure`), kein Pass-eigener Nebel.
        const ndcNode = TSL.vec2(
            TSL.screenUV.x.mul(2.0).sub(1.0),
            TSL.float(1.0).sub(TSL.screenUV.y).mul(2.0).sub(1.0)
        );
        const fern4 = U.invVP.mul(TSL.vec4(ndcNode, 1.0, 1.0));
        const dirN = fern4.xyz.div(fern4.w).sub(U.camPos).normalize();
        const punktVon = (t) => U.camPos.add(dirN.mul(t));
        // DER TREFFER AUF DER KUGEL (C3): die Strecke t des Bakes endet auf der gekrümmten Fläche; flach gelesen läge der Punkt
        // d²/2R unter ihr (300 km: 7 km unter dem Meer) — Licht und Luft rechneten dort in Wasser und Fels, das Band unter der Kimm
        const punktKugel = (t) => {
            const d = dirN.xz.length().mul(t);
            return punktVon(t).add(TSL.vec3(0.0, d.mul(d).mul(U.kruemm), 0.0));
        };
        const imDunst = (ruf, punktF = punktVon) => {
            const t = ruf.a;
            const punkt = punktF(t);
            return TSL.Fn(() => {
                TSL.Discard(t.lessThan(0.25)); // 0-Sentinel: kein Treffer bzw. Himmel
                return TSL.vec4(luft.mische(ruf.rgb, U.camPos, punkt), 1.0);
            })();
        };
        // DER MARCH-DRAW: Stellvertreter-Boxen (Rückseiten — eine Hülle um die Kamera deckt den ganzen Blick), EIN Draw
        // mit `instanceCount` = Obergrenze × Plätze je Block (der Pass-Takt). Er schreibt ECHTE TIEFE (depthNode): opak,
        // komponiert per Tiefentest mit allem — Wasser/Transparentes zeichnet DANACH und testet gegen die Feld-Tiefe.
        const matMarch = new THREE.MeshBasicNodeMaterial({ depthWrite: true, depthTest: true, side: THREE.BackSide });
        matMarch.name = "feld-march"; // die Art (A143b)
        matMarch.fog = false;
        matMarch.vertexNode = stellvertreter({
            i: TSL.instanceIndex,
            ecke: TSL.positionGeometry,
            vp: U.vp,
            camPos: U.camPos,
            liste: TSL.texture(wm.liste),
            kapseln: TSL.texture(wm.kapseln),
        });
        const rufMarch = march({
            ndc: ndcNode,
            i: TSL.instanceIndex,
            camPos: U.camPos,
            invVP: U.invVP,
            nah: U.nah,
            fern: U.fern,
            fwd: U.fwd,
            // Die Szenen-Tiefe VOR dem Feld-Pass (das Tiefen-Abbild `_szeneTiefe`, gezeichnet im Pass-Bruch wie beim
            // Wasser, je Texel die fernste Tiefe seines waagrechten Pixel-Paars): die Grenze des Marchs — am Rand läuft er höchstens
            // einen Pixel weiter, der Tiefentest verwirft. Die Bindung folgt jeder neu angelegten Textur über die Diät (6).
            szeneTiefe: this._szeneTiefe().x,
            // Die Schwund-Blende liest Pixel und Rotation der Stufen-Blende (`uDitherT`, dieselbe Uniform).
            schirm: TSL.screenCoordinate.xy,
            ditherT: this._ensureLodUniforms().uDitherT,
            // DIE SAISON der Ellipsoide (die kompakten Teile der Gesetz-Streu): dieselbe EINE Uniform wie Laub, Gras, Karte
            // und Fern-Ring (eingeführt 05.10. für die Kronen-Lappen der Baum-Sätze, die am selben Tag fielen).
            saison: this._ensureSeasonUniforms().uSeasonMul,
            praesenz: this._ensureSeasonUniforms().uLaubPraesenz,
            liste: TSL.texture(wm.liste),
            kapseln: TSL.texture(wm.kapseln),
        });
        // DAS MEER IST EINE FLÄCHE (A154 platz7; Schlick 1994: F = F0 + (1 − F0)(1 − n·v)⁵, F0 = ((n − 1)/(n + 1))² = 0,020 bei
        // n 1,333 — am Rand des Rings aus 1 700 m Auge 5 km fern 0,16, an der Kimm → 1): March und Panorama tragen das Meer mit
        // DEMSELBEN Blick wie Fern-Wasser und Ring (`_fernWasserBlickNode` → `_wasserBlick`: Körper × (1 − F) + Himmel × F +
        // Glanz), am Treffer des Strahls mit der Kugel des Meers (`meerKugelT`, dieselbe Kugel wie die Kimm des Bakes) — nie am
        // Texel. Bis hier malten beide die Albedo des Körpers × das diffuse Licht ohne Fresnel: das ferne Meer stand dunkel neben
        // dem hellen nahen, seine Farbe kam in Stufen aus den Zeilen des Bakes. Nass heißt: der Treffer des Felds liegt nicht über
        // der Fläche (`MEER_FLAECHE.tolM`); jenseits des Felds sagt die Karte der Kugel je Bildpunkt Land oder Meer (A208).
        const meerT = (() => {
            const hA = U.camPos.y.sub(U.kimm.y);
            const R = U.kimm.x;
            const Rh = R.add(hA);
            const kK = hA.mul(R.mul(2.0).add(hA)).div(TSL.max(Rh.mul(Rh), 1e-6));
            const D = dirN.y.mul(dirN.y).sub(kK);
            const tK = Rh.mul(kK).div(TSL.max(TSL.sqrt(TSL.max(D, 0.0)).sub(dirN.y), 1e-6));
            const tP = hA.div(TSL.max(dirN.y.negate(), 1e-6));
            const gilt = hA
                .greaterThan(0.0)
                .and(dirN.y.lessThan(0.0))
                .and(D.greaterThanEqual(0.0).or(R.lessThanEqual(0.0)));
            return TSL.select(gilt, TSL.select(R.greaterThan(0.0), tK, tP), 0.0);
        })();
        const meerBlick = this._fernWasserBlickNode(TSL, { ort: punktKugel(meerT), viewDir: dirN.negate() });
        // `punktF` ist der Treffer in der Fläche des Rufers: der March geht durch das flache Feld (`punktVon`), das Panorama trägt
        // die Kugel (`punktKugel`) — bis hier las auch der March die Kugel, sein flaches Meer stand ab √(2R·tolM) ≈ 3,6 km um
        // d²/2R „über“ der Fläche und fiel trocken: nur das nahe Wasser trug den Blick des Meers, dahinter die Kante
        const meerAuf = (rgb, t, punktF) => {
            const ueber = punktF(t).y.sub(U.kimm.y);
            const jenseits = TSL.step(U.kimm.z, dirN.xz.length().mul(t));
            const karteNass = kimmKarte({ karte: TSL.texture(karteTex), karteM: U.karteM, xz: punktF(t).xz }).w;
            const nass = TSL.float(1.0)
                .sub(TSL.smoothstep(0.0, AnazhRealm.MEER_FLAECHE.tolM, ueber))
                .mul(TSL.mix(TSL.float(1.0), karteNass, jenseits))
                .mul(TSL.step(0.25, meerT))
                .mul(TSL.step(0.25, t));
            // die Luft des nassen Pixels liegt am Treffer der Kugel (`meerT`), im March wie im Panorama — eine Strecke an der Kante
            return TSL.vec4(TSL.mix(rgb, meerBlick, nass), TSL.mix(t, meerT, nass));
        };
        // DAS LICHT DER WELT am Treffer (`_weltLicht`, die Normale des Felds, die Sonnen-Sicht am Treffer-Punkt), ohne Ton-Klemme:
        // die Belichtung macht die Ausgabe-Kette
        matMarch.outputNode = imDunst(
            meerAuf(feldAlbedo(rufMarch).mul(WL.at(feldNormale(rufMarch), punktVon(rufMarch.a))), rufMarch.a, punktVon)
        );
        // Die March-Tiefe IST die Fragment-Tiefe (Feld ↔ Mesh komponieren): View-Z aus der Strahl-Länge.
        const vzStrahl = rufMarch.a.mul(TSL.max(TSL.dot(dirN, U.fwd), 1e-4));
        matMarch.depthNode = TSL.clamp(
            U.fern.mul(vzStrahl.sub(U.nah)).div(vzStrahl.mul(U.fern.sub(U.nah))),
            0.0,
            0.9999995
        );
        // Die Kiste mit ACHT Ecken (die Dreiecke und ihre Wicklung aus BoxGeometry, auf die Ecken umgezählt): je Instanz
        // rechnet der Vertex-Knoten 8 Ecken statt 24 Flächen-Vertices — ein leerer Platz kostet 8 Aufrufe à 1 Abtastung.
        const kiste = new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0.5);
        const kp = kiste.getAttribute("position");
        const eckeVon = (v) => (kp.getX(v) > 0.5 ? 1 : 0) + (kp.getY(v) > 0.5 ? 2 : 0) + (kp.getZ(v) > 0.5 ? 4 : 0);
        const ecken = [];
        for (let c = 0; c < 8; c++) ecken.push(c & 1, (c >> 1) & 1, (c >> 2) & 1);
        const geoMarch = new THREE.InstancedBufferGeometry();
        geoMarch.setIndex(Array.from(kiste.getIndex().array, eckeVon));
        geoMarch.setAttribute("position", new THREE.Float32BufferAttribute(ecken, 3));
        kiste.dispose();
        geoMarch.instanceCount = 0; // der Pass-Takt setzt Obergrenze × Plätze je Block
        const marchMesh = new THREE.Mesh(geoMarch, matMarch);
        marchMesh.frustumCulled = false;
        marchMesh.renderOrder = 9998; // nach aller Szene (die Tiefen-Grenze liest sie), vor dem Panorama
        marchMesh.matrixAutoUpdate = false;
        marchMesh.visible = false; // erst sichtbar, wenn das Feld die Textur gemalt hat
        marchMesh.userData.inventar = "feld-pass";
        st.scene.add(marchMesh);
        // DER PANORAMA-DRAW: Vollbild-Dreieck in NDC (der Vertex-Knoten setzt CLIP-Koordinaten direkt, z = 0,999999 —
        // die Tiefe des Panoramas, hinter allem). OHNE Fragment-Tiefe: der frühe Tiefentest verwirft Szene und Sätze.
        const mat = new THREE.MeshBasicNodeMaterial({ depthWrite: true, depthTest: true });
        mat.name = "feld-panorama"; // die Art (A143b)
        mat.fog = false;
        mat.vertexNode = TSL.vec4(TSL.positionGeometry.x, TSL.positionGeometry.y, 0.999999, 1.0);
        // DAS LICHT DER WELT auf der Ferne (`_weltLicht`): das Gelände liegt flach, die Normale oben
        const HU = this._hydroUniformen();
        if (!HU || !HU.eisSchnee)
            throw new Error("FELD-PANORAMA: das Band des Schnees fehlt (hydroSurfaceUniforms.eisSchnee)");
        const pano = panorama({
            ndc: ndcNode,
            camPos: U.camPos,
            invVP: U.invVP,
            elevMax: U.elevMax,
            elevMitte: U.elevMitte,
            pano: TSL.texture(panoTex),
            panoSchnee: TSL.texture(panoSchneeTex),
            umriss: TSL.texture(umrissTex),
            band: HU.eisSchnee,
            schnee: TSL.vec3(...AnazhRealm.BODEN_FARBE.schnee),
            zungeTafel: TSL.texture(this._schneeZungeTafel()),
            kimm: U.kimm,
            kugel: U.kugel,
            panoAuge: U.panoAuge,
            karte: TSL.texture(karteTex),
            karteM: U.karteM,
        });
        mat.outputNode = imDunst(
            meerAuf(pano.rgb.mul(WL.at(TSL.vec3(0.0, 1.0, 0.0), punktKugel(pano.a))), pano.a, punktKugel),
            punktKugel
        );
        const geo = new THREE.BufferGeometry();
        geo.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
        );
        const mesh = new THREE.Mesh(geo, mat);
        mesh.frustumCulled = false;
        mesh.renderOrder = 9999; // LETZTER Draw: nur Himmel-Pixel überleben den Tiefentest
        mesh.matrixAutoUpdate = false;
        mesh.visible = false; // erst sichtbar, wenn das Feld die Textur gemalt hat
        mesh.userData.inventar = "feld-pass";
        st.scene.add(mesh);
        st.feldPass = {
            mesh,
            mat,
            march: marchMesh,
            matMarch,
            // die WGSL-Quellen der Draws (`.functionNode.code` samt Includes) — die Budget-Linse liest sie
            // (gate:feld-stellvertreter K2)
            wgsl: { stellvertreter, march, panorama },
            tex,
            daten,
            panoTex,
            panoDaten,
            datenSchnee,
            panoSchneeTex,
            panoSchnee,
            umrissTex,
            umrissDaten,
            karteTex,
            karteDaten,
            karteSchluessel: null,
            U,
            anchorX: null,
            anchorZ: null,
            laeufe: 0,
            flug: false,
            gen: 0,
            // die Spalten des Stands, die das Feld trägt (`_feldPassMal`), wie viele fehlen, und die Höchste der getragenen
            spalten: new Uint8Array(P.az),
            offen: 0,
            hMax: -Infinity,
            panoFlug: false,
            panoFeld: 0, // das Feld (`laeufe`), aus dem das Panorama zuletzt backte
            panoGen: 0,
            panoLaeufe: 0,
            panoCamX: null,
            panoCamY: null,
            panoCamZ: null,
        };
        return st.feldPass;
    }

    // Das Feld malt das polare Höhen+Farb-Feld: az×rad Polar-Punkte um den Ring-Anker, der Fern-Faden rechnet je Texel Höhe
    // (Wasser flach auf dem Spiegel) und die EINE Fern-Farbe × Saison (`_fernAuftrag` „feld“, B2), der Haupt-Faden legt die
    // Antwort in die RGBA-Textur und backt das Panorama. Re-Anker oder Saison-Drift → ein neuer STAND (`neu`); das alte Feld
    // bleibt sichtbar, bis der neue steht.
    // DIE SPALTEN DER ANKUNFT (w26-ankunft-horizont): bestellt werden die Spalten des Stands, die die Ankunft JETZT braucht
    // (`_blickDerAnkunft`, die EINE Frage hinter Streu, Saat, Pflanzung und Karte) — bis das erste Bild steht die im Blick, danach
    // der Rest. Je Spalte zählt ihre Mitte mit dem Winkel von anderthalb Spalten (die eigene Breite und der Nachbar, den das
    // Panorama bilinear liest). Je Texel rechnet der Faden dasselbe wie im ganzen Feld (Byte-gleich); eine Spalte, die der Stand
    // noch nicht trägt, liegt KEIN_FELD tief — kein Strahl trifft sie, das Panorama zeigt dort Himmel, bis sie kommt. Bis hier
    // rechnete der Feld-Faden alle 9 216 Punkte am Stück vor dem Bild (lokal unter Last 4,3 s, die GTX ~8 s, am Kopf 87537d3f
    // hielt „der Horizont wird gemalt“ das Bild bis 12,5–14,9 s, der Ring stand bei 9,1–10,9 s).
    _feldPassMal(fp, fr, neu) {
        if (fp.flug || !this._nebenFaden("feld")) return; // die Bahn des Panoramas (`_fernAuftrag`)
        const P = AnazhRealm.FELD_PASS;
        const F = AnazhRealm.FERN_RING;
        const rMin = F.schalen[F.schalen.length - 1].aussen;
        const spalten = neu ? new Uint8Array(P.az) : fp.spalten;
        const rMitte = (rMin + P.rMaxM) / 2;
        const rand = rMitte * Math.sin((1.5 * 2 * Math.PI) / P.az);
        const winkel = (ix) => ((ix + 0.5) / P.az - 0.5) * 2 * Math.PI;
        const wahl = [];
        for (let ix = 0; ix < P.az; ix++)
            if (
                !spalten[ix] &&
                this._blickDerAnkunft(
                    fr.anchorX + Math.cos(winkel(ix)) * rMitte,
                    fr.anchorZ + Math.sin(winkel(ix)) * rMitte,
                    rand
                )
            )
                wahl.push(ix);
        if (!wahl.length) return;
        const n = wahl.length * P.rad;
        const punkte = new Float32Array(n * 2);
        const texel = new Uint32Array(n); // je Punkt sein Texel im Feld
        for (let iy = 0, k = 0; iy < P.rad; iy++) {
            const r = rMin + ((iy + 0.5) / P.rad) * (P.rMaxM - rMin);
            for (const ix of wahl) {
                const a = winkel(ix);
                punkte[k * 2] = fr.anchorX + Math.cos(a) * r;
                punkte[k * 2 + 1] = fr.anchorZ + Math.sin(a) * r;
                texel[k++] = iy * P.az + ix;
            }
        }
        fp.flug = true;
        fp.flugAb = performance.now();
        const gen = ++fp.gen;
        const ankerX = fr.anchorX;
        const ankerZ = fr.anchorZ;
        const saison = this._fernSaison({ r: 1, g: 1, b: 1 });
        // die Präsenz des Laubs (w21-laub-jahr-fern): das Dach des Felds fällt wie Ring und Boden (`kroneImJahr` im Faden)
        const praesenz = this._fernPraesenz();
        // das Gewicht der Herbst-Stütze (jahreslauf#2): das Dach tönt jede Art in IHREM Herbst (`kroneImJahr` im Faden)
        const herbst = this._fernHerbst();
        // die Masche des Texels: Azimut-Breite am Radius (im Faden je Texel), die radiale Zeile des Felds, die Naht zum Ring
        const hr = (P.rMaxM - rMin) / (2 * P.rad);
        // die Höhe des Auges beim Backen (B4, phyto-core `kroneImBlick`): das Dach jenseits 8 km im Weg des Blicks — der Weg hängt dort
        // kaum an ihr (an 8 km aus 100 m oder 500 m Höhe deckt ein Bestand von 30 % oben 99,99 % bzw. 99,7 %), der Stand bleibt am Anker
        const augeY = this._fernAugeY();
        this._fernAuftrag(
            "feld",
            {
                punkte,
                ax: ankerX,
                az: ankerZ,
                azN: P.az,
                hr,
                naht: rMin,
                saison,
                praesenz,
                herbst,
                augeY,
                brennweite: AnazhRealm._brennweite(this._schirm().hoehe),
            },
            [punkte.buffer]
        )
            .then((antwort) => {
                if (this.state.feldPass !== fp || fp.gen !== gen) return;
                fp.flug = false;
                const D = fp.daten;
                for (const ix of wahl) spalten[ix] = 1;
                if (neu) {
                    // der neue Stand: was er nicht bestellte, trägt kein Feld
                    for (let k = 0; k < P.az * P.rad; k++)
                        if (!spalten[k % P.az]) {
                            D[k * 4] = AnazhRealm.KEIN_FELD;
                            fp.datenSchnee[k] = 0;
                        }
                    [fp.spalten, fp.hMax] = [spalten, -Infinity];
                    fp.anchorX = ankerX;
                    fp.anchorZ = ankerZ;
                    fp.saison = saison;
                    fp.praesenz = praesenz;
                    fp.herbst = herbst;
                }
                const d = antwort.daten;
                for (let k = 0; k < texel.length; k++) {
                    D.set(d.subarray(k * 4, k * 4 + 4), texel[k] * 4);
                    fp.datenSchnee[texel[k]] = antwort.schnee[k];
                }
                fp.offen = P.az - spalten.reduce((m, v) => m + v, 0);
                fp.hMax = Math.max(fp.hMax, antwort.hMax);
                fp.tex.needsUpdate = true;
                fp.U.rMin.value = rMin;
                fp.U.hMax.value = fp.hMax + 5;
                fp.laeufe++;
                // SCHATTIERUNGS-PERSISTENZ: sichtbar wird der Pass erst mit gebackenem Panorama (_feldPanoramaMal setzt
                // visible) — das Fragment liest NUR noch das Panorama, nie das rohe Feld.
                this._feldPanoramaMal(fp);
            })
            .catch((e) => {
                if (this.state.feldPass === fp && fp.gen === gen) fp.flug = false;
                this._stoffBruch("der Feld-Pass (der Fern-Faden)", e);
            });
    }

    // Ist die Saison seit dem Bild des Feldes gewandert (je Kanal > `FERN_FARBE.saisonDrift`, die Präsenz des Laubs um mehr als
    // denselben Schritt, das Gewicht der Herbst-Stütze ebenso)? Ohne Bild nie. Die Schneegrenze nie: sie ist ein Wert des Stoffs
    // (schnee4, das Band `eisSchnee` im Fragment des Panoramas), bis hier malte jede ihrer Stufen das Feld neu.
    _feldSaisonDrift(fp) {
        if (!fp.saison || fp.flug) return false;
        const jetzt = this._fernSaison(this._feldSaisonTmp || (this._feldSaisonTmp = { r: 1, g: 1, b: 1 }));
        const d = AnazhRealm.FERN_FARBE.saisonDrift;
        return (
            Math.abs(jetzt.r - fp.saison.r) > d ||
            Math.abs(jetzt.g - fp.saison.g) > d ||
            Math.abs(jetzt.b - fp.saison.b) > d ||
            !(Math.abs(this._fernPraesenz() - fp.praesenz) <= d) ||
            !(Math.abs(this._fernHerbst() - fp.herbst) <= d)
        );
    }

    // ═══ DAS FELD-PANORAMA (Schattierungs-Persistenz) ═══
    // Der EINE March lebt hier (Compute), das Fragment schaut nur nach. Je Texel: rgb = Rampen-Farbe
    // des Treffers, a = Distanz (0 = Himmel). Nebel NICHT gebacken — er mischt live aus der Distanz
    // (Tag/Nacht kostet kein Re-Bake). Elevation-Zeilen ballen quadratisch am Horizont; Himmels-Texel
    // fallen im Früh-Aus.
    // Der Text ist eine FUNKTION seines Gesetzes (schnee6): kein Gedächtnis auf der Instanz — bis hier überlebte es den heißen Tausch.
    _feldPanoWgsl() {
        return (
            "struct PS {\n" +
            "    ankerX: f32, ankerZ: f32, camX: f32, camY: f32,\n" +
            "    camZ: f32, rMin: f32, rMax: f32, hMax: f32,\n" +
            "    elevMax: f32, feldAz: f32, feldRad: f32, panoAz: f32,\n" +
            "    panoElev: f32, rPlanet: f32, meer: f32, elevMitte: f32,\n" +
            "    form: array<vec4<f32>, 4>,\n" +
            "};\n" +
            "@group(0) @binding(0) var<uniform> S: PS;\n" +
            "@group(0) @binding(1) var<storage, read> feld: array<f32>;\n" +
            "@group(0) @binding(2) var<storage, read_write> pano: array<f32>;\n" +
            // der Teil der Farbe, der den Schnee trägt (schnee4): je Texel des Felds, gebacken je Treffer als fünfter Wert
            "@group(0) @binding(3) var<storage, read> feldSchnee: array<f32>;\n" +
            "fn feldSchneeAn(rel: vec2<f32>, r: f32) -> f32 {\n" +
            "    let PI = 3.14159265358979;\n" +
            "    let nAz = i32(S.feldAz);\n" +
            "    let fx = (atan2(rel.y, rel.x) / (2.0 * PI) + 0.5) * S.feldAz - 0.5;\n" +
            "    let fy = clamp((r - S.rMin) / (S.rMax - S.rMin) * S.feldRad - 0.5, 0.0, S.feldRad - 1.0);\n" +
            "    let tx = fx - floor(fx);\n" +
            "    let ty = fy - floor(fy);\n" +
            "    let ix0 = ((i32(floor(fx)) % nAz) + nAz) % nAz;\n" +
            "    let ix1 = (ix0 + 1) % nAz;\n" +
            "    let iy0 = i32(floor(fy));\n" +
            "    let iy1 = min(iy0 + 1, i32(S.feldRad) - 1);\n" +
            "    let w = u32(S.feldAz);\n" +
            "    let a = mix(feldSchnee[u32(iy0) * w + u32(ix0)], feldSchnee[u32(iy0) * w + u32(ix1)], tx);\n" +
            "    let b = mix(feldSchnee[u32(iy1) * w + u32(ix0)], feldSchnee[u32(iy1) * w + u32(ix1)], tx);\n" +
            "    return mix(a, b, ty);\n" +
            "}\n" +
            "fn feldTexel(ix: i32, iy: i32) -> vec4<f32> {\n" +
            "    let k = (u32(iy) * u32(S.feldAz) + u32(ix)) * 4u;\n" +
            "    return vec4<f32>(feld[k], feld[k + 1u], feld[k + 2u], feld[k + 3u]);\n" +
            "}\n" +
            // DAS FELD IST EINE FLÄCHE, KEIN KASTEN-GITTER (K16, die Horizont-Zinnen): der Strahl liest Höhe und Farbe bilinear
            // zwischen den vier Texel-Mitten (Azimut umlaufend, radial geklemmt). Bis K16 las er den nächsten Texel: jeder
            // Texel (1,875° × 667 m) stand als Kasten mit ebenem Dach und senkrechter Wand — die Silhouette trug Zinnen.
            "fn feldAn(rel: vec2<f32>, r: f32) -> vec4<f32> {\n" +
            "    let PI = 3.14159265358979;\n" +
            "    let nAz = i32(S.feldAz);\n" +
            "    let fx = (atan2(rel.y, rel.x) / (2.0 * PI) + 0.5) * S.feldAz - 0.5;\n" +
            "    let fy = clamp((r - S.rMin) / (S.rMax - S.rMin) * S.feldRad - 0.5, 0.0, S.feldRad - 1.0);\n" +
            "    let x0 = floor(fx);\n" +
            "    let y0 = floor(fy);\n" +
            "    let tx = fx - x0;\n" +
            "    let ty = fy - y0;\n" +
            "    let ix0 = ((i32(x0) % nAz) + nAz) % nAz;\n" +
            "    let ix1 = (ix0 + 1) % nAz;\n" +
            "    let iy0 = i32(y0);\n" +
            "    let iy1 = min(iy0 + 1, i32(S.feldRad) - 1);\n" +
            "    let a = mix(feldTexel(ix0, iy0), feldTexel(ix1, iy0), tx);\n" +
            "    let b = mix(feldTexel(ix0, iy1), feldTexel(ix1, iy1), tx);\n" +
            "    return mix(a, b, ty);\n" +
            "}\n" +
            // DIE FORM HAT EINE QUELLE (A-Treppe platz1): wo eine Form-Schale des Rings zeichnet (Schlot xy, Rand z, w = 1), trägt
            // das Panorama keine Form — der Strahl zieht dort durch, sein Umriss überspringt die Scheibe
            "fn inForm(xz: vec2<f32>) -> bool {\n" +
            "    for (var i: i32 = 0; i < 4; i = i + 1) {\n" +
            "        let f = S.form[i];\n" +
            "        if (f.w > 0.5 && length(xz - f.xy) < f.z) { return true; }\n" +
            "    }\n" +
            "    return false;\n" +
            "}\n" +
            "fn flaecheAn(rel: vec2<f32>, r: f32, p: vec3<f32>, cam: vec3<f32>, kruemm: f32) -> vec4<f32> {\n" +
            "    var h = feldAn(rel, r);\n" +
            "    let d = length(p.xz - cam.xz);\n" +
            "    h.x = h.x - d * d * kruemm;\n" +
            "    return h;\n" +
            "}\n" +
            // DER UMRISS JE SPALTE (A-Treppe platz1; Max 1988 Horizon Mapping, Sloan & Cohen 2000): ein Strahl der Elevation e
            // trifft Boden, sobald er an EINER Weite d unter dem Profil liegt, also genau für e ≤ max_d atan((h(d) − y)/d) — dieselbe
            // Fläche wie der Marsch (Feld jenseits rMin bis rMax, die Kugel als d²/2R, das Meer als Boden); 256 Weiten quadratisch,
            // die beste 16-mal im goldenen Schnitt verfeinert (≈ 10⁻⁵ rad statt der Zeile von bis zu 0,25°)
            "fn umrissE(hd: vec2<f32>, d: f32, cam: vec3<f32>, kruemm: f32) -> f32 {\n" +
            "    let rel = cam.xz + hd * d - vec2<f32>(S.ankerX, S.ankerZ);\n" +
            "    let r = length(rel);\n" +
            "    if (d < S.rMin * 0.75 || r < S.rMin || r > S.rMax || inForm(cam.xz + hd * d)) { return -9.0; }\n" +
            "    var h = feldAn(rel, r).x;\n" +
            "    if (cam.y > S.meer) { h = max(h, S.meer); }\n" +
            "    return atan2(h - d * d * kruemm - cam.y, d);\n" +
            "}\n" +
            "fn umrissSpalte(ia: u32) -> f32 {\n" +
            "    let PI = 3.14159265358979;\n" +
            "    let a = ((f32(ia) + 0.5) / S.panoAz) * 2.0 * PI - PI;\n" +
            "    let hd = vec2<f32>(cos(a), sin(a));\n" +
            "    let cam = vec3<f32>(S.camX, S.camY, S.camZ);\n" +
            "    let kruemm = select(0.0, 0.5 / S.rPlanet, S.rPlanet > 0.0);\n" +
            "    let dMax = S.rMax + length(cam.xz - vec2<f32>(S.ankerX, S.ankerZ));\n" +
            "    var eB = -9.0;\n" +
            "    var iB = -1;\n" +
            "    for (var i: i32 = 1; i <= 256; i = i + 1) {\n" +
            "        let q = f32(i) / 256.0;\n" +
            "        let eI = umrissE(hd, dMax * q * q, cam, kruemm);\n" +
            "        if (eI > eB) { eB = eI; iB = i; }\n" +
            "    }\n" +
            "    if (iB < 0) { return -9.0; }\n" +
            "    let qL = f32(iB - 1) / 256.0;\n" +
            "    let qH = f32(min(iB + 1, 256)) / 256.0;\n" +
            "    var lo = dMax * qL * qL;\n" +
            "    var hi = dMax * qH * qH;\n" +
            "    for (var k: i32 = 0; k < 16; k = k + 1) {\n" +
            "        let m1 = lo + (hi - lo) * 0.381966;\n" +
            "        let m2 = hi - (hi - lo) * 0.381966;\n" +
            "        let e1 = umrissE(hd, m1, cam, kruemm);\n" +
            "        let e2 = umrissE(hd, m2, cam, kruemm);\n" +
            "        eB = max(eB, max(e1, e2));\n" +
            "        if (e1 < e2) { lo = m1; } else { hi = m2; }\n" +
            "    }\n" +
            "    return eB;\n" +
            "}\n" +
            "@compute @workgroup_size(64)\n" +
            "fn main(@builtin(global_invocation_id) gid: vec3<u32>) {\n" +
            "    let idx = gid.x;\n" +
            "    let nAz = u32(S.panoAz);\n" +
            "    let nEl = u32(S.panoElev);\n" +
            "    if (idx >= nAz * nEl) {\n" +
            "        let ia = idx - nAz * nEl;\n" +
            "        if (ia < nAz) { pano[nAz * nEl * 5u + ia] = umrissSpalte(ia); }\n" +
            "        return;\n" +
            "    }\n" +
            "    let ia = idx % nAz;\n" +
            "    let ie = idx / nAz;\n" +
            "    let PI = 3.14159265358979;\n" +
            "    let a = ((f32(ia) + 0.5) / S.panoAz) * 2.0 * PI - PI;\n" +
            "    // WAHRNEHMUNGS-ALLOKATION: quadratische Elevation (Zeilen ballen am Horizont)\n" +
            "    let sSym = ((f32(ie) + 0.5) / S.panoElev) * 2.0 - 1.0;\n" +
            "    let e = sign(sSym) * sSym * sSym * S.elevMax + S.elevMitte;\n" +
            "    let cosE = cos(e);\n" +
            "    let dir = vec3<f32>(cos(a) * cosE, sin(e), sin(a) * cosE);\n" +
            "    let camPos = vec3<f32>(S.camX, S.camY, S.camZ);\n" +
            "    let o = idx * 5u;\n" +
            "    pano[o] = 0.0; pano[o + 1u] = 0.0; pano[o + 2u] = 0.0; pano[o + 3u] = 0.0; pano[o + 4u] = 0.0;\n" +
            "    // HIMMELS-FRÜH-AUS: steigt der Strahl und liegt schon am March-Start über\n" +
            "    // hMax, kann kein Terrain mehr kommen (die Höhe wächst monoton) — kein March.\n" +
            "    if (dir.y >= 0.0 && camPos.y + dir.y * (S.rMin * 0.8) > S.hMax) { return; }\n" +
            // DIE FLÄCHE IST EINE KUGEL (C3, Karte 2 planet.geologie.platten#3): das Feld sinkt um d²/2R unter die Ebene des Auges
            "    let kruemm = select(0.0, 0.5 / S.rPlanet, S.rPlanet > 0.0);\n" +
            "    var tVor = S.rMin * 0.8;\n" +
            "    for (var i: i32 = 0; i < 96; i = i + 1) {\n" +
            "        let q = (f32(i) + 1.0) / 96.0;\n" +
            "        let t = S.rMin * 0.8 + (S.rMax - S.rMin * 0.8) * q * q;\n" +
            "        let pos = camPos + dir * t;\n" +
            "        if (pos.y > S.hMax && dir.y >= 0.0) { break; }\n" +
            "        let rel = pos.xz - vec2<f32>(S.ankerX, S.ankerZ);\n" +
            "        let r = length(rel);\n" +
            "        if (r < S.rMin) { tVor = t; continue; }\n" +
            "        if (r > S.rMax) { break; }\n" +
            "        if (inForm(pos.xz)) { tVor = t; continue; }\n" +
            "        let h = flaecheAn(rel, r, pos, camPos, kruemm);\n" +
            "        if (pos.y <= h.x) {\n" +
            "            var aB = tVor;\n" +
            "            var bB = t;\n" +
            "            var tFein = t;\n" +
            "            var hF = h;\n" +
            "            var relF = rel;\n" +
            "            var rF = r;\n" +
            "            for (var k: i32 = 0; k < 5; k = k + 1) {\n" +
            "                let m = (aB + bB) * 0.5;\n" +
            "                let pm = camPos + dir * m;\n" +
            "                let relM = pm.xz - vec2<f32>(S.ankerX, S.ankerZ);\n" +
            "                let rM = length(relM);\n" +
            "                let hM = flaecheAn(relM, rM, pm, camPos, kruemm);\n" +
            "                if (pm.y <= hM.x && !inForm(pm.xz)) { bB = m; tFein = m; hF = hM; relF = relM; rF = rM; } else { aB = m; }\n" +
            "            }\n" +
            // NASS ODER LAND (A154 platz7): der Bake sagt je Texel nur, ob sein Treffer unter dem Meer liegt (Vorzeichen der Strecke,
            // negativ = nass) — die Strecke des nassen Texels liest das Fragment nie, es trifft die Kugel des Meers je Pixel
            "            let nass = feldAn(relF, rF).x <= S.meer + " +
            AnazhRealm.MEER_FLAECHE.tolM.toFixed(3) +
            ";\n" +
            "            pano[o] = hF.y; pano[o + 1u] = hF.z; pano[o + 2u] = hF.w; pano[o + 3u] = select(tFein, -tFein, nass); pano[o + 4u] = feldSchneeAn(relF, rF);\n" +
            "            return;\n" +
            "        }\n" +
            "        tVor = t;\n" +
            "    }\n" +
            // DIE KIMM (C3): jenseits des Felds trägt der Planet seine mittlere Fläche (das Meer, die Farbe des äußersten Rings), und
            // ihr Schnitt mit dem Strahl ist geschlossen — (cos²e/2R)·t² + dir.y·t + h = 0, die stabile Wurzel t = 2h/(−dir.y + √D).
            // Kein Marsch über 1 000 km (96 Schritte wären dort 8 km weit, der Saum an der Kimm): die Grundform ist analytisch, das Relief
            // wird nur im Feld gesucht (Policarpo & Oliveira 2005). Bis hier endete die Welt am Feldrand 40 km, darunter malte der Himmel —
            // bei 10 km Auge lag die Kimm 14,8° statt 3,21° tief (Dip acos(R/(R+h)), Bowditch 2002 Tab. 22: 1,93′·√h[m])
            "    let hA = camPos.y - S.meer;\n" +
            "    if (S.rPlanet <= 0.0 || dir.y >= 0.0 || hA <= 0.0) { return; }\n" +
            // C3 platz7: die exakte Kugel wie im Fragment (`feldPanorama`), die Parabel fiel — Tangente ⇔ dir.y² = h(2R+h)/(R+h)²
            "    let Rh = S.rPlanet + hA;\n" +
            "    let kK = hA * (2.0 * S.rPlanet + hA) / (Rh * Rh);\n" +
            "    let D = dir.y * dir.y - kK;\n" +
            "    if (D < 0.0) { return; }\n" +
            "    let tK = Rh * kK / (sqrt(D) - dir.y);\n" +
            // die Farbe und das Meer der Kugel liest das Fragment je Bildpunkt aus der Karte des Planeten (A208, `kimmKarte`); das
            // Mittel des Rands fiel (es mischte das Meer des Rands als Blau ins Land: Sprung Rot zu Blau an der Linie 1,67). Der Texel
            // trägt jenseits des Rands nur die Marke der Kugel (rgb 1, Distanz 0 = kein Feld), diesseits die Kugel des Meers (−tK) mit
            // der Farbe des Felds an ihrem Treffer, dazu den Teil mit Schnee des äußersten Rings (16 Azimute, Gesetz wie im Feld)
            "    let relK = (camPos + dir * tK).xz - vec2<f32>(S.ankerX, S.ankerZ);\n" +
            "    let cK = select(feldAn(relK, length(relK)).yzw, vec3<f32>(1.0), tK > S.rMax);\n" +
            "    let rA = S.rMax * 0.98;\n" +
            "    var sK = 0.0;\n" +
            "    for (var j: i32 = 0; j < 16; j = j + 1) {\n" +
            "        let wJ = f32(j) * 0.392699082;\n" +
            "        sK = sK + feldSchneeAn(vec2<f32>(cos(wJ), sin(wJ)) * rA, rA);\n" +
            "    }\n" +
            "    pano[o] = cK.x; pano[o + 1u] = cK.y; pano[o + 2u] = cK.z; pano[o + 3u] = select(-tK, 0.0, tK > S.rMax); pano[o + 4u] = sK * 0.0625;\n" +
            "}\n"
        );
    }

    // DIE KARTE DER KUGEL HOLEN (A208): ein GEDÄCHTNIS der Funktion `planetKimmKarte` — sein Schlüssel ist Samen, Lage und Zeit
    // des Teils; der Planet-Faden backt sie (≈ 1 s, nie auf dem Hauptfaden), das Ergebnis liegt als Textur am Feld-Pass
    _kimmKarteHolen(fp) {
        const teil = this._gelaende().ort.teil;
        const samen = this._planetSamen();
        const schluessel = [samen, teil ? teil.breite : "anker", teil ? teil.laenge : "", teil ? teil.zeitMa : 0].join(
            "|"
        );
        if (fp.karteSchluessel === schluessel) return fp.karteFrage;
        const KK = AnazhRealm.KIMM_KARTE;
        fp.karteSchluessel = schluessel;
        fp.karteFrage = this._fadenQuelle()
            .then(() =>
                this._planetAuftrag(
                    {
                        type: "planet-kimm",
                        samen,
                        breiteGrad: teil ? teil.breite : null,
                        laengeGrad: teil ? teil.laenge : null,
                        zeitMa: teil ? teil.zeitMa : 0,
                        az: KK.az,
                        ringe: KK.ringe,
                        r0M: KK.r0M,
                    },
                    "Kimm"
                )
            )
            .then((m) => {
                if (fp.karteSchluessel !== schluessel) return;
                if (!(m.karte && m.karte.length === fp.karteDaten.length))
                    throw new Error("KIMM-KARTE: der Planet-Faden gab keine Karte " + KK.az + "×" + KK.ringe);
                const riss = AnazhRealm.kimmKarteRiss(m.karte);
                if (riss)
                    this._bruchMelden(
                        `KIMM-KARTE (bild-sicht kimmKarteRiss, platz3 A208; planet-core planetKimmKarte): ${riss}`
                    );
                fp.karteDaten.set(m.karte);
                fp.karteTex.needsUpdate = true;
                fp.U.karteM.value.set(m.r0M, Math.log(m.r1M / m.r0M), 1, 0);
            });
        return fp.karteFrage;
    }

    // EIN Panorama-Bake-Lauf (raw Device, dieselbe Plumbing wie der Zeichner):
    // liest fp.daten (das Polar-Feld) als Storage, schreibt az×elev×4 zurück.
    async _feldPanoramaRechnen(fp, cx, cy, cz) {
        await this._kimmKarteHolen(fp);
        const device = this._feldZeichnerDevice() || (await this._feldZeichnerEigenDevice());
        if (!device) return null;
        // die Puffer des Laufs fallen an JEDEM Ausgang (schnee6, `finally`); ein Fehler reist laut an `_feldPanoramaMal` (`_stoffBruch`)
        // — bis hier gab der Bake still null, der Pass backte im nächsten Takt neu, und je Takt blieben ≈ 5,1 MB liegen (schnee4, :4496)
        const puffer = [];
        const neu = (d) => {
            const b = device.createBuffer(d);
            puffer.push(b);
            return b;
        };
        try {
            const P = AnazhRealm.FELD_PASS;
            const PN = AnazhRealm.FELD_PANO;
            const n = PN.az * PN.elev;
            device.pushErrorScope("validation");
            // die Pipeline ist ein Gedächtnis ihres Gesetzes (`_gpuGedaechtnis`): Gerät UND Text im Schlüssel
            const code = this._feldPanoWgsl();
            const { pipe } = this._gpuGedaechtnis(this, "_feldPanoGpu", [device, code], () => ({
                pipe: device.createComputePipeline({
                    layout: "auto",
                    compute: { module: device.createShaderModule({ code }), entryPoint: "main" },
                }),
            }));
            const uni = new Float32Array(16);
            uni[0] = fp.anchorX;
            uni[1] = fp.anchorZ;
            uni[2] = cx;
            uni[3] = cy;
            uni[4] = cz;
            uni[5] = fp.U.rMin.value;
            uni[6] = P.rMaxM;
            uni[7] = fp.U.hMax.value;
            uni[8] = PN.elevMax;
            uni[9] = P.az;
            uni[10] = P.rad;
            uni[11] = PN.az;
            uni[12] = PN.elev;
            // DIE KUGEL (C3): Radius des Körpers und Meer — die Kimm liegt acos(R/(R+h)) unter der Waagrechten, dort ballen die Zeilen
            const koerper = this._sonnenAnker && this._sonnenAnker.koerper;
            uni[13] = koerper && koerper.radiusKm > 0 ? koerper.radiusKm * 1000 : 0;
            uni[14] = this.state && Number.isFinite(this.state.waterLevel) ? this.state.waterLevel : 0;
            uni[15] = uni[13] > 0 ? -Math.acos(uni[13] / (uni[13] + Math.max(cy - uni[14], 1))) : 0;
            // DAS BAND AM HOHEN AUGE (B14e, Hillaire 2020: Luft je Pixel aus dem Weg; Koschmieder 1924 V = 3,912/β): der steilste
            // Strahl, der den Boden jenseits rMin trifft, liegt atan(h/rMin) unter der Waagrechten — liegt er unter dem Band, fällt
            // der nahe Boden aus dem Panorama und eine Scheibe ohne Luft-Verlauf steht unter dem Auge; am Boden bleibt PN.elevMax
            uni[8] = Math.min(
                Math.PI / 2 + uni[15],
                Math.max(PN.elevMax, Math.atan(Math.max(cy - uni[14], 1) / Math.max(uni[5], 1)) + uni[15] + 0.035)
            );
            fp.panoElevBake = [uni[15], uni[8]]; // Band und Mitte gelten erst, wenn ihre Texel landen (`.then`)
            fp.U.kruemm.value = uni[13] > 0 ? 0.5 / uni[13] : 0;
            // jenseits des Felds trägt die Kugel das Meer je Bildpunkt aus ihrer Karte (A208, `kimmNass`), kein Anteil des Rands
            fp.U.kimm.value.set(uni[13], uni[14], P.rMaxM, 0);
            // DER NERV DER EINEN FLÄCHE (A154): der Strahl knapp unter der Kimm trifft das Meer auf der Kugel, nie auf einer Ebene
            const rissM =
                uni[13] > 0 && cy > uni[14]
                    ? AnazhRealm.meerFlaecheRiss(cy - uni[14], Math.sin(uni[15] - 0.001), uni[13])
                    : null;
            if (rissM) this._bruchMelden(`MEER ZWEI FLÄCHEN (bild-sicht meerFlaecheRiss, platz7 A154): ${rissM}`);
            // die Form-Schalen des Rings (Schlot, Rand): dort zeichnet die Geometrie die Form, das Panorama nicht (`inForm`)
            const formen = ((this.state.fernRing && this.state.fernRing.schalen) || []).filter((s) => s.form);
            const uniF = new Float32Array(32);
            uniF.set(uni);
            formen.slice(0, 4).forEach((s, i) => uniF.set([s.ax, s.az, s.aussen, 1], 16 + i * 4));
            fp.panoFormen = formen.length;
            const uniBuf = neu({ size: 128, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
            device.queue.writeBuffer(uniBuf, 0, uniF.buffer, 0, 128);
            const feldBuf = neu({
                size: fp.daten.byteLength,
                usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
            });
            device.queue.writeBuffer(feldBuf, 0, fp.daten.buffer, fp.daten.byteOffset, fp.daten.byteLength);
            const schneeBuf = neu({
                size: fp.datenSchnee.byteLength,
                usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
            });
            device.queue.writeBuffer(
                schneeBuf,
                0,
                fp.datenSchnee.buffer,
                fp.datenSchnee.byteOffset,
                fp.datenSchnee.byteLength
            );
            // je Texel fünf Werte: Farbe, Distanz und der Teil, der den Schnee trägt (schnee4)
            const outBuf = neu({
                size: n * 20 + PN.az * 4,
                usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
            });
            const staging = neu({
                size: n * 20 + PN.az * 4,
                usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
            });
            const bind = device.createBindGroup({
                layout: pipe.getBindGroupLayout(0),
                entries: [
                    { binding: 0, resource: { buffer: uniBuf } },
                    { binding: 1, resource: { buffer: feldBuf } },
                    { binding: 2, resource: { buffer: outBuf } },
                    { binding: 3, resource: { buffer: schneeBuf } },
                ],
            });
            const err = await device.popErrorScope();
            if (err) throw new Error("Feld-Panorama: WGSL-Validierung scheiterte — " + err.message);
            const enc = device.createCommandEncoder();
            const pass = enc.beginComputePass();
            pass.setPipeline(pipe);
            pass.setBindGroup(0, bind);
            pass.dispatchWorkgroups(Math.ceil((n + PN.az) / 64)); // je Texel ein Strahl, je Spalte ihr Umriss
            pass.end();
            enc.copyBufferToBuffer(outBuf, 0, staging, 0, n * 20 + PN.az * 4);
            device.queue.submit([enc.finish()]);
            await staging.mapAsync(GPUMapMode.READ);
            const werte = new Float32Array(staging.getMappedRange().slice(0));
            staging.unmap();
            return werte;
        } finally {
            for (const b of puffer) b.destroy();
        }
    }

    // Bake-Auslöser (nach Feld-Anstrich + bei Kamera-Drift): gen-gestempelt,
    // das alte Panorama bleibt sichtbar bis das neue steht (kein Flackern).
    _feldPanoramaMal(fp) {
        if (fp.panoFlug || !(fp.laeufe > 0)) return;
        const cam = this.state.camera;
        if (!cam) return;
        fp.panoFlug = true;
        fp.panoFeld = fp.laeufe; // das Feld, aus dem es backt (`_tickFeldPass`: kommt ein neues, backt es neu)
        const gen = (fp.panoGen = (fp.panoGen || 0) + 1);
        const cx = cam.position.x;
        const cy = cam.position.y;
        const cz = cam.position.z;
        this._feldPanoramaRechnen(fp, cx, cy, cz)
            .then((werte) => {
                if (this.state.feldPass !== fp || fp.panoGen !== gen) return;
                fp.panoFlug = false;
                if (!werte) return; // kein Device → der Pass bleibt unsichtbar, die Schalen tragen
                if (fp.panoElevBake) {
                    fp.U.elevMitte.value = fp.panoElevBake[0];
                    fp.U.elevMax.value = fp.panoElevBake[1];
                }
                // je Texel fünf Werte (`_feldPanoWgsl`): Farbe und Distanz ins Panorama, der Teil, der den Schnee trägt, daneben
                const PD = fp.panoDaten;
                const PS = fp.panoSchnee;
                // die Kugel jenseits des Feldrands: Farbe ohne Distanz (`_feldPanoWgsl`) — ihr Mittel wird die Uniform `kugel`, die
                // höchste Kugel-Zeile unter freiem Himmel der Zeuge der Kimm (`kimmHaelt`)
                const nAz = AnazhRealm.FELD_PANO.az;
                let kr = 0, kg = 0, kb = 0, ks = 0, kn = 0, ieKimm = -1; // prettier-ignore
                const oben = new Int16Array(nAz).fill(-1); // je Spalte die oberste Treffer-Zeile (der Zeuge des Umrisses)
                for (let k = 0, n = PS.length; k < n; k++) {
                    const o = k * 5;
                    if (werte[o + 3] !== 0) oben[k % nAz] = Math.floor(k / nAz);
                    PD[k * 4] = werte[o];
                    PD[k * 4 + 1] = werte[o + 1];
                    PD[k * 4 + 2] = werte[o + 2];
                    PD[k * 4 + 3] = werte[o + 3] * 0.001; // km: fp16 endet bei 65 504, die Kimm liegt bis 1 242 km fern
                    PS[k] = werte[o + 4];
                    if (werte[o + 3] === 0 && werte[o] + werte[o + 1] + werte[o + 2] > 0) {
                        kr += werte[o];
                        kg += werte[o + 1];
                        kb += werte[o + 2];
                        ks += werte[o + 4];
                        kn++;
                        const oO = o + nAz * 5; // der Texel darüber: Himmel (nichts gemalt) → hier liegt die Kimm dieser Spalte
                        if (oO < werte.length && werte[oO + 3] === 0 && werte[oO] + werte[oO + 1] + werte[oO + 2] === 0)
                            ieKimm = Math.max(ieKimm, Math.floor(k / nAz));
                    }
                }
                if (kn > 0) fp.U.kugel.value.set(kr / kn, kg / kn, kb / kn, ks / kn);
                const K = fp.U.kimm.value;
                if (ieKimm >= 0 && K.x > 0) {
                    const eZ = AnazhRealm.feldPanoZeileE;
                    const riss = AnazhRealm.kimmHaelt(
                        eZ(ieKimm, fp.U.elevMitte.value, fp.U.elevMax.value),
                        eZ(ieKimm + 1, fp.U.elevMitte.value, fp.U.elevMax.value),
                        K.x,
                        cy - K.y
                    );
                    if (riss) this._bruchMelden(`KIMM OHNE KUGEL (bild-sicht kimmHaelt, platz7 C3): ${riss}`);
                }
                // der Umriss je Spalte (`umrissSpalte`) hinter den Texeln, relativ zur Mitte des Bands wie `e` im Fragment
                const UD = fp.umrissDaten;
                const umriss = werte.subarray(PS.length * 5, PS.length * 5 + nAz);
                for (let ia = 0; ia < nAz; ia++) UD[ia] = umriss[ia] - fp.U.elevMitte.value;
                const rissU = AnazhRealm.panoUmrissRiss(oben, umriss, fp.U.elevMitte.value, fp.U.elevMax.value);
                if (rissU)
                    this._bruchMelden(`UMRISS NEBEN SEINEN ZEILEN (bild-sicht panoUmrissRiss, platz1): ${rissU}`);
                fp.umrissTex.needsUpdate = true;
                fp.panoTex.needsUpdate = true;
                fp.panoSchneeTex.needsUpdate = true;
                fp.panoCamX = cx;
                fp.panoCamY = cy;
                fp.panoCamZ = cz;
                fp.U.panoAuge.value.set(cx, cy, cz, 0); // w setzt `_feldPassKamera` am Bild
                // DER NERV DER FERNE (werkzeug2 B14e, wolken-core `ferneMonotonHaelt`; Hillaire 2020 τ = ∫β(y)ds): die Treffer der
                // Spalte 0, gesetzt wie das Bild sie setzt (Auge des Bakes + Strahl·t), tragen nach außen nie weniger Luft — O(Zeilen) je Bake
                const L = this.state.luft && this.state.luft.U;
                if (L && L.beta && L.anteilR) {
                    const bG = L.beta.value * L.spektrum.value.y;
                    const aG = L.anteilR.value.y;
                    const lagen = [[bG * aG, L.hoeheR.value], [bG * (1 - aG), L.hoehe.value]]; // prettier-ignore
                    const punkte = [];
                    const bogen = fp.U.kruemm.value; // der Treffer auf der Kugel (`punktKugel`), der Weg hängt durch (bild-himmel `schicht`)
                    for (let z = 0, n = PS.length / nAz; z < n; z++) {
                        const t = Math.abs(werte[z * nAz * 5 + 3]); // negativ = nass (`_feldPanoWgsl`)
                        if (!(t > 0)) continue;
                        const e = AnazhRealm.feldPanoZeileE(z, fp.U.elevMitte.value, fp.U.elevMax.value);
                        const w = Math.cos(e) * t;
                        punkte.push([cx - w, cy + Math.sin(e) * t + w * w * bogen, cz]); // Spalte 0: Azimut −π (`feldPanorama`)
                    }
                    const riss = this._luftGlied().ferneMonotonHaelt(
                        lagen,
                        [cx, cy, cz],
                        punkte,
                        L.bezugY.value,
                        bogen
                    );
                    if (riss && fp.ferneBruch !== riss)
                        this._bruchMelden(`FERNE IN DER SPALTE: der nahe Boden trägt mehr Luft als der ferne — ${riss} · Täter: stamm/bild-sicht.js (feldPanorama)`, new Error("ferne-spalte")); // prettier-ignore
                    fp.ferneBruch = riss;
                }
                fp.panoLaeufe = (fp.panoLaeufe || 0) + 1;
                fp.mesh.visible = true; // erst mit gebackenem Panorama sichtbar (Panorama und March gemeinsam)
                fp.march.visible = true;
            })
            .catch((e) => {
                // `panoFlug` bleibt stehen: der gebrochene Pass backt nicht je Takt neu (das war das Leck), er fällt mit dem nächsten
                // Tausch seines Gesetzes (`_feldPassDispose`) und baut dann nach dem Gesetz von jetzt
                this._stoffBruch("das Feld-Panorama (Malen)", e);
            });
    }

    // Der Pass-Tick (aus _tickFernRing — der Pass ist Ring-Besitz): Ensure,
    // Re-Malen bei Anker-Wechsel, die zwei Kamera-Uniforms je Frame.
    _tickFeldPass(fr) {
        const st = this.state;
        let fp = st.feldPass;
        // Ein Pass aus dem Buch vor dem Tausch trägt den Bake-Schlüssel nicht — er fällt und steht neu wie kalt geladen (B14e).
        if (fp && !fp.U.panoAuge) {
            this._feldPassDispose();
            fp = null;
        }
        if (!fp) fp = this._feldPassEnsure(fr);
        if (!fp) return;
        // DER NERV DES FELD-AUFTRAGS: der Horizont der Ankunft wartet auf genau diese Antwort (`panoLaeufe`) — bleibt sie aus,
        // nennt er den Faden und seine Reihe, statt 140 s still zu stehen (Meister 16.12. 07:44: reise heim, Stillstand, Neu-Laden)
        const haengt =
            fp.flug && fp.gemeldet !== fp.gen ? AnazhRealm.feldAuftragHaengt(performance.now() - fp.flugAb) : "";
        if (haengt) {
            fp.gemeldet = fp.gen;
            const f = this._nebenFaeden && this._nebenFaeden.get("feld");
            const reihe = f ? `der Feld-Faden hält ${f.pending.size} Aufträge, quittierte vor ${f.quittiert == null ? "nie" : Math.round(performance.now() - f.quittiert) + " ms"}` : "kein Feld-Faden"; // prettier-ignore
            this._bruchMelden(`FELD-AUFTRAG OHNE ANTWORT (bild-sicht feldAuftragHaengt, platz1): ${haengt} · ${reihe} — Täter: die Reihe des Feld-Fadens (voxel-worker hydroErwarten)`); // prettier-ignore
        }
        // Neu malen bei Anker-Wechsel ODER wenn die Saison seit dem letzten Bild um mehr als `saisonDrift` (je Kanal)
        // gewandert ist — das Feld trägt die Saison als Farbe (der Ring liest `uSeasonMul` im Stoff).
        if (fp.anchorX !== fr.anchorX || fp.anchorZ !== fr.anchorZ || this._feldSaisonDrift(fp))
            this._feldPassMal(fp, fr, true);
        else if (fp.offen > 0) this._feldPassMal(fp, fr, false); // die Spalten, die die Ankunft jetzt braucht
        this._weltSchwundTakt(st.weltMarch);
        const cam = st.camera;
        // PANORAMA-PFLEGE: Erst-Bake nachholen (Device kam spät), das Panorama folgt dem Feld (kam eine Antwort, während es
        // backte) + Re-Bake bei Kamera-Drift (Parallaxe/Horizont) — amortisiert, gen-gestempelt.
        if (cam && fp.laeufe > 0 && !fp.panoFlug) {
            if (!(fp.panoLaeufe > 0) || fp.panoFeld !== fp.laeufe) {
                this._feldPanoramaMal(fp);
            } else {
                const PN = AnazhRealm.FELD_PANO;
                const ddx = cam.position.x - fp.panoCamX;
                const ddy = cam.position.y - fp.panoCamY;
                const ddz = cam.position.z - fp.panoCamZ;
                if (ddx * ddx + ddz * ddz > PN.rebakeDist * PN.rebakeDist || Math.abs(ddy) > PN.rebakeHoehe)
                    this._feldPanoramaMal(fp);
            }
        }
        // die Kamera, wie sie jetzt steht: ein Leser, der den Pass-Takt ruft und dann selbst zeichnet (die Laub-Licht-Linse, der
        // Beweis E, die Fernwald-Linse), zeichnet aus ihr; das Bild des Loops setzt sie danach noch einmal (`_loopRender`)
        this._feldPassKamera();
    }

    // DIE KAMERA DES FELDS AM BILD (`_loopRender`, w14-lod-uebergang): Stellvertreter und Strahl des Welt-Marchs lesen die Kamera
    // DIESES Bilds — bis hier schrieb sie der Pass-Takt im Strom (`_tickFeldPass`), VOR `_loopCamera`: jedes Fern-Ding des Marchs
    // (Hülle, Gesetz-Streu, Glieder-Kapsel) stand ein Bild hinter der Szene, und eine Aufnahme nach dem Setzen der Kamera
    // zeichnete es aus der Kamera des letzten Takts (lod.K2#1, Radeon: 500–1 200 Pop-Pixel je Schritt bei gehaltener Uhr, der
    // March verborgen 18–178).
    _feldPassKamera() {
        const fp = this.state.feldPass;
        const cam = this.state.camera;
        if (!fp || !cam || !fp.mesh.visible) return;
        fp.U.camPos.value.copy(cam.position);
        // der Schlüssel des Panoramas am Bild (B14e): dieselbe Drift, die den Re-Bake ruft, schaltet den Texel ab, bis er gilt
        const PN = AnazhRealm.FELD_PANO;
        const pa = fp.U.panoAuge.value;
        const pdx = cam.position.x - pa.x;
        const pdz = cam.position.z - pa.z;
        pa.w = fp.panoLaeufe > 0 && pdx * pdx + pdz * pdz <= PN.rebakeDist * PN.rebakeDist && Math.abs(cam.position.y - pa.y) <= PN.rebakeHoehe ? 1 : 0; // prettier-ignore
        // Stellvertreter und Strahl aus DERSELBEN Matrix (Raster-Deckung == Strahl-Treffer).
        fp.U.vp.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
        fp.U.invVP.value.copy(fp.U.vp.value).invert();
        // DER EINE WELT-MARCH: echte Tiefe braucht die Projektions-Wahrheit —
        // near/far + Blick-Achse (Tiefe = View-Z, nie Strahl-Länge).
        fp.U.nah.value = cam.near;
        fp.U.fern.value = cam.far;
        const e = cam.matrixWorld.elements;
        fp.U.fwd.value.set(-e[8], -e[9], -e[10]).normalize();
        // Die Stellvertreter: je vergebenem Feld-Slot ein Block von Plätzen (ein Satz nutzt Platz 0, ein Gesetz-
        // Block jeden belegten) — der Vertex verwirft leere, die Kosten binden an die Hüllen im Bild.
        const wm = this.state.weltMarch;
        fp.march.geometry.instanceCount = wm ? wm.obergrenze * AnazhRealm.WELT_MARCH.gesetzBlock : 0;
    }

    // DAS LICHT DER WELT (Licht K3, EIN Lichtweg; Lehre 21): die diffuse Bestrahlung E(n)/π einer Fläche mit der Normale n, wie
    // jedes MeshStandard sie nimmt — Sonne/Mond (Richtung = position − target) und die Umgebung der EINEN Atmosphäre in
    // DERSELBEN Lesung wie die Stoffe (Ambient und Hemisphäre der Nacht fielen in licht-eine-skala): die PMREM-Stufe der
    // Rauheit 1 (r184 `createIrradianceContext`), je Normale abgetastet in die Himmels-Sonde (`_weltLichtHimmel`, 32 × 16
    // Richtungen, equirect). EIN TSL-Baustein `at(n)`: Spiegel-Pass und Wasser rufen ihn, Feld-March und Panorama reichen
    // Albedo und Normale an ihn. Bis Licht K3 rechnete jeder Weg sein Licht selbst (der Spiegel 0,3 + 0,7·N·L/max(sun.y, 0,2)
    // × die Bestrahlung des Wassers, das Panorama eine Lambert-Kopie, das Wasser `uIrr`); die erste Runde las den Himmel aus der
    // CPU-Lesung in drei Höhen ohne Azimut — eine senkrechte Fläche bei Uhr 0,27 nahm zur Sonne 0,79, abgewandt 1,65 des
    // Himmels-Lichts.
    _weltLicht() {
        const st = this.state;
        if (st.weltLicht) return st.weltLicht;
        const TSL = THREE.TSL;
        const v = () => TSL.uniform(new THREE.Vector3());
        const U = {
            l0d: TSL.uniform(new THREE.Vector3(0, 1, 0)),
            l0c: v(),
            ei: TSL.uniform(1),
        };
        // DIE HEIMAT DES TAKTS (E1): jeder Wert gilt jedem Leser gleich — als geteilte renderGroup lädt ihn EIN Render
        this._uniformHeimatTeilen(U);
        const himmel = new THREE.RenderTarget(32, 16, {
            type: THREE.HalfFloatType,
            depthBuffer: false,
            generateMipmaps: false,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            wrapS: THREE.RepeatWrapping,
        });
        himmel.texture.name = "welt-licht-himmel";
        const sonde = TSL.texture(himmel.texture);
        // die Sonde liest die Umgebung je Einheit des Lichts — das Licht jetzt wie jeder Stoff (`_umgebungLicht`)
        const licht = (farbe) => this._umgebungLicht(farbe);
        // `sicht` (optional): die Sonnen-Sicht am Punkt des Lesers (`_sonnenSicht`: Horizont des Gesetzes × Wurf der Wolke) auf
        // dem direkten Licht — wie jeder Empfänger der Kaskaden; Feld und Panorama reichen ihren Treffer (`at(n, p)`).
        const baue = (sicht) => {
            const direkt = U.l0c.mul(TSL.max(TSL.dot(sicht.n, U.l0d), 0.0));
            // der Boden um das Auge in der unteren Hemisphäre — dasselbe Gesetz wie die Umgebung der Stoffe (schatten.K4)
            const umgebung = this._rueckstrahlHalbraum(
                licht(sonde.sample(TSL.equirectUV(sicht.n)).level(0).rgb),
                sicht.n
            ).mul(U.ei);
            return (sicht.s ? direkt.mul(sicht.s) : direkt).mul(1 / Math.PI).add(umgebung);
        };
        const fn = TSL.Fn(([n]) => baue({ n }));
        const fnOrt = TSL.Fn(([n, s]) => baue({ n, s }));
        // `s` (optional): eine Sonnen-Sicht, die der Leser schon hält (das Wasser liest sie auch für seinen Glanz) — EIN Knoten
        st.weltLicht = { U, himmel, stand: 0, at: (n, p, s) => (s || p ? fnOrt(n, s || this._sonnenSicht(p)) : fn(n)) };
        this._weltLichtTakt();
        return st.weltLicht;
    }

    // DIE HIMMELS-SONDE des Lichts der Welt: je Texel die Richtung der Equirekt-Lage (`_umgebungRichtung`, wie die Umgebung
    // selbst) und dort die PMREM-Lesung der Rauheit 1 — dieselbe Abtastung, mit der r184 jedem MeshStandard das Umgebungs-Licht
    // gibt. Gezeichnet je neuer Umgebung (`_ensureSkyEnvironment`, ihr Ziel behält seine Identität), 512 Texel; vor der ersten
    // Umgebung schwarz wie jeder Stoff.
    _weltLichtHimmel() {
        const st = this.state;
        const WL = this._weltLicht();
        const quelle = st._skyEnvRT && st._skyEnvRT.texture;
        if (!quelle || !st.atmoLut) return true;
        if (!WL.pass) {
            const TSL = THREE.TSL;
            WL.pass = AnazhRealm._schirmDreieck(
                () => TSL.vec4(TSL.pmremTexture(quelle, this._umgebungRichtung(TSL.uv()), TSL.float(1)).rgb, 1),
                "welt-licht-himmel"
            );
            WL.pass.userData.quelle = quelle;
        } else if (WL.pass.userData.quelle !== quelle)
            this._bruchMelden(
                "LICHT: die Umgebung wechselte ihr Ziel — die Himmels-Sonde liest das erste (`_skyEnvRT` hält es)"
            );
        if (!this._atmoZeichne(WL.pass, WL.himmel)) return false; // die Pipeline im Vorbau (die Umgebung malt neu)
        WL.stand++;
        return true;
    }

    // Der EINE Schreiber der Lichter: je Bild (`_loopRender`, neben der Bild-Uhr) und je Anwendung des Tags
    // (`_dayNightApplyWaterMaterials`).
    _weltLichtTakt() {
        const st = this.state;
        const U = st.weltLicht && st.weltLicht.U;
        if (!U) return;
        const nullV = this._nullVektor || (this._nullVektor = new THREE.Vector3());
        const l = st.directionalLight;
        if (!l || l.visible === false || !(l.intensity > 0)) U.l0c.value.set(0, 0, 0);
        else {
            U.l0d.value
                .copy(l.position)
                .sub(l.target && l.target.position ? l.target.position : nullV)
                .normalize();
            U.l0c.value.set(l.color.r * l.intensity, l.color.g * l.intensity, l.color.b * l.intensity);
        }
        const sc = st.scene;
        U.ei.value = sc && Number.isFinite(sc.environmentIntensity) ? sc.environmentIntensity : 1;
        // die Horizont-Karte und die Karte des Wolken-Wurfs an das Licht und die Uhr DIESES Bilds (die Sonnen-Sicht jedes
        // Empfängers liest sie)
        this._horizontKarteTakt();
        this._wolkenKarteTakt();
    }

    // DIE HIMMELS-IRRADIANZ auf der CPU (E/π) für zwei Normalen (oben · waagrecht) aus der Umgebung der EINEN Atmosphäre, wie die
    // CPU sie zurückgelesen hat (`_skyEnvData`, linear je Einheit des Lichts, Zeile 0 = Nadir): je Texel L · max(n·ω, 0) dω, die
    // waagrechte Normale gemittelt über vier Azimute, × das Licht jetzt (E0 · Tönung, wie `_umgebungLicht`). Das Integral neu
    // nur, wenn eine neue Lesung kam. Leser: die Luft unter Wasser und die Linsen der Umgebung; die Belichtung liest den Himmel
    // des Orts synchron (`_himmelsBestrahlung`), die Flächen das Licht der Welt.
    _himmelsIrradianz() {
        const st = this.state;
        const d = st._skyEnvData;
        const A = st.atmoLut;
        const scene = st.scene;
        const env = scene && scene.environment;
        const ei = scene && Number.isFinite(scene.environmentIntensity) ? scene.environmentIntensity : 1;
        if (!d || !A || !env) return null;
        const t = A.U.toenung.value;
        const L = A.U.licht.value;
        const grau = A.U.grau.value;
        const stempel = (st._skyEnvVersion || 0) + ":" + ei + ":" + L + ":" + t.x + ":" + t.y + ":" + t.z + ":" + grau;
        if (this._himmelsIrrStempel === stempel && this._himmelsIrr) return this._himmelsIrr;
        this._himmelsIrrStempel = stempel;
        const J = this._himmelsIrrJe;
        const k = [t.x, t.y, t.z].map((x) => (ei * L * x) / Math.PI);
        // + das Ergrauen der Decke, der Ton des Füll-Lichts (D75, wie jede Bestrahlung der Stoffe)
        const jetzt = (je) =>
            __weltLicht.bestrahlungTon(__weltLicht.himmelGrau([je[0] * k[0], je[1] * k[1], je[2] * k[2]], grau));
        if (J && J.version === st._skyEnvVersion) {
            this._himmelsIrr = { mitte: jetzt(J.mitte), oben: jetzt(J.oben) };
            return this._himmelsIrr;
        }
        const W = A.rtEq.width;
        const H = A.rtEq.height;
        const oben = [0, 0, 0],
            mitte = [0, 0, 0];
        const dEl = Math.PI / H,
            dPhi = (2 * Math.PI) / W;
        for (let y = 0; y < H; y++) {
            const el = ((y + 0.5) / H - 0.5) * Math.PI;
            const ce = Math.cos(el),
                se = Math.sin(el);
            const dA = ce * dEl * dPhi;
            for (let x = 0; x < W; x++) {
                const phi = ((x + 0.5) / W - 0.5) * 2 * Math.PI;
                // die vier waagrechten Normalen (±x, ±z) zusammen: (|cx| + |cz|) / 4 je Halbraum
                const wO = Math.max(se, 0) * dA,
                    wM = ((Math.abs(ce * Math.cos(phi)) + Math.abs(ce * Math.sin(phi))) / 4) * dA;
                const i = (y * W + x) * 4;
                for (let c = 0; c < 3; c++) {
                    oben[c] += d[i + c] * wO;
                    mitte[c] += d[i + c] * wM;
                }
            }
        }
        this._himmelsIrrJe = { version: st._skyEnvVersion, mitte, oben };
        this._himmelsIrr = { mitte: jetzt(mitte), oben: jetzt(oben) };
        return this._himmelsIrr;
    }

    _feldPassDispose() {
        const fp = this.state.feldPass;
        if (!fp) return;
        for (const m of [fp.mesh, fp.march]) {
            if (this.state.scene) this.state.scene.remove(m);
            this._queueGeometryDispose(m.geometry);
            m.material.dispose();
        }
        if (fp.tex && typeof fp.tex.dispose === "function") fp.tex.dispose();
        if (fp.panoTex && typeof fp.panoTex.dispose === "function") fp.panoTex.dispose();
        if (fp.panoSchneeTex && typeof fp.panoSchneeTex.dispose === "function") fp.panoSchneeTex.dispose();
        if (fp.umrissTex && typeof fp.umrissTex.dispose === "function") fp.umrissTex.dispose();
        this.state.feldPass = null;
    }

    // Frame-Tick (EIN Aufruf aus `_runFrameScheduler`, kein eigener Timer): Hook-Gate (headless ruht
    // der Ring), Ensure, QUANTISIERTES Re-Zentrieren (ab `reanchorDist` — dann rollt der Refresh einmal
    // durch alle Schalen), Refresh-Scheibe.
    _tickFernRing(playerPos) {
        const st = this.state;
        if (!this._fernRingGilt()) {
            if (st.fernRing) this._fernRingDispose();
            return;
        }
        if (!playerPos || !st.scene || typeof THREE === "undefined") return;
        const F = AnazhRealm.FERN_RING;
        let fr = st.fernRing;
        // der Sicht-Regler (chunkRingRadius) verschiebt die Schale-1-Kante → Neubau
        const targetRing = Math.max(1, Math.min(12, st.chunkRingRadius || 4));
        // eine Gelände-Form kam, ging oder rückte (Saat, Welt-Tausch) → ihre Schale um den Schlot neu (`_fernRingEnsure`)
        const formSchluessel = AnazhRealm._fernRingFormSchluessel(this._fernRingFormen(null));
        if (fr && (fr.builtRing !== targetRing || fr.formSchluessel !== formSchluessel)) {
            this._fernRingDispose();
            fr = null;
        }
        if (!fr) fr = this._fernRingEnsure(playerPos);
        if (!fr) return;
        const dx = playerPos.x - fr.anchorX;
        const dz = playerPos.z - fr.anchorZ;
        const R2 = F.reanchorDist * F.reanchorDist;
        // DER GEHALTENE HORIZONT (takt 14, `_stromHalt`): verlässt das Auge einen gehaltenen Ort, ruht sein Ring dort (aus der Szene,
        // mit allen Gedächtnissen), und ein zweiter entsteht am Auge; kehrt es zurück, tritt der Ruhende wieder ein und der zweite
        // geht — kein Neubau (Schau Markt → Nami → Markt: der Horizont 13 s, dann 9 s von vorn, 13 056 Punkte). Der erste Schnitt
        // ruhte nur einen Ring ohne Auftrag im Flug — am Sprung trug er stets einen (Akt 20:56: der Ring baute neu)
        const G = this._fernRingGehalten;
        if (
            dx * dx + dz * dz > R2 &&
            G &&
            G.builtRing === fr.builtRing &&
            G.formSchluessel === fr.formSchluessel &&
            (playerPos.x - G.anchorX) ** 2 + (playerPos.z - G.anchorZ) ** 2 <= R2
        ) {
            this._fernRingNetzeWeg(fr);
            this._fernRingGehalten = null;
            for (const m of G.meshes) if (m) st.scene.add(m);
            [G.maske.schluessel, st.fernRing, fr] = [null, G, G];
            G.maske.uZelle0.value.set(NaN, NaN); // die Maske des Gebauten gehört der Fern-Karte aller Ringe: sie lädt ganz neu
            // was beim Ruhen im Flug war, verwarf der Faden (`gen`): die Scheiben ab dem Cursor neu, jeder Punkt neu am Dach des Auges
            if (G.haltSchuld) {
                [G.flug, G.editFlug, G.auftrag, G.haltSchuld] = [0, 0, G.cursor, false];
                [G.einhaengen.length, G.nachEdit.length, G.dachFenster] = [0, 0, [Infinity, -Infinity]];
            }
        } else if (dx * dx + dz * dz > R2 && !G && this._stromGehalten(fr.anchorX, fr.anchorZ, F.reanchorDist)) {
            // (im Flug darf sein: Schnee- und Dach-Aufträge laufen an jedem Sprung des Auges — ihre Antworten verfallen am `gen`)
            fr.haltSchuld =
                !fr.stehtGanz || fr.flug + (fr.editFlug | 0) + fr.einhaengen.length + fr.nachEdit.length > 0;
            [fr.gen, fr.editGen] = [(fr.gen | 0) + 1, (fr.editGen | 0) + 1];
            for (const m of fr.meshes) if (m) st.scene.remove(m);
            [this._fernRingGehalten, st.fernRing] = [fr, null];
            fr = this._fernRingEnsure(playerPos);
            if (!fr) return;
            this._fernFormErben(fr, this._fernRingGehalten); // die Form um den Schlot füllt am Sprung nicht neu (A154)
        } else if (dx * dx + dz * dz > R2) {
            fr.anchorX = Math.round(playerPos.x / F.anchorQuant) * F.anchorQuant;
            fr.anchorZ = Math.round(playerPos.z / F.anchorQuant) * F.anchorQuant;
            fr.uAnker.value.set(fr.anchorX, fr.anchorZ);
            this._fernRingNeuBestellen(fr, true); // der Fern-Faden rechnet die Ring-Schalen am neuen Anker, die Form steht am Schlot
        }
        this._fernNeigungTakt(fr); // die Normale des Gesetzes für das Licht des Rings (ferne.K4)
        // Die Schalen leben auf Layer 0 (EIN Szene-Pass) — selbstheilend, falls ein Altstand sie verschob; ihr Wurf bleibt
        // ihr `castShadow` (die Wurf-Ebene, K72 `_wurfEbene`).
        for (const m of fr.meshes) {
            const soll = (1 | (m.layers.mask & (1 << AnazhRealm.SHADOW_TWIN_LAYER))) >>> 0;
            if (m.layers.mask !== soll) m.layers.mask = soll;
        }
        this._fernRingMaske(fr); // der Ring weicht dem Gebauten (`maskNode`)
        // DER HORIZONT AUS DEM FADEN (B2): der Ring bestellt seine Scheiben beim Fern-Faden und hängt die Antworten ein
        // (`_fernRingRefresh`) — Boot wie Re-Anker, EIN Weg; der Haupt-Faden rechnet kein Gesetz der Ferne.
        this._fernRingRefresh();
        // DAS EINE WASSER: kam oder ging das Fern-Wasser, legt der Ring seine nassen Punkte neu (`_fernRingWasserTiefe`).
        this._fernRingWasserNeu(fr);
        // DIE KOSTEN AN DER NAHT: die Dreiecke der Schale 0 folgen Maske und Lage (frei · Naht · getragen, `_fernRingTeilung`).
        this._fernRingTeilung(fr);
        // DER FELD-PASS (Ring-Besitz): die Ferne jenseits der Schalen — Ensure,
        // Re-Malen bei Anker-Wechsel, Kamera-Uniforms.
        this._tickFeldPass(fr);
        // DIE FERN-KRONE DES NAHEN BODENS: wechselt das Quadrat, bestellt sie ihre Karte beim Fern-Faden.
        this._fernKroneNahTakt();
        // DIE KAMM-KRONE (ferne.K3): der Wald trägt den Umriss der Ferne — je Anker bestellt beim Feld-Faden.
        this._kammKroneTakt(fr);
        // DIE WEITE DER KAMERA (A-Treppe platz1): die Klippe reicht bis zur fernsten Ecke, die der Ring zeichnet — seine Schalen
        // um den Anker, jede Form-Schale um ihren Schlot (`kameraWeite`), gemessen vom Auge. Bis 16.12. stand sie auf dem Rand
        // der Schalen (8,5 km vom Auge): der Vulkan aus 11 km fiel GANZ aus dem Bild, an seinen Flanken stand das Panorama als
        // Treppe. Der Ring besitzt diese Voraussetzung (EIN Ort); der Dispose stellt das alte far wieder her.
        if (fr.ready && st.camera) {
            const cam = st.camera;
            const riss = AnazhRealm.kameraWeiteRiss(cam.far, fr.kameraWeite);
            if (riss) this._bruchMelden(`KAMERA KÜRZER ALS DER RING (bild-sicht kameraWeiteRiss, platz1): ${riss}`);
            if (!Number.isFinite(this._fernRingCamFarAlt)) this._fernRingCamFarAlt = cam.far;
            const weit = AnazhRealm.kameraWeite(
                cam.position.x,
                cam.position.z,
                fr.anchorX,
                fr.anchorZ,
                fr.schalen,
                500
            );
            const soll = Math.max(this._fernRingCamFarAlt, weit);
            if (Math.abs(cam.far - soll) > 50) {
                cam.far = Math.ceil(soll);
                cam.updateProjectionMatrix();
            }
            fr.kameraWeite = cam.far;
        }
    }

    // Gehört der Horizont zu dieser Welt? Die EINE Frage für seinen Takt (`_tickFernRing`) und das erste Weltbild
    // (`_weltbildLuecken`, Term „horizont"): der Linsen-Hook `__anazhFernRing` (false: aus, true: auch headless), sonst
    // jede Welt mit Renderer — headless ruht der Ring.
    _fernRingGilt() {
        const hook = typeof window !== "undefined" ? window.__anazhFernRing : undefined;
        if (hook === false) return false;
        const r = this.state.renderer;
        return hook === true || !(r && r._isHeadlessNull);
    }

    // Welt-Wechsel/Restore/Hook-aus: Schalen + das eigene Material entsorgen
    // (der Tick baut die neue Welt lazy nach).
    _fernRingDispose() {
        this._feldPassDispose(); // der Pass ist Ring-Besitz — er fällt mit
        this._kammKroneDispose(); // die Kamm-Krone ebenso (ihr Anker ist der des Rings)
        this._fernMemoGen = (this._fernMemoGen | 0) + 1; // die Fern-Farben gehören der Welt, die den Ring trug (das Gedächtnis des Fern-Fadens)
        this._fernRingGehaltenGeht(); // der ruhende Ring eines gehaltenen Orts geht mit (`_stromHalt`)
        const fr = this.state.fernRing;
        if (!fr) return;
        this._horizontKarteLeeren(); // das Gitter der Horizont-Karte gehört der Welt, die den Ring trug
        this._fernNeigungLeeren(); // die Neigung ebenso
        this._fernRingNetzeWeg(fr);
        // die Kamera-Weitung zurücknehmen (die Klippe war der Ring-Besitz).
        if (Number.isFinite(this._fernRingCamFarAlt) && this.state.camera) {
            this.state.camera.far = this._fernRingCamFarAlt;
            this.state.camera.updateProjectionMatrix();
            this._fernRingCamFarAlt = null;
        }
        this.state.fernRing = null;
    }
    // die Netze eines Rings verlassen Szene und GPU: je gezeichnetes Mesh seine Geometrie (Schale 1, Schale 2, die zwei Teile der
    // Schale 0) und sein Stoff (die zwei Stoffe, frei und Naht, geteilt — ein zweites dispose ist ohne Hörer leer), dann die volle
    // Schale 0: der Träger der Attribute, die ihre zwei Teile teilen (sie zeichnet kein Mesh)
    _fernRingNetzeWeg(fr) {
        for (const m of fr.meshes || []) {
            if (!m) continue;
            if (this.state.scene) this.state.scene.remove(m);
            this._queueGeometryDispose(m.geometry);
            if (m.material && typeof m.material.dispose === "function") m.material.dispose();
        }
        if (fr.geos && fr.geos[0]) this._queueGeometryDispose(fr.geos[0]);
    }
    // der ruhende Ring eines gehaltenen Orts geht (sein Halt fiel, oder der Ring der Welt geht)
    _fernRingGehaltenGeht() {
        const G = this._fernRingGehalten;
        if (!G) return;
        this._fernRingGehalten = null;
        this._fernRingNetzeWeg(G);
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_bild_sicht]);

// ===== ATLAS · Bild/sicht — Außen-Konstanten =====
// FERN_RING (unten) — Fern-Kulisse aus dem EINEN Höhen-Gesetz (`_terrainMacroSurfaceY(x,z,false)`),
// 3 Ring-Schalen (3 Draw-Calls fix). `winkel`/`reihen` = Segment-Gitter je Schale (192×16: seit die Luft die
// Ferne nicht mehr verdeckt (V18.530), trägt der Ring den Blick — 96×10 zeigte aus 45 m Fächer-Facetten über
// 150–500 m tiefe Dreiecke); `schalen[i].aussen`
// = Außenradius (Schale 1 ab Voxel-Ring-Kante + `randPad`); `snap` = grobes Welt-Gitter je Schale
// (Vertex-XZ gerundet → Höhen schwimmen beim Re-Zentrieren nie); `saumDrop` = Tauchkante der
// innersten Reihe (im Gebauten zeichnet der Ring nicht: die Masken-Karte, `_fernRingMaske`); `wasserDrop` = Wasser-Klemme;
// `reanchorDist`/`anchorQuant` = Anker-Hysterese/
// -Quantisierung; `scheibe` = Punkte je Auftrag an den Fern-Faden (B2), `scheibenImFlug` = Aufträge zugleich.
// FELD_PASS — polares Höhen+Farb-Feld jenseits der letzten Schale: az×rad Texel bis rMaxM, gemalt
// vom Fern-Faden (Höhe und Fern-Farbe je Texel, B2), gemarcht vom Fullscreen-Fragment (nur Himmel-Pixel).
AnazhRealm.FELD_PASS = Object.freeze({ az: 192, rad: 48, rMaxM: 40000 });
// Die Höhe einer Spalte, die der Stand des Felds noch nicht trägt (`_feldPassMal`): tief unter jedem Strahl — das Panorama zeigt
// dort Himmel, bis sie kommt (endlich: die bilineare Lesung im Bake mischt sie mit dem Nachbarn, nie mit ∞).
AnazhRealm.KEIN_FELD = -1e6;
// So viele Stoffe nehmen je Bild die neue Umgebung (`_umgebungNeuBauen`): ein Programm baut im Bild, das es braucht (4496: 55
// Programme in einem Bild = 206 ms, ≈ 3,7 ms je Programm) — 4 je Bild halten den Tausch unter der Grenze des Selbst-Rückzugs (×2, 50 ms)
AnazhRealm.UMGEBUNG_JE_BILD = 4;
// FELD_PANO — Schattierungs-Persistenz: statt 96 Raymarch-Schritten je Himmel-Pixel je Frame marcht
// EIN Compute ins Polar-Panorama (Farbe + Treffer-DISTANZ; der Nebel bleibt live im Fragment →
// Tag/Nacht braucht keinen Re-Bake), das Fragment schlägt nur nach. Re-Bake nur bei Kamera-Drift;
// Elevation-Zeilen ballen quadratisch am Horizont, über hMax marcht niemand.
AnazhRealm.FELD_PANO = Object.freeze({
    az: 768, // Azimut-Spalten (4× feiner als das 192er-Feld — die Winkel-Auflösung des Blicks)
    elev: 160, // Elevation-Zeilen (quadratisch am Horizont geballt)
    elevMax: 0.35, // rad (~20°) — deckt den Blick vom Gipfel (camY 2800: Horizont-Terrain ≈ −19.3°)
    rebakeDist: 60, // m XZ-Drift bis zum Re-Bake (Parallaxe auf 8 km ≈ 0.4° — unter der Wahrnehmung)
    rebakeHoehe: 12, // m Y-Drift bis zum Re-Bake (Horizont-Verschiebung)
});
// die Elevation der Bake-Zeile ie (dieselbe Rechnung wie `_feldPanoWgsl`: quadratisch um die Kimm geballt)
AnazhRealm.feldPanoZeileE = (ie, elevMitte, elevMax = AnazhRealm.FELD_PANO.elevMax) => {
    const P = AnazhRealm.FELD_PANO;
    const s = ((ie + 0.5) / P.elev) * 2 - 1;
    return Math.sign(s) * s * s * elevMax + elevMitte;
};
// DER NERV DER KIMM (C3 platz7; Bowditch 2002 Tab. 22: Kimmtiefe acos(R/(R+h)) = 1,015 / 3,209 / 10,1° bei 1 / 10 / 100 km,
// Toleranz 0,1°): die höchste Kugel-Zeile des Bakes liegt unter, die Himmels-Zeile darüber über −acos(R/(R+h)). Reißt das, setzt
// ein Schreiber die Kugel des Bakes neben dem Gesetz (Täter: wer `_feldPanoWgsl` die Strecke zur Kugel anders rechnen lässt)
AnazhRealm.KIMM_TOL_RAD = (0.1 * Math.PI) / 180;
AnazhRealm.kimmHaelt = (eKugel, eHimmel, R, h) => {
    if (!(R > 0 && h > 0 && Number.isFinite(eKugel) && Number.isFinite(eHimmel))) return null;
    const kimm = -Math.acos(R / (R + h));
    const T = AnazhRealm.KIMM_TOL_RAD;
    if (eKugel <= kimm + T && eHimmel >= kimm - T) return null;
    const g = (x) => ((x * 180) / Math.PI).toFixed(3);
    return `Kugel bis ${g(eKugel)}°, Himmel ab ${g(eHimmel)}°, die Kimm liegt bei ${g(kimm)}° (h ${Math.round(h)} m, Toleranz 0,1°)`;
};
// DAS MEER IST EINE FLÄCHE (A154 platz7): der Strahl vom Auge hA über dem Meer trifft die Kugel R im Abstand
// t = (R+h)·k/(√(dir.y² − k) − dir.y), k = h(2R+h)/(R+h)² — dieselbe Rechnung wie `feldPanorama` und `meerT` des Feld-Passes; ohne
// Körper (R 0) die Ebene. `tolM` ist der Abstand, unter dem ein Treffer des Felds nass heißt, und die Schwelle des Nervs: das
// Fern-Wasser liegt 0,35 m (`FAR_WATER.drop`) unter dem Spiegel, eine zweite Höhe über 1 m ist ein eigener Horizont
// (eine Ebene statt der Kugel liegt aus 1 700 m Auge an der Kimm ≈ 390 m daneben — die zwei Höhen des Meers vor A154)
AnazhRealm.MEER_FLAECHE = Object.freeze({ tolM: 1 });
// DIE KARTE DER KUGEL (A208): 128 Azimute × 48 logarithmische Ringe von 20 km bis zum Gegenpunkt (Ring-Faktor ≈ 1,155,
// ≈ 1 s im Planet-Faden, 165 µs je Punkt `planetKugelPunkt`); r0 liegt im Feld (40 km), die Kugel beginnt also immer gelesen
AnazhRealm.KIMM_KARTE = Object.freeze({ az: 128, ringe: 48, r0M: 20000 });
// DER NERV DER KARTE (A208): jeder Texel trägt Farbe linear in [0, 1] (IEC 61966-2-1) und Meer genau 0 oder 1 — ein Texel
// daneben (NaN, Farbe roh 0–255, ein Mittel statt Land|Meer) meldet den ersten Ort; null = hält. Einmal je Karte, O(Texel)
AnazhRealm.kimmKarteRiss = (karte) => {
    for (let i = 0; i < karte.length; i += 4) {
        const r = karte[i], g = karte[i + 1], b = karte[i + 2], w = karte[i + 3]; // prettier-ignore
        if (!(r >= 0 && r <= 1 && g >= 0 && g <= 1 && b >= 0 && b <= 1) || (w !== 0 && w !== 1))
            return `Texel ${i >> 2}: rgb ${r}, ${g}, ${b} · Meer ${w} — Soll rgb in [0, 1], Meer 0|1`;
    }
    return null;
};
AnazhRealm.meerKugelT = (hA, dirY, R) => {
    if (!(hA > 0 && dirY < 0)) return 0;
    if (!(R > 0)) return hA / -dirY;
    const Rh = R + hA;
    const kK = (hA * (2 * R + hA)) / (Rh * Rh);
    const D = dirY * dirY - kK;
    return D >= 0 ? (Rh * kK) / (Math.sqrt(D) - dirY) : 0;
};
// DER NERV DER EINEN FLÄCHE (die Ratsche, O(1) je Bake an seinem Auge): der Treffer liegt auf der Kugel, |Abstand − R| ≤ tolM —
// reißt das, rechnet ein Schreiber das Meer als Ebene oder auf einer zweiten Kugel (Täter: wer `meerKugelT`, `meerT` im Feld-Pass
// oder `feldPanorama` die Strecke anders rechnen lässt)
AnazhRealm.meerFlaecheRiss = (hA, dirY, R, tVon = AnazhRealm.meerKugelT) => {
    const t = tVon(hA, dirY, R);
    if (!(R > 0 && hA > 0 && t > 0)) return null;
    const ab = Math.hypot(Math.sqrt(1 - dirY * dirY) * t, R + hA + dirY * t) - R;
    if (Math.abs(ab) <= AnazhRealm.MEER_FLAECHE.tolM) return null;
    return `Treffer ${(t / 1000).toFixed(2)} km fern liegt ${ab.toFixed(1)} m neben der Kugel (h ${Math.round(hA)} m, Schwelle ${AnazhRealm.MEER_FLAECHE.tolM} m)`; // prettier-ignore
};
// der Selbsttest beim Laden: gereizt (das Meer als Ebene, die alte Fläche des Fern-Wassers) feuert er, an der Kugel schweigt er
{
    const R = 6371000, h = 1700, y = Math.sin(-Math.acos(R / (R + h)) - 0.001); // prettier-ignore
    if (AnazhRealm.meerFlaecheRiss(h, y, R) || !AnazhRealm.meerFlaecheRiss(h, y, R, (hA, dirY) => hA / -dirY))
        throw new Error("MEER-NERV taub oder laut (bild-sicht meerFlaecheRiss): der Selbsttest fiel");
}
// DIE TRACER DES FLIESSENDEN WASSERS (C76; Keane & Adrian 1992: N_I ≥ 5 Partikel je Auswerte-Fenster → ≈ 80 % gültige Vektoren,
// ≥ 10 → 95 %; Fujita, Muste & Kruger 1998 LSPIV: Schaum und Späne tragen den Fluss im Bild): Schaumflocken sind die Gitterpunkte
// eines Wert-Rauschens der Frequenz `frequenz` (1/m) über der Schwelle `schwelle` — je m² frequenz² · (1 − schwelle); das Fenster
// `fensterM` ist 16 Bildpunkte des Auges 9 m über dem Bach (die LSPIV-Fenster der Praxis 0,5–1 m); `hell` ihr Weiß (0 … 1)
// Der Schaum steht nur, wo das Wasser BRICHT: die Flocke wächst mit der Steilheit des Spiegels von `bruchVon` bis `bruchAb` (|∇top|
// der Zellen-Tafel, wasser-zellen.js; das Weißwasser beginnt bei 1,2), darunter 0 — der ruhige Lauf trägt keine Flocke (die
// natürliche Saat ruhiger Läufe ist zu dünn zum Messen — Dinkel ≈ 10 % Saat-Dichte, Sharif 2022, U Twente; LSPIV misst draußen auf dem Schaum der Schnelle, Fujita 1998)
AnazhRealm.WASSER_TRACER = Object.freeze({
    frequenz: 6,
    schwelle: 0.65,
    fensterM: 0.9,
    hell: 0.6,
    bruchVon: 0.4,
    bruchAb: 1.2,
});
AnazhRealm.tracerJeFenster = (tr) => tr.frequenz * tr.frequenz * (1 - tr.schwelle) * tr.fensterM * tr.fensterM;
// DER NERV DER TRACER (die Ratsche, O(1) beim Bau des Wasser-Stoffs): unter N_I 5 je Fenster trägt die Fläche den Fluss nicht mehr
// ins Bild — der Riss nennt Wert und Schwelle (Täter: wer `WASSER_TRACER` oder die Flocken in _ensureHydroSurfaceMaterial setzt)
AnazhRealm.wasserTracerRiss = (tr) => {
    const n = AnazhRealm.tracerJeFenster(tr);
    return Number.isFinite(n) && n >= 5 && tr.hell > 0 && tr.bruchVon > 0 && tr.bruchVon < tr.bruchAb
        ? null
        : `NERV wasser-tracer: N_I ${Number(n).toFixed(2)} je ${tr.fensterM} m-Fenster (Schwelle 5, Keane & Adrian 1992), Weiß ${tr.hell}, Bruch ${tr.bruchVon} … ${tr.bruchAb} (über 0: der ruhige Lauf, Steilheit 0, trägt keine Flocke) — stamm/bild-sicht.js WASSER_TRACER`; // prettier-ignore
};
// der Selbsttest des Nervs beim Laden: gereizt (die alte Dichte 1,3 je m: N_I 0,4) feuert er, am Gesetz schweigt er
if (
    AnazhRealm.wasserTracerRiss(AnazhRealm.WASSER_TRACER) ||
    !AnazhRealm.wasserTracerRiss({ ...AnazhRealm.WASSER_TRACER, frequenz: 1.3 }) ||
    !AnazhRealm.wasserTracerRiss({ ...AnazhRealm.WASSER_TRACER, bruchVon: 0 })
)
    throw new Error("NERV wasser-tracer: der Selbsttest hält nicht (stamm/bild-sicht.js wasserTracerRiss)");
// DER GLANZ DER WINDSEE AUF DEM BACH (C76; Hasselmann et al. 1973, JONSWAP: fp = 3,5 · (g/U) · (gF/U²)^−0,33, λ = g/(2π·fp²)):
// die Fläche eines Bachs ist fetch-begrenzt — F 10–30 m, U 3–6 m/s geben λp 0,06–0,2 m; länger als ≈ 1,5 λp trägt das Spektrum
// kaum Energie. Der Glanz-Träger der Fluss-Normale (`glitzerLage` in _ensureHydroSurfaceMaterial) ist diese Welle, ihre Oberwelle
// × `ober`. Bis C76c trug er Meter-Oktaven (0,14 und 0,32 je m: λ 3–7 m) — der Mittagsglanz bei 210° / 9 m zog in Blöcken mit
// 2,6 m/s quer zum Strom, weil eine Meter-Welle zwischen zwei Lagen der Phase ihren Glanz um Meter versetzt.
AnazhRealm.windseeLambda = (fetchM, windMS, g = 9.81) => {
    const fp = 3.5 * (g / windMS) * Math.pow((g * fetchM) / (windMS * windMS), -0.33);
    return g / (2 * Math.PI * fp * fp);
};
AnazhRealm.WASSER_GLANZ = Object.freeze({ fetchM: 30, windMS: 6, ober: 2.3, band: Object.freeze([0.05, 0.5]) });
AnazhRealm.wasserGlanzLambda = (gl) => AnazhRealm.windseeLambda(gl.fetchM, gl.windMS);
// DER NERV DES GLANZES (die Ratsche, O(1) beim Bau des Wasser-Stoffs): liegt die Welle des Glanzes außerhalb des Bands der Windsee
// eines Bachs (0,05–0,5 m), trägt er wieder Meter-Blöcke (oder Rauschen unter dem Pixel) — der Riss nennt λ und das Band
// (Täter: wer `WASSER_GLANZ` oder `glitzerLage` in _ensureHydroSurfaceMaterial setzt)
AnazhRealm.wasserGlanzRiss = (gl) => {
    const l = AnazhRealm.wasserGlanzLambda(gl);
    return Number.isFinite(l) && l >= gl.band[0] && l <= gl.band[1]
        ? null
        : `NERV wasser-glanz: λ ${Number(l).toFixed(3)} m ausserhalb ${gl.band[0]}–${gl.band[1]} m (JONSWAP, Hasselmann 1973) — stamm/bild-sicht.js WASSER_GLANZ`;
};
// der Selbsttest: gereizt (Fetch 5 km, Wind 12 m/s: die See, λ ≈ 13 m) feuert er, am Bach schweigt er
if (
    AnazhRealm.wasserGlanzRiss(AnazhRealm.WASSER_GLANZ) ||
    !AnazhRealm.wasserGlanzRiss({ ...AnazhRealm.WASSER_GLANZ, fetchM: 5000, windMS: 12 })
)
    throw new Error("NERV wasser-glanz: der Selbsttest hält nicht (stamm/bild-sicht.js wasserGlanzRiss)");
// DER NERV DES UMRISSES (A-Treppe platz1; Max 1988: der Horizont je Azimut ist das Maximum des Höhenwinkels seines Profils —
// dieselbe Fläche, die der Marsch je Texel trifft): die oberste Treffer-Zeile einer Spalte liegt unter ihrem Umriss, die Zeile
// darüber über ihm — eine Zeile oder 0,1° (¼ Spalte) daneben ist der Schritt des Marschs; liegt mehr als jede zwanzigste Spalte
// weiter daneben, rechnen Umriss und Zeilen zwei Flächen (Täter: wer `umrissE` oder den Marsch in `_feldPanoWgsl` allein ändert)
AnazhRealm.PANO_UMRISS = Object.freeze({ tolRad: 0.00175, anteil: 0.05 });
AnazhRealm.panoUmrissRiss = (oben, umriss, elevMitte, elevMax) => {
    const eZ = AnazhRealm.feldPanoZeileE;
    const T = AnazhRealm.PANO_UMRISS;
    let n = 0, schief = 0, erst = -1, eO = 0, eU = 0; // prettier-ignore
    for (let ia = 0; ia < oben.length; ia++) {
        const ie = oben[ia];
        const h = umriss[ia];
        if (ie < 0 || !(h > -5)) continue;
        n++;
        const lo = eZ(Math.max(ie - 1, 0), elevMitte, elevMax) - T.tolRad;
        const hi = eZ(ie + 2, elevMitte, elevMax) + T.tolRad;
        if (h >= lo && h <= hi) continue;
        if (schief++ === 0) ((erst = ia), (eO = eZ(ie, elevMitte, elevMax)), (eU = h));
    }
    if (!(n > 0) || schief / n <= T.anteil) return null;
    const g = (x) => ((x * 180) / Math.PI).toFixed(3);
    return `${schief} von ${n} Spalten tragen den Umriss neben ihren Zeilen (Schwelle ${T.anteil * 100} %), erste Spalte ${erst}: Zeile ${g(eO)}°, Umriss ${g(eU)}°`;
};
// der Selbsttest: gereizt (der Umriss zwanzig Zeilen über der obersten Treffer-Zeile) feuert er, am Gesetz schweigt er
{
    const M = -0.02, X = 0.35, eZ = AnazhRealm.feldPanoZeileE, oben = new Int16Array(16).fill(100); // prettier-ignore
    const still = Float32Array.from(oben, (ie) => (eZ(ie, M, X) + eZ(ie + 1, M, X)) / 2);
    const laut = Float32Array.from(oben, (ie) => eZ(ie + 20, M, X));
    if (AnazhRealm.panoUmrissRiss(oben, still, M, X) || !AnazhRealm.panoUmrissRiss(oben, laut, M, X))
        throw new Error("UMRISS-NERV taub oder laut (bild-sicht panoUmrissRiss): der Selbsttest fiel");
}
// DIE WEITE DER KAMERA als reine Frage (A-Treppe platz1): die fernste Ecke, die der Ring zeichnet, vom Auge (cx, cz) aus —
// jede Schale des Rings um den Anker, jede Form-Schale um ihren Schlot — plus Marge (m). Ein Berg steht über der Kimm bis
// √(2Rh_Auge) + √(2Rh_Gipfel) (Bowditch, American Practical Navigator: d ≈ 3,57 km·√h[m]; Auge 1 400 m, Gipfel 2 600 m: 316 km)
// — jede gezeichnete Ecke diesseits davon gehört ins Bild, die Klippe schneidet nie, was die Luft noch zeigt.
AnazhRealm.kameraWeite = (cx, cz, ankerX, ankerZ, schalen, marge) => {
    let w = 0;
    for (const s of schalen) {
        const d = s.form ? Math.hypot(cx - s.ax, cz - s.az) : Math.hypot(cx - ankerX, cz - ankerZ);
        w = Math.max(w, d + s.aussen);
    }
    return w + marge;
};
// DER NERV DER WEITE: "" oder der Grund, warum die Klippe der Kamera kürzer steht, als der Ring sie zuletzt setzte — eine
// fremde Hand kürzte `camera.far` zwischen zwei Takten, die Ferne jenseits fiele still aus dem Bild
AnazhRealm.kameraWeiteRiss = (far, gesetzt) =>
    Number.isFinite(gesetzt) && far < gesetzt - 1
        ? `far ${Math.round(gesetzt)} m → ${Math.round(far)} m (Schwelle: die fernste Ecke des Rings, kameraWeite)`
        : "";
// DER NERV DES FELD-AUFTRAGS: "" oder der Grund, warum der Horizont der Ankunft nicht gemalt wird — ein Auftrag des Feld-Fadens
// ohne Antwort länger als die Frist der Ankunft (der Koordinator 16.12.: „Horizont gemalt nach Reise + Tausch ≤ 5 s“; RAIL,
// Google 2015: über 1 s verliert der Nutzer den Faden, 5 s ist das Fünffache)
AnazhRealm.FELD_AUFTRAG_FRIST_MS = 5000;
AnazhRealm.feldAuftragHaengt = (seitMs) =>
    seitMs > AnazhRealm.FELD_AUFTRAG_FRIST_MS
        ? `der Auftrag wartet ${Math.round(seitMs)} ms (Schwelle ${AnazhRealm.FELD_AUFTRAG_FRIST_MS} ms)`
        : "";
if (!AnazhRealm.feldAuftragHaengt(6000) || AnazhRealm.feldAuftragHaengt(800) || AnazhRealm.feldAuftragHaengt(NaN))
    throw new Error("FELD-AUFTRAG-NERV taub oder laut (bild-sicht feldAuftragHaengt): der Selbsttest fiel");
// der Selbsttest: der Vulkan B aus 11 km (Schlot 10 km vom Auge, rMax 7 949 m) braucht 18 449 m; gekürzt feuert der Nerv
{
    const w = AnazhRealm.kameraWeite(
        0,
        0,
        0,
        0,
        [{ aussen: 8000 }, { form: true, ax: -10000, az: 0, aussen: 7949 }],
        500
    );
    if (w !== 18449 || AnazhRealm.kameraWeiteRiss(w, w) || !AnazhRealm.kameraWeiteRiss(8500, w))
        throw new Error("WEITE-NERV taub oder laut (bild-sicht kameraWeiteRiss): der Selbsttest fiel");
}
// der Selbsttest des Nervs beim Laden: gereizt (die Kugel 0,5° über der Kimm) feuert er, an der exakten Kimm schweigt er
{
    const R = 6371000, h = 10000, k = -Math.acos(R / (R + h)), d = 0.0004; // prettier-ignore
    if (!AnazhRealm.kimmHaelt(k + 0.0087, k + 0.0091, R, h) || AnazhRealm.kimmHaelt(k - d, k + d, R, h))
        throw new Error("KIMM-NERV taub oder laut (bild-sicht kimmHaelt): der Selbsttest fiel");
}
// DAS BÜNDEL ÜBER DEM NETZ (GLIED Ankunft/Zeichnen; platz7 11.12., Schlange A31b): ein Bündel (three `BundleGroup`) spielt die
// Befehle ab, die es bei seiner letzten Version aufnahm, und jedes Netz darunter gehört dem NÄCHSTEN Bündel-Ahnen — auch durch
// Untergruppen (three r170 `_projectObject` reicht die Liste des Bündels an alle Kinder weiter). Wer die Zeichen-Wahrheit eines
// Netzes ändert (Stoff, Zählung, Instanzen), hebt die Version JEDES Bündels über ihm; bis hier hob die Hand an drei Orten nur
// den direkten Eltern — das Wasser in Untergruppen eines Regions-Bündels spielte nach dem heißen Neubau den entsorgten Stoff.
// Quelle: W3C 2024 WebGPU §GPURenderBundle — 0 änderbare Befehle nach finish(), ein neuer Stoff heißt neu aufzeichnen.
// rein, O(Tiefe): (Netz) → Zahl der gehobenen Bündel
AnazhRealm.buendelMarke = (o) => {
    let n = 0;
    for (let p = o ? o.parent : null; p; p = p.parent) if (p.isBundleGroup === true) ((p.needsUpdate = true), n++);
    return n;
};
// DER NERV DER MARKE (O(Tiefe), auf der Zahl, die die Marke ohnehin gibt): liegt das Netz unter einem Bündel und die Marke hob
// keines, spielt das Bündel weiter den alten Stoff → die Zeile des Risses | null
AnazhRealm.buendelStumm = (o, gehoben, wer) => {
    if (gehoben > 0) return null;
    for (let p = o ? o.parent : null; p; p = p.parent)
        if (p.isBundleGroup === true)
            return `NERV BÜNDEL STUMM: ${wer} änderte ein Netz unter dem Bündel ${(p.userData && p.userData.regionKey) || p.name || "?"} und hob 0 Versionen — das Bündel spielt den alten Stoff · Täter: stamm/bild-sicht.js AnazhRealm.buendelMarke (platz7)`; // prettier-ignore
    return null;
};
// der Selbsttest beim Laden: ein Netz in einer Untergruppe eines Bündels hebt dessen Version (die alte Hand: 0), der Nerv feuert
// gereizt (gehoben 0 unter einem Bündel) und schweigt ohne Bündel
{
    const b = { isBundleGroup: true, version: 0, parent: null, userData: { regionKey: "t" } };
    Object.defineProperty(b, "needsUpdate", { set(v) { if (v === true) b.version++; } }); // prettier-ignore
    const netz = { parent: { parent: b } };
    if (AnazhRealm.buendelMarke(netz) !== 1 || b.version !== 1 || !AnazhRealm.buendelStumm(netz, 0, "t"))
        throw new Error("BÜNDEL-NERV taub (bild-sicht buendelMarke): der Selbsttest fiel");
    if (AnazhRealm.buendelStumm({ parent: { parent: null } }, 0, "t") || AnazhRealm.buendelStumm(netz, 1, "t"))
        throw new Error("BÜNDEL-NERV laut (bild-sicht buendelStumm): der Selbsttest fiel");
}
// DER SPIEGEL DES GESETZES (D10, `_spiegelFeldTakt` · `_spiegelPass`): das Feld n × n Zellen à texel m um das Auge (Höhen
// RGBA-Halbfloat + Stoff RGBA8, je Gestalt eine von laubFarben Kronen-Farben; neu bei drift m), gebacken im Worker in
// Streifen von höchstens `zeilen` Zeilen; der Pass in 1/teil der Ausgabe, je Wasser-Pixel `schritte` Schritte: über der Höchsten eines Blocks von `block` × `block` Zellen ein Sprung an seinen Rand,
// darunter Lipschitz-Schritte von höchstens `fein` Zellen (mindestens `wachs` der Strecke), dann `halbierungen` vor der
// Sekante; das Laub im Licht seiner Tiefe unter dem Kronen-Dach (Beer-Lambert: e-Länge `laubTiefe` m, das Himmelslicht unter
// dem Dach `laubGrund`), die Krone im Feld um `kronenSaum` m gesäumt (die Zelle zählt, die ihr Laub berührt). Die Nachlese
// backt das Feld neu, wenn neue Kronen darin stehen (höchstens je nachleseMs; die Krone liest das Kronen-Buch, Beipack
// `__krone` des Foundry-Workers). Der Pass zahlt nur bei Änderung: das Auge weiter als `ruheM` m, der Blick weiter als `ruheRad`,
// Licht oder Luft um mehr als `ruheLicht` (`_spiegelPassWach`). ZUERST spiegelt das BILD (A1): der Strahl als Strecke im Schirm
// (bis `bildWeit` m) in `bildSchritte` Schritten gegen die Tiefe des Szenen-Passes, Treffer hinter der Fläche um
// weniger als ihre Dicke (`bildDicke`: Anteil des Abstands + m) über dem Wasser (höher als `bildUfer` m) und nie das Wasser
// selbst (vor der Szene ohne Wasser näher als `bildSchicht`: Anteil des Abstands + m), `bildHalb` Halbierungen,
// am Schirm-Rand (`bildRand`) blendet er in das Feld — das trägt nur den Strahl jenseits des Schirms; die Schritte liegen nach
// q^`bildDichte` (dicht am Wasser-Punkt: das Ufer an der Linie ist wenige Pixel hoch), im Stand rechnet er je `bildRuheMs` neu,
// frühestens nach `bildRuheBilder` Bildern (seltener als jedes 20. Bild: der Lauf im Stand trägt nie das p95).
// DER GLANZ (material.K4): jede Fläche spiegelt durch denselben Pass, deren Glanz (`_glanzKnoten`) über `glanzSchwelle` liegt —
// ganz bis zur Rauheit `glanzRauheit[0]`, nicht mehr ab `glanzRauheit[1]` (darüber trägt die Spitze den Spiegel nicht: Bronze
// 0,25 hat θ50 3,5°, Eisen 0,54 schon 11°: die Optik der Stoff-Zeile, `_defaultMaterials`); dieselbe Kurve wiegt den Spiegel im Stoff
// (`_spiegelUmgebung`).
AnazhRealm.SPIEGEL = Object.freeze({
    glanzRauheit: __weltLicht.GLANZ_RAUHEIT,
    glanzSchwelle: 0.02,
    bildSchritte: 48,
    bildDichte: 2,
    bildRuheMs: 500,
    bildRuheBilder: 24,
    bildUfer: 0.12,
    bildSchicht: [0.02, 0.05],
    teil: 4,
    bildWeit: 3000,
    bildDicke: [0.04, 0.5],
    bildHalb: 5,
    bildRand: 0.03,
    n: 384,
    texel: 2,
    drift: 60,
    zeilen: 16,
    block: 8,
    schritte: 96,
    wachs: 0.04,
    fein: 0.75,
    halbierungen: 4,
    laubTiefe: 3,
    laubGrund: 0.25,
    laubFarben: 256,
    kronenSaum: 1,
    nachleseMs: 4000,
    ruheM: 0.01,
    ruheRad: 0.0003,
    ruheLicht: 0.001,
});
// DIE WASSER-WELLE (der Hub des Hydro-Stoffs, `_ensureHydroSurfaceMaterial` liest sie): die Dünung der offenen See
// (drei Rausch-Oktaven je ±0,5, Gewichte `duenung`, × aWave ≤ 1) und das Kräuseln von See und Fluss ((Rausch + `oktave` ·
// Rausch − `mitte`) · `kraeusel` · Kräusel-Stärke ≤ `kraeuselDecke` — die Decke des Reglers `setLakeRipple`), die Dünung ×
// die Wind-Zeile des Gesetzes (w0 + w1 · Wind), das Kräuseln × seinen `treiber` (t0 · Strömungs-Anteil + t1 · Wind: der
// stille See kräuselt allein im Wind, A12). Der Hub hebt und senkt die Fläche im Shader um höchstens `_wasserHubM()`
// (4,42 m im Sturm; ohne den Wind rechnete er 2,76 m) — die Zellen-Hülle des Wasser-Satzes trägt ihn (vorher nur der
// Saum 2 m: am Bildrand fehlte ein gehobenes Viertel), das Wasser des Fern-Rings liegt darunter (`_fernRingWasserTiefe`).
// Die Fluss-Phase `phase` (s): eine advektierte Lage des Wasser-Bilds wandert höchstens phase × Strömung weit (4 s × 1,2 m/s
// = 4,8 m, eine halbe Kräusel-Welle), dann kehrt sie hinter der Blende der zweiten Lage zurück. Die Zahlen SIND das
// Wasser-Gesetz des Kerns (foundry-core WASSER_GESETZ.welle), fail-closed — kein Zahlen-Zwilling (K2).
AnazhRealm.WASSER_WELLE = (() => {
    const W = AnazhRealm.Gesetz("terrain:WASSER_GESETZ.welle");
    if (
        !W ||
        !Array.isArray(W.duenung) ||
        W.duenung.length !== 3 ||
        !Array.isArray(W.frequenz) ||
        W.frequenz.length !== 3 ||
        !W.frequenz.every(Number.isFinite) ||
        !Array.isArray(W.treiber) ||
        W.treiber.length !== 2 ||
        ![...W.duenung, ...W.treiber, W.oktave, W.mitte, W.kraeusel, W.kraeuselDecke, W.phase].every(Number.isFinite)
    )
        return AnazhRealm._kernPflichtBruch("terrain:WASSER_GESETZ.welle");
    return W;
})();
// DAS KRÄUSELN AUS DEM WIND (C61 platz6 11.12.; Cox & Munk 1954: Neigungs-Varianz σ² = 0,003 + 5,12·10⁻³ · U [m/s], der Anteil
// des Winds wächst linear in U; WMO Beaufort 0: unter 0,3 m/s „spiegelglatt“): die Kräusel-Stärke des stehenden Wassers (0 … 1,
// `uLakeRipple`) ist die Neigung des Winds σ ∝ √(U − U0) über der des Sturms (`WIND_FELD.sturmMS`) — eine Funktion von Wind und
// Ort, kein Regler (bis C61 hielt `setLakeRipple` 0,65 und konnte 0 nie setzen: `Number(v) || 0.06`)
AnazhRealm.KRAEUSEL_STILL_MS = 0.3;
AnazhRealm.kraeuselAusWind = (ms, sturmMS) => {
    const u0 = AnazhRealm.KRAEUSEL_STILL_MS;
    return Math.min(1, Math.sqrt(Math.max(0, ms - u0) / Math.max(1e-6, sturmMS - u0)));
};
// DER NERV DES KRÄUSELNS (die Ratsche, O(1) am Schreiber): unter U0 steht das Wasser still (0), sonst 0 < r ≤ 1 — reißt das, liest
// ein Schreiber einen anderen Wind als das Gesetz (Täter: wer `lakeRipple` neben `_wasserWindTakt` setzt)
AnazhRealm.kraeuselHaelt = (ms, r) =>
    Number.isFinite(r) && r >= 0 && r <= 1 && (ms < AnazhRealm.KRAEUSEL_STILL_MS ? r === 0 : r > 0);
