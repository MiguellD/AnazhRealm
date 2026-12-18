class AnazhRealm_vegetation_baum {
    // ===== ATLAS · Vegetation/baum — Baum-Geometrie · Laub-Atlas · Wald-Pflanzung · Fels-Varianten · Natur-Plätze =====
    // DER BESTAND DES WALDS off-thread (K60-3, w4-b-pflanzen): die Wald-Zellen (cx, cz je Zelle, Int32Array) → je Zelle ihre
    // STEHENDEN Darts, gepackt: der EINE Wald-Plan (phyto-core `planForestCell`) mit den Lesern des Fadens und das EINE Urteil
    // der Kronen-Schüchternheit (phyto-core `forestStehende`). Er rechnet im WALD-FADEN: einem eigenen Faden desselben Gesetzes
    // (`voxel-worker.js`, dieselbe Quelle wie der Voxel-Faden) — im Voxel-Faden stand der Auftrag hinter jedem Chunk und jeder
    // Höhe der Ferne (Radeon kalt: die Darts kamen 3,5 s nach der Bestellung, das Bild 2 s später als ohne, K603/s2-6C). Den
    // Zustand bringt der EINE Sender (`_voxelZustandPost`): bei der Geburt ein voller Stand, danach dieselben Nachrichten wie der
    // Voxel-Faden (Worldgen, Hydro-Kachel, Erdbau, Edits) — Nachrichten laufen in Reihe, der Auftrag rechnet mindestens am
    // Zustand, der vor ihm reiste. Der Faden rechnet nah zuerst nach `rang` (Abstand² der nächsten Zelle beim Senden, ohne Rang
    // zuerst) und merkt seine geborenen Darts am `stand` (`_waldStandSchluessel`; ohne ihn rechnet er jede Zelle neu). Leser:
    // die Schlange des Walds (`_waldFadenSchicken`). `nr` (A16b): die Nummer des Auftrags, unter der der Main seinen Rang neu reicht
    // (`wald-rang`, `_waldNeuReihen`), wenn der Ort springt — der Rang gilt dem Jetzt, nie dem Senden.
    _voxelWorkerWaldDarts(zellen, seedInt, extras, rang, stand = null, nr = 0) {
        return this._nebenAuftrag("wald", { type: "wald-darts", zellen, seedInt, extras, rang, stand, nr }, [
            zellen.buffer,
        ]).then((msg) => ({
            anzahl: new Int32Array(msg.anzahl),
            werte: new Float64Array(msg.werte),
            arten: msg.arten,
            rang: msg.rang,
            basis: msg.basis,
        }));
    }

    // Trägt die Wildnis den Ort? Das EINE Prädikat an den WÜRFEN des Feldes (Wald, Streu, Nah-Streu, Geburts-Ort, Dorf-
    // Ort und jeder Ort, den der Nexus wählt — `dslEvalPos`): wo der Wildnis-Term nicht wiegt, wirft das
    // Feld nichts — Akte (Mensch, KI, Saat, Linse) setzen überall. Liest das Gewicht des Erbguts (heute je Welt: 1 oder
    // 0, der Ort ist die Naht künftiger Masken).
    _wildnisTraegt(_x, _z) {
        return (this._erbgutCache || this._erbgut()).wildnis > 0;
    }

    // Varianten-Pool: Map<species, string[]> mit VARIANTS_PER_SPECIES Seeds je Spezies — PURE STRINGS
    // (frozen, reisen im Snapshot, P2P string-gleich, kein Float-Drift). Fehlt worldMeta.variantSeed,
    // lazy deterministisch aus dem Welt-Seed; danach Cache.
    // Der Wuchs (_growTreeBlueprint) liest die Art aus dem Gesetzbuch (_phytoArt); tag-neutral über
    // materialKonsistenz (Stamm holz, Krone laub); Stream `-veg-grammatik` (re-rollt keinen anderen).
    // `nurLesen` (die Bestellung des Wuchses, `_wuchsFehlt`): dieselbe Zeile, ohne eine neue in den Pool zu legen.
    _variantSeedsFor(species, nurLesen) {
        const wm = this.state.worldMeta;
        if (!wm) return null;
        if (!wm.variantSeed || typeof wm.variantSeed !== "object") wm.variantSeed = {};
        const pool = wm.variantSeed;
        // Eine bestehende Zeile bleibt UNANGETASTET (bit-identischer Wuchs); eine neue entsteht nur für eine Art mit
        // Rezept-Zeile im Gesetzbuch (_phytoArt) — dasselbe Saat-Schema, darum P2P string-gleich.
        if (Array.isArray(pool[species]) && pool[species].length === AnazhRealm.VARIANTS_PER_SPECIES)
            return pool[species];
        if (!this._phytoArt(species)) return null;
        if (nurLesen) return AnazhRealm._variantenSaat(wm, species);
        return (pool[species] = AnazhRealm._variantenSaat(wm, species));
    }

    // DIE VARIANTEN-SAAT EINER ART — eine Funktion der Welt-Saat: VARIANTS_PER_SPECIES Saaten `<Welt-Saat>-<Art>-var<i>`. Leser:
    // der Pool (`_variantSeedsFor`) und der Stand, der eine Zeile, die ihr gleicht, nie trägt (speicher.K3: Abgeleitetes reist nie).
    static _variantenSaat(wm, species) {
        const worldSeed = AnazhRealm._saatVon(wm);
        return Array.from({ length: AnazhRealm.VARIANTS_PER_SPECIES }, (_, i) => `${worldSeed}-${species}-var${i}`);
    }

    // EINE bark-BufferGeometry aus dem Skeleton (Polylinien): Ring von 6 Vertices je Punkt, zu Quads
    // verbunden, Radius = radii[i]; lobed flare am Stamm-Fuß. Alle Äste zu EINER Geometrie gemerged.
    _buildTreeTubeGeometry(skeleton, opts) {
        if (!skeleton || !Array.isArray(skeleton.branches) || skeleton.branches.length === 0) return null;
        AnazhRealm._skelettPflicht(skeleton);
        const radialSegs = (opts && opts.radialSegs) || 6;
        const totalH = Math.max(1, skeleton.totalH);
        // DAS NEUE KLEID K1 (V18.385) — die RINDEN-FARBE aus dem Gesetz der Art (P.barkA/barkB): barkA (Fuß-
        // dunkel) → barkB (Wipfel-hell), ein Höhen-Gradient wie in der Vorlage (buildTube
        // barkBase→barkTip). Die Birke trägt so ihre weiße Rinde, der Mammut sein Rot-Braun.
        const _bA = skeleton.barkA;
        const _bB = skeleton.barkB;
        const bAr = ((_bA >> 16) & 0xff) / 255,
            bAg = ((_bA >> 8) & 0xff) / 255,
            bAb = (_bA & 0xff) / 255;
        const bBr = ((_bB >> 16) & 0xff) / 255,
            bBg = ((_bB >> 8) & 0xff) / 255,
            bBb = (_bB & 0xff) / 255;
        // Die Ring-Tube-Mathematik lebt in `phyto-core.js` (`globalThis.__phytoCore.buildBarkTubeArrays`) —
        // Main + Worker + Portal lesen EINE Formel. Plain-Arrays je Branch, hier in BufferGeometry gewickelt
        // (Vertrag EXAKT: position/normal/color + index; der Wind liest die Gestalt, `_baumWindStoff`) + gemerged.
        // Ohne Kern kein stiller Inline-Zwilling: lauter Bruch (KERN-PFLICHT).
        const _core = typeof globalThis !== "undefined" && globalThis.__phytoCore;
        if (!_core || typeof _core.buildBarkTubeArrays !== "function")
            throw new Error("KERN-PFLICHT: phyto-core buildBarkTubeArrays fehlt (die Rinde des Werkstatt-Baums)");
        const snippets = _core.buildBarkTubeArrays(skeleton.branches, {
            radialSegs,
            totalH,
            barkColorA: [bAr, bAg, bAb],
            barkColorB: [bBr, bBg, bBb],
            flareAmp: skeleton.flareAmp,
            flareLobes: skeleton.flareLobes,
        });
        const geomList = [];
        for (const s of snippets) {
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.BufferAttribute(s.positions, 3));
            g.setAttribute("normal", new THREE.BufferAttribute(s.normals, 3));
            g.setAttribute("color", new THREE.BufferAttribute(s.colors, 3));
            g.setIndex(new THREE.BufferAttribute(s.indices, 1));
            geomList.push(g);
        }
        return geomList.length ? this._mergeGeometries(geomList) : null;
    }

    // Der Blatt-Atlas kommt aus phyto-core — kein Parallel-Painter: das Atlas-BILD (`bakeLeafAtlasBild`, W5) ist
    // die gemalte Leinwand, geblutet, mit gleichen Zell-Mitteln und deckungstreuen Mips (die Box-Mips der Leinwand
    // mischten Schwarz in jeden Rand und mittelten die Nadelstriche unter die Alpha-Schwelle). Er trägt nur den
    // WERT um sein Mittel `wert` (userData.wert) — jeder Leser teilt durch ihn, die Artfarbe kommt aus der
    // Vertex-Farbe (FARB-GESETZ); EINE Textur, die Card-UVs (`__phytoCore.buildFoliageQuads`) routen die Zelle.
    // Die FRACHT (`blattAtlasFracht`, 05.10.) ist das Format des Wirts: mit dem WebGPU-Feature texture-compression-bc
    // die Kette ab Stufe 0 (512er-Zelle) als BC1-sRGB, ohne es rgba8 ab Stufe 1 (256er-Zelle) — dasselbe Bild, die
    // Stufe des Formats (wie der Karten-Atlas, `_impostorAtlasFormat`). Die Fracht malt und kodiert der Foundry-Worker
    // und reicht sie mit dem Buch (`_blattAtlasBild`, Transfer); nur wer vor dem Buch fragt (der Grammatik-Pfad), malt
    // und kodiert sie mit denselben Kern-Funktionen selbst. Headless (kein document) zeichnet kein Stoff → null; fehlt
    // der Kern, bricht es laut (KERN-PFLICHT) — kein Stoff ohne seinen Atlas.
    _ensureFoliageClusterAtlas() {
        if (this._foliageAtlasTex) return this._foliageAtlasTex;
        if (typeof document === "undefined" || typeof THREE === "undefined") return null;
        const bc = this._impostorAtlasFormat() === "bc";
        const t0 = performance.now();
        let fracht = this._blattAtlasBild || null;
        if (!fracht) {
            const core = globalThis.__phytoCore;
            if (!core || !core.bakeLeafAtlasBild || !core.blattAtlasFracht)
                throw new Error("KERN-PFLICHT: phyto-core bakeLeafAtlasBild/blattAtlasFracht fehlt");
            fracht = core.blattAtlasFracht(core.bakeLeafAtlasBild(document), bc);
        }
        const haupt = !this._blattAtlasBild; // ohne Fracht malte der Haupt-Faden selbst (die Liefer-Marke)
        if (!fracht || !fracht.rgba) throw new Error("KERN-PFLICHT: der Blatt-Atlas lieferte kein Bild");
        let tex;
        if (bc && fracht.bc && fracht.bc.mips.length) {
            // BC3 (K20): die glatte Alpha der Mip-Kette (phyto-core `impostorMips` glatt) — BC1 trug ein Bit.
            if (fracht.bc.format !== "bc3")
                throw new Error("KERN-PFLICHT: die Blatt-Fracht ist nicht BC3 (" + fracht.bc.format + ")");
            tex = new THREE.CompressedTexture(
                fracht.bc.mips,
                fracht.bc.breite,
                fracht.bc.hoehe,
                THREE.RGBA_S3TC_DXT5_Format
            );
        } else {
            tex = new THREE.DataTexture(
                fracht.rgba.mips[0].data,
                fracht.rgba.breite,
                fracht.rgba.hoehe,
                THREE.RGBAFormat
            );
            tex.mipmaps = fracht.rgba.mips;
        }
        tex.name = "laub-cluster-atlas";
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = false;
        tex.userData.wert = fracht.wert;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        try {
            tex.anisotropy = 4;
        } catch (_e) {
            /* anisotropy optional */
        }
        tex.needsUpdate = true;
        this._foliageAtlasTex = tex;
        this._blattAtlasBild = null; // die Fracht des anderen Formats hat keinen Leser mehr
        this._foundryLiefer(this._foundry, haupt ? "haupt" : null, "blatt-atlas", null, performance.now() - t0);
        return tex;
    }

    // DER EINE LESER DES BLATT-ATLAS (05.10.): die Fracht ist in jedem Format VORMULTIPLIZIERT (phyto-core
    // `blattAtlasFracht`, das Karten-Gesetz — BC1 kann es nicht anders, sein Index 3 ist transparent schwarz). Das
    // gefilterte rgb geteilt durch alpha ist das alpha-gewichtete Mittel der deckenden Texel (kein dunkler Saum auf keiner
    // Mip-Stufe), geteilt durch den Wert `wert` (FARB-GESETZ: die Artfarbe kommt aus der Vertex-Farbe). Befund (Prüfer W5):
    // die zwei Leser lasen die BC1-Kette ohne Teilen — Welt-Laub 4–22 % dunkler als Labor und L2-Karte, die dünnen
    // Nadeln als dunkle Fussel. Leser: der Laub-Stoff (`_foundryMaterial`, foliageTex) und der Grammatik-Pfad
    // (`_buildPbrNodeMaterial`, foliageLeaf); `gate:pflanzen-nah` (F) misst die Fracht je Format und Stufe gegen das
    // Labor. Headless (kein Atlas) → null.
    // DIE FARBE LIEST IHRE STUFE `BLATT_FARBE_OKTAVE` ÜBER DER DECKUNG (K20, 13.10.): die Alpha (die Blattform, der alphaTest)
    // liest die Stufe des Schirms, die Farbe (rgb ÷ alpha) dieselbe Textur zwei Oktaven gröber — kein Farb-Detail unter vier
    // Pixeln, die Silhouette bleibt scharf und die Deckung je Stufe treu (die Alpha-Stufe ist unberührt). Befund Radeon,
    // Ausgabe-Pfad, Eiche 25 m nur L1: Δ-Luma beim ½-Pixel-Versatz 3,41, davon 2,49 im Kronen-Inneren — das Detail der Atlas-
    // Farbe unter zwei Pixeln (flache Farbe 2,04); Oktave 1 → 2,94, Oktave 2 → 2,62 (K20n10/g2). Linse: gate:pflanzen-nah (Z2).
    // DIE DECKUNG (A3): `a` liest die Stufe des Schirms am Versatz des Laubs (`_laubVersatz`), der Stoff schneidet sie an
    // seiner Zahl alphaTest — Bild und Schatten an derselben Schwelle.
    // DIE OKTAVE IST EINE UNIFORM (`uBlattOktave`, wetter 8, erleben.bild.ferne): die Welt liest sie bei BLATT_FARBE_OKTAVE,
    // die Bühne der Karte (`_karteWeltBacken`) bei 0 — dort ist der Texel der Karte das Pixel, ihre deckungstreuen Mips filtern,
    // und die zwei Oktaven warfen die Blatt-Struktur aus der Albedo jeder Laub-Karte (der Klecks in der Ferne).
    // UNTER DER ZEITLICHEN AUFLÖSUNG (`uLaubVersatz.z` > 0, wetter 10) liest die Welt BLATT_FARBE_OKTAVE_ZEIT = die Stufe des
    // Schirms — die Oktave 2 legte jede Zweig-Karte der L1 auf die gröbste Stufe (16 Texel je Zelle): die Krone als Aquarell-
    // Flecken, eine Farbe je Zweig. Ohne Auflösung (kienspan) bleibt K20 (gate:pflanzen-nah Z2 misst diesen Fall).
    _blattAtlasProbe(T) {
        const tex = this._ensureFoliageClusterAtlas();
        if (!tex) return null;
        const uv = T.attribute("uv", "vec2");
        const lu = this._ensureLodUniforms();
        const oktave = lu.uLaubVersatz.z
            .greaterThan(0.0)
            .select(T.float(AnazhRealm.BLATT_FARBE_OKTAVE_ZEIT), lu.uBlattOktave);
        const s = T.texture(tex, uv).bias(oktave);
        const deckung = T.texture(tex, this._laubVersatz(T, uv, T.dFdx(uv), T.dFdy(uv)));
        const w = tex.userData.wert;
        return {
            tex,
            rgb: s.rgb.div(s.a.max(T.float(1e-3))).mul(T.vec3(1 / w[0], 1 / w[1], 1 / w[2])),
            a: deckung.a,
        };
    }

    // DER VERSATZ DES LAUBS (A3): jede Laub- und Nadel-Karte jeder Stufe — der Blatt-Atlas (Studio- und Grammatik-Laub,
    // `_blattAtlasProbe`) und der Karten-Atlas (die Karte L2, `_probeA`) — liest ihre Deckung je Frame um einen Versatz in
    // Eingangs-Pixeln verschoben (`uLaubVersatz`: Halton 5 und 7 am Frame der Geschichte, `_zeitAufloesung`) und schneidet sie
    // an der Zahl alphaTest. Über die Geschichte der zeitlichen Auflösung ist der Schnitt die Deckung eines Fußabdrucks von
    // drei Pixeln (±1 Versatz ⊗ ±½ Zitter): die Teil-Deckung der Nadel-Büschel steht als Mischton, eine Lücke ab drei Pixeln
    // bleibt offen. DER TÄTER (Radeon --echt, Tafel-Pose, je drei bis vier Posen in EINER Welt): die deckungstreue Mip-Kette
    // (phyto-core `impostorMips` glatt, Castaño) bündelt die Teil-Deckung in ganze Texel der Stufe des Schirms — ein Bit-Muster,
    // das die Kante von einem Pixel (K68 `_laubKante`) und die Schwelle je Zelle (A3 `_laubSchwelle`) nur nachschnitten
    // (zweiton 49–224 px; die Varianz-Klemme der Auflösung dämpfte es — ohne sie 251–724 px); die um ½ gröbere Stufe schloss
    // es, schloss aber jede Lücke unter zwei Pixeln (laub-kante 0,212 → 0,222). Ohne zeitliche Auflösung (Holz kienspan) und in
    // der Kaskade (orthographisch, m[3][3] = 1) ist der Versatz 0: der Schatten schneidet still an derselben Schwelle.
    // JE PIXEL EINE EIGENE PHASE (A3b): die Folge des Frames (`uLaubVersatz.xy`) dreht sich je Pixel um das IGN des
    // transponierten Gitters (die Stufen-Blende liest das gerade, `_dh`) — je Pixel bleibt sie gleichmäßig, Nachbarn teilen
    // ihren Restfehler nicht mehr. Bis A3b sah jedes Pixel dieselben 31 Versätze: der Rest nach 32 Frames stand in jeder Phase
    // des Gitters der Auflösung (3 Eingangs- auf 4 Ausgabe-Pixel) gleich, ein Raster im Takt von 4 Pixeln (Radeon, Tafel-Pose,
    // Wanduhr: zweiton 0–127 px → 0 in 6 von 7 Schüssen). Eine wandernde Schwelle statt des Versatzes rasterte stärker
    // (682–2 249 px), eine feinere Stufe der Deckung ebenso (Weite ½: 175 → 490 px).
    _laubVersatz(T, uv, dx, dy) {
        const lu = this._ensureLodUniforms();
        if (!lu || !lu.uLaubVersatz) throw this._blendeBruch("der LOD-Uniform-Satz trägt keinen uLaubVersatz");
        const fc = T.screenCoordinate;
        const phase = T.fract(T.float(52.9829189).mul(T.fract(fc.y.mul(0.06711056).add(fc.x.mul(0.00583715)))));
        const lv = lu.uLaubVersatz;
        const o = T.fract(lv.xy.add(phase)).sub(0.5).mul(lv.z.mul(2));
        const v = T.cameraProjectionMatrix.element(3).w.lessThan(0.5).select(o, T.vec2(0, 0));
        return uv.add(dx.mul(v.x)).add(dy.mul(v.y));
    }

    // Stempelt die pro-Baum-konstanten Wahrnehmungs-Höhen (aH0/aH0L) auf eine Laub-Geometrie — EINE Quelle
    // für phyto-core-Quads + Anker-Fallback. aH0 = Skelett-Sichthöhe (SSE: große Bäume behalten Detail
    // länger); aH0L = Blatt-Sichthöhe, auf `leafVisCap` gekappt (Laub-Crossfade folgt der absoluten
    // Distanz). Pro Baum konstant → billig als gefüllte Float32-Attribute.
    _stampFoliageVisHeights(g, totalH) {
        if (!g || !g.attributes || !g.attributes.position || typeof THREE === "undefined") return g;
        const vc = g.attributes.position.count;
        if (!(vc > 0)) return g;
        const cfg = AnazhRealm.LOD_DISTANCES;
        const cap = cfg.leafVisCap;
        const h0 = Number.isFinite(totalH) && totalH > 0 ? totalH : 10;
        const h0l = Math.min(h0, cap);
        const aH0 = new Float32Array(vc);
        const aH0L = new Float32Array(vc);
        aH0.fill(h0);
        aH0L.fill(h0l);
        g.setAttribute("aH0", new THREE.BufferAttribute(aH0, 1));
        g.setAttribute("aH0L", new THREE.BufferAttribute(aH0L, 1));
        return g;
    }

    // DIE NORMALE DER KRONE AUF EINER LAUB-GEOMETRIE (K68-N1): das EINE Gesetz ist der Kern (phyto-core `kronenNormalen`, das
    // Kronen-Ellipsoid × die zur Außenseite gewendete Karte) — derselbe, den der Ofen der Welt über jede Studio-Krone legt
    // (foundry-core `emitTreeRezept`). Der Grammatik-Baum der Werkstatt (Klingen, Karten, Anker-Karten) liest ihn hier; die
    // Kuppel vom Kronen-Boden mit Up-Bias des Wirts (bis K68) war sein Zwilling und ist gefallen. Der Stoff liest die Normale
    // flip-frei (`_laubStoffNormale`).
    _kronenNormalenAuf(g) {
        if (!g || !g.attributes || !g.attributes.position || !g.attributes.normal) return g;
        globalThis.__phytoCore.kronenNormalen([{ pos: g.attributes.position.array, nor: g.attributes.normal.array }]);
        g.attributes.normal.needsUpdate = true;
        return g;
    }

    // DIE EINE BLATT-FARB-QUELLE für Phyto-Pfad UND Anker-Fallback (der Phyto-Pfad gewinnt). Das Farb-Gesetz
    // der Vegetation (foundry-core `vegFarbe`, V18.506): der Hex ist eine sRGB-Absicht, die Albedo sein
    // linearer Wert — `THREE.Color(hex)` dekodiert unter der Farb-Verwaltung von r184 genau so.
    _treeLeafBaseColor(skeleton) {
        const c = new THREE.Color(AnazhRealm._skelettPflicht(skeleton).foliageColor);
        return [c.r, c.g, c.b];
    }

    // NAHER BAUM (LOD0): 30-Vert-Superformel-Blatt-Klingen aus den Nicht-Nadel-Phyto-Blättern über
    // `__phytoCore.buildLeafBlades` (Attribute wie die Karten: position/normal/color/uv +
    // aH0/aH0L). Nadeln bleiben Spray-Quads (Einzel-Nadeln trügen beim 480er-Blatt-Budget die Deckung
    // nicht). null (kein Kern/Blätter/THREE) → der Aufrufer bleibt beim Karten-Pfad.
    _buildTreeFoliageBladeGeometry(skeleton) {
        if (skeleton) AnazhRealm._skelettPflicht(skeleton);
        if (!skeleton || !Array.isArray(skeleton.phytoLeaves) || !skeleton.phytoLeaves.length) return null;
        const fo = skeleton.laub;
        if (!fo || fo.kind === "none") return null;
        const core = typeof globalThis !== "undefined" && globalThis.__phytoCore;
        if (!core || typeof core.buildLeafBlades !== "function" || typeof THREE === "undefined") return null;
        const blades = skeleton.phytoLeaves.filter((l) => l && !l.needle);
        if (!blades.length) return null;
        // Blatt-Form der Art aus dem Gesetz (die Superformel des Phänotyps, P.leafShape) — wie die Studio-Gestalt; die
        // Zuordnung nach dem Namen der Art (eiche→oak · weide→lance · sonst ovate) fiel K24-N1.
        const q = core.buildLeafBlades(blades, {
            leafColor: this._treeLeafBaseColor(skeleton),
            // Vorlagen-roh (pushLeaf bekommt l.scale unskaliert): AnazhRealms leafSize trägt
            // schon den ×1.3-Dial → die Klinge liest als Blatt-Büschel-Größe, kein Mega-Blatt.
            scale: 1.0,
            cup: 0.5, // die Quer-Mulde (Vorlagen-Aufruf Z.660)
            leafShape: skeleton.leafShape,
        });
        if (!q || !(q.count > 0)) return null;
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(q.positions, 3));
        g.setAttribute("normal", new THREE.BufferAttribute(q.normals, 3));
        g.setAttribute("color", new THREE.BufferAttribute(q.colors, 3));
        g.setAttribute("uv", new THREE.BufferAttribute(q.uvs, 2));
        g.setIndex(new THREE.BufferAttribute(q.indices, 1));
        // DIE NORMALE DER KRONE auch für die Klingen (K68-N1, das EINE Kern-Gesetz)
        this._kronenNormalenAuf(g);
        // S1-SHADER — dieselben Wahrnehmungs-Höhen wie die Karten → das Dither-Crossfade
        // blendet die Klingen am L0→L1-Band weich aus (kein Pop auf die Karten-Krone).
        this._stampFoliageVisHeights(g, Math.max(1, skeleton.totalH));
        g.computeBoundingBox();
        g.computeBoundingSphere();
        return g;
    }

    _buildTreeFoliageCardGeometry(skeleton, _opts) {
        if (skeleton) AnazhRealm._skelettPflicht(skeleton);
        if (!skeleton || !Array.isArray(skeleton.anchors) || skeleton.anchors.length === 0) return null;
        const fo = skeleton.laub;
        if (!fo) return null;
        // Laub-Geometrie aus phyto-core (`buildFoliageQuads`): ein Quad je Blatt (Achse aus dir/up, Roll aus
        // phase, UV in die Atlas-Zelle); hier nur in BufferGeometry gewickelt + WebGPU-Material (liest
        // position/normal/color/uv). Kein phyto-Blatt (lod2, Alt-Skelett) → Anker-Pfad unten.
        const core = typeof globalThis !== "undefined" && globalThis.__phytoCore;
        if (
            core &&
            typeof core.buildFoliageQuads === "function" &&
            Array.isArray(skeleton.phytoLeaves) &&
            skeleton.phytoLeaves.length &&
            typeof THREE !== "undefined"
        ) {
            // skipBroadleaf (LOD0): die Klingen tragen das Laub, hier nur noch Nadel-Sprays. Trägt die Klinge die
            // GANZE Krone → null, KEIN Anker-Fallback (legte sonst eine zweite Karten-Krone darüber).
            const _skipB = _opts && _opts.skipBroadleaf === true;
            const _quadLeaves = _skipB ? skeleton.phytoLeaves.filter((l) => l && l.needle) : skeleton.phytoLeaves;
            if (_skipB && !_quadLeaves.length) return null;
            const leafColor = this._treeLeafBaseColor(skeleton);
            const q = core.buildFoliageQuads(_quadLeaves, {
                leafColor,
                scale: 2.35,
                // Nadeln: das gewachsene Blatt IST eine EINZELNE Nadel (scale ~0.15) — als
                // Spray-Quad braucht es einen grossen Faktor, damit die Zelle-3-Nadel-Silhouette
                // sichtbar wird + die Kegel-Krone füllt (sonst unsichtbare 7-cm-Punkte).
                needleScale: 5.5,
            });
            if (q && q.count > 0) {
                const g = new THREE.BufferGeometry();
                g.setAttribute("position", new THREE.BufferAttribute(q.positions, 3));
                g.setAttribute("normal", new THREE.BufferAttribute(q.normals, 3));
                g.setAttribute("color", new THREE.BufferAttribute(q.colors, 3));
                g.setAttribute("uv", new THREE.BufferAttribute(q.uvs, 2));
                g.setIndex(new THREE.BufferAttribute(q.indices, 1));
                // DIE NORMALE DER KRONE (K68-N1): die Karten lichten wie die Studio-Krone (bis K68-N1 flach)
                this._kronenNormalenAuf(g);
                // S1-SHADER — die Wahrnehmungs-Höhen (aH0/aH0L) für die SSE-LOD-Crossfade-Metrik.
                this._stampFoliageVisHeights(g, Math.max(1, skeleton.totalH));
                g.computeBoundingBox();
                g.computeBoundingSphere();
                return g;
            }
        }
        // KIND-Spalte im 4×2-Atlas + Karten-Proportion je Kind: Breitblatt(0) breit, Nadel(1) lang-schmal,
        // Palme(2) lange Wedel, Schuppe(3) feine Sprays. EINE Textur, die Spalte routet die UVs.
        const kindCol = fo.kind === "needleSpray" ? 1 : fo.kind === "palm" ? 2 : fo.kind === "scale" ? 3 : 0;
        const baseSize = fo.size;
        // Karten-Größe: proportionierte Büschel (1.5–2 m am ~10-m-Baum), die Fülle trägt FOLIAGE_DENSITY;
        // Nadel-Sprays drapen größer.
        // V18.235 (§5 Ω-O9) — fd/lod/K hier gehoistet (vor cardW/cardH), damit der LOD-Karten-
        // Boost die Karten-Größe trifft. cardsPerAnchor dünnt LOD1/2 aus (5→2→1), das trägt die FPS.
        const fd = (this.state.atmosphere && this.state.atmosphere.foliageDensity) || AnazhRealm.FOLIAGE_DENSITY;
        const lod = skeleton.lodLevel | 0;
        const K = Math.max(1, (fd.cardsPerAnchor[lod] != null ? fd.cardsPerAnchor[lod] : fd.cardsPerAnchor[0]) | 0);
        // Ferne-LOD: die Karten dünnen (5→2→1), die Karten-FLÄCHE ∝ 1/K hält die Kronen-Deckung konstant:
        // sizeBoost = sqrt(K0/K) (LOD1 ×1.58, LOD2 ×2.24). Klein im Screen liest die große Karte als volle
        // Krone. K0 = LOD0-Referenz.
        const _K0 = Math.max(1, fd.cardsPerAnchor[0] | 0 || 1);
        const _lodCardBoost = Math.sqrt(_K0 / K);
        // je-Kind-Aspekt: Nadel lang-schmal, Palme große breite Wedel, Schuppe feine Sprays.
        const _wByKind = kindCol === 1 ? 2.4 : kindCol === 2 ? 3.0 : kindCol === 3 ? 1.7 : 2.1;
        const _hByKind = kindCol === 1 ? 3.4 : kindCol === 2 ? 3.4 : kindCol === 3 ? 1.7 : 1.85;
        const cardW = baseSize * _wByKind * _lodCardBoost;
        const cardH = baseSize * _hByKind * _lodCardBoost;
        const totalH = Math.max(1, skeleton.totalH);
        // Kronen-Zentrum (Mitte der Anchor-Wolke, leicht angehoben) — NUR für Positionen (innerFill-Pull +
        // Spitzen-Curl); die Shading-Normale stempelt die Normale der Krone (`_kronenNormalenAuf`).
        let cx = 0,
            cy = 0,
            cz = 0;
        for (const a of skeleton.anchors) {
            cx += a.x;
            cy += a.y;
            cz += a.z;
        }
        const aN = skeleton.anchors.length;
        cx /= aN;
        cy /= aN;
        cz /= aN;
        cy += totalH * 0.05; // leicht nach oben
        // Cluster aus K Karten je Anchor füllt das Kronen-VOLUMEN (eine Karte je Anchor las als Stachel).
        // Jede Karte card{cross} (8 Verts + 12 Indizes), im Volumen gejittert (teils zur Mitte), mit
        // Größen-Varianz + Drehung um y. LOD1/2 dünnen über cardsPerAnchor (der LOD trägt die FPS).
        const N = skeleton.anchors.length;
        const M = N * K; // Gesamt-Karten in der Krone (fd/lod/K oben gehoistet)
        const positions = new Float32Array(M * 8 * 3);
        const normals = new Float32Array(M * 8 * 3);
        const colors = new Float32Array(M * 8 * 3);
        // Ω-O14 (wahreranblick §8.5) — per-Ecke UV [0..1], damit das Laub-Material eine
        // weiche BLATT-Alpha-Maske rechnen kann (die harten Rechteck-Ecken wegclippen →
        // die Krone liest als Laub, nicht als Karten-Stapel). Ecken: 0,1,2,3.
        const uvs = new Float32Array(M * 8 * 2);
        const UVC = [0, 0, 1, 0, 1, 1, 0, 1]; // (0,0)(1,0)(1,1)(0,1)
        const indices = new Uint32Array(M * 12);
        // foliageColor aus dem skeleton (der Farb-Wurf des Gesetzes, P.leafCol in _growTreeBlueprintRich), gelesen über
        // `_treeLeafBaseColor` — dieselbe rohe Quelle wie der Phyto-Pfad, kein Pfad-Dämpfer.
        const _lc = this._treeLeafBaseColor(skeleton);
        const fr = _lc[0];
        const fg = _lc[1];
        const fb = _lc[2];
        const jitterR = cardW * (fd.jitterFrac || 1.0);
        const sizeVar = fd.sizeVar || 0;
        const innerFill = fd.innerFill || 0;
        // deterministischer [0,1)-Hash aus (anchor, card, salt) — die Krone-Streuung
        // ist bit-identisch über Re-Wachstum (gleiche Variante → gleiche Krone).
        const h01 = (av, bv, salt) => {
            let h =
                (Math.imul(av + 1, 374761393) ^ Math.imul(bv + 1, 668265263) ^ Math.imul(salt + 1, 2147483647)) >>> 0;
            h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
            return (h >>> 0) / 4294967296;
        };
        let vWrite = 0;
        let iWrite = 0;
        let cardIdx = 0;
        for (let ai = 0; ai < N; ai++) {
            const a = skeleton.anchors[ai];
            for (let kk = 0; kk < K; kk++, cardIdx++) {
                // Karten-Mitte: Anker + Jitter im Kronen-Volumen. Ein Teil der
                // Karten (innerFill) wird zur Kronen-Mitte gezogen → das Innere
                // füllt sich (nicht nur die Schale). K=1 (LOD2) sitzt am Anker.
                let ax = a.x,
                    ay = a.y,
                    az = a.z;
                if (K > 1) {
                    ax += (h01(ai, kk, 1) * 2 - 1) * jitterR;
                    ay += (h01(ai, kk, 2) * 2 - 1) * jitterR * 0.8;
                    az += (h01(ai, kk, 3) * 2 - 1) * jitterR;
                    if (h01(ai, kk, 7) < innerFill) {
                        const pull = 0.35 + h01(ai, kk, 8) * 0.45;
                        ax += (cx - a.x) * pull;
                        ay += (cy - a.y) * pull;
                        az += (cz - a.z) * pull;
                    }
                }
                // Bend-Direction: von der Karte zum Krone-Zentrum (normalBend §3.4).
                let bdx = cx - ax,
                    bdy = cy - ay,
                    bdz = cz - az;
                const blen = Math.sqrt(bdx * bdx + bdy * bdy + bdz * bdz) || 1;
                bdx /= blen;
                bdy /= blen;
                bdz /= blen;
                // GEDAPPELTE KRONEN-TIEFE: jede Karte trägt Helligkeit aus ihrer Höhe in der Krone (Spitze hell,
                // Inneres dunkel) + per-Karte-Jitter → geschichtetes Laub statt flacher Masse.
                const hf = ay / totalH < 0 ? 0 : ay / totalH > 1 ? 1 : ay / totalH;
                // Die Dapple ist NUR WERT, kein Hue-Skew: alle drei Kanäle skalieren GLEICH mit `dap` (ein Rot-Boost
                // wusch besonnte Blätter zu Tan) — der Ton bleibt exakt das Art-Grün.
                const dap = 0.6 + hf * 0.34 + (h01(ai, kk, 9) - 0.5) * 0.26; // ~0.47..1.07, Wert-only
                const cr = Math.min(1, fr * dap);
                const cg = Math.min(1, fg * dap);
                const cb = Math.min(1, fb * dap);
                // Größen-Varianz + Kreuz-Drehung um y (organisch, kein Gitter).
                const szJ = 1 + (h01(ai, kk, 4) - 0.5) * 2 * sizeVar;
                const hw = cardW * 0.5 * szJ;
                const hh = cardH * 0.5 * szJ;
                const tw = hw * 0.42; // Blatt-Form Ω-O14: oben verjüngt
                const curl = hh * 0.32; // Spitze krümmt zur Krone
                // 4×2-Atlas: SPALTE = Blatt-Typ (kindCol), REIHE = eine von 2 Varianten (Hash) → kein
                // Wiederholungs-Muster, Typ gewahrt. UV-Skala (1/4, 1/2) je Kachel.
                const tvar = h01(ai, kk, 6) < 0.5 ? 0 : 1;
                const tuX = kindCol * 0.25;
                const tuY = tvar * 0.5;
                const rot = h01(ai, kk, 5) * Math.PI;
                const cR = Math.cos(rot),
                    sR = Math.sin(rot);
                // Tangenten (um y gedreht): t1=(cR,0,−sR), t2=(sR,0,cR) (⟂). Keine Facing-Normale:
                // `_kronenNormalenAuf` überschreibt das normal-Attribut nach dem Bau.
                // Eck-Halbbreiten (Blatt-Form): unten ±hw, oben ±tw.
                const lxs = [-hw, hw, tw, -tw];
                const lys = [-hh, -hh, hh, hh];
                const base = cardIdx * 8;
                // Quad 1 (Tangente t1=(cR,0,−sR))
                for (let c = 0; c < 4; c++) {
                    const lx = lxs[c];
                    const cu = c >= 2 ? curl : 0;
                    const v3 = vWrite * 3;
                    positions[v3] = ax + lx * cR + cu * bdx;
                    positions[v3 + 1] = ay + lys[c] + cu * bdy;
                    positions[v3 + 2] = az - lx * sR + cu * bdz;
                    colors[v3] = cr;
                    colors[v3 + 1] = cg;
                    colors[v3 + 2] = cb;
                    uvs[vWrite * 2] = tuX + UVC[c * 2] * 0.25;
                    uvs[vWrite * 2 + 1] = tuY + UVC[c * 2 + 1] * 0.5;
                    vWrite++;
                }
                // Quad 2 (Tangente t2=(sR,0,cR), ⟂ zu t1)
                for (let c = 0; c < 4; c++) {
                    const lx = lxs[c];
                    const cu = c >= 2 ? curl : 0;
                    const v3 = vWrite * 3;
                    positions[v3] = ax + lx * sR + cu * bdx;
                    positions[v3 + 1] = ay + lys[c] + cu * bdy;
                    positions[v3 + 2] = az + lx * cR + cu * bdz;
                    colors[v3] = cr;
                    colors[v3 + 1] = cg;
                    colors[v3 + 2] = cb;
                    uvs[vWrite * 2] = tuX + UVC[c * 2] * 0.25;
                    uvs[vWrite * 2 + 1] = tuY + UVC[c * 2 + 1] * 0.5;
                    vWrite++;
                }
                indices[iWrite++] = base;
                indices[iWrite++] = base + 1;
                indices[iWrite++] = base + 2;
                indices[iWrite++] = base;
                indices[iWrite++] = base + 2;
                indices[iWrite++] = base + 3;
                indices[iWrite++] = base + 4;
                indices[iWrite++] = base + 5;
                indices[iWrite++] = base + 6;
                indices[iWrite++] = base + 4;
                indices[iWrite++] = base + 6;
                indices[iWrite++] = base + 7;
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        g.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
        g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2)); // Ω-O14: weiche Blatt-Alpha
        g.setIndex(new THREE.BufferAttribute(indices, 1));
        // die Normale der Krone (K68-N1, das EINE Kern-Gesetz)
        this._kronenNormalenAuf(g);
        // S1-SHADER — die Wahrnehmungs-Höhen (aH0/aH0L) für die SSE-LOD-Crossfade-Metrik.
        this._stampFoliageVisHeights(g, totalH);
        g.computeBoundingBox();
        g.computeBoundingSphere();
        return g;
    }

    // OPAKER KRONEN-KERN: kleine opake Icosphere INNERHALB der Karten-Wolke (CORE_FILL 0.6, die Spitzen
    // verdecken ihn): (a) füllt Durchscheine-Löcher mit dunklem Innen-Grün, (b) schreibt Tiefe → early-Z
    // verwirft verdeckte Hinter-Karten (die Laub-Last ist Overdraw von ~100 DoubleSide-Alpha-Karten).
    // Nur LOD0, opak, kein Schatten. A/B-Toggle `state.foliageOpaqueCore`.
    _buildTreeFoliageCoreGeometry(skeleton) {
        if (skeleton) AnazhRealm._skelettPflicht(skeleton);
        if (!skeleton || !Array.isArray(skeleton.anchors) || skeleton.anchors.length < 3) return null;
        if (typeof THREE === "undefined" || !THREE.IcosahedronGeometry) return null;
        const fo = skeleton.laub;
        if (!fo) return null;
        // Kern NUR für dichte runde Laub-Kronen; am Nadel-Kegel gibt es kaum Overdraw zu sparen, und die
        // Ellipsoid-Mitte pokt durch die dünne Silhouette.
        if (fo.kind === "needleSpray") return null;
        const anchors = skeleton.anchors;
        // Kronen-Schwerpunkt + Bounding-Box (die Kron-Form, damit der Kern Tanne tall-schmal vs Eiche
        // rund-breit folgt statt einer generischen Kugel).
        let cx = 0,
            cy = 0,
            cz = 0,
            minX = Infinity,
            minY = Infinity,
            minZ = Infinity,
            maxX = -Infinity,
            maxY = -Infinity,
            maxZ = -Infinity;
        for (const a of anchors) {
            cx += a.x;
            cy += a.y;
            cz += a.z;
            if (a.x < minX) minX = a.x;
            if (a.y < minY) minY = a.y;
            if (a.z < minZ) minZ = a.z;
            if (a.x > maxX) maxX = a.x;
            if (a.y > maxY) maxY = a.y;
            if (a.z > maxZ) maxZ = a.z;
        }
        const n = anchors.length;
        cx /= n;
        cy /= n;
        cz /= n;
        const baseSize = fo.size * 2.0; // ~Karten-Halb-Reichweite
        // CORE_FILL < 1 → der Kern sitzt INNERHALB der Karten-Spitzen (die Karten reichen bis
        // ~(Anker-Spanne + baseSize)) → die Silhouette-Karten verdecken ihn → kein Heraus-Poken.
        const CORE_FILL = 0.6;
        const rx = Math.max(baseSize * 0.6, (maxX - minX) * 0.5 + baseSize) * CORE_FILL;
        const ry = Math.max(baseSize * 0.6, (maxY - minY) * 0.5 + baseSize) * CORE_FILL;
        const rz = Math.max(baseSize * 0.6, (maxZ - minZ) * 0.5 + baseSize) * CORE_FILL;
        // 80 Tris. NON-INDEXED erzwingen (240 Verts, flach-schattiert) — der Kern ist verdeckt,
        // glatte Normalen sind unnötig; 240 Position-Einträge erfüllen zudem die `mergedHasManyVerts`-
        // Wand (≥100 Verts/Leaf) legitim, ohne einen Test ans Low-Poly-Sonderkind anpassen zu müssen.
        let ico = new THREE.IcosahedronGeometry(1, 1);
        if (ico.getIndex()) {
            const ni = ico.toNonIndexed();
            ico.dispose();
            ico = ni;
        }
        const ip = ico.attributes.position;
        const vCount = ip.count;
        const positions = new Float32Array(vCount * 3);
        const normals = new Float32Array(vCount * 3);
        const colors = new Float32Array(vCount * 3);
        const uvs = new Float32Array(vCount * 2);
        // Kern-Farbe: das DUNKLE Innen-Grün (tiefer Kronen-Schatten) — die instanceColor (per-Spawn)
        // moduliert es wie die Karten, so matcht der Kern den Baum.
        const _kl = this._treeLeafBaseColor(skeleton);
        const cr = _kl[0] * 0.5,
            cg = _kl[1] * 0.62,
            cb = _kl[2] * 0.38;
        for (let i = 0; i < vCount; i++) {
            const ux = ip.getX(i),
                uy = ip.getY(i),
                uz = ip.getZ(i);
            positions[i * 3] = cx + ux * rx;
            positions[i * 3 + 1] = cy + uy * ry;
            positions[i * 3 + 2] = cz + uz * rz;
            let nx = ux / rx,
                ny = uy / ry,
                nz = uz / rz;
            const nl = Math.hypot(nx, ny, nz) || 1;
            normals[i * 3] = nx / nl;
            normals[i * 3 + 1] = ny / nl;
            normals[i * 3 + 2] = nz / nl;
            colors[i * 3] = cr;
            colors[i * 3 + 1] = cg;
            colors[i * 3 + 2] = cb;
            uvs[i * 2] = 0.5;
            uvs[i * 2 + 1] = 0.5;
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        g.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
        g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
        ico.dispose();
        g.computeBoundingBox();
        g.computeBoundingSphere();
        return g;
    }

    // SCHATTEN-ZWILLING: statischer Voll-Caster NUR im Schatten-Pass (SHADOW_TWIN_LAYER); das Anzeige-Laub
    // castet nie → kein Alpha-Test-Schatten-Rauschen. Anders als der Kern: subdividiert (IcoDetail 2),
    // füllt bis nahe die Karten-Spitzen (TWIN_FILL 0.9) und FORM-FOLGEND (Radius je Richtung mischt die
    // Ellipsoid-Hülle mit der echten Anker-Reichweite). Unsichtbar → darf jede Kronenform tragen, auch
    // Koniferen. Deterministisch, kein Math.random.
    _buildTreeShadowTwinGeometry(skeleton) {
        if (skeleton) AnazhRealm._skelettPflicht(skeleton);
        if (!skeleton || !Array.isArray(skeleton.anchors) || skeleton.anchors.length < 3) return null;
        if (typeof THREE === "undefined" || !THREE.IcosahedronGeometry) return null;
        const fo = skeleton.laub;
        if (!fo) return null;
        const anchors = skeleton.anchors;
        let cx = 0,
            cy = 0,
            cz = 0,
            minX = Infinity,
            minY = Infinity,
            minZ = Infinity,
            maxX = -Infinity,
            maxY = -Infinity,
            maxZ = -Infinity;
        for (const a of anchors) {
            cx += a.x;
            cy += a.y;
            cz += a.z;
            if (a.x < minX) minX = a.x;
            if (a.y < minY) minY = a.y;
            if (a.z < minZ) minZ = a.z;
            if (a.x > maxX) maxX = a.x;
            if (a.y > maxY) maxY = a.y;
            if (a.z > maxZ) maxZ = a.z;
        }
        const n = anchors.length;
        cx /= n;
        cy /= n;
        cz /= n;
        const baseSize = fo.size * 2.0; // ~Karten-Halb-Reichweite
        // TWIN_FILL 0.9 (> der Kern-CORE_FILL 0.6): der Zwilling füllt bis nahe die Karten-Spitzen →
        // sein Schatten deckt die volle sichtbare Krone (er ist unsichtbar, darf also groß sein).
        const TWIN_FILL = 0.9;
        const rx = Math.max(baseSize * 0.6, (maxX - minX) * 0.5 + baseSize) * TWIN_FILL;
        const ry = Math.max(baseSize * 0.6, (maxY - minY) * 0.5 + baseSize) * TWIN_FILL;
        const rz = Math.max(baseSize * 0.6, (maxZ - minZ) * 0.5 + baseSize) * TWIN_FILL;
        // IcoDetail 3 = 320 Faces (PolyhedronGeometry subdividiert je Face (detail+1)² = 16 → 20·16 =
        // 320) → non-indexed 960 Verts (≫ die 100-Verts-Wand, „volle Tiefe" = 4× der 80-Tri-Kern).
        let ico = new THREE.IcosahedronGeometry(1, 3);
        if (ico.getIndex()) {
            const ni = ico.toNonIndexed();
            ico.dispose();
            ico = ni;
        }
        const ip = ico.attributes.position;
        const vCount = ip.count;
        const positions = new Float32Array(vCount * 3);
        const normals = new Float32Array(vCount * 3);
        for (let i = 0; i < vCount; i++) {
            let ux = ip.getX(i),
                uy = ip.getY(i),
                uz = ip.getZ(i);
            const ul = Math.hypot(ux, uy, uz) || 1;
            ux /= ul;
            uy /= ul; // Einheits-Richtung d
            uz /= ul;
            // (a) glatte Ellipsoid-Reichweite in Richtung d: 1/|d/r|.
            const ellK = Math.hypot(ux / rx, uy / ry, uz / rz) || 1;
            const ellReach = 1 / ellK;
            // (b) ECHTE Anker-Reichweite in Richtung d (die L1-Silhouette): max_a (a-center)·d, ≥0.
            let anchReach = 0;
            for (const a of anchors) {
                const p = (a.x - cx) * ux + (a.y - cy) * uy + (a.z - cz) * uz;
                if (p > anchReach) anchReach = p;
            }
            anchReach = (anchReach + baseSize) * TWIN_FILL; // Karten reichen ~baseSize über die Anker
            // FORM-FOLGEND: die glatte Hülle mit der Kronen-Lobung mischen (0.5/0.5 → weder klecksig-
            // rund noch zackig-lokal). Der Radius bleibt ≥ einer Mindest-Kugel (kein Kollaps in Löchern).
            const radius = Math.max(baseSize * 0.5, ellReach * 0.5 + anchReach * 0.5);
            positions[i * 3] = cx + ux * radius;
            positions[i * 3 + 1] = cy + uy * radius;
            positions[i * 3 + 2] = cz + uz * radius;
            // Radiale Normale (konvexe Hülle → gute Näherung; nur der Schatten-normalBias liest sie).
            normals[i * 3] = ux;
            normals[i * 3 + 1] = uy;
            normals[i * 3 + 2] = uz;
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        g.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
        ico.dispose();
        g.computeBoundingBox();
        g.computeBoundingSphere();
        return g;
    }

    // Das EINE geteilte, OPAKE Schatten-Zwilling-Material (kein Alpha-Test/vertexColors/useInstanceTint →
    // nur position+normal; Instanz-Feld, nicht serialisiert). Der Zwilling rendert nie im Farb-Pass
    // (SHADOW_TWIN_LAYER); die opake Signatur hält den Schatten solide. Der Zwilling schwingt mit seiner Krone (K19): EIN
    // Stoff je Baum-Gestalt (`baumWind` aus `_skelettWindDaten`, derselbe Wind-Term wie der Wurf-Teil der Foundry-L1), EIN
    // Programm für alle; jeder trägt den Licht-Pool (K11, `_leuchtStoff` im Leuchten, der Wind im positionNode).
    _treeShadowTwinMaterial(baumWind) {
        if (!this._treeShadowTwinMats) this._treeShadowTwinMats = new Map();
        const key = baumWind ? baumWind.ht + "/" + baumWind.delta : "still";
        let m = this._treeShadowTwinMats.get(key);
        if (m) return m;
        m = new THREE.MeshStandardNodeMaterial({ color: 0x2c4a22, roughness: 1, metalness: 0 });
        m.userData.shadowTwin = true; // vor dem Leuchten: der Zwilling zeichnet keine Farbe, er wird nie nass
        this._leuchtStoff(m, null); // jeder beleuchtete Stoff trägt den Licht-Pool (K11)
        this._baumWindStoff(m, "schatten", baumWind || null);
        this._treeShadowTwinMats.set(key, m);
        return m;
    }

    // DIE WIND-DATEN DES WERKSTATT-BAUMS (K19): ht = die Skelett-Höhe (die Vorlage steht in Metern, die Instanz-Skala trägt
    // aH0), δ an der Stamm-Achse (phyto-core `windSchlankheitAchse`, dieselbe Brusthöhe wie die Foundry-Gestalt). null ohne
    // Stamm-Achse: der Baum steht still (sichtbar, nie ein geratener Wert).
    _skelettWindDaten(skel) {
        const ht = skel && Number.isFinite(skel.totalH) && skel.totalH > 0 ? skel.totalH : 0;
        const stamm =
            ht > 0 && Array.isArray(skel.branches)
                ? skel.branches.find((b) => b && b.isTrunk && Array.isArray(b.points))
                : null;
        const delta = stamm ? globalThis.__phytoCore.windSchlankheitAchse(stamm.points, ht, 1) : null;
        return delta > 0 ? { ht: +ht.toFixed(2), delta: +delta.toFixed(4), an: 1 } : null;
    }

    // Baut aus dem Skeleton beide Leaves (bark + foliage) als merged Geometries. Materialien:
    // vertexColors=true + useInstanceTint für laub (Per-Spawn-HSL aus _archInstanceAdd).
    _buildTreeSkeletonLeaves(bp) {
        if (!bp || !bp._skeleton) return null;
        const skel = bp._skeleton;
        // FERNER BAUM (LOD2): EIN camera-facing Billboard-Quad (6 Verts) mit 8-View-Studio-Atlas +
        // Normal-Atlas statt Rinde + Blatt-Karten — durch DENSELBEN Skeleton-Leaf/HISM-Pfad (useInstanceTint,
        // Wind, Atmosphäre, AlphaTest aus der EINEN Material-Quelle). Kein Atlas/Skeleton (headless ohne
        // document) → Karten-LOD2 unten. Toggle `state.treeImpostors` (Default an, `!== false`).
        if ((skel.lodLevel | 0) === 2 && this.state.treeImpostors !== false) {
            const imp = this._buildImpostorLeaf(bp, skel);
            if (imp) return { leaves: [imp] };
        }
        const leaves = [];
        // DER WIND (K19): Höhe und Schlankheit des Skeletts — Rinde, Laub, Kern und Zwilling tragen sie im Stoff
        // (`_baumWindStoff` über `opts.baumWind`), die Welt-Höhe jedes Teils im Stempel aH0: `_stampFoliageVisHeights` trägt
        // die Vorlage, die Instanz-Fassade (`_lodInstanceFacade`, je Slot gestempelt) Vorlage × Instanz-Skala.
        const baumWind = this._skelettWindDaten(skel);
        const totalH = Math.max(1, AnazhRealm._skelettPflicht(skel).totalH);
        // bark-Geometrie (Tubes)
        const barkGeom = this._buildTreeTubeGeometry(skel);
        if (barkGeom) {
            const holzMat = this.state.materials && this.state.materials.holz;
            // `bark:true` weckt die Rinden-Maserung in _buildPbrNodeMaterial (Faser + härte-Risse aus dem holz-Tag).
            // DoubleSide: die Tube-Wicklung macht die Außenflächen back-facing — FrontSide cullte sie (der Stamm las konkav).
            this._stampFoliageVisHeights(barkGeom, totalH);
            const barkMatOpts = {
                vertexColors: true,
                pflanzenStoff: true,
                bark: true,
                side: THREE.DoubleSide,
                baumWind,
            };
            if (holzMat && holzMat.tags) Object.assign(barkMatOpts, { tags: holzMat.tags, stoff: "holz" });
            const barkMat = this._sharedFoliageMaterial(barkMatOpts);
            leaves.push({ geom: barkGeom, mat: barkMat, localMatrix: new THREE.Matrix4() });
        }
        // NAHER BAUM (LOD0): 30-Vert-Superformel-Klingen (`_buildTreeFoliageBladeGeometry`, phyto-core
        // `buildLeafBlades`) tragen das Laub als echte 3D-Geometrie; Nadel-Sprays bleiben Quads (Zelle 3).
        // Toggle `state.foliageBlades` (Default an, `!== false`).
        const _lod0 = (skel.lodLevel | 0) === 0;
        let bladeGeom = null;
        if (_lod0 && this.state.foliageBlades !== false) {
            bladeGeom = this._buildTreeFoliageBladeGeometry(skel);
        }
        // foliage-Geometrie (Cards) — bei aktiven Klingen nur noch die Nadel-Blätter.
        const foliageGeom = this._buildTreeFoliageCardGeometry(skel, { skipBroadleaf: !!bladeGeom });
        if (foliageGeom || bladeGeom) {
            const laubMat = this.state.materials && this.state.materials.laub;
            // DoubleSide: ein Blatt ist von BEIDEN Seiten sichtbar — mit FrontSide wurden die äußeren Karten
            // back-face-gecullt und die Krone las sparse.
            const foliageMatOpts = {
                vertexColors: true,
                useInstanceTint: true,
                pflanzenStoff: true,
                foliageLeaf: true, // Ω-O14: weiche Blatt-Alpha-Maske (alphaTest) statt harter Karte
                side: THREE.DoubleSide,
                baumWind,
            };
            if (laubMat && laubMat.tags) Object.assign(foliageMatOpts, { tags: laubMat.tags, stoff: "laub" });
            // Klingen-Material: DIESELBE Opts-Signatur + `foliageBlade` → eigenes geteiltes
            // Singleton, das den Atlas-Sample überspringt (die Klinge IST Geometrie, alpha=1;
            // alphaTest bleibt fürs Dither-Crossfade am L0→L1-Band).
            let bladeLeaf = null;
            if (bladeGeom) {
                const bladeMat = this._sharedFoliageMaterial(Object.assign({}, foliageMatOpts, { foliageBlade: true }));
                bladeLeaf = { geom: bladeGeom, mat: bladeMat, localMatrix: new THREE.Matrix4() };
            }
            const foliageMat = foliageGeom ? this._sharedFoliageMaterial(foliageMatOpts) : null;
            const cardLeaf = foliageGeom
                ? { geom: foliageGeom, mat: foliageMat, localMatrix: new THREE.Matrix4() }
                : null;
            // OPAKER KRONEN-KERN (nur LOD0): füllt Löcher + schreibt Tiefe → early-Z (Toggle
            // `state.foliageOpaqueCore`; EIN geteiltes Singleton-Material, eigene Opts-Signatur → eigene Gruppe).
            // DREI Rollen durch DENSELBEN Leaf-/HISM-Pfad (castShadow/shadowTwin sind Leaf-Felder): cards
            // (Anzeige-Laub) und core (Füller, Layer 0) casten NICHT; der twin ist der opake, form-folgende
            // Schatten-Caster auf SHADOW_TWIN_LAYER. Toggle `state.foliageShadowTwin` (Default an).
            let coreLeaf = null;
            if (this.state.foliageOpaqueCore !== false && (skel.lodLevel | 0) === 0) {
                const coreGeom = this._buildTreeFoliageCoreGeometry(skel);
                if (coreGeom) {
                    this._stampFoliageVisHeights(coreGeom, totalH);
                    const coreMat = this._sharedFoliageMaterial({
                        vertexColors: true,
                        useInstanceTint: true,
                        pflanzenStoff: true,
                        baumWind,
                    });
                    coreLeaf = {
                        geom: coreGeom,
                        mat: coreMat,
                        localMatrix: new THREE.Matrix4(),
                        castShadow: false, // V18.389 — reine Anzeige (der twin castet); early-Z bleibt
                    };
                }
            }
            // Der Zwilling (aus der Anker-Wolke) trägt L0 UND L1 — beide werfen Schatten, sonst würfe die
            // L1-Kartenwolke Alpha-Test-Schatten. Karten/Klingen bleiben über die Twin-Existenz stumm; der
            // sichtbare Kern bleibt L0-only.
            let twinLeaf = null;
            if (this.state.foliageShadowTwin !== false && (skel.lodLevel | 0) <= 1) {
                const twinGeom = this._buildTreeShadowTwinGeometry(skel);
                if (twinGeom) this._stampFoliageVisHeights(twinGeom, totalH);
                const twinMat = twinGeom && this._treeShadowTwinMaterial(baumWind);
                if (twinGeom && twinMat) {
                    twinLeaf = {
                        geom: twinGeom,
                        mat: twinMat,
                        localMatrix: new THREE.Matrix4(),
                        castShadow: true, // der EINZIGE Kronen-Caster
                        shadowTwin: true, // → _archInstanceGroupFor legt ihn auf SHADOW_TWIN_LAYER
                    };
                }
            }
            // V18.389 — die Karten/Klingen casten nur, wenn KEIN Zwilling sie trägt (sonst bleibt
            // der Laub-Schatten = kein Regress bei Toggle aus). Reihenfolge bark → blade → card →
            // core → twin (Leaf-Index-Stabilität für _archInstanceGroupFor/instSlots).
            if (twinLeaf) {
                if (cardLeaf) cardLeaf.castShadow = false;
                if (bladeLeaf) bladeLeaf.castShadow = false;
            }
            if (bladeLeaf) leaves.push(bladeLeaf);
            if (cardLeaf) leaves.push(cardLeaf);
            if (coreLeaf) leaves.push(coreLeaf);
            if (twinLeaf) leaves.push(twinLeaf);
        }
        if (leaves.length === 0) return null;
        return { leaves };
    }
    // DIE GESTALT DES ORTS (K20), das EINE Gesetz und das EINE Gedächtnis für jeden Baum mit Lage — den Eintrag (auch den
    // geladenen und den gesetzten, `_foundryGestaltFor`) und die Streu-Zelle (`_scatterFoundrySeed`): der Baum am Ort (x, z)
    // mit der eigenen Krone T (FOREST.crown × Größe, m) fragt das Wald-Gesetz (`_forestStehtFrei`), der Same wählt danach
    // seinen Eimer (`_foundryGestaltSame`). Gemerkt je Ort, Krone, Same und Art am Stand jeder Eingabe des Urteils: dem
    // Stand des Wald-Gesetzes (`_forestDartStand`: Same, Buch, Hydrosphäre) und dem der Grundrisse am Ort — das Gedächtnis
    // liegt in Eimern von `ORT_SAME_EIMER` m, ein Grundriss fällt nur in den Eimern seiner Reichweite (`_grundrissFaellt`).
    // Vor dem Worldgen wartet die Gestalt (null, nie gemerkt) — für jeden Leser gleich.
    // `merk` (optional, der Eintrag `_foundryGestaltFor`): bekommt Karte, Eimer-Schlüssel, Eimer und Schlüssel der Antwort — der
    // Eintrag trägt ihren ORT in diesem EINEN Gedächtnis (nie ihren Wert), solange derselbe Eimer in derselben Karte liegt
    // (`_ortSameKarte`), und liest die Antwort dort, ohne den Schlüssel aus fünf Zahlen neu zu bauen.
    // Ohne Solitär wählt der Ort nichts (`_ortWaehlt`): der Same bleibt — vor Schlüssel und Gedächtnis (w4-b-streu).
    _ortGestaltSame(x, z, T, seed, preset, merk) {
        if (!AnazhRealm._ortWaehlt(preset)) return seed >>> 0;
        const seedInt = this._forestSeedInt();
        const karte = this._ortSameKarte();
        const B = AnazhRealm.ORT_SAME_EIMER;
        const ek = Math.floor(x / B) + "," + Math.floor(z / B);
        let eimer = karte.get(ek);
        const k = x + "," + z + "," + T + "," + seed + "," + preset;
        const hat = eimer ? eimer.get(k) : undefined;
        if (merk) [merk.karte, merk.ek, merk.eimer, merk.k] = [karte, ek, eimer, k];
        if (hat !== undefined) return hat;
        let wartet = false;
        const same = this._foundryGestaltSame(seed, preset, () => {
            if (!(T > 0)) return false;
            // die Wahrheit des Gesetzes und der Plan des Walds um den Ort (`_waldPlanSteht`, K69): fehlt eins, wartet sie
            if (!this._forestGesetzWahr()) {
                wartet = true;
                return false;
            }
            // fehlt der Plan, bestellt ihn die Frage in der EINEN Schlange des Walds (ihr Rechner ist der Wald-Faden, K60-3);
            // wer warten kann (die Streu-Scheibe), wartet benannt auf die Zellen des Kastens um den Ort (`_waldPlanZusage`)
            if (!this._waldPlanSteht(x, z)) {
                wartet = true;
                if (this._zusagenSammler) this._wartetAuf(this._waldPlanZusage(x, z));
                return false;
            }
            return this._forestStehtFrei(x, z, T, (gx, gz) => this._forestCellDarts(gx, gz, seedInt));
        });
        if (wartet) return null;
        if (!eimer) this._ortSame.set(ek, (eimer = new Map()));
        eimer.set(k, same);
        this._ortSameN = (this._ortSameN | 0) + 1;
        // räumte die Frage die Karte (ein Grundriss, der Stand des Walds), liegt dieser Eimer nicht mehr in ihr: der Eintrag
        // fragt beim nächsten Ruf neu
        if (merk) [merk.karte, merk.eimer] = [this._ortSame, eimer];
        return same;
    }
    // DIE KARTE DER GESTALT DES ORTS am Stand des Walds (`_forestDartStand`): ein neuer Stand (oder ein übervolles Gedächtnis)
    // legt eine neue an — ihre Identität ist ihr Stand für jeden, der eine Antwort am Eintrag trägt (`_foundryGestaltFor`).
    _ortSameKarte() {
        const stand = this._forestDartStand(this._forestSeedInt());
        if (this._ortSameStand !== stand || !this._ortSame || this._ortSameN > 16384) {
            this._ortSame = new Map();
            this._ortSameN = 0;
            this._ortSameStand = stand;
        }
        return this._ortSame;
    }

    // DER BAUM STEHT FREI (K20, der Waldmantel laub-kante-4): die Richtungen der stehenden Bäume des Wald-Gesetzes (der Bestand
    // seiner Zellen, `_forestCellDarts`: das Urteil der Kronen-Schüchternheit trägt jeder Dart dort, phyto-core `forestStehende`)
    // näher als phyto-core FREISTAND.abstand × die Summe der Kronen (T eigene Krone in m; der Baum an derselben Stelle ist er
    // selbst) lassen ihm Licht von der Seite — eine Lücke von mindestens FREISTAND.seite (phyto-core `forestSeitenlicht`): der
    // Solitär (kein Nachbar) und der Baum am Trauf (offen zur Wiese) tragen ihre Krone tief. Die Nachbarn reichen
    // ±4 Zellen (48 m trägt 2 × (6 + 18) m: Eiche neben dem größten Mammut). Mess-Wiese 12.10.: der Bestand steht bei
    // 1,2–1,5 × der Kronen-Summe, frei steht jeder sechste bis siebte Baum. Ein Nachbar steht nur, wo ihn auch der Pflanz-Gang
    // setzt (`_enqueueVegetationSpawn`): die Wildnis trägt seinen Ort (`_wildnisTraegt`) und die Wand des Orts lässt ihn durch
    // (`_ortWand` fragt nur den Grundriss; den Wagen fragt sie nicht, er fährt, und das Wasser des Gesetzes trägt schon
    // der Dart) — der Wurf im Haus stand nie (gate:fernwald F: die Eiche neben einem Haus über ihrem einzigen Nachbarn
    // blieb Bestand). Wer die Antwort merkt, merkt sie am Stand der Grundrisse (`_grundrissStand`).
    // ZWEI STÄNDE, ZWEI GEDÄCHTNISSE (K60): die stehenden Nachbarn im Freistand-Kreis sind eine Funktion des Orts am Stand des
    // Walds — gemerkt am Dart-Gedächtnis dieses Stands (`_forestDartMemo`, nur über der Wahrheit des Gesetzes); Wildnis und
    // Wand fragt jede Antwort neu (wenige Nachbarn, je eine Gitter-Frage). Eine neue Fläche eines Grundrisses (je Haus des
    // Dorfs) fragt so nur die Wand, nie wieder 81 Zellen.
    // DIE FRAGE LIEST IHREN KASTEN EINMAL (w4-ankunft-2): die Zellen der Antwort (±4 um den Ort) holt sie je Zelle einmal
    // (`_forestKastenLeser`), und eine Zelle, deren Kasten weiter liegt als der Freistand-Abstand mit ihrer größten Krone
    // (`_forestKroneMax`), liest sie nicht — kein Dart von ihr trägt die Antwort (jeder Dart liegt in seiner Zelle, phyto-core
    // `planForestCell`). Dieselbe Antwort; bis hierher las jede Frage 81 Zellen und jedes Urteil seine 25 neu (swiftshader kalt
    // bis zum Bild `_forestStehtFrei` 2,4–3,1 s, `_forestCellDarts` 0,7–0,9 s). Jeder Dart der Zelle STEHT (w4-b-pflanzen): bis
    // dahin urteilte die Frage jeden geborenen Nachbarn im Freistand-Kreis selbst (`_forestDartSteht`, ±6 Zellen um den Ort).
    _forestStehtFrei(x, z, T, cellDarts) {
        const core = typeof globalThis !== "undefined" ? globalThis.__phytoCore : null;
        const FS = core && core.FREISTAND;
        if (!FS || !(FS.abstand > 0) || !(FS.seite > 0) || typeof core.forestSeitenlicht !== "function")
            return AnazhRealm._kernPflichtBruch("phyto:FREISTAND.seite");
        let memo = null;
        if (this._forestGesetzWahr()) {
            if (this._freistandMemoVon !== this._forestDartMemo || !this._freistandMemo) {
                this._freistandMemo = new Map();
                this._freistandMemoVon = this._forestDartMemo;
            }
            memo = this._freistandMemo;
        }
        const key = x + "," + z + "," + T;
        let nah = memo ? memo.get(key) : undefined;
        if (!nah) {
            nah = [];
            const CELL = AnazhRealm.FOREST.cell;
            const gx = Math.floor(x / CELL);
            const gz = Math.floor(z / CELL);
            const zelle = this._forestKastenLeser(cellDarts);
            for (let ax = -4; ax <= 4; ax++) {
                const x0 = (gx + ax) * CELL;
                const bx = x < x0 ? x0 - x : x > x0 + CELL ? x - x0 - CELL : 0;
                for (let az = -4; az <= 4; az++) {
                    const nb = zelle(gx + ax, gz + az);
                    if (!nb.length) continue;
                    const z0 = (gz + az) * CELL;
                    const bz = z < z0 ? z0 - z : z > z0 + CELL ? z - z0 - CELL : 0;
                    const rand = FS.abstand * (T + this._forestKroneMax(nb));
                    if (bx * bx + bz * bz >= rand * rand) continue;
                    for (let k = 0; k < nb.length; k++) {
                        const o = nb[k];
                        if (o.alter) continue; // der Unterstand nimmt dem Dach kein Licht (phyto-core `forestSchicht`)
                        const r = FS.abstand * (T + o.T);
                        const dx = o.x - x;
                        const dz = o.z - z;
                        const d2 = dx * dx + dz * dz;
                        if (d2 < 1e-6 || d2 >= r * r) continue;
                        nah.push(o);
                    }
                }
            }
            if (memo) {
                if (memo.size >= 16384) memo.clear(); // bounded — die Front ist lokal
                memo.set(key, nah);
            }
        }
        // das Seitenlicht über ALLE Nachbarn des Kreises reicht schon: kein Nachbar kann es nehmen (Wildnis und Wand nehmen
        // nur Nachbarn fort) — ohne eine Frage an Wildnis und Wand
        const winkel = nah.map((o) => Math.atan2(o.z - z, o.x - x));
        if (core.forestSeitenlicht(winkel) >= FS.seite) return true;
        const stehen = [];
        for (let k = 0; k < nah.length; k++) {
            const o = nah[k];
            if (!this._wildnisTraegt(o.x, o.z)) continue;
            if (!this._ortWand(o.sp, { x: o.x, y: o.surfaceY + 0.5, z: o.z }, { scale: o.s })) stehen.push(winkel[k]);
        }
        return core.forestSeitenlicht(stehen) >= FS.seite;
    }
    // Der Leser der Zellen für die Fragen des Freistands (±4): jedes Feld, das das
    // Dart-Gedächtnis trägt, merkt er unter der Zahl seiner Zelle (`_grundrissSchluessel`), solange dasselbe Gedächtnis ohne
    // Fall steht (`_forestDartFall`) — die nächste Frage nebenan liest ihre Zellen ohne Namen aus Text; ein vorläufiges Feld
    // oder eines, das das Gedächtnis nicht trägt, holt er jedes Mal neu bei `cellDarts`.
    _forestKastenLeser(cellDarts) {
        const memo = this._forestDartMemo;
        const fall = this._forestDartFall | 0;
        let K = this._forestKasten;
        if (!K || K.memo !== memo || K.fall !== fall || K.felder.size > 16384)
            K = this._forestKasten = { memo, fall, felder: new Map() };
        return (cx, cz) => {
            const k = AnazhRealm._grundrissSchluessel(cx, cz);
            let a = K.felder.get(k);
            if (a !== undefined) return a;
            a = cellDarts(cx, cz);
            if (memo && this._forestDartMemo === memo && memo.get(cx + "," + cz) === a) K.felder.set(k, a);
            return a;
        };
    }
    // Die größte Krone der Darts einer Zelle (T in m) — gemerkt am Feld der Zelle, solange es im Dart-Gedächtnis lebt (die Darts
    // eines Felds wechseln nie; ein vorläufiges Feld zählt jedes Mal). Eine Krone ohne Maß hält die Zelle in Reichweite (∞).
    _forestKroneMax(nb) {
        const M = nb.vorlaeufig ? null : this._forestKroneMemo || (this._forestKroneMemo = new WeakMap());
        let t = M ? M.get(nb) : undefined;
        if (t !== undefined) return t;
        t = 0;
        for (let k = 0; k < nb.length; k++) {
            const T = nb[k].T;
            if (!Number.isFinite(T)) {
                t = Infinity;
                break;
            }
            if (T > t) t = T;
        }
        if (M) M.set(nb, t);
        return t;
    }

    // Der Dart `d` wird Baum (`_forestPlantChunk`, `_waldNachwuchs`): ein ECHTER Architektur-Eintrag (spawnArchitecture über
    // _enqueueVegetationSpawn) → harvestbar, kollidierbar, getaggt, LOD. Gespawnt wird die BASIS-Art (`d.sp`) + der Varianten-
    // Index explizit, nie über `_growTreeBlueprintForSpawn` (baut ~170k-Geometrie eager). Der Render wählt die Quelle (Foundry,
    // ohne Studio lazy `_buildVariantLODs`); die LOD-Identität (`_lodSpecies`/`_lodVariantIndex`) reist durch die Spawn-Opts —
    // ohne sie kein L0/L1/L2/Impostor. IM ALTER SEINES ORTS (stoffe.K5#2, `_baumAlter`): der Jungwuchs (alter < 1) steht in
    // `alter` × seiner Größe, gekappt auf das Maß der Kohorte (`SUKZESSION.kappe`), und trägt seine Gestalt als Prägung (`studioOv.alter`, phyto-core `treeParams(…, alter)` im
    // Foundry-Pfad — Körper, Karte und der gefühlte Baum aus EINER Ableitung, ihr ov-Hash trennt sie vom gewachsenen); kein
    // Sonder-Sämling. DIE SCHICHT DES BESTANDS (phyto-core `forestSchicht`, `d.alter` < 1: Zwischen- und Unterstand unter dem
    // Schirm des Dachs) ist keine Prägung: der beherrschte Baum trägt die Gestalt seiner Art in der Größe seiner Schicht (die
    // Krone T·alter des Plans IST die Krone der skalierten Gestalt) — eine Instanz im Satz seiner Art, nie ein eigener Satz.
    // Bis w16-wald-innen-pm prägte die Schicht `studioOv.alter`: je Art × Gestalt drei Sätze, am Dorf-Spawn 5 → 14 Sätze binnen
    // 60 m, die Befehle 71 → 129 (OMEN vp-0611h). Die Größe der Schicht trägt der Plan (`d.s` des Abbilds, phyto-core
    // `forestStehende`, nie unter der Skala-Grenze FOREST_PACK.groesse) — bis w20-wald-kosten rechnete der Wirt sie selbst,
    // min(d.s, kappe) × alter: 96 % des Unterstands unter 0,55, ein Dart über 1 kleiner, als seine Krone im Plan stand. Die
    // Krone streut Laub, sobald der
    // Baum als Eintrag steht (`spawnArchitecture`, Radius = die Kronen-Schüchternheit `_kronenRadiusFuer`) — nie schon beim
    // Wurf. Die Scatter-Cell im Lookup REGISTRIEREN (species + variantIndex → der V18.221-Ω-H-Resolver mappt die Cell auf die
    // reale Form) + den „tree"-Zähler ERHÖHEN (Cap-Wand).
    // DIE PRÄGUNG DES WALD-BAUMS (karte2.leben.pflanzen.lebenslauf): der Jungwuchs seines Orts (`alter` < 1, `_baumAlter`) trägt
    // sein Alter, der gewachsene Dart die Stufe seines Alters aus der Tafel seiner Art (phyto-core `forestAlterStufe` über seine
    // Größe `d.s`: jung · die Vorlage · alt) — EINE Hand für den nahen Baum (`_waldDartSetzen`), die Krone des Felds
    // (`_kronenFeldKarte`) und den Nachwuchs, der den stehenden Baum gegen sie misst. Je Art und Stufe EIN Objekt (der Satz
    // teilt sich, `_studioOvHash` merkt es einmal); undefined = die Vorlage.
    _waldPraegung(d, alter) {
        if (alter < 1) return { alter };
        const st = globalThis.__phytoCore.forestAlterStufe(d.sp, d.s);
        if (st === 1) return undefined;
        const M = this._waldPraegungMemo || (this._waldPraegungMemo = new Map());
        const k = d.sp + "|" + st;
        let ov = M.get(k);
        if (!ov) M.set(k, (ov = Object.freeze({ alter: st })));
        return ov;
    }
    _waldDartSetzen(d, alter, vor = null) {
        const worldSeed = AnazhRealm._saatJe(this);
        const regionSeed = `${worldSeed}|${d.sp}|${Math.floor(d.x / 256)},${Math.floor(d.z / 256)}`;
        const variantIndex =
            typeof this._treeVariantIndexFor === "function" ? this._treeVariantIndexFor(d.sp, regionSeed) : 0;
        this._enqueueVegetationSpawn(
            d.sp,
            { x: d.x, y: d.surfaceY + 0.5, z: d.z },
            Object.assign(
                {
                    seed: d.seed,
                    silent: true,
                    scale: alter < 1 ? Math.min(d.s, AnazhRealm.SUKZESSION.kappe) * alter : d.s,
                    rotationY: d.rotY,
                    _lodSpecies: d.sp,
                    _lodVariantIndex: variantIndex,
                    _waldDart: true, // die Herkunft: ein Dart des Wald-Plans (der Bestand folgt ihm, `_waldNachwuchs`)
                },
                d.alter < 1 ? { _schicht: d.alter } : null, // die Schicht am Eintrag (`entry._schicht`): die Leser des Unterstands
                // die Stange im Brand trägt ihre Prägung (`BRAND.stange`, `_baumGestalt`), sonst die Stufe des Alters
                ((ov) => (ov ? { studioOv: ov } : null))(d.praegung || this._waldPraegung(d, alter)),
                // der Baum im Brand: sein Ton je Instanz (`_baumGestalt`), am Schlüssel seiner Art — die Stange auf der Borke
                d.brandTon
                    ? Object.assign(
                          { tintH: d.brandTon[0], tintS: d.brandTon[1], tintV: d.brandTon[2] },
                          d.tonBorke === true ? { _tonBorke: true } : null
                      )
                    : null,
                d.liegt ? { _liegt: d.liegt } : null, // der liegende Stamm (`_baumLiegt`): sein Kipp um den Fuß
                vor ? { _vorgaenger: vor } : null // der stehende Baum, den er ablöst (`_baumAbloesen`)
            )
        );
        if (this._scatterRegisterCell) this._scatterRegisterCell(d.x, d.z, "tree", d.sp, variantIndex);
        if (this._scatterIncrementCounter) this._scatterIncrementCounter("tree");
    }

    // DIE ABLÖSUNG DES BAUMS (Satz 8: nach dem Sprung der Uhr steht die Welt im ersten Bild wie kalt geladen — nie „ohne Bild“): der
    // Baum, den `_waldNachwuchs` in einem neuen Alter setzt, löst den stehenden erst ab, wenn er selbst einen Leib hat
    // (`_archIsRendered`) oder der alte keinen trug; fällt der neue vorher (der Plan nahm ihn), fällt der alte mit ihm. Je Takt
    // der Culling (1 Hz) und nur, solange eine Ablösung offen ist. DER NERV (phyto-wald SUKZESSION.leibHaelt): ein alter Baum mit
    // Leib, der fiel, ohne dass ein neuer mit Leib an seiner Stelle stand, ist ein Loch im Bild.
    _baumAbloesen() {
        const A = this._abloesung;
        if (!A || !A.length) return;
        const L = new Set(this.state.architectures);
        let [ohne, k] = [0, 0];
        for (const x of A) {
            const neuDa = !!x.neu && L.has(x.neu);
            const vorLeib = L.has(x.vor) && this._archIsRendered(x.vor);
            if (neuDa && vorLeib && !this._archIsRendered(x.neu)) {
                A[k++] = x;
                continue;
            }
            // (ein Nachfolger, der selbst abgelöst wurde, reichte seinen Platz weiter — kein Loch)
            if (vorLeib && !(neuDa && this._archIsRendered(x.neu)) && !(x.neu && x.neu._abgeloest)) ohne++;
            this.removeArchitecture(x.vor, { still: true });
        }
        const n = A.length;
        A.length = k;
        const SK = globalThis.__phytoCore.SUKZESSION;
        const b = typeof SK.leibHaelt === "function" ? SK.leibHaelt(ohne, n) : null;
        if (b) this._bruchMelden(`${b} · Täter stamm/vegetation-baum.js _baumAbloesen`);
    }

    // DER SAUM RÄUMT (w20-wald-kosten): kam oder ging der Rand eines Orts `r` [x, z, rand] (`_erdbauWirkt`), folgt der gepflanzte
    // Wald im Saum (Rand + phyto-core `bestand.saum`) seinem neuen Plan — je gepflanztem Chunk, der den Kreis berührt, EIN Kasten
    // des Nachwuchses (`_waldNachwuchs`: er wartet auf den Plan, nimmt die Bäume ohne Dart, setzt die neuen). Liegt der Erdbau im
    // Vorlauf, bevor der Chunk pflanzt, pflanzt der Chunk selbst am neuen Plan; der Kasten trägt den Ort, der NACH der Pflanzung
    // kam (der Sprung, der Akt, der Reload am Ort). → die Zahl der Kästen
    // DER SAUM IST DAS LAND (A157, Fund bach10 16.12.): der Plan wechselt im ganzen Land der Rodung des Orts (phyto-core
    // `rodungReichweite`), also wächst der Wald dort nach — bis hier nur in rand + saum, und die Bäume über Dorf und Feldern blieben.
    // Der Ort steht in der Liste des letzten Falls (er kam) oder der davor (er ging, `_forestDartsFallen`).
    _saumRaeumen(r) {
        const P = this.state.voxelPopulatedChunks;
        if (!P || !P.size) return 0;
        const o = [this._waldFallOrte, this._waldFallVorher]
            .flatMap((l) => l || [])
            .find((q) => q[0] === r[0] && q[1] === r[1] && q[3] === r[2]);
        if (!o)
            throw new Error(
                `_saumRaeumen: der Rand ${r[0]}/${r[1]} steht in keiner Liste des Falls (_forestDartsFallen)`
            );
        const w = globalThis.__phytoCore.rodungReichweite(o);
        const { span } = this._voxelChunkConfig();
        let n = 0;
        for (const ck of P) {
            const i = ck.indexOf(",");
            const [x0, z0] = [Number(ck.slice(0, i)) * span, Number(ck.slice(i + 1)) * span];
            const dx = Math.max(x0 - r[0], 0, r[0] - x0 - span);
            const dz = Math.max(z0 - r[1], 0, r[1] - z0 - span);
            if (dx * dx + dz * dz > w * w) continue;
            this._waldNachwuchs(x0, z0, x0 + span, z0 + span);
            n++;
        }
        return n;
    }

    // DER JUNGWUCHS DES WALDS AM ORT (stoffe.K5#2): eine Tat wechselte die Stufe ihrer Sukzession (`_sukzessionMalen`, die
    // Heilung) — jeder stehende Dart des Walds im Kasten x0…x1 · z0…z1 eines gepflanzten Chunks trägt danach den Baum im Alter
    // seines Orts (`_baumAlter`): der Brand nimmt die Bäume seiner Narbe, der Stubben treibt den Sämling, der Jungwuchs wächst
    // Stufe um Stufe, die Heilung stellt den gewachsenen. Steht der Baum in seinem Alter, bleibt er; sonst fällt er still und
    // der neue tritt ein. Ein Chunk ohne Plan oder Saat pflanzt selbst im Alter seiner Orte (`_forestPlantChunk`).
    // DER BESTAND IST DER PLAN (w20-wald-kosten): ein Baum des Walds (die Herkunft `_waldDart`: nur `_waldDartSetzen` wirft ihn —
    // nie die Streu-Promotion, der Hof-Baum eines Orts, das Werk) im Kasten, dessen Dart der Plan nicht mehr trägt, fällt still —
    // der Saum am Siedlungsrand (`_saumRaeumen`: ein Ort kam nach der Pflanzung seines Chunks) nimmt so die Bäume, die er nicht
    // mehr gebiert. Bis hierher setzte der Kasten nur, was der Plan trug; ohne geänderten Plan (Brand, Fällen) bleibt jeder Baum.
    // → die Zahl der Wechsel.
    _waldNachwuchs(x0, z0, x1, z1) {
        const st = this.state;
        if (!st.scene || !st.blueprints || !st.voxelPopulatedChunks || !this._forestGesetzWahr()) return 0;
        const C = AnazhRealm.FOREST.cell;
        const [ga, ha, gb, hb] = [Math.floor(x0 / C), Math.floor(z0 / C), Math.floor(x1 / C), Math.floor(z1 / C)];
        const { span } = this._voxelChunkConfig();
        const gepflanzt = (x, z) => {
            const ck = Math.floor(x / span) + "," + Math.floor(z / span);
            return (
                st.voxelPopulatedChunks.has(ck) &&
                !(this._saatOffen && this._saatOffen.has(ck)) &&
                !(this._waldPflanzWarten && this._waldPflanzWarten.has(ck))
            );
        };
        // nur, wo ein Chunk gepflanzt steht — fern bestellt der Kasten keinen Plan (der Chunk pflanzt, wenn er kommt)
        if (![x0, x1].some((x) => [z0, z1].some((z) => gepflanzt(x, z)))) return 0;
        const seedInt = this._forestSeedInt();
        this._forestDartStand(seedInt);
        // fehlt der Plan (ein neuer Stand des Walds: der Regen hob die Hydrosphäre), wartet der Kasten in der Schlange des Walds
        // (`_tickWaldPlan`) — nie still verworfen: die Bäume der Narbe kehrten sonst nie zurück
        if (!this._waldPlanKasten(ga - 2, ha - 2, gb + 2, hb + 2)) {
            (this._waldNachwuchsWarten || (this._waldNachwuchsWarten = new Map())).set([x0, z0, x1, z1].join(), [
                x0,
                z0,
                x1,
                z1,
            ]);
            return 0;
        }
        // die Bäume, die im Kasten stehen (die Nachbarschaft des Bestands, `_blockerUmPlatz`: der Kasten kostet seine Plätze,
        // nie den Bestand der Welt) oder in der Pflanz-Schlange warten (ihr Wurf), je Dart-Ort (binnen 5 cm)
        const imKasten = (p) => p && p.x >= x0 - 1 && p.x < x1 + 1 && p.z >= z0 - 1 && p.z < z1 + 1;
        const Q = st.pendingVegSpawns || [];
        const nah = this._blockerUmPlatz((x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2 + 1, []);
        const steht = [
            ...nah.filter((e) => e && e._lodSpecies && !e._abgeloest && imKasten(e.position)),
            ...Q.filter((q) => q.opts && q.opts._lodSpecies && imKasten(q.position)),
        ];
        // je Dart-Ort binnen 5 cm: das Raster der Bäume in 10 cm (die Nachbar-Felder tragen die Kante), nie je Dart alle
        const raster = new Map();
        const rk = (ix, iz) => ix * 1048576 + iz;
        for (const e of steht) {
            const k = rk(Math.round(e.position.x * 10), Math.round(e.position.z * 10));
            const l = raster.get(k);
            if (l) l.push(e);
            else raster.set(k, [e]);
        }
        const am = (d) => {
            const [ix, iz] = [Math.round(d.x * 10), Math.round(d.z * 10)];
            for (let a = -1; a <= 1; a++)
                for (let b = -1; b <= 1; b++)
                    for (const e of raster.get(rk(ix + a, iz + b)) || [])
                        if (Math.hypot(e.position.x - d.x, e.position.z - d.z) < 0.05) return e;
            return undefined;
        };
        const [zelle, fd] = [this._brandZellen(), this._effectiveFoliageDensity()];
        const getragen = new Set(); // die Bäume, deren Dart der Plan trägt (auch die der Kappung des Reglers)
        let n = 0;
        for (let gz = ha; gz <= hb; gz++)
            for (let gx = ga; gx <= gb; gx++)
                for (const d of this._forestCellDarts(gx, gz, seedInt)) {
                    if (d.x < x0 || d.x >= x1 || d.z < z0 || d.z >= z1 || !gepflanzt(d.x, d.z)) continue;
                    const e = am(d);
                    if (e) getragen.add(e);
                    // der liegende Stamm des Darts (`_baumLiegt`, sein Fuß 0,6 m in Fallrichtung): Funktion der Uhr seit dem Brand —
                    // fällt er, kommt er; trägt er den falschen Ton (Kohle -> Silber), tauscht er; steht der Baum wieder, geht er
                    const eL0 = am(this._liegtOrt(d));
                    const eL = eL0 && (eL0._rideTerrainPitch || (eL0.opts && eL0.opts._liegt)) ? eL0 : undefined;
                    if (eL) getragen.add(eL);
                    const lg = fd < 1 && d.keep >= fd ? null : this._baumLiegt(d, zelle);
                    const hL = eL ? (eL.opts ? eL.opts.tintH : eL.tintH) : null;
                    // der Schlüssel trägt Ton UND Gestalt: ein Stamm ohne Ton auf der Borke (`_tonBorke`) ist der alte
                    const gleich = !!(
                        eL &&
                        lg &&
                        hL === lg.brandTon[0] &&
                        (eL.opts ? eL.opts._tonBorke : eL._tonBorke) === true
                    );
                    if (eL && !gleich) {
                        if (eL.opts) Q.splice(Q.indexOf(eL), 1);
                        else this.removeArchitecture(eL, { still: true });
                    }
                    if (lg && !gleich) this._waldDartSetzen(lg, 1);
                    if (fd < 1 && d.keep >= fd) continue;
                    // die Gestalt des Orts (_baumGestalt: Alter, Ton im Brand; die Schicht trägt nur die Größe)
                    const g = this._baumGestalt(d, zelle);
                    const alter = g ? (g === d ? 1 : g.ortAlter) : 0;
                    const ov = e && (e.studioOv || (e.opts && e.opts.studioOv));
                    const soll = g ? this._waldPraegung(g, alter) : null;
                    // der Ton des Brands IST seine Kennung am Eintrag (`BRAND.ton`; die Tönung der Saat liegt nie über 1,08)
                    const T = AnazhRealm.BRAND.ton;
                    const ton = (h) => [T.rot[0], T.schwarz[0], T.silber[0]].indexOf(h);
                    // die Gestalt im Schlüssel: das Alter der Prägung oder die kahle Stange im Brand (`BRAND.stange`)
                    const S = AnazhRealm.BRAND.stange;
                    const gestalt = (o) =>
                        o ? o.alter || (o.crownBase === S.crownBase && o.trop === S.trop ? "stange" : 1) : 1;
                    const ist = e ? gestalt(ov) + "|" + ton(e.opts ? e.opts.tintH : e.tintH) : "";
                    if (ist === (g ? gestalt(g.praegung || soll) + "|" + ton(g.brandTon && g.brandTon[0]) : ""))
                        continue;
                    // DER LEIB BLEIBT, BIS DER NEUE STEHT (Satz 8, Koordinator 15.12.: „nie ohne Bild“): der stehende Baum
                    // trägt seinen Platz, bis der Baum des neuen Alters einen Leib hat (`_baumAbloesen`); bis hier fiel er im
                    // Sprung sofort, und 7 von 17 Bäumen in 12 m standen 10,4 s ohne Bild (OMEN, --jahre 10)
                    // (ein wartender Wurf reicht den Baum, den er ablösen sollte, an seinen Nachfolger weiter)
                    const vor = e && e.opts ? e.opts._vorgaenger || null : e || null;
                    if (e && e.opts) Q.splice(Q.indexOf(e), 1);
                    if (vor && !g) this.removeArchitecture(vor, { still: true });
                    else if (vor) vor._abgeloest = true;
                    if (g) this._waldDartSetzen(g, alter, vor);
                    n++;
                }
        // der Baum des Walds ohne Dart im Plan fällt still (der Kasten der Darts: x0 ≤ x < x1, im gepflanzten Chunk)
        for (const e of steht) {
            const p = e.position;
            const dart = e.opts ? e.opts._waldDart === true : e._waldDart === true;
            if (!dart || getragen.has(e) || p.x < x0 || p.x >= x1 || p.z < z0 || p.z >= z1 || !gepflanzt(p.x, p.z))
                continue;
            const q = e.opts ? Q.indexOf(e) : -1;
            if (q >= 0 && e.opts._vorgaenger) this.removeArchitecture(e.opts._vorgaenger, { still: true });
            if (q >= 0) Q.splice(q, 1);
            else if (!e.opts) this.removeArchitecture(e, { still: true });
            n++;
        }
        return n;
    }

    _forestPlantChunk(cx, cz) {
        if (!this.state.scene || !this.state.blueprints) return 0;
        const F = AnazhRealm.FOREST;
        const CELL = F.cell;
        const { span } = this._voxelChunkConfig();
        const ox = cx * span;
        const oz = cz * span;
        const seedInt = this._forestSeedInt();
        // Perf-Kappung aus der EINEN Quelle `_effectiveFoliageDensity`: im Studio-Regime 1 (das Studio dünnt
        // den Wald nie), sonst der Perf-Regler; headless → 1.
        const fd = this._effectiveFoliageDensity();
        const c0x = Math.floor(ox / CELL);
        const c1x = Math.floor((ox + span) / CELL);
        const c0z = Math.floor(oz / CELL);
        const c1z = Math.floor((oz + span) / CELL);
        // DER WALD PLANT IM TAKT (K69): der Gang liest den Bestand der Zellen des Chunks (`_waldPflanzKasten`); fehlt einer,
        // bestellt er ihn in der Schlange des Walds und wartet (`_waldPflanzWarten`) — sie pflanzt den Chunk, sobald sein Plan
        // steht (`_tickWaldPlan`). Bis K69 plante der Gang frische Zellen am Stück im Chunk-Bau (gehend ins Dorf 41 Zellen in
        // EINEM Takt, Null-Renderer). Vor der Wahrheit des Gesetzes (vorläufige Darts) und im synchronen Test-/Worldgen-Pfad
        // (`_vegSpawnImmediate`) plant er selbst.
        const ck = cx + "," + cz;
        if (this._forestGesetzWahr() && !this._vegSpawnImmediate) {
            this._forestDartStand(seedInt);
            // DER KASTEN DER GESTALT (w7-rang): mit dem Gang bestellt er die Zellen, die die Gestalt des Orts jedes seiner Bäume
            // liest (±`WALD_PLAN.reich`, `_ortGestaltSame`) — er wartet nicht auf sie, aber sein Baum steht bei der Geburt in
            // seiner Gestalt. Bis w7-rang bestellte sie erst der geborene Baum: jeder Karten-Baum am Rand des Rings trat 1–2
            // Bilder ohne Bild in den Sichtkegel (streaming.K1, Null-Renderer: Karten in 186–246 m, `var` null).
            const [ga, ha, gb, hb] = this._waldPflanzKasten(cx, cz);
            const R = AnazhRealm.WALD_PLAN.reich;
            // die Zellen erben den Blick des Chunks im Rang der Schlange (B1c, `_waldHalterBlick`): sein Rand am Schirm-Rand wartet
            // nicht hinter jeder Zelle des Blicks
            this._waldPlanKasten(ga - R, ha - R, gb + R, hb + R, null, ck);
            const S = AnazhRealm.UNDERGROWTH.saumZellen; // das Licht des Saums liest den Plan um den Chunk (`_waldLichtFeld`)
            // DER ORT LIEGT VOR SEINEM WALD (w28-ort-vor-wald): erreicht der Saum eines Orts in Arbeit den Chunk (`_ortInArbeit`:
            // sein Grund liegt noch nicht), wartet der Gang wie auf seinen Plan — der Grund legt den Rand, und der Chunk pflanzt am
            // Plan mit ihm. Bis hier pflanzte er vorher, und der Saum räumte den Wald nach dem Bild (`_saumRaeumen`; GTX 1050,
            // Sprung an die Mess-Wiese: 264 Bäume im Laub-Rand)
            // der Ort, auf den der Chunk wartet, steht beim Namen in den Akten des Offenen (`_weltOffenAkte`: „am Ort …")
            const ort = this._waldPlanKasten(ga - S, ha - S, gb + S, hb + S, null, ck)
                ? this._ortInArbeit(ox, oz, ox + span, oz + span)
                : false;
            if (ort !== null) {
                (this._waldPflanzWarten || (this._waldPflanzWarten = new Set())).add(ck);
                if (ort) this._waldWartetAmOrt = ort;
                return 0;
            }
        }
        if (this._waldPflanzWarten) this._waldPflanzWarten.delete(ck);
        // DER ALTE WURF WEICHT, WENN DER NEUE PFLANZT (A16b, `_pflanzenNeu`): nach dem Tausch von phyto steht der Wald des alten
        // Buchs, bis sein Chunk neu pflanzt und die Schlange seine Würfe setzte — dann geht er in Scheiben (`_tickPflanzenNeu`)
        const weicht = this._waldWeicht && this._waldWeicht.get(ck);
        if (weicht) {
            this._waldWeicht.delete(ck);
            (this._waldWeichtGang || (this._waldWeichtGang = [])).push({ cx, cz, weg: weicht, i: 0 });
        }
        // Jeder Dart des Bestands STEHT (das Urteil trägt `_forestCellDarts`, w4-b-pflanzen); die geborenen Darts eines
        // vorläufigen Bestands merkt der Gang je Aufruf (`geborenMerk` — KEIN chunk-übergreifender mutabler Zustand).
        const geborenMerk = new Map();
        const zelle = this._brandZellen();
        let planted = 0;
        for (let gz = c0z; gz <= c1z; gz++) {
            for (let gx = c0x; gx <= c1x; gx++) {
                const own = this._forestCellDarts(gx, gz, seedInt, geborenMerk);
                for (const d of own) {
                    // Nur Darts, deren POSITION in DIESEN Chunk fällt (disjunkt → einmal).
                    if (d.x < ox || d.x >= ox + span || d.z < oz || d.z >= oz + span) continue;
                    // DAS ALTER DES ORTS (stoffe.K5#2, `_baumAlter`): wo ein Baum fiel oder die Narbe eines Brands liegt, steht
                    // kein Baum oder sein Jungwuchs, bis die Tat heilt (feld.K4); die Größe seiner Schicht (Zwischen- und
                    // Unterstand, phyto-core `forestSchicht`, `d.alter`) legt `_waldDartSetzen` an
                    const g = this._baumGestalt(d, zelle);
                    const alter = g ? (g === d ? 1 : g.ortAlter) : 0;
                    // der liegende Stamm des Darts (`_baumLiegt`) neben seinem Sämling oder allein
                    const lg = fd < 1 && d.keep >= fd ? null : this._baumLiegt(d, zelle);
                    if (lg) this._waldDartSetzen(lg, 1);
                    if (!(alter > 0)) continue;
                    // die Genesis-Lichtung hält die EINE Natur-Wand frei (`_naturSetzen`, die Plattform ist ein Grundriss)
                    // Dichte = die Vorlage: das Studio dünnt den Wald NIE (volle Dichte, Last über LOD + Sicht-Kappung).
                    // Im Studio-Regime ist fd=1 → dieser Check feuert nie; sonst dünnt der Perf-Regler.
                    if (fd < 1 && d.keep >= fd) continue;
                    this._waldDartSetzen(g, alter);
                    planted++;
                    // Totholz: ~TOTHOLZ_RATE der Bäume tragen einen gefallenen Stamm in 3–5 m Abstand. Im Studio-Regime
                    // AUS (Monolith-Regel ohne Studio-Gesetz, Fremd-Silhouette); foundry-aus prüft das Band über
                    // __anazhGateNoFoundry weiter.
                    if (d.totRoll < AnazhRealm.TOTHOLZ_RATE && !this._foundryEnabled()) {
                        const ang = d.rotY * 2.0;
                        const dist = 3 + d.keep * 2;
                        const tx = d.x + Math.cos(ang) * dist;
                        const tz = d.z + Math.sin(ang) * dist;
                        if (this._landAt(tx, tz, 0.4)) {
                            const tsy =
                                typeof this._voxelSurfaceY === "function" ? this._voxelSurfaceY(tx, tz) : d.surfaceY;
                            this._enqueueVegetationSpawn(
                                "stamm_gefallen",
                                { x: tx, y: (Number.isFinite(tsy) ? tsy : d.surfaceY) + 0.5, z: tz },
                                {
                                    seed: (d.seed ^ 0x7c2b1a93) >>> 0,
                                    silent: true,
                                    scale: 0.85 + d.totRoll * 3,
                                    rotationY: ang,
                                }
                            );
                        }
                    }
                }
            }
        }
        // Strauch-Teppich (Studio-Gesetz buildForest): Sträucher auf einem bushStep-RASTER (±2 m Jitter) mit
        // gc.shrub = gauss(L, 0.4, 0.16) · (1−rk) · 0.42; bushStep = PORTAL_RENDER_CONFIG.understory.bushStep
        // (Vertrags-Default 4.4). Eingänge: L = das Licht der stehenden Darts (`_waldLichtFeld`, der Saum: die Glocke um 0,4
        // liegt am Trauf und in der Lücke, nie in der offenen Wiese), rk aus der Platzierungs-Slope, Pfad =
        // _pathFieldAt. Raster an Welt-Koords, Wurf per Positions-Hash (Γ5) → reihenfolge-unabhängig; ein über
        // die Chunk-Naht gejitterter Punkt FÄLLT (kein Doppel). Bedingungslos das EINE Busch-Gesetz.
        {
            const uCfg = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.understory;
            const bushStep = uCfg && Number.isFinite(uCfg.bushStep) ? uCfg.bushStep : 4.4;
            const GS = AnazhRealm.GRASS_SLOPE;
            const S = AnazhRealm.UNDERGROWTH.saumZellen;
            const licht = this._waldLichtFeld(c0x - S, c0z - S, c1x + S, c1z + S, seedInt, geborenMerk);
            const g0x = Math.ceil(ox / bushStep);
            const g1x = Math.ceil((ox + span) / bushStep) - 1;
            const g0z = Math.ceil(oz / bushStep);
            const g1z = Math.ceil((oz + span) / bushStep) - 1;
            // der EINE Generator (Welle SAMEN: samen-core `mulberrySchritt`) auf dem Zustand des Raster-Punkts — der Same des
            // Strauchs liest ihn nach dem dritten Wurf (`seed` unten)
            for (let bgz = g0z; bgz <= g1z; bgz++) {
                for (let bgx = g0x; bgx <= g1x; bgx++) {
                    const P = this._strauchPunkt(bgx, bgz, seedInt, bushStep);
                    const { zu, hrnd, bxp, bzp, wurf } = P;
                    if (bxp < ox || bxp >= ox + span || bzp < oz || bzp >= oz + span) continue;
                    // DER WURF ZUERST (w4-b-streu, Lehre 25 — die billigen Filter zuerst): die Chance des Strauchs (unten) ist
                    // höchstens 0,42 (Licht-Glocke, Hang und Pfad je ≤ 1) — ein Wurf darüber fällt ohne die sechs Spalten-Proben
                    // des Punkts (Boden, Land, Feuchte, Licht, Hang, Pfad). Derselbe dritte Wurf des Punkts, dieselbe Reihe danach.
                    if (wurf >= 0.42) continue;
                    const bsy = this._voxelSurfaceY(bxp, bzp);
                    if (bsy === null || !Number.isFinite(bsy)) continue;
                    const L = licht(bxp, bzp);
                    const trail = this._pfadFeldAt(bxp, bzp, bsy);
                    const dL = L - 0.4;
                    const glocke = Math.exp(-(dL * dL) / (2 * 0.16 * 0.16));
                    // DER HANG UND DAS LAND NACH DER GLOCKE (w15-strom-takt, Lehre 25): (1 − rk) ≤ 1, die Chance ohne Hang ist ihre
                    // Grenze (das Produkt fällt im Gleitkomma monoton) — ein Wurf darüber fällt ohne die vier Proben des Hangs und die
                    // Spalte des Lands; das Land urteilt erst, wo der Strauch stünde. Dieselben Würfe, dieselbe Reihe.
                    if (wurf >= glocke * 0.42 * (1 - trail * 0.92)) continue;
                    const slopeB = this._slopeAt(bxp, bzp);
                    const rk = Math.max(0, Math.min(1, (slopeB - GS.lo) / (GS.hi - GS.lo)));
                    // × die Krautschicht des Orts (Reise: die Tafel `ortGesetz(teil).wuchs.decke`; die Heimat 1)
                    const pShrub = glocke * (1 - rk) * 0.42 * (1 - trail * 0.92) * this._gelaende().ort.wuchs.decke;
                    if (wurf >= pShrub) continue;
                    // DIE NARBE DES BRANDS (phyto-wald SUKZESSION.zeit aufwuchs, Turner 1997): in der Narbe steht der Strauch nur im
                    // Anteil seines Wiederaustriebs — die Ordnung des Punkts (`_strauchPunkt`), kalt wie heiß (`_strauchNarbe`)
                    if (!this._streuNachBrand(bxp, bzp, P.ordnung)) continue;
                    // auf der kahlen Gelände-Form (A200, `_formWuchsAt`) steht kein Strauch — dieselbe Ordnung wie in der Narbe
                    if (1 - this._formWuchsAt(bxp, bzp) > P.ordnung) continue;
                    if (!this._landAt(bxp, bzp, 0.1)) continue;
                    // Busch-Spawn-Name ist ein GEWACHSENER Bauplan: busch_hazel ist eine Grammatik-Spezies, kein Built-in
                    // — der Bauplan entsteht über den Richter (`_growTreeBlueprintForSpawn`, region-gecacht), der Render
                    // kommt aus der Foundry (busch_hazel→strauch). Ohne gewachsenen Key fällt der Punkt (kein Phantom).
                    let bushKey = null;
                    const artB = AnazhRealm.SAAT_BUSCH.sonst; // der Strauch des Teppichs (die EINE Tafel der Saat-Büsche)
                    if (this._genVersion && this._genVersion() >= 4 && this._growTreeBlueprintForSpawn) {
                        const bRegX = Math.floor(bxp / 256);
                        const bRegZ = Math.floor(bzp / 256);
                        const bSeedW = AnazhRealm._saatJe(this);
                        try {
                            bushKey = this._growTreeBlueprintForSpawn(artB, `${bSeedW}|${artB}|${bRegX},${bRegZ}`);
                        } catch (_gbe) {
                            bushKey = null;
                        }
                    }
                    if (!bushKey && this.state.blueprints && this.state.blueprints[artB]) bushKey = artB;
                    if (!bushKey) continue;
                    this._enqueueVegetationSpawn(
                        bushKey,
                        { x: bxp, y: bsy + 0.5, z: bzp },
                        {
                            seed: (zu.hs ^ 0x2f6e2b1) >>> 0,
                            silent: true,
                            // Studio: SCALE.strauch × (0.8 + RNG()·0.5) — die Tabellen-Skala
                            // (0.332) trägt der Render-Pfad (V18.418), hier nur die Streuung.
                            scale: 0.8 + hrnd() * 0.5,
                            rotationY: hrnd() * Math.PI * 2,
                        }
                    );
                    planted++;
                }
            }
        }
        return planted;
    }

    // Der Punkt (bgx, bgz) des Strauch-Teppichs: sein Ort (Jitter ±2 m), sein Wurf und seine Ordnung im Brand (ein eigener
    // Wurf, gleichverteilt) — dieselben Würfe für den Chunk (`_forestPlantChunk`) und die Narbe (`_strauchNarbe`), Satz 8.
    _strauchPunkt(bgx, bgz, seedInt, bushStep) {
        const SK = globalThis.__samenCore;
        const h0 = ((bgx * 73856093) ^ (bgz * 19349663) ^ seedInt ^ 0x5bd1e995) >>> 0 || 1;
        const zu = { hs: h0 };
        const hrnd = () => SK.mulberrySchritt(zu, "hs");
        const bxp = bgx * bushStep + (hrnd() - 0.5) * 4.0; // Studio-Jitter ±2 m
        const bzp = bgz * bushStep + (hrnd() - 0.5) * 4.0;
        const wurf = hrnd();
        const ordnung = SK.mulberrySchritt({ hs: (h0 ^ 0x27d4eb2f) >>> 0 || 1 }, "hs");
        return { zu, hrnd, bxp, bzp, wurf, ordnung };
    }

    // DER HEISSE BRAND IM STRAUCH-TEPPICH (phyto-wald SUKZESSION.zeit aufwuchs, Turner 1997): der Busch eines Teppich-Punkts
    // (sein Ort binnen 5 cm am Punkt) in der Narbe fällt, wo `_streuNachBrand` ihn nicht trägt — dieselbe Rechnung wie kalt.
    _strauchNarbe(x0, z0, x1, z1) {
        if (!this.state.scene) return 0;
        const uCfg = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.understory;
        const bushStep = uCfg && Number.isFinite(uCfg.bushStep) ? uCfg.bushStep : 4.4;
        const seedInt = this._forestSeedInt();
        const Q = this.state.pendingVegSpawns || [];
        const innen = (p) => p && p.x >= x0 && p.x < x1 && p.z >= z0 && p.z < z1;
        const teppich = () => {
            const nah = this._blockerUmPlatz((x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2 + 1, []);
            const kand = [
                ...nah.filter((e) => e && !e._lodSpecies && !e._waldDart && innen(e.position)),
                ...Q.filter((q) => q.opts && !q.opts._lodSpecies && !q.opts._waldDart && innen(q.position)),
            ];
            const out = [];
            for (const e of kand) {
                const p = e.position;
                const [gx, gz] = [Math.round(p.x / bushStep), Math.round(p.z / bushStep)];
                let P = null;
                for (let a = -1; a <= 1 && !P; a++)
                    for (let b = -1; b <= 1 && !P; b++) {
                        const T = this._strauchPunkt(gx + a, gz + b, seedInt, bushStep);
                        if (Math.hypot(T.bxp - p.x, T.bzp - p.z) < 0.05) P = T;
                    }
                if (P) out.push({ e, P, nb: this._tatIndex().brand.length ? this._brandNarbe(P.bxp, P.bzp) : null });
            }
            return out;
        };
        const vor = teppich().filter((t) => t.nb);
        let n = 0,
            sp = 0,
            sv = 0;
        for (const { e, P, nb } of vor) {
            const p = Math.min(1, Math.max(0, 1 - nb.m * (1 - nb.busch)));
            sp += p;
            sv += p * (1 - p);
            if (this._streuNachBrand(P.bxp, P.bzp, P.ordnung)) continue;
            const q = e.opts ? Q.indexOf(e) : -1;
            if (q >= 0) Q.splice(q, 1);
            else if (!e.opts) this.removeArchitecture(e, { still: true });
            n++;
        }
        // DER NERV DES BUSCHS (phyto-wald SUKZESSION.buschHaelt): was nach dem Brand in der Narbe steht, trägt den Anteil des Gesetzes
        const bh = globalThis.__phytoCore.SUKZESSION.buschHaelt(
            vor.length,
            teppich().filter((t) => t.nb).length,
            sp,
            sv
        );
        if (bh) this._bruchMelden(`${bh} · Täter stamm/vegetation-baum.js _strauchNarbe`);
        return n;
    }

    // Landmark-Form: die Hangneigung wählt die Formations-Variante (steil → aufragend, flach → gedrungen).
    // Region-deterministisch (HISM-kohärent), Affinität unberührt; nur EINE Form im Pool → Region-Pick.
    _landmarkVariantIdx(prefix, n, regX, regZ, slope, worldSeed) {
        const g = this._rollGenome(`${worldSeed}|${regX},${regZ}`, `${prefix}-region`);
        const tall = (AnazhRealm.LANDMARK_TALL_FORMS && AnazhRealm.LANDMARK_TALL_FORMS[prefix]) || [];
        const wantTall = (slope || 0) > AnazhRealm.LANDMARK_SLOPE_TALL;
        const fit = [];
        for (let vi = 0; vi < n; vi++) {
            const vbp = this.state.blueprints && this.state.blueprints[`${prefix}_var${vi}`];
            if (vbp && tall.includes(vbp._formClass) === wantTall) fit.push(vi);
        }
        const choices = fit.length ? fit : null;
        return choices ? choices[g.int("pick", 0, choices.length - 1)] : g.int("pick", 0, n - 1);
    }

    // Stein-Geologie-Klasse (phytogenesis-placeRocks): FLACH → Findling, steil + hoch → Aufschluss (Grat),
    // steil + tief → Talus (Hang-Fuß), Mittelhang → kein Fels; Prüf-Folge Findling → Aufschluss → Talus.
    // Reine Funktion von (slope, relH) und dem Ort → Γ5-deterministisch.
    // DER FINDLING LIEGT, WO DAS EIS LAG (Karte 2 planet.kopplung.gegenwart): der Erratiker ist die Fracht des Inlandeises — am
    // flachen Grund liegt er nur, wo die Eis-Zeit des Orts (`ort.eis`, planet-core `ortEisZeit`: das Jahresmittel des Orts unter
    // −10 °C in einer Zeit des Quartärs) 1 ist; sonst trägt der flache Grund keinen Fels. Bis hier lag er an jedem flachen Ort: an der Heimat (Jahresmittel
    // 7 °C, nie unter dem Eis) 660 Findlinge an 1 000 Punkten ohne Ursache.
    _rockGeologyClass(slope, relH) {
        const G = AnazhRealm.ROCK_GEOLOGY;
        const s = Number.isFinite(slope) ? slope : 0;
        const h = Number.isFinite(relH) ? relH : 0;
        if (s <= G.findlingSlopeMax) return this._gelaende().ort.eis ? "findling" : null; // flacher Grund: der Findling des Eises
        if (s > G.aufschlussSlopeMin && h > G.aufschlussHeightMin) return "aufschluss"; // Fels bricht auf dem Grat durch
        if (s > G.talusSlopeMin) return "talus"; // Blockschutt am Steilhang-Fuß
        return null; // Mittelhang → kein Fels (die Nische trägt hier keinen Stein)
    }

    // V18.389 (P3) — die GRÖSSE folgt der Nische: Findling groß (Erratiker), Talus klein
    // (Schutt), Aufschluss mittel-groß. Deterministischer Wurf aus der Position (Γ5, kein
    // Math.random). `rng` = worldField.rngNoise (seed-gebunden).
    _rockGeologyScale(cls, rng, x, z) {
        const G = AnazhRealm.ROCK_GEOLOGY;
        let lo = 1,
            hi = 1;
        if (cls === "findling") {
            lo = G.findlingScaleLo;
            hi = G.findlingScaleHi;
        } else if (cls === "talus") {
            lo = G.talusScaleLo;
            hi = G.talusScaleHi;
        } else if (cls === "aufschluss") {
            lo = G.aufschlussScaleLo;
            hi = G.aufschlussScaleHi;
        }
        const t =
            rng && typeof rng.noise2D === "function" ? (rng.noise2D(x * 0.83 + 11.3, z * 0.83 - 7.1) + 1) / 2 : 0.5;
        return lo + (hi - lo) * (t < 0 ? 0 : t > 1 ? 1 : t);
    }

    // Fels-Variante, deren `_formClass` zur Nische passt (Findling→brocken, Talus→geroell, Aufschluss→
    // nadel/stapel); region-deterministisch, HISM-kohärent. Passt keine → reiner Region-Pick.
    _rockVariantForGeology(cls, regX, regZ, worldSeed) {
        const n = AnazhRealm.ROCK_VARIANTS;
        const forms = (AnazhRealm.ROCK_GEOLOGY_FORMS && AnazhRealm.ROCK_GEOLOGY_FORMS[cls]) || null;
        const g = this._rollGenome(`${worldSeed}|${regX},${regZ}`, `geology-${cls}`);
        const fit = [];
        for (let vi = 0; vi < n; vi++) {
            const vbp = this.state.blueprints && this.state.blueprints[`fels_var${vi}`];
            if (vbp && (!forms || forms.includes(vbp._formClass))) fit.push(vi);
        }
        const choices = fit.length ? fit : null;
        const idx = choices ? choices[g.int("pick", 0, choices.length - 1)] : g.int("pick", 0, n - 1);
        return `fels_var${idx}`;
    }

    // `saat` (optional, `AnazhRealm._saatProbe`): die Felder dieser Probe aus dem Faden — sonst fragt sie selbst.
    _vegetationSampleSpawn(sampleX, sampleZ, surfaceY, seedForSpawn, tagsJe, saat) {
        // Nichts wächst im Wasser (0.4 m Marge gegen knöcheltiefes Ufer). Eine Quelle: die Spalten-Probe `_nassAt` —
        // alle wasser-respektierenden Welt-Schichten lesen denselben Helfer. DAS LAND URTEILT VOR DER WIRKUNG (w15-strom-takt,
        // Lehre 25): die Probe fragt es vor jedem Wurf und jedem Wuchs eines Bauplans (`land`), nie vor den Urteilen, die
        // ohne Wurf enden — der Gewinner Baum ist hier nur Wald-Marker (die Bäume pflanzt `_forestPlantChunk`), jede seiner
        // Proben ohne Busch endet mit 0, im Wasser wie auf dem Land. Bis w15-strom-takt fragte jede Probe zuerst die Spalte
        // (GT 64 m/s: `_landAt` 1,0 s Haupt-Faden in der Minute, die Saat 9 ms in den Bildern über p90).
        const land = () => this._landAt(sampleX, sampleZ, 0.4);

        // Die Felsbögen und -türme wirft hier keine Probe: ihre Dichte ist ein Gesetz des Orts, gewürfelt je Chunk (`_landmarkeChunk`).
        const BASE_RATE = 0.4;
        const AFFINITY_FLOOR = 0.18;
        // Kandidaten: alle Baumarten lesen dieselben Tags (holz+laub) → die Verteilung emergiert aus aff² ohne
        // Affinitäts-Verschiebung; die Variante (jung/normal/alt) wird seed-deterministisch NACH dem Sieg
        // gewählt. karst klettert Klippen (slopeMax 1.6). Büsche stehen NICHT hier — sie spawnen am Slot, wenn
        // der Baum scheitert (sonst verschöbe ihre Tag-Drift die Baum-Verteilung). baum_totholz fiel W1 aus den
        // Kandidaten: ein Baum-Sieg setzt hier keinen Baum (Wald-Marker, Bäume pflanzt `_forestPlantChunk`), gezeichnet
        // hat Totholz nur die Streu-Schicht litter — als belaubte Alias-Eiche (das Studio hat keinen Totholz-Körper).
        // Grammatik, Baum-Parameter und Tag-Variation der Art fielen 05.10. mit (gate:altlasten). Die Liste ist die EINE
        // der Würfe des Felds (`FELD_WURF`): was sie trägt, weicht dem Bau (`_weichtDemBau`).
        const candidates = AnazhRealm.FELD_WURF;
        // Nie Math.random im Worldgen: worldFieldAt() initialisiert state.worldField (inkl. rngNoise, seed-
        // gebunden) lazy — sonst würfelt jeder Peer anders (P2P-Drift).
        // Das Welt-Feld dieser Stelle EINMAL (es initialisiert auch den Rausch-Satz samt rngNoise): jede Affinität und
        // jeder Wald-/Busch-Wurf dieses Samples liest es.
        const welt = this.worldFieldAt(sampleX, sampleZ);
        const rng = this.state.worldField && this.state.worldField.rngNoise;
        // DER WURF AM PLANET-PUNKT (S10 · 18.12., platz52): Rausch, Region und Same der Probe lesen den Punkt der Zone (x + ox, die Saat
        // der Zone wie `worldFieldAt`) — bis hier den lokalen Ort, und derselbe Planet-Punkt warf aus zwei Ankünften verschieden
        const ZR = this._zoneRahmen(256);
        const [zx, zz] = [sampleX + ZR.ox, sampleZ + ZR.oz];
        // Γ1 — die FEUCHTE einmal pro Sample (surfaceY liegt hier schon vor;
        // der Bucket-Walk läuft 1× statt 1× je Kandidat) → alle Affinitäts-
        // Aufrufe dieses Samples lesen denselben Wert.
        const feuchte = saat ? saat.fe : this._feuchteAt(sampleX, sampleZ, surfaceY);
        const fw = saat ? saat.fw : Number.isFinite(feuchte) ? feuchte : this._feuchteAt(sampleX, sampleZ);
        // die Steilheit am Sampler ±2 m (die Wand der Art) und am Boden ±1 m (Fels, Wahrzeichen) — aus dem Feld oder gefragt
        const steil2 = () => {
            if (saat) return saat.steil2;
            const dhx =
                (this.getTerrainHeightAt(sampleX + 2, sampleZ) - this.getTerrainHeightAt(sampleX - 2, sampleZ)) / 4;
            const dhz =
                (this.getTerrainHeightAt(sampleX, sampleZ + 2) - this.getTerrainHeightAt(sampleX, sampleZ - 2)) / 4;
            return Math.sqrt(dhx * dhx + dhz * dhz);
        };
        const steil1 = () => (saat ? saat.steil1 : this._slopeAt(sampleX, sampleZ));
        // die Tags je Bauplan aus der Tafel des Chunks (`_populateVoxelChunkVegetation`), sonst einmal hier
        const tafel = tagsJe || new Map();
        const affinitaet = (name) => {
            const bp = this.state.blueprints && this.state.blueprints[name];
            if (!bp) return 0;
            let tags = tafel.get(bp);
            if (tags === undefined) tafel.set(bp, (tags = this.computeCompoundTags(bp)));
            return this._affinitaet(tags, welt, fw);
        };

        // DIE SAAT LIEST KEINE MARKE (Gegner Bild F1, 15.11.): die Probe ist eine Funktion des Samens, nie des Wegs. Bis hier übersprang
        // sie eine Zelle, deren Marke (`scatterPromoted`) ein gewachsener Bau gesetzt hatte — gesetzt beim Spawn aus der Schlange,
        // also nach der Zeit des Takts, und vom ersten Besuch gehalten: die Wiederkehr der Wiese säte 6 von 46 Glutbrunnen nicht,
        // und der Wald pflanzte an ihrem Ort (Bestand 150 m, gegner-speicher). Die Marke schützt die Deko-Streu vor dem Doppel
        // (`_scatterCellTransform`-Leser in vegetation-streu); die Bäume pflanzt der Wald, nie diese Probe.
        // V18.220 — die CAP-Wand. Plan §13 (600k Tree / 700k Under / 1.5M Stone).
        // Bei einer CPU-First-Welt ist die echte Decke ~10k pro Layer — der Cap
        // schützt vor Memory-Explosion bei extremen Welten.
        if (this._scatterCounterAtCap && this._scatterCounterAtCap("tree")) {
            return 0;
        }

        // Streu-Pass: beste-Affinität-Bauplan an dieser Position.
        let bestName = null;
        let bestAffinity = 0;
        for (const name of candidates) {
            const aff = affinitaet(name);
            if (aff > bestAffinity) {
                bestAffinity = aff;
                bestName = name;
            }
        }
        if (!bestName || bestAffinity < AFFINITY_FLOOR) return 0;

        // Per-Spezies Slope-/Höhen-Toleranz aus SPECIES_TREE_PARAMS (frozen; z. B. Birke slopeMax 0.6, Tanne
        // heightRange [-30, 200]). Kein Eintrag (Landmarks) → kein Gate, die Affinitäts-Achsen entscheiden.
        const sParams2 = AnazhRealm.SPECIES_TREE_PARAMS && AnazhRealm.SPECIES_TREE_PARAMS[bestName];
        if (sParams2) {
            // Höhe relativ zur Terrain-Basis: aus heightRange [min, max].
            const baseH = this.state.terrainBaseHeight || 0;
            const relH = surfaceY - baseH;
            const hr = sParams2.heightRange;
            if (Array.isArray(hr) && hr.length === 2) {
                if (relH < hr[0] || relH > hr[1]) return 0;
            }
            // Slope: |∇surf| über 4m-Fenster. Eine echte Hang-Steilheit, NICHT
            // pro-Frame teuer (4× getTerrainHeightAt ≈ 4 Density-Samples).
            const slopeMax = +sParams2.slopeMax || 1.5;
            if (slopeMax < 1.5 && steil2() > slopeMax) return 0;
        }

        // Bernoulli-Probe via deterministischer noise2D (Multi-User-safe).
        // Γ5 — rng ist oben garantiert initialisiert (worldFieldAt lazy); der alte
        // Math.random-Fallback ist GESTRICHEN (P2P-Drift-Klasse).
        const probe = (rng.noise2D(zx * 0.31, zz * 0.31) + 1) / 2;
        // Wald-Dichte: Bäume sind in lebendig-hohen Regionen VIEL wahrscheinlicher → echte Wälder aus den
        // bestehenden, abbaubaren Bäumen (kein paralleles Deko-System); getragen von HISM-Instancing,
        // Lazy-Collision (< 40 m) und Distanz-Culling. Felsen und Geoden bleiben spärlich.
        const TREE_NAMES = new Set([
            "baum_eiche",
            "baum_kiefer",
            "baum_birke",
            "baum_erle",
            "baum_buche",
            "baum_tanne",
            "baum_karst", // V18.216 — Klippen-Baum, derselbe Wald-Masken-Boost
        ]);
        const isTree = TREE_NAMES.has(bestName);
        let chance = BASE_RATE * bestAffinity * bestAffinity;
        // Streu-Seltenheit aus der Vorlagen-Quelle (PORTAL_RENDER_CONFIG.placement.rarity, live): wie selten
        // Kristall-/Fels-Formationen streuen (kristalle 0.05 = fast nie), editierbar ohne Code.
        {
            const _rcP = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.placement;
            const _rar = _rcP && _rcP.rarity;
            if (_rar) {
                const _preset = typeof this._foundryPresetFor === "function" ? this._foundryPresetFor(bestName) : null;
                if (_preset && Number.isFinite(_rar[_preset])) chance *= Math.max(0, Math.min(1, _rar[_preset]));
            }
        }
        if (isTree) {
            const lebendig = welt.lebendig;
            chance = Math.min(0.4, BASE_RATE * bestAffinity * (0.4 + lebendig * 0.9));
            // Wald-Maske = die volle Platzierungs-Ökologie aus der EINEN Quelle `_placementDensityFactor` (Stand-
            // Klump × Slope-flach × Feuchte × Höhe × Perf): echte Wälder mit Rand + Lichtungen statt glatter
            // Gradienten; mittelwert-neutral, tag-neutral (chance-Skalar).
            const forest = this._placementDensityFactor(sampleX, sampleZ, surfaceY, "forest", saat);
            chance = Math.min(0.5, chance * forest);
        }
        if (probe >= chance) {
            // Busch-Sub-Spawn: kippt der Baum-Slot (probe fail), versuche einen BUSCH an der Stelle — feuchte
            // Lücken → Farn, lebendige → Blume, sonst Hazel. BUSH_RATE skaliert mit lebendig; Büsche laufen durch
            // denselben gen ≥ 4 Wachstums-Pfad (Tag-Variation deklariert).
            if (isTree) {
                const BUSH_RATE = 0.18; // Erst-Wurf-Wert; browser-justierbar
                const bushProbe = (rng.noise2D(zx * 0.47 - 2.1, zz * 0.47 + 6.3) + 1) / 2;
                const lebendig2 = welt.lebendig;
                // Der Unterwuchs folgt derselben Platzierungs-Ökologie über den ':meadow'-Stand (λ~40 m Dickicht) →
                // dicht in feuchten flachen Lücken, licht am Hang.
                const meadowF = this._placementDensityFactor(sampleX, sampleZ, surfaceY, "meadow", saat);
                const bushChance = BUSH_RATE * (0.4 + lebendig2 * 0.9) * meadowF * this._formWuchsAt(sampleX, sampleZ); // A200: kahle Form
                if (bushProbe < bushChance) {
                    if (!land()) return 0;
                    // Spezies-Wahl: Feuchte > 0.55 → Farn; sonst lebendig >
                    // 0.5 → Blume; sonst Hazel. Deterministisch über noise2D.
                    const SB = AnazhRealm.SAAT_BUSCH;
                    let bushName;
                    if (feuchte > 0.55) bushName = SB.nass;
                    else if (lebendig2 > 0.5) bushName = SB.lebendig;
                    else bushName = SB.sonst;
                    // Slope/Höhen-Gate für die GEWÄHLTE Busch-Spezies (eigene
                    // SPECIES_TREE_PARAMS-Toleranz, Hazel klettert weiter als
                    // die Blume).
                    const bushParams = AnazhRealm.SPECIES_TREE_PARAMS && AnazhRealm.SPECIES_TREE_PARAMS[bushName];
                    if (bushParams) {
                        const baseH2 = this.state.terrainBaseHeight || 0;
                        const relH2 = surfaceY - baseH2;
                        const bhr = bushParams.heightRange;
                        if (Array.isArray(bhr) && bhr.length === 2) {
                            if (relH2 < bhr[0] || relH2 > bhr[1]) return 0;
                        }
                        const bushSlopeMax = +bushParams.slopeMax || 1.5;
                        if (bushSlopeMax < 1.5 && steil2() > bushSlopeMax) return 0;
                    }
                    // gen ≥ 4: durch den Wachstums-Pfad (rich Grammar baut den
                    // Busch genauso wie einen Baum — multi-level branches +
                    // foliage at anchors). Region-cache pro Busch-Spezies.
                    const gV2 = this._genVersion ? this._genVersion() : 1;
                    let bushSpawnName = bushName;
                    let bushScale = 0.9 + ((rng.noise2D(zx * 0.59 + 1.7, zz * 0.59 - 0.3) + 1) / 2) * 0.3;
                    const bushYaw = ((rng.noise2D(zx * 0.73 + 3.7, zz * 0.73 - 1.9) + 1) / 2) * Math.PI * 2;
                    if (gV2 >= 4) {
                        const regX = Math.floor(zx / 256);
                        const regZ = Math.floor(zz / 256);
                        const worldSeed = ZR.saat;
                        const regionSeed = `${worldSeed}|${bushName}|${regX},${regZ}`;
                        const grownKey = this._growTreeBlueprintForSpawn(bushName, regionSeed);
                        if (grownKey) bushSpawnName = grownKey;
                    }
                    this._enqueueVegetationSpawn(
                        bushSpawnName,
                        { x: sampleX, y: surfaceY + 0.5, z: sampleZ },
                        {
                            seed: seedForSpawn ^ 0x4d2a9b71, // eigener Suffix-Stream (Γ5)
                            silent: true,
                            scale: bushScale,
                            rotationY: bushYaw,
                        }
                    );
                    return 1;
                }
            }
            return 0;
        }

        // Gestalt + Größe + Rotation je Baum: der Affinitäts-Sieg (bestName) bleibt kanonisch (Verteilung
        // bit-identisch); danach wählen seed-deterministische Würfe Variante, Größe (±~40 %) und freie Yaw.
        // Felsen/Geoden drehen sich auch, behalten aber ihre eine Gestalt.
        let spawnName = bestName;
        let spawnScale = 1;
        let spawnYaw = 0;
        // Landmark-Genome: ist der Sieger ein Fels- oder Kristall-Wahrzeichen, wähle eine REGION-
        // deterministische Formation (ein Feld trägt EINEN Stil → HISM-Instancing wirkt). Die Gestalt kommt
        // NACH dem Sieg, der Name bleibt kanonischer Affinitäts-Träger (tag-frozen); je Stück scale/yaw.
        const landmarkPool = AnazhRealm.SCATTER_VARIANT_POOL && AnazhRealm.SCATTER_VARIANT_POOL[bestName];
        if (bestName === "stein_block") {
            // Geologie-Regel: der Fels folgt dem HANG (`_rockGeologyClass`) — Form-Klasse UND Größe (Findling
            // groß, Talus klein), Mittelhang ohne Fels. EINE Quelle: `_slopeAt` speist Nische, Form und Skala.
            const slopeR = steil1();
            const baseHr = (this.state && this.state.terrainBaseHeight) || 0;
            const relHr = surfaceY - baseHr;
            const geoCls = this._rockGeologyClass(slopeR, relHr);
            if (!geoCls) return 0; // die Slope-Nische trägt hier keinen Stein (Mittelhang)
            const regX = Math.floor(zx / 256);
            const regZ = Math.floor(zz / 256);
            const worldSeed = ZR.saat;
            const key = this._rockVariantForGeology(geoCls, regX, regZ, worldSeed);
            if (key && this.state.blueprints && this.state.blueprints[key]) spawnName = key;
            // GRÖSSE nach Nische: Findling groß, Talus klein, Aufschluss aufragend.
            spawnScale = this._rockGeologyScale(geoCls, rng, zx, zz);
        } else if (landmarkPool && landmarkPool.n > 0) {
            const regX = Math.floor(zx / 256);
            const regZ = Math.floor(zz / 256);
            const worldSeed = ZR.saat;
            // Die Form folgt dem Terrain (`_landmarkVariantIdx`): steil → aufragend (Nadel/Stapel/Druse/tiefe
            // Esse), flach → gedrungen (Brocken/Geröll/Cluster/Lava-See); der Region-Hash bricht Gleichstände
            // (HISM-kohärent). Affinität unberührt (Variante, nicht Art).
            const idx = this._landmarkVariantIdx(landmarkPool.prefix, landmarkPool.n, regX, regZ, steil1(), worldSeed);
            const key = `${landmarkPool.prefix}_var${idx}`;
            if (this.state.blueprints && this.state.blueprints[key]) spawnName = key;
        }
        if (isTree) {
            // Bäume kommen NICHT aus diesem per-Sample-Einzelsieger, sondern aus dem Wald-Generator
            // (`_forestPlantChunk`, aus `_populateVoxelChunkVegetation`) — EINE Quelle. Der Baum-Slot ist hier nur
            // Wald-Zonen-Marker; der Unterwuchs (probe-fail-Zweig oben) bleibt an diesem Sample-Raster.
            return 0;
        }
        // Yaw aus eigenen Seed-Bits — Bäume UND Felsen (alle ~radial-symmetrisch
        // im Footprint → der Quadrat-AABB der Kollision über-deckt; Gotcha).
        if (!land()) return 0;
        const yawRoll = (rng.noise2D(zx * 0.71 - 5.2, zz * 0.71 + 3.9) + 1) / 2;
        spawnYaw = yawRoll * Math.PI * 2;

        this._enqueueVegetationSpawn(
            spawnName,
            { x: sampleX, y: surfaceY + 0.5, z: sampleZ },
            {
                seed: seedForSpawn,
                silent: true,
                scale: spawnScale,
                rotationY: spawnYaw,
            }
        );
        // Kein Totholz hier: der Snag gehört zur Wald-Ökologie (`_forestPlantChunk`), nicht zum Fels-/
        // Landmark-Raster.
        return 1;
    }

    // Per-Frame-Spawn-Budget: die Pflanz-Schlange, `_tickPendingVegSpawns` arbeitet sie im Rang der Ankunft mit Frame-Limit ab;
    // Welt-Wechsel/Reload räumt sie. `this._vegSpawnImmediate === true` (Test/Worldgen) spawnt synchron.
    _enqueueVegetationSpawn(name, position, opts) {
        // Ein Wurf des Feldes (Wald, Unterholz, Totholz, Fels-Streu): wo die Wildnis nicht trägt, fällt er.
        if (!this._wildnisTraegt(position.x, position.z)) return;
        // DIE MARKE DES WURFS: was das Feld wirft, trägt sie (`feldWurf`, am Eintrag und im Save) — `_weichtDemBau` liest die
        // Herkunft, nie die Art (die Feuerstelle des Menschen ist Bau); der Wurf ist Gesetz (`ausGesetz`): der Boot wirft ihn neu
        opts = Object.assign({}, opts, { feldWurf: true, ausGesetz: true });
        if (this._vegSpawnImmediate) {
            this._naturSetzen(name, position, opts);
            return;
        }
        if (!this.state.pendingVegSpawns) this.state.pendingVegSpawns = [];
        this.state.pendingVegSpawns.push({ name, position, opts });
        const U = this._pflanzUhr || (this._pflanzUhr = { wuerfe: 0, gaenge: 0, ms: 0, dazu: 0 });
        U.dazu = (U.dazu | 0) + 1; // der Zufluss der Schlange (`_pflanzUhrZeile`)
        this._pflanzRegung = (this._pflanzRegung | 0) + 1; // der Stempel der Schlange: der Index ihrer Kronen (`_kroneKommt`) liest ihn
    }

    // DIE EINE WAND „Natur weicht dem Bau" (Welle L, Q5/Q15, Entscheid D3): JEDE Quelle der Natur setzt durch sie — Wald,
    // Unterholz, Totholz und Fels-Streu (`_enqueueVegetationSpawn`), der Hof-Baum, die Streu-Zelle jeder Schicht (`_streuWurf`:
    // die Wand urteilt, bevor sie wartet), ihre Promotion zum echten Baum (`_promoteScatterCell`), die Nah-Streu (`_nahStreuKachel`) und der
    // Hain der KI (`spawn_tree`, `spawn_studio`). Liegt der Ort in einem Grundriss (`_imGrundriss`: ein Haus, eine Fläche
    // des Genesis-Orts — am Freiraum der Tore mit der Krone des Wurfs, `_naturKrone`), fällt der Wurf (null); sonst baut `setzen` (eine
    // Quelle mit eigenem Bau: Instanz-Slots, Kachel-Pflanze) bzw. der Architektur-Eintrag `name`. Was vor dem Bau stand,
    // räumt `_grundrissRaeumen`. Vorher wuchsen 7 Bäume in 5 von 8 Häusern des Start-Dorfs, eine Birke im Türblatt, Wildwald
    // in den Gassen der Stadt (N-D5, S-W4), und die Streu lief an der Wand vorbei; an der Genesis-Scheibe wich nur der Wald
    // (ein eigener Filter im Pflanz-Gang): 28 promotete Bäume, 23 Streu-Zellen, 4 Kachel-Pflanzen und der Hain der KI standen
    // über ihr (gate:haus-welt W8). `absage(wo)` hört, wo ein Wurf fiel ("haus" | "lichtung") — der Hain der KI und des
    // Chats sagt es laut (`_ergebnisSatz`), nie still „gewachsen". Seit Welle L Folge setzt auch der Spieler durch sie:
    // der Bau-Modus (`confirmBuild`) und sein Phantom (`tickBuildMode`, das Urteil `_naturWand`).
    _naturSetzen(name, position, opts, setzen, absage) {
        const wo = this._naturWand(name, position, opts);
        if (wo) {
            if (absage) absage(wo);
            return null;
        }
        // die Wurzel nennt ihre Absage durch dieselbe Absage (`opts.absage`)
        return setzen
            ? setzen()
            : this.spawnArchitecture(name, position, absage ? Object.assign({}, opts, { absage }) : opts);
    }

    // Das Urteil der Natur-Wand für einen Wurf an `position` ("haus" | "lichtung" | "wagen" | "wasser" | false) — der EINE Leser von
    // Grundriss und Krone; `_naturSetzen` setzt danach, das Bau-Phantom färbt sich danach. NATUR WEICHT DEM WASSER (Schau-2
    // wasser-wahrheit): ein benannter Wurf steht nie, wo sein Fuß kein Land ist (`_stammFussLand`: die Achse und der
    // Fuß-Kreis, 5 cm über dem Spiegel — der Wald plante bis dahin gegen den Bezug der Ufer-Bänder, das Bau-Phantom stand am
    // Fluss grün, und die Wand fragte bis zur Gegenprüfung nur die Achse). Die Nah-Streu (ohne
    // Namen) und die Nah-Wiese fragen beim Wurf dasselbe Urteil (`_nassAt` über ihrem gezeichneten Boden), ihr Schilf steht im
    // Ufer-Wasser.
    _naturWand(name, position, opts) {
        if (!position) return false;
        const g = this._ortWand(name, position, opts);
        if (g) return g;
        if (this._imWagen(position.x, position.z, 0.8)) return "wagen";
        return name && !this._stammFussLand(position.x, position.z, 0.05) ? "wasser" : false;
    }

    // DIE WAND DES ORTS (K20): der Grundriss (`_imGrundriss`, die Krone des Wurfs) — die Hälfte der Natur-Wand, die der Ort
    // trägt. Der Wagen fährt und das gezeichnete Wasser folgt dem Laden der Chunks: beide urteilen nur über das Setzen
    // (`_naturWand`); das Wasser des Gesetzes trägt schon der Dart (`planForestCell`). Leser: `_naturWand` und das Wald-Gesetz
    // des Solitärs (`_forestStehtFrei`), dessen Antwort `_ortGestaltSame` am Stand der Grundrisse merkt.
    // DER GRUND DES PLANS (flur K11a): das Haus, das der Plan des Orts trägt, aber noch nicht steht, hält seinen Grund schon —
    // der EINE Grundriss-Leser des Erdbaus (gelaende-core `erdbauGrund`: der Körper-Satz jedes Hauses aus `ortPlan`, der Leser
    // der Nah-Wiese). Bis hier kannte die Wand nur gesetzte Häuser: solange der Zug des Orts sein Haus nicht gehoben hatte,
    // ließ sie jeden Wurf in seinem Grund durch (24 von 24 Orten, 11 018 von 11 018 Würfen des Walds), und der Baum wartete
    // auf die Räumung des kommenden Hauses.
    _ortWand(name, position, opts) {
        const g = this._imGrundriss(position.x, position.z, 0.8, this._naturKrone(name, opts));
        if (g) return g;
        return globalThis.__gelaendeCore.erdbauGrund(this._erdbauLage(), position.x, position.z, 0.8) ? "haus" : false;
    }

    // Liegt (x, z) in der Hülle eines Studio-Wagens (+ `rand`, der Stamm; eine Krone darf über das Dach)? Ein Wagen ist Bau,
    // nie Natur — aber kein Grundriss: er fährt, kein Haus räumt (`_grundrissRaeumen`) die Natur aus ihm, nur die Natur-Wand
    // (`_naturWand`) wirft keinen Baum in ihn (K12 Fahr-Bahn — Befund: nach dem Platz des Vorschau-GT setzte die Wald-Schlange,
    // `_tickPendingVegSpawns`, eine Tanne 2,1 m vor seinen Ursprung, in die Hülle; W 2 s brachte 0,08 m). Je Frage zählt die
    // lebende Lage der Wagen (das Blocker-Netz, wenige je Welt).
    _imWagen(x, z, rand) {
        for (const w of this._blockerMit("moveable")) {
            if (!w._fahrAchseX || !w.position) continue;
            const dx = x - w.position.x;
            const dz = z - w.position.z;
            const u = this._fahrUmriss(w);
            if (dx * dx + dz * dz > (Math.max(u.bug, -u.heck) + u.hw + rand) ** 2) continue;
            const ry = Number.isFinite(w._rideYaw)
                ? w._rideYaw
                : (Number.isFinite(w.rotationY) ? w.rotationY : 0) + Math.PI / 2;
            const l = dx * Math.sin(ry) + dz * Math.cos(ry);
            const q = dx * Math.cos(ry) - dz * Math.sin(ry);
            if (l >= u.heck - rand && l <= u.bug + rand && Math.abs(q) <= u.hw + rand) return true;
        }
        return false;
    }

    // Steht der Fuß eines Stamms an (x, z) auf dem Land? Die Achse und acht Punkte auf dem Fuß-Kreis (`STAMM_FUSS_M`) fragen
    // das Land eines Werks (`_landAt`, `marge` m über dem Spiegel) — die Achse zuerst (der billige Beweis). Leser: die
    // Natur-Wand (`_naturWand`) und die Würfe des Satzes (`_dslSpawnStudioItems`).
    _stammFussLand(x, z, marge) {
        if (!this._landAt(x, z, marge)) return false;
        const R = AnazhRealm.STAMM_FUSS_M;
        for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4;
            if (!this._landAt(x + Math.cos(a) * R, z + Math.sin(a) * R, marge)) return false;
        }
        return true;
    }

    // Die Krone eines Natur-Wurfs in der Welt (m) — wie weit er über seinen Ort reicht: der EINE Kronen-Radius seiner Art
    // (`_kronenRadiusFuer`: `FOREST.crown[art] × Größe`, die Kronen-Schüchternheit T des Wald-Gesetzes) × die Welt-Skala der
    // Art (`_foundryWorldScaleMatrix`, dieselbe, mit der der Baum gezeichnet wird); 0 für alles ohne Krone. Die Art:
    // `_lodSpecies` (Wald, Eintrag), die gewachsene Art des Bauplans (Promotion: `grown_…` → `_grownSpecies`), sonst der
    // Name; die Größe: `scale` (Wurf-Optionen, Streu-Zelle oder Eintrag). Gemessen 06.10. (echte GPU, die weiteste
    // Ast-Spitze der gezeichneten Instanz): die Studio-Tanne trägt bei T 3,0 m Äste bis 11,7 m, die Fichte bei T 2,6 m bis
    // 13,2 m, die Birke bei T 3,6 m bis 12,4 m. Je Art einmal gerechnet (die Streu fragt je Zelle); die LIVE-Quelle der
    // Welt-Skala (`PORTAL_RENDER_CONFIG.placement`) und das Buch (seine Wald-Arten) leeren den Merker mit ihrer Identität.
    _naturKrone(name, o) {
        const bp = name && this.state.blueprints ? this.state.blueprints[name] : null;
        const art = (o && o._lodSpecies) || (bp && bp._isGrown && bp._grownSpecies) || name;
        if (!art) return 0;
        const rc = AnazhRealm._studioRenderConfig;
        const quelle = rc && rc.placement ? rc.placement : null;
        const buch = this._foundry ? this._foundry.recipes : null;
        if (!this._kroneWeltK || this._kroneWeltQuelle !== quelle || this._kroneWeltBuch !== buch) {
            this._kroneWeltK = new Map();
            this._kroneWeltQuelle = quelle;
            this._kroneWeltBuch = buch;
        }
        let k = this._kroneWeltK.get(art);
        if (k === undefined) {
            // jede Baum-Art trägt eine Krone: die des Wald-Gesetzes (phyto-core planForestCell: `FOREST.crown[art] || 4`) —
            // `_kronenRadiusFuer` kennt nur die Wald-Arten (die Kronen-Karte malt den Wald), die Streu-Bäume (Buche, Palme,
            // Zypresse, Karst) tragen die 4 m des Gesetzes
            const t = /^baum_/.test(art) ? this._kronenRadiusFuer(art, 1) || 4.0 : 0;
            k = t ? t * (this._foundryWorldScaleMatrix(this._foundryPresetFor(art)).elements[0] || 1) : 0;
            this._kroneWeltK.set(art, k);
        }
        return k > 0 ? k * (o && Number.isFinite(o.scale) && o.scale > 0 ? o.scale : 1) : 0;
    }

    // Liegt (x, z) in einem Grundriss (`_grundrissVon`) oder auf der Fläche eines Dorfs (`_aufWeg`)? Drei Arten tragen einen
    // Grundriss: die Häuser einer Siedlung (die gedrehte Box um ihre Mitte plus `rand` — der Stamm, die Traufe; eine Krone
    // darf über das Dach), jeder andere Bau (die Hülle seiner Blocker-Boxen, K52: Tor, Esse, Brunnen, der Würfel des Spielers)
    // und die erklärten Flächen des Genesis-Orts (`_genesisFlaeche`: der Plan der Welt — Kern, Ring, Allee, Wiese, Ufer, Teich,
    // die Bühnen; am Freiraum der Tore samt der Reichweite des Wurfs, `max(rand, krone)` — über ihm steht keine Krone). Das
    // Gitter (32 m, Zahlen-Schlüssel — die Streu fragt je Zelle) hält die Bauten; es entsteht faul aus den Einträgen und fällt
    // bei jedem Spawn/Abriss eines Baus mit Grundriss. `ohne`: ein Eintrag, dessen eigener Grund nicht zählt (der Wurf, den die
    // Räumung fragt — `_naturRaeumen`). Rückgabe: "lichtung" | "haus" | "bau" | "weg" | false.
    _imGrundriss(x, z, rand = 0.8, krone = 0, ohne = null) {
        const G = AnazhRealm.GRUNDRISS_ZELLE;
        const schluessel = AnazhRealm._grundrissSchluessel;
        const gitter = this._grundrissStand();
        const reich = Math.max(rand, krone);
        if (this._genesisFlaeche(x, z, reich)) return "lichtung";
        const l = gitter.zellen.size ? gitter.zellen.get(schluessel(Math.floor(x / G), Math.floor(z / G))) : null;
        if (l)
            for (const e of l) {
                if (e === ohne) continue;
                const fp = this._grundrissVon(e);
                if (!fp) continue;
                // die Hülle eines Baus liegt achsparallel in der Welt (`welt`), das Haus gedreht um seine Gier
                const ry = fp.welt ? 0 : Number.isFinite(e.rotationY) ? e.rotationY : 0;
                const c = Math.cos(ry);
                const sn = Math.sin(ry);
                const dx = x - e.position.x;
                const dz = z - e.position.z;
                if (
                    Math.abs(dx * c - dz * sn - fp.ox) <= fp.ex + rand &&
                    Math.abs(dx * sn + dz * c - fp.oz) <= fp.ez + rand
                )
                    return fp.welt ? "bau" : "haus";
            }
        return this._aufWeg(x, z, rand, ohne && ohne._trittBox) ? "weg" : false;
    }

    // Liegt (x, z) auf einer Fläche, die ein Dorf dem Boden gibt (K52) — Straße, Feldweg, Platz, Anger, Acker, die
    // Trittfläche einer Ausstattung: die Formen der EINEN Wege-Karte (`wegeKarte.siedlungen`, je Siedlung ihre Hülle als
    // Vorfilter), dieselben Abstände, mit denen `_wegeKarteMale` den Boden malt, plus `rand` (der Stamm; eine Krone darf
    // über den Weg; der Gras-Anger trägt seine eigene Grenze `sperr`). Das Gesetzbuch des Dorfs pflanzt seine Bäume nach
    // derselben Regel neben Weg, Platz und Acker (fachwerk-core). Vorher urteilte nur die Wiese über den Weg: im Dorf der
    // Zelle −4,−4 standen 3 Tannen und 1 Birke auf seinen Wegen. Die Flächen stehen im Gitter der Grundrisse (`wege`, jede
    // Fläche mit 1 m Rand — der Stamm-Rand ist 0,8 m): die Frage kostet die Flächen ihrer Zelle, nie alle besuchten Dörfer.
    // `ohneFlaeche`: eine Fläche, die nicht zählt (die Trittfläche des Wurfs, den die Räumung fragt).
    _aufWeg(x, z, rand, ohneFlaeche = null) {
        const G = AnazhRealm.GRUNDRISS_ZELLE;
        const l = this._grundrissStand().wege.get(
            AnazhRealm._grundrissSchluessel(Math.floor(x / G), Math.floor(z / G))
        );
        if (!l) return false;
        for (const b of l) {
            if (b.quelle === ohneFlaeche) continue;
            if (x < b.x0 - rand || x > b.x1 + rand || z < b.z0 - rand || z > b.z1 + rand) continue;
            for (const f of b.formen)
                if (AnazhRealm._wegeFormAbstand(f, x, z) < (f.sperr !== undefined ? f.sperr : rand)) return true;
        }
        return false;
    }

    // DER STAND DER GRUNDRISSE (K20): das Gitter der Häuser, Bauten, Lichtungen und Dorf-Flächen, faul aus den Einträgen und
    // der Wege-Karte gebaut; ein neuer oder gefallener Grundriss legt es AM ORT neu (`_grundrissFaellt` → `_grundrissAmOrt`), ohne
    // Kasten ganz. Leser: `_imGrundriss` und wer eine Antwort merkt, die durch die Natur-Wand geht (die Gestalt des Orts
    // `_foundryGestaltFor`, die Streu-Gestalt `_scatterFoundrySeed`: ein neues Haus über einem Nachbarn macht den Baum daneben frei).
    _grundrissStand() {
        const liste = this.state.architectures || [];
        if (this._grundrissGitter && this._grundrissGitter.liste === liste) return this._grundrissGitter;
        // je Bestand EIN Gitter (wie das Blocker-Netz, `_blockerNetz`): ein neuer Bestand (eine neue Welt, der Stand eines Ladens,
        // eine Linse) legt es neu an
        const gitter = (this._grundrissGitter = { liste, zellen: new Map(), wege: new Map() });
        for (const e of liste) this._grundrissSetzen(gitter, e);
        this._grundrissWegeIn(gitter, -Infinity, Infinity, -Infinity, Infinity);
        return gitter;
    }

    // DER GRUNDRISS AM ORT (w15-strom-takt, Gebot 7): ein Fall im Kasten x0…x1 · z0…z1 legt nur, was er ändern kann, neu — die
    // Bauten, deren Platz den Kasten erreicht (`_blockerUmPlatz`: wer dort eintrat, sich wandelte oder steht), lösen und setzen
    // ihre Zellen; die Zellen der Dorf-Flächen im Kasten samt einer Zelle Rand entstehen aus der Wege-Karte neu. Wer den Bestand
    // verlässt, löst seine Zellen selbst (`_blockerAustritt` → `_grundrissLoesen`). Bis w15-strom-takt fiel das ganze Gitter, und
    // die nächste Frage baute es aus jedem Eintrag des Bestands neu (GT 64 m/s, 60 s: 12 000 Einträge je Fall, `_grundrissStand`
    // 4,1 s Haupt-Faden in der Minute — jedes Haus eines Dorfs am Rand der Bahn räumte seine Fläche).
    _grundrissAmOrt(x0, z0, x1, z1) {
        const g = this._grundrissGitter;
        if (!g) return;
        if (g.liste !== this.state.architectures) {
            this._grundrissGitter = null; // ein anderer Bestand: die nächste Frage legt sein Gitter an
            return;
        }
        const G = AnazhRealm.GRUNDRISS_ZELLE;
        const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2];
        for (const e of this._blockerUmPlatz(mx, mz, Math.hypot(x1 - x0, z1 - z0) / 2, [])) {
            this._grundrissLoesen(e);
            this._grundrissSetzen(g, e);
        }
        const [gx0, gx1, gz0, gz1] = [
            Math.floor(x0 / G) - 1,
            Math.floor(x1 / G) + 1,
            Math.floor(z0 / G) - 1,
            Math.floor(z1 / G) + 1,
        ];
        for (let gx = gx0; gx <= gx1; gx++)
            for (let gz = gz0; gz <= gz1; gz++) g.wege.delete(AnazhRealm._grundrissSchluessel(gx, gz));
        this._grundrissWegeIn(g, gx0, gx1, gz0, gz1);
    }

    // Ein Eintrag setzt seinen Grundriss in die Zellen, die er mit 2 m Rand berührt (`_grundrissIn`: das Gitter und die Schlüssel).
    _grundrissSetzen(g, e) {
        const fp = this._grundrissVon(e);
        if (!fp) return;
        const G = AnazhRealm.GRUNDRISS_ZELLE;
        const r = Math.hypot(fp.ex, fp.ez) + Math.hypot(fp.ox, fp.oz) + 2;
        const keys = [];
        for (let gx = Math.floor((e.position.x - r) / G); gx <= Math.floor((e.position.x + r) / G); gx++)
            for (let gz = Math.floor((e.position.z - r) / G); gz <= Math.floor((e.position.z + r) / G); gz++) {
                const k = AnazhRealm._grundrissSchluessel(gx, gz);
                let l = g.zellen.get(k);
                if (!l) g.zellen.set(k, (l = []));
                l.push(e);
                keys.push(k);
            }
        e._grundrissIn = { g, keys };
    }

    // Ein Eintrag löst seinen Grundriss aus dem Gitter, in dem er steht (der Fall am Ort, der Austritt aus dem Bestand).
    _grundrissLoesen(e) {
        const m = e && e._grundrissIn;
        if (!m) return;
        e._grundrissIn = null;
        if (m.g !== this._grundrissGitter) return;
        for (const k of m.keys) {
            const l = m.g.zellen.get(k);
            const i = l ? l.indexOf(e) : -1;
            if (i < 0) continue;
            l.splice(i, 1);
            if (!l.length) m.g.zellen.delete(k);
        }
    }

    // Die Flächen der Dörfer (`_aufWeg`) in den Zellen gx0…gx1 · gz0…gz1: je Siedlung der Wege-Karte und Zelle die Formen, die sie
    // mit 1 m Rand berühren ({ quelle, Hülle, formen }) — bis stadt-erwachen stand die Hülle in jeder Zelle mit ALLEN Formen: im
    // Dorf nH 300 (bis 900 Formen) fragte jeder Punkt jede, die Räumung seiner Flächen (`_wegeRaeumen`) kostete den Takt nach dem
    // Erwachen 73 ms.
    // DIE HÜLLE ZUERST (w25-stadt-takt, Lehre 25 — die Räumung kostet ihren Ort, nie die Welt): eine Siedlung, deren Hülle (`x0…x1`,
    // `z0…z1`: die Formen samt ihrer Ausdehnung, `_wegeFormRadius`) mit dem Rand von 1 m die Zellen nicht erreicht, legt dort keine
    // Form — sie fällt vor ihren Formen (der Rand 1,001 m trägt die Rundung der Hülle). Bis hier ging jede Räumung am Ort
    // (`_grundrissAmOrt`) jede Form jeder Siedlung der Karte: Messort stadt, 70 Siedlungen mit 2 400 Formen, je Kasten 0,13 ms
    // (Null-Renderer), das neue Dorf im Gang 23 ms in EINEM Takt (Radeon, gate:geh-zerlegung).
    _grundrissWegeIn(g, gx0, gx1, gz0, gz1) {
        const wk = this.state.wegeKarte;
        if (!wk) return;
        const G = AnazhRealm.GRUNDRISS_ZELLE;
        for (const b of wk.siedlungen) {
            if (
                Math.floor((b.x1 + 1.001) / G) < gx0 ||
                Math.floor((b.x0 - 1.001) / G) > gx1 ||
                Math.floor((b.z1 + 1.001) / G) < gz0 ||
                Math.floor((b.z0 - 1.001) / G) > gz1
            )
                continue;
            const je = new Map();
            // nur die Formen, die den Kasten der Zellen erreichen können (`_wegeFormenIm`: das Raster der Siedlung)
            for (const f of this._wegeFormenIm(b, gx0 * G, (gx1 + 1) * G, gz0 * G, (gz1 + 1) * G)) {
                if (f.sperr === -Infinity) continue; // der Rasen eines Plans ist kein Weg (`_stlWegeBuild`)
                const r = AnazhRealm._wegeFormRadius(f) + 1;
                const [ax0, ax1] = [
                    Math.max(gx0, Math.floor((Math.min(f.ax, f.bx) - r) / G)),
                    Math.min(gx1, Math.floor((Math.max(f.ax, f.bx) + r) / G)),
                ];
                const [az0, az1] = [
                    Math.max(gz0, Math.floor((Math.min(f.az, f.bz) - r) / G)),
                    Math.min(gz1, Math.floor((Math.max(f.az, f.bz) + r) / G)),
                ];
                for (let gx = ax0; gx <= ax1; gx++)
                    for (let gz = az0; gz <= az1; gz++) {
                        const k = AnazhRealm._grundrissSchluessel(gx, gz);
                        let e = je.get(k);
                        if (!e) {
                            je.set(k, (e = { quelle: b, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, formen: [] }));
                            const l = g.wege.get(k);
                            if (l) l.push(e);
                            else g.wege.set(k, [e]);
                        }
                        e.formen.push(f);
                    }
            }
        }
    }

    // Natur nach ihrer ART am Eintrag (`_lodSpecies` des Walds, die Bauplan-Präfixe baum_/busch_/grown_, der Totholz-Stamm).
    _naturArt(e) {
        return !!e._lodSpecies || e.type === "stamm_gefallen" || /^(baum_|busch_|grown_)/.test(e.type);
    }

    // Ist der Eintrag Natur? Die Art steht am Eintrag (`_naturArt`) — unabhängig davon, ob das Studio-Buch schon geladen
    // ist; sonst trägt das Gesetzbuch des
    // Terrain-Studios seine Art (`terrain:PHYTO_PRESETS`: Baum, Strauch, Fels, Farn, Totholz …; der Kern ist Pflicht —
    // unlesbar ist ein lauter Bruch, nie ein stilles „keine Natur", das nichts mehr räumt). Tor und Wagen sind nie Natur
    // (sie tragen auch eine Impostor-Zeile — die frühere Frage `_foundryPresetIsTree` hätte sie geräumt).
    _istNatur(e) {
        if (!e || typeof e.type !== "string") return false;
        if (this._naturArt(e)) return true;
        const tab =
            AnazhRealm.Gesetz("terrain:PHYTO_PRESETS", null) || AnazhRealm._kernPflichtBruch("terrain:PHYTO_PRESETS");
        const pr = this._foundryPresetForEntry(e);
        return !!(pr && Object.prototype.hasOwnProperty.call(tab, pr));
    }

    // DER EINE GRUNDRISS-LESER (siedlung.K3): die Fläche, auf der ein Bau steht — halbe Maße und Mitte, bau-lokal {ex, ez, ox,
    // oz} — aus jeder Quelle, die sie trägt. Bis siedlung-k3-hang lasen drei Leser dieselbe Zeile je auf ihre Art (der Slot,
    // der Eintrag, das Werk vor dem Bau). Der SLOT eines Exports: seine obb um ihre Mitte (Siedlungs-Rahmen wie slot.x/z; sie
    // liegt bis 1,8 m neben dem Haus-Ursprung, das Hof-Haus 4 m), gedreht in den Rahmen des Hauses. Das FUNDAMENT eines
    // Eintrags oder der Optionen eines Werks (die Siedlung reicht es aus der obb des Exports). Beide tragen `saum`: das Haus
    // eines Orts steht auf der Platte seines Erdbaus, dem Grundriss samt dem Saum des Orts-Gesetzes (fachwerk
    // `ORT_GESETZ.saumM`). Die HÜLLE eines Hauses (bis sie kommt, ihr Gesetz: `_hausHuelleKommt`). Mit `art` (der Typ eines
    // Werks VOR seinem Bau, `seed` sein Same) spricht danach das Gesetzbuch der Architektur: ein HAUS misst seinen Mass-Bau
    // (fachwerk `massBau(hausParams(Rezept, Stempel))` mit der Gestalt seines Samens — dieselbe Zeile, aus der der Export sein
    // obb und seine Tür nimmt, und der Bau, den der Worker für diesen Samen baut: `_foundryVariantFor`), die AUSSTATTUNG ihre
    // Trittfläche (`fx.tritt` × Größe); beides × die Welt-Skala der Gestalt × die Größe, gemerkt je Gestalt, Same, Größe und
    // Stempel. Ohne `art` die Hülle der Blocker-Boxen eines Baus (`welt`: achsparallel in der Welt, K52); die Flächen des
    // Genesis-Orts sind kein Bau, sie trägt der Plan (`_genesisFlaeche`). Null für Natur, für was
    // fährt (der Wagen urteilt über `_imWagen`, er räumt nichts), für den freien Körper des Lösers (`_frei`), für einen Bau
    // ohne Boxen und ein Werk ohne Grundriss-Gesetz.
    _grundrissVon(e, art, seed) {
        if (!e) return null;
        const saum = globalThis.__fachwerkCore.ORT_GESETZ.saumM;
        const ob = e.obb;
        if (ob && Number.isFinite(ob.ex) && Number.isFinite(ob.ez) && ob.ex > 0 && ob.ez > 0) {
            const rc = Math.cos(e.phi || 0);
            const rs = Math.sin(e.phi || 0);
            const dxw = Number.isFinite(ob.cx) ? ob.cx - e.x : 0;
            const dzw = Number.isFinite(ob.cz) ? ob.cz - e.z : 0;
            return {
                ex: ob.ex,
                ez: ob.ez,
                ox: dxw * rc - dzw * rs,
                oz: dxw * rs + dzw * rc,
                saum,
                tuer: e.tuer || null,
            };
        }
        const f = e.fundament;
        if (f && Number.isFinite(f.ex) && Number.isFinite(f.ez))
            return {
                ex: f.ex,
                ez: f.ez,
                ox: Number.isFinite(f.ox) ? f.ox : 0,
                oz: Number.isFinite(f.oz) ? f.oz : 0,
                saum,
                tuer: e.tuer || null,
            };
        // DIE HÜLLE TRÄGT DEN GRUNDRISS (K16, gate:kamera-leib K2): ein Haus ohne Fundament-Zeile (gesetzt vom Spieler, der KI,
        // einer Probe) hatte keinen — die Natur wuchs hinein (eine Kiefer im haus_alemannisch der Mess-Wiese). Die festen Boxen
        // der Studio-Hülle (`_hausHuelleSetzen`) sind sein Grundriss, gemerkt je Hülle (bauen.K5: der Hof des Hof-Hauses liegt
        // außerhalb seines Kerns). EINE HÜLLE JE HAUS (eine-huelle): bis sie kommt, spricht ihr Gesetz (unten) — der Kern seiner
        // Tür-Zeile (W × D) war ein zweiter Grundriss desselben Hauses; die Hülle räumt bei ihrer Ankunft (`_grundrissRaeumen`).
        const hu = e._hausHuelle;
        if (hu) {
            const m = e._grundrissHuelle;
            if (m && m.hu === hu) return m.fp;
            const fest = AnazhRealm._huelleVon(hu, "fest", "fachwerk:__huelle") || [];
            let x0 = Infinity,
                x1 = -Infinity,
                z0 = Infinity,
                z1 = -Infinity;
            for (const q of fest)
                if (q.art === "box") {
                    x0 = Math.min(x0, q.c[0] - q.h[0]);
                    x1 = Math.max(x1, q.c[0] + q.h[0]);
                    z0 = Math.min(z0, q.c[2] - q.h[2]);
                    z1 = Math.max(z1, q.c[2] + q.h[2]);
                }
            const k = Number.isFinite(e._hausHuelleSkala) ? e._hausHuelleSkala : 1;
            const fp =
                x1 > x0 && z1 > z0
                    ? {
                          ex: ((x1 - x0) / 2) * k,
                          ez: ((z1 - z0) / 2) * k,
                          ox: ((x0 + x1) / 2) * k,
                          oz: ((z0 + z1) / 2) * k,
                      }
                    : null;
            e._grundrissHuelle = { hu, fp };
            if (fp) return fp;
        }
        // BIS DIE HÜLLE KOMMT, SPRICHT IHR GESETZ (same.kopplung.aufwaerts#1): ein Haus ohne Fundament-Zeile, dessen Hülle noch
        // kommt (`_hausHuelleKommt`), misst den Mass-Bau seiner Art und seines Samens — die Zeile, aus der der Worker die Hülle
        // baut. Bis hier trug das Haus des Spielers und der KI im Zug seines Baus keinen Grundriss: sein Akt fiel still
        // (`_werkAkt`, 0 Taten, 0 von 10 Orten im Umkreis), die Räumung seines Grunds wartete auf die Hülle.
        // OB DIE ART EIN HAUS-GESETZ TRÄGT, ist eine Funktion ihres Typs und des Buchs: gemerkt je Art (`_hausArt`, Schlüssel das
        // Buch `_foundry.recipes`), der Grundriss je Werk (`_grundrissArt`) — die Frist eines brechenden Werks fragte je Grundriss
        // eines Nachbarn das Preset seiner Art (stand-takt DRUCK-SOLL, Bruch in 24 m: main 1663, mit dem Frager je Ruf 2137 Einheiten,
        // Soll 1758). Ohne Foundry kein Buch, also kein Gesetz; ein Werk mit Gesetz ohne Grundriss bricht in `_werkAkt` beim Namen.
        if (art === undefined && !hu && typeof e.type === "string") {
            const buch = this._foundry && this._foundry.recipes;
            if (!this._hausArt || this._hausArtBuch !== buch) [this._hausArtBuch, this._hausArt] = [buch, new Map()];
            let hausGesetz = this._hausArt.get(e.type);
            if (hausGesetz === undefined) {
                const g = this._grundrissGesetz(e.type);
                this._hausArt.set(e.type, (hausGesetz = !!(g && g.rec.kind === "haus")));
            }
            if (hausGesetz) {
                const m = e._grundrissArt;
                if (m) return m.fp;
                const fp = this._grundrissVon(e, e.type, e.seed);
                if (fp) e._grundrissArt = { fp };
                return fp;
            }
        }
        if (art !== undefined) {
            // DAS FUNDAMENT AUS DEM GESETZBUCH DES BAUPLANS (`gesetzbuch` · `grund`, die Mühle: fachwerk `muehleSubstanz`) — die
            // Teile am Grund, nie was im Bett des Laufs steht (das Rad); ohne Rezept im Buch spricht der Bauplan selbst
            const bpA = this.state.blueprints && this.state.blueprints[art];
            if (bpA && bpA.gesetzbuch && bpA.grund) {
                const [G, k] = [bpA.grund, Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1];
                return { ex: G.ex * k, ez: G.ez * k, ox: G.ox * k, oz: G.oz * k, tuer: null };
            }
            const g = this._grundrissGesetz(art);
            if (!g) return null;
            const { preset, pre, rec } = g;
            const same = Number.isFinite(seed) ? seed : e.seed;
            const gestalt = this._foundryVariantFor(Number.isFinite(same) ? same : 0, preset);
            if (gestalt == null) return null; // Buch kalt: kein Grundriss, kein Urteil (die Wurzel blockiert den Bau ohnehin)
            const ov = e.studioOv && typeof e.studioOv === "object" && !Array.isArray(e.studioOv) ? e.studioOv : null;
            const k =
                (this._foundryWorldScaleMatrix(preset).elements[0] || 1) *
                (Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1);
            const key = `${preset}|${gestalt}|${k}|${ov ? JSON.stringify(ov) : ""}`;
            const M = this._grundrissGesetzMerker || (this._grundrissGesetzMerker = new Map());
            if (M.has(key)) return M.get(key);
            let fp = null;
            if (rec.kind === "haus") {
                const hausParams =
                    AnazhRealm.Gesetz("fachwerk:hausParams", null) ||
                    AnazhRealm._kernPflichtBruch("fachwerk:hausParams");
                const massBau =
                    AnazhRealm.Gesetz("fachwerk:massBau", null) || AnazhRealm._kernPflichtBruch("fachwerk:massBau");
                const p = hausParams(pre, ov);
                if (!(ov && ov.seed != null)) p.seed = gestalt;
                const B = massBau(p);
                const x = B && B.ext;
                if (x && [x.x0, x.x1, x.z0, x.z1].every(Number.isFinite)) {
                    const dm = B.dims && B.dims.tuer;
                    fp = {
                        ex: ((x.x1 - x.x0) / 2) * k,
                        ez: ((x.z1 - x.z0) / 2) * k,
                        ox: ((x.x0 + x.x1) / 2) * k,
                        oz: ((x.z0 + x.z1) / 2) * k,
                        tuer:
                            dm && [dm.x, dm.z, dm.w].every(Number.isFinite)
                                ? { x: dm.x * k, z: dm.z * k, w: dm.w * k }
                                : null,
                    };
                }
            } else {
                const tr = pre.fx && pre.fx.tritt;
                const gr =
                    (ov && Number.isFinite(ov.groesse)
                        ? ov.groesse
                        : pre.s && Number.isFinite(pre.s.groesse)
                          ? pre.s.groesse
                          : 1) * k;
                if (tr && tr.typ === "kreis" && tr.r > 0)
                    fp = { ex: tr.r * gr, ez: tr.r * gr, ox: 0, oz: 0, tuer: null };
                else if (tr && tr.ex > 0 && tr.ez > 0)
                    fp = { ex: tr.ex * gr, ez: tr.ez * gr, ox: 0, oz: 0, tuer: null };
            }
            if (M.size >= 256) M.clear();
            M.set(key, fp);
            return fp;
        }
        if (!e.position) return null;
        // DER GRUNDRISS JEDES BAUS (K52): ein Tor, eine Esse, ein Brunnen, ein Marktstand, der Würfel des Spielers trugen
        // keinen — die Natur warf in sie (am Genesis-Ring ein Kristall 1,2 m vor dem Tor des Terrain-Studios). Die Hülle seiner
        // Blocker-Boxen (die Welt-AABB jeder Box) ist sein Grundriss, gemerkt je Box-Satz; die billigen Filter zuerst.
        const boxen = e.blockerAABBs;
        if (!boxen || !boxen.length) return null;
        const m = e._grundrissBoxen;
        if (m && m.satz === boxen) return m.fp;
        let fp = null;
        // DER FREIE KÖRPER DES LÖSERS (`_frei`: Kiste, Fass, Trümmer) wandert wie der Wagen — er trägt keinen Grundriss. Bis
        // same.physik.reaktion#2 räumte jeder bei seiner Geburt die Natur und baute die Kacheln der Nah-Wiese neu, sein
        // Grundriss blieb am Ort der Geburt stehen, während er lag, wo der Löser ihn hielt (die Druckwelle an 52 Scheiben:
        // 260 Geburten, 468 von 1 061 ms in `_grundrissRaeumen`, GTX 1050)
        if (!(e.affordances && e.affordances.moveable) && !e._frei && !this._istNatur(e)) {
            let x0 = Infinity,
                x1 = -Infinity,
                z0 = Infinity,
                z1 = -Infinity;
            for (const b of boxen) {
                if (b.minX < x0) x0 = b.minX;
                if (b.maxX > x1) x1 = b.maxX;
                if (b.minZ < z0) z0 = b.minZ;
                if (b.maxZ > z1) z1 = b.maxZ;
            }
            if (x1 > x0 && z1 > z0)
                fp = {
                    ex: (x1 - x0) / 2,
                    ez: (z1 - z0) / 2,
                    ox: (x0 + x1) / 2 - e.position.x,
                    oz: (z0 + z1) / 2 - e.position.z,
                    welt: true,
                };
        }
        e._grundrissBoxen = { satz: boxen, fp };
        return fp;
    }

    // Ein Bau mit Grundriss steht: was die Natur schon in ihn geworfen hat, fällt — der Wald und die Streu standen oft vor
    // dem Dorf (das Auto-Dorf entsteht ab 260 m, die Streu-Region reicht 384 m), . Natur-Einträge (`_istNatur`), die lebenden Streu-Zellen jeder
    // Schicht (`_streuZelleRaeumen`) und die Nah-Streu-Kacheln über dem Grundriss (sie bauen durch die Wand neu). Der billige Orts-Filter zuerst, die Art-Frage nur für Betroffene
    // (Lehre 25). Leser: `spawnArchitecture` (die Wurzel jedes Baus mit Grundriss), `_hausHuelleSetzen` (die Hülle bringt ihn)
    // und das Laden. Gibt die Zahl der geräumten
    // Natur-Stücke.
    // DER GEERBTE GRUND (same.physik.reaktion#2): `gehalten` ist der Kasten [x0, z0, x1, z1], den der Vorgänger des Baus am Ort
    // bis zu diesem Ruf als Grundriss hielt (der Rest eines Einsturzes steht, wo sein Werk stand — `_werkBricht`). Liegt der
    // Grundriss des Baus darin, hat die Natur-Wand dort nichts gesetzt: nichts fällt, das Gitter nimmt den Eintrag, und nur
    // wo der Bau Fläche frei gibt, wächst der Halm neu. Vorher räumte jeder Rest die Fläche seines Werks ein zweites Mal
    // (GTX 1050, Mess-Wiese, 52 brechende Werke einer Druckwelle: 52 × 1,75 ms, die Kacheln der Wiese und der Streu um jeden
    // Rest fielen und bauten neu).
    _grundrissRaeumen(haus, gehalten = null) {
        const fp = this._grundrissVon(haus);
        if (!fp) return 0;
        if (gehalten && fp.welt) {
            const p = haus.position;
            const b = [p.x + fp.ox - fp.ex, p.z + fp.oz - fp.ez, p.x + fp.ox + fp.ex, p.z + fp.oz + fp.ez];
            const T = 1e-3;
            if (
                b[0] >= gehalten[0] - T &&
                b[1] >= gehalten[1] - T &&
                b[2] <= gehalten[2] + T &&
                b[3] <= gehalten[3] + T
            ) {
                const g = this._grundrissGitter;
                if (g && g.liste === this.state.architectures) {
                    this._grundrissLoesen(haus);
                    this._grundrissSetzen(g, haus);
                }
                const frei = 0.01; // gibt der Bau mehr als 1 cm Fläche frei, fragt der Halm dort die Wand neu
                if (
                    b[0] > gehalten[0] + frei ||
                    b[1] > gehalten[1] + frei ||
                    b[2] < gehalten[2] - frei ||
                    b[3] < gehalten[3] - frei
                )
                    this._nahWieseNeuIn(gehalten[0] - 3, gehalten[1] - 3, gehalten[2] + 3, gehalten[3] + 3);
                return 0;
            }
        }
        const [x, z, r] = [haus.position.x, haus.position.z, fp.ex + fp.ez + Math.abs(fp.ox) + Math.abs(fp.oz) + 3];
        // der Halm fragt den Bau mit Boxen wie die Streu (w20-lack-spiegel): seine Kacheln wachsen mit — das Haus trägt sein Erdbau
        if (fp.welt) this._nahWieseNeuIn(x - r, z - r, x + r, z + r);
        return this._naturRaeumen(x, z, r, false, haus);
    }

    // DIE RÄUMUNG EINER FLÄCHE (K52): jede Natur im Quadrat ±r um (hx, hz), die die Natur-Wand dort nicht mehr setzte
    // (`_imGrundriss` — Grundriss, Lichtung samt Krone, Weg des Dorfs), fällt: Einträge, lebende Streu-Zellen, und die
    // Nah-Streu-Kacheln wachsen durch die Wand neu. Leser: `_grundrissRaeumen` (ein Bau) und `_wegeRaeumen` (die Fläche eines
    // Dorfs, im Takt der Wege-Karte). `mitKrone`: eine Lichtung fragt die Krone, die Suche reicht eine Streu-Region weiter.
    // `ausser` ist der Bau selbst. Ein Werk des Spielers (`werk`) weicht nie (`_weichtDemBau`, die Wiederkehr): bis dahin nahm
    // die Räumung es nach seinem Stoff und nannte es nur. Gibt die Zahl der geräumten Natur-Stücke.
    _naturRaeumen(hx, hz, r, mitKrone, ausser) {
        // die Welt regt sich, bevor geräumt wird: der Gang schreibt die Nah-Streu-Kacheln (`nahStreu.kacheln`, über
        // `_nahStreuKachelEntsorgen` ihren `zustand`) — die Stand-Wache weckt die Fege-Takte (gate:stand-takt, Schreiber-Wand)
        this._weltRegt();
        const RM = AnazhRealm.SCATTER.regionM;
        const weit = mitKrone ? RM : 0; // eine Krone reicht nie über eine Streu-Region
        this._grundrissFaellt(hx - r - weit, hz - r - weit, hx + r + weit, hz + r + weit);
        const weg = [];
        let ausStand = null; // je Eintrag, den der Stand trägt (`_standBauten`), wem er weicht
        // DER WURF MIT BOXEN WEICHT MIT SEINEM LEIB (w22-dorf-reload): ein Wurf des Felds, der nicht Natur ist (der Akt des Nexus —
        // Wasserfall, Tempel, Fraktal —, die Feuerstelle), fällt, sobald seine Boxen den neuen Bau `ausser` treffen — dieselbe Wand,
        // die sie dem Bau sonst stellten (`_bauFrei` gegen ihn allein); bis hier fiel er nur mit seiner Mitte im Grundriss
        const fa = ausser && ausser.position && this._grundrissVon(ausser);
        const trifft = (e) =>
            !!fa &&
            !this._istNatur(e) &&
            !this._bauFrei(
                ausser.position.x,
                ausser.position.z,
                fa.welt ? 0 : ausser.rotationY || 0,
                fa,
                fa.welt ? null : ausser.tuer,
                ausser.position.y - 0.5,
                e
            );
        // die Nähe aus dem Platz-Netz (`_blockerUmPlatz`, eine Obermenge des Quadrats), nie der ganze Bestand
        for (const e of this._blockerUmPlatz(hx, hz, r + weit, [])) {
            if (e === ausser || !e.position) continue;
            if (Math.abs(e.position.x - hx) > r + weit || Math.abs(e.position.z - hz) > r + weit) continue;
            if (!this._weichtDemBau(e)) continue;
            const k = mitKrone ? this._naturKrone(e.type, e) : 0;
            // ein Wurf mit eigenem Grund (die Feuerstelle: ihr Grundriss, ihre Trittfläche) liegt nie in sich selbst
            const wem = this._imGrundriss(e.position.x, e.position.z, 0.8, k, e) || (trifft(e) ? "bau" : false);
            if (!wem) continue;
            weg.push(e);
            if (e._ausGesetz !== true) (ausStand || (ausStand = new Map())).set(e, wem);
        }
        // die Natur weicht still (speicher.K3): kein Verlust im Tagebuch, kein Abschied — bis hier füllten die Räumungen der Orte
        // am Weg das Tagebuch (5 km: 170 von 200 Einträgen „Struktur wurde abgebaut", die Genesis fiel aus dem Deckel)
        for (const e of weg) this.removeArchitecture(e, { still: true });
        // DER BAU DES STANDS WEICHT NIE OHNE EIN WORT (fluss17): was das Gesetz wirft (`_ausGesetz`), wächst mit der Saat wieder — was
        // der Stand trägt (`_standBauten`: der Akt des Felds — Wasserfall, Tempel, Haus —, der gepflanzte Baum des Nexus), kehrt nie
        // wieder. Er weicht dem Ort wie zuvor (K10-6, `_weichtDemBau`), doch beim Namen: Art, Ort und wem, der Bau dazu im Tagebuch.
        // Bis hier fiel er still: an der Meister-Welt (Daetert, 5.12.) nahm jede Wiederkehr der Flächen eines Orts dem Stand einen
        // Bau (in 25 min 2 von 7 Wasserfällen, 2 von 5 Häusern; die Probe: ein Wurf des Felds auf dem Markt, Stand-Bauten
        // 11 → 10 in 1,5 s nach der Ankunft, 0 Zeilen, 0 Einträge im Tagebuch). Das Werk (`werk`) weicht nie — sein Wagen stand
        // auf derselben Fläche weiter. Der Profi (Wube, Factorio-Wiki „Desynchronization“, heavy mode): das Spiel sichert
        // und lädt in JEDEM Takt und meldet jede Abweichung zwischen gesichertem und geladenem Zustand — Band: Verlust des Stands
        // über Sichern ↔ Laden 0, jeder beim Namen (`_ankunftUrteil`).
        if (ausStand)
            for (const [e, wem] of ausStand) {
                const WEM = { weg: "einer Fläche des Orts", haus: "dem Grundriss eines Hauses", bau: "einem Bau" };
                this.log(
                    `STAND: „${e.type}" des Felds an ${Math.round(e.position.x)}/${Math.round(e.position.z)} weicht ${WEM[wem] || "dem Genesis-Ort"} — er verlässt den Stand`,
                    "WARN"
                );
                if (!this._istNatur(e) && typeof this.journalAppend === "function")
                    this.journalAppend("loss", ["journal.abgebaut", { art: e.type }], { type: e.type, id: e.id, wem });
            }
        // DAS TIER IM BAU: ein Wurf des Felds, geboren vor dem Bau, steht nie in ihm (`_weichtDemBau`) — vorher umschloss das
        // Haus die Herde, der Erdbau des Kellers nahm ihr den Boden (gate:haus-welt W10: 3 Hirsche im Keller des
        // haus_provenzalisch, einer auf der Diele, der Gang schob sie vor sich her und riss). Auf dem Weg geht ein Tier weiter.
        const fallen = [];
        for (const c of this.state.creatures || []) {
            if (!c || !c.position || Math.abs(c.position.x - hx) > r + weit || Math.abs(c.position.z - hz) > r + weit)
                continue;
            const wo = this._weichtDemBau(c) ? this._imGrundriss(c.position.x, c.position.z, 0) : false;
            if (wo && wo !== "weg") fallen.push(c);
        }
        for (const c of fallen) this.removeCreature(c);
        let n = weg.length;
        const map = this.state.scatterRegions;
        if (map && map.size) {
            for (let rx = Math.floor((hx - r - weit) / RM); rx <= Math.floor((hx + r + weit) / RM); rx++)
                for (let rz = Math.floor((hz - r - weit) / RM); rz <= Math.floor((hz + r + weit) / RM); rz++) {
                    const region = map.get(`${rx},${rz}`);
                    if (!region || !Array.isArray(region.cells)) continue;
                    for (const cell of region.cells) {
                        if (!cell.slots && !cell.feld) continue;
                        if (Math.abs(cell.x - hx) > r + weit || Math.abs(cell.z - hz) > r + weit) continue;
                        const k = mitKrone ? this._naturKrone(cell.species, cell) : 0;
                        if (!this._imGrundriss(cell.x, cell.z, 0.8, k)) continue;
                        this._streuZelleRaeumen(cell);
                        n++;
                    }
                }
        }
        const ns = this.state.nahStreu;
        if (ns && ns.kacheln.size) {
            const K = AnazhRealm.NAH_STREU.kachel;
            for (let tx = Math.floor((hx - r) / K); tx <= Math.floor((hx + r) / K); tx++)
                for (let tz = Math.floor((hz - r) / K); tz <= Math.floor((hz + r) / K); tz++) {
                    const k = ns.kacheln.get(`${tx},${tz}`);
                    if (k) this._nahStreuKachelFaellt(k); // sie steht, bis ihr Neubau sie ablöst
                }
        }
        return n;
    }

    // DIE SAAT FOLGT DEM GRUND (w28-funktion-welt-2): ein Erdbau (`_erdbauWirkt`) ändert den Boden der Chunks, die er in der
    // feinsten Stufe trifft (`chunks`, Schlüssel „a,b“) — jeder Wurf des Gesetzes dort (`_ausGesetz` + `feldWurf`), wartend in
    // der Schlange oder gesetzt, steht danach auf dem neuen Grund (0,5 m über dem Boden seiner Spalte, wie jeder Wurf). Bis
    // hier blieb die Höhe der Saat, die vor dem Erdbau des erwachenden Dorfs fiel: ob ein Chunk vorher oder nachher säte,
    // entschied der Takt — A gegen A an 2a1a6e1c drei Hasel am Dorf −4,−4 bis 3,6 m unter ihrem Grund in A, auf ihm in B.
    // Die Saat räumt und sät hier NICHT neu: an ea7885fb wechselte der neu gesäte Glutbrunnen den Brand des Dorfs, und der
    // Wald stand je Lauf anders (835 · 848 · 889 Bäume). → die Zahl der Würfe auf neuem Grund.
    _saatFolgtGrund(x0, x1, z0, z1, chunks) {
        if (!chunks.size) return 0;
        const { span } = this._voxelChunkConfig();
        const imChunk = (p) => chunks.has(`${Math.floor(p.x / span)},${Math.floor(p.z / span)}`);
        const grund = (p) => {
            const g = this._voxelSurfaceY(p.x, p.z);
            return Number.isFinite(g) && g + 0.5 !== p.y ? ((p.y = g + 0.5), true) : false;
        };
        let n = 0;
        for (const t of this.state.pendingVegSpawns || [])
            if (t && t.position && imChunk(t.position) && grund(t.position)) n++;
        for (const e of this._blockerUmPlatz((x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2, [])) {
            if (!e || !e.position || e._ausGesetz !== true || e.feldWurf !== true || !imChunk(e.position)) continue;
            if (!grund(e.position)) continue;
            if (e.blockerAABBs) this._populateBlockerAABBs(e);
            this._werkPoseZeigen(e);
            n++;
        }
        return n;
    }

    // DIE FLÄCHEN EINES DORFS RÄUMEN (K52): jede neue Fläche der Wege-Karte (Weg, Platz, Anger, Acker einer Siedlung —
    // `_stlWegeBuild`; die Trittfläche einer Ausstattung — `_trittFlaecheSetzen`) wartet in `wegeKarte.raeumen`, bis der
    // Takt der Wege-Karte sie räumt (`_naturRaeumen` über ihre Hülle): die Trittfläche entsteht im Instanz-Pfad, mitten im
    // Gang über die Bauten. Die Wand (`_aufWeg`) gilt der Fläche sofort; geräumt wird, was schon vor ihr stand.
    // DIE RÄUMUNG GEHT UNTER DIE FRIST DES TAKTS (platz1 9.12., A17, FUND 5234ab8639): je Takt mindestens EINE Fläche, weitere bis zur
    // Frist der Bau-Arbeit (`_bauFrist`: unter dem Ladeschirm und dem Vorhang des Sprungs die ganze Lade-Frist, im Spiel die Scheibe) —
    // bis hier räumte EIN Bild nach einem Sprung jede neue Fläche des Dorfs (vegetation-baum 0 → 21,6 ms in einem Bild an :4496). Band:
    // Unity 2025 `backgroundLoadingPriority` — hinter dem Ladebild High 50 ms je Bild, im Spiel Normal 10 ms
    _wegeRaeumen() {
        const wk = this.state.wegeKarte;
        if (!wk || !wk.raeumen.length) return 0;
        const frist = this._bauFrist("raeumen");
        let n = 0;
        do {
            const b = wk.raeumen.shift();
            n += this._naturRaeumen(
                (b.x0 + b.x1) / 2,
                (b.z0 + b.z1) / 2,
                Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2 + 1,
                false,
                null
            );
        } while (wk.raeumen.length && performance.now() < frist);
        return n;
    }

    // Eine Streu-Zelle verlässt die Welt (ihr Ort liegt im Grundriss eines Hauses): ihre Instanz-Slots, ihr Gesetz-Platz,
    // ihre Krone in der Kronen-Karte und ihr Lookup-Eintrag fallen; slot-los promotet und wechselt sie nie mehr die Stufe
    // (Promotion und LOD-Takt überspringen `!cell.slots`). Der Neubau der Region setzt durch die Wand (`_scatterPass`).
    _streuZelleRaeumen(cell) {
        this._scatterFreeSlots(cell.slots);
        cell.slots = null;
        if (cell.feld) {
            this._scatterFeldFrei(cell.feld);
            cell.feld = null;
        }
        cell.bpName = null;
        const layerName = cell.layer || "tree";
        if (cell.promotable) {
            this._kronenStreuWeg(`s:${layerName}:${cell.cellX},${cell.cellZ}`);
            if (this.state.scatterLookup)
                this.state.scatterLookup.delete(this._scatterCellKeyAt(cell.x, cell.z, layerName));
        }
    }

    // Setzt bis zu maxPerFrame Bäume der Schlange je Takt (`_naturSetzen`): 4/Frame ≈ 20-25 ms statt 200-500-ms-Burst.
    // DER EINE RANG DER ANKUNFT (`_foundryAuftragD2`, Lehre 25): jeder Griff nimmt den Baum mit dem kleinsten Rang — vor dem
    // ersten Weltbild der Blick zuerst, danach nah zuerst rundum; je Baum EINMAL je Takt gerechnet. Als FIFO stellte die
    // Schlange einen spät gesäten Baum der Mesh-Zone hinter alle fernen (zur Kontrolle des ersten Bilds 560–620 Bäume
    // jenseits der Mesh-Zone, 4 je Takt): CI Gruppe 1 sah der Rundblick ihn hinter dem Spieler bei 195°, rundum ganz erst
    // in Takt 71–80 (gate:ankunft L2a). Im Lade-Takt setzt sie bis zur Frist des Lade-Frames (`_kappeOffen`, mindestens
    // `maxPerFrame`): die gepflanzten Bäume im Bild gehören ins erste Weltbild (`_weltbildFehlt`).
    _tickPendingVegSpawns(maxPerFrame = 4) {
        const queue = this.state.pendingVegSpawns;
        if (!queue || queue.length === 0) return 0;
        const rang = [];
        let spawned = 0;
        // die Substanz je Bauplan EINMAL in diesem Gang (`_bauplanSubstanz`: Pläne und Stoffe ändern sich in ihm nicht)
        const vorJe = this._bauplanJe;
        this._bauplanJe = new Map();
        const t0 = performance.now();
        try {
            spawned = this._pflanzGang(queue, rang, maxPerFrame);
        } finally {
            this._bauplanJe = vorJe;
        }
        // DIE UHR DES GANGS (ankunft3): Würfe, Gänge und ms seit dem Start — der Halter der Pflanzung nennt sie je Ankunft als
        // Zuwachs (`_pflanzUhrZeile`): wie viele Bäume je Takt die Schlange verlassen und was einer kostet
        const U = this._pflanzUhr || (this._pflanzUhr = { wuerfe: 0, gaenge: 0, ms: 0, dazu: 0 });
        U.wuerfe += spawned;
        U.gaenge++;
        U.ms += performance.now() - t0;
        return spawned;
    }
    // Die Zeile der Uhr des Gangs seit der jüngsten Ankunft (`pflanz0`, `_ankunftStufenTakt`): gesetzte Bäume in wie vielen Gängen,
    // die ms der Arbeit und je Baum — leer ohne Gang
    _pflanzUhrZeile() {
        const U = this._pflanzUhr;
        const L = this._ankuenfte;
        const A = L && L[L.length - 1];
        if (!U || !A || !A.pflanz0) return "";
        const [w, g, ms] = [U.wuerfe - A.pflanz0.wuerfe, U.gaenge - A.pflanz0.gaenge, U.ms - A.pflanz0.ms];
        const dazu = (U.dazu | 0) - (A.pflanz0.dazu | 0);
        if (!g) return "";
        return `seit der Ankunft ${dazu} dazu, ${w} gesetzt in ${g} Gängen, ${ms.toFixed(0)} ms${w ? `, ${(ms / w).toFixed(2)} ms je Baum` : ""}`;
    }

    // Der Gang der Pflanz-Schlange: nah zuerst im Rang der Ankunft, höchstens `maxPerFrame` Würfe und nie über die EINE Frist der
    // Bau-Arbeit (`_bauFrist`, w19-gang-hitch; der erste Wurf immer) — bis hier setzte ein Takt seine Würfe am Stück (headless
    // GT-Fahrt Genesis: `_pflanzGang` 35 ms in EINEM Takt, 8 Würfe der Kappe).
    _pflanzGang(queue, rang, maxPerFrame) {
        let spawned = 0;
        const frist = this._bauFrist("pflanz");
        for (
            let i = 0;
            this._kappeOffen(i, maxPerFrame) && queue.length > 0 && (i === 0 || performance.now() < frist);
            i++
        ) {
            // ein Wurf, der während des Takts dazukam, trägt seinen Rang ab hier (der Stand der Bahn EINMAL je Runde)
            const bahn = rang.length < queue.length ? this._bedarfBahn() : null;
            for (let j = rang.length; j < queue.length; j++)
                rang.push(this._foundryAuftragD2(queue[j] && queue[j].position, bahn));
            let k = queue.length - 1;
            for (let j = k - 1; j >= 0; j--) if (rang[j] < rang[k]) k = j;
            // vor dem ersten Weltbild setzt sie nur Bäume im Blick (`_rangImErstenBlick`), die übrigen setzt der Nachlauf
            if (!this._rangImErstenBlick(rang[k])) break;
            const task = queue[k];
            queue[k] = queue[queue.length - 1];
            rang[k] = rang[rang.length - 1];
            queue.pop();
            rang.pop();
            this._pflanzRegung = (this._pflanzRegung | 0) + 1; // der Wurf verließ die Schlange: seine Krone kommt nicht mehr (`_kroneKommt`)
            if (!task) continue;
            const vor = task.opts && task.opts._vorgaenger;
            if (vor) delete task.opts._vorgaenger;
            const neu = this._naturSetzen(task.name, task.position, task.opts);
            // der liegende Stamm (`_baumLiegt`): der Nick der Instanz-Matrix (`_archEntryWorldMatrix`, R_x nach R_y·S um den Fuß;
            // nur Optik, der Blocker bleibt der Fuß) — die Slots ziehen nach, falls der Eintrag schon zeichnet
            if (neu && task.opts && task.opts._liegt) {
                neu._rideTerrainPitch = task.opts._liegt;
                this._archInstanceUpdate(neu);
            }
            if (vor) (this._abloesung || (this._abloesung = [])).push({ vor, neu });
            spawned++;
        }
        return spawned;
    }

    // DIE BEPFLANZUNG WARTET AUF DAS BUCH (Kristall-Rennen, OMEN 17.10., Zweig koordination): läuft die Foundry, liest jede
    // Streu-Probe die Wahrnehmung des Studios (placement.rarity, `_studioRenderConfig`), die erst das Buch bringt — ein Chunk
    // vor dem Buch streute ohne Seltenheit (Kristalle 20x zu oft: Genesis 347 statt 2). Er wartet in `pendingFoliageChunks`,
    // `_tickFoliageGrowth` pflanzt ihn nach dem Buch. Ohne Foundry (Test-Haken `__anazhGateNoFoundry`) kommt kein Buch.
    _bepflanzungWartet() {
        return !AnazhRealm._studioRenderConfig && this._foundryEnabled();
    }

    // Streu-Strukturen eines Voxel-Chunks (Felsen/Geoden + Unterwuchs, die Landmarken des Orts `_landmarkeChunk`): Sample-
    // Raster über die Chunk-Bounds (`span`, origin-basiert) durch `_vegetationSampleSpawn`, Höhe aus
    // `_voxelSurfaceY`; die Bäume pflanzt `_forestPlantChunk`. Idempotent über
    // `state.voxelPopulatedChunks`, am Voxel-Chunk-Lifecycle aufgehängt.
    // DIE SAAT IM TAKT (pbk4-fahrt, Lehre 14): der Chunk tritt in die Saat (`_saatOffen`), `_tickSaat` sät ihn Probe für
    // Probe. Bis pbk4-fahrt säte der Chunk-Einbau 100 Proben und den Wald am Stück (Mess-Wiese, GT 20 m/s: 22,9 ms je Takt ab
    // p95, `werkbank takt`). DIE EINE UHR DER SAAT (w4-b-boden): im Takt sät nur der Job des Walds (`waldPlan`, hinter dem
    // Strom, Welt-Substanz, nie verhungert) — der Einbau des Bodens trägt den Chunk nur ein. Bis dahin säte jeder Einbau bis
    // zur Frist des Lade-Frames, die er mit dem Strom teilt (headless kalt 13–25 ms je Chunk, die Hälfte des Einbaus): der
    // Strom setzte je Lade-Takt 1–5 Chunks ein, und der Boden der Ankunft wartete Takt um Takt auf sich selbst (GTX kalt
    // licht/leib → boden +2,5–3,7 s). Ohne Takt (die Weltgen vor dem ersten Frame) und mit `opts.immediate` (Test-Pfade)
    // sät er ganz. Rückgabe: die Zahl der gesäten Stücke.
    _populateVoxelChunkVegetation(cx, cz, opts = {}) {
        if (!this.state.scene || !this.state.blueprints) return 0;
        if (!this.state.voxelPopulatedChunks) this.state.voxelPopulatedChunks = new Set();
        const key = `${cx},${cz}`;
        if (this.state.voxelPopulatedChunks.has(key)) return 0;
        this.state.voxelPopulatedChunks.add(key);
        const S = this._saatOffen || (this._saatOffen = new Map());
        S.set(key, { cx, cz, i: 0 });
        if (opts.immediate) return this._tickSaat(Infinity, key, true);
        return this.state._frameBudget ? 0 : this._tickSaat(Infinity, null, false);
    }

    // DIE LANDMARKE FOLGT DER GEOLOGIE (landmarken-geologie): ob und wie dicht ein Felsbogen oder Felsturm steht, liest die Saat je
    // Chunk am Gesetz des Orts (gelaende-core `landmarke`: je km² aus Tafelland und Klima, die Bänder Arches · Red River Gorge ·
    // Sächsische Schweiz · Dartmoor) — die Zahl des Chunks ist Poisson(λ · Fläche) aus seinem Samen, ihr Platz der höchste Punkt seines
    // Rasters auf dem Land (der Tor krönt Kuppe und Rücken), die Art der Anteil ihres λ. Die Höhen fragt der Chunk nur, wenn er eine
    // trägt (λ · Fläche ≤ 0,018). Bis hier warf jede Probe mit 1,4 % einen Bogen oder Turm, wo die dichte-Affinität 0,18 trug, Bogen
    // oder Turm nach Münzwurf: an der Ankunft 78 Bögen und 64 Türme auf 0,21 km² (≈ 680 je km², Arches trägt 6,5). → die Zahl.
    _landmarkeChunk(cx, cz) {
        const { span } = this._voxelChunkConfig();
        const N = 10; // das Raster der Saat (`_tickSaat`)
        const step = span / N;
        const d = globalThis.__gelaendeCore.landmarke(this._gelaende(), (cx + 0.5) * span, (cz + 0.5) * span);
        const lam = d.felsbogen + d.felsturm;
        const mu = lam * span * span * 1e-6;
        const g = this._rollGenome(`${AnazhRealm._saatJe(this)}|${cx},${cz}`, "landmarke");
        const u = g.axis("zahl");
        let k = 0;
        for (let p = Math.exp(-mu), F = p; u > F && k < N * N; F += p) p *= mu / ++k; // Poisson: die Umkehr der Verteilung
        if (!k) return 0;
        const orte = [];
        for (let i = 0; i < N * N; i++) {
            const x = cx * span + ((i % N) + 0.5) * step;
            const z = cz * span + (((i / N) | 0) + 0.5) * step;
            const y = this._voxelSurfaceY(x, z);
            if (Number.isFinite(y)) orte.push({ x, y, z });
        }
        orte.sort((a, b) => b.y - a.y);
        let n = 0;
        for (let j = 0; j < k && j < orte.length; j++) {
            const o = orte[j];
            if (!this._landAt(o.x, o.z, 0.4)) continue;
            const art = g.axis(`art${j}`) * lam < d.felsbogen ? "felsbogen" : "felsturm";
            this._enqueueVegetationSpawn(
                art,
                { x: o.x, y: o.y + 0.5, z: o.z },
                { seed: (g.axis(`same${j}`) * 4294967296) >>> 0, silent: true }
            );
            n++;
        }
        return n;
    }

    // Sät bis zur Frist (`frist`, performance.now()): je Schritt eine Probe des 10×10-Rasters, nach der letzten der Wald
    // des Chunks; nah zuerst (`_foundryAuftragD2`), im Lade-Takt bis zur Frist des Lade-Frames. `nur`: nur dieser Chunk,
    // `sofort`: die Stücke umgehen die Spawn-Schlange (`_vegSpawnImmediate`). Leser: der Job des Walds (`waldPlan`, der
    // mindestens einen Schritt geht) und die Bepflanzung ohne Takt. → die Zahl der gesäten Stücke.
    _tickSaat(frist, nur, sofort, mindestens = 0) {
        const S = this._saatOffen;
        if (!S || !S.size) return 0;
        // DIE EINE UHR DER SAAT (w4-b-boden): im Takt sät nur der Job des Walds (er geht mindestens einen Schritt) — jeder andere
        // Ruf im Takt ist eine zweite Uhr (bis w4-b-boden der Einbau des Bodens, `_populateVoxelChunkVegetation`) und bricht laut
        if (!mindestens && !sofort && this.state._frameBudget)
            this._bruchMelden(
                `SAAT-UHR: im Takt sät eine zweite Uhr neben dem Job des Walds — ${(new Error().stack.split("\n")[2] || "?").trim()} (Lehre 14)`
            );
        frist = Math.max(frist, this._ladeFrist());
        const { span } = this._voxelChunkConfig();
        const SAMPLES = 10;
        const step = span / SAMPLES;
        // DIE SAAT IM RASTER DER ZONE (S10 · 18.12., platz52): am Reise-Ort stehen die Proben um den Rest `ex` verschoben auf dem
        // Raster der Zone (Probe gx = cx·10 + xi + kx am Planet-Punkt); ihr Wurf-Same ist der Index dort — jede Ankunft wirft
        // denselben Stein an denselben Punkt. Die Heimat: k = e = 0, dieselben Bytes
        const ZR = this._zoneRahmen(step);
        const reihe = nur ? [S.get(nur)] : [...S.values()];
        if (!nur && reihe.length > 1) {
            const d2 = (c) => this._foundryAuftragD2({ x: (c.cx + 0.5) * span, z: (c.cz + 0.5) * span });
            for (const c of reihe) c.d2 = d2(c);
            reihe.sort((a, b) => a.d2 - b.d2);
        }
        const prevImmediate = this._vegSpawnImmediate || false;
        this._vegSpawnImmediate = !!sofort;
        let spawned = 0,
            n = 0;
        // die Bauplan-Tags je Ruf EINMAL (Pläne und Stoffe ändern sich in diesem synchronen Lauf nicht)
        const tagsJe = new Map();
        try {
            for (const c of reihe) {
                // DIE SAAT WARTET AUF IHREN WUCHS (w4-b-pflanzen): die Büsche ihrer Region wachsen im Wald-Faden
                // (`_wuchsFehlt`) — ihr erster Schritt geht erst, wenn jeder Bauplan steht oder im Vorrat liegt; der synchrone
                // Pfad (`sofort`) wächst selbst
                if (!sofort && c.i === 0 && this._wuchsFehlt(c.cx, c.cz)) continue;
                // DAS FELD DER SAAT AUS DEM FADEN (`_saatFeldBestellen`): im Takt wartet der Chunk, bis es kam
                const feld = sofort ? null : this._saatFeldBestellen(c, span, SAMPLES);
                if (feld === undefined) continue;
                while (n < mindestens || performance.now() < frist) {
                    n++;
                    if (c.i === SAMPLES * SAMPLES) {
                        // Die Bäume pflanzt der Wald-Generator (`_forestPlantChunk`, zell-deterministisch: Poisson-Disc +
                        // Nische + reverse-J + Dichte-Gradient), nicht das Sample-Raster. Jeder Baum gehört genau dem Chunk
                        // seiner Position → genau einmal.
                        S.delete(`${c.cx},${c.cz}`);
                        spawned += this._landmarkeChunk(c.cx, c.cz) + this._forestPlantChunk(c.cx, c.cz);
                        break;
                    }
                    const xi = c.i % SAMPLES,
                        zi = (c.i / SAMPLES) | 0;
                    c.i++;
                    const sampleX = c.cx * span + (xi + 0.5) * step - ZR.ex;
                    const sampleZ = c.cz * span + (zi + 0.5) * step - ZR.ez;
                    if (c.i === 1) {
                        // NERV (S10): die erste Probe des Chunks steht am Planet-Punkt auf dem Raster der Zone
                        const br = globalThis.__gelaendeCore.saatRastHaelt(sampleX, ZR.ox, step);
                        if (br) this._bruchMelden(`${br} · Täter stamm/vegetation-baum.js _tickSaat`);
                    }
                    const probe = feld ? AnazhRealm._saatProbe(feld, c.i - 1, c.probe || (c.probe = {})) : null;
                    const surfaceY = probe ? probe.y : this._voxelSurfaceY(sampleX, sampleZ);
                    if (surfaceY === null || !Number.isFinite(surfaceY)) continue;
                    const [gx, gz] = [c.cx * SAMPLES + xi + ZR.kx, c.cz * SAMPLES + zi + ZR.kz];
                    const [zcx, zcz] = [Math.floor(gx / SAMPLES), Math.floor(gz / SAMPLES)];
                    const [zxi, zzi] = [gx - zcx * SAMPLES, gz - zcz * SAMPLES];
                    const seedForSpawn = ((zcx * 73856093) ^ (zcz * 19349663) ^ (zxi * 83492791) ^ (zzi * 11)) >>> 0;
                    spawned += this._vegetationSampleSpawn(sampleX, sampleZ, surfaceY, seedForSpawn, tagsJe, probe);
                }
            }
        } finally {
            this._vegSpawnImmediate = prevImmediate;
        }
        return spawned;
    }

    // DAS FELD DER SAAT (w15-strom-takt, Lehre 14): die Felder der 100 Proben eines Chunks rechnet der Streu-Faden (voxel-worker
    // `saatFeld`: Fläche, Feuchte, Steilheit ±2 m und ±1 m, Stand von Wald und Wiese — dieselben Leser wie die Streu), der
    // Haupt-Faden urteilt nur (`_vegetationSampleSpawn` mit der Probe). Der Chunk bestellt es mit seinem ersten Schritt (die
    // Hydro-Kacheln um ihn stehen, sonst wartet er wie die Streu-Region) und wartet, bis es kam (undefined); ein Erdbau seit
    // der Bestellung verwirft es (es fiel am alten Grund). DER BEDARF JETZT SÄT HIER: liegt der Chunk im Laub-Radius des
    // Spielers und im Bild (`_imErstenBlick` am Schirm), braucht ihn das Bild in diesem Takt — er wartet nicht, die Probe fragt
    // selbst (null); auf das Feld wartet nur, was die Bahn erst bald braucht. Ohne Faden null. Bis w15-strom-takt fragte jede
    // Probe die Fläche und die Felder im Haupt-Faden (GT 64 m/s: die Saat 9 ms in den Bildern über p90,
    // `_placementDensityFactor` 1,2 s, `getTerrainHeightAt` 0,5 s in der Minute); auf das Feld wartend trat der Wuchs im Sprint
    // 38–40 Bilder ungesät in den Kegel.
    _saatFeldBestellen(c, span, n) {
        if (c.feld && c.feldErd === (this._erdbauStand | 0)) return c.feld;
        c.feld = null;
        if (!this._waldFadenLebt()) return null;
        const [mx, mz] = [(c.cx + 0.5) * span, (c.cz + 0.5) * span];
        const p = this._daseinAuge(); // der Laub-Radius des lebenden Auges (der Leib unter einem Rig; erleben.bild.kamera S1)
        if (
            !p ||
            (Math.hypot(mx - p.x, mz - p.z) <= this._randSchirm("laub") &&
                this._imErstenBlick(mx, mz, span * Math.SQRT1_2))
        )
            return null;
        if (c.flug) return undefined;
        if (this._ensureHydroTilesAround(mx, mz, span / 2 + 16)) return undefined;
        const P = AnazhRealm.PLACEMENT_DENSITY;
        const erd = this._erdbauStand | 0;
        c.flug = true;
        this._nebenAuftrag("streu", {
            type: "saat-feld",
            cx: c.cx,
            cz: c.cz,
            span,
            n,
            rahmen: this._zoneRahmen(span / n), // die Proben im Raster der Zone (`_tickSaat`): verschoben um ex, ez
            freqWald: P.forestFreq,
            freqWiese: P.meadowFreq,
        }).then(
            (msg) => {
                c.flug = false;
                if ((this._erdbauStand | 0) !== erd) return;
                [c.feld, c.feldErd] = [new Float64Array(msg.feld), erd];
            },
            (e) => {
                c.flug = false;
                this._bruchMelden("SAAT: der Faden rechnete das Feld nicht — " + (e && e.message ? e.message : e), e);
            }
        );
        return undefined;
    }

    // ### emergente Welt-Effekte ###
    // Ein gebauter Compound mit hoher Resonanz + Präzision lässt die Welt klingen + erinnert sich; hohe
    // Magieleitung wirft eine Emotion-Welle (awe + hope). One-shot pro Bauplan (kein Spawn-Spam);
    // Schwellen zentral in WORLD_EFFECT_THRESHOLDS.
    _applyCompoundWorldEffects(blueprintName) {
        const bp = this.state.blueprints && this.state.blueprints[blueprintName];
        if (!bp) return;
        // Welt-Effekte lesen räumlich angereicherte Tags (computeSpatialTags: Spitze richtet, Kontakt
        // überträgt) statt der atomaren MAX-Aggregation; computeCompoundTags bleibt die Basis für UI/Tests.
        const tags = this.computeSpatialTags(bp);
        const avgPrec = this._compoundAvgPrecision(bp);
        const T = AnazhRealm.WORLD_EFFECT_THRESHOLDS;
        // Präzision moduliert ALLE Effekt-Stärken (gleiches Material, 0.4 vs 0.97 Präzision → schwächer vs
        // stärker). Min-Faktor 0.3: raue Arbeit trägt etwas, bricht aber unter der Schwelle ab.
        const precisionFactor = Math.max(0.3, avgPrec);
        const resonates = (tags.resoniert || 0) >= T.resonance_strong;
        const magicConducts = (tags.magieleitung || 0) * precisionFactor >= T.magic_strong;
        const isPrecise = avgPrec >= T.precision_high;

        if (resonates && isPrecise) {
            this.journalAppendOnce(
                `singing:${blueprintName}`,
                "growth",
                ["journal.form-singt", { werk: bp.etikett || bp.label || blueprintName }],
                { blueprint: blueprintName, resonance: tags.resoniert, precision: avgPrec }
            );
            // Die Form singt: eine reine Sinus-Welle, die Tonhöhe folgt der Resonanz (klang:SUBSTANZ.singen) — am
            // Master (vorher am Ausgang vorbei: der Master-Regler erreichte sie nie).
            this._substanzKlang("singen", tags);
        }

        if (magicConducts && this.state.player && this.state.player.emotions) {
            this.state.player.emotions.awe = Math.min(1, (this.state.player.emotions.awe || 0) + 0.1);
            this.state.player.emotions.hope = Math.min(1, (this.state.player.emotions.hope || 0) + 0.1);
            this.journalAppendOnce(
                `magic_compound:${blueprintName}`,
                "growth",
                ["journal.magisch", { werk: bp.etikett || bp.label || blueprintName }],
                { blueprint: blueprintName, magic: tags.magieleitung }
            );
        }

        // Brech-Warnung: liegt IRGENDEINE Verbindung unter 0.7, gibt es einen einmaligen Journal-Eintrag
        // (idempotent je Bauplan-Name); die rote Linie ist das visuelle Pendant. Nur Warnung.
        if (Array.isArray(bp.connections) && bp.connections.length > 0) {
            let weakest = Infinity;
            let weakestType = null;
            for (const c of bp.connections) {
                const s = this.computeConnectionStrength(c, bp);
                if (s < weakest) {
                    weakest = s;
                    weakestType = c.type;
                }
            }
            if (weakest < 0.7 && weakestType) {
                this.journalAppendOnce(
                    `weak_connection:${blueprintName}`,
                    "weakness",
                    [
                        "journal.verbindung-knapp",
                        {
                            art: AnazhRealm.CONNECTION_TYPES[weakestType]
                                ? AnazhRealm.CONNECTION_TYPES[weakestType].etikett.label
                                : weakestType,
                            werk: bp.etikett || bp.label || blueprintName,
                            last: weakest.toFixed(2),
                        },
                    ],
                    { blueprint: blueprintName, weakest: weakest, type: weakestType }
                );
            }
        }
    }

    // Pro-Frame-Tick: animate() auf jeder Struktur mit Mesh + animate-Hook; cold (mesh=null) übersprungen.
    // Architektur-Idle (Mühlen drehen, Banner flattern): je Architektur EINMAL lazy klassifiziert
    // (`_idleMotion` über `computeMotionRoles` mit den Bauplan-Verbindungen), gefiltert auf SICHERE Rollen
    // — NUR rad/segel/tuer/wirbel; bein/arm/kopf-Resonanz wackelt NIE (eine Statue läuft nicht).
    tickArchitectures(currentTime) {
        const list = this.state.architectures;
        if (!list || list.length === 0) return;
        const mountedId = this.state.player && this.state.player.mountedArch;
        for (const entry of list) {
            if (!entry.mesh || !entry.mesh.userData) continue;
            // V18.150 — das GERITTENE Gefährt animiert der Fahr-Tick
            // (_tickMountedMovement: Phase ∝ Weg) — der Idle-Animator
            // pausiert dafür (sonst überschrieben sich beide pro Frame).
            if (mountedId !== null && mountedId !== undefined && entry.id === mountedId) continue;
            if (typeof entry.mesh.userData.animate === "function") {
                entry.mesh.userData.animate(currentTime);
            }
            if (entry.mesh.userData._idleMotion === undefined) {
                const bp = this.state.blueprints && this.state.blueprints[entry.type];
                const roles =
                    bp && Array.isArray(bp.parts) && bp.parts.length >= 2
                        ? this.computeMotionRoles(bp.parts, bp.connections)
                        : null;
                const idle = roles
                    ? roles.map((r) =>
                          r && (r.role === "rad" || r.role === "segel" || r.role === "tuer" || r.role === "wirbel")
                              ? r
                              : null
                      )
                    : null;
                entry.mesh.userData._idleMotion = idle && idle.some(Boolean) ? idle : null;
            }
            // die Leerlauf-Bewegung in Sekunden der Bild-Uhr (w28-welt-uhr): bis hier las sie den rAF-Stempel ÷ 1000 — Rad, Segel und
            // Wirbel drehten sich tausendfach verlangsamt, sie standen
            // DAS RAD DER ARCHITEKTUR DREHT SEIN TRIEB (energie#2): der Winkel aus Wind oder Abfluss am Ort (`_muehleWinkel`; die
            // Rad-Rolle liest die Phase × 1,6) — die Mühle steht in der Flaute
            if (entry.mesh.userData._idleMotion) {
                const winkel = this._muehleWinkel(entry, entry.mesh.userData._idleMotion, currentTime);
                this._animateCompoundMotion(
                    entry.mesh,
                    entry.mesh.userData._idleMotion,
                    currentTime,
                    winkel / 1.6,
                    false
                );
            }
        }
    }

    // Distanz-Culling: Daten-Einträge bleiben immer, nur die GPU-Last ist begrenzt — in Reichweite ohne
    // Mesh → bauen, außerhalb mit Mesh → disposen. So kann der Spieler unbegrenzt bauen.
    tickArchitectureCulling() {
        // Der Scan läuft je Frame (Distanz-Checks trivial), die teuren Builds gehen unter der EINEN Frist der Bau-Arbeit
        // (`_bauFrist("bau")`, unten; sonst baut ein Tick beim Eintritt in eine dichte Region alles auf einmal). Cull (fern) ist
        // billig → ungedeckelt.
        // das EINE Auge der Stufen (`_lodAuge`, stufe-ein-auge): die Mesh-Zone misst, wo das Bild entsteht, nie am Spieler
        const a0 = this._lodAuge();
        const auge = a0 ? { x: a0.x, y: a0.y, z: a0.z } : null;
        if (!auge) return;
        this._stadtMasseStand();
        // DER KEGEL DES SCHIRMS (`_stadtAusserKegel`, stadt-core-1 K3): der Kegel dieses Takts; drehte sich der Blick seit dem letzten
        // Gang um mehr als den halben Rand, geht der Gang — die Häuser, die ins Bild kommen, bestellen ihre Stufe
        const kegel = (this._stadtKegelStand = this._stadtKegelNeu());
        if (this._stadtKegelGedreht(kegel)) this._standWecken("archCull");
        // DIE STAND-WACHE: ging der Gang über alle Einträge ohne Bau, Räumung und Wartende, und regt sich nichts (Ort,
        // Bau-Menge, Ankunft, Cull-Radius), träfe er dieselben Urteile — kein Gang (gemessen 07.10., Mess-Wiese, Stand:
        // 1540 Einträge je Takt, 0 Bauten, 0 Räumungen).
        // (der Anker: unter einem Rig der Ort, an den es das Auge vor diesem Gang setzte; in der freien Sicht das LEBENDE Auge —
        // `_weltSteht` sieht dort den Sprung der Kamera, die eine Sonde oder ein Standbild seither setzte)
        const anker = this.state.cameraMode === "frei" ? a0 : auge;
        if (this._standRuht("archCull", 1, { pos: anker, rand: AnazhRealm.STAND_RAND_FERN_M }, "bau")) return;
        this._stadtKegelGang = kegel;
        let regung = 0;
        const radius = this.state.architectureCullingRadius;
        const radiusSq = radius * radius;
        // Kollision ist feld-nativ (`entry.blockerAABBs` ab Spawn) → der Cull-Tick steuert NUR das Rendern,
        // keine Ammo-Bodies. Über Budget (_frameOverBudget) → 0 Bauten, bei Kopfraum der geregelte Durchsatz:
        // die Welt wächst in den Lücken, nie auf Kosten des Spielers. Das Cullen läuft weiter (billig).
        const ueber = !!this.state._frameOverBudget;
        const ziegelOffen = this._archZiegelOffen || (this._archZiegelOffen = []);
        const nahOffen = this._archNahOffen || (this._archNahOffen = []);
        const ohneFeld = !!(this.state.renderer && this.state.renderer._isHeadlessNull); // Null-Renderer: kein Feld
        // DER KARTEN-HORIZONT: die Karte eines gesetzten Karten-Dings trägt bis zu SEINEM Rand (`_archKartenHorizont`, im
        // Saum vor `SCATTER.outerM`, dem Rand der Deko-Streu); geräumt wird erst ein Totband dahinter (kein Flattern). Der Wurf
        // des Felds tritt an demselben Rand ein, an dem er geräumt wird (erleben.bild.kamera S1).
        const totband = AnazhRealm.CULL_TOTBAND_M;
        // DIE WACHE DES CULLS (pbk4-fahrt, Gebot 7): der Gang geht die WACHEN Einträge (`_cullWache`), nie den Bestand. Ein
        // Eintrag, dessen Urteil steht (nichts offen, kein Mesh der Mesh-Zone, kein Beweger), schläft, bis der Weg des Spielers
        // (samt dem Wachsen des Radius) seinen Abstand zur nächsten Urteils-Grenze aufbraucht — gezeichnete Karte bis hinter das
        // Totband, ungezeichnete bis an ihren Rand, ein ferner Satz bis an den Radius; was sein Urteil liest (Stufe gezeichnet,
        // Typ, Lage, Satz, Buch), weckt ihn (`_cullWecken`). Bis pbk4-fahrt ging jeder Gang jeden Eintrag des Bestands, der mit
        // dem gefahrenen Weg wächst (Mess-Wiese, GT 20 m/s, 60 s: 868 → 3 859 Einträge, der Gang 2,9 ms bei 4 953, `werkbank takt`).
        // DER ABSTAND DER BAHN (der EINE Rang, w7-rang): ein Eintrag gilt am Abstand zur Strecke, die der Spieler binnen des
        // Vorlaufs fährt (`_bedarfAbstand`, w14-strom-tempo: bis dahin am näheren ihrer Endpunkte); was die Bahn binnen des
        // Vorlaufs in der Mesh-Zone oder diesseits des Karten-Horizonts braucht, steht, bevor sie ankommt. Der Weg der Wache zählt
        // den weiteren der Wege beider Enden (ein Schlaf in Metern hält: kein Punkt der Strecke ging weiter). Das Wachsen des
        // Radius zählt wie ein Weg; der Rand jedes Karten-Dings (`_archKartenHorizont`) hängt an keinem Rand der Welt, den ein
        // Takt verschöbe (sein Wechsel am Schirm weckt unten jeden Schläfer).
        const vb = this._bedarfVoraus(auge) || auge;
        const K = this._cullWache();
        K.odo +=
            K.px === null
                ? 0
                : Math.max(Math.hypot(auge.x - K.px, auge.z - K.pz), Math.hypot(vb.x - K.vx, vb.z - K.vz)) +
                  Math.max(0, radius - K.R);
        [K.px, K.pz, K.vx, K.vz, K.R] = [auge.x, auge.z, vb.x, vb.z, radius];
        const Q = AnazhRealm.CULL_EIMER_M;
        const jetzt = Math.floor(K.odo / Q);
        const wecke = (b) => {
            for (const e of K.eimer.get(b))
                if (e._cullEimer === b) {
                    e._cullEimer = undefined;
                    K.wach.add(e);
                }
            K.eimer.delete(b);
        };
        if (jetzt - K.ab > K.eimer.size) for (const b of [...K.eimer.keys()]) b <= jetzt && wecke(b);
        else for (let b = K.ab; b <= jetzt; b++) if (K.eimer.has(b)) wecke(b);
        K.ab = jetzt + 1;
        // DER SCHIRM WECKT DIE WACHE (erleben.bild.kamera S1): der Horizont eines gesetzten Karten-Dings ist eine Grenze am Schirm
        // (`_archKartenHorizont`) — wechselt die Brennweite (Zeilen, Sichtfeld, Fernglas), wächst er, ohne dass der Weg der Wache ihn
        // zählt: jeder Schläfer der Eimer fragt neu. Bis hier schlief ein Baum jenseits seines alten Rands, bis der Spieler zu ihm ging.
        const wahl = this._schirm().wahl;
        if (K.wahl !== wahl) {
            K.wahl = wahl;
            for (const b of [...K.eimer.keys()]) wecke(b);
        }
        const beweger = this._blockerNetz().beweger;
        const schlaf = (entry, rest) => {
            if (!(rest >= Q) || rest === Infinity || beweger.has(entry)) return; // (ein Horizont ohne Maß schläft nicht: sein Bau misst ihn)
            const b = Math.floor((K.odo + rest) / Q);
            entry._cullEimer = b;
            K.wach.delete(entry);
            const l = K.eimer.get(b);
            if (l) l.push(entry);
            else K.eimer.set(b, [entry]);
        };
        // DER EINTRAG SCHLÄFT AUF SEINER ZUSAGE (w4-b-streu, `_schlafen`): nannte sein Bau oder sein Ziegel, worauf er wartet (der
        // Zug seiner Stufe, ihre Höhe, die Karte, das Buch, der Plan des Walds), fragt ihn kein Takt, bis sie kam oder sein Wunsch
        // sich verschob (`_bereitStand(auge, true)`); schlafen Bau und Ziegel, verlässt er die Wache (`K.schlaefer`) — kein Gang
        // zählt ihn, seine Zusage holt ihn zurück (`_cullWecken`), ein neuer Stand des Wunschs jeden. Bis w4-b-streu fragte ihn jeder
        // Stand neu — und der Stand wechselte mit jeder Lieferung (headless kalt bis zum Bild 26 766 Platz-Fragen, der Gang
        // 6,3–7,4 s); der Ziegel fragte je Takt („lädt noch — der nächste Tick fragt wieder").
        const wunsch = this._foundryEnabled() ? this._bereitStand(this._lodAuge(), true) : -1;
        const Z = this._cullZusagen || (this._cullZusagen = new Map());
        // DIE ZUSAGE WECKT DEN TAKT (march-warter, das Muster der Streu: `_standWecken("streuLod")`): kam sie, geht der nächste
        // Gang — auch für den, der IN der Wache schlief (der Satz eines Hauses der Mesh-Zone; `_cullWecken` weckt den Takt nur
        // beim Eintritt in die Wache). Bis march-warter verhallte sie dort: der Platz-Takt regte die Welt im selben Takt, der
        // Gang ging den noch Schlafenden und ruhte, der Geweckte fragte nie (Mess-Wiese, Null-Renderer mit Feld: 600 Takte bei
        // 192 freien Feldern ohne Satz, die Reserve steht bei 128).
        const zurueck = (e) => {
            this._cullWecken(e);
            this._standWecken("archCull");
        };
        if (K.wunsch !== wunsch) {
            K.wunsch = wunsch;
            for (const e of K.schlaefer) this._cullWecken(e);
        }
        const ziegelRuht = (e) =>
            ohneFeld ||
            !!e._ziegelSlot ||
            !!e._ziegelGebacken ||
            !!this._archKartenPreset(e) ||
            this._schlaeft(e._ziegelSchlaf, wunsch);
        const bahn = this._bedarfBahn(); // der Stand der Bahn EINMAL je Gang
        for (const entry of K.wach) {
            if (this._schlaeft(entry, wunsch) && ziegelRuht(entry)) {
                K.wach.delete(entry);
                K.schlaefer.add(entry);
                continue;
            }
            const distSq = this._bedarfAbstand(entry.position.x, entry.position.z, auge, bahn) ** 2; // entlang der Bahn
            // DER GEHALTENE ORT (`_stromHalt`, takt 14): was dort gezeichnet ist, bleibt, wie es steht — kein Abschied, kein Urteil
            // (wach, bis der Halt fällt oder das Auge zurückkehrt); jenseits der Mesh-Zone ruht es im Schirm des Auges ohnehin
            if (distSq > radiusSq && this._archIsRendered(entry) && this._stromGehalten(entry.position.x, entry.position.z, radius + totband)) continue; // prettier-ignore
            // die Reihe der Wartenden: die Zeit bis Bedarf (`_bedarfWeg`, in Metern zu Fuß), bis w7-rang der Abstand
            const rang = this._spielerD2(entry.position.x, entry.position.z, bahn);
            // DIE FERNFORM DER KARTEN-DINGE (Studio-Vertrag B2c `fernform: "karte"`, `_archKartenPreset`): Baum und Strauch
            // tragen ihre Studio-Kette über die Mesh-Zone hinaus und SIND dort ihre Karte — dieselbe EINE Stufen-Wahl wie
            // nah (die Wahrnehmung legt jeden Baum jenseits seines L1↔Karte-Bands auf die Karte, einen Riesen erst dort;
            // eine eigene Zonen-Klemme am Radius sprang ihn bis zur Integration 05.10. ohne Band) — bis zu ihrem
            // Karten-Horizont, nie ein Analog-Satz. Bis 05.10. trug jeder gesetzte Baum
            // jenseits des Cull-Radius einen Kegel-und-Lappen-Satz im Welt-March: aus 45 m standen glatte, gestreifte,
            // einfarbig hellgrüne Ellipsoide vor dem Wald (Blick-Tour 10-panorama-45m, 895 Sätze an der Mess-Wiese), am
            // Radius sprang die Karte in den Satz. Eine Brücke braucht die Karten-Art nicht: steht ihre Wunsch-Stufe noch
            // nicht, trägt die gedockte Karte (`_rebuildArchitectureMesh`).
            if (this._archKartenPreset(entry)) {
                if (entry._ziegelSlot) {
                    this._archZiegelTod(entry);
                    regung++;
                }
                // der Eintrag fragt SEINEN Rand, den Karten-Horizont: ungezeichnet tritt er diesseits ein. DER EINTRITT
                // EINES WURFS DES FELDS MISST VOM SPIELER (w22-wald-geburt-heil), am Ort, an dem `_weltbildFehlt` ihn in der
                // Mesh-Zone zählt und an dem der Weg der Wache schläft: die Bahn bereitet vor (die Saat) — an ihr trat beim ersten
                // Schritt alles ein, was ihr Vorlauf überholte (GPU-Probe 6ee4408f, GTX: 21 Karten ab 186 m in EINEM Schritt, 480
                // Pop-Pixel) —, und das Auge wandert ohne Weg der Wache um den Spieler (Third: 6–10 m; vom Auge gemessen lag ein Baum
                // vor dem Spieler in der Mesh-Zone jenseits seines Rands, das Weltbild wartete auf ihn). Die Karte blendet ab dem
                // Eintritt in Welt-Takten ein (`aEin`, `_archInstanceAdd`), an keinem Ort des Auges.
                const rand = this._archKartenHorizont(entry);
                const dEin =
                    entry.feldWurf === true
                        ? Math.hypot(entry.position.x - auge.x, entry.position.z - auge.z)
                        : Math.sqrt(distSq);
                if (this._archIsRendered(entry) ? distSq <= rand * rand : dEin <= rand) {
                    if (!this._archIsRendered(entry)) {
                        entry._nahD2 = rang;
                        nahOffen.push(entry);
                        continue;
                    }
                } else if (distSq > (rand + totband) ** 2 && this._archIsRendered(entry)) {
                    this._cullArchitectureMesh(entry);
                    entry._einTakt = undefined; // geräumt: tritt er wieder ein, blendet seine Karte von neuem ein
                    regung++;
                }
                // der Schlaf: gezeichnet bis hinter das Totband, ungezeichnet bis an seinen Rand des Eintritts (der Weg der Wache
                // zählt den Spieler, die Bahn und das Wachsen beider Ränder); eine Stufe ohne Studio-Asset (`instFoundry`) hebt der
                // Rewarm in der Mesh-Zone — sie wacht dort und schläft davor nur bis an den Radius
                const d = Math.sqrt(distSq);
                if (!this._archIsRendered(entry)) schlaf(entry, dEin - rand);
                else if (entry.instFoundry === true || !this._foundryPresetForEntry(entry))
                    schlaf(entry, rand + totband - d);
                else if (d > radius) schlaf(entry, Math.min(rand + totband - d, d - radius));
                continue;
            }
            // DIE MESH-ZONE (der geregelte Cull-Radius, 100–150 m): hier IST das Studio-Mesh die Gestalt, der
            // LOD-Tick schaltet die Stufen nach Distanz. Bis das Mesh steht, trägt das Feld (kein Loch beim
            // Streamen); steht es, schweigt das Feld — sonst läge der konservative Box-Satz VOR dem Mesh. Jenseits
            // des Radius ist der Box-Satz die Gestalt der Bauten und Steine (klein im Bild, billig). Was gezeichnet ist, bleibt
            // es bis hinter das Totband (`CULL_TOTBAND_M`).
            if (distSq <= radiusSq || (distSq <= (radius + totband) ** 2 && this._archIsRendered(entry))) {
                // Der Ziegel-Ruf hängt NICHT am Mesh-Budget — er taktet sich selbst (Bake-Garantie, memoisiert).
                // Lebende Slots aktivieren sofort; ungebackene Bauten warten in DERSELBEN Distanz-Schlange wie die
                // fernen (Befund 02.10., die frühere Feld-Linse der Bauten: in Listen-Reihenfolge fraß das Dorf den überbuchten
                // Bake-Takt, 24 von 226 Anfragen bewilligt — ein frisch gesetztes Haus in 27 m blieb 200 Takte
                // ohne Feld UND ohne Mesh, unsichtbar).
                entry._ziegelNah = true;
                if (this._stadtAusserKegel(entry)) continue; // seine Kiste steht, bis der Schirm es zeigt (der Blick weckt den Gang)
                const echt = this._archIsRendered(entry);
                if (entry._ziegelSlot || entry._ziegelGebacken || ohneFeld) {
                    if (this._archZiegelFern(entry)) regung++;
                } else if (!this._stadtLosTraegt(entry)) {
                    // (ein Haus mit Kiste der Ferne braucht keinen Satz als Brücke: die Kiste steht, bis sein Mesh steht)
                    // Steht das Mesh schon, braucht der Bau keine Brücke: sein Satz bäckt NACH allen Bedürftigen
                    // vor (für den Rand der Mesh-Zone) und stiehlt ihnen nie den Takt.
                    entry._ziegelD2 = echt ? rang + AnazhRealm.ZIEGEL_VORBACK_D2 : rang;
                    ziegelOffen.push(entry);
                }
                // DAS WARTEN IST EINE FUNKTION DES BILDS (B10a): `_nahWartet` merkt nur dem Nicht-Gezeichneten die Uhr seines letzten
                // Versuchs. Wer über einen anderen Pfad ins Bild kam (die Zusage `_zusagenVon`, der Rewarm, ein Stufen-Wechsel), trug
                // ihn bis hier weiter — an :4496 stand ein instanziertes geteiltes Werk (Zug 0|3|1|1|1|0) als „nahe Stufe wartet“.
                if (!echt) {
                    entry._nahD2 = rang;
                    nahOffen.push(entry);
                } else if (entry._nahWartet || entry._empfangenT) [entry._nahWartet, entry._empfangenT] = [null, null];
                if (entry._ziegelSlot) this._weltFeldAktiv(entry._ziegelSlot, !this._archBildGanz(entry));
                if (entry.mesh && entry.mesh.visible !== echt) {
                    entry.mesh.visible = echt;
                    regung++;
                }
            } else {
                entry._ziegelNah = false;
                if (this._archIsRendered(entry)) {
                    this._cullArchitectureMesh(entry);
                    regung++;
                }
                const vor = this._archVorbau(entry, radius, bahn); // die Stufe des Eintritts, binnen `vorbauS` bestellt
                // NAH ZUERST: lebende Slots aktivieren sofort (billig); ungebackene ferne Bauten warten auf den Gang
                // NACH der Liste, dort nach Distanz sortiert — sonst verhungert ein frisch gesetzter Bau hinter alten.
                // DER SATZ HÄNGT AM SCHIRM (w28-march-schirm, das Gesetz in stamm/dienst.js): jenseits seines Pixel-Horizonts trägt der
                // Bau keinen Satz und schläft bis dorthin (`_archSatzFern`); wer auf Platz im Welt-March wartet, schläft auf seiner
                // Zusage, bis sie kommt oder die Mesh-Zone ihn braucht — er hält den Gang nicht wach
                const d = Math.sqrt(distSq);
                const hatte = !!entry._ziegelSlot;
                // DIE KISTE IST SEIN SATZ (stadt-core-1 K2): trägt das Los des Hauses eine Kiste der Ferne (`_stadtLosTraegt`), schläft es
                // bis an die Mesh-Zone — kein Satz, kein Warten auf die Bake-Uhr (sonst zählte jedes Haus der Stadt als „felder“ offen)
                const rest = ohneFeld
                    ? 0
                    : !hatte && this._stadtLosTraegt(entry)
                      ? Math.max(Q, d - radius - vor)
                      : this._archSatzFern(entry, d);
                if (rest > 0) {
                    if (hatte) regung++;
                    schlaf(entry, rest);
                } else if (entry._ziegelSlot || entry._ziegelGebacken || ohneFeld) {
                    if (this._archZiegelFern(entry)) regung++;
                    else if (!this._archIsRendered(entry))
                        schlaf(entry, Math.min(d - radius - vor, this._archSatzRand(entry, d))); // der Satz steht
                } else if (this._schlaeft(entry._ziegelSchlaf, wunsch)) schlaf(entry, d - radius - vor);
                else {
                    entry._ziegelD2 = rang;
                    ziegelOffen.push(entry);
                }
            }
        }
        // Wartende (ein Bau, ein Satz) halten den Gang wach; was hier entsteht oder fällt, regt die Welt. Wartet nur ein Satz
        // auf die Bake-Uhr, weckt ihn ihr nächstes Fenster, kein Bild (`_standRuht`, „felder“).
        // OFFEN IST, WER OHNE ZUSAGE WARTET (march-warter): ein Satz, der auf seiner Zusage schläft (der Platz im Welt-March, seine
        // Flat, das Buch), zählt in keinem Gang — ihn weckt, was er nannte (`_schlafen` › `_cullWecken`, die Welt regt sich mit
        // der Lieferung); so hält es der ferne Zweig oben und der Leib (`_weltOffen`: `_kzVorabVoll`). Bis march-warter zählte der
        // Gang die Länge der Schlange: ein Haus der Mesh-Zone, dessen vorgebackenes Feld an der Reserve einer vollen Stadt fiel
        // (`_weltLeibTakt` › `_weltStillWeicht`), stand als Vorbacker je Gang wieder in ihr, schlief auf dem Platz über der
        // Reserve — und der Gang meldete „felder“, die keine Bake-Uhr je weckt (GTX 1050, stadt-voll 20 Uhr, Auge 804,9 / 62,8 /
        // 402,8: frei 128 = Reserve 128, „Fege-Takt archCull wartet“ über 1 970 Takte, das Bild der Werkbank verweigert; am Tag
        // ruht dieselbe Stadt in 181).
        const nahN = nahOffen.length;
        let satzOffen = 0;
        // Mesh-Bauten NAH ZUERST (die Mesh-Zone, dahinter die Karten-Zone der Karten-Dinge): budgetiert; über Budget
        // mit Takt-Garantie (ein Bau je 250 ms, wie die Bake-Garantie des Felds) — sonst bliebe auf langsamem Holz die
        // Mesh-Zone für immer Feld.
        // Das Budget zählt GEBAUTE Meshes, nicht Versuche: ein Eintrag, dessen Studio-Asset noch lädt (Flat null/
        // false — z. B. die L2-Karte im Bäcker), kehrt billig zurück und darf den fertigen dahinter nicht aushungern
        // (Befund 30.09.: die nächsten Karten-Wartenden fraßen jeden Takt das Budget, 7 bereite Eichen standen).
        // Versuche sind gedeckelt (ARCH_NAH_VERSUCHE je Takt). WER LÄDT, VERBRAUCHT KEINEN VERSUCH: ein Bau, dessen
        // Flat zuletzt null lieferte, wartet, bis die Foundry etwas Neues liefert (Ankunfts-Generation), höchstens
        // 1 s — sonst fraßen 24 nähere Wartende hinter einem ausgelasteten Worker jeden Takt die Kappe, und ein
        // sofort baubares Haus dahinter blieb 800 Takte ohne Mesh (gemessen 03.10., die frühere Feld-Linse der Bauten: 17 offene
        // Worker-Aufträge, Haus „grammatik", mesh false).
        if (nahOffen.length) {
            nahOffen.sort((a, b) => a._nahD2 - b._nahD2);
            const fA = this._foundry ? this._foundry.ankunft | 0 : 0;
            const uhr = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
            const jetztN = uhr();
            // DIE GEDOCKTE STUDIO-STUFE IST KEIN BAU: liegt die Wunsch-Stufe (oder als Brücke die Karte) gedockt bereit,
            // kostet das Platzieren einen Instanz-Slot — gemessen 04.10. (echte GPU, Mess-Wiese): 197 Einträge in
            // 2,5 ms. Es läuft am Bau-Budget und an der Versuchs-Kappe vorbei, nah zuerst, begrenzt nur von der
            // Platzier-Uhr (`ARCH_PLATZ_MS`). Vorher zählte es wie ein Grammatik-Bau: über Budget ein Eintrag je
            // 250 ms — nach der Rückkehr an die Mess-Wiese standen 165 Analog-Sätze < 64 m und schmolzen 20 s lang
            // (die Klumpen der Blick-Tour).
            // Ist das Bau-Budget erschöpft, endet nur das BAUEN (`bauZu`), nie der Gang: der erste nahe Eintrag, dessen
            // Asset noch lädt oder dessen Grammatik baut, brach vorher die Schleife — alle gedockten dahinter warteten.
            // Platz-Uhr, Versuche und Bau-Budget sind Kappen je Takt (`_kappeOffen`): unter dem Ladeschirm gelten sie bis zur
            // Frist des Lade-Frames — Radeon kalt (G2, nachher-k2) war „Bäume und Bauten wachsen" der Schwanz der Ankunft
            // (226 Einträge 12,5 s → 8 bei 15,4 s), 3 Bauten je Lade-Frame.
            // DIE EINE FRIST DER BAU-ARBEIT (w25-stadt-takt-4, Lehre 14 und 25): der erste Bau-Ruf geht, jeder weitere bis zur Frist
            // (`_bauFrist("bau")`, unter dem Ladeschirm die des Lade-Frames); über Budget trägt die Takt-Garantie. Bis hier zählte der
            // Gang Bauten (`architectureBuildBudgetPerFrame`, der Regler 1–6) NEBEN der Frist der übrigen Bauer — GTX, Messort stadt,
            // erster Gang: `tickArchitectureCulling` p95 12–25 ms, Bau Σ 351 ms über 33 Bilder (gate:geh-zerlegung 2b0216a4).
            const frist = this._bauFrist("bau");
            const fAn = this._foundryEnabled();
            let versuche = 0,
                bauZu = false,
                hand = null; // über Budget: EIN Takt-Garantie-Blick je Tick, er deckt Versuche bis zum ersten Bau
            // DER STAND DER BEREITSCHAFT (`_bereitStand`): ein Studio-Eintrag, der zu diesem Stand nicht platz-bereit war und
            // bestellt hat, wartet auf das Ereignis, das ihn ändert — kein Peek, kein zweiter Bau-Ruf je Takt
            const stand = fAn ? this._bereitStand(this._lodAuge()) : -1;
            for (const entry of nahOffen) {
                if (this._schlaeft(entry, wunsch)) continue; // er schläft auf seiner Zusage (oben)
                const fPre = fAn ? this._foundryPresetForEntry(entry) : null;
                if (fPre && entry._platzNein === stand) continue;
                let nein = false;
                if (fPre && this._kappeOffen(uhr() - jetztN, AnazhRealm.ARCH_PLATZ_MS)) {
                    if (this._foundryPlatzBereit(entry, fPre)) {
                        this._rebuildArchitectureMesh(entry);
                        if (this._archIsRendered(entry)) {
                            entry._nahWartet = null;
                            if (entry._ziegelSlot) this._weltFeldAktiv(entry._ziegelSlot, false);
                            regung++;
                            continue;
                        }
                    } else nein = true;
                }
                if (bauZu) continue;
                const w = entry._nahWartet;
                if (w && w.a === fA && jetztN - w.t < 1000) continue;
                if (!this._kappeOffen(versuche++, AnazhRealm.ARCH_NAH_VERSUCHE)) {
                    bauZu = true;
                    continue;
                }
                if (ueber || (frist !== Infinity && versuche > 1 && performance.now() >= frist)) {
                    if (hand === null) hand = this._handBauErlaubt(ueber ? 0 : 1);
                    if (!hand) {
                        bauZu = true;
                        continue;
                    }
                }
                this._zusagenVon(entry.position, () => this._rebuildArchitectureMesh(entry), Z);
                if (this._archIsRendered(entry)) {
                    entry._nahWartet = null;
                    if (ueber) hand = false;
                    if (entry._ziegelSlot) this._weltFeldAktiv(entry._ziegelSlot, false);
                    if (entry.mesh) entry.mesh.visible = true;
                    regung++;
                } else {
                    entry._nahWartet = { a: fA, t: jetztN };
                    // DER NERV DES EMPFANGS (Nielsen 1993: 10 s ist die Grenze, an der der Mensch die Antwort verliert): ein geteiltes
                    // Werk ist GESCHICHTE mit Zeit (`empfangeWerk` › `_empfangenT`); steht es in der Nah-Zone 10 s nach dem Empfang
                    // noch ungezeichnet, reißt er einmal — still, solange die nahe Stufe binnen der Frist kommt
                    if (entry._empfangenT && jetztN - entry._empfangenT > AnazhRealm.EMPFANG_FRIST_MS) {
                        this._bruchMelden(`TEILEN: das geteilte Werk „${entry.type}“ steht ${((jetztN - entry._empfangenT) / 1000).toFixed(1)} s nach dem Empfang in der Nah-Zone ungezeichnet (Frist ${AnazhRealm.EMPFANG_FRIST_MS / 1000} s, Nielsen 1993) · Täter: stamm/vegetation-baum.js tickArchitectureCulling (die nahe Stufe des Empfangs)`, new Error("empfang")); // prettier-ignore
                        entry._empfangenT = null;
                    }
                    if (nein) entry._platzNein = stand; // nicht bereit und bestellt: er schläft bis zum nächsten Stand
                    if (fPre) this._schlafen(entry, Z, wunsch, zurueck);
                }
            }
            nahOffen.length = 0;
        }
        this._baumAbloesen(); // nach dem Bau der Nah-Stufe: der neue Baum mit Leib löst den alten ab
        // DIE EINE ZIEGEL-SCHLANGE (nah wie fern), nach Distanz: der Bake-Takt geht an den nächsten Bau. In der
        // Mesh-Zone trägt ein frischer Slot nur, solange das Mesh nicht steht.
        // Der Ziegel schläft auf seiner Zusage (oben) an seinem eigenen Schläfer (`_ziegelSchlaf`): Bau und Ziegel eines Eintrags
        // warten auf verschiedene Stufen.
        if (ziegelOffen.length) {
            ziegelOffen.sort((a, b) => a._ziegelD2 - b._ziegelD2);
            for (const entry of ziegelOffen) {
                const zs = entry._ziegelSchlaf || (entry._ziegelSchlaf = {});
                if (this._schlaeft(zs, wunsch)) continue;
                if (this._zusagenVon(entry.position, () => this._archZiegelFern(entry), Z))
                    regung++; // selbst-getaktet (Bake-Garantie)
                else if (!this._schlafen(zs, Z, wunsch, () => zurueck(entry))) satzOffen++; // ohne Zusage: die Bake-Uhr weckt ihn
                if (entry._ziegelNah && entry._ziegelSlot)
                    this._weltFeldAktiv(entry._ziegelSlot, !this._archBildGanz(entry));
            }
            ziegelOffen.length = 0;
        }
        // Foundry-Drain: baut kalte Foundry-Einträge + hebt vor Studio-ready gespawnte auf das Studio-Asset.
        // Budget-gedeckelt (pausiert über Budget) → die Erst-Welt konvergiert ohne Spike. Headless/Studio
        // nicht ready → früher No-op.
        const kalt = this._foundryRewarmColdTrees(K.wach); // die Kalten und Klassischen der Mesh-Zone wachen (oben)
        this._stadtMasseStand();
        this._standMeldet("archCull", 1, regung > 0, nahN + satzOffen + kalt > 0 && (kalt || nahN > 0 || "felder"));
    }

    // DER VORBAU DER MESH-ZONE (w13-dorf-strom, die Zeit bis Bedarf): holt die Bahn einen Eintrag jenseits der Zone binnen
    // `BEDARF.vorbauS` in die Zone `R` (`_bedarfZeit`), bestellt er die Studio-Stufe seines Eintritts — am Auge `R` vor ihm auf
    // dem Weg zum Spieler (`_foundryLodForEntry`), über DENSELBEN Chokepoint wie sein Bau (`_foundryFlattenFor`, die Foundry
    // rangiert sie nach der Zeit bis Bedarf). Bis w13-dorf-strom bestellte erst die Zone samt dem Vorlauf der Bahn (3 s) die
    // Stufe: im GT wartete ein Felsturm 6,4 s auf die Foundry und trat 23 Bilder ungezeichnet in den Kegel (Fahrt-Probe dorf).
    // Rückgabe: der Weg der Bahn in `vorbauS` (m) — um ihn endet der Schlaf des Eintrags früher.
    // `bahn` (optional, `_bedarfBahn`): der Stand der Bahn des Gangs — der Cull fragt Uhr und Tempo nie je Eintrag.
    _archVorbau(entry, R, bahn) {
        const [vx, vz] = bahn ? [bahn.vx, bahn.vz] : this._bedarfTempo();
        const weg = Math.hypot(vx, vz) * AnazhRealm.BEDARF.vorbauS;
        const e = entry.position;
        if (!weg || !this._foundryEnabled() || !(this._bedarfZeit(e.x, e.z, R, bahn) <= AnazhRealm.BEDARF.vorbauS))
            return weg;
        const preset = this._foundryPresetForEntry(entry);
        const p = this._daseinAuge(); // die Bahn ist das lebende Auge (`_bedarfBahn`)
        const k = Math.min(1, R / (Math.hypot(p.x - e.x, p.z - e.z) || 1));
        if (preset)
            this._foundryFlattenFor(
                entry,
                preset,
                this._foundryLodForEntry(entry, { x: e.x + (p.x - e.x) * k, z: e.z + (p.z - e.z) * k })
            );
        return weg;
    }

    // DIE WACHE DES CULLS (`tickArchitectureCulling`): je Bestand (`state.architectures`, eine neue Liste oder ein neues Buch
    // weckt alle) die wachen Einträge (`wach`), die schlafenden in Eimern des Spieler-Wegs (`eimer`: Eimer b weckt, sobald der
    // Weg `odo` b · CULL_EIMER_M erreicht; `_cullEimer` am Eintrag nennt seinen Eimer).
    _cullWache() {
        const liste = this.state.architectures || [];
        const buch = this._foundryEnabled() && this._foundry ? this._foundry.recipes : null;
        const K = this._cullWacheStand;
        if (K && K.liste === liste && K.buch === buch) return K;
        for (const e of liste) e._cullEimer = undefined;
        return (this._cullWacheStand = {
            liste,
            buch,
            wach: new Set(liste),
            eimer: new Map(),
            schlaefer: new Set(), // die auf ihrer Zusage schlafen (`tickArchitectureCulling`), am Stand ihres Wunschs (`wunsch`)
            wunsch: undefined,
            odo: 0,
            ab: 0,
            px: null,
            pz: null,
            R: 0,
        });
    }

    // Der Weckruf (der Cull und die Stufen-Wahl): seine gezeichnete Stufe, sein Typ oder seine Lage wechselt — sein Urteil geht im nächsten Gang. `art`
    // "ein": er tritt in den Bestand, "weg": er verlässt ihn (danach weckt ihn nichts mehr). Leser: Eintritt und Abbau,
    // `_blockerBewegt`, die Instanz-Naht (`_archInstanceAdd`, `_archInstanceRemove`) und das Mesh (`_rebuildArchitectureMesh`,
    // `_cullArchitectureMesh`).
    _cullWecken(entry, art) {
        // sein Urteil liest Lage, Typ und Stufe: die gemerkte Bereitschaft (`_bereitStand`) und sein Schlaf (`_schlafen`) gelten
        // nicht mehr
        if (entry)
            entry._platzNein =
                entry._dockNein =
                entry._schlaf =
                entry._ziegelSchlaf =
                entry._kartenRandWahl =
                    undefined;
        this._stadtMasseRegt(entry, art); // das Haus einer Stadt: seine Masse steht, wo es kein eigenes Bild trägt
        this._stufeWecken(entry, art); // die Stufen-Wahl liest dasselbe (`_stufenWache`): EIN Weckruf für beide Bau-Takte
        const K = this._cullWacheStand;
        if (!K || K.liste !== this.state.architectures || !entry || (entry._cullEimer === -1 && art !== "ein")) return;
        entry._cullEimer = art === "weg" ? -1 : undefined;
        K.schlaefer.delete(entry);
        if (art === "weg") K.wach.delete(entry);
        else {
            // DER WECKRUF WECKT DEN TAKT (b-ankunft, das Muster der Streu: `_standWecken("streuLod")`): tritt er in die Wache,
            // geht der nächste Gang des Culls. Ein Schläfer auf seiner Zusage zählt in keinem Gang (`K.schlaefer`) — schliefen alle
            // Offenen, ruhte der Takt (`_standRuht`), und kam die Zusage als letztes Ereignis, stand der Eintrag wach mit seinem
            // gedockten Asset, bis ein fremdes Ereignis die Bau-Takte regte. GTX 1050 kalt, main 2b826a89: 10–28 Bäume der
            // Mesh-Zone standen so 6–8 s vor dem ersten Weltbild („Bäume und Bauten wachsen“, der Haupt-Faden leer).
            if (!K.wach.has(entry)) this._standWecken("archCull");
            K.wach.add(entry);
        }
    }

    // DER SPIEGEL DER BÄNDER (baum1, Gesetz des Schöpfers 8.12.: „kein Zustand, der stehen bleiben kann“): je Bild aus `_loopRender`
    // die Band-Zahlen, die jede Maske liest (uLodD0 · uLodD1 · uLodFade · uLodFade0) — die EINE Quelle LOD_DISTANCES, ihre Bänder
    // zur Mitte geschlossen nach der Ruhe des Auges (`_lodBandRuhe`). Bis hier stand ein Baum, dessen Abstand im Band ruhte, für
    // immer in zwei Stufen zugleich (OMEN, Markt von Daetert: die Eiche in 25 m mit f1 0,89 — 22 % ihrer L1 im Dither, ihre Karte
    // deckte die Gestalt nicht, der Baum stand halb durchsichtig). Die Ruhe ist GESCHICHTE: die Welt-Zeit, zu der das Auge (oder
    // Streck, Bänder) zuletzt wechselte; danach gilt wieder eine Funktion des Abstands. DER NERV DER ZELLE: wo die Zahlen gesetzt
    // werden, prüft `_deckungVoll` am Gesetz, dass die zwei Stufen jedes Bands zusammen voll decken, und nach der Ruhe, dass keine
    // Maske mehr überblendet — reißt eins, meldet `_bruchMelden` Band, Abstand und Deckung, einmal je Täter.
    _lodBandSpiegeln(lu) {
        const D = AnazhRealm.LOD_DISTANCES;
        if (!D || !lu || !lu.uLodD0) return;
        const R = AnazhRealm.LOD_RUHE;
        const S = this._lodRuheStand || (this._lodRuheStand = { cfg: "" });
        const t = Number.isFinite(this.state.spielZeit) ? this.state.spielZeit : 0;
        const perf = lu.uLodPerf ? lu.uLodPerf.value : 1;
        const band = D.thresh01 + "|" + D.thresh12 + "|" + D.fade + "|" + D.fade0;
        // DIE HÜLLE DER BLENDE (platz1, B11: „das offene Band beim Kreisen des Auges“ — bis hier stand jedes Band voll offen, solange
        // das Auge sich bewegte: 4 m und 8 m Mischbild im Gehen, ein Baum im gleichen Abstand blieb gemischt, solange man kreiste) ist
        // das Gesetz `_ueberblendungHuelle` (rein, unten): je Band die Strecke, die das Auge in `R.s` zurücklegt, abklingend in der Zeit
        const h = AnazhRealm._ueberblendungHuelle(
            S,
            t,
            lu.uLodAuge ? lu.uLodAuge.value : null,
            perf + "|" + band,
            D,
            R
        );
        const c = AnazhRealm._lodBandRuhe(D, h.g, this._lodRuheCfg || (this._lodRuheCfg = {}), h.g0);
        // die Kante der Karte steht am ROHEN Abstand (`_karteUnterPixel`): die Maske misst `dist·uLodPerf`, also wächst das Band
        // L1/L2 mit der Ferne der Ankunft — sonst zeigte die Maske die Karte aus 2 m, wo die Wahl die Gestalt hält
        const fk = Math.max(1, perf);
        lu.uLodD0.value = c.d0;
        lu.uLodD1.value = c.d1 * fk;
        lu.uLodFade.value = c.fade * fk;
        lu.uLodFade0.value = c.fade0;
        // DER NERV: das Gesetz deckt jedes Band der Zahlen von jetzt (nur, wenn sie wechselten — O(1) im Stand)
        const k = c.d0 + "|" + c.d1 + "|" + c.fade + "|" + c.fade0;
        if (k !== S.cfg) {
            S.cfg = k;
            const pc = globalThis.__phytoCore;
            const loch = pc && pc.lodCrossfadeMask ? AnazhRealm._deckungVoll(pc.lodCrossfadeMask, c, R.deckung) : null;
            if (loch && S.loch !== loch.band)
                this._bruchMelden(
                    `ÜBERBLENDUNG OHNE DECKUNG (vegetation-baum): im Band ${loch.band} decken die zwei Stufen in ${loch.d.toFixed(2)} m nur ${(loch.deckung * 100).toFixed(1)} % (Soll ≥ ${((1 - R.deckung) * 100).toFixed(0)} %) · Täter: stamm/vegetation-baum.js (_lodBandSpiegeln) oder das Gesetz phyto-karte lodCrossfadeMask`
                );
            S.loch = loch ? loch.band : null;
        }
        // DER NERV „LOD HÄNGT" (`_ueberblendungHaengt`, O(1) auf den eben gesetzten Breiten): nach der Dauer steht jedes
        // Band bei der Klemme — einmal je Ruhe gemeldet
        const hg = AnazhRealm._ueberblendungHaengt(Math.max(c.fade, c.fade0), R.restM, h.tSeit, R.s);
        if (hg && !S.haengt) {
            S.haengt = true;
            this._bruchMelden(
                `LOD HÄNGT (vegetation-baum): ${(hg.tSeit || 0).toFixed(2)} s nach dem Wechsel (Soll ≤ ${R.s} s) überblenden die Masken noch über ${hg.offenM} m (Klemme ${R.restM} m) · Täter: stamm/vegetation-baum.js (_lodBandRuhe) oder das Gesetz _ueberblendungVon`
            );
        } else if (!hg) S.haengt = false;
        // DER NERV „BLENDE NACH DEM SPRUNG“ (platz1, B11, `_ueberblendungSprungOffen`, O(1)): fiel ein Sprung, steht jedes geschnittene
        // Band auf der Klemme — sonst zeigt das erste Bild danach jeden Baum dort im Dither. `S.sprungM` die Breite am letzten Sprung
        if (h.sprung) {
            S.sprungM = Math.max(h.s1 ? c.fade : 0, h.s0 ? c.fade0 : 0);
            const so = AnazhRealm._ueberblendungSprungOffen(S.sprungM, R.restM, true);
            if (so)
                this._bruchMelden(
                    `BLENDE NACH DEM SPRUNG (vegetation-baum): im ersten Bild nach dem Sprung überblendet ein Band über ${so.offenM} m (Soll die Klemme ${R.restM} m, Cesium 2022 / UE-204747: ohne altes Bild keine Blende) · Täter: stamm/vegetation-baum.js (_ueberblendungHuelle)`
                );
        }
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_vegetation_baum]);

// ===== ATLAS · Vegetation/baum — Außen-Konstanten =====
// Totholz: Wahrscheinlichkeit eines `stamm_gefallen`-Sub-Spawns nach einem Baum-Spawn
// (~10 % = bewohnter Wald ohne Dichte-Verdünnung).
AnazhRealm.TOTHOLZ_RATE = 0.1;
// Die Landmark-Pool-Karte: Sieger-Name → { Pool-Präfix, Zahl }. Der Scatter würfelt
// REGION-deterministisch einen `<prefix>_var<idx>` aus dem passenden Pool (tag-frozen
// zum Wahrzeichen → kein Affinitäts-Shift, V17.17).
AnazhRealm.SCATTER_VARIANT_POOL = Object.freeze({
    stein_block: Object.freeze({ prefix: "fels", n: 12 }),
    kristall_geode: Object.freeze({ prefix: "kristall", n: 8 }),
});
// Welche Formations-FORM ist aufragend? `_landmarkVariantIdx` wählt sie an steilem Terrain, die
// gedrungenen am flachen Land. `_formClass` jeder Pool-Variante kommt aus ihrem Genom-Roll
// (Fels: Brocken/Stapel/Nadel/Geröll · Kristall: Einzel/Cluster/Geode/Druse).
AnazhRealm.LANDMARK_TALL_FORMS = Object.freeze({
    fels: Object.freeze(["nadel", "stapel"]),
    kristall: Object.freeze(["druse", "einzel"]),
});
AnazhRealm.LANDMARK_SLOPE_TALL = 0.32; // ab dieser Hangneigung (m/m) bevorzugt der Scatter aufragende Formen

// LOD_DISTANCES (stamm/vegetation-streu.js) — gelesen von `_chooseLODForDistance`/`_tickArchitectureLOD`: <thresh01 = L0
// volle Geometrie · bis thresh12 = L1 · darüber L2 Studio-Billboard; `hysteresis` gegen Flackern. Die Schwellen legt das
// Gesetz des Schirms (`_stufenSchirm`, lod.K5), die Bänder `_foundryIngestRenderConfig` aus dem Buch; bewusst NICHT frozen.
// Screen-Space-Error: `lodRef` (die EINE uLodRef-Quelle) skaliert die Distanz mit min(lodRef/visHeight, 1) — ein großer Baum
// schaltet später, ein kleiner nie früher (`_lodPerceptionDistance`).
// Die Ziegel-Schlange ordnet nach Bedarf: ein Bau, dessen Mesh in der Mesh-Zone schon steht, reiht sich um diese
// Distanz² HINTER jeden Bedürftigen (nahe Bauten ohne Mesh · ferne Bauten) — sein Feld-Satz wird nur vorgebacken.
AnazhRealm.ZIEGEL_VORBACK_D2 = 1e12;
// DIE OKTAVE DER LAUB-FARBE (K20): der EINE Leser des Blatt-Atlas (`_blattAtlasProbe`) liest die Farbe so viele Mip-Stufen
// über der Stufe der Deckung — 2 = kein Farb-Detail unter vier Pixeln (Eiche 25 m, nur L1: Δ-Luma 3,41 → 2,62).
AnazhRealm.BLATT_FARBE_OKTAVE = 2;
// … UNTER DER ZEITLICHEN AUFLÖSUNG (wetter 10, erleben.bild.ferne): die Geschichte integriert das Detail unter zwei Pixeln
// (ihr Zittern IST der ½-Pixel-Versatz, an dem K20 das Flimmern maß) — die Farbe liest die Stufe des Schirms. Band der
// Profis: Textur-Bias unter zeitlicher Auflösung log2(Eingang ÷ Ausgabe) − 1 = −1,4 bei 3 : 4 (AMD FSR 2 / Arm ASR), nie > 0.
AnazhRealm.BLATT_FARBE_OKTAVE_ZEIT = 0;
// DER VERSATZ DES LAUBS (A3, `_laubVersatz`): die Deckung jeder Laub- und Nadel-Karte wandert je Frame im Quadrat ± so
// viele Eingangs-Pixel — über die zeitliche Auflösung die Deckung eines Fußabdrucks von drei Pixeln.
AnazhRealm.LAUB_VERSATZ = 1;

// DIE RUHE DER ÜBERBLENDUNG (baum1, `_lodBandSpiegeln`): ruht das Auge (es wandert ≤ `augeM` m, Streck und Bänder stehen), schließt
// jedes Band der Masken binnen `s` Sekunden zu seiner Mitte (das Gewicht: `_ueberblendungVon(tSeit, s)`, veg1) — kein
// Baum steht länger als `s` in zwei Stufen. `deckung`: die
// Toleranz der Deckung zweier Stufen (1 − deckung), `restM` die Breite, ab der ein ruhendes Band als offen gilt (die Maske klemmt
// ihre Breite bei 1 mm). Quelle: Unity Technologies 2024, LODGroup.crossFadeAnimationDuration — der Übergang zweier Stufen ist ein
// Ereignis in der Zeit (SpeedTree-Blende ≤ 0,5 s), nie ein Ort, an dem das Auge im Mischbild stehen bleibt.
AnazhRealm.LOD_RUHE = Object.freeze({ s: 0.5, augeM: 0.05, deckung: 0.02, restM: 0.001 });

// DIE ÜBERBLENDUNG ZWEIER STUFEN IN DER ZEIT (veg1, B11 der Schlange; Gesetz des Schöpfers: „der Übergang zwischen zwei Stufen ist
// eine Funktion der Zeit seit dem Wechsel, die in endlicher Zeit bei 0 oder 1 ankommt — kein Zustand bleibt hängen"): das Gewicht
// g ∈ [0, 1], mit dem ein Band der Blende (phyto-karte `lodCrossfadeMask`) offen steht, `tSeit` Sekunden nach dem Wechsel — 1 im
// Augenblick des Wechsels, 1 − smoothstep(tSeit/dauer) dazwischen (Steigung 0 an beiden Enden), GENAU 0 ab `dauer`. Ein Eingang
// ohne Zahl landet am Ende, nie dazwischen: tSeit NaN oder +∞ und eine Dauer ≤ 0 oder ohne Zahl → 0 (geschlossen).
// Quelle: Unity Technologies 2024, LODGroup.animateCrossFading — der Übergang ist ein Ereignis in der Zeit nach der Schwelle,
// crossFadeAnimationDuration Sekunden lang (> 0 Pflicht; 0,5 s). Rein und hier beim EINEN Leser (`_lodBandSpiegeln`): ein Gesetz,
// das im Kern phyto reist, tauscht nie heiß (die Gruppe trägt foundry-core.js mit 22 Top-Level-Bindungen — sie lädt nur kalt).
AnazhRealm._ueberblendungVon = function (tSeit, dauer) {
    if (!(dauer > 0) || dauer === Infinity) return 0;
    if (tSeit <= 0) return 1;
    const x = tSeit / dauer;
    if (!(x < 1)) return 0; // auch NaN: am Ende, nie dazwischen
    return 1 - x * x * (3 - 2 * x);
};
// DER NERV „LOD HÄNGT" (rein, O(1)): am Ort, der die Breite eines Bands SETZT — `offenM` die gesetzte Breite (m), `restM` die Klemme,
// unter der das Band als geschlossen gilt, `tSeit` die Zeit seit dem Wechsel, `dauer` die Dauer der Überblendung. Nach der Dauer
// steht jedes Band bei höchstens `restM`; eine Breite ohne Zahl ist ein Bruch. → null (still) oder { offenM, tSeit, dauer }.
AnazhRealm._ueberblendungHaengt = function (offenM, restM, tSeit, dauer) {
    if (Number.isFinite(offenM) && (!(tSeit > dauer) || offenM <= restM)) return null;
    return { offenM, tSeit, dauer };
};
// DER SELBSTTEST DES GESETZES (und sein Mutant): `f` die geprüfte Blende (ohne: `_ueberblendungVon`) — an 65 Proben über
// [0, 2·dauer] monoton fallend in [0, 1], 1 am Wechsel, GENAU 0 ab der Dauer, ohne Zahl am Ende; der Nerv feuert beim provozierten
// Hänger (ein Band 4 m offen nach 2 · dauer) und bei einer Breite ohne Zahl, er schweigt am geschlossenen und am laufenden Band.
// Ohne `f` prüft er zuletzt den Mutanten, der bei 0,1 hängen bleibt: schweigt die Prüfung an ihm, ist sie selbst der Bruch.
// → [] (heil) oder die Verstöße
AnazhRealm._ueberblendungSelbsttest = function (f) {
    const g = f || AnazhRealm._ueberblendungVon;
    const N = AnazhRealm._ueberblendungHaengt;
    const v = [];
    const d = 0.5;
    let vor = 1;
    for (let i = 0; i <= 64; i++) {
        const t = (2 * d * i) / 64,
            w = g(t, d);
        if (!(w >= 0 && w <= 1)) v.push("g(" + t + ") = " + w + " liegt nicht in [0, 1]");
        else if (w > vor + 1e-12) v.push("g steigt bei " + t + " s");
        else if (t >= d && w !== 0) v.push("g hängt bei " + t + " s auf " + w + " (Soll 0 ab " + d + " s)");
        vor = w;
    }
    if (g(0, d) !== 1) v.push("g(0) = " + g(0, d) + " (Soll 1)");
    if (g(NaN, d) !== 0) v.push("g(NaN) = " + g(NaN, d) + " (Soll 0, am Ende)");
    if (g(1, 0) !== 0 || g(0.1, NaN) !== 0) v.push("eine Dauer ohne Zahl hält das Band offen");
    if (!N(4, 0.001, 2 * d, d)) v.push("der Nerv schweigt beim provozierten Hänger");
    if (N(0.001, 0.001, 2 * d, d)) v.push("der Nerv feuert am geschlossenen Band");
    if (N(4, 0.001, d / 2, d)) v.push("der Nerv feuert in der laufenden Überblendung");
    if (!N(NaN, 0.001, 0, d)) v.push("der Nerv schweigt bei einer Breite ohne Zahl");
    if (!f && !AnazhRealm._ueberblendungSelbsttest((t, dd) => Math.max(0.1, 1 - t / dd)).length)
        v.push("der Mutant hängt bei 0,1 und die Prüfung schweigt");
    // die Hülle der Blende (platz1, B11): beim Kreisen im Gehen ist jedes Band die Strecke in s, nach Ruhe und Sprung zu
    if (!f) v.push(...AnazhRealm._ueberblendungHuelleSelbsttest());
    if (!f) v.push(...AnazhRealm._karteUnterPixelSelbsttest());
    return v;
};

// DIE KARTE UNTER IHREM PIXEL (rein; Jeschke, Wimmer & Purgathofer 2002: ein Impostor gilt, solange seine Abtastung die Auflösung der
// Ausgabe hält — `_karteZelle` legt ≥ 1 Texel je px genau an thresh12 − hysteresis): unter dieser Wahrnehmungs-Distanz OHNE die Ferne
// der Ankunft misst der Fehler der Karte mehr als 1 px (der geschmolzene Baum, moos5-nah: kiefer 20 m als Karte). Die Ferne vergröbert
// die Gestalt, nie die Karte unter ihr Pixel. `dn0` die Distanz ohne Ferne, `D` die Schwellen → true, wenn die Karte dort lügt
AnazhRealm._karteUnterPixel = function (dn0, D) {
    return !!D && Number.isFinite(dn0) && dn0 < D.thresh12 - D.hysteresis;
};
// DER SELBSTTEST (rein, mit Mutant: das alte Gesetz misst mit der Ferne): an thresh12 26 m / Hysterese 3,4 m liegt die Grenze bei 22,6 m
AnazhRealm._karteUnterPixelSelbsttest = function (mutante) {
    const v = [];
    const D = { thresh12: 26, hysteresis: 3.4 };
    const K = mutante || ((d) => AnazhRealm._karteUnterPixel(d, D));
    if (!K(2.3)) v.push("die Karte in 2,3 m gilt (Soll: unter ihrem Pixel)");
    if (!K(22.5)) v.push("die Karte knapp unter der Grenze gilt");
    if (K(22.6) || K(40)) v.push("die Karte an und jenseits der Grenze heißt unter ihrem Pixel");
    if (K(NaN) || AnazhRealm._karteUnterPixel(1, null)) v.push("ohne Zahl feuert das Gesetz");
    if (!mutante && !AnazhRealm._karteUnterPixelSelbsttest((d) => AnazhRealm._karteUnterPixel(d * 4, D)).length)
        v.push("der Mutant (Ferne ×4 im Maß) misst 2,3 m als Karte und die Prüfung schweigt");
    if (!mutante) v.push(...AnazhRealm._karteNahStufeSelbsttest());
    return v;
};
// WAS DIESSEITS DES MINDESTABSTANDS STEHT (rein; die Schwelle ist `_karteUnterPixel`, Jeschke 2002): ist die L1 gedockt, steht sie,
// nie die Karte; fehlt sie, bleibt die Karte sichtbar und VOLL — sie „wartet auf L1“ — und geht im ersten Bild, in dem die L1 da ist.
// Bis hier stand dort NICHTS (`_lodSlotVoll` hielt die Karte nie voll, die Brücke trug nur die L1): die Lücke, bis die Stufe kam.
// `unter` die Karte lügt dort, `l1Bereit` die L1 ist gedockt → 1 (die L1 steht) · 2 (die Karte wartet) · −1 (jenseits: die Wahl gilt)
AnazhRealm._karteNahStufe = function (unter, l1Bereit) {
    return unter !== true ? -1 : l1Bereit === true ? 1 : 2;
};
// DER SELBSTTEST (rein, beide Fälle × Abstand, mit Mutant: das alte Gesetz ließ die Lücke — fehlt die L1, steht nichts)
AnazhRealm._karteNahStufeSelbsttest = function (mutante) {
    const v = [];
    const S = mutante || AnazhRealm._karteNahStufe;
    if (S(true, true) !== 1) v.push("unter dem Mindestabstand mit bereiter L1 steht nicht die L1");
    if (S(true, false) !== 2) v.push("unter dem Mindestabstand ohne L1 steht nicht die wartende Karte (Lücke)");
    if (S(false, true) !== -1 || S(false, false) !== -1)
        v.push("jenseits des Mindestabstands greift das Gesetz in die Wahl");
    if (!mutante && !AnazhRealm._karteNahStufeSelbsttest((u, b) => (u !== true ? -1 : b === true ? 1 : null)).length)
        v.push("der Mutant (ohne L1 steht nichts) lässt die Lücke und die Prüfung schweigt");
    return v;
};

/// Die Bänder nach der Ruhe (rein): jedes Band [d − F, d] schließt mit dem Gewicht g (1 offen · 0 geschlossen) zu seiner Mitte —
// Breite F · g (nie unter `restM`, die Klemme der Maske), Ende d − F (1 − g)/2. `g0` das Gewicht des Bands L0↔L1 (ohne: g).
// Rückgabe { d0, d1, fade, fade0 } (in `out`).
// Ein Gewicht ohne Zahl schließt (veg1, wie das Gesetz `_ueberblendungVon`): bis hier hielt es das Band für immer offen.
AnazhRealm._lodBandRuhe = function (D, g, out, g0) {
    const o = out || {};
    const z = (x) => Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));
    const w = z(g);
    const w0 = g0 === undefined ? w : z(g0);
    const min = AnazhRealm.LOD_RUHE.restM;
    o.fade = Math.max(D.fade * w, Math.min(D.fade, min));
    o.fade0 = Math.max(D.fade0 * w0, Math.min(D.fade0, min));
    o.d1 = D.thresh12 - (D.fade * (1 - w)) / 2;
    o.d0 = D.thresh01 - (D.fade0 * (1 - w0)) / 2;
    return o;
};

