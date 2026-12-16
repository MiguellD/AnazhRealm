class AnazhRealm_stoff_karte {
    // ===== ATLAS · Stoff/karte — Der EINE Karten-Atlas · die Karte backt in der Welt, je Takt ein Hebungs-Ring · GPU-Ablage: deckungstreue Mips und der Saum der Art · die Blende der Stufen =====
    // Die EINE LOD-Uniform-Quelle, die JEDES Laub-Karten-Material liest: `uLodRef` (pro Frame aus
    // `state.lodRef` — dieselbe Zahl wie die CPU-`_lodPerceptionDistance`, live ohne Rebuild),
    // `uLodMaskOn` (0 → harte Kanten, A/B) und `uDitherT` (golden-ratio-Rotation pro Frame → zeitliche
    // Dither-Streuung). Lazy wie `windUniforms`; ohne TSL → null. `state.lodUniforms` gehört in die
    // audit:strict-Whitelist.
    _ensureLodUniforms() {
        const st = this.state;
        if (st.lodUniforms) return st.lodUniforms;
        const _T = THREE.TSL;
        const _ref = Number.isFinite(st.lodRef) && st.lodRef > 0 ? +st.lodRef : 14;
        // Crossfade-Band-Zahlen als LIVE-Uniforms, geseedet aus der EINEN Quelle `AnazhRealm.LOD_DISTANCES`
        // und pro Frame in `_loopRender` gespiegelt → ein Studio-Live-Ingest (`_foundryIngestRenderConfig`)
        // greift sofort in der Shader-Maske (kein eingefrorener Zweit-Satz).
        const _D = AnazhRealm.LOD_DISTANCES;
        this._stufenSchirm(); // die Schwellen aus dem Gesetz des Schirms, bevor die Masken sie säen
        const u = {
            uLodRef: _T.uniform(_ref),
            uLodMaskOn: _T.uniform(st.lodMaskOn === false ? 0 : 1),
            uDitherT: _T.uniform(0),
            // DER VERSATZ DES LAUBS (A3, `_laubVersatz`): xy die Phase der Deckungs-Probe dieses Frames — die Halton-Achsen 5
            // und 7 am Frame der Geschichte (`_zeitAufloesung`), je Pixel gedreht —, z die Weite in Eingangs-Pixeln
            // (LAUB_VERSATZ), ohne zeitliche Auflösung 0
            uLaubVersatz: _T.uniform(new THREE.Vector3(0, 0, 0)),
            // DIE OKTAVE DER LAUB-FARBE (K20, `_blattAtlasProbe`): die Welt BLATT_FARBE_OKTAVE, die Bühne der Karte 0
            uBlattOktave: _T.uniform(AnazhRealm.BLATT_FARBE_OKTAVE),
            uLodD0: _T.uniform(_D.thresh01),
            uLodD1: _T.uniform(_D.thresh12),
            uLodFade: _T.uniform(_D.fade),
            uLodFade0: _T.uniform(_D.fade0),
            // DIE WELT-UHR IN TAKTEN (`state.weltTakt`, je Bild gespiegelt): der Eintritt einer Karte blendet an ihr ein (`aEin`)
            uLodTakt: _T.uniform(0),
            // DAS AUGE: die Welt-Position der Haupt-Kamera, je Frame gespiegelt. Jede LOD-Maske misst von
            // HIER, nie von `cameraPosition` — die ist im Schattenpass die Kaskaden-Kamera (r184:
            // `renderer.render(scene, shadow.camera)`; bis V18.529 stand sie 200 m über der Box, heute über
            // dem höchsten Werfer): dort lagen nahe Bäume 145 m „weit", jenseits jeder Stufe, und die Maske
            // verwarf ihre Schatten-Fragmente alle.
            uLodAuge: _T.uniform(new THREE.Vector3()),
            // DER STRECK der Wahrnehmungs-Distanz (die Ankunft aus der Ferne `_ankunftsFerne`, je Frame gespiegelt; kein Regler,
            // lod.K5): jede Maske misst die Auge-Distanz × uLodPerf — dieselbe Distanz, nach der die CPU die Stufen legt.
            uLodPerf: _T.uniform(1),
            // DAS ZIEL DER DURCHSICHT (xyz) und ihr Radius (w), dazu das Auge, für das es gilt (`uKamAuge`: die
            // Stellung der Spieler-Kamera, nie die Kamera einer Sonde): `_kamZielSetzen` aus `_loopCamera`,
            // gelesen von `_kameraDurchsichtNode` (der Sicht-Strahl vom Auge zum Ziel).
            uKamZiel: _T.uniform(new THREE.Vector4(0, 0, 0, 0)),
            uKamAuge: _T.uniform(new THREE.Vector3()),
            // DIE NAH-KUGEL der Durchsicht um das Auge (Leben-Schau 2, 09.10.): ihr Radius je Stoff-Art — x Laub,
            // y Rinde, z Boden (die wiegende Nah-Streu) — `_kamZielSetzen`; −Saum heißt: nichts fällt.
            uKamNah: _T.uniform(
                new THREE.Vector3(
                    -AnazhRealm.KAMERA_DURCHSICHT.saumM,
                    -AnazhRealm.KAMERA_DURCHSICHT.saumM,
                    -AnazhRealm.KAMERA_DURCHSICHT.saumM
                )
            ),
        };
        // UNIFORM-HEIMAT: der geteilte LOD-Satz reist als EIN renderGroup-Buffer.
        this._uniformHeimatTeilen(u);
        st.lodUniforms = u;
        return u;
    }

    // DER URSPRUNG DER INSTANZ — das Maß der Blende (Studio foundry-core `_iw = instanceMatrix[3].xz`, `_cd =
    // length(cameraPosition.xz − _iw)`): die Welt-XZ der Achse der gezeichneten Instanz, im Vertex-Takt aus der EINEN Naht
    // (`_weltNaht`: Objekt × Instanz-Matrix; ohne Instanzen der Ursprung des Objekts, eine InstancedMesh ohne Matrix bricht
    // laut). Die Blende misst je INSTANZ, wie die CPU ihre Stufen legt (`_lodPerceptionDistance` am Eintrag): je Fragment
    // gemessen löste sich die ferne Krone eines nahen Baums auf, und die Stufen-Wahl musste dafür die zweite Stufe
    // zeichnen (1110-11: die Birke in 5 m stand doppelt, 0,6–2,7 ms GPU an der Mess-Wiese).
    _instanzMitteNode(T) {
        if (this._instanzMitteKnoten) return this._instanzMitteKnoten;
        if (!T.varying) {
            const text = "URSPRUNG DER INSTANZ: r184 varying fehlt (Vendor-Drift)";
            this.log(text, "ERROR");
            throw new Error(text);
        }
        this._instanzMitteKnoten = T.varying(this._weltNaht(T).anker.xz, "vInstanzMitte");
        return this._instanzMitteKnoten;
    }

    // DER ABSTAND DER BLENDE IN 3D (wuchs5): der waagrechte Abstand `dxz` (ein Knoten) mit der Höhe des Auges der Stufen über
    // dem höchsten Grund des Rings (`stufeHoehe`, `_stufeAugeTakt`) — die Rechnung des Kerns (`LOD_AUGE.abstand`) als Knoten, wie
    // die CPU sie liest (`_stufeAbstand`) und die Wahl der GPU (`lage.hoehe`). Bis hier blendete jede Maske in XZ: aus 340 m Höhe
    // stand ein Strauch unter dem Auge an seiner L0.
    _blendeAbstand(T, dxz) {
        const U = this._ensureAtmoUniforms();
        if (!U || !U.stufeHoehe)
            throw this._blendeBruch("die Höhe des Auges der Stufen (atmoUniforms.stufeHoehe) fehlt");
        return T.vec2(dxz, U.stufeHoehe).length();
    }

    // DER BRUCH DER BLENDE (1110-11 Nachtrag): fehlt der Blende ein Glied (ein Uniform des LOD-Satzes, ein TSL-Knoten, die
    // Distanz der Karte, der Kanal des Stoffs), bricht der Bau des Stoffs LAUT beim Namen. Bis hierher gab die Blende still
    // null zurück (ihr catch legte den Fehler in eine Fenster-Variable, die niemand las), und jeder Aufrufer zeichnete weiter:
    // der Baum-Stoff ohne Maske (L0 und Band-L1 deckungsgleich voll, die Instanz-Wahl ohne Fenster), die Karte ohne
    // Ausblendung, die Blatt-Karte ohne Stufen-Blende — gate:foundry-crossfade (9) DIE LAUTE BLENDE.
    _blendeBruch(was) {
        const e = this._stoffBruch("BLENDE: " + was + " — kein Stoff zeichnet ohne seine Maske");
        e.blende = true;
        return e;
    }

    // DAS RAUSCHEN DER BLENDE: Interleaved-Gradient-Noise, BYTE-GENAU __phytoCore.lodDitherIGN (52.9829189 · 0.06711056 ·
    // 0.00583715; foundry-core.js Z.212), zeitlich über uDitherT — EIN Knoten-Bauer für die Durchsicht, das Laub-Band und den
    // Ring der Karte (lod.K3). `versatz` n schiebt das Raster um n · 5,588 px (die Ring-Wahl, unkorreliert mit der Blende).
    // IN DER KASKADE STEHT DIE BLENDE AN DER WELT (schatten.K2): der Schatten-Pass liest die Blende über colorNode.a (Lehre 26) —
    // mit der Rotation je Bild (`uDitherT`, `_loopRender`) und dem Pixel der Karte als Schlüssel trug JEDER Kaskaden-Render eines
    // überblendenden Werfers (Stufen-Band, Ring der Karte) ein anderes Loch-Muster, und jede Neulage der Box (die nahe Kaskade beim
    // Gehen 6–22 Mal in 2 s) schob es gegen die Welt: der Boden unter dem Werfer flackerte in ruhender
    // Welt. In der Kaskade (orthographisch, m[3][3] = 1 — dieselbe Weiche wie `_laubVersatz`) dreht sie nicht, und ihr Schlüssel
    // ist der Index des Welt-Rasters der Kaskade (Spalte + Ursprung, Ursprung − Zeile; `_kaskadeFit` legt den Ursprung,
    // `_blendeRaster` reicht ihn je Pass), modulo `BLENDE_RASTER`: dasselbe Texel der Welt trägt in jedem Render dieselbe Schwelle.
    _ditherIGN(T, versatz) {
        const fc0 = versatz ? T.screenCoordinate.add(T.vec2(versatz * 5.588238)) : T.screenCoordinate;
        const P = AnazhRealm.BLENDE_RASTER;
        const R = this._blendeRaster();
        const welt = T.vec2(T.floor(fc0.x).add(R.x), R.y.add(16 * P).sub(T.floor(fc0.y)))
            .mod(P)
            .add(0.5);
        const kaskade = T.cameraProjectionMatrix.element(3).w.greaterThan(0.5);
        const fc = kaskade.select(welt, fc0);
        return T.fract(
            T.float(52.9829189)
                .mul(T.fract(fc.x.mul(0.06711056).add(fc.y.mul(0.00583715))))
                .add(kaskade.select(T.float(0), this._ensureLodUniforms().uDitherT))
        );
    }

    // DER URSPRUNG DES WELT-RASTERS je Pass (`_ditherIGN`): EINE Uniform der Render-Gruppe, gestellt je Render aus der Kamera des
    // Passes — eine Kaskade reicht den Ursprung ihrer Box (`_kaskadeFit`, `raster`), jede andere Kamera 0.
    _blendeRaster() {
        if (this._blendeRasterU) return this._blendeRasterU;
        const T = THREE.TSL;
        const v = new THREE.Vector2();
        this._blendeRasterU = T.uniform(v)
            .setGroup(T.renderGroup)
            .onRenderUpdate((frame) => {
                const csm = this.state.csmNode;
                const k = frame && frame.camera ? this._schattenKameraIndex(frame.camera) : -1;
                const f = k >= 0 && csm && csm._anazhFit ? csm._anazhFit[k] : null;
                return f && f.raster ? v.set(f.raster[0], f.raster[1]) : v.set(0, 0);
            });
        return this._blendeRasterU;
    }

    // Studio-Dither-Blende als TSL-Knoten = `__phytoCore.lodCrossfadeMask` symbolisch — jede Formel MUSS
    // ihr entsprechen (Linse `gate:foundry-crossfade`); Zahlen aus uLodD0/uLodD1/uLodFade/uLodFade0 +
    // `_ensureLodUniforms`. opts.impostor → fin-Einblendung (lod=2) aus opts.distNode × Wahrnehmungs-k;
    // sonst 3D-Stufen über aLodLevel (1 = L0 · 2 = L1 · 0 = ungemaskt) + aH0/aH0L; opts.foliage = Laub
    // vs. Rinde. Rückgabe: keep-Knoten (1 = behalten → der Aufrufer faltet ihn in die Alpha) oder null.
    _lodCrossfadeMaskNode(T, opts) {
        try {
            const _lu = this._ensureLodUniforms();
            if (!T || !_lu)
                throw this._blendeBruch(!T ? "TSL fehlt" : "der LOD-Uniform-Satz fehlt (_ensureLodUniforms)");
            const _fehlt = [
                "uLodRef",
                "uLodMaskOn",
                "uDitherT",
                "uLodD0",
                "uLodD1",
                "uLodFade",
                "uLodFade0",
                "uLodPerf",
            ]
                .filter((k) => !_lu[k])
                .concat(
                    ["float", "fract", "screenCoordinate", "cameraProjectionMatrix", "step", "mix"]
                        .filter((k) => !T[k])
                        .map((k) => "TSL." + k)
                );
            if (_fehlt.length) throw this._blendeBruch("es fehlt " + _fehlt.join(" · "));
            // W5.4 (Schritt 3) — die Band-Zahlen als LIVE-Uniforms (Quelle LOD_DISTANCES via
            // `_ensureLodUniforms`-Seed + `_loopRender`-Spiegel): Rampen-Kanten als Knoten-Mathe.
            const _edge1 = _lu.uLodD1.sub(_lu.uLodFade); // D1 − FADE
            const _edge0 = _lu.uLodD0.sub(_lu.uLodFade0); // D0 − FADE0
            const _fadeW = _lu.uLodFade.max(T.float(1e-3));
            const _fadeW0 = _lu.uLodFade0.max(T.float(1e-3));
            // _dh — das EINE Rauschen der Blende (`_ditherIGN`, BYTE-GENAU __phytoCore.lodDitherIGN; in der Kaskade am
            // Welt-Raster, schatten.K2) — bis w5-kontakt stand hier sein Zwilling mit dem Pixel der Karte und der Rotation.
            const _dh = this._ditherIGN(T, 0);
            if (opts && opts.impostor === true) {
                // __phytoCore.lodCrossfadeMask lod=2: keep = max(min(2·f1,1), vOcc) ≥ dh — die Verdeckung reist als
                // Instanz-Attribut (verdeckt-demotierte Bäume blenden VOLL; Default 0 = altes Verhalten).
                // die Distanz der Karte in 3D (`_blendeAbstand`, wuchs5): ihr waagrechter Abstand mit der Höhe des Auges über dem Ring
                if (!opts.distNode) throw this._blendeBruch("die Karte reicht keine Distanz (opts.distNode)");
                const _dist = this._blendeAbstand(T, opts.distNode);
                let _vCD = _dist.mul(_lu.uLodPerf); // derselbe Streck wie die CPU (`_lodPerceptionDistance`)
                if (opts.visHeightNode) {
                    // × min(uLodRef/Sichthöhe, 1) AUF die gestreckte Distanz — bis 04.10. ersetzte dieser Zweig sie
                    // durch die rohe: unter Last (Perf ×1,3) blendete die L1 nach der gestreckten Distanz aus, das
                    // Billboard ohne Streck ein, bei 20 m stand der Baum zu 50 % durchsichtig.
                    const _k = _lu.uLodRef.div(opts.visHeightNode.max(T.float(1e-3))).min(T.float(1.0));
                    _vCD = _vCD.mul(_k);
                }
                const _f1i = _vCD.sub(_edge1).div(_fadeW).clamp(0.0, 1.0);
                const _occl = opts.occlNode || null; // die Verdeckung der Karte (aKarte.w < 0)
                const _fin = _f1i.mul(2.0).min(T.float(1.0));
                const _keepFin = T.step(_dh, _occl ? _fin.max(_occl) : _fin);
                return T.mix(T.float(1.0), _keepFin, _lu.uLodMaskOn);
            }
            // 3D-Stufen (Stufe L0/L1) — die Stempel-Attribute + die SSE-Distanzen, gemessen vom AUGE (`uLodAuge`):
            // so maskiert der Schattenpass jede Stufe, wie das Auge sie sieht — jede Stufe wirft genau dort, wo sie
            // gezeichnet wird.
            const _auge = _lu.uLodAuge;
            if (!T.attribute || !_auge || !T.length || !T.vec2)
                throw this._blendeBruch("die 3D-Stufen-Maske: TSL.attribute · uLodAuge · TSL.length · TSL.vec2 fehlen");
            const _aLod = T.attribute("aLodLevel", "float");
            // die Instanz-Größen über den EINEN Leser (`_senkenKnoten().attribut`: in der Wahl am Index der Liste)
            const _aH0 = AnazhRealm._senkenKnoten().attribut("aH0", "float");
            const _aH0L = AnazhRealm._senkenKnoten().attribut("aH0L", "float");
            // × uLodPerf: dieselbe Wahrnehmungs-Distanz, nach der die CPU die Stufen legt (`_lodPerceptionDistance`) — vom Auge zum
            // URSPRUNG der Instanz (`_instanzMitteNode`), wie das Studio und die CPU, nie zum Fragment.
            const _mitte = this._instanzMitteNode(T);
            // in 3D (`_blendeAbstand`, wuchs5): dasselbe Maß, an dem die CPU die Stufe wählt (`_stufeAbstand`)
            const _cd = this._blendeAbstand(T, T.length(T.vec2(_auge.x.sub(_mitte.x), _auge.z.sub(_mitte.y)))).mul(
                _lu.uLodPerf
            );
            const _lk = _lu.uLodRef.div(_aH0.max(T.float(1e-3))).min(T.float(1.0));
            // |aH0L|: das Vorzeichen trägt den HALT (`_lodSlotStamp`), der Betrag die Blatt-Sichthöhe
            const _lkL = _lu.uLodRef.div(_aH0L.abs().max(T.float(1e-3))).min(T.float(1.0));
            const _dS = _cd.mul(_lk); // vLodD (Skelett-Metrik)
            const _dL = _cd.mul(_lkL); // vLodDL (Blatt-Metrik)
            // __phytoCore.lodCrossfadeMask: f1/f0/f1o — dieselben Rampen, symbolisch.
            const _f1 = _dS.sub(_edge1).div(_fadeW).clamp(0.0, 1.0);
            const _f0 = _dL.sub(_edge0).div(_fadeW0).clamp(0.0, 1.0);
            const _f1o = _f1.mul(2.0).sub(1.0).clamp(0.0, 1.0);
            const _foliage = !!(opts && opts.foliage);
            // keep Stufe L0 (lod=0): Laub keep = clamp(2f0−1) < dh · Rinde keep = f0 < dh.
            const _keep0 = _foliage ? T.step(_f0.mul(2.0).sub(1.0).clamp(0.0, 1.0), _dh) : T.step(_f0, _dh);
            // keep Stufe L1 (lod=1): (Laub min(2f0,1) ≥ dh · Rinde f0 ≥ dh) UND f1o < dh. Die einzige Nah-Stufe einer
            // Art ohne L0 (aLodLevel 3) blendet nie ein, nur zum Billboard aus: keep = f1o < dh.
            const _fadeIn = _foliage ? T.step(_dh, _f0.mul(2.0).min(T.float(1.0))) : T.step(_dh, _f0);
            const _keep1 = _fadeIn.max(T.step(T.float(2.5), _aLod)).mul(T.step(_f1o, _dh));
            // Stufen-Wahl per aLodLevel (1 → keep0 · 2 → keep1) + das vLod>0.5-Gate (0 → ungemaskt).
            // DER HALT (K36): aH0L < 0 — die Stufe steht ohne ihren Partner und weicht keinem Nichts, sie zeichnet voll.
            const _halt = T.float(1.0).sub(T.step(T.float(0.0), _aH0L));
            const _stageKeep = T.mix(_keep0, _keep1, T.step(T.float(1.5), _aLod)).max(_halt);
            const _masked = T.step(T.float(0.5), _aLod);
            const _keep = T.mix(T.float(1.0), _stageKeep, _masked);
            return T.mix(T.float(1.0), _keep, _lu.uLodMaskOn);
        } catch (_e) {
            throw _e && _e.blende === true
                ? _e
                : this._blendeBruch("der Bau der Maske scheiterte: " + ((_e && _e.message) || _e));
        }
    }

    // DER EINE KARTEN-ATLAS (W6): jede Impostor-Karte — Foundry-Art × Gestalt [× ov], gestreut und gesetzt — ist EINE
    // Schicht einer Array-Textur (Albedo, Normale, Sonnen-Sicht), ihre HEBUNGS-RINGE (lod.K3, phyto-core `karteRinge`) als
    // Bänder untereinander, je Ring V Peilungen, wie der Welt-Renderer sie zeichnet (Zeile 0 oben; der Ring 0° in voller
    // Zelle, jeder andere in ¼ der Zellfläche, zwei Ansichten je Zeile). EIN Material, EIN Einheits-Quad, EINE globale Instanz-Gruppe
    // (`IMPOSTOR_ATLAS_GRUPPE`); Schicht, Rahmen und Sichthöhe reisen je Instanz (aKarte — `_lodSlotStamp`). DIE KARTE BACKT
    // IN DER WELT (S2, `_karteWeltBacken`): der Welt-Renderer zeichnet die L1-Gestalt, die GPU zieht die deckungstreuen Mips
    // nach dem Karten-Gesetz und kodiert sie (`_karteAblage`) — kein Bäcker-Faden, kein zweiter Renderer; die BC-Bytes reisen
    // EINMAL zurück auf die Platte der Schale, der Zweit-Boot legt sie, ohne zu backen (pipeline.K4 Stufe 2). Das FORMAT ist eine Stufe desselben Pfads: mit dem WebGPU-Feature texture-compression-bc BC1-sRGB-
    // Albedo + BC5-Normale auf 1/normalTeiler + rgba8-Sonnen-Sicht auf 1/lichtTeiler (CompressedArrayTexture, ~0,55 MiB je
    // Schicht), ohne es (WebGL2, WebGPU ohne BC) zeichnet die Karte direkt in die Schicht eines rgba8-Array-Ziels, die GPU
    // zieht die Mips (2,8 MiB je Schicht; `_impostorAtlasTexturen` meldet es EINMAL laut). Befund V18.528: je Karte zwei
    // CanvasTextures, ein Material, eine Gruppe und ein Programm — 31 MB, ~90 Pipelines.
    _impostorAtlas() {
        if (this._kartenAtlas !== undefined) return this._kartenAtlas;
        this._kartenAtlas = {
            fmt: null, // "bc" | "rgba8" — beim ersten Textur-Bau aus dem Renderer
            cw: 0,
            ch: 0,
            V: 0, // die Peilungen je Ring
            ringe: null, // __phytoCore.karteRinge: die Hebungs-Ringe der Schicht (Hebung, Teiler, erste Zeile, Höhe)
            offen: null, // die halb gebackene Karte {z, B, r: ihr nächster Ring}: ihr gehört die Bühne bis zum letzten Ring
            nt: 0,
            masse: null, // __phytoCore.karteMasse der Schicht
            cap: 0, // Schichten der Texturen
            n: 0, // vergebene Schichten
            map: null,
            nmap: null,
            lmap: null, // die Sonnen-Sicht der Krone (A7-Term): der Anteil des Richtlichts, den die eigene Krone durchlässt
            tmap: null, // die Tiefe je Texel (BC4, w4-laub-karte, phyto-core `karteTiefe`); rgba8: sie reist in nmap.w
            mapNode: null, // die Basis-Texturknoten: ein Wachsen tauscht nur ihren Wert
            nmapNode: null,
            lmapNode: null,
            tmapNode: null,
            zellen: new Map(), // "fimp:<art>|<gestalt>[|ov:…]" → Zelle
            quad: null,
            mat: null,
        };
        return this._kartenAtlas;
    }

    // Das Schicht-Format: "bc" mit WebGPU und dem Feature texture-compression-bc (die GPU kodiert, `_karteAblage`), sonst
    // "rgba8" (die Karte zeichnet direkt in ihre Schicht).
    _impostorAtlasFormat() {
        const r = this.state && this.state.renderer;
        const dev =
            r && !r._isHeadlessNull && r.backend && r.backend.isWebGPUBackend === true ? r.backend.device : null;
        return dev && dev.features && dev.features.has("texture-compression-bc") ? "bc" : "rgba8";
    }

    // Die Texturen des Atlas für mindestens `bedarf` Schichten (in Schritten `KARTEN_ATLAS_SCHRITT`: das Verdoppeln hielt an
    // der Mess-Wiese 32 Schichten für 18 Karten — +4 MB VRAM, als die Solitäre ihre Karte bekamen). Das Wachsen geschieht IN den
    // Texturen: ein neues Bild, needsUpdate — die neue GPU-Form legt der EINE Abschied an (`_texturAbschied`: die alte fällt
    // nach dem Submit, jedes Bündel nimmt neu auf), und die GPU kopiert die gebackenen Schichten in die neue Form
    // (`_karteWachsen`, keine Karte backt neu). Knoten, Programm-Vorlage und jedes Render-Objekt binden so immer DIESELBE
    // Textur (ein Tausch ließ die Textur des Programm-Baus wieder aufsteigen).
    _impostorAtlasTexturen(at, bedarf) {
        if (!at) return null;
        // Das Karten-Gesetz ist KERN-PFLICHT: fehlt es (ein altes phyto-core im Cache), bricht es laut — nie eine Welt,
        // die still für immer ohne Karte zeichnet.
        const core = typeof globalThis !== "undefined" ? globalThis.__phytoCore : null;
        if (
            !core ||
            typeof core.karteMasse !== "function" ||
            typeof core.karteRinge !== "function" ||
            typeof core.karteSaumRinge !== "function" ||
            typeof core.karteTiefe !== "function" ||
            typeof core.karteTiefeVersatz !== "function" ||
            !core.KARTEN_GESETZ ||
            !core.KARTEN_GESETZ.lichtTeiler ||
            !core.KARTEN_GESETZ.saumGestalt ||
            !core.KARTEN_GESETZ.saumEigen ||
            !core.KARTEN_GESETZ.saumTensor
        )
            return AnazhRealm._kernPflichtBruch(
                "phyto:karteMasse/karteRinge/karteSaumRinge/karteTiefe/KARTEN_GESETZ.lichtTeiler/saumGestalt/saumEigen/saumTensor"
            );
        const soll = Math.max(bedarf || 0, at.n, 1);
        if (at.map && at.cap >= soll) return at;
        if (!at.masse) {
            // Zell-Maße aus der EINEN Quelle (foundry-core PORTAL_RENDER_CONFIG.impostor, live über das Buch) und das
            // Karten-Gesetz (phyto-core): Zell-Maße, Blickwinkel, Normal- und Licht-Teiler.
            const ic = (AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.impostor) || null;
            if (!ic || !(ic.views > 0 && ic.cellW > 0 && ic.cellH > 0)) return null; // das Buch fehlt noch
            at.V = ic.views;
            // die Zelle am Blick (`_karteZelle`): das Maß des Buchs × die Oktave, die am Übergang ein Texel je Pixel trägt
            [at.cw, at.ch] = this._karteZelle(ic);
            // DIE HEBUNGS-RINGE (lod.K3): die Tafel des Karten-Gesetzes aus dem Rezept — höchstens vier (der Rechner der
            // Ablage trägt sie in einem vec4); ein Maß-Bruch bricht laut, nie eine Karte, die still nur waagrecht sieht
            at.ringe = core.karteRinge(ic.views, at.cw, at.ch, ic.hebungen, ic.ringTeiler);
            if (!at.ringe || at.ringe.ringe.length > 4)
                return AnazhRealm._kernPflichtBruch("terrain:PORTAL_RENDER_CONFIG.impostor.hebungen/ringTeiler");
            at.nt = core.KARTEN_GESETZ.normalTeiler;
            const gewaehlt = !at.fmt;
            if (gewaehlt) at.fmt = this._impostorAtlasFormat();
            at.masse = core.karteMasse(at.cw, at.ch, at.V, at.nt, at.fmt, at.ringe);
            const r = this.state.renderer;
            // die Schicht in beiden Formaten aus dem Maß (der Zensus `_impostorCensus` rechnet dasselbe)
            if (gewaehlt && at.fmt !== "bc" && r && !r._isHeadlessNull) {
                const B = core.karteMasse(at.cw, at.ch, at.V, at.nt, "bc", at.ringe);
                const mib = (b) => (b / 1048576).toFixed(2).replace(".", ",");
                this.log(
                    `KARTE OHNE BC (${r.backend && r.backend.isWebGPUBackend ? "WebGPU ohne texture-compression-bc" : "WebGL2"}): ` +
                        `die Karte zeichnet unkomprimiert in ihr rgba8-Ziel (${mib(at.masse.w * at.masse.h * 16)} MiB je Schicht statt ` +
                        `${mib(B.aBytes + B.nBytes + B.lBytes + B.tBytes)})`,
                    "WARN"
                );
            }
        }
        const S = AnazhRealm.KARTEN_ATLAS_SCHRITT;
        const decke = this._karteDecke(at);
        let cap = Math.max(8, at.cap || 0);
        while (cap < soll) cap += S;
        cap = Math.min(cap, Math.max(decke, soll)); // nie über die Decke des Geräts (`soll` ≤ Decke hält `_karteSchichtNimm`)
        const M = at.masse;
        const T = THREE;
        const da = !!at.map;
        if (at.fmt === "bc") {
            const alt = da ? this._karteGpuTexturen(at) : null;
            // Die Schichten füllt NUR die GPU (`_karteAblage`, `_karteWachsen`): kein CPU-Byte, keine Null-Ladung. r184 legt
            // eine Textur mit version 0 als die geteilte 1×1-Vorgabe an (`createDefaultTexture`) — in sie passt keine Ablage,
            // die Schicht blieb leer. Darum steht die Form ab dem Bau (needsUpdate) und lädt nichts (dataReady false; WebGPU
            // nullt jede neue Textur).
            if (!da) {
                // Die Namen tragen den Erzeuger (die Band-Linse zählt je Name); Stufen und Bild setzt `_karteFormen` (unten)
                at.map = new THREE.CompressedArrayTexture([], 1, 1, 1, T.RGBA_S3TC_DXT1_Format);
                at.map.name = "karte-albedo:atlas";
                at.map.colorSpace = T.SRGBColorSpace;
                at.nmap = new THREE.CompressedArrayTexture([], 1, 1, 1, T.RED_GREEN_RGTC2_Format);
                at.nmap.name = "karte-normal:atlas";
                at.lmap = new THREE.DataArrayTexture(null, 1, 1, 1);
                at.lmap.name = "karte-licht:atlas";
                at.lmap.format = T.RGBAFormat; // die Sonnen-Sicht: die vier Beiwerte ihres linearen Felds (w14-nadel-licht)
                // die Tiefe je Texel (w4-laub-karte, phyto-core `karteTiefe`): BC4 im Maß und mit der Kette der Normale
                at.tmap = new THREE.CompressedArrayTexture([], 1, 1, 1, T.RED_RGTC1_Format);
                at.tmap.name = "karte-tiefe:atlas";
            }
            this._karteFormen(at, cap); // die EINE Form: Bau, Wachsen und der Faden der Zelle
            for (const t of [at.map, at.nmap, at.lmap, at.tmap]) {
                t.generateMipmaps = false;
                t.minFilter = t === at.lmap ? T.LinearFilter : T.LinearMipmapLinearFilter;
                t.magFilter = T.LinearFilter;
                t.wrapS = T.ClampToEdgeWrapping;
                t.wrapT = T.ClampToEdgeWrapping;
                t.anisotropy = t === at.lmap ? 1 : 4;
                t.source.dataReady = false;
                t.needsUpdate = true; // die Form steht; gewachsen: die neue Form, die GPU kopiert die gebackenen Schichten
            }
            at.cap = cap;
            if (alt) {
                this._karteWachsen(at, alt);
                this._karteNerv(at, "Wachsen"); // die gewachsene Form bindet neu: Programm und Schichten im Maß des Atlas
            }
            return at;
        }
        // rgba8: das Array-Ziel IST die Schicht (Albedo sRGB, Normale vormultipliziert mit der Deckung in z, Sonnen-Sicht),
        // die GPU zieht die Mips nach der letzten Ansicht; Wachsen legt das Ziel neu an, die Schichten backen nach.
        if (da) {
            at.rt.setSize(M.w, M.h, cap);
            at.rtBereit = false;
            at.offen = null; // die halbe Karte stand im alten Ziel: sie beginnt beim ersten Ring
            this._karteAlleNeu(at, false);
        } else {
            at.rt = new THREE.RenderTarget(M.w, M.h, {
                depth: cap,
                count: 3,
                depthBuffer: true,
                generateMipmaps: true,
                minFilter: T.LinearMipmapLinearFilter,
                magFilter: T.LinearFilter,
            });
            [at.map, at.nmap, at.lmap] = at.rt.textures;
            at.map.name = "karte-albedo:atlas";
            at.map.colorSpace = T.SRGBColorSpace;
            at.nmap.name = "karte-normal:atlas";
            at.lmap.name = "karte-licht:atlas";
            for (const t of at.rt.textures) {
                t.wrapS = T.ClampToEdgeWrapping;
                t.wrapT = T.ClampToEdgeWrapping;
                t.anisotropy = 4;
            }
        }
        at.cap = cap;
        return at;
    }

    // DIE ZELLE AM BLICK (erleben.bild.ferne S1, Schöpfer 3.12.: „Maß = Verhältnis zum Blick“): die Karte zeigt sich, wo die L1
    // ihren Fehler-Pixel erreicht (`_wechselGesetz("tree", 2)`); dort steht ein Baum ab der Referenz-Höhe an JEDEM Schirm in gleich
    // vielen Bildpunkten (die Brennweite kürzt sich): sein Rahmen (2 · halfH = 1,02 h, phyto-core `impostorFrame`) trägt
    // 1,02 ÷ 0,003079 = 331 px. Die Zelle des Buchs (foundry-core impostor 128 × 256) trug dort senkrecht 0,77 Texel je Pixel, quer an
    // der Eiche des Dorfs 0,73 — die Karte stand am Übergang aufgezogen. Die Zelle backt in der Oktave des Buchs (× 2ⁿ: Mips,
    // BC-Blöcke und Ring-Teiler bleiben ganz), die am Übergang ≥ 1 Texel je Pixel trägt, für eine Krone der Zell-Proportion
    // (halfW = ½ halfH): n = 1, 256 × 512, Eiche quer 0,73 → 1,46. EINE Zelle für den ganzen Atlas aus dem Blick, nie aus der
    // breitesten Krone (wetter 13, 5.12.: eine Krone mit halfW 1,63 halfH setzte 1 024 × 512 für alle — 218 MiB statt 54,5): breite
    // Kronen (Buche-Gestalt 3, Karst: halfW 0,77–0,79 h) stehen quer bei ≈ 0,5 Texel je Pixel.
    // Band der Profis: Epic Impostor Baker (Fortnite) 2048er Atlas ÷ 12 Ansichten = 170 Texel je Ansicht ferner Bäume — eine
    // Ansicht zeigt sich höchstens so groß, wie sie Texel trägt: ≥ 1 Texel je Pixel am Übergang.
    _karteZelle(ic) {
        const ab = AnazhRealm._wechselGesetz("tree", 2, 1, 0); // der Übergang L1 → Karte für 1 m Sichthöhe
        const px = AnazhRealm._schirmPx(1.02, ab, 0); // der Rahmen dort in Bildpunkten (an jedem Schirm derselbe)
        const soll = Math.max(px / ic.cellH, (0.51 * px) / ic.cellW);
        const k = 2 ** Math.max(0, Math.ceil(Math.log2(soll)));
        return [ic.cellW * k, ic.cellH * k]; // die EINE Quelle der Zelle: der Bau des Atlas und sein Faden
    }

    // DIE FORM DER BC-SCHICHTEN (der Bau des Atlas, sein Wachsen und der Faden der Zelle setzen sie hier, nie daneben): je Textur Stufen und Bild aus dem
    // Maß der Schicht (`at.masse`) für `cap` Schichten, ohne Daten — die neue GPU-Form legt der EINE Abschied an (`_texturAbschied`)
    _karteFormen(at, cap) {
        const M = at.masse;
        const mips = (stufen) => stufen.map((s) => ({ data: null, width: s.w, height: s.h }));
        at.map.mipmaps = mips(M.a);
        at.map.image = { width: M.w, height: M.h, depth: cap };
        at.nmap.mipmaps = mips(M.n);
        at.nmap.image = { width: M.nw, height: M.nh, depth: cap };
        at.lmap.image = { data: null, width: M.lw, height: M.lh, depth: cap };
        at.tmap.mipmaps = mips(M.t);
        at.tmap.image = { width: M.nw, height: M.nh, depth: cap };
    }

    // DER NERV DER KARTE (wetter 14, 5.12.: „eine Karte, die im Bild steht, trägt Laub“): am Ort, an dem das Gesetz backt und bindet,
    // kennt es seine Bedingungen — ohne Mess-Lauf, ohne Readback je Bild. Er meldet über den EINEN Melder (`_bruchMelden`), sobald
    // (1) das Programm der Karte Maße trägt, die nicht die des Atlas sind (Zelle, Schicht-Höhe; die Ring-Tafel, die es liest, ≠ den
    // Zeilen, für die es gebaut wurde) — die Zahlen backt der Stoff beim Bau ein (`_impostorAtlasMaterial` stempelt sie an ihn);
    // (2) eine Schicht in Gebrauch leer ist: gebacken, nicht im Maß des Atlas gelegt und keine im Backen (ein leerer BC1-Block aus
    // Nullen ist schwarz und DECKEND); (3) ein Ring einer gebackenen Schicht kein Laub trägt — die Deckung zählt die Ablage aus den
    // Bytes, die sie ohnehin zur Platte liest (`_karteDeckung`), je Hebungs-Ring: von der Seite UND von oben (Ring 80°).
    // Täter 5.12. (wetter 13): das Programm von vor dem Tausch las 128 × 256 (Schicht 3 584), die Ring-Tafel trug die Zeilen von
    // 256 × 512, die neuen Schichten waren leer — der Wald stand als dunkle Platten am Horizont, von oben blau über den Feldern.
    _karteNerv(at, wo) {
        if (!at || !at.masse || !at.ringe) return 0;
        const M = at.masse;
        const br = [];
        const P = at.mat ? at.mat.userData.karteProgramm : null;
        if (at.mat && !P) br.push("das Programm trägt keine Maße (gebaut vor dem Gesetz seiner Zelle)");
        else if (P && (P.cw !== at.cw || P.ch !== at.ch || P.h !== M.h))
            br.push(
                `Programm-Zelle ${P.cw} × ${P.ch} (Schicht ${P.h}) ≠ Atlas-Zelle ${at.cw} × ${at.ch} (Schicht ${M.h})`
            );
        if (P && at.ringTafel) {
            const tafel = at.ringTafel.array.map((v) => v.z);
            if (tafel.some((y, i) => y !== P.zeilen[i]))
                br.push(`Ring-Tafel ${tafel.join("/")} ≠ Zeilen des Programms ${P.zeilen.join("/")}`);
        }
        const rend = this.state && this.state.renderer;
        if (rend && !rend._isHeadlessNull) {
            const q = this._impostorBakeQueue || [];
            const [leer, ohne] = [[], []];
            for (const z of at.zellen.values()) {
                if (!z.gebacken || z.gescheitert) continue;
                if (z._gelegt !== M && !q.includes(z.key)) leer.push(z.key);
                if (z._deckung)
                    z._deckung.forEach((d, i) => !(d > 0) && ohne.push(`${z.key} Ring ${at.ringe.ringe[i].hebung}°`));
            }
            if (leer.length)
                br.push(`${leer.length} Schicht(en) in Gebrauch leer, nicht im Maß ${at.cw} × ${at.ch} gelegt: ${leer.slice(0, 3).join(", ")}`); // prettier-ignore
            if (ohne.length)
                br.push(
                    `${ohne.length} Ring(e) ohne Laub (BC1 leer oder schwarz deckend): ${ohne.slice(0, 3).join(", ")}`
                );
        }
        for (const b of br) this._bruchMelden(`KARTE OHNE LAUB (${wo}): ${b}`);
        return br.length;
    }

    // DIE DECKUNG DER SCHICHT AUS IHREN BYTES (der Nerv, Bedingung 3): je Hebungs-Ring der Anteil der BC1-Blöcke der Albedo (Stufe 0),
    // die Laub tragen — weder der leere Block des Rechners (Endpunkte 0, Indizes 3: transparent) noch der Block aus Nullen (schwarz
    // deckend). `kopien` die Lage der Ablage (`_karteRechenPlan`), rgba8 trägt keine Bytes (null).
    _karteDeckung(bytes, kopien, ringe) {
        const q = bytes && kopien ? kopien.find((k) => k.tex === 0 && k.mip === 0) : null;
        if (!q) return null;
        const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const bx = Math.ceil(q.w / 4);
        return ringe.map((r) => {
            let [laub, n] = [0, 0];
            for (let by = r.y >> 2; by < (r.y + r.h) >> 2; by++)
                for (let x = 0; x < bx; x++) {
                    const o = q.off + by * q.zeileB + x * 8;
                    if (o + 8 > bytes.byteLength) continue;
                    const [c, i] = [dv.getUint32(o, true), dv.getUint32(o + 4, true)];
                    n++;
                    if (!(c === 0 && (i === 0xffffffff || i === 0))) laub++;
                }
            return n ? laub / n : 0;
        });
    }

    // DER FADEN DER ZELLE (`STAMM_FAEDEN` → `_impostorAtlasTexturen`): trägt der Atlas eine andere Zelle, als das Gesetz von jetzt
    // fordert (`_karteZelle`, ein Tausch), oder sein Programm andere Maße als er, folgt die Karte GANZ: Maße, Ringe und Ring-
    // Tafel, die Texturen in neuer Form (die alte GPU-Form fällt nach dem Submit, `_texturAbschied`) und die Albedo jeder Schicht
    // LEER (BC1-Block transparent: bis zum neuen Bake zeichnet die Karte nichts, nie eine schwarze Platte), die Bühne, ihr Rechenplan
    // und die Lage der Ablage, jede gebackene Karte backt neu — und das PROGRAMM baut neu (`_karteProgrammNeu`): es backt Zelle,
    // Schicht-Höhe und Ringe beim Bau ein, ein Tausch der Zeilen allein läse den Atlas im alten Maß. Rückgabe: Karten neu + Netze.
    _karteZelleFolgt() {
        const at = this._kartenAtlas;
        const ic = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.impostor;
        if (!at || !at.masse || !at.map || !ic || !(ic.views > 0 && ic.cellW > 0 && ic.cellH > 0)) return 0;
        const core = globalThis.__phytoCore;
        const [cw, ch] = this._karteZelle(ic);
        const umbau = at.cw !== cw || at.ch !== ch || at.V !== ic.views;
        const schicht = (M) => (at.fmt === "bc" ? M.aBytes + M.nBytes + M.lBytes + M.tBytes : M.w * M.h * 16);
        const vorher = schicht(at.masse) * at.cap;
        const rend = this.state.renderer;
        const gpu = !!(rend && !rend._isHeadlessNull && rend._textures);
        let n = 0;
        if (umbau) {
            const ringe = core.karteRinge(ic.views, cw, ch, ic.hebungen, ic.ringTeiler);
            if (!ringe || ringe.ringe.length !== at.ringe.ringe.length)
                return AnazhRealm._kernPflichtBruch(
                    "terrain:PORTAL_RENDER_CONFIG.impostor.hebungen/ringTeiler (Zahl der Ringe)"
                );
            [at.V, at.cw, at.ch, at.ringe] = [ic.views, cw, ch, ringe];
            const M = (at.masse = core.karteMasse(cw, ch, at.V, at.nt, at.fmt, ringe));
            at.lage = null;
            at.offen = null;
            if (at.ringTafel) ringe.ringe.forEach((r, i) => (at.ringTafel.array[i].z = r.y));
            if (at.fmt === "bc") {
                this._karteFormen(at, at.cap);
                for (const t of this._karteTexturen(at)) {
                    t.needsUpdate = true;
                    if (gpu) rend._textures.updateTexture(t); // die neue Form steht vor der ersten Ablage
                }
                const ziele = gpu ? this._karteGpuTexturen(at) : null;
                if (ziele) {
                    // die Albedo jeder Schicht leer: je Block Endpunkte 0, Indizes 3 (transparent) — WebGPU nullt, und Nullen decken schwarz
                    const a = ziele[0];
                    for (let m = 0; m < a.mipLevelCount; m++) {
                        const [bx, by] = [
                            Math.ceil(Math.max(1, a.width >> m) / 4),
                            Math.ceil(Math.max(1, a.height >> m) / 4),
                        ];
                        const leer = new Uint32Array(bx * by * 2);
                        for (let i = 1; i < leer.length; i += 2) leer[i] = 0xffffffff;
                        for (let s = 0; s < a.depthOrArrayLayers; s++)
                            rend.backend.device.queue.writeTexture(
                                { texture: a, mipLevel: m, origin: { x: 0, y: 0, z: s } },
                                leer,
                                { bytesPerRow: bx * 8, rowsPerImage: by },
                                { width: bx * 4, height: by * 4, depthOrArrayLayers: 1 }
                            );
                    }
                }
            } else {
                at.rt.setSize(M.w, M.h, at.cap); // das neue Ziel ist genullt: Deckung 0, die Karte zeichnet nichts bis zum Bake
                at.rtBereit = false;
            }
            const B = this._karteBuehneSatz;
            if (B) {
                if (at.fmt === "bc") for (const rt of B.ziele || [B.ziel]) if (rt && rt !== at.rt) rt.setSize(M.w, M.h);
                if (B.rechen) for (const b of B.rechen.puffer) b.destroy();
                B.rechen = null;
                B.bereit = false;
            }
            n = this._karteAlleNeu(at, true);
        } else for (const z of at.zellen.values()) if (z.gebacken && z._gelegt === undefined) z._gelegt = at.masse; // gelegt im Maß, das steht
        const P = at.mat && at.mat.userData.karteProgramm;
        const neu = !!at.mat && !(P && P.cw === at.cw && P.ch === at.ch && P.h === at.masse.h);
        const netze = neu ? this._karteProgrammNeu(at) : 0;
        if (umbau || neu) {
            const mib = (b) => (b / 1048576).toFixed(1).replace(".", ",");
            this.log(
                `KARTE FOLGT DER ZELLE ${at.cw} × ${at.ch}: ${at.cap} Schichten ${mib(vorher)} → ${mib(schicht(at.masse) * at.cap)} MiB, ${n} Karten backen neu, Programm ${neu ? `neu (${netze} Netze)` : "steht"}`, // prettier-ignore
                "INFO"
            );
        }
        // … und das Gedächtnis der Schichten (karte2, `STAMM_FAEDEN._kartenAtlas`): was unter einem anderen Gesetz liegt, backt neu — im
        // Schirm unter dem Vorhang, bevor das erste Bild es zeigt (`_karteGesetzFolgt`)
        const gesetz = this._karteGesetzFolgt(at);
        at._nervWach = true;
        this._karteNerv(at, "Faden der Zelle");
        return n + netze + gesetz;
    }

    // JEDE GEBACKENE KARTE BACKT NEU (das Wachsen des rgba8-Ziels, der Faden der Zelle): sie reiht sich EINMAL in die Schlange, ihre
    // Schicht steht bis dahin leer (die Deckung des alten Bakes fällt); `platteFaellt`: die Platte trägt die Bytes eines alten Maßes —
    // die Karte backt. Rückgabe: die Karten.
    _karteAlleNeu(at, platteFaellt) {
        const q = this._impostorBakeQueue || (this._impostorBakeQueue = []);
        let n = 0;
        for (const z of at.zellen.values())
            if (z.gebacken) {
                z._weltNeu = true;
                z._jahrDrift = false; // die Schicht steht leer: sie backt in der ganzen Frist
                // die Schicht, die die Welt jetzt zeigt, zuerst, die andere danach im Hintergrund (`_karteJahrGelegt`)
                // die Schicht steht leer (das neue Ziel ist genullt, die Ablage schrieb leere Blöcke): `_leer`, der Nerv der Reihen liest es
                [z._liegt, z._gesetzJe, z._leer] = [{}, {}, true];
                [z._zweitOffen, z._jahrSchicht] = [false, this._karteKahlBraucht() ? "kahl" : "voll"];
                this._karteSchichtReihen(z);
                z._deckung = null;
                if (platteFaellt) z._platte = null;
                if (!q.includes(z.key)) q.push(z.key);
                n++;
            }
        return n;
    }

    // DAS PROGRAMM DER KARTE NEU (der Faden der Zelle): der Stoff fällt aus dem Speicher der geteilten Stoffe, baut aus dem Atlas von
    // jetzt (dieselben Texturen und Knoten, die neuen Maße), und jedes Netz, das den alten trug — die Atlas-Gruppen (Bild und Wurf),
    // jede Karte der Szene und jedes gecachte Leaf —, nimmt den neuen; der alte geht. Rückgabe: die umgehängten Netze.
    _karteProgrammNeu(at) {
        const alt = at.mat;
        const st = this.state;
        if (st._foliageMatCache)
            for (const [s, m] of [...st._foliageMatCache]) if (m === alt) st._foliageMatCache.delete(s);
        at.mat = null;
        const neu = this._impostorAtlasMaterial();
        if (!neu) throw this._stoffBruch("die Karte: ihr Programm baut nicht neu");
        let n = 0;
        const haenge = (o) => {
            if (!o || o.material !== alt) return;
            o.material = neu;
            n++;
            AnazhRealm.buendelMarke(o); // jedes Bündel über dem Netz zeichnet neu (bild-sicht, A31b)
        };
        if (st.archInstanceGroups)
            for (const g of st.archInstanceGroups.values()) {
                if (!g) continue;
                if (g.mat === alt) g.mat = neu;
                haenge(g.mesh);
            }
        if (st.scene) st.scene.traverse(haenge);
        for (const z of this._kartenAtlas.zellen.values())
            if (z._flat && z._flat.leaves) for (const l of z._flat.leaves) if (l.mat === alt) l.mat = neu;
        alt.dispose();
        return n;
    }

    // DIE QUELLE DER KARTE (w4-laub-karte): die Stufe, aus der eine Art ihre Karte backt und ihren Rahmen misst — die
    // servierte L1, die Höhen-Stufe (`_foundryHoehenStufe`): die Karte backt aus der Gestalt, deren Höhe sie trägt, und die
    // jede Karten-Art ohnehin baut. Der EINE Leser für den Bake (`_karteWeltBacken`), den Rahmen des Null-Renderers
    // (`_foundryEnsureImpostorRecord`; bis w4-laub-karte las er die deklarierte Stufe, der Bake die servierte) und die Probe
    // der Karten-Wand. Die L0 als Quelle senkte den Kanten-Versatz (lod.K5, 16 Peilungen, 1920 × 1080: Eiche 4,67 → 3,54 px,
    // Birke 5,08 → 3,74, Weide 12,06 → 9,97, Fichte 3,23 → 2,82), stellte aber je Zelle einen L0-Bau auf den Pfad der
    // Ankunft (die frühere Feld-Linse der Bauten headless: der erste Bake Takt 74 → 206, die nahe Eiche 156 → über 200, ROT).
    _karteStufe(preset) {
        return this._foundryServierStufe(preset, 1);
    }

    // Die Texturen der Schichten in der Reihe der Ablage (`_karteRechenPlan` kopien.tex): Albedo, Normale, Sonnen-Sicht und —
    // mit BC — die Tiefe (rgba8 trägt sie in der Normale).
    _karteTexturen(at) {
        return at.tmap ? [at.map, at.nmap, at.lmap, at.tmap] : [at.map, at.nmap, at.lmap];
    }
    // Die GPU-Texturen der Schichten — null, solange r184 sie nicht angelegt hat.
    _karteGpuTexturen(at) {
        const be = this.state.renderer && this.state.renderer.backend;
        const g = (t) => (t && be && be.get(t) ? be.get(t).texture || null : null);
        const out = this._karteTexturen(at).map(g);
        return out.every(Boolean) ? out : null;
    }

    // DAS WACHSEN AUF DER GPU: r184 legt die gewachsene Form an (`_texturAbschied` hält die alte bis nach dem Submit dieser
    // Aufgabe), die GPU kopiert jede Stufe der alten Schichten hinein — eine gebackene Karte backt nie neu, und kein Bild
    // fehlt ihr zwischen zwei Takten.
    _karteWachsen(at, alt) {
        const rend = this.state.renderer;
        const tex = this._karteTexturen(at);
        for (const t of tex) rend._textures.updateTexture(t);
        const neu = this._karteGpuTexturen(at);
        if (!neu) throw this._stoffBruch("die Karte: der gewachsene Atlas hat keine GPU-Form");
        const dev = rend.backend.device;
        const enc = dev.createCommandEncoder({ label: "karte-wachsen" });
        for (let i = 0; i < tex.length; i++) {
            const schichten = Math.min(alt[i].depthOrArrayLayers, neu[i].depthOrArrayLayers);
            for (let k = 0; k < Math.min(alt[i].mipLevelCount, neu[i].mipLevelCount); k++)
                enc.copyTextureToTexture(
                    { texture: alt[i], mipLevel: k },
                    { texture: neu[i], mipLevel: k },
                    {
                        width: Math.max(1, alt[i].width >> k),
                        height: Math.max(1, alt[i].height >> k),
                        depthOrArrayLayers: schichten,
                    }
                );
        }
        dev.queue.submit([enc.finish()]);
    }

    // Eine neue Zelle (Schicht) im Atlas; mit echtem Renderer reiht sie ihren Bake sofort ein (nah zuerst über
    // `karteRang`). Rahmen und Pixel liefert der Bake; der Null-Renderer bäckt nie (der Aufrufer setzt den Rahmen).
    _impostorZelleNeu(at, key, preset, variant, ov) {
        const R = this;
        const z = {
            // die Bedarfs-Weite² beim Lesen gerechnet (`_karteD2`), nie gehalten: der Text der Gesetz-Wurzel `_karteWeltBacken` bleibt
            // Byte für Byte, so backt ein Tausch des Rangs keine Karte neu (A17: der Rang ist kein Byte, Mokhov et al. 2018)
            // DER RANG DER FRAGE IM WECHSEL (A46, `karteWechselD2`): im offenen Wechsel trägt die Karte, die der Kegel JETZT zeigt
            // (`_karteImBlick`), Rang 0 vor jeder nahen Arbeit; der Getter ruft nur Glieder, die jeder Stand des Buchs trägt — eine
            // Zelle überlebt den heißen Tausch zurück (A46: `R._karteBedarfD2 is not a function` warf 540-mal je Takt)
            // … und in der Ankunft (A46b: vor dem Weltbild, unter dem Vorhang des Sprungs, solange der Wald offen ist — `_karteRangVon`)
            get _bedarfD2() {
                const W = R._kartenAtlas && R._kartenAtlas.gesetzWechsel;
                const st = R.state || {};
                const ankunft = !st._weltbildDa || !!R._sprungVorhang || R._ankunftWaldOffen();
                const offen = ankunft || (!!W && W.neu > 0 && W.fertigS == null);
                return AnazhRealm.karteWechselD2(R._karteD2(this), offen, offen && R._karteImBlick(this));
            },
            key,
            idx: this._karteSchichtNimm(at), // die erste Schicht (die Gestalt, die die Welt jetzt zeigt); die zweite legt `_karteZweiteBeginnt` (`zweitIdx`)
            _jahrSchicht: this._karteKahlBraucht() ? "kahl" : "voll",
            preset,
            variant,
            ov: ov || null,
            frame: null,
            gebacken: false,
            gescheitert: false,
            _leserWo: null, // der nächste Wartende (`_foundryBuildImpostorFlat`); Weg und Blick rechnet `karteRang` je Bild
            _leserBlick: null,
            _flat: null,
            ende: null, // die Zusage der Karte: true gebacken, false gescheitert (`_karteEndet`)
            _endeLoes: null,
        };
        z.ende = new Promise((r) => (z._endeLoes = r));
        z._gelesen = performance.now(); // die Uhr ihres letzten Lesers (`_foundryBuildImpostorFlat`): an der Decke fällt die älteste
        at.zellen.set(key, z);
        // ohne Platz unter der Decke (jede Zelle in Arbeit, der Nerv meldete) trägt Geometrie — nie eine Schicht jenseits des Geräts
        if (z.idx == null) return ((z.gescheitert = true), z);
        this._karteNadel(null, z);
        this._karteSchichtReihen(z);
        const rend = this.state && this.state.renderer;
        if (rend && !rend._isHeadlessNull) {
            if (!this._impostorBakeQueue) this._impostorBakeQueue = [];
            this._impostorBakeQueue.push(key);
        }
        return z;
    }
    // DAS ENDE EINER KARTE (K38-N2): gebacken (`ok`) oder gescheitert — die EINE Stelle, die den Zustand der Zelle setzt
    // und ihre Zusage `z.ende` löst. Wer auf die Karte wartet (die L2-Vorschau der Werkstatt), hängt sich per
    // `_foundryWecker` an; bis K38-N2 hörte niemand den Bake, und die Vorschau blieb „pending", bis der Spieler neu wählte.
    _karteEndet(z, ok) {
        if (ok) z.gebacken = true;
        else ((z.gescheitert = true), this._karteAbzugBruch(z, "gescheitert"));
        if (z._endeLoes) z._endeLoes(!!ok);
        if (ok) this._karteFassungFolgt(this._kartenAtlas, z);
    }
    // DIE ALTE FASSUNG FÄLLT, SOBALD DIE NEUE LIEGT (A141, `karteFassungAlt`): bis zur Ablage der neuen Fassung `|t<n>` steht die alte
    // im Bild (der alte steht, bis der neue da ist), danach liest sie kein Stand des Kerns mehr — sie fällt, ihr Platz wird frei. So
    // trägt der Atlas nach jedem Tausch eines Baum-Gesetzes höchstens zwei Fassungen einer Art, nie zwanzig
    _karteFassungFolgt(at, z) {
        if (!at || !at.zellen) return;
        for (const alt of [...at.zellen.values()]) {
            if (!AnazhRealm.karteFassungAlt(alt.key, z.key, this._kernStandJe)) continue;
            if ([at.offen, at.ablage, at.ablageNach].some((o) => o && o.z === alt)) continue;
            this._karteZelleFaellt(at, alt);
        }
    }

    // Das EINE Einheits-Gitter der Karten (`KARTE_GITTER` Zellen auf der Stammachse, y ∈ 0..1, indiziert) mit DREI
    // Vertex-Attributen: position, normal (PROBE (1,0,0): der InstanceNode macht daraus (cos r, 0, −sin r)/s → Rotation +
    // Skala), uv (u = Spalte: ±1 = 2u−1, v = Höhe: Wind-Gewicht v²). Je Instanz EIN vec4 `aKarte` = (Schicht, Halbbreite,
    // Höhe — template-lokal —, ±Sichthöhe), die Fassade ersetzt den Platzhalter je Slot; dazu instanceColor (Tint). Befund
    // Echt-GPU 04.10.: mit color/aImpX/aFlex/aPhase/aOccl/aZelle/aRahmen trug die Pipeline 10 Vertex-Puffer (WebGPU-Grenze 8)
    // — das @global-Bundle wurde ungültig, keine Karte zeichnete. DAS GITTER (heil-laub-tiefe): jede Ecke trägt die Tiefe
    // ihrer Gestalt (der Stoff, `vertexNode`) — bis dahin ein Quad aus 2 Dreiecken, dessen Tiefe das Fragment schrieb. Unter
    // ihrer Bild-Schwelle fallen die inneren Ecken auf die Ecken des Quads (der Stoff, `_morph`): es zeichnen dessen 2 Dreiecke.
    _impostorQuad(at) {
        if (at.quad) return at.quad;
        const [NX, NY] = AnazhRealm.KARTE_GITTER.zellen;
        const VC = (NX + 1) * (NY + 1);
        const pos = new Float32Array(VC * 3),
            nor = new Float32Array(VC * 3),
            uv = new Float32Array(VC * 2),
            karte = new Float32Array(VC * 4);
        for (let j = 0; j <= NY; j++)
            for (let i = 0; i <= NX; i++) {
                const k = j * (NX + 1) + i;
                pos[k * 3 + 1] = j / NY;
                nor[k * 3] = 1;
                uv[k * 2] = i / NX;
                uv[k * 2 + 1] = j / NY;
                karte[k * 4 + 1] = 1; // Platzhalter: Schicht 0, Rahmen 1 × 1, ohne Sichthöhe
                karte[k * 4 + 2] = 1;
            }
        // je Zelle zwei Dreiecke im Umlauf des alten Quads; die Diagonale läuft durch die Ecke zur Mitte des Gitters (ein Fächer
        // um die Kuppel der Krone, links wie rechts gleich). Fallen die inneren Ecken auf das Quad (der Stoff, `_morph` 0), wird
        // die Zelle mit der Mitte als unterer linker Ecke das alte Quad mit seiner Diagonale, jede andere entartet.
        const idx = [];
        for (let j = 0; j < NY; j++)
            for (let i = 0; i < NX; i++) {
                const a = j * (NX + 1) + i,
                    b = a + 1,
                    c = a + NX + 2,
                    d = a + NX + 1;
                if (i < NX / 2 === j < NY / 2) idx.push(a, b, c, a, c, d);
                else idx.push(a, b, d, b, c, d);
            }
        const g = new THREE.BufferGeometry();
        g.setIndex(idx);
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
        g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
        g.setAttribute("aKarte", new THREE.BufferAttribute(karte, 4));
        g.setAttribute("aEin", new THREE.BufferAttribute(new Float32Array(pos.length / 3), 1)); // je Slot die Fassade, ohne: 0
        g.computeBoundingBox();
        g.computeBoundingSphere();
        at.quad = g;
        return g;
    }

    // Das EINE Karten-Material (der Atlas-Zweig in `_buildPbrNodeMaterial`). Scheitert seine Verdrahtung, bricht der Bau
    // laut beim Namen (`_stoffBruch` „die Karten-Verdrahtung", K22), fehlt der Karten-Codec, bricht `_impostorAtlasTexturen`
    // (KERN-PFLICHT) — kein Zweig gibt still null, und keine Karte zeichnet unsichtbar.
    _impostorAtlasMaterial() {
        const at = this._impostorAtlas();
        if (!at || !this._impostorAtlasTexturen(at)) return null;
        if (at.mat) return at.mat;
        // DIE ZAHLEN DER GESTALT (F6, Lehre 19: die Karte ist dieselbe Krone in einer anderen Stufe): ihr Stoff trägt die Regler
        // des Gesetzbuchs, aus dem ihre Gestalt baut (phyto-core `budgetRegler("foliageTex")`: Rauheit 0,62, Metall 0) — nie
        // die Wirts-Herleitung aus den Substanz-Tags des Laubs (Rauheit 0,9, dazu die Mikro-Kavität des Antwort-Profils, ein
        // Faktor 0,905 auf jedem Licht, den keine Gestalt trägt). Bis F6 stand die Karte der Fichte darum mittags bei 0,82,
        // nachts bei 0,54 ihrer Gestalt (Radeon, Mess-Wiese, `werkbank licht --laub --karte --uhr`).
        const R = globalThis.__phytoCore.budgetRegler("foliageTex");
        const matOpts = {
            vertexColors: true,
            useInstanceTint: true, // konstante Kronenfarbe je Baum über die LODs
            pflanzenStoff: true, // Vertex-Albedo im colorNode, echte Normale, keine Geologie; Wind: `windAusschlag` über uv.y
            impostorAtlas: true,
            side: THREE.DoubleSide,
            roughness: R.r,
            metalness: R.mt,
        };
        const mat = this._sharedFoliageMaterial(matOpts);
        // DIE MASSE DES PROGRAMMS (der Nerv, `_karteNerv`): der Stoff backt Zelle, Schicht-Höhe und Ring-Zeilen beim Bau als Zahlen ein
        // (stoff-material, der Atlas-Zweig) — der Stempel trägt sie, wie der Atlas sie in diesem Moment trägt
        if (!mat.userData.karteProgramm)
            mat.userData.karteProgramm = {
                cw: at.cw,
                ch: at.ch,
                h: at.masse.h,
                zeilen: at.ringe.ringe.map((r) => r.y),
            };
        at.mat = mat;
        this._karteNerv(at, "Bau des Programms");
        return mat;
    }

    // Das Karten-Leaf einer Zelle: Einheits-Quad + Atlas-Material, Schicht, Rahmen (Halbbreite, Höhe — template-lokal)
    // und Sichthöhe (`sicht`: die Höhe der Höhen-Stufe, × Instanz-Skala gestempelt — dieselbe Zahl wie der aH0-Stempel
    // der L1) reisen als Instanz-Werte über `_lodSlotStamp`, die Gruppe ist die EINE Atlas-Gruppe. Ohne Sichthöhe keine
    // Karte: ihre Maske hätte kein wahres Stufen-Urteil.
    // DER WURF DER KARTE (w14-lod-sprung) reist als ihr ZWILLING (`_impostorWurfLeaf`), nie im Leaf des Bilds: die EINE
    // Atlas-Gruppe bleibt eine Gruppe der Instanz-Wahl des Hauptbilds (W7), der Zwilling wählt je Kaskade.
    _impostorLeaf(z, localMatrix, sicht) {
        const at = this._impostorAtlas();
        if (!at || !z || !z.frame || !(sicht > 0)) return null;
        const mat = this._impostorAtlasMaterial();
        if (!mat) return null;
        return {
            geom: this._impostorQuad(at),
            mat,
            localMatrix,
            leafKey: "fimp:atlas",
            atlasGruppe: AnazhRealm.IMPOSTOR_ATLAS_GRUPPE,
            zelle: z.idx,
            rahmen: [z.frame.halfW, z.frame.halfH * 2],
            sicht,
            castShadow: false,
        };
    }

    // DER ZWILLING DER KARTE (w14-lod-sprung): sie wirft, wie ihre Zeile im Studio-Budget es sagt (B2c `schatten` der Stufe 2:
    // die Karte wirft sich selbst), als Zwilling wie der Wurf jeder Stufe — dasselbe Quad, derselbe Stoff (im Schattenpass
    // steht er zum Licht, seine Maske misst vom Auge der Stufen), nur auf der Wurf-Ebene, in seiner EIGENEN Atlas-Gruppe
    // (`IMPOSTOR_ATLAS_GRUPPE` + "#S") mit der Wahl je Kaskade. Bis hier warf die Karte nie: am Wechsel L1 → Karte fiel der
    // Schatten jedes Baums vom Boden (lod.K4, Radeon am Dorf −44 462 Luma über 7 474 px, ohne Kaskaden-Schatten −5 209).
    // null = die Art wirft ihre Karte nicht; eine Art ohne Karten-Zeile im Studio-Budget (der Wagen: kindStages [0, 1], seine
    // Karte ist die des Wirts) wirft sie nie.
    _impostorWurfLeaf(leaf, preset) {
        if (!leaf) return null;
        const rec = this._foundry && this._foundry.recipes ? this._foundry.recipes[preset] : null;
        const L = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.lod;
        const art = rec && L && L.budget ? L.budget[rec.kind] : null;
        if (!art || !art[2] || this._foundryBudgetZeile(preset, 2).schatten !== 2) return null;
        return Object.assign({}, leaf, {
            leafKey: leaf.leafKey + "#S",
            atlasGruppe: leaf.atlasGruppe + "#S",
            castShadow: true,
            shadowTwin: true,
        });
    }

    // KARTEN-ZENSUS: Zellen · gebacken · gescheitert · wartend · Atlas-Bytes · Haupt-Faden-ms je Bake. Reist im
    // Flugschreiber-Trace (anazhRealmPerf.json) und in der Fluss-Linse; devtools: anazhRealm._impostorCensus().
    _impostorCensus() {
        const at = this._kartenAtlas;
        if (!at || at.zellen.size === 0) return null;
        let gebacken = 0,
            gescheitert = 0,
            wartend = 0;
        const gescheitertArten = [];
        for (const z of at.zellen.values()) {
            if (z.gebacken) gebacken++;
            else if (z.gescheitert) {
                gescheitert++;
                if (gescheitertArten.length < 8) gescheitertArten.push(z.key);
            } else wartend++;
        }
        const M = at.masse;
        return {
            zellen: at.zellen.size,
            gebacken,
            gescheitert,
            wartend,
            fmt: at.fmt,
            schichten: at.cap,
            hebungen: at.ringe ? at.ringe.ringe.map((r) => r.hebung) : null, // lod.K3 — die Ringe der Schicht
            schichtB: M ? (at.fmt === "bc" ? M.aBytes + M.nBytes + M.lBytes + M.tBytes : M.w * M.h * 16) : 0,
            // bc: die Stufen der vier Schichten (Albedo, Normale, Sonnen-Sicht, Tiefe) · rgba8: drei rgba8-Ziele voller Größe
            // mit Mips (4/3), die Tiefe im vierten Kanal der Normale
            mb: !M
                ? 0
                : at.fmt === "bc"
                  ? +(((M.aBytes + M.nBytes + M.lBytes + M.tBytes) * at.cap) / 1048576).toFixed(2)
                  : +((M.w * M.h * 4 * 3 * (4 / 3) * at.cap) / 1048576).toFixed(2),
            weltMs: at.weltMs ? at.weltMs.slice() : null,
            schrittMs: at.schrittMs ? at.schrittMs.slice() : null, // je Ring-Schritt: die Last EINES Takts
            gescheitertArten,
        };
    }

    // Der EINE Bake-/Quad-Rahmen: Bake-Kamera UND Billboard-Geometrie lesen DIESELBE Formel → die Textur
    // sitzt unverzerrt. halfH = volle Baumhöhe (+2 %), halfW ≥ Zell-Proportion (cw/ch = 0.5) bzw. die
    // radiale Kronen-Spanne (+4 %).
    _impostorFrame(skeleton) {
        const totalH = Math.max(1, AnazhRealm._skelettPflicht(skeleton).totalH);
        let maxR = 0;
        if (skeleton && Array.isArray(skeleton.anchors)) {
            for (const a of skeleton.anchors) {
                const rr = Math.sqrt(a.x * a.x + a.z * a.z);
                if (rr > maxR) maxR = rr;
            }
        }
        // Die FORMEL lebt EINMAL in phyto-core (__phytoCore.impostorFrame); hier nur das Skelett-Lesen. Ohne Kern → null
        // (kein Impostor), BEWUSST keine Formel-Kopie (Drift-Quelle; gate:constitution wacht).
        const core = typeof globalThis !== "undefined" && globalThis.__phytoCore;
        if (core && typeof core.impostorFrame === "function") return core.impostorFrame(totalH, maxR);
        return null;
    }

    // DER KARTEN-TAKT (S2): die Karten der Schlange backen im Welt-Renderer (`_tickKarteWelt`); ist sie leer, ruht die
    // Bühne (`_karteBuehneRuhe`). Headless/Null-Renderer/vor rendererReady → No-op (dort bäckt nie jemand).
    _tickImpostorBake() {
        if (this._kartenAtlas && this._kartenAtlas.zellen && this._kartenAtlas.zellen.size)
            this._karteGesetzFolgt(this._kartenAtlas); // das Gedächtnis der Schichten wird gelesen: gilt ihr Schlüssel noch?
        const offen = this._kartenAtlas && this._kartenAtlas.ablage; // eine Ablage geht in Scheiben: die Bühne ruht nicht
        if (!offen && (!this._impostorBakeQueue || this._impostorBakeQueue.length === 0)) {
            // die Schlange ist leer: jede Schicht in Gebrauch steht jetzt gelegt (der Nerv, einmal je geleerter Schlange)
            const at = this._kartenAtlas;
            if (at && at._nervWach) {
                at._nervWach = false;
                this._karteNerv(at, "die Schlange ist leer");
            }
            return this._karteBuehneRuhe();
        }
        const at = this._impostorAtlas();
        return at ? this._tickKarteWelt(at) : 0;
    }

    // DIE KARTE BACKT IN DER WELT (S2 — Labor = Welt per Konstruktion): kein Bäcker-Faden, kein zweiter Renderer; was sie
    // backte, trägt die Platte der Schale (`_karteWeltBacken`, pipeline.K4 Stufe 2). Der Welt-Renderer (r184) zeichnet die L1-Gestalt, die die Welt ohnehin trägt — dieselben
    // Geometrien, dieselben Stoffe — in V Ansichten (die Gestalt gegengedreht, gleiche Zellen, gleicher Rahmen
    // `impostorFrame`); über MRT schreibt der Stoff seine Albedo (`diffuseColor`: vor jedem Licht, ohne Tonkurve), seine
    // Normale (Sicht-Raum der Bake-Kamera) und die Sonnen-Sicht seiner Krone. Je Takt bis zur EINEN Frist der Bau-Arbeit
    // (`_bauFrist`, w16-haenger; mindestens eine Ansicht), die nächste Karte zuerst; eine Zelle, deren L1 noch reist oder deren Programme noch kompilieren, wartet — die anderen
    // backen weiter.
    _tickKarteWelt(at) {
        const st = this.state;
        const rend = st.renderer;
        const q = this._impostorBakeQueue;
        if (!rend || rend._isHeadlessNull || !st.rendererReady || !q || !q.length) return 0;
        if (!this._foundryEnabled()) {
            // ohne Foundry-Welt keine Gestalt: die Zellen fallen TERMINAL (Zensus „gescheitert")
            for (const k of q.splice(0)) {
                const z = at.zellen.get(k);
                if (z && !z.gebacken) this._karteEndet(z, false);
            }
            return 0;
        }
        const f = this._ensureAssetFoundry();
        if (!f || !f.ready || !this._impostorAtlasTexturen(at)) return 0;
        // die halbe Karte (`at.offen`: ihr nächster Ring); fiel ihre Zelle, ist die Bühne frei
        // … und wartet sie nicht mehr in der Schlange (`karteOffenFaellt`), ließ ihr Weg die Bühne liegen: der Nerv nennt ihn
        if (at.offen) {
            const o = at.offen.z;
            const grund = AnazhRealm.karteOffenFaellt(at.zellen.get(o.key) === o, o.gescheitert, q.includes(o.key));
            if (grund === AnazhRealm.KARTE_OFFEN_LIEGT)
                this._bruchMelden(`KARTE HÄLT DIE BÜHNE: ${o.key} (Ring ${at.offen.r}) ${grund}, ${q.length} warten dahinter · Täter: stamm/stoff-karte.js _karteWeltReihe`); // prettier-ignore
            if (grund) at.offen = null;
        }
        // DIE LEINE FRAGT DIE KARTE, NIE DEN RING (lod.K3): die Karte ist GPU-Arbeit wie das Bild — sie BEGINNT an der EINEN
        // Leine (`_gpuLeineStraff`), und jeder Takt, der zeichnete, bindet sich an (`_gpuLeineBinden`): auf einer langsamen GPU
        // wartet so das nächste Bild auf sie, statt hinter ihr zu verhungern. Eine begonnene Karte backt ihre übrigen Ringe Takt
        // um Takt ohne neue Frage, an gespannter Leine nur sie — fragte jeder Ring, zöge jeder ein Bild hinter sich her
        // (swiftshader, Mess-Wiese: ein Bild 10,7 s GPU, die Karte mit vier Ringen 3,3 s; je Ring gefragt stand das Weltbild
        // der 19 Karten nach 701,7 s und 82 Bildern, je Karte nach 243,4 s und 31). Steht einer ihrer Ringe nicht ganz
        // (`at.offen.frage`), fragt sie wieder: die Queue wächst je Karte um höchstens ihre Ringe.
        const nurHalbe = this._karteLeineStraff(at);
        const buch = this._karteWechselBuch(at);
        if (buch) {
            buch.takte++;
            this._karteWechselStand(at, buch);
        }
        // die offene Ablage zuerst (platz8, A9c): ihre nächsten Scheiben an loser Leine, und kein Takt beginnt eine Karte, bis sie liegt
        // — ihr Takt ist das gezeichnete Bild (`_karteAblageTakt`), nie die Quittung der letzten Scheibe: sie kam erst hinter den Bildern
        // der Leine (Bindung bis Quittung 30–70 ms an der OMEN, Akt 713), und mit EINER Scheibe unterwegs lagen die 32 Karten im Schirm
        // nach 38,4 s neu (mit zwei unterwegs und 20 ms im Modell je Bild nach 19,3 s, Akt 714). Drei Aufträge der Karte dürfen
        // unterwegs sein. Die volle Leine der Bilder hält nur die ZWEITE Gabe desselben Bilds: auf einer Welt, deren Bild selbst die GPU
        // füllt, ist sie fast immer voll (Radeon nach 89587b6612: Bild 50 ms, die 46 Karten im Schirm nach 17,7 s neu) — jedes
        // gezeichnete Bild trägt so seine eine Gabe (`bildMs`), nie mehr
        if (at.ablage) {
            const L = this._gpuLeine;
            const voll = L && this._gpuLeineQueue() && L.imFlug > AnazhRealm.GPU_FRAMES_IM_FLUG;
            const gegeben = !L || at.ablage.bild === L.gerendert; // dieses Bild trug schon seine Gabe
            if ((at.scheibenImFlug | 0) > 2 || (voll && gegeben)) {
                if (buch) buch.leine++;
                return 0;
            }
            this._karteAblageTakt(at);
            // die Bühne zeichnet ins andere Ziel (`_karteBuehne`): derselbe Takt beginnt die nächste Karte, solange nur EINE wartet
            if (at.ablageNach) return 0;
        }
        if (nurHalbe && !(at.offen && !at.offen.frage)) {
            if (buch) buch.leine++;
            return 0;
        }
        const frist = this._bauFrist("karte"); // vor der Arbeit gefragt
        // DIE ZWEITE SCHICHT BACKT IM HINTERGRUND (schnee8, `_jahrDrift`): die Schicht, die die Welt zeigt, backt jede Zelle zuerst in der
        // ganzen Frist; die andere Gestalt des Jahrs (`_karteZweiteBeginnt`) backt aus dem Konto der Scheibe des Buchs (`karteDriftKonto`),
        // solange NUR solche warten — ein heißer Tausch, der allen Zellen ihre zweite Schicht gibt, stellt die Welt nie still (Akt 1025
        // an der OMEN: alle 44 eilig gebacken → Bildzeit 25,0 → 204,8 ms). (karte-puls1: als die Karten jede Stufe neu backten, pulsierte
        // das Buch an 4496 0 ↔ 6,05 ms je Bild.)
        // Band der Profis: ein Impostor backt verteilt neu (Forsyth 2001, Game Programming Gems 2: alle 5–50 Bilder statt jedes).
        const nach =
            Number.isFinite(frist) &&
            q.every((k) => {
                const y = at.zellen.get(k);
                return !y || y.gescheitert || y._jahrDrift === true || (y.gebacken && !y._weltNeu);
            });
        // … EINE Scheibe je Bild: der Zwischen-Takt des Planers (2,3 Takte je Bild) backt den Drift nie — je Takt gefragt nahm die Karte
        // 3,8 ms je Bild (4496, nach dem ersten Tausch dieser Scheibe). Der Neubau eines Gesetz-Wechsels backt in jedem Takt in der Frist
        // (platz8, A9; verworfen an der OMEN: nur im Bild-Takt 8 von 82 Karten in 25 s, Akt 618 — aus einem Konto von 3,3 ms je Takt
        // keine in 100 s, Akt 594); seine Karten zeigen bis dahin die leere Schicht (`_karteSchichtLeeren`)
        if (nach && this._bauFristTakt && this._bauFristTakt.zwischen === true) return 0;
        // DAS KONTO DER ZWEITEN SCHICHT (karte1 9.12.): ein Ring-Schritt ist unteilbar und kostet 4–27 ms (`at.schrittMs`, OMEN Markt) —
        // die feste Scheibe von 1 ms prüfte die Frist erst NACH ihm, und das Buch nahm im stehenden Schirm 1,12 ms je Bild über seiner
        // Scheibe (der frühere Nerv der ruhenden Bücher). Jetzt schreibt jedes Bild des Drifts dem Konto `driftAnteil` der
        // Scheibe des Buchs bei der Änderung dieses Bilds gut (`_scheibeJetzt`, dieselbe Funktion, die der Nerv der Scheibe liest — das
        // Konto des unteilbaren Schritts ist ihr Fall, `scheibeKonto` in dirigent-regler), ein Schritt beginnt erst, wenn das Konto den
        // erwarteten trägt, und das Konto zahlt den ganzen Takt: das Mittel bleibt unter der Scheibe, der Schritt fällt alle 5–50 Bilder
        const D = nach ? at.drift || (at.drift = { konto: 0 }) : null;
        if (D) {
            const erwartet = AnazhRealm.scheibeErwartet(at.schrittMs);
            const gut = this._scheibeJetzt("stoff-karte") * AnazhRealm.KARTE_JAHR.driftAnteil;
            D.konto = AnazhRealm.scheibeKonto(D.konto, gut, erwartet);
            if (!AnazhRealm.scheibeDarf(D.konto, erwartet)) return 0;
        }
        const t0 = performance.now();
        const bis = D ? Math.min(frist, t0 + D.konto) : frist;
        try {
            return this._karteWeltReihe(at, q, bis, frist, nurHalbe);
        } finally {
            if (D) D.konto -= performance.now() - t0;
        }
    }
    // Steht die Karte JETZT im Blick — der Kegel an einem ihrer Leser (`_leserBlick`, sonst der nächste), nie „einmal gesehen“
    _karteImBlick(z) {
        return !!z && this._karteRangVon(z).imBlick;
    }
    // DER RANG ALS GEDÄCHTNIS (Gebot 7, A17): `karteRang` je Zelle, sein Schlüssel trägt jede Eingabe — der Blick (`_ersterBlick`,
    // ein Gegenstand, solange Kamera und Spieler stehen), die Phase des Blicks (`_blickRang`: vor dem Weltbild, Vorhang, Wald
    // offen), die Leser (`_leserV`, studio-bruecke), Drift und Abzug. Gerechnet wird, wenn der Blick oder die Schlange sich
    // ändert, nie je Takt: ein stehender Spieler zahlt je Karte einen Vergleich statt zweier Kegel-Proben.
    _karteRangVon(z) {
        const B = this._ersterBlick();
        const nur = !this.state._weltbildDa || !!this._sprungVorhang || this._ankunftWaldOffen();
        const drift = z._jahrDrift === true;
        const abzug = !!z._abzug;
        const m = z._rang;
        if (m && m.B === B && m.nur === nur && m.v === z._leserV && m.drift === drift && m.abzug === abzug) return m;
        const imBlick =
            (z._leserBlick != null && this._rangImBlick(z._leserBlick)) ||
            (z._leserWo != null && this._rangImBlick(z._leserWo));
        const wert = globalThis.__phytoCore.karteRang(abzug, drift, imBlick, this._karteD2(z));
        return (z._rang = { B, nur, v: z._leserV, drift, abzug, imBlick, wert });
    }
    // die Bedarfs-Weite² der Karte JETZT: der nächste Wartende in seinem Rang (`_foundryAuftragD2`, ohne Leser ∞)
    _karteD2(z) {
        return z && z._leserWo != null ? this._foundryAuftragD2(z._leserWo) : Infinity;
    }
    // die Reihe eines Takts (`_tickKarteWelt`): die Karten der Schlange bis `bis`, die nächste zuerst
    _karteWeltReihe(at, q, bis, frist, nurHalbe) {
        const buch = this._karteWechselBuch(at);
        const blick = buch ? this._karteBlickZeile(at, buch, null) : null;
        // DER RANG AUS DEM SCHIRM (`karteRang`, GLIED Ankunft/Schlange): ein wartender Abzug (das Labor im Tor, `_karteAbzug`)
        // zuerst, dann die Karten, die der Kegel JETZT zeigt (platz8, A9; Satz 8: das erste Bild nach dem Sprung wie kalt geladen),
        // die zweite Schicht des Jahrs (`_jahrDrift`) zuletzt — das Gedächtnis je Zelle (`_karteRangVon`) rechnet nur, was Blick
        // oder Leser änderten; steht die Reihe schon, bleibt es bei einem Gang über die Schlange.
        const rangVon = (k) => {
            const z = at.zellen.get(k);
            return z ? this._karteRangVon(z).wert : 1e31 + 1e30;
        };
        let geordnet = true;
        for (let i = 1, vor = q.length ? rangVon(q[0]) : 0; geordnet && i < q.length; i++) {
            const r = rangVon(q[i]);
            if (r < vor) geordnet = false;
            vor = r;
        }
        if (!geordnet) q.sort((a, b) => rangVon(a) - rangVon(b));
        // die halbe Karte zuerst
        if (at.offen && q.includes(at.offen.z.key)) q.unshift(...q.splice(q.indexOf(at.offen.z.key), 1));
        let n = 0;
        const gezeichnet = () => (this._karteBuehneSatz && this._karteBuehneSatz.versuchN) || 0; // je Bühnen-Zeichnung +1
        // DIE LEINE FRAGT JEDE KARTE BEI IHREM BEGINN, AUCH IM SELBEN TAKT (w19-gang-hitch, Nacharbeit): was eine Karte zeichnete,
        // bindet sich sofort an (`_gpuLeineBinden`), und die nächste beginnt nur an loser Leine — die Frist misst CPU-Zeit, die
        // Leine die Schlange der GPU. Bis hier fragte nur der Anfang des Takts: im ruhenden Loop (Frist ohne Ende) begann EIN Takt
        // jede Karte der Schlange am Stück und legte Minuten swiftshader-Arbeit in die Schlange (CI z289 · z292 · z293, umstellen an
        // die Mess-Wiese: die Leine blieb gespannt, das Panorama und die letzten Karten zeichneten nie, das Weltbild fehlte, und die
        // 90 Würfe außer Blick warteten — „Wald offen 90"); auf main verdeckte das Budget KARTE_WELT_MS (ein Ring je Takt) die Lücke.
        // DIE KARTEN EINES TAKTS SIND EINE ARBEIT AN DER LEINE (w25-ankunft-karte): mit endlicher Frist fragt die Leine den Beginn
        // des Takts (`nurHalbe`), die Frist begrenzt, wie viele Karten er beginnt, und was sie zeichneten, bindet sich EINMAL an,
        // nach der letzten (`onSubmittedWorkDone` nach ihr trägt jede Zeichnung davor). Ohne Ende (der ruhende Loop) fragt die
        // Leine weiter jede Karte bei ihrem Beginn. Bis hier band sich jede Karte für sich, und die nächste desselben Takts fand die
        // Leine gespannt: unter dem Ladeschirm begann je Takt höchstens EINE Karte — die 14 Karten im Blick backten 11,4 → 14,0 s,
        // beim Eintritt ~90 ms der Frist frei, je Karte ~55 ms Haupt-Faden (GTX kalt, f7d88889). Ein Schritt, der nicht ganz stand,
        // beendet den Takt NICHT: der Versuch jeder Karte treibt den Bau der Programme ihrer Art (endete der Takt am ersten, kam die
        // zweite Karte erst 3 s nach der ersten, das Weltbild +1,19 s, a1e54bc9).
        const jeKarte = !Number.isFinite(frist);
        let v = gezeichnet();
        const binden = () => gezeichnet() !== v && (this._karteLeineBinden(at), (v = gezeichnet()));
        for (let i = 0; i < q.length;) {
            const z = at.zellen.get(q[i]);
            if (!z || z.gescheitert || (z.gebacken && !z._weltNeu)) {
                q.splice(i, 1);
                continue;
            }
            // an gespannter Leine nur die begonnene Karte
            if (!(at.offen && at.offen.z === z) && (nurHalbe || (jeKarte && this._karteLeineStraff(at)))) break;
            const e = this._karteWeltBacken(at, z, bis);
            if (buch) this._karteWechselWarte(buch, z, e);
            if (jeKarte) binden();
            // die Ansichten stehen, die Bühne trägt die Ablage: ihre Scheiben gehen in den nächsten Takten; geht die Ablage einer
            // anderen Karte, zeichnet die Bühne diese ins andere Ziel weiter
            if (at.ablageNach || (e === 0 && at.ablage && at.ablage.z === z)) break;
            // null: die L1 reist, ein Bürger der Bühne wartet auf seine Pipeline oder die Bühne trägt eine halbe Karte;
            // 0: ein Ring steht — im Budget backt derselbe Takt den nächsten
            // DIE KARTE, DIE LIEGT (`karteLiegt`): wartet sie über zwei Fristen des Werks ohne Fortschritt, endet sie beim Namen
            const jetzt = performance.now();
            if (e === null && z._liegtSeit == null) z._liegtSeit = jetzt;
            else if (e !== null) z._liegtSeit = null;
            const liegt = AnazhRealm.karteLiegt(z._liegtSeit, jetzt, z._l1Fehl, z._wartGrund);
            if (liegt) {
                q.splice(i, 1);
                if (!z.gebacken) this._karteEndet(z, false); // eine gebackene behält ihre Schicht, nur ihr Neubau fällt
                z._liegtSeit = null;
                z._l1Fehl = 0;
                this._bruchMelden(`KARTE LIEGT: ${z.key} — ${liegt}; sie endet, ${q.length} warten dahinter · Täter: stamm/stoff-karte.js _karteWeltBacken`); // prettier-ignore
                continue;
            }
            if (e === null || e === 0) {
                if (e === null) i++;
                if (performance.now() >= bis) break;
                continue;
            }
            q.splice(i, 1);
            // die Welt zog während des Bakes in eine andere Stufe des Jahrs (`_karteJahrGelegt`): die Karte reiht sich wieder ein
            if (e === true && z._weltNeu && !z.gescheitert) q.push(z.key);
            n++;
            if (performance.now() >= bis) break;
        }
        binden();
        if (blick) {
            const zl = this._karteBlickZeile(at, buch, blick);
            if (zl) zl[5] = n;
        }
        return n;
    }
    // DIE KARTE HAT IHREN EIGENEN PLATZ AN DER LEINE (platz8, A9): die Leine der Bilder hält GPU_FRAMES_IM_FLUG Bilder unterwegs, und der
    // Takt zeichnet das nächste, sobald eines quittiert ist (`_gpuLeineNachholen`) — sie steht so fast immer gespannt. Fragte die Karte
    // DIESE Leine an ihrem Beginn, begann sie nie: nach einem Gesetz-Wechsel an der OMEN (Akt 551, Markt) hielt sie 11 718 von 11 874
    // Takten (98,7 %), 32 Karten im Schirm standen nach 10 s alt, 0,27 Karten/s. Ihr Platz ist EIN Auftrag der Karte unterwegs
    // (`at.imFlug`): eine Karte beginnt, wenn ihr letzter Auftrag quittiert ist und nicht mehr Bilder unterwegs sind, als die Leine
    // trägt — die Schlange der GPU hält höchstens die Bilder und eine Karte (Forsyth 2001, Impostors: neu gebacken verteilt, eine Karte je
    // 5–50 Bilder; nie so viele, dass das Bild hinter ihnen verhungert)
    _karteLeineStraff(at) {
        const L = this._gpuLeine;
        if (!L || !this._gpuLeineQueue()) return false;
        return (at.imFlug | 0) > 0 || L.imFlug > AnazhRealm.GPU_FRAMES_IM_FLUG;
    }
    // … was sie zeichnete, bindet sich an die Leine der Bilder (das Buch der GPU, das nächste Bild wartet) UND an ihren Platz — die
    // Ansichten an `imFlug` (die nächste Karte beginnt erst nach ihnen), die Scheiben der Ablage an `scheibenImFlug` (`_tickKarteWelt`):
    // die Ansichten der nächsten Karte folgen ihnen in der Schlange der GPU, nie warten sie auf ihre Quittung
    _karteLeineBinden(at, platz = "imFlug") {
        const q = this._gpuLeineQueue();
        this._gpuLeineBinden();
        if (!q) return;
        at[platz] = (at[platz] | 0) + 1;
        const buch = this._karteWechselBuch(at);
        const tb = performance.now();
        const los = () => {
            at[platz] = Math.max(0, (at[platz] | 0) - 1);
            if (buch && buch.gpu.length < 4000) buch.gpu.push(+(performance.now() - tb).toFixed(1));
        };
        try {
            q.onSubmittedWorkDone().then(los, los);
        } catch (_e) {
            los();
        }
    }
    // DAS BUCH EINES GESETZ-WECHSELS (platz8, A9): solange eine Karte unter dem alten Gesetz steht, zählt der Takt, worauf sie wartet —
    // die Leine der GPU, die Platte, ihre L1-Gestalt, die Bühne (Programme, eine halbe Karte) — und wann jede neu liegt. → das Buch | null
    _karteWechselBuch(at) {
        const W = at.gesetzWechsel;
        if (!W || !(W.neu > 0) || W.fertigS != null) return null;
        return (
            W.buch ||
            (W.buch = {
                takte: 0,
                leine: 0,
                platte: 0,
                l1: 0,
                buehne: 0,
                frist: 0,
                gelegt: [],
                backMs: [],
                tZuletzt: W.tA, // der erste Abstand trägt das Leeren der Reihen
                zeilen: [], // je Takt des Bakes: [s, CPU ms, Blicke, Zeichen-Aufrufe, KB hoch, Karten, Scheiben der Ablage, Bild ms]
                gpu: [], // je Auftrag der Karte: ms vom Binden bis zur Quittung
                // die Arbeit der Karte in Σ (A46b, `karteArbeitJeBild`): ms Haupt-Faden · ms GPU der Ablage · ms der Bakes und ihre
                // Zahl · die gezeichneten Bilder beim Anlegen (die Leine) · die Bildzeit davor
                arbeitMs: 0,
                gpuMs: 0,
                backSum: 0,
                bild0: this._gpuLeine ? this._gpuLeine.gerendert : -1,
                bildVor: this.state.perfSense ? Math.round(this.state.perfSense.frameMs) || 0 : 0,
            })
        );
    }
    // DIE KOSTEN EINES BLICKS (platz8, A9c): die Zeile eines Takts, der backte — gelesen über `at.blickBuch` (sie überlebt den Wechsel)
    _karteBlickZeile(at, buch, a) {
        const rend = this.state.renderer;
        const U = this._uploadBuckets;
        const hoch = U ? U.b16K[1] + U.b256K[1] + U.b2M[1] + U.gross[1] : 0;
        const dc = (rend.info && rend.info.render && rend.info.render.drawCalls) || 0;
        if (!a) return { t: performance.now(), blicke: at.blickeN | 0, scheiben: at.scheibenN | 0, dc, hoch };
        buch.arbeitMs += performance.now() - a.t; // die Summe trägt jeden Takt, auch über dem Deckel der Zeilen
        if (buch.zeilen.length >= 4000) return null;
        at.blickBuch = buch;
        const ps = this.state.perfSense;
        // die GPU-Zeit je Pass (`_gpuPassFalten`, je Auflösen: ms je Bild über `gpuPassBilder` Bilder) — die Pässe der Bühne beim Namen
        if (ps && ps.gpuPass && ps.gpuPass !== buch.passZuletzt && (buch.pass || (buch.pass = [])).length < 400) {
            buch.passZuletzt = ps.gpuPass;
            buch.pass.push({ s: +((performance.now() - at.gesetzWechsel.t0) / 1000).toFixed(2), n: ps.gpuPassBilder, je: ps.gpuPass, blicke: at.blickeN | 0 }); // prettier-ignore
        }
        buch.zeilen.push([
            +((performance.now() - at.gesetzWechsel.t0) / 1000).toFixed(2),
            +(performance.now() - a.t).toFixed(2),
            (at.blickeN | 0) - a.blicke,
            dc - a.dc,
            Math.round((hoch - a.hoch) / 1024),
            0,
            (at.scheibenN | 0) - a.scheiben,
            ps && Number.isFinite(ps.frameMs) ? Math.round(ps.frameMs) : -1,
        ]);
        return buch.zeilen[buch.zeilen.length - 1];
    }
    // die ms je neu gebackener Karte (der Bake, `_karteWeltBacken`: ein Ruf, dessen Wert niemand nimmt — nie ein Glied des Gesetzes)
    _karteWechselGebacken(at, z, ms) {
        const W = at.gesetzWechsel;
        if (!W || !W.buch) return;
        W.buch.backMs.push(this._karteImBlick(z) ? Math.round(ms) : -Math.round(ms)); // negativ: außer Blick
        W.buch.backSum += Math.abs(ms);
    }
    _karteWechselWarte(buch, z, e) {
        if (e === true) return;
        if (e === 0) return void buch.frist++;
        buch[this._karteWartePlatz(z)]++;
    }
    // der Platz, an dem eine Karte wartet: die Frage an die Platte reist · ihre L1-Gestalt fehlt · die Bühne (Programme, eine halbe Karte)
    _karteWartePlatz(z) {
        if (z._platte === false) return "platte";
        return this._karteL1Fehlt(z) ? "l1" : "buehne";
    }
    _karteL1Fehlt(z) {
        return (
            this._foundryCacheGet(this._foundryKoerperKey(z.preset, z.variant, this._karteStufe(z.preset), z.ov)) ===
            undefined
        );
    }
    // DIE L1 REIST MIT DER PLATTE (A46, `karteL1Vorziehen`): im offenen Wechsel bestellt die wartende Karte ihren Körper schon, während
    // die Platte fragt — derselbe Zug je Schlüssel (`_foundryZug`), den der Bake bei einem Miss danach ohnehin bestellt
    _karteL1Vorziehen(at, z) {
        const W = at.gesetzWechsel;
        const offen = !!W && W.neu > 0 && W.fertigS == null;
        if (!AnazhRealm.karteL1Vorziehen(offen, z._platte === false, offen && this._karteL1Fehlt(z))) return;
        const d2 = z._bedarfD2;
        this._foundryZug(this._foundryKoerperKey(z.preset, z.variant, this._karteStufe(z.preset), z.ov), z.preset, z.variant, this._karteStufe(z.preset), z.ov || undefined, Number.isFinite(d2) ? d2 : undefined, null); // prettier-ignore
    }
    // der Stand nach dem Takt (`karteWechselOffen`, rein): die Sekunde, in der die letzte Karte im Schirm und die letzte überhaupt neu liegt
    _karteWechselStand(at, buch) {
        const W = at.gesetzWechsel;
        const t = performance.now();
        const s = +((t - W.t0) / 1000).toFixed(1);
        // der längste Abstand zweier Takte im Wechsel (ms): das längste Bild, solange er backt
        if (buch.tZuletzt != null) buch.maxMs = Math.max(buch.maxMs || 0, Math.round(t - buch.tZuletzt));
        // … und jeder Abstand über 50 ms mit seiner Sekunde (der Sprung im Neubau, Soll ≤ 50 ms): das Leeren ist der erste
        if (buch.tZuletzt != null && t - buch.tZuletzt > 50 && (buch.lange || (buch.lange = [])).length < 200)
            buch.lange.push([s, Math.round(t - buch.tZuletzt)]);
        // … und wie lange der Takt STAND (A46b): die Summe der Abstände über 250 ms — ein Griff an der Tür, ein Neu-Bau des Shaders;
        // die Lesung nennt sie, damit ein Wechsel, dessen Sekunden eine haltende Tür trägt, nie als Bau der Karte gilt
        if (buch.tZuletzt != null && t - buch.tZuletzt > 250)
            buch.standMs = (buch.standMs | 0) + Math.round(t - buch.tZuletzt);
        W.standMs = buch.standMs | 0;
        buch.tZuletzt = t;
        const o = AnazhRealm.karteWechselOffen(at.zellen.values(), (z) => this._karteGesetz(z._arten), (z) => this._karteImBlick(z), (z) => this._karteWartePlatz(z)); // prettier-ignore
        for (let k = (W.offenJetzt == null ? W.neu : W.offenJetzt) - o.offen; k > 0; k--) buch.gelegt.push(s);
        [W.offenJetzt, W.imSchirmJetzt] = [o.offen, o.imSchirm];
        if (o.imSchirm === 0 && W.imSchirmS == null) W.imSchirmS = s;
        if (o.offen === 0) W.fertigS = s;
        // die Lesung des Wechsels (A46a, `karteWechselZeile`): gebacken n · im Schirm gelegt bis s — ohne Neubau „aus dem Gedächtnis“
        W.gebacken = buch.backMs.length;
        // … und die Arbeit der Karte je gezeichnetes Bild (A46b, `karteArbeitJeBild`, rein): die Zahl, aus der die Scheibe folgt
        const L = this._gpuLeine;
        W.jeBild = L && buch.bild0 >= 0 ? AnazhRealm.karteArbeitJeBild(buch.arbeitMs, buch.gpuMs, L.gerendert - buch.bild0, ((t - W.t0) - W.standMs) / 1000) : null; // prettier-ignore
        if (W.jeBild) W.jeBild.vor = buch.bildVor;
        W.zeile = AnazhRealm.karteWechselZeile(W, W.gebacken);
        // DER NERV DER ARBEIT JE BILD (`karteArbeitRiss`, rein, O(1)): nimmt die Karte im Mittel mehr als das Anderthalbfache ihrer
        // Scheibe im Blick (Haupt-Faden) oder der Gabe der Ablage (GPU), hält sie ihre Frist nicht — EINMAL je Wechsel
        const ueber = !W.arbeitRiss && W.jeBild && AnazhRealm.karteArbeitRiss(W.jeBild);
        if (ueber) {
            W.arbeitRiss = true;
            this._bruchMelden(`KARTE UEBER IHRER SCHEIBE: ${ueber} · Täter: stamm/stoff-karte.js _karteWeltReihe (Frist bis) · _karteAblage (Gabe)`); // prettier-ignore
        }
        // DER NERV DES WECHSELS (`karteWechselRiss`, rein, O(1)): steht eine Karte im Schirm nach der Grenze noch unter dem alten Gesetz,
        // meldet er sich EINMAL je Wechsel mit der Zahl
        const riss = !W.riss && AnazhRealm.karteWechselRiss(s, o.imSchirm, W.imSchirm, AnazhRealm.karteWechselWo(o.wo, buch.frist)); // prettier-ignore
        if (riss) W.rissWo = o.wo;
        if (riss) {
            W.riss = true;
            this._bruchMelden(`KARTE IM SCHIRM NICHT NEU: ${riss} (Gesetz ${W.von} → ${W.zu} · gebacken ${W.gebacken}) · Täter: stamm/stoff-karte.js _tickKarteWelt`); // prettier-ignore
        }
        // DER NERV DER SCHEIBE (`karteBlickRiss`): die Karte im Blick lief mehr als jeden zweiten Takt ohne Frist — EINMAL je Wechsel
        const ohne = !W.blickRiss && o.imSchirm > 0 && AnazhRealm.karteBlickRiss(buch.takte, buch.frist);
        if (ohne) {
            W.blickRiss = true;
            this._bruchMelden(`KARTE IM BLICK OHNE SCHEIBE: ${ohne} · Schwelle 0,5 (vorher 745 von 1 507) · Täter: stamm/dirigent-takt.js BAUER_BLICK karte`); // prettier-ignore
        }
    }
    // der Leser des Tors (BAUER_BLICK `karte`, dirigent-takt): die Karten im Blick des offenen Wechsels (`karteBlickOffen`, rein)
    _karteBlickOffen() {
        return AnazhRealm.karteBlickOffen(this._kartenAtlas && this._kartenAtlas.gesetzWechsel);
    }

    // Die Bühne ruht: ist die Schlange leer, geben ihre Ziele und Rechen-Puffer (~19 MB VRAM mit den Hebungs-Ringen: die
    // Schicht 7,3 · die Sonnen-Kacheln 5,2 · die Rechen-Puffer 6,3) nach KARTE_BUEHNE_RUHE_MS ihren Speicher frei — die nächste
    // Karte legt ihn neu an; Szene, MRT-Knoten und Programme bleiben (sie hängen an den Formaten, nie am Speicher).
    _karteBuehneRuhe() {
        const B = this._karteBuehneSatz;
        if (!B || !B.bereit || performance.now() - B.zuletzt < AnazhRealm.KARTE_BUEHNE_RUHE_MS) return 0;
        for (const rt of [...(B.ziele || [B.ziel]), B.schatten, B.leer])
            if (rt && rt !== (this._kartenAtlas && this._kartenAtlas.rt)) rt.dispose();
        if (B.rechen) for (const b of B.rechen.puffer) b.destroy();
        B.rechen = null;
        B.bereit = false;
        return 0;
    }
    // DAS ZWEITE ZIEL DER BÜHNE (A46c): mit BC zeichnet die Bühne in zwei Ziele im Wechsel (je 7,3 MB) — die Ansichten der nächsten
    // Karte, während die Scheiben die vorige ablegen; das zweite trägt Maß, Formate und Namen des ersten (dieselben Programme)
    _karteZweitesZiel(B) {
        const T = THREE;
        const a = B.ziel;
        const rt = new T.RenderTarget(a.width, a.height, {
            count: 3,
            depthBuffer: true,
            generateMipmaps: false,
            minFilter: T.NearestFilter,
            magFilter: T.NearestFilter,
        });
        rt.depthTexture = new T.DepthTexture(a.width, a.height);
        rt.depthTexture.type = T.FloatType;
        rt.textures.forEach((t, i) => (t.name = a.textures[i].name));
        rt.textures[0].colorSpace = T.SRGBColorSpace;
        if (B.bereit) this.state.renderer.initRenderTarget(rt);
        B.ziele = [a, rt];
    }

    // Die Bühne der Welt-Karte: EINE Szene, EINE Wurzel, EIN Satz Hüllen (Mesh je Teil, wiederverwendet), die Ortho-Kamera
    // der Ansichten und die der Sonne, die Ziele und der MRT-Knoten. Mit BC zeichnet die Karte in die Bühne (eine Schicht
    // voller Größe, die GPU legt sie ab); ohne BC ist das Array-Ziel des Atlas selbst ihr Ziel. Die Sonnen-Kacheln tragen
    // dieselben Formate und Namen — dieselben Programme.
    _karteBuehne(at) {
        // je Renderer EINE Bühne (ihre Ziele und Knoten gehören ihm)
        const rend = this.state.renderer;
        if (this._karteBuehneSatz && this._karteBuehneSatz.rend === rend) return this._karteBuehneSatz;
        const T = THREE;
        const S = T.TSL;
        const SZ = AnazhRealm.KARTE_SONNEN_SICHT;
        const K = SZ.karte;
        const bc = at.fmt === "bc";
        const ziel = (w, h, n) => {
            const rt = new T.RenderTarget(w, h, {
                count: n,
                depthBuffer: true,
                generateMipmaps: false,
                minFilter: T.NearestFilter,
                magFilter: T.NearestFilter,
            });
            rt.depthTexture = new T.DepthTexture(w, h);
            rt.depthTexture.type = T.FloatType;
            return rt;
        };
        const B = {
            szene: new T.Scene(),
            wurzel: new T.Group(),
            kamera: new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 500),
            licht: new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 500),
            huellen: [],
            box: new T.Box3(),
            laub: new T.Box3(), // die Hülle des Laubs der Gestalt (der Kronen-Fuß des Saums)
            mitte: new T.Vector3(),
            farbe: new T.Color(),
            bereit: false,
            zuletzt: 0,
            rechen: null,
            versuch: "", // die Kennung des Bake-Versuchs: die Bau-Frist der Erst-Zeichnung gilt ihm ganz
            versuchN: 0,
            rend,
        };
        B.szene.add(B.wurzel);
        B.ziel = bc ? ziel(at.masse.w, at.masse.h, 3) : at.rt;
        if (bc)
            ["karte-albedo:buehne", "karte-normal:buehne", "karte-licht:buehne"].forEach(
                (n, i) => (B.ziel.textures[i].name = n)
            );
        const namen = B.ziel.textures.map((t) => t.name);
        B.schatten = ziel(K * SZ.richtungen.length, K, 3);
        B.schatten.textures.forEach((t, i) => (t.name = namen[i]));
        for (const rt of [B.ziel, B.schatten]) rt.textures[0].colorSpace = T.SRGBColorSpace;
        // die Lese-Tiefe der Sonnen-Kacheln, solange sie selbst Ziel sind (eine Textur ist nie Ziel und Bindung zugleich)
        B.leer = ziel(4, 4, 1);
        // DIE SONNEN-SICHT DER KRONE (A7-Term, `KARTE_SONNEN_SICHT`): die Krone wirft in der Welt ihren Schatten auf sich
        // selbst, die Karte wirft nie. Je Texel misst die Bühne, welchen Teil des Richtlichts die eigene Krone aus JEDER
        // Richtung der Tafel durchlässt (die Tiefen-Kacheln derselben Krone, 3×3 Abgriffe, im Baum-Raum — sie drehen mit
        // jeder Ansicht), und legt die Sicht als FUNKTION DER RICHTUNG ab: ihr lineares Feld v(d) = c0 + c·d (die erste
        // Ordnung der Kugelflächen-Funktionen, vorberechneter Licht-Transport nach Sloan, Kautz und Snyder 2002), über die
        // Richtungen der Tafel nach kleinsten Quadraten gefittet (`B.fit`). Der Kartenstoff liest das Feld an der Richtung des
        // aktiven Körpers im Baum-Raum (`uSunDir`, Sonne oder Mond, über die EINE Naht) und legt es auf den EMPFANGENEN
        // Schatten (`receivedShadowNode`), nie auf die Albedo: dieselbe Richtung, die die Kaskade an der Gestalt prüft, der
        // Himmel bleibt frei wie an ihr. Bis w14-nadel-licht trug die Sicht zwei Zahlen, den Zenit und das N·L-gewichtete Mittel
        // des 45°-Kranzes, und der Stoff mischte sie nach der Höhe: ein Texel las die Sicht der Richtungen SEINER Normale, nie
        // die des Lichts — die vom Licht abgewandte Krone stand im Licht ihrer eigenen Seite (Radeon, Messort dorf, F6-Linse:
        // die Tanne unter dem Mond der Uhr 0,05, 65° hoch, Karte/Gestalt 1,234 → 1,028; die neun Zeilen 0,93–1,055).
        B.uBaum = S.uniform(new T.Matrix4());
        B.uVP = SZ.richtungen.map(() => S.uniform(new T.Matrix4()));
        B.dirs = SZ.richtungen.map(([h, a]) => {
            const eh = (h * Math.PI) / 180,
                ea = (a * Math.PI) / 180;
            return new T.Vector3(Math.cos(eh) * Math.cos(ea), Math.sin(eh), Math.cos(eh) * Math.sin(ea));
        });
        // DER FIT (kleinste Quadrate): je Richtung j die Gewichte ihrer Sicht in (c0, cx, cy, cz) — (AᵀA)⁻¹ · (1, d_j)
        const AtA = new T.Matrix4();
        AtA.elements.fill(0);
        for (const d of B.dirs) {
            const a = [1, d.x, d.y, d.z];
            for (let i = 0; i < 16; i++) AtA.elements[i] += a[i >> 2] * a[i & 3];
        }
        if (!(Math.abs(AtA.determinant()) > 1e-6))
            throw this._stoffBruch(
                "die Karte: die Richtungen der KARTE_SONNEN_SICHT spannen das lineare Feld der Sicht nicht auf"
            );
        const inv = AtA.invert().elements;
        B.fit = B.dirs.map((d) =>
            [0, 1, 2, 3].map((k) => inv[k] + inv[4 + k] * d.x + inv[8 + k] * d.y + inv[12 + k] * d.z)
        );
        B.tiefe = S.texture(B.leer.depthTexture);
        // DER BIAS DER SONNEN-KACHELN ist das EINE Gesetz der Kaskaden (`_schattenBias`, 0710-12): je Bake aus der Texel-Kante
        // seiner Kacheln (Normale, Tiefe 0..1 — `_karteWeltBacken` schreibt ihn), nie ein Meter-Wert für alle Kronen
        B.uBias = S.uniform(new T.Vector2(0, 0));
        const gpuKoord = this.state.renderer.coordinateSystem === T.WebGPUCoordinateSystem;
        const sicht = S.Fn(() => {
            const nB = S.normalize(B.uBaum.mul(S.vec4(S.normalWorld, 0.0)).xyz).toVar();
            const pB = B.uBaum.mul(S.vec4(S.positionWorld, 1.0)).xyz.add(nB.mul(B.uBias.x)).toVar();
            const c = [0, 1, 2, 3].map(() => S.float(0.0).toVar());
            B.dirs.forEach((d, j) => {
                const q = B.uVP[j].mul(S.vec4(pB, 1.0));
                const u = q.x.mul(0.5).add(0.5);
                const v = gpuKoord ? S.float(0.5).sub(q.y.mul(0.5)) : q.y.mul(0.5).add(0.5);
                const ref = (gpuKoord ? q.z : q.z.mul(0.5).add(0.5)).add(B.uBias.y);
                const px = S.ivec2(
                    S.clamp(u.mul(K).floor(), 1.0, K - 2).add(j * K),
                    S.clamp(v.mul(K).floor(), 1.0, K - 2)
                );
                let vis = S.float(0.0);
                for (let dy = -1; dy <= 1; dy++)
                    for (let dx = -1; dx <= 1; dx++) vis = vis.add(S.step(ref, B.tiefe.load(px.add(S.ivec2(dx, dy)))));
                const sj = vis.div(9.0).toVar();
                c.forEach((ck, k) => ck.addAssign(sj.mul(B.fit[j][k])));
            });
            // das Feld in rgba8: je Beiwert seine Spanne (`KARTE_SONNEN_SICHT.spanne`) auf 0..1
            return S.vec4(...c.map((ck, k) => ck.sub(SZ.spanne[k][0]).div(SZ.spanne[k][1] - SZ.spanne[k][0])));
        })();
        // DIE GANZE NORMALE (F6): die Krone lichtet flip-frei (`_laubStoffNormale`) — durch ihre Lücken zeigt sie Nadeln der
        // Rückseite, deren Normale vom Auge weg steht. Zwei Kanäle tragen die Kugel oktaedrisch (`oktZu`, gelesen in `oktAuf` und
        // im Kartenstoff); bis F6 trugen sie nur xy, die Karte drehte jede Normale zum Bäcker, und das Licht der Rückseite fehlte
        // ihr (Fichte nachts im Himmels-Licht 0,755 ihrer Gestalt, die Gestalt mit zum Auge gedrehten Normalen 0,88).
        const nV = S.normalView;
        const nO = nV.xy.div(nV.x.abs().add(nV.y.abs()).add(nV.z.abs()).max(1e-6));
        const nS = S.vec2(
            S.select(nO.x.greaterThanEqual(0.0), 1.0, -1.0),
            S.select(nO.y.greaterThanEqual(0.0), 1.0, -1.0)
        );
        const nOkt = S.select(nV.z.lessThan(0.0), S.vec2(1.0).sub(nO.yx.abs()).mul(nS), nO);
        // DIE TIEFE JE TEXEL (w4-laub-karte, phyto-core `karteTiefe`): wie weit die Fläche vor der Mitte des Rahmens liegt, im
        // Blick der Ansicht — die Kamera blickt aus `abst` auf die Mitte, ihre Sicht-Tiefe dort ist −abst (`uTiefe`: abst, hW,
        // hH je Karte, `_karteWeltBacken`). Sie reist im vierten Kanal der Normale: die Leere (unten) schreibt ihn auf 1 — ein
        // leerer Texel trägt 1, ein deckender t (die rgba8-Mips mitteln 1 − Deckung · (1 − t), der Stoff teilt durch die
        // Deckung in z).
        B.uTiefe = S.uniform(new T.Vector3(1, 1, 1));
        const tiefe = globalThis.__phytoCore
            .karteTiefe(AnazhRealm._windTsl(S), S.positionView.z.add(B.uTiefe.x), B.uTiefe.y, B.uTiefe.z)
            .clamp(0.0, 1.0);
        // die Leere trägt die Normale als (0, 0, 0, 1): die Deckung reist dort in z; die Sonnen-Sicht als (0, 0, 0, 0) — ihre
        // vier Beiwerte stehen vormultipliziert mit der Deckung, und die Deckung ist das Alpha der Albedo (rgba8: der Stoff
        // teilt durch sie; BC: die Ablage mittelt nur deckende Texel)
        B.mrt = S.mrt({
            [namen[0]]: S.vec4(S.diffuseColor.rgb, 1.0),
            [namen[1]]: S.vec4(nOkt.mul(0.5).add(0.5), 1.0, tiefe),
            [namen[2]]: sicht,
        });
        // DIE LEERE DES ZIELS (z120): vor der ersten Ansicht einer Karte ZEICHNET die Bühne ihr Ziel leer — ein Viereck über das
        // ganze Ziel, Albedo (0, 0, 0, 0), Normale (0, 0, 0, 1) und Sonnen-Sicht (0, 0, 0, 0) —, ihr Pass leert nur die Tiefe. Bis z120 trug
        // das Leeren des Passes die Leere: das WebGL2-Rückend von r184 erreicht mit keinem Leeren (autoClear wie clear()) eine
        // Schicht ≥ 1 des Array-Ziels, eine Zeichnung erreicht sie (gemessen, Radeon WebGL2). Ihre Normale trug w = 0, die Mips
        // der Tiefe (1 − (1 − w)/z) liefen an der Silhouette bis −90 m — jede Karte ab der zweiten Schicht stand hinter allem,
        // was hinter ihr steht (gate:foundry-impostor C7 [rgba8] auf swiftshader: Karte vor der Tafel 0).
        const leer = new T.MeshBasicNodeMaterial({ depthTest: false, depthWrite: false });
        leer.vertexNode = S.vec4(S.positionGeometry.xy, 0.5, 1.0);
        B.leere = {
            szene: new T.Scene().add(
                Object.assign(new T.Mesh(new T.PlaneGeometry(2, 2), leer), { frustumCulled: false })
            ),
            mrt: S.mrt({
                [namen[0]]: S.vec4(0, 0, 0, 0),
                [namen[1]]: S.vec4(0, 0, 0, 1),
                [namen[2]]: S.vec4(0, 0, 0, 0),
            }),
        };
        this._karteBuehneSatz = B;
        return B;
    }

    // Eine Karte im Welt-Renderer backen, JE AUFRUF EIN STÜCK EINES HEBUNGS-RINGS (lod.K3; in Ansichten bis zur EINEN Frist der
    // Bau-Arbeit `_bauFrist`, w16-haenger — bis hier zeichnete ein Aufruf den ganzen Ring am Stück, Sonnen-Kacheln, Leere und V
    // Ansichten: headless Erst-Boot 138–170 ms in EINEM Takt; `at.offen.v` ist die nächste Ansicht): null = die Platte antwortet noch, die L1 reist
    // (bestellt), ihre Programme kompilieren oder die Bühne trägt die halbe Karte einer anderen Zelle (`at.offen`), false =
    // gescheitert, 0 = ein Ring steht, die Karte noch nicht (der nächste Aufruf backt den nächsten), true = gebacken (oder
    // von der Platte gelegt). Der erste Ring trägt die Sonnen-Kacheln — ein Schritt kostet so viel wie die Karte mit einem
    // Ring, nie das Vielfache (`schrittMs`).
    // DIE PLATTE ZUERST (pipeline.K4 Stufe 2): die BC-Karte einer Art liegt unter dem Gesetz-SHA ihrer Kerne und dem Stempel
    // des Wirts auf der Platte der Schale (`_foundrySchale`, Frage `karte`): ein Treffer legt ihre Bytes in die Schicht — ohne
    // L1, Bühne und Programme; ein Miss backt, und die Ablage reicht dieselben Bytes zurück in den Faden (`_karteAblage`).
    // `z._platte`: undefined = ungefragt, false = die Frage reist, null = backen, sonst der Treffer.
    // DIE PLATTE FRAGT DER ERSTE LESER (w25-ankunft-foundry): die Frage geht mit dem Rang des Lesers ins Werk, sobald er die
    // Zelle verlangt (`_foundryBuildImpostorFlat`), nie erst, wenn der Karten-Takt die Zelle erreicht — an gespannter Leine
    // und nach der Frist steht der Takt hinter der begonnenen Karte, und die Frage reiste in den Weg ihres Bakes (GTX kalt,
    // 4f86fbe6: die Mammut-Karte angelegt 8,04 s, gefragt 14,35 s, gebacken 14,97 s; das Werk leer ab 10,5 s, seine Schlange
    // erst 0,3–1 s vor dem Bild). `jahr`: die Stufe des Jahrs, die der Bake liest (ohne: die der Welt); die Platte trägt
    // die Karte EINER Stufe (ihr Wert nennt sie, `_foundrySchale`) — eine andere ist ein Miss. Nur BC trägt die Platte.
    _kartePlatteFragen(z, jahr) {
        const at = this._impostorAtlas();
        if (!at || at.fmt !== "bc" || z._abzug || z._platte !== undefined || !this._foundry) return;
        const j = jahr || this._karteJahrDurchgang(z);
        z._platte = false;
        // DER REST TRÄGT DAS GESETZ DES BAKES (karte2, `_karteGesetz`): der Stempel des Wirts trägt nur die Engine, nie das Buch, das die
        // Seite getauscht hat — bis hier fragte und legte ein heißer Tausch des Bakes unter dem Rest des alten Gesetzes
        z._platteGesetz = this._karteGesetz();
        const frage = {
            type: "karte",
            presetId: z.preset,
            platte:
                "fimp|bc|" +
                this._foundryPlattenRest(z.key) +
                (z._jahrSchicht === "kahl" && !z._abzug ? "|kahl" : "") +
                "|g" +
                z._platteGesetz, // die kahle Schicht liegt neben der vollen
            jahr: j.stufe,
        };
        const wort = `FOUNDRY TIMEOUT: karte(${z.key}) nach 45 s Arbeit ohne Reply → sie backt`;
        const g = z._platteGesetz;
        // DER RANG DER FRAGE LEBT (A46b): die Wahl der Foundry liest ihn je Wahl (`_foundryAuftragD2`) — als Zahl beim Fragen gehalten,
        // wartete die Frage nach einer Reise mit dem Weg² des alten Orts hinter jedem nahen Körper der Ankunft
        this._foundryAuftrag(this._foundry, "krt", frage, () => z._bedarfD2, 45000, wort).then((m) => {
            // DIE ANTWORT TRÄGT DAS GESETZ IHRER FRAGE (platz8, A9): wechselte das Gesetz, während sie reiste, fragte die Zelle neu
            // (`_karteGesetzFolgt`) — die alte Antwort legte sonst die Bytes des alten Gesetzes unter dem Namen des neuen
            if (z._platteGesetz !== g || z._platte !== false) return;
            z._platte = (m && m.karte) || null;
            z._platteJahr = j;
            z._liefer = m && m.liefer;
        });
    }
    // `bis`: das Ende der Arbeit dieses Schritts (der Bäcker der Welt, `_tickKarteWelt`: die Frist oder die Scheibe des Drifts)
    _karteWeltBacken(at, z, bis) {
        const rend = this.state.renderer;
        const bc = at.fmt === "bc";
        // DAS JAHR DIESES BAKES (`_karteJahr`): die Stufe der Welt, die der erste Ring liest — die Ringe danach backen in ihr
        // (`at.offen.jahr`), auch wenn die Welt inzwischen weiterzog (der Jahres-Takt bestellt die Karte dann neu). Der Abzug
        // des Labors backt die Sommer-Stufe: sein Stoff legt sein eigenes Jahr auf die Karte (worlds/terrain).
        const jahr = (at.offen && at.offen.z === z && at.offen.jahr) || this._karteJahrDurchgang(z);
        // … und sein GESETZ (karte2, `_karteGesetz`): die Fassung, unter der der erste Ring backt — sie ist der Schlüssel der Schicht
        const gF = (at.offen && at.offen.z === z && at.offen.gesetz) || this._karteGesetz();
        const zi = this._karteLage(z); // die Schicht dieses Durchgangs (die erste, dann die zweite; nach einem Gesetz die ihrer Gestalt)
        // ein Abzug liest die Bühne: die Platte trägt nur BC-Bytes, die Karte backt
        if (z._abzug) z._platte = null;
        if (bc && z._platte !== null) {
            this._kartePlatteFragen(z, jahr); // fragte sie ihr Leser nicht, fragt sie der Bake
            if (z._platte === false) return (this._karteL1Vorziehen(at, z), (z._wartGrund = "die Platte reist"), null);
            const k = z._platte;
            // die Lage der Bytes ist ein Gedächtnis ihres Plans: Maß, Ringe, Ansichten und das Karten-Gesetz im Schlüssel (karte2)
            const lage = this._gpuGedaechtnis(at, "lage", this._kartePlanSchluessel(at), () => this._karteRechenPlan(at, true)); // prettier-ignore
            if (!this._karteGpuTexturen(at)) for (const t of this._karteTexturen(at)) rend.initTexture(t);
            const ziele = this._karteGpuTexturen(at);
            z._platte = null;
            const t0 = performance.now();
            if (ziele && k.bytes && k.bytes.byteLength === lage.ausB) {
                for (const q of lage.kopien)
                    rend.backend.device.queue.writeTexture(
                        { texture: ziele[q.tex], mipLevel: q.mip, origin: { x: 0, y: 0, z: zi } },
                        k.bytes,
                        { offset: q.off, bytesPerRow: q.zeileB, rowsPerImage: q.zeilen },
                        { width: q.w, height: q.h, depthOrArrayLayers: 1 }
                    );
                this._foundryLiefer(this._foundry, "platte", "karte", z._liefer, performance.now() - t0);
                if (k.frame && typeof k.frame.arten === "string") z._arten = k.frame.arten; // die Arten der Gestalt, die die Platte nennt
                this._karteJahrGelegt(z, z._platteJahr || jahr, z._platteGesetz); // die Bytes tragen das Gesetz ihres Rests
                z._deckung = this._karteDeckung(k.bytes, lage.kopien, at.ringe.ringe); // der Nerv: Laub je Ring
                if (!z.gebacken) this._karteGebacken(z, k.frame);
                this._karteNerv(at, "Platte");
                return true;
            }
        }
        if (bc && !this._karteRechner()) return ((z._wartGrund = "die Programme der Ablage kompilieren"), null);
        // die Quelle der Karte: die Höhen-Stufe ihrer Art (`_karteStufe`)
        const lod = this._karteStufe(z.preset);
        const key = this._foundryKoerperKey(z.preset, z.variant, lod, z.ov);
        const g = this._foundryCacheGet(key);
        if (g === undefined) {
            const wo = Number.isFinite(z._bedarfD2) ? z._bedarfD2 : undefined;
            const zug = this._foundryZug(key, z.preset, z.variant, lod, z.ov || undefined, wo, null);
            // jede Antwort ohne Körper zählt (`karteLiegt`): der Zug cacht nie null, ohne Zählung fragte die Zelle ohne Ende neu
            if (zug && zug !== z._l1Zug) {
                z._l1Zug = zug;
                const fehl = () => (z._l1Fehl = (z._l1Fehl | 0) + 1);
                zug.then((ok) => ok === false && fehl(), fehl);
            }
            z._wartGrund = `die L1 ${key} reist`;
            return null;
        }
        if (!g || !g.children || !g.children.length) {
            this._karteEndet(z, false);
            this._stoffBruch(`die Karte ${z.key}: keine Gestalt ${key} — die Fernstufe bleibt leer`);
            return false;
        }
        const T = THREE;
        const core = globalThis.__phytoCore;
        const SZ = AnazhRealm.KARTE_SONNEN_SICHT;
        const B = this._karteBuehne(at);
        if (at.fmt === "bc" && !B.ziele) this._karteZweitesZiel(B);
        // die Pässe der Bühne beim Namen im Buch der GPU-Zeit (`_gpuPassName`: einmal:karte-ansicht · karte-sonne · karte-leere)
        [B.kamera.name, B.licht.name, B.leere.szene.name] = ["karte-ansicht", "karte-sonne", "karte-leere"];
        z._wartGrund = "die Bühne trägt eine andere Karte";
        if (at.offen && at.offen.z !== z) return null; // die Bühne trägt die halbe Karte einer anderen Zelle
        // … oder zwei Karten warten auf ihre Scheiben: die eine geht, die nächste liegt gezeichnet im anderen Ziel (`_karteAblageTakt`)
        z._wartGrund = "ihre Ablage geht in Scheiben";
        if (at.ablageNach || (at.ablage && at.ablage.z === z)) return null; // die eigene Karte geht schon in Scheiben
        z._wartGrund = "ein Bürger der Bühne wartet auf seine Pipeline";
        // fiel die Bühne zwischen zwei Ringen (Ruhe, ein anderer Renderer), beginnt die Karte beim ersten
        if (at.offen && (at.offen.B !== B || !B.bereit)) at.offen = null;
        // DIE ZWEI ZIELE IM WECHSEL (Akenine-Möller/Haines/Hoffman 2018, Real-Time Rendering 4. Aufl. §2.1: der Durchsatz einer
        // Pipeline ist ihre langsamste Stufe, nie die Summe): die Ansichten der nächsten Karte zeichnen ins andere Ziel, während die
        // Scheiben der vorigen ihr Ziel noch lesen — die Bühne wartet nicht mehr auf die Ablage (Durchsatz = die langsamste Stufe)
        if (!at.offen && B.ziele && at.ablage && at.ablage.ziel === B.ziel)
            B.ziel = B.ziele[B.ziele[0] === B.ziel ? 1 : 0];
        this._karteZielNerv(B, at, z);
        const iR = at.offen ? at.offen.r : 0; // der Ring dieses Schritts
        // DIE SCHRITTE DES RINGS (w16-haenger): im ersten Ring je Richtung eine Sonnen-Kachel und die Leere (`kopf`), dann die V
        // Ansichten — `v0` ist der erste Schritt dieses Aufrufs, `vBis` der des nächsten (der Ring steht, wenn er kopf + V ist)
        const kopf = iR === 0 ? B.dirs.length + 1 : 0;
        const v0 = at.offen ? at.offen.v | 0 : 0;
        const frist = bis === undefined ? this._bauFrist("karte") : bis;
        let vBis = kopf + at.V;
        const ringe = at.ringe.ringe;
        const ring = ringe[iR];
        const t0 = performance.now();
        // DIE GESTALT BLEIBT AUF DER BÜHNE (A46c, ein Gedächtnis mit Schlüssel Zelle · Gestalt · Bühne): der zweite Schritt einer Karte
        // baute Hüllen, Rahmen-Scan, Box und Laub der Gestalt neu, die der erste schon gelegt hatte — der feste Preis je Schritt
        // (Leiserson et al. 2020, Science 368: die Arbeit, die eine Schleife je Durchgang wiederholt, fällt vor die Schleife)
        const S = at.offen && AnazhRealm.karteBuehneHaelt(B.stand, z, g, B.wurzel.children.length) ? B.stand : null;
        if (at.offen && !S) this._karteBuehneNerv(B, z, g);
        B.wurzel.rotation.set(0, 0, 0);
        let rad2 = S ? S.rad2 : 0;
        if (!S) {
            // die Gestalt auf die Bühne: dieselben Geometrien und Stoffe, die die Welt zeichnet
            B.wurzel.clear();
            B.stand = null;
            let h = 0;
            const laub = []; // die Laub-Hüllen: ihr tiefster Punkt ist der Kronen-Fuß des Saums (`_karteSaumVon`)
            z._jahrArten = this._karteJahrArten(g); // die Arten, deren Jahr die Gestalt liest: der Schlüssel des Jahres-Takts
            const arten = new Set(); // die Stoff-Arten der Gestalt (`foundryKind`): die Eingabe ihrer Fassung (`_karteGesetz(arten)`)
            let artLos = false; // ein Teil ohne Art: die Gestalt liest, was die ganze Fassung trägt
            for (const c of g.children) {
                if (!c.isMesh || c.isInstancedMesh || !c.geometry || !c.material) continue;
                // der Wurf-Teil (S3 `teil: "schatten"`) lebt nur in den Kaskaden — das Auge sieht ihn nie
                if (c.userData && typeof c.userData.__teil === "string") continue;
                const m = B.huellen[h] || (B.huellen[h] = new T.Mesh());
                h++;
                if (m.geometry !== c.geometry) {
                    m.geometry = c.geometry;
                    AnazhRealm._renderObjekteFolgen(m); // die Hülle des letzten Baus hält ihre Geometrie nicht (`_renderObjekteFolgen`)
                }
                m.material = c.material;
                // DER NERV DER HÜLLE (Regel 6): backt die Karte den Stoff einer fremden Art, trägt die Fassung seine Zweige nicht — einmal je Art
                const art = c.material.userData && c.material.userData.foundryKind;
                this._karteArtNerv(art, z.key);
                if (typeof art === "string" && art) arten.add(art);
                else artLos = true;
                m.matrixAutoUpdate = false;
                m.matrix.copy(c.matrix);
                m.frustumCulled = false;
                B.wurzel.add(m);
                // die Sippe ist die EINE Material-Identität des Gesetzes (phyto-core `budgetStoff`): sie beginnt mit der Art
                if (/^foliage/.test(c.userData.__sippe || "")) laub.push(m);
                rad2 = core.scanRadialXZ(c.geometry.attributes.position.array, rad2);
            }
            // DER NERV DER ARTEN (`karteArtenTragen`, rein, O(1)): die Platte nannte die Arten der Gestalt, ihr Bau backt andere — dann trug
            // die Fassung der gelegten Schicht nicht ihre Eingaben
            const satz = AnazhRealm.karteArtenSatz(arten, artLos);
            this._karteArtenNerv(z, satz);
            z._arten = satz;
            B.wurzel.updateMatrixWorld(true);
            B.laub.makeEmpty();
            for (const m of laub) B.laub.expandByObject(m);
            B.stand = { z, g, h, rad2, satz, jahrArten: z._jahrArten, box: B.box.setFromObject(B.wurzel).clone() };
        } else {
            z._jahrArten = S.jahrArten;
            z._arten = S.satz;
            B.wurzel.updateMatrixWorld(true);
        }
        const vor = {
            rt: rend.getRenderTarget(),
            face: rend.getActiveCubeFace(),
            mip: rend.getActiveMipmapLevel(),
            mrt: rend.getMRT(),
            ac: rend.autoClear,
            acf: rend.autoClearColor,
            farbe: rend.getClearColor(B.farbe),
            alpha: rend.getClearAlpha(),
        };
        const box = B.box.copy(B.stand.box);
        const fr = core.impostorFrame(box.max.y, Math.sqrt(rad2));
        // DER RING DER HEBUNG (lod.K3): die Kamera blickt aus der Hebung e auf die Mitte des Rahmens (Stammachse, halfH), ihr
        // Ausschnitt deckt den Zylinder des Rahmens (phyto-core `karteRingHalbe`, dieselbe Formel liest der Stoff); der Ring 0°
        // ist der waagrechte Blick
        const e = (ring.hebung * Math.PI) / 180;
        const abst = Math.max(fr.halfW * 2.5, box.max.y) + 40;
        B.uTiefe.value.set(abst, fr.halfW, fr.halfH); // die Tiefe je Texel misst von der Mitte des Rahmens (`karteTiefe`)
        const hh = core.karteRingHalbe(core.WIND_ZAHLEN, fr.halfH, fr.halfW, e);
        const cam = B.kamera;
        cam.left = -fr.halfW;
        cam.right = fr.halfW;
        cam.top = hh;
        cam.bottom = -hh;
        cam.up.set(0, Math.cos(e), -Math.sin(e));
        cam.position.set(0, fr.halfH + abst * Math.sin(e), abst * Math.cos(e));
        cam.lookAt(0, fr.halfH, 0);
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld(true);
        // Die Bühne hält still, was keine Gestalt ist: Wind, die zeitliche Laub-Kante, die Durchsicht (die Stufen-Maske hält
        // `_buehneRender`) — danach zurück auf den Welt-Stand.
        const lu = this.state.lodUniforms;
        const wu = this.state.windUniforms;
        const halt = [];
        const still = (u, setze) => {
            if (!u) return;
            halt.push([u, u.value && u.value.clone ? u.value.clone() : u.value]);
            setze(u.value, u);
        };
        still(wu && wu.uWindStrength, (w, u) => (u.value = 0));
        // DAS JAHR IST EIN EINGANG DES BAKES (w21-laub-jahr-fern): die Bühne zeichnet die Gestalt mit DEMSELBEN Stoff wie die
        // Welt, und die Uniformen des EINEN Jahrs (`uLaubPraesenz`, `uSeasonMul`) stehen auf der Stufe der Karte (`_karteJahr`):
        // jedes Blatt zieht sich um ihre Präsenz auf seine Mitte (`_jahrLage`), die Rinde bleibt — im Winter backt die Karte die
        // kahlen Äste ihrer Gestalt, die Nadel steht —, und das Laub trägt ihre Tönung. Die Stufe ist eine Funktion der Phase:
        // zwei Bakes derselben Stufe sind byte-gleich (bis w8 backte die Karte die driftende Tönung: 128 581 Albedo-Bytes wichen
        // um bis zu 5 Stufen ab). Bis w21 backte sie Sommer (Präsenz 1), und ihr Stoff hob im Winter nur die Alpha-Schwelle um
        // (1 − Präsenz) × 0,5 — was dicht deckte, blieb stehen: die ferne Krone im Winter voll, die nahe kahl.
        const su = this.state.seasonUniforms;
        still(su && su.uLaubPraesenz, (w) => w.set(jahr.praesenz.x, jahr.praesenz.y, jahr.praesenz.z));
        still(su && su.uSeasonMul, (w) => w.setRGB(jahr.mul.r, jahr.mul.g, jahr.mul.b));
        // … und die Wärme der Stufe (jahreslauf#2, `uLaubJahr`): die Karte backt das Laub JE ART ihrer Gestalt (`_jahrLage`)
        still(su && su.uLaubJahr, (w) => w.set(jahr.laubJahr.g, jahr.laubJahr.herbst));
        // … und ihr Herbst (jahreslauf#2, `uHerbst`): die Karte backt das Laub im Ton SEINER Art (`_foundryTreeMaterial`)
        still(su && su.uHerbst, (w, u) => (u.value = jahr.herbst));
        // … und trocken: die Nässe der Welt (`atmoUniforms.naesse`, wetter.K2) dunkelt die Albedo jedes Foundry-Stoffs — Regen
        // backte sonst in die Karte (Nässe 1 und Winter-Tönung bewegten 320 085 Albedo-Bytes der Fichte, gehalten 0)
        const au = this.state.atmoUniforms;
        still(au && au.naesse, (w, u) => (u.value = 0));
        still(lu && lu.uLaubKante, (w) => (w.y = 0));
        still(lu && lu.uKamNah, (w) => w.setScalar(-AnazhRealm.KAMERA_DURCHSICHT.saumM));
        still(lu && lu.uKamZiel, (w) => w.set(lu.uKamAuge.value.x, lu.uKamAuge.value.y, lu.uKamAuge.value.z, 0));
        // … und die Laub-Farbe an ihrer eigenen Stufe (wetter 8, erleben.bild.ferne; `uBlattOktave`): die Welt liest die Farbe
        // des Blatt-Atlas zwei Oktaven über der Deckung (K20, gegen das Flimmern am Schirm) — die Bühne trug das in die Albedo,
        // und jede Laub-Karte las die Farbe des Baum-Zweigs auf seiner Stufe 5 (16 Texel je Zelle): Blatt-Struktur der Albedo
        // (Anteil der deckenden Texel mit > 20 % Helligkeits-Sprung zum Nachbarn, Ring 0°, Stufe 0) eiche · buche · birke · erle
        // 0,13–0,16 gegen 0,47–0,49 am Blatt-Atlas auf der Stufe des Abzugs (2–3). Die Karte filtert selbst (deckungstreue
        // Mips): ihr Texel ist das Pixel. Maß der Profis: BaseColor und Normale tragen das Impostor, je Ansicht ≈ 170 px
        // (Epic Impostor Baker: 2048er Atlas, 12 × 12 Ansichten; Brucks, Octahedral Impostors 2018).
        still(lu && lu.uBlattOktave, (w, u) => (u.value = 0));
        if (!B.bereit) {
            for (const rt of bc ? [...B.ziele, B.schatten, B.leer] : [B.schatten, B.leer]) rend.initRenderTarget(rt);
            B.bereit = true;
        }
        if (!bc && !at.rtBereit) {
            rend.initRenderTarget(at.rt); // die Mip-Kette steht vor dem ersten Bake
            at.rtBereit = true;
        }
        const K = SZ.karte;
        const V = at.V;
        const dreh = (Math.PI * 2) / V;
        const letzter = iR === ringe.length - 1;
        // die Zelle der Peilung a im Ring: τ Ansichten je Zeile, je (cw/τ) × (ch/τ) (phyto-core `karteRinge`)
        const tR = ring.teiler,
            bw = at.cw / tR,
            bh = at.ch / tR;
        // DIE PROGRAMME ENTSTEHEN IN DER ERST-ZEICHNUNG (`_configureRenderer`, der EINE Ort der Klasse): die Bühne zeichnet
        // wie die Welt — ein Bürger, dessen Knoten die Bau-Frist verschob oder dessen Pipeline noch im Bau steht, zeichnet
        // nicht. Dann ist die Karte nicht ganz: sie wird nicht abgelegt und backt im nächsten Takt neu (null) — der
        // Haupt-Faden kompiliert nie synchron, keine Karte steht halb.
        const E = this._erstZeichnungStand();
        const offen = E.wartetN + E.verschoben;
        B.versuch = "karte|" + ++B.versuchN;
        let ganz = false;
        let [tS, tE, bl0] = [t0, t0, at.blickeN | 0];
        try {
            rend.setMRT(B.mrt);
            rend.setClearColor(0x000000, 0);
            // die Sonnen-Kacheln: die Krone aus jeder Richtung (Baum-Raum, Drehung 0), ihre Tiefe liest danach die Sicht — die
            // ersten Schritte des ersten Rings (unten, `kopf`); die Ringe danach lesen dieselben Kacheln (die Bühne gehört der Zelle
            // bis zum letzten Ring)
            B.tiefe.value = B.leer.depthTexture;
            const R = Math.max(fr.halfW, fr.halfH) * 1.15;
            B.mitte.set(0, fr.halfH, 0);
            const L = B.licht;
            Object.assign(L, { left: -R, right: R, top: R, bottom: -R, near: 0.1, far: R * 6 });
            L.coordinateSystem = rend.coordinateSystem;
            // der Bias der Kacheln nach dem Gesetz der Kaskaden (`_schattenBias`): die Texel-Kante 2R/K, die Tiefe der Box
            const texel = (2 * R) / K;
            B.uBias.value.set(
                this._schattenNormalBias(texel),
                (-AnazhRealm.SCHATTEN_KASKADE.tiefeTexel * texel) / (L.far - L.near)
            );
            // das Ziel der Karte: BC die Bühne (die Ablage legt sie in ihre Schicht), rgba8 ihre Schicht im Array-Ziel
            const schicht = bc ? 0 : zi;
            [tS, bl0] = [performance.now(), at.blickeN | 0];
            for (let s = v0; s < kopf + V; s++) {
                const j = s,
                    v = s - kopf;
                if (j < kopf - 1) {
                    // die Sonnen-Kachel j: die Krone aus Richtung j (Baum-Raum, Drehung 0), ihre Tiefe liest danach die Sicht
                    const d = B.dirs[j];
                    B.tiefe.value = B.leer.depthTexture;
                    L.position.copy(B.mitte).addScaledVector(d, R * 3);
                    if (Math.abs(d.y) > 0.99) L.up.set(1, 0, 0);
                    else L.up.set(0, 1, 0);
                    L.lookAt(B.mitte);
                    L.updateMatrixWorld(true);
                    L.updateProjectionMatrix();
                    B.uVP[j].value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse);
                    B.schatten.viewport.set(j * K, 0, K, K);
                    rend.autoClear = j === 0;
                    rend.setRenderTarget(B.schatten);
                    this._buehneRender(rend, B.szene, L, "Karten-Sonne");
                } else if (v < 0) {
                    // DIE LEERE (`B.leere`): gezeichnet über das ganze Ziel, der Pass leert nur die Tiefe
                    for (const t of B.ziel.textures) t.generateMipmaps = false;
                    B.ziel.viewport.set(0, 0, B.ziel.width, B.ziel.height);
                    rend.setMRT(B.leere.mrt);
                    rend.autoClear = true;
                    rend.autoClearColor = false;
                    rend.setRenderTarget(B.ziel, schicht);
                    this._buehneRender(rend, B.leere.szene, cam, "Karten-Leere");
                    rend.autoClearColor = vor.acf;
                    rend.setMRT(B.mrt);
                } else {
                    // Ansicht v des Rings = die Gestalt aus Peilung v·360/V unter seiner Hebung (Kamera fest, Gestalt
                    // gegengedreht) in ihrer Zelle; WebGPU zeichnet von oben — der Stoff liest gespiegelt
                    B.tiefe.value = B.schatten.depthTexture;
                    B.wurzel.rotation.y = -v * dreh;
                    B.wurzel.updateMatrixWorld(true);
                    B.uBaum.value.makeRotationY(v * dreh); // Welt → Baum
                    rend.autoClear = false; // die Schicht steht leer (die Leere des ersten Rings)
                    const zx = (v % tR) * bw,
                        zy = ring.y + Math.floor(v / tR) * bh;
                    B.ziel.viewport.set(zx, zy, bw, bh);
                    // rgba8: die Mips nach der letzten Ansicht des letzten Rings (BC: die Ablage)
                    if (!bc) for (const t of B.ziel.textures) t.generateMipmaps = letzter && v === V - 1;
                    rend.setRenderTarget(B.ziel, schicht);
                    this._buehneRender(rend, B.szene, cam, "Karten-Bühne");
                }
                at.blickeN = (at.blickeN | 0) + 1;
                if (s + 1 < kopf + V && performance.now() >= frist) {
                    vBis = s + 1;
                    break;
                }
            }
            ganz = E.wartetN + E.verschoben === offen;
        } finally {
            tE = performance.now();
            if (!bc) for (const t of at.rt.textures) t.generateMipmaps = true;
            for (const rt of [B.ziel, B.schatten]) rt.viewport.set(0, 0, rt.width, rt.height);
            rend.setRenderTarget(vor.rt, vor.face, vor.mip);
            rend.setMRT(vor.mrt);
            rend.autoClear = vor.ac;
            rend.autoClearColor = vor.acf;
            rend.setClearColor(vor.farbe, vor.alpha);
            for (const [u, w] of halt) {
                if (u.value && u.value.copy && typeof w === "object") u.value.copy(w);
                else u.value = w;
            }
        }
        // DER PREIS DES SCHRITTS beim Namen (A46c): fest (Bühne, Uniformen, Zurücksetzen) gegen die Blicke, im Buch des Wechsels
        const WB = this._karteWechselBuch(at);
        if (WB)
            AnazhRealm.karteSchrittBuchen(WB, tS - t0 + (performance.now() - tE), tE - tS, (at.blickeN | 0) - bl0, !!S);
        if (!ganz) {
            if (at.offen) at.offen.frage = true; // ihr nächster Ring fragt wieder die Leine (`_tickKarteWelt`)
            return null;
        }
        const summe = at.offen ? at.offen.ms : 0;
        (at.schrittMs || (at.schrittMs = [])).push(+(performance.now() - t0).toFixed(2));
        if (vBis < kopf + V || !letzter) {
            const halb = vBis < kopf + V;
            at.offen = { z, B, r: halb ? iR : iR + 1, v: halb ? vBis : 0, ms: summe + performance.now() - t0, jahr, gesetz: gF }; // prettier-ignore
            return 0;
        }
        at.offen = null;
        // `koerper`: der Rest des Körpers, aus dem dieser Bake las — die Schale hängt die Karte an dessen Kerne (`kerneVon`). Die Platte
        // nimmt die Bytes nur unter dem Gesetz, unter dem jeder Ring backte UND der Rest gefragt war (karte2): wechselte es mitten im Bake,
        // trügen die Bytes zwei Gesetze unter dem Namen des einen
        const platte = z._liefer &&
            z._platteGesetz === gF &&
            gF === this._karteGesetz() && {
                preset: z.preset,
                rest: z._liefer.rest,
                koerper: this._foundryPlattenRest(key), // der Rest auf der Platte: ohne die Zahl des Tauschs
                frame: { halfW: fr.halfW, halfH: fr.halfH, arten: z._arten || null }, // die Arten: der Schlüssel der Schicht beim Legen

                jahr: jahr.stufe,
            };
        // der Abzug des Labors liest die Schicht, bevor die nächste Karte die Bühne trägt (`_karteAbzug`)
        if (z._abzug) this._karteAbzugLesen(z, bc ? B.ziel : at.rt, bc ? 0 : zi, fr, at);
        B.zuletzt = performance.now();
        const A = { z, B, ziel: B.ziel, idx: zi, platte, jahr, gF, fr, ms: summe + B.zuletzt - t0, i: 0, bild: -1, bildMs: 0 }; // prettier-ignore
        if (!bc) {
            this._karteAblageFertig(at, A);
            return true;
        }
        // die Ablage geht in Scheiben (`_karteAblageTakt`): die erste, sobald die Leine die Ansichten quittiert hat, die Karte liegt mit
        // der letzten — bis dahin trägt die Bühne sie, und die Karte steht in der Schlange (0: die Reihe endet, `_karteWeltReihe`)
        A.saum = this._karteSaumVon(at, z, fr, B.laub);
        A.plan = this._gpuGedaechtnis(B, "rechen", this._kartePlanSchluessel(at), () => this._karteRechenPlan(at)); // prettier-ignore
        if (at.ablage)
            at.ablageNach = A; // die vorige geht noch in Scheiben: diese wartet gezeichnet im anderen Ziel
        else at.ablage = A;
        return 0;
    }

    // DER ABZUG DER KARTE (pipeline.K2 — EIN Bäcker): das Labor der Bäume (worlds/terrain, three r128) backt nie selbst; seine
    // Fernstufe trägt die Karte, die DIESER Bäcker für dieselbe Gestalt backt (Art, Gestalt g der Welt, ohne Prägung — der Wald
    // des Labors pflanzt die Gestalten der Welt). Bis w8 backte das Labor mit `bakeImpostorAtlas` (r128, ein Ring, Albedo aus
    // einem Halbkugel-Licht, Normale aus MeshNormalMaterial) einen Zwilling: die Karte aus Studio und Welt war nie byte-gleich.
    // Die Zelle der Welt backt neu (`_weltNeu`, an der Platte vorbei: sie trägt nur BC); nach ihrem letzten Ring liest die
    // Bühne die Schicht (`_karteAbzugLesen`). Rückgabe: { art, gestalt, frame, w, h, V, ringe, oben, albedo, normale } — die
    // Bytes der Schicht wie gebacken (rgba8, Zeilen in der Reihe des Renderers: `oben` = Zeile 0 oben).
    _karteAbzug(preset, gestalt) {
        const rend = this.state.renderer;
        if (!rend || rend._isHeadlessNull || !this.state.rendererReady)
            return Promise.reject(this._stoffBruch("die Karte: der Abzug braucht den Welt-Renderer"));
        const z = this._foundryEnsureImpostorRecord(preset, gestalt, null);
        if (!z) return Promise.reject(this._stoffBruch(`die Karte ${preset}|${gestalt}: keine Zelle`));
        if (z.gescheitert) return Promise.reject(this._stoffBruch(`die Karte ${z.key}: gescheitert`));
        const zusage = new Promise((ja, nein) => (z._abzug || (z._abzug = [])).push({ ja, nein }));
        const q = this._impostorBakeQueue || (this._impostorBakeQueue = []);
        z._weltNeu = true;
        z._jahrDrift = false; // das Labor wartet: der Abzug backt in der ganzen Frist
        if (!q.includes(z.key)) q.push(z.key);
        // der Bäcker der Welt backt sie (`_tickKarteWelt`, wartende Abzüge zuerst); friert das Portal die Heimat ein, treibt ihn
        // ihr Render-Takt über `_tickKarteAbzug` — kein eigener Zeitgeber (gate:v1-pfad W7)
        const offen = this._karteAbzugOffen || (this._karteAbzugOffen = new Set());
        if (!offen.size) this._karteAbzugFrist = { ringe: -1, seit: 0 };
        offen.add(z);
        return zusage;
    }
    // DER TAKT DES ABZUGS (W7: der Foundry-Pfad pollt nicht): friert das Portal die Heimat ein, kehrt ihr Render-Takt vor jedem
    // Tick um (`dirigent-takt`) und ruft nur diesen — solange ein Abzug wartet, treibt er den EINEN Bäcker der Welt
    // (`_tickImpostorBake`: dieselbe Leine, dasselbe Budget je Takt wie im Spiel), sonst bleibt die Heimat gefroren. Bis w8
    // trieb der Abzug den Bäcker mit eigenem Zeitgeber, der sich je Ring neu ansetzte (ein Zeit-Kreis neben dem Takt). Die
    // Frist zählt den Stillstand der Bühne (kein Ring irgendeiner Karte in 120 s), nie das Warten: die Karten backen nacheinander.
    _tickKarteAbzug() {
        const offen = this._karteAbzugOffen;
        if (!offen || !offen.size) return 0;
        for (const z of offen) if (!z._abzug) offen.delete(z);
        if (!offen.size) return 0;
        const at = this._impostorAtlas();
        const n = at && at.schrittMs ? at.schrittMs.length : 0;
        const F = this._karteAbzugFrist;
        const jetzt = performance.now();
        if (n !== F.ringe) [F.ringe, F.seit] = [n, jetzt];
        if (jetzt - F.seit <= 120000) return this._tickImpostorBake();
        for (const z of offen) this._karteAbzugBruch(z, "die Bühne stand 120 s ohne Ring");
        offen.clear();
        return 0;
    }
    // Jeder Wartende der Zelle erfährt den Bruch laut (das Labor zeigt ihn als `fehler`).
    _karteAbzugBruch(z, grund) {
        if (!z._abzug) return;
        for (const w of z._abzug.splice(0)) w.nein(this._stoffBruch(`die Karte ${z.key}: ${grund}`));
        z._abzug = null;
    }
    // Die Schicht `schicht` des Ziels `rt` lesen (Albedo und Normale, Stufe 0) und jeden Wartenden der Zelle lösen. WebGPU liest
    // je Schicht (`readRenderTargetPixelsAsync`, die Kopie geht beim Ruf in die Schlange — vor jeder späteren Karte); das
    // WebGL2-Rückend von r184 liest nur TEXTURE_2D — eine Schicht des Array-Ziels liest `framebufferTextureLayer`.
    _karteAbzugLesen(z, rt, schicht, fr, at) {
        const rend = this.state.renderer;
        const wer = z._abzug;
        z._abzug = null;
        const w = rt.width,
            h = rt.height;
        const lies = (i) => {
            if (rend.backend.isWebGPUBackend) return rend.readRenderTargetPixelsAsync(rt, 0, 0, w, h, i, schicht);
            const be = rend.backend,
                gl = be.gl,
                fb = gl.createFramebuffer(),
                tg = be.get(rt.textures[i]).textureGPU,
                px = new Uint8Array(w * h * 4);
            be.state.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
            if (rt.depth > 1) gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tg, 0, schicht);
            else gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tg, 0);
            gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
            be.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
            gl.deleteFramebuffer(fb);
            return Promise.resolve(px);
        };
        Promise.all([lies(0), lies(1)]).then(
            ([a, n]) => {
                const aus = {
                    art: z.preset,
                    gestalt: z.variant,
                    frame: { halfW: fr.halfW, halfH: fr.halfH },
                    w,
                    h,
                    V: at.V,
                    ringe: at.ringe.ringe.map((r) => ({ hebung: r.hebung, teiler: r.teiler, y: r.y, h: r.h })),
                    oben: rend.backend.isWebGPUBackend === true,
                    albedo: new Uint8Array(a.buffer, a.byteOffset, a.byteLength),
                    normale: new Uint8Array(n.buffer, n.byteOffset, n.byteLength),
                };
                for (const x of wer) x.ja(aus);
            },
            (e) => {
                for (const x of wer) x.nein(this._stoffBruch(`die Karte ${z.key}: der Abzug liest nicht`, e));
            }
        );
    }

    // DER SAUM DER KARTE JE HEBUNGS-RING (w4-laub-saum, phyto-core `karteSaumRinge`): Laub oder Nadel aus dem Gesetz der Art
    // (`treeParams` der Nah-Stufe, mit dem Samen der Gestalt — dieselbe Ableitung, aus der ihr Körper wächst), im Bild JEDES Rings
    // das Seitenmaß seiner Texel und sein Kronen-Fuß aus der Laub-Hülle der L1 (ihr tiefster Punkt, ihr Radius um die
    // Stammachse). [Seitenmaß je Ring, Fuß je Ring, nadel, Stärke, Zelle, Schwelle des Bands, Gänge und Weite des Bands] für die
    // GPU-Ablage (`saumK`, phyto-core `karteSaumSchluessel`); ohne Krone (keine Pflanzen-Art, kein Laub) Fuß −1: jede Zeile
    // ist Stamm. Bis w23-karte-l2 trug sie die Zelle der Blattgröße statt des Seitenmaßes. Dahinter DER RAND DER GESTALT
    // (w28-karte-stamm, `KARTEN_GESETZ.saumGestalt` · `saumTensor`): die zwei Kohärenzen des eigenen Umrisses und der Schritt
    // des Tensor-Kerns — die Gänge der eigenen Deckung (`saumEigen`) liest der Plan (`_karteRechenPlan`).
    _karteSaumVon(at, z, fr, laub) {
        const pc = globalThis.__phytoCore;
        const tab = globalThis.__terrainCore && globalThis.__terrainCore.PHYTO_PRESETS;
        const rec = tab && tab[z.preset];
        const s =
            rec && rec.s && (rec.kind === "tree" || rec.kind === "shrub") && !laub.isEmpty()
                ? pc.karteSaumRinge(
                      pc.treeParams(rec.s, z.variant, 0, rec, 0),
                      fr.halfH,
                      fr.halfW,
                      {
                          minY: laub.min.y,
                          R: Math.hypot(Math.max(-laub.min.x, laub.max.x), Math.max(-laub.min.z, laub.max.z)),
                      },
                      at.ringe.ringe,
                      at.cw,
                      at.ch
                  )
                : null;
        const G = pc.KARTEN_GESETZ;
        const aus = new Float32Array(20).fill(1, 0, 4).fill(-1, 4, 8);
        aus.set([G.saum, G.saumZelle, G.saumMin, G.saumBand, G.saumWeite], 9);
        aus.set([G.saumGestalt[0], G.saumGestalt[1], G.saumTensor], 16);
        if (!s) return aus;
        s.ringe.forEach((r, i) => ((aus[i] = r.seite), (aus[4 + i] = r.fuss)));
        aus[8] = s.nadel ? 1 : 0;
        return aus;
    }

    // DER RECHNER DER ABLAGE: die Compute-Programme (WGSL `KARTE_RECHNER_WGSL`) entstehen asynchron
    // (createComputePipelineAsync) — bis sie stehen, wartet die Schlange (null). Der Satz ist ein Gedächtnis seines Gesetzes
    // (`_gpuGedaechtnis`, schnee7 — der sechste Ort des Griffs): Gerät UND Text des Rechners im Schlüssel; bis hier hielt er nur das
    // Gerät, ein heißer Tausch des Rechners ließ die alten Programme gegen das neue Gesetz laufen (FUND 12b24e1540).
    _karteRechner() {
        const dev = this.state.renderer.backend.device;
        const R = this._gpuGedaechtnis(this, "_karteRechnerSatz", [dev, AnazhRealm.KARTE_RECHNER_WGSL], () =>
            this._karteRechnerBau(dev)
        );
        return R.bereit ? R : null;
    }
    _karteRechnerBau(dev) {
        const S = (b, t) => Object.assign({ binding: b, visibility: GPUShaderStage.COMPUTE }, t);
        const puffer = (b) => S(b, { buffer: { type: "storage" } });
        const tex = (b) => S(b, { texture: { sampleType: "float" } });
        const layout = dev.createBindGroupLayout({
            label: "karte-rechner",
            entries: [
                S(0, { buffer: { type: "uniform", hasDynamicOffset: true } }),
                tex(1),
                tex(2),
                tex(3),
                ...[4, 5, 6, 7, 8, 9].map(puffer),
                S(10, { buffer: { type: "uniform" } }), // der Saum der Karte (`_karteSaumVon`), je Bake
                puffer(11), // die Tiefe je Texel (w4-laub-karte): Summe und Zahl der deckenden je Stufe der Normale
                puffer(12), // die Zeilen des Saums (saumH → saumK): je Texel der Stufe Band und Struktur-Tensor längs x
            ],
        });
        const modul = dev.createShaderModule({ label: "karte-rechner", code: AnazhRealm.KARTE_RECHNER_WGSL });
        const satz = { bereit: false, layout, pipes: {}, dev };
        const pl = dev.createPipelineLayout({ bindGroupLayouts: [layout] });
        const namen = [
            "stufe0",
            "summeK",
            "eigenK",
            "saumH",
            "saumK",
            "grenzeK",
            "bc1",
            "normalK",
            "normalH",
            "bc5",
            "sicht",
        ];
        Promise.all(
            namen.map((n) =>
                dev
                    .createComputePipelineAsync({
                        label: "karte-" + n,
                        layout: pl,
                        compute: { module: modul, entryPoint: n },
                    })
                    .then((p) => (satz.pipes[n] = p))
            )
        ).then(
            () => (satz.bereit = true),
            (e) => this._stoffBruch("die Karte: die Programme ihrer GPU-Ablage kompilieren nicht", e)
        );
        return satz;
    }

    // DER PLAN DER ABLAGE einer Schicht (fest je Atlas-Maß: die Parameter liegen EINMAL im Uniform-Puffer, je Bake ändert
    // sich nur die Ziel-Schicht der Kopien): Stufe 0 zählt die Deckung je Ansicht, jede tiefere Stufe summiert,
    // wählt deckungstreu (genau so viele deckende Texel je Ansicht wie Stufe 0 deckt — das Karten-Gesetz der Mips) und
    // kodiert BC1; die Normale mittelt als Vektor ab 1/normalTeiler und kodiert BC5; die Sonnen-Sicht mittelt über die
    // deckenden Texel auf 1/lichtTeiler. `nurLage`: nur die Lage der Bytes (die Kopien), ohne Puffer — die Karte der Platte.
    _karteRechenPlan(at, nurLage) {
        const dev = this.state.renderer.backend.device;
        const M = at.masse;
        const G = globalThis.__phytoCore.KARTEN_GESETZ;
        // DIE RINGE IM RECHNER (lod.K3): je Ring seine erste Zeile und sein Teiler (0 = kein Ring) — Ansicht und Feld eines
        // Texels rechnet der Rechner daraus (`ansicht`, `feld`); V zählt die Ansichten aller Ringe
        const rg = at.ringe.ringe;
        const V = at.V * rg.length,
            W = M.w,
            H = M.h;
        const ringTafel = [0, 1, 2, 3]
            .map((i) => (rg[i] ? rg[i].y : 0))
            .concat([0, 1, 2, 3].map((i) => (rg[i] ? rg[i].teiler : 0)));
        const pad = (b) => Math.ceil(b / 256) * 256;
        const slots = [];
        const zuege = [];
        const kopien = [];
        let ausB = 0;
        const zug = (pipe, p, x, y) => {
            const s = new ArrayBuffer(96);
            const u = new Uint32Array(s),
                f = new Float32Array(s);
            const ord = [
                "w",
                "h",
                "k",
                "quelle",
                "ziel",
                "V",
                "fuss",
                "aus",
                "zeile",
                "thr",
                "flag",
                "w0",
                "hA0",
                "gi",
                "t",
                "oy",
            ];
            ord.forEach((n, i) => {
                const v = p[n] == null ? 0 : p[n];
                if (n === "fuss" || n === "thr") f[i] = v;
                else u[i] = v;
            });
            u.set(ringTafel, 16);
            slots.push(u);
            zuege.push({ pipe, slot: slots.length - 1, x: Math.max(1, x), y: Math.max(1, y || 1) });
        };
        const ablage = (tex, mip, w, h, blockB, vonW) => {
            // blockB: Bytes je Block (bc: 4×4 Texel; die Sonnen-Sicht rgba8: 4 Texel einer Zeile, 16 B) — die Zeile auf 256 B gepolstert
            const zeileB = pad((w / 4) * blockB);
            const zeilen = tex === 2 ? h : h / 4;
            const off = ausB;
            ausB += pad(zeileB * zeilen);
            kopien.push({ tex, mip, off, zeileB, zeilen, w, h });
            return { aus: off / 4, zeile: zeileB / 4, vonW };
        };
        const base = { V, thr: G.schwelle, w0: W, hA0: at.ch };
        zug("stufe0", Object.assign({}, base, { w: W, h: H }), Math.ceil(W / 16), Math.ceil(H / 16));
        // DIE EIGENE DECKUNG DER STUFE (w28-karte-stamm, phyto-core `karteSaumEigen`): `KARTEN_GESETZ.saumEigen` binomiale
        // 3×3-Gänge über die Deckung jedes Texels in seiner Ansicht — der Schlüssel (`saumK`) liest daraus die Geradheit des
        // eigenen Umrisses und wählt die Gestalt, wo sie ihren Rand selbst trägt. Die Gänge pendeln zwischen zwei Feldern, die
        // in der Kette der Albedo frei sind (die Normale summiert erst danach): das Ergebnis liegt in `nsum`, der Partner ist
        // auf Stufe 0 die Summe (dorthin schreibt `saumK` danach ihre Schlüssel), tiefer `tsum` — kein Puffer mehr, kein Byte
        // der Schicht. flag: 0 liest die Deckung, 1 den Partner, 2 `nsum`; t: 1 schreibt `nsum`, 0 den Partner.
        const eigen = (wk, hk, k, fuss, ziel) => {
            const E = G.saumEigen;
            const nach = (e) => 1 - ((E - 1 - e) & 1); // der letzte Gang schreibt nsum
            for (let e = 0; e < E; e++)
                zug(
                    "eigenK",
                    Object.assign({}, base, { w: wk, h: hk, k, ziel, fuss, flag: e ? 1 + nach(e - 1) : 0, t: nach(e) }),
                    Math.ceil(wk / 16),
                    Math.ceil(hk / 16)
                );
        };
        // Albedo: JEDE Stufe deckungstreu mit dem Saum (w23-karte-l2) — Stufe 0 wählt aus der Bühne selbst, jede tiefere aus
        // ihrer Summe; der Stamm unter dem Kronen-Fuß wählt auf jeder Stufe zeilenweise aus seiner eigenen Deckung
        // (w28-karte-stamm: bis hier glättete jede tiefere Stufe ihre Deckung in vier Gängen für ihn — die Gänge und ihr
        // zweiter Puffer fielen)
        let so = 0;
        let quelle = 0;
        for (let k = 0; k < M.a.length; k++) {
            const wk = W >> k,
                hk = H >> k,
                fuss = 1 << (2 * k);
            if (k === 0) {
                eigen(wk, hk, k, fuss, 0);
                // der Saum in zwei Gängen (A46c, Podlozhnyuk 2007): saumH die Zeilen in `zeile` (5 Werte je Texel), saumK die Spalte
                for (const n of ["saumH", "saumK"])
                    zug(n, Object.assign({}, base, { w: wk, h: hk, k, fuss }), Math.ceil(wk / 16), Math.ceil(hk / 16));
                zug("grenzeK", Object.assign({}, base, { w: wk, h: hk, k, fuss, gi: 0 }), V, 1);
            } else {
                zug(
                    "summeK",
                    Object.assign({}, base, { w: wk, h: hk, k, quelle, ziel: so, fuss }),
                    Math.ceil(wk / 16),
                    Math.ceil(hk / 16)
                );
                eigen(wk, hk, k, fuss, so);
                // DER SAUM (phyto-core `karteSaumSchluessel`): der Schlüssel der Wahl — über dem Kronen-Fuß das Band, die
                // eigene Deckung der Gestalt und das Muster der Art, darunter der Stamm zeilenweise massentreu — in den Puffer
                // der Schlüssel; Grenze und Ablage lesen ihn — in zwei Gängen, saumH die Zeilen, saumK die Spalte
                for (const n of ["saumH", "saumK"])
                    zug(
                        n,
                        Object.assign({}, base, { w: wk, h: hk, k, ziel: so, fuss }),
                        Math.ceil(wk / 16),
                        Math.ceil(hk / 16)
                    );
                zug("grenzeK", Object.assign({}, base, { w: wk, h: hk, k, ziel: so, fuss, gi: k * V }), V, 1);
            }
            const a = ablage(0, k, wk, hk, 8);
            zug(
                "bc1",
                Object.assign({}, base, {
                    w: wk,
                    h: hk,
                    k,
                    ziel: so,
                    fuss,
                    gi: k * V,
                    aus: a.aus,
                    zeile: a.zeile,
                }),
                Math.ceil(wk / 32),
                Math.ceil(hk / 32)
            );
            if (k > 0) {
                quelle = so;
                so += wk * hk;
            }
        }
        const summeN = Math.max(1, so);
        // Normale: Stufe j der Welt = Stufe j+1 der vollen Bühne — mit ihr die Tiefe je Texel (w4-laub-karte) im selben Maß,
        // dieselbe Kette (phyto-core `karteMasse` t), gemittelt über die deckenden Texel ihres Fußabdrucks: normalK summiert
        // beide, bc5 legt beide ab (die Tiefe als BC4 in ihre Schicht, ihre Ablage in gi und t)
        let no = 0;
        let nq = 0;
        for (let j = 0; j < M.n.length; j++) {
            const wj = M.nw >> j,
                hj = M.nh >> j;
            zug(
                "normalK",
                Object.assign({}, base, { w: wj, h: hj, k: j + 1, quelle: nq, ziel: no }),
                Math.ceil(wj / 16),
                Math.ceil(hj / 16)
            );
            // die Zeilen der Normale und Tiefe in `zeile` (A46c, Podlozhnyuk 2007): bc5 füllt jeden leeren Texel aus ihrer Spalte
            zug(
                "normalH",
                Object.assign({}, base, { w: wj, h: hj, k: j + 1, ziel: no }),
                Math.ceil(wj / 16),
                Math.ceil(hj / 16)
            );
            const a = ablage(1, j, wj, hj, 16);
            const t = ablage(3, j, wj, hj, 8);
            zug(
                "bc5",
                Object.assign({}, base, {
                    w: wj,
                    h: hj,
                    k: j + 1,
                    ziel: no,
                    aus: a.aus,
                    zeile: a.zeile,
                    gi: t.aus,
                    t: t.zeile,
                }),
                Math.ceil(wj / 32),
                Math.ceil(hj / 32)
            );
            nq = no;
            no += wj * hj;
        }
        // Sonnen-Sicht: rgba8 (die vier Beiwerte ihres linearen Felds), eine Stufe
        const l = ablage(2, 0, M.lw, M.lh, 16);
        zug(
            "sicht",
            Object.assign({}, base, { w: M.lw, h: M.lh, t: G.lichtTeiler, aus: l.aus, zeile: l.zeile }),
            Math.ceil((M.lw * M.lh) / 64),
            1
        );
        if (nurLage) return { kopien, ausB };
        const geteilt = AnazhRealm.karteAblageScheiben(zuege, AnazhRealm.KARTE_ABLAGE);
        for (const t of geteilt.zuege)
            if (t.oy) {
                const u = slots[t.slot].slice();
                u[15] = t.oy; // `oy` der Scheibe (WGSL P.oy): die erste Zeile (die erste Ansicht in grenzeK)
                slots.push(u);
                t.slot = slots.length - 1;
            }
        const U = GPUBufferUsage;
        const mk = (label, size, usage) =>
            dev.createBuffer({ label: "karte-" + label, size: Math.max(16, size), usage });
        const P = {
            param: mk("param", slots.length * 256, U.UNIFORM | U.COPY_DST),
            summe: mk("summe", summeN * 16, U.STORAGE),
            // nsum und tsum tragen in der Kette der Albedo die eigene Deckung der Stufe (`eigenK`): nsum je Texel der Stufe 0
            // ein f32, tsum je Texel der Stufe 1 — im Maß der Normale (Teiler 2) sind sie genau so groß
            nsum: mk("nsum", Math.max(no * 16, W * H * 4), U.STORAGE),
            dA: mk("dA", (W / 2) * (H / 2) * 4, U.STORAGE), // die Schlüssel der Wahl einer Stufe ≥ 1 (Stufe 0 legt sie in die Summe)
            zahl: mk("zahl", (V + 5) * 4, U.STORAGE | U.COPY_DST),
            grenze: mk("grenze", M.a.length * V * 8, U.STORAGE), // je Stufe und Ansicht (Grenzwert-Bits, Lage)
            aus: mk("aus", ausB, U.STORAGE | U.COPY_SRC),
            saum: mk("saum", 80, U.UNIFORM | U.COPY_DST), // [Seitenmaß und Kronen-Fuß je Ring, Art, Band, Gestalt] je Bake (`_karteSaumVon`)
            tsum: mk("tsum", Math.max(no * 8, (W >> 1) * (H >> 1) * 4), U.STORAGE), // die Tiefe je Stufe der Normale: (Σ t, Zahl der deckenden Texel)
            zeile: mk("zeile", W * H * 8 * 4, U.STORAGE), // die Zeilen je Texel der Stufe (saumH): Band .x .y, Tensor xx yy xy, Farbe rgb; (normalH) Normale xyz, Tiefe
        };
        const roh = new Uint8Array(slots.length * 256);
        slots.forEach((u, i) => roh.set(new Uint8Array(u.buffer), i * 256));
        dev.queue.writeBuffer(P.param, 0, roh);
        const { scheiben } = geteilt;
        return {
            P,
            puffer: Object.values(P),
            zuege: geteilt.zuege,
            scheiben,
            kopien,
            ausB,
            gruppe: null,
            quellen: null,
        };
    }

    // DIE ABLAGE: die GPU zieht aus der Bühne die Stufen der Schicht und kodiert sie, die Kopien legen sie in die Schicht
    // `A.idx` der Atlas-Texturen. Mit `A.platte` ({preset, rest, frame}, die Platte trägt die Karte nicht) reisen dieselben Bytes
    // zurück und per Transfer in den Faden der Schale (`karte-ablage`) — der Haupt-Faden schreibt keine Platte. `A.saum`
    // ([e je Ring, Kronen-Fuß je Ring, nadel, Stärke], `_karteSaumVon`) liest die Wahl der Stufen (`saumK`).
    // DIE ABLAGE GEHT IN SCHEIBEN (platz8, A9c): je Ruf EINE Scheibe des Plans (`plan.scheiben`, ihr Maß `KARTE_ABLAGE.scheibeMs`) — bis
    // hier ging die ganze Ablage als EIN Auftrag an die GPU: 99 ms an der OMEN (saumK der Stufe 0 allein 25–31 ms, Stempel je Zug, Akt
    // 703), das Bild danach wartete auf ihn, und jede neu gebackene Karte war ein Stocker (längstes Bild im Wechsel 299 ms, die Bildzeit
    // 24,8 → 51,7 ms, Akt 699). Die Scheiben rechnen dieselben Züge in derselben Reihe — dieselben Bytes. → true, wenn die letzte ging
    _karteAblage(at, A) {
        const masse = at.masse; // das Maß dieser Ablage (der Nerv liest ihre Bytes nur, solange es steht)
        const rend = this.state.renderer;
        const dev = rend.backend.device;
        const plan = A.plan;
        const R = this._karteRechner();
        const be = rend.backend;
        const quellen = A.ziel.textures.map((t) => be.get(t).texture);
        // die Gruppe folgt den Quellen UND dem Layout des Satzes (ein neues Gesetz des Rechners trägt ein neues Layout); die Bühne
        // zeichnet in zwei Ziele im Wechsel (`_karteBuehne`): die Gruppe folgt dem Ziel, das diese Ablage liest
        // — je Ziel EINE Gruppe im Gedächtnis des Plans (zwei Ziele: zwei Gruppen, keine neue je Karte)
        const gruppen = plan.gruppen || (plan.gruppen = []);
        let G = gruppen.find((x) => x.layout === R.layout && x.quellen.every((q, i) => q === quellen[i]));
        if (!G) {
            const P = plan.P;
            if (gruppen.length >= 2) gruppen.shift();
            G = { quellen, layout: R.layout, gruppe: null };
            gruppen.push(G);
            G.gruppe = dev.createBindGroup({
                label: "karte-rechner",
                layout: R.layout,
                entries: [
                    { binding: 0, resource: { buffer: P.param, size: 96 } },
                    ...quellen.map((q, i) => ({ binding: 1 + i, resource: q.createView() })),
                    ...["summe", "nsum", "dA", "zahl", "grenze", "aus", "saum", "tsum", "zeile"].map((n, i) => ({
                        binding: 4 + i,
                        resource: { buffer: P[n] },
                    })),
                ],
            });
        }
        const enc = dev.createCommandEncoder({ label: "karte-ablage" });
        if (A.i === 0) {
            dev.queue.writeBuffer(plan.P.saum, 0, A.saum);
            enc.clearBuffer(plan.P.zahl);
        }
        // die Schichten bekommen ihre GPU-Form vor der ersten Ablage (gezeichnet wird eine Karte erst gebacken)
        if (!this._karteGpuTexturen(at)) for (const t of this._karteTexturen(at)) rend.initTexture(t);
        const ziele = this._karteGpuTexturen(at);
        if (!ziele) throw this._stoffBruch("die Karte: der Atlas hat keine GPU-Form für die Ablage");
        const S = plan.scheiben[A.i];
        // der Stempel der Scheibe (timestamp-query, der Pass von Anfang bis Ende): ihre GPU-Zeit im Buch und am Nerv
        const T = dev.features && dev.features.has("timestamp-query") ? this._karteAblageStempel(at, dev) : null;
        const pass = enc.beginComputePass(
            T
                ? { label: "karte-ablage", timestampWrites: { querySet: T.qs, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 } } // prettier-ignore
                : { label: "karte-ablage" }
        );
        for (let i = S[0]; i < S[1]; i++) {
            const z = plan.zuege[i];
            pass.setPipeline(R.pipes[z.pipe]);
            pass.setBindGroup(0, G.gruppe, [z.slot * 256]);
            pass.dispatchWorkgroups(z.x, z.y);
        }
        pass.end();
        const letzte = A.i === plan.scheiben.length - 1;
        let lese = null;
        if (letzte) {
            for (const k of plan.kopien)
                enc.copyBufferToTexture(
                    { buffer: plan.P.aus, offset: k.off, bytesPerRow: k.zeileB, rowsPerImage: k.zeilen },
                    { texture: ziele[k.tex], mipLevel: k.mip, origin: { x: 0, y: 0, z: A.idx } },
                    { width: k.w, height: k.h, depthOrArrayLayers: 1 }
                );
            const U = GPUBufferUsage;
            lese =
                A.platte &&
                dev.createBuffer({ label: "karte-platte", size: plan.ausB, usage: U.MAP_READ | U.COPY_DST });
            if (lese) enc.copyBufferToBuffer(plan.P.aus, 0, lese, 0, plan.ausB);
        }
        let qb = null;
        if (T) {
            qb = dev.createBuffer({ size: 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
            enc.resolveQuerySet(T.qs, 0, 2, T.rb, 0);
            enc.copyBufferToBuffer(T.rb, 0, qb, 0, 16);
        }
        dev.queue.submit([enc.finish()]);
        A.i++;
        at.scheibenN = (at.scheibenN | 0) + 1; // die Zahl der Scheiben (`_karteBlickZeile`)
        if (qb) {
            const [modell, gaenge] = [S[2], S[3]];
            qb.mapAsync(GPUMapMode.READ).then(
                () => {
                    const t = new BigUint64Array(qb.getMappedRange());
                    const ms = Number(t[1] - t[0]) / 1e6;
                    qb.unmap();
                    qb.destroy();
                    this._karteScheibeGemessen(at, ms, modell, gaenge);
                },
                () => qb.destroy()
            );
        }
        if (lese) {
            const platte = A.platte;
            const idx = A.idx;
            lese.mapAsync(GPUMapMode.READ).then(
                () => {
                    const bytes = new Uint8Array(lese.getMappedRange().slice(0));
                    lese.destroy();
                    // DER NERV AUS DEM BAKE SELBST: die Deckung je Ring aus den Bytes, die ohnehin zur Platte reisen (vor dem Transfer)
                    const z = [...at.zellen.values()].find((x) => x.idx === idx);
                    if (z && at.masse === masse) {
                        z._deckung = this._karteDeckung(bytes, plan.kopien, at.ringe.ringe);
                        this._karteNerv(at, "Ablage");
                    }
                    // die Stufe des Jahrs reist im Wert (`_karteJahr`): die Platte trägt die Karte EINER Stufe
                    const karte = { bytes, frame: platte.frame, jahr: platte.jahr };
                    const msg = { type: "karte-ablage", presetId: platte.preset, platte: platte.rest, koerper: platte.koerper, karte }; // prettier-ignore
                    if (this._foundry && this._foundry.worker) this._foundry.worker.postMessage(msg, [bytes.buffer]);
                },
                () => lese.destroy()
            );
        }
        return letzte;
    }
    // der Satz des Stempels (EIN querySet mit zwei Stempeln und sein Auflöse-Puffer je Gerät; die Scheiben gehen nacheinander)
    _karteAblageStempel(at, dev) {
        const T = at.stempel;
        if (T && T.dev === dev) return T;
        return (at.stempel = {
            dev,
            qs: dev.createQuerySet({ type: "timestamp", count: 2 }),
            rb: dev.createBuffer({ size: 16, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC }),
        });
    }
    // die gemessene GPU-Zeit einer Scheibe: ins Buch des Wechsels (`ablageGpu`, [ms, Modell]) und an den Nerv (`karteScheibeRiss`)
    _karteScheibeGemessen(at, ms, modell, gaenge) {
        const W = at.gesetzWechsel && at.gesetzWechsel.buch;
        if (W && ms >= 0) W.gpuMs += ms;
        // … und je Gang (A46c, `karteGangTeilen`, rein): der Stempel der Scheibe nach dem Anteil ihrer Gänge im Modell — die Lesung
        // nennt den größten Posten der Ablage beim Namen der Pipe statt einer Summe
        if (W && ms >= 0) AnazhRealm.karteGangTeilen(W.gang || (W.gang = {}), ms, gaenge);
        if (W && (W.ablageGpu || (W.ablageGpu = [])).length < 4000)
            W.ablageGpu.push([+ms.toFixed(2), +modell.toFixed(2)]);
        // das Gerät in Σ (abklingend, `KARTE_GERAET`): die Zeit, die die Ablage am Gerät kostet, gegen ihr Modell (`karteGeraetFaktor`)
        const G = at.geraet || (at.geraet = { ms: 0, modell: 0 });
        const a = AnazhRealm.KARTE_GERAET.abkling;
        if (ms >= 0 && modell > 0) [G.ms, G.modell] = [G.ms * a + ms, G.modell * a + modell];
        const riss = !at.scheibeRiss && AnazhRealm.karteScheibeRiss(ms, modell);
        if (riss) {
            at.scheibeRiss = true; // einmal je Atlas: der Nerv nennt den Bruch, nie jedes Bild
            this._bruchMelden(`KARTE: ${riss} · Täter: stamm/stoff-karte.js _karteAblage`);
        }
    }
    // DER TAKT DER ABLAGE (`_karteWeltReihe`, je Takt zuerst): die Scheiben der offenen Ablage, solange das Bild ihr Maß trägt
    // (`KARTE_ABLAGE.bildMs` je gezeichnetes Bild, wenigstens eine) — ihre Arbeit bindet sich an die Leine der Karte. Nach der letzten
    // liegt die Karte (`_karteAblageFertig`). → die Zahl der Scheiben dieses Takts
    _karteAblageTakt(at) {
        const A = at.ablage;
        if (!A) return 0;
        const B = this._karteBuehneSatz;
        // wechselte der Plan oder die Bühne, während die Ablage lief, oder fiel ihre Zelle, backt die Karte neu (ihre Puffer gehören dem
        // alten Plan; die Schicht schreibt erst die letzte Scheibe)
        const k = this._kartePlanSchluessel(at);
        const g = A.plan.__gesetz || [];
        const z = A.z;
        if (
            !B ||
            A.B !== B ||
            !B.bereit ||
            B.rechen !== A.plan ||
            g.length !== k.length ||
            g.some((x, i) => x !== k[i]) ||
            z.gescheitert ||
            at.zellen.get(z.key) !== z
        ) {
            // prettier-ignore
            [at.ablage, at.ablageNach] = [at.ablageNach || null, null]; // die nächste prüft der nächste Takt ebenso
            return 0;
        }
        B.zuletzt = performance.now(); // die Bühne ruht nicht, solange ihre Ablage geht (`_karteBuehneRuhe`)
        const L = this._gpuLeine;
        const bild = L ? L.gerendert : A.bild + 1; // ohne Leine ist jeder Takt ein Bild
        if (A.bild !== bild) [A.bild, A.bildMs] = [bild, 0];
        const KA = AnazhRealm.KARTE_ABLAGE;
        // die Gabe zählt in der Zeit des Geräts (A46a, `karteGeraetFaktor`): das Modell je Scheibe mal dem gemessenen Faktor
        const G = at.geraet;
        const kG = G ? AnazhRealm.karteGeraetFaktor(G.ms, G.modell) : 1;
        let n = 0;
        while (
            A.i < A.plan.scheiben.length &&
            (A.bildMs === 0 || A.bildMs + A.plan.scheiben[A.i][2] * kG <= KA.bildMs)
        ) {
            A.bildMs += A.plan.scheiben[A.i][2] * kG;
            n++;
            const riss =
                !at.gabeRiss && AnazhRealm.karteGabeRiss(A.bildMs, KA.bildMs, A.plan.scheiben[A.i][2] * kG, kG);
            if (riss) {
                at.gabeRiss = true; // einmal je Atlas
                this._bruchMelden(`KARTE: ${riss} · Täter: stamm/stoff-karte.js _karteAblageTakt`);
            }
            if (this._karteAblage(at, A)) {
                // die Karte im anderen Ziel geht als nächste in Scheiben (ab dem nächsten Bild: dieses trug seine Gabe)
                [at.ablage, at.ablageNach] = [at.ablageNach || null, null];
                this._karteAblageFertig(at, A);
                break;
            }
        }
        if (n) this._karteLeineBinden(at, "scheibenImFlug");
        return n;
    }
    // die Karte liegt: was der Bake nach seiner Ablage tat (der Faden, die Uhr, das Legen unter dem Gesetz, das Ende der Zusage)
    _karteAblageFertig(at, A) {
        const z = A.z;
        const ms = A.ms; // die ms des Haupt-Fadens für die Ansichten (die Scheiben zählen ihre GPU-Zeit im Buch)
        this._foundryLiefer(this._foundry, "haupt", "karte", z._liefer, ms);
        (at.weltMs || (at.weltMs = [])).push(+ms.toFixed(2));
        this._karteWechselGebacken(at, z, ms);
        this._karteJahrGelegt(z, A.jahr, A.gF);
        if (!z.gebacken) this._karteGebacken(z, A.fr);
    }

    // DIE KARTE STEHT — der EINE Ausgang jedes Bakes: Rahmen, Ende der Zusage, die wartenden Regionen und Bau-Takte wecken.
    _karteGebacken(z, fr) {
        // RAHMEN-EINHEIT: das Quad nimmt DENSELBEN Rahmen wie die Bake-Kamera (halfH = 1,02·maxY/2, halfW radial) —
        // keine Wurzel-Höhe mehr (bis V18.528 stand das Quad auf max(0,5, maxY − minY): vertikal verzerrt).
        if (!z.rahmenFest) z.frame = { halfH: fr.halfH, halfW: fr.halfW };
        this._karteEndet(z, true);
        // Die Karte ist gebacken → aufgeschobene Streu-Regionen neu streamen, wie bei jeder Asset-Ankunft: ein Baum-Platz,
        // dessen Nah-Stufe fehlt, wartet auf die gebackene Karte (`_foundryFlattenFor` Stufe 2 liefert vorher false). Ohne
        // diesen Anstoß blieb die Region aufgeschoben, wenn die letzte Lieferung VOR dem Bake kam — an der Mess-Wiese
        // fehlten im frischen Boot die Mammutbäume (9 Instanzen, 556k Dreiecke), bis eine fremde Lieferung sie weckte.
        this._scatterRefillPending = true;
        // Und die Bau-Takte gehen (K36): eine Stufe, die auf diese Karte als Partner wartet, hält voll (`_lodHalt`) —
        // die Band-Pflege nimmt die Karte jetzt auf, statt zu schlafen, bis sich zufällig etwas regt.
        this._bauRegt();
        if (typeof window !== "undefined") window.__impostorRttBaked = (window.__impostorRttBaked || 0) + 1;
        return true;
    }

    // IMPOSTOR-LEAF des Grammatik-Baums (nur das Foundry-aus-Regime der Gates und die Einbettung ohne Worker):
    // dieselbe Atlas-Zelle wie die Foundry-Art des Skeletts (`_foundryPresetFor`) — kein zweiter Kartenbauer. Mit
    // echtem Renderer erst, wenn die Zelle gebacken ist (sonst null → der Aufrufer zeichnet die Grammatik-LOD2); der
    // Null-Renderer bäckt nie, dort trägt der Skelett-Rahmen (`_impostorFrame`) die Mechanik.
    _buildImpostorLeaf(bp, skel) {
        if (!skel) return null;
        const at = this._impostorAtlas();
        const species = bp && bp._grownSpecies ? bp._grownSpecies : "baum";
        const preset = this._foundryPresetFor(species);
        if (!at || !preset) return null;
        const variant = bp && Number.isFinite(bp._variantIndex) ? bp._variantIndex : 0;
        // Die Grammatik-Zelle trägt den Skelett-Rahmen (Grammatik-Welt-Maß, rahmenFest) — die Foundry-Zelle derselben
        // Art den Bake-Rahmen (Template-Maß); getrennte Schlüssel, derselbe Bäcker.
        const key = "fimp:g:" + species + "|" + variant;
        let z = at.zellen.get(key);
        if (!z) {
            z = this._impostorZelleNeu(at, key, preset, variant, null);
            z.frame = this._impostorFrame(skel);
            z.rahmenFest = true;
        }
        const rend = this.state && this.state.renderer;
        if (rend && !rend._isHeadlessNull && !z.gebacken) return null;
        // Die Grammatik-Karte trägt ihren eigenen Rahmen als Sichthöhe (der Skelett-Baum kennt kein Höhen-Buch).
        return this._impostorLeaf(z, new THREE.Matrix4(), z.frame.halfH * 2);
    }

    // DIE NADEL DER KARTE (K19): je Atlas-Schicht 1 für die Nadel-Art (der Phänotyp der Zelle, K24), sonst 0 — EINE
    // Uniform-Reihe für jede Karte jeder Art.
    // DIE REIHEN STEHEN FEST (leib-nah-ganz, 22.11.): Nadel und Jahr tragen von Geburt an `KARTEN_ATLAS_SCHICHTEN` Plätze, EIN
    // Knoten je Atlas — ihre Länge steht im WGSL jedes Programms und in der Größe ihres EINEN Puffers der geteilten renderGroup.
    // Bis hier wuchsen sie mit dem Atlas (32 → 64, „IN ihrem Knoten", w27-karte-nadel): r184 legt den Puffer einer geteilten
    // Bindung EINMAL an (die Größe ihres ersten Werts), der Knoten trug danach 1 024 Byte für einen Puffer von 512. An der vollen
    // Stadt (33 Schichten) warf jedes Bild Validierungen — „Write range (size: 1024) does not fit in Buffer size (512)", die
    // Bindung „too small" für jedes neu gebaute Programm, der Befehlspuffer einer Kaskade verworfen (983 in 20 s, Radeon
    // 6699a813) —, und jede davon konnte über r184s offenen Fehler-Bereich eine fremde Pipeline für immer töten
    // (`_erstAbsageWache`: 4 von 4 Bewohnern näher als 6 m ohne Haut und Stoff). Davor (bis w27) legte das Wachsen einen neuen
    // Knoten desselben Namens an — „redeclaration of karteNadelStruct", die Karte der vollen Stadt sagte ab (GTX 1050, 09.11.).
    // Eine Schicht jenseits der Reihen bricht laut (`_bruchMelden`), nie still.
    _karteNadel(T, z) {
        const at = this._impostorAtlas();
        const tab = globalThis.__terrainCore && globalThis.__terrainCore.PHYTO_PRESETS;
        if (!tab) return AnazhRealm._kernPflichtBruch("terrain:PHYTO_PRESETS");
        // DER FESTE NAME (w4-b-knoten, Lehre 23): ohne ihn schreibt r184 `NodeBuffer_<Knoten-id>` ins WGSL — die Bytes der
        // Karten-Arena wanderten mit jeder Änderung der Bau-Reihenfolge (headless kalt 01.11.: NodeBuffer_189313 → _198261)
        if (!at.nadelU) {
            const N = AnazhRealm.KARTEN_ATLAS_SCHICHTEN;
            at.nadelU = (T || THREE.TSL).uniformArray(new Array(N).fill(0), "float").setName("karteNadel");
            at.jahrU = (T || THREE.TSL)
                .uniformArray(
                    Array.from({ length: N }, () => new THREE.Vector4(1, 1, 1, 1)),
                    "vec4"
                )
                .setName("karteJahr");
            // DIE HEIMAT DER REIHEN (saison-am-laub, Pflicht-Paar der Diät): die Reihen wechseln zur Laufzeit (die Stufe des Jahrs
            // je gelegter Schicht, `_karteJahrGelegt`; die Nadel je neuer Zelle) — als Objekt-Puffer lud die Diät sie nur beim
            // Erst-Init ihres Render-Objekts (ein Feld-Puffer ist kein freier Uniform des Wächters), die GPU trug die Tönung des
            // Bakes für immer bei 1: die Karte zeichnete gebackene Albedo × uSeasonMul / 1 — jede Rinde der Ferne im Winter
            // magenta (× 1,39 · 0,84 · 1,67), im Herbst orange. In der geteilten renderGroup lädt die Diät sie EINMAL je Render.
            this._uniformHeimatTeilen({ nadel: at.nadelU, jahr: at.jahrU });
        }
        // DIE REIHEN DER ZWEI SCHICHTEN (schnee8, `_karteSchichtReihen`): je Zelle (am Index ihres Stempels `aKarte.x`) die Schicht, die
        // ihre volle, und die, die ihre kahle Gestalt trägt — der Stoff wählt je Baum zwischen ihnen (`_karteJahrPraesenz`); eigene Reihen,
        // damit kein Stempel einer Instanz wandert. Geboren als Identität: eine Zelle mit EINER Schicht zeigt sie in jedem Jahr.
        if (!at.vollU) {
            const N = AnazhRealm.KARTEN_ATLAS_SCHICHTEN;
            const ich = () => Array.from({ length: N }, (_, i) => i);
            at.vollU = (T || THREE.TSL).uniformArray(ich(), "float").setName("karteVoll");
            at.kahlU = (T || THREE.TSL).uniformArray(ich(), "float").setName("karteKahl");
            this._uniformHeimatTeilen({ voll: at.vollU, kahl: at.kahlU });
        }
        const hoechste = z ? Math.max(z.idx, Number.isInteger(z.zweitIdx) ? z.zweitIdx : 0) : 0;
        if (z && hoechste >= at.nadelU.array.length)
            this._bruchMelden(
                `KARTE: Schicht ${hoechste} (${z.key}) jenseits der Reihen — der Atlas trägt ${at.nadelU.array.length} Schichten (KARTEN_ATLAS_SCHICHTEN)`
            );
        else if (z) {
            const rec = tab[z.preset];
            // Die Nadel-Art ist der Phänotyp der Art (K24: phyto-core artPhaenotyp, dieselbe Quelle wie der Baum).
            const pc = globalThis.__phytoCore;
            const nadel =
                rec && rec.s && (rec.kind === "tree" || rec.kind === "shrub") && pc.artPhaenotyp(rec.s, rec).conifer
                    ? 1
                    : 0;
            at.nadelU.array[z.idx] = nadel;
            if (Number.isInteger(z.zweitIdx)) at.nadelU.array[z.zweitIdx] = nadel;
        }
        return at.nadelU;
    }

    // DIE JAHRES-STUFE DER KARTE (w21-laub-jahr-fern): die Karte ist gebacken — das Jahr ist ein Eingang ihres Bakes, nie ein
    // zweites Jahr in ihrem Stoff. Die Phase der Welt fällt auf `KARTE_JAHR.stufen` Stufen je Jahr, Stufe 0 ist die Mitte des
    // Sommers (Präsenz 1, Tönung ×1); jede Stufe trägt die Präsenz und die Tönung ihrer Mitte aus DEMSELBEN Gesetz wie die Welt
    // (`_saisonPraesenz`, `_saisonMul` über das SAISON_GESETZ). Rein: die Bühne liest sie (`_karteWeltBacken`), der Jahres-Takt
    // vergleicht sie (`_karteJahrTakt`), die Linse ruft sie GPU-frei (gate:season-meadow F4).
    _karteJahr(phase, out) {
        const N = AnazhRealm.KARTE_JAHR.stufen;
        const S = AnazhRealm.KARTE_JAHR.sommer;
        const ph = Number.isFinite(phase) ? phase : S;
        const stufe = (((Math.round((ph - S) * N) % N) + N) % N) | 0;
        const mitte = (((S + stufe / N) % 1) + 1) % 1;
        const o = out || { praesenz: { x: 1, y: 1, z: 1 }, mul: { r: 1, g: 1, b: 1 } };
        o.stufe = stufe;
        o.phase = mitte;
        this._saisonPraesenz(mitte, o.praesenz);
        this._saisonMul(mitte, o.mul);
        const J = this._laubJahr(mitte); // die Wärme der Stufe (jahreslauf#2): das Laub der Art im Bake
        o.laubJahr = { g: J.g, herbst: J.herbst };
        o.herbst = AnazhRealm._herbstGewicht(mitte); // der Herbst der Stufe (jahreslauf#2): der Ton der Art im Bake
        return o;
    }

    // DIE ZWEI SCHICHTEN DER KARTE (schnee8 8.12., Satz 8: „nach einem SPRUNG der Uhr … steht die Welt im ersten Bild so, wie sie dort
    // kalt geladen stünde“): die Karte ist eine Funktion des Jahrs IM STOFF, nie je Stufe neu gebacken. Je Zelle backt sie ZWEI
    // Gestalten, jede einmal: voll (die Mitte des Sommers, `KARTE_JAHR.sommer`) und kahl (die Mitte des Winters, `KARTE_JAHR.kahl`:
    // die Äste ihrer Gestalt, die Nadel steht) — zuerst die, die die Welt jetzt zeigt (`_karteKahlBraucht`), in `idx`, die andere
    // danach im Hintergrund in `zweitIdx`; die Reihen `karteVoll`/`karteKahl` nennen je Zelle ihre Schichten, der Stoff wählt je Baum
    // über die Präsenz seiner Art (`_karteJahrPraesenz`, die Reihe des Jahrs in w). Bis hier backte JEDE Karte ihre Stufe neu, sobald
    // das Jahr sprang — eine Reise in den Winter stellte an der OMEN 44 von 85 Karten neu (≈ 90–165 ms GPU je Karte), das erste Bild
    // zeigte 18 Karten des alten Jahrs, ΔBild erstes ↔ gestandenes 4,22. Band der Profis: Phänologie ist je Baum gestreut — der
    // Laubaustritt streut in einem Bestand von Eiche und Buche im Mittel 19 d (Delpierre et al. 2017; Menzel 2000, Int. J.
    // Biometeorology 44) —, darum wählt jeder Baum seinen Tag, nie der ganze Wald zugleich.
    // Der Durchgang eines Bakes: die Gestalt dieses Durchgangs (`_jahrSchicht`; die Platte trägt ihr Jahr im Wert); der Abzug des
    // Labors backt nur voll.
    _karteJahrDurchgang(z) {
        const J = AnazhRealm.KARTE_JAHR;
        return this._karteJahr(z._jahrSchicht === "kahl" && !z._abzug ? J.kahl : J.sommer);
    }
    // Zeigt die Welt jetzt eher die kahle Gestalt? (die Präsenz des Laubs im Jahr der Welt unter der Hälfte, `_saisonPraesenz`)
    _karteKahlBraucht() {
        const o = this._karteKahlPr || (this._karteKahlPr = { x: 1, y: 1, z: 1 });
        this._saisonPraesenz(this.state.seasonPhase, o);
        return o.x < 0.5;
    }
    // DIE SCHICHT IST GELEGT (gebacken oder von der Platte): ihre Reihe trägt die Tönung ihres Bakes (der Stoff zeichnet die Albedo ×
    // uSeasonMul / sie), die Reihen der Zelle nennen sie; fehlt der Zelle die andere Gestalt und liest ihre Gestalt ein Jahr
    // (`_jahrArten`, ungewusst: ja), beginnt sie danach im Hintergrund — bis sie liegt, zeigt jeder Baum die eine.
    _karteJahrGelegt(z, jahr, gesetz) {
        const schicht = z._abzug || z._jahrSchicht !== "kahl" ? "voll" : "kahl";
        const lage = this._karteLage(z);
        this._karteJahrSetzen(z, jahr, lage);
        const L = z._liegt || (z._liegt = {});
        const GJ = z._gesetzJe || (z._gesetzJe = {}); // je Gestalt das Gesetz, unter dem ihre Schicht liegt (karte2)
        // der Schlüssel der Schicht ist die Fassung IHRER Arten (`z._arten`), solange der Bake unter dem Gesetz von jetzt lief — sonst
        // bleibt die alte Fassung stehen und die Zelle folgt beim nächsten Lesen (`_karteGesetzFolgt`)
        const F = !gesetz || gesetz === this._karteGesetz() ? this._karteGesetz(z._arten) : gesetz;
        // DER NERV DES GEDÄCHTNISSES (karte1, `gedaechtnisTraegt`): der Schlüssel einer Schicht ist ihre Gestalt im Maß des Atlas UND unter
        // dem Gesetz ihres Bakes (karte2) — lag sie schon so, rechnete der Bake bei gleichem Schlüssel (der Abzug des Labors backt bewusst neu)
        const M = this._kartenAtlas && this._kartenAtlas.masse;
        const vorher = L[schicht] !== undefined && z._gelegt === M && GJ[schicht] === F ? `${schicht}@${F}` : "-";
        const riss = z._abzug ? "" : AnazhRealm.gedaechtnisTraegt(vorher, `${schicht}@${F}`, true);
        if (riss)
            this._bruchMelden(
                `KARTE RECHNET OHNE ÄNDERUNG: ${z.key} ${riss} (Schicht ${lage}) · Täter: stamm/stoff-karte.js`
            );
        // die Schicht trug eine andere Gestalt (der Abzug)
        for (const k of Object.keys(L))
            if (L[k] === lage) {
                delete L[k];
                delete GJ[k];
            }
        L[schicht] = lage;
        GJ[schicht] = F;
        z._zweitOffen = false;
        this._karteSchichtReihen(z);
        const andere = schicht === "kahl" ? "voll" : "kahl";
        // die andere Gestalt backt, wenn sie fehlt ODER unter einem anderen Gesetz liegt (ihr Schlüssel ist ein anderer)
        if (!z._abzug && (L[andere] === undefined || GJ[andere] !== F) && (!z._jahrArten || z._jahrArten.length > 0))
            this._karteZweiteBeginnt(z, andere);
        else z._weltNeu = false;
        // die Schicht steht im Maß des Atlas (der Nerv: eine Schicht in Gebrauch, die nicht im Maß von jetzt gelegt ist, ist leer)
        z._gelegt = this._kartenAtlas && this._kartenAtlas.masse;
        this._karteJahrPraesenz(z, this.state.seasonPhase);
    }
    // DIE ZWEITE SCHICHT BEGINNT: die Zelle nimmt ihre zweite Schicht (einmal, `zweitIdx`; das Wachsen des Atlas kopiert die gelegten)
    // und reiht ihren Durchgang im Hintergrund ein (`_jahrDrift`, `_tickKarteWelt`)
    _karteZweiteBeginnt(z, schicht) {
        const at = this._kartenAtlas;
        if (!at) return;
        if (!Number.isInteger(z.zweitIdx)) {
            const idx = this._karteSchichtNimm(at, z);
            if (idx == null) return; // unter der Decke kein Platz: die Zelle trägt ihre eine Gestalt weiter
            z.zweitIdx = idx;
            this._karteNadel(null, z);
        }
        [z._jahrSchicht, z._zweitOffen, z._platte, z._weltNeu, z._jahrDrift] = [schicht, true, undefined, true, true];
        const q = this._impostorBakeQueue || (this._impostorBakeQueue = []);
        if (!q.includes(z.key)) q.push(z.key);
    }
    // DAS GESETZ DER KARTE (karte2, Satz 8: ein Gedächtnis ist nie falsch, weil sein Schlüssel jede Eingabe trägt): die Bytes einer
    // Schicht sind eine Funktion von Art, Gestalt, Prägung, Stand des Kerns (der Schlüssel der Zelle), Gestalt des Jahrs, Maß des Atlas —
    // und des CODES, der sie backt. Bis hier fehlte der Code: ein heißer Tausch des Bakes ließ jede gebackene Schicht unter dem alten
    // Gesetz stehen, und die Platte nahm die Bytes des neuen unter dem Stempel der Quellen des Servers. Die Fassung ist der Inhalts-Hash
    // der Hülle der Wurzeln des Bakes (`KARTE_GESETZ_WURZELN`, die Regel der Gießer `gesetzHuelle`: Code ohne Kommentar, gelesene Werte,
    // das KARTEN_GESETZ des Kerns) — ein Tausch, der sie nicht ändert, lässt jede Karte stehen. Gelesen wird sie je Takt über die
    // Identität ihrer Glieder (O(n), n ≈ die Hülle); gerechnet nur, wenn eines wechselte. → die Fassung (8 Hex-Zeichen)
    // `arten` (die Arten EINER Gestalt, sortiert mit „,“ — `z._arten`): die Fassung ihres Arten-Satzes — die Hülle ohne die Zweige, die
    // keine ihrer Arten nimmt (Regel 6 mit `lebend`); Mokhov 2018: ein Tausch eines Zweigs der Gräser backt keine Tanne neu. Je Satz
    // EIN Gedächtnis, das mit der ganzen Fassung fällt; ohne Arten (ungewusst) gilt die ganze.
    _karteGesetz(arten) {
        const core = globalThis.__phytoCore;
        const ding = AnazhRealm._klassenDing;
        const S0 = this._karteGesetzSatz;
        const voll = S0 && S0.core === core && S0.namen.every((n, i) => ding(n) === S0.dinge[i]) ? S0.fassung : this._karteGesetzVoll(); // prettier-ignore
        if (typeof arten !== "string") return voll;
        const je = this._karteGesetzSatz.je;
        if (!je.has(arten)) {
            const H = AnazhRealm.gesetzHuelle(ding, AnazhRealm.KARTE_GESETZ_WURZELN, {
                lebend: arten ? arten.split(",") : [],
            });
            je.set(arten, AnazhRealm.gesetzFassung(H, (core && core.KARTEN_GESETZ) || null));
        }
        return je.get(arten);
    }
    _karteGesetzVoll() {
        const core = globalThis.__phytoCore;
        const ding = AnazhRealm._klassenDing;
        const S = this._karteGesetzSatz;
        const H = AnazhRealm.gesetzHuelle(ding, AnazhRealm.KARTE_GESETZ_WURZELN);
        const fassung = AnazhRealm.gesetzFassung(H, (core && core.KARTEN_GESETZ) || null);
        // DER NERV DER FASSUNG (karte3, `gesetzWechselTraegt`): ein neues Gesetz trägt eine neue FUNKTION — wechselt die Fassung, während
        // nur Werte wechselten (ein Zähler, ein Zustand unter großem Namen), büke jede Karte je Wechsel des Werts neu (karte2, Akt 3839)
        const riss =
            S && S.core === core && AnazhRealm.gesetzWechselTraegt(S, { namen: H.namen, dinge: H.dinge, fassung });
        if (riss) this._bruchMelden(`KARTEN-GESETZ OHNE FUNKTION: ${riss} · Täter: stamm/stoff-karte.js gesetzHuelle`);
        this._karteGesetzSatz = { core, namen: H.namen, dinge: H.dinge, fassung, je: new Map() };
        return fassung;
    }
    // DAS GEDÄCHTNIS DER SCHICHTEN WIRD GELESEN (der Karten-Takt und der Jahres-Takt, vor jedem Urteil): trägt eine gebackene Schicht ein
    // anderes Gesetz als das von jetzt — oder keines (gebacken vor karte2) —, ist ihr Schlüssel ein anderer: die Zelle backt neu, die
    // Gestalt, die die Welt zeigt, in der Frist, die andere im Hintergrund; bis dahin zeigt die Zelle die leere Schicht (wie kalt geladen
    // vor ihrem ersten Bake, nie still alt). Die Platte wird unter dem neuen Rest gefragt — ein Gesetz, das schon einmal galt, legt sie sofort. → neu
    _karteGesetzFolgt(at) {
        const F = this._karteGesetz();
        if (at.gesetz === F) return 0;
        const vor = at.gesetz;
        at.gesetz = F;
        const q = this._impostorBakeQueue || (this._impostorBakeQueue = []);
        const braucht = this._karteKahlBraucht() ? "kahl" : "voll";
        // die halbe Karte backte unter dem alten Gesetz — auch eine, die zum ersten Mal backt (sie legte sonst ihre Ringe unter dem
        // alten Gesetz und stünde, bis das nächste wechselt: 4496 9.12., `fimp:tanne|1|ov` nach dem Tausch gegen die Linie)
        if (at.offen && at.offen.gesetz !== F) at.offen = null;
        if (at.ablageNach && at.ablageNach.gF !== F) at.ablageNach = null; // … die Karte, die im anderen Ziel wartet
        if (at.ablage && at.ablage.gF !== F) [at.ablage, at.ablageNach] = [at.ablageNach, null]; // … und die, deren Ablage in Scheiben geht
        const tA = performance.now(); // der Beginn des Wechsels: das längste Bild trägt sein Leeren (`_karteWechselStand`)
        let [n, imSchirm] = [0, 0];
        const jeArten = {}; // je Arten-Satz: [neu, stehen] — die Lesung nennt, welche Gestalten das geänderte Glied lesen
        for (const z of at.zellen.values()) {
            if (!z.gebacken || z.gescheitert || z._abzug) continue;
            // ein toter Schlüssel (sein Kern stand seither neu, A141) backt nie neu: er steht, bis seine neue Fassung liegt
            // (`_karteFassungFolgt`), oder fällt als erster an der Decke (`karteSchichtOpfer`)
            if (AnazhRealm.karteSchluesselTot(z.key, this._kernStandJe)) continue;
            const L = z._liegt || {};
            const GJ = z._gesetzJe || {};
            const Fz = this._karteGesetz(z._arten); // die Fassung der Arten dieser Gestalt (ungewusst: die ganze)
            const zahl = jeArten[z._arten || "?"] || (jeArten[z._arten || "?"] = [0, 0]);
            if (Object.keys(L).every((s) => GJ[s] === Fz) && Object.keys(L).length) {
                zahl[1]++;
                continue;
            }
            zahl[0]++;
            // zuerst die Gestalt, die die Welt zeigt — eine Gestalt ohne Jahr (`_jahrArten` leer) trägt nur die eine, die liegt
            const ohneJahr = !!z._jahrArten && !z._jahrArten.length && L[braucht] === undefined;
            const s = ohneJahr && Object.keys(L).length ? Object.keys(L)[0] : braucht;
            // … und eine Karte unter dem alten Gesetz zeichnet NIE: ihre Reihen zeigen die leere Schicht, bis die neue liegt (platz8, A9)
            this._karteSchichtLeeren(at, z);
            [z._jahrSchicht, z._zweitOffen, z._platte, z._weltNeu, z._jahrDrift] = [s, false, undefined, true, false];
            if (!q.includes(z.key)) q.push(z.key);
            n++;
            if (this._karteImBlick(z)) imSchirm++;
        }
        // die Zahl je Wechsel des Gesetzes (`at.gesetzWechsel`): wie viele backen neu, wie viele standen schon darunter
        const stehen = [...at.zellen.values()].filter((z) => z.gebacken).length - n;
        if (n)
            this.log(`KARTE FOLGT DEM GESETZ ${vor || "ohne"} → ${F}: ${n} Karten backen neu, ${stehen} stehen darunter (der Schlüssel der Schicht trägt das Gesetz)`, "INFO"); // prettier-ignore
        at.gesetzNeu = (at.gesetzNeu || 0) + n;
        // `imSchirm`: wie viele davon im Schirm liegen — sie zeigen die leere Schicht, bis ihr Neubau steht (`t0`: die Uhr des Wechsels;
        // der Vorhang des Sprungs trägt sie noch nicht: auf der Radeon backte der Wechsel 41 Karten im Schirm in 20 s nicht, Akt 3834)
        const t0 = performance.now();
        // `folgtMs`: was das Leeren der Reihen kostet (die leere Schicht: O(Zellen), kein Byte je Zelle)
        at.gesetzWechsel = {
            von: vor || null,
            zu: F,
            neu: n,
            stehen,
            imSchirm,
            jeArten,
            tA,
            t0,
            folgtMs: +(t0 - tA).toFixed(2),
        };
        return n;
    }
    // DIE KARTE ALTEN GESETZES IST GEDÄCHTNIS, NIE BILD (platz8, A9; Satz 8: ein Gedächtnis ist wegwerfbar und nie falsch): wechselt der
    // Schlüssel einer Zelle, fällt ihr Gedächtnis — ihre Gestalten (`_liegt`, `_gesetzJe`) —, und ihre Reihen zeigen auf die EINE leere
    // Schicht des Atlas (`_karteLeerSchicht`), bis die neue liegt; ihr Neubau schreibt in `idx`, ungesehen. Bis hier zeichnete jede ihre
    // alte Schicht weiter: an der OMEN (Akt 551) standen 32 Karten im Schirm nach 10 s unter dem alten Gesetz. Verworfen: jede Schicht
    // für sich leeren — 1,2 MB BC1 je Zelle (256 × 7168 und Stufen), am Wechsel der Radeon 69 Zellen = 84 MB in EINEM Bild
    _karteSchichtLeeren(at, z) {
        [z._liegt, z._gesetzJe, z._deckung, z._leer] = [{}, {}, null, false];
        this._karteLeerSchicht(at);
        this._karteSchichtReihen(z);
    }
    // DIE LEERE SCHICHT DES ATLAS (ein Gedächtnis ohne Eingabe): EINMAL je Atlas ein Platz (`at.leerIdx`), dessen Albedo nichts deckt —
    // BC1 je Block Endpunkte 0, Indizes 3 (transparent; WebGPU nullt, und Nullen decken schwarz), rgba8 genullt (Deckung 0, die Schicht
    // war nie ein Ziel). Das Wachsen kopiert sie mit, der Faden der Zelle leert sie mit allen. → ihr Index | null (ohne Platz in den Reihen)
    // DER NERV DER ARTEN (`karteArtenTragen`, rein, O(1)): die Platte nannte die Arten der Gestalt, ihr Bau backt andere — dann trug die
    // Fassung der gelegten Schicht (`_karteGesetz(arten)`) nicht ihre Eingaben; ein eigenes Glied wie `_karteArtNerv`
    // DER NERV DER ZWEI ZIELE (`karteZielFrei`, rein, O(1)): die Bühne zeichnet nie in das Ziel, das die Ablage noch liest
    _karteZielNerv(B, at, z) {
        if (!B.ziele || AnazhRealm.karteZielFrei(B.ziel, at.ablage && at.ablage.ziel)) return;
        this._bruchMelden(
            `KARTE-ZIEL-FREI: die Bühne zeichnet ${z.key} in das Ziel, das die Ablage von ${at.ablage.z.key} noch liest (Scheibe ${at.ablage.i}) — vorher frei → jetzt belegt, Schwelle 0 geteilte Ziele (Akenine-Möller 2018 §2.1) · Täter stamm/stoff-karte.js _karteWeltBacken`
        );
    }
    _karteArtenNerv(z, satz) {
        if (AnazhRealm.karteArtenTragen(z._arten, satz)) return;
        this._bruchMelden(`KARTE ARTEN WECHSELN (${z.key}): ${z._arten} → ${satz} · Täter: stamm/stoff-karte.js _karteWeltBacken (Arten der Bühne) · _karteGesetz(arten)`); // prettier-ignore
    }
    // DER NERV DER HÜLLE (Regel 6, `KARTE_FREMDE_ARTEN`): backt die Karte den Stoff einer fremden Art, trägt die Fassung seine Zweige
    // nicht — einmal je Art; ein eigenes Glied, damit sein Melden kein Glied der Hülle wird (Regel 1: ein verworfener Satz)
    // DER NERV DER BÜHNE (A46c, O(1)): dieselbe Zelle und Gestalt, aber die Bühne trägt nicht die Hüllen ihres Gedächtnisses — einmal
    _karteBuehneNerv(B, z, g) {
        const st = B.stand;
        if (!st || st.z !== z || st.g !== g || this._karteBuehneGemeldet) return;
        this._karteBuehneGemeldet = true;
        this._bruchMelden(`KARTE: die Gestalt auf der Bühne trägt ${B.wurzel.children.length} Hüllen, ihr Gedächtnis ${st.h} · Schwelle gleich · Täter: stamm/stoff-karte.js _karteWeltBacken (B.stand)`); // prettier-ignore
    }
    _karteArtNerv(art, wo) {
        if (!AnazhRealm.karteArtFremd(art) || (this._karteArtGemeldet ||= new Set()).has(art)) return;
        this._karteArtGemeldet.add(art);
        this._bruchMelden(`KARTE BACKT FREMDE ART: „${art}“ an ${wo} — die Hülle (Regel 6) trägt ihre Zweige nicht · Schwelle 0 · Täter: stamm/stoff-karte.js KARTE_FREMDE_ARTEN`); // prettier-ignore
    }
    _karteLeerSchicht(at) {
        if (at.leerIdx != null) return at.leerIdx;
        const idx = this._karteSchichtNimm(at, null, true); // eine nie gezeichnete Schicht, solange die Decke Platz hat
        if (idx == null) return null;
        at.leerIdx = idx;
        const rend = this.state.renderer;
        const T = at.fmt === "bc" && rend && !rend._isHeadlessNull ? this._karteGpuTexturen(at) : null;
        if (T) {
            const a = T[0];
            for (let m = 0; m < a.mipLevelCount; m++) {
                const [bx, by] = [Math.ceil(Math.max(1, a.width >> m) / 4), Math.ceil(Math.max(1, a.height >> m) / 4)];
                const leer = new Uint32Array(bx * by * 2);
                for (let i = 1; i < leer.length; i += 2) leer[i] = 0xffffffff;
                rend.backend.device.queue.writeTexture(
                    { texture: a, mipLevel: m, origin: { x: 0, y: 0, z: idx } },
                    leer,
                    { bytesPerRow: bx * 8, rowsPerImage: by },
                    { width: bx * 4, height: by * 4, depthOrArrayLayers: 1 }
                );
            }
        }
        return idx;
    }
    // DER ATLAS IST EIN GEDÄCHTNIS MIT DECKE (A141, Satz 8: ein Gedächtnis ist wegwerfbar und nie falsch): jede Schicht kommt von HIER —
    // zuerst der Platz einer gefallenen Zelle (`at.frei`), dann eine neue unter der Decke des Geräts, an der Decke fällt eine Zelle
    // (`karteSchichtOpfer`: die tote zuerst, deren Schlüssel kein Stand des Kerns mehr nennt, sonst die am längsten ungelesene) und
    // ihr Platz wird neu gelegt. Bis hier wuchs der Atlas mit jedem Tausch eines Baum-Gesetzes um seine neuen Schlüssel `|t<n>` und gab
    // nie eine Schicht frei: die OMEN stand 656 s schwarz bei 292 Schichten über 256 (`_karteWachsen` jenseits maxTextureArrayLayers).
    // `schutz` die Zelle, die fragt (ihre zweite Schicht) · `roh` die leere Schicht: eine nie gezeichnete zuerst. → Index | null
    // `at.frei` (die Plätze gefallener Zellen) und `at.decke` sind Gedächtnis am Atlas: gelegt beim ersten Griff, ein Atlas vor dem
    // Tausch dieses Buchs (n über der Decke) fällt hier Zelle um Zelle unter die Decke zurück — kein Platz über ihr wird neu gelegt
    _karteSchichtNimm(at, schutz, roh) {
        const decke = this._karteDecke(at);
        const frei = at.frei || (at.frei = []);
        // die leere Schicht liegt, bevor ein Platz neu gelegt wird: eine Zelle auf fremdem Platz zeigt nie die Bytes der gefallenen
        if (!roh && at.leerIdx == null && at.n + 1 >= decke) this._karteLeerSchicht(at);
        const Z = new Set([schutz, at.offen && at.offen.z, at.ablage && at.ablage.z, at.ablageNach && at.ablageNach.z]);
        while (!frei.length && at.n >= decke) {
            const opfer = AnazhRealm.karteSchichtOpfer(at.zellen.values(), this._kernStandJe, Z);
            if (!opfer) break;
            this._karteZelleFaellt(at, opfer, roh);
        }
        const neu = at.n < decke ? at.n : null;
        const idx = roh && neu != null ? at.n++ : frei.length ? frei.pop() : neu != null ? at.n++ : null;
        this._karteDeckeNerv(at, idx, decke);
        if (idx != null && at.map && idx >= at.cap) this._impostorAtlasTexturen(at, idx + 1);
        return idx;
    }
    // EINE ZELLE FÄLLT (ihr Schlüssel ist tot, oder die Decke braucht ihren Platz): sie verlässt das Gedächtnis und die Schlange, ihr
    // Stempel zeigt die leere Schicht, ihre Schichten werden frei; wer auf sie wartet, erwacht und fragt neu — ein lebender Leser baut
    // sie unter seinem Schlüssel wieder (wie kalt geladen), ein toter fragt nie mehr
    // `roh`: sie fällt für die leere Schicht selbst — ihr Platz wird die leere Schicht, ihr Stempel zeigt dann schon auf sie
    _karteZelleFaellt(at, z, roh) {
        if (at.zellen.get(z.key) === z) at.zellen.delete(z.key);
        const q = this._impostorBakeQueue;
        const i = q ? q.indexOf(z.key) : -1;
        if (i >= 0) q.splice(i, 1);
        // die leere Schicht liegt vor dem ersten Fall (an der Decke liegt sie schon: `_karteSchichtNimm` legt sie davor)
        if (at.leerIdx == null && !roh) this._karteLeerSchicht(at);
        if (at.vollU && Number.isInteger(z.idx) && at.leerIdx != null)
            at.vollU.array[z.idx] = at.kahlU.array[z.idx] = at.leerIdx;
        const frei = at.frei || (at.frei = []);
        const decke = this._karteDecke(at);
        for (const s of [z.idx, z.zweitIdx]) if (Number.isInteger(s) && s !== at.leerIdx && s < decke) frei.push(s);
        [z.idx, z.zweitIdx, z._flat, z._liegt, z.gescheitert] = [null, null, null, {}, true];
        at.gefallen = (at.gefallen || 0) + 1;
        if (z._endeLoes) z._endeLoes(false);
    }
    // DIE DECKE DES GERÄTS (`karteDecke`): WebGPU `device.limits.maxTextureArrayLayers`, WebGL2 `MAX_ARRAY_TEXTURE_LAYERS`, nie über die
    // Reihen (`KARTEN_ATLAS_SCHICHTEN`) — gefragt, sobald das Gerät steht; ohne Gerät gilt die Länge der Reihen
    _karteDecke(at) {
        if (at.decke) return at.decke;
        const r = this.state && this.state.renderer;
        const b = r && !r._isHeadlessNull ? r.backend : null;
        const lim = b && b.device && b.device.limits ? b.device.limits.maxTextureArrayLayers : null;
        const gl = b && !b.isWebGPUBackend ? b.gl : null;
        const grenze = lim || (gl ? gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS) : 0);
        const decke = AnazhRealm.karteDecke(grenze);
        if (grenze) at.decke = decke;
        return decke;
    }
    // DER NERV DER DECKE (A141, `karteDeckeHaelt`, rein, O(1)): wo das Gesetz eine Schicht setzt, liegt sie unter der Decke des Geräts
    _karteDeckeNerv(at, idx, decke) {
        if (AnazhRealm.karteDeckeHaelt(idx, decke)) return;
        this._bruchMelden(`KARTE-DECKE: Schicht ${idx == null ? "keine frei" : idx} bei ${at.n} vergebenen — vorher ≤ ${decke} → jetzt ${idx == null ? "kein Platz (jede Zelle in Arbeit)" : idx + 1}, Schwelle ${decke} (WebGPU maxTextureArrayLayers) · Täter: stamm/stoff-karte.js _karteSchichtNimm`); // prettier-ignore
    }
    // DER SCHLÜSSEL DES PLANS DER ABLAGE (`_karteRechenPlan`, die Lage der Platte und die Puffer des Rechners): jede Eingabe, die er liest
    // (`schluesselVollstaendig` am Text des Plans, `_karteGedaechtnisSelbsttest`)
    _kartePlanSchluessel(at) {
        const dev = this.state.renderer.backend.device;
        const K = globalThis.__phytoCore && globalThis.__phytoCore.KARTEN_GESETZ;
        return [dev, at.masse, at.ringe, at.V, at.ch, K, AnazhRealm.KARTE_ABLAGE]; // die Scheiben der Ablage (`karteAblageScheiben`)
    }
    // DIE SCHICHT EINES DURCHGANGS (der Bake und sein Legen lesen sie, `_karteWeltBacken` · `_karteJahrGelegt`): liegt die Gestalt des
    // Durchgangs schon (ein neues Gesetz backt sie neu, karte2), ihre Schicht — sonst im zweiten Durchgang die der Zelle, die die andere
    // Gestalt NICHT trägt (der Nerv fand eine Zelle, deren volle in `zweitIdx` lag — die kahle überschrieb sie), im ersten `idx`
    _karteLage(z) {
        const L = z._liegt || {};
        const s = z._abzug || z._jahrSchicht !== "kahl" ? "voll" : "kahl";
        if (L[s] !== undefined) return L[s];
        if (z._zweitOffen !== true) return z.idx;
        return Object.values(L).includes(z.zweitIdx) ? z.idx : z.zweitIdx;
    }
    // Die Reihen der Zelle (`karteVoll`, `karteKahl` am Index ihres Stempels): die Schicht jeder Gestalt; liegt nur eine, beide sie;
    // liegt keine, die leere Schicht des Atlas (`_karteLeerSchicht`, seit einem Wechsel des Gesetzes) oder die eigene
    _karteSchichtReihen(z) {
        const at = this._kartenAtlas;
        if (!at || !at.vollU) return;
        const L = z._liegt || {};
        const keine = at.leerIdx != null ? at.leerIdx : z.idx;
        const voll = L.voll !== undefined ? L.voll : L.kahl !== undefined ? L.kahl : keine;
        at.vollU.array[z.idx] = voll;
        at.kahlU.array[z.idx] = L.kahl !== undefined ? L.kahl : voll;
        this._karteReihenNerv(at, z);
    }
    // DER NERV DER REIHEN (platz8, A9): wo das Gesetz setzt, was die Karte zeichnet (die Reihen, der Wechsel des Gesetzes), zeigt eine
    // gebackene Zelle nur eine Schicht unter dem Gesetz von jetzt oder die leere (`karteZeigtAlt`, rein, O(1)) → 0 | 1
    _karteReihenNerv(at, z) {
        if (!z.gebacken || !at.gesetz || !at.vollU) return 0;
        const R = [at.vollU.array[z.idx], at.kahlU.array[z.idx]];
        const leer = z._leer === true ? [at.leerIdx, z.idx] : [at.leerIdx];
        const riss = AnazhRealm.karteZeigtAlt(z._liegt || {}, z._gesetzJe || {}, this._karteGesetz(z._arten), R, leer);
        if (riss)
            this._bruchMelden(`KARTE ZEIGT ALT: ${z.key} ${riss} · Täter: stamm/stoff-karte.js _karteGesetzFolgt`);
        return riss ? 1 : 0;
    }
    // Die Schicht `lage` liegt im Jahr `jahr`: die Tönung ihres Bakes in ihrer Reihe (w der Reihe `idx` ist die Präsenz der Zelle)
    _karteJahrSetzen(z, jahr, lage) {
        z.jahr = jahr.stufe;
        const U = this._karteJahrFarbe(null);
        const e = U && U.array[lage];
        if (e) e.set(jahr.mul.r, jahr.mul.g, jahr.mul.b, lage === z.idx ? e.w : 1);
    }

    // DIE ARTEN, DEREN JAHR DIE GESTALT LIEST (der Schlüssel des Jahres-Takts): je Teil im Stoff des Jahrs (`userData.jahr`) seine
    // Art (`jahrArtName`, ohne sie der Bestand ""), wenn seine Ecken Laub oder Blüte tragen (SAISON_GESETZ `typ`) — nur sie ziehen
    // sich im Jahr auf ihre Mitte (`_jahrLage`) und tönen (`_tonJeEcke`); die Nadel, der Wedel, die Rinde, der Fels stehen. Eine
    // Gestalt ohne solche Ecke (Fichte, Kiefer, Totholz, Karst) backt in jeder Stufe dieselben Bytes. Je Geometrie EIN Blick
    // über ihre Ecken (`_karteJahrEcken`, die Teile teilen ihre Geometrie über die Bakes).
    _karteJahrArten(g) {
        const arten = new Set();
        const SG = AnazhRealm._saisonGesetz().typ;
        const W = this._karteJahrEcken || (this._karteJahrEcken = new WeakMap());
        for (const c of g.children) {
            if (!c.isMesh || c.isInstancedMesh || !c.geometry || !c.material) continue;
            if (c.userData && typeof c.userData.__teil === "string") continue; // der Wurf-Teil backt nie (`_karteWeltBacken`)
            const m = c.material;
            if (!m.userData || m.userData.jahr !== true) continue;
            let liest = W.get(c.geometry);
            if (liest === undefined) {
                const t = c.geometry.attributes.aType;
                liest = false;
                if (t)
                    for (let i = 0; i < t.count && !liest; i++) {
                        const v = t.getX(i);
                        liest = Math.abs(v - SG.laub) < 0.5 || Math.abs(v - SG.bluete) < 0.5;
                    }
                W.set(c.geometry, liest);
            }
            if (liest) arten.add(typeof m.userData.jahrArtName === "string" ? m.userData.jahrArtName : "");
        }
        return [...arten].sort();
    }
    // DIE PRÄSENZ DER KARTE (`_karteJahrGelegt`, der Jahres-Takt): w der Reihe ihres Stempels — das Laub ihrer Arten im Jahr der
    // Welt (`_saisonPraesenz` je Art, dasselbe Gesetz wie die nahe Gestalt), 1 ohne Art des Jahrs. Der Stoff zeichnet die volle
    // Schicht, wo das Rauschen des Baums unter ihr liegt, sonst die kahle (liegt nur eine, nennen beide Reihen sie). → 1, wenn sich w
    // änderte
    _karteJahrPraesenz(z, phase) {
        const U = this._karteJahrFarbe(null);
        const e = U && U.array[z.idx];
        if (!e) return 0;
        let w = 1;
        if (z._jahrArten && z._jahrArten.length) {
            const o = this._karteJahrPr || (this._karteJahrPr = { x: 1, y: 1, z: 1 });
            w = 0;
            for (const a of z._jahrArten) {
                this._saisonPraesenz(phase, o, a || undefined);
                w += o.x;
            }
            w /= z._jahrArten.length;
        }
        if (e.w === w) return 0;
        e.w = w;
        return 1;
    }

    // DIE TÖNUNG DER SCHICHT (die Reihe des Jahrs, je Atlas-Schicht ein vec4): der Karten-Stoff zeichnet ihr Laub in der Tönung
    // der Welt — die gebackene Albedo × uSeasonMul / die Tönung ihres Bakes, die Nadel-Art ×1 —, dieselbe Farbe wie die nahe
    // Stufe, stetig zwischen zwei Bakes (`_buildPbrNodeMaterial`). Sie entsteht mit der Reihe der Nadel (`_karteNadel`).
    _karteJahrFarbe(T) {
        this._karteNadel(T); // die Reihen entstehen zusammen: EINE feste Länge
        return this._impostorAtlas().jahrU;
    }

    // DER JAHRES-TAKT DER KARTE (`_tickSeason`, sobald die Phase malt): er backt NIE — die Karten tragen beide Gestalten, der Takt
    // schreibt nur die Präsenz ihrer Arten in die Reihe (`_karteJahrPraesenz`); ein Sprung des Jahrs steht so im ersten Bild.
    // DER NERV DER ZELLE (schnee8, Koordinator 8.12.): eine Karte im Blick, der die Gestalt fehlt, die die Welt jetzt zeigt, ist ein Bruch
    // des Satzes 8 (das erste Bild nach dem Sprung stünde kalt geladen anders) — er meldet sich mit seinen Zellen über `_bruchMelden`,
    // die zweite Schicht beginnt im selben Takt. → die Karten, die neu backen: 0
    _karteJahrTakt() {
        const at = this._kartenAtlas;
        if (!at || !at.zellen || !at.zellen.size) return 0;
        this._karteGesetzFolgt(at); // das Gedächtnis gelesen, bevor sein Nerv urteilt
        let n = 0;
        const braucht = this._karteKahlBraucht() ? "kahl" : "voll";
        const fehlt = [];
        for (const z of at.zellen.values()) {
            if (!z.gebacken || z.gescheitert) continue;
            // eine Schicht ohne Gestalt-Namen (gelegt unter dem Gesetz vor schnee8, ein heißer Tausch): sie gilt als volle, die kahle
            // beginnt im Hintergrund
            if (!z._liegt) {
                z._liegt = { voll: z.idx };
                this._karteSchichtReihen(z);
            }
            const L = z._liegt;
            if (
                this._karteImBlick(z) &&
                L[braucht] === undefined &&
                !z._abzug &&
                (!z._jahrArten || z._jahrArten.length)
            )
                fehlt.push(z.key);
            // (eine Zelle, deren erste Gestalt neu backt — ein neues Gesetz, ihre Schicht leer —, beginnt die zweite erst nach ihr:
            // `_karteJahrGelegt`; sonst zöge der Jahres-Takt sie in den Drift, und ihre Schicht stünde bis zum Konto leer)
            if (
                !z._zweitOffen &&
                !(z._weltNeu === true && z._jahrDrift !== true) &&
                !z._abzug &&
                (!z._jahrArten || z._jahrArten.length) &&
                (L.voll === undefined || L.kahl === undefined)
            )
                this._karteZweiteBeginnt(z, L.voll === undefined ? "voll" : "kahl");
            // der Nerv des Gedächtnisses (`gedaechtnisTraegt`): fehlt die Gestalt, die das Jahr jetzt braucht, und rechnet keiner an
            // ihr (weder offen noch in der Schlange), wechselte der Schlüssel ohne Rechnung — eine Gestalt ohne Jahr braucht keine
            // … der Schlüssel trägt das Gesetz des Bakes (karte2): eine Schicht unter einem anderen Gesetz ist keine
            const F = this._karteGesetz(z._arten); // die Fassung der Arten dieser Gestalt
            const liegt = L[braucht] !== undefined && z._gesetzJe && z._gesetzJe[braucht] === F;
            if (!liegt && !z._abzug && (!z._jahrArten || z._jahrArten.length)) {
                const q = this._impostorBakeQueue;
                const rechnet = z._zweitOffen === true || !!(q && q.includes(z.key));
                const riss = AnazhRealm.gedaechtnisTraegt("-", `${braucht}@${F}`, rechnet);
                if (riss) this._bruchMelden(`KARTE RECHNET NICHT NACH: ${z.key} ${riss} · Täter: stamm/stoff-karte.js`);
            }
            n += this._karteJahrPraesenz(z, this.state.seasonPhase);
        }
        at.jahrAusloeser = {
            phase: this.state.seasonPhase,
            karten: 0,
            reihen: n,
            zellen: at.zellen.size,
            fehlt: fehlt.length,
        };
        if (fehlt.length)
            this._bruchMelden(
                `KARTE OHNE GESTALT DES JAHRS (stoff-karte): ${fehlt.length} Karten im Blick zeigen nach dem Sprung nicht ${braucht} — ${fehlt.slice(0, 3).join(", ")}`
            );
        return 0;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_stoff_karte]);

// ===== ATLAS · Stoff/karte — Außen-Konstanten =====
// W4.3 — die EINE Bake-Uhr: die Anfrage-Frist des Studio-Bakes (Worker-Reply); danach null → Retry, dann gescheitert
// (der Flatten serviert Geometrie). Der Tick-Watchdog greift 2 s später (ein Versprechen, das nie abschließt). Befund
// 30.09.: eine zweite, engere Uhr (15 s) gab Bakes auf, während der SERIELLE Worker noch rechnete, und schob den
// nächsten nach — auf langsamem Holz eine Kaskade (7 hängend, 3 gescheitert, 0 gebacken; die schweren nahen Arten zuerst).
// W6 — DIE EINE Karten-Gruppe: jede Impostor-Instanz jeder Art (Streu, gesetzt, Band-Partner) zeichnet in DIESER
// globalen Gruppe (`_archInstanceGroupFor`), die Schicht wählt aKarte.x (`_impostorAtlas`).
AnazhRealm.IMPOSTOR_ATLAS_GRUPPE = "impostor#fimp:atlas";
// Der Karten-Atlas wächst je 2 Schichten (`_impostorAtlasTexturen`, Start 8): je Schicht 0,55 MiB mit den Hebungs-Ringen (lod.K3:
// BC1-Albedo 298 KB + RGTC2-Normale 149 KB + Sonnen-Sicht rgba8 112 KB, 128 × 3584 samt Mips; waagrecht allein 0,3 MiB), das Wachsen
// kopiert nur beim Einzug einer Art (Mess-Wiese 18 Karten in 18 Schichten).
AnazhRealm.KARTEN_ATLAS_SCHRITT = 2;
// DIE SCHICHTEN DES ATLAS (leib-nah-ganz): so viele Schichten trägt eine Array-Textur auf JEDEM Standardgerät (WebGPU
// `maxTextureArrayLayers` 256, WebGL2 `MAX_ARRAY_TEXTURE_LAYERS` ≥ 256) — die feste Länge der Reihen je Schicht (`_karteNadel`:
// Nadel und Jahr, zusammen 8 KiB in der geteilten renderGroup, EIN Schreiben je Render-Abschnitt).
AnazhRealm.KARTEN_ATLAS_SCHICHTEN = 256;
// DIE DECKE DES ATLAS (A141; W3C WebGPU 2024 §3.6.2 Limits: maxTextureArrayLayers Default 256, Khronos ES 3.0 §6.2
// MAX_ARRAY_TEXTURE_LAYERS ≥ 256): die Grenze des Geräts, nie über die Länge der Reihen — EINE Zahl für Reihen und Textur → Schichten
AnazhRealm.karteDecke = function (grenze) {
    const N = AnazhRealm.KARTEN_ATLAS_SCHICHTEN;
    return grenze > 0 ? Math.min(N, Math.floor(grenze)) : N;
};
// DER TOTE SCHLÜSSEL (A141, Satz 8): `fimp:<art>|<gestalt>[|ov:…][|t<n>]` ist tot, wenn sein Stand des Kerns nicht der von jetzt ist
// (`_kernStandJe`, `_kernWerkeNeu` zählt je Tausch eines Kerns seine Rezepte hoch) — kein lebender Leser nennt ihn mehr → bool
AnazhRealm.karteSchluesselTot = function (key, standJe) {
    const k = String(key);
    const art = k.slice(k.indexOf(":") + 1, k.indexOf("|"));
    const m = /\|t(\d+)$/.exec(k);
    const jetzt = standJe && standJe.has(art) ? standJe.get(art) : null;
    return m ? jetzt !== Number(m[1]) : jetzt != null;
};
// DIE ALTE FASSUNG (A141): `alt` ist tot und trägt denselben Stamm wie die gelegte `neu` (der Schlüssel ohne `|t<n>`) → bool
AnazhRealm.karteFassungAlt = function (alt, neu, standJe) {
    if (!alt || alt === neu || !AnazhRealm.karteSchluesselTot(alt, standJe)) return false;
    const stamm = (k) => k.replace(/\|t\d+$/, "");
    return stamm(alt) === stamm(neu);
};
// DAS OPFER AN DER DECKE (A141; Belady 1966 / LRU, Mattson et al. 1970): die tote Zelle zuerst, die am längsten ungelesene davon;
// ohne tote die am längsten ungelesene lebende (`_gelesen`); nie eine in `schutz` (in Arbeit) und nie eine ohne Schicht → Zelle | null
AnazhRealm.karteSchichtOpfer = function (zellen, standJe, schutz) {
    let [tot, lebend] = [null, null];
    for (const z of zellen) {
        if (!z || !Number.isInteger(z.idx) || (schutz && schutz.has(z))) continue;
        const g = z._gelesen || 0;
        if (AnazhRealm.karteSchluesselTot(z.key, standJe)) {
            if (!tot || g < (tot._gelesen || 0)) tot = z;
        } else if (!lebend || g < (lebend._gelesen || 0)) lebend = z;
    }
    return tot || lebend;
};
// DER NERV DER DECKE (A141, O(1)): vergeben ≤ Decke und die gesetzte Schicht darunter; keine Schicht (null) reißt ihn → bool
AnazhRealm.karteDeckeHaelt = function (idx, decke) {
    return idx != null && idx >= 0 && idx < decke;
};
// DAS GITTER DER KARTE (heil-laub-tiefe, `_impostorQuad` und der Stoff): `zellen` Spalten × Zeilen, an deren Ecken der Stoff die
// Tiefe der Gestalt liest (`vertexNode`; der frühe Tiefentest bleibt, kein frag_depth) — die Mitte trägt die Kuppel der Krone,
// Rand und Fuß ihren Saum. `px` die Bild-Höhe der Karte in Pixeln der Szene, ab der ihr Gitter zu wachsen beginnt und ab der
// es ganz steht: jede innere Kante schattiert ihre 2×2-Blöcke doppelt, an der fernen Karte so viel wie die Karte selbst — dort
// zeichnen die zwei Dreiecke von f0dab43d (Radeon, Mess-Wiese Ego, Einzel-Frames in EINER Welt gegen die Karte von f0dab43d:
// 4 × 4 an jeder Karte p50 +0,6 ms, 2 × 2 ab 64/128 px +0,1 ms). Je Instanz 8 Dreiecke (Mess-Wiese Ego: 2221 Karten, +13k
// Dreiecke; 653 im Bild, Median 44 px hoch, 209 über 64 px, 53 über 128 px).
AnazhRealm.KARTE_GITTER = Object.freeze({ zellen: Object.freeze([2, 2]), px: Object.freeze([64, 128]) });
// DIE TIEFEN-PARALLAXE DER KARTE (w27-lod-baum, lod.K5; der Stoff, `_relief`): das Fragment liest jede Ansicht dort, wo der Strahl
// des Auges ihr Relief trifft — der Festpunkt beginnt `start` Rahmen-Halbbreiten vor der Ebene der Ansicht und liest `gaenge`-mal
// die Tiefe je Texel, auf der Mip-Stufe, deren Texel `texel` Texel der Albedo misst (die Ablage mittelt dort die deckenden: die
// Hülle der Krone, nie das einzelne Blatt — an ihm springt der Festpunkt); rückt der letzte Gang die Tiefe um mehr als `halt`
// Rahmen-Halbbreiten, trifft der Strahl nichts. Am CPU-Modell der Station (Pose der Mess-Wiese: Peilung 67°, Auge 0,87 m über dem
// Fuß, 26 m; es trifft die GPU-Zahl der Weide, 5,26 gegen 5,16 px) der Kanten-Versatz L0 ↔ Karte ohne → mit Relief: Weide 5,26 → 3,16 ·
// Eiche 2,78 → 1,50 · Birke 3,43 → 1,58 · Karst 5,96 → 2,41 · Fichte 3,27 → 2,66 px; die Grenze des Texels (die Karte genau aus dem
// Auge gebacken, 128 × 256) liegt bei der Weide bei 1,7 px. 0 Gänge: jede Ansicht an der Stelle des Quads (die Karte bis w27, die
// Mutante der Strich-Wand in gate:foundry-impostor).
AnazhRealm.KARTE_RELIEF = Object.freeze({ gaenge: 3, texel: 4, start: 0.48, halt: 0.48 });

// DAS JAHR DER KARTE (w21-laub-jahr-fern, `_karteJahr`; schnee8: die zwei Schichten): `stufen` Stufen je Jahr — die Stufe ist der
// Wert, den Bühne und Platte tragen. Die Karte backt genau zwei: `sommer` (die Mitte des Sommers, Präsenz 1, Tönung ×1) in die volle
// Schicht und `kahl` (die Mitte des Winters, ein halbes Jahr weiter) in die kahle; dazwischen wählt der Stoff je Baum
// (`_karteJahrPraesenz`), kein Bake je Stufe.
// `driftAnteil`: der Teil der Scheibe des Buchs (`_scheibeJetzt("stoff-karte")`), den jedes Bild dem Konto der zweiten Schicht gutschreibt
// (`_tickKarteWelt`) — die andere Hälfte trägt die Arbeit, die je Bild ohnehin läuft (Ruhe, Jahres-Takt, die erste Schicht im Blick).
AnazhRealm.KARTE_JAHR = Object.freeze({ stufen: 32, sommer: 0.375, kahl: 0.875, driftAnteil: 0.5 });
// DAS KONTO DER ZWEITEN SCHICHT (karte1 9.12.): ein Ring-Schritt der Karte ist unteilbar (4–27 ms, `at.schrittMs` an der OMEN) — sein
// Konto ist der Fall „unteilbarer Schritt“ der EINEN Scheibe (`scheibeErwartet` · `scheibeKonto` · `scheibeDarf`, dirigent-regler)
// DER NERV DES GEDÄCHTNISSES (karte1 9.12., Satz 8: ein Gedächtnis trägt jede Eingabe im Schlüssel und rechnet bei gleichem Schlüssel
// nichts) — rein, O(1): rechnete es bei gleichem Schlüssel, oder änderte sich der Schlüssel, ohne dass es rechnet? → "" oder der Bruch
AnazhRealm.gedaechtnisTraegt = function (vorher, jetzt, gerechnet) {
    if (vorher === jetzt && gerechnet) return "rechnet bei gleichem Schlüssel " + jetzt;
    if (vorher !== jetzt && !gerechnet) return "Schlüssel " + vorher + " → " + jetzt + " ohne Rechnung";
    return "";
};
// DIE KARTE ZEIGT KEIN ALTES GESETZ (platz8, A9; rein, O(1)): jede Schicht, auf die eine Reihe der Zelle zeigt (`reihen` [voll, kahl]),
// liegt als eine Gestalt unter dem Gesetz `F` (`L` Gestalt → Schicht, `GJ` Gestalt → Gesetz) oder steht leer (`leer`: die leere
// Schicht des Atlas, nach dem Faden der Zelle auch die eigene) → "" oder der Bruch
AnazhRealm.karteZeigtAlt = (L, GJ, F, reihen, leer) => {
    for (const r of reihen) {
        const s = Object.keys(L).find((k) => L[k] === r);
        if (s !== undefined ? GJ[s] === F : leer.includes(r)) continue;
        return s !== undefined
            ? `zeichnet Schicht ${r} (${s}) unter Gesetz ${GJ[s] || "ohne"} statt ${F}`
            : `zeichnet Schicht ${r}, die weder unter ${F} liegt noch leer steht`;
    }
    return "";
};
// DER STAND EINES GESETZ-WECHSELS (platz8, A9; rein, O(Zellen)): eine gebackene Karte ist OFFEN, solange keine ihrer Schichten unter dem
// Gesetz `F` liegt — sie steht leer (`_karteSchichtLeeren`); `imSchirm` die offenen, die der Kegel JETZT zeigt (`imBlick`, der Takt
// reicht `_karteImBlick`; Satz 8: das erste Bild wie kalt geladen)
// `platz` (optional): der Warteplatz einer offenen Karte im Schirm ("platte" · "l1" · "buehne") → `wo` zählt sie je Platz (A46)
// `F` ist die Fassung je Karte (z) → Fassung ihrer Arten, A46c): der Bake legt die Schicht unter der Fassung IHRER Arten
// (`_karteJahrGelegt`), nie unter dem ganzen Gesetz — gegen das ganze gelesen stand jede gelegte Karte „offen“ (OMEN 12.12.: gebacken 34,
// im Schirm 35 offen nach 30 s) und die Scheibe des Blicks hielt bis zum nächsten Wechsel (Mokhov 2018: neu ist, was SEINE Eingabe trägt)
AnazhRealm.karteWechselOffen = (zellen, F, imBlick = () => false, platz = null) => {
    let [offen, imSchirm] = [0, 0];
    const wo = { platte: 0, l1: 0, buehne: 0 };
    for (const z of zellen) {
        if (!z || !z.gebacken || z.gescheitert || z._abzug) continue;
        const GJ = z._gesetzJe || {};
        const Fz = typeof F === "function" ? F(z) : F;
        if (Object.keys(GJ).some((s) => GJ[s] === Fz)) continue;
        offen++;
        if (!imBlick(z)) continue;
        imSchirm++;
        const p = platz && platz(z);
        if (p in wo) wo[p]++;
    }
    return { offen, imSchirm, wo };
};
// WO DIE KARTEN IM SCHIRM WARTEN (A46, rein): `wo` je Platz (`karteWechselOffen`), `frist` die Takte ohne Frist → "platte 3 · l1 12 · buehne 0 · frist 40"
AnazhRealm.karteWechselWo = (wo, frist) =>
    `platte ${(wo && wo.platte) | 0} · l1 ${(wo && wo.l1) | 0} · buehne ${(wo && wo.buehne) | 0} · frist ${frist | 0}`;
// DIE KARTE IM BLICK (A46b, rein, O(1)): im offenen Wechsel mit Neubau zählen die Karten, die der Kegel noch unter dem alten
// Gesetz zeigt (`imSchirmJetzt`, der Stand des letzten Takts; vor ihm die Zahl des Anlegens) — sie sind Arbeit im Blick und
// nehmen am Tor die Scheibe des Blicks (TAKT_FRIST.blick 10 ms, Unity 2024 `backgroundLoadingPriority` Normal 10 ms je Bild)
// statt des Pflicht-Stücks (3 ms): vorher stand der Bauer der Karte in 745 von 1 507 Takten ohne Frist (OMEN 12.12.)
AnazhRealm.karteBlickOffen = (W) =>
    W && W.neu > 0 && W.fertigS == null ? (W.imSchirmJetzt == null ? W.imSchirm : W.imSchirmJetzt) | 0 : 0;
// DER NERV DER SCHEIBE (A46b, rein, O(1)): steht die Karte im Blick und lief mehr als jeder zweite Takt des Wechsels ohne Frist
// (`frist` von `takte`, ab 100 Takten), bekommt sie die Scheibe nicht — die Schwelle ist das Vorher (745 von 1 507 = 0,49)
AnazhRealm.karteBlickRiss = (takte, frist) =>
    takte >= 100 && frist / takte > 0.5
        ? `Karte im Blick ohne Scheibe: frist ${frist | 0} von ${takte | 0} Takten`
        : "";
// DIE ZEILE DES WECHSELS (A46a, rein): ein Wechsel MIT Neubau (`gebacken` > 0) trägt das Soll — die Karten im Schirm gelegt bis
// `imSchirmS` ≤ 10 s (Nielsen 1993, Grenze der Aufmerksamkeit 10 s); einer ohne Neubau kam aus dem Gedächtnis (Platte, Schicht) und
// trägt keins: A46 schloss an einem solchen (neu 55, gebacken 0, 0,6 s), während derselbe Wechsel mit Neubau 80,1 s brauchte
AnazhRealm.karteWechselZeile = (W, gebacken) =>
    `Gesetz ${W.von} → ${W.zu} · neu ${W.neu | 0} · gebacken ${gebacken | 0}` +
    ` · im Schirm ${W.imSchirm | 0} gelegt bis ${W.imSchirmS == null ? "offen" : W.imSchirmS + " s"}` +
    ` · alle bis ${W.fertigS == null ? "offen" : W.fertigS + " s"}` +
    ((gebacken | 0) === 0 ? " · aus dem Gedächtnis (ohne Soll)" : " · Soll im Schirm ≤ 10 s") +
    (W.standMs == null ? "" : ` · Takt stand ${W.standMs | 0} ms`) +
    AnazhRealm.karteArbeitJeKarte(W.buch, gebacken) +
    (W.jeBild
        ? ` · Karte je Bild ${W.jeBild.cpu.toFixed(1)} ms Haupt-Faden · ${W.jeBild.gpu.toFixed(1)} ms GPU · Bild ${W.jeBild.bildMs.toFixed(1)} ms` +
          ` (vorher ${W.jeBild.vor | 0}) · ${W.jeBild.jeS.toFixed(1)} Bilder/s`
        : "");
// DIE ARBEIT DER KARTE JE BILD (A46b, rein, O(1)): Σ ms Haupt-Faden und Σ ms GPU der Ablage über die gezeichneten Bilder des Wechsels,
// dazu die Bildzeit und die Bilder je Sekunde (ohne die Sekunden, in denen der Takt stand) — die Zahl, an der die feste Scheibe von
// 10 ms je Bild an der Radeon (13 Bilder/s → 130 ms/s für 29 × 83 ms Bake) als 17,7 s im Schirm stand → null ohne Bild
AnazhRealm.karteArbeitJeBild = (arbeitMs, gpuMs, bilder, sek) =>
    bilder > 0 && sek > 0
        ? { cpu: arbeitMs / bilder, gpu: gpuMs / bilder, bildMs: (sek * 1000) / bilder, jeS: bilder / sek, bilder }
        : null;
// DER POSTEN JE GANG (A46c, rein, O(Gänge)): der Stempel einer Scheibe (ms GPU) fällt auf ihre Gänge nach deren Anteil am Modell
// (`usJeGruppe`) — eine Scheibe trägt meist EINEN Gang, die Teilung irrt nur in den Mischscheiben; Σ bleibt der Stempel
AnazhRealm.karteGangTeilen = (gang, ms, gaenge) => {
    let summe = 0;
    for (const p in gaenge || {}) summe += gaenge[p];
    if (!(summe > 0)) gang["?"] = (gang["?"] || 0) + ms;
    else for (const p in gaenge) gang[p] = (gang[p] || 0) + (ms * gaenge[p]) / summe;
    return gang;
};
// DIE ARBEIT JE KARTE (A46c, rein): Haupt-Faden und GPU des Wechsels je gebackene Karte und die vier größten Gänge der Ablage je
// Karte — das Soll der Schlange (≤ 60 ms je Karte an der Radeon) liest an ihr, welcher Posten es hält → "" ohne Karte
AnazhRealm.karteArbeitJeKarte = (buch, gebacken) => {
    if (!buch || !(gebacken > 0)) return "";
    const g = Object.entries(buch.gang || {})
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4);
    return (
        ` · Arbeit je Karte ${((buch.arbeitMs + buch.gpuMs) / gebacken).toFixed(0)} ms` +
        ` (Haupt-Faden ${(buch.arbeitMs / gebacken).toFixed(0)} · GPU ${(buch.gpuMs / gebacken).toFixed(0)}` +
        (g.length ? ": " + g.map(([p, ms]) => `${p} ${(ms / gebacken).toFixed(1)}`).join(" · ") : "") +
        ")" +
        AnazhRealm.karteSchrittZeile(buch, gebacken)
    );
};
// DAS GEDÄCHTNIS DER BÜHNE (A46c, rein, O(1)): die Gestalt der Zelle liegt noch auf der Bühne — dieselbe Zelle, dieselbe Gestalt und so
// viele Hüllen, wie ihr Bau legte; sonst baut der Schritt neu → bool
AnazhRealm.karteBuehneHaelt = (stand, z, g, n) => !!stand && stand.z === z && stand.g === g && stand.h === n;
// DER PREIS DES SCHRITTS (A46c, rein): ms fest (ohne Blick) und ms der Blicke je Ring-Schritt, getrennt nach Neu-Bau der Bühne und
// Gedächtnis — Σ fest ist der Preis, den jede Teilung der Karte in Schritte doppelt zahlt
AnazhRealm.karteSchrittBuchen = (buch, festMs, blickMs, blicke, gedaechtnis) => {
    const S = buch.schritt || (buch.schritt = { n: 0, gedaechtnis: 0, festMs: 0, festNeuMs: 0, blickMs: 0, blicke: 0 });
    S.n++;
    S.festMs += festMs;
    if (gedaechtnis) S.gedaechtnis++;
    else S.festNeuMs += festMs;
    S.blickMs += blickMs;
    S.blicke += blicke;
    return S;
};
// … und seine Zeile: Schritte je Karte · fest je Schritt (neu | Gedächtnis) · ms je Blick → "" ohne Schritt
AnazhRealm.karteSchrittZeile = (buch, gebacken) => {
    const S = buch && buch.schritt;
    if (!S || !(S.n > 0) || !(gebacken > 0)) return "";
    const neu = S.n - S.gedaechtnis;
    const f = (x) => x.toFixed(2);
    return (
        ` · Schritt ${(S.n / gebacken).toFixed(1)} je Karte, fest ${f(S.festMs / S.n)} ms` +
        ` (neu ${neu ? f(S.festNeuMs / neu) : "–"} · Gedächtnis ${S.gedaechtnis ? f((S.festMs - S.festNeuMs) / S.gedaechtnis) : "–"})` +
        ` · je Blick ${S.blicke ? f(S.blickMs / S.blicke) : "–"} ms`
    );
};
// DIE GRENZE DER DECKUNGSTREUEN WAHL (A46b, rein; das Gesetz von grenzeK in node): die Bits des M-größten positiven Schlüssels als
// RADIX-AUSWAHL (Alabi et al. 2012: 8 Bit je Gang, 256 Fächer; die Bits nicht-negativer Zahlen ordnen wie ihr Wert) und die Lage j,
// vor der genau M − (Schlüssel darüber) Gleichstände liegen → { bits, j } (M = 0: 3e38 und 0) — dieselben Bytes wie die Halbierung
AnazhRealm.karteGrenzeWahl = (schl, M) => {
    const f = schl instanceof Float32Array ? schl : Float32Array.from(schl);
    const u = new Uint32Array(f.buffer, f.byteOffset, f.length);
    if (!(M > 0)) return { bits: new Uint32Array(Float32Array.of(3.0e38).buffer)[0], j: 0 };
    let pre = 0;
    let rest = M;
    const h = new Uint32Array(256);
    for (let s = 0; s < 4; s++) {
        const sh = 24 - 8 * s;
        const hm = s === 0 ? 0 : (0xffffffff << (sh + 8)) >>> 0;
        h.fill(0);
        for (let i = 0; i < f.length; i++) if (f[i] > 0 && (u[i] & hm) >>> 0 === pre) h[(u[i] >>> sh) & 255]++;
        let d = 255;
        let acc = 0;
        while (d > 0 && acc + h[d] < rest) acc += h[d--];
        [pre, rest] = [(pre | (d << sh)) >>> 0, rest - acc];
    }
    let j = f.length;
    for (let i = 0, r = rest; i < f.length; i++) if (u[i] === pre && --r === 0) [j, i] = [i + 1, f.length];
    return { bits: pre, j };
};
// DER NERV DER ARBEIT (A46b, rein, O(1)): ab 100 Bildern nimmt die Karte im Mittel mehr als 1,5 × ihre Scheibe im Blick
// (`TAKT_FRIST.blick`, Haupt-Faden; die Bakes sind Stücke, das längste trug 142 ms) oder 1,5 × die Gabe der Ablage
// (`KARTE_ABLAGE.bildMs`, GPU) → "" oder der Bruch
AnazhRealm.karteArbeitRiss = (J) => {
    if (!J || !(J.bilder >= 100)) return "";
    const cpu = (AnazhRealm.TAKT_FRIST && AnazhRealm.TAKT_FRIST.blick) || 10;
    const gpu = AnazhRealm.KARTE_ABLAGE.bildMs;
    const r = (was, ms, soll) => `Karte ${ms.toFixed(1)} ms ${was} je Bild über 1,5 × ${soll} ms (Bild ${J.bildMs.toFixed(1)} ms, ${J.bilder | 0} Bilder)`; // prettier-ignore
    return J.cpu > 1.5 * cpu ? r("Haupt-Faden", J.cpu, cpu) : J.gpu > 1.5 * gpu ? r("GPU", J.gpu, gpu) : "";
};
// DIE GABE DER ABLAGE IN DER ZEIT DES GERÄTS (A46a, rein): das Modell der Scheibe (`usJeGruppe`) ist eine Decke, die GPU misst jede Scheibe
// (`_karteScheibeGemessen`, Zeitstempel) — an der OMEN lag sie bei 0,535 des Modells (2 046 Scheiben, Σ 5 093 ms gemessen zu 9 423 ms im
// Modell), und jedes Bild trug so 18 statt 34 ms Ablage: die 32 Karten im Schirm lagen nach 21,3 s. Die Gabe je Bild zählt die gemessene
// Zeit (Profi-Band: die Last nach der gemessenen GPU-Zeit regeln, Binks 2011 „Dynamic Resolution Rendering“, Intel), nie mehr als das
// Modell (k ≤ 1: ein langsameres Gerät bleibt am Modell) und nie unter einem Viertel; ohne 100 ms Messung gilt das Modell → der Faktor
AnazhRealm.KARTE_GERAET = Object.freeze({ abkling: 0.98, mindestMs: 100, min: 0.25, max: 1 });
AnazhRealm.karteGeraetFaktor = (sMs, sModell) => {
    const G = AnazhRealm.KARTE_GERAET;
    if (!(sModell >= G.mindestMs) || !(sMs >= 0)) return 1;
    return Math.min(G.max, Math.max(G.min, sMs / sModell));
};
// DER NERV DER GABE (A46a, rein, O(1)): die Gabe eines Bilds in der Zeit des Geräts übersteigt `bildMs` um mehr als eine Scheibe, oder der
// Faktor verließ [min, max] → "" oder der Bruch
AnazhRealm.karteGabeRiss = (gabeMs, bildMs, scheibeMs, k) => {
    const G = AnazhRealm.KARTE_GERAET;
    if (!(k >= G.min && k <= G.max)) return `Faktor des Geräts ${k} außer [${G.min}, ${G.max}]`;
    if (gabeMs > bildMs + scheibeMs) return `Gabe eines Bilds ${gabeMs.toFixed(1)} ms über ${bildMs} + ${scheibeMs} ms`;
    return "";
};
// DER NERV DER ZWEI ZIELE (A46c, rein, O(1)): die Bühne zeichnet nie in das Ziel, das eine gehende Ablage liest — ein geteiltes
// Ziel überschriebe die Ansichten der vorigen Karte vor ihrer letzten Scheibe (Akenine-Möller 2018 §2.1: Doppelpuffer der Stufen)
AnazhRealm.karteZielFrei = (zeichnet, liest) => !zeichnet || !liest || zeichnet !== liest;
// DIE KETTE EINER LEEREN KARTE IM WECHSEL (A46; rein): unter einem neuen Gesetz ist die Frage an die Platte (Schlüssel `g<Gesetz>`) fast
// sicher ein Miss, ihr folgte die L1 — an der OMEN je Takt 2 832 auf der Platte, 2 653 auf der L1, 22 im Schirm neu erst nach 15,2 s
// (Grenze 10 s, Nielsen 1993). Wartet die Platte im offenen Wechsel, reist der Zug der L1 MIT ihr: die Kette kostet das Maximum
// beider Wartezeiten statt ihrer Summe; trifft die Platte, liegt der Körper im Cache wie jeder andere.
AnazhRealm.karteL1Vorziehen = (wechselOffen, platteWartet, l1Fehlt) =>
    wechselOffen === true && platteWartet === true && l1Fehlt === true;
// DER RANG DER KARTE IM SCHIRM IM WECHSEL (A46; rein, O(1)): die Frage der Platte und der Zug der L1 reisten mit dem fernen Weg² `d2`
// (200–800 m) in die EINE Wahl der Foundry (`_foundryWahl`: nah zuerst) — nach einem Kern-Tausch warteten sie hinter jedem nahen Körper
// (OMEN 12.12., Gesetz 624f51d3 → ae775f8a: 5 986 Karten-Takte auf der Platte, im Schirm neu erst nach 70,6 s, Grenze 10 s, Nielsen 1993).
// Profis laden, was der Schirm zeigt, zuerst (Cesium, „Faster 3D Tiles“ 2019: der Vorrang nach Bedeutung im Bild, etwa die halbe
// Zeit): im offenen Wechsel ist die Karte im Kegel eine leere Fläche im Bild — ihr Rang ist 0; außer Blick und außerhalb bleibt `d2`
AnazhRealm.karteWechselD2 = (d2, wechselOffen, imBlick) => (wechselOffen === true && imBlick === true ? 0 : d2);
// DIE HALBE KARTE IST EINE FUNKTION DER SCHLANGE (A46b; rein, O(1)): `at.offen` trägt die Bühne nur, solange ihre Zelle lebt, nicht scheiterte
// UND in der Schlange wartet — sonst wartet jede andere Karte an der Bühne (`_karteWeltBacken`: „die halbe Karte einer anderen Zelle“) ohne
// Ende (4496 12.12.: nach Reise und Heimkehr Schlange 6–7, die Ankunft stand 151 s, Grenze 10 s, Nielsen 1993) → "" (sie gilt) oder der Grund
AnazhRealm.KARTE_OFFEN_LIEGT = "ihre Zelle wartet nicht mehr in der Schlange";
AnazhRealm.karteOffenFaellt = (lebt, gescheitert, wartet) =>
    lebt !== true ? "ihre Zelle fiel" : gescheitert === true ? "ihre Zelle scheiterte" : wartet !== true ? AnazhRealm.KARTE_OFFEN_LIEGT : ""; // prettier-ignore
// DIE GRENZE DES WECHSELS (Nielsen 1993, Usability Engineering: 10 s hält die Aufmerksamkeit an einer Aufgabe) — so lange darf eine Karte im
// Schirm nach einem Gesetz-Wechsel ihre alte Schicht zeigen
AnazhRealm.KARTE_WECHSEL_S = 10;
// der Nerv (rein, O(1)): `s` Sekunden seit dem Wechsel, `imSchirm` jetzt alt im Schirm, `anfang` alt im Schirm beim Wechsel → "" oder der Bruch
// `wo` (optional, `karteWechselWo`): wo sie warten
AnazhRealm.karteWechselRiss = (s, imSchirm, anfang, wo) =>
    s >= AnazhRealm.KARTE_WECHSEL_S && imSchirm > 0
        ? `${imSchirm} von ${anfang} Karten im Schirm nach ${s} s ohne Schicht des neuen Gesetzes (Grenze ${AnazhRealm.KARTE_WECHSEL_S} s)` +
          (wo ? ` · warten: ${wo}` : "")
        : "";
// DIE SCHEIBEN DER ABLAGE (platz8, A9c): die Ablage einer Karte ging als EIN Auftrag an die GPU — 99 ms an der OMEN (Stempel je Zug, Akt 703:
// saumK Stufe 0 7 168 Gruppen 25–31 ms · bc5 448 Gruppen 10–13 · grenzeK 32 Gruppen 12 · bc1 1 792 Gruppen 6–10), das Bild danach wartete
// auf ihn (längstes Bild im Wechsel 299 ms, Soll ≤ 100). Profis teilen die Arbeit des Impostors über Bilder (Forsyth 2001, Game Programming
// Gems 2: neu gebacken alle 5–50 Bilder) und halten jedes Bild unter seinem Maß (33,3 ms bei 30 Bildern/s). `usJeGruppe`: die µs je
// Arbeitsgruppe aus denselben Stempeln (OMEN, das Mittel je Programm); `scheibeMs`: das Maß einer Scheibe nach dem Modell (die teuerste
// maß 12,8 ms, Akt 718); `bildMs`: die Scheiben je gezeichnetes Bild zusammen; `bildGrenzeMs`: die Grenze des Nervs (eine Scheibe über
// einem ganzen Bild)
AnazhRealm.KARTE_ABLAGE = Object.freeze({
    scheibeMs: 6,
    // die Arbeit der Karten je Bild: 32 Karten im Schirm zu je ~100 ms GPU (Ansichten + Ablage) in 10 s (Nielsen 1993) brauchen bei
    // 32 ms je Bild ≥ 15 ms Karte je Bild — an der OMEN mit 20 ms im Modell nach 14,3 s (Akt 716, Bildzeit 32 → 47 ms), mit 28 nach
    // 11,9 s (Akt 717), mit 36 nach 8,7 s (Akt 718, 31 → 43 ms); mit 50 nahm die Tür den Tausch selbst zurück (31 → 54 ms, Akt 720), mit 36 und Scheiben von 5 ms auch (33 → 57 ms, Akt 721)
    bildMs: 34, // jedes Bild trägt seine Gabe auch an voller Leine (_tickKarteWelt): etwas weniger als 36 je Bild
    bildGrenzeMs: 1000 / 30,
    // das Mittel der Stempel je Programm (der größte machte das Modell doppelt so teuer wie die Arbeit: Akt 713, 37 Scheiben 88–91 ms
    // gemessen gegen 180 ms im Modell, die Karten im Schirm lagen nach 19,3 s neu)
    usJeGruppe: Object.freeze({
        stufe0: 0.14,
        summeK: 0.04,
        eigenK: 0.09,
        // A46c: der Saum in zwei Gängen (Podlozhnyuk 2007: 2(2r + 1) statt (2r + 1)² Abgriffe) — saumH 17 Deckungen und 68 eigene
        // je Texel, saumK 34 Zeilen aus dem Puffer; vorher die Kachel mit Rückfall: 1,7 µs je Gruppe, 19,7 ms je Karte an der OMEN
        saumH: 0.5,
        saumK: 0.4,
        grenzeK: 60, // A46b: die Radix-Auswahl geht 5 statt 49 Mal über die Ansicht (375 · 5 / 49 = 38, dazu die Fächer)
        // A46c: Band (bc1) und Füllung (bc5) lesen die Spalte über den Zeilen aus saumH / normalH: 17 statt 289 Abgriffe je leerem Texel
        bc1: 2,
        normalK: 0.07,
        normalH: 0.5,
        bc5: 4,
        sicht: 0.8,
    }),
    // die Achse, an der ein Zug teilbar ist: die Zeilen der Gruppen (ihre Höhe in Fäden) oder die Ansichten (grenzeK, je Gruppe eine)
    teilung: Object.freeze({
        stufe0: 16,
        summeK: 16,
        eigenK: 16,
        saumH: 16,
        saumK: 16,
        normalK: 16,
        normalH: 16,
        bc1: 8,
        bc5: 8,
        grenzeK: "x",
    }),
});
// die Scheiben (rein): jeder Zug, dessen Modell über `scheibeMs` liegt, teilt sich entlang seiner Achse (`oy`: die erste Zeile in Fäden,
// in grenzeK die erste Ansicht), dann legen sich die Züge in ihrer Reihe zu Scheiben bis zum Maß. → { zuege, scheiben: [[von, bis, ms]] }
// — dieselben Züge in derselben Reihe, nur in mehr Aufträgen: dieselben Bytes
AnazhRealm.karteAblageScheiben = (zuege, KA) => {
    const aus = [];
    const ms = (pipe, n) => ((KA.usJeGruppe[pipe] || 0) * n) / 1000;
    for (const z of zuege) {
        const achse = KA.teilung[z.pipe];
        const lang = achse === "x" ? z.x : z.y;
        const jeGruppe = ms(z.pipe, achse === "x" ? z.y : z.x);
        const stueck = jeGruppe > 0 ? Math.max(1, Math.floor(KA.scheibeMs / jeGruppe)) : lang;
        if (!achse || stueck >= lang) {
            aus.push(Object.assign({}, z, { oy: 0, ms: ms(z.pipe, z.x * z.y) }));
            continue;
        }
        for (let a = 0; a < lang; a += stueck) {
            const n = Math.min(stueck, lang - a);
            const t = achse === "x" ? { x: n, y: z.y, oy: a } : { x: z.x, y: n, oy: a * achse };
            aus.push(Object.assign({}, z, t, { ms: ms(z.pipe, t.x * t.y) }));
        }
    }
    const scheiben = [];
    let s = null;
    aus.forEach((z, i) => {
        if (!s || (s[2] > 0 && s[2] + z.ms > KA.scheibeMs)) scheiben.push((s = [i, i, 0, {}]));
        s[1] = i + 1;
        s[2] += z.ms;
        s[3][z.pipe] = (s[3][z.pipe] || 0) + z.ms; // die Gänge der Scheibe im Modell (`_karteScheibeGemessen` teilt den Stempel danach)
    });
    return { zuege: aus, scheiben };
};
// DER NERV DER SCHEIBE (rein, O(1); die Ratsche der Ablage): eine gemessene Scheibe (Stempel des Passes) über einem ganzen Bild ist der
// Bruch — das Bild danach wartet wieder auf die Karte wie vor den Scheiben. → "" oder der Bruch
AnazhRealm.karteScheibeRiss = (ms, modell, grenze = AnazhRealm.KARTE_ABLAGE.bildGrenzeMs) =>
    ms > grenze
        ? `eine Scheibe der Ablage ${ms.toFixed(1)} ms GPU (Modell ${modell.toFixed(1)} ms) über einem Bild (Grenze ${grenze.toFixed(1)} ms)`
        : "";
// der Selbsttest (rein): beide Brüche provoziert feuern, die zwei Wahrheiten bleiben still; das Konto der EINEN Scheibe hält das
// Mittel unter der Gutschrift bei Schritten von 4–27 ms (die Reihe der OMEN) und lässt den Schritt alle 5–50 Bilder fallen
AnazhRealm._karteDriftSelbsttest = function () {
    const f = [];
    const G = AnazhRealm.gedaechtnisTraegt;
    if (!G("voll@m1", "voll@m1", true)) f.push("provoziert (gleicher Schlüssel, gerechnet): der Nerv schwieg");
    if (!G("-", "kahl@m1", false)) f.push("provoziert (neuer Schlüssel, nicht gerechnet): der Nerv schwieg");
    if (G("-", "kahl@m1", true) || G("kahl@m1", "kahl@m1", false))
        f.push("die Wahrheit (neu gerechnet · gleich still): der Nerv feuerte");
    // der Stand des Wechsels (platz8, A9): offen ist, was keine Schicht unter dem Gesetz trägt; der Nerv feuert nach 10 s mit Karten im
    // Schirm, davor und ohne sie schweigt er
    const Z = [
        { gebacken: true, _gesetzJe: { voll: "a1" }, vorn: true },
        { gebacken: true, _gesetzJe: { voll: "a1", kahl: "b2" }, vorn: true },
        { gebacken: true, _gesetzJe: { voll: "a1" } },
        { gebacken: false, vorn: true },
    ];
    const o = AnazhRealm.karteWechselOffen(Z, "b2", (z) => z.vorn === true);
    if (o.offen !== 2 || o.imSchirm !== 1) f.push(`karteWechselOffen ${o.offen}/${o.imSchirm} statt 2/1`);
    // … je Karte die Fassung IHRER Arten (A46c): die Karte der Arten „x“ liegt unter „c3“ — gegen das ganze Gesetz „b2“ wäre sie offen
    const ZA = [{ gebacken: true, _arten: "x", _gesetzJe: { voll: "c3" }, vorn: true }, ...Z];
    const oa = AnazhRealm.karteWechselOffen(
        ZA,
        (z) => (z._arten === "x" ? "c3" : "b2"),
        (z) => z.vorn === true
    );
    if (oa.offen !== 2 || oa.imSchirm !== 1) f.push(`karteWechselOffen je Arten ${oa.offen}/${oa.imSchirm} statt 2/1`);
    // DER RANG AUS DEM SCHIRM (`karteRang`, A17): der Abzug zuerst, die Karte im Blick vor der nahen außer Blick, der Drift zuletzt —
    // und wer sich dreht, ordnet um: dieselbe nahe Karte, eben noch im Blick vorn, fällt außer Blick hinter die ferne im Blick
    const KR = globalThis.__phytoCore && globalThis.__phytoCore.karteRang;
    if (KR) {
        const reihe = (a) =>
            a
                .map((r, i) => [KR(...r), i])
                .sort((x, y) => x[0] - y[0])
                .map((x) => x[1])
                .join("");
        const vorher = reihe([
            [false, false, false, 4],
            [false, false, true, 400],
            [true, false, false, 1e6],
            [false, true, true, 1],
        ]);
        if (vorher !== "2103")
            f.push(`karteRang ordnet ${vorher} statt 2103 (Abzug · im Blick · nah außer Blick · Drift)`);
        const vorn = reihe([
            [false, false, true, 4],
            [false, false, true, 400],
        ]);
        const gedreht = reihe([
            [false, false, false, 4],
            [false, false, true, 400],
        ]);
        if (vorn !== "01" || gedreht !== "10") f.push(`karteRang vor/nach der Drehung ${vorn}/${gedreht} statt 01/10`);
        if (KR(false, false, false, Infinity) <= KR(false, false, true, 1e9))
            f.push("karteRang: der ferne Blick fällt hinter das Unbekannte");
    }
    const R = AnazhRealm.karteWechselRiss;
    if (!R(12, 3, 32)) f.push("provoziert (3 im Schirm alt nach 12 s): der Nerv des Wechsels schwieg");
    if (R(5, 30, 32) || R(12, 0, 32))
        f.push("die Wahrheit (vor der Grenze · Schirm neu): der Nerv des Wechsels feuerte");
    // A46: die Meldung nennt, wo die Karten warten; die offene im Schirm zählt an ihrem Platz; die L1 reist nur im offenen Wechsel mit der Platte
    const wo = AnazhRealm.karteWechselOffen(
        Z,
        "b2",
        (z) => z.vorn === true,
        () => "l1"
    ).wo;
    if (wo.l1 !== 1 || wo.platte !== 0) f.push(`karteWechselOffen wo l1 ${wo.l1} platte ${wo.platte} statt 1/0`);
    if (!/warten: platte 0 · l1 1 · buehne 0 · frist 4$/.test(R(12, 1, 32, AnazhRealm.karteWechselWo(wo, 4))))
        f.push("provoziert (1 im Schirm auf der L1): die Meldung des Wechsels nennt den Platz nicht");
    // A46a: die Zeile nennt gebacken und die Sekunde im Schirm; ohne Neubau „aus dem Gedächtnis“
    const WZ = { von: "a", zu: "b", neu: 62, imSchirm: 32, imSchirmS: 9.4, fertigS: 20.1 };
    if (!/gebacken 62 · im Schirm 32 gelegt bis 9\.4 s .*Soll/.test(AnazhRealm.karteWechselZeile(WZ, 62)))
        f.push("karteWechselZeile nennt gebacken oder die Sekunde im Schirm nicht");
    if (!/gebacken 0 .*aus dem Gedächtnis/.test(AnazhRealm.karteWechselZeile(WZ, 0)))
        f.push("karteWechselZeile: ein Wechsel ohne Neubau heißt nicht „aus dem Gedächtnis“");
    // A46b: die Karte im Blick zählt die Karten im Schirm des offenen Wechsels, sonst 0; der Nerv der Scheibe feuert über 0,5
    const BO = AnazhRealm.karteBlickOffen;
    if (BO({ neu: 5, imSchirm: 32, imSchirmJetzt: 3 }) !== 3 || BO({ neu: 5, imSchirm: 32 }) !== 32)
        f.push("karteBlickOffen zählt die Karten im Schirm des offenen Wechsels nicht");
    if (BO(null) !== 0 || BO({ neu: 5, imSchirm: 32, fertigS: 9 }) !== 0 || BO({ neu: 0, imSchirm: 32 }) !== 0)
        f.push("karteBlickOffen zählt außerhalb des offenen Wechsels");
    if (!AnazhRealm.karteBlickRiss(1507, 900))
        f.push("provoziert (frist 900 von 1 507): der Nerv der Scheibe schweigt");
    if (AnazhRealm.karteBlickRiss(1507, 300) || AnazhRealm.karteBlickRiss(50, 49))
        f.push("der Nerv der Scheibe feuert ohne Bruch (300 von 1 507 · 49 von 50)");
    if (!/Takt stand 1200 ms$/.test(AnazhRealm.karteWechselZeile({ ...WZ, standMs: 1200 }, 62)))
        f.push("karteWechselZeile nennt nicht, wie lange der Takt stand");
    // A46b: die Arbeit je Bild (Radeon: 13 Bilder/s, 10 ms Scheibe) · die Scheibe als Anteil der Bildzeit · der Nerv der Arbeit
    const JB = AnazhRealm.karteArbeitJeBild(2300, 900, 230, 17.7);
    if (!JB || Math.abs(JB.cpu - 10) > 1e-9 || Math.abs(JB.bildMs - 76.96) > 0.01 || Math.abs(JB.jeS - 12.99) > 0.01)
        f.push(`karteArbeitJeBild rechnet ${JSON.stringify(JB)} — Soll cpu 10 · Bild 76,96 ms · 12,99 Bilder/s`);
    if (AnazhRealm.karteArbeitJeBild(10, 0, 0, 1) !== null) f.push("karteArbeitJeBild rechnet ohne Bild");
    // A46c: der Preis des Schritts (fest neu 3 ms, Gedächtnis 0,5 ms, je Blick 1 ms) und das Gedächtnis der Bühne (provoziert: eine Hülle fehlt)
    const SB = {};
    AnazhRealm.karteSchrittBuchen(SB, 3, 4, 4, false);
    AnazhRealm.karteSchrittBuchen(SB, 0.5, 2, 2, true);
    const SZ = AnazhRealm.karteSchrittZeile(SB, 1);
    if (!/Schritt 2\.0 je Karte, fest 1\.75 ms \(neu 3\.00 · Gedächtnis 0\.50\) · je Blick 1\.00 ms/.test(SZ))
        f.push(`karteSchrittZeile nennt „${SZ}“ — Soll 2 Schritte, fest 1,75 (neu 3 · Gedächtnis 0,5), je Blick 1 ms`);
    if (AnazhRealm.karteSchrittZeile({}, 1) !== "") f.push("karteSchrittZeile nennt einen Schritt ohne Schritt");
    const zB = {},
        gB = {};
    const stB = { z: zB, g: gB, h: 3 };
    if (
        !AnazhRealm.karteBuehneHaelt(stB, zB, gB, 3) ||
        AnazhRealm.karteBuehneHaelt(stB, zB, gB, 2) ||
        AnazhRealm.karteBuehneHaelt(stB, zB, {}, 3) ||
        AnazhRealm.karteBuehneHaelt(null, zB, gB, 3)
    )
        // prettier-ignore
        f.push("karteBuehneHaelt hält eine Bühne, die eine andere Gestalt oder eine fehlende Hülle trägt");
    if (
        !/Karte je Bild 10\.0 ms Haupt-Faden/.test(
            AnazhRealm.karteWechselZeile({ ...WZ, jeBild: { ...JB, vor: 70 } }, 62)
        )
    )
        f.push("karteWechselZeile nennt die Arbeit der Karte je Bild nicht");
    const AR = (cpu, gpu, bilder) => AnazhRealm.karteArbeitRiss({ cpu, gpu, bildMs: 77, bilder });
    if (!AR(16, 10, 200) || !AR(9, 52, 200))
        f.push("provoziert (16 ms Haupt-Faden · 52 ms GPU je Bild): der Nerv der Arbeit schweigt");
    if (AR(10, 34, 200) || AR(40, 80, 50)) f.push("der Nerv der Arbeit feuert ohne Bruch (10 ms · 34 ms · 50 Bilder)");
    // die Radix-Auswahl von grenzeK = die Halbierung, die sie ablöste (31 Bit-Schritte, dann die Lage): 400 Felder, viele Gleichstände
    const halb = (k, M) => {
        const b = new Float32Array(1);
        const zahl = (pr) => k.reduce((s, x, i) => s + (pr(x, i) ? 1 : 0), 0);
        let [lo, hi] = [0, 0x7f800000];
        while (hi - lo > 1) {
            const mid = lo + ((hi - lo) >>> 1);
            new Uint32Array(b.buffer)[0] = mid;
            if (zahl((x) => x >= b[0]) >= M) lo = mid;
            else hi = mid;
        }
        new Uint32Array(b.buffer)[0] = lo;
        const t = b[0];
        const rest = M - zahl((x) => x > t);
        let [jlo, jhi] = [0, k.length];
        while (jhi - jlo > 1) {
            const mid = jlo + ((jhi - jlo) >>> 1);
            if (zahl((x, i) => i < mid && x === t) >= rest) jhi = mid;
            else jlo = mid;
        }
        return { bits: lo, j: jhi };
    };
    let saat = 0x9e3779b9;
    const zz = () => (saat = (Math.imul(saat ^ (saat >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0) / 4294967296;
    let gw = 0;
    for (let n = 0; n < 400; n++) {
        const k = new Float32Array(1 + Math.floor(zz() * (n % 4 === 0 ? 900 : 120)));
        const stufen = 1 + Math.floor(zz() * 12);
        for (let i = 0; i < k.length; i++)
            k[i] = zz() < 0.3 ? 0 : n % 3 ? Math.ceil(zz() * stufen) / stufen : zz() * 50;
        const pos = k.reduce((s, x) => s + (x > 0 ? 1 : 0), 0);
        if (!pos) continue;
        const M = 1 + Math.floor(zz() * pos);
        const [a, h] = [AnazhRealm.karteGrenzeWahl(k, M), halb(k, M)];
        if (a.bits === h.bits && a.j === h.j) gw++;
        else if (f.length < 40)
            f.push(`karteGrenzeWahl ≠ Halbierung (Feld ${n}, M ${M}): ${a.bits}/${a.j} statt ${h.bits}/${h.j}`);
    }
    AnazhRealm._karteGrenzeGleich = gw;
    const G0 = AnazhRealm.karteGrenzeWahl(Float32Array.of(0, 1, 2), 0);
    if (G0.bits !== new Uint32Array(Float32Array.of(3.0e38).buffer)[0] || G0.j !== 0)
        f.push("karteGrenzeWahl bei M = 0 nicht 3e38 / 0");
    const GF = AnazhRealm.karteGeraetFaktor;
    if (GF(50, 99) !== 1 || GF(5093, 9423) !== 5093 / 9423 || GF(9000, 3000) !== 1 || GF(1, 1000) !== 0.25)
        f.push(
            `karteGeraetFaktor ${GF(50, 99)} ${GF(5093, 9423)} ${GF(9000, 3000)} ${GF(1, 1000)} statt 1 · 0,54 · 1 · 0,25`
        );
    if (!AnazhRealm.karteGabeRiss(60, 34, 6, 0.5))
        f.push("provoziert (Gabe 60 über 34 + 6 ms): der Nerv der Gabe schweigt");
    if (!AnazhRealm.karteGabeRiss(10, 34, 6, 1.5)) f.push("provoziert (Faktor 1,5): der Nerv der Gabe schweigt");
    if (AnazhRealm.karteGabeRiss(38, 34, 6, 0.54)) f.push("der Nerv der Gabe feuert ohne Bruch");
    const ZF = AnazhRealm.karteZielFrei;
    const [z0, z1] = [{}, {}];
    if (ZF(z0, z0)) f.push("provoziert (Bühne und Ablage im selben Ziel): der Nerv der zwei Ziele schweigt");
    if (!ZF(z1, z0) || !ZF(z0, null)) f.push("der Nerv der zwei Ziele feuert ohne Bruch (anderes Ziel · keine Ablage)");
    const V = AnazhRealm.karteL1Vorziehen;
    if (!V(true, true, true)) f.push("provoziert (Wechsel offen · Platte wartet · L1 fehlt): die L1 reist nicht mit");
    if (V(false, true, true) || V(true, false, true) || V(true, true, false))
        f.push("die Wahrheit (kein Wechsel · Platte da · L1 im Cache): die L1 reiste vor");
    const D2 = AnazhRealm.karteWechselD2;
    if (D2(250000, true, true) !== 0)
        f.push("provoziert (Wechsel offen · im Schirm): die Frage reist mit dem fernen Weg²");
    if (D2(250000, false, true) !== 250000 || D2(250000, true, false) !== 250000)
        f.push("die Wahrheit (kein Wechsel · außer Blick): die Frage verlor ihren Weg²");
    // die halbe Karte: provoziert (ihre Zelle liegt, wartet nicht mehr) feuert den Nerv, die wartende schweigt
    const OF = AnazhRealm.karteOffenFaellt;
    if (OF(true, false, false) !== AnazhRealm.KARTE_OFFEN_LIEGT)
        f.push("provoziert (die halbe Karte wartet nicht mehr): sie hielt die Bühne");
    if (OF(true, false, true) || !OF(false, false, true) || !OF(true, true, true))
        f.push("die Wahrheit (wartet · fiel · scheiterte): die halbe Karte urteilte falsch");
    // die Reihen zeigen kein altes Gesetz: provoziert (die alte Schicht steht · die Schicht nie geleert) feuert, die leere und die neue
    // Schicht schweigen
    const A = AnazhRealm.karteZeigtAlt;
    if (!A({ voll: 3 }, { voll: "a1" }, "b2", [3, 3], [98]) || !A({}, {}, "b2", [3, 3], [98]))
        f.push("provoziert (alte Schicht · zeigt nicht auf die leere): der Nerv der Reihen schwieg");
    if (A({}, {}, "b2", [98, 98], [98]) || A({ voll: 3, kahl: 7 }, { voll: "b2", kahl: "b2" }, "b2", [3, 7], [98]))
        f.push("die Wahrheit (leer · neu gelegt): der Nerv der Reihen feuerte");
    const reihe = [
        20.7, 7.71, 6.85, 7.07, 17.52, 6.54, 7.85, 7.61, 16.59, 6.83, 5.41, 5.61, 11.83, 6.97, 7.08, 4.78, 27.43, 4.5,
    ];
    const gut = 0.5;
    let [konto, summe, schritte] = [0, 0, 0];
    const gemessen = reihe.slice(0, 4);
    const N = 3600;
    for (let i = 0; i < N; i++) {
        const e = AnazhRealm.scheibeErwartet(gemessen);
        konto = AnazhRealm.scheibeKonto(konto, gut, e);
        if (!AnazhRealm.scheibeDarf(konto, e)) continue;
        const ms = reihe[schritte++ % reihe.length];
        gemessen.push(ms);
        konto -= ms;
        summe += ms;
    }
    const mittel = summe / N;
    const je = N / Math.max(1, schritte);
    if (!(mittel <= gut)) f.push(`das Mittel ${mittel.toFixed(3)} ms je Bild über der Gutschrift ${gut}`);
    if (!(je >= 5 && je <= 50)) f.push(`ein Schritt je ${je.toFixed(1)} Bilder, außerhalb 5–50 (Forsyth 2001)`);
    // die Scheiben der Ablage (platz8, A9c): der Plan der OMEN (die Züge mit ihren Gruppen) teilt sich so, dass jede Scheibe im Modell
    // ihr Maß hält, jede Gruppe genau einmal rechnet und die Reihe der Züge steht; der Nerv feuert bei 40 ms, bei 5 ms schweigt er
    const KA = AnazhRealm.KARTE_ABLAGE;
    const plan = [
        { pipe: "stufe0", x: 112, y: 448 },
        { pipe: "saumH", x: 16, y: 448 },
        { pipe: "saumK", x: 16, y: 448 },
        { pipe: "grenzeK", x: 32, y: 1 },
        { pipe: "bc1", x: 8, y: 224 },
        { pipe: "bc5", x: 4, y: 112 },
        { pipe: "sicht", x: 64, y: 1 },
    ];
    const S = AnazhRealm.karteAblageScheiben(plan, KA);
    const groesste = Math.max(...S.scheiben.map((s) => s[2]));
    if (!(groesste <= KA.scheibeMs + 1e-9))
        f.push(`eine Scheibe im Modell ${groesste.toFixed(2)} ms über ${KA.scheibeMs}`);
    for (const z of plan) {
        const t = S.zuege.filter((x) => x.pipe === z.pipe);
        const gruppen = t.reduce((a, x) => a + x.x * x.y, 0);
        const achse = KA.teilung[z.pipe];
        const deck = t.every((x, i) => i === 0 || x.oy === t[i - 1].oy + (achse === "x" ? t[i - 1].x : t[i - 1].y * achse)); // prettier-ignore
        if (gruppen !== z.x * z.y || !deck || t[0].oy !== 0)
            f.push(`die Scheiben von ${z.pipe}: ${gruppen} Gruppen statt ${z.x * z.y}`);
    }
    if (S.scheiben[0][0] !== 0 || S.scheiben[S.scheiben.length - 1][1] !== S.zuege.length)
        f.push("die Scheiben decken die Züge nicht");
    if (!AnazhRealm.karteScheibeRiss(40, 6)) f.push("provoziert (eine Scheibe 40 ms): der Nerv der Scheibe schwieg");
    if (AnazhRealm.karteScheibeRiss(5, 6)) f.push("die Wahrheit (eine Scheibe 5 ms): der Nerv der Scheibe feuerte");
    return f;
};
// DIE WURZELN DES GESETZES DER KARTE (karte2, `_karteGesetz`): die Glieder, deren Code die Bytes einer Schicht bestimmt — die Bühne und
// ihr Stoff der Ablage, der Bake, der Plan und der Rechner der Ablage (sein WGSL), der Saum, die Stufe des Jahrs. Ihre Hülle (die Regel
// der Gießer, `gesetzHuelle`) ist die Fassung im Schlüssel jeder Schicht und im Rest der Platte.
AnazhRealm.KARTE_GESETZ_WURZELN = Object.freeze([
    "_karteWeltBacken",
    "_karteBuehne",
    "_karteAblage",
    "_karteRechenPlan",
    "_karteRechnerBau",
    "_karteSaumVon",
    "_karteJahr",
    "KARTE_RECHNER_WGSL",
    // der Stoff, den die Bühne an der L1 zeichnet (studio-stoff, das Register `_foundryMats`): die Albedo und die Normale der Karte
    // sind seine — ein Tausch des Stoffs ist ein Tausch des Bakes
    "_foundryTreeMaterial",
]);
// ein Glied der Klasse beim Namen: die Methode des Prototyps, sonst das Feld der Klasse (eine statische Funktion, ein Gesetz)
AnazhRealm._klassenDing = (k) =>
    typeof AnazhRealm.prototype[k] === "function" ? AnazhRealm.prototype[k] : AnazhRealm[k];
// DIE HÜLLE EINES GESETZES (rein, karte2; die Regel von `gestaltGleich`): jede Wurzel und jedes Glied, das sie beim Namen nennt
// (`this.x`, `AnazhRealm.X`), weiter hinab nur durch ein Glied, das selbst GIESST (`BAUT`) — dazu jeder gelesene Wert, der ein Gesetz
// ist: ein Text, eine Zahl, ein gefrorenes Objekt (`Object.freeze`, die Tafeln der Klasse); ein veränderlicher Zustand ist keins.
// NUR WAS DIE BYTES FORMT (karte3, Schlange A9): vier Regeln, aus dem Text des nennenden Glieds gelesen, nie aus einer Liste von Hand —
// (1) ein RUF, DESSEN WERT NIEMAND NIMMT (ein Satz `this.x(…);`, auch hinter `if (…)`, `else`, `throw`), ist bei einem Gehilfen eine
// Meldung, Buchung oder ein Zustand (`_karteNerv`, `_foundryLiefer`, `_karteJahrGelegt`, `_bruchMelden`) — nie ein Byte der Karte;
// (2) was in ein LICHT-FACH des Stoffs fließt (`licht`, `KARTE_LICHT_FAECHER`: die Fächer, die three erst NACH `diffuseColor` liest), ist
// nie ein Byte: die Bühne schreibt Albedo, Normale, Tiefe und Sonnen-Sicht — so fällt auch ein Stoff-Gießer, der nur Licht-Fächer
// schreibt (`_leuchtStoff`: der Licht-Pool im Leuchten), seine Sätze am Stoff (`_naesseImStoff`) urteilen für sich;
// (3) ein Wert, den nur die UHR liest (`const frist = this._bauFrist(…)` … `performance.now() >= frist`), ist die Frist des Takts;
// (4) ein Wert, der ein FELD eines eigenen Objekts füllt, das die Hülle nie liest (`lichtKarte: A._lichtKarteNeu(T)`), formt nichts;
// (5) ein Glied, das die Hülle selbst ZUWEIST (`A.__windArtK = class …`, `A._haarLichtK = HaarLicht`), ist das GEDÄCHTNIS seines
// Zuweisers — sein Gesetz ist dessen Text, schon in der Fassung; trüge sie es, wechselte sie, sobald der erste Stoff es anlegt
// (OMEN 11.12.: 177 → 179 Glieder, 9e2fecc5 → ef18f85e, 56 Karten neu nach dem Tausch von gelaende-core, ohne neues Gesetz).
// Bis karte3 trug die Hülle 209 Glieder in 23 Büchern, darunter die Frist, den Nerv, die Buchung und den Licht-Pool: ein Tausch des
// Lichts (afbd1155, `_lichtKarteTerm`) hätte jede Karte neu gebacken. Band: Epic, World Partition Builder (2024, `-BuildHLODs`: es baut
// nur, was die Rebuild-Policy per Hash veraltet nennt) — höchstens EIN Neubau je geänderter Eingabe, keiner ohne (Mokhov et al. 2018)
// `ding(name)` → Funktion | Wert | undefined; `opt.licht` die Licht-Fächer → { namen (sortiert), dinge (in derselben Reihe: ihre
// Identität ist der Schlüssel des Lesens), licht (die Licht-Gießer, deren Sätze gelesen sind) }
AnazhRealm.gesetzHuelle = (ding, wurzeln, opt = {}) => {
    const ruft = /\b(?:this|AnazhRealm|A)\.(\w+)\b(\s*\()?/g;
    const wurzel = new Set(wurzeln || []);
    const licht = opt.licht || AnazhRealm.KARTE_LICHT_FAECHER || [];
    const gesetz = (d) =>
        typeof d === "function" ||
        typeof d === "string" ||
        typeof d === "number" ||
        typeof d === "boolean" ||
        (!!d && typeof d === "object" && Object.isFrozen(d));
    const giesst = (d) => typeof d === "function" && AnazhRealm.BAUT.test(String(d));
    const ohneKommentar = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
    // die rechte Seite jeder Zuweisung an ein Licht-Fach, bis zum `;` der Tiefe 0 → [[von, bis]]
    const lichtRx = licht.length ? new RegExp(`\\.(?:${licht.join("|")})\\s*=(?!=)`, "g") : null;
    const lichtBereiche = (t) => {
        const b = [];
        for (const m of lichtRx ? t.matchAll(lichtRx) : []) {
            let [i, d] = [m.index + m[0].length, 0];
            for (; i < t.length; i++) {
                const c = t[i];
                if (c === "(" || c === "[" || c === "{") d++;
                else if (c === ")" || c === "]" || c === "}") {
                    if (--d < 0) break;
                } else if (c === ";" && d === 0) break;
            }
            b.push([m.index, i]);
        }
        return b;
    };
    // (1) der Ruf bei `i` (seine Klammer öffnet bei `auf`) ist ein Satz, dessen Wert niemand nimmt
    const verworfen = (t, i, auf) => {
        let j = i - 1;
        while (j >= 0 && /\s/.test(t[j])) j--;
        let vorn = j < 0 || t[j] === ";" || t[j] === "{" || t[j] === "}" || /\b(?:else|throw)$/.test(t.slice(Math.max(0, j - 5), j + 1)); // prettier-ignore
        if (!vorn && t[j] === ")") {
            let [d, k] = [0, j];
            for (; k >= 0; k--) if (t[k] === ")") d++; else if (t[k] === "(" && --d === 0) break; // prettier-ignore
            vorn = /\b(?:if|while|for)\s*$/.test(t.slice(Math.max(0, k - 8), k));
        }
        if (!vorn) return false;
        let [k, d] = [auf, 0];
        for (; k < t.length; k++) if (t[k] === "(") d++; else if (t[k] === ")" && --d === 0) break; // prettier-ignore
        for (k++; k < t.length && (t[k] === " " || t[k] === "\t"); k++);
        return k >= t.length || t[k] === ";" || t[k] === "\n" || t[k] === "}";
    };
    // (3) der Ruf steht in `const v = …` und `v` liest nur die Uhr
    const nurUhr = (t, i) => {
        const m = /(?:^|[\n;{])\s*(?:const|let)\s+(\w+)\s*=[^;\n]*$/.exec(
            t.slice(Math.max(0, t.lastIndexOf("\n", i)), i)
        );
        if (!m) return false;
        const v = m[1];
        const rest = t.slice(i);
        const nutz = [...rest.matchAll(new RegExp(`(?<![\\w$.])${v}(?![\\w$])`, "g"))];
        const uhr = new RegExp(`(?:performance|Date)\\.now\\(\\)\\s*[<>]=?\\s*${v}(?![\\w$])|(?<![\\w$.])${v}\\s*[<>]=?\\s*(?:performance|Date)\\.now\\(\\)`); // prettier-ignore
        return (
            nutz.length > 0 &&
            nutz.every((u) => uhr.test(rest.slice(Math.max(0, u.index - 40), u.index + v.length + 40)))
        );
    };
    // (2) ein Licht-Gießer: er schreibt Fächer des Stoffs, nur Licht-Fächer, und gibt nichts als seinen Stoff zurück
    const ohneInnere = (t) => {
        const kopf = t.indexOf("{");
        let [aus, i] = [t.slice(0, kopf + 1), kopf + 1];
        const innen = /(?:\bfunction\b[^{]*|=>\s*)\{/g;
        innen.lastIndex = i;
        for (let m; (m = innen.exec(t));) {
            aus += t.slice(i, m.index);
            let [k, d] = [m.index + m[0].length, 1];
            for (; k < t.length && d; k++) d += t[k] === "{" ? 1 : t[k] === "}" ? -1 : 0;
            i = innen.lastIndex = k;
        }
        return aus + t.slice(i);
    };
    const lichtGiesser = (t) => {
        const fach = [...t.matchAll(/\.(\w+Node|setupLightingModel)\s*=(?!=)|\bdiffuseColor\b/g)].map((m) => m[1] || "diffuseColor"); // prettier-ignore
        if (!fach.length || fach.some((f) => !licht.includes(f))) return false;
        let rest = t;
        for (const [a, e] of lichtBereiche(t).reverse()) rest = rest.slice(0, a) + rest.slice(e);
        rest = ohneInnere(rest);
        const stoff = (/^[^(]*\(\s*(\w+)/.exec(rest) || [])[1];
        return [...rest.matchAll(/\breturn\b\s*([^;}\n]*)/g)].every((m) => !m[1].trim() || m[1].trim() === stoff);
    };
    // (6) ein Zweig einer FREMDEN ART (`artTotBereiche`): die Zweige der Leiber in einem Gießer vieler Arten formen kein Byte der Karte
    const fremd = opt.fremd || AnazhRealm.KARTE_FREMDE_ARTEN || [];
    // … und mit `opt.lebend` (die Arten EINER Gestalt) jeder Zweig, den keine ihrer Arten nimmt: die Fassung je Arten-Satz
    const tot = (t) =>
        AnazhRealm.bereicheVereint(lichtBereiche(t).concat(AnazhRealm.artTotBereiche(t, fremd, opt.lebend || null)));
    const [von, offen, lichtG] = [new Map(), [...wurzel], new Set()];
    const lies = (t, nurSaetze) => {
        const bereiche = tot(t);
        for (const m of t.matchAll(ruft)) {
            const n = m[1];
            if (!m[2] && /^\s*=(?!=)/.test(t.slice(m.index + m[0].length))) gedaechtnis.add(n); // (5)
            if (von.has(n) || bereiche.some(([a, e]) => m.index > a && m.index < e)) continue;
            const d = ding(n);
            const satz = !!m[2] && verworfen(t, m.index, m.index + m[0].length - 1);
            if (nurSaetze && !satz) continue; // im Licht-Gießer gießen nur seine Sätze am Stoff
            if (satz && !giesst(d)) continue; // (1)
            if (m[2] && !giesst(d) && nurUhr(t, m.index)) continue; // (3)
            if (satz && lichtGiesser(ohneKommentar(String(d)))) {
                if (!lichtG.has(n)) lichtG.add(n) && lies(ohneKommentar(String(d)), true); // (2)
                continue;
            }
            // (4) der Wert füllt ein FELD eines eigenen Objekts (`lichtKarte: A._lichtKarteNeu(T)` in `x = { … }`, `return { … }`): er zählt
            // erst, wenn die Hülle das Feld liest — ein Objekt, das ein Ruf nimmt (die Optionen eines three-Baus), liest der Ruf
            const zeile = t.slice(t.lastIndexOf("\n", m.index) + 1, m.index);
            const f = (/^\s*(\w+)\s*:\s*[^,;{}?]*$/.exec(zeile) || [])[1];
            let [k, tief] = [m.index - 1, 0];
            for (; f && k >= 0; k--) if (t[k] === "}") tief++; else if (t[k] === "{" && --tief < 0) break; // prettier-ignore
            const vor = f && k > 0 ? t.slice(Math.max(0, k - 8), k).trimEnd() : "";
            if (f && /(?:[^=!<>]=|\breturn|\|\||\?\?|:)$/.test(vor)) feld.push([n, f]);
            else offen.push(n);
        }
    };
    const [feld, texte, gedaechtnis, lebt] = [[], [], new Set(), new Map()];
    const schreite = () => {
        while (offen.length) {
            const k = offen.pop();
            if (von.has(k) || gedaechtnis.has(k) || k === "prototype" || k === "VERSION") continue; // die Klasse selbst und die Zahl der Ausgabe sind kein Gesetz
            const d = ding(k);
            // ein Wert ohne Funktion ist ein Gesetz nur beim GROSSEN Namen (`AnazhRealm.KARTE_JAHR`): ein Zähler der Klasse (`__bewegungBild`,
            // je Bild +1) wechselte sonst die Fassung je Bild, und jede Karte büke je Bild neu (4496 9.12., Akt 3839: 51 Karten, F je Lesung neu)
            if (!gesetz(d) || (typeof d !== "function" && !/^[A-Z][A-Z0-9_]*$/.test(k))) continue;
            von.set(k, d);
            if (typeof d !== "function") continue;
            if (!wurzel.has(k) && !giesst(d)) continue; // ein Gehilfe: seine Rufe gießen nicht
            const t = ohneKommentar(String(d));
            let ohneLicht = t;
            for (const [a, e] of tot(t).reverse()) ohneLicht = ohneLicht.slice(0, a) + ohneLicht.slice(e);
            texte.push(ohneLicht);
            lebt.set(k, ohneLicht); // der LEBENDE Text ist die Eingabe: ein toter Zweig ändert keine Fassung
            lies(t, false);
        }
    };
    // (4) bis zum Fixpunkt: ein Feld ist gelesen, wenn die Hülle seinen Namen öfter nennt, als sie es füllt
    for (let mehr = true; mehr;) {
        schreite();
        const alle = texte.join("\n");
        const zahl = (rx) => (alle.match(rx) || []).length;
        const warten = feld.splice(0);
        mehr = false;
        for (const [n, f] of warten)
            if (von.has(n)) continue;
            else if (
                zahl(new RegExp(`(?<![\\w$])${f}(?![\\w$])`, "g")) >
                zahl(new RegExp(`(?<![\\w$.])${f}\\s*:(?!:)|\\.${f}\\s*=(?!=)`, "g"))
            )
                mehr = offen.push(n) > 0; // prettier-ignore
            else feld.push([n, f]);
    }
    const namen = [...von.keys()].filter((n) => !gedaechtnis.has(n)).sort();
    return {
        namen,
        dinge: namen.map((n) => von.get(n)),
        licht: [...lichtG].sort(),
        texte: namen.map((n) => lebt.get(n)),
    };
};
// DER NERV DES WECHSELS (rein, karte3): `vor`, `jetzt` je { namen, dinge, fassung } — eine neue Fassung ist nur ein neues Gesetz, wenn
// mindestens EINE Funktion der Hülle eine andere ist (ein Tausch) oder die Hülle andere Glieder trägt; wechselten nur Werte, ist ein
// Zustand im Gesetz (Satz 8: ein Gesetz ist Code, nie Zustand — Schwelle 0) → null | der Riss als Text (vorher → jetzt, die Werte)
AnazhRealm.gesetzWechselTraegt = (vor, jetzt) => {
    if (!vor || !jetzt || vor.fassung === jetzt.fassung) return null;
    if (vor.namen.join() !== jetzt.namen.join()) return null; // die Hülle trägt andere Glieder: ein neues Gesetz
    const anders = jetzt.namen.filter((n, i) => vor.dinge[i] !== jetzt.dinge[i]);
    if (anders.some((n) => typeof jetzt.dinge[jetzt.namen.indexOf(n)] === "function")) return null;
    return `Fassung ${vor.fassung} → ${jetzt.fassung}, gewechselt ${anders.length ? "nur die Werte " + anders.join(", ") : "kein Glied"}`; // prettier-ignore
};
// DIE LICHT-FÄCHER DES STOFFS (karte3): was three r184 erst in `setupLighting`/`setupOutput` liest — nach `setupDiffuseColor` (colorNode,
// opacityNode, alphaTestNode, maskNode), `setupNormal` (normalNode) und der Lage (positionNode); die Bühne der Karte schreibt nur
// `diffuseColor`, `normalView`, die Tiefe und die Sonnen-Sicht (`_karteBuehne`, `B.mrt`), keines dieser Fächer formt ein Byte
// (vendor/three.webgpu.min.js, NodeMaterial.setupLighting: backdropNode, backdropAlphaNode, emissiveNode, lightsNode, envNode, aoNode)
// DIE ARTEN, DIE KEINE KARTE BACKT (Regel 6 der Hülle, Schlange A46): die Stoffe der Leiber — Haar, Haut, Fell, Strähne. Der Gießer
// `_foundryTreeMaterial` gießt jede Art; über seine Leib-Zweige trug die Hülle der Karte 150 von 184 Gliedern (OMEN 12.12.), darunter
// Wasser, Himmel, Sicht und Kosten — ein Tausch eines davon büke jede Karte neu, deren Bytes er nie berührt. Der Nerv an der Bühne
// (`karteArtFremd` in `_karteWeltBacken`) meldet, sobald eine Karte doch einen Stoff dieser Arten backt: dann ist die Hülle zu eng.
AnazhRealm.KARTE_FREMDE_ARTEN = Object.freeze(["hair", "haut", "skin", "fell", "fellSchale", "straehne"]);
// rein: der Arten-Satz einer Gestalt als Text (sortiert, Komma) — ein Teil ohne Art oder kein Teil: null (die ganze Fassung)
AnazhRealm.karteArtenSatz = (arten, artLos) => (artLos || !arten || !arten.size ? null : [...arten].sort().join(","));
// rein: die Arten, die die Platte nannte, trägt der Bau — ungewusst (null/undefined) vorher ist kein Bruch
AnazhRealm.karteArtenTragen = (vorher, jetzt) => vorher == null || vorher === jetzt;
// rein: die Art eines gebackenen Stoffs (`userData.foundryKind`) ist fremd — gleich oder ihr Anfang (`straehne3`)
AnazhRealm.karteArtFremd = (art, fremd = AnazhRealm.KARTE_FREMDE_ARTEN) =>
    typeof art === "string" && fremd.some((f) => art === f || art.startsWith(f));
// rein: Bereiche [[von, bis]] sortiert und verschmolzen — ein Text schneidet überlappende Bereiche nur so heil heraus
AnazhRealm.bereicheVereint = (b) => {
    const s = b.slice().sort((x, y) => x[0] - y[0]);
    const r = [];
    for (const [a, e] of s)
        if (r.length && a <= r[r.length - 1][1]) r[r.length - 1][1] = Math.max(r[r.length - 1][1], e);
        else r.push([a, e]);
    return r;
};
// DIE TOTEN ZWEIGE EINER ART (rein, Regel 6): im Text `t` jeder Zweig, den nur eine Art aus `fremd` nimmt — `if (kind === "hair") …`,
// `kind === "skin" || kind === "haut" ? a : b` (nur `a`), und jeder Name `const v = kind === "fell"`, der so eine Bedingung trägt.
// Eine Bedingung ist tot, wenn jedes Glied ihres `||` tot ist und in ihm ein Glied des `&&`; alles andere (`!v`, ein Feld) lebt.
// Quelle: Mokhov, Mitchell, Peyton Jones 2018 (Build Systems à la Carte) — keine Neubau ohne geänderte Eingabe: ein Zweig, den die Karte
// nie nimmt, ist keine Eingabe ihrer Bytes → [[von, bis]]
// `lebend` (die Arten EINER Gestalt, `foundryKind` ihrer Teile): dann ist auch jeder Zweig tot, den keine ihrer Arten nimmt — nur in
// einem Gießer, dessen ERSTER Parameter `kind` ist und der ihn nie neu setzt (sonst hieße `kind` dort etwas anderes)
AnazhRealm.artTotBereiche = (t, fremd, lebend) => {
    if (lebend && (!/^[^(]*\(\s*kind\s*[,)=]/.test(t) || /\bkind\s*=(?!=)/.test(t.slice(t.indexOf(")")))))
        lebend = null;
    if ((!fremd || !fremd.length) && !lebend) return [];
    if (!/\bkind\b/.test(t)) return [];
    fremd = fremd || [];
    const auf = "([{";
    const zu = ")]}";
    const schliesst = (s, i) => {
        for (let d = 0; i < s.length; i++)
            if (auf.includes(s[i])) d++;
            else if (zu.includes(s[i]) && --d === 0) return i;
        return -1;
    };
    const teile = (s, op) => {
        const r = [];
        let [d, a] = [0, 0];
        for (let i = 0; i < s.length; i++)
            if (auf.includes(s[i])) d++;
            else if (zu.includes(s[i])) d--;
            else if (d === 0 && s.startsWith(op, i)) {
                r.push(s.slice(a, i));
                a = i + op.length;
                i = a - 1;
            }
        r.push(s.slice(a));
        return r;
    };
    const namen = new Set();
    const istTot = (roh) => {
        let s = roh.trim();
        while (s[0] === "(" && schliesst(s, 0) === s.length - 1) s = s.slice(1, -1).trim();
        const oder = teile(s, "||");
        if (oder.length > 1) return oder.every(istTot);
        const und = teile(s, "&&");
        if (und.length > 1) return und.some(istTot);
        const m =
            /^kind\s*===\s*"(\w+)"$/.exec(s) ||
            /^"(\w+)"\s*===\s*kind$/.exec(s) ||
            /^kind\.(?:indexOf\("(\w+)"\)\s*===\s*0|startsWith\("(\w+)"\))$/.exec(s);
        if (m) {
            const [x, anfang] = [m[1] || m[2], s.startsWith("kind.")];
            const nimmt = (a) => (anfang ? a.startsWith(x) : a === x);
            return fremd.includes(x) || (!!lebend && !lebend.some(nimmt));
        }
        return /^\w+$/.test(s) && namen.has(s);
    };
    // bis zum `;` (oder Zeilenende) der Tiefe 0 ab `i`
    const satzEnde = (i) => {
        for (let d = 0; i < t.length; i++)
            if (auf.includes(t[i])) d++;
            else if (zu.includes(t[i])) {
                if (--d < 0) return i;
            } else if (d === 0 && (t[i] === ";" || t[i] === "\n")) return i;
        return t.length;
    };
    for (const m of t.matchAll(/\bconst\s+(\w+)\s*=\s*/g))
        if (istTot(t.slice(m.index + m[0].length, satzEnde(m.index + m[0].length)))) namen.add(m[1]);
    const b = [];
    for (const m of t.matchAll(/\bif\s*\(/g)) {
        const k = schliesst(t, m.index + m[0].length - 1);
        if (k < 0 || !istTot(t.slice(m.index + m[0].length, k))) continue;
        let i = k + 1;
        while (/\s/.test(t[i] || "")) i++;
        b.push([i, t[i] === "{" ? schliesst(t, i) + 1 : satzEnde(i)]);
    }
    for (const m of t.matchAll(/\?(?![.?])/g)) {
        const q = m.index;
        if (t[q - 1] === "?") continue;
        let [k, d] = [q - 1, 0];
        for (; k >= 0; k--) {
            const c = t[k];
            if (c === "}" && d === 0) break; // das Ende eines Blocks davor
            if (zu.includes(c)) d++;
            else if (auf.includes(c) && d-- === 0) break;
            else if (d === 0 && (c === "," || c === ";" || c === "?" || c === ":")) break;
            else if (d === 0 && c === "=" && !"=!<>".includes(t[k - 1]) && t[k + 1] !== "=" && t[k + 1] !== ">") break;
        }
        if (!istTot(t.slice(k + 1, q).replace(/^\s*return\b/, ""))) continue;
        let [j, e, n] = [q + 1, 0, 0];
        for (; j < t.length; j++) {
            const c = t[j];
            if (auf.includes(c)) e++;
            else if (zu.includes(c) && --e < 0) break;
            else if (e === 0 && c === "?" && t[j + 1] !== "." && t[j + 1] !== "?" && t[j - 1] !== "?") n++;
            else if (e === 0 && c === ":" && n-- === 0) break;
        }
        b.push([q + 1, j]);
    }
    return b;
};
AnazhRealm.KARTE_LICHT_FAECHER = Object.freeze([
    "emissiveNode",
    "lightsNode",
    "envNode",
    "aoNode",
    "backdropNode",
    "backdropAlphaNode",
    "setupLightingModel",
    "receivedShadowNode",
    "receivedShadowPositionNode",
    "castShadowNode",
    "castShadowPositionNode",
    "shadowPositionNode",
]);
// DIE FASSUNG EINER HÜLLE (rein): der Inhalts-Hash je Glied — Code ohne Kommentar (`_codeKern`: ein Kommentar ändert kein Gesetz), Text,
// Wert — samt dem Gesetz des Kerns (`kern`, KARTEN_GESETZ). Gleiche Hülle, gleiche Fassung: der kalte Boot rechnet dieselbe wie der Tausch.
// Band: Mokhov, Mitchell & Peyton Jones 2018 (Build Systems à la Carte, ICFP, PACMPL 2 Art. 79) — minimal heißt höchstens EIN Neubau je
// geänderter Eingabe und keiner ohne; korrekt heißt gleich dem Ergebnis des kalten Baus
AnazhRealm.gesetzFassung = (H, kern) => {
    const teil = (d) =>
        typeof d === "function" || typeof d === "string" ? AnazhRealm._codeKern(String(d)) : JSON.stringify(d);
    // eine Funktion zählt mit ihrem LEBENDEN Text (`H.texte`: ohne Licht-Fächer und tote Art-Zweige) — sonst büke ein Tausch eines
    // Zweigs, den die Hülle selbst als tot nennt, jede Karte neu
    const texte = H.namen.map((n, i) => n + "=" + (H.texte && H.texte[i] !== undefined ? AnazhRealm._codeKern(H.texte[i]) : teil(H.dinge[i]))); // prettier-ignore
    texte.push("kern=" + JSON.stringify(kern === undefined ? null : kern));
    return AnazhRealm._fassungHash(texte);
};
// IST DER SCHLÜSSEL EINES GEDÄCHTNISSES VOLLSTÄNDIG? (rein, karte2 — das Werkzeug je Gedächtnis: `_gpuGedaechtnis`, ein Memo, eine
// Schicht) `text` der Code des Bauers, `schluessel` die Ausdrücke seines Schlüssels (`this.state.renderer.backend.device`,
// `AnazhRealm.KARTE_RECHNER_WGSL`, `at.masse`), `bindung` je Parameter der Ausdruck am Ruf (ein Literal bindet nichts). Gelesene
// Eingaben: jedes Gesetz der Klasse (`AnazhRealm.GROSS`), jeder Zustand der Welt (`this.state.x`), jedes Gesetz eines Kerns
// (`__xCore.y`) und jeder Parameter (bloß oder je Feld `p.f`). Eine Eingabe ist gedeckt, wenn ein Ausdruck des Schlüssels sie oder
// ein Feld in ihr nennt. → die fehlenden, sortiert ([] = vollständig). Grenze: ein Text sieht keinen Wert, den ein Closure fängt
AnazhRealm.schluesselVollstaendig = (text, schluessel, bindung = {}) => {
    const code = String(text).replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, "$1");
    const kopf = /^[^(]*\(([^)]*)\)/.exec(code);
    const params = kopf
        ? kopf[1]
              .split(",")
              .map((p) => p.trim().replace(/\s*=[\s\S]*$/, ""))
              .filter((p) => /^[A-Za-z_$][\w$]*$/.test(p))
        : [];
    const rumpf = kopf ? code.slice(kopf[0].length) : code;
    const ein = new Set();
    for (const m of rumpf.matchAll(/\bAnazhRealm\.([A-Z][A-Z0-9_]*)\b/g)) ein.add("AnazhRealm." + m[1]);
    for (const m of rumpf.matchAll(/\bthis\.state\.(\w+)/g)) ein.add("this.state." + m[1]);
    for (const m of rumpf.matchAll(/\b(__\w+Core)\.(\w+)/g)) ein.add(m[1] + "." + m[2]);
    const literal = /^(?:true|false|null|undefined|-?\d[\d.]*|"[^"]*"|'[^']*')$/;
    for (const p of params) {
        const b = bindung[p] != null ? String(bindung[p]) : p;
        if (literal.test(b)) continue;
        if (new RegExp(`(?<![\\w$.])${p}(?![\\w$]|\\s*\\.)`).test(rumpf)) ein.add(b);
        for (const m of rumpf.matchAll(new RegExp(`(?<![\\w$.])${p}\\.(\\w+)`, "g"))) ein.add(b + "." + m[1]);
    }
    const deckt = (i) => (schluessel || []).some((k) => i === k || i.startsWith(k + ".") || k.startsWith(i + "."));
    return [...ein].filter((i) => !deckt(i)).sort();
};
// DIE SCHLÜSSEL DER KARTE (karte2) — je Gedächtnis der Ausdruck seines Schlüssels, wie der Ruf ihn reicht: der Rechner der Ablage
// (`_karteRechner`), der Plan (`_kartePlanSchluessel`, für die Puffer und die Lage der Platte)
AnazhRealm.KARTE_SCHLUESSEL = Object.freeze({
    _karteRechnerBau: Object.freeze({
        schluessel: Object.freeze(["this.state.renderer.backend.device", "AnazhRealm.KARTE_RECHNER_WGSL"]),
        bindung: Object.freeze({ dev: "this.state.renderer.backend.device" }),
    }),
    _karteRechenPlan: Object.freeze({
        schluessel: Object.freeze([
            "this.state.renderer.backend.device",
            "at.masse",
            "at.ringe",
            "at.V",
            "at.ch",
            "__phytoCore.KARTEN_GESETZ",
            "AnazhRealm.KARTE_ABLAGE",
        ]),
        bindung: Object.freeze({ nurLage: "true" }),
    }),
});
// der Selbsttest (rein über den Text der Klasse; die Welt ruft ihn wie node — `tausch --regel --selbsttest`): die Schlüssel der Karte
// sind vollständig, der Mutant (WGSL aus dem Schlüssel) fällt, die Hülle des Gesetzes trägt jedes gelesene Gesetz ihrer Wurzeln, eine
// geänderte Zeile Code ändert die Fassung, ein Kommentar nie, und der Nerv urteilt über das Gesetz im Schlüssel
// DIE DECKE IM SELBSTTEST (A141): die Glieder der Klasse selbst (`_karteSchichtNimm`, `_karteZelleFaellt`, `_karteLeerSchicht`) an
// einem Atlas ohne Gerät — 20 Tausche eines Baum-Gesetzes, je Tausch 40 Gestalten unter `|t<n>`, jede zweite mit ihrer zweiten
// Schicht (1 200 Schichten ohne Fallen): die Schichten bleiben ≤ Decke, jede lebende Zelle trägt eigene, der Nerv schweigt; der Mutant
// (kein Opfer an der Decke) reißt ihn → Befunde
AnazhRealm._karteDeckeSelbsttest = function () {
    const f = [];
    const P = AnazhRealm.prototype;
    const glieder = ["_karteDecke", "_karteSchichtNimm", "_karteZelleFaellt", "_karteLeerSchicht", "_karteDeckeNerv"];
    glieder.push("_karteEndet", "_karteFassungFolgt");
    if (glieder.some((g) => typeof P[g] !== "function")) return ["karteDecke: ein Glied der Decke fehlt der Klasse"];
    const tot = AnazhRealm.karteSchluesselTot;
    const J = new Map([["tanne", 3]]);
    if (
        tot("fimp:g:fichte|0", J) ||
        !tot("fimp:tanne|1|ov:ab|t2", J) ||
        tot("fimp:tanne|1|ov:ab|t3", J) ||
        !tot("fimp:tanne|1", J)
    )
        f.push("karteSchluesselTot: tot und lebend vertauscht (Grammatik, alter Stand, Stand von jetzt, ohne Stand)");
    if (AnazhRealm.karteDecke(8192) !== 256 || AnazhRealm.karteDecke(0) !== 256 || AnazhRealm.karteDecke(128) !== 128)
        f.push("karteDecke: die Decke ist nicht min(Gerät, Reihen)");
    const N = AnazhRealm.KARTEN_ATLAS_SCHICHTEN;
    // `erbe`: der Atlas vor dem Tausch dieses Buchs (OMEN 22:00, 292 Schichten, ohne `frei` und `decke`) — er fällt unter die Decke
    // `folgt`: jede neue Fassung wird abgelegt (`_karteEndet`) — die alte fällt, der Atlas steht nach dem zweiten Tausch still
    const lauf = (erbe, folgt) => {
        const bruch = [];
        const at = {
            ...{
                n: 0,
                zellen: new Map(),
                leerIdx: null,
                map: null,
                cap: 0,
            },
            ...{ offen: null, ablage: null, ablageNach: null, fmt: "bc" },
            ...{ vollU: { array: new Float32Array(N) }, kahlU: { array: new Float32Array(N) } },
        };
        const R = { state: { renderer: null }, _kartenAtlas: at, _kernStandJe: new Map(), _impostorBakeQueue: [] };
        R._bruchMelden = (m) => bruch.push(m);
        R._impostorAtlasTexturen = () => at;
        for (const g of glieder) R[g] = P[g];
        let [uhr, hoch, je] = [0, 0, []];
        for (; erbe && at.n < 292; at.n++) at.zellen.set(`fimp:tanne|${at.n}|t0`, { key: `fimp:tanne|${at.n}|t0`, idx: at.n, _gelesen: ++uhr }); // prettier-ignore
        for (let t = 1; t <= 20; t++) {
            R._kernStandJe.set("tanne", t);
            for (let g = 0; g < 40; g++) {
                const z = { key: `fimp:tanne|${g}|t${t}`, idx: null, _gelesen: ++uhr };
                z.idx = R._karteSchichtNimm(at, z);
                at.zellen.set(z.key, z);
                if (g % 2 === 0) z.zweitIdx = R._karteSchichtNimm(at, z);
                hoch = Math.max(hoch, erbe ? z.idx + 1 : at.n);
                if (folgt) R._karteEndet(z, true);
            }
            je.push(at.n);
        }
        return { at, bruch, hoch, je };
    };
    const F = lauf(false, true);
    if (F.bruch.length || F.je[19] !== F.je[1] || F.je[19] > F.je[0] + 3)
        f.push(
            `karteFassungAlt: Schichten je Tausch ${F.je.join(",")} — die alte Fassung fiel nicht, als die neue lag`
        );
    const E = lauf(true);
    if (E.hoch > N || E.bruch.length || [...E.at.zellen.keys()].filter((k) => k.endsWith("|t20")).length !== 40)
        f.push(`karteDecke: der Atlas vor dem Tausch (292 Schichten) legte Schicht ${E.hoch} · ${E.bruch[0] || ""}`);
    const L = lauf();
    const belegt = [L.at.leerIdx];
    for (const z of L.at.zellen.values()) belegt.push(z.idx, ...(Number.isInteger(z.zweitIdx) ? [z.zweitIdx] : []));
    const jetzt = [...L.at.zellen.keys()].filter((k) => k.endsWith("|t20")).length;
    if (L.hoch > N || L.bruch.length)
        f.push(`karteDecke: nach 20 Tauschen ${L.hoch} Schichten bei Decke ${N} · ${L.bruch[0] || ""}`);
    if (new Set(belegt).size !== belegt.length || belegt.some((s) => !Number.isInteger(s)))
        f.push("karteDecke: zwei lebende Zellen teilen eine Schicht (oder eine trägt keine)");
    if (jetzt !== 40)
        f.push(
            `karteDecke: von den 40 Gestalten des Stands von jetzt stehen ${jetzt} — es fiel eine lebende vor einer toten`
        );
    const opfer = AnazhRealm.karteSchichtOpfer;
    AnazhRealm.karteSchichtOpfer = () => null;
    try {
        if (!lauf().bruch.length) f.push("karteDecke: der Mutant (kein Opfer an der Decke) reißt den Nerv nicht");
    } finally {
        AnazhRealm.karteSchichtOpfer = opfer;
    }
    return f;
};
AnazhRealm._karteGedaechtnisSelbsttest = function () {
    const f = [];
    const SV = AnazhRealm.schluesselVollstaendig;
    const bau = "_bau(dev, n, an = 1) { return dev.mach(AnazhRealm.CODE, this.state.licht, n.w, an); }";
    if (SV(bau, ["dev", "AnazhRealm.CODE", "this.state.licht", "n", "an"]).length) f.push(`schluesselVollstaendig: ${SV(bau, ["dev", "AnazhRealm.CODE", "this.state.licht", "n", "an"])} fehlt, Soll nichts`); // prettier-ignore
    if (SV(bau, ["dev", "this.state.licht", "n.w", "an"]).join() !== "AnazhRealm.CODE") f.push("schluesselVollstaendig: der Mutant ohne CODE fällt nicht"); // prettier-ignore
    for (const [n, K] of Object.entries(AnazhRealm.KARTE_SCHLUESSEL)) {
        const t = AnazhRealm.prototype[n];
        if (typeof t !== "function") {
            f.push(`${n}: die Klasse trägt den Bauer nicht`);
            continue;
        }
        const fehlt = SV(String(t), K.schluessel, K.bindung);
        if (fehlt.length) f.push(`${n}: der Schlüssel trägt ${fehlt.join(", ")} nicht — sein Gedächtnis wäre nach einem Wechsel still alt`); // prettier-ignore
    }
    const R = AnazhRealm.KARTE_SCHLUESSEL._karteRechnerBau;
    const mutant = SV(String(AnazhRealm.prototype._karteRechnerBau), ["this.state.renderer.backend.device"], R.bindung);
    if (mutant.join() !== "AnazhRealm.KARTE_RECHNER_WGSL") f.push(`der Mutant (WGSL aus dem Schlüssel des Rechners): ${mutant.join(", ") || "still"}`); // prettier-ignore
    // die Hülle des Gesetzes: jedes Gesetz der Klasse, das eine Wurzel liest, steht in ihr
    const ding = AnazhRealm._klassenDing;
    const H = AnazhRealm.gesetzHuelle(ding, AnazhRealm.KARTE_GESETZ_WURZELN);
    for (const w of [
        "_karteWeltBacken",
        "_karteRechnerBau",
        "KARTE_RECHNER_WGSL",
        "KARTE_SONNEN_SICHT",
        "_karteSaumVon",
        "_baumWindStoff",
        "_laubStoffNormale",
        "_naesseImStoff",
    ])
        if (!H.namen.includes(w)) f.push(`gesetzHuelle: ${w} fehlt der Hülle (${H.namen.length} Glieder)`);
    // … und nur sie (karte3): die Frist, der Nerv, die Buchung, der Zustand der Schicht und der Licht-Pool formen kein Byte
    for (const w of [
        "_bauFrist",
        "_foundryLiefer",
        "_karteNerv",
        "_karteJahrGelegt",
        "_bruchMelden",
        "_lichtKarteTerm",
        "_leuchtStoff",
    ])
        // prettier-ignore
        if (H.namen.includes(w)) f.push(`gesetzHuelle: ${w} steht in der Hülle (genannt von ${H.namen.filter((n, i) => H.texte[i] && H.texte[i].includes(w + "(")).join(", ") || "?"}) — ein Tausch, der nur ihn ändert, büke jede Karte neu`);
    // die vier Regeln an der kleinen Klasse, je mit Mutant: (1) der verworfene Ruf, (2) das Licht-Fach, (3) die Frist an der Uhr, (4) das Feld
    const RG = {
        w: function (mat) { this._melde(1); const frist = this._frist(); if (performance.now() >= frist) return null; this._licht(mat); mat.colorNode = this._farbe(); mat.positionNode = this._beutel().lebt; return this._wert(2) + AnazhRealm.X; }, // prettier-ignore
        _melde: function () { return 1; }, // prettier-ignore
        _frist: function () { return 9; }, // prettier-ignore
        _wert: function () { return 2; }, // prettier-ignore
        _farbe: function () { return THREE.TSL.vec3(1); }, // prettier-ignore
        _licht: function (mat) { const T = THREE.TSL; mat.emissiveNode = this._pool(T); this._nass(mat); return mat; }, // prettier-ignore
        _pool: function () { return THREE.TSL.vec3(0); }, // prettier-ignore
        _nass: function (mat) { mat.colorNode = THREE.TSL.vec3(0.5); }, // prettier-ignore
        // (4) das Feld: der Beutel füllt zwei Felder, die Wurzel liest eines
        _beutel: function () {
            const T = THREE.TSL;
            return {
                tot: this._totFeld(T),
                lebt: this._lebtFeld(T),
            };
        },
        _totFeld: function () { return THREE.TSL.vec3(2); }, // prettier-ignore
        _lebtFeld: function () { return THREE.TSL.vec3(3); }, // prettier-ignore
        X: 3,
    };
    const huelleVon = (mut) => {
        const Q = Object.assign({}, RG, mut);
        return AnazhRealm.gesetzHuelle((k) => Q[k], ["w"], { licht: AnazhRealm.KARTE_LICHT_FAECHER }).namen.join();
    };
    const HR = huelleVon({});
    const SOLL = "X,_beutel,_farbe,_lebtFeld,_nass,_wert,w";
    if (HR !== SOLL) f.push(`gesetzHuelle: die vier Regeln tragen ${HR}, Soll ${SOLL}`);
    const mut = (was, teil, soll) => {
        if (!huelleVon(teil).split(",").includes(soll))
            f.push(`gesetzHuelle: der Mutant ${was} fällt nicht (${soll} fehlt)`);
    };
    mut("(1) der Wert der Meldung wird genommen", { w: function () { const a = this._melde(1); return a; } }, "_melde"); // prettier-ignore
    mut("(3) die Frist liest das Maß", { w: function (mat) { const frist = this._frist(); mat.viewport.set(frist); return mat; } }, "_frist"); // prettier-ignore
    mut("(4) die Wurzel liest das tote Feld", { w: function (mat) { mat.positionNode = this._beutel().tot; return mat; } }, "_totFeld"); // prettier-ignore
    mut("(2) der Pool fließt in die Farbe", { _licht: function (mat) { const T = THREE.TSL; mat.colorNode = this._pool(T); return mat; } }, "_pool"); // prettier-ignore
    // der Nerv des Wechsels: nur ein Wert wechselte → Riss; eine Funktion wechselte → still
    const GW = AnazhRealm.gesetzWechselTraegt;
    const fn = () => 1;
    if (!GW({ namen: ["a", "Z"], dinge: [fn, 1], fassung: "f1" }, { namen: ["a", "Z"], dinge: [fn, 2], fassung: "f2" }))
        f.push("NERV gesetzWechselTraegt: ein Wert allein wechselt das Gesetz — er schweigt");
    if (
        GW(
            { namen: ["a", "Z"], dinge: [fn, 1], fassung: "f1" },
            { namen: ["a", "Z"], dinge: [() => 2, 1], fassung: "f2" }
        )
    )
        f.push("NERV gesetzWechselTraegt: eine neue Funktion wechselt das Gesetz — er feuert");
    if (H.namen.includes("VERSION"))
        f.push("gesetzHuelle: die Zahl der Ausgabe steht im Gesetz — jede Ausgabe büke jede Karte neu");
    // der Zähler: ein kleiner Name mit Zahl ist Zustand, kein Gesetz — der Mutant liest ihn, die Hülle trägt ihn nicht
    const Z = { w: function () { return AnazhRealm.__zaehler + AnazhRealm.ZAHL_X; }, __zaehler: 7, ZAHL_X: 2 }; // prettier-ignore
    const HZ = AnazhRealm.gesetzHuelle((k) => Z[k], ["w"]);
    if (HZ.namen.includes("__zaehler") || !HZ.namen.includes("ZAHL_X"))
        f.push(`gesetzHuelle: ein Zähler der Klasse steht im Gesetz oder ein Gesetz fehlt (${HZ.namen.join(", ")})`);
    // (5) das Gedächtnis eines Glieds: die Klasse, die `w` beim ersten Ruf anlegt, ändert die Fassung nicht — vorher und nachher gleich
    const GD = { w: function () { if (!AnazhRealm.__artK) AnazhRealm.__artK = class {}; return new AnazhRealm.__artK(); } }; // prettier-ignore
    const fG = () =>
        AnazhRealm.gesetzFassung(
            AnazhRealm.gesetzHuelle((k) => GD[k], ["w"]),
            null
        );
    const [gVor, gNach] = [fG(), ((GD.__artK = class {}), fG())];
    if (gVor !== gNach) f.push(`gesetzHuelle: das Gedächtnis eines Glieds wechselt die Fassung ${gVor} → ${gNach}`);
    for (const w of AnazhRealm.KARTE_GESETZ_WURZELN) {
        const t = ding(w);
        if (typeof t !== "function") continue;
        const gesetze = H.namen.filter((n) => typeof ding(n) !== "function").map((n) => "AnazhRealm." + n);
        // jedes gelesene Feld der Klasse, das kein Glied ist (`AnazhRealm.GROSS`), steht in der Fassung — sonst ist es eine Eingabe ohne Schlüssel
        const fehlt = SV(String(t), gesetze).filter((i) => {
            const d = /^AnazhRealm\./.test(i) ? ding(i.slice(11)) : undefined;
            return d !== undefined && typeof d !== "function";
        });
        if (fehlt.length) f.push(`gesetzHuelle: ${w} liest ${fehlt.join(", ")} außerhalb der Fassung`);
    }
    // die Fassung: eine geänderte Zeile des Saums ändert sie, ein Kommentar nie
    // (an den Dingen der Hülle, ohne ihre lebenden Texte: der Vergleich nimmt beide Seiten aus derselben Quelle)
    const mit = (text) => ({
        namen: H.namen,
        dinge: H.dinge.map((d, i) => (H.namen[i] === "_karteSaumVon" ? text : d)),
    });
    const saum = String(ding("_karteSaumVon"));
    const F0 = AnazhRealm.gesetzFassung(mit(saum), { saum: 1 });
    if (AnazhRealm.gesetzFassung(mit(saum.replace("{", "{\n        // ein Kommentar\n")), { saum: 1 }) !== F0) f.push("gesetzFassung: ein Kommentar ändert das Gesetz"); // prettier-ignore
    if (AnazhRealm.gesetzFassung(mit(saum.replace("{", "{ const neu = 1;")), { saum: 1 }) === F0) f.push("gesetzFassung: eine neue Zeile Code des Saums bleibt unerkannt"); // prettier-ignore
    if (AnazhRealm.gesetzFassung(mit(saum), { saum: 2 }) === F0)
        f.push("gesetzFassung: ein neues KARTEN_GESETZ bleibt unerkannt");
    // der Nerv über den Schlüssel mit Gesetz: dieselbe Gestalt unter einem anderen Gesetz ist ein anderer Schlüssel
    const G = AnazhRealm.gedaechtnisTraegt;
    if (!G("voll@a1", "voll@b2", false)) f.push("NERV: ein neues Gesetz ohne Rechnung schweigt");
    if (G("voll@a1", "voll@b2", true)) f.push("NERV: ein neues Gesetz mit Rechnung feuert");
    // … und der Schlüssel der Karte auf der Platte (karte4, studio-bruecke `karteSchluesselBruch`): Stempel nur die Engine, Gesetz im Rest
    if (typeof AnazhRealm._karteSchluesselSelbsttest !== "function")
        f.push("die Klasse trägt _karteSchluesselSelbsttest nicht");
    else f.push(...AnazhRealm._karteSchluesselSelbsttest());
    // … und die Nerven des Drifts und des Gesetz-Wechsels (`karteZeigtAlt`, `karteWechselRiss`: bis hier rief sie niemand)
    // … Regel 6: der Zweig einer fremden Art ist kein Glied der Hülle, der Zweig der Rinde bleibt eins
    const A6 = AnazhRealm.artTotBereiche;
    const tx = 'w(kind){const schale=kind==="fell"||kind==="hair";if(schale){this.a()}if(kind==="bark"){this.b()}return kind==="haut"?this.c():this.d()}'; // prettier-ignore
    const schnitt = A6(tx, ["hair", "fell", "haut"]).map(([a, e]) => tx.slice(a, e));
    if (
        schnitt.length !== 2 ||
        !/this\.a\(\)/.test(schnitt.join()) ||
        !/this\.c\(\)/.test(schnitt.join()) ||
        /this\.[bd]\(\)/.test(schnitt.join())
    )
        // prettier-ignore
        f.push(`artTotBereiche schneidet ${JSON.stringify(schnitt)} — Soll: den Zweig von a() und c(), nie b() oder d()`);
    if (A6('w(kind){if(kind==="hair"||kind==="bark"){this.a()}}', ["hair"]).length)
        f.push("artTotBereiche schneidet einen Zweig, den auch die Rinde nimmt");
    const Z6 = { w(kind) { if (kind === "hair") return this.a(); return this.b(); }, a() { return 1; }, b() { return 2; } }; // prettier-ignore
    const H6 = AnazhRealm.gesetzHuelle((k) => Z6[k], ["w"], { fremd: ["hair"] });
    if (H6.namen.includes("a") || !H6.namen.includes("b"))
        f.push(`gesetzHuelle (Regel 6) trägt ${H6.namen.join(",")} — Soll: b ohne a`);
    if (!AnazhRealm.karteArtFremd("hair") || !AnazhRealm.karteArtFremd("straehne2") || AnazhRealm.karteArtFremd("bark"))
        f.push("karteArtFremd verwechselt Haar und Rinde");
    // … die Fassung je Arten-Satz (A46c): mit `lebend` fällt jeder Zweig, den keine Art der Gestalt nimmt — der Anfang (`startsWith`) bleibt
    const tl = 'w(kind,x){if(kind==="grass"){this.a()}if(kind.startsWith("fol")){this.b()}this.c()}';
    const sl = A6(tl, [], ["bark", "foliageTex"]).map(([a, e]) => tl.slice(a, e));
    if (sl.length !== 1 || !/this\.a\(\)/.test(sl[0]) || /this\.[bc]\(\)/.test(sl.join()))
        f.push(`artTotBereiche (lebend) schneidet ${JSON.stringify(sl)} — Soll: nur den Zweig von a()`);
    if (A6('w(x,kind){if(kind==="grass"){this.a()}}', [], ["bark"]).length)
        f.push("artTotBereiche (lebend) schneidet, wo `kind` nicht der erste Parameter ist");
    const H7 = AnazhRealm.gesetzHuelle((k) => Z6[k], ["w"], { fremd: [], lebend: ["bark"] });
    if (H7.namen.includes("a") || !H7.namen.includes("b") || !H7.texte || H7.texte.length !== H7.namen.length)
        f.push(`gesetzHuelle (lebend) trägt ${H7.namen.join(",")} — Soll: b ohne a, je Glied sein lebender Text`);
    // … der Nerv der Arten: still bei gleichen oder ungewussten, feuert bei anderen
    const satz = AnazhRealm.karteArtenSatz(new Set(["foliageTex", "bark"]), false);
    if (satz !== "bark,foliageTex" || AnazhRealm.karteArtenSatz(new Set(["bark"]), true) !== null)
        f.push(`karteArtenSatz nennt ${satz} — Soll: bark,foliageTex, ein Teil ohne Art: null`);
    if (
        !AnazhRealm.karteArtenTragen(null, satz) ||
        !AnazhRealm.karteArtenTragen(satz, satz) ||
        AnazhRealm.karteArtenTragen("bark", satz)
    )
        f.push("karteArtenTragen: der Nerv der Arten schweigt nicht bei gleichen oder feuert nicht bei anderen");
    f.push(...AnazhRealm._karteDeckeSelbsttest());
    f.push(...AnazhRealm._karteDriftSelbsttest());
    f.push(...AnazhRealm._karteLiegtSelbsttest());
    return f;
};
// Die Bühne gibt ihren Speicher frei, wenn die Schlange so lange leer ist (ms; `_karteBuehneRuhe`).
AnazhRealm.KARTE_BUEHNE_RUHE_MS = 3000;
// DIE KARTE, DIE LIEGT (Meister-Welt 16.12. 07:12, HEILUNG 6: EINE Karte hielt die Ankunft 140 s, „Karten 1 im Blick“, die Welt lud
// sich neu): eine Zelle, die der Takt versucht und die ohne Fortschritt wartet (`_karteWeltBacken` → null), wartet auf eine Antwort
// des Werks — die Frist des Werks ist 45 s (`_kartePlatteFragen`, FOUNDRY TIMEOUT); nach zwei Fristen ohne Fortschritt oder nach
// zwei Antworten ihrer L1 ohne Körper (`_foundryZug` cacht nie null: der Leser fragte ohne Ende neu) endet sie beim Namen — die
// Schlange leert sich, die Fernstufe der Art bleibt leer und meldet sich, nie lädt die Welt neu
AnazhRealm.KARTE_LIEGT_MS = 90000;
AnazhRealm.KARTE_L1_FEHL = 2;
// → der Grund, warum die Zelle endet, oder null (sie wartet weiter); `seit`: seit wann sie ohne Fortschritt wartet (ms, null: sie
// schritt eben), `fehl`: Antworten ihrer L1 ohne Körper, `grund`: woran sie wartet
AnazhRealm.karteLiegt = function (seit, jetzt, fehl, grund) {
    if ((fehl | 0) >= AnazhRealm.KARTE_L1_FEHL) return `ihre L1 kam ${fehl | 0}-mal ohne Körper`;
    if (seit != null && jetzt - seit > AnazhRealm.KARTE_LIEGT_MS)
        return `${((jetzt - seit) / 1000).toFixed(0)} s ohne Fortschritt (${grund || "wartet"})`;
    return null;
};
AnazhRealm._karteLiegtSelbsttest = function () {
    const f = [];
    const L = AnazhRealm.karteLiegt;
    if (L(null, 1e6, 0) !== null || L(0, AnazhRealm.KARTE_LIEGT_MS - 1, 1, "x") !== null)
        f.push("karteLiegt feuert bei einer Zelle, die schritt oder noch in ihrer Frist wartet");
    if (!L(0, AnazhRealm.KARTE_LIEGT_MS + 1, 0, "die L1 reist") || !L(null, 0, AnazhRealm.KARTE_L1_FEHL))
        f.push("karteLiegt schweigt bei einer Zelle über zwei Fristen oder mit zwei Antworten ohne Körper");
    return f;
};
// DIE SONNEN-SICHT DER KRONE (A7-Term, `_karteBuehne`): die Richtungen, aus denen die Bühne die Sicht misst, als (Höhe,
// Azimut) in Grad — der Zenit, der 45°-Kranz und versetzt der Kranz der tiefen Sonne (15°), acht Azimute im Ganzen; über sie
// fittet die Bühne das lineare Feld v(d) = c0 + c·d (w14-nadel-licht). `spanne` je Beiwert (c0, cx, cy, cz) das Intervall,
// das rgba8 trägt (die Grenzen des Fits über jede Sicht 0/1 der Richtungen: c0 −0,40…1,40, cx und cz ±0,72, cy ±1,76); die
// Tiefen-Kachel je Richtung (px). Ihren Versatz gegen die Selbst-Verschattung trägt das Gesetz der Kaskaden (`_schattenBias`:
// `SCHATTEN_KASKADE.normalTexel` und `tiefeTexel` je Texel-Kante) — bis w14 stand hier ein Zwilling in Metern (0,04 m Normale,
// −0,0005 Tiefe für jede Krone).
AnazhRealm.KARTE_SONNEN_SICHT = Object.freeze({
    richtungen: Object.freeze([
        [90, 0],
        [45, 0],
        [45, 90],
        [45, 180],
        [45, 270],
        [15, 45],
        [15, 135],
        [15, 225],
        [15, 315],
    ]),
    spanne: Object.freeze([
        [-0.5, 1.5],
        [-1, 1],
        [-2, 2],
        [-1, 1],
    ]),
    karte: 256,
});
// DER RECHNER DER ABLAGE (`_karteRechenPlan`): Deckung, deckungstreue Mips, BC1, BC5 und die Sonnen-Sicht einer Schicht.
AnazhRealm.KARTE_RECHNER_WGSL = `
struct P {
    w: u32, h: u32, k: u32, quelle: u32,
    ziel: u32, V: u32, fuss: f32, aus: u32,
    zeile: u32, thr: f32, flag: u32, w0: u32,
    hA0: u32, gi: u32, t: u32, oy: u32,
    ringY: vec4<u32>, ringT: vec4<u32>,
};
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var tAlb: texture_2d<f32>;
@group(0) @binding(2) var tNrm: texture_2d<f32>;
@group(0) @binding(3) var tSicht: texture_2d<f32>;
@group(0) @binding(4) var<storage, read_write> summe: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> nsum: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> dA: array<f32>;
@group(0) @binding(7) var<storage, read_write> zahl: array<atomic<u32>>;
@group(0) @binding(8) var<storage, read_write> grenze: array<u32>;
@group(0) @binding(9) var<storage, read_write> aus: array<u32>;

fn deckt(x: u32, y: u32) -> bool {
    return textureLoad(tAlb, vec2<i32>(i32(x), i32(y)), 0).a >= p.thr;
}

// DIE ANSICHT EINES TEXELS (lod.K3, die Hebungs-Ringe): die Schicht trägt ihre Ringe als Bänder untereinander (ringY ihre
// erste Zeile auf Stufe 0, ringT ihr Teiler, 0 = kein Ring); im Ring mit Teiler τ liegen τ Ansichten je Zeile, je
// (w0/τ) × (hA0/τ) Texel. „ansicht" nennt die Ansicht eines Texels der Stufe p.k (über alle Ringe gezählt), „feld" ihr
// Rechteck (x, y, Breite, Höhe) auf der Stufe p.k
fn jeRing() -> u32 {
    var n = 0u;
    for (var i = 0u; i < 4u; i++) { if (p.ringT[i] > 0u) { n++; } }
    return p.V / n;
}
fn feld(v: u32) -> vec4<u32> {
    let i = v / jeRing();
    let a = v % jeRing();
    let t = p.ringT[i];
    let b = (p.w0 / t) >> p.k;
    let h = (p.hA0 / t) >> p.k;
    return vec4<u32>((a % t) * b, (p.ringY[i] >> p.k) + (a / t) * h, b, h);
}
fn ansicht(x: u32, y: u32) -> u32 {
    var i = 0u;
    for (var j = 1u; j < 4u; j++) { if (p.ringT[j] > 0u && y >= (p.ringY[j] >> p.k)) { i = j; } }
    let t = p.ringT[i];
    return i * jeRing() + ((y - (p.ringY[i] >> p.k)) / ((p.hA0 / t) >> p.k)) * t + x / ((p.w0 / t) >> p.k);
}
// der Index des Texels i (zeilenweise) im Feld f
fn imFeld(f: vec4<u32>, i: u32) -> u32 {
    return (f.y + i / f.z) * p.w + f.x + i % f.z;
}

// Stufe 0: die Deckung je Ansicht und die Sonnen-Sicht über die deckenden Texel (zahl: [0, V) Deckung, V … V+3 die Summen
// der vier Beiwerte ihres Felds, V+4 Zahl)
@compute @workgroup_size(16, 16)
fn stufe0(@builtin(global_invocation_id) g0: vec3<u32>) {
    let g = vec3<u32>(g0.x, g0.y + p.oy, g0.z); // die Scheibe der Ablage (_karteRechenPlan): ihre erste Zeile
    if (g.x >= p.w || g.y >= p.h) { return; }
    if (!deckt(g.x, g.y)) { return; }
    atomicAdd(&zahl[ansicht(g.x, g.y)], 1u);
    let s = vec4<u32>(round(clamp(textureLoad(tSicht, vec2<i32>(g.xy), 0), vec4<f32>(0.0), vec4<f32>(1.0)) * 255.0));
    for (var c = 0u; c < 4u; c++) { atomicAdd(&zahl[p.V + c], s[c]); }
    atomicAdd(&zahl[p.V + 4u], 1u);
}

// Stufe k aus k-1: die Summe (r·a, g·a, b·a, a) der vier Kinder — a zählt die deckenden Stufe-0-Texel des Fußabdrucks;
// die Stufe 1 liest die Bühne selbst (Stufe 0 binär an der Schwelle)
@compute @workgroup_size(16, 16)
fn summeK(@builtin(global_invocation_id) g0: vec3<u32>) {
    let g = vec3<u32>(g0.x, g0.y + p.oy, g0.z); // die Scheibe der Ablage (_karteRechenPlan): ihre erste Zeile
    if (g.x >= p.w || g.y >= p.h) { return; }
    var s = vec4<f32>(0.0);
    if (p.k == 1u) {
        for (var j = 0u; j < 4u; j++) {
            let x = g.x * 2u + (j & 1u);
            let y = g.y * 2u + (j >> 1u);
            if (deckt(x, y)) { s += vec4<f32>(textureLoad(tAlb, vec2<i32>(i32(x), i32(y)), 0).rgb, 1.0); }
        }
    } else {
        let wq = p.w * 2u;
        let q = p.quelle + (g.y * 2u) * wq + g.x * 2u;
        s = summe[q] + summe[q + 1u] + summe[q + wq] + summe[q + wq + 1u];
    }
    summe[p.ziel + g.y * p.w + g.x] = s;
}

// DER SAUM DER KARTE AUF JEDER STUFE (phyto-core karteSaumSchluessel, karteSaumMuster — dieselben Zahlen, _karteSaumVon): je
// Ring das Seitenmaß seiner Texel (Breite durch Höhe im Rahmen) und sein Kronen-Fuß (Stufe-0-Zeile der Ansicht; −1: keine Krone,
// jede Zeile ist Stamm); art: Nadel (1) oder Laub (0), Stärke, Zelle in Schritten der Stufe, Schwelle des Bands; band.x die
// Gänge des binomialen Kerns, band.y die Weite des Schritts; gestalt.xy die Kohärenz des eigenen Umrisses, bis zu der die Stufe
// ihre eigene Deckung wählt, und die, ab der sie den Saum erfindet, gestalt.z der Schritt des Tensor-Kerns (KARTEN_GESETZ
// saumGestalt, saumTensor)
struct Saum { seite: vec4<f32>, fuss: vec4<f32>, art: vec4<f32>, band: vec4<f32>, gestalt: vec4<f32> };
@group(0) @binding(10) var<uniform> saum: Saum;
fn saumHash(ix: i32, iy: i32, s: u32) -> f32 {
    var h = (bitcast<u32>(ix) * 0x27d4eb2du) ^ (bitcast<u32>(iy) * 0x165667b1u) ^ (s * 0x9e3779b9u);
    h = (h ^ (h >> 15u)) * 0x85ebca6bu;
    h = (h ^ (h >> 13u)) * 0xc2b2ae35u;
    return f32(h ^ (h >> 16u)) / 4294967296.0;
}
// Laub 1 − F1 (runde Lappen), Nadel (F2 − F1) · 1,5 (Grate zwischen den Büscheln), Zelle e
fn saumMuster(X: f32, Y: f32, e: f32, nadel: bool) -> f32 {
    let q = vec2<f32>(X, Y) / e;
    let q0 = vec2<i32>(floor(q));
    var f1 = 9.0;
    var f2 = 9.0;
    for (var j = -1; j <= 1; j++) {
        for (var i = -1; i <= 1; i++) {
            let c = q0 + vec2<i32>(i, j);
            let d = length(vec2<f32>(c) + vec2<f32>(saumHash(c.x, c.y, 1u), saumHash(c.x, c.y, 8u)) - q);
            if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; }
        }
    }
    return select(max(0.0, 1.0 - f1), min(1.0, (f2 - f1) * 1.5), nadel);
}
// Die Farbe (r·a, g·a, b·a) und Deckung a eines Texels der Stufe: Stufe 0 die Bühne an der Schwelle, sonst die Summe seines
// Fußabdrucks (a zählt die deckenden Stufe-0-Texel)
fn farbSumme(x: u32, y: u32) -> vec4<f32> {
    if (p.k == 0u) {
        if (!deckt(x, y)) { return vec4<f32>(0.0); }
        return vec4<f32>(textureLoad(tAlb, vec2<i32>(i32(x), i32(y)), 0).rgb, 1.0);
    }
    return summe[p.ziel + y * p.w + x];
}
// Der Schritt je Achse in feinen Texeln für band.y Texel der gröberen Achse (phyto-core saumSchritt, saumWeite): Band und Zelle
// messen in der Welt und im Maß, das der Schirm als Saum liest
fn schritt(ri: u32) -> vec2<f32> {
    let s = saum.seite[ri];
    return saum.band.y * vec2<f32>(max(1.0 / s, 1.0), max(s, 1.0));
}
// DAS BAND: die Summe im binomialen Kern (2n + 1)² um (x, y) in seiner Ansicht, je Achse im Schritt st (der Rand leer — der
// Rahmen ist nie der Umriss), durch die Summe des ganzen Kerns (farbSumme gewogen: .rgb / .a die Farbe der deckenden, .a / fuss
// die geglättete Deckung)
// Das Gewicht des binomialen Kerns (2n + 1 Abgriffe, n = band.x; ihre Summe 2^2n) am Abgriff d aus dem am Abgriff d − 1 — EIN
// Kern für Band, Normale und Licht, ohne Feld: ein Feld je Aufruf, im 16er-Block der BC5-Ablage entrollt, fand der Compiler der
// GTX (D3D12) nie zu Ende (w24-strauch-saum, 02c89d91/33c73b16: die frische Welt der Tafel stand nach 2099 Takten nicht)
fn bw(w: f32, d: i32, n: i32) -> f32 {
    return select(w * f32(n - d + 1) / f32(max(n + d, 1)), 1.0, d == -n);
}
fn band(x: u32, y: u32, fe: vec4<u32>, st: vec2<f32>) -> vec4<f32> {
    let n = i32(saum.band.x);
    let sb = exp2(f32(2 * n));
    var s = vec4<f32>(0.0);
    var wy = 0.0;
    for (var dy = -n; dy <= n; dy++) {
        wy = bw(wy, dy, n);
        let yy = i32(y) + i32(round(f32(dy) * st.y));
        if (yy < i32(fe.y) || yy >= i32(fe.y + fe.w)) { continue; }
        // die Spalte über den Zeilen aus saumH (Podlozhnyuk 2007: 2(2n + 1) = 34 statt (2n + 1)² = 289 Abgriffe je Texel)
        let o = (u32(yy) * p.w + x) * 8u;
        s += wy * vec4<f32>(zeile[o + 5u], zeile[o + 6u], zeile[o + 7u], zeile[o]);
    }
    return s / (sb * sb);
}
// DIE EIGENE DECKUNG DER STUFE (w28-karte-stamm, phyto-core karteSaumEigen): ein binomialer 3×3-Gang über die Deckung jedes
// Texels in seiner Ansicht (der Rand geklemmt, wie glaette) — der Plan reiht KARTEN_GESETZ.saumEigen Gänge, sie pendeln
// zwischen zwei Feldern, die in der Kette der Albedo frei sind: nsum (je Texel ein f32, das Ergebnis) und der Partner — auf
// Stufe 0 die Summe (saumK schreibt ihre Schlüssel erst danach dorthin), tiefer tsum. flag: 0 liest die Deckung selbst, 1 den
// Partner, 2 nsum; t: 1 schreibt nsum, 0 den Partner
fn eigenLies(x: u32, y: u32) -> f32 {
    let i = y * p.w + x;
    if (p.flag == 0u) { return farbSumme(x, y).a / p.fuss; }
    if (p.flag == 2u) { return nsum[i / 4u][i % 4u]; }
    if (p.k == 0u) { return summe[i / 4u][i % 4u]; }
    return tsum[i / 2u][i % 2u];
}
@compute @workgroup_size(16, 16)
fn eigenK(@builtin(global_invocation_id) g0: vec3<u32>) {
    let g = vec3<u32>(g0.x, g0.y + p.oy, g0.z); // die Scheibe der Ablage (_karteRechenPlan): ihre erste Zeile
    if (g.x >= p.w || g.y >= p.h) { return; }
    let f = feld(ansicht(g.x, g.y));
    var nb = 0.0;
    for (var dy = -1; dy <= 1; dy++) {
        for (var dx = -1; dx <= 1; dx++) {
            let x = u32(clamp(i32(g.x) + dx, i32(f.x), i32(f.x + f.z) - 1));
            let y = u32(clamp(i32(g.y) + dy, i32(f.y), i32(f.y + f.w) - 1));
            nb += eigenLies(x, y) * select(2.0, 1.0, dx != 0) * select(2.0, 1.0, dy != 0);
        }
    }
    let o = g.y * p.w + g.x;
    if (p.t == 1u) { nsum[o / 4u][o % 4u] = nb / 16.0; } else if (p.k == 0u) { summe[o / 4u][o % 4u] = nb / 16.0; } else { tsum[o / 2u][o % 2u] = nb / 16.0; }
}
// die eigene Deckung eines Texels nach den Gängen (eigenK)
fn eigenAn(x: i32, y: i32) -> f32 {
    let i = u32(y) * p.w + u32(x);
    return nsum[i / 4u][i % 4u];
}
// DAS GEWICHT DER GESTALT (phyto-core karteSaumGestalt): die Geradheit des eigenen Umrisses um das Texel — die Kohärenz des
// Struktur-Tensors j der eigenen Deckung (ihr Gefälle als zentrale Differenz, auf dem Rahmen der Ansicht 0) im binomialen Kern
// des Bands, sein Schritt gestalt.z Texel der gröberen Achse, der Abgriff bei ⌊d · Schritt + ½⌋ (saumH die Zeile, saumK die
// Spalte). 1: der Umriss ist fransig, die Stufe wählt ihre eigene Deckung; 0: er ist gerade, sie erfindet den Saum
fn gestaltAus(j: vec3<f32>) -> f32 {
    let tr = j.x + j.y;
    var koh = 1.0;
    if (tr > 1e-12) { koh = ((j.x - j.y) * (j.x - j.y) + 4.0 * j.z * j.z) / (tr * tr); }
    return clamp((saum.gestalt.y - koh) / (saum.gestalt.y - saum.gestalt.x), 0.0, 1.0);
}
// DER SCHLÜSSEL DER WAHL (phyto-core karteSaumSchluessel): über dem Kronen-Fuß das Band — wählbar mit eigener Deckung oder ab der Schwelle seiner
// Deckung, g + Stärke × (Muster − ½) in der Zelle der Stufe an der gröberen Achse des Texels, ganz Gedecktes + 2 × Stärke (es
// bleibt); das Muster AN DER DECKUNG (w28-laub-deckung): gelesen an der Höhenlinie g = ½, zu der das Gefälle der Deckung das
// Texel zieht (bandZug: Richtung zur Masse, Abstand σ · probit g), sein Hub 4 g (1 − g) — längs des Gefälles entscheidet die
// Deckung, kein gewähltes Texel schwebt ohne Krone;
// DER RAND DER GESTALT (w28-karte-stamm): mit dem Gewicht w der Gestalt (gestaltW) liest der Schlüssel g + w · (c̃ − g) +
// (1 − w) · Hub · (Muster − ½) — wo der eigene Umriss fransig ist, wählt die Stufe ihre eigene Deckung c̃ (eigenK), der Saum
// wird nur erfunden, wo die Gestalt im Maß der Karte keinen Rand trägt;
// darunter der Stamm (stammK) — 0 heißt nie — in den Puffer der Schlüssel (Stufe 0: die Summe)
// DER STAMM UNTER DEM KRONEN-FUSS (w28-karte-stamm, phyto-core karteSaumSchluessel): zeilenweise massentreu auf JEDER Stufe — die
// Zeile der Ansicht wählt so viele Texel, wie ihre Deckung trägt (die Rundung des Gesetzes: die Hälfte aufwärts), die deckendsten
// zuerst, der Gleichstand nach der Lage; ein gewähltes trägt 3 + c (über dem Band, unter dem ganz Gedeckten). Stufe 0 bleibt,
// wie sie backt (c = 1: 4). Die Deckung ist ein Vielfaches von 1 / fuss, jede Summe und jeder Vergleich rechnet genau wie der Kern
fn stammK(x: u32, y: u32, fe: vec4<u32>, c: f32) -> f32 {
    // auf Stufe 0 deckt ein Texel ganz (c = 1): die Zeile trägt so viele Texel, wie sie deckende hat, jedes ist gewählt —
    // dieselbe Regel, ohne die Zeile zu lesen (drei Viertel aller Texel der Schicht liegen auf Stufe 0)
    if (p.k == 0u) { return 4.0; }
    var sum = 0.0;
    var vor = 0.0;
    for (var xx = fe.x; xx < fe.x + fe.z; xx++) {
        let q = farbSumme(xx, y).a / p.fuss;
        sum += q;
        if (q > c || (q == c && xx < x)) { vor += 1.0; }
    }
    return select(0.0, 3.0 + c, vor < floor(sum + 0.5));
}
// DER SAUM IN ZWEI GÄNGEN (A46c; Podlozhnyuk 2007, NVIDIA „Image Convolution with CUDA“: ein separabler Kern kostet 2(2r + 1)
// statt (2r + 1)² Abgriffe je Texel, r = 8: 34 statt 289): der binomiale Kern von Band und Gestalt ist das Produkt seiner Achsen,
// und Feld, Ansicht und Schritt eines Texels sind die jedes Texels seiner Spalte im selben Feld — saumH summiert je Texel der
// Stufe seine Zeile (Deckung und ihr Moment längs x, den Struktur-Tensor der eigenen Deckung) in den Puffer zeile, saumK nur
// noch die Spalte: Abgriffe, Rundung und leerer Rand sind die des Kerns, nur die Reihenfolge der Summe wechselt — jedes Texel
// jeder Stufe, kein Rückfall (vorher: die Kachel nur in einer Ansicht über dem Kronen-Fuß, sonst 289 + 1 156 Lesungen je Texel)
@group(0) @binding(12) var<storage, read_write> zeile: array<f32>;
fn gestaltSchritt(ri: u32) -> vec2<f32> {
    let s = saum.seite[ri];
    return saum.gestalt.z * vec2<f32>(max(1.0 / s, 1.0), max(s, 1.0));
}
@compute @workgroup_size(16, 16)
fn saumH(@builtin(global_invocation_id) g0: vec3<u32>) {
    let g = vec3<u32>(g0.x, g0.y + p.oy, g0.z); // die Scheibe der Ablage (_karteRechenPlan): ihre erste Zeile
    if (g.x >= p.w || g.y >= p.h) { return; }
    let n = i32(saum.band.x);
    let ri = ansicht(g.x, g.y) / jeRing();
    let fe = feld(ansicht(g.x, g.y));
    let st = schritt(ri);
    let gs = gestaltSchritt(ri);
    let x0 = i32(fe.x);
    let x1 = i32(fe.x + fe.z) - 1;
    let y0 = i32(fe.y);
    let y1 = i32(fe.y + fe.w) - 1;
    let x = i32(g.x);
    let y = i32(g.y);
    var h = vec2<f32>(0.0);
    var r = vec3<f32>(0.0);
    var j = vec3<f32>(0.0);
    var wx = 0.0;
    for (var dx = -n; dx <= n; dx++) {
        wx = bw(wx, dx, n);
        let xa = x + i32(round(f32(dx) * st.x));
        if (xa >= x0 && xa <= x1) {
            let fs = farbSumme(u32(xa), g.y);
            h += wx * fs.a * vec2<f32>(1.0, f32(dx));
            r += wx * fs.rgb;
        }
        let xb = x + i32(floor(f32(dx) * gs.x + 0.5));
        if (xb >= x0 && xb <= x1) {
            var gx = 0.0;
            var gy = 0.0;
            if (xb > x0 && xb < x1) { gx = (eigenAn(xb + 1, y) - eigenAn(xb - 1, y)) * 0.5; }
            if (y > y0 && y < y1) { gy = (eigenAn(xb, y + 1) - eigenAn(xb, y - 1)) * 0.5; }
            j += wx * vec3<f32>(gx * gx, gy * gy, gx * gy);
        }
    }
    let o = (g.y * p.w + g.x) * 8u;
    zeile[o] = h.x;
    zeile[o + 1u] = h.y;
    zeile[o + 2u] = j.x;
    zeile[o + 3u] = j.y;
    zeile[o + 4u] = j.z;
    zeile[o + 5u] = r.x;
    zeile[o + 6u] = r.y;
    zeile[o + 7u] = r.z;
}
@compute @workgroup_size(16, 16)
fn saumK(@builtin(global_invocation_id) g0: vec3<u32>) {
    let g = vec3<u32>(g0.x, g0.y + p.oy, g0.z); // die Scheibe der Ablage (_karteRechenPlan): ihre erste Zeile
    if (g.x >= p.w || g.y >= p.h) { return; }
    let i = g.y * p.w + g.x;
    let c = farbSumme(g.x, g.y).a / f32(p.fuss);
    let v = ansicht(g.x, g.y);
    let ri = v / jeRing();
    let fe = feld(v);
    let f = f32(1u << p.k);
    let X = (f32(g.x - fe.x) + 0.5) * f;
    let Y = (f32(g.y - fe.y) + 0.5) * f;
    var kk = 0.0;
    if (Y > saum.fuss[ri]) {
        if (c > 0.0) { kk = stammK(g.x, g.y, fe, c); }
    } else {
        let st = schritt(ri);
        let gs = gestaltSchritt(ri);
        let n = i32(saum.band.x);
        let y0 = i32(fe.y);
        let y1 = i32(fe.y + fe.w) - 1;
        // die Spalte über den Zeilen aus saumH: das Band (.x Deckung, .yz ihr Moment) und der Struktur-Tensor der Gestalt
        var bz = vec3<f32>(0.0);
        var j = vec3<f32>(0.0);
        var wy = 0.0;
        for (var dy = -n; dy <= n; dy++) {
            wy = bw(wy, dy, n);
            let ya = i32(g.y) + i32(round(f32(dy) * st.y));
            if (ya >= y0 && ya <= y1) {
                let o = (u32(ya) * p.w + g.x) * 8u;
                bz += wy * vec3<f32>(zeile[o], zeile[o + 1u], f32(dy) * zeile[o]);
            }
            let yb = i32(g.y) + i32(floor(f32(dy) * gs.y + 0.5));
            if (yb >= y0 && yb <= y1) {
                let o = (u32(yb) * p.w + g.x) * 8u;
                j += wy * vec3<f32>(zeile[o + 2u], zeile[o + 3u], zeile[o + 4u]);
            }
        }
        let sb = exp2(f32(2 * n));
        bz = bz / (sb * sb * f32(p.fuss));
        let gb = bz.x;
        if (gb >= saum.art.w || c > 0.0) {
            let gg = clamp(gb, 0.001, 0.999);
            let zug = -sqrt(saum.band.x / 2.0) * f * log(gg / (1.0 - gg)) / 1.702 / max(1e-6, length(bz.yz));
            let q = vec2<f32>(X / st.x, Y / st.y) + bz.yz * zug;
            let m = saumMuster(q.x, q.y, saum.art.z * f, saum.art.x > 0.5);
            let wg = gestaltAus(j / (sb * sb));
            kk = max(1e-9, gb + wg * (eigenAn(i32(g.x), i32(g.y)) - gb) + select(0.0, 2.0 * saum.art.y, gb >= 1.0) + (1.0 - wg) * saum.art.y * 4.0 * gg * (1.0 - gg) * (m - 0.5));
        }
    }
    if (kk > 0.0) { kk += 1e-6 * c; }
    // Stufe 0 legt ihre Schlüssel in die Summe (erst Stufe 1 beschreibt sie): der Puffer der Schlüssel bleibt im Maß von Stufe 1
    if (p.k == 0u) { summe[i / 4u][i % 4u] = kk; } else { dA[i] = kk; }
}

// Der Schlüssel eines Texels der Stufe: saumK schrieb ihn in seinen Puffer, Stufe 0 in die Summe (0: nie gewählt)
fn schluessel(i: u32) -> f32 {
    if (p.k == 0u) { return summe[i / 4u][i % 4u]; }
    return dA[i];
}

// DIE DECKUNGSTREUE WAHL je Ansicht: genau M = min(positiv, round(Deckung₀ · nA)) Texel decken — die Grenze ist der
// M-größte Schlüssel; vom Grenzwert selbst decken nur die ersten M − (Texel über ihm) nach ihrer Lage in der Ansicht (wie das
// Gesetz, phyto-core impostorMips): je Ansicht das Paar (Grenzwert-Bits, Lage). Die RADIX-AUSWAHL (A46b, Alabi et al. 2012:
// 8 Bit je Gang, ein Histogramm von 256 Fächern im geteilten Speicher; die Bits nicht-negativer Zahlen ordnen wie ihr Wert)
// findet die Bits in 4 Gängen über die Ansicht und die Lage in einem — dieselben Bytes wie die Halbierung (31 + 16 Gänge),
// in node gegen sie geprüft (karteGrenzeWahl, rein)
var<workgroup> wh: array<atomic<u32>, 256>;
var<workgroup> wc: u32;
var<workgroup> wv: vec2<u32>;
@compute @workgroup_size(256)
fn grenzeK(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_index) li: u32) {
    let v = wg.x + p.oy; // die Scheibe der Ablage: ihre erste Ansicht
    let f = feld(v);
    let nA = f.z * f.w;
    var pre = 0u; // die Bits des Grenzwerts, Byte um Byte von oben
    var rest = 0u; // wie viele noch zu wählen sind unter denen, die die Bits darüber teilen
    for (var s = 0u; s < 4u; s++) {
        let sh = 24u - 8u * s;
        let hm = select(0xffffffffu << (sh + 8u), 0u, s == 0u); // die schon festen Bits
        atomicStore(&wh[li], 0u);
        workgroupBarrier();
        for (var i = li; i < nA; i += 256u) {
            let x = schluessel(imFeld(f, i));
            let b = bitcast<u32>(x);
            if (x > 0.0 && (b & hm) == pre) { atomicAdd(&wh[(b >> sh) & 255u], 1u); }
        }
        workgroupBarrier();
        if (li == 0u) {
            var m = rest;
            if (s == 0u) {
                var n = 0u;
                for (var d = 0u; d < 256u; d++) { n += atomicLoad(&wh[d]); }
                let t = p.ringT[v / jeRing()];
                let deck0 = f32(atomicLoad(&zahl[v])) / f32((p.w0 / t) * (p.hA0 / t));
                // die Rundung des Gesetzes (Math.round: die Hälfte aufwärts) — round() rundet die Hälfte zur geraden Zahl: deckt Stufe 0
                // 4 n + 2 Texel, wählte Stufe 1 bei geradem n einen weniger als der Kern (Radeon, Buche: 3 von 8 Ansichten, je ein Texel)
                m = min(n, u32(floor(deck0 * f32(nA) + 0.5)));
                wc = m;
            }
            // das Fach von oben, in dem der m-te liegt: über ihm liegen acc < m
            var d = 255u;
            var acc = 0u;
            loop {
                let h = atomicLoad(&wh[d]);
                if (d == 0u || acc + h >= m) { break; }
                acc += h;
                d--;
            }
            wv = vec2<u32>(pre | (d << sh), m - acc);
        }
        if (s == 0u) {
            if (workgroupUniformLoad(&wc) == 0u) {
                if (li == 0u) {
                    grenze[2u * (p.gi + v)] = bitcast<u32>(3.0e38);
                    grenze[2u * (p.gi + v) + 1u] = 0u;
                }
                return;
            }
        }
        let w = workgroupUniformLoad(&wv);
        pre = w.x;
        rest = w.y;
    }
    // DER GLEICHSTAND: über dem Grenzwert liegen M − rest Texel; die Lage j, vor der genau rest Gleichstände liegen — je Faden
    // ein Block der Ansicht, die Summe der Blöcke wählt den Block, ein Faden zählt in ihm bis zum rest-ten
    let jeB = (nA + 255u) / 256u;
    let a0 = min(nA, li * jeB);
    let a1 = min(nA, a0 + jeB);
    var c = 0u;
    for (var i = a0; i < a1; i++) {
        if (bitcast<u32>(schluessel(imFeld(f, i))) == pre) { c++; }
    }
    atomicStore(&wh[li], c);
    workgroupBarrier();
    if (li == 0u) {
        var acc = 0u;
        var q = 0u;
        loop {
            let h = atomicLoad(&wh[q]);
            if (q == 255u || acc + h >= rest) { break; }
            acc += h;
            q++;
        }
        let b0 = min(nA, q * jeB);
        let b1 = min(nA, b0 + jeB);
        var r = rest - acc;
        var j = nA;
        for (var i = b0; i < b1; i++) {
            if (bitcast<u32>(schluessel(imFeld(f, i))) == pre) {
                r--;
                if (r == 0u) {
                    j = i + 1u;
                    break;
                }
            }
        }
        grenze[2u * (p.gi + v)] = pre;
        grenze[2u * (p.gi + v) + 1u] = j;
    }
}

fn srgb(x: f32) -> f32 {
    if (x <= 0.0031308) { return 12.92 * x; }
    return 1.055 * pow(x, 1.0 / 2.4) - 0.055;
}
fn q565(c: vec3<f32>) -> u32 {
    let q = vec3<u32>(round(clamp(c, vec3<f32>(0.0), vec3<f32>(1.0)) * vec3<f32>(31.0, 63.0, 31.0)));
    return (q.x << 11u) | (q.y << 5u) | q.z;
}
fn e565(c: u32) -> vec3<f32> {
    let r = (c >> 11u) & 31u;
    let g = (c >> 5u) & 63u;
    let b = c & 31u;
    return vec3<f32>(f32((r << 3u) | (r >> 2u)), f32((g << 2u) | (g >> 4u)), f32((b << 3u) | (b >> 2u))) / 255.0;
}

// BC1 einer Stufe (vormultipliziert, binär: ein Block mit Lücke fährt den 3-Farben-Modus, Index 3 = transparent
// schwarz); die Endpunkte auf der Hauptachse der deckenden Farben (Potenz-Iteration), die Farbe sRGB wie die Schicht
@compute @workgroup_size(8, 8)
fn bc1(@builtin(global_invocation_id) g0: vec3<u32>) {
    let g = vec3<u32>(g0.x, g0.y + p.oy, g0.z); // die Scheibe der Ablage (_karteRechenPlan): ihre erste Zeile
    if (g.x >= p.w / 4u || g.y >= p.h / 4u) { return; }
    var col: array<vec3<f32>, 16>;
    var ok: array<bool, 16>;
    var n = 0u;
    var mitte = vec3<f32>(0.0);
    let gv0 = ansicht(g.x * 4u, g.y * 4u);
    let gf = feld(gv0);
    let gv = 2u * (p.gi + gv0);
    let gr = bitcast<f32>(grenze[gv]);
    let gj = grenze[gv + 1u];
    for (var t = 0u; t < 16u; t++) {
        let x = g.x * 4u + (t & 3u);
        let y = g.y * 4u + (t >> 2u);
        // die Wahl jeder Stufe (w23-karte-l2: auch Stufe 0); ein gewählter Texel ohne eigene Deckung trägt die Farbe seines Bands
        let kk = schluessel(y * p.w + x);
        let o = kk > 0.0 && (kk > gr || (kk == gr && (y - gf.y) * gf.z + (x - gf.x) < gj));
        var c = vec3<f32>(0.0);
        if (o) {
            var e = farbSumme(x, y);
            if (e.a == 0.0) { e = band(x, y, gf, schritt(gv0 / jeRing())); }
            c = e.rgb / e.a;
        }
        ok[t] = o;
        if (o) {
            col[t] = vec3<f32>(srgb(c.r), srgb(c.g), srgb(c.b));
            mitte += col[t];
            n++;
        }
    }
    let o2 = p.aus + g.y * p.zeile + g.x * 2u;
    if (n == 0u) {
        aus[o2] = 0u;
        aus[o2 + 1u] = 0xffffffffu;
        return;
    }
    mitte /= f32(n);
    var c00 = 0.0; var c01 = 0.0; var c02 = 0.0; var c11 = 0.0; var c12 = 0.0; var c22 = 0.0;
    for (var t = 0u; t < 16u; t++) {
        if (!ok[t]) { continue; }
        let d = col[t] - mitte;
        c00 += d.x * d.x; c01 += d.x * d.y; c02 += d.x * d.z;
        c11 += d.y * d.y; c12 += d.y * d.z; c22 += d.z * d.z;
    }
    let C = mat3x3<f32>(vec3<f32>(c00, c01, c02), vec3<f32>(c01, c11, c12), vec3<f32>(c02, c12, c22));
    var ax = vec3<f32>(0.577, 0.577, 0.577);
    for (var it = 0; it < 8; it++) {
        let a2 = C * ax;
        let l = length(a2);
        if (l < 1e-9) { break; }
        ax = a2 / l;
    }
    var tmin = 1e9;
    var tmax = -1e9;
    for (var t = 0u; t < 16u; t++) {
        if (!ok[t]) { continue; }
        let d = dot(col[t] - mitte, ax);
        tmin = min(tmin, d);
        tmax = max(tmax, d);
    }
    var c0 = q565(mitte + ax * tmax);
    var c1 = q565(mitte + ax * tmin);
    let luecke = n < 16u;
    if ((luecke && c0 > c1) || (!luecke && c0 < c1)) {
        let s = c0;
        c0 = c1;
        c1 = s;
    }
    let p0 = e565(c0);
    let p1 = e565(c1);
    var pal: array<vec3<f32>, 4>;
    pal[0] = p0;
    pal[1] = p1;
    var np = 3u;
    if (c0 > c1) {
        pal[2] = (2.0 * p0 + p1) / 3.0;
        pal[3] = (p0 + 2.0 * p1) / 3.0;
        np = 4u;
    } else {
        pal[2] = (p0 + p1) * 0.5;
    }
    var bits = 0u;
    for (var t = 0u; t < 16u; t++) {
        var idx = 3u;
        if (ok[t]) {
            var best = 1e9;
            for (var j = 0u; j < np; j++) {
                let d = col[t] - pal[j];
                let e = dot(d, d);
                if (e < best) { best = e; idx = j; }
            }
        }
        bits |= idx << (2u * t);
    }
    aus[o2] = c0 | (c1 << 16u);
    aus[o2 + 1u] = bits;
}

// Die Normale: die volle Bühne um eine Stufe gemittelt (Karten-Gesetz „normalTeiler" 2) — es zählen nur deckende Texel, jede
// Stufe hält die SUMME (ihr Betrag ist die Deckung), erst die Ablage normiert. Bis S2b trug ein leerer Texel (0, 0, 1) in das
// Mittel jeder Stufe: die Normale der lichten Krone kippte zum Auge, ihre Sonne fiel (Radeon, Genesis Ego, Sonne 74°: das
// Sonnen-Licht der Karte 33–54 % ihrer L1, das des Himmels 96–97 %)
// Die Normale reist oktaedrisch (F6): zwei Kanäle tragen die ganze Kugel, auch die Rückseite der Krone (Bühne und Kartenstoff
// rechnen dieselbe Abbildung)
fn oktAuf(e: vec2<f32>) -> vec3<f32> {
    var n = vec3<f32>(e, 1.0 - abs(e.x) - abs(e.y));
    let t = max(-n.z, 0.0);
    n.x += select(t, -t, n.x >= 0.0);
    n.y += select(t, -t, n.y >= 0.0);
    return normalize(n);
}
fn oktZu(n: vec3<f32>) -> vec2<f32> {
    let o = n.xy / (abs(n.x) + abs(n.y) + abs(n.z));
    let s = select(vec2<f32>(-1.0), vec2<f32>(1.0), o >= vec2<f32>(0.0));
    return select(o, (1.0 - abs(o.yx)) * s, n.z < 0.0);
}
// Ein Bühnen-Texel: (Normale, Tiefe je Texel t) wo er deckt, sonst 0 — die Bühne schreibt t in den vierten Kanal der
// Normale (w4-laub-karte, phyto-core karteTiefe)
fn nDek(x: u32, y: u32) -> vec4<f32> {
    if (!deckt(x, y)) { return vec4<f32>(0.0); }
    let v = textureLoad(tNrm, vec2<i32>(i32(x), i32(y)), 0);
    return vec4<f32>(oktAuf(v.xy * 2.0 - 1.0), v.w);
}
// je Stufe der Normale mit ihr die Tiefe: die Summe über die deckenden Texel des Fußabdrucks und ihre Zahl
@group(0) @binding(11) var<storage, read_write> tsum: array<vec2<f32>>;
@compute @workgroup_size(16, 16)
fn normalK(@builtin(global_invocation_id) g0: vec3<u32>) {
    let g = vec3<u32>(g0.x, g0.y + p.oy, g0.z); // die Scheibe der Ablage (_karteRechenPlan): ihre erste Zeile
    if (g.x >= p.w || g.y >= p.h) { return; }
    var s = vec3<f32>(0.0);
    var d = vec2<f32>(0.0);
    if (p.k == 1u) {
        for (var i = 0u; i < 4u; i++) {
            let e = nDek(g.x * 2u + (i & 1u), g.y * 2u + (i >> 1u));
            s += e.xyz;
            d += vec2<f32>(e.w, select(0.0, 1.0, dot(e.xyz, e.xyz) > 0.5));
        }
    } else {
        let wq = p.w * 2u;
        let q = p.quelle + (g.y * 2u) * wq + g.x * 2u;
        s = nsum[q].xyz + nsum[q + 1u].xyz + nsum[q + wq].xyz + nsum[q + wq + 1u].xyz;
        d = tsum[q] + tsum[q + 1u] + tsum[q + wq] + tsum[q + wq + 1u];
    }
    nsum[p.ziel + g.y * p.w + g.x] = vec4<f32>(s, 0.0);
    tsum[p.ziel + g.y * p.w + g.x] = d;
}

// Normale und Tiefe eines Texels der Stufe für die Ablage: die Richtung seiner Summe und das Mittel seiner deckenden; ein
// leerer trägt die seiner deckenden Nachbarn im Band des Saums in der eigenen Ansicht — wählt der Saum ihn, trägt er Farbe,
// Normale, Tiefe und Licht seines Bands (w24-strauch-saum: mit dem 5×5-Fenster fielen 14–17 % der gewählten Texel auf
// (0, 0, 1), die Kronen der Mess-Wiese lasen am Sonnen-Rand dunkler) —, erst ohne sie (0, 0, 1) und die Mitte des Rahmens (½).
// DER KRONEN-FUSS TRENNT DAS BAND (w28-karte-stamm): ein leerer Texel unter dem Fuß liest nur, was unter dem Fuß deckt (den
// Stamm), einer darüber nur die Krone. Bis hier trug der leere Grund neben dem Stamm die Tiefe der Krone über ihm (das Band
// reicht 24 Texel der Stufe, seine Abgriffe im Schritt 3 treffen die breite Krone und verfehlen den schmalen Stamm): das Relief
// der Karte (der Festpunkt im Fragment, KARTE_RELIEF) fand dort eine Hülle vor der Achse und las neben dem Stamm ins Leere —
// im Spiel riss der Stamm der Karte unter der Krone ab, schon auf Stufe 0 (Radeon, Mess-Wiese, die Buche 4 m hinter dem
// Wechsel: unter der Krone standen Punkte, der Stamm erst im unteren Teil; ohne Relief stand er ganz, mit dieser Trennung
// steht er vom Boden bis zur Krone). Ohne Stamm im Band steht der Grund in der Mitte des Rahmens: auf der Achse
fn ablageNT(x: u32, y: u32) -> vec3<f32> {
    var s = nsum[p.ziel + y * p.w + x].xyz;
    var d = tsum[p.ziel + y * p.w + x];
    if (dot(s, s) < 1e-12) {
        let v = ansicht(x, y);
        let f = feld(v);
        let st = schritt(v / jeRing());
        let n = i32(saum.band.x);
        let fuss = saum.fuss[v / jeRing()];
        let fz = f32(1u << p.k);
        let unten = (f32(y - f.y) + 0.5) * fz > fuss;
        var wy = 0.0;
        for (var dy = -n; dy <= n; dy++) {
            wy = bw(wy, dy, n);
            let yy = i32(y) + i32(round(f32(dy) * st.y));
            if (yy < i32(f.y) || yy >= i32(f.y + f.w)) { continue; }
            if (((f32(yy - i32(f.y)) + 0.5) * fz > fuss) != unten) { continue; }
            // die Spalte über den Zeilen aus normalH (Podlozhnyuk 2007: 34 statt 289 Abgriffe je leerem Texel)
            let o = (u32(yy) * p.w + x) * 8u;
            s += wy * vec3<f32>(zeile[o], zeile[o + 1u], zeile[o + 2u]);
            d += wy * vec2<f32>(zeile[o + 3u], zeile[o + 4u]);
        }
    }
    return ablageSchluss(s, d);
}
// DIE ZEILEN DER FÜLLUNG (A46c): je Texel der Normal-Stufe die Summe längs x von Normale und Tiefe im Band seines Felds —
// Feld, Ansicht und Schritt eines Texels sind die jedes Texels seiner Spalte im selben Feld, die Spalte in ablageNT ist exakt
// (17 + 17 statt 289 Abgriffe je leerem Texel: Podlozhnyuk 2007)
@compute @workgroup_size(16, 16)
fn normalH(@builtin(global_invocation_id) g0: vec3<u32>) {
    let g = vec3<u32>(g0.x, g0.y + p.oy, g0.z); // die Scheibe der Ablage (_karteRechenPlan): ihre erste Zeile
    if (g.x >= p.w || g.y >= p.h) { return; }
    let v = ansicht(g.x, g.y);
    let f = feld(v);
    let st = schritt(v / jeRing());
    let n = i32(saum.band.x);
    var s = vec3<f32>(0.0);
    var d = vec2<f32>(0.0);
    var wx = 0.0;
    for (var dx = -n; dx <= n; dx++) {
        wx = bw(wx, dx, n);
        let xx = i32(g.x) + i32(round(f32(dx) * st.x));
        if (xx < i32(f.x) || xx >= i32(f.x + f.z)) { continue; }
        let q = p.ziel + g.y * p.w + u32(xx);
        s += wx * nsum[q].xyz;
        d += wx * tsum[q];
    }
    let o = (g.y * p.w + g.x) * 8u;
    zeile[o] = s.x;
    zeile[o + 1u] = s.y;
    zeile[o + 2u] = s.z;
    zeile[o + 3u] = d.x;
    zeile[o + 4u] = d.y;
}
// die Richtung der Summe und das Mittel der deckenden (ohne sie (0, 0, 1) und ½) — der Schluss von ablageNT
fn ablageSchluss(s: vec3<f32>, d: vec2<f32>) -> vec3<f32> {
    let l = length(s);
    return vec3<f32>(oktZu(select(vec3<f32>(0.0, 0.0, 1.0), s / l, l > 1e-6)), select(0.5, d.x / d.y, d.y > 0.0));
}

// BC4 eines Kanals (0..1): Endpunkte min/max im 8-Werte-Modus, der nächste Schritt je Texel
fn bc4(w: array<f32, 16>) -> vec2<u32> {
    var mn = 1.0;
    var mx = 0.0;
    for (var t = 0u; t < 16u; t++) {
        mn = min(mn, w[t]);
        mx = max(mx, w[t]);
    }
    let e0 = u32(round(clamp(mx, 0.0, 1.0) * 255.0));
    let e1 = u32(round(clamp(mn, 0.0, 1.0) * 255.0));
    var lo = 0u;
    var hi = 0u;
    if (e0 > e1) {
        for (var t = 0u; t < 16u; t++) {
            let f = clamp((f32(e0) - w[t] * 255.0) / f32(e0 - e1) * 7.0, 0.0, 7.0);
            let st = u32(round(f));
            var idx = st + 1u;
            if (st == 0u) { idx = 0u; } else if (st == 7u) { idx = 1u; }
            let b = 3u * t;
            if (b + 3u <= 32u) { lo |= idx << b; } else if (b >= 32u) { hi |= idx << (b - 32u); } else {
                lo |= (idx & 3u) << 30u;
                hi |= idx >> 2u;
            }
        }
    }
    return vec2<u32>(e0 | (e1 << 8u) | ((lo & 0xffffu) << 16u), (lo >> 16u) | (hi << 16u));
}
// die Ablage der Normale: je 4 × 4 Texel ein BC5-Block, jeder leere Texel aus der Spalte über den Zeilen aus normalH (ablageNT)
@compute @workgroup_size(8, 8)
fn bc5(@builtin(global_invocation_id) g0: vec3<u32>) {
    let g = vec3<u32>(g0.x, g0.y + p.oy, g0.z); // die Scheibe der Ablage (_karteRechenPlan): ihre erste Zeile
    var rx: array<f32, 16>;
    var ry: array<f32, 16>;
    var rt: array<f32, 16>;
    if (g.x >= p.w / 4u || g.y >= p.h / 4u) { return; }
    for (var t = 0u; t < 16u; t++) {
        let nt = ablageNT(g.x * 4u + (t & 3u), g.y * 4u + (t >> 2u));
        rx[t] = nt.x * 0.5 + 0.5;
        ry[t] = nt.y * 0.5 + 0.5;
        rt[t] = nt.z;
    }
    let a = bc4(rx);
    let b = bc4(ry);
    let o = p.aus + g.y * p.zeile + g.x * 4u;
    aus[o] = a.x;
    aus[o + 1u] = a.y;
    aus[o + 2u] = b.x;
    aus[o + 3u] = b.y;
    // die Tiefe je Texel als BC4 in ihre Schicht (w4-laub-karte): gi und t tragen hier ihre Ablage (Wort-Versatz, Zeile)
    let c = bc4(rt);
    let ot = p.gi + g.y * p.t + g.x * 2u;
    aus[ot] = c.x;
    aus[ot + 1u] = c.y;
}

// Die Sonnen-Sicht auf 1/lichtTeiler (p.t): das Mittel über die deckenden Texel des Fußabdrucks, ein Fußabdruck ohne
// Blatt trägt das seines Bands (sichtBand), ohne Laub darin das Mittel der Schicht (der Filter mischt an der Kante keinen fremden Wert hinein); rgba8, die vier Beiwerte
// ihres linearen Felds (w14-nadel-licht), 1 Texel je Wort — eine Schicht ohne Blatt die freie Sicht (c0 1, c 0)
@compute @workgroup_size(64)
fn sicht(@builtin(global_invocation_id) g: vec3<u32>) {
    let y = g.x / p.w;
    if (y >= p.h) { return; }
    let x = g.x - y * p.w;
    let zz = atomicLoad(&zahl[p.V + 4u]);
    var mittel = vec4<f32>(${AnazhRealm.KARTE_SONNEN_SICHT.spanne.map(([a, b], k) => (+!k - a) / (b - a)).join(", ")});
    if (zz > 0u) {
        mittel = vec4<f32>(
            f32(atomicLoad(&zahl[p.V])),
            f32(atomicLoad(&zahl[p.V + 1u])),
            f32(atomicLoad(&zahl[p.V + 2u])),
            f32(atomicLoad(&zahl[p.V + 3u]))
        ) / f32(zz) / 255.0;
    }
    var s = vec4<f32>(0.0);
    var n = 0.0;
    for (var dy = 0u; dy < p.t; dy++) {
        for (var dx = 0u; dx < p.t; dx++) {
            let sx = x * p.t + dx;
            let sy = y * p.t + dy;
            if (deckt(sx, sy)) {
                s += textureLoad(tSicht, vec2<i32>(i32(sx), i32(sy)), 0);
                n += 1.0;
            }
        }
    }
    var wert = s / max(n, 1.0);
    if (n == 0.0) { wert = sichtBand(x, y, mittel); }
    aus[p.aus + y * p.zeile + x] = pack4x8unorm(wert);
}
// Ein Fußabdruck ohne eigenes Blatt (w24-strauch-saum): das Mittel der Sonnen-Sicht der deckenden Texel im Band des Saums um
// seine Mitte (bis hier das Mittel der Schicht: 24–28 % der gewählten Texel trugen es), erst ohne Laub darin das der Schicht
fn sichtBand(x: u32, y: u32, mittel: vec4<f32>) -> vec4<f32> {
    let cx = x * p.t + p.t / 2u;
    let cy = y * p.t + p.t / 2u;
    let v = ansicht(cx, cy);
    let f = feld(v);
    let st = schritt(v / jeRing());
    let n = i32(saum.band.x);
    var s = vec4<f32>(0.0);
    var w = 0.0;
    var wy = 0.0;
    for (var dy = -n; dy <= n; dy++) {
        wy = bw(wy, dy, n);
        let yy = i32(cy) + i32(round(f32(dy) * st.y));
        if (yy < i32(f.y) || yy >= i32(f.y + f.w)) { continue; }
        var wx = 0.0;
        for (var dx = -n; dx <= n; dx++) {
            wx = bw(wx, dx, n);
            let xx = i32(cx) + i32(round(f32(dx) * st.x));
            if (xx < i32(f.x) || xx >= i32(f.x + f.z) || !deckt(u32(xx), u32(yy))) { continue; }
            s += wy * wx * textureLoad(tSicht, vec2<i32>(xx, yy), 0);
            w += wy * wx;
        }
    }
    return select(mittel, s / w, w > 0.0);
}
`;
