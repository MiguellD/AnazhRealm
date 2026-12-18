class AnazhRealm_vegetation_streu {
    // ===== ATLAS · Vegetation/streu — Gebackene Regionen · Streu-Zellen · Streu-Streaming =====
    // ═══ DIE FELDER DER STREU ═══
    // Region = 256 × 256 m (16 Voxel-Chunks), je 8-m-Texel Steilheit · Feuchte · lebendig: die EINE Regel rechnet sie samt den
    // Würfen der Zellen (phyto-core `streuRegion`) — im Streu-Faden die Region des Streamings (`_streuFadenSchicken`), im
    // Haupt-Faden der One-Shot (`_streuLeser`). Der Fuß der Streu liest den gezeichneten Boden (`_streuFuss`, Gelände H5).
    _bakeRegionConfig() {
        return { sizeM: 256, res: 32, texelM: 256 / 32 }; // 8 m je Texel genügen dem Urteil der Zelle (slope/lebendig groß-λ-glatt)
    }

    // Die Leser der Felder im Haupt-Faden — dieselben wie STREU_LESER im voxel-worker (die Steilheit am Sampler
    // `getTerrainHeightAt` ±2 m, die EINE Formel `_slopeAt`).
    _streuLeser() {
        return (
            this._streuLeserMerk ||
            (this._streuLeserMerk = {
                surfaceYAt: (x, z) => this._voxelSurfaceY(x, z),
                slopeAt: (x, z) => this._slopeAt(x, z, (px, pz) => this.getTerrainHeightAt(px, pz), 2),
                feuchteAt: (x, z, sy) => this._feuchteAt(x, z, sy),
                fieldAt: (x, z) => this.worldFieldAt(x, z),
            })
        );
    }

    // DIE STREU DER ZONE (S10 · 18.12., platz52): am Reise-Ort trägt die Streu die Saat und den Versatz der Zone (gelaende-core
    // `zoneLage`) — `ox`,`oz` der Ort in der Zone, `ex`,`ez` der Rest zum Raster der Regionen (die lokale Region r trägt den Block
    // der Zone r + round(ox / regionM), um ex verschoben); die Heimat 0, dieselben Bytes
    _streuZone() {
        return this._zoneRahmen(AnazhRealm.SCATTER.regionM);
    }
    // DER RAHMEN DER ZONE AUF EINEM RASTER R (m): `ox`,`oz` der Versatz des Orts in der Zone, `kx`,`kz` der ganze Raster-Versatz,
    // `ex`,`ez` der Rest (|e| ≤ R/2) — der lokale Rasterpunkt i liegt am Planet-Punkt der Zone (i + k)·R, wenn er um e verschoben
    // steht. Die Streu (R = regionM) und die Saat des Walds (R = die Proben-Weite, vegetation-baum `_tickSaat`) lesen ihn; die Heimat 0
    _zoneRahmen(R) {
        const Z = globalThis.__gelaendeCore.zoneLage(this._gelaende());
        if (!Z) return { saat: AnazhRealm._saatJe(this), ox: 0, oz: 0, kx: 0, kz: 0, ex: 0, ez: 0 };
        const kx = Math.round(Z.vx / R),
            kz = Math.round(Z.vz / R);
        return { saat: Z.saat, ox: Z.vx, oz: Z.vz, kx, kz, ex: Z.vx - kx * R, ez: Z.vz - kz * R };
    }
    // die Region der Streu am lokalen Ort x, z (die Raster der Zone, um ex verschoben) — der EINE Index aller Ringe
    _streuRegionAn(x, z) {
        const Z = this._streuZone();
        const R = AnazhRealm.SCATTER.regionM;
        return [Math.floor((x + Z.ex) / R), Math.floor((z + Z.ez) / R)];
    }
    // der Kasten der Region rx, rz im lokalen Rahmen: [x0, x1, z0, z1]
    _streuRegionKasten(rx, rz) {
        const Z = this._streuZone();
        const R = AnazhRealm.SCATTER.regionM;
        return [rx * R - Z.ex, (rx + 1) * R - Z.ex, rz * R - Z.ez, (rz + 1) * R - Z.ez];
    }
    // die Mitte der Region rx, rz im lokalen Rahmen
    _streuRegionMitte(rx, rz) {
        const Z = this._streuZone();
        const R = AnazhRealm.SCATTER.regionM;
        return [(rx + 0.5) * R - Z.ex, (rz + 0.5) * R - Z.ez];
    }

    // Der Auftrag einer Region an die EINE Regel: Schichten, Same der Welt, Ort des Spielers und Dichte beim Bau.
    _streuAuftrag(regX, regZ, px, pz, fdScale) {
        const SC = AnazhRealm.SCATTER;
        const Z = this._streuZone();
        let seedHash = 2166136261 >>> 0;
        for (let i = 0; i < Z.saat.length; i++) seedHash = ((seedHash ^ Z.saat.charCodeAt(i)) * 16777619) >>> 0;
        const { regionM, innerM, outerM, slopeMax, densityFloor, densityScale } = SC;
        const W = this._gelaende().ort.wuchs; // der Wuchs des Orts (Reise: die Tafel `ortGesetz`; die Heimat 1) — reine Zahlen, sie reisen
        return {
            regX,
            regZ,
            px,
            pz,
            fdScale,
            ox: Z.ox,
            oz: Z.oz,
            wuchs: { wald: W.wald, decke: W.decke },
            seedHash,
            layers: SC.layers,
            bake: this._bakeRegionConfig(),
            SC: { regionM, innerM, outerM, slopeMax, densityFloor, densityScale },
        };
    }

    // DIE STREU IM FADEN (B-Streu, Lehre 14 + 24): Felder und Würfe der Region rechnet der Streu-Faden (voxel-worker
    // `streu-region`), die Antwort landet per Transfer in `cont.darts`; der Haupt-Faden urteilt nur, was sein Zustand trägt, und
    // setzt die Instanzen (`_scatterPass`). Die Feuchte liest die Hydro-Kacheln der Region: fehlt eine, ist sie im Faden bestellt
    // und die Region wartet; ein Erdbau seit dem Auftrag verwirft die Würfe (sie fielen am alten Grund). Bis B-Streu rechnete der
    // Haupt-Faden jeden Texel und jede Zelle selbst (Radeon kalt vor dem ersten Weltbild 1,3–1,5 s Streu, davon Felder und Würfe
    // ~0,7 s). Ohne Voxel-Faden rechnet dieselbe Regel hier.
    _streuFadenSchicken(region, cont) {
        if (cont.flug) return;
        const SC = AnazhRealm.SCATTER;
        const a = this._streuAuftrag(region.regX, region.regZ, cont.px, cont.pz, cont.fdScale);
        if (!this._waldFadenLebt()) {
            cont.darts = globalThis.__phytoCore.streuRegion(Object.assign(a, { leser: this._streuLeser() }));
            return;
        }
        const [mx, mz] = this._streuRegionMitte(region.regX, region.regZ);
        if (this._ensureHydroTilesAround(mx, mz, SC.regionM / 2 + 16)) return;
        cont.flug = true;
        cont.flugT0 = performance.now(); // der Nerv STREU-AUFTRAG HÄNGT (`_tickScatterStreaming`) liest sie
        const erd = this._erdbauStand | 0;
        this._nebenAuftrag("streu", Object.assign({ type: "streu-region" }, a)).then(
            (msg) => {
                cont.flug = false;
                if ((this._erdbauStand | 0) === erd) cont.darts = msg.wuerfe.map((b) => new Float64Array(b));
            },
            (e) => {
                cont.flug = false;
                this._bruchMelden(
                    "STREU: der Faden rechnete die Region nicht — " + (e && e.message ? e.message : e),
                    e
                );
            }
        );
    }

    // ═══ SCATTER + BITMASK ═══
    // Cell-Bitmask (promovierte Cells überspringen die Deko-Instanz), Cap-Wand je Schicht (600k Bäume,
    // 700k Understory, 1.5M Steine), Lookup-Buffer (cell → species, variantIndex). Die drei Schichten
    // teilen das Cell-Raster (3.4 / 2.4 / 2.1 m); Bitmask + Caps wirken auch auf _vegetationSampleSpawn.

    _scatterConfig() {
        return {
            // Plan §8.2 Cell-Raster
            treeCellM: 3.4,
            underCellM: 2.4,
            stoneCellM: 2.1,
            // Plan §13 Cap-Wand
            capTrees: 600000,
            capUnderstory: 700000,
            capStones: 1500000,
        };
    }

    // V18.220 — Cell-Key in Welt-Koords (deterministisch, P2P-sicher).
    // Layer ∈ {"tree", "under", "stone"}; das Cell-Raster pro Layer.
    _scatterCellKeyAt(x, z, layer) {
        const cell = this._streuZelleM(layer);
        const cx = Math.floor(x / cell);
        const cz = Math.floor(z / cell);
        return `${layer}:${cx},${cz}`;
    }
    // Das Zellmaß der Schicht (m) — der Schlüssel der Streu und die Tafel der Zell-Gedächtnisse (`ZELL_GEDAECHTNISSE`) lesen es.
    _streuZelleM(layer) {
        const cfg = this._scatterConfig();
        return layer === "under" ? cfg.underCellM : layer === "stone" ? cfg.stoneCellM : cfg.treeCellM;
    }

    // V18.220 — die PROMOTED-Bitmask. Plan §2 + §8: ein Cell, das via Ω-H
    // promoted wurde, wird vom Scatter-Pass übersprungen (kein dekorativer
    // Doppel-Tree). Snapshot-getragen — die Promotion überlebt den Reload.
    _ensureScatterPromotedSet() {
        if (!this.state.scatterPromoted || !(this.state.scatterPromoted instanceof Set)) {
            this.state.scatterPromoted = new Set();
        }
        return this.state.scatterPromoted;
    }

    _scatterIsCellPromoted(x, z, layer) {
        const set = this.state.scatterPromoted;
        if (!set || set.size === 0) return false;
        return set.has(this._scatterCellKeyAt(x, z, layer || "tree"));
    }

    _scatterMarkCellPromoted(x, z, layer) {
        const set = this._ensureScatterPromotedSet();
        set.add(this._scatterCellKeyAt(x, z, layer || "tree"));
    }

    // V18.220 — die Cap-Wand. Pro Layer ein Zähler; das CPU-Scatter erhöht
    // ihn bei jedem _enqueueVegetationSpawn (Architektur-Promotion via Ω-H
    // wandert NICHT, die ist auf REALE Bäume gerichtet).
    _ensureScatterCounters() {
        if (!this.state.scatterCounters) {
            this.state.scatterCounters = { tree: 0, under: 0, stone: 0 };
        }
        return this.state.scatterCounters;
    }

    _scatterIncrementCounter(layer) {
        const c = this._ensureScatterCounters();
        if (layer === "under") c.under = (c.under | 0) + 1;
        else if (layer === "stone") c.stone = (c.stone | 0) + 1;
        else c.tree = (c.tree | 0) + 1;
    }

    _scatterCounterAtCap(layer) {
        const cfg = this._scatterConfig();
        const c = this._ensureScatterCounters();
        if (layer === "under") return c.under >= cfg.capUnderstory;
        if (layer === "stone") return c.stone >= cfg.capStones;
        return c.tree >= cfg.capTrees;
    }

    // Lookup cellKey → {species, variantIndex}: JEDER gesetzte Scatter-Punkt MUSS hier eintragen — sonst
    // kann die Promotion die Cell nicht zur Form-Identität auflösen.
    _ensureScatterLookup() {
        if (!this.state.scatterLookup || !(this.state.scatterLookup instanceof Map)) {
            this.state.scatterLookup = new Map();
        }
        return this.state.scatterLookup;
    }

    _scatterRegisterCell(x, z, layer, species, variantIndex) {
        const map = this._ensureScatterLookup();
        const key = this._scatterCellKeyAt(x, z, layer || "tree");
        map.set(key, { species: String(species || ""), variantIndex: variantIndex | 0 });
    }

    _scatterLookupCell(x, z, layer) {
        const map = this.state.scatterLookup;
        if (!map || map.size === 0) return null;
        return map.get(this._scatterCellKeyAt(x, z, layer || "tree")) || null;
    }

    // ═══════════════════════════════════════════════════════════════════
    // V18.224 (DER LEBENDIGE GIGANT §5+§8+§2 — DAS HERZ) — ECHTER SCATTER + PROMOTION
    // ═══════════════════════════════════════════════════════════════════

    // pcg2d (Jarzynski & Olano 2020): Integer-Hash, bit-identisch CPU↔GPU (nur IEEE-deterministische
    // Ops). Liefert ein uint32-Paar, genutzt wird [0] — Scatter P2P-identisch und WGSL-liftbar.
    _pcg2d(a, b) {
        return globalThis.__phytoCore.streuPcg(a, b);
    }

    _pcgFloat(cx, cz, salt) {
        return globalThis.__phytoCore.streuPcgFloat(cx, cz, salt);
    }

    _ensureScatterRegionMap() {
        if (!this.state.scatterRegions || !(this.state.scatterRegions instanceof Map)) {
            this.state.scatterRegions = new Map();
        }
        return this.state.scatterRegions;
    }

    // Baum-Spezies je Scatter-Cell aus Feld-Bändern statt voller spawnAffinity (zu teuer × Tausende):
    // feucht → Erle/Birke, hoch lebendig → Buche/Eiche, sonst Tanne/Kiefer; der Hash streut die Varianz.
    // DIE ART NACH KLIMA UND ZEIT DES ORTS (Reise, Welle 3: die Tafel `ortGesetz(teil).wuchs`, die Heimat 1): das Nadelholz trägt
    // den Anteil `nadel` (es meidet die Tropen — dort steht die Palme, wo es stünde), der Laubbaum `laub` (vor der Zeit der
    // Bedecktsamer steht Nadelholz); ein eigener Wurf aus dem Hash der Zelle entscheidet, in der Heimat fällt er nie.
    // DIE UFERART (`FOREST_PACK.ufer`, phyto-core): die Erle steht im Saum des Wassers wie im Wald — EINE Schwelle der Feuchte.
    // DIE WÄRME-ART (`waermeTraegt`, gelaende-core): die Palme steht nur, wo der Winter an ihrem Fuß (x, z) über ihrem Frost
    // liegt — gefragt nur, wenn der Wurf sie zieht; sonst steht an ihrem Platz die Art des Bands. Bis hier folgte die Palme
    // `lebendig` allein: an der Mess-Wiese 9 Palmen im Winter von −7 bis −8,5 °C.
    _scatterSpeciesForCell(lebendig, moisture, hash, x, z) {
        const pick = (hash >>> 7) & 0xff;
        const warm = () =>
            globalThis.__gelaendeCore.waermeTraegt(this._gelaende(), this._terrainMacroSurfaceY(x, z, false));
        const amFeld = () => {
            if (moisture > globalThis.__phytoCore.FOREST_PACK.ufer) {
                return pick < 128 ? "baum_erle" : "baum_birke";
            }
            if (lebendig > 0.62) {
                return pick < 110 ? "baum_buche" : pick < 200 ? "baum_eiche" : "baum_birke";
            }
            if (lebendig > 0.4) {
                // T1 (wahrerwuchs §4.1) — eine PALME in milder Zone (die Blatt-Typ-Vielfalt
                // sichtbar; selten → ein gefundener Hain, kein Klon-Teppich) — nur im warmen Winter.
                if (pick >= 232 && warm()) return "baum_palme";
                return pick < 120 ? "baum_eiche" : pick < 200 ? "baum_kiefer" : "baum_tanne";
            }
            // karger Boden → Nadelwald + Karst + (selten) säulen-förmige ZYPRESSE (Schuppen-Laub)
            if (pick < 140) return "baum_tanne";
            if (pick < 190) return "baum_kiefer";
            if (pick < 214) return "baum_zypresse"; // T1: mediterrane Säulen-Zypresse
            return "baum_karst";
        };
        const art = amFeld();
        const W = this._gelaende().ort.wuchs;
        const u = ((hash >>> 15) & 0xff) / 256;
        const nadel = AnazhRealm.STREU_NADEL.includes(art);
        if (nadel && u >= W.nadel) return W.laub > 0 && warm() ? "baum_palme" : art;
        if (!nadel && u >= W.laub) return (hash >>> 23) & 1 ? "baum_tanne" : "baum_kiefer";
        return art;
    }

    // V18.225 — die Spezies-Wahl pro SCHICHT. Canopy nutzt den Baum-Picker; Understory verteilt
    // Strauch/Kraut/Bodenflora nach Feld (feucht → Farn, lebendig → Blume, sonst Hazel); Fels nach Hash.
    // Die Streu-Schicht „litter" (→ baum_totholz) fiel W1 final: das Studio hat keinen Totholz-Körper, sie
    // zeichnete eine belaubte 21-m-Eiche; die Grammatik-Art Totholz fiel 05.10. mit (kein Erzeuger mehr).
    _scatterSpeciesForLayer(kind, lebendig, moisture, hash, x, z) {
        if (kind === "under") {
            if (moisture > globalThis.__phytoCore.FOREST_PACK.ufer) return "farn_busch"; // Kraut-Stratum (der Saum, `FOREST_PACK.ufer`)
            // Bodenflora (üppige Lichtungen) — die Blume ist ein Bedecktsamer (w28-reise-ort): vor ihrer Zeit (`wuchs.laub` des
            // Orts, die Heimat 1) steht an ihrem Platz der Strauch
            if (lebendig > 0.5)
                return ((hash >>> 7) & 0xff) / 256 < this._gelaende().ort.wuchs.laub ? "blume_gross" : "busch_hazel";
            return "busch_hazel"; // Strauch-Stratum (Standard-Understory)
        }
        if (kind === "rock") {
            // V18.227 (Ω-OPSIS Säule II Ω-O5) — Fels-Stratum: meist Kiesel, an
            // exponierten Graten gelegentlich ein grösserer Felsbrocken (hash-
            // gewählt). stein_block bleibt der platzierbare Block (nicht gestreut).
            return hash % 100 < 12 ? "felsbrocken" : "kiesel";
        }
        return this._scatterSpeciesForCell(lebendig, moisture, hash, x, z); // Canopy
    }

    // Deterministische Cell-Transform — EINE Quelle für Streu UND Promotion, damit der promovierte Baum
    // bit-genau auf der Deko-Position landet. Je Schicht parametrisiert (cellM, scaleBase/scaleVar);
    // Default = Baum-Schicht (SCATTER.cellM).
    // Die Zellen sind die der Zone (`_streuZone`): der Platz kommt im Rahmen des Orts zurück (x − ox), wie der Wurf des Kerns.
    _scatterCellTransform(cellX, cellZ, cellM, scaleBase, scaleVar) {
        const tf = globalThis.__phytoCore.streuZelle(
            cellX,
            cellZ,
            Number.isFinite(cellM) ? cellM : AnazhRealm.SCATTER.cellM,
            Number.isFinite(scaleBase) ? scaleBase : 0.7,
            Number.isFinite(scaleVar) ? scaleVar : 0.66
        );
        const Z = this._streuZone();
        return Z.ox || Z.oz ? { ...tf, x: tf.x - Z.ox, z: tf.z - Z.oz } : tf;
    }

    // Deko-Instanz in die GETEILTEN HISM-Gruppen (kein Architektur-Eintrag): derselbe
    // _archInstanceGroupFor/_archGroupAlloc-Pfad wie echte Bäume → ein Draw-Call, kein Sprung bei
    // Promotion. Liefert die belegten {key, slot}-Paare zum Freigeben.
    _scatterInstanceAdd(blueprintName, x, y, z, yaw, scale, tint, regionKey, flatOverride, voll) {
        // `flatOverride` reicht einen FERTIGEN Foundry-Flat herein (dieselben leaves wie
        // _archFlattenBlueprint) — der Fern-Scatter serviert das Studio-Asset (nah = fern = Studio).
        // Ohne Override der Blueprint-Flat (Fels/Kiesel/Fallback). `voll` = der Halt (K36) im ersten Stempel jedes Slots.
        const flat = flatOverride || this._archFlattenBlueprint(blueprintName);
        if (!flat || !flat.instanceable || !Array.isArray(flat.leaves) || flat.leaves.length === 0) return null;
        const ew = this._archTmpScatterEntryM || (this._archTmpScatterEntryM = new THREE.Matrix4());
        const q = this._archTmpScatterQ || (this._archTmpScatterQ = new THREE.Quaternion());
        const e = this._archTmpScatterE || (this._archTmpScatterE = new THREE.Euler());
        const v = this._archTmpScatterV || (this._archTmpScatterV = new THREE.Vector3());
        const s = this._archTmpScatterS || (this._archTmpScatterS = new THREE.Vector3());
        e.set(0, yaw || 0, 0);
        q.setFromEuler(e);
        v.set(x, y, z);
        s.set(scale || 1, scale || 1, scale || 1);
        ew.compose(v, q, s);
        const m = this._archTmpScatterLeafM || (this._archTmpScatterLeafM = new THREE.Matrix4());
        const tintColor = this._archTmpScatterTint || (this._archTmpScatterTint = new THREE.Color());
        // PARITÄT: der Instanz-Tint MULTIPLIZIERT die Studio-Blattfarbe → neutral ist WEISS (1,1,1),
        // nicht 0.5-Grau (das war eine stille 50-%-Verdunkelung jeder tint-losen Instanz).
        if (tint) tintColor.setRGB(tint.h, tint.s, tint.v);
        else tintColor.setRGB(1, 1, 1);
        const slots = [];
        for (let i = 0; i < flat.leaves.length; i++) {
            const leaf = flat.leaves[i];
            // Auch der Schatten-Zwilling der gestreuten Gestalt wirft in der Gruppe der Streu-Stufe, nie in der des gesetzten
            // Walds: die Kaskade wählt Werfer je GRUPPE (ihre Hülle), eine geteilte Gruppe zeichnete die nahen gesetzten
            // Bäume auch in k1 (gemessen 05.10.: f:fichte k1 29k → 73k Dreiecke für 4 Befehle weniger).
            const g = this._archInstanceGroupFor(blueprintName, i, leaf, regionKey);
            // Kein Eintrag (slotEntry null = DEKO) → der Crosshair-Raycast ignoriert den Slot, bis er promoted wird.
            const ref = this._archGroupAlloc(g, null);
            const slot = ref.slot;
            m.multiplyMatrices(ew, leaf.localMatrix);
            g.mesh.setMatrixAt(slot, m);
            // Die mesh-level boundingSphere MUSS nach jedem Add auf null: THREE cacht sie sonst beim ersten
            // Cull, spät gestreamte Instanzen liegen außerhalb und die ganze Region cullt weg.
            // Slot-Farbe über den EINEN Chokepoint _archSlotColor (leaf.tint × Streu-Tint).
            const slotColor = this._archSlotColor(leaf, tintColor);
            g.mesh.instanceMatrix.needsUpdate = true;
            if (slotColor) {
                g.mesh.setColorAt(slot, slotColor);
                if (g.mesh.instanceColor) g.mesh.instanceColor.needsUpdate = true;
            }
            g.mesh.boundingSphere = null;
            // AUSLÖSCHUNGS-WELLE (Feld B) — die per-Instanz-Metrik stempeln (reverse-J-Skala), die Karte ihre Schicht.
            this._lodSlotStamp(g, slot, scale, voll === true, leaf);
            slots.push(ref);
        }
        return slots;
    }

    // Welle B — JEDE leere Gruppe fällt (die Reap-Frage nach dem Schlüssel-Format ist gefallen): seit der platzierte
    // Bau global keyt, hätte die alte Ausnahme „Grammatik-Globale bleiben" jede leere Bau-Hülle als Szene-Kind für
    // immer stehen lassen. Der EINE Leer-Chokepoint (_archGroupLeerDispose) prüft liveCount 0 und gibt der Hülle im
    // Spiel die Gnadenfrist (kein Churn); Neuaufbau lazy via _archInstanceGroupFor.
    _scatterFreeSlots(slots) {
        if (!Array.isArray(slots)) return;
        const reap = [];
        for (const ref of slots) {
            const g = this.state.archInstanceGroups && this.state.archInstanceGroups.get(ref.key);
            if (g) {
                this._archGroupFree(g, ref);
                reap.push(ref.key);
            }
        }
        // SUBMIT-WAL (Flugschreiber-Befund: sceneChildren wächst monoton beim Wandern,
        // Schöpfer-Trace 481 archInstanceGroup-Kinder): geht der LETZTE Bewohner einer
        // geteilten/globalen Hülle, verlässt sie die Szene WIRKLICH — dieselbe Empty-
        // Dispose wie _archInstanceRemove (V4(B)); _disposeArchInstanceGroup ist
        // foundry-src-bewusst.
        // GNADENFRIST (18.07.) — der Leer-Dispose läuft durch den EINEN Chokepoint
        // (_archGroupLeerDispose): sofort headless (byte-alt), im echten Spiel erst
        // nach der Frist (der Churn-Befund: Familien oszillieren um liveCount 0).
        for (const key of reap) this._archGroupLeerDispose(key);
    }

    // Der EINE Leer-Chokepoint: headless reapt SOFORT; im Spiel bekommt die leere Hülle
    // ARCH_LEER_GNADE_MS — sonst macht jede Oszillation um liveCount 0 (Wandern/LOD) einen Voll-Dispose +
    // Re-Mint (Mesh, GPU-Puffer, Bundle, Pipeline). Kehrt ein Bewohner zurück, löscht _archGroupAlloc
    // _leerSeit; sonst räumt der Reaper-Tick. Die wartende Hülle zeichnet nicht (count 0, unsichtbar —
    // `_archGroupFree`); sie kostet nur ihren Puffer und ihren Platz im Bundle.
    _archGroupLeerDispose(key) {
        const g = this.state.archInstanceGroups && this.state.archInstanceGroups.get(key);
        if (!g || (g.liveCount || 0) > 0) return;
        const r = this.state.renderer;
        if (!r || r._isHeadlessNull) {
            this._disposeArchInstanceGroup(key);
            return;
        }
        if (!g._leerSeit) g._leerSeit = performance.now();
        (this._archLeerKandidaten || (this._archLeerKandidaten = new Set())).add(key);
    }
    // Der Reaper (1×/s aus dem Loop): räumt Kandidaten, deren Frist ablief;
    // wiederbelebte (liveCount > 0 bzw. _leerSeit gelöscht) fallen still raus.
    _tickArchGruppenReaper(now) {
        const kand = this._archLeerKandidaten;
        if (!kand || !kand.size) return;
        if (this._archLeerReapT && now - this._archLeerReapT < 1000) return;
        this._archLeerReapT = now;
        const gnade = AnazhRealm.ARCH_LEER_GNADE_MS;
        const groups = this.state.archInstanceGroups;
        for (const key of Array.from(kand)) {
            const g = groups && groups.get(key);
            if (!g) {
                kand.delete(key);
                continue;
            }
            if ((g.liveCount || 0) > 0 || !g._leerSeit) {
                g._leerSeit = 0; // wiederbelebt — die Frist beginnt beim nächsten Leerstand neu
                kand.delete(key);
                continue;
            }
            // Die Churn-Linse ist Aktuator: ein bekannter Wiederkehrer (Mint-Zahl ≥ 2) bekommt Frist × Mints,
            // gedeckelt ×6 (60 s). Eine leere Hülle im Bundle ist ≈ frei; der Reaper bleibt die harte Schranke.
            const _mc = (this._archGruppenMintMap && this._archGruppenMintMap.get(key)) || 1;
            if (now - g._leerSeit >= gnade * Math.min(AnazhRealm.ARCH_LEER_MINT_DECKEL, Math.max(1, _mc))) {
                this._disposeArchInstanceGroup(key);
                kand.delete(key);
            }
        }
    }

    // Die EINE Streu-Dichte-Quelle: im Studio-Regime VOLLE Dichte (1), sonst der Perf-Regler
    // _foliageDensityScale. ALLE Leser (_scatterPass · builtDensity in _scatterRegion ·
    // _tickFoliageThin) lesen DIESE Quelle — sonst dünnt der Regler eine bei roh=1 verbuchte Region und
    // baut sie identisch neu (Dispose+Rebuild-Endlosschleife).
    _effectiveFoliageDensity() {
        if (typeof this._foundryEnabled === "function" && this._foundryEnabled()) return 1;
        return this.state._foliageDensityScale != null ? this.state._foliageDensityScale : 1;
    }

    // Scatter-Generator einer Region: Cell-Raster gegen die gebackenen Felder, Deko-Instanzen in die
    // HISM-Gruppen; deterministisch (pcg2d), bounded durch perRegionCap; Cells im promoteRadius und
    // promotete Cells übersprungen. Mit `deadlineMs` in Zeit-Scheiben: Fortsetzung in `region._cont`
    // (Phase, Zeiger + Snapshot der Bau-Eingänge). Jeder Wurf ist positions-gehasht, nur die Plätze bis zum Cap sind
    // ordnungs-gekoppelt (`_scatterPass`) → cz-major/cx-minor bewahrt ⇒ byte-gleich zum One-Shot (gate:scatter-slice).
    _scatterRegion(regX, regZ, playerPos, deadlineMs) {
        if (typeof THREE === "undefined" || !this.state.scene) return null;
        const map = this._ensureScatterRegionMap();
        const key = `${regX},${regZ}`;
        const _existing = map.get(key);
        if (_existing && !_existing._cont) return _existing;
        if (_existing && _existing._cont) return this._scatterRegionWork(_existing, regX, regZ, key, deadlineMs);
        // Die Region baut, was warm ist, und wartet nur auf IHR Asset: eine kalte Zelle bestellt es (`_foundryFlattenFor`) und
        // schiebt die Region auf, die Lieferung baut sie neu (`_scatterRefillPending`). Bis K30 wartete sie leer auf den
        // ganzen Vorrat (Wagen, Siedlungs-Probe) — und nach seinem Ende weckte sie keine Lieferung: an der Radeon standen
        // 4 Wald-Stücke 15 s still, das erste Weltbild kam ohne Streu.
        // V18.280 — die Dichte, bei der diese Region gebaut wurde (für das Nach-Dünnen:
        // sinkt die perf-geregelte Dichte unter diesen Wert, wird die Region re-gestreamt).
        // W1 — die Buchhaltung liest den ANGEWANDTEN Wert (die eine Quelle), nie den rohen.
        const region = {
            regX,
            regZ,
            cells: [],
            instanceCount: 0,
            byLayer: {},
            builtDensity: this._effectiveFoliageDensity(),
            // V18.300 — Schnappschuss: in welchem Modus wurde diese Region gebaut?
            // _disposeScatterRegion liest IHN (nicht das Live-Flag) → ein Laufzeit-
            // Toggle bleibt sauber (alte Regionen entsorgen sich nach ihrer Bauweise).
            regional: this.state.useRegionFoliageCull !== false,
            // DIE PLÄTZE je Schicht (`_scatterPass`), die Würfe, solange ein Platz wartet, der Ort, für den sie fielen, und die
            // Runden, die sie nach ihrem Wecker weiterbaute (`_streuRegionWeiter`)
            _schicht: [],
            _darts: null,
            _px: playerPos ? playerPos.x : 0,
            _pz: playerPos ? playerPos.z : 0,
            _weiter: 0,
            _takt0: this._streuTakt | 0, // der Takt der Streu bei ihrem ersten Ruf (der Halter zählt, wie viele sie seither sah)
            _t0: performance.now(), // ihr erster Ruf (der Halter der offenen Scheibe nennt ihr Alter, `_streuScheibeStand`)
        };
        // DER VORHANG BAUT IM FADEN (ankunft2 9.12., B1): der Scheiben-Modus gilt unter JEDER Frist, auch der unendlichen des
        // Ladeschirms (`_bauFrist` → Infinity, P1b) — nur ohne Frist (Null-Renderer, Linsen) baut die Region als One-Shot. Bis hier
        // rechnete unter dem Vorhang jede Region ihre Würfe im Haupt-Faden (One-Shot), eine je Takt: nach dem Sprung 600 −650 an
        // der OMEN stand die Streu im Blick 5 → 3 → 3 → 1 bis 4,2 s, der Streu-Faden schlief.
        if (deadlineMs != null) {
            // Scheiben-Modus: der SNAPSHOT der bau-zeitlichen Eingänge — die Fortsetzung
            // liest IHN, nie die Live-Werte (sonst driftete der emitted-Satz gegen den
            // One-Shot, wenn Spieler/Regler zwischen zwei Scheiben wandern).
            region._cont = {
                darts: null, // die Würfe jeder Schicht (`_streuFadenSchicken`)
                flug: false,
                layerIdx: 0, // Wurf-Zeiger und Plätze trägt die Schicht (`region._schicht`, `_scatterPass`)
                wieder: false,
                hit: false,
                px: region._px,
                pz: region._pz,
                fdScale: this._effectiveFoliageDensity(),
            };
        }
        map.set(key, region); // ab jetzt sichtbar — Fortsetzung/Dispose finden sie
        return this._scatterRegionWork(region, regX, regZ, key, deadlineMs, playerPos);
    }

    // Die Bau-Arbeit (One-Shot UND Scheiben-Fortsetzung, EIN Chokepoint): die Würfe (Faden oder One-Shot) →
    // Schicht-Pässe. Bei erschöpfter Deadline zurück mit stehendem `region._cont`; der nächste Aufruf
    // (finish-first im Streaming-Tick) setzt exakt fort.
    // DIE REGION SAMMELT IHRE ZUSAGEN (K60-2): solange ihre Scheibe läuft, ist sie der Wartende (`_zusagenSammler`) — jede
    // Zusage, auf die eine ihrer Zellen wartet (Zug, Buch, Karte, Wald-Plan: `_wartetAuf`), landet in ihrer Karte mit dem
    // Rang ihres nächsten wartenden Lesers (die Zelle, `_wartendOrt`); vollendet und aufgeschoben spannt sie ihren Wecker
    // (`_streuWeckerSpannen`).
    _scatterRegionWork(region, regX, regZ, key, deadlineMs, playerPos) {
        this._weltRegt(); // jede Scheibe setzt Streu-Zellen: die Stand-Wache weckt die Fege-Takte
        region._scheiben = (region._scheiben | 0) + 1;
        const t0 = performance.now();
        region._frist = deadlineMs == null ? null : deadlineMs - t0;
        // die Fristen der Scheiben (der Halter `_streuScheibeStand` nennt die kleinste und die Arbeit in ihnen)
        if (Number.isFinite(region._frist))
            ((region._fristN = (region._fristN | 0) + 1),
                (region._fristMin = Math.min(region._fristMin == null ? Infinity : region._fristMin, region._frist)));
        const [vorher, ort] = [this._zusagenSammler, this._wartendOrt];
        this._zusagenSammler = region._zusagen || (region._zusagen = new Map());
        this._wartendOrt = null;
        try {
            const r = this._scatterRegionScheibe(region, regX, regZ, key, deadlineMs, playerPos);
            if (!region._cont && region._deferredFoundry) this._streuWeckerSpannen(region);
            return r;
        } finally {
            region._arbeitMs = (region._arbeitMs || 0) + performance.now() - t0;
            [this._zusagenSammler, this._wartendOrt] = [vorher, ort];
        }
    }
    // Eine Zelle der Scheibe wartet, die Region schiebt sich auf: wartet die Zelle IM BILD der Ankunft (`_rangImBild`) ohne
    // benannte Zusage (die Wahrheit des Walds, ein Gesetz ohne Zug), hält die Region das Bild (`_bildLuecke`). `_wartenN` zählt
    // die Wartenden — ihr Wurf hält seinen Platz (`_streuWurf`).
    _streuZelleWartet(region) {
        region._deferredFoundry = true;
        region._wartenN = (region._wartenN | 0) + 1;
        if ((this._zusagenN | 0) === this._wartendN && this._rangImBlick(this._wartendOrt || 0))
            region._bildLuecke = true;
    }

    // DER WECKER DER AUFGESCHOBENEN REGION (K60-2): sie baut neu, wenn JEDE ihrer Zusagen kam (`region._geweckt`) — nie bei
    // jeder fremden Lieferung. Bis K60-2 warf jede Ankunft eines Körpers oder einer Karte jede aufgeschobene Region weg, und
    // die vier Wald-Stücke der Ankunft streuten ab dem Buch bis zum Bild immer neu (Radeon kalt, K602b/s2-1D: Streu 0,1–0,6 s
    // je Sekunde von 3 s bis 17 s). Wartet sie auf nichts Benanntes (die Wahrheit des Walds), weckt sie jede Lieferung wie zuvor.
    // DAS BILD DER ANKUNFT (B-Blick, `_rangImBild` je Zusage): vor dem ersten Weltbild weckt sie, sobald jede Zusage IM BILD kam —
    // was außer Blick wartet, hält weder den Wecker noch das Bild (`_bildWartet`); der Neubau hängt es wieder an (der Zug steht
    // in `f.zuege`, die Karte in ihrer Zelle), und nach dem Bild liegt jede Zusage im Bild. Bis B-Blick wartete jede Region der
    // Ankunft auf die Züge außer Blick (GTX kalt buche L1 in 66 m, blume L0 in 329 m: gesendet erst 14,4–15,1 s, p3/n1910/kette).
    // Der Schlaf ist der EINE des Wartenden (`_schlafen`, w4-b-streu); geweckt baut sie weiter (`_streuRegionWeiter`), nie neu.
    _streuWeckerSpannen(region) {
        const zusagen = region._zusagen;
        region._zusagen = null;
        region._geweckt = false;
        const alle = zusagen ? [...zusagen] : [];
        const bild = alle.filter(([, rang]) => this._rangImBild(rang));
        // die Lücke im Blick fragt den Blick (`_rangImBlick`), nie den Rang: nach dem Bild nimmt der Rang alles hinein
        region._bildWartet = alle.some(([, rang]) => this._rangImBlick(rang)) || !!region._bildLuecke;
        const warten = (bild.length ? bild : alle).map(([z]) => z);
        // DER NEUBAU AUSSER BLICK GEHÖRT DEM NACHLAUF (w25-ankunft-foundry): wartet die Region vor dem ersten Weltbild auf nichts
        // im Blick (`_bildWartet` false), schläft sie auch auf dem Bild (`_weltbildKommt`) — ihr Neubau trüge nur, was außer
        // Blick liegt, und hielte doch das Bild, solange seine Scheibe offen steht (`_streuRegionWartet`). Bis hier weckte sie
        // jede Karte außer Blick, die der Takt vor dem Bild buk, und ihr Neubau säte die nächste: GTX kalt (4f86fbe6) weckten
        // buche|2 · buche|1 · karst|1 · birke|3 (gebacken 15,26–16,26 s) die vier Wald-Stücke der Ankunft, buche|1 und birke|3
        // entstanden erst in ihrem Neubau (14,33 · 15,41 s); die Streu schloss im Median 0,6 s nach den Karten im Blick.
        if (!region._bildWartet && !this.state._weltbildDa) warten.push(this._weltbildKommt());
        const kam = () => {
            region._geweckt = true;
            this._scatterRefillPending = true;
        };
        if (!this._schlafen(region, warten, null, kam)) region._geweckt = true;
    }

    // ═══ DIE REGION BAUT WEITER (w4-b-streu, Lehre 25) ═══
    // Je Schicht trägt die Region ihre PLÄTZE (`region._schicht[li].plaetze`, in der Reihe der Würfe): ein Wurf, der steht,
    // trägt seine Zelle; ein Wurf, der wartet (sein Asset, seine Karte, seine Höhe, die Gestalt seines Orts), hält seinen Platz
    // ohne Zelle — das Cap zählt Plätze, und der Pass endet am Cap. Weckt der Wecker die Region (`_streuWeckerSpannen`), wertet
    // sie nur ihre Wartenden neu und geht weiter, wo ein Gefallener Platz machte (`_streuRegionWeiter`): keine Lieferung wirft
    // sie weg. Ist jede Zusage gekommen, trägt sie dieselben Zellen wie der One-Shot bei bereiten Assets — die ersten Cap Würfe,
    // die stehen — und kein Asset eines Wurfs jenseits des Caps wurde bestellt. Bis w4-b-streu nahm die wartende Zelle keinen
    // Platz: der Pass wertete jeden Wurf der Region und bestellte sein Asset (headless kalt bis zum ersten Bild 34 506 Würfe in
    // 55 Pässen, davon 30 961 wartend), und jede Lieferung, die eine aufgeschobene Region weckte, warf sie weg und streute sie
    // ganz neu (Streu 5,2–8,3 s Haupt-Faden bis zum Bild).
    _scatterRegionScheibe(region, regX, regZ, key, deadlineMs, playerPos) {
        const cont = region._cont || null;
        if (cont && !cont.darts) this._streuFadenSchicken(region, cont);
        if (cont && !cont.darts) return region; // die Würfe rechnet der Faden — ein späterer Takt setzt fort
        const [px, pz] = playerPos ? [playerPos.x, playerPos.z] : [0, 0];
        const darts = cont
            ? cont.darts
            : globalThis.__phytoCore.streuRegion(
                  Object.assign(this._streuAuftrag(regX, regZ, px, pz, this._effectiveFoliageDensity()), {
                      leser: this._streuLeser(),
                  })
              );
        region._darts = darts;
        // die Strata über drei Pässe (Canopy · Understory · Fels), je Pass die Würfe seiner Schicht und ihre Plätze
        const layers = AnazhRealm.SCATTER.layers;
        for (let li = cont ? cont.layerIdx : 0; li < layers.length; li++) {
            if (cont) cont.layerIdx = li;
            this._scatterPass(region, li, darts[li], regX, regZ, playerPos, cont, deadlineMs);
            if (cont && cont.hit) {
                cont.hit = false;
                return region; // Scheibe voll — die Schicht trägt Wurf-Zeiger und Plätze exakt
            }
        }
        region._cont = null; // vollendet
        this._streuRegionSteht(region);
        return region;
    }

    // V18.225 — EIN Scatter-Pass für eine Schicht (Plan §13 5-Strata). Walkt das schicht-eigene Zell-Raster, gated gegen die
    // gebackenen Felder, schreibt Deko-Instanzen in die GETEILTEN HISM-Gruppen. Deterministisch (pcg2d). Die Schicht `li` trägt
    // ihren Wurf-Zeiger `i`, ihre Plätze und den Zeiger `w` der Wartenden (die Runde nach dem Wecker, `cont.wieder`).
    _scatterPass(region, li, darts, regX, regZ, playerPos, cont, deadlineMs) {
        const SC = AnazhRealm.SCATTER;
        const layer = SC.layers[li];
        const S = region._schicht[li] || (region._schicht[li] = { i: 0, w: 0, plaetze: [] });
        // Die Streu-Zelle ist ein Wurf des Feldes: trägt die Wildnis die Region nicht, entsteht keine (und keine Promotion).
        const Z = this._streuZone();
        if (!this._wildnisTraegt(...this._streuRegionMitte(regX, regZ))) return;
        // im Scheiben-Modus der SNAPSHOT (cont.px/pz), nie die Live-Position — derselbe Ort, für den die Würfe fielen
        const px = cont ? cont.px : playerPos ? playerPos.x : 0;
        const pz = cont ? cont.pz : playerPos ? playerPos.z : 0;
        // DAS AUGE DER STUFEN (K36): der Ring streamt um den Spieler (seine Distanz-Gates in den Würfen), die Stufe der Geburt
        // und ihr Band-Partner messen vom Auge der Maske (`_lodAuge`) wie der Takt (`_tickScatterLod`).
        const auge = this._lodAuge() || { x: px, z: pz };
        let layerSalt = 0;
        for (let i = 0; i < layer.name.length; i++) layerSalt = (layerSalt * 131 + layer.name.charCodeAt(i)) >>> 0;
        // Der Dichte-Faktor lichtet die Wahrscheinlichkeit (in den Würfen) UND das Pro-Region-Cap — sonst blieben
        // cap-saturierte dichte Wälder unter Last unverändert; im Scheiben-Modus der bau-zeitliche Snapshot.
        const fdScale = cont && cont.fdScale != null ? cont.fdScale : this._effectiveFoliageDensity();
        const cap = Math.max(1, Math.round(layer.cap * fdScale));
        const W = globalThis.__phytoCore.STREU_WURF;
        // Scheiben-Schnitt VOR der Arbeit des Wurfs (alle 8 Würfe): die Fortsetzung beginnt exakt bei ihm ⇒ die Plätze zählen
        // byte-identisch zum One-Shot (gate:scatter-slice)
        const dlOn = !!cont && Number.isFinite(deadlineMs);
        let dl = 0;
        const voll = () => dlOn && (++dl & 7) === 0 && performance.now() > deadlineMs && (cont.hit = true);
        // DIE WARTENDEN ZUERST (die Runde nach dem Wecker): steht der Wurf jetzt, trägt sein Platz die Zelle; fällt er, macht er
        // Platz — der Pass unten geht weiter
        if (cont && cont.wieder)
            while (S.w < S.plaetze.length) {
                if (voll()) return;
                const p = S.plaetze[S.w];
                if (p.cell) {
                    S.w++;
                    continue;
                }
                const r = this._streuWurf(region, layer, layerSalt, darts, p.i, regX, regZ, auge);
                if (r === false) S.plaetze.splice(S.w, 1);
                else {
                    if (r) region.cells.push((p.cell = r));
                    S.w++;
                }
            }
        // DER PASS BIS ZUM CAP: jeder Wurf, der steht oder wartet, nimmt seinen Platz. Die Würfe kommen in der Reihe ihres Rangs
        // (phyto-core `streuRang`): der Cap nimmt eine Vorsilbe der Reihe — eine Schwelle auf dem Rang, die Plätze liegen
        // gleichmäßig über der Region, ein kleinerer Cap ist eine Teilmenge des größeren (bis 9.12. die Reihe der Zeilen: die
        // Bäume einer Region in ihren ersten zwei Zellreihen, FUND dcebe2c3ea)
        const P = globalThis.__phytoCore;
        for (; S.i < darts.length && S.plaetze.length < cap; S.i += W) {
            if (voll()) return;
            const r = this._streuWurf(region, layer, layerSalt, darts, S.i, regX, regZ, auge);
            if (r === false) continue;
            // DER NERV DES DECKELS (`streuDeckelNachRangBricht`): der neue Platz trägt keinen kleineren Rang als der letzte
            const rang = P.streuRangDerZelle(darts[S.i], darts[S.i + 1], regX, regZ, layer, SC.regionM, Z.ox, Z.oz);
            // DER NERV DER ZONE (`streuZoneHaelt`): der erste Platz der Schicht liegt in seiner Zone-Zelle und ihrer Region
            if (!S.zoneGeprueft) {
                S.zoneGeprueft = true;
                const z = P.streuZoneHaelt(darts.subarray(S.i, S.i + W), regX, regZ, layer, SC.regionM, Z.ox, Z.oz);
                if (z) this._bruchMelden(`STREU-ZONE: Region ${regX},${regZ} Schicht ${layer.name} — ${z} (Täter: phyto-wald.js streuRegion)`); // prettier-ignore
            }
            if (P.streuDeckelNachRangBricht(S.rang, rang) && !region._deckelGemeldet)
                (region._deckelGemeldet = true), this._bruchMelden(`STREU-DECKEL NICHT NACH RANG: Region ${regX},${regZ} Schicht ${layer.name} setzt Platz ${S.plaetze.length} mit Rang ${rang} nach Rang ${S.rang} — der Cap ${cap} bricht eine andere Reihe ab als die des Rangs, die Streu hängt an der Reihenfolge statt an Saat und Ort (Schwelle: der Rang fällt; Täter: phyto-wald.js streuRegion)`); // prettier-ignore
            S.rang = rang;
            S.plaetze.push({ i: S.i, cell: r || null });
            if (r) region.cells.push(r);
        }
    }

    // DAS URTEIL EINES WURFS (der Wurf `i` der Schicht `layer`): seine Zelle (er steht) · null (er wartet: die Region schiebt sich
    // auf, `_streuZelleWartet`, sein Platz bleibt) · false (er fällt). Was der Zustand der Welt urteilt, urteilt der Haupt-Faden:
    // die promotete Zelle dieser Schicht (ihre realen Bäume), die Tat, die den Baum der Zelle nahm (`_tatSperrt`, speicher.K3) oder
    // ihn noch nicht wachsen ließ (das Alter des Orts, `_baumAlter`: die Narbe eines Brands, der Stubben), das exakte Wasser-Verdikt (`_landAt`) — dann setzt die Zelle durch die EINE Natur-Wand (`_naturSetzen`, mit Art und Größe —
    // ihre Krone: im Grundriss eines Hauses, über der Genesis-Lichtung, im Wagen und am Wasser wird sie nie Streu). Die Wand urteilt
    // VOR dem Warten: erst ihr `setzen` fragt die Höhe und baut die Instanz — ein Wurf, den die Wand nimmt, zählt keinen Wartenden
    // und hält keinen Platz. Am Chokepoint vorbei (das Urteil `_naturWand` beim Aufrufer) urteilten die Selbsttests der Wand
    // (gate:haus-welt „streuwand", „promotion") blind: ihre Zeile fehlte.
    _streuWurf(region, layer, layerSalt, darts, i, regX, regZ, auge) {
        const [cellX, cellZ, h, lebendig, moisture] = [
            darts[i],
            darts[i + 1],
            darts[i + 6],
            darts[i + 7],
            darts[i + 8],
        ];
        const tf = { x: darts[i + 2], z: darts[i + 3], yaw: darts[i + 4], scale: darts[i + 5] };
        if (this._scatterIsCellPromoted(tf.x, tf.z, layer.name)) return false;
        if (layer.promotable && (this._tatSperrt(tf.x, tf.z) || this._baumAlter(tf.x, tf.z) < 1)) return false;
        if (!this._landAt(tf.x, tf.z, 0.4)) return false;
        const species = this._scatterSpeciesForLayer(layer.kind, lebendig, moisture, h, tf.x, tf.z);
        const variantIndex = h % AnazhRealm.VARIANTS_PER_SPECIES;
        const warten0 = region._wartenN | 0;
        const rec = this._naturSetzen(species, tf, tf, () => {
            // V18.387 — Baum-Schichten (nicht Fels/Kiesel) reichen die Sichthöhe
            // durch → die Erst-LOD-Wahl nutzt die Wahrnehmungs-Distanz.
            // Ab hier wartet die Zelle am Ort tf: ihr Ort ist der Rang jeder Zusage, auf die sie wartet (`_wartetAuf`).
            [this._wartendOrt, this._wartendN] = [tf, this._zusagenN | 0];
            const visH = this._scatterSichtHoehe(layer, species, cellX, cellZ, variantIndex, tf);
            if (visH === null) {
                // die Höhen-Stufe des Foundry-Baums lädt: die Region wartet wie auf ein ladendes Asset
                this._streuZelleWartet(region);
                return null;
            }
            // die Stufen-Distanz: vom Auge (K36), in 3D mit seiner Höhe über dem Ring (`_stufeAbstand`, wuchs5)
            const distAuge = this._stufeAbstand(Math.hypot(tf.x - auge.x, tf.z - auge.z));
            const lod = this._chooseLODForDistance(distAuge, undefined, visH);
            // Trägt die Foundry die Baum-Art, serviert der Scatter IHR Asset (fern = Studio-Billboard, nah =
            // Studio-Geometrie) — nie ein paralleles Grammatik-Baum-System (Doppel-Bake + Look-Bruch nah/fern).
            // Foundry-gegated; headless (Foundry aus) bleibt Grammatik.
            const zelle = this._scatterMaterializeCell(
                region,
                layer,
                layerSalt,
                cellX,
                cellZ,
                layer.cellM,
                tf,
                distAuge,
                species,
                variantIndex,
                visH,
                lod,
                regX,
                regZ,
                false
            );
            // Lookup nur für die promotable (Baum-)Schicht — die Promotion liest ihn; ihre Krone streut Laub.
            if (zelle && layer.promotable) {
                this._scatterRegisterCell(tf.x, tf.z, layer.name, species, variantIndex);
                this._streuKroneTragen(zelle, visH);
            }
            return zelle;
        });
        // ohne Zelle: die Wand nahm ihn oder sein Bau ist ungemappt (er fällt) — er wartet nur, wenn sein Bau einen Wartenden zählte
        return rec || ((region._wartenN | 0) > warten0 ? null : false);
    }

    // DIE KRONE EINER STREU-BAUM-ZELLE in der Kronen-Karte (`_kronenStreuNeu`, `s:<schicht>:<zelle>`): der Radius der des
    // Wald-Generators für die Art (× Skala), sonst aus der Sichthöhe; der Scheitel ist der ihrer gezeichneten Slots — die Zelle
    // reist mit (`_kronenOben`). Leser: ihr Bau und der Wechsel ihrer Gestalt (`_tickScatterLod`).
    _streuKroneTragen(zelle, visH) {
        const kc = AnazhRealm.FOREST.crown[zelle.species];
        const kr = kc ? kc * zelle.scale : Number.isFinite(visH) ? visH * AnazhRealm.LAUB_STREU.kroneJeHoehe : 0;
        this._kronenStreuNeu(`s:${zelle.layer}:${zelle.cellX},${zelle.cellZ}`, zelle.x, zelle.z, kr, zelle);
    }

    // DIE REGION STEHT (ihr Pass ist durch): ihre Zellen in der Reihe der Plätze (Schicht, Wurf — wie der One-Shot), ihre Zahl je
    // Schicht; wartet kein Platz, gehen die Würfe (ein Neubau holt sie im Faden neu).
    _streuRegionSteht(region) {
        const layers = AnazhRealm.SCATTER.layers;
        const cells = [];
        let wartet = false;
        region.instanceCount = 0;
        for (let li = 0; li < layers.length; li++) {
            const S = region._schicht[li];
            let n = 0;
            for (const p of S ? S.plaetze : []) {
                if (!p.cell) wartet = true;
                else (cells.push(p.cell), n++);
            }
            region.byLayer[layers[li].name] = n;
            region.instanceCount += n;
        }
        region.cells = cells;
        if (!wartet) region._darts = null;
    }

    // GEWECKT BAUT DIE REGION WEITER (`_streuWeckerSpannen` → der Refill in `_tickScatterStreaming`): die Runde wertet ihre
    // Wartenden neu und geht weiter, wo einer Platz machte — in Scheiben wie ihr erster Pass, an den Würfen und dem Ort, für den
    // sie fielen. Ohne Würfe wartet kein Platz: sie steht.
    _streuRegionWeiter(region) {
        region._weiter = (region._weiter | 0) + 1;
        region._deferredFoundry = false;
        region._bildLuecke = false;
        region._bildWartet = undefined;
        region._geweckt = false;
        if (region._cont || !region._darts) return;
        for (const S of region._schicht) if (S) S.w = 0;
        region._cont = {
            darts: region._darts,
            flug: false,
            layerIdx: 0,
            wieder: true,
            hit: false,
            px: region._px,
            pz: region._pz,
            fdScale: region.builtDensity,
        };
    }

    // Der rohe Same einer Streu-Zelle (Γ5: aus Zelle + Varianten-Index, nie Zufall) — die Klon-Linse (gate:fluss) misst
    // seine Verteilung über die Gestalten.
    _scatterRohSame(cellX, cellZ, variantIndex) {
        return ((cellX * 73856093) ^ (cellZ * 19349663) ^ (variantIndex + 1)) >>> 0;
    }
    // Der EINE Foundry-Same einer Streu-Zelle: die Materialisierung (Primär-Stufe · Gesetz-Bahn · Band-Partner), die
    // Sichthöhe der Stufenwahl und die Promotion zum echten Eintrag lesen ihn — die Gestalt (`_foundryVariantFor`) bleibt
    // beim Kristallisieren dieselbe. Die Gestalt folgt dem Ort (K20): der Streu-Baum am Ort tf (x, z, scale) fragt die EINE
    // Gestalt des Orts (`_ortGestaltSame`) wie der gepflanzte, null = sie wartet auf die Wahrheit ihres Orts. Ohne Foundry
    // trägt die Zelle keine Gestalt (Grammatik) — dieselbe Regel wie ihr Bau (`_scatterMaterializeCell`): der rohe Same.
    _scatterFoundrySeed(cellX, cellZ, variantIndex, species, tf) {
        const roh = this._scatterRohSame(cellX, cellZ, variantIndex);
        const preset = this._foundryEnabled() ? this._foundryPresetFor(species) : null;
        if (!preset) return roh;
        const krone = AnazhRealm.FOREST.crown[species];
        return this._ortGestaltSame(tf.x, tf.z, krone > 0 ? krone * tf.scale : 0, roh, preset);
    }

    // Die Sichthöhe einer Streu-Zelle für die Stufenwahl: Fels 0 (roh), ein Foundry-Baum der Stempel seines Assets
    // (_foundrySichtHoehe — dieselbe Zahl, die seine Masken lesen; null = die Höhen-Stufe lädt, die Zelle wartet),
    // sonst der Grammatik-Bauplan.
    _scatterSichtHoehe(layer, species, cellX, cellZ, variantIndex, tf) {
        if (layer.kind === "rock") return 0;
        const preset = this._foundryEnabled() ? this._foundryPresetFor(species) : null;
        if (preset && this._foundryPresetIsTree(preset)) {
            const seed = this._scatterFoundrySeed(cellX, cellZ, variantIndex, species, tf);
            // DER RANG DER STREU (R1): jede Bestellung einer Zelle trägt ihren Ort als `wo` (der Rang der Foundry-Schlange,
            // `_foundryAuftragD2`), nie als `position` (die Gestalt bleibt die des Samens, `_foundryGestaltFor`). Ohne ihn stand
            // der Wald der Spieler-Region im Vorrats-Rang (d² = ∞) hinter jedem Haus und Fels der Mesh-Zone: GTX kalt am Kopf
            // 985a923b wartete die Streu 3–5 s in der Schlange und war der letzte Term des ersten Weltbilds.
            return seed === null ? null : this._foundrySichtHoehe(preset, { seed, wo: tf }, tf.scale);
        }
        return this._lodTreeVisHeightFor(species, variantIndex, tf.scale);
    }

    // DER FUSS DER STREU (Gelände H5, Lehre 22): jede Instanz steht auf dem, was das Auge sieht — der EINE Leser des gezeichneten
    // Bodens (`_bodenSichtAt`), ohne Karte (kein Chunk-Mesh: der Fern-Ring) das Gesetz. Der gezeichnete Boden ist eine Funktion
    // des Auges: im Übergangs-Band jeder Stufe morpht der Stoff Lage → Ziel mit dem Stufen-Gewicht (`_bodenStufeMisch`). Darum
    // trägt der Fuß beide Enden (`lage`; `ziel` lazy, sobald das Gewicht greift) und die Stufe seines Chunks, `y` = Lage + (Ziel −
    // Lage) · Gewicht wie im Stoff. Bis H5 las der Fuß die Höhe des 8-m-Feld-Bakes (bilinear): am 25°-Hang standen Bäume und
    // Unterholz der Streu p95 0,62 m neben dem Mesh, im Gang ohne Nachsetzen im Band 11 cm (gate:koerper-stand K8).
    _streuFuss(x, z) {
        const span = this._voxelChunkConfig(0).span;
        const e =
            this.state.voxelChunks && this.state.voxelChunks.get(Math.floor(x / span) + "," + Math.floor(z / span));
        const lage = this._bodenSichtAt(x, z, null, 0);
        const f = Number.isFinite(lage)
            ? { x, z, lage, ziel: undefined, lod: e ? e.lod || 0 : 0, y: lage }
            : { x, z, lage: this._voxelSurfaceY(x, z) || 0, ziel: undefined, lod: 3, y: 0 };
        f.y = this._streuFussJetzt(f);
        return f;
    }
    _streuFussJetzt(f) {
        const w = f.lod < 3 ? this._stufeGewichtAuge(f.lod, f.x, f.z) : 0;
        if (!(w > 0)) return f.lage;
        if (f.ziel === undefined) {
            const z1 = this._bodenSichtAt(f.x, f.z, null, 1);
            f.ziel = Number.isFinite(z1) ? z1 : f.lage;
        }
        // DIE STUFEN DES FUSSES (w28-funktion-welt): das Gewicht in Stufen von höchstens STREU_FUSS_STUFE_M Höhe — der Fuß ist
        // eine Funktion des Auges JETZT, und er rückt nur, wenn seine Stufe wechselt. Bis hier blieb er stehen, solange er
        // weniger als 3 mm rückte (ein Totband), und hing an der Folge der Augen davor: zwei Läufe zum selben Auge trugen
        // dieselben Sträucher 2,5 mm verschieden hoch
        const d = f.ziel - f.lage;
        const n = Math.ceil(Math.abs(d) / AnazhRealm.STREU_FUSS_STUFE_M);
        return n ? f.lage + (d * Math.round(w * n)) / n : f.lage;
    }
    // DER FUSS RÜCKT NACH: jede Instanz der Zellen, die `gilt`, setzt ihren Fuß neu — `karte` (die Karte ihres Chunks steht neu:
    // Lage, Stufe, Ziel frisch) oder am Auge (dieselben Enden, das Gewicht neu) — um den Versatz in jeder Scheibe, je berührter
    // Gruppe EIN Upload und EIN Bündel-Neubau. → die Zahl der berührten Gruppen.
    _streuFussRuecken(regionen, gilt, karte) {
        const M = this._archTmpStreuFussM || (this._archTmpStreuFussM = new THREE.Matrix4());
        let gruppen = null;
        for (const reg of regionen)
            for (const c of (reg && reg.cells) || []) {
                if (!c.fuss || !c.slots || !c.slots.length || !gilt(c)) continue;
                const alt = c.fuss.y;
                if (karte) c.fuss = this._streuFuss(c.x, c.z);
                else c.fuss.y = this._streuFussJetzt(c.fuss);
                const d = c.fuss.y - alt;
                if (!(d !== 0)) continue; // dieselbe Stufe (`_streuFussJetzt`): kein Upload
                for (const ref of c.slots) {
                    const g = this.state.archInstanceGroups.get(ref.key);
                    if (!g || !(ref.slot >= 0)) continue;
                    g.mesh.getMatrixAt(ref.slot, M);
                    M.elements[13] += d;
                    g.mesh.setMatrixAt(ref.slot, M);
                    (gruppen || (gruppen = new Set())).add(g);
                }
            }
        for (const g of gruppen || []) {
            g.mesh.instanceMatrix.needsUpdate = true;
            g.mesh.boundingSphere = null;
            if (!g.mesh.__arena) this._archMeshBundleTouch(g.mesh);
        }
        return gruppen ? gruppen.size : 0;
    }
    // DIE KARTE EINES CHUNKS STEHT NEU (Bau, Stufen-Wechsel, Naht): jede Streu-Instanz über ihm (und im Saum, den seine Karte
    // den oberen Nachbarn leiht) rückt nach. Leser: `_finalizeVoxelChunkBuild`, die Naht-Karte `_applyCrossLodGeomorph`.
    _streuFussNeu(cx, cz) {
        const R = this.state.scatterRegions;
        if (!R || !R.size) return 0;
        const C = this._voxelChunkConfig(0);
        const [x0, z0, x1, z1] = [
            cx * C.span,
            cz * C.span,
            (cx + 1) * C.span + 2 * C.step,
            (cz + 1) * C.span + 2 * C.step,
        ];
        const regionen = [];
        const [ra, rb] = [this._streuRegionAn(x0, z0), this._streuRegionAn(x1, z1)];
        for (let rx = ra[0]; rx <= rb[0]; rx++)
            for (let rz = ra[1]; rz <= rb[1]; rz++) regionen.push(R.get(rx + "," + rz));
        return this._streuFussRuecken(regionen, (c) => c.x >= x0 && c.x < x1 && c.z >= z0 && c.z < z1, true);
    }
    // DAS AUGE DER STUFEN RÜCKT (`_stufeAugeTakt`, ≥ 0,1 m): jede Instanz im Übergangs-Band ihrer Stufe (am alten oder neuen
    // Auge) rückt mit dem Gewicht nach, wie der Stoff unter ihr; innen (0) und jenseits der Grenze (1) ruht das Gewicht.
    _streuFussAuge() {
        const a = this.state.stufeAuge;
        const R = this.state.scatterRegions;
        if (!a || !R || !R.size) return 0;
        const v = this._streuAugeVor || (this._streuAugeVor = { x: NaN, z: NaN, h: 0, bis: NaN });
        // der Abstand der Stufen rückt mit dem Auge in XZ und mit seiner Höhe (`_stufeAbstand`, 1-Lipschitz in beiden); wandert
        // die Grenze am Schirm, rückt jede Zelle
        const h = a.h > 0 ? a.h : 0;
        const m =
            this._bodenStufeBis(0) !== v.bis
                ? Infinity
                : Math.max(Math.abs(a.x - v.x), Math.abs(a.z - v.z)) + Math.abs(h - v.h);
        if (m < 0.1) return 0;
        const rand = Number.isFinite(m) ? m : Infinity;
        [v.x, v.z, v.h, v.bis] = [a.x, a.z, h, this._bodenStufeBis(0)];
        const S = AnazhRealm.BODEN_STUFEN.stufen;
        return this._streuFussRuecken(
            R.values(),
            (c) => {
                const st = S[c.fuss.lod];
                const bis = this._bodenStufeBis(c.fuss.lod);
                const d = this._stufeAbstand(Math.max(Math.abs(c.x - a.x), Math.abs(c.z - a.z)));
                return c.fuss.lod < 3 && d > bis - st.band - rand && d < bis + rand;
            },
            false
        );
    }

    // Die EINE Zellen-Materialisierung (gate:scatter-slice ist die Byte-Wand): baut für eine Streu-Zelle die
    // Instanz-Slots (Foundry-Flat oder Grammatik, inkl. Band-Partner + Tint) auf der gewünschten Stufe
    // → Zellen-Datensatz oder null (deferriert/ungemappt). Leser: Region-Bau + _tickScatterLod.
    // ctxNoDefer: der LOD-Tick markiert die Region NICHT als deferriert (alte Stufe bleibt, Retry).
    // `fuss`: der Fuß, den die Zelle schon trägt (der LOD-Tick: er rückt mit jeder Karte ihres Chunks nach, `_streuFussNeu`) —
    // bis w4-b-streu fragte jeder Stufen-Zug den gezeichneten Boden neu (headless kalt bis zum Bild 0,75 s `_streuFuss`).
    _scatterMaterializeCell(
        region,
        layer,
        layerSalt,
        cellX,
        cellZ,
        cellM,
        tf,
        dist,
        species,
        variantIndex,
        visH,
        lod,
        regX,
        regZ,
        ctxNoDefer,
        fuss = this._streuFuss(tf.x, tf.z)
    ) {
        let bpName = null,
            foundryFlat = null;
        // EINE Quelle je Streu-Art: kennt die lebende Foundry die Art (Baum, Fels, Kiesel, Blume, Strauch),
        // kommt das ECHTE Studio-Asset — oder solange es lädt, bei Bäumen das Studio-Billboard (LOD2).
        // Ist beides nicht bereit: DEFERRIEREN, NIE Grammatik als Lückenbüßer. Nur eine wirklich
        // ungemappte Art fällt auf Grammatik (dort die einzige Quelle); Foundry aus → alles Grammatik.
        const foundryPreset = this._foundryEnabled() ? this._foundryPresetFor(species) : null;
        // Der EINE Streu-Same der Zelle (`_scatterFoundrySeed`): Primär-Stufe, Gesetz-Bahn, Band-Partner und die
        // Promotion lesen ihn — dieselbe Gestalt auf jeder Bahn.
        const fseed = foundryPreset ? this._scatterFoundrySeed(cellX, cellZ, variantIndex, species, tf) : 0;
        const gestalt = foundryPreset && fseed !== null ? this._foundryVariantFor(fseed, foundryPreset) : null;
        if (foundryPreset && gestalt == null) {
            if (!ctxNoDefer) this._streuZelleWartet(region); // Buch kalt → deferrieren wie ein ladendes Asset
            return null;
        }
        if (foundryPreset) {
            const preset = foundryPreset;
            // DIE FERNFORM VOR JEDEM MESH-ZUG (Studio-Vertrag B2c `lod.budget[kind].fernform`, `_foundryFernForm`): mit
            // Fern-Wunsch IST die Art, was ihr Budget sagt — "karte" geht den Mesh-Pfad unten (die Karten-Stufe),
            // "gesetz" ist ihr PLATZ im Gesetz-Block ihrer Kachel (die Passung der Studio-Gestalt, kein Feld-Listen-
            // Slot je Instanz), "boden" ist keine Geometrie (die Boden-Funktion trägt). Steht der Satz nicht (Fit-
            // Takt, Gesetz-Bahn ohne echten Renderer, erschöpfte Kapsel-Liste — die meldet sich laut), WARTET die
            // Zelle ohne Geometrie und der LOD-Tick wiederholt — nie das geklemmte L0 über die Instanz-Bahn (bis
            // V18.526 der stille Rückfall: headless an der Mess-Wiese 1564 Blume/Geröll-L0-Instanzen jenseits 29,4 m).
            // Die Fernform gilt erst jenseits der EINEN Nah-Grenze (`_streuFernBahn`, ANALOG_NAH_M): diesseits ist auch
            // der Fern-Wunsch das Studio-Mesh der Art, nie ein Kapsel-Satz und nie ein Loch.
            const fern = this._streuFernBahn(preset, lod, dist);
            if (fern) {
                // Die Streu trägt "gesetz" und "boden"; eine gestreute Art mit anderer Fernform ("huelle" gehört dem gesetzten
                // Bau, `_archFoundryZiegel`) hat hier keinen Leser — laut, nie still als Boden.
                if (fern !== "gesetz" && fern !== "boden")
                    return AnazhRealm._kernPflichtBruch(
                        "phyto:lod.budget fernform " + fern + " in der Streu (" + preset + ")"
                    );
                const feld =
                    fern === "gesetz" && this._weltMarchGezeichnet()
                        ? this._streuGesetzSpawn(preset, fseed, tf.x, fuss.y, tf.z, tf.yaw || 0, tf.scale || 1)
                        : null;
                return {
                    cellX,
                    cellZ,
                    cellM,
                    layer: layer.name,
                    promotable: layer.promotable === true,
                    species,
                    variantIndex,
                    lod: 2,
                    form: fern,
                    wartet: fern === "gesetz" && !feld,
                    bpName: (fern === "gesetz" ? "agesetz:" : "boden:") + preset + ":" + gestalt,
                    slots: [],
                    feld,
                    x: tf.x,
                    z: tf.z,
                    scale: tf.scale, // die Größe der Zelle: ihre Krone (`_naturKrone`, die Natur-Wand räumt die Lichtung)
                    gestalt,
                    yaw: tf.yaw,
                    fuss, // der Fuß, auf dem ihr Platz im Gesetz steht
                };
            }
            let ff = this._foundryFlattenFor({ seed: fseed, wo: tf }, preset, lod);
            if (
                !(ff && ff.instanceable && Array.isArray(ff.leaves) && ff.leaves.length) &&
                this._foundryPresetIsTree(preset)
            ) {
                // Nur Bäume haben ein gebackenes Fern-Billboard (LOD2). Der LOD-Tick (ctxNoDefer) nimmt den
                // Billboard-Fallback für einen NAH-Wunsch (lod<2) nicht an — sonst friert die Zelle als
                // Nah-Billboard ein, das der vLodD-Dither nah ausmaskiert (Loch statt Baum).
                if (ctxNoDefer && lod < 2) return null;
                const imp = this._foundryFlattenFor({ seed: fseed, wo: tf }, preset, 2);
                if (imp && imp.instanceable && Array.isArray(imp.leaves) && imp.leaves.length) ff = imp;
            }
            if (ff && ff.instanceable && Array.isArray(ff.leaves) && ff.leaves.length) {
                foundryFlat = ff;
                bpName = "fscatter:" + preset + ":" + gestalt + (ff.auge ? "@" + ff.auge : "") + ":" + ff.lod; // je d eine Gruppe
            } else {
                // Studio-Asset noch nicht da → DEFERRIEREN (KEIN Grammatik-Nachbau). Die Region merkt
                // sich das → `_tickScatterFoundryRefill` streamt sie neu, sobald das Studio liefert.
                if (!ctxNoDefer) this._streuZelleWartet(region);
                return null;
            }
        }
        if (!bpName) {
            // Nur eine UNGEMAPPTE Art erreicht das (ihre Grammatik ist die einzige Quelle). Sicherheits-Wand:
            // bei lebender Foundry rendert KEIN Baum Grammatik (gate:no-second-treebuilder).
            if (layer.kind === "tree" && this._foundryEnabled()) return null;
            const keys = this._buildVariantLODs(species, variantIndex);
            if (!keys) return null;
            bpName = keys[lod] || keys[0];
        }
        // Instanz-Tint NEUTRAL-NAH: ±8 % Luminanz + ein Hauch warm/kühl, nie ein Farbwurf — die Felder
        // h/s/v werden als r/g/b konsumiert (_scatterInstanceAdd) und multiplizieren die Studio-Blattfarbe.
        // Vielfalt kommt aus den gewachsenen Varianten.
        const _tl = 0.92 + this._pcgFloat(cellX ^ layerSalt, cellZ, 5) * 0.16; // Luminanz 0.92..1.08
        const _tw = (this._pcgFloat(cellX ^ layerSalt, cellZ, 6) - 0.5) * 0.06; // warm/kühl ±3 %
        const tint = {
            h: Math.min(1.08, _tl + _tw),
            s: _tl,
            v: Math.min(1.08, Math.max(0, _tl - _tw)),
        };
        // Der Foundry-Baum an einer Stufen-Kante wohnt in BEIDEN Stufen — dieselbe Partner-Quelle wie die
        // Architektur (_lodBandPartnerFor); Partner-Slots reisen in cell.slots (Region-Dispose räumt beide). Steht der
        // Partner nicht (er lädt, die Karte bäckt) oder ist keiner verlangt, HÄLT die Primär-Stufe voll (K36, F1: die Maske
        // misst vom Auge nach dem Rig, die Zelle wählte vom Auge davor) — der Halt reist im ersten Slot-Stempel
        // (`_lodSlotStamp`), nie in einem zweiten; die Zelle merkt Wunsch und Halt, der LOD-Tick pflegt das Band
        // (`_streuBandWechsel`).
        let bandDient = null,
            bandWunsch = null,
            bandHalt = false,
            partner = null;
        if (
            foundryFlat &&
            this.state.foundryCrossfade === true &&
            foundryPreset &&
            this._foundryPresetIsTree(foundryPreset)
        ) {
            const _curLod = Number.isFinite(foundryFlat.lod) ? foundryFlat.lod : lod;
            bandDient = _curLod;
            bandHalt = true;
            const _partner = this._lodBandPartnerFor(dist, visH, _curLod, tf.scale);
            if (_partner != null && _partner !== _curLod) {
                bandWunsch = _partner;
                const pf0 = this._foundryFlattenFor({ seed: fseed, wo: tf }, foundryPreset, _partner);
                const pf = pf0 && pf0.instanceable ? this._bandOhneZwilling(pf0, foundryFlat) : pf0;
                bandHalt = !(pf && pf.instanceable) ? (pf0 === null ? "wartet" : true) : false;
                if (pf && pf.instanceable && Array.isArray(pf.leaves) && pf.leaves.length && pf.lod !== _curLod)
                    partner = pf;
            }
        }
        const slots = this._scatterInstanceAdd(
            bpName,
            tf.x,
            fuss.y,
            tf.z,
            tf.yaw,
            tf.scale,
            tint,
            // V18.300 — der REGION-Key (regX,regZ) macht die Streu-Gruppe lokal +
            // frustum-cullbar. V18.303 — das Per-Region-Keying half beim Drehen, aber
            // es sprengte die Draw-Calls (426→1693, allein ~1000 winzige LOD2-Fern-
            // Gruppen mit ~2 Instanzen, GEMESSEN) → LOD1/2 wurden GLOBAL.
            // V18.390 (Eins W2 — der Wald-Kollaps, diff-A1 §5D): die VORLAGEN-WEISHEIT
            // „Bäume GLOBAL instanziert, NUR der Boden gekachelt" — die tree-Schicht
            // geht auf ALLEN LODs global (wenige große Gruppen statt N Regionen ×
            // Varianten × Leaves; tragbar, weil A+C die Gruppen-Zahl gesenkt haben).
            // Boden-Schichten (under/rock) BLEIBEN region-gekachelt — sie
            // tragen die V18.300-Cull-Rate (diag-turn-cull bleibt die Wand).
            // DAS FELD URTEILT (das-feld-zeichnet §2 Stufe 1) — der Dither-Wal fällt.
            // MESSGRUND (V18.481-Trace): 7 anonyme Fern-Batches, 1188 Tris/Instanz,
            // frustumCulled=false — der Shader-Dither cullt nur FRAGMENTE, die
            // Vertex-Arbeit blieb für JEDE residente Instanz voll. Darum reicht
            // jetzt JEDE Stufe der Nicht-Baum-Layer den Region-Key: die Fern-Stufe
            // kollabiert am Keying-Chokepoint auf die SUPER-REGION (_archFernRegionKey
            // matcht fscatter:*:2/_lod2 → `@s:` — keine V18.303-DC-Explosion),
            // L0/L1 bleiben region-privat (`@regX,regZ`); regional=true gibt
            // frustumCulled/Bundle-Cull, _disposeScatterRegion + Empty-Reap halten
            // die Counts. Bäume bleiben GLOBAL (V18.390-Weisheit — ihr Fern-Wal
            // ist per _tickScatterLod aufs Billboard geheilt).
            this.state.useRegionFoliageCull !== false && layer.kind !== "tree" ? regX + "," + regZ : null,
            foundryFlat, // V18.393 — Foundry-Flat (oder null → Grammatik-Fallback)
            !!bandHalt
        );
        if (!slots) return null;
        // der Partner hängt hinter den Primär-Slots (sein Flat trägt Blätter: das Setzen liefert sie)
        if (partner)
            for (const ps of this._scatterInstanceAdd(
                "fscatter:" +
                    foundryPreset +
                    ":" +
                    gestalt +
                    (partner.auge ? "@" + partner.auge : "") +
                    ":" +
                    partner.lod,
                tf.x,
                fuss.y,
                tf.z,
                tf.yaw,
                tf.scale,
                tint,
                null, // Bäume sind GLOBAL instanziert (V18.390-Weisheit)
                partner
            ))
                slots.push(ps);
        return {
            dient: bandDient, // die gelieferte Stufe des Bands (K36)
            bandWunsch,
            halt: bandHalt,
            cellX,
            cellZ,
            cellM,
            layer: layer.name,
            promotable: layer.promotable === true,
            species,
            variantIndex,
            // Der WUNSCH (die Distanz-Stufe) ist der Hysterese-Zustand — eine Stufen-Klammer (Fels [0], Strauch
            // [1,2]) friert die Zelle sonst auf ihrer gelieferten Stufe ein, und der Fern-Wunsch käme nie an. Einzig
            // das Boot-Billboard (Karte für einen Nah-Wunsch, solange die Gestalt lädt) trägt lod=2: der LOD-Tick heilt
            // die Zelle, sobald die echte Stufe gecacht ist.
            lod: foundryFlat && foundryFlat.lod === 2 && lod < 2 ? 2 : lod,
            form: foundryFlat && foundryFlat.lod === 2 ? "karte" : "mesh",
            bpName,
            slots,
            x: tf.x,
            z: tf.z,
            scale: tf.scale, // die Größe der Zelle: ihre Krone (`_naturKrone`, die Natur-Wand räumt die Lichtung)
            // ihre Gestalt und Drehung (D10: der Spiegel liest ihre Krone im Kronen-Buch, nie eine zweite Rechnung)
            gestalt,
            yaw: tf.yaw,
            fuss,
        };
    }

    // Trägt eine Mesh-Zelle auf der neuen Wunsch-Stufe DIESELBE Gestalt? Foundry: die EINE Stufen-Klammer des Flattens
    // (`_foundryServierStufe`) bildet beide Wünsche auf dieselbe gelieferte Stufe ab — auch den Fern-Wunsch 2 diesseits
    // der Nah-Grenze (Fels [0] bleibt sein L0, die Blume [0, 2] trägt ihre L2); jenseits entscheidet die Fernform (`_streuFernBahn`). Die Karte
    // (Baum/Strauch-Stufe 2) ist nie dieselbe Gestalt wie ein Körper. Grammatik: derselbe Bauplan-Schlüssel.
    // Fernform-Datensätze (slots []) nie.
    _scatterGleicheGestalt(cell, newLod, dist) {
        if (!cell.slots.length) return false;
        const fp = this._foundryEnabled() ? this._foundryPresetFor(cell.species) : null;
        if (fp) {
            if (this._streuFernBahn(fp, newLod, dist)) return false;
            const neu = this._foundryServierStufe(fp, newLod);
            return neu < 2 && neu === this._foundryServierStufe(fp, cell.lod);
        }
        const keys = this._buildVariantLODs(cell.species, cell.variantIndex);
        return !!keys && (keys[newLod] || keys[0]) === cell.bpName;
    }

    // Antwortet der Ort der Zelle jetzt eine andere Gestalt, als sie trägt (K20: der EINE Streu-Same, `_scatterFoundrySeed`)?
    // Nur ein Foundry-Baum, dessen Ort wählt (`_ortWaehlt`: Bestand oder Solitär), kann wechseln; wartet die Antwort (der Plan
    // des Walds fehlt, null), hält die Zelle ihre Gestalt. Leser: das Epochen-Urteil der ruhigen Zelle (`_tickScatterLod`).
    _streuGestaltWechsel(cell, tf) {
        if (!Number.isInteger(cell.gestalt) || !this._foundryEnabled()) return false;
        const preset = this._foundryPresetFor(cell.species);
        if (!preset || !AnazhRealm._ortWaehlt(preset)) return false;
        const same = this._scatterFoundrySeed(cell.cellX, cell.cellZ, cell.variantIndex, cell.species, tf);
        const g = same === null ? null : this._foundryVariantFor(same, preset);
        return Number.isInteger(g) && g !== cell.gestalt;
    }

    // Scatter-LOD-Tick: Stufe + Band-Partner wurden beim Region-Bau zur BAU-Zeit-Distanz gewählt, der
    // Dither maskiert aber nach LIVE-Distanz (ferne Bäume verschwänden). Ein gedeckeltes Rolling-Slice
    // (bounded Scan + wenige Reallokationen/Frame) rechnet mit DENSELBEN Quellen neu:
    // _chooseLODForDistance (cell.lod als Hysterese-Zustand) + _scatterMaterializeCell. Lädt das Ziel
    // noch, bleibt die alte Stufe (ctxNoDefer hält die Region aus dem Refill heraus).
    _tickScatterLod(playerPos, maxRealloc = 4, maxScan = 160) {
        const map = this.state.scatterRegions;
        if (!map || !playerPos) return 0; // eine leere Karte geht durch die Wache (Runde 0), nie an ihr vorbei
        // in der Ankunft (vor dem Weltbild: aus der Ferne, dann am Abstand) folgt der Fernwald im selben Schritt wie die Bauten
        if (!this.state._weltbildDa) {
            maxRealloc = Math.max(maxRealloc, AnazhRealm.ANKUNFT_TAKT.streu);
            maxScan = Math.max(maxScan, AnazhRealm.ANKUNFT_TAKT.streuScan);
        }
        const SC = AnazhRealm.SCATTER;
        if (!this._scatterLayerByName) {
            this._scatterLayerByName = new Map();
            for (const l of SC.layers) this._scatterLayerByName.set(l.name, l);
        }
        // Schlüssel-Spiegel nur bei GRÖSSEN-Wechsel der Region-Map neu münzen (sonst ~1 MB/s Müll): Regionen
        // werden nie in-place ersetzt. Netto-Null-Loch (Remove+Add, size gleich) deckelt der 128er-Takt auf
        // ~2 s; tote Schlüssel hoppt der Cursor schadlos.
        this._scatterLodKeyTick = (this._scatterLodKeyTick || 0) + 1;
        let keys = this._scatterLodKeys;
        if (!keys || this._scatterLodKeysN !== map.size || (this._scatterLodKeyTick & 127) === 0) {
            keys = this._scatterLodKeys = Array.from(map.keys());
            this._scatterLodKeysN = map.size;
        }
        if (!this._scatterLodCursor) this._scatterLodCursor = { k: 0, c: 0 };
        // DIE STAND-WACHE: ging die Stufen-Wahl eine volle Runde über alle Zellen ohne Zug und ohne Wartende, und regt sich
        // nichts (Ort, Streu-Menge, Ankunft, Regler), wählt sie dieselben Stufen — kein Gang.
        let zellen = 0;
        for (const reg of map.values()) if (reg && Array.isArray(reg.cells)) zellen += reg.cells.length;
        if (this._standRuht("streuLod", zellen, { pos: playerPos, rand: AnazhRealm.STAND_RAND_M })) return 0;
        let regung = 0;
        let offen = 0;
        let partner = 0;
        // DIE ZELLE SCHLÄFT AUF IHRER ZUSAGE (w4-b-streu, `_schlafen`): lädt ihre Höhe, ihre Wunsch-Stufe oder ihr Band-Partner,
        // nennt die Frage die Zusage (`_zusagenVon`) — die Zelle schläft auf ihr, bis sie kam (sie weckt die Wahl) oder ihr Wunsch
        // sich verschob (`_bereitStand(auge, true)`), und hält die Wahl nicht wach. Bis w4-b-streu materialisierte die Wahl jede
        // wartende Zelle in jeder Runde neu (headless kalt bis zum Bild 2,6–3,1 s, davon das Materialisieren 2,1 s).
        const wunsch = this._bereitStand(playerPos, true);
        const wecke = () => this._standWecken("streuLod");
        const Z = this._streuLodZusagen || (this._streuLodZusagen = new Map());
        // DIE EPOCHE DER GEMERKTEN WAHL: was eine ruhige Zelle außer ihrem Abstand liest — der Stand des Wunschs (Buch,
        // Wahrnehmung, Regler, Ankunft), der Ort-Same, der Wald-Plan, die Grenzen der Bäume und des Felds (je Schirm), die
        // Referenz der Wahrnehmung, das Band und die Streckung der Ankunft; eine neue Epoche lässt jede Zelle neu urteilen
        this._stufenSchirm();
        const rv = [
            this._standStempelWunsch(),
            this._ortSameGen | 0,
            this._forestDartStand(this._forestSeedInt()),
            this._baumGrenzen,
            this._feldGrenzen(false),
            this.state.lodRef,
            this.state.foundryCrossfade === true,
            this._ankunftsFerne(),
            this._foundryEnabled(),
        ];
        let ruh = this._streuRuh;
        if (!ruh || rv.some((x, i) => x !== ruh.v[i])) ruh = this._streuRuh = { v: rv };
        // DIE EPOCHE DES ORTS (der Grundriss und der Wald am Ort: `_ortSameGen`, `_forestDartStand`): unter ihr antwortet jeder Ort
        // dasselbe — eine Zelle fragt ihn je Epoche einmal (`_streuGestaltWechsel`), nie je Gang
        let ortE = this._streuOrtE;
        if (!ortE || ortE.v[0] !== rv[1] || ortE.v[1] !== rv[2]) ortE = this._streuOrtE = { v: [rv[1], rv[2]] };
        const cur = this._scatterLodCursor;
        let scanned = 0;
        let realloc = 0;
        let hops = 0;
        // DIE EINE FRIST DER BAU-ARBEIT (`_bauFrist`, w19-gang-hitch): nach dem ersten Zug zieht die Wahl nur, solange sie offen ist —
        // bis hier zogen vier Zellen am Stück (headless GT-Fahrt Genesis: `_tickScatterLod` 44,5 ms in EINEM Takt)
        const frist = this._bauFrist("streuLod");
        while (
            scanned < maxScan &&
            realloc < maxRealloc &&
            hops <= keys.length &&
            (realloc === 0 || performance.now() < frist)
        ) {
            if (cur.k >= keys.length) cur.k = 0;
            const key = keys[cur.k];
            const region = map.get(key);
            const cells = region && Array.isArray(region.cells) ? region.cells : null;
            if (!cells || cur.c >= cells.length) {
                cur.k++;
                cur.c = 0;
                hops++;
                continue;
            }
            const cell = cells[cur.c++];
            scanned++;
            if (!cell || !cell.slots || !cell.bpName) continue; // promoted/freigegeben
            // DIE GEMERKTE WAHL DER ZELLE (w20-leib-takt, Gebot 7 — die Arbeit je Gang-Takt hängt an der Änderung): urteilte die
            // Zelle ruhig, und wanderte ihr Abstand seither weniger als ihr Spielraum (`_streuZelleMerke`: der Abstand zur nächsten
            // Grenze, die ihre Wahl liest) unter derselben Epoche, urteilte sie wieder ruhig — kein Gang über Höhe, Stufe und Band.
            // Bis hier urteilte jeder Gang-Takt 160 Zellen des Bestands voll (die Stand-Wache wacht ab 0,25 m Weg): headless an der
            // Mess-Wiese 1,53 ms je Takt im Gehen (0,01 im Stand), p95 6,4 ms, max 12,1 ms.
            const m = cell._ruh;
            if (
                m !== undefined &&
                m.e === ruh &&
                m.lod === cell.lod &&
                m.dient === cell.dient &&
                m.slots === cell.slots &&
                m.bp === cell.bpName &&
                m.form === cell.form &&
                m.bw === cell.bandWunsch &&
                cell.halt !== "wartet" &&
                cell.wartet !== true
            ) {
                const rx = cell.x - playerPos.x;
                const rz = cell.z - playerPos.z;
                if (Math.abs(this._stufeAbstand(Math.sqrt(rx * rx + rz * rz)) - m.d) < m.spiel) continue;
            }
            if (this._schlaeft(cell, wunsch)) continue;
            const layer = this._scatterLayerByName.get(cell.layer);
            if (!layer) continue;
            // Zellen mit region-privaten Slots (@regX,regZ) dürfen zurück in die Fern-Stufe wandern (der
            // Ursprungs-Bounding-Sphere-Hazard ist an der Wurzel weg: die Gruppe ist dicht, die Kugel umspannt nur
            // Lebende, _archGroupFree) — sonst frieren Millionen L1-Tris ein. Promotions (→ näher) bleiben dem
            // Region-Lifecycle. Super-Region-Slots (`@s:`, _archFernRegionKey) wandern beidseitig.
            let hatRegional = false;
            for (const s of cell.slots) {
                if (s && typeof s.key === "string") {
                    const at = s.key.indexOf("@");
                    if (at >= 0 && !s.key.startsWith("@s:", at)) {
                        hatRegional = true;
                        break;
                    }
                }
            }
            const dx = cell.x - playerPos.x;
            const dz = cell.z - playerPos.z;
            const distXZ = Math.sqrt(dx * dx + dz * dz);
            if (distXZ > SC.outerM + 96) continue; // jenseits räumt der Region-Ring selbst
            // die Stufe, ihr Band und ihr Spielraum messen in 3D (`_stufeAbstand`, wuchs5): dasselbe Maß wie die Maske am Auge
            const dist = this._stufeAbstand(distXZ);
            const tf = this._scatterCellTransform(cell.cellX, cell.cellZ, cell.cellM, layer.scaleBase, layer.scaleVar);
            const visH = this._zusagenVon(
                tf,
                () => this._scatterSichtHoehe(layer, cell.species, cell.cellX, cell.cellZ, cell.variantIndex, tf),
                Z
            );
            if (visH === null) {
                if (!this._schlafen(cell, Z, wunsch, wecke)) offen++;
                continue; // die Höhen-Stufe lädt: die Zelle hält ihre Stufe
            }
            const newLod = this._chooseLODForDistance(dist, cell.lod, visH);
            // DIE NAH-GRENZE wechselt die Bahn auch ohne Stufen-Wechsel — dieselbe Grenze wie der Zellen-Chokepoint
            // (`_streuFernBahn`, ANALOG_NAH_M): eine Fernform-Zelle (Gesetz-Platz oder Boden), die näher kommt, tauscht
            // auf ihr Studio-Mesh; eine Mesh-Zelle, die sich entfernt, zieht erst jenseits des Felds der Tiere in ihre Fernform
            // (die Hysterese des Stufen-Gesetzes, `_feldTraegt` — dieselbe Grenze wie jedes Tier). Sonst blieb der Kapsel-Satz einer Fern-Zelle stehen, wenn der Spieler auf sie zuging.
            const istFern = cell.form === "gesetz" || cell.form === "boden";
            const fernArt =
                layer.kind !== "tree" && newLod >= 2 && newLod === cell.lod && this._foundryEnabled()
                    ? this._foundryPresetFor(cell.species)
                    : null;
            const bahnWechsel = !!fernArt && istFern !== !!this._streuFernBahn(fernArt, newLod, dist, !istFern);
            // Eine WARTENDE Gesetz-Zelle (ihr Satz stand beim Bau nicht: Fit-Takt, Kapsel-Liste) wiederholt den Spawn,
            // solange ihr Fern-Wunsch jenseits der Grenze gilt — slot-frei, nur wo ein echter Renderer den Welt-March zeichnet.
            const warten = !bahnWechsel && cell.wartet === true && newLod === cell.lod && this._weltMarchGezeichnet();
            // DIE GESTALT FOLGT DEM ORT (K20, streu-gestalt-am-ort): die Zelle trägt die Gestalt, die ihr Ort beim Materialisieren
            // antwortete; eine neue Epoche (ein Grundriss, der Wald am Ort: `_ortSameGen`) fragt ihn neu — antwortet er anders,
            // materialisiert sie neu. Bis hier urteilte die ruhige Zelle nur Abstand und Band: am Dorfrand trug dieselbe Eiche je
            // nach Tempo des Rechners Bestand (Gestalt 1, ihr Nachbar stand noch im künftigen Grundriss) oder Solitär (3).
            // (Derselbe Same wie die Sichthöhe oben: wartete er, wartete schon sie.) Je Epoche des Orts einmal: wer ihr schon
            // folgt (`_ortE`), fragt nicht neu — am Dorf bis hier 57 000 Fragen je Ankunft, `_tickScatterLod` +0,05 ms je Ruf.
            const gestaltWechsel = cell._ortE !== ortE && this._streuGestaltWechsel(cell, tf);
            if (!gestaltWechsel) cell._ortE = ortE;
            // DAS BAND DER STREU (K36): wandert die Zelle durchs Band, folgt ihr Partner dem Auge wie bei der Architektur;
            // hält sie, weil ihr Partner lud, tauscht sie, sobald er steht — die Zelle materialisiert neu (Partner + Halt).
            const bandWechsel = this._zusagenVon(
                tf,
                () => !warten && !bahnWechsel && newLod === cell.lod && this._streuBandWechsel(cell, dist, visH, tf),
                Z
            );
            const ruhig = newLod === cell.lod && !warten && !bahnWechsel && !bandWechsel && !gestaltWechsel;
            // der Partner lädt: die Zelle schläft auf ihm — ohne Zusage bleibt die Wahl wach
            if (!bandWechsel && cell.halt === "wartet" && !(ruhig && this._schlafen(cell, Z, wunsch, wecke)))
                offen += partner = 1;
            if (ruhig) {
                // die ruhige Zelle merkt ihre Wahl (wer wartet, lädt oder eine Zusage nannte, fragt im nächsten Gang neu)
                if (cell.halt !== "wartet" && cell.wartet !== true && Z.size === 0)
                    this._streuZelleMerke(cell, layer, dist, visH, tf, ruh);
                continue;
            }
            // DIESELBE GESTALT auf der neuen Stufe (die EINE Stufen-Klammer: Fels [0], Blume [0,2], Strauch [1,2]; Grammatik
            // ohne eigene Stufe; diesseits der Nah-Grenze auch der Fern-Wunsch) → nur den Wunsch quittieren: kein
            // Materialisieren, kein Duplikat-Slot.
            if (
                !warten &&
                !bahnWechsel &&
                !bandWechsel &&
                !gestaltWechsel &&
                this._scatterGleicheGestalt(cell, newLod, dist)
            ) {
                cell.lod = newLod;
                regung++;
                continue;
            }
            // Private Boden-Zellen wandern NUR in die Fern-Stufe zurück (newLod 2), erst mit Fade-Marge (auch
            // `fade` m näher wäre es noch L2 — kein Flackern am Dither-Band). Die leere private Hülle reapt
            // _scatterFreeSlots (jede leere Gruppe fällt durch den Leer-Chokepoint). Der Wechsel der Gestalt bleibt auf der Stufe.
            if (hatRegional && !gestaltWechsel) {
                const fadeM = AnazhRealm.LOD_DISTANCES.fade;
                if (newLod !== 2 || this._chooseLODForDistance(Math.max(0, dist - fadeM), cell.lod, visH) !== 2)
                    continue;
            }
            let layerSalt = 0;
            for (let i = 0; i < layer.name.length; i++) layerSalt = (layerSalt * 131 + layer.name.charCodeAt(i)) >>> 0;
            const comma = key.indexOf(",");
            const regX = parseInt(key.slice(0, comma), 10);
            const regZ = parseInt(key.slice(comma + 1), 10);
            // ZUERST materialisieren (deferred-sicher): kommt null (Asset lädt),
            // bleibt die alte Stufe unangetastet stehen.
            const rec = this._zusagenVon(
                tf,
                () =>
                    this._scatterMaterializeCell(
                        region,
                        layer,
                        layerSalt,
                        cell.cellX,
                        cell.cellZ,
                        cell.cellM,
                        tf,
                        dist,
                        cell.species,
                        cell.variantIndex,
                        visH,
                        newLod,
                        regX,
                        regZ,
                        true,
                        cell.fuss || undefined
                    ),
                Z
            );
            if (!rec || (warten && rec.wartet)) {
                // das Asset lädt — oder der Satz steht weiter nicht: die Zelle wartet, kein Zug
                if (!this._schlafen(cell, Z, wunsch, wecke)) offen++;
                continue;
            }
            regung++;
            const hatteSlots = cell.slots.length > 0;
            this._scatterFreeSlots(cell.slots);
            if (cell.feld) {
                this._scatterFeldFrei(cell.feld); // die alte Feld-Stufe fällt mit dem Band-Wechsel
                cell.feld = null;
            }
            cell.lod = rec.lod;
            cell.bpName = rec.bpName;
            cell.slots = rec.slots;
            cell.feld = rec.feld || null;
            cell.form = rec.form;
            cell.wartet = rec.wartet === true;
            cell.dient = rec.dient;
            cell.bandWunsch = rec.bandWunsch;
            cell.halt = rec.halt;
            cell.fuss = rec.fuss;
            // die Gestalt reist mit ihren Slots — und mit ihr der Radius der Krone (die Sichthöhe ist die der neuen Gestalt)
            cell._ortE = ortE; // ihr Bau fragte den Ort dieser Epoche
            if (cell.gestalt !== rec.gestalt) {
                cell.gestalt = rec.gestalt;
                if (cell.promotable) this._streuKroneTragen(cell, visH);
            }
            // Das Realloc-Budget deckelt Mesh-Züge; ein slot-freier Fernform-Wechsel (Gesetz-Platz) zählt nicht.
            if (hatteSlots || rec.slots.length) realloc++;
        }
        // wartet sie nur auf Sätze, Assets und Höhen (nie auf einen Partner, nie an der vollen Kapsel-Liste), wecken sie die
        // Bake-Uhr und der Stempel (`_standRuht`), kein Bild
        const wm = this.state.weltMarch;
        this._standMeldet("streuLod", scanned, regung > 0, offen > 0 && (partner || !wm || wm.kapselVoll || "felder"));
        return realloc;
    }

    // DER SPIELRAUM EINER RUHIGEN STREU-ZELLE (die gemerkte Wahl von `_tickScatterLod`, w20-leib-takt): wie weit ihr Abstand
    // `dist` wandern darf, ehe eine Grenze, die ihre Wahl liest, anders urteilen kann — die Grenzen der Bäume samt Hysterese in
    // der Wahrnehmungs-Distanz (`_chooseLODForDistance` → `_stufeNachGrenzen`), die Ränder des Bands (`_lodBandPartnerFor`),
    // ausser beim Baum die Nah-Grenze des Felds (`_streuFernBahn` → `_feldTraegt`, beide Seiten der Hysterese) — jede in Metern
    // des Abstands. Die Zelle merkt ihn mit ihrem Stand (Stufe, Band, Slots, Bauplan, Form, Band-Wunsch) und der Epoche `ruh`; was die Wahl
    // anders liest (eine neue Stufe, ein anderer Satz), fragt neu.
    _streuZelleMerke(cell, layer, dist, visH, tf, ruh) {
        const cfg = AnazhRealm.LOD_DISTANCES;
        if (!cfg || !(visH >= 0) || !Number.isFinite(dist)) return;
        const k = visH > 0 ? this._lodPerceptionDistance(1, visH) : 1;
        if (!(k > 0)) return;
        const dn = dist * k;
        let spiel = Infinity;
        const G = this._baumGrenzen;
        const st = Math.max(0, Math.min(2, cell.lod | 0));
        for (const g of G.grenzen) {
            const h = g.h > 0 ? g.h : G.h;
            spiel = Math.min(spiel, Math.abs(dn - (st >= g.stufe ? g.ab * (1 - h) : g.ab * (1 + h))) / k);
        }
        if (Number.isFinite(cell.dient) && this.state.foundryCrossfade === true) {
            const M = cfg.hysteresis;
            const b = Math.max(0, Math.min(2, cell.dient | 0));
            if (b === 0) {
                const sS = Number.isFinite(tf.scale) && tf.scale > 0 ? tf.scale : 1;
                const kL = visH > 0 ? this._lodPerceptionDistance(1, Math.min(visH / sS, cfg.leafVisCap) * sS) : 1;
                if (!(kL > 0)) return;
                spiel = Math.min(spiel, Math.abs(dist * kL - (cfg.thresh01 - cfg.fade0 - M)) / kL);
            } else if (b === 1)
                spiel = Math.min(
                    spiel,
                    Math.abs(dn - (cfg.thresh01 + M)) / k,
                    Math.abs(dn - (cfg.thresh12 - cfg.fade - M)) / k
                );
            else spiel = Math.min(spiel, Math.abs(dn - (cfg.thresh12 + M)) / k);
        }
        if (layer.kind !== "tree")
            for (const g of this._feldGrenzen(false).grenzen) {
                const h = g.h > 0 ? g.h : 0;
                spiel = Math.min(spiel, Math.abs(dist - g.ab * (1 - h)), Math.abs(dist - g.ab * (1 + h)));
            }
        if (!(spiel > 0)) return;
        const m = cell._ruh || (cell._ruh = {});
        m.e = ruh;
        m.d = dist;
        m.spiel = spiel;
        m.lod = cell.lod;
        m.dient = cell.dient;
        m.slots = cell.slots;
        m.bp = cell.bpName;
        m.form = cell.form;
        m.bw = cell.bandWunsch;
    }

    // Wechselt das Band einer Streu-Zelle (K36)? Ihr Partner-Wunsch vom Auge (dieselbe Regel wie die Architektur,
    // `_lodBandPartnerFor` an ihrer gelieferten Stufe) ist ein anderer, als sie trägt — oder sie hält, weil ihr Partner lud,
    // und er steht jetzt. Eine Zelle ohne Foundry-Band (Grammatik, Nicht-Baum) wechselt nie.
    _streuBandWechsel(cell, dist, visH, tf) {
        if (!Number.isFinite(cell.dient) || this.state.foundryCrossfade !== true) return false;
        const w = this._lodBandPartnerFor(dist, visH, cell.dient, tf.scale);
        const wunsch = w != null && w !== cell.dient ? w : null;
        if (wunsch !== (cell.bandWunsch == null ? null : cell.bandWunsch)) return true;
        if (cell.halt !== "wartet" || wunsch === null) return false;
        const preset = this._foundryPresetFor(cell.species);
        // derselbe Same wie ihr Bau (die Gestalt des Orts, `_scatterFoundrySeed`) — bis K69-2 fragte er ohne Art und Ort den
        // rohen Samen, also den Partner einer anderen Gestalt
        const seed = this._scatterFoundrySeed(cell.cellX, cell.cellZ, cell.variantIndex, cell.species, tf);
        const pf = preset && seed !== null ? this._foundryFlattenFor({ seed, wo: tf }, preset, wunsch) : null;
        return !!(pf && pf.instanceable);
    }

    _disposeScatterRegion(key) {
        const map = this.state.scatterRegions;
        if (!map) return false;
        const region = map.get(key);
        if (!region) return false;
        this._weltRegt(); // die Streu-Menge regt sich
        // W3.3c — DISPOSE-STORNO: eine offene Fortsetzung stirbt MIT der Region (sonst
        // schriebe die nächste Scheibe Slots in entsorgte HISM-Gruppen — der zweite
        // Fehlermodus neben den Plätzen bis zum Cap; `gate:scatter-slice` prüft ihn mit Absturz-Probe).
        region._cont = null;
        // Regional gebaute Region: ihre Gruppen (Key @regX,regZ) GANZ entsorgen (geom/mat geteilt, bleiben) —
        // nie per-Slot-Free, das Null-Skalieren bläht die Bounding-Sphere zum Ursprung.
        const regionGroupKeys = region.regional ? new Set() : null;
        const sharedSlots = regionGroupKeys ? [] : null;
        for (const cell of region.cells) {
            // Die Krone eines Streu-Baums fällt mit seiner Region aus der Kronen-Karte (die Region zeichnet ihn neu).
            if (cell.promotable) this._kronenStreuWeg(`s:${cell.layer}:${cell.cellX},${cell.cellZ}`);
            // DIE BAUM-/GESETZ-BAHN: das Feld eines Baum-Zells bzw. der
            // Gesetz-Platz einer Klein-Streu-Zelle stirbt mit seiner Region
            // (Dedup-Refcount — das geteilte Brick fällt erst mit dem letzten).
            if (cell.feld) {
                this._scatterFeldFrei(cell.feld);
                cell.feld = null;
            }
            if (regionGroupKeys) {
                // NUR den EIGENEN Region-Suffix (`@` + key) ganz entsorgen. Globale Gruppen (Bäume, Fern-Laub) und
                // Super-Region-Keys (`@s:SX,SZ`, bis 4×4 Regionen geteilt) risse ein Ganz-Dispose bei den Nachbarn
                // mit → per-Slot-Free über den EINEN Chokepoint _scatterFreeSlots (dort reapt der Leer-Dispose).
                if (Array.isArray(cell.slots)) {
                    const own = "@" + key;
                    for (const s of cell.slots) {
                        if (typeof s.key === "string" && s.key.endsWith(own)) regionGroupKeys.add(s.key);
                        else sharedSlots.push(s);
                    }
                }
            } else {
                this._scatterFreeSlots(cell.slots);
            }
            // V18.225 — nur promotable (Baum-)Cells haben einen Lookup-Eintrag;
            // den NICHT löschen, wenn promoted (die Seele lebt); sonst räumen.
            const layerName = cell.layer || "tree";
            if (
                cell.promotable &&
                this.state.scatterLookup &&
                !this._scatterIsCellPromoted(cell.x, cell.z, layerName)
            ) {
                this.state.scatterLookup.delete(this._scatterCellKeyAt(cell.x, cell.z, layerName));
            }
        }
        if (sharedSlots && sharedSlots.length) this._scatterFreeSlots(sharedSlots);
        if (regionGroupKeys) for (const gk of regionGroupKeys) this._disposeArchInstanceGroup(gk);
        map.delete(key);
        return true;
    }

    // V18.300 — eine REGIONALE Streu-Gruppe vollständig entsorgen (region-privat →
    // kein anderer Konsument). Der Mesh verlässt die Szene, seine Instanz-Puffer die GPU
    // (_instanzAbschied); geom/mat sind geteilt (archFlattenCache) → bleiben.
    _disposeArchInstanceGroup(groupKey) {
        const g = this.state.archInstanceGroups && this.state.archInstanceGroups.get(groupKey);
        if (!g) return;
        this._archGruppenDisposes = (this._archGruppenDisposes || 0) + 1; // CHURN-LINSE (18.07.)
        this.state.archInstanceGroups.delete(groupKey);
        if (g.satz) this._bauSatzMarke(groupKey, g.satz); // Welle 6 — der Bereich verlässt den Satz im nächsten Takt
        if (g.mesh) {
            // SUBMIT-WAL — parent-bewusst (die scene.remove-Falle): eine regionale Gruppe hängt in ihrer
            // Region-BundleGroup; ein leeres Bundle
            // verlässt die Szene mit (_archBundleSceneRemove räumt beides).
            this._archBundleSceneRemove(g.mesh);
            this._instanzAbschied(g.mesh);
            // V4(B) — spiegelt die Ref-Erhöhung aus _archInstanceGroupFor (`_foundryLoslassen`)
            this._foundryLoslassen(g._foundrySrc);
        }
    }

    _disposeAllScatterRegions() {
        if (!this.state.scatterRegions) return;
        for (const key of Array.from(this.state.scatterRegions.keys())) this._disposeScatterRegion(key);
    }

    // DIE STUFEN, ZU DENEN EINE STREU-ZELLE REIFT (die EINE Frage der Promotion und des Auges, `_augeOffen`): die Baupläne ihrer Art
    // und Variante (`_buildVariantLODs`) — null, wo die Promotion sie nie nimmt. Bei lebender Foundry, die die Art kennt, baut der
    // Chokepoint keine Grammatik (null): die Zelle bleibt Streu. Bis hier zählte das Auge jede solche Zelle als „noch nicht
    // nachgeladen“, sie reifte nie — Meister-Welt 6.12. 07:03, freie Kamera im Wald bei −219/−248: `auge` 30 seit Minuten, die Welt
    // wurde nie ruhig, jeder Bild-Akt hielt 60 s
    _streuBaumStufen(c) {
        const keys = c ? this._buildVariantLODs(c.species, c.variantIndex) : null;
        return keys && keys[0] ? keys : null;
    }
    // Promotion: eine Deko-Cell kristallisiert zu einem echten spawnArchitecture-Eintrag (harvestbar,
    // getaggt, Provenienz) an der bit-gleichen Transform (_scatterCellTransform) mit gleicher
    // Spezies+Variante — dieselbe Geometrie, kein Sprung. Cell promoted-markiert; liefert Eintrag/null.
    _promoteScatterCell(cellEntry) {
        if (!cellEntry || !this.state.scene) return null;
        // V18.225 — nur die promotable (Baum-)Schicht kristallisiert (Understory/
        // Streu bleiben Deko — die SEELEN-Band-Vision gilt den harvestbaren Bäumen).
        if (cellEntry.promotable === false) return null;
        const layerName = cellEntry.layer || "tree";
        if (this._scatterIsCellPromoted(cellEntry.x, cellEntry.z, layerName)) return null;
        // LOD0-Bauplan (die Hero-Form) für den echten Baum
        const keys = this._streuBaumStufen(cellEntry);
        if (!keys) return null;
        // Skalen-Streuung aus der LAYER-Tabelle (der Zellen-Datensatz trägt scaleBase/scaleVar nicht) —
        // sonst ploppt der promotete Baum in anderer Größe als sein Deko-Zwilling.
        let promLayer = null;
        for (const l of AnazhRealm.SCATTER.layers) {
            if (l.name === layerName) {
                promLayer = l;
                break;
            }
        }
        const tf = this._scatterCellTransform(
            cellEntry.cellX,
            cellEntry.cellZ,
            cellEntry.cellM,
            promLayer ? promLayer.scaleBase : cellEntry.scaleBase,
            promLayer ? promLayer.scaleVar : cellEntry.scaleVar
        );
        // Der Same der Zelle (die Gestalt des Orts) vor dem Freigeben: wartet sie, wartet die Promotion mit ihr.
        const same = this._scatterFoundrySeed(
            cellEntry.cellX,
            cellEntry.cellZ,
            cellEntry.variantIndex,
            cellEntry.species,
            tf
        );
        if (same === null) return null;
        const surfY = this._voxelSurfaceY ? this._voxelSurfaceY(tf.x, tf.z) : cellEntry.y || 0;
        // Deko-Slots freigeben BEVOR der echte Baum spawnt (kein Doppel-Mesh) — und die Krone der Zelle mit ihnen: der
        // Eintrag trägt seine eigene ein (`spawnArchitecture`), sonst summierte die Karte sie doppelt.
        this._scatterFreeSlots(cellEntry.slots);
        cellEntry.slots = null;
        this._kronenStreuWeg(`s:${layerName}:${cellEntry.cellX},${cellEntry.cellZ}`);
        // Promoted-Bitmask setzen (vor dem Spawn — spawnArchitecture markiert
        // ebenfalls, doppelt ist idempotent)
        this._scatterMarkCellPromoted(tf.x, tf.z, layerName);
        // Der Same der Zelle reist mit (Γ5): der echte Eintrag trägt DIESELBE Gestalt wie seine Streu-Instanz —
        // ohne ihn würfelte spawnArchitecture Math.random, und die Gestalt wechselte am Promotions-Ring. Der Baum setzt
        // durch die EINE Natur-Wand (`_naturSetzen`): im Grundriss eines Hauses fällt er mit seiner Streu-Instanz.
        const entry = this._naturSetzen(
            keys[0],
            { x: tf.x, y: (Number.isFinite(surfY) ? surfY : 0) + 0.5, z: tf.z },
            {
                silent: true,
                precise: true,
                scale: tf.scale,
                rotationY: tf.yaw,
                seed: same,
                ausGesetz: true, // die Promotion ist eine Funktion des Wegs: der Boot promotet neu, wo der Spieler naht
            }
        );
        if (entry) {
            // Provenienz (Plan §2): geboren aus Welt-Genese-Cell, durch Berührung
            // kristallisiert. harvestArchitecture (V18.212) liest _grownSpecies.
            entry.provenance = {
                bornFrom: "world-genesis-cell",
                species: cellEntry.species,
                variantIndex: cellEntry.variantIndex,
                cell: { cellX: cellEntry.cellX, cellZ: cellEntry.cellZ },
            };
            cellEntry.promotedId = entry.id;
        }
        return entry;
    }

    // Scatter-Streaming: 3×3-Region-Ring um den Spieler generieren, ferne disposen, nahe Cells
    // promovieren; bounded durch maxRegionsPerFrame. Die Streu trägt keinen Schalter (G1: `gpuScatter` fiel — er hieß GPU
    // und schaltete nur die CPU-Streu ab).
    // Eine Streu-Region streamt nur, wenn ihre NÄCHSTE Kante im Laub-Rand liegt (`_laubRand`, gekappt auf die gebaute Ring-Kante)
    // — kein Fern-Billboard vor dem Boden. Die Spieler-Region streamt immer; ferne holt der nächste Tick selbst-heilend nach.
    // Headless: der Haushalt ganz. Die EINE Regel für den Streamer und das erste Weltbild (`_weltbildFehlt`).
    // `bahn` (der Streamer, w7-rang): die Region gilt, wenn sie entlang der Strecke, die der Spieler binnen des Vorlaufs fährt,
    // in Reichweite liegt (`_bedarfKasten`, der EINE Rang; bis w14-strom-tempo an ihren Endpunkten) — sie streut, bevor die
    // Bahn ankommt.
    _streuRegionInReichweite(rx, rz, p, bahn) {
        const R = this._laubRand();
        const [x0, x1, z0, z1] = this._streuRegionKasten(rx, rz);
        if (Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(z0 - p.z, 0, p.z - z1)) <= R) return true;
        return !!bahn && this._bedarfKasten(x0, x1, z0, z1, p, true) <= R;
    }

    // Steht die Streu? — die EINE Antwort (das erste Weltbild `_weltbildFehlt`, die Bühnen-Linse): wie viele Streu-Regionen
    // in Reichweite (`_streuRegionInReichweite`) nicht stehen — sie fehlen, warten auf ihr Asset oder tragen eine offene
    // Scheibe. Keine Regionen-Karte heißt: der Streamer lief noch nie (der Deko-Job wartet, solange der Ring Chunks baut),
    // jede Region in Reichweite fehlt. Befund 09.10. (gate:ankunft, CI 37942425121): bei langsamem Takt stand der Ring am
    // Existenz-Boden, bevor der Streamer einen Frame bekam — die fehlende Karte galt als „nichts wartet", der Ladeschirm wich
    // ohne ein einziges Wald-Stück. Ohne Spieler-Ort steht keine.
    // `liste` (optional) nimmt je wartende Region ihren Schlüssel und Grund auf (`_streuRegionWartet`); `zaehlt` (optional,
    // (rx, rz) → bool) nimmt nur diese Regionen (das erste Weltbild: die im Blick, B3d); `blick`: die Lücke im Blick — eine
    // aufgeschobene Region zählt nur, wenn sie auf etwas im Blick wartet (`_bildWartet`), auch nach dem Bild.
    _streuWartet(p, liste, zaehlt, blick) {
        const SC = AnazhRealm.SCATTER;
        if (!p) {
            if (liste) liste.push("kein Spieler-Ort");
            return 1;
        }
        const [rx0, rz0] = this._streuRegionAn(p.x, p.z);
        let warten = 0;
        for (let dz = -SC.ringRegions; dz <= SC.ringRegions; dz++)
            for (let dx = -SC.ringRegions; dx <= SC.ringRegions; dx++) {
                const rx = rx0 + dx;
                const rz = rz0 + dz;
                if (!this._streuRegionInReichweite(rx, rz, p) || (zaehlt && !zaehlt(rx, rz))) continue;
                const grund = this._streuRegionWartet(`${rx},${rz}`, blick);
                if (!grund) continue;
                warten++;
                if (liste) liste.push(`${rx},${rz} ${grund}`);
            }
        return warten;
    }

    // Worauf EINE Streu-Region wartet — die Regel je Region (null: sie steht): sie fehlt (keine Karte oder kein Eintrag),
    // wartet auf ihr Asset (`_deferredFoundry`, der Nachschub baut sie nach der Lieferung neu) oder trägt eine offene
    // Scheibe (`_cont`). Jeder Leser fragt hier, keiner liest die Marken selbst. Vor dem ersten Weltbild wartet eine
    // aufgeschobene Region nur, wenn ihr Wecker im Bild der Ankunft wartet (`_bildWartet`, B-Blick) — ihre Lücke außer Blick
    // füllt der Neubau nach dem Bild. `blick`: die Lücke im Blick (`_weltbildLuecken`) fragt die Marke auch nach dem Bild.
    _streuRegionWartet(rk, blick) {
        const regionen = this.state.scatterRegions;
        const reg = regionen ? regionen.get(rk) : null;
        if (!reg) return "fehlt";
        if (reg._deferredFoundry && (reg._bildWartet !== false || (!blick && this.state._weltbildDa)))
            return "wartet auf ihr Asset";
        if (reg._cont) return `Scheibe offen (${this._streuScheibeStand(reg)})`;
        return null;
    }
    // WORAN DIE OFFENE SCHEIBE STEHT (ankunft2 B1b, der Halter der Uhr): die Würfe fliegen im Faden (seit s), ihr Auftrag wartet auf
    // eine Hydro-Kachel, oder die Plätze der Schicht li bauen (Wurf i von n) — dazu das Alter der Region seit ihrem ersten Ruf
    _streuScheibeStand(reg) {
        const C = reg._cont;
        const jetzt = performance.now();
        const s = (t) => ((jetzt - t) / 1000).toFixed(1);
        const f = reg._frist;
        const alt = `${reg._t0 != null ? `, Region ${s(reg._t0)} s alt` : ""}, ${reg._scheiben | 0} Scheiben in ${(this._streuTakt | 0) - (reg._takt0 | 0)} Takten der Streu, Frist ${f == null ? "keine" : Number.isFinite(f) ? `${f.toFixed(1)} ms` : "∞"}, Arbeit ${(reg._arbeitMs || 0).toFixed(0)} ms, ${reg._fristN | 0} Scheiben mit Frist${reg._fristN ? ` (kleinste ${reg._fristMin.toFixed(1)} ms)` : ""}`; // prettier-ignore
        if (!C.darts) return C.flug ? `Würfe im Faden seit ${s(C.flugT0)} s${alt}` : `Auftrag wartet auf Hydro${alt}`;
        const li = C.layerIdx | 0;
        const S = reg._schicht[li];
        const d = C.darts[li];
        return `Plätze Schicht ${li} Wurf ${S ? S.i / globalThis.__phytoCore.STREU_WURF : 0} von ${d ? d.length / globalThis.__phytoCore.STREU_WURF : 0}${alt}`; // prettier-ignore
    }

    // DAS MAL EINER BLUME (der EINE Leser des Sechsecks je Saat): die Farbe der Blume der Saat (foundry `bluetenFarbe`, linear) im
    // Sechseck der Biene (phyto-core `bluetenSaftmal`) → { biene, saftmal, … }, gemerkt je Stand der beiden Kerne. Leser: der Nerv
    // des Saftmals (`_saftmalSprosse`) und der Besuch des Bestäubers an der gezeichneten Blüte (`_bestaeuberBlueten`: die Gestalt
    // der Nah-Streu IST die Saat der Foundry).
    _bluetenSaftmal(saat) {
        const [P, F] = [globalThis.__phytoCore, globalThis.__terrainCore];
        let M = this._bluetenSaftmalMemo;
        if (!M || M.P !== P || M.F !== F) M = this._bluetenSaftmalMemo = { P, F, je: new Map() };
        let sm = M.je.get(saat);
        if (sm) return sm;
        if (typeof F.bluetenFarbe !== "function")
            throw new Error("_bluetenSaftmal: foundry-core trägt bluetenFarbe nicht");
        const c = F.bluetenFarbe(saat);
        const lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
        sm = P.bluetenSaftmal([lin(((c >> 16) & 255) / 255), lin(((c >> 8) & 255) / 255), lin((c & 255) / 255)]);
        M.je.set(saat, sm);
        return sm;
    }
    // DAS SAFTMAL DER BLUMEN (karte2.erleben.kopplung.wahrnehmung#3): über die Blumen der Saaten 1 … `saaten` (foundry
    // `bluetenFarbe`, die Farbe der Blume je Saat) der Anteil der Bienenblumen, deren Mal die Biene sieht (phyto-core
    // `bluetenSaftmal`, das Sechseck der Biene), und der Gegenlauf ihres Bestäubers: der mittlere Besuch (tetrapoda
    // `bestaeuberBesuch`, Aktivität und Feuchte 1, `fenster` Fenster je Blüte) einer Blüte mit Mal gegen dieselbe ohne, in Prozent
    // weniger. EINMAL je Stand der drei Gesetze (gemerkt an ihren Objekten); der Nerv `_sprosse` nennt die Maße der Sprosse.
    // DIE FENSTER JE BLÜTE AUS EINER REGEL VOR DEM ERGEBNIS (blume-34): die Streuung des Werts je Saat ≤ ⅓ des Abstands von Soll zu
    // Gesetz ((35 − 30) / 3 = 1,67), an der echten Streuung: 225 ist das kleinste n mit sd ≤ 1,67 auf Saat 1–50 (1,63) und hält
    // auf den unabhängigen Saaten 51–100 (1,41). Bei 64 streute Saat 34 auf 29,82 (sd 2,53) — Messfehler, nicht das Gesetz.
    _saftmalSprosse() {
        const P = globalThis.__phytoCore,
            F = globalThis.__terrainCore,
            BG = AnazhRealm._bestaeuberGesetz();
        const m = this._saftmalMerk;
        if (m && m.P === P && m.F === F && m.BG === BG) return;
        this._saftmalMerk = { P, F, BG };
        const saaten = 50,
            fenster = 225;
        let bienen = 0,
            male = 0;
        for (let s = 1; s <= saaten; s++) {
            const sm = this._bluetenSaftmal(s);
            if (!sm.biene) continue;
            bienen++;
            if (sm.saftmal) male++;
        }
        const o = {};
        let mit = 0,
            ohne = 0;
        for (let i = 0; i < saaten; i++)
            for (let k = 0; k < fenster; k++) {
                const h = Math.imul(i + 1, 0x9e3779b9) >>> 0,
                    t = k * BG.B.fensterS;
                mit += BG.besuch(h, t, 1, 1, BG.B, o, 1, 1);
                ohne += BG.besuch(h, t, 1, 1, BG.B, o, 1, 0);
            }
        this._sprosse(
            "erleben.kopplung.wahrnehmung",
            3,
            [
                {
                    wort: "saftmal_bestaeubung_pct",
                    wert: mit > 0 ? (100 * (mit - ohne)) / mit : NaN,
                    richtung: "≥",
                    soll: 30,
                },
                {
                    wort: "bienenbestaeubte_blueten_saftmal_bienenspektrum",
                    wert: bienen ? male / bienen : NaN,
                    richtung: "≥",
                    soll: 0.6,
                    einheit: "zahl",
                },
                { wort: "saaten", wert: saaten, richtung: "≥", soll: 50 },
            ],
            "blumen",
            { bienenblumen: bienen, vogelblumen: saaten - bienen, male, besuche: { mit, ohne } },
            "welt"
        );
    }
    // DIE FERNWIRKUNG DES MEERS IM SPIEL (karte2.planet.wetter.extreme#4, „Index ↔ Regen 5 000 km entfernt |r| ≥ 0,3 über 100
    // Saaten“ — JEDE Saat, der Wert ist die schlechteste): je Saat 60 Jahre der Welt-Uhr im Takt des Wetter-Zugs, der Anteil der
    // nassen Worte je Jahr (das Wort der Welt-Tafel aus phyto-core `wetterAt` mit dem Δ des Orts und dem Jahr des Kalenders, wie
    // `_wetterAmOrt`) hier und 5 000 km quer zum Zug, gegen den Index des Beckens, den das Wetter liest (phyto-core
    // `wetterMeerIndexK`, planet-core `planetMeerWaerme`). Je Bild EIN Jahr EINER Saat (2 × 20 Rufe, ≈ 0,4 ms), nach 6 000 Bildern
    // ist die Reihe ganz und steht bis zum nächsten Stand der Kerne. 60 Jahre, weil das Jahr der Welt eine halbe Lage ist
    // (phyto-core `WETTER_LAGE.zyklusS` = 2 Jahre) und ein Block bis zu fünf Lagen hält: 30 Jahre tragen 15 Durchzüge, r einer
    // Saat streute dort um ± 0,2 (wetter-s47: 0,18 bei 30 Jahren, 0,33 bei 60 und 90, 0,41 bei 120).
    _meerFerneSprosse() {
        const P = globalThis.__phytoCore,
            M = globalThis.__planetCore;
        let f = this._meerFerne;
        if (f && f.P === P && f.M === M && f.k >= f.saaten) return;
        if (!f || f.P !== P || f.M !== M)
            f = this._meerFerne = {
                P,
                M,
                saaten: 100,
                jahre: 60,
                k: 0,
                y: 0,
                a: [],
                b: [],
                I: [],
                rHier: [],
                rFern: [],
            };
        const Z = AnazhRealm.WETTER_ZUG_SEK,
            K = this._kalender(),
            jeJahr = Math.round(K.jahrK / Z),
            ort = this._gelaende().ort.wetter,
            tafel = AnazhRealm._weltGesetz(this.state.worldMeta).wetter;
        const s = "wetter-s" + f.k,
            g = P.windGrund(s),
            D = 5000000;
        let na = 0,
            nb = 0,
            im = 0;
        for (let i = 0; i < jeJahr; i++) {
            const t = (f.y * jeJahr + i) * Z,
                jahr = t / K.jahrK;
            if (this._weatherIsWet(tafel[P.wetterAt(s, 0, 0, t, ort, jahr).zeile])) na++;
            if (this._weatherIsWet(tafel[P.wetterAt(s, -g.z * D, g.x * D, t, ort, jahr).zeile])) nb++;
            im += P.wetterMeerIndexK(s, jahr) / jeJahr;
        }
        f.a.push(na / jeJahr);
        f.b.push(nb / jeJahr);
        f.I.push(im);
        if (++f.y < f.jahre) return;
        const pearson = (u, v) => {
            const n = u.length,
                mu = u.reduce((x, y) => x + y, 0) / n,
                mv = v.reduce((x, y) => x + y, 0) / n;
            let uv = 0,
                uu = 0,
                vv = 0;
            for (let i = 0; i < n; i++) {
                uv += (u[i] - mu) * (v[i] - mv);
                uu += (u[i] - mu) ** 2;
                vv += (v[i] - mv) ** 2;
            }
            return uu > 0 && vv > 0 ? uv / Math.sqrt(uu * vv) : 0;
        };
        f.rHier.push(pearson(f.I, f.a));
        f.rFern.push(pearson(f.I, f.b));
        f.a = [];
        f.b = [];
        f.I = [];
        f.y = 0;
        if (++f.k < f.saaten) return;
        const median = (v) => [...v].sort((x, y) => x - y)[v.length >> 1];
        this._sprosse(
            "planet.wetter.extreme",
            4,
            [
                {
                    wort: "index_regen_entfernt_r",
                    wert: Math.min(...f.rFern.map(Math.abs)),
                    richtung: "≥",
                    soll: 0.3,
                    einheit: "zahl",
                },
            ],
            "",
            {
                saaten: f.rFern.length, // „über 100 Saaten“: je Saat 60 Jahre, das Maß ist die schlechteste Saat
                rot: f.rFern.filter((r) => Math.abs(r) < 0.3).length,
                rMedian: median(f.rFern.map(Math.abs)),
                rFern: median(f.rFern),
                rHier: median(f.rHier),
                jahre: f.jahre,
                abstandKm: D / 1000,
                quoteJeK: P.MEER_FERNE.quoteJeK,
            },
            "welt"
        );
    }
    // DAS RIFF DER WELT (karte2.leben.wasser.rhythmen#4, „Korallendeckung über die Zeit gegen Feld-Zeitreihen ±50 %“): das Riff
    // ihres Planeten am nächsten Punkt des Riff-Gürtels auf der Länge der Welt (die Heimat am Anker `_planetAnker` — gelesen aus
    // seinem Gedächtnis, das die Sonne füllt, nie ein eigener Weck-Ruf des Fadens —, eine Reise-Welt am Ort ihres Teils), 100
    // Jahre der Deckung aus den HotSpots der See dort (planet-core `planetMeerWaerme`, phyto-core `riffReihe`), das Mittel nach 30
    // Jahren Anlauf gegen das Feld (`RIFF_GESETZ.feldDeckung`). EINMAL je Stand der Kerne und Samen; `this._riff` trägt die
    // Reihe (Leser: der Nerv; die Fische am Riff lesen `mittel`).
    _riffSprosse() {
        const P = globalThis.__phytoCore,
            M = globalThis.__planetCore,
            samen = this._planetSamen(),
            teil = this._gelaende().ort.teil;
        let r = this._riff;
        if (!r || r.P !== P || r.M !== M || r.samen !== samen) {
            const anker = teil ? null : this._planetAnkerJe && this._planetAnkerJe.get(samen);
            if (!teil && !anker) return; // die Sonne hat den Anker noch nicht gefragt: die Welt kennt ihren Ort noch nicht
            r = this._riff = {
                P,
                M,
                samen,
                ort: teil ? { breite: teil.breite, laenge: teil.laenge } : null,
                mittel: NaN,
            };
            if (anker)
                anker.then((a) => {
                    if (this._riff === r)
                        r.ort = { breite: (a.breite * 180) / Math.PI, laenge: (a.laenge * 180) / Math.PI };
                });
        }
        if (!r.ort || Number.isFinite(r.mittel)) return;
        const R = P.RIFF_GESETZ,
            breite = Math.max(-R.breiteMaxGrad, Math.min(R.breiteMaxGrad, r.ort.breite)),
            laenge = r.ort.laenge,
            jahre = 100,
            anlauf = 30;
        // der Sturm des Riffs: die Sturm-Worte des Wetters der Welt je Jahr (phyto-core `wetterAt` mit dem Δ des Orts und dem Jahr,
        // im Takt des Wetter-Zugs) gegen den Sturm des Klimas (`wetterSturmKlima`)
        const Z = AnazhRealm.WETTER_ZUG_SEK,
            K = this._kalender(),
            jeJahr = Math.round(K.jahrK / Z),
            ortW = this._gelaende().ort.wetter,
            saat = this._saat(),
            klima = P.wetterSturmKlima(ortW);
        const sturmVon = (j) => {
            let n = 0;
            for (let i = 0; i < jeJahr; i++) {
                const t = (j * jeJahr + i) * Z;
                if (P.wetterAt(saat, 0, 0, t, ortW, t / K.jahrK).zeile === "sturm") n++;
            }
            return P.wetterSturmJahr(n, jeJahr, klima);
        };
        // DREI PUNKTE DES GÜRTELS (Klasse „1 von 3 Orten gesehen“, Koordinator 4.12.): das Riff ist ein Gürtel zwischen
        // ±`breiteMaxGrad` (Kleypas 1999) — die Zeile liest die Reihe des Gesetzes am Punkt der Welt und an den Stützpunkten des
        // Gürtels auf ihrer Länge (sein Rand im Norden und im Süden, sonst der Äquator), ohne dass ein Ort erwacht; jeder Punkt ist ein
        // Ort der Zeile (`_sprosse` trägt den schlechtesten). Der Sturm ist das Wetter der Welt, je Jahr EINMAL gezählt. Trägt die
        // Welt weniger als drei Punkte, schweigt sie mit diesem Grund. Bis hier las sie EIN Riff und schwieg „1 von 3 Orten gesehen“.
        const sturmJe = new Map();
        const sturmEinmal = (j) => (sturmJe.has(j) ? sturmJe.get(j) : (sturmJe.set(j, sturmVon(j)), sturmJe.get(j)));
        const punkte = [];
        for (const b of [breite, R.breiteMaxGrad, -R.breiteMaxGrad, 0])
            if (punkte.length < 3 && !punkte.some((q) => q.toFixed(1) === b.toFixed(1))) punkte.push(b);
        const still = punkte.length < 3 ? "die Welt trägt " + punkte.length + " Riff(e) im Gürtel" : undefined;
        for (const b of punkte) {
            const reihe = P.riffReihe(
                (j) => M.planetMeerWaerme(samen, j, b, laenge).hotspotsK,
                jahre,
                R.feldDeckung,
                sturmEinmal,
                samen + "@" + b.toFixed(1) + "," + laenge.toFixed(1)
            );
            let summe = 0,
                bleiche = 0,
                dornen = 0,
                sturm = 0;
            for (let j = anlauf; j < jahre; j++) summe += reihe.deckung[j];
            for (let j = 0; j < jahre; j++) {
                if (reihe.dhw[j] >= R.bleiche[0]) bleiche++;
                dornen += reihe.dornen[j];
                sturm += reihe.verlust[j] / jahre;
            }
            const mittel = summe / (jahre - anlauf);
            if (b === breite) r.mittel = mittel; // das Riff der Welt (Leser: die Fische, die Korallen der Nah-Streu)
            this._sprosse(
                "leben.wasser.rhythmen",
                4,
                [
                    {
                        wort: "ueber_zeit_feld_zeitreihen_abw_pct",
                        wert: (100 * Math.abs(mittel - R.feldDeckung)) / R.feldDeckung,
                        richtung: "≤",
                        soll: 50,
                        einheit: "%",
                    },
                ],
                b.toFixed(1) + "," + laenge.toFixed(1), // der Punkt des Gürtels ist der Ort: er bricht nur, wo er schon hielt
                {
                    breite: b,
                    laenge,
                    welt: b === breite,
                    mittelPct: 100 * mittel,
                    feldPct: 100 * R.feldDeckung,
                    jahre,
                    bleichJahre: bleiche,
                    dornenJahre: dornen,
                    verlustMittel: sturm,
                },
                undefined,
                still
            );
        }
    }
    // DIE DECKUNG DES RIFFS DER WELT gegen das volle Riff (`RIFF_GESETZ.traegt`): liegt die Welt im Riff-Gürtel und steht die Reihe
    // (`_riffSprosse`), `mittel` ÷ traegt — sonst null (kein Riff gerechnet). Leser: die Fische am Riff (`_fischNetzAt`) und die
    // Korallen der Nah-Streu (`_nahStreuKachel`, u.riff).
    _riffDeckung() {
        const R = this._riff;
        const RG = R && globalThis.__phytoCore.RIFF_GESETZ;
        return RG && R.ort && Math.abs(R.ort.breite) <= RG.breiteMaxGrad && Number.isFinite(R.mittel)
            ? R.mittel / RG.traegt
            : null;
    }
    // DIE RODUNG IST DIE TAT DER ORTE (karte2.same.kopplung.aufwaerts#2, „Waldanteil im Umkreis 5 km fällt mit der Bevölkerung
    // (r ≥ 0,6): Rodungs-Anteil = 1 − Wald gegen Bevölkerung im Einzugsgebiet; Bildpaar aus 10 km ΔE ≥ 5 an der Tat, sonst ≤ 1“):
    // der Nerv fragt den Fern-Faden EINMAL je Liste der Orte (`_ortRaender`, die EINE Liste, die der Wald liest) nach den Teilen
    // der Fern-Farbe mit und ohne die Rodung (`ohneRodung`) — die Deckung, die das Auge aus der Ferne sieht, nie ein Zwilling.
    // r: die Einzugsgebiete stehen auf dem Gitter `gitterM` 2,5 km bis 10 km um den größten Ort, je Kreis (Umkreis 5 km,
    // `RODUNG_GESETZ.umkreisM`) der Rodungs-Anteil 1 − Σ Deckung mit ÷ Σ Deckung ohne (Raster 500 m) gegen die Köpfe der Orte in
    // ihm (phyto-core `rodungLeute`), r = Pearson über die Kreise. Bis hier lag je ORT ein Kreis — drei Dörfer binnen 1 km gaben
    // drei gleiche Kreise (log-Dichte 0,904–0,907), r las das Rauschen (−0,78 … +0,77).
    // Das Bildpaar (phyto-core `rodungBildpaar`, aus 10 km ≈ 10 m je Pixel): die Tat eines Orts ist der Ring seines Lands
    // (`rodungRing`, Raster ⅕ außen), `delta_e_tat` ihr Mittel; sonst jede Stelle des Rasters binnen 10 km um ihn außerhalb
    // des Umkreises JEDES Orts, `sonst_max` ihr größtes ΔE. Je Ort (die `ringe` größten) eine Zeile am Ort.
    _rodungSprosse() {
        const P = globalThis.__phytoCore,
            orte = this._rodungOrte(); // [x, z, nH] je Rand: die Köpfe aus den Häusern des Plans
        // DIE SIGNATUR DER ZEILE (Koordinator 5.12., wie `_sprossenOrte.sig` in dienst): die Zeile selbst (ein heißer Tausch des
        // Rumpfs setzt eine neue Funktion an den Prototyp) und die Zahlen ihres Gesetzes (Rodung, Weide-Grenze) — wechselt eins, misst
        // sie sofort neu; bis dahin hielt das Bild der alten Zeile, bis die Liste der Orte wechselte
        const zeile = this._rodungSprosse,
            sig = JSON.stringify([P.RODUNG_GESETZ, P.FOREST_PACK.bestand.rodung]);
        let Z = this._rodung;
        if (!Z || Z.orte !== orte || Z.P !== P || Z.zeile !== zeile || Z.sig !== sig)
            Z = this._rodung = { orte, P, zeile, sig, bild: null };
        // r braucht Orte (die Wildnis trägt keine); EIN Bildpaar je Liste
        if (orte.length < 3 || Z.bild) return;
        const R = P.RODUNG_GESETZ,
            [rasterM, gitterM, bildM, umM] = [500, 2500, 10000, R.umkreisM],
            mitten = orte
                .slice()
                .sort((a, b) => b[2] - a[2])
                .slice(0, 20),
            C = mitten[0],
            weit = bildM + umM,
            punkte = [],
            stelle = []; // je Punkt: −1 das Raster, sonst der Index der Tat in `mitten`
        for (let i = -weit / rasterM; i <= weit / rasterM; i++)
            for (let j = -weit / rasterM; j <= weit / rasterM; j++)
                if (Math.hypot(i, j) * rasterM <= weit)
                    (punkte.push(C[0] + i * rasterM, C[1] + j * rasterM), stelle.push(-1));
        // die Tat ist der Ring des Lands (phyto-core `rodungRing`: innen Rand + Saum, außen die Fläche der Köpfe, Raster außen/5)
        mitten.forEach((o, t) => {
            const [Ri, Ra] = P.rodungRing(o);
            for (let i = -5; i <= 5; i++)
                for (let j = -5; j <= 5; j++) {
                    const d = Math.hypot(i, j);
                    if (d * Ra >= 5 * Ri && d <= 5)
                        (punkte.push(o[0] + (i * Ra) / 5, o[1] + (j * Ra) / 5), stelle.push(t));
                }
        });
        Z.bild = "fliegt";
        Promise.all([
            this._fernAuftrag("teile", { punkte: Float64Array.from(punkte), roh: true }),
            this._fernAuftrag("teile", { punkte: Float64Array.from(punkte), roh: true, ohneRodung: true }),
        ]).then(([mit, ohne]) => {
            if (this._rodung !== Z) return; // die Liste der Orte wechselte: der nächste Durchgang misst neu
            const mw = (a) => a.reduce((s, v) => s + v, 0) / a.length;
            // r über die Einzugsgebiete
            const [X, Y] = [[], []];
            for (let i = -bildM / gitterM; i <= bildM / gitterM; i++)
                for (let j = -bildM / gitterM; j <= bildM / gitterM; j++) {
                    if (Math.hypot(i, j) * gitterM > bildM) continue;
                    const [cx, cz] = [C[0] + i * gitterM, C[1] + j * gitterM];
                    let [dm, dO] = [0, 0];
                    for (let k = 0; k < stelle.length; k++) {
                        if (stelle[k] !== -1 || mit.nass[k]) continue;
                        if (Math.hypot(punkte[2 * k] - cx, punkte[2 * k + 1] - cz) > umM) continue;
                        dm += mit.teile[k * 8 + 6];
                        dO += ohne.teile[k * 8 + 6];
                    }
                    if (!(dO > 0)) continue; // ein Kreis ohne Wald (Meer, Fels) sagt nichts über die Tat
                    X.push(P.rodungLeute(orte, cx, cz, umM));
                    Y.push(1 - dm / dO);
                }
            const [mx, my] = [mw(X), mw(Y)];
            let [sxy, sxx, syy] = [0, 0, 0];
            for (let k = 0; k < X.length; k++) {
                sxy += (X[k] - mx) * (Y[k] - my);
                sxx += (X[k] - mx) ** 2;
                syy += (Y[k] - my) ** 2;
            }
            const r = sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
            Z.bild = { r, kreise: X.length, je: [] };
            // DIE TAT SIND DIE PARZELLEN, DIE DER PLAN RODET (Wort des Koordinators 5.12.: delta_e_tat gegen
            // delta_e_sonst_max): je Punkt der Plan (phyto-core `rodungFaktor` 0) an derselben Steilheit wie der Fern-Faden
            // (`bodenSteilheit`: ±2 m der Fläche). Die stehende Parzelle und der Hangwald, den das Gesetz über der Weide-Grenze
            // stehen lässt, gehören zu „sonst“ — sein Max ≤ 1 hält sie streng. Bis dahin las die Tat jeden Punkt des Rings.
            const hang = (x, z) => this._slopeAt(x, z, null, 2);
            const rodet = stelle.map((_, k) => P.rodungFaktor(orte, punkte[2 * k], punkte[2 * k + 1], hang) === 0);
            mitten.forEach((o, t) => {
                const [an, sonst] = [[], []];
                let [ring, kahl] = [0, 0];
                for (let k = 0; k < stelle.length; k++) {
                    if (mit.nass[k]) continue; // das Wasser trägt keine Fern-Farbe des Walds
                    const [x, z] = [punkte[2 * k], punkte[2 * k + 1]];
                    if (stelle[k] === t) ring++;
                    if (stelle[k] === t && rodet[k]) {
                        an.push(P.rodungBildpaar(mit.teile, ohne.teile, k));
                        if (!(ohne.teile[k * 8 + 6] > 0)) kahl++; // geplant, doch ohne Wald: nichts zu roden
                    } else if (!rodet[k] && Math.hypot(x - o[0], z - o[1]) <= bildM)
                        sonst.push(P.rodungBildpaar(mit.teile, ohne.teile, k));
                }
                const B = { an: an.length ? mw(an) : 0, sonst: sonst.length ? Math.max(...sonst) : 0 };
                Z.bild.je.push(B);
                this._sprosse(
                    "same.kopplung.aufwaerts",
                    2,
                    [
                        { wort: "rodung_bevoelkerung_r", wert: r, richtung: "≥", soll: 0.6, einheit: "zahl" },
                        { wort: "bildpaar_10km_delta_e_tat", wert: B.an, richtung: "≥", soll: 5, einheit: "ΔE" },
                        {
                            wort: "bildpaar_10km_delta_e_sonst_max",
                            wert: B.sonst,
                            richtung: "≤",
                            soll: 1,
                            einheit: "ΔE",
                        },
                    ],
                    Math.round(o[0]) + "," + Math.round(o[1]), // je Ort seine Tat; r gilt über die Einzugsgebiete um den größten
                    {
                        orte: orte.length,
                        kreise: X.length,
                        leuteMax: Math.round(Math.max(...X)),
                        gerodetMax: Math.max(...Y),
                        koepfe: Math.round(P.rodungKoepfe(o[2])),
                        radiusM: Math.round(P.rodungRing(o)[1]),
                        innenM: Math.round(P.rodungRing(o)[0]),
                        ringPunkte: ring,
                        tatPunkte: an.length,
                        tatOhneWald: kahl,
                        sonstPunkte: sonst.length,
                    }
                );
            });
        });
    }
    _tickScatterStreaming(playerPos, deadlineMs) {
        if (!playerPos) return 0;
        // der Ort, an dem die Streu baut (die Streaming Source, `_daseinAuge`) — das Tor des ersten Weltbilds fragt am selben
        // (`_torOrtWeicht`, ankunft2 B1b): eine Referenz, kein gehaltener Wert, sie folgt dem Auge von selbst
        this._streuQuelle = playerPos;
        this._saftmalSprosse();
        this._meerFerneSprosse();
        this._riffSprosse();
        this._rodungSprosse();
        const SC = AnazhRealm.SCATTER;
        const map = this._ensureScatterRegionMap();
        const [pRegX, pRegZ] = this._streuRegionAn(playerPos.x, playerPos.z);
        let work = 0;
        // Finish-first: offene Scheiben-Fortsetzungen zuerst vollenden (Region für Region, kein Stau); steht
        // danach noch eine (Deadline erschöpft), beginnt dieser Frame keine neue.
        // DIE GRENZE DES TAKTS IST SEINE FRIST, NIE EINE ZAHL (ankunft2 9.12., B1b; Unity Manual 2025 backgroundLoadingPriority:
        // die Integration im Haupt-Faden läuft, bis das Budget des Bilds verbraucht ist — Normal 10 ms, unter dem Ladeschirm High
        // 50 ms): mit einer Frist baut der Takt jede Region, deren Würfe da sind, bis die Frist steht; nur der One-Shot ohne Frist
        // (Null-Renderer, Linsen) zählt maxRegionsPerFrame. Bis hier baute jeder Takt EINE Region, auch unter dem Vorhang mit
        // unendlicher Frist: nach dem Sprung 600 −650 (Radeon) lagen die Würfe aller fünf Regionen im Blick bei 0,01 s da, ihre
        // Pässe (je 15–45 ms) liefen in fünf Bildern bei 0,16 · 1,20 · 1,50 · 2,99 · 3,34 s, die Runde ihrer Wartenden noch einmal
        // fünf Bilder bis 3,92 s — die Streu hielt das erste Bild bis 3,8 s.
        const zahl = deadlineMs == null;
        let _sliceFull = false;
        const takt = (this._streuTakt = (this._streuTakt | 0) + 1); // der Nerv unten fragt, wen dieser Takt ging
        for (const reg of map.values()) {
            if (_sliceFull || (zahl && work >= SC.maxRegionsPerFrame)) break;
            if (!reg || !reg._cont) continue;
            reg._takt = takt;
            const wartet = !reg._cont.darts;
            this._scatterRegion(reg.regX, reg.regZ, playerPos, deadlineMs);
            if (wartet && reg._cont && !reg._cont.darts) {
                // DER NERV „STREU-AUFTRAG HÄNGT“ (ankunft2 9.12.): ein Auftrag, der länger fliegt als der Deckel des Vorhangs, hält die
                // Region und mit ihr das Bild — der Faden verlor ihn oder steht. O(1) je wartender Region, still, solange er kommt.
                const C = reg._cont;
                if (!C.gemeldet && AnazhRealm._streuAuftragHaengt(C.flug ? C.flugT0 : null, performance.now()))
                    (C.gemeldet = true), this._bruchMelden(`STREU-AUFTRAG HÄNGT: Region ${reg.regX},${reg.regZ} wartet seit ${Math.round((performance.now() - C.flugT0) / 1000)} s auf die Würfe des Fadens, Deckel ${AnazhRealm.ANKUNFT_VORHANG.deckelS} s (Täter: stamm/vegetation-streu.js _streuFadenSchicken)`); // prettier-ignore
                continue; // sie wartet auf die Würfe des Fadens und hält keinen Takt
            }
            work++;
            if (reg._cont || (Number.isFinite(deadlineMs) && performance.now() > deadlineMs)) _sliceFull = true;
        }
        // DER NERV „STREU LIEGT IN DER FRIST“ (die Ratsche des Schnitts): ließ der Takt eine Region mit Würfen liegen, obwohl seine
        // Frist noch Rest trug, zählt wieder eine Zahl statt der Frist — O(1) nach der Runde, still, solange die Frist die Grenze ist
        let liegen = 0;
        if (!zahl)
            for (const reg of map.values()) if (reg && reg._cont && reg._cont.darts && reg._takt !== takt) liegen++;
        if (AnazhRealm._streuLiegtInFrist(liegen, deadlineMs, performance.now()))
            this._bruchMelden(`STREU LIEGT IN DER FRIST: ${liegen} Regionen mit Würfen blieben liegen, die Frist trug noch ${Number.isFinite(deadlineMs) ? (deadlineMs - performance.now()).toFixed(1) + " ms" : "∞"} (Täter: stamm/vegetation-streu.js _tickScatterStreaming)`); // prettier-ignore
        // (1) fehlende Ring-Regionen generieren (bounded) — nur, wenn im Radius (der Boden ist da,
        // `_streuRegionInReichweite`); W3.3c: mit Deadline (Scheiben-Modus) + nie, wenn eine Fortsetzung den Frame schon füllte.
        // DIE STREU BEGINNT MIT DEM BUCH (K60-2): bei lebender Foundry trägt jede Streu-Art ihr Studio-Asset — vor dem Buch
        // schob jede Zelle auf, und die Region streute ganz, nur um nach dem Buch neu zu streuen (Radeon kalt bis 8 s ab Navigation).
        const _fb = this._foundryEnabled() ? this._foundry : null;
        const _buchKalt = this._foundryEnabled() && !(_fb && _fb.ready && _fb.recipes);
        // DIE REIHE DER REGIONEN (der EINE Rang, w7-rang): die fehlenden in Reichweite der Bahn nach der Zeit bis Bedarf
        // (`_bedarfWeg` ihrer Mitte) — bis w7-rang in Ring-Reihe (dz, dx); beim GT-Tempo trat jede neue Region wartend in den
        // Sichtkegel (streaming.K2, Null-Renderer an main 6eeeb856: Streu 0 von 15).
        // DER RING DER BAHN (w14-strom-tempo): die Regionen um den Spieler UND um seinen Ort am Ende des Vorlaufs (`_bedarfVoraus`,
        // wie der Ring des Bodens) — bis w14-strom-tempo nur um den Spieler: im GT lag die Region, die die Bahn binnen des
        // Vorlaufs erreicht, zwei Regionen voraus und streute erst, als der Spieler die Grenze kreuzte, im Kegel.
        const vb = this._bedarfVoraus(playerPos);
        const [vRegX, vRegZ] = this._streuRegionAn(vb.x, vb.z);
        const neu = [];
        const gesehen = new Set();
        for (const [ax, az] of vRegX !== pRegX || vRegZ !== pRegZ
            ? [
                  [pRegX, pRegZ],
                  [vRegX, vRegZ],
              ]
            : [[pRegX, pRegZ]])
            for (let dz = -SC.ringRegions; dz <= SC.ringRegions && !_buchKalt; dz++)
                for (let dx = -SC.ringRegions; dx <= SC.ringRegions; dx++) {
                    const [rx, rz] = [ax + dx, az + dz];
                    const rk = `${rx},${rz}`;
                    if (gesehen.has(rk)) continue;
                    gesehen.add(rk);
                    const [mx, mz] = this._streuRegionMitte(rx, rz);
                    // vor dem ersten Weltbild nur die Region im Blick (`_blickDerAnkunft`), die übrigen streut der Nachlauf
                    if (
                        !map.has(rk) &&
                        this._streuRegionInReichweite(rx, rz, playerPos, true) &&
                        this._blickDerAnkunft(mx, mz, SC.regionM * Math.SQRT1_2)
                    )
                        neu.push([this._bedarfWeg(mx, mz), rx, rz]);
                }
        neu.sort((a, b) => a[0] - b[0]);
        // DER AUFTRAG IST KEINE ARBEIT (ankunft2 9.12., B1; Unity Manual 2025 backgroundLoadingPriority: der Lade-Faden lädt alle
        // Aufträge zugleich, nur die Integration im Haupt-Faden trägt das Budget, Normal 10 ms je Bild): lebt der Streu-Faden und
        // gilt eine Frist, schickt eine neue Region hier nur ihren Auftrag (`_streuFadenSchicken`) — jede in Reichweite im selben
        // Takt, auch neben einer offenen Scheibe; ihre Plätze baut die Fortsetzung oben, eine je Takt. Bis hier zählte der Auftrag
        // als die Region des Takts (maxRegionsPerFrame 1), und die offene Scheibe der vorigen sperrte ihn: die Regionen im Blick
        // rechneten nacheinander, Auftrag nach Bau.
        const nurAuftrag = deadlineMs != null && this._waldFadenLebt();
        for (const [, rx, rz] of neu) {
            if (!nurAuftrag && (_sliceFull || (zahl && work >= SC.maxRegionsPerFrame))) break;
            this._scatterRegion(rx, rz, playerPos, deadlineMs);
            if (nurAuftrag) continue;
            work++;
            if (Number.isFinite(deadlineMs) && performance.now() > deadlineMs) {
                _sliceFull = true;
                break;
            }
        }
        // (2) ferne Regionen disposen (außerhalb ringRegions+1 um den Spieler und außerhalb des Rings der Bahn)
        // … und außerhalb desselben Rings um den gehaltenen Ort (`_stromHalt`, takt 14; ankunft1): wer fortblickt (die Schau), findet
        // seine Streu stehend. Bis hier räumte die Streu als einziger Abschied nach Abstand ohne ihn — Schau Markt Daetert → 3000
        // −2500 → Markt an der 4496 (7.12. 06:45): bei der Rückkehr fehlten 5 Regionen, die Stufe wald stand erst nach 12,7 s.
        // Band: Epic, UE5 World Partition (Doku) — jede Streaming Source lädt ihre Zellen in DERSELBEN Loading Range (Vorgabe
        // 25 600 cm bei Zellen von 12 800 cm); eine Zelle unter mehreren Quellen trägt den höchsten verlangten Stand
        const disposeR = SC.ringRegions + 1;
        const H = this._stromHalt();
        const [hRegX, hRegZ] = H ? this._streuRegionAn(H.x, H.z) : [NaN, NaN];
        for (const rk of Array.from(map.keys())) {
            const region = map.get(rk);
            if (!region) continue;
            if (Math.abs(region.regX - vRegX) <= SC.ringRegions && Math.abs(region.regZ - vRegZ) <= SC.ringRegions)
                continue;
            if (Math.abs(region.regX - hRegX) <= disposeR && Math.abs(region.regZ - hRegZ) <= disposeR) continue;
            if (Math.abs(region.regX - pRegX) > disposeR || Math.abs(region.regZ - pRegZ) > disposeR) {
                this._disposeScatterRegion(rk);
            }
        }
        // Refill: hat der Wecker eine aufgeschobene Region geweckt (`_scatterRefillPending`, jede ihrer Zusagen kam), baut sie
        // weiter (`_streuRegionWeiter`: ihre Wartenden, dann der Pass bis zum Cap) — die Fortsetzung oben trägt sie über die
        // nächsten Ticks. Bis w4-b-streu warf der Refill sie weg, und Schritt (1) streute sie ganz neu.
        if (this._scatterRefillPending) {
            this._scatterRefillPending = false;
            for (const region of map.values()) {
                if (!region || !region._deferredFoundry || !region._geweckt) continue;
                if (Math.abs(region.regX - pRegX) <= disposeR && Math.abs(region.regZ - pRegZ) <= disposeR)
                    this._streuRegionWeiter(region);
            }
        }
        // (3) Touch→Real: Scatter-Cells im promoteRadius zu echten Bäumen
        // kristallisieren (max 3/Frame — kein Spawn-Spike). Nur die Ring-Region
        // des Spielers walken (die nahen Cells leben dort).
        let promotions = 0;
        const pr2 = SC.promoteM * SC.promoteM;
        // Promotion scannt ALLE Regionen, deren Quadrat den promoteM-Kreis schneidet (max 2×2) — nicht nur
        // die Home-Region, sonst promotet eine Zelle knapp jenseits der Grenze nie. pr2-Filter je Zelle.
        // Anker „baum-D2-Heilung": die Quell-Probe in diag-scatter-lod sucht diesen Block — nie umbenennen.
        const regM = AnazhRealm.SCATTER.regionM;
        const pr = AnazhRealm.SCATTER.promoteM;
        const rx0 = Math.floor((playerPos.x - pr) / regM);
        const rx1 = Math.floor((playerPos.x + pr) / regM);
        const rz0 = Math.floor((playerPos.z - pr) / regM);
        const rz1 = Math.floor((playerPos.z + pr) / regM);
        for (let rX = rx0; rX <= rx1 && promotions < 3; rX++) {
            for (let rZ = rz0; rZ <= rz1 && promotions < 3; rZ++) {
                const region = map.get(`${rX},${rZ}`);
                if (!region || !Array.isArray(region.cells)) continue;
                for (let i = 0; i < region.cells.length && promotions < 3; i++) {
                    const cell = region.cells[i];
                    if (!cell.slots) continue; // schon promoted/freigegeben
                    if (!cell.promotable) continue; // V18.225 — nur die Baum-Schicht kristallisiert
                    const dx = cell.x - playerPos.x;
                    const dz = cell.z - playerPos.z;
                    if (dx * dx + dz * dz <= pr2) {
                        if (this._promoteScatterCell(cell)) promotions++;
                    }
                }
            }
        }
        // Nach-Dünnen: eine Region, gebaut bei höherer Dichte als jetzt gilt, wird dünner re-gestreamt —
        // auch beim reinen Drehen ohne Re-Stream.
        this._tickFoliageThin(playerPos);
        if (this._streuNeuOffen || this._waldWeichtGang) this._tickPflanzenNeu(playerPos);
        // Die Wiese dünnt nie (Kapazität atmet über Ring/LOD/Schatten); der Streu-Thin oben ist der Hebel.
        // Idle-Pass (Chunk-Streaming baut nichts): Merge-Cache der Hotbar-Baupläne vorwärmen → Auswahl/
        // Ghost/Platzieren ohne Hänger. Eins/Tick, nur unter Budget.
        this._tickBlueprintPrebake();
        // GNADENFRIST (18.07.) — der Gruppen-Reaper räumt abgelaufene leere Hüllen (1×/s;
        // headless entsteht nie ein Kandidat — der Leer-Chokepoint reapt dort sofort).
        this._tickArchGruppenReaper(performance.now());
        return work + promotions;
    }

    // Nach-Dünnen: eine Region, deren `builtDensity` deutlich über der geregelten Dichte liegt, wird
    // dünner re-gestreamt. 1 Region/Tick und nur in Budget-Lücken (erst Frame-Zeit, dann nachregeln);
    // negative Rückkopplung konvergiert.
    _tickFoliageThin(playerPos) {
        const st = this.state;
        // Im Studio-Regime dünnt die Streu NIE: der Bau pflanzt voll (fdScale=1), Dünnen baute nur identisch
        // neu. Zweite Wand neben _effectiveFoliageDensity (builtDensity == scale == 1).
        if (typeof this._foundryEnabled === "function" && this._foundryEnabled()) return 0;
        if (st._frameOverBudget) return 0; // erst die Frame-Zeit, dann dünnen (V18.282)
        const map = st.scatterRegions;
        if (!map || map.size === 0 || !playerPos) return 0;
        const scale = this._effectiveFoliageDensity();
        // die NÄCHSTE deutlich-zu-dichte Region finden (Margin 0.12 → kein Thrash am Ziel).
        let bestKey = null,
            bestReg = null,
            bestDist = Infinity;
        for (const [key, region] of map) {
            if (!region || region.builtDensity == null) continue;
            if (region.builtDensity <= scale + 0.12) continue;
            const [rcx, rcz] = this._streuRegionMitte(region.regX, region.regZ);
            const d = (rcx - playerPos.x) ** 2 + (rcz - playerPos.z) ** 2;
            if (d < bestDist) {
                bestDist = d;
                bestKey = key;
                bestReg = region;
            }
        }
        if (!bestReg) return 0;
        const { regX, regZ } = bestReg;
        this._disposeScatterRegion(bestKey);
        this._scatterRegion(regX, regZ, playerPos, performance.now()); // baut im Faden bei der AKTUELLEN (geringeren) Dichte
        return 1;
    }

    // DIE SCHEIBEN DES PFLANZEN-TAUSCHS (A16b, `_pflanzenNeu`): je Bild EINE Streu-Region neu (die nächste zuerst, ihr Bau läuft im
    // Faden) und der alte Wurf der Chunks, deren neuer Wald gesetzt ist, unter der Frist (React Scheduler 2019: frameYieldMs 5)
    _tickPflanzenNeu(playerPos) {
        const st = this.state;
        const frist = performance.now() + 5;
        const O = this._streuNeuOffen;
        const map = st.scatterRegions;
        // das neue Gesetz MUSS ankommen: nie hinter `_frameOverBudget` (an der OMEN stand es dauernd, 11 Regionen blieben alt) — die
        // Scheibe ist EIN Bau zur Zeit, der nächste erst, wenn der vorige im Faden gelandet ist
        const baut = this._streuNeuBaut && map && map.get(this._streuNeuBaut);
        if (O && (!O.size || !map)) this._streuNeuOffen = this._streuNeuBaut = null;
        else if (O && playerPos && !(baut && baut._cont)) {
            let bestKey = null,
                bestDist = Infinity;
            for (const key of O) {
                const r = map.get(key);
                if (!r) {
                    O.delete(key);
                    continue;
                }
                if (r._cont) continue; // sie baut noch — ihr Bau liest schon das neue Buch
                const [mx, mz] = this._streuRegionMitte(r.regX, r.regZ);
                const d = (mx - playerPos.x) ** 2 + (mz - playerPos.z) ** 2;
                if (d < bestDist) {
                    bestDist = d;
                    bestKey = key;
                }
            }
            if (bestKey !== null) {
                const { regX, regZ } = map.get(bestKey);
                O.delete(bestKey);
                this._disposeScatterRegion(bestKey);
                this._scatterRegion(regX, regZ, playerPos, performance.now());
                this._streuNeuBaut = bestKey;
            }
        }
        const G = this._waldWeichtGang;
        if (!G) return;
        const { span } = this._voxelChunkConfig();
        const Q = st.pendingVegSpawns || [];
        const Z = st.scatterCounters;
        for (let gi = 0; gi < G.length && performance.now() < frist; gi++) {
            const g = G[gi];
            // der alte Wurf steht, bis kein neuer Wurf seines Chunks mehr in der Schlange wartet — nie ein Loch
            let wartet = false;
            for (const t of Q) {
                const p = t && t.position;
                if (p && Math.floor(p.x / span) === g.cx && Math.floor(p.z / span) === g.cz) {
                    wartet = true;
                    break;
                }
            }
            if (wartet) continue;
            while (g.i < g.weg.length && performance.now() < frist) {
                const e = g.weg[g.i++];
                if (this.removeArchitecture(e, { still: true }) && Z && e._waldDart === true && Z.tree > 0) Z.tree--;
            }
            if (g.i >= g.weg.length) G.splice(gi--, 1);
        }
        if (!G.length && (!this._waldWeicht || !this._waldWeicht.size)) this._waldWeichtGang = null;
    }

    // Die EINE Wahrnehmungs-Distanz (Screen-Space-Error-LOD, phytogenesis
    // `vLodD = camDist·min(uLodRef/(aH0·instScale),1)`): min(lodRef/visHeight, 1) — ein größerer Baum schaltet später, ein
    // kleiner nie früher als nominal; die Schwellen, gegen die sie misst, legt das Gesetz des Schirms (`_stufenSchirm`). Kein
    // Regler-Term (lod.K5): bis w3v-lod dehnte die Laub-Dichte des Reglers sie bis ×1,3 — unter Last schalteten alle früher,
    // die Stufe folgte der Bildrate. Allein die Ankunft aus der Ferne (`_ankunftsFerne`, B2) streckt sie bis zum ersten Bild.
    _lodPerceptionDistance(rawDist, visHeight) {
        const cfg = AnazhRealm.LOD_DISTANCES;
        if (!cfg) return rawDist;
        // V18.387 — die EINE LIVE-Quelle `state.lodRef` (Gesetz #0): dieselbe Zahl, die die Shader-
        // Blende (`state.lodUniforms.uLodRef`) liest → CPU-LOD-Mitgliedschaft UND das Dither-
        // Crossfade teilen den Referenz-Wert, live ohne Rebuild. Default seedet aus `cfg.lodRef`.
        const cfgRef = cfg.lodRef;
        const lodRef =
            this.state && Number.isFinite(this.state.lodRef) && this.state.lodRef > 0 ? this.state.lodRef : cfgRef;
        const hRaw = Number.isFinite(visHeight) && visHeight > 0 ? visHeight : lodRef;
        // SSE-Stretch UNGEDECKELT wie das Studio (`min(uLodRef/(aH0·_isy),1)`, foundry-core.js): ein großer
        // Baum behält Detail proportional länger; ein Deckel demotet Riesen ~2× zu früh. visStretchMax =
        // Infinity ist bewusst gültig (kein Number.isFinite-Guard — > 0 reicht).
        const stretchMax = cfg.visStretchMax;
        const h = Math.min(hRaw, lodRef * stretchMax);
        const heightFactor = Math.min(lodRef / Math.max(h, 1e-4), 1);
        return rawDist * heightFactor * this._ankunftsFerne();
    }

    // DAS GESETZ DES WECHSELS (lod.K5, `AnazhRealm._wechselGesetz`): eine Stufe gilt ab dem Abstand, an dem ihr Kanten-Versatz
    // zur L0 — der Fehler ihrer Vorlage (LOD_SCHIRM.fehler, je Vorlage gemessen am Bau) mal die Brennweite des Schirms — das Soll
    // von LOD_SCHIRM.px Bildpunkten trägt (kein Haushalt darunter). Jeder Leser fragt es: die Schwellen der Bäume, der
    // Streu und jeder Karten-Art (`_stufenSchirm`, ihre Maske), die Grenzen von Haus, Tor und Ausstattung (`_archStufenGrenzen`,
    // mit `vorlage`). Kein Regler, keine Bildrate. `groesse` ist der Bezug der Zeile (Baum: die Sichthöhe; sonst die Welt-Skala des
    // Eintrags, der Fehler in Metern).
    _wechselAbstand(kind, stufe, groesse, vorlage) {
        return AnazhRealm._wechselGesetz(kind, stufe, groesse, this._schirm().hoehe, vorlage);
    }

    // DIE GRENZEN DER LEIBER (das EINE Stufen-Gesetz für Mensch und Tier): die Grobstufe der Gelenk-Gestalt (Stufe 1) ab dem
    // Abstand ihrer Zeile (LOD_SCHIRM.fehler.koerper|kreatur, die Hysterese `hyst` ihres Ofens — `_gelenkGestalt`; bis 3.12. der
    // Haushalt `ab` der Zeile, 40 und 35 m), das Feld (Stufe 3: die Glieder-Kapseln im Welt-March) jenseits der EINEN Nah-Grenze
    // (`_feldGrenzen`, LOD_SCHIRM.fehler.tier), im Ruhe-Sichtfeld wie jede Stufe (Tempo und Fernglas legen keine um). DER
    // MENSCH DER MENGE (`_menge`) TRÄGT KEIN FELD (menge-voll-3): seine ferne Stufe ist der Satz seiner Siedlung (`_bewohnerSatz`:
    // derselbe Leib-Raum, dieselbe Palette, derselbe Stand und Gang, nur das Netz gröber) — bis hier fiel er unter 64 Bildpunkten
    // (19,8 m am Schirm 1080) in die Kapseln des Welt-March, eine Holzpuppe im Mittel seiner Töne in der Pose seiner Gestalt. Die EINE Wahl liest sie (`_stufeNachGrenzen`), vom EINEN Auge (`_lodAuge`); je Schirm
    // einmal gerechnet. Ohne Zeichenpuffer (der Null-Renderer) trägt die Menge bis zur Nah-Grenze. `zeilen` = der Schirm des Takts
    // (wer je Leib fragt, liest ihn EINMAL je Takt, `_schirm`).
    _gelenkGrenzen(g, zeilen) {
        const z = zeilen !== undefined ? zeilen : this._schirm().hoehe;
        const w = this._schirm().wahl; // Zeilen und Sichtfeld der EINEN Brennweite
        if (g.grenzen && g.grenzenZeilen === z && g.grenzenWahl === w) return g.grenzen;
        const ab = AnazhRealm._wechselGesetz(g.art, 1, 1, z);
        return Object.assign(g, {
            grenzenZeilen: z,
            grenzenWahl: w,
            grenzen: { erste: 0, grenzen: [{ stufe: 1, ab, h: g.hyst }] },
        }).grenzen;
    }
    // die Grenze der Grobstufe eines Leibs in Metern (Gesetz × Größe) — der Takt seines Gangs liest sie (`_creatureAnimDiv`)
    _gelenkAb(gruppe, zeilen) {
        return this._gelenkGrenzen(gruppe.userData._gelenk, zeilen).grenzen[0].ab * (gruppe.scale.x || 1);
    }
    // die Grenzen des Felds je Art (`menge`: der Mensch der Menge, sonst jedes Tier) → { erste, grenzen, ein, aus } — je Art EIN
    // Objekt je Zeichenpuffer (die Epoche des Felds: die gemerkte Wahl, `_stufeGemerkt`, hält, solange es dasselbe ist)
    _feldGrenzen(menge) {
        const z = this._schirm().hoehe;
        const F = this._feldG || (this._feldG = [null, null]);
        const alt = F[menge ? 1 : 0];
        const w = this._schirm().wahl; // Zeilen und Sichtfeld der EINEN Brennweite
        if (alt && alt.z === z && alt.w === w) return alt;
        if (menge) return (F[1] = { erste: 0, grenzen: [], ein: Infinity, aus: Infinity, z, w });
        // die Grenze aus der Zeile des Felds, die Hysterese des Schirms: ein = (1 − h)·ab (diesseits trägt das Studio-Tier), aus =
        // (1 + h)·ab — bis 3.12. fest 64 m (ANALOG_NAH_M) und 10 m dahinter (LOD_SCHIRM.leib.feldHystM), gleich bei welchem Schirm
        const ab = AnazhRealm._wechselGesetz("tier", 3, 1, z);
        const h = AnazhRealm.LOD_SCHIRM.hyst;
        return (F[0] = { erste: 0, grenzen: [{ stufe: 3, ab, h }], ein: ab * (1 - h), aus: ab * (1 + h), z, w });
    }
    // Trägt das Feld am Auge (Stufe 3)? `menge` = die Art des Felds (`_feldGrenzen`), `nah` = er steht diesseits (die Hysterese hält
    // ihn bis `aus`) — die EINE Nah-Grenze für Tier, Mensch und die Fernform der Streu (`_streuFernBahn`).
    _feldTraegt(menge, d, nah) {
        return AnazhRealm._stufeNachGrenzen(d, nah ? 0 : 3, this._feldGrenzen(menge), 1) === 3;
    }
    // DIE GRENZE EINER NAH-ART (die Armlänge der Nah-Streu, die feine Stufe der Nah-Wiese): ihr Haushalt `ab` m um das Auge, ihr
    // Austritt `rand` m dahinter — als Grenze der EINEN Wahl (`_stufeNachGrenzen`: hinein ab `ab`, hinaus jenseits `ab + rand`).
    // Rückgabe: liegt `d` diesseits (die feine Stufe), `war` = sie lag diesseits.
    _nahStufe(ab, rand, d, war) {
        const M = this._nahStufeG || (this._nahStufeG = new Map());
        let G = M.get(ab * 1e3 + rand);
        if (!G)
            M.set(
                ab * 1e3 + rand,
                (G = { erste: 0, grenzen: [{ stufe: 1, ab: ab + rand / 2, h: rand / (2 * ab + rand) }] })
            );
        return AnazhRealm._stufeNachGrenzen(d, war ? 0 : 1, G, 1) === 0;
    }
    // DIE BEDEUTUNG EINES LEIBS (das Stufen-Gesetz: wer den knappen Haushalt der Leiber trägt — die Nah-Wahl der Bewohner, der
    // Tier-Satz, die Fahrer, je `nahLeiber`): seine Größe am Schirm (Größe × Brennweite / Abstand vom Auge, Bildpunkte) mal seine
    // Bewegung (1 + Tempo / LOD_SCHIRM.bewegungMS: wer geht, verliert im Satz die Phasen seines Gangs, wer steht, nichts). Die
    // Bewohner fragen ohne Gang (`_tickBewohner`, stand-lebt): ihr Satz geht den Gang mit, ihr Stand erstarrt in ihm.
    // Die Größe am Schirm fragt sie das Gesetz des Wechsels (`_schirmPx`), nie daneben gerechnet.
    // DER SCHIRM IST DAS BILD (w28-bau-rezept-tuer): wer außer dem Bild steht (seine Körper-Kugel — die Größe als halbe Höhe
    // um die halbe Höhe über dem Fuß `p` — gegen den Blick des Takts, `_frustumCache`), hat am Schirm keine Größe: er zählt
    // `LOD_SCHIRM.ausserBild` und folgt jedem im Bild, unter seinesgleichen nach Größe und Gang. Bis hier wählte die Nah-Wahl
    // nach Abstand und Gang allein: im dichten Dorf des Bau-Rezepts (4,71 Leute je Haus) stand der Zeuge patrizierhaus
    // #946581 2,99 m vor dem Auge bei 40° im Bild (halbes Bildfeld 45,7°) und ging leer aus — die vier Leiber trugen drei,
    // die 1,13 · 2,03 · 2,36 m neben dem Spieler bei 87° · 84° · 52° außer Bild standen.
    _bedeutung(groesse, d, tempo, p) {
        const z = this._schirm().hoehe;
        const b =
            AnazhRealm._schirmPx(groesse, Math.max(d, 0.5), z) *
            (1 + Math.abs(tempo || 0) / AnazhRealm.LOD_SCHIRM.bewegungMS);
        const F = this._frustumCache; // der Blick des Takts (`_loopFrustumCulling`) — vor dem ersten Blick gibt es kein Bild
        if (!F) return b;
        const K = this._bedeutungK || (this._bedeutungK = new THREE.Sphere(new THREE.Vector3(), 0));
        K.center.set(p.x, p.y + groesse, p.z);
        K.radius = groesse;
        return F.intersectsSphere(K) ? b : b * AnazhRealm.LOD_SCHIRM.ausserBild;
    }

    // DIE SCHWELLEN DER BAUM-STUFEN aus dem Gesetz: die Wahrnehmungs-Distanz misst in Bäumen der Referenz-Höhe lodRef, die Schwelle
    // der Stufe k ist ihr Abstand für einen solchen Baum. Geschrieben je Takt nach dem Schirm (`_schirmMessen`), nur wenn er
    // wechselt (Kosten an Änderung); die CPU-Wahl, ihr Band, der Stand-Stempel und die Masken (uLodD0/uLodD1) lesen sie. Dazu die
    // Grenzen der EINEN Wahl (`_stufeNachGrenzen`, `_baumGrenzen`): die Hysterese des Buchs steht in Metern der Wahrnehmungs-Distanz
    // (M, die Membership der Maske), je Grenze ihr Anteil M / Schwelle.
    // DIE BÄNDER AM SCHIRM (die EINE Ableitung der Ferne): Blende (fade, fade0) und Hysterese des Buchs stehen in Metern am Schirm
    // des Solls (LOD_SCHIRM.zeilen) — am Schirm des Spiels tragen sie denselben Maßstab wie die Schwellen (k = Schwelle am Schirm ÷
    // Schwelle am Soll, die Brennweite). Bis hier rückten nur die Schwellen: bei 600 Zeilen stand die L0/L1-Blende ab −0,73 m
    // (12 − 4 − 3,4 m → 6,67 − 4 − 3,4) und überlappte die L1/L2-Blende (ab 3,0 m) — das Paar trug kein Band mehr (gate:foundry-
    // crossfade Z „partner null“, die L1/L2-Gruppe ohne Partner, zwei Geister-Bäume)
    _stufenSchirm() {
        const D = AnazhRealm.LOD_DISTANCES;
        const ref = this.state && this.state.lodRef > 0 ? this.state.lodRef : D.lodRef;
        const h = this._schirm().wahl; // Zeilen und Sichtfeld der EINEN Brennweite
        const B0 = D.buch;
        if (!(h === this._stufenSchirmH && ref === this._stufenSchirmRef && B0 === this._stufenSchirmB)) {
            [this._stufenSchirmH, this._stufenSchirmRef, this._stufenSchirmB] = [h, ref, B0];
            // die EINE Ableitung mit dem Labor (foundry-core `baumBaenderAmAuge`, einheit5): Welt und Studio lesen dieselbe Funktion
            const K = globalThis.__terrainCore;
            if (!K || typeof K.baumBaenderAmAuge !== "function")
                AnazhRealm._kernPflichtBruch("terrain:baumBaenderAmAuge");
            const S = AnazhRealm.LOD_SCHIRM;
            const Z = K.baumBaenderAmAuge(
                S,
                B0,
                ref,
                AnazhRealm._brennweite(this._schirm().hoehe),
                AnazhRealm._brennweite(S.zeilen)
            );
            [D.thresh01, D.thresh12, D.fade, D.fade0, D.hysteresis] = [Z.d0, Z.d1, Z.fade, Z.fade0, Z.hyst];
        }
        const M = D.hysteresis;
        // die Grenzen der Wahl folgen den Schwellen (EINE Quelle): wer sie stellt — das Gesetz des Schirms oder die Linse der Karte
        // (`werkbank licht --laub --karte`, die Stufen jedes Baums auf die Karte) —, stellt die Wahl; bis w8-linsen-blick hielt die Wahl
        // die Grenzen des letzten Schirms, und die Karte des Exemplars erschien nie (licht.K3: Karte und Gestalt 0 Pixel)
        const B = this._baumGrenzen;
        if (B && B.M === M && B.grenzen[0].ab === D.thresh01 && B.grenzen[1].ab === D.thresh12) return;
        // EINE NEUE EPOCHE: die Hysterese der alten Grenzen gilt nicht mehr — die nahen Bäume wählen im nächsten Gang am Abstand
        // (`_tickArchitectureLOD`); bis dahin hielt sie die Fichte aus 8 m auf L0 (die Hysterese 3,4 m über der Schwelle 0,6)
        this._baumEpoche = !!B;
        this._baumGrenzen = {
            erste: 0,
            M,
            grenzen: [D.thresh01, D.thresh12].map((ab, i) => ({ stufe: i + 1, ab, h: M / ab })),
        };
    }

    // Sichthöhe eines Baum-Eintrags = y-Ausdehnung des LOD0-Bauplans × entry.scale. Gecacht je
    // (species, variantIndex) bei scale 1 im Instanz-Feld `this._treeVisHeightCache` (frozen
    // variantSeed → stabil); kein state-Feld → nicht serialisiert.
    _lodTreeVisHeightFor(species, variantIndex, scale) {
        if (!this._treeVisHeightCache) this._treeVisHeightCache = new Map();
        const key = species + "#" + variantIndex;
        let baseH = this._treeVisHeightCache.get(key);
        if (baseH === undefined) {
            baseH = 0;
            const keys = this._buildVariantLODs(species, variantIndex);
            const bpName = keys && keys[0];
            const bp = bpName && this.state.blueprints ? this.state.blueprints[bpName] : null;
            if (bp) {
                const ext = this._compoundVisualExtent(bp);
                baseH = ext && ext.dy > 0 ? ext.dy : 0;
            }
            this._treeVisHeightCache.set(key, baseH);
        }
        const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
        return baseH * s;
    }

    // V18.387 — die Sichthöhe eines bereits gespawnten Architektur-Eintrags
    // (Baum-HISM). Nicht-Baum-Einträge → 0 (der Chooser läuft dann roh).
    _lodTreeVisHeight(entry) {
        if (!entry) return 0;
        const s = Number.isFinite(entry.scale) && entry.scale > 0 ? entry.scale : 1;
        const preset = this._foundryEnabled() ? this._foundryPresetForEntry(entry) : null;
        if (preset && this._foundryPresetIsTree(preset)) return this._foundrySichtHoehe(preset, entry, s);
        if (!entry._lodSpecies || !Number.isFinite(entry._lodVariantIndex)) return 0;
        return this._lodTreeVisHeightFor(entry._lodSpecies, entry._lodVariantIndex, s);
    }

    // DER SCHEITEL EINER KRONE c der Kronen-Karte ([x, z, Radius, Baum], der Schwarm landet auf ihm, luftwasser.K2): die EINE
    // Quelle ist die GEZEICHNETE Krone — der höchste Punkt ihrer Slots (`_slotScheitel`), ob der Baum ein Eintrag ist (seine
    // `instSlots`, nur wenn er im Bild steht: ein kalter Eintrag bestellt nichts) oder eine Streu-Zelle (ihre `slots`, die
    // mit jeder Gestalt der Zelle reisen). NaN = nichts gezeichnet, dort landet keiner. DIE SINGWARTE (leben.tiere.arten S1,
    // GTX 04.12.): bis hier rechnete der Scheitel Fuß + Sichthöhe — die Zahl der Stufen-Masken, (maxY − minY − Schaft-Hub) ×
    // Skala (`_foundryGruppenHoehe`): sie zählt die Wurzel unter dem Fuß mit (Kiefer minY −1,35 × 4,1) und nicht den Sockel der
    // Instanz, Mess-Wald (60, 0): 101 Bäume, der Sänger saß −2,6 bis 21,5 m (Median 10,7) über dem gezeichneten Scheitel.
    _kronenOben(c) {
        const b = c[3];
        if (!b) return NaN;
        if (b.instSlots) return this._archIsRendered(b) ? this._slotScheitel(b.instSlots) : NaN;
        return this._slotScheitel(b.slots);
    }
    // DER GEZEICHNETE SCHEITEL von Instanz-Slots ({ key, slot } der Instanz-Gruppen `archInstanceGroups`): je Slot die Box der
    // Geometrie seiner Gruppe unter seiner Instanz-Matrix (dieselbe Matrix, die die GPU liest) und der Welt-Matrix der Gruppe —
    // die höchste Kante. NaN ohne gezeichneten Slot. Kosten: je Slot eine Box, gerufen je Landung (einmal je Ruhe).
    _slotScheitel(slots) {
        const G = this.state.archInstanceGroups;
        let y = -Infinity;
        if (!G || !slots) return NaN;
        const M = this._slotScheitelM || (this._slotScheitelM = { m: new THREE.Matrix4(), b: new THREE.Box3() });
        for (const ref of slots) {
            const g = G.get(ref.key);
            const geo = g && g.mesh.geometry;
            if (!geo) continue;
            if (!geo.boundingBox) geo.computeBoundingBox();
            g.mesh.getMatrixAt(ref.slot, M.m);
            y = Math.max(y, M.b.copy(geo.boundingBox).applyMatrix4(M.m).applyMatrix4(g.mesh.matrixWorld).max.y);
        }
        return y > -Infinity ? y : NaN;
    }

    // DIE EINE SICHTHÖHE EINES FOUNDRY-BAUMS — die Zahl, die seine Masken lesen: die Höhe der Höhen-Stufe
    // (_foundryBaumHoehe; Template-Höhe × Preset-Welt-Skala) × Instanz-Skala, exakt was die Instanz-Fassade je Slot
    // stempelt (_lodSlotStamp) — für L0, L1 UND das Billboard. Befund 04.10. (Werkbank, Mess-Wiese): die CPU las die
    // Höhe aus dem Grammatik-Bauplan, den _buildVariantLODs bei lebender Foundry nie baut — 190 von 190 Bäumen
    // standen mit Sichthöhe 0, die Stufenwahl lief roh, die Masken mit 17–60 m Sichthöhe: zwischen ~12 und ~25 m stand
    // ein Baum als L1 ALLEIN, deren Maske ihn erst halb einblendet (Birke 15,7 m: Rinde zu 66 % gezeichnet, die L0
    // fehlte) — die gerasterten Geister. null = die Höhe ist (noch) nicht bekannt: KEIN Stufen-Urteil, nie roh.
    _foundrySichtHoehe(preset, entry, scale) {
        const h0 = this._foundryBaumHoehe(preset, entry);
        if (h0 == null) return null;
        return h0 * (Number.isFinite(scale) && scale > 0 ? scale : 1);
    }

    // Die Höhe eines Baum-Körpers (Art · Gestalt · Prägung) aus dem Höhen-Buch (_foundryCacheSet: Körper-Schlüssel
    // der Höhen-Stufe → _foundryGruppenHoehe). Unbekannt: die Höhen-Stufe wird bestellt (der EINE Bestell-Weg
    // _foundryFlattenFor, nah zuerst über die Eintrags-Position) und null kommt zurück — der Aufrufer wartet wie auf
    // ein ladendes Asset. Kann das Studio die Höhen-Stufe nicht bauen, meldet sich das einmal je Körper LAUT. `wer`
    // (optional, K38-N2): ein Wartender { wo, wecke(zusage) } bekommt den EINEN Zug der Höhen-Stufe, in seinem Rang.
    _foundryBaumHoehe(preset, entry, wer) {
        const f = this._foundry;
        const gestalt = f ? this._foundryGestaltFor(entry, preset) : null;
        if (gestalt == null) return null; // Buch kalt
        const stufe = this._foundryHoehenStufe(preset);
        const ovH = this._artifactStudioOv(entry);
        const key = this._foundryKoerperKey(preset, gestalt, stufe, ovH);
        const h0 = f.hoehen ? f.hoehen.get(key) : undefined;
        if (h0 > 0) return h0;
        const bestellt = this._foundryFlattenFor(entry, preset, stufe, true); // ohne d: die Höhe des Kanons (`_augeEinheit` liest sie)
        // bestellt (null): der Zug läuft — der Wartende hängt sich an und hebt seinen Rang (`_foundryZug` im Flug)
        if (bestellt === null && wer) wer.wecke(this._foundryZug(key, preset, gestalt, stufe, ovH, wer.wo));
        if (bestellt === false) {
            if (!f.hoeheFehlt) f.hoeheFehlt = new Set();
            if (!f.hoeheFehlt.has(key)) {
                f.hoeheFehlt.add(key);
                this.log(
                    `Foundry: die Höhen-Stufe ${key} ist nicht baubar — dieser Baum bekommt keine Stufe.`,
                    "ERROR"
                );
            }
        }
        return null;
    }

    // Die Höhen-Stufe eines Baum-Presets: die L1 (sie reist mit jeder L0, der Schatten-Stellvertreter, und trägt
    // jeden Mittel-Baum) — alle Stufen eines Baums stempeln IHRE Höhe (_foundryStufenHoeheAngleichen), sonst
    // trennen L0 und L1 die Rinde nicht mehr exakt (keepL0 XOR keepL1 braucht dasselbe f0 auf beiden).
    _foundryHoehenStufe(preset) {
        return this._foundryDeclaredStage(preset, 1);
    }

    // Eine Stufe eines Baums auf die Höhe h0 seiner Höhen-Stufe stempeln (aH0; aH0L Laub gekappt auf leafVisCap,
    // Rinde == aH0) — VOR dem Flat-Bau, also bevor eine Instanz-Fassade die Vorlage liest. Gemessen 04.10.: L0 und L1
    // derselben Variante wichen je Stufen-Ausdehnung 1–4 % (eiche|15 23,19 / 24,15 m) — im L0/L1-Band ein Lochgitter
    // in der Rinde.
    _foundryStufenHoeheAngleichen(group, h0) {
        const D = AnazhRealm.LOD_DISTANCES;
        const capL = D.leafVisCap;
        for (const ch of group.children) {
            const at = ch.geometry && ch.geometry.attributes;
            if (!at || !at.aH0 || !at.aH0L) continue;
            const fk = ch.material && ch.material.userData ? ch.material.userData.foundryKind : null;
            const fol = fk === "foliage" || fk === "foliageTex" || fk === "grass";
            at.aH0.array.fill(h0);
            at.aH0L.array.fill(fol ? Math.min(h0, capL) : h0);
            at.aH0.needsUpdate = true;
            at.aH0L.needsUpdate = true;
        }
    }

    // DIE STUFE DER KARTEN-ARTEN (Baum, Strauch, Streu, Wagen) — die EINE Wahl (`_stufeNachGrenzen`) über den Schwellen der Maske:
    // MIT Sichthöhe auf der Wahrnehmungs-Distanz (die Maske misst dieselbe, V18.387), ohne roh. Ohne Zustand (Spawn) die Schwelle
    // selbst; liegt die Distanz jenseits ZWEIER Schwellen, springt die Wahl durch (Teleport, rollender Streu-Tick — ein Schritt je
    // Aufruf ließ region-private Fern-Streu für immer auf L0 stehen, 04.10.: 1121 Blumen/Geröll in 85–384 m).
    _chooseLODForDistance(distance, currentLOD, visHeight) {
        if (!AnazhRealm.LOD_DISTANCES) return 0;
        this._stufenSchirm();
        const d =
            Number.isFinite(visHeight) && visHeight > 0 ? this._lodPerceptionDistance(distance, visHeight) : distance;
        const cur = Number.isFinite(currentLOD) ? Math.max(0, Math.min(2, currentLOD | 0)) : undefined;
        const s = AnazhRealm._stufeNachGrenzen(d, cur, this._baumGrenzen, 1);
        // die Ferne der Ankunft vergröbert die Gestalt, nie die Karte unter ihr Pixel (`_karteUnterPixel`, Jeschke 2002)
        return s === 2 && d !== distance && distance < this._karteMindestM(visHeight) ? 1 : s;
    }

    // DER MINDESTABSTAND DER KARTE (roh, m): unter ihm misst ihr Fehler > 1 px (`_karteUnterPixel`) — thresh12 − Hysterese über den
    // Höhenfaktor der Wahrnehmung, OHNE die Ferne der Ankunft. Ohne Sichthöhe der nominale Baum (lodRef)
    _karteMindestM(visHeight) {
        const D = AnazhRealm.LOD_DISTANCES;
        if (!D) return 0;
        this._stufenSchirm();
        const hf = this._lodPerceptionDistance(1, visHeight > 0 ? visHeight : undefined) / this._ankunftsFerne();
        return (D.thresh12 - D.hysteresis) / Math.max(hf, 1e-6);
    }
    // steht dieser Baum diesseits seines Mindestabstands vom Auge der Maske (das Gesetz `_karteUnterPixel` auf der Distanz ohne Ferne)?
    _karteUnterPixelAm(entry) {
        const p = this._lodAuge();
        const D = AnazhRealm.LOD_DISTANCES;
        if (!p || !D || !entry || !entry.position) return false;
        this._stufenSchirm();
        const d = this._stufeAbstand(Math.hypot(entry.position.x - p.x, entry.position.z - p.z));
        const visH = this._lodTreeVisHeight(entry);
        const dn0 = this._lodPerceptionDistance(d, visH > 0 ? visH : undefined) / this._ankunftsFerne();
        return AnazhRealm._karteUnterPixel(dn0, D);
    }

    // Die EINE Varianten-Wahl (ohne Geometrie-Bau): regionSeed → eine von VARIANTS_PER_SPECIES
    // Varianten, damit der Wald source-neutral spawnt (der Render wählt Studio oder grown-Fallback).
    // FNV-1a, die HOHEN Bits (`hash >>> 24`) wählen — die Low-Bits sind mod 2er-Potenz degeneriert.
    // _growTreeBlueprintForSpawn (unten): registrierter Bauplan "grown_<species>_v<variantIndex>"
    // (builtIn, instanced wie baum_eiche); Tag-Wand vor Reuse, schlägt sie an → baum_eiche.
    _treeVariantIndexFor(species, seed) {
        const N = AnazhRealm.VARIANTS_PER_SPECIES;
        const sKey = String(seed || species || "g7-default");
        let hash = 2166136261 >>> 0;
        for (let i = 0; i < sKey.length; i++) hash = ((hash ^ sKey.charCodeAt(i)) * 16777619) >>> 0;
        return (hash >>> 24) % N;
    }
    _growTreeBlueprintForSpawn(species, seed) {
        if (!this.state.blueprints) return null;
        // Varianten-Pool: der regionSeed rastert in EINE von VARIANTS_PER_SPECIES Varianten — die Welt
        // bleibt beschränkt, HISM teilt über Regionen, und ein berührter Baum re-wächst BIT-GENAU aus
        // variantSeed[index] (Voraussetzung der Promotion). Die Zeile der Art: _variantSeedsFor.
        const seeds = this._variantSeedsFor(species);
        if (!seeds) return null;
        // Hash für die VARIANTEN-WAHL — fnv-1a über (species, regionSeed):
        // gleicher regionSeed → gleicher variantIndex (Region trägt EINEN
        // lokalen Stil); verschiedene regionSeeds streuen über N Varianten.
        const variantIndex = this._treeVariantIndexFor(species, seed);
        const cacheKey = `grown_${species}_v${variantIndex}`;
        // Cache-Hit?
        const cached = this.state.blueprints[cacheKey];
        if (cached) {
            // V18.65-Lehre: Touch-Order halten (LRU-Hint, wenn _growTreeRing existiert).
            if (this._growTreeRing) {
                const idx = this._growTreeRing.indexOf(cacheKey);
                if (idx >= 0) {
                    this._growTreeRing.splice(idx, 1);
                    this._growTreeRing.push(cacheKey);
                }
            }
            return cacheKey;
        }
        // Die Spezies moduliert FORM/FARBE, die Materialien (holz+laub) bleiben über alle Arten identisch →
        // Spawn-Affinitäts-Achsen verschieben sich nie. Geometrie aus dem gefrorenen variantSeed:
        // bit-identisch zwischen Erstwachstum und Re-Growth nach Restore (Promotion ohne Sprung).
        const variantSeed = seeds[variantIndex];
        const parts = this._growTreeBlueprint(species, variantSeed, { spawn: true });
        if (!Array.isArray(parts) || parts.length < 4) return null;
        // Variations-Wand: nur UNDEKLARIERTE Achsen strikt (Δ < 0.05); in SPECIES_TAG_VARIATION deklarierte
        // Achsen sind form-begründet erlaubt (z. B. Totholz ohne Laub-Krone). Die Disziplin ist die
        // DEKLARATION, nicht die Schwelle. Referenz-Signatur: die frozen SPECIES_TAG_REFERENCE.
        const refTags =
            (AnazhRealm.SPECIES_TAG_REFERENCE && AnazhRealm.SPECIES_TAG_REFERENCE[species]) ||
            (AnazhRealm.SPECIES_TAG_REFERENCE && AnazhRealm.SPECIES_TAG_REFERENCE.baum_eiche);
        if (refTags) {
            const newTags = this.computeCompoundTags({ parts }) || {};
            const axes = ["lebendig", "dichte", "brennbar", "magieleitung"];
            const variation = (AnazhRealm.SPECIES_TAG_VARIATION && AnazhRealm.SPECIES_TAG_VARIATION[species]) || {};
            for (const a of axes) {
                if (a in variation) continue; // form-begründete Achse → freipass
                const d = Math.abs((newTags[a] || 0) - (refTags[a] || 0));
                if (d > 0.05) return null; // undeklarierte Drift → ablehnen
            }
        }
        // Als Built-In-Bauplan registrieren (HISM-fähig). `_isGrown:true` ist der Snapshot-Anker: echte
        // Built-ins fallen raus (im Code), gewachsene müssen reisen (zur Laufzeit entstanden, referenziert).
        // gen ≥ 6: merge-fähig — steuert NUR den Render-Pfad in _archFlattenBlueprint (zwei merged Leaves
        // statt N Per-Part); bp.parts bleibt → Tags + Re-Growth unverändert. gen < 6: Per-Part-Pfad.
        const genV = typeof this._genVersion === "function" ? this._genVersion() : 1;
        const isMerged = genV >= 6;
        // gen ≥ 7: skeleton-meshed — _archFlattenBlueprint baut aus bp._skeleton (Polylinien + Anchors, aus
        // _lastTreeSkeleton gespiegelt) eine bark-Tube (Flare am Fuß) + eine foliage-cards-Geometrie statt
        // ~75 Primitive. bp.parts bleibt unverändert (Tags stabil).
        const isSkeletonMeshed = genV >= 7 && this._lastTreeSkeleton && Array.isArray(this._lastTreeSkeleton.branches);
        this.state.blueprints[cacheKey] = {
            name: cacheKey,
            etikett: this._gewachsenEtikett(species), // der Name aus der Art, in der Sprache von jetzt
            builtIn: true,
            _isGrown: true,
            _grownSpecies: species,
            // V18.217 — der GEFRORENE variantSeed reist als _grownSeed mit;
            // beim Restore re-wächst die Geometrie BIT-GENAU aus ihm. Plan §2.5:
            // „f(variantSeed) ist das Erbgut — kein Datensatz, eine Funktion".
            _grownSeed: variantSeed,
            // Varianten-Index als Querverweis: die Promotion mappt damit die scatter-instanceId auf den realen
            // Bauplan. Deterministisch aus regionSeed + genVersion.
            _variantIndex: variantIndex,
            _isMerged: isMerged,
            _skeleton: isSkeletonMeshed ? this._lastTreeSkeleton : null,
            instanced: true,
            parts,
        };
        AnazhRealm._etikett(this.state.blueprints[cacheKey]);
        // Skeleton ist eingebaut → den Side-Channel räumen (defensive,
        // nächster Aufruf setzt ihn neu).
        if (isSkeletonMeshed) this._lastTreeSkeleton = null;
        // Ring + architektur-bewusste Eviction: ein gewachsener Bauplan wird NIE evictet, solange eine
        // Architektur ihn als `type` referenziert (sonst Crash beim Streaming-Rebuild). Cap 256 ist Marge.
        if (!this._growTreeRing) this._growTreeRing = [];
        this._growTreeRing.push(cacheKey);
        const CAP = 256;
        let safety = 0;
        while (this._growTreeRing.length > CAP && safety < 1024) {
            safety++;
            const drop = this._growTreeRing.shift();
            if (!drop) break;
            // Architektur-Sieb: ist der Bauplan noch in der Welt aktiv?
            const inUse = this._isGrownBlueprintReferenced(drop);
            if (inUse) {
                // hinten anhängen (LRU-skip), nicht evicten — der Hain steht noch
                this._growTreeRing.push(drop);
                continue;
            }
            if (this.state.blueprints[drop]) delete this.state.blueprints[drop];
        }
        return cacheKey;
    }

    // Eviction-Wand: wird ein gewachsener Bauplan noch von einer Architektur referenziert? O(N) über
    // state.architectures (die kanonische Quelle) — nur bei Cap-Überschreitung, kein Hot-Path.
    _isGrownBlueprintReferenced(grownKey) {
        const archs = this.state && this.state.architectures;
        if (!Array.isArray(archs)) return false;
        for (let i = 0; i < archs.length; i++) {
            if (archs[i] && archs[i].type === grownKey) return true;
        }
        return false;
    }

    _growTreeBlueprint(speciesKey, seed, opts) {
        // Welt-Routing: ab gen >= 5 wächst jede Art mit Rezept-Zeile im Gesetzbuch (_phytoArt) aus dem Kern,
        // davor die Legacy-Form (alte Welten bit-identisch). `opts.spawn`: der Bauplan eines Spawns (sein Wuchs kommt aus dem
        // Wald-Faden, `_wuchsSkelett`).
        if (this._genVersion && this._genVersion() >= 5 && this._phytoArt(speciesKey)) {
            return this._growTreeBlueprintRich(speciesKey, seed, opts);
        }
        return this._growTreeBlueprintLegacy(speciesKey, seed);
    }

    // Phyto-Wuchs-Kern (Port von phytogenesis growTreeNodes): rein, THREE-frei, seed-deterministisch
    // (Zufall nur aus seq()). McMahon: Stammradius folgt aus Höhe+Schlankheit · da Vinci: Querschnitt an
    // jeder Gabel erhalten (cr = area^(1/Δ)) · Apikaldominanz: api>0.62 exkurrent, sonst dekurrent.
    // Ausgabe {segs, leaves, trunkR, height, runMeta}; der Aufrufer gruppiert segs nach runId zu
    // Polylinien. `count`/`leafBudget` sind die Perf-Wand; headless: diag-phyto-tree.
    _phytoGrowSkeleton(P, seq) {
        // Delegator: die Wuchs-Mathematik lebt in der EINEN Quelle phyto-core.js
        // (`globalThis.__phytoCore.growSkeleton`; Main, voxel-worker und Terrain-Portal laden sie). Ohne Kern kein Baum.
        const core = typeof globalThis !== "undefined" && globalThis.__phytoCore;
        if (!core || typeof core.growSkeleton !== "function") return AnazhRealm._kernPflichtBruch("phyto:growSkeleton");
        return core.growSkeleton(P, seq);
    }

    // DIE ART EINER PFLANZE (K24): der Welt-Name → seine Rezept-Zeile der Studio-Tafel (foundry-core PRESETS, SYNCHRON über
    // __terrainCore.PHYTO_PRESETS — nie der async Buch-Stand, lockstep-fest). Die EINE Quelle von Reglern, Phänotyp und
    // Gestalt jedes gewachsenen Baums, Strauchs und Krauts: der gefühlte Baum (Wuchs → Kollision/Silhouette) liest dieselbe
    // Zeile wie der gesehene (buildInstance im Worker). Eine zweite Grammatik im Stamm gibt es nicht mehr. null = keine
    // Pflanze mit Regler-Zeile (Fels, Bauwerk, unbekannter Name).
    _phytoArt(speciesKey) {
        const tc = typeof globalThis !== "undefined" ? globalThis.__terrainCore : null;
        const tab = tc && tc.PHYTO_PRESETS;
        if (!tab) return AnazhRealm._kernPflichtBruch("terrain:PHYTO_PRESETS");
        const id = this._foundryPresetFor(speciesKey);
        const rec = id ? tab[id] : null;
        if (!rec || !rec.s || !Number.isFinite(rec.s.api)) return null;
        const k = rec.kind;
        if (k !== "tree" && k !== "shrub" && k !== "flower" && k !== "fern") return null;
        return { id, rec };
    }

    // Die 5 Regler {api,slim,trop,delta,leaf} einer Art (Werkstatt-Panel, Regrow) — ihre Rezept-Zeile im Gesetzbuch.
    _treeRecipeDials(speciesKey) {
        const art = this._phytoArt(speciesKey);
        if (!art) return null;
        const s = art.rec.s;
        return { api: s.api, slim: s.slim, trop: s.trop, delta: s.delta, leaf: s.leaf };
    }

    // DER PLAN EINES WUCHSES (w4-b-pflanzen): Stufe, Schlüssel, Saat-Hash, Art, Gestalt und Phänotyp eines gewachsenen Bauplans —
    // die EINE Ableitung, aus der der Bauplan (`_growTreeBlueprintRich`) und die Bestellung beim Wald-Faden (`_wuchsBestellen`)
    // lesen. DER WUCHS AM BILD (wuchs1, phyto-core `wuchsAmBild`): der Plan wächst immer den KANON (die volle Form, Stufe 0 von
    // treeParams und Gestalt, EIN Wuchs je Saat) und trägt das Detail `detail` — die Bildhöhe in px, die der Baum am Schirm
    // höchstens trägt (`opts.detail`, sonst das größte Bild der Stufe `opts.lod`: foundry-core `LOD_AUGE.detail`); der Bauplan
    // schneidet daraus den Anfang (`_growTreeBlueprintRich`). `lodLevel` bleibt nur der Name des Fachs und die EINE Naht, an der
    // die Stufe wirklich anders zeichnet (die Karte, `_buildTreeSkeletonLeaves`).
    // ─── DIE ART UND IHR GESETZ (K24) ───
    // Regler, Phänotyp und Bau-Stufe fließen durch die EINE Ableitung `__phytoCore.treeParams` — mit der Phänotyp-Zeile der Art
    // (die Buche ihre glatte graue Rinde, der Karst-Baum seinen Wurzelanlauf), wie der gesehene Baum im Worker. Instanz-Varianz =
    // der Saat-Wurf des Gesetzes (±16 % Höhe, ±0,1 Regler, der Farb-Wurf). opts.recipeDials überschreibt die Regler (Werkstatt →
    // Live-Vorschau). Keine Genom-Krone, keine Neigung, kein Herbst-Ton: der gefühlte Baum trägt nur, was das Gesetz trägt.
    // → { lodLevel, detail, sKey, hash, art, gewachsen, P0, P } · null (keine Pflanze mit Regler-Zeile, eine Gestalt ohne Skelett).
    _wuchsPlan(speciesKey, seed, opts) {
        const lodLevel = opts && Number.isFinite(opts.lod) ? Math.max(0, Math.min(2, opts.lod | 0)) : 0;
        const sKey = String(speciesKey || "baum_eiche") + "|" + String(seed || "g8-default") + "|v5";
        let hash = 2166136261;
        for (let i = 0; i < sKey.length; i++) hash = ((hash ^ sKey.charCodeAt(i)) * 16777619) >>> 0;
        const art = this._phytoArt(speciesKey);
        if (!art) return null;
        const pc = globalThis.__phytoCore;
        if (!pc || typeof pc.treeParams !== "function") return AnazhRealm._kernPflichtBruch("phyto:treeParams");
        const dials = (opts && opts.recipeDials) || art.rec.s;
        // DIE GESTALT (K20): `opts.gestalt` = { g, ov } — der gefühlte Baum IST der gezeichnete: sein Skelett wächst aus
        // derselben Gestalt, wie der Worker sie baut (foundry-core `skelettDerGestalt`: Same g, Strom, Ableitung samt
        // Prägung des Orts, Stufen-Rezept). Ohne Gestalt (Werkstatt, Grammatik-Welt) der Same des Aufrufers.
        const gestalt = opts && opts.gestalt;
        let gewachsen = null;
        if (gestalt) {
            const tc = globalThis.__terrainCore;
            if (!tc || typeof tc.skelettDerGestalt !== "function")
                return AnazhRealm._kernPflichtBruch("terrain:skelettDerGestalt");
            gewachsen = tc.skelettDerGestalt(art.id, gestalt.g, 0, gestalt.ov || null);
            if (!gewachsen) return null;
        }
        // DAS WELT-MASS (K20): der gefühlte Baum wächst mit der Welt-Skala seiner Art, wie der Wald den gesehenen pflanzt
        // (die EINE Template→Welt-Quelle `_foundryWorldScaleMatrix`, dieselbe Zahl wie der Kern `__weltSkalaArt`) — der
        // Stamm, den die Kollision liest, misst das Gesetz des gezeichneten (der Laubbaum den Schirm seiner Krone, die Konifere H/hd).
        const welt = gewachsen ? null : this._foundryWorldScaleMatrix(art.id).elements[0];
        const P0 = gewachsen ? gewachsen.P : pc.treeParams(dials, hash >>> 0, 0, art.rec, welt);
        // Der Kanon des gefühlten Baums (countCap 3 600 Stränge, 480 Blätter füllen die Krone wie die Vorlage; trunkMul=1) — EIN
        // Paar für jedes Detail: die kleinere Form ist sein Anfang, nie ein eigener Wuchs (bis wuchs1 je Stufe 3 600/600/90 und
        // 480/90/8, die Kappe schnitt den Wuchs tiefen-zuerst: die Kiefer-L1 trug 0 % der Äste ihrer L0).
        const P = Object.assign({}, P0, { trunkMul: 1, countCap: 3600, leafBudget: 480 });
        const detail =
            opts && opts.detail > 0
                ? opts.detail
                : AnazhRealm._stufeKern().detail(AnazhRealm.LOD_SCHIRM, "tree", lodLevel);
        // `frei`: der Plan des Samens (keine Gestalt, keine Werkstatt-Regler) — nur er wächst im Wald-Faden; sein Schlüssel im
        // Vorrat (`vorrat`) trägt das Welt-Maß (vor dem Buch liest das Maß die Tafel des Kerns) — keine Stufe: jedes Detail liest
        // denselben Kanon
        const frei = !gestalt && !(opts && opts.recipeDials);
        return { lodLevel, detail, sKey, hash, art, gewachsen, P0, P, frei, vorrat: sKey + "|" + welt };
    }

    // DAS SKELETT EINES PLANS (w4-b-pflanzen, Lehre 14 + 24): der Wuchs aus dem Vorrat des Wald-Fadens (`_wuchsVorrat`, gepackt,
    // phyto-core `wuchsEntpacken`), sonst wächst es hier (phyto-core `growSkeleton` am Strom seines Genoms). Ein Plan des Spawns
    // (`spawn`, `_growTreeBlueprintForSpawn`), der hier wächst, während der Wald-Faden lebt, umging den Faden: die Saat wartet
    // auf ihren Wuchs (`_wuchsFehlt`) — außer im synchronen Pfad (`_vegSpawnImmediate`, die Test-Naht) bricht er laut beim Namen
    // (`_fadenUmgangen`, die Faden-Linse gate:worker-dichte --faden).
    _wuchsSkelett(plan, spawn) {
        const f = plan.frei && this._wuchsVorrat ? this._wuchsVorrat.get(plan.vorrat) : null;
        if (f) return globalThis.__phytoCore.wuchsEntpacken(f);
        if (spawn && plan.frei && this._waldFadenLebt() && !this._vegSpawnImmediate)
            this._fadenUmgangen(`der Wuchs „${plan.sKey}“ (L${plan.lodLevel})`);
        return this._phytoGrowSkeleton(plan.P, this._rollGenome(plan.sKey, "tree-genome").seq("phyto-growth"));
    }

    // DIE BESTELLUNG EINES WUCHSES beim Wald-Faden (w4-b-pflanzen): der Plan (L0 des Spawns) reist als Phänotyp und Zustand des
    // Genom-Stroms (voxel-worker `wuchs`, nah zuerst in der Schlange des Walds), die Antwort landet gepackt per Transfer im Vorrat
    // (`_wuchsVorrat`, Schlüssel = Plan-Schlüssel, Stufe und Welt-Maß) und regt die Welt. → true: der Wuchs steht (oder es gibt keinen —
    // keine Art, eine Gestalt), false: er ist bestellt.
    _wuchsBestellen(speciesKey, seed) {
        const plan = this._wuchsPlan(speciesKey, seed, null);
        if (!plan || !plan.frei) return true;
        const k = plan.vorrat;
        const V = this._wuchsVorrat || (this._wuchsVorrat = new Map());
        if (V.has(k)) return true;
        const flug = this._wuchsFlug || (this._wuchsFlug = new Set());
        if (flug.has(k)) return false;
        flug.add(k);
        const h = this._rollGenome(plan.sKey, "tree-genome").zustand("phyto-growth");
        this._nebenAuftrag("wald", { type: "wuchs", P: plan.P, h, rang: 0 }).then(
            (m) => {
                if (!flug.delete(k)) return; // der Leser wuchs schon ohne ihn (`_wuchsVerbraucht`): kein Vorrat für niemanden
                V.set(k, new Float64Array(m.zahlen));
                this._weltRegt();
            },
            (e) => {
                flug.delete(k);
                this._bruchMelden(`WUCHS: der Wald-Faden wuchs „${k}“ nicht — ${e && e.message ? e.message : e}`, e);
            }
        );
        return false;
    }

    // DER WUCHS IST VERBRAUCHT (w28-funktion-welt-2): eine Baum-Art des Wurfs wuchs an ihrem ersten Leser (`_defaultBlueprints`,
    // einmal je Sitzung) — ihr Wuchs im Vorrat und eine Bestellung im Flug haben keinen Leser mehr und fallen. Bis hier blieb
    // im Vorrat, was die Saat bestellt hatte, bevor der Leser kam, und fehlte, wo der Leser zuerst kam: A gegen A an 2a1a6e1c
    // `_wuchsVorrat` 5 von 14 anders (Birke, Buche, Erle der Wiese). Jede Stufe und jedes Welt-Maß des Plans (`sKey|…`).
    _wuchsVerbraucht(speciesKey, seed) {
        const plan = this._wuchsPlan(speciesKey, seed, null);
        if (!plan) return;
        const vor = plan.sKey + "|";
        for (const M of [this._wuchsVorrat, this._wuchsFlug])
            if (M) for (const k of [...M.keys()]) if (k.startsWith(vor)) M.delete(k);
    }

    // FEHLT DER WUCHS DER SAAT? (w4-b-pflanzen): die Saat des Chunks (cx, cz) wächst Büsche (`SAAT_BUSCH`, je Region EINE Variante:
    // `_treeVariantIndexFor` am Saat-Namen der Region — der Strauch-Teppich des Walds und die Proben, `_forestPlantChunk` ·
    // `_vegetationSampleSpawn`); jeder Bauplan, der noch nicht steht und dessen Wuchs nicht im Vorrat liegt, ist beim Wald-Faden
    // bestellt (`_wuchsBestellen`) — die Saat wartet auf ihn wie der Pflanz-Gang auf seinen Plan. Ohne Faden oder vor der
    // Genese 5 (die Grammatik wächst ohne Kern) wartet nichts. Bis w4-b-pflanzen wuchs der erste Strauch-Teppich jedes Busches im
    // Haupt-Faden (headless kalt bis zum Bild 3 Skelette, 0,14 s `growSkeleton`).
    _wuchsFehlt(cx, cz) {
        if (!this._waldFadenLebt() || !(this._genVersion && this._genVersion() >= 5)) return false;
        const wm = this.state.worldMeta;
        if (!wm) return false;
        const worldSeed = AnazhRealm._saatVon(wm);
        const { span } = this._voxelChunkConfig();
        const R = 256;
        const [r0x, r1x] = [Math.floor((cx * span) / R), Math.floor(((cx + 1) * span) / R)];
        const [r0z, r1z] = [Math.floor((cz * span) / R), Math.floor(((cz + 1) * span) / R)];
        // was schon stand, steht am Stand der Wahrnehmung (das Welt-Maß des Plans, `_studioRenderConfig`) weiter: ohne neuen Plan
        const rc = AnazhRealm._studioRenderConfig || null;
        if (!this._wuchsSteht || this._wuchsStehtVon !== rc) [this._wuchsSteht, this._wuchsStehtVon] = [new Set(), rc];
        let fehlt = false;
        // DIE BAUM-ARTEN DES WURFS (w16-lade-atem): die Affinität der Saat liest die Teile jeder Art des Felds (`FELD_WURF`), und
        // eine Baum-Art wächst erst an ihrem ersten Leser (`_defaultBlueprints`) — ihr Skelett wächst im Wald-Faden, bevor die
        // Saat sie liest (headless kalt: die Saat weckte sie im Lade-Frame, 293 ms `growSkeleton` in EINER Aufgabe)
        const offen = this._builtinWuchsOffen;
        if (offen && offen.size)
            for (const art of AnazhRealm.FELD_WURF)
                if (offen.has(art) && !this._wuchsBestellen(art, offen.get(art))) fehlt = true;
        for (const art of Object.values(AnazhRealm.SAAT_BUSCH)) {
            if (!this._phytoArt(art)) continue;
            const seeds = this._variantSeedsFor(art, true);
            if (!seeds) continue;
            for (let rx = r0x; rx <= r1x; rx++)
                for (let rz = r0z; rz <= r1z; rz++) {
                    const idx = this._treeVariantIndexFor(art, `${worldSeed}|${art}|${rx},${rz}`);
                    const k = art + "|" + seeds[idx];
                    if (this._wuchsSteht.has(k) || this.state.blueprints[`grown_${art}_v${idx}`]) continue;
                    if (this._wuchsBestellen(art, seeds[idx])) this._wuchsSteht.add(k);
                    else fehlt = true;
                }
        }
        return fehlt;
    }

    // DIE GRAMMATIK DER BÄUME: das Rausch-Feld des Wuchses der Welt, im Gedächtnis ihrer Saat (`_saatJe`) — es fällt mit ihr, auf
    // jedem Weg über die Weltgrenze (bis hier ein Feld der Seite, das nur das Laden beim Namen räumte: eine Ziel-Welt ohne Stand
    // wuchs mit der Grammatik der Welt davor). Der Wuchs der Built-ins liest das saat-freie Feld des Konstruktors (`_wuchsRausch`,
    // bau-vorlagen `_defaultBlueprints`). Leser: `_growTreeBlueprintRich`, `_growTreeBlueprintLegacy`, die Kronen-Hebung des Himmels.
    _baumGrammatik() {
        return (
            this._wuchsRausch ||
            AnazhRealm._saatJe(this, "baum.grammatik", (s) => new SimplexNoise(s + "-veg-grammatik"))
        );
    }

    _growTreeBlueprintRich(speciesKey, seed, opts) {
        const n = this._baumGrammatik();
        // der Plan (Stufe, Schlüssel, Hash, Art, Gestalt, Phänotyp) aus der EINEN Ableitung (`_wuchsPlan`)
        const plan = this._wuchsPlan(speciesKey, seed, opts);
        if (!plan) return null;
        const { lodLevel, detail, hash, art, gewachsen, P0 } = plan;
        // DER WUCHS AM BILD (phyto-core `wuchsAnfang` · `blattAmBild` · `wuchsReihe` · `blattReihe` · `bahnAmBild`): jeder Teil
        // steht, solange sein Bild am Detail `detail` ≥ 1 px trägt, jede Auswahl ein Anfang der EINEN Reihenfolge — die Form bei kleinem d ist ein Anfang
        // der Form bei großem d (dieselben Äste an derselben Stelle), der Kanon (d = Infinity) Byte für Byte die alte L0.
        const PC = globalThis.__phytoCore;
        if (!PC || typeof PC.wuchsAnfang !== "function") return AnazhRealm._kernPflichtBruch("phyto:wuchsAnfang");
        let step = 0;
        const r01 = () => {
            step++;
            const v = n.noise2D((hash >>> 0) * 0.0137 + step * 17.31, step * 7.79 - (hash >>> 8) * 0.0083);
            return (v + 1) * 0.5;
        };
        const lerp = (a, b, t) => a + (b - a) * t;
        // Die Größenklasse ist ein abgeleitetes Etikett der Ableitung (nur baum_*: Sträucher und Kräuter SIND klein).
        const isTreeSpecies = String(speciesKey || "").startsWith("baum_");
        let sizeClass;
        if (!isTreeSpecies) sizeClass = "normal";
        else if (P0.barkType === "sequoia" || P0.height >= 18) sizeClass = "gigant";
        else if (P0.height >= 9) sizeClass = "gross";
        else sizeClass = "normal";
        const parts = [];
        // Skeleton-Container: flacher Branch-Pool (Polylinien-Punkte + Level + isTrunk), Foliage-Anker und
        // Welt-Höhe für die Flex-Berechnung; nach dem Bau in `_lastTreeSkeleton` gespiegelt.
        const totalH = P0.height;
        // Das Laub der Art aus dem Gesetz: Nadel oder Blatt (der Phänotyp), kahl das Totholz, das Blatt-Maß der Stufe.
        const laub = { kind: P0.tot ? "none" : P0.conifer ? "needleSpray" : "leafCluster", size: P0.leafSize };
        const skeleton = {
            species: speciesKey,
            art: art.id,
            laub,
            totalH,
            branches: [], // [{ points: [{x,y,z,r}, ...], level: int, isTrunk: bool }]
            anchors: [], // [{x,y,z}]
            // Der Wurzelanlauf aus dem Gesetz (P.flare, der Phänotyp der Art — die Studio-Gestalt liest dieselbe Größe);
            // die Rippen sind ein Maß der Werkstatt-Röhre (der Stamm des Studios ist glatt). Die Hand-Zeile je Art
            // (SPECIES_TREE_PARAMS.flare) und ihr stiller Ersatz DEFAULT_TREE_FLARE sind gefallen (K24-N1).
            flareAmp: P0.flare,
            flareLobes: AnazhRealm.STAMM_RIPPEN,
            // die Blatt-Form der Art (Superformel des Phänotyps) — die Klingen der Werkstatt lesen sie wie das Studio
            leafShape: P0.leafShape,
            // das Fach der Stufe reist in den Skeleton — seine EINE Naht: die Karte (`_buildTreeSkeletonLeaves`); das Detail,
            // aus dem der Bauplan wuchs, daneben (px Bildhöhe, Infinity = der Kanon)
            lodLevel: lodLevel,
            detail: detail,
        };
        // emitCylinderBetween: die EINE Stelle, die eine Segment-Kante zu einem holz-Zylinder-
        // Part macht (Trunk/Äste/Buttress teilen sie). Tag-neutral (material "holz").
        const emitCylinderBetween = (a, b, segments) => {
            const mx = (a.x + b.x) * 0.5;
            const my = (a.y + b.y) * 0.5;
            const mz = (a.z + b.z) * 0.5;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dz = b.z - a.z;
            const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (!(len > 0.001)) return;
            const r = Math.max(0.04, (a.r + b.r) * 0.5);
            const horizLen = Math.sqrt(dx * dx + dz * dz);
            const pitch = Math.atan2(horizLen, dy); // 0 = aufrecht, π/2 = waagrecht
            const yaw = Math.atan2(dx, dz);
            parts.push({
                shape: "cylinder",
                material: "holz",
                position: { x: mx, y: my, z: mz },
                size: { x: r * 2, y: len, z: r * 2 },
                rotation: { y: yaw, z: pitch },
                segments: segments || 5,
            });
        };
        // Stamm + Äste wachsen aus den GESETZEN (McMahon H→D · da Vinci r^Δ · Apikaldominanz): der Phyto-Kern
        // (_phytoGrowSkeleton) ist die EINE Wuchs-Quelle, P die EINE Ableitung (`_wuchsPlan`). Eigener Sub-Strom `genome.seq`
        // (unabhängig von r01). Ausgänge: parts[] (cylinder holz + sphere laub, Tags frozen) + `_lastTreeSkeleton`.
        // die Gestalt trägt ihr gewachsenes Skelett (der Strom des Workers), sonst kommt es aus dem Vorrat des Wald-Fadens oder
        // wächst hier aus dem Samen (`_wuchsSkelett`)
        const phyto = gewachsen ? gewachsen.nodes : this._wuchsSkelett(plan, !!(opts && opts.spawn));
        const trunkBaseR = phyto.trunkR;
        // Trunk-Kette = run 0 + die durchgehende Lead-Nachkommen-Kette. Der Wuchs ist tiefen-zuerst mit dem
        // Lead als children[0] → countCap beschneidet nur Seiten-Äste, NIE die Stammhöhe.
        const runMeta = phyto.runMeta;
        const isTrunkRun = {};
        for (const rid in runMeta) {
            const m = runMeta[rid];
            isTrunkRun[rid] = m.parentRun < 0 || (m.isLead && isTrunkRun[m.parentRun] === true);
        }
        // Segmente nach runId zu Polylinien gruppieren (der Card-/Tube-Builder liest Polylinien).
        const runPolys = {};
        for (const s of phyto.segs) {
            let poly = runPolys[s.runId];
            if (!poly) {
                poly = runPolys[s.runId] = {
                    points: [{ x: s.p0[0], y: s.p0[1], z: s.p0[2], r: s.r0 }],
                    depth: s.depth,
                };
            }
            poly.points.push({ x: s.p1[0], y: s.p1[1], z: s.p1[2], r: s.r1 });
        }
        // DER HORST (w28-strauch-gestalt): das Holz, das am Boden steht — der Kreis um die Füße der Wurzel-Läufe (jeder Lauf ohne
        // Eltern: der Stamm des Baums, jeder basale Trieb des Strauchs; Abstand des Fußes + sein Radius), so hoch wie ihre Ketten
        // (Wurzel-Lauf + Leittrieb-Nachkommen, `isTrunkRun`) stehen. Der Strauch fühlt sich daran (`_baumGestaltTeile`): hart ist
        // sein Holz am Boden, durch Laub und Ruten streift der Leib.
        let horstR = 0,
            horstH = 0;
        for (const rid in runPolys) {
            if (!isTrunkRun[rid]) continue;
            const pts = runPolys[rid].points;
            if (runMeta[rid].parentRun < 0) horstR = Math.max(horstR, Math.hypot(pts[0].x, pts[0].z) + pts[0].r);
            for (const p of pts) horstH = Math.max(horstH, p.y);
        }
        skeleton.horst = { r: horstR, h: horstH };
        // Die Trunk-Kette als EINE Skeleton-Branch (wie der alte Stamm) + trunkPts für die
        // Downstream-Leser (Foot-Flare/Buttress).
        const trunkPts = [];
        const trunkRunIds = Object.keys(runPolys)
            .filter((rid) => isTrunkRun[rid])
            .map(Number)
            .sort((a, b) => a - b);
        for (const rid of trunkRunIds) {
            const pts = runPolys[rid].points;
            for (let i = 0; i < pts.length; i++) {
                if (trunkPts.length && i === 0) continue; // der geteilte Naht-Punkt nicht doppeln
                trunkPts.push(pts[i]);
            }
        }
        if (trunkPts.length < 2) {
            trunkPts.length = 0;
            trunkPts.push({ x: 0, y: 0, z: 0, r: trunkBaseR }, { x: 0, y: totalH, z: 0, r: trunkBaseR * 0.2 });
        }
        // DIE BAHN DES STAMMS AM BILD (ein Zylinder-Part je Kante): es bleibt jeder Punkt, der mehr als 1 px Versatz trägt
        // (`bahnAmBild`, Toleranz = Baumhöhe ÷ Detail; der Kanon trägt alle) — bis wuchs1 je Stufe jeder 3. Punkt (L1) und
        // drei Kanten (L2), gleich wie groß der Baum im Bild stand.
        // die Höhe, an der das Detail misst (d = die Bildhöhe des Baums): Stamm, Bahn, Äste und Blätter lesen dieselbe
        const hBild = trunkPts.reduce((h, p) => Math.max(h, p.y), totalH);
        if (detail < Infinity && trunkPts.length > 2) {
            const dec = PC.bahnAmBild(trunkPts, hBild / detail);
            trunkPts.length = 0;
            for (const pt of dec) trunkPts.push(pt);
        }
        skeleton.branches.push({
            points: trunkPts.map((p) => ({ x: p.x, y: p.y, z: p.z, r: p.r })),
            level: 0,
            isTrunk: true,
        });
        // Trunk-Zylinder-Parts (immer voll — der Stamm ist die tragende Form). branchPartCount
        // trägt über in die Ast-Konvertierung (Span 2), damit MAX_BRANCH_PARTS gesamt cappt.
        let branchPartCount = 0;
        for (let i = 1; i < trunkPts.length; i++) {
            emitCylinderBetween(trunkPts[i - 1], trunkPts[i], 6);
            branchPartCount++;
        }

        // ─── BAUM-FUSS / WURZELANLAUF ───
        // Flache, moos-grüne Disk (y-gequetschte sphere) bindet den Stamm an den Voxel-Boden. laub-Material
        // + gleiche Shape/Material-Combo wie der Foliage-Anker → computeCompoundTags (MAX) bleibt invariant.
        const flareR = trunkBaseR * 2.2 * lerp(0.85, 1.15, r01());
        const flareH = trunkBaseR * 0.5;
        // Mossy-Tönung — ein gedämpftes Grün das mit dem Foliage-Color
        // gleitet (Krone gibt den Wald-Ton, der Sockel folgt sanft).
        const flareTint = (P0.leafCol & 0x7f7f7f) | 0x1a1a1a; // gedämpfte Version der Laub-Farbe des Gesetzes
        parts.push({
            shape: "sphere",
            material: "laub",
            color: flareTint,
            position: { x: 0, y: flareH * 0.4, z: 0 },
            size: { x: flareR * 2, y: flareH * 1.6, z: flareR * 2 },
        });
        // Brettwurzeln nur am GIGANT: N strebende holz-Zylinder am Fuß (gleiche Form+Material wie der Stamm
        // → Tags bit-identisch). Niedrig + auswärts angewinkelt, damit der Knick-Richter sie nicht prüft.
        if (sizeClass === "gigant" && trunkBaseR > 0.001) {
            const nButt = 5 + Math.floor(r01() * 3); // 5-7 Brettwurzeln
            const buttH = totalH * (0.05 + r01() * 0.04); // niedriger Anlauf
            const outR = trunkBaseR * (1.8 + r01() * 0.8);
            for (let b = 0; b < nButt; b++) {
                const th = (b / nButt) * Math.PI * 2 + r01() * 0.3;
                const baseP = { x: Math.cos(th) * outR, y: 0, z: Math.sin(th) * outR, r: trunkBaseR * 0.5 };
                const topP = {
                    x: Math.cos(th) * trunkBaseR * 0.6,
                    y: buttH,
                    z: Math.sin(th) * trunkBaseR * 0.6,
                    r: trunkBaseR * 0.85,
                };
                emitCylinderBetween(baseP, topP, 5);
                skeleton.branches.push({
                    points: [baseP, topP].map((p) => ({ x: p.x, y: p.y, z: p.z, r: p.r })),
                    level: 0,
                    isTrunk: false,
                });
            }
        }

        // DAS NEUE KLEID K1 — die SEITEN-ÄSTE + FOLIAGE-ANKER aus dem Phyto-Wuchs (Span 2).
        // Die alte collectTips/growBranch/crownEnvelope-Rekursion ist der Phyto-Kern (K0)
        // geworden; hier wird sein Ergebnis in die zwei kanonischen Ausgänge konvertiert.
        const sizeCapBoost = sizeClass === "gigant" ? 1.5 : sizeClass === "gross" ? 1.2 : 1;
        const foliageAnchors = [];
        // Die Seiten-Äste in der EINEN Reihenfolge (`wuchsReihe`): nach START-DICKE (der Querschnitt trägt den Teilbaum, die
        // tragende Struktur zuerst), nie dicker als ihr Träger — jeder Anfang ist geschlossen, jeder größere enthält ihn.
        const laeufe = Object.keys(runPolys)
            .filter((rid) => !isTrunkRun[rid])
            .map((rid) => {
                const pr = runMeta[rid].parentRun;
                return {
                    id: rid,
                    w: runPolys[rid].points[0] ? runPolys[rid].points[0].r : 0,
                    eltern: pr < 0 || isTrunkRun[pr] ? null : String(pr),
                };
            });
        const nonTrunk = PC.wuchsReihe(laeufe).map((rid) => runPolys[rid]);
        // DER FEHLER AM BILD (wuchs2, phyto-core `wuchsAnfang`): am Detail steht jeder Ast, dessen Durchmesser am Fuß ≥ 1 px trägt
        // (Karis 2021, Nanite: Fehler < 1 px) — der Kanon (72 × sizeCapBoost, die volle Form) ist die Obergrenze; die Astteile
        // (Zylinder, die Tag- und Rückfall-Form) folgen demselben Anteil. Bis wuchs2 der Anteil (d ÷ 1916)² auch über dem Pixel.
        const KANON_AESTE = Math.round(72 * sizeCapBoost);
        const MAX_SKELETON_BRANCHES =
            detail < Infinity ? Math.min(KANON_AESTE, PC.wuchsAnfang(laeufe, detail, hBild)) : KANON_AESTE;
        const MAX_BRANCH_PARTS = Math.max(1, Math.round(44 * sizeCapBoost * (MAX_SKELETON_BRANCHES / KANON_AESTE)));
        for (let bi = 0; bi < nonTrunk.length && bi < MAX_SKELETON_BRANCHES; bi++) {
            const poly = nonTrunk[bi];
            // Skeleton-Branch (Tube-Builder liest die volle Polylinie; die Tubes mergen zu
            // EINER Geometrie pro Template → kein Draw-Call-Sprung, V18.214-Muster).
            skeleton.branches.push({
                points: poly.points.map((pt) => ({ x: pt.x, y: pt.y, z: pt.z, r: pt.r })),
                level: Math.max(1, Math.min(3, poly.depth)),
                isTrunk: false,
            });
            // Zylinder-Parts (die Tag-tragende + fallback-Geometrie) — separat gecappt.
            for (let i = 1; i < poly.points.length && branchPartCount < MAX_BRANCH_PARTS; i++) {
                emitCylinderBetween(poly.points[i - 1], poly.points[i], 4);
                branchPartCount++;
            }
        }
        // Foliage-Anker aus den PHYTO-BLÄTTERN — ihre Positionen (aus der gesetz-wahren
        // Verzweigung) treiben die Cards; das IST der K1-Gewinn (Laub sitzt, wo das Gesetz es
        // wachsen ließ, nicht auf geratenen Ankern). Am Detail trägt der Baum jedes Blatt, dessen Maß ≥ 1 px trägt; erst darunter
        // den Anfang der EINEN Blatt-Reihe (`blattReihe`: über die ganze Krone gestreut, jeder größere Anfang enthält ihn), jedes
        // Blatt um √(Kanon ÷ Zahl) größer — die Fläche der Krone bleibt (phyto-core `blattAmBild`, Cook & Halstead 2007). Bis
        // wuchs1 trug die L1 90 eigene Blätter der Kappe, bis wuchs2 den Anteil (d ÷ 1916)² auch über dem Pixel.
        const blattN = phyto.leaves.length;
        const blattMass = blattN ? phyto.leaves.map((l) => l.scale).sort((a, b) => a - b)[blattN >> 1] : 0;
        const amBild = blattN ? PC.blattAmBild(blattN, blattMass, detail, hBild) : { zahl: 0, k: 1 };
        const blattZahl = amBild.zahl;
        const blattK = amBild.k;
        if (laub.kind !== "none") {
            // Die Phyto-Blätter tragen (pos/dir/up/scale/needle/phase — phase dreht die Karte) — daraus baut
            // `__phytoCore.buildFoliageQuads` die Krone.
            const wahl =
                blattZahl < blattN
                    ? PC.blattReihe(blattN)
                          .slice(0, blattZahl)
                          .sort((a, b) => a - b)
                    : null;
            const phytoLeaves = [];
            for (let i = 0; i < (wahl ? wahl.length : blattN); i++) {
                const l = phyto.leaves[wahl ? wahl[i] : i];
                foliageAnchors.push({ x: l.pos[0], y: l.pos[1], z: l.pos[2] });
                phytoLeaves.push({
                    pos: [l.pos[0], l.pos[1], l.pos[2]],
                    dir: [l.dir[0], l.dir[1], l.dir[2]],
                    up: l.up ? [l.up[0], l.up[1], l.up[2]] : [0, 1, 0],
                    scale: wahl ? l.scale * blattK : l.scale,
                    needle: !!l.needle,
                    phase: l.phase,
                });
            }
            skeleton.phytoLeaves = phytoLeaves;
            if (!foliageAnchors.length) {
                const top = trunkPts[trunkPts.length - 1];
                foliageAnchors.push({ x: top.x, y: totalH * 0.85, z: top.z });
            }
        }
        // ─── LAUB AN DEN ANKERN (§3.4) ───
        // Farbe und Maß aus dem Gesetz: die Rinde der Art (P.barkA/barkB, ihr Phänotyp), das Laub ihr Farb-Wurf (P.leafCol,
        // der r128-Wurf des Gesetzes), das Blatt-Maß der Stufe (P.leafSize) — derselbe Ton wie der gesehene Baum.
        skeleton.barkA = P0.barkA;
        skeleton.barkB = P0.barkB;
        const laubColor = P0.leafCol;
        // Die Laub-Bälle am Detail (der Kanon 35 × sizeCapBoost, derselbe Anteil wie die Blätter am Bild; bis wuchs1 je Stufe
        // 35/4/1): EIN Laub-Ball je Anker-Probe, mehr Anker als das Limit → gleichmäßig jedes step-te samplen (kein Sektor-Bias);
        // jeder Ball im Maß seiner Blätter (blattK).
        const MAX_FOLIAGE_PARTS = Math.max(1, Math.round(35 * sizeCapBoost * (blattN ? blattZahl / blattN : 1)));
        const anchorStep = Math.max(1, Math.floor(foliageAnchors.length / Math.max(1, MAX_FOLIAGE_PARTS)));
        let foliageEmitted = 0;
        if (laub.kind !== "none") {
            for (let ai = 0; ai < foliageAnchors.length && foliageEmitted < MAX_FOLIAGE_PARTS; ai += anchorStep) {
                const a = foliageAnchors[ai];
                const lR = laub.size * blattK * lerp(0.75, 1.1, r01());
                // Nadel: y-gestreckte sphere (Nadel-Optik) · Blatt: kompakter Laub-Knäul — kein neuer Shape-Typ, die
                // Tags bleiben neutral.
                const nadel = laub.kind === "needleSpray";
                parts.push({
                    shape: "sphere",
                    material: "laub",
                    color: laubColor,
                    position: { x: a.x, y: a.y, z: a.z },
                    size: nadel
                        ? { x: lR * 1.5, y: lR * 1.9, z: lR * 1.5 }
                        : { x: lR * 2.0, y: lR * 1.45, z: lR * 2.0 },
                });
                foliageEmitted++;
            }
        }
        // Die foliageAnchors sind die echten Card-Anker: ins Skeleton kopieren — _buildTreeFoliageCardGeometry
        // baut daraus card{cross} je Anchor mit normalBend zur Kronen-Sphere.
        skeleton.anchors = foliageAnchors.map((a) => ({ x: a.x, y: a.y, z: a.z }));
        skeleton.foliageColor = laubColor;
        skeleton.sizeClass = sizeClass;
        // Side-Channel: der Aufrufer (\`_growTreeBlueprintForSpawn\`,
        // \`_loadStateRestoreGrownBlueprints\`) liest das direkt nach dem Aufruf.
        this._lastTreeSkeleton = skeleton;
        return parts;
    }

    _growTreeBlueprintLegacy(speciesKey, seed) {
        // Die SPEZIES geht in den Seed-Hash (Determinismus je Art) UND in die Form-Modulation (Tanne konisch
        // + dunkel, Birke schmal + hell, Eiche breit + warm-grün). Materialien bleiben holz+laub (Tags fest).
        const sKey = String(speciesKey || "baum_eiche") + "|" + String(seed || "g7-default");
        let hash = 2166136261;
        for (let i = 0; i < sKey.length; i++) hash = ((hash ^ sKey.charCodeAt(i)) * 16777619) >>> 0;
        // Lazy-Init Noise-Stream
        const n = this._baumGrammatik();
        // Deterministische [0, 1)-RNG je seed: SimplexNoise mit hash als x und step-Zähler als y (eigene
        // Sequenz pro seed, unabhängig von der Position).
        let step = 0;
        const r01 = () => {
            step++;
            const v = n.noise2D((hash >>> 0) * 0.0137 + step * 17.31, step * 7.79 - (hash >>> 8) * 0.0083);
            return (v + 1) * 0.5;
        };
        const lerp = (a, b, t) => a + (b - a) * t;
        const parts = [];
        // Spezies-Profil: je Art ein Form-Modulations-Block (Stamm-Aspect, Kronen-Farbe, Astzahl/-Form) als
        // Multiplier auf die base-Ranges. Default = Eiche.
        const SPECIES_PROFILE = {
            baum_eiche: {
                trunkMul: 1.0,
                trunkR: 1.0,
                crownColor: 0x4a8a3a,
                crownScale: 1.0,
                astExtra: 1,
                taperBase: 0.65,
            },
            baum_kiefer: {
                trunkMul: 1.15,
                trunkR: 0.85,
                crownColor: 0x3a6b3a,
                crownScale: 0.75,
                astExtra: 0,
                taperBase: 0.78,
            },
            baum_birke: {
                trunkMul: 1.1,
                trunkR: 0.65,
                crownColor: 0x7ab86a,
                crownScale: 0.8,
                astExtra: 0,
                taperBase: 0.72,
            },
            baum_erle: {
                trunkMul: 0.95,
                trunkR: 0.95,
                crownColor: 0x5a8c4a,
                crownScale: 0.95,
                astExtra: 1,
                taperBase: 0.68,
            },
            baum_buche: {
                trunkMul: 1.05,
                trunkR: 1.05,
                crownColor: 0x6a9a4a,
                crownScale: 1.05,
                astExtra: 1,
                taperBase: 0.65,
            },
            baum_tanne: {
                trunkMul: 1.25,
                trunkR: 0.7,
                crownColor: 0x2c5a2c,
                crownScale: 0.7,
                astExtra: -1,
                taperBase: 0.82,
            },
        };
        const prof = SPECIES_PROFILE[speciesKey] || SPECIES_PROFILE.baum_eiche;
        // STAMM — 3 Segmente, wander + taper, spezies-moduliert.
        const stammHoehe = lerp(3.5, 5.5, r01()) * prof.trunkMul;
        const stammRadius = lerp(0.5, 0.85, r01()) * prof.trunkR;
        const taperRate = lerp(prof.taperBase, prof.taperBase + 0.15, r01()); // pro Spezies eigenes Taper-Profil
        const wanderJitter = lerp(0.04, 0.18, r01()); // wie sehr der Stamm wandert
        let trunkX = 0,
            trunkZ = 0;
        let trunkY = 0;
        let trunkR = stammRadius;
        const segH = stammHoehe / 3;
        for (let i = 0; i < 3; i++) {
            const segCenterY = trunkY + segH * 0.5;
            parts.push({
                shape: "cylinder",
                material: "holz",
                position: { x: trunkX, y: segCenterY, z: trunkZ },
                size: { x: trunkR * 2, y: segH, z: trunkR * 2 },
                segments: 6,
            });
            // wander für nächstes Segment
            trunkX += (r01() - 0.5) * wanderJitter * segH;
            trunkZ += (r01() - 0.5) * wanderJitter * segH;
            trunkY += segH;
            trunkR *= taperRate; // taper
        }
        // WHORL-ÄSTE — Astzahl + Länge spezies-moduliert (Tanne hat weniger,
        // dichte sich-überlappende Äste; Eiche/Buche haben mehr, weiter
        // ausladende Äste).
        const astCount = Math.max(2, 3 + prof.astExtra + Math.floor(r01() * 2));
        const astLen = lerp(1.4, 2.4, r01()) * prof.crownScale;
        const astRadius = lerp(0.18, 0.32, r01());
        const astBaseY = trunkY * 0.6; // mittlere Höhe des Stammes
        // Ende-Positionen für Ebene-2-Krone speichern
        const astEnds = [];
        for (let a = 0; a < astCount; a++) {
            const phi = (a / astCount) * Math.PI * 2 + r01() * 0.4; // Whorl-Anordnung + jitter
            const tilt = lerp(0.6, 1.1, r01()); // Neigungs-Winkel der Achse
            const tipX = Math.cos(phi) * astLen * Math.sin(tilt);
            const tipZ = Math.sin(phi) * astLen * Math.sin(tilt);
            const tipY = astBaseY + astLen * Math.cos(tilt) * 0.6;
            const midX = tipX * 0.5;
            const midZ = tipZ * 0.5;
            const midY = (astBaseY + tipY) * 0.5;
            parts.push({
                shape: "cylinder",
                material: "holz",
                position: { x: trunkX + midX, y: midY, z: trunkZ + midZ },
                size: { x: astRadius * 2, y: astLen, z: astRadius * 2 },
                // rotation aus Phi+Tilt: rotation.z (+ rotation.y) kippt den cylinder so, dass seine y-Achse entlang
                // des Ast-Vektors liegt.
                rotation: {
                    z: tilt,
                    y: phi,
                },
                segments: 5,
            });
            astEnds.push({ x: trunkX + tipX, y: tipY, z: trunkZ + tipZ });
        }
        // KRONE — Laub-Ellipsoide NUR an Ebene-2-Enden (1–2 je Ast, Größe deterministisch variiert);
        // die Spezies moduliert Farb-Basis + Kronen-Größe.
        const baseColor = prof.crownColor;
        // V18.235 (§5 Ω-O9) — PER-KANAL-Variation (das numerische `baseColor + jitter`
        // ließ die Bytes überlaufen → Grün wusch zu Purple). ±16 pro Kanal, geklemmt.
        const _lbR = (baseColor >> 16) & 0xff,
            _lbG = (baseColor >> 8) & 0xff,
            _lbB = baseColor & 0xff;
        const _lcl = (v) => Math.max(0, Math.min(255, v | 0));
        const laubColor =
            (_lcl(_lbR + Math.floor((r01() - 0.5) * 32)) << 16) |
            (_lcl(_lbG + Math.floor((r01() - 0.5) * 32)) << 8) |
            _lcl(_lbB + Math.floor((r01() - 0.5) * 32));
        const laubRadiusBase = lerp(0.85, 1.4, r01()) * prof.crownScale;
        for (const end of astEnds) {
            const subCount = 1 + Math.floor(r01() * 2); // 1 oder 2 Ellipsoide
            for (let s = 0; s < subCount; s++) {
                const ox = (r01() - 0.5) * 0.6;
                const oz = (r01() - 0.5) * 0.6;
                const oy = r01() * 0.4;
                const lR = laubRadiusBase * lerp(0.7, 1.1, r01());
                parts.push({
                    shape: "sphere",
                    material: "laub",
                    color: laubColor,
                    position: { x: end.x + ox, y: end.y + oy, z: end.z + oz },
                    size: { x: lR * 2, y: lR * 1.6, z: lR * 2 },
                });
            }
        }
        return parts;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_vegetation_streu]);