// DIE HÜLLE DER BLENDE (platz1, B11 der Schlange; Gesetz des Schöpfers: „der Übergang zwischen zwei Stufen ist eine Funktion der
// Zeit seit dem Wechsel, die in endlicher Zeit bei 0 oder 1 ankommt — kein Zustand bleibt hängen“): ein Baum, der eine Schwelle kreuzt,
// braucht ein Band, das er in `R.s` Sekunden durchquert — seine Breite ist die Strecke, die das Auge in `R.s` zurücklegt (|v| · s;
// der Abstand eines Baums ändert sich nie schneller als das Auge, der Maßstab der Wahrnehmung ≤ 1 nur langsamer). Das Gewicht je Band
// ist die HÜLLE: max(|v| · s / F, das letzte Gewicht abklingend nach `_ueberblendungVon(t − tH, s)`) — ruht das Auge, schließt es
// binnen s; ein Sprung (Ort, Uhr rückwärts, Bänder oder Streck neu, ein Auge ohne Zahl) schließt jedes Band (unten: der Sprung schließt die Blende). Bis hier
// stand jedes Band voll offen, solange das Auge sich regte (L0↔L1 4 m, L1↔Karte 8 m im Gehen: eine Kreuzung 2,9 s und 5,7 s, ein Baum
// im gleichen Abstand beim Kreisen dauerhaft gemischt). Quelle: Unity Technologies 2024, LODGroup.crossFadeAnimationDuration 0,5 s
// (SpeedTree-Blende ≤ 0,5 s). `S` der Stand (Geschichte: Ort und Zeit der letzten Lesung, je Band Gewicht und Zeit seines Anstiegs),
// `a` { x, y, z } das Auge, `sig` die Kennung von Streck und Bändern → { g, g0, tSeit } (tSeit: Sekunden seit dem letzten Anstieg)
// DER SPRUNG SCHLIESST DIE BLENDE (platz1, B11 — Gesetz: „kein gehaltener Misch-Wert, der nach einem Sprung der Kamera hängen
// bleibt“; Prüfstein: das erste Bild nach dem Sprung zeigt keinen halbtransparenten Baum): eine Blende mischt das alte Bild eines
// Baums mit dem neuen — nach einem Sprung (Ort, Uhr rückwärts, Streck oder Bänder neu, ein Auge ohne Zahl) gibt es kein altes Bild,
// und tritt das Auge in EINER Lesung weiter als ein Band breit ist, hat jeder Baum dieses Band übersprungen: das Band steht GESCHLOSSEN
// auf der Klemme, die Stufe ist eine Funktion des Abstands allein. Bis hier öffnete jeder Sprung jedes Band voll (L1↔Karte 8 m, L0↔L1
// 4 m) für 0,5 s — das erste Bild nach dem Sprung zeigte jeden Baum im Band im Dither. Quelle: Cesium 2022 (Smoother LOD Transitions,
// Dithered Opacity Masking: die Blende 0,5 s zwischen alter und neuer Kachel); Epic UE-204747 (nach einem Teleport läuft die
// Dither-Blende nicht neu an). Mutant „offen“ = das alte Gesetz (der Sprung öffnet voll). → `sprung` true, wenn ein Band geschnitten fiel
AnazhRealm._ueberblendungHuelle = function (S, t, a, sig, D, R, mutante) {
    const U = AnazhRealm._ueberblendungVon;
    const neu = !a || !S.huelle || sig !== S.sig || !(t >= S.tPos) || !Number.isFinite(a.x + a.y + a.z);
    if (neu) {
        const g = mutante === "offen" ? 1 : 0;
        Object.assign(S, { huelle: true, sig, tPos: t, h: g, h0: g, tH: t, tH0: t });
        if (a) [S.x, S.y, S.z] = [a.x, a.y, a.z];
        return { g, g0: g, tSeit: 0, sprung: true, s1: true, s0: true };
    }
    let v = 0;
    const d = Math.hypot(a.x - S.x, a.y - S.y, a.z - S.z);
    if (d > R.augeM) {
        v = t > S.tPos ? d / (t - S.tPos) : Infinity;
        [S.x, S.y, S.z, S.tPos] = [a.x, a.y, a.z, t];
    }
    // je Band: ein Schritt des Auges über die Breite F ist ein Schnitt (0 · der Mutant „offen“: voll), sonst die Strecke in s
    const schnitt = (F) => mutante !== "offen" && d > R.augeM && d > F;
    const zug = (F) => (schnitt(F) ? 0 : mutante === "voll" && v > 0 ? 1 : Math.min(1, F > 0 ? (v * R.s) / F : 1));
    const w = zug(D.fade);
    const w0 = zug(D.fade0);
    if (schnitt(D.fade)) [S.h, S.tH] = [0, t];
    if (schnitt(D.fade0)) [S.h0, S.tH0] = [0, t];
    const jetzt = U(t - S.tH, R.s) * S.h;
    const jetzt0 = U(t - S.tH0, R.s) * S.h0;
    if (w >= jetzt && w > 0) [S.h, S.tH] = [w, t];
    if (w0 >= jetzt0 && w0 > 0) [S.h0, S.tH0] = [w0, t];
    const [s1, s0] = [schnitt(D.fade), schnitt(D.fade0)];
    return {
        g: Math.max(w, jetzt),
        g0: Math.max(w0, jetzt0),
        tSeit: t - Math.max(S.tH, S.tH0),
        sprung: s1 || s0,
        s1,
        s0,
    };
};
// DER NERV „BLENDE NACH DEM SPRUNG“ (rein, O(1) auf den eben gesetzten Breiten): fiel ein Sprung (`sprung`), steht jedes Band auf der
// Klemme `restM` — sonst { offenM } (Schwelle aus Cesium 2022 / UE-204747: ohne altes Bild keine Blende, 0 m)
AnazhRealm._ueberblendungSprungOffen = function (offenM, restM, sprung) {
    if (!sprung || (Number.isFinite(offenM) && offenM <= restM + 1e-9)) return null;
    return { offenM };
};
// DER SELBSTTEST DER HÜLLE (rein, mit Mutant „voll“ = das alte Gesetz: jedes Band voll offen, solange das Auge sich regt): ein Auge,
// das im Gehen (1,4 m/s, 60 Bilder/s) 10 s um einen Baum kreist, dann ruht; ein Sprung von 500 m und einer von 5 m, mit Mutant „offen“ (der Sprung öffnet) → [Verstöße]
AnazhRealm._ueberblendungHuelleSelbsttest = function (mutante) {
    const v = [];
    const R = AnazhRealm.LOD_RUHE;
    const D = { thresh01: 25, thresh12: 60, fade: 8, fade0: 4 };
    const S = {};
    const H = (t, a) => AnazhRealm._ueberblendungHuelle(S, t, a, "x", D, R, mutante);
    const r = 25;
    let breit = 0;
    let breit0 = 0;
    H(0, { x: r, y: 0, z: 0 });
    for (let i = 1; i <= 600; i++) {
        const t = i / 60;
        const p = (1.4 * t) / r;
        const h = H(t, { x: r * Math.cos(p), y: 0, z: r * Math.sin(p) });
        if (t > 2) ((breit = Math.max(breit, h.g * D.fade)), (breit0 = Math.max(breit0, h.g0 * D.fade0)));
    }
    const soll = 1.4 * R.s * 1.1; // die Strecke in s, 10 % Toleranz der Lesung je Bild
    if (!(breit <= soll && breit0 <= soll)) v.push(`Kreisen im Gehen: Mischband ${breit.toFixed(2)} m / ${breit0.toFixed(2)} m (Soll ≤ ${soll.toFixed(2)} m)`); // prettier-ignore
    if (!(breit >= 1.4 * R.s * 0.9 && breit0 >= 1.4 * R.s * 0.9)) v.push(`Kreisen im Gehen: Band ${breit.toFixed(2)} m schmaler als die Strecke in ${R.s} s — die Kreuzung springt`); // prettier-ignore
    // die Ruhe: nach s geschlossen (auf der Klemme)
    const a = { x: r * Math.cos((1.4 * 10) / r), y: 0, z: r * Math.sin((1.4 * 10) / r) };
    const ruh = H(10 + R.s + 0.01, a);
    if (ruh.g > 0 || ruh.g0 > 0)
        v.push(`die Ruhe schließt nicht binnen ${R.s} s: g ${ruh.g.toFixed(3)} · g0 ${ruh.g0.toFixed(3)}`);
    // der Sprung (B11): 500 m in einer Lesung schließen jedes Band im ERSTEN Bild, und s danach bleibt es zu; im Gehen danach öffnet
    // es wieder auf die Strecke in s
    const sp = H(11, { x: 525, y: 0, z: 0 });
    const zu = H(11 + R.s + 0.01, { x: 525, y: 0, z: 0 });
    if (sp.g > 0 || sp.g0 > 0 || !sp.sprung || zu.g > 0 || zu.g0 > 0)
        v.push(
            `der Sprung: im ersten Bild ${sp.g}/${sp.g0}, nach ${R.s} s ${zu.g}/${zu.g0} (Soll 0/0 → 0/0, Sprung genannt)`
        );
    let geh = null;
    for (let i = 1; i <= 60; i++) geh = H(11.51 + i / 60, { x: 525 + (1.4 * i) / 60, y: 0, z: 0 });
    if (!(geh.g * D.fade >= 1.4 * R.s * 0.9) || geh.sprung)
        v.push(`nach dem Sprung im Gehen: Band ${(geh.g * D.fade).toFixed(2)} m (Soll die Strecke in ${R.s} s)`);
    // ein Schritt über das schmale Band (5 m: L0↔L1 4 m übersprungen, L1↔Karte 8 m nicht) schneidet nur das schmale
    const sch = H(12.6, { x: 531.4, y: 0, z: 0 });
    if (sch.g0 > 0 || !(sch.g > 0) || !sch.sprung)
        v.push(`ein Schritt von 5 m: g ${sch.g} · g0 ${sch.g0} (Soll g > 0, g0 0)`);
    // die Uhr rückwärts und ein Auge ohne Zahl schließen
    if (H(5, { x: 525, y: 0, z: 0 }).g !== 0 || H(5.1, null).g !== 0)
        v.push("die Uhr rückwärts oder ein Auge ohne Zahl schließt nicht");
    // der Nerv: provoziert (ein Band 4 m offen nach dem Sprung) → feuert; auf der Klemme und ohne Sprung still
    const N = AnazhRealm._ueberblendungSprungOffen;
    if (!N(4, R.restM, true) || N(R.restM, R.restM, true) || N(4, R.restM, false))
        v.push("der Nerv „Blende nach dem Sprung“ feuert nicht am offenen Band oder feuert am geschlossenen");
    if (!mutante && !AnazhRealm._ueberblendungHuelleSelbsttest("voll").length) v.push("der Mutant „voll“ (das alte Gesetz) bleibt grün — der Fall misst nichts"); // prettier-ignore
    if (!mutante && !AnazhRealm._ueberblendungHuelleSelbsttest("offen").length) v.push("der Mutant „offen“ (der Sprung öffnet) bleibt grün — der Fall misst nichts"); // prettier-ignore
    return v;
};

