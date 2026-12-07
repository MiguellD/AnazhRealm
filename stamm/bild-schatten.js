class AnazhRealm_bild_schatten {
    // ===== ATLAS · Bild/schatten — Schatten-Kaskaden · Kaskaden-Box und Fit · Filter der Sonnen-Scheibe · Wurf-Ebene · Bias · Schatten-Takt =====
    // DAS GESETZ DES SCHATTEN-BIAS (0710-12) — je Karte aus ihrer Texel-Kante, nie ein Meter-Wert für alle Kaskaden. Befund
    // (Studio-Welle S3, Familie kreatur): `normalBias` 1,0 m für beide Kaskaden; r184 schiebt die Probe jedes Empfängers um
    // `normalWorld × normalBias` in WELT-METERN (ShadowNode: `positionWorld.add(normalWorld.mul(normalBias))`), der Boden fragte
    // die Karte 1 m über sich ab — Wolf, Fuchs, Busch, Zaun-Pfosten und die Beine des Spielers warfen keinen sichtbaren
    // Schatten (Boden-IoU ≈ 0; die Kaskaden tragen an der Wiese 0,11–0,16 / 0,16–0,41 m je Texel, 1 m waren 3–9 Texel). Akne
    // entsteht innerhalb EINES Texels — der Bias, der sie hält, ist ein Bruchteil der Texel-Kante:
    //   normalBias = normalTexel · Hebel · Texel   (`_schattenNormalBias`, die EINE Quelle `atmosphere.shadowBias`)
    //   bias       = −tiefeTexel · Texel / Tiefe der Box   (r184 addiert ihn auf die Tiefe der Schatten-Koordinate, 0..1)
    // `texel` = die gröbere Kante der Karte (Welt-Meter), `tiefe` = Fern- minus Nah-Ebene ihrer Kamera. Gemessen 09.10. (GTX 1060,
    // gate:schatten-bias --echt, 2-mm-Platten eben · im Streiflicht 10° · Dach 40° bei 11° und 26° Sonne): die Akne-Kante liegt
    // zwischen 0,1/0 und 0,25/0,4 Texel (normal/Tiefe); ohne Normal-Anteil (0/1) streift das Streiflicht 4,9 %; das Gesetz 0,5/0,75
    // hält jede Platte bei 0,00 % und die kleinen Werfer am Fuß (Boden-IoU mit Saum 0,97–1,0).
    // KEIN HANG-BIAS: r184 trägt den hang-skalierten Tiefen-Bias (polygonOffset des Schatten-Stoffs → Pipeline
    // depthBiasSlopeScale) nicht verlässlich — der Pipeline-Schlüssel enthält ihn nicht (WebGPUBackend.getRenderCacheKey), der
    // Stoff-Schlüssel kennt Zahlen nur als 0/≠0, und r184 legt den Schatten-Stoff einer Kaskade neu an (bei der Geburt gesetzt,
    // im Lauf wieder 0: gemessen 09.10.). Ein Bias, der nach dem nächsten Neubau still fehlt, wäre der Bruch.
    // DIE WÜRFEL-KARTE (schatten.K5, `_lichtWurf`) trägt dasselbe Gesetz: ihr `texel` ist die Kante an der Fern-Ebene (die
    // Reichweite, die gröbste der Seite), der Tiefen-Nudge geht durch die Steigung IHRER Tiefe — r184s `PointShadowNode`
    // vergleicht die perspektivische Tiefe (`viewZToPerspectiveDepth`, gelesen am Vendor 03.11.), an der Fern-Ebene
    // d' = Nah / (Fern · Tiefe der Box); die Kaskade ist orthographisch, d' = 1 / Tiefe. Dort hält er `tiefeTexel` Texel.
    _schattenBias(licht, texel, tiefe) {
        const K = AnazhRealm.SCHATTEN_KASKADE;
        const sh = licht && licht.shadow;
        if (!sh || !(texel > 0) || !(tiefe > 0)) return;
        const c = sh.camera;
        const steigung = c && c.isPerspectiveCamera ? c.near / ((c.near + tiefe) * tiefe) : 1 / tiefe;
        sh.normalBias = this._schattenNormalBias(texel);
        sh.bias = -K.tiefeTexel * texel * steigung;
    }

    // Alle Schatten-Maps im nächsten Render neu — die EINE Markierung (Werkzeuge vor einer Aufnahme): je Licht am
    // echten Leser, und jede Kaskade legt ihre Box frisch aus dem Blick, der jetzt gilt (A9-n2: der Halt des Takts und die
    // Größen-Hysterese trugen die Box des Boots in den Schuss — Erst- und Zweit-Boot zeichneten verschiedene Karten).
    _schattenAlleNeu() {
        const csm = this.state.csmNode;
        const dl = this.state.directionalLight;
        const lichter = csm && csm.lights && csm.lights.length ? csm.lights : dl ? [dl] : [];
        for (const l of lichter)
            if (l.shadow) {
                l.shadow.needsUpdate = true;
                l.shadow.__nurBewegt = false; // die Karte des Stehenden zieht mit (`_kaskadeZeichne`)
                l.shadow.__vollGrund = "alle";
            }
        if (csm && csm._anazhFit) csm._anazhFit.length = 0;
        // der Wurf des Feuers zeichnet im nächsten Bild an der Lage, die dann gilt (`_lichtWurfTakt`)
        if (this._lichtWurfK) this._lichtWurfK.neu = true;
    }

    // ═══ DER RÜCKSTRAHL DES BODENS (schatten.K4) ═══
    // Am Tag trug nur der Himmel die Umgebung, ihre untere Hälfte der Boden der Atmosphäre: eine weiße Wand im Eigenschatten
    // neben besonnter Wiese zeigte dieselbe Luma wie vor einer schwarzen Platte (Radeon 5fba36ea: 0,1636 gegen 0,1636). Der
    // Boden strahlt zurück, was er empfängt — Sonne × cos × Albedo, Himmel × Albedo — und genau das hat der Szenen-Pass
    // gezeichnet: die STRAHLDICHTE DES GEZEICHNETEN BODENS um das Auge (`umkreisM`, unter dem Auge um `unterAugeM`, die
    // Fläche waagrecht bis `normalY`, aus der Tiefe), gemittelt über das Bild, ist die untere Hemisphäre der EINEN Umgebung
    // (Frostbite/UE: das Himmels-Licht mit der Farbe der unteren Hemisphäre aus dem Boden).
    // DAS MITTEL, NIE EINE STICHPROBE (w21-laub-unten, Befund des Schöpfers 07.11.: die Unterseite des Baumlaubs flackert beim
    // Gehen, beim seitwärts Gehen wechseln die Grüntöne der Blatt-Unterseiten): bis hier las der Pass ein Raster von 12² Pixeln,
    // fest am Schirm, neu bei jedem Schritt des Auges über `SPIEGEL.ruheM` (1 cm) — die Stichprobe wanderte über die ruhende
    // Welt, und ihr Mittel sprang mit ihr. Jede abwärts gewandte Normale liest den Halbraum ganz ((1 − n.y)/2 = 1 an der
    // Unterseite der Krone, deren Normale abwärts zeigt): sie trug jeden Sprung, die Oberseite keinen. Jetzt tastet der Pass das
    // Bild in `kacheln` Kacheln zu je `dichte`² Proben ab (36 864 statt 144), jede Kachel schreibt das Mittel ihres Bodens und die
    // Zahl seiner Proben, die Lesung wiegt die Kacheln nach dieser Zahl: das Mittel des gezeichneten Bodens, eine stetige Größe des
    // Blicks. Gemessen (swiftshader kienspan, Ankunft, dieselbe Pose, 8 Schritte zu 1,5 cm seitwärts, je Schritt die Aufnahme samt
    // Messung; die Linse diag-kamera-laub `--teile unten`, K7): der gelesene Boden +15,4 % → ±0,08 %, der Ton der Unterseite
    // +1,03 % → ±0,05 % — ohne Sonnen-Flecken; im Wald unter der Sonne ist der Boden ein Teppich aus Licht und Schatten.
    // DIE FLÄCHE, NIE DIE KANTE (w21-laub-unten, Nacharbeit; gate:tag-achse:echt, GTX, Zug e663a6ce: SPRUNG wiese 0,274 → 0,276
    // 0,11 EV, die Kurve der Wiese dort 1,3 EV unter main): die Normale aus der Tiefe ist an einem Sprung der Tiefe Zufall — an der
    // Wiese nannte das Gesetz die Kanten der Halme Boden, swiftshader kienspan mittags 15 874 Kanten- gegen 249 Flächen-Pixel (Luma
    // 0,46 gegen 0,34): ihr Licht hängt an der Sonne über die Seite des Halms und am Blick, nie am Boden, und das Raster von 12² las
    // davon zufällig wenige. Boden ist nur, wo der Schritt zum Nachbarn vorwärts und rückwärts derselbe ist (`ebenRel`). Gemessen
    // (dieselbe Welt, kienspan): die Wiese misst 39 Proben statt ~2 700, ihr Boden steigt am Morgen je 0,002 Uhr stetig um 12–13 %
    // mit dem Licht und liegt dort am Boden der Atmosphäre (Luma 0,023 gegen 0,024); die Ankunft, 8 × 1,5 cm seitwärts: Boden
    // −0,16 … +0,04 %, Ton der Unterseite −0,05 … +0,03 %.
    // Ein Ziel (Kacheln + 1) × Zeilen: die Kacheln, dazu je Zeile ein Texel mit dem Boden der Atmosphäre (die PMREM-Umgebung
    // nach unten in der Stufe der Bestrahlung × das Licht jetzt). ZWEI ZAHLEN, KEINE KARTE: die Lesung kommt
    // zurück (`_rueckstrahlZeichne`) und trägt `boden` (gefolgt mit `folge` je Messung — ohne Boden im Bild hält er) und
    // `atmo` als geteilte Uniforms — bis 03.11. las jeder beleuchtete Stoff das Ziel als eigene Sampler-Einheit, und der
    // Fern-Ring trug 17 > 16 (gate:webgl-probe W6: der Rückfall linkt ihn nie). Der Stoff ersetzt den Boden der Atmosphäre
    // (`_rueckstrahlHalbraum`: + (Boden − Atmosphäre) · (1 − n.y)/2, die Bestrahlung einer geneigten Fläche aus dem Halbraum).
    // Ein Boden aus Albedo 0 trägt nichts zurück. Der Pass läuft nach dem Bild (wie der Spiegel): EIN Dreieck über das Ziel.
    // DIE SICHT DES BILDES (laub-messer, der Lichtmesser der Kamera): hinter der Spalte der Atmosphäre trägt dasselbe Ziel die
    // Kacheln der unteren Bildhälfte ein zweites Mal — je Kachel den Sonnen-Schatten, den das Bild an ihren Proben zeichnet, und
    // ihre Zahl (`_rueckstrahlPass`, der zweite Block). DIE PUNKTE DES MESSERS (sonnenbahn 2, abend-brand): ein dritter Block trägt
    // je Kachel des GANZEN Bilds EINEN Punkt des Bilds (die mittlere Probe der Kachel, gegen das Auge der Messung; der Himmel 0) —
    // dort liest der Lichtmesser den Pool (`_poolAmBild`), über den ganzen Schirm wie das Histogramm der Profis. Das Ziel misst (3 · Kacheln + 1) × Zeilen; die Lesung trägt `sicht` (das
    // Flächen-Mittel, ohne Lesung 1), `sichtRichtung` (die Richtung des Lichts, unter der sie maß; 0 vor der ersten) und `punkte`.
    _rueckstrahlLeser() {
        const st = this.state;
        if (st.rueckstrahlLeser) return st.rueckstrahlLeser;
        const T = THREE.TSL;
        const [kx, ky] = AnazhRealm.RUECKSTRAHL.kacheln;
        const rt = new THREE.RenderTarget(3 * kx + 1, ky, { type: THREE.HalfFloatType, depthBuffer: false });
        rt.name = rt.texture.name = "rueckstrahl:boden";
        rt.texture.minFilter = rt.texture.magFilter = THREE.NearestFilter;
        rt.texture.generateMipmaps = false;
        const U = this._uniformHeimatTeilen({
            an: T.uniform(0),
            boden: T.uniform(new THREE.Vector3()),
            atmo: T.uniform(new THREE.Vector3()),
        });
        st.rueckstrahlLeser = Object.assign(
            {
                rt,
                lesung: null,
                lesungLicht: -1,
                nr: 0,
                sichtNr: 0,
                gelesen: false,
                licht: 0,
                sicht: 1,
                sichtRichtung: new THREE.Vector3(),
                sichtZeit: -Infinity,
                punkte: null,
                punkteNr: 0,
            },
            U
        );
        // die Strahldichte, die die untere Hemisphäre ändert — EIN Knoten für jeden Leser
        st.rueckstrahlLeser.unten = U.boden.sub(U.atmo).mul(U.an);
        return st.rueckstrahlLeser;
    }

    // DER FADEN DES RÜCKSTRAHL-LESERS (`STAMM_FAEDEN._rueckstrahlLeser`, same.preis S1; Folge 4.12. 22:16: auge 10 gab dem Satz
    // das Feld `sichtZeit`, und die Meister-Welt lud ganz neu — „geänderte Bauer ohne Faden: _rueckstrahlLeser“): der Satz
    // entsteht nach dem Gesetz von jetzt, was er misst (Licht, Sicht, Punkte, Nummern) wandert mit — Erlang `code_change`: das
    // Gesetz ist das neue, der Zustand wandert. Seine KNOTEN (an, boden, atmo, unten) hält jeder Stoff, der sie beim Bau las
    // (`_rueckstrahlHalbraum`: die Umgebung der Stoffe, das Licht der Welt) — sie bleiben dieselben, solange das neue Gesetz sie
    // in derselben Gestalt baut (`_knotenGestalt`); baut es eine andere, bricht der Faden laut, der alte Satz steht wieder und
    // der Tausch fällt (die Seite lädt neu) — nie ein Stoff mit dem alten Knoten unter dem neuen Gesetz. Das Ziel der Lesung
    // entsteht neu, das alte fällt, wenn die Lesung in seinem Flug zurück ist (sie gehört dem alten Satz). → 1, ohne Satz 0
    _rueckstrahlFaden() {
        const st = this.state;
        const alt = st.rueckstrahlLeser;
        if (!alt) return 0;
        st.rueckstrahlLeser = null;
        let neu;
        try {
            neu = this._rueckstrahlLeser();
        } finally {
            if (!neu) st.rueckstrahlLeser = alt;
        }
        const knoten = (L) => Object.fromEntries(Object.entries(L).filter(([, v]) => !!v && v.isNode === true));
        const [ka, kn] = [knoten(alt), knoten(neu)];
        const [ga, gn] = [this._knotenGestalt(ka), this._knotenGestalt(kn)];
        if (ga !== gn) {
            neu.rt.dispose();
            st.rueckstrahlLeser = alt;
            throw new Error(
                `RÜCKSTRAHL-FADEN: das neue Gesetz baut die Knoten des Lesers in anderer Gestalt — die Stoffe halten die alten (${ga.slice(0, 160)} → ${gn.slice(0, 160)})`
            );
        }
        for (const k of Object.keys(neu)) {
            if (k === "rt" || k === "lesung" || k === "lesungLicht") continue;
            if (k in ka) neu[k] = ka[k];
            else if (Object.prototype.hasOwnProperty.call(alt, k)) neu[k] = alt[k];
        }
        Promise.resolve(alt.lesung).finally(() => alt.rt.dispose());
        return 1;
    }

    // DIE GESTALT EINES SATZES VON KNOTEN (der Faden des Rückstrahls): je Knoten seine Art, seine Zahlen (Operator, Glieder,
    // Konstanten) und seine Kinder bis in die Blätter; ein Knoten des Satzes steht unter ihnen mit seinem Namen, eine Uniform mit
    // der Art ihres Werts — nie ihr Wert (den trägt der Zustand). Zwei Gesetze, die dieselbe Gestalt bauen, geben dieselbe Zeile.
    _knotenGestalt(satz) {
        const name = new Map(Object.entries(satz).map(([k, v]) => [v, k]));
        const ohne = new Set(["id", "version", "_cacheKey", "_cacheKeyVersion", "_uuid", "stackTrace", "value"]);
        const zahl = (v) => v === null || ["string", "number", "boolean"].includes(typeof v);
        const g = (n, wurzel) => {
            if (!wurzel && name.has(n)) return "@" + name.get(n);
            const z = Object.entries(n).filter(([k, v]) => !ohne.has(k) && zahl(v));
            const wert = n.isUniformNode
                ? typeof n.value === "number"
                    ? "zahl"
                    : n.value && n.value.constructor.name
                : JSON.stringify(n.value);
            const kinder = [...n.getChildren()].map((c) => g(c, false));
            return `${n.constructor.name}{${z.map(([k, v]) => k + "=" + v).join(",")},wert=${wert}}(${kinder.join(",")})`;
        };
        return Object.keys(satz)
            .sort()
            .map((k) => k + ":" + g(satz[k], true))
            .join(" ");
    }

    // DIE UNTERE HEMISPHÄRE DER BESTRAHLUNG (rgb, TSL) — das EINE Gesetz für die Umgebung der Stoffe (`_spiegelUmgebung`) und das
    // Licht der Welt (`_weltLicht`: Feld, Panorama, Spiegel, Wasser): der Himmel der Normale `n` plus der gezeichnete Boden
    // anstelle des Bodens der Atmosphäre, gewichtet mit dem Anteil des Halbraums unter dem Horizont, den die Fläche sieht.
    _rueckstrahlHalbraum(himmel, n) {
        const T = THREE.TSL;
        const unten = this._rueckstrahlLeser().unten;
        return T.max(himmel.add(unten.mul(T.float(1).sub(n.y).mul(0.5))), T.vec3(0));
    }

    // DIE KASKADEN, DEREN SCHATTEN DAS BILD ZEICHNET — für den zweiten Block des Passes (die Sicht des Bildes), gefragt nur, wo
    // der Renderer Schatten zeichnet (`_rueckstrahlPass`): `false`, solange die Kaskaden nicht geboren sind (`_kaskadenGeburt`:
    // der erste beleuchtete Stoff legt Lichter, Schatten-Knoten und Karten an — der Pass entsteht mit ihnen); sonst der Knoten
    // der Kaskaden. Schatten ohne Kaskaden-Knoten (das Vendor-Symbol fehlt) oder ohne ihren weichen Übergang brechen laut: der
    // Block stellt GENAU die Wahl der Kaskade nach, die `CSMShadowNode._setupFade` trifft.
    _bildSichtKaskaden() {
        const csm = this.state.csmNode;
        if (!csm || csm.fade !== true || !Array.isArray(csm.lights) || !Array.isArray(csm._shadowNodes))
            throw new Error(
                "die Sicht des Bildes: die Kaskaden des Richtlichts fehlen (CSMShadowNode mit `fade`, Vendor-Drift)"
            );
        const n = csm.cascades;
        if (csm.lights.length !== n || csm._shadowNodes.length !== n) return false;
        for (let i = 0; i < n; i++) {
            const sn = csm._shadowNodes[i];
            if (!sn || !sn.shadowMap || !sn.shadowMap.depthTexture || !csm.lights[i].shadow.filterNode) return false;
        }
        return csm;
    }

    _rueckstrahlPass() {
        const st = this.state;
        if (st.rueckstrahlPass) return st.rueckstrahlPass;
        // ZEICHNET DER RENDERER SCHATTEN? Wo nicht (Holz kienspan: r184 baut keine Kaskade, kein Stoff trägt einen Sonnen-Schatten),
        // entsteht der zweite Block nie und die Sicht ist 1 (`_bildSichtMisst`); wo ja, entsteht der Pass erst mit den Kaskaden
        const wirft = !!(st.renderer && st.renderer.shadowMap && st.renderer.shadowMap.enabled === true);
        const csm = wirft && this._bildSichtKaskaden();
        if (wirft && !csm) return null;
        const T = THREE.TSL;
        const { Fn, Loop, If, float, vec2, vec3, vec4, ivec2, uniform, select, abs, normalize, cross, dot } = T;
        const R = AnazhRealm.RUECKSTRAHL;
        const [KX, KY] = R.kacheln;
        const KYS = KY >> 1; // die Kachel-Zeilen der unteren Bildhälfte
        const tiefe = T.texture(st.scenePass.getTextureNode("depth").value);
        const farbe = T.texture(st.scenePass.getTextureNode().value);
        const webgpuRaum = st.renderer.coordinateSystem === THREE.WebGPUCoordinateSystem;
        const U = this._uniformHeimatTeilen({
            invVP: uniform(new THREE.Matrix4()),
            auge: uniform(new THREE.Vector3()),
            vor: uniform(new THREE.Vector3()),
            weissBoden: uniform(0),
        });
        // der Boden der Atmosphäre: dieselbe PMREM-Stufe und dasselbe Licht wie der Himmel jedes Stoffs (`_spiegelUmgebung`)
        const atmoBoden = __weltLicht.himmelDerStoffe(
            st._skyEnvRT.texture,
            this._atmoLutBau().U,
            vec3(0, -1, 0),
            float(1)
        );
        const mat = new THREE.MeshBasicNodeMaterial();
        mat.name = "rueckstrahl:boden";
        mat.fog = false;
        mat.depthTest = false;
        mat.depthWrite = false;
        // die Wahl der Kaskade wie `CSMShadowNode._setupFade`: die lineare Tiefe der Ansicht zwischen `camera.near` und der
        // Schatten-Reichweite, die Brüche der Kaskaden (`_cascades`) — dieselben Größen, die der Knoten der Kaskaden jedem Stoff reicht
        const nah = csm && T.reference("camera.near", "float", csm).setGroup(T.renderGroup);
        const kask = csm && T.reference("_cascades", "vec2", csm).setGroup(T.renderGroup);
        const fern =
            csm &&
            uniform("float")
                .setGroup(T.renderGroup)
                .onRenderUpdate(() => Math.min(csm.maxFar, csm.camera.far));
        mat.fragmentNode = Fn((builder) => {
            const summe = vec3(0).toVar();
            const n = float(0).toVar();
            const sicht = float(0).toVar();
            const sichtN = float(0).toVar();
            // vor jedem Zweig geboren (Lehre 26: ein Knoten steht, wo er zuerst gebaut wird — beide Blöcke lesen die Größe)
            const gr = vec2(tiefe.size()).toVar();
            const welt = (px) => {
                const d = tiefe.load(px).r;
                const uv = vec2(px).add(0.5).div(gr);
                const w4 = U.invVP.mul(
                    vec4(uv.x.mul(2).sub(1), float(1).sub(uv.y).mul(2).sub(1), webgpuRaum ? d : d.mul(2).sub(1), 1)
                );
                return vec4(w4.xyz.div(w4.w), d);
            };
            // DIE KACHEL dieses Pixels des Ziels: ihre `dichte`² Proben liegen im Gitter von (KX · dichte) × (KY · dichte) über dem
            // ganzen Bild; die Spalte KX trägt den Boden der Atmosphäre
            const kachel = T.floor(T.screenCoordinate.xy).toVar();
            const imBild = kachel.x.lessThan(KX);
            If(imBild, () => {
                Loop(R.dichte, R.dichte, ({ i, j }) => {
                    // die Probe und ihre vier Nachbarn liegen im Bild (1 … Breite − 2)
                    const px = ivec2(
                        kachel
                            .mul(R.dichte)
                            .add(vec2(float(i), float(j)))
                            .add(0.5)
                            .div(vec2(KX * R.dichte, KY * R.dichte))
                            .mul(gr.sub(3))
                            .add(1)
                    );
                    const p = welt(px).toVar();
                    If(p.w.lessThan(0.99999), () => {
                        const ax = welt(px.add(ivec2(1, 0))).xyz.sub(p.xyz);
                        const ay = welt(px.add(ivec2(0, 1))).xyz.sub(p.xyz);
                        const bx = p.xyz.sub(welt(px.sub(ivec2(1, 0))).xyz);
                        const by = p.xyz.sub(welt(px.sub(ivec2(0, 1))).xyz);
                        // DIE FLÄCHE, NIE DIE KANTE: der Schritt zum Nachbarn vorwärts und rückwärts ist derselbe (bis `ebenRel`),
                        // sonst liegt die Probe an einem Sprung der Tiefe — dort ist die Normale aus der Tiefe Zufall
                        const eben = (a, b) =>
                            a.sub(b).length().lessThanEqual(T.min(a.length(), b.length()).mul(R.ebenRel));
                        const nY = abs(normalize(cross(ax, ay)).y);
                        const rel = p.xyz.sub(U.auge);
                        // Boden ist nur, was unter dem offenen Himmel liegt (`_offenerHimmel`): der Boden eines Hauses ist kein
                        // Boden, den Sonne und Himmel beleuchten — aus dem Haus misst der Pass, was durch die Tür liegt, sonst hält er
                        If(
                            rel.y
                                .lessThan(-R.unterAugeM)
                                .and(rel.xz.length().lessThan(R.umkreisM))
                                .and(nY.greaterThan(R.normalY))
                                .and(eben(ax, bx))
                                .and(eben(ay, by))
                                .and(this._offenerHimmel(T, p.xyz).greaterThan(0.5)),
                            () => {
                                // das Szenen-Ziel hält L × k (`_vorBelichtung`): der Rückstrahl liest L
                                const L = farbe.load(px).rgb.div(this._vorBelichtung().kBild);
                                // DER RÜCKSTRAHL LIEST NIE EINEN SELBSTLEUCHTER (licht-eine-skala, P7): kein Boden strahlt das Licht
                                // von Sonne, Mond und Himmel heller zurück als der weiße Boden unter ihnen (`weissBoden`) — was
                                // darüber liegt, leuchtet selbst (Flamme, Glut, Lava) oder steht im Licht einer Quelle am Ort (der
                                // Kreis des Herds): beides ist nicht der Boden, den der Halbraum jeder Fläche der Welt zurückgibt
                                If(T.luminance(L).lessThanEqual(U.weissBoden), () => {
                                    summe.addAssign(L);
                                    n.addAssign(1);
                                });
                            }
                        );
                    });
                });
            });
            // DIE SICHT DES BILDES (laub-messer, M2 · M6): die Spalten hinter der Atmosphäre tragen die Kacheln der unteren
            // Bildhälfte ein zweites Mal — dieselben `dichte`² Proben je Kachel (32 × 9 × 8² = 18 432), je Probe der Welt-Punkt aus
            // der Tiefe und die Frage an DIESELBE Schatten-Funktion, die jeder Stoff des Bilds liest: je Kaskade r184
            // `setupShadowCoord` + `setupShadowFilter` mit ihrem Filter (`shadow.filterNode` = `_schattenFilter`), ihrer Karte,
            // ihrer Matrix, ihrem Bias längs der Normale der Fläche (aus der Tiefe, dem Auge zugewandt), gewählt und überblendet
            // wie `_setupFade`; darüber die Sonnen-Sicht jenseits der Kaskaden (`_sonnenSicht`: Horizont × Wolke — derselbe Knoten,
            // den die Kaskaden jedem Empfänger reichen). Der Himmel (Tiefe am fernen Ende) zählt nicht. Der Empfänger des Messers
            // bleibt die waagrechte Karte (M1): die Lesung ist die SICHT 0 … 1, die Neigung trägt `_waagrechtIrradianz` (sin h☉).
            if (csm) {
                const imSicht = kachel.x
                    .greaterThan(KX)
                    .and(kachel.x.lessThanEqual(2 * KX))
                    .and(kachel.y.lessThan(KYS));
                const letzte = csm.cascades - 1;
                If(imSicht, () => {
                    const k = kachel.sub(vec2(KX + 1, -KYS)).toVar();
                    Loop(R.dichte, R.dichte, ({ i, j }) => {
                        const px = ivec2(
                            k
                                .mul(R.dichte)
                                .add(vec2(float(i), float(j)))
                                .add(0.5)
                                .div(vec2(KX * R.dichte, KY * R.dichte))
                                .mul(gr.sub(3))
                                .add(1)
                        );
                        const p = welt(px).toVar();
                        If(p.w.lessThan(0.99999), () => {
                            const ax = welt(px.add(ivec2(1, 0))).xyz.sub(p.xyz);
                            const ay = welt(px.add(ivec2(0, 1))).xyz.sub(p.xyz);
                            const rel = p.xyz.sub(U.auge).toVar();
                            const n0 = normalize(cross(ax, ay)).toVar();
                            const N = n0.mul(select(dot(n0, rel).greaterThan(0), float(-1), float(1))).toVar();
                            const lin = dot(rel, U.vor).sub(nah).div(fern.sub(nah)).toVar();
                            const wert = float(1).toVar();
                            for (let c = 0; c <= letzte; c++) {
                                const lw = csm.lights[c];
                                const sn = csm._shadowNodes[c];
                                const sh = lw.shadow;
                                const band = kask.element(c);
                                const mitte = band.x.add(band.y).div(2);
                                const kante = select(lin.lessThan(mitte), band.x, band.y);
                                const rand = float(0.25).mul(kante.mul(kante)).toVar();
                                const x0 = band.x.sub(rand.div(2)).toVar();
                                const y0 = (c === letzte ? band.y : band.y.add(rand.div(2))).toVar();
                                If(lin.greaterThanEqual(x0).and(lin.lessThanEqual(y0)), () => {
                                    let anteil = T.min(lin.sub(x0), y0.sub(lin)).div(rand).clamp(0, 1);
                                    if (c === 0) anteil = select(lin.greaterThan(mitte), anteil, float(1));
                                    const nb = T.reference("normalBias", "float", sh).setGroup(T.renderGroup);
                                    const pos = T.lightShadowMatrix(lw).mul(vec4(p.xyz.add(N.mul(nb)), 1));
                                    const s = sn.setupShadowFilter(builder, {
                                        filterFn: sh.filterNode,
                                        shadowTexture: sn.shadowMap.texture,
                                        depthTexture: sn.shadowMap.depthTexture,
                                        shadowCoord: sn.setupShadowCoord(builder, pos),
                                        shadow: sh,
                                        depthLayer: sn.depthLayer,
                                    });
                                    wert.subAssign(float(1).sub(s).mul(anteil));
                                });
                            }
                            sicht.addAssign(wert.mul(this._sonnenSicht(p.xyz)));
                            sichtN.addAssign(1);
                        });
                    });
                });
            }
            // DIE PUNKTE DES MESSERS (der dritte Block, auch ohne Schatten — Holz kienspan): je Kachel des GANZEN Bilds die
            // mittlere ihrer Proben, im Gitter der Proben wie der Block der Sicht — der Welt-Punkt gegen das Auge der Messung (der
            // Halb-Float trägt die Nähe fein: 1 cm in 16 m), w 1; der Himmel trägt w 0. Der Lichtmesser liest dort den Pool
            // (`_poolAmBild`). Das ganze Bild, nicht seine untere Hälfte: der Messer der Profis liest den ganzen Schirm (Unreal, das
            // Histogramm der Auto-Belichtung), ein Himmel und ein Boden ohne Pool zählen mit dem Licht des Himmels allein
            const punkt = vec4(0).toVar();
            If(kachel.x.greaterThan(2 * KX), () => {
                const k = kachel.sub(vec2(2 * KX + 1, 0)).toVar();
                const px = ivec2(
                    k
                        .mul(R.dichte)
                        .add(vec2(R.dichte >> 1, R.dichte >> 1))
                        .add(0.5)
                        .div(vec2(KX * R.dichte, KY * R.dichte))
                        .mul(gr.sub(3))
                        .add(1)
                );
                const p = welt(px).toVar();
                If(p.w.lessThan(0.99999), () => punkt.assign(vec4(p.xyz.sub(U.auge), 1)));
            });
            // je Kachel das Mittel ihres Bodens und die Zahl seiner Proben (die Lesung wiegt die Kacheln nach ihr; eine Kachel
            // ohne Boden trägt 0) — das Mittel, nie die Summe: 64 Proben einer hellen Sonne sprengten den Halb-Float. Die Kachel
            // der Sicht trägt ihr Mittel und die Zahl ihrer Proben ebenso (r, g); die Spalte dazwischen den Boden der Atmosphäre
            return select(
                imBild,
                vec4(summe.div(n.max(1)), n),
                select(
                    kachel.x.greaterThan(2 * KX),
                    punkt,
                    select(kachel.x.greaterThan(KX), vec4(sicht.div(sichtN.max(1)), sichtN, 0, 1), vec4(atmoBoden, 1))
                )
            );
        })();
        const pp = st.postProcessing;
        const Quad = pp && pp._quadMesh && pp._quadMesh.constructor;
        if (typeof Quad !== "function") throw new Error("RÜCKSTRAHL: Quad der Post-Kette fehlt (Vendor-Drift)");
        const quad = new Quad(mat);
        quad.name = "rueckstrahl:boden";
        // `sicht`: der Pass trägt den Block der Sicht; `nachAb`: der Schatten-Frame einer Regung der Welt, nach der die
        // Kaskaden noch zeichnen (`_rueckstrahlWach`)
        st.rueckstrahlPass = {
            quad,
            mat,
            U,
            vp: new THREE.Matrix4(),
            laeufe: 0,
            sig: null,
            sprung: false,
            sicht: !!csm,
            nachAb: null,
            lichtDir: new THREE.Vector3(),
        };
        return st.rueckstrahlPass;
    }

    // DIE SICHT DES BILDES FÜR DEN LICHTMESSER (laub-messer; Leser: `_waagrechtIrradianz`, die Belichtung): der Anteil der Sonne,
    // den der Schatten des Bildes der unteren Bildhälfte lässt — das Flächen-Mittel der letzten Lesung (`_rueckstrahlZeichne`).
    // EINE Quelle: der Messer führt keine eigene Gestalt der Welt mehr (bis hier Ellipsen im Rahmen der Karten mit fester Dichte,
    // die Ebene unter dem Auge, das 32-m-Gitter des Grats — die Klasse, an der die Belichtung dem Bild beim Sonnenaufgang um
    // 0,12–0,16 EV je 0,002 der Uhr davonlief, Tag-Achse Wiese, Radeon). Ohne Lesung gilt die letzte; ganz ohne (das erste Bild
    // der Welt, der Null-Renderer, kein Wurf des Lichts — `_lichtWirft`, Holz kienspan —, kein Szenen-Pass, ein Bruch des Passes
    // oder der Post-Kette, der sich beim EINEN Melder nennt) ist sie 1: das Bild zeichnet dort keinen Schatten oder niemand maß.
    _bildSonnenSicht() {
        const L = this.state.rueckstrahlLeser;
        return L && this._bildSichtMisst() ? L.sicht : 1;
    }

    // MISST DER PASS DIE SICHT? Das Licht wirft (`_lichtWirft`) und der Pass läuft (Szenen-Pass, Post-Kette, kein Bruch)
    _bildSichtMisst() {
        const st = this.state;
        return !!st.scenePass && !st.rueckstrahlBruch && st.postProcessingFailed !== true && this._lichtWirft();
    }

    // STEHT DIE SICHT DES LICHTS, DAS JETZT GILT? Nach einem Sprung der Uhr (der Uhr-Schreiber, das Laden, die Ankunft) zeichnet
    // erst das nächste Bild die Schatten der neuen Stunde, seine Lesung kommt ein bis zwei Bilder später — bis dahin trägt die
    // Belichtung die Sicht der Stunde davor. Leser: die Belichtung der Ankunft (`_belichtungSteht`, der Ladeschirm weicht erst
    // nach der Lesung) und die Tag-Achse (ASYNC: die Bilder vom Uhr-Wort bis zur Lesung).
    // DIE SICHT GILT DER RICHTUNG DES LICHTS, nie dem Zähler der Himmels-Sprünge (`licht`, das Maß des Bodens: seine Farbe ist
    // Sonne × Albedo): sie ist Geometrie — sie steht, wenn das Licht, unter dem sie maß, höchstens `HORIZONT_KARTE.lichtRad`
    // neben dem Licht von jetzt steht. Unter dem Ladeschirm springt der Himmel an JEDEM Lade-Bild (`tickDayNight`: zwischen zwei
    // Lade-Bildern liegt über eine Sekunde Spielzeit) — am Zähler verfiel jede Lesung im Flug, das Licht des Orts stand nie und
    // die Welt hing (Radeon, 1920 × 1080, Umstellen an die Mess-Wiese: „das Licht des Orts wird gemessen“ nach 3 815 Takten;
    // Genesis in der Welt des Tors 4 070 Sprünge in 89 Bildern).
    // DIE LESUNG GILT DEM LICHT, FÜR DAS SIE MASS (auge 10, same.preis S1): ihre Richtung und ihre Welt-Uhr (`sichtZeit`). Die
    // Sonne geht am Gang der Uhr höchstens 2π je Tag (`sonnenRichtung`: cos δ · Stundenwinkel) — die Lesung steht, wenn ihr
    // Licht höchstens `lichtRad` plus diesem Gang seit ihrer Messung neben dem Licht von jetzt steht. Ein Schreiber der Stunde
    // (Spieler, Laden) dreht die Sonne ohne Welt-Uhr, ein Sprung der Welt-Uhr (`WELT_UHR_SPRUNG_S`) zählt nie als Gang: beide
    // warten auf die Lesung ihres Lichts. Bis hier lief die Bedingung ihrem Ziel hinterher: zwischen zwei Lade-Bildern
    // (`LADE_BILD_MS` 500 ms, die Takte zu 60 Hz) geht die Uhr 0,5 s, die Sonne 0,05° · cos δ — genau `lichtRad`; die Lesung
    // kommt ein bis zwei Bilder nach ihrer Messung, das Licht stand nur, wenn die Stufe der Sonne (`_sonnenWinkel`) zufällig
    // hielt (node am echten Code, δ 0°, Takte 16–25 ms: Median 357 Lade-Bilder = 182 s, Meister-Welt 4.12.: 13–30 s allein
    // auf „das Licht des Orts wird gemessen“). Die Profis stellen die Belichtung beim Schnitt auf ihr Ziel, statt ihr
    // nachzulaufen (Unity Auto Exposure „Fixed“; Unreal Speed Up 3 EV/s, Speed Down 1 EV/s): der Gang einer Lesung von 1 s
    // (0,1°) ändert die Sicht des Bildes um keine Hundertstel EV.
    _bildSichtSteht() {
        if (!this._bildSichtMisst()) return true;
        const st = this.state;
        const L = st.rueckstrahlLeser;
        if (!L) return false;
        const dl = st.directionalLight;
        const l = this._bildSichtLicht || (this._bildSichtLicht = new THREE.Vector3());
        l.copy(dl.position);
        if (dl.target) l.sub(dl.target.position);
        const gangS = st.spielZeit - L.sichtZeit;
        const gang =
            gangS >= 0 && gangS < AnazhRealm.WELT_UHR_SPRUNG_S ? (2 * Math.PI * gangS) / this._kalender().tagS : 0;
        return (
            l.lengthSq() > 0 &&
            L.sichtRichtung.dot(l.normalize()) >= Math.cos(Math.min(Math.PI, AnazhRealm.HORIZONT_KARTE.lichtRad + gang))
        );
    }

    // NACH DEM BILD (`_loopRender`, auf der Post-Kette, neben dem Spiegel): der Pass misst den Boden dieses Bilds in seiner
    // Ansicht, die Lesung kommt zurück und trägt die Uniforms — EINE unterwegs, bis sie da ist misst er nicht neu. `an` steht
    // erst, wenn ein Boden gelesen ist. Ohne Szenen-Pass oder ohne Umgebung misst niemand (`an` 0): dann trägt kein Stoff
    // einen gezeichneten Boden — ein Bruch des Passes oder der Lesung meldet sich beim EINEN Melder und lässt `an` auf 0.
    _rueckstrahlZeichne() {
        const st = this.state;
        const L = this._rueckstrahlLeser();
        L.an.value = this._rueckstrahlAn(L);
        if (!st.scenePass || !st._skyEnvRT || st.rueckstrahlBruch) return;
        try {
            const P = this._rueckstrahlPass();
            if (!P) return; // die Kaskaden sind noch nicht geboren (`_bildSichtKaskaden`): der Pass entsteht mit ihnen
            const cam = st.camera;
            // ein Sprung wartet auf die nächste Messung, solange eine Lesung unterwegs ist
            P.sprung = P.sprung || P.laeufe === 0 || !!(st._traaR && st._traaR.sprung);
            // IM STAND MISST ER NICHT NEU: der Boden um ein ruhendes Auge unter demselben Licht ist derselbe — ein Messen je Bild
            // folgte nur dem Wechsel der Auflösung und dem Raster (die ruhende Welt änderte 0,27 der Pixel, gate:ziel-zensus)
            // EINE LESUNG JE LICHT (sonnenbahn): die Lesung unterwegs hält die nächste Messung nur, solange sie dem Licht gilt, das
            // jetzt steht (`L.licht`) — springt der Himmel (`_rueckstrahlSprung`), misst der Pass das neue Licht im nächsten Bild, und
            // die alte Lesung verfällt im Flug (ihr Boden zählt nicht, ihre Sicht trägt die Richtung IHRER Messung und nie über eine
            // jüngere). Bis hier wartete das neue Licht hinter ihr: das erste Uhr-Wort nach dem Sprung der Bühne las nach 4 Bildern
            // statt 3 (GTX 1050, Mess-Wiese, Mitternacht: die Lesung des Mittags aus Bild 432 unterwegs, das neue Licht gemessen erst
            // in Bild 434 — gate:tag-achse:echt ASYNC wiese, d6a9f057).
            if ((L.lesung && L.lesungLicht === L.licht) || !this._rueckstrahlWach(P, P.sprung)) return;
            P.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
            P.U.invVP.value.copy(P.vp).invert();
            P.U.auge.value.setFromMatrixPosition(cam.matrixWorld);
            cam.getWorldDirection(P.U.vor.value);
            P.U.weissBoden.value = this._rueckstrahlWeiss();
            const rend = st.renderer;
            if (typeof rend.readRenderTargetPixelsAsync !== "function")
                throw new Error("der Renderer liest kein Ziel zurück (readRenderTargetPixelsAsync fehlt, Vendor)");
            const vor = rend.getRenderTarget();
            rend.setRenderTarget(L.rt);
            const ganz = this._einmalRender(P.quad, () => P.quad.render(rend));
            rend.setRenderTarget(vor);
            if (!ganz) return; // die Pipeline im Vorbau (`_einmalRender`): keine Lesung eines leeren Ziels
            // springt das Auge, gilt der neue Boden sofort (der erste Lauf, ein Sprung der Zeit-Auflösung), sonst folgt er
            const folge = P.sprung ? 1 : AnazhRealm.RUECKSTRAHL.folge;
            P.sprung = false;
            P.laeufe++;
            const licht = L.licht; // das Licht dieser Messung: springt der Himmel, bis sie zurück ist, verfällt sie
            const [KX, KY] = AnazhRealm.RUECKSTRAHL.kacheln;
            const mitSicht = P.sicht;
            // die Richtung des Lichts dieser Messung (`_rueckstrahlWach` stellt sie) und ihre Nummer: je Licht EINE Lesung unterwegs
            const richtung = new THREE.Vector3().copy(P.lichtDir);
            const zeit = st.spielZeit; // die Welt-Uhr ihres Lichts (`_bildSichtSteht`: der Gang der Sonne seit der Messung)
            const auge = P.U.auge.value.clone(); // das Auge dieser Messung: die Punkte des Messers stehen gegen es
            const nr = (L.nr = (L.nr || 0) + 1);
            const lesung = rend.readRenderTargetPixelsAsync(L.rt, 0, 0, 3 * KX + 1, KY).then(
                (px) => {
                    if (L.lesung === lesung) L.lesung = null;
                    const w = (i) => (px instanceof Uint16Array ? AnazhRealm._halbZuFloat(px[i]) : px[i]);
                    const zeile = __weltLicht.zeilenSchritt(px, 3 * KX + 1, KY); // die Zeilen liegen ausgerichtet (bytesPerRow)
                    // DIE PUNKTE DES MESSERS (der dritte Block): Geometrie wie die Sicht — sie gelten dem Bild ihrer Messung, ein
                    // Sprung des Himmels im Flug nimmt ihnen nichts; der Himmel (w 0) zählt nicht
                    if (nr > L.punkteNr) {
                        L.punkteNr = nr;
                        const xyz = new Float32Array(3 * KX * KY);
                        let m = 0;
                        for (let y = 0; y < KY; y++)
                            for (let x = 2 * KX + 1; x <= 3 * KX; x++) {
                                const o = y * zeile + 4 * x;
                                if (!(w(o + 3) > 0)) continue;
                                xyz[3 * m] = auge.x + w(o);
                                xyz[3 * m + 1] = auge.y + w(o + 1);
                                xyz[3 * m + 2] = auge.z + w(o + 2);
                                m++;
                            }
                        L.punkte = { xyz, n: m, kacheln: KX * KY };
                    }
                    // DIE SICHT DES BILDES: das Flächen-Mittel über die Kacheln der unteren Bildhälfte, gewogen nach der Zahl
                    // ihrer Proben; ohne eine Fläche im Bild (nur Himmel) hält die letzte Lesung. Sie gilt ohne Folge: die
                    // Kamera misst das Bild, das steht (keine Zeitkonstante — M5 ist zurückgezogen). Sie gilt der Richtung des
                    // Lichts ihrer Messung (`_bildSichtSteht`) — ein Sprung des Himmels im Flug nimmt ihr nichts, er nimmt den Boden
                    if (mitSicht && nr > (L.sichtNr || 0)) {
                        L.sichtNr = nr;
                        let ss = 0;
                        let sm = 0;
                        for (let y = 0; y < KY >> 1; y++)
                            for (let x = KX + 1; x <= 2 * KX; x++) {
                                const o = y * zeile + 4 * x;
                                const k = w(o + 1);
                                if (k > 0) {
                                    ss += w(o) * k;
                                    sm += k;
                                }
                            }
                        if (sm > 0) L.sicht = Math.min(1, Math.max(0, ss / sm));
                        L.sichtRichtung.copy(richtung);
                        L.sichtZeit = zeit;
                    }
                    if (L.licht !== licht) return;
                    L.atmo.value.set(w(4 * KX), w(4 * KX + 1), w(4 * KX + 2));
                    // DAS MITTEL DES GEZEICHNETEN BODENS: jede Kachel trägt das Mittel ihres Bodens und die Zahl seiner Proben
                    let [sr, sg, sb, sn] = [0, 0, 0, 0];
                    for (let y = 0; y < KY; y++)
                        for (let x = 0; x < KX; x++) {
                            const o = y * zeile + 4 * x;
                            const k = w(o + 3);
                            if (!(k > 0)) continue;
                            [sr, sg, sb, sn] = [sr + w(o) * k, sg + w(o + 1) * k, sb + w(o + 2) * k, sn + k];
                        }
                    if (!(sn > 0)) return; // ohne Boden im Bild hält die Lesung den alten Boden
                    const f = L.gelesen ? folge : 1;
                    const b = L.boden.value;
                    b.set(b.x + (sr / sn - b.x) * f, b.y + (sg / sn - b.y) * f, b.z + (sb / sn - b.z) * f);
                    L.gelesen = true;
                },
                (err) => {
                    st.rueckstrahlBruch = true;
                    L.an.value = 0;
                    this._stoffBruch(
                        "die Lesung des Rückstrahls (schatten.K4) — die Umgebung trägt unten den Boden der Atmosphäre, " +
                            "der Lichtmesser misst ohne den Schatten des Bildes",
                        err
                    );
                }
            );
            L.lesung = lesung;
            L.lesungLicht = licht;
        } catch (err) {
            st.rueckstrahlBruch = true;
            L.an.value = 0;
            this._stoffBruch(
                "der Rückstrahl des Bodens (schatten.K4) — die Umgebung trägt unten den Boden der Atmosphäre, " +
                    "der Lichtmesser misst ohne den Schatten des Bildes",
                err
            );
        }
    }

    // DER WEISSE BODEN DER STUNDE (P7, die Grenze des Rückstrahls): die Strahldichte einer weißen Fläche, die dem Richtlicht
    // zugewandt unter dem ganzen Himmel liegt — (E des Richtlichts senkrecht zu ihm + E des Himmels auf der Waagrechten) ÷ π,
    // aus der Lesung des Lichtmessers (`_waagrechtIrradianz`: `_belichtungE` − `_belichtungSonne` ist der Himmel). Ohne Lesung 0:
    // dann zählt der Pass keinen Boden und die Lesung hält (kein Boden im Bild).
    _rueckstrahlWeiss() {
        const dl = this.state.directionalLight;
        const [w, so] = [this._belichtungE, this._belichtungSonne];
        if (!dl || !w || !so || !this._belichtungGelesen) return 0;
        const lu = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        const richt = lu([dl.color.r, dl.color.g, dl.color.b]) * dl.intensity;
        return (richt + Math.max(0, lu(w) - lu(so))) / Math.PI;
    }

    // DER RÜCKSTRAHL DIESER SZENE (Werkzeuge vor einer Aufnahme, wie `_schattenAlleNeu`): die Lesung folgt dem Bild — EIN Bild
    // `bild` misst den Boden der Szene, die jetzt gilt, und die Lesung kommt zurück, bevor der Schuss zählt. Bis dahin trug jeder
    // Schuss den Boden des vorigen (gate:naesse:echt, Dorf: der nasse Schuss den frischen Boden, der Schuss ohne Schliere den
    // nassen — 510 Punkte innen trennten zwei Bilder derselben Nässe). Ohne Pass (Holz ohne Szenen-Pass) misst niemand.
    // DER BODEN GILT AB DEM NÄCHSTEN BILD (w10-treue, 04.11.): `an` stellt das Bild der Messung an seinem Ende — BEVOR seine Lesung
    // zurückkommt. Der erste Schuss nach dem Lesen zeichnete darum ohne den Boden, den er eben gemessen hatte, jeder weitere mit ihm:
    // zwei Aufnahmen derselben Szene wichen ab (Radeon, Wiese 960 × 540: 487 652 von 2 073 600 Bytes, die dritte gleich der zweiten;
    // GTX lod.K2#1 547 572, lod.K5#1 2 216 057 — „EINE Aufnahme je Schuss trägt hier nicht“). Nach der Lesung stellt die EINE Regel
    // `_rueckstrahlAn` den Schalter für die Bilder des Schusses. ZWEI Messbilder: das erste zeichnet OHNE Rückstrahl (der Boden der
    // Szene allein), das zweite unter dem Boden, den das erste maß — der Boden des Schusses hängt an keinem Boden davor (bis
    // w12-lod-ende trug das erste den Schalter und den Boden des vorigen Schusses: Radeon, Wiese, leer → Tanne, 9 Bytes zwischen
    // zwei Aufnahmen). Der Boden, den es misst, liegt unter den
    // Schatten-Karten DIESES Blicks: die Aufnahme legt sie vor dem ersten Messbild neu (`neubeginn`, w12-lod-ende) — bis dahin
    // trug er die Kaskaden, die der Lauf davor hielt (Radeon, Wiese: Boden 0,069 statt 0,095, Stamm und Laub der ersten Aufnahme
    // 1 786 078 Bytes neben der zweiten).
    async _rueckstrahlJetzt(bild) {
        const st = this.state;
        const L = st.rueckstrahlLeser;
        if (!L || !st.rueckstrahlPass) return;
        if (L.lesung) await L.lesung;
        L.an.value = 0;
        // DIE BELICHTUNG DES SCHUSSES (laub-messer): die Kamera misst die Sicht DIESES Bilds (`_bildSonnenSicht`, dieselbe Lesung) —
        // im Loop wendet der Takt des Tags sie vor jedem Bild an, die Bilder des Schusses zeichnet die Aufnahme ohne Takt
        // (`__loopBild`): ohne diesen Ruf trüge der Schuss die Belichtung der Sicht des Schusses davor. Der EINE Schreiber.
        // NACH JEDER LESUNG (w28-pop-treue), wie der Takt vor jedem Bild: die zweite Messung steht unter der Belichtung der Sicht der
        // ersten. Bis hier stellte erst das Ende die Belichtung — beide Böden waren unter der Belichtung des Schusses davor gemessen,
        // die Messungen der Aufwärm-Bilder unter der neuen, und der Boden folgte (`folge` 0,5) einem Gemisch: der erste Schuss nach
        // einem Wechsel der Sicht zeichnete den Boden 0,38669 statt 0,38644 (gate:pop lod.K2#1, die Treue: 16 496 Bytes; mit fester
        // Blende 0).
        for (let i = 0; i < 2; i++) {
            st.rueckstrahlPass.sprung = true;
            bild();
            if (L.lesung) await L.lesung;
            L.an.value = this._rueckstrahlAn(L);
            this._dayNightApplyBelichtung(this._tagAchse(this._sonnenRichtung().y));
        }
    }
    // DER SCHALTER DES RÜCKSTRAHLS (die EINE Regel, `_rueckstrahlZeichne` je Bild und `_rueckstrahlJetzt` nach der Lesung): an erst,
    // wenn ein Boden gelesen ist; ohne Szenen-Pass, ohne Umgebung oder nach einem Bruch nie. DIE DECKE ÜBER DEM AUGE
    // (`_augeUnterDach`, je Takt): der Rückstrahl ist das Licht des Bodens unter dem offenen Himmel — steht das Auge unter einer
    // Decke, ruht er. Bis dahin nahm der Innenraum des Dorf-Hauses den gemessenen Boden: im Regen heller als in der Sonne
    // (gate:naesse:echt Regenbild 1,065 > 1, GTX), 8 861 Regen-Punkte innen
    _rueckstrahlAn(L) {
        const st = this.state;
        if (!st.scenePass || !st._skyEnvRT || st.rueckstrahlBruch) return 0;
        return L.gelesen && !this._augeUnterDach() ? 1 : 0;
    }

    // DER SPRUNG DES LICHTS (w12-karte-licht): der gemessene Boden ist Sonne × cos × Albedo und Himmel × Albedo DES LICHTS, unter
    // dem er gemessen wurde — springt der Himmel (`_himmelSprung`: der Uhr-Schreiber, die Bühne), verfallen er und jede Lesung
    // unterwegs; bis die erste Lesung des neuen Lichts zurück ist (ganz, ohne `folge`), trägt der Boden der Atmosphäre den
    // Halbraum (`an` 0). Bis dahin trug jeder Schuss nach einem Sprung den Boden der Stunde davor: die Bühne der Linsen ruht am
    // Mittag, ihr Schuss steht in der Dämmerung — der Mittags-Boden minus die Atmosphäre der Dämmerung lag unter jeder
    // abwärts gewandten Normale, geklemmt je Kanal (`_rueckstrahlHalbraum`), und hob die Karte gegen ihre Gestalt (licht.K3#1,
    // Radeon, Dorf, Fichte aus 8 m, Uhr 0,27 · 0,05: 1,217 · 1,594 → 1,001 · 1,064, ΔC* 3,2–6,9 → 0,0–0,7).
    _rueckstrahlSprung() {
        const L = this.state.rueckstrahlLeser;
        if (!L) return;
        L.licht++;
        L.gelesen = false;
        L.an.value = 0;
        if (this.state.rueckstrahlPass) this.state.rueckstrahlPass.sprung = true;
    }

    // DIE RUHE DES RÜCKSTRAHLS: er misst neu, wenn das Auge weiter als `ruheM` wandert oder der Blick weiter als `ruheRad` dreht (die
    // Ruhe des Auges wie beim Spiegel, `AnazhRealm.SPIEGEL`), das Licht der Welt eine neue Sonde trägt (`_weltLicht().stand`) oder
    // das Auge springt (`sprung`: der erste Lauf, ein Sprung der Zeit-Auflösung — auch jede Aufnahme beginnt so).
    // DAS BILD ÄNDERT SICH AUCH AM STEHENDEN AUGE (laub-messer): die Sonne wandert — der Pass misst neu, wenn die Richtung des
    // Lichts sich um `HORIZONT_KARTE.lichtRad` dreht (0,05°: das Maß, nach dem die Horizont-Karte neu malt; am Tag des Spiels
    // zwei Messungen je Sekunde), solange das Licht wirft; und die Welt lädt nach — jede Regung der Welt und des Baus
    // (`_weltRegung`, `_bauRegung`: der Weckruf vor jedem Schreiben) weckt ihn. Bis hier maß er am stehenden Auge unter stehender
    // Uhr nie neu, während Wald und Bauten ins Bild wuchsen: Boden und Sicht blieben die des leeren Bilds (Vor-Probe, Fund).
    // Nach einer Regung zeichnen die Kaskaden die neuen Werfer erst auf ihrem Takt (`_loopShadowUpdate`, die ferne bis sechs
    // Bilder später): hat jede seitdem gezeichnet (`_shadowLast.k`), misst er EINMAL nach — an dem Ereignis, nie auf einem Takt.
    _rueckstrahlWach(P, sprung) {
        const e = this.state.camera.matrixWorld.elements;
        const K = AnazhRealm.SPIEGEL;
        const dl = this.state.directionalLight;
        const l = P.lichtDir;
        if (P.sicht && dl && this._lichtWirft()) {
            l.copy(dl.position);
            if (dl.target) l.sub(dl.target.position);
            l.normalize();
        } else l.set(0, 0, 0);
        const v = [e[12], e[13], e[14], e[8], e[9], e[10], this._weltLicht().stand, l.x, l.y, l.z];
        // … und die Horizont-Karte (`_sonnenSicht` liest sie in jedem Empfänger): ihr Gitter kommt erst nach dem ersten Weltbild
        // (`_horizontGitterTakt`), bei tiefer Sonne fällt mit ihm der Schatten des Grats ins Bild — das gemalte Gitter und ihr
        // Schalter wecken ihn (ihr Neu-Malen am Licht deckt die Richtung des Lichts oben, dasselbe Maß)
        const HK = this.state.horizontKarte;
        v.push(this._weltRegung | 0, this._bauRegung | 0, HK ? HK.gemalt | 0 : -1, HK ? +HK.U.aktiv.value : 0);
        const a = P.sig;
        const lichtRad = AnazhRealm.HORIZONT_KARTE.lichtRad;
        let wach = sprung || !a;
        for (let i = 0; !wach && i < v.length; i++) {
            const d = Math.abs(v[i] - a[i]);
            wach = i < 3 ? d > K.ruheM : i < 6 ? d > K.ruheRad : i > 6 && i < 10 ? d > lichtRad : d !== 0;
        }
        const jetzt = this._shadowFrame | 0;
        if (wach) {
            if (a && (v[10] !== a[10] || v[11] !== a[11])) P.nachAb = jetzt;
            P.sig = v;
        } else if (P.nachAb != null) {
            const k = this._shadowLast ? this._shadowLast.k : [];
            const csm = this.state.csmNode;
            const n = P.sicht && csm ? csm.cascades : 0;
            let alle = true;
            for (let i = 0; alle && i < n; i++) alle = k[i] >= P.nachAb;
            if (alle) {
                P.nachAb = null;
                wach = true;
            }
        }
        return wach;
    }

    // WIRFT DAS LICHT? Das Richtlicht trägt seinen Wurf (`castShadow`) UND der Renderer zeichnet Schatten (`shadowMap.enabled`:
    // Holz kienspan schaltet sie GANZ aus, dann baut r184 keine Kaskade — `setupShadow` — und mit ihr fällt die Sonnen-Sicht,
    // die `csm.setup` jedem Empfänger des Netzes trägt). Die EINE Frage jedes Lesers eines Sonnen-Schattens: die Takte der
    // Horizont- und der Wolken-Karte (sonst ruht ihre Sicht) und die Sicht des Bildes im Lichtmesser (`_bildSonnenSicht`). Bis
    // w20-fern-hang fragten sie nur `castShadow`: unter kienspan lagen Luft, Feld und Himmelsband im Schatten des Grats, der
    // Boden nie, und der Messer nahm dem Boden der Mess-Wiese einen Wurf, den das Bild nie zeichnete (32 von 32 Strahlen).
    _lichtWirft() {
        const dl = this.state.directionalLight;
        const rend = this.state.renderer;
        return !!(dl && dl.castShadow && rend && rend.shadowMap && rend.shadowMap.enabled === true);
    }

    // DIESELBE FRAGE BEIM BAU EINES PROGRAMMS: `an`, wenn der Renderer des Programms Schatten zeichnet (`shadowMap.enabled`, das
    // Holz legt es beim Start fest — `_configureRenderer`), sonst `aus`; der andere Knoten entsteht nie. Unter kienspan baut r184
    // keine Kaskade, und kein Leser eines Sonnen-Schattens trägt dort Rechnung ins Pixel: der Wurf des Feuers (`WurfFaktor`), der
    // Luftschatten der Luft (`_luftEnsure`) und der Himmel, den der Grat nimmt (`_spiegelUmgebung`) — die Horizont-Karte ruht dort
    // (`_horizontKarteTakt`), ihre Sicht wäre 1 in jedem Pixel. Bis hier standen beide ausgeschrieben im Boden der Bühne S0:
    // 122 088 Zeichen WGSL über der Decke 100 000 (main 99 436).
    _wirftImStoff(an, aus) {
        const N = Object.getPrototypeOf(THREE.InstanceNode);
        const wirft = (b) => !!(b.renderer && b.renderer.shadowMap && b.renderer.shadowMap.enabled === true);
        class WurfWahl extends N {
            getNodeType(builder) {
                return (wirft(builder) ? an : aus).getNodeType(builder);
            }
            setup(builder) {
                return wirft(builder) ? an : aus;
            }
        }
        return THREE.TSL.nodeObject(new WurfWahl());
    }

    // ═══ DER WURF DES FEUERS (schatten.K5) ═══
    // Das Leuchtquellen-Gesetz wirkt als Pool im Stoff (`_lichtPoolTerm`, K11): je Platz ein Zweig, kein Szenen-Licht, kein
    // Schatten — ein Pfosten 2 m vom Feuer warf nichts (Radeon 5fba36ea: Kontrast 0,768:1, ohne Pfosten 0,768). Wie RDR2 und
    // Witcher 3 wirft nur die WICHTIGSTE Quelle im Blick: EIN Platz des Pools (`platz`, die Wahl `_lichtWurfTakt`) trägt den
    // Faktor seines Würfel-Schattens — r184s `PointShadowNode` (sechs Seiten in eine Würfel-Tiefe, der Vergleich mit PCF) an
    // einem TRÄGER, der kein Licht ist: ein Knoten mit r184s Würfel-Schatten (`PointLightShadow`), Lage und Reichweite des
    // Platzes — nie ein Szenen-Licht (K11/K15: r184 sammelte es in den Licht-Hash jedes Stoffs, und jedes Punktlicht ist ein
    // Platz des Pools). Sein Knoten lebt im Pool-Term, Lage, Reichweite und Farbe bleiben die des Platzes — derselbe
    // Eintrag, kein Zwilling; fern und
    // unwichtig bleibt der Pool ohne Wurf. Die Würfel-Kamera ist ein Schatten-Pass (`_schattenKameraIndex`: Wurf-Ebene,
    // Satz- und Werfer-Wahl je Seite wie eine Kaskade) und sieht nur die Werfer bis zur Reichweite; der Kern der Quelle
    // (`kernM` × `kernAnteil`, ihre nahe Ebene) wirft nicht — die Flamme ist Licht, nie ihr eigener Werfer: der Kern des
    // Gesetzes ist der Leib, den der Abfall der Quelle schon rechnet, und was in ihm liegt (Scheite, der Steinring des Herds)
    // nimmt ihr nichts (Radeon, Karte des Faktors am Boden um den Glutbrunnen: mit der halben Kern-Ebene warf der eigene
    // Ring zwei harte Keile, mit dem ganzen Kern gleicht der Boden dem ohne jeden Bau). Die Karte zeichnet der Licht-Takt
    // vor dem Bild in der Welt-Szene (`_lichtWurfKarte`) — ein Stoff der Vorschau oder der Karten-Bühne liest den Pool auch.
    _lichtWurf() {
        this._wurfEinKnoten(this._lichtWurfK);
        if (this._lichtWurfK) return this._lichtWurfK;
        const LW = AnazhRealm.LICHT_WURF;
        if (typeof THREE.TSL.pointShadow !== "function")
            throw new Error("LICHT-WURF: THREE.TSL.pointShadow fehlt (Vendor-Drift)");
        // DIE WÜRFEL-KARTE wie r184s `PointLightShadow` (eine 90°-Kamera über `LightShadow`, `isPointLightShadow`): r184
        // exportiert keine der beiden Klassen — die Basis steht in der Kette jeder Richtlicht-Karte (gelesen am Vendor 03.11.)
        const LightShadow = Object.getPrototypeOf(new THREE.DirectionalLight().shadow.constructor);
        const licht = new THREE.Object3D();
        licht.name = "licht:wurf";
        licht.shadow =
            typeof LightShadow === "function" ? new LightShadow(new THREE.PerspectiveCamera(90, 1, 0.5, 500)) : null;
        if (!licht.shadow || !licht.shadow.mapSize || typeof licht.shadow.updateMatrices !== "function")
            throw new Error("LICHT-WURF: die Basis der Schatten-Karte (LightShadow) fehlt (Vendor-Drift)");
        licht.shadow.isPointLightShadow = true;
        licht.distance = 1;
        // er wirft (`_wurfEbene`): ohne das rechnete r184s Schatten-Matrix je Render die eines Richtlichts (mit Ziel)
        licht.castShadow = true;
        // die Klasse aus r184s TSL-Bauer `pointShadow` (das Bündel der Seite reicht `PointShadowNode` nur dort)
        const Basis = THREE.TSL.pointShadow(licht).constructor;
        if (typeof Basis !== "function" || Basis.type !== "PointShadowNode")
            throw new Error("LICHT-WURF: TSL.pointShadow baut keinen PointShadowNode (Vendor-Drift)");
        const sh = licht.shadow;
        sh.mapSize.set(LW.kartePx, LW.kartePx);
        // den Bias schreibt das EINE Gesetz der Kaskade (`_schattenBias`) bei jeder Zeichnung aus Reichweite und Nah-Ebene
        sh.radius = LW.weichPx;
        sh.autoUpdate = false;
        sh.needsUpdate = false;
        sh.camera.near = LW.nahM;
        sh.camera.layers.set(AnazhRealm.SHADOW_TWIN_LAYER);
        // DIE KARTE ZEICHNET DER LICHT-TAKT VOR DEM BILD (`_lichtWurfTakt` → `_lichtWurfKarte`), nie das Vorher eines Empfängers:
        // r184 zeichnet einen Schatten im `updateBefore` des ersten Stoffs, der ihn liest — im Bündel-Abspiel, unter der
        // Diät und vor fertigen Programmen zeichnete so keiner, und der Platz trug den Faktor einer nie gezeichneten Würfel-Tiefe
        // (0 je Texel: alles im Wurf — GTX 59d8aec1, der Glutbrunnen nachts −91 % auch ohne Pfosten)
        // DIE WÜRFEL-TIEFE IN 16 BIT (w28-preis-ort, derselbe Haken wie die Kaskaden `_kaskadenZiele`): r184 legt sie als
        // depth24plus an (`PointShadowNode.setupRenderTarget`, gate:vendor-anker); bei 3 m Abstand trägt depth16 2,7 mm je Stufe,
        // unter jeder Kante des Wurfs — 0,75 statt 1,5 MB.
        // DER WURF LIEST NIE DEN HAKEN DES HIMMELSKÖRPERS (nacht#1, nacht-boden-licht): r184s `ShadowNode.setup` legt
        // `material.receivedShadowNode` auf JEDEN Schatten-Knoten, den ein Stoff liest — auch auf diesen Würfel (PointShadowNode
        // erbt den Rumpf, gelesen am Vendor 26.11.). Jeder Haken der Welt ist Gesetz des AKTIVEN KÖRPERS (`uSunDir`): die
        // Zuwendung des Bodens (`_zu`, stoff-material), die Sonnen-Sicht der Karte (`_sicht`, stoff-material), die Sonne im
        // Schlitz der Fuge (`stein.sonne`, studio-stoff). Der Boden trug so am Feuer den Faktor seiner Zuwendung zum Himmels-
        // körper statt zum Feuer — schwarz um die Laterne, das Gras daneben (ohne Haken) im Licht. Der Wurf baut darum r184s
        // Rumpf OHNE den Haken; Zuwendung zum Feuer trägt der Pool selbst (N·L je Platz). gate:vendor-anker pinnt den Rumpf.
        class WurfSchatten extends Basis {
            setup(builder) {
                if (builder.renderer.shadowMap.enabled === false) return;
                return THREE.TSL.Fn(() => {
                    const art = builder.renderer.shadowMap.type;
                    if (this._currentShadowType !== art) {
                        this._reset();
                        this._node = null;
                    }
                    let n = this._node;
                    this.setupShadowPosition(builder);
                    if (n === null) {
                        this._node = n = this.setupShadow(builder);
                        this._currentShadowType = art;
                    }
                    return n;
                })();
            }
            updateBefore() {}
            setupRenderTarget(shadow, builder) {
                const z = super.setupRenderTarget(shadow, builder);
                if (!z || !z.depthTexture)
                    throw new Error("LICHT-WURF: PointShadowNode.setupRenderTarget ohne Würfel-Tiefe (Vendor-Drift)");
                z.depthTexture.type = THREE.UnsignedShortType;
                return z;
            }
        }
        const roh = new WurfSchatten(licht);
        this._wurfEinKnoten(roh);
        const knoten = THREE.TSL.nodeObject(roh);
        this._lichtWurfK = {
            licht,
            roh,
            knoten,
            // der Faktor im Stoff: ohne Schatten-Karte des Renderers (Holz kienspan) wirft nichts — wie jede Kaskade dort
            faktor: this._wirftImStoff(knoten, THREE.TSL.float(1)),
            platz: this._uniformHeimatTeilen({ p: THREE.TSL.uniform(-1) }).p,
            id: null,
            stand: "",
            bild: 0,
            karteBild: -1e9,
            karten: 0,
            neu: false,
            wichtig: 0,
        };
        return this._lichtWurfK;
    }

    // DER EINE VERGLEICH DER WÜRFEL-TIEFE (takt 33, 7.12.): r184s Filter des Würfels (`PointShadowNode.setupShadowFilter`, der Rumpf
    // `cv` in vendor/three.webgpu.min.js) legt Nah und Fern der Würfel-Kamera als Uniformen der geteilten Render-Gruppe IM Rumpf einer
    // TSL-Funktion an — und der Rumpf läuft in JEDEM Bau. Jedes Programm, das den Pool liest, trug so zwei eigene Uniformen und mit
    // ihnen eine eigene Bindegruppe (Studio des Bilds, Teiler `_ladungenTeiler`: 11 Folgen der Render-Gruppe, getrennt an zwei Zahlen
    // mit Render-Takt je Programm; 15 Ladungen je Bild → mit dem EINEN Vergleich 6). Der Wurf filtert über `_wurfFilter` (unten,
    // derselbe Rumpf wie der Vendor): Nah, Fern und Bias EINMAL je Wurf, der EINE Knoten je Quelle. gate:vendor-anker pinnt den Rumpf.
    // DER STEHENDE WURF (`_lichtWurfK` nach einem Tausch; Rufer `_lichtWurf` und der Umbau der Ansicht, bild-diaet 17): sein Knoten
    // (`_node`, WurfSchatten.setup baut ihn EINMAL) trägt den Rumpf des Vendors, und jeder Neubau eines Programms liefe ihn wieder —
    // je Programm zwei Uniformen. Er baut darum seinen Knoten neu mit dem EINEN Filter, auf SEINER Karte (r184 `setupShadow` legt
    // sonst ein neues Ziel an: die Programme mit dem alten Knoten läsen eine Karte, die keiner mehr zeichnet); fällt die Karte
    // (`_reset`), legt der Vendor wieder an.
    _wurfEinKnoten(x) {
        const roh = x && x.roh ? x.roh : x;
        if (!roh || roh.setupShadowFilter === AnazhRealm._wurfFilterRuf) return;
        roh.setupShadowFilter = AnazhRealm._wurfFilterRuf;
        const karte = roh._node ? roh.shadowMap : null;
        if (!karte) return;
        const ziel = Object.getPrototypeOf(roh).setupRenderTarget;
        roh.setupRenderTarget = (shadow, builder) =>
            roh.shadowMap === karte
                ? { shadowMap: karte, depthTexture: karte.depthTexture }
                : ziel.call(roh, shadow, builder);
        roh._node = null;
    }
    // DIE WAHL DES WURFS je Bild (aus `_leuchtTakt`, nach den Plätzen): unter den Plätzen mit Licht (ohne das Licht des Auges,
    // es folgt der Kamera und trägt nur ohne Himmel) die Quelle mit der größten Wichtigkeit im Bild — die Bestrahlung in
    // ihrem Abfall im Abstand des Auges (was sie ans Auge trägt, der Rang des Pools), ihre Kugel im Frustum —, wichtig erst, wenn sie in `bezugM` mindestens `wichtigAb` des Lichts der Welt trägt (die
    // waagrechte Bestrahlung der Belichtung, `_belichtungE`: mittags wirft kein Lagerfeuer sichtbar). Die Wahl hält,
    // solange keine andere um `halten` wichtiger ist. Die Karte zeichnet neu bei neuer Wahl oder Lage (die Lage des Lichts
    // springt nur mit der Karte: Karte und Abfrage tragen dieselbe Lage) und im Takt `takt` Bilder, wenn in diesem Bild
    // keine Kaskade zeichnet (die Werfer am Feuer bewegen sich); `platz` trägt den Faktor erst, wenn die Karte steht.
    _lichtWurfTakt(pool, cam) {
        const W = this._lichtWurf();
        const LW = AnazhRealm.LICHT_WURF;
        const atmo = this.state.atmoUniforms;
        W.bild++;
        const F = this._leuchtKegel(cam);
        const kugel = this._lichtWurfKugel || (this._lichtWurfKugel = new THREE.Sphere());
        const E = this._belichtungE;
        const eWelt = E ? 0.2126 * E[0] + 0.7152 * E[1] + 0.0722 * E[2] : 0;
        const cp = cam.position;
        let best = -1,
            bestW = 0,
            altK = -1,
            altW = 0;
        for (let k = 0; k < pool.halter.length; k++) {
            const q = pool.halter[k];
            const lage = atmo.lichtLage[k].value;
            const farbe = atmo.lichtFarbe[k].value;
            if (!q || !(lage.w > 0) || q.quelle === "auge" || (q.L && q.L.ersatz)) continue;
            if (!F.intersectsSphere(kugel.set(kugel.center.set(lage.x, lage.y, lage.z), lage.w))) continue;
            const d = LW.bezugM / lage.w;
            const eBezug =
                (0.2126 * farbe.x + 0.7152 * farbe.y + 0.0722 * farbe.z) *
                Math.pow(LW.bezugM * LW.bezugM + atmo.lichtKern[k].value, -farbe.w / 2) *
                Math.max(0, 1 - d ** 4) ** 2;
            if (!(eBezug >= LW.wichtigAb * eWelt)) continue;
            // DIE WICHTIGKEIT IST, WAS SIE ANS AUGE TRÄGT (nacht-lichter, das Gesetz des Rangs im Pool `_leuchtQuellen`): die
            // Bestrahlung ihres Abfalls im Abstand des Auges. Bis hier × die Fläche ihrer Reichweite im Bild (R / Abstand)²: seit die
            // Reichweite aus der Lichtstärke folgt (die Laterne 12 → 28,1 m), nahm die Laterne 17 m weg dem Glutbrunnen 5 m vor dem
            // Auge den Wurf (Radeon, Pfosten 2 m vom Feuer: Kontrast 1,65:1 an main, 1,00:1 hier)
            const ab = Math.max(1, Math.hypot(lage.x - cp.x, lage.y - cp.y, lage.z - cp.z));
            const w =
                (0.2126 * farbe.x + 0.7152 * farbe.y + 0.0722 * farbe.z) *
                Math.pow(ab * ab + atmo.lichtKern[k].value, -farbe.w / 2);
            if (q.id === W.id) ((altK = k), (altW = w));
            if (w > bestW) ((best = k), (bestW = w));
        }
        if (altK >= 0 && altW * LW.halten >= bestW) ((best = altK), (bestW = altW));
        W.wichtig = bestW;
        if (best < 0) return this._lichtWurfRuht(W);
        const q = pool.halter[best];
        const lage = atmo.lichtLage[best].value;
        const stand = `${lage.x.toFixed(2)},${lage.y.toFixed(2)},${lage.z.toFixed(2)},${lage.w}`;
        const kaskadeJetzt = (() => {
            const csm = this.state.csmNode;
            const dl = this.state.directionalLight;
            const lichter = csm && csm.lights && csm.lights.length ? csm.lights : dl ? [dl] : [];
            return lichter.some((l) => l.shadow && l.shadow.needsUpdate === true);
        })();
        const neueWahl = q.id !== W.id;
        const faellig =
            neueWahl ||
            W.neu ||
            (stand !== W.stand && W.bild - W.karteBild >= LW.takt) ||
            (!kaskadeJetzt && W.bild - W.karteBild >= LW.takt);
        if (faellig) {
            const L = W.licht;
            L.position.set(lage.x, lage.y, lage.z);
            L.distance = lage.w;
            L.updateMatrixWorld(true);
            // DIE NAHE EBENE IST DER LEIB DER QUELLE: trägt sie einen Kopf (`leibM`, fachwerk `lichtLeib`), steht sie `leibSaum`
            // jenseits seines Bodens — der Kern des Abfalls ist dort kein Leib (Laterne 0,1 m: ihr Kopf-Boden in 0,2 m warf einen
            // Kreis von 2,7 m um ihren Fuß, Radeon 4ee205bd Kontrast 0,2482 bei Kontrolle 0,9061; Wandlaterne 2,74 m: nichts in
            // 2,7 m um sie warf); ohne Kopf trägt der Kern des Glutbetts den Leib (die Steine des Herds)
            const kern = q.L && q.L.kernM > 0 ? q.L.kernM : 0;
            const nah = q.leibM > 0 ? q.leibM + LW.leibSaum : Math.max(LW.nahM, kern * LW.kernAnteil);
            const C = L.shadow.camera;
            if (C.near !== nah || C.far !== lage.w) {
                C.near = nah;
                C.far = lage.w;
                C.updateProjectionMatrix();
            }
            // DER BIAS aus dem EINEN Gesetz (`_schattenBias`): die Texel-Kante der 90°-Seite an der Reichweite, 2 · Fern / Karte
            this._schattenBias(L, (2 * lage.w) / L.shadow.mapSize.width, lage.w - nah);
            if (!this._lichtWurfKarte(cam)) return this._lichtWurfRuht(W);
            W.stand = stand;
            W.karteBild = W.bild;
            W.karten++;
            W.neu = false;
            W.id = q.id;
        }
        // die Karte steht (gezeichnet vor diesem Bild): ab jetzt trägt der Platz ihren Faktor
        W.platz.value = W.id === q.id ? best : -1;
    }

    // DIE WÜRFEL-KARTE JETZT, vor dem Bild: r184s Zeichnung der sechs Seiten (`updateShadow`, die Wurf-Ebene der Würfel-Kamera,
    // der Stand des Renderers gesichert) in der Welt-Szene. Ohne Schatten-Karte des Renderers (Holz kienspan) oder bevor ein
    // Stoff den Faktor gebaut hat (die Karte entsteht mit seinem Knoten), zeichnet nichts — dann trägt kein Platz den Faktor.
    _lichtWurfKarte(cam) {
        const W = this._lichtWurfK;
        const R = this.state.renderer;
        if (!W.roh.shadowMap || !R || !R.shadowMap || R.shadowMap.enabled !== true) return false;
        W.roh.updateShadow({ renderer: R, scene: this.state.scene, camera: cam });
        W.licht.shadow.needsUpdate = false;
        return true;
    }

    // DER WURF RUHT (keine Quelle wichtig, keine Karte): kein Platz trägt den Faktor, und die Matrix der Karte legt jedes Fragment
    // jenseits ihrer Reichweite — r184s Würfel-Filter tastet dann in keinem Fragment (mittags kostet das Feuer nichts, auch
    // in den Metern um die zuletzt werfende Quelle); die nächste Zeichnung setzt sie neu.
    _lichtWurfRuht(W) {
        W.id = null;
        W.platz.value = -1;
        W.licht.shadow.matrix.makeTranslation(1e7, 1e7, 1e7);
    }

    // ═══ DIE KASKADEN-BOX (W7) ═══
    // Das r184-Addon setzte jede Kaskade auf ein QUADRAT mit der Diagonale ihrer Frustum-Scheibe (echte GPU,
    // Mess-Wiese, 306 m Reichweite: k0 339 m, k1 961 m): der Blick deckte ein Viertel davon, und beide Kaskaden
    // zeichneten dieselbe Werfer-Menge (echte GPU 04.10., V18.528: k0 = k1 = 209 Befehle · 1,23 M Dreiecke). Hier misst
    // die Box die SCHEIBE im Licht-Raum: ihre acht Ecken (mit dem Fade-Saum des Shaders), geschnitten mit dem Höhenband
    // der Empfänger (die Hüllen unter der Scheibe — Bundles UND Boden-Satz; Himmel und Fels-Inneres empfangen nichts);
    // die Größe rastet in Schritten von Scheiben-Tiefe / rasterTeiler (eine Drehung schimmert nicht bei jedem Grad;
    // gemessen 04.10., echte GPU, stehende Render-Kamera, Box-Blick je 1° gedreht: Bild-Änderung 1,4–1,9 Luma-Stufen
    // mit und ohne Rast-Wechsel, das Addon-Quadrat ohne Wechsel ebenso — der Wechsel liegt im Rauschen der zeitlichen
    // Auflösung), das Zentrum auf das Texel-Raster der festen Licht-Basis (Gehen schimmert nicht). Die nahe Ebene steht
    // über dem höchsten Werfer der Box (die Szene-Kante entlang des Lichts), die ferne unter der tiefsten
    // Scheiben-Ecke. Eine Kaskade außerhalb ihres Takts behält ihre Karte, solange die Box die Scheibe deckt — sonst
    // rendert sie in diesem Frame neu. Ersetzt die Licht-Stellung des Addons (`CSMShadowNode.updateBefore`, je Instanz
    // stumm; die Vendor-Datei bleibt unberührt) und läuft im Haken des Haupt-Passes VOR den Karten (`_passSicht`);
    // Licht und Ziel der Kaskade tragen ihre Welt-Matrix sofort — `updateMatrices` liest sie im selben Frame.
    _kaskadenPassen(csm) {
        const licht = csm.light;
        const eltern = licht && licht.parent;
        const cam = csm.camera;
        if (!eltern || !cam || !csm.lights || csm.lights.length === 0 || !csm.mainFrustum) return;
        for (const lw of csm.lights)
            if (lw.parent === null) {
                eltern.add(lw.target);
                eltern.add(lw);
            }
        const S = this._kaskadenSchmier();
        S.basis.lookAt(licht.position, licht.target.position, S.oben);
        S.basisInv.copy(S.basis).invert();
        S.dir.subVectors(licht.target.position, licht.position).normalize();
        const huellen = this._kaskadenHuellen(S);
        // DIE BOX ÜBER DEN WEG (w24-fahrt-takt, Gebot 7): die Box legt sich um die Scheibe jetzt und am Ende des Wegs, den das Auge
        // in `zeitS` fährt (`_augeWegJetzt`, derselbe Weg wie die Lage, `_lageAnker`) — sie hält, bis das Auge ihn verlässt. Befund
        // (lokal, GT 23 m/s am Genesis-Ring): k0 legte in 36 von 41 Bildern eine neue Box (die Scheibe lief aus der gerasteten
        // Box), jede Box eine neue Lage, jede Lage die volle Wahl des Passes.
        const W = this._augeWegJetzt();
        const PW = AnazhRealm.PASS_WAHL;
        // erst in Fahrt (`kaskadeAb`, zwei Schritte in Folge): im Gang hält die Box ihre Größe (sie schimmert nicht, K3)
        const fahrt = W.v >= PW.weg.kaskadeAb && W.n >= 2;
        S.weg.fromArray(W.u).multiplyScalar(fahrt ? Math.min(PW.weg.wegMax, W.v * PW.weg.zeitS) : 0);
        if (!csm._anazhFit) csm._anazhFit = [];
        // DIE SONNE JE KASKADE (takt19, `SCHATTEN_SONNE`): die Sonne fällt in Stufen der feinsten Karte (`_sonnenStufe`) — bis
        // hier legte jede Stufe JEDE Kaskade neu (neue Basis, neue Matrix, die Karte des Stehenden ungültig): am Markt Daetert
        // (4496, 7.12. 00:19) fiel sie alle ≈ 8 Bilder und zog k0, k1 und k2 voll, obwohl k2 erst jede dritte Stufe einen ihrer
        // Texel wanderte. Jetzt hält jede Kaskade ihre Basis (`fit.basis`, `fit.dir`), bis die wahre Sonne am längsten Licht-Weg
        // IHRER Box `stufeTexel` IHRER Texel weiterzog; dann nimmt sie die neue — reihum höchstens eine je Bild, außer die Sonne sprang.
        const SO = AnazhRealm.SCHATTEN_SONNE;
        if (!S.sonne) S.sonne = { basis: new THREE.Matrix4(), basisInv: new THREE.Matrix4(), dir: new THREE.Vector3() };
        S.sonne.basis.copy(S.basis);
        S.sonne.basisInv.copy(S.basisInv);
        S.sonne.dir.copy(S.dir);
        let sonneFrei = 1;
        for (let i = 0; i < csm.lights.length; i++) {
            const sh = csm.lights[i].shadow;
            const n = this._kaskadenScheibe(csm, i, huellen, S);
            const alt = csm._anazhFit[i];
            // wie weit wanderte die Sonne seit dem Fit dieser Karte, in Stufen IHRER Karte am längsten Licht-Weg (`_sonneStufeM`)?
            const stufe =
                alt && alt.dir && alt.weg >= 0 && alt.texelMin > 0
                    ? (Math.acos(Math.min(1, alt.dir.dot(S.sonne.dir))) * alt.weg) / this._sonneStufeM(alt, i)
                    : Infinity;
            const halten = stufe < 1 || (stufe < SO.sprungStufen && sonneFrei <= 0);
            const quelle = halten ? alt : S.sonne;
            S.basis.copy(quelle.basis);
            S.basisInv.copy(quelle.basisInv);
            S.dir.copy(quelle.dir);
            let rendert = sh.needsUpdate === true || sh.autoUpdate === true;
            // der Grund, falls die Box sich unten neu legt (`_schattenVollGrund`): die neue Sonne, sonst die Box
            sh.__fitGrund = !alt ? sh.__vollGrund || "neu" : halten ? "box" : "sonne";
            if (!halten && stufe > 0) {
                // die neue Sonne für diese Karte: sie zieht in diesem Bild (die Box legt sich unten neu)
                if (stufe < SO.sprungStufen) sonneFrei--;
                if (!rendert) {
                    sh.needsUpdate = true;
                    rendert = true;
                }
            }
            const deckt = !!alt && this._kaskadeDeckt(alt, S, n);
            if (!rendert && !deckt) {
                sh.needsUpdate = true; // die Scheibe lief aus der Box — diese Kaskade rendert jetzt
                rendert = true;
            }
            // auf ihrem Takt rendert die Kaskade mit derselben Box, solange sie hält (`_kaskadeHaelt`, über den Weg ihres Fits)
            if (
                rendert &&
                !(deckt && this._kaskadeHaelt(csm, i, alt, S, huellen, this._kaskadenUeberWeg(S, n, alt.ueberWeg)))
            )
                csm._anazhFit[i] = this._kaskadeFit(csm, i, huellen, S, this._kaskadenUeberWeg(S, n, S.weg), alt);
        }
        S.basis.copy(S.sonne.basis);
        S.basisInv.copy(S.sonne.basisInv);
        S.dir.copy(S.sonne.dir);
    }

    // DIE STUFE DER SONNE der Kaskade i in Metern am längsten Licht-Weg ihres Fits (`SCHATTEN_SONNE`): `stufeTexel` Texel ihrer
    // Karte oder, wo ihr Filter den Halbschatten der Sonnen-Scheibe zeichnet (`sucheM` > 0, nur WebGPU — `_schattenFilter`),
    // `halbschatten` dieses Halbschattens am längsten Licht-Weg (d·sonneTan, höchstens 2·sucheM) — der größere Weg gilt.
    _sonneStufeM(fit, i) {
        const SO = AnazhRealm.SCHATTEN_SONNE,
            K = AnazhRealm.SCHATTEN_KASKADE;
        const texelM = SO.stufeTexel * fit.texelMin;
        const R = this.state.renderer;
        const such =
            R && R.backend && R.backend.isWebGPUBackend === true ? K.sucheM[Math.min(i, K.sucheM.length - 1)] : 0;
        if (!(such > 0)) return texelM;
        return Math.max(texelM, SO.halbschatten * Math.min(fit.weg * K.sonneTan, 2 * such));
    }

    // DIE SCHEIBE ÜBER DEN WEG (`_kaskadenPassen`): die Empfänger-Punkte der Scheibe (S.punkte[0, n)) und dieselben am Ende des Wegs
    // `w` dahinter — Box und Wahl-Scheibe des Fits decken beide (`_kaskadeFit` mit dem Weg dieses Bilds, `_kaskadeHaelt` mit dem ihres
    // Fits), `_kaskadeDeckt` prüft die Scheibe jetzt; ohne Weg dieselben n Punkte. → die Zahl der Punkte.
    _kaskadenUeberWeg(S, n, w) {
        if (!w || w.lengthSq() === 0) return n;
        for (let k = 0; k < n; k++) S.punkte[n + k].copy(S.punkte[k]).add(w);
        return 2 * n;
    }

    _kaskadenSchmier() {
        if (this._kaskadenS) return this._kaskadenS;
        const V = () => new THREE.Vector3();
        this._kaskadenS = {
            basis: new THREE.Matrix4(),
            basisInv: new THREE.Matrix4(),
            m: new THREE.Matrix4(),
            frustum: new THREE.Frustum(),
            oben: new THREE.Vector3(0, 1, 0),
            dir: V(),
            v: V(),
            ecken: Array.from({ length: 8 }, V),
            punkte: Array.from({ length: 64 }, V), // die Scheibe jetzt und am Ende des Wegs (`_kaskadenUeberWeg`)
            weg: V(), // der Weg des Auges in `zeitS` (`_kaskadenPassen`)
            huellen: [],
            werferY: -Infinity, // die Welt-Höhe des höchsten Werfers der zuletzt gemessenen Box (`_kaskadenWerferOben`)
            band0: 0, // das Höhenband der Empfänger der zuletzt gelegten Scheibe (`_kaskadenScheibe`)
            band1: 0,
            ab: [],
            saum: [0, 1],
        };
        return this._kaskadenS;
    }

    // Die Tiefen-Spanne der Kaskade i in normierter Linear-Tiefe, mit dem Fade-Saum des Addon-Shaders (`_setupFade`:
    // margin = 0,25·Kante² um jede innere Grenze, je zur Hälfte in die Nachbarn) — die Empfänger, die sie liest.
    _kaskadenSaum(breaks, i, fade, aus) {
        let a = i === 0 ? 0 : breaks[i - 1];
        let b = breaks[i];
        if (fade) {
            if (i > 0) a -= 0.125 * a * a;
            if (i < breaks.length - 1) b += 0.125 * b * b;
        }
        aus[0] = Math.max(0, a);
        aus[1] = b;
        return aus;
    }

    // Die WERFER-HÜLLEN der Welt: jedes Region-Bundle (null = wirft nicht) und jeder Bereich eines werfenden Satzes (der
    // Boden lebt außerhalb jedes Bundles — ohne ihn fiele der Boden unter dem Band aus der Box, und ein Hang zur Sonne
    // hin läge über der nahen Ebene; ebenso der werfende Bau-Satz, Welle 6). Auf dem WebGL2-Rückfall (keine Bundles)
    // tragen die Sätze das Band allein.
    _kaskadenHuellen(S) {
        const aus = S.huellen;
        aus.length = 0;
        const map = this.state._regionBundles;
        if (map)
            for (const bg of map.values()) {
                const h = this._bundleWerferHuelle(bg);
                if (h) aus.push(h);
            }
        // die Gruppen der GPU-Wahl (`_gpuWahlWirt`, kein Bündel): ihre hohen Bäume heben die nahe Ebene der Box wie zuvor im Bündel
        const gw = this.state.gpuWahlWirt;
        const hw = gw && gw.parent ? this._bundleWerferHuelle(gw) : null;
        if (hw) aus.push(hw);
        // Jeder werfende Satz (der Boden, die werfenden Bau-Sätze) trägt seine Bereichs-Hüllen bei — nach seiner Grund-Sicht,
        // nie nach seiner Sicht im letzten Pass (ein Blick in den Himmel zeigt keinen Abschnitt).
        const saetze = this.state.chunkSaetze;
        if (saetze)
            for (const s of saetze.values()) {
                if (s.spec.schatten !== true || !this._chunkSatzGrund(s)) continue;
                for (const b of s.bloecke.values()) if (b.huelle && !b.huelle.isEmpty()) aus.push(b.huelle);
            }
        return aus;
    }

    // Die Empfänger-Punkte der Kaskade i in Welt-Koordinaten (S.punkte, Rückgabe = Anzahl): die acht Scheiben-Ecken,
    // geschnitten mit dem Höhenband der Werfer-Hüllen unter der Scheibe (Ecken im Band + Kanten-Schnitte mit seinen
    // Ebenen — die Ecken des geschnittenen konvexen Körpers). Ohne Hülle unter der Scheibe bleiben die Ecken.
    _kaskadenScheibe(csm, i, huellen, S) {
        const ab = this._kaskadenSaum(csm.breaks, i, csm.fade === true, S.saum);
        const mf = csm.mainFrustum.vertices;
        const mw = csm.camera.matrixWorld;
        let x0 = Infinity,
            x1 = -Infinity,
            z0 = Infinity,
            z1 = -Infinity;
        for (let j = 0; j < 4; j++) {
            S.ecken[j].lerpVectors(mf.near[j], mf.far[j], ab[0]).applyMatrix4(mw);
            S.ecken[j + 4].lerpVectors(mf.near[j], mf.far[j], ab[1]).applyMatrix4(mw);
        }
        for (const e of S.ecken) {
            if (e.x < x0) x0 = e.x;
            if (e.x > x1) x1 = e.x;
            if (e.z < z0) z0 = e.z;
            if (e.z > z1) z1 = e.z;
        }
        let y0 = Infinity,
            y1 = -Infinity;
        for (const h of huellen) {
            if (h.max.x < x0 || h.min.x > x1 || h.max.z < z0 || h.min.z > z1) continue;
            if (h.min.y < y0) y0 = h.min.y;
            if (h.max.y > y1) y1 = h.max.y;
        }
        let n = 0;
        S.band0 = S.band1 = 0;
        if (y1 >= y0) {
            const pm = this.state.playerMesh;
            if (pm) {
                y0 = Math.min(y0, pm.position.y - 2);
                y1 = Math.max(y1, pm.position.y + 4);
            }
            S.band0 = y0;
            S.band1 = y1;
            for (const e of S.ecken) if (e.y >= y0 && e.y <= y1) S.punkte[n++].copy(e);
            const KA = AnazhRealm.KASKADEN_KANTEN;
            for (let k = 0; k < KA.length; k += 2) {
                const A = S.ecken[KA[k]],
                    B = S.ecken[KA[k + 1]];
                for (let s = 0; s < 2; s++) {
                    const Y = s === 0 ? y0 : y1;
                    const da = A.y - Y,
                        db = B.y - Y;
                    if (da * db < 0) S.punkte[n++].lerpVectors(A, B, da / (da - db));
                }
            }
        }
        if (n === 0) for (const e of S.ecken) S.punkte[n++].copy(e);
        return n;
    }

    // HÄLT DIE BOX IHREN TAKT (Welle C)? Sie deckt die Scheibe samt Wahl-Scheibe (`_kaskadeDeckt`), das Licht steht (dieselbe
    // Basis bis auf die Rundung) und kein Werfer der Box steigt über ihre nahe Ebene (`_kaskadenWerferOben` ≤ zt) — dann
    // rendert die Kaskade auf ihrem Takt mit DERSELBEN Kamera: die Karte fängt die bewegten Werfer, die Lage des Passes steht
    // (`_passLageGen`) und keine Wahl rechnet neu. Bis hier legte jeder Takt-Render die Box neu an die Scheibe — beim Drehen
    // trug jeder Render eine neue Lage (OMEN-Urteil 06.10.: Drehen 360 × 1° teurer als vorher). Die Box bleibt so groß wie
    // gerastet; dreht die Scheibe aus ihr heraus oder hebt sich ein Werfer, legt sie sich neu (`_kaskadeFit`). Und sie hat die
    // Größe, die der Fit der jetzigen Scheibe legte (`_kaskadeMass` samt Hysterese — Gegenprüfung 07.10.: nach dem Hineinzoomen
    // hielt die größere Box ihre gröberen Texel bis zur nächsten Stufe der Sonne).
    _kaskadeHaelt(csm, i, alt, S, huellen, n) {
        const a = alt.basisInv.elements,
            b = S.basisInv.elements;
        for (let j = 0; j < 16; j++) if (!(Math.abs(a[j] - b[j]) <= 1e-9)) return false;
        let x0 = Infinity,
            x1 = -Infinity,
            y0 = Infinity,
            y1 = -Infinity;
        for (let k = 0; k < n; k++) {
            const p = S.v.copy(S.punkte[k]).applyMatrix4(S.basisInv);
            if (p.x < x0) x0 = p.x;
            if (p.x > x1) x1 = p.x;
            if (p.y < y0) y0 = p.y;
            if (p.y > y1) y1 = p.y;
        }
        const sh = csm.lights[i].shadow;
        const schritt = this._kaskadeSchritt(csm, i, S);
        if (
            this._kaskadeMass(x1 - x0, sh.mapSize.width, alt.W, schritt) !== alt.W ||
            this._kaskadeMass(y1 - y0, sh.mapSize.height, alt.H, schritt) !== alt.H
        )
            return false;
        return this._kaskadenWerferOben(huellen, S, alt.x0, alt.x1, alt.y0, alt.y1) <= alt.zt;
    }

    // DER RAST der Box der Kaskade i: Scheiben-Tiefe (mit dem Fade-Saum) / rasterTeiler.
    _kaskadeSchritt(csm, i, S) {
        const cam = csm.camera;
        const far = Math.min(cam.far, csm.maxFar);
        const ab = this._kaskadenSaum(csm.breaks, i, csm.fade === true, S.saum);
        return Math.max(1, ((ab[1] - ab[0]) * (far - cam.near)) / AnazhRealm.SCHATTEN_KASKADE.rasterTeiler);
    }

    // DIE GRÖSSE der Box über eine Ausdehnung `w` (Karte `n` Texel): sie rastet und trägt mindestens einen Texel Luft je Seite
    // (der Raster-Versatz des Zentrums); eine alte Größe `altM` hält, solange sie die Scheibe so deckt und höchstens einen
    // Schritt zu groß ist (Hysterese gegen das Pendeln an einer Raster-Kante).
    _kaskadeMass(w, n, altM, schritt) {
        let m = schritt * Math.ceil(w / schritt);
        if (m - w < (2 * m) / n) m += schritt;
        if (altM && altM - w >= (2 * altM) / n && altM <= m + schritt) return altM;
        return m;
    }

    // Deckt die gerenderte Box (in IHRER Licht-Basis) die Empfänger-Punkte noch — und liegen sie in der Wahl-Scheibe, gegen
    // die der Pass seine Werfer gewählt hat (die Scheibe beim Rendern, um `saum` geweitet)?
    _kaskadeDeckt(fit, S, n) {
        for (let k = 0; k < n; k++) {
            const p = S.v.copy(S.punkte[k]).applyMatrix4(fit.basisInv);
            if (p.x < fit.x0 || p.x > fit.x1 || p.y < fit.y0 || p.y > fit.y1 || p.z < fit.zb || p.z > fit.zt)
                return false;
            if (fit.ebenen)
                for (let j = 0; j < fit.ebenen.length; j++)
                    if (fit.ebenen[j].distanceToPoint(S.punkte[k]) < -fit.saum) return false;
        }
        return true;
    }

    // Die sechs Ebenen einer Frustum-Scheibe (Ecken 0–3 nah, 4–7 fern, zyklisch — CSMFrustum), die Normalen nach innen.
    _scheibenEbenen(E, aus, mitte) {
        mitte.set(0, 0, 0);
        for (let j = 0; j < 8; j++) mitte.add(E[j]);
        mitte.multiplyScalar(1 / 8);
        aus[0].setFromCoplanarPoints(E[0], E[1], E[2]);
        aus[1].setFromCoplanarPoints(E[4], E[5], E[6]);
        for (let j = 0; j < 4; j++) aus[2 + j].setFromCoplanarPoints(E[j], E[(j + 1) % 4], E[((j + 1) % 4) + 4]);
        for (let j = 0; j < 6; j++) if (aus[j].distanceToPoint(mitte) < 0) aus[j].negate();
        return aus;
    }

    // Die Box der Kaskade i aus den Empfänger-Punkten: Licht-Raum-AABB → gerastete Größe → Zentrum auf dem Texel-Raster
    // → nahe Ebene über dem höchsten Werfer der Box (Hüllen · Tiere · Spieler · Bauten) → Licht, Ziel, Kamera, Bias.
    _kaskadeFit(csm, i, huellen, S, n, alt) {
        const K = AnazhRealm.SCHATTEN_KASKADE;
        const lw = csm.lights[i];
        const sh = lw.shadow;
        let x0 = Infinity,
            x1 = -Infinity,
            y0 = Infinity,
            y1 = -Infinity,
            z0 = Infinity,
            z1 = -Infinity;
        for (let k = 0; k < n; k++) {
            const p = S.v.copy(S.punkte[k]).applyMatrix4(S.basisInv);
            if (p.x < x0) x0 = p.x;
            if (p.x > x1) x1 = p.x;
            if (p.y < y0) y0 = p.y;
            if (p.y > y1) y1 = p.y;
            if (p.z < z0) z0 = p.z;
            if (p.z > z1) z1 = p.z;
        }
        // Die Größe rastet (`_kaskadeMass`, Schritt `_kaskadeSchritt`)
        const schritt = this._kaskadeSchritt(csm, i, S);
        const W = this._kaskadeMass(x1 - x0, sh.mapSize.width, alt && alt.W, schritt);
        const H = this._kaskadeMass(y1 - y0, sh.mapSize.height, alt && alt.H, schritt);
        const tx = W / sh.mapSize.width,
            ty = H / sh.mapSize.height;
        const cx = Math.round((x0 + x1) / 2 / tx) * tx;
        const cy = Math.round((y0 + y1) / 2 / ty) * ty;
        const bx0 = cx - W / 2,
            bx1 = cx + W / 2,
            by0 = cy - H / 2,
            by1 = cy + H / 2;
        // die nahe Ebene über jedem Werfer der Box samt Licht-Rand (ein Werfer, den die Wahl über die Stufen der Sonne hält)
        const lr = AnazhRealm.PASS_WAHL.lichtRandTexel * Math.min(tx, ty);
        let zt = Math.max(z1, this._kaskadenWerferOben(huellen, S, bx0 - lr, bx1 + lr, by0 - lr, by1 + lr));
        zt += K.luftM;
        const zb = z0 - K.luftM;
        S.v.set(cx, cy, zt).applyMatrix4(S.basis);
        lw.position.copy(S.v);
        lw.target.position.copy(S.v).add(S.dir);
        lw.updateMatrixWorld();
        lw.target.updateMatrixWorld();
        const c = sh.camera;
        c.left = -W / 2;
        c.right = W / 2;
        c.bottom = -H / 2;
        c.top = H / 2;
        c.near = 0;
        c.far = zt - zb;
        c.updateProjectionMatrix();
        if (sh.anazhBoxM) sh.anazhBoxM.set(W, H);
        sh.anazhTiefeM = zt - zb;
        this._schattenBias(lw, Math.max(tx, ty), zt - zb);
        const f = alt || { basisInv: new THREE.Matrix4() };
        f.basisInv.copy(S.basisInv);
        // die Sonne dieser Karte (`_kaskadenPassen` hält sie, bis die wahre einen ihrer Texel weiterzog)
        (f.basis || (f.basis = new THREE.Matrix4())).copy(S.basis);
        (f.dir || (f.dir = new THREE.Vector3())).copy(S.dir);
        f.x0 = bx0;
        f.x1 = bx1;
        f.y0 = by0;
        f.y1 = by1;
        f.zb = zb;
        f.zt = zt;
        f.W = W;
        f.H = H;
        f.texel = tx;
        f.texelMin = Math.min(tx, ty); // der feinere Texel der Karte (die Stufe der Sonne, der Licht-Rand)
        // DER URSPRUNG DES WELT-RASTERS (schatten.K2, `_ditherIGN` in der Kaskade): Spalte s der Karte liegt auf dem Welt-Index
        // bx0/tx + s, Zeile z (von oben, r184 dreht y im Schatten-Koordinaten-Satz) auf by0/ty + Höhe − z — beide Ursprünge ganz
        // (das Zentrum rastet, die Box trägt ganze Texel), modulo BLENDE_RASTER
        const P = AnazhRealm.BLENDE_RASTER;
        const modP = (x) => ((Math.round(x) % P) + P) % P;
        if (!f.raster) f.raster = [0, 0];
        f.raster[0] = modP(bx0 / tx);
        f.raster[1] = modP(by0 / ty + sh.mapSize.height);
        // DER LÄNGSTE LICHT-WEG der Box (die Stufe der Sonne, `_sonnenStufe`): ein Schatten fällt vom Werfer (höchstens
        // `S.werferY`, eben von `_kaskadenWerferOben` über dieser Box gemessen) zum Empfänger (wenigstens der tiefste Punkt der
        // Scheibe) — sein Weg entlang des Lichts ist der Fall geteilt durch die Höhe des Lichts, nie länger als die Box tief.
        let yTief = Infinity;
        for (let k = 0; k < n; k++) if (S.punkte[k].y < yTief) yTief = S.punkte[k].y;
        const hoch = -S.dir.y;
        const fall = Math.max(0, S.werferY - yTief);
        f.weg = hoch > 0 ? Math.min(zt - zb, fall / hoch) : zt - zb;
        f.band0 = S.band0;
        f.band1 = S.band1;
        f.bild = (f.bild || 0) + 1;
        // DIE WAHL-SCHEIBE (`_passTrifft`): die Scheibe dieses Renders (S.ecken, eben von `_kaskadenScheibe` gelegt) — gegen
        // sie wählt der Kaskaden-Pass jeden Werfer (Zelle, Bündel-Werfer, Instanz) nach der Licht-Kapsel, `_kaskadeDeckt` hält sie.
        if (!f.ebenen) f.ebenen = Array.from({ length: 6 }, () => new THREE.Plane());
        this._scheibenEbenen(S.ecken, f.ebenen, S.v);
        // über den Weg (`_kaskadenUeberWeg`): jede Ebene weicht nach außen, bis die Scheibe am Ende des Wegs in ihr liegt
        f.ueberWeg = (f.ueberWeg || new THREE.Vector3()).copy(S.weg);
        for (const P of f.ebenen) P.constant += Math.max(0, -P.normal.dot(S.weg));
        const saum = AnazhRealm.PASS_WAHL.saumM;
        f.saum = saum[Math.min(i, saum.length - 1)];
        return f;
    }

    // Der höchste Werfer über der Licht-Raum-Box [bx0,bx1]×[by0,by1] (Licht-z, zum Licht hin wachsend): die
    // Werfer-Hüllen (Bundles und Boden-Satz, ihre acht Ecken) und die freien Werfer außerhalb davon — Tiere, Spieler,
    // Bauplan-Bauten als eigene Gruppe.
    _kaskadenWerferOben(huellen, S, bx0, bx1, by0, by1) {
        let zt = -Infinity;
        let yTop = -Infinity; // die Welt-Höhe des höchsten Werfers über der Box (`S.werferY`, der Licht-Weg der Stufe)
        const v = S.v;
        for (const h of huellen) {
            let lx0 = Infinity,
                lx1 = -Infinity,
                ly0 = Infinity,
                ly1 = -Infinity,
                lz1 = -Infinity;
            for (let e = 0; e < 8; e++) {
                v.set(e & 1 ? h.max.x : h.min.x, e & 2 ? h.max.y : h.min.y, e & 4 ? h.max.z : h.min.z);
                v.applyMatrix4(S.basisInv);
                if (v.x < lx0) lx0 = v.x;
                if (v.x > lx1) lx1 = v.x;
                if (v.y < ly0) ly0 = v.y;
                if (v.y > ly1) ly1 = v.y;
                if (v.z > lz1) lz1 = v.z;
            }
            if (lx1 < bx0 || lx0 > bx1 || ly1 < by0 || ly0 > by1) continue;
            if (lz1 > zt) zt = lz1;
            if (h.max.y > yTop) yTop = h.max.y;
        }
        const st = this.state;
        const frei = (x, y, z, r) => {
            v.set(x, y, z).applyMatrix4(S.basisInv);
            if (v.x + r < bx0 || v.x - r > bx1 || v.y + r < by0 || v.y - r > by1) return;
            if (v.z + r > zt) zt = v.z + r;
            if (y + r > yTop) yTop = y + r;
        };
        // jeder Leib im Bild wirft: die Wesen und die Gefallenen (ein Leichnam liegt mit Schatten, bis er versunken ist)
        for (const liste of [st.creatures || [], st.leichname || []])
            for (const cr of liste)
                if (cr && cr.visible !== false) frei(cr.position.x, cr.position.y, cr.position.z, 6);
        // DAS TIER IM SATZ WIRFT WEITER (mp-folge 3): sein Leib zeichnet nicht (`_tierSatzEin` nimmt ihm `visible`), der Wurf
        // seines Satzes zeichnet es an seiner Lage (`_tierSatzImBild`) — die Box liest die Glieder jedes Satzes (`_tierSaetze`:
        // die eigenen Tiere und die Sicht-Kopien der Mitspieler). Bis hier fiel jedes Satz-Tier aus der Box (die Zeile darüber
        // liest `visible`); gate:schatten-werfer W6 nannte die Klasse „tier-satz“, sobald ein Tier im Satz stand.
        // Quelle: Microsoft 2018, „Common Techniques to Improve Shadow Depth Maps“ — eine zu enge nahe Ebene schneidet Werfer ab;
        // sie steht am kleinsten z der Szene in den 4 Seiten-Ebenen des Licht-Frustums (Band: 0 Werfer-Klassen außerhalb).
        if (this._tierSaetze)
            for (const Z of this._tierSaetze.values())
                if (Z)
                    for (const cr of Z.glieder)
                        if (cr.userData._satz === Z) frei(cr.position.x, cr.position.y, cr.position.z, 6);
        if (st.playerMesh) frei(st.playerMesh.position.x, st.playerMesh.position.y, st.playerMesh.position.z, 4);
        // Bauplan-Bauten, die als eigene Gruppe in der Szene stehen (kein Bundle, kein Instanz-Satz): ihre Welt-Kugel,
        // einmal je Lage gerechnet (gate:schatten-werfer W6 nennt jede Werfer-Klasse, die hier fehlt).
        for (const e of st.architectures || []) {
            const m = e && e.mesh;
            if (!m || m.parent !== st.scene || m.visible === false) continue;
            const k = this._werferKugel(m);
            if (k) frei(k.center.x, k.center.y, k.center.z, k.radius);
        }
        S.werferY = yTop;
        return zt;
    }

    // Die Welt-Kugel eines freien Werfers (Gruppe), gecacht je Lage und Kinderzahl; null = leer.
    _werferKugel(m) {
        const ud = m.userData;
        const mw = m.matrixWorld.elements;
        if (
            ud._wfKugel !== undefined &&
            ud._wfKx === mw[12] &&
            ud._wfKy === mw[13] &&
            ud._wfKz === mw[14] &&
            ud._wfKn === m.children.length
        )
            return ud._wfKugel;
        const box = new THREE.Box3().setFromObject(m);
        ud._wfKugel = box.isEmpty() ? null : box.getBoundingSphere(new THREE.Sphere());
        ud._wfKx = mw[12];
        ud._wfKy = mw[13];
        ud._wfKz = mw[14];
        ud._wfKn = m.children.length;
        return ud._wfKugel;
    }

    // DIE KASKADEN-GEBURT (ersetzt `CSMShadowNode._init` je Instanz, die Vendor-Datei bleibt unberührt): das Addon legt
    // beim ersten Material-Bau die Kaskaden-Lichter und ihre Schatten-Knoten an; DANACH, noch vor dem Bau der Karten-
    // Ziele, setzt der Host Größe und Format. Nichts wird später umgebaut: eine Karte, die nach dem ersten Frame
    // wechselt, risse jedes aufgezeichnete Render-Bundle (seine Bind-Gruppe hält die alte Textur — gemessen 04.10.:
    // „Destroyed texture used in a submit").
    _kaskadenGeburt(csm, builder) {
        THREE.CSMShadowNode.prototype._init.call(csm, builder);
        csm.lights.forEach((lw, i) => {
            const sh = lw.shadow;
            sh.anazhBoxM = new THREE.Vector2(1, 1);
            sh.anazhTiefeM = 1;
            sh.filterNode = this._schattenFilter(i);
        });
        this._kaskadenKarten(csm);
        this._kaskadenZiele(csm);
        this._kaskadenTeilen(csm);
    }

    // DAS SCHATTEN-GESETZ DER SONNEN-SCHEIBE (schatten.K1, die Kontakt-Härtung) — der EINE Filter jeder Kaskade
    // (`shadow.filterNode`: r184 `ShadowNode.setupShadow` nimmt ihn vor dem Filter des Karten-Typs, gate:vendor-anker). Der
    // Halbschatten ist so breit, wie die Sonne (`sonneTan`, 0,53°) ihn über den Abstand Werfer → Empfänger zieht, auf dem Boden
    // von `filterTexel` Texeln der Karte: die Werfer sucht er IM KEGEL DER SONNE über dem Empfänger (5 Vogel-Punkte, Karten-Tiefen
    // ohne Vergleich) — ein Werfer verdunkelt ihn nur, wo er in seinem halben Halbschatten liegt, und der fernste liegt `luftM` unter
    // der nahen Ebene der Kaskade (`_kaskadeFit`): der Radius ist (Tiefe des Empfängers unter ihr − `luftM`) · sonneTan/2, höchstens
    // `sucheM`. Ihr Mittel längs des Lichts in Metern (`anazhTiefeM`, orthographisch linear); dann der Vergleich wie r184-PCF
    // (5 Vogel-Punkte, gedreht je Bildpunkt), und die BREITE der Sonne legt sich auf die des Bodens: der Vergleich ist bilinear,
    // jeder Abgriff trägt die Rampe eines Texels (10–90 % 0,8 Texel, wie eine Scheibe vom Radius `rampeTexel`), Radien summiert
    // läge die Sonne in Quadratur auf ihr (Radeon, Prüfbühne, Mittag: Ego 0,503 cm je m statt 0,9); der Radius
    // √((Halbschatten/2 + Boden)² − Rampe²) mit Boden = √(filterTexel² + Rampe²) trägt Boden + Sonne auf ±1 % über 0–3 Texel und
    // am Kontakt genau `filterTexel` (schatten.K1#2: unter max(Halbschatten/2, Boden) trug der Boden jede Kante bis 4,9 m gleich breit). Bis w4-licht-uhr
    // suchte er im festen Umkreis `sucheM` (0,25 m): am Mittag ragte er über die Spitze eines kurzen Schattens hinaus, die Treffer
    // lagen tiefer am Werfer, der Abstand fiel bis 0,8 m zu kurz — der Zuwachs 0,484 statt 0,9 cm je m (GTX, takt24c). Ohne Suche
    // (k0 ab 15 m, k1: `sucheM` 0; WebGL2: GLSL lädt keine Tiefe aus sampler2DShadow, gate:webgl-probe W5) bleibt der Boden-Radius,
    // der r184-PCF. Box + Tiefe: `_kaskadeFit`.
    // DIE DREHUNG DER SCHEIBE ist das EINE Rauschen der Blende (`_ditherIGN`, Versatz 2: unkorreliert mit Blende und Ring) — sie dreht
    // mit der Phase der zeitlichen Auflösung (`uDitherT`), die Geschichte mittelt die Scheibe zum Halbschatten selbst (w21-laub-unten).
    // Bis hier drehte das Rauschen des r184-PCF am Pixel ohne Zeit (`interleavedGradientNoise(screenCoordinate)`, der einzige Zwilling
    // neben Blende, Laub-Versatz, Kontakt und Ausgabe-Dither, die alle mit der Phase drehen): das Korn des Halbschattens stand am
    // Schirm, und die ruhende Welt glitt beim Gehen darunter durch — jeder Schritt gab dem Pixel der Krone eine andere Drehung. Die
    // Unterseite trägt es ganz: ihr direktes Licht ist der Durchlass × Schatten (`_laubLichtModell`), im Halbschatten der Blätter
    // über ihr. Ohne zeitliche Auflösung steht die Phase (Holz kienspan wirft ohnehin keinen Schatten).
    _schattenFilter(i) {
        const T = THREE.TSL;
        const K = AnazhRealm.SCHATTEN_KASKADE;
        const je = (l) => l[Math.min(i, l.length - 1)];
        const sucheM = je(K.sucheM);
        return T.Fn(({ depthTexture, shadowCoord, shadow }, builder) => {
            const ref = (n, t) => T.reference(n, t, shadow).setGroup(T.renderGroup);
            const [box, karte] = [ref("anazhBoxM", "vec2"), ref("mapSize", "vec2")];
            const phi = this._ditherIGN(T, 2).mul(6.28318530718);
            const z = shadowCoord.z;
            const vogel = (k, r) => shadowCoord.xy.add(T.vogelDiskSample(k, 5, phi).mul(r));
            let r = T.vec2(je(K.filterTexel)).div(karte);
            if (sucheM > 0 && builder.renderer.backend.isWebGPUBackend === true) {
                const umgekehrt = builder.renderer.reversedDepthBuffer === true;
                const tiefe = ref("anazhTiefeM", "float");
                const kegel = (umgekehrt ? z.oneMinus() : z)
                    .mul(tiefe)
                    .sub(K.luftM)
                    .max(0)
                    .mul(K.sonneTan * 0.5)
                    .min(sucheM);
                const summe = T.float(0).toVar();
                const zahl = T.float(0).toVar();
                for (let k = 0; k < 5; k++) {
                    const d = T.textureLoad(
                        depthTexture,
                        vogel(k, T.vec2(kegel).div(box)).clamp(0, 1).mul(karte).min(karte.sub(1))
                    );
                    const wirft = umgekehrt ? d.greaterThan(z) : d.lessThan(z);
                    summe.addAssign(T.select(wirft, d, 0));
                    zahl.addAssign(T.select(wirft, 1, 0));
                }
                const abstand = z
                    .sub(summe.div(zahl.max(1)))
                    .abs()
                    .mul(tiefe);
                const halb = T.select(zahl.greaterThan(0), abstand.mul(K.sonneTan * 0.5).min(sucheM), 0);
                const boden = T.vec2(Math.hypot(je(K.filterTexel), K.rampeTexel)).div(karte);
                const q = T.vec2(halb).div(box).add(boden);
                r = q
                    .mul(q)
                    .sub(T.vec2(K.rampeTexel ** 2).div(karte.mul(karte)))
                    .sqrt();
            }
            let s = T.texture(depthTexture, vogel(0, r)).compare(z);
            for (let k = 1; k < 5; k++) s = s.add(T.texture(depthTexture, vogel(k, r)).compare(z));
            return s.mul(0.2);
        });
    }

    // DIE KARTEN-GRÖSSE aus der Texel-Dichte (einmal, am Standard-Bereich PERF_SHADOW_RANGE_MAX,
    // Bezugs-Seitenverhältnis `bezugAspekt`): die Scheibe des Referenz-Blicks (Kamera waagrecht, Licht im Zenit —
    // Breite = Frustum-Breite am fernen Rand, Tiefe = Scheiben-Tiefe, beide mit Fade-Saum) liegt in der FESTEN
    // Licht-Basis je nach Blickrichtung gedreht; ihre Box ist höchstens so lang wie ihre Diagonale (Drehung um 45°
    // gegen die Basis). Die Karte trägt diese längste Kante bei `texelM` — quadratisch, auf `karteRaster` Texel gerastet
    // (gedeckelt auf karteMax). Bis w28-preis-ort rundete sie auf die nächste Zweierpotenz: k1 und k2 lagen 7 % bzw. 12 % feiner
    // als ihr Gesetz und trugen dafür 2,6 MB Tiefe (2048² statt 1904² und 1840², Mess-Wiese Radeon). Eine Flächen-Regel (√(Breite·Tiefe)) gab k1 1024 und damit auf der langen Achse 0,84 m je Texel
    // statt 0,47 (gemessen 04.10., Prüfer W7): ferne Schatten in Blickbreite wurden 1,8-fach gröber als beim Addon.
    // Eine Eigenschaft des Inhalts, nie des Fensters (gate:schatten-werfer K5 nennt Kante und Texel je Kaskade).
    _kaskadenKarten(csm) {
        const K = AnazhRealm.SCHATTEN_KASKADE;
        const cam = csm.camera;
        const far = AnazhRealm.PERF_SHADOW_RANGE_MAX * AnazhRealm.SCHATTEN_FERN_FAKTOR;
        const br = [];
        csm.customSplitsCallback(csm.cascades, cam.near, far, br);
        const halb = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * K.bezugAspekt;
        const saum = [0, 1];
        const groessen = [];
        for (let i = 0; i < csm.lights.length; i++) {
            this._kaskadenSaum(br, i, csm.fade === true, saum);
            const dA = cam.near + saum[0] * (far - cam.near);
            const dB = cam.near + saum[1] * (far - cam.near);
            const texel = K.texelM[Math.min(i, K.texelM.length - 1)];
            const bedarf = Math.hypot(2 * halb * dB, dB - dA) / texel;
            const n = Math.min(K.karteMax, K.karteRaster * Math.ceil(Math.max(1, bedarf) / K.karteRaster));
            csm.lights[i].shadow.mapSize.set(n, n);
            groessen.push(n);
        }
        csm._anazhKarten = groessen;
        return groessen;
    }

    // DIE SCHLANKEN KARTEN-ZIELE: r184 legt jede Schatten-Karte als Render-Ziel mit rgba8-Farbe + depth24plus an
    // (ShadowNode.setupRenderTarget). Die Farbe liest der Schatten-Filter nur mit `renderer.shadowMap.transmitted` (aus) —
    // der Ziel-Zensus (`werkbank ziele`, 07.10., GTX 1060, Mess-Wiese, 12 Frames) nannte sie OHNE LESER: kaskade0:farbe
    // und kaskade1:farbe, je r8 2048² = 4 MB, geschrieben in k0/k1, gelesen von keinem Pass. Darum trägt die Karte auf
    // WebGPU KEINE Farbe: das Ziel behält sein Textur-Objekt (r184 liest Größe, Farbraum und Ton-Abbildung des Ziels daraus
    // — `Textures.updateRenderTarget` misst `textures[0]`, `currentColorSpace` liest `texture`), aber die GPU legt es nie an
    // (`updateTexture` überspringt es), und die Ziel-Daten tragen eine LEERE Farb-Liste: der Pass-Deskriptor baut keinen
    // Farb-Anhang, der Pipeline-Bau keine Farb-Ziele (eine reine Tiefen-Pipeline — ein Fragment-Ergebnis ohne Ziel verwirft
    // WebGPU), und Format und Farbraum des Kontexts sind auf der leeren Liste null (r184 las dort blind `textures[0]`, das
    // war der Grund für r8). Eine geteilte Farbe beider Kaskaden trug r184 nicht (W7: „Destroyed texture used in a submit")
    // — jetzt gibt es keine. Der WebGL2-Rückfall bindet `textures[0]` selbst an seinen Framebuffer: dort bleibt r8. Die Tiefe
    // trägt 16 bit (die enge Box spannt ≤ 650 m Licht-Tiefe: ≤ 1 cm je Stufe). Der Knoten baut sein Ziel durch diese Hülle —
    // Format, Name und die Farb-Freiheit stehen, bevor die GPU es je belegt. gate:vendor-anker pinnt jede gelesene r184-
    // Stelle, gate:ziel-zensus hält die Klasse, gate:schatten-werfer Z1 das Ziel.
    _kaskadenZiele(csm) {
        const rend = this.state.renderer;
        if (
            rend &&
            !rend._isHeadlessNull &&
            rend.backend &&
            rend.backend.isWebGPUBackend === true &&
            !rend.__anazhOhneFarbe
        ) {
            const T = rend._textures;
            const U = rend.backend.utils;
            if (
                !T ||
                typeof T.updateRenderTarget !== "function" ||
                typeof T.updateTexture !== "function" ||
                !U ||
                typeof U.getCurrentColorFormat !== "function" ||
                typeof U.getCurrentColorSpace !== "function"
            )
                this.log(
                    "KASKADEN-ZIELE: r184 Textures/Backend-Utils fehlen (Vendor-Drift) — die Karten tragen Farbe",
                    "ERROR"
                );
            else {
                const KEINE = Object.freeze([]);
                const zielRoh = T.updateRenderTarget;
                T.updateRenderTarget = function (ziel, stufe) {
                    const o = zielRoh.call(this, ziel, stufe);
                    if (ziel.__anazhOhneFarbe === true) this.get(ziel).textures = KEINE;
                    return o;
                };
                const texRoh = T.updateTexture;
                T.updateTexture = function (t, o) {
                    if (t.__anazhOhneGpu === true) return undefined;
                    return texRoh.call(this, t, o);
                };
                const formatRoh = U.getCurrentColorFormat;
                U.getCurrentColorFormat = function (ctx) {
                    return ctx.textures !== null && ctx.textures.length === 0 ? null : formatRoh.call(this, ctx);
                };
                const raumRoh = U.getCurrentColorSpace;
                U.getCurrentColorSpace = function (ctx) {
                    return ctx.textures !== null && ctx.textures.length === 0 ? null : raumRoh.call(this, ctx);
                };
                rend.__anazhOhneFarbe = true;
            }
        }
        const ohneFarbe = !!(rend && rend.__anazhOhneFarbe === true);
        const knoten = csm._shadowNodes || [];
        for (let i = 0; i < knoten.length; i++) {
            const sn = knoten[i];
            if (!sn || typeof sn.setupRenderTarget !== "function") {
                // laut statt still: ohne die r184-Stelle bliebe die Karte rgba8 + depth24plus (gate:vendor-anker pinnt
                // sie)
                this.log(`KASKADEN-ZIELE: Kaskade ${i} ohne ShadowNode.setupRenderTarget (Vendor-Drift)`, "ERROR");
                continue;
            }
            const roh = sn.setupRenderTarget;
            sn.setupRenderTarget = (shadow, builder) => {
                const z = roh.call(sn, shadow, builder);
                z.shadowMap.texture.format = THREE.RedFormat;
                z.shadowMap.texture.name = "kaskade" + i + ":farbe";
                if (ohneFarbe) {
                    z.shadowMap.__anazhOhneFarbe = true;
                    z.shadowMap.texture.__anazhOhneGpu = true;
                }
                z.depthTexture.type = THREE.UnsignedShortType;
                z.depthTexture.name = "kaskade" + i + ":tiefe";
                return z;
            };
        }
    }

    // DIE ZWEI KARTEN JE KASKADE (takt18, Gebot 7 — was steht, kostet nichts): bis hier zog eine Kaskade bei JEDER Regung ALLE
    // Werfer ihrer Box neu — am Markt Daetert (4496, 6.12. 22:38) zog die nahe in jedem Bild 279 Dinge, weil sich 89 Leiber regten
    // (≈ 14 µs je Ding und Durchgang am Haupt-Faden). Jetzt trägt jede Kaskade die KARTE DES STEHENDEN (`stehend`, eine Kopie ihrer
    // Tiefe): sie zieht nur, wenn ihre Schatten-Matrix sich ändert (die Box legt sich neu, die Sonne springt), die Sonne einen Texel
    // wandert, die Welt sich regt oder ein Werfer, der stand, sich als bewegt erweist (`_schattenTeilWacht`); jedes andere Bild
    // kopiert sie in die Karte und zeichnet NUR das Bewegte darauf (die Tiefe ohne Löschen, das Minimum beider ist die Vereinigung).
    // Wer bewegt ist, sagt EIN Gesetz am Pass (`_wurfBewegt`) — kein Buch trägt eine Zeile: jeder Werfer liegt in genau einer der
    // beiden Karten. Profi: Epic, UE 4.26 „Cached Shadow Maps“ (2020) — das Stehende gecacht, das Bewegliche je Bild auf die Kopie;
    // drei Punktlichter Shadow Depths 14,89 → 0,9 ms. Der WebGL2-Rückfall kopiert keine Tiefe: dort zieht die Kaskade wie bis hier.
    _kaskadenTeilen(csm) {
        const rend = this.state.renderer;
        const kopiert = !!(
            rend &&
            !rend._isHeadlessNull &&
            rend.backend &&
            rend.backend.isWebGPUBackend === true &&
            typeof rend.copyTextureToTexture === "function"
        );
        const knoten = csm._shadowNodes || [];
        csm.__anazhTeilen = true;
        if (!kopiert) return;
        const realm = this;
        for (let i = 0; i < knoten.length; i++) {
            const sn = knoten[i];
            if (!sn || typeof sn.renderShadow !== "function" || typeof sn.light === "undefined") {
                this.log(`KASKADEN-TEILEN: Kaskade ${i} ohne ShadowNode.renderShadow (Vendor-Drift)`, "ERROR");
                continue;
            }
            if (sn.__anazhTeilen) continue;
            sn.__anazhTeilen = true;
            const roh = sn.renderShadow;
            // der Name wird je Zug gelesen: ein heißer Tausch des Gesetzes greift ohne neue Kaskade, ein Rückbau zieht wie r184
            sn.renderShadow = function (frame) {
                if (typeof realm._kaskadeZeichne !== "function") return roh.call(sn, frame);
                return realm._kaskadeZeichne(sn, i, roh, frame);
            };
        }
    }

    // DAS BEWEGTE (`_kaskadenTeilen`): ein Leib mit Knochen, ein Stoff mit Wind (`baumWind`, die Krone und ihr Zwilling schwingen in
    // der Lage des Schatten-Stoffs) oder ein Werfer, der in der Karte des Stehenden lag und seither wanderte (`__wurfBewegt`).
    _wurfBewegt(o) {
        if (o.isSkinnedMesh === true || o.__wurfBewegt === true) return true;
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        return !!(m && m.userData && m.userData.baumWind);
    }

    // DER STAND DER ZWEI KARTEN: je Kaskade die Karte des Stehenden (`tiefe`), ihre Schatten-Matrix, die Werfer, die sie trägt
    // (`werfer` und je Werfer `zahl`: Lage, Drehung, Versionen von Instanzen und Lage-Attribut, Zahl, Sicht), und `schmutzig`
    // (ein Werfer in ihr wanderte); `voll`/`bewegt` zählen die Züge.
    _schattenTeil() {
        const T =
            this._schattenTeilS ||
            (this._schattenTeilS = { karte: [], voll: 0, bewegt: 0, bewegtZahl: 0, wandert: 0, weltRuck: 0, menge: 0 });
        if (!T.grund) T.grund = {}; // ein Stand vor takt26 (heißer Tausch) zählt die Gründe ab jetzt
        return T;
    }

    // DER GRUND JE VOLLEM ZUG (takt26, `_kaskadeZeichne`): warum die Karte des Stehenden der Kaskade i neu zog — `neu` (keine Karte),
    // `groesse` (die Karte wechselte die Größe), die Notiz der schmutzigen Karte (`wandert` ein stehender Werfer ging, `ruck` die
    // Welt rückte, `menge` die Menge ihrer Werfer änderte sich), `sonne` (die Kaskade nahm die neue Sonne, `_kaskadenPassen`), `box`
    // (die Box legte sich neu: die Scheibe lief aus ihr, ein Werfer stieg über sie), `alle` (alle Karten
    // neu, `_schattenAlleNeu`), `takt` (ein Zug ohne Notiz des Takts). Der Zähler lebt im Stand der zwei Karten, nie an der Welt.
    _schattenVollGrund(K, sh, nurBewegt, matrixNeu, dt) {
        if (!K.tiefe) return "neu";
        if (K.tiefe.image.width !== dt.image.width || K.tiefe.image.height !== dt.image.height) return "groesse";
        if (K.schmutzig) return K.warum || "menge";
        if (matrixNeu) return sh.__fitGrund || "box";
        return (!nurBewegt && sh.__vollGrund) || "takt";
    }

    // DER STAND DES SCHATTENS JE BILD (takt26, `bild_kosten.schatten`): das letzte Fenster von `SCHATTEN_FENSTER_MS` — volle und
    // kopierte Züge je Sekunde und je Bild, die Gründe der vollen je Sekunde und der häufigste beim Namen. Das Fenster rollt im Takt
    // (`_loopShadowUpdate`), dieser Leser rechnet nichts.
    _schattenTeilStand() {
        const T = this._schattenTeilS;
        return (T && T.fensterLetzt) || null;
    }

    // DAS FENSTER ROLLT (`_loopShadowUpdate`, je Bild eine Prüfung): nach `SCHATTEN_FENSTER_MS` die Zähler seit dem Anfang des
    // Fensters → `fensterLetzt`, und ein neues beginnt
    _schattenFensterTakt(T, bild) {
        const jetzt = performance.now();
        const F = T.fenster;
        if (!F) {
            T.fenster = { t: jetzt, bild, voll: T.voll, bewegt: T.bewegt, grund: Object.assign({}, T.grund) };
            return;
        }
        const ms = jetzt - F.t;
        if (ms < AnazhRealm.SCHATTEN_FENSTER_MS) return;
        const s = ms / 1000,
            bilder = Math.max(1, bild - F.bild);
        const r2 = (x) => Math.round(x * 100) / 100;
        const je = {};
        let top = null;
        for (const g of Object.keys(T.grund)) {
            const n = T.grund[g] - (F.grund[g] | 0);
            if (n <= 0) continue;
            je[g] = r2(n / s);
            if (!top || je[g] > je[top]) top = g;
        }
        T.fensterLetzt = {
            s: r2(s),
            bilder,
            voll_s: r2((T.voll - F.voll) / s),
            kopiert_s: r2((T.bewegt - F.bewegt) / s),
            voll_bild: r2((T.voll - F.voll) / bilder),
            kopiert_bild: r2((T.bewegt - F.bewegt) / bilder),
            grund: top,
            gruende_s: je,
        };
        F.t = jetzt;
        F.bild = bild;
        F.voll = T.voll;
        F.bewegt = T.bewegt;
        F.grund = Object.assign({}, T.grund);
    }

    // EIN ZUG EINER KASKADE (die Hülle um r184 `ShadowNode.renderShadow`, gate:vendor-anker): `__nurBewegt` setzt der Takt
    // (`_loopShadowUpdate`), wenn nichts Stehendes sich als geändert meldete — gilt die Karte des Stehenden (gleiche Matrix, gleiche
    // Größe), wird sie kopiert und nur das Bewegte gezeichnet; sonst zieht das Stehende, wird gesichert, und das Bewegte folgt.
    // DIE MENGE IST IHR EIGENER ZEUGE (takt19): der Zug des Bewegten sieht in seiner Liste auch jedes Stehende der Box (r184 projiziert
    // die ganze Szene, die Funktion filtert) — dieselbe Matrix heißt dieselbe Box, also muss es genau die Menge der Karte sein. Ein
    // Stehendes, das sie nicht trägt (ein neuer Stand, ein Chunk, eine Stufe, die umschaltet), zeichnet dieser Zug gleich mit, eines,
    // das fehlt (verborgen, fortgenommen), zählt die Liste — beides macht die Karte schmutzig, und der nächste Zug zieht sie voll.
    // Damit fällt die Welt-Regung als Grund (`L.vollRegung`): am Markt Daetert (4496, 7.12. 00:19) regte sich die Welt in 20 von
    // 40 Bildern (Streu, Wiese, Feld weit außerhalb jeder Box) und jede Regung zog alle drei Karten voll — 19 volle Züge gegen 4 kopierte.
    _kaskadeZeichne(sn, i, roh, frame) {
        const R = frame.renderer;
        const sh = sn.shadow;
        const T = this._schattenTeil();
        const nurBewegt = sh.__nurBewegt === true;
        sh.__nurBewegt = false;
        sh.updateMatrices(sn.light);
        const dt = sn.shadowMap.depthTexture;
        const K =
            T.karte[i] ||
            (T.karte[i] = {
                tiefe: null,
                matrix: new Float64Array(16).fill(NaN),
                werfer: [],
                zahl: [],
                bezug: [],
                satz: new Set(),
                schmutzig: false,
            });
        if (!K.satz) [K.satz, K.bezug, K.schmutzig] = [new Set(), [], true]; // eine Karte vor takt19 (heißer Tausch) zieht einmal voll
        const me = sh.matrix.elements;
        let matrixNeu = false;
        for (let j = 0; j < 16; j++)
            if (me[j] !== K.matrix[j]) {
                matrixNeu = true;
                break;
            }
        const gilt =
            nurBewegt &&
            !matrixNeu &&
            !K.schmutzig &&
            !!K.tiefe &&
            K.tiefe.image.width === dt.image.width &&
            K.tiefe.image.height === dt.image.height;
        const grund = gilt ? null : this._schattenVollGrund(K, sh, nurBewegt, matrixNeu, dt);
        sh.__fitGrund = null;
        sh.__vollGrund = null;
        const fn = R.getRenderObjectFunction();
        const klar = R.autoClear;
        try {
            if (!gilt) {
                const W = K.werfer,
                    Z = K.zahl,
                    B = K.bezug,
                    S = K.satz;
                W.length = 0;
                Z.length = 0;
                B.length = 0;
                S.clear();
                R.setRenderObjectFunction((o, s, c, g, m, gr, l, cl, p) => {
                    if (this._wurfBewegt(o)) return;
                    W.push(o);
                    S.add(o);
                    this._wurfZahl(o, Z, B);
                    fn(o, s, c, g, m, gr, l, cl, p);
                });
                roh.call(sn, frame);
                R.copyTextureToTexture(dt, this._kaskadeStehendTiefe(K, dt, i));
                K.matrix.set(me);
                K.schmutzig = false;
                K.warum = null;
                T.voll++;
                T.grund[grund] = (T.grund[grund] | 0) + 1;
            } else {
                R.copyTextureToTexture(K.tiefe, dt);
                T.bewegt++;
            }
            let n = 0,
                steh = 0,
                fremd = 0;
            const S = K.satz;
            R.autoClear = false;
            R.setRenderObjectFunction((o, s, c, g, m, gr, l, cl, p) => {
                if (!this._wurfBewegt(o)) {
                    if (!gilt) return;
                    steh++;
                    if (S.has(o)) return;
                    fremd++; // ein Stehendes, das die Karte nicht trägt: es wirft schon in diesem Bild
                }
                n++;
                fn(o, s, c, g, m, gr, l, cl, p);
            });
            roh.call(sn, frame);
            T.bewegtZahl = n;
            if (gilt && (fremd > 0 || steh !== K.werfer.length)) {
                K.schmutzig = true;
                K.warum = "menge";
                T.menge = (T.menge | 0) + 1;
            }
        } finally {
            R.setRenderObjectFunction(fn);
            R.autoClear = klar;
        }
    }

    // DIE KARTE DES STEHENDEN (`_kaskadeZeichne`): die Tiefe in Größe und Art der Kaskade, neu nur, wenn ihre Größe wechselt. Der
    // EINE Ort, an dem der Zug baut — so tauscht `_kaskadeZeichne` heiß (die Regel der Fäden nennt nur geänderte Bauer, takt19).
    _kaskadeStehendTiefe(K, dt, i) {
        if (!K.tiefe || K.tiefe.image.width !== dt.image.width || K.tiefe.image.height !== dt.image.height) {
            if (K.tiefe) K.tiefe.dispose();
            K.tiefe = new THREE.DepthTexture(dt.image.width, dt.image.height);
            K.tiefe.type = dt.type;
            K.tiefe.name = "kaskade" + i + ":stehend";
        }
        return K.tiefe;
    }

    // DIE SPUR EINES STEHENDEN WERFERS (`_kaskadeZeichne` → `_schattenTeilWacht`): Lage (12–14), Drehung (0, 2, 8), die Version
    // der Instanz-Matrizen, die des Lage-Attributs, die Zahl der Instanzen, die Sicht, der Zeichen-Bereich (Anfang, Zahl) und die
    // Version des Index — `WURF_SPUR` Zahlen je Werfer; dazu `WURF_BEZUG` Dinge (Geometrie, Lage-Attribut, Instanz-Matrizen),
    // die nur ihre Identität verraten (ein neues Attribut beginnt wieder bei Version 0). Seit takt19 trägt die Spur ALLEIN, was
    // an einem Werfer der Karte geschieht — die Welt-Regung (`_weltRegt`, jedes zweite Bild am Markt) liest sie nicht mehr.
    _wurfZahl(o, Z, B) {
        const e = o.matrixWorld.elements;
        const im = o.instanceMatrix || null;
        const g = o.geometry || null;
        const pa = g && g.attributes ? g.attributes.position || null : null;
        const dr = g && g.drawRange;
        Z.push(
            e[12],
            e[13],
            e[14],
            e[0] + 3 * e[2] + 7 * e[8],
            im ? im.version : 0,
            pa ? pa.version : 0,
            o.count | 0,
            o.visible && o.parent ? 1 : 0,
            dr ? dr.start : 0,
            dr ? dr.count : 0,
            g && g.index ? g.index.version : 0
        );
        B.push(g, pa, im);
    }

    // DIE WACHE DES STEHENDEN (je Bild, vor dem Takt): ein Werfer in der Karte des Stehenden, dessen Spur sich änderte, ist bewegt —
    // er verlässt sie für immer (`__wurfBewegt`), und die Karte zieht neu (`schmutzig`), damit kein Schatten steht, wo er ging. Rückt
    // in einem Bild mehr als ein Viertel der Werfer (das Welt-Raster rückt, die Welt baut um), ist das ein Ruck der Welt, kein Gang:
    // die Karte zieht neu, niemand wird bewegt. Kosten: vierzehn Vergleiche je Werfer (am Markt ≈ 60 Werfer in drei Karten).
    _schattenTeilWacht() {
        const T = this._schattenTeilS;
        if (!T) return null;
        // die Notiz-Felder der Wache leben im Stand der zwei Karten (`_schattenTeil`), nie an der Welt: die Wache baut nichts, ihr
        // heißer Tausch braucht keinen Faden (takt19: `this._schattenTeilNeu = []` hielt Werfer und las sich als Bauer ohne Faden)
        const neu = T.neu || (T.neu = []);
        const Zj = T.zj || (T.zj = []);
        const Bj = T.bj || (T.bj = []);
        const NZ = AnazhRealm.WURF_SPUR,
            NB = AnazhRealm.WURF_BEZUG;
        for (let i = 0; i < T.karte.length; i++) {
            const K = T.karte[i];
            if (!K || K.schmutzig || !K.werfer.length || !K.bezug) continue;
            neu.length = 0;
            const W = K.werfer,
                Z = K.zahl,
                B = K.bezug;
            for (let j = 0; j < W.length; j++) {
                Zj.length = 0;
                Bj.length = 0;
                this._wurfZahl(W[j], Zj, Bj);
                const b = j * NZ,
                    c = j * NB;
                let anders = false;
                for (let q = 0; !anders && q < NZ; q++) anders = Zj[q] !== Z[b + q];
                for (let q = 0; !anders && q < NB; q++) anders = Bj[q] !== B[c + q];
                if (anders) neu.push(W[j]);
            }
            if (!neu.length) continue;
            K.schmutzig = true;
            if (neu.length > Math.max(8, W.length / 4)) {
                K.warum = "ruck";
                T.weltRuck++;
                continue;
            }
            K.warum = "wandert";
            for (const o of neu)
                if (o.__wurfBewegt !== true && o.visible && o.parent) {
                    o.__wurfBewegt = true;
                    T.wandert++;
                }
        }
        return T;
    }

    // DIE WURF-EBENE (K72): der Wurf eines Knotens IST ein Bit seiner Ebenen — `castShadow` liest und schreibt das Bit
    // SHADOW_TWIN_LAYER (ein Accessor am Prototyp von THREE.Object3D; r184 weist `castShadow` im Konstruktor NACH den Ebenen
    // zu, `copy` beide, gate:vendor-anker), und die Schatten-Kamera sieht NUR diese Ebene (Licht-Setup). r184 testet die
    // Ebene in `_projectObject` VOR Frustum, Liste und Sortierung: ein Nicht-Werfer kostet den Kaskaden-Render einen Ebenen-
    // Test statt Projektion, Fassade, Listen-Platz, Sortier-Schritt und den Ruf der Schatten-Funktion, die ihn erst dort
    // verwarf. Befund 15.10. (Radeon, Zerlegung je Kaskaden-Render, Third): Genesis k0 72 Nicht-Werfer neben 42 Werfern in
    // der Liste, k1 47 neben 8; Wiese 39–48. Der Zwilling ist ein Werfer ohne Ebene 0 (nur die Kaskaden sehen ihn); wer die
    // Ebenen des Auges schaltet, lässt das Wurf-Bit stehen. Ein eigenes Wurf-Feld neben der Ebene gibt es nicht: der
    // Accessor steht, bevor die Welt ihren ersten Knoten baut (Konstruktor), gate:schatten-werfer W10 nennt jeden Knoten der
    // Szene, der ein eigenes Feld trägt oder für die Kaskade gesehen ≠ wirft ist.
    // JEDES LICHT liegt auf der Wurf-Ebene, sein `castShadow` ist sein eigenes Wort (`_wurfLicht`): r184 hält EINEN Lichter-
    // Knoten je Szene (`Lighting.getNode(scene)`, gate:vendor-anker), und der Schatten-Pass läuft MITTEN im Hauptbild — sähe
    // die Kaskade ein anderes Licht-Set als das Auge, setzte ihr Pass den geteilten Knoten um, und alles danach Gezeichnete
    // verlöre die übrigen Lichter (gate:ego-schatten 15.10.: die Bühne ohne ihr Umgebungslicht, Boden 145 → 98).
    static _wurfEbene() {
        const P = THREE.Object3D.prototype;
        const d = Object.getOwnPropertyDescriptor(P, "castShadow");
        if (d && typeof d.get === "function") return;
        const W = 1 << AnazhRealm.SHADOW_TWIN_LAYER;
        Object.defineProperty(P, "castShadow", {
            configurable: true,
            enumerable: true,
            get() {
                return (this.layers.mask & W) !== 0;
            },
            set(v) {
                const l = this.layers;
                l.mask = (v ? l.mask | W : l.mask & ~W) >>> 0;
            },
        });
        Object.defineProperty(THREE.Light.prototype, "castShadow", {
            configurable: true,
            enumerable: true,
            get() {
                return this._wurfLicht === true;
            },
            set(v) {
                this._wurfLicht = !!v;
                this.layers.mask = (this.layers.mask | W) >>> 0;
            },
        });
    }

    // Kaskaden-Index einer Schatten-Kamera (die EINE Map ohne CSM = 0), sonst −1.
    _schattenKameraIndex(kamera) {
        const csm = this.state.csmNode;
        if (csm && csm.lights)
            for (let i = 0; i < csm.lights.length; i++)
                if (csm.lights[i].shadow && csm.lights[i].shadow.camera === kamera) return i;
        const dl = this.state.directionalLight;
        if (dl && dl.shadow && dl.shadow.camera === kamera) return 0;
        // die Würfel-Kamera des Wurfs (`_lichtWurf`) ist der Schatten-Pass hinter den Kaskaden
        const W = this._lichtWurfK;
        if (W && W.licht.shadow.camera === kamera)
            return csm && csm.lights && csm.lights.length ? csm.lights.length : 1;
        return -1;
    }

    // DER SCHATTEN-TAKT je Kaskade (04.10., echte GPU): r184 liest `renderer.shadowMap.needsUpdate` NICHT — der
    // EINE Leser ist `ShadowNode.updateBefore` mit `shadow.needsUpdate || shadow.autoUpdate` je Licht, und
    // `LightShadow.autoUpdate` (true) reist in jede CSM-Kaskade. Der alte Cache (V18.264) schrieb ins Leere: beide
    // Kaskaden renderten JEDEN Frame (Profil: updateShadow ~9,5 ms CPU je Frame). Hier fährt der Takt die echten
    // Leser: die NAHE Kaskade rendert jeden `nahMax`-ten Frame (laufende Tiere werfen nah), die FERNE im
    // `fernFaktor`-fachen Takt des Regler-Intervalls (höchstens so dicht wie die nahe); ein Sonnen-Sprung erzwingt
    // alle. JE FRAME HÖCHSTENS EINE KASKADE (1410-3): unter Regler voll renderte die nahe JEDEN Frame und jeder dritte
    // trug beide — der CPU-Takt eines Frames mit zwei Schatten-Renders hob den p95 (ABAB OMEN GTX, Regler voll, CPU-Takt p95:
    // Wiese Ego 6,0 → 5,8 · Third 6,7 → 6,4 · Genesis Ego 6,8 → 6,3 · Third 8,4 → 7,5 ms; GPU und Frame gleich). Eine
    // fällige Kaskade wartet hinter der Vor-Kaskade dieses Frames auf den
    // nächsten; die nahe Phase und die ferne wechseln. Ohne CSM trägt das Haupt-Licht die EINE Map im Nah-Takt.
    // Eine übersprungene Kaskade bleibt konsistent: `shadow.updateMatrices` läuft nur in `renderShadow`
    // (Vendor-Anker), die Matrix gehört zur Map.
    _loopShadowUpdate() {
        if (this.state._traaR) this._bewegungTakt(true); // der Stempel des Bilds vor seinem ersten Pass
        const r = this.state.renderer;
        if (!r || !r.shadowMap) return;
        const dl = this.state.directionalLight;
        const frame = (this._shadowFrame = (this._shadowFrame || 0) + 1);
        if (!this._shadowLast) this._shadowLast = { sx: 0, sy: 0, sz: 0, k: [] };
        const L = this._shadowLast;
        const sx = dl ? dl.position.x : 0,
            sy = dl ? dl.position.y : 0,
            sz = dl ? dl.position.z : 0;
        // `sunMoved` fängt nur den DISKRETEN Sprung (manueller Tageszeit-Wechsel, Δ² ≥ 10³): die Sonnen-Position
        // (focus + sunDir·200) trägt auch die Tag-Nacht-Drift (Δ² ~1e-3/Frame), die der Takt ohnehin mitnimmt.
        const sunMoved = (sx - L.sx) ** 2 + (sy - L.sy) ** 2 + (sz - L.sz) ** 2 > 4.0;
        if (sunMoved) {
            L.sx = sx;
            L.sy = sy;
            L.sz = sz;
        }
        const T = AnazhRealm.SCHATTEN_TAKT;
        const minInterval = Math.max(1, Math.round(this.state._shadowMinInterval || 1));
        const csm = this.state.csmNode;
        const lichter = csm && csm.lights && csm.lights.length ? csm.lights : dl ? [dl] : [];
        // DIE KOSTEN AN DER ÄNDERUNG (Gebot 7): bewegt sich die Kamera (Gang, Drehung, die Kamera folgt dem Spieler), folgt
        // die nahe Kaskade jedem Frame im Regler-Takt und beide dürfen in einen Frame — der Schatten des gehenden Spielers
        // stünde sonst jeden zweiten Frame einen Frame zurück. In Ruhe gilt je Frame höchstens eine Kaskade. Gemessen in
        // EINER Sitzung (Genesis Third): stehend CPU-Takt p50/p95 5,7/7,4 → 5,25/6,95 ms (die Kamera in 0 von 2 700 Frames
        // bewegt), gehend und drehend gleich — dort gilt das Gesetz vor 1410-3 (p95 21,7 gegen 22,6/23,1 ms).
        const cam = this.state.camera;
        const me = cam && cam.matrixWorld ? cam.matrixWorld.elements : null;
        let bewegt = false;
        if (me) {
            const alt = L.kamera || (L.kamera = new Float64Array(16).fill(NaN));
            for (let j = 0; j < 16; j++)
                if (!(Math.abs(me[j] - alt[j]) <= AnazhRealm.SCHATTEN_RUHE_EPS)) {
                    bewegt = true;
                    break;
                }
            alt.set(me);
        }
        // DER LEIB ZIEHT SEINEN SCHATTEN (Gesetz statt Takt): der Takt oben trägt die Änderung ohne Namen (der Wind der Kronen und
        // des Haars lebt in der Lage des Schatten-Stoffs, die Drift der Sonne); ein Leib nennt seine. Hat sich seit dem letzten Zug
        // der Kaskade die Wurzel eines Leibs in ihrer Box (Radius der Bind-Pose um die Wurzel, jetzt oder am Anker) oder seine Pose
        // (`__poseWeg`, das Skelett-Gesetz in koerper-leib) um mehr als einen Texel bewegt, zieht sie IN DIESEM Bild — ein
        // stehendes Rudel zieht keinen Zug, ein laufender Fuchs jeden nötigen. Bis hier lief der Schatten eines Tiers bei 3,1 m/s
        // bis 0,25 m hinter dem Leib (GTX 1050, Herde in der stehenden Welt: Mittel 0,01–0,06 m, p95 0,05–0,15 m).
        const leiber = AnazhRealm._knochenLebend;
        AnazhRealm._schattenBild = frame;
        if (leiber) for (const [sk, b] of leiber) if (frame - b > 2 || !sk.__wurzel) leiber.delete(sk);
        // DER LEIB, DER GEHT, NIMMT SEINEN SCHATTEN MIT (Koordinator 6.12., takt9 am Markt Daetert: „Pferde-Schatten ohne Pferd“):
        // die Karte einer fernen Kaskade zieht an der Änderung (unten) — ein Leib, der sich regt, nennt sie; einer, der aus dem
        // Bild GEHT (seine Gruppe unsichtbar: das Gespann eines Wagens jenseits seines Cull-Radius; aus der Szene genommen),
        // nannte nichts mehr, und die Kaskade trug seinen Schatten weiter, bis die Sonne einen Texel wanderte. Jedes Skelett, das
        // eine Kaskade verankerte (`leibAnker`), steht in `L.anker`; ist es nicht mehr im Bild (`_schattenLeibImBild`), zieht
        // jede Kaskade, die seinen Anker trägt (`L.geht`), einmal — ruht es nur außer Blick (sichtbar, ungezeichnet), bleibt es.
        const anker = L.anker || (L.anker = new Map());
        const geht = L.geht || (L.geht = new Map());
        for (const sk of anker.keys())
            if (!(leiber && leiber.has(sk)) && !this._schattenLeibImBild(sk.__wurzel)) {
                anker.delete(sk);
                if (sk.__schattenAnker) geht.set(sk, sk.__schattenAnker.slice());
            }
        const wv = this._schattenLeibV || (this._schattenLeibV = new THREE.Vector3());
        const wurzelAn = (R) =>
            R.parent ? wv.copy(R.position).applyMatrix4(R.parent.matrixWorld) : wv.copy(R.position);
        // DER LEIB ZIEHT NUR DIE KASKADE, DIE SEINEN SCHATTEN LIEST: ein Empfänger liest die Kaskade i nur in ihrer Tiefen-Scheibe
        // (`_kaskadenSaum`, die Wahl des Addon-Shaders mit dem Fade-Saum). Liegt der Schatten-Fleck eines Leibs (die Tiefe der
        // Wurzel ± Leib-Radius + der Wurf zum Boden, Länge 2·r / Sonnen-Höhe) jetzt und am Anker außerhalb dieser Scheibe, liest
        // ihn dort kein Pixel — die Box der fernen Kaskade (330 m, 836 m) enthält den Leib vor der Kamera immer und zog sie in
        // JEDEM Bild (4496 18:40, sieben Leiber: k = [10634, 10633, 10633] bei Bild 10634; ein Zug der Kaskade 2,5–2,8 ms). Die
        // Profis zeichnen die fernen Kaskaden nur bei Änderung (CRYENGINE „Cached Shadows“: ab `r_ShadowsCache` 1|2 einmal
        // gezeichnet, neu erst beim Umzentrieren, Schatten > 16 km „almost no cost“) — hier das Gesetz der Änderung je Leib.
        const scheiben = csm && csm.breaks && csm.breaks.length === lichter.length ? csm : null;
        const kc = scheiben && scheiben.camera;
        const kNah = kc ? kc.near : 0;
        const kSpanne = kc ? Math.max(1e-3, Math.min(kc.far, scheiben.maxFar) - kNah) : 1;
        const sonneHoch = dl
            ? Math.max(
                  0.1,
                  (dl.position.y - dl.target.position.y) / Math.max(1e-6, dl.position.distanceTo(dl.target.position))
              )
            : 1;
        const saum = this._schattenSaum || (this._schattenSaum = [0, 1]);
        // liegt der Fleck eines Leibs (Wurzel q, Radius m) in der Scheibe `saum` der Kaskade? (normierte Linear-Tiefe)
        const imSaum = (q, m) => {
            const e = kc.matrixWorldInverse.elements;
            const d = -(e[2] * q.x + e[6] * q.y + e[10] * q.z + e[14]) - kNah;
            const w = m * (1 + 2 / sonneHoch);
            return (d + w) / kSpanne >= saum[0] && (d - w) / kSpanne <= saum[1];
        };
        const leibRegt = (i, c, texel) => {
            if (kc) this._kaskadenSaum(scheiben.breaks, i, scheiben.fade === true, saum);
            for (const sk of leiber.keys()) {
                const a = sk.__schattenAnker && sk.__schattenAnker[i];
                if (!a) return true;
                const R = sk.__wurzel;
                const s = R.matrixWorld.getMaxScaleOnAxis();
                const p = wurzelAn(R);
                if (
                    (p.x - a.x) ** 2 + (p.y - a.y) ** 2 + (p.z - a.z) ** 2 <= texel * texel &&
                    (sk.__poseWeg - a.w) * s <= texel
                )
                    continue;
                const m = sk.__leibR * s;
                if (kc && !imSaum(p, m) && !imSaum(a, m)) continue;
                const drin = (q) => q.x >= c.left - m && q.x <= c.right + m && q.y >= c.bottom - m && q.y <= c.top + m;
                if (
                    drin(p.applyMatrix4(c.matrixWorldInverse)) ||
                    drin(wv.set(a.x, a.y, a.z).applyMatrix4(c.matrixWorldInverse))
                )
                    return true;
            }
            return false;
        };
        const leibAnker = (i) => {
            for (const sk of leiber.keys()) {
                const A = sk.__schattenAnker || (sk.__schattenAnker = []);
                const p = wurzelAn(sk.__wurzel);
                A[i] = { x: p.x, y: p.y, z: p.z, w: sk.__poseWeg };
                if (sk.bones) anker.set(sk, true); // (ein Skelett; der Wurf des Satzes trägt sein eigenes Gesetz)
            }
        };
        // trägt die Kaskade i den Anker eines Leibs, der ging (`L.geht`)? Sein Fleck in ihrer Scheibe und Box wie oben
        const gehtRegt = (i, c) => {
            if (kc) this._kaskadenSaum(scheiben.breaks, i, scheiben.fade === true, saum);
            for (const [sk, A] of geht) {
                const a = A[i];
                if (!a) continue;
                const m = (sk.__leibR || 0) * ((sk.__wurzel && sk.__wurzel.scale.x) || 1);
                if (kc && !imSaum(a, m)) continue;
                const q = wv.set(a.x, a.y, a.z).applyMatrix4(c.matrixWorldInverse);
                if (q.x >= c.left - m && q.x <= c.right + m && q.y >= c.bottom - m && q.y <= c.top + m) return true;
            }
            return false;
        };
        // DIE FERNE ZIEHT AN DER ÄNDERUNG, NIE AM ZÄHLER (same.preis S1): am ruhenden Auge zog jede ferne Kaskade (k ≥ 1) alle
        // `max(nahMax, Regler-Intervall) · fernFaktor` Bilder — 4496 am Dorf, Radeon 890M, 6 s: k1 8-mal und k2 9-mal in 137 Bildern,
        // das zweite Bild danach im Mittel 50,5 / 53,6 statt 44 ms (12 % der Bilder trugen den Zug). Ihre Karte ändert sich am
        // stehenden Auge nur, wenn (a) die Welt sich regt (`_weltRegung` · `_bauRegung` · `_karteRegung`: jeder Schreiber eines
        // Werfers weckt sie), (b) die Sonne so weit wanderte, dass ein Schatten am längsten Licht-Weg der Box (`weg`, `_kaskadeFit`)
        // um einen Texel wandert (Winkel · weg ≥ texel), oder (c) ein Leib in ihr regt / die Sonne springt (unten). Am Tag von
        // 60 min (0,1°/s) zieht k2 so alle ≈ 2 s statt alle 0,5 s; die tiefe Sonne (langer Weg) zieht von selbst öfter.
        // Profi: CRYENGINE „Cached Shadows“ (r_ShadowsCache 1|2) zeichnet die fernen Kaskaden einmal und neu nur bei Änderung, > 16 km Schatten „at almost no cost“.
        const regung = (this._weltRegung | 0) + (this._bauRegung | 0) + (this._karteRegung | 0);
        const sLen = dl ? Math.max(1e-6, dl.position.distanceTo(dl.target.position)) : 1;
        const su = dl ? (sx - dl.target.position.x) / sLen : 0,
            sv = dl ? (sy - dl.target.position.y) / sLen : 1,
            sw = dl ? (sz - dl.target.position.z) / sLen : 0;
        if (!L.sonne) [L.sonne, L.regung, L.seit] = [[], [], []];
        const fits = scheiben && csm._anazhFit;
        let gerendert = false;
        // DAS STEHENDE ZIEHT NUR AN SEINER ÄNDERUNG (takt18, `_kaskadenTeilen`): ein Zug, den nur Leiber (`regt`, `ging`) oder der
        // Takt der nahen Kaskade rufen, kopiert die Karte des Stehenden und zeichnet nur das Bewegte (`__nurBewegt`); VOLL zieht sie,
        // wenn die Sonne springt, ein stehender Werfer wanderte (`_schattenTeilWacht`), die Menge ihrer Werfer sich änderte
        // (`_kaskadeZeichne`) oder ihre Matrix neu ist (die Box legte sich neu, die Sonne wanderte einen Texel IHRER Karte,
        // `_kaskadenPassen`). Damit fällt der Leib-Takt der fernen (takt16,
        // `SCHATTEN_TAKT.leib`, „auf Zweien“): ein Leib-Zug kostet nur noch das Bewegte, jede Kaskade folgt ihm in jedem Bild.
        if (csm && csm._shadowNodes && csm._shadowNodes.length && !csm.__anazhTeilen) this._kaskadenTeilen(csm); // eine Kaskade vor diesem Gesetz
        // VOLL zieht eine Kaskade, wenn ihre Karte schmutzig ist; jeden anderen Zug entscheidet ihre Matrix (`_kaskadeZeichne`:
        // gleiche Matrix → Kopie + Bewegtes) — die Sonne der Kaskade wandert nur in ihren eigenen Stufen (`_kaskadenPassen`: ein
        // Sprung der Sonne legt dort die Box neu, die neue Matrix zieht voll), die Welt-Regung liest die Karte nicht mehr (die Menge
        // im Zug des Bewegten ist ihr Zeuge). Der Sprung der Licht-Lage (`sunMoved`) zieht nur noch den Zug, nie die Karte: am Markt
        // (4496, 7.12. 02:42) zog er ≈ 0,7–1 volle Züge je s mit DERSELBEN Matrix (`bild_kosten.schatten` Grund „sprung“).
        const teil = this._schattenTeilWacht();
        if (teil && teil.grund) this._schattenFensterTakt(teil, frame);
        const vollNoetig = (i) => !!(teil && teil.karte[i] && teil.karte[i].schmutzig);
        for (let i = 0; i < lichter.length; i++) {
            const sh = lichter[i].shadow;
            if (!sh) continue;
            sh.autoUpdate = false;
            const takt = bewegt
                ? i === 0
                    ? Math.min(T.nahMax, minInterval)
                    : minInterval * T.fernFaktor
                : i === 0
                  ? T.nahMax
                  : Math.max(T.nahMax, minInterval) * T.fernFaktor;
            const alter = frame - (L.k[i] != null ? L.k[i] : -1e9);
            let faellig = !(alter < takt);
            const fit = i > 0 && !bewegt && fits ? fits[i] : null;
            if (faellig && fit && L.sonne[i] && L.regung[i] === regung && fit.weg >= 0 && fit.texelMin > 0) {
                const s0 = L.sonne[i];
                const winkel = Math.acos(Math.min(1, s0[0] * su + s0[1] * sv + s0[2] * sw));
                // erst die Stufe IHRER Sonne (`_sonneStufeM`) — darunter hält `_kaskadenPassen` ihre Basis, ein Zug kopierte dieselbe Karte
                faellig = winkel * fit.weg >= this._sonneStufeM(fit, i);
            }
            // fällig seit: eine ferne Kaskade am ruhenden Auge wartet höchstens einen Takt hinter dem Zug der nahen
            if (!faellig) L.seit[i] = null;
            else if (L.seit[i] == null) L.seit[i] = frame;
            const wartet = fit ? frame - L.seit[i] : alter - takt;
            // DIE FERNE VERHUNGERT NIE: ziehen Leiber die nahen Kaskaden in jedem Bild (gerendert), wartete die fällige ferne in
            // Ruhe auf ein Bild ohne Zug — 4496 19:29, zehn Leiber: k2 alle 90–120 Bilder. Nach dem doppelten Takt zieht sie mit.
            const regt = !!(
                leiber &&
                leiber.size &&
                sh.camera &&
                leibRegt(i, sh.camera, (sh.camera.right - sh.camera.left) / sh.mapSize.width)
            );
            const ging = !!(geht.size && sh.camera && gehtRegt(i, sh.camera));
            const schmutzig = !!(teil && teil.karte[i] && teil.karte[i].schmutzig);
            if (sunMoved || regt || ging || schmutzig || (faellig && (bewegt || !gerendert || !(wartet < takt)))) {
                sh.__nurBewegt = !vollNoetig(i);
                sh.needsUpdate = true;
                L.k[i] = frame;
                L.sonne[i] = [su, sv, sw];
                L.regung[i] = regung;
                L.seit[i] = null;
                gerendert = true;
                if (leiber && leiber.size) leibAnker(i);
                // (die Karte trägt keinen gegangenen Leib mehr: sein Anker in ihr fällt, der letzte nimmt ihn aus `L.geht`)
                for (const [sk, A] of geht) {
                    A[i] = null;
                    if (!A.some(Boolean)) geht.delete(sk);
                }
            }
        }
    }

    // IST DER LEIB IM BILD (`_loopShadowUpdate`, der Leib, der geht)? Jeder Knoten von seiner Wurzel bis zur Szene sichtbar — eine
    // unsichtbare Gruppe über ihm (das Gespann jenseits seines Wagens) oder eine Wurzel ohne Szene (fortgenommen) heißt: nein.
    _schattenLeibImBild(R) {
        const szene = this.state.scene;
        for (let n = R; n; n = n.parent) {
            if (!n.visible) return false;
            if (n === szene) return true;
        }
        return false;
    }

    // ═══ DIE KONTAKT-VERDECKUNG (schatten.K3) ═══
    // Zwischen den Dingen gab es keine Verdeckung: der Himmel erreichte den Boden am Fuß eines Leibs, am Sockel eines Hauses
    // und am Stamm wie auf freier Wiese (Radeon am 5fba36ea: das Kontaktband 2–18 cm vor der Fläche bei 98,9 % bzw. 100 % des
    // freien Bodens, die Sonne aus). Die Himmels-Sicht (`aHimmel`, das Gelände-Gesetz) kennt nur das Gelände. EIN Baustein des
    // Welt-Renderers schließt die Lücke: GTAO (Jimenez et al. 2016, „Practical Realtime Strategies for Accurate Indirect
    // Occlusion"; das Integral wie XeGTAO) aus DEM Tiefen-Puffer des Szenen-Passes, in HALBER Auflösung, NACH dem Bild (wie der
    // Spiegel, `_spiegelPassZeichne`), RÄUMLICH gefiltert (3 × 3 gleicher Tiefe). Das Rauschen der Scheiben ist DIE PHASE DER
    // BLENDE (`uDitherT`, `_loopRender`; XeGTAO „NoiseIndex": mit TAA der Bild-Zähler, ohne 0): wo die zeitliche Auflösung in der
    // Kette steht, dreht sie je Bild und die Auflösung mittelt die Richtungen, ohne sie (Holz kienspan) steht sie. Die
    // Verdeckung ist damit eine FUNKTION von Tiefe, Ansicht und Phase — eine stehende Welt zeichnet dieselbe Verdeckung.
    // Bis w5-kontakt trug der Pass eine eigene Geschichte (je Lauf die nächste von 8 Phasen, 0,2 neu gemischt): die stehende
    // Welt wanderte (Ziel-Zensus, Ruhe 0,0092 der Pixel an der GTX, z191). Der Boden des nächsten Bilds liest das Ergebnis
    // reprojiziert in dessen Ansicht (`_kontaktVerdeckung`, EINE Ladung je Fragment) und multipliziert es in seinen aoNode:
    // r184 trägt aoNode NUR ins indirekte Licht (diffus und Glanz, spec/vendor-anker.json), Sonne und Licht-Pool bleiben.
    // DÜNNE UND NAHE WERFER (XeGTAO „ThinOccluderCompensation"): ein Halm vor dem Boden liegt längs des Blicks weit vor ihm, eine
    // Wand am Fuß in seiner Tiefe — der Abfall misst die Tiefen-Achse des Abstands × (1 + `duenn`); näher als `nahM` verdeckt
    // nichts (der Nachbar-Halm, das Korn des Bodens), die Wand und der Leib reichen darüber hinauf.
    // DER HALM LIEST SIE NICHT (bis w6-kontakt: ja): im Halm-Fragment las sie die Tiefe der Nachbar-Halme — das Gras dunkelte sich
    // selbst (Radeon, Station am Dorf: der freie Boden im Gras 0,02–0,6), schimmerte im Schatten beim Gehen (schatten.K2 in
    // derselben Welt 4,66 → 5,93 % mit, 4,96 % ohne den Halm) und kostete je Gras-Fragment (GTX a085a06c: ~1,4 ms an der Wiese).
    // GEMESSEN (Radeon 890M, die Geometrie der Station schatten.K3 an der Mess-Wiese, die Halm-Schicht ruht — der gemähte Boden):
    // Fuß 0,56 · Sockel 0,39 des freien Bodens (5fba36ea: 1,059 · 1,010).
    _kontaktLeser() {
        const st = this.state;
        if (st.kontaktLeser) return st.kontaktLeser;
        const T = THREE.TSL;
        const ziel = (name) => {
            const rt = new THREE.RenderTarget(1, 1, {
                type: THREE.HalfFloatType,
                format: THREE.RGFormat,
                depthBuffer: false,
            });
            rt.name = rt.texture.name = name;
            rt.texture.minFilter = rt.texture.magFilter = THREE.NearestFilter;
            rt.texture.generateMipmaps = false;
            return rt;
        };
        // `rt` das Ergebnis (Verdeckung, Sicht-Tiefe) — die Leser lesen es; `neu` das Ziel des Passes, geglättet in `rt` (die
        // Leser tragen EINE Textur, kein Tausch der Bindung je Bild)
        // Ansicht und Schalter wechseln je Bild: sie reisen in der GETEILTEN renderGroup (`_uniformHeimatTeilen`, wie der Spiegel)
        st.kontaktLeser = Object.assign(
            { rt: ziel("kontakt:verdeckung"), neu: ziel("kontakt:verdeckung:neu") },
            this._uniformHeimatTeilen({ vp: T.uniform(new THREE.Matrix4()), an: T.uniform(0) })
        );
        return st.kontaktLeser;
    }

    // DER LESER (der aoNode des Bodens): der Welt-Punkt des Fragments in der Ansicht des letzten Laufs, EIN Texel
    // des geglätteten Ergebnisses (der räumliche Filter ist im Pass gerechnet — der Leser zahlt je Fragment eine Ladung), gewogen
    // mit dem Zelt seiner Sicht-Tiefe gegen die des Punkts (`tiefeRand` relativ: die Kante eines Leibs vor dem Boden reicht ihm
    // nichts); außerhalb des Ziels und ohne Lauf (`an` 0: Direktpfad, Bruch) 1.
    // DER KNOTEN LEBT IM EINEN HALTER (`L.knoten`, er reist mit der Seite, `WELT_GRENZE.seite`): bis w5-kontakt lag er am Wirt
    // (`this._kontaktK`) — der Abschied der Welt (`_weltAbschied`) zählte jedes Feld am Wirt als fallend, fand in ihm die
    // Textur des Ziels und gab sie frei, der Boden der nächsten Welt band die zerstörte Textur (gate:kamera-leib am Tor der
    // Prüfbühne: „Destroyed texture [kontakt:verdeckung] used in a submit", z191/z197).
    _kontaktVerdeckung() {
        const L = this._kontaktLeser();
        if (L.knoten) return L.knoten;
        const T = THREE.TSL;
        const K = AnazhRealm.KONTAKT;
        const tex = T.texture(L.rt.texture);
        const clip = L.vp.mul(T.vec4(T.positionWorld, 1));
        const w = T.max(clip.w, 1e-4);
        const uv = AnazhRealm._schirmUV(clip.x.div(w), clip.y.div(w));
        const gr = T.vec2(tex.size());
        const t = tex.load(T.ivec2(T.clamp(T.floor(uv.mul(gr)), T.vec2(0), gr.sub(1))));
        const gilt = T.max(T.float(1).sub(T.abs(t.y.sub(w)).div(w.mul(K.tiefeRand))), 0);
        const drin = T.step(0, uv.x)
            .mul(T.step(uv.x, 1))
            .mul(T.step(0, uv.y))
            .mul(T.step(uv.y, 1))
            .mul(T.step(0, clip.w));
        L.knoten = T.mix(T.float(1), t.x, gilt.mul(drin).mul(L.an));
        return L.knoten;
    }

    // DER PASS (je Texel des halben Szenen-Ziels): Tiefe → Lage → Normale → `scheiben` × 2 Seiten × `schritte` Horizont-Proben,
    // gedreht in der Phase der Blende (`uDitherT`) — kein Zustand aus einem vorigen Lauf.
    _kontaktPass() {
        const st = this.state;
        if (st.kontaktPass) return st.kontaktPass;
        const T = THREE.TSL;
        const { Fn, If, float, vec2, vec3, vec4, uniform, texture, screenUV, ivec2, floor, clamp, max, dot } = T;
        const { cross, normalize, length, acos, cos, sin, select, mix, fract, abs } = T;
        const phase = this._ensureLodUniforms().uDitherT; // DIE Phase der Blende (`_loopRender`: dreht nur mit der Auflösung)
        const K = AnazhRealm.KONTAKT;
        const L = this._kontaktLeser();
        const tiefe = texture(st.scenePass.getTextureNode("depth").value);
        const webgpuRaum = st.renderer.coordinateSystem === THREE.WebGPUCoordinateSystem;
        const U = {
            invP: uniform(new THREE.Matrix4()),
            p11: uniform(1),
        };
        const H = Math.PI / 2;
        const mat = new THREE.MeshBasicNodeMaterial();
        mat.name = "kontakt:verdeckung";
        mat.fog = false;
        mat.depthTest = false;
        mat.depthWrite = false;
        mat.fragmentNode = Fn(() => {
            const gr = vec2(tiefe.size());
            // die Sicht-Lage des Texels q (ganzzahlig) aus der Tiefe des Szenen-Passes
            const sicht = (q) => {
                const qq = clamp(q, vec2(0), gr.sub(1));
                const d = tiefe.load(ivec2(qq)).r;
                const u = qq.add(0.5).div(gr);
                const h = U.invP.mul(
                    vec4(u.x.mul(2).sub(1), float(1).sub(u.y).mul(2).sub(1), webgpuRaum ? d : d.mul(2).sub(1), 1)
                );
                return h.xyz.div(h.w);
            };
            const aus = vec4(1, 0, 0, 1).toVar();
            const q = floor(screenUV.mul(gr));
            If(tiefe.load(ivec2(q)).r.lessThan(0.99999), () => {
                const P = sicht(q).toVar();
                const naeher = (a, b) => select(length(a).lessThan(length(b)), a, b);
                const dx = naeher(sicht(q.add(vec2(1, 0))).sub(P), P.sub(sicht(q.sub(vec2(1, 0)))));
                const dy = naeher(sicht(q.add(vec2(0, 1))).sub(P), P.sub(sicht(q.sub(vec2(0, 1)))));
                const V = normalize(P.negate()).toVar();
                const n0 = normalize(cross(dx, dy));
                const N = select(dot(n0, V).lessThan(0), n0.negate(), n0).toVar();
                // der Radius im Schirm (Texel des Szenen-Ziels) — fern unter `minPx` verdeckt nichts mehr
                const rpx = float(K.radiusM).mul(U.p11).mul(gr.y.mul(0.5)).div(max(P.z.negate(), 1e-3)).toVar();
                const neu = float(1).toVar();
                If(rpx.greaterThan(K.minPx), () => {
                    // das Rauschen des Texels in der Phase der Blende (Interleaved-Gradient wie `_ditherIGN`, rotiert mit
                    // `uDitherT`; die zweite Folge um 7,13 px versetzt)
                    const ign = (o) => {
                        const qo = q.add(o);
                        return fract(
                            float(52.9829189)
                                .mul(fract(qo.x.mul(0.06711056).add(qo.y.mul(0.00583715))))
                                .add(phase)
                        );
                    };
                    const phi0 = ign(0),
                        jit = ign(7.13);
                    let vis = float(0),
                        vis0 = float(0);
                    for (let s = 0; s < K.scheiben; s++) {
                        const phi = phi0.add(s).mul(Math.PI / K.scheiben);
                        const dir = vec2(cos(phi), sin(phi));
                        const dV = vec3(dir.x, dir.y.negate(), 0);
                        const ortho = dV.sub(V.mul(dot(dV, V)));
                        const achse = normalize(cross(ortho, V));
                        const nP = N.sub(achse.mul(dot(N, achse)));
                        const nL = max(length(nP), 1e-4);
                        const cosN = clamp(dot(nP, V).div(nL), -1, 1);
                        const n = select(dot(ortho, nP).lessThan(0), float(-1), float(1)).mul(acos(cosN)).toVar();
                        const tief0 = cos(n.add(H)),
                            tief1 = cos(n.sub(H));
                        let hc0 = tief0,
                            hc1 = tief1;
                        for (let t = 0; t < K.schritte; t++) {
                            const k = jit.add(t).div(K.schritte);
                            const spx = max(k.mul(k).mul(rpx), 1);
                            for (const seite of [1, -1]) {
                                const S = sicht(floor(q.add(0.5).add(dir.mul(spx.mul(seite)))));
                                const del = S.sub(P);
                                const weit = max(length(del), 1e-5);
                                // der Abfall über den Abstand mit der Tiefen-Achse × (1 + duenn): dünne Werfer vor dem Punkt;
                                // näher als `nahM` verdeckt nichts (der Nachbar-Halm, das Korn des Bodens — die Wand und der Leib
                                // reichen über `nahM` hinauf)
                                const abfall = length(vec3(del.x, del.y, del.z.mul(1 + K.duenn)));
                                const g = clamp(
                                    float(K.radiusM)
                                        .sub(abfall)
                                        .div(K.radiusM * K.saum),
                                    0,
                                    1
                                ).mul(T.smoothstep(K.nahM * 0.5, K.nahM, weit));
                                const tief = seite > 0 ? tief0 : tief1;
                                const hc = mix(tief, dot(del, V).div(weit), g);
                                if (seite > 0) hc0 = max(hc0, hc);
                                else hc1 = max(hc1, hc);
                            }
                        }
                        const h0 = n.add(
                            clamp(
                                acos(clamp(hc1, -1, 1))
                                    .negate()
                                    .sub(n),
                                -H,
                                H
                            )
                        );
                        const h1 = n.add(clamp(acos(clamp(hc0, -1, 1)).sub(n), -H, H));
                        const sn = sin(n);
                        const bogen = (h) =>
                            cosN
                                .add(h.mul(2).mul(sn))
                                .sub(cos(h.mul(2).sub(n)))
                                .mul(0.25);
                        vis = vis.add(nL.mul(bogen(h0).add(bogen(h1))));
                        vis0 = vis0.add(nL.mul(cosN.add(n.mul(sn))));
                    }
                    neu.assign(clamp(vis.div(max(vis0, 1e-4)), 0, 1).pow(K.potenz));
                });
                aus.assign(vec4(neu, P.z.negate(), 0, 1));
            });
            return aus;
        })();
        // DAS VOLLBILD ist ein Pass der Post-Kette: das Quad ihrer Klasse (`pp._quadMesh`, wie der Spiegel)
        const pp = st.postProcessing;
        const Quad = pp && pp._quadMesh && pp._quadMesh.constructor;
        if (typeof Quad !== "function") throw new Error("KONTAKT-PASS: Quad der Post-Kette fehlt (Vendor-Drift)");
        const quad = new Quad(mat);
        quad.name = "kontakt:verdeckung";
        // DER RÄUMLICHE FILTER (neu → rt): je Texel das Mittel seiner 3 × 3 Nachbarn gleicher Sicht-Tiefe (Zelt über
        // `tiefeRand`) — das Rauschen der Scheiben-Wahl fällt, die Kante eines Leibs vor dem Boden bleibt
        const roh = texture(L.neu.texture);
        const glatt = new THREE.MeshBasicNodeMaterial();
        glatt.name = "kontakt:verdeckung:glatt";
        glatt.fog = false;
        glatt.depthTest = false;
        glatt.depthWrite = false;
        glatt.fragmentNode = Fn(() => {
            const gr = vec2(roh.size());
            const q = floor(screenUV.mul(gr));
            const m = roh.load(ivec2(q));
            const rand = max(m.y.mul(K.tiefeRand), 1e-4);
            let summe = float(0),
                gewicht = float(0);
            for (let j = -1; j <= 1; j++)
                for (let i = -1; i <= 1; i++) {
                    const t = i || j ? roh.load(ivec2(clamp(q.add(vec2(i, j)), vec2(0), gr.sub(1)))) : m;
                    const g = max(float(1).sub(abs(t.y.sub(m.y)).div(rand)), 0);
                    summe = summe.add(t.x.mul(g));
                    gewicht = gewicht.add(g);
                }
            return vec4(select(gewicht.greaterThan(1e-4), summe.div(max(gewicht, 1e-4)), m.x), m.y, 0, 1);
        })();
        const quadGlatt = new Quad(glatt);
        quadGlatt.name = "kontakt:verdeckung:glatt";
        st.kontaktPass = { quad, mat, quadGlatt, glatt, U, vp: new THREE.Matrix4() };
        return st.kontaktPass;
    }

    // NACH DEM BILD (`_loopRender`, nur auf der Post-Kette — der Szenen-Pass trägt die Tiefe): der Pass rechnet aus Tiefe und
    // Ansicht DIESES Bilds in halber Auflösung des Szenen-Ziels in `neu` und legt es geglättet in `rt`; der Boden des nächsten
    // Bilds liest es in dieser Ansicht. Er läuft je Bild (die Tiefe lebt: Leiber, Wind, das Zittern der Zeit-Auflösung) — seine
    // Kosten hängen am Schirm, nie an der Welt; steht die Welt (Tiefe, Ansicht, Phase der Blende), steht sein Ergebnis.
    // Läuft er nicht, liest der Boden 1 (`an` 0); ein Bruch meldet laut beim Namen.
    _kontaktPassZeichne(direkt) {
        const st = this.state;
        const L = this._kontaktLeser();
        if (direkt || !st.scenePass || st.kontaktBruch) {
            L.an.value = 0;
            return;
        }
        try {
            const rend = st.renderer;
            const cam = st.camera;
            const sz = st.scenePass.renderTarget;
            const w = Math.max(1, Math.ceil(sz.width / 2)),
                h = Math.max(1, Math.ceil(sz.height / 2));
            const frisch = L.rt.width !== w || L.rt.height !== h;
            // ein neues Maß: die Ziele wachsen, die Pässe binden neu (r184 hielt im Filter die Bindung des alten Ziels —
            // Radeon, Fenster 1920 → 640: der Filter las 0)
            if (frisch) {
                for (const z of [L.rt, L.neu]) z.setSize(w, h);
                if (st.kontaktPass) for (const m of [st.kontaktPass.mat, st.kontaktPass.glatt]) m.dispose();
                st.kontaktPass = null;
            }
            const P = this._kontaktPass();
            // die Matrizen DIESES Bilds (der Render rechnete sie, die Zeit-Auflösung nahm ihren Versatz zurück)
            P.U.invP.value.copy(cam.projectionMatrixInverse);
            P.U.p11.value = cam.projectionMatrix.elements[5];
            P.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
            const vor = rend.getRenderTarget();
            rend.setRenderTarget(L.neu);
            P.quad.render(rend);
            rend.setRenderTarget(L.rt);
            P.quadGlatt.render(rend);
            rend.setRenderTarget(vor);
            L.vp.value.copy(P.vp);
            L.an.value = 1;
            st._kontaktLaeufe = (st._kontaktLaeufe || 0) + 1;
        } catch (err) {
            st.kontaktBruch = true;
            L.an.value = 0;
            this._stoffBruch("der Kontakt-Pass (schatten.K3) — der Boden trägt keine Kontakt-Verdeckung", err);
        }
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_bild_schatten]);