// ===== ATLAS · Vegetation/streu — Außen-Konstanten =====
// Die Bänder, Hysterese, Referenz-Höhe und Blatt-Kappe SIND das Gesetz des Kerns (foundry-core PORTAL_RENDER_CONFIG.lod:
// fade · fade0 · hyst · ref · blattKappe, die Blatt-Kappe ist die Welt-Sichthöhe des Laubs, die das Labor in Template-Einheiten
// rechnet) — gelesen beim Laden, fail-closed, kein Zahlen-Zwilling (K2); `_foundryIngestRenderConfig` zieht einen Live-Edit des
// Buchs nach. Die Schwellen thresh01/thresh12 legt das Gesetz des Schirms (`_stufenSchirm` aus LOD_SCHIRM, beim ersten Ruf und
// je Takt) — die Distanzen d0/d1 des Buchs sind die des Labors. Welt-eigen: visStretchMax (vorlage-treu ungedeckelt: das Studio
// deckelt die SSE-Sichthöhe nicht, nur der CPU-LOD-Chooser liest ihn).
AnazhRealm.LOD_DISTANCES = (() => {
    const L = AnazhRealm.Gesetz("terrain:PORTAL_RENDER_CONFIG.lod");
    if (!L || ![L.fade, L.fade0, L.hyst, L.ref, L.blattKappe].every(Number.isFinite))
        return AnazhRealm._kernPflichtBruch("terrain:PORTAL_RENDER_CONFIG.lod");
    return {
        thresh01: null,
        thresh12: null,
        // die Bänder und die Hysterese am Schirm (`_stufenSchirm`: das Buch × der Maßstab des Schirms); `buch` hält die Meter des
        // Labors am Schirm des Solls
        hysteresis: L.hyst,
        lodRef: L.ref,
        visStretchMax: Infinity,
        fade: L.fade,
        fade0: L.fade0,
        leafVisCap: L.blattKappe,
        buch: { fade: L.fade, fade0: L.fade0, hyst: L.hyst },
    };
})();