// DECKEN DIE ZWEI STUFEN JEDES BANDS ZUSAMMEN VOLL? (rein, der Nerv von `_lodBandSpiegeln`): am Gesetz `gesetz`
// (phyto-karte `lodCrossfadeMask`) je Band — L0 ↔ L1 im Laub und in der Rinde, L1 ↔ Karte — an drei Stellen des Bands und 16
// Dither-Werten der Anteil, den die nahe ODER die ferne Stufe behält. null = jedes Band deckt ≥ 1 − tol, sonst das erste Loch
// { band, d, deckung }.
AnazhRealm._deckungVoll = function (gesetz, cfg, tol) {
    const N = 16;
    const baender = [
        ["L0↔L1 Laub", cfg.d0 - cfg.fade0, cfg.fade0, 0, 1, true],
        ["L0↔L1 Rinde", cfg.d0 - cfg.fade0, cfg.fade0, 0, 1, false],
        ["L1↔Karte", cfg.d1 - cfg.fade, cfg.fade, 1, 2, true],
    ];
    for (const [band, d0, w, nah, fern, laub] of baender)
        for (const u of [0.25, 0.5, 0.75]) {
            const d = d0 + w * u;
            let gedeckt = 0;
            for (let k = 0; k < N; k++) {
                const dh = (k + 0.5) / N;
                if (gesetz(d, dh, cfg, nah, laub, d).keep || gesetz(d, dh, cfg, fern, laub, d).keep) gedeckt++;
            }
            if (gedeckt / N < 1 - tol) return { band, d, deckung: gedeckt / N };
        }
    return null;
};