// ===== ATLAS · Bild/schatten — Außen-Konstanten =====
// Die Wurf-Ebene (0 = Welt, 1 = Laub-Pass, 2 = Wurf): K72 — `castShadow` IST das Bit dieser Ebene (`_wurfEbene`), jedes
// Licht liegt auf ihr, die Schatten-Kamera sieht NUR sie (`layers.set(2)` vor der CSM-Konstruktion, die Kaskaden erben
// es). Der Zwilling (der opake Kronen-Caster, die Grobstufe nah, der Wurf-Satz, der Leib im 1st) verlässt Ebene 0 und
// wirft auf ihr — die Haupt-Kamera sieht ihn nie.
AnazhRealm.SHADOW_TWIN_LAYER = 2;
AnazhRealm.PERF_SHADOW_RANGE_MAX = 170; // = der Default-Ceiling (Fallback, wenn atmosphere.shadowRange fehlt)
// Die CSM-Tiefe (maxFar) je Meter Schatten-Reichweite: EINE Zahl für Boot und den Schieber des Spielers (170 → 306 m).
AnazhRealm.SCHATTEN_FERN_FAKTOR = 1.8;
// DER SCHATTEN-TAKT je Kaskade (_loopShadowUpdate): die nahe Kaskade (seit schatten.K1 die Kontakt-Kaskade, 15 m) rendert im
// Regler-Intervall, höchstens jeden `nahMax`-ten Frame (laufende Tiere werfen nah); jede weitere im `fernFaktor`-fachen Takt.
// Ein Leib zieht jede Kaskade, in der er einen Texel wanderte, in jedem Bild — der Zug kostet nur das Bewegte (`_kaskadenTeilen`).
AnazhRealm.SCHATTEN_TAKT = Object.freeze({ nahMax: 2, fernFaktor: 3 });
// DIE SPUR EINES STEHENDEN WERFERS (`_wurfZahl`): Zahlen und Bezüge (Identität) je Werfer der Karte des Stehenden.
AnazhRealm.WURF_SPUR = 11;
AnazhRealm.WURF_BEZUG = 3;
// DIE SONNE JE KASKADE (`_kaskadenPassen`, takt19): eine Kaskade hält ihre Licht-Basis, bis die Sonne in IHRER Karte `stufeTexel`
// Texel wanderte — gemessen am längsten Licht-Weg der Box, der Spitze des längsten Schattens (ein Schatten von 2 m wandert dabei
// ein Dreißigstel davon). Mit einem Texel zog am Markt Daetert (4496, 7.12. 00:41, 39 Bilder, Welt-Regung 0) jede Sonnen-Stufe k0
// und k1 voll — 14 volle Züge, die Sonne war ihr einziger Grund. Reihum nimmt höchstens EINE Kaskade je Bild die neue Sonne — außer die Sonne sprang um mehr als `sprungTexel` Texel
// (ein Zeit-Befehl, die Bühne): dann alle sofort. Profi: Valient 2007 („Stable Cascaded Shadow Maps“, ShaderX6) — die Karte
// bewegt sich nur in ganzen Texeln; Epic, Fortnite Kapitel 4 (2023): eine stetig drehende Sonne verwirft jeden Cache der Sonne.
// DIE STUFE IST EIN TEIL DES HALBSCHATTENS (takt26, `_sonneStufeM`): wo die Kaskade den Halbschatten der Sonnen-Scheibe zeichnet
// (k0, `sucheM`), wandert eine Kante bei einer Drehung um α um α·d — ihr Halbschatten ist d·sonneTan breit (höchstens 2·sucheM):
// nimmt die Karte die Sonne erst, wenn die Kante am längsten Licht-Weg `halbschatten` IHRES Halbschattens wanderte, rückt jede
// Kante höchstens um diesen Teil ihrer eigenen weichen Kante. Am Markt Daetert (4496, 7.12. 02:24, Tag, 3 s, 132 Bilder) zog k0
// an der Stufe von 2 Texeln (5 cm bei 87 m Licht-Weg) 8 von 18 vollen Zügen. `sprungStufen`: so viele Stufen gelten als Sprung.
AnazhRealm.SCHATTEN_SONNE = Object.freeze({ stufeTexel: 2, halbschatten: 0.5, sprungStufen: 3 });
// DAS FENSTER DES SCHATTEN-STANDS (`_schattenFensterTakt`, `bild_kosten.schatten`): so lange zählt es, bevor es rollt.
AnazhRealm.SCHATTEN_FENSTER_MS = 3000;
// Die Ruhe der Kamera für den Schatten-Takt (_loopShadowUpdate): jedes Element der Welt-Matrix höchstens so weit vom
// vorigen Frame (Meter bzw. Drehung) — darüber gilt die Kamera als bewegt, die nahe Kaskade folgt jedem Frame.
AnazhRealm.SCHATTEN_RUHE_EPS = 1e-4;
// DAS WELT-RASTER DER BLENDE in der Kaskade (`_ditherIGN`, schatten.K2): der Schlüssel des Rauschens ist der Index des
// Texels der Welt im Licht-Raum modulo dieser Periode (ganze Zahlen — ein Versatz der Box um n Texel verschiebt Spalte und
// Ursprung gegenläufig, der Rest bleibt; `_kaskadeFit` legt den Ursprung).
AnazhRealm.BLENDE_RASTER = 256;
// DIE KONTAKT-VERDECKUNG (`_kontaktPass`, schatten.K3): GTAO in halber Auflösung des Szenen-Ziels, räumlich gefiltert.
// `radiusM` = die Reichweite der Horizont-Suche (Welt-m; die Wand 1,5 m vor dem Boden verdeckt nichts mehr, `saum` blendet die
// letzten 40 % aus; mit 1,0 trug im engen Blick, 25°, der schmale Leib 0,79 statt 0,76, der Sockel 0,61 statt 0,54),
// `scheiben` × 2 Seiten × `schritte` Proben je Texel (16 Tiefen + 5 für Lage und Normale), gedreht in der Phase der
// Blende (`uDitherT`: mit der zeitlichen Auflösung je Bild, ohne sie fest); `duenn` streckt die Tiefen-Achse des Abfalls (XeGTAO-Dünn-Werfer: der Halm vor dem Boden verdeckt wenig, die
// Wand an seinem Fuß voll), `nahM` die Nähe, unter der nichts verdeckt (der Nachbar-Halm); `minPx` = unter so vielen
// Szenen-Texeln Radius rechnet der Texel nicht (fern), `potenz` die Endpotenz der Sicht (XeGTAO „FinalValuePower", dort 2,2),
// `tiefeRand` die relative Sicht-Tiefe, in der ein Texel dem Leser und dem Filter gilt.
AnazhRealm.KONTAKT = Object.freeze({
    radiusM: 1.5,
    saum: 0.4,
    scheiben: 2,
    schritte: 4,
    duenn: 0.7,
    nahM: 0.08,
    minPx: 2,
    potenz: 2.5,
    tiefeRand: 0.04,
});
// DER RÜCKSTRAHL DES BODENS (schatten.K4, `_rueckstrahlPass`): das Bild in `kacheln` [x, y] Kacheln zu je `dichte`² Proben (das
// Mittel des gezeichneten Bodens, nie eine Stichprobe: w21-laub-unten — 12² Pixel waren der Stand davor, [1, 1] × 12); Boden ist,
// was `unterAugeM` unter dem Auge und im `umkreisM` liegt, waagrecht ist (|n.y| > `normalY`) und eine Fläche (die Schritte zu den
// Nachbarn vorwärts und rückwärts weichen um höchstens `ebenRel` des kürzeren ab, sonst eine Kante); der Messwert folgt je Bild mit `folge`.
AnazhRealm.RUECKSTRAHL = Object.freeze({
    kacheln: Object.freeze([32, 18]),
    dichte: 8,
    unterAugeM: 0.5,
    umkreisM: 16,
    normalY: 0.7,
    ebenRel: 0.5,
    folge: 0.5,
});
// DER WURF DES FEUERS (schatten.K5, `_lichtWurf` · `_lichtWurfTakt`): EIN Platz des Licht-Pools wirft — die Würfel-Karte je
// Seite `kartePx` (256: 2,3 cm je Texel in 3 m), die nahe Ebene mindestens `nahM`, sonst `kernAnteil` × der Kern der Quelle (der
// Leib der Flamme wirft nicht) — eine Leuchte mit Kopf `leibSaum` jenseits seines Leibs (fachwerk `lichtLeib`: die Platte ihres
// Bodens liegt genau auf ihm); den Bias schreibt das Gesetz der Kaskade (`_schattenBias`, die Texel-Kante an der Reichweite);
// PCF über `weichPx`. Wichtig ist eine Quelle ab `wichtigAb` des Lichts der Welt in `bezugM`, gehalten
// bis eine andere `halten`-fach wichtiger ist; die Karte zeichnet höchstens je `takt` Bilder neu (nie neben einer Kaskade).
AnazhRealm.LICHT_WURF = Object.freeze({
    kartePx: 256,
    nahM: 0.05,
    kernAnteil: 1,
    leibSaum: 0.02,
    weichPx: 2,
    bezugM: 2,
    wichtigAb: 0.25,
    halten: 1.25,
    takt: 3,
});
// DIE KASKADEN-BOX (_kaskadenPassen): jede Kaskade misst die Frustum-Scheibe im Licht-Raum statt ihrer Diagonale.
// `texelM` = die Texel-Kante je Kaskade, die die längste Box-Kante bei jeder Blickrichtung hält — die des
// Addon-Quadrats (k0 339 m / 2048, k1 961 m / 2048): kein Schatten wird gröber als bis V18.529. Die Karten-Größe folgt
// daraus am Standard-Bereich und Bezugs-Seitenverhältnis `bezugAspekt` (die kleinste Seite im Raster `karteRaster`, einmal bei
// der Kaskaden-Geburt; gate:schatten-werfer K5/K6). `rasterTeiler`: die Box wächst in Schritten von
// Scheiben-Tiefe / rasterTeiler (eine Größe hält, solange die Scheibe hineinpasst — sonst schimmert jede Drehung);
// `randM` = Saum der Werfer-Hülle (Wind, Morph), `luftM` = Saum über dem höchsten Werfer und unter der tiefsten
// Scheibe. DER BIAS (0710-12, `_schattenBias`) in Texeln der Karte, nie in Metern: `normalTexel` = der normalBias je Texel
// (mal dem Hebel `atmosphere.shadowBias`), `tiefeTexel` = der Tiefen-Nudge entlang des Lichts. Den Versatz trägt die
// End-Normale des Empfänger-Stoffs (r184 `normalWorld`), am Boden seine wahre Normale (ferne.K4: die 2.5D-Lichtung fiel);
// der Boden trägt die Zuwendung seiner wahren Normale dazu selbst (`receivedShadowNode`, 1110-5): abgewandt im Schatten,
// über N·L 0 … `zuwendungSaum` weich (der Saum am Terminator, sonst die Hang-Akne). `laubTexel` = der Versatz der Krone, deren
// Normale das Ellipsoid ist, nie die Karte: ihre Probe rückt so viele Texel der Kaskade an ihrem Abstand längs der Fläche der
// Karte vor sie (`_laubStoffNormale`, w14-lod-sprung — die Karte ist ihr eigener Werfer).
// DIE KONTAKT-KASKADE (schatten.K1): die ersten `kontaktM` Meter tragen eine eigene Kaskade bei `texelM[0]` (≤ 5 cm, 1024²);
// DER FILTER jeder Kaskade ist das EINE Gesetz der Sonnen-Scheibe (`_schattenFilter`): Halbschatten = Abstand Werfer →
// Empfänger längs des Lichts × `sonneTan` (0,53°), die Werfer gesucht im Kegel der Sonne über dem Empfänger (höchstens `sucheM`
// je Kaskade; der Saum `luftM` über dem höchsten Werfer ist sein Scheitel), die Breite der Sonne auf der des Bodens: `filterTexel`
// Texel und die Rampe des bilinearen Vergleichs `rampeTexel` (k0 und k1: 1 Texel ohne Suche, der r184-PCF bis K1 — ihr Texel trägt
// den Halbschatten der Sonne nie).
AnazhRealm.SCHATTEN_KASKADE = Object.freeze({
    kontaktM: 15,
    texelM: Object.freeze([0.045, 0.17, 0.47]),
    filterTexel: Object.freeze([0.25, 1, 1]),
    rampeTexel: 0.6,
    sonneTan: 0.00925,
    sucheM: Object.freeze([0.25, 0, 0]),
    bezugAspekt: 16 / 9,
    karteMax: 2048,
    karteRaster: 16,
    rasterTeiler: 8,
    randM: 2,
    luftM: 4,
    normalTexel: 0.5,
    tiefeTexel: 0.75,
    laubTexel: 2,
    zuwendungSaum: 0.08,
});
// Die zwölf Kanten einer Frustum-Scheibe (Ecken 0–3 nah, 4–7 fern, CSMFrustum-Reihenfolge) als Index-Paare.
AnazhRealm.KASKADEN_KANTEN = Object.freeze([0, 1, 1, 2, 2, 3, 3, 0, 4, 5, 5, 6, 6, 7, 7, 4, 0, 4, 1, 5, 2, 6, 3, 7]);