// DIE STUFE AM AUGE WOHNT IM KERN (E3, Buch EINHEIT): die Tafel des Schirms (`fehler` je Art × Vorlage, `px`, `zeilen`, `hyst`,
// `bewegungMS`, `ausserBild`), das Gesetz des Wechsels, die Grenze und die Größe am Schirm und die Brennweite sind reine Funktionen
// in foundry-core (`__terrainCore.LOD_AUGE`, Luebke et al. 2003 · Karis 2021: der Wechsel unter 1 Pixel Fehler) — Seite, Studio-
// Bühne und node lesen dieselbe. Der Wirt hält keine Zahl davon: die Tafel ist eine Kern-Kopie (der heiße Tausch des Kerns liest
// sie neu), jede Funktion ruft je Ruf den Kern mit dem Zustand des Wirts (Zeilen des Zeichenpuffers, Sichtfeld, Buch). Bis hier
// standen Tafel und Gesetz im Wirt, kein Studio und kein Faden konnte sie lesen — vier Zwillinge in Metern fuhren daneben.
AnazhRealm._stufeKern = function () {
    const T = globalThis.__terrainCore;
    return (T && T.LOD_AUGE) || AnazhRealm._kernPflichtBruch("terrain:LOD_AUGE");
};
AnazhRealm.LOD_SCHIRM = AnazhRealm._kernKopie("terrain", "LOD_SCHIRM", (T) => {
    const F = globalThis.__fachwerkCore && globalThis.__fachwerkCore.LEUCHTE_FORM;
    if (!F) return AnazhRealm._kernPflichtBruch("fachwerk:LEUCHTE_FORM");
    if (!T || !T.LOD_AUGE) return AnazhRealm._kernPflichtBruch("terrain:LOD_AUGE");
    return T.LOD_AUGE.tafel(F);
});
// DAS GESETZ DES WECHSELS (`LOD_AUGE.wechsel`) am Schirm des Wirts: `zeilen` die Höhe des Zeichenpuffers (0 = der Schirm des
// Solls), das Sichtfeld der Haupt-Kamera, das Buch der Welt (`_studioRenderConfig.lod.budget`); eine fehlende Zeile ist ein
// KERN-PFLICHT-Bruch.
AnazhRealm._wechselGesetz = function (kind, stufe, groesse, zeilen, vorlage) {
    return AnazhRealm._stufeKern().wechsel(
        AnazhRealm.LOD_SCHIRM,
        kind,
        stufe,
        groesse,
        AnazhRealm._brennweite(zeilen),
        AnazhRealm.KAM_FOV_GRAD,
        vorlage,
        AnazhRealm._studioRenderConfig?.lod?.budget,
        AnazhRealm._kernPflichtBruch
    );
};
// DIE GRENZE AM SCHIRM (m, `LOD_AUGE.grenze`): Leser jede Stufen-Grenze und der Horizont der Karte (`_archKartenHorizont`).
AnazhRealm._schirmGrenze = function (m, zeilen) {
    return AnazhRealm._stufeKern().grenze(AnazhRealm.LOD_SCHIRM, m, AnazhRealm._brennweite(zeilen));
};
// DIE GRÖSSE AM SCHIRM in Bildpunkten (`LOD_AUGE.px`): die Bedeutung eines Leibs (`_bedeutung`) fragt sie.
AnazhRealm._schirmPx = function (m, d, zeilen) {
    return AnazhRealm._stufeKern().px(m, d, AnazhRealm._brennweite(zeilen));
};
// DIE BRENNWEITE DES SCHIRMS (`LOD_AUGE.brennweite`): die Zeilen des Zeichenpuffers im Sichtfeld der Haupt-Kamera
// (`_sichtfeldGrad`, gemessen am Schirm `_schirmMessen`; vor der ersten Messung KAM_FOV_GRAD).
AnazhRealm._brennweite = function (zeilen) {
    const fov = AnazhRealm._sichtfeldGrad > 0 ? AnazhRealm._sichtfeldGrad : AnazhRealm.KAM_FOV_GRAD;
    return AnazhRealm._stufeKern().brennweite(AnazhRealm.LOD_SCHIRM, zeilen, fov);
};