// Krone als VOLUMEN: ein Cluster aus K Karten pro Foliage-Anchor, im Kronen-Volumen gejittert (ein
// Teil zur Mitte gezogen) → geschlossene Krone. Eine card{cross} ist billig (8 Verts); LOD1/2 dünnen
// per cardsPerAnchor aus. Override via state.atmosphere (_foliageDensity()).
AnazhRealm.FOLIAGE_DENSITY = Object.freeze({
    // Seit der Atlas eine Karte zu einem gebackenen ~16-Blatt-Büschel macht, reichen wenige, ruhige
    // Büschel-Karten je Anker (viele Karten in einer Jitter-Wolke = Brei); mittelgroße Karten halten die
    // Krone voll bei proportionierten Blättern. LOD1/2 bleiben dünn.
    cardsPerAnchor: [5, 2, 1], // pro LOD0/1/2 — moderate Zahl mittelgroßer Büschel
    jitterFrac: 0.5, // Cluster-Spreizung (Büschel überlappen sanft → volle Krone)
    sizeVar: 0.3, // ±30% (organisch)
    innerFill: 0.2, // etwas Füllung, das Ast-Gerüst bleibt aber sichtbar
});

// DAS SKELETT DES GESETZES (K24-N1): der EINE Erzeuger `_growTreeBlueprintRich` schreibt jede Größe, die die Bauer der
// Werkstatt-Gestalt lesen (Röhre, Klingen, Karten, Kern, Schatten-Zwilling, Impostor-Rahmen) — Höhe, Rinde, Wurzelanlauf,
// Laub-Farbe, Laub-Art und -Maß, Blatt-Form, alle aus treeParams der Art. Fehlt eine, bricht der Bau laut beim Namen. Vorher
// setzten die Leser still einen Ersatz ein: Rinde SPECIES_PALETTE_DEFAULT, Höhe 10, Anlauf 0,45 × 5 (der Farn mit Anlauf 0
// bekam ihn: `|| 0.45`), Laub 0x4a8a3a und Maß 0,5, Blatt-Form nach dem Namen der Art, ein nie geschriebenes foliageScale.
AnazhRealm._skelettPflicht = function (sk) {
    const fehlt = [];
    if (!sk) fehlt.push("Skelett");
    else {
        if (!(sk.totalH > 0)) fehlt.push("totalH");
        for (const k of ["barkA", "barkB", "foliageColor", "flareAmp", "flareLobes"])
            if (!Number.isFinite(sk[k])) fehlt.push(k);
        if (!sk.laub || typeof sk.laub.kind !== "string" || !(sk.laub.kind === "none" || sk.laub.size > 0))
            fehlt.push("laub");
        if (!sk.leafShape || typeof sk.leafShape !== "object") fehlt.push("leafShape");
    }
    if (fehlt.length)
        throw new Error(
            "SKELETT-PFLICHT verletzt: " + fehlt.join(", ") + " fehlt (der Erzeuger _growTreeBlueprintRich)"
        );
    return sk;
};

