class AnazhRealm_bild_kosten {
    // ===== ATLAS · Bild/kosten — Renderer · TAAU und die EINE Skala · Ausgabe · Post · Schirm · GPU-Kehraus · Bündel- und Zeichen-Reihe =====
    // DER RENDERER DER WELT AN EINER BÜHNE (takt 32, 7.12.): das Gesetz, das die Ankunft an den Renderer der Welt legt
    // (stamm/dirigent-ankunft.js nach `new WebGPURenderer`: Backend-Gesetz und Konfiguration vor init(), danach Register, Abschied,
    // Absage-Wache, Bau-Schlüssel, Entkernung und DIE ANSICHT (15)), in derselben Folge an den Renderer einer Bühne der Hülle
    // (`buehne({ stamm: true })`, worlds/bild). Bis hier zeichnete jedes Studio mit dem Vendor-Gesetz von r184 allein: der
    // Vorversuch von takt 30 (Bild-Werte in die Ansicht, Studio garage 150 → 1 Ladung je Bild) war GRÜN, an der Meister-Welt
    // stand das Bild um 06:40 SCHWARZ — die Ansicht, die Diät, der EINE Knoten je Quelle und die Schatten-Diät fehlten der Bühne.
    // Profi: Unity „Prefab Mode in isolation“ zeichnet mit der Render-Pipeline des Projekts, nie mit einer Vorschau-Pipeline.
    // DAS GERÄT DER WELT (studio11 7.12.): die Bühne verlangt vom Gerät die Grenzen des Adapters wie jeder Renderer der Welt
    // (`_rendererGeraet`, G1) — mit den Standard-Grenzen (16 Varyings) riss die Luft der Welt (`vLuftSicht`) dort das Limit, die
    // Leinwand stand schwarz (studio8). Gefragt wird der EINE Adapter wie in der Ankunft (`_holzWahl`), bevor r184 das Gerät holt.
    _rendererDerWelt(renderer) {
        renderer.stencil = false;
        this._backendGesetz(renderer);
        this._configureRenderer(renderer);
        const geraet = this._adapter === undefined ? this._holzWahl() : Promise.resolve();
        return geraet
            .then(() => {
                const g = this._rendererGeraet();
                if (renderer.backend && renderer.backend.parameters)
                    renderer.backend.parameters.requiredLimits = g.requiredLimits;
                return renderer.init();
            })
            .then(() => {
                this.state.rendererReady = true;
                // DIE BÜHNE TRÄGT KEINEN LADESCHIRM: ihr Wirt kommt ohne Ankunft (huelle `weltEngine`), ihr Bild steht mit dem Renderer —
                // der Erst-Zeichnung gilt sie als Welt nach dem Weltbild (der Bau in Raten `_knotenRate`, wie im laufenden Spiel); der
                // Schreiber der Welt (`_weltbildSteht`) wohnt in der Ankunft, die keine Bühne lädt
                if (!this.state._weltbildDa) this.state._weltbildDa = performance.now();
                this._renderObjektRegister(renderer);
                this._texturAbschied(renderer);
                this._erstAbsageWache(renderer);
                this._gestaltSchluessel(renderer);
                this._knotenBauEntkernen(renderer);
                return renderer;
            });
    }
    // DIE BÜHNE ZEICHNET DURCH DIE KETTE DER WELT (studio11 7.12., Schöpfer 13:15: „wieso hat das studio ein anderes licht als die
    // welt … tragen den selben himmel und licht wie die welt?“; Band: Unreal Engine 5 — Editor-Viewport und Lookdev zeichnen durch
    // DIESELBE Post-Process-Kette wie das Spiel, Belichtung, Local Exposure, Bloom, Tonemapper): EIN Bild der Bühne der Hülle
    // (huelle `B.bild`) ist ein Bild der Kette des Wirts (`_ensurePostProcessing`) — Vor-Belichtung, Glühen, das Auge der Nacht, die
    // örtliche Adaption, die Tonkurve im Ausgabe-Quad. Bis hier zeichnete die Bühne `R.render` ohne sie: in der Dämmerung brannten
    // die Fenster weiß aus, der Boden lag schwarz, wo die Welt Pflaster und Gras lesbar zeigte. Die Werte der Kette schreibt das Licht
    // der Bühne (`L`, welt-licht `buehne`) wie die Welt ihr Licht: die Nacht der Tag-Achse (`nightFactor` = 1 − tag, wie
    // `_dayNightApplyDirectionalLight`), die Stützstellen des Orts (`L.ort`, wie `_belichtungAusLicht` → `_ortAdaptionSetzen`).
    // Szene und Kamera des Szenen-Passes sind die der Bühne (die Sichten der Werkbank reichen ihre Kamera). Ohne zeitliche Auflösung
    // (der Wirt trägt kein Holz-Profil): die Bühne zeichnet stehende Bilder, kein Gedächtnis.
    // → die Kette für dieses Bild (der Vorbau der Hülle baut ihre Programme mit ihr, `_buehneBild` zeichnet sie)
    _buehneKette(szene, K, L) {
        const st = this.state;
        [st.scene, st.camera] = [szene, K];
        // die Luft der Bühne steht über IHREN Tafeln (welt-licht `buehne`), nie über einer Tafel, die der Wirt für sich bauen würde;
        // ihre Werte legt die Heimat (`_luftDerWelt`), bis dahin trägt sie die klare Luft des Gesetzes
        if (!st.atmoLut) st.atmoLut = L.tafeln;
        const pp = this._ensurePostProcessing();
        if (!pp)
            throw new Error(
                "DIE BÜHNE DER WELT: die Post-Kette des Wirts steht nicht (`postProcessingFailed`, der Grund steht im Bruch-Buch)"
            );
        const sp = st.scenePass;
        [sp.scene, sp.camera] = [szene, K];
        this._nachtAuge(null).value = 1 - L.achse.tag;
        this._ortAdaptionSetzen(L.ort(AnazhRealm.ORT_ADAPTION.knoten));
        // DER LICHT-TAKT DER WELT (K11, `_leuchtTakt`, in `_loopRender` vor jedem Bild): die Glut der Fenster nach dem Licht-Gesetz
        // (warm, Farbtemperatur und Schaltplan der Stunde) und die Plätze des Licht-Pools am Auge — bis hier glühten die Fenster der
        // Bühne in der Vorgabe ihrer Uniform, reinweiß
        st.timeOfDay = L.uhr;
        this._bahnDerBuehne = L.bahn;
        this._leuchtTakt();
        // DIE STERNE DER WELT AM HIMMEL DER BÜHNE (studio12 7.12.): der Wirt liest die Uniforms ihres Himmels (welt-licht
        // `himmelUniformen`: Deckung, Ort, Zug, Zeit, Sonne, Band) als SEINE — das Feld der Sterne (`_buildStarField`, die Kosmos-
        // Funktion der Saat) steht hinter DERSELBEN Wolke wie ihre Kuppel (`_hinterDerWolke`), und die Grenzgröße der Stunde legt Feld
        // UND Band wie in der Welt (`_dayNightApplyStarField` mit Achse und Bahn der Bühne, die Dämpfung des Wetters `skyMul`). Bis
        // hier trug die Bühne nur das Band: kein Stern stand an ihrem Nachthimmel (studio11-nacht-r3)
        if (st.skyboxUniforms !== L.himmelUniformen) {
            st.skyboxUniforms = L.himmelUniformen;
            if (st.starField) this._buildStarField(); // sein Stoff band die Wolke der alten Uniforms
        }
        if (!st.starField) this._buildStarField();
        K.getWorldPosition(st.starField.position);
        const tint = AnazhRealm.WEATHER_TINTS[L.licht.wetter] || AnazhRealm.WEATHER_TINTS.sunny;
        this._dayNightApplyStarField(L.achse, tint.skyMul, L.bahn);
        // die klare Sonne des Wetters der Bühne (wie `_dayNightApplySkybox` der Welt): mehr trägt eine Lücke im Wurf nie
        st.skyboxUniforms.sonneKlar.value = 1 / Math.max(tint.lightMul, 1e-3);
        // DIE GODRAYS DER WELT (studio13 7.12.): derselbe Pegel wie im Bild der Welt (`_godrayTakt`: Lage der Sonne im Schirm × Höhe ×
        // Wetter × Sicht) an der Sonne der Bühne (`L.richtung`, im Rahmen ihres Tellers) — sie steht als Richtung weit hinter dem Werk.
        // In der Nacht ist das Richtlicht der Mond: kein Strahl. Bis hier stand der Pegel der Bühne auf 0, auch mit der Sonne im Bild
        const gu = st.godrayUniforms;
        if (gu && !L.nacht) {
            const ort = this._buehneSonneOrt || (this._buehneSonneOrt = new THREE.Vector3());
            K.getWorldPosition(ort).addScaledVector(L.richtung, K.far * 0.9);
            this._godrayTakt(K, L.richtung, ort, true, this._weatherFieldFor(L.licht.wetter).sun);
        } else if (gu) gu.strength.value = 0;
        if (L.kurveNeu) [pp.needsUpdate, L.kurveNeu] = [true, false];
        const R = st.renderer;
        // JEDES BILD DER BÜHNE IST EIN BILD DER KNOTEN: die Pässe der Kette zeichnen je Bild der Knoten-Uhr einmal (r184 NodeFrame,
        // `updateBefore` FRAME) — die Uhr zählt nur die Animations-Schleife des Renderers. Ein Bild der Werkbank außerhalb von ihr (die
        // Sicht `STUDIO_POSE`; der verdeckte Reiter liefert keinen rAF) zeigte sonst den Szenen-Pass des letzten Bilds der Schleife,
        // nach einem Wechsel der Größe ein leeres Ziel: Schwarz (Studio bild Zug 238, Leinwand Luma 0, 1 Zeichnung je Bild statt der Szene)
        const F = R._nodes && R._nodes.nodeFrame;
        if (F && F.frameId === this._buehneKnotenBild) F.update();
        this._buehneKnotenBild = F ? F.frameId : null;
        return pp;
    }
    // … und das Bild der Bühne durch sie (huelle `B.bild`): der Zustand des Renderers vor dem Bild kehrt bei einem Wurf zurück, wie
    // in `_loopRender`; das Szenen-Ziel trägt danach L × dieses k (`kBild`)
    // DAS WASSER DER BÜHNE (C61 platz6 10.12.): eine Fläche im Stoff des Wassers der Welt (`_ensureHydroSurfaceMaterial`, dieselben
    // Attribute wie der wasserSatz der Chunks) — `halb` m um die Mitte (x, z), Pegel `y`, Tiefe `tiefe` m; der Spiegel-Leser steht mit
    // ihr. Welt-verankert wie der Satz der Chunks: mesh.position = 0, positionLocal IST die Welt (der Vertrag des Materials).
    // DER PEGEL (C61 platz6 R2): ein stehender See liegt auf dem Grund der Bühne (`state.grundDerBuehne`, huelle `B.stelle` — derselbe
    // Grund, den die Licht-Karte liest) plus `ueber`; nie auf dem Gesetz der Saat (`_terrainMacroSurfaceY` an (-45, 0): 91,8 m über
    // dem Grund, der See lag unsichtbar über dem Auge) und nie auf einer Hand-Höhe
    // DAS LOCH IM GRUND (C61 platz6 R2): der Grund der Bühne (`boden`, huelle `B.grund()` — eine Ebene bis an den Rand der Sicht)
    // lag über dem Becken, das Wasser stand 0,1 m über einer grünen Platte (Weg 0,1 m: klar wie Glas, kein Spiegel, r 0,34); über
    // dem Becken verwirft er sein Fragment (`maskNode`), der See sieht in seine Tiefe
    // DER BACH DER BÜHNE (werkzeug1 11.12., Schlange C76): mit `gefaelle` [Sx, Sz] (m/m) fließt das Wasser — aFlow je Ecke = die
    // Richtung des Gefälles als Anteil (der Shader trägt die Strömung des Gesetzes, WG.wellen.adv, wie am Fluss der Welt)
    // × centerness (die Bank-Rampe quer zum Bett: 0 am Ufer, 1 ab einem Viertel der Breite); der Spiegel sinkt stromab um S je Meter.
    // Ohne Gefälle steht der See (aFlow 0). Mehrere Wasser schneiden je ein Loch in den Grund (die Masken greifen UND)
    // DIE BREITE DES BETTS (platz5 14.12., Schlange C76): mit `breite` (m, die Bankvoll-Breite des Laufs — der Leser nimmt sie aus dem
    // EINEN Gesetz der Breite, gelaende-core `flussBreite`) ist das Wasser ein Gerinne: `halb` m längs des Gefälles, `breite` quer,
    // Fläche, Loch und Becken im Rahmen des Betts gedreht. Bis hier war jeder Bach ein Quadrat von 2 · halb (30 m gegen 9–10 m der Køge Å)
    // DIE SCHNELLE (platz5 14.12., C76): mit `schnelle` { steil, halbLaengs } bricht das Wasser in der Mitte des Laufs auf ±halbLaengs m —
    // dort trägt die Fläche die Steilheit `steil` der Stufen (|∇top| der Zellen-Tafel, wasser-zellen.js: die Lippe einer Kaskade,
    // Montgomery & Buffington 1997: Kaskade ab 8 % Gefälle), auf 3 m zum ruhigen Lauf (S) gerampt; nur dort steht der Schaum, den die
    // Strömungs-Messung liest (Fujita 1998: LSPIV misst auf dem Schaum der Schnelle), der ruhige Lauf davor und danach zeigt Spiegel und Grund
    _buehneWasser(
        halb,
        x = 0,
        z = 0,
        ueber = 0,
        tiefe = 3,
        teilung = 64,
        boden = null,
        gefaelle = null,
        breite = null,
        schnelle = null
    ) {
        const T = this.constructor.THREE || window.THREE;
        const S = gefaelle ? Math.hypot(gefaelle[0], gefaelle[1]) : 0;
        // der Rahmen des Betts: e längs (die Richtung des Gefälles), quer = e um 90°; ohne Gefälle die Achsen der Welt
        const [ex, ez] = S > 0 ? [gefaelle[0] / S, gefaelle[1] / S] : [1, 0], hq = breite > 0 ? breite / 2 : halb; // prettier-ignore
        if (boden) {
            const { positionWorld, vec2, abs, dot } = T.TSL;
            const d = positionWorld.xz.sub(vec2(x, z)), loch = abs(dot(d, vec2(ex, ez))).greaterThan(halb).or(abs(dot(d, vec2(-ez, ex))).greaterThan(hq)); // prettier-ignore
            boden.material.maskNode = boden.material.maskNode ? boden.material.maskNode.and(loch) : loch;
            boden.material.needsUpdate = true;
        }
        const grund = this.state.grundDerBuehne;
        if (typeof grund !== "number")
            throw new Error(
                `DAS WASSER DER BÜHNE: die Bühne nennt keinen Grund (state.grundDerBuehne) an (${x}, ${z})`
            );
        const y = grund + ueber;
        // die Teilung quer folgt dem Seitenverhältnis (ein Gerinne von 60 × 10 m trägt 64 × 11 Felder, nie 64 × 64 Streifen)
        const tq = Math.max(4, Math.round((teilung * hq) / halb)), dreh = Math.atan2(-ez, ex); // prettier-ignore
        const geo = new T.PlaneGeometry(2 * halb, 2 * hq, teilung, tq);
        // die Wicklung der Iso-Fläche zeigt nach INNEN (das Material zeichnet BackSide): die Ebene liegt mit der Normale nach unten,
        // so steht sie von oben (dem Auge über dem Grund) — die Drehung war kein Symptom, die Höhe war es
        geo.rotateX(Math.PI / 2);
        geo.rotateY(dreh); // lokal x → e (die Drehung um y lässt die Normale stehen)
        geo.translate(x, y, z);
        const n = geo.attributes.position.count;
        const eins = (k, v) => geo.setAttribute(k, new T.BufferAttribute(new Float32Array(n).fill(v), 1));
        const stoff = this._ensureHydroSurfaceMaterial(), fl = new Float32Array(2 * n), steil = new Float32Array(n).fill(S); // prettier-ignore
        if (S > 0) {
            // aFlow ist ein ANTEIL (|aFlow| ≤ 1, wie wasser-zellen.js): der Shader multipliziert mit WG.wellen.adv
            const p = geo.attributes.position;
            for (let i = 0; i < n; i++) {
                const [dx, dz] = [p.getX(i) - x, p.getZ(i) - z], quer = Math.abs(-ez * dx + ex * dz); // prettier-ignore
                const c = Math.max(0, Math.min(1, (hq - quer) / (0.25 * hq)));
                [fl[2 * i], fl[2 * i + 1]] = [ex * c, ez * c];
                if (schnelle) steil[i] = S + (schnelle.steil - S) * Math.max(0, Math.min(1, (schnelle.halbLaengs + 3 - Math.abs(ex * dx + ez * dz)) / 3)); // prettier-ignore
                p.setY(i, p.getY(i) - S * (ex * dx + ez * dz));
            }
            // NERV bach-bergab (C76): Wasser fliesst bergab (Leopold & Maddock 1953: v waechst mit dem Gefaelle) — die Hoehe faellt
            // laengs aFlow der Mitte; steigt sie, traegt die Flaeche eine Stroemung gegen das Bett (Taeter: _buehneWasser)
            const i0 = 0, lang = (i) => Math.abs((p.getX(i) - p.getX(i0)) * ex + (p.getZ(i) - p.getZ(i0)) * ez); // prettier-ignore
            let i1 = 0;
            for (let i = 1; i < n; i++) if (lang(i) > lang(i1)) i1 = i;
            const fall = (p.getY(i0) - p.getY(i1)) * ((p.getX(i1) - p.getX(i0)) * ex + (p.getZ(i1) - p.getZ(i0)) * ez); // prettier-ignore
            if (!(fall > 0) && typeof this._bruchMelden === "function")
                this._bruchMelden(
                    `NERV bach-bergab: die Hoehe steigt laengs aFlow (${fall.toFixed(4)} <= 0, Schwelle 0) — stamm/bild-kosten.js _buehneWasser`
                );
        }
        geo.setAttribute("aFlow", new T.BufferAttribute(fl, 2));
        // ein stehender See: keine Dünung der offenen See, die Kräuselung trägt `uLakeRipple`
        eins("aWave", 0);
        eins("aStreich", 1);
        eins("aDepth", tiefe);
        geo.setAttribute("aSlope", new T.BufferAttribute(steil, 1));
        eins("aMeer", 0);
        const m = new T.Mesh(geo, stoff);
        m.renderOrder = 1;
        m.userData = { chunkSatz: "wasser", isHydrosphere: true, hydroKind: "chunk-water-satz" };
        // DAS BECKEN (C61 platz6 R1): ein See liegt in einer Mulde, nie über der Leere — ohne Grund las das Material keinen Weg durchs
        // Wasser (die Szenen-Tiefe hinter ihm fehlte), Ufer und Körper standen nicht. Das elliptische Paraboloid der Limnologie
        // (Hutchinson 1957: mittlere ÷ größte Tiefe 0,5) über dem Quadrat des Sees (s = max |Δ| ÷ halb): `tiefe` m in der Mitte, die
        // Uferlinie genau am Rand des Wassers, dahinter steigt das Ufer `ufer` m über den Pegel auf `rand` m Breite
        // Im Gerinne (`breite`) misst s längs und quer an der eigenen Halbachse, das Ufer steigt auf ein Viertel der halben Breite, die
        // Sohle fällt stromab mit dem Spiegel (S je Meter)
        const rand = 0.25 * hq, ufer = 0.5; // prettier-ignore
        const bg = new T.PlaneGeometry(2 * (halb + rand), 2 * (hq + rand), teilung, Math.max(4, Math.round((teilung * (hq + rand)) / (halb + rand)))); // prettier-ignore
        bg.rotateX(-Math.PI / 2);
        const bp = bg.attributes.position;
        for (let i = 0; i < bp.count; i++) {
            const [l, q] = [bp.getX(i), bp.getZ(i)], s = Math.max(Math.abs(l) / halb, Math.abs(q) / hq), aus = Math.max(Math.abs(l) - halb, Math.abs(q) - hq); // prettier-ignore
            bp.setY(i, (s < 1 ? -tiefe * (1 - s * s) : ufer * Math.min(1, aus / rand)) - S * l);
        }
        bg.rotateY(dreh);
        bg.translate(x, y, z);
        bg.computeVertexNormals();
        // der nasse Grund: die Erde der Welt (BODEN_FARBE.dirt), nass halb so hell (Twomey, Bohren & Mergenthaler 1986: Albedo
        // nass ≈ ½ trocken), das Ufer trocken
        const erde = this.constructor.BODEN_FARBE.dirt;
        const farbe = new Float32Array(3 * bp.count);
        for (let i = 0; i < bp.count; i++) {
            const k = bp.getY(i) < y + 0.05 ? 0.5 : 1;
            farbe.set([erde[0] * k, erde[1] * k, erde[2] * k], 3 * i);
        }
        bg.setAttribute("color", new T.BufferAttribute(farbe, 3));
        const becken = new T.Mesh(bg, this._buildToonNodeMaterial({ vertexColors: true }));
        becken.name = "boden-see-becken";
        becken.receiveShadow = true;
        m.add(becken);
        this._spiegelLeser();
        return m;
    }

    _buehneBild(szene, K, L) {
        const pp = this._buehneKette(szene, K, L);
        // DIE LICHTGLOCKE DER WELT AM HIMMEL DER BÜHNE (nacht7 8.12., Gesetz „das Studio trägt den selben Himmel und das Licht der
        // Welt“): die Glocke der Leuchten des Wirts (die Plätze legte `_leuchtTakt` in der Kette eben) aus DEMSELBEN Rechner wie der
        // Himmel der Welt (`_atmoGlockeJetzt`) geht in das Licht der Bühne (welt-licht `glockeSetzen`: Sternen-Licht + Glocke in
        // `nachtE`, ein Auftrag ab der Sicht, nur wenn sie eine Stufe wandert). Hier, nicht im Vorbau: erst die Treue (`buehneZeichnet`)
        // baut nach einem Tausch von welt-licht das Licht im Gesetz von jetzt. Bis hier rechnete die Bühne die Nacht ohne die Glocke
        // (`_atmoGlocke` null): das Studio zeigte nie, was die Welt zeigt
        L.glockeSetzen(this._atmoGlockeJetzt().rgb);
        // die Sonne und der Wind der Welt am Wasser der Bühne (C61): derselbe Schreiber wie im Takt des Himmels der Welt, mit IHREM
        // Richtlicht (bis hier lag ihr See unter der Vorgabe-Sonne 0,577 · Licht 1)
        this._wasserLichtTakt(L.richtung, L.sonne.intensity, L.sonne.color);
        const R = this.state.renderer;
        const vor = this._renderZustandVor(R);
        this._leinwandWeg(false);
        try {
            pp.render();
            // DER SPIEGEL DER BÜHNE (C61 platz6 10.12.; Fresnel n = 1,333, R0 0,020 — Hecht 2017): wie `_loopRender` der Welt nach
            // dem Bild der Kette — trägt die Bühne kein Wasser, schweigt der Pass (`spiegelLeser` fehlt)
            this._spiegelPassZeichne();
        } catch (e) {
            this._renderZustandZurueck(R, vor);
            throw e;
        }
        this._vorBelichtung().kBild.value = R.toneMappingExposure;
    }
    // DER FADEN DER BÜHNEN-KETTE (studio13 7.12., `STAMM_FAEDEN._buehneKette`; bis hier lud jeder Tausch von bild-kosten.js das
    // Studio kalt — „geänderte Bauer ohne Faden: _buehneKette (state.atmoLut, state.skyboxUniforms …)“: der Wirt der Bühne kommt ohne
    // `_seite`, jedes Glied zählt der Seite, und die Kette mit Eingang fand keine Regel). Die Kette bindet je Bild Szene, Kamera, Uhr,
    // Bahn und Himmel der Bühne neu an den Wirt; gebaut hat sie nur, was sie faul legt: die Tafeln der Luft (`atmoLut`, nur wenn
    // keine stand), das Feld der Sterne an den Uniforms ihres Himmels und die Programme der Post-Kette. Der Faden lässt genau das
    // fallen, das nächste Bild der Bühne legt es aus dem Gesetz von jetzt — ein Wirt, an dem nie eine Bühne zeichnete (die Welt),
    // trägt nichts davon. Band: Unreal Engine Live Coding, Object Reinstancing — jedes Objekt, das neu gebaut wird, ruft beim
    // Wiederanlauf seinen Bauer erneut; kein Feld, das nur der alte Code kannte, bleibt verwaist.
    _buehneFaden() {
        if (!("_buehneKnotenBild" in this)) return "kein Bild einer Bühne an diesem Wirt";
        const st = this.state;
        this._buehneKnotenBild = null;
        if (st.starField) this._buildStarField();
        if (st.postProcessing) st.postProcessing.needsUpdate = true;
        return "die Kette der Bühne bindet im nächsten Bild neu (Feld der Sterne neu, Post-Kette neu)";
    }
    // V12.0-a — WebGPURenderer-Konfiguration. Hot-Swap-WebGL-Fallback weg
    // (r164 hat webgl-legacy/WebGLNodeBuilder entfernt → NodeMaterials laufen
    // nur auf WebGPU). `kind`-Param gestrichen.
    _configureRenderer(renderer) {
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(1);
        renderer.setClearColor(0x000000, 1);
        // JEDES-HOLZ: kienspan schaltet Schatten GANZ aus (der CSM-Erst-Frame-
        // Kompilierschock tötet Software-Dawn-Devices; ohne Schatten-Pipeline
        // überlebt der Boot — die NÄHE bleibt voll, nur das Licht wird flach).
        renderer.shadowMap.enabled = this.state._holzProfil !== "kienspan";
        // V9.84 Perf-1.a — PCFShadowMap statt PCFSoftShadowMap (4 statt 16
        // Samples — Performance-Win).
        renderer.shadowMap.type = THREE.PCFShadowMap;
        // DIE ZEICHEN-REIHE DER WELT (T3): die losen Opaken jedes Renders nach dem EINEN Gesetz (`_zeichenFolge`), nie nach der
        // Boot-Ankunft (Objekt-id).
        if (typeof renderer.setOpaqueSort !== "function")
            this.log("ZEICHEN-REIHE: r184-Renderer.setOpaqueSort nicht gefunden (Vendor-Drift)", "ERROR");
        else renderer.setOpaqueSort(AnazhRealm._zeichenFolge);
        // Native Shadow-Pipeline (MeshToonNodeMaterial konsumiert die Shadow-Map). Der Takt der Schatten-Renders lebt
        // JE LICHT (`shadow.autoUpdate`/`needsUpdate`, `_loopShadowUpdate`) — `renderer.shadowMap.autoUpdate/
        // needsUpdate` liest r184 nicht.
        // autoReset AUS: `_loopRender` ruft `info.reset()` EINMAL pro Frame und liest am Ende die volle Last
        // (Schatten + Haupt + Post-FX) für perfSense — sonst sähe es nur den letzten Post-FX-Pass.
        if (renderer.info) renderer.info.autoReset = false;
        // DER STABILE PUFFER-NAME: r184 nennt den Instanz-Matrix-Puffer im WGSL `NodeBuffer_<Knoten-id>`
        // (WGSLNodeBuilder, ohne setName) — jede InstancedMesh bekam so ihren EIGENEN Quelltext, ihr eigenes
        // Programm, ihre eigene Pipeline: gemessen 02.10. an der Mess-Wiese 675 Vertex-Programme, ohne die
        // Ziffern 39 Familien — jede neue Streu-Gruppe ein Kompilat beim Laufen. Je Draw gibt es genau EINE
        // Instanz-Matrix (und die Vorgänger-Matrix für Velocity) → ein fester Name macht gleiche Objekte gleich.
        const IN = THREE.InstanceNode;
        if (!IN || !IN.prototype || typeof IN.prototype._createInstanceMatrixNode !== "function")
            this.log(
                "INSTANZ-PUFFER-NAME: r184-InstanceNode._createInstanceMatrixNode nicht gefunden (Vendor-Drift)",
                "ERROR"
            );
        else if (!IN.__anazhName) {
            const matrixRoh = IN.prototype._createInstanceMatrixNode;
            IN.prototype._createInstanceMatrixNode = function (assignBuffer, builder) {
                const n = matrixRoh.call(this, assignBuffer, builder);
                const puffer = n && n.node;
                if (puffer && puffer.isBufferNode && typeof puffer.setName === "function")
                    puffer.setName(assignBuffer ? "instanzMatrix" : "instanzMatrixVor");
                // DER URSPRUNG DER INSTANZ (`_instanzMitteNode`, das Maß der Blende): r184 legt den InstancedMeshNode je
                // Bau neu an (`setupPosition`, auch im Schattenpass) und baut die Matrix dort VOR jedem Fragment-Knoten
                if (assignBuffer && builder) builder.__anazhInstanzMatrix = n;
                return n;
            };
            IN.__anazhName = true;
        }
        // DER STABILE KNOCHEN-NAME: dieselbe Klasse für die Haut jedes Leibs (`_knochenPufferName`)
        this._knochenPufferName();
        // DIE HAUT TRÄGT IHRE BEWEGUNG in das Feld der zeitlichen Auflösung (`_bewegungHaut`)
        this._bewegungHaut();
        // DIE SCHATTEN-DIÄT: r184 zeichnet jede Kaskade mit EINEM geteilten Schatten-Material je Licht
        // (isShadowPassMaterial), in das je Objekt die Knoten des Original-Materials gehängt werden. Sein Beobachter
        // meldet über context.getShadow immer hasNode → jedes Diät-Objekt refreshte je Kaskade und Frame
        // (gemessen 04.10. nach der Haupt-Diät: Blume 360, Geröll 224 von 1176 Refreshs je Frame). Trägt das
        // ORIGINAL die Diät (nur geteilte renderGroup-Uniforms), fährt der Schatten-Beobachter dieselbe EINE Prüfung.
        // Die Basisklasse exportiert window.THREE nicht — sie ist der Prototyp von MeshBasicNodeMaterial.
        const NM =
            THREE.MeshBasicNodeMaterial && Object.getPrototypeOf(THREE.MeshBasicNodeMaterial.prototype).constructor;
        if (!NM || !NM.prototype || typeof NM.prototype.setupObserver !== "function")
            this.log("SCHATTEN-DIÄT: r184-NodeMaterial.setupObserver nicht gefunden (Vendor-Drift)", "ERROR");
        else if (!NM.__anazhSchattenDiaet) {
            const beobRoh = NM.prototype.setupObserver;
            NM.prototype.setupObserver = function (builder) {
                const o = beobRoh.call(this, builder);
                if (!o || this.isShadowPassMaterial !== true || typeof o.needsRefresh !== "function") return o;
                const altNR = o.needsRefresh;
                o.needsRefresh = function (ro, frame) {
                    const om = ro && ro.object ? ro.object.material : null;
                    if (!om || om._anazhDiaet !== true) return altNR.call(this, ro, frame);
                    return AnazhRealm._diaetRefresh(this, ro, frame, altNR);
                };
                return o;
            };
            NM.__anazhSchattenDiaet = true;
        }
        // DIE SENKE ZEICHNET ÜBER IHREN ZEICHNER (1410-1, `_instanzZeichner`): r184 instanziert in `setupPosition` nur eine
        // InstancedMesh (InstanceNode, der die Puffer des Objekts in den Graphen bindet — und den Schlüssel trägt die uuid).
        // Zeichnet ein Zeichner, steht der EINE Instanz-Knoten (`_senkenKnoten`) dort, wo r184 seinen InstanceNode auf den Stapel
        // legt: sein setup legt die Matrix am Builder ab (die Naht `_weltNaht` des positionNode liest sie), seine Zuweisung von Lage,
        // Normale und Farbe baut NACH der des positionNode (Lehre 22) — im Hauptbild wie in jeder Kaskade (der Schatten-Stoff ist
        // ein Knoten-Stoff).
        if (NM && NM.prototype && typeof NM.prototype.setupPosition === "function" && !NM.__anazhSenke) {
            const posRoh = NM.prototype.setupPosition;
            NM.prototype.setupPosition = function (builder) {
                if (builder.object && builder.object.isInstanzZeichner === true)
                    AnazhRealm._senkenKnoten().instanz.toStack();
                return posRoh.call(this, builder);
            };
            NM.__anazhSenke = true;
        } else if (!NM || !NM.prototype || typeof NM.prototype.setupPosition !== "function")
            this.log("DIE SENKE: r184-NodeMaterial.setupPosition nicht gefunden (Vendor-Drift)", "ERROR");
        // DER EINE KNOTEN JE QUELLE (r184 gelesen, vendor/three.webgpu.min.js + vendor/CSMShadowNode.js): eine geteilte
        // Uniform-Gruppe (renderGroup: Kamera · Lichter · Welt-Sätze) teilt r184 über Programme hinweg nur bei GLEICHEN
        // Knoten — `_getBindGroup` schlüsselt sie nach den sortierten Knoten-ids, je Render-Kontext EIN Puffer. Zwei
        // Erzeuger bauten ihre Knoten je Programm neu: `reference(…)` legt seinen Uniform-Knoten je ReferenceNode an
        // (setNodeType), und der Schatten-Filter ruft es je Bau (ShadowNode: radius · mapSize je Kaskade); die CSM baut in
        // `setup` je Programm camera.near · cascades · shadowFar. Jedes beleuchtete Programm trug so seine EIGENE Render-
        // Gruppe, und jede Änderung von Kamera, TRAA-Zittern, Sonne oder Wind schrieb sie je Programm. Gemessen 07.10. an
        // der Mess-Wiese (echte GPU, Stand, ein Frame): 192 Programme, 153 geteilte Gruppen, 121 Gruppen-Uploads und 1 042
        // writeBuffer — dieselbe Kamera 80-mal hochgeladen. Ein Verweis einer geteilten Gruppe auf dasselbe Objekt und
        // dieselbe Eigenschaft trägt jetzt EINEN Uniform-Knoten, die CSM baut ihren Knoten einmal je Instanz (TSL baut einen
        // Knoten in jedem Programm für sich); Verweise ohne festes Objekt (je Zeichen-Objekt) bleiben je Knoten.
        // gate:vendor-anker pinnt beide Stellen und den Schlüssel, gate:kamera-treue zählt die Gruppen am echten Bild.
        const REF = THREE.TSL.reference;
        let refProto = Object.getPrototypeOf(REF("x", "float", { x: 0 }));
        while (refProto && !Object.prototype.hasOwnProperty.call(refProto, "setNodeType"))
            refProto = Object.getPrototypeOf(refProto);
        if (!refProto) this.log("EIN KNOTEN: r184-ReferenceNode.setNodeType nicht gefunden (Vendor-Drift)", "ERROR");
        else if (!refProto.__anazhEinKnoten) {
            const typRoh = refProto.setNodeType;
            const jeQuelle = new WeakMap();
            refProto.setNodeType = function (typ) {
                const g = this.group;
                const o = this.object;
                if (!g || g.shared !== true || o === null || typeof o !== "object") return typRoh.call(this, typ);
                let m = jeQuelle.get(o);
                if (!m) jeQuelle.set(o, (m = new Map()));
                const k = `${this.property}|${typ}|${this.count}|${g.name}|${this.name}`;
                const n = m.get(k);
                if (n) {
                    this.node = n;
                    return;
                }
                typRoh.call(this, typ);
                m.set(k, this.node);
            };
            refProto.__anazhEinKnoten = true;
        }
        // DER EINE AUFBAU WIRD OHNE STAPEL GEBOREN (w28-ankunft-stapel, ankunft K3): der Graph, den JEDES Programm liest, entsteht im
        // Bau des Programms, das zuerst kommt — und r184 hängt jede Variable an den Stapel, der bei ihrer Geburt läuft (`toStack`:
        // der laufende Stapel der TSL; jeder Eingang einer TSL-Funktion ist eine solche Variable, `toVarIntent`). Der Licht-Stapel
        // des ERSTEN Programms trug so den Schatten-Teil als eigene Anweisungen, jeder Knoten darin zählte zwei Leser und stand als
        // Variable im Text; jedes spätere Programm schrieb denselben Graphen als Ausdruck. Wer zuerst kommt, hängt am Gang des
        // Boots: GTX 1050 am Kopf von w28-ankunft-reihe, 6 Kalt- und 6 Zweit-Boots — die Arena des Lebens (Vögel, Fische,
        // Bestäuber) trug kalt 6-mal 68 205 Bytes Fragment, an der Wiederkehr 4-mal 71 007 (48 Variablen mehr, `linearDepth` 26-
        // statt 23-mal gezählt): die EINE Pipeline, die den Pipeline-Cache des Browsers noch verfehlte. Der Aufbau läuft jetzt
        // ohne laufenden Stapel — jedes Programm, das erste wie das letzte, liest den Graphen als Ausdruck. Die Sonnen-Sicht über
        // den Kaskaden (`anazhSicht`, dirigent-ankunft) entsteht im selben Aufbau: EIN Ort, EIN Gedächtnis (`anazhAufbau`, an der
        // Instanz — die Linse stellt die Geburt nach, gate:kamera-treue). Der Stapel der TSL ist gerufen, nie gefragt: fehlt er dem
        // Vendor, wirft der erste Bau (gate:vendor-anker pinnt die Stelle).
        const CSM = THREE.CSMShadowNode;
        if (typeof CSM !== "function" || typeof CSM.prototype.setup !== "function")
            this.log("EIN KNOTEN: CSMShadowNode.setup nicht gefunden (Vendor-Drift)", "ERROR");
        else if (!CSM.__anazhEinAufbau) {
            const aufbauRoh = CSM.prototype.setup;
            CSM.prototype.setup = function (builder) {
                let n = this.anazhAufbau;
                if (n === undefined) {
                    const vor = THREE.TSL.getCurrentStack();
                    THREE.TSL.setCurrentStack(null);
                    try {
                        n = aufbauRoh.call(this, builder).mul(this.anazhSicht());
                    } finally {
                        THREE.TSL.setCurrentStack(vor);
                    }
                    this.anazhAufbau = n;
                }
                return n;
            };
            CSM.__anazhEinAufbau = true;
        }
        // DAS REGISTER DER REGUNG: der EINE needsUpdate-Setter meldet jede Version (`_regungMelder`, in der Diät-Scheibe)
        this._regungMelder();
        // Ab hier hängen die Eingriffe am Renderer-EXEMPLAR; der Null-Renderer (headless) zeichnet nie. Fehlt einem
        // echten Renderer eine der r184-Stellen, meldet sich der Eingriff laut (gate:vendor-anker pinnt jede).
        if (renderer._isHeadlessNull) return;
        // DIE SCHATTEN-FARBE DES LICHTS, dieselbe Klasse an der zweiten Stelle (r184 `AnalyticLightNode.setupShadow`): das Licht
        // baut sein Produkt Farbe × Schatten EINMAL (`shadowColorNode`), im Bau des Programms, das es zuerst beleuchtet — die
        // Variable darum hing an dessen Licht-Stapel, und `LightsNode.analyze` baut jeden Eintrag seines Stapels: nur dieses eine
        // Programm zählte das Produkt zweimal und schrieb es als Variable (die Arena des Lebens 68 268 statt 68 205 Bytes, an 4
        // von 12 Boots — kalt wie an der Wiederkehr). Der erste Ruf läuft ohne laufenden Stapel, jeder weitere wie im Vendor.
        // Die Klasse steht im Register des Renderers (der Knoten des Richtungslichts erbt sie).
        let LICHT = renderer.library.getLightNodeClass(THREE.DirectionalLight).prototype;
        while (LICHT && !Object.prototype.hasOwnProperty.call(LICHT, "setupShadow"))
            LICHT = Object.getPrototypeOf(LICHT);
        if (!LICHT) this.log("EIN KNOTEN: r184-AnalyticLightNode.setupShadow nicht gefunden (Vendor-Drift)", "ERROR");
        else if (!LICHT.__anazhEinAufbau) {
            const schattenRoh = LICHT.setupShadow;
            LICHT.setupShadow = function (builder) {
                if (this.shadowColorNode !== null) return schattenRoh.call(this, builder);
                const vor = THREE.TSL.getCurrentStack();
                THREE.TSL.setCurrentStack(null);
                try {
                    return schattenRoh.call(this, builder);
                } finally {
                    THREE.TSL.setCurrentStack(vor);
                }
            };
            LICHT.__anazhEinAufbau = true;
        }
        // DIE REIHE DER GLIEDER FOLGT DEM GRAPHEN (w28-ankunft-reihe, ankunft K3 — r184 gelesen, vendor/three.webgpu.min.js):
        // `NodeBuilder._getBindGroup` sortiert die Glieder jeder geteilten Uniform-Gruppe nach der GEBURTS-Nummer ihres Knotens
        // (`uniforms.sort` nach `node.id`), und `buildCode` schreibt die Struktur in dieser Folge ins WGSL (`sortBindingGroups`
        // steht vor `getUniforms`). Die Geburten hängen am Gang des Boots: die Kamera-Matrizen des Vendors, die Schatten-Verweise
        // und die Uniformen des Rückstrahls entstehen IM Knoten-Bau, und der geht in Raten, verschränkt (`_knotenRate`) — kalt
        // standen `cameraProjectionMatrix`/`cameraViewMatrix` vor dem Atmo-Satz (41 Glieder), am Zweit-Boot dahinter. Dieselben
        // Programme trugen so je Boot-Art andere Bytes, und der Pipeline-Cache des Browsers (`DawnWebGPUCache`, er trifft nur
        // gleiche Bytes) verfehlte an der ersten Wiederkehr 20 von 42 Pipelines: GTX 1050, kalt → Zweit-Boot im selben Profil,
        // fremd 20 (je 1,25–1,36 s, Σ 21–23 s in der Schlange des GPU-Prozesses), Weltbild 13,0–13,4 s; ab der zweiten
        // Wiederkehr 10,2–11,1 s. Jetzt bleibt die Reihe, wie der Bau des Stoffs sie ging (die Sortierung ruht): der Text ist
        // eine Funktion des Graphen, der Schlüssel der geteilten Gruppe die Folge ihrer Knoten in dieser Reihe — gleiche Graphen
        // teilen wie zuvor (geteilte Gruppen kalt 40 ↔ 40, Zweit-Boot 38 ↔ 38). Die Klasse des Bauers exportiert das Bündel
        // nicht in die Welt: der erste Bauer des Backends nennt sie, EINMAL. gate:vendor-anker pinnt die Stellen, die
        // Programm-Zeile von gate:boot-stage (`--profil`) zählt die fremden Bytes der Wiederkehr.
        const be = renderer.backend;
        if (!be || typeof be.createNodeBuilder !== "function")
            this.log("DIE REIHE DER GLIEDER: r184-Backend.createNodeBuilder nicht gefunden (Vendor-Drift)", "ERROR");
        else {
            const welt = this;
            const bauerRoh = be.createNodeBuilder;
            const reiheHalten = function () {
                return this;
            };
            be.createNodeBuilder = function (object, rend) {
                const b = bauerRoh.call(this, object, rend);
                be.createNodeBuilder = bauerRoh;
                let K = Object.getPrototypeOf(b);
                while (K && !Object.prototype.hasOwnProperty.call(K, "_getBindGroup")) K = Object.getPrototypeOf(K);
                if (!K)
                    welt.log(
                        "DIE REIHE DER GLIEDER: r184-NodeBuilder._getBindGroup nicht gefunden (Vendor-Drift)",
                        "ERROR"
                    );
                else if (!K.__anazhReihe) {
                    const gruppeRoh = K._getBindGroup;
                    K._getBindGroup = function (name, bindings) {
                        for (const g of bindings)
                            if (
                                g &&
                                g.isNodeUniformsGroup === true &&
                                g.groupNode &&
                                g.groupNode.shared === true &&
                                g.uniforms.sort !== reiheHalten
                            )
                                Object.defineProperty(g.uniforms, "sort", { value: reiheHalten });
                        return gruppeRoh.call(this, name, bindings);
                    };
                    K.__anazhReihe = true;
                }
                return b;
            };
        }
        // DIE DRAW-WAHRHEIT IM INFO: r184 bucht einen Draw nur, wenn der Backend-Draw läuft — beim AUFNEHMEN
        // eines RenderBundles; der Replay (`_renderBundle`, Versions-Treffer) zieht die aufgenommenen
        // RenderObjects ohne Buchung. Die Region-Bundles tragen den ganzen statischen Bestand: HUD, Regler und
        // Flugschreiber lasen an der Mess-Wiese 148 dc, wo die GPU 1 149 Befehle ausführte (02.10.). Der
        // Replay bucht jetzt jeden aufgenommenen RenderObject wie der Backend-Draw (info.update).
        // DAS SIEGEL TRÄGT DIE MARKE DER ERST-ZEICHNUNG (`_erstWartet` (2)): versiegelte eine Aufnahme ohne einen Bürger,
        // der auf seinen Knoten-Bau wartet oder dessen Pipeline absagte, nimmt das Bündel im NÄCHSTEN Render neu auf — die
        // Marke fällt hier, gleich nach r184s Siegel (`u.version=s.version`, 6:413962, es schluckte eine Marke von mittendrin).
        // Ein Mikrotask kam zu spät: jedes Bild im selben Task (die Warm-Frames einer Aufnahme, die Proben der Wand) spielte das
        // Bündel ohne den Bürger ab und zählte keinen wartenden Draw — die Beweis-Aufnahme stand still grün (Erst-Zeichnungs-
        // Wand, Absage einer Pipeline, 30.10.: das erste Bild der Aufnahme wartete 0, sie endete nach 1 Frame ohne Wurf).
        if (!renderer.info || typeof renderer._renderBundle !== "function")
            this.log("DRAW-WAHRHEIT: r184-Renderer._renderBundle nicht gefunden (Vendor-Drift)", "ERROR");
        else if (!renderer.__anazhReplayBuchung) {
            const replayRoh = renderer._renderBundle;
            const welt = this;
            renderer._renderBundle = function (bundle, sceneRef, lightsNode) {
                const rb = this._bundles.get(bundle.bundleGroup, bundle.camera, this._currentRenderContext);
                const daten = this.backend.get(rb);
                const replay = daten.bundleGPU !== undefined && bundle.bundleGroup.version === daten.version;
                const aus = replayRoh.call(this, bundle, sceneRef, lightsNode);
                if (replay && daten.renderObjects)
                    for (const ro of daten.renderObjects) {
                        const dp = ro.getDrawParameters();
                        if (dp) this.info.update(ro.object, dp.vertexCount, dp.instanceCount);
                    }
                const E = welt._erstZeichnung;
                if (!replay && E && E.aufnehmen.delete(bundle.bundleGroup)) bundle.bundleGroup.needsUpdate = true;
                // DAS ABSPIEL OHNE BÜRGER (`_bildWartet`): ein Bündel der Welt-Szene, das ohne einen Bürger versiegelte, spielt
                // bis zu dessen Pipeline ohne ihn ab — in DIESEM Bild fehlt er wie in dem seiner Aufnahme
                if (replay && E && E.offen.size > 0 && sceneRef === welt.state.scene)
                    for (const [pipe, warten] of E.offen)
                        if (warten.has(bundle.bundleGroup) && !E.bildWartet.has(pipe))
                            E.bildWartet.set(pipe, { ro: null, fest: false });
                return aus;
            };
            renderer.__anazhReplayBuchung = true;
        }
        // DIE BUNDLE-WAHRHEIT AM CHOKEPOINT `_renderScene` (r184 gelesen, vendor/three.webgpu.min.js): jeder Render —
        // Hauptbild, jede Schatten-Kaskade, jeder Post-Pass — läuft durch ihn, auch verschachtelt (der Schatten startet
        // am ersten Licht-Empfänger MITTEN im Hauptbild).
        // (1) DER AUFNAHME-STAPEL: `_renderBundle` setzt `_currentRenderBundle` zum Aufnehmen und danach auf null, ohne
        //     Stapel; `_renderObjectDirect` verfolgt einen Draw nur, solange der Zeiger steht, und der Replay refresht nur
        //     Verfolgte. Der Schatten-Render nullte den Zeiger der Haupt-Aufnahme: gemessen 04.10. (echte GPU, Mess-
        //     Wiese) 107 von 237 aufgenommenen Draws verfolgt, der Rest behielt die Kamera seiner Aufnahme. Jeder Render
        //     sichert den Zeiger der äußeren Aufnahme und gibt ihn zurück; ein verschachtelter Render nimmt nie in sie auf.
        // (2) KEIN BUNDLE UNTER EINEM OVERRIDE-STOFF: `renderObject` richtet den geteilten Override-Stoff (Schatten:
        //     isShadowPassMaterial) je Objekt ein (alphaTest · alphaMap · Seite · Knoten des Originals); Knoten und Seite
        //     setzt es danach zurück, alphaTest · alphaMap bleiben vom zuletzt direkt gezeichneten Werfer. Der Replay
        //     refresht seine Bürger außerhalb davon — gegen diesen fremden Stoff-Zustand. Gemessen 04.10.: der Schatten-
        //     Replay warf das ausgeschnittene Laub voll (81 % gleiche Pixel gegen den direkten Pfad, Rauschboden 90 %;
        //     mit dem alphaTest eines vollen Werfers reproduzierbar 0,817 gegen 0,902), eine Neuaufnahme je Frame stellte
        //     90 % her. Ein Render mit overrideMaterial sammelt keine Bundles: `_projectObject` liest eine BundleGroup als
        //     Gruppe, solange `backend.beginBundle` fehlt. gate:vendor-anker pinnt beide Stellen und fährt den Block am
        //     Schein-Renderer, gate:kamera-treue an einer Bühne am echten WebGPU mit Schatten.
        if (typeof renderer._renderScene !== "function" || !renderer.backend)
            this.log("BUNDLE-WAHRHEIT: r184-Renderer._renderScene nicht gefunden (Vendor-Drift)", "ERROR");
        else if (!renderer.__anazhBundleWahrheit) {
            const szeneRoh = renderer._renderScene;
            const be = renderer.backend;
            // (3) DIE WELT-MATRIZEN EINMAL JE BILD (Welle K): r184 rechnet in JEDEM `_renderScene` den ganzen Szenen-
            //     Graphen neu (`scene.updateMatrixWorld()` bei matrixWorldAutoUpdate) — auch in jeder Kaskade, die mitten im
            //     Hauptbild derselben Szene startet. Gemessen 07.10. (Radeon, Mess-Wiese, echter Loop): 2,1 Graph-Gänge je
            //     gerendertem Bild (Hauptbild + Kaskaden), ~1000 Knoten je Gang. Zwischen dem Hauptbild und seinen
            //     verschachtelten Pässen bewegt sich nichts (kein Spiel-Takt läuft, kein Haken schreibt Matrizen): ein
            //     verschachtelter Render DERSELBEN Szene liest die Matrizen, die ihr äußerer Render eben rechnete.
            const offen = new Set();
            renderer._renderScene = function (scene, camera, useFrameBufferTarget) {
                const aufnahme = this._currentRenderBundle;
                const override = !!(scene && scene.overrideMaterial);
                const eigen = Object.prototype.hasOwnProperty.call(be, "beginBundle");
                const beginRoh = be.beginBundle;
                const innen = !!scene && offen.has(scene) && scene.matrixWorldAutoUpdate === true;
                this._currentRenderBundle = null;
                if (override) be.beginBundle = undefined;
                if (innen) scene.matrixWorldAutoUpdate = false;
                const aussen = !!scene && !offen.has(scene);
                if (aussen) offen.add(scene);
                try {
                    return szeneRoh.call(this, scene, camera, useFrameBufferTarget);
                } finally {
                    if (aussen) offen.delete(scene);
                    if (innen) scene.matrixWorldAutoUpdate = true;
                    this._currentRenderBundle = aufnahme;
                    if (override) {
                        if (eigen) be.beginBundle = beginRoh;
                        else delete be.beginBundle;
                    }
                }
            };
            renderer.__anazhBundleWahrheit = true;
        }
        // DIE BUNDLE-REIHENFOLGE: r184 sammelt die Bundles eines Passes und führt sie erst in finishRender aus — NACH
        // allen direkten Draws. Der Feld-Pass („letzter Draw, nur Himmel-Pixel überleben") und das Wasser liefen so
        // VOR Pflanzen, Boden und Bauten (alles Bundles): der Feld-March traced JEDES Pixel gegen einen fast leeren
        // Tiefenpuffer, das Wasser mischte sich gegen den leeren Grund und seine Ufer-Tiefe sah keinen Boden (gemessen
        // 04.10., echte GPU, Mess-Wiese). Die Bundles laufen jetzt sofort nach ihrer Aufnahme/ihrem Replay, die
        // direkten Draws danach — die Reihenfolge, die der Code behauptet. executeBundles leert den Pass-Zustand, der
        // gemerkte Zustand fällt mit (dasselbe Muster wie r184 nach dem Pass-Bruch). Array-Kameras behalten ihren Pfad.
        // Nur das WebGPU-Backend nimmt Bundles auf (der WebGL2-Rückfall liest jede BundleGroup als Gruppe).
        if (renderer.backend && renderer.backend.isWebGPUBackend) {
            if (
                typeof renderer._renderBundles !== "function" ||
                typeof renderer.backend._isRenderCameraDepthArray !== "function"
            )
                this.log("BUNDLE-REIHENFOLGE: r184-Renderer._renderBundles nicht gefunden (Vendor-Drift)", "ERROR");
            else if (!renderer.__anazhBundleReihenfolge) {
                const bundlesRoh = renderer._renderBundles;
                const welt = this;
                renderer._renderBundles = function (bundles, sceneRef, lightsNode) {
                    for (let i = 0; i < bundles.length; i++)
                        if (bundles[i].bundleGroup.userData._creatureSkin === true)
                            welt._leibBuendelStand(this, bundles[i]);
                    const aus = bundlesRoh.call(this, bundles, sceneRef, lightsNode);
                    const rc = this._currentRenderContext;
                    const d = rc ? this.backend.get(rc) : null;
                    if (d && d.renderBundles) welt._leibGanz(this, bundles, d.renderBundles);
                    if (
                        d &&
                        d.currentPass &&
                        d.renderBundles &&
                        d.renderBundles.length > 0 &&
                        !this.backend._isRenderCameraDepthArray(rc)
                    ) {
                        d.currentPass.executeBundles(d.renderBundles);
                        d.renderBundles = [];
                        d.currentSets = { attributes: {}, bindingGroups: [], pipeline: null, index: null };
                    }
                    return aus;
                };
                renderer.__anazhBundleReihenfolge = true;
            }
            // EIN SCHREIBEN JE PUFFER: r184 lädt eine Uniform-Gruppe Bereich für Bereich hoch — je geänderter Uniform ein
            // eigenes writeBuffer (bindingUtils.updateBinding). Kamera-Matrizen, Licht-Richtung und Zeit ändern sich
            // zusammen: gemessen 07.10. (Mess-Wiese, Stand) 18 Gruppen-Uploads in 170 writeBuffer je Frame. Eine Gruppe
            // mit mehreren geänderten Bereichen lädt jetzt EINEN Bereich vom ersten bis zum letzten (dazwischen liegen
            // die gültigen Werte der Gruppe); r184 leert die Bereiche nach dem Upload (`_update`).
            const be = renderer.backend;
            if (typeof be.updateBinding !== "function")
                this.log("EIN SCHREIBEN: r184-Backend.updateBinding nicht gefunden (Vendor-Drift)", "ERROR");
            else if (!be.__anazhEinSchreiben) {
                const bindungRoh = be.updateBinding;
                be.updateBinding = function (b) {
                    // DIE KNOCHEN-REIHE LÄDT NUR NACH IHRER ÄNDERUNG (`_knochenWurzelGesetz`): r184 sagt für jeden NodeUniformBuffer
                    // je Bild ja — eine Reihe mit Version lädt diese Bindung nur, wenn ihre Reihe oder deren Version wechselte
                    if (b && b.isNodeUniformBuffer === true) {
                        const a = b.buffer;
                        if (a && a.__knochenVer !== undefined) {
                            if (b.__knochenReihe === a && b.__knochenVer === a.__knochenVer) return;
                            b.__knochenReihe = a;
                            b.__knochenVer = a.__knochenVer;
                        }
                    }
                    const rs = b && b.isNodeUniformsGroup === true ? b.updateRanges : null;
                    if (rs && rs.length > 1) {
                        let a = rs[0].start,
                            z = a + rs[0].count;
                        for (let i = 1; i < rs.length; i++) {
                            if (rs[i].start < a) a = rs[i].start;
                            if (rs[i].start + rs[i].count > z) z = rs[i].start + rs[i].count;
                        }
                        rs.length = 0;
                        rs.push({ start: a, count: z - a });
                    }
                    return bindungRoh.call(this, b);
                };
                be.__anazhEinSchreiben = true;
            }
        }
        // DER SCHATTEN-STOFF JE OBJEKT: r184 setzt in `renderObject` je Objekt `alphaTest` (und Seite, Knoten) des
        // Originals auf den EINEN geteilten Schatten-Stoff; der Material-Setter zählt bei jedem Wechsel über 0 die
        // Version hoch. Ausgeschnittene Blätter und volle Stämme wechseln sich ab → die Version sprang je Objekt, jeder
        // Schatten-Bürger rechnete je Kaskade und Frame seinen ganzen Material-Schlüssel neu (getCacheKey ·
        // getMaterialCacheKey) und prüfte seine Pipeline neu (gemessen 04.10., echte GPU, Mess-Wiese, Schattenpass
        // direkt: 342 ms Schlüssel-Rechnung in 8 s, die Schatten-Pässe 1330 → 585 ms). Der Schatten-Stoff trägt jetzt je
        // Objekt die Version des Original-Materials: ein Bürger prüft seinen Schlüssel genau dann, wenn SEIN Material
        // sich änderte (auch dessen eigener alphaTest-Wechsel), der geteilte Setter zählt nichts mehr.
        if (typeof renderer.renderObject !== "function")
            this.log("SCHATTEN-STOFF: r184-Renderer.renderObject nicht gefunden (Vendor-Drift)", "ERROR");
        else if (!renderer.__anazhSchattenStoff) {
            const objektRoh = renderer.renderObject;
            const still = new WeakSet();
            renderer.renderObject = function (
                object,
                scene,
                camera,
                geometry,
                material,
                group,
                lightsNode,
                clip,
                passId
            ) {
                const sm = scene ? scene.overrideMaterial : null;
                if (sm && sm.isShadowPassMaterial === true && material && material.allowOverride === true) {
                    if (!still.has(sm)) {
                        Object.defineProperty(sm, "alphaTest", {
                            configurable: true,
                            get() {
                                return this._alphaTest;
                            },
                            set(v) {
                                this._alphaTest = v;
                            },
                        });
                        // DIE SCHATTEN-FORM JE KASKADE EINMAL (w4-b-knoten): r184 legt je Licht einen Schatten-Stoff an, jeden
                        // mit EIGENEM Grund-Knoten `vec4(0,0,0,1)` — dessen id steht im Programm-Schlüssel, und ein Werfer ohne
                        // Ausschnitt (`_wurfOhneFarbe`) wirft mit ihm: jede der drei Kaskaden baute dieselbe Form neu (headless
                        // kalt 01.11.: 14 Bauten EINES Programms, je Werfer k0 · k1 · k2). Jeder Schatten-Stoff trägt den EINEN.
                        sm.colorNode = AnazhRealm._schattenGrund();
                        still.add(sm);
                    }
                    sm.version = material.version;
                }
                return objektRoh.call(this, object, scene, camera, geometry, material, group, lightsNode, clip, passId);
            };
            renderer.__anazhSchattenStoff = true;
        }
        // DER WURF OHNE FARBE (B-K1): ein Werfer ohne Ausschnitt wirft ohne seinen Farb-Graphen (die Hülle um _getShadowNodes)
        this._wurfOhneFarbe(renderer);
        // DIE ERST-ZEICHNUNG (Welle K — die Hänger-Klasse „ein Frame trägt synchron eine schwere Arbeit"; r184 gelesen):
        // `_renderObjectDirect` baut beim ERSTEN Zeichnen eines RenderObjects synchron, was ihm fehlt — den Knoten-Graphen
        // seines Stoffs (`needsRefresh` → `getNodeBuilderState`) und die GPU-Pipeline (`updateForRender` →
        // `device.createRenderPipeline`: der GPU-Prozess übersetzt den Shader, bevor er das nächste Bild zeigt). Die Hänger-
        // Linse nannte 07.10. an der Radeon: 1,4–4,2 s Warten nach synchronen Pipelines (haupt/k0/k1 tier:baer · tier:fuchs ·
        // fimp:atlas:L2 · bauSatz · feld-pass), Knoten-Bauten 50–270 ms je Stoff, bis zu sechs in EINEM Frame (ein Tier:
        // Leib, Fell, Kopf, Kiefer). Für die WELT-Szene gilt hier: (1) jede Pipeline entsteht asynchron — ihr Deskriptor liest
        // Stoff und Ziel synchron im Pass (wie das Vendor-Kompilat), das Objekt zeichnet ab dem Frame, in dem sie steht;
        // (2) der Knoten-Bau bleibt im Pass (er liest MRT, Ziel und contextNode des Renderers, die nur dort gelten — ein
        // buildAsync liefe daneben), aber je Render-Aufruf baut höchstens EINER (weitere nur, solange der Aufruf unter
        // ERST_BAU_MS baute); jeder andere zeichnet ab dem nächsten Aufruf. Wer nicht zeichnen kann, meldet sich in der EINEN
        // Warteschlange an (`_erstWartet`), auf JEDEM Weg — Erstbau, Neubau, fremde Szene: ein Bundle, dessen Bürger so wartet,
        // nimmt neu auf, sobald die fertige Pipeline in r184s Zustand steht (der Vendor-Record droppt unfertige Draws und
        // versiegelt das Bundle; das Vendor-Versprechen hängt am Fehler-Scope und zählt nie). Das gilt der ERSTEN
        // Zeichnung eines Objekts in einem Pass (Render-Kontext · Pass-Kennung): ein Objekt, das dort schon zeichnete, baut
        // einen Neubau (ein Licht kam dazu — r184 schlüsselt das RenderObject je Lichter-Satz und verwirft den Vorgänger im
        // selben `_objects.get` —, sein Stoff wechselte die Variante) wie der Vendor im Frame: was schon zu sehen war, blinkt
        // nicht aus — nur wenn eine Erst-Zeichnung seinen neuen Schlüssel eben asynchron anlegte, wartet er auf dieselbe
        // Pipeline wie sie; der Neubau zählt mit (`neubauN`). Ein Render einer anderen Szene (die Umgebung, ein Post-Quad)
        // zeichnet wie bisher — ein Einmal-Render bliebe leer. Das ist der
        // EINE Ort der Klasse: kein Vorwärmen daneben (das r184-compileAsync baute die Knoten ohnehin synchron —
        // `_geometries.updateForRender` liest die Attribute vor `getForRenderAsync`).
        // Nodes und Pipelines legt erst init() an (dieser Eingriff läuft davor): die Nachbildung liest sie je Aufruf am
        // Renderer; ihre Vendor-Stellen pinnt gate:vendor-anker.
        this._erstZeichnungEinbau(renderer);
    }
    // DER EINBAU DER ERST-ZEICHNUNG (studio16 7.12.; Akt 698 an der 4851: „stamm/bild-kosten.js tauscht nicht heiß (geänderte Bauer
    // ohne Faden: _configureRenderer … greift r._erstZeichnung)“ — die Nachbildung von `_renderObjectDirect` ist ein Abschluss am
    // Renderer, ein Tausch ihres Texts ließ die alte stehen): EINE Methode legt sie an, ihr Faden (`_erstZeichnungFaden`) nimmt den
    // Leib des Vendors zurück und legt sie aus dem Gesetz von jetzt neu; der Stand (`_erstZeichnung`: Warteschlange, Zähler) bleibt.
    // Band: Erlang/OTP `code_change/3` — der Zustand wandert in die neue Fassung, der Prozess bleibt
    _erstZeichnungEinbau(renderer) {
        if (typeof renderer._renderObjectDirect !== "function")
            this.log("ERST-ZEICHNUNG: r184-Renderer._renderObjectDirect nicht gefunden (Vendor-Drift)", "ERROR");
        else if (!renderer.__anazhErstZeichnung) {
            const welt = this;
            const E = this._erstZeichnungStand();
            // der Vendor-Körper: auffrischen, Pipeline (asynchron mit Versprechen-Liste, sonst synchron), zeichnen, wenn sie
            // steht — sonst meldet sich der Bürger an. Auch der synchrone Weg trifft im Cache eine noch offene Pipeline (r184
            // `getForRender`: Cache-Treffer → `e.pipeline=d`, ob fertig oder nicht), wenn eine Erst-Zeichnung ihren Schlüssel
            // eben asynchron anlegte: ein Neubau wartet dann wie sie.
            // trägt das Render-Objekt noch keinen Knoten-Bau (weder eigen noch im Bau-Cache seines Schlüssels)?
            const ungebautVon = (N, ro) =>
                ro._nodeBuilderState === null &&
                N.get(ro).nodeBuilderState === undefined &&
                N.nodeBuilderCache.get(N.getForRenderCacheKey(ro)) === undefined;
            const zeichne = (rend, ro, aufnahme, asynchron, nurBauen) => {
                const N = rend._nodes,
                    P = rend._pipelines;
                E.bau = null; // das Versprechen gehört dem Bau DIESES Aufrufs (`_erstAbsageWache`)
                // wer auf seine Pipeline wartet, läuft durch keinen Knoten (`_renderObjectDirect`: wer nicht zeichnet …)
                const imBau = P.get(ro).pipeline;
                // wer in diesem Bild zeichnen will und nicht zeichnet, nennt sich der Warteschlange (`buerger`, `_bildWartet`) —
                // der Vorbau ohne Draw (`nurBauen`) will nichts zeichnen
                const buerger = nurBauen ? null : ro;
                // DIE PIPELINE IM BAU liest der Zustand des Backends (der Leib von r184 `Pipelines.isReady`), nie die Frage
                // `isReady`: der Vorbau der Bühne (huelle `vorbau`) stellt sie auf nein, damit er nichts zeichnet — hier hielt das
                // jedes Ausgabe-Dreieck der Kette, dessen Pipeline längst stand, VOR seinem `updateBefore`: der Szenen-Pass lief nie,
                // der Vorbau sah kein Werk (Studio bild, studio15 7.12.: 155 Objekte, 0 Knoten-Bauten, 0 Pipelines, danach je
                // Bild ≈ 450 verschobene Erst-Zeichnungen). Band: Epic 2023, UE 5.2 PSO-Precaching — die Pipelines des Werks
                // entstehen beim Laden, kein Draw wartet danach auf sie.
                const imBauOffen = imBau !== undefined && rend.backend.get(imBau).pipeline == null;
                if (imBauOffen && !E.abgesagt.has(imBau)) {
                    welt._erstWartet(rend.backend, imBau, aufnahme !== null ? aufnahme.bundleGroup : null, buerger);
                    return false;
                }
                const refresh = N.needsRefresh(ro);
                if (refresh) {
                    N.updateBefore(ro);
                    rend._geometries.updateForRender(ro);
                    N.updateForRender(ro);
                    rend._bindings.updateForRender(ro);
                }
                if (asynchron) {
                    // das Vendor-Versprechen einer neuen Pipeline wartet nach dem Bau noch auf popErrorScope — die Welt
                    // hält es nicht (die Bereitschaft liest `_erstWartet` am Zustand)
                    P.getForRender(ro, E.neu);
                    if (E.neu.length > 0) {
                        E.neu.length = 0;
                        E.pipeAsync++;
                    }
                } else P.updateForRender(ro);
                if (nurBauen) return false;
                if (!P.isReady(ro)) {
                    welt._erstWartet(
                        rend.backend,
                        P.get(ro).pipeline,
                        aufnahme !== null ? aufnahme.bundleGroup : null,
                        buerger
                    );
                    return false;
                }
                if (aufnahme !== null) rend.backend.get(aufnahme).renderObjects.push(ro);
                rend.backend.draw(ro, rend.info);
                if (refresh) N.updateAfter(ro);
                // TIEFE ZUERST (`_tiefeZuerst`): wer im Szenen-Pass Tiefe legte, steht im Buch des Nervs; wer dort seine Farbe
                // zeichnete, trägt die Nummer des Bilds und seinen Stoff — nur er legt im nächsten Bild Tiefe vor
                const SP = welt.state.scenePass;
                if (SP && ro.context.renderTarget === SP.renderTarget && ro.scene === welt.state.scene) {
                    const o = ro.object;
                    if (ro.material.__tiefeStoff === true) {
                        o.__tiefeVor = E.tiefeNr;
                        // bereit je LEIB, nicht je Stoff: ein geteilter Stoff (zerfall:*) trägt viele Leiber, ein neu gebauter
                        // Leib hat sein eigenes Zeichen-Objekt, das seine erste Vor-Tiefe noch nicht legte
                        o.__tiefeBereit = ro.material;
                        (E.tiefeGelegt || (E.tiefeGelegt = [])).push(o);
                    } else if (aufnahme === null) {
                        if (welt._farbeOhneTiefe(o, ro.material, E.tiefeNr || 0)) {
                            E.farbeOhneTiefe = (E.farbeOhneTiefe || 0) + 1;
                            if (E.farbeOhneTiefe === 1)
                                welt._bruchMelden(`BILD: Farbe ohne Tiefe — ein Leib zeichnete im Szenen-Pass seine Farbe, sein Stoff trägt die Vor-Tiefe, er legte sie nicht („${o.name || o.type}“, Soll 0) · Täter: stamm/bild-kosten.js (_tiefeZuerst)`); // prettier-ignore
                        }
                        o.__tiefeHaupt = E.tiefeNr || 0;
                        o.__tiefeHauptStoff = ro.material;
                        o.__tiefeHauptV = ro.material.version;
                    } else {
                        o.__tiefeHaupt = E.tiefeNr || 0;
                        o.__tiefeHauptStoff = ro.material;
                        o.__tiefeHauptV = ro.material.version;
                    }
                }
                return true;
            };
            renderer._renderObjectDirect = function (object, material, scene, camera, lightsNode, group, clip, passId) {
                const N = this._nodes;
                // TIEFE ZUERST: der erste unmittelbare Draw des Szenen-Passes (nach den Bündeln, vor jedem Stoff) legt die Tiefe
                // der undurchsichtigen Liste — einmal je Bild, nie in einer Aufnahme, nie unter einem Ersatz-Stoff
                if (
                    passId !== "tiefe" &&
                    E.tiefeBild !== this.info.frame &&
                    this._currentRenderBundle === null &&
                    scene === welt.state.scene &&
                    !scene.overrideMaterial &&
                    welt.state.scenePass &&
                    this._currentRenderContext.renderTarget === welt.state.scenePass.renderTarget
                ) {
                    E.tiefeBild = this.info.frame;
                    // die Vor-Tiefe ist eine eigene Strecke des Szenen-Passes (dirigent-regler `_gpuStreckeTiefe`, A165)
                    const strecke = welt._gpuStreckeTiefe;
                    if (strecke) strecke.call(welt, this, welt._tiefeZuerst, [this, scene, camera, lightsNode, E]);
                    else welt._tiefeZuerst(this, scene, camera, lightsNode, E);
                }
                // DER GLANZ DES PIXELS (`_glanzFilter`): jeder Stoff trägt ihn, bevor sein Render-Objekt den Bau-Schlüssel nimmt
                // (der Schatten-Stoff über sein Original)
                const urStoff = material.isShadowPassMaterial === true ? object.material : material;
                if (urStoff && urStoff._anazhGlanz === undefined && !Array.isArray(urStoff)) welt._glanzFilter(urStoff);
                const ro = this._objects.get(
                    object,
                    material,
                    scene,
                    camera,
                    lightsNode,
                    this._currentRenderContext,
                    clip,
                    passId
                );
                ro.drawRange = object.geometry.drawRange;
                ro.group = group;
                // WER NICHT ZEICHNET, ARBEITET NICHT (Gebot 7): ein Objekt ohne Instanz baut, frischt und zieht nichts, eines,
                // dessen Pipeline noch im Bau steht, läuft durch keinen Knoten (`zeichne`) — kein Zug der Szenen-Tiefe, kein
                // Schatten, keine Kopie ohne Draw (der leere Welt-March zog das Tiefen-Abbild je Frame: ziel-zensus OHNE LESER)
                // — außer im VORBAU des Stufen-Vorlaufs (`_stufenVorlaufWahl`): unter dem Ladeschirm baut eine Arena, deren Form
                // steht, ihr Programm auch in dem Pass, in den gerade keine ihrer Instanzen fällt, ohne Draw. Jede Kaskade rendert
                // in ihr eigenes Ziel (der Schlüssel trägt den Render-Kontext): der Vorlauf-Baum in 30 m fällt in keine nahe — kam
                // er im Gang näher, kompilierte sie dort kalt. Seit w4-b-knoten baut er nach dem Bild (`_vorbauWahl`).
                // DER GAST DER BEDIENUNG (spielgang.K3, `_vorbauBedienung`): was die nächste Eingabe zeigen wird (der Geist eines
                // Hotbar-Bauplans, der Leib einer Seele), baut hier vorab ohne Draw wie die Arena — nach dem Bild, unter der Frist
                // des Render-Aufrufs und nur, wenn die Eingabe ruht (`_eingabeRuht`); der Klick findet Knoten und Pipeline vor.
                // DER GAST DER ANKUNFT (w28-leben-vorbau, `__vorbauGast` "ankunft"): wessen Programm unter dem Ladeschirm bekannt ist
                // und wessen Daten erst nach dem Bild kommen (die Kamm-Krone, `_kammKroneVorbau`), baut GLEICH NACH DEM BILD — er
                // wartet auf keine ruhende Eingabe (seine Daten sind unterwegs). Vor dem Bild merkt er nur, wie jeder Vorbau: dort
                // kostete sein Bau die Ankunft (GTX 1050 kalt, ab dem Buch gemessen, je 4 ↔ 4: mit der Pipeline unter dem Ladeschirm
                // +0,7…+1,5 s — der GPU-Prozess übersetzt in EINER Schlange, jede Pipeline vor dem Bild verschiebt die, auf die es
                // wartet —, nur der Knoten-Graph als letzter Bau +0,5 s: 4 von 4 Paaren später, der Haupt-Faden ist dort belegt).
                const gastArt = object.__vorbauGast;
                // EIN GAST NIMMT KEINEN RAUM (`_gastOhneRaum`): trägt ein Bürger die Prägung, ist das ein Bruch beim Namen, und er
                // zeichnet wie jeder Bürger — die Ausnahme ist nie das Loch.
                // DER GAST DES BILDS (`__vorbauGast` "bild", `_vorbauWahl`): er baut unter dem Ladeschirm, weil das Bild auf ihn wartet
                const gast =
                    (gastArt === true || gastArt === "ankunft" || gastArt === "bild") && welt._gastOhneRaum(object);
                const vorbau = gast || ro.getDrawParameters() === null;
                // der Wurf eines Leibs im Werden baut ohne Draw (`_leibGanz`): Leib und Wurf erscheinen zusammen
                const stumm = !vorbau && material.isShadowPassMaterial === true && welt._leibWerdend(object);
                const ctx = this._currentRenderContext.id;
                const k = passId == null ? ctx : ctx + "|" + passId;
                let merk,
                    offen = false;
                const aufnahme = this._currentRenderBundle;
                if (vorbau) {
                    const arena = gast || (object.isGeometrieArena === true && object.geometry.index !== null);
                    if (!arena || scene !== welt.state.scene) return;
                    // EIN PASS, MEHRERE RENDER-OBJEKTE (z637): die Kaskaden des Schattens zeichnen in EINEN Render-Kontext (GTX 1050:
                    // drei Kameras, je ein eigener Schatten-Stoff und Bau-Schlüssel) — der Pass galt nach der ersten Kaskade als
                    // vorgebaut, die zwei anderen bauten nie: der Leib des Menschen hing mit 5 Teilen bis VORBAU_TAKTE (je Leib
                    // ~130 s, `_leibWarm` nie vor dem Deckel der Frost-Wand), und der echte Leib hätte sie im Spiel kalt gebaut. Offen
                    // ist das RENDER-OBJEKT, das nicht selbst Knoten-Bau und Pipeline trägt (`_vorbauFehlt` fragt dasselbe): es merkt
                    // seinen Pass neu vor und baut, auch wenn ein anderes seines Passes schon baute.
                    offen = !(N.get(ro).nodeBuilderState && this._pipelines.isReady(ro));
                    const wahl =
                        gastArt === true && !welt._eingabeRuht()
                            ? null
                            : AnazhRealm._vorbauWahl(
                                  E,
                                  object,
                                  k,
                                  welt._ladeTakt(),
                                  welt.state._weltbildDa,
                                  N.nodeFrame.frameId,
                                  gast,
                                  gast && gastArt === "bild",
                                  offen
                              );
                    if (wahl !== "bauen") {
                        // ein Gast im Bündel (der Leib) wartet wie ein Bürger ohne Bau: sein Bündel nimmt neu auf, bis er
                        // baute — versiegelt ohne ihn, spielte es ihn nie wieder vor
                        if (gast && aufnahme !== null) welt._erstWartet(this.backend, null, aufnahme.bundleGroup);
                        return;
                    }
                    merk = E.vorgemerkt.get(object);
                }
                if (aufnahme !== null) ro.bundle = aufnahme.bundleGroup;
                // DIE BÜHNE DER KARTE (`_karteWeltBacken`) zeichnet wie die Welt: sie wiederholt ihren Bake, bis jeder Bürger
                // zeichnete — ihre Hüllen wechseln den Stoff, darum zählt dort kein Pass, und ihre Bau-Frist gilt dem ganzen
                // Bake-Versuch (13 Render-Aufrufe), nie je Aufruf
                const B = welt._karteBuehneSatz;
                const buehne = !!B && scene === B.szene;
                // DIE BÜHNEN (Werkstatt-Vorschau, Ich-, Hof-, Feed-Bühne: `_buehneRender` → `_buehneJetzt`) zeichnen wie die
                // Welt — bis 30.10. eigene Renderer, deren erster Render jede Pipeline synchron baute (Tab: 5 054 ms ohne Bild)
                // DER PSO-VORBAU (w16-lade-atem, ankunft.K5 — der Pipeline-Precache von Unreal/Fortnite): im Takt unter dem Ladeschirm
                // entsteht auch die Pipeline eines solchen Renders asynchron (der Treiber übersetzt sie neben dem Bild, nie im
                // GPU-Prozess vor dem nächsten); bis sie steht, zeichnet er nicht und zählt `einmalOffen` — ein Einmal-Render
                // (Atmosphären-Tafel, Umgebung, Wolken- und Horizont-Karte, Welt-Licht, Rückstrahl) liest daran, dass er nicht
                // ganz ist, und zeichnet im nächsten Takt neu (`_atmoZeichne` → false). Bis hier entstanden 16 Pipelines des
                // Boots synchron (Atmosphäre ×5, PMREM ×2, Wolken, Welt-Licht, Post-Kette, Kontakt ×2, Rückstrahl; headless
                // kalt) — Radeon kalt die längste Aufgabe 1,25 s, nur auf der echten GPU.
                // Im Einmal-Render (`_einmalRender`, sein Sammler steht) gilt der Vorbau auch nach dem Bild (`_einmalVorbau`).
                // DAS GESETZ DER SCHEIBE (w27-ankunft-erstbild, ankunft.K5): auch sein KNOTEN-BAU geht in Raten unter der EINEN Frist
                // der Aufgabe (`_knotenRate` → `_bauFrist`), wie jeder Bau der Welt-Szene — bis hier baute der Einmal-Render seinen
                // Graphen am Stück neben der Frist: headless kalt (main da0e790f) hielten Umgebung (PMREM-Filter 138 ms),
                // Rückstrahl (114), Spiegel (126) und Atmosphäre (37–72) im Takt des Lade-Bilds 451 ms in 13 langen Aufgaben, die
                // längste 704 ms. Wartet sein Bau, ist der Render nicht ganz (`einmalOffen`), sein Leser zeichnet im nächsten Takt neu.
                if (scene !== welt.state.scene && !buehne && scene !== welt._buehneJetzt) {
                    if (!welt._psoVorbau() && !E.einmalSammel) {
                        if (!zeichne(this, ro, aufnahme, false)) welt._einmalVerpasstBuch(E, this, scene, material);
                    } else if (E.einmalSammel && ungebautVon(N, ro) && !welt._knotenRate(N, ro, E)) {
                        E.verschoben++;
                        E.einmalOffen++;
                    } else if (!zeichne(this, ro, aufnahme, true)) {
                        E.einmalOffen++;
                        if (E.einmalSammel && E.wartetAuf) E.einmalSammel.add(E.wartetAuf); // worauf er wartet (`_einmalRender`)
                    }
                    return;
                }
                // DIE DIÄT IST DAS GESETZ JEDES WELT-STOFFS (E1, Lehre 25): r184s Beobachter frischt jedes Knoten-Material in
                // JEDEM Render voll auf (hasNode) — die Diät war ein Opt-in an fünf Bau-Stellen, jeder andere Stoff der Welt zahlte
                // je Pass und Bild den vollen Gang über Knoten, Gruppen und Geometrie, auch ohne jede Änderung. Gemessen 17.10.
                // (Radeon, Genesis Third, Regler voll): 2,9 ms je Bild Voll-Refresh — Fern-Ring, Inseln, Arena, Plattform, Himmel,
                // Membranen, Kopf. Jetzt schreibt die Erst-Zeichnung jeden Stoff der Welt-Szene ein, bevor er baut (der Schatten-
                // Stoff trägt die Diät seines Originals); was sich bewegt, atmet oder Knochen trägt, stellt nur seine eigenen Werte (der Objekt-Gang, `_diaetObjektGang`).
                if (urStoff && urStoff._anazhDiaet !== true && !Array.isArray(urStoff))
                    welt._materialObserverDiaet(urStoff);
                const ungebaut = ungebautVon(N, ro);
                let pass = buehne ? undefined : E.gezeichnet.get(object);
                const vor = vorbau ? E.vorgebaut.get(object) : undefined;
                if (vorbau && !offen && ((pass !== undefined && pass.has(k)) || (vor !== undefined && vor.has(k))))
                    return void merk.delete(k);
                if (!vorbau && pass !== undefined && pass.has(k)) {
                    // der Neubau eines Objekts, das in diesem Pass schon zeichnete: wie der Vendor, im Frame
                    if (ungebaut) E.neubauN++;
                    zeichne(this, ro, aufnahme, false, stumm);
                    return;
                }
                let bau = -1;
                // DER BAU IN RATEN (`_knotenRate`): im laufenden Spiel nach dem Weltbild UND unter dem Ladeschirm baut kein Bild einen
                // Knoten-Graphen am Stück — wer seinen noch nicht hat, wartet wie ein verschobener; der ruhende Loop baut wie bisher.
                // UNTER DEM LADESCHIRM (w19-ankunft-takt, ankunft.K5): bis hier baute dort JEDER Render-Aufruf eines Lade-Bilds am Stück
                // bis zu seinen eigenen LADE_TAKT_MS (Hauptpass, jede Kaskade, jedes Bündel, jeder Bake-Versuch der Karte) — eine
                // Aufgabe hielt 250–480 ms Knoten-Bau (headless kalt 5fb21e29: `build` 18× ≥ 50 ms, die längste Aufgabe 737 ms;
                // Radeon ed7d3d23: 23× ≥ 50 ms vor dem ersten Bild, die längste Aufgabe 832 ms). Jetzt geht der Bau Schritt für
                // Schritt bis zur EINEN Frist der Bau-Arbeit (`_bauFrist`, unter dem Ladeschirm die der Zeichnung `_ladeFrist(true)`,
                // im Bild-Takt ihre zweite Hälfte); was wartet, macht
                // das nächste Bild fällig (`ladeSchuld`, `_ladeBildFaellig`).
                // DAS LADE-BILD IST DIE WELT: unter dem Ladeschirm baut in Raten, was das Lade-Bild zeichnet (Welt-Szene, Kaskaden,
                // Bündel, Karten-Bühne) — nie eine Bühne (`_buehneJetzt`: Ich, Hof, Feed, Werkstatt). Sie öffnet die Eingabe, ihr
                // Vorbau läuft erst nach dem Weltbild (`_vorbauBedienung`); unter dem Ladeschirm zeichnet sie eine Probe, und dort baut
                // sie wie vor w19-ankunft-takt am Stück bis LADE_TAKT_MS je Aufruf. In Raten ließ der Seelenwechsel unter dem
                // Ladeschirm die Bauten der Zwischen-Seelen offen, der zweite Durchgang baute nach (Frost-Wand S2 headless, swiftshader:
                // +13 Module / +11 Pipelines, am Stück +0 / +0; z287 2/2 rot).
                if (
                    ungebaut &&
                    ((welt._ladeTakt() && scene !== welt._buehneJetzt) || (welt.state._weltbildDa && !welt._loopRuht()))
                ) {
                    if (!welt._knotenRate(N, ro, E)) {
                        E.verschoben++;
                        if (welt._ladeTakt()) E.ladeSchuld = true;
                        welt._erstWartet(
                            this.backend,
                            null,
                            aufnahme !== null ? aufnahme.bundleGroup : null,
                            vorbau || stumm ? null : ro
                        );
                        return;
                    }
                } else if (ungebaut) {
                    const aufruf = buehne ? B.versuch : this.info.calls;
                    if (E.aufruf !== aufruf) {
                        E.aufruf = aufruf;
                        E.aufrufMs = 0;
                        // unter dem Ladeschirm (nur noch eine Bühne, oben) baut ein Aufruf bis zur Frist des Lade-Frames
                        E.deckel = welt._ladeTakt() ? AnazhRealm.LADE_TAKT_MS : AnazhRealm.ERST_BAU_MS;
                    } else if (E.aufrufMs >= E.deckel) {
                        E.verschoben++;
                        welt._erstWartet(
                            this.backend,
                            null,
                            aufnahme !== null ? aufnahme.bundleGroup : null,
                            vorbau || stumm ? null : ro
                        );
                        return;
                    }
                    bau = performance.now();
                }
                const gezeichnet = zeichne(this, ro, aufnahme, true, vorbau || stumm);
                if (bau >= 0) {
                    const ms = performance.now() - bau;
                    E.aufrufMs += ms;
                    E.bauN++;
                    E.bauMs += ms;
                }
                if (vorbau) {
                    if (vor === undefined) E.vorgebaut.set(object, new Set([k]));
                    else vor.add(k);
                    merk.delete(k);
                    if (bau >= 0) E.vorbauBild = N.nodeFrame.frameId; // nur ein Knoten-Bau nimmt den Platz des Bilds
                } else if (gezeichnet && !buehne) {
                    if (pass === undefined) E.gezeichnet.set(object, (pass = new Set()));
                    pass.add(k);
                }
            };
            renderer.__anazhErstZeichnung = true;
            this._einmalTorLegen(renderer);
        }
    }
    // DAS EINMAL-TOR AM RENDERER (studio18 7.12.): wer an diesem Renderer eine Tafel EINMAL zeichnet, ohne den Wirt zu kennen (welt-licht
    // `buehne`, das Licht der Bühne), fragt hier, ob jeder ihrer Draws zeichnete (`_einmalRender`, gezählt von der Erst-Zeichnung) — bis
    // hier zeichnete das Licht nach einem heißen Tausch seine Tafeln an Pipelines im Bau vorbei und hielt sie für gemalt (Studio bild
    // Zug 328: das Bündel vor Schwarz). Es legt sich mit der Erst-Zeichnung (ihr Faden `_erstZeichnungFaden`)
    _einmalTorLegen(renderer) {
        renderer.__anazhEinmal = (schluessel, fn) => this._einmalRender(schluessel, fn);
    }
    // … ihr Faden (`STAMM_FAEDEN._configureRenderer`): die Nachbildung am Renderer der Welt fällt, die neue liest denselben Stand
    _erstZeichnungFaden() {
        const R = this.state.renderer;
        if (!R || !R.__anazhErstZeichnung) return "keine Erst-Zeichnung an diesem Wirt";
        delete R._renderObjectDirect; // der Leib von r184 (Prototyp) steht wieder
        R.__anazhErstZeichnung = false;
        this._erstZeichnungEinbau(R);
        return "die Erst-Zeichnung des Renderers zeichnet nach dem Gesetz von jetzt (Stand und Warteschlange bleiben)";
    }
    // DER STAND DER ERST-ZEICHNUNG (der EINE Ort in `_configureRenderer`): je Render-Aufruf die Bau-Zeit, die Zähler für
    // Flugschreiber und Hänger-Linse (Knoten-Bauten · verschobene Erst-Zeichnungen · asynchrone Pipelines · bereit
    // gewordene) und je offener Pipeline die Bundles, die ohne ihren Bürger versiegelt wurden.
    // TIEFE ZUERST (A144, same.entfaltung.schirm — Gebot 7: ein Pixel rechnet seinen Stoff EINMAL, für das Vorderste): bevor der
    // Szenen-Pass seinen ersten undurchsichtigen Stoff zeichnet, legt er die Tiefe der undurchsichtigen Liste mit einem Stoff ohne
    // Farbe (dieselbe Lage `positionNode`, dieselbe Blende und Maske `colorNode`/`alphaTest`, um 4 Tiefen-Stufen zurück) — danach
    // verwirft der Tiefen-Test (Hi-Z) jedes verdeckte Fragment, bevor sein Stoff rechnet. Die Stoffe verwerfen per alphaTest
    // (die Stufen-Blende, Lehre 26): ohne Vor-Tiefe zahlte jede Schicht ihren vollen Stoff.
    // Burns, Hunt 2013, JCGT 2(2) „The Visibility Buffer“: Schattierung je Pixel einmal · Arm 2024 (Immortalis-G925): Vor-Tiefe −6,5 % GPU-Zyklen
    _tiefeZuerst(rend, scene, camera, lightsNode, E) {
        const nr = (E.tiefeNr = (E.tiefeNr || 0) + 1);
        // DER NERV DES LOCHS: wer im letzten Bild Tiefe legte, zeichnete im selben Pass seine Farbe (`__tiefeHaupt` = das Bild) —
        // sonst stand dort Tiefe ohne Farbe, ein Loch bis zum Himmel (Soll 0 Leiber)
        const vor = E.tiefeGelegt || (E.tiefeGelegt = []);
        let loch = null;
        let n = 0;
        for (const o of vor)
            if (o.__tiefeHaupt !== nr - 1) {
                n++;
                if (loch === null) loch = o;
            }
        E.tiefeLoch = n;
        if (loch !== null)
            this._bruchMelden(`BILD: Tiefe ohne Farbe — ein Leib legte im Szenen-Pass seine Vor-Tiefe und zeichnete seine Farbe nicht (zuerst „${loch.name || loch.type}“, Soll 0) · Täter: stamm/bild-kosten.js (_tiefeZuerst)`); // prettier-ignore
        vor.length = 0;
        const SP = this.state.scenePass;
        const mrtKeys = SP.getMRT() ? Object.keys(SP.getMRT().outputNodes).join(",") : "";
        const liste = rend._renderLists.get(scene, camera);
        const spaet = E.tiefeSpaet || (E.tiefeSpaet = []);
        spaet.length = 0;
        let k = 0;
        for (const it of liste.opaque) {
            const o = it.object;
            const m = it.material;
            // nur wer im letzten Bild mit DIESEM Stoff seine Farbe zeichnete (kein Loch, wenn sein Bau noch wartet), ohne eigenen
            // Haken vor dem Draw (der Vor-Pass ruft ihn nicht), ohne Knochen und Morph (dieselbe Lage ohne ihre Knoten)
            if (o.__tiefeHaupt !== nr - 1 || o.__tiefeHauptStoff !== m || o.__tiefeHauptV !== m.version) continue;
            if (!this._tiefeLeibFrei(o)) continue;
            const t = this._tiefeStoff(m, mrtKeys);
            if (t === null) continue;
            // der späte Zug der Sicht legt seine Tiefe erst, wenn sein Auftrag gegen die Pyramide dieses Bilds steht
            if (o.userData.sichtZug === "spaet") spaet.push(it, t);
            else rend._renderObjectDirect(o, t, scene, camera, lightsNode, it.group, it.clippingContext, "tiefe");
            k++;
        }
        // EINE TIEFE JE BILD: die eben gelegte Tiefe ist die Quelle der Pyramide dieses Bilds (der Bruch der Sicht,
        // stamm/bild-tiefe.js `_sichtVorTiefe`) — danach legt der späte Zug seine Tiefe, seine Farbe fällt wie die des frühen
        // auf die Tiefe, die vor ihr lag. Greene, Kass, Miller 1993: die Pyramide aus der Tiefe der schon gezeichneten Verdecker
        if (this._sichtVorTiefe(rend, scene, camera)) E.tiefePyramide = (E.tiefePyramide || 0) + 1;
        for (let i = 0; i < spaet.length; i += 2) {
            const it = spaet[i];
            rend._renderObjectDirect(it.object, spaet[i + 1], scene, camera, lightsNode, it.group, it.clippingContext, "tiefe"); // prettier-ignore
        }
        spaet.length = 0;
        // Die Aufnahmen (r184 spielt die Bündel am Ende des Passes ab) legen KEINE Vor-Tiefe: ihre Arenen (Laub, Karten im
        // Alpha-Test, Wind in der Lage) zahlen Lage und Alpha im Vor-Durchgang ein zweites Mal — gemessen OMEN Skala 0,75, Paar im
        // selben Bild: szene 23,83 → 23,89 ms, mit Farbe ohne Tiefenschreiben 24,3 → 24,9 ms (MJP 2021: discard + Tiefe schreiben
        // hält Early-Z aus; der Vor-Durchgang lohnt erst, wo die Farbe teurer ist als Lage + Alpha)
        E.tiefeLeiber = k;
        E.tiefeFarbeOhne = E.farbeOhneTiefe || 0;
        E.farbeOhneTiefe = 0;
    }
    // ein Leib, dessen Lage der Vor-Durchgang zeichnen kann: ein Mesh ohne Knochen, ohne Morph der Lage, ohne eigenen Haken vor
    // dem Draw (der Vor-Durchgang ruft ihn nicht)
    _tiefeLeibFrei(o) {
        if (
            o.isMesh !== true ||
            o.isSkinnedMesh === true ||
            o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender
        )
            return false;
        const g = o.geometry;
        return !(g && g.morphAttributes && g.morphAttributes.position);
    }
    // DER NERV DER FEHLENDEN TIEFE (Gegenstück zum Loch): ein Leib, der im letzten Bild mit DIESEM Stoff zeichnete, der selbst
    // mit dem Tiefen-Stoff dieses Stoffs seine Vor-Tiefe schon einmal legte, zeichnet jetzt seine Farbe, ohne dass der Vor-Durchgang dieses Bilds seine Tiefe legte —
    // ein Zug ohne Vor-Tiefe zahlt seinen Stoff je Schicht (Soll 0; reine Prüfung auf Werten, die der Draw ohnehin trägt)
    _farbeOhneTiefe(o, m, nr) {
        if (
            o.__tiefeVor === nr ||
            o.__tiefeHaupt !== nr - 1 ||
            o.__tiefeHauptStoff !== m ||
            o.__tiefeHauptV !== m.version
        )
            return false;
        const W = this._tiefeStoffe;
        const e = W ? W.get(m) : undefined;
        return !!(e && e.t && o.__tiefeBereit === e.t && e.v === m.version && this._tiefeLeibFrei(o));
    }
    // der Stoff der Vor-Tiefe zu einem Stoff (je Stoff einer, neu gefasst, wenn sein Original sich ändert); null, wo er nicht
    // dieselbe Fläche zeichnet (eigene Knoten der Ecke/des Fragments, durchsichtig, ohne Tiefe, anderer Tiefen-Test)
    _tiefeStoff(m, mrtKeys) {
        const W = this._tiefeStoffe || (this._tiefeStoffe = new WeakMap());
        let e = W.get(m);
        if (e !== undefined && e.v === m.version && e.mrt === mrtKeys) return e.t;
        if (e === undefined) W.set(m, (e = { v: -1, mrt: "", t: null }));
        e.v = m.version;
        e.mrt = mrtKeys;
        const ART =
            this._tiefeArten ||
            (this._tiefeArten = new Set(
                [
                    THREE.MeshStandardNodeMaterial,
                    THREE.MeshPhysicalNodeMaterial,
                    THREE.MeshBasicNodeMaterial,
                    THREE.MeshLambertNodeMaterial,
                    THREE.MeshPhongNodeMaterial,
                ].filter(Boolean)
            ));
        const frei =
            !Array.isArray(m) &&
            ART.has(m.constructor) &&
            m.transparent !== true &&
            m.depthWrite === true &&
            m.depthTest === true &&
            m.colorWrite === true &&
            m.depthFunc === THREE.LessEqualDepth &&
            m.wireframe !== true &&
            m.stencilWrite !== true &&
            m.alphaToCoverage !== true &&
            m.vertexNode == null &&
            m.fragmentNode == null &&
            m.depthNode == null &&
            m.outputNode == null &&
            m.geometryNode == null &&
            m.contextNode == null &&
            m.displacementMap == null;
        if (!frei) {
            if (e.t) e.t.dispose();
            e.t = null;
            return null;
        }
        const TSL = THREE.TSL;
        const t = e.t || (e.t = new THREE.MeshBasicNodeMaterial());
        t.name = "tiefe:" + (m.name || m.type);
        t.__tiefeStoff = true;
        t._anazhGlanz = false;
        t.allowOverride = false;
        t.lights = false;
        t.fog = false;
        t.colorWrite = false;
        t.depthWrite = true;
        t.depthTest = true;
        t.colorNode = m.colorNode;
        if (m.color) t.color.copy(m.color);
        t.map = m.map || null;
        t.opacity = m.opacity;
        t.opacityNode = m.opacityNode;
        t.alphaMap = m.alphaMap || null;
        t.alphaTest = m.alphaTest;
        t.alphaTestNode = m.alphaTestNode;
        t.maskNode = m.maskNode;
        t.positionNode = m.positionNode;
        t.vertexColors = m.vertexColors;
        t.side = m.side;
        t.clippingPlanes = m.clippingPlanes;
        t.clipIntersection = m.clipIntersection;
        // um 4 Stufen (und eine Neigung) zurück: der Stoff besteht danach LessEqual an seiner eigenen Tiefe
        t.polygonOffset = true;
        t.polygonOffsetFactor = (m.polygonOffset ? m.polygonOffsetFactor : 0) + 1;
        t.polygonOffsetUnits = (m.polygonOffset ? m.polygonOffsetUnits : 0) + 4;
        // die Ziele des Szenen-Passes trägt er mit Null (keine Bewegung, kein Glanz — die Farbe schreibt er ohnehin nicht)
        const NULL = { output: () => TSL.vec4(0), glanz: () => TSL.float(0), bewegung: () => TSL.vec2(0) };
        const z = {};
        for (const key of mrtKeys ? mrtKeys.split(",") : []) if (NULL[key]) z[key] = NULL[key]();
        t.mrtNode = Object.keys(z).length ? TSL.mrt(z) : null;
        t.needsUpdate = true;
        return t;
    }
    _erstZeichnungStand() {
        if (!this._erstZeichnung)
            this._erstZeichnung = {
                aufruf: -1,
                aufrufMs: 0,
                deckel: AnazhRealm.ERST_BAU_MS, // die Bau-Zeit je Render-Aufruf am Stück (eine Bühne unter dem Ladeschirm: LADE_TAKT_MS)
                ladeSchuld: false, // unter dem Ladeschirm wartete ein Bau auf die nächste Aufgabe — das nächste Bild ist fällig
                ladeGuthaben: 0, // so lange hielt die GPU-Leine das Bild der offenen Schuld: so lange baut das fällige (`_knotenRate`)
                bauN: 0, // die Knoten-Bauten der Erst-Zeichnung und ihre Zeit — am Stück wie in Raten (`_knotenRate`), EIN Zähler
                bauMs: 0,
                verschoben: 0,
                einmalOffen: 0, // Renders außerhalb der Welt-Szene, deren Pipeline unter dem Ladeschirm noch im Bau stand (PSO-Vorbau)
                einmalVerpasst: 0, // Draws außerhalb des Vorbaus vorbei an einer Pipeline im Bau (Ψ_ms 0 in 6/6 Starts, w28-tafel-ganz)
                imFlug: new Map(), // Bau-Schlüssel → der laufende Bau in Raten (`_knotenRate`): EINER je Schlüssel
                pipeAsync: 0,
                bereitN: 0,
                absagenN: 0,
                wartetN: 0, // Draws, die nicht zeichnen konnten (ihre Pipeline stand nicht) — der Zähler jedes Backends
                wartetAuf: null, // die Pipeline des letzten wartenden Draws (die Beweis-Aufnahme nennt sie)
                neubauN: 0,
                leibHalbN: 0, // Aufnahmen eines Leib-Bündels, die nicht jedes Teil trugen — nicht abgespielt (`_leibGanz`)
                leibWerden: 0, // Leiber am Auge der Welt im Werden, im letzten Bild (`_leibGanz`)
                leibBild: -1, // das Bild der Vortritts-Frist werdender Leiber und ihr Ende (`_leibVortritt`)
                leibBis: 0,
                neu: [],
                bau: null, // { p, label } — das Geräte-Versprechen des eben angelegten Baus
                bereichFrisch: false, // r184 öffnete in DIESEM Zug den Fehler-Bereich eines Pipeline-Baus (`_erstAbsageWache`)
                bereichFaellig: [], // die Urteile geschlossener Bereiche, deren Bau sich eben entschied: r184s nächster `popErrorScope` holt sie ab
                bereichN: 0, // so viele Bereiche schloss der Abgriff im Zug ihres Baus
                offen: new Map(),
                namen: new WeakMap(), // Pipeline → ihr Label `renderPipeline_<Stoff>_<id>`
                abgesagt: new WeakSet(),
                aufnehmen: new WeakSet(), // Bundles, versiegelt ohne einen Bürger — ihr Siegel setzt die Marke (`_renderBundle`)
                gezeichnet: new WeakMap(), // Objekt → die Pässe (Render-Kontext|Pass-Kennung), in denen es schon zeichnete
                vorgebaut: new WeakMap(), // Arena → die Pässe, in denen der Vorbau ihr Programm ohne Draw baute
                vorgemerkt: new WeakMap(), // Arena → die Pässe ohne Draw unter dem Ladeschirm: ihr Vorbau folgt nach dem Bild
                bildWartet: new Map(), // Pipeline bzw. Stoff → der Bürger der Welt-Szene, der in DIESEM Bild nicht zeichnete (`_bildWartet`)
                vorbauBild: -1, // das Bild (nodeFrame.frameId) des letzten Vorbaus nach dem Bild — höchstens einer je Bild
            };
        return this._erstZeichnung;
    }
    // DER VORBAU NACH DEM BILD (w4-b-knoten): ein Bau ohne Draw (die Arena im Pass, in den keine ihrer Instanzen fällt) steht
    // nicht im ersten Bild — unter dem Ladeschirm merkt die Erst-Zeichnung seinen Pass vor („merken"), nach dem Bild baut der
    // vorgemerkte („bauen"), höchstens EINER je Bild (jeder Pass ist ein Render-Aufruf mit eigenem Deckel); sonst null. Headless
    // kalt 01.11.: der Vorbau einer Laub-Arena hielt 169 ms Haupt-Faden vor dem Bild. Der Rufer: `_renderObjectDirect` oben.
    // DER GAST DES BILDS (`vorBild`, w28-programm-vor-bild): ein Bürger des ERSTEN Bilds, dessen Daten spät kommen (der Fern-Ring
    // bis zu seinem ersten Höhen-Refresh), baut schon unter dem Ladeschirm — das Bild wartet auf sein Programm, also kostet sein
    // früher Bau die Ankunft nichts (anders als der Gast der Ankunft, auf den kein Bild wartet): GTX 1050 kalt, main 9b3750ba,
    // 3 von 3 Boots waren die zwei Stoffe des Rings die LETZTEN Pipelines vor dem Bild (bestellt 18,6–20,4 s, 2,2–2,8 s
    // Übersetzung, das Weltbild 0,2–0,6 s danach), die Schlange des GPU-Prozesses stand davor 0,5–2,3 s leer.
    // `offen`: das Render-Objekt trägt nicht selbst Knoten-Bau und Pipeline — es merkt seinen Pass neu vor, auch wenn ein anderes
    // desselben Passes (eine Kaskade im selben Render-Kontext) schon baute.
    static _vorbauWahl(E, arena, pass, lade, bild, frame, gast = false, vorBild = false, offen = false) {
        let merk = E.vorgemerkt.get(arena);
        if (lade && !vorBild) return (merk ? merk.add(pass) : E.vorgemerkt.set(arena, new Set([pass])), "merken");
        // ein Gast merkt jeden Pass selbst vor, in dem er noch nicht baute (der der Bedienung kam nach dem Ladeschirm, der der
        // Ankunft hing schon davor und merkte dort wie jeder Vorbau), und baut wie jede Erst-Zeichnung unter der Frist des
        // Render-Aufrufs (`ERST_BAU_MS`) — der Schutz des Gasts der Bedienung ist die ruhende Eingabe
        const darf = bild || (lade && vorBild);
        const vor = darf ? E.vorgebaut.get(arena) : undefined;
        const schon = !!vor && vor.has(pass);
        // ein Gast merkt jeden Pass, in dem er nicht baute; jeder Vorbau das Render-Objekt eines gebauten Passes, das selbst
        // nicht steht (die zweite und dritte Kaskade)
        if (darf && (gast ? offen || !schon : offen && schon)) {
            if (!merk) E.vorgemerkt.set(arena, (merk = new Set()));
            merk.add(pass);
        }
        return darf && merk && merk.has(pass) && (gast || E.vorbauBild !== frame) ? "bauen" : null;
    }
    // DER KNOTEN-BAU IN RATEN (profiband.K2): r184 baut den Knoten-Graphen eines Render-Objekts am Stück (`NodeBuilder.build`:
    // prebuild, je Stufe setup · analyze · generate jede Shader-Stufe fragment · vertex · compute, buildCode) — 60–100 ms je
    // Stoff (Radeon, Genesis Ego im Stand: das Vorwärmen der Leiber, 11 Bauten Σ 825 ms, je Bild einer, Belegung p95 113,6 ms).
    // Hier geht derselbe Gang Schritt für Schritt (eine Shader-Stufe einer Stufe) im Pass des Render-Objekts — der Bau liest MRT,
    // Ziel und contextNode des Renderers, die nur dort gelten (darum nie buildAsync daneben) —, bis zur EINEN Frist der Bau-Arbeit
    // (`_bauFrist`), auch IM Schritt: zwischen zwei Fluss-Knoten einer Shader-Stufe fragt er sie (der erste Knoten immer; `R.k` ist
    // der nächste, der Vendor setzt je Knoten nur Bau- und Shader-Stufe — headless Erst-Boot: eine Stufe trug bis 90 ms am Stück);
    // der fertige Bau tritt wie im Vendor in den Bau-Cache, ein Zwilling gleichen
    // Schlüssels übernimmt ihn, ein werfender Schritt meldet sich laut und der Vendor baut am Stück. true = der Bau steht.
    // EIN BAU JE SCHLÜSSEL IM FLUG (w4-knoten-wurzel): der laufende Bau eines Schlüssels steht in `E.imFlug`, jedes Render-Objekt
    // desselben Schlüssels geht DENSELBEN Bau weiter — bis hier legte jedes, das im selben Bild kam, seinen eigenen an (die Teile
    // eines Geists, die Kaskaden eines Satzes: Radeon kalt V18.546.159 im Vorbau 48 Zwillings-Bauten, bis neun je Schlüssel).
    _knotenRate(N, ro, E) {
        const d = N.get(ro);
        // DIE FRIST IST DIE EINE DER BAU-ARBEIT (`_bauFrist`, w19-gang-hitch): im Spiel geteilt mit jedem Bauer des Takts (Strom,
        // Planer, Pflanzung, Hüllen, Karte …), unter dem Ladeschirm die der Zeichnung (`_ladeFrist(true)`: die ganze Frist des
        // Lade-Frames samt dem Guthaben der gehaltenen Leine). Bis hier trug der Bau in Raten eine zweite Uhr daneben (`rateFrist`:
        // ERST_BAU_MS ab seinem ersten Schritt, unter dem Ladeschirm das Guthaben).
        // DIE BAU-ZEIT FOLGT DER WANDUHR, NIE DER BILDRATE (w19-ankunft-takt; das Zeit-Budget je Bild der Precache-Lader, Unreals
        // PSO-Precache `BatchTime`, hier wie der Ingest mit `INGEST_RATE_PER_S`): hielt die GPU-Leine das fällige Bild, während die
        // Schuld der Erst-Zeichnung offen war (`ladeGuthaben`, `_ladeBildFaellig`), baut es ab seinem ersten Schritt die gehaltene
        // Zeit, höchstens die Frist EINES Lade-Frames (LADE_TAKT_MS — keine Aufgabe trägt mehr Bau als der Lade-Frame); ohne
        // gespannte Leine bleibt es der Rest der EINEN Frist. Bis hier baute es nur diesen Rest, den die Leser des Takts oft schon
        // verbraucht hatten (bis −127 ms), und das Bild kam nur bei freier Leine: swiftshader, 4 Kerne, CPU ×4 — 11 Lade-Bilder in
        // 15 s, 7 Knoten-Bauten bis zur Messung (main am Stück 27); Boden-Satz und 9 Geometrie-Arenen zeichneten nie, ihre Puffer
        // (Teil-Uploads je 14–118 KB, ~5,5 MB) luden nie hoch: die Erst-Zeichnungs-Wand Teil 1 zählte 0,7 statt > 1 MB (CI z287:
        // 0,2 · 0,2 · 0,7 MB, main 4,8 MB).
        const t0 = performance.now();
        // DER LEIB AM AUGE HAT VORTRITT (`_leibGanz`, Buch Tier): ein Leib, dessen Aufnahme nicht ganz ist, zeichnet nicht — sein
        // Bau ist, was das Bild fehlt. Nach der Frist ging er wie jeder Knoten-Bau EINEN Knoten je Bild im Pflicht-Stück (GTX 1050
        // am Bären, Frist stets verbraucht: 3 Knoten-Bauten in 10 s, der Bär kalt Minuten ohne Haut und Haar); jetzt baut jedes
        // seiner Teile im Bild bis zur gemeinsamen Vortritts-Frist dieses Bilds (ERST_BAU_MS ab dem ersten Ruf, `_leibVortritt`) —
        // an den Schirm gebunden: nur solange ein Leib im Bild wird.
        const leib = this._leibWerdend(ro.object) ? this._leibVortritt(t0, N.nodeFrame.frameId) : 0;
        const frist = Math.max(this._bauFrist("knoten", true), leib);
        // SEIN PFLICHT-STÜCK (w19-gang-hitch): der erste Ruf des Takts baut einen Schritt auch nach der Frist, jeder weitere wartet.
        // IM SPIEL IST ES DAS EINE DES TAKTS (w28-takt-frist, `_bauStueck`): ging nach der Frist schon ein Bauer des Planers seines,
        // wartet der Knoten-Bau und wird hungriger (bis hier ging er seines NEBEN jedem: Radeon, Wiese im Gang, 9,0 ms ab p95).
        if (!leib && !this._bauStueck("knoten", t0 >= frist)) return false;
        const key = N.getForRenderCacheKey(ro);
        let s = N.nodeBuilderCache.get(key);
        // DER BAUER GILT NUR FÜR DEN STAND, DEN ER ANLEGTE (schwarz1 8.12.): ein Bau in Raten geht über Bilder, sein Bauer hält Stoff
        // und Geometrie seines ersten Schritts — legte er ab, was ein anderer Stand baute, lag es unter dem Schlüssel von jetzt für
        // immer im Cache (eine Arena trägt count 1, ihr Eintrag fällt nie). Gemessen 4496, Markt mittags: die Bewohner kalt 86 997
        // Zeichen und 9 Attribute, nach den heißen Tauschen der Nacht 8 435 Zeichen, 2 Attribute, Farbe 0, kein Licht, kein Gang —
        // Bewohner-Luma 1,94. Ein Bauer, dessen Stand (`_bauStand`) nicht der des Render-Objekts ist, fällt und baut neu.
        const stand = AnazhRealm._bauStand(ro.material, ro.geometry);
        // ein Bau, den ein Zwilling vollendete, dessen Eintrag mit seinem letzten Leser fiel (`usedTimes`), tritt wieder ein — nur im
        // Stand, für den er gebaut wurde
        if (s === undefined && d.rate && d.rate.s && d.rate.stand === stand)
            N.nodeBuilderCache.set(key, (s = d.rate.s));
        const bild = N.nodeFrame.frameId;
        try {
            let R = null;
            if (s !== undefined) E.imFlug.delete(key);
            else {
                R = d.rate || E.imFlug.get(key) || null;
                if (R && R.stand !== stand) {
                    if (E.imFlug.get(key) === R) E.imFlug.delete(key);
                    [d.rate, R] = [undefined, null];
                    E.bauVerworfen = (E.bauVerworfen | 0) + 1;
                }
                if (!R) {
                    this._knotenFlugRaeumen(E, bild);
                    const b = N._createNodeBuilder(ro, ro.material);
                    R = { b, i: -1, k: 0, bild, s: null, ms: 0, stand: AnazhRealm._bauStand(b.material, b.geometry) };
                    E.imFlug.set(key, R);
                }
            }
            if (R) [d.rate, R.bild] = [R, bild];
            const b = R && R.b;
            let arbeit = !!R && R.i < 0 && (b.prebuild(), (R.i = 0), true);
            // DER GANG GEHT BIS ZUR FRIST, NIE EINEN SCHRITT JE AUFRUF (w19-ankunft-takt): bis hier kehrte jeder Aufruf nach EINER
            // Shader-Stufe zurück — ein Bau brauchte mindestens zehn Bilder, gleich wie viel Frist blieb, und unter dem Ladeschirm
            // kommt das Bild nur bei freier GPU-Leine (swiftshader, CPU ×4: je Aufgabe ein Schritt je Objekt, bis zu 13 Bauten zugleich
            // im Flug, kaum einer fertig; 2 Kerne, CPU ×6 mit Guthaben, ohne diesen Gang: 6 Knoten-Bauten, 0,9 MB). Der erste Schritt
            // geht immer (nie verhungert); jeder weitere, solange die EINE Frist trägt (`_bauFrist`), ein Schritt darüber endet wie
            // bisher. Ein begonnener Schritt geht mindestens EINEN Knoten: der Gang der Position (`flowNodeFromShaderStage`) steht am
            // Anfang der Stufe (`R.k` 0) — ein Schritt ohne Knoten ginge ihn beim nächsten Ruf ein zweites Mal.
            const ueber = () => performance.now() >= frist;
            for (const [STUFE, SHADER] = AnazhRealm.KNOTEN_GANG; R && R.i < 9 && !(arbeit && ueber());) {
                const stufe = STUFE[(R.i / 3) | 0];
                const shader = SHADER[R.i % 3];
                b.setBuildStage(stufe);
                if (R.k === 0 && R.i % 3 === 0 && b.context.position && b.context.position.isNode)
                    b.flowNodeFromShaderStage("vertex", b.context.position);
                b.setShaderStage(shader);
                // eine leere Shader-Stufe geht im selben Schritt mit; die volle bis zur Frist, je Knoten gefragt
                const [F, k0] = [b.flowNodes[shader], R.k];
                for (; R.k < F.length && (R.k === k0 || !ueber()); R.k++) {
                    if (stufe === "generate") b.flowNode(F[R.k]);
                    else F[R.k].build(b);
                    arbeit = true;
                }
                if (R.k >= F.length) [R.i, R.k] = [R.i + 1, 0];
            }
            if (arbeit && ueber()) return ((R.ms += performance.now() - t0), false);
            if (R) {
                b.setBuildStage(null);
                b.setShaderStage(null);
                b.buildCode();
                b.buildUpdateNodes();
                N.nodeBuilderCache.set(key, (s = R.s = N._createNodeBuilderState(b)));
                E.imFlug.delete(key);
                // DER FERTIGE BAU ZÄHLT AM EINEN ZÄHLER der Erst-Zeichnung (`bauN`, `bauMs` = Σ seiner Schritte), wie ein Bau am
                // Stück: bis hier zählte der Bau in Raten nur in einem eigenen Paar (`rateN`/`rateMs`, ohne Leser) — seit der Bau
                // unter dem Ladeschirm in Raten geht (w19-ankunft-takt), las der Flugschreiber (`erstBauN`) und die Erst-Zeichnungs-
                // Wand (Konsum im Boot) 0 Knoten-Bauten bei 714 verschobenen (swiftshader, Teil 1)
                E.bauN++;
                E.bauMs += R.ms + performance.now() - t0;
            }
        } catch (e) {
            d.rate = undefined;
            E.imFlug.delete(key);
            this._bruchMelden(`KNOTEN-RATE: ein Schritt warf (${(e && e.message) || e}) — der Vendor baut am Stück`, e);
            return (N.getForRender(ro), true);
        }
        [d.rate, d.nodeBuilderState] = [undefined, s];
        s.usedTimes++;
        return true;
    }
    // DER STAND EINES BAUS: was das Programm liest — der Programm-Schlüssel des Stoffs (r184 `customProgramCacheKey`: jeder Knoten
    // seines Graphen) und die Namen der Attribute der Geometrie (r184 `AttributeNode` ohne Attribut baut eine Konstante 0). Der
    // Schatten-Stoff trägt je Werfer fremde Knoten (`_getShadowNodes`): sein Stand ist nur die Geometrie.
    static _bauStand(m, g) {
        const a = g && g.attributes ? Object.keys(g.attributes).sort().join(",") : "";
        if (!m || m.isShadowPassMaterial === true || typeof m.customProgramCacheKey !== "function") return a;
        return m.customProgramCacheKey() + "#" + a;
    }
    // DER FLUG FOLGT DEM BLICK (heap-register 2): ein Bau in Raten, den seit KNOTEN_FLUG_BILDER kein Leser weiterging (sein
    // Objekt fiel im Bau — der Spieler ging), verlässt den Flug; sein Knoten-Bauer hielt das Render-Objekt samt Geometrie und
    // Stoff. Bis heap-register 2 räumte erst der 32. Flug, und nur beim nächsten neuen: Radeon, die Runde an stadt-voll
    // (`werkbank runde --nur stadt`), `_erstZeichnung.imFlug` 0 → 7,4 → 16,5 MB je Runde. Die Räumung geht bei jedem neuen
    // Flug (`_knotenRate`) und im Kehraus (`_gpuKehraus`: steht das Bild still, legt kein Bau einen Flug an). `bild`: r184
    // `nodeFrame.frameId`.
    _knotenFlugRaeumen(E, bild) {
        if (!E || !E.imFlug.size) return;
        for (const [k, x] of E.imFlug) if (bild - x.bild > AnazhRealm.KNOTEN_FLUG_BILDER) E.imFlug.delete(k);
    }
    // Der EINE Grund-Knoten jedes Schatten-Stoffs (r184 `vec4(0,0,0,1)`, je Licht neu gebaut) — `renderObject` oben
    static _schattenGrund() {
        return AnazhRealm.__schattenGrund || (AnazhRealm.__schattenGrund = THREE.TSL.vec4(0, 0, 0, 1));
    }
    // DER BAU-SCHLÜSSEL AUS DEM STOFF-GESETZ (w4-b-knoten): r184 schlüsselt den Knoten-Bau (`Nodes.getForRender`, der Cache
    // `nodeBuilderCache`) mit dem Schlüssel des Render-Objekts (`initialCacheKey`), und darin trägt JEDE Zahl des Stoffs den
    // Term „0"/„1" (`getMaterialCacheKey`). Die Zahlen in BAU_NEUTRAL liest der Bau nie als Wert — nur als Stoff-Referenz
    // (`materialMetalness`, `getFloat("emissiveIntensity")`, die Umgebung im `onObjectUpdate`; Vendor gelesen, gate:vendor-anker
    // pinnt die Stellen): Stoffe EINER Gestalt (EIN Graph je Signatur, `_graphTeilen`) mit Metall 0 und 0,1 bauten byte-gleich
    // je ein Programm (headless kalt 01.11.: die Karten-Bühne dreimal dasselbe). Ebenso den Index der Geometrie (`index,` im
    // Geometrie-Schlüssel): der Bau liest ihn nie, die Pipeline schlüsselt ihn selbst (`getRenderCacheKey`) — die Arena und der
    // Zeichner EINES Stoffs bauten dasselbe Programm zweimal (52 + 56 ms). Der Bau-Schlüssel ist der r184s, gelesen mit diesen
    // Zahlen als 1 und ohne den Index — Pipeline, Neuanlage des Render-Objekts und jeder andere Leser behalten den Vendor-
    // Schlüssel; gemerkt je Render-Objekt (`delete` zählt `usedTimes` unter demselben). Der Rufer: der Anschluss nach init().
    // DIE FORM DES RENDER-OBJEKTS (w4-knoten-takt): die Sicht ist eine flache KOPIE seiner Felder (ohne Prototyp: ruft r184s
    // `getMaterialCacheKey` je eine andere Methode, bricht sie laut), der Schlüssel steht in einer WeakMap — nie ein Erbe des
    // Render-Objekts, nie ein Feld an ihm. `Object.create(ro)` machte jedes Render-Objekt zum Prototyp, V8 gibt einem
    // Prototyp eine EIGENE Form: jeder Zugriff des Takts auf ein Render-Objekt (Vendor-Draw, Bündel-Replay, Diät) ging den
    // langsamen Weg (z119c GTX, Stadt im Stand: CPU-Takt p95 9,88 → 10,95 ms; Radeon: zwei Schreibe je Render-Objekt 5,5 →
    // 30,5 ns, CPU je Bild der stehenden Stadt 4,50 → 5,20 ms, mit der Kopie 4,60). Die Wand: gate:altlasten (Zwillings-Wand,
    // `Object.create` nur mit null).
    _gestaltSchluessel(renderer) {
        const N = renderer && renderer._nodes;
        if (!N || typeof N.getForRenderCacheKey !== "function")
            return this.log("BAU-SCHLÜSSEL: r184-Nodes.getForRenderCacheKey nicht gefunden (Vendor-Drift)", "ERROR");
        if (N.__anazhBauSchluessel) return;
        const NEUTRAL = AnazhRealm.BAU_NEUTRAL;
        const blick = { get: (m, p) => (NEUTRAL.includes(p) && typeof m[p] === "number" ? 1 : Reflect.get(m, p, m)) };
        const bau = new WeakMap(); // Render-Objekt → sein Bau-Schlüssel
        N.getForRenderCacheKey = function (ro) {
            let k = bau.get(ro);
            if (k !== undefined) return k;
            const m = ro.material;
            const null0 = !!m && NEUTRAL.some((p) => m[p] === 0);
            k = ro.initialCacheKey;
            if (null0 || (ro.geometry && ro.geometry.index)) {
                const geo = ro.getGeometryCacheKey().replace(/index,$/, "");
                const sicht = { ...ro, material: null0 ? new Proxy(m, blick) : m, getGeometryCacheKey: () => geo };
                k = ro.getMaterialCacheKey.call(sicht) + ro.getDynamicCacheKey();
            }
            bau.set(ro, k);
            return k;
        };
        N.__anazhBauSchluessel = true;
        // DER ABSCHIED OHNE BAU (w19-ankunft-takt, ankunft.K5): r184 löst ein Render-Objekt, dessen Schlüssel wechselte (ein Licht
        // kam, der Stoff wechselte die Variante — `_objects.get` → `dispose`), über `bindings.deleteForRender` → `getBindings` →
        // `getNodeBuilderState`: ein Objekt, das nie band (es wartete auf seinen Bau in Raten, `_knotenRate`), baute seinen ganzen
        // Knoten-Graphen SYNCHRON, nur um ihn zu löschen (headless kalt, Bau in Raten unter dem Ladeschirm: eine Aufgabe 640 ms,
        // davon 361 ms `dispose › deleteForRender › build`). Ohne Bindungen (`_bindings` null) gibt es nichts zu lösen — kein Bau;
        // `nodes.delete` zählt nur einen Bau, der stand (gate:vendor-anker pinnt die drei Stellen).
        const BI = renderer._bindings;
        if (!BI || typeof BI.deleteForRender !== "function")
            return this.log("ABSCHIED OHNE BAU: r184-Bindings.deleteForRender nicht gefunden (Vendor-Drift)", "ERROR");
        if (BI.__anazhAbschiedOhneBau) return;
        const loese = BI.deleteForRender;
        BI.deleteForRender = function (ro) {
            if (ro._bindings === null) return;
            return loese.call(this, ro);
        };
        BI.__anazhAbschiedOhneBau = true;
    }

    // DIE ABSAGE EINER PIPELINE (Welle K): r184 verschluckt die Absage von createRenderPipelineAsync (`catch(e){}`,
    // vendor/three.webgpu.min.js 6:590437), und ein Fehler-Scope sieht asynchrone Fehler nach Spezifikation nie — ein Stoff,
    // dessen Pipeline scheitert, bliebe STILL für immer unsichtbar (der synchrone Bau meldete denselben Fehler laut). Der EINE
    // Abgriff am Gerät (wie der writeBuffer-Abgriff, nach init): das Original-Versprechen geht unverändert an r184 zurück,
    // seine Absage meldet sich als `PIPELINE-ABSAGE <label>: <message>` (das Label nennt den Stoff:
    // `renderPipeline_<Stoff>_<id>`, 6:589557) über den EINEN Melder der GPU-Wache (`_gpuWacheMeldung`: ERROR beim Namen,
    // gezählt in `_gpuWache` — eine Absage ist eine Validierung wie jede andere, Integration V18.535), und die Erst-Zeichnung
    // trägt die Pipeline aus ihrer Warteschlange aus (`_erstWartet` hält das Versprechen ihres Baus). Gerufen wird je Aufruf
    // der Prototyp — Linsen hängen sich dort ein.
    // DER FEHLER-BEREICH GEHÖRT SEINEM BAU (leib-nah-ganz, 22.11.): r184 öffnet vor jedem Pipeline-Bau einen Fehler-Bereich am Gerät
    // (`d.pushErrorScope("validation")`, 6:590301) und schließt ihn im asynchronen Bau erst NACH dem Versprechen (`await
    // d.popErrorScope()`, 6:590554). Der Stapel der Bereiche gehört dem Gerät, nie dem Bau: jede Validierung IRGENDEINES Befehls
    // dazwischen (Sekunden lang: ein fremder Draw, ein Puffer-Schreiben) fiel in ihn, r184 markierte DIESE Pipeline für immer als
    // kaputt (`h.error=!0`), und `backend.draw` kehrte für jedes Render-Objekt jedes Stoffs ihres Programms still um
    // (`if(!0===a.error)return`, 6:611428). stadt-voll, Radeon 6699a813: die Reihen der Karte wuchsen über ihren geteilten Puffer
    // (`_karteNadel`), jedes Bild warf Validierungen — 9 von 99 Pipelines trugen die Marke, 4 von 4 Bewohnern näher als 6 m
    // standen ohne Haut und Stoff oder ganz ohne Leib im Bild, ein Wagen fehlte; welche Pipeline es traf, entschied das Rennen
    // ihres Baus (in einem Start die Haut, im nächsten der Stoff). Der Abgriff schließt r184s Bereich im SELBEN Zug wie den Ruf
    // des Baus — er umspannt genau ihn, wie im synchronen Bau (6:590378) — und reicht r184 sein Urteil, sobald es danach fragt:
    // fällig wird es, wenn das Versprechen des Baus sich entscheidet (die Reaktion des Abgriffs steht an demselben Versprechen
    // VOR r184s `await`), r184s nächster `popErrorScope` holt es ab. Holt es niemand ab (Vendor-Drift), steht das beim Namen in
    // der GPU-Wache. Eine fremde Validierung erreicht so `uncapturederror` (die GPU-Wache, `_gpuWacheAn`), nie eine Pipeline.
    _erstAbsageWache(renderer) {
        const be = renderer.backend;
        const dev = be && be.isWebGPUBackend === true ? be.device : null;
        if (!dev || dev.__anazhAbsage || typeof dev.createRenderPipelineAsync !== "function") return;
        const E = this._erstZeichnungStand();
        const welt = this;
        // r184s Bereich ist FRISCH, solange der Zug läuft, der ihn öffnete (kein `await` zwischen ihm und dem Ruf des Baus)
        dev.pushErrorScope = function (filter) {
            if (filter === "validation") {
                E.bereichFrisch = true;
                Promise.resolve().then(() => (E.bereichFrisch = false));
            }
            return Object.getPrototypeOf(this).pushErrorScope.call(this, filter);
        };
        dev.popErrorScope = function () {
            E.bereichFrisch = false;
            return E.bereichFaellig.length
                ? E.bereichFaellig.shift()
                : Object.getPrototypeOf(this).popErrorScope.call(this);
        };
        dev.createRenderPipelineAsync = function (desc) {
            const p = Object.getPrototypeOf(this).createRenderPipelineAsync.call(this, desc);
            const label = (desc && desc.label) || "renderPipeline_(ohne Label)";
            if (E.bereichFrisch) {
                E.bereichFrisch = false;
                E.bereichN++;
                const urteil = Object.getPrototypeOf(this).popErrorScope.call(this);
                const faellig = () => {
                    E.bereichFaellig.push(urteil);
                    Promise.resolve().then(() => {
                        const i = E.bereichFaellig.indexOf(urteil);
                        if (i < 0) return;
                        E.bereichFaellig.splice(i, 1);
                        welt._gpuWacheMeldung(
                            "pipeline",
                            `FEHLER-BEREICH ${label}: r184 holte das Urteil seines Baus nicht ab (Vendor-Drift)`
                        );
                    });
                };
                p.then(faellig, faellig);
            }
            E.bau = { p, label };
            p.catch((e) => {
                E.absagenN++;
                welt._gpuWacheMeldung("pipeline", `PIPELINE-ABSAGE ${label}: ${(e && e.message) || e}`);
            });
            return p;
        };
        dev.__anazhAbsage = true;
    }

    // DER VERPASSTE EINMAL-DRAW BEIM NAMEN (studio18 7.12., der Nerv am Ereignis): ein Render außerhalb der Welt-Szene zeichnete
    // nicht, weil seine Pipeline im Bau stand — bis hier zählte nur `einmalVerpasst`, die Tafel, die schwarz blieb, hatte keinen Namen.
    // `verpasstJe`: Szene:Stoff → { n, vorbau } (vorbau: wie oft der Vorbau einer Bühne `isReady` auf nein stellte — sein Draw
    // wollte nichts zeichnen), höchstens 48 Namen
    _einmalVerpasstBuch(E, R, scene, material) {
        E.einmalVerpasst++;
        const J = E.verpasstJe || (E.verpasstJe = new Map());
        const name = `${scene.name || scene.type}:${material.name || material.type}`;
        let z = J.get(name);
        if (z === undefined) {
            if (J.size >= 48) return;
            J.set(name, (z = { n: 0, vorbau: 0 }));
        }
        z.n++;
        if (Object.prototype.hasOwnProperty.call(R._pipelines, "isReady")) z.vorbau++;
    }

    // DER EINMAL-RENDER IM PSO-VORBAU (w16-lade-atem): `fn` zeichnet einen Einmal-Render (eine Tafel, die Umgebung, den Boden des
    // Rückstrahls); true, wenn jede seiner Pipelines stand und er ganz zeichnete. Wartete er auf Pipelines (`einmalOffen`), läuft
    // `fn` erst wieder, wenn jede von ihnen steht (`E.offen` trägt sie bis dahin) — bis hier malte jeder Takt ihn neu, ohne Bild
    // (PMREM samt seiner Filter-Pässe je Takt). `schluessel`: der Render (sein Quad, der PMREM-Generator).
    // NACH DEM BILD GILT DER VORBAU WEITER (w25-ankunft-block): in jedem Takt des laufenden Loops entsteht die Pipeline eines
    // Einmal-Renders asynchron (`_einmalVorbau`) — sein Leser hält den alten Stand, bis sie steht (Spiegel, Horizont-Karte,
    // Tafeln, Umgebung, Rückstrahl). Bis hier baute der erste Lauf eines Passes, der nach dem Bild begann, seine Pipeline synchron
    // im GPU-Prozess: Radeon kalt der Spiegel 0,4 s nach dem Bild (73 k Zeichen WGSL), die Horizont-Karte nach 2,5 s — der rAF
    // stand 1,3–2,2 s bei freiem Haupt-Faden, das Halten der W-Taste kam erst 1,7–2,4 s nach dem Bild.
    _einmalRender(schluessel, fn) {
        const E = this._erstZeichnungStand();
        const W = E.einmalWarte || (E.einmalWarte = new Map()); // zählbar: `_einmalWartet`
        const w = W.get(schluessel);
        // außerhalb des Vorbaus ganz nur, wenn jeder Draw zeichnete (`einmalVerpasst`, w28-tafel-ganz) — sonst der nächste Takt
        if (!this._einmalVorbau()) {
            W.delete(schluessel);
            const verpasst = E.einmalVerpasst;
            return (fn(), E.einmalVerpasst === verpasst);
        }
        if (w) {
            for (const p of w) if (E.offen.has(p)) return false;
            W.delete(schluessel);
        }
        const vorbau = E.einmalOffen;
        const vorSammel = E.einmalSammel;
        const sammel = (E.einmalSammel = new Set());
        try {
            fn();
        } finally {
            E.einmalSammel = vorSammel || null;
        }
        if (E.einmalOffen === vorbau) return true;
        if (sammel.size) W.set(schluessel, sammel);
        return false;
    }

    // DIE EINE WARTESCHLANGE der Erst-Zeichnung: ein Bürger, der nicht zeichnen kann, meldet sich hier an — auf jedem Weg
    // (Erstbau, Neubau, fremde Szene); `bg` ist das Bundle, dessen Aufnahme ohne ihn versiegelt (null: ein direkter Draw,
    // er versucht es im nächsten Aufruf selbst).
    // (1) Er wartet auf seine PIPELINE (`pipe`): bereit ist sie, sobald r184 die fertige GPU-Pipeline in seinen Zustand
    //     schreibt — `h.pipeline=await d.createRenderPipelineAsync(A)` (vendor/three.webgpu.min.js 6:590389), genau das Feld,
    //     das `isReady` liest (6:221094). Ein Setter an diesem Feld nimmt im SELBEN Moment jedes Bundle neu auf, das ohne
    //     einen ihrer Bürger versiegelt wurde (die Zuweisung läuft nach einem await, nie mitten in einer Aufnahme). Das
    //     Vendor-Versprechen wartet danach noch auf `popErrorScope` (6:590447) — auf der Spielseite > 5 s, auf Windows-
    //     swiftshader nie aufgelöst (gemessen 07.10.: ein Bundle-Bürger mit fertiger Pipeline 120 s ohne Neuaufnahme); an
    //     ihm hängt nichts.
    // (2) Er wartet nur auf seinen KNOTEN-BAU (`pipe` null: der Aufruf hat sein Bau-Budget verbraucht): das Bundle nimmt
    //     nach der laufenden Aufnahme neu auf — r184 versiegelt an ihrem Ende (`u.version=s.version`, 6:413962) und schluckte
    //     eine Marke von mittendrin; die Marke setzt das Siegel selbst (`_renderBundle`, die Draw-Wahrheit), so nimmt auch
    //     das nächste Bild im selben Task neu auf.
    // Eine Pipeline, deren Bau scheitert, meldet sich laut (`_erstAbsageWache`) und fällt aus der Warteschlange; ihr Bürger
    // zählt weiter als wartender Draw — die Beweis-Aufnahme nennt ihn beim Namen und bricht ab. Auch im Bündel: es nimmt nach
    // jeder Aufnahme neu auf wie in (2), statt ohne ihn zu versiegeln und still abzuspielen (mensch.K4, 30.10.: 8 abgesagte
    // Stoffe im Bündel des Leibs — Auge und Kleid fehlten im Bild, die Beweis-Aufnahme stand grün).
    // Der WebGL2-Rückfall kennt keine Bundles, und sein `_completeCompile` ersetzt das Datenobjekt der Pipeline (vendor
    // 6:513930 über Backend.set 6:457928) — ein Setter am alten Objekt feuerte nie, die Schlange wüchse die ganze Sitzung:
    // dort zählt der wartende Draw nur (`wartetN`), er versucht es im nächsten Aufruf selbst.
    // (3) DAS BILD IST NICHT GANZ (w28-bild-ganz, `buerger`): ein Bürger der Welt-Szene, der in diesem Bild zeichnen WOLLTE (Zug-
    //     Parameter, kein Vorbau ohne Draw) und nicht zeichnete, steht bis zum nächsten Bild in `bildWartet` — unter seiner
    //     Pipeline, oder unter seinem Stoff, solange sein Knoten-Bau wartet. Der Leser ist das erste Weltbild (`_bildWartet`,
    //     der Term „zeichnung"). Eine abgesagte Pipeline hält nichts: sie meldete sich laut (`_erstAbsageWache`).
    _erstWartet(be, pipe, bg, buerger = null) {
        const E = this._erstZeichnung;
        if (buerger !== null && buerger.scene === this.state.scene && !(pipe && E.abgesagt.has(pipe)))
            E.bildWartet.set(pipe || buerger.material, { ro: buerger, fest: !pipe || be.isWebGPUBackend !== true });
        if (!pipe) {
            if (bg !== null) E.aufnehmen.add(bg);
            return;
        }
        E.wartetN++;
        E.wartetAuf = pipe;
        const bau = E.bau;
        E.bau = null;
        if (be.isWebGPUBackend !== true) return;
        if (E.abgesagt.has(pipe)) return this._erstWartet(be, null, bg);
        // DIE STEHENDE PIPELINE WARTET NIE (studio17 7.12.): der Vorbau einer Bühne fragt `isReady` mit nein (huelle `vorbau`: er baut,
        // ohne zu zeichnen) — hier trat darum auch eine Pipeline in `offen`, deren Gerät-Pipeline längst stand; ihr Setter hing an
        // einem schon gesetzten Wert und feuerte nie. Der Eintrag blieb für immer, und jedes Abspiel des Bündels, das ihn nannte,
        // meldete sein Bild als nicht ganz (Studio bild: 296 solcher Einträge, das Bündel „markt“ hielt 16 Wartende in jedem Bild).
        // Steht sie, fällt ein alter Eintrag, und jedes Bündel, das ohne sie versiegelte, nimmt neu auf — über die Marke NACH dem
        // Siegel (`aufnehmen`, `_renderBundle`; ein `needsUpdate` mitten in der Aufnahme schluckte r184s Siegel: das Bündel „markt“
        // blieb leer abgespielt).
        const steht = be.get(pipe).pipeline;
        if (steht !== undefined && steht !== null) {
            const alt = E.offen.get(pipe);
            E.offen.delete(pipe);
            if (alt !== undefined)
                for (const b of alt) {
                    b.needsUpdate = true;
                    E.aufnehmen.add(b);
                }
            if (bg !== null) E.aufnehmen.add(bg);
            return;
        }
        let bundles = E.offen.get(pipe);
        if (bundles === undefined) {
            const h = be.get(pipe);
            let wert = h.pipeline;
            const warten = (bundles = new Set());
            E.offen.set(pipe, warten);
            if (bau !== null) {
                E.namen.set(pipe, bau.label);
                bau.p.catch(() => {
                    E.abgesagt.add(pipe);
                    E.offen.delete(pipe);
                    for (const b of warten) b.needsUpdate = true;
                });
            }
            Object.defineProperty(h, "pipeline", {
                configurable: true,
                enumerable: true,
                get: () => wert,
                set: (v) => {
                    wert = v;
                    if (v === undefined || v === null) return;
                    Object.defineProperty(h, "pipeline", {
                        value: v,
                        writable: true,
                        configurable: true,
                        enumerable: true,
                    });
                    E.offen.delete(pipe);
                    E.bereitN++;
                    for (const b of warten) b.needsUpdate = true;
                },
            });
        }
        if (bg !== null) bundles.add(bg);
    }

    // WER IM BILD NOCH NICHT ZEICHNETE (w28-bild-ganz) — die EINE Antwort für das erste Weltbild (`_weltbildLuecken`, der Term
    // „zeichnung"): wie viele Programme des letzten Bilds der Welt-Szene noch ausstehen, und der erste Wartende beim Namen.
    // Bis hier zählte jeder Term GESETZTES (der Chunk trägt ein Mesh, die Back-Schlange ist leer), nie GEZEICHNETES: der
    // Ladeschirm wich, während Boden, Fern-Ring, Karten-Atlas, Ferne der Wiese, Himmel und Sonne auf ihre Pipeline warteten
    // (GTX 1050, main 523e3a38, echter Renderer, je Bild von außen gezählt, 3 ↔ 3 Läufe: kalt 6–8 Bürger des Hauptbilds offen —
    // der Karten-Atlas mit 209 von 219 Bäumen im Blick +1,7–1,8 s, die Schalen des Fern-Rings +2,4–3,5 s, das ganze Bild
    // 3,4–4,3 s nach dem „Weltbild“; am Zweit-Boot 5–11 — dazu Boden-Satz, Himmel und Sonne: ein fast schwarzes Bild mit sechs
    // Bäumen, das ganze 2,1–3,1 s danach). Nur der Baum auf L0/L1 fragte es für sich (`_stufeOffen`). Jetzt IST das Weltbild
    // das ganze Bild: kalt 23,1–24,2 s (vorher „Weltbild“ 20,3–21,5 s, ganz 24,4–25,0 s), Zweit-Boot 13,6–14,6 s (12,0–13,0 s,
    // ganz 15,0–15,7 s).
    // DAS BILD ZÄHLT SICH SELBST: jeder Takt, der zeichnet, leert die Liste an seinem Anfang (die Phase des Takts im Loop,
    // `bild`), sein Render trägt jeden ein, der zeichnen wollte und nicht zeichnete (`_erstWartet` (3), das Abspiel eines
    // Bündels ohne Bürger in `_renderBundle`) — nie die Welt hinter dem Spieler (Gebot 7: wer in keinen Pass fällt, will nichts
    // zeichnen). Zwischen zwei Bildern fällt, wessen Pipeline steht (`offen` der Warteschlange): das nächste Bild ist dann
    // sofort fällig (`_ladeBildFaellig`). `fest` bleibt bis zum nächsten Bild: der Knoten-Bau in Raten (er macht es selbst
    // fällig, `ladeSchuld`) und jeder Wartende des WebGL2-Rückfalls (dort führt die Warteschlange keine Pipeline).
    _bildWartet() {
        const E = this._erstZeichnung;
        let n = 0;
        let zeuge = null;
        if (E)
            for (const [k, b] of E.bildWartet) {
                if (!b.fest && !E.offen.has(k)) E.bildWartet.delete(k);
                else if (!n++) zeuge = { programm: this._bildWartetName(E, k, b) };
            }
        return { n, zeuge };
    }
    // Der Wartende beim Namen: sein Objekt (eine Arena nennt die Senken ihrer Glieder), sein Stoff, das Etikett seiner Pipeline
    _bildWartetName(E, k, b) {
        const etikett = String(E.namen.get(k) || "").replace("renderPipeline_", "");
        const o = b.ro ? b.ro.object : null;
        if (!o) return etikett || "ein Bürger im Bündel";
        const m = b.ro.material;
        const stoff = etikett || `${m.name || m.type}_${m.id}`;
        const glieder = o.isGeometrieArena === true && Array.isArray(o.glieder) ? o.glieder : null;
        const wer = glieder
            ? glieder
                  .slice(0, 3)
                  .map((g) => (g.userData && g.userData.archInstanceKey) || g.name || g.type)
                  .join(", ") + (glieder.length > 3 ? ` und ${glieder.length - 3} weitere` : "")
            : o.name || (o.userData && (o.userData.inventar || o.userData.archInstanceKey)) || o.type;
        return `${wer} (${stoff}${b.ro.material.isShadowPassMaterial === true ? ", Wurf" : ""})`;
    }

    // HEADLESS-NULL-RENDERER (opt-in via window.__anazhHeadlessNullRenderer): No-op-Hülle ohne GPU —
    // die Welt bootet + simuliert voll (CPU), nur die Rasterung entfällt (Mechanik-Playtest GPU-frei;
    // der Look gehört der echten WebGPU-Bahn). Deckt exakt die vom Code berührte Renderer-API; `init()`
    // resolvt (rendererReady=true), `backend=null` nimmt die Sofort-Dispose-Bahn in _drainPools.
    _makeHeadlessRenderer(canvas) {
        const noop = () => {};
        const resolved = () => Promise.resolve();
        // der Zeichenpuffer folgt setSize × Pixel-Verhältnis wie am echten Renderer (r184 CanvasTarget): die Bühnen
        // (`_buehneRenderer`) gleichen ihren Canvas an der CSS-Größe ab (`_workshopSyncCanvasSize`)
        const mass = { w: canvas ? canvas.width : 0, h: canvas ? canvas.height : 0, pr: 1 };
        const setSize = (w, h, stil = true) => {
            Object.assign(mass, { w, h });
            if (!canvas) return;
            canvas.width = Math.floor(w * mass.pr);
            canvas.height = Math.floor(h * mass.pr);
            if (stil === true) Object.assign(canvas.style, { width: w + "px", height: h + "px" });
        };
        return {
            domElement: canvas,
            shadowMap: { enabled: false, type: 0, autoUpdate: false, needsUpdate: false },
            toneMapping: 0,
            toneMappingExposure: 1,
            stencil: false,
            outputColorSpace: "srgb",
            backend: null,
            info: { render: { calls: 0, drawCalls: 0, triangles: 0 }, memory: {}, autoReset: false, reset: () => {} },
            init: resolved,
            // render() lässt die Rasterung weg, aktualisiert aber die Welt-Matrizen — sonst veraltet
            // matrixWorld und der echte Raycast (Graben/Picken) verfehlt das Terrain.
            render: (scene, camera) => {
                if (scene && scene.updateMatrixWorld) scene.updateMatrixWorld();
                if (camera && camera.updateMatrixWorld) camera.updateMatrixWorld();
            },
            renderAsync: (scene, camera) => {
                if (scene && scene.updateMatrixWorld) scene.updateMatrixWorld();
                if (camera && camera.updateMatrixWorld) camera.updateMatrixWorld();
                return Promise.resolve();
            },
            compute: noop,
            computeAsync: resolved,
            setAnimationLoop: noop,
            setSize,
            setPixelRatio: (pr = 1) => pr !== mass.pr && ((mass.pr = pr), setSize(mass.w, mass.h, false)),
            setClearColor: noop,
            getPixelRatio: () => mass.pr,
            getContext: () => null,
            // Der Zeichenpuffer ist der Canvas (der resize-Handler setzt ihn): der EINE Schirm-Maßstab (`_schirm`)
            // liest headless denselben Schirm wie am echten Renderer.
            getDrawingBufferSize: (t) => {
                const w = canvas && canvas.width > 0 ? canvas.width : 0;
                const h = canvas && canvas.height > 0 ? canvas.height : 0;
                return t && typeof t.set === "function" ? t.set(w, h) : { x: w, y: h, width: w, height: h };
            },
            setRenderTarget: noop,
            getRenderTarget: () => null,
            clear: noop,
            dispose: noop,
            _isHeadlessNull: true,
        };
    }

    // DIE REIHE DER BÜNDEL (1310-1): r184 zeichnet die Region-Bündel in der Reihenfolge der Szene und vor jedem losen
    // Objekt — wer zuerst zeichnet, schreibt die Tiefe, hinter der die übrigen ihre Fragmente verwerfen. Die Verdecker
    // zuerst: @global (die gesetzten Gruppen ohne Wahl), dann die Regionen, @wahl zuletzt (Pflanzen-Stufen, Atlas-Karten,
    // Zwillinge — Ausschnitt je Fragment). Bis 1310-1 entschied die Ankunft beim Boot: am Genesis-Ring legte der Tor-
    // Zwilling @wahl vor @global an — bei gleichen Befehlen in EINER Sitzung gpu-bank +1,6 ms und 47,5 statt 50,1 fps unter
    // Regler voll (OMEN, GTX 1060). Jedes neue Bündel stellt die Reihe neu (stabil im Rang); die Plätze der übrigen Kinder
    // der Szene bleiben, nur die Bündel tauschen ihre Plätze untereinander.
    // DIE REIHE IM BÜNDEL (1310-8): auch die Gruppen EINES Bündels zeichnen in seiner Kinder-Folge — bis 1310-8 die Ankunft ihrer
    // Assets beim Boot. Die nahe Stufe zuerst (L0 vor L1 vor der Atlas-Karte), im Gleichstand der Schlüssel: wer nah steht,
    // schreibt die Tiefe, hinter der die fernen Stufen ihre Fragmente verwerfen. Gemessen an der Mess-Wiese (OMEN, GTX 1060,
    // EINE Sitzung, Gier 0, alle Bäume an/aus): der Baum-Preis in der Ankunft 5,02/5,25 ms, nach Stufe aufsteigend 3,46/3,33,
    // absteigend 7,26 — gpu-bank 14,1 → 12,4 ms. Jede Aufnahme eines Kinds stellt die Reihe neu (`_archInstanceGroupFor`, das
    // Wachsen der Gruppe); das Bündel nimmt danach ohnehin neu auf.
    // DIE REIHE NACH ABSTAND (1310-9): trägt der Ruf das Auge (`_buendelAuge`, der Anker der Reihe), zeichnet innerhalb einer
    // Stufe die Gruppe zuerst, deren nächste Instanz dem Auge am nächsten steht (vorn schreibt die Tiefe); ohne Auge der Schlüssel.
    static _buendelKinderReihe(bundle, auge) {
        const rang = (c) => (c.userData && Number.isFinite(c.userData.buendelStufe) ? c.userData.buendelStufe : 0);
        const key = (c) => String((c.userData && c.userData.archInstanceKey) || "");
        const nah = new Map();
        if (auge)
            for (const c of bundle.children) {
                let m = 1e30;
                const a = c.instanceMatrix && c.instanceMatrix.array;
                const n = c.count | 0;
                if (a)
                    for (let i = 0; i < n; i++) {
                        const dx = a[i * 16 + 12] - auge.x;
                        const dz = a[i * 16 + 14] - auge.z;
                        const d = dx * dx + dz * dz;
                        if (d < m) m = d;
                    }
                nah.set(c, m);
            }
        bundle.children.sort(
            (a, b) =>
                rang(a) - rang(b) ||
                (auge ? nah.get(a) - nah.get(b) : 0) ||
                (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0)
        );
    }
    // DIE ZEICHEN-REIHE DER WELT (T3): EIN Gesetz für alles Opake, die Bündel und jedes lose Objekt — wer vorn steht, zeichnet
    // zuerst und schreibt die Tiefe, hinter der die Übrigen ihre Fragmente verwerfen. Die Schichten vorn → hinten: die Bündel
    // (r184 und die BUNDLE-REIHENFOLGE führen jedes vor jedem losen Draw aus) @global · die Regionen, dann lose, was auf dem
    // Boden steht (Bau-Satz, jede lose Senke samt den Arenen der GPU-Wahl, Tor, Membran, Leib — ohne Marke), der Boden, der Fern-Ring, der Himmel
    // (im Unendlichen zahlt er zuletzt nur seine eigenen Pixel). Ein Erzeuger nennt seine Schicht als Laufzeit-Marke
    // (`userData.zeichenSchicht`). Bis T3 sortierte r184 die losen Opaken nach renderOrder · Tiefe · Objekt-id, die Satz-Hülle
    // liegt am Ursprung (gleiche Tiefe): die Boot-Ankunft entschied, der Himmel (id 20) zeichnete vor Boden und Bau. Gemessen
    // (Radeon 890M, EINE Welt, gpu-bank-Median): Genesis Ego 28,25 → 23,38 ms, Dorf Ego 27,27 → 22,05 ms, Wiese 22,02 → 21,78.
    static _zeichenRang(o) {
        const u = (o && o.userData) || {};
        if (o && o.isBundleGroup === true) return u.regionKey === "@global" ? 0 : 1;
        const s = u.zeichenSchicht;
        return s === "boden" ? 4 : s === "fern" ? 5 : s === "himmel" ? 6 : 3;
    }
    // Die Folge der losen Opaken in JEDEM Render (`setOpaqueSort`, `_configureRenderer`): r184s Schlüssel (Gruppe · renderOrder,
    // die erklärte Folge wie der Feld-Pass zuletzt) und darin die Schicht vor Tiefe und id.
    static _zeichenFolge(a, b) {
        return (
            a.groupOrder - b.groupOrder ||
            a.renderOrder - b.renderOrder ||
            AnazhRealm._zeichenRang(a.object) - AnazhRealm._zeichenRang(b.object) ||
            a.z - b.z ||
            a.id - b.id
        );
    }
    _buendelReihe(scene) {
        const kinder = scene.children;
        const plaetze = [];
        const buendel = [];
        for (let i = 0; i < kinder.length; i++) {
            const c = kinder[i];
            if (c && c.isBundleGroup && c.userData && c.userData.regionKey != null) {
                plaetze.push(i);
                buendel.push(c);
            }
        }
        const rang = AnazhRealm._zeichenRang;
        const reihe = buendel.map((b, k) => ({ b, k })).sort((x, y) => rang(x.b) - rang(y.b) || x.k - y.k);
        for (let k = 0; k < plaetze.length; k++) kinder[plaetze[k]] = reihe[k].b;
    }

    // DER STAND EINES LEIB-BÜNDELS (E2, `_leibHuelle`): r184 spielt ein Bündel ab, solange seine Version steht — was die
    // Projektion dieses Passes ihm gibt, liest es dann nie (`_renderBundle`). Ein Leib wechselt aber, was er zeichnet: die
    // Sicht (Ego nimmt ihn aus der Ebene des Auges), die Stufe (`_gelenkStufe`), das Gerät in der Hand, ein neues Kleid, der
    // Blick, der ihn verlässt. Je Bündel-Aufnahme (Bündel · Kamera · Render-Kontext) merkt der Stand die Projektion — je Zug
    // Objekt, Stoff und seine Version, Geometrie und die Summe ihrer Attribut-Versionen, Gruppe; weicht sie ab, nimmt GENAU
    // diese Aufnahme neu auf (andere Kameras, der See-Spiegel, spielen weiter ab). Ein durchsichtiger Leib-Stoff zeichnete
    // im Bündel vor der opaken Welt: der Melder nennt ihn.
    _leibBuendelStand(rend, b) {
        const d = rend.backend.get(rend._bundles.get(b.bundleGroup, b.camera, rend._currentRenderContext));
        const s = d._anazhLeib || (d._anazhLeib = []);
        const L = b.renderList;
        if (L.transparent.length > 0 || L.transparentDoublePass.length > 0)
            this._bruchMelden(
                `LEIB-BÜNDEL: ein durchsichtiger Stoff im Leib „${b.bundleGroup.name || "?"}" — opak ist sein Gesetz`
            );
        let i = 0,
            anders = false;
        for (const it of L.opaque) {
            const g = it.geometry;
            let v = g.index ? g.index.version : 0;
            for (const k in g.attributes) v += g.attributes[k].version;
            const w0 = it.object.id,
                w1 = it.material.id,
                w2 = it.material.version,
                w3 = g.id,
                w4 = it.group ? it.group.start : -1;
            if (
                s[i] !== w0 ||
                s[i + 1] !== w1 ||
                s[i + 2] !== w2 ||
                s[i + 3] !== w3 ||
                s[i + 4] !== v ||
                s[i + 5] !== w4
            ) {
                s[i] = w0;
                s[i + 1] = w1;
                s[i + 2] = w2;
                s[i + 3] = w3;
                s[i + 4] = v;
                s[i + 5] = w4;
                anders = true;
            }
            i += 6;
        }
        if (s.length !== i) {
            s.length = i;
            anders = true;
        }
        if (anders && d.bundleGPU !== undefined) {
            d.bundleGPU = undefined;
            d.renderObjects = undefined;
            this._leibBuendelNeu = (this._leibBuendelNeu || 0) + 1;
        }
    }

    // DER LEIB GANZ ODER GAR NICHT (Buch Tier, GTX 1050 04.12.): ein Leib ist EIN Ding — seine Teile und sein Wurf erscheinen
    // zusammen. Die Erst-Zeichnung zeichnet je Teil erst, wenn sein Knoten-Bau und seine Pipeline stehen; im Bündel des Leibs
    // nahm die Aufnahme so auf, was schon stand, und der Schatten-Pass (der Leib als Gruppe, Override-Stoff, früher gebaut)
    // warf ihn: gemessen kalt am Bären (GTX 1050, welt 4ea90ebe) Haut und Haar 163–235 Bilder (≈ 10–15 s) nicht im Hauptbild
    // in 2,8–3,6 m, die Grobstufe in 33 m 315 Bilder — Augen und Kleid ohne Haut, der Wurf ohne Leib. Nach der Aufnahme
    // (`_renderBundle`) hält das Bündel nur, wenn es JEDES Teil seiner Liste trägt (`renderObjects` ⊇ `renderList.opaque`);
    // sonst nimmt der Pass es nicht (`renderBundles`), und am Auge der Welt merkt der Leib `_leibGanz` false — sein Wurf baut
    // dann ohne Draw (`_leibWerdend`, die Erst-Zeichnung), bis die nächste Aufnahme ganz ist. Die Zahl steht still:
    // `leibHalbN` (unganze Aufnahmen, nicht abgespielt) und `leibWerden` (Leiber am Auge im Werden, letztes Bild).
    // DER GAST IST KEIN LEIB DER WELT (`_vorbauGast`, Maßstab 0): sein Bündel nimmt dieselbe Prüfung — unganz spielt es nicht ab,
    // und seine Teile bauen mit dem Vortritt (`_leibWerdend`: der Gast der Ankunft ist der Leib, den das Auge gleich sieht) —,
    // aber er steht in keiner Zahl: weder `leibHalbN` noch `leibWerden` zählt ihn.
    _leibGanz(rend, bundles, liste) {
        const E = this._erstZeichnungStand();
        const auge = this.state.camera;
        let werden = -1;
        for (const b of bundles) {
            const bg = b.bundleGroup;
            if (bg.userData._creatureSkin !== true) continue;
            const gast = bg.matrixWorld.determinant() === 0;
            const a = rend.backend.get(rend._bundles.get(bg, b.camera, rend._currentRenderContext));
            const drin = a.renderObjects || [];
            const L = b.renderList.opaque;
            let ganz = drin.length >= L.length;
            for (let i = 0; ganz && i < L.length; i++) {
                let da = false;
                for (let j = 0; !da && j < drin.length; j++) da = drin[j].object === L[i].object;
                ganz = da;
            }
            if (b.camera === auge) {
                bg.userData._leibGanz = ganz;
                if (werden < 0) werden = 0;
                if (!ganz && !gast) werden++;
            }
            if (ganz) continue;
            if (!gast) E.leibHalbN++;
            const k = liste.lastIndexOf(a.bundleGPU);
            if (k >= 0) liste.splice(k, 1);
        }
        if (werden >= 0) E.leibWerden = werden;
    }
    // DIE VORTRITTS-FRIST DES BILDS (`_knotenRate`): der erste Bau eines werdenden Leibs im Bild stellt sie (ERST_BAU_MS), jeder
    // weitere desselben Bilds teilt sie. → das Ende der Frist, 0: sie ist verbraucht (er wartet wie jeder Knoten-Bau)
    _leibVortritt(t0, bild) {
        const E = this._erstZeichnungStand();
        if (E.leibBild !== bild) [E.leibBild, E.leibBis] = [bild, t0 + AnazhRealm.ERST_BAU_MS];
        return E.leibBis > t0 ? E.leibBis : 0;
    }
    // GEHÖRT DAS TEIL EINEM LEIB IM WERDEN? (`_leibGanz`) — die Hülle des Leibs einmal je Teil gesucht und am Teil gemerkt
    _leibWerdend(o) {
        let h = o.__leibHuelle;
        if (h === undefined) {
            h = null;
            for (let q = o.parent; q; q = q.parent)
                if (q.userData._creatureSkin === true) {
                    h = q;
                    break;
                }
            o.__leibHuelle = h;
        }
        return h !== null && h.userData._leibGanz === false;
    }

    // DIE KEHRAUS-MARKE: r184s Lebenszeit-Zähler der render()-Aufrufe (`info.render.calls` — NIE eine Frame-Metrik, die
    // liest der EINE Tap über drawCalls); `attributeCall` trägt je Attribut seinen Wert beim letzten Zeichnen, der Kehraus
    // vergleicht dagegen. Die einzige Lesung des Zählers im Stamm (gate:pipeline-constitution · gate:render-tap).
    _gpuKehrausMarke() {
        const ri = this.state.renderer && this.state.renderer.info;
        return ri && ri.render ? ri.render.calls : 0;
    }
    // DER GPU-KEHRAUS — die Residenz folgt dem BILD, nie der Geschichte: nach dem Frame verlässt jeder Geometrie-Puffer die
    // GPU, den kein Objekt des Szenen-Graphen zeichnet und den dieser Frame nicht zeichnete (die r184-Quads der Post-Kette
    // tragen ihren Frame-Zähler in `attributeCall`). Was der Foundry-Cache nur auf der CPU behält, was ein Wachsen ersetzte,
    // was eine Gruppe beim Fallen zurückließ — gleich welcher Erzeuger, EIN Chokepoint. Die Instanz-Matrizen (Speicher-
    // Puffer) fallen nur über `_instanzAbschied` (ihre Bindegruppe hält sie). Kosten: ein Gang durch Graph und Register je
    // GPU_KEHRAUS_MS — beide tragen nach dem Kehraus nur, was das Bild trägt. `zaehlerVor` = r184 `info.render.calls` vor
    // dem Frame.
    _gpuKehraus(zaehlerVor, jetzt) {
        const st = this.state;
        const rend = st.renderer;
        if (!rend || !rend._attributes || !rend._geometries || !rend.info || !st.scene) return 0;
        if (st._gpuKehrausT && jetzt - st._gpuKehrausT < AnazhRealm.GPU_KEHRAUS_MS) return 0;
        st._gpuKehrausT = jetzt;
        if (rend._nodes && rend._nodes.nodeFrame)
            this._knotenFlugRaeumen(this._erstZeichnung, rend._nodes.nodeFrame.frameId);
        const lebt = new Set();
        const sammle = (o) => {
            // eine Senke in der Arena (G1) zeichnet nicht: ihre Gestalt trägt das Lager, ihre Instanzen die Arena
            if (o.__arena) return;
            const g = o.geometry;
            if (g && g.attributes) {
                for (const k in g.attributes) lebt.add(g.attributes[k]);
                if (g.index) lebt.add(g.index);
            }
            if (o.isInstancedMesh) {
                lebt.add(o.instanceMatrix);
                if (o.instanceColor) lebt.add(o.instanceColor);
            }
            // Was seine Render-Objekte zeichnen (r184 `getAttributes`, gecacht): auch die Knoten-Attribute. Ein Objekt unter
            // der Observer-Diät lädt NICHTS neu hoch, solange sich keine Version ändert — ein Attribut, das es zeichnet,
            // darf nie fallen.
            const ros = o.__renderObjekte;
            if (ros) for (const ro of ros) if (ro.attributes) for (const a of ro.attributes) lebt.add(a);
            // eine Senke zeichnet über ihren Zeichner (1410-1): dessen Render-Objekte zeichnen ihre Attribute
            const zro = o.__zeichner && o.__zeichner.__renderObjekte;
            if (zro) for (const ro of zro) if (ro.attributes) for (const a of ro.attributes) lebt.add(a);
        };
        st.scene.traverse(sammle);
        // die Bühnen sind Bild: was eine Bühne seit dem letzten Kehraus zeichnete (`_buehneRender`), lebt wie der Graph
        if (this._buehnenBild) for (const s of this._buehnenBild) s.traverse(sammle);
        if (this._buehnenBild) this._buehnenBild.clear();
        const gezeichnet = rend._geometries.attributeCall;
        const weg = [];
        // ein verschränkter Puffer (die Jahres-Ecken, `_jahrEcken`) fällt nur GANZ: je Puffer [Sichten im Register, die
        // ungezeichneten] — zeichnet eine Sicht, bleibt er (`_gpuAbschiedVerschraenkt`)
        const verschraenkt = new Map();
        for (const [a, v] of rend.info.memoryMap) {
            if (!v || (v.type !== "attributes" && v.type !== "indexAttributes")) continue;
            const tot = !(lebt.has(a) || gezeichnet.get(a) >= zaehlerVor);
            if (a.isInterleavedBufferAttribute) {
                const z = verschraenkt.get(a.data) || verschraenkt.set(a.data, [0, []]).get(a.data);
                z[0]++;
                if (tot) z[1].push(a);
            } else if (tot) weg.push(a);
        }
        let n = 0;
        for (const a of weg) if (this._gpuAbschied(a)) n++;
        for (const [d, [alle, tot]] of verschraenkt)
            if (tot.length === alle) n += this._gpuAbschiedVerschraenkt(d, tot);
        st._gpuKehrausN = (st._gpuKehrausN || 0) + n;
        return n;
    }

    // DER EINE LEINWAND-WEG (06.10., 0910-1) — was der Direktpfad an der Leinwand braucht, lebt nur, solange er zeichnet.
    // DIE TIEFE: in die Leinwand zeichnet die Post-Kette nur ihr Ausgabe-Quad (die Szene
    // lebt im Ziel des Szene-Passes, mit eigener Tiefe) — r184 legt für jeden Leinwand-Pass dennoch eine Tiefe in Leinwand-
    // Größe an (`depthBuffer`, depth24plus, 7,9 MB bei 1080p), die dort kein Pixel liest. Der Direktpfad dagegen zeichnet
    // die Szene in das Rahmen-Ziel des Renderers (`_getFrameBufferTarget`, das Tonemapping zur Leinwand), dessen Tiefe
    // `renderer.depth` folgt: ohne sie zeichnete er ohne Tiefentest, und der erste Leser der Szenen-Tiefe (`_szeneTiefe`:
    // Wasser, Feld-Pass) warf in r184 `copyFramebufferToTexture` („Invalid value used as weak map key" — das Rahmen-Ziel
    // trägt keine Tiefen-Textur). Bis V18.532 stellten ZWEI Stellen die Tiefe (der Ketten-Bau nahm sie, nur der Fang eines
    // Render-Fehlers gab sie zurück) — jeder andere Weg in den Direktpfad (die Weiche der Zerleg-Linse `post`/`leer`) fuhr
    // ohne und stürzte. Jetzt stellt sie die Weiche in `_loopRender` je Frame hier: Direktpfad → mit Tiefe, Post-Kette →
    // ohne, und die GPU-Textur der Leinwand-Tiefe fällt dabei mit (sonst hielte ein Ausflug in den Direktpfad die 7,9 MB
    // für immer). Nur WebGPU: das WebGL2-Rückend legt die Tiefe mit dem Kontext an.
    // DAS RAHMEN-ZIEL (0910-1, Koordinator + OMEN): r184 legt es beim ersten Leinwand-Render mit Tonemapping an
    // (`_getFrameBufferTarget`: rgba16float + depth24plus, 15,8 + 7,9 MB bei 1080p, `isPostProcessingRenderTarget`) und
    // entsorgt es nur mit dem Leinwand-Ziel. Die Post-Kette legt es nie an (r184 schaltet Tonemapping und Farbraum für ihr
    // Quad ab) — jeder Ausflug in den Direktpfad hielt es für immer: `zerlegen` (die Weiche `post`) ließ 23,7 MB
    // `tex:r184-ausgabe` in der Sitzung, und `band --ort genesis` danach maß sie mit (0710-6, 0710-9). Zeichnet die Kette,
    // verlässt jedes Rahmen-Ziel die GPU (`_rahmenZielAbschied`), gleich wer es anlegte — die Weiche oder eine Linse mit
    // eigenem Leinwand-Render; eine Prüfung der Map-Größe je Frame. Die Wand: gate:post-kette (b) und (g).
    _leinwandWeg(direkt) {
        const rend = this.state.renderer;
        if (rend && direkt !== true && rend._frameBufferTargets && rend._frameBufferTargets.size > 0)
            this._rahmenZielAbschied(rend);
        const be = rend && rend.backend;
        if (!be || be.isWebGPUBackend !== true) return;
        const soll = direkt === true;
        if (rend.depth === soll) return;
        rend.depth = soll;
        // r184 hält den Deskriptor des Leinwand-Passes im Backend-Datensatz der Leinwand — updateSize verwirft ihn, der
        // nächste Leinwand-Pass baut ihn mit bzw. ohne Tiefe neu (gate:vendor-anker pinnt beides).
        be.updateSize();
        if (!soll) {
            const t = rend.getCanvasTarget().depthTexture;
            if (t && be.has(t)) be.destroyTexture(t);
        }
    }

    // DER ABSCHIED DES RAHMEN-ZIELS: r184s eigener — der dispose-Hörer, den `_getFrameBufferTarget` an das Leinwand- bzw.
    // Ausgabe-Ziel hängt (Hörer ab, Ziel entsorgt: seine Farb- und Tiefen-Textur verlassen die GPU, der Eintrag fällt). Er
    // ist am Text erkennbar (er löscht aus `_frameBufferTargets`; gate:vendor-anker pinnt ihn). Fehlt er (Vendor-Drift),
    // fällt das Ziel trotzdem — LAUT, mit dem Grund.
    _rahmenZielAbschied(rend) {
        for (const [ziel, rahmen] of [...rend._frameBufferTargets]) {
            const hoerer = (ziel && ziel._listeners && ziel._listeners.dispose) || [];
            const abschied = hoerer.find((h) =>
                /_frameBufferTargets\.delete\(/.test(Function.prototype.toString.call(h))
            );
            if (abschied) {
                abschied.call(ziel);
                continue;
            }
            this.log(
                "RAHMEN-ZIEL: r184s Abschied am Leinwand-Ziel fehlt (Vendor-Drift) — das Ziel fällt ohne ihn, der Hörer bleibt",
                "ERROR"
            );
            rahmen.dispose();
            rend._frameBufferTargets.delete(ziel);
        }
    }

    // DER LICHTSCHACHT (w28-lichtschacht): die Godrays als EIGENER Pass in `GODRAY.skala` der Ausgabe. Der Radial-Marsch
    // (GPU Gems 3, Kap. 13; Unreal zeichnet seine Licht-Schächte ebenso verkleinert) läuft je Texel des kleinen Ziels, die Ausgabe
    // liest ihn EINMAL bilinear. Jeder Schritt liest die VOLLE Farbe der Kette und die Szenen-Tiefe (die Kronen-Lücke bleibt
    // Quelle) — weniger sind nur die Strahlen je Bild, und der bilineare Zug glättet den Versatz der Nachbar-Texel (das Korn an
    // der Strahlen-Kante). Bis hier lief der Marsch je Ausgabe-Pixel im Fragment der Ausgabe: mit der Himmels-Maske 20 Farb- und
    // 20 Tiefen-Abtastungen, durch den Versatz je Pixel ohne Nachbarschaft im Cache (GTX 1060, Wiese 17 Uhr, Stärke 0,8, je 48
    // Frames an/aus: p50 +4,16 ms; main 9c9c9bd3 mit 20 festen Farb-Abtastungen +0,62 ms).
    // DER ZUG: die Stufe ist ein Knoten der Kette, ihr `updateBefore` zeichnet je Frame — ihr Bau baut das Bild der Kette VOR
    // sich (`farbe.build`: r184 reiht `updateBefore` in der Folge der Bauten, erst die zeitliche Auflösung, dann der Schacht).
    // Sie zeichnet nur mit Stärke (bei 0 tastet sie nie; die Ausgabe liest sie im Zweig der Stärke, `nurBeiStaerke`).
    // DAS MASS: das Ziel folgt der Ausgabe × Skala; ein neues Maß legt es an und gibt ihm eine neue Generation (r184 bindet eine
    // Textur neu, wenn ihre Generation nicht die gebundene ist — wie die Ziele der zeitlichen Auflösung, gate:vendor-anker).
    // Bild und Tiefe liest der Pass als schlichte Texturen: ihre Pass-Knoten im Stoff des Schachts bauten ihre Pässe ein zweites Mal.
    _godrayStufe(pp, farbe, tiefe, u, istWelt) {
        const T = THREE.TSL;
        const Quad = pp && pp._quadMesh && pp._quadMesh.constructor;
        if (typeof Quad !== "function" || typeof THREE.TempNode !== "function" || !THREE.NodeUpdateType)
            throw new Error("GODRAY-STUFE: Quad der Post-Kette, TempNode oder NodeUpdateType fehlt (Vendor-Drift)");
        const { Fn, float, vec2, vec4, texture, screenUV, smoothstep, luminance, fract, dot } = T;
        const realm = this;
        const ziel = new THREE.RenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
        ziel.name = ziel.texture.name = "godray:schacht";
        ziel.texture.minFilter = ziel.texture.magFilter = THREE.LinearFilter;
        ziel.texture.generateMipmaps = false;
        // das Bild der Kette: die zeitliche Auflösung wechselt ihr Ziel je Frame, der Wert folgt ihm (`updateBefore`)
        const bild = texture(farbe.value);
        const tief = texture(tiefe.value);
        const N = AnazhRealm.GODRAY.schritte;
        const mat = new THREE.MeshBasicNodeMaterial();
        mat.name = "godray:schacht";
        mat.fog = false;
        mat.depthTest = false;
        mat.depthWrite = false;
        mat.fragmentNode = Fn(() => {
            const delta = u.godraySun.sub(screenUV); // Texel → Sonne (screenUV)
            // der Versatz des Texels (interleaved gradient noise): die N Abtastungen einer scharfen Quelle legen keine N Kopien
            const versatz = fract(
                float(52.9829189).mul(fract(dot(T.screenCoordinate.xy, vec2(0.06711056, 0.00583715))))
            );
            // DIE QUELLE IST DER HELLE HIMMEL, NIE HELLER ALS DER VOLLE HIMMEL DER MASKE (Sonnen-Kopf 2): ein Abgriff über der
            // Schwelle + 0,2 (dort steht die Maske voll) trägt das Licht dieses vollen Himmels — die Scheibe der Sonne ist ein Körper
            // vor dem Himmel (bis 32 768 am Deckel des Szenen-Ziels), keine Quelle des Schachts. Bis hier trug jeder Abgriff auf
            // ihr ihr volles Licht: jeder Texel, dessen Marsch (die nächsten `godrayDensity` 0,55 des Wegs zur Sonne) die Scheibe
            // streifte, stand am Weiß — die Scheibe in 1 ÷ (1 − 0,55) = 2,2-facher Größe, winkelfest (GTX 1050, FOV 6/12/24, Mittag:
            // 1,207° statt 0,529° des Gesetzes `HIMMEL.sonneWinkelGrad`; Pegel 0 und der Direktpfad zeichnen 0,529°)
            const voll = u.godrayThreshold.add(float(0.2));
            let summe = null;
            for (let i = 0; i < N; i++) {
                const uvI = screenUV.add(delta.mul(u.godrayDensity.mul(versatz.add(i).div(N))));
                const cRoh = bild.sample(uvI).rgb;
                const lI = luminance(cRoh);
                const cI = cRoh.mul(T.min(float(1), voll.div(T.max(lI, float(1e-6)))));
                const mI = smoothstep(u.godrayThreshold, voll, lI).mul(istWelt(tief, uvI).select(float(0), float(1)));
                const sI = cI.mul(mI).mul(float(Math.pow(0.96, i) / N)); // der Beitrag klingt mit 0,96^i ab
                summe = summe ? summe.add(sI) : sI;
            }
            return vec4(summe, 1);
        })();
        const quad = new Quad(mat);
        quad.name = "godray:schacht";
        class GodrayStufe extends THREE.TempNode {
            constructor() {
                super("vec3");
                this.updateBeforeType = THREE.NodeUpdateType.FRAME;
                this.ziel = ziel;
                this.quad = quad;
                this.laeufe = 0;
                this._generation = 0;
            }
            updateBefore(frame) {
                if (u.godrayStrength.value === 0) return;
                const r = frame.renderer;
                const sch = realm._schirm();
                const k = AnazhRealm.GODRAY.skala;
                const w = Math.max(1, Math.round(sch.breite * k)),
                    h = Math.max(1, Math.round(sch.hoehe * k));
                if (ziel.width !== w || ziel.height !== h) {
                    ziel.setSize(w, h);
                    r.initRenderTarget(ziel);
                    r._textures.get(ziel.texture).generation = "godray:" + ++this._generation;
                }
                bild.value = farbe.value;
                const vor = r.getRenderTarget(),
                    mrt = r.getMRT(),
                    rof = r.getRenderObjectFunction(),
                    autoClear = r.autoClear;
                r.setMRT(null);
                r.setRenderObjectFunction(null);
                r.autoClear = true;
                r.setRenderTarget(ziel);
                quad.render(r);
                r.setRenderTarget(vor);
                r.setMRT(mrt);
                r.setRenderObjectFunction(rof);
                r.autoClear = autoClear;
                this.laeufe++;
            }
            setup(builder) {
                farbe.build(builder);
                return texture(ziel.texture).sample(screenUV).rgb;
            }
        }
        return new GodrayStufe();
    }

    // DIE ÖRTLICHE ADAPTION (sehen-dunkel): das Auge sieht jeden Fleck mit der Blende SEINER Anpassung — Larson, Rushmeier,
    // Piatko 1997 (IEEE TVCG 3(4)): die Anpassung gilt je Fixationspunkt über 1° (§4.2: das Bild der Fovea in Pixeln von 1°, Breite
    // S = 2·tan(θ/2) ÷ 0,01745, Kasten-Filter), korrigiert um den SCHLEIER der Blendung im Auge (§5.1, Holladay 1926, Moon &
    // Spencer 1945: La = 0,913·L_i + L_v, L_v = 0,087 · Σ L_j·cos θ_ij/θ_ij² ÷ Σ cos θ_ij/θ_ij², Gl. 9 und 12). Drei kleine
    // Pässe je Bild: die Fovea (1°, 4×4 bilineare Abtastungen je Texel), die Zellen (`zelle` × `zelle` Fovea-Texel, ihr Mittel)
    // und die Anpassung (je Fovea-Texel Gl. 9: das Nahfeld Texel für Texel, das Fernfeld Zelle für Zelle). Die Blende je Pixel ist das Gesetz der Belichtung an der Karte
    // seiner Anpassung (E = La × π ÷ 0,18): die Stützstellen `v` (welt-licht `belichtungOrt`, `_ortAdaptionSetzen`) log-linear
    // gelesen, 2^v — zwischen der Blende des Messers (der Korb) und der Nacht des Orts ohne seine Leuchten. Neben der Flamme hebt
    // ihr Schleier die Anpassung: dort öffnet das Auge nicht. Ohne Stufe (`an` 0) zeichnet kein Pass, die Blende ist 1.
    // Bis hier sah das Auge die ganze Nacht mit der Blende des Feuers: Hang, Dach und Weg abseits des Korbs lagen schwarz
    // (Fresnid Uhr 0,02, GTX 1050: 52 % des Bilds unter Luma 6, der Messer las 0,10 lx am Pool gegen 8,2·10⁻⁴ lx des Himmels).
    _ortAdaption(pp, farbe) {
        const T = THREE.TSL;
        const U =
            this._ortAdaptionU ||
            (this._ortAdaptionU = {
                an: T.uniform(0),
                lo: T.uniform(0),
                schritt: T.uniform(1),
                v0: T.uniform(new THREE.Vector4()),
                v1: T.uniform(new THREE.Vector4()),
                tan: T.uniform(new THREE.Vector2(1, 1)),
                fovea: T.uniform(new THREE.Vector2(1, 1)),
                zellen: T.uniform(new THREE.Vector2(1, 1)),
                // die größte Blende des Bilds (die Stufe der Nacht ohne Leuchten, `_ortAdaptionSetzen`) — für Leser ohne Ort im Bild
                blendeMax: T.uniform(1),
                laeufe: 0,
            });
        if (!U.ziele) {
            // die Ziele sind Halb-Float: L × k (`_vorBelichtung`) endet am Deckel 32 768 unter dem Format (65 504)
            const ziel = (name) => {
                const z = new THREE.RenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
                z.name = z.texture.name = name;
                z.texture.minFilter = z.texture.magFilter = THREE.LinearFilter;
                z.texture.generateMipmaps = false;
                return z;
            };
            // die drei Ziele liest auch die Linse (gate:post-kette ORT, `diag-post-kette`) zurück
            U.ziele = { fovea: ziel("ort:fovea"), zelle: ziel("ort:zelle"), anpassung: ziel("ort:anpassung") };
            // DIE BLENDE AM ORT uv, die EINE Lesung für die Kette und jeden Leser: der Pass der Anpassung schreibt sie (g) neben La (r);
            // ohne Stufe (`an` 0) die Blende 1. Auf Stufe 0 gelesen (ohne Ableitung: auch ein Leser in einem Zweig darf sie lesen)
            U.blendeBei = (uv) =>
                T.select(
                    U.an.notEqual(T.float(0)),
                    T.texture(U.ziele.anpassung.texture, uv).level(T.float(0)).g,
                    T.float(1)
                );
        }
        if (!pp) return U;
        const Quad = pp._quadMesh && pp._quadMesh.constructor;
        if (typeof Quad !== "function" || typeof THREE.TempNode !== "function" || !THREE.NodeUpdateType)
            throw new Error("ORT-ADAPTION: Quad der Post-Kette, TempNode oder NodeUpdateType fehlt (Vendor-Drift)");
        const OA = AnazhRealm.ORT_ADAPTION;
        const { Fn, float, vec2, vec3, vec4, texture, screenUV, luminance } = T;
        const realm = this;
        const { fovea: zF, zelle: zS, anpassung: zA } = U.ziele;
        const quad = (name, frag) => {
            const m = new THREE.MeshBasicNodeMaterial();
            m.name = name;
            m.fog = false;
            m.depthTest = false;
            m.depthWrite = false;
            m.fragmentNode = frag;
            const q = new Quad(m);
            q.name = name;
            return q;
        };
        // die Fovea: je Texel (1°) 4×4 bilineare Abtastungen über seine Fläche (jede mittelt 2×2 Pixel). Zwei Kanäle: g das Mittel
        // (der Kasten-Filter, §4.2) — der Fluss, den der Schleier streut; r der Median — die Anpassung des Felds, die ein PUNKT nicht
        // trägt: ein Stern nimmt sich mit dem Mittel seines Texels die eigene Blende (GTX 1050, Kamera Himmel, Licht je Klasse gegen
        // ohne Adaption: 2–3 mag ×1,07, 4–5 mag ×1,48 — Pogson über zwei Klassen 5,6 → 4,0 statt 6,3); den Median verschiebt ein
        // Punkt unter der halben Fläche nicht. Sortiert im Netz von Batcher (63 Vergleicher, in JS gegen 10⁵ Zufallsfelder geprüft).
        const bild = texture(farbe.value);
        const netz = [];
        const ordne = (lo, n, r) => {
            const m = r * 2;
            if (m < n) {
                ordne(lo, n, m);
                ordne(lo + r, n, m);
                for (let i = lo + r; i + r < lo + n; i += m) netz.push([i, i + r]);
            } else netz.push([lo, lo + r]);
        };
        const sortiere = (lo, n) => {
            if (n < 2) return;
            sortiere(lo, n / 2);
            sortiere(lo + n / 2, n / 2);
            ordne(lo, n, 1);
        };
        sortiere(0, 16);
        const qF = quad(
            "ort:fovea",
            Fn(() => {
                const l = [];
                for (const dy of [-0.375, -0.125, 0.125, 0.375])
                    for (const dx of [-0.375, -0.125, 0.125, 0.375])
                        l.push(luminance(bild.sample(screenUV.add(vec2(dx, dy).div(U.fovea))).rgb).toVar());
                const mittel = l.reduce((a, b) => a.add(b)).mul(1 / 16);
                for (const [a, b] of netz) {
                    const k = T.min(l[a], l[b]).toVar();
                    l[b].assign(T.max(l[a], l[b]));
                    l[a].assign(k);
                }
                return vec4(l[7].add(l[8]).mul(0.5), mittel, 0, 1);
            })()
        );
        const foveaT = texture(zF.texture);
        const zelleT = texture(zS.texture);
        // die Ganzzahlen der Texel-Rechnung stehen als int (eine Zahl ohne Typ wäre float: i32 gegen f32 bricht den Shader)
        const [Z, N, null_, eins] = [T.int(OA.zelle), T.int(OA.nah), T.int(0), T.int(1)];
        const fGr = T.ivec2(U.fovea);
        const imFeld = (p) =>
            p.x
                .greaterThanEqual(null_)
                .and(p.y.greaterThanEqual(null_))
                .and(p.x.lessThan(fGr.x))
                .and(p.y.lessThan(fGr.y));
        const klemm = (p) => T.max(T.min(p, fGr.sub(eins)), T.ivec2(null_, null_));
        // die Zellen des Fernfelds: je Zelle das Mittel (Fluss, g der Fovea) ihrer Z × Z Fovea-Texel (r) und ihre Zahl im Feld (g)
        const qS = quad(
            "ort:zelle",
            Fn(() => {
                const c = T.ivec2(screenUV.mul(U.zellen).floor());
                const [s, n] = [float(0).toVar(), float(0).toVar()];
                T.Loop(OA.zelle, OA.zelle, ({ i, j }) => {
                    const p = c.mul(Z).add(T.ivec2(j, i));
                    const d = imFeld(p).select(float(1), float(0));
                    s.addAssign(foveaT.load(klemm(p)).g.mul(d));
                    n.addAssign(d);
                });
                return vec4(s.div(n.max(1)), n, 0, 1);
            })()
        );
        // die Richtung eines Schirm-Punkts im Raum der Kamera (y nach unten wie `screenUV`; die Winkel sind symmetrisch) und das
        // Gewicht der Gl. 9 zwischen zwei Richtungen: cos θ ÷ θ², beide aus dem Quadrat der Sehne s² = |a − b|² (Einheitsvektoren):
        // cos θ = 1 − s²/2 genau, θ² = s² (1 + s²/12) die Reihe von (2·asin(s/2))² — bei 60° −1,2 %, bei 1° genau; ohne asin und
        // Wurzel je Paar (die Anpassung rechnet je Fovea-Texel rund 10³ Paare). Gegen die volle Summe mit asin (offline, Kamera
        // weit, 140 Punkte): p5 0,980 · Median 1,008 · p95 1,042 — mit asin 0,981 · 1,006 · 1,042
        const richtung = (uv) =>
            vec3(uv.x.mul(2).sub(1).mul(U.tan.x), float(1).sub(uv.y.mul(2)).mul(U.tan.y), float(-1)).normalize();
        const gewichtVon = (a, b) => {
            const d = a.sub(b);
            const s2 = T.dot(d, d);
            return float(1)
                .sub(s2.mul(0.5))
                .max(0)
                .div(s2.mul(s2.mul(1 / 12).add(1)).max(1e-8));
        };
        // die Anpassung je Fovea-Texel i: das Nahfeld (die (2·`nah` + 1)² Zellen um die Zelle von i) Texel für Texel ohne i
        // selbst, das Fernfeld Zelle für Zelle mit dem Gewicht ihrer Mitte × ihrer Zahl — gegen die volle Summe über jedes Texel
        // (Gl. 9 bei 1°, offline am Bild der Kamera weit) p5 0,983 · Median 1,003 · p95 1,036 (das Raster 24 × 16 davor: 0,04–7,7);
        // im Shader zurückgelesen (GTX 1050, 28 Punkte): gegen die Emulation 0,999–1,000, gegen die volle Summe 0,92–1,04
        const nahN = (2 * OA.nah + 1) * OA.zelle;
        const VB = this._vorBelichtung();
        const qA = quad(
            "ort:anpassung",
            Fn(() => {
                const pi = T.ivec2(screenUV.mul(U.fovea).floor());
                const di = richtung(vec2(pi).add(0.5).div(U.fovea)).toVar();
                const ci = pi.div(Z);
                const [summe, gewicht] = [float(0).toVar(), float(0).toVar()];
                T.Loop(nahN, nahN, ({ i, j }) => {
                    const p = ci.sub(N).mul(Z).add(T.ivec2(j, i));
                    const selbst = p.x.equal(pi.x).and(p.y.equal(pi.y));
                    const w = imFeld(p)
                        .and(selbst.not())
                        .select(gewichtVon(di, richtung(vec2(p).add(0.5).div(U.fovea))), float(0));
                    summe.addAssign(foveaT.load(klemm(p)).g.mul(w));
                    gewicht.addAssign(w);
                });
                T.Loop(T.int(U.zellen.y), T.int(U.zellen.x), ({ i, j }) => {
                    const c = T.ivec2(j, i);
                    const nah = c.x.sub(ci.x).abs().lessThanEqual(N).and(c.y.sub(ci.y).abs().lessThanEqual(N));
                    const z = zelleT.load(c);
                    const dj = richtung(
                        vec2(c)
                            .mul(OA.zelle)
                            .add(OA.zelle / 2)
                            .div(U.fovea)
                    );
                    const w = nah.select(float(0), gewichtVon(di, dj).mul(z.g));
                    summe.addAssign(z.r.mul(w));
                    gewicht.addAssign(w);
                });
                const la = foveaT
                    .load(pi)
                    .r.mul(OA.fovea)
                    .add(summe.div(gewicht.max(1e-12)).mul(OA.schleier))
                    .toVar();
                // die Blende: das Gesetz an der Karte der Anpassung (÷ k: Leuchtdichte der Welt, E = La × π ÷ 0,18), log-linear
                // zwischen den Stützstellen `v`, 2^v
                const x = T.log2(
                    la
                        .div(VB.k)
                        .mul(Math.PI / 0.18)
                        .max(1e-30)
                )
                    .sub(U.lo)
                    .div(U.schritt)
                    .clamp(0, 7);
                let v = null;
                [U.v0.x, U.v0.y, U.v0.z, U.v0.w, U.v1.x, U.v1.y, U.v1.z, U.v1.w].forEach((vi, i) => {
                    const h = float(1).sub(x.sub(i).abs()).max(0).mul(vi);
                    v = v ? v.add(h) : h;
                });
                return vec4(la, T.exp2(v), 0, 1);
            })()
        );
        class OrtAdaption extends THREE.TempNode {
            constructor() {
                super("float");
                this.updateBeforeType = THREE.NodeUpdateType.FRAME;
                this._generation = 0;
            }
            updateBefore(frame) {
                if (U.an.value === 0) return;
                const r = frame.renderer;
                const sch = realm._schirm();
                const cam = realm.state.camera;
                const ty = Math.tan(((cam && cam.fov ? cam.fov : 75) * Math.PI) / 360),
                    tx = (ty * sch.breite) / Math.max(1, sch.hoehe);
                U.tan.value.set(tx, ty);
                const fw = Math.max(1, Math.round((2 * tx) / OA.gradRad)),
                    fh = Math.max(1, Math.round((2 * ty) / OA.gradRad));
                U.fovea.value.set(fw, fh);
                const [zw, zh] = [Math.ceil(fw / OA.zelle), Math.ceil(fh / OA.zelle)];
                U.zellen.value.set(zw, zh);
                for (const [z, w, h] of [
                    [zF, fw, fh],
                    [zS, zw, zh],
                    [zA, fw, fh],
                ])
                    if (z.width !== w || z.height !== h) {
                        z.setSize(w, h);
                        r.initRenderTarget(z);
                        r._textures.get(z.texture).generation = z.name + ":" + ++this._generation;
                    }
                bild.value = farbe.value;
                const vor = r.getRenderTarget(),
                    mrt = r.getMRT(),
                    rof = r.getRenderObjectFunction(),
                    autoClear = r.autoClear;
                r.setMRT(null);
                r.setRenderObjectFunction(null);
                r.autoClear = true;
                for (const [z, q] of [
                    [zF, qF],
                    [zS, qS],
                    [zA, qA],
                ]) {
                    r.setRenderTarget(z);
                    q.render(r);
                }
                r.setRenderTarget(vor);
                r.setMRT(mrt);
                r.setRenderObjectFunction(rof);
                r.autoClear = autoClear;
                U.laeufe++;
            }
            setup(builder) {
                farbe.build(builder);
                return U.blendeBei(screenUV);
            }
        }
        return new OrtAdaption();
    }

    // DIE ZEITLICHE HOCHSKALIERUNG (K50, TAAU): die Szene rendert in der EINEN Szenen-Skala (`_szeneSkalaWirk`, der
    // Szenen-Pass `setResolutionScale`), die zeitliche Auflösung löst auf die AUSGABE-Auflösung auf. Die Kamera springt je Frame
    // um einen Halton-Versatz in EINGANGS-Pixeln (die Folge des Knotens, `setViewOffset` mit der Eingangs-Größe), jedes
    // Eingangs-Texel trägt so über die Folge eine andere Stelle der Ausgabe. Je Ausgabe-Pixel wiegt der Resolve die 3×3 Texel
    // um seine Stelle nach ihrem Abstand in AUSGABE-Pixeln (exp(−ZEIT_KERN·d²): 7 statt Unreals 2,29 — gemessen schärfer und ruhiger), die Deckung des
    // nächsten Texels wiegt das Gewicht des Jetzt (ein Pixel ohne nahen Abtastpunkt in diesem Frame hält seine Geschichte),
    // die Varianz-Klemme spannt dieselben 3×3 Texel (im Stand ZEIT_GAMMA_RUHE σ: das gröbere Gitter streut weiter). Geschichte und Resolve bleiben rgba16float in der Ausgabe-Auflösung (W7:
    // 11/11/10 posterisierte die Geschichte). DIE VORTIEFE lebt im Kanal a der Geschichte (die Sicht-Tiefe des Vorbilds je
    // Ausgabe-Pixel, float16 relativ 2⁻¹¹ — 0,05 mm Tiefen-Stufe auf 1 m gegen die Disokklusions-Schwelle 0,0005): kein
    // eigenes Tiefen-Ziel der Geschichte, kein Vollbild-Zug je Frame. Ein Größenwechsel der Ausgabe oder ein Kamera-Sprung
    // (`_traaReprojektion`, ZEIT_SPRUNG_M) startet die Geschichte neu, danach läuft sie als Mittel an (K68: das Jetzt wiegt
    // mindestens 1/(n+1)); ein Wechsel der Skala lässt sie stehen (sie lebt in der Ausgabe). Basis ist r184s
    // TRAANode (vendor/TRAANode.js unverändert): Bau, Ziele, Halton-Folge, Kamera-Uniformen und `clearViewOffset` erbt der
    // Knoten, Resolve, Größen und Lauf sind seine. Das Quad nimmt die Klasse des Quads der Post-Kette (`pp._quadMesh`,
    // gate:vendor-anker); fehlt sie, bricht die Kette LAUT.
    _zeitAufloesung(pp, farbe, tiefe, bewegung, kamera) {
        const T = THREE.TSL;
        const Quad = pp && pp._quadMesh && pp._quadMesh.constructor;
        if (typeof Quad !== "function" || typeof THREE.TRAANode !== "function")
            throw new Error("ZEIT-AUFLÖSUNG: Quad der Post-Kette oder TRAANode fehlt (Vendor-Drift)");
        const { texture, uniform } = T;
        const realm = this;
        class ZeitAufloesung extends THREE.TRAANode {
            constructor() {
                super(farbe, tiefe, bewegung, kamera);
                this._zitter = uniform(new THREE.Vector2());
                this._neustart = uniform(1);
                // DAS ANLAUFEN (K68): Frames seit dem Beginn der Geschichte (Größen-Wechsel, Kamera-Sprung `_traaR.sprung`)
                this._anlauf = uniform(0);
                this._kern = uniform(AnazhRealm.ZEIT_KERN);
                // k_jetzt ÷ k_davor: die Belichtung dieses Bilds gegen die des Bilds in der Geschichte (`updateBefore`)
                this._kWechsel = uniform(1);
                this._kDavor = 0;
                // die Unschärfe der Bewegung (spielgang.K4, `_zugangTakt` → `laufPxSetzen`): ab so vielen Ausgabe-Pixeln Bewegung
                // je Bild trägt das Jetzt allein — an r184s `maxVelocityLength`, aus `ZUGANG.laufPxAus`. Eine KONSTANTE des
                // Resolve, nie eine Uniform: an (der Default) ist der Resolve byte-gleich dem ohne Zugang (vp-0611g: die Teilung
                // durch eine Uniform rundete auf 6,2 % der Pixel um 1 LSB); der Wechsel baut den Resolve-Stoff neu.
                this._laufPx = this.maxVelocityLength;
                this._gammaRuhe = uniform(AnazhRealm.ZEIT_GAMMA_RUHE);
                // DAS DECKUNGS-GEDÄCHTNIS (A3b): der Resolve schreibt neben dem Bild je Ausgabe-Pixel, wie oft sein 3×3 eine
                // Deckungs-Kante trug (r8, `FLACKER`) — ein zweites Ziel des Resolve-Quads (MRT, Schlüssel = Name der Textur).
                // DIE GESCHICHTE IST DAS ZIEL DES LETZTEN RESOLVE (G7): zwei solche Ziele wechseln je Frame die Rolle
                // (`updateBefore`), keines wird kopiert. Bis G7 kopierte r184s Weg das Bild in die Geschichte und A3b das
                // Gedächtnis in seine — jede Kopie ein eigener Befehls-Puffer mit Submit außerhalb jedes Pass-Stempels (Radeon,
                // Mess-Wiese, gpu-bank in EINER Welt, 120 Paare: die zwei Kopien 0,69 ± 0,25 ms je Frame, die eine von main
                // 93539122 0,23 ± 0,14). Die Ziele des Vendors (1×1, nie gezeichnet) fallen. EIN Resolve-Stoff liest das Ziel der
                // Lage und schreibt in das andere; er und die Kette lesen es über Texturen, deren Wert wechselt (`updateBefore`,
                // DIE LAGE IST DIE GENERATION). Ein Zweig je Abtastung der Kette kostete den Post-Pass 1,67 → 3,14
                // ms (Radeon, Genesis, Pass-Stempel).
                const zielBau = () => {
                    const z = new THREE.RenderTarget(1, 1, { depthBuffer: false, type: THREE.HalfFloatType, count: 2 });
                    z.name = "TRAANode.resolve";
                    z.textures[0].name = "TRAANode.resolve";
                    z.textures[1].name = "TRAANode.flacker";
                    z.textures[1].type = THREE.UnsignedByteType;
                    z.textures[1].format = THREE.RedFormat;
                    return z;
                };
                this._resolveRenderTarget.dispose();
                this._historyRenderTarget.dispose();
                this._ziele = [zielBau(), zielBau()];
                // die Lage: das Ziel des letzten Resolve (die Geschichte des nächsten); `setSize` des Vendors und der Neubeginn
                // lesen die zwei Rollen-Namen
                this._lage = 0;
                this._historyRenderTarget = this._ziele[0];
                this._resolveRenderTarget = this._ziele[1];
                this._textureNode = T.passTexture(this, this._ziele[0].texture);
                // EIN RESOLVE-STOFF (w14-ankunft-weg, FUND 06.11. `bild-kosten.js:1304`): er liest die Geschichte und ihr
                // Gedächtnis über zwei Texturen, deren Wert die Lage wechselt (`updateBefore`, wie die Kette `_textureNode`) —
                // r184 hält je Paar der Texturen eine Bindegruppe (`createBindings`, Schlüssel = ihre Ids). Bis hier stand je
                // Ziel ein eigener Stoff, der fest das andere las: zwei Knoten-Bauten desselben Programms im ersten Lade-Bild
                // (swiftshader kalt `updateBefore` 593 ms in der längsten Aufgabe).
                const vor = this._ziele[1];
                this._geschichte = texture(vor.textures[0]);
                this._flackerAlt = texture(vor.textures[1]);
                const F = AnazhRealm.FLACKER;
                this._flacker = {
                    kante: uniform(F.kante),
                    rate: uniform(F.rate),
                    an: uniform(new THREE.Vector2(F.an[0], F.an[1])),
                    ruhePx: uniform(F.ruhePx),
                };
                this._versatzIndex = 0;
                this._quad = Object.assign(new Quad(this._resolveMaterial), { name: "TRAA" });
                this._gr = new THREE.Vector2();
            }
            // die Eingangs-Größe, wie r184s Szenen-Pass sie anlegt (PassNode.setSize: CSS-Größe × Pixel-Verhältnis × Skala)
            eingang(aus) {
                const r = this._rend;
                const sp = this.beautyNode.passNode;
                r.getSize(aus);
                const k = r.getPixelRatio() * sp.getResolutionScale();
                return aus.set(Math.floor(aus.x * k), Math.floor(aus.y * k));
            }
            setViewOffset(_w, _h) {
                const e = this.eingang(this._gr);
                super.setViewOffset(e.x, e.y);
                const v = this.camera.view;
                this._zitter.value.set(v.offsetX, v.offsetY);
                // DAS MESS-FENSTER (w27-traa-fenster): ein Schuss der Linse zeigt denselben Blick k-fach vergrößert um die Mitte
                // (cx, cy) des ungefensterten Bilds — das Fenster ist ein Ausschnitt des k-fachen Bilds in Eingangs-Größe, der
                // Halton-Versatz liegt auf ihm, die unverzitterte Projektion des Geschwindigkeits-Passes ist die des Fensters.
                // Nach dem Durchlauf löscht `clearViewOffset` beides: zwischen den Bildern sieht der Takt die ungefensterte Kamera.
                // Die WAHL bleibt die des Spiels: `F.wahl` trägt die ungefensterte, unverzitterte Projektion (`_wahlMatrix`)
                const F = realm.state.messFenster;
                if (F) {
                    F.wahl = (F.wahl || new THREE.Matrix4()).copy(this._originalProjectionMatrix);
                    const [jx, jy] = [v.offsetX, v.offsetY];
                    const [x0, y0] = [F.cx * e.x * F.k - e.x / 2, F.cy * e.y * F.k - e.y / 2];
                    this.camera.setViewOffset(e.x * F.k, e.y * F.k, x0, y0, e.x, e.y);
                    this._originalProjectionMatrix.copy(this.camera.projectionMatrix);
                    this._velocityNode.setProjectionMatrix(this._originalProjectionMatrix);
                    this.camera.setViewOffset(e.x * F.k, e.y * F.k, x0 + jx, y0 + jy, e.x, e.y);
                    F.getragen = (F.getragen || 0) + 1; // der Träger zählt: ein Fenster ohne ihn misst die Linse nie
                }
                // DER VERSATZ DES LAUBS (A3, `_laubVersatz`) gehört zur Folge des Frames: die Halton-Achsen 5 und 7 am Frame
                // seit dem Beginn der Geschichte (ein Neubeginn steht an, wenn ihre Größe nicht die der Ausgabe ist) als Phase, die
                // der Stoff je Pixel dreht (`_laubVersatz`), z die Weite ±LAUB_VERSATZ Eingangs-Pixel. Bis A3b lief er am Index
                // des Zitterns: jedes Ausgabe-Pixel wiegt die Frames nach der Nähe seines Abtastpunkts (`wNah`), so sah jede Phase
                // des Gitters immer dieselben Versätze — ein Raster im Takt des Gitters (Radeon, Tafel-Pose, 256 Frames ohne
                // Klemme: zweiton locker 58 135 → 20 452 px).
                const lu = realm.state.lodUniforms;
                if (lu && lu.uLaubVersatz) {
                    const sch = realm._schirm();
                    const g = this._historyRenderTarget;
                    this._versatzIndex =
                        g.width !== sch.breite || g.height !== sch.hoehe ? 0 : (this._versatzIndex + 1) % 1e6;
                    const o = lu.uLaubVersatz.value;
                    for (let a = 0; a < 2; a++) {
                        const b = a ? 7 : 5;
                        let h = 0;
                        for (let i = this._versatzIndex + 1, f = 1; i > 0; i = Math.floor(i / b))
                            h += (f /= b) * (i % b);
                        o.setComponent(a, h);
                    }
                    o.z = AnazhRealm.LAUB_VERSATZ;
                }
            }
            updateBefore(frame) {
                const r = frame.renderer;
                this._previousCameraWorldMatrix.value.copy(this._cameraWorldMatrix.value);
                this._previousCameraProjectionMatrixInverse.value.copy(this._cameraProjectionMatrixInverse.value);
                this._cameraNearFar.value.set(this.camera.near, this.camera.far);
                this._cameraWorldMatrix.value.copy(this.camera.matrixWorld);
                this._cameraWorldMatrixInverse.value.copy(this.camera.matrixWorldInverse);
                this._cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse);
                const sch = realm._schirm();
                const aus = { x: sch.breite, y: sch.hoehe };
                if (this._needsPostProcessingSync === true) {
                    this.setViewOffset(); // der Versatz in Eingangs-Pixeln (`eingang`)
                    this._needsPostProcessingSync = false;
                }
                const g = this._historyRenderTarget;
                const neu = g.width !== aus.x || g.height !== aus.y;
                this.setSize(aus.x, aus.y);
                const ziel = r.getRenderTarget(),
                    mrt = r.getMRT(),
                    rof = r.getRenderObjectFunction(),
                    autoClear = r.autoClear;
                r.setMRT(null);
                r.setRenderObjectFunction(null);
                r.autoClear = true;
                if (neu)
                    this._ziele.forEach((z) => {
                        r.initRenderTarget(z);
                        // DIE LAGE IST DIE GENERATION: r184 bindet eine getauschte Textur nur neu, wenn die Generation ihrer
                        // Renderer-Daten (beim Anlegen ihre `version`) nicht die gebundene ist (`Bindings._update`,
                        // gate:vendor-anker) — gleiche Versionen hielten die Kette auf dem alten Ziel. JEDES ANLEGEN EINE NEUE
                        // (A230, wie Godray und Ort-Adaption): `setSize` zerstört die GPU-Textur, ohne den Leser zu rufen
                        // (`_destroyRenderTarget`), das Anlegen hebt nur ihre `version`; eine feste Generation je Ziel ließ
                        // jeden Leser, der dasselbe Ziel hielt, ohne neue Bindegruppe auf der zerstörten Ansicht (OMEN Akt
                        // 13683: „Destroyed texture TRAANode.resolve used in a submit“ nach einem Größenwechsel, bis zum Tausch)
                        // (der Zähler entsteht am ersten Anlegen: ein heißer Tausch setzt den Bau des stehenden Knotens neu, ohne
                        // seinen Konstruktor zu rufen, `_zeitGesetzFaden`)
                        this._generation = (this._generation | 0) + 1;
                        r._textures.get(z.texture).generation = "zeit:" + this._generation;
                    });
                this._neustart.value = neu ? 1 : 0;
                const sprung = !!(realm.state._traaR && realm.state._traaR.sprung === true);
                // UNTER DEM LADESCHIRM BEGINNT DIE GESCHICHTE MIT JEDEM BILD NEU (w28-bild-ganz): ein Lade-Bild zeigt, was schon
                // zeichnet — die Geschichte trüge es ins erste Weltbild (GTX 1050, Zweit-Boot: der Boden zeichnete zum ersten Mal im
                // Bild, das den Ladeschirm nahm, und die Wurzeln der Bäume und der Deckel des Fern-Rings schienen durch ihn). Das
                // erste Bild des Spielers ist das Jetzt allein, danach läuft das Mittel an wie nach jedem Sprung.
                const lade = realm._ladeTakt();
                this._anlauf.value = neu || sprung || lade ? 0 : Math.min(this._anlauf.value + 1, 1e6);
                // der Resolve liest das Ziel des letzten Frames (Bild mit Vortiefe, Gedächtnis) und schreibt in das andere,
                // die Kette liest dieses; danach tauschen die zwei die Rolle — keine Kopie (G7)
                const kJetzt = r.toneMappingExposure;
                this._kWechsel.value = this._kDavor > 0 && kJetzt > 0 ? kJetzt / this._kDavor : 1;
                this._kDavor = kJetzt;
                const k = 1 - this._lage;
                this._geschichte.value = this._ziele[this._lage].textures[0];
                this._flackerAlt.value = this._ziele[this._lage].textures[1];
                r.setRenderTarget(this._ziele[k]);
                this._quad.render(r);
                r.setRenderTarget(null);
                realm._schottLesen(r, this, this._ziele[k].texture);
                this._lage = k;
                this._textureNode.value = this._ziele[k].texture;
                this._historyRenderTarget = this._ziele[k];
                this._resolveRenderTarget = this._ziele[1 - k];
                r.setRenderTarget(ziel);
                r.setMRT(mrt);
                r.setRenderObjectFunction(rof);
                r.autoClear = autoClear;
            }
            setup(builder) {
                this._rend = builder.renderer;
                const rp = builder.context.renderPipeline;
                if (rp) {
                    this._needsPostProcessingSync = true;
                    rp.context.onBeforeRenderPipeline = () => {
                        this.setViewOffset();
                    };
                    rp.context.onAfterRenderPipeline = () => this.clearViewOffset();
                }
                if (builder.renderer.reversedDepthBuffer === true || builder.renderer.logarithmicDepthBuffer === true)
                    throw new Error("ZEIT-AUFLÖSUNG: umgekehrte oder logarithmische Tiefe trägt der Resolve nicht");
                this._velocityNode = builder.context.velocity !== undefined ? builder.context.velocity : T.velocity;
                // der EINE Stoff liest die Geschichte und ihr Gedächtnis aus dem Ziel der Lage (G7, `updateBefore`); sein Bau
                // steht als `_stoffBau` für den Wechsel der Lauf-Grenze (`laufPxSetzen`)
                const bau = () => realm._zeitGesetz(this);
                bau();
                this._stoffBau = bau;
                return this._textureNode;
            }
            // die Unschärfe der Bewegung wechselt (`_zugangTakt`): die Konstante des Resolve, sein Stoff neu gebaut — nur beim
            // Wechsel, nie je Bild; vor dem ersten Bau (`setup`) liest der Bau sie selbst
            laufPxSetzen(px) {
                if (px === this._laufPx) return;
                this._laufPx = px;
                if (!this._stoffBau) return;
                this._stoffBau();
                this._resolveMaterial.needsUpdate = true;
            }
        }
        return new ZeitAufloesung();
    }

    // DAS GESETZ DES RESOLVE (`_zeitAufloesung`): der EINE Stoff der zeitlichen Auflösung aus dem Knoten `node` — eine Methode der
    // Welt, nie ein Abschluss im Knoten: der heiße Tausch des Buchs baut ihn am stehenden Knoten neu (`_zeitGesetzFaden`). Bis hier
    // lebte er als Abschluss im `setup` — ein Tausch von bild-kosten.js ließ das Bild am alten Gesetz, die Seite lud neu (≈ 254 s).
    _zeitGesetz(node) {
        const T = THREE.TSL;
        const { Fn, If, float, vec2, vec3, vec4, uv, max, exp, floor, mix, luminance } = T;
        const klemme = (h, lo, hi) => {
            const p = hi.add(lo).mul(0.5);
            const e = hi.sub(lo).mul(0.5).add(1e-7);
            const v = h.sub(p);
            const u = v.div(e).abs();
            const m = max(u.x, u.y, u.z);
            return m.greaterThan(1).select(p.add(v.div(m)), h);
        };
        const ein = node.beautyNode;
        const tief = node.depthNode;
        const { x: nah, y: fern } = node._cameraNearFar;
        const geschichte = node._geschichte;
        const flackerAlt = node._flackerAlt;
        const flackerNeu = T.property("float", "flackerNeu");
        // DAS SCHOTT DER GESCHICHTE (takt 28, 7.12.): die Geschichte ist der EINE Speicher des Bilds über die Bilder — ein nicht
        // endlicher Wert, der in sie fiel, blieb für immer: der Neubeginn (alpha 1) wiegt sie mit 0, und 0 · NaN ist NaN; Bloom,
        // Godrays und die Ort-Adaption lesen ihr Ziel. Gesetz als reine Funktion (Zeile von 960 Pixeln, 41 Bilder/s, Sprung alle
        // 10 s): EIN Abgriff +∞ (oder NaN ohne maxNum) → nach 180 s 960 von 960 Pixeln nicht endlich, 7 280 Bilder in Folge; mit
        // dem Schott 0. Am Eingang fällt ein nicht endlicher Abgriff auf 0, eine nicht endliche Geschichte auf das Jetzt (ungültig),
        // die Ausgabe hält das Format (65 504 = höchstes rgba16float). Der Test liest die Bits des Exponenten: WGSL strich
        // `isNan`/`isInf` (gpuweb #2311, Compiler dürfen NaN/Inf als abwesend annehmen, `x != x` fällt der Optimierung zum Opfer)
        // — IEEE 754 binary32: nicht endlich ⇔ (Bits & 0x7F800000) = 0x7F800000.
        // Band: Unity HDRP „Stop NaNs“ ersetzt NaN/Inf vor der Nachbearbeitung durch 0 (ein eigener Vollbild-Pass) — hier im Resolve.
        // DER RESOLVE IST DAS EINE SCHOTT DER KETTE (takt 29): jeder Leser dahinter (Bloom, Godrays, Ort-Adaption mit ihrem Fernfeld
        // über das ganze Bild, die nächste Geschichte) liest seine Ausgabe — so schottet er JEDEN Eingang, nicht nur das Bild: die
        // Szene (Farbe), die Bewegung (Ziel `bewegung`: ein NaN-Knochen macht `lauf` und damit alpha NaN), die Geschichte und
        // seine eigene Ausgabe (eine Uniform, die nicht endlich kam). Gezählt wird NICHT hier: r184 trägt Atomics nur im Rechen-
        // Pass („Atomic operations are only supported in compute shaders“, WGSLNodeBuilder `getNodeAccess`) — ein Zähler im Resolve
        // machte seine Pipeline ungültig und damit den GANZEN Befehlspuffer des Bilds: Probe 1021 am Markt Luma 0, schwarz 100 %.
        // Die Zählung ist der Zensus der Ziele (`_schottLesen`), ein eigener Rechen-Pass je `SCHOTT_TAKT` Bilder.
        const EXPO = 0x7f800000;
        const nichtEndlich = (v, n = 3) => {
            const e = n === 1 ? T.uint(EXPO) : T[`uvec${n}`](EXPO);
            const b = T.floatBitsToUint(v).bitAnd(e).equal(e);
            return n === 1 ? b : b.any();
        };
        const resolve = Fn(() => {
            const uvA = uv();
            const einGr = vec2(ein.size());
            const ausGr = vec2(1).div(node._invSize);
            const pEin = uvA.mul(einGr);
            const zelle = floor(pEin);
            const jePx = ausGr.div(einGr);
            const hoch = einGr.sub(1);
            const summeW = float(0).toVar();
            const summeC = vec3(0).toVar();
            const m1 = vec3(0).toVar();
            const m2 = vec3(0).toVar();
            const wNah = float(0).toVar();
            const nahD = float(2).toVar();
            const nahT = vec2(0).toVar();
            const fernD = float(-1).toVar();
            const fernT = vec2(0).toVar();
            for (let y = -1; y <= 1; y++)
                for (let x = -1; x <= 1; x++) {
                    const t = zelle.add(vec2(x, y)).clamp(vec2(0), hoch).toVar();
                    const roh = ein.load(t).rgb.toVar();
                    const faellt = nichtEndlich(roh);
                    const c = faellt.select(vec3(0), roh.max(0)).toVar();
                    const d = t.add(0.5).add(node._zitter).sub(pEin).mul(jePx);
                    const w = exp(d.dot(d).mul(node._kern).negate()).toVar();
                    summeW.addAssign(w);
                    summeC.addAssign(c.mul(w));
                    m1.addAssign(c);
                    m2.addAssign(c.mul(c));
                    wNah.assign(max(wNah, w));
                    const tz = tief.load(t).r.toVar();
                    If(tz.lessThan(nahD), () => {
                        nahD.assign(tz);
                        nahT.assign(t);
                    });
                    If(tz.greaterThan(fernD), () => {
                        fernD.assign(tz);
                        fernT.assign(t);
                    });
                }
            const jetzt = summeC.div(max(summeW, 1e-5)).toVar();
            // die Bewegung des nächsten Texels (NDC → UV; Kamera und Ding, `_traaKameraBewegung`), die Geschichte an
            // ihrer Stelle im Vorbild
            // — eine nicht endliche Bewegung steht als 0 (der Pixel zieht mit der Kamera allein, wie ohne Feld)
            const versatzRoh = node.velocityNode.load(nahT.add(0.5)).xy.toVar();
            const fielB = nichtEndlich(versatzRoh, 2).toVar();
            const versatz = fielB.select(vec2(0), versatzRoh.mul(vec2(0.5, -0.5))).toVar();
            const gUV = uvA.sub(versatz).toVar();
            // DIE GESCHICHTE IM k DIESES BILDS (licht-eine-skala): sie trägt L × k des Bilds davor — beim Wechsel der
            // Belichtung × k_jetzt ÷ k_davor (`_kWechsel`, `updateBefore`); die Tiefe in a bleibt
            const histRoh = geschichte.sample(gUV);
            const fielG = nichtEndlich(histRoh.rgb).toVar();
            const hist = vec4(fielG.select(jetzt, histRoh.rgb.mul(node._kWechsel)), histRoh.a).toVar();
            // die Vortiefe des NÄCHSTEN Pixels der Geschichte, nie bilinear: ein Mittel zweier Tiefen an einer Silhouette
            // ist kein Ding (die Ankunft unten läse den Rand eines Stehenden im Zittern als fremd)
            const vorTief = geschichte.load(gUV.mul(ausGr).floor().clamp(vec2(0), ausGr.sub(1))).a;
            const vorD = T.viewZToPerspectiveDepth(vorTief, nah, fern);
            const posV = T.getViewPosition(gUV, vorD, node._previousCameraProjectionMatrixInverse);
            const posW = node._previousCameraWorldMatrix.mul(vec4(posV, 1)).xyz;
            const imBild = gUV.greaterThanEqual(0).all().and(gUV.lessThanEqual(1).all());
            const kante = fernD.sub(nahD).greaterThan(node.edgeDepthDiff);
            // DIE IDENTITÄT DES DINGS (Schlieren, ALTLAST 10): die Geschichte fällt, wenn der Pixel ein ANDERES Ding
            // zeigt — in der Sicht-Tiefe (Meter) gegen die Trennung `ZEIT_TRENNUNG` (FSR 2: Ksep · Kfov · |Eingang|
            // · z). Der Punkt der Geschichte (Vortiefe, unter der Kamera dieses Bilds) liegt NÄHER als alles im 3×3
            // (`frei`: das Ding ging, der Grund kam frei) oder FERNER als alles im 3×3 (`ankunft`: ein Ding trat vor
            // den Grund, dessen Bewegung die Naht nicht kennt — Stufen-Wechsel, Gang ohne Feld). Bis hier urteilte
            // die Disokklusion in der Projektions-Tiefe (r184: 0,0005), bei Nähe 0,1 m ein Sprung von 0,5 % · z je
            // Meter Abstand — 5 % auf 10 m, 20 % auf 40 m: hinter jedem Gehenden am Markt blieb sein Bild als Spur,
            // und wer vor den Grund trat, erschien halb durchsichtig. Wo das Deckungs-Gedächtnis steht (Laub, die
            // Stufen-Blende: Fläche ODER Grund je Bild), ist ein Ding vor dem Grund kein fremdes — dort keine Ankunft.
            const vorZ = node._cameraWorldMatrixInverse.mul(vec4(posW, 1)).z.negate();
            const nahZ = T.perspectiveDepthToViewZ(nahD, nah, fern).negate();
            const fernZ = T.perspectiveDepthToViewZ(fernD, nah, fern).negate();
            // Kfov aus der Projektion (tx, ty = die Diagonale der inversen), |Eingang| aus der Größe der Szene
            const pi = node._cameraProjectionMatrixInverse;
            const trennung = float(AnazhRealm.ZEIT_TRENNUNG)
                .mul(vec3(1, pi.element(0).x, pi.element(1).y).length())
                .mul(einGr.length());
            const frei = nahZ.sub(vorZ).greaterThan(trennung.mul(max(nahZ, vorZ)));
            const phiAlt = node._neustart.equal(0).select(flackerAlt.sample(gUV).r, float(1));
            const ankunft = vorZ
                .sub(fernZ)
                .greaterThan(trennung.mul(max(fernZ, vorZ)))
                .and(phiAlt.lessThan(node._flacker.an.x));
            // der ORT der Geschichte trägt (im Bild, dasselbe Ding); gültig ist sie dazu ohne Neubeginn
            const ort = imBild.and(kante.or(frei.not())).and(ankunft.not());
            const gueltig = ort.and(node._neustart.equal(0)).and(fielG.not());
            const lauf = uvA.sub(gUV).mul(ausGr).length().div(node._laufPx).saturate();
            // DAS DECKUNGS-GEDÄCHTNIS (A3b): eine stochastische Deckung (Laub, Nadeln, Halme, Karten, die Stufen-Blende)
            // zeigt je Frame Fläche ODER Grund. In einem Frame, in dem ihre Lücke das 3×3 verlässt, ist die Box nur Fläche,
            // und die Varianz-Klemme warf das Mittel der Geschichte weg (Radeon, Tafel-Pose, Abstand zum Mittel aus 256
            // Frames ohne Klemme: 4,06 Luma nach 32 Frames, 4,36 nach 256 — es konvergierte nie; ohne Klemme 2,74). Das
            // Gedächtnis je Ausgabe-Pixel ist der gleitende Anteil der Frames (`FLACKER.rate`), in denen sein 3×3 eine
            // DECKUNGS-KANTE trägt (Tiefen-Sprung über `FLACKER.kante` relativ, Δz/z), mit der Geschichte reprojiziert und
            // nur bei einer Disokklusion neu. Wo es über `FLACKER.an` steht, mittelt die Geschichte ungeklemmt — eine Lücke,
            // die das 3×3 eben verließ, bleibt im Mittel. Nur in Ruhe (unter `FLACKER.ruhePx` Bewegung je Frame): ein
            // laufender Blick klemmt wie bisher, und eine Kante, die nur vorbeizieht (ein Tier), hebt das Gedächtnis nicht.
            // EINE KANTE, DIE ZIEHT, IST KEINE DECKUNG: zieht das Ding an der nahen oder fernen Seite der Kante
            // (`ding`, ohne die Kamera) über `ruhePx` Ausgabe-Pixel je Bild, hebt es das Gedächtnis nicht — bis hier hob
            // ein Gehender es bei stehender Kamera, und die Klemme ließ hinter ihm sein Bild stehen
            const dingRoh = max(
                node.velocityNode.ding(nahT.add(0.5)).mul(ausGr).mul(0.5).length(),
                node.velocityNode.ding(fernT.add(0.5)).mul(ausGr).mul(0.5).length()
            ).toVar();
            const fielD = nichtEndlich(dingRoh, 1);
            const dingPx = fielD.select(float(0), dingRoh);
            const deckKante = fernD
                .sub(nahD)
                .div(float(1).sub(nahD).max(1e-6))
                .greaterThan(node._flacker.kante)
                .select(float(1), float(0))
                .mul(float(1).sub(dingPx.div(node._flacker.ruhePx)).saturate());
            // EIN NEUBEGINN (Größe, Aufnahme) startet das Gedächtnis offen: die Geschichte danach ist frisch (das Mittel
            // seit dem Neubeginn, `_anlauf`), die Klemme verwürfe nur gültige Frames; an Flächen ohne Kante klingt es in
            // ~8 Frames ab, ein laufender Blick klemmt wie immer (`ruhe`). Bis G7 trug ein eigenes Ziel das Gedächtnis
            // über den Neubeginn (das des Blicks davor); beim Jetzt (0 | 1) begonnen hielt die Tafel-Pose 49 px Raster.
            flackerNeu.assign(ort.select(mix(phiAlt, deckKante, node._flacker.rate), float(0)));
            const ruhe = float(1).sub(uvA.sub(gUV).mul(ausGr).length().div(node._flacker.ruhePx)).saturate();
            const lass = T.smoothstep(node._flacker.an.x, node._flacker.an.y, phiAlt).mul(ruhe);
            // das Gewicht des Jetzt: Grund 0,05, Unterpixel-Korrektur der Bewegung, mal die Deckung des nächsten Texels
            const phase = versatz.mul(ausGr).fract().abs();
            const pw = max(phase, phase.oneMinus());
            const alpha = float(0.05).add(pw.x.mul(pw.y).oneMinus().div(0.75).mul(0.25)).toVar();
            alpha.mulAssign(wNah);
            // DAS ANLAUFEN (K68): nach dem Beginn der Geschichte ist sie das MITTEL aller Frames seither — das Jetzt
            // wiegt mindestens 1/(n+1). Bis K68 wog der erste Frame (Gewicht 1) nach 32 Frames noch 44 % (0,05 ×
            // Deckung je Frame): die rotierende Dither-Blende stand als Schachbrett im Bild (Radeon, Mess-Wiese,
            // zweiton des ganzen Bilds 0,0228 nach 32 Frames, 0,0037 nach 120).
            const anlauf = float(1).div(node._anlauf.add(1));
            alpha.assign(gueltig.select(max(alpha.add(lauf), anlauf).saturate(), float(1)));
            // die Varianz-Klemme der Geschichte über die 3×3 Eingangs-Texel, wo das Deckungs-Gedächtnis sie nicht löst
            const gamma = mix(float(0.5), node._gammaRuhe, lauf.oneMinus().pow2());
            const mittel = m1.div(9);
            const sigma = m2.div(9).sub(mittel.mul(mittel)).max(0).sqrt().mul(gamma);
            const histC = mix(klemme(hist.rgb, mittel.sub(sigma), mittel.add(sigma)), hist.rgb, lass);
            // die Flimmer-Dämpfung nach Luma (r184 flickerReduction)
            const wJ = alpha.div(luminance(jetzt.div(max(jetzt.x, jetzt.y, jetzt.z).add(1))).add(1));
            const wG = alpha.oneMinus().div(luminance(histC.div(max(histC.x, histC.y, histC.z).add(1))).add(1));
            const ausRoh = jetzt
                .mul(wJ)
                .add(histC.mul(wG))
                .div(max(wJ.add(wG), 1e-5))
                .toVar();
            // DIE AUSGABE IST ENDLICH, WAS AUCH KAM (takt 29): fiel sie dennoch (eine Uniform des Resolve — Zittern, Kern, k-Wechsel —
            // nicht endlich), steht das Jetzt, und ist auch das nicht endlich, Schwarz an DIESEM Pixel — nie im ganzen Bild
            const fielA = nichtEndlich(ausRoh).toVar();
            const aus = fielA.select(nichtEndlich(jetzt).select(vec3(0), jetzt), ausRoh);
            const dMitte = tief.load(zelle.clamp(vec2(0), hoch)).r;
            // die Ausgabe im Format der Geschichte: über 65 504 schriebe rgba16float +∞ (die Geschichte × `_kWechsel` nach einem
            // Sprung der Belichtung) — das nächste Bild fände es als nicht endlich
            return vec4(T.min(aus, vec3(65504)), T.perspectiveDepthToViewZ(dMitte, nah, fern));
        });
        // Bild mit Vortiefe und Gedächtnis als die zwei Ziele des Quads (MRT, Schlüssel = Namen der Texturen). Bis A3b
        // lief der Resolve als `colorNode`: r184 setzt a eines undurchsichtigen Stoffs auf 1 — die Vortiefe lag nie in der
        // Geschichte, die Disokklusion war blind (Radeon, gelesen: a = 1 an jedem Pixel; jetzt die Sicht-Tiefe, −22,5 m).
        node._resolveMaterial.mrtNode = T.mrt({
            "TRAANode.resolve": resolve(),
            "TRAANode.flacker": flackerNeu,
        });
    }

    // DER ZENSUS DER KETTE (das Schott zählt laut, `_zeitGesetz`): je `SCHOTT_TAKT` Bilder zählt EIN Rechen-Pass je Ziel der Kette
    // (`SCHOTT_FAECHER`, in ihrer Folge: Farbe und Bewegung des Szenen-Passes, die Ausgabe des Resolve, die Anpassung des Orts und
    // der Schacht der Godrays — die zwei letzten aus dem Bild davor, nur wenn ihre Stufe zeichnet) die nicht endlichen Pixel EINES
    // Bilds (Bits des Exponenten wie im Resolve) — rohes WGSL am Gerät, ein eigener Befehlspuffer: bricht er, fällt nur er, nie das
    // Bild. Fällt einer, steht „NICHT ENDLICH zuerst <Ziel>“ als ERROR im Log — in der Antwort des Akts, der ihn brachte — und in
    // `bild_kosten.nicht_endlich` (`/akt` → `leistung`): je Ziel die Summe der Zählungen seit dem Laden, `zuerst` das früheste Ziel
    // der Kette in der jüngsten Zählung mit Fall. `szene`/`bewegung` > 0 bei `resolve` 0 heißt: das Schott hielt (der Täter ist ein
    // Stoff des Szenen-Passes); `resolve` > 0 heißt: das Schott brach. Die gesunde Welt trägt überall 0. Kosten: ≈ 2 · 10⁶
    // Lesungen je Zählung bei 1080p, einmal in 60 Bildern.
    // DAS GPU-GEDÄCHTNIS (schnee6 8.12.): ein Satz roher WebGPU-Objekte (Pipeline, Layout, Puffer) ist ein GEDÄCHTNIS seines Gesetzes —
    // sein Schlüssel trägt jede Eingabe: das Gerät UND den Text des Gesetzes (WGSL). Bis hier merkten fünf Orte ihren Satz nur je
    // Gerät (Panorama, Schott, Sicht-Tiefe, Tiefen-Abbild; die Wahl trug den Text): ein heißer Tausch ließ die ALTE Pipeline gegen
    // die Bindungen des NEUEN Gesetzes laufen — schnee4 an :4496, 3 statt 4 Bindungen, je Takt ≈ 5,1 MB liegen, das Gerät verloren.
    // Wechselt der Schlüssel, gibt der Griff jeden Puffer des alten Satzes frei (W3C WebGPU: `destroy()` statt GC für
    // vorhersehbare Freigabe; Microsoft TDR: ein Bild über 2 s kostet das Gerät) und baut nach dem Gesetz von jetzt. `halter[feld]`
    // trägt den Satz (die Leser behalten ihren Namen), `schluessel` ist eine Liste, verglichen Glied für Glied.
    _gpuGedaechtnis(halter, feld, schluessel, bau) {
        const alt = halter[feld];
        const k = alt && alt.__gesetz;
        if (k && k.length === schluessel.length && k.every((x, i) => x === schluessel[i])) return alt;
        if (alt) AnazhRealm._gpuFreigeben(alt);
        halter[feld] = null;
        const neu = bau();
        Object.defineProperty(neu, "__gesetz", { value: schluessel.slice(), enumerable: false, configurable: true });
        halter[feld] = neu;
        return neu;
    }

    _schottLesen(r, node, aus) {
        const F = AnazhRealm.SCHOTT_FAECHER;
        let S = this._schott;
        if (!S || !S.summe || Object.keys(S.summe).join() !== F.join())
            S = this._schott = {
                bild: 0,
                liest: false,
                kaputt: null,
                gpu: null,
                summe: Object.fromEntries(F.map((f) => [f, 0])),
                letzt: null,
                zuerst: null,
                faelle: 0,
            };
        if (++S.bild % AnazhRealm.SCHOTT_TAKT !== 0 || S.liest || S.kaputt) return;
        try {
            const be = r.backend;
            const dev = be && be.device;
            if (!dev || typeof GPUBufferUsage === "undefined") return;
            const sp = this.state.scenePass;
            const U = this._ortAdaptionU;
            const G = this.state.godrayUniforms;
            const quelle = {
                szene: node.beautyNode && node.beautyNode.value,
                bewegung: sp && sp.getMRT() && sp.getMRT().has("bewegung") ? sp.getTexture("bewegung") : null,
                resolve: aus,
                ort: U && U.an.value !== 0 && U.ziele ? U.ziele.anpassung.texture : null,
                godray: G && G.strength.value !== 0 && G.stufe ? G.stufe.ziel.texture : null,
            };
            const code = `@group(0) @binding(0) var bild: texture_2d<f32>;
@group(0) @binding(1) var<storage, read_write> zahl: array<atomic<u32>, 8>;
@group(0) @binding(2) var<uniform> fach: vec4<u32>;
@compute @workgroup_size(8, 8)
fn zensus(@builtin(global_invocation_id) g: vec3<u32>) {
    let gr = textureDimensions(bild);
    if (g.x >= gr.x || g.y >= gr.y) { return; }
    let e = vec4<u32>(0x7f800000u);
    if (any((bitcast<vec4<u32>>(textureLoad(bild, g.xy, 0)) & e) == e)) { atomicAdd(&zahl[fach.x], 1u); }
}`;
            // der Satz des Zensus ist ein Gedächtnis seines Gesetzes (`_gpuGedaechtnis`): Gerät und Text im Schlüssel
            const P = this._gpuGedaechtnis(S, "gpu", [dev, code], () => {
                const C = GPUShaderStage.COMPUTE;
                const layout = dev.createBindGroupLayout({
                    label: "schott:zensus",
                    entries: [
                        { binding: 0, visibility: C, texture: { sampleType: "unfilterable-float" } },
                        { binding: 1, visibility: C, buffer: { type: "storage" } },
                        { binding: 2, visibility: C, buffer: { type: "uniform" } },
                    ],
                });
                const zahl = dev.createBuffer({
                    label: "schott:zahl",
                    size: 32,
                    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
                });
                return {
                    dev,
                    layout,
                    pipe: dev.createComputePipeline({
                        label: "schott:zensus",
                        layout: dev.createPipelineLayout({ label: "schott:zensus", bindGroupLayouts: [layout] }),
                        compute: {
                            module: dev.createShaderModule({ label: "schott:zensus", code }),
                            entryPoint: "zensus",
                        },
                    }),
                    zahl,
                    lesen: dev.createBuffer({
                        label: "schott:lesen",
                        size: 32,
                        usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
                    }),
                    fach: F.map((f, i) => {
                        const b = dev.createBuffer({
                            label: "schott:" + f,
                            size: 16,
                            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
                        });
                        dev.queue.writeBuffer(b, 0, new Uint32Array([i, 0, 0, 0]));
                        return b;
                    }),
                };
            });
            dev.queue.writeBuffer(P.zahl, 0, new Uint32Array(8));
            const enc = dev.createCommandEncoder({ label: "schott:zensus" });
            const pass = enc.beginComputePass({ label: "schott:zensus" });
            pass.setPipeline(P.pipe);
            const gezaehlt = [];
            F.forEach((f, i) => {
                const t = quelle[f];
                const g = t && be.get(t);
                const tex = g && g.texture;
                if (!tex || !tex.width) return;
                pass.setBindGroup(
                    0,
                    dev.createBindGroup({
                        layout: P.layout,
                        entries: [
                            {
                                binding: 0,
                                resource: tex.createView({ dimension: "2d", mipLevelCount: 1, arrayLayerCount: 1 }),
                            },
                            { binding: 1, resource: { buffer: P.zahl } },
                            { binding: 2, resource: { buffer: P.fach[i] } },
                        ],
                    })
                );
                pass.dispatchWorkgroups(Math.ceil(tex.width / 8), Math.ceil(tex.height / 8));
                gezaehlt.push(f);
            });
            pass.end();
            enc.copyBufferToBuffer(P.zahl, 0, P.lesen, 0, 32);
            dev.queue.submit([enc.finish()]);
            S.liest = true;
            P.lesen.mapAsync(GPUMapMode.READ).then(
                () => {
                    const z = new Uint32Array(P.lesen.getMappedRange().slice(0));
                    P.lesen.unmap();
                    S.liest = false;
                    const d = Object.fromEntries(gezaehlt.map((f) => [f, z[F.indexOf(f)]]));
                    S.letzt = d;
                    for (const f of gezaehlt) S.summe[f] += d[f];
                    const zuerst = gezaehlt.find((f) => d[f] > 0);
                    if (!zuerst) return;
                    S.faelle++;
                    const neu = zuerst !== S.zuerst;
                    S.zuerst = zuerst;
                    if (!neu && !Number.isInteger(Math.log10(S.faelle))) return;
                    this.log(
                        `NICHT ENDLICH zuerst ${zuerst}: ${gezaehlt.map((f) => `${f} ${d[f]}`).join(" · ")} Pixel in einem Bild (Zählung ${S.faelle} mit Fall) — ${d.resolve > 0 ? "DAS SCHOTT DES RESOLVE BRACH" : "das Schott des Resolve hielt sie"}${this._tauschLauf ? "; im Tausch " + this._tauschLauf.was : ""}`,
                        "ERROR"
                    );
                },
                (e) => {
                    S.liest = false;
                    S.kaputt = String((e && e.message) || e);
                }
            );
        } catch (e) {
            // der Zensus bricht nie das Bild: er steht still, beim Namen
            S.kaputt = String((e && e.message) || e);
            this.log(`DER ZENSUS DER KETTE steht: ${S.kaputt}`, "ERROR");
        }
    }

    // DER FADEN DER ZEITLICHEN AUFLÖSUNG (`STAMM_FAEDEN`, Erlang `code_change` wie `stammTausch`): nach dem Tausch von bild-kosten.js
    // nimmt der STEHENDE Knoten die Methoden seiner Klasse von jetzt (`_zeitAufloesung`; Ziele, Geschichte, Lage und Gedächtnis
    // bleiben, ein neues Feld kommt dazu), liest die Bewegung je Pixel aus ihrem Gesetz von jetzt (`_traaKameraBewegung`) und baut
    // seinen Stoff aus dem Gesetz von jetzt (`_zeitGesetz`) — die Kette bleibt, nichts lädt neu. Bis hier war der Resolve ein
    // Abschluss im `setup`: ein Tausch des Buchs hielt das Bild am alten Gesetz oder lud die Seite neu (Ankunft ≈ 254 s).
    _zeitGesetzFaden() {
        const n = this.state.traaNode,
            sp = this.state.scenePass,
            pp = this.state.postProcessing;
        if (!n || !sp || !pp || !n._resolveMaterial) return;
        const mrt = sp.getMRT();
        const feld = mrt && mrt.has("bewegung") ? sp.getTextureNode("bewegung") : null;
        Object.assign(n.velocityNode, this._traaKameraBewegung(THREE.TSL, sp.getTextureNode("depth"), feld));
        const neu = this._zeitAufloesung(pp, n.beautyNode, n.depthNode, n.velocityNode, n.camera);
        Object.setPrototypeOf(n, Object.getPrototypeOf(neu));
        for (const k of Object.keys(neu)) if (!(k in n)) n[k] = neu[k];
        neu._ziele.forEach((z) => z.dispose());
        neu._resolveMaterial.dispose();
        n._stoffBau = () => this._zeitGesetz(n);
        n._stoffBau();
        n._resolveMaterial.needsUpdate = true;
    }

    // DAS AUSGABE-ZIEL DER SZENE IN 32 BIT (0910-1 B, Host-VRAM Runde 2): r184s Szenen-Pass legt `output` als rgba16float an
    // (8 Byte je Pixel, 15,8 MB bei 1080p). Sein Inhalt ist lineares HDR-Licht ≥ 0, und der Kanal a steht an jedem Ort auf 1
    // (der Ziel-Zensus, 07.10.): TRAA reicht `currentColor.a` nur durch (vendor/TRAANode.js clipAABB), kein Leser wertet ihn.
    // rg11b10ufloat trägt dieselben drei Kanäle in 4 Byte (−7,9 MB) mit 6/6/5 Bit Mantisse — für das EINE Bild eines Frames, das
    // jedes Fragment gedithert schreibt (`_ausgabeDither`). Auflösung und Geschichte bleiben rgba16float: dort summiert die zeitliche
    // Auflösung über 32 Frames, und rg11b10 posterisierte die Wolken zu Höhenlinien (W7, alle drei in 11/11/10). Ohne das
    // Geräte-Feature `rg11b10ufloat-renderable` bleibt `output` rgba16float — LAUT (WARN mit Grund und Zahl, und der Ziel-Zensus
    // nennt das Format), nie still.
    _ausgabeFormat(szenePass) {
        const rend = this.state.renderer;
        const be = rend && rend.backend;
        const ziel = szenePass && szenePass.renderTarget;
        if (!ziel || !ziel.texture) return;
        const dev = be && be.isWebGPUBackend === true ? be.device : null;
        if (!(dev && dev.features && dev.features.has("rg11b10ufloat-renderable"))) {
            this.state._ausgabeFormat = "rgba16float";
            this.log(
                "AUSGABE: rg11b10ufloat ist auf diesem Gerät nicht renderbar (Feature rg11b10ufloat-renderable fehlt) — das Szenen-Ziel " +
                    "bleibt rgba16float, +7,9 MB bei 1080p",
                "WARN"
            );
            return;
        }
        // r184 `PassNode.setup` schreibt bei jedem Bau `texture.type = renderer.getOutputBufferType()` (rgba16float) — das Format
        // gehört diesem EINEN Pass, nicht dem Renderer (dessen Typ legt auch das Rahmen-Ziel des Direktpfads an, RGBA: dort gibt es
        // kein 11/11/10). Der Pass stellt es darum nach seinem eigenen Bau.
        const P = Object.getPrototypeOf(szenePass);
        szenePass.setup = function (builder) {
            const o = P.setup.call(this, builder);
            this.renderTarget.texture.type = THREE.UnsignedInt101111Type;
            this.renderTarget.texture.format = THREE.RGBFormat;
            return o;
        };
        ziel.texture.type = THREE.UnsignedInt101111Type;
        ziel.texture.format = THREE.RGBFormat;
        this.state._ausgabeFormat = "rg11b10ufloat";
        this.state._ausgabeVersatz = this._uniformHeimatTeilen({ v: THREE.TSL.uniform(0) }).v;
        this._ausgabeSonde(dev);
    }

    // DIE DITHERUNG DES SZENEN-ZIELS (w4-ferne-blau): 6/6/5 Bit Mantisse teilen jede glatte Rampe — Wolke, Himmel, Dunst — in
    // Stufen von 1/64 bzw. 1/32 ihres Werts (die Wolken-Decke am Kopf 715754fc in Höhenlinien je 1–2 Ausgabe-Stufen, Blau doppelt
    // so grob), und weil das Gerät gegen null rundet, fällt der Fehler je Pixel in jedem Frame gleich: die zeitliche Auflösung
    // mittelt ihn nie weg. Darum trägt jedes Fragment des Szenen-Passes vor dem Schreiben (u − Versatz) ulp seines Kanals, u aus
    // dem Interleaved-Gradient-Rauschen der Stufen-Blende (`__phytoCore.lodDitherIGN`, quer gelesen, rotiert mit `uDitherT`).
    // Der Versatz ist die Rundung des Geräts (`_ausgabeSonde`): gegen null 0, zum nächsten ½ — so ist jeder geschriebene Wert im
    // Mittel das Licht selbst (E[⌊x/q + u⌋] = x/q), für JEDEN Leser des Ziels; über die 32 Frames der Geschichte liest die
    // Auflösung es ohne Stufe. DIE EINE STELLE ist der Eintrag `output` des MRT des Szenen-Passes (`_ensurePostProcessing`): unter
    // einem MRT schreibt r184 (`NodeMaterial.setup`) jeden Stoff über den MRT-Knoten ins Ziel — das `getOutput` im Kontext des
    // Passes (w4-ferne-blau) erreichte nur die Stoffe mit eigenem `outputNode`: zwei Phasen änderten 2,4 % der Pixel statt des
    // ganzen Bilds, die übrigen schrieben ohne Ausgleich, gegen null gerundet (heil-w4-ferne-blau, gate:ziel-zensus RUNDUNG: 0,024
    // → 0,758). `farbe` ohne 11/11/10 unverändert. Bis w4-ferne-blau hob ein Ausgleich nach dem Lesen das Mittel (E[1/m] des
    // Gesetzes, 0,56 % / 1,13 %) — nur in der Post-Kette, der Spiegel des Wassers las das Ziel ohne ihn.
    _ausgabeDither(farbe) {
        const versatz = this.state._ausgabeVersatz;
        if (this.state._ausgabeFormat !== "rg11b10ufloat" || !versatz) return farbe;
        const T = THREE.TSL;
        const fc = T.screenCoordinate;
        const u = T.fract(
            T.float(52.9829189)
                .mul(T.fract(fc.y.mul(0.06711056).add(fc.x.mul(0.00583715))))
                .add(this._ensureLodUniforms().uDitherT)
        );
        const c = farbe.rgb.max(T.vec3(0));
        const ulp = T.exp2(T.floor(T.log2(c.max(T.vec3(2 ** -14)))).sub(T.vec3(6, 6, 5)));
        return T.vec4(c.add(ulp.mul(u.sub(versatz))).max(T.vec3(0)), farbe.a);
    }

    // DIE RUNDUNG DES GERÄTS (0910-1 B): GTX 1060 und Radeon 890M runden beim Schreiben in 11/11/10 GEGEN NULL (Sonde: 1 + ¾ ulp
    // → 1,0; W7 sah es auf der Radeon in der Geschichte) — ohne Ditherung fehlte je Kanal im Mittel ein halbes ulp, das Bild
    // wurde 0,2–0,7 Luma-Stufen dunkler und gelber (gemessen OMEN, 16 Blicke, A/B gegen rgba16float). Die Sonde schreibt 1 + ¾ ulp
    // in ein 1×1-Ziel und liest zurück: rundet das Gerät gegen null, dithert das Ziel um u · ulp, rundet es zum nächsten, um
    // (u − ½) · ulp (`_ausgabeVersatz`).
    _ausgabeSonde(dev) {
        const st = this.state;
        const tex = dev.createTexture({
            label: "ausgabe-sonde",
            size: [1, 1],
            format: "rg11b10ufloat",
            usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
        });
        const modul = dev.createShaderModule({
            label: "ausgabe-sonde",
            code:
                "@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {\n" +
                "    let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));\n" +
                "    return vec4f(p * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0), 0.0, 1.0);\n" +
                "}\n" +
                "@fragment fn fs() -> @location(0) vec4f { return vec4f(1.01171875, 1.01171875, 1.0234375, 1.0); }\n",
        });
        // ihre Pipeline entsteht asynchron (w16-lade-atem: der PSO-Vorbau — eine synchrone hält den GPU-Prozess vor dem Bild)
        const buf = dev.createBuffer({
            label: "ausgabe-sonde",
            size: 256,
            usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
        });
        return dev
            .createRenderPipelineAsync({
                label: "ausgabe-sonde",
                layout: "auto",
                vertex: { module: modul, entryPoint: "vs" },
                fragment: { module: modul, entryPoint: "fs", targets: [{ format: "rg11b10ufloat" }] },
                primitive: { topology: "triangle-list" },
            })
            .then((pipe) => {
                const enc = dev.createCommandEncoder({ label: "ausgabe-sonde" });
                const pass = enc.beginRenderPass({
                    label: "ausgabe-sonde",
                    colorAttachments: [
                        { view: tex.createView(), loadOp: "clear", clearValue: [0, 0, 0, 0], storeOp: "store" },
                    ],
                });
                pass.setPipeline(pipe);
                pass.draw(3);
                pass.end();
                enc.copyTextureToBuffer({ texture: tex }, { buffer: buf, bytesPerRow: 256 }, [1, 1]);
                dev.queue.submit([enc.finish()]);
                return buf.mapAsync(GPUMapMode.READ);
            })
            .then(() => {
                const w = new Uint32Array(buf.getMappedRange())[0];
                buf.unmap();
                // R: Mantisse Bit 0–5 über 1 + ¾ ulp: 0 = gegen null, 1 = zum nächsten
                const nullRund = (w & 0x3f) === 0;
                st._ausgabeRundung = nullRund ? "gegen null" : "zum nächsten";
                st._ausgabeVersatz.value = nullRund ? 0 : 0.5;
                this.log(
                    `AUSGABE: rg11b10ufloat, das Gerät rundet ${st._ausgabeRundung} — die Ditherung trägt (u − ${st._ausgabeVersatz.value}) ulp`,
                    "INFO"
                );
            })
            .catch((e) => {
                this.log(
                    "AUSGABE: die Rundungs-Sonde fiel (" +
                        ((e && e.message) || e) +
                        ") — die Ditherung nimmt gegen null an",
                    "WARN"
                );
            })
            .finally(() => {
                tex.destroy();
                buf.destroy();
            });
    }

    // DIE EINE SZENEN-SKALA (K50): die interne Auflösung der Szene relativ zur Ausgabe — `state.szeneSkala` (der Regler
    // „Szene-Auflösung“ im Menü, im Snapshot), sonst die in DIESER Sitzung an der GPU-Zeit eingemessene (`_geraeteMessung`,
    // `_szeneSkalaMessen` — kein Gedächtnis über das Laden hinaus), sonst `SZENE_SKALA`. Sie lebt nur mit der zeitlichen
    // Auflösung: ohne sie (Holz kienspan) gibt es keinen Hochskalierer, die Szene rendert in der Ausgabe-Auflösung.
    _szeneSkalaWirk() {
        if (this._standbildWunsch && this._standbildWunsch.voll) return 1; // das verlangte Standbild rendert voll (`standbild`)
        return this._szeneSkalaSpiel();
    }
    // DIE SKALA DES SPIELS an diesem Gerät (ohne den Wunsch eines Standbilds und ohne den Halter einer Linse, der nur
    // `_szeneSkalaWirk` umhüllt): das Maß „Schärfe wie im Spiel“ (erleben.bild.kamera S1, `_standbildReiheBuchen`) liest sie
    _szeneSkalaSpiel() {
        if (!this.state._traa) return 1;
        const s = this.state.szeneSkala;
        const g = this._geraeteMessung ? this._geraeteMessung.skala : null;
        const w = s != null && Number.isFinite(+s) ? +s : g != null ? g : AnazhRealm.SZENE_SKALA;
        return Math.max(AnazhRealm.SZENE_SKALA_MIN, Math.min(1, w));
    }

    // DER ZUGANG IM BILD (spielgang.K4), je Bild aus `_loopRender`: der Stand `state.zugang` (Einstellungen › Ton & Sicht, im
    // Snapshot) ist die EINE Quelle, die Kette liest ihn hier — die Farbsicht (`farbsicht`: die Art, ihr Fehler und Schub aus
    // `_farbsichtMatrix`; ihre Ausgabe der Kette nur, wenn eine Art gewählt ist) und die Unschärfe der Bewegung: sie IST die
    // Geschichte der zeitlichen Auflösung, die einem bewegten Pixel bis `maxVelocityLength` (r184: 128 px je Bild) nachzieht;
    // aus (`unschaerfe` false) weicht sie ab `ZUGANG.laufPxAus` Ausgabe-Pixeln Bewegung je Bild ganz dem Jetzt (die Konstante
    // des Resolve, `laufPxSetzen`). Alles nur beim Wechsel: aus ist die Kette der Graph ohne Zugang, Knoten für Knoten.
    _zugangTakt(ppu) {
        const Z = this.state.zugang || {};
        // DAS AUGE DER ART (`_augeDerArt`) geht der Farbsicht vor: die Kette zeichnet dann durch die Zapfen seines Taxons
        const auge = this.state.augeDerArt || null;
        const art = auge
            ? "auge:" + auge.taxon
            : AnazhRealm.FARBSICHT.arten.includes(Z.farbsicht)
              ? Z.farbsicht
              : "aus";
        const pp = this.state.postProcessing;
        if (pp && ppu && ppu.ausgabe && ppu._farbArt !== art) {
            const m = auge ? null : AnazhRealm._farbsichtMatrix(art);
            if (m) (ppu.farbFehler.value.set(...m.fehler), ppu.farbSchub.value.set(...m.schub));
            if (auge) ppu.augeBild.value.set(...auge.bild[0], ...auge.bild[1], ...auge.bild[2]);
            const ziel = auge ? ppu.ausgabe.auge : m ? ppu.ausgabe.farbsicht : ppu.ausgabe.aus;
            if (pp.outputNode !== ziel) {
                pp.outputNode = ziel;
                pp.needsUpdate = true;
            }
            ppu._farbArt = art;
        }
        const traa = this.state.traaNode;
        if (traa && traa.laufPxSetzen)
            traa.laufPxSetzen(Z.unschaerfe === false ? AnazhRealm.ZUGANG.laufPxAus : traa.maxVelocityLength);
    }

    // DAS AUGE DER ART (auge-der-art, tetrapoda SINNES_GESETZ): die Welt durch die Zapfen eines Taxons (`canidae` · `cervidae` ·
    // `ursidae` · `haplorhini` · `apis` …) oder `null` = das Auge des Spielers. Der EINE Schreiber von `state.augeDerArt`;
    // ein Taxon ohne Gesetz bricht beim Namen (fail-closed). Gelesen von `_zugangTakt` (die Ausgabe der Kette) — der Richter
    // ist das Bildpaar an derselben Pose (Mensch ↔ Art).
    _augeDerArt(taxon) {
        if (taxon == null) return (this.state.augeDerArt = null);
        const K = globalThis.__tetrapodaCore;
        const F = K && K.augeFang ? K.augeFang(taxon, AnazhRealm.FARBSICHT.lms) : null;
        if (!F)
            throw new Error("AUGE DER ART: das Taxon " + taxon + " trägt kein Gesetz (tetrapoda SINNES_GESETZ.taxa)");
        return (this.state.augeDerArt = F);
    }

    // DAS AUGE DER NACHT ALS EIN GLIED (K66, w28-brand-kern; `NACHT_AUGE`): ohne Farbe → die Uniform der Nacht (0 = Tag … 1 =
    // Nacht, EIN Schreiber `_dayNightApplyDirectionalLight` über die Post-Kette); mit `farbe` → der Versatz, den das Auge ihr
    // gibt (zum Grau ihrer Leuchtdichte, × Stäbchen-Anteil × Nacht — die Post-Kette addiert ihn). `vor`: der Ton, den das Auge
    // als `farbe` SIEHT (seine Umkehr — die Leuchtdichte bleibt unter dem Auge gleich, also derselbe Stäbchen-Anteil s:
    // (farbe − L·s)/(1 − s)). Leser der Umkehr: die Flamme des Brands (`_brandFlammenZeichnen`) — sie leuchtet in der
    // Leuchtdichte der Flamme (fachwerk `FEUER_LEUCHTDICHTE` ÷ `EINHEIT_LX`, licht-eine-skala P8; bis dahin ein Bild-Ton
    // `ziel` ÷ Belichtung) — und die Klasse Erscheinung (`_erscheinung`). Ohne Umkehr nahm das Auge ihr 30 % der Farbe.
    _nachtAuge(farbe, vor) {
        const [T, NA] = [THREE.TSL, AnazhRealm.NACHT_AUGE];
        const nacht = this._nachtAugeU || (this._nachtAugeU = T.uniform(0));
        if (!farbe) return nacht;
        // DIE LEUCHTDICHTE DER WELT (licht-eine-skala): die Post-Kette reicht das vor-belichtete Bild (L × k, `_vorBelichtung`),
        // ein Stoff im Szenen-Pass (`vor`: Flamme, Tor) seinen Ton vor der EINEN Stelle — dort ist er schon L
        const lin = (l) => (vor ? l : l.div(this._vorBelichtung().k));
        // der Stäbchen-ANTEIL eines Pixels der photopischen Leuchtdichte l: das mesopische Band der Leuchtdichte …
        const sVon = (l) => {
            const zapfen = T.log(
                lin(l).mul(T.float(__weltLicht.EINHEIT_LX)).max(T.float(NA.staebchenCd)).div(T.float(NA.staebchenCd))
            )
                .div(T.float(Math.log(NA.zapfenCd / NA.staebchenCd)))
                .clamp(0, 1);
            // NUR AUS DER LEUCHTDICHTE DER SZENE (nacht5 8.12.; CIE 191:2010, Kirk & O'Brien 2011 „Perceptually Based Tone Mapping
            // for Low-Light Conditions“: der Anteil der Stäbchen folgt der Netzhaut, nie dem belichteten Pixel). Bis hier blendete
            // ein zweiter Term (`bildZapfen`, w28-glut-nacht) jedes Pixel, das die Blende der Nacht über Mittelgrau hob, zum
            // Zapfen-Sehen: der Boden 20 m vor der Laterne (≈ 0,003 cd/m², tief skotopisch) stand unter k ≈ 43 000 in VOLLER Farbe —
            // ein flaches Orange über den ganzen Platz (Studio bild, nacht4-k0). Die Quellen selbst (Flamme 15 000 cd/m², Glut,
            // Fenster) liegen über `zapfenCd` oder gehen über die Umkehr (`vor`): ihnen nimmt das Auge nichts.
            return T.float(1).sub(zapfen).mul(nacht);
        };
        // DAS GRAU DER STÄBCHEN IST SKOTOPISCH (w28-glut-nacht; CIE 191:2010: L_mes = m·L_p + (1 − m)·L_s): die Stäbchen sehen
        // Rot-Orange kaum (V′, Gipfel 507 nm) — ihr Grau ist die skotopische Leuchtdichte der Farbe (`NACHT_AUGE.skotopisch`),
        // in der Stärke `NACHT_AUGE.staebchenStaerke` (ihr Anker steht an der Tafel). Feuerschein hebt das Grau um sein S/P-Verhältnis
        // weniger, Gelb-Grün und Rot stehen nachts dunkler, Blau heller (Purkinje). Der Stäbchen-ANTEIL bleibt photopisch.
        // DAS GRAU DER STÄBCHEN TRÄGT DEN TON DER NACHT (nacht-farbe, `NACHT_AUGE.ton`): das skotopische Sehen ist farblos, das
        // Bild der Nacht steht doch kühl, nie neutral grau — die Verschiebung zum Blau der Profis (Jensen u. a. 2001, „A
        // Physically-Based Night Sky Model“; Thompson, Shirley, Ferwerda 2002, „A Spatial Post-Processing Algorithm for Images
        // of Night Scenes“). Ihr Ton ist der EINE Ton der Nacht des Gesetzes (foundry-core `ATMO_GESETZ.nacht.mond`, der
        // Purkinje-Mond 0x9fb8dc, auf Leuchtdichte 1): das Grau behält seine Leuchtdichte, nur sein Ton wird der der Nacht. Bis
        // hier mischte das Auge jedes Pixel zu NEUTRALEM Grau — Dächer, Gras, Turm und Himmel ohne jedes Blau, die Sättigung des
        // Himmels 0,001 (GTX 1050, Fresnid Uhr 0,02, die Kamera des Koordinators).
        const w = NA.skotopisch.map((g) => g * NA.staebchenStaerke);
        const ton = T.vec3(NA.ton[0], NA.ton[1], NA.ton[2]);
        const wTon = w[0] * NA.ton[0] + w[1] * NA.ton[1] + w[2] * NA.ton[2];
        const skot = farbe.dot(T.vec3(w[0], w[1], w[2]));
        // DIE UMKEHR: gesehen = f·(1 − s) + ton·skot(f)·s mit s am Urbild f; skot ist linear → skot(f) = skot(gesehen) ÷ (1 − s +
        // s·(w·ton)). Die Leuchtdichte bleibt unter dem skotopischen Grau NICHT gleich (ein dunkles Rot verliert sie): s am gesehenen
        // Ton gelesen schoss über (Linse (j) TOR Dunkelrot 93 → 119) — der Anteil folgt dem Urbild in `umkehrSchritte` Schritten.
        // EXAKT IN ZWEI TEILEN (nacht-farbe): gesehen = a·ton + d mit a = skot(gesehen) ÷ (w·ton) und skot(d) = 0 — den Ton der
        // Nacht zeigt das Auge bei JEDEM Anteil (Urbild a·ton ÷ (1 − s + s·w·ton)), die Buntheit d nur mit den Zapfen (Urbild
        // d ÷ (1 − s), geklemmt bei 0,1: was das Auge nicht zeigt, wird nie über das Zehnfache gehoben). Bis hier klemmte der
        // Nenner den GANZEN Ton: bei s > 0,9 sank auch die Leuchtdichte mit (1 − s) ÷ 0,1 — der schwache Stern verlor sein Licht.
        if (vor) {
            const a = skot.div(wTon);
            const d = farbe.sub(ton.mul(a));
            const ur = (s) =>
                ton
                    .mul(a.div(T.float(1).sub(s).add(s.mul(wTon))))
                    .add(d.div(T.float(1).sub(s).max(0.1)))
                    .max(0);
            let s = sVon(T.luminance(farbe));
            for (let i = 0; i < NA.umkehrSchritte; i++) s = sVon(T.luminance(ur(s)));
            return ur(s);
        }
        const s = sVon(T.luminance(farbe));
        return ton.mul(skot).sub(farbe).mul(s);
    }

    // DIE KLASSE ERSCHEINUNG (licht-eine-skala P8; EIN Mechanismus, DIESE Stelle): was kein Datum einer Quelle trägt, sondern
    // einen BILDWERT, steht im Maß des Auges — sein Wert ÷ die Belichtung des Bilds, vor dem Auge der Nacht (seine Umkehr,
    // `_nachtAuge`). Sie hat genau ZEHN Mitglieder: die Mond-Scheibe (`_mondPhase`, das Auge an der Scheibe) · das Zielbild der Tor-Membran (`_membranGraph`) · Filigran · Saum ·
    // Scheibe (die Stoffe der Tore ohne Licht-Antwort) · Rahmen-Glut · Tor-Beschläge (ihr Emissiv, `_foundryTreeMaterial`,
    // im Bau-Satz je Ecke) · die Aura der Kreatur · der Platzhalter eines Mitspielers · sein Namensschild (die Korrektur der
    // Daten-Leser: bis hier „acht“, das Schild trug seine Canvas-Karte roh in die Skala). Der REST OHNE GESETZ ist genau einer:
    // das Tierauge (tetrapoda, Emissiv ohne Quellen-Datum) geht durch dieselbe Stelle, ist aber kein Mitglied — offen, bis
    // sein Kern ein Datum trägt. Die EINE Skala gilt für alles außer dieser Klasse; jeder weitere Stoff, der die Belichtung
    // herausteilt, ist ein Bruch (gate:altlasten zählt Namen und Rest je Ruf-Stelle, gate:asset-contract das Leuchten je
    // Lieferung).
    _erscheinung(bildwert) {
        return this._nachtAuge(THREE.TSL.vec3(bildwert).div(this._vorBelichtung().k), true);
    }

    // Ein Marker der Welt (unbeleuchtet, mit oder ohne Karte) als Erscheinung: seine Farbe × Karte durch die EINE Stelle.
    _erscheinungStoff(mat) {
        const f = THREE.TSL.vec4(THREE.TSL.materialColor);
        mat.colorNode = THREE.TSL.vec4(this._erscheinung(f.rgb), f.a);
        return mat;
    }

    // DIE VOR-BELICHTUNG (licht-eine-skala): das Szenen-Ziel hält L × k — die Leuchtdichte der Welt in der EINEN Skala
    // (`__weltLicht.EINHEIT_LX`) mal die Belichtung DIESES Bilds. rg11b10 trägt 6 Bit Mantisse ab 2⁻¹⁴: die Mond-Wiese bei
    // 0,26 lx stand unbelichtet auf 2–3 verschiedenen Puffer-Werten je Kanal, belichtet auf 132 / 153 (GTX 1050, Spike 6).
    // DIE EINE STELLE des Schreibens ist der Eintrag `output` des MRT des Szenen-Passes (wie die Ditherung, `_ausgabeDither`),
    // gedeckelt bei `deckel` (das Format endet bei 65 024 — die Sonnenscheibe und jede Quelle darüber enden hier, nie an ihrer
    // Quelle); die EINE Stelle des Zurücknehmens das Ende der Post-Kette (÷ k, die Tonkurve des Renderers belichtet). `k` IST die
    // Belichtung des Renderers (EIN Schreiber, `_dayNightApplyBelichtung`) — kein zweiter Wert. Wer das Ziel als Strahldichte
    // zurückliest (Spiegel-Pass, Rückstrahl), teilt durch das k, mit dem es geschrieben wurde; die Geschichte der zeitlichen
    // Auflösung rechnet beim Wechsel um (`_zeitAufloesung`). Schwellen der Post-Kette (Streulicht, Godrays, Flimmer-Dämpfung)
    // stehen damit im BELICHTETEN Raum; das Auge der Nacht urteilt in L (÷ k, `_nachtAuge`).
    _vorBelichtung() {
        const T = THREE.TSL;
        return (
            this._vorBelichtungU ||
            (this._vorBelichtungU = {
                k: T.toneMappingExposure,
                // der Deckel am GRÖSSTEN Kanal: EINE Funktion mit der Tonkurve (welt-licht `deckeln`, `BELICHTUNG.deckel`)
                deckel: T.float(__weltLicht.BELICHTUNG.deckel),
                deckeln: (rgb) => __weltLicht.deckeln(T, rgb),
                // das k, mit dem das Szenen-Ziel ZULETZT geschrieben wurde (EIN Schreiber nach dem Bild, `_loopRender`): der
                // Teiler jedes Rücklesers, der das Bild davor liest
                kBild: T.uniform(1),
            })
        );
    }

    // Post-Processing-Pipeline: EIN THREE.PostProcessing mit Bloom + Color-Grading (Sättigung + Kontrast),
    // aus TSL-Primitiven selbst gebaut (kein Vendor-Addon). Lazy nach rendererReady; bei jedem Fehler
    // postProcessingFailed=true → der Loop rendert direkt renderer.render() (nie schwarzer Schirm).
    _ensurePostProcessing() {
        if (this.state.postProcessing || this.state.postProcessingFailed) return this.state.postProcessing;
        // DER NULL-RENDERER TRÄGT KEINE KETTE (headless, `_isHeadlessNull`): er zeichnet nie, r184s RenderPipeline liest im
        // render() seinen XR-Zustand (`renderer.xr.enabled`), den er nicht hat — bis hier warf die Kette dort JEDEN Frame, und
        // jeder headless-Lauf meldete ERROR „STOFF: die Post-Kette (Render-Lauf …) — Cannot read properties of undefined
        // (reading 'enabled')" (gate:fern-ring auf main, unbemerkt grün). Der Schirm ohne Pixel hat keine Kette — kein Bruch.
        if (this.state.renderer && this.state.renderer._isHeadlessNull) return null;
        try {
            const TSL = THREE.TSL;
            // V18.113 — der PR-#81-Vendor benennt PostProcessing → RenderPipeline um
            // (die Deprecation-Warnung in der Schöpfer-Konsole); wir nehmen den neuen
            // Namen zuerst, der alte bleibt der Fallback für ältere Vendor-Stände.
            const PPCtor =
                typeof THREE.RenderPipeline === "function"
                    ? THREE.RenderPipeline
                    : typeof THREE.PostProcessing === "function"
                      ? THREE.PostProcessing
                      : null;
            const { pass, uniform, vec2, vec3, float, luminance, smoothstep, screenUV, max, min } = TSL;
            const pp = new PPCtor(this.state.renderer);
            const scenePass = pass(this.state.scene, this.state.camera);
            // DIE EINE SZENEN-SKALA (K50): der Szenen-Pass rendert in ihr, die zeitliche Auflösung löst auf die Ausgabe auf
            // (`_zeitAufloesung`). Gesetzt vor dem ersten Render; ein neuer Wert (der Regler im Menü) legt die Ziele beim
            // nächsten Frame neu an wie ein Fenster-Wechsel (`_loopRender`), nie je Last.
            scenePass.setResolutionScale(this._szeneSkalaWirk());
            this._ausgabeFormat(scenePass); // das Szenen-Ziel in rg11b10ufloat (0910-1 B), vor dem ersten Render
            // DER GLANZ DES BILDS (material.K4): ein zweites Ziel des Szenen-Passes (r8, MRT) trägt je Pixel, wie sehr seine
            // Fläche spiegelt (`_glanzKnoten`) — daran erkennt der EINE Spiegel-Pass (`_spiegelPass`) Glas, Lack, Metall und
            // Nässe wie das Wasser an seiner Zelle. r184 mischt nur `output` nach dem Stoff, das Glanz-Ziel schreibt ohne
            // Mischung (MRTNode `_noBlending`): eine Scheibe trägt ihren Glanz ganz. 1,17 MB bei 1080p und Skala 0,75. Der Eintrag
            // `output` trägt die Ditherung des Ziels (`_ausgabeDither`): durch ihn schreibt jeder Stoff des Passes.
            // und die Vor-Belichtung (`_vorBelichtung`): L × k, gedeckelt am Format
            const VB = this._vorBelichtung();
            const belichtet = TSL.vec4(VB.deckeln(TSL.output.rgb.mul(VB.k)), TSL.output.a);
            // DIE BEWEGUNG DES DINGS (bewegungs-feld, `_bewegungKnoten`): ein drittes Ziel (rg16f) trägt je Pixel, wie weit sein Ding seit
            // dem Bild davor zog — nur mit zeitlicher Auflösung, sie allein liest es (`_traaKameraBewegung`). Es mischt nach der Deckung
            // des Stoffs (Normal): was mischt, schreibt Deckung 0 und lässt die Bewegung des Dings dahinter stehen. 4,67 MB bei 1080p und
            // Skala 0,75.
            // Ein Gerät mit 16 Varyings (der WebGPU-Standard, `GERAET_GRENZEN`) trägt das Varying des Eintrags nicht neben dem
            // Satz-Stoff (16): dort zieht jedes Ding allein mit der Kamera, laut benannt.
            const be = this.state.renderer.backend;
            const feld = this.state._traa && !(be && be.device && be.device.limits.maxInterStageShaderVariables <= 16);
            if (this.state._traa && !feld)
                this.log(
                    "DAS FELD DER BEWEGUNG: das Gerät trägt 16 Varyings — die Dinge ziehen ohne eigene Bewegung",
                    "WARN"
                );
            const eintraege = { output: this._ausgabeDither(belichtet), glanz: this._glanzKnoten() };
            if (feld) eintraege.bewegung = this._bewegungKnoten();
            const mrt = TSL.mrt(eintraege);
            if (feld) mrt.setBlendMode("bewegung", new (mrt.getBlendMode("output").constructor)(THREE.NormalBlending));
            scenePass.setMRT(mrt);
            const glanz = scenePass.getTexture("glanz");
            glanz.type = THREE.UnsignedByteType;
            glanz.format = THREE.RedFormat;
            glanz.minFilter = glanz.magFilter = THREE.NearestFilter;
            if (feld) {
                const bw = scenePass.getTexture("bewegung");
                bw.type = THREE.HalfFloatType;
                bw.format = THREE.RGFormat;
                bw.minFilter = bw.magFilter = THREE.NearestFilter;
            }
            this.state.scenePass = scenePass;
            // EIN Szene-Pass, eine Diät-Wahrheit: ein zweiter Szene-Pass (die Fern-Schicht) ließ Material-Diät
            // und Uniform-Updates zwischen den Pässen racen (Schwarz-Flackern); das Ferne trägt der Welt-March.
            // API-korrekt: der sampelbare Textur-Node kommt aus
            // getTextureNode() (PassNode != TextureNode — .sample() lebt am
            // TextureNode). Das ist das offizielle MRT/pass-Muster.
            let sceneColor = scenePass.getTextureNode();
            // DIE ZEITLICHE AUFLÖSUNG (TRAA, vendor/TRAANode.js = r184 verbatim) statt FXAA am Ende: die Kamera
            // springt je Frame um einen Halton-Subpixel, die Geschichte wird reprojiziert und gegen die Varianz der
            // 3×3-Nachbarschaft geklemmt — Kanten sind echt übersampelt, und die rotierende LOD-Dither-Blende
            // (uDitherT, _loopRender) mittelt sich zu einer glatten Überblendung statt eines Gitters (Befund 04.10.:
            // Birken und Büsche als gerasterte Geister; FXAA sah das Muster als Kante und ließ es stehen). Erste
            // Stufe der Kette (Studio-Gesetz phytogenesis FIX v32: zeitliche Auflösung VOR den Nachbearbeitungen):
            // Bloom, Godrays und lokaler Kontrast lesen das aufgelöste Bild. Die Bewegung je Pixel ist die
            // Kamera-Bewegung aus der Tiefe plus die des Dings aus dem Ziel `bewegung` (`_traaKameraBewegung`). Kosten (04.10., echte GPU
            // Radeon 890M, 1080p, ruhig, gpu-bank 200 Frames × 12 Paare gegen FXAA): +1,1 ms je Frame (die Pass-
            // Stempel sehen nur +0,34 ms — Resolve und Geschichts-Kopie laufen teils außerhalb), VRAM +23,7 MB. Auflösung
            // und Geschichte bleiben rgba16float: alle drei in rg11b10ufloat (−23,7 MB, W7, echte GPU) posterisierten die
            // Wolken zu Höhenlinien, die Radeon rundet beim Schreiben gegen null (Sonde 1,0117 → 1,0; über die Geschichte das
            // Mittel −2…−3 % Luma) und die Ruhe halbierte sich (Frame zu Frame 0,29 → 0,58 Luma auf Armlänge) — 6 bzw. 5
            // Mantissen-Bit tragen die zeitliche Auflösung nicht. Das Szenen-Bild EINES Frames trägt sie: es liegt seit 0910-1 B
            // in rg11b10ufloat (`_ausgabeFormat`, −7,9 MB), gedithert geschrieben (`_ausgabeDither`). Seit K50 ist sie der
            // zeitliche HOCHSKALIERER (`_zeitAufloesung`): die Szene in der Szenen-Skala, Geschichte und Resolve in der Ausgabe.
            // Fehlt TRAANode im THREE der Seite (eine Cache-Kopie des Bootstraps von vor der zeitlichen Auflösung), bricht
            // die Kette LAUT — nie still ohne Kantenglättung, Bloom und Grading weiter.
            if (this.state._traa && typeof THREE.TRAANode !== "function") {
                this.log(
                    "Post-Kette: THREE.TRAANode fehlt — vendor/three-bootstrap.js ist eine veraltete Kopie (der ?v=-Buster folgt der Version).",
                    "ERROR"
                );
                throw new Error("THREE.TRAANode fehlt im Bootstrap");
            }
            const traa = this.state._traa
                ? this._zeitAufloesung(
                      pp,
                      sceneColor,
                      scenePass.getTextureNode("depth"),
                      this._traaKameraBewegung(
                          TSL,
                          scenePass.getTextureNode("depth"),
                          feld ? scenePass.getTextureNode("bewegung") : null
                      ),
                      this.state.camera
                  )
                : null;
            if (traa) sceneColor = traa.getTextureNode();

            const u = {
                // Bloom-Schwelle 0.86: nur sehr helle Spitzen (Sonnen-Disc, Wasser-Glitzer) bloomen, nicht der
                // diffuse Himmel — sonst blutet der Blur in die Skyline und die Sonne überstrahlt Berg-Silhouetten.
                // Stärke 0.38; browser-justierbar.
                bloomThreshold: uniform(0.86),
                bloomStrength: uniform(0.38),
                bloomRadius: uniform(2.2),
                // 0 = Tag → 1 = Nacht (`_dayNightApplyDirectionalLight`): das Auge der Nacht liest ihn (unten).
                nightFactor: this._nachtAuge(null),
                // Der lokale Kontrast (Unsharp-Mask) ist NUR der Spieler-Regler „Kanten-Schärfe" (`kantenSchaerfe`, Default 0 —
                // die Foto-Kette F1: das Bild trägt die Kante, die der Stoff zeichnet; aus = der Zweig fällt mit seinen 4 Abtastungen).
                localContrast: uniform(
                    this.state.atmosphere && Number.isFinite(this.state.atmosphere.kantenSchaerfe)
                        ? this.state.atmosphere.kantenSchaerfe
                        : 0
                ),
                // GODRAYS: additiver Screen-Space-Radial-March als NODE in DIESEM Pass (kein zweiter RenderPipeline,
                // keine MRT-Depth). `godraySun` = Sonnen-Screen-UV (pro Frame projiziert), `godrayStrength` = Pegel
                // (0 → No-op), `godrayDensity` = March-Länge, `godrayThreshold` = Himmels-Helligkeits-Schwelle (nur
                // helle Lücken bluten → Kronen-Occlusion gratis).
                godraySun: uniform(new THREE.Vector2(0.5, 0.6)),
                godrayStrength: uniform(0),
                godrayDensity: uniform(0.55),
                godrayThreshold: uniform(0.8),
                // die Kamera der Szene für das Maß der Luft VOR der Fläche (`_loopRender` stellt sie je Bild mit der Lage der Sonne):
                // die Quad-Kamera der Kette kennt die Szene nicht
                godrayProjInv: uniform(new THREE.Matrix4()),
                godrayKamWelt: uniform(new THREE.Matrix4()),
                // DIE NACH-SCHÄRFE DER HOCHSKALIERUNG (K50): `ZEIT_SCHAERFE × (1 − Szenen-Skala)`, gestellt in `_loopRender` — bei
                // Skala 1 null (die Stufe kostet dann nichts).
                nachSchaerfe: uniform(0),
                // DIE FARBSICHT (spielgang.K4): der Fehler e und der Schub v der gewählten Art (`state.zugang.farbsicht`,
                // `_farbsichtMatrix`) — `_zugangTakt` stellt sie beim Wechsel und hängt ihre Ausgabe (`ausgabe.farbsicht`) ein.
                farbFehler: uniform(new THREE.Vector3()),
                farbSchub: uniform(new THREE.Vector3()),
                // DAS AUGE DER ART (auge-der-art): das Bild seiner Zapfen (tetrapoda `augeFang(…).bild`, 3 × 3 linear-sRGB) —
                // `_zugangTakt` stellt es beim Wechsel und hängt seine Ausgabe (`ausgabe.auge`) ein
                augeBild: uniform(new THREE.Matrix3()),
            };
            this.state.postProcessingUniforms = u;
            // V8 (Kür) — die EINE benannte Godray-Quelle (Gesetz #0): der EINE Schreiber ist der Frame-Code (`_loopRender`,
            // `GODRAY.pegel` × Gate × Sicht); der Regler stellt sie nicht (sonnenbahn).
            this.state.godrayUniforms = {
                sunScreenPos: u.godraySun,
                strength: u.godrayStrength,
                density: u.godrayDensity,
                threshold: u.godrayThreshold,
                projInv: u.godrayProjInv,
                kamWelt: u.godrayKamWelt,
            };

            // DIE STUFE KOSTET NUR, WENN SIE ZEIGT: eine Nachbild-Stufe mit Stärke-Regler (Godrays: Sonne im Bild ×
            // Wetter × Höhe × Regler; lokaler Kontrast: der Kanten-Schärfe-Regler, 0 = aus) rechnet ihre Abtastungen in
            // einem Zweig, den der Regler wählt — eine Uniform, also einheitlich für jedes Pixel (keine Divergenz, WGSL-
            // Gleichförmigkeit erlaubt die Abtastung darin). Bei Stärke 0 liefert sie 0 wie zuvor das Produkt mit 0, nur
            // ohne die Abtastungen: die Godrays tasteten 20× je Pixel auch ohne Sonne im Bild (06.10., GTX 1060, Mess-
            // Wiese: 0,69 ms je Frame). Die Stufe reist als Argument (der Ketten-Graph bleibt lesbar: die Zerleg-Linse
            // findet sie über ihre Stärke-Uniform, `ketteKante`); TSL erzeugt ihren Code dort, wo sie zuerst gebraucht
            // wird — im Zweig. Was davor UND im Zweig gebraucht wird (das gemischte Bild), steht vor dem Aufruf.
            // Die Wand: gate:post-kette (die Abtastungen der Stufen im erzeugten WGSL stehen im Zweig, das Budget der
            // unbedingten Abtastungen hält).
            const nurBeiStaerke = TSL.Fn(([stufe, staerke]) => {
                const aus = vec3(0, 0, 0).toVar();
                TSL.If(staerke.notEqual(float(0)), () => {
                    aus.assign(stufe);
                });
                return aus;
            });

            // --- Bloom: helle Stellen (luminance > Schwelle) isolieren, weich
            // verschmieren (9-Tap-Gauss via screenUV-Offsets), additiv zurueck
            // -> Glanz/Gluehen an Wasser/Sonne/Highlights. `bright` sampelt den
            // Szene-Textur-Node an versetzter UV. Die MITTE ist zugleich das Bild selbst (`base`): EINE Abtastung
            // trägt beide (vorher zwei an derselben Stelle — die Ausgabe-UV des Quads ist screenUV). Das Szenen-Bild ist im Mittel
            // das Licht selbst: die Rundung des Ziels trägt die Ditherung beim Schreiben (`_ausgabeDither`).
            const bild = (uv) => sceneColor.sample(uv).rgb;
            // DIE NACH-SCHÄRFE (K50): die zeitliche Hochskalierung rekonstruiert die Ausgabe aus einer kleineren Szene, ihr Bild ist
            // um eine Spur weicher (gemessen am Ausgabe-Pfad, Gradient der Kanten). Wie jeder Hochskalierer (FSR2 RCAS, TSR) schärft
            // die Kette NACH dem Resolve — nie in die Geschichte: die Mitte gegen ihre vier Nachbarn in Ausgabe-Pixeln, geklemmt auf
            // deren Spanne (kein Saum über das Minimum und Maximum der Nachbarschaft hinaus). Stärke 0 → der Zweig fällt.
            const roh = bild(screenUV);
            const px1 = vec2(1, 1).div(TSL.screenSize);
            const schaerfeDelta = () => {
                const o = bild(screenUV.sub(vec2(float(0), px1.y)));
                const un = bild(screenUV.add(vec2(float(0), px1.y)));
                const li = bild(screenUV.sub(vec2(px1.x, float(0))));
                const re = bild(screenUV.add(vec2(px1.x, float(0))));
                const mn = min(min(min(o, un), min(li, re)), roh);
                const mx = max(max(max(o, un), max(li, re)), roh);
                const scharf = roh.add(roh.mul(4).sub(o).sub(un).sub(li).sub(re).mul(u.nachSchaerfe));
                return scharf.clamp(mn, mx).sub(roh);
            };
            const mitte = roh.add(nurBeiStaerke(schaerfeDelta(), u.nachSchaerfe));
            // DIE SCHWELLE AM GESEHENEN BILD (sehen-dunkel): das Glühen ist Wahrnehmung — es misst an Licht × der Blende des Orts
            // (`_ortAdaption`, die Mitte trägt sie für alle neun Abgriffe: sie wechselt über 1°, die Abgriffe liegen in 0,4°), und
            // trägt sein Licht in der Einheit des Bilds davor (die Blende folgt unten auf die ganze Kette). Bis hier lauschte die
            // Schwelle am Licht ohne die Blende: der Stern, dessen Scheibe am Weiß des Endbilds steht (Weiß ÷ Blende), fiel unter sie
            // und verlor sein Glühen (GTX 1050, Kamera Himmel: der Hof um jeden hellen Stern fort, der Himmel 28 → 24 Luma).
            const ortBlende = this._ortAdaption(pp, sceneColor);
            const bright = (uv) => {
                const c = uv === screenUV ? mitte : bild(uv);
                const l = luminance(c).mul(ortBlende);
                const m = smoothstep(u.bloomThreshold, u.bloomThreshold.add(float(0.25)), l);
                // DAS STREULICHT AM DECKEL (licht-eine-skala): jeder Abgriff wiegt 1 ÷ (1 + Luma) — eine Quelle am Deckel des
                // Formats (32 768 belichtet, eine Flamme unter der Belichtung der Nacht) stand sonst als ihr Abgriff-Muster im
                // Bild (Mond-Wiese, Spike 6: fünf weiße Punkt-Blöcke am Horizont)
                return c.mul(m).div(l.add(1));
            };
            const px = float(0.0018).mul(u.bloomRadius);
            const taps = [
                [0, 0, 0.227],
                [1, 0, 0.094],
                [-1, 0, 0.094],
                [0, 1, 0.094],
                [0, -1, 0.094],
                [1, 1, 0.056],
                [-1, 1, 0.056],
                [1, -1, 0.056],
                [-1, -1, 0.056],
            ];
            let acc = bright(screenUV).mul(float(taps[0][2]));
            for (let i = 1; i < taps.length; i++) {
                const [dx, dy, w] = taps[i];
                const uvT = screenUV.add(vec2(px.mul(float(dx)), px.mul(float(dy))));
                acc = acc.add(bright(uvT).mul(float(w)));
            }
            const bloom = acc.mul(u.bloomStrength);

            // DIE EINE HIMMELS-MASKE (die Szenen-Tiefe): wo sie über der Himmels-Schwelle des Spiegels steht (0,99999, `bild-sicht`),
            // zeichnete nur der Himmel (`_himmelImUnendlichen`: Kuppel, Sterne, Sonne und Mond auf Tiefe 1). Die Godrays nehmen nur
            // dort ihre Quelle (`_godrayStufe`), die Farbsicht wirkt nur daneben (unten) — beide lesen sie über diese EINE Regel.
            const szenenTiefe = scenePass.getTextureNode("depth");
            const istWelt = (tiefe, uv) => {
                const gr = vec2(tiefe.size());
                return tiefe.load(uv.mul(gr).floor().clamp(vec2(0), gr.sub(1))).r.lessThan(float(0.99999));
            };

            // --- GODRAYS: der radiale Light-Shaft-March (GPU-Gems-3) als EIGENER Pass in `GODRAY.skala` der Ausgabe
            // (`_godrayStufe`): je Texel N Schritte zur Sonnen-Lage (`_schirmUV`, y nach unten wie `screenUV`), Quelle nur der HELLE
            // HIMMEL, jeder Schritt um den Versatz des Texels verschoben; die Ausgabe liest ihn EINMAL bilinear, im Zweig der Stärke.
            // DIE DACHFUGE (w28-lichtschacht, GTX 6f3c713d, Raum 17 Uhr): bis hier lief der Marsch zur an der Bildmitte
            // gespiegelten Sonne, jedes helle Pixel war Quelle (das Fenster mit Haus und Weg dahinter) und die 20 Schritte lagen
            // fest — vom Fenster stieg eine Treppe gestapelter Kopien an die Decke (Mittel der hellen Pixel 0,6741, ohne Godrays
            // 0,0752, das Rohbild der Szene 0,0617).
            // DER SCHACHT ENDET AM VERDECKER (himmel-buch-1, Dorf Uhr 0,34, Radeon 421fd930: ein weißer Schleier der tiefen Sonne lag
            // ÜBER Turm und Haus, der Hang brannte aus). Ein Licht-Schacht ist die In-Streuung der Luft zwischen Auge und Fläche
            // (GPU Gems 3 Kap. 13 nimmt sie als Schirm-Summe; Hillaire 2020 „Aerial Perspective“: In-Streuung ∝ 1 − e^{−τ} des Wegs) —
            // bis hier trug JEDES Pixel den vollen Schacht, der Turm in ≈ 60 m dieselbe Luft wie der Himmel dahinter. Jetzt trägt der
            // Schacht an der Fläche den Anteil der EINEN Luft vor ihr: `luft.faktor(auge, punkt)` (dieselbe Extinktion, die die Fläche
            // dunstet — Koschmieder, klar β 1,96·10⁻⁴/m: in 60 m 1,2 %, in 2 km 32 %), der Himmel (Tiefe über der Schwelle) die
            // ganze. Der Punkt aus der Szenen-Tiefe und der Kamera der Szene (`godrayProjInv`, `godrayKamWelt`); im Zweig der Stärke.
            const luft = this._luftEnsure();
            if (!luft)
                throw new Error(
                    "GODRAY: die Szene trägt keine Luft (`_luftEnsure`) — der Schacht hat kein Maß vor der Fläche"
                );
            const luftVorFlaeche = TSL.Fn(() => {
                const gr = vec2(szenenTiefe.size());
                const d = szenenTiefe.load(screenUV.mul(gr).floor().clamp(vec2(0), gr.sub(1))).r;
                const sicht = TSL.getViewPosition(screenUV, d, u.godrayProjInv);
                const punkt = u.godrayKamWelt.mul(TSL.vec4(sicht, 1)).xyz;
                const auge = u.godrayKamWelt.mul(TSL.vec4(0, 0, 0, 1)).xyz;
                return TSL.select(d.lessThan(float(0.99999)), luft.faktor(auge, punkt), vec3(1));
            });
            const godrayStufe = this._godrayStufe(pp, sceneColor, szenenTiefe, u, istWelt);
            this.state.godrayUniforms.stufe = godrayStufe;
            const godray = nurBeiStaerke(godrayStufe.mul(luftVorFlaeche()).mul(u.godrayStrength), u.godrayStrength);

            // --- DIE FOTO-KETTE (F1): das Bild, wie die Kamera es sieht — kein Spiel-Filter dazwischen. Bis F1 trug die Kette vier:
            // Sättigung 1,18, Kontrast 1,06 um 0,5, das Entgrauen (grauer Pixel warm angehoben, ein Pflaster gegen graue Albedo) und
            // den lokalen Kontrast 0,46; dazu ACES. Die Farbe kommt aus Gesetz und Albedo-Tafel (Lehre 21): was danach grau oder satt
            // wirkt, ist ein benannter Befund am Stoff, nie ein Regler der Kette.
            const base = mitte;
            const bloomed = base.add(bloom).add(godray);
            // Der lokale Kontrast (Unsharp-Mask, der Spieler-Regler „Kanten-Schärfe", Default 0): die Umgebungs-Luminanz aus 4
            // versetzten Abtastungen, die Differenz Pixel − Umgebung verstärkt. Stärke 0 → der Zweig fällt mit seinen 4
            // Abtastungen (`nurBeiStaerke`).
            const lcPx = float(0.0026);
            const lumAt = (uv) => luminance(bild(uv));
            const localAvg = lumAt(screenUV.add(vec2(lcPx, float(0.0))))
                .add(lumAt(screenUV.add(vec2(lcPx.negate(), float(0.0)))))
                .add(lumAt(screenUV.add(vec2(float(0.0), lcPx))))
                .add(lumAt(screenUV.add(vec2(float(0.0), lcPx.negate()))))
                .mul(float(0.25));
            const selfLum = luminance(bloomed);
            // die Differenz in L (÷ k): sie mal das belichtete Bild bleibt ein Term in L × k — ohne die Teilung wüchse er mit k²
            const detail = selfLum.sub(localAvg).div(VB.k); // >0 heller als Umgebung (Kante/Spitze)
            const combined = bloomed.add(nurBeiStaerke(bloomed.mul(detail.mul(u.localContrast)), u.localContrast));
            // DAS AUGE DER NACHT (K66, Augen-Runde 15.10.: nachts leuchtete die Giebelwand gesättigt orange, ihr Abfall lief
            // tiefrot — HSV 0,92 an der Wand, 0,99 im Abfall): unter der Nacht sieht das Auge mesopisch — zwischen den
            // Leuchtdichten des Stäbchen- und des Zapfen-Sehens (`NACHT_AUGE`, CIE 191:2010) trägt der Zapfen-Anteil die Farbe
            // (log-linear 0 … 1); die Leuchtdichte des Pixels in cd/m² aus der Eichung der Nacht (der Stoff rechnet Albedo/π ·
            // Bestrahlung in Welt-Einheiten). Es ist die EINE Sättigung der Kette und nur ein Knoten der Nacht: am Tag
            // (`nightFactor` 0) fällt der Zweig (`nurBeiStaerke`), das Bild geht unberührt in die Tonkurve.
            const gesehen = combined.add(nurBeiStaerke(this._nachtAuge(combined), u.nightFactor));
            // DIE ÖRTLICHE ADAPTION (`_ortAdaption`): die Blende je Pixel über der des Orts — 1, wo das Auge den Ort sieht wie der
            // Messer, bis zur Nacht ohne die Leuchten, wo es einen dunklen Fleck ansieht (gebaut oben am Bloom); jede Ausgabe trägt sie.
            // Das Ende der Vor-Belichtung (`_vorBelichtung`): die Kette gibt L weiter, die Tonkurve des Renderers belichtet
            const graded = gesehen
                .max(vec3(0, 0, 0))
                .div(VB.k)
                .mul(ortBlende);
            // DIE FARBSICHT (spielgang.K4, `AnazhRealm.FARBSICHT`): die Daltonisierung als die LETZTE Abbildung des Lichts vor der
            // Tonkurve, Δ = v · max(e · Bild, 0) — Weiß-treu (Grau trägt e = 0) und je Seite linear: sie vertauscht mit dem Versatz
            // der Tonkurve (PBR Neutral zieht unter ihrem Knie nur einen grauen Sockel ab), im Mittelbereich ist sie dieselbe wie
            // auf dem getonten Bild. Sie ist eine eigene AUSGABE der Kette (`u.ausgabe`), die `_zugangTakt` beim Wechsel der Art
            // einhängt: aus fehlt ihr Knoten im Graphen, das Fragment ist byte-gleich dem ohne Zugang (vp-0611g: ein Zweig hinter
            // einer Uniform rundete auf 6,2 % der Pixel um 1 LSB; swiftshader, Holz nah: Ausgabe 17 802 B und Resolve 23 397 B
            // gleich main, der Zweig trug 18 191 / 23 449 B; die Wand: gate:post-kette (i)). DER HIMMEL BLEIBT (die EINE Himmels-Maske aller Arten): wo die
            // Szenen-Tiefe über der Himmels-Schwelle des Spiegels steht (0,99999, `bild-sicht`), zeichnete nur der Himmel
            // (`_himmelImUnendlichen`: Kuppel, Sterne, Sonne und Mond auf Tiefe 1 — die Sonne rastert ihre 1 eine Spur darunter,
            // gate:post-kette 80 Pixel unter Deuteranopie) — dort wirkt Δ nie. Deut und Prot trafen das Blau nie (e · Himmelsblau
            // < 0), die Tritanopie (e = 0,859 (B − G)) traf genau es (OMEN Ego RGB 71,6/93,1/104,5 → 59,1/85,2/105,2).
            const welt = istWelt(szenenTiefe, screenUV).select(float(1), float(0));
            const farbsichtDelta = u.farbSchub.mul(TSL.dot(u.farbFehler, gesehen).max(0).mul(welt));
            // beide Ausgaben enden die Vor-Belichtung (÷ k): Δ ist je Seite linear, er trägt dieselbe Skala wie das Bild
            u.ausgabe = {
                aus: graded,
                farbsicht: gesehen
                    .add(farbsichtDelta)
                    .max(vec3(0, 0, 0))
                    .div(VB.k)
                    .mul(ortBlende),
                // die Welt durch die Zapfen einer Art: der Himmel mit (das Tier sieht ihn), dieselbe Skala ÷ k
                auge: u.augeBild
                    .mul(gesehen)
                    .max(vec3(0, 0, 0))
                    .div(VB.k)
                    .mul(ortBlende),
            };

            // Die Ausgabe-Wandlung (die Tonkurve Khronos PBR Neutral + sRGB, `_ensureRenderer`) macht die Pipeline selbst im
            // Ausgabe-Quad — keine Zwischen-Textur.
            pp.outputNode = graded;
            this.state.postProcessing = pp;
            // die Kette liest die Uhr der Welt ab ihrem ersten Bild (K66): `nightFactor` setzt die Tag-Nacht-Anwendung — bis K66 erst beim
            // nächsten Uhr-Wechsel, das erste Bild nach dem Bau trug den Tag (die S0-Probe maß ihren ersten Nacht-Schuss ohne das Auge der Nacht)
            this._applyDayNightToScene();
            // Die Leinwand-Tiefe stellt die Weiche in `_loopRender` (`_leinwandWeg`) je Pfad — nie der Bau.
            // Die Kette steht: ab jetzt rotiert die Dither-Blende (_loopRender liest den Knoten, nie ein Flag).
            this.state.traaNode = traa;
            this.log("Post-Processing-Pipeline gebaut (Bloom + Grading) — V17.0.", "INFO");
            return pp;
        } catch (err) {
            // der Schirm zeichnet dann direkt (nie schwarz) — aber nie still: der Bruch steht beim Namen im Log
            this.state.postProcessingFailed = true;
            this._stoffBruch("die Post-Kette (TRAA · Bloom · Grading) — der Schirm zeichnet direkt", err);
            return null;
        }
    }

    // DIE BEWEGUNG je Pixel für die zeitliche Auflösung — das EINE Feld, das Resolve, Klemme, Gewicht und Deckungs-Gedächtnis
    // (`_zeitAufloesung`: `lauf`, `ruhe`, γ, `lass`) lesen: die KAMERA plus die Bewegung des Dings, das der Pixel zeigt.
    // Die Kamera aus der Tiefe: ein Pixel (uv, Tiefe) im Clip-Raum dieses Frames, mal R = PV_vor · PV_jetzt⁻¹ (`_traaReprojektion`,
    // je Frame in float64 auf der CPU gefaltet — keine Welt-Translation im Shader), liegt im Clip-Raum des vorigen Frames
    // (Studio-Gesetz TAA-Lite, phytogenesis FIX v32). Das DING aus dem Ziel `bewegung` des Szenen-Passes (`_bewegungKnoten`): je
    // Fragment die Strecke in NDC zwischen seinem Punkt jetzt und demselben Punkt im vorigen Bild, beide unter der Kamera dieses
    // Bilds — Welt-Matrix, Instanz-Matrix und Knochen je mit dem Stempel ihres Bilds (`_bewegungVorWelt`, `_block`,
    // `_bewegungKnochen`); was steht, schreibt genau 0. Bis bewegungs-feld trug das Feld nur die Kamera und die Boxen des getragenen
    // Leibs: Bewohner, Wagen, Räder, Kreaturen, der Wagen, in dem der Spieler sitzt, holten ihre Geschichte vom Grund daneben, und
    // die Varianz-Klemme (γ 1,25 bei stehender Kamera) ließ die Spur stehen (Befund 26.11., artifacts/auge-2611).
    // Profis: Salvi GDC 2016 (γ ≈ 1, die längste Bewegung im 3×3) · AMD FSR 2 („motion vectors for all covered pixels“) · Yang/Liu/Salvi 2020 CGF 39.
    // Der Himmel (Tiefe 1, `_himmelImUnendlichen`) folgt der Kamera allein: Kuppel, Sterne und Gestirne hängen am Auge.
    _traaKameraBewegung(TSL, tiefe, objekt) {
        const { vec2, vec4 } = TSL;
        const R = TSL.uniform(new THREE.Matrix4());
        this.state._traaR = { R, jetzt: new THREE.Matrix4(), vor: new THREE.Matrix4(), neu: true };
        // Die Tiefen-Textur trägt [0, 1]; die NDC-Tiefe der Projektion ist es nur im WebGPU-Raum. Im WebGL2-Raum
        // (forceWebGL, gate:webgl-probe) liegt sie in [−1, 1]: z = 2·Tiefe − 1, sonst reprojiziert jeder Pixel beim
        // Laufen an die falsche Stelle (Schlieren). Die Textur-Zeilen dreht TSL je Rückend selbst (load, isFlipY).
        const webgpuRaum = this.state.renderer.coordinateSystem === THREE.WebGPUCoordinateSystem;
        // `load(texel)`: die Bewegung am Texel der Wahl — der Resolve reicht den nächsten im 3×3 (die Kante eines Bewegten trägt
        // seine Bewegung in den Grund, Karis 2014)
        return {
            load: (texel) => {
                const uvT = texel.div(vec2(tiefe.size()));
                const ndc = vec2(uvT.x.mul(2).sub(1), uvT.y.oneMinus().mul(2).sub(1));
                const d = tiefe.load(texel).r;
                const vor = R.mul(vec4(ndc, webgpuRaum ? d : d.mul(2).sub(1), 1));
                const kamera = ndc.sub(vor.xy.div(vor.w));
                return objekt ? kamera.add(d.lessThan(1).select(objekt.load(texel).xy, vec2(0))) : kamera;
            },
            // die Bewegung des DINGS allein (ohne die Kamera, NDC): das Deckungs-Gedächtnis zählt nur Kanten, die nicht ziehen
            ding: (texel) => (objekt ? objekt.load(texel).xy : vec2(0)),
        };
    }

    // DER STEMPEL DES BILDS (`_bewegungKnoten`): die Nummer des gerenderten Bilds (`_traaReprojektion`, je Bild eins weiter) als
    // geteilte Uniform — eine Vor-Matrix gilt im Shader nur, wenn sie den Stempel DIESES Bilds trägt (Welt `_bewegungVorWelt`,
    // Instanz `_block` · `_bewegungSenke`): was die Diät ruhen lässt, trägt den Stempel eines alten Bilds und steht (Bewegung 0) —
    // nie die Bewegung seines letzten Auffrischens (der stehende Wald trüge sie sonst, `_diaetRuhig`).
    static _bewegungUniformen() {
        if (AnazhRealm.__bewegungU) return AnazhRealm.__bewegungU;
        const T = THREE.TSL;
        AnazhRealm.__bewegungU = { bild: T.uniform(0).setGroup(T.renderGroup).setName("bewegungBild") };
        return AnazhRealm.__bewegungU;
    }

    // DIE BEWEGUNG IM BAU (`_bewegungKnoten`): die Strecke je Vertex im Raum des Meshes zwischen seinem Punkt im vorigen Bild und
    // jetzt, aus dem, was ihn vor der Welt-Matrix bewegt — die Instanz-Matrix (`_senkenKnoten`), die Knochen (`_bewegungHaut`).
    // Nur ein Bau des Szenen-Passes trägt sie (sein MRT hat `bewegung`); Schatten und Spiegel nie. null: dieser Bau schreibt keine.
    static _bewegungBau(builder) {
        const mrt = builder && builder.renderer && builder.renderer.getMRT ? builder.renderer.getMRT() : null;
        if (!mrt || typeof mrt.has !== "function" || !mrt.has("bewegung")) return null;
        if (!builder.__anazhBewegung) builder.__anazhBewegung = { lokal: THREE.TSL.vec3(0).toVar("bewegungLokal") };
        return builder.__anazhBewegung;
    }

    // DIE WELT-MATRIX DES VORIGEN BILDS mit ihrem Stempel (`_bewegungKnoten`, Takt je Zeichen-Objekt): beim ersten Blick eines
    // Bilds rückt das Jetzt des letzten Blicks in das Vor — nur, wenn dieser Blick im Bild davor lag (sonst kein Stempel: das
    // Objekt trat eben ins Bild, seine Geschichte zeigt den Grund). Der Stempel liegt in e[3] (Zeile 4 der ersten Spalte, eine
    // affine Matrix trägt dort 0); der Shader liest nur xyz des Produkts.
    static _bewegungVorWelt(o, aus) {
        const f = AnazhRealm.__bewegungBild | 0;
        let s = o.__bewegung;
        if (!s) s = o.__bewegung = { jetzt: new Float32Array(16), vor: new Float32Array(16), bild: -2, stempel: 0 };
        if (s.bild !== f) {
            const frisch = s.bild === f - 1;
            if (frisch) s.vor.set(s.jetzt);
            s.stempel = frisch ? f : 0;
            s.jetzt.set(o.matrixWorld.elements);
            s.bild = f;
            let i = 0;
            if (frisch) while (i < 16 && s.vor[i] === s.jetzt[i]) i++;
            s.bewegt = frisch && i < 16;
        }
        aus.fromArray(s.vor);
        aus.elements[3] = s.stempel;
    }

    // DER BLICK NACH DER BEWEGUNG (`_diaetRuhig`): bewegte sich ein Ding im Bild davor (seine Welt-Matrix `_bewegungVorWelt`, die
    // Matrizen seiner Senke `_bewegungSenke`), sieht der Objekt-Gang es auch in diesem — ein Schreiber im halben Takt (ein fernes
    // Glied im Takt seiner Stufe) trüge sonst nur jedes zweite Mal Bewegung: der Blick dazwischen hält die Folge der Bilder.
    static _bewegungHaelt(o, senke) {
        const f1 = (AnazhRealm.__bewegungBild | 0) - 1;
        const s = o.__bewegung,
            i = senke ? senke.__bewegungI : undefined;
        return (
            (s !== undefined && s.bewegt === true && s.bild === f1) ||
            (i !== undefined && i.bewegt === true && i.bild === f1)
        );
    }

    // DIE KNOCHEN DES VORIGEN BILDS (`_bewegungHaut`): die Knochen rechnet r184 einmal je Frame-Id (wie bisher); einmal je Bild und
    // Skelett, wer zuerst zeichnet (Schatten oder Szene), rücken die Knochen des letzten Bilds ins Vor, sonst die von jetzt
    // (Bewegung 0). Das Jetzt ist eine eigene Kopie: ein `skeleton.update()` außerhalb des Renders (Leib, Linse) rückt die
    // Knochen sonst vor dem Vor.
    static _bewegungKnochen(sk, frameId) {
        if (sk.__bewegungFrame !== frameId) {
            sk.__bewegungFrame = frameId;
            sk.update();
        }
        const f = AnazhRealm.__bewegungBild | 0;
        if (sk.__bewegungBild === f) return;
        const B = sk.boneMatrices;
        const J = sk.__bewegungJetzt && sk.__bewegungJetzt.length === B.length ? sk.__bewegungJetzt : null;
        const frisch = !!J && sk.__bewegungBild === f - 1;
        if (!sk.previousBoneMatrices || sk.previousBoneMatrices.length !== B.length)
            sk.previousBoneMatrices = new Float32Array(B.length);
        sk.previousBoneMatrices.set(frisch ? J : B);
        // ein Skelett mit Wurzel (`_knochenWurzelGesetz`): das Vor trägt die Version seiner Quelle, die Wurzel ihr Vor-Bild
        const vB = B.__knochenVer;
        if (vB !== undefined && sk.__wurzel) {
            const P = sk.previousBoneMatrices,
                vQ = frisch ? sk.__jetztVer : vB;
            if (P.__quelleVer !== vQ || P.__knochenVer === undefined) {
                P.__quelleVer = vQ;
                P.__knochenVer = (P.__knochenVer | 0) + 1;
            }
            sk.__jetztVer = vB;
            sk.__wurzelVor.copy(frisch ? sk.__wurzelJetzt : sk.__wurzelWelt);
            sk.__wurzelJetzt.copy(sk.__wurzelWelt);
        }
        (sk.__bewegungJetzt = J || new Float32Array(B.length)).set(B);
        sk.__bewegungBild = f;
    }

    // DIE HAUT TRÄGT IHRE BEWEGUNG (r184 SkinningNode, die Klasse wie `_knochenPufferName`): im Bau des Szenen-Passes der Punkt
    // unter den Knochen des vorigen Bilds (`previousBoneMatrices`, Name `knochenMatrixVor`) minus der unter den jetzigen — in die
    // Bewegung im Bau (`_bewegungBau`); der Takt je Skelett ist `_bewegungKnochen` (r184 kopiert das Vor je Frame-Id, ohne Stempel).
    _bewegungHaut() {
        const probeHaut = new THREE.SkinnedMesh();
        probeHaut.bind(new THREE.Skeleton([new THREE.Bone()]));
        const SN = THREE.TSL.skinning(probeHaut).constructor;
        if (typeof SN.prototype.setup !== "function" || typeof SN.prototype.update !== "function") {
            this.log("BEWEGUNG DER HAUT: r184-SkinningNode.setup/update nicht gefunden (Vendor-Drift)", "ERROR");
            return;
        }
        if (SN.__anazhBewegung) return;
        const T = THREE.TSL;
        const bauRoh = SN.prototype.setup;
        SN.prototype.setup = function (builder) {
            const bew = AnazhRealm._bewegungBau(builder);
            const sk = builder.object && builder.object.skeleton;
            if (!bew || !sk) return bauRoh.call(this, builder);
            const roh = T.vec3(0).toVar("bewegungHautRoh");
            roh.assign(this.positionNode);
            const aus = bauRoh.call(this, builder);
            if (this.previousBoneMatricesNode === null) {
                if (!sk.previousBoneMatrices) sk.previousBoneMatrices = new Float32Array(sk.boneMatrices);
                this.previousBoneMatricesNode = T.referenceBuffer(
                    "skeleton.previousBoneMatrices",
                    "mat4",
                    sk.bones.length
                );
            }
            bew.lokal.addAssign(this.getSkinnedPosition(this.previousBoneMatricesNode, roh).sub(T.positionLocal));
            return aus;
        };
        const taktRoh = SN.prototype.update;
        SN.prototype.update = function (frame) {
            const sk = frame.object && frame.object.skeleton ? frame.object.skeleton : this.skinnedMesh.skeleton;
            // gewichen wird nach dem LESER, nie nach dem Skelett: Geschwister teilen den Bau (gleicher Stoff, gleiche Knochenzahl),
            // `setup` lief nur am ersten — rückt der Schatten-Knoten (ohne Vor) das zweite Skelett in einem Bild zuerst, legte
            // keiner sein Vor an, und `knochenMatrixVor` schrieb null in den Puffer (der Wurf, nach dem der Schirm stand)
            if (this.previousBoneMatricesNode === null && !sk.previousBoneMatrices) return taktRoh.call(this, frame);
            AnazhRealm._bewegungKnochen(sk, frame.frameId);
        };
        SN.__anazhBewegung = true;
    }

    // DER EINTRAG `bewegung` DES SZENEN-PASSES (rg16f, `_ensurePostProcessing`): je Fragment die Bewegung seines Dings in NDC
    // unter der Kamera dieses Bilds (`_traaKameraBewegung` addiert die der Kamera). Je Vertex die Strecke im Clip-Raum
    // d = PV · (W · p − W_vor · (p + Δ)) als Varying (Δ die Bewegung im Bau, `_bewegungBau`; ohne Stempel dieses Bilds W_vor = W,
    // `_bewegungVorWelt`); je Fragment a = PV · Welt-Punkt, die Bewegung a/a.w − (a − d)/(a.w − d.w) — was steht, schreibt
    // genau 0. Ein Stoff mit Mischung (Regen, Rauch, Glas) schreibt Deckung 0: der Eintrag mischt nach der Deckung
    // (`BlendMode` Normal), das Ding hinter ihm behält seine Bewegung.
    _bewegungKnoten() {
        if (AnazhRealm.__bewegungKnoten) return AnazhRealm.__bewegungKnoten;
        const T = THREE.TSL;
        const N = THREE.InstanceNode ? Object.getPrototypeOf(THREE.InstanceNode) : null;
        if (typeof N !== "function") throw new Error("DIE BEWEGUNG: r184 Node fehlt (Vendor-Drift)");
        const U = AnazhRealm._bewegungUniformen();
        class VorWelt extends N {
            constructor() {
                super("mat4");
                this.updateType = "object";
                this.uniformNode = T.uniform(new THREE.Matrix4()).setName("bewegungVorWelt");
            }
            setup() {
                return this.uniformNode;
            }
            update(frame) {
                AnazhRealm._bewegungVorWelt(frame.object, this.uniformNode.value);
            }
        }
        const vorWelt = T.nodeObject(new VorWelt());
        class BewegungKnoten extends N {
            constructor() {
                super("vec4");
            }
            setup(builder) {
                if (!builder.material || builder.material.transparent === true) return T.vec4(0);
                const bew = builder.__anazhBewegung || null;
                const p = T.positionLocal;
                const frisch = vorWelt.element(0).w.sub(U.bild).abs().lessThan(0.5);
                const q = bew ? p.add(bew.lokal) : p;
                const jetzt = T.modelWorldMatrix.mul(T.vec4(p, 1)).xyz;
                const still = bew ? T.modelWorldMatrix.mul(T.vec4(bew.lokal, 0)).xyz.negate() : T.vec3(0);
                // die Haut im Modus „attached“ (three: bindMatrixInverse = W⁻¹ je Bild) trägt ihre Welt in den Knochen — der Punkt des
                // vorigen Bilds ist W · (p + Δ), nie W_vor · (p + Δ): mit W_vor zählte jeder Schritt des Leibs doppelt (K6 Kopf 7,4 %)
                const o = builder.object;
                const haut = !!(o && o.isSkinnedMesh === true && o.bindMode === THREE.AttachedBindMode);
                const dw = haut ? still : T.select(frisch, jetzt.sub(vorWelt.mul(T.vec4(q, 1)).xyz), still);
                const d = T.varying(T.cameraProjectionMatrix.mul(T.cameraViewMatrix.mul(T.vec4(dw, 0))), "v_bewegung");
                // der Punkt jetzt aus dem Welt-Punkt des Fragments (`v_positionWorld` trägt jeder Welt-Stoff schon): ein eigener
                // Sicht-Punkt kostete ein zweites Varying — der Satz-Stoff steht bei 15 von 16 (WebGPU maxInterStageShaderVariables)
                const a = T.cameraProjectionMatrix.mul(T.cameraViewMatrix.mul(T.vec4(T.positionWorld, 1)));
                const b = a.sub(d);
                return T.vec4(a.xy.div(a.w).sub(b.xy.div(b.w)), 0, 1);
            }
        }
        AnazhRealm.__bewegungKnoten = T.nodeObject(new BewegungKnoten());
        return AnazhRealm.__bewegungKnoten;
    }

    // DER STEMPEL DES BILDS (`_bewegungUniformen`) steigt VOR dem ersten Pass des Bilds: der Schatten-Takt (`_loopShadowUpdate`)
    // zeichnet vor dem Szenen-Pass, und wer zuerst zeichnet, rückt das Vor (Arena `_block`, Senke, Knochen) — stieg der Stempel
    // erst in der Reprojektion, trug jedes Ding, das ein Schatten-Pass zuerst zog, den Stempel des Bilds davor, und der
    // Szenen-Pass las es als ruhend (Radeon stadt-voll, Zensus 5 von 22 getragen). Ohne Schatten-Takt steigt er hier.
    _bewegungTakt(vorSchatten) {
        if (!vorSchatten && this._bewegungOffen) {
            this._bewegungOffen = false;
            return;
        }
        AnazhRealm.__bewegungBild = ((AnazhRealm.__bewegungBild | 0) % 16777215) + 1;
        AnazhRealm._bewegungUniformen().bild.value = AnazhRealm.__bewegungBild;
        this._bewegungOffen = vorSchatten === true;
    }

    // Die Reprojektion des Frames: vor dem Post-Render (die Kamera trägt noch keinen TRAA-Versatz, der lebt nur
    // zwischen onBefore-/onAfterRenderPipeline), einmal je gerendertem Frame.
    _traaReprojektion() {
        const z = this.state._traaR;
        const cam = this.state.camera;
        if (!z || !cam) return;
        this._bewegungTakt(false);
        cam.updateMatrixWorld();
        z.vor.copy(z.jetzt);
        z.jetzt.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
        // DER KAMERA-SPRUNG (K68): springt das Auge in EINEM Frame weiter als ZEIT_SPRUNG_M (Tor, Umsetzen, Aufnahme), beginnt
        // die Geschichte neu und läuft als Mittel an (`_zeitAufloesung` `_anlauf`) — sonst trug der erste Frame nach dem Sprung
        // das Bild noch eine halbe Sekunde lang.
        // DER SPRUNG DES LICHTS (belichtung-daemmerung): springt der Himmel (`_lichtSprung`, gesetzt wo `_himmelSprung` fällt: das
        // Wort der Uhr, die Jahreszeit, das Laden), zeigt die Geschichte das Bild unter dem alten Licht — sie beginnt neu wie nach
        // dem Sprung des Auges, und jeder Leser von `sprung` (der Spiegel des letzten Bilds, der Rückstrahl) mit ihr. Bis hier
        // trug sie die Nacht in den Tag: genesis, Radeon, a7b7a4b1, Holz voll, Mitternacht → Mittag — die Belichtung stand im
        // zweiten Bild, das Bild stieg 1,1 % je Bild (Y 0,078 → 0,126 in 81 Bildern), 54 von 60 Bildern über 0,5 Stufen zu dunkel.
        // Quelle: Salvi 2016, „An Excursion in Temporal Supersampling“ (GDC) — das Jetzt wiegt ≈ 10 %, eine verworfene Geschichte beginnt mit α = 1
        const e = cam.matrixWorld.elements;
        z.sprung = this._augeSprung(z, e[12], e[13], e[14]) || z.neu || this._lichtSprung === true;
        this._lichtSprung = false;
        if (z.neu) {
            z.vor.copy(z.jetzt);
            z.neu = false;
        }
        z.R.value.copy(z.jetzt).invert().premultiply(z.vor);
    }

    // DER SPRUNG DES AUGES (K68, A9-n2) — EIN Maß für jedes Gedächtnis des Blicks: springt das Auge seit dem letzten Blick des
    // Halters `h` weiter als ZEIT_SPRUNG_M (Tor, Umsetzen, Aufnahme), gilt sein Gedächtnis nicht mehr — die Geschichte der
    // zeitlichen Auflösung beginnt neu, jede Stufen-Hysterese der Nah-Sätze wählt frisch aus dem Jetzt. Der erste Blick springt.
    _augeSprung(h, x, y, z) {
        const sprung = h.augeX == null || Math.hypot(x - h.augeX, y - h.augeY, z - h.augeZ) > AnazhRealm.ZEIT_SPRUNG_M;
        h.augeX = x;
        h.augeY = y;
        h.augeZ = z;
        return sprung;
    }

    // DIE KANTEN DES FENSTERS aus dem EINEN Blend-Gesetz (`gesetz` = `__phytoCore.lodCrossfadeMask`, die Quelle der Studio-
    // Blende und jeder Maske): je Rampe die Distanz, an der sie 0 verlässt bzw. 1 erreicht — per Bisektion AM GESETZ (seine
    // f0 · f1 · f1o steigen monoton mit der Distanz), auf 1 mm, je Kante die äußere Grenze: das Fenster behält eher zu viel
    // als zu wenig. Rein (kein Zustand): gate:foundry-crossfade fährt es in Node gegen das Gesetz.
    static _blendeKanten(gesetz, d0, d1, fade, fade0) {
        const cfg = { d0, d1, fade, fade0 };
        const hoch = 4 * Math.max(d0, d1, 1) + Math.abs(fade) + Math.abs(fade0);
        // [a, b]: `bed` gilt bei b, nicht bei a (bed steigt monoton von falsch nach wahr)
        const kante = (lod, bed) => {
            let a = 0,
                b = hoch;
            if (bed(gesetz(a, 0, cfg, lod, true, a))) return [0, 0];
            if (!bed(gesetz(b, 0, cfg, lod, true, b))) return [hoch, Infinity];
            while (b - a > 1e-3) {
                const mitte = 0.5 * (a + b);
                if (bed(gesetz(mitte, 0, cfg, lod, true, mitte))) b = mitte;
                else a = mitte;
            }
            return [a, b];
        };
        return {
            d0,
            d1,
            fade,
            fade0,
            l0Aus: kante(0, (x) => x.f0 >= 1)[1], // die L0 behält, solange f0 < 1 (Blatt-Metrik)
            l1Ein: kante(1, (x) => x.f0 > 0)[0], // die L1 blendet ein, sobald f0 > 0 (Blatt-Metrik)
            l1Aus: kante(1, (x) => x.f1o >= 1)[1], // die L1 behält, solange f1o < 1 (Skelett-Metrik)
            karteEin: kante(2, (x) => x.f1 > 0)[0], // die Karte blendet ein, sobald f1 > 0
        };
    }

    // Behält die Stufe über das Distanz-Intervall [dSmin, dSmax] (Skelett) bzw. [dLmin, dLmax] (Blatt) ein Fragment mit
    // positivem Maß der Dither-Werte? Das Gesetz behält die L0 bei ramp(f0) < dh, die L1 bei f1o < dh ≤ ramp(f0) (die
    // einzige Nah-Stufe, Stempel 3, blendet nie ein: f1o < dh), die Karte bei dh ≤ min(2·f1, 1) oder verdeckt — je Rampe
    // die Kante aus `_blendeKanten`. Rein (gate:foundry-crossfade prüft es je Stufe gegen das Gesetz, kein Loch).
    static _blendeBehaelt(K, stufe, dSmin, dSmax, dLmin, dLmax, verdeckt) {
        if (verdeckt === true) return true; // VOLL: die verdeckte Karte, die Stufe im Halt (K36) — die Maske behält alles
        if (stufe === 1) return dLmin < K.l0Aus;
        if (stufe === 2) return dLmax > K.l1Ein && dSmin < K.l1Aus;
        if (stufe === 3) return dSmin < K.l1Aus;
        if (stufe === "karte") return dSmax > K.karteEin;
        return true;
    }

    // DER SCHIRM — die EINE Quelle jeder Schirm-Größe (Gebot 7: Kosten an den Schirm). Einmal je Takt (Loop-Eingang)
    // aus dem Zeichenpuffer des Renderers (Bildpunkte samt Pixel-Verhältnis) und dem Sichtfeld der Kamera: Breite ·
    // Höhe · pxJeM (Bildpunkte, die ein Meter Objekt in einem Meter Abstand senkrecht deckt). Jedes Gesetz, das
    // den Schirm liest, liest IHN, und richtig herum: ein kleinerer Schirm trägt höchstens gleich viel Detail. Bis
    // V18.531 las das Fell-Gesetz die Canvas-Höhe selbst (Rückfall 1080, Sichtfeld-Rückfall 60°), und der Geräte-Seed
    // las `innerWidth·innerHeight·dpr²` VERKEHRT herum (ab 4 MPix weniger Welt: ein größerer Schirm startete ärmer).
    // gate:schirm-monotonie zählt die Welt in drei Fenstergrößen je Pass und Klasse und nennt jeden zweiten Weg.
    // Ohne Renderer oder Perspektiv-Kamera ist pxJeM null — ein fehlender Wert ist nie 0. Eine BÜHNE (`ziel`, eine Leinwand
    // des Welt-Renderers mit ihrem Satz `ziel.buehne`) ist ihr eigener Schirm: derselbe Weg misst ihren Zeichenpuffer in
    // ihren Satz (ohne Welt-Kamera, pxJeM null) — ihr Ziel folgt ihrer Leinwand, nie dem Fenster der Welt.
    _schirmMessen(ziel = null) {
        const st = this.state;
        const rend = ziel || st.renderer;
        const cam = ziel ? null : st.camera;
        const h = ziel ? ziel.buehne : this;
        const v = h._schirmPuffer || (h._schirmPuffer = new THREE.Vector2());
        const s = h._schirmWert || (h._schirmWert = { breite: 0, hoehe: 0, pxJeM: null });
        if (rend && typeof rend.getDrawingBufferSize === "function") rend.getDrawingBufferSize(v);
        else v.set(0, 0);
        s.breite = v.x;
        s.hoehe = v.y;
        // DIE BRENNWEITE ist die EINE des Stufen-Gesetzes (`_brennweite`, stufe-ein-auge): der Schirm schreibt ihr Sichtfeld, beide
        // lesen dieselbe — gerastert in Schritten von 2 % der Brennweite (ein gleitendes Tempo-Sichtfeld schreibt erst am nächsten
        // Schritt). `wahl`: der Schlüssel jeder Grenze, die am Schirm hängt (Zeilen und Sichtfeld) — ihr Gedächtnis liest ihn.
        if (cam && cam.isPerspectiveCamera && cam.fov > 0) {
            const stufe = Math.round(
                Math.log(Math.max(1, v.y) / (2 * Math.tan((cam.fov * Math.PI) / 360))) / Math.log(1.02)
            );
            if (stufe !== s.stufe) [s.stufe, AnazhRealm._sichtfeldGrad] = [stufe, cam.fov];
        }
        s.pxJeM = cam && cam.isPerspectiveCamera && v.y > 0 ? AnazhRealm._brennweite(v.y) : null;
        s.wahl = v.y + ":" + (AnazhRealm._sichtfeldGrad > 0 ? AnazhRealm._sichtfeldGrad : AnazhRealm.KAM_FOV_GRAD);
        return s;
    }

    _schirm() {
        return this._schirmWert || this._schirmMessen();
    }

    // DER TAKT DER HORIZONT-KARTE (je Bild aus `_weltLichtTakt`, wo das Richtlicht dieses Bilds steht; dazu aus `_atmoTakt`): das
    // Gitter des Gesetzes folgt dem Anker (`_horizontGitterTakt`), die Karte wird neu gemalt, wenn das Licht sich um `lichtRad`
    // gedreht hat oder ein Gitter kam — Kosten an Änderung (Gebot 7), der Null-Renderer zeichnet nichts. Unter dem Horizont, vor
    // dem ersten Gitter, nach einem Bruch des Fadens und ohne Wurf des Lichts (`_lichtWirft`: die Sonnen-Sicht ist ein Schatten wie
    // die Kaskaden jedes Stoffs — ohne Schatten-Karte des Renderers, Holz kienspan, wirft sie so wenig wie sie) ruht die Sicht (1).
    _horizontKarteTakt() {
        const st = this.state;
        const K = st.horizontKarte;
        if (!K) return null;
        const dl = st.directionalLight;
        const rend = st.renderer;
        if (!dl || !rend || rend._isHeadlessNull || !st.rendererReady) return K;
        this._karteZiel(K); // das Ziel vor dem Leser (bild-himmel `_karteZiel`, A160)
        const H = AnazhRealm.HORIZONT_KARTE;
        this._horizontGitterTakt(K);
        const L = this._horizontLicht || (this._horizontLicht = new THREE.Vector3());
        L.copy(dl.position);
        if (dl.target) L.sub(dl.target.position);
        if (!K.bereit || !this._lichtWirft() || !(L.lengthSq() > 0) || !(L.normalize().y > 0)) {
            K.U.aktiv.value = 0;
            return K;
        }
        if (K.gemalt !== K.stand || K.licht.dot(L) < Math.cos(H.lichtRad)) {
            K.U.licht.value.copy(L);
            if (!this._atmoZeichne(K.pass, K.rt)) return K; // die Pipeline im Vorbau: der nächste Takt malt
            K.licht.copy(L);
            K.gemalt = K.stand;
            K.malZahl++;
        }
        K.U.aktiv.value = 1;
        return K;
    }

    // DAS GITTER DES GESETZES (`HORIZONT_KARTE`): erst nach dem ersten Weltbild, um den Anker des Rings (ohne Ring der Spieler) auf
    // das Raster `zelleM` gelegt; neu, wenn der Anker `nachM` von der Mitte gewandert ist. Der Feld-Faden rechnet die Höhe
    // (`gitter` im voxel-worker, `gelaende-core` `hoehe` ohne Detail) in Aufträgen à `zeilenJeAuftrag` Zeilen nacheinander; das alte
    // Gitter trägt, bis das neue ganz da ist. Eine Welt, die geht (`_horizontKarteLeeren`), lässt den Auftrag fallen (`gen`);
    // ein Bruch des Fadens meldet sich EINMAL laut und hält die Karte an (`gebrochen`).
    _horizontGitterTakt(K) {
        const st = this.state;
        if (K.flug || K.gebrochen || !st._weltbildDa) return;
        const H = AnazhRealm.HORIZONT_KARTE;
        const fr = st.fernRing;
        const pm = st.playerMesh;
        const ax = fr ? fr.anchorX : pm ? pm.position.x : NaN;
        const az = fr ? fr.anchorZ : pm ? pm.position.z : NaN;
        if (!Number.isFinite(ax) || !Number.isFinite(az)) return;
        if (K.mitte && Math.hypot(ax - K.mitte[0], az - K.mitte[1]) <= H.nachM) return;
        const [n, d] = [H.gitter, H.zelleM];
        const [cx, cz] = [Math.round(ax / d) * d, Math.round(az / d) * d];
        const [x0, z0] = [cx - (n / 2) * d, cz - (n / 2) * d];
        const wl = Number.isFinite(st.waterLevel) ? st.waterLevel : 0;
        const neu = new Uint16Array(n * n);
        const gen = K.gen;
        const halb = THREE.DataUtils.toHalfFloat;
        K.flug = true;
        const zeilen = (j0) => {
            if (K.gen !== gen) return;
            if (j0 >= n) {
                K.hoehen.image.data.set(neu);
                K.hoehen.needsUpdate = true;
                K.U.ursprung.value.set(x0, z0);
                K.U.bezug.value = wl;
                K.mitte = [cx, cz];
                K.stand++;
                K.bereit = true;
                K.flug = false;
                return;
            }
            const nz = Math.min(H.zeilenJeAuftrag, n - j0);
            this._fernAuftrag("gitter", { x0, z0: z0 + j0 * d, d, nx: n, nz })
                .then((a) => {
                    if (K.gen !== gen) return;
                    const h = a && a.hoehen;
                    if (!h || h.length !== n * nz)
                        throw new Error(`die Antwort trägt ${h ? h.length : 0} statt ${n * nz} Höhen`);
                    for (let k = 0; k < h.length; k++) {
                        if (!Number.isFinite(h[k])) throw new Error(`die Höhe ${h[k]} am Gitter-Punkt ${j0 * n + k}`);
                        neu[j0 * n + k] = halb(h[k] - wl);
                    }
                    zeilen(j0 + nz);
                })
                .catch((e) => {
                    if (K.gen === gen) [K.flug, K.gebrochen] = [false, true];
                    this._stoffBruch("die Horizont-Karte (das Gitter im Feld-Faden)", e);
                });
        };
        zeilen(0);
    }

    // Eine Welt geht (Ring-Abschied: Saat, Welt-Wechsel, Sicht-Regler): ihr Gitter gilt nicht mehr, ein Auftrag im Flug fällt.
    _horizontKarteLeeren() {
        const K = this.state.horizontKarte;
        if (!K) return;
        K.gen++;
        K.flug = false;
        K.gebrochen = false;
        K.mitte = null;
        K.bereit = false;
        K.U.aktiv.value = 0;
    }

    // DER PREIS DES BILDS (takt5, 6.12.; Schöpfer-Ziel p95 ≤ 33 ms, Gebot 7): jede Gruppe des Bilds mit Namen, Buch und Preis, jede
    // Stufe des Zeichnens mit ihrer Zeit — EIN Ruf (`r._bildKostenStand()`, `/akt` → `leistung.bild_kosten`). Gemessen wird jedes
    // `BILD_PREIS.jedes`-te Bild (die Lesungen der Wanduhr kosten nur dort), gefaltet über `fenster` gemessene Bilder; Stufen wie
    // Unreal `stat SceneRendering` (InitViews · Draw · ShadowDepths): Sichtbarkeit (Matrizen, Projektion, Sortieren bis zum ersten
    // Zeichnen) · Wahl (die Sicht je Pass, `_passSicht`) · Zustand (Prüfen und Auffrischen eines Render-Objekts) · Zeichnen (der
    // Ruf an das Backend) · Objekt (der Rest je Objekt: Nachschlag, Erst-Zeichnung, Schatten-Stoff) · Bündel · Rest des Passes.
    // Der Zeiger trägt das Bild des Takts (`_uhrZeichnet`): Szene, Schatten und Nachbearbeitung; jede Zeit ohne die verschachtelten
    // Renders (der Schatten zeichnet IN der Szene). Das Band: three r183 WebGPURenderer 9,7 ms CPU für 4 000 Meshes (2,4 µs je
    // Mesh; WebGL 4,5 ms; three.js-Forum 2025, „2× slower CPU on many-mesh scenes“, RTX-4090-Laptop, Chrome 148).
    _bildPreisTakt(an) {
        const P = this._bildPreis || (this._bildPreis = AnazhRealm._bildPreisLeer());
        const R = this.state.renderer;
        // der Null-Renderer (headless, `_makeHeadlessRenderer`) zeichnet nicht — er hat keinen Zeichen-Weg, den ein Preis misst
        const F = AnazhRealm.BILD_PREIS.fassung;
        if (an && R && R._isHeadlessNull !== true && R.__bildPreis !== F) this._bildPreisHaken(R);
        if (an && R && R._isHeadlessNull !== true && this.state.scene) {
            this._gangBild = (this._gangBild || 0) + 1; // die Nummer des Bilds für den Gang (`_szeneGang`)
            this._szeneGangHaken(this.state.scene);
        }
        if (an) {
            if (R && R.__bildPreis === F) this._bildPreisDiaetHaken();
            P.an = ++P.bild % AnazhRealm.BILD_PREIS.jedes === 0;
            P.innen = 0;
            P.innenDc = 0;
            P.innenTri = 0;
            P.objInnen = 0;
            P.stapel.length = 0;
            return;
        }
        if (P.an !== true) return;
        P.an = false;
        if (++P.n >= AnazhRealm.BILD_PREIS.fenster) {
            P.letzt = this._bildPreisFalten(P);
            // DER NERV DER MESSUNG (die Ratsche, leistung3 8.12.): kostet das Zählen selbst mehr als seine Scheibe des Gemessenen,
            // misst der Preis sich — einmal je Fassung beim Namen (Werte, die das Falten ohnehin rechnet)
            const L = P.letzt;
            if (
                !AnazhRealm._bildPreisMessHaelt(L.mess, L.ms) &&
                this._bildPreisMessLaut !== AnazhRealm.BILD_PREIS.fassung
            ) {
                this._bildPreisMessLaut = AnazhRealm.BILD_PREIS.fassung;
                this._bruchMelden(
                    `MESSUNG ZAHLT SICH: das Zählen des Preises kostet ${L.mess} ms je gemessenem Bild bei ${L.ms} ms Gemessenem (Band ≤ ${AnazhRealm.BILD_PREIS.messAnteil * 100} %) · Täter: stamm/bild-kosten.js`, // prettier-ignore
                    new Error("bild-preis-mess")
                );
            } else if (AnazhRealm._bildPreisMessHaelt(L.mess, L.ms) && this._bildPreisMessLaut !== undefined) {
                // hält die Messung wieder, fällt ihre Zeile (ein Nerv, der nach der Heilung rot steht, ist ein Zeuge ohne Bruch)
                this._bildPreisMessLaut = undefined;
                const B = this._bruchBuch;
                if (B) for (const k of [...B.keys()]) if (k.startsWith("MESSUNG ZAHLT SICH")) B.delete(k);
            }
            const neu = AnazhRealm._bildPreisLeer();
            neu.bild = P.bild;
            neu.letzt = P.letzt;
            this._bildPreis = neu;
        }
    }

    // DIE HAKEN DES PREISES liegen AUSSEN um die Glieder des Zeichen-Wegs (Render-Lauf · Objekt · Bündel · Prüfen und Auffrischen ·
    // Zeichen-Ruf), einmal je Renderer, gelegt vom ersten Takt, der sie nicht findet — so trägt sie auch eine Welt, deren Renderer
    // vor dem Tausch dieses Buchs stand (die Hüllen von `_configureRenderer` bleiben darunter, wie sie sind). Ein Haken kostet im
    // ungemessenen Bild eine Prüfung. Der Objekt-Haken trägt das Gesetz der Knochen (`_knochenBlind`). Tauscht eine Probe dieses Buch
    // zurück (die Glieder fallen, die Haken bleiben am Renderer), reicht jeder Haken nur noch durch — er ruft nie ein gefallenes Glied.
    // DIE FASSUNG DER HAKEN (takt30): jeder Haken misst nur, solange die Welt SEINE Fassung trägt (`BILD_PREIS.fassung`); eine andere
    // am Renderer (die erste prüfte `_bildPreisVor`, die zweite `_bildPreisVorher` — beide fehlen hier) reicht nur durch, und die
    // Fassung von jetzt legt ihre Haken darüber — so zählt kein Glied doppelt, und jeder Tausch dieses Buchs misst sofort.
    _bildPreisHaken(R) {
        const F = AnazhRealm.BILD_PREIS.fassung;
        R.__bildPreis = F;
        const welt = this;
        // DAS HOCHLADEN je Gruppe (ruhend bezahlt): jedes Laden einer Bindung im gemessenen Bild zählt beim Render-Objekt, das prüft
        const laden = R.backend.updateBinding;
        R.backend.updateBinding = function (b) {
            const P = welt._bildPreis;
            if (P !== undefined && P.an === true && AnazhRealm.BILD_PREIS.fassung === F) {
                // DIE MESSUNG ZAHLT SICH SELBST (leistung3 8.12.): das Zählen der Glieder einer Ladung (`_bildPreisGlieder`: je
                // Uniform der Gruppe ein Blick, je Knoten und Bild ein Wert als Text) ist die Zeit des Preises, nie die des Glieds,
                // das lädt — sie geht in `innen` (jede Hülle zieht sie ab) und in `mess`. Bis hier stand sie im Gang der
                // geteilten Gruppen des ersten Render-Objekts je Programm (Markt Daetert: Gang im Abspiel 146 µs gegen 33 µs direkt)
                const t = performance.now();
                welt._bildPreisHoch(P, b);
                const dt = performance.now() - t;
                P.innen += dt;
                P.mess = (P.mess || 0) + dt;
            }
            return laden.apply(this, arguments);
        };
        if (this.state.scene) this._szeneHaken(this.state.scene);
        const lauf = R._renderScene;
        R._renderScene = function (scene, camera) {
            const P = welt._bildPreis;
            if (P === undefined || P.an !== true || AnazhRealm.BILD_PREIS.fassung !== F)
                return lauf.apply(this, arguments);
            const e = welt._bildPreisPassVor(P, scene, camera);
            try {
                return lauf.apply(this, arguments);
            } finally {
                welt._bildPreisPassNach(P, e);
            }
        };
        const objekt = R.renderObject;
        R.renderObject = function (object) {
            if (
                object.isSkinnedMesh === true &&
                object.skeleton &&
                object.skeleton.__bildBlind !== true &&
                AnazhRealm._knochenBlind !== undefined
            )
                AnazhRealm._knochenBlind(object.skeleton);
            const P = welt._bildPreis;
            if (P === undefined || P.an !== true || AnazhRealm.BILD_PREIS.fassung !== F)
                return objekt.apply(this, arguments);
            const v = welt._bildPreisObjektVor(P, this);
            try {
                return objekt.apply(this, arguments);
            } finally {
                welt._bildPreisNach(P, this, v, object, "objekte");
            }
        };
        const buendel = R._renderBundle;
        R._renderBundle = function (bundle) {
            const P = welt._bildPreis;
            if (P === undefined || P.an !== true || AnazhRealm.BILD_PREIS.fassung !== F)
                return buendel.apply(this, arguments);
            const v = welt._bildPreisObjektVor(P, this);
            P.imBuendel++;
            try {
                return buendel.apply(this, arguments);
            } finally {
                P.imBuendel--;
                welt._bildPreisNach(P, this, v, bundle.bundleGroup, "buendel");
            }
        };
        // Zustand: r184 `_renderObjectDirect` (und die Erst-Zeichnung) prüft (`needsRefresh`) und frischt auf (Vorher-Knoten ·
        // Geometrie · Knoten · Bindungen); der Bündel-Abspiel prüft und frischt je Bürger. Zeichnen: der Ruf an das Backend.
        const N = R._nodes;
        for (const [ort, k, stufe] of [
            [N, "needsRefresh", "zustand"],
            [N, "updateBefore", "zustand"],
            [N, "updateForRender", "zustand"],
            [R._geometries, "updateForRender", "zustand"],
            [R._bindings, "updateForRender", "zustand"],
            [R.backend, "draw", "zeichnen"],
        ]) {
            const roh = ort[k];
            ort[k] = function () {
                const P = welt._bildPreis;
                if (P === undefined || P.an !== true || AnazhRealm.BILD_PREIS.fassung !== F)
                    return roh.apply(this, arguments);
                const t0 = performance.now();
                const i0 = P.innen;
                const ro0 = P.ro;
                P.ro = arguments[0];
                let v;
                try {
                    return (v = roh.apply(this, arguments));
                } finally {
                    P.ro = ro0;
                    welt._bildPreisZustand(P, stufe, k, arguments[0], v, performance.now() - t0 - (P.innen - i0));
                }
            };
        }
    }

    // DIE GLIEDER DER DIÄT im gemessenen Bild (ruhend bezahlt — WARUM ein Ruhendes zahlt): der Gang der geteilten Gruppen seines
    // Programms im Abschnitt (`_diaetGeteiltSchreiben`) und der Objekt-Gang (`_diaetObjektGang`: Lage, Verweis, Bewegung) je Gruppe.
    // Die Hülle ruft die Diät, die sie vorfand; ein Tausch von bild-diaet legt neue Glieder ohne Hülle — der nächste gemessene
    // Takt hüllt sie (einmal je Glied, `__bildPreis`); eine Hülle fremder Fassung reicht nur durch.
    _bildPreisDiaetHaken() {
        const welt = this;
        const F = AnazhRealm.BILD_PREIS.fassung;
        for (const [name, feld] of AnazhRealm.BILD_PREIS.diaet) {
            const roh = AnazhRealm[name];
            if (typeof roh !== "function" || roh.__bildPreis === F) continue;
            const huelle = function (rend, ro) {
                const P = welt._bildPreis;
                if (P === undefined || P.an !== true || AnazhRealm.BILD_PREIS.fassung !== F)
                    return roh.apply(this, arguments);
                const t = performance.now();
                const i0 = P.innen;
                let v;
                try {
                    return (v = roh.apply(this, arguments));
                } finally {
                    welt._bildPreisDiaet(P, feld, ro, performance.now() - t - (P.innen - i0), v);
                }
            };
            huelle.__bildPreis = F;
            AnazhRealm[name] = huelle;
        }
    }
    // je Gruppe die Zeit des Glieds und, wo es nein sagt (das Tor `_diaetRuhig`: eine Quelle meldete sich), die Zahl
    _bildPreisDiaet(P, feld, ro, ms, v) {
        if (!ro || !ro.object) return;
        const g = this._bildPreisGruppe(P, ro.object);
        g[feld] = (g[feld] || 0) + ms;
        if (v === false) g[feld + "Nein"] = (g[feld + "Nein"] || 0) + 1;
        // je Pass Zahl und ms des Glieds (leistung3 8.12., Kennwert): welcher Pass den Gang der geteilten Gruppen zahlt
        const k = AnazhRealm._bildPreisPassSchluessel(P, ro) + "·" + feld;
        const rp = g.ruhPass || (g.ruhPass = {});
        rp[k] = (rp[k] || 0) + 1;
        rp[k + "Ms"] = (rp[k + "Ms"] || 0) + ms;
    }
    // ein Laden: beim Render-Objekt, dessen Prüfung oder Auffrischung läuft (geteilt: die Gruppe trägt Welt-Werte des Programms)
    _bildPreisHoch(P, b) {
        const ro = P.ro;
        if (!ro || !ro.object) return;
        const g = this._bildPreisGruppe(P, ro.object);
        if (b && b.groupNode && b.groupNode.shared === true) {
            g.hochG = (g.hochG || 0) + 1;
            // die Glieder zählt jedes `gliederJe`-te gemessene Bild, gewogen (leistung3 8.12.: das Zählen fällt aus dem Schwanz des p95)
            if (P.n % AnazhRealm.BILD_PREIS.gliederJe === 0)
                this._bildPreisGlieder(P, b, AnazhRealm.BILD_PREIS.gliederJe);
        } else g.hochE = (g.hochE || 0) + 1;
    }
    // DIE GLIEDER EINER GETEILTEN LADUNG (takt30, Gang-Schnitt): welche Uniform der Gruppe wechselte in diesem Bild — je Knoten
    // EINMAL je Bild verglichen (der Knoten ist über die Programme geteilt), jede Ladung zählt ihre gewechselten Glieder beim Namen.
    // Eine Gruppe, die in jedem Bild lädt, nennt so den Bild-Wert, der sie weckt (die Kamera trägt die Ansicht, bild-diaet (15)).
    // DER GANG JE BINDUNG UND BILD (leistung3 8.12.): die gewechselten Glieder einer Bindung stehen nach ihrem ersten Laden im Bild
    // fest (`_preisCh`), jedes weitere Laden derselben Bindung zählt nur sie; der Wechsel eines Knotens ist seine Version
    // (bild-diaet `_diaetWertVersion`, `_anazhWV` — der Wert als Text nur, wo sie fehlt). Bis hier ging jede Ladung jede Uniform
    // ihrer Gruppe durch und schrieb Matrizen als Text: am Markt Daetert 1,38 ms je gemessenem Bild, ≈ 10 % des Gemessenen.
    _bildPreisGlieder(P, b, w = 1) {
        const G = P.glied || (P.glied = new Map());
        let ch = b._preisCh;
        if (b._preisChB !== P.bild || !ch) {
            b._preisChB = P.bild;
            ch = b._preisCh || (b._preisCh = []);
            ch.length = 0;
            const us = b.uniforms || [];
            for (let i = 0; i < us.length; i++) {
                const nu = us[i].nodeUniform;
                const node = nu && nu.node;
                if (!node || node.__ansicht === true) continue;
                if (node._preisB !== P.bild) {
                    node._preisB = P.bild;
                    const v = node.value;
                    const s = node._anazhWV !== undefined ? node._anazhWV : v === null || typeof v !== "object" ? String(v) : v.elements ? v.elements.join() : "x" in v ? v.x + "," + v.y + "," + v.z + "," + v.w : "r" in v ? v.r + "," + v.g + "," + v.b : ""; // prettier-ignore
                    node._preisWechsel = node._preisW !== undefined && node._preisW !== s;
                    node._preisW = s;
                }
                if (node._preisWechsel === true) ch.push(node);
            }
        }
        const name = b.groupNode.name;
        for (let i = 0; i < ch.length; i++) {
            ch[i]._preisGruppe = name;
            G.set(ch[i], (G.get(ch[i]) || 0) + w);
        }
    }

    // DER ZUSTAND JE GRUPPE (takt30, das Werkzeug „ruhend bezahlt“): die Zeit eines Glieds des Zustands geht in seine Stufe UND in die
    // Gruppe seines Render-Objekts; die Prüfung (`needsRefresh`), die „ruht“ sagt, zählt als RUHEND BEZAHLT — das Objekt änderte
    // sich nicht und kostete doch (der Gang der geteilten Gruppen, den sein Programm im Abschnitt zuerst trägt, steht darin). Band:
    // Babylon.js Snapshot Rendering „fast“ (Doku WebGPU-Optimierung): je Bild nur die Szenen-Uniform, ein ruhendes Mesh kostet 0.
    _bildPreisZustand(P, stufe, k, ro, v, ms) {
        P.stufe[P.imBuendel > 0 && stufe === "zustand" ? "zustandB" : stufe] += ms;
        if (stufe !== "zustand" || !ro || !ro.object) return;
        const g = this._bildPreisGruppe(P, ro.object);
        if (g.zustand === undefined) Object.assign(g, { zustand: 0, ruhN: 0, ruhMs: 0, frisch: 0 }); // ein Fenster vor dem Tausch
        g.zustand += ms;
        if (k !== "needsRefresh") return;
        if (v === false) {
            g.ruhN++;
            g.ruhMs += ms;
            // DER PASS DES RUHENDEN (leistung3 8.12., Kennwert): wo die Prüfung „ruht“ sagt — der Pass des Laufs (szene · schatten
            // · nach), „+b“ im Abspiel eines Bündels; so nennt die Gruppe, ob das Hauptbild, sein Bündel oder die Kaskaden zahlen
            const k = AnazhRealm._bildPreisPassSchluessel(P, ro);
            const rp = g.ruhPass || (g.ruhPass = {});
            rp[k] = (rp[k] || 0) + 1;
        } else g.frisch++;
    }

    // DIE GLIEDER DER WAHL (takt30): `_passSicht` ruft sie je Pass — im gemessenen Bild trägt jedes seine Zeit beim Namen (eine Hülle
    // am Welt-Objekt, die das Glied des Prototyps von JETZT ruft und nach dem Pass fällt); der Rest heißt `_passSicht`
    _wahlGliederMessen(P, fn) {
        const proto = Object.getPrototypeOf(this);
        const W = P.wahl || (P.wahl = {});
        const welt = this;
        const namen = AnazhRealm.WAHL_GLIEDER;
        for (const name of namen) {
            if (typeof proto[name] !== "function" || Object.prototype.hasOwnProperty.call(this, name)) continue;
            this[name] = function () {
                const t = performance.now();
                try {
                    return proto[name].apply(welt, arguments);
                } finally {
                    W[name] = (W[name] || 0) + performance.now() - t;
                }
            };
        }
        try {
            fn();
        } finally {
            for (const name of namen) if (Object.prototype.hasOwnProperty.call(this, name)) delete this[name];
        }
    }

    // DIE HAKEN DER WELT-SZENE (einmal je Szene, `_szeneNeuBuchen`, `_passSichtPreis`): jedes Ding, das in sie kommt, merkt sich
    // für den nächsten Schnitt der Buch-Uhr; die Sicht je Pass (der Hauptpass liest das Haupt-Urteil der Region-Bündel, jeder
    // Schatten-Pass sein eigenes) läuft vor der Projektion und nach dem Pass, auch im verschachtelten Schatten-Render
    _szeneHaken(scene) {
        if (scene.__szeneHaken === true) return;
        scene.__szeneHaken = true;
        const welt = this;
        const hinzu = scene.add;
        scene.add = function () {
            for (let i = 0; i < arguments.length; i++) {
                const o = arguments[i];
                if (o && o.__teil === undefined && welt._szeneNeuBuchen !== undefined)
                    (welt._szeneNeu || (welt._szeneNeu = [])).push(o);
            }
            return hinzu.apply(this, arguments);
        };
        scene.onBeforeRender = (_r, _s, kamera) => (this._passSichtPreis || this._passSicht).call(this, kamera, false);
        scene.onAfterRender = (_r, _s, kamera) => (this._passSichtPreis || this._passSicht).call(this, kamera, true);
    }

    // DER GANG DER WELT-SZENE IST EIN GEDÄCHTNIS (kosten2 9.12., Gebot 7: Kosten folgen Schirm und Änderung, nie der Weltgröße). r184
    // ruft `scene.updateMatrixWorld()` je Bild (die Kaskaden lesen ihn mit, Welle K `_renderScene`) und steigt in jedes Kind — auch in
    // den Teilbaum, der seit Sekunden steht (das ferne Tier in gefrorener Pose: 9 von 12 Leibern zu je 71–87 Knoten, 0 geänderte
    // Matrizen in 4 Bildern); dazu zwingt `updateMatrix` der Szene jedes Kind in jedem Bild neu. Die Wurzel trägt ihren Schlüssel
    // (`AnazhRealm._gangSchluessel`: ihre Lage, das Pfand ihres Halters, Kinder, Pfeile); steht er, wie ihn der letzte Besuch gemerkt
    // hat (`AnazhRealm.ruhtTeilbaum`), steigt der Gang nicht hinab — die Matrizen darunter sind die des letzten Besuchs, und sie sind
    // wahr, weil keine Eingabe sich änderte. Ohne Pfand des Halters (NaN) geht die Wurzel in jedem
    // Lauf, wie im Vendor. Der Haken reicht an das Buch von JETZT durch (heiß tauschbar); fehlt das Glied, geht der Gang des Vendors.
    // Armstrong 2017 (Unity Spotlight, „Optimizing the hierarchy“): ruhende Wurzeln nicht anfassen, ≈ 10 FPS am Zielgerät.
    _szeneGangHaken(scene) {
        if (scene.__gangHaken === true) return;
        scene.__gangHaken = true;
        const welt = this;
        scene.updateMatrixWorld = function (force) {
            const g = welt._szeneGang;
            if (typeof g !== "function") return Object.getPrototypeOf(this).updateMatrixWorld.call(this, force);
            return g.call(welt, this, force);
        };
    }

    // der Gang selbst: die Szene wie r184 `Object3D.updateMatrixWorld`, je Wurzel der Schlüssel
    _szeneGang(scene, force) {
        // r184 `updateMatrix` setzt `matrixWorldNeedsUpdate` bei JEDER Auto-Matrix — der Vendor zwingt so jedes Kind in jedem Lauf
        // neu; gezwungen wird hier nur, wenn sich die Welt-Matrix der Szene wirklich änderte (oder der Rufer zwingt)
        const t0 = performance.now();
        const S = this._gangSzeneM || (this._gangSzeneM = new Float64Array(16).fill(NaN));
        if (scene.matrixAutoUpdate) scene.updateMatrix();
        force = force === true;
        if (scene.matrixWorldNeedsUpdate || force) {
            if (scene.matrixWorldAutoUpdate === true) {
                if (scene.parent === null) scene.matrixWorld.copy(scene.matrix);
                else scene.matrixWorld.multiplyMatrices(scene.parent.matrixWorld, scene.matrix);
            }
            scene.matrixWorldNeedsUpdate = false;
            const e = scene.matrixWorld.elements;
            for (let i = 0; i < 16; i++)
                if (S[i] !== e[i]) {
                    S[i] = e[i];
                    force = true;
                }
        }
        // die Nummer des gezeichneten Bilds: `_bildPreisTakt` zählt sie einmal je Bild der Schleife (r184 `nodeFrame.frameId` zählt
        // jeden Render-Lauf außerhalb des Animations-Takts mit — am Markt 3 je Bild, keine Wurzel ruhte)
        const bild = this._gangBild !== undefined ? this._gangBild : NaN;
        const G = this._gangSzene || (this._gangSzene = { bild: -1, laeufe: 0, wurzeln: 0, ruhend: 0, zeugeLaut: 0 });
        if (G.bild !== bild) {
            G.laeufe = 0;
            G.bild = bild;
        }
        G.laeufe++;
        const kinder = scene.children;
        let ruhend = 0;
        for (let i = 0; i < kinder.length; i++) {
            const c = kinder[i];
            const w = c.__gang || (c.__gang = AnazhRealm._gangGedaechtnis());
            AnazhRealm._gangSchluessel(c, w.neu);
            // wer ein Bild fehlte (aus der Szene genommen, woanders gehangen), geht wieder
            const da = w.bild === bild || w.bild === bild - 1;
            if (force !== true && da && AnazhRealm.ruhtTeilbaum(w.alt, w.neu)) {
                if (AnazhRealm.zeugeRuht(w.zeuge, w.lage)) {
                    w.bild = bild;
                    ruhend++;
                    continue;
                }
                // DER NERV DER ZELLE: der Schlüssel sagt Ruhe, doch der Zeuge darunter rührte sich — ein Schreiber, den das Pfand
                // nicht kennt; einmal je Wurzel beim Namen, der Gang geht
                if (w.laut !== true) {
                    w.laut = true;
                    G.zeugeLaut = (G.zeugeLaut || 0) + 1;
                    this._bruchMelden(
                        `TEILBAUM RUHT, OBWOHL BEWEGT: die Wurzel „${c.name || c.type}“ trägt ihren Schlüssel (Lage, Pfand ${w.neu[10]}), doch ihr Zeuge „${w.zeuge.name || w.zeuge.type}“ rührte sich (Lage ${Array.from(w.lage).map((v) => +v.toFixed(4)).join(" ")} → ${AnazhRealm._zeugeLage(w.zeuge, []).map((v) => +v.toFixed(4)).join(" ")}) · Schwelle: jede Änderung der Lage · Täter: der Halter des Teilbaums (sein Pfand, AnazhRealm._ruhePfand) · Gesetz: stamm/bild-kosten.js`, // prettier-ignore
                        new Error("teilbaum-ruht-bewegt")
                    );
                }
            }
            c.updateMatrixWorld(force);
            const t = w.alt;
            w.alt = w.neu;
            w.neu = t;
            if (w.besuchtBild !== bild) {
                w.besuchtBild = bild;
                w.besuche = 0;
            }
            w.besuche++;
            w.bild = bild;
            if (w.zeuge === null || w.zeuge.parent === null) w.zeuge = AnazhRealm._gangZeuge(c);
            AnazhRealm._zeugeLage(w.zeuge, w.lage);
        }
        G.wurzeln = kinder.length;
        G.ruhend = ruhend;
        // die Zeit des Gangs (gleitend, zwei Lesungen der Wanduhr je Lauf — Tracy-Handbuch §2.2.3: ≈ 2,25 ns je Zone)
        const dt = performance.now() - t0;
        G.ms = G.ms === undefined ? dt : G.ms + (dt - G.ms) * 0.05;
    }

    // DER LESER DES GANGS (der Griff, auf Zuruf — kein Takt): besuchte Knoten im letzten ganzen Bild gegen die, die r184 besucht hätte
    // (jede Wurzel in jedem Lauf), dazu Wurzeln, ruhende im letzten Lauf und der Nerv
    _szeneGangStand() {
        const G = this._gangSzene;
        const scene = this.state.scene;
        if (!G || !scene) return null;
        const zahl = (o) => {
            let n = 1;
            for (let i = 0; i < o.children.length; i++) {
                const c = o.children[i];
                n += Object.prototype.hasOwnProperty.call(c, "updateMatrixWorld") ? 1 : zahl(c); // ein Leib in Ruhe: nur seine Wurzel
            }
            return n;
        };
        let alle = 1,
            besucht = 1;
        for (const c of scene.children) {
            const n = Object.prototype.hasOwnProperty.call(c, "updateMatrixWorld") ? 1 : zahl(c);
            alle += n;
            const w = c.__gang;
            if (w && w.besuchtBild === G.bild) besucht += n * w.besuche;
        }
        const laeufe = G.laeufe || 1; // der Leser steht zwischen zwei Bildern: das letzte ist ganz
        return {
            bild: G.bild,
            laeufeJeBild: laeufe,
            knotenJeLauf: alle,
            besuchtJeBild: besucht,
            ohneGedaechtnisJeBild: alle * laeufe,
            wurzeln: G.wurzeln,
            ruhendImLetztenLauf: G.ruhend,
            msJeLauf: G.ms === undefined ? null : +G.ms.toFixed(3),
            nervLaut: G.zeugeLaut || 0,
        };
    }

    // die Sicht eines Passes (der Haken der Welt-Szene) mit ihrem Preis im gemessenen Bild.
    // DIE WAHL ZAHLT IHR BUCH (kosten1 9.12.): `_passSicht` (Bild/wahl: Arenen, Instanzen, Kaskaden) läuft IN jedem Render-Lauf der
    // Welt-Szene (r184 `onBeforeRender`/`onAfterRender`), also zwischen den Säumen der Buch-Uhr (`_uhrZeichnet`) — sie stand ganz im
    // Pass `zeichnen:szene` und damit bei bild-kosten (Markt Daetert 9.12.: Wahl 3,38 von 12,7 ms der Pässe). Zwei Schnitte der Uhr
    // um sie geben jede Millisekunde dem Buch, das sie rechnet; der Pass behält, was der Renderer selbst tut. Preis: zwei Lesungen der
    // Wanduhr je Lauf (Tracy-Handbuch §2.2.3, ≈ 2,25 ns je Zone).
    _passSichtPreis(kamera, nach) {
        const U = this._uhr;
        const pass =
            U !== undefined && U.zeichnet === true && U.passe && U.passe.length ? U.passe[U.passe.length - 1] : null;
        if (pass !== null) this._perfSenseLap(pass);
        else if (!AnazhRealm.wahlImPass(U) && this._wahlOhnePassLaut !== true) {
            // DER NERV DER ZELLE: das Bild zeichnet, aber kein Saum der Buch-Uhr trägt den Lauf (der Inspektor-Haken fehlt) — die
            // Wahl fiele ungeschnitten in den offenen Teil; einmal je Seite beim Namen
            this._wahlOhnePassLaut = true;
            this._bruchMelden(
                "WAHL OHNE PASS: die Welt-Szene zeichnet im Takt (`_uhr.zeichnet`), doch kein Pass der Buch-Uhr ist offen (`_uhr.passe` leer, der Saum `renderer.inspector` von `_uhrZeichnet` fehlt) — die Zeit der Wahl fiele dem offenen Teil zu · Schwelle: ein Lauf ohne Pass · Täter: stamm/dirigent-regler.js (_uhrZeichnet) · Gesetz: stamm/bild-kosten.js", // prettier-ignore
                new Error("wahl-ohne-pass")
            );
        }
        const P = this._bildPreis;
        const e = P !== undefined && P.an === true ? P.stapel[P.stapel.length - 1] : undefined;
        if (e === undefined) this._passSicht(kamera, nach);
        else {
            const t = performance.now();
            this._wahlGliederMessen(P, () => this._passSicht(kamera, nach));
            e.sicht += performance.now() - t;
        }
        if (pass !== null) this._perfSenseLap("_passSicht");
    }

    // DER LESER: das letzte gefaltete Fenster (ms je Bild), sein Alter; `kurz` für die Leistung der Tür (die acht teuersten Gruppen)
    _bildKostenStand(kurz) {
        const P = this._bildPreis;
        const L = P && P.letzt;
        if (!L) return kurz ? null : { offen: "das erste Fenster misst noch", gemessen: P ? P.n : 0 };
        const alter_s = Math.round((performance.now() - L.um) / 100) / 10;
        if (!kurz) return Object.assign({ alter_s }, L);
        return {
            alter_s,
            ms: L.ms,
            pass: L.pass,
            stufen: L.stufen,
            // DIE GPU-SCHEIBE JE KLASSE (bild-diaet 3, `_gpuScheibeStand`): [Klasse, ms je Bild, Scheibe, Quelle], wer reißt um wie viel
            gpu: this._gpuScheibeStand(),
            // ruhend bezahlt (takt30): Summe und die acht teuersten Gruppen [Name, Buch, Prüfungen „ruht“ je Bild, ms, Auffrischungen,
            // Zustand ms, Gang ms, Objekt-Gang ms, Tor ms, Tor zu je Bild (eine Quelle meldete sich), Stand ms, geteilte Ladungen je Bild]
            ruhend: L.ruhend_summe
                ? Object.assign({}, L.ruhend_summe, {
                      gruppen: L.ruhend.slice(0, 8).map((g) => {
                          const z = [g.name, g.buch, g.n, g.ms, g.frisch, g.zustand, g.gang, g.objektGang];
                          return z.concat([g.tor, g.torZu, g.stand, g.hochGeteilt, g.pass]);
                      }),
                  })
                : null,
            // die Glieder der Wahl in ms je Bild, dazu ihr Wecker (takt31, `_wahlZensusStand`): gerechnet n von m Arenen und der Eingang
            wahl: Object.assign({}, L.wahl, { arenen: this._wahlZensusStand ? this._wahlZensusStand() : null }),
            unbenannt: L.unbenannt,
            gruppen: L.gruppen.slice(0, 8).map((g) => [g.name, g.buch, g.ms, g.aufrufe, g.dreiecke]),
            // was die Wahl der Arenen im jüngsten zurückgelesenen Bild NICHT zeichnete (früh verdeckt) und spät doch zeigte
            // (Bild/tiefe `arenaBild`, gezählt im Rechen-Schritt der Wahl)
            verdeckt: this._sichtTiefeZ ? this._sichtTiefeZ.arenaBild : null,
            // die Karten des Stehenden (Bild/schatten, `_schattenTeilStand`): volle · kopierte Züge je s und je Bild, der häufigste Grund
            schatten: this._schattenTeilStand(),
            // der Zensus der Kette (`_schottLesen`): je Ziel die nicht endlichen Pixel aller Zählungen seit dem Laden, die jüngste
            // Zählung, das früheste Ziel der jüngsten Zählung mit Fall, die Zählungen mit Fall, ein stehender Zensus beim Namen
            nicht_endlich: this._schott
                ? Object.assign({}, this._schott.summe, {
                      letzt: this._schott.letzt,
                      zuerst: this._schott.zuerst,
                      faelle: this._schott.faelle,
                      kaputt: this._schott.kaputt,
                  })
                : null,
        };
    }

    // die Glieder des Preises (die Haken rufen sie am Welt-Objekt, `_bildPreisHaken`): Pass vor/nach, Objekt vor/nach, die Faltung
    _bildPreisPassVor(P, scene, camera) {
        const pass =
            scene === this.state.scene
                ? this._zeichenPass(scene, camera).slice(9)
                : scene && scene.isScene === true
                  ? "andere"
                  : "nach";
        const e = {
            t0: performance.now(),
            pass,
            kam:
                (!camera || camera === this.state.camera ? "" : ":" + (camera.name || camera.type)) +
                (scene && scene.overrideMaterial ? "!ueber" : ""),
            erst: 0,
            sicht: 0,
            sichtVor: 0,
            innen0: P.innen,
            imB0: P.imBuendel,
            ...this._bildPreisZahl(P),
        };
        P.imBuendel = 0;
        const lk = pass + e.kam;
        const LP = P.laeufe || (P.laeufe = {});
        LP[lk] = (LP[lk] || 0) + 1; // die Läufe je Pass und Kamera (leistung3 8.12., Kennwert)
        P.stapel.push(e);
        return e;
    }
    // der Zähler des Renderers am Beginn eines Passes und der Stand des Verschachtelten (`_bildPreisPassNach`)
    _bildPreisZahl(P) {
        const I = this.state.renderer.info.render;
        return { dc: I.drawCalls, tri: I.triangles, dc0: P.innenDc, tri0: P.innenTri };
    }
    _bildPreisPassNach(P, e) {
        const t1 = performance.now();
        const dt = t1 - e.t0;
        P.pass[e.pass] += dt - (P.innen - e.innen0);
        P.stufe.vorlauf += (e.erst || t1) - e.t0 - (e.erst ? e.sichtVor : e.sicht);
        P.stufe.sicht += e.sicht;
        P.innen = e.innen0 + dt;
        // die Aufrufe und Dreiecke des Passes: wer ihn verschachtelt (der erste Empfänger den Schatten, der Knoten der Nach-Kette die
        // Szene), zieht sie ab wie seine Zeit
        const I = this.state.renderer.info.render;
        P.innenDc = e.dc0 + (I.drawCalls - e.dc);
        P.innenTri = e.tri0 + (I.triangles - e.tri);
        P.imBuendel = e.imB0;
        P.stapel.pop();
    }

    // vor einem Objekt oder Bündel: der Vorlauf seines Passes endet am ersten
    _bildPreisObjektVor(P, rend) {
        const t0 = performance.now();
        const e = P.stapel[P.stapel.length - 1];
        if (e !== undefined && e.erst === 0) {
            e.erst = t0;
            e.sichtVor = e.sicht;
        }
        const R = rend.info.render;
        return {
            t0,
            innen0: P.innen,
            obj0: P.objInnen,
            tri0: R.triangles,
            dc0: R.drawCalls,
            iDc: P.innenDc,
            iTri: P.innenTri,
        };
    }
    _bildPreisNach(P, rend, v, o, stufe) {
        const dt = performance.now() - v.t0;
        const renders = P.innen - v.innen0;
        const objekte = stufe === "buendel" ? P.objInnen - v.obj0 : 0;
        const ms = dt - renders - objekte;
        P.stufe[stufe] += ms;
        if (stufe === "objekte" && rend._currentRenderBundle) P.objInnen += ms;
        const g = this._bildPreisGruppe(P, o);
        const R = rend.info.render;
        g.ms += ms;
        g.aufrufe += R.drawCalls - v.dc0 - (P.innenDc - v.iDc);
        g.dreiecke += R.triangles - v.tri0 - (P.innenTri - v.iTri);
    }
    // die Gruppe eines gezeichneten Dings (der Name einmal je Fenster): Zeit, Aufrufe, Dreiecke, Zustand, ruhend bezahlt
    _bildPreisGruppe(P, o) {
        let g = P.je.get(o);
        if (g !== undefined) return g;
        let name;
        try {
            name = this._taeterKlasse(o);
        } catch {
            name = "UNBENANNT:" + o.type;
        }
        g = P.gruppe.get(name);
        if (g === undefined)
            P.gruppe.set(
                name,
                (g = {
                    name,
                    buch: this._bildBuch(o),
                    ms: 0,
                    aufrufe: 0,
                    dreiecke: 0,
                    zustand: 0,
                    ruhN: 0,
                    ruhMs: 0,
                    frisch: 0,
                })
            );
        P.je.set(o, g);
        return g;
    }
    // die acht häufigsten Wecker beim Namen (`_bildPreisGliedName`) — nie ein Gang über den Zustand: ein Getter dort baut (Akt 1285)
    _bildPreisGliederNamen(P, n) {
        return [...(P.glied || new Map())]
            .sort((x, y) => y[1] - x[1])
            .slice(0, 8)
            .map(([node, z]) => [
                AnazhRealm._bildPreisGliedName(node) + "@" + node._preisGruppe,
                Math.round((z / n) * 10) / 10,
            ]);
    }
    _bildPreisFalten(P) {
        const n = Math.max(1, P.n);
        const r2 = (x) => Math.round((x / n) * 100) / 100;
        const pass = {};
        let summe = 0;
        for (const k in P.pass) {
            pass[k] = r2(P.pass[k]);
            summe += P.pass[k];
        }
        const S = P.stufe;
        const gruppen = [...P.gruppe.values()]
            .sort((a, b) => b.ms - a.ms)
            .slice(0, AnazhRealm.BILD_PREIS.gruppen)
            .map((g) => ({
                name: g.name,
                buch: g.buch,
                ms: r2(g.ms),
                aufrufe: Math.round(g.aufrufe / n),
                dreiecke: Math.round(g.dreiecke / n),
            }));
        let unbenannt = 0;
        for (const k of P.gruppe.keys()) if (k.startsWith("UNBENANNT")) unbenannt++;
        // RUHEND BEZAHLT (takt30): je Gruppe die Prüfungen, die „ruht“ sagten, und ihre Zeit; dazu die Auffrischungen und der ganze Zustand
        const alle = [...P.gruppe.values()].filter((g) => g.zustand > 0);
        const ruhend = alle
            .sort((a, b) => b.ruhMs - a.ruhMs)
            .slice(0, AnazhRealm.BILD_PREIS.gruppen)
            .map((g) => ({
                name: g.name,
                buch: g.buch,
                n: Math.round(g.ruhN / n),
                ms: r2(g.ruhMs),
                frisch: Math.round((g.frisch / n) * 10) / 10,
                zustand: r2(g.zustand),
                gang: r2(g.gang || 0),
                objektGang: r2(g.og || 0),
                tor: r2(g.tor || 0),
                torZu: Math.round(((g.torNein || 0) / n) * 10) / 10,
                stand: r2(g.stand || 0),
                hochGeteilt: Math.round(((g.hochG || 0) / n) * 10) / 10,
                hochEigen: Math.round(((g.hochE || 0) / n) * 10) / 10,
                // je Pass die Prüfungen „ruht“ je Bild (`_bildPreisZustand`)
                pass: Object.fromEntries(
                    Object.entries(g.ruhPass || {}).map(([k, z]) => [k, Math.round((z / n) * 10) / 10])
                ),
            }));
        let rN = 0,
            rMs = 0,
            fr = 0,
            gang = 0,
            og = 0,
            hG = 0,
            hE = 0;
        for (const g of alle) {
            [rN, rMs, fr] = [rN + g.ruhN, rMs + g.ruhMs, fr + g.frisch];
            [gang, og, hG, hE] = [gang + (g.gang || 0), og + (g.og || 0), hG + (g.hochG || 0), hE + (g.hochE || 0)];
        }
        // DIE GLIEDER DER WAHL (`_wahlGliederMessen`): ms je Bild je Glied, der Rest der Wahl heißt `_passSicht`
        const W = P.wahl || {};
        let innen = 0;
        const wahl = {};
        for (const k of AnazhRealm.WAHL_GLIEDER)
            if (W[k] > 0) {
                wahl[k] = r2(W[k]);
                innen += W[k];
            }
        wahl._passSicht = r2(S.sicht - innen);
        return {
            um: performance.now(),
            bilder: n,
            jedes: AnazhRealm.BILD_PREIS.jedes,
            ms: r2(summe),
            ruhend_summe: {
                n: Math.round(rN / n),
                ms: r2(rMs),
                frisch: Math.round((fr / n) * 10) / 10,
                gang: r2(gang),
                objektGang: r2(og),
                hochGeteilt: Math.round((hG / n) * 10) / 10,
                hochEigen: Math.round((hE / n) * 10) / 10,
                // die EINE Ansicht (bild-diaet (15)): die Zahl ihrer Glieder (`voll` zählt Werte über ihrer Grenze, wo es eine gibt)
                ansicht: AnazhRealm._ansicht
                    ? { glieder: AnazhRealm._ansicht.glieder.length, voll: AnazhRealm._ansicht.voll | 0 }
                    : null,
                // die Glieder, die die geteilten Ladungen wecken: [Name@Gruppe, Ladungen je Bild], die acht häufigsten
                hochGlieder: this._bildPreisGliederNamen(P, n),
            },
            ruhend,
            wahl,
            pass,
            mess: r2(P.mess || 0), // die Zeit der Messung selbst je gemessenem Bild (abgezogen, nie einem Buch gebucht)
            laeufe: Object.fromEntries(
                Object.entries(P.laeufe || {}).map(([k, z]) => [k, Math.round((z / n) * 10) / 10])
            ),
            stufen: {
                sichtbarkeit: r2(S.vorlauf),
                wahl: r2(S.sicht),
                zustand: r2(S.zustand + S.zustandB),
                zeichnen: r2(S.zeichnen),
                objekt: r2(S.objekte - S.zustand - S.zeichnen),
                buendel: r2(S.buendel - S.zustandB),
                rest: r2(summe - S.vorlauf - S.sicht - S.objekte - S.buendel),
            },
            unbenannt,
            gruppen,
        };
    }

    // DAS BUCH EINES GEZEICHNETEN OBJEKTS: der Teil des Takts, in dem sein oberster Knoten in die Welt-Szene kam (`_szeneNeuBuchen`)
    _bildBuch(o) {
        const scene = this.state.scene;
        let top = o;
        while (top.parent && top.parent !== scene) top = top.parent;
        return top.__teil ? this._buchVon(top.__teil) : "?";
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_bild_kosten]);

// ===== ATLAS · Bild/kosten — Außen-Konstanten =====
// DER PREIS DES BILDS (`_bildPreisTakt`): `jedes`: das gemessene Bild (jedes n-te); `fenster`: gemessene Bilder je Faltung; `gruppen`: die teuersten im Stand
// `fassung`: die Fassung der Haken (`_bildPreisHaken`); `diaet`: die Glieder der Diät, die er je Gruppe misst → ihr Feld
// (leistung1 8.12., gemessen am Markt Daetert, Radeon: das gemessene Bild kostet mit seinen Haken ≈ 0,45 ms mehr als das ungemessene —
// 22,64 ms Pässe gegen 22,19 — es steht nicht im Schwanz des p95; die Rate bleibt)
AnazhRealm.BILD_PREIS = Object.freeze({
    jedes: 8,
    fenster: 30,
    gruppen: 24,
    fassung: 5, // 5: die Messung zahlt sich selbst (leistung3 8.12.)
    gliederJe: 4, // die Glieder einer Ladung zählt jedes vierte gemessene Bild (`_bildPreisGlieder`, gewogen)
    messAnteil: 0.05, // die Scheibe der Messung am Gemessenen (Nerv `_bildPreisMessHaelt`)
    diaet: Object.freeze([
        ["_diaetGeteiltSchreiben", "gang"],
        ["_diaetObjektGang", "og"],
        ["_diaetRuhig", "tor"],
        ["_diaetStand", "stand"],
    ]),
});
// DIE GLIEDER DER WAHL (`_wahlGliederMessen`): was `_passSicht` (bild-wahl) je Pass ruft, beim Namen
AnazhRealm.WAHL_GLIEDER = Object.freeze([
    "_kaskadenSchmier",
    "_passSichtZurueck",
    "_kaskadenPassen",
    "_passWahlLage",
    "_arenaTakt",
    "_wieseAugeTakt",
    "_sichtTiefeBeginn",
    "_sichtTiefeRuht",
    "_instanzWahlGpu",
    "_chunkSatzPass",
    "_sichtTiefeRechnen",
    "_werferWahlPass",
]);
// der Schlüssel des Passes eines Render-Objekts im gemessenen Bild: Pass und Kamera des Laufs, „+b“ im Abspiel eines Bündels,
// „~spaet“ für den Stellvertreter des späten Zugs einer Arena (bild-wahl `_sichtArenaSpaet`)
// rein (leistung3 8.12.): hält die Messung ihre Scheibe? Das Zählen je gemessenem Bild (`mess`, ms) gegen das Gemessene (`ms`) —
// Band `BILD_PREIS.messAnteil` (Tracy-Handbuch §2.2.3: ≈ 2,25 ns je Zone; leistung1 maß das gemessene Bild ≈ 2 % teurer, 0,45 von 22 ms)
AnazhRealm._bildPreisMessHaelt = function (mess, ms) {
    return !(mess > 0 && ms > 0 && mess > AnazhRealm.BILD_PREIS.messAnteil * ms);
};
// der Selbsttest des Nervs (rein): provoziert feuert er, sonst bleibt er still
AnazhRealm._bildPreisMessSelbsttest = function () {
    const f = [];
    if (AnazhRealm._bildPreisMessHaelt(3, 14)) f.push("provoziert (3 ms Zählen bei 14 ms): der Nerv schwieg");
    if (!AnazhRealm._bildPreisMessHaelt(0.2, 14)) f.push("0,2 ms Zählen bei 14 ms: der Nerv feuerte");
    if (!AnazhRealm._bildPreisMessHaelt(0, 0)) f.push("ohne Messung: der Nerv feuerte");
    return f;
};
// rein, DER NERV DER WAHL (kosten1 9.12., `_passSichtPreis`): steht die Wahl eines Laufs in einem Pass der Buch-Uhr? `U` die Uhr —
// ohne Uhr oder außerhalb des gezeichneten Bilds (ein Einmal-Render bleibt beim Teil, der ihn rief) hält er; im Bild verlangt er
// einen offenen Pass, sonst fiele die Zeit der Wahl dem offenen Teil zu (bis 9.12. bild-kosten, Markt Daetert 3,4 ms je Bild)
AnazhRealm.wahlImPass = function (U) {
    return !U || U.zeichnet !== true || !!(U.passe && U.passe.length > 0);
};
// der Selbsttest des Nervs (rein): provoziert (das Bild zeichnet, kein Pass) feuert er, sonst bleibt er still
AnazhRealm._wahlImPassSelbsttest = function () {
    const f = [];
    if (AnazhRealm.wahlImPass({ zeichnet: true, passe: [] })) f.push("provoziert (Bild ohne Pass): der Nerv schwieg");
    if (!AnazhRealm.wahlImPass({ zeichnet: true, passe: ["zeichnen:szene"] })) f.push("Pass offen: der Nerv feuerte");
    if (!AnazhRealm.wahlImPass({ zeichnet: false, passe: [] })) f.push("Einmal-Render: der Nerv feuerte");
    if (!AnazhRealm.wahlImPass(undefined)) f.push("ohne Uhr: der Nerv feuerte");
    return f;
};
// ═══ DIE RUHE DES TEILBAUMS (kosten2 9.12., `_szeneGang`) — reine Funktionen ═══
// Armstrong 2017 (Unity Spotlight „Optimizing the hierarchy“): die Arbeit an der Hierarchie gehört nur den bewegten Wurzeln
// (≈ 10 FPS am Zielgerät, ≤ 50 bewegte je Wurzel); kosten1 9.12.: der Gang kostet den BESUCH (0,93 ms für 2 264 Knoten), nicht compose.
// Der Schlüssel einer Wurzel trägt jede Eingabe ihrer Matrizen: Lage (Position · Drehung · Maß) · das Pfand ihres Halters · die Zahl
// ihrer Kinder · die Pfeile, die in ihr stecken (`_pfeilInsTier` hängt sie tief ein) · NaN, solange eine Matrix von Hand wartet.
AnazhRealm.GANG_SCHLUESSEL = 14;
AnazhRealm._gangGedaechtnis = function () {
    return {
        alt: new Float64Array(AnazhRealm.GANG_SCHLUESSEL).fill(NaN),
        neu: new Float64Array(AnazhRealm.GANG_SCHLUESSEL),
        bild: NaN,
        besuchtBild: NaN,
        besuche: 0,
        zeuge: null,
        lage: new Float64Array(10),
        laut: false,
    };
};
// DAS PFAND DES HALTERS: was unter der Wurzel schreibt, ohne ihre Lage zu rühren. Ein lebender Leib in gefrorener Pose (die
// Anim-Raten-Leiter, kreatur-verhalten `_animEingefroren`: jenseits der Gestalt-Grenze, er steht, die Haltung ruht) schreibt keinen
// Knochen — sein Pfand steht (-1). Jede andere Wurzel hat kein Pfand (NaN, nie gleich): ihre Schreiber (Takt, Pose, Wind, ein
// Wasserrad zwischen zwei Läufen desselben Bilds — der Nerv nannte es am Markt) sind ungenannt, der Gang besucht sie in jedem Lauf.
// Das Pfand trägt jeden Schreiber, der die gefrorene Pose setzt, ohne die Leiter zu fragen: den Wechsel der Gelenk-Stufe (koerper-leib
// `_gelenkStufe` → `_gelenkRuhe` beim Schritt nach fern: -1 nah, -2 fern) und den Satz (`_tierSatzAus` → `_kreaturPoseFrisch`:
// im Satz kein Pfand) — der Nerv nannte den Fuchs am Markt, Zeuge flP, gefroren und doch gedreht (kosten2 9.12.).
AnazhRealm._ruhePfand = function (o) {
    const u = o.userData;
    if (!u || u._animEingefroren !== true || u.dying || !u._tierBaum || u._satz) return NaN;
    return u._gelenk && u._gelenk.istFern ? -2 : -1;
};
AnazhRealm._gangSchluessel = function (o, out) {
    const p = o.position,
        q = o.quaternion,
        s = o.scale;
    out[0] = p.x;
    out[1] = p.y;
    out[2] = p.z;
    out[3] = q.x;
    out[4] = q.y;
    out[5] = q.z;
    out[6] = q.w;
    out[7] = s.x;
    out[8] = s.y;
    out[9] = s.z;
    out[10] = AnazhRealm._ruhePfand(o);
    out[11] = o.children.length;
    const u = o.userData;
    out[12] = u && u._steckPfeile ? u._steckPfeile.length : 0;
    out[13] = o.matrixWorldNeedsUpdate === true ? NaN : 0;
    return out;
};
// rein: ruht der Teilbaum? Jede Eingabe gleich wie beim letzten Besuch (NaN ist nie gleich: der erste Besuch, eine wartende Matrix)
AnazhRealm.ruhtTeilbaum = function (alt, neu) {
    if (!alt || !neu || alt.length !== neu.length) return false;
    for (let i = 0; i < neu.length; i++) if (alt[i] !== neu[i]) return false;
    return true;
};
// DER ZEUGE: der tiefste Knoten der ersten Kinder (beim Leib ein End-Glied) — seine Lage merkt der Besuch, die Ruhe prüft sie
AnazhRealm._gangZeuge = function (o) {
    let z = o;
    for (let d = 0; d < 12 && z.children && z.children.length > 0; d++) z = z.children[0];
    return z;
};
AnazhRealm._zeugeLage = function (z, out) {
    const p = z.position,
        q = z.quaternion,
        s = z.scale;
    out[0] = p.x;
    out[1] = p.y;
    out[2] = p.z;
    out[3] = q.x;
    out[4] = q.y;
    out[5] = q.z;
    out[6] = q.w;
    out[7] = s.x;
    out[8] = s.y;
    out[9] = s.z;
    return out;
};
// rein, DER NERV DER ZELLE: steht der Zeuge, wo ihn der letzte Besuch sah? Schwelle: jede Änderung (die Ruhe ist exakt, nie ungefähr)
AnazhRealm.zeugeRuht = function (z, lage) {
    if (!z) return true;
    const p = z.position,
        q = z.quaternion,
        s = z.scale;
    return (
        p.x === lage[0] &&
        p.y === lage[1] &&
        p.z === lage[2] &&
        q.x === lage[3] &&
        q.y === lage[4] &&
        q.z === lage[5] &&
        q.w === lage[6] &&
        s.x === lage[7] &&
        s.y === lage[8] &&
        s.z === lage[9]
    );
};
// der Selbsttest (rein): jede Eingabe weckt, ein gefrorener Leib ruht über Bilder, der Mutant („ruht, obwohl bewegt“: die Lage fehlt im
// Vergleich) wird rot, der Nerv feuert provoziert und schweigt sonst
AnazhRealm._ruhtTeilbaumSelbsttest = function (fn) {
    const ruht = fn || AnazhRealm.ruhtTeilbaum;
    const f = [];
    const knoten = (kinder) => ({
        position: { x: 1, y: 2, z: 3 },
        quaternion: { x: 0, y: 0, z: 0, w: 1 },
        scale: { x: 1, y: 1, z: 1 },
        children: kinder || [],
        userData: {},
        matrixWorldNeedsUpdate: false,
        parent: null,
    });
    const glied = knoten();
    const o = knoten([knoten([glied])]);
    const k = () => AnazhRealm._gangSchluessel(o, new Float64Array(AnazhRealm.GANG_SCHLUESSEL));
    const erst = new Float64Array(AnazhRealm.GANG_SCHLUESSEL).fill(NaN);
    if (ruht(erst, k())) f.push("der erste Besuch ruht");
    if (ruht(k(), k())) f.push("ohne Pfand ruht er");
    o.userData._animEingefroren = true;
    o.userData._tierBaum = {};
    if (!ruht(k(), k())) f.push("der gefrorene Leib geht in jedem Bild");
    let a = k();
    o.position.x += 0.01;
    if (ruht(a, k())) f.push("ruht, obwohl bewegt (Position)");
    a = k();
    o.quaternion.y = 0.1;
    if (ruht(a, k())) f.push("ruht, obwohl gedreht");
    a = k();
    o.scale.z = 1.5;
    if (ruht(a, k())) f.push("ruht, obwohl gewachsen");
    o.userData.dying = { t: 0 };
    if (ruht(k(), k())) f.push("der fallende Leib ruht");
    o.userData.dying = undefined;
    o.userData._satz = {};
    if (ruht(k(), k())) f.push("der Leib im Satz ruht");
    o.userData._satz = null;
    o.userData._gelenk = { istFern: false };
    a = k();
    o.userData._gelenk.istFern = true;
    if (ruht(a, k())) f.push("die Gelenk-Stufe wechselt nach fern, er ruht");
    a = k();
    if (!ruht(a, k())) f.push("fern gefroren geht er in jedem Bild");
    o.userData._gelenk = undefined;
    a = k();
    o.matrixWorldNeedsUpdate = true;
    if (ruht(a, k())) f.push("die Matrix von Hand wartet, er ruht");
    o.matrixWorldNeedsUpdate = false;
    a = k();
    o.children.push(knoten());
    if (ruht(a, k())) f.push("ein neues Kind, er ruht");
    a = k();
    o.userData._steckPfeile = [{}];
    if (ruht(a, k())) f.push("ein Pfeil steckt, er ruht");
    o.userData._animEingefroren = false;
    if (ruht(k(), k())) f.push("aufgetaut ruht er");
    if (fn === undefined) {
        // der Mutant: die Lage fehlt im Vergleich — der Test muss ihn rot nennen
        const mutant = (x, y) => {
            for (let i = 10; i < y.length; i++) if (x[i] !== y[i]) return false;
            return true;
        };
        if (AnazhRealm._ruhtTeilbaumSelbsttest(mutant).length === 0) f.push("der Mutant (ohne Lage) bleibt grün");
        const z = AnazhRealm._gangZeuge(o);
        if (z !== glied) f.push("der Zeuge ist nicht das tiefste erste Glied");
        const lage = AnazhRealm._zeugeLage(z, new Float64Array(10));
        if (!AnazhRealm.zeugeRuht(z, lage)) f.push("der Nerv feuert ohne Bruch");
        z.quaternion.x = 0.2;
        if (AnazhRealm.zeugeRuht(z, lage)) f.push("provoziert (der Zeuge dreht): der Nerv schwieg");
    }
    return f;
};
AnazhRealm._bildPreisPassSchluessel = function (P, ro) {
    const e = P.stapel[P.stapel.length - 1];
    const o = ro && ro.object;
    return (e ? e.pass + e.kam : "?") + (P.imBuendel > 0 ? "+b" : "") + (o && o.__arenaSpaet ? "~spaet" : "");
};
AnazhRealm._bildPreisLeer = function () {
    return {
        an: false,
        bild: 0,
        n: 0,
        innen: 0, // die Zeit der verschachtelten Renders seit Beginn des Bilds (jede Messung zieht ihre ab)
        innenDc: 0, // die Aufrufe und Dreiecke der verschachtelten Renders seit Beginn des Bilds
        innenTri: 0,
        objInnen: 0, // die Zeit der Objekte, die in einer Bündel-Aufnahme zeichneten (das Bündel zieht sie ab)
        imBuendel: 0, // im Abspiel eines Bündels (je Render-Lauf; sein Zustand ist der seiner Bürger)
        stapel: [],
        laeufe: {}, // je Pass und Kamera die Render-Läufe des Fensters
        je: new Map(), // Objekt → Gruppe (der Name einmal je Fenster)
        gruppe: new Map(), // Name → { name, buch, ms, aufrufe, dreiecke, zustand, ruhN, ruhMs, frisch }
        wahl: {}, // Glied der Wahl → ms (`_wahlGliederMessen`)
        pass: { szene: 0, schatten: 0, nach: 0, andere: 0 },
        stufe: { vorlauf: 0, sicht: 0, objekte: 0, buendel: 0, zustand: 0, zustandB: 0, zeichnen: 0 },
        letzt: null,
    };
};
// der Name eines Glieds im Zensus: sein Name, sonst die Singletons des Vendors beim Namen (TSL `time` · `deltaTime` · `frameId`),
// sonst Nummer · Typ · Takt (`#1801 float render`) — ein namenloser Bild-Wert nennt so wenigstens, wie er sich stellt
AnazhRealm._bildPreisGliedName = function (node) {
    if (node.name) return node.name;
    const T = THREE.TSL;
    for (const k of ["time", "deltaTime", "frameId"]) if (T[k] === node) return "TSL." + k;
    const U = AnazhRealm.__bewegungU;
    if (U && U.bild === node) return "bewegungBild";
    const t = typeof node.getNodeType === "function" ? node.nodeType || "?" : "?";
    return "#" + node.id + " " + t + " " + node.getUpdateType();
};
// DIE KNOCHEN OHNE ZEICHNER (takt5, 6.12.): r184 geht in JEDEM Pass jeden sichtbaren Knoten der Szene durch (`_projectObject`
// prüft Ebene und Art und steigt in jedes Kind) — ein Knochen zeichnet nie. Am Markt Daetert (6.12.) waren 911 von 1 509 sichtbaren
// Knoten Knochen (später 1 052 von 1 686), die meisten in Ketten ohne ein Mesh darunter: der Gang der Sicht lief über sie in Szene und jeder Kaskade. Eine
// Kette nur aus Knochen ist für den Gang unsichtbar (`visible` hält three im Gang, nie in der Matrix: `updateMatrixWorld` rechnet
// jeden Knochen weiter, die Haut liest ihn). Hängt jemand später ein Ding an einen Knochen (das Werkzeug an die Hand), wird die
// Kette bis zur Wurzel wieder sichtbar (der EINE Haken an `Bone.add`). Einmal je Skelett, beim ersten Zeichnen seines Leibs.
AnazhRealm._knochenBlind = function (sk) {
    sk.__bildBlind = true;
    const B = THREE.Bone && THREE.Bone.prototype;
    if (B && B.add.__knochenSicht !== true) {
        const roh = B.add;
        B.add = function () {
            for (let x = this; x && x.isBone === true; x = x.parent) if (x.visible === false) x.visible = true;
            return roh.apply(this, arguments);
        };
        B.add.__knochenSicht = true;
    }
    const rein = new Map();
    const istRein = (b) => {
        let v = rein.get(b);
        if (v !== undefined) return v;
        v = true;
        for (const c of b.children) if (c.isBone !== true || !istRein(c)) v = false;
        rein.set(b, v);
        return v;
    };
    // der GANZE Baum der Gelenke, nicht nur die Haut-Gelenke des Skeletts (`skinJoints`): jedes Gelenk des Ofens ist ein Knochen
    // (koerper-leib `_ofenAssembleAsset`), am Markt trugen 746 von 1 052 gegangenen Knochen keine Haut
    const wurzeln = new Set();
    for (const b of sk.bones) {
        let w = b;
        while (w && w.parent && w.parent.isBone === true) w = w.parent;
        if (w && w.isBone === true) wurzeln.add(w);
    }
    const blind = (b) => {
        if (istRein(b)) return void (b.visible = false); // die Wurzel der reinen Kette trägt es
        for (const c of b.children) if (c.isBone === true) blind(c);
    };
    for (const w of wurzeln) blind(w);
};
// DIE LUFT (V18.530, `_luftEnsure`): Koschmieder-Extinktion mit Höhen-Abnahme. Die Anker sind BEOBACHTBARE
// Sichtweiten (Kontrast eines Gelände-Pixels fällt unter `kontrast`): ein klarer Sommertag trägt Gelände-
// Silhouetten 20 km weit (Mitteleuropa, Sommer-Dunst 15–30 km), Starkregen im Sturm 1,5 km. Die reine Luft ist
// Rayleigh bei 550 nm auf Meereshöhe (1,16·10⁻⁵/m, V ≈ 340 km). Der Dunst sitzt in der Grenzschicht: Skalenhöhe
// 1 km über dem Meeresspiegel — dieselbe Luft ist das Aerosol der EINEN Atmosphäre (D3, `_atmoMedium`): ihre Keule zur
// Sonne trägt die Mie-Phase des Gesetzes. Die Anker wohnen EINMAL im Gesetz (foundry-core `ATMO_GESETZ.luft`, auch das Labor
// liest sie); hier kommt nur die Sicht unter Wasser hinzu. Fehlt der Kern, bricht es laut.
AnazhRealm._atmoKern = function () {
    const tc = typeof globalThis !== "undefined" ? globalThis.__terrainCore : null;
    const G = tc ? tc.ATMO_GESETZ : null;
    if (!G || !G.luft || !G.nacht) throw new Error("Die Atmosphäre: foundry-core.js fehlt (__terrainCore.ATMO_GESETZ)");
    return G;
};
// DAS AUGE DER NACHT (K66, die Post-Kette `_ensurePostProcessing`: die Sättigung je Pixel unter der Nacht): das mesopische Band
// der CIE 191:2010 — unter `staebchenCd` sieht das Auge ohne Farbe (Stäbchen), über `zapfenCd` voll (Zapfen); eine
// Leuchtdichte der Welt (Albedo/π · Bestrahlung) mal die EINE Skala (`__weltLicht.EINHEIT_LX`) ist cd/m² — bis
// licht-eine-skala trug die Nacht dafür eine eigene Eichung (1,16 lx je Einheit).
// `skotopisch`: die Gewichte der skotopischen Leuchtdichte für lineares sRGB — die Zeile V′ = −0,702·X + 1,039·Y + 0,433·Z
// (Pattanaik et al. 1998, auch Jensen et al. 2000 „Night Rendering") durch die sRGB→XYZ-Matrix (D65): R −0,0603 · G 0,5437 ·
// B 0,3599; das Rot steht auf 0 (eine Erregung ist nie negativ).
// `staebchenStaerke`: die EINE Stärke des Stäbchen-Graus. Ihr Zweck war immer „der Boden bleibt nachts lesbar": ANKER = der Boden
// 1–3 m der Prüfbühne S0 um Mitternacht ohne Feuer trägt dieselbe Luma wie main (24,1 ± 0,3; gate:pruefbuehne-licht, Soll ≥ 22).
// Der Mondton war die Herleitung für die FORM (V′), der Boden ist der Zweck der STÄRKE (Koordinator 17.11.).
// `umkehrSchritte`: so oft liest die Umkehr den Stäbchen-Anteil an ihrem Urbild neu (Fixpunkt; gemessen an der Linse (j)).
AnazhRealm.NACHT_AUGE = Object.freeze({
    staebchenCd: 0.005,
    zapfenCd: 5,
    skotopisch: Object.freeze([0, 0.5437, 0.3599]),
    staebchenStaerke: 1.22,
    umkehrSchritte: 3,
    // `ton`: der Ton des Stäbchen-Graus (nacht-farbe) — der EINE Ton der Nacht des Gesetzes (`ATMO_GESETZ.nacht.mond`, 0x9fb8dc)
    // als GESEHENER Ton: das Auge liefert ein Bild, sein Hex ist der Ton am Schirm (sRGB, dekodiert zu linear: b/r 2,06), auf
    // Leuchtdichte 1 (Rec. 709): das Grau trägt seine Leuchtdichte, die Nacht ihren Ton. Linear gelesen (b/r 1,38) blieb er im
    // Bild der Nacht unsichtbar (Himmel Sättigung 0,28, das Dach grau; GTX 1050, Fresnid Uhr 0,02)
    ton: Object.freeze(
        ((m) => m.map((c) => c / (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2])))(
            AnazhRealm._atmoKern().nacht.mond.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
        )
    ),
});
// DIE EINE SZENEN-SKALA (K50, `_szeneSkalaWirk`): die Szene rendert in SZENE_SKALA × Ausgabe, die zeitliche Auflösung
// (`_zeitAufloesung`, TAAU) löst auf die Ausgabe auf. 0,75 = 56 % der Pixel-Arbeit; der Spieler stellt sie im Menü (0,5..1).
AnazhRealm.SZENE_SKALA = 0.75;
AnazhRealm.SZENE_SKALA_MIN = 0.5;
// Der Resolve der Hochskalierung (`_zeitAufloesung`): das Gewicht je Eingangs-Texel exp(−ZEIT_KERN · d²), d in Ausgabe-Pixeln;
// die Breite der Varianz-Klemme im Stand (r184: 1); die Nach-Schärfe je fehlendem Skalen-Anteil (`nachSchaerfe`).
AnazhRealm.ZEIT_KERN = 7;
AnazhRealm.ZEIT_GAMMA_RUHE = 1.25;
// DER ZENSUS DER KETTE (`_schottLesen`): je so viele Bilder EINE Zählung der nicht endlichen Pixel je Ziel (32 Byte zurück) — bei
// 41 Bildern/s ≈ 1,5 s
AnazhRealm.SCHOTT_TAKT = 60;
// die Ziele des Zensus in der Folge der Kette: Farbe und Bewegung des Szenen-Passes, die Ausgabe des Resolve (das Schott), die
// Anpassung des Orts und der Schacht der Godrays — `zuerst` ist das früheste, das fiel
AnazhRealm.SCHOTT_FAECHER = Object.freeze(["szene", "bewegung", "resolve", "ort", "godray"]);
// DIE FREIGABE EINES GPU-GEDÄCHTNISSES (`_gpuGedaechtnis`): jeder Puffer des Satzes fällt mit `destroy()`, eine Textur von three
// (die Attrappe des Abbilds) mit `dispose()` — auch je Glied einer Liste (die Stufen der Sicht-Tiefe, die Fächer des Schotts).
// Was der Satz nur LIEST, bleibt: eine rohe GPU-Textur gehört three (Quelle und Ziel des Abbilds, das Abbild der Sicht-Tiefe), ein
// fremder Satz ist ein Objekt mit eigenem Halter (die Sicht-Tiefe in der Wahl).
// → die Zahl der freigegebenen Stücke
AnazhRealm._gpuFreigeben = function (satz) {
    const roh = (v) => typeof globalThis.GPUBuffer === "function" && v instanceof globalThis.GPUBuffer;
    let n = 0;
    const eins = (v) => {
        if (roh(v)) {
            v.destroy();
            n++;
        } else if (v && v.isTexture === true && typeof v.dispose === "function") {
            v.dispose();
            n++;
        }
    };
    for (const v of Object.values(satz)) {
        if (!Array.isArray(v)) eins(v);
        else
            for (const x of v)
                x && Object.getPrototypeOf(x) === Object.prototype ? Object.values(x).forEach(eins) : eins(x);
    }
    return n;
};
// DAS DECKUNGS-GEDÄCHTNIS des Resolve (A3b, `_zeitAufloesung`): eine Deckungs-Kante ist ein Tiefen-Sprung im 3×3 über `kante`
// relativ (Δz/z: 0,4 m auf 20 m — Blatt vor Blatt zählt); das Gedächtnis folgt ihr mit `rate` je Frame; zwischen `an[0]` und
// `an[1]` löst es die Klemme, voll nur in Ruhe (unter `ruhePx` Ausgabe-Pixeln Bewegung je Frame).
AnazhRealm.FLACKER = Object.freeze({ kante: 0.02, rate: 0.125, an: Object.freeze([0.3, 0.6]), ruhePx: 2 });
// DIE IDENTITÄT DES DINGS (`_zeitAufloesung` `trennung`): zwei Tiefen zeigen dasselbe Ding, solange sie weniger als
// Ksep · Kfov · |Eingang| · z auseinander liegen (AMD FidelityFX FSR 2, 2022, ffx_fsr2_depth_clip.h: Ksep 1,37e-5; Kfov die Länge
// der Ecke zur Mitte bei gleicher Tiefe, √(1 + tx² + ty²); |Eingang| die Diagonale in Pixeln) — bei 1440 × 810, 75°: 4,2 % von z.
AnazhRealm.ZEIT_TRENNUNG = 1.37e-5;
// DER LICHTSCHACHT (`_godrayStufe`, w28-lichtschacht): der Radial-Marsch der Godrays läuft in `skala` × Ausgabe (je Achse), mit
// `schritte` Abtastungen von Farbe und Tiefe je Texel; die Ausgabe liest ihn bilinear. `pegel`: die Stärke der Schäfte bei voller
// Sicht (× `_godrayFrameGate` × Sonne im Bild, `_loopRender`) — Licht, nie Last (sonnenbahn: bis hier zog der Regler sie zwischen
// 0 und 0,8 mit der Bildzeit, `_godrayScale`; die Stufe kostet nur, wenn sie zeigt, dazwischen sparte er nichts und pumpte das Bild).
AnazhRealm.GODRAY = Object.freeze({ skala: 0.25, schritte: 20, pegel: 0.8 });
// DIE ÖRTLICHE ADAPTION (`_ortAdaption`, Larson, Rushmeier, Piatko 1997): `gradRad` das Feld der Fovea (1° = 0,01745 rad, §4.2 Gl. 1),
// `fovea` und `schleier` die Anteile der Anpassung (0,913 und 0,087, §5.1 Gl. 9/12, Holladay-Konstante K 0,0096); die Summe der
// Gl. 9 je Fovea-Texel: Zellen aus `zelle` × `zelle` Texeln, das Nahfeld die (2·`nah` + 1)² Zellen um die eigene Texel für Texel
// (offline gegen die volle Summe: nah 1 p5–p95 0,983–1,036, nah 2 0,984–1,023), `knoten` die Stützstellen des Gesetzes
// (welt-licht `belichtungOrt`, zwei vec4 der Kette).
AnazhRealm.ORT_ADAPTION = Object.freeze({
    gradRad: 0.01745,
    fovea: 0.913,
    schleier: 0.087,
    zelle: 4,
    nah: 1,
    knoten: 8,
});
// Der Kamera-Sprung der zeitlichen Auflösung (K68, `_traaReprojektion`): weiter in EINEM Frame beginnt die Geschichte neu und
// läuft als Mittel an — der Wagen bei 200 km/h und 15 fps legt 3,7 m je Frame zurück, ein Tor oder ein Umsetzen viele Meter.
AnazhRealm.ZEIT_SPRUNG_M = 6;
// Der Takt des GPU-Kehraus (`_gpuKehraus`): je Gang Graph + r184-Register (nach dem Kehraus beide nur das Bild); was zwischen
// zwei Gängen den Graphen verlässt, hält die GPU höchstens so lange.
AnazhRealm.GPU_KEHRAUS_MS = 2000;
// DIE ERST-ZEICHNUNG (`_configureRenderer`): je Render-Aufruf der Welt-Szene baut der erste Erst-Bau immer, jeder weitere nur,
// solange der Aufruf unter dieser Zeit (ms) baute — ein Frame trägt so höchstens einen schweren Knoten-Bau je Pass. Im laufenden
// Spiel nach dem Weltbild baut der Knoten-Bau in Raten unter der EINEN Frist der Bau-Arbeit (`_knotenRate` → `_bauFrist`,
// TAKT_FRIST; der Gang r184 `NodeBuilder.build`: KNOTEN_GANG).
AnazhRealm.ERST_BAU_MS = 4;
// EIN BAU JE SCHLÜSSEL IM FLUG (`_knotenRate`): so viele Bilder darf ein Bau in Raten ohne Leser stehen, bevor er den Flug
// verlässt (sein Objekt fiel mitten im Bau; ein Leser desselben Schlüssels legt ihn dann neu an)
AnazhRealm.KNOTEN_FLUG_BILDER = 600;
AnazhRealm.KNOTEN_GANG = Object.freeze([
    Object.freeze(["setup", "analyze", "generate"]),
    Object.freeze(["fragment", "vertex", "compute"]),
]);
// DER BAU-SCHLÜSSEL (`_gestaltSchluessel`): die Zahlen eines Stoffs, die der Knoten-Bau nur als Stoff-Referenz liest — ihr
// Wert (0 oder nicht) teilt kein Programm
AnazhRealm.BAU_NEUTRAL = Object.freeze(["roughness", "metalness", "envMapIntensity", "emissiveIntensity"]);
// DIE FARBSICHT (spielgang.K4, `_farbsichtMatrix`, die Post-Kette `_ensurePostProcessing`): die Simulation der Dichromasie nach
// Viénot, Brettel & Mollon 1999 („Digital video colourmaps for checking the legibility of displays by dichromats", Color Res. Appl.
// 24:243) — linear-RGB → LMS (`lms`, die Zapfen-Antwort nach Smith & Pokorny), der fehlende Zapfen als Ebene durch Weiß und einen
// Anker des Schirms (`ebene`), zurück nach linear-RGB. Die Daltonisierung nach dem Prinzip von Fidaner, Lin & Ozguven (2005): der
// Fehler, den der Dichromat nicht sieht (Bild − Simulation), geht in die Achsen, die er sieht — HALBSEITIG: nur die eine Seite des
// Fehlers im Kanal des verlorenen Gegensatzes (`kanal`: Rot für protan und deutan, Blau für tritan; e = Zeile von I − Sim), Δ =
// `schub` · staerke · max(e · Bild, 0). Rötliches wird dunkler und blauer, Grünes, Graues und das Blau des Himmels bleiben, wie der
// Dichromat sie sah. Gemessen am Ausgabe-Bild des Genesis-Orts (swiftshader, Grenzen unter Machado-Deuteranopie, je Pixel): ohne
// min ΔE 16,9 / Mittel 22,3; Fidaners Schub (beidseitig, Rot-Fehler in Grün und Blau je 0,7) machte Braun blauer und dem Grau
// ähnlicher (Boden|Bau 16,9 → 11,6); ein beidseitiger Schub hebt die Grenzen, kippt aber den Himmel für den Dichromaten nach Khaki;
// dieser 19,3 / 25,4, der Himmel unberührt. Acht klassische Verwechslungs-Paare (Rot/Grün, Braun/Oliv, Rosa/Grau, Lila/Blau …):
// Deuteranopie min 6,4 → 31,8, Protanopie 4,1 → 29,1; die Tritan-Paare (Blau/Grün, Gelb/Rosa, Himmel/Grau …) 10,4 → 12,1 (Mittel
// 22,1 → 49,0). Weiß, Grau und Schwarz tragen e = 0.
AnazhRealm.FARBSICHT = Object.freeze({
    arten: Object.freeze(["aus", "deuteranopie", "protanopie", "tritanopie"]),
    lms: Object.freeze([
        [17.8824, 43.5161, 4.11935],
        [3.45565, 27.1554, 3.86714],
        [0.0299566, 0.184309, 1.46709],
    ]),
    // der fehlende Zapfen (Zeile von lms) und der Anker seiner Ebene neben Weiß: protan und deutan das Blau des Schirms (Viénot
    // 1999: die Konstanten L = 2,02344·M − 2,52581·S und M = 0,494207·L + 1,24827·S sind genau diese Ebene), tritan sein Rot (der
    // Anker 660 nm bei Brettel, Viénot & Mollon 1997 — die eine Ebene trägt ihn; ihre zwei Halb-Ebenen fallen am Rot zusammen)
    ebene: Object.freeze({ protanopie: [0, 2], deuteranopie: [1, 2], tritanopie: [2, 0] }),
    kanal: Object.freeze({ protanopie: 0, deuteranopie: 0, tritanopie: 2 }),
    schub: Object.freeze({
        protanopie: Object.freeze([-1.5, -2.25, 2.25]),
        deuteranopie: Object.freeze([-1.5, -2.25, 2.25]),
        tritanopie: Object.freeze([-0.75, -0.75, 0]),
    }),
    staerke: 1,
});
// DER ZUGANG (spielgang.K4, `state.zugang`, Einstellungen › Ton & Sicht): das Sichtfeld des Spielers (vertikal, Grad; null =
// KAM_FOV_GRAD) in `zugang.fov` im Bereich `fov`, die Unschärfe der Bewegung aus ab `laufPxAus` Ausgabe-Pixeln Bewegung je Bild (`_zugangTakt`; Genesis-Ort,
// swiftshader, 1,5° Drehung je Bild über 12 Bilder: Kanten-Energie an 3,6, aus 12,5, in Ruhe beide 7,8 — spielgang.K4#2).
AnazhRealm.ZUGANG = Object.freeze({ fov: Object.freeze([60, 100]), laufPxAus: 4 });
// DAS SICHTFELD DES SPIELERS als reine Funktion: die Wahl (Menü, Stand) geklemmt auf ZUGANG.fov, null ohne Zahl — der EINE Weg Menü → Stand
// → `_kamFov`; die Schreiber legen sie mit `Object.assign(zugang, { fov })` ab (`camera.fov` schreibt allein `_kamFov`, gate:fahr-leben T5)
AnazhRealm._zugangFov = function (v) {
    if (v == null || v === "" || !Number.isFinite(+v)) return null;
    const [f0, f1] = AnazhRealm.ZUGANG.fov;
    return Math.max(f0, Math.min(f1, +v));
};
// die Farbsicht als reine Funktion: { sim (Zeilen-Matrix 3×3), fehler (e), schub (v · staerke) } je Art — Δ = schub · max(e · Bild, 0)
AnazhRealm._farbsichtMatrix = function (art, staerke) {
    const F = AnazhRealm.FARBSICHT;
    const E = F.ebene[art];
    if (!E) return null;
    const mul = (A, B) => A.map((z) => [0, 1, 2].map((j) => z[0] * B[0][j] + z[1] * B[1][j] + z[2] * B[2][j]));
    const inv = (m) => {
        const [[a, b, c], [d, e, f], [g, h, i]] = m;
        const A = e * i - f * h,
            B = -(d * i - f * g),
            C = d * h - e * g;
        const det = a * A + b * B + c * C;
        return [
            [A / det, -(b * i - c * h) / det, (b * f - c * e) / det],
            [B / det, (a * i - c * g) / det, -(a * f - c * d) / det],
            [C / det, -(a * h - b * g) / det, (a * e - b * d) / det],
        ];
    };
    // die Ebene durch Weiß (lms · 1) und den Anker: der fehlende Zapfen z = k0·u + k1·v aus den zwei anderen (u, v)
    const [z, a] = E;
    const [u, v] = [0, 1, 2].filter((i) => i !== z);
    const w = F.lms.map((r) => r[0] + r[1] + r[2]);
    const q = F.lms.map((r) => r[a]);
    const det = w[u] * q[v] - w[v] * q[u];
    const k0 = (w[z] * q[v] - w[v] * q[z]) / det,
        k1 = (w[u] * q[z] - w[z] * q[u]) / det;
    const P = [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
    ];
    P[z] = [0, 0, 0];
    P[z][u] = k0;
    P[z][v] = k1;
    const sim = mul(inv(F.lms), mul(P, F.lms));
    const s = Number.isFinite(staerke) ? staerke : F.staerke;
    const k = F.kanal[art];
    return { sim, fehler: sim[k].map((v, j) => (k === j ? 1 : 0) - v), schub: F.schub[art].map((v) => s * v) };
};