// LIEGT STREU IN DER FRIST? (der Nerv in `_tickScatterStreaming`): `liegen` Regionen mit Würfen blieben im Takt ungebaut, obwohl die Frist
// `bis` (ms der Wanduhr, Infinity unter dem Vorhang) zur Zeit `jetzt` noch Rest trug — die Grenze des Takts ist seine Frist (Unity Manual
// 2025 backgroundLoadingPriority: integriert wird bis zum Budget des Bilds), nie eine Zahl. Schwelle: ein Rest über 0 ms
AnazhRealm._streuLiegtInFrist = function (liegen, bis, jetzt) {
    return liegen > 0 && bis != null && bis - jetzt > 0;
};
// HÄNGT DER AUFTRAG EINER STREU-REGION? (der Nerv in `_tickScatterStreaming`): er fliegt (`t0` die Zeit seines Schickens, null: er
// fliegt nicht) länger als der Deckel des Vorhangs (ANKUNFT_VORHANG.deckelS) — so lange hält höchstens ein Sprung sein Bild.
AnazhRealm._streuAuftragHaengt = function (t0, jetzt, deckelS = AnazhRealm.ANKUNFT_VORHANG.deckelS) {
    return t0 != null && Number.isFinite(t0) && jetzt - t0 > deckelS * 1000;
};