// SPECIES_TREE_PARAMS — Welt-Bezug je Spezies: slopeMax (ab diesem Slope kein Spawn),
// heightRange [min,max] (Spawn-Höhenfenster über `state.terrainBaseHeight`).
AnazhRealm.SPECIES_TREE_PARAMS = Object.freeze({
    baum_tanne: Object.freeze({
        slopeMax: 1.2,
        heightRange: Object.freeze([-30, 200]),
    }),
    baum_kiefer: Object.freeze({
        slopeMax: 1.3,
        heightRange: Object.freeze([-20, 180]),
    }),
    baum_buche: Object.freeze({
        slopeMax: 0.8,
        heightRange: Object.freeze([-40, 120]),
    }),
    baum_birke: Object.freeze({
        slopeMax: 0.6,
        heightRange: Object.freeze([-30, 90]),
    }),
    baum_eiche: Object.freeze({
        slopeMax: 0.7,
        heightRange: Object.freeze([-40, 110]),
    }),
    baum_erle: Object.freeze({
        slopeMax: 0.9,
        heightRange: Object.freeze([-40, 100]),
    }),
    // KARST: slopeMax 1.6 (höchster aller Arten), heightRange [-30, 80] bewusst eng (Klippen-Zone).
    baum_karst: Object.freeze({
        slopeMax: 1.6,
        heightRange: Object.freeze([-30, 80]),
    }),
    // V18.216 (Plan §3.5) — Büsche: mittlere bis kleine slopeMax (Hazel klettert leichter, Blume meidet Steile),
    // weite heightRange (Understory wächst überall, wo der Baum-Schatten fällt).
    busch_hazel: Object.freeze({
        slopeMax: 0.9,
        heightRange: Object.freeze([-30, 90]),
    }),
    farn_busch: Object.freeze({
        slopeMax: 0.5,
        heightRange: Object.freeze([-40, 60]),
    }),
    blume_gross: Object.freeze({
        slopeMax: 0.4,
        heightRange: Object.freeze([-30, 50]),
    }),
    // T1 (wahrerwuchs §4.1) — PALME: warmes Tiefland, meidet Steile + Höhe (Küsten/Oasen).
    baum_palme: Object.freeze({
        slopeMax: 0.6,
        heightRange: Object.freeze([-30, 35]),
    }),
    // T1 — ZYPRESSE: säulen-förmig, tolerant (Hügel + mittlere Höhe).
    baum_zypresse: Object.freeze({
        slopeMax: 1.0,
        heightRange: Object.freeze([-30, 120]),
    }),
});

