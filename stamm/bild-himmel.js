class AnazhRealm_bild_himmel {
    // ===== ATLAS · Bild/himmel — Tag-Nacht · Atmosphäre · Himmelskörper · Sterne · Saison · Regen =====
    // ### Physik ###
    // Keine Bullet-Welt: die Kollision ist feld-nativ (`_stepCharacter`, `_fieldRaycast`,
    // `_stepCharacterStructures`). Es bleibt der Skalar-Vektor-Pool (Plain-JS mit derselben
    // `.x()/.y()/.z()/.setValue()`-Schnittstelle für `setVec` + Raycast); Velocity in `state.playerVel`.
    initPhysics() {
        this.state.physicsWorld = null;
        this.state.tmpTransform = null;
        this.state.tmpVec1 = this._makeFieldVec();
        this.state.tmpVec2 = this._makeFieldVec();
        this.state.playerVel = this._makeFieldVec();
        this.log("Feld-Physik (Determinismus-Controller) — keine Ammo-Welt, Kollision aus dem Dichtefeld.");
    }

    // Plain-JS-Skalar-Vektor mit der schmalen Schnittstelle, die der Hot-Path nutzt
    // (`setValue` + die `.x()/.y()/.z()`-Akzessoren — der Raycast-Ursprung + der
    // Velocity-Speicher lesen so). KEIN Ammo, kein WASM-Heap.
    _makeFieldVec(x = 0, y = 0, z = 0) {
        return {
            _x: x,
            _y: y,
            _z: z,
            setValue(a, b, c) {
                this._x = a;
                this._y = b;
                this._z = c;
                return this;
            },
            x() {
                return this._x;
            },
            y() {
                return this._y;
            },
            z() {
                return this._z;
            },
        };
    }

    // DER HIMMEL STEHT IM UNENDLICHEN (K16, echte GPU 11.10.): Kuppel (500 m), Sterne (480 m), Sonne und Mond (380 m) folgen
    // der Kamera in endlichem Abstand — mit Tiefentest überschrieb die Kuppel jeden Fern-Ring-Vertex jenseits 500 m (aus 300 m
    // Höhe lag die Welt unter einem „Meer“ aus Horizont-Blau). Der EINE Knoten setzt ihr Clip-z auf w: Tiefe 1,0, sie zeichnen
    // nur, wo die Welt (Mesh, Ring, Feld, Panorama) nichts zeichnete — in jeder Reihenfolge (`gate:himmel-tag` 7 UNENDLICH).
    // WAS IM UNENDLICHEN STEHT, TRÄGT DIE LUFT DER SZENE NICHT (Fund 0cb2d0355b, 7.12.): die Luft der Stoffe (`scene.fogNode`)
    // misst den Weg zum Punkt — zur Kuppel wären das ihre 500 m, eine Zahl der Hülle, nie der Welt. Die Kuppel trägt ihre Luft
    // selbst (welt-licht `himmelSicht`: die Luft bis zur Schicht, `luftTiefe`, und der Regen unter der Decke mit der Sicht im
    // Starkregen); Sonne, Mond und Sterne stehen hinter ihr. Bis hier dunstete die Luft der Szene die Kuppel ein zweites Mal: im
    // Regen (Sicht ~1 km) lagen ~80 % der Farbe des KLAREN Himmels mit dem Hof der Sonne über Decke und Vorhängen (Nami, Sicht der
    // Referenz, oberes Drittel 183,6), bei Sonne ~9 % — Himmel über Himmel
    static _himmelImUnendlichen(mat) {
        if (!AnazhRealm._unendlichKnoten) {
            const T = THREE.TSL;
            const p = T.modelViewProjection;
            AnazhRealm._unendlichKnoten = T.vec4(p.xy, p.w, p.w);
        }
        mat.vertexNode = AnazhRealm._unendlichKnoten;
        mat.fog = false;
        return mat;
    }

    // DIE LIVE-UNIFORMS DES HIMMELS (einmal je Welt): die Zeit (Drift der Wolken), die Deckung des Wetters, die Sonne und ihr
    // Farbton — DSL, Tag-Nacht und Loop schreiben hier hinein (`.value`), die Kuppel und der Spiegel des Wassers lesen dieselben
    // (`_himmelSicht`). `himmelTint` ist der TRÄGER der Tönung (kein Knoten der Kuppel): der Himmel des Studios mit Wetter,
    // Feld, Gefühl und DSL-Tönung — die Kuppel liest sein Verhältnis zum blanken Stop (`atmoLut.U.toenung`, D3). Sie reisen in
    // der GETEILTEN renderGroup (`_uniformHeimatTeilen`): der Wasser-Satz trägt die Diät, als Objekt-Uniform fror sein Spiegel
    // die Wolken des ersten Bilds ein (A1-n1: die Wolken-Uhr im Puffer des Wassers 74,8 gegen 228,0 am Knoten).
    _himmelUniformen() {
        const st = this.state;
        if (st.skyboxUniforms) return st.skyboxUniforms;
        const { uniform } = THREE.TSL;
        st.skyboxUniforms = this._uniformHeimatTeilen({
            time: uniform(0.0),
            himmelTint: { value: new THREE.Color(1, 1, 1) },
            cloudCover: uniform(0.3),
            // V17.2 — die Sonnen-Richtung für den Wolken-Glanz: derselbe sunDir, der DirectionalLight und das Gras-Gegenlicht
            // speist (`_dayNightApplyDirectionalLight`); W9 — ihr Farbton, der Durchlass der EINEN Atmosphäre (`_atmoSonne`)
            sunDir: uniform(new THREE.Vector3(0.4, 0.8, 0.3).normalize()),
            sunCol: uniform(new THREE.Color(1, 0.95, 0.85)),
            // licht.K4 — das Auge des Bilds (die Kamera, je Bild neben der Bild-Uhr geschrieben, `_loopRender`): der Ort der
            // Kuppel auf der Schicht (`_wolkenMenge`) — die Kamera eines Passes (Umgebungs-Bake, Spiegel) ist es nie
            auge: uniform(new THREE.Vector3()),
            // licht.K4 — DER ZUG DER LUFT je Sekunde der Bild-Uhr in Einheiten der Schicht (`_wolkenFeld`): der EINE Wind
            // der Fronten (`_dayNightApplySkybox`)
            zug: uniform(new THREE.Vector2()),
            // licht.K4 — die klare Sonne gegen die Sonne des Wetters (1 / lightMul, `_dayNightApplySkybox`): mehr trägt eine Lücke
            // zwischen den Wolken nie (`_wolkenSchatten`)
            sonneKlar: uniform(1),
        });
        // DAS BAND DER GALAXIE (stern-bild): seine Uniforms in derselben geteilten Heimat (`_kosmosBand` schreibt sie)
        st.skyboxUniforms.band = this._uniformHeimatTeilen(__weltLicht.kosmosBandUniformen());
        return st.skyboxUniforms;
    }

    // DER EINE HIMMEL MIT SEINEN WOLKEN ist ein Baustein der Engine (w27-studio-mesh, welt-licht.js `wolkenFeld` · `wolkenMenge` ·
    // `himmelSicht` — dort stehen Gesetz und Geschichte): die Welt reicht ihm ihr HIMMEL_GESETZ und die Uniforms ihres Himmels
    // (`_himmelUniformen`), die Bühne der Studios seine eigenen. Fail-closed: das Gesetz lebt NUR in foundry-core (__terrainCore);
    // unlesbar → Bruch, der schreit. Leser des Felds: die Kuppel (`_wolkenMenge`) und die Karte des Wurfs (`_wolkenKarte`).
    // DAS WETTER ALS BLASE (Gesetz des Schöpfers 7.12. 00:52): die Deckung, mit der das Feld die Wolke zeichnet, ist nicht mehr EINE
    // Zahl am Spieler — jeder Punkt liest sie an SEINEM Ort der Welt (`_frontDeckung`): die Kuppel den Ort, über dem ihr Strahl die
    // Schicht quert, die Karte des Wurfs den Ort ihres Texels. Der Himmel des Bausteins bekommt dafür seine Deckung als Knoten
    // (`_himmelAm`: die Uniforms des Himmels, nur `cloudCover` ist die Deckung am Ort); der Baustein selbst bleibt, wie er ist.
    _wolkenFeld(sp) {
        const HG =
            AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
        const wp = sp.mul((1 + HG.projY) * AnazhRealm.WOLKEN_SCHICHT.hoeheM);
        return __weltLicht.wolkenFeld(HG, this._himmelAm(this._frontDeckung(wp)), sp);
    }

    // DIE WOLKE DER KUPPEL in Richtung `dir` (normiert) vom Auge (welt-licht.js `wolkenMenge`).
    // Trägt ein Entwurf der Art HIMMEL die Kuppel (`_himmelKuppelAktiv`), ist die Menge ihre Deckkraft in dieser Richtung — Sterne,
    // Mond und Polarlicht hinter der Wolke folgen ihr von selbst.
    _wolkenMenge(dir) {
        if (this._himmelKuppelAktiv()) return this._himmelKuppelRoh(dir).a;
        const HG =
            AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
        return __weltLicht.wolkenMenge(HG, this._himmelAm(this._frontDeckung(this._frontOrt(dir))), dir);
    }

    // DIE FRONT LIEGT, WO DIE WOLKE WIRKLICH STEHT: das Muster der Wolke trägt die Projektion der Ebene (welt-licht `wolkenMenge`),
    // die Front aber liest den Ort der Welt, über dem der Strahl `dir` die Schicht (`WOLKEN_SCHICHT.hoeheM`) quert —
    // auge + dir.xz · hoeheM / dir.y, am Rand der Wolke (`hor[0]`) 53 km weit: dort kommt die Regenfront über den Horizont,
    // Viertelstunden bevor sie den Spieler erreicht (`zugMS` 11 m/s). Im Zenit ist es der Ort des Auges.
    _frontOrt(dir) {
        const T = THREE.TSL;
        const HG =
            AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
        const auge = this._himmelUniformen().auge;
        return auge.xz.add(dir.xz.mul(AnazhRealm.WOLKEN_SCHICHT.hoeheM).div(T.max(dir.y, T.float(HG.hor[0]))));
    }

    // der Himmel des Bausteins mit der Deckung `deckung` (ein Knoten): die Uniforms des Himmels, ihre Deckung ersetzt; `amOrt`
    // (wp → vec2(Deckung, Regen), `_frontAm`) lässt die Sicht den Regen unter der Decke suchen (welt-licht `himmelSicht`)
    _himmelAm(deckung, amOrt) {
        return Object.assign(Object.create(this._himmelUniformen()), { cloudCover: deckung }, amOrt ? { amOrt } : {});
    }

    // DIE UNIFORMS DER FRONT (je Welt einmal, in der geteilten Heimat des Himmels; `_frontTakt` schreibt sie am Spieler aus phyto-
    // wetter `frontTafel`): die Zahlen der Saat (Richtung, Biegung, Feuchte, Lage, die Phasen der drei Wellen), die Basis der Front
    // am Ort des Spielers (`ort`), das Fenster der Lagen um ihn (Stau-Takte und Block je Lage n0 − 4 … n0 + 3), die Stufen seines
    // Orts, die Deckung der Schicht je Zeile der Welt (klar · nebel · bewoelkt · regen in `decke`, sturm in `deckeSturm`) und der
    // Versatz des Spielers. `aktiv` 0, bis der erste Takt schrieb: bis dahin gilt die Deckung am Spieler allein.
    // Der Regen der Front: `regenZeile` (klar · nebel · bewoelkt · regen) und `regenSturm` der Kanal `rain` je Zeile, `regenVersatz`
    // der Regen am Spieler minus der Natur an ihm. Ein Satz, der schon steht (ein heißer Tausch), nimmt neue Glieder in sich auf —
    // jeder Stoff, der ihn liest, behält seine Bindung
    _frontUniformen() {
        const u = this._himmelUniformen();
        const { uniform } = THREE.TSL;
        const satz = {
            aktiv: () => uniform(0),
            richtung: () => uniform(new THREE.Vector2(0, 1)),
            saat: () => uniform(new THREE.Vector3()),
            wellen: () => uniform(new THREE.Vector3()),
            basis: () => uniform(0),
            ort: () => uniform(new THREE.Vector2()),
            n0: () => uniform(0),
            stau0: () => uniform(new THREE.Vector4()),
            stau1: () => uniform(new THREE.Vector4()),
            block0: () => uniform(new THREE.Vector4()),
            block1: () => uniform(new THREE.Vector4()),
            stufen: () => uniform(new THREE.Vector3()),
            decke: () => uniform(new THREE.Vector4()),
            deckeSturm: () => uniform(0),
            versatz: () => uniform(0),
            regenZeile: () => uniform(new THREE.Vector4()),
            regenSturm: () => uniform(0),
            regenVersatz: () => uniform(0),
            wort: () => uniform(0),
            regenHier: () => uniform(0),
        };
        if (u.front && Object.keys(satz).every((k) => k in u.front)) return u.front;
        const f = u.front || {};
        for (const [k, neu] of Object.entries(satz)) if (!(k in f)) f[k] = neu();
        u.front = this._uniformHeimatTeilen(f);
        return u.front;
    }

    // DIE RECHNUNG DER FRONT AUF DER KARTE: die Grundrechenarten `M` der EINEN Form der Front (phyto-wetter `frontForm`,
    // `stufenGewichte`, `naturMisch` — dieselbe Formel, die `wetterAt` mit Zahlen rechnet) mit Knoten. Zwei Zahlen rechnet sie als
    // Zahlen (`RECHNUNG_ZAHL`: die Konstanten der Tafeln falten vor der Karte), ein Knoten macht den Knoten; `wenn` wird `select`,
    // `glatt` `smoothstep` (dieselbe Hermite-Kante wie `lageGlatt`), `abschnitt` die Summe der Stufen über den Beginnen, `pick` eine
    // Kette von `select`.
    _frontRechnung() {
        const T = THREE.TSL;
        const Z = globalThis.__phytoCore.RECHNUNG_ZAHL;
        const zahl = (v) => typeof v === "number";
        const k = (v) => (zahl(v) ? T.float(v) : v);
        const zwei = (op, tsl) => (a, b) => (zahl(a) && zahl(b) ? Z[op](a, b) : k(a)[tsl](k(b)));
        const wahl = (c, a, b) =>
            Array.isArray(a) ? a.map((x, i) => wahl(c, x, b[i])) : a === b ? a : T.select(c, k(a), k(b));
        return {
            add: zwei("add", "add"),
            sub: zwei("sub", "sub"),
            mul: zwei("mul", "mul"),
            div: zwei("div", "div"),
            sin: (a) => (zahl(a) ? Z.sin(a) : T.sin(a)),
            floor: (a) => (zahl(a) ? Z.floor(a) : T.floor(a)),
            lt: zwei("lt", "lessThan"),
            le: zwei("le", "lessThanEqual"),
            gt: zwei("gt", "greaterThan"),
            ge: zwei("ge", "greaterThanEqual"),
            und: (a, b) =>
                typeof a === "boolean" ? (a ? b : false) : typeof b === "boolean" ? (b ? a : false) : a.and(b),
            wenn: (c, dann, sonst) => (typeof c === "boolean" ? (c ? dann() : sonst()) : wahl(c, dann(), sonst())),
            glatt: (a, b, v) => (zahl(a) && zahl(b) && zahl(v) ? Z.glatt(a, b, v) : T.smoothstep(k(a), k(b), k(v))),
            abschnitt: (v, S) =>
                zahl(v) ? Z.abschnitt(v, S) : S.slice(1).reduce((i, s) => i.add(T.step(k(s), v)), T.float(0)),
            pick: (i, liste) => {
                if (zahl(i)) return liste[i];
                let r = k(liste[liste.length - 1]);
                for (let j = liste.length - 2; j >= 0; j--) r = T.select(i.lessThan(j + 0.5), k(liste[j]), r);
                return r;
            },
        };
    }

    // DIE DECKUNG DER SCHICHT am Ort der Welt `wp` (ein TSL-vec2): die Natur am Ort — die EINE Form der Front (phyto-wetter
    // `frontForm` → `stufenGewichte` → `naturMisch` über die Deckung je Zeile), fern eine reine Funktion von Saat und Uhr — und in
    // der Blase des Spielers sein Versatz: voll bis `WETTER_ORT.hierM[0]`, bis `hierM[1]` weich in die Natur auslaufend (dasselbe
    // Maß, mit dem das Wort am Spieler das Feld der Region lenkt, `wetterFeldAm`). Am Spieler ist die Deckung genau `cloudCover`:
    // die Front kommt ohne Sprung an. Ohne die Form im Kern (ein Kern vor der Blase) die Deckung am Spieler.
    _frontDeckung(wp) {
        return this._frontAm(wp).x;
    }

    // DIE FRONT AM ORT `wp` (ein TSL-vec2) → vec2(Deckung, Regen): die Deckung wie `_frontDeckung`, dazu die Stärke des Regens
    // aus DERSELBEN Form — dieselben Gewichte der Stufen (`stufenGewichte`, die Schwellen, mit denen `wetterAt` am Spieler regnen
    // lässt) über den Regen je Zeile der Welt (`regenZeile`: der Kanal `rain` des Felds, das die Welt für die Zeile spricht,
    // `WEATHER_FIELD`) — und in der Blase der Versatz zum Regen am Spieler (`regenVersatz`, wie die Deckung). Die Form steht EINMAL als Funktion des
    // Shaders (`setLayout`): Kuppel, Karte, Spiegel und die Vorhänge des Regens (welt-licht `himmelSicht`, `H.amOrt`, drei
    // Proben je Strahl) rufen sie, statt sie viermal zu entrollen. Sie gilt, solange Gesetz und Form dieselben sind — ein Tausch
    // dieses Buchs oder der Form baut sie neu
    _frontAm(wp) {
        const T = THREE.TSL;
        const H = this._himmelUniformen();
        const P = globalThis.__phytoCore;
        if (!P || typeof P.frontForm !== "function") return T.vec2(H.cloudCover, 0);
        const U = this._frontUniformen();
        // DIE FUNKTION GILT, SOLANGE IHR TEXT GILT (fernost5 7.12.): die Vorhänge der Kuppel rufen sie erst, wenn ihr Programm baut
        // (`H.amOrt` im Rumpf der Sicht), die Deckung am Ort der Wolke (`frontHier`) schon beim Bau des Knotens — ein heißer Tausch
        // dieses Buchs oder eines Kerns dazwischen gab der Seite einen neuen Gegenstand derselben Methode, und die Kuppel trug ZWEI
        // `fn frontAm` in einem WGSL: ihr Programm baute nicht, der Himmel blieb schwarz (Nami, oberes Drittel 84,8 → 1,6, auch kalt
        // geladen). Der Schlüssel ist der Text der Methode und der Form, nie ihr Gegenstand; eine neue Fassung trägt einen neuen
        // Namen (`frontAm<n>`) — zwei Fassungen in einem Programm sind zwei Funktionen
        const schluessel = [
            AnazhRealm.prototype._frontAm,
            P.frontForm,
            P.stufenGewichte,
            P.naturMisch,
            JSON.stringify([P.LAGE_FENSTER, P.WETTER_ORT && P.WETTER_ORT.hierM]),
        ].join("\n");
        const gilt = (f) => f && f.U === U && f.schluessel === schluessel;
        // DIE FUNKTION LIEST IHRE UNIFORMS NUR ALS PARAMETER (fernost2 7.12.): three r184 hält den Code einer Funktion mit `setLayout`
        // EINMAL je Bauer-Klasse (`buildFunctionNode`, WeakMap je Knoten) — griff ihr Rumpf die Uniforms aus dem Abschluss, trug der
        // Code die Namen des Stoffs, der ihn zuerst baute, und die Kuppel las in `frontAm` `render.nodeUniform3` (vec3) als Basis und
        // `nodeUniform15` (vec2) als Gewicht: ihr WGSL war falsch getypt, ihr Programm baute nicht, der Himmel blieb schwarz (Nami
        // Nord, oberes Drittel 144,8 → 1). Jetzt reist jede Uniform als Argument, der Rumpf ist in jedem Stoff derselbe
        const PARAM = [
            ["richtung", "vec2"],
            ["saat", "vec3"],
            ["wellen", "vec3"],
            ["basis", "float"],
            ["ort", "vec2"],
            ["n0", "float"],
            ["stau0", "vec4"],
            ["stau1", "vec4"],
            ["block0", "vec4"],
            ["block1", "vec4"],
            ["stufen", "vec3"],
            ["decke", "vec4"],
            ["deckeSturm", "float"],
            ["versatz", "float"],
            ["regenZeile", "vec4"],
            ["regenSturm", "float"],
            ["regenVersatz", "float"],
            ["aktiv", "float"],
            ["deckungHier", "float"],
            ["wort", "float"],
            ["regenHier", "float"],
        ];
        if (!gilt(this._frontAmFn)) {
            const nr = this._frontAmFn ? (this._frontAmFn.nr || 0) + 1 : 0;
            const fn = T.Fn(([w, ...werte]) => {
                const U = Object.fromEntries(PARAM.map(([n], i) => [n, werte[i]]));
                const M = this._frontRechnung();
                const F = P.LAGE_FENSTER;
                const d = w.sub(U.ort);
                const basis = U.basis.add(d.x.mul(U.richtung.x)).add(d.y.mul(U.richtung.y));
                const quer = w.x.mul(U.richtung.y).sub(w.y.mul(U.richtung.x));
                const fenster = (a, b) => [a.x, a.y, a.z, a.w, b.x, b.y, b.z, b.w];
                const K = {
                    w: {
                        biege: U.saat.x,
                        feuchte: U.saat.y,
                        lage: U.saat.z,
                        wellen: [U.wellen.x, U.wellen.y, U.wellen.z],
                    },
                    stau: (n) => M.pick(M.add(M.sub(n, U.n0), F), fenster(U.stau0, U.stau1)),
                    blockiert: (n) => M.pick(M.add(M.sub(n, U.n0), F), fenster(U.block0, U.block1)),
                };
                const fr = P.frontForm(M, K, basis, quer);
                const gw = P.stufenGewichte(M, fr.front, fr.feuchte, {
                    sturm: U.stufen.x,
                    regen: U.stufen.y,
                    nebel: U.stufen.z,
                });
                const natur = P.naturMisch(M, U.decke.x, U.decke.y, U.decke.z, U.decke.w, U.deckeSturm, gw);
                const W = P.WETTER_ORT.hierM;
                const nah = T.float(1).sub(T.smoothstep(T.float(W[0]), T.float(W[1]), T.length(d)));
                // DAS WORT TRÄGT DIE KUPPEL (A160): ein Himmelszustand ist der Anteil des GANZEN Himmels (NWS, Forecast Terms:
                // „sunny“ 0/8, „mostly sunny“ 1–2/8) — solange das Wort des Spielers steht (`wort`, die Gewichtung aus `_frontTakt`),
                // gilt seine Deckung über jedem Strahl, nicht nur in der Blase: bis hier zeigte die Kuppel unter „sunny“ jenseits
                // von hierM (6,6 km, Höhe < 7° bei 800 m Schicht) die Front der Natur, 16,5 % des Himmels ≥ 5/8 (platz5-kuppel.cjs)
                const front = T.clamp(natur.add(U.versatz.mul(nah)), 0, 1);
                const deckung = T.mix(U.deckungHier, T.mix(front, U.deckungHier, U.wort), U.aktiv);
                const R = U.regenZeile;
                // der Vorhang hängt nur, wo die Zeile Regen gilt (ihr Gewicht `gw[2]`, die Schwelle der Form) — die Decke des
                // bewölkten Tags trägt keinen
                const naturR = M.mul(P.naturMisch(M, R.x, R.y, R.z, R.w, U.regenSturm, gw), gw[2]);
                const regenFront = T.clamp(naturR.add(U.regenVersatz.mul(nah)), 0, 1);
                const regen = T.mix(regenFront, U.regenHier, U.wort).mul(U.aktiv);
                return T.vec2(deckung, regen);
            }).setLayout({
                name: nr ? `frontAm${nr}` : "frontAm",
                type: "vec2",
                inputs: [{ name: "w", type: "vec2" }, ...PARAM.map(([name, type]) => ({ name, type }))],
            });
            this._frontAmFn = { U, schluessel, nr, fn };
        }
        const quelle = (n) => (n === "deckungHier" ? H.cloudCover : U[n]);
        return this._frontAmFn.fn(wp, ...PARAM.map(([n]) => quelle(n)));
    }

    // DER KÖRPER AM HIMMEL STEHT HINTER DER WOLKE (stern-station): Stern, Planet, Mond und Sonne liegen im Unendlichen, die Wolke
    // davor — ihr Licht trägt den Durchlass der EINEN Wolke in ihrer Richtung (`_wolkenMenge`, dieselbe Menge, mit der die Kuppel
    // die Wolke über Himmel und Band mischt: × (1 − Menge)). Bis hier addierten Feld und Mond ihr Licht auf die Wolke, die Sonne
    // stand deckend über ihr. Ein Faktor der Deckkraft: der additive Stoff trägt ihn als Licht, der deckende als Mischung.
    // Die Deckkraft davor merkt sich der Stoff (`_hinterBasis`): ein neues Gesetz der Wolke (`_kuppelFaden`) legt seinen Faktor neu
    // auf sie, nie ein zweites Mal darüber.
    _hinterDerWolke(mat) {
        const T = THREE.TSL;
        const B = this._hinterBasis || (this._hinterBasis = new WeakMap());
        if (!B.has(mat)) B.set(mat, mat.opacityNode || null);
        const dir = T.positionWorld.sub(T.cameraPosition).normalize();
        mat.opacityNode = (B.get(mat) || T.materialOpacity).mul(T.float(1).sub(this._wolkenMenge(dir)));
        return mat;
    }

    // DIE KARTE DES WURFS (licht.K4, die Cloud-Shadow-Map von Horizon/MSFS): je Texel die Menge der Wolke an EINEM Punkt der
    // Schicht in Welt-Koordinaten (`_wolkenFeld`, Zelle `zelleM`, `karte`² um den Punkt, an dem das Licht über dem Spieler die
    // Schicht quert) als Deckung der Sonne: die Menge, die die Kuppel als Deckkraft der Wolke zeichnet, gewogen mit dem Wetter
    // (`_wolkenGewicht`: klar 0). EIN Schirm-Pass, neu gemalt, wenn die Bild-Uhr `zugS` weiter ist, die Deckung oder die Mitte
    // wechselt (`_wolkenKarteTakt`) — nie je Fragment; die Mip-Kette trägt das Mittel der Karte für jeden Empfänger jenseits ihres
    // Rands und für das Wetter (`_wolkenSchatten`). r8: 0,34 MB mit Mips.
    _wolkenKarte() {
        const st = this.state;
        if (st.wolkenKarte) return this._karteZiel(st.wolkenKarte);
        const T = THREE.TSL;
        const W = AnazhRealm.WOLKEN_SCHICHT;
        const HG =
            AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
        const n = W.karte;
        const rt = new THREE.RenderTarget(n, n, {
            type: THREE.UnsignedByteType,
            format: THREE.RedFormat,
            depthBuffer: false,
            generateMipmaps: true,
            minFilter: THREE.LinearMipmapLinearFilter,
            magFilter: THREE.LinearFilter,
        });
        rt.name = "wolken-karte";
        rt.texture.name = "wolken-karte";
        const U = this._uniformHeimatTeilen({
            ursprung: T.uniform(new THREE.Vector2()),
            schicht: T.uniform(0),
            aktiv: T.uniform(0),
        });
        // das Gewicht des Wetters am Ort des Texels (`_frontDeckung`: in der Blase die Deckung des Spielers, fern die Front) —
        // dieselbe Deckung, mit der die Kuppel über ihm die Wolke zeichnet. Trägt ein Entwurf der Art HIMMEL den Himmel, ist die
        // Menge 1 − e^−τ seiner optischen Tiefe längs der Sonne über dem Texel (`feld(xz)` der Seite, die Deckung liest er selbst)
        const E = this._himmelKuppelAktiv() ? this._himmelEntwurf : null;
        const pass = AnazhRealm._schirmDreieck(
            () =>
                T.Fn(() => {
                    const u = U.ursprung.add(T.uv().mul(n).sub(0.5).mul(W.zelleM));
                    if (E) return T.vec4(T.float(1).sub(T.exp(E.Z.feld(u).negate())), 0, 0, 1);
                    const sp = u.mul(1 / ((1 + HG.projY) * W.hoeheM));
                    return T.vec4(this._wolkenFeld(sp).mul(this._wolkenGewicht(this._frontDeckung(u))), 0, 0, 1);
                })(),
            "wolken-karte"
        );
        st.wolkenKarte = { rt, U, pass, mitte: null, zeit: NaN, deckung: NaN, malZahl: 0, stufen: Math.log2(n) };
        return this._karteZiel(st.wolkenKarte);
    }

    // DAS GEWICHT DES WETTERS am Wurf (0 klar … 1 Regen) aus der Deckung (`cov`, ein TSL-Knoten): die Achse des Wetters selbst
    // (`WOLKEN_SCHICHT.deckung`, dieselben Zahlen, mit denen `_dayNightApplySkybox` die Deckung schreibt) — bei klarem Himmel
    // wirft keine Wolke, die verstreuten Spitzen der Kuppel bleiben Licht.
    _wolkenGewicht(cov) {
        const [klar, regen] = AnazhRealm.WOLKEN_SCHICHT.deckung;
        return THREE.TSL.clamp(cov.sub(klar).mul(1 / (regen - klar)), 0, 1);
    }

    // DER TAKT DER KARTE (je Bild aus `_weltLichtTakt`, nach der Bild-Uhr): die Mitte ist der Punkt, an dem das Licht über dem
    // Spieler die Schicht quert, auf die Zelle gelegt (dasselbe Gitter der Welt — kein Schwimmen); neu gemalt, wenn die Bild-Uhr
    // `zugS` weiter ist (der Zug 11 m/s: 1,1 m bei 16 m Zelle), die Deckung oder die Mitte wechselt. Der Null-Renderer malt nichts;
    // ohne Wurf des Lichts (`_lichtWirft`: castShadow und die Schatten-Karte des Renderers) ruht der Wurf (1) wie der Horizont
    // (`_horizontKarteTakt`).
    _wolkenKarteTakt() {
        this._luftKarteTakt();
        const st = this.state;
        const rend = st.renderer;
        const u = st.skyboxUniforms;
        if (!u || !rend || rend._isHeadlessNull || !st.rendererReady || !st.weltLicht) return;
        const pm = st.playerMesh || st.camera;
        if (!pm) return;
        this._entwurfHimmelTakt(pm);
        this._himmelKarteTakt();
        const K = this._wolkenKarte();
        if (!this._lichtWirft()) {
            K.U.aktiv.value = 0;
            return;
        }
        const W = AnazhRealm.WOLKEN_SCHICHT;
        const L = st.weltLicht.U.l0d.value;
        const wl = Number.isFinite(st.waterLevel) ? st.waterLevel : 0;
        const schicht = wl + W.hoeheM;
        const s = (schicht - pm.position.y) / Math.max(L.y, W.steilMin);
        const halb = (W.karte / 2) * W.zelleM;
        const mx = Math.round((pm.position.x + L.x * s) / W.zelleM) * W.zelleM - halb;
        const mz = Math.round((pm.position.z + L.z * s) / W.zelleM) * W.zelleM - halb;
        const t = u.time.value;
        const c = u.cloudCover.value;
        const gleich =
            K.mitte && K.mitte[0] === mx && K.mitte[1] === mz && K.deckung === c && Math.abs(t - K.zeit) < W.zugS;
        if (!gleich) {
            K.U.ursprung.value.set(mx, mz);
            if (!this._atmoZeichne(K.pass, K.rt)) return; // die Pipeline im Vorbau: der nächste Takt malt
            K.mitte = [mx, mz];
            K.zeit = t;
            K.deckung = c;
            K.malZahl++;
        }
        K.U.schicht.value = schicht;
        K.U.aktiv.value = 1;
    }

    // DER WURF DER WOLKE am Welt-Punkt `p` (der Faktor der direkten Sonne): der Strahl des Lichts (`_weltLicht` `l0d`, Sonne oder
    // Mond) quert die Schicht (`schicht` = Meeresspiegel + hoeheM) über `p` — dort liest er die Karte, bilinear. Zum Rand der Karte
    // steigt die Stufe in ihre Mip-Kette bis zum Mittel (`rand`); unter `steilMin` klemmt der Strahl, über der Schicht wirft keine
    // Wolke. DAS MITTEL TRÄGT DAS WETTER: wie viel Sonne im Mittel durchkommt, sagt schon das Richtlicht (lightMul der Wetter-Zeile) —
    // die Karte sagt nur, WO: der Durchlass (1 − Deckung) je Mittel der Karte (ihre letzte Mip-Stufe, `mittelMin` als Boden),
    // eine Lücke höchstens die klare Sonne (`sonneKlar`). Bis dahin nahm die Karte das Mittel ein zweites Mal: bewölkt lag die
    // Wiese unter 1,5 % der Sonne. Vor der ersten Karte 1. Leser: jeder Empfänger der Sonne (`_sonnenSicht` → die Kaskade,
    // der Licht-Baustein von Feld und Panorama).
    _wolkenSchatten(p) {
        const T = THREE.TSL;
        const W = AnazhRealm.WOLKEN_SCHICHT;
        const K = this._wolkenKarte();
        const L = this._weltLicht().U.l0d;
        const s = K.U.schicht.sub(p.y).div(T.max(L.y, W.steilMin));
        const q = p.xz.add(L.xz.mul(s)).sub(K.U.ursprung).div(W.zelleM).add(0.5).div(W.karte);
        const r = T.max(T.abs(q.x.sub(0.5)), T.abs(q.y.sub(0.5))).mul(2);
        const menge = T.texture(K.rt.texture, q)
            .level(T.smoothstep(W.rand, 1, r).mul(K.stufen))
            .r.mul(K.U.aktiv);
        const mittel = T.texture(K.rt.texture, T.vec2(0.5)).level(K.stufen).r.mul(K.U.aktiv);
        const durch = T.min(
            T.float(1)
                .sub(menge)
                .div(T.max(T.float(1).sub(mittel), W.mittelMin)),
            this._himmelUniformen().sonneKlar
        );
        return T.mix(durch, T.float(1), T.step(K.U.schicht, p.y));
    }

    // DIE HIMMELS-SICHT in Richtung `vDir` (normiert, ein TSL-Knoten; welt-licht.js `himmelSicht`): die EINE Atmosphäre dieser Welt
    // (`_atmoLutBau`) und ihre Wolken — die Kuppel zeichnet sie, das Wasser und jeder glatte Stoff spiegeln sie (`_spiegelPass`).
    // DER HIMMEL WIRD GEMALT UND GELESEN (A210; Hillaire 2020, EGSR „A Scalable and Production Ready Sky and Atmosphere“: die
    // Sicht des Himmels als Tafel je Richtung, Kuppel < 1 ms): jeder Leser (Kuppel, Spiegel, Naht) liest die Karte der Sicht
    // (`_himmelKarte`, Oktaeder der ganzen Kugel) mit EINEM Griff; gemalt wird sie in Zeilen-Phasen, ganz nach jedem Sprung von
    // Uhr, Sonne oder Ort (`_himmelKarteTakt`). Scharf je Bildpunkt bleiben Sonne, Mond und Sterne (eigene Stoffe hinter der
    // Wolke, `_wolkenMenge`). Jeder Ruf baut den Pass der Karte mit dem Gesetz von jetzt (Tausch, Band, Polarlicht, Entwurf).
    // Bis hier rechnete die Kuppel `himmelSicht` je Bildpunkt: 7,04 von 32,2 ms an der OMEN, Auge 2 m, Blick waagrecht
    _himmelSicht(vDir) {
        this._himmelKarte().neu = true; // der Pass baut im nächsten Takt der Karte mit dem Gesetz von jetzt, einmal für alle Leser

        // das Polarlicht bleibt scharf am Leser (A210): sein Zittern liegt im Schirm (IGN × Bild) und mittelt erst unter TRAA — in
        // der Karte stand es je Texel still, ein Gitter von 2 Texeln am Horizont der Nacht; es rechnet nur, wo es brennt (`U.an`)
        const k = THREE.TSL.exp2(this._himmelKarteLies(vDir).rgb)
            .mul(this._atmoLutBau().U.licht)
            .add(this._polarlicht(vDir));
        (this._polarlichtKnoten || (this._polarlichtKnoten = new WeakSet())).add(k);
        // der Knoten trägt das ganze Band (Bauch, Wolken, Risse), wenn sein Satz es trägt (`_kosmosBand`)
        const UB = this.state.skyboxUniforms && this.state.skyboxUniforms.band;
        if (UB && UB.bauch) (this._bandKnoten || (this._bandKnoten = new WeakSet())).add(k);
        return k;
    }
    // die Karte in Richtung `dir` (TSL): rgb = log2 der Sicht in Einheiten des Lichts (÷ `U.licht`, die Belichtung liest der
    // Leser von jetzt)
    _himmelKarteLies(dir) {
        const T = THREE.TSL;
        // das Ziel steht vor dem ersten Leser (A160 `_karteZiel`: sonst zerstört das erste Malen die Textur seiner Bindegruppe)
        return T.texture(
            this._karteZiel(this._himmelKarte()).rt.texture,
            this._himmelOktTsl(T.normalize(dir)).mul(0.5).add(0.5)
        );
    }
    // DIE SICHT IN RICHTUNG `vDir`, je Texel der Karte gerechnet (welt-licht.js `himmelSicht`) → vec4(log2(Sicht ÷ Licht), 1)
    _himmelSichtRoh(vDir) {
        const HG =
            AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
        // die Wolke der Sicht trägt die Front an IHREM Ort (`_frontAm` → vec2(Deckung, Regen), das Wetter als Blase) — EIN Ruf,
        // `H.frontHier`, den die Sicht einmal hält und Muster, Dicke und Licht der Wolke teilen (welt-licht `himmelSicht`)
        // … und sucht unter der Decke den Regen der Front (die Vorhänge, `H.amOrt`)
        // (A173: beide aus der Front-Karte `_frontKarteLies`, EIN Griff je Leser — die Kuppel rechnet `_frontAm` nie mehr je Pixel)
        const front = this._frontKarteLies(this._frontOrt(vDir));
        // … und die Luft vor ihr die Front längs des Wegs bis zur Schicht (am Horizont bis `hor[0]` geklemmt, 53 km), gewogen mit
        // ihrer Streuung — dieselbe Karte, aus der jeder Stoff seine Luft liest (`_luftFront`)
        const T = THREE.TSL;
        const weg = vDir.mul(T.float(AnazhRealm.WOLKEN_SCHICHT.hoeheM).div(T.max(vDir.y, T.float(HG.hor[0]))));
        // Trägt ein Entwurf der Art HIMMEL die Wolke (`_himmelKuppelAktiv`), zeichnet die Sicht den wolkenlosen Himmel und legt
        // seine Kuppel darüber: Bild = Wolke (vormultipliziert, in Licht) + (1 − Deckkraft) · Himmel dahinter
        const E = this._himmelKuppelAktiv();
        const H = Object.assign(
            this._himmelAm(front.x, (wp) => this._frontKarteLies(wp)),
            {
                frontHier: E ? T.vec2(__weltLicht.deckungWolkenlos(HG), front.y) : front,
                frontLuft: this._luftFront(weg),
                // der Winkel eines Texels der Karte am Horizont (π ÷ N längs der Kante des Oktaeders): bis zu ihm trägt die Wolke ihr
                // Rauschen, darüber ihr Mittel (welt-licht `wolkenMenge`, Hillaire 2020: die Sicht-Karte trägt nur, was ihr Texel hält)
                spurRad: Math.PI / AnazhRealm.HIMMEL_ENTWURF.kuppel,
            }
        );
        const A = this._atmoLutBau();
        const licht = T.max(A.U.licht, 1e-30);
        let k0 = __weltLicht.himmelSicht(A, HG, H, vDir).div(licht);
        if (E) {
            const d = this._himmelKuppelRoh(vDir);
            k0 = d.rgb.add(k0.mul(T.float(1).sub(d.a)));
        }
        const k = k0;
        // im Logarithmus: die Sicht in Licht spannt Nacht bis Mittag über mehr als 2^40, die halbe Fließkomma trägt linear nur
        // 6e-8 … 65504 — log2 hält jede Stufe auf ≤ 1,1 % (10 Bit Mantisse bei |log2| ≤ 64; OMEN 16.12.: linear gedeckelt war der Tag schwarz)
        return T.vec4(T.log2(T.max(k, 1e-30)), 1);
    }

    // DER RUFER DER ART HIMMEL (A160, Vertrag in meister-1512/ergaenzer.md): eine Entwurf-Seite der Art „himmel“ (ihr Welt-Block
    // trägt bindung · build · zeichne · bewege) zeichnet die Wolke dieser Welt. bindung → build im Werker je Schlüssel
    // `sha:Minute:500-m-Zelle` (eine Funktion aus Saat, Ort und Uhr — der Sprung der Uhr ist kalt), zeichne EINMAL je sha (ein
    // Graph), bewege je neuem Bau. `kuppel(dir)` steht an der Stelle von `_wolkenMenge` und der Wolke der Sicht, `feld(xz)` an der
    // Stelle von `_wolkenFeld` in der Karte des Wurfs: Sterne, Mond, Polarlicht und der Schatten am Boden folgen von selbst.
    // Die Kuppel liegt als Oktaeder-Halbkugel (Cigolle et al. 2014, JCGT 3(2): Fehler ≤ 1e-6 im Hin und Zurück) in 512², eine von
    // acht Zeilen-Phasen je Bild. Ohne gültige Seite bleibt die Wolke der Welt, der Grund steht in `state.entwurfNaht.himmel`.
    static himmelSchluessel(sha, tW, x, z) {
        const E = AnazhRealm.HIMMEL_ENTWURF;
        const minute = Math.floor((Number(tW) || 0) / E.minuteS);
        const ix = Math.floor((Number(x) || 0) / E.zelleM);
        const iz = Math.floor((Number(z) || 0) / E.zelleM);
        return {
            schluessel: `${sha}:${minute}:${ix},${iz}`,
            tBezug: minute * E.minuteS,
            cx: (ix + 0.5) * E.zelleM,
            cz: (iz + 0.5) * E.zelleM,
        };
    }
    // die ganze Kugel (y oben) auf das Quadrat [−1, 1]² und zurück (Cigolle et al. 2014, JCGT 3(2), Oktaeder): die obere Halbkugel
    // ist die Raute |e.x| + |e.y| ≤ 1, die untere klappt in die Ecken — die Sicht unter dem Horizont (Auge über der Decke, ferne
    // Luft) bleibt ihre eigene Richtung
    static himmelOkt(d) {
        const s = Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]) || 1;
        const px = d[0] / s;
        const pz = d[2] / s;
        if (d[1] >= 0) return [px, pz];
        return [(1 - Math.abs(pz)) * (px >= 0 ? 1 : -1), (1 - Math.abs(px)) * (pz >= 0 ? 1 : -1)];
    }
    static himmelOktZurueck(e) {
        let x = e[0];
        let z = e[1];
        const y = 1 - Math.abs(x) - Math.abs(z);
        if (y < 0) [x, z] = [(1 - Math.abs(z)) * (x >= 0 ? 1 : -1), (1 - Math.abs(x)) * (z >= 0 ? 1 : -1)];
        const l = Math.hypot(x, y, z) || 1;
        return [x / l, y / l, z / l];
    }
    _himmelOktTsl(dir) {
        const T = THREE.TSL;
        const s = T.abs(dir.x).add(T.abs(dir.y)).add(T.abs(dir.z)).max(1e-6);
        const p = T.vec2(dir.x, dir.z).div(s);
        const vz = T.vec2(T.select(p.x.greaterThanEqual(0), 1, -1), T.select(p.y.greaterThanEqual(0), 1, -1));
        const unten = T.vec2(T.float(1).sub(T.abs(p.y)), T.float(1).sub(T.abs(p.x))).mul(vz);
        return T.select(dir.y.greaterThanEqual(0), p, unten);
    }
    _himmelOktZurueckTsl(e) {
        const T = THREE.TSL;
        const y = T.float(1).sub(T.abs(e.x)).sub(T.abs(e.y));
        const vz = T.vec2(T.select(e.x.greaterThanEqual(0), 1, -1), T.select(e.y.greaterThanEqual(0), 1, -1));
        const unten = T.vec2(T.float(1).sub(T.abs(e.y)), T.float(1).sub(T.abs(e.x))).mul(vz);
        const p = T.select(y.greaterThanEqual(0), e, unten);
        return T.normalize(T.vec3(p.x, y, p.y));
    }
    // die Welt am Schlüssel in der Sprache der Seite (`vomRufer`): Uhr, Wolke am Ort, Wind und Weg (Meter, geschlossen), Höhe
    static himmelW(q) {
        const k = q.wolke || {};
        const wolke = {};
        for (const n of Object.keys(k)) if (typeof k[n] === "number" || typeof k[n] === "string") wolke[n] = k[n];
        const s = q.sonne;
        return {
            tWelt: q.tBezug,
            wolke,
            T: k.tC,
            Td: k.taupunktC,
            deckung: k.deckung,
            wind: q.wind.ms,
            wegXM: q.wind.weg[0],
            wegZM: q.wind.weg[1],
            hoehe: q.hoehe,
            boden: q.boden,
            meer: q.boden < 0 ? 1 : 0,
            sonne: s ? (Array.isArray(s) ? s.slice(0, 3) : [s.x, s.y, s.z]) : undefined,
        };
    }
    // ein Bau kommt an: der erste zeichnet den Graphen, jeder weitere bewegt ihn → null | der Riss des Nervs
    static himmelBauNehmen(H, bau) {
        return AnazhRealm.himmelRuferHaelt(globalThis.__samenCore.entwurfHimmelNimm(H, bau), H.sha);
    }
    // DER NERV DES RUFERS (A160, still bis zum Bruch, O(1) auf dem Zähler, den der Rufer ohnehin führt): je sha EIN Graph — jeder
    // weitere ist ein Neubau der Pipeline (WGSL, Rauschen ≈ 2 s) im laufenden Bild. → null | die Meldung mit Wert, Band, Täter
    static himmelRuferHaelt(graphen, sha) {
        if (!(graphen > 1)) return null;
        return `HIMMEL-RUFER: ${graphen} Graphen für sha ${sha} (Soll 1 je sha, zeichne einmal, dann bewege) · Täter stamm/bild-himmel.js _entwurfHimmelAntwort`;
    }
    // DER SELBSTTEST des Rufers mit einem Prüf-Werk (nie in der Welt): fünf Schlüssel → ein Graph, vier Bewegungen; der Nerv
    // feuert bei zwei Graphen; gleiche Minute und Zelle → gleicher Schlüssel und gleiche Welt (der Sprung ist kalt); die Kuppel
    // hält das Hin und Zurück des Oktaeders
    static himmelRuferHaeltSelbsttest() {
        const v = [];
        const A = AnazhRealm;
        let zeichne = 0;
        const K = {
            build: (p) => ({ U: [p.tWelt], abgeleitet: { tBau: p.tWelt } }),
            zeichne: () => (zeichne++, { setze: () => {} }),
            bewege: (Z, b) => Z.setze(b),
        };
        const H = { K, T: {}, sha: "pruef", Z: null, graphen: 0, bewegt: 0 };
        for (let i = 0; i < 5; i++) {
            const q = A.himmelSchluessel("pruef", i * 61, 0, 0);
            const riss = A.himmelBauNehmen(
                H,
                K.build(A.himmelW({ tBezug: q.tBezug, wind: { ms: [1, 0], weg: [i, 0] } }))
            );
            if (riss) v.push(`der Nerv feuert beim Bau ${i}: ${riss}`);
        }
        if (H.graphen !== 1 || zeichne !== 1 || H.bewegt !== 4)
            v.push(`fünf Bauten: ${H.graphen} Graphen, ${H.bewegt} Bewegungen (Soll 1 und 4)`);
        if (!A.himmelRuferHaelt(2, "x")) v.push("zwei Graphen je sha feuern nicht");
        if (A.himmelRuferHaelt(1, "x")) v.push("ein Graph feuert");
        const a = A.himmelSchluessel("s", 3601, 120, -10);
        const b = A.himmelSchluessel("s", 3659, 499, -499);
        if (a.schluessel !== b.schluessel)
            v.push(`gleiche Minute und Zelle, zwei Schlüssel (${a.schluessel} ≠ ${b.schluessel})`);
        if (A.himmelSchluessel("s", 3660, 120, -10).schluessel === a.schluessel)
            v.push("die nächste Minute trägt denselben Schlüssel");
        const q = {
            tBezug: a.tBezug,
            wolke: { tC: 12, deckung: 0.4, x: {} },
            wind: { ms: [3, 1], weg: [5, 6] },
            hoehe: 2,
            boden: 4,
        };
        if (JSON.stringify(A.himmelW(q)) !== JSON.stringify(A.himmelW(JSON.parse(JSON.stringify(q)))))
            v.push("gleiche Welt am Schlüssel, zwei Bitten (der Sprung wäre nicht kalt)");
        let fehler = 0;
        for (let i = -8; i <= 8; i++)
            for (let j = -8; j <= 8; j++) {
                const e = [i / 8, j / 8];
                if (Math.abs(e[0]) === 1 || Math.abs(e[1]) === 1) continue; // der Rand des Quadrats: die Naht der unteren Halbkugel, zwei Punkte, eine Richtung
                const r = A.himmelOkt(A.himmelOktZurueck(e));
                fehler = Math.max(fehler, Math.abs(r[0] - e[0]), Math.abs(r[1] - e[1]));
            }
        if (!(fehler < 1e-6)) v.push(`Oktaeder hin und zurück: Fehler ${fehler} (Soll < 1e-6)`);
        return v;
    }

    // die Kuppel trägt einen gezeichneten Entwurf (Graph, nicht tot, Ziel gemalt)
    _himmelKuppelAktiv() {
        const E = this._himmelEntwurf;
        return !!(E && E.Z && !E.tot && E.faden);
    }
    // die Wolke der Seite in Richtung `dir` (TSL, `kuppel(dir)`): vormultipliziert (rgb in Licht-Einheiten der Sonne, a Deckkraft),
    // unter dem Horizont auslaufend wie die Wolke der Welt (`hor`, welt-licht `wolkenMenge`). Leser: die Karte der Sicht und die
    // Deckung vor Sonne, Mond und Sternen (`_wolkenMenge`)
    _himmelKuppelRoh(dir) {
        const T = THREE.TSL;
        const HG =
            AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
        const E = AnazhRealm.HIMMEL_ENTWURF;
        const d = T.normalize(dir);
        const c = this._himmelEntwurf.Z.kuppel(d);
        const m = T.smoothstep(T.float(HG.hor[0]), T.float(HG.hor[1]), d.y);
        const A = this._atmoLutBau();
        return T.vec4(T.min(c.rgb.mul(A.U.sonneE), E.deckelLicht).mul(m), T.clamp(c.a, 0, 1).mul(m));
    }
    // DIE KARTE DER SICHT (A210): ein Ziel für Welt und Entwurf, Oktaeder der ganzen Kugel in `kuppel`², halbe Fließkomma
    _himmelKarte() {
        const st = this.state;
        const n = AnazhRealm.HIMMEL_ENTWURF.kuppel;
        // ein Gedächtnis mit seinem Schlüssel, der Größe: ein getauschtes Maß legt ein neues Ziel an (das alte bleibt den Lesern,
        // die noch an ihm hängen, bis sie neu bauen — zerstört würde es in ihrem Submit)
        if (st.himmelKarte && st.himmelKarte.rt.width === n) return this._karteZiel(st.himmelKarte);
        const rt = new THREE.RenderTarget(n, n, {
            type: THREE.HalfFloatType,
            format: THREE.RGBAFormat,
            depthBuffer: false,
            generateMipmaps: false,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
        });
        rt.name = rt.texture.name = "himmel-karte";
        // ein neues Ziel: jeder Leser des alten baut neu (die Kuppel am Merker `_polarlichtKuppel`; OMEN 16.12.: sonst las sie
        // das alte, nie mehr gemalte Ziel — der Tag weiß)
        this._polarlichtKnoten = this._bandKnoten = null;
        st.himmelKarte = { rt, pass: null, phase: 0, ganz: true, sonne: null, auge: null, gemalt: 0 };
        // das Ziel steht vor dem ersten Leser (A160 `_karteZiel`): sonst zerstört das erste Malen die Abtast-Textur, die der Leser
        // schon band — „Destroyed texture himmel-karte used in a submit“ (OMEN 16.12. 23:01), jeder Submit verworfen, das Bild schwarz
        return this._karteZiel(st.himmelKarte);
    }
    // der Pass der Karte mit dem Gesetz von jetzt (der alte fällt): eine Zeilen-Phase malt jede `zeilen`-te Zeile, `ganzU` alle —
    // das erste Bild nach dem Bau ist ganz
    _himmelKarteNeu() {
        const T = THREE.TSL;
        const K = this._himmelKarte();
        const E = AnazhRealm.HIMMEL_ENTWURF;
        if (K.pass && K.pass.material) K.pass.material.dispose();
        const phaseU = T.uniform(0);
        const ganzU = T.uniform(1);
        K.pass = AnazhRealm._schirmDreieck(
            () =>
                T.Fn(() => {
                    // ein zusammenhängendes Band je Phase, nie jede n-te Zeile: eine Wellenfront (8×8 Bildpunkte) trägt sonst immer eine
                    // Zeile der Phase und zahlt die ganze Sicht (OMEN 13.12.: verzahnt 3,3 ms je Bild für 1/12 der Karte)
                    const band = T.floor(T.uv().y.mul(E.zeilen));
                    const trifft = T.abs(band.sub(phaseU)).lessThan(0.5).or(ganzU.greaterThan(0.5));
                    const c = T.vec4(0).toVar();
                    T.If(trifft, () => {
                        c.assign(this._himmelSichtRoh(this._himmelOktZurueckTsl(T.uv().mul(2).sub(1))));
                    });
                    T.Discard(trifft.not());
                    return c;
                })(),
            "himmel-karte"
        );
        K.phaseU = phaseU;
        K.ganzU = ganzU;
        K.ganz = true;
        K.passGemalt = K.stumm = 0; // ein neuer Pass baut seine Pipeline: der Nerv schweigt bis zu seinem ersten Malen
        return K;
    }
    // DER TAKT DER KARTE (je Bild aus `_wolkenKarteTakt`): eine Zeilen-Phase je Bild; GANZ nach dem Bau des Passes, wenn die Sonne
    // seit dem letzten Bild weiter lief, als eine Phase im Bild verbergen kann (`sonneRad`: Sprung der Uhr, Fahrt durch die Zeit),
    // oder das Auge sprang (`augeM`) — die Welt steht im ersten Bild, wie sie kalt dort stünde
    _himmelKarteTakt() {
        const st = this.state;
        const K = st.himmelKarte;
        if (!K) return;
        if (K.neu || !K.pass) {
            K.neu = false;
            this._himmelKarteNeu();
        }
        const E = AnazhRealm.HIMMEL_ENTWURF;
        const s = this._atmoLutBau().U.sonne.value;
        const cam = st.camera;
        const p = cam ? cam.position : null;
        const sonne = [s.x, s.y, s.z];
        const auge = p ? [p.x, p.y, p.z] : [0, 0, 0];
        if (K.sonne) {
            const dot = sonne[0] * K.sonne[0] + sonne[1] * K.sonne[1] + sonne[2] * K.sonne[2];
            const l = Math.hypot(...sonne) * Math.hypot(...K.sonne) || 1;
            if (Math.acos(Math.min(1, Math.max(-1, dot / l))) > E.sonneRad) K.ganz = true;
        } else K.ganz = true;
        if (!K.auge || Math.hypot(auge[0] - K.auge[0], auge[1] - K.auge[1], auge[2] - K.auge[2]) > E.augeM)
            K.ganz = true;
        K.ganzU.value = K.ganz ? 1 : 0;
        K.phaseU.value = K.phase;
        if (!this._atmoZeichne(K.pass, K.rt)) {
            // die Pipeline im Vorbau: der nächste Takt malt — DER NERV DER KARTE (A210): malte dieser Pass schon einmal und steht
            // dann länger als einen Umlauf der Phasen, liest jede Kuppel und jeder Spiegel eine Sicht, die das Gesetz nicht mehr trägt
            K.stumm = (K.stumm || 0) + 1;
            if (AnazhRealm.himmelKarteSteht(K.passGemalt, K.stumm, E.zeilen))
                this._bruchMelden(
                    `HIMMEL-KARTE steht: ${K.stumm} Takte ungemalt nach ${K.passGemalt} Malen dieses Passes (Schwelle ${E.zeilen} = ein Umlauf der Phasen; Hillaire 2020: die Sicht-Tafel folgt jedem Bild) · Täter stamm/bild-himmel.js _himmelKarteTakt`
                ); // prettier-ignore
            return;
        }
        K.stumm = 0;
        K.passGemalt = (K.passGemalt || 0) + 1;
        K.sonne = sonne;
        K.auge = auge;
        K.gemalt++;
        if (K.ganz) K.ganzN = (K.ganzN || 0) + 1;
        K.ganz = false;
        K.phase = (K.phase + 1) % E.zeilen;
    }

    _entwurfHimmelRufen() {
        const st = this.state;
        const N = st.entwurfNaht || (st.entwurfNaht = {});
        const SC = globalThis.__samenCore;
        return Promise.all([
            this._entwurfWeltSeiten("himmel"),
            this._entwurfDreiP || (this._entwurfDreiP = import("three/webgpu")),
        ]).then(([seiten, D]) => {
            const s = seiten && seiten[0];
            const fn = (n) => s && ((s.W && typeof s.W[n] === "function") || (s.K && typeof s.K[n] === "function"));
            const fehlt = s ? ["bindung", "build", "zeichne", "bewege"].filter((n) => !fn(n)) : [];
            if (!s || fehlt.length) {
                this._entwurfHimmelWeg();
                const grund = !s
                    ? "keine Entwurf-Seite der Art himmel — die Wolke der Welt bleibt"
                    : `die Seite ${s.sha} trägt ${fehlt.join(", ")} nicht — die Wolke der Welt bleibt`;
                N.himmel = Object.assign({ sha: s ? s.sha : null, grund }, s && SC ? SC.entwurfTeile(s) : {});
                if (this._himmelGrundGeloggt !== grund) this.log(`HIMMEL-RUFER: ${(this._himmelGrundGeloggt = grund)}`);
                return null;
            }
            N.himmel = Object.assign({ sha: s.sha, g: s.g }, SC ? SC.entwurfTeile(s) : {});
            const H = this._himmelEntwurf;
            if (H && !H.tot && H.sha === s.sha && H.seite === s.K && H.seiteW === s.W) return H;
            this._entwurfHimmelWeg();
            return this._entwurfHimmelNeu(s, D);
        }, (e) => this._bruchMelden("HIMMEL-RUFER: die Seiten der Art himmel antworten nicht — " + String((e && e.message) || e), e)); // prettier-ignore
    }
    _entwurfHimmelNeu(s, D) {
        const SC = globalThis.__samenCore;
        const TS = D.TSL;
        const A = this._atmoLutBau();
        const um = { auge: TS.uniform(new D.Vector3(0, 2, 0)), dt: TS.uniform(0) };
        // der Rufer ohne Welt ist EINER (samen-core `entwurfHimmelRufer`, das Skelett-Studio ruft denselben); die Welt reicht nur
        // ihre Umwelt: das Luftlicht der Atmosphäre und die Deckung der Front
        const H = Object.assign(
            SC.entwurfHimmelRufer(s, D, {
                auge: um.auge,
                tWelt: um.dt,
                deckung: (xz) => this._frontDeckung(xz),
                himmel: (dir) => A.himmelFarbe(dir).div(A.U.licht.mul(A.U.sonneE)),
            }),
            { faden: false, um }
        );
        H.url = URL.createObjectURL(new Blob([H.quelle], { type: "text/javascript" }));
        H.werker = new Worker(H.url, { type: "module", name: "himmel" });
        H.werker.onmessage = (ev) => {
            try {
                this._entwurfHimmelAntwort(H, ev.data);
            } catch (e) {
                this._entwurfHimmelBruch(H, "die Antwort des Werkers bricht — " + String((e && e.message) || e), e);
            }
        };
        H.werker.onerror = (ev) =>
            this._entwurfHimmelBruch(H, "der Werker bricht — " + String((ev && ev.message) || ev));
        this._himmelEntwurf = H;
        this.log(`HIMMEL-RUFER: Seite ${s.sha} (g ${s.g}) gerufen — bindung und build im Werker, zeichne einmal, bewege je Minute und Zelle`); // prettier-ignore
        return H;
    }
    _entwurfHimmelAntwort(H, m) {
        if (H !== this._himmelEntwurf || H.tot || !m || !H.warte || m.id !== H.warte.id) return;
        if (m.fehler) return this._entwurfHimmelBruch(H, "build bricht im Werker — " + String(m.fehler));
        const w = H.warte;
        H.warte = null;
        const t0 = performance.now();
        const erst = !H.Z;
        const riss = AnazhRealm.himmelBauNehmen(H, m.bau);
        H.ms = performance.now() - t0;
        if (riss && riss !== H.riss) this._bruchMelden((H.riss = riss));
        const tb = m.bau && m.bau.abgeleitet && m.bau.abgeleitet.tBau;
        H.tBau = Number.isFinite(tb) ? tb : w.tBezug;
        H.bodenY = w.bodenY;
        if (erst) this.log(`HIMMEL-RUFER: ${H.sha} gezeichnet in ${H.ms.toFixed(0)} ms (ein Graph je sha) — seine Wolke malt in die Karte der Sicht`); // prettier-ignore
        const K = this.state.wolkenKarte;
        if (K) K.zeit = NaN;
    }
    _entwurfHimmelBruch(H, text, e) {
        if (H.tot) return;
        H.tot = true;
        const N = this.state.entwurfNaht || (this.state.entwurfNaht = {});
        N.himmel = Object.assign({}, N.himmel, { sha: H.sha, grund: text + " — die Wolke der Welt bleibt" });
        if (this._himmelEntwurf === H) this._entwurfHimmelWeg();
        this._bruchMelden(`HIMMEL-RUFER (Seite ${H.sha}, stamm/bild-himmel.js): ${text}`, e);
    }
    _entwurfHimmelWeg() {
        const H = this._himmelEntwurf;
        if (!H) return;
        this._himmelEntwurf = null;
        if (H.werker) H.werker.terminate();
        if (H.url) URL.revokeObjectURL(H.url);
        if (H.faden) this._kuppelFaden();
    }
    // der Takt des Rufers (je Bild aus `_wolkenKarteTakt`): neu lesen, wenn die Seiten sich ändern; eine Bitte je neuem Schlüssel;
    // Auge und Uhr als Uniform; eine Zeilen-Phase der Kuppel
    _entwurfHimmelTakt(pm) {
        const anstoss = `${this._entwurfSeitenN || 0}|${this._entwurfSeiten ? this._entwurfSeiten.size : 0}`;
        if (anstoss !== this._himmelAnstoss || this._himmelRuferFn !== this._entwurfHimmelRufen) {
            this._himmelAnstoss = anstoss;
            this._himmelRuferFn = this._entwurfHimmelRufen;
            this._entwurfHimmelRufen();
        }
        const H = this._himmelEntwurf;
        if (!H || H.tot) return;
        // ein Wurf der Seite (ihr TSL beim ersten Malen, ihre Uniforms) ist der Bruch des ENTWURFS, nicht der Welt: der Rufer fällt
        // laut beim Namen mit dem Ort im Code, der Grund steht in `state.entwurfNaht.himmel`, die Wolke der Welt bleibt (Vertrag)
        try {
            this._entwurfHimmelMalen(H, pm);
        } catch (e) {
            this._entwurfHimmelBruch(H, "der Takt der Kuppel bricht — " + String((e && e.message) || e), e);
        }
    }
    _entwurfHimmelMalen(H, pm) {
        const st = this.state;
        const cam = st.camera || pm;
        const p = cam.position;
        const tW = this._wolkenZeit || 0;
        const wl = Number.isFinite(st.waterLevel) ? st.waterLevel : 0;
        const q = AnazhRealm.himmelSchluessel(H.sha, tW, p.x, p.z);
        if (q.schluessel !== H.schluessel && !H.warte) {
            H.schluessel = q.schluessel;
            const by0 = this._terrainMacroSurfaceY(q.cx, q.cz);
            const by = Number.isFinite(by0) ? by0 : wl;
            const w = AnazhRealm.himmelW({
                tBezug: q.tBezug,
                wolke: this._wolkenAmOrt(q.cx, q.cz, q.tBezug - this._wolkenSaat()),
                wind: this._wolkenWind(q.tBezug),
                hoehe: p.y - wl,
                boden: by - wl,
                sonne: this._sonnenRichtung(),
            });
            H.warte = { id: ++H.id, tBezug: q.tBezug, bodenY: by };
            // das EINE Auge (samen-core entwurfRuf): der Himmel reicht keinen Blick; die Nähe der Altform ist [x, Höhe über Boden, z]
            const hy = Math.max(2, p.y - by);
            H.werker.postMessage({ id: H.id, w, auge: { cx: q.cx, cy: hy, cz: q.cz, naehe: [q.cx, hy, q.cz] } });
        }
        if (!H.Z) return;
        H.um.auge.value.set(p.x, Math.max(2, p.y - (Number.isFinite(H.bodenY) ? H.bodenY : wl)), p.z);
        H.um.dt.value = tW - H.tBau;
        if (!H.faden) {
            H.faden = true;
            this._kuppelFaden();
            // die Karte der Sicht trägt jetzt `kuppel(dir)` der Seite: ihr erstes, ganzes Malen geschieht hier, im Fang des Rufers
            this._himmelKarteTakt();
            // der Pass der Wurf-Karte trägt jetzt `feld(xz)` der Seite: sein erstes Malen geschieht hier, im Fang des Rufers
            const K = st.wolkenKarte;
            if (K && K.pass) this._atmoZeichne(K.pass, K.rt);
            this.log(`HIMMEL-RUFER: die Kuppel der Seite ${H.sha} trägt den Himmel (Sicht, Menge, Wurf)`);
        }
    }

    // DAS POLARLICHT AM HIMMEL (erleben.sinne.feld S1: „Polarlicht um den MAGNETISCHEN Pol“) — ein Leser des Felds des Planeten
    // (planet-core `planetMagnetfeld` · `polarlichtStaerke`, der Auftrag `planet-feld` am Ort der Welt, `_sonnenAnkerFragen`): der
    // Sehstrahl `vDir` durchläuft die leuchtende Schicht (POLARLICHT.hoehenKm) in Proben; jede Probe liegt in der Höhe h über dem
    // Boden-Punkt im Abstand s (die Krümmung des Planeten: h = s·tan e + s²/2R), dessen geomagnetische Breite der Weg zum Pol
    // trägt (λ = |λm| + s/R·cos(Azimut − Pol)); dort leuchtet das Band des Gesetzes (Gauß um die Mitte des Ovals zur Stunde,
    // ± Halbbreite) mit dem Höhenprofil der Linien (grün 557,7 nm am Fuß, rot 630 nm darüber), längs des Ovals gefaltet und in
    // Strahlen gestreift (der Vorhang), und der Weg durch die Schicht hebt den Saum am Horizont (das Band von der Seite).
    // So steht es, wo das Gesetz es hinlegt: unter dem Oval die Krone im Zenit, 500 km davor ein Bogen tief im Pol-Himmel,
    // jenseits von ≈ 1 200 km nur noch der rote Saum am Horizont. Die Kosten tragen nur die Himmels-Pixel der Nacht, in deren
    // Reichweite ein Oval leuchtet (`an` 0: ein Zweig, keine Probe); die Wolke davor deckt es (`_wolkenMenge`).
    _polarlicht(vDir) {
        const T = THREE.TSL;
        const U = this._polarlichtUniformen();
        const zeit = this._himmelUniformen().time;
        const P = AnazhRealm.POLARLICHT;
        return T.Fn(() => {
            const L = T.vec3(0).toVar();
            T.If(U.an.greaterThan(0).and(vDir.y.greaterThan(-0.05)), () => {
                const quer = T.max(T.length(vDir.xz), 1e-4);
                const tanE = vDir.y.div(quer).toVar();
                const dAz = T.atan(vDir.x, vDir.z.negate()).sub(U.polAz).toVar(); // Spiel-x Ost, Spiel-z Süd
                const [cP, sP] = [T.cos(dAz).toVar(), T.sin(dAz).toVar()];
                const [o557, o630] = [T.float(0).toVar(), T.float(0).toVar()]; // die Linien des Sauerstoffs (nm)
                const [h0, dh] = [P.hoehenKm[0], (P.hoehenKm[1] - P.hoehenKm[0]) / P.proben];
                // der Punkt der Schicht in der Höhe h (km) längs des Sehstrahls: sein Boden-Abstand s, sein Weg längs des Ovals, seine
                // Lage im Band (u, in Halbbreiten) und unter den Bögen (n, in Bogen-Abständen quer zum Oval; der Abstand atmet längs)
                const lage = (h) => {
                    const q = tanE.mul(tanE).add(h.mul(2).div(U.R)).toVar();
                    const s = U.R.mul(T.sqrt(q).sub(tanE)).toVar();
                    const laengs = s.mul(sP).toVar();
                    const falte = T.mx_noise_float(T.vec3(laengs.div(P.falteKm), zeit.mul(P.falteHz), 0.5));
                    const grad = U.lm
                        .add(
                            s
                                .div(U.R)
                                .mul(180 / Math.PI)
                                .mul(cP)
                        )
                        .sub(U.mitte)
                        .sub(falte.mul(P.falteGrad));
                    const n = grad.mul(U.R.mul(Math.PI / 180).div(P.bogenAbstandKm)).add(falte.mul(P.bogenAtmen));
                    return { q, laengs, u: grad.div(U.halb), n: n.toVar() };
                };
                // DIE BÖGEN IM OVAL: das Gauß-Band des Gesetzes ist die Zone, in der dünne Bögen stehen (`bogenDickeKm` breit, alle
                // `bogenAbstandKm` quer zum Oval) — die Probe trägt das Mittel der Bögen über IHREN Abschnitt des Strahls (von der
                // vorigen Probe bis zu ihr: das Integral der Bogen-Treppe C(n) = ⌊n⌋ + Rampe(n − ⌊n⌋), nie ein Punkt, der zwischen zwei
                // Proben einen Bogen verfehlt); über viele Bögen trägt sie das Band, nie mehr, nie weniger
                const kb = (0.5 * P.bogenDickeKm) / P.bogenAbstandKm;
                const treppe = (n) => T.floor(n).add(T.smoothstep(0.5 - kb, 0.5 + kb, T.fract(n)));
                // DER VERSATZ DER PROBEN (interleaved gradient noise je Bildpunkt, je Bild um den goldenen Schnitt verschoben): die Proben
                // stehen je Pixel und Bild in anderen Höhen — die Geschichte des Bilds (TRAA) mittelt die Schicht stetig, statt sie in
                // `proben` Stufen zu schichten
                const j = T.fract(
                    T.float(52.9829189)
                        .mul(T.fract(T.dot(T.screenCoordinate.xy, T.vec2(0.06711056, 0.00583715))))
                        .add(T.float(T.frameId).mul(0.618034))
                ).toVar();
                // DER STRAHL, DER DAS OVAL VERFEHLT (A173): die Lage im Band wächst längs des Strahls monoton (s steigt mit h, cP steht),
                // die Falte rückt sie um höchstens `falteGrad` — liegt sie an beiden Enden der Schicht jenseits `randU` Halbbreiten auf
                // DERSELBEN Seite, trägt jede Probe ≤ exp(−randU²) = 4,8·10⁻⁶ des Bands, und die 33 Rausch-Lesungen der Schleife fallen
                // (Hillaire 2020: der Himmel kostet < 1 ms je Bild; die Nacht ohne Oval am Strahl zahlt nur diese zwei Wurzeln)
                const gradOhneFalte = (h) =>
                    U.lm
                        .add(
                            T.sqrt(tanE.mul(tanE).add(U.R.reciprocal().mul(2 * h)))
                                .sub(tanE)
                                .mul(cP.mul(180 / Math.PI))
                        )
                        .sub(U.mitte)
                        .toVar();
                const [gA, gB] = [gradOhneFalte(h0 - dh), gradOhneFalte(P.hoehenKm[1])];
                const rand = U.halb.mul(P.randU).add(P.falteGrad);
                const trifft = AnazhRealm.polarlichtStrahlTrifft(T.min(gA, gB), T.max(gA, gB), rand, T);
                T.If(trifft, () => {
                    const nVor = lage(j.sub(0.5).mul(dh).add(h0)).n.toVar();
                    T.Loop(P.proben, ({ i }) => {
                        const h = T.float(i).add(j).mul(dh).add(h0).toVar();
                        const { q, laengs, u, n } = lage(h);
                        const band = T.exp(u.mul(u).negate());
                        const [mitteN, halbN] = [n.add(nVor).mul(0.5), T.max(n.sub(nVor).abs(), kb * 0.5).mul(0.5)];
                        const bogen = treppe(mitteN.add(halbN))
                            .sub(treppe(mitteN.sub(halbN)))
                            .div(halbN.mul(2));
                        nVor.assign(n);
                        const strahl = T.mx_noise_float(T.vec3(laengs.div(P.strahlKm), zeit.mul(P.strahlHz), 7.5))
                            .mul(P.strahlTiefe)
                            .add(1);
                        // der Weg durch die Schicht je Höhe: ds/dh = √((1 + q) ÷ q), bis zum Deckel des Bands von der Seite
                        const weg = T.min(T.sqrt(q.add(1).div(T.max(q, 1e-6))), P.wegMax)
                            .mul(band)
                            .mul(bogen);
                        const [ug, uo] = [h.sub(P.gruenKm).div(P.gruenFussKm), h.sub(P.gruenKm).div(P.gruenKopfKm)];
                        const eG = T.select(h.lessThan(P.gruenKm), T.exp(ug.mul(ug).negate()), T.exp(uo.negate()));
                        const ur = h.sub(P.rotKm).div(P.rotHalbKm);
                        o557.addAssign(eG.mul(weg).mul(strahl));
                        o630.addAssign(T.exp(ur.mul(ur).negate()).mul(weg));
                    });
                    // die Spalte im Zenit über der Mitte des Bands trägt `an` (die Summe des Profils, POLARLICHT.norm); die Luft am
                    // Horizont dämpft (τ je Luftmasse), die Wolke davor deckt
                    const luft = T.exp(T.float(P.tauLuft).div(T.max(vDir.y, 0.02)).negate());
                    const k = U.an
                        .mul(luft)
                        .mul(T.float(1).sub(this._wolkenMenge(vDir)))
                        .div(P.norm);
                    L.assign(
                        T.vec3(...P.gruenTon)
                            .mul(o557)
                            .add(T.vec3(...P.rotTon).mul(o630.mul(P.rotJeGruen)))
                            .mul(k)
                    );
                });
            });
            return L;
        })();
    }

    // DIE UNIFORMS DES POLARLICHTS (`_polarlicht`, `_polarlichtTakt`): in derselben geteilten Heimat wie die des Himmels
    _polarlichtUniformen() {
        const u = this._himmelUniformen();
        if (u.polarlicht) return u.polarlicht;
        const { uniform } = THREE.TSL;
        u.polarlicht = this._uniformHeimatTeilen({
            an: uniform(0), // die Leuchtdichte des grünen Bands über dem Oval (Einheiten der EINEN Skala), 0: kein Polarlicht
            polAz: uniform(0), // das Azimut zum geomagnetischen Pol der eigenen Halbkugel (rad, von Nord über Ost)
            lm: uniform(0), // der Betrag der geomagnetischen Breite des Orts (Grad)
            mitte: uniform(67), // die Mitte des Ovals zur Stunde (Grad geomagnetisch)
            halb: uniform(3), // die Halbbreite des Bands (Grad)
            R: uniform(6371), // der Radius des Planeten (km)
        });
        return u.polarlicht;
    }
    // DIE KUPPEL TRÄGT DAS POLARLICHT: ein Himmel, dessen Knoten vor dem Gesetz gebaut wurde (ein heißer Tausch dieses Buchs: die
    // Kuppel steht, ihr Knoten ist der alte), bekommt EINMAL den Knoten der Himmels-Sicht neu (`_himmelSicht`) — nie GRÜN mit dem
    // alten Himmel; der Spiegel des Wassers liest seine Sicht beim nächsten Bau
    _polarlichtKuppel() {
        const m = this.state.skybox && this.state.skybox.material;
        if (!m || (this._polarlichtKnoten && this._polarlichtKnoten.has(m.colorNode))) return;
        m.colorNode = this._himmelSicht(THREE.TSL.normalize(THREE.TSL.positionLocal));
        m.needsUpdate = true;
    }

    // DER TAKT DES POLARLICHTS (im Takt der Kuppel, `_dayNightApplySkybox`): das Feld am Ort (`_polarlichtFeld`, einmal je Welt, am Merker
    // der Frage dieser Welt) und die Stunde → die Mitte des Ovals, die Richtung zum Pol, die Leuchtdichte; jenseits seiner Reichweite (der rote Kopf
    // unter dem Horizont) und am Tag des Gesetzes steht `an` auf 0. Die Mitte aus dem Gesetz (MAGNET_GESETZ, wie
    // `polarlichtStaerke`): die Sprosse vergleicht das gezeichnete Band am Ort mit der Stärke des Gesetzes (Abweichung 0).
    _polarlichtTakt(u) {
        this._polarlichtKuppel();
        const U = this._polarlichtUniformen();
        // das Feld gehört der Frage dieser Welt (`_sonnenAnkerFrage` fällt mit ihr, `WELT_GRENZE.gedaechtnis`)
        // DAS FELD AM ORT: steht der Anker der Welt (`_sonnenAnkerFragen`), fragt der Himmel den Planeten EINMAL je Frage nach
        // seinem Feld an diesem Ort (planet-core `planetMagnetfeld`, Grad; die Heimat am Anker, eine Reise-Welt an ihrem Teil) —
        // dieselbe Frage wie die der Nadel (`_kompassNadel`); bis zur Antwort steht kein Polarlicht
        const frage = this._sonnenAnkerFrage;
        const pf = this._polarlichtFeld;
        if (frage && this._sonnenAnker && (!pf || pf.frage !== frage)) {
            const t = frage.teil;
            const [samen, grad] = [this._planetSamen(), 180 / Math.PI];
            this._polarlichtFeld = { frage, feld: null };
            (t
                ? Promise.resolve({ breite: t.breite, laenge: t.laenge })
                : this._planetAnker("Sonne").then((a) => ({ breite: a.breite * grad, laenge: a.laenge * grad }))
            )
                .then((l) =>
                    this._planetAuftrag({ type: "planet-feld", samen, breite: l.breite, laenge: l.laenge }, "Sonne")
                )
                .then(
                    (o) =>
                        this._polarlichtFeld &&
                        this._polarlichtFeld.frage === frage &&
                        (this._polarlichtFeld.feld = o.feld)
                )
                .catch((e) =>
                    this._bruchMelden("POLARLICHT: das Feld am Ort fehlt — " + String((e && e.message) || e), e)
                );
        }
        const F = pf && pf.frage === frage ? pf.feld : null;
        const M = globalThis.__planetCore;
        const A = this._sonnenAnker;
        if (!U || !F || !M || !A || !(A.koerper.radiusKm > 0)) return U && (U.an.value = 0);
        const G = M.MAGNET_GESETZ;
        const P = AnazhRealm.POLARLICHT;
        const stunde = (((this._schauUhr() % 1) + 1) % 1) * 24;
        const c = Math.cos((stunde * 2 * Math.PI) / 24);
        const lm = Math.abs(F.geomagBreiteGrad);
        const mitte = G.ovalDaemmerungGrad - (G.ovalDaemmerungGrad - G.ovalNachtGrad) * Math.max(0, c);
        const R = A.koerper.radiusKm;
        const reichKm = Math.sqrt(2 * R * P.hoehenKm[1]) + 3 * G.ovalHalbGrad * (Math.PI / 180) * R;
        const nah = Math.abs(mitte - lm) * (Math.PI / 180) * R < reichKm;
        const zumPol = F.geomagBreiteGrad >= 0 ? F.deklinationGrad : F.deklinationGrad + 180;
        U.polAz.value = (zumPol * Math.PI) / 180;
        U.lm.value = lm;
        U.mitte.value = mitte;
        U.halb.value = G.ovalHalbGrad;
        U.R.value = R;
        U.an.value = c >= 0 && nah ? (P.kR * P.cdJeKR) / __weltLicht.EINHEIT_LX : 0;
        // DIE SPROSSE (erleben.sinne.feld S1) je Stunde der Nacht: das Oval steht 60–75° geomagnetisch, das Band am Ort folgt dem
        // Gesetz (`polarlichtStaerke`), und der Himmel weist zum selben Pol wie die Nadel (`_kompassStand`, dieselbe Deklination)
        const schl = `${F.geomagBreiteGrad.toFixed(2)}/${Math.round(stunde)}`;
        if (c < 0 || this._polarlichtSprosse === schl) return;
        this._polarlichtSprosse = schl;
        const band = Math.exp(-(((lm - mitte) / G.ovalHalbGrad) ** 2));
        const K = this._kompassStand;
        const nadel =
            K && Number.isFinite(K.dekl) ? Math.abs(((((K.dekl - F.deklinationGrad) % 360) + 540) % 360) - 180) : null;
        // die Wörter des Buchs (plan/worte.json) wie die Probe des Kompasses (`planetFeldProbe`): das Oval dieser Stunde, wo es
        // mindestens halb so hell leuchtet (exp(−u²) ≥ ½ ⇔ |u| ≤ √ln 2), in geomagnetischer Breite um den Pol des Felds
        const halbHell = G.ovalHalbGrad * Math.sqrt(Math.LN2);
        this._sprosse(
            "erleben.sinne.feld",
            1,
            [
                {
                    wort: "polarlicht_um_magnetischen_pol_min_grad",
                    wert: mitte - halbHell,
                    richtung: "≥",
                    soll: 60,
                    einheit: "°",
                },
                {
                    wort: "polarlicht_um_magnetischen_pol_max_grad",
                    wert: mitte + halbHell,
                    richtung: "≤",
                    soll: 75,
                    einheit: "°",
                },
                {
                    wort: "polarlicht band gegen gesetz",
                    wert: Math.abs(band - M.polarlichtStaerke(lm, stunde)),
                    richtung: "≤",
                    soll: 0.01,
                },
                ...(nadel == null
                    ? []
                    : [{ wort: "kompass_abw_magnetpol_grad", wert: nadel, richtung: "≤", soll: 5, einheit: "°" }]),
            ],
            "",
            null,
            "welt"
        ); // Geltungsraum: das Feld des Planeten ist EINES je Welt
    }

    // ### Skybox ###
    createGalaxySkybox() {
        this._himmelKuppelBauen();
        // Das Sternfeld (mit den Wandelsternen) ist Fern-Deko: es baut NACH der Bühne (`_tickBootFernDeko`), der
        // Himmel selbst bleibt Boot. Headless baut sofort (die Playtest-Bänder sehen die volle Szene). Alle
        // Konsumenten (_dayNightApplyStarField · Kamera-Pin) sind null-sicher (starField/starFieldUniforms).
        if (this.state.renderer && this.state.renderer._isHeadlessNull) {
            // V8.28 6.G4.b A — echtes Stern-Feld als THREE.Points
            this._buildStarField();
        } else {
            this._fernDekoDeferred = true; // Instanz-Feld (this._x — nicht serialisiert)
        }
        // V8.28 6.G4.b D — Welt-Wasser (Wave-Plane in Senken)
        this._buildWaterPlane();
        // Die Ferne tragen Fern-Ring + Feld-Pass (die Luft dunstet sie, V18.530) — keine eigene Fern-Kulisse
        // (Canopy-Shell) auf dem Boot-Pfad.
    }
    // DIE KUPPEL — EIN Bauer, sein eigener Faden (A143b; gezogen aus `createGalaxySkybox`, studio-bruecke `_bauerZog`: bis hier
    // verlangte jeder Tausch dieses Buchs, der die Kuppel änderte, die kalte Seite, weil derselbe Bauer Sternfeld und Wasser legt).
    // Idempotent: ein zweiter Bau ersetzt den ersten → 1
    _himmelKuppelBauen() {
        // Skybox als MeshBasicNodeMaterial (TSL): die Himmels-Sicht der EINEN Atmosphäre + horizont-genordete Wolken.
        // vDir = normalize(positionLocal) hält den Sample-Punkt in Welt-Richtung, egal wo der Spieler steht.
        // Live-Uniforms in `state.skyboxUniforms` (`.value`-Setter): _dayNightApplySkybox (cloudCover; die Tönung über
        // himmelTint, den Träger des Tints), _loopRender (time aus der Bild-Uhr _bildZeit).
        const TSL = THREE.TSL;
        // Idempotent am Chokepoint: ein zweiter Bau ERSETZT den ersten statt eine zweite Kuppel zu
        // stapeln (kein Doppel-Heap).
        if (this.state.skybox) {
            if (this.state.scene) this.state.scene.remove(this.state.skybox);
            if (this.state.skybox.geometry) this.state.skybox.geometry.dispose();
            if (this.state.skybox.material) this.state.skybox.material.dispose();
            this.state.skybox = null;
        }
        const { normalize, positionLocal } = TSL;
        const finalColor = this._himmelSicht(normalize(positionLocal));

        const skyboxGeometry = new THREE.SphereGeometry(500, 32, 32);
        const skyboxMaterial = new THREE.MeshBasicNodeMaterial();
        skyboxMaterial.colorNode = finalColor;
        skyboxMaterial.side = THREE.BackSide;
        skyboxMaterial.depthWrite = false;
        AnazhRealm._himmelImUnendlichen(skyboxMaterial);

        this._himmelUniformen();

        const skybox = new THREE.Mesh(skyboxGeometry, skyboxMaterial);
        skybox.name = skyboxMaterial.name = "himmel"; // der Stoff trägt den Namen seiner Art (A143b)
        skybox.userData.zeichenSchicht = "himmel"; // nach allem Opaken: nur Himmel-Pixel zahlen (`_zeichenRang`, T3)
        // V10.0-j — Skybox wirft keine Schatten (BackSide-Hülle um die Welt).
        skybox.castShadow = false;
        skybox.receiveShadow = false;
        this.state.scene.add(skybox);
        this.state.skybox = skybox;
        this.log("Galaxy-Skybox erstellt (V10.0-f-1 TSL)");
        return 1;
    }

    // Deferierter Fern-Deko-Bau: das Sternfeld (mit den Wandelsternen) erscheint EINMAL, sobald die Bühne steht —
    // synchron im Boot stähle er dem Boden-Streaming den Frame. No-op ohne `_fernDekoDeferred`
    // (headless baut sofort in createGalaxySkybox).
    // DAS GESETZ DES ERSTEN BILDS (w27-ankunft-erstbild, ankunft.K5): zeigt der Himmel der Ankunft keinen Stern (`_sterneZeigen`,
    // dieselbe Frage, die das Feld zeichnen lässt), baut es erst nach dem Rundblick (`_nachlauf` durch) — headless kalt hielt sein
    // Bau 64 ms am Stück im Takt unter dem Ladeschirm, mittags für ein Bild ohne einen Stern.
    _tickBootFernDeko() {
        if (!this._fernDekoDeferred) return;
        if (!this._buehneSteht()) return;
        const st = this.state;
        if (this._sterneZeigen === false && (!st._weltbildDa || st._nachlauf != null)) return;
        this._fernDekoDeferred = false;
        try {
            this._buildStarField();
        } catch (err) {
            // Fern-Deko reißt den ewigen Loop nie — laut beim Namen (K22), nie tödlich
            this._stoffBruch("die Fern-Deko (Sterne)", err);
        }
    }

    // DER HIMMEL IST DIE SICHT DER EINEN KOSMOS-FUNKTION (kosmos-umfang, welt-licht.js `kosmos`): die Saat des Planeten
    // (`_planetSamen`, dieselbe, die sein Gelände trägt) und das Jahr seines Ort-Gesetzes → die Heim-Galaxie, der Heim-Stern, sein
    // System. Jeder Punkt des Felds IST ein Stern der Funktion — Richtung vom Heim-Stern in der Ekliptik, Größe aus absoluter
    // Größe, Entfernung und Staub, Ton aus seiner Temperatur —, und die Wandelsterne SIND die Planeten des Heim-Systems auf ihren
    // Bahnen am Tag der Welt (`worldMeta.tag` + Uhr, in Stufen von `HIMMEL.kosmosSchrittTage`), samt dem Lichtwechsel der
    // veränderlichen Sterne. Der Stand lebt EINMAL je Saat (`_kosmosStand`): Feld und Sichtbarkeit lesen ihn; ein neuer Samen (ein
    // Welt-Wechsel) baut das Feld des neuen Himmels. Bis kosmos-umfang würfelte das Feld 2 800 Punkte gleichverteilt auf die
    // Kuppel (Mulberry32 aus worldMeta.seed, Größen aus `sternZaehlung`) und drei feste Wandelsterne (−4,2 · −2,3 · −1,0) — kein
    // Punkt hatte einen Stern, kein Wandelstern eine Bahn, keine Galaxie eine Ebene; nach einem Welt-Wechsel blieb der alte Himmel.
    _kosmosJetzt() {
        const st = this.state,
            wm = st.worldMeta;
        let k = this._kosmosStand;
        if (!k || k.wm !== wm || (wm && (k.seed !== wm.seed || k.gesetz !== wm.gesetz))) {
            const saat = this._planetSamen();
            const jahrTage = this._gelaende().ort.klimaHeute.jahrTage;
            if (!k || k.saat !== saat || k.jahrTage !== jahrTage) {
                const K = __weltLicht.kosmos(saat, { jahrTage });
                k = this._kosmosStand = { saat, jahrTage, K, H: __weltLicht.kosmosHimmel(K), t: NaN, zeit: null };
            }
            k.wm = wm;
            k.seed = wm ? wm.seed : undefined;
            k.gesetz = wm ? wm.gesetz : undefined;
        }
        const t = (wm ? wm.tag || 0 : 0) + this._schauUhr();
        const schritt = AnazhRealm.HIMMEL.kosmosSchrittTage;
        const ts = Math.floor(t / schritt) * schritt;
        if (ts !== k.t) {
            k.t = ts;
            k.zeit = __weltLicht.kosmosZeit(k.K, ts);
        }
        return k;
    }

    // Sterne als diskrete Billboards statt Shader-Noise: Noise hat keinen Pixel-Footprint und aliast bei
    // Kamera-Rotation (Blinken); diskrete Quads rastert die GPU mit echtem Anti-Aliasing. Die Punkte und ihre Folge: die Sterne
    // des Himmels (`kosmosHimmel`, nach Index), danach die Planeten des Heim-Systems. Sidereal-Rotation mit timeOfDay um eine
    // geneigte Achse, Position folgt der Kamera; AdditiveBlending.
    // DIE SICHTBARKEIT IST PHYSIK (V18.530): jeder Punkt trägt seine scheinbare Helligkeit als Größenklasse
    // (`userData.mags`, ihr Licht die Instanz-Farbe), die Dämmerung setzt die Grenzgröße (der Kanal `grenze` der EINEN
    // Tag-Achse, `_tagAchse`) — am Tag sieht man nur, was heller als die Grenze des Tages steht, in der Dämmerung erscheinen die hellen Planeten, dann die hellen Sterne, in
    // tiefer Nacht alle. Die Planeten sind PUNKTE des Felds — keine Kugeln.
    // Befund 04.10. (Blick-Tour 7-birke): drei Math.random-Kugeln (10–30 m auf 400 m = 3–8° — 6–16 Monde
    // breit, Zufallsfarbe, unbeleuchtet) standen am Mittagshimmel; die pinke war die sichtbare.
    _buildStarField() {
        if (!this.state.scene || typeof THREE === "undefined") return;
        // ein Neubau (ein neuer Himmel nach dem Welt-Wechsel) ERSETZT das Feld: das alte verlässt Szene und GPU
        const alt = this.state.starField;
        if (alt) {
            if (alt.parent) alt.parent.remove(alt);
            this._instanzAbschied(alt);
            alt.geometry.dispose();
            alt.material.dispose();
            this.state.starField = null;
            this.state.starFieldUniforms = null;
        }
        const k = this._kosmosJetzt();
        const H = k.H,
            Z = k.zeit;
        const NP = Z.planeten.length;
        const STAR_COUNT = H.n + NP;
        const RADIUS = 480; // knapp innerhalb der Skybox-Sphere (500)
        const positions = new Float32Array(STAR_COUNT * 3);
        const mags = new Float32Array(STAR_COUNT);
        for (let i = 0; i < H.n; i++) {
            for (let c = 0; c < 3; c++) positions[i * 3 + c] = RADIUS * H.richtung[i * 3 + c];
            mags[i] = H.mag[i];
        }
        // die Veränderlichen am Tag des Felds, die Planeten auf ihren Bahnen
        H.wechsel.forEach(([n], q) => (mags[n] = Z.wechselMag[q]));
        Z.planeten.forEach((p, q) => {
            const i = H.n + q;
            for (let c = 0; c < 3; c++) positions[i * 3 + c] = RADIUS * p.richtung[c];
            mags[i] = p.mag;
        });
        // Jeder Stern ist ein 4-Vertex-Quad in einer InstancedMesh: die Quad-uv ist per TSL `attribute("uv", "vec2")` WGSL-konform
        // lesbar → die Streu-Scheibe um die Mitte. Quad-Normal zeigt zum Sphären-Zentrum (die Kamera — starField.position folgt ihr).
        const TSL = THREE.TSL;
        const { uniform, attribute, vec2, vec4, float, length } = TSL;

        const uOpacity = uniform(0.5);
        // DAS PIXEL AUF DER KUGEL (licht-eine-skala, S13): die Kante eines Pixels des Szenen-Ziels in Welt-Einheiten auf der
        // Stern-Kugel (`_dayNightApplyStarField` schreibt sie aus Blickfeld und Höhe des Ziels).
        const uPixel = uniform(1);
        // DAS AUGE (stern-sicht): die Verstärkung Auge → Schirm aus der Grenzgröße der EINEN Tag-Achse (`_sternAuge`, EIN Schreiber
        // `_dayNightApplyStarField`) — die Schwelle des angepassten Auges für einen Punkt am Himmel daneben
        const uAuge = uniform(0);

        const planeGeo = new THREE.PlaneGeometry(1, 1);
        // DAS LICHT JE PUNKT als Halbmesser in Grad (`aKante`, `_sternPunkt` schreibt ihn mit seinem Licht): (aKante ÷ θ0)² = E ÷ E_Feld
        const aKante = new THREE.InstancedBufferAttribute(new Float32Array(STAR_COUNT), 1);
        planeGeo.setAttribute("aKante", aKante);
        const SB = AnazhRealm.HIMMEL.sternBild;
        const GRAD = 180 / Math.PI;
        // die Fehlerfunktion im Knoten (Abramowitz–Stegun 7.1.26, die Tafel `AnazhRealm.ERF_AS`)
        const [ep, e1, e2, e3, e4, e5] = AnazhRealm.ERF_AS;
        const erf = TSL.Fn(([x]) => {
            const ax = TSL.abs(x);
            const t = float(1).div(ax.mul(ep).add(1));
            const poly = t.mul(e5).add(e4).mul(t).add(e3).mul(t).add(e2).mul(t).add(e1).mul(t);
            return TSL.sign(x).mul(float(1).sub(poly.mul(TSL.exp(ax.mul(ax).negate()))));
        });
        // E ÷ E_G des Punkts (unten: DAS GLIED AUGE → SCHIRM) — hier zuerst, die Scheibe über Weiß (unten) liest ihn schon im Ort
        const kq = attribute("aKante", "float").div(SB.theta0);
        const eFeld =
            (__weltLicht.KOSMOS.sternLx0 * 10 ** (-0.4 * __weltLicht.KOSMOS.feldGrenze)) / __weltLicht.EINHEIT_LX;
        const ueber = kq.mul(kq).mul(eFeld).mul(uAuge).mul(SB.kern).div(SB.schwelle);
        // DAS LICHT DES KERNS im belichteten Raum (E × uAuge × SB.kern: so hell stünde das EINE Pixel, das ihn ganz trägt) und DIE
        // SCHEIBE ÜBER WEISS (stern-groesse): trägt der Kern mehr als das Bild-Weiß der Tonkurve (`sternBild.weiss`), steht er als
        // Scheibe auf Weiß, deren Fläche sein Licht trägt — π·r² · Weiß = Licht des Kerns, r = √(Licht ÷ Weiß ÷ π) Pixel. Der Fluss
        // bleibt: über Weiß wächst die Fläche statt der Helligkeit, r ∝ √E wie im Gesetz der Profis (Stellarium `StelSkyDrawer::
        // computeRCMag`: der Halbmesser ∝ √Leuchtdichte, unter dem kleinsten dimmt das Licht statt der Fläche). Bis hier schnitt
        // die Schulter der Tonkurve jedes Kern-Pixel über Weiß ab: der Stern der Klasse 0 stand so groß wie der der Klasse 4
        // (GTX 1050, Dorf Mitternacht: sichtbare Fläche 21 ↔ 7 Pixel, Spitze höchstens Luma 182 — „Sterne gleich große Punkte“).
        const kernLicht = ueber.mul(SB.schwelle);
        // DIE BLENDE AM ORT HEBT DEN PUNKT NIE (himmel1): der Stern steht auf der Schwelle des SCHIRMS — die örtliche Adaption hob
        // den Himmel fern der Leuchten um ihre Blende (Nacht am Dorf: k ohne Leuchten 391 650 ÷ mit 7 992 = × 49) und mit ihm
        // jeden Punkt samt Saum: der Stern an der Grenzgröße stand 49-mal über der Schwelle, sein Saum (r ∝ √E) endete 7-mal
        // weiter, ein Hof von bis zu 88 Pixeln (GTX 1050, Auflösung 50 %, Δ Luma ≥ 20). Der Punkt teilt die Blende hier, wie er
        // die Belichtung teilt: nach der Kette steht er, wo das Gesetz ihn will — der Kern ≤ 1 Pixel (Spencer u. a. 1995: σ 0,02°).
        const OAU = this._ortAdaption(null);
        const blendeOrt = OAU.blendeBei(TSL.screenUV);
        const weiss = float(SB.weiss);
        const rWeiss = TSL.sqrt(TSL.max(kernLicht.div(weiss), 1).div(Math.PI)); // in Pixeln
        // DER SAUM AUF DEM GEBIET DES PAPIERS, SEIN ENDE UNTER DER STUFE DES SCHIRMS (stern-groesse 2): die Anteile kern · nah ·
        // fern gelten bis 10° (`sternBild.gebiet`, Spencer u. a. 1995) — jeder Saum ist auf diesem Gebiet normiert, nie auf der
        // Scheibe des Punkts. Das Quad endet, wo der Saum DIESES Punkts unter eine Stufe der Ausgabe fällt (`sternBild.ende`, je
        // Saum die Hälfte): dort trägt er kein Bit mehr, es gibt keine Kante zu sehen. Damit wächst das Bild mit dem Licht wie das
        // Streulicht des Auges — der nahe Saum r ∝ E^(1/3), der ferne r ∝ E^(1/2) (die Profis: Stellarium `computeRCMag` legt
        // den Halbmesser in der Nacht auf L^0,56 — 0,7 × α_wa ÷ α_da bei L_wa 3,75, L_da 50 cd/m²). Bis hier war der Saum auf
        // der Scheibe `aKante` = 0,03° · 10^(0,2·(G − m)) normiert und endete an ihr: sein Licht drängte sich hinein und stand an
        // ihrem Rand über der Schwelle — ein harter Hof um jeden hellen Punkt (Dorf Mitternacht, GTX 1050), und die Punkte der
        // Klassen 2–6 standen gleich groß (sichtbare Fläche 13,8 · 10,9 · 6,7 Pixel je Band).
        const gp = uPixel.mul(GRAD / RADIUS); // Grad je Pixel
        const a = gp.mul(0.5).add(SB.a);
        // ∫ 2πθ (θ + a)^(−3) dθ und ∫ 2πθ (θ + a)^(−2) dθ von 0 bis zum Gebiet
        const aR = a.add(SB.gebiet);
        const I3 = float(1)
            .div(a.mul(2))
            .sub(float(1).div(aR))
            .add(a.div(aR.mul(aR).mul(2)))
            .mul(2 * Math.PI);
        const I2 = TSL.log(aR.div(a))
            .add(a.div(aR))
            .sub(1)
            .mul(2 * Math.PI);
        // das ganze Licht des Punkts im belichteten Raum (E × uAuge) je Pixel² des Saums, an der halben Stufe des Schirms
        const sLicht = ueber.mul(gp.mul(gp)).mul((2 * SB.schwelle) / (SB.kern * SB.ende));
        const tEnde = TSL.max(TSL.pow(sLicht.mul(SB.nah).div(I3), 1 / 3), TSL.sqrt(sLicht.mul(SB.fern).div(I2)));
        // der Halbmesser des Quads in Welt-Einheiten auf der Kugel: bis zum Ende des Saums, mindestens `minPx` Pixel, höchstens
        // das Gebiet; dazu die Scheibe über Weiß samt ihrem Kanten-Pixel (nur über Weiß)
        const halbSaum = TSL.max(TSL.min(tEnde.sub(a), SB.gebiet).mul(RADIUS / GRAD), uPixel.mul(SB.minPx));
        const halb = TSL.max(halbSaum, uPixel.mul(rWeiss.add(1)).mul(TSL.step(weiss, kernLicht)));

        const starMat = new THREE.MeshBasicNodeMaterial();
        // die Vorlage des Quads wächst VOR der Instanz-Matrix (Lehre 22): die Instanz trägt Ort und Blick, der Stoff die Kante
        starMat.positionNode = TSL.positionLocal.mul(halb.mul(2));
        // DAS BILD EINES PUNKTS IST DIE STREU-FUNKTION DES AUGES (stern-bild; Spencer, Shirley, Zimmerman, Greenberg 1995,
        // „Physically-Based Glare Effects for Digital Images“): ein Kern (e^(−(θ/0,02°)²), über die Fläche des Pixels integriert) und
        // zwei Säume des Streulichts im Auge, (θ + a)^(−3) und (θ + a)^(−2) — ihre Anteile am Licht bis 10° (`HIMMEL.sternBild`
        // kern · nah · fern) wie im Gesetz des Papiers, jeder Saum auf dem Gebiet des Papiers auf 1 normiert (geschlossen, bis `gebiet`), a um
        // das halbe Pixel weicher. Die Scheibe trägt GENAU das Licht der Größenklasse (Fläche × Leuchtdichte = Lichtstrom): der
        // schwache Punkt ist ein Kern im Pixel, dessen Deckung mit dem Strom fällt; der helle trägt seinen Saum weit über die
        // Grenze des Sichtbaren — er steht als größere, weich glühende Scheibe, wie das Auge Sirius sieht. Bis stern-bild trug
        // jeder Punkt dieselbe Fläche (smoothstep 0,5 → 0,08 auf 2 Pixeln Kante, `sternPixel`) — die Tonkurve sättigte jeden
        // hellen Kern zum selben Punkt: Helligkeits-Spanne im Bild 1,2–1,4 Größenklassen.
        const uv = attribute("uv", "vec2");
        const dw = length(uv.sub(vec2(float(0.5), float(0.5)))).mul(halb.mul(2)); // Abstand zur Mitte auf der Kugel
        const th = dw.mul(GRAD / RADIUS);
        // DER KERN ÜBER DIE FLÄCHE DES PIXELS (stern-uhr): der optische Kern allein (σ_o = (0,02°/√2) ÷ Grad je Pixel, unten
        // `sigmaMin`), exakt über das Pixel integriert — je Achse ½·[erf((d + ½)/(√2 σ_o)) − erf((d − ½)/(√2 σ_o))], d der Abstand
        // Pixelmitte ↔ Punkt in Pixeln (die uv des Quads über ihre Ableitungen in den Schirm gerechnet). Die Summe über die Pixel
        // ist 1 in JEDER Lage (Energie). Bis stern-uhr ein Gauß mit σ² = σ_o² + 1/12, an der Mitte abgetastet: die Spitze hing an
        // der Lage unter dem Raster (Ecke 5 % der Mitte) — der Planet m −5,36 sprang an Nachbar-Uhren zwischen 4,4 und 25,7 Luma
        // über dem Himmel (Station sternhimmel#1, wiese:third, Radeon) und fiel an einer Uhr aus dem Bild.
        const sigma = TSL.max(float(SB.a / Math.SQRT2).div(gp), SB.sigmaMin);
        const du = TSL.dFdx(uv);
        const dv = TSL.dFdy(uv);
        const ou = uv.sub(vec2(float(0.5), float(0.5)));
        const det = du.x.mul(dv.y).sub(dv.x.mul(du.y));
        const sx = dv.y.mul(ou.x).sub(dv.x.mul(ou.y)).div(det);
        const sy = du.x.mul(ou.y).sub(du.y.mul(ou.x)).div(det);
        const k2 = float(1).div(sigma.mul(Math.SQRT2));
        const achse = (d) =>
            erf(d.add(0.5).mul(k2))
                .sub(erf(d.sub(0.5).mul(k2)))
                .mul(0.5);
        const kern = achse(sx).mul(achse(sy)); // der Anteil des Kerns in DIESEM Pixel
        // über Weiß: die Deckung DIESES Pixels durch die Scheibe (Kante über ein Pixel), × Weiß ÷ Licht des Kerns — Σ = 1 wie der Kern
        const scheibe = rWeiss
            .sub(length(vec2(sx, sy)))
            .add(0.5)
            .clamp(0, 1)
            .mul(weiss)
            .div(kernLicht.max(1e-30));
        // OHNE ZWEIG (sehen-dunkel): beide Teile auf der obersten Ebene, gewählt mit step. Ein `select` wird ein if/else, und TSL legt
        // jeden geteilten Knoten dort an, wo er ZUERST gebraucht wird — `gp` (Grad je Pixel) im Zweig des Kerns; der Saum darunter las
        // ihn im Zweig der Scheibe ungesetzt (0): jeder Punkt über Weiß stand ohne Saum (WGSL des Stoffs, GTX 1050, Kamera Himmel:
        // der Hof des Sterns an 992/203 fiel weg, sobald er über Weiß stand — der Himmel um ihn 28 → 24 Luma)
        const kernTeil = TSL.mix(kern, scheibe, TSL.step(weiss, kernLicht));
        const ta = th.add(a);
        const saum = float(SB.nah)
            .div(ta.mul(ta).mul(ta).mul(I3))
            .add(float(SB.fern).div(ta.mul(ta).mul(I2)))
            .mul(gp.mul(gp))
            .mul(TSL.step(dw, halbSaum));
        const psf = kernTeil.mul(SB.kern).add(saum); // je Pixel², auf dem Gebiet Σ = 1
        // DAS LICHT JE PUNKT trägt die Instanz-Farbe (`setColorAt`): r184 multipliziert sie selbst in die Farbe des Stoffs
        // (NodeMaterial.setupDiffuseColor, `vInstanceColor`) — EINMAL. Bis licht-eine-skala las der Knoten sie zusätzlich als
        // Attribut: die Farbe stand im Quadrat (bei Tönen um 1 unsichtbar; mit dem Licht in der EINEN Skala, 10⁻¹⁰ je Punkt,
        // trug das Quadrat 10⁻²⁰ — kein Stern im Bild, auch mit tausendfachem Licht und einem roten Stoff nicht).
        // DAS GLIED AUGE → SCHIRM (stern-sicht): EIN PUNKT IST KEIN STÜCK FLÄCHE. Sein Licht bleibt lx in der EINEN Skala (die
        // Instanz-Farbe), doch das Auge löst ihn bis auf seine Streu-Scheibe (Bogenminuten), das Pixel des Schirms ist 6- bis
        // 18-mal so breit: als Leuchtdichte über den Raumwinkel des Pixels verteilt (bis hier: lx × PSF ÷ Pixel²/R²) stand ein
        // Stern der Klasse 4 an genesis bei 1080 Zeilen unter dem Fuß der Tonkurve, bei 360 Zeilen jeder schwächer als 3 —
        // die Station sah in klarer Nacht 1–4 Sterne statt 62–78. Darum steht der Punkt im Bild genau dann, wenn das angepasste
        // Auge ihn sähe: das Licht seines Kerns E × SB.kern an der Grenzgröße G der Tag-Achse (E_G = sternLx0 · 10^(−0,4·G)),
        // summiert über die Pixel (stern-uhr: das Gesamtlicht, in jeder Lage unter dem Raster gleich), steht auf
        // der Schwelle des SCHIRMS (`sternBild.schwelle`, im belichteten Raum: L × k), darüber wächst sein Bild mit E ÷ E_G — die
        // Streu-Scheibe trägt die Spanne (der helle Punkt breiter und glühend). Unabhängig von Auflösung und Belichtung (k
        // kürzt sich mit der Vor-Belichtung); unter G blendet der Punkt in einer halben Klasse aus (die Schwelle des Auges:
        // ein Punkt ½ Klasse unter der Grenzgröße ist nie gesehen). `uAuge` = Schwelle ÷ (E_G × SB.kern) im belichteten
        // Raum; hier ÷ k (die Belichtung DIESES Bilds, derselbe Knoten wie die Vor-Belichtung): das Licht des Kerns steht bei
        // E × uAuge × SB.kern, für jede Belichtung im selben Bild. Kein Ausgleich der Lage: das Spitzen-Pixel ist nicht das Licht
        // des Sterns (stern-uhr, Radeon: die Eichung auf die Ecke hob jede Spitze 3–4×, Dämmerung 2 → 5 Punkte).
        // E ÷ E_G des Punkts, nur der Faktor des Ausblendens (die Farbe selbst multipliziert r184 EINMAL hinein): E liest der
        // Halbmesser seiner Scheibe (`_sternKante`: (aKante ÷ θ0)² = 10^(0,4·(feldGrenze − m)), E = sternLx0 ÷ EINHEIT_LX ·
        // 10^(−0,4·feldGrenze) · (aKante ÷ θ0)²) — ein Instanz-Attribut, das Zeichner und Arena tragen. Die Instanz-Farbe liegt dort
        // unter `instanzFarbe`, nie als Attribut `instanceColor`: so gelesen stand E auf 0, und jeder Punkt blendete aus.
        const gesehen = TSL.smoothstep(float(10 ** -0.2), float(1), ueber);
        // DIE SCHWELLE VOR DEM HIMMEL (stern-station): `schwelle` trägt über schwarzem Himmel 20 von 255 auf den Schirm; vor dem
        // Himmel des Tags trägt derselbe belichtete Schritt durch die Tonkurve und die Ausgabe (sRGB) weniger (vor Luma 180 etwa 8)
        // — der Punkt heller als G stand unter der Schwelle des Schirms: der Planet m −5,36 am Taghimmel (G −5) fehlte an 14 von
        // 19 freien Uhren (Station sternhimmel#1, Radeon, vier Kurven). `vorHimmel` hebt den Schritt, bis er vor DEM Himmel in
        // seiner Richtung (die EINE Atmosphäre, `himmelFarbe`, belichtet) auf dem Schirm so weit trägt wie über schwarz: zwei
        // Sekanten-Schritte an der EINEN Tonkurve (`tonKurve`) und der Ausgabe; über schwarzem Himmel genau 1.
        const ton = __weltLicht.tonKurve(THREE);
        const schirm = (x) => TSL.sRGBTransferOETF(ton(TSL.vec3(x), float(1))).x;
        const blick = TSL.positionWorld.sub(TSL.cameraPosition).normalize();
        const grund = TSL.dot(this._atmoLutBau().himmelFarbe(blick), TSL.vec3(0.2126, 0.7152, 0.0722))
            .mul(TSL.toneMappingExposure)
            .mul(blendeOrt)
            .toVar();
        const stufe = float(SB.schwelle);
        const ueberSchwarz = schirm(stufe).toVar();
        const amGrund = schirm(grund).toVar();
        const f1 = ueberSchwarz
            .div(TSL.max(schirm(grund.add(stufe)).sub(amGrund), 1e-6))
            .clamp(1, 64)
            .toVar();
        const vorHimmel = f1
            .mul(ueberSchwarz.div(TSL.max(schirm(grund.add(stufe.mul(f1))).sub(amGrund), 1e-6)))
            .clamp(1, 64);
        starMat.colorNode = vec4(
            TSL.vec3(psf.mul(uAuge).mul(vorHimmel).div(TSL.toneMappingExposure.mul(blendeOrt)).mul(gesehen)),
            TSL.step(dw, halb).mul(uOpacity)
        );

        // Material-Properties: identisch zur V10.0-f-2-PointsMaterial-Variante.
        starMat.transparent = true;
        starMat.depthWrite = false;
        starMat.depthTest = true;
        starMat.blending = THREE.AdditiveBlending;
        starMat.alphaTest = 0.01;
        // DER STERN STEHT HINTER DER LUFT, NIE IN IHR (licht-eine-skala, S13): wie Sonne und Mond trägt er die Luft der Stoffe
        // nicht (`scene.fogNode` mischt auf 480 m die Farbe der Luft ins Quad und addierte sie mit ihm auf den Himmel) — das Gesetz
        // des Unendlichen (`_himmelImUnendlichen`, unten) nimmt sie ihm
        // DoubleSide: Quad-Normale zeigt zum Sphere-Center; falls die Mesh-
        // Rotation in _loopRender (V8.28 sidereal) sie kippt, bleibt das
        // Quad sichtbar.
        starMat.side = THREE.DoubleSide;
        // EIN Befehl (Welle 6): ein durchscheinender DoubleSide-Stoff zeichnet in r184 zwei Durchgänge (Rück-, dann
        // Vorderseite) — jedes Quad zeigt der Kamera genau eine Seite, die additive Mischung vertauscht: ein Durchgang
        // ist dasselbe Bild.
        starMat.forceSinglePass = true;
        AnazhRealm._himmelImUnendlichen(this._hinterDerWolke(starMat));

        // Der hellste Punkt des Himmels am Tag des Felds (`kosmosZeit(…).hellste`): liegt die Grenzgröße mehr als ½ Klasse darüber,
        // ist kein Punkt sichtbar und das Feld zeichnet nicht (_dayNightApplyStarField).
        this.state.starFieldUniforms = {
            opacity: uOpacity,
            pixel: uPixel,
            auge: uAuge,
            // die Grenzgröße, aus der `auge` steht (der Kanal `grenze` der Tag-Achse; Lesewert der Linsen)
            grenze: { value: -10 },
            radius: RADIUS,
        };

        const starField = AnazhRealm._instanzMesh(planeGeo, starMat, STAR_COUNT);
        starField.name = starMat.name = "himmel-sterne";
        // Per-Instance-Matrix (`_sternMatrix`): Translation auf die Sphäre + Rotation (Normal zum Zentrum), Kante 1 (die Kante
        // trägt der Stoff, `uPixel` × `aKante`). Die Sterne einmal beim Build, die Planeten je Stufe des Tags; die Lage am Himmel des
        // Orts trägt die Drehung des Felds (`_sternDrehung`, `__weltLicht.feldLage`).
        starField.userData.kante = aKante;
        for (let i = 0; i < STAR_COUNT; i++) {
            AnazhRealm._sternMatrix(starField, i, positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
            this._sternPunkt(starField, i, i < H.n ? H.kelvin[i] : Z.planeten[i - H.n].ton, mags[i]);
        }
        // der Stand, den das Feld zeigt: die Saat seines Himmels und die Stufe des Tags (`_kosmosFeldZeit` folgt ihr)
        starField.userData.kosmos = k;
        starField.userData.t = k.t;
        starField.userData.radius = RADIUS;
        starField.instanceMatrix.needsUpdate = true;
        if (starField.instanceColor) starField.instanceColor.needsUpdate = true;
        aKante.needsUpdate = true;
        starField.userData.mags = mags; // die Größenklasse je Punkt (Linsen zählen an ihr, was im Bild steht)
        // ein Punkt ohne endliches Licht oder ohne endlichen Ort zeichnet nie — nie still: der Bau zählt ihn und meldet laut
        let unendlich = 0;
        for (let i = 0; i < STAR_COUNT; i++)
            if (
                !Number.isFinite(aKante.array[i]) ||
                !Number.isFinite(mags[i]) ||
                !Number.isFinite(positions[i * 3 + 1])
            )
                unendlich++;
        if (unendlich)
            this._bruchMelden(
                `STERNFELD: ${unendlich} von ${STAR_COUNT} Punkten ohne endliches Licht oder ohne Ort — sie zeichnen nie`
            );
        starField.frustumCulled = false;
        // Sterne werfen und empfangen keine Schatten (unendlich ferne Billboards).
        starField.castShadow = false;
        starField.receiveShadow = false;
        this.state.scene.add(starField);
        this.state.starField = starField;
        this.log(
            `Stern-Feld erstellt — ${H.n} Sterne der Kosmos-Funktion (Saat ${k.saat}) + ${NP} Planeten, InstancedMesh-Billboards`
        );
    }

    // DER PUNKT i DES FELDS, der EINE Schreiber seines Bilds (licht-eine-skala, stern-bild): sein Licht am Auge in der EINEN Skala —
    // die Farbe des Sterns ist die seiner Temperatur (`kelvin`, der Planck-Ort über `_lichtLinear`, Luma 1), die des Planeten sein
    // Ton (rgb, das Licht der Sonne von seiner Fläche) — × die Beleuchtungsstärke seiner Größenklasse `KOSMOS.sternLx0` · 10^(−0,4·m)
    // (die Instanz-Farbe), und der Halbmesser seiner Streu-Scheibe (`aKante`, `_sternKante`).
    _sternPunkt(sf, i, ton, m) {
        const c = this._sternPunktFarbe || (this._sternPunktFarbe = new THREE.Color());
        const L = typeof ton === "number" ? { kelvin: ton } : { farbe: c.setRGB(ton[0], ton[1], ton[2]) };
        const lum = (__weltLicht.KOSMOS.sternLx0 * 10 ** (-0.4 * m)) / __weltLicht.EINHEIT_LX;
        sf.setColorAt(i, this._lichtLinear(L, c).multiplyScalar(lum));
        sf.userData.kante.array[i] = AnazhRealm._sternKante(m);
    }

    // DAS BAND DES KOSMOS k in den Uniforms des Himmels (stern-bild, welt-licht.js `kosmosBand`): je Klasse ihr Licht je pc
    // Sehstrahl in der Farbe ihrer Temperatur (`_lichtLinear`, Luma 1) ÷ EINHEIT_LX, ihre Höhe und ihre Weite s0; einmal je Saat,
    // mit dem Feld (seine Drehung trägt die Lage des Bands, `_sternDrehung`)
    // DER SATZ WÄCHST MIT DEM GESETZ (sterne1, heißer Tausch): ein Himmel, dessen Satz vor Bauch und Rissen entstand, nimmt die
    // fehlenden Uniforms (in derselben geteilten Heimat), füllt neu und baut den Knoten der Kuppel EINMAL neu (`_bandKnoten` nennt
    // die Knoten, die das ganze Band tragen) — nie still mit der Scheibe allein. Der Satz folgt dem Gesetz, das die Seite JETZT trägt:
    // nennt `kosmosBandUniformen` keinen Bauch (ein welt-licht vor sterne1, die Folge tauscht dieses Buch vor ihm), zeichnet die
    // Kuppel die Scheibe, wie dieses Gesetz sie nennt (`kosmosBandKnoten`), bis sein Tausch den Faden ruft (`_kosmosFaden`)
    _kosmosBand(k) {
        const U = this.state.skyboxUniforms && this.state.skyboxUniforms.band;
        if (!U || !this.state.starField) return;
        if (!U.bauch) {
            const neu = __weltLicht.kosmosBandUniformen();
            if (neu.bauch) {
                const geteilt = this._uniformHeimatTeilen(neu);
                for (const n in geteilt) if (!(n in U)) U[n] = geteilt[n];
                U.kosmos = null;
            }
        }
        if (U.kosmos !== k) this._kosmosBandFuellen(U, k);
        const m = this.state.skybox && this.state.skybox.material;
        if (m && U.bauch && !(this._bandKnoten && this._bandKnoten.has(m.colorNode))) {
            m.colorNode = this._himmelSicht(THREE.TSL.normalize(THREE.TSL.positionLocal));
            m.needsUpdate = true;
        }
    }
    // DER FADEN DES KOSMOS (sterne5 7.12., `STAMM_FAEDEN`): ein neues Gesetz des Kosmos in welt-licht (`kosmos` · `kosmosHimmel` ·
    // `kosmosZeit` · `kosmosBand` · `kosmosBandUniformen`) baut, was aus ihm steht — der Stand der Saat fällt (`_kosmosStand`: der
    // nächste Leser rechnet Galaxie, Himmel und Zeit aus dem Gesetz von jetzt; die Hafenzeit der Gezeit merkt sich K und folgt), die
    // Meteore beginnen am neuen Stand, das Feld der Sterne baut neu, das Band nimmt Satz und Zahlen neu und die Kuppel ihren Knoten
    // (`_kosmosBand`), die Drehung legt beide an ihren Ort. Bis hier tauschte welt-licht mit einem neuen Kosmos nie heiß („kosmos ←
    // _kosmosJetzt greift r._kosmosStand — die Seite trägt es über jede Ankunft“, Akt 440 an 4851). → die Zahl der neu gebauten Stücke
    _kosmosFaden() {
        this._kosmosStand = null;
        this._meteorStand = null;
        const st = this.state;
        const U = st.skyboxUniforms && st.skyboxUniforms.band;
        if (U) U.kosmos = null;
        if (!st.starField) return 0;
        this._buildStarField();
        this._bandKnoten = null;
        this._kosmosBand(this._kosmosJetzt());
        this._sternDrehung();
        return U ? 2 : 1;
    }
    // DIE ZAHLEN DES BANDS in einen Satz seiner Uniforms (`kosmosBandUniformen` des Gesetzes, das die Seite trägt): der Himmel der Welt
    // (`_kosmosBand`) und die Nacht der Bühne eines Studios (worlds/huelle `buehne`, `nacht`) füllen ihn durch DIESES Glied — dasselbe
    // Band, nie ein Nachbau. Der Ton je Temperatur: `_lichtLinear` (Luma 1) × Licht ÷ EINHEIT_LX
    _kosmosBandFuellen(U, k) {
        U.kosmos = k;
        const B = __weltLicht.kosmosBand(k.K);
        const c = new THREE.Color();
        const ton = (kelvin, a) => this._lichtLinear({ kelvin }, c).multiplyScalar(a / __weltLicht.EINHEIT_LX);
        U.galaxie.value.set(1 / B.hR, B.R0, B.kappa, B.hd);
        U.aussen.value.set(B.aussen[0], B.aussen[1]);
        B.klassen.forEach((kl, i) => {
            ton(kl.kelvin, kl.a);
            U.farbe[i].value.set(c.r, c.g, c.b);
            U.form[i].value.set(1 / kl.hz, kl.s0);
        });
        // Bauch, Risse, Sternwolken und die Saat ihres Rauschens (sterne1) — wo Satz und Gesetz sie tragen
        if (!U.bauch || !B.bauch) return;
        const b = B.bauch;
        U.bauch.value.set(1 / b.sigma, 1 / b.q, b.mitte[2] / b.q, 0);
        ton(b.kelvin, b.a);
        U.bauchFarbe.value.set(c.r, c.g, c.b);
        U.risse.value.set(B.risse.tau0, B.risse.dhd, B.risse.frequenz, B.risse.schwelle);
        U.wolken.value.set(B.wolken.amp, B.wolken.frequenz, B.risse.streckung, 0);
        U.saat.value.set(...B.saat);
    }

    // DIE LAGE DES FELDS AM HIMMEL DES ORTS (stern-lage, `__weltLicht.feldLage`): die Drehung Feld → Welt aus DERSELBEN Bahn wie
    // Sonne und Mond (`_sonnenBahn`; der stetige Winkel der Uhr `__weltLicht.sonnenWinkel`, nie die Stufe der Schatten; die
    // Sonne des Felds `kosmosZeit(...).sonne`) — die Sterne drehen um den Pol der Breite des Orts, die Sonne des Felds steht auf
    // dem Stundenkreis der Sonne, die Sternzeit läuft auf der Uhr des Kosmos (der Tag des Felds), nie auf der gerafften Saison:
    // die Fixsterne behalten ihre Deklination, das Jahr des Kosmos dreht den Himmel der Mitternacht. Bis stern-lage 2 hing die
    // Länge der Sterne an der Sonne der Saison (δ des Zentrums −15,7° · +7,3° · +31,2° · +6,9° über die vier Saisons).
    // Mit ihr DIE LAGE DES BANDS: Welt → Galaxie = Eᵀ · Rᵀ (E die Zeilen galaktisch → Feld, `kosmosSystem(…).ebene`), dieselbe Lage
    // wie jeder Punkt. Der EINE Schreiber beider: je Bild (`_loopRender`) und mit jedem Stand des Tags (`_dayNightApplyStarField`) —
    // bis stern-bild drehte nur das Bild, ein neu gebautes Feld stand bis zum nächsten Bild ungedreht neben seinem Band; bis
    // stern-lage drehte es um eine feste Neigung (Euler 0,4 · 2π·Uhr · 0,15), neben der Bahn der Sonne.
    // DIE EINE DREHUNG FÜR WELT UND BÜHNE (sterne5 7.12., Wort des Schöpfers: „das Studio trägt denselben Himmel wie die Welt“): die
    // Bahn reicht der Rufer — die Welt ihre (`_sonnenBahn`), die Nacht einer Bühne die ihres Himmels (worlds/huelle `buehne`,
    // `himmelBahn`), samt dem Satz des Bands, den sie zeichnet. Die Lage des Bands schreibt sie auch ohne Feld (die Bühne füllt ihr
    // Band, bevor das Feld steht); bis hier rechnete die Bühne die Lage des Bands selbst, und ein Feld der Sterne trug sie nicht
    _sternDrehung(bahn = this._sonnenBahn(), U = this.state.skyboxUniforms && this.state.skyboxUniforms.band) {
        const sf = this.state.starField;
        if (!sf && !(U && U.kosmos)) return;
        const t = this._schauUhr();
        const L = __weltLicht.feldLage(
            __weltLicht.sonnenWinkel(t),
            bahn,
            this._kosmosJetzt().zeit.sonne,
            this._feldLage
        );
        this._feldLage = L;
        const R = (this._bandDrehung || (this._bandDrehung = new THREE.Matrix3())).set(
            L[0],
            L[1],
            L[2],
            L[3],
            L[4],
            L[5],
            L[6],
            L[7],
            L[8]
        );
        if (U && U.kosmos) this._kosmosBandLage(U, R);
        if (!sf) return;
        sf.quaternion.setFromRotationMatrix((this._bandM4 || (this._bandM4 = new THREE.Matrix4())).setFromMatrix3(R));
        this._meteore(sf, L);
    }
    // DIE LAGE DES BANDS aus der Drehung Feld → Welt R (Matrix3): Welt → Galaxie = Eᵀ · Rᵀ — die Welt je Bild (`_sternDrehung`), die
    // Bühne eines Studios an ihrer Uhr (worlds/huelle `buehne`, `nacht`)
    _kosmosBandLage(U, R) {
        const E = U.kosmos.K.heim.system.ebene;
        // M = Eᵀ · Rᵀ = (R · E)ᵀ
        const RE = U.lage.value.set(E[0], E[1], E[2], E[3], E[4], E[5], E[6], E[7], E[8]).premultiply(R);
        RE.transpose();
    }

    // DIE STERNSCHNUPPEN (Karte 2 planet.kosmos.ereignisse#1, welt-licht.js `meteorStunde`): die Welt-Uhr läuft über die Zeit eines
    // Meteors der Saat (seine Stunde, sein Anteil `t`) — ist er heller als die Grenzgröße der Tag-Achse (`starFieldUniforms.grenze`,
    // dieselbe, an der jeder Stern steht), fällt er: in Sekunden der Bild-Uhr (`dauerS`, sein Flug in der Luft ist kein Zeitraffer) zieht
    // der Kopf von `beginn` nach `ende`, hinter ihm die Spur der Nachwirkung (`METEOR.nachS`). Jeder seiner Punkte ist ein Punkt im
    // STOFF DES EINEN Sternfelds (`_meteorPunkte`: eine Instanz-Menge am Stoff des Felds, an seinem Ort und in seiner Drehung): Licht,
    // Streu-Scheibe, Schwelle des Auges und die Wolke sind die der Sterne — kein zweiter Stoff. Die Lichtkurve über die Bahn x ∈ [0, 1]:
    // das Gesetz des Kerns (`meteorLicht`, der Kennwert F je Meteor); die Spur fällt im Quadrat zum Ende der Nachwirkung. Springt die
    // Uhr (Reise, Wort, Laden: mehr als eine Stunde), fällt nichts nach. Die Meteore der Ströme (ereignisse#2) fallen an DIESEM Ort
    // (`meteorStunde(K, h, _sonnenBahn())`: ihr Radiant steht am Himmel der Breite und der Sternzeit) und laufen von ihm weg.
    // DIE ZÄHLUNG (die Sprossen): in dunkler Nacht (Sonne ≤ −18°, Himmel offen) zählt die Welt die Stunden und die sporadischen
    // Meteore, die sie zeigt, samt ihrer Spur in km — ab 6 dunklen Stunden und 30 Meteoren nennt sie Rate und Spur gegen das Band
    // (ereignisse#1, je neue Stunde). Die Meteore eines Stroms zählt sie getrennt: je einer der Abstand seiner Spur (der Großkreis
    // durch Beginn und Ende, vom Auge) zu seinem Radianten — ab 20 nennt sie das 90. Perzentil gegen ±2° und den Tag des Maximums über
    // zehn Jahre der Bahn (`stromDatum`) gegen ±1 d (ereignisse#2).
    _meteore(sf, L) {
        const st = this.state,
            wm = st.worldMeta,
            ME = __weltLicht.METEOR,
            MH = AnazhRealm.HIMMEL.meteor;
        const k = this._kosmosJetzt();
        const tau = ((wm ? wm.tag || 0 : 0) + this._schauUhr()) * 24;
        const u = st.starFieldUniforms;
        const G = u && u.grenze ? u.grenze.value : -10;
        // der Flug an der BILD-UHR (die Spiel-Zeit des Takts, `_bildZeit`, dieselbe Uhr wie Wind und Wolke) — nie die Gerätezeit:
        // dieselbe Spiel-Zeit zeigt auf jedem Gerät denselben Kopf, die gehaltene Uhr hält ihn an
        const jetzt = this._bildZeit;
        const S =
            this._meteorStand && this._meteorStand.K === k.K
                ? this._meteorStand
                : (this._meteorStand = { K: k.K, tau, aktiv: [], stunde: null, liste: null, zeigt: false, dunkelH: 0, n: 0, spur: [], gesagt: -1, strom: new Map() }); // prettier-ignore
        const dt = tau - S.tau;
        if (dt > 0 && dt <= 1) {
            const dunkel = !!u && u.opacity.value > 0 && this._sonnenRichtung().y <= -Math.sin((18 * Math.PI) / 180);
            if (dunkel) S.dunkelH += dt;
            for (let h = Math.floor(S.tau); h <= Math.floor(tau); h++) {
                if (S.stunde !== h) {
                    S.stunde = h;
                    S.liste = __weltLicht.meteorStunde(k.K, h, this._sonnenBahn());
                }
                for (const m of S.liste) {
                    const t0 = h + m.t;
                    if (!(t0 > S.tau && t0 <= tau) || m.m > G) continue;
                    if (S.aktiv.length < MH.plaetze) S.aktiv.push({ m, ab: jetzt });
                    if (dunkel && m.strom === null) {
                        S.n++;
                        S.spur.push(m.spurKm);
                    } else if (dunkel) this._stromZaehlt(S, m);
                }
            }
            // DIE SPROSSE je neue Stunde (die Wörter wörtlich aus plan/worte.json, ereignisse#1)
            const hNeu = Math.floor(tau);
            if (hNeu !== S.gesagt && S.dunkelH >= 6 && S.n >= 30) {
                S.gesagt = hNeu;
                const sp = S.spur.slice().sort((a, b) => a - b);
                const med = sp[Math.floor((sp.length - 1) / 2)];
                const rate = S.n / S.dunkelH;
                const abw = (100 * Math.abs(med - ME.spurKm)) / ME.spurKm;
                this._sprosse(
                    "planet.kosmos.ereignisse",
                    1,
                    [
                        { wort: "stunde_dunklen_himmel_min", wert: rate, richtung: "≥", soll: 5, einheit: "zahl" },
                        { wort: "stunde_dunklen_himmel_max", wert: rate, richtung: "≤", soll: 10, einheit: "zahl" },
                        { wort: "spurlaengen_meteor_kamera_netze_abw_pct", wert: abw, richtung: "≤", soll: 30, einheit: "%" }, // prettier-ignore
                    ],
                    "",
                    { meteore: S.n, dunkelStunden: Math.round(S.dunkelH * 100) / 100, spurMedianKm: Math.round(med * 100) / 100, spurSollKm: ME.spurKm, grenze: G }, // prettier-ignore
                    "welt"
                );
            }
        }
        S.tau = tau;
        if (!S.aktiv.length && !S.zeigt) return;
        // DAS BILD: je Platz der Kopf und seine Spur, in den Rahmen des Felds gedreht (Welt = R · Feld → Feld = Rᵀ · Welt)
        const mf = this._meteorPunkte(sf);
        mf.position.copy(sf.position);
        mf.quaternion.copy(sf.quaternion);
        const R = sf.userData.radius,
            mags = mf.userData.mags;
        S.aktiv = S.aktiv.filter((a) => jetzt >= a.ab && jetzt - a.ab <= a.m.dauerS + ME.nachS);
        const N = MH.punkte;
        for (let p = 0; p < MH.plaetze; p++) {
            const a = S.aktiv[p];
            for (let j = 0; j < N; j++) {
                const i = p * N + j;
                let m = AnazhRealm.METEOR_AUS,
                    x = 0;
                if (a) {
                    const M = a.m,
                        alter = jetzt - a.ab;
                    const kopf = Math.min(1, alter / M.dauerS);
                    const nach = (ME.nachS * M.v) / M.spurKm; // die Spur der Nachwirkung als Anteil der Bahn
                    x = kopf - (j / (N - 1)) * nach;
                    const aus = alter > M.dauerS ? 1 - (alter - M.dauerS) / ME.nachS : 1;
                    const f = (1 - j / N) ** 2;
                    const I = __weltLicht.meteorLicht(x, M.F) * f * aus;
                    if (x > 0 && I > 1e-4) m = M.m - 2.5 * Math.log10(I);
                }
                mags[i] = m;
                this._sternPunkt(mf, i, ME.kelvin, m);
                if (m === AnazhRealm.METEOR_AUS) continue;
                const B = a.m.beginn,
                    E = a.m.ende;
                const w0 = B[0] + x * (E[0] - B[0]),
                    w1 = B[1] + x * (E[1] - B[1]),
                    w2 = B[2] + x * (E[2] - B[2]);
                const n = R / Math.hypot(w0, w1, w2);
                AnazhRealm._sternMatrix(mf, i, (L[0] * w0 + L[3] * w1 + L[6] * w2) * n, (L[1] * w0 + L[4] * w1 + L[7] * w2) * n, (L[2] * w0 + L[5] * w1 + L[8] * w2) * n); // prettier-ignore
            }
        }
        S.zeigt = S.aktiv.length > 0;
        mf.visible = S.zeigt && sf.visible;
        mf.instanceMatrix.needsUpdate = true;
        if (mf.instanceColor) mf.instanceColor.needsUpdate = true;
        mf.userData.kante.needsUpdate = true;
    }
    // DER STROM AM HIMMEL DES ORTS (ereignisse#2, `_meteore`): je gezeigter Meteor eines Stroms der Abstand seines Großkreises (Beginn ×
    // Ende, vom Auge) zum Radianten seines Stroms zu seiner Zeit — ab 20 die Sprosse: das 90. Perzentil gegen ±2°, der Tag des
    // Maximums über zehn Jahre (`stromDatum`, die Bahn der Heimat) gegen ±1 d, und die ZHR des Stroms im Maximum.
    _stromZaehlt(S, m) {
        const b = m.beginn,
            e = m.ende,
            r = m.radiant;
        const n = [b[1] * e[2] - b[2] * e[1], b[2] * e[0] - b[0] * e[2], b[0] * e[1] - b[1] * e[0]];
        const nl = Math.hypot(n[0], n[1], n[2]);
        const abw = (Math.asin(Math.min(1, Math.abs(n[0] * r[0] + n[1] * r[1] + n[2] * r[2]) / nl)) * 180) / Math.PI;
        const Z = S.strom.get(m.strom) || { abw: [], gesagt: false };
        S.strom.set(m.strom, Z);
        Z.abw.push(abw);
        if (Z.gesagt || Z.abw.length < 20) return;
        Z.gesagt = true;
        const ST = __weltLicht.kosmosStroeme(S.K),
            St = ST.liste.find((x) => x.j === m.strom);
        const datum = __weltLicht.stromDatum(S.K, St, 10);
        const a = Z.abw.slice().sort((x, y) => x - y);
        const p90 = a[Math.min(a.length - 1, Math.floor(0.9 * a.length))];
        this._sprosse(
            "planet.kosmos.ereignisse",
            2,
            [
                { wort: "maximum_festem_datum_abw_d", wert: datum.abwD, richtung: "≤", soll: 1, einheit: "d" },
                { wort: "radiant_abw_grad", wert: p90, richtung: "≤", soll: 2, einheit: "°" },
            ],
            "",
            { strom: St.j, meteore: a.length, zhrMax: Math.round(St.zhr * 10) / 10, rang: ST.liste.indexOf(St) + 1, tagMax: Math.round(datum.tage[0] * 100) / 100, vInf: Math.round(St.vInf * 10) / 10, radiantMedianGrad: Math.round(a[Math.floor((a.length - 1) / 2)] * 100) / 100 }, // prettier-ignore
            "welt"
        );
    }
    // DIE PUNKTE DER STERNSCHNUPPEN (`_meteore`): `HIMMEL.meteor` Plätze × Punkte als Instanz-Menge am STOFF des Sternfelds (dieselben
    // Knoten: Streu-Scheibe, Auge, Schwelle vor dem Himmel — die Kante je Punkt `aKante`, das Licht die Instanz-Farbe), dunkel
    // (`METEOR_AUS`), bis einer fällt. Ein neues Feld (Welt-Wechsel) trägt einen neuen Stoff: die Menge folgt ihm, die alte geht.
    _meteorPunkte(sf) {
        const alt = this._meteorFeld;
        if (alt && alt.material === sf.material && alt.parent) return alt;
        if (alt) {
            if (alt.parent) alt.parent.remove(alt);
            this._instanzAbschied(alt);
            alt.geometry.dispose();
        }
        const MH = AnazhRealm.HIMMEL.meteor,
            n = MH.plaetze * MH.punkte;
        const geo = new THREE.PlaneGeometry(1, 1);
        const kante = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
        geo.setAttribute("aKante", kante);
        const mf = AnazhRealm._instanzMesh(geo, sf.material, n);
        mf.name = mf.userData.inventar = "himmel-meteore";
        mf.userData.kante = kante;
        mf.userData.mags = new Float32Array(n).fill(AnazhRealm.METEOR_AUS);
        for (let i = 0; i < n; i++) {
            AnazhRealm._sternMatrix(mf, i, 0, sf.userData.radius, 0);
            this._sternPunkt(mf, i, __weltLicht.METEOR.kelvin, AnazhRealm.METEOR_AUS);
        }
        mf.frustumCulled = false;
        mf.castShadow = mf.receiveShadow = false;
        mf.visible = false;
        this.state.scene.add(mf);
        this._meteorFeld = mf;
        return mf;
    }

    // DER TAG DES FELDS: die Stufe des Tags hat sich bewegt (`_kosmosJetzt`) — die Veränderlichen tragen ihre Größe am neuen Tag,
    // die Planeten ihren Ort und ihre Größe auf der Bahn. Die Sterne stehen (nur ihr Licht wechselt); hochgeladen werden die
    // Instanz-Farben (das Licht je Punkt) und die Matrizen der Planeten allein.
    _kosmosFeldZeit(sf, k) {
        const H = k.H,
            Z = k.zeit,
            R = sf.userData.radius,
            mags = sf.userData.mags;
        H.wechsel.forEach(([n], q) => {
            mags[n] = Z.wechselMag[q];
            this._sternPunkt(sf, n, H.kelvin[n], mags[n]);
        });
        Z.planeten.forEach((p, q) => {
            const i = H.n + q;
            mags[i] = p.mag;
            this._sternPunkt(sf, i, p.ton, p.mag);
            AnazhRealm._sternMatrix(sf, i, R * p.richtung[0], R * p.richtung[1], R * p.richtung[2]);
        });
        if (sf.instanceColor) sf.instanceColor.needsUpdate = true;
        sf.userData.kante.needsUpdate = true;
        if (Z.planeten.length) {
            sf.instanceMatrix.clearUpdateRanges();
            sf.instanceMatrix.addUpdateRange(H.n * 16, Z.planeten.length * 16);
            sf.instanceMatrix.needsUpdate = true;
        }
        sf.userData.t = k.t;
    }

    // Setzt nur den Meeresspiegel state.waterLevel — DER EINE Schreiber: beim Bau der Szene und nach dem Laden JEDER Welt
    // (`_weltAnkunft`; Reise: bis hier reiste der Spiegel der Boot-Welt als Glied der Seite in jede Welt, die nach ihr kam). Das
    // sichtbare Wasser baut jeder Voxel-Chunk selbst (Iso-Surface aus den Wasser-Cells, s. unten).
    _buildWaterPlane() {
        if (!this.state.scene || typeof THREE === "undefined") return;
        // Der Meeresspiegel ist ABSOLUT (`terrainBaseHeight − GRUND.meerUnterBasis` des Kerns): bis zur Welle L lief davor eine 13×13-Stichprobe
        // `_voxelSurfaceY` (169 Dichte-Säulen beim Boot), die nur sortiert und dann verworfen wurde (W-kD11).
        // das Meer des Orts (Reise): `meerUnterBasisM` der Tafel `ortGesetz` — die Heimat `GRUND.meerUnterBasis`, am Ziel minus Δ
        this.state.waterLevel = (this.state.terrainBaseHeight || 0) - this._gelaende().ort.meerUnterBasisM;
        // Das Wasser ist ein Cell-Zustand im Voxel-Feld; jeder Voxel-Chunk baut sein Iso-Surface-Mesh aus
        // den Cells (`_buildVoxelChunkWaterIsoSurface`) — EIN Wasser-Mesh, eine Geometrie-Quelle.
        this.log(`Welt-Wasser — Meeresspiegel y=${this.state.waterLevel.toFixed(1)} (Iso-Cells, V9.75)`);
    }

    // ═══ CANOPY CHUNK-STREAMING ═══
    // Je 512-m-Region ein Mini-Canopy-Mesh im 3×3-Ring um den Spieler (~1.5 km²), ferne Regionen
    // disponiert. Hinter dem Flag `atmosphere.canopyStreaming` (Default false).

    _canopyChunkConfig() {
        return {
            regionM: 512, // Welt-Meter pro Canopy-Chunk-Kante
            gridSize: 48, // 48 Vertices pro Seite → ~11 m/Vertex
            ringRadius: 1, // 3×3-Ring (1 = ±1 in beide Achsen)
            disposeRadius: 3, // ferne Chunks ab Distanz > 3 disposen
        };
    }

    _canopyChunkKey(regX, regZ) {
        return `${regX | 0},${regZ | 0}`;
    }

    _ensureCanopyChunkMap() {
        if (!this.state.canopyChunks || !(this.state.canopyChunks instanceof Map)) {
            this.state.canopyChunks = new Map();
        }
        return this.state.canopyChunks;
    }

    // Eine Canopy-Region bauen (lebendig × clump → coverage → lift, begrenzt auf die Region-AABB).
    // Idempotent: liefert das gecachte Mesh; dirty=true → Rebuild (Welt-Wechsel/Feld-Edit).
    _canopyEnsureChunk(regX, regZ) {
        if (typeof THREE === "undefined" || !this.state.scene) return null;
        const map = this._ensureCanopyChunkMap();
        const key = this._canopyChunkKey(regX, regZ);
        const existing = map.get(key);
        if (existing && !existing.userData._dirty) return existing;
        // Eventuelle alte Disposition (rebuild-Pfad)
        if (existing) this._canopyDisposeChunkByKey(key);
        const C = this._canopyChunkConfig();
        const SIZE = C.gridSize;
        const REGION = C.regionM;
        const N = SIZE - 1;
        const geom = new THREE.PlaneGeometry(REGION, REGION, N, N);
        geom.rotateX(-Math.PI / 2);
        const positions = geom.attributes.position;
        const colors = new Float32Array(positions.count * 3);
        const cx = (regX + 0.5) * REGION;
        const cz = (regZ + 0.5) * REGION;
        let liveCount = 0;
        for (let i = 0; i < positions.count; i++) {
            // Plane-Vertex-Koords sind region-relativ; in Welt-Koords schieben.
            const localX = positions.getX(i);
            const localZ = positions.getZ(i);
            const wx = cx + localX;
            const wz = cz + localZ;
            const terrainY = typeof this._voxelSurfaceY === "function" ? this._voxelSurfaceY(wx, wz) : 0;
            let coverage = 0;
            if (typeof this.worldFieldAt === "function") {
                const f = this.worldFieldAt(wx, wz);
                coverage = f ? Math.max(0, Math.min(1, f.lebendig)) : 0;
                if (typeof this._clumpAt === "function") {
                    const clump = Math.max(0, Math.min(1, 0.5 + 0.5 * this._clumpAt(wx, wz, 0.006)));
                    coverage = coverage * (0.4 + 0.6 * clump);
                }
            }
            const lift = coverage > 0.18 ? coverage * 7 + 11 : 0;
            const bump = this._baumGrammatik().noise2D(wx * 0.05, wz * 0.05) * 0.8;
            positions.setY(i, terrainY + lift + bump);
            // Vertex-Position auf Welt-Koord setzen (so kann der Mesh am
            // Welt-Ursprung sitzen, ohne dass eine pro-Chunk-Position-Set
            // den Frustum-Cull bricht).
            positions.setX(i, wx);
            positions.setZ(i, wz);
            colors[i * 3 + 0] = 0.16 + coverage * 0.08;
            colors[i * 3 + 1] = 0.32 + coverage * 0.18;
            colors[i * 3 + 2] = 0.13 + coverage * 0.08;
            if (coverage > 0.22) liveCount++;
        }
        positions.needsUpdate = true;
        geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        geom.computeVertexNormals();
        // Material: das bestehende _buildToonNodeMaterial, kein Distance-Dither
        // pro Chunk (der Streaming-Ring übernimmt die Distanz-Klemme implizit).
        const mat = this._buildToonNodeMaterial({
            color: 0xffffff,
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.frustumCulled = true;
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        mesh.renderOrder = 2;
        mesh.name = "kronendach";
        mat.name = "kronendach";
        mesh.userData.kind = "canopyChunk";
        mesh.userData.regX = regX;
        mesh.userData.regZ = regZ;
        mesh.userData.liveCoverageVertices = liveCount;
        mesh.userData._dirty = false;
        this.state.scene.add(mesh);
        map.set(key, mesh);
        return mesh;
    }
    // der Faden des Kronendachs (A143b, `STAMM_FAEDEN`): jeder stehende Chunk geht über den Bau-Pfad seines Gesetzes neu (`_dirty`
    // → `_canopyEnsureChunk` ersetzt ihn) — die Welt steht wie kalt geladen → die Zahl der neu gebauten Chunks
    _kronendachFaden() {
        const map = this.state.canopyChunks;
        if (!(map instanceof Map)) return 0;
        let n = 0;
        for (const m of [...map.values()]) {
            m.userData._dirty = true;
            if (this._canopyEnsureChunk(m.userData.regX, m.userData.regZ)) n++;
        }
        return n;
    }

    _canopyDisposeChunkByKey(key) {
        const map = this.state.canopyChunks;
        if (!map) return false;
        const mesh = map.get(key);
        if (!mesh) return false;
        if (this.state.scene) this.state.scene.remove(mesh);
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material && typeof mesh.material.dispose === "function") mesh.material.dispose();
        map.delete(key);
        return true;
    }

    _canopyDisposeAllChunks() {
        if (!this.state.canopyChunks) return;
        for (const key of Array.from(this.state.canopyChunks.keys())) {
            this._canopyDisposeChunkByKey(key);
        }
    }

    // V18.222 — der Streaming-Tick. Walkt das 3×3-Fenster um den Spieler,
    // baut fehlende, disponiert ferne. Bounded: höchstens 1 Build pro Frame
    // (Plan-konform „max 1 Region/Frame" wie der Voxel-Tick).
    _tickCanopyStreaming() {
        const atmo = this.state.atmosphere;
        if (!atmo || atmo.canopyStreaming !== true) return 0;
        // das Fenster steht um das lebende Auge (`_daseinAuge`, erleben.bild.kamera S1): in der freien Sicht die Kamera, die zeichnet
        const pm = this._daseinAuge();
        if (!pm) return 0;
        const C = this._canopyChunkConfig();
        const playerRegX = Math.floor(pm.x / C.regionM);
        const playerRegZ = Math.floor(pm.z / C.regionM);
        const map = this._ensureCanopyChunkMap();
        let built = 0;
        // 3×3 (oder N×N) Ring um den Spieler: fehlende bauen.
        for (let dx = -C.ringRadius; dx <= C.ringRadius && built < 1; dx++) {
            for (let dz = -C.ringRadius; dz <= C.ringRadius && built < 1; dz++) {
                const key = this._canopyChunkKey(playerRegX + dx, playerRegZ + dz);
                if (!map.has(key)) {
                    this._canopyEnsureChunk(playerRegX + dx, playerRegZ + dz);
                    built++;
                }
            }
        }
        // Ferne Chunks disposen (außerhalb disposeRadius)
        let disposed = 0;
        const disposeR = C.disposeRadius;
        for (const key of Array.from(map.keys())) {
            const mesh = map.get(key);
            if (!mesh || !mesh.userData) continue;
            const dx = mesh.userData.regX - playerRegX;
            const dz = mesh.userData.regZ - playerRegZ;
            if (Math.abs(dx) > disposeR || Math.abs(dz) > disposeR) {
                this._canopyDisposeChunkByKey(key);
                disposed++;
            }
        }
        return built + disposed;
    }

    // ═══ DIE SKY-ENV-MAP ═══
    // Ohne `scene.environment` rendern PBR-Metalle SCHWARZ (sie holen ihre Farbe aus der Reflexion). DIE UMGEBUNG IST DER
    // HIMMEL DER EINEN ATMOSPHÄRE (D3): der Wandel-Pass legt die Himmels-Sicht (Azimut absolut, mit Boden) als Equirekt
    // 128×64 ab, PMREM filtert sie — azimut-abhängig (zur Sonne heller als von ihr weg), in derselben E0 wie das Richtlicht.
    // Bis D3 malte die CPU einen azimut-konstanten Verlauf aus Tint-Farben (128×64 sRGB): Licht-Verhältnis 4,2 statt 5,1.
    // Sie trägt den Himmel JE EINHEIT DES LICHTS (`passUmgebung`): E0 und Tönung nehmen ihre Leser je Bild (`_umgebungLicht`),
    // sie zeichnen sie nie neu. Grober Takt: neu nur, wenn die Sonne sich um mehr als ein halbes Grad drehte, Mond, Medium oder
    // Höhe des Auges sich änderten, höchstens je `SKY_ENV_REGEN_MIN_MS` der WELT-UHR (`spielZeit`; der Sprung der Uhr geht an
    // der Drossel vorbei); die Bestrahlung liest die CPU zurück (`_himmelUmgebungLesen` → `_himmelsIrradianz`).
    _ensureSkyEnvironment(force, sprung) {
        const st = this.state;
        if (typeof THREE === "undefined" || !st.scene || !st.renderer) return false;
        if (!st.rendererReady) return false; // das Env-Sampling braucht den initialisierten Renderer
        const A = this._atmoLutBau();
        const U = A.U;
        const neu = {
            sx: U.sonne.value.x,
            sy: U.sonne.value.y,
            sz: U.sonne.value.z,
            my: U.mond.value.y,
            m: A.mediumBeta,
            h: U.hKm.value,
            // der Grund der Himmels-Sicht (w28-tafel-ganz): zeichnet sie aus neuem Grund (Ψ_ms kam nach, Medium, Höhe), zeichnet die
            // Umgebung mit — ohne Drossel, die Umgebung aus einer leeren Vorgängerin gilt nie weiter. Der Schritt der Sonne um einen
            // Spalten-Teil der Sicht (0,12°) zog bis hier über `himmelVersion` je 1,2 Welt-s ein PMREM an Drossel und halbem Grad vorbei
            v: A.himmelGrund,
        };
        const last = st._skyEnvLast;
        // die Welt-Uhr, nie die Wanduhr: das Medium des Wetters zieht in Welt-Sekunden, die Umgebung folgt ihm auf jedem Gerät
        // gleich (eine Uhr, die zurückläuft — ein geladener Stand —, drosselt nicht)
        const nowMs = (st.spielZeit || 0) * 1000;
        const seit = nowMs - (st._skyEnvLastRegenMs == null ? -Infinity : st._skyEnvLastRegenMs);
        const gleich =
            !!last &&
            last.sx * neu.sx + last.sy * neu.sy + last.sz * neu.sz > Math.cos((0.5 * Math.PI) / 180) &&
            Math.abs(last.my - neu.my) < 0.01 &&
            last.m === neu.m &&
            Math.abs(last.h - neu.h) < 0.05 &&
            last.v === neu.v;
        const drossel = !sprung && !!last && last.v === neu.v && seit >= 0 && seit < AnazhRealm.SKY_ENV_REGEN_MIN_MS;
        if (!force && last && (gleich || drossel)) return true;
        // DIE FÄLLIGE MALUNG IST EIN STÜCK DER EINEN FRIST (w28-takt-frist, `_bauStueck` — der Griff des Knoten-Baus): im Gang der Uhr
        // malt die Umgebung (Equirekt, PMREM, Rücklesung — Radeon 3–11 ms je Malung) vor der Frist oder als das EINE Pflicht-Stück
        // des Takts; sonst trägt die Umgebung davor weiter und ein späterer Takt malt. Zwang, Sprung und die erste Umgebung gehen
        // vorbei. Wie Frostbite die Tafeln des Himmels über Bilder verteilt (Hillaire 2016, SIGGRAPH „Physically Based Sky,
        // Atmosphere and Cloud Rendering in Frostbite“: 3,50 ms je ganze Neuzeichnung, über 19 Bilder 0,22 ms je Bild).
        if (!force && !sprung && last && !this._bauStueck("himmel", this._fristRest("himmel") <= 0)) return true;
        // DIE LEINE FRAGT DIE UMGEBUNG (wie das Bild und die Karte, `_gpuLeineStraff`): Equirekt, PMREM und Rücklesung sind
        // GPU-Arbeit — an gespannter Leine wartet die fällige Neuzeichnung auf den nächsten freien Takt (die Umgebung davor gilt
        // weiter), nur der Zwang, der Sprung der Uhr und der erste Bedarf (noch keine Umgebung) gehen an ihr vorbei; das Bild des
        // freien Takts bindet sie mit an (`_atmoTakt`: die Leine zählt Takte, nie Pässe). Bis zur
        // Nachbesserung zeichnete sie neben der Leine: im Zeitraffer der Szene (affekt.K2#1, swiftshader, Mess-Wiese, 3 × 18 000
        // Takte) stauten sich je 0,5 Welt-Sekunden ein PMREM und eine Rücklesung ohne Bild dazwischen, bis der dritte Lauf in
        // seinen ersten 1 500 Takten 599 ms je Takt am Stau der GPU hing (744 s statt 83 s; die Farm am Deckel 2 400 s).
        if (!force && !sprung && last && this._gpuLeineStraff()) return true;
        try {
            // Null-Renderer (headless): kein Pass, kein PMREM — die Equirekt-Tafel ist die Umgebung (ungezeichnet).
            if (st.renderer._isHeadlessNull) {
                st.scene.environment = A.rtEq.texture;
                st._skyEnvLast = neu;
                st._skyEnvLastRegenMs = nowMs;
                return true;
            }
            if (!A.tafelnFrisch) return false; // die Himmels-Sicht steht noch nicht (der erste Takt der Atmosphäre)
            if (!this._atmoZeichne(A.qEq, A.rtEq)) return false; // die Pipeline im Vorbau: der nächste Takt malt
            // PMREM per `fromEquirectangular` (WebGPU-tauglich, anders als `fromScene`) in das BESTEHENDE Target (zweites
            // Argument): stabile Texture-Identität, scene.environment nur beim Erst-Aufruf gesetzt (kein Recompile-Kaskade) —
            // das EINE Gesetz der Umgebung (welt-licht.js `umgebungZeichnen`, die Bühne der Studios zeichnet dieselbe).
            if (!st._skyPmrem) st._skyPmrem = new THREE.PMREMGenerator(st.renderer);
            let rt = st._skyEnvRT || null;
            const pmrem = st._skyPmrem;
            // PMREM im Vorbau (`_einmalRender`): der Takt, in dem seine Pipelines stehen, filtert neu
            if (!this._einmalRender(pmrem, () => (rt = __weltLicht.umgebungZeichnen(pmrem, A, rt)))) {
                st._skyEnvRT = rt;
                return false;
            }
            st._skyEnvRT = rt;
            if (st.scene.environment !== rt.texture) st.scene.environment = rt.texture;
            // was jeder Stoff spiegelt, ist die EINE Umgebung (material.K4): der Spiegel-Pass vor diesem Himmel
            if (!st.scene.environmentNode) st.scene.environmentNode = this._spiegelUmgebung(rt.texture);
            if (!this._weltLichtHimmel()) return false; // das Licht der Welt liest dieselbe PMREM-Stufe wie jeder Stoff
            st._skyEnvLast = neu;
            st._skyEnvLastRegenMs = nowMs;
            this._himmelUmgebungLesen();
            return true;
        } catch (err) {
            this.log(
                `Ω-OPSIS §7 Sky-Env-Map fehlgeschlagen (${err && err.message}) — environment bleibt null`,
                "ERROR"
            );
            st._skyEnvFailed = true;
            return false;
        }
    }

    // DIE UMGEBUNG ZURÜCK AUF DIE CPU (je Neuzeichnung, asynchron): die Equirekt-Tafel als lineare Leuchtdichte je Texel
    // (`_skyEnvData`, Float32 rgba, Zeile 0 = Nadir wie three sie sampelt) — der Leser `_himmelsIrradianz` (Feld-Pass,
    // Luft unter Wasser). Eine spätere Lesung überholt eine frühere (wer auf die frühere wartet, wartet auf sie). DIE LESUNG DIESER MALUNG ist ein Versprechen
    // (`state._skyEnvLesung`, true sobald sie liegt): wer nach einem Sprung der Uhr die Bestrahlung der neuen Stunde braucht,
    // wartet auf sie — die CPU sieht den Himmel EINE Lesung nach der Malung, nie davor. Ein echter Renderer ohne Rücklesung
    // bricht laut (bis zur Nachbesserung kehrte die Lesung still zurück, und jeder Leser sah keinen Himmel).
    _himmelUmgebungLesen() {
        const st = this.state;
        const A = st.atmoLut;
        const r = st.renderer;
        if (typeof r.readRenderTargetPixelsAsync !== "function")
            throw new Error(
                "Die Umgebung: der Renderer liest kein Ziel zurück (readRenderTargetPixelsAsync fehlt, Vendor)"
            );
        const W = A.rtEq.width,
            H = A.rtEq.height;
        // das Licht, unter dem diese Malung steht (die Tafel trägt den Himmel je Einheit davon) — für die Leuchtdichte des Zenits
        const U = A.U,
            lage = { licht: U.licht.value, t: [U.toenung.value.x, U.toenung.value.y, U.toenung.value.z], grau: U.grau.value, sonneY: U.sonne.value.y, hKm: U.hKm.value, klar: A.mediumBeta === this._atmoRechnung().betaKlar(this._atmoGesetz()), tauR: U.betaR.value.y * U.HR.value, tauM: U.mieExt.value.y * U.HM.value }; // prettier-ignore
        const nr = (st._skyEnvLeseNr = (st._skyEnvLeseNr || 0) + 1);
        st._skyEnvLesung = r.readRenderTargetPixelsAsync(A.rtEq, 0, 0, W, H).then(
            (px) => {
                if (nr !== st._skyEnvLeseNr) return st._skyEnvLesung; // überholt: das Versprechen der neueren Lesung
                const d = st._skyEnvData || (st._skyEnvData = new Float32Array(W * H * 4));
                const schritt = __weltLicht.zeilenSchritt(px, W, H); // die Zeilen liegen ausgerichtet (bytesPerRow)
                const halb = px instanceof Uint16Array;
                for (let y = 0; y < H; y++)
                    for (let x = 0; x < W * 4; x++) {
                        const v = px[y * schritt + x];
                        d[y * W * 4 + x] = halb ? AnazhRealm._halbZuFloat(v) : v;
                    }
                st._skyEnvVersion = (st._skyEnvVersion || 0) + 1;
                this._zenitLeuchtdichteSprosse(d, W, H, lage);
                return true;
            },
            (e) => {
                // nie still: die Bestrahlung trägt die vorige Lesung weiter, der Bruch steht beim EINEN Melder (D3-N2)
                this._bruchMelden(
                    `STOFF: die Umgebung kam nicht zurück — die Bestrahlung trägt die vorige Lesung (${e && e.message})`,
                    e
                );
                return false;
            }
        );
        return st._skyEnvLesung;
    }

    // DIE LEUCHTDICHTE DES ZENITS (Karte 2 erleben.bild.himmel S1, „Himmels-Leuchtdichte gegen gemessenen Klarhimmel ±0,3 EV“): die
    // oberste Zeile der zurückgelesenen Umgebung (`_skyEnvData`, Zeile 0 = Nadir, die oberste 88,6° hoch), gemittelt über den Azimut,
    // × das Licht der Malung und die Tönung samt Ergrauen (`umgebungLicht`/`himmelGrau`: so zeichnet die Kuppel den Himmel) × die EINE
    // Skala `EINHEIT_LX` → cd/m². Gegen den GEMESSENEN Klarhimmel: der Fit an die Messung selbst (Karayel, Navvab, Ne'eman &
    // Selkowitz 1984, Energy and Buildings 6:283, San Francisco 1979–82) L_z = (1,376 T − 1,81) · tan h + 0,38 kcd/m², h die
    // Sonnenhöhe — nie mehr der Zenit von Preetham, Shirley & Smits 1999 (Anhang A.2): er „überschätzt die gemessenen Werte um
    // etwa den Faktor 2“ (Bruneton 2017, „A Qualitative and Quantitative Evaluation of 8 Clear Sky Models“, IEEE TVCG 23:2641,
    // gegen Kider u. a. 2014), nachgerechnet bei T 2,53 das 2,6–2,8-Fache — die 0,86 EV der ersten Zeile waren sein Fehler, nicht
    // der des Himmels. Die Trübung T ist die des Fits (Linke: Dunst, Dampf und Ozon über der reinen Luft), nicht wählbar: aus der
    // Luft der Welt T_spek = (τ_R + τ_M) ÷ τ_R bei 550 nm (Rayleigh und Aerosol der Tafeln) + `TRUEB_LINKE` — der Abstand beider
    // Trübungen DERSELBEN gemessenen Luft (Bruneton 2017: die Umkehr der Kider-Messung mit libRadtran gibt Ångström β 0,04, α 0,8 →
    // T_spek 1,65; der Fit an ihren gemessenen Zenit T 2,53). Die Probe der Rechnung (CPU, das Gesetz der Tafeln mit Ψ_ms):
    // dieselbe Luft trägt bei 49° und 59° Sonne 2 332 und 3 192 cd/m² gegen den Fit 2 295 und 3 150 (+0,02 EV); die klare Luft
    // der Welt (T_spek 2,84) über 15–75° Sonne −0,08 … +0,18 EV. Der Fit gilt am Boden unter klarer Luft und für die Sonne
    // zwischen 10° und 75° (die Messung: San Francisco 37,8° N trägt die Sonne höchstens 75,6° hoch): sonst schweigt die Zeile mit ihrem Grund.
    _zenitLeuchtdichteSprosse(d, W, H, lage) {
        const hoch = (Math.asin(Math.max(-1, Math.min(1, lage.sonneY))) * 180) / Math.PI;
        const still = !lage.klar
            ? "die Luft ist nicht klar (Wetter)"
            : lage.hKm >= 1
              ? "das Auge steht " + Math.round(lage.hKm * 1000) + " m hoch (das Gesetz gilt am Boden)"
              : hoch < 10 || hoch > 75
                ? "die Sonne steht " + Math.round(hoch) + "° hoch (der Fit gilt 10–75°)"
                : null;
        const rgb = [0, 0, 0],
            y0 = (H - 1) * W * 4;
        for (let x = 0; x < W; x++)
            for (let c = 0; c < 3; c++) rgb[c] += (d[y0 + x * 4 + c] * lage.licht * lage.t[c]) / W;
        __weltLicht.himmelGrau(rgb, lage.grau);
        const L = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) * __weltLicht.EINHEIT_LX;
        const TRUEB_LINKE = 2.53 - 1.65; // Bruneton 2017: Fit-Trübung − spektrale Trübung derselben gemessenen Luft (Kider 2014)
        const T = (lage.tauR + lage.tauM) / lage.tauR + TRUEB_LINKE;
        const ref = 1000 * ((1.376 * T - 1.81) * Math.tan((hoch * Math.PI) / 180) + 0.38);
        const ev = L > 0 && ref > 0 ? Math.abs(Math.log2(L / ref)) : null;
        this._sprosse("erleben.bild.himmel", 1, [{ wort: "himmels_leuchtdichte_gemessenen_klarhimmel_abw_ev", wert: ev, richtung: "≤", soll: 0.3, einheit: "EV" }], "", { zenitCdM2: Math.round(L), messungCdM2: Math.round(ref), truebung: Math.round(T * 100) / 100, sonneGrad: Math.round(hoch * 10) / 10, hoeheKm: Math.round(lage.hKm * 1000) / 1000 }, "welt", still); // prettier-ignore
    }

    // DER HIMMEL DER STUNDE AUF DER CPU (ein Versprechen): die Umgebung frisch aus den Quellen, die jetzt gelten, und ihre
    // Lesung abgewartet — true, sobald `_himmelsIrradianz` sie trägt. Der Null-Renderer malt keinen Himmel (die Tafeln leben
    // auf der GPU, Lehre 16): dort false, und wer den Himmel messen will, misst mit dem echten Renderer.
    _himmelFrisch() {
        const st = this.state;
        if (!st.renderer || st.renderer._isHeadlessNull) return Promise.resolve(false);
        if (!this._ensureSkyEnvironment(true) || !st._skyEnvLesung) return Promise.resolve(false);
        return st._skyEnvLesung;
    }

    // Halb-Float (IEEE 754 binary16) → Zahl.
    static _halbZuFloat(h) {
        return __weltLicht.halbZuFloat(h);
    }

    // DIE HIMMELS-UMGEBUNG als Textur: die Equirekt-Tafel der EINEN Atmosphäre (128×64, linear, Halb-Float) — EIN Objekt,
    // gezeichnet von `_ensureSkyEnvironment`, gelesen von PMREM (die IBL jedes PBR-Stoffs) und vom Film des Tors (roh); der
    // Spiegel des Wassers liest seit A1 die Himmels-Sicht mit Wolken (`_himmelSicht`). Dasselbe Ziel bleibt über jede
    // Neuzeichnung → kein Texture-Identitäts-Wechsel.
    _himmelUmgebungTex() {
        return this._atmoLutBau().rtEq.texture;
    }

    // DAS LICHT DER UMGEBUNG JETZT (TSL, rgb): die Umgebung trägt den Himmel je Einheit des Lichts (`passUmgebung`), wie die
    // Tafeln; E0 (`U.licht`) und die Tönung (`U.toenung`) nimmt jeder Leser je Bild aus denselben geteilten Uniforms wie die
    // Kuppel und die Bestrahlung der Belichtung — die Stoffe (`_spiegelUmgebung`), das Licht der Welt (`_weltLicht`), der Film
    // des Tors; die CPU (`_himmelsIrradianz`) ihre Werte. Bis licht.K5 backte die Neuzeichnung beide ein, höchstens je 6 s
    // Wanduhr: im Wetter-Zug sprang das Bild, sobald die Umgebung nachzog (GTX 0,230 EV/s, takt24c). Das Gesetz lebt EINMAL im
    // Baustein der Engine (welt-licht.js `umgebungLicht`, die Bühne der Studios liest dasselbe).
    _umgebungLicht(farbe) {
        return __weltLicht.umgebungLicht(this._atmoLutBau().U, farbe);
    }

    // DIE KRONE EINES BAUM-KÖRPERS (D10) aus dem Kronen-Buch (`_foundryCacheSet`, Beipack `__krone` der Höhen-Stufe): die
    // Laub-Teile [cx, cy, cz, rXZ, rY] der GEZEICHNETEN Krone im Vorlagen-Maß und ihre Farbe (linear) — derselbe Körper-
    // Schlüssel (Art · Gestalt · Höhen-Stufe · Prägung) wie die Höhe (`_foundryBaumHoehe`). Ein reiner Leser ohne Bestellung
    // und ohne Hüllen-Folge: undefined, solange die Höhen-Stufe nicht ankam — bis dahin zeichnet das Bild den Baum auch nicht
    // (die Stufen-Wahl wartet auf seine Höhe und bestellt sie).
    _foundryBaumKrone(preset, gestalt, ov) {
        const f = this._foundry;
        if (!f || !f.kronen || gestalt == null) return undefined;
        return f.kronen.get(this._foundryKoerperKey(preset, gestalt, this._foundryHoehenStufe(preset), ov));
    }
    // ==================== JAHRESZEIT (Vorlagen-Phaenologie) ====================
    _seasonName(phase) {
        const p = ((phase % 1) + 1) % 1;
        if (p < 0.25) return "spring";
        if (p < 0.5) return "summer";
        if (p < 0.75) return "autumn";
        return "winter";
    }
    // Die EINE Saison-Tönungs-Uniform, lazy (TSL muss geladen sein): das
    // Foundry-Laub/-Gras (`_foundryTreeMaterial`, die Nah-Wiese) und die Karte (Impostor-Stoff) lesen `uSeasonMul` als Albedo-
    // Multiplikator, `_tickSeason` fährt sie aus `state.seasonPhase` (kein Rebuild). Abgeleitet, nicht im Snapshot
    // (audit-strict-Whitelist). Dazu DIE PRÄSENZ DES JAHRS `uLaubPraesenz` (x Laub, y Blüte, z Halm; `_saisonPraesenz`): das Laub
    // (`_jahrLage`) und die Karte lesen sie — die Krone fällt im Winter, treibt im Frühling aus.
    _ensureSeasonUniforms() {
        if (this.state.seasonUniforms) return this.state.seasonUniforms;
        const TSL = THREE.TSL;
        this.state.seasonUniforms = {
            uSeasonMul: TSL.uniform(new THREE.Color(1, 1, 1)),
            uLaubPraesenz: TSL.uniform(new THREE.Vector3(1, 1, 1)),
            // die Wärme des Jahrs (`_laubJahr`: x die Grünland-Temperatursumme, y das Laub des Herbsts) — der Stoff rechnet daraus
            // das Laub und die Blüte JE ART (`_jahrLage`, phyto-core `laubImJahr` · `bluehImJahr`)
            uLaubJahr: TSL.uniform(new THREE.Vector2(1000, 1)),
            // das Gewicht der Herbst-Stütze (`_herbstGewicht`): der Stoff tönt das Laub JE ART (`_foundryTreeMaterial`, jahreslauf#2)
            uHerbst: TSL.uniform(0),
        };
        // UNIFORM-HEIMAT (Review-Riss F1, 19.07.): _tickSeason mutiert je Frame,
        // das Gras-Material ist diät-behandelt — ohne renderGroup fröre jeder
        // per-Objekt-Klon auf dem Stand seines letzten Refresh ein (Patchwork).
        this._uniformHeimatTeilen(this.state.seasonUniforms);
        return this.state.seasonUniforms;
    }

    // uSeasonMul nach dem STUDIO-GESETZ (phytogenesis.js updateWorld, SAISON_GESETZ in foundry-core): die Saison-
    // Tönung linear zwischen den vier Stützstellen (Studio-t: 0 Frühling · .25 Sommer · .5 Herbst · .75 Winter), je
    // Kanal clamp(tönung / bau, mulMin, mulMax) — in den Paletten-Werten (roh /255), wie das Studio mit r128-Farben
    // rechnet. Die Welt-Phase zählt die Saison-MITTEN (Sommer 0,375) → t = phase − 0,125; Sommer ist ×1. Rein (ohne
    // TSL), schreibt in `out` (r/g/b); das Gate ruft es GPU-frei.
    // DER HERBST JE ART (leben.pflanzen.jahreslauf#2, phyto-core HERBST_GESETZ): `art` (die Spezies der Welt, `baum_birke` …) trägt
    // im Herbst IHREN Ton — die Tönung des Bestands plus das Gewicht der Herbst-Stütze × der Versatz der Art (`herbstImJahr`), dann
    // die Klemme; der Stoff rechnet dieselbe Zahl je Art (`_foundryTreeMaterial`: `uSeasonMul` + `uHerbst` × der Stoff-Wert
    // `herbstArt`). Ohne Art (oder ohne Zeile) die Tönung des Bestands. Bis jahreslauf#2 trug jede Art den EINEN Ton der Stütze.
    _saisonMul(phase, out, art) {
        const { SG, a: sa, b: sb, k } = AnazhRealm._saisonLage(phase);
        const a = sa.ti;
        const b = sb.ti;
        const kanal = (hex, s) => ((hex >> s) & 255) / 255;
        const P = art ? globalThis.__phytoCore : null;
        const vs = P ? P.herbstVersatz(art, SG) : null;
        const w = vs ? AnazhRealm._herbstGewicht(phase) : 0;
        const mul = (s, i) => {
            let v = (kanal(a, s) + (kanal(b, s) - kanal(a, s)) * k) / Math.max(kanal(SG.bau, s), 1e-3);
            if (vs) v = P.herbstImJahr(P.WIND_ZAHLEN, v, w, vs[i]);
            return v < SG.mulMin ? SG.mulMin : v > SG.mulMax ? SG.mulMax : v;
        };
        out.r = mul(16, 0);
        out.g = mul(8, 1);
        out.b = mul(0, 2);
        return out;
    }

    // DIE PRÄSENZ DES JAHRS (vegetation.K5, SAISON_GESETZ `pr` · `bl`, wie das Studio `seasonColors`): wie viel vom Laub und von
    // der Blüte steht, linear zwischen denselben Stützen wie die Tönung — Sommer 1, Herbst 0,55, Winter 0,06 (die kahle Krone),
    // der Austrieb 0,72; die Blüte 0,85 im Frühling, 0,12 im Sommer. Das Studio-Gesetz zieht jedes Blatt (aType `typ.laub`) und
    // jede Blüte (`typ.bluete`) um diesen Faktor auf seine Mitte (foundry-core `injectWind`), die Welt ebenso (`_jahrLage`). Rein
    // (ohne TSL), schreibt in `out` (x Laub, y Blüte, z Halm); das Gate ruft es GPU-frei. DIE GESTALT DES HALMS (vegetation.K5#2,
    // SAISON_GESETZ `ha`): z staucht jeden Halm der Wiese über seiner Wurzel, vor dem Wind — der Gras-Stoff der Nah-Wiese, ihre
    // Ferne (`_halmFerne`) und das Studio (`injectWind` uHalm) lesen dieselbe Zeile: Frühling 0,7, Sommer 1, Herbst 0,8, Winter
    // 0,35. Bis dahin stand die Winter-Wiese in voller Höhe, orange getönt (LAI 2–10 m Winter 1,058 × Sommer, Radeon 8ef49bef).
    // DIE PHÄNOLOGIE JE ART (leben.pflanzen.jahreslauf#2, phyto-core PHAENO_GESETZ): `art` (die Spezies der Welt, `baum_eiche` …;
    // ohne sie der Bestand) wählt die Schwellen ihres Laubs und ihrer Blüte; das Laub und die Blüte der Art steigen im Frühling
    // mit der Grünland-Temperatursumme des Orts (`_laubJahr`), der Herbst ist das SAISON_GESETZ für jede Art. Bis jahreslauf#2
    // trug jede Art EINE Kurve (die Stützen `pr` · `bl`): Hasel und Eiche trieben in derselben Woche aus (Rang 0).
    _saisonPraesenz(phase, out, art) {
        const { a, b, k } = AnazhRealm._saisonLage(phase);
        if (!(Number.isFinite(a.ha) && Number.isFinite(b.ha))) AnazhRealm._kernPflichtBruch("terrain:SAISON_GESETZ.ha");
        const P = globalThis.__phytoCore;
        const J = this._laubJahr(phase);
        const [F, Fb] = P.phaenoArt(art || P.PHAENO_GESETZ.bestand);
        out.x = P.laubImJahr(P.WIND_ZAHLEN, J.g, F, J.herbst, J.w);
        out.y = Fb < 0 ? a.bl + (b.bl - a.bl) * k : P.bluehImJahr(P.WIND_ZAHLEN, J.g, Fb);
        out.z = a.ha + (b.ha - a.ha) * k;
        return out;
    }
    // DIE WÄRME DES JAHRS (jahreslauf#2): die Grünland-Temperatursumme `g` zur Phase aus der EINEN Jahres-Welle der Luft des Orts
    // (`_temperaturFeld` am Meer: Mittel und Jahres-Welle, die Kühlung der Höhe trägt der Ort nicht), das Laub des Herbsts `herbst`
    // (SAISON_GESETZ `pr` zwischen der Mitte des Sommers und der des Winters, im Frühling 1) und die kahle Krone `w` (`pr` des
    // Winters). Die Uniform `uLaubJahr` (x g, y herbst) trägt beides zum Stoff (`_jahrLage`), die Karte backt ihre Stufe damit.
    _laubJahr(phase) {
        const c = this._laubJahrStand;
        const L = this._gelaende();
        if (c && c.phase === phase && c.feld === this._temperaturFeld && c.ort === L.ort) return c.j;
        const { SG, a, b, k } = AnazhRealm._saisonLage(phase);
        const st = this.state;
        const F = this._temperaturFeld(Number.isFinite(st.waterLevel) ? st.waterLevel : 0, 0);
        const welle = { mittel: F.mittel, amp: F.jahr.amp, gipfel: F.jahr.gipfel, spaet: F.jahr.spaet };
        const jt = L.ort && L.ort.klimaHeute && L.ort.klimaHeute.jahrTage;
        const ring = (v) => ((v % 1) + 1) % 1;
        const fruehling = ring(phase - 0.875) <= 0.5;
        const j = {
            g: globalThis.__phytoCore.gruenSumme(welle, phase, jt, 0.375, 0.875),
            herbst: fruehling ? 1 : a.pr + (b.pr - a.pr) * k,
            w: SG.stuetzen[3].pr,
        };
        this._laubJahrStand = { phase, feld: this._temperaturFeld, ort: L.ort, j };
        return j;
    }

    // Die langsame Jahres-Uhr: treibt seasonPhase und leitet den Saison-Namen ab. Jeder Foundry-Körper ist Golden-Sommer
    // gebaut (die Transport-Schale nagelt season "summer"); das Jahr trägt die Uniformen des EINEN SAISON_GESETZ — `uSeasonMul`
    // färbt Laub und Gras, `uLaubPraesenz` lässt das Laub fallen und austreiben (`_saisonPraesenz`) —, und JEDE Stufe liest sie:
    // die Gestalt im Stoff, die Karte als Eingang ihres Bakes (`_karteJahr`, `_karteJahrTakt`), die Fern-Krone des Bodens, des
    // Rings, des Kamms und des Panoramas (`_kroneImJahr`). Kein Neubau eines Körpers: das Studio trägt sein Jahr genauso
    // (uSeasonMul · uLeafPresence · uBloom). Bis vegetation.K5 war die Saison NUR eine Farbe (GTX, main 24a0f3ef: Laub-Maske
    // Winter 1,003 × Sommer); bis w21 trug nur die Nähe das Fallen des Laubs.
    _tickSeason() {
        const st = this.state;
        if (typeof st.seasonPhase !== "number") st.seasonPhase = 0.375;
        // ein Schreiber außer dem Drift (das Wort, das Laden, die Bühne): die Phase ist nicht die, die der Drift zuletzt schrieb
        const fremd = !this._saisonAnker || this._saisonAnker.phase !== st.seasonPhase;
        // Nur der DRIFT wartet auf die Bühne (die Tönung läuft immer). DAS JAHR IST EINE FUNKTION DER WELT-UHR (feld.K2#2): die
        // Phase ist die ihres Ankers (`_saisonPhaseZu`) plus die Welt-Zeit seitdem durch die Länge des Jahrs — zwei Seiten einer Uhr
        // und ein Reload stehen am selben Tag, und der Pegel des Jahrs (`_pegelTafel`) steigt auf jeder gleich. Bis feld.K2#2 driftete
        // sie mit der Wanduhr jeder Seite (dt ≤ 0,2 s je Bild): ein Reload und ein Sprung der Uhr ließen das Jahr der Seiten
        // auseinanderlaufen.
        if (st.autoSeason !== false && this._buehneSteht()) {
            const A = this._saisonAnkerGilt();
            A.phase = st.seasonPhase = this._saisonPhaseZu(st.spielZeit);
        } else if (st.autoSeason === false) this._saisonAnker = null; // ein angehaltenes Jahr setzt beim Weiterlaufen neu an
        if (this._buehneSteht()) {
            this._springNippSprosse();
            this._buchtSprosse();
            this._bluehBreiteSprosse();
        }
        // DIE RUHE IST DER FIXPUNKT (feld.K3): Tönung und Name sind eine Funktion der Phase — steht sie (das Wort, die Bühne,
        // ein Lauf ohne Drift), schläft der Takt; jeder Schreiber der Phase weckt ihn, weil er sie ändert. Bis feld.K3 malte er
        // die Uniform in jedem Bild neu (gate:stand-takt RUHE-SIM, Mess-Wiese 60 s: 10 800 Rufe).
        const g = this._saisonGemalt;
        if (g && g.phase === st.seasonPhase && g.su === st.seasonUniforms) return;
        // DER DRIFT MALT IN SCHRITTEN (Gebot 7: Kosten an sichtbarer Änderung): das Jahr rückt je Bild um ein Hunderttausendstel
        // (Jahr 2 400 s der Kalender-Uhr) — Tönung, Laub, Schneegrenze, Pegel und die Karte des Jahrs malten es JEDES Bild neu
        // (Radeon, Markt Daetert, 6.12.: 0,37 ms je Bild). Erst ab `HIMMEL.saisonSchritt` der Phase malt der Drift; ein fremder
        // Schreiber malt sofort.
        if (g && g.su === st.seasonUniforms && !fremd) {
            const d = Math.abs(st.seasonPhase - g.phase);
            if (Math.min(d, 1 - d) < AnazhRealm.HIMMEL.saisonSchritt) return;
        }
        const su = this._ensureSeasonUniforms();
        if (su && su.uSeasonMul && su.uSeasonMul.value) this._saisonMul(st.seasonPhase, su.uSeasonMul.value);
        if (su && su.uHerbst) su.uHerbst.value = AnazhRealm._herbstGewicht(st.seasonPhase);
        if (su && su.uLaubPraesenz && su.uLaubPraesenz.value)
            this._saisonPraesenz(st.seasonPhase, su.uLaubPraesenz.value);
        if (su && su.uLaubJahr && su.uLaubJahr.value) {
            const J = this._laubJahr(st.seasonPhase);
            su.uLaubJahr.value.set(J.g, J.herbst);
        }
        st.season = this._seasonName(st.seasonPhase);
        this._saisonGemalt = { phase: st.seasonPhase, su };
        this._pegelTakt(); // die Schmelze speist See und Fluss (stoffe.K3-2)
        this._karteJahrTakt(); // die Karte backt ihre Stufe des Jahrs (w21-laub-jahr-fern), nie je Bild
    }
    // DER SPRING-NIPP-TAKT DES PEGELS (Karte 2 planet.wasser.gezeiten S2, „Pegel über 30 Tage: Spring-Nipp-Takt 14,8 d ±2 %“): der
    // Pegel des Meers, wie die Welt ihn zeigt (gelaende-core `gezeitStufe` × `gezeitHubStufe` — dieselbe Stufe, die Spiegel, Körper und
    // Ferne tragen), unter dem Mond derselben Kosmos-Funktion (`kosmosZeit(...).mond.dLaenge`, wie `_gezeitMond`) an der Hafenzeit der
    // Welt (`_gezeitHafen`), 30 Tage ab dem Tag der Welt, je halbe Stunde. Gemessen wie die Pegel-Dienste: harmonische Analyse
    // (Doodson 1921; Rayleigh-Kriterium — M2 und S2 trennen sich erst nach 1 ÷ (f_S2 − f_M2) ≈ 14,77 d, darum 30 Tage): die Kleinste-
    // Quadrate-Anpassung η = c + M2 + S2 + N2 + L2 sucht die Frequenz von M2; S2 geht im Takt der Uhr (2 · tagStunden ÷ 24 je Tag), N2
    // und L2 sind die elliptischen Seitenbänder des exzentrischen Monds bei f_M2 ∓ 1 ÷ P (P die Bahn des Monds der Saat — ohne sie
    // zog die Phasen-Modulation der Exzentrizität die M2-Frequenz um bis 3,6 % gegen den wahren 30-Tage-Lauf). Der Takt ist
    // 1 ÷ (f_S2 − f_M2). Das Soll ist der halbe synodische Monat der Erde, 29,530589 d ÷ 2 = 14,765 d (Meeus 1998, Astronomical
    // Algorithms Kap. 49). Einmal je Saat und Hafenzeit (der Mond je Tag aus der Funktion, dazwischen linear über die abgewickelte
    // Länge).
    _springNippSprosse() {
        const k = this._kosmosJetzt();
        const hafen = this._gezeitHafen();
        const faktor = this._gezeitFaktor(); // der Takt liegt im Mond, der Hub trägt die Bucht der Welt (C70)
        const schl = k.saat + "|" + hafen + "|" + faktor;
        if (this._springNippSchl !== schl) {
            this._springNippSchl = schl;
            this._springNippLauf = this._gang("springNipp", () => this._springNippGang(k, hafen, faktor));
        }
        // EIN Schritt je Takt (Gebot 7: der Gang am Stück kostete 44 ms in einem Bild, Radeon): der Mond zweier Tage oder die
        // Anpassung an einer Frequenz — 44 Schritte
        const L = this._springNippLauf;
        if (L && L.next().done) this._springNippLauf = null;
    }
    _springNippGang(k, hafen, faktor) {
        const self = this;
        return (function* () {
            const W = __weltLicht,
                G = globalThis.__gelaendeCore;
            const [N, dt, tagH, t0] = [30, 1 / 24, self._kalender().tagStunden, self._weltTag()];
            const erst = W.kosmosZeit(k.K, t0).mond;
            const wort = { wort: "spring_nipp_takt_abw_pct", richtung: "≤", soll: 2, einheit: "%" };
            if (!erst) {
                self._sprosse("planet.wasser.gezeiten", 2, [{ ...wort, wert: null }], "", { saat: k.saat, mond: "das System der Saat trägt keinen Mond" }, "welt"); // prettier-ignore
                return;
            }
            const mond = [erst.dLaenge];
            for (let i = 1; i <= N + 1; i++) {
                let m = W.kosmosZeit(k.K, t0 + i).mond.dLaenge,
                    d = m - mond[i - 1];
                d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
                mond.push(mond[i - 1] + d);
                if (i % 2 === 0) {
                    yield;
                }
            }
            const n = Math.round(N / dt),
                T = new Float64Array(n),
                eta = new Float64Array(n);
            for (let i = 0; i < n; i++) {
                const tg = i * dt,
                    j = Math.floor(tg),
                    f = tg - j;
                T[i] = tg;
                eta[i] = G.gezeitHubStufe(
                    G.gezeitStufe(tagH * (t0 + tg), mond[j] + (mond[j + 1] - mond[j]) * f, hafen, faktor)
                );
            }
            const fS = (2 * tagH) / 24,
                fA = 1 / k.K.heim.system.mond.P;
            // der Rest der Anpassung c + Σ a·cos + b·sin (M2 bei fM, S2 bei fS, N2 bei fM − fA, L2 bei fM + fA) — die Normalgleichungen
            // 9 × 9, Gauß mit Pivot
            const S = Array.from({ length: 9 }, () => new Float64Array(10)),
                v = new Float64Array(9);
            const rest = (fM) => {
                for (const z of S) z.fill(0);
                const fr = [fM, fS, fM - fA, fM + fA];
                let yy = 0;
                for (let i = 0; i < n; i++) {
                    v[0] = 1;
                    for (let q = 0; q < 4; q++) {
                        const a = 2 * Math.PI * fr[q] * T[i];
                        [v[1 + 2 * q], v[2 + 2 * q]] = [Math.cos(a), Math.sin(a)];
                    }
                    for (let p = 0; p < 9; p++) {
                        S[p][9] += v[p] * eta[i];
                        for (let q = 0; q < 9; q++) S[p][q] += v[p] * v[q];
                    }
                    yy += eta[i] * eta[i];
                }
                const y = S.map((r) => r[9]);
                for (let c = 0; c < 9; c++) {
                    let p = c;
                    for (let r = c + 1; r < 9; r++) if (Math.abs(S[r][c]) > Math.abs(S[p][c])) p = r;
                    [S[c], S[p]] = [S[p], S[c]];
                    for (let r = 0; r < 9; r++)
                        if (r !== c) {
                            const f = S[r][c] / S[c][c];
                            for (let q = c; q < 10; q++) S[r][q] -= f * S[c][q];
                        }
                }
                let fit = 0;
                for (let p = 0; p < 9; p++) fit += (S[p][9] / S[p][p]) * y[p];
                return yy - fit;
            };
            // das Band der halbtägigen Mondtide (0,925–0,995 × f_S2: der Mondtag 12,06–12,97 h) in Schritten von 0,002 × f_S2, dann
            // zweimal die Parabel (am Schritt, dann am Viertel)
            let [bf, br] = [NaN, Infinity];
            for (let q = 0.925; q <= 0.995; q += 0.002) {
                const r = rest(q * fS);
                if (r < br) [bf, br] = [q * fS, r];
                yield;
            }
            let fM = bf;
            for (const h of [0.002 * fS, 0.0005 * fS]) {
                const [ra, rm, rb] = [rest(fM - h), rest(fM), rest(fM + h)];
                fM += (h * (ra - rb)) / (2 * (ra - 2 * rm + rb));
                yield;
            }
            const P = 1 / (fS - fM),
                SOLL = 29.530589 / 2;
            let [lo, hi] = [Infinity, -Infinity];
            for (let i = 0; i < n; i++) [lo, hi] = [Math.min(lo, eta[i]), Math.max(hi, eta[i])];
            self._sprosse("planet.wasser.gezeiten", 2, [{ ...wort, wert: (100 * Math.abs(P - SOLL)) / SOLL }], "", { saat: k.saat, taktTage: Math.round(P * 1000) / 1000, sollTage: SOLL, mondtagH: Math.round(((2 * tagH) / fM) * 1000) / 1000, tage: N, abTag: Math.round(t0 * 100) / 100, hubM: [lo, hi] }, "welt"); // prettier-ignore
        })();
    }

    // DIE BUCHTEN DER KÜSTE (Karte 2 planet.wasser.gezeiten S3, „20 Küsten aus 5 Saaten: Hub gegen Resonanz-Vorhersage ±30 %; ≥ 1
    // Bucht > 8 m je 10⁴ km² Küste“): 20 Strahlen vom Heim der Saat (0, 0) suchen je die erste Küste (Land → Meer, Schritt 500 m bis
    // 200 km, die Höhe ohne Detail); an ihr misst gelaende-core `gezeitBuchtLauf` die Bucht aus der Funktion des Geländes und
    // `gezeitResonanz` sagt ihren Hub voraus (Garrett 1972: Fundy schwingt mit 13,3 h gegen 12,42 h, Hub bis 16 m). Der Hub, den die
    // Welt an der Küste trägt, ist der des Meers (`gezeitHub`, 2 · A_M2 im Mittel) — die Abweichung je Küste misst, wie weit die Welt
    // von ihren Buchten abweicht. Der Nerv `gezeitResonanzHaelt` wacht an jeder Bucht. Einmal je Saat und Ort (`_wirtSammler` hält
    // die Saaten des Wirts), ein Schritt des Gangs je Takt.
    // Die Küsten sind die des PLANETEN (C70: das Gelände der Welt reicht 9 km und hält keine Bucht der Fundy-Klasse): der Planet-Faden
    // misst sie um den Anker (`_planetBucht` → gelaende-core `gezeitKuesten`, 32 Strahlen bis 600 km, der Mund am Schelfrand 200 m).
    // Das Wort der Sprosse misst „20 Küsten aus 5 Saaten“: die Heimat und vier aus ihrer Saat entfaltete Planeten (`samen/1` … `/4`,
    // eine reine Funktion des Samens, je Saat EIN Auftrag im Planet-Faden) — der Generator trägt die Fundy-Klasse oder nicht, die
    // eine Küste der Heimat entscheidet es nie (C70: Heimat 4,6 m, die entfalteten bis 14 m; Garrett 1972: Fundy bis 16 m).
    _buchtSprosse() {
        const samen = this._planetSamen();
        // der Schlüssel trägt jede Eingabe: Samen und die Zahl der Saaten (ein heißer Tausch des Buchs urteilt neu)
        const saaten = [samen, ...[1, 2, 3, 4].map((i) => samen + "/" + i)];
        const schl = saaten.join("|");
        if (this._buchtSchl === schl) return;
        this._buchtSchl = schl;
        Promise.all(saaten.map((s) => this._planetBucht(s))).then(
            (alle) => this._buchtUrteil(samen, alle[0], alle),
            (e) =>
                this._bruchMelden("BUCHT (planet.wasser.gezeiten S3): der Planet-Faden fand keine Küste — " + e.message)
        );
    }
    _buchtUrteil(samen, B, alleB) {
        const G = globalThis.__gelaendeCore;
        const kuesten = [];
        for (const b of alleB.flatMap((x) => x.kuesten)) {
            const riss = G.gezeitResonanzHaelt({ ...b, periodeH: 12.42 });
            if (riss) this._bruchMelden("BUCHT (planet.wasser.gezeiten S3) an " + Math.round(b.x) + "|" + Math.round(b.z) + ": " + riss + " · Täter gelaende-core gezeitKuesten"); // prettier-ignore
            // der Hub, den die Welt an dieser Küste TRÄGT: der Träger der Gezeit mit dem Faktor ihrer Bucht (`gezeitStufe`, Stufen
            // je Mondtag über einen Spring-Nipp-Takt) — gegen die Vorhersage der Resonanz `hubM`
            const welt = G.gezeitHubMittel(b.verstaerkung);
            kuesten.push({ abstandKm: Math.round(b.abstandM / 1e3), laengeKm: Math.round(b.laengeM / 100) / 10, tiefeM: Math.round(b.tiefeM * 10) / 10, a: Math.round(b.verstaerkung * 100) / 100, hubM: Math.round(b.hubM * 100) / 100, weltM: Math.round(welt * 100) / 100 }); // prettier-ignore
        }
        {
            const self = this;
            const saat = samen;
            const hubWelt = G.gezeitHubMittel(B.faktor); // der Hub, den die Welt an ihrer eigenen Küste trägt (C70: der Träger trägt A)
            const S = self._wirtSammler("_buchtSaaten", () => new Map());
            S.set(saat, kuesten);
            const alle = [...S.values()].flat();
            const abw = alle.map((k) => (100 * Math.abs(k.weltM - k.hubM)) / k.hubM).sort((a, b) => a - b);
            const p90 = abw.length ? abw[Math.min(abw.length - 1, Math.floor(0.9 * abw.length))] : null;
            const buchten = alle.filter((k) => k.hubM > 8);
            const bauM = alle.reduce((m, k) => Math.max(m, k.hubM), 0);
            self._sprosse("planet.wasser.gezeiten", 3, [{ wort: "hub_resonanz_vorhersage_abw_pct", richtung: "≤", soll: 30, einheit: "%", wert: p90 }, { wort: "bucht", richtung: "≥", soll: 1, einheit: "", wert: buchten.length }, { wort: "bucht_m", richtung: ">", soll: 8, einheit: "Erd-m", wert: alle.length ? bauM : null }], "", { saaten: S.size * alleB.length, kuesten: alle.length, hubWeltM: Math.round(hubWelt * 100) / 100, faktorHeim: Math.round(B.faktor * 100) / 100, kueste: kuesten.slice(0, 20) }, "welt"); // prettier-ignore
        }
    }

    // DIE BLÜTE WANDERT MIT DER BREITE (Karte 2 planet.kopplung.bahn-klima S4, „Blühzeit verschiebt sich ~4 d je Breitengrad ±1 d;
    // Laichtakt mit der Mondphase, 100 Saaten“): das bioklimatische Gesetz (Hopkins 1918, „Periodical events and natural law as guides
    // to agricultural research“, Monthly Weather Review Suppl. 9: die Frühlings-Ereignisse kommen je Breitengrad polwärts 4 Tage
    // später). Gelesen wird die Blüte, die die Welt zeichnet: die Grünland-Temperatursumme ihres Orts (`_laubJahr`, dieselbe Welle
    // `_temperaturFeld` am Meer, phyto-core `gruenSumme`) erreicht die Schwelle der Birken-Blüte (`phaenoArt`, DWD 108,9 d) — der Tag
    // im Kalender des Planeten (Tage seit der Mitte des Winters, Phase 0,875), an dem `bluehImJahr` sich öffnet. Je Ort (Heimat oder
    // Reise-Teil, die Breite aus dem Anker der Sonne `_sonnenAnker`) merkt der Wirt Breite und Tag (`_bluehBreiten`, über jeden
    // Wechsel der Welt); die Steigung Tag über |Breite| (kleinste Quadrate, ab zwei Orten mit ≥ 0,5° Abstand) ist das Maß. Den Laich
    // an der Mondphase trägt kein Gesetz: sein Wort steht ohne Zahl (tetrapoda-core: kein Tier laicht nach dem Mond).
    _bluehBreiteSprosse() {
        const A = this._sonnenAnker;
        if (!A) return; // der Anker antwortet noch nicht: die Breite der Welt ist ungelesen
        const L = this._gelaende();
        const ort = String(AnazhRealm._saatJe(this)) + ":" + (L.ort.marke || "heim");
        const B = this._wirtSammler("_bluehBreiten", () => new Map());
        const schl = ort + "|" + A.breite;
        if (this._bluehBreiteSchl === schl) return;
        this._bluehBreiteSchl = schl;
        const P = globalThis.__phytoCore;
        const st = this.state;
        const F = this._temperaturFeld(Number.isFinite(st.waterLevel) ? st.waterLevel : 0, 0);
        const welle = { mittel: F.mittel, amp: F.jahr.amp, gipfel: F.jahr.gipfel, spaet: F.jahr.spaet };
        const jt = L.ort.klimaHeute.jahrTage;
        const Fb = P.phaenoArt("baum_birke")[1];
        let tag = null;
        for (let d = 0; d <= jt / 2; d++) {
            const g = P.gruenSumme(welle, 0.875 + d / jt, jt, 0.375, 0.875);
            if (P.bluehImJahr(P.WIND_ZAHLEN, g, Fb) > 0) {
                tag = d;
                break;
            }
        }
        B.set(ort, { breiteGrad: Math.abs((A.breite * 180) / Math.PI), tag });
        const pk = [...B.values()].filter((p) => p.tag !== null);
        const mx = pk.reduce((s, p) => s + p.breiteGrad, 0) / (pk.length || 1);
        const my = pk.reduce((s, p) => s + p.tag, 0) / (pk.length || 1);
        const sxx = pk.reduce((s, p) => s + (p.breiteGrad - mx) ** 2, 0);
        const spann = pk.length
            ? Math.max(...pk.map((p) => p.breiteGrad)) - Math.min(...pk.map((p) => p.breiteGrad))
            : 0;
        const steig = pk.length >= 2 && spann >= 0.5 ? pk.reduce((s, p) => s + (p.breiteGrad - mx) * (p.tag - my), 0) / sxx : null; // prettier-ignore
        this._sprosse("planet.kopplung.bahn-klima", 4, [{ wort: "bluehzeit_verschiebt_sich_breitengrad_abw_d", wert: steig === null ? null : Math.abs(steig - 4), richtung: "≤", soll: 1, einheit: "d" }, { wort: "laich_mondphase_rayleigh_p", wert: null, richtung: "≤", soll: 0.05, einheit: "zahl" }], ort, { tageJeGrad: steig, orte: [...B].map(([o, p]) => o + " " + p.breiteGrad.toFixed(1) + "° Tag " + p.tag), art: "baum_birke", laich: "kein Gesetz bindet das Laichen an die Mondphase (tetrapoda-core.js)" }); // prettier-ignore
    }

    // DER ANKER DES JAHRS (`_saisonAnker`, feld.K2#2): Phase und Welt-Uhr, gesetzt vom Wort des Spielers (`setSeason`, zur Tat-Uhr
    // seines Akts), vom Laden eines Stands (sein Anker `saisonAnker`, das Paar reist im Stand), vom Weiterlaufen eines angehaltenen
    // Jahrs (null) und von jedem anderen Schreiber der Phase. Ohne Anker steht die Welt an dem ihrer GEBURT — ihre Phase zur Welt-Uhr
    // 0 —, nie am ersten Bild ihrer Bühne: bis w18-pegel-peers setzte jede Seite ihn, wenn ihr Drift begann, und der Stand trug die
    // Phase ihres letzten Takts neben einer Uhr aus einem anderen Bild (A 0,37552 zur Uhr 2,854 s statt 0,37619) — B lud ein Jahr,
    // das 1,6 s hinter A stand, und der Tag der Schmelze des Pegels (`_pegelTafel`) wechselte auf B 1,6 s später als auf A.
    // Die Uhr des Ankers ist die KALENDER-ZEIT (`k`, zeit-ein-kalender): sie geht stetig über den Regler der Tag-Länge und reist
    // im worldMeta — das Jahr folgt dem Tag, ohne bei einem Wechsel des Reglers oder einem Laden unter einem anderen Tag zu springen.
    _saisonAnkerGilt() {
        const st = this.state;
        let A = this._saisonAnker;
        if (!A || A.phase !== st.seasonPhase)
            A = this._saisonAnker = {
                anker: st.seasonPhase,
                k: A === undefined ? 0 : this._kalenderZeit(),
                phase: st.seasonPhase,
            };
        return A;
    }
    // DER ANKER IM STAND (`saisonAnker`): [Phase, Kalender-Zeit] — die Phase des laufenden Jahrs zu jeder Uhr. Die Phase (Kopf) und die Uhr
    // (`spielZeit`, Augenblick) fragt der Stand in verschiedenen Bildern: bis w18-pegel-peers lud B das Jahr von A aus ihnen, 0,19–1,6 s
    // hinter A. Ein angehaltenes Jahr trägt keinen (seine Phase steht, `seasonPhase`).
    _saisonAnkerStand() {
        const st = this.state;
        if (st.autoSeason === false || typeof st.seasonPhase !== "number") return null;
        const A = this._saisonAnkerGilt();
        return [A.anker, A.k];
    }
    // DIE PHASE DES JAHRS ZUR WELT-UHR `t`: die ihres Ankers plus die Welt-Zeit seitdem durch die Länge des Jahrs; ein angehaltenes
    // Jahr (`autoSeason` false) steht. Leser: der Takt der Saison (`_tickSeason`) und der Stand (`seasonPhase` zu seiner Uhr).
    _saisonPhaseZu(t) {
        const st = this.state;
        if (st.autoSeason === false || typeof st.seasonPhase !== "number") return st.seasonPhase;
        const A = this._saisonAnkerGilt();
        return (((A.anker + (this._kalenderZeit(t) - A.k) / this._kalender().jahrK) % 1) + 1) % 1;
    }
    // Explizit setzen (Chat/DSL): "fruehling/sommer/herbst/winter" — die Phase springt auf die Saison-Mitte, die
    // Tönung folgt im nächsten Tick (kein Neubau). Ein Wort der phänologischen Jahreszeiten (`JAHR_PHAENO`, „frühsommer“) springt
    // auf die Mitte SEINES Fensters, die Saison ist die der Phase (`_seasonName`) — der Sprung der Uhr ins Jahr als Wort des Spielers.
    // DER BRUCHTEIL DES JAHRS IST DIE UHR (Koordinator 18.12., der Bogen des Flusses: „die Jahreszeit 0.235111 kennt die Welt nicht“):
    // eine Zahl in [0, 1) stellt die Phase selbst — kein Name einer Jahreszeit dazwischen; ein Wort springt wie bisher auf seine Mitte.
    setSeason(name, uhr) {
        const wort = String(name == null ? "" : name)
            .toLowerCase()
            .trim();
        const zahl = wort !== "" && Number.isFinite(+wort) ? +wort : NaN;
        if (Number.isFinite(zahl) && !(zahl >= 0 && zahl < 1)) return false;
        const key0 = Number.isFinite(zahl) ? null : AnazhRealm.JAHRESZEITEN[wort];
        if (!key0 && !Number.isFinite(zahl)) return false;
        const phaseFor = { spring: 0.125, summer: 0.375, autumn: 0.625, winter: 0.875 };
        const P = key0 ? AnazhRealm.JAHR_PHAENO[wort.replace("ü", "ue")] : null;
        const phase = Number.isFinite(zahl) ? zahl : P ? (P[0] + P[1]) / 2 / this._kalender().jahrTage : phaseFor[key0];
        const key = this._seasonName(phase);
        // EIN SPRUNG NUR BEI ÄNDERUNG (erleben.bild.kamera): dasselbe Wort zur selben Phase lässt den Himmel stehen. Bis hier
        // sprang er bei jedem Ruf — die Bühne der Werkbank ruft je Takt, und jeder Sprung startete die Glättung neu
        // (`_lichtSprung` → `_traaReprojektion`): 100 Neustarts je 100 Werk-Takte, kein Werkbank-Bild war je gemittelt.
        const neu = this.state.season !== key || this.state.seasonPhase !== phase;
        this.state.seasonPhase = phase;
        this.state.season = key;
        // der Anker des Jahrs zur Zeit des Worts (`uhr`, die Tat-Uhr seines Akts — beim Mitspieler dieselbe, feld.K2#2)
        const k = this._kalenderZeit(Number.isFinite(uhr) ? uhr : this.state.spielZeit);
        this._saisonAnker = { anker: phase, k, phase };
        // die Deklination der Sonne sprang mit der Phase (`_sonnenBahn`): der Himmel malt neu, der Licht-Pool wählt neu
        if (neu) {
            this._himmelSprung = true;
            if (this._leuchtPool) this._leuchtPool.t = -Infinity;
        }
        return true;
    }
    // ==================== WETTER: sichtbarer Regen ====================
    // AnazhRealm hat state.weather (sunny/rainy/stormy) schon fuer Himmel/Wind/Naesse — hier der
    // sichtbare Niederschlag: eine Punktwolke, die dem Spieler folgt + faellt, bei rainy/stormy.
    // DER REGEN (Welle L, W-R1/W-kD5): EIN Gesetz für Labor und Welt (foundry-core REGEN_GESETZ) — fallende Schlieren in
    // einem Kasten um das Auge, der Wind treibt und neigt sie, die Deckung folgt der Regen-Stärke des Wetters. Gezeichnet
    // als EIN instanziertes Sprite (PointsNodeMaterial: je Schliere ein Quad Breite × Länge in Welt-Maß; die Lage rechnet
    // der Vertex aus Saat + Zeit, kein CPU-Umlauf je Frame). Bis V18.531 eine Punktwolke — WebGPU zeichnet Punkte ein
    // Pixel groß: im Sturm lag kein Tropfen im Bild, senkrecht bei jedem Wind, und das Labor zeichnete andere Zahlen.
    _ensureRainSystem() {
        if (this._rainSystem) return this._rainSystem;
        if (!this.state.scene || typeof THREE === "undefined") return null;
        const RG =
            AnazhRealm.Gesetz("terrain:REGEN_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:REGEN_GESETZ");
        const T = THREE.TSL;
        const N = RG.anzahl;
        // Die Saat je Schliere (Lage im Kasten 0..1) aus einem festen Strom — das Bild ist reproduzierbar.
        const saat = new Float32Array(N * 3);
        let h = 2166136261 >>> 0;
        const zufall = () => {
            h ^= h << 13;
            h >>>= 0;
            h ^= h >>> 17;
            h ^= h << 5;
            h >>>= 0;
            return h / 4294967296;
        };
        for (let i = 0; i < N; i++) {
            saat[i * 3] = zufall();
            saat[i * 3 + 1] = zufall();
            saat[i * 3 + 2] = zufall();
        }
        const s4 = T.instancedBufferAttribute(new THREE.InstancedBufferAttribute(saat, 3));
        const uZeit = T.uniform(0);
        const uDrift = T.uniform(new THREE.Vector2(0, 0));
        // der Weg des Tropfens in der Belichtung im Bild: (sin θ, cos θ) × |v| · `belichtung` (m), θ die Neigung quer zum Blick
        const uWeg = T.uniform(new THREE.Vector2(0, RG.fall * RG.belichtung));
        const R = RG.raum;
        // Fallen (y) und Treiben (xz), je Achse in den Kasten um das Auge zurückgefaltet.
        const x = T.fract(s4.x.add(uDrift.x.mul(uZeit).div(R[0])))
            .sub(0.5)
            .mul(R[0]);
        const y = T.fract(s4.y.sub(uZeit.mul(RG.fall).div(R[1])))
            .sub(0.5)
            .mul(R[1]);
        const z = T.fract(s4.z.add(uDrift.y.mul(uZeit).div(R[2])))
            .sub(0.5)
            .mul(R[2]);
        // Das Maß im Bild: r184 teilt die Sprite-Größe durch die Tiefe, ohne die Brennweite — `uProj` (Projektion [1][1])
        // macht Breite und Länge zu Welt-Metern. Eine Schliere schmaler als `minPixel` zeichnet `minPixel` breit und deckt
        // anteilig (die Pixel-Deckung): fern wird der Regen ein Schleier, nah eine Schliere; am Auge und an den Kasten-
        // Rändern blendet er aus (kein Schnitt, wo der Kasten faltet).
        const uProj = T.uniform(1);
        const tiefe = T.positionView.z.negate().max(0.05);
        const pixelM = tiefe.mul(2).div(uProj.mul(T.viewportSize.y));
        const breiteM = pixelM.mul(RG.minPixel).max(RG.breite);
        const rand = T.length(T.vec2(x, z)).div(R[0] * 0.5);
        // DER REGEN FÄLLT NICHT UNTER DEM DACH: die Schliere am Welt-Ort ihrer Mitte (der Kasten folgt dem Auge) liest die EINE
        // Himmels-Sicht des Dach-Pools (`_offenerHimmel`), dieselbe, die den Boden darunter trocken hält
        const himmel = this._offenerHimmel(T, T.modelWorldMatrix.mul(T.vec4(x, y, z, 1)).xyz);
        const blende = T.varying(
            T.min(T.float(RG.breite).div(breiteM), 1)
                .mul(T.smoothstep(0.4, 2.0, tiefe))
                .mul(T.float(1).sub(T.smoothstep(0.7, 1.0, rand)))
                .mul(himmel)
        );
        const mat = new THREE.PointsNodeMaterial({ color: RG.farbe, transparent: true, depthWrite: false, opacity: 0 });
        mat.name = "regen"; // der Stoff trägt den Namen seiner Art (A143b)
        // DIE SCHLIERE STREUT DAS LICHT DES ORTS (licht-eine-skala, die Klasse Schein-Emissiv): ihr Ton × die Beleuchtungsstärke der
        // waagrechten Fläche ÷ π (`uLicht`, die Lesung des Lichtmessers `_belichtungE`, `_tickRain`) — die weiße Karte im Regen.
        // Bis hier zeichnete sie ihren Ton als Konstante: nachts leuchtete der Regen in der EINEN Skala × k.
        const uLicht = T.uniform(new THREE.Vector3(0, 0, 0));
        mat.colorNode = T.vec4(T.materialColor.mul(uLicht).mul(1 / Math.PI), 1);
        // DIE SCHLIERE IST DER WEG DES TROPFENS IN DER BELICHTUNG DES AUGES (w15-pfuetze): v = (Drift, −`fall`), ihr Weg
        // v × `belichtung` (`uWeg`: 9 m/s → 15 cm) — Länge und Neigung im Wind aus EINEM Gesetz. Das Quad trägt den Hüllkasten des
        // Wegs (|sin θ| · L + Breite × cos θ · L), die Schliere ist seine Diagonale in der Richtung des Falls (die Deckung je Fragment
        // nach dem Abstand zu ihr, `breiteM` breit). Bis w15-pfuetze trug sie eine eigene Länge (0,5–1,1 m, Radeon: Stäbe über halbe
        // Baumhöhe) und eine Drehung, die r184 VOR der Größe anwendet (`rotate(uv) · size`, gelesen im Vendor): das schmale Quad
        // kippte nie, nur seine Enden schrägten. Ein positionNode, der die Ecke des Quads liest (Lage oder UV), zeichnet in r184 nichts.
        const kasten = T.vec2(uWeg.x.abs().add(breiteM), uWeg.y);
        mat.positionNode = T.vec3(x, y, z);
        mat.sizeNode = kasten.mul(uProj);
        const q = T.uv().sub(0.5).mul(kasten);
        const abstand = q.x.mul(uWeg.y).add(q.y.mul(uWeg.x)).abs().div(uWeg.length().max(1e-4));
        const strich = T.float(1).sub(T.smoothstep(breiteM.mul(0.25), breiteM.mul(0.75), abstand));
        mat.opacityNode = T.materialOpacity.mul(blende).mul(strich);
        mat.sizeAttenuation = true;
        const mesh = new THREE.Sprite(mat);
        AnazhRealm._instanzZahl(mesh, N);
        mesh.frustumCulled = false;
        mesh.renderOrder = 5;
        // H3 (gate:asset-inventory) — IDENTITÄTS-STEMPEL: der Regen ist Wetter-Substanz (sichtbar, solange das Wetter
        // regnet; folgt dem Auge).
        mesh.userData.inventar = "wetter-regen";
        mesh.visible = false;
        this.state.scene.add(mesh);
        this._rainSystem = { mesh, uZeit, uDrift, uWeg, uProj, uLicht, RG };
        return this._rainSystem;
    }
    // der Faden des Regens (A143b, `STAMM_FAEDEN`): das Gedächtnis `_rainSystem` fällt mit Stoff und Netz, der Bau legt es aus dem
    // Gesetz von jetzt; die Sicht bleibt, die Ruhe wacht auf (`_tickRain` setzt die Uniformen im nächsten Bild) → 1
    _regenFaden() {
        const R = this._rainSystem;
        if (!R) return 0;
        const sichtbar = R.mesh.visible;
        if (R.mesh.parent) R.mesh.parent.remove(R.mesh);
        R.mesh.material.dispose();
        this._rainSystem = null;
        this._regenRuht = null;
        const neu = this._ensureRainSystem();
        if (neu) neu.mesh.visible = sichtbar;
        return 1;
    }
    _tickRain() {
        const st = this.state;
        // DIE RUHE IST DER FIXPUNKT (feld.K3): regnet es nicht und steht die Nässe an ihrem Ziel (trocken), schläft der Regen
        // samt Nässe, Dach-Pool und Pegel (wetter.K3: sein Regen ist eine Funktion des Felds, das steht), bis das Wort, sein
        // Übergang oder die Nässe sich ändern (`_regenRuht`); die Uhr der Nässe geht mit, damit das nächste Wort ab seinem Takt
        // benetzt. Bis feld.K3 rechnete er in jedem Bild Feld, Nässe und Pool
        // (gate:stand-takt RUHE-SIM, Mess-Wiese 60 s: 21 600 Rufe).
        // (ein Sprung der Welt-Uhr — mehr als EIN Zug seit dem letzten Takt — weckt ihn: seine Tage tragen die Nässe-Dosis der Front)
        const ruht = this._regenRuht;
        const sprung = st.spielZeit - this._naesseUhr > AnazhRealm.WETTER_ZUG_SEK;
        if (ruht && ruht.wort === st.weather && !st.weatherTransition && ruht.naesse === st.naesse && !sprung) {
            this._naesseUhr = st.spielZeit;
            return;
        }
        this._regenRuht = null;
        this._naesseTakt(); // der Regen benetzt die Welt, die Sonne trocknet sie (wetter.K2)
        const wf = this._weatherFieldFor(st.weather);
        if (!(wf.rain > 0.01)) {
            if (this._rainSystem && this._rainSystem.mesh) this._rainSystem.mesh.visible = false;
            // die Ruhe erst, wenn auch der Schatten der Häuser trocken ist (stadtklima#1, der Trocken-Weg × sein Anteil ≥ 1)
            const U = st.atmoUniforms;
            const schattenNass = U && U.naesseWeg && U.naesseWeg.value * U.schattenSonne.value.w < 1;
            if (st.naesse === 0 && !st.weatherTransition && !schattenNass)
                this._regenRuht = { wort: st.weather, naesse: 0 };
            return;
        }
        const sys = this._ensureRainSystem();
        if (!sys || !sys.mesh) return;
        const RG = sys.RG;
        sys.mesh.visible = true;
        const cam = st.camera;
        if (cam) sys.mesh.position.copy(cam.position);
        sys.mesh.material.opacity = Math.min(RG.deckung, wf.rain * RG.deckung);
        const bruchR = AnazhRealm.regenSchliereHaelt(RG.fall * RG.belichtung, sys.mesh.material.opacity);
        if (bruchR && bruchR !== this._regenBruch) this._bruchMelden(bruchR);
        this._regenBruch = bruchR;
        // das Licht der Schliere: die letzte Lesung des Lichtmessers (ohne Lesung hält sie ihr Licht, vor der ersten ist sie dunkel)
        const E = this._belichtungGelesen ? this._belichtungE : null;
        if (E) sys.uLicht.value.set(E[0], E[1], E[2]);
        // Die Uhr der Schlieren: die Bild-Uhr (s, A9), auf eine Stunde gefaltet (float-Genauigkeit im Vertex).
        const t = this._bildZeit % 3600;
        sys.uZeit.value = t;
        // Die Drift ist der EINE Wind am Auge (`_windAt` auf der Bild-Uhr), mindestens 0,1 wie im Labor (REGEN_GESETZ.drift).
        const wd = cam ? this._windAt(cam.position.x, cam.position.z, this._bildZeit) : { x: 0, z: 0, staerke: 0 };
        const v = RG.drift * Math.max(wd.staerke, 0.1);
        sys.uDrift.value.set(wd.x * v, wd.z * v);
        // der Weg im Bild: der Drift-Anteil quer zur Blickrichtung (Bild-Rechts = Spalte 0 der Kamera) gegen das Fallen
        if (cam) {
            const m = cam.matrixWorld.elements;
            const quer = wd.x * v * m[0] + wd.z * v * m[2];
            sys.uWeg.value.set(quer * RG.belichtung, RG.fall * RG.belichtung);
            sys.uProj.value = cam.projectionMatrix.elements[5];
        }
    }

    // ### Welt-Lebendigkeit ###
    // a) Tag-Nacht-Zyklus (state.timeOfDay 0..1, Lights + Skybox folgen) · b) Wetter-Übergänge (Skybox
    // + Symphonie cross-faden 45 s) · c) Fauna-Lifecycle (Geburten < TARGET, Tod > MAX mit Trauer).

    // ### 6.G3.a — Tag-Nacht-Zyklus ###

    // DIE EINE TAG-ACHSE (S7, W7): jede Größe des Lichts über den Tag ist EINE Funktion der Sonnenhöhe e = sin(Höhe) der
    // Richtung, die leuchtet (`_dayNightSunDirection`) — nie der Uhr, nie eine eigene Schwelle je Anwender. Die Anker sind die
    // Dämmerungs-Anker des Himmels (`HIMMEL.grenzgroesse`: die Grenzgröße der Sterne je Sonnenhöhe). Die Kanäle:
    //   grenze      die Grenzgröße (die Sterne erscheinen, wie sie im Himmel erscheinen), linear zwischen den Ankern;
    //   daemmerung  1 im hellen Tag … 0 in astronomischer Nacht (im Maß der Grenzgröße): das Sternen-Licht leuchtet in ihrem Rest;
    //   tag         das Nacht-Auge der Post-Kette (mesopisch): 1 über dem Horizont (wo `nacht` beginnt), linear über die Höhe
    //               der Sonne bis zum letzten Anker (astronomische Nacht −18°) auf 0 — es gleitet, wo die Nacht beginnt;
    //   nacht       die Nacht der Zeitpläne (Leuchtquellen, Horizont der Körper, Klang): 0 über dem Horizont,
    //               1 ab −6° (die bürgerliche Dämmerung) — über dem Horizont tragen Sonne und Himmel allein (ferne.K4);
    //   hell        die Leuchtdichte des Tageshimmels relativ zum Mittag (0,045 Nacht … 1), die Blässe des Mondes liest sie.
    // Bis S7 rechnete jeder Anwender seine eigene Achse (die Tafel nach der Uhr, der Horizont-Fade der Körper, der Nacht-Anteil
    // aus dem Sinus des Winkels, die Dämmerung aus der Grenzgröße, die Himmels-Helligkeit) — die Dämmerung (Uhr 0,27, Sonne 7°)
    // stand heller als der Mittag, und um 0,75 brach die Belichtung um 2,1 EV ein. Die Sonne selbst fadet nie: ihr Licht trägt
    // der Durchlass der EINEN Atmosphäre (`_atmoSonne`), der Mond derselbe Durchlass in seiner Höhe.
    _tagAchse(e) {
        const c = this._tagAchseWert;
        if (c && c.e === e) return c;
        return (this._tagAchseWert = __weltLicht.tagAchse(e));
    }

    // [ATMOSPHERE] Wendet timeOfDay + Wetter + Welt-Feld + Emotionen auf Lights + Skybox an.
    // Drei Modulations-Schichten über dem Himmel: Wetter-Multiplier, Welt-Feld-Tint
    // (Affinität am Spieler), Emotion-Tint (siehe _dayNightComputeTint).
    _applyDayNightToScene() {
        if (!this.state.directionalLight) return; // Pre-init safe
        const t = this._schauUhr();
        const tint = this._dayNightComputeTint();
        // der Winkel der Sonne in Stufen (`_sonnenWinkel`): Licht, Schatten, Himmelskörper und Luft lesen dieselbe Richtung
        const angle = this._sonnenWinkel(t);
        const sunDir = this._dayNightSunDirection(angle);
        // Mond-Richtung aus der EINEN Quelle: der Mond auf seiner eigenen Bahn (`_dayNightMoonDirection`), sein Licht und sein
        // Körper (`_updateCelestialBodies`) lesen dieselbe Richtung.
        // `lightDir` = der AKTIVE Himmelskörper (Sonne über dem Horizont, sonst Mond) → Richtlicht,
        // Wasser-Glitzer, Gras-Translucency; die Skybox behält sunDir (der Wolken-Glow ist Sonne).
        const moonDir = this._dayNightMoonDirection(angle);
        const lightDir = sunDir.y >= 0 ? sunDir : moonDir;
        // DIE EINE TAG-ACHSE (S7): jeder Anwender liest dieselben Kanäle derselben Sonnenhöhe
        const achse = this._tagAchse(sunDir.y);
        // DIE EINE ATMOSPHÄRE (D3): der Durchlass zur Sonne EINMAL je Anwendung (das Richtlicht), die Tafeln im Takt ihrer
        // Änderung (Medium, Stufe der Sonne, Mond, Auge) — Kuppel, Umgebung und Luft lesen dieselbe Himmels-Sicht.
        const atm = this._atmoSonne(sunDir.y);
        // Ein Sprung des Himmels (`_himmelSprung`, gesetzt vom Uhr-Schreiber) zeichnet Tafeln und Umgebung EINMAL sofort — an
        // der Raten-Drossel und an der Leine vorbei — und verwirft den Boden, den der Rückstrahl unter dem alten Licht maß.
        // DER SPRUNG DES JAHRS ist ein Sprung des Himmels wie der der Uhr (platz7 9.12., welt-licht `jahrSprung`): jeder Schreiber der
        // Phase außer dem Drift — das Wort, die Rückgabe der Tür nach einem Blick mit `--saison`, das Laden — stellt die Bahn der Sonne
        // um; das Licht erkennt ihn an seiner Eingabe selbst, kein Schreiber muss ihn melden. Der Nerv der Blende beginnt dort neu
        // (`_blendeSprungBild`): das erste Bild nach dem Sprung steht wie kalt geladen
        const jahr = this.state.seasonPhase;
        const jahrSprung = __weltLicht.jahrSprung(this._lichtJahr, jahr, this._kalender().jahrK);
        this._lichtJahr = jahr;
        if (jahrSprung && this._leuchtPool) this._leuchtPool.t = -Infinity;
        const sprung = this._himmelSprung === true || jahrSprung;
        this._himmelSprung = false;
        this._blendeSprungBild = sprung;
        // DAS GEDÄCHTNIS FÄLLT NUR, WENN DAS LICHT SPRANG (erleben.bild.kamera): der Abdruck des Lichts — Sonne, Tönung, Wetter,
        // Phase des Jahrs — gegen den des letzten Anwendens. Ein Sprung, der nichts ändert (die Bühne der Werkbank ruft ihn je
        // Takt), malt den Himmel, verwirft aber weder Rückstrahl noch Geschichte: bis hier 100 Neustarts der Glättung je 100
        // Werk-Takte, kein Werkbank-Bild aller Macher war je gemittelt (Salvi 2016: die Geschichte trägt ≈ 90 % des Bilds).
        const abdruck = [sunDir.x, sunDir.y, sunDir.z, tint.lightMul, tint.skyMul, tint.direkt, this.state.seasonPhase]
            .map((v) => (Number.isFinite(v) ? v.toFixed(5) : String(v)))
            .concat(this.state.weather)
            .join("|");
        const lichtAlt = this._lichtAbdruck;
        this._lichtAbdruck = abdruck;
        if (sprung && abdruck !== lichtAlt) {
            this._rueckstrahlSprung();
            // auch das Gedächtnis des Bilds trägt das alte Licht: es beginnt mit dem nächsten Bild neu (`_traaReprojektion`)
            this._lichtSprung = true;
        }
        // DIE GLIEDER DES LICHTS IN DER BUCH-UHR (karte4 9.12.): je Anwender ein Schnitt — die Zeit des Tags trägt den Namen des
        // Glieds, das sie nahm (bis hier stand sie ganz bei „tickDayNight“, 2,2–2,6 ms je Bild an der Radeon ohne Täter)
        const lap = (n) => this._perfSenseLap(n);
        lap("tickDayNight");
        this._atmoTakt(sunDir, moonDir, tint, sprung);
        lap("_atmoTakt");
        this._dayNightApplySkybox(tint);
        lap("_dayNightApplySkybox");
        this._dayNightApplyStarField(achse, tint.skyMul);
        lap("_dayNightApplyStarField");
        this._dayNightApplyDirectionalLight(sunDir, tint, moonDir, atm);
        lap("_dayNightApplyDirectionalLight");
        this._updateCelestialBodies(angle, tint.lightMul * tint.direkt, achse);
        lap("_updateCelestialBodies");
        this._dayNightApplyLuft();
        lap("_dayNightApplyLuft");
        // DIE HIMMELS-UMGEBUNG malt sich aus BEIDEN Quellen, die jetzt gelten — dem Zenit (die Skybox-Tönung, oben) und dem
        // Horizont (die Luft-Farbe, eben): erst danach, und vor jedem Leser ihrer Bestrahlung (Wasser, Belichtung). Bis K10
        // malte `_dayNightApplySkybox` sie vor der Luft — die Nacht nach einem Sprung trug den Horizont des Tags (intern
        // gedrosselt: regeneriert nur bei Farb-Drift; ein Einmal-Fehlschlag versucht es nicht erneut).
        if (!this.state._skyEnvFailed) this._ensureSkyEnvironment(false, sprung);
        lap("_ensureSkyEnvironment");
        this._dayNightApplyWaterMaterials(lightDir);
        lap("_dayNightApplyWaterMaterials");
        this._dayNightApplyBelichtung(achse);
        lap("_dayNightApplyBelichtung");
        this._dayNightApplyAugenLicht();
        lap("_dayNightApplyAugenLicht");
        this._studioHeimatTakt(sunDir); // die offenen Studios folgen dem Licht der Welt (werkstatt-hud)
        lap("_studioHeimatTakt");
    }

    // Tint-Akkumulation aus drei gekoppelten Schichten (jede mutiert skyColor/lightColor/
    // lightIntensity der vorigen): 1) Wetter (WEATHER_TINTS/Transition) 2) Welt-Feld 3) Emotion.
    // Liefert Tint + skyR/G/B; geteilte Variablen → EINE Methode.
    _dayNightComputeTint() {
        // Schicht 1 — Wetter-Tint
        const wt = this.state.weatherTransition;
        const tints = this.constructor.WEATHER_TINTS;
        // die Zeile des Wetter-Lichts (WEATHER_TINTS ← das EINE Wetter-Feld): das gesamte Licht, der Anteil der direkten Sonne,
        // Hub und Ergrauen des Himmels — über den Übergang des Worts gelerpt
        let skyMul, lightMul, direkt, himmel, grau;
        if (wt && wt.from && wt.to) {
            const fromT = tints[wt.from] || tints.sunny;
            const toT = tints[wt.to] || tints.sunny;
            const p = Math.max(0, Math.min(1, wt.progress || 0));
            const l = (k) => fromT[k] + (toT[k] - fromT[k]) * p;
            [skyMul, lightMul, direkt, himmel, grau] = [
                l("skyMul"),
                l("lightMul"),
                l("direkt"),
                l("himmel"),
                l("grau"),
            ];
        } else {
            const c = tints[this.state.weather] || tints.sunny;
            [skyMul, lightMul, direkt, himmel, grau] = [c.skyMul, c.lightMul, c.direkt, c.himmel, c.grau];
        }
        // DER NENNER DER TÖNUNG (D3, S7): der Himmel des Studios (`_studioSky.top`, Vorlage 0x6a9ed0) — EINE Farbe, keine
        // Tafel nach der Uhr: der Himmel selbst ist die Himmels-Sicht der EINEN Atmosphäre, die Schichten tönen ihn relativ.
        const sk = AnazhRealm._studioSky;
        const basis = new THREE.Color((sk && typeof sk.top === "number" && sk.top) || 0x6a9ed0);
        const skyColor = basis.clone();
        // das Licht beginnt weiß bei Stärke 1: was die Sonne über den Tag tut, trägt die Atmosphäre (`_atmoSonne`, E0)
        const lightColor = new THREE.Color(1, 1, 1);
        let lightIntensity = lightMul;
        // Schicht 2 — Welt-Feld-Tint (Welt-Affinität am Spieler).
        // EIN Stärke-Faktor (`atmosphere.auraTintStrength`, live-justierbar) skaliert alle Feld- und
        // Emotion-Beiträge (Schicht 2+3) — die Aura tönt subtil, sie färbt die Welt nicht um.
        const auraK =
            this.state.atmosphere && Number.isFinite(this.state.atmosphere.auraTintStrength)
                ? Math.max(0, this.state.atmosphere.auraTintStrength)
                : 0.3;
        const pm = this.state.playerMesh;
        const aura = pm && typeof this.auraAt === "function" ? this.auraAt(pm.position.x, pm.position.z) : null;
        if (aura) {
            const field = aura; // §5 (V17.25): via auraAt (die living Lese-API)
            {
                const mag = Math.max(0, Math.min(1, field.magieleitung || 0));
                const glut = Math.max(0, Math.min(1, field.glut || 0));
                const lebendig = Math.max(0, Math.min(1, field.lebendig || 0));
                if (mag > 0.5) {
                    const m = (mag - 0.5) * 0.3 * auraK;
                    skyColor.r = Math.min(1, skyColor.r + m * 0.6);
                    skyColor.b = Math.min(1, skyColor.b + m * 1.0);
                    lightColor.b = Math.min(1, lightColor.b + m * 0.4);
                }
                if (glut > 0.5) {
                    const g = (glut - 0.5) * 0.4 * auraK;
                    skyColor.r = Math.min(1, skyColor.r + g);
                    skyColor.g = Math.max(0, skyColor.g - g * 0.3);
                    lightColor.r = Math.min(1, lightColor.r + g * 0.6);
                }
                if (lebendig > 0.5) {
                    const l = (lebendig - 0.5) * 0.25 * auraK;
                    skyColor.g = Math.min(1, skyColor.g + l);
                    skyColor.r = Math.min(1, skyColor.r + l * 0.3);
                }
            }
        }
        // Schicht 3 — Emotion-Tint: liest die emotion-ACHSE des Feldes (`aura.emotion`);
        // Fallback auf `player.emotions`, wenn kein playerMesh (Aura null).
        const emotions = (aura && aura.emotion) || (this.state.player && this.state.player.emotions) || {};
        const joy = Math.max(0, Math.min(1, emotions.joy || 0));
        const sorrow = Math.max(0, Math.min(1, emotions.sorrow || 0));
        const awe = Math.max(0, Math.min(1, emotions.awe || 0));
        const chaos = Math.max(0, Math.min(1, emotions.chaos || 0));
        if (joy > 0.2) {
            const j = (joy - 0.2) * 0.25 * auraK;
            skyColor.r = Math.min(1, skyColor.r + j);
            skyColor.g = Math.min(1, skyColor.g + j * 0.7);
            lightColor.r = Math.min(1, lightColor.r + j * 0.5);
            lightIntensity *= 1 + (joy - 0.2) * 0.15 * auraK;
        }
        if (sorrow > 0.2) {
            const s = (sorrow - 0.2) * 0.5 * auraK;
            const greyR = (skyColor.r + skyColor.g + skyColor.b) / 3;
            skyColor.r = skyColor.r * (1 - s) + greyR * s;
            skyColor.g = skyColor.g * (1 - s) + greyR * s;
            skyColor.b = skyColor.b * (1 - s) + greyR * s;
            lightIntensity *= 1 - (sorrow - 0.2) * 0.2 * auraK;
        }
        if (awe > 0.2) {
            const a = (awe - 0.2) * 0.35 * auraK;
            skyColor.b = Math.min(1, skyColor.b + a);
            skyColor.r = Math.min(1, skyColor.r + a * 0.6);
            lightColor.b = Math.min(1, lightColor.b + a * 0.5);
        }
        if (chaos > 0.3) {
            // das Chaos-Flimmern auf der Bild-Uhr (A9; bis dahin die Wanduhr in ms / 180)
            const c = (chaos - 0.3) * 0.15 * auraK;
            const flutter = Math.sin((this._bildZeit * 1000) / 180) * c;
            skyColor.r = Math.max(0, Math.min(1, skyColor.r + flutter));
            skyColor.g = Math.max(0, Math.min(1, skyColor.g - flutter * 0.7));
        }
        // grey zieht das finale Richtlicht luminanz-erhaltend Richtung Neutralgrau (nach allen Tint-Schichten); den Himmel
        // ergraut die Zeile des Wetter-Lichts (`grau`), seinen Anteil am Licht tragen `direkt` und `himmel`.
        {
            const wf = this._weatherFieldFor(this.state.weather);
            if (wf.grey > 0) {
                const gy = lightColor.r * 0.3 + lightColor.g * 0.59 + lightColor.b * 0.11;
                lightColor.lerp(
                    new THREE.Color(gy, gy, gy),
                    Math.max(0, Math.min(1, wf.grey * AnazhRealm.WEATHER_GREY_K))
                );
            }
        }
        return {
            skyColor,
            lightColor,
            lightIntensity,
            skyMul,
            lightMul,
            auraK, // V18.236 — gated auch den Mood/DSL-skyTint-Blend in _dayNightApplySkybox
            direkt, // der Anteil der direkten Sonne unter der Decke (Richtlicht, Scheibe, Mond)
            grau, // das Ergrauen des Himmels unter der Decke (`atmoLut.U.grau`: Kuppel, Umgebung, Bestrahlung)
            skyR: skyColor.r * himmel,
            skyG: skyColor.g * himmel,
            skyB: skyColor.b * himmel,
            basis, // der Himmel des Studios ohne Wetter, Feld und Gefühl: der Nenner der Tönung (D3)
        };
    }

    // Sonnen-Richtung (Einheitsvektor Oberfläche→Sonne) aus dem Tageswinkel.
    // V8.48 — getrennt von der Licht-POSITION (die folgt dem Spieler für das
    // Shadow-Frustum); diese reine Richtung füttert Beleuchtung + Shader.
    // DIE SONNE IN STUFEN (Welle C, OMEN-Urteil 07.10.: „der Tag steht im Spiel nie"): der Winkel der Sonne, aus dem
    // jede Richtung des Lichts folgt — die EINE Größe, die Schattierung und Schatten lesen (Lehre 21: das Richtlicht, die
    // Kaskaden über sein Ziel, die Himmelskörper, die Luft-Keule, die Godrays). Er folgt der Tageszeit nur in STUFEN: das
    // Licht dreht, wenn die Sonne sich merklich gedreht hat, und steht dazwischen still. Drehte es je Frame mit (8 min je
    // Tag: 0,75° je s), bekam jede Kaskade bei jedem Render eine neue Box und Lage und wählte neu — gemessen (echte GPU,
    // Mess-Wiese, Ruhe mit laufender Sonne, dieselbe Welt): das Licht drehte in 199 von 199 Frames, die Kaskaden rechneten je
    // Frame ~1 400 Licht-Boxen und ihre Wahl neu. Die Stufe (`_sonnenStufe`) verschiebt keine Schatten-Kante um mehr als
    // einen Texel ihrer Karte; ein großer Sprung der Tageszeit (die Bühne, ein Zeit-Befehl) setzt sofort. Bei 8 min je Tag
    // und einem Licht-Weg von 100–170 m fällt sie 10- bis 25-mal je Sekunde — die Wahl der Kaskaden hält darum über die
    // Stufen, bis die Sonne ihren Licht-Rand verbraucht hat (`PASS_WAHL.lichtRandTexel`, `_passLageHaelt`); jede Stufe legt
    // nur die Box neu (die Karte folgt dem Licht, gate:schatten-werfer K8). Die EINE Formel der Tageszeit t (0 Mitternacht ·
    // 0,5 Mittag), die auch Mond, Sterne, Godrays, Tier-Nacht, Feld-Sonne, Umwelt-Klang und das Brennglas lesen (die Welle
    // L-F schrieb sie ein zweites Mal ohne Stufen aus — die spätere Klassen-Methode hätte die Stufen still überschrieben;
    // Integration V18.536: EINE Methode, jeder Leser ruft sie mit der Tageszeit des Spiels).
    // Je Uhr EINE Rechnung (Gebot 7): bis hier fragten Licht, Luft, Klang, Schatten und Belichtung die Sonne 19-mal je Bild und
    // die Bahn 63-mal (Radeon, Meister-Welt) — dieselbe Uhr gibt denselben Winkel, bis sie geht oder die Stufe fällt.
    _sonnenWinkel(t) {
        const s = this.state._sonne || (this.state._sonne = { winkel: NaN, stufe: 0, stufen: 0, t: NaN });
        if (s.t === t && Number.isFinite(s.winkel)) return s.winkel;
        s.t = t;
        const w = __weltLicht.sonnenWinkel(t);
        s.stufe = this._sonnenStufe();
        if (Number.isFinite(s.winkel)) {
            const a = this._dayNightSunDirection(s.winkel);
            if (a.dot(this._dayNightSunDirection(w)) >= Math.cos(s.stufe)) return s.winkel;
        }
        s.winkel = w;
        s.stufen++;
        return w;
    }

    // DIE STUFE der Sonne (Bogenmaß): eine Drehung des Lichts um α verschiebt in der Karte einer Kaskade jede Schatten-Kante
    // um α × ihren Licht-Weg (vom Werfer zum Empfänger, entlang des Lichts) — die Stufe ist die größte, die in KEINER Kaskade
    // eine Kante um mehr als einen Texel ihrer Karte verschiebt: min texel / weg über die Kaskaden (`_kaskadeFit`: der
    // längste Licht-Weg der Box — der Fall vom höchsten Werfer zum tiefsten Empfänger, geteilt durch die Höhe des Lichts,
    // höchstens die Tiefe der Box; an der Mess-Wiese k0 0,10–0,17 m und k1 0,22–0,47 m je Texel; ohne Kaskaden die EINE
    // Karte des Richtlichts, ihr Texel über ihre Tiefe). Die Schattierung trägt jede kleinere Stufe: N·L ändert sich um
    // höchstens α, unter einer 8-bit-Stufe (`SONNEN_STUFE_SCHATTIERUNG` = 1/255), und die Sonnenscheibe am Himmel springt um
    // höchstens einen Bildpunkt, wo sie auch steht (Gegenprüfung 07.10.: 1/255 rad waren bei 1080p und 75° drei Pixel, 42 %
    // der Scheibe) — die Obergrenze ohne Karte. DER PIXEL-WINKEL aus dem EINEN Schirm (`_schirm`: Zeichenpuffer B × H, die
    // Brennweite f = pxJeM in Bildpunkten): ein Punkt im Winkel θ zur Blickachse liegt bei r = f·tan θ, eine Drehung um α
    // schiebt ihn um α·(f² + r²)/f Bildpunkte — am weitesten in der Bildecke, r² = (B/2)² + (H/2)². Das Sichtfeld je Bildzeile
    // (fov/H) ist nur der Mittelwert über die Höhe: bei 1080p und 75° schiebt es in der Mitte 0,85, am oberen Rand 1,36 und in
    // der Ecke 2,94 Bildpunkte. Die Stufe nimmt die Ecke: f/(f² + r²) — höchstens ein Bildpunkt überall im Bild.
    _sonnenStufe() {
        let stufe = AnazhRealm.SONNEN_STUFE_SCHATTIERUNG;
        const s = this._schirm();
        if (s.pxJeM != null && s.breite > 0 && s.hoehe > 0) {
            const f = s.pxJeM;
            stufe = Math.min(stufe, f / (f * f + (s.breite / 2) ** 2 + (s.hoehe / 2) ** 2));
        }
        const csm = this.state.csmNode;
        if (csm) {
            const fits = csm._anazhFit;
            if (fits)
                for (const f of fits) if (f && f.texelMin > 0 && f.weg > 0) stufe = Math.min(stufe, f.texelMin / f.weg);
            return stufe;
        }
        const dl = this.state.directionalLight;
        const sh = dl && dl.castShadow === true ? dl.shadow : null;
        const c = sh && sh.camera;
        if (c && c.isOrthographicCamera === true && c.far > c.near && sh.mapSize.width > 0)
            stufe = Math.min(stufe, (c.right - c.left) / sh.mapSize.width / (c.far - c.near));
        return stufe;
    }

    // DIE RICHTUNG ZUR SONNE zum Winkel der Uhr: die EINE Sonnenbahn (`__weltLicht.sonnenRichtung`, die auch die Bühne der Studios
    // liest — bis w28-nacht-licht stand hier ihre Kopie)
    _dayNightSunDirection(angle) {
        const [x, y, z] = __weltLicht.sonnenRichtung(angle, this._sonnenBahn());
        return new THREE.Vector3(x, y, z);
    }

    // DIE SONNE DER SCHAU (A194): während einer Fahrt mit Schau (koerper-bewegung `_fahrtLos`) die gehaltene Stunde, sonst die
    // Welt-Uhr — Sonne, Mond, Himmel, Sterne und Blende lesen hier; Wetter, Wärme und Wolkenwind lesen weiter `timeOfDay`
    _schauUhr() {
        const F = this._fahrt;
        if (F && F.schau != null) return F.schau;
        const t = this.state.timeOfDay;
        return typeof t === "number" ? t : 0.5;
    }

    // DIE LUFT DER SCHAU (A194): das klarste Wort der Wetter-Tafel DIESER Welt (`worldMeta.gesetz.wetter`) — am wenigsten Dunst, Grau
    // und Regen in seinem Feld (`WEATHER_FIELD`); ein Film über Tage zeigt das Werk, nicht das Flackern der Fronten davor
    _schauLuft() {
        const F = AnazhRealm.WEATHER_FIELD;
        const trueb = (w) => F[w].fog + F[w].grey + F[w].rain;
        const worte = Object.values(AnazhRealm._weltGesetz(this.state.worldMeta || {}).wetter).filter((w) => F[w]);
        return worte.reduce((a, b) => (a && trueb(a) <= trueb(b) ? a : b), null);
    }

    // die Stunde des Seitenlichts dieser Welt an diesem Tag (koerper-bewegung `schauSeitenlicht` über dieselbe Sonnenbahn)
    _schauSeitenlicht() {
        const B = this._sonnenBahn();
        return AnazhRealm.schauSeitenlicht((t) => {
            const y = __weltLicht.sonnenRichtung(__weltLicht.sonnenWinkel(t), B)[1];
            return (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI;
        });
    }

    // DIE RICHTUNG ZUM MOND zum Winkel der Uhr: dieselbe Bahn (`__weltLicht.mondRichtung` — seine eigene Lage aus der Zeit des
    // Kosmos, topozentrisch); Licht, Luft, Belichtung und Körper lesen sie hier
    _dayNightMoonDirection(angle) {
        const [x, y, z] = __weltLicht.mondRichtung(angle, this._sonnenBahn());
        return new THREE.Vector3(x, y, z);
    }

    // DIE PHASE DER SCHEIBE (Karte 2 planet.kosmos.systeme#1): die Sonne beleuchtet die Kugel des Monds, die Kamera sieht sie —
    // Lommel–Seeliger (der Regolith streut einfach: L ∝ μ₀/(μ₀ + μ), μ₀ = n·Sonne, μ = n·Auge; Hapke 1981), auf den Vollmond
    // geeicht (× 2: bei μ₀ = μ trägt die Scheibe im Mittel `mondCd`). Der Stoff des Monds (`init`, stamm/dirigent-ankunft.js) nimmt den
    // Knoten → die Uniform der Sonne, die `_updateCelestialBodies` schreibt (die EINE Bahn, `_dayNightSunDirection`).
    // DAS GESICHT (stern-ring): der Mond ist gebunden — er zeigt der Heimat immer dieselbe Seite; ihr Rahmen steht darum am Blick
    // (z zur Kamera, x waagerecht; die Drehung durch den parallaktischen Winkel über die Nacht trägt er nicht). Die Maria sind die
    // dunklen Ebenen der Seite (Albedo der Maria 0,07 gegen 0,12–0,13 des Hochlands, das Verhältnis 0,55; ~31 % der Vorderseite —
    // Lucey et al. 2006, Rev. Mineral. Geochem. 60:83; Wieczorek et al. 2006 ebd. 60:221) aus dem Samen der Welt (`gesicht`, das Rauschen
    // je Saat versetzt), das Hochland trägt die Narben der Krater als Fleckung ±8 %; das Mittel der Albedo bleibt 1 — der Vollmond trägt
    // weiter `mondCd`. Bis stern-ring war die Scheibe flach weiß, ihr Rand ein Vieleck aus 16 Segmenten.
    // DER ERDSCHEIN (stern-ring): die Nacht-Seite trägt das Licht der Heimat — eine Lambert-Kugel der Albedo A und des Radius R im
    // Abstand d des Monds wirft E = ⅔·A·(R/d)²·Φ(α_H) der Sonne (Φ die Lambert-Phase, α_H = π − α des Monds: der junge Mond sieht die
    // volle Heimat); ihr Licht kommt aus der Richtung des Auges, Lommel–Seeliger trägt dort 1 — die Uniform `erdschein` (der Anteil an
    // der Sonne) schreibt `_updateCelestialBodies` aus dem Kosmos. Danjon maß das „aschgraue Licht“ der Sichel ~10⁻⁴ der hellen Seite.
    _mondPhase(stoff) {
        const T = THREE.TSL;
        const sonne = T.uniform(new THREE.Vector3(0, 1, 0));
        const erdschein = T.uniform(0);
        const gesicht = T.uniform(new THREE.Vector3(0, 0, 0));
        const n = T.normalWorldGeometry;
        const mitte = T.modelWorldMatrix.mul(T.vec4(0, 0, 0, 1)).xyz;
        const auge = T.cameraPosition.sub(mitte).normalize();
        const ex = T.normalize(T.cross(T.vec3(0, 1, 0), auge));
        const ey = T.cross(auge, ex);
        const f = T.vec3(T.dot(n, ex), T.dot(n, ey), T.dot(n, auge));
        const G = AnazhRealm.HIMMEL.mondGesicht;
        const feld = T.mx_noise_float(f.mul(G.lambda[0]).add(gesicht)).add(
            T.mx_noise_float(f.mul(G.lambda[1]).add(gesicht.yzx)).mul(0.5)
        );
        const mare = T.smoothstep(G.schwelle, G.schwelle + G.kante, feld);
        const narbe = T.mx_noise_float(f.mul(G.lambda[2]).add(gesicht.zxy)).mul(G.narbe);
        const albedo = T.mix(T.float(G.hoch), T.float(G.mare), mare).mul(narbe.add(1));
        const mu0 = T.max(T.dot(n, sonne), 0);
        const mu = T.max(T.dot(n, T.cameraPosition.sub(T.positionWorld).normalize()), 1e-4);
        // DAS AUGE AN DER SCHEIBE (CIE 1976 L*: die Helligkeit einer Fläche wächst mit der Kubikwurzel ihrer Leuchtdichte gegen das
        // Weiß, an das das Auge angepasst ist): wer den Mond ansieht, passt sich an die Scheibe an, ihr Weiß ist das Hochland unter
        // voller Sonne. Das Bild zeigt das Kleinere aus der Belichtung der Welt (L × k: am Tag der blasse Schleier) und der Helligkeit
        // im Maß des angepassten Auges (`auge.weiss` unter der Schulter der Tonkurve) — bis stern-ring trug die Belichtung der Nacht
        // die 2 500 cd/m² über die Schulter: Hochland und Mare standen gleich weiß, das Gesicht lebte nur im Erdschein.
        const anteil = mu0.mul(2).div(mu0.add(mu)).add(erdschein).mul(albedo);
        const L = T.materialColor.mul(anteil);
        const ton = T.materialColor.div(T.max(T.luminance(T.materialColor), 1e-6));
        const augeWert = ton.mul(T.pow(anteil.div(G.hoch).max(0), G.auge.exponent).mul(G.auge.weiss));
        stoff.colorNode = T.vec4(this._erscheinung(T.min(L.mul(this._vorBelichtung().k), augeWert)), 1);
        sonne.erdschein = erdschein;
        sonne.gesicht = gesicht;
        return sonne;
    }

    // DER ERDSCHEIN UND DAS GESICHT JETZT (stern-ring, `_mondPhase`): der Anteil des Lichts der Heimat an dem der Sonne aus dem Kosmos
    // der Saat — Albedo und Radius der Heimat (ihr Planet im System), der Abstand des Monds an diesem Tag (`zeit.mond.abstandKm`), der
    // Phasenwinkel des Monds aus Sonne und Mond am Himmel (cos α = −Sonne·Mond, die Sonne fern); der Versatz des Gesichts je Saat.
    _mondErdschein(u, sonne, mondOrt) {
        const k = this._kosmosJetzt();
        const SY = k.K.heim.system;
        const H = SY.planeten[SY.heim];
        const mondBahn = k.zeit.mond;
        if (!H || !mondBahn) throw new Error("der Erdschein: das System der Saat trägt keine Heimat mit Mond");
        if (u.gesichtSaat !== k.saat) {
            const h = globalThis.__samenCore.samenHash(k.saat + ":mond-gesicht");
            u.gesicht.value.set((h % 997) / 9.97, ((h >>> 10) % 997) / 9.97, ((h >>> 20) % 997) / 9.97);
            u.gesichtSaat = k.saat;
        }
        const m = this._mondErdscheinV || (this._mondErdscheinV = new THREE.Vector3());
        m.copy(mondOrt).normalize();
        const aM = Math.acos(Math.max(-1, Math.min(1, -sonne.dot(m))));
        const aH = Math.PI - aM;
        const phi = (Math.sin(aH) + (Math.PI - aH) * Math.cos(aH)) / Math.PI;
        const rd = (H.radius * __weltLicht.KOSMOS_ERDRADIUS_KM) / mondBahn.abstandKm;
        u.erdschein.value = (2 / 3) * H.albedo * rd * rd * phi;
    }

    // DIE BAHN DER SONNE JETZT (sonnenbahn, Meeus Kap. 13): die Breite der Welt auf ihrem Planeten — die Heimat am Anker
    // (`_planetAnker`, im Planet-Faden gerechnet), eine Reise-Welt am Ort ihres Teils (`ort.teil.breite`, Grad) —, der Körper des
    // Planeten (Schiefe und Drehsinn, mit dem Anker) und die Saison-Phase der Welt (`seasonPhase`) → `__weltLicht.sonnenBahn`.
    // Ein reiner Leser: bis der Anker antwortet (`_sonnenAnkerFragen`), steht die Sonne am Ort der Bühne (`BUEHNE_BAHN`).
    // Bis sonnenbahn kannte die Bahn weder Breite noch Saison: 46,13° gegen die Ephemeride (erleben.spieler.zeit#1, c1236fa8).
    // DER MOND reist auf derselben Bahn (Karte 2 planet.kosmos.systeme#1): seine Lage gegen die Sonne aus der Zeit des Kosmos, die
    // auch die Planeten des Felds stellt (`_kosmosJetzt`, in Stufen von `HIMMEL.kosmosSchrittTage`).
    // DER WIRT EINER BÜHNE STEHT UNTER DEM HIMMEL IHRER WELT (studio12): ihre Bahn (`_bahnDerBuehne`, welt-licht `buehne` `bahn`,
    // geschrieben von `_buehneKette`) — bis hier lasen die Zeitpläne der Bühne (Fenster, Laternen: `_zeitplanJetzt`) die Bahn des
    // Orts der Bühne: in der Dämmerung der Welt (06:57, Fenster warm) stand ihr Glas dunkel (Nacht der Bühne 0,63, des Wirts 0).
    _sonnenBahn() {
        if (this._bahnDerBuehne) return this._bahnDerBuehne;
        // die Schau einer Fahrt hält die BAHN ihres Anfangs (A194): zur selben Stunde stand die Sonne im Lauf der Jahre sonst mal
        // 3°, mal 30° hoch, und die Blende schwankte dreifach; Schnee und Laub lesen die Saison weiter aus der Uhr
        const F = this._fahrt;
        if (F && F.schau != null && F.bahn) return F.bahn;
        const A = this._sonnenAnker;
        if (!A) return __weltLicht.BUEHNE_BAHN;
        const p = typeof this.state.seasonPhase === "number" ? this.state.seasonPhase : 0.375;
        return __weltLicht.sonnenBahn(A.breite, p, A.koerper, this._kosmosJetzt().zeit.mond);
    }

    // DER ANKER DER SONNE (sonnenbahn): der EINE Schreiber von `_sonnenAnker` — fragt den Planet-Faden (`_planetAnker`) EINMAL je
    // WELT nach dem Ort der Welt auf ihrem Planeten (die Heimat am Anker, eine Reise-Welt am Ort ihres Teils, `ort.teil.breite` in
    // Grad) und nach dem Körper (Schiefe, Drehsinn); mit der Antwort springt der Himmel EINMAL (`_himmelSprung`). Anker und Frage
    // fallen mit der Welt (`WELT_GRENZE.gedaechtnis`), der Merker des Ankers je Samen nicht (`_planetAnkerJe`, am Wirt): das zweite
    // Boot derselben Welt liest ihn, der Faden rechnet nichts neu; eine Antwort, die nach dem Wechsel kommt, gehört der alten Welt und schreibt
    // nichts (die Frage ist nicht mehr die der Welt) — bis sonnenbahn 2 hing die Frage an der Seite, und eine Reise-Welt trug die
    // Mittagshöhe der Heimat (Kopf 1, voll 13/18). Rufer: die
    // Belichtung, solange die Ankunft auf ihr Licht wartet (`_belichtungSteht`, Term „licht“) — nie ein Leser der Sonne: im Versuch
    // eines stummen Fangs schickte der Leser dem Faden einen Auftrag (die Stoff-Wand, `_workshopRenderRecipeStats` → `_sonnenRichtung`).
    // Antwortet der Faden nicht, bricht die Frage EINMAL beim Namen, der Term „licht“ bleibt offen und der Deckel der Ankunft nennt ihn.
    _sonnenAnkerFragen() {
        if (this._sonnenAnkerFrage) return;
        const frage = (this._sonnenAnkerFrage = { teil: this._gelaende().ort.teil });
        // DIE SONNE DER ZEIT (karte2 planet.kosmos.sterne#1): mit dem Anker fragt die Welt den Stern zu IHRER Zeit (die Heimat heute,
        // eine Reise-Welt zur Zeit ihres Teils, `ort.teil.zeitMa`) — planet-core `sternEpoche`, dieselbe Funktion, aus der das Klima
        // den Fluss liest. Bis hier trug jede Welt die Sonne von heute: die Reise in die Zeit erbte den Himmel der Heimat.
        const zeitMa = frage.teil ? frage.teil.zeitMa : 0;
        const sonne = this._fadenQuelle().then(() =>
            this._planetAuftrag({ type: "planet-sonne", samen: this._planetSamen(), zeitMa }, "Sonne")
        );
        Promise.all([this._planetAnker("Sonne"), sonne]).then(
            ([a, s]) => {
                if (this._sonnenAnkerFrage !== frage) return;
                const t = frage.teil;
                this._sonnenAnker = {
                    breite: t ? (t.breite * Math.PI) / 180 : a.breite,
                    koerper: { neigungRad: a.neigungRad, drehsinn: a.drehsinn, radiusKm: a.radiusKm },
                    sonne: { L: s.L, R: s.R, T: s.T, alterMa: s.alterMa, zeitMa },
                };
                this._himmelSprung = true;
                // DER LAUF DER SONNE GEGEN MEEUS (Karte 2 planet.kosmos.himmelsmechanik#2, `__weltLicht.sonnenLaufProbe`): mit dem Körper
                // dieser Welt (seine Schiefe) die Höhe der Sonne — die Länge des Schattens ist ihr Kotangens — aus DERSELBEN Bahn, die
                // Licht und Schatten lesen, an 3 Breiten × 4 Daten gegen Meeus; dazu Deklination und Zeitgleichung über das Jahr und
                // der Polartag bei 80° N im Juni (9 ms, EINMAL je Anker)
                const P = __weltLicht.sonnenLaufProbe(a.neigungRad);
                this._sprosse(
                    "planet.kosmos.himmelsmechanik",
                    2,
                    [{ wort: "schattenlaenge_breiten_daten_meeus_abw_grad", wert: P.hoeheAbwGrad, richtung: "≤", soll: 0.5, einheit: "°" }], // prettier-ignore
                    "",
                    { deklAbwGrad: P.deklAbwGrad, zeitAbwMin: P.zeitAbwMin, polartagMinHoeheGrad: P.polartagMinHoeheGrad, schiefeGrad: (a.neigungRad * 180) / Math.PI }, // prettier-ignore
                    "welt"
                );
            },
            (e) =>
                this._sonnenAnkerFrage === frage &&
                this._bruchMelden("SONNE: der Anker des Planeten antwortet nicht — " + String((e && e.message) || e), e)
        );
    }

    // Die Richtung ZUR Sonne jetzt (Einheitsvektor; y ≤ 0 unter dem Horizont) — dieselbe Quelle wie Licht und Skybox.
    _sonnenRichtung() {
        const t = this._schauUhr();
        return this._dayNightSunDirection(this._sonnenWinkel(t));
    }

    // Die Richtung ZUM Mond jetzt (Einheitsvektor; y ≤ 0 unter dem Horizont) — dieselbe Quelle wie sein Licht und sein Körper.
    _mondRichtung() {
        const t = this._schauUhr();
        return this._dayNightMoonDirection(this._sonnenWinkel(t));
    }

    // Reine Godray-Stärke aus Sonnenhöhe × Wetter-Klarheit (`weatherSun`, auf [0..1] remappt): über dem Horizont blenden sie
    // im Maß der EINEN Tag-Achse auf (1 − `nacht`, geglättet: 0 bei −6°, voll am Horizont) — keine eigene Schwelle.
    // Der Screen-Sichtbarkeits-Gate (Sonne im Bild) sitzt separat in `_loopRender`.
    _godrayFrameGate(sunDirY, weatherSun) {
        const sm = (a, b, x) => {
            const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
            return k * k * (3 - 2 * k);
        };
        const horizon = sm(0, 1, 1 - this._tagAchse(sunDirY).nacht);
        const clarity = sm(0.5, 0.95, Number.isFinite(weatherSun) ? weatherSun : 1); // Sturm→0, sunny→1
        return horizon * clarity;
    }

    // ═══ DIE EINE ATMOSPHÄRE (D3, Hillaire EGSR 2020, CGF 39(4)) ═══
    // Sonne, Himmel, Umgebung und Luft lesen EIN Medium aus EINEM Gesetz (foundry-core `ATMO_GESETZ`, seine Rechnung
    // `ATMO_RECHNUNG` — dieselbe ruft das Labor phytogenesis): Rayleigh-Tiefe je Kanal, die EINE Luft (`LUFT` liest ihre Anker
    // dort; das Aerosol = `_luftBeta` des Wetters abzüglich ihres Rayleigh-Anteils), Mie-Phase g · Einfach-Albedo · Ozon-Zelt ·
    // Radien, der Boden die gemessene Welt-Albedo (`ATMO_BODEN`). Einheiten des Mediums: km und 1/km (Hillaire), Höhen über
    // dem Bezug der Luft (`waterLevel`). Bis D3 standen vier getunte Näherungen nebeneinander (die Luftmassen-Sonne, die
    // Nebel-Kuppel, die Horizont-Farbe der Luft, die CPU-gemalte Umgebung 128×64) — das Verhältnis Sonne : Himmel war gesetzt
    // (4,2), nicht gerechnet (gerechnet 5,1; `diag-atmo-hillaire`).
    // DER HIMMEL DER WELT (ultiversum.K1): das Medium des Kerns mit der Rayleigh-Tiefe aus dem Gesetz DIESER Welt (`_weltGesetz`,
    // `himmel.rayleighTiefe`) — die Erde trägt die des Kerns, die Ferne einen Himmel aus rotem Staub. Gemerkt je Kern und Gesetz.
    // Das Ozon trägt das Gesetz des Planeten (welt-licht `luftGesetz`, himmel1 9.12.: σ(λ) über die Antwort der Kanäle) — gemerkt
    // auch je Licht-Buch (`W`): ein Tausch von welt-licht rechnet das Gesetz im nächsten Bild neu.
    _atmoGesetz() {
        const K = AnazhRealm.Gesetz("terrain:ATMO_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:ATMO_GESETZ");
        const H = AnazhRealm._weltGesetz(this.state.worldMeta).himmel;
        const W = __weltLicht;
        const m = this._atmoWeltJeSicht;
        // DER BODEN DER LUFT IST DER EINE RADIUS DES PLANETEN (horizont1 9.12.): erdeM aus dem Körper der Welt (`_sonnenAnker`), der Rand
        // um die Dicke der Luft des Kerns darüber — bis der Anker antwortet, der Boden des Kerns (die Ankunft wartet auf ihn, Term „licht“)
        const R = this._sonnenAnker ? this._sonnenAnker.koerper.radiusKm : null;
        // DIE KLARE SICHT IST DIE DER LUFTMASSE am Spieler (C3, `_sichtDerLuftmasse`): je Stufe EIN Gesetz, gemerkt — die truebe
        // Luft traegt byte-genau das Gesetz des Kerns, die frische polare die weite Sicht, aus der die Kimm aus der Hoehe steht
        const V = this._sichtDerLuftmasse(K);
        if (!(m && m.K === K && m.H === H && m.W === W && m.R === R))
            this._atmoWeltJeSicht = { K, H, W, R, je: new Map() };
        const je = this._atmoWeltJeSicht.je;
        if (je.has(V)) return je.get(V);
        const boden = R > 0 ? { erdeM: R * 1000, randM: R * 1000 + (K.randM - K.erdeM) } : {};
        const luft = V === K.luft.sichtKlarM ? {} : { luft: Object.freeze({ ...K.luft, sichtKlarM: V }) };
        const G = W.luftGesetz(
            Object.freeze({ ...K, rayleighTiefe: Object.freeze(H.rayleighTiefe.slice()), ...boden, ...luft })
        );
        je.set(V, G);
        return G;
    }

    // DIE SICHT DER LUFTMASSE am Spieler (m; foundry-core `sichtDerLuftmasse` über die Lage und den Block der Front, phyto-core
    // `wetterAt` — derselbe Ort und dieselbe Uhr des Zugs, aus denen `_wetterZugZiehen` das Wort zieht). Gemerkt je Gesetz, Zug und
    // Zelle des Spielers (der Schlüssel trägt jede Eingabe). Der Nerv `sichtHaelt` prüft den gesetzten Wert, O(1), still bis zum Bruch.
    _sichtDerLuftmasse(K) {
        // die Schau einer Fahrt steht in EINER Luftmasse (A194), der frischen polaren: mit der Uhr der Fahrt wechselte die Sicht
        // zwischen 20 und 148 km, und das Auge sprang mit dem Dunst zwischen 2 610 und 8 060 cd/m²
        const F = this._fahrt;
        if (F && F.schau != null) return K.luft.luftmasse.sichtPolarM;
        const st = this.state;
        const pm = st.playerMesh;
        const Z = AnazhRealm.WETTER_ZUG_SEK;
        const zug = Math.floor((st.spielZeit || 0) / Z);
        const zx = pm ? Math.round(pm.position.x / 256) : 0;
        const zz = pm ? Math.round(pm.position.z / 256) : 0;
        const m = this._sichtLuftmasse;
        if (m && m.K === K && m.zug === zug && m.zx === zx && m.zz === zz) return m.V;
        const t = zug * Z;
        const w = globalThis.__phytoCore.wetterAt(
            AnazhRealm._saatVon(st.worldMeta || {}),
            zx * 256,
            zz * 256,
            t,
            this._gelaende().ort.wetter,
            this._kalenderZeit(t) / this._kalender().jahrK
        );
        const A = this._atmoRechnung();
        const V = A.sichtDerLuftmasse(K, w.lage, w.block);
        if (!A.sichtHaelt(K, V))
            this._bruchMelden(
                `SICHT DER LUFTMASSE reisst: ${m ? Math.round(m.V) : "-"} -> ${Math.round(V)} m bei Lage ${w.lage.toFixed(3)}, Block ${w.block.toFixed(2)} — Band ${K.luft.sichtKlarM}..${K.luft.luftmasse.sichtPolarM} m unter der Rayleigh-Grenze (Koschmieder 1924) · Täter foundry-core.js sichtDerLuftmasse (platz5)`
            );
        this._sichtLuftmasse = { K, zug, zx, zz, V };
        return V;
    }

    _atmoRechnung() {
        return (
            AnazhRealm.Gesetz("terrain:ATMO_RECHNUNG", null) || AnazhRealm._kernPflichtBruch("terrain:ATMO_RECHNUNG")
        );
    }

    _atmoMedium(betaLuft) {
        return this._atmoRechnung().medium(this._atmoGesetz(), betaLuft, AnazhRealm.ATMO_BODEN);
    }

    // DIE SONNE aus dem Medium: e = sin(Höhe) der Sonne, der Durchlass vom beleuchteten Ort (`_atmoOrtKm`) zur Sonne
    // (`ATMO_RECHNUNG.sonne`, dieselbe Rechnung, die die Transmittance-Tafel je Texel trägt). `col` = sein Farbton (unter dem
    // Horizont zum Mond-Hue, Purkinje), `lum` = sein hellster Kanal — `col`·`lum` IST der Durchlass; das Richtlicht trägt
    // E0 · Durchlass (E0 = die Sonne über der Atmosphäre, `_atmoE0`), dieselbe E0, mit der die Tafeln den Himmel rechnen:
    // das Verhältnis Sonne : Himmel ist Physik.
    _atmoSonne(e) {
        const T = this._atmoT || (this._atmoT = [0, 0, 0]);
        const N = AnazhRealm.ATMO_LUT.schritte.durchlass;
        return this._atmoRechnung().sonne(this._atmoGesetz(), this._atmoMediumJetzt(), this._atmoOrtKm(), e, N, T);
    }

    // DER WEG ZUR SONNE JE ART DER LUFT (die Sonne in der Höhe jeder Probe der Luft, `_luftEnsure` `tauSonne`): die optische Tiefe
    // am Boden (1 m) für Rayleigh und Mie getrennt, als Leuchtdichte — dieselbe Rechnung wie die Transmittance-Tafel
    // (`ATMO_RECHNUNG.durchlass`, das Medium jetzt), je Art ihr Medium allein (das Ozon trägt jede Höhe der Luft gleich, es
    // kürzt sich im Verhältnis zum Auge). Unter dem Horizont 0 (die einfache Streuung der Sonne ruht dort). Neu, wenn Sonne
    // oder Medium wechseln (Kosten an Änderung).
    _luftSonneTakt(U) {
        const A = this.state.atmoLut;
        const e = A && A.U ? A.U.sonne.value.y : -1;
        const M = this._atmoMediumJetzt();
        const m = this._luftSonneMerk;
        if (m && m.e === e && m.M === M) return;
        this._luftSonneMerk = { e, M };
        const R = this._atmoRechnung();
        const N = AnazhRealm.ATMO_LUT.schritte.durchlass;
        const T = [0, 0, 0];
        const leer = [0, 0, 0];
        const tau = (Mk) => {
            R.durchlass(Mk, 0.001, e, N, T);
            const y = 0.2126 * T[0] + 0.7152 * T[1] + 0.0722 * T[2];
            return y > 1e-12 ? -Math.log(y) : 28;
        };
        U.sonneR.value = e > 0 ? tau(Object.assign({}, M, { mieExt: leer, ozon: leer })) : 0;
        U.sonneM.value = e > 0 ? tau(Object.assign({}, M, { betaR: leer, ozon: leer })) : 0;
    }

    // Das Medium des Wetters jetzt, in STUFEN der Extinktion um die klare Luft (`ATMO_LUT.mediumStufe`, logarithmisch; die
    // klare Luft selbst ist exakt eine Stufe): ein Wetter-Übergang zeichnet die Tafeln je Stufe neu, nie je Anwendung — bis
    // zur Nachbesserung zeichnete jedes Anwenden eines Übergangs Durchlass, Ψ_ms und Himmels-Sicht neu. Sonne und Tafeln
    // lesen dasselbe gestufte Medium.
    _atmoMediumJetzt() {
        const G = this._atmoGesetz();
        const klar = this._atmoRechnung().betaKlar(G);
        const k = AnazhRealm.ATMO_LUT.mediumStufe;
        const b = klar * Math.exp(Math.round(Math.log(this._luftBeta() / klar) / k) * k);
        if (this._atmoM && this._atmoMBeta === b && this._atmoMG === G) return this._atmoM;
        this._atmoMBeta = b;
        this._atmoMG = G; // das Gesetz der Welt gehört zum Schlüssel: ein Welt-Wechsel rechnet das Medium neu
        return (this._atmoM = this._atmoMedium(b));
    }

    // DIE HÖHE DES BELEUCHTETEN ORTS über dem Bezug der Luft (km, ≥ 1 m): der Spieler, auf dessen Boden die Welt um das Auge
    // liegt — dort gilt der Durchlass des Richtlichts (Sonne und Mond), nie an der Kamera; ohne Spieler das Auge. Bis ferne.K4 trug
    // das Richtlicht den Durchlass der Kamera: mit dem Auge 1 585 m über dem Dorf fiel die Sonne bei 5° auf den Hang 3,8× so
    // stark wie mit dem Auge am Boden (je N·L 0,0354 gegen 0,0093), die Station maß je nach Reihenfolge des Rufs das eine oder
    // das andere. Die Himmels-Sicht (die Kuppel, die Luft vor dem Auge) bleibt am Auge (`_atmoAugeKm`).
    _atmoOrtKm() {
        const st = this.state;
        const pm = st.playerMesh;
        if (!pm) return this._atmoAugeKm();
        const wl = Number.isFinite(st.waterLevel) ? st.waterLevel : 0;
        return Math.max(0.001, (pm.position.y - wl) / 1000);
    }

    // Die Höhe des Auges über dem Bezug der Luft (km, ≥ 1 m): die Kamera, ohne sie der Bezug.
    _atmoAugeKm() {
        const st = this.state;
        const wl = Number.isFinite(st.waterLevel) ? st.waterLevel : 0;
        const y = st.camera ? st.camera.position.y : wl;
        return Math.max(0.001, (y - wl) / 1000);
    }

    // E0 — DIE SONNE ÜBER DER ATMOSPHÄRE in Welt-Einheiten: das Schlüssellicht (KEY_BASE, r128 → r184 über LEGACY_LICHT)
    // × die Tages-Intensität des Tints (Wetter, Aura). Das Richtlicht trägt E0 · Durchlass, die Tafeln den Himmel in E0.
    // DIE SONNE DER ZEIT trägt ihr Licht (karte2 planet.kosmos.sterne#1): E0 × L der Epoche der Welt (`_sonnenAnker.sonne`, planet-core
    // `sternEpoche`). Bis der Anker antwortet, steht die Sonne der Bühne (heute, L 1) — die Ankunft wartet auf ihn (Term „licht“).
    _atmoE0(tint) {
        const A = this._sonnenAnker;
        return __weltLicht.e0(tint ? tint.lightIntensity : 1) * (A ? A.sonne.L : 1);
    }

    // DAS STERNEN-LICHT (D3-2) jetzt: die Zenit-Leuchtdichte des Nachthimmels (welt-licht.js `STERNENLICHT`: der Ton des Gesetzes
    // im Maß der REF, 1/793 des Vollmonds — bis w28-nacht-bilanz die Zahl `ATMO_GESETZ.nacht.himmel` selbst, das 510-Fache) im
    // Maß der Nacht (1 − Dämmerung der EINEN Tag-Achse, `_tagAchse`: wie die Sterne erscheinen, erscheint ihr Licht). Bis D3-2 trug der Himmel der EINEN Atmosphäre nachts nur die Streuung des Mondes
    // (Zenit 0,009): der Himmel der Nacht war schwarz, Wiese Mitternacht Luma 4,9 (vor D3 31,7), Dämmerung 0,78 4,2 (38,1).
    // DIE LICHTGLOCKE (nacht-gasse-licht) — der Nacht-Sockel des Orts, ein eigener Term NEBEN dem Sternen-Licht in derselben
    // Leuchtdichte der Nacht: die Leuchten der Wahl (`_leuchtPool.alle` — dieselben Quellen und dieselbe Stärke wie Karte und
    // Messer, `_leuchtStaerke` mit Schaltplan, ohne Flackern), je Quelle ihr waagrechter Abstand zum Auge der Wahl, die Glocke aus
    // der EINEN Luft (welt-licht `lichtGlocke`) in der Farbe ihrer Leuchten (ihr Mittel nach Stärke). Das Fenster (eine Quelle mit
    // Normale: sein Licht geht waagrecht hinaus), das Licht des Auges und der Stahl an der Hand zählen nicht. Die Glocke steht in
    // Stufen (`GLOCKE.stufe` EV, `_atmoGlocke.stufe`): die Himmels-Sicht zeichnet nur, wenn sie eine Stufe wandert — ihr Schlüssel
    // trägt sie (`_atmoTakt`). Bis hier trug die Nacht über dem Dorf das Sternen-Licht allein (1,6·10⁻⁴ cd/m²).
    _atmoSternenLicht(e) {
        const N = __weltLicht.STERNENLICHT;
        const w = __weltLicht.nachtHimmel(this._tagAchse(e));
        const o = this._atmoNacht || (this._atmoNacht = [0, 0, 0]);
        o[0] = N.r * w;
        o[1] = N.g * w;
        o[2] = N.b * w;
        const A = this._atmoGlockeJetzt();
        o[0] += A.rgb[0];
        o[1] += A.rgb[1];
        o[2] += A.rgb[2];
        return o;
    }
    // DIE GLOCKE DER LEUCHTEN DES WIRTS (rgb in Welt-Einheiten, `stufe` in `GLOCKE.stufe` EV): EIN Rechner für die Welt (ihr Himmel,
    // `_atmoSternenLicht`) UND die Bühne der Hülle (`_buehneKette` → welt-licht `B.glockeSetzen`) — bis hier rechnete nur die Welt
    // die Glocke, die Bühne trug das Sternen-Licht allein (`_atmoGlocke` null): das Studio zeigte nie die Nacht der Welt
    _atmoGlockeJetzt() {
        const pool = this._leuchtPool;
        const A = this._atmoGlocke || (this._atmoGlocke = { alle: null, kern: null, stufe: -Infinity, rgb: [0, 0, 0] });
        // DER POOL GEHÖRT DEM AUGE DIESES BILDS (platz3 9.12.): die Glocke ist eine Funktion des Orts und der Stunde, gerechnet aus den
        // Leuchten um das Auge (`_leuchtWahl`). Die Wahl lief erst im Bild (`_loopRender` → `_leuchtTakt`), die Blende davor im Takt
        // (`tickDayNight`): nach jedem Sprung des Auges (Reise, Bild einer Sonde, die Bühne des Studios im Wirt) trug das erste Bild die
        // Glocke des Orts davor — die Nacht-Blende der Radeon sprang so bei gehender Uhr 2,04 EV (3,587 h, „es sprang glocke 0 → 7,0e-10“,
        // der Nerv `_blendeNerv`). Steht das Auge `LICHT_POOL.wahlM` weit vom Ort der Wahl, wählt es jetzt (dieselbe
        // Wahl, die der Takt dieses Bilds sonst danach führe — kein Ruf mehr, nur früher)
        const cam = this.state.camera;
        if (pool && cam) {
            const cp = this._lodAuge() || cam.position;
            if (Math.hypot(cp.x - pool.x, cp.y - pool.y, cp.z - pool.z) >= AnazhRealm.LICHT_POOL.wahlM)
                this._leuchtWahl(pool, cam);
        }
        // der Schlüssel trägt das GESETZ mit (`kern` = welt-licht `lichtGlocke`): ein heißer Tausch von welt-licht rechnet die Glocke im
        // nächsten Bild aus dem neuen Kern (studio-bruecke `WURZEL_FAEDEN` jeBild) — bis hier hielt der Satz die Glocke des alten
        // Kerns, bis die Leuchten wechselten, und welt-licht tauschte nicht heiß („GLOCKE ← _atmoGlockeJetzt greift r._atmoGlocke“)
        if (pool && (pool.alle !== A.alle || A.kern !== __weltLicht.lichtGlocke)) {
            const c = this._atmoGlockeC || (this._atmoGlockeC = new THREE.Color());
            const [q0, rgb, GL] = [[], [0, 0, 0], __weltLicht.GLOCKE];
            let summe = 0;
            this._zeitplanFest(() => {
                for (const q of pool.alle) {
                    if (q.quelle === "auge" || q.quelle === "stahl" || q.normale || q.L.ersatz) continue;
                    const I = this._leuchtStaerke(q, 0, true) * __weltLicht.EINHEIT_LX;
                    if (!(I > 0)) continue;
                    q0.push([I, Math.hypot(q.x - pool.x, q.z - pool.z)]);
                    this._lichtLinear(q.L, c);
                    rgb[0] += I * c.r;
                    rgb[1] += I * c.g;
                    rgb[2] += I * c.b;
                    summe += I;
                }
            });
            // je Kanal, was die Luft vom Ton der Leuchten streut (himmel1 9.12.: Rayleigh blau 2,3 × grün) — die Stufe hält Grün (550 nm)
            const J = __weltLicht.lichtGlocke(q0).map((x) => x / __weltLicht.EINHEIT_LX);
            const L = J[1];
            A.alle = pool.alle;
            A.kern = __weltLicht.lichtGlocke;
            A.stufe = L > 0 ? Math.round(Math.log2(L) / GL.stufe) : -Infinity;
            const Lq = L > 0 ? 2 ** (A.stufe * GL.stufe) : 0;
            for (let k = 0; k < 3; k++) A.rgb[k] = summe > 0 ? (Lq * (J[k] / L) * rgb[k]) / summe : 0;
        }
        return A;
    }

    // DIE TAFELN (EINMAL je Szene): Fragment-Pässe in RenderTargets — EIN Pfad für WebGPU und WebGL (Compute hätte unter
    // WebGL keinen Himmel). Transmittance 256×64 (Bruneton-Parametrisierung) und Mehrfachstreuung Ψ_ms 32×32 (Hillaire Gl.
    // 5–9) je Medium, die Himmels-Sicht 192×108 (Azimut absolut, Breite quadratisch um den Horizont) je Stufe der Sonne,
    // die Umgebung 128×64 (Equirekt, die Vorlage von PMREM) im groben Takt der Umgebung. Die Leser: die Kuppel und die Luft
    // (`himmelFarbe`), der Spiegel des Wassers (`_himmelSicht`), die Umgebung (`_himmelUmgebungTex`: PMREM, der Film des Tors). Die Uniforms leben in der renderGroup
    // (`_uniformHeimatTeilen`): Kuppel und Luft sind Stoffe der Szene.
    _atmoLutBau() {
        const st = this.state;
        if (st.atmoLut) return st.atmoLut;
        // DIE TAFELN SIND EIN BAUSTEIN DER ENGINE (w12-studio-buehne, welt-licht.js `atmoTafeln`): die Welt und die Bühne der
        // Studios bauen denselben Graphen — hier mit dem Himmel DIESER Welt, dem Medium jetzt und der renderGroup
        st.atmoLut = __weltLicht.atmoTafeln({
            G: this._atmoGesetz(),
            M: this._atmoMediumJetzt(),
            teilen: (u) => this._uniformHeimatTeilen(u),
        });
        return st.atmoLut;
    }

    // DIE RICHTUNG DER EQUIREKT-LAGE (die Umkehr von r184 `equirectUV`): uv → Einheits-Richtung, φ = (u − ½)·2π, Höhe = (v − ½)·π
    // — so malt die Umgebung (`passUmgebung`), so tastet die Himmels-Sonde des Lichts der Welt ab (`_weltLichtHimmel`).
    _umgebungRichtung(q) {
        return __weltLicht.umgebungRichtung(q);
    }

    // EIN Pass in sein Ziel (der Zustand des Renderers bleibt, wie er war — dieselbe Hülle wie die zeitliche Auflösung); `leeren`
    // setzt das Ziel vorher auf 0 (die Horizont-Karte sammelt per Max-Blende). Gezeichnet wird über die EINE Bühne
    // (`_buehneRender`, gate:v1-pfad W2): ein Bruch des Passes meldet sich laut beim Namen.
    _atmoZeichne(quad, rt, leeren = false) {
        const r = this.state.renderer;
        const ziel = r.getRenderTarget();
        const mrt = typeof r.getMRT === "function" ? r.getMRT() : null;
        const rof = typeof r.getRenderObjectFunction === "function" ? r.getRenderObjectFunction() : null;
        const auto = r.autoClear;
        if (mrt) r.setMRT(null);
        if (rof) r.setRenderObjectFunction(null);
        r.autoClear = false;
        r.setRenderTarget(rt);
        if (leeren) {
            const farbe = r.getClearColor(this._atmoLeerFarbe || (this._atmoLeerFarbe = new THREE.Color()));
            const alpha = r.getClearAlpha();
            r.setClearColor(0x000000, 0);
            r.clear(true, false, false);
            r.setClearColor(farbe, alpha);
        }
        // false: seine Pipeline steht unter dem Ladeschirm noch im Vorbau (PSO-Vorbau, `_einmalRender`)
        const ganz = this._einmalRender(quad, () => this._buehneRender(r, quad, quad.userData.kamera, "Atmosphäre"));
        r.setRenderTarget(ziel);
        if (mrt) r.setMRT(mrt);
        if (rof) r.setRenderObjectFunction(rof);
        r.autoClear = auto;
        return ganz;
    }

    // DER TAKT DER ATMOSPHÄRE (je Anwendung von Tag und Nacht): das Medium folgt dem Wetter in seinen Stufen (Transmittance und
    // Ψ_ms neu je Stufe, `_atmoMediumJetzt`), die Himmels-Sicht der Stufe der Sonne (`_sonnenWinkel`, mit ihr der Mond), der
    // Höhe des Auges (10 m) und dem Medium — Kosten an Änderung (Gebot 7). Das Licht jetzt (E0) und der Mond in Einheiten von
    // E0 sind Uniforms der Leser: ihr stetiger Gang über den Tag zeichnet keine Tafel (bis zur Nachbesserung trug der Schlüssel
    // E0 auf 4 Stellen — am Abend 60 von 60 Frames eine neue Himmels-Sicht). Der Null-Renderer zeichnet nichts.
    _atmoTakt(sunDir, moonDir, tint, sprung = false) {
        const st = this.state;
        const A = this._atmoLutBau();
        const U = A.U;
        // DER HIMMEL EINER ANDEREN WELT (ultiversum.K1): die Tafeln reisen mit der Seite (`WELT_GRENZE.seite`), das Gesetz des
        // Himmels nicht — trägt die Welt ein anderes (`_atmoGesetz`), fallen Anker, Belichtung und Medium der Tafel und werden
        // aus IHREM Gesetz neu gerechnet (sonst zeichnete die Ferne den Himmel der Erde, solange die Luft gleich blieb)
        const G = this._atmoGesetz();
        if (A.gesetz !== G) {
            A.gesetz = G;
            if (U.RG) U.RG.value = G.erdeM / 1000; // der Boden der Tafeln: der Radius des Planeten (welt-licht `atmoTafeln`, horizont1)
            A.anker = null;
            A.belichtung = null;
            A.mediumBeta = null; // die Uniforms des Mediums und die Tafeln (Durchlass, Ψ_ms, Himmels-Sicht) zeichnen neu
            A.tafelSchluessel = null; // die Bestrahlungs-Tafel derselben Luft unter dem anderen Gesetz
            A.tafelFlug = null; // ihr Flug trug die Bestrahlung des alten Himmels
        }
        // DER ANKER ZUERST (S7): bis die Tafel der klaren Luft am Boden einmal zurückkam (`anker`, der Himmel der Karte
        // unter der Zenit-Sonne), zeichnet der Takt sie — in jedem Wetter und jeder Höhe des Auges; danach das Medium jetzt.
        // Der Null-Renderer malt keinen Himmel (Lehre 16): dort trägt die Karte keinen.
        const anker = A.anker == null && !(st.renderer && st.renderer._isHeadlessNull);
        const klar = anker ? this._atmoRechnung().betaKlar(this._atmoGesetz()) : 0;
        const M = anker ? this._atmoMedium(klar) : this._atmoMediumJetzt();
        const mB = anker ? klar : this._atmoMBeta;
        if (A.mediumBeta !== mB) {
            // DER NERV „HIMMEL OHNE KETTE“ (welt-licht `ozonHaelt`, O(1) beim Setzen): das Ozon, das die Tafeln tragen, ist das des
            // Planeten und das Chappuis-Band liegt unter dem Rot-Kanal — ein Ton ohne Ursache in der Kette reißt hier beim Namen
            const riss = __weltLicht.ozonHaelt(M, G);
            if (riss) this._bruchMelden(`HIMMEL OHNE KETTE (welt-licht ozonHaelt, himmel1): ${riss}`);
            U.betaR.value.fromArray(M.betaR);
            U.HR.value = M.HR;
            U.HM.value = M.HM;
            U.mieExt.value.fromArray(M.mieExt);
            U.mieSca.value.fromArray(M.mieSca);
            U.g.value = M.g;
            U.ozon.value.fromArray(M.ozon);
            U.albedo.value.fromArray(M.albedo);
            A.mediumBeta = mB;
            A.tafelnFrisch = false;
        }
        const h = anker ? 0.001 : Math.max(0.001, Math.round(this._atmoAugeKm() * 100) / 100);
        U.hKm.value = h;
        // DER NERV „HORIZONT OHNE KRÜMMUNG“ (planet-core `horizontHaelt`, horizont1 9.12., O(1) je neuer Augenhöhe): die Senkung, die die
        // Tafeln tragen (ihr Boden-Radius `A.RG`), gegen die Tangente aus dem EINEN Radius des Planeten der Welt — über 0,1° reißt er
        const Rp = this._sonnenAnker && this._sonnenAnker.koerper.radiusKm;
        if (Rp && this._horizontNervH !== h) {
            this._horizontNervH = h;
            const riss = globalThis.__planetCore.horizontHaelt(U.RG.value, Rp, h);
            if (riss) this._bruchMelden(`HORIZONT OHNE KRÜMMUNG (planet-core horizontHaelt, horizont1): ${riss}`);
        }
        U.sonne.value.copy(sunDir).normalize();
        U.mond.value.copy(moonDir).normalize();
        const E0 = this._atmoE0(tint);
        // das Licht der Stunde MIT dem Wetter, wie es der Himmel dieses Bilds trägt — das Ereignis (studio-bruecke uE) liest es
        this._atmoE0Bild = E0;
        const Mo = AnazhRealm.MOONLIGHT;
        // der Mond in seiner Phase (`__weltLicht.mondPhasenLicht`, dasselbe Gesetz wie sein Richtlicht)
        const mi = Mo.intensity * (tint ? tint.lightMul : 1) * __weltLicht.mondPhasenLicht(sunDir, moonDir);
        // das Sternen-Licht hängt allein an der Höhe der Sonne (die Dämmerung) — der Schlüssel der Himmels-Sicht trägt es mit;
        // Sonne, Mond und Sterne in der Einheit der Tafeln (`__weltLicht.tafelLicht`: das Licht der Stunde)
        __weltLicht.tafelLicht(U, E0, [Mo.r * mi, Mo.g * mi, Mo.b * mi], this._atmoSternenLicht(sunDir.y));
        // die Höhe des Auges, das Medium und die Stufe der Lichtglocke des Orts (`_atmoSternenLicht`: die Nacht über den Leuchten)
        // zeichnen die Himmels-Sicht neu; Sonne und Mond, wenn sie um eine Stufe der Tafel weiterzogen (`_atmoSichtGilt`)
        const glocke = this._atmoGlocke ? this._atmoGlocke.stufe : -Infinity;
        const schluessel = `${h}:${A.mediumBeta}:${glocke}`;
        const rend = st.renderer;
        if (!rend || rend._isHeadlessNull || !st.rendererReady) return A;
        // DIE LEINE FRAGT DIE TAFELN (wie das Bild, die Karte und die Umgebung, `_gpuLeineStraff`): an gespannter Leine zeichnet
        // der Takt kein Bild, und seine Tafeln und die Horizont-Karte warten mit ihm — ihre Schlüssel bleiben alt, der nächste
        // freie Takt zeichnet sie vor seinem Bild; nur der Anker, der Sprung der Uhr und der ERSTE Bedarf der Umgebung (noch keine
        // gezeichnet: ohne frische Tafeln entstünde sie nie) gehen vorbei. Bis zur Nachbesserung zeichneten sie neben der Leine:
        // im Zeitraffer der Szene (affekt.K2#1, swiftshader, Mess-Wiese) hing der dritte Lauf nach der Umgebung noch 300 s in einem
        // Block von 1 500 Takten an `_atmoZeichne`. Sie binden sich NIE selbst an: ein freier Takt zeichnet sein Bild, und dessen
        // Bindung (`_gpuLeineAnlegen`, onSubmittedWorkDone) deckt jede vorher abgeschickte Arbeit — die Leine zählt Takte, nie
        // Pässe. Banden sie sich selbst an (w4-affekt 7105403d), nahmen Tafeln und Umgebung im freien Takt beide Plätze der Leine,
        // ehe der Karten-Takt fragte: die Karte begann nie (gate:kamera-leib, swiftshader, Mess-Wiese: 15 Karten und 494 Bauten
        // standen nach 600 s offen, das Weltbild nie; main 0 nach 215 s).
        if (!anker && !sprung && st._skyEnvLast && this._gpuLeineStraff()) return A;
        // DER SPRUNG BLEIBT, BIS DIE SICHT STEHT (himmel1 9.12., DENKWEISE Satz 8): zeichnet eine Tafel im Sprung nicht (die Pipeline im
        // Vorbau), trägt der nächste Takt den Sprung weiter — an der Leine und der Drossel der Umgebung vorbei. Bis hier fiel der Sprung
        // mit dem ersten Versuch, und die Leine hielt danach die Sicht der alten Stunde über Takte (eine Kachel trug das Licht von vorher)
        const offen = () => {
            if (sprung) ((this._himmelSprung = true), this._abdruckNerv(A));
            return A;
        };
        // eine Tafel, deren Pipeline noch im Vorbau steht (`_atmoZeichne` false), zeichnet der nächste Takt ganz neu
        if (!A.tafelnFrisch) {
            const durchlass = this._atmoZeichne(A.qT, A.rtT);
            if (!this._atmoZeichne(A.qMS, A.rtMS) || !durchlass) return offen();
            A.tafelnFrisch = true;
            // was aus Durchlass und Ψ_ms rechnet, zeichnet mit (w28-tafel-ganz): die Himmels-Sicht, die Bestrahlung (und mit ihr
            // die Belichtung) und über die Version der Himmels-Sicht die Umgebung (`_ensureSkyEnvironment`)
            A.himmelSchluessel = null;
            A.tafelSchluessel = null;
        }
        // DER SPRUNG MALT NUR, WAS SICH ÄNDERTE (Gebot 7): er geht an der Leine vorbei (oben), nie an der Frage, ob die Sicht noch
        // gilt — dieselbe Teilung der Spalte wie im Gang der Uhr. Bis hier zeichnete jeder Sprung die Himmels-Sicht neu und zog über
        // ihre Version die Umgebung mit (Equirekt, PMREM, Rücklesung): die Bühne der Werkbank springt je Takt, an der Radeon
        // (Meister-Welt, Markt Daetert, 6.12.) 261 Neuzeichnungen in 13,7 s ohne eine Änderung, `_applyDayNightToScene` 134 ms je s
        if (A.himmelSchluessel !== schluessel || !this._atmoSichtGilt()) {
            if (!this._atmoZeichne(A.qSV, A.rtSV)) return offen();
            // der GRUND der Sicht (Höhe, Medium, Glocke, frische Tafeln) zieht die Umgebung an der Drossel vorbei, der Schritt von
            // Sonne und Mond nie: 0,12° je Spalten-Teil sind 1/24 Texel der Umgebung (128 Spalten, 2,8°), sie folgt ihm am halben Grad
            if (A.himmelSchluessel !== schluessel) A.himmelGrund = (A.himmelGrund || 0) + 1;
            A.himmelSchluessel = schluessel;
            A.himmelLage = { sonne: U.sonne.value.clone(), mond: U.mond.value.clone() };
            A.himmelVersion++;
        }
        if (sprung) this._abdruckNerv(A);
        // die Bestrahlungs-Tafel je Medium und je 100 m Höhe des Auges (sie hängt nicht an der Sonne: jede Stunde liest sie)
        const tafel = `${A.mediumBeta}:${Math.round(h * 10)}`;
        if (A.tafelSchluessel !== tafel) {
            if (!this._atmoZeichne(A.qBS, A.rtBS)) return A;
            A.tafelSchluessel = tafel;
            // bis die neue Tafel zurückkommt, liest kein Leser die Luft von vorher (die Belichtung schreibt dann nicht, sie hält)
            A.tafel = null;
            this._himmelsTafelLesen();
        }
        this._horizontKarteTakt();
        return A;
    }

    // DER NERV „ABDRUCK ALT“ (welt-licht `abdruckHaelt`, O(1) je Sprung der Uhr, himmel1): nach dem Sprung trägt die Himmels-Sicht die
    // Sonne der neuen Stunde bis auf eine Teilung ihrer Spalte — sonst steht im ersten Bild eine Kachel des Lichts von vorher
    _abdruckNerv(A) {
        if (!A.himmelLage) return; // vor der ersten Sicht gibt es keinen Abdruck, der alt sein könnte (der Bau, kein Sprung)
        const riss = __weltLicht.abdruckHaelt(A.himmelLage.sonne, A.U.sonne.value, A.rtSV.width, AnazhRealm.ATMO_SICHT_TEILUNG); // prettier-ignore
        if (riss) this._bruchMelden(`ABDRUCK ALT (welt-licht abdruckHaelt, himmel1): ${riss}`);
    }

    // GILT DIE HIMMELS-SICHT NOCH (Gebot 7: Kosten an Änderung, nie je Bild)? Sie ist eine Tafel von `rtSV.width` Spalten über
    // den Azimut (Hillaire 2020: 192 × 108, eine Spalte 1,875°), bilinear gelesen; Sonne und Mond, mit denen sie gezeichnet wurde
    // (`himmelLage`), tragen sie, bis einer von beiden um `ATMO_SICHT_TEILUNG`-tel einer Spalte weiterzog. Bis hier zeichnete sie
    // neu, sobald die Stufe der Sonne fiel (1 Bildpunkt in der Bildecke, `_sonnenStufe`: 0,016° — 4 je s) oder der Mond sich um
    // irgendetwas drehte (seine Richtung stand ungestuft im Schlüssel): an der Radeon (Meister-Welt, 400 109 20, Mittag) 111
    // Neuzeichnungen in 145 Bildern, und jede zog über die Version die Umgebung mit (Equirekt, PMREM, Rücklesung — an der Drossel
    // `SKY_ENV_REGEN_MIN_MS` vorbei): Tag und Nacht 4,3 ms je Bild, die Umgebung allein 2,4 ms. Die Sonnenscheibe liest ihre
    // Richtung als Uniform je Bild, nie aus der Tafel. Leser: `_atmoTakt`, die Wasser-Linse (ihr Himmel steht).
    _atmoSichtGilt() {
        const A = this.state.atmoLut;
        const L = A && A.himmelLage;
        if (!L || A.himmelSchluessel == null || !A.rtSV) return false;
        const c = Math.cos((2 * Math.PI) / A.rtSV.width / AnazhRealm.ATMO_SICHT_TEILUNG);
        return L.sonne.dot(A.U.sonne.value) >= c && L.mond.dot(A.U.mond.value) >= c;
    }

    // DIE BESTRAHLUNGS-TAFEL AUF DIE CPU (je Neuzeichnung, EINMAL je Medium und Höhe): je Sonnenhöhe die Bestrahlung einer
    // waagrechten Fläche durch den Himmel je Einheit E0 (rgb), der letzte Texel das Sternen-Licht je Einheit `nachtE`. Eine
    // spätere Lesung überholt eine frühere. Die erste Tafel der klaren Luft am Boden (`_atmoTakt` zeichnet sie zuerst) trägt den
    // ANKER der Belichtung: den Himmel unter der Zenit-Sonne (`anker`, je Einheit E0, `_belichtungAnker`). Bis S7 stand er
    // als Konstante neben der Tafel (0,24 gegen gerechnet 0,232, eine Wand bei ±0,02 nur am klaren Boden). Lesung, Nummer und
    // Anker leben an der Tafel (`state.atmoLut`): wer sie trägt, trägt ihre Lesung.
    _himmelsTafelLesen() {
        const st = this.state;
        const A = st.atmoLut;
        const r = st.renderer;
        if (typeof r.readRenderTargetPixelsAsync !== "function")
            throw new Error(
                "Die Bestrahlung: der Renderer liest kein Ziel zurück (readRenderTargetPixelsAsync fehlt, Vendor)"
            );
        const W = A.rtBS.width;
        const klar = A.mediumBeta === this._atmoRechnung().betaKlar(this._atmoGesetz()) && A.U.hKm.value < 0.05;
        // die Lesung trägt die Luft, in der sie gezeichnet wurde (Medium und Höhen-Stufe) — der Flug misst an IHR, nie an der Luft,
        // die gerade gilt, wenn ein Leser sie zum ersten Mal sieht
        const [medium, stufe] = [A.mediumBeta, Math.round(A.U.hKm.value * 10)];
        const nr = ++A.tafelNr;
        return r.readRenderTargetPixelsAsync(A.rtBS, 0, 0, W, 1).then(
            (px) => {
                if (nr !== A.tafelNr) return false;
                const w = __weltLicht.tafelAusPixeln(px, W);
                // die Tafel, die den Anker trägt, trägt es beim Namen: ihr Wechsel auf die erste Tafel des Mediums ist das Laden, kein
                // Gang (planet-core `blendeBeginntNeu`, platz7 9.12.)
                const traegtAnker = klar && A.anker == null;
                A.tafel = A.tafelFlug = { W, werte: w, medium, stufe, anker: traegtAnker };
                if (traegtAnker) A.anker = __weltLicht.tafelAnker(w, W);
                return true;
            },
            (e) => {
                this._bruchMelden(
                    `STOFF: die Bestrahlungs-Tafel kam nicht zurück — der Himmel des Orts fehlt (${e && e.message})`,
                    e
                );
                return false;
            }
        );
    }

    // Skybox-Uniforms: himmelTint aus skyR/G/B + Wolken-Deckung aus dem Wetter (Cross-Fade über die
    // Transition); die Uniforms leben in `state.skyboxUniforms` (uniform-Knoten).
    _dayNightApplySkybox(tint) {
        const u = this.state.skyboxUniforms;
        if (!u) return;
        if (u.himmelTint && u.himmelTint.value && u.himmelTint.value.setRGB) {
            u.himmelTint.value.setRGB(tint.skyR, tint.skyG, tint.skyB);
            // === Sky-Harmonie: die DSL/Mood-Tönung überschreibt die Tag-Nacht-Farbe nicht — sie blendet + fadet.
            // Läuft ~10 Hz (Tag-Nacht-Throttle); die Schritte sind raten-approximativ.
            const st = this.state;
            if (st.skyTint) {
                // V17.24 — Farb-Cross-Fade: die gezeigte Tönung lerpt sanft zur
                // Ziel-Farbe (ein Farbwechsel springt nicht mehr, er fadet).
                if (st.skyTintTo) st.skyTint.lerp(st.skyTintTo, 0.08);
                st.skyTintStrength += (st.skyTintTarget - st.skyTintStrength) * 0.12; // smooth ramp (kein Snap)
                st.skyTintTarget = Math.max(0, st.skyTintTarget - 0.001); // langsamer Decay (~60 s) → fadet aus
                // V18.236 — der Mood/DSL-skyTint-Blend wird vom EINEN auraTintStrength-
                // Knopf mitgedämpft (der Nexus tönte den Himmel bei awe nach lila =
                // magenta-Wäsche). Der Mensch kann auraTintStrength heben, will er es satt.
                const _aK = tint && Number.isFinite(tint.auraK) ? tint.auraK : 1;
                if (st.skyTintStrength * _aK > 0.002) u.himmelTint.value.lerp(st.skyTint, st.skyTintStrength * _aK);
            }
            // DIE TÖNUNG DES PHYSIKALISCHEN HIMMELS (D3): der Himmel selbst ist die Himmels-Sicht der EINEN Atmosphäre — was
            // der Tint daneben trägt (Wetter, Welt-Feld, Gefühl, DSL-Tönung), wirkt als Verhältnis zum blanken Himmel des Studios.
            // Ohne all das ist die Tönung 1: der Himmel ist reine Physik.
            const A = st.atmoLut;
            const b = tint && tint.basis;
            if (A && b) {
                const nc = u.himmelTint.value;
                const q = (x, y) => Math.max(0, Math.min(4, y > 1e-4 ? x / y : 1));
                A.U.toenung.value.set(q(nc.r, b.r), q(nc.g, b.g), q(nc.b, b.b));
                A.U.grau.value = tint.grau;
            }
        }
        const blick = this.state.playerMesh || this.state.camera;
        if (u.cloudCover && blick) {
            // DIE DECKUNG DER WOLKE (planet.wetter.wolken, wolken-core `wolkeAm`): die Wolke am Ort des Spielers — die Schicht-Wolke
            // seines Worts (die Achse `WOLKEN_SCHICHT.deckung`: klar 0,12 — blauer Himmel mit verstreuten Spitzen —, Regen 0,9,
            // transition-aware) und darüber die Haufenwolke des Tags aus Feuchte, Hebung und der Sonne, die heizt (`_wolkenAmOrt`) —
            // am Ort des Blicks; vor dem ersten Blick (die Kamera entsteht nach dem Himmel) malt kein Bild, also liest keiner.
            // Der FBM-Wolken-Layer liest sie als Schwellen-Senker. Bis hier trug die Kuppel nur die Achse des Worts: unter „sunny“
            // stand der Himmel um 3 Uhr wie um 15 Uhr (0,12), keine Gattung, kein Tagesgang (Station wolken#3: 0 Gattungen).
            const [klar, regen] = AnazhRealm.WOLKEN_SCHICHT.deckung;
            const S = this.state,
                p = blick.position;
            const schicht = Math.min(1, this._weatherBlendedValue(klar, regen)); // D5a: [0,1]-Konsument clampt lokal
            // AN DEN STÜTZEN DER WELT (Gebot 7, `HIMMEL.wolkeM`/`wolkeS`/`wolkeSchicht`): je Bild gerechnet kostete sie 0,36 ms
            // (Radeon, Markt Daetert, 6.12.) für eine Deckung, die über Kilometer und Stunden zieht. Ort, Welt-Uhr, Stunde und
            // Achse auf ihr Raster gelegt — eine Funktion des Zustands, nie der Geschichte der Seite: zwei Seiten zur selben Uhr
            // zeigen dieselbe Wolke, ein Sprung der Uhr, ein anderes Wort, eine andere Welt rechnen im selben Bild
            const HM = AnazhRealm.HIMMEL,
                tagS = this._kalender().tagS;
            const tq = Math.floor(S.spielZeit / HM.wolkeS) * HM.wolkeS,
                xq = Math.round(p.x / HM.wolkeM) * HM.wolkeM,
                zq = Math.round(p.z / HM.wolkeM) * HM.wolkeM,
                sq = Math.min(1, Math.round(schicht / HM.wolkeSchicht) * HM.wolkeSchicht),
                uq = Math.round((S.timeOfDay + (tq - S.spielZeit) / tagS) * tagS);
            const schl = xq + "|" + zq + "|" + tq + "|" + uq + "|" + sq;
            // die Uniform hält ihren Wert zwischen zwei Stützen (eine neue Kuppel trägt neue Uniforms: sie schreibt sofort)
            const W = this._wolkeOrt;
            if (!W || W.wm !== S.worldMeta || W.schl !== schl || W.u !== u) {
                this._wolkeOrt = { wm: S.worldMeta, schl, u };
                u.cloudCover.value = this._wolkenAmOrt(xq, zq, tq, sq).deckung;
            }
            this._frontTakt(u, p);
        }
        if (u.zug) {
            // DER ZUG DER WOLKE (licht.K4, wetter-am-ort): die Schicht zieht mit dem EINEN Wind (`_wolkenWind`) — in Einheiten der
            // Schicht; die Kuppel, der Spiegel und der Wurf rechnen ihr Feld an u − zug·time (f(u − Weg)), darum trägt `zug` den
            // Weg seit der Wolken-Uhr 0 je Sekunde dieser Uhr (der Weg ÷ die Uhr, zur Uhr 0 der Zug selbst): zug·time ist der Weg
            const HG =
                AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) ||
                AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
            const tW = this._wolkenZeit || 0; // dieselbe Uhr, die `time` trägt (`_loopRender`, je Takt `startEternalLoop`)
            const W = this._wolkenWind(tW);
            const k = -1 / ((1 + HG.projY) * AnazhRealm.WOLKEN_SCHICHT.hoeheM);
            if (tW > 0) u.zug.value.set((W.weg[0] * k) / tW, (W.weg[1] * k) / tW);
            else u.zug.value.set(W.ms[0] * k, W.ms[1] * k);
        }
        if (u.sonneKlar) u.sonneKlar.value = 1 / Math.max(tint.lightMul, 1e-3);
        this._polarlichtTakt(u);
    }

    // DAS WETTER ALS BLASE (Gesetz des Schöpfers 7.12. 00:52): fern ist das Wetter eine reine Funktion f(saat, t) auf der Karte,
    // die CPU kennt nur, was am Spieler wirkt. Die Kuppel rechnet die Front je Strahl selbst (`_frontDeckung`, die EINE Form
    // phyto-wetter `frontForm`); hier schreibt der Takt des Himmels nur, was am Spieler steht (phyto-wetter `frontTafel`):
    // die Zahlen der Saat, die Basis der Front an seinem Ort (mit doppelter Genauigkeit — die Karte rechnet nur den Weg dorthin),
    // das Fenster der Lagen um ihn, die Stufen seines Orts, die Deckung der Schicht je Zeile der Welt (die Achse
    // `WOLKEN_SCHICHT.deckung` über `WEATHER_INTENSITY` des Worts, das die Welt für die Zeile spricht — wie `_dayNightApplySkybox`
    // die Deckung seines Worts) und den Versatz: die Deckung der Kuppel am Spieler (`cloudCover`: sein Wort, der Übergang, die
    // Haufenwolke des Tags) minus die der Natur an ihm — in der Blase gilt er, fern läuft er aus. Am Spieler zeigt die Kuppel
    // genau `cloudCover`. `p` der Ort des Blicks (`_dayNightApplySkybox`).
    _frontTakt(u, p) {
        const P = globalThis.__phytoCore;
        if (!p || !P || typeof P.frontTafel !== "function") return;
        const U = this._frontUniformen();
        const st = this.state,
            wm = st.worldMeta || {},
            t = st.spielZeit || 0;
        const jahr = this._kalenderZeit(t) / this._kalender().jahrK; // dasselbe Jahr wie `_wetterAmOrt`
        const ft = P.frontTafel(AnazhRealm._saatVon(wm), p.x, p.z, t, this._gelaende().ort.wetter, jahr);
        U.richtung.value.set(ft.richtung[0], ft.richtung[1]);
        U.saat.value.set(ft.biege, ft.feuchte, ft.lage);
        U.wellen.value.set(ft.wellen[0], ft.wellen[1], ft.wellen[2]);
        U.basis.value = ft.basis;
        U.ort.value.set(p.x, p.z);
        U.n0.value = ft.n0;
        U.stau0.value.fromArray(ft.stau, 0);
        U.stau1.value.fromArray(ft.stau, 4);
        U.block0.value.fromArray(ft.block, 0);
        U.block1.value.fromArray(ft.block, 4);
        U.stufen.value.set(ft.stufen.sturm, ft.stufen.regen, ft.stufen.nebel);
        const [klar, regen] = AnazhRealm.WOLKEN_SCHICHT.deckung;
        const INT = AnazhRealm.WEATHER_INTENSITY,
            G = AnazhRealm._weltGesetz(wm).wetter;
        const D = (z) => Math.min(1, klar + (regen - klar) * (INT[G[z]] || 0));
        const dk = [D("klar"), D("nebel"), D("bewoelkt"), D("regen"), D("sturm")];
        U.decke.value.set(dk[0], dk[1], dk[2], dk[3]);
        U.deckeSturm.value = dk[4];
        const bruchKante = P.kuppelKanteHaelt(dk);
        if (bruchKante && bruchKante !== this._kanteBruch) this._bruchMelden(bruchKante);
        this._kanteBruch = bruchKante;
        const R = P.RECHNUNG_ZAHL;
        const gw = P.stufenGewichte(R, ft.front.front, ft.front.feuchte, ft.stufen);
        U.versatz.value = u.cloudCover.value - P.naturMisch(R, dk[0], dk[1], dk[2], dk[3], dk[4], gw);
        // der Regen je Zeile (der Kanal `rain` des Felds, das die Welt für sie spricht) und am Spieler (sein Wort, der Übergang)
        const FLD = AnazhRealm.WEATHER_FIELD;
        const rg = (z) => (FLD[G[z]] || FLD.sunny).rain || 0;
        const rk = [rg("klar"), rg("nebel"), rg("bewoelkt"), rg("regen"), rg("sturm")];
        U.regenZeile.value.set(rk[0], rk[1], rk[2], rk[3]);
        U.regenSturm.value = rk[4];
        const hier = Math.max(0, Math.min(1, this._weatherFieldFor().rain || 0));
        U.regenVersatz.value = hier - P.naturMisch(R, rk[0], rk[1], rk[2], rk[3], rk[4], gw) * gw[2];
        U.regenHier.value = hier;
        U.wort.value = AnazhRealm.wortKuppel(st, t, globalThis.__phytoCore.wortDauer());
        const bruchK = AnazhRealm.kuppelWortHaelt(st.wetterWort, U.wort.value, u.cloudCover.value);
        if (bruchK && bruchK !== this._kuppelBruch) this._bruchMelden(bruchK);
        this._kuppelBruch = bruchK;
        U.aktiv.value = 1;
    }

    // DAS GEWICHT DES WORTS ÜBER DER KUPPEL (A160, Satz 8: eine Funktion der Geschichte des Worts und der Uhr): 0 ohne Wort; es
    // wächst mit dem Übergang IN das Wort (`weatherTransition.progress`, sonst steht es — kalt geladen, nach einem Sprung) und läuft
    // in der letzten Spanne eines Übergangs (`WETTER_UEBERGANG_S`) vor `wetterBis` in die Front aus, so kommt sie ohne Sprung wieder.
    // Gleicht das Wort dem laufenden Wetter, läuft kein Übergang: dann wächst es über dieselbe Spanne ab seinem Anfang
    // (`wetterBis − dauer`, die Tat-Uhr des Worts) — sonst sprang die ferne Kuppel im Bild der Tat von der Front ins Wort. Die
    // Spanne ist Geschichte des Worts (`wetterEin`): ein Sprung (Bühne, `requestWeatherTransition` mit Dauer 0) setzt sie 0, das
    // Wort steht im ersten Bild wie kalt — bis 16.12. zeigte `bild --wetter sunny` den grauen Himmel der Front (Gewicht 0).
    static wortKuppel(st, t, dauer) {
        if (!st.wetterWort || !Number.isFinite(st.wetterBis) || !(t < st.wetterBis)) return 0;
        const U = AnazhRealm.WETTER_UEBERGANG_S;
        const glatt = (x) => {
            const r = Math.max(0, Math.min(1, x));
            return r * r * (3 - 2 * r);
        };
        const spanne = Number.isFinite(st.wetterEin) ? st.wetterEin : U;
        const wt = st.weatherTransition;
        const ein =
            wt && wt.to === st.wetterWort
                ? Math.max(0, Math.min(1, wt.progress || 0))
                : spanne > 0
                  ? glatt((t - (st.wetterBis - dauer)) / spanne)
                  : 1;
        return ein * glatt((st.wetterBis - t) / U);
    }

    // DER NERV DER KUPPEL (A160, still bis zum Bruch, O(1) auf den Zahlen, die der Takt ohnehin setzt): steht „sunny“ über der Kuppel
    // (Gewicht > 0,5), ist ihre Deckung die des Spielers — ab 5/8 hieße der Himmel „mostly cloudy“ (NWS, Forecast Terms: sunny
    // 0/8, mostly sunny 1–2/8, mostly cloudy 5–7/8). → null | die Meldung mit Wert, Band und Täter
    static kuppelWortHaelt(wort, gewicht, deckung) {
        if (wort !== "sunny" || !(gewicht > 0.5)) return null;
        if (!(deckung < 0.625))
            return `KUPPEL UNTER SUNNY: Deckung ${Number(deckung).toFixed(3)} ≥ 5/8 bei Gewicht ${Number(gewicht).toFixed(2)} (NWS: mostly cloudy ab 5/8) · Täter stamm/bild-himmel.js _wolkenAmOrt / wolken-core.js wolkeAm`;
        return null;
    }
    // DER SELBSTTEST der Kuppel: sunny mit 0,29 still, sunny mit 0,8 feuert, ohne Wort still; das Gewicht läuft vor dem Ende aus
    static kuppelWortHaeltSelbsttest() {
        const v = [];
        const H = AnazhRealm.kuppelWortHaelt;
        if (H("sunny", 1, 0.29)) v.push("sunny mit 0,29 feuert");
        if (!H("sunny", 1, 0.8)) v.push("dunkle Kuppel 0,8 unter sunny feuert nicht");
        if (H(null, 0, 0.9)) v.push("ohne Wort feuert");
        const U = AnazhRealm.WETTER_UEBERGANG_S;
        const D = 1440;
        const st = { wetterWort: "sunny", wetterBis: 1000, weatherTransition: null };
        if (AnazhRealm.wortKuppel(st, 500, D) !== 1) v.push("das stehende Wort trägt die Kuppel nicht ganz");
        if (AnazhRealm.wortKuppel(st, 1000, D) !== 0) v.push("das abgelaufene Wort trägt die Kuppel");
        const mitte = AnazhRealm.wortKuppel(st, 1000 - U / 2, D);
        if (!(mitte > 0.4 && mitte < 0.6)) v.push(`das Gewicht läuft nicht weich aus (${mitte})`);
        // das Wort gleicht dem laufenden Wetter (kein Übergang): im Bild der Tat 0, nach der halben Spanne die Hälfte
        const ab = 1000 - D;
        if (AnazhRealm.wortKuppel(st, ab, D) !== 0) v.push("gleiches Wort springt die ferne Kuppel im Bild der Tat um");
        const halb = AnazhRealm.wortKuppel(st, ab + U / 2, D);
        if (!(halb > 0.4 && halb < 0.6)) v.push(`gleiches Wort wächst nicht weich ein (${halb})`);
        // der Sprung der Bühne (`wetterEin` 0): das Wort trägt die Kuppel im ersten Bild ganz
        if (AnazhRealm.wortKuppel({ ...st, wetterEin: 0 }, ab, D) !== 1)
            v.push("das gesprungene Wort steht im ersten Bild nicht");
        st.weatherTransition = { to: "sunny", progress: 0.25 };
        if (Math.abs(AnazhRealm.wortKuppel(st, 500, D) - 0.25) > 1e-9) v.push("das Gewicht folgt dem Übergang nicht");
        return v;
    }

    // Stern-Feld: die Dämmerung setzt die Grenzgröße (Physik der Sichtbarkeit, nie ein Nacht-Faktor; der Kanal `grenze` der
    // EINEN Tag-Achse), das Wetter dämpft (Wolken); die Uniforms leben in state.starFieldUniforms.
    // `bahn`: die Bahn der Drehung (`_sternDrehung`) — die Welt ihre eigene, die Nacht einer Bühne die ihres Himmels
    _dayNightApplyStarField(achse, skyMul, bahn = this._sonnenBahn()) {
        // Kein Punkt sichtbar (die Grenzgröße liegt über dem hellsten Punkt des Tags — Stern, Veränderlicher oder Planet der
        // Kosmos-Funktion —, unter Wolken ist die Deckkraft 0): das Feld zeichnet nicht — es zog am Tag zwei Befehle für ein
        // schwarzes Bild (Band-Linse, Mess-Wiese, Welle 6) — und sein Bau wartet, solange das erste Bild keinen zeigt
        // (`_tickBootFernDeko`): die EINE Frage für beide
        const k = this._kosmosJetzt();
        const zeigt = (this._sterneZeigen = skyMul > 0 && achse.grenze - k.zeit.hellste + 0.5 > 0);
        // ein neuer Samen (Welt-Wechsel): das Feld zeigt den Himmel der neuen Saat; eine neue Stufe des Tags: Planeten und
        // Veränderliche ziehen nach
        if (this.state.starField && this.state.starField.userData.kosmos !== k) this._buildStarField();
        this._kosmosBand(k);
        // das Band zeichnet mit den Sternen (dieselbe Frage `zeigt`): am Tag kostet sein Rauschen nichts (`kosmosBandKnoten`, `an`)
        const UB = this.state.skyboxUniforms && this.state.skyboxUniforms.band;
        if (UB && UB.an) UB.an.value = zeigt ? 1 : 0;
        this._sternDrehung(bahn);
        const sf0 = this.state.starField;
        if (sf0 && sf0.userData.t !== k.t) this._kosmosFeldZeit(sf0, k);
        const u = this.state.starFieldUniforms;
        if (!u || !u.opacity) return;
        u.opacity.value = skyMul;
        u.grenze.value = achse.grenze;
        // das Pixel: ein Pixel des Ziels, in das die Szene zeichnet, auf der Stern-Kugel (Blickfeld ÷ Zeilen × Radius) — das
        // Szenen-Ziel der Post-Kette, ohne sie der Zeichenpuffer (`_schirm`); bis hier blieb es ohne Szenen-Ziel ungeschrieben
        const cam = this.state.camera;
        const ziel = this.state.scenePass && this.state.scenePass.renderTarget;
        const zeilen = ziel && ziel.height > 0 ? ziel.height : this._schirm().hoehe;
        if (cam && zeilen > 0) u.pixel.value = ((2 * Math.tan((cam.fov * Math.PI) / 360)) / zeilen) * u.radius;
        // das Auge aus der Grenzgröße und dem Pixel (stern-sicht)
        u.auge.value = AnazhRealm._sternAuge(achse.grenze, u.pixel.value, u.radius);
        const sf = this.state.starField;
        if (sf) sf.visible = zeigt;
    }

    // DER DURCHLASS ZUM MOND (S7): derselbe Durchlass der EINEN Atmosphäre wie zur Sonne (`ATMO_RECHNUNG.durchlass`, das Medium
    // jetzt, die Höhe des beleuchteten Orts), in seiner Höhe y = sin(Höhe) relativ zum Zenit — die Eichung des Mondlichts (`MOONLIGHT`) gilt
    // dem hohen Mond, am Horizont geht er durch die ganze Luft (unter ihm 0). Bis S7 ein eigener Horizont-Fade (smoothstep bis 8°).
    _mondDurchlass(y) {
        const R = this._atmoRechnung();
        const M = this._atmoMediumJetzt();
        const h = this._atmoOrtKm();
        const N = AnazhRealm.ATMO_LUT.schritte.durchlass;
        const T = this._mondT || (this._mondT = [0, 0, 0]);
        const lum = (t) => 0.2126 * t[0] + 0.7152 * t[1] + 0.0722 * t[2];
        const z = lum(R.durchlass(M, h, 1, N, T));
        return z > 0 ? lum(R.durchlass(M, h, y, N, T)) / z : 0;
    }

    // DirectionalLight: Position folgt dem Spieler (Shadow-Frustum zentriert), Target am Spieler-Boden,
    // Color = lightColor × lightMul, Intensity aus dem akkumulierten lightIntensity.
    // Stable Shadow Maps: der Fokus wird auf das Shadow-Texel-Grid gesnappt (Light-Space-Snap unten),
    // sonst „kriecht" das Schatten-Muster bei jeder Sub-Texel-Bewegung über statische Geometrie.
    _dayNightApplyDirectionalLight(sunDir, tint, moonDir, atm) {
        const dl = this.state.directionalLight;
        const pm = this.state.playerMesh;
        const lightDist = 200;
        // Das Richtlicht IST die Sonne, solange sie über dem Horizont steht, sonst der Mond (von oben).
        // Der Wechsel bei y=0 ist unsichtbar: beide Körper erreichen den Horizont durch die ganze Luft (der Durchlass der EINEN
        // Atmosphäre ist dort ~0, `_atmoSonne` · `_mondDurchlass`).
        // `moonDir` kommt vom Aufrufer (_applyDayNightToScene, dieselbe Formel wie das Mond-Mesh, `_dayNightMoonDirection`) — bis
        // kosmos-bahn stand hier ein Zwilling −sunDir für Rufer ohne Mond (es gab keinen)
        const sunUp = sunDir.y >= 0;
        const md = moonDir;
        const lightDir = sunUp ? sunDir : md;
        let focusX = pm ? pm.position.x : 0;
        let focusY = 0;
        let focusZ = pm ? pm.position.z : 0;
        if (pm && dl.shadow && dl.shadow.camera && dl.shadow.mapSize) {
            const sc = dl.shadow.camera;
            const shadowWidth = sc.right - sc.left; // typisch 600 (±300)
            const shadowMapSize = dl.shadow.mapSize.width; // typisch 2048
            if (shadowWidth > 0 && shadowMapSize > 0) {
                const texelSize = shadowWidth / shadowMapSize; // ~0.293 m bei 600/2048
                // LIGHT-SPACE Texel-Snap: das Shadow-Texel-Grid liegt in der Ebene ⟂ sunDir, nicht in Welt-X/Z
                // (ein Welt-Snap lässt bei schräger Sonne bis ~1 Texel Rest-Swimming). focus auf die Lateral-
                // Achsen projizieren, dort snappen, zurück in Welt-Space → jeder Texel trifft denselben Punkt.
                // Die Basis spiegelt EXAKT Three.js' Matrix4.lookAt der Shadow-Camera (z=sunDir, x=up×z, y=z×x;
                // up=(0,1,0), Zenit-Fallback (0,0,1)); allokationsfreie Skalar-Mathematik.
                const sl = Math.hypot(lightDir.x, lightDir.y, lightDir.z) || 1;
                const sx = lightDir.x / sl;
                const sy = lightDir.y / sl;
                const sz = lightDir.z / sl;
                const zenith = Math.abs(sy) > 0.999;
                const uy = zenith ? 0 : 1;
                const uz = zenith ? 1 : 0;
                // xAxis = normalize(up × sunDir)   (up = (0, uy, uz))
                let axx = uy * sz - uz * sy;
                let axy = uz * sx;
                let axz = -uy * sx;
                const axl = Math.hypot(axx, axy, axz) || 1;
                axx /= axl;
                axy /= axl;
                axz /= axl;
                // yAxis = sunDir × xAxis   (Einheit: sunDir ⟂ xAxis, beide normiert)
                const ayx = sy * axz - sz * axy;
                const ayy = sz * axx - sx * axz;
                const ayz = sx * axy - sy * axx;
                // focus (focusX, 0, focusZ) auf die Lateral-Achsen projizieren +
                // auf das Texel-Grid snappen (focusY=0 → die axy/ayy-Terme entfallen)
                const fa = focusX * axx + focusZ * axz;
                const fb = focusX * ayx + focusZ * ayz;
                const dFa = Math.round(fa / texelSize) * texelSize - fa;
                const dFb = Math.round(fb / texelSize) * texelSize - fb;
                focusX += dFa * axx + dFb * ayx;
                focusY += dFa * axy + dFb * ayy;
                focusZ += dFa * axz + dFb * ayz;
            }
        }
        dl.position.set(
            focusX + lightDir.x * lightDist,
            focusY + lightDir.y * lightDist,
            focusZ + lightDir.z * lightDist
        );
        if (dl.target) {
            dl.target.position.set(focusX, focusY, focusZ);
            dl.target.updateMatrixWorld();
        }
        // Sonne (warm) ODER Mond (kühl), je nach stehendem Körper; seine Helligkeit ist sein Durchlass durch das EINE Medium —
        // kein eigener Horizont-Fade (S7: bis dahin dimmte ein smoothstep bis 8° die Physik ein zweites Mal).
        // Farbe: `atm.col` (der Durchlass der EINEN Atmosphäre) × `tint.lightColor` (weiß + Aura/Emotion).
        // Intensität = KEY_BASE·atm.lum·tint.lightIntensity: die Physik trägt die Tageskurve allein, der Tint
        // (Wetter-lightMul + Emotion) moduliert; die Füllung neben ihm ist allein die Himmels-Umgebung.
        const a = atm || this._atmoSonne(sunDir.y);
        if (sunUp) {
            dl.color.setRGB(a.col.r * tint.lightColor.r, a.col.g * tint.lightColor.g, a.col.b * tint.lightColor.b);
            // das gesamte Licht der Wetter-Zeile (`lightIntensity`) × der Anteil, den die Decke direkt lässt (`direkt`); bis
            // w28-licht-regen lightMul in Farbe UND Stärke (lightMul²) ohne Anteil — der harte Schatten stand im Regen.
            // DAS RICHTLICHT TRÄGT E0 · DURCHLASS (welt-licht `e0`, die Sonne der Zeit `_atmoE0`: × L der Epoche, karte2
            // planet.kosmos.sterne#1). Bis Sonnen-Kopf 2 baute es E0 hier noch einmal ohne L: die Tafeln trugen den Stern der
            // Zeit, das Richtlicht den von heute — Reise +1000 Ma, Breite −51°, Mittag: E0 × 1,0959, Richtlicht × 0,9969,
            // die Belichtung am Boden (`_lichtDerKarte`) × 1,034 statt × L
            dl.intensity = this._atmoE0(tint) * a.lum * tint.direkt;
        } else {
            const M = AnazhRealm.MOONLIGHT;
            // Mond-Pfad: Richtung aus der EINEN Quelle, Intensität MOONLIGHT·Wetter·sein Durchlass; `atm.col`
            // färbt ihn nur (unter dem Horizont lerpt sie zum MOONLIGHT-Hue).
            dl.color.setRGB(a.col.r, a.col.g, a.col.b);
            // V18.378 — der Durchlass liest die ECHTE Mond-Höhe (md.y), nicht −sunDir.y (die
            // z-Bogen-Formel gibt dem Mond eine eigene Normierung → eigene Höhe).
            // DIE PHASE (stern-ring 5, `__weltLicht.mondPhasenLicht`, Krisciunas & Schaefer 1991): der Viertelmond trägt 0,091 des
            // vollen — bis hier leuchtete jede Phase wie der Vollmond
            dl.intensity =
                M.intensity *
                tint.lightMul *
                tint.direkt *
                this._mondDurchlass(md.y) *
                __weltLicht.mondPhasenLicht(sunDir, md);
        }
        // `nightFactor` (das Auge der Nacht der Post-Kette, K66) setzt die Belichtung aus der Leuchtdichte des Auges
        // (`_dayNightApplyBelichtung`, licht7 9.12.) — bis hier glitt es hier über die Sonnenhöhe (1 − `tag` der Tag-Achse).
        // Die MeshToonNodeMaterials (lights=true) lesen dl.color/intensity/position direkt über die
        // WebGPU-Lighting-Pipeline — kein eigener Uniform-Sync. Nur die Gras-Translucency braucht die
        // Richtung als Uniform (uSunDir): EINE Quelle = derselbe Vektor wie das Richtlicht (aktiver Körper).
        if (this.state.windUniforms && this.state.windUniforms.uSunDir) {
            this.state.windUniforms.uSunDir.value.set(lightDir.x, lightDir.y, lightDir.z).normalize();
        }
        // V17.2 — derselbe sunDir speist den Wolken-Glow im Skybox-Shader
        // (golden-hour-Rand zur Sonne hin). EINE Quelle, drei Konsumenten.
        if (this.state.skyboxUniforms && this.state.skyboxUniforms.sunDir) {
            this.state.skyboxUniforms.sunDir.value.copy(sunDir).normalize();
        }
        // W9 — die Wolken-Beleuchtung des Studio-Gesetzes liest den Farbton der Sonne aus dem Durchlass der EINEN
        // Atmosphäre (`_atmoSonne`; nachts der Mond-Hue — die Nacht-Wolken folgen gratis), ihre Stärke liest die Kuppel
        // aus den Tafeln. Raw als linear (r128-Gesetz).
        if (this.state.skyboxUniforms && this.state.skyboxUniforms.sunCol && a && a.col) {
            this.state.skyboxUniforms.sunCol.value.setRGB(a.col.r, a.col.g, a.col.b);
        }
    }

    // DIE BELICHTUNG AUS DEM LICHT (licht.K1, H1): die Kamera ist ein Gesetz in Blenden-Stufen. Sie misst die Beleuchtungsstärke
    // einer waagrechten Fläche des Orts (`_lichtDerKarte`: die Sonne mit dem Sinus ihrer Höhe, der Himmel der Bestrahlungs-
    // Tafel der EINEN Atmosphäre — der Lichtmesser mit der Kalotte nach oben, dieselbe Größe, die die REF-Kurve aus
    // gemessener Beleuchtungsstärke trägt, spec/farbe/tag-ref.json) und legt die 18-%-Karte unter der Zenit-Sonne der klaren Luft
    // auf Mittelgrau (`zielKarte`, der absolute Anker des Mittags). Die Stufen gegen den Anker (`_belichtungStufen`) sind
    // die EINE Kurve der Kamera über die Sonnenhöhe (`_tagAchse`): am Tag folgt sie dem Licht mit der Kompensations-Steigung
    // (Frostbite: Kompensation statt voller Adaption), in der Dämmerung tragen die Stufen der Tag-Achse — dort hält die Welt ihr
    // Licht (die Himmels-Umgebung und der Mond), das Bild fällt gleichmäßig in der Sonnenhöhe zur lesbaren Nacht.
    // Bis H1 stand die sonnenzugewandte Karte auf Mittelgrau + 1 EV, das Auge folgte ihrem Licht mit 0,34 und glitt ab ~14,5°
    // zum Deckel der Nacht: die Sonne in 7° stand an der Wiese einmal 0,16, einmal 1,29 EV unter dem Mittag (Radeon).
    _dayNightApplyBelichtung(achse) {
        if (achse) {
            const k = this._belichtungAusLicht();
            this._raumBlendeTakt();
            if (k == null) return;
            this._belichtungGesetz = k;
            // die Belichtung steht mit ihrer Funktion (licht1 8.12.: Uhr, Himmel, Tafel, Ort — keine Lesung eines Bilds, auf die sie
            // wartet) — und erst, wenn die Sonne an ihrem Ort steht (`_sonnenAnker`, sonnenbahn): vor dem Anker steht sie am Ort der Bühne;
            // der Ladeschirm der Ankunft weicht danach (`_weltbildLuecken`, Term „licht“), steht sie einmal, bleibt der Term zu.
            // Gefragt wird in JEDEM Licht-Takt (EINMAL je Welt, danach ein Feld-Test): auch eine Welt, die am Ort geladen wird und
            // den Term „licht“ der Seite schon zu fand, fragt ihren Anker (sonst stünde ihre Sonne still am Ort der Bühne)
            this._sonnenAnkerFragen();
            if (!this.state._belichtungSteht) this.state._belichtungSteht = !!this._sonnenAnker;
        }
        // die Blende eines Beobachters (`_blendeBestellen`) über dem Gesetz: fest `k` oder das Gesetz mal `mal` — ohne Gesetz (eine
        // Bühne ohne Himmel des Orts) die Blende, die vor der Bestellung stand
        const b = this._messBlende,
            g = this._belichtungGesetz > 0 ? this._belichtungGesetz : b && b.vor > 0 ? b.vor : null;
        const k = b && b.k != null ? b.k : g != null ? g * (b ? b.mal : 1) : null;
        // die örtliche Adaption (`_ortAdaptionSetzen`): eine FESTE Blende eines Beobachters ist keine Anpassung — weder des Orts
        // noch des Flecks; jeder andere Weg trägt die Stützstellen des Gesetzes dieses Takts
        this._ortAdaptionSetzen(b && b.k != null ? null : this._ortLesung);
        // DAS SCHOTT DER BLENDE (fernost1 7.12., Muster Schott takt 29 1cc2eea2): eine nicht endliche Blende stellte JEDES Pixel der
        // Tonkurve schwarz — sie wird nie geschrieben, die Blende davor bleibt, und das Bruch-Buch zählt sie laut mit ihrem Ursprung
        // (Gesetz, Bestellung, Faktor); der Leser des Buchs ist die Nachlese jeder Landung
        if (k != null && !(Number.isFinite(k) && k > 0)) {
            this._bruchMelden(`BLENDE nicht endlich oder nicht positiv: k ${k} (Gesetz ${this._belichtungGesetz}, bestellt ${b ? `k ${b.k} · mal ${b.mal} · vor ${b.vor}` : "nein"})`); // prettier-ignore
            return;
        }
        if (k != null && this.state.renderer) {
            this.state.renderer.toneMappingExposure = k;
            // DIE KURVE IST EINE FUNKTION DER UHR (studio1 7.12., studio-bruecke `jeBild`): in jedem Bild setzt das Buch, das die Seite
            // JETZT trägt, seine Kurve in die Tafel des Renderers — nach einem Tausch von welt-licht im ersten Bild die des neuen Texts
            // (→ true: die Kette der Ausgabe und das Feld der Sterne, das die Kurve in seinen Stoff goss, bauen neu). Bis hier fror
            // die Kurve nach jedem Tausch auf den Stufen des Augenblicks, oder ein Faden trug den Zustand des alten Texts nach
            if (__weltLicht.tonKurveSetzen(this.state.renderer, THREE)) {
                if (this.state.postProcessing) this.state.postProcessing.needsUpdate = true;
                if (this.state.starField) this._buildStarField();
            }
            // DER FUSS AM SCHLÜSSEL (welt-licht `tonKurve`) UND DAS AUGE DER NACHT (licht7 9.12.): mit der Belichtung die Stufen hinter
            // dem Fuß und der Anteil der Stäbchen — beide aus DERSELBEN Leuchtdichte des Auges, aus der das Gesetz k legt
            // (`belichtungVon`: Krawczyk 2005, CIE 191:2010), nie aus der Sonnenhöhe; eine bestellte Blende hält die Lesung
            const la = this._augeLa > 0 ? this._augeLa : null;
            __weltLicht.tonStufenSetzen(la, AnazhRealm.BELICHTUNG);
            const pu = this.state.postProcessingUniforms;
            if (pu && pu.nightFactor) pu.nightFactor.value = __weltLicht.nachtAnteil(la, AnazhRealm.BELICHTUNG);
        }
    }

    // DIE ÖRTLICHE ADAPTION IN DIE KETTE (sehen-dunkel): die Stützstellen des Gesetzes (welt-licht `belichtungOrt`) in die
    // Uniformen der Kette (`_ortAdaption`), ihre Stufen mal dem Auge der Nacht (`nightFactor`: die Stäbchen passen sich örtlich an,
    // am Tag steht jeder Fleck bei der Blende des Orts — der Zweig fällt, das Bild bleibt bitgleich). Ohne Lesung, ohne Nacht oder
    // ohne Stufe über 0 steht `an` auf 0: der Pass zeichnet nicht, jedes Pixel trägt die Blende 1. Der Schreiber baut nichts: die
    // Uniformen legt der erste Leser an (die Kette, das Sternfeld) — ein Wirt ohne Leser (der Selbsttest der Tag-Kurve) hat nichts zu tragen.
    _ortAdaptionSetzen(o) {
        const U = this._ortAdaptionU;
        if (!U) return;
        const pu = this.state.postProcessingUniforms;
        const nacht = pu && pu.nightFactor ? pu.nightFactor.value : 0;
        const v = o && nacht > 0 ? o.v.map((x) => x * nacht) : null;
        if (!v || !v.some((x) => x > 0)) {
            U.an.value = 0;
            U.blendeMax.value = 1;
            return;
        }
        U.lo.value = o.lo;
        U.schritt.value = o.schritt;
        U.v0.value.set(v[0], v[1], v[2], v[3]);
        U.v1.value.set(v[4], v[5], v[6], v[7]);
        U.blendeMax.value = 2 ** Math.max(...v);
        U.an.value = 1;
    }

    // DIE BLENDE DES BEOBACHTERS: eine Messung STELLT die Belichtung nie selbst, sie bestellt sie bei der Welt — `{ k }` hält sie
    // fest (die Tonkurve an einer bekannten Blende), `{ mal }` legt einen Faktor über das Gesetz der Kamera, `null` gibt sie dem
    // Gesetz zurück (ohne Gesetz der Blende vor der ersten Bestellung); geschrieben wird sofort und an jedem Anwenden des Tags
    // über den EINEN Schreiber (`_dayNightApplyBelichtung`). Bis beobachter-ein-weg schrieben drei Licht-Linsen den Renderer
    // selbst (eine hüllte dazu den Schreiber der Welt). gate:post-kette (Radeon): ohne Rückgabe an die Blende davor stand die
    // Bühne ohne Himmel nach der Flamme bei k 20 000, der Saum sah 0 statt 36 Kanten-Pixel.
    _blendeBestellen(o) {
        const vor = this._messBlende ? this._messBlende.vor : this.state.renderer.toneMappingExposure;
        const zahl = (x, n) => (x != null ? Number(x) : n);
        this._messBlende = { k: o ? zahl(o.k, null) : null, mal: o ? zahl(o.mal, 1) : 1, vor };
        this._dayNightApplyBelichtung(null);
        if (!o) this._messBlende = null;
    }

    // DIE BELICHTUNG DES ORTS: die Blende der Stunde (welt-licht `belichtungDerStunde`, licht1 8.12.) — DIESELBE reine Funktion, die
    // die Bühne jedes Studios rechnet, aus Uhr, Himmel der Welt (Bahn, Licht des Wetters), der Bestrahlungs-Tafel des Mediums und dem
    // Ort (die Leuchten am Auge, der Raum); null, solange Renderer, Richtlicht, Tafel oder Anker fehlen (dann schreibt niemand). Bis
    // hier las der Messer die Sicht der Sonne im Bild davor (`_bildSonnenSicht`) und die Leuchten über die Punkte der letzten Lesung:
    // nach einem Sprung der Uhr oder des Orts trug das erste Bild die Blende des Bilds davor, seine Lesung kam ein bis zwei Bilder später.
    _belichtungAusLicht() {
        const st = this.state;
        this._ortLesung = null;
        if (!st.renderer || !st.directionalLight) return null;
        const r = this._lichtDerKarte();
        this._belichtungGelesen = !!r;
        if (!r) return null;
        const w = this._belichtungE;
        // DER MESSER LIEST DIE LICHTER DES ORTS (nacht-lichter): zum Himmel der Licht-Pool am Boden um das Auge (`_poolAmOrt`) —
        // unter der Laterne und am Feuer schließt die Blende, wie das Auge es tut. `_belichtungE` bleibt der Himmel und die Sonne der
        // Karte (Regen, Raum und Wurf lesen sie).
        const wp = this._poolAmOrt(w, this._belichtungMitPool || (this._belichtungMitPool = [0, 0, 0]));
        // das Gesetz der Kamera (welt-licht.js `belichtung`) mit den Stufen am Glied der Welt (die Linsen prüfen ihren Schein dort)
        // an der Sonnenhöhe der Stunde — die Blende selbst rechnet der Kern mit den Leuchten des Orts
        const [EA, e] = [r.anker, r.J.s[1]];
        const gesetz = (x) => __weltLicht.belichtung(x, EA, e, r.stufen, AnazhRealm.BELICHTUNG);
        // DAS HELLSTE MOTIV IM BLICK (vulkan C8, welt-licht `motivAdaption`): die Glut der Lava schließt das Auge auf sich
        const motiv = this._lavaMotiv();
        const stunde = __weltLicht.belichtungDerStunde(
            // die hellste Luft im Ring (A185, welt-licht `blickLeuchtdichte`): ein Motiv aus Uhr, Ort und Höhe, nie am Kopf
            Object.assign(r.o, { licht: r.J, leuchten: wp.map((x, c) => x - w[c]), motiv, blick: true })
        );
        const k = stunde.k;
        // DER NERV DES MOTIVS (welt-licht `motivHaelt`, O(1)): das Auge steht nicht unter dem hellsten Motiv (Zone VIII)
        const motivRiss = motiv && __weltLicht.motivHaelt(stunde.la, motiv.lMax, motiv.lOmega);
        if (motivRiss && !this._motivRiss) this._bruchMelden(`MOTIV_BLENDE: ${motivRiss} · Täter: die Blende der Stunde (welt-licht belichtungDerStunde) · Buch vulkan`); // prettier-ignore
        this._motivRiss = !!motivRiss;
        // DER NERV DER LUFT (welt-licht `motivHaelt`, O(1)): das Auge steht nicht unter der hellsten Luft im Ring (Zone VIII)
        const blickRiss =
            stunde.lb > 0 && __weltLicht.motivHaelt(stunde.la, stunde.lb, stunde.lb * __weltLicht.MOTIV.foveaSr);
        if (blickRiss && !this._blickRiss) this._bruchMelden(`BLICK_BLENDE: ${blickRiss} · Täter: die Blende der Stunde (welt-licht belichtungDerStunde, blickLeuchtdichte) · Buch licht`); // prettier-ignore
        this._blickRiss = !!blickRiss;
        // DIE LEUCHTDICHTE DES AUGES (licht7 9.12., welt-licht `augeLeuchtdichte`): die Karte unter dem Messer mit den Leuchten — aus
        // ihr folgen die Stufen hinter dem Fuß und der Anteil der Stäbchen (`_dayNightApplyBelichtung`)
        this._augeLa = stunde.la;
        // DER NERV DER KETTE (welt-licht `belichtungKetteHaelt`, O(1)): die Stufen, mit denen die Welt die Blende setzt, sind die des
        // Gesetzes der Leuchtdichte — reißt er, meldet das Bruch-Buch das Glied der Kamera beim Namen (einmal je Riss)
        const q = (0.2126 * w[0] + 0.7152 * w[1] + 0.0722 * w[2]) / EA;
        const riss = __weltLicht.belichtungKetteHaelt(r.stufen, (Math.asin(Math.max(-1, Math.min(1, e))) * 180) / Math.PI, q, AnazhRealm.BELICHTUNG); // prettier-ignore
        if (riss && !this._ketteRiss)
            this._bruchMelden(`KETTE GERISSEN: die Stufen der Blende ${riss.ist.toFixed(3)} statt ${riss.soll.toFixed(3)} des Gesetzes der Leuchtdichte (Δ ${riss.ev.toFixed(2)} EV über ${__weltLicht.KETTE_HAELT.ev}) · Täter: das Glied der Kamera (AnazhRealm._belichtungStufen) · Buch licht`); // prettier-ignore
        this._ketteRiss = !!riss;
        // der Nerv liest die Blende des HIMMELS (das Gesetz an `w`, ohne die Leuchten des Orts): sie ist die Funktion der Uhr — eine
        // Laterne, die am Auge brennt oder erlischt, ist Geschichte des Orts, kein Nachzieher (licht4 8.12.: Akt 3041, k 3010 → 2,47
        // bei stehender Uhr 18,37 h, der Pool am Auge beim Laden — der Zeuge las die Leuchte als Sprung der Blende)
        this._blendeNerv(gesetz(w), r.o.uhr, r.o);
        this._blendeBahn(r.o);
        // DIE ÖRTLICHE ADAPTION (sehen-dunkel, welt-licht `belichtungOrt`): dasselbe Gesetz an den Lesungen ohne und mit den
        // Leuchten des Orts — die Post-Kette sieht jeden Fleck mit der Blende seiner eigenen Lesung dazwischen (`_ortAdaption`)
        this._ortLesung = __weltLicht.belichtungOrt(w, wp, gesetz, AnazhRealm.ORT_ADAPTION.knoten);
        // DER RAUM AM AUGE (w28-haus-innen-lesbar): unter einer Decke erreicht das Richtlicht den Messer nicht — mit dem Anteil
        // `_raumAnteil` (0 unter offenem Himmel: die Belichtung bleibt bitgleich die des Orts) liest er Himmel und Leuchten allein
        // (dieselbe Lesung ohne `_belichtungSonne`, dasselbe Gesetz), und die Blende des Raums öffnet ihn um `_raumBlendeStufen`
        // (welt-licht `belichtungRaum`: das Auge steht auf dem Raum). Beide Zahlen führt `_raumBlendeTakt`.
        const [u, a] = [this._raumAnteil || 0, this._raumBlendeStufen || 0];
        if (!(u > 0) && !(a > 0)) return k;
        const so = this._belichtungSonne;
        const ws = this._belichtungOhneSonne || (this._belichtungOhneSonne = [0, 0, 0]);
        for (let i = 0; i < 3; i++) ws[i] = Math.max(0, wp[i] - so[i]);
        return k * 2 ** (u * Math.log2(gesetz(ws) / k) + a);
    }

    // DER NERV DER BLENDE (licht3 8.12., welt-licht `belichtungStetig`): an der Stelle, die k SETZT, die Blende dieses Bilds gegen die des
    // Bilds davor — sie darf nur so weit gehen, wie die Uhr ging. Ein Sprung des Auges über `RAUM.sprungM` (Reise, Sonde, Ankunft) ist
    // ein neuer Ort: dort beginnt der Nerv neu. Still bis zum Bruch; reißt er, nennt `_bruchMelden` Uhr, k vorher → jetzt, die Schwelle und
    // das Buch. Das Maß von himmelsmechanik#1 ist die Funktion über die ganze Bahn (`_blendeBahn`); bis platz3 9.12. zählte hier ein
    // Gang seit dem Laden (`_himmelBlendeGang`, ohne Leser), den jeder Tausch und jede Reise der geteilten Welt mitzählte (4,42 EV).
    // DER NERV NENNT DIE EINGABE (platz3 9.12.): die Blende ist `belichtungDerStunde(o)` — springt sie bei gehender Uhr, ging eine
    // Eingabe AUSSER der Uhr (Tafel, Anker, Glocke, Licht des Wetters, Höhe des Auges, Bahn); der Nerv hält die Werte des Bilds davor
    // (sieben Zahlen, kein Ruf) und nennt, welche sprang. Bis hier stand nur „k a → b“: die Radeon sprang um 19,72 h 5,63 EV und um
    // 20,55 h 1,85 EV, beide Male stand die Blende danach auf dem Gesetz der Stunde — welche Eingabe davor fremd war, sagte niemand.
    _blendeNerv(k, uhr, o) {
        const p = this.state.camera && this.state.camera.position;
        const N = this._himmelBlendeStand || (this._himmelBlendeStand = { k: NaN, uhr: NaN, x: NaN, y: NaN, z: NaN, ein: null, tausch: this._tauschAnkunft || null }); // prettier-ignore
        const L = (o && o.himmel && o.himmel.licht) || {};
        const m = (o && o.himmel && o.himmel.bahn && o.himmel.bahn.mond) || {};
        const bahn = (o && o.himmel && o.himmel.bahn) || {};
        const ein = o ? { tafel: o.tafel, anker: o.anker, glocke: o.glocke ? o.glocke[1] : 0, wetter: L.wetter, e0: L.e0, beta: L.beta, grau: L.grau, hKm: o.hKm, mond: m.nah, breite: bahn.breite, dekl: bahn.dekl, zeit: bahn.zeit, bahnVorlaeufig: o.himmel && o.himmel.bahn === __weltLicht.BUEHNE_BAHN } : null; // prettier-ignore
        // EIN ERKLÄRTER SPRUNG DES HIMMELS (platz7 9.12.: der Uhr-Schreiber, das Jahr, der Anker, das Medium — `_applyDayNightToScene`)
        // ist Geschichte wie der Sprung des Auges: dort steht das erste Bild wie kalt geladen, der Nerv beginnt neu. Bis hier sah er nur
        // die Uhr — die Rückgabe des Jahrs nach einem Blick mit `--saison` riss ihn um 0,22–5,1 EV, „keine Eingabe sprang“ (die Bahn
        // stand nicht unter seinen Eingaben). Der Merker gilt EINMAL (das Anwenden des Tags); ein Schuss liest danach wieder den Gang
        // WO DIE BLENDE NEU BEGINNT, sagt der Kern (planet-core `blendeBeginntNeu`, GLIED Licht/Auge, platz7 9.12.): das erste Bild, der
        // erklärte Sprung, der Sprung des Auges — und die ANKUNFT beim Laden, an der Eingabe selbst erkannt: die Tafel des Ankers weicht der
        // ersten des Mediums (OMEN 9.12. 3,67 EV, FUND cc7ff6524e), die Bahn der Bühne der des Planeten-Ankers (2,82 EV) — der Merker
        // `_himmelSprung` des Ankers kam ein Bild zu spät. Bis hier feuerte der Nerv in jedem kalten Laden und jedem Tausch eines Kerns
        // DER TAUSCH EINES BUCHS IST GESCHICHTE (A160 platz5 16.12., Satz 8 DENKWEISE: nach dem Tausch steht das erste Bild wie kalt
        // geladen): die Marke `_tauschAnkunft` (studio-bruecke, je Tausch ein neues Stück) ist ein erklärter Sprung. Bis hier riss der
        // Nerv beim Tausch von bild-himmel und welt-licht −1,318 EV (OMEN Akt 11749, „es sprang tafel“) — das neue Gesetz, kein Sprung ohne Uhr
        const tauschNeu = !!this._tauschAnkunft && this._tauschAnkunft !== N.tausch;
        if (tauschNeu) N.tausch = this._tauschAnkunft;
        const sprung = this._blendeSprungBild === true || tauschNeu;
        this._blendeSprungBild = false;
        const wegM = p ? Math.hypot(p.x - N.x, p.y - N.y, p.z - N.z) : NaN;
        const vj = (e) => e && { tafel: e.tafel, bahnVorlaeufig: e.bahnVorlaeufig };
        const neu = !!globalThis.__planetCore.blendeBeginntNeu({ erklaert: sprung, wegM, sprungM: AnazhRealm.RAUM.sprungM, vor: vj(N.ein), jetzt: vj(ein) }); // prettier-ignore
        const B = neu ? null : __weltLicht.belichtungStetig(N.k, k, uhr - N.uhr);
        if (B) {
            const was = !ein || !N.ein ? [] : Object.keys(ein).filter((x) => ein[x] !== N.ein[x] && !(typeof ein[x] === "number" && Math.abs(ein[x] - N.ein[x]) <= 1e-9 * Math.max(1e-30, Math.abs(ein[x])))); // prettier-ignore
            const zahl = (v) =>
                typeof v === "number" ? v.toPrecision(4) : v && typeof v === "object" ? "Tafel" : String(v);
            const wer = was.length ? ` · es sprang ${was.map((x) => `${x} ${zahl(N.ein[x])} → ${zahl(ein[x])}`).join(", ")}` : " · keine Eingabe sprang (die Lesung selbst)"; // prettier-ignore
            this._bruchMelden(`BLENDE springt ohne die Uhr (welt-licht belichtungStetig, licht3): Uhr ${(N.uhr * 24).toFixed(3)} → ${(uhr * 24).toFixed(3)} h, k ${N.k.toPrecision(4)} → ${k.toPrecision(4)} (${B.ev.toFixed(3)} EV, erlaubt ${B.erlaubt.toFixed(3)})${wer}`); // prettier-ignore
        }
        [N.k, N.uhr, N.ein] = [k, uhr, ein];
        if (p) [N.x, N.y, N.z] = [p.x, p.y, p.z];
    }

    // DER SPRUNG ÜBER DIE GANZE BAHN (platz3 9.12., welt-licht `blendeSprung`; Karte 2 planet.kosmos.himmelsmechanik#1 „Sprung ≤ 0,1 EV
    // je Uhrschritt über die ganze Bahn, Ego und Third“): die Blende des Himmels als Funktion der Uhr unter DEN Eingaben dieses Bilds
    // (Bahn der Sonne und des Monds, Licht des Wetters, Tafel und Anker des Mediums, Glocke, Höhe des Auges) über 24 h. Ein Gedächtnis:
    // sein Schlüssel trägt jede Eingabe außer der Uhr (gerundet, wie gerechnet wird), den Kern (ein Tausch rechnet neu) und die Kamera
    // (Ego/Third je ein Ort der Zeile) — gleicher Schlüssel, kein Ruf. Die Zeile der Sprosse nennt den größten Sprung je Uhrschritt;
    // reißt sie, schreibt `_sprosse` „SPROSSE …“ ins Bruch-Buch (der Nerv der Ratsche, O(1) je Bild: ein Vergleich des Schlüssels).
    _blendeBahn(o) {
        const WL = __weltLicht;
        const b = o.himmel && o.himmel.bahn;
        const L = (o.himmel && o.himmel.licht) || {};
        if (!b || !b.mond || o.tafel === AnazhRealm.TAFEL_LEER || !(o.anker > 0)) return;
        const r = (x, n) => (Number.isFinite(x) ? x.toFixed(n) : String(x));
        const hKm = Math.max(0.001, Math.round(o.hKm * 10) / 10);
        const kamera = this.state.cameraMode || "ego";
        const tag = this.state.dayLengthMinutes || AnazhRealm.DAY_LENGTH_DEFAULT_MINUTES;
        const sch = [r(b.breite, 3), r(b.dekl, 3), r(b.zeit, 3), r(b.mond.dekl, 2), r(b.mond.stunde, 1), r(b.mond.nah, 4), r(o.anker, 4), L.wetter, r(L.e0, 3), r(L.lichtMul, 3), r(L.direkt, 3), r(L.grau, 3), String((L.toenung || []).map((x) => r(x, 3))), String((o.glocke || []).map((x) => r(x, 5))), hKm, kamera, tag].join("|"); // prettier-ignore
        const G = this._blendeBahnG || (this._blendeBahnG = { sch: null, tafel: null, kern: null, gang: null, ms: 0, kamera, tag, wetter: null }); // prettier-ignore
        if (G.sch !== sch || G.tafel !== o.tafel || G.kern !== WL.blendeSprungGang) {
            const basis = Object.assign({}, o, { hKm, licht: null, leuchten: null, raum: null, blick: null });
            const gang = WL.blendeSprungGang(
                (uhr) => WL.belichtungDerStunde(Object.assign(basis, { uhr })).k,
                WL.uhrschritt(tag)
            );
            Object.assign(G, {
                sch,
                tafel: o.tafel,
                kern: WL.blendeSprungGang,
                gang,
                ms: 0,
                kamera,
                tag,
                wetter: L.wetter || "klar",
            });
        }
        if (!G.gang) return;
        // je Bild höchstens `BLENDE_SPRUNG.budgetMs` (ein Dreißigstel des Bild-Budgets 33,3 ms): der Gang über die Bahn kostet den Schirm nie
        const t0 = performance.now();
        let z;
        do z = G.gang.next();
        while (!z.done && performance.now() - t0 < WL.BLENDE_SPRUNG.budgetMs);
        G.ms += performance.now() - t0;
        if (!z.done) return;
        G.gang = null;
        const S = z.value;
        this._sprosse(
            "planet.kosmos.himmelsmechanik",
            1,
            [{ wort: "sprung_ev", wert: S.ev, richtung: "≤", soll: 0.1, einheit: "EV" }],
            G.kamera,
            { uhr: +(S.uhr * 24).toFixed(3), schrittS: +(S.schritt * 86400).toFixed(2), auswertungen: S.auswertungen, ms: +G.ms.toFixed(1), tagMinuten: G.tag, wetter: G.wetter }, // prettier-ignore
            "welt"
        );
    }

    // DIE BLENDE DES RAUMS (je Takt, hinter der Belichtung): unter einer Decke (`_raumAmAuge`, null unter offenem Himmel) sind
    // die Ziele der Anteil 1 (der Messer liest ohne das Richtlicht) und die Stufen, um die das Gesetz des Raums die Kamera öffnet
    // (welt-licht `belichtungRaum`: E der Himmel und die Leuchten am Auge, das Licht des Raums = Raum-Licht der Decke × Himmel +
    // Leuchten, das Feld `_raumFeldAmAuge`); draußen beide 0. Die Blende folgt mit τ = `RAUM.blendeS` in Stufen (ins Helle
    // `RAUM.blendeHellS`, das Auge schließt schneller, als es sich öffnet; kein Sprung an der Schwelle, kein Pumpen: EIN Tiefpass
    // erster Ordnung, er schwingt nicht über), auf der Wanduhr (auf 0,25 s gekappt). Ein Sprung des Auges über `RAUM.sprungM` in
    // einem Takt nimmt das Ziel sofort — die Sonde, das Wort, die Ankunft lesen nie die Blende des Orts von vorher. Die Gerätezeit
    // (spec/uhr/geraetezeit.json, Grund `laden`): ein Gang zum Fixpunkt, sein Ende ist dasselbe — auch unter der Bühne, die die Bild-Uhr hält.
    // Bis w28-haus-innen-lesbar war das Ziel log2((Raum-Licht + Feld) × Himmels-Anteil), gekappt am tiefsten Knoten der Nacht, und
    // die Belichtung trug davon 1 − `steigung`: das Start-Dorf stand innen im Fuß der Tonkurve (siehe `belichtungRaum`).
    _raumBlendeTakt() {
        const st = this.state;
        const R = AnazhRealm.RAUM;
        const jetzt = performance.now();
        const dt = Math.min(0.25, Math.max(0, (jetzt - (this._raumBlendeZeit ?? jetzt)) / 1000));
        this._raumBlendeZeit = jetzt;
        // der Dach-Pool folgt dem Auge auch in der trockenen Welt: bis w28-innenlicht wählte ihn nur der Takt der Nässe, und der
        // schläft ohne Regen (feld.K3) — die Decken standen, wo das Auge beim letzten Regen war
        this._dachTakt();
        const dl = st.directionalLight;
        const [w0, so0] = [this._belichtungGelesen ? this._belichtungE : null, this._belichtungSonne];
        const lu = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        const hi = w0 && so0 ? lu(w0) - lu(so0) : 0;
        // q: E der Sonne senkrecht zu ihr gegen E des Himmels auf der waagrechten Karte (die Lesung dieses Takts)
        // g: der Boden vor dem Haus gegen den Himmel — die untere Hälfte der Öffnung sieht den Boden im Licht der Stunde. Die Quelle
        // ist der Boden der EINEN Atmosphäre (`rueckstrahlLeser.atmo`, schatten.K4: die Umgebung nach unten × das Licht jetzt, eine
        // Strahldichte — × π ihre Bestrahlung), nicht der gezeichnete Boden im Bild: der hängt am Blick, und im Raum läse er die Diele.
        // Gemessen (GTX, Mittag, Start-Dorf): Atmosphäre 0,254 × π gegen Himmel 1,33 → g 0,60 (der gezeichnete Boden 0,428: 1,01).
        const RL = st.rueckstrahlLeser;
        const bo = RL ? RL.atmo.value : null;
        const g = bo && hi > 0 ? Math.min(2, Math.max(0, (Math.PI * lu([bo.x, bo.y, bo.z])) / hi)) : 0;
        st.raumBoden = g;
        this._raumSonneTakt(
            dl && hi > 0 ? (lu([dl.color.r, dl.color.g, dl.color.b]) * dl.intensity) / hi : 0,
            this._belichtungRichtung,
            g
        );
        const D = this._raumAmAuge();
        st.raumAmAuge = D;
        // ohne Lesung des Himmels hält die Blende (das Gesetz des Raums liest die Leuchtdichte, nicht nur ein Verhältnis) — auch
        // ihr Ort bleibt: der Sprung des Auges gilt mit der ersten Lesung
        if (!w0 || !so0) return;
        // DER MESSER IM RAUM: `hi` der Himmel auf der Karte, `pool` die Leuchten am Boden des Bilds (`_poolAmOrt`, derselbe Pool,
        // den die Belichtung liest: je Kachel des ganzen Bilds) — sie stehen im Raum wie davor; das Feld des Messers (`_raumFeldAmAuge`, der Anteil der Öffnungen an der Oberfläche × Durchlass) mittelt die
        // Öffnungen mit: die Belichtung hält sie im Bild, der Raum ohne Öffnung misst nur sich
        const mp = this._belichtungMitPool;
        const pool = mp ? Math.max(0, lu(mp) - lu(w0)) : 0;
        const ziel =
            D == null
                ? 0
                : Math.max(
                      0,
                      Math.log2(
                          __weltLicht.belichtungRaum(
                              1,
                              hi + pool,
                              D * hi + pool,
                              this._raumFeldAmAuge || 0,
                              AnazhRealm.BELICHTUNG
                          )
                      )
                  );
        const p = st.camera && st.camera.position;
        const o = this._raumBlendeOrt || (this._raumBlendeOrt = new THREE.Vector3(NaN, NaN, NaN));
        // … und ein Sprung der Uhr (welt-licht `uhrSprung`, licht3 8.12.): nach dem Regler, einem Akt, einer Reise in die Zeit steht der
        // Raum im ersten Bild in der Blende der neuen Stunde, wie kalt geladen — bis hier zog sie ihr mit τ nach (0,8 s, ins Helle 0,3 s)
        const uhr = this._schauUhr();
        const sprung =
            !p || !(o.distanceTo(p) <= R.sprungM) || __weltLicht.uhrSprung(uhr - (this._raumBlendeUhr ?? uhr));
        this._raumBlendeUhr = uhr;
        if (p) o.copy(p);
        const folge = (ist, soll) => {
            const n = sprung
                ? soll
                : ist + (soll - ist) * (1 - Math.exp(-dt / (soll < ist ? R.blendeHellS : R.blendeS)));
            return Math.abs(n - soll) < 1e-3 ? soll : n;
        };
        this._raumBlendeStufen = folge(this._raumBlendeStufen || 0, ziel);
        this._raumAnteil = folge(this._raumAnteil || 0, D == null ? 0 : 1);
    }

    // DIE STUFEN DER KAMERA (rein): die Blenden-Stufen der 18-%-Karte gegen den Anker bei der Sonnenhöhe h (Grad) und dem Licht q
    // (E gegen den Anker). Über `gleitung[0]` die Steigung: log2 q × (1 − `steigung`); unter `gleitung[1]` die Stufen der
    // Tag-Achse (`stufen`, linear in h zwischen den Knoten, außen gehalten); dazwischen linear in h gemischt. Die Linse rechnet
    // die Kurve aus demselben Glied (scripts/lib/licht-linsen.cjs `tagGesetzKurve`).
    static _belichtungStufen(h, q) {
        return __weltLicht.belichtungStufen(h, q, AnazhRealm.BELICHTUNG);
    }

    // DER ANKER DER KAMERA (S7, H1): E der waagrechten Karte unter der Zenit-Sonne der klaren Luft — E0 (`KEY_BASE` · `LEGACY_LICHT`) × (ihr
    // Durchlass, `ATMO_RECHNUNG.sonne`, e = 1, Bezug der Luft, + der Himmel der Bestrahlungs-Tafel derselben Luft, ihr `anker`).
    // Eine Größe des Gesetzes, EINMAL gerechnet, sobald die Tafel liegt (vorher null: die Belichtung schreibt nicht, das erste
    // Weltbild wartet, `_weltbildLuecken` licht), gemerkt an der Tafel (`belichtung`, `_atmoLutBau`); der Null-Renderer malt keinen
    // Himmel (Lehre 16), dort trägt die Karte keinen.
    _belichtungAnker() {
        const A = this.state.atmoLut;
        if (!A) return null;
        if (A.belichtung) return A.belichtung;
        const rend = this.state.renderer;
        const himmel = rend && rend._isHeadlessNull ? 0 : A.anker;
        if (himmel == null) return null;
        return (A.belichtung = __weltLicht.belichtungAnker(this._atmoGesetz(), this._atmoRechnung(), himmel));
    }

    // DAS LICHT DES AUGES (K02a, Auge 11 bei 762/−138): wo der Himmel das Auge nicht erreicht, trägt der Leib sein Licht. Die
    // Höhle der Boden-Funktion bekommt kein Himmels-Licht (gelaende-core `himmelsSicht`), und 40 m hinter der Mündung erreicht sie auch
    // keine Sonne — die Ich-Sicht war schwarz (Helligkeit 0). Das Licht steht am Auge (die Kamera), seine Stärke folgt dem
    // Anteil des Himmels, der fehlt (`_himmelAmAuge`: das Auge adaptiert — unter dem Himmel bleibt jede Höhle dunkel), und
    // ist so geeicht, dass die 18-%-Karte in `AUGEN_LICHT.karteM` dasselbe Mittelgrau zeigt wie am Mittag (die Belichtung
    // aus dem Licht: L = 0,18/π · E · Belichtung = zielKarte; der Abfall des EINEN Punktlicht-Gesetzes, fachwerk `lichtAbfall`).
    // Es ist ein PLATZ DES LICHT-POOLS mit Himmels-Ersatz (K11, `_leuchtTakt`): kein Szenen-Licht (K15), kein eigener Term —
    // es trägt nur, wo der Himmel fehlt (der Boden mit 1 − aHimmel), seine Stärke als `L.cd` = Welt-Einheiten × `EINHEIT_LX`,
    // die `_leuchtStaerke` zurückteilt wie bei jeder Quelle (EINE Skala). Unter dem Himmel ist es aus (`_augenLeuchte` null).
    _dayNightApplyAugenLicht() {
        const st = this.state;
        const cam = st.camera;
        const h = cam ? this._himmelAmAuge(cam.position.x, cam.position.y, cam.position.z) : 1;
        st.himmelAmAuge = h;
        const A = AnazhRealm.AUGEN_LICHT;
        const k = st.renderer && st.renderer.toneMappingExposure > 0 ? st.renderer.toneMappingExposure : 1;
        const I = AnazhRealm._augenLichtStaerke(h, k);
        if (!(I > 1e-4)) {
            this._augenLeuchte = null;
            return;
        }
        const q =
            this._augenLeuchte ||
            (this._augenLeuchte = {
                quelle: "auge",
                L: {
                    kelvin: A.kelvin,
                    cd: 0,
                    reichweiteM: A.reichweiteM,
                    abfall: A.abfall,
                    kernM: A.kernM,
                    ersatz: true,
                },
                masse: 1,
                phase: 0,
            });
        q.L.cd = I * __weltLicht.EINHEIT_LX; // eine Bild-Größe an k (`_augenLichtStaerke`, in Welt-Einheiten) — der Pool teilt sie zurück
    }

    // DIE STÄRKE DES AUGEN-LICHTS beim Himmel h am Auge und der Belichtung k (die EINE Quelle; gate:hoehlen-sicht (j) liest sie):
    // DAS AUGE ADAPTIERT WIE DIE KAMERA (w12-unterwasser, leib.K3) — die Karte zeigt 2^n des Mittags, n die Stufen der Kamera beim
    // Licht h (`_belichtungStufen`, das Gesetz der Leuchtdichte, licht7 9.12.) — das Licht trägt, was der Himmel (h) dazu nicht trägt.
    // Die Höhle ohne Himmel fällt so auf die Stufen des ganz dunkel-adaptierten Auges (Krawczyk 2005: −3,81, 0,071 der Karte; bis
    // licht7 der Knoten −2,17 der Tag-Achse). Bis w12-unterwasser glich es das Fehlende ganz aus (1 − h): die 18-%-Karte zeigte in
    // jeder Höhle das Mittags-Grau, die Höhle trug keinen Licht-Abfall.
    static _augenLichtStaerke(h, k) {
        const B = AnazhRealm.BELICHTUNG;
        const A = AnazhRealm.AUGEN_LICHT;
        const n = AnazhRealm._belichtungStufen(0, Math.max(h, 0));
        return (
            (Math.max(0, 2 ** n - h) * ((B.zielKarte * Math.PI) / 0.18)) /
            (k * globalThis.__fachwerkCore.lichtAbfall(A, A.karteM))
        );
    }

    // DER HIMMEL AM AUGE (0…1): der Anteil des Himmels-Lichts am Ort (x, y, z) — gelesen von der Himmels-Sicht des Bodens
    // (`aHimmel`) um ihn, gewichtet 1/(d² + ¼) im Umkreis `AUGEN_LICHT.umkreisM`. Steht der Ort in keiner Luft-Box eines
    // Höhlen-Knotens (`_hoehlenKnoten`, dieselbe Probe wie die Höhlen-Sicht), ist er Himmels-Luft: 1. Die Kosten folgen dem
    // Auge: nur in einer Höhlen-Box, nur die Zellen im Umkreis, neu erst nach `AUGEN_LICHT.neuM` Weg oder neuem Boden.
    _himmelAmAuge(x, y, z) {
        const s = this.state.chunkSaetze ? this.state.chunkSaetze.get("boden") : null;
        if (!s || !s.hoehle) return 1;
        const A = AnazhRealm.AUGEN_LICHT;
        const c = this._himmelAugeMerk || (this._himmelAugeMerk = { x: NaN, y: NaN, z: NaN, boden: -1, wert: 1 });
        const dx0 = x - c.x,
            dy0 = y - c.y,
            dz0 = z - c.z;
        if (c.boden === s.hoehle.boden && dx0 * dx0 + dy0 * dy0 + dz0 * dz0 < A.neuM * A.neuM) return c.wert;
        c.x = x;
        c.y = y;
        c.z = z;
        c.boden = s.hoehle.boden;
        const v = this._himmelAugeV || (this._himmelAugeV = new THREE.Vector3());
        v.set(x, y, z);
        const span = this._voxelChunkConfig(0).span;
        const cx = Math.floor(x / span),
            cz = Math.floor(z / span);
        const um = [];
        let drin = false;
        for (let dx = -1; dx <= 1; dx++)
            for (let dz = -1; dz <= 1; dz++) {
                const b = s.bloecke.get(cx + dx + "," + (cz + dz));
                if (!b) continue;
                um.push(b);
                if (!drin && b.hoehle)
                    for (const kn of b.hoehle.knoten) if (kn.luft && kn.luft.containsPoint(v)) drin = true;
            }
        if (!drin) return (c.wert = 1);
        const P = s.geom.attributes.position.array;
        // die Himmels-Sicht reist im Satz in der vierten Komponente des Normal-Ziels (snorm8, K51-2 `_chunkSatzArt` boden)
        const H = s.geom.attributes.aNormalZiel.array;
        const R2 = A.umkreisM * A.umkreisM;
        let summe = 0,
            gewicht = 0;
        for (const b of um)
            for (const zl of b.zellen) {
                if (zl.huelle.isEmpty() || zl.huelle.distanceToPoint(v) > A.umkreisM) continue;
                const I = zl.idx;
                for (let i = 0; i < I.length; i++) {
                    const o = I[i] * 3;
                    const ddx = P[o] - x,
                        ddy = P[o + 1] - y,
                        ddz = P[o + 2] - z;
                    const d2 = ddx * ddx + ddy * ddy + ddz * ddz;
                    if (d2 > R2) continue;
                    const w = 1 / (d2 + 0.25);
                    summe += (w * H[I[i] * 4 + 3]) / 127;
                    gewicht += w;
                }
            }
        return (c.wert = gewicht > 0 ? summe / gewicht : 1);
    }

    // DAS LICHT DER KARTE (licht1 8.12.): die waagrechte 18-%-Karte des Orts unter Himmel und Sonne der Stunde — ein Lichtmesser mit
    // Kalotte im Freien, wie die REF misst (spec/farbe/tag-ref.json, USNO Circular 171) — aus der reinen Funktion des Kerns
    // (welt-licht `belichtungDerStunde`): die Uhr der Welt, ihre Bahn (`_sonnenBahn`), das Licht ihres Wetters (`_studioLicht`, dieselbe
    // Zeile, die jede Bühne liest), die Höhe des beleuchteten Orts (`_atmoOrtKm`), die Lichtglocke der Leuchten und die Bestrahlungs-
    // Tafel — ein Gedächtnis je Medium: die des Mediums jetzt, im Flug die letzte angekommene (`tafelFlug`): die Sonne der Stunde liest
    // sie in JEDEM Bild, nur ihr Medium kommt mit der Tafel nach (bis hier hielt ein Flug über 8 Stufen des Mediums k ganz fest —
    // schnee8 an der OMEN: nach dem Sprung der Saison k 1,19 im ersten Bild → 2,60 30 Bilder später); der Null-Renderer
    // malt keinen Himmel (Lehre 16, `TAFEL_LEER`). → { J, E, himmelE, sonneE, k, anker, stufen, o } oder null; schreibt `_belichtungE`
    // (Himmel + Sonne), `_belichtungSonne` (ihr Anteil der Sonne: der Raum misst ohne sie) und `_belichtungRichtung` (das Richtlicht).
    _lichtDerKarte() {
        const st = this.state;
        const A = st.atmoLut;
        const dl = st.directionalLight;
        if (!dl) return null;
        let T = null;
        if (st.renderer && st.renderer._isHeadlessNull) T = AnazhRealm.TAFEL_LEER;
        else if (A && A.tafel) T = A.tafel;
        else if (A && A.tafelFlug) T = A.tafelFlug;
        const EA = T && this._belichtungAnker();
        if (!EA) return null;
        const stufen = (h, q) => AnazhRealm._belichtungStufen(h, q);
        const himmel = { bahn: this._sonnenBahn(), licht: this._studioLicht() };
        // DER MESSER STEHT AM AUGE (A185 platz4 16.12., GLIED Licht/Auge): die Karte liegt dort, wo das Auge adaptiert — in der Höhe
        // der Kamera (`_atmoAugeKm`), in der auch die Tafeln den Himmel der Karte rechnen (U.hKm). Bis hier stand ihre Sonne am Boden
        // des Spielers (`_atmoOrtKm`): aus 2 400 m bei der Sonne 3,5° las der Messer 175 statt 2 010 lx der Sonne (welt-licht
        // `lichtDerStunde`, der Durchlass der Luft unter dem Auge; Moon & Spencer 1945: das Auge adaptiert an das Feld, das es
        // sieht, nicht an den Boden unter ihm) — Himmel, Land und Dunst brannten aus (58,9 % der Pixel ≥ 250). Das Richtlicht
        // des beleuchteten Orts (`_atmoSonne`) bleibt am Boden; am Boden steht das Auge 1,7 m über ihm, der Tag bleibt bitgleich.
        const o = { uhr: this._schauUhr(), himmel, hKm: this._atmoAugeKm(), tafel: T, anker: EA, glocke: this._atmoGlockeJetzt().rgb, stufen }; // prettier-ignore
        const r = __weltLicht.belichtungDerStunde(o);
        const [w, so] = [this._belichtungE || (this._belichtungE = [0, 0, 0]), this._belichtungSonne || (this._belichtungSonne = [0, 0, 0])]; // prettier-ignore
        for (let c = 0; c < 3; c++) [w[c], so[c]] = [r.E[c], r.sonneE[c]];
        const dir = this._belichtungRichtung || (this._belichtungRichtung = new THREE.Vector3());
        dir.copy(dl.position);
        if (dl.target) dir.sub(dl.target.position);
        if (dir.lengthSq() > 0) dir.normalize();
        return Object.assign(r, { anker: EA, stufen, o });
    }

    // Das Ambient der Nacht (`_dayNightApplyAmbient`, 0,04 × nacht samt Gefühls-Zuschlag) fiel in licht-eine-skala: eine Zahl
    // ohne Quelle, die jede Wand ohne Richtung trug — die Nacht nimmt ihr Licht aus der Himmels-Umgebung wie jede Stunde.

    // ═══ DIE LUFT (V18.530): die EINE Luftperspektive — Physik statt Kulisse ═══
    // Befund 04.10. (Blick-Tour, echte GPU, Mess-Wiese): der Nebel war eine lineare WAND an der Wald-Kante
    // (`fog.far = foliageRadius`, unter Last 60 m) — aus 45 m Höhe nach ~100 m nur Grau-Blau; er kaschierte die
    // Ring-Kante, die Fernform (Fern-Ring bis 8 km, Feld-Pass bis 40 km) war gebaut und unsichtbar. Jetzt trägt
    // die Ferne die Funktion, die Luft dunstet sie nur: Extinktion β (Koschmieder: Sichtweite V = −ln 0,02 / β)
    // aus reiner Luft (Rayleigh) + der Trübung des Wetters (fog-Kanal = Dunst, rain-Kanal = Niederschlag), mit
    // der Höhe exponentiell abnehmend (Dunst-Skalenhöhe), längs des Strahls ANALYTISCH integriert; die
    // In-Streuung ist der Horizont-Himmel + die Vorwärts-Keule der Sonne. EIN Knoten (`scene.fogNode`) für jedes
    // Material, der Feld-Pass ruft DIESELBEN Fn-Knoten, die Linsen lesen `_luftSichtM`.

    // DAS GLIED LUFT der Licht-Kette (luft1 9.12.) liegt im Kern des Mediums (wolken-core `LUFT_GLIED`); die Welt reicht ihm ihr
    // Atmosphären-Gesetz und die Rayleigh-Tiefe der Erde als Bezug ihrer Luft
    _luftGlied() {
        return AnazhRealm.Gesetz("wolken:LUFT_GLIED") || AnazhRealm._kernPflichtBruch("wolken:LUFT_GLIED");
    }
    _luftErde() {
        return (AnazhRealm.Gesetz("terrain:ATMO_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:ATMO_GESETZ"))
            .rayleighTiefe;
    }

    // Die Extinktion (1/m, 550 nm) am Bezugs-Niveau aus dem Wetter-Feld (`LUFT_GLIED.luftWetter`): die Last je Einheit Dunst und Regen
    // aus den zwei beobachtbaren Ankern (klare Sicht bei sunny, Sturm-Sicht bei stormy) über DIESELBE Wetter-Tabelle, die der Rest der
    // Welt liest. Bis luft1 rechnete die Welt sie hier.
    _luftBeta(wf) {
        const W = AnazhRealm.WEATHER_FIELD;
        return this._luftGlied().luftWetter(this._atmoGesetz(), wf || this._weatherFieldFor(), W.sunny, W.stormy);
    }

    // DAS SPEKTRUM DER LUFT (ferne-luft): die Extinktion je Kanal relativ zu β (550 nm, der Koschmieder-Anker) aus dem Medium
    // der EINEN Atmosphäre — Rayleigh je Kanal (`ATMO_GESETZ.rayleighTiefe`, blau ~5× rot) und das Aerosol je Kanal nach
    // Ångström (`ATMO_GESETZ.mieAngstroem`, blau 1,34 × grün, rot 0,76 ×): blau verlischt zuerst, mit der Weglänge wird die
    // Luft vor dem Fernen blau. Unter Wasser (`wasser`: das Medium seines Gewässers, `_wasserMedium`) die Strahl-Schwächung c
    // je Kanal relativ zu β — rot verlischt zuerst. Bis w12-unterwasser das Spektrum der Look-Zahl `wK` (eine Absorption über der
    // normierten Tiefe des Studio-Spiegels, nie je Meter) und ein β aus einer Stamm-Sichtweite von 30 m (`LUFT.unterwasserM`) — das
    // Studio zog seinen Nebel auf 0,3–7,5 m: Labor ≠ Welt. Bis
    // ferne-luft löschte die Luft grau (EIN Skalar β), bis w4-ferne-blau trug das Aerosol kein Spektrum (Spektrum
    // 0,97/1/1,09 statt 0,74/1/1,40).
    // DAS GLIED LUFT (luft1 9.12.): β je Kanal ist die EINE Funktion des Mediums im Kern (wolken-core `LUFT_GLIED.luftBeta`: Rayleigh nach
    // Hansen & Travis 1974, Dunst nach Ångström, Tropfen neutral) — bis hier las das Spektrum die Rayleigh-Tiefe über 8 km (rot 5,5·10⁻⁶,
    // grün 1,25·10⁻⁵ statt 1,16·10⁻⁵/m): die Ferne trug zwei Rayleigh-Gesetze, grün 1,0046 statt 1.
    _luftSpektrum(beta, wasser, out) {
        if (wasser) return out.set(wasser.c[0] / beta, wasser.c[1] / beta, wasser.c[2] / beta);
        const [G, R, E] = [this._atmoGesetz(), this._luftGlied(), this._luftErde()];
        const M = R.luftMedium(G, beta);
        const l = G.wellenNm;
        return out.set(
            R.luftBeta(G, M, l[0], E) / beta,
            R.luftBeta(G, M, l[1], E) / beta,
            R.luftBeta(G, M, l[2], E) / beta
        );
    }

    // DER ANTEIL DER RAYLEIGH-STREUUNG je Kanal an β·s (wolken-core `rayleighAnteil`): er fällt mit `rayleighH` (8 km), der Rest mit
    // `skalenHoeheM` (1 km) — `faktor`, `luftSicht`, `_luftSigma` und `_luftSichtM` lesen ihn; unter Wasser 0 (das Wasser hat keine Höhe).
    _luftAnteil(beta, wasser, out) {
        if (wasser) return out.set(0, 0, 0);
        const [G, R, E] = [this._atmoGesetz(), this._luftGlied(), this._luftErde()];
        const M = R.luftMedium(G, beta);
        const l = G.wellenNm;
        return out.set(
            R.rayleighAnteil(G, M, l[0], E),
            R.rayleighAnteil(G, M, l[1], E),
            R.rayleighAnteil(G, M, l[2], E)
        );
    }

    // DER NERV DER FERNE (luft1 9.12., wolken-core `LUFT_GLIED.ferneTraegtLuft`): wo die Luft gesetzt wird, trägt das Bild den Durchlass
    // e^{−β·Spektrum·V} je Kanal an der Sichtweite V — gegen den Durchlass des Gesetzes für das Wetter, das die Welt JETZT trägt
    // (`luftWetter` → `luftBeta`). Außerhalb 0,8–1,2 (erleben.bild.ferne#1) → der Grund, sonst null. O(1): drei Exponenten je
    // neuem Paar (β, Wetter); ein eingefrorenes β, ein Spektrum von Hand, eine zweite Rechnung der Luft reißen ihn.
    _ferneTraegtLuft(betaBild, spektrumBild, wf) {
        const [G, R, E] = [this._atmoGesetz(), this._luftGlied(), this._luftErde()];
        const W = AnazhRealm.WEATHER_FIELD;
        const M = R.luftMedium(G, R.luftWetter(G, wf, W.sunny, W.stormy));
        const V = R.sichtweite(G, M.beta);
        const Tb = [0, 1, 2].map((c) => R.luftDurchlass(betaBild * spektrumBild[c], V));
        const Ts = G.wellenNm.map((l) => R.luftDurchlass(R.luftBeta(G, M, l, E), V));
        const b = R.ferneTraegtLuft(Tb, Ts);
        return (
            b &&
            `Kanal ${"RGB"[b.kanal]} T/T_soll ${b.q.toFixed(3)} an der Sicht ${Math.round(V)} m (β Bild ${betaBild.toPrecision(3)} gegen Gesetz ${M.beta.toPrecision(3)})`
        );
    }

    // Die Sichtweite (m) eines waagrechten Blicks in der Augenhöhe `y` (Kontrast fällt unter `LUFT.kontrast`):
    // der CPU-Leser DERSELBEN Uniforms, die der Knoten liest (Linsen, Fern-Wasser-Reichweite); ohne Szene das Gesetz
    // selbst (`_luftBeta` auf dem Bezugsniveau). Eine fehlende Augenhöhe ist ein Aufrufer-Fehler, nie 0.
    _luftSichtM(y) {
        if (!Number.isFinite(y)) throw new Error("_luftSichtM: die Augenhöhe y fehlt (" + y + ")");
        const luft = this._luftEnsure();
        const sicht = (beta) => this._luftGlied().sichtweite(this._atmoGesetz(), beta);
        if (!luft) return sicht(this._luftBeta());
        const U = luft.U;
        // die Dichte beider Schichten (`faktor`), grün: der Rayleigh-Anteil fällt mit `hoeheR`, der Rest mit `hoehe`
        const dy = y - U.bezugY.value;
        const [a, m] = [U.anteilR.value.y, Math.exp(-dy / U.hoehe.value)];
        const beta = U.beta.value * (a * Math.exp(-dy / U.hoeheR.value) + (1 - a) * m);
        return beta > 0 ? sicht(beta) : Infinity;
    }

    // Die Luft-Knoten (EINMAL je Szene): Uniforms in der geteilten renderGroup (Observer-Diät-Pflicht-Paar),
    // `faktor(auge, punkt)` = 1 − e^{−τ} JE KANAL mit τ = β·s·e^{−(yAuge−y0)/H}·d·(1−e^{−k})/k (s = `_luftSpektrum`,
    // k = Δy/H, k→0: 1 − k/2), `farbe(auge, punkt)` = die Himmels-Sicht der EINEN Atmosphäre in Blickrichtung.
    // `scene.fogNode` ist der Leser jedes Materials (r184 `getFogNode`: es liest `output`), der Feld-Pass ruft dieselben
    // Fn; r184 `fog()` mischt mit `factor.toFloat()` — darum mischt der Knoten selbst, je Kanal.
    // DIE STREUUNG DER LUFT JE METER am Auge der Höhe `y` (Zahl, aus den Uniformen der EINEN Luft `U`): σ = β · Spektrum grün ·
    // Dichte (`faktor`: e^{−(y − y0)/H}, der Rayleigh-Anteil mit seiner eigenen Höhe) — Koschmieder 1924: V = 3,912/σ, 20 km → 1/σ ≈ 5,1 km.
    _luftSigma(y, U) {
        const dy = y - U.bezugY.value;
        const m = Math.exp(-dy / U.hoehe.value);
        const dichte = U.anteilR.value.y * (Math.exp(-dy / U.hoeheR.value) - m) + m;
        return U.beta.value * U.spektrum.value.y * dichte;
    }

    // DIE FRONT DER LUFT ALS KARTE (A160 — Hillaire 2020: das Aerial-Perspective-Volumen 32×32×32 rechnet die Luft EINMAL je Bild
    // über Richtung und Tiefe, jeder Stoff liest sie mit einem Griff): je Azimut (64 Spalten, die Kante wiederholt) und waagrechtem
    // Weg D = V·u² (32 Zeilen, dicht am Auge) das gewogene Mittel der Front (vec2 Deckung, Regen) längs des Wegs — jedes der
    // `luftKarteStuecke` gleichen Stücke über D trägt e^{−σa} − e^{−σb} (welt-licht `luftKarteGewichte`, dieselbe Funktion, die der
    // Selbsttest an Zahlen rechnet), gelesen in seiner Mitte. Bis A160 las jeder Stoff die Front an EINEM Punkt (dem Schwerpunkt der
    // Streuung, ≈ 5 km): stand dort eine Decke, war die ganze Luft des Blicks grau, stand der Regen davor, sah ihn keine Luft.
    // HalfFloat 64×32 = 16 KB; neu gemalt in `_luftKarteTakt`.
    // DAS ZIEL VOR DEM LESER (A160, alle Schirm-Karten des Himmels): ein Stoff, der eine Karte liest, bevor sie je gemalt wurde,
    // lässt three eine Abtast-Textur anlegen; das erste Malen legt sie als Ziel neu an und zerstört die alte, die Bindegruppen
    // halten sie weiter — „Destroyed texture [luft-karte] used in a submit“, 137-mal in 2,5 s (:4496), jeder Submit verworfen.
    // Darum steht jede Karte als Ziel, sobald das Gerät steht, vor dem ersten Bild, das sie liest (wie stoff-karte `initRenderTarget`).
    _karteZiel(K) {
        if (K.ziel) return K;
        const st = this.state;
        const rend = st.renderer;
        if (!rend || rend._isHeadlessNull || !st.rendererReady || !rend.initRenderTarget) return K;
        rend.initRenderTarget(K.rt);
        K.ziel = true;
        return K;
    }

    _luftKarte() {
        const st = this.state;
        if (st.luftKarte) return this._karteZiel(st.luftKarte);
        const T = THREE.TSL;
        const WL = __weltLicht;
        const { richtungen, wege } = WL.LUFT_KARTE;
        const V = (
            AnazhRealm.Gesetz("terrain:ATMO_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:ATMO_GESETZ")
        ).luft.sichtKlarM;
        const rt = new THREE.RenderTarget(richtungen, wege, {
            type: THREE.HalfFloatType,
            depthBuffer: false,
            generateMipmaps: false,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
        });
        rt.name = "luft-karte";
        rt.texture.name = "luft-karte";
        rt.texture.wrapS = THREE.RepeatWrapping;
        rt.texture.wrapT = THREE.ClampToEdgeWrapping;
        const U = this._uniformHeimatTeilen({
            auge: T.uniform(new THREE.Vector3()),
            sigma: T.uniform(0),
            deckung: T.uniform(0),
            aktiv: T.uniform(0),
        });
        const M = { exp: T.exp, add: (a, b) => a.add(b), sub: (a, b) => a.sub(b), mul: (a, b) => a.mul(b) };
        const n = WL.luftKarteStuecke();
        const pass = AnazhRealm._schirmDreieck(
            () =>
                T.Fn(() => {
                    const az = T.uv()
                        .x.mul(2 * Math.PI)
                        .sub(Math.PI);
                    const dir = T.vec2(T.cos(az), T.sin(az));
                    const D = T.uv().y.mul(T.uv().y).mul(V).toVar();
                    const sigma = U.sigma;
                    const summe = T.vec2(0).toVar();
                    const gewicht = T.float(0).toVar();
                    for (const { w, mitte } of WL.luftKarteGewichte(M, D, sigma, n)) {
                        const wv = w.toVar();
                        summe.addAssign(this._frontAm(U.auge.xz.add(dir.mul(mitte))).mul(wv));
                        gewicht.addAssign(wv);
                    }
                    return T.vec4(summe.div(T.max(gewicht, 1e-12)), 0, 1);
                })(),
            "luft-karte"
        );
        st.luftKarte = { rt, U, pass, V, auge: null, sigma: NaN, zeit: NaN, deckung: NaN, malZahl: 0, bruch: false };
        return this._karteZiel(st.luftKarte);
    }
    // DIE FRONT AM ORT ALS KARTE (A173 — Hillaire 2020, Sky-View-Tafel 192 × 108: was am Himmel glatt ist, rechnet EINE Tafel je
    // Änderung, jeder Pixel liest sie bilinear): dieselbe Polar-Lage wie die Luft (Azimut × √(Weg ÷ Reichweite)), aber die Front
    // AM Punkt (`_frontAm`, ~2 500 Zeilen WGSL) bis zum Rand der Wolke `hoeheM ÷ hor[0]` und hinter den letzten Vorhang (welt-licht.js
    // `frontKarteHaelt`, der Nerv). Bis hier entrollte die Kuppel `_frontAm` je Pixel und Bild einmal für die Wolke und einmal je
    // Stück des Regens — 3,6 ms der OMEN für die Kuppel. Sie hängt an der Karte der Luft (`K.front`) und malt in ihrem Takt (Auge
    // 20 m, Uhr `zugS`, Deckung); die Luft-Karte malt neu, sobald die Front-Karte entsteht (`K.auge = null`). → { rt, pass, RF, U }
    _frontKarte() {
        const K = this._luftKarte();
        if (K.front) return this._karteZiel(K.front);
        const T = THREE.TSL;
        const WL = __weltLicht;
        const U = K.U;
        const HG =
            AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
        const WS = AnazhRealm.WOLKEN_SCHICHT;
        const RF = WL.frontKarteReichweite(WS.hoeheM, HG.hor[0], K.V, WS.regen.schraeg);
        const [fb, fh] = WL.FRONT_KARTE;
        const riss = WL.frontKarteHaelt(RF);
        if (riss) this._bruchMelden("FRONT-KARTE (stamm/bild-himmel.js `_frontKarte`, A173): " + riss);
        const rtF = new THREE.RenderTarget(fb, fh, {
            type: THREE.HalfFloatType,
            depthBuffer: false,
            generateMipmaps: false,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
        });
        rtF.name = rtF.texture.name = "front-karte";
        rtF.texture.wrapS = THREE.RepeatWrapping;
        rtF.texture.wrapT = THREE.ClampToEdgeWrapping;
        const passF = AnazhRealm._schirmDreieck(
            () =>
                T.Fn(() => {
                    const az = T.uv()
                        .x.mul(2 * Math.PI)
                        .sub(Math.PI);
                    const D = T.uv().y.mul(T.uv().y).mul(RF);
                    return T.vec4(this._frontAm(U.auge.xz.add(T.vec2(T.cos(az), T.sin(az)).mul(D))), 0, 1);
                })(),
            "front-karte"
        );
        K.front = { rt: rtF, pass: passF, RF, U };
        K.auge = null;
        return this._karteZiel(K.front);
    }
    // DER LESER DER FRONT-KARTE: die Front am Ort `wp` der Welt (vec2, TSL) → vec2(Deckung, Regen), EIN Griff statt `_frontAm`;
    // der Weg zählt vom Auge, an dem die Karte gemalt wurde. Vor dem ersten Malen die Deckung des Spielers ohne Regen
    _frontKarteLies(wp) {
        const T = THREE.TSL;
        const K = this._frontKarte();
        const v = wp.sub(K.U.auge.xz);
        const q = T.vec2(
            T.atan(v.y, v.x)
                .mul(0.5 / Math.PI)
                .add(0.5),
            T.sqrt(T.clamp(T.length(v).div(K.RF), 0, 1))
        );
        return T.mix(T.vec2(K.U.deckung, 0), T.texture(K.rt.texture, q).level(0).xy, K.U.aktiv);
    }

    // DER TAKT DER KARTE DER LUFT (je Bild, vor dem Wurf der Wolke): neu gemalt, wenn das Auge 20 m weiter ist (die Karte tastet
    // die Front je Stück, `regen.stueckM`), σ der Luft um 1 % anders, die Bild-Uhr `zugS` weiter oder die Deckung eine andere. DER NERV: malt die Pipeline
    // nicht (im Vorbau) und wandert das Auge weiter als ein halbes Stück vom Ort der Karte (welt-licht `luftKarteHaelt`), liest
    // jeder Stoff die Front am falschen Ort — `_bruchMelden` nennt den Abstand, einmal je Riss.
    _luftKarteTakt() {
        const st = this.state;
        const rend = st.renderer;
        const u = st.skyboxUniforms;
        const cam = st.camera;
        if (!u || !rend || rend._isHeadlessNull || !st.rendererReady || !cam || !st.luft) return;
        const K = this._luftKarte();
        const p = cam.position;
        const t = u.time.value;
        const c = u.cloudCover.value;
        const sigma = this._luftSigma(p.y, st.luft.U);
        K.U.deckung.value = c;
        const gleich =
            K.auge &&
            Math.hypot(p.x - K.auge[0], p.z - K.auge[2]) < 20 &&
            Math.abs(sigma - K.sigma) <= 0.01 * K.sigma &&
            K.deckung === c &&
            Math.abs(t - K.zeit) < AnazhRealm.WOLKEN_SCHICHT.zugS;
        if (gleich) return;
        K.U.auge.value.copy(p);
        K.U.sigma.value = sigma;
        if (!this._atmoZeichne(K.pass, K.rt) || (K.front && !this._atmoZeichne(K.front.pass, K.front.rt))) {
            const riss = K.auge && __weltLicht.luftKarteHaelt(K.auge[0], K.auge[2], p.x, p.z);
            if (riss && !K.bruch) this._bruchMelden(`luft-karte (bild-himmel _luftKarteTakt, A160): ${riss}`);
            K.bruch = !!riss;
            return; // die Pipeline im Vorbau: der nächste Takt malt
        }
        K.auge = [p.x, p.y, p.z];
        K.sigma = sigma;
        K.zeit = t;
        K.deckung = c;
        K.bruch = false;
        K.malZahl++;
        K.U.aktiv.value = 1;
    }

    // DER LESER DER KARTE: die Front der Luft auf dem Weg `v` vom Auge (vec3, ein TSL-Knoten) → vec2(Deckung, Regen) mit EINEM
    // Griff; vor dem ersten Malen die Deckung des Spielers ohne Regen.
    _luftFront(v) {
        const T = THREE.TSL;
        const K = this._luftKarte();
        const q = T.vec2(
            T.atan(v.z, v.x)
                .mul(0.5 / Math.PI)
                .add(0.5),
            T.sqrt(T.clamp(T.length(v.xz).div(K.V), 0, 1))
        );
        return T.mix(T.vec2(K.U.deckung, 0), T.texture(K.rt.texture, q).level(0).xy, K.U.aktiv);
    }

    // DER SATZ DER UNIFORMEN ÜBERLEBT DEN NEUBAU DER KNOTEN (`_luftFaden`, fernost5 7.12.): Feld, Panorama, Schacht und Takt lesen
    // dieselben Uniforms — ein Satz, der schon steht (ein heißer Tausch), nimmt neue Glieder in sich auf, jeder Leser behält seine
    // Bindung (wie `_frontUniformen`)
    _luftSatz() {
        const st = this.state;
        const T = THREE.TSL;
        const L = AnazhRealm.LUFT;
        const klar = this._luftBeta(AnazhRealm.WEATHER_FIELD.sunny);
        const satz = {
            beta: () => T.uniform(klar),
            spektrum: () => T.uniform(this._luftSpektrum(klar, null, new THREE.Vector3())),
            hoehe: () => T.uniform(L.skalenHoeheM),
            // DIE TEILUNG DER LUFT (werkzeug2 11.12., B14d): der Anteil der Rayleigh-Streuung an β·s je Kanal und ihre Skalenhöhe
            // (`rayleighH` des Gesetzes, 8 km) — der Rest (Dunst, Tropfen) trägt `hoehe` (1 km); unter Wasser ist der Anteil 0
            anteilR: () => T.uniform(this._luftAnteil(klar, null, new THREE.Vector3())),
            hoeheR: () => T.uniform(this._atmoGesetz().rayleighH),
            // der Rahmen der Stoffe: 1/(2R), wo die Szene auf einer echten Kugel steht (Studio kimm), sonst 0 — die Probe hebt sich um d²/2R
            // auf ihre Höhe über dem Meer wie das Panorama der Welt (bild-sicht `punktKugel`)
            kruemm: () => T.uniform(0),
            bezugY: () => T.uniform(0),
            farbe: () => T.uniform(new THREE.Color(0, 0, 0)),
            unterWasser: () => T.uniform(0),
            spiegelY: () => T.uniform(0),
            abfall: () => T.uniform(new THREE.Vector3(0, 0, 0)),
            // die optische Tiefe des Wegs zur Sonne am Boden je Art (Rayleigh, Mie; Leuchtdichte) — `_luftSonneTakt`
            sonneR: () => T.uniform(0),
            sonneM: () => T.uniform(0),
        };
        const U = st.luftUniformen || {};
        for (const [k, neu] of Object.entries(satz)) if (!(k in U)) U[k] = neu();
        st.luftUniformen = this._uniformHeimatTeilen(U);
        return st.luftUniformen;
    }

    _luftEnsure() {
        const st = this.state;
        // ein Satz aus dem Buch vor einem heißen Tausch nimmt die neuen Glieder auf, bevor ein Faden (Kuppel vor Luft) sie liest
        if (st.luft) return st.luft.U.kruemm ? st.luft : ((st.luft.U = this._luftSatz()), st.luft);
        if (typeof THREE === "undefined" || !st.scene) return null;
        const T = THREE.TSL;
        // Die Luft ist Pflicht jeder Szene: fehlen die TSL-Organe, ist der Vendor alt — laut, nie ein stiller Klar-Himmel
        // ohne Luft (und ohne Feld-Pass, der dieselben Knoten liest).
        if (!T || !T.output || !T.Fn || !T.uniform || !T.positionWorld || !T.cameraPosition)
            throw new Error("Die Luft: THREE.TSL trägt output/Fn/uniform/positionWorld/cameraPosition nicht (Vendor)");
        const A = this._atmoLutBau();
        const U = this._luftSatz();
        const HG =
            AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
        // DIE SCHICHTEN DER LUFT (werkzeug2 11.12., B14d; Hillaire 2020: Rayleigh H 8 km, Mie 1,2 km je Art; wolken-core `luftTiefe`): je
        // Art ihre Dichte e^{−(y−y0)/H}, gemischt mit dem Anteil der Rayleigh-Streuung je Kanal (`anteilR`). Bis hier trug die ganze
        // Extinktion die Höhe des Dunsts (1 km): aus 10 km an den Boden in 211 km τ 1,52 statt 2,67, der dunkle Boden schien zu 22 % durch.
        const dichte = (y) => {
            const dy = y.sub(U.bezugY);
            const m = T.exp(dy.div(U.hoehe).negate());
            return U.anteilR.mul(T.exp(dy.div(U.hoeheR).negate()).sub(m)).add(m);
        };
        // die Probe im Rahmen der Welt: gehoben um d²/2R, wo die Stoffe auf einer echten Kugel stehen (`kruemm`; die Welt 0)
        const gehoben = (auge, punkt) => {
            const w = punkt.xz.sub(auge.xz);
            return punkt.add(T.vec3(0, w.dot(w).mul(U.kruemm), 0));
        };
        // DER WEG HÄNGT DURCH (werkzeug2 12.12., B14e; Chapman 1931, Schüler 2012 „Chapman grazing incidence“; wolken-core `luftTiefe`):
        // die Gerade im Raum sinkt über der Kugel auf ihre Höhe yA + f·(Δy − c) + f²·c, c = w²/2R — je Schicht ∫₀¹ e^{E−pf−qf²} df
        // geschlossen über erfcx (Abramowitz & Stegun 7.1.26). Die Gerade auf der Höhe hielt aus 10 km an der Kimm (357 km) τ 1,19
        // statt 1,47, aus 100 m 2,75 statt 3,91: der dunkle Boden schien durch, die Kimm sprang (Boden ÷ Himmel 0,87).
        const bogen = T.float(0.5).div(A.U.RG.mul(1000));
        const erfcx = (x) => {
            const t = T.float(1).div(x.mul(0.3275911).add(1));
            const nah = t.mul(t.mul(t.mul(t.mul(t.mul(1.061405429).sub(1.453152027)).add(1.421413741)).sub(0.284496736)).add(0.254829592)); // prettier-ignore
            const i = T.float(1).div(x.mul(x));
            const fern = T.float(1)
                .sub(i.mul(0.5))
                .add(i.mul(i).mul(0.75))
                .sub(i.mul(i).mul(i).mul(1.875))
                .div(x.mul(1.7724539));
            return T.select(x.greaterThan(2.5), fern, nah);
        };
        const erf = (x) => {
            const a = x.abs();
            return T.sign(x).mul(T.float(1).sub(erfcx(a).mul(T.exp(a.mul(a).negate()))));
        };
        // ∫ Dichte längs des Wegs ÷ Weg für EINE Schicht der Höhe H; q = c/H < 1e-3 (unter 4 km im Dunst): die Gerade, um q/3 gemindert
        const schicht = (auge, vy, c, H) => {
            const E = auge.y.sub(U.bezugY).div(H).negate();
            const p = vy.sub(c).div(H);
            const q = c.div(H);
            const klein = p.abs().lessThan(1e-3);
            const pSicher = T.select(klein, T.float(1e-3), p);
            const gerade = T.select(
                klein,
                T.float(1).sub(p.mul(0.5)),
                T.float(1).sub(T.exp(pSicher.negate())).div(pSicher)
            )
                .mul(T.float(1).sub(q.div(3)))
                .mul(T.exp(E));
            const s = T.sqrt(T.max(q, 1e-3));
            const u0 = p.div(s.mul(2));
            const u1 = u0.add(s);
            const k = T.float(0.8862269).div(s);
            const ende = E.sub(p).sub(q); // −(yP − y0)/H: der Punkt
            const steigt = T.exp(E)
                .mul(erfcx(u0.max(0)))
                .sub(T.exp(ende).mul(erfcx(u1.max(0))));
            const sinkt = T.exp(ende)
                .mul(erfcx(u1.negate().max(0)))
                .sub(T.exp(E).mul(erfcx(u0.negate().max(0))));
            const tal = T.exp(T.min(E.add(u0.mul(u0)), 80)).mul(erf(u1).sub(erf(u0)));
            const haeng = k.mul(T.select(u0.greaterThanEqual(0), steigt, T.select(u1.lessThanEqual(0), sinkt, tal)));
            return T.select(q.lessThan(1e-3), gerade, haeng);
        };
        const faktor = T.Fn(([auge, punkt]) => {
            const v = gehoben(auge, punkt).sub(auge);
            const d = v.length();
            const c = v.xz.dot(v.xz).mul(bogen);
            const m = schicht(auge, v.y, c, U.hoehe);
            const weg = U.anteilR.mul(schicht(auge, v.y, c, U.hoeheR).sub(m)).add(m);
            const tau = U.beta.mul(U.spektrum).mul(weg).mul(d);
            return T.vec3(1).sub(T.exp(tau.negate()));
        });
        // DIE IN-STREUUNG ist der Himmel selbst (D3): die Himmels-Sicht der EINEN Atmosphäre in Blickrichtung — zur Sonne hin
        // trägt sie die Mie-Keule des Aerosols aus der Phase (g des Gesetzes), am Horizont das Blau der Rayleigh-Streuung;
        // ein Blick unter den Horizont (auf das Gelände) liest den Horizont-Himmel (die In-Streuung längs eines langen
        // Wegs). Unter Wasser trägt `farbe` das Medium der Kamera.
        // DER LUFTSCHATTEN (ferne.K4; Hillaire 2020 „shadowed in-scattering“, UE/Frostbite Sky Atmosphere): wo die Luft zwischen
        // Auge und Punkt im Schatten des Grats liegt, streut die Sonne dort nicht hinein — nur Himmel und Mond (die Mehrfach-
        // streuung). Der Strahl liest die EINE Horizont-Karte (`_horizontSicht`) an `luftProben` Punkten, je Punkt gewogen mit
        // seinem Beitrag zur In-Streuung (der Abschnitt um ihn, Beer-Lambert exakt, dieselbe Extinktion wie `faktor`); die Farbe
        // verliert davon den Anteil der einfachen Streuung der Sonne (`himmelEinfach`, Alpha der Himmels-Sicht). Wo die Karte
        // ruht (ohne Gitter, unter dem Horizont), ist ihre Sicht 1; ohne Schatten-Karte des Renderers (kienspan) baut kein
        // Programm den Luftschatten (`_wirftImStoff`).
        // EINE Schleife (wie `falte` des Fels-Gesetzes, K17-3): der Zustand (τ, Summe, Licht) lebt in Variablen, je Durchlauf
        // EINE Abtastung der Karte — ausgeschrieben stand der Strahl achtmal in jedem Stoff (Boden der Bühne S0: +8 060 Zeichen
        // WGSL, das Programm 122 088 über der Decke 100 000).
        // DIE SONNE IN DER HÖHE DER PROBE (Hillaire 2020 „Aerial Perspective“: je Probe des Strahls der Durchlass zur Sonne): die
        // Himmels-Sicht trägt die einfache Streuung der Sonne in der Höhe ihrer Tafel (`hKm`, das Auge der letzten Anwendung des
        // Tags) — die Luft in anderer Höhe bekommt am Abend eine andere Sonne (bei 5° am Boden Durchlass 0,068, in 1,5 km 0,96).
        // Jede Probe trägt den Durchlass in ihrer Höhe gegen den der Tafel (Leuchtdichte): tiefer streut die Luft am Abend weniger
        // Sonne, höher mehr (der Dunst um ferne Gipfel); mittags ist der Weg zur Sonne in jeder Höhe kurz. Der Weg trägt je Art der
        // Luft ihre optische Tiefe am Boden (`sonneR`, `sonneM` — die Rechnung der Transmittance-Tafel, `_luftSonneTakt`), mit
        // ihrer Dichte in der Höhe skaliert (die Skalenhöhen der EINEN Atmosphäre): keine Tafel im Stoff, der Ring-Stoff trägt 16
        // von 16 Texturen (mit ihr band er 17, die Pipeline fiel).
        const tauSonne = (hKm) =>
            U.sonneR.mul(T.exp(hKm.div(A.U.HR).negate())).add(U.sonneM.mul(T.exp(hKm.div(A.U.HM).negate())));
        const luftSicht = T.Fn(([auge, punkt]) => {
            const n = AnazhRealm.HORIZONT_KARTE.luftProben;
            const v = gehoben(auge, punkt).sub(auge).toVar();
            const b = U.beta.mul(U.spektrum.y).mul(v.length().div(n)).toVar();
            const inTafel = tauSonne(A.U.hKm).toVar();
            const c = v.xz.dot(v.xz).mul(bogen).toVar(); // der hängende Weg wie `faktor`: die Probe sinkt um (f − f²)·c
            const [tau, summe, licht] = [T.float(0).toVar(), T.float(0).toVar(), T.float(0).toVar()];
            T.Loop(n, ({ i }) => {
                const f = T.float(i).add(0.5).div(n);
                const p = auge
                    .add(v.mul(f))
                    .sub(T.vec3(0, f.sub(f.mul(f)).mul(c), 0))
                    .toVar();
                const dtau = b.mul(dichte(p.y).y).toVar();
                // DER ANTEIL DES ABSCHNITTS exakt nach Beer-Lambert: e^{−τ}·(1 − e^{−Δτ}) = e^{−τ}·Δτ·φ(Δτ), φ(x) = (1 − e^{−x})/x,
                // x→0: 1 − x/2 (wie `fk`); die Summe ist 1 − e^{−τ}. Die Mittelpunkt-Regel Δτ·e^{−τ−Δτ/2} fiel in dichter Luft unter
                // die Klemme der Summe (1e-12, ab Δτ ≈ 63 je Abschnitt): die Sicht 0, die Luft verlor ihre ganze einfache Streuung
                // der Sonne (Radeon, Mittag, Genesis-Hügel: In-Streuung sRGB 93/101/92 bei β 1 gegen 130/139/129 bei β 0,05) — die
                // Luft-Linse (Schuss β 1) las den Himmel ohne Sonne: Koschmieder T/T_soll −7,98…8,37, Restkontrast am Rand 38–72 %.
                const phi = T.select(
                    dtau.lessThan(1e-3),
                    T.float(1).sub(dtau.mul(0.5)),
                    T.float(1).sub(T.exp(dtau.negate())).div(T.max(dtau, 1e-3))
                );
                const w = T.exp(tau.negate()).mul(dtau).mul(phi).toVar();
                const sonne = T.exp(inTafel.sub(tauSonne(T.max(p.y.sub(U.bezugY).mul(0.001), 0.001))));
                tau.addAssign(dtau);
                summe.addAssign(w);
                licht.addAssign(w.mul(this._horizontSicht(p)).mul(sonne));
            });
            return licht.div(T.max(summe, 1e-12));
        });
        // die Himmels-Sicht EINMAL je Blick (`himmelTexel`): Farbe und Anteil der Sonne lesen denselben Texel; den Luftschatten
        // baut nur ein Programm, dessen Renderer Schatten zeichnet (`_wirftImStoff` — unter kienspan ruht die Karte)
        // `sicht` ist der Luftschatten des Strahls (`luftSicht`); wer ihn reicht, entscheidet, WO er gerechnet wird.
        // DIE LUFT UNTER DER DECKE (fernost5 7.12., die EINE Größe der Kuppel: welt-licht `luftUnterDecke`): die Luft streut nur das
        // Licht, das sie trifft — unter der Decke (Deckung c) das ihrer Unterseite (Bohren 1987: unter der geschlossenen Regen-Decke
        // T ÷ (1 − A(1 − T)), Nimbostratus τ 100–300, Stephens 1978), durch die Lücken (1 − c) das des klaren Himmels. `hier` ist die
        // Front über der Luft zwischen Auge und Punkt (`_frontAm` in der Mitte des Wegs → vec2(Deckung, Regen)). Bis hier streute die
        // Luft der Stoffe auch unter der Regen-Decke den KLAREN Himmel mit dem Hof der Sonne: Gelände und Horizont lagen im Regen unter
        // einem hellen Schleier, die Kuppel darüber schieferdunkel (Nami, Sicht der Referenz Foggdam, a67ebbfa16)
        // Das Licht auf der Wolke hängt an keinem Ort (welt-licht `wolkeLicht`): es steht an den Ecken jedes Stoffs und Passes, exakt —
        // im Fragment bänden seine Tafeln (Durchlass, Himmels-Sicht) Texturen, die der Ring-Stoff nicht trägt (16 von 16)
        // DIE FRONT DER LUFT IST DIE KARTE (`_luftFront`, A160): die Front längs des ganzen Wegs, gewogen mit der Streuung, EIN Griff
        // je Ecke — bis A160 der Schwerpunkt der Streuung (ein Punkt bei ≈ 5 km, ferne1 8.12.), davor die Mitte des Wegs
        const frontDerLuft = (auge, punkt) => this._luftFront(punkt.sub(auge));
        const lichtDecke = T.varying(__weltLicht.wolkeLicht(A), "vLuftDecke");
        // DIE FERNE LUFT TRÄGT DEN HIMMEL ÜBER DER KIMM (werkzeug2 11.12., B14c; Hoffman & Preetham 2002: L = L0·F_ex + L_in, für
        // τ → ∞ geht L gegen L_in(∞) — die In-Streuung eines unendlich langen Wegs in dieser Richtung, das ist der Himmel an der
        // Kimm, Bruneton & Neyret 2008): die Richtung der Farbe klemmt an der Kimm der Tafel (`horizontEl`, −acos(R/(R+h)):
        // 10 km −3,2°, 2 m −0,05°), nicht an 0°. Bis hier las der ferne Boden aus 10 km den Himmel waagrecht — 3,2° über der
        // Kimm, blauer und dunkler als das helle Band über ihr (Studio kimm: Zug 2 nur `himmelFarbe` = Zug 1, Schatten und Decke
        // trugen 0) —, die Kimm stand als dunkle Kante unter einem hellen Himmel. Die Richtung hängt NICHT an der Trübe: L_in(∞)
        // ist eine Größe der Richtung allein, die Länge des Wegs trägt nur das Gewicht 1 − F_ex (`faktor`, die Mischung unten);
        // `sicht` ist der Luftschatten des Strahls, keine Trübe (R2 las ihn als 1 − F_ex: sonnige Luft hat sicht ≈ 1, die Klemme
        // fiel auf 0° zurück, Kimm-Farbe ΔE00 6,26 → 14,18). Am Boden (2 m) liegt die Kimm 0,05° unter der Waagrechten: naher
        // Boden liest den Himmel wie bisher.
        const kimmBlick = (dir) => {
            const el = T.max(T.asin(T.clamp(dir.y, -1, 1)), A.horizontEl()).toVar();
            const xz = T.vec2(dir.x, dir.z).toVar();
            const quer = xz.div(T.max(xz.length(), 1e-6)).mul(T.cos(el));
            return T.vec3(quer.x, T.sin(el), quer.y);
        };
        const farbeMit = T.Fn(([auge, punkt, sicht, hier]) => {
            const blick = kimmBlick(punkt.sub(auge).normalize()).toVar();
            const tx = A.himmelTexel(blick).toVar();
            const schatten = this._wirftImStoff(
                T.float(1).sub(A.himmelEinfach(blick, tx).mul(T.float(1).sub(sicht))),
                T.float(1)
            );
            const klarLicht = A.himmelFarbe(blick, tx).mul(schatten);
            // DIE DECKE TRÄGT NUR DIE LUFT UNTER IHR (werkzeug2 12.12., B14e; wolken-core `LUFT_GLIED.deckAnteil`, Bohren 1987): die
            // Deckung `hier.x` gilt nur für den Teil der optischen Tiefe unter der Decke; sie hängt nach der Regel der Kuppel `hoeheM`
            // über dem Auge, solange es unter ihr steht, sonst `hoeheM` über dem Meer. Am Boden liegt der Weg ganz unter ihr (Anteil 1:
            // das Bild bleibt); aus 10 km trägt der Boden an der Kimm das Licht des Himmels über der Decke (Anteil ≈ 0,2)
            const W = __weltLicht.WOLKEN_SCHICHT;
            const hAuge = A.U.hKm.mul(1000);
            const unter = T.float(1).sub(T.smoothstep(W.hoeheM, W.hoeheM + W.dickeM, hAuge));
            const yD = auge.y.sub(hAuge).add(W.hoeheM).add(hAuge.mul(unter));
            const lo = T.min(auge.y, punkt.y).toVar();
            const hi = T.max(T.max(auge.y, punkt.y), lo.add(1));
            const m = T.clamp(yD, lo, hi);
            const saeule = (a, b, H) =>
                T.exp(a.sub(U.bezugY).div(H).negate())
                    .sub(T.exp(b.sub(U.bezugY).div(H).negate()))
                    .mul(H);
            const teil = (a, b) =>
                U.anteilR.y.mul(saeule(a, b, U.hoeheR).sub(saeule(a, b, U.hoehe))).add(saeule(a, b, U.hoehe));
            const anteil = T.clamp(teil(lo, m).div(T.max(teil(lo, hi), 1e-6)), 0, 1);
            return T.select(
                U.unterWasser.greaterThan(0.5),
                U.farbe,
                __weltLicht.luftUnterDecke(A, HG, T.vec2(hier.x.mul(anteil), hier.y), klarLicht, lichtDecke)
            );
        });
        // der Schirm-Pass (Feld, Panorama, Spiegel) kennt nur das Pixel: sein Strahl rechnet den Luftschatten und die Front dort,
        // einmal je Pixel
        const farbe = T.Fn(([auge, punkt]) => farbeMit(auge, punkt, luftSicht(auge, punkt), frontDerLuft(auge, punkt)));
        // DIE LUFT VOR DEM GEZEICHNETEN (w4-ferne-blau): EINE Mischung je Kanal für jeden Leser — die Stoffe der Szene
        // (`scene.fogNode`, der Fern-Ring darunter), der Feld-Pass und sein Panorama (`imDunst`) und der Spiegel des Wassers;
        // bis dahin setzte jeder Pass `mix(·, farbe, faktor)` selbst zusammen.
        // UNTER WASSER erreicht das Licht des Tags einen Punkt nur durch die Säule über ihm (w12-unterwasser): sein Licht trägt den
        // Durchlass nach Beer-Lambert exp(−kd · Tiefe unter dem Spiegel der Kamera) — derselbe Abfall, den die Farbe des Mediums
        // trägt; bis dahin lag der Grund des Sees in 3,4 m im vollen Mittag (heller als das Wasser vor ihm). Über Wasser
        // ist der Durchlass 1 (dasselbe Bild).
        const durchlass = T.Fn(([punkt]) =>
            T.select(
                U.unterWasser.greaterThan(0.5),
                T.exp(U.abfall.mul(T.max(U.spiegelY.sub(punkt.y), 0.0)).negate()),
                T.vec3(1)
            )
        );
        const mische = T.Fn(([rgb, auge, punkt]) =>
            T.mix(rgb.mul(durchlass(punkt)), farbe(auge, punkt), faktor(auge, punkt))
        );
        // DER LUFTSCHATTEN DER STOFFE STEHT AN DEN ECKEN (w28-horizont-gtx): der Strahl zum Punkt eines Stoffs rechnet seine
        // `luftProben` im Vertex, das Fragment liest ihn als Varying (`vLuftSicht`) — die Größe ist glatt (die gewogene Sicht längs
        // des Strahls, ihre acht Proben stehen an fernen Hängen 600 m auseinander, jede Masche ist feiner). Bis hier lief die
        // Schleife in JEDEM Fragment JEDES Stoffs, auch im verworfenen Texel einer Karte und unter jeder Überdeckung: GTX 1060,
        // Mess-Wiese Ego 1920×1080, gpu-bank — EINE Welt, je Stellung neu gebaut: 8 Proben 34,2 ms, 4: 30,2, 2: 29,1, 1: 28,5
        // (0,8 ms je Probe, die Hälfte der Abruf der Karte: 8 Proben ohne ihn 30,9); ABAB je frischer Boot Kopf 4e2df19b ↔ Ecken:
        // 34,26 · 34,36 ↔ 27,08 · 26,74 ms (−7,4 ms). Der Grat-Himmel daneben (`_horizontHimmel`) kostet dort 1,0 ms.
        // Das Bild bleibt (Schuss der Bühne am Gipfel-Blick 1920×1080, Kopf ↔ Ecken, mittlerer Luma-Abstand von 255): Mittag
        // 0,009 · Sonne 10° 0,030 · Sonne 3,3° 0,018, p99 ≤ 0,9 — zwei Schüsse des Kopfs untereinander 0,010 · 0,015 · 0,010.
        const sichtEcke = T.varying(luftSicht(T.cameraPosition, T.positionWorld), "vLuftSicht");
        // … und die Front über der Luft ebenso (glatt: ihre Muster tragen Kilometer, die Masche ist feiner)
        const frontEcke = T.varying(frontDerLuft(T.cameraPosition, T.positionWorld), "vLuftFront");
        // DIE LUFT JE MISCHART (A155, die Naht der Entwürfe): ein Stoff trägt die Luft so, wie seine Farbe in den Puffer geht —
        // deckend/gerade Alpha mix(Farbe·Durchlass, Luftlicht, f); vormultipliziert (One, 1−αs) Farbe·Durchlass·(1−f) +
        // Luftlicht·f·α, sonst legt die leere Hülle eines Mediums (α 0) das Luftlicht als Kasten auf; additiv (Ziel One) nur
        // Farbe·Durchlass·(1−f), das Luftlicht trägt der Grund dahinter schon (Porter & Duff 1984: vormultiplizierte Farbe
        // C = c·α, „over“ C_s + (1−α_s)·C_d; Luft als Schicht: L = L₀·T + L_luft·(1−T), Koschmieder 1924).
        const mischart = (m) => {
            if (!m || m.blending === THREE.NormalBlending || m.blending === THREE.NoBlending) return "deckend";
            if (m.blending === THREE.AdditiveBlending) return "additiv";
            if (m.blending === THREE.CustomBlending && m.blendDst === THREE.OneFactor) return "additiv";
            if (m.blending === THREE.CustomBlending && m.blendSrc === THREE.OneFactor) return "vormultipliziert";
            return "deckend";
        };
        st.scene.fogNode = T.Fn((builder) => {
            const f = faktor(T.cameraPosition, T.positionWorld);
            const grund = T.output.rgb.mul(durchlass(T.positionWorld));
            const art = mischart(builder && builder.material);
            if (art === "additiv") return T.vec4(grund.mul(T.float(1).sub(f)), T.output.a);
            const luft = farbeMit(T.cameraPosition, T.positionWorld, sichtEcke, frontEcke);
            if (art === "vormultipliziert")
                return T.vec4(grund.mul(T.float(1).sub(f)).add(luft.mul(f).mul(T.output.a)), T.output.a);
            return T.vec4(T.mix(grund, luft, f), T.output.a);
        })();
        st.luft = { U, faktor, farbe, mische };
        return st.luft;
    }

    // Die Luft aus dem Medium der Kamera: die In-Streu-Farbe über Wasser ist der Himmel der EINEN Atmosphäre (`_luftEnsure`);
    // unter Wasser (die KAMERA unter dem Spiegel) trägt dieselbe Extinktion die Wasser-Trübung im Licht des Orts. Die
    // Hemisphäre der Nacht (0,1 × nacht, ihr Boden aus der Aura) fiel in licht-eine-skala: eine Zahl ohne Quelle — die Nacht
    // nimmt ihr Licht aus der Himmels-Umgebung wie jede Stunde.
    _dayNightApplyLuft() {
        // DAS MEDIUM DER KAMERA (W-L-d): unter Wasser ist, wessen AUGE unter dem Spiegel liegt — das der Kamera, nie das
        // des Körpers (bis V18.531: eine Kamera 20 m über dem Ufer zeigte Voll-Bild-Unterwasser, solange die Augen des
        // Körpers in der Ufer-Flut lagen; die Verfolger-Kamera am Seegrund sah klare Luft). Die Kamera-Höhe ist ihr
        // eigener Grund-Bezug: liegt sie unter dem Spiegel, der ihre Spalte füllt, ist sie im Wasser.
        // Urteil und Medium aus EINER Funktion (`_wasserAmAuge`): wo das Auge nass ist, steht sein Medium
        const cam = this.state.camera;
        const amAuge = cam ? this._wasserAmAuge(cam.position.x, cam.position.z, cam.position.y) : null;
        const kameraUnterWasser = !!amAuge;
        this.state.kameraUnterWasser = kameraUnterWasser;
        this._wasserTypTakt();
        const luft = this._luftEnsure();
        if (luft) {
            const L = AnazhRealm.LUFT;
            const U = luft.U;
            U.bezugY.value = Number.isFinite(this.state.waterLevel) ? this.state.waterLevel : 0;
            this._luftSonneTakt(U);
            U.unterWasser.value = kameraUnterWasser ? 1 : 0;
            if (kameraUnterWasser) {
                // Unter Wasser: DIESELBE Formel, Wasser-Trübung ohne Höhen-Abnahme (H → ∞), aus dem EINEN Medium des Wassers
                // (`_wasserMedium` am Ort der Kamera: das Gewässer der Hydrosphäre — Bach, See, Fluss, Meer — und sein Abfluss,
                // die Optik des Gesetzes über der Stoff-Zeile des Wassers, gelaende-core `gewaesserOptik`; bis unter-wasser die
                // Hand-Tafel WASSER_GESETZ.koerper, das Meer im Körper des Sees; bis w13-bach-klar entschied
                // dieser Leser selbst „im Kanal → fluss": Sicht am Bach 1,1 m). Die Farbe ist das Licht in der Tiefe der Kamera
                // unter dem örtlichen Spiegel (`_koerperWasser`, die Wahrheit, die sie eben unter Wasser nannte): Beer-Lambert
                // exp(−kd · Tiefe) × das Tageslicht —
                // die Leuchtdichte des Himmels über dem Wasser (E/π einer waagrechten Normale aus der Umgebung der EINEN Atmosphäre,
                // `_himmelsIrradianz`): mittags unter dem Spiegel hell, mit jedem Meter dunkler und blauer, nachts dunkler als die
                // Nacht darüber. β ist der 550-nm-Kanal der Strahl-Schwächung c (die Sicht des klaren Sees ~8 m, seine Secchi-Tiefe). Bis w12-unterwasser
                // trug die Farbe die festen ersten 0,3 m (Radeon: Szenen-Luma 2,5 m ÷ 0,5 m = 1,24, kein Abfall) und β eine
                // Stamm-Sichtweite von 30 m (`LUFT.unterwasserM`): ein blauer Filter vor klarer Sicht auf Berge und Himmel.
                const p = cam.position;
                const WK = amAuge.medium;
                const tiefe = Math.max(0, amAuge.spiegel - p.y);
                const e = this._himmelsIrradianz();
                const tagesLicht = e ? 0.2126 * e.mitte[0] + 0.7152 * e.mitte[1] + 0.0722 * e.mitte[2] : 0;
                U.farbe.value.setRGB(
                    Math.exp(-WK.kd[0] * tiefe) * tagesLicht,
                    Math.exp(-WK.kd[1] * tiefe) * tagesLicht,
                    Math.exp(-WK.kd[2] * tiefe) * tagesLicht
                );
                U.beta.value = WK.c[1];
                U.hoehe.value = 1e9;
                U.spiegelY.value = p.y + tiefe;
                U.abfall.value.set(WK.kd[0], WK.kd[1], WK.kd[2]);
                luft.wasser = WK;
            } else {
                U.beta.value = this._luftBeta();
                U.hoehe.value = L.skalenHoeheM;
                U.hoeheR.value = this._atmoGesetz().rayleighH;
            }
            // das Spektrum je neuem β und Medium (eine Rechnung des Mediums je Wechsel, nie je Anwendung; unter Wasser je Körper) — und
            // je neuem Gesetz (luft1 9.12.): sein Schlüssel trägt das Glied der Luft, ein getauschter Kern rechnet es im ersten Bild neu
            // (bis hier trug die Welt nach dem Tausch das alte Spektrum, bis das Wetter β bewegte: grün 1,0046 neben dem Gesetz 1)
            const wasser = kameraUnterWasser ? luft.wasser : null;
            const fuer = wasser || U.beta.value;
            const glied = this._luftGlied();
            if (luft.spektrumFuer !== fuer || luft.spektrumGlied !== glied) {
                this._luftSpektrum(U.beta.value, wasser, U.spektrum.value);
                [luft.spektrumFuer, luft.spektrumGlied, luft.ferneFuer] = [fuer, glied, null];
                // DER NERV DER LUFT (ferne2 8.12., welt-licht `luftHaelt`): je neuem β die zwei Gesetze der Luftperspektive — nie
                // klarer als reine Luft, Blau verlischt zuerst; reißt eins, ist es ein Bruch im selben Bild, einmal je Grund
                const grund = wasser ? null : __weltLicht.luftHaelt(U.beta.value, U.spektrum.value.toArray());
                if (grund && luft.bruch !== grund)
                    this._bruchMelden(`LUFT: die Ferne trägt keine Luftperspektive — ${grund} · Täter: stamm/bild-himmel.js (_luftBeta, _luftSpektrum)`, new Error("luft")); // prettier-ignore
                luft.bruch = grund;
                // DER NERV DER TEILUNG (werkzeug2 11.12., wolken-core `teilungHaelt`): der Rayleigh-Teil von β·s·Anteil ist der Kanal des
                // Gesetzes (±1 %), jeder Anteil in 0…1 — ein Anteil von Hand, ein Spektrum ohne seinen Anteil reißen ihn; O(1) je neuem β
                this._luftAnteil(U.beta.value, wasser, U.anteilR.value);
                const R = this._luftGlied();
                const teil = wasser ? null : R.teilungHaelt(this._atmoGesetz(), U.beta.value, U.spektrum.value.toArray(), U.anteilR.value.toArray(), this._luftErde()); // prettier-ignore
                if (teil && luft.teilBruch !== teil)
                    this._bruchMelden(`TEILUNG: die Schichten der Luft folgen nicht aus dem Gesetz — ${teil} · Täter: stamm/bild-himmel.js (_luftAnteil, _luftSpektrum)`, new Error("teilung")); // prettier-ignore
                luft.teilBruch = teil;
            }
            // der Nerv der Ferne je neuem Paar (β, Wetter) — nie unter Wasser
            const wf = wasser ? null : this._weatherFieldFor();
            if (wf && (luft.ferneFuer !== U.beta.value || luft.ferneFog !== wf.fog || luft.ferneRain !== wf.rain)) {
                [luft.ferneFuer, luft.ferneFog, luft.ferneRain] = [U.beta.value, wf.fog, wf.rain];
                const ferne = this._ferneTraegtLuft(U.beta.value, U.spektrum.value.toArray(), wf);
                if (ferne && luft.ferneBruch !== ferne.slice(0, 7))
                    this._bruchMelden(`FERNE: die Luft im Bild folgt nicht aus β und s — ${ferne} · Täter: stamm/bild-himmel.js (_dayNightApplyLuft, _luftBeta, _luftSpektrum)`, new Error("ferne")); // prettier-ignore
                luft.ferneBruch = ferne && ferne.slice(0, 7);
            }
        }
        // Unterwasser-Pass: das Wasser rendert als einseitige Oberseite (BackSide + Top-Cull) → von unten
        // fehlte die Decke. Liegt die Kamera unter Wasser, wird das EINE geteilte Wasser-Material
        // DoubleSide, beim Auftauchen zurück BackSide (von oben unverändert).
        const hsm = this.state.hydroSurfaceMaterial;
        if (hsm) {
            const wantSide = kameraUnterWasser ? THREE.DoubleSide : THREE.BackSide;
            if (hsm.side !== wantSide) hsm.side = wantSide;
        }
    }

    // DIE LUFT UND DIE NÄSSE DER WELT FÜR DAS STUDIO (studio8 7.12., Wort des Schöpfers 13:15: „tragen den selben himmel und licht wie
    // die welt?“; Band: Unreal Engine 5 — Exponential Height Fog und die globale Nässe (Material Parameter Collection) erbt jede Ebene
    // aus DEMSELBEN Zustand der Szene, kein Vorschau-Nebel daneben): die Welt reicht mit ihrer Heimat den Stand ihrer Luft — β des
    // Wetters am Bezug (`_luftBeta`), sein Spektrum, die Skalenhöhe, der Weg zur Sonne je Art der Luft (`_luftSonneTakt`) — und ihrer
    // Nässe (der Film `naesse`, der Trocken-Weg, der Regen; EIN Schreiber `_naesseTakt`). Bis hier stand das Haus im Studio im Regen
    // hell und trocken ohne Luft davor, in der Welt dunkel-nass hinter dem Dunst.
    _luftStand() {
        const luft = this._luftEnsure();
        const beta = this._luftBeta();
        const U = this._ensureAtmoUniforms();
        return {
            beta,
            spektrum: this._luftSpektrum(beta, null, new THREE.Vector3()).toArray(),
            hoehe: AnazhRealm.LUFT.skalenHoeheM,
            sonneR: luft ? luft.U.sonneR.value : 0,
            sonneM: luft ? luft.U.sonneM.value : 0,
            naesse: U.naesse.value,
            weg: U.naesseWeg.value,
            regen: U.regen.value,
        };
    }

    // … und der Wirt einer Bühne nimmt ihn (worlds/huelle `luftLegen`): DIESELBE Luft (`_luftEnsure`: `scene.fogNode` jedes Stoffs der
    // Bühne) über den Tafeln der Bühne (`tafeln`, welt-licht `buehne` — derselbe Baustein `atmoTafeln` wie die der Welt: neue Tafeln
    // bauen die Knoten neu), unter ihrer Deckung, und DIESELBE Nässe im Stoff (`_naesseImStoff` liest `naesse` · `naesseWeg` · `regen`).
    // Der Bezug der Luft ist der Grund der Bühne (y 0). Fail-closed: ein Stand, der nicht ganz aus Zahlen ist, bricht laut.
    _luftDerWelt(s, tafeln, deckung) {
        const st = this.state;
        const zahlen = s && Array.isArray(s.spektrum) && s.spektrum.length === 3 ? [s.beta, s.hoehe, s.sonneR, s.sonneM, s.naesse, s.weg, s.regen, ...s.spektrum] : [NaN]; // prettier-ignore
        if (!zahlen.every(Number.isFinite) || !tafeln)
            throw new Error(
                "DIE LUFT DER WELT: der Stand { beta, spektrum [3], hoehe, sonneR, sonneM, naesse, weg, regen } aus Zahlen über den Tafeln der Bühne, nie " +
                    JSON.stringify(s)
            );
        // neue Tafeln oder ein neuer Text der Luft (ein Tausch dieses Buchs) bauen ihre Knoten neu; der Satz der Uniformen bleibt
        if (st.atmoLut !== tafeln || st.luftGesetz !== this._luftEnsure)
            [st.atmoLut, st.luft, st.luftGesetz] = [tafeln, null, this._luftEnsure];
        if (Number.isFinite(deckung)) this._himmelUniformen().cloudCover.value = deckung;
        const U = this._luftEnsure().U;
        U.beta.value = s.beta;
        U.spektrum.value.fromArray(s.spektrum);
        U.hoehe.value = s.hoehe;
        // die Teilung ist eine Funktion von β und Gesetz (`_luftAnteil`), nie ein getragener Wert: der Stand einer älteren Welt trägt sie nicht
        this._luftAnteil(s.beta, null, U.anteilR.value);
        U.hoeheR.value = this._atmoGesetz().rayleighH;
        U.bezugY.value = 0;
        U.unterWasser.value = 0;
        U.sonneR.value = s.sonneR;
        U.sonneM.value = s.sonneM;
        const A = this._ensureAtmoUniforms();
        A.naesse.value = s.naesse;
        A.naesseWeg.value = s.weg;
        A.regen.value = s.regen;
    }

    // Das Wasser-Material (hydroSurfaceMaterial für Meer/Fluss/See) folgt der
    // Tag-Nacht-Sprache: uSunDir + uLight (die Luft legt `scene.fogNode` auf). `lightDir` ist der AKTIVE
    // Himmelskörper (vom Aufrufer _applyDayNightToScene) → der Glitzer folgt tags der Sonne, nachts dem Mond.
    _dayNightApplyWaterMaterials(lightDir) {
        if (!this.state.directionalLight) return;
        const dl = this.state.directionalLight;
        // das Licht des Himmelskörpers selbst, in der EINEN Skala: bis licht-eine-skala hielt ein Boden 0,22 den Glitzer der
        // Nacht — im Mondlicht (0,26 lx) das 13 000-Fache, ein weißer Fleck auf jedem Wasser (GTX 1050, Dorf, 00 Uhr)
        const lightVal = dl.intensity;
        // Das Licht des Orts für Körper und Schaum ist das Licht der Welt (`_weltLicht`): sein Schreiber folgt der Uhr sofort
        this._weltLichtTakt();
        // Die Uniforms leben in state.hydroSurfaceUniforms.
        const applyToTSL = (uniforms) => {
            if (!uniforms) return;
            this._wasserLichtTakt(lightDir, lightVal, dl.color);
            // DAS EIS (stoffe.K3): die Linien des Gesetzes je Knoten der Säule (`_eisLinien`) — dieselben, die den Körper tragen
            if (uniforms.eisNull) {
                const E = this._eisLinien();
                uniforms.eisNull.value.fromArray(E.null);
                uniforms.eisVoll.value.fromArray(E.voll);
                uniforms.eisMeer.value.set(E.wl, E.meer); // das Meer: Spiegel und Dicke (B18, `meerEis`)
                uniforms.eisSchnee.value.fromArray(this._eisSchneeBand());
                // die Zunge der Saat (`_schneeZungeTafel`): ein Sprung in eine andere Lage schreibt ihre Perm-Tafel im selben Takt
                if (this._schneeZungeTex) this._schneeZungeTafel();
            }
        };
        applyToTSL(this.state.hydroSurfaceUniforms);
    }

    // DER WIND AM WASSER (C61 platz6 11.12.): der EINE Schreiber von Wind und Kräuseln jedes Wasser-Stoffs, je Bild der Welt (Takt des
    // Himmels) und der Bühne (`_buehneBild` — sie trägt kein Richtungs-Licht, der Takt des Himmels kehrt dort vor dem Wasser um: bis
    // C61 stand ihr Wind auf 0,06, ihr Kräuseln auf dem Regler 0,65). Der Wind am Auge (`_windAt`): `staerke` (0 … 1) für Dünung und
    // Glitzer, `ms` für das Kräuseln (`kraeuselAusWind`, Cox & Munk 1954)
    // DIE SONNE AM WASSER (C61 platz6/platz7 11.12.): der EINE Schreiber von Richtung, Licht und Farbe des aktiven Himmelskörpers jedes
    // Wasser-Stoffs, je Bild der Welt (das Richtlicht der Welt) und der Bühne (`_buehneBild`, ihr Richtlicht `L.sonne` an `L.richtung`).
    // Bis hier stand der See der Bühne auf der Vorgabe (Sonne 0,577 · Licht 1): Fresnel R(80°) gemessen 0,001 (Schlick 1994, n 1,333: 0,40)
    _wasserLichtTakt(richtung, licht, farbe) {
        const U = this.state.hydroSurfaceUniforms;
        if (!U) return;
        if (U.sunDir) U.sunDir.value.copy(richtung);
        if (U.light) U.light.value = licht;
        if (U.sunCol) U.sunCol.value.copy(farbe);
        this._wasserWindTakt();
    }

    _wasserWindTakt() {
        const U = this.state.hydroSurfaceUniforms;
        const cam = this.state.camera;
        if (!U || !U.wind || !cam) return;
        const w = this._windAt(cam.position.x, cam.position.z, this._bildZeit);
        U.wind.value = Math.max(0, Math.min(1, w.staerke));
        if (!U.lakeRipple) return;
        const r = AnazhRealm.kraeuselAusWind(w.ms, globalThis.__phytoCore.WIND_FELD.sturmMS);
        if (!AnazhRealm.kraeuselHaelt(w.ms, r))
            this._bruchMelden(
                `DAS KRÄUSELN: ${U.lakeRipple.value} → ${r} bei ${w.ms} m/s (Cox & Munk 1954, unter 0,3 m/s Beaufort 0 still; Täter bild-himmel.js _wasserWindTakt)`
            );
        U.lakeRipple.value = r;
    }

    // [ATMOSPHERE] Sonne + Mond als sichtbare Meshes, gespeist aus _applyDayNightToScene (EINE Quelle).
    // Abstand 380 m (vor der Skybox bei 500 m), sichtbar bei Höhe ≥ 0, Mond gegenüber;
    // emissive-Material leuchtet ohne Licht.
    _updateCelestialBodies(angle, lightMul, achse) {
        const sunDist = AnazhRealm.HIMMEL.koerperAbstandM;
        const sun = this.state.sunMesh;
        const moon = this.state.moonMesh;
        // Himmelskörper folgen der KAMERA, nicht dem Welt-Ursprung: hier nur die RICHTUNG (skyOffset)
        // setzen, `_loopRender` addiert pro Frame camera.position. An absoluten Welt-Positionen stünden sie
        // bei fernem Spieler neben/hinter ihm (vom Terrain verdeckt, Mesh ≠ `sunDir`-Lichtrichtung).
        // die Richtung aus der EINEN Sonnenbahn (`_dayNightSunDirection`, dieselbe wie das Licht) — bis w28-nacht-licht rechneten
        // die Körper ihre Lage in einer eigenen Kopie der Formel
        const dir = this._dayNightSunDirection(angle);
        if (sun) {
            if (!sun.userData.skyOffset) sun.userData.skyOffset = new THREE.Vector3();
            sun.userData.skyOffset.copy(dir).multiplyScalar(sunDist);
            sun.visible = sun.userData.skyOffset.y > -10; // unter Horizont ausblenden
            // Sonne dimmt mit Wetter (rainy = trüber Schein); die Scheibe trägt ihre Leuchtdichte (`HIMMEL.sonneCd` in der
            // EINEN Skala) — sie endet am Deckel des Szenen-Ziels (`_vorBelichtung`), nie an ihrer Quelle. Ihr Ton trägt die Luma 1
            // (`_lichtLinear`, die EINE Norm der Lichtfarbe): die Leuchtdichte steht im Datum, nicht im Ton — bis hier trug der Ton
            // (1, 0,92, 0,7) Luma 0,921, die Scheibe stand bei 1,47·10⁹ statt `sonneCd` 1,6·10⁹ cd/m² (beide über dem Deckel).
            // DIE SONNE DER ZEIT (karte2 planet.kosmos.sterne#1, `_sonnenAnker.sonne`): ihr Winkel wächst mit dem Radius R, ihre
            // Leuchtdichte mit T⁴ = L ÷ R² — dieselbe Epoche, deren L das Licht der Welt trägt (`_atmoE0`)
            const S = this._sonnenAnker ? this._sonnenAnker.sonne : null;
            sun.scale.setScalar(S ? S.R : 1);
            if (sun.material && sun.material.color) {
                const L = (AnazhRealm.HIMMEL.sonneCd / __weltLicht.EINHEIT_LX) * lightMul * (S ? S.L / (S.R * S.R) : 1);
                const ton = this._sonneTon || (this._sonneTon = { farbe: new THREE.Color(1.0, 0.92, 0.7) });
                this._lichtLinear(ton, sun.material.color).multiplyScalar(L);
            }
        }
        if (moon) {
            // der Mond auf seiner Bahn (`_dayNightMoonDirection`, dieselbe wie sein Licht); seine Scheibe liest die Sonne für ihre
            // Phase (die Uniform der Sonne, stamm/dirigent-ankunft.js)
            if (!moon.userData.skyOffset) moon.userData.skyOffset = new THREE.Vector3();
            moon.userData.skyOffset.copy(this._dayNightMoonDirection(angle)).multiplyScalar(sunDist);
            moon.visible = moon.userData.skyOffset.y > -10;
            moon.userData.sonne.value.copy(dir);
            this._mondErdschein(moon.userData.sonne, dir, moon.userData.skyOffset);
        }
    }

    // Himmelskörper pro Render-Frame an die Kamera heften: Weltposition = Kamera + skyOffset.
    // Im `_loopRender` SYNCHRON nach skybox/starField — vor dem Camera-Update gäbe 1 Frame Nachlauf.
    _followCelestialBodies() {
        const cam = this.state.camera;
        if (!cam) return;
        const pin = (obj) => {
            if (obj && obj.userData && obj.userData.skyOffset) {
                obj.position.copy(cam.position).add(obj.userData.skyOffset);
            }
        };
        pin(this.state.sunMesh);
        pin(this.state.moonMesh);
    }

    // DER TAG LÄUFT AN DER WELT-UHR (licht.K1, w28-nacht-licht): timeOfDay = f(Anker, spielZeit) — der Gang der Uhr liest die
    // Spielzeit, die seit seinem letzten Schritt verging (`_uhrSpielZeit`, der Anker; jeder andere Schreiber setzt ihn neu,
    // `_uhrSetzen`), geteilt durch die Tag-Länge. Bis w28-nacht-licht lief er an der Wanduhr (`currentTime`, auf 1 s gekappt), die
    // Welt am Spiel-Takt (auf `TAKT_DECKEL_S` 0,1 s gekappt): unter 250-ms-Takten lief der Tag 2,5-mal so schnell wie Wetter, Leben
    // und Wachstum, und ein Sprung der Welt-Uhr (`_weltUhrNimm`, der Stand, der Mitspieler) ließ die Stunde stehen (+900 s → +0,25 s
    // Tag). Ein Sprung nimmt den Tag jetzt mit, auch über ganze Tage (`_uhrSetzen` zählt sie); `currentTime` drosselt nur die Anzeige.
    tickDayNight(currentTime) {
        const st = this.state;
        const anker = st._uhrSpielZeit;
        st._uhrSpielZeit = st.spielZeit;
        if (!Number.isFinite(anker)) {
            this._applyDayNightToScene();
            return;
        }
        const cycleSeconds = this._kalender().tagS; // der Tag des Kalenders (zeit-ein-kalender)
        // die betrachtete Zeit geht vor UND zurück (A174, die Fahrt): der Himmel ist f(Uhr), er folgt beiden Richtungen
        const dz = st.spielZeit - anker;
        // ein Schritt über eine Sekunde Spielzeit kam nie aus dem Takt des Loops (er trägt höchstens `TAKT_DECKEL_S` je Takt): die
        // Uhr sprang — der Himmel malt neu, der Licht-Pool wählt zur neuen Stunde (wie bei jedem Schreiber außer dem Gang)
        // In der Schau einer Fahrt (A194) springt der Himmel nur, wo SEINE Stunde springt — an ihrem Anfang (und ihr Ende springt
        // die Uhr zurück ins Jetzt): bis hier malte jeder Takt der Fahrt Tafeln und Umgebung sofort neu (12,5 ms je Bild)
        const schau = this._fahrt && this._fahrt.schau != null ? this._fahrt.schau : NaN;
        const schauNeu = Number.isFinite(schau) && this._himmelSchau !== schau;
        this._himmelSchau = schau;
        if (Number.isFinite(schau) ? schauNeu : Math.abs(dz) > 1) {
            this._himmelSprung = true;
            if (this._leuchtPool) this._leuchtPool.t = -Infinity;
        }
        this._uhrSetzen(st.timeOfDay + dz / cycleSeconds, "uhr");
        // Läuft JEDEN Frame, kein Throttle: bei 10 Hz sprang die Beleuchtung in Stufen (ruckelnde Schatten);
        // die Funktion ist billig genug (Color-Lerps + Vector-Copies).
        this._applyDayNightToScene();
        // Status-Zeile und Regler bleiben 10 Hz throttled (DOM ist teurer als die Scene-Updates, und das Auge braucht
        // keine 60-Hz-Uhr).
        const lastApply = this.state._lastDayNightApply || 0;
        if (currentTime - lastApply >= 0.1) {
            this.state._lastDayNightApply = currentTime;
            this._uhrAnzeigen(this.state.timeOfDay);
        }
    }

    // DIE ANZEIGE DER UHR (Leben-Schau 2: der Tageszeit-Regler zeigte 12:00 bei Welt 01:41 — er las die Uhr nur beim
    // Aufbau der Einstellungen): die Status-Zeile UND der Regler (`_tageszeitRegler`) zeigen die Welt-Zeit, nach jedem
    // Satz und im Gang der Uhr.
    _uhrAnzeigen(t) {
        const r = this._statusRefs;
        if (r) this._hudSchreib(r.time, this._timeOfDayLabel(t));
        const g = this._tageszeitRegler;
        if (g && g.tod) {
            const wert = String(Math.round((((t % 1) + 1) % 1) * 1000));
            if (g.tod.value !== wert) g.tod.value = wert;
            const text = this._timeOfDayLabel(t).replace(/^[^\s]+\s/, "");
            this._hudSchreib(g.todVal, text);
        }
    }

    // DAS GESETZ DER SCHREIBER VON UHR UND WETTER (Leben-Schau 2, 09.10., §6 #1 — „Uhr und Wetter gehören dem Spieler"):
    // die Klasse einer Quelle (`ctx.source` der DSL, oder der Name eines Host-Schreibers) für `was` = "uhr" | "wetter".
    //   „spieler" — sein Satz und seine Werkzeuge (`_spielerVerlangt`), der Regler der Einstellungen („regler"), der Begleiter
    //               der geteilten Stimme („remote-voice"); für das GETEILTE Wetter auch ein Mitspieler („remote:…" — die Uhr
    //               reist nie, set_time_of_day ist NON_BROADCASTABLE).
    //   „gesetz"  — ein Gesetz, das der Spieler gab („rule:" + eine Quelle des Spielers), und der Vorschlag eines Wesens,
    //               dem der Spieler mit seinem Klick zusagte („zusage:…", `_executeCreatureProgram`): es schreibt wie er — sein
    //               Wort steht (`wetterWort`), bis der Spieler es freigibt.
    //   „eigen"   — der Gang der Uhr („uhr"), der Wetter-Zug („auto-zug"), das Laden eines Spielstands („laden").
    //   „welt"    — alles andere: der Nexus, seine Gesetze, die Emotion, die Wesen („creature:…" — auch das Wesen, das im
    //               Schöpfer-Modus von selbst handelt; bis zur Gegenprüfung las es sich als Zusage und nahm dem Spieler sein
    //               Wort), eine Quelle ohne Namen. Rechte trägt nur eine Quelle, die den Spieler oder seine Zusage NENNT.
    // Die Welt schreibt die Uhr nie und das Wetter nie direkt — sie wünscht das nächste Wort des Wetter-Zugs (`_setWeather`).
    // Vorher schrieben zwei Nexus-Gesetze die Uhr 30-mal in 160 s, und „setze wetter sonnig" hielt bis zum nächsten Regen.
    _himmelSchreiber(quelle, was) {
        if (quelle === "uhr" || quelle === "auto-zug" || quelle === "laden") return "eigen";
        if (typeof quelle !== "string") return "welt";
        const spieler = (q) =>
            this._spielerVerlangt(q) ||
            q === "regler" ||
            q === "remote-voice" ||
            (was === "wetter" && q.startsWith("remote:"));
        if (spieler(quelle)) return "spieler";
        // ein Gesetz trägt die Quelle seines Gebers, auch ein Gesetz, das ein Gesetz gab („rule:rule:human")
        let geber = quelle;
        while (geber.startsWith("rule:")) geber = geber.slice(5);
        if (geber !== quelle && spieler(geber)) return "gesetz";
        // der Vorschlag eines Wesens, dem der Spieler zusagte (sein Klick auf „Ausführen", `_executeCreatureProgram`), schreibt
        // wie ein Gesetz des Spielers; was ein Wesen von selbst tut („creature:…"), ist Welt
        if (quelle.startsWith("zusage:")) return "gesetz";
        return "welt";
    }

    // DER EINE SCHREIBER DER UHR (`state.timeOfDay`): der Gang der Uhr („uhr", `tickDayNight`), der Spieler (`setTimeOfDay`
    // aus seinem Satz, seinem Gesetz, dem Regler) und das Laden („laden") — die Welt nie (`_himmelSchreiber`; sie steht beim
    // Namen im Log). Liefert, ob die Uhr geschrieben wurde. gate:wetter-wache zählt `this.state.timeOfDay =` im Stamm: einmal.
    _uhrSetzen(t, quelle) {
        let v = Number(t);
        if (!Number.isFinite(v)) return false;
        // der Gang reicht die Uhr UNGEFALTET (`tickDayNight`: Stunde + vergangene Tag-Bruchteile, ein Sprung der Welt-Uhr auch über
        // ganze Tage): die ganzen Tage zählt hier der Tag der Welt, die Uhr trägt den Rest
        const ganz = quelle === "uhr" && (v >= 1 || v < 0) ? Math.floor(v) : 0; // zurück zählt der Tag rückwärts (A174)
        v -= ganz;
        if (this._himmelSchreiber(quelle, "uhr") === "welt") {
            this.log(
                `Uhr gehalten: ${quelle || "?"} wollte ${this._timeOfDayLabel(v)} — die Uhr gehört dem Spieler`,
                "DEBUG"
            );
            return false;
        }
        // ein Schreiber außer dem Gang springt: der Himmel malt sich beim nächsten Anwenden des Tags neu (`_ensureSkyEnvironment`),
        // und der Licht-Pool wählt neu, sobald ihn Licht-Takt oder Lichtmesser lesen (`_leuchtWahl`: sie liest den Zeitplan der Quellen zur Uhr — mit
        // der Wahl der alten Stunde blendeten die Laternen des Genesis-Orts erst bis zu `wahlS` nach dem Sprung ein, mitten im
        // Schuss: gate:tag-achse:echt SPRUNG 0,2–0,6 EV an Dämmerung und Morgen)
        // Ein Sprung ist, was der Gang nie in einem Takt geht — über eine Sekunde des Tags (dasselbe Maß wie `dz > 1` im Gang):
        // die Bühne stellte die Uhr je Takt von 0,5000000000000011 auf 0,5 und startete so die Glättung je Takt neu.
        const schritt = ((((v - this.state.timeOfDay) % 1) + 1.5) % 1) - 0.5;
        if (quelle !== "uhr" && !(Math.abs(schritt) * this._kalender().tagS <= 1)) {
            this._himmelSprung = true;
            if (this._leuchtPool) this._leuchtPool.t = -Infinity;
        }
        // DER TAG DER WELT (feld.K4, `_weltStunde`): kreuzt die Uhr Mitternacht (der kürzere Bogen), zählt der Tag vor oder
        // zurück; das Laden setzt nur die Uhr — der Tag reist im worldMeta
        const d = v - this.state.timeOfDay;
        const wm = this.state.worldMeta;
        const tag0 = wm ? wm.tag || 0 : 0;
        if (quelle === "uhr") {
            if (wm && ganz) wm.tag = tag0 + ganz;
        } else {
            if (quelle !== "laden" && wm && Math.abs(d) > 0.5) wm.tag = (wm.tag || 0) + (d < 0 ? 1 : -1);
            // ein Schreiber außer dem Gang stellt die Stunde zur Welt-Uhr von JETZT: der Anker des Gangs (`tickDayNight`) folgt ihm
            this.state._uhrSpielZeit = this.state.spielZeit;
        }
        // die Uhr des Spielers ist SICHT (w28-lava-nachlauf): kein Prozess liest sie — die Nässe-Dosis der Welt schreibt der Takt
        // der Nässe an der Welt-Uhr (`_naesseTakt`), Lava, Taten, Pfad und Werke altern am Tag der Prozesse (`_weltTag`)
        this.state.timeOfDay = v;
        return true;
    }

    // Liefert eine kurze, lesbare Tageszeit-Beschreibung. z. B. "🌅 06:24".
    // Vier Symbole für vier Phasen: 🌌 Nacht / 🌅 Morgen / ☀️ Tag / 🌇 Abend.
    _timeOfDayLabel(t) {
        const tWrap = ((t % 1) + 1) % 1;
        const hours = tWrap * 24;
        const h = Math.floor(hours);
        const m = Math.floor((hours - h) * 60);
        const hStr = h.toString().padStart(2, "0");
        const mStr = m.toString().padStart(2, "0");
        let emoji = "☀️";
        if (tWrap < 0.22 || tWrap >= 0.85)
            emoji = "🌌"; // Nacht
        else if (tWrap < 0.35)
            emoji = "🌅"; // Morgen
        else if (tWrap < 0.65)
            emoji = "☀️"; // Tag
        else emoji = "🌇"; // Abend
        return `${emoji} ${hStr}:${mStr}`;
    }

    // Setzt die Tag-Länge (in Minuten): die Wahl des Spielers, persistiert bei ihm (localStorage) — nie im Spielstand, sonst
    // hielte ein alter Stand seinen alten Tag fest (bis zur Leben-Schau 2 trug jeder Stand den 8-min-Standard).
    setDayLength(minutes) {
        const min = this.constructor.DAY_LENGTH_MIN_MINUTES;
        const max = this.constructor.DAY_LENGTH_MAX_MINUTES;
        const num = Number(minutes);
        const safeMinutes = Number.isFinite(num) ? num : this.constructor.DAY_LENGTH_DEFAULT_MINUTES;
        const v = Math.max(min, Math.min(max, safeMinutes));
        this.state.dayLengthMinutes = v;
        try {
            if (typeof localStorage !== "undefined") localStorage.setItem("anazh.dayLengthMinutes", String(v));
        } catch (e) {
            void e;
        }
    }

    // Stellt die Uhr (z. B. via DSL-Op set_time_of_day(0.5) für Mittag, oder der Regler „regler") — über den EINEN
    // Uhr-Schreiber und sein Gesetz: eine Quelle der Welt stellt sie nie (false).
    setTimeOfDay(t, quelle) {
        const v = Math.max(0, Math.min(1, Number(t)));
        if (!Number.isFinite(v) || !this._uhrSetzen(v, quelle)) return false;
        this._applyDayNightToScene();
        this._uhrAnzeigen(v);
        return true;
    }

    // ### 6.G3.b — Sanfte Wetter-Übergänge ###

    // Per-Wetter-Skalar, über die laufende Transition cross-gefadet — EINE Quelle für alle
    // wetter-abhängigen Skalare (sonst flippen weatherEffect/cloudCover hart, während Licht fadet).
    // Lerpt über die WEATHER_INTENSITY-Achse (sunny=0 · rainy=1 · stormy=1.35): ein neues Wort
    // extrapoliert die sunny→rainy-Spanne; unbekannte Worte zählen 0.
    _weatherBlendedValue(sunnyVal, rainyVal) {
        const INT = AnazhRealm.WEATHER_INTENSITY;
        const valFor = (w) => sunnyVal + (rainyVal - sunnyVal) * (INT[w] || 0);
        const wt = this.state.weatherTransition;
        if (wt && wt.from && wt.to) {
            const p = Math.max(0, Math.min(1, wt.progress || 0));
            return valFor(wt.from) + (valFor(wt.to) - valFor(wt.from)) * p;
        }
        return valFor(this.state.weather);
    }

    // DER EINE LOOK-WETTER-LESER: die 5 Kanäle {fog,sun,grey,wind,rain}, transition-aware (dieselbe
    // from/to/progress-Lerp wie `_weatherBlendedValue`, vektoriell). `w` = Wort-Vorgabe (Default
    // state.weather), während einer Transition führen from/to; unbekannt → sunny. `rein`: das Feld des Worts `w` selbst, ohne den
    // laufenden Übergang (der Weg des Regens, `_regenWeg`, legt seine Knoten aus den Worten eines Übergangs).
    // Gibt eine FRISCHE Kopie zurück (die frozen Statics bleiben unberührt).
    _weatherFieldFor(w, rein) {
        const FLD = AnazhRealm.WEATHER_FIELD;
        const base = FLD.sunny;
        const fieldFor = (word) => FLD[word] || base;
        const lerpField = (a, b, p) => ({
            fog: a.fog + (b.fog - a.fog) * p,
            sun: a.sun + (b.sun - a.sun) * p,
            grey: a.grey + (b.grey - a.grey) * p,
            wind: a.wind + (b.wind - a.wind) * p,
            rain: a.rain + (b.rain - a.rain) * p,
        });
        const wt = this.state.weatherTransition;
        if (!rein && wt && wt.from && wt.to) {
            const p = Math.max(0, Math.min(1, wt.progress || 0));
            return lerpField(fieldFor(wt.from), fieldFor(wt.to), p);
        }
        const f = fieldFor(typeof w === "string" ? w : this.state.weather);
        return { fog: f.fog, sun: f.sun, grey: f.grey, wind: f.wind, rain: f.rain };
    }

    // DAS WETTER AM ORT (wetter.K1): das Wort der Front über (x, z) — der Kern (phyto-core `wetterAt` über die Saat der Welt,
    // den Ort und die Zeit, ohne `t` die Welt-Uhr `spielZeit`) wählt die Zeile von WX_GESETZ, die Welt spricht ihr Wort aus der
    // Wetter-Tafel ihres Gesetzes (`worldMeta.gesetz.wetter`; die Erde: `WETTER_WORT`). Leser: der Wetter-Zug (`_wetterUhrTakt`).
    _wetterAmOrt(x, z, t = this.state.spielZeit) {
        const wm = this.state.worldMeta || {};
        // die Verteilung des Orts (Reise): das Δ der Tafel `ortGesetz` (die Heimat: null — die Stufen der Heimat)
        const zeile = globalThis.__phytoCore.wetterAt(
            AnazhRealm._saatVon(wm),
            x,
            z,
            t,
            this._gelaende().ort.wetter,
            this._kalenderZeit(t) / this._kalender().jahrK // das Jahr der Welt-Uhr: die Länge des Jahrs aus dem Kalender
        ).zeile;
        const wort = AnazhRealm._weltGesetz(wm).wetter[zeile]; // die Wetter-Tafel des Gesetzes DIESER Welt (ultiversum.K1)
        if (!wort)
            throw new Error("_wetterAmOrt: die Zeile „" + zeile + "“ hat kein Wort der Welt (ihre Wetter-Tafel)");
        return wort;
    }

    // DIE WOLKE AM ORT (planet.wetter.wolken, wolken-core `wolkeAm` — der EINE Leser des Buchs): über (x, z) zur Welt-Uhr t die
    // Gattung (WMO), ihr Stockwerk, Basis und Gipfel und die Deckung. Der Wirt reicht dem Buch, was die Welt schon weiß, je aus
    // seiner EINEN Quelle: die Front, ihre Feuchte und den Block (phyto-core `wetterAt` mit den Stufen `WIND_FELD.front.stufen`),
    // den Regen des Felds (`_wetterFeldAm`), die Temperatur am Boden jetzt und am Minimum des Tags (gelaende-core `temperaturAus`
    // samt der Wärme der Luftmasse — dieselbe Funktion, die `_temperaturAt` ruft) und die Bahn der Sonne (`_sonnenBahn`: Breite,
    // Deklination). Die Stunde ist die der SONNE, die heizt: die Uhr der Sicht (`worldMeta.tag` + `timeOfDay`, dieselbe, mit der
    // `_temperaturAt` den Tagesgang liest) zur Welt-Uhr t fortgeschrieben. `schicht`: die Deckung der Schicht-Wolke — am Spieler
    // die Achse seines Worts (`_weatherBlendedValue`), sonst die Achse des Worts der Welt am Ort (`_wetterAmOrt`). Leser: die
    // Kuppel (`cloudCover`, `_dayNightApplySkybox`) und die Station wolken#3.
    _wolkenAmOrt(x, z, t = this.state.spielZeit, schicht) {
        const st = this.state,
            wm = st.worldMeta || {},
            P = globalThis.__phytoCore,
            G = globalThis.__gelaendeCore;
        if (schicht === undefined) {
            const [klar, regen] = AnazhRealm.WOLKEN_SCHICHT.deckung;
            schicht = Math.min(1, klar + (regen - klar) * AnazhRealm.WEATHER_INTENSITY[this._wetterAmOrt(x, z, t)]);
        }
        const sicht = (wm.tag || 0) + st.timeOfDay + ((t || 0) - (st.spielZeit || 0)) / this._kalender().tagS;
        const uhr = sicht - Math.floor(sicht);
        const jahr = this._kalenderZeit(t) / this._kalender().jahrK; // dasselbe Jahr wie `_wetterAmOrt`
        const w = P.wetterAt(AnazhRealm._saatVon(wm), x, z, t, this._gelaende().ort.wetter, jahr);
        const feld = this._wetterFeldAm(x, z, t);
        const F = this._temperaturFeld(this._terrainMacroSurfaceY(x, z));
        const waerme = this._luftmasseWaerme(x, z);
        const T = (u) => G.temperaturAus(F, st.seasonPhase, u, feld, waerme);
        const bahn = this._sonnenBahn();
        const S = P.WIND_FELD.front.stufen;
        return AnazhRealm.Gesetz("wolken:wolkeAm")({
            tC: T(uhr),
            tMinC: T(F.tag.gipfel + F.tag.spaet / (2 * Math.PI) + 0.5),
            feuchte: w.feuchte,
            nebel: S.nebel,
            front: w.front,
            stufen: S,
            block: w.block,
            regen: feld.rain,
            stunde: 24 * uhr,
            breite: bahn.breite,
            dekl: bahn.dekl,
            schicht,
        });
    }

    // DAS WETTER-FELD AM ORT (wetter-am-ort): die fünf Kanäle {fog, sun, grey, wind, rain} über (x, z) zur Welt-Uhr t — der Kern
    // (phyto-core `wetterFeldAm`: die Front stetig über ihre Stufen, das Δ des Planeten `ort.wetter`, der Steigungsregen auf der
    // Höhe des Gesetzes, `relief`) in den Zeilen der Wetter-Tafel DIESER Welt (je Zeile der Front ihr Wort, dessen Feld
    // WEATHER_FIELD trägt). Das Wort am Spieler ist sein EINGRIFF, nie das Wetter der Welt: das Feld, das er trägt
    // (`_weatherFieldFor`: der Zug der Front an seinem Ort, sein Übergang, das Wort des Spielers, ein Wunsch der Welt), gilt in
    // seiner Region und läuft in die Natur aus; den Regen, den es zieht, gibt das Lee windab her, so weit es ihn trägt (den Rest
    // bringt die Front des Worts aus dem Dampf der Säule — das Wort regnet an jeder Uhr). Am Spieler ist das Feld darum
    // das Feld seines Worts (Licht, Nebel, Himmel, Regen-Bild lesen es dort), fern davon die Front über dem Ort. `aus`: ein
    // Leser, der je Bild hunderte Male fragt, gibt sein Objekt mit. Leser: der Wind am Ort (`_windAt` → Gras, Krone, Wasser,
    // Rauch, Wagen, Ohr), der Tag der Bewohner (`_bewohnerSoll`), das Gefäß im Regen (`_tickWerkGesetz`).
    _wetterFeldAm(x, z, t = this.state.spielZeit, aus, relief = true) {
        const st = this.state;
        const tafel = AnazhRealm._weltGesetz(st.worldMeta || {}).wetter;
        let E = Object.hasOwn(this, "_wetterFeldEin") ? this._wetterFeldEin : null;
        // (A134) der Schlüssel trägt die Kerne, die es lesen (Satz 8): nach dem Tausch der phyto-Kerne las der neue Kern den Eingriff
        // des alten (OMEN 15.12. 00:52: `wetterFeldAm` warf 4837-mal, TREPPE 1) — der neue Namensraum ist ein neuer Schlüssel
        if (!E || E.tafel !== tafel || E.kern !== globalThis.__phytoCore || E.boden !== globalThis.__gelaendeCore) {
            const F = AnazhRealm.WEATHER_FIELD;
            const zeilen = {};
            for (const z0 of Object.keys(tafel)) {
                if (!F[tafel[z0]])
                    throw new Error("_wetterFeldAm: das Wort „" + tafel[z0] + "“ hat kein Feld (WEATHER_FIELD)");
                zeilen[z0] = F[tafel[z0]];
            }
            Object.freeze(zeilen); // (eingefroren prüft der Kern die Tafel einmal, nie je Ruf)
            const hier = { x: 0, z: 0, feld: null };
            // die Höhe des Regens trägt den Willen des Spielers (same.kopplung.terraform#1): ein gehobener Kamm, ein gegrabener
            // Graben ist Relief wie jeder Hang der Saat — die Fläche mit Edits ist das Gesetz des Kerns (gelaende-core
            // `editHoehe`, derselbe Leser wie die Nässe der Ferne `_fernNass`)
            const G = globalThis.__gelaendeCore;
            const hoehe = (hx, hz) => {
                const h = this._terrainMacroSurfaceY(hx, hz, false);
                const meta = this.state.worldMeta;
                if (!(meta && meta.voxelEdits && meta.voxelEdits.length)) return h;
                return G.editHoehe(h, hx, hz, G.editsAm(this._voxelEditKarte(), hx, hz));
            };
            E = this._wetterFeldEin = {
                tafel,
                kern: globalThis.__phytoCore,
                boden: G,
                von: null,
                zu: null,
                fort: null,
                mit: { zeilen, hier, hoehe },
                ohne: { zeilen, hier },
            };
        }
        // der Eingriff: der Ort des Spielers (dort zieht der Zug sein Wort) und das Feld, das er dort trägt — neu, wenn Wort oder
        // Übergang weiterzogen
        // (je Ruf ohne Bau: der Leser fragt je Rauch-Teilchen und je Schritt der Wende-Suche des Tagesplans)
        const pm = st.playerMesh;
        const H = E.mit.hier;
        H.x = pm ? pm.position.x : 0;
        H.z = pm ? pm.position.z : 0;
        const wt = st.weatherTransition;
        const zug = !!(wt && wt.from && wt.to);
        const von = zug ? wt.from : st.weather;
        const zu = zug ? wt.to : null;
        const fort = zug ? wt.progress : null;
        if (!H.feld || von !== E.von || zu !== E.zu || fort !== E.fort) {
            E.von = von;
            E.zu = zu;
            E.fort = fort;
            H.feld = this._weatherFieldFor();
        }
        return globalThis.__phytoCore.wetterFeldAm(
            AnazhRealm._saatVon(st.worldMeta || {}),
            x,
            z,
            t,
            this._gelaende().ort.wetter,
            relief ? E.mit : E.ohne,
            aus,
            this._kalenderZeit(t) / this._kalender().jahrK // das Jahr wie `_wetterAmOrt`: das Meer verschiebt die nasse Zeit
        );
    }

    // DER WIND DER WOLKEN-SCHICHT (licht.K4, wetter-am-ort): die Schicht zieht mit dem EINEN Wind (phyto-core `windRichtung`: die
    // Richtung, die Gras, Krone, Wasser und Rauch an jedem Ort lesen) im Zug der Fronten (`WIND_FELD.front.zugMS`, 850 hPa) —
    // `ms` ihr Zug zur Wolken-Uhr tW (m/s), `weg` ihr Weg seit der Wolken-Uhr 0 (m, phyto-core `windWeg`: geschlossen, eine
    // Funktion von Saat und Uhr — auf jeder Seite einer Uhr derselbe Himmel, nie eine Summe über Bilder). Die Wolken-Uhr läuft der
    // Welt-Uhr um die Saat der Wolken voraus (`_wolkenSaat`): ihr Wind zu tW ist der der Welt-Uhr tW − Saat. Bis wetter-am-ort zog
    // sie starr längs der Grundrichtung der Saat, und gegen das Gras stand der Mäander (bis ±41°). Leser: der Zug der Kuppel,
    // des Spiegels und des Wurfs (`_dayNightApplySkybox` → `zug`).
    // DER WEG AN STÜTZEN (A160, die Scheibe des Himmels): `windWeg` (Jacobi–Anger, 7·5·9 Glieder) kostete 0,18–0,30 ms in JEDEM Bild —
    // 62 % des ganzen Tags (`_applyDayNightToScene` 0,48 ms, OMEN 16.12.) für einen Weg, der sich je Bild um Zentimeter ändert. Der
    // Weg ist additiv: exakt an der Stütze tq = ⌊t/S⌋·S (Gedächtnis, sein Schlüssel trägt Saat, Wolken-Saat, Kern und tq), von dort
    // das Trapez der Richtung bis t — eine Funktion von Saat und Uhr wie zuvor (zwei Seiten einer Uhr: derselbe Weg).
    _wolkenWind(tW) {
        const P = globalThis.__phytoCore;
        const saat = AnazhRealm._saatJe(this);
        const [s0, v] = [this._wolkenSaat(), P.WIND_FELD.front.zugMS];
        const t = tW - s0;
        const d = P.windRichtung(saat, t);
        const S = AnazhRealm.WOLKEN_WEG_STUETZE_S,
            tq = Math.floor(t / S) * S;
        let M = this._wolkenWegStuetze;
        if (!M || M.P !== P || M.saat !== saat || M.s0 !== s0 || M.tq !== tq) {
            const w = P.windWeg(saat, -s0, tq),
                dq = P.windRichtung(saat, tq);
            // DER NERV DES TRAPEZES (O(1) an der Stütze, die ohnehin fällt): die Folge-Stütze exakt gegen das Trapez der alten
            const riss =
                M && M.P === P && M.saat === saat && M.s0 === s0 && M.tq + S === tq
                    ? AnazhRealm.wolkenWegHaelt(Math.hypot(M.w.x + ((M.d.x + dq.x) / 2) * S - w.x, M.w.z + ((M.d.z + dq.z) / 2) * S - w.z) * v, AnazhRealm.WOLKEN_SCHICHT.hoeheM) // prettier-ignore
                    : null;
            if (riss && riss !== this._wolkenWegRiss) this._bruchMelden(riss);
            this._wolkenWegRiss = riss;
            M = this._wolkenWegStuetze = { P, saat, s0, tq, w, d: dq };
        }
        const h = (t - tq) / 2;
        const wx = M.w.x + (M.d.x + d.x) * h,
            wz = M.w.z + (M.d.z + d.z) * h;
        return { ms: [d.x * v, d.z * v], weg: [wx * v, wz * v] };
    }
    // DIE SEHSCHWELLE DES ZUGS (Snellen 1862, NCBI NBK564307: das Auge trennt 1 Bogenminute): der Sprung des Wegs an einer Stütze bleibt
    // unter dem, was 1′ in der Höhe der Schicht misst (hoeheM · tan 1′) — mit S = 4 s und dem Mäander (|φ″| ≲ 3·10⁻⁴ s⁻², 11 m/s) ≈ 2 cm.
    // → null | die Meldung mit Wert, Schwelle, Täter
    static wolkenWegHaelt(sprungM, hoeheM) {
        const schwelle = hoeheM * Math.tan(Math.PI / 10800);
        if (!(sprungM > schwelle)) return null;
        return `WOLKEN-WEG: Sprung ${sprungM.toFixed(3)} m an der Stütze (Soll ≤ ${schwelle.toFixed(3)} m, 1′ in ${hoeheM} m) · Täter stamm/bild-himmel.js _wolkenWind (Stütze ${AnazhRealm.WOLKEN_WEG_STUETZE_S} s)`;
    }
    // DER SELBSTTEST: das Trapez über eine Stütze gegen den exakten Weg am echten Kern (still) · ein Sprung über der Schwelle feuert
    static wolkenWegHaeltSelbsttest(P) {
        const v = [];
        const S = AnazhRealm.WOLKEN_WEG_STUETZE_S,
            h = AnazhRealm.WOLKEN_SCHICHT.hoeheM,
            vz = P.WIND_FELD.front.zugMS;
        for (const t of [0, 1234.5, 86400 * 3 + 17, 15445]) {
            const a = P.windRichtung(7, t),
                b = P.windRichtung(7, t + S);
            const w = P.windWeg(7, t, t + S);
            const fehl = Math.hypot(((a.x + b.x) / 2) * S - w.x, ((a.z + b.z) / 2) * S - w.z) * vz;
            if (AnazhRealm.wolkenWegHaelt(fehl, h)) v.push(`Trapez bei t ${t}: ${fehl.toFixed(4)} m über der Schwelle`);
        }
        // Mutante „Sprung = hoeheM“: eine ganze Schicht-Höhe Sprung an der Stütze muss feuern
        if (!AnazhRealm.wolkenWegHaelt(h, h)) v.push("ein Sprung von hoeheM feuert nicht");
        return v;
    }

    // D5a (V18.128) — die wet-Frage: regnet es hier (rainy UND stormy)?
    // Ersetzt die binären ===\"rainy\"-Leser (Journal/Nexus/Spawn-Stimmung).
    _weatherIsWet(w) {
        const word = typeof w === "string" ? w : this.state.weather;
        return (AnazhRealm.WEATHER_INTENSITY[word] || 0) >= 1;
    }

    // DIE TEMPERATUR AN DER HÖHE y (stoffe.K3) — die EINE Naht zum Feld des Gelände-Kerns: `_temperaturFeld` das Feld in
    // Wellen (`temperaturFeld`; `traegTage` die Wärme-Trägheit eines Körpers), `_temperaturAt` sein Wert zur Saison
    // (`seasonPhase`) und Uhr (`timeOfDay`) der Welt unter ihrem Wetter (wetter.K4: das Feld `_weatherFieldFor` über den
    // Übergang des Worts — die Wolke dämpft den Tagesgang, der Regen kühlt). Leser: die Grillen (`_umweltLage`), die Esse, die
    // Lava, die Zünd-Wärme.
    _temperaturFeld(y, traegTage) {
        return globalThis.__gelaendeCore.temperaturFeld(this._gelaende(), y, traegTage);
    }
    _temperaturAt(y, traegTage) {
        const st = this.state,
            p = (st.playerMesh || st.camera).position,
            GK = globalThis.__gelaendeCore;
        const t = GK.temperaturAus(
            this._temperaturFeld(y, traegTage),
            st.seasonPhase,
            st.timeOfDay,
            this._weatherFieldFor(),
            this._luftmasseWaerme(p.x, p.z, traegTage)
        );
        // DER NERV DER KÄLTE (A188, gelaende-core `luftKaelteHaelt`): Luft unter −90 °C (Wostok 1983: −89,2) nennt sich beim Namen
        const k = GK.luftKaelteHaelt(t);
        if (k) this._bruchMelden(`LUFT-KÄLTE: ${k.was} ${Math.round(k.wert)} auf ${Math.round(y)} m (Schwelle ${k.schwelle}) · Täter gelaende-core.js temperaturFeld`); // prettier-ignore
        return t;
    }
    // DIE WÄRME DER LUFTMASSE an (x, z) zur Welt-Uhr (planet.wetter.extreme#2): der Block der Lage (phyto-core `lageWaerme`, die
    // Hitzewelle unter dem stehenden Hoch) in K; ein Körper mit Trägheit `traegTage` folgt ihrem Aufbau gedämpft (1 / (1 + τ_Körper /
    // `aufS`), die Antwort eines trägen Glieds auf die Rampe der Luftmasse). Leser: `_temperaturAt` (Brand, Grillen, Zündung, Lava),
    // `_bewohnerTracht` (die Kleidung des Tags).
    _luftmasseWaerme(x, z, traegTage) {
        const P = globalThis.__phytoCore,
            W = P.WETTER_LAGE.block.waerme,
            tau = traegTage > 0 ? traegTage * this._kalender().normS : 0;
        return (
            P.lageWaerme(AnazhRealm._saatVon(this.state.worldMeta || {}), x, z, this.state.spielZeit) /
            (1 + tau / W.aufS)
        );
    }

    // DER TRITT IN DIE SCHNEE-DECKE (wetter.K4): wie tief ein Körper an (x, z) auf der gezeichneten Fläche y in die Decke sinkt —
    // das Gesetz des Kerns (`schneeTrittAm`: die Tiefe der weichen Decke an der Höhe, gedeckt nach dem Weiß der Schneegrenze mit
    // dem Versatz, den die Welt trägt, `_schneeGilt`) aus der Tafel des Tags der Welt (`_schneeTafel`: je Tag der Saison, je Feld
    // der Naht, Meer und Stoff des Wassers — nie je Bild). Das Netz zeichnet die Decke (ihr Weiß), der Körper steht in ihr. Leser:
    // der Grund jedes Körpers (`_koerperGrund`, `_koerperBodenUnter`), die Kapsel (`_stepCharacter`), der Stand der Sicht
    // (`_standSicht`: Fuß, Huf, Rad). Wo die Tafel keinen Schnee trägt, kostet er einen Vergleich (Lehre 25).
    // DER STAND GEGEN DAS BILD (A12, platz3): jeder Setzer zieht diesen Wert von der Fläche ab, die er liest — der Kern rechnet ihn
    // gegen die Decke, die das Netz ZEICHNET (`schneeStandAm`, `DECKE.bild`: schnee7 zeichnet sie als Gewicht ohne Dicke), nie
    // gegen die Tiefe darunter. Bis hier gab er den Tritt in die Decke (bis 0,45 m), und jeder Leib am Markt im Winter stand bis
    // zur Hüfte unter dem Weiß, die Bänke frei darauf. DER NERV (`schneeStandHaelt`): wo er den Wert setzt, liegt die Unterkante
    // höchstens 2 cm unter der gezeichneten Fläche, sonst ein Bruch des Spiels im selben Bild mit Ort, Wert und Täter.
    // Der Tritt IN der Decke (wie tief ein Fuß im echten Schnee stünde) bleibt der Grund-Art: `_schneeTrittInDecke`.
    _schneeTrittAt(x, y, z) {
        const T = this._schneeTafel();
        if (!T) return 0;
        const K = globalThis.__gelaendeCore;
        const s = K.schneeStandAm(this._gelaende(), T, x, y, z, this._schneeGilt(), undefined, this._offenFn());
        const grund = s > K.DECKE.standM ? K.schneeStandHaelt(s, K.DECKE.bild) : null;
        if (grund)
            this._bruchMelden(`SCHNEE: ein Körper steht unter der gezeichneten Decke bei ${x.toFixed(1)},${z.toFixed(1)} — ${grund} · Täter: gelaende-core.js (schneeStandAm) · stamm/bild-himmel.js (_schneeTrittAt)`, new Error("stand")); // prettier-ignore
        return s;
    }
    // DER TRITT IN DIE DECKE (wetter.K4): wie tief ein Fuß, ein Huf, ein Rad in der echten Decke an (x, z) einsänke — die Grund-Art
    // des Klangs (`hufGrund`) und der Kufe am Platz (`_verkehrUntergrund`), nie ein Grund, auf den etwas gesetzt wird.
    _schneeTrittInDecke(x, y, z) {
        const T = this._schneeTafel();
        return T ? globalThis.__gelaendeCore.schneeTrittAm(this._gelaende(), T, x, y, z, this._schneeGilt(), this._offenFn()) : 0; // prettier-ignore
    }
    // DIE DECKE DES SCHNEES AM ORT (A12, zweite Hälfte): das Weiß des Kerns (`schnee` am Versatz der Welt) × die Überdachung am Ort
    // (`_offenAm`, gefragt nur, wo Weiß läge) — EINE Funktion des Orts, dieselbe Zahl, die der Boden-Stoff je Fragment zeichnet
    // (`_bodenStufenKnoten`). Leser: der Boden-Leser des Mains (`_bodenFarbeAt`); Tritt und Stand lesen dieselbe Überdachung.
    _schneeAm(x, y, z) {
        return globalThis.__gelaendeCore.schneeOffen(this._gelaende(), y, x, z, this._schneeGilt(), this._offenFn());
    }
    // die Überdachung als Funktion (x, y, z) → 0…1 für den Kern, einmal gebunden
    _offenFn() {
        return this._offenGebunden || (this._offenGebunden = (x, y, z) => this._offenAm(x, y, z));
    }
    _schneeTafel() {
        const K = globalThis.__gelaendeCore;
        const L = this._gelaende();
        const n = K.TEMPERATUR.jahrTage;
        const ph = this.state.seasonPhase;
        const tag = Math.floor((typeof ph === "number" ? ph : L.ort.klimaHeute.sommerPhase) * n) / n;
        const W = this._stoff("wasser");
        const rho = W ? W.rho : NaN; // ohne Zeile bricht der Kern laut beim Namen
        const c = this._schneeTafelStand;
        if (c && c.tag === tag && c.feld === this._temperaturFeld && c.wl === L.waterLevel && c.rho === rho)
            return c.tafel;
        const tafel = K.schneeTafel(L, tag, (y, tr) => this._temperaturFeld(y, tr), { wasser: W });
        this._schneeTafelStand = { tag, feld: this._temperaturFeld, wl: L.waterLevel, rho, tafel };
        return tafel;
    }

    // DER SCHNEE-PEGEL AN DER HÖHE y (stoffe.K3-2): das Gesetz des Kerns (`schneePegel`) auf dem Feld dieser Naht zur Saison der
    // Welt — m Wasser des Schnees. Leser: die Linse der Schmelze; die Schneegrenze liest seine Linie (`_schneeVersatz`).
    _schneePegelAt(y) {
        return globalThis.__gelaendeCore.schneePegel(this._gelaende(), y, this.state.seasonPhase, (tr) =>
            this._temperaturFeld(y, tr)
        );
    }

    // DER VERSATZ DER SCHNEEGRENZE (stoffe.K3-2): der Weg der Linie des Pegels seit der Sommer-Mitte (Kern `schneeVersatz`,
    // in Stufen von `SCHMELZE.stufe`), gerechnet je Welt-STUNDE der Saison (eine Stunde bewegt die Linie um Zentimeter), je
    // Feld (die Naht) und Meer — nie je Bild. `_schneeGilt` ist der Versatz der Welt, eine FUNKTION der Saison (schnee2: kein
    // gehaltener Wert, den ein Takt nachzieht): das Band des Boden-Stoffs und des Eises (`_eisSchneeBand`), der Boden-Leser des
    // Mains (`_bodenFarbeAt`) und der Tritt lesen ihn im selben Bild, in dem die Uhr springt.
    _schneeVersatz() {
        const st = this.state;
        const K = globalThis.__gelaendeCore;
        const L = this._gelaende();
        const stunden = K.TEMPERATUR.jahrTage * 24;
        const saison = Math.floor(st.seasonPhase * stunden) / stunden;
        const c = this._schneeStand;
        if (c && c.saison === saison && c.feld === this._temperaturFeld && c.wl === L.waterLevel) return c.versatz;
        const versatz = K.schneeVersatz(L, saison, (y, tr) => this._temperaturFeld(y, tr));
        this._schneeStand = { saison, feld: this._temperaturFeld, wl: L.waterLevel, versatz };
        return versatz;
    }
    _schneeGilt() {
        return this._schneeVersatz();
    }
    // DAS BAND DES SCHNEES AUF DEM EIS (leben.wasser.bild#1): Beginn und volle Decke der Schneegrenze in Welt-Höhe — die Form
    // `SCHNEE` des Kerns über dem Meer und dem Band des Orts, am Versatz, den die Welt trägt (`_schneeGilt`): dieselbe Grenze,
    // mit der der Boden färbt (Kern `schnee`), ohne die Zungen (die flache Fläche trägt ihr Mittel). Leser: `uEisSchnee` des
    // Wasser-Stoffs (`_eisSchneeDeckung`) und die Linse des Wassers.
    _eisSchneeBand() {
        return globalThis.__gelaendeCore.schneeBand(this._gelaende(), this._schneeGilt());
    }

    // DER SCHNEE IM STOFF DER FERNE (schnee4): die Albedo `farbe` (vec3, linear, ohne Schnee) unter der Decke, die das Band der
    // Welt (`eisSchnee`, Schreiber `_eisSchneeBand`) an der Höhe `y` + der Zunge des Orts trägt, auf dem Teil `frei` des Grunds,
    // der ihn trägt — dieselbe Mischung wie der nahe Boden (`_bodenStufenKnoten`: glatt(Band, y + Zunge) × (1 − Fels), bit-gleich
    // zum Kern `schnee`). Leser: der Fern-Ring (`aSchnee` je Punkt: Zunge, frei), das Feld-Panorama (Gewicht je Texel, die Zunge am Treffer `_schneeZungeFn`)
    // und der Spiegel der Seen. Ein Sprung der Jahreszeit schreibt das Band, jede Entfernung folgt im selben Bild — bis hier backte
    // der Fern-Faden den Schnee in die Farbe der Ferne, und ein Takt (`_schneeTakt`) bestellte die Punkte im Band und das Feld nach
    // (Losasso & Hoppe 2004, Geometry Clipmaps: jede Stufe teilt Stoff und Parameter, nur das Netz wird gröber).
    _schneeAufFarbe(T, farbe, y, zunge, frei) {
        return T.mix(farbe, T.vec3(...AnazhRealm.BODEN_FARBE.schnee), this._schneeDecke(T, y, zunge, frei));
    }
    // das Gewicht der Decke (0…1) an der Höhe `y` + Zunge auf dem Teil `frei` — der Fern-Ring legt es über den Belag der Wege-Karte
    // (stoff-material, `_schneeUeberBelag`), wie der Chunk das seines Boden-Stoffs
    _schneeDecke(T, y, zunge, frei) {
        const HU = this._hydroUniformen();
        if (!HU || !HU.eisSchnee)
            throw new Error("Schnee der Ferne: das Band des Schnees fehlt (hydroSurfaceUniforms.eisSchnee)");
        return T.smoothstep(HU.eisSchnee.x, HU.eisSchnee.y, y.add(zunge)).mul(frei);
    }

    // DIE ZUNGE DER SCHNEEGRENZE AUF DER GPU (schnee7): der Kern `schneeZunge` — die Oktaven `SCHNEE.zungen` (Mulden und Rücken,
    // ±25 m) über dem Rauschen der Lage — als EIN WGSL-Text: dasselbe Simplex-Rauschen wie vendor/simplex-noise `noise2D`
    // (Gustavson 2005, „Simplex noise demystified“: Schrägung F2 = (√3 − 1)/2, drei Ecken mit (0,5 − r²)⁴, Summe × 70) über der
    // Perm-Tafel der Saat (`_schneeZungeTafel`). In f32 weicht sie vom Kern unter 1 mm ab (Studio gelaende `__boden.zunge()`).
    // Leser: der Halm (`_schneeDeckeAm` in `_halmImJahr`, Nähe und Ferne) und das Feld-Panorama am Treffer; der Boden trägt
    // dieselbe Zahl je Ecke (`aZunge`, CPU am selben Kern). Bis hier rechnete das Panorama die Zunge 0 (±25 m neben dem Boden).
    // → { perm, rausch, zunge } die drei WGSL-Texte (der Leser der Tafel, das Rauschen, die Oktaven des Kerns); `_schneeZungeFn` baut
    // aus ihnen die Knoten (wgslFn), die Bühne gelaende rechnet sie roh am Gerät gegen den Kern (`__boden.zunge()`)
    _schneeZungeTexte() {
        const S = globalThis.__gelaendeCore.SCHNEE;
        const Z = globalThis.__gelaendeCore.ZUNGE_TAFEL;
        const f = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
        const oktaven = S.zungen
            .map(
                (o) =>
                    `schneeRausch(tafel, vec2<f32>(p.x * ${f(o.f)} + ${f(o.ox)}, p.y * ${f(o.f)} + ${f(o.oz)})) * ${f(o.a)}`
            )
            .join(" + ");
        return {
            perm:
                "fn schneePerm(tafel: texture_2d<f32>, k: i32) -> i32 {\n" +
                "    return i32(round(textureLoad(tafel, vec2<i32>(k, 0), 0).r * 255.0));\n" +
                "}",
            rausch:
                "fn schneeRausch(tafel: texture_2d<f32>, p: vec2<f32>) -> f32 {\n" +
                "    let F2 = 0.36602540378443864676;\n" +
                "    let G2 = 0.21132486540518711775;\n" +
                "    var G = array<vec2<f32>, 12>(vec2<f32>(1.0, 1.0), vec2<f32>(-1.0, 1.0), vec2<f32>(1.0, -1.0), vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, 0.0), vec2<f32>(-1.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(-1.0, 0.0), vec2<f32>(0.0, 1.0), vec2<f32>(0.0, -1.0), vec2<f32>(0.0, 1.0), vec2<f32>(0.0, -1.0));\n" + // prettier-ignore
                "    let s = (p.x + p.y) * F2;\n" +
                "    let i = floor(p.x + s);\n" +
                "    let j = floor(p.y + s);\n" +
                "    let t = (i + j) * G2;\n" +
                "    let x0 = p - vec2<f32>(i - t, j - t);\n" +
                "    let o = select(vec2<f32>(0.0, 1.0), vec2<f32>(1.0, 0.0), x0.x > x0.y);\n" +
                "    let x1 = x0 - o + vec2<f32>(G2);\n" +
                "    let x2 = x0 - vec2<f32>(1.0 - 2.0 * G2);\n" +
                "    let ii = i32(i) & 255;\n" +
                "    let jj = i32(j) & 255;\n" +
                "    let oi = i32(o.x);\n" +
                "    let oj = i32(o.y);\n" +
                "    var n = 0.0;\n" +
                "    let t0 = 0.5 - dot(x0, x0);\n" +
                "    if (t0 >= 0.0) { n += t0 * t0 * t0 * t0 * dot(G[schneePerm(tafel, ii + schneePerm(tafel, jj)) % 12], x0); }\n" + // prettier-ignore
                "    let t1 = 0.5 - dot(x1, x1);\n" +
                "    if (t1 >= 0.0) { n += t1 * t1 * t1 * t1 * dot(G[schneePerm(tafel, ii + oi + schneePerm(tafel, jj + oj)) % 12], x1); }\n" + // prettier-ignore
                "    let t2 = 0.5 - dot(x2, x2);\n" +
                "    if (t2 >= 0.0) { n += t2 * t2 * t2 * t2 * dot(G[schneePerm(tafel, ii + 1 + schneePerm(tafel, jj + 1)) % 12], x2); }\n" + // prettier-ignore
                "    return 70.0 * n;\n" +
                "}",
            // die Zunge der Form (A154, Kern `zungeTafelAn` Zeile für Zeile): bilinear auf dem polaren Gitter der Tafel ab Zeile 2
            form:
                "fn schneeForm(tafel: texture_2d<f32>, p: vec2<f32>) -> f32 {\n" +
                "    if (textureLoad(tafel, vec2<i32>(0, 1), 0).r < 0.5) { return 0.0; }\n" +
                "    let d = p - vec2<f32>(textureLoad(tafel, vec2<i32>(1, 1), 0).r, textureLoad(tafel, vec2<i32>(2, 1), 0).r);\n" + // prettier-ignore
                "    let r = length(d);\n" +
                `    if (r > textureLoad(tafel, vec2<i32>(4, 1), 0).r) { return 0.0; }\n` +
                `    var a = atan2(d.y, d.x) / 6.283185307179586 * ${f(Z.winkel)};\n` +
                `    if (a < 0.0) { a = a + ${f(Z.winkel)}; }\n` +
                `    if (a >= ${f(Z.winkel)}) { a = a - ${f(Z.winkel)}; }\n` +
                `    let b = min(${f(Z.reihen - 1)}, log(r / textureLoad(tafel, vec2<i32>(3, 1), 0).r + 1.0) / textureLoad(tafel, vec2<i32>(5, 1), 0).r);\n` + // prettier-ignore
                `    let i = i32(floor(a)) % ${Z.winkel};\n` +
                `    let i1 = (i + 1) % ${Z.winkel};\n` +
                `    let j = min(${Z.reihen - 2}, i32(floor(b)));\n` +
                "    let fu = a - floor(a);\n" +
                "    let fv = b - f32(j);\n" +
                `    let j0 = j + ${Z.kopf};\n` +
                "    let h0 = mix(textureLoad(tafel, vec2<i32>(i, j0), 0).r, textureLoad(tafel, vec2<i32>(i1, j0), 0).r, fu);\n" + // prettier-ignore
                "    let h1 = mix(textureLoad(tafel, vec2<i32>(i, j0 + 1), 0).r, textureLoad(tafel, vec2<i32>(i1, j0 + 1), 0).r, fu);\n" + // prettier-ignore
                "    return mix(h0, h1, fv);\n" +
                "}",
            zunge:
                "fn schneeZunge(tafel: texture_2d<f32>, p: vec2<f32>) -> f32 {\n" +
                `    return ${oktaven} + schneeForm(tafel, p);\n` +
                "}",
        };
    }
    // → der Knoten der Zunge (wgslFn, `schneeZunge(tafel, p)`), ein Gedächtnis des Texts (die Oktaven aus dem Kern im Schlüssel)
    _schneeZungeFn(T) {
        const W = this._schneeZungeTexte();
        const M = this._schneeZungeFnStand;
        const text = W.zunge + W.rausch + W.form;
        if (M && M.text === text && M.T === T) return M.zunge;
        const zunge = T.wgslFn(W.zunge, [T.wgslFn(W.rausch, [T.wgslFn(W.perm)]), T.wgslFn(W.form)]);
        this._schneeZungeFnStand = { text, T, zunge };
        return zunge;
    }
    // DIE PERM-TAFEL DER SAAT (schnee7): die 512 Werte `perm` des Rauschens der Lage (vendor/simplex-noise) als EINE Textur 512 × 1
    // (R8, der Wert × 255) — ein Gedächtnis des Rauschens: ihr Schlüssel ist das Rauschen selbst, eine Reise in eine andere Saat
    // schreibt die Werte in dieselbe Textur (kein Stoff baut neu). Der Schreiber des Bands (`_eisSchneeBand` je Takt) fragt sie
    // mit, so trägt das erste Bild nach dem Sprung die Zunge des neuen Orts. Fehlt dem Rauschen die Tafel, bricht sie laut.
    // A154: dieselbe Tafel trägt ab Zeile 1 die Zunge der Form (Kern `zungeTafel`, ein Gedächtnis mit dem Schlüssel Rauschen · Form
    // · Kühlung des Orts) — ohne sie stand ein Kegel in Erd-m im Panorama weiß ab der Linie des Orts, am Boden daneben nicht.
    _schneeZungeTafel() {
        const L = this._gelaende();
        const GK = globalThis.__gelaendeCore;
        const Z = GK.ZUNGE_TAFEL;
        const n = L.noise;
        const T = L.erbgut && L.erbgut.terme;
        const form = (T && T[0] && T[0].form) || null;
        const kuehl = L.ort && L.ort.kuehlungKJeM;
        let t = this._schneeZungeTex;
        if (!t) {
            const D = new Float32Array(Z.breite * (Z.kopf + Z.reihen));
            t = this._schneeZungeTex = new THREE.DataTexture(D, Z.breite, Z.kopf + Z.reihen, THREE.RedFormat, THREE.FloatType); // prettier-ignore
            t.magFilter = t.minFilter = THREE.NearestFilter;
            t.generateMipmaps = false;
            t.name = "schnee-zunge-tafel";
        }
        const U = t.userData;
        if (U.rausch !== n || U.form !== form || U.kuehl !== kuehl) {
            const D = GK.zungeTafel(L);
            t.image.data.set(D);
            Object.assign(U, { rausch: n, form, kuehl });
            t.needsUpdate = true;
            // DER NERV DER TAFEL (gelaende-core `zungeTafelHaelt`): die GPU liest den Kegel des Bodens, nie einen anderen
            const h = GK.zungeTafelHaelt(D, L);
            if (h) this._bruchMelden(`SCHNEE DER FORM: ${h.was} ${h.wert.toFixed(2)} (Schwelle ${h.schwelle}) — das Panorama trägt einen anderen Kegel als der Boden · Täter gelaende-core.js zungeTafel`); // prettier-ignore
        }
        return t;
    }
    // DIE DECKE DES SCHNEES AM ORT AUF DER GPU (schnee7): glatt(Band, y + Zunge(x, z)) — das Band der Welt (`eisSchnee`, Schreiber
    // `_eisSchneeBand`) und die Zunge des Kerns (`_schneeZungeFn`), bit-nah zum Kern `schnee` (Anteil 0…1). `y` die Höhe (float),
    // `xz` der Ort (vec2, Welt). Leser: der Halm (`_halmImJahr`): wo die Decke liegt, steht kein Halm über ihr.
    _schneeDeckeAm(T, y, xz) {
        const HU = this._hydroUniformen();
        if (!HU || !HU.eisSchnee)
            throw new Error("Decke des Schnees: das Band des Schnees fehlt (hydroSurfaceUniforms.eisSchnee)");
        const tafel = this._schneeZungeTafel();
        const zunge = this._schneeZungeFn(T)({ tafel: T.texture(tafel), p: xz });
        return T.smoothstep(HU.eisSchnee.x, HU.eisSchnee.y, y.add(zunge));
    }

    // DIE LINIEN DES EISES (stoffe.K3): das Gesetz des Kerns (`eisDicke` auf dem Feld dieser Naht) je Knoten der Säule
    // (`EIS.saeule` logarithmisch: 0,1 · 0,67 · 4,5 · 30 m) als zwei Höhen — `null`, über der das Eis beginnt, und `voll`,
    // über der es trägt (`EIS.traegt`). Das Eis wächst mit der Höhe (kälter) und schwindet mit der Säule (träger): je Säule
    // ist jede Linie EINE Höhe (Halbierung auf 1 cm zwischen 10 m unter und 1 km über dem Meer, an den Enden geklemmt).
    // `traegtAb` ist die tiefste tragende Höhe der Welt (die flachste Säule; Infinity: nirgends) — der billige Beweis jedes
    // Lesers. Gerechnet je Welt-STUNDE der Saison (das Eis wächst in ~9 Tagen vom ersten zum tragenden; eine Stunde trägt
    // unter 1 mm), je Feld (die Naht), Meer und Stoff (`_wasserStoff`: ρ, c, T_schmelz des Wassers, ρ, L, k des Eises) — nie je Bild;
    // Bild und Körper lesen dieselbe Stunde. Der Leser zahlt sieben Vergleiche, solange Saison und Stoff stehen.
    _eisLinien() {
        const st = this.state;
        const c = this._eisLinienStand;
        const W = this._stoff("wasser");
        const E = this._stoff("eis");
        const gleich =
            c &&
            c.rho === W.rho &&
            c.c === W.c &&
            c.tSchmelz === W.tSchmelz &&
            c.eisRho === E.rho &&
            c.eisL === E.L &&
            c.eisK === E.k;
        if (gleich && c.phase === st.seasonPhase && c.feld === this._temperaturFeld && c.wasser === st.waterLevel)
            return c;
        const K = globalThis.__gelaendeCore;
        const L = this._gelaende();
        const stunden = K.TEMPERATUR.jahrTage * 24;
        const saison = Math.floor(st.seasonPhase * stunden) / stunden;
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : (L.baseHeight || 0) - K.GRUND.meerUnterBasis;
        if (gleich && c.saison === saison && c.feld === this._temperaturFeld && c.wl === wl)
            return Object.assign(c, { phase: st.seasonPhase, wasser: st.waterLevel });
        const S = K.EIS.saeule;
        const stoff = this._wasserStoff();
        const [unten, oben] = [wl - 10, wl + 1000];
        // die Linien tragen das Süßwasser (Ashton, monoton in y); das Meer trägt EINE Dicke am Spiegel (B18, `meerEis` aus
        // planet-core `meereisDicke`) — der Shader mischt beide nach dem Meer-Anteil wie der Kern (`eisDicke`)
        const M = K.meerEis(L, wl, saison, (tr) => this._temperaturFeld(wl, tr));
        const grund = globalThis.__planetCore.meereisHaelt(M.h, M.tW, M.tS);
        if (grund)
            this._bruchMelden("MEEREIS: " + grund + " — Täter gelaende-core meerEis (B18, Quelle Perovich 2003)");
        const linie = (tiefe, soll) => {
            const dicke = (y) => K.seeEisDicke(L, y, saison, tiefe, (tr) => this._temperaturFeld(y, tr), stoff);
            let [lo, hi] = [unten, oben];
            if (dicke(lo) >= soll) return lo;
            if (!(dicke(hi) >= soll)) return hi;
            while (hi - lo > 0.01) {
                const m = (lo + hi) / 2;
                if (dicke(m) >= soll) hi = m;
                else lo = m;
            }
            return hi;
        };
        const knoten = [0, 1, 2, 3].map((i) => S[0] * (S[1] / S[0]) ** (i / 3));
        const voll = knoten.map((d) => linie(d, K.EIS.traegt));
        return (this._eisLinienStand = {
            phase: st.seasonPhase,
            wasser: st.waterLevel,
            saison,
            feld: this._temperaturFeld,
            wl,
            rho: W.rho,
            c: W.c,
            tSchmelz: W.tSchmelz,
            eisRho: E.rho,
            eisL: E.L,
            eisK: E.k,
            null: knoten.map((d) => linie(d, 1e-3)),
            voll,
            meer: M.h,
            traegtAb: M.h >= K.EIS.traegt ? unten : voll[0] < oben ? voll[0] : Infinity,
        });
    }

    // DER STOFF DES WASSERS (stoffe.K1 × K3): die Zeilen wasser und eis der Stoff-Tafel (`_stoff`) — ρ·c der Säule, T_schmelz
    // und ρ, L, k des Eises sind die Zahlen, mit denen der Kern den Wasserkörper und sein Eis rechnet (`wasserKoerper`,
    // `eisDicke`); dieselbe Eis-Zeile, die der Schritt-Klang und der gleitende Leib lesen. Leser: die Linien des Eises
    // (`_eisLinien`) und die Linse des Meers.
    _wasserStoff() {
        return { wasser: this._stoff("wasser"), eis: this._stoff("eis") };
    }

    // DIE NÄSSE (wetter.K2) — EIN Zustand der Welt aus dem Wetter-Feld (`state.naesse`, 0 trocken … 1 nass, der Film): Regen
    // benetzt, ohne Regen verdunstet der Film nach Sonne, Wind und den Poren des Bodens (`_naesseKurve`) — exakt je Schritt, also
    // dieselbe Nässe nach 600 Takten wie nach einem Schritt von 600 s (die Bühne der Linse `werkbank licht --naesse`). Ohne `dt`
    // zählt die Spiel-Zeit seit dem letzten Ruf (`_tickRain`). Die Leser sind der EINE Welt-Stoff (`_naesseImStoff`) und die
    // Pfütze in den Mulden des Bodens (`_pfuetzeKnoten`) über `atmoUniforms.naesse` (der Regen schlägt Ringe nach
    // `atmoUniforms.regen`); den Dach-Pool seiner Himmels-Sicht wählt derselbe Takt (`_dachTakt`).
    _naesseTakt(dt) {
        const st = this.state;
        const N = AnazhRealm.NAESSE;
        const lauf = dt == null;
        if (lauf) {
            dt = Number.isFinite(this._naesseUhr) ? st.spielZeit - this._naesseUhr : 0;
            this._naesseUhr = st.spielZeit;
        }
        const wf = this._weatherFieldFor(st.weather);
        // DIE NÄSSE-DOSIS DER WELT (stoffe.K4, `_werkAlter`): je Welt-Uhr, die verging, der Regen des Wetter-Felds des Worts
        // (`WEATHER_FIELD[weather].rain` — der Übergang ist Bild, das Wort ist das Wetter) × die Tage des Gesetzes, aufsummiert
        // im worldMeta (`nassTage`, reist im Stand). Bis w28-lava-nachlauf schrieb sie der Schreiber der Uhr (`_uhrSetzen`) je
        // Stunde der SICHT: ein Zug am Regler im Regen ließ jedes Werk um Tage rosten. Mehr als EIN Zug seit dem letzten Takt ist
        // ein Sprung der Welt-Uhr (`_weltUhrNimm`: Stand, Mitspieler): seine Tage tragen den Regen der Front (`_regenSprung`), nie
        // das Wort des Augenblicks.
        const wm = st.worldMeta;
        const regen = AnazhRealm.WEATHER_FIELD[st.weather];
        if (lauf && dt > AnazhRealm.WETTER_ZUG_SEK && wm)
            wm.nassTage = (+wm.nassTage || 0) + this._regenSprung(st.spielZeit - dt, st.spielZeit);
        else if (lauf && dt > 0 && wm && regen && regen.rain > 0)
            wm.nassTage = (+wm.nassTage || 0) + (dt / this._kalender().tagS) * regen.rain;
        const n0 = Number.isFinite(st.naesse) ? st.naesse : 0;
        const ziel = wf.rain > N.regenAb ? 1 : 0;
        // ein Sprung der Welt-Uhr faltet den Regen der Front über die Stunden davor (`_naesseAusUhr`) — nie das Wort des
        // Augenblicks über die ganze gesprungene Spanne (bis A160: Sonne nach dem Sprung, der Regen 2 min davor, alles trocken)
        // — vorwärts wie zurück: die Rückkehr der Schau trug sonst die Nässe des Ziels in die trockene Stunde (A160: 0,555 statt 0)
        const sprung = lauf && (dt > AnazhRealm.WETTER_ZUG_SEK || dt < 0);
        const b = sprung ? {} : null;
        const n = sprung ? this._naesseAusUhr(st.spielZeit, b) : AnazhRealm._naesseKurve(n0, wf, dt);
        const bruch = b && AnazhRealm.naesseUhrHaelt(n, b, b.rateMin);
        if (bruch) this._bruchMelden(bruch);
        st.naesse = Math.abs(n - ziel) < N.ruhe ? ziel : n; // am Ziel steht sie (der Fixpunkt, an dem der Regen schläft)
        // DER TROCKEN-WEG DER WELT (stadtklima#1, `_naesseAm`): 1 − Film, solange er steht; ohne Regen wächst er mit der Rate
        // weiter, wenn der Film der Welt schon trocken ist — der Schatten der Häuser trocknet mit seinem Anteil der Rate nach
        const q1 = AnazhRealm._trockenAnteil(wf);
        const weg0 = n0 <= 0 && Number.isFinite(this._naesseWeg) ? this._naesseWeg : 1 - n0;
        // (A160) nach dem Sprung ist auch der Weg eine Funktion der Uhr: seit dem letzten Regen der Faltung mit der Rate des Himmels
        const wegSprung = b && Math.max(1 - st.naesse, b.seitRegen * AnazhRealm._trockenRate(wf));
        this._naesseWeg = ziel
            ? 1 - st.naesse
            : Math.min(1 / q1 + 1, b ? wegSprung : weg0 + Math.max(0, dt) * AnazhRealm._trockenRate(wf));
        const U = this._ensureAtmoUniforms();
        U.naesse.value = st.naesse;
        U.regen.value = ziel ? wf.rain : 0;
        U.naesseWeg.value = this._naesseWeg;
        this._dachTakt();
        this._schattenTakt(q1);
        // der Regen des Felds speist See und Fluss (wetter.K3) über die EINE Uhr des Pegels (`_pegelUhr`, je Welt-Sekunde): bis
        // hier fragte die Nässe ihn zusätzlich je Bild — 0,055 ms je Bild, solange der Schatten der Häuser trocknet (≈ 30 Welt-min)
        return st.naesse;
    }

    // DIE NÄSSE AUS DER UHR (A160, Satz 8: eine Funktion, kein gehaltener Wert): die Faltung des Wetter-Gesetzes über die
    // Vergangenheit am Ort — Zug für Zug (`WETTER_ZUG_SEK`) das Wort, das zu seiner Uhr galt (das stehende Wort des Spielers in
    // seiner Spanne, sonst die Front `_wetterAmOrt`, im laufenden Zug `state.weather`), durch dieselbe Kurve wie der Takt
    // (`_naesseKurve`: Regen benetzt, ohne Regen verdunstet der Film nach Sonne, Wind und Poren). Der Anfang liegt so weit zurück,
    // wie der langsamste trockene Himmel einen vollen Film braucht (dort ist er sicher 0, oder ein Regen danach sättigt ihn) —
    // nach einem Sprung steht im ersten Bild die Nässe, die dort kalt gerechnet stünde. → n 0 … 1; `aus` nimmt { seitRegen, regenS }
    // für den Nerv (`naesseUhrHaelt`). Leser: `_naesseTakt` beim Sprung der Welt-Uhr; gate:wetter-wache (NZ).
    _naesseAusUhr(t, aus) {
        const st = this.state;
        const N = AnazhRealm.NAESSE;
        const Z = AnazhRealm.WETTER_ZUG_SEK;
        const pm = st.playerMesh;
        const [x, z] = pm ? [pm.position.x, pm.position.z] : [0, 0];
        const W = AnazhRealm.WEATHER_FIELD;
        let traeg = Infinity;
        for (const w in W) if (W[w].rain <= N.regenAb) traeg = Math.min(traeg, AnazhRealm._trockenRate(W[w]));
        const kJetzt = Math.floor(t / Z);
        const k0 = kJetzt - Math.min(720, Math.ceil(1 / traeg / Z) + 1);
        const wortAb = st.wetterWort ? st.wetterBis - globalThis.__phytoCore.wortDauer() : Infinity;
        let [n, seitRegen, regenS] = [0, Infinity, 0];
        for (let k = k0; k <= kJetzt; k++) {
            const u = k * Z;
            const wort =
                k === Math.floor(st.spielZeit / Z)
                    ? st.weather
                    : st.wetterWort && u >= wortAb && u < st.wetterBis
                      ? st.wetterWort
                      : this._wetterAmOrt(x, z, u);
            const wf = this._weatherFieldFor(wort);
            const dt = Math.min(Z, t - u);
            n = AnazhRealm._naesseKurve(n, wf, dt);
            if (wf.rain > N.regenAb) [seitRegen, regenS] = [0, dt];
            else seitRegen += dt;
        }
        if (aus) Object.assign(aus, { seitRegen, regenS, rateMin: traeg, wf: this._weatherFieldFor(st.weather) });
        return n < N.ruhe ? 0 : n;
    }

    // DER NERV DER NÄSSE NACH DEM SPRUNG (A160, still bis zum Bruch, O(1) auf den Zahlen der Faltung): die Kurve hat zwei Schranken
    // aus ihrem Gesetz — im Regen nie trockener als ein Film, der seit dem Anfang des Zugs benetzt (1 − e^(−regenS·rain/benetzenS)),
    // ohne Regen nie nasser als ein voller Film, der seit dem letzten Regen mit der langsamsten trockenen Rate fiel (Penman 1948:
    // die erste Trocken-Stufe verdunstet mit konstanter Rate). → null | die Meldung mit Wert, Schranke und Täter
    static naesseUhrHaelt(n, b, rateMin) {
        const N = AnazhRealm.NAESSE;
        if (!b || !Number.isFinite(n)) return null;
        if (b.wf && b.wf.rain > N.regenAb) {
            const unten = 1 - Math.exp((-b.regenS * b.wf.rain) / N.benetzenS) - 1e-6;
            if (n < unten)
                return `NÄSSE NACH DEM SPRUNG: im Regen ${n.toFixed(3)} < ${unten.toFixed(3)} (benetzen ${N.benetzenS} s) · Täter stamm/bild-himmel.js _naesseAusUhr`;
            return null;
        }
        const oben = Math.max(0, 1 - b.seitRegen * rateMin) + 1e-6;
        if (n > oben)
            return `NÄSSE NACH DEM SPRUNG: ${Math.round(b.seitRegen)} s nach dem Regen ${n.toFixed(3)} > ${oben.toFixed(3)} (Penman 1948, Rate ${rateMin.toExponential(2)}/s) · Täter stamm/bild-himmel.js _naesseAusUhr`;
        return null;
    }
    // DER NERV DER SCHLIERE (A160, still bis zum Bruch, O(1) auf den Zahlen, die der Regen ohnehin setzt): die Schliere ist der Weg
    // eines Tropfens in der Belichtung — Länge im Band der Tropfen 1–5 mm (Gunn & Kinzer 1949: 4,03–9,09 m/s × 1/60 s = 6,7–15,2 cm),
    // Deckung je Pixel höchstens tau/T (Garg & Nayar 2004: 1,18 ms von 16,7 ms = 0,07). → null | die Meldung mit Wert, Band und Täter
    static regenSchliereHaelt(laenge, deckung) {
        if (!(laenge >= 0.067 && laenge <= 0.152))
            return `SCHLIERE DES REGENS: Länge ${Number(laenge).toFixed(3)} m außer 0,067–0,152 m (Gunn & Kinzer 1949) · Täter foundry-core.js REGEN_GESETZ fall × belichtung`;
        if (!(deckung <= 0.07 + 1e-9))
            return `SCHLIERE DES REGENS: Deckung ${Number(deckung).toFixed(3)} > 0,07 (Garg & Nayar 2004, tau/T) · Täter foundry-core.js REGEN_GESETZ deckung`;
        return null;
    }
    // DER SELBSTTEST der Schliere: das Gesetz still, die alte Deckung 0,72 und ein Fall von 20 m/s feuern. → [] | Verstöße
    static regenSchliereHaeltSelbsttest() {
        const v = [];
        const H = AnazhRealm.regenSchliereHaelt;
        if (H(6.5 / 60, 0.07)) v.push("das Gesetz feuert");
        if (!H(6.5 / 60, 0.72)) v.push("deckende Schliere 0,72 feuert nicht");
        if (!H(20 / 60, 0.05)) v.push("Schliere aus 20 m/s feuert nicht");
        return v;
    }

    // DER SELBSTTEST: im Regen trocken feuert, nass still; trocken lange nach dem Regen nass feuert, trocken still. → [] | Verstöße
    static naesseUhrHaeltSelbsttest() {
        const v = [];
        const regen = { rain: 0.6 };
        const klar = { rain: 0 };
        const H = AnazhRealm.naesseUhrHaelt;
        if (!H(0, { wf: regen, regenS: 120, seitRegen: 0 }, 1e-3)) v.push("im Regen trocken feuert nicht");
        if (H(0.9, { wf: regen, regenS: 120, seitRegen: 0 }, 1e-3)) v.push("im Regen nass feuert");
        if (!H(0.9, { wf: klar, regenS: 0, seitRegen: 5000 }, 1e-3)) v.push("lange nach dem Regen nass feuert nicht");
        if (H(0.2, { wf: klar, regenS: 0, seitRegen: 600 }, 1e-3)) v.push("nach dem Regen abklingend feuert");
        return v;
    }

    // DAS WORT, DAS GILT (w4-grundstellung): ein Wort der Achse (`WEATHER_INTENSITY`) gilt, wie es ist; jedes andere — keins,
    // `undefined`, ein fremdes — zeigt die Welt als „sunny“ (jeder Leser: `_weatherFieldFor`, `_weatherBlendedValue`, `_weatherIsWet`,
    // die Tönung), und so reist es. Leser: die Zeile „weather“ des Speicher-Gesetzes und das Laden (`_loadStateRestoreBasicState`).
    // Bis grund-ohne-fehlalarm trug der Stand das rohe Feld: ein Grund aus einer Welt ohne Wort stand ohne „weather“, das Laden
    // schrieb „sunny“, und die Grundstellung nannte „weather undefined → sunny“ (Radeon eba9bf8f; GTX 24.11. an Ort und Stelle wie
    // nach Tür und Neuladen)
    static _wetterGilt(w) {
        return typeof w === "string" && Object.hasOwn(AnazhRealm.WEATHER_INTENSITY, w) ? w : "sunny";
    }

    // Der EINE Wetter-Schreiber: state.weather wird SOFORT gesetzt (weather_is + DSL reagieren instant),
    // die Transition ist rein visuell (Skybox + Symphonie cross-faden ~45 s). Aufrufer: DSL-Op `weather`
    // (Quelle = die DSL-Quelle: emotion:<Achse> · nexus · rule:<Herkunft> · human · remote:<Peer> · llm:grok …)
    // und der Auto-Zug (_wetterUhrTakt, „auto-zug") — nie ein roher Flip am Blend-System vorbei.
    // DIE WETTER-WACHE: `weatherEffectTime` unter 0 ist der Halt einer Messung (die Bühne der Linsen,
    // scripts/lib/ausgabe-aufnahme.cjs `__wetterHalten`; im Spiel steht er auf 0). Halt heißt Halt:
    // solange er steht, dreht KEIN Schreiber das Wetter. Bis V18.534 hielt sie nur den Auto-Zug — der OMEN
    // fand in einem Boot sunny → rainy bei eingefrorener Uhr (ein anderer Schreiber: Nexus, Emotion, Gesetz).
    // DAS GESETZ DER SCHREIBER (`_himmelSchreiber`, Leben-Schau 2): der SPIELER schreibt, und sein Wort steht
    // (`wetterWort`, bis „setze wetter frei"); ein Gesetz des Spielers schreibt wie er; solange das Wort steht, dreht
    // weder der Zug noch die Welt das Wetter (false). Ohne Wort schreibt die WELT (Nexus, seine Gesetze, die Emotion,
    // die Wesen) nie selbst: sie WÜNSCHT das nächste Wort — ein AKT mit Welt-Uhr-Stempel (`_wunschAkt`, Rückgabe "wunsch"),
    // der Zug zieht es in seinem Takt (`WETTER_ZUG_SEK`). Vorher hielt „setze wetter sonnig" bis zum nächsten Nexus-Regen
    // (alle 4,7 s). `zug` ({ von, beginn, wunsch }) trägt der Wetter-Zug: sein Übergang ist eine Funktion der Welt-Uhr — aus
    // dem Wort der Front `von`, ab `beginn`, über die Dauer des Gesetzes (nie die Laune einer Seite), gleich welcher Übergang
    // lief —, sein Schreiber der gezogene Wunsch oder die Front. `akt` ({ w }): der Wunsch kam als Akt eines Mitspielers.
    _setWeather(name, quelle, zug, akt) {
        if (!(name in AnazhRealm.WEATHER_INTENSITY)) return false;
        if (this._messHalt()) {
            this.log(`Wetter gehalten: ${quelle || "?"} wollte ${name}`, "DEBUG");
            return false;
        }
        const wer = this._himmelSchreiber(quelle, "wetter");
        if (wer === "welt" || wer === "eigen") {
            if (this.state.wetterWort) {
                this.log(
                    `Wetter gehalten: ${quelle || "?"} wollte ${name} — es gilt das Wort des Spielers (${this.state.wetterWort})`,
                    "DEBUG"
                );
                return false;
            }
            if (wer === "welt") {
                this._wunschAkt(name, quelle || "?", akt);
                return "wunsch";
            }
        }
        // DAS GESETZ DES SPIELERS SCHREIBT WIE ER (wetter-ein-schreiber): sein Wort steht, bis der Spieler es freigibt. Bis dahin
        // schrieb ein Gesetz ohne stehendes Wort `state.weather` neben dem Zug — zog eine Seite den Zug für einen späten Wunsch neu
        // (`_wunschNimm`, nach einem Reload `_akteNachholen`), überschrieb er das Gesetz nur dort (CI 140255711447, gate:mp-sync (f)
        // „A sunny von rule:human · B rainy von rule:emotion:sorrow“; die Linse gate:wetter-wache (GZ)).
        // DAS WORT IST GESCHICHTE (A160, Satz 8): es steht ab der Tat-Uhr `akt.w` (sonst jetzt) für die Dauer einer Front am Ort
        // (`wortDauer`, die gedeckte Spanne der Lage = 1 440 s), dann läuft es in die Funktion aus (`_wetterWortLaeuft`, der Takt).
        if (wer === "spieler" || wer === "gesetz") {
            const ab = akt && Number.isFinite(akt.w) ? akt.w : this.state.spielZeit;
            this.state.wetterWort = name;
            this.state.wetterBis = ab + globalThis.__phytoCore.wortDauer();
            this.state.wetterEin = AnazhRealm.WETTER_UEBERGANG_S; // es wächst über die Kuppel ein (`wortKuppel`)
            this.state.wetterWuensche = [];
        }
        const oldWeather = this.state.weather;
        this.state.weather = name;
        // der wahre Schreiber (affekt.K4#2): der Zug nennt den Wunsch der Welt, den er zog, oder die Front — auch wenn das Wort
        // blieb (bis feld.K2#2 hieß ein still gezogener Wunsch weiter „front")
        const wunsch = quelle === "auto-zug" && zug && zug.wunsch;
        this.state.wetterSchreiber = quelle !== "auto-zug" ? quelle || "?" : wunsch ? wunsch.quelle : "front";
        if (zug) {
            this.state.weatherTransition = null;
            this.requestWeatherTransition(name, AnazhRealm.WETTER_UEBERGANG_S, zug.von, zug.beginn);
        } else if (oldWeather !== name) {
            this.requestWeatherTransition(name, undefined, oldWeather);
        }
        // updateSkyboxWeather wird nicht direkt gerufen —
        // _applyDayNightToScene übernimmt das pro Frame.
        this.updateCreatureEmotions();
        return true;
    }

    // DER SPIELER GIBT DAS WETTER FREI („setze wetter frei"): sein Wort fällt, ein alter Wunsch der Welt mit ihm; das Wetter
    // steht bis zum nächsten Zug der Welt-Uhr, dann zieht es wieder.
    _wetterFreigeben(quelle) {
        const wer = this._himmelSchreiber(quelle, "wetter");
        if (wer !== "spieler" && wer !== "gesetz") return false;
        this.state.wetterWort = null;
        this.state.wetterBis = null;
        this.state.wetterWuensche = [];
        this._wetterZug = Math.floor(this.state.spielZeit / AnazhRealm.WETTER_ZUG_SEK);
        return true;
    }

    // DAS WORT LÄUFT AUS (A160, Satz 8): ein Wort ohne Ende gibt es nicht — fehlt `wetterBis` (ein alter Stand ohne Zeit) oder ist
    // die Uhr darüber, fällt es, und der Takt zieht die Front am Ort mit dem Übergang AUS dem Wort. Rückgabe: das Wort lief aus.
    _wetterWortLaeuft() {
        const st = this.state;
        if (!st.wetterWort || st.spielZeit < st.wetterBis) return false;
        this.log(
            `Wetter-Wort ${st.wetterWort} lief aus (bis ${st.wetterBis}, Uhr ${Math.round(st.spielZeit)})`,
            "DEBUG"
        );
        st.wetterWort = null;
        st.wetterBis = null;
        st.wetterWuensche = [];
        return true;
    }

    // DER WUNSCH DER WELT IST EIN SCHREIB-AKT (feld.K2#2, Lockstep: Zufall und Takt nur aus Saat, Welt-Uhr und Akten). Jede Seite
    // trägt ihre eigene Welt-Stimme (Nexus, seine Gesetze, das Gemüt ihres Spielers) — ihr Wunsch ist darum keine Funktion von Saat
    // und Uhr, er ist eine EINGABE: er steht mit seinem Stempel der Welt-Uhr `w` in der Liste der Wünsche (`wetterWuensche`) und
    // reist als Akt über den dsl-Kanal (`p2pBroadcastDsl` mit Stempel und Quelle), der Empfänger nimmt ihn mit DEM Stempel des
    // Absenders (`akt`). Der Zug k zieht den letzten Wunsch aus dem Fenster des Zugs davor (`_wunschDesZugs`) — auf jeder Seite
    // derselbe, gleich in welcher Folge die Akte ankamen. Bis feld.K2#2 hielt jede Seite EINEN Wunsch (`wetterWunsch`), den ihr
    // eigener Nexus schrieb: unter Last zog A „rainy von rule:emotion:sorrow", B „sunny von rule:nexus" (2 von 3 Läufen).
    _wunschAkt(wort, quelle, akt) {
        const w = akt ? akt.w : this.state.spielZeit;
        if (this._wunschNimm({ wort, quelle, w }) && !akt)
            this._aktSenden({ type: "dsl", program: ["weather", wort], w, quelle });
    }

    // Ein Wunsch tritt in die Liste (je Stempel, Wort und Quelle EINMAL — ein doppelt empfangener Akt ist einer); sie trägt nur die
    // Fenster, die ein Zug noch zieht. Kam er spät (sein Fenster ist das des Zugs, der schon zog — der Mitspieler war voraus), zieht
    // der Zug neu: das Wetter ist eine Funktion des Fensters, nie der Ankunft. → ob er neu war
    _wunschNimm(wunsch) {
        const st = this.state;
        const Z = AnazhRealm.WETTER_ZUG_SEK;
        if (!(wunsch.wort in AnazhRealm.WEATHER_INTENSITY) || !Number.isFinite(wunsch.w)) return false;
        const L = (st.wetterWuensche || []).filter((x) => Math.floor(x.w / Z) >= Math.floor(st.spielZeit / Z) - 1);
        if (L.some((x) => x.w === wunsch.w && x.wort === wunsch.wort && x.quelle === wunsch.quelle)) return false;
        // DER STAND TRÄGT JE FENSTER NUR DEN WUNSCH, DEN SEIN ZUG ZIEHT (speicher.K3, Linse (D)): `_wunschDesZugs` liest je
        // Fenster den spätesten Stempel (bei gleichem Stempel das größere Wort|Quelle) — jeder andere Wunsch desselben Fensters hat
        // keinen Leser. Das Maximum ist dasselbe, gleich in welcher Folge die Akte ankamen (Lockstep bleibt); ein Akt, der dem
        // Wunsch seines Fensters nicht vorgeht, ist keiner (auch nach `_akteNachholen`). Bis 30.11. hielt die Liste JEDEN Wunsch
        // zweier Fenster: 1,0 km in 6 min ohne Edit schrieb 3,8 oder 5,7 kB in den Stand, je nachdem, wo der Gang im Fenster
        // endete — (D) stand an fremden Köpfen rot (CI 141619018449, 141682511001, 141693436677: Platte 12,7 kB gegen 10 kB).
        const neu = { wort: wunsch.wort, quelle: String(wunsch.quelle).slice(0, 80), w: wunsch.w };
        const fenster = Math.floor(neu.w / Z);
        const geht = (a, b) => a.w > b.w || (a.w === b.w && a.wort + "|" + a.quelle > b.wort + "|" + b.quelle);
        if (L.some((x) => Math.floor(x.w / Z) === fenster && !geht(neu, x))) return false;
        st.wetterWuensche = L.filter((x) => Math.floor(x.w / Z) !== fenster).concat(neu);
        if (this._wetterZug !== undefined && Math.floor(wunsch.w / Z) === this._wetterZug - 1 && !this._messHalt())
            this._wetterZugZiehen(this._wetterZug);
        return true;
    }

    // Der Wunsch, den der Zug `zug` zieht: der letzte (der späteste Stempel; bei gleichem Stempel das größere Wort|Quelle) aus dem
    // Fenster des Zugs davor — oder keiner.
    _wunschDesZugs(zug) {
        const Z = AnazhRealm.WETTER_ZUG_SEK;
        let best = null;
        for (const x of this.state.wetterWuensche || [])
            if (
                Math.floor(x.w / Z) === zug - 1 &&
                (!best || x.w > best.w || (x.w === best.w && x.wort + "|" + x.quelle > best.wort + "|" + best.quelle))
            )
                best = x;
        return best;
    }

    // [ATMOSPHERE] Startet einen Cross-Fade. Default-Dauer via _emotionModulate aus den Emotionen
    // (peace ×1.6 langsamer, chaos ×0.4 schneller); eine explizite Dauer (`dauerS`, Sekunden der Welt-Uhr) überschreibt.
    // `beginn` ist die Welt-Uhr (s), ab der er läuft — ohne sie jetzt. Bis zeit-ein-kalender trug er Millisekunden (`duration`).
    requestWeatherTransition(target, dauerS, fromWeather, beginn = this.state.spielZeit) {
        // D5a (V18.128) — das Vokabular ist die WEATHER_INTENSITY-Tabelle
        // (sunny · rainy · stormy), nicht mehr das harte Binär-Paar.
        if (!(target in AnazhRealm.WEATHER_INTENSITY)) return false;
        // die Dauer 0 ist ein SPRUNG (die Bühne: `__uebergangFaellt`, der Referenz-Bogen): das Wort steht wie kalt geladen, auch
        // über der fernen Kuppel (`wetterEin` 0 → `wortKuppel` 1 ab dem ersten Bild)
        if (dauerS === 0 && this.state.wetterWort === target) this.state.wetterEin = 0;
        let dur;
        if (typeof dauerS === "number" && Number.isFinite(dauerS)) {
            dur = Math.max(0.1, dauerS);
        } else {
            // Default mit Emotion-Modulation
            const modulated = this._emotionModulate(AnazhRealm.WETTER_UEBERGANG_S, {
                peace: { mul: 1.6 }, // peace=1 → ×1.6 (72s)
                chaos: { mul: 0.4 }, // chaos=1 → ×0.4 (18s)
                sorrow: { mul: 1.2 }, // sorrow zieht Wolken langsam-melancholisch
            });
            dur = Math.max(8, Math.min(120, modulated));
        }
        const wt = this.state.weatherTransition;
        let from = typeof fromWeather === "string" ? fromWeather : this.state.weather;
        if (wt && wt.from && wt.to && wt.to !== target) {
            // Mitten im Übergang — behalte Vorgänger-from, aber neues to.
            from = wt.from;
        } else if (wt && wt.to === target) {
            // Schon auf demselben Ziel — no-op (idempotent).
            return true;
        }
        if (from === target) {
            // Schon dort, kein Übergang nötig.
            this.state.weatherTransition = null;
            this._regenWeg(target, target, beginn, 0); // ab `beginn` regnet, was das Wort trägt (wetter.K3)
            return true;
        }
        this.state.weatherTransition = {
            from,
            to: target,
            progress: 0,
            dauer: dur,
            startedAt: beginn,
        };
        this._regenWeg(from, target, beginn, dur); // der Weg des Regens folgt dem Übergang auf der Welt-Uhr (wetter.K3, feld.K2#2)
        return true;
    }

    // Pro Frame: treibt weatherTransition.progress auf der Welt-Uhr (`startedAt` und `dauer` in s der Welt-Uhr); bei ≥ 1
    // state.weather = to, Transition genullt. Währenddessen wirken Skybox-Mul (_applyDayNightToScene) und die Klang-Welt (der
    // Regen liest das transition-aware Wetter-Feld `_weatherFieldFor` — kein zweiter Schreiber).
    tickWeatherTransition(_currentTime) {
        const wt = this.state.weatherTransition;
        if (!wt) return;
        wt.progress = Math.max(0, Math.min(1, (this.state.spielZeit - wt.startedAt) / wt.dauer));
        if (wt.progress >= 1) {
            // Übergang abgeschlossen: state.weather steht seit dem Aufruf auf dem Ziel; der nächste
            // DayNight-Tick setzt die finale Skybox-Tönung (currentTint direkt).
            this.state.weatherTransition = null;
        }
    }

    // DIE KARTE IST EIN ORGAN DES BILDS (studio11 7.12.): Karte, Sicht, Grat-Himmel, Boden und Sonnen-Sicht wohnten in der Ankunft —
    // ihre Leser sind Luft, Schatten, Sicht und Kette, und der Wirt einer Bühne (der Stamm ohne Ankunft, huelle `weltEngine`) fand sie
    // nicht: `_luftEnsure` brach dort, studio8 schrieb ihm darum einen neuen Text, und der baute an der Welt jedes Programm neu
    // (`_luftFaden`). Der Text zog byte-gleich hierher; die Ankunft trägt nur noch, was ankommt.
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
_stammZonen(AnazhRealm, [AnazhRealm_bild_himmel]);

// ===== ATLAS · Bild/himmel — Außen-Konstanten =====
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
// Gitters dazu als Float32 im Main, 2,25 MB); seit licht1 (8.12.) misst er gar nicht — die Blende ist eine Funktion von Uhr,
// Himmel und Ort (`_lichtDerKarte`, welt-licht `belichtungDerStunde`).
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
// DAS LICHT DES AUGES (`_dayNightApplyAugenLicht`): jede dem Auge zugewandte Fläche zeigt in seinem Schein dieselbe
// Helligkeit wie am Mittag — die 18-%-Karte in `karteM` das Mittelgrau (die Stärke folgt der Belichtung: das Auge
// adaptiert an sein Licht). Es ist ein Platz des Licht-Pools mit Himmels-Ersatz (K11) und fällt nach dem EINEN Punktlicht-
// Gesetz (fachwerk `lichtAbfall`, K11b): mit `abfall` 1 und dem weiten Kern `kernM` 8 (ein Schein, keine Flamme) zeigt die
// Wand in 0,3 m 1,03× die Karte in 2 m (ihre Maserung), in 10 m 57 %, in 15 m 23 % (bis K11b, Legacy-Abfall (1 − d/R):
// 1,09× · 56 % · 28 %), und an `reichweiteM` fällt es stetig auf 0. Werkbank 11.10., echte GPU, Auge 11: mit 1/d ohne
// Kern lag die Wand in 0,2–0,6 m weiß ohne Maserung (Helligkeit 210), mit 1/d² alles hinter 3 m schwarz. `kelvin` 4 750 —
// warmweiß, derselbe Farbort wie bis K11b das Hex 0xffe2c6 (eine Flamme, 0xffc489, tönte den Fels orange); der Himmel am Auge
// (`_himmelAmAuge`) liest die Himmels-Sicht im Umkreis `umkreisM`, neu nach `neuM` Metern Weg.
AnazhRealm.AUGEN_LICHT = Object.freeze({
    karteM: 2,
    abfall: 1,
    kernM: 8,
    reichweiteM: 20,
    kelvin: 4750,
    umkreisM: 4,
    neuM: 0.25,
});
// DAS SAISON-GESETZ (foundry-core SAISON_GESETZ, V18.527): die Jahres-Stützstellen des Studios — der EINE Leser
// (`_saisonMul`, `_saisonPraesenz`; ihre Leser jede Stufe: Stoff, Karte, Fern-Krone), fail-closed in EINER Gültigkeits-Wand: je
// Stütze Tönung, Laub-Präsenz und Blüte, die Typen des Jahrs (vegetation.K5). `kartenGewicht` und `karteSchwelle` liest die Welt
// seit w21 nicht mehr (ihre Karte backt im Jahr, `_karteJahr`) — ihr Leser ist der Impostor des Labors (worlds/terrain).
AnazhRealm._saisonGesetz = function () {
    const SG = AnazhRealm.Gesetz("terrain:SAISON_GESETZ", null);
    if (
        SG &&
        Array.isArray(SG.stuetzen) &&
        SG.stuetzen.length === 4 &&
        SG.stuetzen.every((s) => s && Number.isFinite(s.ti) && Number.isFinite(s.pr) && Number.isFinite(s.bl)) &&
        Number.isFinite(SG.bau) &&
        Number.isFinite(SG.stroh) &&
        Number.isFinite(SG.mulMin) &&
        Number.isFinite(SG.mulMax) &&
        SG.typ &&
        Number.isFinite(SG.typ.laub) &&
        Number.isFinite(SG.typ.bluete) &&
        Number.isFinite(SG.typ.halm)
    )
        return SG;
    return AnazhRealm._kernPflichtBruch("terrain:SAISON_GESETZ");
};
// Die Lage einer Welt-Phase zwischen den vier Stützen des SAISON_GESETZ (Studio-t: 0 Frühling · .25 Sommer · .5 Herbst · .75
// Winter, linear im Ring): die Welt-Phase zählt die Saison-MITTEN (Sommer 0,375) → t = phase − 0,125. Die EINE Lage, die
// Tönung (`_saisonMul`) und Präsenz (`_saisonPraesenz`) lesen.
AnazhRealm._saisonLage = function (phase) {
    const SG = AnazhRealm._saisonGesetz();
    const f = ((((phase - 0.125) % 1) + 1) % 1) * 4;
    const i = Math.floor(f) % 4;
    return { SG, a: SG.stuetzen[i], b: SG.stuetzen[(i + 1) % 4], k: f - Math.floor(f) };
};
// DAS GEWICHT DER HERBST-STÜTZE (jahreslauf#2, phyto-core `herbstImJahr`): ihr Anteil an der Lage der Phase (`_saisonLage`) — 1 in
// der Mitte des Herbsts, linear auf 0 zur Mitte des Sommers und des Winters. Die Uniform `uHerbst` trägt es zum Stoff (`_tickSeason`).
AnazhRealm._herbstGewicht = function (phase) {
    const { SG, a, b, k } = AnazhRealm._saisonLage(phase);
    const H = SG.stuetzen[2];
    return a === H ? 1 - k : b === H ? k : 0;
};
// DIE TÖNUNG DES JAHRS JE ECKE (himmel-buch-1, SAISON_GESETZ `bau` · `stroh`): das Jahr färbt den GRÜNEN Anteil einer Farbe, nie
// den toten. Die lineare Farbe c (die gebackene Ecke, vegFarbe) entmischt in die zwei Glieder des Gesetzes — grün g = `bau`, tot
// n = `stroh`, beide linear — nach kleinsten Quadraten (die GV/NPV-Entmischung der Fernerkundung, Roberts u. a. 1993; Asner &
// Heidebrecht 2002); ihr grüner Anteil α = max(0, c · w) mit dem festen Gewicht w = (g·(n·n) − n·(g·n)) ÷ det. Die Tönung
// c + α · g ⊙ (mul − 1) ist für jede Ecke c = s · g GENAU c ⊙ mul (das Sommer-Laub, α = s), die Ähre und das Stroh (α = 0) stehen
// wie im Studio, das die Wiese im Jahr neu backt und `seedTan` nie tönt. `A` die Algebra (Zahlen oder TSL), c und m je drei
// Kanäle; zurück drei Kanäle. Bis dahin trug jede Gras-Ecke c ⊙ mul: die Ähre lag im Herbst bei Albedo R 1,48.
AnazhRealm._saisonTon = function (A, c, m) {
    const SG = AnazhRealm._saisonGesetz();
    const lin = (hex) =>
        [16, 8, 0].map((s) => {
            const v = ((hex >> s) & 255) / 255;
            return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
    const g = lin(SG.bau);
    const n = lin(SG.stroh);
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const [gg, nn, gn] = [dot(g, g), dot(n, n), dot(g, n)];
    const w = g.map((gi, i) => (gi * nn - n[i] * gn) / (gg * nn - gn * gn));
    const alpha = A.max(A.k(0), A.add(A.add(A.mul(c[0], A.k(w[0])), A.mul(c[1], A.k(w[1]))), A.mul(c[2], A.k(w[2]))));
    return [0, 1, 2].map((i) => A.add(c[i], A.mul(A.mul(alpha, A.k(g[i])), A.add(m[i], A.k(-1)))));
};
AnazhRealm.LUFT = Object.freeze(Object.assign({}, AnazhRealm._atmoKern().luft));
// DIE WOLKEN-SCHICHT (licht.K4, `_wolkenFeld` · `_wolkenKarte` · `_wolkenSchatten`): Höhe, Karte des Wurfs und die Achse des
// Wetters — EINE Tafel im Baustein (welt-licht.js `WOLKEN_SCHICHT`), die Bühne der Studios liest dieselbe.
AnazhRealm.WOLKEN_SCHICHT = __weltLicht.WOLKEN_SCHICHT;
// DER RUFER DER ART HIMMEL (`_entwurfHimmelRufen`): ein Bau je Minute und 500-m-Zelle (der Vertrag, ergaenzer.md), die Kuppel
// 512² in acht Zeilen-Phasen, ihr Licht gedeckelt bei 6·10⁴ (Halbfloat trägt bis 65 504)
// kuppel·zeilen: die Karte der Sicht (`_himmelKarte`) und ihre Zeilen-Phasen; sonneRad, augeM: der Sprung, nach dem sie ganz malt
// (0,57° Sonne je Bild — der Tag von 24 min läuft 0,004° je Bild bei 60 Hz, ein Bild von 0,7 s 0,2°; 50 m Auge je Bild). 768² mit
// 12 Phasen: 49 k Texel je Bild (0,17° je Texel am Horizont), das ganze Malen nach einem Sprung 590 k in einem Bild
AnazhRealm.HIMMEL_ENTWURF = Object.freeze({
    zelleM: 500,
    minuteS: 60,
    kuppel: 768,
    zeilen: 24,
    deckelLicht: 6e4,
    sonneRad: 0.01,
    augeM: 50,
});
// DER NERV DER KARTE (A210, rein, O(1)): die Karte der Sicht steht, sobald ihr Pass einmal malte und danach mehr Takte ungemalt
// bleibt, als ein Umlauf der Phasen hat — genau EINMAL beim Überschreiten (der Takt darauf meldet nicht noch einmal)
AnazhRealm.himmelKarteSteht = (passGemalt, stumm, zeilen) => passGemalt > 0 && stumm === zeilen + 1;
// die Stütze des Wolken-Wegs (`_wolkenWind`): exakt je 4 s der Wolken-Uhr, dazwischen das Trapez (Sprung ≈ 2 cm ≪ 1′ der Schicht)
AnazhRealm.WOLKEN_WEG_STUETZE_S = 4;
// DAS SCHIRM-DREIECK (welt-licht.js `schirmDreieck`): EIN Dreieck über den ganzen Schirm in der Form von r184 `QuadMesh`, sein
// Fragment aus `fn()` — die Pässe der Atmosphäre und das Ausgabe-Dreieck jeder Bühne (`_buehneRender`) teilen Geometrie und Kamera;
// die Bühne der Studios zeichnet ihre Tafeln mit demselben.
AnazhRealm._schirmDreieck = __weltLicht.schirmDreieck; // der Baustein der Engine (welt-licht.js), die Bühnen der Studios zeichnen mit ihm
// DER HIMMEL (V18.530): die Sichtbarkeit seiner Punkte ist Physik. `grenzgroesse` = Dämmerungs-Anker [Sonnenhöhe
// in Grad, Grenzgröße des bloßen Auges]: im hellen Tag (≥ 10°) ist nichts zu sehen, nahe dem Horizont gerade die
// Venus, bei Sonnenuntergang der Abendstern (−3), am Ende der bürgerlichen Dämmerung (−6°) die hellsten Sterne
// (+1,5), der nautischen (−12°) +4, in astronomischer Nacht (−18°) +6. Die Punkte selbst — Sterne, Veränderliche und die
// Planeten als PUNKTE des Feldes — sind die Sicht der Kosmos-Funktion (welt-licht.js `kosmos`, `_kosmosJetzt`); ihre Zahl,
// ihre Größenklassen, ihre Töne und ihre Folge trägt keine Tafel hier. `kosmosSchrittTage` = die Stufe des Tags, in der
// Planeten und Veränderliche nachziehen (eine Viertelstunde: der schnellste Planet wandert darin ≤ 0,02°).
AnazhRealm.HIMMEL = Object.freeze({
    grenzgroesse: __weltLicht.GRENZGROESSE, // die Anker der EINEN Tag-Achse (welt-licht.js `tagAchse`)
    kosmosSchrittTage: 1 / 96,
    // DER SCHRITT DES JAHRS (`_tickSeason`): der Drift malt Tönung, Laub, Schneegrenze, Pegel und die Karte des Jahrs je 1/2 000
    // der Phase neu (Jahr 2 400 s der Kalender-Uhr → je 1,2 s)
    saisonSchritt: 1 / 2000,
    // DIE STÜTZEN DER WOLKE AM ORT (`_dayNightApplySkybox` → `_wolkenAmOrt`): der Ort auf `wolkeM` Meter, die Welt-Uhr auf `wolkeS`
    // Sekunden, die Achse des Worts auf `wolkeSchicht` gerastert — die Felder der Wolke (Front, Feuchte, Temperatur) tragen
    // Kilometer und Stunden
    wolkeM: 8,
    wolkeS: 1,
    wolkeSchicht: 0.002,
    // DIE STERNSCHNUPPEN IM FELD (`_meteore`, welt-licht.js `meteorStunde`): Plätze für so viele Meteore zugleich, je einer aus so
    // vielen Punkten (der Kopf und die Spur der Nachwirkung des Auges, `METEOR.nachS`) — Punkte des EINEN Sternfelds, gesehen wie jeder Stern
    meteor: Object.freeze({ plaetze: 2, punkte: 48 }),
    // DIE STREU-FUNKTION DES AUGES (stern-bild, `_buildStarField`; Spencer u. a. 1995): f(θ) = 2,61·10⁶ e^(−(θ/a)²) + 20,91/(θ + a)³
    // + 72,37/(θ + a)² (θ in Grad, a 0,02°) — die Anteile bis 10° (`gebiet`) Kern 3 280 · nah 3 284 · fern 2 365 von 8 929; jeder
    // Saum ist auf diesem Gebiet normiert. Das Licht eines Punkts trägt `aKante` (`_sternKante`, `theta0` 0,03° = 1,5 a an der
    // Feldgrenze); sein Bild reicht, bis der Saum unter `ende` fällt — mindestens `minPx` Pixel (der Kern, σ ≈ 0,3 Pixel).
    // `ende` (stern-groesse 2): EINE Stufe der Ausgabe über Schwarz im belichteten Raum — sRGB⁻¹(1/255) = 0,000304 (die Nacht
    // zeigt linear, `tonKurve` Fuß × 0): darunter trägt der Saum kein Bit, das Quad endet ohne sichtbare Kante
    // `schwelle` (stern-sicht): DIE SCHWELLE DES SCHIRMS — der belichtete Wert (L × k) des Kerns eines Punkts an der Grenzgröße, summiert über die Pixel (stern-uhr; bis dahin die Spitze am Kern-Pixel),
    // des Auges: 0,0334 legt die Tonkurve (Fuß 6,25·x²) auf 0,0070 linear = 20 von 255 über schwarzem Himmel, der feinste Punkt,
    // der auf dem Schirm als Punkt steht; eine Klasse heller 2,5-mal, zwei Klassen bis zur Schulter. Vor hellem Himmel hebt der
    // Knoten den Schritt, bis er auf dem Schirm gleich weit trägt (`vorHimmel`, `_buildStarField`)
    sternBild: Object.freeze({
        a: 0.02,
        kern: 0.367,
        nah: 0.368,
        fern: 0.265,
        theta0: 0.03,
        gebiet: 10,
        ende: 0.000304,
        minPx: 1,
        schwelle: 0.0334,
        // das Bild-Weiß im belichteten Raum (stern-groesse): ab 1 zieht die Tonkurve jeden Ton zu Weiß (`tonKurve`, `BELICHTUNG.weiss`) —
        // ein Kern über ihm steht als Scheibe auf Weiß, deren Fläche sein Licht trägt (`_buildStarField`)
        weiss: 1,
        // die Untergrenze von σ_o in Pixeln (stern-uhr, Nenner des Knotens): bei 0,01 Pixel steht
        // erf(½ ÷ (√2 σ_o)) = erf(35) in float32 auf 1 — der ganze Kern in EINEM Pixel, die Grenze ändert keinen Wert, sie hält nur
        // den Nenner endlich (σ_o → 0 bei groben Pixeln: 0,04 Pixel im Szenen-Ziel des Fensters der Station, 270 Zeilen bei 75°)
        sigmaMin: 0.01,
    }),
    // die Leuchtdichte der Vollmond-Scheibe in cd/m² (≈ 2 500; ihr Licht ADDIERT sich zum Himmel vor ihr — am Tag steht sie
    // als blasser Schleier im Blau, 2 500 gegen ≈ 5 000–8 000 cd/m², nachts als die hellste Fläche des Bilds)
    mondCd: 2500,
    // DAS GESICHT DES MONDS (stern-ring, `_mondPhase`): die Wellen des Rauschens auf der Einheitskugel (Maria, ihr Saum, die Narben der
    // Krater), die Schwelle der Maria (~31 % der Vorderseite), ihre Kante, die Albedo von Hochland und Mare im Mittel 1 (0,69·1,162 +
    // 0,31·0,639 = 1; das Verhältnis 0,55 = 0,07/0,127) und die Fleckung der Narben
    mondGesicht: Object.freeze({
        lambda: Object.freeze([1.6, 3.7, 14]),
        schwelle: 0.14,
        kante: 0.08,
        hoch: 1.162,
        mare: 0.639,
        narbe: 0.08,
        // das Auge an der Scheibe: der Exponent der Helligkeit (CIE L*, Kubikwurzel) und das Bild-Weiß des Hochlands (unter der
        // Schulter 0,76 der Tonkurve PBR Neutral)
        auge: Object.freeze({ exponent: 1 / 3, weiss: 0.7 }),
    }),
    // DIE SONNE (Integration 05.10.): der Körper steht `koerperAbstandM` vor der Kamera (Sonne und Mond, vor der Skybox
    // bei 500 m); die Scheibe trägt den echten Winkel `sonneWinkelGrad` (0,53°) und die Leuchtdichte `sonneCd` ×
    // ihre Farbe — über dem HDR-Hof der Skybox (Scheibe + Halo ≈ 2,6 linear), sonst deckte das Mesh die Mitte grau.
    koerperAbstandM: 380,
    sonneWinkelGrad: 0.53,
    sonneCd: 1.6e9,
});
// DAS LICHT EINES PUNKTS der Größenklasse m als Halbmesser in Grad (`_sternPunkt`, das Instanz-Attribut `aKante`): θ0 · 10^(0,2·(G − m))
// — (aKante ÷ θ0)² ist E ÷ E_G der Feldgrenze; wie weit sein Bild reicht, rechnet der Knoten aus diesem Licht (`sternBild.ende`).
// DAS AUGE EINES PUNKTS (stern-sicht, `_buildStarField`): die Verstärkung Auge → Schirm im belichteten Raum — Schwelle ÷ (E_G ×
// SB.kern): das Licht des Kerns eines Punkts an der Grenzgröße G (E_G = sternLx0 · 10^(−0,4·G) ÷ EINHEIT_LX), summiert über
// die Pixel, steht auf `sternBild.schwelle` — das Gesamtlicht (Anteil 1), seit stern-uhr in jeder Lage unter dem Raster gleich
// und vom Pixel unabhängig (der Kern ist über die Fläche des Pixels integriert); bis stern-uhr las das Auge die Spitze des
// Gauß an der Pixelmitte. Pixel und Halbmesser bleiben die Rufform der Leser. Leser: `_dayNightApplyStarField`, die Linse 12 SICHT.
AnazhRealm._sternAuge = (G, _pixel, _radius) => {
    const eG = (__weltLicht.KOSMOS.sternLx0 * 10 ** (-0.4 * G)) / __weltLicht.EINHEIT_LX;
    const S = AnazhRealm.HIMMEL.sternBild;
    return S.schwelle / (eG * S.kern);
};
// DIE FEHLERFUNKTION (stern-uhr): Abramowitz–Stegun 7.1.26, Fehler ≤ 1,5·10⁻⁷ — [p, a1 … a5], die Tafel der Funktion `erf`
// im Stern-Knoten (`_buildStarField`)
AnazhRealm.ERF_AS = Object.freeze([0.3275911, 0.254829592, -0.284496736, 1.421413741, -1.453152027, 1.061405429]);
// die Größe eines dunklen Platzes im Feld (die Sternschnuppe, die nicht fällt, `_meteore`): kein Licht, kein Stern der Linsen
AnazhRealm.METEOR_AUS = 99;
AnazhRealm._sternKante = (m) => {
    const S = AnazhRealm.HIMMEL.sternBild;
    return S.theta0 * Math.pow(10, 0.2 * (__weltLicht.KOSMOS.feldGrenze - m));
};
// DIE MATRIX EINES PUNKTS (`_buildStarField`, `_kosmosFeldZeit`): der Punkt (x, y, z) auf der Kuppel des Felds, das Quad zur
// Mitte gewandt (die Kamera — starField folgt ihr), Kante 1 — die Kante der Streu-Scheibe trägt der Stoff (`uPixel` × `aKante`, Lehre 22)
AnazhRealm._sternMatrix = (sf, i, x, y, z) => {
    const T =
        AnazhRealm._sternMatrixTmp ||
        (AnazhRealm._sternMatrixTmp = {
            pos: new THREE.Vector3(),
            quat: new THREE.Quaternion(),
            scale: new THREE.Vector3(),
            m: new THREE.Matrix4(),
            von: new THREE.Vector3(0, 0, 1),
            zu: new THREE.Vector3(),
        });
    T.pos.set(x, y, z);
    T.zu.copy(T.pos).negate().normalize();
    T.quat.setFromUnitVectors(T.von, T.zu);
    T.scale.set(1, 1, 1);
    T.m.compose(T.pos, T.quat, T.scale);
    sf.setMatrixAt(i, T.m);
};
// MONDLICHT: nachts wird das Haupt-Richtlicht zur Mondquelle (gegenüber der Sonne, kühl + gedämpft →
// gerichtete Nacht-Schattierung mit tiefen Schwärzen) statt die Nacht per Post-FX aufzuhellen.
// `r/g/b` = HUE (Purkinje-Mond 0x9fb8dc aus dem Gesetz `ATMO_GESETZ.nacht.mond` — `_atmoSonne(e)` und das Labor lerpen
// unter dem Horizont exakt hierher; b>r = kühl), `intensity` = Helligkeit; Wetter dimmt den Mond.
AnazhRealm.MOONLIGHT = __weltLicht.MOONLIGHT; // welt-licht.js: der Hue aus `ATMO_GESETZ.nacht.mond`, die Helligkeit 0,65
// DIE TAFELN DER EINEN ATMOSPHÄRE (D3, Hillaire 2020; `_atmoLutBau`): Größen (Texel) und Marsch-Schritte. Transmittance
// 256×64 und Ψ_ms 32×32 je Medium, die Himmels-Sicht 192×108 je Stufe der Sonne, die Umgebung 128×64 (Equirekt, PMREM).
// mediumStufe: die Stufe des Mediums im Logarithmus der Extinktion (`_atmoMediumJetzt`) — 2 % halten den Zenit-Durchlass
// der klaren Luft (Aerosol-Tiefe 0,18) unter einer 8-bit-Stufe; ein Übergang klar → Sturm (Faktor 13) sind 130 Stufen.
AnazhRealm.ATMO_LUT = __weltLicht.ATMO_LUT; // welt-licht.js — die Größen und Schritte der Tafeln (`atmoTafeln`)
// DER BODEN DER ATMOSPHÄRE (D3): die gemessene Welt-Albedo (linear) — das Mittel aus Laub und Wald-Boden der Albedo-Tafel
// (spec/farbe/albedo-tafel.json, ist.welt; `werkbank albedo --tafel`), nie ein Grau 0,3. Er trägt die untere Hälfte der EINEN
// Umgebung — den Boden, den jeder nahe Stoff spiegelt; die Mehrfachstreuung sieht seine Leuchtdichte ohne Buntheit (welt-licht.js
// `ATMO_ERDE`, w25-ferne-licht: sein Grün trug den Horizont grün). w4-ferne-blau setzte das Mittel der Fern-Farbe ±100 km
// (0,1130/0,1344/0,0646, G/B 2,1 statt 3,1) für beide: der graue Boden der Ferne stand in jeder nahen Spiegelung, der Film der
// Tore las als Milch (gate:portal-membran H, Radeon: milchweiß 4,7 → 5,3 % > 5 %) — heil-w4-ferne-blau.
AnazhRealm.ATMO_BODEN = __weltLicht.ATMO_BODEN; // welt-licht.js — [0,1003 · 0,1385 · 0,0449]
// Licht-Rig: KEY_BASE skaliert die Rayleigh-Lichtmenge aufs Schlüssellicht (Mittag ≈ 2.6·0.913). Ziel key-dominant (Vorlage dir/(amb+hemi) ≈ 15:1); die Schattenseite trägt der Himmel.
AnazhRealm.KEY_BASE = __weltLicht.KEY_BASE; // welt-licht.js — 2,6
// r128→r184-Licht-Übersetzung (three.js r155, useLegacyLights → physisch): Legacy-Licht hatte keine
// 1/π-BRDF-Normierung — physikalische Lichter sind bei gleicher Zahl ~π-fach dunkler. Die aus dem
// r128-Studio kopierten Rig-Werte (Key · Hemi-Tag) laufen durch diesen EINEN Faktor;
// die Nacht bleibt unberührt (Mond-Pfad eigen). Kein Tuning-Knopf.
AnazhRealm.LEGACY_LICHT = __weltLicht.LEGACY_LICHT; // welt-licht.js — π
// DIE BELICHTUNG (licht.K1, `_dayNightApplyBelichtung`) — EINE Eichung mit der Tonkurve (F1): `kurve` ist die Tonkurve des
// Renderers (25a liest sie, three r184: Khronos PBR Neutral), `zielKarte` das k·L der 18-%-Karte, das DIESE Kurve auf Mittelgrau
// legt (sRGB 118, der absolute Anker des Mittags: Luma 110–130; Neutral gibt unter der Schulter x − 0,04 aus, linear 0,18 braucht
// 0,22 — `kartenEichung(kurve, 0)` in scripts/lib/licht-linsen.cjs rechnet es nach). `min` ist nur die Wand gegen ein
// entartetes Licht. Die Stufen der Kamera sind das Gesetz der Leuchtdichte (welt-licht `belichtungVon`, licht7 9.12.: Krawczyk 2005,
// Schlüssel α(L) und Y ÷ (1 + Y), normiert an der Zenit-Sonne USNO 123 790 lx); die Tag-Achse über die Sonnenhöhe (Steigung 0,75,
// Knoten −0,87 bei 10° und −2,17 bei −20°, Gleitung 12°–8°) fiel als Zwilling der Kette.
AnazhRealm.BELICHTUNG = __weltLicht.BELICHTUNG;
// DIE LEERE TAFEL (licht1 8.12.): der Null-Renderer malt keinen Himmel (Lehre 16) — die Karte trägt dort die Sonne allein (`_lichtDerKarte`)
AnazhRealm.TAFEL_LEER = Object.freeze({ W: 3, werte: new Float32Array(9) });
// Mindestabstand zwischen zwei Neuzeichnungen der Umgebung (PMREM) in WELT-Zeit (`spielZeit`, ms). E0 und Tönung zeichnen sie
// nicht mehr neu (`_umgebungLicht`), es bleiben Sonne, Mond, Medium und Höhe des Auges. Bis w4-licht-uhr 6 000 ms Wanduhr: der
// Himmel je Einheit E0 wächst im Übergang klar → Regen mit dem Medium (0,163 → 0,335, etwa β^0,35), die Umgebung zog ihm in
// Stufen nach, auf der GTX alle ~8 Spiel-Sekunden, auf swiftshader jede — das Bild sprang je Gerät anders (licht.K5 GTX
// 0,230 EV/s, takt24c). Im steilsten Anstieg (β ×1,13 je Sekunde) wächst er 0,11 EV je Sekunde: eine halbe Welt-Sekunde hält
// jede Stufe der Umgebung bei 0,05 EV, höchstens zwei PMREM je Sekunde und nur im Übergang, auf jedem Gerät dieselbe Folge.
AnazhRealm.SKY_ENV_REGEN_MIN_MS = 500;
// Die Himmels-Sicht zeichnet neu, wenn Sonne oder Mond um 1/16 einer Spalte ihrer Tafel weiterzogen (`_atmoSichtGilt`; 192
// Spalten: 0,117°, am Schirm 1080 Zeilen und 75° Sichtfeld ≈ 3 Bildpunkte eines Verlaufs, der sich über Hunderte erstreckt) — am
// Standard-Tag (60 min, 0,1° je s) einmal je 1,2 s.
AnazhRealm.ATMO_SICHT_TEILUNG = 16;
// Die Obergrenze der Sonnen-Stufe (`_sonnenStufe`): N·L ändert sich bei einer Drehung um α höchstens um α — unter einer
// 8-bit-Stufe ist sie unsichtbar.
AnazhRealm.SONNEN_STUFE_SCHATTIERUNG = 1 / 255;
// DIE WÖRTER DER JAHRESZEIT (ki.K5): EINE Tafel für `setSeason` und das Gesetz der Werte der DSL (`AnazhRealm.DSL_WERTE`,
// die KI liest sie im Prompt) — bis ki.K5 kannte die KI die Jahreszeiten nur aus einem Beispiel und schrieb für „verwandle die
// welt in einen winter" ["weather","stormy"].
AnazhRealm.JAHRESZEITEN = Object.freeze({
    fruehling: "spring",
    frühling: "spring",
    spring: "spring",
    sommer: "summer",
    summer: "summer",
    herbst: "autumn",
    autumn: "autumn",
    winter: "winter",
    // die phänologischen Wörter (`JAHR_PHAENO`): ihre Saison ist die ihrer Phase — der Frühsommer liegt vor der Sonnenwende
    fruehsommer: "spring",
    frühsommer: "spring",
});
// DIE PHÄNOLOGISCHEN JAHRESZEITEN (lebenszyklus#2, jung1): das Fenster einer Zeit des Pflanzenjahrs in Tagen nach dem
// Frühlings-Äquinoktium (20. März, Phase 0 — `_seasonName`) — ein Wort des Spielers springt auf seine Mitte (`setSeason`), die
// Jungtier-Zeile der Herden zählt in ihm (`_tierJungZeile`). Frühsommer: Blüte des Schwarzen Holunders bis Blüte der Sommerlinde,
// Mittel 1991–2020 27. Mai – 18. Juni (DWD, Phänologische Uhr 2021) = Tag 68–90, Mitte Tag 79 (Phase 0,216).
AnazhRealm.JAHR_PHAENO = Object.freeze({ fruehsommer: Object.freeze([68, 90]) });
// DAS GESETZ DES POLARLICHTS AM HIMMEL (`_polarlicht`, erleben.sinne.feld S1) — die Bänder der Profis:
// · die Linien: grün 557,7 nm (atomarer Sauerstoff O(¹S)) mit dem Fuß bei ≈ 100 km und der Spitze um 110 km, darüber abklingend;
//   rot 630,0 nm (O(¹D)) über 200 km (≈ 200–400 km) — darunter löschen Stöße den langlebigen Zustand (NASA ARES „Auroras“; NOAA SWPC
//   Aurora Tutorial); so steht ein fernes Oval nur noch als roter Saum am Horizont.
// · die Leuchtdichte: 1 kR bei 557,7 nm = 10⁹/4π Photonen s⁻¹ cm⁻² sr⁻¹ = 2,83·10⁻⁷ W m⁻² sr⁻¹ × 682 lm/W ≈ 1,93·10⁻⁴ cd/m²; die
//   Helligkeits-Klassen IBC I–IV = 1 · 10 · 100 · 1 000 kR (I: die Milchstraße, II: dünne Zirren im Mondlicht, III: Haufenwolken
//   im Mondlicht) — das ruhige Oval (Kp 1–2, `MAGNET_GESETZ`) trägt in seiner Mitte `kR` 30 (zwischen II und III), der
//   Nachthimmel daneben 1,6·10⁻⁴ cd/m² (`welt-licht.js`): das Band steht ≈ 36-mal heller als der Himmel ohne Mond.
// · rot 630 nm trägt je Photon 0,885 der Energie und V(630) = 0,265 des Auges: `rotJeGruen` = das Verhältnis der Linien in
//   Photonen (≈ 0,07 je Höhe, integriert ≈ 0,15 — I(630)/I(557,7) 0,1–0,3 im gewöhnlichen Polarlicht) × 0,235 in Leuchtdichte.
// · der Ton: 557,7 nm in CIE 1931 (x 0,34 · y 0,66) → lineares sRGB (0,13 · 1,38 · 0) mit dem Blau des N₂⁺ (427,8 nm) am Fuß;
//   630 nm → (1 · 0 · 0); beide auf Luma 1 (Rec. 709, wie `_lichtLinear`).
// · die Formen: im Oval stehen dünne Bögen (`bogenDickeKm` 18 km quer — stabile Bögen im Mittel 18 km breit, scharfe Grenze
//   bei 8 km, Knudsen u. a. 2001 —, `bogenAbstandKm` 120 km voneinander; ein Band ≈ 100 km trägt mehrere), das Oval faltet sich
//   längs (`falteKm` 400 km, ± `falteGrad`), seine Strahlen stehen `strahlKm` 6 km breit (der Vorhang); Bogen, Band und Vorhang
//   sind dieselbe Schicht aus verschiedenem Abstand. τ der Luft je Luftmasse 0,12 (V-Band).
AnazhRealm.POLARLICHT = (() => {
    const P = {
        hoehenKm: [90, 330],
        proben: 16,
        gruenKm: 110,
        gruenFussKm: 10,
        gruenKopfKm: 40,
        rotKm: 250,
        rotHalbKm: 60,
        rotJeGruen: 0.07 * 0.235,
        kR: 30,
        cdJeKR: 1.93e-4,
        gruenTon: [0.133, 1.326, 0.33],
        rotTon: [1 / 0.2126, 0, 0],
        falteKm: 400,
        bogenDickeKm: 18,
        bogenAbstandKm: 120,
        bogenAtmen: 0.5,
        falteHz: 0.003,
        falteGrad: 0.6,
        strahlKm: 6,
        strahlHz: 0.05,
        strahlTiefe: 0.5,
        wegMax: 30,
        tauLuft: 0.12,
        randU: 3.5,
    };
    // die Summe des grünen Profils über die Proben im Zenit (der Weg 1 je Höhe): sie trägt `an`
    const dh = (P.hoehenKm[1] - P.hoehenKm[0]) / P.proben;
    let norm = 0;
    for (let i = 0; i < P.proben; i++) {
        const h = P.hoehenKm[0] + (i + 0.5) * dh;
        norm +=
            h < P.gruenKm
                ? Math.exp(-(((h - P.gruenKm) / P.gruenFussKm) ** 2))
                : Math.exp(-(h - P.gruenKm) / P.gruenKopfKm);
    }
    return Object.freeze(Object.assign(P, { norm }));
})();

// TRIFFT DER STRAHL DAS OVAL (rein; A173, `_polarlicht`): die Lage im Band (Grad vom Oval) läuft längs der Schicht monoton von
// gMin bis gMax; das Band trägt nur, wo |grad| ≤ rand (randU Halbbreiten + Falte). Mit `T` (TSL) rechnet sie Knoten, ohne Zahlen —
// EIN Gesetz für Bild und Probe.
AnazhRealm.polarlichtStrahlTrifft = (gMin, gMax, rand, T) =>
    T ? gMin.lessThanEqual(rand).and(gMax.greaterThanEqual(rand.negate())) : gMin <= rand && gMax >= -rand;
