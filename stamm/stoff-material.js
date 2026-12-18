class AnazhRealm_stoff_material {
    // ===== ATLAS · Stoff/material — Uniform-Heimat · PBR-Knoten · Substanz-Antwort · Gras-Stoff und Wind · Stoff-Regler =====
    // DER HALM-STOFF (w4-wiese-nah, phyto-core HALM_GESETZ): jedes Studio-Gras (die Nah-Wiese, ein gesetztes Gras) liest sein
    // Gesetz je Pixel aus seinen Stoff-Koordinaten — uv.x quer in Adern (die Mittel-Rippe bei 0), uv.y die Narbe über der Ecke
    // (foundry-core `emitGrass`):
    //   die NORMALE des Querschnitts: die Geometrie-Normale (Lehre 26: `normalWorldGeometry` × Seite, nie `normalWorld`), um den
    //   Kiel und die Rippen gegen die Breiten-Richtung t = Y × n gekippt (`halmQuer`; u wächst längs t, die Vorlage legt es so
    //   an) — der Pixel (`fwidth` von u) rundet den Kiel und filtert die Rippen: auf Armlänge Detail je Pixel, fern das Mittel,
    //   kein Flimmern; ein liegender Halm (n nahe Y) trägt keine Breiten-Richtung und bleibt eben;
    //   die ALBEDO × die Adern und die hellere Mittel-Rippe (`halmAder`, mittelfrei, gefiltert);
    //   die NARBE: das Himmels-Licht × exp(−kHimmel · Λ) als Verdeckung — das direkte Licht dämpft das Laub-Licht des Halms
    //   (`_laubLichtStoff` mit der Narbe: Lambert, Glanz und Durchlass der Quelle × exp(−K(θ) · Λ));
    //   das DACH (licht.K1, w3v-licht; `HALM_GESETZ.dach`): trägt der Pixel des Schirms mehrere Halme, lichtet die Wiese als Dach —
    //   die Normale zu 0,9 oben, die Rauheit 1 (der doppelseitige Halm lichtete sonst wie eine Wand: die Stunde 0,33 über dem
    //   Mittag, +0,37 EV); auf Armlänge trägt der Halm seinen Querschnitt und die Cuticula der Stoff-Zeile (Satz: `aRegler`).
    // Bis dahin war der Halm ein flaches Band in seiner Vertex-Farbe (die Normale über die Breite gleich), kein Durchscheinen,
    // kein Schatten am Fuß, 18 % des Himmels; der Zwilling `_grassInstanceMat` (eigener Verlauf, eigenes Gegenlicht-Leuchten)
    // zeichnete nichts mehr und fiel. Das Dach stand bis dahin als zweite Normale hinter dem Halm (`_foundryTreeMaterial`).
    _halmStoff(T, mat) {
        const PC = globalThis.__phytoCore;
        const H = PC.HALM_GESETZ;
        const A = AnazhRealm._windTsl(T);
        const uv = T.uv();
        const fw = T.fwidth(uv.x).mul(this._ensureAtmoUniforms().schirmJeSzene);
        const nGeo = T.normalize(T.normalWorldGeometry);
        const quer = T.cross(T.vec3(0.0, 1.0, 0.0), nGeo);
        const ql = quer.length();
        const t = quer.div(ql.max(1e-4)).mul(T.smoothstep(0.02, 0.12, ql));
        const n = T.normalize(nGeo.sub(t.mul(PC.halmQuer(A, uv.x, fw)))).mul(T.faceDirection);
        // der Pixel des Schirms in Metern quer über den Halm: fw Adern × aderM
        const dach = T.smoothstep(H.dach.px[0], H.dach.px[1], fw.mul(H.aderM));
        mat.normalNode = T.cameraViewMatrix.transformDirection(
            T.normalize(T.mix(n, T.vec3(0.0, 1.0, 0.0), dach.mul(H.dach.oben)))
        );
        // die Cuticula liest die Rauheit des zeichnenden Stoffs (`materialRoughness`), nie eine Zahl im Graphen: der Halm-Stoff teilt
        // den Graphen seiner Signatur (`_graphTeilen`), eine Zahl gäbe jedem Halm-Stoff die Rauheit des ersten
        mat.roughnessNode = T.mix(mat.roughnessNode || T.materialRoughness, T.float(1.0), dach);
        mat.colorNode = T.vec4(mat.colorNode.rgb.mul(PC.halmAder(A, uv.x, fw)), mat.colorNode.a);
        mat.aoNode = PC.halmNarbe(A, uv.y, T.float(1.0)).himmel;
        mat.userData.halm = true;
        return mat;
    }

    // DER HALM DER FERNE (w4-gras-saum, w4-gras-l2, `NAH_WIESE.fern`): derselbe Halm-Stoff (das Studio-Gras L2 der Nah-Wiese),
    // sein Positions-Knoten trägt das Gesetz der Ferne je Instanz — d der waagrechte Abstand ihres Fußes (der Ursprung der
    // Instanz über die Naht `_weltNaht`) zum Auge der Wiese (`_halmFerneAuge`, das `_wieseAugeTakt` je Hauptbild legt), ihr
    // Fußabdruck-Abstand Q (`_wieseFuss`: der Fuß, die EBENE DES GESETZES aus der vierten Zeile der Instanz — `naht.fracht` x, y =
    // gx, gz, `_wieseHang`: eine Funktion von Ort und Gesetz, nie der Stufe des Bodens; bis w28-pop-treue die Stand-Ebene aus den
    // waagrechten Achsen der Instanz, sie würfelte an jedem Stufen-Wechsel des Chunks neu —, die Höhe des Auges über dem
    // eigenen Boden), o ihre Ordnung (`_wieseOrdnung` über der Wort-Algebra des Stoffs: die Ziehung des Orts
    // `_ortZiehung`, Zug 0, geschichtet über dem Gitter der Wiese — dieselbe Rechnung wie die CPU), der Anteil a aus dem EINEN
    // Gesetz `_wieseFern` über der TSL-Algebra (der Takt in Zahlen, die Wahl der GPU als WGSL). Steht o unter a, steht das
    // Büschel ganz; darüber, im Band bis a · (1 + `rand`), sinkt es in den Boden (das Büschel × v um seinen Fuß) statt zu
    // springen — an der Übergabe (a = 1) steht jedes, wie die Nähe es legt. Diesseits der Übergabe (d < radius) wählt die GPU
    // dasselbe Büschel als Nah-Wiese — hier steht es nicht. EIN Knoten für jede Vorlage (EIN Programm); der Wind schwingt mit
    // dem Büschel (× v).
    // DAS BÜSCHEL WÄCHST NIE IN DIE HÖHE (wiese-fern): die Fläche, die die Kappe an Zahl nimmt, trägt es WAAGRECHT
    // (`_wieseFernHalm`: Füße und Breite der Halme × s², die Höhe × 1 — die Spitze 0,74 m wie die Nähe; Spike 1 nur mit der
    // Breite, die Füße am Ort: die Halme deckten einander, 30–60 m 77,7 % statt 97,1 %), und quer steht jeder im BAND DES SCHIRMS
    // (`_halmImJahr` mit `breite`, `_halmBand`: 1 bis 2 Pixel der Szene, aus dem EINEN Schirm `_schirm` × der Szenen-Skala) — bis
    // auge-taeter hielt die Ferne nur die untere Kante (Pixel × s) selbst, die obere fehlte: der Halm der L2 × s² stand bis 1,1 m
    // breit. Die Spitze (u = 0) und die Ähre bleiben. Bis w28-wiese-schale spreizte der Stoff
    // die Füße der Halme um die Streckung des Gesetzes (bis 14-fach, begrenzt von `_wieseFernGrenzen` in der vierten Zeile der
    // Instanz-Matrix), bis w22-strauch-karte wurde der Halm quer um sie breiter (Keile von 2,5 m Breite im mittleren Gras), bis
    // w14-wiese-saum streckte er jede waagrechte Lage (der Halm lag 12° über dem Boden).
    // DER FADEN DER FERNE (`STAMM_FAEDEN`, `_halmFerneFaden`): `am` ist ein schon gegossener Klon — er nimmt den Knoten des Gesetzes
    // von jetzt AM ORT (dasselbe Stück, das die Netze der Ferne tragen), statt dass ein zweiter Klon daneben entsteht.
    _halmFerne(mat, am = null) {
        const da = !am && this._halmFerneStoffe && this._halmFerneStoffe.get(mat);
        if (da) return da;
        const T = THREE.TSL;
        if (!this._halmFerneKnoten) {
            const NW = AnazhRealm.NAH_WIESE;
            const F = NW.fern;
            // das Auge der Wiese (`_wieseAuge`): xyz die Lage, w die Höhe über dem eigenen Boden
            this._halmFerneAuge = this._halmFerneAuge || T.uniform(new THREE.Vector4());
            const naht = this._weltNaht(T);
            const ank = naht.anker;
            const auge = this._halmFerneAuge;
            // der Abstand der Stufe in 3D (`_blendeAbstand`, wuchs5): mit der Höhe des Auges über dem Ring, wie die Wahl (Art 6)
            const d = this._blendeAbstand(T, ank.xz.sub(auge.xz).length());
            // die Ebene des Gesetzes (`_wieseHang`): ihre Normale (−gx, 1, −gz) aus der Fracht der Instanz (`_nahWieseBestand`)
            const n = T.vec3(naht.fracht.x.negate(), 1, naht.fracht.y.negate());
            const v0 = ank.sub(auge.xyz);
            const o = AnazhRealm._wieseOrdnung(ank.x, ank.z, AnazhRealm._wortAlgebra(T));
            const A = AnazhRealm._windTsl(T);
            const G = AnazhRealm._wieseFern(A, d, AnazhRealm._wieseFuss(A, v0.x, v0.y, v0.z, n.x, n.y, n.z, auge.w)); // prettier-ignore
            // der Halm der Ferne (`_wieseFernHalm`): das Büschel waagrecht × breite (Füße und Breite der Halme), senkrecht × hoehe
            const H0 = AnazhRealm._wieseFernHalm(A, G.skala);
            // DAS UFER DER FERNE (`_wieseUferGrenze`, Element 15 der Instanz): die Waagrechte endet, wo ihre Füße das nasse Ufer
            // erreichten — unter dem EINEN Spiegel steht kein Halm der Wiese, auch keiner, den die Ferne hinüberstreut
            const H = { breite: H0.breite.min(naht.frachtW), hoehe: H0.hoehe };
            const anteil = G.anteil;
            const v = anteil
                .mul(1 + F.rand)
                .sub(o)
                .div(anteil.mul(F.rand).max(1e-6))
                .clamp(0, 1)
                .mul(T.step(NW.radius, d));
            const c = T.attribute("aCenter", "vec3");
            const sk = this._foundryWorldScaleMatrix("gras").elements[0];
            // die Gestalt des Halms im Jahr und sein Band am Schirm, wie die Nähe (vegetation.K5#2, `_halmImJahr`): um seinen
            // Fuß, die Breite im Maß der Waagrechten (× breite, s²) — der Halm steht 1 bis `halmBand.px` Pixel breit
            const ha = this._halmPraesenz(T);
            const sway = this._windSwayOffset(T, { hoehe: T.positionGeometry.y.mul(sk).mul(ha) });
            const jahr = this._halmImJahr(T, T.vec3(c.x, 0, c.z), T.positionLocal, H.breite);
            // die Gestalt um den Fuß des Büschels: waagrecht × breite — die Füße streuen mit der Breite der Halme (keine Klumpung,
            // Nilsons Ω = 1) —, senkrecht × hoehe (1: so hoch wie die Nähe), ihr Wiegen mit ihr
            this._halmFerneKnoten = jahr.add(sway).mul(T.vec3(H.breite, H.hoehe, H.breite).mul(v));
        }
        if (!this._halmFerneStoffe) this._halmFerneStoffe = new Map();
        // der Klon trägt die Stoff-Werte des Halms (Zahlen; `userData` als Kopie, `_stoffWert` liest sie am Stoff)
        const m = am || mat.clone();
        m.positionNode = this._halmFerneKnoten;
        if (am) am.needsUpdate = true; // das Programm baut neu, das Netz behält seinen Stoff
        this._halmFerneStoffe.set(mat, m);
        return m;
    }
    // DER FADEN DER FERNEN HALME: nach einem Tausch des Gesetzes baut der Knoten der Ferne neu (`_halmFerne`), und jeder gegossene
    // Klon nimmt ihn am Ort — das Register `this._halmFerneStoffe` hält danach dieselben Stoffe im neuen Gesetz. Rückgabe: ihre Zahl.
    _halmFerneFaden() {
        const S = this._halmFerneStoffe;
        this._halmFerneKnoten = null;
        if (!S || !S.size) return 0;
        for (const [mat, m] of S) this._halmFerne(mat, m);
        return S.size;
    }

    // DER HALM IM JAHR (w26-winter-fichte, vegetation.K5#2) — der EINE Leser der Gestalt des Halms im Stoff: phyto-core
    // `halmImJahr` über der TSL-Algebra, der Halm kürzt sich längs seiner Achse um seinen Fuß (Höhe und Neigung × `ha`,
    // `uLaubPraesenz.z`, `_saisonPraesenz`), die Breite bleibt — die Fläche fällt genau mit `ha`. `fuss` der Fuß am Boden (vec3,
    // y 0: aCenter x/z der Vorlage), `lage` die Ecke in der Vorlage; die Ähre (aCenter y > 0) kürzt als
    // Ganzes um den Fuß ihres Stängels (ihr Anker, geboren in emitGrass). Leser: der Gras-Stoff der Nah-Wiese (`_foundryTreeMaterial`)
    // und ihre Ferne (`_halmFerne`). Bis hierher staute jeder Leser nur y: Neigung und Fußabdruck blieben, die Wiese deckte im
    // Winter von oben wie im Sommer (Radeon 87537d3f: LAI 2–10 m Winter 0,567 × Sommer).
    // DAS BAND AM SCHIRM (auge-taeter, `_halmBand`): vor dem Jahr rückt jede Ecke eines Halms (nie der Ähre: aCenter y > 0) längs
    // seiner Breiten-Richtung t = Y × n (u wächst längs t, `_halmStoff`; uv.x zählt die Adern seiner halben Breite am Fuß, u ·
    // aderM je Welt-Meter) auf die halbe Breite des Bands — gemessen in Welt-Metern (die Vorlage × die Instanz-Skala × `breite`,
    // die Waagrechte der Ferne, `_wieseFernHalm`), der Pixel an seinem Abstand vom Auge der Wiese (`_halmFerneAuge`, der Pixel
    // `_halmFernePixel`, beide aus `_wieseAugeTakt`). Bis auge-taeter hielt nur die Ferne den Halm über einem Pixel, die Breite
    // der Stufe L2 (106 mm) und ihr s² stand ungebremst: flache Splitter ab 5 m.
    // DER HALM UNTER DER DECKE (schnee7): die Präsenz des Halms ist die des Jahrs × (1 − Decke des Schnees an seinem Fuß) —
    // dieselbe Decke wie der Boden darunter (`_schneeDeckeAm`: das Band der Welt, die Zunge des Kerns am Anker der Instanz). Die Decke
    // deckt ab 5 cm Wasser (Kern `SCHMELZE.deckt`, ≈ 15–25 cm Schnee) — höher als der Halm der Wiese im Frühling: wo sie ganz liegt,
    // steht kein Halm über ihr. Bis hier stand die Wiese am Dorf (134 m ü. M., das Band des Frühlings 58–103 m) grün auf weißem Grund,
    // die Ferne ohne Halm zeigte dieselbe Höhe weiß.
    // Leser der Präsenz (`_halmPraesenz`): die Gestalt (`_halmImJahr`) und das Wiegen jedes Halms (die Ferne `_halmFerne`; die
    // Nähe wiegt im Stoff der Senke, studio-stoff).
    _halmPraesenz(T) {
        const naht = this._weltNaht(T);
        const decke = this._schneeDeckeAm(T, naht.anker.y, naht.anker.xz);
        return this._ensureSeasonUniforms().uLaubPraesenz.z.mul(T.float(1).sub(decke));
    }
    _halmImJahr(T, fuss, lage, breite = 1) {
        const naht = this._weltNaht(T);
        const ha = this._halmPraesenz(T);
        const n = T.normalGeometry;
        this._halmFerneAuge = this._halmFerneAuge || T.uniform(new THREE.Vector4());
        this._halmFernePixel = this._halmFernePixel || T.uniform(0);
        const quer = T.vec3(n.z, 0, n.x.negate());
        const ql = quer.length();
        const t = quer.div(ql.max(1e-4)).mul(T.smoothstep(0.02, 0.12, ql));
        const u = T.uv().x;
        const welt = naht.skala.mul(breite).max(1e-6);
        const halb = u.abs().mul(globalThis.__phytoCore.HALM_GESETZ.aderM / this._foundryWorldScaleMatrix("gras").elements[0]).mul(welt); // prettier-ignore
        const px = naht.anker.sub(this._halmFerneAuge.xyz).length().mul(this._halmFernePixel);
        const ziel = AnazhRealm._halmBand(AnazhRealm._windTsl(T), halb, px);
        const halm = T.step(T.attribute("aCenter", "vec3").y, 1e-4);
        lage = lage.add(t.mul(T.sign(u).mul(ziel.sub(halb).div(welt)).mul(halm)));
        const o = lage.sub(fuss);
        const aehre = T.step(1e-4, T.attribute("aCenter", "vec3").y);
        const J = globalThis.__phytoCore.halmImJahr(AnazhRealm._windTsl(T), ha, o.x, o.y, o.z, n.x, n.z, aehre);
        return fuss.add(T.vec3(J.x, J.y, J.z));
    }

    // DAS WIEGEN IM EINEN WIND (w20-boee-bild) — die KANONISCHE Wind-Größe des Halms, jeder Halm-Leser LIEST sie (die Nah-Wiese,
    // ihre Ferne `_halmFerne`, die Nah-Streu): der Versatz der Ecke in Welt-Metern
    //   die WEITE A = uWindStrength · g · h ist der EINE Wind am Ort (`_windAt`): uWindStrength = WEATHER_WIND_AMP × die Stärke am
    //     Auge (der Frame-Takt), g die wandernde Böe an der Lage der Ecke, sin(uBoePhase − (Lage·uWindDir)·k)·amp + mitte
    //     (WIND_BOE — dieselben Zahlen hört das Ohr), h die Höhe über der Wurzel (`opts.hoehe` in Metern, sonst die
    //     Geometrie-Position, Lehre 22);
    //   die PHASE je Halm: längs des Winds φ = uWindTime·takt + 2π·ν, quer φ' = uWindTime·takt·quer + 2π·fract(256·ν) — ν das
    //     Rauschen des Halms (`_ortZiehung` Zug 1 am Fuß der Instanz; die Nah-Streu reicht es je Pflanze, `opts.rausch`). Es
    //     verschiebt NUR die Phase, nie die Weite: ohne Wind steht jeder Halm, und die Wiese wiegt nur, wie die Böe weht;
    //   Versatz = A · (sin φ · laengs · uWindDir + cos φ' · die Quere zu uWindDir).
    // Bis w20-boee-bild lief die Phase als zweite Welle über die Wiese (uWindTime·1,7 + (Lage·uWindDir)·0,35: 18 m, 4,9 m/s) und
    // der Versatz in Welt-x/z: im Ausschnitt der Station (1,8–8,6 m) hielten die Büschel zweimal je Schwung gemeinsam an, die
    // Bewegung im Bild trug ihren eigenen Takt neben der Böe (klang.K2#1: das Bild gegen `_windAt` r 0,39–0,65, die Spitze
    // 0,8–2,2 s neben Lag 0; im Modell der Station — dieser Graph über einer Wiese im Ausschnitt, 0,2-s-Fenster gegen die Böe am
    // Ohr — r 0,65–0,92, mit dem Rauschen 0,97–0,998; die Wache: gate:kopplung F5). `laengs` die Weite längs des Winds (der
    // Charakter: Gras 1,5, Nah-Streu 1,2), `windScale` dämpft (fehlt → 1). uBend-Sphären biegen Halme radial weg (min(h, 1)).
    // Render-rein; gibt den vec3-Versatz in der Vorlage zurück.
    _windSwayOffset(TSL, opts = {}) {
        const wu = this._windUniformsEnsure();
        this._ensureWindCoupling(TSL);
        const { vec3, float, sin, cos, max } = TSL;
        const naht = this._weltNaht(TSL);
        const positionWorld = naht.lage;
        const WW = AnazhRealm.WIND_WIEGEN;
        const laengs = typeof opts.laengs === "number" ? opts.laengs : WW.laengs;
        const wd = wu.uWindDir;
        // Höhen-Gewicht = Höhe über der Wurzel. r184 setzt den positionNode VOR die Instanzierung: Böe und Biegung lesen die
        // Welt-Lage des Vertex, das Rauschen den Fuß der Instanz aus der EINEN Naht (`_weltNaht`), der Versatz (Welt-Meter,
        // Welt-Richtung) geht über sie in die Vorlage zurück (K20-N1; bis dahin sah jeder Halm die Vorlage — jede Instanz wiegte
        // in ihrer eigenen Drehung, die Biegung des Spielers maß gegen die Vorlage). Ein Satz (Welt-Lage, keine Instanz — die
        // Nah-Streu) liest dieselbe Naht (die Einheit) und trägt sein Rauschen je Pflanze. Die Geometrie-Position
        // (`positionGeometry`, Wurzel bei y = 0) trägt die Halm-Höhe; `opts.hoehe` reicht eine eigene Höhe in Metern.
        const hf = max(opts.hoehe || TSL.positionGeometry.y, float(0.0));
        const B = AnazhRealm.WIND_BOE;
        const gust = sin(wu.uBoePhase.sub(positionWorld.x.mul(wd.x).add(positionWorld.z.mul(wd.y)).mul(float(B.k))))
            .mul(float(B.amp))
            .add(float(B.mitte));
        let windEff = wu.uWindStrength.mul(gust);
        if (typeof opts.windScale === "number") windEff = windEff.mul(float(opts.windScale));
        const nu = opts.rausch || AnazhRealm._ortZiehung(AnazhRealm._wortAlgebra(TSL), naht.anker.x, naht.anker.z, 1);
        const takt = wu.uWindTime.mul(float(WW.takt));
        const aL = sin(takt.add(nu.mul(float(2 * Math.PI))))
            .mul(windEff)
            .mul(hf)
            .mul(float(laengs));
        const aQ = cos(takt.mul(float(WW.quer)).add(TSL.fract(nu.mul(float(256))).mul(float(2 * Math.PI))))
            .mul(windEff)
            .mul(hf);
        // längs (uWindDir.x, uWindDir.y), quer (−uWindDir.y, uWindDir.x)
        let offX = aL.mul(wd.x).sub(aQ.mul(wd.y));
        let offZ = aL.mul(wd.y).add(aQ.mul(wd.x));
        // uBend: vec4 xyz+Radius (Radius 0 = Slot aus); Halme biegen radial weg, quadratisch auslaufend. Die Slots legt
        // `_ensureWindCoupling` (GRAS_BEND_SLOTS); bis w20-boee-bild fragte ein Wenn TSL nach sqrt und min — fehlten sie,
        // fiele die Biegung still weg. NaN-Wand: dist trägt +1e-4 unter der Wurzel; tote Slots liegen bei y=−1e6 mit Radius 0 →
        // max(w, 0.05) hält den Nenner endlich, der Falloff wird exakt 0.
        let bendX = float(0.0);
        let bendZ = float(0.0);
        for (const b of wu.uBend) {
            const dx = positionWorld.x.sub(b.x);
            const dy = positionWorld.y.sub(b.y);
            const dz = positionWorld.z.sub(b.z);
            const dist = TSL.sqrt(dx.mul(dx).add(dy.mul(dy)).add(dz.mul(dz)).add(float(1e-4)));
            const fall = max(float(0.0), float(1.0).sub(dist.div(max(b.w, float(0.05)))));
            const soft = fall.mul(fall);
            bendX = bendX.add(dx.div(dist).mul(soft));
            bendZ = bendZ.add(dz.div(dist).mul(soft));
        }
        const hfB = TSL.min(hf, float(1.0)); // Interaktion wirkt bodennah (Halm/Busch), nicht am Wipfel
        offX = offX.add(bendX.mul(hfB).mul(float(0.4)));
        offZ = offZ.add(bendZ.mul(hfB).mul(float(0.4)));
        // die Druckwelle legt den Halm um seinen Fuß (`_halmWelle`): ohne Welle der Null-Versatz
        return naht.vorlage(vec3(offX, float(0.0), offZ).add(this._halmWelle(TSL, positionWorld, hf)));
    }

    // DER HALM UNTER DER WELLE (druckwelle-bild) — der Stoß der Druckwelle im EINEN Wind-Term: jeder Halm-Leser (`_windSwayOffset`:
    // die Nah-Wiese, ihre Ferne, die Nah-Streu) legt sich mit der Front und steht wieder auf, aus dem Gesetz der Welle
    // (schmiede-core `STOFF_GESETZ`, „DER HALM UNTER DER WELLE"), kein Effekt daneben. Je lebender Welle (`_tickHalmWelle` füllt
    // die Slots: Ort, W^(1/3), Alter auf der Welt-Uhr, Radius) liest die Ecke die Tafel der Welle am skalierten Abstand
    // Z = R ÷ W^(1/3) (`_wellenTafel`: Ankunft, Luft-Weg, Dauer), `halmWinkel` gibt den Winkel θ des Halms zur Zeit seit SEINER
    // Ankunft, er dreht starr um seinen Fuß von der Ladung weg: Versatz = Höhe · (sin θ · n̂, cos θ − 1) — die Länge des Halms
    // bleibt. Mehrere Wellen summieren ihre Neigung (höchstens liegend). RUHE IST NULL: ohne Welle überspringt die GPU den Zweig
    // an EINER Uniform (`uWelleZahl`), der Versatz ist genau 0 und das Bild das alte. `lage` die Welt-Lage der Ecke (die Naht),
    // `hf` die Höhe über der Wurzel in Metern. → vec3 in Welt-Metern.
    _halmWelle(T, lage, hf) {
        const wu = this.state.windUniforms;
        const SG = globalThis.__schmiedeCore.STOFF_GESETZ;
        const hz = this._halmZahlen();
        const lies = this._wellenTafel(T);
        const A = Object.assign(AnazhRealm._windTsl(T), {
            sub: (a, b) => a.sub(b),
            div: (a, b) => a.div(b),
            tanh: (a) => T.tanh(a),
            asin: (a) => T.asin(a),
        });
        const { float } = T;
        return T.Fn(() => {
            const sx = float(0.0).toVar();
            const sz = float(0.0).toVar();
            const slot = (i) => {
                const [o, u] = [wu.uWelle[i], wu.uWelleUhr[i]];
                const dx = lage.x.sub(o.x);
                const dy = lage.y.sub(o.y);
                const dz = lage.z.sub(o.z);
                const flach = dx.mul(dx).add(dz.mul(dz)).add(float(1e-4));
                const R = T.sqrt(flach.add(dy.mul(dy)));
                const tafel = lies(R.div(o.w));
                // die Welle endet an ihrem Radius (`druckRadius`: dahinter ist sie Schall)
                const weg = tafel.weg.mul(o.w).mul(T.step(R, u.y));
                const theta = SG.halmWinkel(A, weg, tafel.dauer.mul(o.w), u.x.sub(tafel.zeit.mul(o.w)), hz);
                const sin = T.sin(theta).div(T.sqrt(flach));
                sx.addAssign(dx.mul(sin));
                sz.addAssign(dz.mul(sin));
            };
            const kette = (i) =>
                T.If(wu.uWelleZahl.greaterThan(i + 0.5), () => {
                    slot(i);
                    if (i + 1 < wu.uWelle.length) kette(i + 1);
                });
            kette(0);
            const m2 = sx.mul(sx).add(sz.mul(sz));
            const g = float(1.0).div(T.sqrt(T.max(m2, float(1.0))));
            const fall = T.sqrt(T.max(float(1.0).sub(m2.mul(g).mul(g)), float(0.0)));
            return T.vec3(sx.mul(g).mul(hf), fall.sub(float(1.0)).mul(hf), sz.mul(g).mul(hf));
        })();
    }

    // DIE ZAHLEN DES HALMS UNTER DER WELLE (schmiede-core `halmZahlen`): die Zeile gras (ρ) und ihr Brennstoff-Bett (σ, die
    // Tiefe = GRASS_BLADE_H) — dasselbe Bett, an dem der Brand läuft —, die Luft der Welle (`_druckLuft`) und der Takt des
    // Wiegens (WIND_WIEGEN.takt, die Eigen-Kreisfrequenz des Halms im Wind-Term). Gemerkt je Stoff-Stand (ρ ist schreibbar).
    _halmZahlen() {
        const M = this._halmZahlenMerk;
        if (M && M.stand === AnazhRealm._stoffStand) return M.hz;
        const z = this._stoff("gras");
        const hz =
            z &&
            globalThis.__schmiedeCore.STOFF_GESETZ.halmZahlen(
                z,
                z.brenn,
                this._druckLuft(),
                AnazhRealm.WIND_WIEGEN.takt
            );
        if (!hz) AnazhRealm._kernPflichtBruch("schmiede:STOFF_GESETZ.halmZahlen · die Zeile gras mit ihrem Bett");
        this._halmZahlenMerk = { stand: AnazhRealm._stoffStand, hz };
        return hz;
    }

    // DIE TAFEL DER WELLE IM STOFF (schmiede-core `druckTafel` an der Luft der Welle): EINE Textur 241 × 1 (rgba32float, roh
    // geladen — zwei Stützen je Lesung, linear im Index gemischt, wie `frontWeg` die Ankunft rechnet). → lies(Z) → { zeit, weg,
    // dauer } je kg^(1/3) am skalierten Abstand Z. Die Ladungen stehen im Graph des Stoffs, nie in einer Layout-Funktion
    // (`_rauschAtlas`: r184 bände die Textur nur dem ersten Programm).
    _wellenTafel(T) {
        const tf = globalThis.__schmiedeCore.STOFF_GESETZ.druckTafel(this._druckLuft());
        let tex = this._wellenTafelTex;
        if (!tex) {
            tex = this._wellenTafelTex = new THREE.DataTexture(
                tf.daten,
                tf.n + 1,
                1,
                THREE.RGBAFormat,
                THREE.FloatType
            );
            tex.name = "wellen-tafel";
            tex.minFilter = THREE.NearestFilter;
            tex.magFilter = THREE.NearestFilter;
            tex.generateMipmaps = false;
            tex.needsUpdate = true;
        }
        return (Z) => {
            const f = T.clamp(
                T.log(T.max(Z, T.float(tf.zMin)).div(T.float(tf.zMin))).div(T.float(tf.lnq)),
                T.float(0.0),
                T.float(tf.n)
            );
            const i0 = T.min(T.floor(f), T.float(tf.n - 1));
            const t = f.sub(i0);
            const i = T.int(i0);
            const a = T.textureLoad(tex, T.ivec2(i, 0));
            const b = T.textureLoad(tex, T.ivec2(i.add(1), 0));
            return { zeit: T.mix(a.x, b.x, t), weg: T.mix(a.y, b.y, t), dauer: T.mix(a.z, b.z, t) };
        };
    }

    // DIE WELLEN IM BILD (je Bild, neben `_tickGrasBend`): die lebenden Wellen (`_druckWellen`, `_druckWelle` trägt sie ein)
    // in die Slots des Wind-Satzes — Ort und W^(1/3), ihr Alter auf der WELT-Uhr (`state.spielZeit`: die Bild-Uhr hält die
    // Bühne an, die Welle liefe im Standbild nicht) und ihr Radius. Eine Welle lebt im Bild, bis ihr letzter Halm steht
    // (`bildEnde`: Ankunft und Dauer an ihrem Radius + die Ruhe des Halms); sind mehr Wellen am Leben als Slots
    // (`DRUCK.bildWellen`), tragen die jüngsten. Ohne Welle steht die Zahl auf 0 (`_halmWelle` überspringt).
    _tickHalmWelle() {
        const wu = this.state.windUniforms;
        if (!wu || !wu.uWelle) return;
        const L = this._druckWellen;
        let n = 0;
        if (L && L.length) {
            const jetzt = this.state.spielZeit;
            let k = 0;
            for (const w of L) if (jetzt < w.bildEnde) L[k++] = w;
            L.length = k;
            for (let i = k - 1; i >= 0 && n < wu.uWelle.length; i--, n++) {
                const w = L[i];
                wu.uWelle[n].value.set(w.x, w.y, w.z, w.w3);
                wu.uWelleUhr[n].value.set(jetzt - w.uhr, w.radius);
            }
        }
        wu.uWelleZahl.value = n;
    }

    // CPU-Seite der EINEN Wind-Richtung: der Kern (phyto-core `windRichtung`, ±~41° Mäander um die Grundrichtung der Saat,
    // eigener Strom Γ5). Reine Funktion (Saat, t) → Peers/Replays sehen denselben Wind. Liefert {x, z} (Einheitsvektor in XZ,
    // wohin der Wind weht). EIN Wert je Uhr und Saat (w27-takt-gc): der Rauch fragt den Wind je Teilchen, hunderte Male im Bild
    // zur selben Bild-Uhr — dasselbe Objekt, kein Neubau je Frage (die Leser schreiben es nie).
    _windDirAt(tSec) {
        const saat = AnazhRealm._saatJe(this);
        const M = this._windDirMerk || (this._windDirMerk = { t: NaN, saat: null, d: null });
        if (M.t !== tSec || M.saat !== saat) {
            M.d = globalThis.__phytoCore.windRichtung(saat, tSec);
            M.t = tSec;
            M.saat = saat;
        }
        return M.d;
    }

    // DER EINE WIND AM ORT (wetter.K5) — jeder Wind-Leser der Welt liest ihn (Gras und Krone über die Uniforms, Wasser,
    // Regen, Tuch, Rauch, Wagen, Ohr, Nase): die Richtung `_windDirAt`, die Stärke U des Wetters (der Wind-Kanal des
    // Wetter-Felds × die Böen-Drift `_weatherWob`, 0 ruhig … 1 Sturm) vom Gelände geformt (gelaende-core `windForm`: Lee bis
    // −40 %, Tal-Düse bis +20 %, an der Höhe des Gesetzes ohne Detail) und die wandernde Böe am Ort (WIND_BOE, dieselben Zahlen
    // wie der Shader). `staerke` = U · Form (die Böen-Amplitude am Ort ist staerke · WIND_BOE.amp), `ms` der Wind in m/s
    // (staerke · Böe · WIND_FELD.sturmMS). t: die Wind-Uhr — das Bild liest die Bild-Uhr (A9), der Sim-Schritt seine Uhr
    // (`state._simZeit`); der Wind ist eine reine Funktion von Saat, Wetter, Ort und t. `aus`: ein Leser, der je Bild hunderte
    // Male fragt und das Ergebnis nicht hält (der Rauch je Teilchen), gibt sein Objekt mit — es wird gefüllt statt neu gebaut.
    // `phase`: die Phase der Böe (`_boePhase`), die derselbe Leser zur selben Uhr t schon fragte — sie hängt an t und am Auge, nie
    // am Ort (takt-schirm-1: der Rauch fragte sie je Teilchen, darin je Mal das Feld am Auge — GTX stadt-voll mittags 1,51 von
    // 3,26 ms `_rauchWindAt` je Takt ab p95); ohne sie fragt der Wind selbst, mit ihr ist er Bit für Bit derselbe.
    // `feld`: das Wetter-Feld (`_wetterFeldAm` ohne Relief zur Uhr t), das derselbe Leser an der QUELLE seines Orts schon fragte —
    // der Rauch je Kamin (CPU-Takt, GTX als Gast: 206 Teilchen fragten je Bild das Feld, 10 µs je Frage, an 8 Kaminen; die Front
    // trägt Wellen von Kilometern, das Feld über den Teilchen eines Kamins wich gemessen um 0 ab). Ohne `feld` fragt er am Ort.
    _windAt(x, z, t, aus, phase, feld) {
        const tt = Number.isFinite(t) ? t : 0;
        const d = this._windDirAt(tt);
        const B = AnazhRealm.WIND_BOE;
        // DIE STÄRKE AM ORT (wetter-am-ort): der Wind-Kanal des Felds über (x, z) (`_wetterFeldAm`, ohne Relief: der Wind-Kanal
        // trägt keins) — am Spieler das Feld seines Worts, fern die Front über dem Ort; bis hier wehte jeder Ort im Wort am Spieler
        const wf = feld || this._wetterFeldAm(x, z, tt, this._windFeldAus || (this._windFeldAus = {}), false);
        // die Böe zieht MIT dem Wind (Taylor, `_boePhase`): dieselbe Phase liest der Shader als uBoePhase
        const boe = Math.sin((phase ?? this._boePhase(tt)) - (x * d.x + z * d.z) * B.k) * B.amp + B.mitte;
        const form = this._windForm(x, z, d);
        // DIE GASSE (klima-kontinent, stadtklima#1): in der Schlucht der Häuser trägt der Wind den Anteil längs der Gasse — Richtung
        // und Stärke (`_gassenWind`); die Böe wandert mit dem Wind über den Dächern (d). Neben jeder Gasse Bit für Bit der alte Wind.
        const g = this._gassenWind(x, z, d);
        const staerke = wf.wind * this._windWob(tt) * form * g.f;
        const ms = staerke * boe * globalThis.__phytoCore.WIND_FELD.sturmMS;
        if (!aus) return { x: g.x, z: g.z, staerke, boe, form, ms };
        aus.x = g.x;
        aus.z = g.z;
        aus.staerke = staerke;
        aus.boe = boe;
        aus.form = form;
        aus.ms = ms;
        return aus;
    }
    // DER WEG DER BÖE (wind-saison, wind-boee-haus — Karte 2 leben.pflanzen.kraft#2): die Böe ist eingefrorene Turbulenz, die MIT dem
    // Wind am Ort zieht — g = sin(k·(s(t) + o·d − x·d)), d die Richtung (`_windDirAt`), s der Weg des Musters, ds/dt = das Tempo der
    // Böe (phyto-core `boeTempo`, Taylor 1938: 0,9 × der mittlere Wind über dem Ort). Drei Glieder:
    //   DER DREHPUNKT o: d mäandert (phyto-core `windRichtung`, |dθ/dt| ≤ 0,0102 rad/s); ab dem Ursprung der Welt gemessen drehte die
    //   Front um ihn und fegte am Ort r mit r·dθ/dt quer (Wiese, 1 080 m: Laufzeit 7,25 s gegen 5,86 s, +23,7 %; 2 150 m: +222 %).
    //   Sie dreht um den Ort, an dem die Welt gesehen wird: o = der Spieler; geht er, setzt ein Anker o neu und den Weg so fort, dass
    //   die Phase in diesem Augenblick an JEDEM Ort stetig bleibt (kein Doppler des Gehers).
    //   DAS TEMPO AM AUGE: der mittlere Wind über o = der Wind-Kanal des Felds (`_wetterFeldAm`) × die Form des Geländes × der Faktor
    //   der Gasse — dieselben Glieder wie die Stärke in `_windAt`, ohne die Drift der Böe; bis hier zog sie im Lee (Form 0,74) mit dem
    //   Wind des freien Felds (Laufzeit −21,9 %).
    //   DIE ANKER-REIHE: das Tempo wechselt mit Wort, Ort und Richtung (die Form am Auge 0,69–1,20 in einer Minute), s(t) = ∫c dt ist
    //   stückweise linear: je Wechsel ein Anker (t, s, c, o), stetig fortgesetzt, die Reihe aufsteigend in t. Eine Frage liest das
    //   Stück, in dem t liegt — wer zweimal dieselbe Minute fragt (die Station: der Ort und 100 m windab), sieht dieselbe Böe. Ein
    //   Wechsel an t verwirft die Anker danach (ihre Zukunft galt anderen Bedingungen). Höchstens 256 Anker in fünf
    //   Float64Array: die Frage baut nichts; voll fallen die ältesten 128.
    // → m. Leser: `_boePhase` (CPU `_windAt`, GPU uBoePhase).
    // DIE UHR IST ENDLICH (rauch-nan): eine Uhr, die keine Zahl ist, wirft hier beim Namen — sie wird nie ein Anker. Bis hier nahm
    // die Reihe `undefined` (die Bild-Uhr nach der Rücknahme der Bühne; `_wetterFeldAm` und phyto-core `windRichtung` ersetzen sie
    // still) als Anker t NaN, s NaN, und weil `H.t[i] > t` an NaN falsch ist, las jede spätere Frage ihn: GTX 1060 am eef726c7,
    // aufwaerts#1 — Böe, Wind am Rauch und `uBoePhase` nie mehr endlich, die Fahne des Brands warf jeden Takt (gate:wetter-wache Ö2)
    _boeWeg(t) {
        if (!Number.isFinite(t)) throw new Error("_boeWeg: die Uhr der Böe ist endlich (" + t + ")");
        const pm = this.state.playerMesh;
        const [ox, oz] = pm ? [pm.position.x, pm.position.z] : [0, 0];
        const U = this._wetterFeldAm(ox, oz, t, this._boeFeldAus || (this._boeFeldAus = {}), false).wind;
        const d = this._windDirAt(t);
        const M = this._boeTempoMerk || (this._boeTempoMerk = { U: NaN, ox: NaN, oz: NaN, d: null, c: 0 });
        if (M.U !== U || M.ox !== ox || M.oz !== oz || M.d !== d) {
            const f = this._windForm(ox, oz, d) * this._gassenWind(ox, oz, d).f;
            [M.U, M.ox, M.oz, M.d, M.c] = [U, ox, oz, d, globalThis.__phytoCore.boeTempo(U * f)];
        }
        const c = M.c;
        const N = 256;
        const H =
            this._boeAnker ||
            (this._boeAnker = { n: 0, t: new Float64Array(N), s: new Float64Array(N), c: new Float64Array(N), ox: new Float64Array(N), oz: new Float64Array(N) }); // prettier-ignore
        let i = H.n - 1;
        while (i > 0 && H.t[i] > t) i--;
        if (i >= 0 && H.c[i] === c && H.ox[i] === ox && H.oz[i] === oz) return H.s[i] + c * (t - H.t[i]);
        const s = i < 0 ? c * t : H.s[i] + H.c[i] * (t - H.t[i]) + (H.ox[i] - ox) * d.x + (H.oz[i] - oz) * d.z;
        let n = i < 0 || H.t[i] > t ? 0 : H.t[i] === t ? i : i + 1;
        if (n === N) {
            for (const k of ["t", "s", "c", "ox", "oz"]) H[k].copyWithin(0, N / 2);
            n = N / 2;
        }
        [H.t[n], H.s[n], H.c[n], H.ox[n], H.oz[n], H.n] = [t, s, c, ox, oz, n + 1];
        return s;
    }
    // die Phase der Böe k·(s(t) + o·d(t)), auf [0, 2π) gefaltet (der Shader rechnet in float32: die Phase der Welt wächst mit der
    // Uhr, ihr Rest bleibt genau; der Ort geht als −k·x·d hinein, die Front dreht um o — das Stück, das `_boeWeg` las, trägt das o
    // des Spielers jetzt). Leser: `_windAt` und der Frame-Takt (uBoePhase).
    _boePhase(t) {
        const s = this._boeWeg(t);
        const pm = this.state.playerMesh;
        const d = this._windDirAt(t);
        const p = (s + (pm ? pm.position.x * d.x + pm.position.z * d.z : 0)) * AnazhRealm.WIND_BOE.k;
        return p - 2 * Math.PI * Math.floor(p / (2 * Math.PI));
    }
    // DER WIND IN DER GASSE (klima-kontinent, Karte 2 planet.kopplung.stadtklima#1): die Häuser jeder geladenen Siedlung sind
    // Rauigkeit und Kanal des EINEN Winds (fachwerk `gassenWind`: v = κ·(d·e)·e + (1 − κ)·d, κ aus H/W der Schlucht). Die Siedlungen
    // liest die EINE Stelle, an der die Welt sie je Sitzung kennt (`_bewohnerSiedlungen`, Plan und Ort); ihr Netz der Schluchten
    // entsteht einmal je Plan (fachwerk `gassenNetz`, gemerkt am Eintrag, neu mit einem neuen Plan) — die Frage baut nichts.
    // Liefert {x, z, f, kappa}: die Richtung, den Faktor der Stärke und das Gewicht; neben jeder Gasse genau (d.x, d.z) und 1.
    _gassenWind(x, z, d) {
        const o = this._gassenAus || (this._gassenAus = {});
        o.x = d.x;
        o.z = d.z;
        o.f = 1;
        o.kappa = 0;
        const B = this._bewohnerSiedlungen;
        if (!B || !B.size) return o;
        const FC = globalThis.__fachwerkCore;
        if (!FC || typeof FC.gassenNetz !== "function") return AnazhRealm._kernPflichtBruch("fachwerk:gassenNetz");
        for (const Si of B.values()) {
            // ein gemeldeter Nachbar hat keine Gassen, die den Wind lenken (die schlafende Kachel trägt die Massen ihrer Lose)
            if (Si.gemeldet && !Si.schlaeft) continue;
            // ein Eintrag ohne Plan wirft im Kern beim Namen (`gassenNetz`: „der Plan trägt roads und slots nicht“) — nie ein
            // ungebautes Netz, das `undefined` an `gassenWind` reicht (diag-takt T11, CI 45320194071: „reading 'box'“)
            if (!Si.gassen || Si.gassenPlan !== Si.plan) {
                Si.gassen = FC.gassenNetz(Si.plan);
                Si.gassenPlan = Si.plan;
            }
            FC.gassenWind(Si.gassen, x - Si.ox, z - Si.oz, d.x, d.z, o);
            if (o.kappa > 0) return o;
        }
        return o;
    }
    // DER WIND AM RAUCH (wetter-am-ort): der EINE Wind am Ort (`_windAt`: Richtung, Feld am Ort, Form, Böe) in der Höhe h über
    // Grund — sein Betrag über das Profil des Kerns (phyto-core `windProfil`, Hellmann: der Wind am Ort gilt in 10 m). `grund`:
    // der Wind am Boden, den der Leser schon fragte (der Brand je Zelle und Bild); `aus` wird gefüllt statt neu gebaut. Bis
    // wetter-am-ort zog jeder Rauch in jeder Höhe mit dem Wind am Boden. Leser: die Fahne des Brands, der Rauch der Kamine, der
    // Staub der Druckwelle.
    _rauchWindAt(x, z, t, h, grund, aus) {
        const w = grund || this._windAt(x, z, t, aus);
        const o = aus || (grund ? {} : w);
        if (o !== w) Object.assign(o, w);
        o.ms = w.ms * globalThis.__phytoCore.windProfil(h);
        return o;
    }
    // DAS WIEGEN AM ORT auf der CPU (haar.K3): derselbe Versatz wie `_windSwayOffset` (WIND_WIEGEN: längs des Winds
    // sin(t·takt + 2π·ν) · laengs, quer cos(t·takt·quer + 2π·fract(256·ν))), die Weite Stärke × WEATHER_WIND_AMP × Böe des EINEN
    // Winds am Ort (`_windAt`) — der Löser, der eine Uhr der Welt trägt (das Haar auf der Welt-Uhr), wiegt wie das Gras im Bild.
    // `w` = `_windAt(x, z, t)`, `nu` das Rauschen des Wiegenden (`_ortZiehung` Zug 1), `hoehe` in Metern; ohne Biegung der Halme.
    // Liefert [x, z] in Welt-Metern.
    _windWiegen(w, nu, t, hoehe, laengs) {
        const WW = AnazhRealm.WIND_WIEGEN;
        const eff = w.staerke * AnazhRealm.WEATHER_WIND_AMP * w.boe * hoehe;
        const nq = nu * 256 - Math.floor(nu * 256);
        const aL = Math.sin(t * WW.takt + 2 * Math.PI * nu) * eff * (laengs == null ? WW.laengs : laengs);
        const aQ = Math.cos(t * WW.takt * WW.quer + 2 * Math.PI * nq) * eff;
        return [aL * w.x - aQ * w.z, aL * w.z + aQ * w.x];
    }
    // DIE BÖEN-DRIFT der Wind-Uhr t (Math.random-frei, ~±18 % um die Wort-Basis): bis wetter.K5 ein Feld, das nur das Bild schrieb
    // — der Wagen im Wind hing an der Bildrate (gate:fahr-leben L8 Lockstep 0,37 mm).
    _windWob(t) {
        return 1 + 0.18 * (Math.sin(t * 0.19) * 0.6 + Math.sin(t * 0.47 + 1.3) * 0.3 + Math.sin(t * 1.13 + 3.7) * 0.1);
    }
    // Die Form des Geländes je Zelle von 16 m und 1/64 Drehung, gemerkt je Stand des Gesetzes (Saat, Erbgut, Erdbau — ein
    // neuer Ort formt den Wind neu); der Merker gehört der Instanz. Die Frage baut nichts (w27-takt-gc): der Stand Feld für Feld
    // verglichen, der Schlüssel eine Zahl (Zelle ±2^19 je Achse, je 16 m: ±8 400 km) — vorher je Frage ein Array, ein Rückruf
    // und eine Zeichenkette, hunderte Male je Bild (der Rauch).
    _windForm(x, z, d) {
        const L = this._gelaende();
        let M = Object.hasOwn(this, "_windFormMerk") ? this._windFormMerk : null;
        if (!M || M.seed !== L.seed || M.erbgut !== L.erbgut || M.erdbau !== L.erdbau || M.karte.size > 4096)
            M = this._windFormMerk = { seed: L.seed, erbgut: L.erbgut, erdbau: L.erdbau, karte: new Map() };
        const ci = Math.floor(x / 16);
        const cj = Math.floor(z / 16);
        const di = (Math.round((Math.atan2(d.x, d.z) / (2 * Math.PI)) * 64) + 64) % 64;
        const k = (ci * 1048576 + cj) * 64 + di;
        let f = M.karte.get(k);
        if (f === undefined) {
            const a = (di / 64) * 2 * Math.PI;
            const H = (hx, hz) => this._terrainMacroSurfaceY(hx, hz, false);
            f = globalThis.__gelaendeCore.windForm(H, (ci + 0.5) * 16, (cj + 0.5) * 16, Math.sin(a), Math.cos(a));
            // GEMERKT NUR IN DER REICHWEITE SEINER TAFEL (w28-halter-register, `ZELL_GEDAECHTNISSE` _windFormMerk): ein Leser jenseits
            // (die Nase eines fernen Fressers am Kadaver, `_kreaturAasZug` → `_scentAt`, Radeon 18.11. Runde reise 4 728 m) fragt
            // dieselbe Funktion, sie bleibt nicht liegen — bis hier schrieb er nach dem letzten Gang des Räumers eine ferne Zelle
            const p = this.state.playerMesh && this.state.playerMesh.position;
            const rw = AnazhRealm._windFormReichweite(this);
            if (!p || (Math.abs((ci + 0.5) * 16 - p.x) <= rw + 8 && Math.abs((cj + 0.5) * 16 - p.z) <= rw + 8))
                M.karte.set(k, f);
        }
        return f;
    }

    // Geteilte Kopplungs-Uniforms auf dem EINEN windUniforms-Slot: `uWindDir` (vec2; Leser: Gras/Streu
    // via `_windSwayOffset`, Baum-Laub `_applyVegetationResponse`, Impostor), `uBend`
    // (GRAS_BEND_SLOTS × vec4) und die Druckwellen (`uWelleZahl`, `uWelle`, `uWelleUhr`: DRUCK.bildWellen Slots).
    // Idempotent; ohne TSL.uniform (Skalar-Mock in gate:kopplung) bleibt ein gesetztes wu stehen. `_loopRender` speist sie
    // pro Frame (`_windDirAt`, `_tickGrasBend`, `_tickHalmWelle`).
    _ensureWindCoupling(TSL) {
        const wu = this._windUniformsEnsure();
        if (!wu.uWindDir) {
            const d0 = this._windDirAt(0);
            wu.uWindDir = TSL.uniform(new THREE.Vector2(d0.x, d0.z));
        }
        if (!wu.uBend) {
            wu.uBend = [];
            for (let i = 0; i < AnazhRealm.GRAS_BEND_SLOTS; i++) {
                wu.uBend.push(TSL.uniform(new THREE.Vector4(0, -1e6, 0, 0)));
            }
        }
        // die Druckwellen im Bild (`_halmWelle` liest, `_tickHalmWelle` schreibt): die Zahl der lebenden, je Slot Ort + W^(1/3)
        // und (Alter s, Radius m)
        if (!wu.uWelle) {
            wu.uWelleZahl = TSL.uniform(0.0);
            wu.uWelle = [];
            wu.uWelleUhr = [];
            for (let i = 0; i < AnazhRealm.DRUCK.bildWellen; i++) {
                wu.uWelle.push(TSL.uniform(new THREE.Vector4(0, 0, 0, 0)));
                wu.uWelleUhr.push(TSL.uniform(new THREE.Vector2(0, 0)));
            }
        }
        // UNIFORM-HEIMAT: auch die späten Kopplungs-Uniforms (uWindDir/uBend)
        // reisen geteilt — der Satz bleibt EIN renderGroup-Buffer (idempotent).
        this._uniformHeimatTeilen(wu);
        return wu;
    }

    // Füllt die uBend-Slots pro Frame: Spieler · gerittenes Gefährt · die ≤4 nächsten Kreaturen in
    // GRAS_BEND_CREATURE_DIST. Render-rein; O(Kreaturen) ohne Alloc (persistente Arrays,
    // Insertion-Auswahl statt Sort).
    _tickGrasBend() {
        const wu = this.state.windUniforms;
        if (!wu || !wu.uBend) return;
        const B = wu.uBend;
        let slot = 0;
        const pm = this.state.playerMesh;
        if (pm && slot < B.length) B[slot++].value.set(pm.position.x, pm.position.y - 0.4, pm.position.z, 1.3);
        const me = this._mountedEntry;
        if (me && me.position && slot < B.length) {
            B[slot++].value.set(
                me.position.x,
                me.position.y,
                me.position.z,
                Math.max(1.6, (me._rideHalfLen || 1) + 0.6)
            );
        }
        // jeder Leib im Bild biegt das Gras: die Wesen und die Gefallenen (ein Leichnam liegt im Gras, nie das Gras in ihm)
        const crs = this.state.creatures;
        const LG = this.state.leichname;
        const nLeib = crs.length + LG.length;
        if (nLeib && pm) {
            const selD = this._bendSelD || (this._bendSelD = [Infinity, Infinity, Infinity, Infinity]);
            const selI = this._bendSelI || (this._bendSelI = [-1, -1, -1, -1]);
            selD[0] = selD[1] = selD[2] = selD[3] = Infinity;
            selI[0] = selI[1] = selI[2] = selI[3] = -1;
            for (let i = 0; i < nLeib; i++) {
                const c = i < crs.length ? crs[i] : LG[i - crs.length];
                if (!c || !c.position) continue;
                const dx = c.position.x - pm.position.x;
                const dz = c.position.z - pm.position.z;
                const d2 = dx * dx + dz * dz;
                if (d2 > AnazhRealm.GRAS_BEND_CREATURE_DIST_SQ) continue;
                for (let k = 0; k < 4; k++) {
                    if (d2 < selD[k]) {
                        for (let m = 3; m > k; m--) {
                            selD[m] = selD[m - 1];
                            selI[m] = selI[m - 1];
                        }
                        selD[k] = d2;
                        selI[k] = i;
                        break;
                    }
                }
            }
            for (let k = 0; k < 4 && slot < B.length; k++) {
                if (selI[k] < 0) break;
                const c = selI[k] < crs.length ? crs[selI[k]] : LG[selI[k] - crs.length];
                const r = 0.8 + 0.5 * ((c.scale && c.scale.x) || 1);
                B[slot++].value.set(c.position.x, c.position.y - 0.4, c.position.z, r);
            }
        }
        while (slot < B.length) B[slot++].value.set(0, -1e6, 0, 0);
    }

    // Schmal-Wrapper auf _applyDayNightToScene: Skybox-Tint = Tag-Nacht-Tint × Wetter-Tint, pro Frame
    // aus state.timeOfDay + state.weather. Wetterwechsel laufen über requestWeatherTransition
    // (Cross-Fade).
    updateSkyboxWeather() {
        if (typeof this._applyDayNightToScene === "function") {
            this._applyDayNightToScene();
        }
    }

    // DER ZWEIG IM STOFF (K17-2): ein Term, der nur rechnen soll, wo sein Gewicht trägt (der Fels-Term: die Wiese zahlt ihn
    // nicht), reist als ARGUMENT in EINEN Fn-Rumpf, der nur seine Argumente liest — TSL erzeugt den Code des Arguments dort,
    // wo es zuerst gebraucht wird: im Zweig. Der Knoten-Graph sieht den Inhalt (die Argumente sind Kinder des Aufrufs), die
    // Shader-Kosten-Linse (`stoffGraph`) kennt diesen Rumpf (`zweig`); jeder andere Fn ohne Layout bleibt `verborgen` (bis
    // K17-2 trug der Fels-Term seinen Inhalt im Rumpf: RAUSCH-GESETZ (B) 1 verborgener Rumpf). EIN Zweig je TSL-Modul.
    // zweig(inhalt: vec3, gewicht: float) → inhalt, wo gewicht > 1e-3, sonst vec3(1).
    // DIE FALLE (A163, 16.12.): eine WGSL-Funktion mit Layout (`ackerFurche`, `felsZufall_g1`), die ein Argument im Zweig UND
    // ein Term außerhalb rufen, wird im Tiefen-Programm (`tiefe:boden`) zweimal deklariert („redeclaration of …“), der Boden
    // zeichnet nicht. Darum trägt der Zweig nur seinen eigenen Wert, gemischt wird außen; was im Zweig rechnet, liest
    // außerhalb niemand. Ableitungen (fwidth) rechnen VOR dem Zweig und reisen als Argument hinein (uniformer Fluss).
    // DIE ZWEITE FALLE (dieselbe Wurzel, Lehre 26): ein geteilter Knoten (TempNode, mehr als ein Leser) wird dort zugewiesen,
    // wo er ZUERST gebaut wird — im Zweig, und außen läse ihn dann eine nie zugewiesene Variable (0), wo das Gewicht 0 ist.
    // Was der Zweig liest und außen auch jemand, reist darum als `vor` (`_zweig4TSL`, drittes Argument an): es rechnet vor dem Zweig.
    static _zweigTSL(T) {
        if (AnazhRealm._zweigMemo && AnazhRealm._zweigMemo.T === T) return AnazhRealm._zweigMemo.fn;
        const fn = T.Fn(([inhalt, gewicht]) => {
            const v = T.vec3(1, 1, 1).toVar("zweig");
            T.If(gewicht.greaterThan(1e-3), () => {
                v.assign(inhalt);
            });
            return v;
        });
        AnazhRealm._zweigMemo = { T, fn };
        return fn;
    }

    // DAS MITTEL EINER FORM DES RAUSCHENS (E[form(n)] über gelaende-core `rauschRaum`, dasselbe Rauschen wie der Atlas): wohin ein Term
    // geht, dessen Oktave der Pixel nicht mehr trägt (`_substanceCharacter`, Quílez 2013: eine ungetragene Oktave ist ihr Mittel) —
    // der Grat (`betrag`: |n|, 1 − |n|) und die Kavität (`kavitaet`: (1 − n²)^2,4; material.K5 maß 0,851). Eine Funktion des
    // Rauschens, nie getippt — 4 096 Lagen auf einem festen Gitter mit irrationalem Schritt, einmal je Seite und Form.
    static _rauschMittel(form) {
        const M = AnazhRealm._rauschMittelMemo || (AnazhRealm._rauschMittelMemo = {});
        if (M[form] !== undefined) return M[form];
        const F = { roh: (n) => n, betrag: (n) => Math.abs(n), kavitaet: (n) => Math.pow(1 - n * n, 2.4) }[form];
        const R = globalThis.__gelaendeCore.rauschRaum;
        let s = 0;
        for (let i = 0; i < 4096; i++) s += F(R(i * 0.6180339887 + 0.13, i * 0.7548776662 + 0.29, i * 0.5698402910 + 0.41)); // prettier-ignore
        return (M[form] = s / 4096);
    }

    // DER ZWEIG MIT VIER WERTEN (`_mikroGestalt`: Neigung und Höhe des Reliefs) — dieselbe Regel wie `_zweigTSL`, ohne Gewicht vec4(0)
    static _zweig4TSL(T) {
        // ohne Gedächtnis auf der Seite: der Leib hat kein Layout und wird je Ruf eingelegt, ein Tausch baut ihn neu
        return T.Fn(([inhalt, gewicht, vor]) => {
            if (vor) T.vec4(0, 0, 0, 0).toVar("zweigVor").assign(vor); // die geteilten Knoten rechnen VOR dem Zweig
            const v = T.vec4(0, 0, 0, 0).toVar("zweig4");
            T.If(gewicht.greaterThan(1e-3), () => {
                v.assign(inhalt);
            });
            return v;
        });
    }

    // DIE KÜRZESTE ZAHL DESSELBEN f32: eine Konstante des Shaders trägt die wenigsten Stellen, die zum selben f32 runden — das
    // Programm rechnet bitgleich, nur kürzer (r184 schreibt die volle Doppel-Genauigkeit, 0.8253356149096783 statt 0.8253356;
    // jedes Zeichen übersetzt der GPU-Prozess vor dem ersten Bild, `S0_ZEICHEN`). Nur an Konstanten, die
    // allein der Shader liest — nie im Rechenwerk des Fels-Gesetzes: das rechnet die Zahlen des Gesetzes (gate:hoehlen-sicht
    // wertet `_felsRechenwerkTSL` in f64 gegen gelaende-core aus, Abstand ≤ 1e-6; gekürzt 6,2e-4 an 400 Punkten).
    static _f32(v) {
        const f = Math.fround(v);
        for (let p = 1; p < 9; p++) {
            const k = +v.toPrecision(p);
            if (Math.fround(k) === f) return k;
        }
        return +f.toPrecision(9);
    }

    // DAS RECHENWERK DES FELS-GESETZES IM SHADER (K17, Nachbesserung 2): gelaende-core rechnet seinen Fein-Term (`felsFein`,
    // `schuttKorn`) über ein Rechenwerk — hier dieselben Schritte als TSL-Knoten, die Ziehung `zufall` als dieselben 32-Bit-
    // Ganzzahl-Schritte (u32: Multiplikation modulo 2^32, Xor, logisches Schieben), `rausch` als EINE Probe im Rausch-Atlas
    // (`raum` aus `_rauschAtlas`, gelaende-core `rauschRaum` auf der CPU). EIN Rechenwerk je TSL-Modul und Atlas.
    static _felsRechenwerkTSL(T, raum) {
        if (typeof raum !== "function")
            throw new Error("_felsRechenwerkTSL: ohne Rausch-Atlas kein Rechenwerk (raum fehlt)");
        // das Gedächtnis hängt an der Seite wie der Atlas (B15a): seine Layout-Funktionen tragen feste WGSL-Namen (`felsZufall`), der
        // heiße Tausch setzt die Klasse neu — ein Gedächtnis an ihr fiel, der nächste Stoff trug neben einem Knoten, der die alte
        // Funktion hielt, eine zweite desselben Namens („redeclaration of 'felsZufall'“, Studio gelaende Zug 6). Sein Schlüssel trägt
        // jede Eingabe: Modul, Atlas und den Text des Rechenwerks — ändert ein Tausch das Rechenwerk, entsteht es neu
        const src = AnazhRealm._felsRechenwerkTSL.toString();
        const M = globalThis.__felsRechenwerk;
        if (M && M.T === T && M.raum === raum && M.src === src) return M.o;
        const N = (v) => (typeof v === "number" ? T.float(v) : v);
        // gelaende-core `zufall(sh, i, j, k)` als EINE WGSL-Funktion: h = sh ^ i·0x27d4eb2d ^ j·0x165667b1 ^ (k + 1)·0x9e3779b1,
        // zwei Misch-Runden (u32: Multiplikation modulo 2^32, Xor, logisches Schieben) — i, j, k ganz, als f32 gereicht
        const zufallFn = T.Fn(([sh, i, j, k]) => {
            let h = sh
                .bitXor(T.uint(T.int(i)).mul(T.uint(0x27d4eb2d)))
                .bitXor(T.uint(T.int(j)).mul(T.uint(0x165667b1)))
                .bitXor(T.uint(T.int(k).add(1)).mul(T.uint(0x9e3779b1)));
            h = h.bitXor(h.shiftRight(T.uint(15))).mul(T.uint(0x85ebca6b));
            h = h.bitXor(h.shiftRight(T.uint(13))).mul(T.uint(0xc2b2ae35));
            h = h.bitXor(h.shiftRight(T.uint(16)));
            return T.float(h).div(4294967296);
        }).setLayout({
            name: AnazhRealm._fnName("felsZufall"),
            type: "float",
            inputs: [
                { name: "sh", type: "uint" },
                { name: "i", type: "float" },
                { name: "j", type: "float" },
                { name: "k", type: "float" },
            ],
        });
        const o = Object.freeze({
            // gelaende-core `fest` (K17-3): ein Wert, den das Gesetz mehrfach liest, als EINE Variable an der Stelle seiner
            // Rechnung — r184 zählt die Leser eines Knotens in einem Fn-Rumpf nicht und baute ihn je Leser neu (die Lage des
            // Pakets stand 13-mal in der Fels-Funktion)
            fest: (v) => N(v).toVar(),
            // gelaende-core `falte` (K17-3): EINE Schleife — der Zustand lebt in Variablen, je Durchlauf rechnet der Schritt
            // alle neuen Werte aus den alten, erst dann gehen sie in den Zustand (ein Wert liest nie den neuen Nachbarn). Nur
            // in einem Fn-Rumpf (der Stapel der Schleife): der Fels-Term rechnet in `felsFein` (`_terrainGeologyAlbedo`).
            falte: (n, start, schritt) => {
                if (start.length !== 4)
                    throw new Error("_felsRechenwerkTSL.falte: der Zustand trägt vier Werte (ein vec4)");
                const z = T.vec4(...start.map(N)).toVar();
                const zl = [z.x, z.y, z.z, z.w];
                T.Loop(n, ({ i }) => {
                    // EINE Anweisung je Durchlauf: r184 zählt die Leser eines Knotens nur in seiner Anweisung — getrennt
                    // gebaut stand die Bank-Grenze je Ausgang neu (fünfmal je Durchlauf)
                    z.assign(T.vec4(...schritt(T.float(i), zl).map(N)));
                });
                return zl;
            },
            add: (a, b) => N(a).add(N(b)),
            sub: (a, b) => N(a).sub(N(b)),
            mul: (a, b) => N(a).mul(N(b)),
            div: (a, b) => N(a).div(N(b)),
            min: (a, b) => T.min(N(a), N(b)),
            max: (a, b) => T.max(N(a), N(b)),
            floor: (a) => T.floor(N(a)),
            sin: (a) => T.sin(N(a)),
            exp: (a) => T.exp(N(a)),
            abs: (a) => T.abs(N(a)),
            sqrt: (a) => T.sqrt(N(a)),
            step: (e, v) => T.step(N(e), N(v)),
            glatt: (a, b, v) => T.smoothstep(N(a), N(b), N(v)),
            clamp01: (v) => N(v).clamp(0, 1),
            // die Wahl als Auswahl, nie als Mischung: mix(−1e9, a, 1) verlöre a in f32 (Stelle 64 bei 1e9) — als WGSL `select`
            // (`uniformFlow`), nie als if-Block: r184 baut je Zweig eines Blocks jeden noch ungebauten Vorgänger neu (die Lage
            // des Pakets stand je Wahl in jedem Zweig, K17-3: die Fels-Funktion 18 458 Zeichen)
            wahl: (c, a, b) => T.uniformFlow(T.select(N(c).greaterThan(0.5), N(a), N(b))),
            rausch: (x, y, z) => raum(T.vec3(N(x), N(y), N(z))),
            zufall: (sh, i, j, k) => zufallFn(T.uint(sh >>> 0), N(i), N(j), N(k)),
        });
        globalThis.__felsRechenwerk = { T, raum, src, o };
        return o;
    }

    // V12.0-f — Toon-Material-Helper: alle Toon-Materials der Welt (Voxel-
    // Chunks, Architektur-Parts, Avatar-Torso) sind native
    // `THREE.MeshToonNodeMaterial` (r184, lights=true). Die EINE Wahrheits-
    // ═══ DIE UNIFORM-HEIMAT (18.07., sechster Schöpfer-Trace: 60M Klein-Uploads
    // ≤16K = 9.3 GB, ~9k writeBuffer je Frame bei 631 Draws — die per-Draw-
    // Uniform-Bahn). WURZEL im Vendor gelesen (nie geraten): r184 KLONT jede
    // Uniform-Gruppe, deren groupNode nicht shared ist, JE RenderObject
    // (createBindings) — unsere geteilten Welt-Uniform-Sätze (Wind · Atmo ·
    // LOD · Hydro) lebten als per-Objekt-Kopien, die der Monitor jedes Objekt
    // jeden Frame neu hochladen ließ. Der Umzug in die GETEILTE renderGroup:
    // EIN Buffer je Satz, EIN Write je Render, alle Konsumenten lesen
    // denselben Speicher. Semantisch identisch per Konstruktion: die Sätze
    // sind geteilte Singletons an geteilten Materialien — per-Objekt-Variation
    // reist in dieser Welt IMMER als Attribut/Instanz-Daten, nie als Uniform.
    // Idempotent (setGroup ist ein Setter); ohne renderGroup-Export byte-alt. ═══
    // DER WIND-SATZ (EINE Stelle legt ihn an): Wind-Uhr, Wind-Stärke und die Richtung des aktiven Körpers (`uSunDir`,
    // Sonne oder Mond — `_dayNightApplyDirectionalLight` schreibt sie mit dem Richtlicht). Gras (Gegenlicht) und Boden
    // (Gegenlicht-Glanz, die Zuwendung des Schattens) lesen ihn; er reist als EIN renderGroup-Buffer. DIE WETTERSEITE
    // (`uWetterVon`, Welt-Einheitsvektor): woher die Fronten kommen — gegen ihren Zug (`_alterWind`, phyto-core `windGrund`:
    // derselbe Wind, mit dem das Alter Silber, Algen und Moos an die Wetterseite legt, `_alterLage`), je Saat einmal gestellt
    // (`_loopRender`); der Gefüge-Stoff wäscht dort (`_gefuegeStoff`). Eine Bühne ohne Welt trägt kein Wetter (0: der Term ist
    // mittelfrei). Bis front-stoff kam das Wetter des Stoffs fest aus West-Südwest (fachwerk `GEFUEGE_GESETZ.wetterVon`,
    // „Mitteleuropa“), das des Alters aus dem Wind der Saat — an stadt-voll (Zug nach NNO) wusch der Stoff die WSW-Seite, das
    // Alter begrünte die NNW-Seite: zwei Wetterseiten an einem Haus.
    _windUniformsEnsure() {
        if (!this.state.windUniforms) {
            const { uniform } = THREE.TSL;
            this.state.windUniforms = this._uniformHeimatTeilen({
                uWindTime: uniform(0.0),
                // die Phase der Böe k·s(t) (`_boePhase`, Taylor): die Böe zieht mit dem Wind, nie mit der Uhr allein
                uBoePhase: uniform(0.0),
                uWindStrength: uniform(0.12),
                uSunDir: uniform(new THREE.Vector3(1, 1, 1).normalize()),
                uWetterVon: uniform(new THREE.Vector3(0, 0, 0)),
            });
        }
        return this.state.windUniforms;
    }

    // DER TAG DER ZELGEN FÜR DIE FERNE (S10): je Zelge heute − Jahresmittel (linear), gesetzt vom Takt der Zelgen
    // (siedlung-wege `_zelgenTakt`), gelesen vom Fern-Ring (`opts.zelgeVertex`); vor dem ersten Takt 0 = das Jahresmittel.
    _fernZelgenUniform() {
        if (!this.state.fernZelgen) {
            const { uniform } = THREE.TSL;
            this.state.fernZelgen = this._uniformHeimatTeilen({
                d: [0, 1, 2].map(() => uniform(new THREE.Vector3(0, 0, 0))),
            });
        }
        return this.state.fernZelgen;
    }

    _uniformHeimatTeilen(satz) {
        const rg = THREE.TSL.renderGroup;
        if (!satz) return satz;
        const teile = (u) => {
            if (u && u.isUniformNode === true && typeof u.setGroup === "function") u.setGroup(rg);
        };
        for (const k in satz) {
            const u = satz[k];
            if (Array.isArray(u)) for (const e of u) teile(e);
            else teile(u);
        }
        return satz;
    }

    // ═══ DIE OBSERVER-DIÄT ═══
    // r184s Monitor schließt needsRefresh auf hasNode kurz (für JEDES TSL-Material true) → jedes Objekt
    // wird jeden Frame refresht. Welt-Materialien, deren Graph NUR geteilte renderGroup-Uniforms +
    // Attribute + Builtins trägt, fahren die ehrliche equals()-Bahn (Änderungen laden weiter hoch; das
    // erste Objekt je Material/Render refresht). Eine mutierte Uniform ohne _uniformHeimatTeilen lädt der Uniform-Wächter
    // (9, `_diaetRefresh`) je Wechsel im Objekt-Gang ihres Objekts (bis A1-n1 fror sie still ein, bis E1-n1 frischte sie voll
    // auf); die geteilte Heimat lädt sie EINMAL je Render. Headless inert.
    // EIN RUFER (E1): die Erst-Zeichnung der Welt-Szene (`_renderObjectDirect`, `_configureRenderer`) schreibt JEDEN Stoff
    // der Welt ein, bevor er baut — bis E1 riefen fünf Bau-Stellen, jeder andere Welt-Stoff frischte je Render voll auf.
    _materialObserverDiaet(mat) {
        if (!mat || mat._anazhDiaet === true || typeof mat.setupObserver !== "function") return mat;
        // PFLICHT-PAAR-WÄCHTER (Review-Notiz C): ohne renderGroup-Export wäre die
        // Uniform-Heimat ein No-op — die Diät fröre dann per-Objekt-Klone ein.
        // Kein renderGroup → keine Diät (byte-alt, der Vendor refresht weiter).
        mat._anazhDiaet = true;
        const alt = mat.setupObserver;
        // EIN STOFF, EIN SCHLÜSSEL (B-K1): der Beobachter ist eine NICHT-aufzählbare eigene Eigenschaft. r184 schreibt jede
        // aufzählbare eigene Eigenschaft in den Bau-Schlüssel (`getMaterialCacheKey`: Object.keys, eine Funktion als Text), und
        // die Erst-Zeichnung legt das Render-Objekt VOR der Diät an — ein aufzählbarer Beobachter machte dessen Schlüssel alt:
        // jedes weitere Objekt des Stoffs baute neu, jeder Versions-Sprung baute neu. Linse: gate:kamera-treue (i).
        Object.defineProperty(mat, "setupObserver", {
            configurable: true,
            writable: true,
            enumerable: false,
            value: function (builder) {
                const o = alt.call(this, builder);
                if (!o) return o;
                o.hasNode = false;
                // Vendor-Loch: equals() walkt nur geometry.attributes — instanceMatrix/instanceColor leben am MESH
                // und wären unter der Diät unsichtbar. Der Versions-Wächter prüft sie VOR der Vendor-Bahn (Mutation
                // → genau EIN Refresh).
                if (typeof o.needsRefresh === "function") {
                    const altNR = o.needsRefresh;
                    o.needsRefresh = function (ro, frame) {
                        return AnazhRealm._diaetRefresh(this, ro, frame, altNR);
                    };
                }
                return o;
            },
        });
        return mat;
    }

    // DER WURF OHNE FARBE (B-K1): r184 `_getShadowNodes` hängt je Werfer den Farb-Graphen des Originals in den Schatten-
    // Stoff (vec4(0, colorNode.a · map.a)) — auch dort, wo diese Alpha nichts schneidet: ein Werfer ohne Ausschnitt wirft
    // opak (der Stoff setzt seine Alpha auf 1), die Karte trägt keine Farbe (PCF, `transmitted` aus). Gebaut wurde sie
    // trotzdem: je Farb-Graph ein eigenes Schatten-Programm (Knoten-Bau im Haupt-Faden, eine Pipeline je Graph). Ein Werfer
    // OHNE Ausschnitt wirft jetzt mit dem Standard-Fragment des Schatten-Stoffs (vec4(0,0,0,1)); Lage (castShadowPositionNode
    // vor positionNode) und Tiefe (depthNode) bleiben, gemerkt je Paar. Ein Werfer MIT Ausschnitt (alphaTest · alphaTestNode
    // · alphaHash · alphaMap · Durchsicht · castShadowNode · Masken) wirft byte-alt (Lehre 26: der Schattenpass liest
    // colorNode.a · map.a · maskShadowNode). Der EINE Rufer: `_configureRenderer`. Linse: gate:kamera-treue (j).
    _wurfOhneFarbe(renderer) {
        if (typeof renderer._getShadowNodes !== "function")
            return this.log("WURF OHNE FARBE: r184-Renderer._getShadowNodes nicht gefunden (Vendor-Drift)", "ERROR");
        if (renderer.__anazhWurfOhneFarbe) return;
        const knotenRoh = renderer._getShadowNodes;
        const knoten = (n) => (n && n.isNode === true ? n : null);
        const MASKEN = [
            "alphaTestNode",
            "transmissionNode",
            "backdropNode",
            "castShadowNode",
            "maskShadowNode",
            "maskNode",
        ];
        const schneidet = (m) =>
            m.alphaTest > 0 ||
            m.alphaHash === true ||
            m.alphaMap != null ||
            m.transparent === true ||
            m.transmission > 0 ||
            MASKEN.some((k) => knoten(m[k]) !== null);
        const OHNE = {};
        const paare = new WeakMap();
        renderer._getShadowNodes = function (m) {
            if (schneidet(m)) return knotenRoh.call(this, m);
            const lage = knoten(m.castShadowPositionNode) || knoten(m.positionNode);
            const tiefe = knoten(m.depthNode);
            let je = paare.get(lage || OHNE);
            if (je === undefined) paare.set(lage || OHNE, (je = new WeakMap()));
            let k = je.get(tiefe || OHNE);
            if (k === undefined)
                je.set(tiefe || OHNE, (k = { version: 0, colorNode: null, depthNode: tiefe, positionNode: lage }));
            return k;
        };
        renderer.__anazhWurfOhneFarbe = true;
    }

    _ensureAtmoUniforms() {
        if (this.state.atmoUniforms) return this.state.atmoUniforms;
        const TSL = THREE.TSL;
        this.state.atmoUniforms = {
            // M7 (V18.160, Befund 21) — die Mikro-Struktur als LEBENDIGER Hebel:
            // vorher war AERIAL.microStrength als KONSTANTE in den Tree gebacken
            // (ein Settings-Slider wäre der tote Knopf, V18.65-Klasse) → Uniform.
            microStrength: TSL.uniform(
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.microStrength)
                    ? this.state.atmosphere.microStrength
                    : AnazhRealm.AERIAL.microStrength
            ),
            // Isolations-Regler (Default 1 = unverändert): `aoScale`=0 schaltet die Kavitäts-AO ab (der
            // `fwidth`-Term zeichnet Surface-Nets-Facetten-Kanten als Linien):
            //   anazhRealm.state.atmoUniforms.aoScale.value = 0
            aoScale: TSL.uniform(
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.cavityAO)
                    ? this.state.atmosphere.cavityAO
                    : 1.0
            ),
            // Regler „Oberflächen-Textur" (0..1): skaliert die triplanar Fels-/Boden-Striation; 0 = glatte
            // Farbe. Nur der Terrain-colorNode (render-only, kein Naht-/Determinismus-Risiko).
            triplanarScale: TSL.uniform(
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.triplanar)
                    ? this.state.atmosphere.triplanar
                    : 1.0
            ),
            // Regler „Farb-Variation" (0..1): skaliert die Makro-Tint (warm/kühl-Patches λ~25 m + Sättigung),
            // pre-lighting auf die Albedo; 0 = uniforme Basisfarbe. Render-only.
            tintScale: TSL.uniform(
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.colorVar)
                    ? this.state.atmosphere.colorVar
                    : 1.0
            ),
            // Geologie-Regler (render-only; 0 = aus → reiner Biom-Albedo): `geoRock` = Fels/Geröll an der Steile (das Moos
            // ist Gesetz im Vertex, boden#1 — kein Regler).
            //   anazhRealm.state.atmoUniforms.geoRock.value = 0
            geoRock: TSL.uniform(
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.geoRock)
                    ? this.state.atmosphere.geoRock
                    : 1.0
            ),
            // Cross-LOD-Geomorph-Stärke: wie stark Boundary-Vertices eines feinen Chunks an die grobe Nachbar-
            // Oberfläche gezogen werden (1 = Naht zu, 0 = rohe T-junction):
            //   anazhRealm.state.atmoUniforms.geomorph.value = 0
            geomorph: TSL.uniform(
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.geomorph)
                    ? this.state.atmosphere.geomorph
                    : 1.0
            ),
            // DAS AUGE DER STUFEN (K51-2, `_stufeAugeTakt`): das Auge des Streaming-Takts — der Geomorph des Bodens misst daran
            // den Abstand jedes Vertex zu seinem Übergangs-Band: den Chebyshev-Abstand in XZ (xy) mit der Höhe des Auges über dem
            // höchsten Grund des Rings (`stufeHoehe`, Strugar 2009: der 3D-Abstand) gegen die Grenzen am Schirm (`stufeBis`)
            stufeAuge: TSL.uniform(new THREE.Vector2(0, 0)),
            stufeHoehe: TSL.uniform(0),
            stufeBis: TSL.uniform(new THREE.Vector3(36, 100, 388.8)),
            // DER LICHT-POOL (K11, `_leuchtStoff`): je Platz der Welt-Ort (xyz) mit der Reichweite (w, 0 = leer), die
            // lineare Farbe × Stärke (rgb) mit dem Abfall (a), der Himmels-Ersatz (0 | 1: ein Licht, das nur trägt, wo der
            // Himmel fehlt — das Licht des Auges) und der Kern der Quelle (k², K11b `lichtAbfall`) — eine feste Zahl ab dem Boot (`LICHT_POOL.plaetze`): ein Wechsel der
            // Quellen baut kein Programm. Der Welt-Ort gilt jedem Renderer der Seite (der Stoff rechnet ihn mit der Kamera
            // SEINES Renderers in den Blick-Raum). Dazu die Glut der wachen Fenster (lineare Farbe × Glut des Zeitplans).
            // EIN Schreiber: `_leuchtTakt`.
            lichtLage: Array.from({ length: AnazhRealm.LICHT_POOL.plaetze }, () =>
                TSL.uniform(new THREE.Vector4(0, 0, 0, 0))
            ),
            lichtFarbe: Array.from({ length: AnazhRealm.LICHT_POOL.plaetze }, () =>
                TSL.uniform(new THREE.Vector4(0, 0, 0, 2))
            ),
            lichtErsatz: Array.from({ length: AnazhRealm.LICHT_POOL.plaetze }, () => TSL.uniform(0)),
            lichtKern: Array.from({ length: AnazhRealm.LICHT_POOL.plaetze }, () => TSL.uniform(0)),
            // DIE LICHT-KARTE (`LICHT_KARTE`): EIN Halb-Float-Gitter in drei Bändern (d0/d1 der Vektor je Lage, d0.w die Höhe des
            // Bodens; c die Farbe) und seine Mitte in der Welt. EIN Schreiber: `_lichtKarteTakt`.
            lichtKarte: AnazhRealm._lichtKarteNeu(TSL),
            // DER SCHIRM-PIXEL JE SZENEN-PIXEL (w4-wiese-nah, `_szeneSkalaWirk`): unter dem zeitlichen Hochskalierer rendert die
            // Szene in 0,75 × Ausgabe, ihr `fwidth` und ihr `screenSize` messen den Pixel der SZENE — das Mikro-Detail der Stoffe
            // (`_mikroRelief`, `_halmStoff`, das Schutt-Korn) gilt dem Pixel des SCHIRMS: die Geschichte löst welt-feste Oktaven
            // über den Zitter auf (der Mip-Versatz log2(Szene/Ausgabe) jedes Hochskalierers). EIN Schreiber: `_loopRender`.
            schirmJeSzene: TSL.uniform(1).setName("schirmJeSzene"),
            // DIE NÄSSE DER WELT (wetter.K2, EIN Schreiber `_naesseTakt`) und der Dach-Pool ihrer Himmels-Sicht (`_dachTakt`)
            naesse: TSL.uniform(0),
            // DIE NÄSSE AM ORT (stadtklima#1, `_naesseOrtKnoten`): der Trocken-Weg der Welt (`_naesseWeg`, trocken weit über 1), die
            // Richtung zur Sonne (xyz) mit dem Anteil der Trocken-Rate im vollen Schatten (w, `_trockenAnteil`) und die Hülle des
            // Schattens der Plätze (min x, min z, max x, max z) — EIN Schreiber `_naesseTakt`
            naesseWeg: TSL.uniform(1e3),
            schattenSonne: TSL.uniform(new THREE.Vector4(0, -1, 0, 1)),
            schattenHuelle: TSL.uniform(new THREE.Vector4(1, 1, -1, -1)),
            // die Stärke des Regens (das Wetter-Feld `rain`, 0 ohne Regen): die Tropfen-Ringe der Pfütze (`_pfuetzeKnoten`)
            regen: TSL.uniform(0),
            dachLage: Array.from({ length: AnazhRealm.NAESSE.dachPlaetze }, () =>
                TSL.uniform(new THREE.Vector4(0, 0, 1, 0))
            ),
            dachMass: Array.from({ length: AnazhRealm.NAESSE.dachPlaetze }, () =>
                TSL.uniform(new THREE.Vector4(0, 0, -1e6, 0))
            ),
            // die Hülle des Pools (min x, min z, max x, max z) und seine höchste Oberkante — leer ohne Decke (`_dachTakt`)
            dachHuelle: TSL.uniform(new THREE.Vector4(1, 1, -1, -1)),
            dachOben: TSL.uniform(-1e6),
            // DAS DACH ÜBER DER DECKE (`_raumKnoten`): je Platz die Höhe seines Grunds und seines Firsts (x, y), über allen Plätzen
            // der höchste First und der Boden des Raums gegen den offenen Boden, 1 / (1 + q · max(0, s.y)) — Schreiber `_dachTakt`
            // und `_raumSonneTakt`
            dachGrund: Array.from({ length: AnazhRealm.NAESSE.dachPlaetze }, () =>
                TSL.uniform(new THREE.Vector2(-1e6, -1e6))
            ),
            dachFirst: TSL.uniform(-1e6),
            dachBoden: TSL.uniform(1),
            // je Datum des Leuchtquellen-Gesetzes EINE Glut (fachwerk LICHT_GESETZ: die wachen Fenster, der Kopf der Laterne)
            // — der Stoff, dessen Gesetzbuch das Datum stempelt (`mp.licht`), glüht in SEINER Farbe und Zeit
            lichtGlut: Object.fromEntries(
                Object.keys(globalThis.__fachwerkCore.LICHT_GESETZ).map((k) => [k, TSL.uniform(new THREE.Color())])
            ),
            // Struktur-Boost als LIVE-Uniform: Multiplier auf das micro-Gewicht des werk-Profils, vom Settings-
            // Slider „Struktur-Tiefe" getrieben. Init aus `atmosphere.r5StructureBoost` (persistiert) oder
            // R5_STRUCTURE_TEXTURE.microBoost (1.3); `_applySubstanceResponse` liest ihn live.
            r5StructureBoost: TSL.uniform(
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.r5StructureBoost)
                    ? this.state.atmosphere.r5StructureBoost
                    : AnazhRealm.R5_STRUCTURE_TEXTURE.microBoost
            ),
        };
        // UNIFORM-HEIMAT: der geteilte Welt-Satz reist als EIN renderGroup-Buffer.
        this._uniformHeimatTeilen(this.state.atmoUniforms);
        return this.state.atmoUniforms;
    }

    // Das Antwort-Profil emergiert aus den 10 Substanz-Tags (eine weitere LESART der Substanz-Wahrheit):
    // tiefe = dichte (AO) · glimmen = magieleitung + wärmeleitung·brennbar über der Schwelle (Emissiv). Den Wind trägt kein Tag: er ist das
    // Wind-Gesetz des Baums (K19). Kein Tag trägt Licht (F6): Rim, Nacht-Boden, Mond-Rim und der Gegenlicht-Glow (detail) sind
    // gefallen — das Licht ist die EINE Licht-Kette.
    // Nimmt ein Material oder ein tags-Objekt. Darunter die FEATURE-Gewichte (Antennen → Render-Hebel):
    _substanceResponseProfile(materialOrTags) {
        let tags = null;
        if (materialOrTags && typeof materialOrTags === "object") {
            // {tags: {...}} (Material-Objekt) ODER direkt {...} (Tag-Map).
            if (materialOrTags.tags && typeof materialOrTags.tags === "object") {
                tags = materialOrTags.tags;
            } else {
                tags = materialOrTags;
            }
        } else if (typeof materialOrTags === "string" && this.state && this.state.materials) {
            const mat = this.state.materials[materialOrTags];
            if (mat && mat.tags) tags = mat.tags;
        }
        if (!tags) tags = {};
        const t = (k) => {
            const v = +tags[k];
            return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
        };
        const dichte = t("dichte");
        const magieleitung = t("magieleitung");
        const brennbar = t("brennbar");
        const waermeleitung = t("wärmeleitung");
        const tiefe = dichte;
        // DAS GLIMMEN HAT EINE SCHWELLE: ein Festkörper leuchtet sichtbar erst über dem Draper-Punkt (798 K, Draper 1847) —
        // brennbar heißt nicht glühend, Holz, Laub, Federn und Leder sind nachts dunkel. Nur der GLÜHENDE Stoff (wärmeleitung ·
        // brennbar über `GLIMMEN_SCHWELLE`: die Glut) und der LEUCHTENDE (magieleitung darüber: Essenz, Quarz) glimmen; bis
        // hier trug jedes Holz 0,47 cd/m² und stand als weißer Block im Mondlicht (~0,01–0,05 cd/m²).
        const _GS = AnazhRealm.GLIMMEN_SCHWELLE;
        const ueber = (x) => Math.max(0, (x - _GS) / (1 - _GS));
        const glimmen = Math.min(1, ueber(magieleitung) * 0.6 + ueber(waermeleitung * brennbar));
        return {
            tiefe,
            glimmen,
            micro: 0.5 + 0.5 * tiefe,
            // emissiv darf > 1 (Glut glüht ÜBER den Familien-Floor hinaus);
            // der Leser deckelt bei 1.6.
            emissiv: 0.5 + glimmen,
        };
    }

    // ===== DIE EINE GETEILTE UMGEBUNGS-FUNKTION (Render-Harmonie) =====
    // Die Mikro-Tiefe POST-lighting (`TSL.output`, bricht `material.color` nicht) — ein FAKTOR auf dem Licht, nie ein
    // Licht: die Luftperspektive trägt allein die Luft (`scene.fogNode`, `_luftEnsure`), das Licht allein die EINE Licht-
    // Kette (Sonne/Mond, Himmel, Hemi, Ambient, der Pool). Das additive Band (warmes Rim, Nacht-Boden, Mond-Rim, dazu der
    // Gegenlicht-Glow der Vegetation) fiel mit F6 (17.10.): es leuchtete aus sich selbst, nur auf Host-Stoffen (Karte, Boden,
    // Fern-Ring, Werk, Gras), nie auf der Studio-
    // Gestalt, und am streifenden Blick der Ferne am stärksten — die Karte der Fichte stand in der Dämmerung 8,3 ×, nachts
    // 4,8 × so hell wie ihre Gestalt (Radeon, Mess-Wiese; `werkbank licht --laub --karte --uhr`). Lehre 21: Fill und Rim
    // leben im Labor.
    // Gewicht 0 = kein Knoten (der Stoff behält den Ausgang des Vendors). `werte` (der Werk-Stoff, `_substanceCharacter`): das
    // Mikro-Gewicht reist als Stoff-Wert, nie als Konstante.
    _applySubstanceResponse(mat, profile = {}, werte) {
        if (!mat) return;
        try {
            const _T = THREE.TSL;
            const _au = this._ensureAtmoUniforms();
            const cfg = AnazhRealm.AERIAL;
            // Antennen-Gewicht [0..1]: 0 = der Block fällt (kein toter Shader-Ast).
            const _p = (k) => Math.max(0, Math.min(1, Number(profile[k]) || 0));
            // (J2) Mikro-Tiefe/Kavitäts-AO — die tiefe-Antenne (das Terrain trägt
            // seine eigene reichere triplanar-Schicht im colorNode → Gewicht 0).
            if (_p("micro") > 0) {
                const _mikro = werte
                    ? ((werte.mikro = _p("micro")), this._stoffWert(_T, "userData.stoffWerte.mikro"))
                    : _p("micro");
                const _o = _T.output; // die FERTIGE lit-Farbe (post-lighting)
                const _wp = _T.positionWorld;
                const _ra = this._rauschAtlas();
                const _n1 = _ra.raum(_wp.mul(0.33));
                const _n2 = _ra.raum(_wp.mul(1.6));
                const _det = _n1.mul(0.7).add(_n2.mul(0.3));
                // microStrength ist ein UNIFORM (der Settings-Regler lebt), profil-gewichtet. `_au.r5StructureBoost`
                // ist in `_ensureAtmoUniforms` GARANTIERT vorhanden → kein Fallback-Branch.
                const _micro = (_au.microStrength || _T.float(cfg.microStrength)).mul(_au.r5StructureBoost.mul(_mikro));
                let _shade = _T.float(1.0).add(_det.mul(_micro));
                // Kavitäts-AO (wie Terrain V15.2): Welt-Raum-Krümmung aus den
                // Fragment-Derivaten → Kontakt-Schatten in Kanten/Mulden.
                const _curv = _T.fwidth(_T.normalWorld).length().div(_T.fwidth(_wp).length().add(0.0001));
                // J4-DEBUG: aoScale (default 1) schaltet die Kavitäts-AO ab (=0).
                const _aoStr = (_au.aoScale ? _T.float(cfg.aoStrength).mul(_au.aoScale) : _T.float(cfg.aoStrength)).mul(
                    _mikro
                );
                const _ao = _T.float(1.0).sub(_curv.mul(_aoStr).clamp(0.0, cfg.aoCap));
                mat.outputNode = _T.vec4(_o.xyz.mul(_shade.mul(_ao)), _o.w);
            }
        } catch (_e) {
            throw this._stoffBruch("die Umgebungs-Antwort (outputNode)", _e);
        }
    }

    // PBR-Material: `vertexColors`/`color`/`opacity`/`side` sind native Properties; _buildToonNodeMaterial
    // delegiert hierher. Rauheit und Metall LIEST der Stoff aus seiner Zeile (material.K5, `_stoffOptik`: `opts.stoff` beim
    // Namen, sonst der nächste Verwandte seiner `opts.tags`) und merkt sich dort — eine Änderung der Zeile setzt ihn neu.
    // Ohne Zeile ein Mittel-Stoff (0,7, kein Metall); `opts.roughness`/`opts.metalness` setzen ihn ausdrücklich. Bis material.K5
    // leitete ein Zweig-Gesetz sie aus den Tags (Eisen nur mit magieleitung ≥ 0,7 metallisch — die Zeile Eisen trägt 0: sie
    // zeichnete als rauer Stein, ebenso Bronze und Stahl).
    _buildPbrNodeMaterial(opts = {}) {
        if (typeof THREE === "undefined") return null;
        if (typeof THREE.MeshStandardNodeMaterial !== "function") return null;
        const zeile = this._stoffOptik(opts.stoff, opts.tags);
        // `opts.holz` (einheit 6): das Holz beim Namen seiner Art und Behandlung — Rauheit und Metall aus dem EINEN Ruf des Kerns
        // (`stoffBild`, `_teilHolz`), nicht aus der Zeile `holz` (Eiche geölt)
        const bild = opts.holz != null ? globalThis.__schmiedeCore.STOFF_GESETZ.stoffBild(opts.holz) : zeile;
        const roughness = bild ? bild.rauheit : 0.7;
        const metalness = bild ? bild.metall : 0;
        let emissiveColor = null;
        let emissiveIntensity = 0;
        let _wieseGrund = null; // der Bestand der Wiese am Boden (`_terrainGeologyAlbedo` → `gruen`), sein Grund liest die Narbe
        let _moosHohl = null; // der Hohlschatten des Moos-Polsters (`_terrainGeologyAlbedo` → `hohl`), die Himmels-Sicht liest ihn
        let _moosHohlGelesen = false; // der Nerv `moosHohlHaelt` fragt, ob `mat.aoNode` ihn las
        let _ringNass = null; // der Wasser-Anteil des Fern-Rings (`opts.wasserVertex`), er trägt seine Spiegelung selbst
        let _moosPolster = null; // die Höhe des Moos-Polsters als Kipp der Normale (`_terrainGeologyAlbedo` → `polster`)
        let _moosPolsterGelesen = false; // der Nerv `moosReliefHaelt` fragt, ob die Normale ihn las
        let _felsRelief = null; // der Körper der Felswand als Höhe (`_terrainGeologyAlbedo` → `felsRelief`, gelaende-core `felsWand`)
        let _krumeRelief = null; // die Krume der offenen Erde als Höhe (`_terrainGeologyAlbedo` → `krumeRelief`, gelaende-core `krumeFlaeche`)
        let _felsReliefGelesen = false; // der Nerv `felsReliefHaelt` fragt, ob die Normale ihn las
        let _ascheDecke = null; // die Asche des Brands auf dem Boden (`aus.asche`): unter ihr ruht das Mikro-Relief
        let _steinBelag = null; // der Belag aus Stein auf dem Boden (`_wegeBodenFarbe` → `aus.stein`): unter ihm gilt das Stein-Gesetz
        let _ackerKipp = null; // der Wölbacker und die Furchen des Pflugs (`_wegeBodenFarbe` → `aus.acker`, flur28): sie kippen die Normale
        let _schneeDecke = null; // das Gewicht des Schnees über dem Belag (`_schneeUeberBelag`): unter ihm ist das Relief der Erde begraben
        const params = {};
        if (opts.color !== undefined) params.color = opts.color;
        if (opts.side !== undefined) params.side = opts.side;
        if (opts.transparent !== undefined) params.transparent = opts.transparent;
        if (opts.opacity !== undefined) params.opacity = opts.opacity;
        if (opts.vertexColors) params.vertexColors = true;
        params.roughness = opts.roughness !== undefined ? +opts.roughness : roughness;
        params.metalness = opts.metalness !== undefined ? +opts.metalness : metalness;
        const mat = new THREE.MeshStandardNodeMaterial(params);
        if (zeile && opts.roughness === undefined && opts.metalness === undefined) {
            if (opts.holz != null) mat.userData.stoffSpec = opts.holz;
            this._stoffOptikMerke(zeile.name, mat);
        }
        // Die Welt-Antenne: derselbe Substance-Response wie im Toon-Pfad (profil-gewichteter Aerial-/Mikro-/
        // Rim-Term POST-lighting); _ensureAtmoUniforms ist idempotent + lazy. Das Emissiv folgt NACH
        // responseProfile (liest `responseProfile.emissiv`).
        this._ensureAtmoUniforms();
        const _SR = AnazhRealm.SUBSTANCE_RESPONSE;
        const isFlatStructure = !opts.vertexColors && opts.color !== undefined;
        const responseProfile = opts.tags
            ? this._substanceResponseProfile(opts.tags)
            : opts.vertexColors === true
              ? _SR.defaults.feld
              : isFlatStructure
                ? _SR.defaults.werk
                : _SR.defaults.frei;
        // Emissiv aus der Glow-Achse `responseProfile.emissiv` (wie Toon, dichte-unabhängig), PBR-Skala 0.4,
        // Farbe = opts.color. NUR der glimmen-Anteil (emissiv − 0.5-Floor) — mit PBR-Skala ließe der Floor
        // jeden Stein glühen.
        const _glimmen = Math.max(0, (Number(responseProfile.emissiv) || 0) - 0.5);
        if (_glimmen > 0.01 && mat.emissive && opts.color !== undefined) {
            emissiveColor = opts.color;
            mat.emissive.setHex(emissiveColor);
            // Per-Variante-Glanz: ein Genom reicht `emissiveBoost` durch; er SKALIERT nur das tag-getragene
            // Glimmen (das SEIN bleibt der magieleitung/wärmeleitung-Tag) — tag-neutral, Affinität unberührt.
            const _boost = Number.isFinite(opts.emissiveBoost) ? Math.max(0, opts.emissiveBoost) : 1;
            // DAS GLIMMEN IN DER EINEN SKALA (licht-eine-skala P8, die EINE Stelle): das volle Glimmen (Achse 1,0) trägt
            // `GLIMMEN_CD_M2` — HYPOTHESE des Koordinators 0,1–1 cd/m² (Biolumineszenz, Leuchtfarbe): bei Tag unsichtbar,
            // nachts ein Schein. Bis hier min(1,5; glimmen · 0,6) Welt-Einheiten: bis 24 000 cd/m², heller als die Flamme.
            emissiveIntensity = ((_glimmen / 0.5) * AnazhRealm.GLIMMEN_CD_M2 * _boost) / __weltLicht.EINHEIT_LX;
            mat.emissiveIntensity = emissiveIntensity;
        }
        if (!opts.transparent && typeof this._applySubstanceResponse === "function") {
            let albedoNode = null;
            let werte = null; // die Werte je Stoff des Werk-Stoffs (der flache Zweig unten)
            let eingabe = null; // seine Eingabe (Tags, Metall) und was sie schon gebaut hat (`_werkStoffGestalt`)
            let gemerkt = null;
            try {
                const _Ta = THREE.TSL;
                if (opts.vertexColors === true) {
                    // PBR-Terrain trägt denselben Geologie-Albedo wie Toon: per-Vertex-Feldfarbe → per-Fragment
                    // Multi-Klassen-Geologie, als Füll-Licht-Albedo UND als colorNode.
                    // der Boden (K51-2): die Stoff-Farbe wandert im Übergangs-Band mit der Lage zur Farbe der gröberen Stufe
                    albedoNode = opts.geomorph ? this._bodenStufenKnoten().farbe : _Ta.attribute("color", "vec3");
                    // DER ACKER DES TAGES IN DER FERNE (S10): der Ring trägt je Ecke das Jahresmittel jeder Zelge und ihren Anteil
                    // (`opts.zelgeVertex`), der Stoff legt den Tag der Welt darüber — Σ Anteil·(heute − Jahresmittel), dieselbe
                    // Farbe, die die Nähe heute malt (`_zelgenTakt`). Bis hier stand die Ferne im Jahresmittel: über der Kante
                    // nah ↔ fern 2,8 L* heller, das Korn der Felder σL 6,3 → 2,6 (Mahy 1994: Schwelle ΔE ≈ 2,3).
                    if (opts.zelgeVertex) {
                        const D = this._fernZelgenUniform().d;
                        const z = opts.zelgeVertex;
                        albedoNode = albedoNode.add(D[0].mul(z.x).add(D[1].mul(z.y)).add(D[2].mul(z.z))).max(0);
                    }
                    // DER SCHNEE LIEGT ÜBER DEM BELAG (schnee7): die Decke als Gewicht — am Chunk das des Boden-Stoffs
                    // (`_bodenStufenKnoten().schnee`), am Fern-Ring der Wert je Ecke (schnee4, `opts.schneeVertex`: Zunge, frei;
                    // `_schneeDecke`, der Ring liegt in Welt-Lage). Er deckt, was die Wege-Karte malt — Rasen, Pfad, Acker, Stein —,
                    // die Geologie liest die gedeckte Farbe (unter Schnee kein Halm der Schattierung, kein Grün der Treiber). Bis
                    // hier mischte er VOR der Wege-Karte: ihr Belag malte über ihn, im Dorf (134 m) lag im Winter grüner Rasen und
                    // graues Kopfstein unter weißen Hügeln (OMEN, schnee7-omen-winter-wiese).
                    let _schneeW = opts.geomorph
                        ? this._bodenStufenKnoten().schnee
                        : opts.schneeVertex
                          ? this._schneeDecke(_Ta, _Ta.positionGeometry.y, opts.schneeVertex.x, opts.schneeVertex.y)
                          : null;
                    _schneeDecke = _schneeW;
                    const _schneeUeberBelag = (c) =>
                        _schneeW ? _Ta.mix(c, _Ta.vec3(...AnazhRealm.BODEN_FARBE.schnee), _schneeW) : c;
                    const _geoZweig =
                        !opts.vertexColorAlbedo &&
                        !opts.pflanzenStoff &&
                        typeof this._terrainGeologyAlbedo === "function";
                    if (!_geoZweig) albedoNode = _schneeUeberBelag(albedoNode);
                    if (opts.vertexColorAlbedo) {
                        // FELS: der Stoff am Vertex (das Fels-Gesetz, gelaende-core `felsNetz`) IST die Albedo; der EINE Substanz-Kern legt
                        // Korn + Kavität + Roughness drauf (instanz-stabil via positionLocal). KEIN Terrain-Geologie-Overlay
                        // (positionWorld schmiert über instanzierte Felsen), KEIN Normal-Flatten (plättet die Krümmung); das
                        // Mikro-Relief (`_mikroRelief`, material.K2) kippt die Normale der Gestalt nur in ihrer Tangential-Ebene.
                        if (typeof this._substanceCharacter === "function") {
                            const _rk = this._substanceCharacter(_Ta, albedoNode, {
                                pos: _Ta.positionLocal,
                                worldPos: _Ta.positionWorld,
                                tags: opts.tags || {},
                                metal: 0,
                                roughBase: _Ta.materialRoughness,
                                // das gesägte Holz des Werks (baukasten-holz K3): die Faser je Ecke (`faser`, der Merge des Baus)
                                faser: opts.faser === true ? _Ta.attribute("faser", "vec3") : null,
                            });
                            albedoNode = _rk.albedo || albedoNode;
                            if (_rk.roughNode) mat.roughnessNode = _rk.roughNode;
                        }
                        mat.colorNode = _Ta.vec4(albedoNode, _Ta.float(1.0));
                        // das gesägte Brett (`faser`) trägt kein Mikro-Relief des Steins: sein Relief ist die Faser des Substanz-Kerns —
                        // bis K4 kippte das Korn der Zeile `stein` die Normale der Kiste, sie las im Schatten fleckig wie Fels
                        if (opts.faser !== true) this._mikroGestalt(_Ta, mat);
                    } else if (!opts.pflanzenStoff && typeof this._terrainGeologyAlbedo === "function") {
                        // Roughness-Variation für den Boden aus DEMSELBEN Substanz-Kern wie die Geologie
                        // (`_terrainGeologyAlbedo` → `_substanceCharacter`), sonst uniform 0.7 = Plastik-Sheen unterm IBL.
                        // Out-Param statt neuem Rückgabe-Typ → die `_terrainGeologyAlbedo`-Tests bleiben unberührt.
                        const _terrRough = {};
                        // DIE WEGE-KARTE (Chunk-Boden, V18.530): der Weg IST die Boden-Farbe des Fragments — die
                        // Vertex-Farbe mischt zur Pfad-Erde (`_wegeBodenFarbe`), und DIESE Farbe liest die Geologie.
                        const _weg = {};
                        // DIE DECKE ENDET AM SCHNITT (relief4): wo ein Edit die Fläche öffnet, trägt der Vertex die Decke 0 (die
                        // negative Mulde, gelaende-core `editAnschnitt`) — dort liegt der Boden des Schnitts, kein Belag der Karte
                        const _bodenVc =
                            opts.wegeKarte === true
                                ? this._wegeBodenFarbe(
                                      _Ta,
                                      albedoNode,
                                      _weg,
                                      opts.geomorph ? this._bodenStufenKnoten().decke : null,
                                      opts.geomorph ? this._bodenStufenKnoten().randDecke : null
                                  )
                                : null;
                        // DER GRUND OHNE SCHNEE (B13a): auf Lava, deren Haut über 0 °C liegt (`aus.warm`, das Byte A des Kerns
                        // `lava`), liegt keine Decke — Edwards et al. 2015 (Nat. Commun. 5:5666): Schnee unter frischer Lava
                        // schmilzt binnen 24 h; dieselbe Wärme nimmt `_offenAm` den Schnee der Tritte
                        if (_weg.warm && _schneeW) _schneeDecke = _schneeW = _schneeW.mul(_Ta.float(1).sub(_weg.warm));
                        // DER NASSE GRUND des Schmelzsaums (B13a, `aus.nass`): das Schmelzwasser dunkelt die Erde neben der Lava auf
                        // ≈ die Hälfte (Idso et al. 1975, J. Appl. Meteor. 14: Albedo nackter Erde trocken 0,30 → nass 0,14)
                        const _grundVc = _weg.nass
                            ? (_bodenVc || albedoNode).mul(_Ta.mix(_Ta.float(1), _Ta.float(0.5), _weg.nass))
                            : _bodenVc || albedoNode;
                        // die Asche des Brands (w28-brand-bild): die Geologie hält auf ihr Rauheit und Farbe ihrer Zeile
                        if (_weg.asche) {
                            _terrRough.asche = _weg.asche;
                            _ascheDecke = _weg.asche.deckung;
                        }
                        // die trockene Erde von Acker und Weg (flur S2): kein Glanz der nassen Niederung auf ihr
                        if (_weg.erde) _terrRough.erde = _weg.erde;
                        if (_weg.kruste) _terrRough.kruste = _weg.kruste;
                        if (_weg.acker) _ackerKipp = _weg.acker.kipp;
                        let _geo = this._terrainGeologyAlbedo(
                            _Ta,
                            _schneeUeberBelag(_grundVc),
                            _Ta.positionWorld,
                            _terrRough,
                            opts.felsImVertex === true
                        );
                        // DER STEIN IST KEIN ERDREICH (w28-stein-kamm): die Geologie legt Korn, Ton-Flecken, Kavität und Schmutz des
                        // Bodens über jede Farbe, die sie liest — auch über das Kopfstein, dessen Steine darunter als graues Rauschen
                        // standen (die Ankunft, Radeon 7f778d44). Unter dem Belag aus Stein steht seine Albedo, wie der Kamm sie
                        // rechnet, bis auf den Teil, den das Korn seiner Zeile dem Erdreich lässt (`korn` 0: keinen); ihre Treiber
                        // (Grün, Feuchte, Rauheit) liest die Geologie weiter am Stein, darum mischt er davor UND danach.
                        if (_weg.stein) {
                            const S = _weg.stein;
                            _steinBelag = {
                                kipp: S.kipp,
                                deckung: S.deckung,
                                stein: S.korn > 0 ? S.deckung.mul(1 - S.korn) : S.deckung,
                            };
                            // der Stein unter dem Schnee: sein Belag trägt nur, was die Decke frei lässt
                            if (_schneeW) _steinBelag.stein = _steinBelag.stein.mul(_Ta.float(1).sub(_schneeW));
                            _geo = _Ta.mix(_geo, S.farbe, _steinBelag.stein);
                        }
                        {
                            // DAS KRONENDACH (0910-8, K16 — EINE Quelle): wo kein echter Wald zeichnet, trägt der Boden mit Wege-Karte
                            // das Kronendach im Jahr nach der Deckung (`_fernKroneNahMisch`) — der Chunk-Boden UND der Fern-Ring,
                            // derselbe Stoff; der Ring reicht seine Ecken-Krone samt ihrem Jahr (`opts.kroneVertex`,
                            // `opts.jahrVertex`) für den Ort jenseits der Karte.
                            let _alb =
                                opts.wegeKarte === true
                                    ? this._fernKroneNahMisch(
                                          _Ta,
                                          _geo,
                                          opts.kroneVertex || null,
                                          opts.jahrVertex || null
                                      )
                                    : _geo;
                            // DAS WASSER DES RINGS (K16, die Naht des Wassers): der Anteil des Wassers (`opts.wasserVertex`,
                            // aNass) ist kein Boden — er wirft zurück, was der Wasser-Stoff zurückwirft (`_wasserBlick`: der
                            // Körper R∞ im Licht des Orts, der Himmel × Fresnel, der Glanz; dieselben Uniforms), der Boden
                            // trägt den Rest. Bis K16 mischte der Ring ein Fern-Blau in die Boden-Farbe (Luma 4,8× zu hell).
                            if (opts.wasserVertex) {
                                // im Fern-Fenster die Fluss-Karte je Fragment, jenseits der Kasten-Anteil des Punkts
                                const _fk = this._flussKarteNode(_Ta);
                                const _nass = _Ta.mix(opts.wasserVertex, _fk.wert, _fk.imFenster).clamp(0.0, 1.0);
                                _alb = _alb.mul(_Ta.float(1.0).sub(_nass));
                                mat.emissiveNode = this._fernWasserBlickNode(_Ta).mul(_nass);
                                _ringNass = _nass;
                            }
                            // DIE GLUT DER LAVA (stoffe.K3-2, `_lavaGlutNode`): wo ihre Decke liegt, leuchtet der Boden
                            if (_weg.glut)
                                mat.emissiveNode = mat.emissiveNode ? mat.emissiveNode.add(_weg.glut) : _weg.glut;
                            albedoNode = _alb;
                            mat.colorNode = _Ta.vec4(_alb, 1.0);
                            if (_terrRough.node) mat.roughnessNode = _terrRough.node;
                            _wieseGrund = _terrRough.gruen || null;
                            _moosHohl = _terrRough.hohl || null;
                            _moosPolster = _terrRough.polster || null;
                            _felsRelief = _terrRough.felsRelief || null;
                            _krumeRelief = _terrRough.krumeRelief || null;
                        }
                    } else if (opts.pflanzenStoff) {
                        // Vegetation (Rinde + Laub) trägt die Per-Vertex-Albedo EXPLIZIT als colorNode (VOR der Response) —
                        // sonst fällt sie aus `_T.output` und die Krone wäscht zur reinen Licht-Farbe.
                        let _alpha = _Ta.float(1.0);
                        if (opts.impostorAtlas) {
                            // DIE KARTE (der EINE Karten-Atlas, `_impostorAtlas`): der ferne LOD2-Baum ist EIN camera-facing
                            // Quad, das die ZWEI angrenzenden Peilungs-Ansichten SEINER Atlas-Schicht (aKarte.x) sampelt (Blend
                            // über fract) und die Instanz-Rotation respektiert. Instanz-Dekodierung ohne Instanz-Matrix: die
                            // Geometrie-Normale ist ein PROBE (1,0,0) → normalLocal = (cos r, 0, −sin r)/s. Schicht, Rahmen
                            // (Halbbreite, Höhe — template-lokal) und der Sichthöhen-Stempel (die Höhe der L1 × Instanz-Skala,
                            // negativ = verdeckt) reisen je Instanz in EINEM vec4 (aKarte): EIN Programm für jede Karte jeder
                            // Art, fünf Vertex-Puffer (position · normal · uv · aKarte · instanceColor). Normal-Atlas (rg) →
                            // mat.normalNode (VIEW-space) an die EINE PBR-Lichtung.
                            try {
                                // der Name des Stoffs ist das Label seiner Pipeline (`renderPipeline_<name>_<id>`): eine Absage
                                // ihres Baus steht in der GPU-Wache als KARTE beim Namen (baum2: bis hier „MeshStandardNodeMaterial_244“
                                // unter allen Stoffen — die Karte fehlte an jedem Gerät, ohne dass ihr Name fiel)
                                mat.name = "karte";
                                const _at = this._impostorAtlas();
                                if (!this._impostorAtlasTexturen(_at))
                                    throw this._stoffBruch("die Karte: der Karten-Atlas fehlt beim Bau ihres Stoffs");
                                {
                                    if (!_at.mapNode) {
                                        _at.mapNode = _Ta.texture(_at.map);
                                        _at.nmapNode = _Ta.texture(_at.nmap);
                                        _at.lmapNode = _Ta.texture(_at.lmap);
                                        // die Tiefe je Texel: mit BC eine eigene Schicht, rgba8 trägt sie in der Normale
                                        _at.tmapNode = _at.tmap ? _Ta.texture(_at.tmap) : null;
                                    }
                                    const _V = _Ta.float(_at.V); // die Peilungen je Ring
                                    // DIE HEBUNGS-RINGE (lod.K3): die Tafel der Schicht (phyto-core `karteRinge`, aufsteigend) — je
                                    // Ring Hebung, Teiler und erste Zeile; die Schicht misst cw × _Hs Texel
                                    const _rg = _at.ringe.ringe;
                                    const _Hs = _at.masse.h;
                                    const _alg = AnazhRealm._windTsl(_Ta); // die Algebra der Gesetze (`karteRingHalbe`)
                                    const _uvRoh = _Ta.attribute("uv", "vec2"); // die Ecke im Gitter (`_uv` unten: wo sie steht)
                                    // (Schicht, Halbbreite, Höhe, ±Sichthöhe)
                                    const _karte = AnazhRealm._senkenKnoten().attribut("aKarte", "vec4");
                                    const _rahmen = _karte.yz;
                                    // die Schicht: ein interpolierter Instanz-Wert kann 2,9999 lesen — gerundet, nie gekappt
                                    const _voll = _Ta.floor(_karte.x.add(_Ta.float(0.5)));
                                    // DIE ZWEI SCHICHTEN DES JAHRS (schnee8, stoff-karte `_karteJahrGelegt`): die Zelle trägt voll und
                                    // kahl (die Reihen `karteVoll`, `karteKahl` am Index ihres Stempels `_voll`); jeder Baum wählt über
                                    // sein Rauschen am Ursprung (IGN, Jimenez 2014) gegen die Präsenz seiner Art (w der Reihe des Jahrs)
                                    // — der Wald wird im Herbst Baum um Baum kahl, ein Sprung des Jahrs steht im ersten Bild, keine
                                    // Karte backt neu
                                    const _mitteJ = this._instanzMitteNode(_Ta);
                                    const _rauschJ = _Ta.fract(
                                        _Ta
                                            .fract(_Ta.dot(_Ta.floor(_mitteJ), _Ta.vec2(0.06711056, 0.00583715)))
                                            .mul(_Ta.float(52.9829189))
                                    );
                                    this._karteNadel(_Ta); // die Reihen entstehen zusammen (Nadel, Jahr, Kahl)
                                    // DIE SCHICHT IST EINE GANZE ZAHL (baum2): jede Probe des Atlas liest sie als `array_index`, und
                                    // WGSL nimmt dort nur i32/u32. Die Wahl des Jahrs (`select`) wird ein Var vom Typ ihrer Zweige, und
                                    // r184 reicht ihn ab dem zweiten Leser OHNE Wandlung (ConditionalNode `generate`: `if (nodeProperty
                                    // !== undefined) return nodeProperty`, vendor/three.webgpu.min.js) — als f32 trug nur die ERSTE
                                    // Probe `i32(nodeVar)`, das Programm der Karte übersetzte an keinem Gerät (OMEN: WGSL 599:14 „no
                                    // matching call to textureSampleLevel“, 8 von 8 Karten-Pipelines ohne GPU-Pipeline), keine Karte
                                    // zeichnete, jeder Baum im Band stand nur mit dem Anteil seiner L1 im Bild (die Eiche am Markt
                                    // 22 %). Die Zweige sind ganze Zahlen: der Var IST i32, jeder Leser nimmt ihn, wie er steht.
                                    const _schicht = _Ta.select(
                                        _rauschJ.greaterThanEqual(this._karteJahrFarbe(_Ta).element(_voll.toInt()).w),
                                        this._impostorAtlas().kahlU.element(_voll.toInt()).toInt(),
                                        this._impostorAtlas().vollU.element(_voll.toInt()).toInt()
                                    );
                                    // ── Instanz-Dekodierung (die Instanz-Matrix, `_instanzMatrixNode`) ──
                                    // r184 setzt den positionNode VOR die Instanzierung (WGSL der Karte gelesen, K20 13.10.): dort
                                    // lasen positionLocal und der Normal-Probe den VORLAGEN-Raum (Skala 1, Drehung 0), die Matrix
                                    // drehte das Quad danach mit der Instanz — jede Karte stand als feste Tafel in der Drehung ihres
                                    // Baums, von der Seite ein Strich. Spalte 0 = s·(cos r, 0, −sin r), Spalte 3 = der Anker.
                                    // Jede gezeichnete Instanz lebt: die Gruppe ist dicht, count = lebende Instanzen (`_archGroupFree`
                                    // verdichtet) — die Null-3×3 eines freien Slots erreicht den Shader nie.
                                    const _naht = this._weltNaht(_Ta);
                                    const _m0 = _naht.spalte(0);
                                    const _sV = _naht.skala; // die Instanz-Skala im Vertex-Takt
                                    const _sInst = _Ta.varying(_sV, "vKarteSkala");
                                    // DIE PEILUNG OHNE VORZEICHEN-NULL (S2b, gate:foundry-impostor C auf swiftshader): eine Instanz
                                    // ohne Drehung trägt Spalte 0 = (1, 0, +0), negiert −0 — swiftshader liest am Vorzeichen-Bit
                                    // atan2(−0, 1) = π, die Karte zeigte ihre Rückseite (gespiegelt). Jede Peilung der Karte geht
                                    // darum durch EINEN Leser, der die Null als +0 reicht.
                                    const _peil = (y, x) => _Ta.atan(_Ta.select(y.equal(0.0), _Ta.float(0.0), y), x);
                                    const _aRot = _Ta.varying(_peil(_m0.z.negate(), _m0.x), "vKarteDreh");
                                    // ── DIE HEBUNG DES AUGES (lod.K3, Vertex): φ über der Mitte der Karte (Anker + halbe Rahmen-Höhe ×
                                    //    Instanz-Skala, die EINE Naht `_weltNaht`) — je Instanz fest; der Vertex kippt die Karte zum
                                    //    Auge, das Fragment wählt mit ihr den Ring. ──
                                    const _hHv = _rahmen.y.mul(0.5);
                                    const _phiV = _Ta.atan(
                                        _Ta.cameraPosition.y.sub(_naht.anker.y).sub(_hHv.mul(_sV)),
                                        _Ta.cameraPosition.xz.sub(_naht.anker.xz).length().max(1e-4)
                                    );
                                    const _phiF = _Ta.varying(_phiV, "vKarteHebung");
                                    // ── DAS GITTER IM BILD (heil-laub-tiefe, `KARTE_GITTER`): ab der Bild-Höhe px[1] steht das Gitter der
                                    //    Karte (die Tiefe ihrer Gestalt an seinen Ecken, `vertexNode` unten); unter px[0] fallen seine
                                    //    inneren Ecken auf die Ecken des Quads (jede innere Zelle entartet, es zeichnen die zwei Dreiecke
                                    //    der Karte, eben wie bis w4-laub-karte) — dazwischen gleiten sie stetig (CDLOD-Art, wie der Boden
                                    //    K51) und die Tiefe wächst mit. Die Ecke trägt ihre gleitende Lage als uv, das Fragment liest
                                    //    dieselbe: Bild und Atlas bleiben in jeder Lage des Gitters. Die Bild-Höhe misst der Pixel der
                                    //    Szene (die Halbhöhe der gekippten Karte über ihrem Abstand, Projektion × Höhe der Szene). ──
                                    const _gK = AnazhRealm.KARTE_GITTER;
                                    const _hPhiV = globalThis.__phytoCore.karteRingHalbe(_alg, _hHv, _rahmen.x, _phiV);
                                    const _bildH = _hPhiV
                                        .mul(_sV)
                                        .mul(_Ta.cameraProjectionMatrix.element(1).y.mul(_Ta.screenSize.y))
                                        .div(
                                            _Ta.cameraPosition
                                                .sub(_naht.anker)
                                                .sub(_Ta.vec3(0.0, _hHv.mul(_sV), 0.0))
                                                .length()
                                                .max(1e-3)
                                        );
                                    const _morph = _bildH
                                        .sub(_gK.px[0])
                                        .div(_gK.px[1] - _gK.px[0])
                                        .clamp(0.0, 1.0);
                                    const _fang = (n) => (Math.floor(n / 2) + 0.5) / n; // die Schwelle, an der die Ecke fällt
                                    const _uvV = _Ta.mix(
                                        _Ta.vec2(
                                            _Ta.step(_fang(_gK.zellen[0]), _uvRoh.x),
                                            _Ta.step(_fang(_gK.zellen[1]), _uvRoh.y)
                                        ),
                                        _uvRoh,
                                        _morph
                                    );
                                    const _uv = _Ta.varying(_uvV, "vKarteUv"); // das Fragment: die Ecke, wo sie steht
                                    // das Gewicht der Tiefe im Fragment (dasselbe, mit dem das Gitter steht) und der Abstand des Auges von der Mitte
                                    // der Karte in Metern der Vorlage — je Instanz fest (`_relief` unten)
                                    const _nahF = _Ta.varying(
                                        _Ta.vec2(
                                            _morph,
                                            _Ta.cameraPosition
                                                .sub(_naht.anker)
                                                .sub(_Ta.vec3(0.0, _hHv.mul(_sV), 0.0))
                                                .length()
                                                .div(_sV.max(1e-4))
                                        ),
                                        "vKarteNah"
                                    );
                                    const _morphF = _nahF.x,
                                        _augeD = _nahF.y;
                                    const _ecke = _uv.x.mul(_Ta.float(2.0)).sub(_Ta.float(1.0)); // die Ecke ±1
                                    // ── exakte Anker-Peilung im Fragment: posW = Anker + right·k + Hub der gekippten Karte entlang
                                    //    look (right ⟂ look) ⇒ ang(look) = atan2(−h) + atan2(k, d'), d' = √(|h|²−k²) — kein
                                    //    Varying-Emissions-Risiko, exakt; d' trägt den Hub (`_dAchse` zieht ihn ab). ──
                                    const _k = _ecke.mul(_rahmen.x).mul(_sInst);
                                    const _hx = _Ta.positionWorld.x.sub(_Ta.cameraPosition.x);
                                    const _hz = _Ta.positionWorld.z.sub(_Ta.cameraPosition.z);
                                    const _hl2 = _hx.mul(_hx).add(_hz.mul(_hz));
                                    const _dA = _Ta.sqrt(_hl2.sub(_k.mul(_k)).max(_Ta.float(1e-4)));
                                    const _ang = _peil(_hx.negate(), _hz.negate()).add(_peil(_k, _dA));
                                    // ── View-Wahl + Blend (Vorlage: vView=fract((ang−aRot)/2π)); Studio-Layout: die Ansichten
                                    //    VERTIKAL gestapelt, Zeile 0 = Unterkante der Ansicht 0 (readPixels bottom-up) ──
                                    const _vView = _Ta.fract(
                                        _ang.sub(_aRot).div(_Ta.float(6.283185307179586)).add(_Ta.float(2.0))
                                    );
                                    const _fV = _vView.mul(_V);
                                    const _v0 = _Ta.floor(_fV);
                                    const _fb = _Ta.fract(_fV);
                                    const _v1 = _Ta.mod(_v0.add(_Ta.float(1.0)), _V);
                                    // ── DIE ZWEI RINGE DER HEBUNG (lod.K3; wetter 7, erleben.bild.ferne): φ steht im Bruch-Index rF der
                                    //    Ringe (stückweise linear über ihre Hebungen, außerhalb geklemmt); das Fragment liest BEIDE Ringe um
                                    //    φ und mischt sie vormultipliziert mit dem Gewicht w = rF − ⌊rF⌋ — wie die zwei Peilungen (`_samp`)
                                    //    und wie die Ecken des Gitters (`_wAugeV`) —, EIN Schnitt an der Codec-Schwelle über der Mischung.
                                    //    Bis hier las je Pixel EIN Ring ⌊rF + Rauschen⌋ (`_ditherIGN`), und die zeitliche Auflösung
                                    //    mittelte ihn: wo die zwei Ringe verschiedene Umrisse tragen (−20° sieht die Krone von unten), stand
                                    //    die Krone mit Teil-Deckung w bzw. 1 − w, und der Himmel schien durch — der helle, gerasterte Saum
                                    //    um jede Laub-Karte (Radeon am Dorf: Saum-Pixel 107/114/112 zwischen Krone 19/48/11 und Himmel
                                    //    153/164/175, ≈ 40 % Deckung). Die Albedo der Schicht trägt keinen: Rand-Texel heller als 1,5 × den
                                    //    Median der Krone 0,00–0,02 % (eiche, erle). Gemessen an den gebackenen Schichten
                                    //    der Welt (Radeon, eiche · buche · birke · erle, φ −7°/−3°/10°): Teil-Deckung 40–59 % der Krone → 0.
                                    //    Verfahren: Brucks, Octahedral Impostors (2018) — die Ansichten gewichtet gemischt, die gemischte
                                    //    Deckung geschnitten (drei Abtastungen je Pixel; die stochastische Ein-Abtastung über TAA hat „its
                                    //    own issues", arycama 2024). Hebung, Teiler und erste Zeile je Ring liest EINE Tafel
                                    //    (`_at.ringTafel`, aus `karteRinge`). ──
                                    const _eR = _rg.map((r) => (r.hebung * Math.PI) / 180);
                                    let _rF = _Ta.float(0.0);
                                    for (let i = 0; i + 1 < _rg.length; i++)
                                        _rF = _rF.add(
                                            _phiF
                                                .sub(_eR[i])
                                                .div(_eR[i + 1] - _eR[i])
                                                .clamp(0.0, 1.0)
                                        );
                                    // der feste Name (Lehre 23, w4-b-knoten): ohne ihn trägt das WGSL `NodeBuffer_<Knoten-id>`
                                    if (!_at.ringTafel)
                                        _at.ringTafel = _Ta
                                            .uniformArray(
                                                _rg.map((r, i) => new THREE.Vector4(_eR[i], r.teiler, r.y, 0)),
                                                "vec4"
                                            )
                                            .setName("karteRingTafel");
                                    // die zwei Ringe um φ und das Gewicht des oberen (am obersten Ring beide derselbe, w = 0)
                                    const _i0 = _rF.floor().min(_rg.length - 1);
                                    const _i1 = _i0.add(1.0).min(_rg.length - 1);
                                    const _wR = _rF.sub(_i0).clamp(0.0, 1.0);
                                    // DER EINE LESER DER TIEFE JE TEXEL (phyto-core `karteTiefe`; die Ecken des Gitters unten, `_relief` im
                                    // Fragment): die Ansicht a des Rings R (Zeile der Ring-Tafel: Hebung, Teiler, erste Zeile) an der Stelle (u, v)
                                    // ihrer Zelle (v = 0 ihr Fuß) auf der Mip-Stufe `stufe` — BC die Schicht `tmap`, rgba8 der vierte Kanal der
                                    // Normale (vormultipliziert mit der Deckung in z); die Probe bleibt einen halben Texel der Stufe in IHRER
                                    // Ansicht (die Nachbar-Ansicht liegt Kante an Kante). Rückgabe: w in Metern der Vorlage vor der Mitte des Rahmens.
                                    const _ntT = _at.fmt === "rgba8" ? 1 : _at.nt; // die Tiefe liegt im Maß der Normale
                                    const _tiefeAn = (R, a, u, v, stufe) => {
                                        const tR = R.y;
                                        const bw = _Ta.float(_at.cw).div(tR),
                                            bh = _Ta.float(_at.ch).div(tR);
                                        const texel = _Ta.exp2(stufe).mul(_ntT);
                                        const hu = texel.mul(0.5).div(bw).min(0.5),
                                            hv = texel.mul(0.5).div(bh).min(0.5);
                                        const uvT = _Ta.vec2(
                                            _Ta
                                                .mod(a, tR)
                                                .mul(bw)
                                                .add(u.clamp(hu, _Ta.float(1.0).sub(hu)).mul(bw))
                                                .div(_at.cw),
                                            R.z
                                                .add(_Ta.floor(a.div(tR)).mul(bh))
                                                .add(
                                                    _Ta
                                                        .float(1.0)
                                                        .sub(v.clamp(hv, _Ta.float(1.0).sub(hv)))
                                                        .mul(bh)
                                                )
                                                .div(_Hs)
                                        );
                                        let t;
                                        if (_at.fmt !== "rgba8")
                                            t = _at.tmapNode.sample(uvT).depth(_schicht).level(stufe).r;
                                        else {
                                            const n = _at.nmapNode.sample(uvT).depth(_schicht).level(stufe);
                                            t = _Ta.select(
                                                n.z.greaterThan(0.01),
                                                _Ta.float(1.0).sub(_Ta.float(1.0).sub(n.w).div(n.z.max(1e-3))),
                                                _Ta.float(0.5)
                                            );
                                        }
                                        return globalThis.__phytoCore.karteTiefeVersatz(_alg, t, _rahmen.x, _hHv);
                                    };
                                    const _dreh = (2 * Math.PI) / _at.V;
                                    // DER LESER EINES RINGS (die Zeile `_ring` der Ring-Tafel): seine zwei Peilungen am Treffer ihres
                                    // Reliefs, vormultipliziert gemischt (`samp`), dazu Hebung, Zellen und Gradienten für Normale und Licht
                                    const _ringLese = (_ring) => {
                                        const _eW = _ring.x;
                                        const _tW = _ring.y;
                                        const _bw = _Ta.float(_at.cw).div(_tW),
                                            _bh = _Ta.float(_at.ch).div(_tW); // die Zelle des Rings in Texeln
                                        // ── DIE GEKIPPTE KARTE IM RING: ein Punkt b der Karte (Höhe ±_hPhi um ihre Mitte) liegt im Bild des
                                        //    Rings e bei b / cos(φ − e) — der Strahl des Auges durch die Ebene des Rings; die halbe
                                        //    Bild-Höhe ist die des Rahmen-Zylinders (`karteRingHalbe`, dieselbe Formel liest die Bühne).
                                        //    Außerhalb seines Bilds ist der Ring leer. ──
                                        const _hPhi = globalThis.__phytoCore.karteRingHalbe(
                                            _alg,
                                            _hHv,
                                            _rahmen.x,
                                            _phiF
                                        );
                                        const _hE = globalThis.__phytoCore.karteRingHalbe(_alg, _hHv, _rahmen.x, _eW);
                                        const _mR = _hPhi.div(_hE.mul(_Ta.cos(_phiF.sub(_eW)).max(1e-3))); // dv / d(uv.y)
                                        const _vC = _uv.y.mul(2.0).sub(1.0).mul(_mR).mul(0.5).add(0.5);
                                        // Die Ansichten liegen Kante an Kante: die Unterkante (Stammfuß) der Ansicht v+1 grenzt an die
                                        // Oberkante der Ansicht v, im Ring in ¼ der Zellfläche auch die rechte Kante an die linke. Die
                                        // Klemme hält den Filter in SEINER Ansicht: einen halben Texel der gröberen gemischten Stufe
                                        // Abstand (≈ 1 fwidth der Ansichts-Höhe), vergrößert mindestens einen halben Texel der Stufe 0 (ein
                                        // fwidth ist dort kleiner als der bilineare Fußabdruck).
                                        const _halb = _Ta
                                            .max(_Ta.fwidth(_uv.y).mul(_mR), _Ta.float(0.5).div(_bh))
                                            .clamp(0.0, 0.25);
                                        const _halbU = _Ta
                                            .max(_Ta.fwidth(_uv.x), _Ta.float(0.5).div(_bw))
                                            .clamp(0.0, 0.25);
                                        // ── DIE TIEFEN-PARALLAXE DER KARTE (w27-lod-baum, lod.K5; `KARTE_RELIEF`): jede Ansicht ist das Bild ihrer
                                        //    Gestalt aus IHRER Peilung und Hebung, waagrecht gebacken (orthografisch). Bis hier las das Fragment
                                        //    beide Ansichten an derselben Stelle des Quads — ein Punkt der Gestalt, der w vor der Achse steht, stand
                                        //    damit um w · sin δ neben seinem Ort (δ bis 22,5° zur Peilung, bis 20° zur Hebung des Rings) und, weil
                                        //    die Bühne ohne Fluchtpunkt backt, um k · w / d neben dem Bild des Auges im Abstand d. Station lod.K5#1
                                        //    (Radeon und GTX, main da0e790f): die Weide am Wechsel 26 m trägt 5,16 px Kanten-Versatz zur L0; das
                                        //    CPU-Modell der Station nennt die Teile (Weide 5,5 px: orthografisch genau aus der Blickrichtung 5,2,
                                        //    mit Fluchtpunkt 2,0; Eiche 3,4: 1,7 und 0,95). Jetzt liest das Fragment jede Ansicht dort, wo der Strahl
                                        //    des Auges durch seinen Punkt der Karte ihr Relief trifft: im Rahmen der Ansicht (rechts, oben, zum
                                        //    Bäcker; δ = Peilung des Auges − ihre, φ die Hebung des Auges, e die des Rings) steht das Auge bei
                                        //    D · (cos φ sin δ, sin φ cos e − cos φ sin e cos δ, sin φ sin e + cos φ cos e cos δ), der Punkt (k, b) der
                                        //    gekippten Karte bei (k cos δ − b sin φ sin δ, k sin e sin δ + b (cos φ cos e + sin φ sin e cos δ),
                                        //    b (cos φ sin e − sin φ cos e cos δ) − k cos e sin δ); der Strahl trifft die Tiefe w der Ansicht bei
                                        //    t = (w − Auge.w) / (Punkt.w − Auge.w). Der Festpunkt beginnt `start` Rahmen-Halbbreiten vor der
                                        //    Ebene der Ansicht (die halbe Krone: von dort findet er Hülle und Stamm) und liest `gaenge`-mal die
                                        //    Tiefe je Texel (`_tiefeAn`, dieselbe Schicht wie die Ecken des Gitters); steht er danach nicht (der
                                        //    letzte Gang rückt um mehr als `halt`), trifft der Strahl nichts. Mit dem Gewicht des Gitters
                                        //    (`_morph`): die ferne Karte steht eben und liest wie bis hier (ihr Versatz liegt unter dem Bildpunkt). Verfahren: tiefen-korrigierte Impostoren (Brucks,
                                        //    Octahedral Impostors, 2018; Policarpo/Oliveira, Relief Impostors, 2006). ──
                                        const _RL = AnazhRealm.KARTE_RELIEF;
                                        const _yW = _ring.z;
                                        const _kK = _uv.x.mul(2.0).sub(1.0).mul(_rahmen.x);
                                        const _bK = _uv.y.mul(2.0).sub(1.0).mul(_hPhi);
                                        const _cPf = _Ta.cos(_phiF),
                                            _sPf = _Ta.sin(_phiF),
                                            _cEf = _Ta.cos(_eW),
                                            _sEf = _Ta.sin(_eW);
                                        const _reliefStufe = _Ta.float(Math.max(0, Math.log2(_RL.texel / _ntT)));
                                        const _relief = (a, delta) => {
                                            const sD = _Ta.sin(delta),
                                                cD = _Ta.cos(delta);
                                            const aU = _augeD.mul(_cPf).mul(sD),
                                                aV = _augeD.mul(_sPf.mul(_cEf).sub(_cPf.mul(_sEf).mul(cD))),
                                                aW = _augeD.mul(_sPf.mul(_sEf).add(_cPf.mul(_cEf).mul(cD)));
                                            const qU = _kK.mul(cD).sub(_bK.mul(_sPf).mul(sD)),
                                                qV = _kK
                                                    .mul(_sEf)
                                                    .mul(sD)
                                                    .add(_bK.mul(_cPf.mul(_cEf).add(_sPf.mul(_sEf).mul(cD)))),
                                                qW = _bK
                                                    .mul(_cPf.mul(_sEf).sub(_sPf.mul(_cEf).mul(cD)))
                                                    .sub(_kK.mul(_cEf).mul(sD));
                                            // das Auge steht vor der Ebene der Ansicht (die zwei nächsten Peilungen, der Ring seiner Hebung)
                                            const nen = qW.sub(aW).min(-1e-3);
                                            let u = _uv.x,
                                                v = _vC;
                                            let w = _rahmen.x.mul(_RL.start),
                                                wVor = w;
                                            for (let i = 0; _RL.gaenge > 0 && i <= _RL.gaenge; i++) {
                                                const t = w.sub(aW).div(nen);
                                                u = aU
                                                    .add(t.mul(qU.sub(aU)))
                                                    .div(_rahmen.x)
                                                    .mul(0.5)
                                                    .add(0.5);
                                                v = aV
                                                    .add(t.mul(qV.sub(aV)))
                                                    .div(_hE)
                                                    .mul(0.5)
                                                    .add(0.5);
                                                if (i < _RL.gaenge)
                                                    [wVor, w] = [w, _tiefeAn(_ring, a, u, v, _reliefStufe)];
                                            }
                                            // DAS RELIEF KOSTET NUR IM GITTER (A163; Brucks 2018: der Versatz der fernen Karte liegt unter dem
                                            // Bildpunkt): wo `_morph` 0 ist, liest kein Gang die Tiefe — 2 Ringe × 2 Ansichten × `gaenge`
                                            // Lesungen fallen aus dem unbedingten Fluss; gemischt wird außen, die geteilten Knoten rechnen vor.
                                            if (_RL.gaenge > 0) {
                                                const rel = AnazhRealm._zweig4TSL(_Ta)(
                                                    _Ta.vec4(u, v, w, wVor),
                                                    _morphF,
                                                    _Ta.vec4(a, delta, _vC, _augeD)
                                                );
                                                [u, v, w, wVor] = [rel.x, rel.y, rel.z, rel.w];
                                            }
                                            u = _Ta.mix(_uv.x, u, _morphF);
                                            v = _Ta.mix(_vC, v, _morphF);
                                            // außerhalb des Bilds ihrer Ansicht ist die Karte leer — und dort, wo der Festpunkt nicht steht (der letzte
                                            // Gang rückt die Tiefe um mehr als `halt`: der Strahl pendelt zwischen einem Körper und der Leere daneben,
                                            // er trifft nichts; an derselben Stelle des Quads gelesen stünde dort das Doppelbild der Ansicht)
                                            const steht = _Ta.step(w.sub(wVor).abs(), _rahmen.x.mul(_RL.halt));
                                            const drin = _Ta
                                                .step(0.0, u)
                                                .mul(_Ta.step(u, 1.0))
                                                .mul(_Ta.step(0.0, v))
                                                .mul(_Ta.step(v, 1.0))
                                                .mul(
                                                    _RL.gaenge > 0
                                                        ? _Ta.mix(_Ta.float(1.0), steht, _morphF)
                                                        : _Ta.float(1.0)
                                                );
                                            return { u, v, drin };
                                        };
                                        // Die Schicht liegt, wie der Welt-Renderer sie zeichnet (S2): die Zeile 0 oben (die Ansicht im
                                        // Ring von oben, ihr Wipfel zuerst) — die Zellen-Höhe läuft gespiegelt. Die Zelle der Peilung a:
                                        // τ Ansichten je Zeile ab der ersten Zeile des Rings (phyto-core `karteRinge`), gelesen am Treffer
                                        // ihrer Ansicht (`_relief`: u, v ∈ 0..1, v = 0 ihr Fuß).
                                        const _zelle = (a, delta) => {
                                            const tr = _relief(a, delta);
                                            const x0 = _Ta.mod(a, _tW).mul(_bw);
                                            const y0 = _yW.add(_Ta.floor(a.div(_tW)).mul(_bh));
                                            // die Klemme der Spalte nur im geteilten Ring (dort grenzt die rechte Kante an die linke) — als Rechnung,
                                            // nie als Zweig: r184 baut einen Knoten, wo er ZUERST gelesen wird (Lehre 26), der Treffer des Reliefs
                                            // stünde sonst nur im Zweig des geteilten Rings (GTX 1050 und swiftshader, gate:foundry-impostor: der
                                            // waagrechte Ring zeichnete 0 Pixel)
                                            const rand = _halbU.mul(_Ta.step(1.5, _tW));
                                            const u = tr.u.clamp(rand, _Ta.float(1.0).sub(rand));
                                            const vZ = _Ta.float(1.0).sub(tr.v.clamp(_halb, _Ta.float(1.0).sub(_halb)));
                                            const uv = _Ta.vec2(
                                                x0.add(u.mul(_bw)).div(_at.cw),
                                                y0.add(vZ.mul(_bh)).div(_Hs)
                                            );
                                            return { x0, y0, uv, u, vZ, drin: tr.drin };
                                        };
                                        // DER STAMM-STRICH (Echt-GPU 05.10., Höhen-Sonde): die Anker-Peilung ist für das ganze Quad
                                        // dieselbe; steht sie GENAU auf einer Ansichts-Grenze, kippt ihr Rundungs-Rauschen einzelne Pixel
                                        // auf die Nachbar-Ansicht (v0 springt um 1 bzw. 7). Die Hardware-Ableitung des 2×2-Blocks las den
                                        // Sprung als Gradienten über die halbe Textur, griff die gröbste Stufe, und deren Filter zog den
                                        // Stammfuß der Nachbar-Ansicht als senkrechten Strich über die Krone (30–40 px über der L1-Spitze,
                                        // jede Peilung auf einer Ansicht). Die Gradienten kommen aus der STETIGEN Koordinate (die
                                        // Quad-Koordinate ohne Sprung, auf die Zelle des Rings skaliert) — alle vier Stichproben, Albedo
                                        // und Normale (gate:foundry-impostor D).
                                        const _skZ = _Ta.vec2(_bw.div(_at.cw), _mR.mul(_bh).div(_Hs).negate());
                                        const _gX = _uv.dFdx().mul(_skZ);
                                        const _gY = _uv.dFdy().mul(_skZ);
                                        const _probeA = (tex, uv) =>
                                            tex
                                                .sample(this._laubVersatz(_Ta, uv, _gX, _gY))
                                                .depth(_schicht)
                                                .grad(_gX, _gY);
                                        // Die Tiefe des Bilds (frag_depth) schreibt das Fragment nicht (heil-laub-tiefe): sie steht an den Ecken
                                        // des Gitters (`vertexNode`, unten). Das Fragment liest jede Ansicht am Treffer IHRES Reliefs (`_relief`
                                        // oben, jede aus ihrer eigenen Tiefen-Schicht): die Probe der Welle w4-laub-karte verschob beide
                                        // Ansichten mit EINER Schicht in EINEM Schritt und fand sie im Schatten der jeweils anderen (eine Kugel
                                        // 3,4 m neben der Achse: IoU 0,446 statt 0,582 ohne sie).
                                        const _zA = _zelle(_v0, _fb.mul(_dreh)),
                                            _zB = _zelle(_v1, _fb.sub(1.0).mul(_dreh));
                                        // DIE VERGRÖSSERTE KARTE (K20, 12.10.): steht ein Texel der Stufe 0 auf mehr als einem Pixel, liest
                                        // die Karte ihre Zelle KUBISCH (B-Spline, vier bilineare Abgriffe in der eigenen Ansicht) statt
                                        // bilinear. Die Stufe 0 ist binär (Karten-Gesetz, BC1): bilinear gelesen schnitt der alphaTest
                                        // jede Krone in Texel-Treppen — Blöcke von 3–10 px mit rechteckigen Löchern zwischen 30 und 60 m
                                        // (Werkbank, Radeon: Texel bis 3,3 px). Die geglättete Deckung trägt die Kante zwischen den
                                        // Texeln; unter einem Pixel je Texel bleibt die deckungstreue Mip-Wahl allein (Gewicht `_kubW`).
                                        const _gpX = _Ta.vec2(_gX.x.mul(_at.cw), _gX.y.mul(_Hs)).length();
                                        const _gpY = _Ta.vec2(_gY.x.mul(_at.cw), _gY.y.mul(_Hs)).length();
                                        const _kubW = _Ta
                                            .float(1.0)
                                            .div(_gpX.max(_gpY).max(_Ta.float(1e-4)))
                                            .sub(_Ta.float(1.0))
                                            .clamp(0.0, 1.0);
                                        const _kubisch = (tex, z) => {
                                            const cx = z.u.mul(_bw).sub(_Ta.float(0.5));
                                            const cy = z.vZ.mul(_bh).sub(_Ta.float(0.5));
                                            const ix = _Ta.floor(cx),
                                                iy = _Ta.floor(cy);
                                            const fx = cx.sub(ix),
                                                fy = cy.sub(iy);
                                            const gew = (f) => {
                                                const e = _Ta.float(1.0).sub(f);
                                                const w0 = e.mul(e).mul(e).div(6.0);
                                                const w1 = _Ta
                                                    .float(2.0 / 3.0)
                                                    .sub(f.mul(f).mul(_Ta.float(2.0).sub(f)).mul(0.5));
                                                const w2 = _Ta
                                                    .float(2.0 / 3.0)
                                                    .sub(e.mul(e).mul(_Ta.float(2.0).sub(e)).mul(0.5));
                                                const w3 = f.mul(f).mul(f).div(6.0);
                                                return {
                                                    g0: w0.add(w1),
                                                    g1: w2.add(w3),
                                                    h0: w1.div(w0.add(w1)).sub(0.5),
                                                    h1: w3.div(w2.add(w3)).add(1.5),
                                                };
                                            };
                                            const wx = gew(fx),
                                                wy = gew(fy);
                                            // in der eigenen Zelle: die Abgriffe bleiben einen Texel vor ihrer Kante
                                            const ziel = (hx, hy) =>
                                                _Ta.vec2(
                                                    z.x0
                                                        .add(ix.add(hx).clamp(_Ta.float(1.0), _bw.sub(1.0)))
                                                        .div(_at.cw),
                                                    z.y0.add(iy.add(hy).clamp(_Ta.float(1.0), _bh.sub(1.0))).div(_Hs)
                                                );
                                            const lies = (hx, hy) =>
                                                tex.sample(ziel(hx, hy)).depth(_schicht).level(_Ta.float(0.0));
                                            return lies(wx.h0, wy.h0)
                                                .mul(wx.g0)
                                                .add(lies(wx.h1, wy.h0).mul(wx.g1))
                                                .mul(wy.g0)
                                                .add(
                                                    lies(wx.h0, wy.h1)
                                                        .mul(wx.g0)
                                                        .add(lies(wx.h1, wy.h1).mul(wx.g1))
                                                        .mul(wy.g1)
                                                );
                                        };
                                        const _liesA = (tex, z) => _Ta.mix(_probeA(tex, z.uv), _kubisch(tex, z), _kubW);
                                        // vormultipliziert: außerhalb des Bilds seines Rings ist die Karte leer (0 = durchsichtig)
                                        const samp = _Ta.mix(
                                            _liesA(_at.mapNode, _zA).mul(_zA.drin),
                                            _liesA(_at.mapNode, _zB).mul(_zB.drin),
                                            _fb
                                        );
                                        return { eW: _eW, uvA: _zA.uv, uvB: _zB.uv, gX: _gX, gY: _gY, samp };
                                    };
                                    const _L0 = _ringLese(_at.ringTafel.element(_i0.toInt()));
                                    const _L1 = _ringLese(_at.ringTafel.element(_i1.toInt()));
                                    // DIE MISCHUNG DER RINGE (vormultipliziert, wie die Peilungen): die Deckung ist ihr gewichtetes Mittel
                                    const _samp = _Ta.mix(_L0.samp, _L1.samp, _wR);
                                    // DER TRAGENDE RING: Normale und Sonnen-Sicht liest der Ring, dessen gewichtete Deckung am Pixel
                                    // überwiegt (die Normale mischt nie, S2b) — EIN Ring je Pixel ohne Rauschen
                                    const _traegt1 = _L1.samp.a
                                        .mul(_wR)
                                        .greaterThanEqual(_L0.samp.a.mul(_Ta.float(1.0).sub(_wR)));
                                    const _eW = _Ta.select(_traegt1, _L1.eW, _L0.eW);
                                    const _uvA = _Ta.select(_traegt1, _L1.uvA, _L0.uvA);
                                    const _uvB = _Ta.select(_traegt1, _L1.uvB, _L0.uvB);
                                    const _gX = _Ta.select(_traegt1, _L1.gX, _L0.gX);
                                    const _gY = _Ta.select(_traegt1, _L1.gY, _L0.gY);
                                    const _probeA = (tex, uv) =>
                                        tex
                                            .sample(this._laubVersatz(_Ta, uv, _gX, _gY))
                                            .depth(_schicht)
                                            .grad(_gX, _gY);
                                    // die Deckung an der Codec-Schwelle (alphaTest unten); ihre Probe trägt den Versatz des Laubs
                                    // (`_probeA` über `_laubVersatz`, A3) wie jede Karte der Klasse
                                    _alpha = _samp.a;
                                    // fin-Einblendung des Billboards aus der EINEN Quelle `__phytoCore.lodCrossfadeMask` lod=2 (via
                                    // `_lodCrossfadeMaskNode`); Distanz = Fragment-Anker-Peilung (√_hl2), Sichthöhe = der Stempel
                                    // |aKarte.w| (die Höhe der Höhen-Stufe × Instanz-Skala — dieselbe Zahl wie der aH0-Stempel der L1
                                    // und die CPU, nie die Rahmen-Höhe des Bakes); ein negativer Stempel ist der verdeckt-demotierte
                                    // Baum (die Karte blendet voll). Maske + CPU-Doppel-Mitgliedschaft (`_updateFoundryLodBand`)
                                    // schalten zusammen am foundryCrossfade-Flag (default an).
                                    if (this.state && this.state.foundryCrossfade === true) {
                                        // Kein Horizont in der Maske: eine Distanz-Blende ins Nichts lässt jede Karte, die IM
                                        // Band steht, dauerhaft halb durchsichtig (unter TRAA ein Geist am Grat) — der Rand
                                        // des gesetzten Waldes lebt auf der CPU (`_archKartenHorizont`).
                                        const _keepFin = this._lodCrossfadeMaskNode(_Ta, {
                                            impostor: true,
                                            // die Distanz zur ACHSE der Instanz (der Anker), wie das Studio-Billboard (`vCD` aus
                                            // `instanceMatrix[3]`), nie zum Fragment — gemessen vom EINEN Auge der Stufen
                                            // (`uLodAuge`, w14-lod-sprung) wie die Maske der 3D-Stufen (`_instanzMitteNode`), nie
                                            // von `cameraPosition`: im Schattenpass ist das die Kaskaden-Kamera (die Karte wirft),
                                            // und eine Sonde, die das Auge versetzte, blendete die L1 nach dem Auge, die Karte
                                            // nach der Kamera (lod.K4: die L1 trat vor die stehende Karte)
                                            distNode: _Ta.length(
                                                this._ensureLodUniforms().uLodAuge.xz.sub(this._instanzMitteNode(_Ta))
                                            ),
                                            visHeightNode: _karte.w.abs(),
                                            occlNode: _karte.w
                                                .lessThan(_Ta.float(0.0))
                                                .select(_Ta.float(1.0), _Ta.float(0.0)),
                                        });
                                        {
                                            // DER EINTRITT AM LAUB-RAND (w22-wald-geburt, lod.K2#1): die Karte eines Wurfs des
                                            // Felds blendet ab ihrem Eintritt ein (`aEin`, am Slot gestempelt: der Welt-Takt
                                            // ihres ersten Bilds; 0 = sie blendet nicht) über `KARTEN_EINTRITT_TAKTE` Takte der
                                            // Welt-Uhr (`uLodTakt`) — dieselbe Blende (`_ditherIGN`) wie die Stufen, an keinem
                                            // Ort des Auges: an ihm gemessen stand die Karte bei ruhendem Auge im Band für immer
                                            // halb (w22-wald-geburt-heil). Bis w22-wald-geburt trat sie hart ein (GPU-Probe
                                            // aec208de, Radeon: 25 harte Eintritte in 4 m Gang, 0,0663 % Pop-Pixel/s)
                                            const _lu = this._ensureLodUniforms();
                                            const _ein = AnazhRealm._senkenKnoten().attribut("aEin", "float");
                                            const _rampe = _lu.uLodTakt
                                                .sub(_ein)
                                                .div(_Ta.float(AnazhRealm.KARTEN_EINTRITT_TAKTE))
                                                .clamp(0.0, 1.0);
                                            const _keepEin = _Ta.step(
                                                this._ditherIGN(_Ta, 0),
                                                _ein.greaterThan(_Ta.float(0.0)).select(_rampe, _Ta.float(1.0))
                                            );
                                            _alpha = _alpha
                                                .mul(_keepFin)
                                                .mul(_Ta.mix(_Ta.float(1.0), _keepEin, _lu.uLodMaskOn));
                                            // der Stoff trägt die Maske: die Instanz-Wahl darf ihr Fenster lesen
                                            // (`_instanzFensterGilt`)
                                            mat.userData.kartenMaske = true;
                                        }
                                    }
                                    // Die Schicht ist VORMULTIPLIZIERT (transparent = 0, Karten-Gesetz): rgb / alpha — kein dunkler
                                    // Saum auf keiner Mip-Stufe. Der Atlas trägt die volle Baumfarbe, vertex-color = weiß. Seit A7
                                    // ist er reine Albedo (linear, ohne Tonkurve): das Licht kommt allein aus der EINEN Licht-Kette —
                                    // die Tag-Licht-Achse, die ein eingebackenes Tageslicht mit der Sonne fallen ließ, fiel mit ihm.
                                    const _rgbK = _samp.rgb.div(_samp.a.max(_Ta.float(1e-3)));
                                    // DAS JAHR DER KARTE (w21-laub-jahr-fern): sie ist IM JAHR gebacken (`_karteJahr`, ein Eingang
                                    // ihres Bakes) — ihr Laub liegt in Präsenz und Tönung ihrer Stufe, die kahlen Äste des Winters
                                    // stehen in ihr wie an der Gestalt; ihr Stoff trägt kein zweites Jahr. Zwischen zwei Bakes färbt
                                    // er stetig nach: die gebackene Albedo × uSeasonMul / die Tönung des Bakes (die Reihe des Jahrs
                                    // `_karteJahrFarbe` je Schicht) — das Laub trägt die Tönung der Welt wie die nahe Stufe, die Nadel-
                                    // Art (`_karteNadel`) ×1 wie ihr Wedel. Bis w21 färbte die Sommer-Karte jeden Texel zu
                                    // SAISON_GESETZ.kartenGewicht (0,8), Rinde eingeschlossen, und hob im Winter ihre Schwelle um
                                    // (1 − Präsenz) × 0,5: dicht Deckendes blieb stehen, die ferne Krone im Winter voll.
                                    const _suK = this._ensureSeasonUniforms();
                                    const _albK = _rgbK.mul(
                                        _Ta.mix(
                                            _Ta.div(
                                                _suK.uSeasonMul,
                                                this._karteJahrFarbe(_Ta).element(_schicht.toInt()).xyz
                                            ),
                                            _Ta.vec3(1.0, 1.0, 1.0),
                                            this._karteNadel(_Ta).element(_schicht.toInt())
                                        )
                                    );
                                    albedoNode = _albK;
                                    mat.alphaTest = globalThis.__phytoCore.KARTEN_GESETZ.schwelle; // die Codec-Schwelle
                                    // ── Normal-Atlas (rg, z = √(1−x²−y²)) → Billboard-Rahmen → per-Fragment-Licht ──
                                    // Das rgba8-Ziel trägt die Normale vormultipliziert mit der Deckung (z) — kein Saum der
                                    // Leer-Normale an der Silhouette; BC5 trägt das Mittel der deckenden Texel (leer = die Normale der
                                    // Nachbarn, `_karteRechenPlan`)
                                    const _vm = _at.fmt === "rgba8";
                                    // DIE NORMALE DER NÄCHSTEN ANSICHT (S2b): die Albedo mischt die beiden Ansichten, die Normale
                                    // nie — dieselbe Stelle des Quads trifft in zwei Ansichten 45° auseinander verschiedene Blätter,
                                    // ihr Mittel kippte die lichte Krone zum Auge (Radeon, Genesis Ego, Birke: Zenit-Sonne 54 %,
                                    // Seiten-Sonne 63–70 %, Front 111 % ihrer L1 — Karte/Gestalt 0,64 → 1,04)
                                    const _nP = _probeA(_at.nmapNode, _Ta.select(_fb.lessThan(0.5), _uvA, _uvB));
                                    const _nxy = (_vm ? _nP.xy.div(_nP.z.max(_Ta.float(1e-3))) : _nP.xy)
                                        .mul(_Ta.float(2.0))
                                        .sub(_Ta.float(1.0));
                                    // DIE GANZE NORMALE (F6): der Atlas trägt sie oktaedrisch (die Bühne `_karteBuehne`, der
                                    // Rechner `oktAuf`/`oktZu`) — die Nadel der Rückseite bleibt vom Auge abgewandt wie an der
                                    // Gestalt. Bis F6 hieß z = +√(1 − x² − y²): jede Normale stand zum Bäcker, die Karte der Fichte
                                    // nahm nachts 0,755 des Himmels-Lichts ihrer Gestalt.
                                    const _oz = _Ta.float(1.0).sub(_nxy.x.abs()).sub(_nxy.y.abs());
                                    const _ot = _oz.negate().max(_Ta.float(0.0));
                                    const _nO = _Ta.normalize(
                                        _Ta.vec3(
                                            _nxy.x.add(_Ta.select(_nxy.x.greaterThanEqual(0.0), _ot.negate(), _ot)),
                                            _nxy.y.add(_Ta.select(_nxy.y.greaterThanEqual(0.0), _ot.negate(), _ot)),
                                            _oz
                                        )
                                    );
                                    const _sinA = _Ta.sin(_ang);
                                    const _cosA = _Ta.cos(_ang);
                                    // DER RAHMEN DES BÄCKERS (F6): der Atlas trägt die Welt-Normale der gebackenen Nadel in der
                                    // waagrechten Ansicht — rechts, oben, zum Bäcker —, und so steht sie in der Welt, aus welcher
                                    // Höhe das Auge auch blickt. Der Rahmen, der seit A7 zum Auge kippte, glich die halbe Normale
                                    // (z ≥ 0) und das gefallene Licht-Band aus; mit der ganzen Normale hob er die Fichte mittags
                                    // auf 1,28 × ihrer Gestalt (waagrecht 1,19, die Sicht des Zenits 0,97). Im Ring der Hebung e
                                    // (lod.K3) ist es der Rahmen seiner Bake-Kamera: oben und zum Bäcker um e gekippt.
                                    const _cE = _Ta.cos(_eW),
                                        _sE = _Ta.sin(_eW);
                                    const _look3 = _Ta.vec3(_cE.mul(_sinA), _sE, _cE.mul(_cosA));
                                    const _up3 = _Ta.vec3(_sE.negate().mul(_sinA), _cE, _sE.negate().mul(_cosA));
                                    const _right3 = _Ta.vec3(_cosA, _Ta.float(0.0), _sinA.negate());
                                    const _nW = _Ta.normalize(
                                        _right3.mul(_nO.x).add(_up3.mul(_nO.y)).add(_look3.mul(_nO.z))
                                    );
                                    // normalNode ist VIEW-space (NodeMaterial.setupNormal → normalView):
                                    // die Welt-Normale über die Kamera-Matrix transformieren — Welt → Sicht ist
                                    // MATRIX.transformDirection(n) (V·n), nie n.transformDirection(MATRIX) (Vᵀ·n).
                                    mat.normalNode = _Ta.cameraViewMatrix.transformDirection(_nW);
                                    // ── DIE SONNEN-SICHT DER KRONE (A7): die volle Krone beschattet sich in der Kaskade selbst,
                                    //    die Karte wirft, empfängt ihren Wurf aber nie (`receivedShadowPositionNode`) — ihr Bake misst je Texel, welchen Teil des Richtlichts die eigene
                                    //    Krone durchlässt (`_karteBuehne`), und er liegt auf dem EMPFANGENEN Schatten der Karte: das
                                    //    Sonnen-Licht der EINEN Licht-Kette fällt wie an der Gestalt, der Himmel bleibt frei. Bis A7
                                    //    stand die Karte 1,06–1,67 × so hell wie ihre Gestalt (Werkbank, Radeon, 16.10.). ──
                                    //    DIE SICHT ALS FUNKTION DER RICHTUNG (w14-nadel-licht): der Atlas trägt je Texel das lineare
                                    //    Feld v(d) = c0 + c·d über die Richtungen der Bühne (`KARTE_SONNEN_SICHT`, je Beiwert seine
                                    //    `spanne`; BC: rgba8, leer = das Mittel der Schicht; rgba8: vormultipliziert mit der Deckung,
                                    //    die das Alpha der Albedo trägt), gelesen an der Richtung des aktiven Körpers (`uSunDir`,
                                    //    Sonne oder Mond, dieselbe Richtung wie das Richtlicht) im Raum der Vorlage — die EINE Naht
                                    //    (`_weltNaht.vorlage`) dreht sie je Instanz, wie die Bühne die Krone in ihren Kacheln sah.
                                    //    Bis w14 mischte der Stoff den Zenit und das N·L-Mittel des 45°-Kranzes nach der Höhe: die
                                    //    vom Licht abgewandte Krone las die Sicht ihrer eigenen Seite (Radeon, Messort dorf: die
                                    //    Tanne unter dem Mond der Uhr 0,05 stand 1,234 × über ihrer Gestalt, jetzt 1,028).
                                    const _SZ = AnazhRealm.KARTE_SONNEN_SICHT;
                                    const _beide = (tex) => _Ta.mix(_probeA(tex, _uvA), _probeA(tex, _uvB), _fb);
                                    const _lP = _beide(_at.lmapNode);
                                    const _kod = _vm
                                        ? _lP.div(_beide(_at.mapNode).a.max(_Ta.float(1e-3))).min(_Ta.vec4(1.0))
                                        : _lP;
                                    const _feld = _kod
                                        .mul(_Ta.vec4(..._SZ.spanne.map(([a, b]) => b - a)))
                                        .add(_Ta.vec4(..._SZ.spanne.map(([a]) => a)));
                                    const _sonneV = _Ta.varying(
                                        _Ta.normalize(_naht.vorlage(this._windUniformsEnsure().uSunDir)),
                                        "vKarteSonne"
                                    );
                                    const _sicht = _feld.x.add(_feld.yzw.dot(_Ta.normalize(_sonneV))).clamp(0.0, 1.0);
                                    mat.receivedShadowNode = (schatten) => schatten.mul(_sicht);
                                    // ── DIE KARTE IN DER TIEFE IHRER GESTALT (w4-laub-karte; im Vertex seit heil-laub-tiefe): sie steht
                                    //    nicht auf ihrer Ebene durch die Stammachse — jede Ecke ihres Gitters (`KARTE_GITTER`) rückt
                                    //    entlang ihres Sicht-Strahls um die Tiefe der Gestalt an ihrer Stelle. Der Fuß steht im Boden, wo
                                    //    der Stamm steht (die Tafel schnitt ihn als Gerade), Nachbar-Karten verdecken einander wie ihre Kronen,
                                    //    die Blende zur Gestalt mischt zwei Flächen in derselben Tiefe statt einer Tafel hinter der
                                    //    Krone, und den Schatten empfängt sie an demselben Punkt. Bis heil-laub-tiefe schrieb das
                                    //    FRAGMENT diese Tiefe (depthNode → frag_depth): kein Karten-Fragment ging mehr durch den frühen
                                    //    Tiefentest, die volle Schattierung lief unter jeder Lage des Walds (z114, GTX, Mess-Wiese Ego
                                    //    steht, gpu-bank 15,41 → 20,52 ms; Radeon in EINER Welt gpu-bank +3,7 ms, Einzel-Frame p50
                                    //    +5,3 ms — frag_depth allein +3,9, die BC4-Probe im Fragment allein +0,4).
                                    //    Jetzt liest jede Ecke die Tiefe je Texel (phyto-core `karteTiefe`: BC die Schicht `tmap`,
                                    //    rgba8 der vierte Kanal der Normale, vormultipliziert mit der Deckung in z) auf der Mip-Stufe,
                                    //    deren Texel eine halbe Gitter-Zelle misst (die Ablage mittelt dort die deckenden Texel), in
                                    //    beiden Ansichten ihrer Peilung und beiden Ringen ihrer Hebung, gemischt wie das Fragment sie
                                    //    mischt. Ein Punkt (u, v, w) der Ansicht a (Peilung θ_a, Hebung e) liegt im Blick des Auges
                                    //    (Peilung θ, Hebung φ, δ = θ − θ_a) um u·cos φ·sin δ + v·(cos e·sin φ − sin e·cos φ·cos δ) +
                                    //    w·(cos e·cos φ·cos δ + sin e·sin φ) vor der Ebene der Karte (`wAuge`). Der Clip-Raum rückt NUR
                                    //    die Tiefe: x, y und w der Ecke bleiben — Bild, Interpolation und Ableitungen des Fragments sind
                                    //    die der ebenen Karte; der Rasterer zieht die Tiefe zwischen den Ecken. ──
                                    const _gNX = _gK.zellen[0];
                                    // die Peilung der Achse (das Fragment rechnet sie aus seinem Ort zurück, die Ecke kennt den Anker)
                                    const _fVv = _Ta
                                        .fract(
                                            _peil(
                                                _Ta.cameraPosition.x.sub(_naht.anker.x),
                                                _Ta.cameraPosition.z.sub(_naht.anker.z)
                                            )
                                                .sub(_peil(_m0.z.negate(), _m0.x))
                                                .div(_Ta.float(6.283185307179586))
                                                .add(_Ta.float(2.0))
                                        )
                                        .mul(_V);
                                    const _v0v = _Ta.floor(_fVv),
                                        _fbv = _Ta.fract(_fVv),
                                        _v1v = _Ta.mod(_v0v.add(1.0), _V);
                                    let _rFv = _Ta.float(0.0);
                                    for (let i = 0; i + 1 < _rg.length; i++)
                                        _rFv = _rFv.add(
                                            _phiV
                                                .sub(_eR[i])
                                                .div(_eR[i + 1] - _eR[i])
                                                .clamp(0.0, 1.0)
                                        );
                                    const _cPv = _Ta.cos(_phiV),
                                        _sPv = _Ta.sin(_phiV);
                                    const _uKv = _uvV.x.mul(2.0).sub(1.0).mul(_rahmen.x); // die Spalte der Ecke (Meter der Vorlage)
                                    const _tiefeRing = (i) => {
                                        const R = _at.ringTafel.element(i);
                                        const eR = R.x,
                                            tR = R.y;
                                        const hE = globalThis.__phytoCore.karteRingHalbe(_alg, _hHv, _rahmen.x, eR);
                                        const vC = _uvV.y
                                            .mul(2.0)
                                            .sub(1.0)
                                            .mul(_hPhiV.div(hE.mul(_Ta.cos(_phiV.sub(eR)).max(1e-3))))
                                            .mul(0.5)
                                            .add(0.5);
                                        // die Stufe: ein Texel misst eine halbe Gitter-Zelle der Ansicht (`_tiefeAn` hält die Probe einen
                                        // halben Texel der Stufe in IHRER Ansicht)
                                        const stufe = _Ta
                                            .log2(
                                                _Ta
                                                    .float(_at.cw)
                                                    .div(tR)
                                                    .div(_ntT * 2 * _gNX)
                                            )
                                            .max(0.0);
                                        const cE = _Ta.cos(eR),
                                            sE = _Ta.sin(eR);
                                        const vBild = vC.mul(2.0).sub(1.0).mul(hE); // die Höhe im Bild des Rings
                                        const blick = (a, delta) => {
                                            const w = _tiefeAn(R, a, _uvV.x, vC, stufe);
                                            const sD = _Ta.sin(delta),
                                                cD = _Ta.cos(delta);
                                            return _uKv
                                                .mul(_cPv.mul(sD))
                                                .add(vBild.mul(cE.mul(_sPv).sub(sE.mul(_cPv).mul(cD))))
                                                .add(w.mul(cE.mul(_cPv).mul(cD).add(sE.mul(_sPv))));
                                        };
                                        return _Ta.mix(
                                            blick(_v0v, _fbv.mul(_dreh)),
                                            blick(_v1v, _fbv.sub(1.0).mul(_dreh)),
                                            _fbv
                                        );
                                    };
                                    const _i0v = _rFv.floor().min(_rg.length - 1);
                                    // × Instanz-Skala: Meter der Welt; × _morph: die fallende Karte steht eben (unter px[0] wie bis w4-laub-karte)
                                    const _wAugeV = _Ta
                                        .mix(
                                            _tiefeRing(_i0v.toInt()),
                                            _tiefeRing(
                                                _i0v
                                                    .add(1.0)
                                                    .min(_rg.length - 1)
                                                    .toInt()
                                            ),
                                            _rFv.sub(_i0v).clamp(0.0, 1.0)
                                        )
                                        .mul(_sV)
                                        .mul(_morph);
                                    const _pVv = _Ta.positionView;
                                    const _clip = _Ta.modelViewProjection;
                                    // die gerückte Tiefe der Ecke im Sicht-Raum, in der Spanne der Kamera (eine Ecke, die ihre Tiefe
                                    // hinter die Nah-Ebene rückte, fiele sonst samt Dreieck aus dem Clip-Raum), durch DIESELBE
                                    // Projektion wie jede Ecke der Welt: sie trägt den Tiefen-Raum des Rückends (WebGPU [0, 1], der
                                    // WebGL2-Rückfall [−1, 1]). Eine Tiefe aus [0, 1] stellte unter WebGL2 jede Karte hinter das, was
                                    // hinter ihr steht (z120: gate:foundry-impostor C7 auf swiftshader, Karte vor der Tafel 0).
                                    // DIE SPANNE HÄLT NUR DEN RÜCK (material.K3#2): sie klemmt, was die Tiefe der Gestalt über eine
                                    // Ebene der Kamera schöbe — eine Ecke, die schon ohne Rück jenseits der Fern- oder vor der
                                    // Nah-Ebene liegt, bleibt dort und fällt wie jede Ecke der Welt aus dem Clip-Raum. Bis hier zog die
                                    // Klemme jede Karte hinter der Fern-Ebene AUF sie: sie zeichnete, wo die Welt nichts mehr zeichnet,
                                    // und im Tiefen-Fenster eines Exemplars (die Albedo-Tafel, ±1 m) zählte jede Karte dahinter mit
                                    // (swiftshader, Genesis: Birke 54 294 Pixel im Fenster, ohne die Nachbarn 48 984; Karte/L0 Fichte
                                    // 1,122, Birke 0,940; GTX db431cf0 1,172 / 0,944).
                                    const _zOhne = _pVv.z;
                                    const _zV = _zOhne
                                        .mul(_Ta.float(1.0).sub(_wAugeV.div(_pVv.length().max(1e-3))))
                                        .clamp(_zOhne.min(_Ta.cameraFar.negate()), _zOhne.max(_Ta.cameraNear.negate()));
                                    const _zClip = _Ta.cameraProjectionMatrix.mul(_Ta.vec4(0.0, 0.0, _zV, 1.0));
                                    mat.vertexNode = _Ta.vec4(
                                        _clip.x,
                                        _clip.y,
                                        _zClip.z.div(_zClip.w).mul(_clip.w),
                                        _clip.w
                                    );
                                    const _wAuge = _Ta.varying(_wAugeV, "vKarteTiefe");
                                    const _pEmpf = _Ta.positionWorld.add(
                                        _Ta.cameraPosition.sub(_Ta.positionWorld).normalize().mul(_wAuge)
                                    );
                                    // DER EIGENE WURF TRIFFT DIE KARTE NIE (w14-lod-sprung, B2c: die Karte wirft sich selbst): im
                                    // Schattenpass steht sie als Ebene durch ihre Mitte zum Licht; ein Empfänger hinter dieser
                                    // Ebene (vom Licht aus) rückt längs des Lichts vor sie, um ein Viertel der Rahmen-Breite —
                                    // ihren Eigenschatten trägt die Sonnen-Sicht (A7, `receivedShadowNode` oben), nie doppelt,
                                    // und der Wurf auf Boden und Nachbarn bleibt ganz (die Ebene liegt, wo die Krone steht). Ohne
                                    // das Rücken zog die Schnittlinie beider Ebenen Akne-Streifen quer über jede Karte (Radeon, Dorf).
                                    const _lichtW = _Ta.normalize(this._windUniformsEnsure().uSunDir);
                                    const _mitteW = _Ta.varying(
                                        _naht.anker.add(_Ta.vec3(0.0, _hHv.mul(_sV), 0.0)),
                                        "vKarteMitte"
                                    );
                                    const _vorEbene = _pEmpf.sub(_mitteW).dot(_lichtW);
                                    mat.receivedShadowPositionNode = _pEmpf.add(
                                        _lichtW.mul(_rahmen.x.mul(_sInst).mul(0.25).sub(_vorEbene).max(0.0))
                                    );
                                    // ── CAMERA-FACING (Vertex) im VORLAGEN-Raum: der positionNode läuft VOR der Instanz-Matrix
                                    //    (r184, WGSL gelesen), die Matrix dreht, skaliert und schiebt das Quad danach. Also blickt die
                                    //    Karte in der Vorlage auf das Auge, wie die Instanz es sieht: Auge im Objekt-Raum minus Anker
                                    //    (Spalte 3), zurück in die Vorlage (die EINE Naht `_weltNaht.vorlage`). Das Einheits-Quad
                                    //    steht von y=0 bis y=1; Halbbreite und Höhe sind Vorlagen-Maß, die Skala trägt die Matrix.
                                    //    DIE GEKIPPTE KARTE (lod.K3): sie kippt um ihre Rechte zum Auge (up = (−sin φ·look, cos φ)),
                                    //    ihre Mitte bleibt auf der Achse in halber Höhe, ihre halbe Höhe ist die des Rahmen-Zylinders
                                    //    aus φ (`karteRingHalbe`) — bei φ = 0 steht sie wie das waagrechte Quad von 0 bis zur Höhe. ──
                                    const _axis = _Ta.positionLocal;
                                    const _dAuge = _naht.vorlage(_Ta.cameraPosition.sub(_naht.anker));
                                    const _lkX = _dAuge.x;
                                    const _lkZ = _dAuge.z;
                                    const _ll = _Ta.sqrt(_lkX.mul(_lkX).add(_lkZ.mul(_lkZ))).max(_Ta.float(1e-4));
                                    const _lx = _lkX.div(_ll);
                                    const _lz = _lkZ.div(_ll);
                                    // right = cross(up, look) = (look.z, 0, −look.x)
                                    const _off = _uvV.x.mul(2.0).sub(1.0).mul(_rahmen.x); // die Ecke, wo sie steht
                                    const _cPhi = _Ta.cos(_phiV),
                                        _sPhi = _Ta.sin(_phiV);
                                    const _bV = _uvV.y.mul(2.0).sub(1.0).mul(_hPhiV);
                                    // DER WIND DER KARTE (K19): derselbe Wind-Term wie Rinde und Laub der nahen Stufen (phyto-core
                                    // `windAusschlag`, das Stamm-Glied: ζ = uv.y, die Kronenspitze pendelt ζ²) — die Last aus der
                                    // Wind-Zeile des Wetters, die Böe aus WIND_BOE, die Richtung uWindDir, H = Rahmen-Höhe × Instanz-Skala,
                                    // f0 = kF · δ / H mit der mittleren Schlankheit der Baum-Arten (`_karteWindDelta`: die Karte trägt
                                    // ihre Art nur als Atlas-Schicht). Bis K19 pendelte die Karte 0,22 m in jedem Wetter. Die Phase liest
                                    // den Welt-Anker der Instanz, der Ausschlag (Welt-Meter in Windrichtung) geht über die EINE Naht
                                    // (`_weltNaht.vorlage`) in die Vorlage zurück — sonst drehte und skalierte ihn die Matrix mit dem Baum.
                                    this._windUniformsEnsure();
                                    const _wu = this._ensureWindCoupling(_Ta);
                                    const _WB = AnazhRealm.WIND_BOE;
                                    const _Hk = _rahmen.y.mul(_sV).max(0.5);
                                    const _ankerW = _naht.anker;
                                    const _ortK = _ankerW.x.mul(_wu.uWindDir.x).add(_ankerW.z.mul(_wu.uWindDir.y));
                                    const _wK = globalThis.__phytoCore.windAusschlag(
                                        AnazhRealm._windTsl(_Ta),
                                        {
                                            t: _wu.uWindTime,
                                            U: _wu.uWindStrength.div(AnazhRealm.WEATHER_WIND_AMP),
                                            g: _Ta
                                                .sin(_wu.uBoePhase.sub(_ortK.mul(_WB.k)))
                                                .mul(_WB.amp)
                                                .add(_WB.mitte),
                                            f0: this._karteWindDelta()
                                                .mul(globalThis.__phytoCore.WIND_GESETZ.kF)
                                                .div(_Hk),
                                            H: _Hk,
                                            zeta: _uvV.y,
                                            rho: _Ta.float(0),
                                            phi: _ortK.mul(-_WB.k),
                                            psi: _Ta.float(0),
                                        },
                                        false
                                    );
                                    const _swayW = _Ta.vec3(
                                        _wu.uWindDir.x.mul(_wK.quer),
                                        _Ta.float(0.0),
                                        _wu.uWindDir.y.mul(_wK.quer)
                                    );
                                    const _swayT = _naht.vorlage(_swayW);
                                    mat.positionNode = _Ta.vec3(
                                        _axis.x.add(_lz.mul(_off)).sub(_sPhi.mul(_lx).mul(_bV)).add(_swayT.x),
                                        _hHv.add(_cPhi.mul(_bV)).add(_swayT.y),
                                        _axis.z.add(_lx.negate().mul(_off)).sub(_sPhi.mul(_lz).mul(_bV)).add(_swayT.z)
                                    );
                                    // DER WURF DER KARTE (w14-lod-sprung, B2c: die Karte wirft sich selbst): im Schattenpass ist
                                    // `cameraPosition` die Kaskaden-Kamera — dieselbe Karte steht durch ihre Mitte zum Licht, ihr
                                    // Fragment wählt die Ansicht aus der Richtung des Lichts (die Hebungs-Ringe bis 80°), die Maske
                                    // misst vom Auge der Stufen (oben), die eigene Krone empfängt ihn nie (`receivedShadowPositionNode`
                                    // oben). Bis hier warf die Karte nie: am Wechsel L1 → Karte fiel der Schatten jedes Baums vom
                                    // Boden (lod.K4, Radeon am Dorf −44 462 Luma über 7 474 px).
                                    mat.userData = mat.userData || {};
                                    mat.userData.impostorBillboard = true; // Linsen-Marker (diag-impostor)
                                    // Schicht-Upload und Wachsen sieht der Textur-Wächter der Diät (`_diaetVorTextur`): EIN Refresh.
                                    // DAS LAUB-LICHT DER KARTE (K19): die ferne Stufe lichtet mit dem EINEN Laub-Licht-Term der
                                    // nahen (phyto-core `laubDurchlass`) über der Normale des Normal-Atlas; die Nadel trägt ihre
                                    // Schicht (`_karteNadel`). Bis K19 leuchtete die nahe Krone im Gegenlicht, ihre Karte nicht.
                                    this._laubLichtStoff(mat, () => this._karteNadel(_Ta).element(_schicht.toInt()));
                                }
                            } catch (_e) {
                                // die Karten-Verdrahtung fällt nie in die Fernstufen-Geometrie: ihr Bruch bricht den Bau
                                throw this._stoffBruch("die Karten-Verdrahtung", _e);
                            }
                        } else if (opts.foliageLeaf && opts.foliageBlade) {
                            // Die Klinge ist Geometrie: das L0-Blatt (phyto-core `buildLeafBlades`) braucht keinen Atlas, alpha
                            // bleibt 1. alphaTest bleibt gesetzt, damit das Dither-Crossfade die Klingen am L0→L1-Band ausblendet.
                            mat.alphaTest = 0.5;
                        } else if (opts.foliageLeaf) {
                            // Die Karte sampelt den EINEN Blatt-Atlas über den EINEN Leser (`_blattAtlasProbe`): ALPHA = die
                            // Zweig-Silhouette, RGB = der Blatt-Wert, der die Vertex-Farbe tönt. Fehlt der Kern, bricht
                            // `_ensureFoliageClusterAtlas` laut (KERN-PFLICHT) — die stille Ellipsen-Maske hinter einem
                            // catch ist gefallen (05.10.: kein Stoff ohne seinen Atlas, wie der Laub-Stoff der Welt);
                            // headless (kein document) zeichnet kein Stoff.
                            const _atl = this._blattAtlasProbe(_Ta);
                            if (_atl) {
                                _alpha = _atl.a;
                                albedoNode = albedoNode.mul(_atl.rgb);
                            }
                            mat.alphaTest = 0.5;
                        }
                        // DIE NORMALE DER KRONE, flip-frei, und die gesehene Blatt-Seite (K68-N1): das Grammatik-Laub trägt
                        // die Normale der Krone (`_kronenNormalenAuf`, das Kern-Gesetz) und liest sie wie die Studio-Krone
                        // (`_laubStoffNormale`: die Geometrie-Normale des Renderers ohne die Seite), die Unterseite aus der
                        // gesehenen Fläche (`_laubUnterseite`) — EIN Laub-Look für Werkstatt und Welt.
                        if (opts.foliageLeaf === true && !opts.impostorAtlas) {
                            this._laubStoffNormale(_Ta, mat);
                            albedoNode = this._laubUnterseite(_Ta, albedoNode);
                        }
                        // Rinden-Maserung prozedural aus dem holz-Tag (keine Bitmap): Längs-Faser (hohe Frequenz quer x/z,
                        // niedrige längs y) + Risse aus härte (ridged-Noise); moduliert die per-Vertex-Rinden-Albedo.
                        // positionLocal hält die Maserung instanz-stabil. Marker bei TSL-Fehler.
                        if (opts.bark) {
                            // Rinde über den EINEN Substanz-Charakter-Kern (bark-Modus): Längs-Faser + Riss-Kavität + Ton + Moos
                            // + Roughness. KEIN Bump: `bumpMap` (screen-space, ohne UVs) kippt auf dem dünnen, gekrümmten Stamm
                            // die Normale → er liest konkav; der Bump bleibt dem flachen Boden.
                            const _rb = this._substanceCharacter(_Ta, albedoNode, {
                                pos: _Ta.positionLocal,
                                worldPos: _Ta.positionWorld,
                                tags: opts.tags || {},
                                metal: 0,
                                bark: true,
                                roughBase: _Ta.materialRoughness,
                            });
                            albedoNode = _rb.albedo;
                            if (_rb.roughNode) mat.roughnessNode = _rb.roughNode;
                        }
                        mat.colorNode = _Ta.vec4(albedoNode, _alpha);
                    }
                    // DIE VERTEX-FARBE EINMAL (der EINE Ort der Klasse „Albedo = Farbe²"): r184 setupDiffuseColor
                    // multipliziert den colorNode mit der Vertex-Farbe, solange vertexColors an ist und die Geometrie ein
                    // color-Attribut trägt. Jeder colorNode dieses Zweigs TRÄGT sie schon — Fels (`vertexColorAlbedo`),
                    // Boden (Chunk, Voxel-Test, Bauplan-Verschmelzung), Rinde, Laub, Klinge, Kronen-Kern; die
                    // Karte ersetzt sie durch den Atlas und hat kein color-Attribut. Bis 06.10. schaltete nur der Boden ab:
                    // Grammatik-Rinde/-Laub und der Fels zeichneten Farbe², die Werkstatt-Vorschau desselben Baums Farbe¹.
                    // `eckeImKnoten` sagt es jedem späteren Schreiber der Ecke (das Alter, `_werkAlterFaerbe`).
                    if (mat.colorNode) {
                        mat.vertexColors = false;
                        mat.userData.eckeImKnoten = true;
                    }
                } else if (isFlatStructure) {
                    // Flach-Farb-Werke (Tempel · Schwert · Rüstung · Esse · …) fließen durch den EINEN Substanz-
                    // Charakter-Kern (Korn · Kavität · Ton · Verwitterung · Moos · Counter-Shading · Roughness),
                    // instanz-stabil (positionLocal), tag-getrieben, LOD-gegated. DIE WERTE JE STOFF (material.K5): die Farbe
                    // liest r184 aus dem Stoff (`materialColor` — auch die Wahl-Tönung der Werkstatt-Vorschau, die bis dahin auf
                    // keinem flachen Teil stand), die Maße seiner Zeile der Kern als Stoff-Wert (`werte`) — Werke gleicher
                    // Gestalt teilen EIN Programm (`_graphTeilen` unten). Bis dahin trug jede Farbe und jede Zeile ihre
                    // Konstanten im Graphen: die Glanz-Bühne (Eisen, Bronze, Quarz, Stahl) übersetzte vier Programme.
                    // DIE GESTALT JE EINGABE, EINMAL GEBAUT (same.physik.reaktion#2): Tags und Metall bestimmen Graph und Werte
                    // ganz (das Profil der Antwort folgt den Tags) — der nächste Stoff derselben Eingabe nimmt seine Werte und
                    // den geteilten Graphen (`_werkStoffGestalt`), statt ihn neu zu bauen und an `_graphTeilen` wegzuwerfen:
                    // 0,74 ms je Teil und Geburt, an jedem Werk unter sechs Teilen (die 260 Geburten einer Druckwelle 193 ms).
                    eingabe = JSON.stringify([opts.tags || null, params.metalness || 0]);
                    gemerkt = (this._werkStoffGestalt || (this._werkStoffGestalt = new Map())).get(eingabe) || null;
                    if (gemerkt) {
                        mat.userData.stoffWerte = Object.assign({}, gemerkt.werte);
                        Object.assign(mat, gemerkt.graph);
                    } else {
                        werte = mat.userData.stoffWerte = {};
                        const _r = this._substanceCharacter(_Ta, _Ta.materialColor, {
                            pos: _Ta.positionLocal,
                            worldPos: _Ta.positionWorld,
                            tags: opts.tags || {},
                            metal: params.metalness || 0,
                            roughBase: _Ta.materialRoughness,
                            werte,
                        });
                        albedoNode = _r.albedo;
                        mat.colorNode = _Ta.vec4(_r.albedo, _Ta.float(1.0));
                        if (_r.roughNode) mat.roughnessNode = _r.roughNode;
                    }
                }
            } catch (_e) {
                throw this._stoffBruch("der PBR-Stoff (Albedo-Quelle)", _e);
            }
            if (!gemerkt) {
                this._applySubstanceResponse(mat, responseProfile, werte);
                // DER WERK-STOFF zeichnet mit dem Graphen seiner Gestalt (die Folge seiner Stoff-Werte); Leuchten und Nässe
                // (`_leuchtStoff`) hängen an diesen Knoten und teilen sich mit ihnen
                if (werte) {
                    const sig = "werk:" + Object.keys(werte).join(",");
                    this._graphTeilen(mat, sig);
                    this._werkStoffGestalt.set(eingabe, {
                        werte: Object.assign({}, werte),
                        graph: this._geteilteGraphen.get(sig),
                    });
                }
            }
        }
        // DIE LICHT-NORMALE DES BODENS IST SEINE WAHRE NORMALE (ferne.K4, w10-ferne): der Hang zur Sonne nimmt ihr Licht nach N·L,
        // der abgewandte nicht — nah (der Chunk: −∇d der Dichte, `_voxelGradientNormals`), fern (der Ring: die Normale seiner
        // Masche) und im Feld-Pass (`_weltLicht().at(n)`) dieselbe Physik. Bis w10 mischte die 2,5D-Lichtung (TERRAIN_NORMAL_FLATTEN
        // 1,0, V17.109 gegen die Rauten-Facetten von `computeVertexNormals`, die seit den Gradienten-Normalen nicht mehr bestehen)
        // jede Boden-Normale zur Senkrechten: jeder Hang nahm das Licht einer Ebene, bei Sonne 5° sin 5° = 0,087 des Richtlichts,
        // ob er zur Sonne stand oder nicht (Radeon 2674ff9a ferne.K4: Schatten-/Lichthang 0,7162, Soll ≤ 0,4; der Feld-Pass
        // jenseits 8 km rechnete schon die wahre Normale — zwei Lichtungen für EINEN Boden).
        // Vegetation (pflanzenStoff) und Fels (vertexColorAlbedo) tragen ihre eigene Normale (unten nicht berührt).
        let _mikroH = null; // die Höhe des Mikro-Reliefs und ihre Blende (`_mikroStoff`: das Korn in der Albedo, jedes Licht liest es)
        if (opts.vertexColors && !opts.pflanzenStoff && !opts.vertexColorAlbedo) {
            try {
                const _Tn = THREE.TSL;
                {
                    // DIE GEOMETRIE-NORMALE DIESES GRAPHEN ist `normalWorldGeometry`, nie r184s `normalWorld`: das ist EINE
                    // Variable je Programm, und las dieser normalNode (er baut in der NORMAL-Stufe) sie zuerst, übernahmen der
                    // Schatten-Lookup (normalBias), das Halbkugel- und das Umgebungslicht ihre NORMAL-Fassung — die
                    // Geometrie-Normale mit Flächen-Vorzeichen (gate:altlasten Normal-Wand). OHNE Flächen-Vorzeichen: jede
                    // Boden-Normale zeigt in die Luft (der Chunk −∇d, der Ring die Kreuze seiner Maschen nach +Y),
                    // die Windung des Netzes kennt die Seite der Luft nicht — die Boden-Dreiecke zeigen oben ihre Rückseite
                    // (DoubleSide), × faceDirection zeigte die Normale dort nach unten.
                    // der Boden (K51-2): die Geometrie-Normale wandert im Übergangs-Band mit der Lage zur Normale der gröberen Stufe
                    const _nWG = opts.geomorph ? this._bodenStufenKnoten().normalWelt : _Tn.normalWorldGeometry;
                    // die wahre Normale (die Licht-Normale, die Steile des Reliefs, die Zuwendung des Schattens) — in der Höhle
                    // dieselbe (K02a: die Decke nimmt das Licht von unten, kein Himmel von oben); der Fern-Ring (`fernNeigung`: die
                    // Masche des Empfängers, m) trägt die Normale des Gesetzes aus der Karte (`_fernNeigungNormale`, ferne.K4), wo
                    // seine Masche gröber steht als ein Texel
                    const _nWahr = opts.fernNeigung
                        ? this._fernNeigungNormale(_nWG, opts.fernNeigung, opts.fernOrt)
                        : _nWG;
                    let _baseN = _nWahr;
                    // Mikro-Relief (`_mikroRelief`, TERRAIN_BUMP): die festen Oktaven (Klumpen, Kiesel) und die drei am Schirm kippen
                    // die geflattete Normale entgegen dem Gradienten, LOD-gegated.
                    {
                        const _B = AnazhRealm.TERRAIN_BUMP;
                        const _wp = _Tn.positionWorld;
                        // Bump NUR auf flachem Boden (auf steilen Wänden ist xz-Höhen-Noise sinnlos). Schwellen (0.55, 0.85)
                        // sind gemessen (`diag-bump-flatdist`, top-surface-gefiltert): flache Wiese liegt bei ny 0.90–0.98 →
                        // voller Bump > 0.85, aus unter 0.55. Tiefere Schwellen schöben den Bump auf 32–52°-Hänge zurück.
                        // Die Steile liest die WAHRE Normale (in die Luft, `_nWahr`): unter der Himmels-Sicht zeigte die
                        // Geometrie-Normale × Flächen-Vorzeichen auf der Oberseite nach unten (DoubleSide, die Rückseite) — dort stand das Tor bis material.K2 auf 0, das Relief
                        // erreichte keinen Pixel der Wiese (Armlänge 0,5 und 1 m byte-gleich ohne es, Radeon).
                        const _flatGate = _Tn.smoothstep(_Tn.float(0.55), _Tn.float(0.85), _nWahr.y).clamp(0.0, 1.0);
                        const _lod = _Tn
                            .float(1.0)
                            .sub(
                                _Tn.smoothstep(
                                    _Tn.float(_B.lodNear),
                                    _Tn.float(_B.lodFar),
                                    _wp.sub(_Tn.cameraPosition).length()
                                )
                            )
                            .clamp(0.0, 1.0)
                            .mul(_flatGate);
                        // DER SCHNEE BEGRÄBT DAS RELIEF DES GRUNDS (B13, gelaende-core `reliefUnterDecke`, Niu & Yang 2007: die Tiefe der
                        // Decke aus ihrer Deckung, f 0,5 → 3,4 cm): jeder Kipp der Normale — die Kante des Pflasters (Fase × Fall des
                        // Kopfsteins, 8,4 mm), die Furche des Ackers (`woelbung.minM`), Klumpen und Kiesel der Erde (Neigung / 2π·Frequenz)
                        // — trägt unter der Decke nur, was ihre Tiefe von ihm lässt; das Korn in der Albedo (`_mikroStoff`) trägt 1 − f (unten). Bis
                        // hier deckte der Schnee nur die FARBE des Belags: am Markt stand unter dem Weiß das Segmentbogen-Pflaster in
                        // Schuppen (Auge des Koordinators 9.12. 18:08 „Moiré-Ringe“, Blick der Meister-Welt :4496)
                        const _gk = globalThis.__gelaendeCore;
                        const _AT = {
                            k: (v) => _Tn.float(v),
                            add: (a, b) => a.add(b),
                            sub: (a, b) => a.sub(b),
                            mul: (a, b) => a.mul(b),
                            div: (a, b) => a.div(b),
                            max: (a, b) => _Tn.max(a, b),
                            min: (a, b) => _Tn.min(a, b),
                            log: (a) => _Tn.log(a),
                        };
                        const _hDecke = _schneeDecke ? _gk.deckeTiefe(_AT, _schneeDecke) : null;
                        let _kipps = 0;
                        let _begrabene = 0;
                        const _begrabe = (kipp, tiefeM) => {
                            _kipps++;
                            if (!_hDecke) return kipp;
                            _begrabene++;
                            return kipp.mul(_gk.reliefUnterDecke(_AT, _schneeDecke, tiefeM, _hDecke));
                        };
                        // der Pixel des Schirms VOR dem Zweig (die Ableitung im gleichförmigen Fluss), das Relief rechnet im Zweig
                        const _pxMk = _Tn.fwidth(_wp).length().mul(this._ensureAtmoUniforms().schirmJeSzene);
                        // DER BELAG AUS STEIN (w28-stein-kamm, `_steinBelag`): unter ihm trägt der Boden vom Mikro-Relief nur, was das
                        // Korn seiner Zeile lässt, und die Kante seiner Steine kippt die Normale (der EINE Kamm, `_steinStoff`)
                        // DIE ASCHE IST PULVER (w28-brand-bild): sie füllt Klumpen und Kiesel, ihr Korn trägt die Albedo (`BRAND.ascheKorn`),
                        // die Normale bleibt die des Bodens (bei 0,3 des Reliefs standen die Trapeze noch) — unter dem Licht ihres Feuers
                        // (1 m über dem Boden, ab 4 m flacher als die 13° des Reliefs) stand der Boden sonst als helle und schwarze
                        // Trapeze, ein Wellen-Muster wie Wasser (Dorf-Wiese, Nacht, 300 s)
                        // DIE KRUME IST DAS RELIEF DER OFFENEN ERDE (A129): wo sie liegt, tragen Klumpen und Kiesel des Mikro-Reliefs
                        // nicht mehr — EIN Gesetz je Pixel (G4), unten kippt ihre Höhe die Normale
                        const _lodE = _krumeRelief ? _lod.mul(_Tn.float(1.0).sub(_krumeRelief.gewicht)) : _lod;
                        const _mkS = _steinBelag ? _lodE.mul(_Tn.float(1.0).sub(_steinBelag.stein)) : _lodE;
                        const _mkA = _ascheDecke ? _mkS.mul(_Tn.float(1.0).sub(_ascheDecke)) : _mkS;
                        // DAS POLSTER BEGRÄBT DIE ERDE (B15a): unter geschlossenem Moos trägt der Boden kein Korn und keinen Kiesel —
                        // die Normale kippt die Höhe der Kissen (`polster.kipp`, Federmoos 3–10 cm), nicht die Krume darunter
                        const _mkK = _moosPolster ? _mkA.mul(_Tn.float(1.0).sub(_moosPolster.deckung)) : _mkA;
                        // DAS RELIEF KOSTET NUR, WO ES TRÄGT (A163; Andersson 2007, Frostbite: das Detail des Bodens endet mit
                        // seiner Blende): jenseits von `lodFar` (95 m), unter Krume, Stein, Asche und Moos ist `_mkK` 0 — Neigung
                        // und Höhe des Reliefs sind dort 0, gelesen wird nichts (8 Ladungen des Atlas je Bildpunkt)
                        const _mkR = this._mikroRelief(_Tn, _wp, undefined, _pxMk);
                        const _mkZ = AnazhRealm._zweig4TSL(_Tn)(
                            _Tn.vec4(_mkR.neigung, _mkR.hoehe),
                            _mkK.mul(_Tn.step(0.0, _pxMk))
                        );
                        const _mk = { neigung: _mkZ.xyz, hoehe: _mkZ.w };
                        _baseN = _baseN.add(_begrabe(_mk.neigung.mul(_mkK), _B.strength / (2 * Math.PI * _B.freq)));
                        if (_moosPolster) {
                            _baseN = _baseN.add(_begrabe(_moosPolster.kipp, AnazhRealm.MOOS_POLSTER.hoehe));
                            // DIE KUPPE KIPPT DIE NORMALE (B15d, Mikkelsen 2010: n' = n − ∇ₛh aus den Ableitungen des Schirms, wie die
                            // Krume unten): die Flanke der Kappe steht bis 45° (Sättigung 1), die Fuge dazwischen im Hohlschatten
                            const _hp = _moosPolster.hoehe;
                            const _ppx = _Tn.dFdx(_wp),
                                _ppy = _Tn.dFdy(_wp);
                            const _pr1 = _Tn.cross(_ppy, _nWahr),
                                _pr2 = _Tn.cross(_nWahr, _ppx);
                            const _pdet = _Tn.dot(_ppx, _pr1);
                            const _pdetS = _Tn.select(_pdet.lessThan(0), _Tn.min(_pdet, -1e-9), _Tn.max(_pdet, 1e-9));
                            const _pgrad = _pr1
                                .mul(_Tn.dFdx(_hp))
                                .add(_pr2.mul(_Tn.dFdy(_hp)))
                                .div(_pdetS);
                            const _pt = _pgrad.length();
                            _baseN = _Tn.normalize(_baseN).sub(_pgrad.div(_pt.mul(_pt).add(1).sqrt()));
                            _moosPolsterGelesen = true;
                        }
                        const _KS = AnazhRealm.Gesetz("porta:STEIN_GESETZ.kopfstein");
                        const _tiefeStein = _KS.fase * _KS.fall; // der Fall der gebrochenen Kante des Kopfs (m)
                        if (_steinBelag && _steinBelag.kipp)
                            _baseN = _baseN.add(_begrabe(_steinBelag.kipp.mul(_steinBelag.deckung), _tiefeStein));
                        // die Form des Ackers, ohne die Blende des Mikro-Reliefs — unter dünnem Schnee bleibt die Furche lesbar
                        if (_ackerKipp)
                            _baseN = _baseN.add(_begrabe(_ackerKipp, globalThis.__flurCore.FLUR_GESETZ.woelbung.minM));
                        // DIE KRUME KIPPT DIE NORMALE (A129, Mikkelsen 2010: n' = n − ∇ₛh aus den Ableitungen des Schirms, wie die Bühne
                        // worlds/huelle): die Sättigung KRUME_KIPP 0,45 hält den Kipp der Kante eines Aggregats; Stein, Polster und
                        // Schnee decken sie wie das Korn
                        if (_krumeRelief) {
                            let _hk = _krumeRelief.hoehe.mul(_flatGate);
                            if (_steinBelag) _hk = _hk.mul(_Tn.float(1.0).sub(_steinBelag.stein));
                            if (_moosPolster) _hk = _hk.mul(_Tn.float(1.0).sub(_moosPolster.deckung));
                            _kipps++;
                            if (_hDecke) (_begrabene++, (_hk = _hk.mul(_gk.kornUnterDecke(_AT, _schneeDecke))));
                            const KRUME_KIPP = 0.45;
                            const _px = _Tn.dFdx(_wp),
                                _py = _Tn.dFdy(_wp);
                            const _r1 = _Tn.cross(_py, _nWahr),
                                _r2 = _Tn.cross(_nWahr, _px);
                            const _det = _Tn.dot(_px, _r1);
                            const _detS = _Tn.select(_det.lessThan(0), _Tn.min(_det, -1e-9), _Tn.max(_det, 1e-9));
                            const _grad = _r1
                                .mul(_Tn.dFdx(_hk))
                                .add(_r2.mul(_Tn.dFdy(_hk)))
                                .div(_detS);
                            const _t = _grad.length().div(KRUME_KIPP);
                            _baseN = _Tn.normalize(_baseN).sub(_grad.div(_t.mul(_t).add(1).sqrt()));
                        }
                        // DAS KORN DER ERDE (B13 platz8, gelaende-core `kornUnterDecke`, Warren 1982): die Albedo-Blende des Mikro-Reliefs
                        // (`_mikroStoff`) ist ein Kanal derselben Schicht — unter der Decke trägt sie (1 − f) wie die Farbe; bis hier lag das
                        // Korn der Erde über dem Weiß (Mulden im Platz des Schnees ΔL* 5,1 nah)
                        _kipps++;
                        const _mkKorn = _hDecke
                            ? (_begrabene++, _mkK.mul(_gk.kornUnterDecke(_AT, _schneeDecke)))
                            : _mkK;
                        // DER NERV (B13): jeder Kipp lief durch die Decke, und das Pflaster trägt unter voller Decke kein Gewicht —
                        // sonst meldet der Bau den Bruch beim Namen (einmal je Stoff, O(1) auf den Zahlen des Baus)
                        if (_hDecke) {
                            const _bruch = _gk.reliefUnterDeckeHaelt(
                                _kipps,
                                _begrabene,
                                _gk.reliefUnterDecke(_gk.RELIEF_ZAHLEN, 1, _tiefeStein),
                                _tiefeStein
                            );
                            if (_bruch) this._bruchMelden("SCHNEE-RELIEF (stamm/stoff-material.js, B13): " + _bruch);
                        }
                        _mikroH = [_mk.hoehe, _mkKorn];
                    }
                    // DER KÖRPER DER FELSWAND (B19; Mikkelsen 2010 „Bump Mapping Unparametrized Surfaces on the GPU“: n' = n − ∇ₛh,
                    // der Flächengradient aus den Ableitungen des Schirms, ohne Tangenten): Rippe und Kehle der Bänke (Ramsay 1974),
                    // Versatz der Schollen und Rinnen kippen die Normale; bis hier stand die Wand des Spiels als glatte Haut.
                    // Die Neigung des Kipps hält `FELS_RELIEF_KIPP` (eine Kante der Scholle ist im Pixel ein Sprung, kein Gradient).
                    if (_felsRelief) {
                        const _h = _felsRelief.hoehe;
                        const _px = _Tn.dFdx(_Tn.positionWorld),
                            _py = _Tn.dFdy(_Tn.positionWorld);
                        const _r1 = _Tn.cross(_py, _nWahr),
                            _r2 = _Tn.cross(_nWahr, _px);
                        const _det = _Tn.dot(_px, _r1);
                        const _detS = _Tn.select(_det.lessThan(0), _Tn.min(_det, -1e-9), _Tn.max(_det, 1e-9));
                        const _grad = _r1
                            .mul(_Tn.dFdx(_h))
                            .add(_r2.mul(_Tn.dFdy(_h)))
                            .div(_detS);
                        const _kappe = _Tn.min(
                            1,
                            _Tn.float(AnazhRealm.FELS_RELIEF_KIPP).div(_Tn.max(_grad.length(), 1e-6))
                        );
                        _baseN = _Tn.normalize(_baseN).sub(_grad.mul(_kappe));
                        _felsReliefGelesen = true;
                    }
                    // DIE PFÜTZE (wetter.K2, `_pfuetzeKnoten`): ihr Spiegel steht waagrecht über der Mulde, im Regen kippen ihn die
                    // Ringe der Tropfen — die Normale des Bodens geht mit ihrer Deckung in die des Wassers über
                    if (opts.geomorph) {
                        const _pf = this._pfuetzeKnoten();
                        _baseN = _Tn.mix(_Tn.normalize(_baseN), _Tn.vec3(_pf.welle.x, 1, _pf.welle.y), _pf.deckung);
                    }
                    // normalNode ist VIEW-space (NodeMaterial.setupNormal → normalView): die geflattete Welt-Normale
                    // über die Kamera-Matrix. Bis 05.10. stand sie roh als Welt-Normale darin — die Licht-Normale des
                    // Bodens kippte mit der Kamera-Neigung, und `normalWorld` (= normalView zurück in die Welt) las aus
                    // 45 m senkrecht von oben eine Wand: die flache Wiese wurde Fels (Linse 05.10., echte GPU).
                    // Welt → Sicht ist MATRIX.transformDirection(n) (= V·n, three's transformNormalToView);
                    // n.transformDirection(MATRIX) rechnet Vᵀ·n (Sicht → Welt, three's normalWorld) und verdoppelte den
                    // Fehler (Normal-Sonde 06.10.: Kugel-Pixel 24 Grauwerte neben three's eigener Normale).
                    mat.normalNode = _Tn.cameraViewMatrix.transformDirection(_Tn.normalize(_baseN));
                    // DIE ZUWENDUNG DES SCHATTENS (1110-5, die Hang-Akne): die 2,5D-Lichtung schattiert jede Fläche, als sähe
                    // sie senkrecht zum Himmel — ob die Sonne sie trifft, entschied am Terminator allein der Schatten-Test, und
                    // der rauscht dort (der Normal-Versatz folgt der geflatteten Normale, nicht der Fläche). Gemessen an einer
                    // ebenen 30°-Rampe im Software-Holz (holz voll), Sonne 22° aus Azimut 45°, N·L −0,002: 11,7 % der Rampe
                    // fleckig gegen 0,2 % ohne Schatten (gate:schatten-terminator). Jetzt trägt der empfangene Schatten die Zuwendung der WAHREN
                    // Normale (dieselbe, aus der die Lichtung mischt) zur Richtung des aktiven Körpers: abgewandt im Schatten,
                    // der Saum am Terminator (N·L 0 … `zuwendungSaum`, ~5° Sonne) weich.
                    const _zu = _Tn.smoothstep(
                        _Tn.float(0.0),
                        _Tn.float(AnazhRealm.SCHATTEN_KASKADE.zuwendungSaum),
                        _Tn.dot(_Tn.normalize(_nWahr), this._windUniformsEnsure().uSunDir)
                    );
                    mat.receivedShadowNode = (schatten) => schatten.mul(_zu);
                }
            } catch (_e) {
                throw this._stoffBruch("die Boden-Normale (Flatten · Relief · Zuwendung)", _e);
            }
            // DIE HIMMELS-SICHT als Verdeckung: das Himmels-Licht (Umgebung, Hemi, Ambient) erreicht nur, was den Himmel
            // sieht — r184 multipliziert `aoNode` in das indirekte Licht (diffus und Glanz). Dazu die Kontakt-Verdeckung der
            // Dinge auf ihm (schatten.K3, `_kontaktVerdeckung`: der Fuß, der Sockel, der Stamm nehmen dem Boden den Himmel).
            // DER GRUND DER WIESE (material.K2): wo der Boden Halme trägt (`_wieseGrund`), sieht er den Himmel wie der Fuß des Halms
            // über ihm — das Narben-Gesetz (`halmNarbe`, Monsi & Saeki: exp(−kHimmel · Λ) mit der Narbe am Fuß `NAH_WIESE.fussNarbe`)
            // ist die Untergrenze seiner Kontakt-Verdeckung. Der Kontakt-Pass zählt jeden Halm vor dem Boden als undurchsichtige
            // Wand (Radeon, Mess-Wiese Ego auf 1 m: 37 % der 8×8-Blöcke des Bodens unter Luma 10, der Halm-Fuß daneben 27 % Himmel); die
            // Wand und der Leib darüber hinaus verdecken wie bisher (das Maximum hebt nur, wo der Pass unter der Narbe liegt).
            if (opts.himmelsSicht) {
                const _Tg = THREE.TSL;
                let _kontakt = this._kontaktVerdeckung();
                if (_wieseGrund) {
                    const _narbe = globalThis.__phytoCore.halmNarbe(
                        AnazhRealm._windTsl(_Tg),
                        _Tg.float(AnazhRealm.NAH_WIESE.fussNarbe),
                        _Tg.float(1.0)
                    ).himmel;
                    // JENSEITS DER ÜBERGABE (w28-wiese-schale) steht der Grund für die Krone des Bestands, nicht für den Fuß unter
                    // gezeichneten Halmen: die Narbe weicht dort dem offenen Himmel (dasselbe Band wie das Relief, radius/2 … radius)
                    const _nwR = AnazhRealm.NAH_WIESE.radius;
                    const _ueber = _Tg.smoothstep(
                        _Tg.float(_nwR * 0.5),
                        _Tg.float(_nwR),
                        _Tg.positionWorld.sub(_Tg.cameraPosition).length()
                    );
                    _kontakt = _Tg.max(_kontakt, _Tg.mix(_narbe, _Tg.float(1.0), _ueber).mul(_wieseGrund));
                }
                // die Fuge des Moos-Polsters sieht nur einen Teil des Himmels — für Diffus UND Glanz (Lagarde & de Rousiers 2014:
                // bei Rauheit ≥ 0,9 ist die Spiegel-Verdeckung = AO); im Albedo lag sie nur unter dem Diffus, der Himmels-Glanz
                // (F0 0,04, neutral-blau) lag ungedämpft über dem Gelb des Polsters (B15a, Nerv `moosHohlHaelt`)
                if (_moosHohl) _kontakt = _kontakt.mul(_moosHohl);
                _moosHohlGelesen = !!_moosHohl;
                // Himmels-Sicht und Kontakt als Minimum (`bodenHimmel`, A139), der Nerv rechnet dieselbe Verbindung
                const _schatten = AnazhRealm.schattenHimmelHaelt(AnazhRealm.bodenHimmel);
                if (_schatten && !AnazhRealm._schattenHimmelGemeldet) {
                    AnazhRealm._schattenHimmelGemeldet = true;
                    this._bruchMelden(`LICHT: der Schatten unter Kronen verliert den Himmel — ${_schatten} · Täter: stamm/stoff-material.js (bodenHimmel)`, new Error("schatten-himmel")); // prettier-ignore
                }
                mat.aoNode = AnazhRealm.bodenHimmel(this._bodenStufenKnoten().himmel, _kontakt, _Tg.min);
            } else if (_moosHohl) {
                // ein Stoff ohne Himmels-Sicht der Stufen trägt die Fuge des Polsters doch: sie allein verdeckt den Himmel
                mat.aoNode = mat.aoNode ? mat.aoNode.mul(_moosHohl) : _moosHohl;
                _moosHohlGelesen = true;
            }
            // DAS WASSER DES RINGS spiegelt den Himmel schon im Leuchten (`_fernWasserBlickNode`: Himmel × Schlick); der Umgebungs-Glanz
            // der PBR fiele auf ihm doppelt (Karis 2014 DFG: Rauheit 0,9, n·v 0,21 → 0,019 × Himmel ≈ +0,011 linear, der graue Sprung
            // an der 8-km-Kante zum Feld-Pass, der ihn nicht trägt) — der Wasser-Anteil verdeckt das indirekte Licht ganz.
            if (_ringNass) mat.aoNode = (mat.aoNode || THREE.TSL.float(1.0)).mul(THREE.TSL.float(1.0).sub(_ringNass));
            const _hohlBruch = AnazhRealm.moosHohlHaelt(_moosHohl, _moosHohlGelesen);
            if (_hohlBruch) this._bruchMelden(_hohlBruch);
            const _felsBruch = AnazhRealm.felsReliefHaelt(_felsRelief, _felsReliefGelesen);
            if (_felsBruch) this._bruchMelden(_felsBruch);
            const _polsterBruch = AnazhRealm.moosReliefHaelt(_moosPolster, _moosPolsterGelesen);
            if (_polsterBruch) this._bruchMelden(_polsterBruch);
            const _nameBruch = AnazhRealm.fnNameHaelt(AnazhRealm._fnName("felsFein"), globalThis.__stoffFnVorher);
            if (_nameBruch) this._bruchMelden(_nameBruch);
            if (_mikroH) this._mikroStoff(THREE.TSL, mat, ..._mikroH, "erde");
            // DAS LICHT DES AUGES (K02a, K15, K11 — `_dayNightApplyAugenLicht`, `AUGEN_LICHT`) ist ein Platz des Licht-Pools mit
            // Himmels-Ersatz: es trägt nur, wo der Himmel fehlt — der Boden reicht dem Pool seine Himmels-Sicht (`aHimmel`) unten
            // durch `_leuchtStoff`, ein Stoff ohne Himmels-Sicht gilt als offen (er trägt das Himmels-Licht ganz).
            // DER GEOMORPH DES BODENS (K51-2, CDLOD): jeder Vertex wandert im Übergangs-Band seiner Stufe stetig auf sein Ziel im
            // Netz der nächst gröberen Stufe (`aMorphTarget`, `stufeZiel`), an der Grenze `bis` liegt er ganz auf ihr — dort
            // wechselt der Chunk (`_voxelChunkLodFor`), deckungsgleich. `aMorphWeight` trägt den Morph-Code 2 · Stufe + Naht
            // (`_morphCode`): die Naht (T2, die Grenz-Zeile am gröberen Nachbarn) und das Stufen-Gewicht vereinen sich zu
            // Naht + Stufe − Naht · Stufe. Der CPU-Spiegel ist `_morphFaktor` (Boden-Leser, Sprung-Linse).
            if (opts.geomorph) {
                try {
                    const _Tm = THREE.TSL;
                    const _aum = this._ensureAtmoUniforms();
                    {
                        const _tgt = _Tm.attribute("aMorphTarget", "vec3");
                        const _f = this._bodenStufenKnoten().f;
                        void _aum;
                        mat.positionNode = _Tm.positionLocal.add(_tgt.sub(_Tm.positionLocal).mul(_f));
                    }
                } catch (_e) {
                    throw this._stoffBruch("der Geomorph des Bodens", _e);
                }
            }
            // DAS DACH DES WALDS (B6, `_fernDachLift`): der Boden mit Wege-Karte — Chunk und Fern-Ring, derselbe Stoff — steht, wo
            // kein echter Wald zeichnet, um die Höhe des Walds im Blick über dem Grund (nach dem Geomorph: er hebt die Lage, die er
            // morpht); der Ring reicht sein Dach je Ecke (`opts.dachVertex`)
            if (opts.wegeKarte === true) {
                try {
                    const _Tl = THREE.TSL;
                    const _hub = this._fernDachLift(_Tl, opts.dachVertex || null);
                    mat.positionNode = (mat.positionNode || _Tl.positionLocal).add(_Tl.vec3(0, _hub, 0));
                } catch (_e) {
                    throw this._stoffBruch("das Dach des Walds im Boden", _e);
                }
            }
        }
        // Die geteilte Vegetations-Antwort (Wind-Sway + Instance-Tint + Subsurface-Backlit) wie in Toon.
        // Laub (pflanzenStoff) trägt die Vertex-Farbe EINMAL im colorNode; die Instanz-Farbe multipliziert die Pipeline.
        this._applyVegetationResponse(mat, opts);
        // das Leuchtquellen-Gesetz: der Licht-Pool im Leuchten des Stoffs (K11), der Boden mit seiner Himmels-Sicht
        if (opts.pflanzenStoff && !opts.bark) mat.userData.poren = AnazhRealm.NAESSE.poren.foliage; // das Laub trägt Wachs
        // der Boden: Erde (die Poren seines Stoffs, aus denen auch der Film verdunstet, `_trockenRate`), und in seinen Mulden
        // steht der Regen (`_pfuetzeKnoten`)
        if (opts.geomorph) Object.assign(mat.userData, { poren: AnazhRealm.NAESSE.poren.erde, pfuetze: true });
        this._leuchtStoff(mat, null, opts.himmelsSicht ? this._bodenStufenKnoten().himmel : null, !!opts.fernOrt);
        // Marker für das Test-Band (kein semantisches Verhalten)
        mat.userData = mat.userData || {};
        mat.userData.isPbrMaterial = true;
        mat.userData.pbrRoughness = params.roughness;
        mat.userData.pbrMetalness = params.metalness;
        // DER STOFF TRÄGT SEINE EINGABE (`_werkStoffNeu`, der heiße Weg jedes Werk-Stoffs): die Eingabe des Baus und die Knoten, die er
        // schrieb — nicht aufzählbar (`Material.copy` klont userData über JSON). Das Verzeichnis hält ihn schwach, sein Abschied streicht ihn
        Object.defineProperty(mat.userData, "pbrBau", { value: { opts, plaetze: AnazhRealm._stoffPlaetze(mat) }, writable: true, configurable: true }); // prettier-ignore
        const V = this._werkStoffe || (this._werkStoffe = new Set());
        const ref = new WeakRef(mat);
        V.add(ref);
        mat.addEventListener("dispose", () => V.delete(ref));
        return mat;
    }

    // die Knoten-Plätze eines Stoffs (`colorNode`, `roughnessNode` …), die er trägt — was der Bau schrieb
    static _stoffPlaetze(mat) {
        const o = {};
        for (const p of Object.keys(mat)) if (p.endsWith("Node") && mat[p] != null) o[p] = mat[p];
        return o;
    }

    // DIE KNOTEN DES STUFEN-MORPHS (K51-2, CDLOD) — EIN Satz für den Boden-Stoff (Lage, Normale, Stoff-Farbe, Himmels-Sicht,
    // Schutt). Der Satz trägt je Vertex in der vierten Komponente: die Farbe den Morph-Code (2 · Stufe + Naht, `_morphCode`), das
    // Normal-Ziel die Himmels-Sicht, das Farb-Ziel den Schutt (`_chunkSatzArt` boden). Der Faktor f = (Naht + w − Naht · w) ·
    // geomorph, w = smoothstep(bis − band, bis, d), d der Abstand der Stufen (`_stufeAbstand`: Chebyshev in XZ zum Auge der Stufen
    // `stufeAuge` mit seiner Höhe `stufeHoehe`), `bis` die Grenze am Schirm (`stufeBis`, `_bodenStufeBis`); Lage, Normale und
    // Farbe wandern mit demselben f zum Ziel der gröberen Stufe — am Wechsel deckungsgleich. CPU-Spiegel: `_morphFaktor`.
    _bodenStufenKnoten() {
        if (this._bodenStufenK) return this._bodenStufenK;
        const T = THREE.TSL;
        const U = this._ensureAtmoUniforms();
        const farbe4 = T.attribute("color", "vec4");
        const code = farbe4.w;
        const L = code.mul(0.5).floor();
        const s = code.sub(L.mul(2.0));
        const ST = AnazhRealm.BODEN_STUFEN.stufen;
        const je = (a, b, c) => T.select(L.lessThan(0.5), a, T.select(L.lessThan(1.5), b, c));
        const bis = je(U.stufeBis.x, U.stufeBis.y, U.stufeBis.z);
        const band = je(T.float(ST[0].band), T.float(ST[1].band), T.float(ST[2].band));
        const rel = T.positionLocal.xz.sub(U.stufeAuge).abs();
        const abstand = T.vec2(T.max(rel.x, rel.y), U.stufeHoehe).length();
        const w = T.smoothstep(bis.sub(band), bis, abstand);
        const f = U.geomorph.mul(s.add(w).sub(s.mul(w)));
        const nZ4 = T.attribute("aNormalZiel", "vec4");
        const fZ4 = T.attribute("aFarbeZiel", "vec4");
        const nLokal = T.normalize(T.mix(T.normalGeometry, nZ4.xyz, f));
        // die Mulde des Gesetzes (wetter.K2) liegt in der vierten Komponente der Normale (snorm8x4, `BODEN_SATZ_ATTR`). r184 teilt
        // jeden Attribut-Knoten nach seinem NAMEN (`AttributeNode.getHash`, `Node.build` → `getShared`, gelesen im Vendor): der
        // zuerst gebaute Knoten „normal" ist `normalGeometry` (vec3), ein zweiter `attribute("normal", "vec4")` las bis
        // w15-pfuetze dessen Varying als vec4(n, 1.0).w — die Mulde war auf der GPU überall 1. Ihr Knoten trägt darum einen
        // eigenen Schlüssel: dieselbe Vertex-Eingabe (vec4 nach dem Puffer), sein eigener Weg.
        const normal4 = T.attribute("normal", "vec4");
        normal4.getHash = () => "normal:vec4";
        // DAS BODENPROFIL JE FRAGMENT (relief5, gelaende-core `BODEN_PROFIL`): die Mulde trägt im Schnitt eines Edits die Tiefe
        // unter der Fläche des Gesetzes (−t/codeM, `editAnschnitt`); linear über das Dreieck ist sie je Fragment genau (die Fläche
        // ist auf 1,8 m eben). Die Decke endet bei 4–12 cm, das Ah (bis `ahM`) ist der Bv des Vertex durch seinen Unterboden-Faktor
        // (`ERDE_KLIMA.unterboden`: Bv = Ah × u) — die Kante 18 cm zeichnet das Fragment, nie das Netz.
        const BP = globalThis.__gelaendeCore.BODEN_PROFIL;
        const tief = T.min(normal4.w, 0).negate().mul(BP.codeM);
        const decke = T.float(1).sub(T.smoothstep(BP.deckeM[0], BP.deckeM[1], tief));
        const ub = globalThis.__gelaendeCore.ERDE_KLIMA.unterboden;
        const ah = T.float(1)
            .sub(decke)
            .mul(T.float(1).sub(T.smoothstep(BP.ahM - 0.015, BP.ahM + 0.015, tief)));
        const ahFaktor = T.mix(T.vec3(1, 1, 1), T.vec3(1 / ub[0], 1 / ub[1], 1 / ub[2]), ah);
        // die Decke im Rand eines Edits (die Mulde trägt dort mindestens eine Stufe Tiefe): sie bleibt begehbar, auch wo die
        // Normale des groben Netzes über die Kante kippt — bis hier zog die Hang-Wache des Belags (`_wegeBodenFarbe`) das
        // Pflaster 1–1,8 m vor der Wand ab (Markt −54/−184: ein Ring ohne Belag um die Grube)
        const randDecke = decke.mul(T.float(1).sub(T.step(-0.5 / 127, normal4.w)));
        // DER FELS IM SCHNITT IST DER R (relief6, gelaende-core `bodenSchnitt`): unter der Decke trägt die Wand Bänke und Klüfte
        // erst ab der Grenze zum Fels (cvM ± `grenzeCvR`) — Ah, Bv und Cv sind Boden, nie Gestein, wie steil die Wand auch ist;
        // bis hier legte die Steile das Fein des Fels über jedes Band der Wand
        const felsProfil = T.mix(T.smoothstep(BP.cvM - BP.grenzeCvR, BP.cvM + BP.grenzeCvR, tief), T.float(1), decke);
        // DER SCHNEE IST EIN WERT DES STOFFS (schnee2): die Ecke trägt nur die Zunge der Grenze (`aZunge`, gelaende-core
        // `schneeZunge` — Mulden und Rücken, fest), die Grenze in Welt-Höhe ist EIN Uniform (`eisSchnee`: Beginn und volle Decke,
        // Schreiber `_eisSchneeBand`, dasselbe Band trägt das Eis) — Schnee = glatt(Band, y + Zunge), bit-gleich zum Kern
        // `schnee`. Ein Sprung der Jahreszeit schreibt das Band, das erste Bild trägt den Schnee, den die Welt dort kalt trägt;
        // kein Chunk baut neu (Epic 2024, Material Parameter Collection: ein Schreiben, jeder Stoff folgt ohne Neubau). Er liegt,
        // wo der Grund liegt: der Fels der Steile, der Schutt und die Höhle tragen ihn nicht (das Gewicht des Fels-Stoffs, gelaende-
        // core `felsStoff`: max(1 − Himmel, Steile + Schutt)), wie bis hier, als die Farbe ihn vor dem Fels trug. Die Decke ist ein
        // GEWICHT (`schnee`), die Farbe trägt sie nicht: der Stoff legt sie über den Belag der Wege-Karte (`_schneeUeberBelag`).
        const HU = this._hydroUniformen();
        if (!HU || !HU.eisSchnee)
            throw new Error("Boden-Stoff: das Band des Schnees fehlt (hydroSurfaceUniforms.eisSchnee)");
        const FF = globalThis.__gelaendeCore.FELS_FREI_ST;
        const schneeAnteil = T.smoothstep(
            HU.eisSchnee.x,
            HU.eisSchnee.y,
            T.positionWorld.y.add(T.attribute("aZunge", "float"))
        );
        const felsW = T.max(
            T.float(1).sub(nZ4.w),
            T.smoothstep(FF[0], FF[1], T.float(1).sub(nLokal.y)).add(fZ4.w)
        ).clamp(0, 1);
        // DER SCHNEE WEICHT UNTER DER DECKE (A12, zweite Hälfte; EN 1991-1-3: der Schnee liegt auf dem Dach, der Grund darunter trägt
        // keinen): das Gewicht × die Überdachung (`_offenerHimmel`: die Reihe der Decken im Umkreis, das Gesetz des Kerns
        // `unterDeckeGesetz`) — dieselbe Funktion, die Boden-Leser, Tritt und Stand auf der CPU lesen (`_schneeAm`, `_offenAm`). Sie
        // läuft nur, wo Weiß läge (der Zweig): im Sommer und unter der Grenze zahlt kein Fragment sie. Bis hier lag das Weiß unter
        // jedem Stand und in jedem Grundriss (Markt der Meister-Welt im Winter: 1029 von 1029 Punkten unter 21 Decken).
        const schneeRoh = schneeAnteil.mul(T.float(1).sub(felsW)).toVar();
        const schnee = T.select(
            schneeRoh.greaterThan(0),
            schneeRoh.mul(this._offenerHimmel(T, T.positionWorld)),
            T.float(0)
        ).toVar();
        this._bodenStufenK = {
            f,
            abstand,
            farbe: T.mix(farbe4.xyz, fZ4.xyz, f).mul(ahFaktor),
            schnee,
            normalWelt: T.normalize(T.modelNormalMatrix.mul(nLokal)),
            himmel: nZ4.w,
            schutt: fZ4.w,
            // das Moos des Gesetzes je Ecke (gelaende-core `felsStoff` `moosW` = Teppich × (1 − Fels), B15): die Wiese liest
            // Grün × (1 − Moos) — das grüne Polster ist nie Gras
            moos: T.attribute("aMoos", "float"),
            // die Mulde des Gesetzes (wetter.K2, gelaende-core `muldeEcken`) in der vierten Komponente der Normale
            mulde: normal4.w,
            // die Decke (relief4, relief5): 1 auf der Fläche des Gesetzes, 0 im Schnitt eines Edits ab 12 cm Tiefe
            decke,
            randDecke,
            // der Anteil des Fels an der Steile: 1 auf der Fläche, im Schnitt 0 bis zum R
            felsProfil,
            // die Tiefe unter der Fläche des Gesetzes je Fragment und die Farbe der Ecke vor dem Geomorph (das Korn des Schnitts,
            // `_schnittKorn`, rechnet relativ zu ihr)
            tief,
            farbeEcke: farbe4.xyz,
        };
        return this._bodenStufenK;
    }

    // DAS LEUCHTQUELLEN-GESETZ IM STOFF (K11): JEDER beleuchtete Stoff der Welt trägt den Licht-Pool als Term seines Leuchtens
    // — der Stoff-Bau `_buildPbrNodeMaterial` (und mit ihm jeder Toon-Aufruf), der Foundry-Stoff `_foundryTreeMaterial` und
    // jeder Stoff, den eine Schicht selbst baut (Gras, Fern-Ring, Sockel, Wege und Zaun, Rauch, Schatten-Zwilling, Vorschau);
    // die Wand: die S0-Probe der Mess-Bühne (Zensus der Bauer im Stamm UND jedes beleuchteten Stoffs der Szene). Ein Stoff, dessen
    // Gesetzbuch ein Datum mit Zeitplan stempelt (`mp.licht`: "fenster" am fachwerk `glas`, "laterne" am `laternenglas`),
    // glüht in der Glut SEINES Datums (`atmoUniforms.lichtGlut[licht]`, Farbe aus `kelvin` × Zeitplan); die Glut selbst (Seh-Klasse glut, das Leucht-Gesetz) ist Quelle und liest den Pool nicht.
    // `himmel` (ein Knoten 0…1, der Boden: `aHimmel`) ist die Himmels-Sicht der Fläche — ein Platz mit Himmels-Ersatz (das
    // Licht des Auges) trägt nur, wo sie fehlt; ohne sie gilt der Stoff als offen. KEIN Szenen-Licht: r184 sammelt jedes
    // Szenen-Licht in den Licht-Hash jedes beleuchteten Stoffs und rechnet seine BRDF auch auf Stärke 0 — der Pool ist eine
    // feste Zahl geteilter Uniforms ab dem Boot (EIN Schreiber `_leuchtTakt`), ein Wechsel der Quellen baut kein Programm.
    // EIN KNOTEN JE GRAPH (1310-18): dasselbe Leuchten über derselben Basis (dem Leucht-Knoten des Stoffs oder r184s
    // `materialEmissive`), demselben Zeitplan und derselben Himmels-Sicht ist DERSELBE Knoten — Stoffe mit geteiltem Graphen
    // (`_foundryTreeMaterial`) teilen so auch ihr Leuchten und mit ihm ihr Programm (r184 schlüsselt nach der Knoten-Identität).
    // `fern` (der Fern-Ring): der Pool OHNE die Licht-Karte — ihr Gitter reicht `LICHT_KARTE.texel` × `zelleM` ÷ 2 (128 m) um das
    // Auge, der Ring ist Horizont und Deckel eines ungebauten Chunks; was er nicht hat, trägt er nicht. Mit der Karte trug sein
    // Fragment im GL-Rückfall 17 Sampler-Einheiten (Grenze 16, gate:webgl-probe W5/W6: zwei Programme linkten nicht, GTX 1050).
    _leuchtStoff(mat, mp, himmel, fern) {
        if (!mat || mat.isNodeMaterial !== true) throw new Error("_leuchtStoff: kein Knoten-Stoff");
        const Te = THREE.TSL;
        const atmo = this._ensureAtmoUniforms();
        mat.userData = mat.userData || {};
        if (mp && (mp.seh === "glut" || mp.leucht > 0)) {
            mat.userData.lichtPool = "quelle";
            return mat;
        }
        this._naesseImStoff(mat, himmel);
        // EIN KNOTEN JE GRAPH UND DATUM: das Leuchten haengt an der Basis, der Himmels-Sicht und dem Licht-Datum des Stoffs
        // (`mp.licht`, fachwerk LICHT_GESETZ) — ohne Datum glueht der Stoff nur im Pool
        const ohne = this._leuchtOhne || (this._leuchtOhne = {});
        const jeBasis = this._leuchtKnoten || (this._leuchtKnoten = new WeakMap());
        const basis = mat.emissiveNode || ohne;
        if (!jeBasis.has(basis)) jeBasis.set(basis, new WeakMap());
        const jeHimmel = jeBasis.get(basis);
        if (!jeHimmel.has(himmel || ohne)) jeHimmel.set(himmel || ohne, {});
        const knoten = jeHimmel.get(himmel || ohne);
        const licht = mp && mp.licht ? String(mp.licht) : "";
        const fach = fern ? `${licht}|fern` : licht;
        if (!knoten[fach]) {
            let em = mat.emissiveNode ? Te.vec3(mat.emissiveNode) : Te.materialEmissive;
            if (licht) {
                const glut = atmo.lichtGlut[licht];
                if (!glut) throw new Error(`_leuchtStoff: das Licht-Datum „${licht}“ fehlt im Leuchtquellen-Gesetz`);
                // die Leuchtdichte des Datums steht GANZ im Bild: das Gesetz der Scheibe (`__weltLicht.scheibe`) teilt das
                // Fragment durch seine Blende — bis fahrzeug-gestalt teilte hier jedes Datum durch die Deckkraft (0,42), und im
                // Bau-Satz (Deckkraft je Ecke, `materialOpacity` 1) trug das Fenster 42 % seiner cd/m². Ein Datum an einem Stoff,
                // der keine Scheibe ist, bricht laut. DAS GLAS EINER LEUCHTE (nacht-lichter, Datum mit
                // `glasStreu`): die Glut ist seine Leuchtdichte je Luma der Vertex-Farbe (`_leuchtFlaeche`), die Ecke trägt im Ton
                // die Bestrahlung ihrer Flamme (fachwerk `laterneGlasTon`) — die Scheibe ist in der Mitte hell, an der Ecke 3 EV
                // dunkler. Bis hier stand der Kopf flach in 640 cd/m² (nachts das Glas als ein Fleck Orange).
                const LGl = globalThis.__fachwerkCore.LICHT_GESETZ[licht];
                const jeEcke =
                    LGl && LGl.glasStreu > 0
                        ? glut.mul(Te.dot(Te.attribute("color", "vec3"), Te.vec3(0.2126, 0.7152, 0.0722)))
                        : glut;
                if (!mat.userData.scheibe)
                    throw new Error(
                        `_leuchtStoff: das Licht-Datum „${licht}“ an einem Stoff, der keine Scheibe ist (Seh-Klasse glas, Deckkraft < 1)`
                    );
                em = em.add(jeEcke);
            }
            knoten[fach] = em.add(this._lichtPoolTerm(Te, atmo, himmel || null, !!fern));
        }
        mat.emissiveNode = knoten[fach];
        mat.userData.lichtPool = true;
        return mat;
    }

    // DIE NÄSSE IM STOFF (wetter.K2) — an der Engstelle jedes beleuchteten Welt-Stoffs (`_leuchtStoff`: Boden, Fern-Ring, Fels,
    // Werk, Studio- und Satz-Stoff, Gras, Wege): das Gesetz nasser Oberflächen (`_naesseGesetz`) mit dem Gewicht w = Nässe der
    // Welt (`atmoUniforms.naesse`, EIN Schreiber `_naesseTakt`) × Himmels-Sicht (unter einer Decke des Dach-Pools 0, am Boden ×
    // `aHimmel`) × Poren der Art (`NAESSE.poren`, Laub und Haut tragen Wachs bzw. Fett). Durchsichtiges (Glas, Rauch) bleibt;
    // die Ausschnitt-Alpha bleibt in colorNode.a (Lehre 26). Die Albedo des Gesetzes ist die ganze Farbe: trägt sie r184 nach dem
    // colorNode mit (die Instanz-Farbe des Zauns), nennt der Stoff den Faktor in `userData.naesseFarbe`. EIN KNOTEN JE GRAPH: dieselbe Farbe, Rauheit, Metall-Quelle,
    // Himmels-Sicht und Poren-Zahl ergeben DENSELBEN Knoten — Stoffe einer Studio-Signatur behalten ihr Programm.
    _naesseImStoff(mat, himmel) {
        const ud = mat.userData || {};
        const poren = ud.poren ?? AnazhRealm.NAESSE.poren[ud.foundryKind] ?? 1;
        if (mat.transparent || ud.shadowTwin || !(poren > 0)) return;
        const T = THREE.TSL;
        const pfuetze = ud.pfuetze ? this._pfuetzeKnoten().deckung : null;
        const quellen = [mat.colorNode, mat.roughnessNode, mat.metalnessNode, himmel, ud.naesseFarbe, pfuetze];
        const schluessel = quellen.map((n) => (n ? n.id : "-")).join("|") + "|" + poren;
        const karte = this._naesseKnoten || (this._naesseKnoten = new Map());
        if (!karte.has(schluessel)) {
            const farbe = mat.colorNode || T.vec4(T.materialColor, 1);
            const w = this._naesseOrtKnoten(T) // der Film am Ort (stadtklima#1): im Schatten der Häuser nass länger
                .mul(this._naesseHimmel(T))
                .mul(himmel ? T.float(poren).mul(himmel) : T.float(poren));
            const A = { k: (n) => T.float(n), mul: (a, b) => a.mul(b), sub: (a, b) => a.sub(b), mix: T.mix };
            const n = AnazhRealm._naesseGesetz(
                A,
                ud.naesseFarbe ? farbe.rgb.mul(ud.naesseFarbe) : farbe.rgb,
                mat.roughnessNode || T.materialRoughness,
                mat.metalnessNode || T.materialMetalness,
                w,
                pfuetze
            );
            karte.set(schluessel, { farbe: T.vec4(farbe.rgb.mul(n.faktor), farbe.a), rauh: n.rauh });
        }
        const k = karte.get(schluessel);
        mat.colorNode = k.farbe;
        mat.roughnessNode = k.rauh;
    }

    // DIE PFÜTZE IM BODEN-STOFF (wetter.K2) — EIN Satz Knoten: die Mulde des Gesetzes (die vierte Komponente der Normale im
    // Boden-Satz, `_bodenStufenKnoten`) unter dem Pfützen-Gesetz (`_pfuetzeGesetz`) mit dem Film der Welt (`atmoUniforms.naesse`)
    // und der Nähe zum Auge der Stufen (`PFUETZE.fernM`), × die Himmels-Sicht des Bodens und des Dach-Pools (unter einer Decke
    // regnet es nicht) → `deckung`. Das Gesetz ist affin in der Mulde: die ECKE rechnet es (EIN Varying), das Fragment klemmt nur —
    // dieselbe Kante, ohne Rechnung im Pixel. `welle` die Neigung der Tropfen-Ringe (x, z) im Regen (`atmoUniforms.regen`): je
    // Zelle ein Tropfen an einem Ort und in einem Takt aus ihrem Gitter-Hash (drei Zahlen aus EINER Ziehung, reine Arithmetik —
    // kein Fn-Rumpf im Graph, RAUSCH-GESETZ (B)), sein Ring läuft bis `welle.radius` und verebbt. Leser: die Normale und der Stoff
    // (`_naesseImStoff`) des Bodens.
    _pfuetzeKnoten() {
        if (this._pfuetzeK) return this._pfuetzeK;
        const T = THREE.TSL;
        const U = this._ensureAtmoUniforms();
        const P = AnazhRealm.PFUETZE;
        const B = this._bodenStufenKnoten();
        const A = {
            k: T.float,
            mul: (a, b) => a.mul(b),
            sub: (a, b) => a.sub(b),
            max: T.max,
            klemm: (x) => x.clamp(0, 1),
            ecke: (x) => T.varying(x),
        };
        const nah = T.float(1).sub(T.smoothstep(P.fernM[0], P.fernM[1], B.abstand));
        // der Film AM ORT (stadtklima#1, `_naesseOrtKnoten`): im Schatten der Häuser trocknet die Pfütze später
        const deckung = AnazhRealm._pfuetzeGesetz(A, B.mulde, this._naesseOrtKnoten(T), nah)
            .deckung.mul(B.himmel)
            .mul(this._naesseHimmel(T));
        const W = P.welle;
        const q = T.positionWorld.xz.mul(1 / W.zelleM);
        // der Gitter-Hash der Zelle (Hoskins, „Hash without Sine" hash33): x, y die Lage des Tropfens, z sein Takt
        const z = T.fract(q.floor().xyx.mul(T.vec3(0.1031, 0.103, 0.0973)));
        const z3 = z.add(T.dot(z, z.yzx.add(33.33)));
        const h = T.fract(z3.xxy.add(z3.yzz).mul(z3.zyx));
        const t = T.fract(this._windUniformsEnsure().uWindTime.mul(W.takt).add(h.z));
        const d = q.fract().sub(h.xy.mul(0.5).add(0.25));
        const r = d.length().max(1e-4);
        const vorn = r.sub(t.mul(W.radius / W.zelleM));
        const ring = T.sin(vorn.mul(W.wellen))
            .mul(T.float(1).sub(t))
            .mul(T.float(1).sub(T.smoothstep(0, 0.18, vorn.abs())));
        this._pfuetzeK = { deckung, welle: d.mul(ring.mul(W.hub).mul(U.regen).div(r)) };
        return this._pfuetzeK;
    }

    // DAS GESETZ NASSER OBERFLÄCHEN wohnt im Kern (schmiede-core `STOFF_GESETZ.nass`, Lekner & Dorf 1988; seit einheit 6 — jeder
    // Faden und jedes Studio liest dieselbe Formel über `stoffBild`): über einer Algebra A (k · mul · sub · mix) TSL-Knoten im
    // Stoff (`_naesseImStoff`), Zahlen in der Linse (`werkbank licht --naesse`). Hier nur, was der Wirt trägt: DIE PFÜTZE
    // (`pfuetze`, ihre Deckung 0 … 1, `_pfuetzeGesetz`) — unter ihr ist der Boden ganz getränkt (der Kern), ihr Spiegel ist Wasser
    // (`PFUETZE.rauh`).
    static _naesseGesetz(A, albedo, rauh, metall, w, pfuetze) {
        const n = globalThis.__schmiedeCore.STOFF_GESETZ.nass(A, albedo, rauh, metall, w, pfuetze);
        return pfuetze != null ? { faktor: n.faktor, rauh: A.mix(n.rauh, A.k(AnazhRealm.PFUETZE.rauh), pfuetze) } : n;
    }

    // NERV DER MOOS-DECKE (B15a): der Hohlschatten des Polsters lebt nicht mehr im Albedo, nur in der Himmels-Sicht —
    // liegt er gesetzt, aber `mat.aoNode` liest ihn nicht, fällt das Dunkel der Fuge still (Lagarde & de Rousiers 2014:
    // bei Rauheit ≥ 0,9 ist Spiegel-Verdeckung = AO). O(1) auf Werten, die der Stoff ohnehin hält; → Bruch-Text | null.
    static moosHohlHaelt(hohl, aoLiest) {
        if (!hohl || aoLiest) return null;
        return "MOOS-HOHL: der Hohlschatten des Polsters liegt nicht in der Himmels-Sicht (aoNode) — Fuge vorher dunkel → jetzt hell · Schwelle: Verdeckung = AO bei Rauheit ≥ 0,9 (Lagarde 2014) · Täter stamm/stoff-material.js";
    }

    // NERV DES NAMENS (C14): zwei Generationen des Moduls tragen nie denselben Namen einer TSL-Funktion mit Layout — sonst deklariert
    // der heiße Tausch ihn zweimal im selben Programm und die Pipeline fällt (WGSL, W3C 2024: ein Bezeichner je Deklaration des
    // Moduls, Schwelle 0 Doppelnamen). O(1) je Bau auf dem Namen, den der Stoff ohnehin baut; → Bruch-Text | null.
    static fnNameHaelt(jetzt, vorher) {
        if (!vorher || jetzt !== vorher) return null;
        return `NAME (stamm/stoff-material.js, C14): die TSL-Funktion trägt den Namen der vorigen Generation — vorher ${vorher} → jetzt ${jetzt} · Schwelle 0 Doppelnamen (WGSL W3C) · Täter stamm/stoff-material.js (_fnName)`; // prettier-ignore
    }
    // der Selbsttest: zwei Generationen mit Zähler → still; Mutante „fester Name“ (der Stand vor C14: der Name ohne Generation) → feuert
    static fnNameHaeltSelbsttest() {
        const f = [];
        if (AnazhRealm.fnNameHaelt(AnazhRealm._fnNameAus(2)("felsFein"), AnazhRealm._fnNameAus(1)("felsFein")))
            f.push("zwei Generationen feuern");
        const m = (nr) => AnazhRealm._fnNameAus(nr, "fester Name")("felsFein");
        if (!AnazhRealm.fnNameHaelt(m(2), m(1))) f.push("Mutante „fester Name“ blieb still");
        return f;
    }

    // NERV DES LEEREN ZWEIGS (A163): ein Leser, den der Pixel überspringt (Gewicht 0 oder seine Welle unter dem Fußabdruck), steht
    // auf 0 — das ist nur dann dasselbe Bild, wenn das Mittel des Rauschens 0 ist (Quílez 2013: die ungetragene Oktave ist ihr
    // Mittel). O(1) je Bau auf dem Mittel, das der Stoff ohnehin misst (`_rauschMittel("roh")`); Schwelle |E[n]| ≤ 0,02 (bei der
    // größten Spanne 0,24 der Fläche ≤ 0,5 % Albedo, unter ΔE00 1 — Sharma 2005); → Bruch-Text | null.
    static zweigMittelHaelt(mittel) {
        if (Number.isFinite(mittel) && Math.abs(mittel) <= 0.02) return null;
        return `LEERER ZWEIG (stamm/stoff-material.js, A163): der übersprungene Leser steht auf 0, das Mittel des Rauschens ist es nicht — vorher 0 → jetzt ${mittel} · Schwelle |E[n]| ≤ 0,02 (Quílez 2013) · Täter stamm/stoff-material.js (_zweigTSL, das Rauschen des Atlas)`; // prettier-ignore
    }
    // der Selbsttest: Mittel 0 → still; ein verschobenes Rauschen (+0,1, Mutante „Mittel blind“) → feuert
    static zweigMittelHaeltSelbsttest() {
        const f = [];
        if (AnazhRealm.zweigMittelHaelt(0.003)) f.push("Mittel 0,003 feuert");
        if (!AnazhRealm.zweigMittelHaelt(0.1)) f.push("Mittel 0,1 blieb still");
        if (!AnazhRealm.zweigMittelHaelt(NaN)) f.push("kein Mittel blieb still");
        return f;
    }

    // NERV DES MOOS-RELIEFS (B15a): das Polster `{ kipp, deckung, hoeheM }` (`_terrainGeologyAlbedo`) hat Höhe — ±2σ seiner
    // Oktaven-Summe liegt im Band des Federmooses (Tesky 1992, USDA FEIS: Pleurozium-Teppich 3–10 cm) und die Normale liest
    // seinen Kipp. Sonst ist die Decke wieder Stoff ohne Relief. O(1) auf den Zahlen des Baus; → Bruch-Text | null.
    // NERV DES KÖRPERS DER FELSWAND (B19): der Körper `{ hoehe, geo }` (`_terrainGeologyAlbedo`) erreicht die Normale, und seine
    // Spanne an der Lage des Orts (32 Proben des Gesetzes `felsWandZ` auf 170 m) liegt im Band `felsWandHaelt` (Rippe + Kehle,
    // Ramsay 1974, bis Bank + Scholle + Rinne). Sonst ist die Wand wieder eine glatte Haut. O(1) je Bau; → Bruch-Text | null.
    static felsReliefHaelt(relief, normaleLiest) {
        if (!relief) return null;
        const ort = "FELS-RELIEF (stamm/stoff-material.js, B19)";
        if (!normaleLiest) return `${ort}: der Körper der Wand erreicht die Normale nicht`;
        const GK = globalThis.__gelaendeCore,
            G = relief.geo();
        let lo = Infinity,
            hi = -Infinity;
        for (let i = 0; i < 32; i++) {
            const h = GK.felsWandZ(G, i * 5.3, 40 + i * 0.7, i * 1.9);
            lo = Math.min(lo, h);
            hi = Math.max(hi, h);
        }
        const grund = GK.felsWandHaelt(lo, hi);
        return grund ? `${ort}: ${grund}` : null;
    }
    // DER SELBSTTEST: ohne Körper still, ein Körper ohne Leser feuert, der Körper der Falte mit Leser bleibt still. → [] | Verstöße
    static felsReliefHaeltSelbsttest() {
        const v = [];
        const GK = globalThis.__gelaendeCore;
        const falte = { hoehe: null, geo: () => GK.felsGeoFalte(1, 0, 0) };
        if (AnazhRealm.felsReliefHaelt(null, false)) v.push("ohne Körper feuert");
        if (!AnazhRealm.felsReliefHaelt(falte, false)) v.push("der ungelesene Körper feuert nicht");
        if (AnazhRealm.felsReliefHaelt(falte, true)) v.push("die Falte feuert");
        return v;
    }
    static moosReliefHaelt(polster, normaleLiest) {
        if (!polster) return null;
        const [lo, hi] = AnazhRealm.MOOS_POLSTER.band;
        if (!(polster.hoeheM >= lo && polster.hoeheM <= hi))
            return `MOOS-RELIEF: die Höhe des Polsters ${AnazhRealm.MOOS_POLSTER.hoehe} m → ${polster.hoeheM} m · Schwelle ${lo}–${hi} m (Tesky 1992) · Täter stamm/stoff-material.js _terrainGeologyAlbedo`;
        if (!normaleLiest)
            return "MOOS-RELIEF: der Kipp des Polsters liegt nicht in der Normale — Kissen vorher plastisch → jetzt flacher Stoff · Schwelle 3–10 cm (Tesky 1992) · Täter stamm/stoff-material.js";
        return null;
    }

    // DAS PFÜTZEN-GESETZ (wetter.K2) über einer Algebra A (k, mul, sub, max, klemm, ecke): `mulde` die Mulde des Gesetzes (0 … 1
    // in Einheiten von `MULDE.tiefeM`, gelaende-core `muldeEcken`), `film` die Nässe der Welt (`state.naesse`), `nah` die Nähe
    // zum Auge (1 nah … 0 jenseits `PFUETZE.fernM`: fern sinkt der Spiegel, die flachen Pfützen gehen zuerst, jenseits keine) →
    // { wasser (in Einheiten von `tiefeM`), deckung 0 … 1 }. `roh` ist affin in Mulde, Film und Nähe: `A.ecke` markiert die
    // Grenze, bis zu der die Ecke rechnet (TSL: ein Varying; Zahlen: dieselbe Zahl). TSL-Knoten im Boden-Stoff
    // (`_pfuetzeKnoten`), Zahlen in jeder Linse.
    static _pfuetzeGesetz(A, mulde, film, nah = A.k(1)) {
        const saum = AnazhRealm.PFUETZE.saum;
        const roh = A.ecke(A.mul(A.sub(A.sub(mulde, A.sub(A.k(1), film)), A.sub(A.k(1), nah)), A.k(1 / saum)));
        return { wasser: A.mul(A.max(A.k(0), roh), A.k(saum)), deckung: A.klemm(roh) };
    }

    // DIE KURVE DER NÄSSE (wetter.K2) — EINE Rechnung für den Takt der Welt (`_naesseTakt`) und jede Linse: von `n0` nach `dt`
    // Sekunden unter dem Wetter-Feld `wf` (rain · sun · wind). Regen benetzt (exakt je Schritt: 1 − (1 − n0)·e^(−dt·rain/benetzenS)),
    // ohne Regen verdunstet der Film mit der Rate `_trockenRate` (linear bis 0, exakt je Schritt).
    static _naesseKurve(n0, wf, dt) {
        const N = AnazhRealm.NAESSE;
        const t = Math.max(0, dt);
        if (wf.rain > N.regenAb) return 1 + (n0 - 1) * Math.exp((-t * wf.rain) / N.benetzenS);
        return Math.max(0, n0 - t * AnazhRealm._trockenRate(wf));
    }
    // die Rate, mit der der Film ohne Regen fällt (je s): Sonne, Wind und die Luft tragen ab, der Boden schluckt nach seinen Poren
    static _trockenRate(wf) {
        const N = AnazhRealm.NAESSE;
        const luft = N.sonne * Math.max(0, wf.sun) + N.wind * Math.max(0, wf.wind) + N.luft;
        return (luft * (1 - N.versickern + N.versickern * N.poren.erde)) / N.verdunstS;
    }

    // DIE NÄSSE UNTER DEM HIMMEL (EIN Knoten je Seite): die Himmels-Sicht des Regens (`_offenerHimmel`) am Welt-Ort des Fragments;
    // ein Fragment unter einer Decke steht trocken (Boden, Wände und Dinge des Innenraums; die Außenwand liegt außerhalb der Decke).
    _naesseHimmel(T) {
        if (this._naesseHimmelK) return this._naesseHimmelK;
        const U = this._ensureAtmoUniforms();
        const p = T.positionWorld;
        // die trockene Welt zahlt den Pool nie: r184s select schreibt ein if/else, die Bedingung liest den Welt-Ort (EINE
        // Variable je Programm, wie die Bedingung des Licht-Pools); trocken ist das Gewicht ohnehin 0
        // … und solange der Schatten der Häuser noch nass ist (stadtklima#1: die Nässe am Ort, `_naesseOrtKnoten`)
        const nass = U.naesse
            .greaterThan(0)
            .or(U.naesseWeg.mul(U.schattenSonne.w).lessThan(1))
            .and(p.y.greaterThan(-1e9));
        this._naesseHimmelK = T.select(nass, this._offenerHimmel(T, p), T.float(0));
        return this._naesseHimmelK;
    }

    // DER LICHT-POOL ALS TERM (K11) — DAS EINE PUNKTLICHT-GESETZ des Stamms (jede Leuchtquelle und das Licht des Auges): je
    // Platz ein Zweig mit dem Abfall des Gesetzes (fachwerk `lichtAbfall`, K11b: (1 − (d/R)⁴)² · (d² + k²)^(−abfall/2); den
    // Bezug in 1 m, (1 + k²)^(abfall/2), trägt die Stärke des Platzes, `_leuchtTakt`), die Stärke in der EINEN Skala
    // (`_leuchtStaerke`: Candela ÷ `EINHEIT_LX`) — und r184s BRDF (`_punktLichtBrdf`). Der Kern k (`lichtKern` = k²) beschränkt den Abfall nah an
    // der Quelle (eine Flamme ist keine Punkt-Singularität: r184s nacktes 1/d² legte die Steine am Bett auf das Zehnfache ihrer
    // Glut, und das Licht des Auges lag mit 1/d an der Wand weiß), weit draußen fällt das Feuer mit 1/d² (bis K11b mit dem
    // Legacy-Abfall des r128-Labors (1 − d/R)^abfall: in 4 m noch 31 % — der Boden glühte über mehrere Meter), und an der
    // Reichweite stetig auf 0. Der Welt-Ort des Platzes geht
    // mit `cameraViewMatrix` (der Kamera DES zeichnenden Renderers) in den Blick-Raum. Die BEDINGUNG liest `positionView` und
    // `normalView` (EINE Variable je Programm: r184 baut das Leuchten VOR der Lichtung — zuerst im Zweig gelesen, stünde ihre
    // Zuweisung nur dort, die Falle des Lichts des Auges): eine Reichweite, ein Gewicht (der Himmels-Ersatz), die Fläche in ihr
    // und ihm zugewandt. Die Blick-Richtung rechnet der Zweig aus `positionView`. WAS DER ZWEIG KOSTET (berichtigt beim Merge
    // V18.542 aus der Quelle, nicht aus der Annahme „WGSL select wertet beide Seiten aus"): r184s `select` ist ein
    // ConditionalNode und schreibt außerhalb von `uniformFlow` ein `if`/`else` ins WGSL, kein WGSL-`select` — das erzeugte
    // Boden-Fragment (`werkbank shader --stoff boden`) trägt je Platz `if (Bedingung) { Lambert + GGX } else { 0 }` und kein
    // `select(`. Jedes Fragment zahlt also die Bedingung je Platz (Ort in den Blick-Raum, Abstand, N·L); die BRDF zahlt eine
    // Welle der GPU nur, wenn eines ihrer Fragmente den Zweig nimmt.
    // DER WURF (schatten.K5, `_lichtWurf`): der Platz `platz` trägt den Faktor seines Würfel-Schattens — EIN Faktor je Fragment,
    // als Operand NACH dem Zweig jedes Platzes (`select(…) · mix(1, wurf, platz = k)`): r184 schreibt einen Knoten, wo er zuerst
    // gebaut wird (Lehre 26) — im Zweig des ersten Platzes läse jeder spätere Platz die ungerechnete Variable; so steht er auf
    // der obersten Ebene des Fragments. Außerhalb der Reichweite des Wurfs rechnet r184s Würfel-Filter nur den Vergleich mit
    // Nah- und Fern-Ebene, keine Abtastung.
    // DIE PLÄTZE SIND EINE SCHLEIFE (w28-baum-programm): das Gesetz EINES Platzes (`_lichtPlatz`) läuft über `Te.Loop` je Platz —
    // dieselbe Rechnung in derselben Reihenfolge (die Summe beginnt bei 0, 0 + t₀ = t₀), nur nicht ausgeschrieben. Der Pool
    // steht in JEDEM beleuchteten Programm: vier ausgeschriebene Zweige trugen ~13 KB in jeden Fragment-Text, und den Text zahlt
    // jedes Programm vor dem ersten Bild in der EINEN Schlange des GPU-Prozesses. Gemessen an 3308689f (GTX 1050, je Fragment-Text
    // allein übersetzt, drei Durchgänge, der kleinste; mit der Schleife des Dach-Pools): −5,0 KB je Programm, die zwölf
    // Standard-Programme Σ 9,49 → 8,97 s, die GPU-Zeit je Bild gleich (gpu-bank an der Wiese 12,05–12,48 ↔ 12,22–12,35 ms). VOR der
    // Schleife steht, was jeder Platz liest und nur EINMAL entsteht (in der Fn auf dem Stapel, `toVar`): die Lage und die Normale des
    // Blicks (r184 baut eine Variable dort, wo sie zuerst gebaut wird — in der Schleife liefe die Normale des Stoffs je Platz neu)
    // und der Faktor des Wurfs. Die Werte des Platzes wählt der Zähler über EINE Kette von Zweigen (`_jePlatz`, dieselben Uniforms,
    // EIN Schreiber `_leuchtTakt`) — als Reihe im Speicher des Fragments (`array(...).toVar()`, der Zähler als Index) verdoppelte die
    // Schleife die GPU-Zeit je Bild (12,3 → 23,9 ms), als Uniform-Reihe (`uniformArray`) kostete sie +0,7–1,0 ms GPU und +0,45 ms
    // CPU. NICHT als Schleife: die fünf Punkte des Kaskaden-Filters (`_schattenFilter`) — eine Schleife mit Abtastung kostete
    // +0,35–0,47 ms GPU je Bild (der Treiber überlappt die Abgriffe nicht mehr) für −0,6 s Übersetzung; der Pool trägt keine.
    // Die Schleife lebt in einer Fn ohne Layout: nur in ihrem Bau hat `Loop` einen Stapel.
    _lichtPoolTerm(Te, atmo, himmel, fern) {
        const W = this._lichtWurf();
        return Te.Fn(() => {
            Te.normalView.toVar();
            Te.positionView.toVar();
            const wurf = W.faktor.toVar();
            const summe = Te.vec3(0).toVar();
            Te.Loop(atmo.lichtLage.length, ({ i: k }) => {
                const [lage, farbe, ersatz, kern] = AnazhRealm._jePlatz(
                    Te,
                    [atmo.lichtLage, atmo.lichtFarbe, atmo.lichtErsatz, atmo.lichtKern],
                    k
                );
                const platz = { lage, farbe, ersatz, kern };
                summe.addAssign(
                    this._lichtPlatz(Te, platz, himmel).mul(Te.mix(Te.float(1), wurf, Te.float(W.platz.equal(k))))
                );
            });
            if (!fern) summe.addAssign(this._lichtKarteTerm(Te, atmo)); // der Fern-Ring liegt jenseits des Gitters (`_leuchtStoff`)
            return summe;
        })();
    }

    // DIE LICHT-KARTE IM STOFF (`LICHT_KARTE`): der Vektor der Bestrahlung an der Lage des Fragments (zwischen den zwei Lagen über
    // dem Boden der Zelle), in den Blick-Raum gedreht und gegen die Normale des Pools (`normalView`) — Lambert der Quellen ohne
    // Platz, ohne Glanz und Wurf (die trägt der Platz der wichtigsten). Außerhalb des Gitters 0 (der Rand trägt 0).
    _lichtKarteTerm(Te, atmo) {
        const K = AnazhRealm.LICHT_KARTE;
        // DAS GITTER SEINES GESETZES (licht6, heißer Tausch): trägt die Textur nicht `texel` (ein Tausch änderte die Karte), legt der
        // Stoff, der baut, ein neues Gitter an (die Mitte bleibt dieselbe Uniform) — der alte Speicher bleibt, solange ein ungebauter
        // Stoff ihn bindet (freigegeben zeichnete er schwarz); der Schreiber (`_lichtKarteTakt`) beginnt am neuen von vorn
        if (atmo.lichtKarte.gitter.image.width !== K.texel) {
            atmo.lichtKarte = { gitter: AnazhRealm._lichtKarteNeu(THREE.TSL).gitter, mitte: atmo.lichtKarte.mitte };
            this._lichtKarteZ = null;
        }
        const LK = atmo.lichtKarte;
        const pw = Te.positionWorld;
        // EIN Gitter, EIN Sampler (der Boden trägt 16 je Stufe — drei Gitter rissen die Grenze: 17): die drei Bänder übereinander
        // (d0 · d1 · c), die Lage im Band auf die Mitte der Rand-Zellen geklemmt (sie tragen 0, kein Band blutet ins nächste)
        const rand = 0.5 / K.texel;
        const uv = pw.xz
            .sub(LK.mitte)
            .div(K.texel * K.zelleM)
            .add(0.5)
            .clamp(rand, 1 - rand);
        const band = (k) => Te.texture(LK.gitter, Te.vec2(uv.x, uv.y.add(k).div(3)));
        // DER SAUM (licht6): über die letzten `saumM` vor dem Rand des Gitters läuft die Karte weich aus — ein Fleck, den der Rand
        // schneidet, bricht nie an einer Linie ab
        const ab = pw.xz.sub(LK.mitte).abs();
        const saum = Te.float((K.texel * K.zelleM) / 2 - K.zelleM)
            .sub(ab.x.max(ab.y))
            .div(K.saumM)
            .clamp();
        // DIE KARTE KOSTET NUR IM GITTER (A163; Andersson 2007, Frostbite: ein Leser mit Gewicht 0 wird nicht gelesen): jenseits
        // des Saums (128 m um die Mitte) trägt sie 0, die drei Bänder liest nur der Bildpunkt im Gitter — Boden, Ferne und Krone
        const a = band(0);
        const b = band(1);
        const c = band(2).rgb;
        const t = pw.y
            .sub(a.w)
            .sub(K.lagenM[0])
            .div(K.lagenM[1] - K.lagenM[0])
            .clamp();
        // die Zweige tragen nur, was die Karte liest (Richtung und Farbe): die Normale des Stoffs ruft den Fels (`felsFein_g…`)
        // — im Zweig gebaut, deklarierte der Horizont ihn zweimal (die erste Falle an `_zweigTSL`)
        const zweig = AnazhRealm._zweig4TSL(Te);
        const Dw = zweig(Te.vec4(Te.mix(a.xyz, b.xyz, t), 0), saum).xyz;
        const C = zweig(Te.vec4(c, 0), saum).xyz;
        const D = Te.cameraViewMatrix.mul(Te.vec4(Dw, 0)).xyz;
        const E = Te.normalView
            .dot(D)
            .max(0)
            .mul(1 / K.skala);
        return C.mul(E)
            .mul(Te.diffuseColor.rgb)
            .mul(Te.metalness.oneMinus())
            .mul(1 / Math.PI)
            .mul(saum);
    }

    // DAS GITTER DER LICHT-KARTE (`LICHT_KARTE`): Halb-Float RGBA, n × 3n — die Bänder d0 (Zeilen 0…n−1), d1, c —, linear gefiltert,
    // am Rand geklemmt (die Rand-Zellen jedes Bands tragen 0).
    static _lichtKarteNeu(TSL) {
        const n = AnazhRealm.LICHT_KARTE.texel;
        const t = new THREE.DataTexture(
            new Uint16Array(n * 3 * n * 4),
            n,
            3 * n,
            THREE.RGBAFormat,
            THREE.HalfFloatType
        );
        t.name = "licht-karte";
        t.magFilter = THREE.LinearFilter;
        t.minFilter = THREE.LinearFilter;
        t.wrapS = THREE.ClampToEdgeWrapping;
        t.wrapT = THREE.ClampToEdgeWrapping;
        t.generateMipmaps = false;
        t.needsUpdate = true;
        return { gitter: t, mitte: TSL.uniform(new THREE.Vector2(0, 0)) };
    }

    // DIE WAHL DES PLATZES (die Schleifen der Pools): die Glieder `k` (der Zähler der Schleife) ALLER Reihen eines Platzes in
    // EINER Kette von Zweigen — der Zähler ist in jedem Fragment derselbe, die Zweige laufen gleich; KEINE Reihe im Speicher des
    // Fragments (`array(...).toVar()` mit dem Zähler als Index: gpu-bank GTX 1050 an der Wiese 12,28 → 23,87 ms je Bild). Bis
    // w28-innenlicht trug jede Reihe ihre eigene Kette von `select` (r184 schreibt je `select` eine Variable und ein if/else):
    // der Dach-Pool des Raum-Lichts stand mit 2 × 7 Zweigen und 16 Variablen je Seite im Boden-Programm (S0: 97 524 → 104 680
    // Zeichen, die Ratsche riss). → je Reihe EINE Variable, in der Reihe von `reihen`.
    static _jePlatz(T, reihen, k) {
        const n = reihen[0].length;
        const v = reihen.map((r) => r[n - 1].toVar());
        let kette = null;
        for (let j = 0; j < n - 1; j++) {
            const nimm = () => reihen.forEach((r, a) => v[a].assign(r[j]));
            kette = kette ? kette.ElseIf(k.equal(j), nimm) : T.If(k.equal(j), nimm);
        }
        return v;
    }

    // DAS GESETZ EINES PLATZES (K11, der Rumpf der Schleife des Pools): `platz` = { lage, farbe, ersatz, kern } — Knoten des Platzes
    // (in der Schleife die Glieder der Reihen, im Selbsttest einer Linse die Uniforms eines Platzes); `himmel` die Himmels-Sicht
    // der Fläche (der Boden: `aHimmel`) oder nichts. Der Abfall des Gesetzes, das Gewicht des Himmels-Ersatzes, die Bedingung
    // (Reichweite, Gewicht, Fläche in ihr und ihm zugewandt — sie liest `positionView` und `normalView`) und die EINE BRDF
    // (`_punktLichtBrdf`). → der Beitrag des Platzes ohne den Faktor des Wurfs.
    _lichtPlatz(Te, platz, himmel) {
        const N = Te.normalView;
        const P = Te.positionView;
        const { lage, farbe, ersatz, kern } = platz;
        const gewicht = himmel ? ersatz.mul(himmel).oneMinus() : ersatz.oneMinus();
        const Lv = Te.cameraViewMatrix.mul(Te.vec4(lage.xyz, 1)).xyz.sub(P);
        const d = Lv.length();
        const bedingung = lage.w
            .greaterThan(0)
            .and(gewicht.greaterThan(0))
            .and(d.lessThan(lage.w))
            .and(N.dot(Lv).greaterThan(0));
        const L = Lv.div(d);
        const nl = N.dot(L).clamp();
        const q = d.div(lage.w).pow2();
        const abst = q
            .pow2()
            .oneMinus()
            .clamp()
            .pow2()
            .mul(d.mul(d).add(kern).pow(farbe.a.mul(-0.5)));
        const beitrag = farbe.rgb
            .mul(nl.mul(abst).mul(gewicht))
            .mul(this._punktLichtBrdf(Te, N, L, P.negate().normalize(), nl));
        return Te.select(bedingung, beitrag, Te.vec3(0));
    }

    // DIE EINE BRDF EINES PUNKTLICHTS (K11, jeder Platz des Licht-Pools): r184s Lambert + GGX ausgeschrieben — BRDF_Lambert,
    // BRDF_GGX und F_Schlick tragen kein Layout (ein Fn-Aufruf ohne Layout baut seinen Rumpf erst im Compiler, der Stoff-Graph
    // sieht ihn nicht), D_GGX und V_GGX_SmithCorrelated tragen ihres; die Stoff-Werte aus `diffuseColor` · `metalness` ·
    // `specularColor` · `specularF90` (wie r184 sie mischt — `three/tsl` der Seite kennt `diffuseContribution`/
    // `specularColorBlended` nicht). N, L, V normiert im Blick-Raum, `nl` = N·L geklemmt.
    _punktLichtBrdf(Te, N, L, V, nl) {
        const alb = Te.diffuseColor.rgb;
        const met = Te.metalness;
        const a = Te.roughness.pow2();
        const f0 = Te.mix(Te.specularColor, alb, met);
        const H = L.add(V).normalize();
        const vh = V.dot(H).clamp();
        const nv = N.dot(V).clamp();
        const nh = N.dot(H).clamp();
        const fres = Te.exp2(vh.mul(-5.55473).sub(6.98316).mul(vh)); // r184 F_Schlick: 2^((−5,55473 · V·H − 6,98316) · V·H)
        const F = f0.mul(fres.oneMinus()).add(Te.specularF90.mul(fres));
        const glanz = F.mul(Te.V_GGX_SmithCorrelated({ alpha: a, dotNL: nl, dotNV: nv })).mul(
            Te.D_GGX({ alpha: a, dotNH: nh })
        );
        return alb
            .mul(met.oneMinus())
            .mul(1 / Math.PI)
            .add(glanz); // r184 BRDF_Lambert + GGX
    }

    // DER GLANZ DES PIXELS (w28-funkeln; Kaplanyan & Hoffman 2016, „Filtering Distributions of Normals for Shading
    // Antialiasing“): ein Pixel sieht nicht EINE Normale, sondern ihre Verteilung über seine Fläche — schwankt die Normale des
    // Stoffs unter dem Pixel (Mikro-Relief, Fels, Kopfstein, Fase, Karte, Halm), trägt er das Mittel vieler Glanz-Lappen, nie den
    // EINEN scharfen Lappen seiner Mitte. Die Rauheit des Pixels: α² ← α² + min(2σ², κ), σ² = `GLANZ_FILTER.sigma2` ·
    // (|∂N/∂x|² + |∂N/∂y|²) auf der Normale, die der Stoff schattiert (r184 `normalView`: die Normale nach `normalNode`), κ =
    // `GLANZ_FILTER.kappa`; r184 rechnet α = Rauheit², also Rauheit = (α² + Kern)^¼. r184 trägt den Leser nur für die
    // GEOMETRIE (`getGeometryRoughness`: max |∂N/∂x|, |∂N/∂y| der Geometrie-Normale, `normalViewGeometry`) — das Detail des
    // `normalNode` sah es nie: der Stein funkelte weiß (die Sonne) und himmelblau (der Himmel) je Pixel (Koordinator 26.11.,
    // `bild:dorf@0.42` buendel-dorf 65010917, der Fels-Hang). Ein Stoff ohne Detail (kein `normalNode`, oder die Geometrie-Normale
    // selbst) bleibt r184s. Der Graph je Rauheits-Quelle EINMAL (geteilte Graphen bleiben geteilt, `_graphTeilen`); ein Klon, der
    // die gefilterte Rauheit schon trägt, filtert nie zweimal (`aus`); die Lichter des Pools lesen dieselbe Rauheit
    // (`_punktLichtBrdf`: `roughness`). Der EINE Rufer: die Erst-Zeichnung (`_renderObjectDirect`), VOR dem Render-Objekt — sein
    // Bau-Schlüssel trägt die Rauheit, die er baut (gate:kamera-treue (i)). Linse: gate:kamera-treue (l).
    _glanzFilter(mat) {
        if (!mat || mat._anazhGlanz !== undefined) return mat;
        const T = THREE.TSL;
        mat._anazhGlanz =
            mat.isMeshStandardNodeMaterial === true && !!mat.normalNode && mat.normalNode !== T.normalViewGeometry;
        if (!mat._anazhGlanz) return mat;
        const quelle = mat.roughnessNode || null;
        const G = (this._glanzGraphen ||= { je: new WeakMap(), aus: new WeakSet(), ohne: null });
        if (quelle && G.aus.has(quelle)) return mat;
        let r = quelle ? G.je.get(quelle) : G.ohne;
        if (!r) {
            const F = AnazhRealm.GLANZ_FILTER;
            const [dx, dy] = [T.normalView.dFdx(), T.normalView.dFdy()];
            const kern = dx
                .dot(dx)
                .add(dy.dot(dy))
                .mul(2 * F.sigma2)
                .min(F.kappa);
            // die Rauheit als float gefasst: r184 deklariert `materialRoughness.pow2()` sonst als Variable vom Typ `null`
            // (ungültiges WGSL, die Pipeline des Stoffs fiele — Konsum-Probe 26.11., swiftshader)
            r = T.float(quelle || T.materialRoughness)
                .pow2()
                .pow2()
                .add(kern)
                .min(1.0)
                .sqrt()
                .sqrt();
            G.aus.add(r);
            if (quelle) G.je.set(quelle, r);
            else G.ohne = r;
        }
        mat.roughnessNode = r;
        return mat;
    }

    // DER RAUSCH-ATLAS (Welle G, der Boden-Stoff): das RAUSCH-GESETZ als EINE Textur, gelesen von zwei Knoten-Bauern, die
    // jeder Boden- und Substanz-Stoff ruft. Befund 06.10. (Zerlege-Linse, GTX 1060, Mess-Wiese): der Boden-Satz kostete
    // 6,90 ms GPU für 6 Befehle und die Hälfte des Bildes; je Boden-Fragment liefen 26 `mx_noise_float` (je Aufruf 8
    // Gitter-Hashes — die Shader-Kosten-Linse zählt 548 Ops je Aufruf, 15 722 je Fragment). Ein 3D-Wert (`raum`) liest 6 Texel,
    // eine Ebene (`ebene`: die dritte Achse ganzzahlig, z. B. `vec3(x, z, 11)` oder der Schnitt y = 0) 2 Texel — dieselbe
    // Blende, dieselbe Gradienten-Verteilung, dieselbe Skala. `ebene(p, k, achse)`: p = die zwei Achsen der Ebene, k = die
    // ganzzahlige dritte, achse = welche Gradienten-Komponente die zweite Achse trägt ("y": der Schnitt z = k mit p = (x, y);
    // "z": der Schnitt y = k mit p = (x, z)) — so trägt jeder Schnitt die Verteilung, die mx_noise in genau diesem Schnitt hat.
    // Die Bauer legen die Knoten IN den Graph des Stoffs (keine WGSL-Funktion mit Layout): r184 baut den Code einer
    // Layout-Funktion EINMAL je Builder-Klasse und hält ihn für jeden weiteren Stoff — eine Textur darin bekäme nur der
    // erste Stoff gebunden, jeder weitere Shader liefe ungültig („unresolved value", Rausch-Probe 06.10.).
    // EIN ATLAS JE SEITE (B15a, platz4 14.12.): der Atlas ist ein Gedächtnis einer reinen Funktion (`_rauschAtlasDaten`, das
    // Rausch-Gesetz) und seine Layout-Funktionen tragen feste WGSL-Namen (`rauschDekod`, `rauschEbene` …) — hielt ihn jede Welt
    // für sich (`this`), trugen zwei Wirte einer Seite (Bühne des Studios und Welt) zwei Funktionen desselben Namens, und ein
    // Stoff, der nach dem heißen Tausch Knoten beider las, brach („redeclaration of 'rauschDekod'“, Studio gelaende Zug 7). Er
    // hängt darum an der Seite (`globalThis`), nicht an der Klasse: der heiße Tausch setzt die Klasse neu („AnazhRealm neu“), ein
    // Atlas an ihr fiel mit ihr und der nächste Stoff trug wieder zwei (Studio gelaende Zug 4) — eine Seite, ein Atlas, jede
    // Funktion einmal deklariert.
    _rauschAtlas() {
        if (globalThis.__rauschAtlas) return globalThis.__rauschAtlas;
        const T = THREE.TSL;
        const R = AnazhRealm.RAUSCH_GESETZ;
        const P = R.P;
        const tex = new THREE.DataTexture(
            AnazhRealm._rauschAtlasDaten(),
            3 * P,
            P,
            THREE.RGBAFormat,
            THREE.UnsignedByteType
        );
        tex.name = "rausch-atlas";
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.generateMipmaps = false;
        tex.needsUpdate = true;
        const [A, B] = R.schraeg;
        const m = T.int(P - 1);
        // die Komponente c der vier Ecken der Zelle (i, j): EIN Texel, roh geladen — die Ladung steht im Programm, das die
        // Probe ruft (eine Bindung lebt nie in einer Layout-Funktion: r184 baut sie EINMAL je Builder-Klasse, jedes weitere
        // Programm erbte den Namen der Textur aus dem ersten)
        // Die Zelle (i, j) ist EIN ivec2 `ij` (die Lage im Atlas als Vektor, ein Wert je Probe statt zwei: jedes Zeichen des
        // Boden-Programms zählt, `S0_ZEICHEN`), c = 0 ohne „+ 0“.
        const AB = T.ivec2(A, B);
        const ecken = (ij, c) => T.textureLoad(tex, T.ivec2(c ? ij.x.mul(3).add(c) : ij.x.mul(3), ij.y));
        // 0 · 127 · 254 → −1 · 0 · +1, als EINE reine Funktion (die Mischungen rufen sie zehnmal)
        const dekod = T.Fn(([e]) => e.mul(AnazhRealm._f32(255 / 127)).sub(1.0)).setLayout({
            name: AnazhRealm._fnName("rauschDekod"),
            type: "vec4",
            inputs: [{ name: "e", type: "vec4" }],
        });
        const blende = (t) =>
            t
                .mul(t)
                .mul(t)
                .mul(t.mul(t.mul(6.0).sub(15.0)).add(10.0));
        // bilinear über die vier Ecken (00 · 10 · 01 · 11) mit der Fünftgrad-Blende
        const zelle = (d, u) => T.mix(T.mix(d.x, d.y, u.x), T.mix(d.z, d.w, u.x), u.y);
        // DIE MISCHUNG als EINE WGSL-Funktion je Form (K17-3 Runde 2): rein (die Lage in der Zelle und die geladenen Ecken
        // als Parameter), dieselbe Rechnung wie ausgeschrieben — ausgeschrieben stand sie je Probe im Programm (der Boden
        // trug 13 Proben, mit Schatten 103 369 Zeichen WGSL).
        const ebeneMisch = T.Fn(([f, a, b]) => {
            const fx1 = f.x.sub(1.0);
            const fy1 = f.y.sub(1.0);
            const d = dekod(a)
                .mul(T.vec4(f.x, fx1, f.x, fx1))
                .add(dekod(b).mul(T.vec4(f.y, f.y, fy1, fy1)));
            return zelle(d, blende(f)).mul(R.skala);
        }).setLayout({
            name: AnazhRealm._fnName("rauschEbene"),
            type: "float",
            inputs: [
                { name: "f", type: "vec2" },
                { name: "a", type: "vec4" },
                { name: "b", type: "vec4" },
            ],
        });
        const raumMisch = T.Fn(([f, a0, a1, a2, b0, b1, b2]) => {
            const fx1 = f.x.sub(1.0);
            const fy1 = f.y.sub(1.0);
            const fx4 = T.vec4(f.x, fx1, f.x, fx1);
            const fy4 = T.vec4(f.y, f.y, fy1, fy1);
            const schicht = (e0, e1, e2, fz) => dekod(e0).mul(fx4).add(dekod(e1).mul(fy4)).add(dekod(e2).mul(fz));
            const u = blende(f);
            return zelle(T.mix(schicht(a0, a1, a2, f.z), schicht(b0, b1, b2, f.z.sub(1.0)), u.z), u).mul(R.skala);
        }).setLayout({
            name: AnazhRealm._fnName("rauschRaum"),
            type: "float",
            inputs: [
                { name: "f", type: "vec3" },
                ...["a0", "a1", "a2", "b0", "b1", "b2"].map((name) => ({ name, type: "vec4" })),
            ],
        });
        // DIE NEIGUNG DER EBENE (material.K2): derselbe Wert wie `rauschEbene` und seine Ableitung nach der Lage in der Zelle —
        // die Ecken-Gradienten, bilinear gemischt, plus die Ableitung der Fünftgrad-Blende (30 t²(t − 1)²) mal dem Sprung der
        // Ecken-Werte. EINE Probe trägt die Neigung, die vorher vier Proben als Differenz schätzten.
        const ebeneNeigungMisch = T.Fn(([f, a, b]) => {
            const ga = dekod(a);
            const gb = dekod(b);
            const fx1 = f.x.sub(1.0);
            const fy1 = f.y.sub(1.0);
            const d = ga.mul(T.vec4(f.x, fx1, f.x, fx1)).add(gb.mul(T.vec4(f.y, f.y, fy1, fy1)));
            const u = blende(f);
            const du = f.mul(f).mul(f.sub(1.0)).mul(f.sub(1.0)).mul(30.0);
            const unten = T.mix(d.x, d.y, u.x);
            const oben = T.mix(d.z, d.w, u.x);
            return T.vec3(
                T.mix(unten, oben, u.y),
                zelle(ga, u).add(du.x.mul(T.mix(d.y.sub(d.x), d.w.sub(d.z), u.y))),
                zelle(gb, u).add(du.y.mul(oben.sub(unten)))
            ).mul(R.skala);
        }).setLayout({
            name: AnazhRealm._fnName("rauschEbeneNeigung"),
            type: "vec3",
            inputs: [
                { name: "f", type: "vec2" },
                { name: "a", type: "vec4" },
                { name: "b", type: "vec4" },
            ],
        });
        // die Ebene (x, y | z) in Schicht k: `misch` ist der Wert (`rauschEbene`) oder Wert und Neigung (`rauschEbeneNeigung`)
        const ebeneProbe = (misch) => (p, k, achse) => {
            const c = T.floor(p);
            const ci = T.ivec2(c);
            const ij = (k ? ci.add(T.ivec2(A * k, B * k)) : ci).bitAnd(m);
            return misch(p.sub(c), ecken(ij, 0), ecken(ij, achse === "z" ? 2 : 1));
        };
        const ebene = ebeneProbe(ebeneMisch);
        const ebeneNeigung = ebeneProbe(ebeneNeigungMisch);
        const raum = (p) => {
            const c = T.floor(p);
            const ci = T.ivec3(c);
            const ij0 = ci.xy.add(AB.mul(ci.z)).bitAnd(m);
            const ij1 = ij0.add(AB).bitAnd(m);
            return raumMisch(
                p.sub(c),
                ecken(ij0, 0),
                ecken(ij0, 1),
                ecken(ij0, 2),
                ecken(ij1, 0),
                ecken(ij1, 1),
                ecken(ij1, 2)
            );
        };
        // DIE STREUUNG EINER EBENE (`streu`, σ 0,237) aus dem Gitter des Kerns, nie getippt: der Wert der Ebene (x | z) ist die
        // Blende von vier Ecken-Gradienten — unabhängig je Ecke, die Achsen unkorreliert —, seine Varianz also E[g²] je Achse mal
        // dem Zell-Mittel von Σ w² · d² (64 × 64 Proben; die Stichprobe über 400 000 Lagen misst dieselben 0,2368). An ihr eicht
        // `_mikroRelief` die Höhe des Mikro-Reliefs.
        const g = globalThis.__gelaendeCore.rauschGitter();
        const bl = (t) => t * t * t * (t * (t * 6 - 15) + 10);
        let [q, zelle2] = [0, 0];
        for (let i = 0; i < g.length; i += 3) q += g[i] * g[i] + g[i + 2] * g[i + 2];
        for (let i = 0; i < 4096; i++) {
            const [x, y] = [((i & 63) + 0.5) / 64, ((i >> 6) + 0.5) / 64];
            for (const [wx, dx] of [[1 - bl(x), x], [bl(x), x - 1]]) // prettier-ignore
                for (const [wy, dy] of [[1 - bl(y), y], [bl(y), y - 1]]) zelle2 += (wx * wy) ** 2 * (dx * dx + dy * dy); // prettier-ignore
        }
        const streu = R.skala * Math.sqrt(((q / g.length) * 1.5 * zelle2) / 4096);
        return (globalThis.__rauschAtlas = { tex, raum, ebene, ebeneNeigung, streu });
    }

    // DAS MIKRO-RELIEF (TERRAIN_BUMP, material.K2): Neigung und Kavität einer Fläche aus dem Rausch-Gesetz in Oktaven, die der
    // Pixel trägt. Drei Oktaven folgen der Pixelgröße (`fwidth` der Welt-Lage): die feinste trägt `mikroPx` Pixel je Periode (zwei Zellen),
    // jede weitere die halbe Frequenz, und zwischen zwei Stufen blendet die feinste ein, die gröbste aus (Gewichte fract · 1 ·
    // 1 − fract — die Summe bleibt, keine Frequenz springt am Schirm). Was feiner als ein Pixel ist, flimmert und kostet; was
    // gröber ist, fehlt bei Armlänge: die EINE Regel bindet beides an den Schirm, nie an die Weltgröße (Gebot 7). Jede Oktave
    // ist EINE Probe mit Wert und Neigung (`ebeneNeigung`), die Lage modulo ihrer Periode (P Zellen) hält die Zahl klein, der
    // Versatz im Zell-Raum trennt die Gitter der Oktaven (Perlin ist 0 auf jedem Gitterpunkt). `n` (Welt, Einheit): ohne sie die
    // Ebene (x, z) des Bodens mit seinen festen Oktaven (Klumpen `freq`, Kiesel `freq2`), mit ihr die Fläche in jeder Lage
    // (dreiplanar nach |n|⁴, in ihre Tangential-Ebene gelegt). Rückgabe { neigung (Welt, kippt die Normale gegen den Gradienten),
    // hoehe (die Höhe der Oktaven am Schirm, mittelfrei in −1 … 1, ihre Streuung `TERRAIN_BUMP.streu` in jeder Lage) } — die Höhe
    // trägt das KORN (`_mikroStoff`, die Albedo): unter der Mittags-Sonne kippt die Normale das Licht nur zweiter Ordnung (cos),
    // im Schatten sieht das Auge nur das Himmels-Licht — beide lesen dasselbe Korn.
    _mikroRelief(T, wp, n, pxSchirm) {
        const B = AnazhRealm.TERRAIN_BUMP;
        const ra = this._rauschAtlas();
        const P = AnazhRealm.RAUSCH_GESETZ.P;
        // die Zelle des Rauschens ist eine HALBE Periode (Perlin ist 0 auf jedem Gitterpunkt, seine Energie liegt bei ½ Zyklus je
        // Zelle): bis mk2-mikro trug die Zelle die ganze Periode, die feinste Oktave lag eine Oktave unter dem Nyquist (offline,
        // dasselbe Rauschen des Kerns, TAAU-Box 4×4: nyquist 0,04 statt 0,14 — die Boden-Station GTX 0,13 < 0,15). Die Oktaven
        // folgen dem Pixel des SCHIRMS (`schirmJeSzene`): bis w4-wiese-nah dem der Szene, unter dem Hochskalierer 0,42 Oktaven
        // zu grob (offline, der Messweg mit Zitter, Resolve und Nach-Schärfe: nyquist 0,132 → 0,169, β 1,30 → 0,82; Radeon 0,147)
        // `pxSchirm`: der Leser rechnete den Pixel schon (`_mikroGestalt`: vor seinem Zweig, die Ableitung im gleichförmigen Fluss)
        const px = pxSchirm || T.fwidth(wp).length().mul(this._ensureAtmoUniforms().schirmJeSzene);
        const L = T.log2(px.mul(B.mikroPx).max(B.mikroMinM).mul(0.5)).negate();
        const fr = T.fract(L);
        const L0 = L.sub(fr);
        // die Höhe je Oktave fällt mit `mikroHoehe` zur gröberen (0,75: Amplitude ∝ f^0,42, das Spektrum β ≈ 1,2 — die Energie
        // liegt am Pixel, wo das Auge das Korn sieht; gleiche Höhe je Oktave wäre β 2 und legte sie in die gröbste).
        // STETIG ÜBER DEN WECHSEL (w27-boden-nah-2): die Höhe einer welt-festen Oktave ist mikroHoehe^(Oktaven über der feinsten
        // am Schirm) — `stufe` trägt den Bruchteil mikroHoehe^fract, der Platz die ganze Zahl —, und die ein- wie die ausblendende
        // Oktave blenden leistungs-gleich (√fract, √(1 − fract): die Varianz der Summe bleibt, σ = `streu` auf 3 %). Bis dahin
        // trug der Platz die Höhe (1 · 0,75 · 0,56) und die Blende die Amplitude (fract · 1 · 1 − fract): am Wechsel fiel jede
        // Oktave im Sprung auf 0,75, σ sprang 0,178 → 0,133 — eine Linie quer über den Boden je Verdopplung der Entfernung.
        // Geeicht an der Streuung der Rausch-Ebene (`_rauschAtlas().streu`); die Neigung bleibt, wie sie war.
        const mH = B.mikroHoehe;
        const aus = T.float(1.0).sub(fr);
        const oktaven = [
            [T.exp2(L0), fr, T.sqrt(fr)],
            [T.exp2(L0.sub(1.0)), T.float(1.0), T.float(mH)],
            [T.exp2(L0.sub(2.0)), aus, T.sqrt(aus).mul(mH * mH)],
        ].map(([f, w, h]) => [f, w.mul(-B.mikro), h]);
        const stufe = T.pow(T.float(mH), fr).mul(B.streu / (ra.streu * Math.sqrt(mH * mH + mH ** 4)));
        // die festen Oktaven des Bodens (Klumpen, Kiesel) sind EINE Probe je Welt-Lage (`_mikroFestProbe`): ihre Leser teilen sie.
        // DER FUSSABDRUCK (B13) (Quílez 2013, „filtering procedural textures“, wie die feinen Oktaven des Substanz-Kerns `FEIN_FUSS`): eine feste
        // Oktave, deren Zelle am Schirm unter den Nyquist fällt, trägt nur ihr Mittel 0 — bis hier kippte die Kiesel-Oktave (2,7 je m)
        // jenseits von ≈ 13 m je Pixel eine andere Normale, das Muster schwebte mit dem Abstand
        if (!n) {
            const FF = AnazhRealm.FEIN_FUSS;
            const festW = (f, s) =>
                T.float(1.0)
                    .sub(T.smoothstep(FF[0], FF[1], px.mul(f)))
                    .mul(-s);
            oktaven.push([B.freq, festW(B.freq, B.strength), 0], [B.freq2, festW(B.freq2, B.strength2), 0]);
        }
        // je Ebene (a, b) die Neigung (x, y) und die Höhe (z) — die festen Oktaven tragen keine Höhe (0, kein Glied im Programm),
        // die Summe beginnt bei der ersten Oktave (kein „vec3(0) +“: jedes Zeichen des Boden-Programms zählt, `S0_ZEICHEN`)
        const ebene = (a, b) => {
            let g = null;
            for (const [f, w, h] of oktaven) {
                const e =
                    typeof f === "number"
                        ? this._mikroFestProbe(T, wp, f)
                        : ra.ebeneNeigung(T.vec2(a, b).mod(T.float(P).div(f)).mul(f).add(T.vec2(0.37, 0.71)), 0, "z");
                const o = T.vec3(e.y.mul(w), e.z.mul(w), h === 0 ? 0 : e.x.mul(h));
                g = g ? g.add(o) : o;
            }
            return g;
        };
        if (!n) {
            const g = ebene(wp.x, wp.z);
            return { neigung: T.vec3(g.x, 0.0, g.y), hoehe: g.z.mul(stufe) };
        }
        const w4 = n.abs().pow(4.0);
        const w = w4.div(w4.x.add(w4.y).add(w4.z));
        const gx = ebene(wp.z, wp.y);
        const gy = ebene(wp.x, wp.z);
        const gz = ebene(wp.x, wp.y);
        const g = T.vec3(0.0, gx.y, gx.x)
            .mul(w.x)
            .add(T.vec3(gy.x, 0.0, gy.y).mul(w.y))
            .add(T.vec3(gz.x, gz.y, 0.0).mul(w.z));
        // die Höhe der drei Ebenen leistungs-gleich gemischt (/ |w|): zwischen zwei Achsen hielte die gewichtete Summe nur
        // 0,71 der Streuung, das Bild der schrägen Fläche wäre flacher als das der geraden
        const hoehe = gx.z.mul(w.x).add(gy.z.mul(w.y)).add(gz.z.mul(w.z));
        return { neigung: g.sub(n.mul(n.dot(g))), hoehe: hoehe.mul(stufe).mul(T.inverseSqrt(w.dot(w))) };
    }

    // DIE FESTE OKTAVE DES BODENS (`_mikroRelief` ohne `n`: Klumpen `freq`, Kiesel `freq2` je Meter) als EIN Knoten je Welt-Lage
    // `wp` und Frequenz: Wert und Neigung der Ebene (x, z) — `ebeneNeigung`, die Neigung je Zelle (mal `f` je Meter). Wer an
    // demselben Fragment dieselbe Oktave liest, liest DIESELBE Probe (die Kruste der Lava, `_lavaKruste`: ihre Risse sind die
    // Kiesel-Oktave) — der Graph lädt sie einmal, keine zweite Ladung des Atlas.
    _mikroFestProbe(T, wp, f) {
        const c = this._mikroFestCache || (this._mikroFestCache = new WeakMap());
        let je = c.get(wp);
        if (!je) c.set(wp, (je = new Map()));
        let e = je.get(f);
        if (!e) {
            const P = AnazhRealm.RAUSCH_GESETZ.P;
            const q = T.vec2(wp.x, wp.z).mod(T.float(P).div(f)).mul(f).add(T.vec2(0.37, 0.71));
            je.set(f, (e = this._rauschAtlas().ebeneNeigung(q, 0, "z")));
        }
        return e;
    }

    // DER STOFF des Mikro-Reliefs — EIN BILD EINER HÖHE (`hoehe`, ausgeblendet mit `k`): DAS KORN in der Albedo (colorNode: die
    // Mulde dunkler, die Erhebung heller, 1 + korn · h, mittelfrei — K53: was der Pixel nicht trägt, ist kein Mittel-Versatz).
    // JEDES LICHT LIEST ES: die Sonne, der Licht-Pool und das Himmels-Licht multiplizieren dieselbe Albedo — im Schlagschatten
    // und in der Nacht, wo nur der Himmel leuchtet, steht dasselbe Korn wie in der Sonne, im Maß des Lichts, das dort ist. Der
    // aoNode bleibt, was er vor dem Ruf war (der Boden: Himmels-Sicht × Kontakt, eine Verdeckung ≤ 1; Fels und Stein: keiner).
    // Bis w28-himmel-korn schrieb der Stoff ein zweites Bild derselben Höhe in den aoNode (im Logarithmus beschränkt zwischen
    // 0,38 und 1/0,38, geteilt durch das Korn): im Himmels-Licht kürzte sich das Korn, das zweite Bild stand allein und sprang
    // je Kiesel zwischen 0,41 und 2,35 — der Schlagschatten des Hauses im Dorf stand als Salz und Pfeffer (Radeon 890M, Probe
    // `bild:dorf@0.5`: Korn im Schatten σ_hp 9,06 Luma gegen 8,36 im Licht daneben), und ein Faktor über 1 im Himmels-Licht ist
    // erzeugte Energie. gate:schatten-terminator (K) misst das Korn im Schlagschatten gegen das Korn im Licht am selben Boden.
    // DAS KORN GEHÖRT DEM STOFF (w28-himmel-korn, zweite Hälfte): seine Amplitude ist die Spalte `korn` der Stoff-Tafel
    // (`_defaultMaterials`, gelesen über den EINEN Leser `_stoff`) — der Leser nennt die Zeile (`stoff`): der offene Boden `erde`,
    // die Fels-Gestalt und der Stein-Rahmen `stein`. Bis dahin trug jede Fläche EINE Zahl (`TERRAIN_BUMP.korn` 0,6, am
    // Kopfstein geeicht): seit das zweite Bild im Himmels-Licht fiel, stand die offene Erde nah zu glatt (material.K2#1 Boden
    // glatt 0,46). Unter dem Stein-Belag trägt der Boden kein Korn (die Blende `k` fällt dort mit dem Belag): der Kopfstein
    // trägt sein eigenes Bild. Eine Zeile ohne Korn bricht laut. Das Korn hält 0,1 der Albedo. Die Alpha des Stoffs bleibt
    // (Lehre 26: der Schattenpass liest colorNode.a); ohne colorNode trägt die Stoff-Farbe (r184 multipliziert die
    // Vertex-Farbe danach).
    _mikroStoff(T, mat, hoehe, k, stoff) {
        const zeile = this._stoff(stoff, "das Mikro-Relief liest das Korn der Zeile „" + stoff + "“");
        if (!zeile || !(zeile.korn > 0))
            throw this._stoffBruch("das Korn des Mikro-Reliefs fehlt der Stoff-Zeile " + stoff);
        const korn = T.float(1.0).add(hoehe.mul(k).mul(zeile.korn)).max(0.1);
        // die Farbe EINMAL im Pixel: r184 cacht einen Knoten mit zwei Lesern in einer Variable, eine Typ-Umwandlung
        // (`vec4(vec4)`, ConvertNode) aber nie — sie schrieb ihren ganzen Ausdruck je Leser aus (`.rgb` und `.a`: der Boden trug
        // seine Stoff-Farbe zweimal, 727 Zeichen WGSL, w15-pfuetze). `toVar` legt sie in EINE Variable.
        const c = T.vec4(mat.colorNode || T.materialColor).toVar();
        mat.colorNode = T.vec4(c.rgb.mul(korn), c.a);
    }

    // DIE GESTALT mit ihrem Mikro-Relief (der Fels: Vertex-Stoff und Studio-Fels) setzt normalNode und Korn des Stoffs: die
    // Geometrie-Normale × Seite (Lehre 26, nie `normalWorld`) — facettiert (`flach`) die Normale der Facette aus den Ableitungen
    // der Welt-Lage, zum Auge gewandt —, in ihrer Tangential-Ebene gekippt, fern mit dem Bump des Bodens ausgeblendet
    // (lodNear … lodFar), mal `staerke` (Knoten oder Zahl), in Sicht-Lage (normalNode ist VIEW-space).
    _mikroGestalt(T, mat, flach, staerke) {
        const B = AnazhRealm.TERRAIN_BUMP;
        const wp = T.positionWorld;
        const zumAuge = T.cameraPosition.sub(wp);
        const nF = T.normalize(T.cross(T.dFdx(wp), T.dFdy(wp)));
        const n = flach ? nF.mul(T.sign(nF.dot(zumAuge))) : T.normalize(T.normalWorldGeometry.mul(T.faceDirection));
        const nah = T.float(1.0).sub(T.smoothstep(T.float(B.lodNear), T.float(B.lodFar), zumAuge.length()));
        const k = nah.mul(staerke == null ? 1.0 : staerke);
        // DIE NEUN PROBEN NUR, WO DAS RELIEF TRÄGT (bild-diaet 4; Quílez 2013: was der Blick nicht trägt, rechnet er nicht): jenseits
        // `lodFar` ist k = 0 — die drei Ebenen × drei Oktaven liefen dort bis hier je Pixel und gingen × 0 ins Bild. Das Relief reist
        // in EINEM Zweig (`_zweig4TSL`: Neigung xyz, Höhe w; ohne Gewicht 0 — jenseits bit-gleich: n + 0, Korn 1). Pixel und Normale
        // (Ableitungen) stehen vor dem Zweig im gleichförmigen Fluss (WGSL): das Gewicht trägt sie (× step(0, px + |n|²) = 1)
        const px = T.fwidth(wp).length().mul(this._ensureAtmoUniforms().schirmJeSzene);
        const m = this._mikroRelief(T, wp, n, px);
        const relief = AnazhRealm._zweig4TSL(T)(T.vec4(m.neigung, m.hoehe), k.mul(T.step(0.0, px.add(n.dot(n)))));
        mat.normalNode = T.cameraViewMatrix.transformDirection(T.normalize(n.add(relief.xyz.mul(k))));
        this._mikroStoff(T, mat, relief.w, k, "stein");
    }

    // DER STEIN-KAMM (porta STEIN_GESETZ, w28-stein-kamm) — DER EINE: jeder Stein im Verband ist diese Rechnung, ein Leser liefert nur
    // seine LAGE und die Zeile seines Gesetzes. Die Lage: `u` (die Nummer des Steins in seiner Lage + der Weg durch ihn — eine ganze
    // Zahl IST eine Stoßfuge), optional `v` (die Lage + der Weg durch sie, eine ganze Zahl ist eine Lagerfuge; den Versatz des
    // Läufer-Verbands legt der Leser in u), `mU`/`mV` (Meter je Einheit: die Länge des Steins), optional `sU`/`sV` (die Spanne des
    // Pixels in Einheiten, sonst die Ableitung am Schirm) und `rU`/`rV` (die Richtung wachsender Lage in der Fläche, Welt, Einheit).
    // Je Pixel daraus:
    //   DER BRUCHTON je Stein (± `ton`): die Ziehung des Gesetzbuchs aus (floor u, floor v) in ganzen Zahlen (porta `steinZiehung`)
    //   DIE FUGE als Deckung des Pixels: das Integral des Kamms (± `fuge` Meter um jede ganze Zahl) über die Spanne des Pixels,
    //     gerechnet um die nächste Fuge (kleine Zahlen: die Nummer des Steins löscht keine Stelle) — nah die Kante der Fuge auf
    //     einen Pixel genau, fern ihr Anteil an der Fläche, nie eine Linie und nie ein Flimmern; je Achse mit ihrer eigenen Spanne
    //     (im streifenden Blick bleibt die Fuge längs des Blicks stehen, die quer zu ihm geht in ihren Anteil)
    //   DIE KANTE als Normale (`fase`, optional): die Fase zwischen Fuge und Stirn fällt zur Fuge (45°, oder der Fall `fall` der
    //     Zeile: der Tangens ihres Winkels) — dasselbe Integral über den Pixel: nah die Fase auf einen Pixel genau, darunter ihr
    //     Anteil, über einen ganzen Stein heben die zwei Fasen sich auf (fern steht keine Kante und flimmert keine)
    //   DER KOPF (`kuppe`, optional): zur Fuge hin sieht der Stein weniger Himmel (Albedo × 1 − kuppe · (1 − e)², e = 0 an der Fuge)
    // DIE FERN-REGEL, EINMAL und am SCHIRM, nie in Metern: was je Stein würfelt oder sich wölbt (Bruchton, Kopf), steht, wo ein Stein
    // 2,5 … 5 Pixel über die LANGE Achse des Pixels misst (`sicht`; darunter stünde je Pixel ein eigener Ton — das Pflaster las als
    // Rauschen, w28-stadt-grund), und geht darunter in sein Mittel. Das Raster der Fugen und Fasen steht je Achse ab 2 … 3,5
    // Pixeln je Stein (`raster`: darunter schwebte es gegen das Raster der Pixel), dann trägt die Fläche den Anteil der Fuge. Ein
    // großer Schirm trägt den Stein weiter als ein kleiner — die Entfernung entscheidet nichts.
    // Das KORN des Gesetzes (`korn`) wiegt der Leser: wie viel vom Mikro-Relief des Wirts der Stein trägt (`_steinRahmen`, der Boden).
    // Leser: der Rahmen eines Tors (`_steinRahmen`, die Lage im uv), das Kopfstein des Bodens (`_kopfsteinFarbe`, die Lage aus der
    // Welt). Bis w28-stein-kamm rechneten beide je eine Abschrift (Box-Abdeckung um die nächste Fuge: fern fiel sie auf 0 statt auf
    // ihren Anteil; je eine Sinus-Ziehung), das Kopfstein dazu eine eigene Fern-Regel.
    // → { farbe (Faktor der Albedo: Ton × Kopf × Fuge), ton, fuge (Deckung 0 … 1), kipp (Welt, zur Einheits-Normale zu addieren;
    //     null ohne Fase oder Richtung), sicht }
    _steinStoff(T, G, lage) {
        const f = (x) => T.float(x);
        // die Algebra der Ziehung über Knoten (porta `steinZiehung`): `mod` ist der Rest ganzer Zahlen
        const A = {
            k: f,
            add: (a, b) => a.add(b),
            mul: (a, b) => a.mul(b),
            mod: (a, b) => a.sub(b.mul(T.floor(a.add(0.5).div(b)))),
        };
        const fase = G.fase > 0 ? G.fase : 0;
        const achsen = [];
        for (const [x, m, s, r] of [
            [lage.u, lage.mU, lage.sU, lage.rU],
            [lage.v, lage.mV, lage.sV, lage.rV],
        ]) {
            if (x == null) continue;
            const sp = (s || T.fwidth(x)).max(1e-5); // die Spanne des Pixels in Einheiten
            // die Maße der Zeile in Einheiten der Lage — eine Länge als Zahl ist gefaltet (kurze Literale: jedes Zeichen des
            // Boden-Programms zählt, `S0_ZEICHEN`)
            const inE = (meter) => (typeof m === "number" ? f(AnazhRealm._f32(meter / m)) : f(meter).div(m));
            const [j, j2] = [inE(G.fuge), inE(2 * G.fuge)]; // die halbe und die ganze Fuge
            // die zwei Ränder des Pixels, um ½ versetzt: `floor` zählt die Fugen davor, `fract` − ½ ist der Weg zur nächsten
            const [xP, xM] = [x.add(sp.mul(0.5).add(0.5)), x.sub(sp.mul(0.5).sub(0.5))];
            const [rP, rM] = [T.fract(xP).sub(0.5), T.fract(xM).sub(0.5)];
            // das Raster der Fugen dieser Achse am Schirm: voll ab 3,5 Pixeln je Stein, unter 2 ihr Anteil (die Fern-Regel)
            const raster = T.smoothstep(2.0, 3.5, f(1.0).div(sp));
            const deckung = T.mix(
                j2,
                T.floor(xP)
                    .sub(T.floor(xM))
                    .mul(j2)
                    .add(T.clamp(rP, j.negate(), j))
                    .sub(T.clamp(rM, j.negate(), j))
                    .div(sp)
                    .clamp(0.0, 1.0),
                raster
            );
            let kipp = null;
            if (fase > 0 && r) {
                // zur Fuge hin fällt die Fase: vor der Fuge kippt die Normale in die Richtung der Lage, hinter ihr gegen sie —
                // das Integral beider Bänder über den Pixel (über einen ganzen Stein heben sie sich auf: fern keine Kante)
                const [fN, bis] = [inE(fase), inE(G.fuge + fase)];
                const band = (t) => T.clamp(t.add(bis), 0.0, fN).sub(T.clamp(t.sub(j), 0.0, fN));
                kipp = r.mul(
                    band(rP)
                        .sub(band(rM))
                        .div(sp)
                        .mul(G.fall > 0 && G.fall !== 1 ? raster.mul(G.fall) : raster)
                );
            }
            // der Weg zur nächsten Fuge (−½ … ½), nur der Kopf liest ihn
            achsen.push({ sp, deckung, kipp, nr: T.floor(x), rel: () => T.fract(x.add(0.5)).sub(0.5) });
        }
        const [a, b] = achsen;
        const fuge = b ? f(1.0).sub(f(1.0).sub(a.deckung).mul(f(1.0).sub(b.deckung))) : a.deckung;
        const sicht = T.smoothstep(2.5, 5.0, f(1.0).div(b ? T.max(a.sp, b.sp) : a.sp));
        const zufall = AnazhRealm.Gesetz("porta:steinZiehung")(A, a.nr, b ? b.nr : f(0.0));
        const ton = f(1.0).add(zufall.mul(2.0).sub(1.0).mul(G.ton).mul(sicht));
        let farbe = ton.mul(T.mix(f(1.0), f(G.fugeTon), fuge));
        if (G.kuppe > 0) {
            // der Kopf: e = 0 an der Fuge, 1 in der Mitte, k = 1 − e; fern sein Mittel über die Fläche des Steins (E[k²] = ½ im
            // Verband zweier Achsen, ⅓ in der Kette)
            const k = f(1.0).sub((b ? T.min(a.rel().abs(), b.rel().abs()) : a.rel().abs()).mul(2.0));
            farbe = farbe.mul(T.mix(f(1 - G.kuppe * (b ? 1 / 2 : 1 / 3)), f(1.0).sub(k.mul(k).mul(G.kuppe)), sicht));
        }
        const kipp = a.kipp && b && b.kipp ? a.kipp.add(b.kipp) : a.kipp || (b && b.kipp) || null;
        // `achse`: die Deckung je Achse, `zufall`: die Ziehung des Steins (`_verbandStoff`: der Brandfehler)
        return { farbe, ton, fuge, kipp, sicht, zufall, achse: [a.deckung, b ? b.deckung : null] };
    }

    // DER STEIN EINES STUDIO-RAHMENS (porta STEIN_GESETZ, w4-genesis-tore): ein Stein-Stoff trägt seine Lage im Verband im uv (u = die
    // Nummer des Steins + der Weg durch ihn, v = seine Länge in Metern; eine Kette kennt nur Stoßfugen) — ein Leser des EINEN Kamms
    // (`_steinStoff`). Die Richtung der Lage in der Fläche aus den Ableitungen am Schirm (Mikkelsen 2010, kein Tangenten-Raum). Das
    // KORN ist die Zahl seiner Zeile (`G.korn`): bei 0 baut der Stoff kein Mikro-Relief (kein Rauschen im Programm des Tors), sonst
    // trägt er das des Felsens (`_mikroRelief`, `_mikroStoff`) mal Korn. Bis w28-stein-kamm wog die Rauheit des Stoffs es
    // (smoothstep 0,3 … 0,6: der Rahmen mit 0,88 trug es ganz) — die Tore der Ankunft standen unter Flecken gröber als ihre Fuge.
    // Dieselbe Rechnung zeigt das Labor (worlds/portale/porta.js `steinLabor`, dieselbe Ziehung). Setzt colorNode (aus `farbe`, der
    // Farbe der Ecke) und normalNode; das Korn steht in der Farbe.
    _steinRahmen(T, mat, farbe, G) {
        const uv = T.attribute("uv", "vec2");
        const u = uv.x;
        const wp = T.positionWorld;
        const n = T.normalize(T.normalWorldGeometry.mul(T.faceDirection));
        const dpx = T.dFdx(wp);
        const dpy = T.dFdy(wp);
        const r1 = T.cross(dpy, n);
        const det = T.dot(dpx, r1);
        const gU = r1
            .mul(T.dFdx(u))
            .add(T.cross(n, dpx).mul(T.dFdy(u)))
            .div(T.select(det.abs().greaterThan(1e-12), det, T.float(1e-12)));
        const gl = gU.length();
        const S = this._steinStoff(T, G, { u, mU: uv.y.max(1e-3), rU: gU.div(gl.max(1e-6)).mul(T.step(1e-6, gl)) });
        mat.colorNode = T.vec4(T.vec3(farbe).mul(S.farbe), 1.0);
        const nK = S.kipp ? n.add(S.kipp) : n;
        if (!(G.korn > 0)) {
            mat.normalNode = T.cameraViewMatrix.transformDirection(T.normalize(nK));
            return;
        }
        const B = AnazhRealm.TERRAIN_BUMP;
        const nah = T.float(1.0).sub(
            T.smoothstep(T.float(B.lodNear), T.float(B.lodFar), T.cameraPosition.sub(wp).length())
        );
        const k = nah.mul(G.korn);
        const m = this._mikroRelief(T, wp, n);
        mat.normalNode = T.cameraViewMatrix.transformDirection(T.normalize(nK.add(m.neigung.mul(k))));
        this._mikroStoff(T, mat, m.hoehe, k, "stein");
    }

    // ── DER EINE SUBSTANZ-CHARAKTER-KERN ──
    // Terrain · Vegetation · Flach-Werke lesen alle diese Quelle (Korn · Kavität · Ton · Verwitterung ·
    // Moos · Counter-Shading · Roughness, LOD-gegated); der Domänen-Unterschied reist als Parameter
    // (`pos`-Skala · tags · metal · mossDrive · bark). Render-only, tag-neutral; Fehler → der
    // unveränderte Albedo. Gibt { albedo, roughNode|null }.
    // KEIN BUMP AUS DEM RAUSCHEN (material.K5): r184s `bumpMap` ist ein Textur-Bump — er wertet die Höhe an der um dFdx/dFdy
    // verschobenen Koordinate JEDER Textur in ihr neu aus. Das Rauschen liest seine Ecken ganzzahlig (`textureLoad`,
    // `_rauschAtlas`): wo die Albedo die Probe schon trug (Stein, Quarz, Holz), las der Bump dieselben Knoten — Höhen-Differenz 0,
    // die Kugel mit und ohne ihn byte-gleich (640 × 360, 0 Pixel); wo erst er sie baute (die Schichtung des Metalls), stand
    // `dpdx(vec2<i32>)` im Programm — ungültiges WGSL, Eisen, Bronze und Stahl zeichneten seit ihrer Metall-Zeile (w3w-glanz)
    // gar nicht, und die Glanz-Bühne wartete auf die abgesagte Pipeline (swiftshader 126 s, GTX über den Deckel 60 s). Das
    // Mikro-Relief einer Fläche ist EIN Gesetz (`_mikroRelief`).
    // DIE WERTE JE STOFF (`opts.werte`, material.K5): was nur diesen Stoff unterscheidet (die Maße aus Härte, Dichte, Lebendig
    // und Metall), legt der Kern in `werte` ab und liest es als Stoff-Wert (`_stoffWert`), nie als eingefaltete Konstante —
    // Stoffe gleicher Gestalt teilen so EIN Programm (`_graphTeilen`). Jede Weiche des Baus legt ihre Werte oder lässt sie: die
    // Folge der Namen IST die Gestalt. Ohne `werte` steht jeder Wert als Zahl im Graphen (Boden, Fels, Rinde: je EIN Stoff).
    _substanceCharacter(_T, baseAlbedo, opts = {}) {
        const out = { albedo: baseAlbedo, roughNode: null };
        try {
            const _ra = this._rauschAtlas();
            const f = (v) => _T.float(v);
            const W = (name, v) =>
                opts.werte ? ((opts.werte[name] = v), this._stoffWert(_T, "userData.stoffWerte." + name)) : f(v);
            const asNode = (v, d) => (v == null ? f(d) : v && v.mul ? v : f(v));
            const pos = opts.pos || _T.positionLocal;
            const wp = opts.worldPos || _T.positionWorld;
            const t = opts.tags || {};
            const ht = Math.max(0, Math.min(1, Number(t["härte"]) || 0.4));
            const di = Math.max(0, Math.min(1, (Number(t.dichte) || 0) / 3));
            const metal = Math.max(0, Math.min(1, Number(opts.metal) || 0));
            // Objekt-lokal (Default): Strata-Y · Verwitterung-unten · Counter-Shading lesen object-lokales
            // y ∈ [−1..1]. Terrain hat kein object-y → `objectLocal:false` schaltet sie ab; Korn · Ton · Kavität ·
            // Moos tragen weiter.
            const objLocal = opts.objectLocal !== false;
            // LOD-Fade: feines Korn verblasst mit der Distanz (Perf, kein Aliasing), Ton-/Moos-Zonen bleiben. Schwellen aus der
            // EINEN Quelle `TERRAIN_BUMP` (fineNear/fineFar).
            const _BD = AnazhRealm.TERRAIN_BUMP;
            const fineFade = f(1.0)
                .sub(_T.smoothstep(f(_BD.fineNear), f(_BD.fineFar), wp.sub(_T.cameraPosition).length()))
                .clamp(0, 1);
            let albedo = baseAlbedo;
            // (1) KORN — Mehr-Oktav-Noise. Metall: anisotrop längs y (geschmiedeter Schliff);
            //     Rinde: Längs-Faser (bark); sonst körnig. `pos` trägt die Domänen-Skala.
            const grainF = 2.2 + ht * 3.4;
            let gPos;
            // RINDE — KOHÄRENTE LÄNGS-FASER (V18.338, „holz hat fasern, wachstumsrichtung"): das Korn
            // wird STARK längs der Wachstumsachse (y) gestreckt → lange vertikale Furchen statt
            // isotropem Rauschen; fein um den Stamm (x/z hoch). So WEISS das Holz seine Richtung.
            // DAS GESÄGTE HOLZ (baukasten-holz K3): dieselbe Streckung wie die Rinde, längs der Faser JE BRETT (`opts.faser`, die
            // lange Achse des Teils je Ecke) — Brett an Brett trägt seine Maserung in seiner Richtung, nie ein Rauschen wie Fels
            const _lf = opts.faser ? _T.dot(pos, opts.faser) : null;
            const faserPos = (q, l) =>
                pos
                    .sub(opts.faser.mul(_lf))
                    .mul(q)
                    .add(opts.faser.mul(_lf.mul(l)));
            if (opts.faser) gPos = faserPos(40, 0.12);
            else if (opts.bark) gPos = _T.vec3(pos.x.mul(13 + ht * 11), pos.y.mul(0.42), pos.z.mul(13 + ht * 11));
            else if (metal > 0.5) {
                const quer = W("kornQuer", grainF * 2.6);
                gPos = _T.vec3(pos.x.mul(quer), pos.y.mul(W("kornLaengs", grainF * 0.4)), pos.z.mul(quer));
            } else gPos = pos.mul(W("korn", grainF));
            // DIE FLÄCHE NACH IHREM FUSSABDRUCK (A163; Quílez 2013: eine Oktave unter dem Nyquist trägt nur ihr Mittel — das Rauschen
            // ist mittelfrei, also 0): ihre 6 Ladungen laufen im Zweig, nur wo ihre Zelle (0,85/m) breiter als `FEIN_FUSS[1]` Pixel
            // bleibt — der Fern-Ring (Zellen von Metern je Pixel) zahlt sie nicht, ohne `fineFade` (sie ist keine feine Oktave)
            const _FFb = AnazhRealm.FEIN_FUSS;
            const _bPos = pos.mul(f(0.85));
            const wBroad = f(1.0).sub(_T.smoothstep(f(_FFb[0]), f(_FFb[1]), _T.fwidth(_bPos).length()));
            const broad = AnazhRealm._zweigTSL(_T)(_T.vec3(_ra.raum(_bPos), f(0.0), f(0.0)), wBroad).x.mul(wBroad);
            const _leerBruch = AnazhRealm.zweigMittelHaelt(AnazhRealm._rauschMittel("roh"));
            if (_leerBruch && typeof this._bruchMelden === "function") this._bruchMelden(_leerBruch);
            // RINDE — die Risse FOLGEN der Faser (vertikale Furchen/Platten), kein isotroper Krater.
            const rPos = opts.faser
                ? faserPos(60, 0.25)
                : opts.bark
                  ? _T.vec3(pos.x.mul(19 + ht * 12), pos.y.mul(0.7), pos.z.mul(19 + ht * 12))
                  : pos.mul(W("riss", 6.5 + ht * 9));
            // Härte → kantiger Bruch (unten): der Grat nur, wo Härte ihn trägt (die Rinde nie)
            const hardBase = ht * ht * (1.0 - metal) * (opts.bark || opts.faser ? 0.0 : 1.0);
            const hardDriveOk = (1.0 - metal) * (opts.bark || opts.faser ? 0.0 : 1.0);
            const bruch = hardBase > 0 || (opts.hardDrive != null && hardDriveOk > 0);
            const gratPos = bruch ? pos.mul(W("grat", 3.0 + ht * 6.0)) : null;
            // DIE FEINEN OKTAVEN NACH IHREM FUSSABDRUCK (bild-diaet 3; Quílez 2013 „filtering procedural textures“: eine Oktave, deren
            // Zelle am Schirm unter den Nyquist fällt, trägt nur noch ihr Mittel — ausblenden UND nicht rechnen). Je feine Probe (Korn,
            // Riss, Grat) ihr Gewicht: die Meter-Rampe `fineFade` mal der Blende ihres Fußabdrucks (|fwidth| ihrer Rausch-Lage in Zellen
            // je Pixel, voll bis `FEIN_FUSS[0]`, ihr Mittel ab `FEIN_FUSS[1]`; die Zelle ist eine halbe Periode, der Nyquist 1 Zelle je
            // Pixel). Die drei Proben laufen in EINEM Zweig (`_zweigTSL`), nur wo eines ihrer Gewichte trägt — der ferne Pixel zahlt sie
            // nicht (Fund c9e2e2c3ca: bau 7,5–8,4 ms GPU am Dorf). Wo das Gewicht 1 ist (nah), rechnet jede Zeile bit-gleich wie zuvor;
            // die Ableitungen stehen außerhalb des Zweigs (WGSL: nur in gleichförmigem Fluss), der Atlas liest mit `textureLoad`.
            const FF = AnazhRealm.FEIN_FUSS;
            const fuss = (q) =>
                f(1.0)
                    .sub(_T.smoothstep(f(FF[0]), f(FF[1]), _T.fwidth(q).length()))
                    .mul(fineFade);
            const wKorn = fuss(gPos);
            const wRiss = fuss(rPos);
            const wGrat = gratPos ? fuss(gratPos) : null;
            const fein = AnazhRealm._zweigTSL(_T)(
                _T.vec3(_ra.raum(gPos), _ra.raum(rPos), gratPos ? _ra.raum(gratPos) : f(0.0)),
                wGrat ? wKorn.max(wRiss).max(wGrat) : wKorn.max(wRiss)
            );
            // das Korn trägt sein Gewicht (Mittel 0); Kavität und Grat gehen mit ihm in ihr Mittel (`_rauschMittel`), nie auf 0
            const mottle = fein.x.mul(wKorn);
            const crN = fein.y;
            const cavity = _T
                .pow(f(1.0).sub(crN.mul(crN)), f(2.4))
                .mul(wRiss)
                .add(f(AnazhRealm._f32(AnazhRealm._rauschMittel("kavitaet"))).mul(f(1.0).sub(wRiss)));
            // Härte → kantiger Bruch: harte, nicht-hölzerne, nicht-metallene Materialien (Fels · Stein · Kristall)
            // brechen per ridged noise (Grate + Bruch-Linien) + stärkere Schichtung; weich bleibt weich, Metall
            // behält den Schliff (1−metal). `hardF` ist ein NODE: Basis aus den Tags, per-Fragment moduliert von
            // `opts.hardDrive` (Terrain reicht `rockW` → steiniger Boden bricht karstig, Wiese bleibt weich).
            let hardF = W("haerte", hardBase);
            if (opts.hardDrive != null)
                hardF = hardF.add(asNode(opts.hardDrive, 0).mul(f(hardDriveOk))).clamp(0.0, 1.0);
            // Ein Term mit dem Gewicht 0 rechnet kein Rauschen: der Bruch nur, wo Härte ihn trägt (die Rinde nie), die
            // Schichtung nur, wo sie zählt (object-lokal, nie am Metall; das Terrain las sie × 0 — 1 von 26 Boden-Rauschen).
            const gratMittel = AnazhRealm._f32((0.5 - AnazhRealm._rauschMittel("betrag")) * 2.0);
            const ridge = bruch
                ? f(1.0)
                      .sub(fein.z.abs())
                      .sub(f(0.5))
                      .mul(f(2.0)) // [-1..1] scharfe Grate/Täler
                      .mul(wGrat)
                      .add(f(gratMittel).mul(f(1.0).sub(wGrat)))
                : null;
            // V18.337 — die RINDE bekommt stärkeren Kontrast: die Längs-Faser (mottle, vertikale
            // Streifen) + die Risse (cavity) sind das definierende Rinden-Detail (§0 „kaum Rinde-
            // Kontrast") → für bark verstärkt; Terrain/Werke unberührt (Faktor 1.0).
            const mottleAmp =
                (0.12 + di * 0.18) * (metal > 0.5 ? 0.7 : 1.0) * (opts.bark ? 1.7 : opts.faser ? 0.55 : 1.0); // das gehobelte Brett: die Faser ruhiger als die Rinde und der Fels
            const broadAmp = 0.12 + di * 0.12;
            const cavityAmpJs = (0.08 + ht * 0.16) * (opts.bark ? 2.2 : 1.0);
            const strataAmpJs = (1.0 - metal) * (0.07 + di * 0.17) * (opts.bark ? 0.4 : 1.0) * (objLocal ? 1 : 0);
            const strata =
                strataAmpJs > 0
                    ? _ra.raum(_T.vec3(pos.x.mul(0.5), pos.y.mul(opts.bark ? 1.2 : 3.4), pos.z.mul(0.5)))
                    : null;
            let mod = f(1.0).add(
                mottle // trägt fineFade schon (`wKorn`)
                    .mul(W("fleck", mottleAmp))
                    .mul(f(1.0).sub(hardF.mul(f(0.5))))
            ); // weiches Korn weicht dem Bruch
            if (ridge) mod = mod.add(ridge.mul(fineFade).mul(hardF.mul(f(0.3)))); // angulärer Bruch — skaliert mit hardF
            mod = mod.add(broad.mul(W("flaeche", broadAmp)));
            if (strataAmpJs > 0)
                mod = mod.add(strata.mul(W("schicht", strataAmpJs)).mul(f(1.0).add(hardF.mul(f(1.8))))); // Schichtung ∝ Härte
            mod = mod.sub(
                cavity
                    .mul(fineFade)
                    .mul(W("mulde", cavityAmpJs))
                    .mul(f(1.0).add(hardF.mul(f(1.3))))
            ); // Risse ∝ Härte
            albedo = albedo.mul(mod.clamp(0.5, 1.5));
            // Höhen-Gradient [0..1] (EINE Quelle für Verwitterung + Moos + Counter-Shading).
            const yLow = pos.y.mul(f(0.7)).add(f(0.5)).clamp(0, 1);
            // (2) TON warm↔kühl — ein Hue-Shift LIEST, wo Helligkeit auf Dunkel verschwindet.
            const toneMix = broad
                .mul(f(0.6))
                .add(mottle.mul(f(0.4)))
                .mul(f(0.5))
                .add(f(0.5))
                .clamp(0, 1);
            const toneTint = _T.mix(_T.vec3(0.9, 0.97, 1.12), _T.vec3(1.12, 1.0, 0.86), toneMix);
            albedo = albedo.mul(_T.mix(_T.vec3(1, 1, 1), toneTint, f(metal > 0.5 ? 0.28 : 0.46)));
            // (3) VERWITTERUNG/SCHMUTZ — Mulden + untere Zonen sammeln Schmutz (dunkler, entsättigt).
            // Der Schmutz der Kavität blendet mit ihr aus (`fineFade`, K53): was der Pixel nicht trägt, ist kein Mittel-Versatz —
            // unaufgelöst zog er jeden fernen Boden um 0,3 × Kavitäts-Mittel zur Erde (gate:nah-fern Luft aus: Y −4,5 %, Grün −0,022).
            const grime = cavity
                .mul(fineFade)
                .mul(f(0.5))
                .add(objLocal ? f(1.0).sub(yLow).mul(f(0.45)) : f(0.0))
                .clamp(0, 1);
            const lumA = albedo.x
                .mul(f(0.3))
                .add(albedo.y.mul(f(0.59)))
                .add(albedo.z.mul(f(0.11)));
            const dirt = _T.vec3(
                lumA.mul(f(0.52)).add(f(0.045)),
                lumA.mul(f(0.46)).add(f(0.032)),
                lumA.mul(f(0.38)).add(f(0.022))
            );
            albedo = _T.mix(albedo, dirt, grime.mul(f(opts.bark ? 0.18 : 0.3)));
            // (4) MOOS/FLECHTEN — DIE EINE Quelle. Treiber als Param: Werke = lebendig-Tag,
            //     Terrain = Feucht/Grün-Knoten, Rinde = klein. Geometrie (Patch × flach × tief) geteilt.
            const lebTag = Math.max(0, Math.min(1, (Number(t.lebendig) || 0) / 3));
            const mossDrive = opts.mossDrive != null || opts.bark ? asNode(opts.mossDrive, 0.12) : W("moos", lebTag);
            const flatN = asNode(opts.flatness, 1.0);
            // ein Treiber der Zahl 0 (der Boden: sein Moos ist Gesetz im Vertex, B15) trägt kein Gewicht — der Fleck wird nicht gelesen
            const mossW =
                opts.mossDrive === 0
                    ? f(0.0)
                    : mossDrive
                          .mul(
                              _ra
                                  .raum(wp.mul(f(0.55)))
                                  .mul(f(0.5))
                                  .add(f(0.5))
                          )
                          .mul(objLocal ? f(1.0).sub(yLow) : f(1.0)) // Terrain: Flachheit treibt, kein object-y
                          .mul(flatN)
                          .clamp(0, 1);
            // Die EINE Moos-Farbe: das Moos des Bodens (TERRAIN_GEOLOGY.mossTint = der nasse Grund der Palette, linear)
            // für jeden Leser — Boden, Fels, Rinde, Werke. Bis 06.10. trug der Kern daneben ein Literal (0,26/0,38/0,18,
            // eine Absichts-Farbe roh als linear).
            const moos = AnazhRealm.TERRAIN_GEOLOGY.mossTint;
            albedo = _T.mix(albedo, _T.vec3(moos[0], moos[1], moos[2]), mossW.mul(f(0.4)));
            // (5) COUNTER-SHADING (unten dunkler, oben heller) — nur object-lokal (Terrain: kein object-y).
            if (objLocal) albedo = albedo.mul(_T.mix(f(0.8), f(1.16), yLow));
            out.albedo = albedo;
            // (6) ROUGHNESS-VARIATION — nur mit Basis vom Aufrufer: das Korn variiert fein (Erhebung rau, Mulde
            // glänzt), Moos ist matt, eine feuchte kahle Niederung glänzt (`wetDrive`, Terrain). Für Werke sind
            // mossW/wetDrive ~0/null (kein Effekt).
            // DIE RAUHEIT DER ZEILE IST IHR MITTEL (material.K5): Korn, Fläche und Kavität schwanken um die Basis, im Verhältnis zu
            // ihr (die Ausschläge von 0,85 wie bis dahin) — eine polierte Bronze (0,25) bleibt poliert, und die Kavität zählt um
            // ihr Mittel (0,851 = E[(1 − n²)^2,4] über gelaende-core `rauschRaum`, σ 0,266). Bis material.K5 trug sie Absolut-Werte
            // und zog jedes Fragment im Nah-Feld um 0,153 glatter, als der Stoff sagt. Die Basis ist ein Knoten (die Rauheit des
            // Stoffs, `materialRoughness`: r184 liest sie je Bild, eine Änderung der Zeile wirkt ohne neues Programm) oder eine Zahl.
            if (opts.roughBase != null) {
                let _rN = asNode(opts.roughBase, 0.7)
                    .mul(
                        mottle
                            .mul(f(0.3 / 0.85))
                            .add(broad.mul(f(0.14 / 0.85)))
                            .sub(
                                cavity
                                    .sub(f(0.851))
                                    .mul(fineFade)
                                    .mul(f(0.18 / 0.85))
                            )
                            .add(f(1.0))
                    )
                    .add(mossW.mul(f(0.22)));
                if (opts.wetDrive != null) _rN = _rN.sub(asNode(opts.wetDrive, 0).mul(f(0.4)));
                out.roughNode = _rN.clamp(0.05, 1.0);
            }
        } catch (_e) {
            throw this._stoffBruch("der Substanz-Charakter", _e);
        }
        return out;
    }

    // Per-Fragment Multi-Klassen-Geologie als EIN geteilter Auslesewert (Toon UND PBR identisch): STEILE
    // (rohe Geometrie-Normale) → Fels/Geröll bricht durch; FLACH + FEUCHT (dampEarth im Basis-Albedo) →
    // Moos. smoothstep-Konkurrenz, per-Fragment (kein Vertex-Trapez). Render-only; Fehler → der
    // unveränderte Albedo.
    // DAS KORN DES SCHNITTS IM FRAGMENT (relief7, gelaende-core `schnittKorn`): im Schnitt eines Edits (unter der Decke) der Faktor
    // auf die Farbe des Bodens — Krume im Ah, Gefüge im Bv, Wurzeln in beiden, die Steine des Skeletts im Cv in der Farbe des Fels
    // (aus der Farbe der Ecke: C = Erde · (erde + hell · cvHell) + Fels · fels, nach dem Fels gelöst; unter 5 % Fels das Mittel des
    // Stoffs), die Erde dazwischen. Sein Mittel ist 1: die Ecke trägt das Mittel, das Fragment das Korn. Ein Körper im Raum, keine
    // Projektion (Streckung 1 : 1). Der Zweig läuft nur im Schnitt (die Fläche zahlt ihn nicht), im Band des Geomorph blendet er
    // mit 1 − f aus (das Ziel der gröberen Stufe trägt das Mittel). Kosten im Schnitt: 27 Zellen × 5 Ziehungen + 5 Proben im Atlas.
    _schnittKorn(T, wp, ra) {
        const GK = globalThis.__gelaendeCore;
        const BK = this._bodenStufenKnoten();
        const O = AnazhRealm._felsRechenwerkTSL(T, ra.raum);
        const FM = AnazhRealm.FELS_STOFF.mittel;
        const erdeU = (k) =>
            T.uniform(GK.anschnittErde(AnazhRealm.FELS_STOFF.basis, this._gelaende())[k]).onRenderUpdate(
                () => GK.anschnittErde(AnazhRealm.FELS_STOFF.basis, this._gelaende())[k]
            );
        const E = [erdeU(0), erdeU(1), erdeU(2)];
        const camD = wp.sub(T.cameraPosition).length();
        const pxM = camD
            .mul(2)
            .div(T.cameraProjectionMatrix.element(1).y.mul(T.screenSize.y))
            .mul(this._ensureAtmoUniforms().schirmJeSzene);
        const fn = T.Fn(([x, y, z, t, px, cr, cg, cb, er, eg, eb, r0, r1, r2, r3, r4]) => {
            const k = GK.schnittKorn(O, x, y, z, t, px, [r0, r1, r2, r3, r4]);
            const cut = GK.schnittFarbe(O, k, [cr, cg, cb], [er, eg, eb], FM);
            return T.vec3(cut[0], cut[1], cut[2]).div(T.max(T.vec3(cr, cg, cb), T.vec3(1e-4, 1e-4, 1e-4)));
        }).setLayout({
            name: AnazhRealm._fnName("schnittKorn"),
            type: "vec3",
            inputs: ["x", "y", "z", "t", "px", "cr", "cg", "cb", "er", "eg", "eb", "r0", "r1", "r2", "r3", "r4"].map((name) => ({ name, type: "float" })), // prettier-ignore
        });
        const schnitt = T.float(1).sub(BK.decke).mul(T.float(1).sub(BK.f));
        const c = BK.farbeEcke;
        // die fünf Proben im Atlas liest der Graph (gelaende-core `schnittRausch`) und reicht sie hinein
        const R = GK.schnittRausch(O, wp.x, wp.y, wp.z);
        const r = AnazhRealm._zweigTSL(T)(
            fn(wp.x, wp.y, wp.z, BK.tief, pxM, c.x, c.y, c.z, E[0], E[1], E[2], ...R),
            schnitt
        );
        return T.mix(T.vec3(1, 1, 1), r, T.float(1).sub(BK.f));
    }

    // DER STOFF DES BODENS ENTSTEHT AUS DEM NEUEN BUCH (takt 6, `KERN_TAUSCH.gelaende` → `_bodenNeu`): das Programm des Chunk-Bodens
    // liest das Gelände-Buch beim BAU (`_schnittKorn` · `schnittFarbe` · `schnittRausch` · `anschnittErde`, das Bodenprofil in
    // `_bodenStufenKnoten`, das Gitter im Rausch-Atlas) — der heiße Tausch leitete Chunks, Ferne und Wasser neu ab, das Programm
    // blieb am alten Buch (relief 8, 11100ee2: das Korn des Schnitts im Spiel unbewiesen, bis die Seite neu lud). Hier fällt, was
    // das Buch beim Bau las: der Atlas schreibt sein Gitter AM ORT neu (jeder Stoff, der ihn liest, sieht es im nächsten Bild),
    // das Bodenprofil und das Rechenwerk des Fels fallen, der Chunk-Stoff entsteht neu und tritt an jedem Netz an die Stelle des
    // alten (die Chunks, der Boden-Satz, die Kaskaden des Schattens erben ihn). → die Zahl der Netze, die den neuen tragen.
    // Band: webpack HMR — ein Modul, das sein Erzeugnis hält, erneuert es im accept-Handler, die Seite bleibt (webpack 5 `module.hot.accept`)
    _bodenStoffNeu() {
        const st = this.state;
        const A = globalThis.__rauschAtlas;
        if (A && A.tex && A.tex.image && A.tex.image.data) {
            A.tex.image.data.set(AnazhRealm._rauschAtlasDaten());
            A.tex.needsUpdate = true;
        }
        this._bodenStufenK = null;
        this._windFormMerk = null;
        this._pfuetzeK = null; // die Pfütze des Bodens (`_pfuetzeKnoten`) liest dasselbe Buch beim Bau
        // DER ALTE STOFF: der des Platzes und jeder, den ein Chunk trägt (der Platz kann leer stehen, wenn ein Bau dazwischen brach)
        const vor = st.voxelChunkMaterial;
        const alte = new Set(vor ? [vor] : []);
        for (const e of (st.voxelChunks || new Map()).values())
            if (e && e.mesh && e.mesh.material) alte.add(e.mesh.material);
        if (!alte.size) return 0;
        // FAIL-CLOSED (bild-diaet 4, 4496: ein Bruch im Bau ließ den Platz leer, die Chunks am alten Stoff): bricht der neue, steht
        // der alte wieder an seinem Platz und der Bruch steigt
        st.voxelChunkMaterial = null;
        let neu;
        try {
            neu = this._getVoxelChunkMaterial();
        } catch (e) {
            st.voxelChunkMaterial = vor;
            throw e;
        }
        // jedes Netz, das ihn trägt: in der Szene (der Boden-Satz zeichnet) und im Buch der Chunks (auch ein Netz außerhalb der Szene)
        const netze = new Set();
        st.scene.traverse((o) => alte.has(o.material) && netze.add(o));
        for (const e of (st.voxelChunks || new Map()).values())
            if (e && e.mesh && alte.has(e.mesh.material)) netze.add(e.mesh);
        for (const o of netze) o.material = neu;
        for (const a of alte) a.dispose();
        return netze.size;
    }

    // DER WERK-STOFF ENTSTEHT AUS DEM NEUEN GESETZ (bild-diaet 4, `STAMM_FAEDEN` `_substanceCharacter` · `_mikroGestalt` ·
    // `_buildPbrNodeMaterial`): bis hier lud jeder Tausch, der den Bau eines Stoffs änderte, die Seite kalt („_buildPbrNodeMaterial
    // greift r._werkStoffGestalt — die Seite trägt es über jede Ankunft“, diaet3 7.12.: der Fußabdruck der feinen Oktaven lag als
    // Patch, weil seine Abnahme ein Neu-Laden brauchte). Hier fällt, was das Gesetz beim Bau las: die Gestalten der Werk-Stoffe
    // (`_werkStoffGestalt`) und ihre geteilten Graphen (`werk:…`); der Boden entsteht neu (`_bodenStoffNeu`); jeder Stoff des
    // Verzeichnisses (`_werkStoffe`, jeder Bau von `_buildPbrNodeMaterial`) baut aus seiner Eingabe (`pbrBau`) zur Probe, und die
    // Knoten, die sein Bau schrieb und kein Leser seither umschrieb, ziehen in den alten Stoff (dieselbe Identität an jedem Netz, in
    // jedem Bündel und Register — r184 übersetzt das neue Programm im nächsten Bild); die Gestalt-Stoffe prüft ihr eigener Faden
    // (`_foundryStoffFaden`: sie lesen Mikro-Relief, Leuchten und Nässe aus diesem Buch). In Scheiben (`STOFF_FADEN_SCHEIBE_MS`), die
    // erste im Tausch. Band: Unreal Live Coding, Object Reinstancing (Epic) — die Instanzen tragen sofort die neue Gestalt.
    // → die Zeile der Antwort
    _werkStoffNeu() {
        const t0 = performance.now();
        const st = this.state;
        this._werkStoffGestalt = null;
        const G = this._geteilteGraphen;
        if (G) for (const s of [...G.keys()]) if (s.startsWith("werk:")) G.delete(s);
        const boden = this._bodenStoffNeu();
        const gen = (this._werkStoffGen = (this._werkStoffGen | 0) + 1);
        const reihe = [...(this._werkStoffe || [])];
        const Z = { stoffe: reihe.length, neu: 0, bruch: 0, fort: 0, scheiben: 0, maxMs: 0 };
        // DIE KARTE BAUT IHR PROGRAMM NEU (baum2): ihr Stoff ist ein Werk-Stoff, dessen Bau Knoten nach dem Bau weiterschreiben
        // (Licht des Laubs, Maske) — der Umzug der Plätze trug ihn nie, jeder Tausch dieses Buchs ließ die Karte im alten Programm
        // (baum1, OMEN: Stoff 244 vor ↔ nach dem Tausch). Ihr EIN Weg ist der Faden ihrer Zelle (stoff-karte `_karteProgrammNeu`):
        // ein Stoff aus dem Gesetz von jetzt an jedem Netz, das den alten trug, Bild und Wurf.
        const kat = this._kartenAtlas;
        const karte = kat && kat.mat && typeof this._karteProgrammNeu === "function" ? kat.mat : null;
        if (karte) {
            Z.karte = this._karteProgrammNeu(kat);
            if (typeof this._karteNerv === "function") this._karteNerv(kat, "Tausch des Stoffs"); // das neue Programm im Maß des Atlas
        }
        const SCHEIBE = AnazhRealm.STOFF_FADEN_SCHEIBE_MS;
        const scheibe = () => {
            if (gen !== this._werkStoffGen) return;
            const t = performance.now();
            while (reihe.length && performance.now() - t < SCHEIBE) {
                const ref = reihe.shift();
                const alt = ref.deref();
                if (!alt || alt === st.voxelChunkMaterial || alt === karte) {
                    if (!alt) (this._werkStoffe.delete(ref), Z.fort++);
                    continue;
                }
                this._werkStoffUmzug(alt, Z);
            }
            Z.scheiben++;
            Z.maxMs = Math.max(Z.maxMs, performance.now() - t);
            if (reihe.length) setTimeout(scheibe, 0);
            else if (Z.scheiben > 1) this.log("WERK-STOFF neu: " + this._werkStoffZeile(Z, 0, boden, null), "INFO");
        };
        scheibe();
        // ALT BLEIBT, was ohne Eingabe gebaut wurde (vor dem Verzeichnis, oder ein Klon): beim Namen mit Zahl, nie still
        const ohne = new Set();
        if (st.scene)
            st.scene.traverse((o) => {
                for (const m of o.material ? [].concat(o.material) : [])
                    if (m && m.userData && m.userData.isPbrMaterial && !m.userData.pbrBau) ohne.add(m);
            });
        Z.ohne = ohne.size;
        const gestalt =
            typeof this._foundryStoffFaden === "function" ? this._foundryStoffFaden() : "kein Faden der Gestalt";
        return this._werkStoffZeile(Z, reihe.length, boden, performance.now() - t0) + " · Gestalt-Stoffe: " + gestalt;
    }

    _werkStoffZeile(Z, offen, boden, ms) {
        return `Boden neu an ${boden} Netzen · Werk-Stoffe ${Z.stoffe}: neu ${Z.neu}${Z.karte != null ? ` · Karte neu an ${Z.karte} Netzen` : ""} · Bruch ${Z.bruch} · gegangen ${Z.fort} · offen ${offen}${Z.ohne ? ` · ALT ohne Eingabe ${Z.ohne} (bis zu ihrem Neubau)` : ""}${ms != null ? ` · ${Math.round(ms)} ms` : ""} · ${Z.scheiben} Scheibe(n), größte ${Math.round(Z.maxMs)} ms`; // prettier-ignore
    }

    // EIN WERK-STOFF ZIEHT UM (`_werkStoffNeu`): der Bau aus seiner Eingabe ist frisch (die Gestalt des Werks fiel), seine Knoten treten
    // an die Plätze, die der alte Bau schrieb und die noch seine sind — was ein Leser danach setzte (die Maske des Rings, ein Alter),
    // bleibt; Werte, die der neue Stoff liest und der alte nicht trägt, kommen hinzu. Bricht der Bau, bleibt der alte Stoff, laut
    _werkStoffUmzug(alt, Z) {
        const bau = alt.userData && alt.userData.pbrBau;
        if (!bau) return;
        let neu = null;
        try {
            neu = this._buildPbrNodeMaterial(bau.opts);
        } catch (e) {
            Z.bruch++;
            this._bruchMelden(`WERK-STOFF: ${alt.name || alt.uuid} baut nicht neu — ${(e && e.message) || e} (der alte Stoff bleibt)`); // prettier-ignore
            return;
        }
        if (!neu) return;
        const nb = neu.userData.pbrBau;
        for (const p of new Set([...Object.keys(bau.plaetze), ...Object.keys(nb.plaetze)])) {
            if ((alt[p] == null ? null : alt[p]) !== (bau.plaetze[p] == null ? null : bau.plaetze[p])) continue;
            alt[p] = nb.plaetze[p] == null ? null : nb.plaetze[p];
        }
        const [wa, wn] = [alt.userData.stoffWerte, neu.userData.stoffWerte];
        if (wn) {
            if (!wa) alt.userData.stoffWerte = Object.assign({}, wn);
            else for (const k of Object.keys(wn)) if (!(k in wa)) wa[k] = wn[k];
        }
        bau.plaetze = AnazhRealm._stoffPlaetze(alt);
        alt.needsUpdate = true;
        neu.dispose();
        Z.neu++;
    }

    _terrainGeologyAlbedo(_T, albedo, wp, roughOut, felsImVertex) {
        try {
            const G = AnazhRealm.TERRAIN_GEOLOGY;
            const au = this.state.atmoUniforms;
            const _ra = this._rauschAtlas();
            // das Korn des Schnitts (relief7): der Chunk trägt das Profil, die Ferne kein Edit
            if (felsImVertex) albedo = albedo.mul(this._schnittKorn(_T, wp, _ra));
            // STEILE ∈ [0,1] aus der ROHEN Geometrie-Normale (NICHT der geflatteten
            // Shading-Normale, die `normalWorld` im Farb-Knoten trägt) = die echte Hangneigung.
            const _steep = _T.float(1.0).sub(_T.normalWorldGeometry.y).clamp(0.0, 1.0);
            // die Freilegung des Kerns (gelaende-core `felsFrei`, B19: 35° → 45°), EINE Kurve mit Ecke, Punkt und Schnee
            const _FF = globalThis.__gelaendeCore.FELS_FREI_ST;
            const _rockSteil = _T.smoothstep(_T.float(_FF[0]), _T.float(_FF[1]), _steep);
            // im Schnitt eines Edits nur im R (`felsProfil`, relief6): der Chunk trägt das Profil, die Ferne kein Edit
            // die Lava deckt den Fels (C8, gelaende-core `lavaLeib`, Hon 1994: die Stirn der Zehe steht 1–2 m, am Fuß 63°): ihre
            // steile Wand ist ihr EIGENER Leib, kein freigelegter Kern — bis hier legte die Freilegung Bänke und Steinmittel
            // golden gestreift über jede Stirn der Zunge (Studio 300 s)
            const _unterKruste = roughOut && roughOut.kruste ? _T.float(1).sub(roughOut.kruste.deckung) : _T.float(1);
            const _rockW = (felsImVertex ? _rockSteil.mul(this._bodenStufenKnoten().felsProfil) : _rockSteil).mul(
                _unterKruste
            );
            // DAS MOOS IST NIE WIESE (B15): das Gewicht des Teppichs reist vom Gesetz je Ecke (`aMoos`, gelaende-core `felsStoff`
            // `moosW`); Halm, Krone und Wiesen-Grund lesen Grün × (1 − Moos). Bis hier hielt `_green` jedes grüne Polster für Gras
            // und legte die Halme mit 0,95 darüber — keine Farbe des Moos-Gesetzes erreichte das Fragment. Die Ferne trägt kein Moos-Gewicht.
            // DIE DECKUNG JE PIXEL (B15d, OMEN 04:20): die Ecke trägt nur den Vorrat (`aMoos` = gelaende-core `moosVorrat`, glatt auf
            // dem 5,4-m-Gitter der Feuchte), die Schwelle über dem Fleck-Rauschen (λ 8 m) schneidet der Pixel an seinem Weltort nach
            // DEMSELBEN Kern-Ausdruck (`moosDeckeVorratO`, acht Hashes) — bis hier lag die Deckung je Ecke der 1,8-m-Masche, und jeder
            // Fleck trug ihre geraden Kanten. Früh ab: ohne Vorrat 0, voller Vorrat 1, die Hashes nur dazwischen
            const GK = globalThis.__gelaendeCore;
            const _O = AnazhRealm._felsRechenwerkTSL(_T, _ra.raum);
            const _moosQ = felsImVertex ? this._bodenStufenKnoten().moos : null;
            const _moosVoll = 1 + 2 * GK.MOOS.rand;
            const _camD = wp.sub(_T.cameraPosition).length();
            const _pxM = _camD
                .mul(2)
                .div(_T.cameraProjectionMatrix.element(1).y.mul(_T.screenSize.y))
                .mul(this._ensureAtmoUniforms().schirmJeSzene);
            // die Körnung des Rands (die Kuppen, `moosRandKornO`) weicht unter dem Fußabdruck des Pixels — wie die Kuppe selbst
            const _moosRandKorn = _T
                .float(1.0)
                .sub(
                    _T.smoothstep(AnazhRealm.FEIN_FUSS[0], AnazhRealm.FEIN_FUSS[1], _pxM.mul(1 / GK.MOOS_KUPPE.zelle))
                );
            const _moosW = felsImVertex
                ? _T
                      .Fn(() => {
                          const m = _T.step(_T.float(_moosVoll), _moosQ).toVar();
                          _T.If(_moosQ.greaterThan(1e-4).and(_moosQ.lessThan(_moosVoll)), () => {
                              m.assign(
                                  GK.moosDeckeVorratO(_O, wp.x, wp.y, wp.z, _moosQ, GK.MOOS.lambda, _moosRandKorn)
                              );
                          });
                          return m;
                      })()
                      .toVar()
                : _T.float(0.0);
            // der Nerv des Vorrats (Selbsttest gelaende-core): Mutante „der Stoff liest keinen Vorrat (moosVorratHaelt(false))“ feuert
            const _vorratBruch = GK.moosVorratHaelt(!!_moosQ || !felsImVertex);
            if (_vorratBruch) this._bruchMelden(`MOOS-VORRAT: der Pixel schneidet nicht das Gesetz der Ecke — Abweichung vorher 0 → jetzt ${_vorratBruch.wert} · Schwelle ${_vorratBruch.schwelle} (Teppich θ(D) ± r, Bartels 2018) · Täter stamm/stoff-material.js · gelaende-core moosDeckeVorratO`); // prettier-ignore
            // DER SCHUTT liegt, wo das Schicht-Gesetz den Schutthang legt — das Gewicht trägt der Vertex (`aSchutt`, `_felsStoff`
            // aus gelaende-core `hoehe(…, aus).schutt`), nie die Steile der Masche: bis zur Nachbesserung 2 lag er ab 28° auf
            // jedem Hang (der grüne Hügel grau, der 42°-Dorfhang zu 85 % Schutt), und das 28°–34°-Band streifte die 30°-Rampe in
            // den Reihen des Netzes. Die Ferne trägt den Schutt in ihrer Farbe (voxel-worker `fernFelsStoff`: gelaende-core
            // `felsStoffPunkt` mit `fern`, dasselbe Gesetz wie der Vertex der Nähe).
            const _gRock = au && au.geoRock ? au.geoRock : _T.float(1.0);
            // DER HANG-SCHUTT DER FERNE (boden#1): der Chunk legt den Schutt des Steilen als Flecken, deren Mittel der Anteil IST
            // (gelaende-core `hangSchutt` im Vertex, `aSchutt`); die Ferne trägt keine Flecken, nur dieses Mittel nach DERSELBEN
            // Kurve der Steile (`HANG_SCHUTT_ST`, 30° … 50°) über dem Fels — so trägt der Hang hinter dem Ring der Chunks denselben Ton.
            const _HS = globalThis.__gelaendeCore.HANG_SCHUTT_ST;
            const _hangFern = felsImVertex
                ? _T.float(0)
                : _T.smoothstep(_T.float(_HS[0]), _T.float(_HS[1]), _steep).mul(_T.float(1).sub(_rockW));
            const _screeW = felsImVertex ? this._bodenStufenKnoten().schutt : _hangFern.mul(G.schutt);
            // DER FELS-STOFF (K17, gelaende-core `FELS`): wo das Netz den Fels trägt (der Chunk-Boden, `felsImVertex`),
            // IST die Vertex-Farbe der Fels — `_felsStoff` hat Pakete, Rinde, Mulden, Flechte und Moos aus dem Gesetz
            // aufgelegt und trägt die Mittel dessen, was die Masche nicht trägt (`felsMittelWerte`); die Ferne (Fern-Ring)
            // trägt das Mittel des Stoffs (`FELS_STOFF.mittel`). Der EINE Detail-Term legt das Feine nach DEMSELBEN Gesetz
            // (`felsLage`, `felsKanten`) relativ zu diesen Mitteln auf: die Bank im Paket (Mächtigkeit je Paket, Grenzen
            // gezogen und je Fuge gewellt — wo zwei Fugen sich kreuzen, keilt die Bank aus), die Fuge als KANTE (die Kehle
            // dunkel, die Oberkante hell, je Fuge ihre Weite, auf einem Teil der Länge ausgekeilt) und die Klüfte (schräg,
            // ihre Lage je Paket, an der Fuge nur ein Versatz). EINE Probe im Rausch-Atlas wellt die Schichten im Großen,
            // das Auge blendet aus, was der Pixel nicht trägt. Bis zur Nachbesserung lasen sich gleich hohe Bänke mit
            // geraden Strich-Fugen und je Bank neu ansetzenden Klüften als Ziegelmauer.
            const FS = AnazhRealm.FELS_STOFF;
            const FF = FS.gesetz.fein;
            // EIN Rechenwerk (K17, Nachbesserung 2): der Fein-Term IST das Gesetz (gelaende-core `felsFein`, `schuttKorn`) —
            // derselbe Code wie im Vertex, hier mit TSL-Knoten gerechnet (`_felsRechenwerkTSL`, dieselbe 32-Bit-Ziehung, die Welle
            // aus EINER Probe im Rausch-Atlas — der Vertex liest denselben Wert, gelaende-core `rauschRaum`). Er läuft nur, wo Fels oder Schutt liegt (ein Zweig: die Wiese zahlt ihn nicht), das Auge blendet aus, was
            // der Pixel nicht trägt: Bänke und Klüfte `fern` m, Kanten `fugeFern` m, das Schutt-Korn nach seinen Pixeln (die
            // Kante eines Steins unter 1,5 … 4 Pixeln — Schirm-Meter je Pixel aus Abstand, Projektion und Schirmhöhe).
            // DIE DECKE IST EINE FLÄCHE (B15a; Bartels et al. 2018: geschlossene Decke ab 0,65): die Dichte des Kern-Gesetzes
            // (`moosPolsterDichteO`, dasselbe Rechenwerk wie die Polster der Nähe) besitzt den Pixel — Halm, Wiese und Grund weichen
            // ihr ganz, wo sie schließt; vorher wich das Gras nur dem Gewicht (0,59 … 0,71) und lag zu einem Drittel über dem Teppich
            // (OMEN 05:45: der dunkle Hof) die Wiese wich der Rampe 0,15 … 0,65 des Felds, das Moos stand erst am Rand (`_sR`, die
            // Bucht zieht ihn bis 0,5 m einwärts): dazwischen lag der nackte Grund als brauner Saum. EINE Kante: der Grund weicht nur,
            // wo der Rand sicher deckt (`MOOS_SAUM.voll`), sonst deckt ihn das Moos selbst (`_deckeR` mischt ganz)
            const _decke = _T.smoothstep(GK.MOOS_SAUM.voll, 1.0, _moosW);
            const _keinMoos = _T.float(1.0).sub(_decke);
            let _moosDeckt = null; // der Rand des Mooses (`_deckeR`), den der Bestand der Wiese (`roughOut.gruen`) liest
            const _nahB = _T.float(1).sub(_T.smoothstep(FF.fern[0], FF.fern[1], _camD));
            const _kornSicht = _T.smoothstep(1.5, 4, _T.float(FS.gesetz.geroell.korn).div(_pxM));
            // DIE KANTE NACH IHREN PIXELN (w28-funkeln): die Kante der Fuge ist 0,08 m (die helle Oberkante `rand`) und 0,1 m (die
            // dunkle Kehle `kehle`) hoch — sie fällt nach DERSELBEN Regel wie das Korn auf ihr Mittel 1 (unter 1,5 … 4 Pixeln der
            // schmaleren; 75°, 1080 Zeilen: voll bis 14 m, fort ab 38 m), `fugeFern` bleibt die Grenze des Zweigs. Bis hier blendete
            // sie nur nach Metern (30 … 80 m): dort ist ein Pixel 0,04 … 0,11 m, die Kante 0,7 … 1,9 Pixel — ein Pixel trug sie ganz,
            // hell oder dunkel je Pixel: 0,26 % des Hangs sprangen um > 0,25 Luma gegen ihre acht Nachbarn (65010917
            // `bild:dorf@0.42`, 238 von 446 dunkel: kein Glanz). Linse: gate:hoehlen-sicht (f).
            const _kanteSicht = _T.smoothstep(1.5, 4, _T.float(Math.min(FS.gesetz.rand, FS.gesetz.kehle)).div(_pxM));
            _kanteSicht._anazhPixelSicht = "kante";
            const _nahF = _T
                .float(1)
                .sub(_T.smoothstep(FF.fugeFern[0], FF.fugeFern[1], _camD))
                .mul(_kanteSicht);
            // der Fein-Term läuft nur am Chunk (das Korn der Ferne ist ihr Mittel `schuttMittel`, kein Zweig für den Hang-Schutt der Ferne)
            const _gate = _rockW.add(felsImVertex ? _screeW : _T.float(0)).mul(_gRock);
            // DIE FELS-FUNKTION (K17-3): das Gesetz rechnet in EINER WGSL-Funktion (`felsFein`), ihre Wiederholungen als Schleifen
            // (gelaende-core `falte`: die neun Zellen des Schutts, die vier Bank-Grenzen) und die Ziehung als EINE Funktion
            // (`felsZufall`) — ausgeschrieben stand jede Ziehung 78-mal im Boden-Programm (96 050 → 149 521 Zeichen WGSL), und
            // swiftshader übersetzte sie vor dem ersten Bild. Die Welle liest der Graph (EINE Probe im Rausch-Atlas, `felsWelle`)
            // und reicht sie hinein; der Aufruf steht im Zweig (die Wiese zahlt ihn nicht).
            // DIE GEOLOGIE DER LAGE (Karte 2 planet.geologie.gebirge#1): Streichen, Einfallen und Faltung der Bänke sind Gesetz des
            // Orts (gelaende-core `felsGeologie`) — fünf Uniforms, je Bild aus der Lage der Welt gelesen (gemerkt je Erbgut); der
            // Vertex (`felsStoff`) liest dieselbe Geologie. Die Heimat trägt `FELS_GEO_HEIMAT` (Faltung 0: dieselbe Fläche).
            // Der Nerv der Falte (gelaende-core `faltungHaelt`, C14): je NEUER Geologie einmal gefragt, still bis zum Bruch.
            let _geoNervG = null;
            const _geoLage = () => {
                const g = GK.felsGeologie(this._gelaende());
                if (g !== _geoNervG) {
                    _geoNervG = g;
                    const grund = GK.faltungHaelt(g);
                    if (grund) this._bruchMelden(`FALTUNG der Lage: ${grund} (Täter: gelaende-core FALTUNG)`);
                    // der Nerv der Lagerstätte (B20): Körper und Nebengestein, der Stoff des Erzkörpers im Band der Quelle
                    const lager = GK.lagerFelsHaelt(g, GK.felsLagerStoff);
                    if (lager) this._bruchMelden(`${lager} (Täter: gelaende-core LAGER_FELS)`);
                }
                return g;
            };
            const _geoU = (f) => _T.uniform(f(_geoLage())).onRenderUpdate(() => f(_geoLage()));
            const _geo = {
                te: _geoU((g) => g.te),
                cs: _geoU((g) => g.cs),
                sn: _geoU((g) => g.sn),
                amp: _geoU((g) => g.amp),
                k: _geoU((g) => g.k),
                // das Gestein der Wand (C14, gelaende-core `felsGeoGestein`): Faktor der Bank und harter Anteil aus der Zeile der Tafel
                bf: _geoU((g) => g.bf),
                sand: _geoU((g) => g.sand),
            };
            // Die Geologie reist als ARGUMENT in die Fels-Funktion, nie als Uniform in ihrem Rumpf: ein Rumpf mit Layout baut EINMAL,
            // und das zweite Programm, das ihn ruft (die Albedo-Lampe der Prüfbühne), trug die Uniforms nicht — „struct member
            // nodeUniform0 not found“ (WGSL, GTX 1050 und swiftshader gleich: gate:pruefbuehne-licht S0 Albedo, Kopf 9).
            const _welle = GK.felsWelle(_O, wp.x, wp.y, wp.z, _geo);
            const _felsFn = _T
                .Fn(([x, y, z, w, te, cs, sn, amp, k, bf, sand, fuss]) => {
                    const _G = { te, cs, sn, amp, k, bf, sand };
                    // `fuss` = Schirm-Meter je Pixel (`_pxM`): Farbe und Körper der Bank stehen als ihr Mittel, wo der Pixel sie
                    // nicht trägt — dieselbe Nyquist-Regel wie die Masche des Studios (gelaende-core `felsTraegtO`)
                    const _f = GK.felsFein(_O, FS.basis, x, y, z, w, _G, fuss);
                    // DER KÖRPER DER WAND (B19, gelaende-core `felsWand`): Rippe, Kehle, Scholle und Rinne aus DERSELBEN Lage;
                    // xyz reisen als Abstand zur 1 (der Zweig ohne Gewicht gibt 0 → Bank, Kante, Korn 1, Körper 0)
                    return _T.vec4(
                        _f.bank.sub(1),
                        _f.kante.sub(1),
                        GK.schuttKorn(_O, x, z).sub(1),
                        GK.felsWand(_O, _G, x, y, z, null, _f.lage, fuss)
                    );
                })
                .setLayout({
                    name: AnazhRealm._fnName("felsFein"),
                    type: "vec4",
                    inputs: [
                        { name: "x", type: "float" },
                        { name: "y", type: "float" },
                        { name: "z", type: "float" },
                        { name: "w", type: "float" },
                        { name: "te", type: "float" },
                        { name: "cs", type: "float" },
                        { name: "sn", type: "float" },
                        { name: "amp", type: "float" },
                        { name: "k", type: "float" },
                        { name: "bf", type: "float" },
                        { name: "sand", type: "float" },
                        { name: "fuss", type: "float" },
                    ],
                });
            // DER KÖRPER DES LAGERS TRÄGT KEINE BANK (B20, gelaende-core `lagerAusbissO`, dasselbe Gesetz wie Ecke und Punkt): wo
            // der Erzkörper die Fläche schneidet, gehen Bank, Kante, Korn und Wand-Relief des Nebengesteins zur 1 — der Gang ist EIN
            // Körper im Ton seines Stoffs (die Ecke trägt ihn schon), sein Rand folgt dem Kontakt; voll ab Ausbiss ½ (das Maß von
            // `felsBoden` und `lagerFelsHaelt`). Bis hier liefen die Bänke als Treppe quer über den Quarz. Das Fels-Gewicht hebt der
            // Ausbiss hier NICHT (verworfen 12.12.: das Fein dunkelte den Quarz, ΔE00 10,4 → 8,4). USGS OF 1984-0096: Gossan ohne Boden.
            const _lagerU = (f) => _geoU((g) => f(GK.lagerKoerperU(g)));
            const _lagerK = {
                steil: _lagerU((k) => k.steil),
                maechtig: _lagerU((k) => k.maechtig),
                abstand: _lagerU((k) => k.abstand),
                welle: _lagerU((k) => k.welle),
                welleL: _lagerU((k) => k.welleL),
                aus: _lagerU((k) => k.aus),
            };
            const _lagerFrei = felsImVertex
                ? _T.min(1, GK.lagerAusbissO(_O, _geo, _lagerK, wp.x, wp.y, wp.z).mul(_lagerU((k) => 2 * k.an)))
                : _T.float(0);
            const _feinV4 = AnazhRealm._zweig4TSL(_T)(
                _felsFn(
                    wp.x,
                    wp.y,
                    wp.z,
                    _welle,
                    _geo.te,
                    _geo.cs,
                    _geo.sn,
                    _geo.amp,
                    _geo.k,
                    _geo.bf,
                    _geo.sand,
                    _pxM
                    // der Ausbiss der Lager liest den Raum nur, wo der Fels trägt: er rechnet im Zweig (A163)
                ).mul(_T.float(1).sub(_lagerFrei)),
                _gate
            );
            const _feinV = _feinV4.xyz.add(1);
            // DER KÖRPER DER WAND reist als HÖHE (m) an die Normale des Bodens (`_baseN`): mit dem Gewicht des Felsens und der
            // Blende der Bänke (`fern`); die Spanne des Gesetzes an der Lage des Orts hält der Nerv `felsReliefHaelt`
            if (roughOut) roughOut.felsRelief = { hoehe: _feinV4.w.mul(_rockW.mul(_gRock)).mul(_nahB), geo: _geoLage };
            // die Decke (B15a, `GK.moosDecke`): unter dem Moos gehen Bank/Kante des Felsens und das Korn des Gerölls zur 1 — der
            // Teppich liegt über Fuge und Kiesel, seine Grenze folgt dem Fleck, nie der Zelle (vorher Stein × Polster, doppelt)
            const _fein = GK.moosDecke(
                _O,
                _moosW,
                _T.mix(_T.float(1), _feinV.x, _nahB).mul(_T.mix(_T.float(1), _feinV.y, _nahF))
            );
            // DER GRUND DES FELS-PIXELS IST STEIN (B19; Geiss 2007: das Gewicht des Stoffs je Pixel aus der Steile, sein Ton aus
            // dem Stoff, nie aus dem Netz): wo die Ecke Wiese trägt (der Grün-Treiber `gruenSchwelle`, ohne das Moos des Gesetzes),
            // liegt unter dem Fels des Pixels das Mittel des Kerns `FS.mittel` — bis hier trug die Wand dort das Grün der groben
            // Ecke, mit den Bänken des Fein darin (Pc 89,3 % gegen Millook, der Schleier der Rückwand)
            const _FM = _T.vec3(FS.mittel[0], FS.mittel[1], FS.mittel[2]);
            const _eckeWiese = _T
                .smoothstep(_T.float(0.0), _T.float(G.gruenSchwelle), albedo.y.sub(albedo.x.add(albedo.z).mul(0.5)))
                .mul(_keinMoos);
            // A154: auch die Ferne liest den Fels aus ihrem Vertex (`fernFelsStoff`, die Decke der Gelände-Form `formStoffMisch`)
            // — das Mittel `FS.mittel` nur, wo die grobe Ecke Wiese trägt; vorher stand der Aschekegel 9076350146 (Albedo
            // ≤ 0,1, Essack 2020) am Steilen der Ferne im hellen Mittel des Kalks
            const _felsGrund = _T.mix(albedo, _FM, _eckeWiese);
            const _rockCol = _felsGrund.mul(_fein);
            // Der Schutthang trägt sein Korn mit dem Gewicht des Schutts im Vertex (`aSchutt`, `_felsStoff`); der Fels dominiert.
            // Wo der Pixel den Stein nicht trägt, bleibt das Mittel des Gerölls (`schuttMittel`: es wirft Schatten in sich).
            // Die Steine liegen, wo das Gesetz Schutt sagt, ganz (`aSchutt` / `schutt`): die 15 % Boden im Ton des Vertex tragen
            // kein eigenes Korn — mit dem Gewicht des Tons (0,85) fehlte dem Hang ein Sechstel seiner Streuung.
            const _kornFern = GK.moosDecke(_O, _moosW, _T.mix(_T.float(GK.schuttMittel()), _feinV.z, _kornSicht));
            const _kornW = _screeW.div(G.schutt).clamp(0, 1).mul(_gRock);
            // der Schutt des Steilen der Ferne (`_hangFern`): der Ton des Stoffs mit seinem Gewicht und das Mittel seines Korns —
            // den Schutt des Schicht-Gesetzes, den Fächer und den Anschnitt trägt der Fern-Vertex (`felsStoffPunkt` mit `fern`)
            const _grund = felsImVertex ? albedo : _T.mix(albedo, _FM, _screeW.mul(_gRock).mul(_eckeWiese));
            let _out = _grund.mul(_T.mix(_T.float(1), _kornFern, _kornW));
            _out = _T.mix(_out, _rockCol, _rockW.mul(_gRock));
            // Moos + Ton/Korn/Kavität aus dem EINEN Substanz-Kern (wie Werke + Rinde); die Geologie-Basis
            // (Fels/Geröll) bleibt terrain-eigen. objectLocal:false (absolute Welt-Höhe). Feucht-/Grün-Treiber
            // × Flachheit speisen das Moos; `wp·0.16` = welt-kohärente Feature-Skala (naht-frei).
            const _flat = _T.float(1.0).sub(_steep);
            // DER GRUND TRÄGT DIE WIESE (w28-wiese-schale): der Vertex trägt die Wiese als BESTAND (`WIESEN_GRUND.farbe` = das Mittel
            // des Halms × die Selbstbeschattung `FERN_FARBE.halmSchatten`, × der Tint des Orts) — so liest sie aus Kilometern. Wo
            // die Büschel der Ferne ausdünnen (jenseits der Übergabe bis zum Ende der Ferne `fern.bis`), sieht das Auge die besonnte
            // Krone des Bestands: der Grund der Wiese trägt dort das Mittel des Halms selbst (÷ halmSchatten), über radius/2 … radius
            // eingeblendet, über 0,4 … 0,8 × bis zurück zum Bestand (vor dem Ring der Chunks, 172,8 m: der Fern-Ring trägt den
            // Bestand, keine Naht). Bis hier lag dort der Bestands-Ton (0,4 ×): zwischen den
            // ausdünnenden Büscheln ein dunkler, nackter Grund.
            {
                const _NW = AnazhRealm.NAH_WIESE;
                const _camW = wp.sub(_T.cameraPosition).length();
                const _kroneW = _T
                    .smoothstep(_T.float(_NW.radius * 0.5), _T.float(_NW.radius), _camW)
                    .mul(
                        _T
                            .float(1.0)
                            .sub(_T.smoothstep(_T.float(_NW.fern.bis * 0.4), _T.float(_NW.fern.bis * 0.8), _camW))
                    );
                const _gW = _T
                    .smoothstep(_T.float(0.0), _T.float(G.gruenSchwelle), albedo.y.sub(albedo.x.add(albedo.z).mul(0.5)))
                    .mul(_keinMoos);
                _out = _out.mul(
                    _T.mix(_T.float(1.0), _T.float(1 / AnazhRealm.FERN_FARBE.halmSchatten), _gW.mul(_kroneW).mul(_flat))
                );
            }
            const _g2 = _out.y;
            const _rb2 = _out.x.add(_out.z).mul(0.5);
            const _lum2 = _out.x.mul(0.3).add(_out.y.mul(0.59)).add(_out.z.mul(0.11));
            const _green = _T.smoothstep(_T.float(0.0), _T.float(G.gruenSchwelle), _g2.sub(_rb2));
            // die Wiese: das Grün ohne das Moos des Gesetzes (B15) — die Nässe liest weiter das ganze Grün (Moos bleibt matt)
            const _wiese = _green.mul(_keinMoos);
            // DIE KRUME DER OFFENEN ERDE (A129, gelaende-core `krumeFlaeche`, Cierniewski 2008: die raue Krume reflektiert um
            // KRUME_RAU 1,3 weniger als die glatte): EIN Gesetz trägt die Erde der Bühne (worlds/huelle) und der Welt — die Erde
            // ohne Wiese, Fels, Schutt, Moos, Asche und Kruste trägt ihren Faktor und ihre Höhe; das Raum-Rauschen der Krume trägt
            // schon `_schnittKorn` (die Proben 0 und 1 gehen hier als 0 hinein, kein zweiter Kontrast). Der Fern-Ring trägt den
            // fernen Zweig (die Konstante 1/KRUME_RAU), wertgleich zur Nähe dort: keine Naht am Ring der Chunks.
            {
                const _erdeW = _T
                    .float(1)
                    .sub(_green)
                    .mul(_T.float(1).sub(_rockW.mul(_gRock)))
                    .mul(_T.float(1).sub(_kornW))
                    .mul(_keinMoos)
                    .mul(roughOut && roughOut.asche ? _T.float(1).sub(roughOut.asche.deckung) : _T.float(1))
                    .mul(roughOut && roughOut.kruste ? _T.float(1).sub(roughOut.kruste.deckung) : _T.float(1))
                    .clamp(0, 1);
                const _R0 = [_T.float(0), _T.float(0)];
                let _kr;
                if (felsImVertex) {
                    const _pxM = wp
                        .sub(_T.cameraPosition)
                        .length()
                        .mul(2)
                        .div(_T.cameraProjectionMatrix.element(1).y.mul(_T.screenSize.y))
                        .mul(this._ensureAtmoUniforms().schirmJeSzene);
                    _kr = _T
                        .Fn(() => {
                            const k = _T.vec2(GK.krumeFlaeche(_O, wp.x, wp.z, _R0, _pxM, false).faktor, 0).toVar();
                            _T.If(_pxM.lessThan(GK.krumeNahPxM), () => {
                                const n = GK.krumeFlaeche(_O, wp.x, wp.z, _R0, _pxM, true);
                                k.assign(_T.vec2(n.faktor, n.hoehe));
                            });
                            return k;
                        })()
                        .toVar();
                    if (roughOut) roughOut.krumeRelief = { hoehe: _kr.y.mul(_erdeW), gewicht: _erdeW };
                } else _kr = _T.vec2(GK.krumeFlaeche(_O, wp.x, wp.z, _R0, _T.float(1e3), false).faktor, 0);
                // der Ah (gelaende-core `ahHumus`, FAO 2006): die offene Erde behält ihr L*, ihr Chroma fällt auf 5 bei 10YR
                _out = _T.mix(_out, GK.ahHumus(_out, _T), _erdeW).mul(_T.mix(_T.float(1), _kr.x, _erdeW));
            }
            const _damp = _T.float(1.0).sub(_T.smoothstep(_T.float(G.mossDampLo), _T.float(G.mossDampHi), _lum2));
            // DAS MOOS IST GESETZ (boden#1): der Vertex trägt es — am Chunk `felsStoff`, im Fern-Ring `felsStoffPunkt` mit `fern`
            // (gelaende-core `moosDeckung`: Feuchte, Klima, Schatten, Steile; fern das Mittel des Flecks). Der Shader legt kein
            // zweites: bis zur Naht-Messung trug die Ferne hier einen Zwilling aus Grün × Dunkel (`geoMoss` · `mossMax`), an 13 von
            // 29 Posen eine Naht des Mooses an der Grenze Chunk ↔ Ring.
            // (A163) die Zahl 0, kein Knoten: der Kern liest dann kein Rauschen für ein Moos mit Gewicht 0 (6 Ladungen je Pixel)
            const _mossDrive = 0;
            // Feuchte-Glanz: eine nasse, KAHLE Niederung (damp hoch, nicht grün) glänzt (niedrigere Rauheit);
            // Moos bleibt matt. Aus DEMSELBEN Feld, das das Moos treibt.
            // DIE ASCHE IST TROCKENES PULVER (w28-brand-bild, `roughOut.asche` aus `_wegeBodenFarbe`): dunkel und nicht grün las
            // dieser Treiber sie als nasse Niederung (Y 0,052 an `mossDampLo`: Rauheit 0,94 → 0,54, der Brandfleck glänzte wie
            // nasser Fels) — auf ihrer Decke steht er, die Nässe des Regens legt `_naesseImStoff` weiter darüber
            const _asche = roughOut && roughOut.asche ? roughOut.asche : null;
            const _wet0 = _damp.mul(_T.float(1.0).sub(_green)).clamp(0.0, 1.0);
            const _wet1 = _asche ? _wet0.mul(_T.float(1.0).sub(_asche.deckung)) : _wet0;
            // DIE ERDE IST KEINE NASSE NIEDERUNG (flur S2, `roughOut.erde` aus `_wegeBodenFarbe`): der gewendete Acker (Y 0,047 unter
            // `mossDampLo`) glänzte wie nasser Fels — auf der Decke aus Acker und Weg steht der Treiber
            const _wet2 = roughOut && roughOut.erde ? _wet1.mul(_T.float(1.0).sub(roughOut.erde.deckung)) : _wet1;
            // DIE KRUSTE IST KEINE NASSE NIEDERUNG (B13a/C8): der Basalt (Albedo ≤ 0,1) lag unter `mossDampLo` und trug Rauheit
            // 0,94 − 0,4 = 0,54, nasses Blech — auf der Decke der Lava steht der Treiber, wie auf Asche und Acker
            const _wetDrive =
                roughOut && roughOut.kruste ? _wet2.mul(_T.float(1.0).sub(roughOut.kruste.deckung)) : _wet2;
            // (Die „trockenen braun-gelben Flecken" — Albedo × (1,32 · 1,12 · 0,6) auf jedem nicht-grünen, nicht-
            // feuchten Boden — sind gefallen: sie färbten die Laubstreu orange, Farben außerhalb der Palette.)
            // DER WIESEN-GRUND liegt im Gesetz (K53, `_bodenFarbeAt` · `attachFieldColors`, `WIESEN_GRUND`): der Vertex trägt das
            // Mittel des Halms schon — Chunk, Fern-Ring, Feld-Pass und Panorama lesen EINE Zahl. Bis K53 mischte ihn nur dieses
            // Fragment (Gewicht Grün × Flachheit × Fleck): Boden-Satz und Fern-Ring lagen +20 % über dem CPU-Gesetz, das der
            // Feld-Pass zeichnet (gate:nah-fern, Luft aus). Hier lebt nur noch die Farbe des Halms für das Relief der Nähe.
            const _mg = AnazhRealm.MEADOW_GREEN;
            const _sp = AnazhRealm.GRAS_SPITZE;
            const _wg = AnazhRealm.WIESEN_GRUND.halmMittel; // das Relief der Nähe trägt das Mittel des Halms, die Ferne den Bestand
            const _wurzel = _T.vec3(_mg[0], _mg[1], _mg[2]);
            const _spitze = _T.vec3(_sp[0], _sp[1], _sp[2]);
            const _krone = _T.vec3(_wg[0], _wg[1], _wg[2]);
            // (Der Waldboden liegt unter den echten Kronen — `_wegeBodenFarbe` mischt die Laubstreu der Kronen-Karte;
            // der Fragment-Zwilling, der grüne feuchte Niederungen zum dunklen Wald-Kern-Ton zog, ist gefallen.)
            // Gras als Oberflächen-Funktion: keine Halm-Geometrie — die Wiese lebt als hochfrequente Blatt-
            // Schattierung des Bodens, NAH eingeblendet (fern trägt der Meadow-Grund). ≈0 Kosten (Noise + Mix),
            // DIESELBEN Gras-Farben wie das Nah-Gras.
            {
                // Die Wiese mit Tiefe: die Halme sind eine PARALLAX-FUNKTION — ein Halm-Noise-Höhenfeld, das der
                // Blick in 8 Schichten durchsticht (Relief-March): hohe Halme fangen den Strahl früh (helle Spitze),
                // Lücken lassen ihn zum dunklen Wurzelgrund. Das Höhenfeld wird per smoothstep an die ECHTE
                // mx_noise-Verteilung (eng um 0.5) gemappt — sonst kollabiert es auf 1-2 Schichten. Halm-Frequenz
                // 9/m (~11-cm-Büschel), Büschel-Maske 2.7/m; die Farben MEADOW_GREEN → GRAS_SPITZE.
                const _camD = wp.sub(_T.cameraPosition).length();
                const _nah = _T.float(1.0).sub(_camD.mul(_T.float(1.0 / 90.0)).clamp(0.0, 1.0)); // 1 am Fuß → 0 bei 90 m
                const _blick = wp.sub(_T.cameraPosition).normalize(); // Auge → Boden
                // Schräg-Projektion: flacher Blick wandert weit durch die Halm-Schicht
                // (starke Parallaxe), steiler Blick kaum — der 0.18-Boden hält die
                // Wanderung am Horizont endlich (dort blendet _nah ohnehin aus).
                const _steil = _blick.y.abs().max(0.18);
                const _halmHoch = _T.float(0.32); // m sichtbare Halm-Schicht
                const _wanderX = _blick.x.div(_steil).mul(_halmHoch);
                const _wanderZ = _blick.z.div(_steil).mul(_halmHoch);
                const _f = _T.float(9.0); // Halm-Frequenz (~11 cm — Armlängen-lesbar)
                // Büschel-Maske (2.7/m, in halber Wander-Tiefe abgetastet): Halme
                // wachsen in Büscheln, die Lücken dazwischen zeigen den Wurzelgrund —
                // die Wiese liest auch auf 10-30 m als Wiese, nicht als Rauschen.
                const _bX = wp.x.add(_wanderX.mul(_T.float(0.5)));
                const _bZ = wp.z.add(_wanderZ.mul(_T.float(0.5)));
                const _tuftAus = () =>
                    _T.smoothstep(
                        _T.float(0.3),
                        _T.float(0.62),
                        _ra
                            .ebene(_T.vec2(_bX.mul(_T.float(2.7)), _bZ.mul(_T.float(2.7))), 11, "y")
                            .mul(0.5)
                            .add(0.5)
                    );
                // Die acht Schichten stehen ausgeschrieben im Programm (der Knoten-Graph sieht jede Ladung, RAUSCH-GESETZ (B)),
                // ihre Mischung rechnet die EINE reine Funktion des Atlas (`rauschEbene`, K17-3 Runde 2) — je Schicht nur die
                // Lage und zwei Ladungen. Eine Schleife hiesse ein Fn-Rumpf: als Layout-Funktion las er die Bindung des Atlas
                // (r184 baut sie EINMAL je Builder-Klasse, jedes weitere Programm erbte den Namen der Textur — die Prüf-Welt sagte
                // die Pipeline ab), ohne Layout blieb er dem Graph verborgen.
                // DER PIXEL LIEST NUR, WAS ER ZEIGT (A163; Andersson 2007, Frostbite-Gelände: eine Schicht mit Gewicht 0 wird
                // übersprungen, nie gemischt): die acht Schichten und der Büschel (18 Ladungen) laufen nur, wo der Halm ein Gewicht
                // trägt — jenseits von 90 m (`_nah` 0, der ganze Fern-Ring), auf Fels und unter dem Moos ist das Gewicht 0, das Bild
                // dasselbe (Ladungen ohne Ableitung, im Zweig erlaubt)
                const _nwR = AnazhRealm.NAH_WIESE.radius;
                const _halmW = _wiese
                    .mul(_flat.mul(_T.float(1.0).sub(_rockW)))
                    .mul(_nah)
                    // Wo die Gewichte Wiese sagen, BESITZT das Gras den Pixel (0.95) — ein niedrigerer Deckel gibt
                    // Büschel-Fleckung; der Kontrast kommt aus _halmCol (Lücke ↔ Spitze), nie aus der Verdünnung.
                    .mul(_T.float(0.95))
                    .clamp(0.0, 1.0);
                // der Zweig trägt nur den Halm, nie die Farbe davor: `_out` trägt den Weg (`ackerFurche`, eine WGSL-Funktion) —
                // im Zweig gebaut deklarierte das Tiefen-Programm des Bodens sie zweimal (WGSL „redeclaration“, tiefe:boden stand)
                const _halmZ = _T
                    .Fn(() => {
                        const _outHalm = _T.vec3(0.0).toVar();
                        _T.If(_halmW.greaterThan(0.0), () => {
                            const _tuft = _tuftAus().toVar();
                            let _traf = _T.float(0.0); // 0 = noch kein Halm getroffen (branchenlos)
                            let _trefH = _T.float(0.0); // Halm-Höhe des Treffers (0 = Wurzelgrund)
                            for (let _s = 0; _s < 8; _s++) {
                                const _li = 1.0 - _s / 8.0; // Schicht von oben (1.0) nach unten (0.125)
                                const _px = wp.x.add(_wanderX.mul(_T.float(_s / 8.0)));
                                const _pz = wp.z.add(_wanderZ.mul(_T.float(_s / 8.0)));
                                const _hN = _ra
                                    .ebene(_T.vec2(_px.mul(_f), _pz.mul(_f)), 11, "y")
                                    .mul(0.5)
                                    .add(0.5);
                                // Remap an die echte Noise-Verteilung: unter 0.36 = Lücke (0), über
                                // 0.64 = volle Halm-Höhe (1) — so TRAGEN alle 8 Schichten.
                                const _h = _T.smoothstep(_T.float(0.36), _T.float(0.64), _hN).mul(_tuft);
                                const _erst = _T.step(_T.float(_li), _h).mul(_T.float(1.0).sub(_traf));
                                // Die Treffer-Höhe ist die HALM-Höhe (stetig), nie die Schicht: acht Schicht-Stufen lasen sich
                                // auf Armlänge als Höhenlinien (Linse 05.10.).
                                _trefH = _trefH.add(_erst.mul(_h));
                                _traf = _traf.add(_erst);
                            }
                            // Der getroffene Halm trägt die Farbe SEINER Höhe — derselbe Verlauf Wurzel → Spitze wie das Nah-Gras —,
                            // tiefer liegende Treffer im Eigen-Schatten der Büschel (0,65 … 1); die Lücke zeigt den Wurzelgrund im
                            // Schatten (0,5 × Wurzel). Bis 05.10. war der Halm die Wurzelfarbe × 0,35 … 1,30: ein Oliv-Tarnmuster
                            // unter grellen Nah-Halmen.
                            // Wo die Nah-Wiese steht (Radius NAH_WIESE.radius), tragen IHRE Halme das Gras; der Boden darunter ist
                            // ihr ruhigerer Wurzelgrund (das Relief zu 40 % über dem Halm-Mittel im Schatten, × 0,7) — das volle
                            // Relief erst zu ihrem Rand hin (die acht Schichten lasen sich auf Armlänge als Höhenlinien, Linse 05.10.).
                            // w4-wiese-nah legte hier den Grund UNTER die Narbe (flach der Fuß-Ton, Sonne und Himmel × `halmNarbe`) im ganzen
                            // Band der Nah-Wiese um das Auge, auch wo sie keinen Büschel zeichnet: am Feuer der Prüfbühne stand kein Halm,
                            // und der Boden ohne Feuer fiel nachts auf Luma 6,1 (Soll ≥ 22), das Feuer auf ihm auf 25,4° (Soll 28–45°,
                            // gate:pruefbuehne-licht S0, Radeon) — heil-w4-wiese-nah: der Grund folgt dem Band, nie dem Bestand, darum fiel er.
                            const _relief = _T
                                .smoothstep(_T.float(_nwR * 0.5), _T.float(_nwR), _camD)
                                .mul(0.6)
                                .add(0.4);
                            const _halmCol = _T.mix(
                                _krone.mul(_T.float(0.7)),
                                _T.mix(
                                    _wurzel.mul(_T.float(0.5)),
                                    _T
                                        .mix(_wurzel, _spitze, _trefH)
                                        .mul(_T.float(0.65).add(_trefH.mul(_T.float(0.35)))),
                                    _traf
                                ),
                                _relief
                            );
                            _outHalm.assign(_halmCol);
                        });
                        return _outHalm;
                    })()
                    .toVar();
                _out = _T.mix(_out, _halmZ, _halmW);
                // DAS KORN DES MOOSES (B15): wo das Gesetz Moos legt (`aMoos`), trägt der Teppich statt des Halms sein Polster —
                // Kissen ~25 cm (4/m) mit lichtlosen Fugen, Sprosse ~2,5 cm (40/m); Foto moos-deckung-feuchte/002 σL* 20 (Band 14–26).
                // je Oktave EINE Probe mit Wert und Neigung (`ebeneNeigung`: x der Wert, y z die Neigung je Zelle)
                // (A163) die Probe läuft nur, wo das Moos ein Gewicht trägt (jede Nutzung unten steht unter `_deckeR`, `_moosK` oder
                // dem Fußabdruck, ohne Moos 0), Wedel und Spross nur, wo ihr Korn (`_nah`) oder ihre Neigung (Fußabdruck über dem
                // Nyquist, `FEIN_FUSS`) noch sichtbar sind — sonst das Mittel des Atlas, 0
                const _moosProbe = (f, k, fuss = false) =>
                    _T
                        .Fn(() => {
                            const e = _T.vec3(0).toVar();
                            const sicht = fuss
                                ? _nah.greaterThan(0.0).or(_pxM.mul(f).lessThan(AnazhRealm.FEIN_FUSS[1]))
                                : _T.bool(true);
                            _T.If(_moosW.greaterThan(0.0).and(sicht), () => {
                                e.assign(
                                    _ra.ebeneNeigung(_T.vec2(wp.x.mul(_T.float(f)), wp.z.mul(_T.float(f))), k, "y")
                                );
                            });
                            return e;
                        })()
                        .toVar();
                const _kissenN = _moosProbe(4.0, 23);
                // die Wedel (~8 cm, 12/m) zwischen Kissen und Spross: das Korn, das im Ego-Blick auf 3–10 m noch auflöst
                const _wedelN = _moosProbe(12.0, 31, true);
                const _sprossN = _moosProbe(40.0, 29, true);
                // DAS POLSTER HAT HÖHE (Kissen 3–10 cm): die Höhe ist die Summe der Oktaven, die Fuge liegt in ihrem Hohlschatten —
                // tiefe Stellen zwischen Kissen UND Wedeln sehen nur einen Teil des Himmels (Hohlschatten 0,15 … 1 über der Höhe)
                // dazu der Buckel (~80 cm, 1,25/m) über Wurzel und Stein, auf dem die Kissen sitzen: hell oben, dunkel in der Mulde
                const _buckelN = _moosProbe(1.25, 37);
                const [_wedel, _spross, _buckel] = [_wedelN.x, _sprossN.x, _buckelN.x];
                // DIE HÖHE KIPPT DIE NORMALE (B15a; Tesky 1992: Federmoos-Teppich 3–10 cm): ±2σ der Summe spannen `MOOS_POLSTER.hoehe`
                // (σ = Streuung der Ebene × |Gewichte|), die Neigung ist dieselbe Summe abgeleitet (je Oktave mal ihrer Frequenz,
                // Mikkelsen 2010 · Quílez 2017) — ihr Fußabdruck blendet die Oktave unter dem Nyquist aus (`FEIN_FUSS`)
                const _moosOkt = [[_buckelN, 1.25, 0.3], [_kissenN, 4.0, 0.45], [_wedelN, 12.0, 0.2], [_sprossN, 40.0, 0.05]]; // prettier-ignore
                const _moosSig = _ra.streu * Math.hypot(..._moosOkt.map((o) => o[2]));
                const _moosHf = AnazhRealm.MOOS_POLSTER.hoehe / (4 * _moosSig);
                const _moosFF = AnazhRealm.FEIN_FUSS;
                // DIE DECKE HAT EINE KANTE AUS POLSTERN (B15a): die Dichte des Kerns (`moosPolsterDichteO`) ist der Anteil der Fläche,
                // den das Polster bedeckt — sie schneidet die Höhe des Polsters (±2σ → 0…1) auf Höhe 1−d: bei d = 1 trägt alles, bei
                // d = ½ nur die obere Hälfte der Kuppen, bei d = 0 nichts. So zerfällt der Rand der Decke in Kuppen (die Form der Polster)
                // statt in die weiche Wolke des Felds `m`; die Fläche bleibt EIN Gesetz, die Höhe dasselbe Rauschen
                // (B15d) die Höhe, die schneidet und altert, ist die des POLSTERS — Buckel und Kissen (80 · 25 cm), nicht Wedel und
                // Spross: mit ihnen zerfiel der Rand in Körner und der Ton in Sprenkel, mit dem Kissen allein in Kuppen und Fugen
                // DIE BUCHT (B15d): der Buckel (~80 cm, ±2σ → ±1) schiebt den Rand der Decke, nie an der Linie des Felds
                const _fleck = _buckel.div(2 * _ra.streu).clamp(-1.0, 1.0);
                // DIE KUPPE IST GEOMETRIE (B15d, `moosKuppeO`): Kappen von 25 cm über ihrer Fuge, Hub 6,5 cm, und die zweite Oktave
                // (`MOOS_KUPPE_KLEIN`, 9 cm, Hub 2,5 cm) in ihren Fugen; unter dem Fußabdruck des Pixels (Nyquist der Zelle) glättet
                // die Kuppe zur Mitte ihrer Höhe, fern trägt sie nur noch Ton und Normale
                const _KK = GK.MOOS_KUPPE;
                const _KL = GK.MOOS_KUPPE_KLEIN;
                // (A205, EIN Moos) Hub und Weite der Kuppe sind das Maß des Werks der Seite am Auge (vegetation-wiese `_moosWerkMass`:
                // derive Hwerk, 2·Rwerk; moos-b Wüstenmoos 5–6 mm, Ø 0,8–1 m): die Kuppe des Gesetzes skaliert um a = Hub/Hub₀ in der
                // Höhe und S = Weite/Weite₀ im Ort — h(p) = a·h₀(p/S), der Blick s·a/S (dieselbe Fixpunkt-Suche) — ohne Belag a = S = 1
                const _wH = _T.uniform(_KK.hub).onRenderUpdate(() => this._moosWerkMass().hub);
                const _wZ = _T.uniform(_KK.zelle).onRenderUpdate(() => this._moosWerkMass().zelle);
                const _wG = _T.uniform(0).onRenderUpdate(() => this._moosWerkMass().gold);
                const _wA = _wH.div(_KK.hub);
                const _wS = _wZ.div(_KK.zelle);
                const _kupFuss = _T.float(1.0).sub(_T.smoothstep(_moosFF[0], _moosFF[1], _pxM.div(_wZ)));
                const _kleinFuss = _T
                    .float(1.0)
                    .sub(_T.smoothstep(_moosFF[0], _moosFF[1], _pxM.div(_wS.mul(_KL.zelle))));
                // die Worley-Zelle faltet in einer Schleife — sie lebt nur in einem Fn-Rumpf (`falte`, der Stapel der Schleife;
                // außerhalb lief sie nie: F1 = F2 = 9, die Kuppe 0 überall, Studio Zug 25), und nur, wo Moos UND Fußabdruck sie tragen
                const _kupM = _T
                    .Fn(() => {
                        const k = _T.float(0).toVar();
                        _T.If(_kupFuss.greaterThan(0.001).and(_moosW.greaterThan(0.001)), () => {
                            // der Rand der Kuppe ist kein Lineal: das Kissen-Rauschen (25 cm) biegt die Fuge um ±4 cm
                            const _wq = _kissenN.x.div(2 * _ra.streu).mul(0.04);
                            // DER KÖRPER IM BLICK (B15d, `moosKuppeBlickO`): der Strahl zum Auge trifft das Polster in seiner Höhe,
                            // nicht in der Fuge — der Gipfel rückt um Höhe·s gegen das Auge, die abgewandte Flanke verdeckt die Fuge
                            const _V = _T.cameraPosition.sub(wp).normalize();
                            const _s = _V.xz.div(_V.y.max(1 / GK.MOOS_KUPPE_BLICK.grenze));
                            const _sa = _s.mul(_wA).div(_wS);
                            const _gross = GK.moosKuppeBlickO(_O, wp.x.add(_wq).div(_wS), wp.z.sub(_wq).div(_wS), _sa.x, _sa.y).mul(_wA); // prettier-ignore
                            // die kleinen Kissen überlappen die großen (das Maximum), ihr Fußabdruck blendet sie früher aus
                            const _kh = _T.float(_KL.hub * 0.5);
                            const _klein = GK.moosKuppeO(_O, wp.x.sub(_wq).add(_s.x.mul(_kh).mul(_wA)).div(_wS), wp.z.add(_wq).add(_s.y.mul(_kh).mul(_wA)).div(_wS), _KL).mul(_wA).mul(_kleinFuss); // prettier-ignore
                            k.assign(_T.max(_gross, _klein));
                        });
                        return k;
                    })()
                    .toVar();
                const _pN = _T.mix(_T.float(0.5), _kupM.div(_wH), _kupFuss).add(_fleck.mul(0.1)).clamp(0.0, 1.0);
                // DER RAND HAT EINEN KÖRPER (B15d, `moosSaumAbstandO`): der Abstand zur Linie des Rands in Metern — das Feld ist im
                // Dreieck linear, sein Gradient je Meter ist fwidth(m)/fwidth(Ort); vorher schnitt die Dichte des Felds den Rand und
                // lag als gerade Kante der Masche da (OMEN 03:47 moos5-welt-omen: ein ausgeschnittener Teppich)
                const _gm = _T.fwidth(_moosW).div(_T.fwidth(wp).length().max(1e-4));
                // die Bucht in zwei Oktaven: der Buckel (~80 cm) und das Kissen (~25 cm), so franst der Rand im Maß der Polster
                const _bucht = _fleck
                    .add(
                        _kissenN.x
                            .div(2 * _ra.streu)
                            .clamp(-1.0, 1.0)
                            .mul(0.4)
                    )
                    .clamp(-1.0, 1.0);
                const _sR = GK.moosSaumAbstandO(_O, _moosW, _gm, _bucht, _pN).toVar();
                const _aa = _T.fwidth(_sR).mul(0.75).max(0.002);
                const _deckeR = _T.smoothstep(_aa.negate(), _aa, _sR);
                _moosDeckt = _deckeR;
                const _moosK = _deckeR.mul(_nah).clamp(0.0, 1.0);
                // die Lippe (`moosLippeO`, 5 cm über 7 cm gerundet) hebt die Decke über den Grund: ihr Gradient kippt die Normale
                // am Rand — die Flanke zur Sonne hell, die abgewandte im Eigenschatten; am Fuß außen sieht der Grund den halben Himmel
                const _lippe = GK.moosLippeO(_O, _sR);
                const _fussR = _T
                    .float(1.0)
                    .sub(_T.smoothstep(_T.float(0.0), _T.float(GK.MOOS_SAUM.rund), _sR.negate()));
                const _flanke = _T.float(1.0).sub(_T.smoothstep(_T.float(0.0), _T.float(GK.MOOS_SAUM.rund), _sR.abs()));
                let _moosG = null;
                // die Normale der Oktaven trägt nur noch Wedel und Spross — Buckel und Kissen sind die Kuppe (`hoehe` unten)
                for (const [e, f, w] of _moosOkt.slice(2)) {
                    const s = _T
                        .float(1.0)
                        .sub(_T.smoothstep(_moosFF[0], _moosFF[1], _pxM.mul(f)))
                        .mul(-_moosHf * w * f);
                    _moosG = _moosG ? _moosG.add(e.yz.mul(s)) : e.yz.mul(s);
                }
                if (roughOut)
                    roughOut.polster = {
                        kipp: _T.vec3(_moosG.x, 0.0, _moosG.y).mul(_moosK.add(_flanke.mul(_nah).mul(1.5))),
                        deckung: _moosK,
                        hoeheM: _KK.hub,
                        // die Höhe der Kuppe über der Fuge (m), ihr Gradient am Schirm kippt die Normale (Mikkelsen 2010)
                        // (B15d) die Kuppen sitzen auf der Lippe: am Rand fällt die Höhe in 7 cm um 5 cm auf den Grund
                        hoehe: _kupM.mul(_kupFuss).add(_lippe).mul(_moosK),
                    };
                // die Fuge zwischen den Kissen sieht den halben Himmel: unter der Mitte der Polster-Höhe fällt die Sicht
                // (A205: so tief, wie die Rinne gegen ihre Weite steht — das Werk der Seite, Tiefe/Weite gegen das eigene Gesetz)
                const _fuge = _T.mix(
                    _T.float(1.0),
                    _T.smoothstep(_T.float(0.05), _T.float(0.55), _pN).mul(0.85).add(0.15),
                    _T.min(_wA.div(_wS), 1.0)
                );
                // die Spitzen der Sprosse fangen das Licht — das Korn ist KONTRAST um den Stoff des Kerns, nicht seine Helligkeit:
                // +1,2 Blenden hoben die geschlossene Decke auf L* 52,6 gegen das Foto-Soll entwurf/moos/bild.jpg L* 38,6 (Mittel sRGB
                // 83,96,48), der Stoff `FELS.moos` (0x4a5e26) steht dort selbst bei L* 37 — der Stoff war zu hell, nicht das Licht;
                // die Streuung des Korns (σ ≈ 1,2 Blenden, lognormal: Mittel ×e^{(σ·ln2)²/2} ≈ ×1,4) hebt das Mittel schon allein;
                // −0,5 Blenden setzen das Mittel der Decke AUF den Stoff (Studio Zug 8: bei +0,25 sRGB 120,134,63 gegen 83,96,48)
                // (B15d) das Licht der Kuppe trägt die Geometrie: das Kissen-Rauschen fällt aus dem Korn, Wedel und Spross sinken
                // (σ 4,9 → 2,2 Streuungen, Mittel-Faktor ×1,41 → ×1,07: −0,5 → −0,1 Blenden), sonst lag Konfetti auf der Kuppe
                const _korn = _T.exp2(
                    _buckel
                        .mul(_T.float(1.6))
                        .add(_wedel.mul(_T.float(1.2)))
                        .add(_spross.mul(_T.float(0.8)))
                        .sub(0.1)
                );
                // der Hohlschatten ist Sicht des Himmels, kein Stoff: er geht in die Himmels-Verdeckung (`hohl` → `mat.aoNode`)
                // am Rand sieht die Flanke der Kuppe und der Grund an ihrem Fuß nur den halben Himmel (die Kuppe steht daneben)
                if (roughOut)
                    roughOut.hohl = _T
                        .mix(_T.float(1.0), _fuge, _moosK)
                        .mul(_T.float(1.0).sub(_fussR.mul(_T.float(1.0).sub(_deckeR)).mul(_nah).mul(0.5)));
                // das Polster ist ein Faser-Volumen ohne Spiegel-Lappen (Rauheit 1, die matte Grenze): `matt` → die Rauheit unten
                if (roughOut) roughOut.matt = _deckeR;
                // DER TON IST DAS ALTER (B15d, GESETZ 3 `moosTonO`; Entwurf moos: grün bis 1,45 cm unter der Spitze, darunter stirbt
                // der Trieb): die Höhe des Polsters ist die Tiefe unter der Spitze — die Kuppe trägt das junge Gelbgrün (Foto
                // entwurf/moos/bild.jpg lichte Spitze sRGB 144,155,69), die Fuge das braune Alte; das Mittel bleibt der geeichte Stoff
                // des Kerns (`FELS.moos`, Foto-Mittel 83,96,48) und nie die Ecke: die Vertex-Farbe mischt bei einem Gewicht 0,6 noch
                // zwei Fünftel Erde ins Polster (R > G, der goldene Hang); die geschlossene Decke trägt ihr eigenes Grün
                const _MM = GK.FELS.moos;
                // (B15d, OMEN 03:31) die Fuge in der Decke ist ein SCHATTEN-Graben, nie eine braune Linie: das Alter liest die Tiefe
                // nur bis zur halben Kuppe (darunter bleibt das Grün des Polsters), die Fuge dunkelt über die Verdeckung ihrer
                // Kuppen (die Höhlung als Faktor der Albedo, die Sonne fällt nicht in den Graben) bis auf 0,3 — braun ist der Grund
                // nur, wo die Decke endet
                // (OMEN 05:45) das Mittel des Tons gilt über dieselbe geklemmte Höhe (`ab` 0,45): die Klemme hob es über den Stoff
                // (A205) die Sonne des Werks (derive `gold`, moos-b: das Licht über 55 % färbt die Spitzen gelb) rückt den Ton der Decke
                // zur lichten Spitze ihres eigenen Alters-Gesetzes — die Seite trägt keine Albedo außerhalb ihres Shaders (`blattFarbe`)
                // — und die Fuge dunkelt nur so tief, wie sie gegen ihre Weite steht (Himmelssicht einer Rinne ∝ Tiefe/Weite, Zakšek 2011:
                // das eigene Gesetz 6,5 cm auf 0,25 m ist 1, Wüstenmoos 5–6 mm auf 0,8–1 m ≈ 0,02 — das flache Polster trägt keine Schatten-Fuge)
                const _rinne = _T.min(_wA.div(_wS), 1.0).mul(_T.float(1.0).sub(_wG));
                const _tonP = _T.float(1.0).sub(_T.float(1.0).sub(_pN).mul(_rinne));
                const _ton = _T.vec3(...[0, 1, 2].map((k) => GK.moosTonO(_O, _tonP, k, undefined, 0.45)));
                const _graben = _T.mix(
                    _T.float(1.0),
                    _T.smoothstep(_T.float(0.0), _T.float(0.45), _pN).mul(0.7).add(0.3),
                    _kupFuss
                );
                const _moosGrund = _T.vec3(_MM[0], _MM[1], _MM[2]).mul(_ton).mul(_graben);
                // (B15d, OMEN 04:41) der STOFF der Decke blendet nie mit der Ferne aus: seit die Ecke kein Moos-Grün mehr trägt
                // (Vorrat), mischte `_nah` bei 13 m 15 % Erde ins Polster (das Gelbgrün der Grasinsel), bei 90 m ganz — nur das
                // Korn (die Sprosse am Schirm) fällt mit dem Abstand auf das Mittel des Stoffs
                _out = _T.mix(_out, _moosGrund.mul(_T.mix(_T.float(1.0), _korn, _nah)), _deckeR);
            }
            // Die Geologie treibt die Bruch-Struktur: wo Fels/Geröll durchbricht (`rockW`+`screeW`), bricht der
            // Boden karstig (hardDrive); die flache Wiese bleibt weich (Basis-härte 0.36). Kein neuer Noise.
            const _hardDrive = _rockW.add(_screeW).clamp(0.0, 1.0);
            const _r = this._substanceCharacter(_T, _out, {
                pos: wp.mul(_T.float(0.16)),
                worldPos: wp,
                tags: { härte: 0.36, dichte: 0.5 },
                metal: 0,
                objectLocal: false,
                flatness: _flat.mul(_T.float(1.0).sub(_rockW)),
                mossDrive: _mossDrive,
                roughBase: G.roughBase,
                wetDrive: _wetDrive,
                hardDrive: _hardDrive,
            });
            // auf der Asche: die Rauheit ihrer Zeile im Stoff-Gesetz (schmiede `STOFF_GESETZ` asche) und ihre Albedo — Korn und
            // Kavität des Erdreichs bleiben zu `BRAND.ascheKorn` (das Pulver liegt auf dem Boden, es ist kein Geröll)
            const _aR = _asche ? globalThis.__schmiedeCore.STOFF_GESETZ.zeile("asche").rauheit : 0;
            if (_asche && !Number.isFinite(_aR)) AnazhRealm._kernPflichtBruch("schmiede:STOFF_GESETZ asche.rauheit");
            // die Kruste der Lava (B13a/C8): auf ihrer Decke die Rauheit der Zeile `stein` (Basalt, 0,85), nie der Glanz der Niederung
            const _kruste = roughOut && roughOut.kruste ? roughOut.kruste : null;
            const _kR = _kruste ? globalThis.__schmiedeCore.STOFF_GESETZ.zeile("stein").rauheit : 0;
            if (_kruste && !Number.isFinite(_kR)) AnazhRealm._kernPflichtBruch("schmiede:STOFF_GESETZ stein.rauheit");
            if (roughOut && _r.roughNode) {
                const _rA = _asche ? _T.mix(_r.roughNode, _T.float(_aR), _asche.deckung) : _r.roughNode;
                const _rK = _kruste ? _T.mix(_rA, _T.float(_kR), _kruste.deckung) : _rA;
                roughOut.node = roughOut.matt ? _T.mix(_rK, _T.float(1.0), roughOut.matt) : _rK;
            }
            // der Bestand der Wiese (`_green`, derselbe Treiber wie Moos und Halm-Schicht): der Grund der Wiese liest ihn (`_wieseGrund`)
            // (die Halme stehen nur, wo das Moos nicht deckt: dieselbe Kante wie die Farbe, sonst wuchs die Wiese auf dem Polster)
            if (roughOut) roughOut.gruen = _moosDeckt ? _wiese.mul(_T.float(1.0).sub(_moosDeckt)) : _wiese;
            return _asche
                ? _T.mix(_r.albedo, _asche.farbe, _asche.deckung.mul(1 - AnazhRealm.BRAND.ascheKorn))
                : _r.albedo;
        } catch (_e) {
            throw this._stoffBruch("die Boden-Geologie", _e);
        }
    }

    // DAS AUGE DER STUFEN (K36): EIN Ort, von dem jede Stufen-Frage misst — die Welt-Position der Haupt-Kamera. Die Maske
    // liest ihn je Frame (`uLodAuge`), die Stufen-Wahl, ihr Band, die Verdeckung und der Kalt-Schätzer je Takt; bis K36 maß
    // die CPU vom Spieler: in der Verfolger-Kamera (Arm 9,6 m) wählte sie für Tore und Bäume die Partner der Spieler-Distanz,
    // die Maske blendete nach der Auge-Distanz — am Genesis-Ring standen 9 Tore und Ruinen halb durchsichtig im Bild.
    // Das Auge ist die Kamera, wo zuletzt jemand sie SETZTE — das Rig je Bild (`_lodAugeGesetzt` am Ende von `_loopCamera`),
    // eine Sonde für ihren Schuss (jede Bewegung der Kamera seit der letzten Lesung ist eine Setzung) —, und es REIST MIT
    // DEM SPIELER, bis sie neu gesetzt wird: der Welt-Takt läuft vor dem Rig, ein Sprung (Ankunft, Tor, Rettung, ein Gate
    // ohne Spiel-Takt) trüge die Wahl sonst vom alten Ort. Vor der ersten Setzung steht es, wo das Ego-Rig es setzt: im
    // Kopf des Spielers (der kopflose Boot hält die Kamera im Ursprung, 36 m neben ihm — das Tor kam ohne L0 und ohne
    // Flügel). null = weder Kamera noch Spieler.
    _lodAuge() {
        const pm = this.state.playerMesh && this.state.playerMesh.position;
        const cam = this.state.camera;
        const out = this._lodAugeV || (this._lodAugeV = new THREE.Vector3());
        const r = this._lodAugeR || (this._lodAugeR = { cam: new THREE.Vector3(), pl: new THREE.Vector3(), stand: 0 });
        // unter dem Zoom der Reise (A162, `_reiseZoom`) ist das Auge das des Leibs am Ziel: die Welt baut für den Blick, auf den es
        // sinkt, nie für die Höhe über dem Planeten (sonst wählte jeder Chunk am Ziel die grobe Stufe und baute nach dem Abstieg neu)
        if (!cam || (this.state._reiseZoom && pm)) return pm ? out.set(pm.x, pm.y + AnazhRealm.EGO_AUGE_M, pm.z) : null;
        const c = cam.getWorldPosition(this._lodAugeC || (this._lodAugeC = new THREE.Vector3()));
        if (r.stand === 0) {
            r.cam.copy(c); // die Kamera, wie sie geboren wurde: ungesetzt
            r.stand = 1;
        } else if (c.distanceToSquared(r.cam) > 1e-10) this._lodAugeGesetzt(c);
        if (r.stand === 1) return pm ? out.set(pm.x, pm.y + AnazhRealm.EGO_AUGE_M, pm.z) : out.copy(c);
        out.copy(c);
        if (pm) out.add(pm).sub(r.pl); // der Sprung des Spielers seit der Setzung
        return out;
    }

    // DIE WELT IM POSITIONS-KNOTEN (K20-N1) — die EINE Naht zwischen Vorlage und Welt für jeden Stoff, der im positionNode
    // die Welt braucht (der Wind von Gras, Streu, Rinde, Laub und Karte, die Karte, die das Auge ansieht, die Blende): r184
    // rechnet den positionNode VOR der Instanz-Matrix (WGSL der Karte und der Nah-Wiesen-Senke gelesen: erst
    // `positionLocal = …positionNode…`, dann `positionLocal = instanzMatrix × positionLocal`), dort lesen positionLocal,
    // normalLocal und positionWorld den VORLAGEN-Raum. Jede InstancedMesh entsteht in `_instanzMesh`, also gilt das für
    // jeden Stoff einer Instanz. Die Naht trägt Mw = Objekt × Instanz-Matrix: `lage` die Welt-Lage des Vertex, `anker` die
    // des Instanz-Ursprungs, `skala` die Instanz-Skala, `spalte(i)` die Achsen, `fracht` die vierte Zeile der Instanz-Matrix
    // (Element 3, 7, 11 — die Fracht ihres Bestands: die Ferne der Wiese trägt dort die Ebene des Gesetzes und ihre Ordnung,
    // `_nahWieseBestand`; die Welt-Matrix des Objekts ist affin, ihre vierte Zeile reicht sie durch), `richtung(n)` eine
    // Vorlagen-Richtung in der Welt und `vorlage(w)` einen Welt-Versatz (Meter, Welt-Richtung) zurück in die Vorlage (Spalten c_i ⟂: c_i·w / |c_i|²)
    // — sonst drehte und skalierte die Matrix ihn mit jeder Instanz (der Wind wehte in der Drehung seines Baums,
    // gate:foundry-impostor C4). Die Wurzel der Reihenfolge im Vendor (three.webgpu.min.js): `setupPosition` legt die
    // Zuweisung des positionNode auf den Stapel; Instanz-, Batch- und Skin-Knoten hängen ihr `positionLocal.assign(M × …)`
    // erst in ihrem setup an den aktiven Stapel, und `StackNode.build` baut nachgereichte Knoten NACH den ersten — das gilt
    // für jede InstancedMesh, die Foundry-Senken eingeschlossen. EIN Satz Knoten (1310-18): r184 schlüsselt ein Programm
    // nach der Identität seiner Knoten — die Naht entsteht EINMAL, `richtung` und `vorlage` merken sich ihren Knoten je
    // Eingang, sonst trüge jeder Leser, der seinen Graphen teilt (der Wind je Art), doch frische Knoten.
    _weltNaht(T) {
        if (this._weltNahtKnoten) return this._weltNahtKnoten;
        const Mw = T.modelWorldMatrix.mul(this._instanzMatrixNode(T));
        const c0 = Mw.element(0).xyz;
        const c1 = Mw.element(1).xyz;
        const c2 = Mw.element(2).xyz;
        const jeRichtung = new WeakMap();
        const jeVorlage = new WeakMap();
        const merk = (karte, n, bau) => {
            if (!karte.has(n)) karte.set(n, bau(n));
            return karte.get(n);
        };
        this._weltNahtKnoten = {
            anker: Mw.element(3).xyz,
            lage: Mw.mul(T.vec4(T.positionLocal, 1.0)).xyz,
            skala: c0.length(),
            spalte: (i) => (i === 0 ? c0 : i === 1 ? c1 : c2),
            fracht: T.vec3(Mw.element(0).w, Mw.element(1).w, Mw.element(2).w),
            frachtW: Mw.element(3).w, // Element 15 der Instanz: die Ferne der Wiese trägt dort ihre Grenze am Ufer
            richtung: (n) => merk(jeRichtung, n, (r) => T.normalize(Mw.mul(T.vec4(r, 0.0)).xyz)),
            vorlage: (w) =>
                merk(jeVorlage, w, (v) =>
                    T.vec3(
                        c0.dot(v).div(c0.dot(c0).max(1e-12)),
                        c1.dot(v).div(c1.dot(c1).max(1e-12)),
                        c2.dot(v).div(c2.dot(c2).max(1e-12))
                    )
                ),
        };
        return this._weltNahtKnoten;
    }

    // DIE INSTANZ-MATRIX IM POSITIONS-KNOTEN (K20): die Matrix der gezeichneten Instanz (der Haken an
    // `_createInstanceMatrixNode` legt sie je Bau am Builder ab), ohne Instanzen die Einheit — der EINE Leser des Hakens,
    // gelesen über die Naht `_weltNaht`. Fehlt sie an einer InstancedMesh, bricht der Bau LAUT — nie ein Stoff, der still
    // in der Drehung seiner Instanz steht.
    _instanzMatrixNode(T) {
        if (this._instanzMatrixKnoten) return this._instanzMatrixKnoten;
        const N = THREE.InstanceNode ? Object.getPrototypeOf(THREE.InstanceNode) : null;
        if (!N || N.type !== "Node" || !T.mat4) {
            const text = "INSTANZ-MATRIX: r184 Node (über InstanceNode) · mat4 fehlen (Vendor-Drift)";
            this.log(text, "ERROR");
            throw new Error(text);
        }
        const realm = this;
        class InstanzMatrix extends N {
            constructor() {
                super("mat4");
            }
            setup(builder) {
                const m = builder.__anazhInstanzMatrix;
                if (m) return m;
                // eine Senke zeichnet über ihren Zeichner (1410-1): auch er trägt Instanzen und bricht ohne Matrix laut
                if (builder.object && (builder.object.isInstancedMesh || builder.object.isInstanzZeichner === true)) {
                    const text =
                        "INSTANZ-MATRIX: der Bau einer InstancedMesh fragt vor ihrer Instanz-Matrix (r184-Reihenfolge)";
                    realm.log(text, "ERROR");
                    throw new Error(text);
                }
                return T.mat4(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
            }
        }
        this._instanzMatrixKnoten = new InstanzMatrix();
        return this._instanzMatrixKnoten;
    }

    // DER BRUCH DES STOFFS (K22): fehlt einem Stoff oder dem Render-Graphen ein Glied — ein Uniform-Satz, ein Knoten, eine
    // Karte, ein Bau-Schritt wirft —, bricht der Bau LAUT beim Namen: ERROR ins Log, ein Fehler mit der Marke `stoff`. Bis
    // hierher fingen 95 Stellen den Fehler still (ein catch ohne Wurf, eine Fenster-Variable ohne Leser, ein Wenn um ein
    // TSL-Glied, ein Knoten-Bauer, der null gab), und der Stoff zeichnete byte-alt ohne sein Glied weiter — gate:altlasten
    // DIE STOFF-WAND. `ursache`: ein fremder Fehler wird einmal mit dem Ort eingewickelt, ein Bruch reist unverändert weiter.
    _stoffBruch(was, ursache) {
        if (ursache && ursache.stoff === true) return ursache;
        const text = "STOFF: " + was + (ursache ? " — " + ((ursache && ursache.message) || ursache) : "");
        this._bruchMelden(text);
        const e = new Error(text);
        e.stoff = true;
        return e;
    }

    // DIE DURCHSICHT DER KAMERA (Leben-Schau 07.10. L-Kamera, Gegenprüfung Runde 1): eine Pflanze zwischen Auge und Spieler
    // ist durchsichtig, statt die Kamera zu halten — der Profi-Weg für Laub (kein Wald ist für eine Kamera mit 9,6 m Arm frei:
    // die Kronen-Hülle hielt die Verfolger-Kamera am Wagendach). Was zwischen Auge (`uKamAuge`) und Ziel (`uKamZiel.xyz`,
    // `_kamZielSetzen`) näher als der Radius `uKamZiel.w` am Sicht-Strahl liegt, fällt, und ebenso, was in der NAH-KUGEL um
    // das Auge liegt (Radius `uKamNah` je Stoff-Art: x Laub, y Rinde, z Boden — Leben-Schau 2, 09.10.: das Rohr um den
    // Sicht-Strahl ließ die Krone um die Linse stehen) — die EINE Formel `_durchsichtGewicht`; über den Saum
    // KAMERA_DURCHSICHT.saumM dithert es aus — dasselbe Interleaved-Gradient-Rauschen wie die Stufen-Blende
    // (`__phytoCore.lodDitherIGN`, rotiert mit uDitherT: das zeitliche Mittel der Auflösung ist die weiche Kante). `art` ∈
    // "laub" · "rinde": je Art EIN Knoten (`_kamDurchKnoten`, die Linse erkennt ihn). Rückgabe: der bool-Knoten für `maskNode`
    // (true = behalten) — der Schatten-Pass liest ihn nie (der Aufrufer setzt `maskShadowNode`): der Baum wirft seinen ganzen
    // Schatten. Die wiegende Nah-Streu (Blume, Farn, Gestrüpp, Schilf — die Art „boden“) maskiert nicht: sie WEICHT in der
    // Gestalt (`_streuWeicht`).
    _kameraDurchsichtNode(T, art) {
        const knoten = this._kamDurchKnoten || (this._kamDurchKnoten = {});
        const a = art === "rinde" ? art : "laub";
        if (knoten[a]) return knoten[a];
        const lu = this._ensureLodUniforms();
        const n = a === "rinde" ? lu.uKamNah.y : lu.uKamNah.x;
        const w = AnazhRealm._durchsichtGewicht(
            this._durchsichtTsl(T),
            T.positionWorld,
            lu.uKamAuge,
            lu.uKamZiel.xyz,
            lu.uKamZiel.w,
            n
        );
        knoten[a] = w.greaterThan(this._ditherIGN(T, 0));
        return knoten[a];
    }

    // Die TSL-Algebra der EINEN Durchsichts-Formel (`_durchsichtGewicht`): die Maske (Laub, Rinde) und das Weichen der Streu
    // (`_streuWeicht`) rechnen über ihr.
    _durchsichtTsl(T) {
        return {
            k: (n) => T.float(n),
            sub: (a, b) => a.sub(b),
            mul: (a, b) => a.mul(b),
            div: (a, b) => a.div(b),
            dot: (a, b) => T.dot(a, b),
            len: (a) => T.length(a),
            max: (a, b) => a.max(b),
            min: (a, b) => a.min(b),
            clamp01: (a) => a.clamp(0.0, 1.0),
        };
    }

    // DIE NAH-STREU WEICHT DEM AUGE (himmel-buch-1, Post 02.12. 00:55: „ein schraffiertes graues Viereck im Himmel rechts“): die
    // Pflanze der Art „boden“ schrumpft als GANZES um ihren Fuß (den Anker der Instanz) — jede Ecke p der Vorlage auf p · w, w das
    // EINE Gewicht der Pflanze (`_streuWeichGewicht`). Gestalt statt Maske: bis hier stach der Stoff ihr Bild über den Saum (0,6 m)
    // gegen das Interleaved-Gradient-Rauschen aus, und wo die zeitliche Auflösung das Muster nicht mittelte (das Blatt im Wind),
    // stand es als Schraffur — GTX 42048540, Küste 0,5: ein Schilfblatt 2,0–2,6 m vor dem Auge, je Pixel 90 · 75 · 67 oder
    // 106 · 95 · 89. Das Gewicht je ECKE (aea21f39, GTX 1050, Küste 0,5) zog die Pflanze zum Keil: die nahe Ecke fiel, die ferne
    // stand, das Dreieck dazwischen spannte sich braun über x 1200–1450 / y 630–1080. Die wiegende Streu wirft nie
    // (`_streuNahSenke` `wurf: !wiegt`): kein Schatten-Pass liest die geweichte Gestalt.
    _streuWeicht(T, p) {
        const lu = this._ensureLodUniforms();
        const N = this._weltNaht(T);
        const w = AnazhRealm._streuWeichGewicht(
            this._durchsichtTsl(T),
            N.anker,
            N.spalte(1),
            lu.uKamAuge,
            lu.uKamZiel.xyz,
            lu.uKamZiel.w,
            lu.uKamNah.z
        );
        return p.mul(w);
    }

    // DIE EINE FORMEL DER DURCHSICHT (Gegenprüfung Runde 2): das Gewicht w ∈ [0, 1], mit dem ein Punkt p steht (0 fällt
    // ganz, 1 steht; der Stoff vergleicht es mit dem Rauschen) — Auge E, Ziel Z, Radius r, Nah-Radius n. DURCHSICHTIG IST,
    // WAS ZWISCHEN AUGE UND ZIEL LIEGT: näher als r am Sicht-Strahl (QUER, über den Saum KAMERA_DURCHSICHT.saumM
    // ausgeblendet) UND vor der Ebene des Ziels (VOR, über denselben Saum vor ihr ausgeblendet) — der Strahl des Fadenkreuzes
    // beginnt auf dieser Ebene (`_fadenkreuzStrahl`), was er trifft, steht. Die Kugel um das Ziel fiel: sie schnitt im 1st
    // (das Ziel ist das Auge) die Rinde bis 1,1 m vom Auge (7 von 8 Anläufen an einen Stamm, das Auge 0,01–1,24 m von ihm:
    // ein Loch im Baum, an dem man steht) und in 3rd den Stamm VOR dem Spieler um die Brust. Im 1st ist die Strecke leer.
    // UND DURCHSICHTIG IST, WAS IN DER NAH-KUGEL UM DAS AUGE LIEGT (NAH: näher als n am Auge, über denselben Saum
    // ausgeblendet; Leben-Schau 2, 09.10.: das Rohr allein ließ die Krone um die Linse stehen — die Kamera in der Eichenkrone
    // am Ufer, im Ich-Auge ein Strauch vor dem Gesicht). Der Schreiber (`_kamZielSetzen`) hält die Kugel in 3rd vor der Ebene
    // des Ziels, n = −Saum heißt: nichts fällt. Sie rechnet über einer Algebra A: TSL-Knoten im Stoff
    // (`_kameraDurchsichtNode`), Zahlen in den Linsen (`DURCHSICHT_ZAHLEN`, gate:ankunft LK, gate:kamera-laub) — EINE Formel.
    static _durchsichtGewicht(A, p, E, Z, r, n) {
        const S = A.k(AnazhRealm.KAMERA_DURCHSICHT.saumM);
        const ez = A.sub(Z, E);
        const pe = A.sub(p, E);
        const L = A.len(ez);
        const Lm = A.max(L, A.k(1e-4));
        const s = A.div(A.dot(pe, ez), Lm); // Meter längs des Sicht-Strahls ab dem Auge
        const t = A.clamp01(A.div(s, Lm));
        const quer = A.clamp01(A.div(A.sub(A.len(A.sub(pe, A.mul(ez, t))), r), S));
        const vor = A.clamp01(A.sub(A.k(1), A.div(A.sub(L, s), S)));
        const nah = A.clamp01(A.div(A.sub(A.len(pe), n), S));
        return A.min(A.max(quer, vor), nah);
    }

    // DAS EINE GEWICHT EINER PFLANZE DER NAH-STREU (`_streuWeicht`): die Formel `_durchsichtGewicht` an dem Punkt ihrer Achse, der
    // dem Auge am nächsten liegt — q = Fuß + â · max(0, (E − Fuß) · â), â die Hoch-Achse der Instanz (zweite Spalte). Es liest nie
    // eine Ecke: die Pflanze schrumpft gleichförmig und behält ihre Gestalt. Algebra A wie die Formel (TSL im Stoff, Zahlen im
    // Fadenkreuz `_durchsichtSteht` und in der Linse scripts/lib/kamera-nah.cjs).
    static _streuWeichGewicht(A, fuss, achse, E, Z, r, n) {
        const a = A.mul(achse, A.div(A.k(1), A.max(A.len(achse), A.k(1e-6))));
        const t = A.max(A.dot(A.sub(E, fuss), a), A.k(0));
        const q = A.sub(fuss, A.mul(a, A.sub(A.k(0), t)));
        return AnazhRealm._durchsichtGewicht(A, q, E, Z, r, n);
    }

    // STEHT DER TREFFER IM BILD? (ein Raycaster-Treffer { point, object, face }): trägt sein Stoff die Durchsicht der Kamera
    // (`maskNode` = der Knoten seiner Art), steht er mit dem Gewicht der EINEN Formel über der Mitte des Saums (die Werte, die
    // `_kamZielSetzen` der GPU schrieb) — die Probe durch die Bildmitte trifft nie, was das Bild nicht zeigt (Laub in der
    // Nah-Kugel des Ich-Auges). Jeder andere Stoff steht.
    _durchsichtSteht(h) {
        const kn = this._kamDurchKnoten || {};
        const k = this.state._kamZiel;
        if (!h || !k || !h.object) return true;
        const m = h.object.material;
        const mat = Array.isArray(m) ? m[(h.face && h.face.materialIndex) || 0] : m;
        const mk = mat ? mat.maskNode : null;
        // die Nah-Streu (`userData.durchsicht` „boden“) weicht in der Gestalt (`_streuWeicht`): ihr Treffer am stehenden Netz der CPU
        // steht, solange das EINE Gewicht ihrer Pflanze (`_streuWeichGewicht`, Fuß und Achse aus Mw = Objekt × Instanz, wie `_weltNaht`)
        // die halbe Gestalt hält
        const boden = !!(mat && mat.userData && mat.userData.durchsicht === "boden");
        const n = boden ? k.nb : !mk ? null : mk === kn.laub ? k.nl : mk === kn.rinde ? k.nr : null;
        if (n === null) return true;
        const E = { x: k.ex, y: k.ey, z: k.ez };
        const Z = { x: k.x, y: k.y, z: k.z };
        if (!boden) return AnazhRealm._durchsichtGewicht(AnazhRealm.DURCHSICHT_ZAHLEN, h.point, E, Z, k.r, n) >= 0.5;
        const o = h.object;
        const Mw = (this._durchsichtMw || (this._durchsichtMw = new THREE.Matrix4())).copy(o.matrixWorld);
        if (o.isInstancedMesh && h.instanceId != null) {
            const mi = this._durchsichtMi || (this._durchsichtMi = new THREE.Matrix4());
            o.getMatrixAt(h.instanceId, mi);
            Mw.multiply(mi);
        }
        const e = Mw.elements;
        const fuss = { x: e[12], y: e[13], z: e[14] };
        const achse = { x: e[4], y: e[5], z: e[6] };
        return AnazhRealm._streuWeichGewicht(AnazhRealm.DURCHSICHT_ZAHLEN, fuss, achse, E, Z, k.r, n) >= 0.5;
    }

    _applyVegetationResponse(mat, opts) {
        if (opts.useInstanceTint) {
            if (!mat.userData) mat.userData = {};
            mat.userData.useInstanceTint = true;
        }
        // DER WIND DES WERKSTATT-BAUMS (K19): der Grammatik-Baum (`_buildTreeSkeletonLeaves`) trägt den EINEN Wind-Term der
        // Foundry-Pflanze (`_baumWindStoff`): Höhe und Schlankheit aus seinem Skelett (`opts.baumWind`, `_skelettWindDaten`),
        // die Welt-Höhe aus dem Instanz-Stempel aH0, die Last aus der Wind-Zeile des Wetters. Was kein Skelett trägt (Holz,
        // Leder, Fleisch der Bauteile), steht im Wind: bis K19 bog die Tag-Achse `wiegen` jedes lebendige Bauteil mit eigener
        // Sinus-Formel ohne Wind-Zeile (der Sturm sah aus wie die Brise). Die Karte (impostorAtlas) trägt ihren eigenen Term.
        if (opts.baumWind && !opts.impostorAtlas)
            this._baumWindStoff(mat, opts.foliageLeaf === true ? "foliage" : "bark", opts.baumWind);
        // DAS LAUB-LICHT (K19): das Grammatik-Laub (Blatt-Karte und Klinge) lichtet mit dem EINEN Laub-Licht-Term des Foundry-
        // Laubs (`_laubLichtStoff`, phyto-core `laubDurchlass`) — die unbelichtete Silhouetten-Aufhellung (die Fresnel-Kopie des
        // Labors) und der sonnen-blinde Gegenlicht-Glow sind gefallen; die Klinge ist Laub, die Karte erkennt die Nadel am Atlas.
        if (opts.foliageLeaf === true) this._laubLichtStoff(mat, opts.foliageBlade !== true);
        // SSE-Metrik + Dither-Crossfade NUR für Laub-Karten (`opts.foliageLeaf` trägt aH0/aH0L aus
        // `_buildTreeFoliageCardGeometry`; sonst attribute()-Crash). Dieselbe `uLodRef`-Quelle wie die CPU:
        //   vLodD  = |Auge.xz − Ursprung der Instanz.xz| · min(uLodRef/aH0, 1) (großer Baum behält Detail länger;
        //            `_instanzMitteNode`, Studio `_iw`); vLodDL = dasselbe mit aH0L (Blatt-Sichthöhe).
        // Der Discard faltet in die Alpha (alphaTest cullt); uLodMaskOn=0 oder NAH-Band → keep=1, byte-gleich.
        if (opts.foliageLeaf === true) {
            try {
                const _Tl = THREE.TSL;
                const _lu = this._ensureLodUniforms();
                const _fehlt = [
                    ["TSL", _Tl],
                    ["uLodRef", _lu.uLodRef],
                    ["uLodAuge", _lu.uLodAuge],
                    [
                        "uLodD0 · uLodD1 · uLodFade · uLodFade0",
                        _lu.uLodD0 && _lu.uLodD1 && _lu.uLodFade && _lu.uLodFade0,
                    ],
                    [
                        "die Farbe mit Alpha",
                        mat.colorNode && mat.colorNode.rgb !== undefined && mat.colorNode.a !== undefined,
                    ],
                ]
                    .concat(
                        [
                            "attribute",
                            "vec2",
                            "vec4",
                            "float",
                            "length",
                            "screenCoordinate",
                            "fract",
                            "step",
                            "mix",
                        ].map((k) => ["TSL." + k, _Tl[k]])
                    )
                    .filter((x) => !x[1])
                    .map((x) => x[0]);
                if (_fehlt.length) throw this._blendeBruch("die Blatt-Karte: es fehlt " + _fehlt.join(" · "));
                {
                    const _aH0 = AnazhRealm._senkenKnoten().attribut("aH0", "float");
                    const _aH0L = AnazhRealm._senkenKnoten().attribut("aH0L", "float");
                    const _cam = _lu.uLodAuge; // das AUGE, nie die Pass-Kamera (Schattenpass = Kaskaden-Kamera)
                    // xz-Distanz Auge → URSPRUNG der Instanz (`_instanzMitteNode`, Studio `_iw`), nie zum Vertex
                    const _mitte = this._instanzMitteNode(_Tl);
                    const _cd = _Tl.length(_Tl.vec2(_cam.x.sub(_mitte.x), _cam.z.sub(_mitte.y))).mul(_lu.uLodPerf);
                    const _ref = _lu.uLodRef;
                    const _lk = _ref.div(_aH0.max(_Tl.float(1e-3))).min(_Tl.float(1.0));
                    const _lkL = _ref.div(_aH0L.abs().max(_Tl.float(1e-3))).min(_Tl.float(1.0)); // |aH0L|: Vorzeichen = Halt
                    const _vLodD = _cd.mul(_lk); // Skelett-SSE
                    const _vLodDL = _cd.mul(_lkL); // Blatt-SSE (absolut-nah)
                    // golden-ratio Screen-Space-Dither (phytogenesis Fragment): wandert mit uDitherT →
                    // über ~6-8 Frames glättet die zeitliche Streuung den Übergang (TAA-Idee).
                    const _dh = this._ditherIGN(_Tl, 0);
                    // Übergangs-Rampen: _f0 = L0→L1-Band (Blatt-Distanz), _f1 = L1→L2/Impostor-Band
                    // (Skelett-Distanz). Laub = ÜBERLAPPENDE Rampen (phytogenesis FIX v37): die Karte
                    // weicht erst in der oberen Bandhälfte (2f−1) → Deckung bleibt ≥ Maximum, kein Loch. Die Schwellen und
                    // Bänder sind die LIVE-Uniforms der EINEN Quelle (das Gesetz des Schirms legt sie, lod.K5) — bis w3v-lod
                    // standen sie als Zahlen im Programm, eingefroren beim Bau des Stoffs.
                    const _f0 = _vLodDL
                        .sub(_lu.uLodD0.sub(_lu.uLodFade0))
                        .div(_lu.uLodFade0.max(_Tl.float(1e-3)))
                        .clamp(0.0, 1.0);
                    const _f1 = _vLodD
                        .sub(_lu.uLodD1.sub(_lu.uLodFade))
                        .div(_lu.uLodFade.max(_Tl.float(1e-3)))
                        .clamp(0.0, 1.0);
                    const _fadeOut = _f0.mul(2.0).sub(1.0).clamp(0.0, 1.0).max(_f1);
                    // Dither-Discard als reine Arithmetik: keepRaw = step(fadeOut, dh) (1 = behalten); uLodMaskOn faltet
                    // als mix (0 → keep=1, harte Kante); im NAH-Band fadeOut=0 → keep=1 → alpha byte-unverändert.
                    // DER HALT (K36, `_lodSlotStamp`): aH0L < 0 — die Stufe ohne Partner zeichnet voll
                    const _keepRaw = _Tl.step(_fadeOut, _dh).max(_Tl.float(1.0).sub(_Tl.step(_Tl.float(0.0), _aH0L)));
                    const _keep = _Tl.mix(_Tl.float(1.0), _keepRaw, _lu.uLodMaskOn);
                    mat.colorNode = _Tl.vec4(mat.colorNode.rgb, mat.colorNode.a.mul(_keep));
                    mat.userData = mat.userData || {};
                    mat.userData.lodCrossfade = true; // Marker für das Test-Band (kein Verhalten)
                }
            } catch (_e) {
                throw _e && _e.blende === true
                    ? _e
                    : this._blendeBruch("die Blatt-Karte: " + ((_e && _e.message) || _e));
            }
        }
        return mat;
    }

    _buildToonNodeMaterial(opts = {}) {
        // PBR ist die EINE Material-Wahrheit: dieser Aufruf baut IMMER PBR (roughness/metalness aus den
        // Material-Tags); der Name bleibt für die ~14 Aufrufstellen — kein Toon-Zwilling.
        return this._buildPbrNodeMaterial(opts);
    }

    // Wasser-Cull (uMinDepth): dünnes Wasser pro Pixel verwerfen (optischer Weg < uMinDepth → Alpha 0
    // via mat.alphaTest). Wert in METERN optischen Wegs (0 … 0,05 m, seit dem Durchlass-Gesetz); 0 = aus.
    setWaterCull(minDepth) {
        const m = Math.max(0.0, Math.min(0.05, Number(minDepth) || 0.0));
        if (!this.state.atmosphere) this.state.atmosphere = { waterCull: 0.0025 };
        this.state.atmosphere.waterCull = m;
        // Das geteilte Hydro-Surface-Uniform live setzen (lazy initialisiert beim
        // ersten Material-Bau; nur setzen, wenn schon da).
        if (this.state.hydroSurfaceUniforms && this.state.hydroSurfaceUniforms.minDepth) {
            this.state.hydroSurfaceUniforms.minDepth.value = m;
        }
        if (typeof this.saveState === "function") this.saveState();
        return m;
    }

    // V18.14 M1 — die MAKRO-bewusste Schaum-Tiefe (uDepthFoam, in Metern): der Schaum
    // schäumt nur Wasser flacher als dieser Tiefe (die echte Uferlinie). Kleiner = der
    // flache Fluss schäumt weniger; grösser = mehr Schaum auch im flachen Wasser.
    setWaterDepthFoam(meters) {
        const m = Math.max(0.1, Math.min(6.0, Number(meters) || 1.2));
        if (!this.state.atmosphere) this.state.atmosphere = { waterCull: 0.0025 };
        this.state.atmosphere.waterDepthFoam = m;
        if (this.state.hydroSurfaceUniforms && this.state.hydroSurfaceUniforms.depthFoam) {
            this.state.hydroSurfaceUniforms.depthFoam.value = m;
        }
        if (typeof this.saveState === "function") this.saveState();
        return m;
    }

    // (V18.111 — A4: setWaterfallSteep ist GESCHNITTEN — die Plane fiel,
    // das CA-Wildwasser [aSlope] trägt steile Läufe.)

    // Mikro-Struktur-Regler (microStrength, 0…0.4): setzt das Uniform live + persistiert in atmosphere.
    setMicroStrength(v) {
        const val = Math.max(0, Math.min(0.4, Number(v) || 0));
        if (!this.state.atmosphere) this.state.atmosphere = {};
        this.state.atmosphere.microStrength = val;
        const au = this._ensureAtmoUniforms();
        if (au && au.microStrength) au.microStrength.value = val;
        if (typeof this.saveState === "function") this.saveState();
        return val;
    }

    // R5-Struktur-Boost: Mikro-Tiefe der OPAKEN Strukturen (werk-Profil: Bauwerke/Deko/Avatare/
    // Kreaturen), multipliziert das micro-Gewicht in `_applySubstanceResponse`; live + persistiert in
    // atmosphere.r5StructureBoost. 1.0 = neutral, 1.3 = Default, bis 2.5. NICHT das Terrain (eigener
    // colorNode-Triplanar).
    setStructureBoost(v) {
        const val = Math.max(0.5, Math.min(2.5, Number(v) || 1.3));
        if (!this.state.atmosphere) this.state.atmosphere = {};
        this.state.atmosphere.r5StructureBoost = val;
        const au = this._ensureAtmoUniforms();
        if (au && au.r5StructureBoost) au.r5StructureBoost.value = val;
        if (typeof this.saveState === "function") this.saveState();
        return val;
    }

    setCavityAO(scale) {
        // V17.109 — Headroom: Bereich 0..2 (200 %), damit 100 % die Mitte ist
        // (Schöpfer-Wunsch „nicht am Anschlag"). >1 verstärkt die AO über den
        // Default; der aoCap im Shader bleibt der Sicherheits-Deckel.
        const v = Math.max(0, Math.min(2, Number(scale)));
        const m = Number.isFinite(v) ? v : 1.0;
        if (!this.state.atmosphere) this.state.atmosphere = { waterCull: 0.0025 };
        this.state.atmosphere.cavityAO = m;
        if (this.state.atmoUniforms && this.state.atmoUniforms.aoScale) this.state.atmoUniforms.aoScale.value = m;
        if (typeof this.saveState === "function") this.saveState();
        return m;
    }

    // (V18.106 — B3: setTerrainFlatten ist GESCHNITTEN — die 2.5D-Lichtung ist
    // gefallen, ferne.K4 — der Boden lichtet nach seiner wahren Normale.)

    // V17.104-Regler — die Farb-Variation (V17.12-Makro-Tint-Stärke, 0..1). 0 = reine
    // Basisfarbe (testet, ob die warm/kühl-Patches die „zwei Basisfarben" sind, die
    // unter Licht zu Trapeze-Parzellen auseinanderdriften — Schöpfer-Diagnose).
    setColorVariation(scale) {
        const v = Math.max(0, Math.min(2, Number(scale))); // V17.109 Headroom 0..2
        const m = Number.isFinite(v) ? v : 1.0;
        if (!this.state.atmosphere) this.state.atmosphere = { waterCull: 0.0025 };
        this.state.atmosphere.colorVar = m;
        if (this.state.atmoUniforms && this.state.atmoUniforms.tintScale) this.state.atmoUniforms.tintScale.value = m;
        if (typeof this.saveState === "function") this.saveState();
        return m;
    }

    // V17.103-Regler — die Oberflächen-Textur (triplanar Striation-Stärke, 0..1).
    // 0 = glatte Terrain-Farbe (testet, ob die „Holzmaserung" die Trapeze betont).
    setSurfaceTexture(scale) {
        const v = Math.max(0, Math.min(4, Number(scale))); // V17.109 Headroom 0..4 (Schöpfer liebt die Striation, will >200%)
        const m = Number.isFinite(v) ? v : 1.0;
        if (!this.state.atmosphere) this.state.atmosphere = { waterCull: 0.0025 };
        this.state.atmosphere.triplanar = m;
        if (this.state.atmoUniforms && this.state.atmoUniforms.triplanarScale)
            this.state.atmoUniforms.triplanarScale.value = m;
        if (typeof this.saveState === "function") this.saveState();
        return m;
    }

    // WELLE J4-Regler — die Kanten-Schärfe (Post-FX local-contrast/Unsharp).
    // Verstärkt Helligkeits-Kanten (schärft Cel-/Facetten-Grenzen NACH, screen-
    // space → flackert) — der zweite Verdacht. 0 = aus und Default (F1, die Foto-Kette).
    setEdgeSharp(amount) {
        const v = Math.max(0, Math.min(1, Number(amount)));
        const m = Number.isFinite(v) ? v : 0;
        if (!this.state.atmosphere) this.state.atmosphere = { waterCull: 0.0025 };
        this.state.atmosphere.kantenSchaerfe = m;
        if (this.state.postProcessingUniforms && this.state.postProcessingUniforms.localContrast)
            this.state.postProcessingUniforms.localContrast.value = m;
        if (typeof this.saveState === "function") this.saveState();
        return m;
    }

    // Schatten-Reichweite = Frustum-Halbbreite der Shadow-Camera in Metern; Texel = 2·m / mapSize →
    // kleiner = schärfer + billiger (weniger Caster), aber weniger Abdeckung; der Light-Space-Snap folgt.
    // DIE EINE Anwende-Quelle (Kamera + CSM), OHNE persist: der Perf-Regler ruft sie pro Frame mit der
    // effektiven Reichweite, ohne den User-Ceiling (`atmosphere.shadowRange`) oder saveState zu berühren.
    _applyEffectiveShadowRange(m) {
        const dl = this.state.directionalLight;
        if (dl && dl.shadow && dl.shadow.camera) {
            const sc = dl.shadow.camera;
            sc.left = -m;
            sc.right = m;
            sc.top = m;
            sc.bottom = -m;
            sc.updateProjectionMatrix();
            this._hauptSchattenBias(dl); // der Texel der Haupt-Karte folgt der Reichweite
        }
        const csm = this.state.csmNode;
        if (csm) {
            csm.maxFar = m * AnazhRealm.SCHATTEN_FERN_FAKTOR;
            if (csm.camera) csm.updateFrustums();
        }
        this._shadowRangeApplied = m;
    }

    setShadowRange(meters) {
        const v = Math.max(80, Math.min(400, Number(meters)));
        const m = Number.isFinite(v) ? v : 300;
        if (!this.state.atmosphere) this.state.atmosphere = { waterCull: 0.0025 };
        this.state.atmosphere.shadowRange = m; // der User-CEILING (der Regler skaliert darunter)
        this._applyEffectiveShadowRange(m);
        if (typeof this.saveState === "function") this.saveState();
        return m;
    }

    // DER SCHATTEN-HEBEL (`atmosphere.shadowBias`, 0..3, Standard 1): er skaliert das GESETZ des Bias (`_schattenBias`) — bis
    // 0710-12 war er der normalBias selbst, ein fester Meter-Wert für jede Kaskade (1,0 m: kein Werfer unter ~1 m erreichte den
    // Boden). Jeder gespeicherte Stand trägt 1 = das Gesetz. Er stellt jede Karte sofort: das Haupt-Licht (der Rückfall ohne
    // Kaskaden) und jede Kaskade mit der Box ihres letzten Renders (B4, V18.130: die Kaskaden-Lichter klonen nur beim Init).
    setShadowBias(bias) {
        const v = Math.max(0, Math.min(3, Number(bias)));
        const m = Number.isFinite(v) ? v : 1.0;
        if (!this.state.atmosphere) this.state.atmosphere = { waterCull: 0.0025 };
        this.state.atmosphere.shadowBias = m;
        this._hauptSchattenBias(this.state.directionalLight);
        const csm = this.state.csmNode;
        if (csm && Array.isArray(csm.lights) && csm._anazhFit)
            csm.lights.forEach((lw, i) => {
                const f = csm._anazhFit[i];
                if (lw && lw.shadow && f)
                    this._schattenBias(
                        lw,
                        Math.max(f.W / lw.shadow.mapSize.width, f.H / lw.shadow.mapSize.height),
                        f.zt - f.zb
                    );
            });
        if (typeof this.saveState === "function") this.saveState();
        return m;
    }
    _schattenNormalBias(texel) {
        const a = this.state.atmosphere;
        const hebel = a && Number.isFinite(a.shadowBias) ? Math.max(0, Math.min(3, a.shadowBias)) : 1;
        return AnazhRealm.SCHATTEN_KASKADE.normalTexel * hebel * texel;
    }
    // Das Haupt-Licht: der Rückfall ohne Kaskaden und die Vorlage, aus der die Kaskaden-Lichter klonen. Seine Karte deckt
    // ±Reichweite um den Spieler — ein Texel ist 2 · Reichweite / Kartengröße.
    _hauptSchattenBias(dl) {
        const c = dl && dl.shadow && dl.shadow.camera;
        if (!c) return;
        this._schattenBias(dl, (c.right - c.left) / dl.shadow.mapSize.width, c.far - c.near);
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_stoff_material]);

// ===== ATLAS · Stoff/material — Außen-Konstanten =====
// DER LICHT-POOL (K11, `_leuchtTakt`, `_leuchtStoff`): `plaetze` Punktlicht-Plätze ab dem Boot (eine feste Zahl geteilter
// Uniforms — ein Wechsel der Quellen baut kein Programm) an den Leuchtquellen im `umkreisM` um das Auge, deren Reichweite ihm
// am nächsten kommt (das Licht des Auges, ein Feuer 9 m, eine Laterne 12 m, ein Tor 14 m), neu gewählt, wenn ein Eingang der
// Wahl wechselt (`_leuchtWahlLage`) oder nach `wahlM` Metern Weg; ein Platz blendet in `blendeS` Sekunden aus und ein (kein Licht springt).
AnazhRealm.LICHT_POOL = Object.freeze({ plaetze: 4, umkreisM: 56, wahlM: 1, blendeS: 0.5 });
// DER FUSSABDRUCK DER FEINEN OKTAVEN (`_substanceCharacter`, Quílez 2013 „filtering procedural textures“): |fwidth| der Rausch-Lage
// in Zellen je Pixel — bis [0] trägt der Pixel die Oktave ganz, ab [1] nur ihr Mittel (die Zelle eine halbe Periode, Nyquist bei 1;
// die Länge der Ableitung über drei Achsen schätzt bis √2 zu hoch, darum die Kante bei 1,4)
AnazhRealm.FEIN_FUSS = Object.freeze([0.7, 1.4]);
// DIE HÖHE DES MOOS-POLSTERS (B15a; Tesky 1992, USDA FEIS Pleurozium schreberi: Teppich 3–10 cm): ±2σ der Oktaven-Summe
// (Buckel · Kissen · Wedel · Spross) spannen `hoehe` m, `band` hält der Nerv `moosReliefHaelt`
AnazhRealm.MOOS_POLSTER = Object.freeze({ hoehe: 0.065, band: Object.freeze([0.03, 0.1]) });
// DIE KAPPE DES KIPPS DER FELSWAND (B19, `felsRelief`): |∇ₛh| ≤ tan 45° — die Stirn einer Rippe kippt die Normale höchstens
// so weit, wie die Freilegung selbst reicht (`felsFrei` voll bei 45°)
AnazhRealm.FELS_RELIEF_KIPP = 1.0;
// DIE LICHT-KARTE (nacht-lichter-2, `_lichtKarteTakt`, `_lichtKarteTerm`): jede Quelle im Umkreis, die keinen Platz des Pools
// hält (× 1 − ihre Blende, solange sie ein- oder ausblendet), schreibt ihre Bestrahlung als VEKTOR (Σ E · Richtung zur Quelle,
// Luma) in ein Gitter von `texel`² Zellen à `zelleM` um das Auge — je Zelle in zwei Lagen über dem Boden (`lagenM`, die Höhe des
// Bodens in d0.w) — und ihre Farbe (Σ E · Farbe ÷ Σ E); Boden und Wand lesen E = max(0, n · D) × Farbe × Albedo ÷ π: drei
// Abgriffe je Fragment, gleich viele bei 5 wie bei 500 Quellen. Die Kosten an der Änderung (Gebot 7): eine Quelle, deren Stärke
// um mehr als `stufe` wechselt (die Blende in `blendeStufen` Stufen), die kommt oder geht, trägt nur ihren Fleck ein (je Bild
// bis `bauMs` und höchstens `zellenJeBild` hochzuladende Zellen, die nächste zuerst, der Rest im nächsten Bild); eine neue
// Mitte (`nachM` Weg) baut im Hintergrund des Takts — je Bild höchstens `hoehenJeBild` Höhen des Bodens und Arbeit bis `bauMs`,
// die alte Mitte trägt, bis die neue steht. `skala` hebt E in den Bereich des Halb-Floats.
// DIE WIRKUNG REICHT SO WEIT WIE DIE KARTE (licht6 9.12., die Klasse „Lichtquelle ohne Wirkung auf ihre Umgebung“): die Karte wählt
// ihre Quellen im eigenen `umkreisM`, nie im Kreis des Pools (`LICHT_POOL.umkreisM` 56 m bleibt die Wahl der Plätze, Glanz und Wurf).
// Bis hier endete die Wirkung JEDER Quelle 56 m vor dem Auge: Fenster, Laterne und Feuer dahinter glühten als Stoff und warfen
// nichts (Markt Daetert 23 h: 36 wache Fenster und ein Kienspan 56–120 m vor dem Auge ohne Fleck, das Gitter 144 m trug sie nicht).
// `texel` 256 × 1 m deckt `umkreisM` 112 m um das Auge bei jeder Lage der Mitte (≤ `nachM` vom Auge, 128 − 12 − 4 m), derselbe
// Abgriff je Fragment; der Rand läuft im Stoff über `saumM` aus (`_lichtKarteTerm`), kein Licht bricht an einer Linie ab. Band:
// EN 13201-2 (2015, Tab. 3) — die Gasse eines Orts trägt Ē 2–15 lx, ihre Gleichmäßigkeit ≥ 0,2 (prEN 13201-2:2026): die Wirkung
// jeder Quelle ist Teil ihres Orts, wo immer das Auge steht.
AnazhRealm.LICHT_KARTE = Object.freeze({
    texel: 256,
    umkreisM: 112,
    saumM: 12,
    zelleM: 1,
    nachM: 12,
    lagenM: [0.1, 2.6],
    skala: 1000,
    blendeStufen: 4,
    hoehenJeBild: 1024,
    bauMs: 2,
    zellenJeBild: 6000,
    stufe: 0.02,
});
// DIE NÄSSE (wetter.K2, `_naesseTakt` über `_naesseKurve`, `_naesseImStoff`): Regen benetzt mit τ = `benetzenS` / Regen-Stärke
// (Wetter-Feld `rain` über `regenAb`; Regen 0,6 nach 10 min 0,91); ohne Regen VERDUNSTET der Film mit konstanter Rate (die erste
// Trocken-Stufe, Penman: die Luft trägt das Wasser ab, solange die Fläche nass ist) — die Rate (sonne · Sonne + wind · Wind + luft)
// / `verdunstS`, × (1 − versickern + versickern · Poren des Bodens): ein trockener Wind und die Sonne trocknen schneller, ein
// poröser Boden schluckt den Film (`poren.erde`, der Stoff des Bodens). Klar (Sonne 1, Wind 0,06) trocknet die Nässe des
// zehnminütigen Regens (0,91) in 34 min, bewölkt in 57 min — ohne Sprung bis 0 (A160: der Film der Textur ≈ 0,25 mm, die
// Verdunstung des klaren Mittags ≈ 0,4 mm/h, FAO-56 ET₀ 5–7 mm/d; die Mulden 0,8–1,5 mm, VisualOTTHYMO; bis hier 9,4 min). Voll nass fängt der Film das Licht und glättet die Rauheit — das
// Gesetz im Kern (schmiede-core `STOFF_GESETZ.nass`, seine Zahlen `NASS`). `poren` je Art (sonst 1): Laub und Halm tragen Wachs, Haut Fett, der Schatten-Stoff zeichnet
// keine Farbe. Der Dach-Pool: `dachPlaetze` Decken im `dachUmkreisM`, neu nach `dachSchrittM`;
// Decken tragen die Häuser (Hülle) und die `dachArten` (Rezept oder Art: ihre Form schließt oben, `_dachKastenSetzen`). Näher als
// `ruhe` an ihrem Ziel steht die Nässe dort (ein Tausendstel verschiebt eine Albedo um höchstens 2,5e-4) — der Fixpunkt, an dem
// der Regen schläft (feld.K3, `_tickRain`). Wie nass ein Reifen greift, trägt die Stoff-Zeile je Stoff (`muRadNass`, `_fahrHaft`).
AnazhRealm.NAESSE = Object.freeze({
    regenAb: 0.05,
    benetzenS: 150,
    verdunstS: 1740, // 0,25 mm Film ÷ 0,4 mm/h bei Luft 0,774 (klar): 0,91 trocknet in 34 min (Allen et al. 1998, FAO-56)
    sonne: 0.6,
    wind: 0.4,
    luft: 0.15,
    versickern: 0.3,
    ruhe: 1e-3,
    poren: Object.freeze({ foliage: 0.6, foliageTex: 0.6, grass: 0.6, skin: 0.3, haut: 0.3, schatten: 0, erde: 1 }),
    dachPlaetze: 8,
    // DIE REIHE DER ÜBERDACHUNG (A12, `_offenerHimmel`, `_deckenReihe`): so viele Decken im `dachUmkreisM` trägt die Himmels-Sicht
    // (Regen, Rückstrahl, Schnee) — am Markt der Meister-Welt stehen 21; mehr nennt der Nerv `ueberdachungHaelt` beim Namen
    deckenPlaetze: 32,
    dachUmkreisM: 64,
    dachSchrittM: 4,
    dachArten: Object.freeze(["marktstand", "brunnen", "gate"]),
    // DAS HIMMELSLICHT IM SCHATTEN (stadtklima#1, `_trockenAnteil`): der Anteil der diffusen Strahlung an der Global-Strahlung
    // unter klarem Himmel — im Schatten trägt der Strahlungs-Term der Verdunstung (Penman 1948) nur ihn. Klar 0,15–0,25 (Liu &
    // Jordan 1960, Solar Energy 4:1; Erbs, Klein & Duffie 1982: k_d ≈ 0,165 über k_T 0,8): 0,2.
    diffus: 0.2,
    wurfUnterM: 20, // die Hülle des Schattens: so tief unter dem Auge kann der Boden liegen, der den Wurf empfängt
    wurfM: 120, // … und höchstens so lang ist der Wurf (die tief stehende Sonne)
});
// DIE PFÜTZE (wetter.K2, `_pfuetzeGesetz`, `_pfuetzeKnoten`): der Regen steht in den Mulden des Gesetzes (gelaende-core
// `muldeEcken`, die Tiefe m in Einheiten von `MULDE.tiefeM` je Vertex des Bodens). Der Film der Welt (die EINE Nässe) hebt das
// Wasser in jeder Mulde: Wasser = max(0, m − (1 − Nässe)) — nass steht jede Mulde voll, beim Trocknen fallen zuerst die flachen,
// zuletzt die tiefen, trocken keine. Die Deckung steigt über `saum` (in Einheiten von `tiefeM`: 1,4 cm Wasser) auf 1. Unter der
// Pfütze ist der Boden ganz getränkt, ihr Spiegel ist Wasser (Rauheit `rauh`, die Normale waagrecht); im Regen schlagen Tropfen
// Ringe (je Zelle `welle.zelleM` ein Tropfen, `welle.takt` je s, bis `welle.radius` der Zelle, Neigung `welle.hub`). Über
// `fernM` (Chebyshev zum Auge der Stufen) sinkt der Spiegel um die Ferne (die flachen Pfützen gehen zuerst, jenseits keine):
// die gröberen Stufen tragen keine Mulde (`MULDE.bisStufe`).
AnazhRealm.PFUETZE = Object.freeze({
    saum: 0.12,
    rauh: 0.05,
    fernM: Object.freeze([64, 88]),
    welle: Object.freeze({ zelleM: 0.45, takt: 0.9, radius: 0.45, wellen: 26, hub: 0.35 }),
});
// Substanz-Antwort: microStrength = Oberflächen-Mikrostruktur, ao* = Kavitäts-AO. Default-Quelle in
// `_ensureAtmoUniforms` (SUBSTANCE_RESPONSE-Antennen lesen daraus); die Luftperspektive ist `LUFT`.
AnazhRealm.AERIAL = Object.freeze({
    microStrength: 0.14,
    aoStrength: 0.38,
    aoCap: 0.18,
});
// GRASS_BLADE_H = die lokale Referenz-Halm-Höhe (die Brennstoff-Tiefe der Wiese im Brand-Gesetz, `bau-vorlagen`).
// V18.492: GRASS_MAX_BLADES/GRASS_POOL_CAP sind mit dem Halm-Mesh-Pool gefallen (die Wiese ist Boden-Funktion, 21.07.).
AnazhRealm.GRASS_BLADE_H = 0.42;
// DIE DURCHSICHT DER KAMERA (`_durchsichtGewicht`): zwischen Auge und Ziel (`_kamZielSetzen`) wird eine Pflanze um den
// Sicht-Strahl bis zum Radius durchsichtig und über den Saum ausgedithert, quer zum Strahl wie vor der Ebene des Ziels (m)
// — zu Fuß der Leib (Schultern ± 0,25 m, der Kopf 0,7 m über der Brust), im Ritt der Wagen (4,5 × 1,9 m um die Kabine).
// Dazu die NAH-KUGEL um das Auge (Leben-Schau 2, 09.10.: in allen drei Spuren füllte Laub, Strauch oder Ast die Linse): in
// 3rd fallen Laub und Rinde bis an die Ebene des Ziels (der Freiraum der Kamera), die Boden-Streu bis bodenM (im Ritt
// bodenRittM); im Ich-Auge Laub und Boden-Streu bis ichM — die Rinde, an der der Leib steht, bleibt.
AnazhRealm.KAMERA_DURCHSICHT = Object.freeze({
    fussM: 0.9,
    rittM: 2.0,
    saumM: 0.6,
    bodenM: 2.0,
    bodenRittM: 3.0,
    ichM: 0.8,
});
// Die Zahlen-Algebra der EINEN Durchsichts-Formel (`_durchsichtGewicht`): Skalare oder {x, y, z} — die Linse rechnet damit,
// was der Stoff rechnet.
AnazhRealm.DURCHSICHT_ZAHLEN = Object.freeze({
    k: (n) => n,
    sub: (a, b) => (typeof a === "number" ? a - b : { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }),
    mul: (a, b) => (typeof a === "number" ? a * b : { x: a.x * b, y: a.y * b, z: a.z * b }),
    div: (a, b) => a / b,
    dot: (a, b) => a.x * b.x + a.y * b.y + a.z * b.z,
    len: (a) => Math.hypot(a.x, a.y, a.z),
    max: (a, b) => Math.max(a, b),
    min: (a, b) => Math.min(a, b),
    clamp01: (a) => Math.min(1, Math.max(0, a)),
});
// GRAS_BEND_SLOTS: Interaktions-Sphären im Wind-Uniform (1 Spieler + 1 Ritt +
// ≤4 nahe Kreaturen — GoT-Interaktions-Budget, vertex-shader-billig).
AnazhRealm.GRAS_BEND_SLOTS = 6;
// GRAS_BEND_CREATURE_DIST_SQ: nur Kreaturen im 18-m-Umkreis des Spielers biegen
// Gras (18² = 324) — weiter draußen ist der Effekt sub-pixel (Distanz-LOD-Lehre).
AnazhRealm.GRAS_BEND_CREATURE_DIST_SQ = 324;
// DAS WIEGEN IM EINEN WIND (`_windSwayOffset` im Shader, `_windWiegen` auf der CPU): die Phase t·takt + 2π·ν je Halm (ν das
// Rauschen seines Fußes, `_ortZiehung` Zug 1), `quer` der Takt-Faktor der Quer-Achse, `laengs` die Weite längs des Winds (der
// Charakter des Grases). Die Weite selbst ist der EINE Wind am Ort (`_windAt`); bis w20-boee-bild lief die Phase mit `raum` 0,35
// je Meter als zweite Welle über die Wiese.
AnazhRealm.WIND_WIEGEN = Object.freeze({ takt: 1.7, quer: 0.7, laengs: 1.5 });
// DER GLANZ DES PIXELS (`_glanzFilter`, Kaplanyan & Hoffman 2016 §4): `sigma2` die Varianz des Pixel-Filters am Schirm (die Box
// eines Pixels, ¼), `kappa` die Decke des Zuschlags auf α² (0,18 — darüber verlöre ein Stoff im streifenden Blick seinen Glanz
// ganz; Filament wählt 0,15 / 0,2, Kaplanyan 0,25 / 0,18).
AnazhRealm.GLANZ_FILTER = Object.freeze({ sigma2: 0.25, kappa: 0.18 });
// DAS GLIMMEN (licht-eine-skala P8): die Leuchtdichte eines Stoffs der vollen Glimm-Achse in cd/m² (`_materialFor`) — HYPOTHESE
// 0,1–1 cd/m² (der Koordinator; Biolumineszenz und nachleuchtende Farbe liegen bei 0,001–1), hier der obere Rand des Bands.
AnazhRealm.GLIMMEN_CD_M2 = 1;
// DIE SCHWELLE DES GLIMMENS (`_substanceResponseProfile`): unter ihr leuchtet keine Tag-Achse — der Draper-Punkt der Stoffe
// (798 K): erst der glühende oder leuchtende Stoff glimmt, Glut 0,95 · Essenz 0,95 · Quarz 0,85 liegen darüber, Federn 0,55 · Holz 0,3 darunter.
AnazhRealm.GLIMMEN_SCHWELLE = 0.7;
// DER HIMMEL DES BODENS (A139, `aoNode` des Bodens): die Himmels-Sicht der Ecke (`aNormalZiel.w`) und die Kontakt-Verdeckung des
// Schirms (`_kontaktVerdeckung`) sehen dieselbe Ursache — die Krone, der Stamm, das Kraut über dem Boden; zwei Verdeckungen
// verbinden sich als Minimum, nie als Produkt (Filament surface_light_indirect.fs: diffuseAO = min(material.ambientOcclusion,
// ssao); Lagarde & de Rousiers 2014: AO dämpft nur das indirekte Licht). Bis A139 stand das Produkt: unter Kronen nahm es den
// Himmel zweimal, besonnt : beschattet stand im Bild 15 : 1 statt des Gesetzes 5,3 : 1 (Sonne 6,01 + Himmel 1,41 bei 75°).
// `min` ist das Minimum der Rechnung (THREE.TSL.min für den Knoten, Math.min für den Nerv) — EINE Funktion für Bild und Nerv.
AnazhRealm.bodenHimmel = (sicht, kontakt, min) => min(sicht, kontakt);
// DER NERV DES SCHATTENS (A139): wo der Stoff den Himmel des Bodens SETZT, rechnet er dieselbe Verbindung an der Probe des
// Schattens unter Kronen (Sicht und Kontakt je 0,6, die Lesung der OMEN am Ort 776/−192: Kontakt p10 0,565) und fragt, ob
// besonnt : beschattet am klaren Mittag (Himmel 19 % des Ganzen, CIE: 10–20 %) höchstens 12 : 1 hält → null oder der Grund.
AnazhRealm.SCHATTEN_HIMMEL = Object.freeze({ probe: 0.6, himmelAnteil: 1.41 / 7.42, hoechstens: 12 });
AnazhRealm.schattenHimmelHaelt = (verbinde) => {
    const S = AnazhRealm.SCHATTEN_HIMMEL;
    const ao = verbinde(S.probe, S.probe, Math.min);
    const v = Number.isFinite(ao) && ao > 0 ? 1 / (S.himmelAnteil * ao) : Infinity;
    return v <= S.hoechstens
        ? null
        : `besonnt : beschattet ${v.toFixed(1)} : 1 über ${S.hoechstens} : 1 (Verdeckung ${S.probe} × ${S.probe} → ${ao})`;
};
// der Selbsttest des Nervs beim Laden (O(1)): die Mutante „Schatten ohne Himmel“ (das Produkt, 0,36 → 14,6 : 1) feuert, das Gesetz
// (das Minimum, 0,6 → 8,8 : 1) schweigt
if (AnazhRealm.schattenHimmelHaelt(AnazhRealm.bodenHimmel) || !AnazhRealm.schattenHimmelHaelt((a, b) => a * b))
    throw new Error(
        "SCHATTEN-HIMMEL: der Nerv des Schattens unter Kronen trennt Gesetz und Mutante nicht (stamm/stoff-material.js)"
    );
// DER NAME EINER TSL-FUNKTION MIT LAYOUT trägt die Generation des Moduls: der heiße Tausch des Stoffs baute den neuen Rumpf neben
// den alten (gecacht, etwa `__felsRechenwerk`) in dasselbe Programm — WGSL „redeclaration of 'felsFein'“, die Pipeline fiel (Studio
// :4476/:4486). Je Laden des Moduls EIN Zähler über globalThis: alle Stoffe einer Generation tragen denselben Namen (der Shader-Text
// bleibt gleich, die Pipeline geteilt), zwei Generationen nie denselben.
// Der Nerv `fnNameHaelt` liest den Namen der vorigen Generation (`__stoffFnVorher`).
AnazhRealm._fnNameAus = (nr, mutante = null) => (mutante === "fester Name" ? (n) => n : (n) => `${n}_g${nr}`);
AnazhRealm._fnName = AnazhRealm._fnNameAus((globalThis.__stoffFnGeneration = (globalThis.__stoffFnGeneration | 0) + 1));
globalThis.__stoffFnVorher = globalThis.__stoffFnJetzt;
globalThis.__stoffFnJetzt = AnazhRealm._fnName("felsFein");
if (AnazhRealm.fnNameHaeltSelbsttest().length) console.error("NERV fnNameHaelt: Selbsttest fällt — " + AnazhRealm.fnNameHaeltSelbsttest().join(" · ")); // prettier-ignore
if (AnazhRealm.zweigMittelHaeltSelbsttest().length) console.error("NERV zweigMittelHaelt: Selbsttest fällt — " + AnazhRealm.zweigMittelHaeltSelbsttest().join(" · ")); // prettier-ignore