// STEIN-GEOLOGIE (Vorlage `placeRocks`): Steine folgen dem HANG, nicht dem Zufall — drei Nischen,
// Schwellen auf AnazhRealms |∇h|-Skala (wie PLACEMENT_DENSITY):
//   FINDLING   — flacher Grund (sl ≤ findlingSlopeMax), gedrungener `brocken`, groß + isoliert
//   AUFSCHLUSS — steil UND hoch (aufschlussSlopeMin/aufschlussHeightMin), aufragend `nadel`/`stapel`
//   TALUS      — steil, aber nicht hoch (talusSlopeMin): kleiner, kantiger `geroell`-Schutt
// Der Mittelhang trägt keinen Fels. Gelesen von `_rockGeologyClass`/`_rockGeologyScale`.
AnazhRealm.ROCK_GEOLOGY = Object.freeze({
    findlingSlopeMax: 0.45, // ≤ so flach = Findling (die Vorlagen-sl<0.10, AnazhRealm-Skala)
    aufschlussSlopeMin: 0.7, // > so steil + hoch = Aufschluss/Grat (Vorlage sl>0.155)
    aufschlussHeightMin: 18, // relH über Terrain-Basis: erst hoch genug = Grat (Vorlage forestGroundH>2)
    talusSlopeMin: 0.85, // > so steil (nicht Grat) = Blockschutt/Talus (Vorlage sl>0.185)
    findlingScaleLo: 1.3, // Findling groß (Eiszeit-Erratiker)
    findlingScaleHi: 2.0,
    aufschlussScaleLo: 1.0, // Aufschluss aufragend (mittel-groß)
    aufschlussScaleHi: 1.7,
    talusScaleLo: 0.5, // Talus/Geröll klein (kantiger Schutt)
    talusScaleHi: 0.95,
});
// Die geologische FORM-Nische: welche `_rockVariant`-Form-Klassen passen zu jeder Nische
// (die Platzierung reicht BIS ZUR FORM — Findling gedrungen, Talus Streu, Aufschluss aufragend).
AnazhRealm.ROCK_GEOLOGY_FORMS = Object.freeze({
    findling: Object.freeze(["brocken"]), // gedrungener Fels-Brocken
    talus: Object.freeze(["geroell"]), // kantiger Schutt-Fächer
    aufschluss: Object.freeze(["nadel", "stapel"]), // aufragender Grat-Aufschluss
});
// Das Gitter der Grundrisse (`_grundrissStand`): 32-m-Zellen, Zahlen-Schlüssel (die Streu fragt je Zelle).
AnazhRealm.GRUNDRISS_ZELLE = 32;
AnazhRealm._grundrissSchluessel = (gx, gz) => (gx + 0x8000) * 0x10000 + (gz + 0x8000);
// DER FUSS EINES STAMMS (Schau-2 wasser-wahrheit, Gegenprüfung 10.10.): der Kreis um die Achse, auf dem eine Pflanze steht
// (m) — die Natur-Wand fragt das Land an der Achse UND auf ihm (`_stammFussLand`). Befund (gate:werk-im-wasser Z am See
// −906/−634): eine Kiefer stand 0,5 m neben 2,4 m tiefem Wasser, zwei Hasel 0,23 und 0,52 m im Uferwasser — die Wand fragte
// nur die Achse.
AnazhRealm.STAMM_FUSS_M = 0.5;
// Mesh-Zone: höchstens so viele Bau-VERSUCHE je Culling-Takt (ein Versuch ohne bereites Studio-Asset ist ein
// billiger Cache-Blick; das Bau-Budget zählt nur gelungene Bauten).
AnazhRealm.ARCH_NAH_VERSUCHE = 24;
// Nielsen 1993 (Response Times: 0,1 / 1 / 10 s): ein geteiltes Werk, das 10 s nach dem Empfang nah steht und nicht gezeichnet
// ist, hat den Spieler verloren — der Nerv des Empfangs (`tickArchitectureCulling`)
AnazhRealm.EMPFANG_FRIST_MS = 10000;
// Die Platzier-Uhr der Mesh-Zone (ms je Takt): so lange setzt der Culling-Tick kalte Einträge, deren Studio-Stufe
// gedockt bereitliegt — ohne Bau-Budget, nah zuerst. 197 Plätze kosteten 2,5 ms (04.10., echte GPU, Mess-Wiese).
AnazhRealm.ARCH_PLATZ_MS = 4;
// DAS TOTBAND DER RÄUMUNG (m, `tickArchitectureCulling`): an jeder Grenze des Culls — dem Karten-Horizont eines Karten-Dings
// (`_archKartenHorizont`) und dem Rand der Mesh-Zone (`architectureCullingRadius`) — zeichnet ein Ding bis an die Grenze
// und räumt erst so weit dahinter: ein Spieler, der am Rand pendelt oder an ihm entlang fährt, lässt nichts flattern.
// Bis w13-dorf-strom trug nur der Horizont das Band: die Mesh-Zone räumte jenseits des Radius — im GT seitlich in 149–152 m
// (der Abstand im Takt springt mit dem Schritt der Bahn) wechselten Felsturm, Glutbrunnen und Felsbogen Bild für Bild
// zwischen Mesh und Satz und traten ungezeichnet in den Kegel (Fahrt-Probe dorf: 12 Lücken-Bilder).
AnazhRealm.CULL_TOTBAND_M = 16;
// DIE BÜSCHE DER SAAT (w4-b-pflanzen): die gewachsenen Baupläne, die die Saat eines Chunks setzen kann — der Probe nass,
// lebendig, sonst (`_vegetationSampleSpawn`) und der Strauch-Teppich des Walds (`_forestPlantChunk`, der sonst-Busch). Ihr
// Wuchs kommt aus dem Wald-Faden; die Saat wartet auf die Variante ihrer Region (`_wuchsFehlt`).
AnazhRealm.SAAT_BUSCH = Object.freeze({ nass: "farn_busch", lebendig: "blume_gross", sonst: "busch_hazel" });
AnazhRealm.ORT_SAME_REICH = 5 * AnazhRealm.FOREST.cell + AnazhRealm.KRONE_MAX_M;
AnazhRealm.STAND_RAND_FERN_M = 1;
// Der Eimer der Cull-Wache (m Spieler-Weg): ein Eintrag schläft nur, wenn sein Urteil mindestens einen Eimer weit steht.
AnazhRealm.CULL_EIMER_M = 2;
// DIE PROBE IM FELD DER SAAT (`_saatFeldBestellen`, voxel-worker `saatFeld`, je Probe SAAT_FELD_K = 7 Zahlen): `p` gefüllt mit
// der Fläche `y`, der Feuchte an ihr (`fe`) und mit Rückfall (`fw`), der Steilheit ±2 m (`steil2`) und ±1 m (`steil1`) und dem
// Stand von Wald und Wiese (`standWald`, `standWiese`) — der Leser `_vegetationSampleSpawn` und `_placementDensityFactor`.
AnazhRealm._saatProbe = function (feld, i, p) {
    const o = i * 7;
    [p.y, p.fe, p.fw, p.steil2, p.steil1, p.standWald, p.standWiese] = [feld[o], feld[o + 1], feld[o + 2], feld[o + 3], feld[o + 4], feld[o + 5], feld[o + 6]]; // prettier-ignore
    return p;
};