// DER FILTER DES WURFS (`_wurfEinKnoten`): r184s Rumpf `cv` (PointShadowNode.setupShadowFilter) — die Tiefe der Würfel-Kamera im
// Bereich [Nah, Fern] gegen die Karte, sonst 1 —, Nah, Fern und Bias als Uniformen EINMAL je Wurf (`_nahFern` am Knoten des Wurfs)
AnazhRealm._wurfFilterRuf = function (builder, eingang) {
    return AnazhRealm._wurfFilter(this, builder, eingang);
};
AnazhRealm._wurfFilter = function (roh, builder, { filterFn, depthTexture, shadowCoord, shadow }) {
    const T = THREE.TSL;
    const rg = T.renderGroup;
    const nf =
        roh._nahFern ||
        (roh._nahFern = {
            nah: T.uniform("float")
                .setGroup(rg)
                .onRenderUpdate(() => shadow.camera.near),
            fern: T.uniform("float")
                .setGroup(rg)
                .onRenderUpdate(() => shadow.camera.far),
            bias: T.reference("bias", "float", shadow).setGroup(rg),
        });
    const umgekehrt = builder.renderer.reversedDepthBuffer;
    return T.Fn(() => {
        const n = shadowCoord.xyz.toConst();
        const a = n.abs().toConst();
        const o = a.x.max(a.y).max(a.z);
        const c = T.float(1).toVar();
        T.If(o.sub(nf.fern).lessThanEqual(0).and(o.sub(nf.nah).greaterThanEqual(0)), () => {
            const dp = umgekehrt
                ? T.viewZToReversedPerspectiveDepth(o.negate(), nf.nah, nf.fern).sub(nf.bias)
                : T.viewZToPerspectiveDepth(o.negate(), nf.nah, nf.fern).add(nf.bias);
            c.assign(filterFn({ depthTexture, bd3D: n.normalize(), dp, shadow }));
        });
        return c;
    })();
};
