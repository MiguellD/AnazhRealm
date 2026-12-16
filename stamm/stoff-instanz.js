class AnazhRealm_stoff_instanz {
    // ===== ATLAS · Stoff/instanz — Instanz-Senken und ihr Zeichner · Laub-Licht · Baum-Wind =====
    // DIE NORMALE DES LAUB-STOFFS (K68-N1): eine Krone mit der Normale der Krone lichtet FLIP-FREI — r184 kehrt die Normale
    // back-facender Fragmente eines doppelseitigen Stoffs um (normalView = normalViewGeometry × faceDirection), die Rückseite
    // einer Karte läse das Ellipsoid nach innen (Prüfer K68: 45–51 % der nahen Dreiecke vom Auge weg, die Nadel-Wedel
    // milchig). Die Normale ist die Geometrie-Normale des Renderers selbst (Instanz-, Batch- und Modell-Rotation), ohne die
    // Seite: beide Seiten einer Karte tragen die Krone an ihrer Stelle. EIN Ort für jeden Kronen-Stoff (Studio, Grammatik).
    // DER EMPFANG OHNE AKNE (w14-lod-sprung): die Krone ist ihr eigener Werfer — der Wurf-Teil der L1 ist eine Teilmenge ihrer
    // Karten (S4), die L0 wirft ihn als Zwilling, und mit der EINEN Krone von L0 und L1 liegt jede nahe Karte in ihrem Wurf.
    // r184 schiebt die Probe jedes Empfängers um normalWorld × normalBias — hier die Normale der KRONE (das Ellipsoid), nie die
    // der Karte: eine Karte schräg zur Krone fand ihren eigenen Wurf unter sich (Radeon am Dorf: ein Akne-Raster auf der nahen
    // Birke, Streifen über die fernen Kronen; bei 8 × Bias fällt beides, bei 3 × nicht). Die Probe rückt längs der FLÄCHE der
    // Karte (`normalFlat`, zum Licht gewendet) um `SCHATTEN_KASKADE.laubTexel` Texel der Kaskade an ihrem Abstand vor die Karte
    // (der Texel wächst mit dem Abstand: texelM[0] je kontaktM) — der Wurf der Nachbarn und des Gerüsts bleibt.
    // EIN KNOTEN FÜR JEDE KRONE (w22-geh-bild, 1310-18): die Probe des Empfangs hängt an nichts, was je Stoff variiert — sie
    // entsteht EINMAL je Welt, jeder Kronen-Stoff trägt DENSELBEN Knoten. r184 schlüsselt das Programm nach der Knoten-id: bis
    // hier baute jeder Kronen-Stoff seine eigene Probe, und jede Art × Stufe, die im Gang erstmals ins Bild trat, baute ihr
    // eigenes Programm im Bild (Mess-Wiese, erster Gang: eiche L0 ×2, fichte L0, birke L0, eiche L1, strauch L0 — Σ 577 ms
    // Radeon, 776 ms GTX, ein Schritt bis 66 ms; der Takt ab p95 trug 30–52 ms Knoten-Bau). Die Linse: playtest 1310-18 (Krone).
    _laubStoffNormale(T, mat) {
        mat.normalNode = T.normalViewGeometry;
        if (!this._laubEmpfang) {
            const K = AnazhRealm.SCHATTEN_KASKADE;
            const flaeche = T.normalFlat.transformDirection(T.cameraViewMatrix);
            const licht = T.normalize(this._windUniformsEnsure().uSunDir);
            const zumLicht = T.select(flaeche.dot(licht).greaterThanEqual(0.0), flaeche, flaeche.negate());
            const luft = T.positionWorld
                .sub(T.cameraPosition)
                .length()
                .mul((K.laubTexel * K.texelM[0]) / K.kontaktM);
            this._laubEmpfang = T.positionWorld.add(zumLicht.mul(luft));
        }
        mat.receivedShadowPositionNode = this._laubEmpfang;
        return mat;
    }

    // DIE BLATT-UNTERSEITE (phyto-core BLATT_UNTERSEITE, 05.10.; K68-N1): ist die GESEHENE Seite des Blatts nach unten gewandt,
    // trägt das Laub die hellere, mattere Unterseite — die Seite ist die Fläche selbst (`normalFlat`, zum Auge gewandt), nie die
    // Licht-Normale: mit der Normale der Krone hieß von unten die ganze Krone Unterseite (Prüfer K68: Nadel-Wedel von unten
    // mint-weiß, Kronen-Luma +15–49 %). Dieselben Zahlen wie das Labor (foundry-core `injectWind`). EIN Ort für jeden Laub-Stoff.
    _laubUnterseite(T, farbe) {
        const BU = globalThis.__phytoCore.BLATT_UNTERSEITE;
        const ny = T.normalFlat.transformDirection(T.cameraViewMatrix).y;
        const grau = T.mix(farbe, T.vec3(farbe.dot(T.vec3(0.2126, 0.7152, 0.0722))), BU.grau).mul(BU.hell);
        return T.mix(farbe, grau, T.float(0.5).sub(ny.mul(BU.steil)).clamp(0.0, 1.0));
    }

    // DAS LAUB-LICHT IM STOFF (K19): jeder Laub-Stoff der Welt (Foundry-Laub und Blatt-Karte, das Grammatik-Laub) rechnet je
    // direktem Licht den EINEN Laub-Licht-Term (phyto-core `laubDurchlass`, hier über der TSL-Algebra) in seiner Lichtung —
    // das Lichtmodell des Standard-Stoffs (r184 PhysicalLightingModel), dessen `direct` nach der Physik des Stoffs den
    // Durchlass der Rückseite addiert: `lightColor` trägt den Schatten der Kaskade, die Normierung ist die Lambert-Antwort der
    // Vorderseite (diffuseColor/π ausgeschrieben — ein Fn-Aufruf ohne Layout baute seinen Rumpf erst im Compiler). Kein
    // Szenen-Licht, kein zweiter Stoff: das Laub bleibt EIN Programm je Stoff. `nadel`: true — die Blatt-Karte erkennt die
    // Nadel an ihrer Atlas-Zelle (u ≥ LAUB_LICHT.nadelAbU); false — Klinge und Blatt-Geometrie sind Laub; eine Funktion — die
    // ferne Karte liest die Nadel ihrer Schicht (`_karteNadel`), der Knoten entsteht je Programm-Bau. `narbe` (ein Knoten,
    // optional; der Halm: uv.y, `_halmStoff`): die Tiefe Λ des Stoffs in der Narbe — jedes direkte Licht erreicht ihn × exp(−K(θ)
    // · Λ) (phyto-core `halmNarbe`, θ der Winkel der Quelle zum Zenit), Lambert, Glanz und Durchlass zugleich. "durch" — die
    // Geometrie trägt je Ecke ihr Durchlicht (Attribut `durch`, vec4: rgb das Durchlicht, das der Kern rechnet — die Moos-Triebe,
    // gelaende-core `moosTriebFarbe`: das Blättchen aus EINER Zellschicht lässt im Grün ≈ 2,5 × durch, was es spiegelt) und die
    // Rückseite strahlt es statt Albedo × tau; die Keule bleibt die des Laubs.
    _laubLichtStoff(mat, nadel, narbe) {
        if (!mat || mat.isNodeMaterial !== true) throw new Error("_laubLichtStoff: kein Knoten-Stoff");
        const T = THREE.TSL;
        const ab = globalThis.__phytoCore.LAUB_LICHT.nadelAbU;
        // der Selbsttest des Nervs: die Mutante „Kern getauscht, Stoff byte-alt" (gleicher Schlüssel, neue Generation) feuert, ohne Bruch still
        if (!AnazhRealm._laubLichtSchluesselHaelt(1, 2, "s", "s") || AnazhRealm._laubLichtSchluesselHaelt(1, 2, "s|g1", "s|g2"))
            this._bruchMelden("SCHLÜSSEL: der Nerv schweigt an der Mutante „Kern getauscht, Stoff byte-alt“ — Täter stamm/stoff-instanz.js _laubLichtSchluesselHaelt"); // prettier-ignore
        const art =
            typeof nadel === "function" ? "karte" : nadel === true ? "atlas" : nadel === "durch" ? "durch" : "laub";
        const at = art === "karte" ? this._impostorAtlas() : null;
        mat.setupLightingModel = () => {
            const K = AnazhRealm._laubLichtModell(); // je Bau des Programms das Modell der Stunde, nie das des ersten Rufs
            const m = new K(
                art === "karte"
                    ? nadel()
                    : art === "atlas"
                      ? T.select(T.attribute("uv", "vec2").x.greaterThanEqual(ab), T.float(1), T.float(0))
                      : T.float(0),
                narbe || null,
                art === "durch" ? T.attribute("durch", "vec4") : null
            );
            // DIE WACHE DER REIHEN (w27-karte-nadel): je Programm-Bau der Karte liest jeder Leser „karteNadel" und „karteJahr" aus
            // EINEM Knoten (`_karteNadel`) — zwei Knoten eines Namens sind zwei Deklarationen im WGSL, und die Pipeline sagt ab
            // (stadt-voll, GTX 1050: „redeclaration of karteNadelStruct"); sie meldet es vor der GPU beim Namen
            const je = { __proto__: null, karteNadel: new Set(), karteJahr: new Set() },
                da = new Set();
            const geh = (n) =>
                n &&
                n.isNode &&
                !da.has(n) &&
                (da.add(n), je[n.name] && je[n.name].add(n), [...n.getChildren()].forEach(geh));
            if (at) [mat, m].forEach((o) => Object.values(o).forEach(geh));
            for (const k in je)
                if (je[k].size > 1) this._bruchMelden(`KARTE: ${je[k].size} Knoten „${k}" in EINEM Programm`);
            return m;
        };
        // der Schlüssel des Programms trägt die Generation des Licht-Modells: ein getauschter Kern oder Stamm baut ein neues
        // Modell, der Stoff hebt seine Version (`needsUpdate`) und der Renderer baut das Programm neu, statt das alte zu finden
        const schluessel = mat.customProgramCacheKey;
        const self = this;
        let genVorher = null,
            sVorher = null;
        mat.customProgramCacheKey = function () {
            const gen = AnazhRealm._laubLichtModell().gen;
            const s =
                schluessel.call(this) +
                (art === "laub" ? "|laubLicht" : "|laubLicht:" + art) +
                (narbe ? "|narbe" : "") +
                "|g" +
                gen;
            const bruch = AnazhRealm._laubLichtSchluesselHaelt(genVorher, gen, sVorher, s);
            if (bruch) self._bruchMelden(bruch);
            genVorher = gen;
            sVorher = s;
            return s;
        };
        // die Version des Stoffs ist eine FUNKTION der Generation (kein gehaltener Wert, den ein Nachzieher richtig hielte): r184 liest
        // sie je Bild (`renderObjects.get`: version ≠ → Schlüssel neu), ein Tausch des Kerns oder Stamms hebt sie, O(1) je Bild
        let basis = mat.version - AnazhRealm._laubLichtModell().gen;
        Object.defineProperty(mat, "version", {
            configurable: true,
            get: () => basis + AnazhRealm._laubLichtModell().gen,
            set: (v) => {
                basis = v - AnazhRealm._laubLichtModell().gen;
            },
        });
        mat.userData = mat.userData || {};
        mat.userData.laubLicht = narbe ? art + "+narbe" : art;
        return mat;
    }

    // Das Lichtmodell des Laubs (K19): die Klasse ist die des Standard-Stoffs selbst (sein `setupLightingModel` liefert sie
    // — die Bootstrap-Brücke reicht sie nicht als THREE-Symbol), erweitert um den Durchlass und die Narbe (`_laubLichtStoff`).
    static _laubLichtModell() {
        // ein Gedächtnis dieser Funktion, dessen Schlüssel jede Eingabe trägt: den Bau (der getauschte Stamm), den Kern der Pflanzen
        // (`laubDurchlass`) und den des Geländes (`moosSonne`); jeder Bau zählt eine Generation `gen`, die der Programm-Schlüssel
        // jedes Laub-Stoffs trägt (`_laubLichtStoff`) — ohne sie fand der Renderer zum getauschten Gesetz das alte Programm (B15d)
        const bau = AnazhRealm._laubLichtModell;
        const PC = globalThis.__phytoCore;
        const GK = globalThis.__gelaendeCore;
        const alt = AnazhRealm._laubLichtK;
        if (alt && alt.bau === bau && alt.pc === PC && alt.gk === GK) return alt;
        const T = THREE.TSL;
        const Basis = THREE.MeshStandardNodeMaterial.prototype.setupLightingModel.call(null).constructor;
        const A = AnazhRealm._windTsl(T);
        const durchlass = PC.laubDurchlass;
        class LaubLicht extends Basis {
            constructor(nadel, narbe, durch) {
                super();
                this.nadel = nadel;
                this.narbe = narbe;
                // `durch` je Ecke (vec4, gelaende-core `moosStoff`): xyz das Durchlicht, w der Rest-Himmel occ/kd — die Farbe der Ecke
                // trägt die Dämpfung der Sonne kd, der Himmel des Polsters dämpft nur um occ (der Entwurf: Hemisphäre × occ)
                this.durch = durch ? durch.xyz : null;
                this.himmel = durch ? durch.w : null;
            }
            // DER HIMMEL AM DÜNNEN BLATT (nur mit `durch`): r184 trägt den Himmel der Umgebung als `iblIrradiance` (der Diffus-Anteil
            // fließt in `indirectSpecular`, `irradiance` bleibt ohne Hemisphären-Licht 0) — er dämpft um den Rest-Himmel, und der Himmel
            // HINTER dem Blättchen (die Umgebung an −n, Stufe 1 = Bestrahlung) fällt mit dem Durchlicht des Kerns hindurch: L = τ·E(−n)/π
            // (Jacquemoud & Baret 1990, PROSPECT N = 1: das einschichtige Blatt lässt im Grün ≈ so viel durch, wie es zurückwirft)
            indirect(builder) {
                const env = this.himmel && builder.environmentNode;
                if (env) {
                    const c = builder.context;
                    c.iblIrradiance.mulAssign(this.himmel);
                    const q = env.isTextureNode ? T.pmremTexture(env.value) : env;
                    const hinten = q.context({
                        getUV: () => T.normalWorld.negate(),
                        getTextureLevel: () => T.float(1),
                    });
                    c.reflectedLight.indirectDiffuse.addAssign(hinten.mul(this.durch).mul(this.himmel));
                }
                super.indirect(builder);
            }
            direct(e, builder) {
                const L = e.lightDirection;
                // die Narbe über dem Stoff dämpft die Quelle vor Lambert, Glanz und Durchlass (die Höhe der Quelle in der Sicht)
                const ein = this.narbe
                    ? Object.assign({}, e, {
                          lightColor: e.lightColor.mul(
                              PC.halmNarbe(
                                  A,
                                  this.narbe,
                                  L.dot(T.cameraViewMatrix.transformDirection(T.vec3(0.0, 1.0, 0.0)))
                              ).direkt
                          ),
                      })
                    : e;
                super.direct(ein, builder);
                // das einschichtige Moos-Blättchen (`durch`) trägt den Durchlass seiner Sorte (gelaende-core `moosDurchlass`), das Laub den geteilten
                const nl = T.normalView.dot(L),
                    vl = T.positionViewDirection.dot(L).negate();
                const f = this.durch
                    ? globalThis.__gelaendeCore.moosDurchlass(A, nl, vl)
                    : durchlass(A, nl, vl, this.nadel);
                // die Farbe des Durchlasses: die Albedo × tau, oder je Ecke das Durchlicht des Kerns (Moos: `moosTriebFarbe`)
                ein.reflectedLight.directDiffuse.addAssign(
                    ein.lightColor
                        .mul(f)
                        .mul(this.durch || T.diffuseColor.rgb)
                        .mul(1 / Math.PI)
                );
            }
        }
        LaubLicht.bau = bau;
        LaubLicht.pc = PC;
        LaubLicht.gk = GK;
        LaubLicht.gen = globalThis.__laubLichtGen = (globalThis.__laubLichtGen | 0) + 1;
        AnazhRealm._laubLichtK = LaubLicht;
        return LaubLicht;
    }

    // DER NERV DES SCHLÜSSELS (B15d): zwei Generationen des Licht-Modells tragen nie denselben Programm-Schlüssel — sonst
    // findet der Renderer (r184 `getForRenderCacheKey` = der Schlüssel des Stoffs) zum getauschten Kern das alte Programm, und
    // der Tausch erreicht das Bild nie (Studio 4470 Zug 11: zehnfache Löschung, ΔE00 15,2 → 15,2). Reine Funktion, O(1); null = hält
    static _laubLichtSchluesselHaelt(genVorher, genJetzt, schluesselVorher, schluesselJetzt) {
        if (genVorher == null || genVorher === genJetzt || schluesselVorher !== schluesselJetzt) return null;
        return `SCHLÜSSEL (stamm/stoff-instanz.js, B15d): das Licht-Modell wechselte die Generation ${genVorher} → ${genJetzt}, der Programm-Schlüssel blieb „${schluesselJetzt}" · Schwelle 0 gleiche Schlüssel über zwei Generationen · Täter stamm/stoff-instanz.js (_laubLichtStoff)`; // prettier-ignore
    }

    // Die Schlankheit der Karte (K19): EINE Uniform, das Mittel von δ über die Arten, deren Gestalt geliefert ist
    // (`_baumWindDaten` misst sie, phyto-core `windSchlankheit`) — die Karte zeichnet jede Art aus EINEM Stoff und kennt
    // ihre Art nur als Atlas-Schicht. Vor der ersten Gestalt ist δ 0 (f0 0: die Karte neigt sich mit der Böe, ohne Pendel).
    _karteWindDelta() {
        if (!this._karteWindU) this._karteWindU = THREE.TSL.uniform(0);
        return this._karteWindU;
    }

    // DIE WIND-DATEN EINER ART (K19) für den Stoff ihrer Gruppe, gemessen an der GELIEFERTEN Gestalt: die Vorlagen-Höhe
    // (die Wurzel liegt bei y = 0 — ζ = y / ht), die Schlankheit δ = D(Brusthöhe) / ht des Stamm-Strangs (phyto-core
    // `windSchlankheit` mit der Welt-Skala der Art) und ob sie im Wind steht (Baum und Strauch; der liegende Stamm, der
    // Stumpf, Fels und Bau stehen still). Bis K19 kam δ aus dem Buch-Phänotyp — das Totholz (gebrochene Krone) schwang
    // 42 % zu langsam.
    _baumWindDaten(preset, meshes) {
        const rec = this._foundryRecipeFor(preset);
        if (!rec || rec.panel !== "plant") return null;
        // der tote Baum (ph.tot, `baum_totholz`: Stange und liegender Stamm) hat keine Krone, die den Wind fängt — Koizumi et al.
        // 2010 (Hokkaido, Pappel): die Last des Stamms ist gegen die der Krone vernachlässigbar; er steht still (an 0) wie der
        // Stumpf. Bis A139 schwang er mit an 1 und dem ζ seiner Länge: der liegende Stamm bog sich als Schlauch quer zum Wind
        const an = (rec.kind === "tree" || rec.kind === "shrub") && !(rec.ph && rec.ph.tot) ? 1 : 0;
        if (!an) return null;
        let top = 0,
            rinde = null;
        for (const m of meshes || []) {
            const pa = m && m.position && m.position.array;
            if (!pa) continue;
            if (!rinde && m.kind === "bark") rinde = pa;
            for (let i = 1; i < pa.length; i += 3) if (pa[i] > top) top = pa[i];
        }
        if (!(top > 0)) return null;
        const skala = this._foundryWorldScaleMatrix(preset).elements[5];
        const delta = globalThis.__phytoCore.windSchlankheit(rinde, top, skala);
        if (!(delta > 0)) throw new Error("_baumWindDaten: " + preset + " liefert keinen Stamm-Ring für den Wind");
        // je Art die schlankste ihrer gelieferten Gestalten, das Mittel in der Folge der Werte (w28-funktion-welt): eine Funktion
        // der gelieferten Gestalten, nie ihrer Ankunft — bis hier galt die ERSTE Gestalt je Art, summiert in der Folge der Arten,
        // und zwei Läufe zum selben Ort neigten die Karten mit δ 0,03279 und 0,03274
        if (!this._windDeltaJeArt) this._windDeltaJeArt = new Map();
        const alt = this._windDeltaJeArt.get(preset);
        if (alt === undefined || delta < alt) {
            this._windDeltaJeArt.set(preset, delta);
            let s = 0;
            for (const d of [...this._windDeltaJeArt.values()].sort((a, b) => a - b)) s += d;
            this._karteWindDelta().value = s / this._windDeltaJeArt.size;
        }
        // die Gestalt trägt ihre Art-Größen (A143, `_windArtVon`): ihr Positions-Speicher ist der Schlüssel — das Netz, die
        // Fassade und der Wurf-Zwilling teilen ihn, EIN Stoff je Stoff-Art zeichnet sie alle
        const v = new THREE.Vector3(top, delta, an);
        for (const m of meshes || [])
            if (m && m.position && m.position.array) AnazhRealm._windGestalt().set(m.position.array, v);
        return { ht: top, delta, an };
    }

    // Die TSL-Algebra des Wind-Terms (phyto-core `windAusschlag`) — Rinde, Laub und Karte der Welt rechnen über ihr.
    static _windTsl(T) {
        return {
            k: (n) => T.float(n),
            add: (a, b) => a.add(b),
            mul: (a, b) => a.mul(b),
            min: (a, b) => T.min(a, b),
            max: (a, b) => T.max(a, b),
            pow: (a, b) => T.pow(a, b),
            sin: (a) => T.sin(a),
            sqrt: (a) => T.sqrt(a),
        };
    }

    // Die WGSL-Algebra derselben Gesetze (w25-gpu-wahl): jedes Gesetz über einer Algebra (`_wieseFern`, `_wieseFuss`)
    // schreibt sich über ihr als WGSL-Ausdruck — die Wahl der GPU rechnet es aus DERSELBEN Quelle wie der Stoff
    // (TSL) und die CPU (Zahlen), nie ein Zwilling von Hand. Eine Zahl wird ein f32-Literal, jede Größe ein Ausdruck in Klammern.
    static _wgslAlgebra() {
        const zahl = (n) => {
            if (!Number.isFinite(n)) throw new Error(`_wgslAlgebra: ${n} ist keine endliche Zahl`);
            const t = String(n);
            return "f32(" + (/[.e]/.test(t) ? t : t + ".0") + ")";
        };
        return {
            k: zahl,
            add: (a, b) => `(${a} + ${b})`,
            mul: (a, b) => `(${a} * ${b})`,
            min: (a, b) => `min(${a}, ${b})`,
            max: (a, b) => `max(${a}, ${b})`,
            pow: (a, b) => `pow(${a}, ${b})`,
            sin: (a) => `sin(${a})`,
            sqrt: (a) => `sqrt(${a})`,
        };
    }

    // DER WIND IM PFLANZEN-STOFF (K19): Rinde und Laub jeder Foundry-Pflanze tragen den EINEN Wind-Term (phyto-core
    // `windAusschlag`, hier über der TSL-Algebra) — Stamm, Ast und Blatt je mit ihrer Frequenz, die Last aus der Wind-Zeile
    // des Wetters (U = uWindStrength / WEATHER_WIND_AMP, dieselbe Zeile, die das Wasser kräuselt), die Böe aus WIND_BOE
    // (Gras, Streu und Ohr lesen sie), die Richtung uWindDir. Je Baum: die Höhe H aus seinem Instanz-Stempel aH0 (die
    // Sichthöhe der Stufen-Blende, Vorlage × Instanz-Skala), f0 = kF · δ / H. Die Art-Größen (ht, δ, an) sind ein Stoff-Wert
    // (`userData.windArt`, `_stoffWert`): jede Art zeichnet ihren eigenen Stoff mit DEMSELBEN Knoten — EIN Graph für Laub, einer
    // für Rinde, Wurf und Bau (1310-18; bis dahin eine frische Uniform je Stoff, für r184 ein Programm je Art). r184 rechnet den
    // positionNode VOR der Instanzierung (vendor three.webgpu.min.js: `setupPosition` legt die Zuweisung des positionNode
    // auf den Stapel, die Instanz-, Batch- und Skin-Knoten hängen ihr `positionLocal = M × positionLocal` erst in ihrem
    // setup an, und `StackNode.build` baut die nachgereichten Knoten NACH den ersten): die Phase liest die Welt-Lage aus der
    // EINEN Naht (`_weltNaht`), der Ausschlag (Welt-Meter in Windrichtung, das Flattern entlang der Welt-Normale) geht über
    // sie in die Vorlage zurück — bis K20-N1 wehte der Wind jedes Baums in der Drehung seiner Instanz und wuchs mit ihrer
    // Skala (gate:foundry-impostor C4). Die Naht ist EIN Satz Knoten (`_weltNaht` teilt ihn), der Knoten je Art bleibt einer.
    // Der WURF (kind "schatten": der Wurf-Teil der Foundry-L1, der Zwilling des Werkstatt-Baums) schwingt mit Stamm und
    // Ast wie sein Bild — der r184-Schattenpass zeichnet mit dem positionNode des Stoffs (Lehre 26). Das Blatt-Flattern
    // trägt er nicht: sein Hub (WIND_GESETZ.blatt.hub 0,035 m im Sturm) liegt unter dem Kaskaden-Texel (wurf 0,17 m).
    // Jeder Wurf zeichnet aus EINEM Programm (der eines Baus mit an 0).
    _baumWindStoff(mat, kind, baum) {
        if (!mat || mat.isNodeMaterial !== true || mat.positionNode) return;
        this._windUniformsEnsure();
        const laub = kind === "foliage" || kind === "foliageTex";
        // ohne Wind-Daten (Stumpf, liegender Stamm, Fels) steht der Stoff still (an 0) und teilt doch das Programm der Bäume
        // `baum` "gestalt" (A143, die Foundry: EIN Stoff je Stoff-Art): die Werte trägt die Gestalt (`_windArtVon`)
        const ge = baum === "gestalt";
        mat.userData.windArt = ge
            ? "gestalt"
            : new THREE.Vector3(baum ? baum.ht : 1, baum ? baum.delta : 0, baum ? baum.an : 0);
        mat.userData.baumWind = ge ? "gestalt" : baum ? { ht: baum.ht, delta: baum.delta, an: baum.an } : null;
        if (!this._baumWindKnoten) this._baumWindKnoten = {};
        // die Gestalt mit Jahres-Ecken (`_jahrEcken`): ihr Laub zieht sich zuerst auf seine Mitte (`_jahrLage`), dann weht es
        const jahr = mat.userData.jahr === true;
        const knoten = (laub ? "laub" : "ast") + (jahr ? "|jahr" : "");
        const da = this._baumWindKnoten[knoten];
        if (da) {
            mat.positionNode = da;
            return;
        }
        const T = THREE.TSL;
        const wu = this._ensureWindCoupling(T);
        const WG = globalThis.__phytoCore.WIND_GESETZ;
        const B = AnazhRealm.WIND_BOE;
        // die Art-Größen: je zeichnendem Ding in seiner Bindegruppe (Takt object, `_windArtVon`) — zeichnet die Arena
        // (`_arenaNimmt`, viele Arten in EINEM Zug), trägt sie die Instanz
        const artV = new THREE.Vector3(1, 0, 0);
        const uB = AnazhRealm._windArtKnoten(
            T.uniform(artV).onObjectUpdate(({ object }) => {
                const a = AnazhRealm._windArtVon(object);
                return a ? artV.copy(a) : artV.set(1, 0, 0);
            })
        );
        const A = AnazhRealm._windTsl(T);
        const pG = T.positionGeometry;
        const naht = this._weltNaht(T);
        const pW = naht.lage;
        const ht = uB.x.max(1e-3);
        const H = AnazhRealm._senkenKnoten().attribut("aH0", "float").max(0.5);
        const ort = pW.x.mul(wu.uWindDir.x).add(pW.z.mul(wu.uWindDir.y));
        const g = T.sin(wu.uBoePhase.sub(ort.mul(B.k)))
            .mul(B.amp)
            .add(B.mitte);
        const e = {
            t: wu.uWindTime,
            U: wu.uWindStrength.div(AnazhRealm.WEATHER_WIND_AMP),
            g,
            f0: uB.y.mul(WG.kF).div(H),
            H,
            zeta: pG.y.div(ht),
            rho: T.length(pG.xz).div(ht),
            phi: ort.mul(-B.k),
            psi: pG.x.mul(1.7).add(pG.y.mul(0.9)).add(pG.z.mul(1.3)).div(ht).mul(6.2832),
        };
        const w = globalThis.__phytoCore.windAusschlag(A, e, laub);
        const quer = w.quer.mul(uB.z);
        let off = T.vec3(wu.uWindDir.x.mul(quer), w.hoch.mul(uB.z), wu.uWindDir.y.mul(quer));
        if (laub) off = off.add(naht.richtung(T.normalLocal).mul(w.flattern.mul(uB.z)));
        const lage = jahr ? this._jahrLage(T) : T.positionLocal;
        mat.positionNode = this._baumWindKnoten[knoten] = lage.add(naht.vorlage(off));
    }

    // DAS JAHR IM LAUB (vegetation.K5) — das Studio-Gesetz (foundry-core `injectWind`: transformed = mix(aCenter, transformed,
    // pres)): jedes Blatt (aType SAISON_GESETZ `typ.laub`) zieht sich um die Laub-Präsenz auf seine Mitte, jede Blüte
    // (`typ.bluete`) um die Präsenz der Blüte, alles andere steht — im Winter (0,06) ist die Krone kahl, im Frühling (0,72) treibt
    // sie aus. Mitte und Lage im Raum der Vorlage (r184 rechnet den positionNode vor der Instanz, Lehre 22), im Satz der
    // Nah-Streu beide in Welt-Lage (`_satzBlockEcken`); die Präsenz fährt `_tickSeason` (`uLaubPraesenz`, `_saisonPraesenz`).
    // JE ART (leben.pflanzen.jahreslauf#2): Laub und Blüte rechnet der Stoff aus der Wärme des Jahrs (`uLaubJahr`, `_laubJahr`) und
    // den Schwellen seiner Art (der Stoff-Wert `userData.jahrArt` = phyto-core `phaenoArt`, `_foundryTreeMaterial`) nach DEMSELBEN
    // Gesetz wie die CPU (`_saisonPraesenz` mit Art: phyto-core `laubImJahr` · `bluehImJahr`); eine Art ohne Blüte-Zeile (−1) trägt
    // die Blüte des SAISON_GESETZ (`uLaubPraesenz.y`). Bis jahreslauf#2 las jede Art dieselbe Präsenz (`uLaubPraesenz.x`).
    _jahrLage(T) {
        const SG = AnazhRealm._saisonGesetz();
        const su = this._ensureSeasonUniforms();
        const p = su.uLaubPraesenz;
        const J = su.uLaubJahr;
        const P = globalThis.__phytoCore;
        const A = AnazhRealm._windTsl(T);
        const art = this._stoffWert(T, "userData.jahrArt", "vec2");
        const laub = P.laubImJahr(A, J.x, art.x, J.y, SG.stuetzen[3].pr);
        const bluete = T.select(art.y.lessThan(0), p.y, P.bluehImJahr(A, J.x, art.y));
        const typ = T.attribute("aType", "float");
        const ist = (n) => typ.sub(n).abs().lessThan(0.5);
        const pres = T.select(ist(SG.typ.laub), laub, T.select(ist(SG.typ.bluete), bluete, T.float(1)));
        return T.mix(T.attribute("aCenter", "vec3"), T.positionLocal, pres.clamp(0, 1));
    }
    // DIE INSTANZ-MATRIX OHNE KAPAZITÄT IM SHADER — der EINE Bau jeder InstancedMesh der Welt: r184 legt
    // instanceMatrix bis 64 KB als UNIFORM-Array `array<mat4x4f, N>` in den Vertex-Shader (InstanceNode) —
    // jede Kapazität (Büschel je Nah-Wiesen-Kachel, Gruppen-Wachstum 16 → 32 → …) wurde ein eigenes Programm
    // und eine eigene Pipeline, kompiliert beim Laufen. Gemessen 02.10. an der Mess-Wiese: 756 Vertex-
    // Programme auf 60 Fragment-Programme. Der Storage-Puffer ist laufzeit-dimensioniert (`array<mat4x4f>`):
    // EIN Programm je Material × Attribut-Form, gleich wie viele Instanzen.
    // DER ZEICHNER (1410-1): die Senke bleibt für die Welt eine InstancedMesh (Slots, `count`, Raycast, Wurf, Bündel) — gezeichnet
    // wird sie von ihrem Zeichner (`_instanzZeichner`), einem Mesh über einer InstancedBufferGeometry. r184 hängt an den
    // Programm-Schlüssel jeder InstancedMesh ihre uuid (`isInstancedMesh || count > 1`): jede Senke baute ihr eigenes Programm,
    // auch bei EINEM geteilten Graphen (1310-18: 51 Bauten an der Ankunft). Der Zeichner trägt keinen der beiden Terme; seine
    // Instanz-Zahl ist `instanceCount` der Geometrie, die Matrizen liest EIN geteilter Knoten (`_senkenKnoten`) je Zeichen-Objekt.
    static _instanzMesh(geom, mat, cap) {
        const m = new THREE.InstancedMesh(geom, mat, cap);
        if (typeof THREE.StorageInstancedBufferAttribute === "function")
            m.instanceMatrix = new THREE.StorageInstancedBufferAttribute(m.instanceMatrix.array, 16);
        AnazhRealm._instanzZeichner(m);
        return m;
    }
    // Die Senke projiziert r184 als LOD OHNE TAKT (`_projectObject`: ein LOD zeichnet nicht, ohne `autoUpdate` stellt er nichts,
    // seine Kinder projizieren mit der Reihe seiner Eltern) — sie zeichnet nur über ihr Kind, den Zeichner, und der sortiert wie
    // die Senke zuvor (Reihe der Eltern · ihre renderOrder · ihr Abstand). Als GRUPPE setzte sie die Reihe ihrer Kinder auf ihre
    // eigene renderOrder (r = e.renderOrder): eine Senke außerhalb der Bündel zeichnete in anderer Folge (gpu-bank am Tor nah
    // +0,29 ms, 1410-1). Die Gänge der Welt (`traverse`) sehen den Zeichner nicht: er ist r184s Werkzeug, nicht ein Teil der
    // Welt (Zählungen, Kehraus und Linsen lesen die Senke, wie bisher).
    // Jede neue Senke meldet sich zum Eintritt in die Arena ihres Stoffs (`_arenaKommt`, im Takt vor dem ersten Zug).
    static _instanzZeichner(m) {
        const Z = AnazhRealm._instanzZeichnerKlasse();
        const z = new Z(m);
        m.isLOD = true;
        m.add(z);
        m.__zeichner = z;
        m.traverse = function (cb) {
            cb(this);
            for (const c of this.children) if (c !== this.__zeichner) c.traverse(cb);
        };
        m.traverseVisible = function (cb) {
            if (this.visible === false) return;
            cb(this);
            for (const c of this.children) if (c !== this.__zeichner) c.traverseVisible(cb);
        };
        AnazhRealm._arenaMelden(m);
        return z;
    }
    // EIN FRISCHER ZEICHNER, wenn die Matrizen seiner Senke die GPU verlassen (`_arenaTakt`): r184 baut die Bindegruppe eines
    // Render-Objekts nur bei einer neuen Gruppen-Version neu (`Nodes.updateGroup`) und zieht unter der Observer-Diät ohne
    // jedes Auffrischen — ein Render-Objekt des alten hielte den gefallenen Speicher-Puffer. Der alte verlässt die Senke samt
    // seinen Render-Objekten (`_renderObjekteLoesen`, nach dem Submit des Frames), der neue hat keines: kehrt die Senke zu ihm
    // zurück, legt r184 sein Render-Objekt mit dem Puffer von dann an. Befund 16.10. (G1-n2/diag8, Radeon, Genesis Third):
    // ein zurückgekehrter Zeichner band den gefallenen Puffer weiter — 615 Meldungen der GPU-Wache.
    // Seine Fassade geht mit ihm, wie im Abschied der Senke (`_instanzAbschied`): bis w28-halter-register blieb sie ohne
    // `dispose` — r184 zählte sie für immer (Geburts-Linse, Radeon: Runde b 5 geboren · 0 entsorgt · 5 verwaist, Runde reise 13).
    static _zeichnerFrisch(m) {
        const alt = m.__zeichner;
        if (!alt) return;
        if (alt.parent === m) m.remove(alt);
        m.__zeichner = new (AnazhRealm._instanzZeichnerKlasse())(m);
        setTimeout(() => {
            AnazhRealm._renderObjekteLoesen(alt);
            alt.__fassade.dispose();
        }, 0);
    }
    // Der Zeichner einer Senke: Stoff, Wurf, Schichten, Hülle, Welt-Matrix und `userData` sind die der Senke (gelesen, nie
    // kopiert); seine Geometrie ist eine Fassade über der Geometrie der Senke — dieselben Attribut-Objekte, dazu die Instanz-
    // Farbe (`instanzFarbe`) und die Marke `aInstanzSenke`. Die Marke liest kein Shader (sie belegt keinen Vertex-Puffer); sie
    // trennt im Geometrie-Schlüssel den Zeichner von einem Mesh mit gleichen Attributen und gleichem Stoff (dessen Programm
    // instanziert nicht). Jeder Zugriff auf die Geometrie gleicht die Fassade mit der Quelle ab (ein Wachsen der Instanz-
    // Fassade tauscht Attribut-Objekte; r184 folgt über `needsGeometryUpdate`).
    static _instanzZeichnerKlasse() {
        if (AnazhRealm.__instanzZeichnerK) return AnazhRealm.__instanzZeichnerK;
        const T = THREE;
        const MARKE = new T.BufferAttribute(new Float32Array(1), 1);
        class InstanzZeichner extends T.Mesh {
            constructor(senke) {
                super(new T.InstancedBufferGeometry(), senke.material);
                const fassade = this.geometry;
                this.__fassade = fassade;
                fassade.setAttribute("aInstanzSenke", MARKE);
                this.__instanzQuelle = senke;
                this.isInstanzZeichner = true;
                this.name = "instanz-zeichner";
                this._q = { geo: null, attr: null, index: null, farbe: undefined };
                const durch = (k) => ({
                    get: () => senke[k],
                    set: (v) => {
                        senke[k] = v;
                    },
                    configurable: true,
                });
                for (const k of [
                    "material",
                    "castShadow",
                    "receiveShadow",
                    "frustumCulled",
                    "renderOrder",
                    "userData",
                    "layers",
                ]) {
                    delete this[k];
                    Object.defineProperty(this, k, durch(k));
                }
                delete this.matrixWorld;
                delete this.geometry;
                Object.defineProperties(this, {
                    matrixWorld: { get: () => senke.matrixWorld, set: () => {}, configurable: true },
                    instanceColor: { get: () => senke.instanceColor, configurable: true },
                    boundingSphere: {
                        get: () => {
                            if (senke.boundingSphere === null) senke.computeBoundingSphere();
                            return senke.boundingSphere;
                        },
                        set: () => {},
                        configurable: true,
                    },
                    geometry: { get: () => this._fassade(fassade), set: () => {}, configurable: true },
                });
                this.matrixAutoUpdate = false;
                this.matrixWorldAutoUpdate = false;
            }
            _fassade(f) {
                const s = this.__instanzQuelle;
                const g = s.geometry;
                const q = this._q;
                const a = g.attributes;
                let anders = q.geo !== g || q.index !== g.index || q.farbe !== s.instanceColor;
                if (!anders) {
                    let n = 0;
                    for (const k in a) {
                        n++;
                        if (q.attr[k] !== a[k]) {
                            anders = true;
                            break;
                        }
                    }
                    if (n !== q.n) anders = true;
                }
                if (anders) {
                    for (const k of Object.keys(f.attributes))
                        if (k !== "aInstanzSenke" && !(k in a)) delete f.attributes[k];
                    let n = 0;
                    for (const k in a) {
                        f.attributes[k] = a[k];
                        n++;
                    }
                    if (s.instanceColor) f.attributes.instanzFarbe = s.instanceColor;
                    else delete f.attributes.instanzFarbe;
                    f.index = g.index;
                    f.groups = g.groups;
                    f.boundingBox = g.boundingBox;
                    f.boundingSphere = g.boundingSphere;
                    q.geo = g;
                    q.index = g.index;
                    q.farbe = s.instanceColor;
                    q.attr = Object.assign({}, a);
                    q.n = n;
                    AnazhRealm._renderObjekteFolgen(this); // kein Pass hält die getauschten Attribute der Quelle
                }
                // die Fassade zeichnet, was ihre Quelle zeichnet (Bereich), so viele Instanzen, wie die Senke zählt
                // (`_instanzZahl` bleibt der EINE Schreiber der Zahl — hier wird sie nur gelesen)
                f.setDrawRange(g.drawRange.start, g.drawRange.count);
                // nimmt die Arena ihres Stoffs die Senke (G1, im Takt: `_arenaKommt`), verlässt er den Graphen vor dem ersten Pass.
                // Eine Senke der GPU-Wahl zieht er nie, solange eine Arena sie nehmen kann (`_arenaKann`): ohne Wahl zöge er jede
                // Stufe ohne Fenster, die ganze Nähe in beiden Stufen — sie wartet unsichtbar und meldet sich (`onBeforeRender`)
                const w = s.__wahlGpu === true && AnazhRealm._arenaKann(globalThis.anazhRealm?.state.renderer);
                f.instanceCount = w ? 0 : s.count;
                return f;
            }
            // Zieht der Zeichner, meldet er seine Senke zum Eintritt im nächsten Takt (`_arenaKommt`: eine spät gehängte Senke,
            // eine Rückkehr nach `__arenaOhne`) — nie nimmt ihn eine Arena mitten im Render.
            onBeforeRender() {
                AnazhRealm._arenaMelden(this.__instanzQuelle);
            }
            computeBoundingSphere() {
                this.__instanzQuelle.computeBoundingSphere();
            }
            raycast() {}
            updateMatrixWorld() {}
            updateWorldMatrix() {}
        }
        AnazhRealm.__instanzZeichnerK = InstanzZeichner;
        return InstanzZeichner;
    }
    // DER EINE INSTANZ-KNOTEN DER SENKEN (1410-1): je Zeichen-Objekt die Matrix seiner Senke (Speicher-Puffer `instanzMatrix`,
    // `array<mat4x4f>` laufzeit-dimensioniert) am Index der Instanz — r184s InstanceNode, nur dass der Puffer je Objekt gelesen
    // wird statt im Graphen gebunden: der Knoten stellt seinen Wert je Objekt (Takt object, vor den Bindungen des Draws), und
    // r184 merkt je Bindung ihr Attribut und baut die Bindegruppe beim Wechsel neu (`Bindings._update`). Lage und Normale wie
    // r184 (`positionLocal` · `transformNormal`, die Zuweisung baut NACH der des positionNode, Lehre 22), die Instanz-Farbe als
    // `vInstanceColor` (r184s Farb-Pfad liest sie), die Matrix am Builder für die Naht `_weltNaht` (Wind, Karte, Blende).
    static _senkenKnoten() {
        if (AnazhRealm.__senkenKnoten) return AnazhRealm.__senkenKnoten;
        const T = THREE.TSL;
        // die Klasse reicht die Bootstrap-Brücke nicht als THREE-Symbol: sie ist der Prototyp eines `storage`-Knotens
        const SB =
            THREE.StorageBufferNode ||
            (T.storage
                ? Object.getPrototypeOf(
                      T.storage(new THREE.StorageInstancedBufferAttribute(new Float32Array(16), 16), "mat4", 0)
                  ).constructor
                : null);
        const N = THREE.InstanceNode ? Object.getPrototypeOf(THREE.InstanceNode) : null;
        if (typeof SB !== "function" || !N || !T.transformNormal || !T.varyingProperty || !T.instanceIndex) {
            const text =
                "DIE SENKE: r184 StorageBufferNode · Node · transformNormal · varyingProperty fehlen (Vendor-Drift)";
            throw new Error(text);
        }
        // je Objekt der Speicher-Puffer `feld` seiner Quelle: die Matrizen jeder Senke, die Art-Größen des Winds der Arena
        class SenkenPuffer extends SB {
            constructor(feld, typ, n, name) {
                const A = typ === "uint" ? Uint32Array : Float32Array;
                super(new THREE.StorageInstancedBufferAttribute(new A(n), n), typ, 0);
                // DER EIGENE PLATZHALTER: trägt die Quelle das Feld nicht (eine Arena, deren Glieder kein aH0 tragen), bindet der
                // Knoten ihn — nie den Puffer des zuletzt gezeichneten Objekts (r184 erneuert die Bindegruppe nur mit ihrer
                // Gruppen-Version): bis w25-gpu-wahl las eine solche Arena das Maß einer fremden und zog nach deren Fall den
                // gefallenen Puffer („used in submit while destroyed“, renderContext_2, Radeon 6831170c ×2)
                this.leer = this.value;
                this.feld = feld;
                this.updateType = "object";
                this.setName(name);
            }
            // die Liste der Wahl trägt jede Kamera für sich (`_wahlVor`): eine Karte Kamera → Puffer
            quelle(o, kamera) {
                const v = o && o.__instanzQuelle ? o.__instanzQuelle[this.feld] : null;
                return v instanceof Map ? v.get(kamera) || null : v;
            }
            setup(builder) {
                this.value = this.quelle(builder.object, builder.camera) || this.leer;
                return super.setup(builder);
            }
            update(frame) {
                this.value = this.quelle(frame.object, frame.camera) || this.leer;
            }
        }
        // DER INDEX DER INSTANZ: zieht eine Arena aus der Wahl der GPU (Marke `aWahl`, `_instanzWahlGpu`), ist er ihr Eintrag in
        // der Liste ihres Passes (`liste[instance_index]`, die erste Instanz des Zugs ist sein Abschnitt) — Matrix, Art-Größen
        // des Winds und Gang lesen ihn; sonst der Index des Zugs
        const liste = new SenkenPuffer("liste", "uint", 1, "arenaWahlListe").toReadOnly();
        const wahl = (b) => b.hasGeometryAttribute("aWahl");
        class WahlWert extends N {
            constructor(typ, ja, nein) {
                super(typ);
                Object.assign(this, { ja, nein });
            }
            setup(builder) {
                return wahl(builder) ? this.ja() : this.nein();
            }
        }
        const index = T.nodeObject(
            new WahlWert(
                "uint",
                () => liste.element(T.instanceIndex),
                () => T.instanceIndex
            )
        );
        // DER GANG JE INSTANZ (`_gangSatzKnoten`, der Ton `_gangSatz`): vec4 wie das Attribut jedes Satzes (`_gangSatz`, G = 4).
        // Befund 31.10. (Radeon, stadt-voll Third, Blick-Sonde w3/blick-stadt): der Puffer las `array<vec2f>`, der Mensch trug
        // seit mensch.K4 vec4 — jede zweite Instanz las die Zeilen ihrer Palette als Phase und Gewicht (Gewicht ≫ 1: der Stand
        // über den Gang hinaus gestreckt, Riesen im Nah-Kreis), die andere den Gang einer fremden Instanz
        const gang = new SenkenPuffer("gang", "vec4", 4, "arenaGang").toReadOnly().element(index);
        const matrix = new SenkenPuffer("instanceMatrix", "mat4", 16, "instanzMatrix").toReadOnly().element(index);
        // DIE MATRIX DES VORIGEN BILDS (bewegungs-feld, `_bewegungKnoten`): je Instanz ihre Matrix im Bild davor, der Stempel des
        // Bilds in e[3] — die Arena schreibt sie beim Kopieren ihrer Blöcke (`_block`), eine Senke ohne Arena ihr Zeichner
        // (`_bewegungSenke`). Nur der Bau des Szenen-Passes liest sie.
        class VorPuffer extends SenkenPuffer {
            quelle(o) {
                if (!o || !o.__instanzQuelle) return null;
                if (o.isGeometrieArena === true) return o.__instanzQuelle.instanceMatrixVor || null;
                return AnazhRealm._bewegungSenke(o.__instanzQuelle);
            }
        }
        const vorMatrix = new VorPuffer("instanceMatrixVor", "mat4", 16, "instanzMatrixVor")
            .toReadOnly()
            .element(index);
        // DIE ART-GRÖSSEN DES WINDS IN DER ARENA (G1): je Instanz ein vec4 im Speicher-Puffer, nie ein Vertex-Puffer — die
        // Arena belegt genau die Vertex-Puffer ihres Zeichners (r184 bindet je gelesenes Attribut einen; WebGPU trägt höchstens
        // `maxVertexBuffers` 8). Befund 16.10. (Radeon, Genesis Third, GPU-Wache): `aWindArt` als neunter Vertex-Puffer, „Vertex
        // buffer count (9) exceeds the maximum" — die Pipeline des Laubs abgesagt, jede nahe Krone fehlte im Bild.
        const windArt = new SenkenPuffer("windArt", "vec4", 4, "arenaWindArt").toReadOnly().element(index).xyz;
        // DER EINE LESER EINES INSTANZ-ATTRIBUTS (w25-gpu-wahl): in der Wahl am Index der Liste aus dem Speicher-Puffer der Arena
        // (`_instanzSeite` legt jedes unter seinem Namen in ihre Quelle), wie Matrix und Gang — als Vertex-Attribut läse r184 es am
        // Index des ZUGS (erste Instanz = der Abschnitt der Liste dieser Kamera): jede gewählte Instanz trüge Farbe, Höhe der
        // Blende und Karte einer fremden, je Bild eine andere (die Wahl zählt atomar); sonst das Attribut. vec3 liegt auf 4
        // Zahlen (`_instanzSeite`: r184 richtet jeden Speicher-Puffer der Größe 3 auf 4 aus).
        const attribute = new Map();
        const attribut = (name, typ) => {
            if (!attribute.has(name)) {
                const n = typ === "float" ? 1 : 4;
                const p = new SenkenPuffer(name, n === 4 ? "vec4" : "float", n, "arena_" + name).toReadOnly();
                const lies = typ === "vec3" ? p.element(index).xyz : p.element(index);
                attribute.set(
                    name,
                    T.nodeObject(
                        new WahlWert(
                            typ,
                            () => lies,
                            () => T.attribute(name, typ)
                        )
                    )
                );
            }
            return attribute.get(name);
        };
        class SenkenInstanz extends N {
            constructor() {
                super("void");
            }
            setup(builder) {
                // die Bewegung der Instanz (`_bewegungBau`): ihr Punkt unter der Matrix des vorigen Bilds minus unter der jetzigen —
                // nur mit dem Stempel dieses Bilds, sonst steht sie. Der WebGL2-Rückfall liest den Speicher-Puffer als Attribute
                // (4 je Matrix, 16 Orte je Vertex-Stufe): mit dem Vor liegen die vollen Stoffe bei 18 (gate:webgl-probe W5 „Attribute
                // location out of range“) — dort trägt die Instanz keine eigene Bewegung, Welt-Matrix und Knochen tragen sie
                const gl = !!(
                    builder.renderer &&
                    builder.renderer.backend &&
                    builder.renderer.backend.isWebGLBackend === true
                );
                const bew = gl ? null : AnazhRealm._bewegungBau(builder);
                const roh = bew ? T.vec3(0).toVar("bewegungInstanzRoh") : null;
                if (roh) roh.assign(T.positionLocal);
                T.positionLocal.assign(matrix.mul(T.positionLocal).xyz);
                if (bew) {
                    const frisch = vorMatrix.element(0).w.sub(AnazhRealm._bewegungUniformen().bild).abs().lessThan(0.5);
                    bew.lokal.addAssign(T.select(frisch, vorMatrix.mul(roh).xyz.sub(T.positionLocal), T.vec3(0)));
                }
                if (builder.hasGeometryAttribute("normal"))
                    T.normalLocal.assign(T.transformNormal(T.normalLocal, matrix));
                if (builder.geometry && builder.geometry.attributes && builder.geometry.attributes.instanzFarbe)
                    T.varyingProperty("vec3", "vInstanceColor").assign(attribut("instanzFarbe", "vec3"));
                builder.__anazhInstanzMatrix = matrix;
                return null;
            }
        }
        AnazhRealm.__senkenKnoten = {
            matrix,
            windArt,
            attribut,
            // der Gang je Instanz (`_gangSatzKnoten`): in der Wahl am Index aus dem Speicher-Puffer der Arena, sonst das Attribut
            gang: T.nodeObject(
                new WahlWert(
                    "vec4",
                    () => gang,
                    () => T.attribute("aGang", "vec4")
                )
            ),
            instanz: new SenkenInstanz(),
        };
        return AnazhRealm.__senkenKnoten;
    }
    // DIE MATRIZEN DES VORIGEN BILDS EINER SENKE OHNE ARENA (bewegungs-feld, der VorPuffer des `_senkenKnoten`): beim ersten Blick
    // eines Bilds, wenn ihre Matrizen seit dem letzten Blick eine neue Version tragen und dieser im Bild davor lag, rücken die
    // Matrizen des letzten Blicks mit dem Stempel dieses Bilds ins Vor; sonst bleibt der alte Stempel (Bewegung 0). Kosten an der
    // Änderung: eine Senke, die nicht schreibt, kopiert nichts.
    static _bewegungSenke(m) {
        const im = m && m.instanceMatrix;
        if (!im || !im.array) return null;
        const f = AnazhRealm.__bewegungBild | 0;
        let s = m.__bewegungI;
        if (!s || s.vor.array.length !== im.array.length) {
            const vor = new THREE.StorageInstancedBufferAttribute(new Float32Array(im.array.length), 16);
            s = m.__bewegungI = { vor, jetzt: new Float32Array(im.array), version: im.version, bild: f, bewegt: false };
            return vor;
        }
        if (s.bild === f) return s.vor;
        const neu = im.version !== s.version;
        s.bewegt = neu && s.bild === f - 1;
        if (s.bewegt) {
            const V = s.vor.array;
            V.set(s.jetzt);
            for (let i = 3; i < V.length; i += 16) V[i] = f;
            s.vor.needsUpdate = true;
        }
        if (neu) {
            s.jetzt.set(im.array);
            s.version = im.version;
        }
        s.bild = f;
        return s.vor;
    }
    // DIE GEOMETRIE-ARENA (G1, die GPU-Welt): EIN Render-Objekt je Stoff. Befund 16.10. (Radeon, EINE Welt, je Ort ein
    // gezählter Frame; Rohdaten G1-gpu-welt/b3/s0): je Pass zog jede Senke ihr eigenes Render-Objekt — Genesis Third haupt
    // 41 · k0 14 · k1 3, Mess-Wiese Ego 33 · 15 · 5, Dorf 29 · 13 · 2 — mit ~3 Instanzen je Senke, und die CPU zahlt je
    // Render-Objekt (Projektion · Diät · Knoten · Bindungen · Zug). Die Senken eines Stoffs unterscheiden sich nur in Gestalt,
    // Stufe und Art: die Arena hält je Wirt (Bündel oder Szene) × Stoff-Schlüssel (`_arenaSchluessel`: Attribut-Form,
    // Schichten, Wurf, jeder Regler, Knoten und Stoff-Wert — die Art-Größen des Winds trägt die Instanz) die Instanz-Größen
    // ihrer Glieder in Blöcken (erste Instanz) und die Matrizen in EINEM Speicher-Puffer, den der EINE Instanz-Knoten
    // (`_senkenKnoten`) liest. Die Gestalten liegen im LAGER ihrer Vertex-Form (je Szene EIN Vertex- und Index-Puffer, Basis-
    // Vertex und erster Index je Gestalt), das jede Arena dieser Form teilt: eine Gestalt liegt EINMAL auf der GPU, gleich wie
    // viele Bündel sie zeichnen, und ihre Quelle verlässt die GPU (der Kehraus, `_gpuKehraus`: eine Senke in der Arena
    // zeichnet nicht). Befund 16.10. (Prüfung, Genesis Third): je Bündel eine eigene Kopie, die Quelle blieb — VRAM 69,8 →
    // 73,2 MB. Je Pass schreibt die Arena aus der EINEN Wahl der CPU (`count` der Senke, Sicht und Frustum wie r184) die
    // Zeichen-Aufträge (5 uint: Indizes · Instanzen · erster Index · Basis-Vertex · erste Instanz) in den Abschnitt DIESER
    // Kamera ihres EINEN Auftrags-Puffers (der Schatten-Render läuft verschachtelt mitten im Hauptbild), und r184 gibt sie aus
    // EINEM Render-Objekt als N drawIndexedIndirect aus (backend `_draw`: `getIndirectOffset` als Liste — vendor
    // three.webgpu.min.js gelesen). Je Senke wählt EINE Wahl nach dem EINEN Gesetz (`_passTrifft`): die Pflanzen-Stufen und die
    // Karte die der CPU (`count`), die Senken des Gang-Satzes die der GPU (`_instanzWahlGpu`, die Zahl zählt der Compute in
    // den Auftrags-Puffer) — nie beide für dieselbe Senke. Die erste Instanz eines indirekten
    // Zugs braucht `indirect-first-instance`; ohne das Merkmal (WebGL2) zeichnet jede Senke über ihren Zeichner, und die Arena
    // meldet sich einmal laut ab (`__arenaOhne`, gate:webgl-probe W3). Ein Wurf in ihrem Takt ist ein BRUCH (`_bruchMelden`):
    // sie gibt jedes Glied seinem Zeichner zurück und nimmt keines mehr (`__arenaBruch`) — r184 bliebe nach einem Wurf
    // mitten im Render stehen.
    // DIE ARENA LEBT IN DER WELT-SZENE: ihr Takt (`_arenaTakt`) ordnet Lager und Glieder; eine Szene ohne ihn (eine Bühne, die
    // Prüfbühne einer Linse) zeichnet über die Zeichner. Befund 16.10. (gate:kamera-treue SENKE 0,9562 seit 328ae617): in der
    // Bühne der Linse nahm die Arena die Senken, ihr Lager baute nie — die Senken fehlten im Bild.
    static _arenaNimmt(m, renderer) {
        if (m.__arena || !m.__zeichner || !AnazhRealm._arenaKann(renderer)) return;
        let w = m;
        while (w.parent) w = w.parent;
        const welt = globalThis.anazhRealm;
        if (!welt || w !== welt.state.scene) return;
        const schl = AnazhRealm._arenaSchluessel(m);
        if (schl === null) return;
        // ein Bündel nimmt nur auf, wenn es sich ändert: einmal je Szene nimmt jedes neu auf — so kommt jede Senke an
        if (w.__arenaAn !== true) {
            w.__arenaAn = true;
            w.traverse((o) => {
                if (o.isBundleGroup) o.needsUpdate = true;
            });
        }
        // DIE ARENA IM BÜNDEL: eine Senke im Bündel zeichnet aus der Arena ihres Bündels — ihre Plätze nimmt das Bündel auf;
        // Zahl, Wahl und Matrizen schreibt danach der Takt (`_arenaTakt`) in ihre Puffer, das Bündel nimmt nur neu auf, wenn
        // die Plätze nicht reichen (bis G1 hieß jeder Wechsel der Wahl: das ganze Bündel neu aufnehmen, r184 backt die
        // Instanz-Zahl in den Zug)
        const wirt = m.parent && m.parent.isBundleGroup === true ? m.parent : w;
        const reg = AnazhRealm.__arenen || (AnazhRealm.__arenen = new Map());
        const k = wirt.uuid + "|" + schl;
        let a = reg.get(k);
        if (!a) {
            const K = AnazhRealm._arenaKlasse();
            a = new K(k, schl, m, K.lager(w, m.geometry), 0);
            a._imBuendel(wirt.isBundleGroup === true ? wirt : null);
            a._rend = renderer;
            reg.set(k, a);
        }
        // DAS AUFGENOMMENE BILD (takt25): eine Arena der Wahl in der Szene zeichnet aus EINER Aufnahme (`_arenaAufnahme`) — ihre
        // Züge (Puffer, Versätze) nimmt r184 einmal auf, jedes Bild spielt sie ab; Zahl und Liste schreibt der Compute in die
        // Puffer, die der Zug beim Abspielen liest. Neu aufgenommen wird nur, wenn die MENGE der Züge sich ändert (`_neuAuf`)
        const ort = a._wahl && wirt === w ? AnazhRealm._arenaAufnahme(w) : wirt;
        a.__aufnahme = ort !== wirt ? ort : null;
        if (a.parent !== ort) {
            ort.add(a);
            a._neuAuf("eintritt");
        }
        a.nehmen(m);
    }
    // DIE AUFNAHME DER ARENEN (takt25; Band: Babylon.js Snapshot Rendering, WebGPU ab v5.0 — die Züge eines Bilds aufgenommen und
    // abgespielt, gespart wird nur die Seite der CPU, Hinzufügen/Entfernen heißt neu aufnehmen; WebGPU `GPURenderBundle`: ein
    // indirekter Zug liest seinen Puffer beim Abspielen): EINE BundleGroup je Szene trägt jede Arena der Wahl. Im Hauptbild spielt
    // r184 sie ab (kein Render-Objekt-Gang, kein onBeforeRender); unter einem Override-Stoff (die Kaskaden) ist sie eine Gruppe und
    // jede Arena zieht wie bisher (bild-kosten `_renderScene`). Ohne Bündel (WebGL2, kopflos) bleibt die Szene der Ort
    static _arenaAufnahme(w) {
        const welt = globalThis.anazhRealm;
        if (!welt || typeof welt._buendelTraegt !== "function" || !welt._buendelTraegt()) return w;
        let b = w.__arenaAufnahme;
        if (!b || b.parent !== w) {
            b = w.__arenaAufnahme = new THREE.BundleGroup();
            b.name = "arenaAufnahme";
            b.matrixAutoUpdate = false;
            b.matrixWorldAutoUpdate = false;
            b.frustumCulled = false;
            AnazhRealm._aufnahmeLebt(b, welt);
            w.add(b);
        }
        return b;
    }
    // DIE AUFNAHME LEBT (takt27 — der Grund des schwarzen Bilds der Probe 959). r184 `_renderBundle` spielt das GPURenderBundle
    // ab, solange `version` der Gruppe steht; es trägt die Puffer seiner Aufnahme, nie die von jetzt. Ist einer davon zerstört,
    // ist nach der WebGPU-Spezifikation (`GPUQueue.submit`: jeder genannte Puffer muss „available“ sein) das GANZE Kommando-Paket
    // ungültig — jedes Bild schwarz. Bei takt 25 hielt das minutenlang: nach dem Rücktausch kannte der alte Text die Aufnahme
    // nicht, ihre Version stand, die Arenen verließen sie und gaben ihre Puffer ab (`_fallen` → `weg`), r184 spielte die toten
    // weiter. Jetzt IST die Version der Gruppe ihr Stempel: die Kinder (Arena, Sicht) und je Kind jeder GPU-Puffer, den ihr Zug
    // bindet (Index, Vertex, Auftrags-Puffer, jeder Speicher-Puffer ihrer Quelle samt der Liste je Kamera) — r184 liest `version`
    // an seinem EINEN Chokepoint vor jedem Abspiel; wechselt der Stempel, nimmt die Gruppe GENAU jetzt neu auf. Der Stempel lebt
    // in der Gruppe (sie trägt ihn über jeden Tausch, auch einen Rücktausch in einen Text ohne ihn); `needsUpdate` zählt weiter.
    // Band: Babylon.js „Snapshot Rendering“ — was sich nach der Aufnahme ändert, zeigt das Abspiel nicht, Hinzufügen und Entfernen
    // heißen neu aufnehmen; three.js PR 28347 (2024): 8 000 Meshes im Bündel 23,7 → 15,9 ms, gespart nur auf der CPU.
    static _aufnahmeLebt(b, welt) {
        const st = [];
        const zahl = (b.userData.aufnahme = { auf: 0, stempel: 0 });
        let v = 0;
        const gleich = () => {
            const R = welt.state && welt.state.renderer,
                be = R && R.backend;
            let i = 0,
                ja = true;
            const s = (x) => {
                if (st[i] !== x) {
                    st[i] = x;
                    ja = false;
                }
                i++;
            };
            const puf = (a) => {
                if (!a || !be) return;
                const q = a.isInterleavedBufferAttribute ? a.data : a;
                s(be.has(q) ? be.get(q).buffer || null : null);
            };
            for (const c of b.children) {
                s(c);
                s(c.visible);
                const g = c.geometry;
                if (g) {
                    puf(g.index);
                    for (const k in g.attributes) puf(g.attributes[k]);
                }
                puf(c._ind);
                const q = c.__instanzQuelle;
                if (q)
                    for (const k in q) {
                        const x = q[k];
                        if (x instanceof Map) for (const y of x.values()) puf(y);
                        else if (x && x.isBufferAttribute === true) puf(x);
                    }
            }
            if (st.length !== i) {
                st.length = i;
                ja = false;
            }
            return ja;
        };
        Object.defineProperty(b, "version", {
            configurable: true,
            get() {
                if (!gleich()) {
                    v++;
                    zahl.stempel++;
                    zahl.auf++;
                }
                return v;
            },
            set(x) {
                if (x !== v) zahl.auf++;
                v = x;
            },
        });
    }
    // DER TAKT DER ARENEN — je Frame nach der Wahl des Hauptbilds (`_instanzWahlPass`), vor jedem Zug: die Bündel, deren
    // Aufnahme ein Wechsel mitten in ihr traf, nehmen neu auf; die gemeldeten Senken treten ein (`_arenaKommt`); jede Arena
    // gleicht ihre Glieder ab (wer ihren Wirt verließ, geht — und tritt im selben Takt in die Arena seines neuen Wirts), die
    // eines Bündels schreibt Blöcke und Aufträge ihrer aufgenommenen Plätze (ein Wurf ist ein Bruch).
    _arenaTakt() {
        const auf = AnazhRealm.__arenaAuf;
        if (auf && auf.size) {
            for (const b of auf) b.needsUpdate = true;
            auf.clear();
        }
        if (AnazhRealm.__arenaBruch) return;
        AnazhRealm.__arenaJetzt = performance.now();
        try {
            if (AnazhRealm.__arenaK) AnazhRealm._arenaKlasse(); // der Faden der Arena: nach einem Tausch das Gesetz von jetzt

            // wer sich als Ganzes bewegt (`_arenaGanzBewegt`), geht vor dem ersten Pass zu seinem Zeichner — sein Eintritt im
            // selben Takt hält ihn dort (`_arenaSchluessel`), bis er ruht
            const gehen = AnazhRealm.__arenaGehen;
            if (gehen && gehen.size) {
                for (const m of gehen) if (m.__arena) m.__arena.lassen(m, true);
                gehen.clear();
            }
            this._arenaKommt();
            const reg = AnazhRealm.__arenen;
            if (reg && reg.size) {
                for (const a of [...reg.values()]) a._takt(false); // ohne Arena (`__arenaOhne`) gibt sie alles zurück
                const neu = this._arenaKommt();
                if (neu) for (const a of neu) a._takt(false);
            }
            // Zog der Zeichner eines Glieds, bevor es eintrat (eine spät gehängte Senke, eine Rückkehr), liegen seine Matrizen
            // auf der GPU: sie verlassen sie jetzt — vor dem ersten Pass dieses Renders (`scene.onBeforeRender` vor
            // `beginRender`), jeder frühere Pass ist abgeschickt — und der Zeichner, dessen Render-Objekte sie banden, mit ihnen
            // (`_zeichnerFrisch`).
            const quelle = AnazhRealm.__quelleWeg;
            if (quelle && quelle.size) {
                for (const m of quelle)
                    if (m.__arena && this._gpuAbschied(m.instanceMatrix)) AnazhRealm._zeichnerFrisch(m);
                quelle.clear();
            }
            if (reg && reg.size) for (const a of [...reg.values()]) a._takt(true);
        } catch (e) {
            this._arenaBruch(e);
        }
    }
    // DER EINTRITT IM TAKT (G1): jede neue oder zurückgekehrte Senke (`_arenaMelden`) tritt vor dem ersten Pass des Frames in
    // die Arena ihres Stoffs — ihr Zeichner zieht nie, ihre Matrizen betreten die GPU nie. Bis 16.10. trat sie im Zug ihres
    // Zeichners ein (`onBeforeRender`): er hatte sie eben hochgeladen, ihr Abschied traf Bindegruppen, die noch zogen
    // (G1-n2/diag8: „used in submit while destroyed", 4 je Boot). Das ist der EINE Eintritt: ein Zeichner, der zieht, meldet
    // seine Senke nur (`onBeforeRender`). Auch eine verborgene tritt ein (die Sicht urteilt die Arena je Pass, `_sichtbar`) —
    // sonst zöge ihr Zeichner, sobald ihre Region in den Blick kommt. Wer in keiner Szene hängt, wartet 120 Takte (zieht er
    // danach, meldet er sich neu); wer in einer fremden hängt (eine Bühne), bleibt beim Zeichner. Die Arenen, die Glieder
    // nahmen, gehen zurück (ihr Takt ordnet sie).
    static _arenaMelden(m) {
        if (m.__arena || AnazhRealm.__arenaOhne || AnazhRealm.__arenaBruch) return;
        (AnazhRealm.__arenaKommt || (AnazhRealm.__arenaKommt = new Map())).set(m, 0);
    }
    _arenaKommt() {
        const k = AnazhRealm.__arenaKommt;
        if (!k || k.size === 0) return null;
        const rend = this.state.renderer,
            szene = this.state.scene;
        if (!AnazhRealm._arenaKann(rend)) return void k.clear();
        let neu = null;
        for (const [m, t] of k) {
            if (m.__arena || !m.__zeichner) {
                k.delete(m);
                continue;
            }
            let w = m;
            while (w.parent) w = w.parent;
            if (w !== szene) {
                if (w.isScene || t >= 120) k.delete(m);
                else k.set(m, t + 1);
                continue;
            }
            k.delete(m);
            AnazhRealm._arenaNimmt(m, rend);
            if (m.__arena) (neu || (neu = new Set())).add(m.__arena);
        }
        return neu;
    }
    // DER ZUG EINER ARENA (ihr `onBeforeRender`): Glieder abgleichen, den Abschnitt des Passes wählen, die Aufträge
    // schreiben — ein Wurf hier ließe r184 mitten im Render stehen: er wird zum lauten Bruch, der Pass zeichnet nichts.
    _arenaZug(a, renderer, camera) {
        a._rend = renderer;
        a._stapel.push(null);
        try {
            // die Wahl der GPU legte den Zug vor dem Pass (`_wahlVor`): ohne ihn zöge die Arena ungewählt — ein Bruch
            if (a._wahl) {
                const zug = a._zuege.get(camera);
                if (!zug || !zug.bereit) throw new Error("GPU-WAHL: die Arena zieht ohne die Wahl ihres Passes");
                zug.bereit = false;
                a._wahlSicht(zug);
                a._stapel[a._stapel.length - 1] = zug;
                return;
            }
            if (!a._ordnen(renderer, false)) return;
            // nimmt ein Bündel die Arena auf, legt sie ihre Plätze fest (der Takt schreibt danach ihre Aufträge)
            const auf = a._fest && !!renderer._currentRenderBundle;
            const zug = a._zugFuer(camera, auf);
            a._auftraege(zug, auf ? null : camera, renderer, auf);
            a._stapel[a._stapel.length - 1] = zug;
        } catch (e) {
            this._arenaBruch(e);
        }
    }
    static _arenaKann(renderer) {
        if (AnazhRealm.__arenaOhne || AnazhRealm.__arenaBruch) return false;
        const be = renderer && renderer.backend;
        if (!be) return false;
        if (be.device && be.device.features && be.device.features.has("indirect-first-instance")) return true;
        AnazhRealm.__arenaOhne = be.isWebGLBackend ? "WebGL2" : "ohne indirect-first-instance";
        console.warn("DIE GEOMETRIE-ARENA: " + AnazhRealm.__arenaOhne + " — jede Senke zeichnet über ihren Zeichner");
        return false;
    }
    // DAS GANZE BEWEGT SICH (stand-ruht, `_block`): das Glied geht im nächsten Takt zu seinem Zeichner — dort trägt EINE Welt-Matrix
    // die Bewegung, die Instanzen bleiben, wie sie liegen. Der Stempel merkt die Lage, die es zuletzt zeigte, und wann sie wechselte.
    static _arenaGanzBewegt(m) {
        const g = m.__arenaGanz || (m.__arenaGanz = { mw: new Float32Array(16), t: 0 });
        g.mw.set(m.matrixWorld.elements);
        g.t = AnazhRealm.__arenaJetzt || 0;
        (AnazhRealm.__arenaGehen || (AnazhRealm.__arenaGehen = new Set())).add(m);
    }
    // Der Stoff-Schlüssel einer Senke — null, wo die Arena sie nicht tragen kann (verschränkt je Instanz, Morph, Stoff-Reihe) und
    // solange sie sich als Ganzes bewegt: erst wenn ihre Welt-Matrix GPU_KEHRAUS_MS stand (die Zeit, die die Arena eine Gestalt
    // über ihren letzten Zug hält), tritt sie wieder ein. Ihr Zeichner meldet sie in jedem Zug (`_arenaMelden`) — je Takt ein
    // Vergleich von 16 Zahlen. Das Nein der Form gilt, bis Geometrie oder Stoff wechseln: kein Zug baut seine Zeichenketten neu.
    static _arenaSchluessel(m) {
        const ganz = m.__arenaGanz;
        if (ganz) {
            const e = m.matrixWorld.elements,
                jetzt = AnazhRealm.__arenaJetzt || 0;
            let i = 0;
            while (i < 16 && ganz.mw[i] === e[i]) i++;
            if (i < 16) {
                ganz.mw.set(e);
                ganz.t = jetzt;
            }
            if (jetzt - ganz.t < AnazhRealm.GPU_KEHRAUS_MS) return null;
            m.__arenaGanz = null;
        }
        const geo = m.geometry,
            s = m.material,
            nein = m.__arenaNein;
        if (nein && nein.geo === geo && nein.s === s && nein.v === (s && s.version)) return null;
        let form = s && s.isNodeMaterial === true ? AnazhRealm._arenaForm(geo, true) : null;
        if (form === null) {
            m.__arenaNein = { geo, s, v: s && s.version };
            return null;
        }
        if (m.instanceColor) form += "farbe:" + m.instanceColor.itemSize;
        const w = m.__wahlGpu === true; // die Wahl der GPU (`_instanzWahlArt`) zieht in ihrer eigenen Arena
        return [form, m.layers.mask, m.castShadow, m.receiveShadow, m.renderOrder, w, AnazhRealm._arenaStoff(s)].join(
            "|"
        );
    }
    // Die Attribut-Form einer Geometrie, mit oder ohne Instanz-Größen — null: keine Geometrie, Morph oder verschränkt je Instanz.
    static _arenaForm(geo, mitInstanz) {
        if (!geo || (geo.morphAttributes && Object.keys(geo.morphAttributes).length)) return null;
        let form = "";
        for (const k of Object.keys(geo.attributes).sort()) {
            const a = geo.attributes[k];
            // ein verschränkter Puffer (die Vorlage des Gang-Satzes) trägt seine Spur: Versatz und Schritt
            const v = a.isInterleavedBufferAttribute ? a.data : null;
            if (!a.array || (v && v.isInstancedInterleavedBuffer)) return null;
            if (a.isInstancedBufferAttribute && !mitInstanz) continue;
            const t = a.array.constructor.name + (v ? "@" + a.offset + "/" + v.stride : "");
            form += k + ":" + a.itemSize + t + (a.normalized ? "n" : "") + (a.isInstancedBufferAttribute ? "I," : ",");
        }
        return form;
    }
    // Der Stoff als Wert: jede Eigenschaft (Knoten als id, Texturen als uuid, Funktionen über den Programm-Schlüssel des
    // Stoffs), die Stoff-Werte bis auf die Art-Größen des Winds — gemerkt je Stoff-Version.
    static _arenaStoff(s) {
        if (s.__arenaStoff && s.__arenaStoffV === s.version) return s.__arenaStoff;
        const J = AnazhRealm._arenaWert;
        let t = s.type + ";a" + s.alphaTest + ";p" + s.customProgramCacheKey();
        for (const k of Object.keys(s).sort()) {
            if (k.startsWith("__") || k === "_listeners" || k.startsWith("_anazh") || k === "uuid" || k === "id")
                continue;
            if (k === "name" || k === "version" || k === "userData" || typeof s[k] === "function") continue;
            t += ";" + k + "=" + J(s[k], 0);
        }
        const ud = Object.assign({}, s.userData);
        delete ud.windArt;
        delete ud.baumWind;
        s.__arenaStoff = t + ";ud" + J(ud, 0);
        s.__arenaStoffV = s.version;
        return s.__arenaStoff;
    }
    static _arenaWert(v, tiefe) {
        if (v === null || v === undefined) return "";
        const t = typeof v;
        if (t !== "object") return t === "function" ? "fn" : String(v);
        if (v.isNode) return "#" + v.id;
        if (v.isTexture || v.isObject3D || v.isMaterial || v.isBufferGeometry) return "@" + v.uuid;
        if (v.isColor) return "c" + v.getHexString();
        if (ArrayBuffer.isView(v)) return "[" + Array.prototype.slice.call(v, 0, 32).join(",") + "]";
        if (tiefe > 5) return "…";
        let r = Array.isArray(v) ? "[" : "{";
        for (const k of Array.isArray(v) ? v.keys() : Object.keys(v).sort())
            r += k + ":" + AnazhRealm._arenaWert(v[k], tiefe + 1) + ",";
        return r + (Array.isArray(v) ? "]" : "}");
    }
    // DER BRUCH DER ARENA: jeder Pfad meldet über den EINEN Melder (`_bruchMelden`), der erste gibt jedes Glied zurück
    _arenaBruch(e) {
        const text = "DIE GEOMETRIE-ARENA BRICHT: " + String((e && e.stack) || e).slice(0, 500);
        this._bruchMelden(text);
        if (AnazhRealm.__arenaBruch) return;
        AnazhRealm.__arenaBruch = text;
        for (const a of [...(AnazhRealm.__arenen || new Map()).values()])
            for (const m of a.glieder.slice()) a.lassen(m, true);
    }
    // Der Knoten der Art-Größen des Winds: trägt die Geometrie `aWindArt` (die Arena — dort die Marke ihres Speicher-Puffers,
    // nie ein gelesenes Attribut), liest er den Puffer je Instanz (`_senkenKnoten().windArt`), sonst den Stoff-Wert — EIN Wert
    // (der Stoff trägt ihn), zwei Wege dorthin, je Programm beim Bau entschieden.
    static _windArtKnoten(stoff) {
        if (!AnazhRealm.__windArtK) {
            const N = Object.getPrototypeOf(THREE.InstanceNode);
            AnazhRealm.__windArtK = class WindArt extends N {
                constructor(q) {
                    super("vec3");
                    this.stoffWert = q;
                }
                setup(builder) {
                    return builder.hasGeometryAttribute("aWindArt")
                        ? AnazhRealm._senkenKnoten().windArt
                        : this.stoffWert;
                }
            };
        }
        return THREE.TSL.nodeObject(new AnazhRealm.__windArtK(stoff));
    }
    // DIE ART-GRÖSSEN DES WINDS EINES ZEICHNENDEN DINGS (A143; Haar & Aaltonen 2015, Karis 2021: was je Ding anders ist,
    // reist als Datum, EIN Stoff je Stoff-Art): der Stoff trägt sie (Vector3) oder sagt "gestalt" — dann die Geometrie
    // (`_windGestalt`: ein Gedächtnis je Positions-Speicher, Fassade und Zwilling teilen ihn, die Verschmelzung trägt ihn
    // weiter). DER NERV: ein Stoff "gestalt" ohne Werte an seiner Gestalt meldet den Täter einmal je Ding — die Art stünde
    // still (an 0) statt zu wiegen.
    static _windGestalt() {
        if (!AnazhRealm.__windGestalt) AnazhRealm.__windGestalt = new WeakMap();
        return AnazhRealm.__windGestalt;
    }
    static _windArtGestalt(geo) {
        const p = geo && geo.attributes && geo.attributes.position;
        return (p && AnazhRealm._windGestalt().get(p.array)) || null;
    }
    static _windArtVon(o) {
        const s = o && o.material && o.material.userData ? o.material.userData.windArt : null;
        if (s !== "gestalt") return s || null;
        const g = AnazhRealm._windArtGestalt(o.geometry);
        if (g) return g;
        if (!o.__windArtBruch && globalThis.anazhRealm) {
            o.__windArtBruch = true;
            globalThis.anazhRealm._bruchMelden(
                "WIND: Stoff „gestalt“ ohne Art-Größen an der Gestalt — " + (o.name || o.type) + " steht still (Täter stamm/stoff-instanz.js _windArtVon, A143)"
            ); // prettier-ignore
        }
        return null;
    }
    // DER PLATZ-RAUM (der EINE Verwalter freier Strecken: die Arena — Lager und Instanz-Seite —, der Bestand der Nah-Wiese):
    // `frei` = [Anfang, Länge, …] aufsteigend. Nehmen: die erste Strecke, die passt (−1: keine); Geben: einsortiert, mit den
    // Nachbarn verschmolzen; Abschneiden: was ab `bis` frei liegt, fällt (der Raum endet dort).
    static _raumNimm(frei, n) {
        for (let k = 0; k < frei.length; k += 2) {
            if (frei[k + 1] < n) continue;
            const s = frei[k];
            if (frei[k + 1] === n) frei.splice(k, 2);
            else {
                frei[k] += n;
                frei[k + 1] -= n;
            }
            return s;
        }
        return -1;
    }
    static _raumGib(frei, s, n) {
        let k = 0;
        while (k < frei.length && frei[k] < s) k += 2;
        frei.splice(k, 0, s, n);
        if (k + 2 < frei.length && s + n === frei[k + 2]) {
            frei[k + 1] += frei[k + 3];
            frei.splice(k + 2, 2);
        }
        if (k > 0 && frei[k - 2] + frei[k - 1] === s) {
            frei[k - 1] += frei[k + 1];
            frei.splice(k, 2);
        }
    }
    static _raumAbschneiden(frei, bis) {
        for (let k = frei.length - 2; k >= 0; k -= 2)
            if (frei[k] >= bis) frei.splice(k, 2);
            else if (frei[k] + frei[k + 1] > bis) frei[k + 1] = bis - frei[k];
    }
    // DER FADEN DER ARENA (takt21, Erlang `code_change` wie `_zeitGesetzFaden`): die Klasse trägt das Gesetz, aus dem sie
    // entstand (`__gesetz`); nach einem Tausch dieses Buchs baut der nächste Takt (`_arenaTakt`) sie aus dem Gesetz von jetzt,
    // und jede stehende Arena nimmt ihre Methoden — Glieder, Lager, Puffer und Züge bleiben, ein neues Feld kommt dazu. Bis
    // hier hielt die Klasse das Gesetz des Ladens: ein Tausch erreichte keine Arena.
    static _arenaKlasse() {
        const alt = AnazhRealm.__arenaK;
        if (alt && alt.__gesetz === AnazhRealm._arenaKlasse) return alt;
        const T = THREE;
        const IND = T.StorageInstancedBufferAttribute; // r184 legt jeden Puffer als Auftrags-Puffer an (`createIndirectStorageAttribute`)
        const fr = new T.Frustum(),
            pm = new T.Matrix4(),
            kugel = new T.Sphere();
        const EINS = new T.Matrix4().elements;
        const istEins = (e) => {
            for (let i = 0; i < 16; i++) if (e[i] !== EINS[i]) return false;
            return true;
        };
        // o[oi..] = a × b[bi..] (spaltenweise, wie three)
        const mal = (o, oi, a, b, bi) => {
            for (let c = 0; c < 4; c++) {
                const b0 = b[bi + c * 4],
                    b1 = b[bi + c * 4 + 1],
                    b2 = b[bi + c * 4 + 2],
                    b3 = b[bi + c * 4 + 3];
                for (let r = 0; r < 4; r++)
                    o[oi + c * 4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3;
            }
        };
        const vier = (n) => Math.ceil(n / 4) * 4; // jede Kapazität ein Vielfaches von 4 Elementen
        // DAS VOR EINES BLOCKS (bewegungs-feld, `_block`): bevor die Arena Plätze [i0, i1) eines Glieds neu schreibt, legt sie ihre
        // Matrizen von bis jetzt mit dem Stempel dieses Bilds in die Vor-Seite — nur, wenn der Block im Bild davor gezeichnet stand
        // (sonst zeigt die Geschichte ihn nicht, `z.bewBild`) und nur Plätze, die er schon trug (`alt`). Kosten an der Änderung.
        const vorSchreiber = (arena, z, alt, frisch) => {
            const f = AnazhRealm.__bewegungBild | 0,
                V = arena.__instanzQuelle.instanceMatrixVor,
                ok = !!V && alt >= 0 && frisch;
            return (d, i0, i1) => {
                const j1 = Math.min(i1, alt);
                if (!ok || j1 <= i0) return;
                const s0 = (z.erst + i0) * 16,
                    s1 = (z.erst + j1) * 16;
                V.array.set(d.array.subarray(s0, s1), s0);
                for (let k = s0 + 3; k < s1; k += 16) V.array[k] = f;
                schreib(arena._rend, V, s0, s1 - s0);
            };
        };
        const WAHL = new T.BufferAttribute(new Float32Array(1), 1); // die Marke der Wahl der GPU (kein Shader liest sie)
        // DIE RESIDENZ FOLGT DEM BILD — auch in der Arena (Lehre 27, das Gesetz des Kehraus `_gpuKehraus`): sie hält eine
        // Gestalt, solange ein Glied sie mit Instanzen trägt, und einen Instanz-Platz je Instanz, die ein Glied zieht —
        // GPU_KEHRAUS_MS über das letzte Mal hinaus, dann wird ihr Platz frei. Befund 16.10. (Prüfung Runde 2 und Messung
        // G1-n2/vorher, Radeon, EINE Welt): die Arena hielt das 1,64- bis 2,07-Fache der Quellen, die der Kehraus freigab —
        // VRAM gegen A ohne Arena +1,3 bis +3,3 MB. Die Klasse: der Index immer 32 bit (Wiese 0,60 statt 0,27 MB), ein Viertel
        // Reserve und bis zu einem Viertel Brache im Lager, die Gestalten jeder je genommenen Senke (nach der Reise Genesis
        // 3,21 → 6,67 MB), die Instanz-Seite nach der Kapazität der Senken ×1,25 (Wiese 0,63 MB für 2 800 gezogene Instanzen)
        // — und die Matrizen jeder Quelle blieben daneben auf der GPU (0,49–0,51 MB). Der Platz-Raum (`raumNimm`/`raumGib`)
        // ist der EINE Verwalter beider Seiten; was frei wird, nimmt erst der nächste Takt (`spaet`): ein offener Pass (das
        // Hauptbild um den verschachtelten Schatten-Render) liest den alten Inhalt noch.
        const [raumNimm, raumGib] = [AnazhRealm._raumNimm, AnazhRealm._raumGib];
        const raumSpaet = (frei, spaet) => {
            for (let k = 0; k < spaet.length; k += 2) raumGib(frei, spaet[k], spaet[k + 1]);
            spaet.length = 0;
        };
        // der Block eines Glieds: seine Zahl und ein Viertel darüber (eine Senke wächst Instanz um Instanz)
        const platz = (n) => (n > 0 ? vier(n + (n >> 2) + 4) : 0);
        // DIE QUELLE VERLÄSST DIE GPU: zog der Zeichner eines Glieds, bevor es eintrat, fallen seine Matrizen im Takt des
        // Eintritts (`_arenaTakt`) mit ihm (`_zeichnerFrisch`); jedes Bündel, das ihn trug, nimmt neu auf (`_arenaBuendel`).
        const quelleWeg = (m) => (AnazhRealm.__quelleWeg || (AnazhRealm.__quelleWeg = new Set())).add(m);
        // in die Warteschlange vor dem Submit dieses Passes über die EINE Wort-Schrift; ohne GPU-Puffer lädt r184 beim
        // ersten Zug das ganze Array
        // ein verschränkter Puffer liegt bei r184 unter seinen Daten (je Zug lädt EIN Attribut sie, `attributeCall`)
        const schreib = (rend, a, start, n) => {
            const be = rend && rend.backend;
            const v = a && a.isInterleavedBufferAttribute ? a.data : null;
            if (!be || !be.device || !a || n <= 0 || !(v ? be.has(v) : rend._attributes.has(a))) return;
            const q = v || a;
            const d = be.get(q),
                b = q.array.BYTES_PER_ELEMENT;
            if (d.buffer) AnazhRealm._schreibWorte(be.device.queue, d.buffer, q.array, start * b, (start + n) * b);
        };
        // ein Puffer fällt erst nach dem Submit des Frames: ein offener Pass (das Hauptbild um den verschachtelten
        // Schatten-Render) trägt ihn noch in seinem Kommando-Paket („used in submit while destroyed")
        const weg = (rend, a) => {
            const A = rend && rend._attributes;
            if (!a || !A || !A.has(a)) return;
            const w = AnazhRealm.__arenaWeg || (AnazhRealm.__arenaWeg = []);
            if (w.push({ A, a }) === 1)
                setTimeout(() => {
                    AnazhRealm.__arenaWeg = null;
                    for (const x of w) if (x.A.has(x.a)) x.A.delete(x.a);
                }, 0);
        };
        // der Stand einer Gestalt — ohne die Sprünge ihres GPU-Abschieds (`_gpuAbschied` hebt die Version, der Inhalt bleibt)
        const stand = (g) => {
            const v = (a) => (a ? a.version - (a.__abschiede | 0) : 0);
            return v(g.attributes.position) * 65536 + v(g.index);
        };
        // DAS LAGER einer Vertex-Form in einer Szene: die Gestalten aller Arenen dieser Form in EINEM Vertex- und Index-Puffer.
        // Eine Gestalt liegt, solange ein Glied sie mit Instanzen trägt (`halten`, gestempelt im Takt und in jedem Zug), in der
        // ersten freien Strecke, die passt; GPU_KEHRAUS_MS nach dem letzten Stempel räumt sie ihre Strecken. Das Lager folgt dem
        // EINEN Pool-Gesetz des Satzes (`_chunkSatzVerdichten`): reicht keine Strecke, baut der Takt es neu mit der Luft des
        // Gesetzes (`CHUNK_SATZ_VERDICHTEN.luft` über seinen liegenden Gestalten); liegt mehr als ein Achtel frei, baut er es
        // erst eng (ein Sechzehntel), wenn seit der Ruhe-Frist (`CHUNK_SATZ_ABSCHNITT.ruheTakte`) keine Gestalt eintrat. Bis
        // stadt-takt2 baute jeder Mangel und jede Brache sofort eng: im Gang durch stadt-voll (headless, 30 s) 109 Neubauten —
        // 53 ohne Platz, 56 aus Brache, 253 ms Bau und 232 MiB neue Puffer, das Lager pendelte viermal je Sekunde zwischen
        // „voll" und „brach". Jede Arena zeigt ihre Geometrie im selben Takt auf das neue Lager (`_geoNeu`, ihr Bündel nimmt neu
        // auf), bevor die alten Puffer fallen; nie in einem Pass (r184 zeichnet ihn mit der Geometrie, die er projizierte). Der
        // Index ist schmal (16 bit), solange keine Gestalt mehr als 65 536 Vertices trägt: jede zieht mit ihrem Basis-Vertex,
        // ihre Indizes bleiben ihre eigenen (die Foundry liefert sie so, `_schmalerIndex`; r184 bindet das Format nach dem Typ).
        class Lager {
            constructor(key) {
                this.key = key;
                this.gestalten = new Map(); // Positions-Id:Index-Id → { geo, bv, fi, nv, ni, nutzer, stand, zuletzt }
                this.attr = null;
                this.index = null;
                this.vCap = this.iCap = this.liegt = this.iLiegt = 0;
                this.vFrei = [];
                this.iFrei = [];
                this.spaet = []; // geräumte Strecken [Vertex-Anfang, Länge, Index-Anfang, Länge, …] bis zum nächsten Takt
                this.neu = true;
                this.taktT = -1;
                this.taktN = 0; // die Takte des Lagers — die Uhr der Ruhe-Frist
                this.ruheAb = 0; // der Takt, in dem zuletzt eine Gestalt eintrat oder das Lager neu stand
                this.arenen = new Set();
                this.rend = null;
            }
            nehmen(g) {
                const p = g.attributes.position;
                const key = p.id + ":" + (g.index ? g.index.id : -1);
                const b = this.gestalten.get(key);
                if (b) b.nutzer++;
                else {
                    const nv = p.count;
                    this.gestalten.set(key, {
                        geo: g,
                        bv: -1,
                        fi: -1,
                        nv,
                        ni: g.index ? g.index.count : nv,
                        nutzer: 1,
                        stand: stand(g),
                        zuletzt: -Infinity,
                    });
                }
                return key;
            }
            lassen(key) {
                const b = this.gestalten.get(key);
                if (!b || --b.nutzer > 0) return;
                this.gestalten.delete(key);
                this.raeumen(b);
            }
            raeumen(b) {
                if (b.bv < 0) return;
                this.spaet.push(b.bv, b.nv, b.fi, b.ni);
                this.liegt -= b.nv;
                this.iLiegt -= b.ni;
                b.bv = b.fi = -1;
            }
            // ein Glied mit Instanzen zieht die Gestalt: sie liegt (oder legt sich in die erste freie Strecke, die passt);
            // false — kein Platz, der nächste Takt baut neu
            halten(b, jetzt) {
                b.zuletzt = jetzt;
                if (b.bv >= 0) return true;
                if (this.attr && (b.nv <= 65536 || this.index.array instanceof Uint32Array)) {
                    const bv = raumNimm(this.vFrei, b.nv);
                    const fi = bv < 0 ? -1 : raumNimm(this.iFrei, b.ni);
                    if (fi >= 0) {
                        b.bv = bv;
                        b.fi = fi;
                        this.liegt += b.nv;
                        this.iLiegt += b.ni;
                        this.kopie(b);
                        this.ruheAb = this.taktN; // eine Gestalt trat ein: die Brache wartet die Ruhe-Frist neu ab
                        return true;
                    }
                    if (bv >= 0) raumGib(this.vFrei, bv, b.nv);
                }
                this.neu = true;
                return false;
            }
            // im Takt (vor jedem Pass des Frames), einmal je Frame: räumen, was GPU_KEHRAUS_MS kein Glied zog, und die Strecken
            // des letzten Frames freigeben
            // DIE GRENZE ZÄHLT DIE TAKTE MIT (Lehre 26): was der letzte Takt hielt, bleibt — auch über ein Bild, das länger als
            // GPU_KEHRAUS_MS stand (ein Hänger, ein Programm-Bau, swiftshader). Befund w25-gpu-wahl-2 (Mess-Wiese, Stand, ein
            // Bild je 3,3 s): jeder Takt räumte jede Gestalt jedes Lagers und kopierte sie neu, 288 Kopien und 5,8 MB je Bild.
            takt(rend, jetzt) {
                this.rend = rend;
                if (this.taktT === jetzt) return;
                const grenze = (this.grenze = Math.min(jetzt - AnazhRealm.GPU_KEHRAUS_MS, this.taktT ?? -Infinity));
                this.taktT = jetzt;
                this.taktN++;
                for (const b of this.gestalten.values()) if (b.bv >= 0 && b.zuletzt < grenze) this.raeumen(b);
                for (let k = 0; k < this.spaet.length; k += 4) {
                    raumGib(this.vFrei, this.spaet[k], this.spaet[k + 1]);
                    raumGib(this.iFrei, this.spaet[k + 2], this.spaet[k + 3]);
                }
                this.spaet.length = 0;
            }
            // im Takt, nachdem die Glieder ihre Gestalten hielten: neu bauen, wenn der Platz nicht reichte (mit der Luft des
            // Pool-Gesetzes) oder wenn mehr als ein Achtel frei liegt und das Lager die Ruhe-Frist über ruhte (eng)
            ordnen(jetzt) {
                if (this.gestalten.size === 0) return;
                const grenze = this.taktT === jetzt ? this.grenze : jetzt - AnazhRealm.GPU_KEHRAUS_MS;
                if (this.neu) return void this.bauen(grenze, AnazhRealm.CHUNK_SATZ_VERDICHTEN.luft);
                const brach =
                    this.vCap - this.liegt > (this.vCap >> 3) + 256 || this.iCap - this.iLiegt > (this.iCap >> 3) + 768;
                if (brach && this.taktN - this.ruheAb > AnazhRealm.CHUNK_SATZ_ABSCHNITT.ruheTakte)
                    this.bauen(grenze, 1);
            }
            kopie(b) {
                const q = b.geo,
                    fertig = new Set();
                for (const k in this.attr) {
                    const a = this.attr[k];
                    const v = a.isInterleavedBufferAttribute ? a.data : null,
                        s = v ? v.stride : a.itemSize;
                    if (fertig.has(v || a)) continue; // ein verschränkter Puffer kopiert einmal, mit allen seinen Attributen
                    fertig.add(v || a);
                    (v || a).array.set(q.attributes[k].array.subarray(0, b.nv * s), b.bv * s);
                    schreib(this.rend, a, b.bv * s, b.nv * s);
                }
                const ix = this.index.array;
                if (q.index) ix.set(q.index.array.subarray(0, b.ni), b.fi);
                else for (let i = 0; i < b.ni; i++) ix[b.fi + i] = i;
                schreib(this.rend, this.index, b.fi, b.ni);
            }
            // `luft` > 1: der Mangel — das Lager wächst mit der Luft des Pool-Gesetzes; sonst eng (ein Sechzehntel, die Brache)
            bauen(grenze, luft) {
                const altA = this.attr || {},
                    altI = this.index;
                let nv = 0,
                    ni = 0,
                    v0 = null,
                    breit = false;
                for (const b of this.gestalten.values()) {
                    v0 = v0 || b.geo;
                    b.bv = b.fi = -1;
                    if (b.zuletzt < grenze) continue;
                    nv += b.nv;
                    ni += b.ni;
                    if (b.nv > 65536) breit = true;
                }
                const mehr = (n) => (luft > 1 ? Math.ceil(n * (luft - 1)) : n >> 4);
                this.vCap = vier(nv + mehr(nv) + 64);
                this.iCap = vier(ni + mehr(ni) + 192);
                this.attr = {};
                const daten = new Map(); // je verschränkter Puffer der Vorlage seiner im Lager
                for (const k in v0.attributes) {
                    const a = v0.attributes[k];
                    if (a.isInstancedBufferAttribute) continue;
                    const v = a.isInterleavedBufferAttribute ? a.data : null;
                    if (v) {
                        if (!daten.has(v))
                            daten.set(
                                v,
                                new T.InterleavedBuffer(new v.array.constructor(this.vCap * v.stride), v.stride)
                            );
                        this.attr[k] = new T.InterleavedBufferAttribute(
                            daten.get(v),
                            a.itemSize,
                            a.offset,
                            a.normalized
                        );
                        continue;
                    }
                    const arr = new a.array.constructor(this.vCap * a.itemSize);
                    this.attr[k] = new T.BufferAttribute(arr, a.itemSize, a.normalized);
                }
                this.index = new T.BufferAttribute(breit ? new Uint32Array(this.iCap) : new Uint16Array(this.iCap), 1);
                this.vFrei = [0, this.vCap];
                this.iFrei = [0, this.iCap];
                this.spaet.length = 0;
                this.liegt = this.iLiegt = 0;
                this.neu = false;
                for (const b of this.gestalten.values()) if (b.zuletzt >= grenze) this.halten(b, b.zuletzt);
                this.ruheAb = this.taktN;
                AnazhRealm.__lagerBau = (AnazhRealm.__lagerBau | 0) + 1;
                // eine Arena ohne Instanz-Seite legt sie in ihrem eigenen Ordnen an, nach den Blöcken ihrer Glieder
                for (const a of this.arenen) if (a.__instanzQuelle.instanceMatrix) a._geoNeu();
                for (const k in altA) weg(this.rend, altA[k]);
                weg(this.rend, altI);
            }
            fallen() {
                const L = AnazhRealm.__lager;
                if (L && L.get(this.key) === this) L.delete(this.key);
                for (const k in this.attr || {}) weg(this.rend, this.attr[k]);
                weg(this.rend, this.index);
            }
        }
        class GeometrieArena extends T.Mesh {
            // das Lager der Vertex-Form einer Geometrie in ihrer Szene (`_arenaForm` ohne Instanz-Größen)
            static lager(szene, geo) {
                const L = AnazhRealm.__lager || (AnazhRealm.__lager = new Map());
                const key = szene.uuid + "|" + AnazhRealm._arenaForm(geo, false);
                let l = L.get(key);
                if (!l) L.set(key, (l = new Lager(key)));
                return l;
            }
            constructor(key, schl, m, lager, nCap) {
                super(new T.InstancedBufferGeometry(), m.material);
                this.name = "geometrie-arena";
                this.isInstanzZeichner = true;
                this.isGeometrieArena = true;
                this.__key = key;
                this.__schl = schl;
                this.__instanzQuelle = { isInstancedMesh: true, instanceMatrix: null, instanceColor: null, count: 0 };
                this.__instanzQuelle.matrixWorld = this.matrixWorld;
                // DIE INSTANZ-FARBE (A11): r184 multipliziert `vInstanceColor` nur in die Farbe eines Objekts, das selbst
                // `instanceColor` trägt (NodeMaterial.setupDiffuseColor, vendor gelesen) — die Arena trägt die Farben ihrer
                // Glieder in `instanzFarbe`, hielt aber keinen Halter: seit G1 fiel der Tint jeder Senke (Büschel der
                // Nah-Wiese, Kronen-Karten, Sterne), Mess-Wiese Ego farbtonStreuung 11,06 → 8,91.
                Object.defineProperty(this, "instanceColor", {
                    get: () => this.geometry.attributes.instanzFarbe || null,
                    configurable: true,
                });
                this.layers.mask = m.layers.mask;
                this.castShadow = m.castShadow;
                this.receiveShadow = m.receiveShadow;
                this.renderOrder = m.renderOrder;
                this.frustumCulled = false;
                this.matrixAutoUpdate = false;
                this.matrixWorldAutoUpdate = false;
                this._wind = !!(m.material.userData && m.material.userData.windArt);
                this._wahl = m.__wahlGpu === true; // die Wahl der GPU: die Zahl jedes Zugs zählt der Compute (`_instanzWahlGpu`)
                this._marke = m.__zeichner.__fassade.attributes.aInstanzSenke;
                this._lager = lager;
                lager.arenen.add(this);
                this.glieder = [];
                // die Instanz-Seite: je Glied ein Block nach seiner Zahl (`_blockFuer`) im Platz-Raum; vor dem ersten Zug wächst
                // sie frei, danach folgt eine Arena (`_folgen`), wenn der Platz nicht reicht oder mehr als die Hälfte frei liegt
                this._nCap = vier(nCap);
                this._nFrei = this._nCap > 0 ? [0, this._nCap] : [];
                this._nSpaet = [];
                this._nBelegt = 0;
                // die Senken ohne Platz auf der Instanz-Seite: ihnen folgt eine größere Arena (`_folgen`), einmal gezählt
                this._wartend = new Map(); // Senke → ihr Bedarf an Plätzen, als sie scheiterte
                // die Glieder mit Instanzen: ohne eines betritt die Arena keinen Pass (die Instanz-Zahl zaehlt mit)
                this._lebend = 0;
                // DER EINE AUFTRAGS-PUFFER (`_ind`): je Pass-Kamera (lose) und je aufnehmender Kamera (Bündel) ein Abschnitt
                this._ind = null;
                this._segCap = this._segZahl = this._segN = 0;
                this._segFrei = [];
                this._zuege = new Map(); // Kamera → Zug { seg, arr, offs, zuege, tri, plaetze } — je Pass neu geschrieben
                this._zuegeB = new Map(); // Kamera → der Zug, den ein Bündel aufnahm (seine Plätze schreibt der Takt)
                this.__buendel = null;
                this._fest = false;
                this._stapel = [];
                this._rend = null;
                this._folgt = false;
                this._fassade(this.geometry);
            }
            // r184 liest Auftrags-Puffer, Versätze und Zahl am Zug: den EINEN Puffer, die Versätze des Passes, der gerade zeichnet
            _fassade(g) {
                const a = this;
                const jetzt = () => a._stapel[a._stapel.length - 1] || null;
                delete g.indirect;
                delete g.indirectOffset;
                delete g.instanceCount;
                Object.defineProperties(g, {
                    indirect: { get: () => a._ind, set: () => {}, configurable: true },
                    indirectOffset: { get: () => (jetzt() ? jetzt().offs : 0), set: () => {}, configurable: true },
                    instanceCount: {
                        get: () => (jetzt() && jetzt().offs.length ? 1 : 0),
                        set: () => {},
                        configurable: true,
                    },
                });
                g.setDrawRange(0, 3); // r184 bucht EINEN Zug mit einem Dreieck; den Rest bucht `onAfterRender`
                g.boundingSphere = new T.Sphere(new T.Vector3(), Infinity);
            }
            nehmen(m) {
                this._geordnet = -1; // die Glieder wechseln: der nächste Pass ordnet selbst (`_wahlVor`)
                this._gliedV = (this._gliedV | 0) + 1; // und jeder Zug schreibt neu (`_wahlRuht`)
                // nach dem ersten Zug wächst die Instanz-Seite nicht mehr: reicht ihr Platz nicht, folgt eine Arena mit Platz
                // für den Bedarf
                if (this.__instanzQuelle.instanceMatrix && !this._nPasst(platz(m.count | 0))) {
                    this._wartend.set(m, platz(m.count | 0));
                    return void this._folgen();
                }
                this._wartend.delete(m);
                // die Glieder zeichnen nach ihrer Stufe (die nahe zuerst schreibt die Tiefe, `_buendelKinderReihe`)
                const stufe = (o) =>
                    o.userData && Number.isFinite(o.userData.buendelStufe) ? o.userData.buendelStufe : 0;
                let i = this.glieder.length;
                while (i > 0 && stufe(this.glieder[i - 1]) > stufe(m)) i--;
                this.glieder.splice(i, 0, m);
                this.userData.buendelStufe = stufe(this.glieder[0]);
                m.__arena = this;
                m.__arenaZ = {
                    mat: m.material,
                    mv: m.material.version,
                    farbe: !!m.instanceColor,
                    mw: new Float32Array(16),
                    im: m.instanceMatrix,
                    erst: -1, // der Block auf der Instanz-Seite (`_blockFuer`)
                    cap: 0,
                    n: -1,
                    stempel: [],
                    spitze: 0, // die größte Zahl dieses und des letzten Fensters (GPU_KEHRAUS_MS)
                    spitzeVor: 0,
                    spitzeT: AnazhRealm.__arenaJetzt || 0,
                };
                m.__arenaZ.mw[0] = NaN;
                if ((m.count | 0) > 0) this._lebend++;
                this._sicht();
                this._gestaltNehmen(m);
                if (m.__zeichner.parent === m) m.remove(m.__zeichner); // die Senke zeichnet nicht mehr selbst
                AnazhRealm._zeichnerVerlassen(m);
                quelleWeg(m);
                // das Bündel nimmt neu auf: es trug den Zeichner (auch wenn es gerade aufnimmt — `_neuAuf`)
                AnazhRealm._arenaBuendel(m);
                this._neuAuf("nehmen");
            }
            lassen(m, zurueck) {
                this._geordnet = -1; // die Glieder wechseln: der nächste Pass ordnet selbst (`_wahlVor`)
                this._gliedV = (this._gliedV | 0) + 1; // und jeder Zug schreibt neu (`_wahlRuht`)
                const i = this.glieder.indexOf(m);
                if (i < 0) return;
                this.glieder.splice(i, 1);
                const za = m.__arenaZ;
                this._lager.lassen(za.gestalt);
                if (za.erst >= 0) {
                    this._nSpaet.push(za.erst, za.cap);
                    this._nBelegt -= za.cap;
                }
                if ((m.count | 0) > 0) this._lebend--;
                this._sicht();
                // seine Plätze ziehen ab jetzt nichts (der nächste Takt verdichtet sie) — kein Frame zeigt ein gegangenes Glied
                for (const z of [...this._zuege.values(), ...this._zuegeB.values()]) {
                    const j = z.zuege.indexOf(m);
                    if (j < 0) continue;
                    z.zuege[j] = this;
                    z.arr[j * 5 + 1] = 0;
                    schreib(this._rend, this._ind, z.seg * this._segCap * 5 + j * 5 + 1, 1);
                }
                m.__arena = null;
                m.__arenaZ = null;
                if (zurueck && m.__zeichner && m.__zeichner.parent !== m) {
                    m.add(m.__zeichner);
                    AnazhRealm._arenaBuendel(m);
                    this._neuAuf("lassen");
                    AnazhRealm._arenaMelden(m); // im nächsten Takt in die Arena ihres (neuen) Wirts
                }
                if (this.glieder.length === 0) this._fallen();
            }
            // DER TAUSCH (die Senke wuchs, `_senkeMesh`): die gewachsene tritt an den Platz der alten — derselbe Block, dieselbe
            // Gestalt, ihr Inhalt kopiert ganz neu (`_pruefen`: die Matrizen sind neu), kein Bild ohne sie. Bis hier trat sie wie
            // eine Fremde ein (`_arenaMelden`): der alte Block lag noch, der neue fand keinen Platz, und eine Folgerin nahm sie erst
            // nach dem Frame — an der Mess-Wiese in jedem frischen Boot im ersten Schuss (L1 und L2 der Vorlage 1, 810 → 1 294
            // Plätze; die echte GPU brach die Treue des Pop-Gangs um 1 126 Bytes). false: die alte war kein Glied.
            tauschen(alt, neu) {
                this._geordnet = -1; // die Glieder wechseln: der nächste Pass ordnet selbst (`_wahlVor`)
                this._gliedV = (this._gliedV | 0) + 1; // und jeder Zug schreibt neu (`_wahlRuht`)
                const i = this.glieder.indexOf(alt);
                if (i < 0) return false;
                this.glieder[i] = neu;
                [neu.__arena, neu.__arenaZ, alt.__arena, alt.__arenaZ] = [this, alt.__arenaZ, null, null];
                this._lebend += ((neu.count | 0) > 0) - ((alt.count | 0) > 0);
                this._sicht();
                for (const z of [...this._zuege.values(), ...this._zuegeB.values()]) {
                    const j = z.zuege.indexOf(alt);
                    if (j >= 0) z.zuege[j] = neu;
                }
                if (neu.__zeichner.parent === neu) neu.remove(neu.__zeichner); // die Senke zeichnet nicht selbst
                quelleWeg(neu);
                AnazhRealm._arenaBuendel(neu);
                this._neuAuf("tauschen");
                return true;
            }
            // Im Bündel (`__buendel`) nimmt es die Arena auf; zeichnet sie im Hauptbild (Ebene 0), bleibt sie sichtbar, solange
            // sie Glieder trägt — ein Wechsel der Sicht nähme das Bündel neu auf. Sonst betritt sie nur einen Pass, in dem ein
            // Glied Instanzen zählt (die Instanz-Zahl zählt mit, `_instanzZahl`).
            _imBuendel(b) {
                this.__buendel = b;
                this._fest = !!b && (this.layers.mask & 1) !== 0;
                // die Werfer-Wahl je Kaskade urteilt über die Glieder (ihre Sicht liest `_sichtbar`), nie über die Arena
                if (b)
                    this.userData._werferKind = new T.Box3(
                        new T.Vector3(-1e7, -1e7, -1e7),
                        new T.Vector3(1e7, 1e7, 1e7)
                    );
            }
            _sicht() {
                const v = this._fest ? this.glieder.length > 0 : this._lebend > 0;
                if (v !== this.visible && this.__aufnahme) this._neuAuf("sicht"); // ein Zug kommt oder geht aus der Aufnahme
                this.visible = v;
            }
            // Das Bündel nimmt neu auf — sofort und im nächsten Takt (`_arenaTakt`, auch wenn die Arena dabei fällt): r184 merkt
            // sich am Ende einer Aufnahme die Version des Bündels, ein Wechsel MITTEN in ihr ginge sonst unter. Die Aufnahme
            // der Arenen der Wahl (`__aufnahme`) ebenso
            // DER GRUND DER NEUAUFNAHME (leistung2 8.12., Kennwert): je Aufnahme zählt `userData.aufnahme.grund` jeden Ruf beim Namen
            // seines Orts — eine Neuaufnahme kostet die CPU den ganzen Zug-Gang, das Abspiel nichts (three.js #26876: 50 → 40 ms je Bild)
            _neuAuf(grund = "?") {
                const b = this.__buendel || this.__aufnahme;
                if (!b) return;
                const z = b.userData.aufnahme;
                if (z) (z.grund || (z.grund = {}))[grund] = (z.grund[grund] | 0) + 1;
                // DER NERV (die Ratsche): die Menge der Züge eines Passes, der die Aufnahme nicht abspielt, nimmt sie nie neu auf
                const welt = globalThis.anazhRealm,
                    sz = welt && welt.state.scene;
                if (b === this.__aufnahme && !AnazhRealm._aufnahmeNeuGilt(grund, !!(sz && sz.overrideMaterial)))
                    welt._bruchMelden(
                        `AUFNAHME NEU OHNE ABSPIEL: die Arena „${this.name}“ nimmt die Aufnahme des Hauptbilds aus einem Pass unter Override-Stoff neu auf (Grund ${grund}) · Täter: stamm/stoff-instanz.js`, // prettier-ignore
                        new Error("aufnahme-neu")
                    );
                b.needsUpdate = true;
                (AnazhRealm.__arenaAuf || (AnazhRealm.__arenaAuf = new Set())).add(b);
            }
            // der Takt (`_arenaTakt`): Glieder abgleichen; die aufgenommenen Plätze lesen Zahl, Wahl und Matrizen von JETZT
            // in zwei Gängen über alle Arenen (`_arenaTakt`): erst ordnen jede ihre Glieder und ihr Lager (ein Neubau zeigt jede
            // Arena des Lagers neu), dann schreiben die Bündel-Arenen ihre Aufträge — auf die Lage, die dieser Frame zeichnet
            _takt(auftraege) {
                if (!this._rend) return;
                if (!auftraege) {
                    this._bereit = this._ordnen(this._rend, true);
                    this._geordnet = AnazhRealm.__arenaJetzt;
                    if (this._wahl && this._bereit) this._gliedStempel();
                    return;
                }
                if (this._bereit && this.glieder.length)
                    for (const z of this._zuegeB.values()) this._auftraege(z, null, this._rend, false);
            }
            // DIE WAHL DER GPU VOR DEM PASS (`_instanzWahlGpu`, im Haken des Passes vor seinem Encoder): Glieder abgleichen, die
            // Aufträge dieser Kamera schreiben, die Liste so groß wie ihre Abschnitte — ihr Zug (`_arenaZug`) nimmt sie. Die
            // Liste liegt ab ihrer Geburt auf der GPU: rechnete in ihrem Frame kein Zug (jedes Glied außer Sicht), fand ein Leser
            // nach dem Frame (der Band-Zähler, die Blick-Sonde) eine Liste ohne Puffer („reading 'size'").
            _wahlVor(rend, camera, lage = null) {
                this._rend = rend;
                // DER TAKT ORDNETE DIESES BILD SCHON (`_arenaTakt`, vor jedem Pass; w27-takt-streu): jeder Pass liest sein Ergebnis,
                // solange kein Glied seither kam, ging oder seine Zahl wechselte (`_geordnet`) — ein zweites Ordnen je Pass ging
                // jedes Glied umsonst
                const takt = this._geordnet !== undefined && this._geordnet === AnazhRealm.__arenaJetzt;
                const bereit = takt ? this._bereit : this._ordnen(rend, false);
                if (!bereit) return null;
                const zug = this._zugFuer(camera, false),
                    q = this.__instanzQuelle;
                // DIE LISTE JE KAMERA, so lang wie die Instanz-Seite, für das Leben der Arena (auch über das Verdrängen ihres Zugs):
                // das Render-Objekt einer Kamera bindet sie einmal und nie eine andere. Bis hier teilten die Kameras EINE Liste in
                // Abschnitten; kam eine Kamera hinzu, wuchs sie neu — r184 erneuert eine Bindegruppe nur mit ihrer Gruppen-Version
                // (`Nodes.updateGroup`, unter der Observer-Diät nie), die Render-Objekte zogen die gefallene („used in submit while
                // destroyed", renderContext_2, GTX 8008fbf1 dreimal je Boot)
                // Die Liste gehört der GPU (`_gpuEigen`: der Compute der Wahl füllt sie, der Zug liest sie) — eine gefallene legt
                // sich neu
                const L = q.liste || (q.liste = new Map());
                if (!AnazhRealm._gpuEigenSteht((zug.liste = L.get(camera)))) {
                    if (zug.liste) weg(rend, zug.liste);
                    L.set(camera, (zug.liste = new IND(new Uint32Array(this._nCap), 1)));
                    zug.liste.name = "wahl:liste";
                    AnazhRealm._gpuEigen(rend, zug.liste, 3); // r184 AttributeType.STORAGE
                    this._neuAuf("liste"); // die Aufnahme bindet die Liste, die ihr Zug beim Aufnehmen las
                }
                // DIE AUFTRÄGE RUHEN AUF DER KARTE (takt21, das Bild hat ein Budget): steht der Stempel dieses Zugs — dieselben
                // Glieder im selben Stand (`_gliedStempel`, ein Gang je Bild im Takt), dieselbe Lage des Passes —, liegen seine
                // Aufträge, wie sie liegen: kein Gang durch die Glieder, kein Packen, kein Vergleich (`_wahlRechnen`). Nur die
                // Pflichten der gezogenen Glieder laufen (`_wahlRuht`: die Gestalt hält, der Block kopiert einmal je Bild).
                zug.ruhte = takt && this._wahlRuht(zug, camera, lage);
                if (!zug.ruhte) {
                    this._auftraege(zug, camera, rend, false, lage);
                    this._wahlStempel(zug, camera, lage);
                }
                zug.bereit = true;
                // DAS BUCH DER AUFNAHME (takt27): das Abspiel ruft keinen Zug (kein `onAfterRender`, und ohne Zug auf dem Stapel bucht
                // r184 nichts) — das Hauptbild bucht die Züge seiner Aufnahme hier, wie der direkte Zug sie buchte
                const R = rend.info && rend.info.render;
                if (R && this.__aufnahme && camera === globalThis.anazhRealm.state.camera && zug.offs.length > 0) {
                    R.drawCalls += zug.offs.length;
                    R.triangles += zug.tri;
                }
                return zug;
            }
            // DER STEMPEL DER GLIEDER (takt21): einmal je Bild, im Takt, je Glied alles, was seine Aufträge lesen — Zahl, Sicht,
            // Zeichen-Bereich, Block auf der Instanz-Seite, Kugel, Welt-Matrix, Fenster, Nähe, Saum, Gestalt. Wechselt eines oder
            // die Menge, steigt `_gliedV`, und jeder Zug dieser Arena schreibt in seinem nächsten Pass neu. Bis hier ging JEDER
            // Pass jedes Glied (Sicht, Frustum-Kugel, Lager, Block, Fenster) und packte und verglich danach 16 Zahlen je Glied —
            // Markt Daetert im Stand (takt20): 88 Gänge je Bild über 55 Arenen, ≈ 1,9 ms, in jedem Bild dieselben Aufträge.
            _gliedStempel() {
                const st = (s, i, v) => s[i] !== v && ((s[i] = v), true);
                let neu = this._ruhGlieder !== this.glieder.length;
                this._ruhGlieder = this.glieder.length;
                for (const m of this.glieder) {
                    const z = m.__arenaZ;
                    const s = z.ruh || (z.ruh = new Float64Array(27).fill(NaN));
                    if (m.boundingSphere === null) m.computeBoundingSphere();
                    const k = m.boundingSphere,
                        dr = m.geometry.drawRange,
                        mw = m.matrixWorld.elements;
                    let anders =
                        st(s, 0, m.count | 0) |
                        st(s, 1, this._sichtbar(m) ? 1 : 0) |
                        st(s, 2, dr.start) |
                        st(s, 3, dr.count) |
                        st(s, 4, z.erst) |
                        st(s, 5, z.cap) |
                        st(s, 6, k.center.x) |
                        st(s, 7, k.center.y) |
                        st(s, 8, k.center.z) |
                        st(s, 9, k.radius) |
                        st(s, 10, m.frustumCulled === false ? 0 : 1);
                    for (let i = 0; i < 16; i++) anders |= st(s, 11 + i, mw[i]);
                    if (
                        z.ruhG !== m.geometry ||
                        z.ruhF !== m.__wahlFenster ||
                        z.ruhN !== m.__wahlNah ||
                        z.ruhS !== m.__wahlSaum ||
                        z.ruhK !== z.gestalt
                    ) {
                        // prettier-ignore
                        [z.ruhG, z.ruhF, z.ruhN, z.ruhS, z.ruhK] = [m.geometry, m.__wahlFenster, m.__wahlNah, m.__wahlSaum, z.gestalt]; // prettier-ignore
                        anders = 1;
                    }
                    if (anders) neu = true;
                }
                if (neu) this._gliedV = (this._gliedV | 0) + 1;
            }
            // Der Stempel eines Zugs nach dem Schreiben seiner Aufträge: die Glieder-Version, die Lage des Passes (ihre Generation
            // `_passLageGen` — die Perspektive wählt unter ihr mit dem Rand des Halts, `_auftraege`), die Kaskade dazu mit ihrer
            // Matrix exakt (ihre Box wandert unter einer stehenden Lage).
            _wahlStempel(zug, camera, lage) {
                const R =
                    zug.ruh || (zug.ruh = { gilt: false, gliedV: 0, gen: 0, key: "", wahl: 0, zahl: null, mat: null });
                R.gilt = !!lage && this._geordnet === AnazhRealm.__arenaJetzt;
                if (!R.gilt) return;
                [R.gliedV, R.gen, R.key, R.wahl, R.zahl] = [this._gliedV | 0, lage.gen, lage.key, zug.wahl.length, zug.gpuZahl]; // prettier-ignore
                if (camera.isPerspectiveCamera === true) R.mat = null;
                else {
                    R.mat = R.mat || new Float64Array(32);
                    R.mat.set(camera.projectionMatrix.elements);
                    R.mat.set(camera.matrixWorldInverse.elements, 16);
                }
            }
            // RUHT DER ZUG? Sein Stempel steht (`_wahlStempel`), und jedes gezogene Glied erfüllt seine Pflichten: seine Gestalt
            // hält im Lager und liegt, wo sein Auftrag sie nennt (ein Neubau des Lagers verschiebt sie), sein Block steht auf
            // der Instanz-Seite, wo der Auftrag ihn nennt, und kopiert einmal je Bild (`_block`) — ein Block, dessen Maß des
            // Fensters wechselte, urteilt neu. Die Dreiecke des Buchs folgen der Zahl der GPU (`_wahlRechnen`, ein Bild Verzug).
            _wahlRuht(zug, camera, lage) {
                const R = zug.ruh;
                if (!R || !R.gilt || !lage || R.gliedV !== (this._gliedV | 0) || R.gen !== lage.gen || R.key !== lage.key) return false; // prettier-ignore
                if (!zug.wahl || R.wahl !== zug.wahl.length || !zug.arr) return false;
                if (R.mat) {
                    const p = camera.projectionMatrix.elements,
                        v = camera.matrixWorldInverse.elements;
                    for (let i = 0; i < 16; i++) if (R.mat[i] !== p[i] || R.mat[16 + i] !== v[i]) return false;
                } else if (camera.isPerspectiveCamera !== true) return false;
                const L = this._lager,
                    args = zug.arr,
                    jetzt = AnazhRealm.__arenaJetzt;
                for (let j = 0; j < zug.zuege.length; j++) {
                    const m = zug.zuege[j];
                    if (m === this || !m.__arenaZ) return false; // ein gegangenes Glied hält seinen Platz leer
                    const z = m.__arenaZ,
                        b = L.gestalten.get(z.gestalt),
                        o = j * 5;
                    if (!b || !L.halten(b, jetzt || 0)) return false;
                    if (args[o + 2] !== b.fi + Math.max(0, m.geometry.drawRange.start | 0) || args[o + 3] !== b.bv || args[o + 4] !== z.erst) return false; // prettier-ignore
                    const n = zug.wahl[j * 5 + 2];
                    if (jetzt === undefined || z.blockJetzt !== jetzt || z.n < 0 || n > z.n) {
                        z.blockJetzt = jetzt;
                        const F = m.__wahlFenster;
                        if (this._block(m, z, n) && F && F[0] >= 1 && F[0] <= 4) return false;
                    }
                }
                if (zug.gpuZahl !== R.zahl) {
                    R.zahl = zug.gpuZahl;
                    let tri = 0;
                    for (let j = 0; j < zug.zuege.length; j++) {
                        const gz = zug.gpuZahl ? zug.gpuZahl.get(zug.zuege[j]) : undefined;
                        tri += (args[j * 5] / 3) * (gz === undefined ? zug.wahl[j * 5 + 2] : gz);
                    }
                    zug.tri = tri;
                }
                return true;
            }
            // DIE SICHT BEIM ZEICHNEN (w27-gpu-wahl-heil): die Wahl der GPU legt den Zug im Haken des Passes, vor dem Bild des Passes —
            // die Sicht urteilt die Arena aber beim Zeichnen (`_sichtbar`, wie der Zug der CPU in `onBeforeRender`): ein Glied, das
            // nach dem Haken verborgen wurde (die Wahl einer Linse, `__linsenZiel`), fällt hier aus dem Zug. Befund (Radeon, die
            // Albedo-Tafel an Genesis, 900c28e6): jede Zeile zog Wiese, Kronen und Bänke der Wahl mit (Rinde 0,0807 → 0,1397, Tor
            // 0,6493 → 0,1256) — eine Zusage der Foundry zwischen zwei Schüssen schrieb `_instanzZahl` (visible = n > 0) vor dem Haken.
            _wahlSicht(zug) {
                for (let j = zug.zuege.length - 1; j >= 0; j--) {
                    const m = zug.zuege[j];
                    if (m === this || this._sichtbar(m)) continue;
                    const gz = zug.gpuZahl ? zug.gpuZahl.get(m) : undefined;
                    zug.tri -= (zug.arr[zug.offs[j] / 4 - zug.seg * this._segCap * 5] / 3) * (gz === undefined ? zug.wahl[j * 5 + 2] : gz); // prettier-ignore
                    if (zug.ruh) zug.ruh.gilt = false; // der Zug verlor ein Glied: der nächste Pass schreibt neu (`_wahlRuht`)
                    zug.offs.splice(j, 1);
                    zug.zuege.splice(j, 1);
                    zug.wahl.splice(j * 5, 5);
                    // die Aufnahme trägt diesen Zug nicht mehr — und kehrt das Glied zurück, nimmt sie es wieder auf (`offsAuf`)
                    if (this.__aufnahme) {
                        if (zug.offsAuf) zug.offsAuf.length = 0;
                        this._neuAuf("glied-weg");
                    }
                }
            }
            // DER ABSCHIED: durch das Bündel (`_archBundleSceneRemove`) — wird es leer, verlässt es mit seinem Verdeckungs-
            // Proxy Szene und Register. Befund 16.10. (Prüfung, Reise Wiese → Dorf): die Arena nahm sich still aus ihrem
            // Bündel, das leere Bündel blieb samt Proxy in Szene und `_regionBundles` (1 → 5 leer, ohne Arena 0).
            _fallen() {
                const reg = AnazhRealm.__arenen;
                if (reg && reg.get(this.__key) === this) reg.delete(this.__key);
                const p = this.parent,
                    welt = globalThis.anazhRealm,
                    B = welt && welt.state._regionBundles;
                if (p && p.isBundleGroup && B && B.get(p.userData.regionKey) === p) welt._archBundleSceneRemove(this);
                else if (p) p.remove(this);
                this._neuAuf("fallen");
                this._lager.arenen.delete(this);
                if (this._lager.arenen.size === 0) this._lager.fallen();
                // die Instanz-Seite und der Auftrags-Puffer gehören ihr, die Vertex-Puffer dem Lager
                const G = this.geometry.attributes;
                for (const k in G) if (G[k].isInstancedBufferAttribute) weg(this._rend, G[k]);
                weg(this._rend, this.__instanzQuelle.instanceMatrix);
                for (const l of this.__instanzQuelle.liste ? this.__instanzQuelle.liste.values() : [])
                    weg(this._rend, l);
                weg(this._rend, this._ind);
                // ihr später Zug (Bild/tiefe `_sichtArenaSpaet`) fällt mit ihr
                const sp = this.__sichtSpaet,
                    sz = welt && welt._sichtTiefeZ;
                if (sp) {
                    this.__sichtSpaet = null;
                    if (sz) sz.arenen.delete(sp);
                    if (sp.parent) sp.parent.remove(sp);
                    setTimeout(() => AnazhRealm._renderObjekteLoesen(sp), 0);
                }
                this._zuege.clear();
                this._zuegeB.clear();
                // ihre Bindegruppen (Uniform-Puffer) fallen nach dem Submit des Frames, wie jeder Puffer der Arena, danach ihre
                // Geometrie (ihr Entsorgen bucht nur den Abgang: die Puffer gab die Zeile davor frei)
                setTimeout(() => (AnazhRealm._renderObjekteLoesen(this), this.geometry.dispose()), 0);
            }
            _gestaltNehmen(m) {
                const g = m.geometry,
                    z = m.__arenaZ;
                z.geo = g;
                z.pos = g.attributes.position;
                z.idx = g.index;
                z.gestalt = this._lager.nehmen(g);
            }
            // die Geometrie der Arena: die Puffer ihres Lagers, die Marke des Zeichners und ihre Instanz-Seite
            _geoNeu() {
                const L = this._lager;
                if (!this.glieder.length || !L.attr) return;
                const alt = this.geometry,
                    g = new T.InstancedBufferGeometry();
                for (const k in L.attr) g.setAttribute(k, L.attr[k]);
                g.setAttribute("aInstanzSenke", this._marke);
                if (this._wahl) g.setAttribute("aWahl", WAHL);
                this._instanzSeite(g, alt);
                g.setIndex(L.index);
                this._fassade(g);
                this.geometry = g;
                AnazhRealm._renderObjekteFolgen(this); // kein Pass hält die alte (auch einer, der die Arena nicht mehr zeichnet)
                this._neuAuf("geometrie"); // neue Vertex-/Index-Puffer
                // DIE ALTE GEOMETRIE GEHT (Gegner Speicher F7, Runden-Zensus 16.11.): ihre Puffer gehören dem Lager und der neuen
                // Geometrie (der Geometrie-Hörer des r184 fiel, `_renderObjektRegister`), ihr Entsorgen bucht nur ihren Abgang —
                // bis hier fiel sie dem GC ohne `dispose`, und `info.memory.geometries` zählte sie für immer (GTX, Runde Wiese ·
                // Ost · Dorf · West: 272 → 585 → 832, davon 608 Geometrien dieser Zeile ohne Halter)
                if (alt && alt !== g) alt.dispose();
            }
            // DIE INSTANZ-SEITE: je Glied ein Block nach seiner Zahl (`_blockFuer`) — den Speicher-Puffer der Matrizen bindet
            // r184 in die Bindegruppe jedes Render-Objekts: die Arena tauscht ihn nie. Ein Block zieht um, wenn die Zahl über
            // ihn wächst oder er das Doppelte seines Bedarfs hält; sein alter Platz wird erst im nächsten Takt frei (ein offener
            // Pass zeichnet aus ihm). Reicht der Platz nicht oder liegt die Hälfte frei, folgt ihr nach dem Frame eine Arena
            // desselben Stoffs (`_folgen`). Beim Anlegen trägt sie über ihre Blöcke ein Achtel.
            _instanzSeite(g, alt) {
                const m0 = this.glieder[0],
                    q = this.__instanzQuelle;
                if (q.instanceMatrix) {
                    for (const k in alt.attributes)
                        if (alt.attributes[k].isInstancedBufferAttribute) g.setAttribute(k, alt.attributes[k]);
                    return;
                }
                const zu = vier((this._nBelegt >> 3) + 64) - (this._nCap - this._nBelegt);
                if (zu > 0) {
                    raumGib(this._nFrei, this._nCap, zu);
                    this._nCap += zu;
                }
                // in der Wahl liest der Shader jede Instanz-Größe am Index ihrer Liste: ein Speicher-Puffer (`_senkenKnoten`).
                // Ein vec3 liegt dort auf 4 Zahlen: r184 richtet jeden Speicher-Puffer der Größe 3 beim Anlegen auf 4 aus und
                // tauscht dabei Array und Größe des Attributs (WebGPUAttributeUtils `_force3to4BytesAlignment`) — wer danach
                // dicht schrieb, schrieb jede Instanz nach der ersten an einen fremden Platz (GTX 0136ab62: Halm und Krone in
                // fremden Farben). Die Arena legt den Schritt selbst, `_block` kopiert in ihn.
                const K = this._wahl ? T.StorageInstancedBufferAttribute : T.InstancedBufferAttribute;
                const neu = (k, a) => {
                    const s = this._wahl && a.itemSize === 3 ? 4 : a.itemSize;
                    g.setAttribute(k, new K(new a.array.constructor(this._nCap * s), s, a.normalized));
                };
                for (const k in m0.geometry.attributes)
                    if (m0.geometry.attributes[k].isInstancedBufferAttribute) neu(k, m0.geometry.attributes[k]);
                if (m0.instanceColor) neu("instanzFarbe", m0.instanceColor);
                q.gang = g.attributes.aGang || null;
                // in der Wahl liest jeder Stoff jedes Instanz-Attribut am Index der Liste (`_senkenKnoten().attribut`)
                if (this._wahl)
                    for (const k in g.attributes)
                        if (g.attributes[k].isInstancedBufferAttribute) q[k] = g.attributes[k];
                q.instanceMatrix = new T.StorageInstancedBufferAttribute(new Float32Array(this._nCap * 16), 16);
                // die Matrizen des vorigen Bilds mit ihrem Stempel (`_block`, `_senkenKnoten` VorPuffer)
                q.instanceMatrixVor = new T.StorageInstancedBufferAttribute(new Float32Array(this._nCap * 16), 16);
                // die Art-Größen des Winds: ein Speicher-Puffer wie die Matrizen (`_senkenKnoten().windArt`), in der Geometrie
                // nur die Marke, die das Programm der Arena vom Programm des Zeichners trennt (kein Shader liest sie als Attribut)
                if (this._wind) {
                    q.windArt = new T.StorageInstancedBufferAttribute(new Float32Array(this._nCap * 4), 4);
                    g.setAttribute("aWindArt", q.windArt);
                }
            }
            _nPasst(n) {
                if (n <= 0 || !this.__instanzQuelle.instanceMatrix) return true;
                for (let k = 1; k < this._nFrei.length; k += 2) if (this._nFrei[k] >= n) return true;
                return false;
            }
            // Der Block eines Glieds folgt seiner Zahl über ein Fenster (die größte Zahl dieses und des letzten Fensters von
            // GPU_KEHRAUS_MS: die Wahl des Hauptbilds wechselt mit dem Blick, der Block nicht). false: kein Platz.
            _blockFuer(z, n, jetzt) {
                if (jetzt - z.spitzeT >= AnazhRealm.GPU_KEHRAUS_MS) {
                    z.spitzeVor = z.spitze;
                    z.spitze = 0;
                    z.spitzeT = jetzt;
                }
                if (n > z.spitze) z.spitze = n;
                const soll = platz(Math.max(z.spitze, z.spitzeVor));
                if (z.erst >= 0 ? n <= z.cap && z.cap <= 2 * soll : soll === 0) return true;
                // der alte Block fällt erst, wenn der neue steht (sein Platz wird ohnehin erst im nächsten Takt frei): ohne Platz
                // behält das Glied ihn, und sein Rufer entscheidet (`_pruefen`)
                let e = soll === 0 ? -1 : raumNimm(this._nFrei, soll);
                // vor dem ersten Zug wächst die Instanz-Seite frei
                if (e < 0 && soll > 0 && !this.__instanzQuelle.instanceMatrix) {
                    raumGib(this._nFrei, this._nCap, soll);
                    this._nCap += soll;
                    e = raumNimm(this._nFrei, soll);
                }
                if (e < 0 && soll > 0) return false;
                if (z.erst >= 0) {
                    this._nSpaet.push(z.erst, z.cap);
                    this._nBelegt -= z.cap;
                    [z.erst, z.cap] = [-1, 0];
                }
                if (soll === 0) return true;
                z.erst = e;
                z.cap = soll;
                z.n = -1;
                z.stempel = [];
                this._nBelegt += soll;
                return true;
            }
            _folgen() {
                if (this._folgt) return;
                this._folgt = true;
                setTimeout(() => {
                    const reg = AnazhRealm.__arenen;
                    if (!reg || reg.get(this.__key) !== this || !this.parent || !this.glieder.length) return;
                    // DER BEDARF IST DAS MASS DES BLOCKS (w4-leck-knoten): jedes Glied mit dem Platz seines Fensters
                    // (`_blockFuer`: die größte Zahl dieses und des letzten Fensters), jede wartende Senke mit dem Bedarf, an
                    // dem sie scheiterte — jede einmal gezählt, und ein Achtel darüber. Bis hier las der Bedarf `count` im
                    // Zeitgeber, zwischen den Bildern: die Wahl jedes Passes stellt die Zahl um und zurück (`_instanzZahl`),
                    // außerhalb des Bilds steht die ganze Senke. Die Folgerin wuchs auf die ganze Zahl (Kronen-Karten 1 877 →
                    // 2 712 Plätze), ihr Block nach dem Fenster blieb bei der gezogenen (873 → 1 096 belegt, unter der Hälfte),
                    // das Verdichten rief die nächste — EINE neue Arena je Bild, ewig, samt Render-Objekt, Bindungen und
                    // Instanz-Seite (headless 6a571e3b im Stand: 63 neue Render-Objekte in 73 Bildern).
                    let n = 0;
                    for (const m of this.glieder) n += platz(Math.max(m.__arenaZ.spitze, m.__arenaZ.spitzeVor));
                    const warten = [...this._wartend].filter(([m]) => !m.__arena && m.parent && m.__zeichner);
                    for (const [, bedarf] of warten) n += bedarf;
                    this._wartend.clear();
                    AnazhRealm.__arenaFolgen = (AnazhRealm.__arenaFolgen | 0) + 1;
                    const a = new GeometrieArena(
                        this.__key,
                        this.__schl,
                        this.glieder[0],
                        this._lager,
                        n + (n >> 3) + 64
                    );
                    a._imBuendel(this.__buendel);
                    a._rend = this._rend;
                    // DIE WAND DER FOLGE: eine Arena folgt einmal je Fenster, nie je Bild — folgt eine Folgerin, bevor ihr
                    // erstes Fenster (GPU_KEHRAUS_MS) verging, wächst die Kette; ab ARENA_KETTE in Folge bricht sie laut beim
                    // Stoff über den EINEN Melder (die Folge je Bild war das Leck: je Folge Render-Objekt, Bindungen, Instanz-Seite)
                    const jetzt = AnazhRealm.__arenaJetzt || 0;
                    a._geboren = jetzt;
                    a._kette =
                        jetzt - (this._geboren ?? -Infinity) < AnazhRealm.GPU_KEHRAUS_MS ? (this._kette | 0) + 1 : 0;
                    if (a._kette === AnazhRealm.ARENA_KETTE)
                        globalThis.anazhRealm._bruchMelden(
                            `ARENA-FOLGE: die Arena des Stoffs „${a.material.name || a.material.type}" folgte ${a._kette}× in Folge, ` +
                                `jede vor ihrem ersten Fenster (${n} Plätze, ${this.glieder.length} Glieder)`
                        );
                    reg.set(this.__key, a);
                    a.__aufnahme = this.__aufnahme || null; // die Folgerin zieht, wo die Arena zog (takt25: in der Aufnahme)
                    this.parent.add(a);
                    a._neuAuf("folgerin");
                    // die Gestalten bleiben im Lager: die Folgerin nimmt sie, bevor die Arena sie lässt
                    // — und ihr Fenster zieht mit: die Folgerin misst den Block nach derselben Spitze, nach der sie wuchs
                    for (const m of this.glieder.splice(0)) {
                        const z = m.__arenaZ;
                        m.__arena = null;
                        a.nehmen(m);
                        const y = m.__arenaZ;
                        if (y !== z) [y.spitze, y.spitzeVor, y.spitzeT] = [z.spitze, z.spitzeVor, z.spitzeT];
                        this._lager.lassen(z.gestalt);
                    }
                    // die wartenden Senken treten in die Folgerin, für die sie gezählt war (w25-gpu-wahl: bis hier zählte sie ihr
                    // Bedarf, genommen wurde keine — sie meldete sich erst wieder, wenn ihr Zeichner zog; eine Gruppe der GPU-Wahl,
                    // deren Zeichner nie zog, stand für immer außerhalb jeder Arena)
                    for (const [m] of warten) a.nehmen(m);
                    this._fallen();
                }, 0);
            }
            // Gehört das Glied noch hierher? 0 ja · 2 sein Stoff-Schlüssel wechselte (es geht in eine andere Arena) · 3 kein
            // Platz für seine Instanzen · 4 es verließ den Wirt der Arena (ein Bündel räumte es, es zog um)
            _pruefen(m) {
                const wirt = this._wirt();
                let p = m.parent;
                while (p && p !== wirt) p = p.parent;
                if (!p) return 4;
                const z = m.__arenaZ,
                    g = m.geometry,
                    s = m.material;
                if (
                    s !== z.mat ||
                    s.version !== z.mv ||
                    g !== z.geo ||
                    !!m.instanceColor !== z.farbe ||
                    m.layers.mask !== this.layers.mask ||
                    m.castShadow !== this.castShadow ||
                    m.receiveShadow !== this.receiveShadow ||
                    m.renderOrder !== this.renderOrder
                ) {
                    if (AnazhRealm._arenaSchluessel(m) !== this.__schl) return 2;
                    z.mat = s;
                    z.mv = s.version;
                    z.farbe = !!m.instanceColor;
                    z.stempel = []; // die Art-Größen des neuen Stoffs
                }
                if (g !== z.geo || g.attributes.position !== z.pos || g.index !== z.idx) {
                    const alt = z.gestalt;
                    this._gestaltNehmen(m);
                    this._lager.lassen(alt);
                } else {
                    const b = this._lager.gestalten.get(z.gestalt);
                    if (b.stand !== stand(g)) {
                        b.stand = stand(g);
                        if (b.bv >= 0) this._lager.neu = true; // die liegende Gestalt änderte ihren Inhalt: das Lager kopiert neu
                    }
                }
                if (m.instanceMatrix !== z.im) {
                    z.im = m.instanceMatrix; // die Senke wuchs: ihr Block kopiert ganz neu
                    z.n = -1;
                    z.stempel = [];
                }
                // zurück zum Zeichner, bis die größere Arena steht — nur ohne Wahl der GPU: ein Glied der Wahl zöge dort jede
                // Stufe ohne Fenster (die Nah-Wiese wartend gar nichts), die ganze Familie fehlte ein Bild (w25-gpu-wahl, gate:pop
                // die Treue: die Nähe der Vorlage 1 in A ohne Arena). Es zeichnet seinen alten Block, bis die Folgerin steht.
                if (this._blockFuer(z, m.count | 0, AnazhRealm.__arenaJetzt || 0)) return 0;
                if (!this._wahl || z.erst < 0) return 3;
                this._folgen();
                return 0;
            }
            _sichtbar(m) {
                if (m.visible === false) return false;
                const wirt = this._wirt();
                let p = m.parent;
                while (p && p !== wirt) {
                    if (p.visible === false) return false;
                    p = p.parent;
                }
                return p === wirt;
            }
            // der Wirt der Arena (der Knoten, unter dem ihre Glieder hängen): ihr Elter — in der Aufnahme deren Szene (takt25)
            _wirt() {
                return this.__aufnahme ? this.__aufnahme.parent : this.parent;
            }
            // der Block eines Glieds: kopiert, wenn eine seiner Instanz-Größen eine neue Version trägt, die Zahl wuchs oder
            // die Welt-Matrix der Senke wechselte (die Matrizen tragen sie, die Arena steht im Ursprung)
            _block(m, z, n) {
                // der Block stand im Bild davor (`vorSchreiber`): je Bild, in dem ein Pass ihn prüft
                const bewFrisch = z.bewBild === (AnazhRealm.__bewegungBild | 0) - 1;
                z.bewBild = AnazhRealm.__bewegungBild | 0;
                // ein frischer Block trägt zuerst die Art-Größen des Winds aus dem Stoff seines Glieds (je Instanz gleich)
                if (this._wind && z.stempel.length === 0) {
                    const art = AnazhRealm._windArtVon(m),
                        wa = this.__instanzQuelle.windArt;
                    for (let i = z.erst * 4; i < (z.erst + z.cap) * 4; i += 4) {
                        wa.array[i] = art ? art.x : 1;
                        wa.array[i + 1] = art ? art.y : 0;
                        wa.array[i + 2] = art ? art.z : 0;
                    }
                    schreib(this._rend, wa, z.erst * 4, z.cap * 4);
                }
                const im = m.instanceMatrix,
                    q = m.geometry.attributes,
                    c = m.instanceColor,
                    st = z.stempel,
                    mw = m.matrixWorld.elements,
                    G = this.geometry;
                let mwNeu = false;
                for (let i = 0; i < 16; i++)
                    if (z.mw[i] !== mw[i]) {
                        z.mw.set(mw);
                        mwNeu = true;
                        break;
                    }
                // DAS GANZE BEWEGT SICH (stand-ruht): wechselt die Welt-Matrix eines gefüllten Blocks in zwei Bildern nacheinander, dreht
                // oder fährt das Glied als Ganzes — die Arena backte sie jedes Bild in jede Instanz (n × mat4 und n × 64 Bytes Upload;
                // Fresnid, Mittag: das Sternfeld, 9 474 Instanzen je Bild, 1,7 ms `mal`). Das Ganze ist EINE Matrix seines Zeichners: das
                // Glied geht dorthin zurück (`_arenaGanzBewegt`), bis es ruht. Ein einzelner Sprung (ein Umzug) bleibt in der Arena.
                if (mwNeu) {
                    if (z.n >= 0 && z.mwBild === z.bewBild - 1) AnazhRealm._arenaGanzBewegt(m);
                    z.mwBild = z.bewBild;
                }
                // je Quelle [Quelle, Ziel in der Arena, geändert]: die Matrizen, die Instanz-Größen, die Farbe
                const quellen = [[im, this.__instanzQuelle.instanceMatrix, st[0] !== im.version]];
                let k = 1;
                for (const nm in q) {
                    const a = q[nm];
                    if (!a.isInstancedBufferAttribute) continue;
                    quellen.push([a, G.attributes[nm], st[k] !== a || st[k + 1] !== a.version]);
                    st[k++] = a;
                    st[k++] = a.version;
                }
                if (c) quellen.push([c, G.attributes.instanzFarbe, st[k] !== c || st[k + 1] !== c.version]);
                if (c) [st[k], st[k + 1]] = [c, c.version];
                st[0] = im.version;
                const neu = n > z.n || mwNeu || quellen.some((x) => x[2]);
                if (!neu) return false;
                // DIE DATEN DER ARENA ÄNDERTEN SICH (w27-takt-streu): die Wahl der GPU rechnet ihre Züge neu (`_wahlRechnen`)
                this._datenV = (this._datenV | 0) + 1;
                // DIE KOSTEN AN DER ÄNDERUNG (w25-gpu-wahl, Lehre 25): stand der Block (gefüllt, nicht umgezogen, dieselbe Welt-Matrix,
                // die Einheit) und trägt jede geänderte Quelle ihre Bereiche (`addUpdateRange`), kopiert er nur sie — eine neue Kachel
                // der Nah-Wiese schreibt ihren Block, nie den Ring. Nur ein Glied, das jeden Schreiber an Bereiche bindet (`__bereiche`,
                // der Bestand `_nahWieseBestand`); sonst ganz, wie jede Senke ohne Maß (ein Schreiber ohne Version ginge sonst verloren).
                const e = z.erst,
                    alt = z.n,
                    vorS = vorSchreiber(this, z, alt, bewFrisch),
                    teil = m.__bereiche === true && alt >= 0 && !mwNeu && istEins(mw) && quellen.every((x) => !x[2] || x[0].updateRanges.length); // prettier-ignore
                z.n = n;
                // das Band der Sichthöhen des Glieds für das Fenster im Ganzen (`_fensterTraegt`, nur eine Stufe der Blende)
                const F = m.__wahlFenster;
                z.mass = F && F[0] >= 1 && F[0] <= 4 ? AnazhRealm._fensterMass(q, n, F[0]) : null;
                for (const [a, d, anders] of quellen) {
                    if (teil && !anders && n <= alt) continue;
                    // die Plätze [i0, i1) der Quelle in den Block, im Schritt des Ziels (`_instanzSeite`: vec3 liegt auf 4)
                    const [ga, gd] = [a.itemSize, d.itemSize];
                    const kopie = (i0, i1) => {
                        if (i1 <= i0) return;
                        if (a === im) vorS(d, i0, i1);
                        if (ga === gd) d.array.set(a.array.subarray(i0 * ga, i1 * ga), (e + i0) * gd);
                        else for (let i = i0; i < i1; i++) d.array.set(a.array.subarray(i * ga, i * ga + ga), (e + i) * gd); // prettier-ignore
                        if (teil) schreib(this._rend, d, (e + i0) * gd, (i1 - i0) * gd);
                    };
                    if (teil) {
                        if (anders)
                            for (const r of a.updateRanges)
                                kopie(Math.floor(r.start / ga), Math.min(n, Math.ceil((r.start + r.count) / ga)));
                        // der Zuwachs der Zahl kopiert ganz (seine Plätze schrieb die Quelle vielleicht, als die Zahl sie noch kappte)
                        kopie(alt, n);
                    } else if (a === im && !istEins(mw)) {
                        vorS(d, 0, n);
                        for (let i = 0; i < n; i++) mal(d.array, (e + i) * 16, mw, im.array, i * 16); // prettier-ignore
                    } else kopie(0, n);
                    if (!teil) schreib(this._rend, d, e * gd, n * gd);
                    // die Quelle eines Glieds lädt r184 nie (die Arena zeichnet): ihre Bereiche sind hier verbraucht
                    a.clearUpdateRanges();
                }
                return true;
            }
            // der Zug je Kamera — lose je Pass, im Bündel die aufgenommenen Plätze —, jeder ein Abschnitt des EINEN
            // Auftrags-Puffers, so lang wie die Glieder
            _zugFuer(camera, fest) {
                const reg = fest ? this._zuegeB : this._zuege;
                let z = reg.get(camera);
                if (!z) {
                    if (reg.size >= 16) {
                        const [k0, z0] = reg.entries().next().value;
                        this._segFrei.push(z0.seg);
                        reg.delete(k0);
                    }
                    const seg = this._segFrei.length ? this._segFrei.pop() : this._segN++;
                    z = { seg, arr: null, offs: [], zuege: [], tri: 0, plaetze: 0 };
                    reg.set(camera, z);
                }
                if (this.glieder.length > this._segCap || this._segN > this._segZahl) this._indNeu();
                else if (!z.arr) z.arr = this._ansicht(z.seg);
                return z;
            }
            _ansicht(seg) {
                const L = this._segCap * 5;
                return this._ind.array.subarray(seg * L, (seg + 1) * L);
            }
            // der Auftrags-Puffer wächst (mehr Glieder oder Kameras): die Abschnitte ziehen um, das Bündel nimmt neu auf. In
            // der Wahl der GPU zählt der Compute die Zahl jedes Zugs nur in den Puffer: wüchse er mitten im Frame (die erste
            // Kaskade nach dem Hauptbild), zöge ein Zug, den eine frühere Kamera rechnete, aus dem neuen mit Zahl 0 — darum
            // trägt er dort Abschnitte für drei weitere Kameras (Hauptbild und zwei Kaskaden wachsen nie mitten im Frame).
            _indNeu() {
                const alt = this._ind,
                    altCap = this._segCap;
                this._gliedV = (this._gliedV | 0) + 1; // die Abschnitte ziehen um: jeder Zug schreibt neu (`_wahlRuht`)
                this._segCap = Math.max(this._segCap, Math.ceil(this.glieder.length * 1.5), 8);
                this._segZahl = Math.max(this._segZahl, this._segN) + (this._wahl ? 3 : 1);
                // in der Wahl dahinter der Teil der Sicht (`_sichtTeil`): der späte Abschnitt, die Zahl, die Marke je Instanz
                const sicht = this._wahl ? this._segCap * 5 + 4 + this._nCap : 0;
                this._ind = new IND(new Uint32Array(this._segZahl * this._segCap * 5 + sicht), 1);
                for (const z of [...this._zuege.values(), ...this._zuegeB.values()]) {
                    const neu = this._ansicht(z.seg);
                    if (z.arr) neu.set(z.arr.subarray(0, Math.min(altCap, this._segCap) * 5));
                    z.arr = neu;
                }
                // er liegt sofort auf der GPU: r184 lädt ihn nur beim Auffrischen des Render-Objekts, und die Observer-Diät
                // sieht `indirect` nicht (Befund 16.10., G1-n2: der Zug fand keinen Puffer, „drawIndexedIndirect … not of
                // type GPUBuffer", der Render brach ab). 4 = r184 AttributeType.INDIRECT (vendor `Cy=4`, `Attributes.update`)
                const A = this._rend && this._rend._attributes;
                if (A && typeof A.update === "function") A.update(this._ind, 4);
                weg(this._rend, alt);
                this._neuAuf("auftragspuffer");
            }
            // DER TEIL DER SICHT im Auftrags-Puffer der Wahl (takt23, `PASS_WAHL_WGSL` `kopf`), hinter allen Abschnitten der Kameras:
            // der späte Abschnitt des Hauptbilds (dieselben Plätze wie sein Abschnitt), die Zahl (früh verdeckt, spät gezeigt:
            // Instanzen und Dreiecke), die Marke „früh verdeckt“ je Platz der Instanz-Seite. In Worten; `fehlt`: der Puffer
            // trägt ihn nicht (vor dem Tausch gelegt, oder die Instanz-Seite wuchs) — `_indNeu` legt ihn
            _sichtTeil() {
                const spaet = this._segZahl * this._segCap * 5,
                    zahl = spaet + this._segCap * 5,
                    marke = zahl + 4;
                return { spaet, zahl, marke, fehlt: !this._ind || this._ind.array.length < marke + this._nCap };
            }
            onBeforeRender(renderer, scene, camera) {
                globalThis.anazhRealm._arenaZug(this, renderer, camera);
            }
            onAfterRender(renderer, scene, camera) {
                const zug = this._stapel.pop();
                // in der Aufnahme bucht das Hauptbild seine Züge vor dem Pass (`_wahlVor`): aufgenommen oder abgespielt, gleich
                if (this.__aufnahme && camera === globalThis.anazhRealm.state.camera) return;
                if (zug && zug.offs.length > 0 && renderer.info) {
                    renderer.info.render.drawCalls += zug.offs.length - 1;
                    renderer.info.render.triangles += zug.tri - 1;
                }
            }
            // Glieder abgleichen, Lager und Geometrie ordnen — false: nichts zu zeichnen. Im Takt (`takt`, vor jedem Pass des
            // Frames) wird frei, was der letzte Frame räumte, jedes Glied mit Instanzen hält seine Gestalt, und das Lager baut neu,
            // wenn es muss — in einem Pass nie (r184 zeichnet ihn mit der Geometrie, die er projizierte).
            _ordnen(renderer, takt) {
                if (!AnazhRealm._arenaKann(renderer)) {
                    for (const m of this.glieder.slice()) this.lassen(m, true);
                    return false;
                }
                if (takt) raumSpaet(this._nFrei, this._nSpaet);
                let fremd = null;
                for (const m of this.glieder) {
                    const p = this._pruefen(m);
                    if (p !== 0) (fremd || (fremd = [])).push(m, p);
                }
                if (fremd)
                    for (let i = 0; i < fremd.length; i += 2) {
                        const m = fremd[i],
                            p = fremd[i + 1],
                            z = m.__arenaZ; // `lassen` nimmt ihn: der Bedarf, an dem der Block scheiterte, ist sein Fenster
                        const bedarf = platz(Math.max(z.spitze, z.spitzeVor));
                        this.lassen(m, true);
                        if (p === 2) AnazhRealm._arenaNimmt(m, renderer);
                        else if (p === 3) {
                            this._wartend.set(m, bedarf);
                            this._folgen();
                        }
                    }
                // verdichten: liegt die Hälfte der Instanz-Seite frei, folgt eine Arena nach dem Bedarf
                if (this.__instanzQuelle.instanceMatrix && this._nCap > 512 && this._nBelegt < this._nCap / 2)
                    this._folgen();
                if (this.glieder.length === 0) return false;
                if (takt) {
                    // vor dem ersten Pass liegt jede Gestalt, die das Hauptbild zieht (im Bündel jedes sichtbare Glied mit
                    // Instanzen, lose dazu im Blick der Kamera, wie `_auftraege`); was nur eine Kaskade zieht, legt sich in
                    // ihrem Zug in eine freie Strecke (reicht keine, wirft es einen Frame später). Befund 16.10. (G1-n2/diag1,
                    // Genesis Third): mit jedem Schatten-Glied mit Instanzen lagen 0,27 MB Zwillinge, die keine Kaskade zog.
                    const L = this._lager,
                        jetzt = AnazhRealm.__arenaJetzt || 0,
                        cam = globalThis.anazhRealm && globalThis.anazhRealm.state.camera,
                        haupt = (this.layers.mask & 1) !== 0,
                        blick = !this._fest && haupt && !!cam;
                    if (blick) {
                        // die Wahl der Kamera des Spiels, auch im Mess-Fenster (bild-kosten `_wahlMatrix`)
                        pm.multiplyMatrices(globalThis.anazhRealm._wahlMatrix(cam), cam.matrixWorldInverse);
                        fr.setFromProjectionMatrix(pm, cam.coordinateSystem, cam.reversedDepth);
                    }
                    L.takt(renderer, jetzt);
                    if (haupt)
                        for (const m of this.glieder) {
                            if ((m.count | 0) <= 0 || !this._sichtbar(m)) continue;
                            if (blick && m.frustumCulled !== false) {
                                if (m.boundingSphere === null) m.computeBoundingSphere();
                                if (!fr.intersectsSphere(kugel.copy(m.boundingSphere).applyMatrix4(m.matrixWorld)))
                                    continue;
                            }
                            L.halten(L.gestalten.get(m.__arenaZ.gestalt), jetzt);
                        }
                    L.ordnen(jetzt);
                }
                if (this.geometry.index !== this._lager.index) this._geoNeu();
                return true;
            }
            // Die Aufträge eines Zugs aus der EINEN Wahl der CPU (`count` der Senke; lose dazu Sicht und Frustum wie r184),
            // VERDICHTET: nur Glieder mit Instanzen im Blick ziehen. `camera` null: die Plätze eines Bündels — die Aufnahme
            // (`auf`) legt so viele, wie Glieder ziehen, und ein Viertel Reserve (`plaetze`, Plätze ohne Instanzen); der Takt
            // füllt sie, und reichen sie nicht oder liegt mehr als die Hälfte brach, nimmt das Bündel neu auf — sonst nie, die
            // Wahl wechselt ohne Aufnahme. Befund 16.10. (Prüfung, Dorf): bis hier zog jedes Glied seinen Platz, auch leer —
            // die Züge des Hauptbilds 58 → 66.
            _auftraege(zug, camera, renderer, auf, lage = null) {
                const fest = camera === null;
                const args = zug.arr,
                    basis = zug.seg * this._segCap * 5,
                    platz = fest && !auf ? zug.plaetze : this._segCap;
                zug.offs.length = 0;
                zug.zuege.length = 0;
                zug.tri = 0;
                // die Wahl der GPU: je Zug [Glied, erste Instanz, Zahl, Platz der Zahl im Auftrags-Puffer, Abschnitt der Liste]
                const wahl = this._wahl ? zug.wahl || (zug.wahl = []) : null;
                if (wahl) wahl.length = 0;
                let k = 0,
                    ziehen = 0,
                    frust = false,
                    lebend = 0;
                for (const m of this.glieder) {
                    let n = m.count | 0;
                    if (n > 0) lebend++;
                    if (n > 0 && !this._sichtbar(m)) n = 0;
                    if (n > 0 && !fest && m.frustumCulled !== false && lage) {
                        // DIE WAHL RUHT UNTER DER LAGE (takt21, `_wahlRuht`): das Frustum der Lage (ohne den Versatz der
                        // zeitlichen Auflösung), die Kugel um den Rand geweitet, über den jede Lage derselben Generation wandert —
                        // das Auge um den Halt, die Drehung um den Dreh-Rand je Meter (`_passLageHaelt`); die GPU wählt genau
                        if (m.boundingSphere === null) m.computeBoundingSphere();
                        kugel.copy(m.boundingSphere).applyMatrix4(m.matrixWorld);
                        const c = kugel.center,
                            d = Math.hypot(c.x - lage.ax, c.y - lage.ay, c.z - lage.az) + kugel.radius;
                        kugel.radius += 2 * lage.halt + (lage.rand + 2 * lage.dreh) * d;
                        if (!lage.fr.intersectsSphere(kugel)) n = 0;
                    } else if (n > 0 && !fest && m.frustumCulled !== false) {
                        if (!frust) {
                            const R = globalThis.anazhRealm; // die Wahl des Spiels, auch im Mess-Fenster (`_wahlMatrix`)
                            pm.multiplyMatrices(
                                R ? R._wahlMatrix(camera) : camera.projectionMatrix,
                                camera.matrixWorldInverse
                            );
                            fr.setFromProjectionMatrix(pm, camera.coordinateSystem, camera.reversedDepth);
                            frust = true;
                        }
                        if (m.boundingSphere === null) m.computeBoundingSphere();
                        if (!fr.intersectsSphere(kugel.copy(m.boundingSphere).applyMatrix4(m.matrixWorld))) n = 0;
                    }
                    if (n <= 0) continue;
                    const z = m.__arenaZ,
                        b = this._lager.gestalten.get(z.gestalt),
                        dr = m.geometry.drawRange;
                    const s0 = Math.max(0, dr.start | 0);
                    const ni = Math.min(b.ni - s0, Number.isFinite(dr.count) ? dr.count : b.ni);
                    if (ni <= 0) continue;
                    // die Gestalt liegt (oder legt sich in eine freie Strecke) — ohne Platz zieht das Glied ab dem Takt, der das
                    // Lager neu baut (im Takt hält jedes Glied mit Instanzen seine Gestalt vor jedem Pass)
                    if (z.erst < 0 || !this._lager.halten(b, AnazhRealm.__arenaJetzt || 0)) continue;
                    ziehen++;
                    if (k >= platz) continue; // die Plätze des Bündels reichen nicht: es nimmt neu auf (unten)
                    n = Math.min(n, z.cap);
                    // DER BLOCK EINMAL JE BILD (w27-takt-streu): zwischen den Pässen eines Bilds ändert kein Schreiber die Daten —
                    // der erste Pass prüft und kopiert, jeder weitere liest den Block, wie er liegt (ein neuer Block, `z.n` < 0, und
                    // ein Zuwachs kopieren immer)
                    const jetzt = AnazhRealm.__arenaJetzt;
                    if (jetzt === undefined || z.blockJetzt !== jetzt || z.n < 0 || n > z.n) {
                        z.blockJetzt = jetzt;
                        this._block(m, z, n);
                    }
                    // KOSTEN AM SCHIRM (laub-kante): behält die Maske der Blende keine seiner Instanzen in diesem Pass, zieht das
                    // Glied nicht — die GPU zählte ihm 0, sein Befehl ginge leer ins Band (`_fensterTraegt`, das Auge der Wahl)
                    const F = m.__wahlFenster;
                    if (lage && wahl && F && F[0] >= 1 && F[0] <= 4) {
                        if (m.boundingSphere === null) m.computeBoundingSphere();
                        kugel.copy(m.boundingSphere).applyMatrix4(m.matrixWorld);
                        if (!AnazhRealm._fensterTraegt(F, lage, kugel.center, kugel.radius, z.mass)) continue;
                    }
                    const o = k * 5;
                    // in der Wahl zählt der Compute die Instanzen, die erste ist der Block in der Liste dieser Kamera (`_wahlVor`)
                    const li = z.erst;
                    args[o] = ni;
                    args[o + 1] = wahl ? 0 : n;
                    args[o + 2] = b.fi + s0;
                    args[o + 3] = b.bv;
                    args[o + 4] = wahl ? li : z.erst;
                    if (wahl) wahl.push(m, z.erst, n, basis + o + 1, li);
                    zug.offs.push((basis + o) * 4);
                    zug.zuege.push(m);
                    // das Buch zählt in der Wahl der GPU ihre Zahl (`_wahlRechnen`, ein Bild Verzug), sonst die der CPU
                    const gz = wahl && zug.gpuZahl ? zug.gpuZahl.get(m) : undefined;
                    zug.tri += (ni / 3) * (gz === undefined ? n : gz);
                    k++;
                }
                // gezählt am Stand dieses Passes (heilt jeden Schreiber an der Instanz-Zahl vorbei)
                this._lebend = lebend;
                this._sicht();
                if (fest) {
                    // die Reserve: ein Viertel über den Zügen der Aufnahme, abgerundet — ein leerer Platz ist ein Befehl im Band
                    // (Befund 16.10., G1-n3/linse: mit „ein Viertel und eins" 9 leere Züge im Hauptbild der Mess-Wiese, baum 26 → 35)
                    if (auf) zug.plaetze = Math.min(this.glieder.length, k + (k >> 2));
                    else if (ziehen > zug.plaetze || zug.plaetze > 2 * ziehen + 2) this.__buendel.needsUpdate = true;
                    for (; k < zug.plaetze; k++) {
                        const o = k * 5;
                        args[o] = args[o + 1] = args[o + 2] = args[o + 3] = args[o + 4] = 0;
                        zug.offs.push((basis + o) * 4);
                        zug.zuege.push(this);
                    }
                }
                // DIE MENGE DER ZÜGE IST DER STEMPEL DER AUFNAHME (takt25): andere Versätze heißen neu aufnehmen — eine andere Zahl
                // oder ein anderer Ort der Instanzen nie (sie stehen im Puffer, den der Zug beim Abspielen liest). NUR der Zug eines
                // Passes, der die Aufnahme ABSPIELT (leistung2 8.12., Gebot 7): unter einem Override-Stoff (die Kaskaden) sammelt
                // r184 keine Bündel (bild-kosten (2)), die Arena zieht dort direkt — bis hier nahm jeder Wechsel der Kaskaden-Wahl
                // die Aufnahme des Hauptbilds neu auf (Markt Daetert, Radeon: Grund „zuege“ 58 in 218 Bildern bei stehender Kamera)
                const sz = globalThis.anazhRealm && globalThis.anazhRealm.state.scene;
                if (this.__aufnahme && !(sz && sz.overrideMaterial)) {
                    const vo = zug.offsAuf || (zug.offsAuf = []);
                    let gleich = vo.length === zug.offs.length;
                    for (let i = 0; gleich && i < vo.length; i++) gleich = vo[i] === zug.offs[i];
                    if (!gleich) {
                        vo.length = 0;
                        for (let i = 0; i < zug.offs.length; i++) vo.push(zug.offs[i]);
                        this._neuAuf("zuege");
                    }
                }
                // DIE AUFTRÄGE GEHEN NUR BEI ÄNDERUNG auf die GPU (w27-takt-streu, Lehre 25): gleichen sie denen, die dieser Zug
                // zuletzt schrieb, steht der Puffer — in der Wahl der GPU mit den Zahlen, die der Compute zählte; ein neuer Auftrag
                // setzt sie auf 0 zurück, der Compute dieses Passes zählt sie neu (`argsNeu`, `_wahlRechnen`)
                if (k > 0) {
                    const alt = zug.argsAlt;
                    let gleich = !!alt && alt.length === k * 5;
                    for (let i = 0; gleich && i < k * 5; i++) gleich = alt[i] === args[i];
                    if (!gleich) {
                        schreib(renderer, this._ind, basis, k * 5);
                        zug.argsAlt = args.slice(0, k * 5);
                        zug.argsNeu = true;
                    }
                }
            }
            raycast() {}
        }
        GeometrieArena.__gesetz = AnazhRealm._arenaKlasse;
        AnazhRealm.__arenaK = GeometrieArena;
        if (alt && AnazhRealm.__arenen)
            for (const a of AnazhRealm.__arenen.values()) {
                Object.setPrototypeOf(a, GeometrieArena.prototype);
                // der Faden der Aufnahme (takt25): eine Arena der Wahl, die direkt in der Szene zieht, tritt in die Aufnahme
                const w = a.parent;
                if (a._wahl && w && w.isScene === true) {
                    const ort = AnazhRealm._arenaAufnahme(w);
                    if (ort !== w) {
                        a.__aufnahme = ort;
                        ort.add(a);
                        a._neuAuf("faden");
                    }
                }
            }
        return GeometrieArena;
    }
    // Ein Bündel, das eine Senke trug, nimmt sich neu auf, wenn sie Arena oder Zeichner wechselt — auch eines, das gerade
    // aufnimmt (der Eintritt geschieht im Zug ihres Zeichners): r184 merkt sich am Ende der Aufnahme die Version, der nächste
    // Takt setzt es erneut (`__arenaAuf`). Befund 16.10. (G1-n2, Radeon, Etiketten der GPU-Wache): ein Bündel spielte den
    // Zeichner weiter ab, nachdem seine Matrizen gefallen waren — „used in submit while destroyed".
    // rein (leistung2 8.12.): gilt eine Neuaufnahme der Aufnahme des Hauptbilds? Die Menge der Züge („zuege“) nur aus einem Pass, der
    // sie abspielt — unter einem Override-Stoff sammelt r184 keine Bündel (bild-kosten (2)); jeder andere Grund (Sicht, Eintritt,
    // Liste …) ändert, was die Aufnahme bindet, in jedem Pass
    static _aufnahmeNeuGilt(grund, override) {
        return !(override && grund === "zuege");
    }
    // der Selbsttest des Nervs (rein): provoziert (Züge unter Override) feuert er, sonst bleibt er still
    static _aufnahmeNeuSelbsttest() {
        const f = [];
        if (AnazhRealm._aufnahmeNeuGilt("zuege", true)) f.push("provoziert (zuege unter Override): der Nerv schwieg");
        if (!AnazhRealm._aufnahmeNeuGilt("zuege", false)) f.push("zuege im Abspiel-Pass: der Nerv feuerte");
        if (!AnazhRealm._aufnahmeNeuGilt("sicht", true)) f.push("sicht unter Override: der Nerv feuerte");
        return f;
    }
    static _arenaBuendel(m) {
        for (let p = m.parent; p; p = p.parent)
            if (p.isBundleGroup) {
                p.needsUpdate = true;
                (AnazhRealm.__arenaAuf || (AnazhRealm.__arenaAuf = new Set())).add(p);
            }
    }
    // DER GPU-ABSCHIED — der EINE Weg, auf dem eine Geometrie-Kopie die GPU verlässt. r184 trägt jedes hochgeladene
    // Attribut STARK in sein Register (`renderer.info.memoryMap`) und gibt es nur auf zwei Wegen frei: `_attributes.delete`
    // oder das `dispose`-Ereignis einer Geometrie — dieses nur für die Attribute des ERSTEN Render-Objekts, das sie zeichnete.
    // `InstancedMesh.dispose()` gibt nichts frei (r184 hört auf kein Objekt-Ereignis), die Basis-Attribute einer Foundry-
    // Gestalt, die eine Instanz-Fassade zeichnet, kennt r184 nur über die Fassade. Befund 05.10. (Radeon 890M, Mess-Wiese,
    // drei Schleifen à 1,2 km, Puffer-Linse `werkbank puffer`): 131 MB Geometrie-Puffer auf der GPU, davon 60,7 MB im Bild —
    // 55,6 MB hielt nur der Foundry-Cache (Gestalten ohne lebende Gruppe), 14,7 MB nur r184s Register (der alte Boden-Satz nach
    // dem Wachsen 11,4 MB, 1 530 Instanz-Matrizen gefallener Nah-Wiesen-Kacheln und Gruppen). Das Attribut selbst bleibt
    // (die CPU-Kopie im Cache); zeichnet es wieder ein Objekt, lädt r184 es neu hoch (die Version steigt). Verschränkte fallen nie
    // einzeln (r184 zerstört den geteilten Puffer und vergisst ihn nicht — das nächste Zeichnen läse einen toten Puffer).
    _gpuAbschied(attr) {
        const rend = this.state.renderer;
        if (!attr || attr.isInterleavedBufferAttribute || !rend || !rend._attributes || !rend.info) return false;
        if (!rend.info.memoryMap.has(attr)) return false;
        rend._attributes.delete(attr);
        // ein Puffer der GPU (`_gpuEigen`) hat keine CPU-Kopie, die ihn neu hochlüde: er fällt ganz, sein Eigner legt ihn neu
        if (attr.__gpuEigen === true) {
            attr.__gpuEigen = "gefallen";
            return true;
        }
        // Die Version steigt: zeichnet ein altes Render-Objekt das Attribut wieder, sieht der Beobachter (r184 equals,
        // die Observer-Diät) die Änderung und lädt es hoch — ohne sie fände sein Draw keinen Puffer. Der Sprung zählt mit
        // (`__abschiede`): wer den INHALT an der Version misst (das Lager der Arena), zieht ihn ab.
        attr.needsUpdate = true;
        attr.__abschiede = (attr.__abschiede | 0) + 1;
        return true;
    }
    // DER PUFFER GEHÖRT DER GPU (heap-register 2, „der Speicher folgt dem Blick“): was nur die GPU schreibt und liest — der
    // Sicht-Index, den der Compute dicht füllt (`_sichtZugPuffer`), die Liste der Wahl je Kamera (`_wahlVor`) —, lädt r184 EINMAL
    // hoch (`_attributes.update`, mappedAtCreation), danach fällt die CPU-Kopie: an ihrer Stelle ein leeres Array desselben Typs
    // (r184 liest nach dem Hochladen nur den Typ — das Index-Format je Zug `instanceof Uint16Array`, die Vertex-Form —, die
    // Zahl steht in `count`, die Bindegruppe nimmt den GPU-Puffer, `getArrayBufferAsync` liest die GPU). Nie steigt seine
    // Version (ein Nachschreiben schriebe nichts); fällt er dort (`_gpuAbschied`), trägt er „gefallen“ und sein Eigner legt ihn
    // neu (`_gpuEigenSteht`). Bis hier hielt jeder dieser Puffer seine Nullen ein zweites Mal im Heap: Radeon, Wegenetz-Fahrt am
    // Richter-Preis `_sichtTiefeZ.auftraege[]` 13,5 MB, die nie ein Leser las. `typ`: r184 AttributeType (2 Index, 3 Speicher).
    static _gpuEigen(rend, attr, typ) {
        rend._attributes.update(attr, typ);
        attr.array = new attr.array.constructor(0);
        attr.__gpuEigen = true;
        return attr;
    }
    // steht der Puffer der GPU noch? (ein gefallener lädt nie neu hoch: sein Eigner legt ihn neu)
    static _gpuEigenSteht(attr) {
        return !!attr && attr.__gpuEigen === true;
    }
    // DER ABSCHIED EINES VERSCHRÄNKTEN PUFFERS (die Jahres-Ecken, `_jahrEcken`): er fällt nur GANZ — jede seiner Sichten im
    // Register (`sichten`, der Kehraus gibt sie, wenn keine zeichnet) verlässt r184s Register, der geteilte GPU-Puffer fällt
    // dabei, und das Backend vergisst ihn: r184 `destroyAttribute` zerstört den Puffer und hält seinen toten Eintrag — das
    // nächste Hochladen fände ihn und zeichnete einen toten Puffer. Die Version steigt (die Observer-Diät lädt neu).
    _gpuAbschiedVerschraenkt(daten, sichten) {
        const rend = this.state.renderer;
        if (!daten || !rend || !rend._attributes || !rend.backend || !rend.info) return 0;
        let n = 0;
        for (const a of sichten) {
            if (!rend.info.memoryMap.has(a)) continue;
            rend._attributes.delete(a);
            n++;
        }
        rend.backend.delete(daten);
        daten.needsUpdate = true;
        daten.__abschiede = (daten.__abschiede | 0) + 1;
        return n;
    }
    // DER ABSCHIED EINER INSTANZ-SENKE — das Gegenstück zu `_instanzMesh`: ihre EIGENEN Instanz-Puffer (die Matrizen als
    // Speicher-Puffer, die Farben) verlassen die GPU. Der Speicher-Puffer fällt NUR hier: seine Bindegruppe hält ihn, und
    // r184 baut sie nur bei einem neuen Attribut-OBJEKT neu (`Bindings._update`), nie bei einem neu hochgeladenen Puffer —
    // eine Senke, die weiterlebt, darf ihn nie verlieren. Der Aufrufer hat sie aus Graph und Bündel genommen; Geometrie und
    // Stoff gehören ihm (geteilt).
    _instanzAbschied(mesh) {
        if (!mesh) return;
        this._gpuAbschied(mesh.instanceMatrix);
        this._gpuAbschied(mesh.instanceColor);
        // Die Render-Objekte der Senke (`_renderObjektRegister`) lösen sich: von Stoff und Geometrie (ihr dispose-Ereignis
        // hielt sie), ihr Knoten-Zustand aus r184s `nodeBuilderCache` (je Instanz-Senke unter ihrer uuid gecacht — er hält
        // über den InstancedMeshNode die Senke selbst; nach drei Wander-Schleifen 3 713 Zustände für 226 lebende Senken),
        // ihre eigenen Bindegruppen aus der Layout-Zählung. Dann nimmt der Collector sie samt Uniform-Puffern. Die Pipeline
        // bleibt im Cache, wie bisher (r184s eigenes `dispose` gäbe mit dem letzten Render-Objekt einer Familie auch sie frei —
        // die nächste Senke derselben Familie kompilierte neu); geteilte Gruppen gehören allen.
        AnazhRealm._renderObjekteLoesen(mesh);
        // gezeichnet hat ihr Zeichner (1410-1): seine Render-Objekte lösen sich ebenso
        if (mesh.__zeichner) AnazhRealm._renderObjekteLoesen(mesh.__zeichner);
        // und seine Fassade geht mit ihm (sie hält nur die geteilte Marke; ohne `dispose` zählte sie im Info für immer)
        if (mesh.__zeichner) mesh.__zeichner.__fassade.dispose();
        if (mesh.__arena) mesh.__arena.lassen(mesh, false);
        if (AnazhRealm.__arenaKommt) AnazhRealm.__arenaKommt.delete(mesh);
        mesh.dispose();
    }
    // DIE SENKEN EINES DINGS — der EINE Ruf, mit dem jedes Buch und jedes Studio Kleinteile zeigt (einheit 10; bis hier wohnte er
    // als `_bestandSenken` im Buch der Bewohner und nahm nur Baupläne): die Vorlage — ein Bauplan oder ein fertiges Object3D aus
    // Netzen, das danach der Gruppe gehört — wird je Stoff EINE Instanz-Senke über alle Plätze (`_instanzMesh`), und die Arena des
    // Stoffs zieht sie mit jeder Senke desselben Stoffs aus EINEM Render-Objekt je Pass, gleich wie viele Dinge im Bild stehen. Ein
    // Platz ist [x, y, z] (gedreht um `dreh`), [x, y, z, θ] (seine eigene Drehung um die Hoch-Achse) oder eine Matrix4; gezeigt
    // sind die ersten n (`_instanzZahl`: alle, bis der Rufer zählt). DER BAUPLAN BAUT EINMAL (`_senkenVorlage`): alle Gruppen
    // eines Bauplans teilen seine Netze — die Arena legt die Gestalt EINMAL in ihr Lager, eine neue Gruppe bringt nur Plätze (bis
    // hier klonte jeder Ruf die Geometrie: 9 Kisten-Stände = 9 Gestalten derselben Kiste im Lager, jedes neue Gedeck eine Kopie in
    // den Vertex-Puffer). Die Gruppe geht mit `_senkenWeg`, die letzte eines Bauplans nimmt seine Netze mit. Band: r183
    // WebGPURenderer 9,7 ms Haupt-Faden für 4 000 Meshes, ≈ 2,4 µs je Render-Objekt (three.js-Forum 2025, „2× slower CPU on
    // many-mesh scenes“); ein instanzierter Zug identischer Netze ist EIN Objekt.
    _senken(quelle, plaetze, dreh, name) {
        const bauplan = !(quelle && quelle.isObject3D === true);
        const V = bauplan ? this._senkenVorlage(quelle, name) : this._senkenTeile(quelle, name);
        if (!V) return null;
        const G = new THREE.Group();
        G.name = name + "n";
        if (bauplan) G.userData.senkenVorlage = V; // die letzte Gruppe des Bauplans nimmt seine Netze mit (`_senkenWeg`)
        const [M, p, e, q, Y] = [
            new THREE.Matrix4(),
            new THREE.Vector3(),
            new THREE.Vector3(1, 1, 1),
            new THREE.Quaternion(),
            new THREE.Vector3(0, 1, 0),
        ];
        for (const c of V.teile) {
            const s = AnazhRealm._instanzMesh(c.geometry, c.material, plaetze.length);
            s.name = name;
            [s.castShadow, s.receiveShadow, s.renderOrder] = [c.castShadow, c.receiveShadow, c.renderOrder];
            s.layers.mask = c.layers.mask;
            Object.assign(s.userData, c.userData); // (der Stoff; `_disposeSoulGroup` liest die geteilte Geometrie an der Senke)
            if (bauplan) s.userData.sharedGeom = true; // die Netze gehören der Vorlage des Bauplans
            plaetze.forEach((P, j) => {
                if (P.isMatrix4 === true) M.copy(P);
                else M.compose(p.set(P[0], P[1], P[2]), q.setFromAxisAngle(Y, P.length > 3 ? P[3] : dreh), e);
                M.multiply(c.matrixWorld).toArray(s.instanceMatrix.array, 16 * j);
            });
            s.instanceMatrix.needsUpdate = true;
            AnazhRealm._instanzZahl(s, plaetze.length);
            G.add(s);
        }
        if (!bauplan && V.vorlage.userData.archMergeQuelle)
            G.userData.archMergeQuelle = V.vorlage.userData.archMergeQuelle;
        return G;
    }
    // die Netze einer Vorlage (jedes ein Teil seiner Senke, in der Lage, die es in der Vorlage trägt) — null: sie trägt ein
    // fremdes Teil (Licht, Linie, Punkte, eine Senke, ein Netz mit Knochen oder mehreren Stoffen), laut beim Namen
    _senkenTeile(vorlage, name) {
        const teile = [];
        let fremd = 0;
        if (vorlage) {
            vorlage.updateMatrixWorld(true);
            vorlage.traverse((c) => {
                if (c.isMesh && !c.isInstancedMesh && !c.isSkinnedMesh && !Array.isArray(c.material)) teile.push(c);
                else if (c.isLight || c.isPoints || c.isLine || c.isSprite || c.isInstancedMesh || c.isMesh) fremd++;
            });
        }
        if (teile.length && !fremd) return { vorlage, teile, nutzer: 0 };
        this._bruchMelden(
            `DIE SENKEN EINES DINGS: die Vorlage „${(vorlage && vorlage.name) || name}“ trägt ${teile.length} Netze und ${fremd} fremde Teile — keine Senke`
        );
        if (vorlage) this._disposeSoulGroup(vorlage);
        return null;
    }
    // die Vorlage eines Bauplans, gebaut beim ersten Ruf (`_buildArchMeshMerged`: ab sechs Teilen je Stoff verschmolzen, darunter
    // je Teil ein Netz) und gehalten, solange eine Gruppe aus ihm steht
    _senkenVorlage(bp, name) {
        const C = this._senkenVorlagen || (this._senkenVorlagen = new Map());
        let V = C.get(bp);
        if (!V) {
            V = this._senkenTeile(this._buildArchMeshMerged(bp), (bp && bp.name) || name);
            if (!V) return null;
            V.bp = bp;
            C.set(bp, V);
        }
        V.nutzer++;
        return V;
    }
    // der Abschied einer Gruppe aus `_senken`: aus der Szene, die Instanz-Puffer jeder Senke, dann ihre Geometrie — die eines
    // Bauplans mit seiner letzten Gruppe
    _senkenWeg(G) {
        if (G.parent) G.parent.remove(G);
        for (const s of G.children) if (s.isInstancedMesh) this._instanzAbschied(s);
        this._disposeSoulGroup(G);
        const V = G.userData.senkenVorlage;
        if (!V) return;
        G.userData.senkenVorlage = null;
        if (--V.nutzer > 0) return;
        if (this._senkenVorlagen && this._senkenVorlagen.get(V.bp) === V) this._senkenVorlagen.delete(V.bp);
        this._disposeSoulGroup(V.vorlage);
    }
    // DIE LÖSUNG DER RENDER-OBJEKTE eines Objekts, das den Graphen für immer verlässt (`_instanzAbschied`, `_disposeSoulGroup`)
    // — in JEDEM Renderer, der es zeichnete (das Register ist eine Hülle der Klasse; `ro.renderer`). r184 hängt jedes Render-
    // Objekt an das dispose-Ereignis seines STOFFS (vendor/three.webgpu.min.js `this.material.addEventListener("dispose",
    // this.onMaterialDispose)`) und löst es selbst nur, wenn der Stoff fällt — ein geteilter Stoff fällt nie. Befund
    // (Frost-Nachbesserung 4, Radeon): jeder Regler-Wert der Werkstatt hängte 8 Hörer an die 8 geteilten Foundry-Stoffe,
    // +3,2–4,7 MB JS je Wert. Die Lösung nimmt die Hörer ab (Stoff und Geometrie) und die eigenen Bindegruppen; die Pipeline
    // bleibt im Cache, geteilte Gruppen gehören allen.
    // DER KNOTEN-BAU gehört seinem SCHLÜSSEL, nicht dem Objekt (Frost-Nachbesserung 5): r184 cacht ihn je
    // `initialCacheKey` (6:378979) und wirft ihn aus dem Cache, wenn sein letzter Nutzer geht (`Nodes.delete`, 6:380856).
    // Ein Leib aus geteilten Stoffen teilt den Schlüssel mit der Seele, die nach ihm kommt — die Lösung des Wolfs warf
    // den Knoten-Bau, den der Mensch eben noch hatte, und jede Rückkehr kompilierte neu (Radeon, 10 Seelenwechsel bei
    // offenem Tab: Welt +178 Pipelines / +175 Shader-Module, Ich-Bühne +18, Hof +53). Er fällt nur, wo der Schlüssel das
    // Objekt selbst trägt — r184 schreibt die uuid hinein bei Instanz-Senke, count > 1 oder Morph (6:209550): dort hält der
    // Zustand das Objekt und kann keinem anderen dienen.
    static _renderObjekteLoesen(obj) {
        const ros = obj && obj.__renderObjekte;
        if (!ros) return;
        obj.__renderObjekte = null;
        for (const ro of ros) AnazhRealm._renderObjektLoesen(ro);
    }
    // DER ZEICHNER, DER IN DIE ARENA GEHT (w28-pop-treue): tritt eine Senke in die Arena (`nehmen`), verlässt ihr Zeichner den
    // Graphen — seine Render-Objekte haben keinen Leser mehr. Bis hier hielt er jedes, das er vor dem Eintritt zeichnete, samt
    // Bindegruppen, Uniform-Puffern und dem Schlüssel seines Baus, den kein Zug mehr frischte (Mess-Wiese: 3 von 91 Senken der
    // Arena mit 4 Render-Objekten, 3 mit dem Stoff-Schlüssel von vor dem Eintritt; die Radeon nannte einen davon in
    // gate:kamera-treue „SCHLÜSSEL: instanz-zeichner ×1"). Sie verlassen die Kette ihres Renderers und werden gelöst wie beim
    // Abschied (`_renderObjektLoesen`; die Pipeline und der Knoten-Bau bleiben im Cache ihres Schlüssels) — nach dem Submit
    // des Frames (ein offener Pass trägt sie noch); kehrt der Zeichner vorher zurück (`lassen`), behält er sie.
    static _zeichnerVerlassen(m) {
        const z = m.__zeichner;
        const welt = globalThis.anazhRealm;
        if (!z || !welt || !(z.__renderObjekte && z.__renderObjekte.length)) return;
        welt._queueDispose({
            dispose: () => {
                const ros = z.__renderObjekte;
                if (z.parent === m || !(ros && ros.length)) return;
                z.__renderObjekte = null;
                for (const ro of ros) {
                    const ketten = (ro.renderer && ro.renderer._objects && ro.renderer._objects.chainMaps) || {};
                    const kette = ro.getChainArray();
                    for (const k in ketten) if (ketten[k].get(kette) === ro) ketten[k].delete(kette);
                    AnazhRealm._renderObjektLoesen(ro);
                }
            },
        });
    }
    // DIE RENDER-OBJEKTE FOLGEN DER GEOMETRIE ihres Objekts, sobald es seine Puffer tauscht (der Satz wächst oder schrumpft,
    // `_chunkSatzGeometrie`; die Arena zieht ins neue Lager, `_geoNeu`). r184 hält in jedem Render-Objekt die Geometrie und die
    // Attribut-Liste seines letzten Zeichnens und folgt erst, wenn sein Pass wieder zeichnet (`needsGeometryUpdate` →
    // `setGeometry`) — ein Pass, der das Objekt nicht mehr zeichnet (eine Kaskade ohne Abschnitt), hielt die getauschten Arrays
    // für immer. Befund w28-halter-register (Radeon, Genesis Runde b): main 22 Render-Objekte der Szene mit fremder Geometrie
    // (12,1 MB) und 5 eines Satzes mit alten Attributen (0,60 MB). Dasselbe wie r184s `setGeometry`, dazu die Vertex-Puffer
    // (`getVertexBuffers` baut nur bei null neu).
    static _renderObjekteFolgen(obj) {
        for (const ro of (obj && obj.__renderObjekte) || []) {
            ro.setGeometry(obj.geometry);
            ro.vertexBuffers = null;
        }
    }
    // DIE LÖSUNG EINES RENDER-OBJEKTS — der Rumpf von `_renderObjekteLoesen` und die Naht N1 des Gesetzes „der Speicher folgt dem
    // Blick“ (Preis des Orts, Schnitt 2): fällt die Geometrie, die das Objekt noch trägt, hat das Render-Objekt keinen Leser mehr
    // (`_renderObjektRegister`, der Geometrie-Hörer). Ohne sie hielt der geteilte Stoff jedes Render-Objekt jeder entsorgten Geometrie
    // samt `vertexBuffers` und Index-Spiegel (Befund Heap, Radeon 14.11.: Kamm-Krone 8 → 40 Render-Objekte, 8,56 → 54,11 MB auf dem
    // Weg Wiese → West → Wiese). Nie `ro.dispose()`: die Pipeline bleibt im Cache ihres Schlüssels (Frost-Nachbesserung 5).
    static _renderObjektLoesen(ro) {
        const rend = ro.renderer;
        const o = ro.object;
        if (ro.material) ro.material.removeEventListener("dispose", ro.onMaterialDispose);
        if (ro.geometry) ro.geometry.removeEventListener("dispose", ro.onGeometryDispose);
        // Auch ein BatchedMesh trägt Objekteigenes im Schlüssel (die uuid seiner Matrizen- und Farb-Textur, 6:209537) —
        // kommt je eins in den Stamm (heute 0), gehört `o.isBatchedMesh === true` in diese Bedingung.
        const eigenerSchluessel =
            !!o && (o.isInstancedMesh === true || o.count > 1 || Array.isArray(o.morphTargetInfluences));
        if (eigenerSchluessel && rend && rend._nodes) rend._nodes.delete(ro);
        if (rend && rend._bindings && ro._bindings)
            for (const bg of ro._bindings) {
                const b0 = bg.bindings && bg.bindings[0];
                if (b0 && b0.groupNode && b0.groupNode.shared === true) continue;
                rend.backend.deleteBindGroupData(bg);
                rend._bindings.delete(bg);
                // r184 merkt jede Bindegruppe an jeder Textur, die sie liest (`bindGroups`, für den Neubau bei
                // einem Textur-Wechsel) und vergisst sie nie: eine geteilte Textur (Karten-Atlas, Schatten-Karte)
                // hielt so die Bindegruppe — und mit ihr die Uniform-Puffer — jeder je gezeichneten Senke.
                for (const b of bg.bindings || [])
                    if (b.isSampledTexture && b.texture && rend._textures.has(b.texture)) {
                        const td = rend._textures.get(b.texture);
                        if (td.bindGroups) td.bindGroups.delete(bg);
                    }
                AnazhRealm._samplerLoesen(bg);
            }
    }
    // DIE SAMPLER-HÖRER FALLEN MIT IHRER BINDEGRUPPE (w4-leck-knoten): r184 klont je Render-Objekt jede Sampler-Bindung (Textur
    // und Sampler), und der Klon hängt einen dispose-Hörer an seine Textur (vendor `nR.clone`: `e.texture = this.texture` →
    // `addEventListener("dispose", e._onTextureDispose)`), den nur ein Wechsel der Textur abnimmt — weder `deleteForRender`
    // noch der Collector. Eine geteilte Textur (Umgebung, Karten-Atlas, Spiegel) hielt so jede Bindung jedes je gezeichneten
    // Render-Objekts (headless 6a571e3b nach zwei Reisen: 9 569 Hörer an 18 Texturen, je Reise +6 459 Textur- und +6 439
    // Sampler-Bindungen). Abgenommen wird GENAU der Hörer — die Bindung behält Textur, Version und Generation: `texture = null`
    // (w4-leck-knoten) schrieb in den Zustand der Bindung selbst, und der wird nach dem Lösen noch gelesen (z161, CI-swiftshader,
    // gate:kamera-leib beim Aus- und Einsteigen in drei von drei Läufen: „Destroyed texture [1280x720 RGBA8Unorm] used in a
    // submit“ im Leinwand-Pass `renderContext_3`; ohne das Lösen und mit dem Hörer allein grün, Proben diag-leinwand2/3). Geteilte Gruppen
    // gehören allen. Die Rufer: das Lösen eines Objekts (`_renderObjekteLoesen`) und das Register, wenn r184 ein Render-Objekt
    // selbst löst (`_renderObjektRegister`).
    static _samplerLoesen(bg) {
        const b0 = bg && bg.bindings && bg.bindings[0];
        if (!b0 || (b0.groupNode && b0.groupNode.shared === true)) return;
        for (const b of bg.bindings)
            if (b.isSampler && b.texture) b.texture.removeEventListener("dispose", b._onTextureDispose);
    }
    // DAS RENDER-OBJEKT-REGISTER: r184 baut je (Objekt × Stoff × Pass-Kontext) ein Render-Objekt mit eigenen Uniform-Puffern
    // (`bindingBuffer…_object` · `_render`) und hängt es an das `dispose`-Ereignis seines STOFFS und seiner GEOMETRIE — ein
    // geteilter Stoff hielt so jedes Render-Objekt jeder je gezeichneten Senke für immer, der Collector nahm keins (Mess-Wiese
    // nach drei Wander-Schleifen: 7 481 Uniform-Puffer, 2,6 MB, keiner vom GC frei). Das Register merkt je Objekt seine
    // Render-Objekte: der Abschied einer Senke (`_instanzAbschied`) löst sie, der Kehraus liest aus ihnen, was das Objekt
    // WIRKLICH zeichnet — auch Attribute, die kein `geometry.attributes` trägt (r184s InstanceNode zeichnet die Instanz-
    // Farbe aus einem EIGENEN Attribut über `instanceColor.array`).
    // Das Register sitzt an der KLASSE der Render-Objekt-Verwaltung (Frost-Nachbesserung 4): jeder Renderer der Seite meldet
    // seine Render-Objekte am Objekt an — die Bühnen (Werkstatt, Ich-, Hof-, Feed-Bühne; seit 30.10. über den Welt-Renderer,
    // `_buehneRenderer`) zeichnen Gestalten aus Welt-Vorlagen mit geteilten Stoffen, ihre Render-Objekte hingen sonst für
    // immer an diesen Stoffen.
    _renderObjektRegister(renderer) {
        const inst = renderer && renderer._objects;
        const objs = inst && Object.getPrototypeOf(inst);
        if (!objs || objs.__anazhRegister || typeof objs.createRenderObject !== "function") return;
        objs.__anazhRegister = true;
        const roh = objs.createRenderObject;
        objs.createRenderObject = function (...a) {
            const ro = roh.apply(this, a);
            const o = ro && ro.object;
            if (!o) return ro;
            // DER HÖRER ZIEHT MIT (bausatz-absage): r184 hängt `onGeometryDispose` an die ERSTE Geometrie des Render-Objekts, und
            // `setGeometry` lässt ihn dort — tauscht ein Satz die Geometrie am selben Mesh (`_chunkSatzGeometrie`), löscht das
            // Entsorgen der alten die Attribute des LEBENDEN Render-Objekts: es zeichnet aus `vertexBuffers` weiter, aber die
            // Diät prüft es jeden Takt voll (Genesis Third: 4 bauSatz + bodenSatz), und die alte Geometrie hält es fest.
            const RO = Object.getPrototypeOf(ro);
            if (RO.__anazhHoerer !== true && typeof RO.setGeometry === "function") {
                RO.__anazhHoerer = true;
                const setze = RO.setGeometry;
                RO.setGeometry = function (g) {
                    if (this.geometry && this.geometry !== g) {
                        this.geometry.removeEventListener("dispose", this.onGeometryDispose);
                        g.addEventListener("dispose", this.onGeometryDispose);
                    }
                    return setze.call(this, g);
                };
            }
            const liste = o.__renderObjekte || (o.__renderObjekte = []);
            liste.push(ro);
            // DAS RENDER-OBJEKT STIRBT MIT SEINER GEOMETRIE (Naht N1, „der Speicher folgt dem Blick“): fällt die Geometrie, die das
            // Objekt noch trägt, liest niemand mehr das Render-Objekt — es verlässt die Kette seines Renderers (ein neuer Blick baut
            // es neu; Knoten-Stand und Pipeline liegen im Cache ihres Schlüssels) und das Register, gelöst wie beim Abschied
            // (`_renderObjektLoesen`). Getauscht am lebenden Objekt (`setGeometry` zieht den Hörer nach) bleibt r184s Hörer allein.
            const geoRoh = ro.onGeometryDispose;
            ro.geometry.removeEventListener("dispose", geoRoh);
            ro.onGeometryDispose = (ev) => {
                geoRoh();
                if (!ev || ev.target !== o.geometry) return;
                const ketten = this.chainMaps || {};
                const kette = ro.getChainArray();
                for (const k in ketten) if (ketten[k].get(kette) === ro) ketten[k].delete(kette);
                const l = o.__renderObjekte;
                const i = l ? l.indexOf(ro) : -1;
                if (i >= 0) l.splice(i, 1);
                AnazhRealm._renderObjektLoesen(ro);
            };
            ro.geometry.addEventListener("dispose", ro.onGeometryDispose);
            // r184 löst ein Render-Objekt selbst (ein neuer Schlüssel, ein entsorgter Stoff): es verlässt das Register.
            const roDispose = ro.onDispose;
            ro.onDispose = () => {
                const l = o.__renderObjekte;
                const i = l ? l.indexOf(ro) : -1;
                if (i >= 0) l.splice(i, 1);
                roDispose();
                for (const bg of ro._bindings || []) AnazhRealm._samplerLoesen(bg);
            };
            return ro;
        };
        // DER GEOMETRIE-HALTER FÄLLT: r184 hängt an jede gezeichnete Geometrie EINEN dispose-Hörer, der das ERSTE Render-
        // Objekt einfängt (`initGeometry`, gehalten in der Map `_geometryDisposeListeners`) — eine Fassade, die nie entsorgt
        // wird, hielt so ihre erste Senke samt Render-Objekt, Knoten-Zustand und Uniform-Puffern für immer (Heap-Halter-
        // Suche 06.10.: zehn abgeschiedene Gruppen, alle zehn über diesen Hörer am Leben). Und sein Entsorgen löschte die
        // Attribute DIESES Render-Objekts — auch Basis-Attribute, die eine Fassade mit lebenden Gruppen teilt. Die Residenz
        // trägt der Kehraus (`_gpuKehraus`: was kein Objekt des Graphen zeichnet, verlässt die GPU); der Hörer fällt, nur
        // die Geometrie-Zählung des Infos bleibt ehrlich.
        const geos = renderer._geometries;
        if (geos && typeof geos.initGeometry === "function" && geos._geometryDisposeListeners) {
            const init = geos.initGeometry;
            geos.initGeometry = function (ro) {
                init.call(this, ro);
                const g = ro.geometry;
                const hoerer = this._geometryDisposeListeners.get(g);
                if (!hoerer) return;
                g.removeEventListener("dispose", hoerer);
                this._geometryDisposeListeners.delete(g);
                const info = this.info;
                const zaehlung = () => {
                    info.memory.geometries--;
                    g.removeEventListener("dispose", zaehlung);
                };
                g.addEventListener("dispose", zaehlung);
            };
        }
    }
    // DER SCHMALE INDEX (W7): r184 weitet beim Anlegen JEDES nicht-normierte 8-/16-bit-Attribut auf 32 bit (die Vertex-
    // Formate ohne x1/x3-Form) — auch den Index, den der Draw selbst als uint16 binden könnte (`setIndexBuffer` wählt das
    // Format nach dem Array-Typ): jeder 16-bit-Index lag doppelt auf der GPU, und die Foundry lieferte ihn ohnehin als
    // Uint32. Befund (echte GPU, Mess-Wiese, Puffer-Linse): 113 von 114 Index-Puffern hätten 16 bit gereicht, 2,8 MB zu viel
    // — der Spieler allein 0,9 MB. Der EINE Weg jedes Index auf die GPU (`createIndexAttribute`) legt einen Uint16-Index
    // ungeweitet an: das Weiten fragt `normalized` (für einen Index bedeutungslos), die Hülle setzt es nur für das Anlegen.
    // Wer den Index schmal hält, schreibt ihn auch nach: jedes Nachschreiben eines Arrays unter 4 B je Element (der
    // Uint16-Index, unorm16/unorm8 — ganz oder je Bereich) geht durch die EINE Wort-Schrift `_schreibWorte`, die auch
    // die Arena ruft (gate:vendor-anker pinnt beide Vendor-Stellen, gate:weltbild-frost P2 jeden writeBuffer).
    //
    // DAS BACKEND-GESETZ (Frost 07.10.): die Hüllen des WebGPU-Backends sitzen an der KLASSE, nie an einer Instanz. Bis
    // 30.10. trug die Seite fünf WebGPU-Renderer (Welt · Werkstatt · Ich-, Hof-, Feed-Bühne; seither zeichnen die Bühnen
    // über den Welt-Renderer, `_buehneRenderer`), und sie TEILTEN Geometrie (die Mensch-Vorlage `sharedGeom`, die
    // Studio-Gestalten). r184 schreibt beim Anlegen die geweitete Form in das GETEILTE Attribut
    // zurück (`createAttribute`: `array = new Uint32Array(array)`), und der Draw bindet das Index-Format nach dem Array-Typ.
    // Befund (echte GPU, Radeon 890M, main V18.534): die Hülle lag nur an der Welt-Instanz; Tab öffnete die Ich-Bühne, ihr
    // Backend weitete die Mensch-Indizes, die Welt band acht Mensch-Meshes als uint32 auf 16-bit-Puffern („Index range …
    // does not fit", 1 760 Meldungen in Sekunden), jeder Render-Kontext der Welt wurde verworfen — das Bild stand, die Uhr
    // lief. Gerufen direkt nach dem Bau des Welt-Renderers (vor jedem init, vor jedem Attribut): jedes Backend der Seite
    // erbt (1) den schmalen Index am Anlegen und das Index-Maximum, gebucht am ersten Draw ganz, danach je Nachschreiben
    // nur die geschriebenen Bereiche — die Sätze schreiben je Pass), (2) die Index-Wache am Draw (ein
    // Vergleich), (3) die GPU-Wache an seinem Device und an der Konsolen-Funktion von three.
    _backendGesetz(renderer) {
        const be = renderer && renderer.backend;
        if (!be || be.isWebGPUBackend !== true) return;
        const P = Object.getPrototypeOf(be);
        if (!P || P.__anazhGesetz === true) return;
        P.__anazhGesetz = true;
        const realm = this;
        const anlegen = P.createIndexAttribute;
        P.createIndexAttribute = function (attr) {
            const schmal = !!attr && attr.array instanceof Uint16Array && attr.normalized === false;
            if (schmal) attr.normalized = true;
            let aus;
            try {
                aus = anlegen.call(this, attr);
            } finally {
                if (schmal) attr.normalized = false;
            }
            return aus;
        };
        const nachschreiben = P.updateAttribute;
        P.updateAttribute = function (attr) {
            const d = this.get(attr);
            if (d.__indexMax !== undefined) AnazhRealm._indexMaxBuchen(d, attr.array, attr.updateRanges);
            const ba = attr.isInterleavedBufferAttribute ? attr.data : attr;
            if (ba.array.BYTES_PER_ELEMENT >= 4 || this.get(ba)._force3to4BytesAlignment === true)
                return nachschreiben.call(this, attr);
            const [q, buf, a] = [this.device.queue, this.get(ba).buffer, ba.array],
                b = a.BYTES_PER_ELEMENT;
            if (!ba.updateRanges.length) AnazhRealm._schreibWorte(q, buf, a, 0, a.byteLength);
            for (const r of ba.updateRanges) AnazhRealm._schreibWorte(q, buf, a, r.start * b, (r.start + r.count) * b);
            ba.clearUpdateRanges();
        };
        const zeichnen = P.draw;
        P.draw = function (ro, info) {
            const idx = ro.getIndex();
            if (idx !== null) realm._indexWacheDraw(this, ro, idx);
            return zeichnen.call(this, ro, info);
        };
        const init = P.init;
        P.init = async function (r) {
            const aus = await init.call(this, r);
            realm._gpuWacheAn(this.device, (r && r.domElement && r.domElement.id) || "welt");
            return aus;
        };
        this._gpuWacheKonsole();
    }
    // DIE INDEX-WACHE (Frost 07.10.) — am Draw jedes Backends, je gezeichneter Geometrie: das Format, das der Draw bindet
    // (der Array-Typ), passt in den Puffer, der auf der GPU liegt, und kein gezeichneter Index greift über die Vertex-Zahl.
    // Ein Bruch steht beim NAMEN im Log (Objekt-Pfad · Geometrie · Zahlen · Backend), einmal je Geometrie und Art, gezählt
    // in `_indexWache` — vor der Device-Meldung, die nur „Index range … does not fit" kennt. Kosten: je Draw ein Vergleich
    // gegen das am ersten Draw/Nachschreiben gebuchte Maximum (`_indexMaxBuchen`); den gezeichneten Bereich liest sie nur im
    // Verdacht (Maximum ≥ Vertex-Zahl — ein Satz trägt Luft hinter seinem Hochwasser), einmal je Version und Bereich.
    // DIE BUCHUNG AM DRAW (z637, Frost-Wand T1): jeder Index, den ein Draw bindet, geht HIER durch — gebucht wird er beim ersten
    // (die Puffer-Größe einmal gelesen: GPUBuffer.size ist ein Binding-Aufruf, je Draw kostete er ~0,3 µs; das Maximum über das
    // ganze Array, danach je Nachschreiben seine Bereiche). Bis hier buchte das Anlegen (`createIndexAttribute`), und die Wache
    // ließ jeden Index ohne Buchung still durch (`!(bytes > 0)`) — einen, der als Storage vor seinem ersten Draw auf die GPU
    // kam, hätte sie nie gesehen. Jetzt hat sie keinen Zweig, der einen Index durchwinkt.
    _indexWacheDraw(be, ro, idx) {
        const d = be.get(idx);
        const arr = idx.array;
        if (d.__indexBytes === undefined) {
            d.__indexBytes = d.buffer.size;
            AnazhRealm._indexMaxBuchen(d, arr, null);
        }
        const bytes = d.__indexBytes;
        let art = null,
            detail = null;
        if (arr.byteLength > bytes) {
            art = "format";
            detail = `${idx.count} × ${arr.constructor.name} = ${arr.byteLength} B gebunden, der Puffer trägt ${bytes} B`;
        } else {
            const pos = ro.geometry.attributes.position;
            if (!pos || !(d.__indexMax >= pos.count)) return;
            const p = ro.getDrawParameters();
            if (p === null) return;
            const schluessel = idx.version + ":" + p.firstVertex + ":" + p.vertexCount + ":" + pos.count;
            if (!d.__wacheBereich || d.__wacheBereich.schluessel !== schluessel) {
                let m = 0;
                const bis = Math.min(arr.length, p.firstVertex + p.vertexCount);
                for (let i = p.firstVertex; i < bis; i++) if (arr[i] > m && arr[i] !== 4294967295) m = arr[i];
                d.__wacheBereich = { schluessel, max: m };
            }
            if (d.__wacheBereich.max < pos.count) return;
            art = "bereich";
            detail = `Index ${d.__wacheBereich.max} ≥ ${pos.count} Vertices im gezeichneten Bereich`;
        }
        const W = this._indexWache || (this._indexWache = { n: 0, brueche: [] });
        W.n++;
        const geo = ro.geometry.id;
        if (W.brueche.length >= 24 || W.brueche.some((b) => b.geometrie === geo && b.art === art)) return;
        const teile = [];
        for (let o = ro.object; o && teile.length < 7; o = o.parent) teile.unshift(o.name || o.type);
        const objekt = teile.join("/");
        const backend = (be.renderer && be.renderer.domElement && be.renderer.domElement.id) || "welt";
        W.brueche.push({ art, objekt, geometrie: geo, detail, backend });
        this.log(`INDEX-WACHE (${art}, ${backend}): ${objekt} · Geometrie ${geo} — ${detail}`, "ERROR");
    }
    // DIE GPU-WACHE (Frost 07.10.) — kein WebGPU-Validierungsfehler bleibt still. Zwei Wege führen eine Validierung aus der
    // GPU: (1) `uncapturederror` je Device (jedes Backend der Seite, nach seinem init) und (2) r184s eigene Fehler-Bereiche um
    // den Bau einer Pipeline — sie umspannen genau den Ruf ihres Baus (`_erstAbsageWache` schließt den des asynchronen Baus im
    // Zug seines Rufs; bis leib-nah-ganz hielt r184 ihn über das await offen, jede fremde Validierung dazwischen markierte DIESE
    // Pipeline für immer als kaputt, ihr Stoff zeichnete nie wieder) und melden als THREE-Konsolenzeile. Beide melden an
    // `_gpuWacheMeldung`: beim Namen ins Log (die ersten 12 verschiedenen ganz, danach die Zahl bei jeder Zehner-Potenz),
    // gezählt in `_gpuWache`. Ein verworfener Befehlspuffer ist ein verlorenes Bild.
    _gpuWacheAn(device, name) {
        if (!device || device.__anazhWache === true || typeof device.addEventListener !== "function") return;
        device.__anazhWache = true;
        device.addEventListener("uncapturederror", (ev) =>
            this._gpuWacheMeldung(name, String((ev && ev.error && ev.error.message) || (ev && ev.error) || "?"))
        );
    }
    _gpuWacheKonsole() {
        if (typeof THREE === "undefined" || typeof THREE.setConsoleFunction !== "function") return;
        const vorher = typeof THREE.getConsoleFunction === "function" ? THREE.getConsoleFunction() : null;
        if (vorher && vorher.__anazhWache === true) return;
        const route = (art, msg, ...rest) => {
            if ((art === "error" || art === "warn") && AnazhRealm.GPU_VALIDIERUNG_RE.test(String(msg)))
                this._gpuWacheMeldung("three", String(msg).replace(/^THREE\./, ""));
            if (vorher) return vorher(art, msg, ...rest);
            const aus = console[art] || console.log;
            if (rest[0] && rest[0].isStackTrace) aus(rest[0].getError(msg));
            else aus(msg, ...rest);
        };
        route.__anazhWache = true;
        THREE.setConsoleFunction(route);
    }
    _gpuWacheMeldung(quelle, msg) {
        const W = this._gpuWache || (this._gpuWache = { n: 0, meldungen: [] });
        W.n++;
        const kopf = msg.split("\n")[0].slice(0, 200);
        // DER NERV (A160): bis hier stand die Validierung nur im Log — „Destroyed texture [luft-karte] used in a submit“ verwarf
        // 137 Submits in 2,5 s (:4496, Dorf und Boden weg), Strömung und `lande` blieben grün. Jede neue Art bricht beim Namen,
        // einmal je Art (Schwelle: 0 GPU-Fehler — W3C WebGPU 2024, `queue.submit`: ein ungültiger Befehlspuffer verwirft den ganzen Submit).
        const riss = AnazhRealm.gpuWacheRiss(W.arten || (W.arten = new Set()), kopf, quelle, W.n);
        if (riss && typeof this._bruchMelden === "function") this._bruchMelden(riss);
        // die jüngsten 12 Arten (A214): eine neue Art nach der zwölften verdrängt die älteste, sonst sähe die Abnahme seit dem Tausch nichts
        if (!W.meldungen.some((m) => m.kopf === kopf)) {
            W.meldungen.push({ quelle, kopf, n: W.n });
            if (W.meldungen.length > 12) W.meldungen.shift();
        }
        if (riss) this.log(`GPU-VALIDIERUNG (${quelle}, #${W.n}): ${msg.slice(0, 600)}`, "ERROR");
        else if (Number.isInteger(Math.log10(W.n)))
            this.log(`GPU-VALIDIERUNG: ${W.n} Meldungen (zuletzt ${quelle}: ${kopf})`, "ERROR");
    }
    // (rein, A160) der Riss der GPU-Wache: eine NEUE Art (erste Zeile der Meldung) → die Zeile für `_bruchMelden`, jede Art einmal
    // (höchstens 24 Arten), sonst null. `arten` ist das Gedächtnis der gemeldeten Arten.
    static gpuWacheRiss(arten, kopf, quelle, n) {
        if (arten.has(kopf) || arten.size >= 24) return null;
        arten.add(kopf);
        return `GPU-VALIDIERUNG (stoff-instanz _gpuWacheMeldung, ${quelle}, #${n}): ${kopf}`;
    }
    // Der Selbsttest (node): die Mutante „dieselbe Art zweimal“ bricht EINMAL, eine zweite Art bricht wieder, ohne Meldung still.
    static gpuWacheProbe() {
        const fehler = [];
        const arten = new Set();
        const a = 'Destroyed texture [Texture "luft-karte"] used in a submit.';
        if (!AnazhRealm.gpuWacheRiss(arten, a, "welt", 1)) fehler.push("die erste Art bricht nicht");
        if (AnazhRealm.gpuWacheRiss(arten, a, "welt", 2)) fehler.push("dieselbe Art zweimal bricht zweimal");
        if (!AnazhRealm.gpuWacheRiss(arten, "[Invalid BindGroup] is invalid.", "welt", 3))
            fehler.push("die zweite Art schweigt");
        if (arten.size !== 2) fehler.push(`Arten ${arten.size} statt 2`);
        return fehler;
    }
    // Die Handschrift einer Dawn-Validierung (Kontext-Zeile „ - While …", ein ungültiges Objekt, ein Bereich, der nicht passt).
    static get GPU_VALIDIERUNG_RE() {
        return /\n\s*-\s*While |\[Invalid [A-Za-z]+|does not fit in|GPUValidationError/;
    }
    // Die schmalen Formen eines Assets (W7, Kosten ins Asset): ein Index über ≤ 65 535 Vertices trägt 16 bit (das Backend-
    // Gesetz hält ihn so auf der GPU), ein Haut-Gewicht 16 bit normiert (unorm16x4 statt float32x4 — 2 statt 4 B je Komponente;
    // der Shader liest dasselbe vec4, die Abweichung ≤ 1/131 070 je Gewicht).
    // Das Index-Maximum am Weg auf die GPU (Frost 07.10., `_backendGesetz`): das Anlegen und ein Voll-Schreiben lesen das
    // ganze Array, ein Teil-Schreiben nur seine Bereiche (die obere Schranke wächst, wie die Daten auf der GPU wachsen) —
    // die Kosten folgen den geschriebenen Bytes, nie der Puffer-Größe. 0xFFFFFFFF ist der Neustart-Index, kein Vertex.
    static _indexMaxBuchen(d, arr, bereiche) {
        const teil = !!bereiche && bereiche.length > 0 && d.__indexMax !== undefined;
        const n = arr.length;
        let m = teil ? d.__indexMax : 0;
        if (teil)
            for (let k = 0; k < bereiche.length; k++) {
                const b = Math.min(n, bereiche[k].start + bereiche[k].count);
                for (let i = Math.max(0, bereiche[k].start); i < b; i++) {
                    const v = arr[i];
                    if (v > m && v !== 4294967295) m = v;
                }
            }
        else
            for (let i = 0; i < n; i++) {
                const v = arr[i];
                if (v > m && v !== 4294967295) m = v;
            }
        d.__indexMax = m;
    }
    // DIE WORT-SCHRIFT (K-ICH-BÜHNE-PUFFER): WebGPU schreibt nur in 4-Byte-Wörtern (Versatz und Länge), r184 reicht ein
    // schmales Array (der Uint16-Index des Gesetzes, unorm16/unorm8) beim Nachschreiben roh — ein Index ungerader Länge oder
    // ein Bereich ab ungeradem Element warf (CI voll 14, 1 von ~15 Läufen: Mensch 8097 × Uint16 = 16 194 B nach
    // `_gpuAbschied`). Darum ist dies der EINE Schreiber eines Array-Bereichs in die Queue — die Hülle (jedes Array unter
    // 4 B je Element, ganz oder je updateRange) und die Arena (`schreib`) rufen ihn: die Bytes [von, bis) des Arrays an
    // dieselbe Stelle des Puffers, Anfang ab-, Ende aufgerundet, das letzte halbe Wort als gepolsterte Kopie
    // (r184 polstert jeden Puffer beim Anlegen auf 4 B).
    static _schreibWorte(q, buf, a, von, bis) {
        const voll = a.byteLength & ~3;
        bis = Math.min(bis, a.byteLength);
        von &= ~3;
        const ganz = Math.min(voll, (bis + 3) & ~3);
        if (ganz > von) q.writeBuffer(buf, von, a.buffer, a.byteOffset + von, ganz - von);
        if (bis > voll) {
            const rest = new Uint8Array(4);
            rest.set(new Uint8Array(a.buffer, a.byteOffset + voll, a.byteLength - voll));
            q.writeBuffer(buf, voll, rest, 0, 4);
        }
    }
    static _indexSchmal(arr, nVertices) {
        return nVertices <= 65535 && !(arr instanceof Uint16Array) ? Uint16Array.from(arr) : arr;
    }
    // Die Haut-Gewichte als Uint16 (WebGPU-strikt): je Ecke Summe genau 65 535 (koerper `hautGewichtGanz` — eine Ecke ohne volle
    // Summe rückt um ihren Rest × ihren Abstand vom Ursprung der Welt)
    static _hautGewicht(arr, itemSize) {
        return new THREE.BufferAttribute(window.__koerperCore.hautGewichtGanz(arr, itemSize || 4), itemSize || 4, true);
    }
    // DIE INSTANZ-ZAHL — der EINE Schreiber von `count` jeder Instanz-Senke (Instanz-Gruppen · Fundament · Zaun ·
    // Nah-Wiese · Nah-Streu): jede Senke ist DICHT ([0, n) lebt, ein freier Slot existiert nicht), und eine leere ist
    // unsichtbar — sie betritt keinen Pass (kein Render-Objekt, kein Bundle-Platz, kein Schatten-Werfer).
    static _instanzZahl(mesh, n) {
        const vor = mesh.count | 0;
        mesh.count = n;
        mesh.visible = n > 0;
        if (vor > 0 !== n > 0) AnazhRealm._regtHalter(mesh); // die Werfer-Hülle ihres Bündels (das Register)
        // die Arena zählt ihre Glieder mit Instanzen: ohne eines betritt sie keinen Pass (kein leeres Render-Objekt)
        const a = mesh.__arena;
        if (a && vor !== n) a._geordnet = -1; // eine neue Zahl: der nächste Pass ordnet selbst (`_wahlVor`)
        if (a && vor > 0 !== n > 0) {
            a._lebend += n > 0 ? 1 : -1;
            a._sicht();
        }
        // der Zeichner zählt mit (1410-1): seine Fassade zeichnet so viele Instanzen, wie die Senke JETZT zählt — r184 liest die
        // Zahl zur Zeichen-Zeit, und der verschachtelte Schatten-Render stellt sie mitten im Hauptbild um und zurück, ohne neu
        // zu projizieren (die Zahl der Projektion war dann die der Kaskade: Instanzen fehlten oder standen doppelt im Bild)
        if (mesh.__zeichner) mesh.__zeichner.__fassade.instanceCount = n;
    }
    // DAS VERSCHMELZEN: die Foundry liefert Teile je Kind — Geröll 16 Steine EINES Materials, ein Fahrzeug ~700
    // Teile auf 40 Materialien. Jedes Teil war ein eigenes Leaf = eine eigene Instanz-Gruppe = ein Draw je Pass
    // und Region. Teile gleichen Materials und gleicher Attribut-Form liegen im selben Template-Raum (localMatrix
    // je Flat geteilt) → EINE Geometrie, ein Leaf. Tür-Flügel bleiben eigene Leaves (eigene Scharnier-Matrix; gleiche Gestalten
    // teilen ihre Geometrie als Instanz, `_foundryFluegelInstanz`), schwere
    // Teile (Baum-L0 — Konifere ~143k je Teil —, über phyto-core `BUDGET_GESETZ.verschmelzVerts` zusammen) auch —
    // die Kopie verdoppelte ihren Speicher für einen Draw. WAS verschmilzt, sagt das Budget-Gesetz: die Sippe des Teils
    // (phyto-core `budgetSippe`, am Mesh gestempelt) — dieselbe Regel, mit der es die Draws zählt (`budgetSippen`);
    // keine eigene Signatur im Wirt. Die Material-Identität steht dabei: zwei Materialien teilen nie eine Geometrie.
    // Die verschmolzene Geometrie gehört der Cache-Gruppe (`_eigen`): ihr Dispose und ihre Bytes laufen mit.
    _foundryFlatVerschmelzen(group, leaves) {
        const sippen = new Map();
        for (let i = 0; i < leaves.length; i++) {
            const lf = leaves[i];
            // die Art-Größen des Winds (`_windArtVon`) gehören zur Identität: zwei Arten teilen einen Stoff, nie eine Gestalt
            const wa = AnazhRealm._windArtGestalt(lf.geom);
            const k = lf.sippe ? lf.sippe + "|" + lf.mat.uuid + (wa ? "|" + wa.x + "/" + wa.y + "/" + wa.z : "") : null;
            if (!k) continue;
            if (!sippen.has(k)) sippen.set(k, []);
            sippen.get(k).push(i);
        }
        const weg = new Set();
        let bytes = 0;
        for (const idx of sippen.values()) {
            if (idx.length < 2) continue;
            let n = 0;
            for (const i of idx) n += leaves[i].geom.attributes.position.count;
            if (n > globalThis.__phytoCore.BUDGET_GESETZ.verschmelzVerts) continue;
            const geo = AnazhRealm._geoVerbinden(idx.map((i) => leaves[i].geom));
            if (!geo) continue;
            const erst = leaves[idx[0]];
            const wa0 = AnazhRealm._windArtGestalt(erst.geom);
            if (wa0) AnazhRealm._windGestalt().set(geo.attributes.position.array, wa0);
            leaves[idx[0]] = Object.assign({}, erst, { geom: geo, _eigen: true });
            for (let j = 1; j < idx.length; j++) weg.add(idx[j]);
            // ein verschränkter Puffer (die Jahres-Ecken) zählt einmal, nie je Sicht
            for (const p of new Set(
                Object.values(geo.attributes).map((a) => (a.isInterleavedBufferAttribute ? a.data : a))
            ))
                bytes += p.array.byteLength;
            if (geo.index) bytes += geo.index.array.byteLength;
        }
        if (!weg.size) return;
        for (let i = leaves.length - 1; i >= 0; i--) if (weg.has(i)) leaves.splice(i, 1);
        // die Bytes der eigenen Geometrie buchen (die Räumung zieht group._cacheBytes wieder ab)
        const f = this._foundry;
        if (Number.isFinite(group._cacheBytes)) {
            group._cacheBytes += bytes;
            if (f && Number.isFinite(f.cacheBytes)) f.cacheBytes += bytes;
        }
    }

    // Hängt Geometrien GLEICHER Attribut-Form aneinander (derselbe Raum, keine Transformation): jedes
    // Attribut wird kopiert, der Index versetzt (Uint32 ab 65 536 Vertices). Null bei abweichender Form. Ein verschränkter
    // Puffer (die Jahres-Ecken, `_jahrEcken`) gilt als EIN Glied der Form: dieselben Sichten an denselben Plätzen in jeder
    // Geometrie, er wird einmal verbunden und trägt seine Sichten weiter.
    static _geoVerbinden(geoms) {
        const g0 = geoms[0];
        const namen = Object.keys(g0.attributes);
        const indiziert = !!g0.index;
        const puffer = (a) => (a.isInterleavedBufferAttribute ? a.data : a);
        let nV = 0,
            nI = 0;
        for (const g of geoms) {
            if (!!g.index !== indiziert || Object.keys(g.attributes).length !== namen.length) return null;
            for (const k of namen) {
                const a = g.attributes[k],
                    b = g0.attributes[k];
                if (!a || !!a.isInterleavedBufferAttribute !== !!b.isInterleavedBufferAttribute) return null;
                if (a.itemSize !== b.itemSize || a.normalized !== b.normalized) return null;
                if (puffer(a).array.constructor !== puffer(b).array.constructor) return null;
                if (a.isInterleavedBufferAttribute && (a.offset !== b.offset || a.data.stride !== b.data.stride))
                    return null;
                // dieselben Sichten teilen denselben Puffer — in jeder Geometrie wie in der ersten
                for (const j of namen)
                    if (
                        (g.attributes[j] && puffer(g.attributes[j]) === puffer(a)) !==
                        (puffer(g0.attributes[j]) === puffer(b))
                    )
                        return null;
            }
            nV += g.attributes.position.count;
            if (indiziert) nI += g.index.count;
        }
        const out = new THREE.BufferGeometry();
        const verbunden = new Map(); // je verschränkter Puffer der ersten Geometrie sein verbundener
        for (const k of namen) {
            const b = g0.attributes[k];
            if (b.isInterleavedBufferAttribute) {
                let d = verbunden.get(b.data);
                if (!d) {
                    const s = b.data.stride;
                    const arr = new b.data.array.constructor(nV * s);
                    let o = 0;
                    for (const g of geoms) {
                        const q = g.attributes[k].data;
                        arr.set(q.array.subarray(0, q.count * s), o);
                        o += q.count * s;
                    }
                    verbunden.set(b.data, (d = new THREE.InterleavedBuffer(arr, s)));
                }
                out.setAttribute(k, new THREE.InterleavedBufferAttribute(d, b.itemSize, b.offset, b.normalized));
                continue;
            }
            const arr = new b.array.constructor(nV * b.itemSize);
            let o = 0;
            for (const g of geoms) {
                const a = g.attributes[k];
                arr.set(a.array.subarray(0, a.count * a.itemSize), o);
                o += a.count * a.itemSize;
            }
            out.setAttribute(k, new THREE.BufferAttribute(arr, b.itemSize, b.normalized));
        }
        if (indiziert) {
            const idx = nV > 65535 ? new Uint32Array(nI) : new Uint16Array(nI);
            const basen = [];
            let o = 0,
                basis = 0;
            for (const g of geoms) {
                basen.push(basis);
                basis += g.attributes.position.count;
            }
            for (let j = 0; j < geoms.length; j++) {
                const ia = geoms[j].index.array;
                for (let i = 0; i < geoms[j].index.count; i++) idx[o++] = ia[i] + basen[j];
            }
            out.setIndex(new THREE.BufferAttribute(idx, 1));
        }
        out.computeBoundingBox();
        out.computeBoundingSphere();
        return out;
    }
    // Die EINE Template→Welt-Scale-Quelle (Studio `SCALE[sp]·tr.s·0.82`): gecachte Scale-Matrix für die
    // Flat-Leaves. Bäume tragen den 0.82-Wald-Mul, strauch/blume/Fels/Kristall die reinen Tabellen-Werte,
    // Unbekanntes → Identität. Read-only → ein Cache je Faktor. Leser: das Bild (`_foundryFlattenFor`, die Karte) UND die
    // Kollision (`_studioWeltSkala`) — beide in derselben Skala.
    _foundryWorldScaleMatrix(preset) {
        if (!this._foundryScaleMats) this._foundryScaleMats = new Map();
        // Die LIVE-Quelle führt: `PORTAL_RENDER_CONFIG.placement` (foundry-core.js via get-render-config)
        // trägt die Welt-Skala je Preset — Studio-Edit oder neues Preset folgt ohne Code (gate:nervensystem).
        // Vor dem Buch liest sie DIESELBE Tafel synchron aus dem Kern (`__terrainCore.PORTAL_RENDER_CONFIG`) — der
        // Hand-Spiegel STUDIO_WORLD_SCALE fiel (er trug nur die Bäume: ein Fels kollidierte bis zum Buch in
        // Vorlagen-Größe, Leben-Schau 2). Understory (Vorlagen-scale < 1) trägt den 0.82-Mul NICHT; ein Preset ohne
        // scale-Zeile → 1.
        const rc = AnazhRealm._studioRenderConfig;
        const live = rc && rc.placement && rc.placement.scale ? rc.placement : AnazhRealm._studioPlatzKern();
        const T = live.scale;
        const treeMul = live.treeScaleMul;
        const base = T && Object.prototype.hasOwnProperty.call(T, preset) ? T[preset] : 1;
        const k = base === 1 ? 1 : base < 1 ? base : base * treeMul;
        let m = this._foundryScaleMats.get(k);
        if (!m) {
            m = new THREE.Matrix4();
            if (k !== 1) m.makeScale(k, k, k);
            this._foundryScaleMats.set(k, m);
        }
        return m;
    }
    // Distanz-LOD (die Vorlagen-LODs 0/1/2): nah = voll (LOD 0 < 25 m), mittel = LOD 1, fern = LOD 2.
    // Perf-bewusst — die meisten Wald-Baeume sind mittel -> das leichte LOD 1.
    // `auge` {x, z}: die Wahl an einem anderen Ort als dem Auge der Maske (der Vorrat des Dorfs am Ort seines Erwachens).
    _foundryLodForEntry(entry, auge) {
        const p = auge || this._lodAuge(); // vom Auge der Maske (K36), wie der LOD-Tick
        if (!p || !entry || !entry.position) return 1;
        if (this._imStufenVorlauf(entry)) return 1; // der Stufen-Vorlauf der Ankunft, wie der LOD-Tick
        // der Abstand der Bahn (w7-rang); der Gerittene steht im Reiter (Abstand 0, die Geritten-Wand wie `_archStufeUrteil`)
        // (in 3D mit der Höhe des Auges über dem Ring, `_stufeAbstand` — wie der LOD-Tick, wuchs5)
        const d = this._gerittenesWerk(entry)
            ? 0
            : this._stufeAbstand(this._bedarfAbstand(entry.position.x, entry.position.z, p));
        // DIE EINE STUFEN-WAHL: der Kalt-Schätzer fragt dieselbe Wahl wie der LOD-Tick — Wahrnehmungs-Distanz aus der
        // Sichthöhe (`_lodTreeVisHeight`, 0 = roh für Nicht-Bäume), ohne Hysterese-Zustand. Vorher las er nur die rohe
        // Distanz: die Rampe setzte einen großen Baum in 40 m auf die Karte (dithernd, grau), und der LOD-Tick holte
        // ihn erst Takte später auf L1 (5 Wechsel je Takt, 04.10. an der Mess-Wiese 191 Plätze im ersten Takt). Nennt die Art
        // ihre Grenzen (K43: Haus, Tor), fragt er sie wie der Takt — bis B2 las er dort die Baum-Distanzen 12/26 m: das
        // Ring-Tor in 11 m bestellte kalt seine L0 (Grenze 9,5 m), der Takt wechselte danach auf die L1 (Radeon kalt an
        // Genesis: 7 Tor-L0 und 9 Tor-L1 vor dem ersten Bild). In der Ankunft aus der Ferne (B2) wählt er die Grobstufe.
        const treeLike = !!entry._lodSpecies && Number.isFinite(entry._lodVariantIndex);
        const G = treeLike ? null : this._archStufenGrenzen(entry);
        if (G)
            return AnazhRealm._stufeNachGrenzen(
                d * this._ankunftsFerne(),
                undefined,
                G,
                Number.isFinite(entry.scale) && entry.scale > 0 ? entry.scale : 1
            );
        const visH = this._lodTreeVisHeight(entry);
        // ein Baum ohne bekannte Höhe hat in der Ankunft kein Urteil der Nähe: er steht als Karte (sie bestellt die Höhe) — doch nie
        // unter ihrem Pixel am nominalen Baum (`_karteMindestM`, Jeschke 2002): dort die L1
        if (visH === null && this._ankunftsFerne() > 1) return d < this._karteMindestM(undefined) ? 1 : 2;
        return this._chooseLODForDistance(d, undefined, visH);
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_stoff_instanz]);

// ===== ATLAS · Stoff/instanz — Außen-Konstanten =====
// DIE PLATZIERUNG DES KERNS (Leben-Schau 2, 09.10.): die Welt-Skala je Preset (`placement.scale`, `treeScaleMul`) lebt
// EINMAL in foundry-core.js (`PORTAL_RENDER_CONFIG.placement`) und reist synchron im Terrain-Namensraum — der Leser vor
// dem Buch (`_foundryWorldScaleMatrix`). Der Hand-Spiegel STUDIO_WORLD_SCALE (acht Baum-/Busch-Zeilen) fiel: ohne Fels-
// und Kristall-Zeilen kollidierte jeder Fels bis zum Buch in Vorlagen-Größe. Fehlt der Kern, bricht es laut.
AnazhRealm._studioPlatzKern = function () {
    const tc = typeof globalThis !== "undefined" ? globalThis.__terrainCore : null;
    const pl = tc && tc.PORTAL_RENDER_CONFIG ? tc.PORTAL_RENDER_CONFIG.placement : null;
    if (!pl || !pl.scale || typeof pl.treeScaleMul !== "number")
        throw new Error("Die Platzierung: foundry-core.js fehlt (__terrainCore.PORTAL_RENDER_CONFIG.placement)");
    return pl;
};
// DIE WAND DER FOLGE (`_folgen`): so viele Folgen einer Arena in Folge, jede vor dem ersten Fenster ihrer Vorgängerin, bricht
// sie laut — eine Folge je Bild ist ein Leck (w4-leck-knoten), Wachstum beim Boot folgt mit einem Achtel Luft weit seltener.
AnazhRealm.ARENA_KETTE = 16;