// STREU_NADEL — das Nadelholz unter den Arten, die die Baum-Schicht der Streu wählt (`_scatterSpeciesForCell`): es trägt den
// Anteil `nadel` des Orts, jede andere Art `laub` (Reise: die Tafel `ortGesetz(teil).wuchs`).
AnazhRealm.STREU_NADEL = Object.freeze(["baum_kiefer", "baum_tanne", "baum_zypresse"]);

// STAMM_RIPPEN — die Rippen-Zahl des Wurzelanlaufs der Werkstatt-Röhre (sin(Winkel·Rippen)·P.flare, phyto-core
// buildBarkTubeArrays). Die Amplitude ist das Gesetz der Art (P.flare); die Rippen sind ein Maß der Röhre, kein Gesetz (der
// Stamm des Studios ist glatt). Die Hand-Tafeln SPECIES_PALETTE_DEFAULT (Rinde/Laub) und DEFAULT_TREE_FLARE fielen K24-N1.
AnazhRealm.STAMM_RIPPEN = 5;
// Die höchste Stufe des Streu-Fußes im Übergangs-Band seiner Boden-Stufe (m, `_streuFussJetzt`): so weit liegt er höchstens neben
// dem morphenden Boden — wie das Totband von 3 mm davor, jetzt als Funktion des Auges.
AnazhRealm.STREU_FUSS_STUFE_M = 0.003;

// Kanonische Spezies-Tag-Signatur, einmal aus den alten Kugel-Baum-Bauplänen gemessen
// (computeCompoundTags, diag-tree-tags) und eingefroren. Die Grammatik-Drift-Wand
// (_growTreeBlueprintRich) liest hier die Referenz → die Affinitäts-Tag-Wand bleibt bit-identisch.
AnazhRealm.SPECIES_TAG_REFERENCE = Object.freeze({
    baum_eiche: Object.freeze({ lebendig: 1.4, dichte: 0.8, brennbar: 0.8, magieleitung: 0.7 }),
    baum_birke: Object.freeze({ lebendig: 1.4, dichte: 0.8, brennbar: 0.8, magieleitung: 0.7 }),
    baum_erle: Object.freeze({ lebendig: 1.4, dichte: 0.8, brennbar: 0.8, magieleitung: 0.7 }),
    baum_buche: Object.freeze({ lebendig: 1.4, dichte: 0.8, brennbar: 0.8, magieleitung: 0.7 }),
    // Die REFERENZ ist die geteilte Basis (holz+laub, gleich für alle Arten); die Nadelbaum-Flammbarkeit
    // (+0.1) lebt in SPECIES_TAG_VARIATION, nicht hier — sonst löst die Affinitäts-Tag-Wand fehl aus.
    baum_kiefer: Object.freeze({ lebendig: 1.4, dichte: 0.8, brennbar: 0.8, magieleitung: 0.7 }),
    baum_tanne: Object.freeze({ lebendig: 1.4, dichte: 0.8, brennbar: 0.8, magieleitung: 0.7 }),
});
// Kapazitäts-gewachsene DICHTE, Schwester des Laub-Rands (`_laubRand`): fährt die Instanz-Zahl pro Zelle
// (die Last-Dichte der Nah-Streu, `_nahStreuKachel`) — weniger Instanzen senken die Dreiecke
// direkt (anders als LOD-Schwellen auf gebackener Geometrie). Build-zeit (greift beim
// Streamen/Spawn); headless → 1.
AnazhRealm.PERF_FOLIAGE_DENSITY_MIN = 0.22; // V18.303 0.4→0.22: das Laub ist 90 % der GPU-Last (gemessen 2.21M Tris) → eine kämpfende GPU darf es weiter ausdünnen (perf-gated: starke Hardware bleibt voll)
// Gnadenfrist einer LEEREN Instanz-Hülle (liveCount 0), bevor der Reaper sie räumt: Familien
// oszillieren beim Wandern/LOD-Wechsel um liveCount 0 — ein Sofort-Reap machte jede Oszillation zu
// Voll-Dispose + Re-Mint (Pipeline-Cache, Matrix-Upload, Heap-Müll). 10 s deckt jede Oszillation.
AnazhRealm.ARCH_LEER_GNADE_MS = 10000;
// Die Frist eines bekannten Wiederkehrers (Mint-Zahl ≥ 2) wächst mit seinen Mints bis zu diesem Vielfachen (60 s): die längste
// Rückkehr, die die Churn-Linse einer Hülle gewährt. Leser: der Reaper und der Leser ohne Senke im Foundry-Cache (`_foundryOhneLeser`).
AnazhRealm.ARCH_LEER_MINT_DECKEL = 6;
