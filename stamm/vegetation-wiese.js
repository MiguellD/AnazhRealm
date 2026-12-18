class AnazhRealm_vegetation_wiese {
    // ===== ATLAS · Vegetation/wiese — Nah-Wiese · Nah-Streu · Affinität · Boden-Material =====
    // Nah-Wiese und Nah-Streu bauen im Rechteck neu — nur, wenn es den weiteren ihrer Ringe um die EINE Mitte (das Auge, `_lodAuge`)
    // berührt; jenseits steht keine Kachel, die Zelle kostet nichts (ein Brand von 2 000 Zellen fern der Kamera).
    _nahRingNeuIn(x0, z0, x1, z1) {
        const mitte = this._lodAuge(); // das EINE Auge der Stufen
        if (!mitte) return 0;
        const d = Math.hypot(Math.max(x0 - mitte.x, 0, mitte.x - x1), Math.max(z0 - mitte.z, 0, mitte.z - z1));
        if (d > AnazhRealm._nahRingReich()) return 0;
        return this._nahWieseNeuIn(x0, z0, x1, z1);
    }
    // DIE KACHEL WARTET AUF DEN NACHLAUF (w23-ankunft-faden): vor dem ersten Weltbild wächst eine neue Kachel der Nah-Wiese, ihrer
    // Ferne oder der Nah-Streu (Kante `kante` m, (tx, tz) ihr Gitter) nur im Blick der Ankunft — die EINE Frage `_blickDerAnkunft`
    // mit der halben Diagonale, wie die Region der Streu; dahinter bleibt sie offen (ihr Takt bleibt wach) und wächst rundum,
    // sobald das Bild steht. Bis hier baute der Lade-Takt den ganzen Ring um das Auge, die Ferne bis 200 m (~870 Kacheln à
    // 144 Boden-Proben): kalt vor der Kontrolle 7,3 s Haupt-Faden (GTX) und 7,9 s (Radeon) in `_tickNahWiese`, der größte
    // Block der Ankunft — mehr als der Knoten-Bau (3,2–3,4 s).
    // DIE KACHEL WARTET AUF IHRE KRONE (w28-krone-vor-kachel): vor und nach dem Bild wächst sie erst, wenn über ihr keine Krone
    // mehr kommt, die jetzt gesetzt wird (`_kroneKommt`: ein Baum der Pflanz-Schlange, ein Chunk mit offener Pflanzung) — sie
    // liest das Licht der Kronen und fiele mit jeder, die nach ihr landet (`_kronenStreuWiese`).
    _nahKachelWartet(tx, tz, kante) {
        if (!this._blickDerAnkunft((tx + 0.5) * kante, (tz + 0.5) * kante, kante * Math.SQRT1_2)) return true;
        return this._kroneKommt(tx * kante, tz * kante, (tx + 1) * kante, (tz + 1) * kante);
    }
    // DIE REICHWEITE DER RINGE um die EINE Mitte: so weit stehen Kacheln der Wiese (ihre Ferne, `NAH_WIESE.fern`) oder der
    // Nah-Streu (ihr Rand-Band) — der weitere zählt (EINE Rechnung für den Neubau im Rechteck und das Licht der Kronen)
    static _nahRingReich() {
        const W = AnazhRealm.NAH_WIESE,
            S = AnazhRealm.NAH_STREU;
        return Math.max(W.fern.bis + W.fern.kachel * 1.5, S.radius + S.rand + S.kachel * 1.5);
    }

    // DAS BODENLICHT unter den STEHENDEN Kronen ∈ [0, 1] (1 offen, → 0 geschlossenes Dach) — das Labor-Gesetz
    // (phytogenesis `canopyLight`): je Krone des EINEN Registers (`wegeKarte.kronen`: Mitte, Radius r wie die Kronen-
    // Schüchternheit) die Deckung exp(−q), q = d² / (σ·r)² bis q < qMax, L = exp(−canopyK · Σ Deckung). Gibt den Leser
    // (x, z) → L eines Rechtecks: die Kronen, die es erreichen, sammelt er EINMAL (Lehre 25). Nah-Wiese und Nah-Streu lesen
    // ihn je Kachel; ihre Kacheln wachsen neu, wo eine Krone kommt oder fällt (`_kronenStreuWiese`, bis zur Reichweite des
    // Lichts). Bis K70 lasen beide das Kronenlicht-Feld der Platzierung (`_canopyLightAt`, wo Bäume wachsen DÜRFEN) und die
    // Wiese zusätzlich die Kronen-Karte als Faktor — die Streu-Scheibe (voll bis r, Rand 1,7 r) ist breiter als der Schatten
    // des Labors (an der Kronen-Kante 0,47): am Waldrand der Mess-Wiese dünnte das die offene Wiese auf 0,75 Licht.
    _bodenLichtFeld(x0, z0, x1, z1) {
        const U = AnazhRealm.UNDERGROWTH;
        if (this._dachNerv !== U.canopyK) {
            this._dachNerv = U.canopyK;
            const grund = AnazhRealm._dachHaelt(globalThis.__phytoCore, U);
            if (grund) this._bruchMelden(grund, new Error("dach"));
        }
        const wk = this.state.wegeKarte;
        const reichJeR = U.kronenSigma * Math.sqrt(U.kronenQMax);
        const kronen = [];
        if (wk && wk.kronen.size) {
            const R = (wk.kronenRandMax / AnazhRealm.LAUB_STREU.rand) * reichJeR;
            const Z = AnazhRealm.LAUB_STREU.zelleM;
            for (let zz = Math.floor((z0 - R) / Z); zz <= Math.floor((z1 + R) / Z); zz++)
                for (let zx = Math.floor((x0 - R) / Z); zx <= Math.floor((x1 + R) / Z); zx++) {
                    const zelle = wk.kronenZellen.get(zx + "," + zz);
                    if (!zelle) continue;
                    for (const c of zelle.values()) {
                        const reich = c[2] * reichJeR;
                        if (c[0] + reich < x0 || c[0] - reich > x1 || c[1] + reich < z0 || c[1] - reich > z1) continue;
                        const s = U.kronenSigma * c[2];
                        kronen.push(c[0], c[1], 1 / (s * s));
                    }
                }
        }
        return AnazhRealm._kronenLichtLeser(kronen);
    }
    // Der Leser des Bodenlichts über einer Liste von Kronen [x, z, 1/(σ·r)², …] — die EINE Formel des Labors für jedes Licht
    // der Kronen (`_bodenLichtFeld` am Register, `_waldLichtFeld` am Plan).
    static _kronenLichtLeser(kronen) {
        const U = AnazhRealm.UNDERGROWTH;
        const K = U.canopyK;
        return (x, z) => {
            let deckung = 0;
            for (let i = 0; i < kronen.length; i += 3) {
                const dx = x - kronen[i];
                const dz = z - kronen[i + 1];
                const q = (dx * dx + dz * dz) * kronen[i + 2];
                if (q < U.kronenQMax) deckung += Math.exp(-q);
            }
            return Math.exp(-K * deckung);
        };
    }
    // DAS LICHT DES PLANS (der Saum, laub-kante-4): dasselbe Bodenlicht unter den stehenden Darts des Wald-Gesetzes der Zellen
    // [ga, gb] × [ha, hb] (`_forestCellDarts`, Krone T) — der Strauch-Teppich wird MIT dem Wald gepflanzt, vor dem Register
    // seiner Kronen. Bis laub-kante-4 las er das Kronenlicht-Feld der Platzierung (`_canopyLightAt`, eine Rausch-Deckung aus den
    // Treibern, wo Bäume wachsen DÜRFEN): der Strauch stand in der Wiese wie im Wald, nie im Saum vor dem Trauf.
    _waldLichtFeld(ga, ha, gb, hb, seedInt, geborenMerk) {
        const U = AnazhRealm.UNDERGROWTH;
        const kronen = [];
        for (let gz = ha; gz <= hb; gz++)
            for (let gx = ga; gx <= gb; gx++)
                for (const d of this._forestCellDarts(gx, gz, seedInt, geborenMerk)) {
                    if (!(d.T > 0)) continue;
                    const s = U.kronenSigma * d.T;
                    kronen.push(d.x, d.z, 1 / (s * s));
                }
        return AnazhRealm._kronenLichtLeser(kronen);
    }

    // Die Wiese ist Boden-Funktion: jede Gras-Zelle wird gras-los verbucht (null), die Halme zeichnet
    // die Parallax-Funktion im Terrain-Albedo. Keine Halm-Geometrie.
    _buildVoxelChunkGrass(cx, cz) {
        if (!this.state.scene || typeof THREE === "undefined") return;
        if (!this.state.voxelChunkGrass) this.state.voxelChunkGrass = new Map();
        const key = `${cx},${cz}`;
        if (this.state.voxelChunkGrass.has(key)) return;
        // Als „kein Gras-Mesh" (null) registriert, damit der Lifecycle (Cull/Release/LOD) konsistent
        // bleibt; die Wiese lebt als Boden-Shading (_terrainGeologyAlbedo), es entstehen nie Halm-Dreiecke.
        if (!this.state.voxelChunkGrassLod) this.state.voxelChunkGrassLod = new Map();
        const _ce = this.state.voxelChunks ? this.state.voxelChunks.get(key) : null;
        this.state.voxelChunkGrass.set(key, null);
        this.state.voxelChunkGrassLod.set(key, _ce && !_ce.empty ? _ce.lod || 0 : 0);
    }

    _disposeVoxelChunkGrass(key) {
        if (this.state.voxelChunkGrassLod) this.state.voxelChunkGrassLod.delete(key);
        if (!this.state.voxelChunkGrass) return;
        this.state.voxelChunkGrass.delete(key);
    }

    // DIE NAH-WIESE: je Kachel (NAH_WIESE.kachel) die Büschel nach dem Studio-Gesetz (buildForest, Schritt 7):
    // Raster `understory.grassStep` in Welt-Koordinaten, Jitter ±0,34, Wurf gegen die Bodenschicht des Kerns
    // (terrain:groundCover, das Labor pflanzt danach) mit den Welt-Feldern (das Licht der stehenden
    // Kronen `_bodenLichtFeld`, Feuchte, Hang wie der Strauch-Teppich, Pfad dünnt) × dem Grün-Kanal der Boden-Karte (Büschel nur, wo
    // die Boden-Funktion Wiese zeichnet). Skala Studio: (0,7 + w·0,7) · (m > 0,8 ? 1,45 : 1), zwei Vorlagen. Jedes Büschel
    // trägt den Tint des Kerns (terrain:wiesenTint, `f`: der Faktor je Kanal, die Instanz-Farbe der Senke) — W1.
    // Fuß, Hang und Grün auf dem GERENDERTEN Boden (der EINE Leser `_bodenSichtAt`, am Chunk-Rand die Karte des
    // Nachbarn). Die Würfe hängen nur an der Zelle (Γ5) — dieselbe Wiese bei jedem Besuch. Gibt die Büschel-Liste
    // zurück oder null, solange ein Chunk, den die Kachel liest (`_bodenSichtChunks`), noch keine Boden-Karte hat oder die
    // Weite der gezeichneten Vorlagen (`nahWiese.reich`, `_nahWieseWeite`) noch nicht steht. `anteil` (die Ferne): nur die
    // Büschel, deren Ordnung o (`_wieseOrdnung`, aus der Lage — dieselbe Zahl liest der Stoff der Ferne) darunter liegt; die
    // übrigen Zellen fragen kein Feld. Die Liste steht nach o (ein Präfix ist eine gleichmäßige Ausdünnung).
    // Der Leser am Stück (Linsen, Proben); der Takt geht den Bau in Raten (`_nahWieseKachelLauf`).
    _nahWieseKachelBueschel(tx, tz, anteil = 1) {
        return AnazhRealm._laufAus(this._nahWieseKachelLauf(tx, tz, anteil));
    }
    // ein Lauf (Generator) bis zu seinem Wert, am Stück
    static _laufAus(lauf) {
        let s;
        do s = lauf.next();
        while (!s.done);
        return s.value;
    }
    // DER BAU DER BÜSCHEL IN RATEN (Lehre 25: die Kosten an Schirm und Änderung): je Zeile des Gitters ein Schritt (`yield`), sein
    // Wert die Liste wie oben. Der Takt geht ihn unter seiner Frist und setzt im nächsten Ruf fort (`_tickNahWiese`,
    // `_nahWieseFernKachel`). Bis hier baute eine Kachel am Stück: an der Meister-Welt (Radeon, Kaltstart) 8 ms je Kachel der Nähe,
    // die Kachel der Ferne mit ihren vier 33–43 ms bei 3 ms Frist — 74 von 88 Rufen der Wiese mehr als 5 ms über ihr.
    *_nahWieseKachelLauf(tx, tz, anteil = 1) {
        const NW = AnazhRealm.NAH_WIESE;
        const reich = this.state.nahWiese ? this.state.nahWiese.reich : 0;
        if (!(reich > 0)) return null;
        const step = AnazhRealm._wieseSchritt();
        const GS = AnazhRealm.GRASS_SLOPE;
        const seedInt = this._forestSeedInt();
        const x0 = tx * NW.kachel;
        const z0 = tz * NW.kachel;
        // der Jitter trägt einen Büschel 0,34 m über die Kachel hinaus
        if (!this._bodenSichtChunks(x0 - 0.34, z0 - 0.34, x0 + NW.kachel + 0.34, z0 + NW.kachel + 0.34)) return null;
        const cl = (v) => Math.max(0, Math.min(1, v));
        const boden = (px, pz) => {
            const v = this._bodenSichtAt(px, pz);
            return v === null ? NaN : v;
        };
        const licht = this._bodenLichtFeld(x0 - 0.34, z0 - 0.34, x0 + NW.kachel + 0.34, z0 + NW.kachel + 0.34);
        const GC =
            AnazhRealm.Gesetz("terrain:groundCover", null) || AnazhRealm._kernPflichtBruch("terrain:groundCover");
        const WT = AnazhRealm.Gesetz("terrain:wiesenTint", null) || AnazhRealm._kernPflichtBruch("terrain:wiesenTint");
        const out = [];
        // der Tritt am Fuß (`_wieseGrund` `aus.tritt`) kürzt das Büschel (`NAH_WIESE.trittKuerzt`, haus-saum-1)
        const [grundAus, NW_TRITT] = [{ tritt: 0 }, NW.trittKuerzt];
        const Gb = globalThis.__gelaendeCore;
        const E = this._erdbauLage();
        // die gemähten Büschel (halten.K3, `_maehen`) fehlen, bis ihre Tat heilt — Identität ist die Gitter-Zelle gi|gj
        const gemaeht = this._geerntetIn("wiese:" + tx + "," + tz);
        const W = AnazhRealm._wortAlgebra();
        const M32 = globalThis.__samenCore.mulberry32; // der EINE Generator (Welle SAMEN), die Saat je Zelle
        // der Nährstoff je 16-m-Zelle des Felds (EIN Wert je Zelle, gefragt einmal je Kachel und Zelle)
        const naehrJe = new Map();
        // DER HALM BLEIBT AM UFER (omen-b 4.12., der Bach ist Gras): unter der Mittelwasser-Linie wurzelt keine Landpflanze (Ellenberg &
        // Leuschner 2010, gelaende-core `flussSohle`) — und kein Büschel des Ufers legt seine Weite (reich × s) über sie. Die Weite jedes
        // Büschels endet am nassen Boden (`_wieseNassAbstand`): es steht dort kleiner, nie im Bett. Bis hier trug ein Büschel 0,2 m vor dem
        // Bach seine Halme 0,8–1,7 m ins Bett (am Bach der Mühle von Fresnid 233 von 1230 Bett-Punkten unter den Halmen der Nähe).
        const nassAb = yield* this._wieseNassAbstand(
            x0 - 0.34,
            z0 - 0.34,
            x0 + NW.kachel + 0.34,
            z0 + NW.kachel + 0.34,
            reich * 1.4 * 1.45
        );
        const naehr = (px, pz) => {
            const k = this._lifeCellKey(px, pz);
            let v = naehrJe.get(k);
            if (v === undefined) naehrJe.set(k, (v = this._wieseNaehrAt(px, pz)));
            return v;
        };
        // DER SCHRITT HÄLT SEIN MASS (Hebel same.preis, Nami 5.12.): eine Zeile trug bis zu 8,5 ms — das Grün des Gesetzes am Fuß
        // (`_bodenGruenAt`) kostet je Zelle p50 0,09 ms, p95 0,61, bis 3,1 ms und trug 73 % des Schwanzes über 3 ms. Das Maß der
        // Frist (`schrittMs`, das Längste der letzten Schritte) lag so in 84 % der Takte über dem Stück der Wiese (3 ms), und die
        // Ferne baute 0,11 Kacheln je s. Darum gibt der Lauf nach `teilMs` (1 ms, ein Drittel des Stücks) auch mitten in der Zeile ab — dieselben
        // Büschel in derselben Folge, nur in kürzeren Schritten
        const teilMs = 1;
        let teilBis = performance.now() + teilMs;
        // das Moos-Gewicht des Orts aus dem EINEN Gedächtnis der Decke (`_moosGewichtAt`, dasselbe, das die Polster stellt)
        const moosAm = (mx, mz) => this._moosGewichtAt(mx, mz);
        const moosAus = { x: 0, z: 0, m: 0 };
        for (let gj = Math.ceil(z0 / step); gj * step < z0 + NW.kachel; gj++) {
            for (let gi = Math.ceil(x0 / step); gi * step < x0 + NW.kachel; gi++) {
                if (performance.now() > teilBis) {
                    yield;
                    teilBis = performance.now() + teilMs;
                }
                if (gemaeht.has(gi + "|" + gj)) continue;
                const w = M32(((gi * 73856093) ^ (gj * 19349663) ^ seedInt ^ 0x6a09e667) >>> 0 || 1);
                const x = gi * step + (w() - 0.5) * 0.68;
                const z = gj * step + (w() - 0.5) * 0.68;
                // DIE ZELLE ÜBER DEM ANTEIL ZIEHT NICHTS (w27-ankunft-faden, Gesetz statt Schleife): der Rang ihrer Zelle ist die untere
                // Schranke ihrer Ordnung (`_ortRang`) — liegt er über dem Anteil, fällt sie vor jedem weiteren Wurf und jeder Probe.
                // Befund kalt (swiftshader, 25 s vor dem Weltbild): die Ferne zog in 600 Kacheln der Nähe jede Zelle und verwarf fast
                // alle am Anteil — 486 von 1 191 ms der Wiese.
                if (anteil < 1 && W.anteil(AnazhRealm._ortRang(W, x, z, step)) >= anteil) continue;
                const wurf = w();
                const vorlage = w() < 0.5 ? 0 : 1;
                const sk = 0.7 + w() * 0.7;
                const rot = w() * Math.PI * 2;
                const o = AnazhRealm._wieseOrdnung(x, z);
                if (o >= anteil) continue;
                const y = this._bodenSichtAt(x, z);
                if (y === null) continue;
                // die Ebene des Hangs (gx, gz) — auf ihr steht das Büschel (`_nahWieseKachelDaten`), über keine Kante gekippt; ihr
                // Betrag (die zentrale Steile) trägt das Grün des Gesetzes und die Bodenschicht
                const eb = {};
                const hang = this._slopeAt(x, z, boden, 1, eb, y);
                // der Grund der Wiese (`_wieseGrund`: Grün, Pfad, Asche, Wasser) — die Ferne zeichnet dieselben Büschel. Das Grün ist
                // das des Gesetzes am Fuß (`_bodenGruenAt`), nie das der Boden-Karte einer Stufe (w28-pop-treue: am Wechsel der
                // Stufe warf die neu gebaute Kachel an derselben Zelle ein anderes Büschel, gate:pop „DER WURF DER STUFE“)
                const wg = this._wieseGrund(x, z, y, this._bodenGruenAt(x, y, z, hang), grundAus);
                if (!(wg > 0)) continue;
                const m = this._feuchteAt ? this._feuchteAt(x, z, y) : 0;
                // das Licht der STEHENDEN Kronen (dasselbe Register wie die Laub-Streu): in der Mitte einer Krone 0,43, an
                // ihrer Kante 0,67 — dort wächst die Narbe nach dem Labor-Gesetz auf 52 % bzw. 81 %
                const L = licht(x, z);
                const rk = cl((hang - GS.lo) / (GS.hi - GS.lo));
                // DER NÄHRSTOFF DER ZELLE (stoffe#2, `_wieseNaehrAt`: das Minimum von N und P der stehenden Narbe) trägt die Biomasse der Narbe im
                // Verhältnis nv — die Masse ist Deckung × Höhe: die Deckung wächst um nv, bis die Narbe schließt (p · nv ≥ 1), den
                // Rest trägt die Höhe der Büschel (nv · min(1, p) / min(1, p · nv)). Der eigene Grund (1) Bit für Bit wie bis hier,
                // der Klee-Rasen geschlossen und hoch, die abgeerntete Zelle licht
                const nv = naehr(x, z);
                const p0 = this._wieseNarbe(GC, L, m, rk, wg);
                const p = p0 * nv;
                if (wurf >= p) continue;
                // WO EIN POLSTER STEHT, WEICHT DAS GRAS (B15a, gelaende-core `moosPolsterAm`): der Fuß wurzelt nicht in einer Zelle der
                // Moos-Decke, die ihr Polster trägt — dieselbe Zelle, die `moosKachelStellen` stellt, dasselbe Moos-Gewicht des Orts
                if (Gb.moosPolsterAm(x, z, moosAm, moosAus)) continue;
                const bruchGras = Gb.moosGrasHaelt(moosAus.m);
                if (bruchGras) this._bruchMelden(bruchGras);
                const hoch = nv === 1 ? 1 : (nv * Math.min(1, p0)) / Math.min(1, p);
                let sb = sk * (m > 0.8 ? 1.45 : 1) * hoch * (1 - grundAus.tritt * NW_TRITT);
                if (nassAb) {
                    const dW = nassAb(x, z, reich * sb);
                    if (!(dW > 0)) continue;
                    if (dW < reich * sb) sb = dW / reich;
                }
                // der Kreis des Büschels vor dem Grund der Häuser (S4, `erdbauGrund`: jede Box des Körper-Satzes), sein
                // Radius die Weite der gezeichneten Vorlagen
                if (Gb.erdbauGrund(E, x, z, reich * sb)) continue;
                // … und vor jeder anderen Hülle der Natur-Wand (w20-lack-spiegel; die Nah-Streu fragt sie über `_naturSetzen`):
                // dem Wagen (`_imWagen`, er hält: `_wagenGrund`) und dem Bau mit Boxen (`_imGrundriss` "bau": Tor, Esse, Brunnen)
                if (this._imWagen(x, z, reich * sb) || this._imGrundriss(x, z, reich * sb) === "bau") continue;
                const f = WT(x, z, L, m, [1, 1, 1], 0);
                // DER VERSENGTE HALM (w28-brand-bild): im Saum der Narbe (dieselbe Asche, die den Wurf dünnt) steht das Büschel
                // braun gesengt — bis hier war ein Halm grün oder weg, die Narbe endete als Schnitt im Grün
                const av = this._ascheAt(x, z);
                if (av > 0) {
                    const [V, k] = [AnazhRealm.BRAND.versengt, Math.min(1, av * 2)];
                    for (let c = 0; c < 3; c++) f[c] *= 1 + (V[c] - 1) * k;
                }
                out.push({ x, y, z, s: sb, rot, vorlage, o, f, gi, gj, gx: eb.gx, gz: eb.gz });
            }
            yield;
            teilBis = performance.now() + teilMs;
        }
        out.sort((a, b) => a.o - b.o);
        return out;
    }
    // DIE NARBE DER WIESE (das EINE Gesetz der Halme): der Anteil, den das Labor-Gesetz `terrain:groundCover` dem Licht der Kronen
    // L, der Feuchte m und der Steile rk gibt, × der Grund wg — der Lauf der Kachel wirft seine Halme darunter, die Deckung am Ort
    // (`_wieseDeckungAt`) liest dieselbe Zahl
    _wieseNarbe(GC, L, m, rk, wg) {
        return GC(L, m, rk, Infinity).grass * wg;
    }
    // DIE DECKUNG DER WIESE AN EINEM ORT (A161, Koordinator 16.12.: „unter dichter Wiese nimmt ihm das Gras das Licht“): derselbe
    // Wert, der die Halme stellt (`_nahWieseKachelLauf`: Narbe × Nährstoff, gekappt bei 1) — 0, wo der Grund keinen Halm trägt
    // (Pfad, Wasser, Asche, der Fuß eines Baus, den die Halme meiden: `erdbauGrund` und `_imGrundriss` im Kreis der Weite).
    // → d ∈ [0, 1]; das Licht am Boden unter ihr ist 1 − d; NaN ohne gezeichneten Boden
    _wieseDeckungAt(x, z) {
        const y = this._bodenSichtAt(x, z);
        if (y === null) return NaN;
        const reich = this.state.nahWiese ? this.state.nahWiese.reich : 0;
        const Gb = globalThis.__gelaendeCore;
        if (reich > 0 && (Gb.erdbauGrund(this._erdbauLage(), x, z, reich) || this._imGrundriss(x, z, reich) === "bau"))
            return 0;
        const boden = (px, pz) => {
            const v = this._bodenSichtAt(px, pz);
            return v === null ? NaN : v;
        };
        const hang = this._slopeAt(x, z, boden, 1, {}, y);
        const wg = this._wieseGrund(x, z, y, this._bodenGruenAt(x, y, z, hang), { tritt: 0 });
        if (!(wg > 0)) return 0;
        const GS = AnazhRealm.GRASS_SLOPE;
        const GC =
            AnazhRealm.Gesetz("terrain:groundCover", null) || AnazhRealm._kernPflichtBruch("terrain:groundCover");
        const m = this._feuchteAt ? this._feuchteAt(x, z, y) : 0;
        const rk = Math.max(0, Math.min(1, (hang - GS.lo) / (GS.hi - GS.lo)));
        const p = this._wieseNarbe(GC, this._bodenLichtFeld(x, z, x, z)(x, z), m, rk, wg) * this._wieseNaehrAt(x, z);
        return p < 1 ? p : 1;
    }

    // DER SCHRITT DES GITTERS der Wiese (Studio `understory.grassStep`): je Zelle ein Wurf (`_nahWieseKachelBueschel`), die
    // Ordnung der Ferne liest die Zelle aus der Lage (`_wieseOrdnung`, `_halmFerne`) — EINE Zahl für Wurf und Ordnung
    static _wieseSchritt() {
        const u = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.understory;
        return u && Number.isFinite(u.grassStep) ? u.grassStep : 0.72;
    }

    // DIE ORDNUNG DER FERNE (rein): o ∈ [0, 1) eines Büschels aus der Lage seines Fußes, Zug 0 der Ziehung des Orts
    // (`_ortZiehung`), GESCHICHTET über dem Gitter der Wiese (`_wieseSchritt`) — die CPU (`_nahWieseKachelBueschel`) und der Stoff
    // der Ferne (`_halmFerne`, über der Wort-Algebra des Stoffs aus dem Ursprung seiner Instanz) rufen DIESE Funktion, EINE Rechnung.
    // Die oberen 8 Bit sind der BAYER-RANG seiner Gitter-Zelle, die unteren 16 die oberen 16 Bit des Worts der Ziehung: jeder
    // Anteil a (o < a) ist ein gleichmäßiges TEIL-GITTER der Nähe (bei a = 1/4 jede zweite Zelle je Achse, der Abstand der
    // Nachbarn 1/√a Zellen), nie ein Poisson-Wurf.
    // Bis w19-saum-lai war o die PCG allein: die Nähe steht im geschichteten Gitter (eine Zelle je Schritt, gleichmäßiger als
    // Poisson), die Ferne dünnte es ZUFÄLLIG — Klumpen und Lücken, durch die der flache Blick den Boden sah. Die Blattfläche je
    // Boden hielt das Gesetz (Probe am Keil ±30° der Station, swiftshader: 10–20 m 2,64 · 20–40 m 2,25–2,75, nah 2,48–2,74),
    // der Pixel-LAI fiel dort, wo die Ferne dünnt: je Fläche 1,02 · 0,97 · 0,78 · 0,72 (2–5 · 5–10 · 10–20 · 20–40 m). Die
    // Station an derselben Pose (swiftshader): Boden-Pixel 10–20 m 881 → 809, 20–40 m 3 → 0 (satt), 40–80 m 9 → 3,
    // 80–200 m 1 106 → 626, zurückgetauscht in derselben Welt wieder 880 · 3 · 9 · 1 105; der Bestand der Ferne 13 748 → 13 680
    // Büschel, im Blick 1 259 → 1 282 (dieselbe Erwartung a je Zelle). Die Wand: gate:profiband P-Ferne, das Teil-Gitter.
    static _wieseOrdnung(x, z, W = AnazhRealm._wortAlgebra()) {
        return AnazhRealm._ortZiehung(W, x, z, 0, AnazhRealm._wieseSchritt());
    }
    // DIE ZIEHUNG DES ORTS (rein, über einer Wort-Algebra W, `_wortAlgebra`): das Wort einer Lage — x und z auf 1/256 m (in f32
    // exakt bis ±32 km, keine Rundung, die eine Karte anders legte), versetzt um 2²³, PCG über beide Achsen —, je `zug` eine
    // PCG-Runde weiter, die oberen 24 Bit als Zahl in [0, 1). Zug 0 ist die Ordnung der Ferne (`_wieseOrdnung`, `_halmFerne`), Zug 1
    // das Rauschen des Halms: die Phase seines Wiegens (`_windSwayOffset` am Fuß des Büschels und jeder Pflanze der Nah-Streu;
    // die Strähne des Haars am Ort ihrer ersten Sicht, `_haarFederTakt`). EINE Rechnung für CPU und Stoff.
    // GESCHICHTET (`schritt` > 0, die Ordnung der Ferne): über dem Gitter dieser Schrittweite tragen die oberen 8 Bit den
    // BAYER-RANG der Zelle (gi, gj = die Lage durch den Schritt, gerundet: der Jitter ±0,34 m der Wiese bleibt unter dem halben
    // Schritt) in der Tafel 16 × 16 — die Bit-Umkehr von (gi ⊕ gj, gi) verschränkt —, darunter die oberen 16 Bit des Worts
    // (24 Bit: in f32 exakt). Die Kette der Züge läuft über dem ungeschichteten Wort: Zug 1 bleibt, was er ohne Schichtung ist.
    static _ortZiehung(W, x, z, zug = 0, schritt = 0) {
        const pcg = (u) => {
            const s = W.add(W.mul(u, 747796405), 2891336453);
            const w = W.mul(W.xor(W.shr(s, W.add(W.shr(s, 28), 4)), s), 277803737);
            return W.xor(W.shr(w, 22), w);
        };
        let h = pcg(W.xor(W.lage(x), pcg(W.lage(z))));
        for (let i = 0; i < zug; i++) h = pcg(h);
        if (!(schritt > 0)) return W.anteil(h);
        return W.anteil(AnazhRealm._ortRang(W, x, z, schritt, h));
    }
    // DER RANG DER ZELLE (rein, über W; w27-ankunft-faden): die oberen 8 Bit der geschichteten Ordnung — der Bayer-Rang der Zelle
    // von (x, z) im Gitter `schritt`, über die oberen 24 Bit des Worts `h` gelegt (`_ortZiehung`). Mit h = 0 der Rang allein:
    // `W.anteil` davon ist die untere Schranke der Ordnung jedes Punkts der Zelle — liegt sie über einem Anteil, steht dort nie
    // ein Büschel der Ferne (`_nahWieseKachelBueschel` zieht die Zelle nicht weiter).
    static _ortRang(W, x, z, schritt, h = 0) {
        const [gi, gj] = [W.zelle(x, schritt), W.zelle(z, schritt)];
        const [u, v] = [W.xor(gi, gj), gi];
        h = W.shr(h, 8);
        for (let k = 0; k < 4; k++)
            h = W.or(h, W.or(W.shl(W.and(W.shr(u, k), 1), 31 - 2 * k), W.shl(W.and(W.shr(v, k), 1), 30 - 2 * k)));
        return h;
    }
    // DIE WORT-ALGEBRA der Ziehung (u32, modulo 2³²): ohne T die Zahlen der CPU, mit T die TSL-Knoten (WGSL u32). `zelle` die
    // Gitter-Zelle einer Lage (gerundet, versetzt um 2²³ — ein Vielfaches von 16: die unteren Bits bleiben die der Zelle).
    static _wortAlgebra(T) {
        if (T)
            return {
                lage: (v) => T.floor(v.mul(256).add(0.5)).add(8388608).toUint(),
                zelle: (v, s) => T.floor(v.div(s).add(0.5)).add(8388608).toUint(),
                add: (a, b) => a.add(b),
                mul: (a, b) => a.mul(b),
                xor: (a, b) => a.bitXor(b),
                and: (a, b) => a.bitAnd(b),
                or: (a, b) => a.bitOr(b),
                shr: (a, b) => a.shiftRight(b),
                shl: (a, b) => a.shiftLeft(b),
                anteil: (u) =>
                    u
                        .shiftRight(8)
                        .toFloat()
                        .mul(1 / 16777216),
            };
        if (!AnazhRealm._wortZahlen)
            AnazhRealm._wortZahlen = Object.freeze({
                lage: (v) => (Math.floor(Math.fround(v) * 256 + 0.5) + 8388608) >>> 0,
                zelle: (v, s) => (Math.floor(Math.fround(v) / s + 0.5) + 8388608) >>> 0,
                add: (a, b) => (a + b) >>> 0,
                mul: (a, b) => Math.imul(a, b) >>> 0,
                xor: (a, b) => (a ^ b) >>> 0,
                and: (a, b) => (a & b) >>> 0,
                or: (a, b) => (a | b) >>> 0,
                shr: (a, b) => a >>> b,
                shl: (a, b) => (a << b) >>> 0,
                anteil: (u) => (u >>> 8) / 16777216,
            });
        return AnazhRealm._wortZahlen;
    }

    // Eine Kachel baut neu (eine Tat, ihr Heilen, ein Weg): sie trägt nur Daten, der Sicht-Satz legt sich neu — und die
    // Kachel der Ferne, die sie umschließt, mit ihr (dieselben Büschel). Verlässt sie nur den Ring der Nähe, fällt sie im
    // Takt allein (`_tickNahWiese`).
    // DIE KACHEL FÄLLT ERST MIT IHREM NACHFOLGER (w28-pop-treue, die EINE Regel der Nähe, der Ferne und der Nah-Streu): ihr Satz
    // gilt als alt (`satzAlt`), sie steht mit ihm, bis ihr Takt den Neubau an ihre Stelle setzt — der Bestand tauscht den Block
    // in EINEM Gang (`_bestandFamilie`: Tod und Geburt), nie ein Bild ohne sie. Bis hier fiel sie sofort (eine Tat, ein Weg, der
    // Boden, das Wasser, die Weite) und baute unter dem Budget ihres Takts nach: am Wechsel einer Stufe (drei Chunks 2→1, GTX
    // 1050, Mess-Wiese) fehlten 46 Kacheln der Ferne zwölf Takte später noch, die Wiese vor dem Wald riss auf (287 Pop-Pixel
    // im Schritt; 74 Kacheln ohne Wechsel der Stufe einmal fallen lassen: 159 statt ~30) — gate:pop „DAS LOCH DER KACHEL“.
    _nahWieseKachelFaellt(key) {
        const nw = this.state.nahWiese;
        if (!nw) return false;
        const n = AnazhRealm.NAH_WIESE.fern.kachel / AnazhRealm.NAH_WIESE.kachel;
        const [tx, tz] = key.split(",").map(Number);
        const alt = [
            nw.kacheln.get(key),
            nw.fern && nw.fern.kacheln.get(Math.floor(tx / n) + "," + Math.floor(tz / n)),
        ];
        let neu = false;
        for (const k of alt) if (k && !k.satzAlt) neu = k.satzAlt = true;
        // ihr Lauf im Bau und der ihrer Kachel der Ferne lasen das Alte: sie beginnen neu
        if (nw.laeufe) nw.laeufe.delete(key);
        if (nw.fern && nw.fern.laeufe) nw.fern.laeufe.delete(Math.floor(tx / n) + "," + Math.floor(tz / n));
        return neu;
    }
    // DIE LÄUFE IM BAU in einer Fläche, die neu baut (`_nahWieseNeuIn` mit seinem Rechteck-Test `imRechteck(key, kante, rand)`): sie
    // lasen die Fläche vor ihrer Änderung und beginnen neu — die Kacheln, die schon stehen, fallen dort mit ihrem Nachfolger
    _nahWieseLaufFaellt(imRechteck) {
        const nw = this.state.nahWiese;
        if (!nw) return;
        const NW = AnazhRealm.NAH_WIESE;
        for (const key of nw.laeufe ? nw.laeufe.keys() : []) if (imRechteck(key, NW.kachel)) nw.laeufe.delete(key);
        const L = nw.fern && nw.fern.laeufe;
        for (const key of L ? L.keys() : []) if (imRechteck(key, NW.fern.kachel, 0.34)) L.delete(key);
    }

    // DER FÄCHER DES AUGES (stufe-ein-auge, das Gesetz der STUFE: gezeichnet wird, was das EINE Auge aus Winkel und Abstand
    // offenbart): die Sicht-Pyramide der Haupt-Kamera am Auge `p` (`_lodAuge`), ihre vier Seiten je um einen SAUM nach außen
    // gedreht — `sicht` ohne Saum (was jetzt im Bild steht), `bau` mit dem Saum (dort wächst eine Kachel), `halt` mit dem Saum
    // und `faecher.fallSaum` dazu (erst jenseits fällt sie: kein Flattern am Rand). Der Saum wächst mit der DREH-RATE des Blicks
    // (der Winkel der Blick-Richtung je Sekunde, gehalten und mit `abklingS` vergessen): saum = `saum` + Rate × `vorlaufS` —
    // was die Drehung binnen des Vorlaufs ins Bild trägt, steht schon. Reicht eine Seite samt Saum an `vollRad`, ist der Fächer
    // der Kreis (`voll`). `neu`: der Fächer rechnete in diesem Bild neu (sonst gelten seine Ebenen weiter). Bis stufe-ein-auge
    // stand der Ring um die Kamera: 70 % des nahen Bestands hinter dem Auge (Zensus 21.11. §7, Fächer 107,5° = 29,9 %).
    _wieseFaecher(p) {
        const st = this.state,
            cam = st.camera,
            FA = AnazhRealm.NAH_WIESE.faecher;
        const nw = st.nahWiese;
        const F = nw.faecher || (nw.faecher = { f: [0, 0, -1], t: NaN, rate: 0, p: { x: 0, y: 0, z: 0 } });
        cam.updateMatrixWorld();
        const e = cam.matrixWorld.elements;
        const norm = (x, y, z) => {
            const l = Math.hypot(x, y, z) || 1;
            return [x / l, y / l, z / l];
        };
        const [r, u, f] = [norm(e[0], e[1], e[2]), norm(e[4], e[5], e[6]), norm(-e[8], -e[9], -e[10])];
        // die Zeit der Drehung: der Stempel des Takts (`_taktZeit`, der rAF-Stempel des Bilds) — die Dreh-Rate ist eine des
        // gezeichneten Bilds, keine eigene Uhr der Wiese
        const jetzt = (this._taktZeit || 0) / 1000;
        const dt = jetzt - F.t;
        if (!(dt >= 0)) [F.t, F.f] = [jetzt, f];
        else if (dt >= FA.taktS) {
            const w = Math.acos(Math.max(-1, Math.min(1, f[0] * F.f[0] + f[1] * F.f[1] + f[2] * F.f[2])));
            // ein SPRUNG des Blicks (mehr als `sprungRad` je Messung: die Ankunft, ein Tor, eine Sonde) ist keine Drehung — das
            // neue Bild wächst als Kacheln im Bild (`sicht`, ohne Kappe), kein Saum muss eine Bahn tragen
            F.rate = w > FA.sprungRad ? 0 : Math.max(w / dt, F.rate * Math.exp(-dt / FA.abklingS));
            if (F.rate < FA.ruheRad) F.rate = 0;
            [F.t, F.f] = [jetzt, f];
        }
        [F.p.x, F.p.y, F.p.z, F.richtung] = [p.x, p.y, p.z, f];
        // DIE KOSTEN HÄNGEN AN DER ÄNDERUNG (Lehre 25): der Saum steht in STUFEN (`saumStufe`), der Fächer rechnet neu (`neu`),
        // nur wenn der Blick seit der letzten Rechnung um mehr als `sektorTeil` des Saums wanderte (der Rest des Saums trägt
        // die Wanderung: das Bild bleibt im alten Fächer), die Saum-Stufe, Kreis oder Linse wechselten. Im Stand 0-mal je Bild.
        const stufe = Math.max(0, Math.ceil((F.rate * FA.vorlaufS) / FA.saumStufe - 1e-9));
        const saum = FA.saum + stufe * FA.saumStufe;
        const halbV = (cam.fov * Math.PI) / 360;
        const halbH = Math.atan(Math.tan(halbV) * cam.aspect);
        const voll = !(Math.max(halbH, halbV) + saum + FA.fallSaum < FA.vollRad);
        const linse = cam.fov + ":" + cam.aspect;
        const k = F.schluessel;
        const wandert = k ? Math.acos(Math.max(-1, Math.min(1, f[0] * k[0] + f[1] * k[1] + f[2] * k[2]))) : Infinity;
        // (im Kreis zählt weder Blick noch Saum-Stufe: der abklingende Saum einer schnellen Drehung rechnet erst, wenn er den
        // Kreis verlässt — bis hier je Stufe, 29–52 Rechnungen in 240 Bildern nach einer Drehung)
        F.neu = !k || voll !== F.voll || linse !== F.linse || (!voll && (stufe !== F.stufe || wandert > FA.sektorTeil * saum)); // prettier-ignore
        if (!F.neu) return F;
        [F.schluessel, F.stufe, F.saum, F.voll, F.linse] = [f, stufe, saum, voll, linse];
        const ebenen = (s) => {
            const [cA, sA, cB, sB] = [
                Math.cos(halbH + s),
                Math.sin(halbH + s),
                Math.cos(halbV + s),
                Math.sin(halbV + s),
            ];
            const E = [];
            for (const [k, n, c, sn] of [
                [1, r, cA, sA],
                [-1, r, cA, sA],
                [1, u, cB, sB],
                [-1, u, cB, sB],
            ])
                // prettier-ignore
                for (let i = 0; i < 3; i++) E.push(k * c * n[i] + sn * f[i]);
            return E;
        };
        F.sicht = ebenen(0);
        F.bau = F.voll ? null : ebenen(saum);
        F.halt = F.voll ? null : ebenen(saum + FA.fallSaum);
        return F;
    }
    // LIEGT DER KASTEN IM FÄCHER (rein): die vier Ebenen `E` (je drei Zahlen, die Normale nach innen) durch das Auge `p` — der
    // Kasten [x0, x1] × [y0, y1] × [z0, z1] liegt außen, sobald seine innerste Ecke hinter einer Ebene liegt. null = der Kreis.
    static _imFaecher(E, p, x0, y0, z0, x1, y1, z1) {
        if (!E) return true;
        for (let i = 0; i < 12; i += 3) {
            const [a, b, c] = [E[i], E[i + 1], E[i + 2]];
            if (a * ((a > 0 ? x1 : x0) - p.x) + b * ((b > 0 ? y1 : y0) - p.y) + c * ((c > 0 ? z1 : z0) - p.z) < 0)
                return false;
        }
        return true;
    }
    // DER WUNSCH DER NÄHE (je Takt): die Kacheln im Kreis `radius + vorlauf` um das Auge, die der Fächer `F` trägt — gebaut wird
    // im Fächer mit Saum (`bau`), gehalten bis zum Fächer mit Fall-Saum (`halt`); je Kachel ihr Kasten samt dem Jitter und der
    // Weite ihrer Büschel (`reich`), lotrecht die Höhe des Gesetzes an ihren Ecken und ihrer Mitte (`_terrainMacroSurfaceY` ohne
    // Detail, gemerkt je Kachel) ± `faecher.lotM`. Im Bild zuerst (`sicht`), dann nah zuerst.
    _nahWieseWunsch(cam, F) {
        const NW = AnazhRealm.NAH_WIESE,
            K = NW.kachel,
            nw = this.state.nahWiese;
        const hoehen = nw.kachelY || (nw.kachelY = new Map());
        const tcx = Math.floor(cam.x / K);
        const tcz = Math.floor(cam.z / K);
        const reichweite = Math.ceil((NW.radius + NW.vorlauf) / K) + 1;
        const rand = 0.34 + (nw.reich > 0 ? nw.reich : 1);
        const wunsch = [];
        const gesehen = new Set();
        for (let dz = -reichweite; dz <= reichweite; dz++) {
            for (let dx = -reichweite; dx <= reichweite; dx++) {
                const tx = tcx + dx;
                const tz = tcz + dz;
                // in 3D (`_stufeAbstand`, wuchs5): mit der Höhe des Auges über dem Ring — aus der Höhe wächst keine Kachel der Nähe
                const d = this._stufeAbstand(Math.hypot((tx + 0.5) * K - cam.x, (tz + 0.5) * K - cam.z));
                if (d > NW.radius + NW.vorlauf + K * 0.71) continue;
                // dasselbe Rechteck wie der Bau der Büschel (`_nahWieseKachelBueschel`, Jitter 0,34 m)
                const x0 = tx * K - 0.34;
                const z0 = tz * K - 0.34;
                if (this._bodenKommtNie(x0, z0, x0 + K + 0.68, z0 + K + 0.68)) continue;
                const key = `${tx},${tz}`;
                gesehen.add(key);
                let y = hoehen.get(key);
                if (!y) {
                    const hs = [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]].map(([i, j]) => this._terrainMacroSurfaceY((tx + i) * K, (tz + j) * K, false)); // prettier-ignore
                    hoehen.set(key, (y = [Math.min(...hs), Math.max(...hs)]));
                }
                const L = NW.faecher.lotM;
                const box = [
                    tx * K - rand,
                    y[0] - L,
                    tz * K - rand,
                    (tx + 1) * K + rand,
                    y[1] + L,
                    (tz + 1) * K + rand,
                ];
                if (!AnazhRealm._imFaecher(F.halt, cam, ...box)) continue;
                if (!nw.kacheln.has(key) && !AnazhRealm._imFaecher(F.bau, cam, ...box)) continue;
                wunsch.push({ key, tx, tz, d, sicht: AnazhRealm._imFaecher(F.sicht, cam, ...box) });
            }
        }
        for (const key of hoehen.keys()) if (!gesehen.has(key)) hoehen.delete(key);
        return wunsch.sort((a, b) => b.sicht - a.sicht || a.d - b.d);
    }

    // Je Takt (ein Job der Welt-Substanz, prio 1: `nahWiese` im Planer): Kacheln im FÄCHER des EINEN Auges anlegen (im Bild
    // zuerst, dann nah; ≤ kachelnJeTakt Neubauten im Saum, `_nahWieseWunsch`), außerhalb fällt die Kachel; die Senken folgen den Studio-Vorlagen (`_nahWieseSenken`). Ein Chunk-Neubau (Edit)
    // baut die betroffenen Kacheln neu. Stufe, Rand-Band und Sicht wählt der Sicht-Satz je Büschel und Frame
    // (`_nahWieseSicht`) — eine Kachel baut nur, wenn sie den Ring betritt. Rückgabe: Zahl der Neubauten (0 = der Ring
    // steht).
    // DER BODEN, DEN NIEMAND BAUT: die Kacheln der Nah-Wiese und der Nah-Streu stehen am Auge, der Ring der Chunks steht am
    // Spieler (`_tickVoxelChunkStreaming` um `lastPlayerVoxelChunk`, sein Radius `_voxelChunkConfig().ringRadius` — derselbe,
    // den der Strom baut und `_pruneDistantVoxelChunks` hält). Liegt ein Chunk, den die Kachel liest (die Spanne von
    // `_bodenSichtChunks`: der Eigner und seine unteren Nachbarn), jenseits dieses Rings, baut ihn kein Takt — die Kachel ist
    // nicht gewollt: kein Bau, nichts offen. Wächst der Ring oder geht der Spieler hin, regt der Strom die Welt (`_weltRegt`)
    // und die Kachel ist wieder gewollt. Bis fege-takt wartete sie dort ewig: führte ein Studio (`kameraFuehren`, der
    // Makro-Flug des Gelände-Studios) oder eine Sonde (werkbank bild) die Kamera jenseits des Rings, hielt „Fege-Takt
    // nahWiese wartet, nahStreu wartet" die Welt in JEDEM Takt wach (bild laub-kante, Radeon: 3 von 3 Läufen nach 2653–3368
    // Takten nicht stehend, 3040 von 3040 Gängen offen, 0 Kacheln, die Kamera 1 km neben dem Spieler).
    _bodenKommtNie(x0, z0, x1, z1) {
        const z = this.state.lastPlayerVoxelChunk;
        if (!z || !this.state.voxelTerrainActive) return false;
        const { span, step, ringRadius } = this._voxelChunkConfig(0);
        return (
            z.cx - Math.floor((x0 - 2 * step) / span) > ringRadius ||
            Math.floor(x1 / span) - z.cx > ringRadius ||
            z.cz - Math.floor((z0 - 2 * step) / span) > ringRadius ||
            Math.floor(z1 / span) - z.cz > ringRadius
        );
    }

    _tickNahWiese(deadline) {
        const st = this.state;
        if (!st.scene || !st.camera || typeof THREE === "undefined") return 0;
        const NW = AnazhRealm.NAH_WIESE;
        // Die Senken hängen direkt in der Szene (`_nahWieseSenken`): jede ist ihr eigener oberster Knoten, die Täter-Klasse
        // (`_taeterKlasse`) liest ihren Namen `nahWiese:L<stufe>:…` — die Band-Linse trennt die Stufen.
        if (!st.nahWiese)
            st.nahWiese = { kacheln: new Map(), senken: new Map(), vorlagen: new Map(), neu: true, offen: 0 };
        const nw = st.nahWiese;
        if (!nw.fern) nw.fern = { kacheln: new Map() };
        // die Bilanz der Maler der Wege-Karte (`_setzerBucht`): geworfen wird nur, was sich änderte, bevor eine Kachel baut
        this._setzerWirft();
        // der Bestand der Nähe für die Wahl der GPU (eine Senke, die auf ihre Arena wartet, zählt hier ein)
        this._nahWieseBestand();
        // DAS EINE AUGE (`_lodAuge`) und sein FÄCHER (`_wieseFaecher`): die Kacheln stehen, wo das Auge hinsieht
        const a = this._lodAuge();
        if (!a) return 0;
        // DAS AUGE DER WIESE STEHT AN DER KAMERA, DIE DER TAKT SIEHT (`_wieseAugeTakt`): der Schuss (`nahFolgt` vor seinen Bildern)
        // zeichnete mit dem Auge des letzten Hauptbilds — 55–59 m neben der Pose standen Halme der Ferne mit s² 6,25 und Band
        // 18–22 cm vor der Kamera (Bänder am Marktkreuz, Wiese in Nami); erst nach dem ersten Hauptbild (vor ihm liest kein Stoff)
        if (nw.auge) this._wieseAugeTakt(st.camera);
        const cam = { x: a.x, y: a.y, z: a.z };
        const F = this._wieseFaecher(cam);
        // DIE STAND-WACHE: stehen Auge, Chunks und Studio-Vorlagen, steht jede Kachel — kein Gang. Der Anker ist das AUGE (auf
        // STAND_RAND_M); dreht nur der Blick, geht allein der Fächer (`F.neu`: er wanderte über seinen Sektor, der Saum wechselte
        // die Stufe) — ohne die Prüfung der Karten und ohne die Ferne, die am Blick nichts liest. Bis hier war der Anker der
        // Blickpunkt, die Drehung brach den Stand alle 1,4° und ging den ganzen Takt samt Ferne (Radeon, Wiese Third: CPU je
        // Bild 6,0 → 14,4 ms), der abklingende Saum hielt ihn 2,6 s nach jeder Drehung je Bild wach.
        const ruht = this._standRuht("nahWiese", 1, { pos: cam, rand: AnazhRealm.STAND_RAND_M }, "karte");
        if (ruht && !F.neu) return 0;
        nw.rechnungen = (nw.rechnungen | 0) + 1; // die Rechnungen des Wunschs (die Linse P-Fächer zählt sie je 100 Bilder)
        let gefallen = 0;
        // Chunk-Neubau oder neues gezeichnetes Wasser → betroffene Kacheln neu (ihre Büschel standen auf dem alten Boden,
        // am alten Ufer): ihr Satz ist alt, sie stehen, bis der Bau unten sie ablöst (`_nahWieseKachelFaellt`); die Kachel der
        // Ferne prüft ihre eigenen Karten (`_nahWieseFernTakt`). Nur wer den Ring verlässt, fällt.
        const faellt = (key) => nw.kacheln.delete(key) && (nw.neu = true);
        if (!ruht)
            for (const k of nw.kacheln.values())
                if (!k.satzAlt && (!this._wasserKennungenGleich(k.wasser) || !this._bodenKartenStehen(k.chunkKarten)))
                    k.satzAlt = true;
        const wunsch = this._nahWieseWunsch(cam, F);
        const gewollt = new Set(wunsch.map((w) => w.key));
        for (const key of [...nw.kacheln.keys()]) if (!gewollt.has(key) && faellt(key)) gefallen++;
        // Buch und Render-Config docken in EINER Nachricht (wie `_nahStreuArten`): solange beide fehlen, wartet die Wiese —
        // ein Budget vor dem Buch ist kein Bruch, sondern noch nicht da. Bis Welle K las sie das Budget im ersten Takt nach
        // dem Boot und warf KERN-PFLICHT, bis das Buch kam (gate:post-kette sah es, sobald der Boot schneller zeichnete).
        if (!AnazhRealm._studioRenderConfig || !this._foundry || !this._foundry.recipes) {
            nw.offen = wunsch.length || 1;
            return 0;
        }
        nw.offen = 0;
        // Die zwei Studio-Vorlagen je Stufe (Foundry-Cache; eine Anfrage, falls noch kalt) — einmal je Takt. Der Wurf
        // ist das Studio-Budget (B2c grass[stufe].schatten): die Nah-Wiese legt ihren Satz am AUGE — ein Werfer bräuchte
        // den Satz der Kaskade, das Budget nennt für das Gras keinen (laut, falls doch). Gelesen wird es, wenn die
        // Vorlage steht: eine Vorlage gibt es erst mit dem Buch (Buch kalt → `_foundryFlattenFor` null), das Budget
        // dockt in derselben Nachricht. Befund 0710-2: die Zusicherung las VOR der Vorlage — kam das Buch nach dem Ring,
        // brach jeder Deko-Takt bis zum Buch an `phyto:lod.budget (gras)` und riss Nah-Streu und Hydro-Kacheln mit.
        // Der Rang der Vorlage ist der Ort ihres Lesers, das Auge (`wo`, B5): ohne Ort stand sie auf ∞ und wartete vor dem
        // ersten Bild auf eine leere Bahn (GTX kalt 8,5 s), während die Streu-Lücke im Blick auf sie wartete.
        let weite = 0; // die weiteste Halm-Spitze der Vorlagen beider Stufen — NaN, solange eine fehlt
        for (const stufe of [1, 2]) {
            for (let v = 0; v < 2; v++) {
                const fl = this._foundryFlattenFor({ seed: v + 1, wo: cam }, "gras", stufe);
                if (fl && Array.isArray(fl.leaves) && fl.leaves.length) {
                    if (this._foundryBudgetZeile("gras", stufe).schatten !== false)
                        throw new Error(
                            `Nah-Wiese: gras[${stufe}] wirft — der Sicht-Satz cullt am Auge, nie für die Kaskade`
                        );
                    this._nahWieseSenken(v, stufe, fl);
                } else nw.offen++; // das Studio-Asset kommt noch (Buch kalt oder die Foundry-Anfrage läuft)
                const vl = nw.vorlagen.get(`${v}:L${stufe}`);
                weite = vl ? Math.max(weite, vl.weite) : NaN;
            }
        }
        // DIE WEITE DER BÜSCHEL (S4, der EINE Schreiber von `nahWiese.reich`): die weiteste Halm-Spitze um den Fuß, waagrecht, je
        // Büschel-Skala 1, über jede Vorlage beider Stufen (jede Stufe zeichnet jeden Büschel; gemessen an der GEZEICHNETEN
        // Geometrie, `_nahWieseSenken`), dazu der Hub des Blatts im Sturm (phyto-core WIND_GESETZ.blatt.hub) — der Kreis jedes
        // Büschels vor dem Grund der Häuser (`_nahWieseKachelBueschel` → `erdbauGrund`); vor ihr baut keine Kachel, eine Kachel
        // aus einer anderen Weite wächst neu. Bis heil-w4-wiese-nah trug NAH_WIESE.reich sie als Zahl (0,72 m, gemessen 19.10.):
        // die Ähre des Halm-Gesetzes reicht 0,74 m, und 22 Büschel steckten ihre Halme in 11 von 25 Häuser (gate:haus-welt W9).
        const reich = weite > 0 ? weite + globalThis.__phytoCore.WIND_GESETZ.blatt.hub : 0;
        if (reich !== nw.reich) {
            nw.reich = reich;
            for (const k of nw.kacheln.values()) if (k.reich !== reich) k.satzAlt = true;
        }
        let gebaut = 0;
        // DIE FRIST DER RATEN (Nähe und Ferne teilen sie): ein Schritt eines Laufs geht nur, wenn er nach seinem Maß noch unter die
        // Frist passt (`schrittMs`: der längste der letzten Schritte, abklingend um 10 % je Schritt und je Ruf — ein Ruf, dem das Maß
        // zu groß ist, wartet so nie ewig); der Gang der Prüfung (Schritte von Mikrosekunden) geht bis zur Frist (`zeit`). Ohne Frist
        // (Null-Renderer, ruhender Loop) baut die Nähe ganz, die Ferne in ihrer Scheibe OHNE_FRIST_MS. Bis hier ging der erste Schritt
        // jedes Rufs auch über die Frist — in 22 von 72 Rufen war sie beim Eintritt schon verstrichen.
        const frist = { bis: deadline || performance.now() + AnazhRealm.OHNE_FRIST_MS.wiese };
        nw.schrittMs = (nw.schrittMs || 0) * 0.9;
        frist.frei = () => performance.now() + nw.schrittMs <= frist.bis;
        frist.zeit = () => performance.now() <= frist.bis;
        frist.schritt = (gen) => {
            const t = performance.now();
            const s = gen.next();
            nw.schrittMs = Math.max(performance.now() - t, (nw.schrittMs || 0) * 0.9);
            return s;
        };
        // DIE LÄUFE IM BAU (`_nahWieseKachelLauf`, je Kachel einer): was den Wunsch verließ oder in einer anderen Weite begann, fällt
        const laeufe = nw.laeufe || (nw.laeufe = new Map());
        for (const [key, l] of laeufe) if (!gewollt.has(key) || l.reich !== reich) laeufe.delete(key);
        for (const w of wunsch) {
            const alt = nw.kacheln.get(w.key);
            if (alt && !alt.satzAlt) continue;
            // das Takt-Budget ist leer, oder die Kachel liegt vor dem ersten Weltbild außer Blick (`_nahKachelWartet`). Eine
            // Kachel IM BILD (`w.sicht`: im Fächer ohne Saum, ohne Kachel ist dort kahler Boden) wächst unter der Frist allein —
            // Existenz vor Bildrate (Lehre 13); die Kappe `kachelnJeTakt` gilt dem Saum. Ob sie wartet, fragt der Beginn ihres Laufs
            // (eine Krone, die im Lauf landet, lässt ihn fallen: `_nahWieseNeuIn`) — bis hier jeder Ruf, 0,54 ms je Frage
            if (
                (gebaut >= NW.kachelnJeTakt && !(w.sicht && !alt)) ||
                (deadline && !frist.frei()) ||
                (!laeufe.has(w.key) && this._nahKachelWartet(w.tx, w.tz, NW.kachel))
            ) {
                nw.offen++;
                continue;
            }
            // DER BAU IN RATEN: je Ruf Zeile um Zeile bis zur Frist (die erste immer), der Lauf wartet im nächsten Ruf. Die Karten
            // und die Kennungen des gezeichneten Wassers, die die Büschel lesen (ihr Jitter reicht 0,34 m über die Kachel: dasselbe
            // Rechteck wie im Bau der Büschel), stehen am BEGINN des Laufs — ändert sich eine währenddessen, fällt der Satz danach
            // (`satzAlt`); eine Fläche, die neu baut (`_nahWieseNeuIn`), lässt den Lauf fallen (`_nahWieseLaufFaellt`)
            let lauf = laeufe.get(w.key);
            if (!lauf) {
                const x0 = w.tx * NW.kachel - 0.34;
                const z0 = w.tz * NW.kachel - 0.34;
                const [x1, z1] = [x0 + NW.kachel + 0.68, z0 + NW.kachel + 0.68];
                lauf = { reich, chunkKarten: this._bodenSichtChunks(x0, z0, x1, z1), wasser: this._wasserKennungen(x0, z0, x1, z1), gen: this._gang("nahWiese", () => this._nahWieseKachelLauf(w.tx, w.tz)) }; // prettier-ignore
                laeufe.set(w.key, lauf);
            }
            let s;
            do s = frist.schritt(lauf.gen);
            while (!s.done && (!deadline || frist.frei()));
            if (!s.done) {
                nw.offen++;
                continue;
            }
            laeufe.delete(w.key);
            const bueschel = s.value;
            if (!bueschel) {
                nw.offen++;
                continue;
            }
            const { chunkKarten, wasser } = lauf;
            nw.kacheln.set(
                w.key,
                Object.assign({ chunkKarten, wasser, reich }, this._nahWieseKachelDaten(w.tx, w.tz, bueschel))
            );
            nw.neu = true;
            gebaut++;
        }
        if (gebaut + gefallen) this._nahWieseBestand(); // Geburt und Tod schreiben ihre Blöcke
        const f = ruht ? { gebaut: 0, gefallen: 0, offen: 0 } : this._nahWieseFernTakt(cam, reich, frist);
        nw.offen += f.offen;
        this._standMeldet("nahWiese", 1, gebaut + gefallen + f.gebaut + f.gefallen > 0, nw.offen > 0);
        return gebaut + f.gebaut;
    }

    // DIE FERNE JE TAKT (`NAH_WIESE.fern`): die Kacheln der Ferne zwischen der Übergabe und `bis` um das Auge — je Kachel die
    // Büschel ihrer Kacheln der Nähe mit Ordnung unter der SCHRANKE ihrer Lage (`_wieseFernSchranke`: der höchste Anteil, den
    // das Gesetz einem ihrer Büschel gibt, für jedes Auge bis `vorlauf` näher; `_nahWieseFernKachel`); ihre Lage (die Höhe
    // ihres Bodens, die Spanne der Ebene des Gesetzes, `_wieseFernLage`) misst sie vor dem ersten Bau. Eine Kachel, deren Anteil die Schranke des Auges
    // überholt (es kam näher, stieg ab, sah den Hang steiler an), baut neu, eine, deren Karten oder Wasser sich änderten,
    // auch; eine aus dem Ring fällt. Nah zuerst. → { gebaut, gefallen, offen }
    // DIE PRÜFUNG KOSTET, WAS SICH ÄNDERT (w24-wiese-ferne, Lehre 25): die Prüfung jeder Kachel (Wasser, Karten, Chunk-Ring) und die
    // Liste der Bauten beginnt nur, wenn sich liest, was sie lesen — der Stempel der Wache (`_standStempel`: jede Welt-Regung,
    // Wasserspiegel, Ring), die Karten-Regung, der Chunk des Spielers, die Weite der Büschel und das Auge; sonst baut der Takt
    // weiter, was die letzte Liste ließ. Sie liest die Schranke an der Tafel (`WIESE_FERN_TAFEL`, w4-wiese-takt).
    // DIE PRÜFUNG GEHT IN RATEN UNTER DERSELBEN FRIST WIE DER BAU (w28-wiese-schale, Lehre 14): ein GANG über die alten Kacheln und
    // den Ring (bis `bis` ~860 Kacheln) geht je Ruf, bis die EINE Frist der Bau-Arbeit verstrich (`deadline`, der Rest, den der
    // Job des Planers am Tor `_bauer` trägt; ohne Frist die Scheibe OHNE_FRIST_MS — der Null-Renderer, der ruhende Loop), und
    // setzt im nächsten Ruf fort, wo er stand; erst ein ganzer Gang setzt die Liste der Bauten und lässt fallen, was er nicht
    // sah. Ein Auge, das sich währenddessen regt, beginnt den nächsten Gang. Bis dahin ging die Prüfung in jedem Takt, in dem
    // das Auge ging, am Stück über jede Kachel — vor der Frist und ohne sie (w28-takt-frist, Radeon: ein Stück bis 26,8 ms).
    _nahWieseFernTakt(cam, reich, frist) {
        const NW = AnazhRealm.NAH_WIESE;
        const F = NW.fern;
        const K = F.kachel;
        const G = this.state.nahWiese.fern;
        const fk = G.kacheln;
        const o = { gebaut: 0, gefallen: 0, offen: 0 };
        const auge = this._wieseAuge(cam);
        const [frei, zeit] = [frist.frei, frist.zeit]; // die Frist des Rufs (`_tickNahWiese`): der Bau nach seinem Maß, der Gang bis zu ihr
        const pz = this.state.lastPlayerVoxelChunk;
        const ebene = this._wieseEbeneStand().gen; // der Stand der Ebene des Gesetzes (`_wieseHang`)
        const hS = this._stufeHoehe(); // die Höhe des Auges der Stufen über dem Ring (wuchs5): der Ring der Ferne misst in 3D
        const pruef = [this._standStempel(), this._karteRegung | 0, reich, ebene, pz ? pz.cx + "," + pz.cz : "", auge.x, auge.z, auge.h, hS].join("|"); // prettier-ignore
        if (!G.gang && G.pruef !== pruef) {
            const R = Math.ceil(F.bis / K) + 1;
            const [cx, cz] = [Math.floor(cam.x / K), Math.floor(cam.z / K)];
            G.gang = { pruef, x: cam.x, z: cam.z, auge, reich, ebene, R, cx, cz, i: cz - R, alt: [...fk.keys()], a: 0, bau: [], marke: {} }; // prettier-ignore
        }
        const g = G.gang;
        if (g) {
            // 1 — die alten Kacheln: ihr Wasser, ihre Karten, die Weite, die Ebene des Gesetzes, eine Kachel der Nähe jenseits des
            // Rings, die jetzt Boden trägt
            for (; g.a < g.alt.length && zeit(); g.a++) {
                const k = fk.get(g.alt[g.a]);
                if (
                    k &&
                    !k.satzAlt &&
                    (!this._wasserKennungenGleich(k.wasser) ||
                        !this._bodenKartenStehen(k.chunkKarten) ||
                        k.reich !== g.reich ||
                        k.ebene !== g.ebene ||
                        k.nie.some((r) => !this._bodenKommtNie(...r)))
                )
                    k.satzAlt = true; // sie steht, bis ihr Neubau sie ablöst (`_nahWieseKachelFaellt`)
            }
            // 2 — der Ring, je Zeile: je gewollte Kachel die Marke dieses Gangs; was baut (keine Kachel oder ihr Anteil vom Auge
            // überholt), wartet in `bau`. Der nächste Punkt der Kachel samt dem Jitter ihrer Büschel (0,34 m, `_nahWieseKachelBueschel`)
            // (in 3D mit der Höhe des Auges der Stufen, `_stufeAbstand` — wie die Wahl der GPU, Art 6, und der Stoff `_halmFerne`)
            const naechst = (fx, fz) =>
                this._stufeAbstand(
                    Math.hypot(
                        Math.max(fx * K - 0.34 - g.x, 0, g.x - (fx + 1) * K - 0.34),
                        Math.max(fz * K - 0.34 - g.z, 0, g.z - (fz + 1) * K - 0.34)
                    )
                );
            for (; g.a >= g.alt.length && g.i <= g.cz + g.R && zeit(); g.i++) {
                const fz = g.i;
                for (let fx = g.cx - g.R; fx <= g.cx + g.R; fx++) {
                    const d = naechst(fx, fz);
                    if (d > F.bis) continue;
                    // die Kachel ganz diesseits der Übergabe trägt nichts (dort legt der Sicht-Satz jedes Büschel)
                    const weit = this._stufeAbstand(Math.hypot(Math.max(Math.abs(fx * K - g.x), Math.abs((fx + 1) * K - g.x)), Math.max(Math.abs(fz * K - g.z), Math.abs((fz + 1) * K - g.z)))); // prettier-ignore
                    if (weit < NW.radius) continue;
                    if (this._bodenKommtNie(fx * K - 0.34, fz * K - 0.34, (fx + 1) * K + 0.34, (fz + 1) * K + 0.34))
                        continue;
                    const key = fx + "," + fz;
                    const alt = fk.get(key);
                    if (alt) {
                        alt.marke = g.marke;
                        if (!alt.satzAlt && alt.anteil >= AnazhRealm._wieseFernSchranke(alt.lage, g.auge, 0)) continue;
                    }
                    // ein alter Satz misst seine Lage neu (sein Boden wechselte), ein überholter Anteil behält sie
                    g.bau.push({ key, fx, fz, d, lage: alt && !alt.satzAlt ? alt.lage : null });
                }
            }
            // 3 — der Gang ist ganz: es fällt, was er nicht sah, die Liste der Bauten gilt
            if (g.i > g.cz + g.R) {
                for (const [key, k] of fk) if (k.marke !== g.marke) fk.delete(key) && o.gefallen++;
                [G.bau, G.pruef, G.gang] = [g.bau.sort((x, y) => x.d - y.d), g.pruef, null];
            } else o.offen++;
        }
        // DER BAU UNTER DERSELBEN FRIST (je Schritt nach seinem Maß, `frist.frei`) — bis w24-wiese-ferne höchstens
        // `kachelnJeTakt` (4) je Takt, ohne Frist (Null-Renderer) 86 Rufe für 256 Kacheln. Ohne Frist ihre Scheibe je Ruf: kein Takt
        // einer Linse wartet auf die ganze Ferne — ohne sie baute ein Ruf jede Kachel (bis 155 ms im Null-Renderer; auf der Farm fuhr
        // der Verkehr der Stadt mit diesem Schritt ineinander, VK 226×, z336)
        // DIE LÄUFE IM BAU (`_nahWieseFernKachel` in Raten, je Kachel einer): der Bau geht Schritt um Schritt bis zur Frist und setzt
        // im nächsten Ruf fort; was die Liste der Bauten verließ oder in einer anderen Weite begann, fällt
        const L = G.laeufe || (G.laeufe = new Map());
        if (L.size) {
            const inListe = new Set((G.bau || []).map((w) => w.key));
            for (const [key, l] of L) if (!inListe.has(key) || l.reich !== reich) L.delete(key);
        }
        for (const w of G.bau || []) {
            // ob sie wartet und ihre Karten stehen, fragt der Beginn ihres Laufs (ein Lauf fällt mit seiner Fläche)
            if (
                !frei() ||
                (!L.has(w.key) && (this._nahKachelWartet(w.fx, w.fz, K) || !this._wieseFernBereit(w.fx, w.fz, reich)))
            ) {
                o.offen++;
                continue;
            }
            let lauf = L.get(w.key);
            if (!lauf) {
                const lage = w.lage || this._wieseFernLage(w.fx, w.fz);
                if (!lage) {
                    o.offen++;
                    continue;
                }
                const anteil = AnazhRealm._wieseFernSchranke(lage, auge, F.vorlauf);
                L.set(
                    w.key,
                    (lauf = {
                        reich,
                        lage,
                        gen: this._gang("nahWieseFern", () => this._nahWieseFernKachel(w.fx, w.fz, anteil, reich)),
                    })
                );
            }
            let s;
            do s = frist.schritt(lauf.gen);
            while (!s.done && frei());
            if (!s.done) {
                o.offen++;
                continue;
            }
            L.delete(w.key);
            const [k, lage] = [s.value, lauf.lage];
            if (!k) {
                o.offen++;
                continue;
            }
            // ein Gang, der läuft, hat die Kachel vielleicht schon gesehen, als sie fehlte: sie trägt seine Marke
            [k.lage, k.marke, w.fertig] = [lage, G.gang ? G.gang.marke : null, true];
            fk.set(w.key, k);
            o.gebaut++;
        }
        if (o.gebaut) G.bau = G.bau.filter((w) => !w.fertig);
        if (o.gebaut + o.gefallen) this.state.nahWiese.neu = true;
        return o;
    }

    // DAS GESETZ DER FERNE (rein, `NAH_WIESE.fern`, EINE Rechnung über einer Algebra A — die Zahlen für Takt und Linse, TSL für
    // den Stoff `_halmFerne`, WGSL für die Wahl der GPU): je Büschel aus seinem FUSSABDRUCK-ABSTAND Q (`_wieseFuss`: die
    // Bodenfläche je Pixel an seinem Fuß als der Abstand, in dem die flache Wiese denselben Pixel trägt) der ANTEIL der
    // stehenden Büschel — DAS BÜSCHEL WIRD NIE VERFORMT (w28-wiese-schale): es steht in der Ferne, wie das Studio es baut (die
    // Stufe L2, ihre Halme, ihre Breite; der Halm hält nur mindestens einen Pixel, `_halmFerne`), die Deckung trägt allein die
    // Zahl. a = min(1, radius/Q, (fuss/Q)³) × Saum:
    //   DIE LÜCKE DES STRAHLS (radius/Q): der Strahl durchquert die Narbe auf einer Strecke ∝ 1/sin φ, auf flachem Boden ∝ Q
    //   (am zugewandten Hang kürzer: Q sinkt mit dem Boden je Pixel) — mit radius/Q der Büschel lässt er gleich viel Grund durch
    //   wie an der Übergabe (Beer-Lambert längs des Strahls; an der Übergabe 1, stetig zur Nähe).
    //   DIE KAPPE ((fuss/Q)³, Lehre 25: die Kosten hängen am Schirm): die Büschel je Pixel (∝ a · Q³) übersteigen nie die am
    //   Fußabdruck `fuss` der flachen Wiese — mit 14 bis 33,6 m genau der Anteil des Gesetzes davor (1/Streckung), mit 13,8
    //   je Pixel 4 % weniger (die Größe `skala` gleicht es in der Deckung genau aus):
    //   die Ferne zählt je Pixel nie mehr Büschel als zuvor. Die Lücke gilt bis Q ≈ 16,2 m, dahinter die Kappe.
    //   (Mit dem Höchstwert des alten Gesetzes, 1,67 × — gemessen Radeon, Mess-Wiese Ego: Lf 80 731 + Schale 28 041 → 91 450
    //   Dreiecke, die GPU je Bild +1,1 bis +4,9 ms in drei Paaren — kostete die dichtere Ferne mehr, als die Schale sparte.)
    //   DER SAUM: vor `bis` über `saum` am waagrechten Abstand d auf 0 (der Ring der Chunks).
    // DIE DECKUNG IM BLICK (`skala`, w28-wiese-schale): ein Büschel der Breite w und Höhe h verdeckt dem Auge in der Höhe e den
    // Grund auf der Tiefe h · d/e hinter sich — der Strahl sieht Grund mit exp(−n · w · h · d/e), die Lücke radius/Q hält n · d
    // und damit die Deckung der Übergabe. Wo die Kappe den Anteil unter die Lücke drückt (Q > 16,2 m), fehlte der Ferne bis
    // hier die Deckung: aus Augenhöhe endete das hohe Gras bei 15–20 m auf flachem Grund. Jetzt trägt das Büschel, was die
    // Kappe an Zahl nimmt, in seiner FLÄCHE: s = √(min(1, Lücke)/Anteil) (w · h × s², bis `skalaMax`) — seit wiese-fern in der
    // Waagrechten, nie in der Höhe (`_wieseFernHalm`: Füße und Breite × s², Höhe 1; bis dahin wuchs das Büschel gleichförmig um s
    // und stand ab 40 m 1,85 m hoch), die Dreiecke hängen weiter allein an der Kappe, von oben deckt die Fläche s² dieselbe
    // Lücke. Stetig: an der Kappe s = 1.
    // Bis w28-wiese-schale streckte das Gesetz das Büschel waagrecht um s = max(Q/radius, (Q/fuss)³) bis `streckMax` 14 (die
    // Füße seiner Halme gespreizt, je Büschel begrenzt von `_wieseFernGrenzen` über einem Gitter des Bodens), und eine SCHALE aus
    // Karten (`nahWiese:Lf:schale`, w22-wiese-nachzug: je Boden-Punkt eine senkrechte Karte 2,3 m × 0,7 m mit elf Zacken, bis
    // 3-fach verbreitert, 13 Dreiecke) trug ab ~17 m die Deckung — im ersten Bild des Spielers große gelbgrüne Zacken-Flächen in
    // den Beeten der Ankunft, am Hang des Dorfs, als Sägezahn-Wand im Band 10–40 m (Radeon, Spike w28-wiese-spike).
    static _wieseFern(A, d, Q) {
        const NW = AnazhRealm.NAH_WIESE,
            F = NW.fern;
        const luecke = A.mul(A.k(NW.radius), A.pow(A.max(Q, A.k(1e-3)), A.k(-1)));
        const kappe = A.pow(A.max(A.mul(Q, A.k(1 / F.fuss)), A.k(1e-3)), A.k(-3));
        const t = A.min(A.k(1), A.max(A.k(0), A.mul(A.add(d, A.k(F.saum - F.bis)), A.k(1 / F.saum))));
        const saum = A.add(A.k(1), A.mul(A.k(-1), A.mul(A.mul(t, t), A.add(A.k(3), A.mul(t, A.k(-2))))));
        const offen = A.min(A.k(1), luecke);
        const skala = A.min(A.k(F.skalaMax), A.sqrt(A.max(A.k(1), A.mul(offen, A.pow(kappe, A.k(-1))))));
        return { anteil: A.mul(A.min(offen, kappe), saum), skala };
    }

    // DER HALM DER FERNE (rein, über der Algebra A — der Stoff `_halmFerne` in TSL, die Linse gate:profiband P-Ferne-Halm in
    // Zahlen): die Ferne tauscht Zahl gegen BREITE, nie gegen Höhe. Die Deckung im Blick hängt allein an der Fläche der Halme
    // (Nilson 1971: Lücke exp(−G · LAI / cos θ), G = 0,5 nach Ross 1976 — die Fläche, nie ihre Teilung), also trägt der Halm die
    // Fläche s² der Größe `skala` (`_wieseFern`) in der Waagrechten: `breite` (Füße UND Breite der Halme) × `hoehe` = s²,
    // `hoehe` 1 — die ferne Wiese steht so hoch wie die nahe (Spitze 0,74 m). Die Füße streuen mit der Breite: Spike 1 machte
    // nur die Halme breiter, die Füße blieben am Ort — die Halme deckten einander (Nilsons Klumpung Ω < 1), Deckung 30–60 m
    // 77,7 % statt 97,1 %. Bis wiese-fern wuchs das Büschel gleichförmig um s (Höhe × s): bei 30 m stand die
    // Spitze 1,37 m, ab 40 m 1,85 m über dem Grund und verdeckte den Hirsch bis an den Rücken (Bauch 0,93 m, tiere.K5#1).
    static _wieseFernHalm(A, s) {
        return { breite: A.mul(s, s), hoehe: A.k(1) };
    }

    // DAS BAND DES HALMS AM SCHIRM (rein, über der Algebra A — der Stoff `_halmImJahr` in TSL, die Linse gate:profiband
    // P-Halm-Band in Zahlen): `halb` die halbe Breite des Halms an seinem Fuß in Welt-Metern (wie Vorlage, Stufe und Ferne sie
    // legen), `px` ein Pixel der Szene in Metern an seinem Abstand → die gezeichnete halbe Breite: mindestens ein halbes Pixel
    // (der Halm hält EINEN Pixel), höchstens max(`halmBand.px` / 2 Pixel, `halmBand.nahM` / 2). Die Stufe L2 trägt die Fläche
    // ihres Büschels auf einem Drittel der Füße in EINEM Dreieck je Fuß (foundry-core HALM_STUFEN): ihr Halm 131 mm breit im
    // Median (p90 162, bis 177 mm) bei 311 mm Länge, die Ferne × s² bis 6,25 — ab 5 m vor dem Auge lasen sich die Halme als flache,
    // gelbgrüne Splitter (bis 1,1 m, Radeon, Stadt und Acker 0cff336f). Die Natur trägt 1–6 mm (Lolium perenne, Go Botany),
    // die Profis halten den fernen Halm schmal und tauschen Zahl gegen Breite nur, solange er unter dem Auflösbaren bleibt
    // (Ghost of Tsushima, GDC 2021: doppelte Breite für die halbe Zahl). Die Fläche, die das Band nimmt, trägt der Grund (der
    // Wiesen-Grund ist das Mittel des Halms, `WIESEN_GRUND`); die L1 (bis 38,8 mm) steht unberührt.
    static _halmBand(A, halb, px) {
        const HB = AnazhRealm.NAH_WIESE.halmBand;
        const kappe = A.max(A.mul(px, A.k(HB.px / 2)), A.k(HB.nahM / 2));
        return A.max(A.mul(px, A.k(0.5)), A.min(halb, kappe));
    }

    // DIE GESETZE DER FERNE ALS WGSL (w25-gpu-wahl, die Wahl der GPU: Art 6 die Büschel der Ferne, `PASS_WAHL_WGSL`):
    // `_wieseFuss` und `_wieseFern` über der WGSL-Algebra (`_wgslAlgebra`) — dieselbe Quelle wie der Stoff (TSL) und die CPU
    // (Zahlen); die Zahlen des Gesetzes (`NAH_WIESE.fern`) stehen als Literale darin.
    static get WIESE_WGSL() {
        if (this.__wieseWgsl) return this.__wieseWgsl;
        const A = AnazhRealm._wgslAlgebra();
        const Q = AnazhRealm._wieseFuss(A, "v.x", "v.y", "v.z", "n.x", "n.y", "n.z", "h");
        const G = AnazhRealm._wieseFern(A, "d", "q");
        return (this.__wieseWgsl = [
            `fn wieseFuss(v: vec3f, n: vec3f, h: f32) -> f32 { return ${Q}; }`,
            `fn wieseFern(d: f32, q: f32) -> f32 { return ${G.anteil}; }`,
            // (die Kugel der Wahl wächst mit der Waagrechten des Halms, `_wieseFernHalm` breite ≥ hoehe: sie umschließt das Büschel)
            `fn wieseSkala(d: f32, q: f32) -> f32 { return ${AnazhRealm._wieseFernHalm(A, G.skala).breite}; }`,
        ].join("\n"));
    }

    // DER FUSSABDRUCK-ABSTAND (rein, über der Algebra A — dieselbe Rechnung in Takt, Sicht-Satz und Stoff): (dx, dy, dz) der
    // Fuß des Büschels vom Auge aus, (nx, ny, nz) die Normale der Ebene des Gesetzes an ihm (`_wieseHang`, ungenormt: (−gx, 1, −gz)), h die Höhe
    // des Auges über dem eigenen Boden. Die Bodenfläche je Pixel am Fuß ist dist²/sin φ = dist³/S (S = |n̂ · (Auge − Fuß)|,
    // die Höhe des Auges über der Ebene), bei `fuss` der flachen Wiese fuss³/h — Q = dist · (h/S)^⅓ ist der Abstand, in dem
    // die flache Wiese dieselbe Fläche je Pixel trägt (flach: S = h, Q = dist).
    static _wieseFuss(A, dx, dy, dz, nx, ny, nz, h) {
        const q = (a) => A.mul(a, a);
        const dist = A.sqrt(A.add(A.add(q(dx), q(dy)), q(dz)));
        const nv = A.add(A.add(A.mul(nx, dx), A.mul(ny, dy)), A.mul(nz, dz));
        const S = A.mul(A.max(nv, A.mul(nv, A.k(-1))), A.pow(A.add(A.add(q(nx), q(ny)), q(nz)), A.k(-0.5)));
        return A.mul(dist, A.pow(A.mul(h, A.pow(A.max(S, A.k(1e-3)), A.k(-1))), A.k(1 / 3)));
    }

    // DAS AUGE DER WIESE (EIN Leser für Takt und Sicht-Satz, der Stoff liest es als Uniform): die Lage und h, die Höhe über dem
    // gezeichneten Boden darunter (`_bodenSichtAt`, ohne Karte das Gesetz `_voxelSurfaceY`), mindestens `fern.auge` — die
    // Bodenfläche je Pixel an der Übergabe der flachen Wiese (`_wieseFuss`) misst an ihr.
    _wieseAuge(p) {
        const b = this._bodenSichtAt(p.x, p.z);
        const y = b == null ? this._voxelSurfaceY(p.x, p.z) : b;
        const h = Number.isFinite(y) ? p.y - y : 0;
        return { x: p.x, y: p.y, z: p.z, h: Math.max(AnazhRealm.NAH_WIESE.fern.auge, h) };
    }

    // DIE TAFEL DER FERNE (w4-wiese-takt): das Gesetz `_wieseFern` in Zahlen, EINMAL an den Stützen Q = j/16 m bis hinter
    // `bis` gefragt, diesseits des Saums (d = 0) — Schranken, kein Ersatz: der Anteil fällt in Q (und der Saum in d), also
    // liegt zwischen zwei Stützen jeder Wert zwischen ihren. Der Takt liest an ihnen die Schranke je Kachel
    // (`_wieseFernSchranke`), die Linse die Lücke und die Kappe (gate:profiband P-Ferne).
    static get WIESE_FERN_TAFEL() {
        const NW = AnazhRealm.NAH_WIESE;
        const n = Math.ceil((NW.fern.bis + 2 * NW.fern.kachel) * 16) + 2;
        const T = { je: 16, anteil: new Float64Array(n) };
        for (let j = 0; j < n; j++) T.anteil[j] = AnazhRealm._wieseFern(globalThis.__phytoCore.WIND_ZAHLEN, 0, j / 16).anteil; // prettier-ignore
        return this._einmal("WIESE_FERN_TAFEL", Object.freeze(T));
    }

    // DIE SCHRANKE DER FERNE (Takt und Sicht-Satz, rein): der höchste Anteil, den das Gesetz einem Büschel in der Lage `L`
    // gibt ({ x0, x1, z0, z1 } seiner Füße, y0–y1 ihre Höhe, gx0–gx1 · gz0–gz1 die Spanne der Ebene des Gesetzes) — für jedes Auge, das
    // bis `rand` m waagrecht und rand/4 lotrecht vom Auge A steht (der Vorlauf einer Kachel; lotrecht wandern seine Höhe über
    // der Ebene und über dem eigenen Boden gemeinsam). Der kleinste Fußabdruck-Abstand: der nächste Fuß, die höchste Ebene
    // (S ≤ |(−gx, 1, −gz) · (Auge − Fuß)|, die Ecken der Intervalle) — an der Tafel (der Saum zählt nicht: die Schranke hält
    // ohne ihn). Samt dem Band, in dem ein Büschel sinkt.
    static _wieseFernSchranke(L, A, rand) {
        const F = AnazhRealm.NAH_WIESE.fern,
            TF = AnazhRealm.WIESE_FERN_TAFEL;
        // je Achse die Spanne Fuß − Auge
        const [dx0, dx1, dz0, dz1] = [L.x0 - A.x - rand, L.x1 - A.x + rand, L.z0 - A.z - rand, L.z1 - A.z + rand];
        const naechst = (a, b) => (a > 0 ? a : b < 0 ? -b : 0);
        // n'·(Fuß − Auge) = −gx·dx + dy − gz·dz über den Ecken der Intervalle
        const span = (g0, g1, a0, a1) => [g0 * a0, g0 * a1, g1 * a0, g1 * a1];
        const sx = span(-L.gx1, -L.gx0, dx0, dx1),
            sz = span(-L.gz1, -L.gz0, dz0, dz1);
        const [hx, lx] = [Math.max(...sx) + Math.max(...sz), Math.min(...sx) + Math.min(...sz)];
        let Q = Infinity;
        for (const dh of rand ? [-rand / 4, 0, rand / 4] : [0]) {
            const [dy0, dy1] = [L.y0 - A.y - dh, L.y1 - A.y - dh];
            const S = Math.max(Math.abs(dy1 + hx), Math.abs(dy0 + lx), 1e-3);
            const dist = Math.hypot(naechst(dx0, dx1), naechst(dy0, dy1), naechst(dz0, dz1));
            Q = Math.min(Q, dist * Math.cbrt(Math.max(F.auge, A.h + dh) / S));
        }
        const j = Math.floor(Q * TF.je);
        const a = j < TF.anteil.length ? TF.anteil[j] : AnazhRealm._wieseFern(globalThis.__phytoCore.WIND_ZAHLEN, 0, Q).anteil; // prettier-ignore
        return a * (1 + F.rand);
    }

    // DIE EBENE DES GESETZES (w28-pop-treue) — die Ebene, an der das Gesetz der Ferne den Fußabdruck eines Büschels misst
    // (`_wieseFuss`: S, die Höhe des Auges über ihr): der Gradient (gx, gz) der HÖHE DER SAAT (`_terrainSaatY`: das EINE
    // Gesetzbuch der 2D-Höhe ohne den Erdbau der Orte) über dem Gitter `fern.ebene` — je Knoten die zentrale Differenz über
    // ±ebene/2, dazwischen bilinear: stetig über jede Kachel und jeden Chunk, eine Funktion von Ort und Saat, NIE einer Stufe
    // des Bodens und nie der Stunde, in der ein Ort seinen Erdbau legt (wie die Boden-Klasse, `_bodenKlasseAt`: was aus der
    // Saat würfelt, liest die Saat — ein Erdbau fällt am Ort, K69, und weckt nie den Ring der Ferne; seine Platte liegt unter
    // dem Maß des Gitters, und der Halm steht neben ihr auf dem Boden der Saat, `_imGrundriss`). Leser:
    // der Bau der Kachel der Ferne (je Büschel in die vierte Zeile seiner Instanz, `_nahWieseFernKachel` → `_nahWieseBestand`;
    // der Stoff `_halmFerne` und die Wahl der GPU, Art 6, lesen sie dort) und die Schranke des Takts (`_wieseFernLage`).
    // Bis hier las das Gesetz die STAND-Ebene des Büschels (`_slopeAt` über ±1 m der gezeichneten Karte, aus den waagrechten
    // Achsen seiner Instanz): die Karten zweier Stufen weichen um Zentimeter (Mess-Wiese, Wechsel 2→1: Mittel 0,5–0,7 cm, max
    // ~4 cm), die Ebene über ±1 m damit um bis 0,034 — in 100 m Abstand bewegt 0,01 die Höhe S um 1 m gegen 1,7 m Augenhöhe.
    // An jedem Wechsel der Stufe würfelte das Gesetz Anteil und Größe der Büschel des Chunks neu (GTX 1050, der Gang von
    // gate:pop ohne das Lebende: 550 px, davon 434 an den zwei Wechsel-Schritten; mit der Ebene des Gesetzes im Eingriff 294).
    // Das Gedächtnis hält die Höhen der Stützen unter dem Stand, den die Höhe liest (`_wieseEbeneStand`).
    _wieseHang(x, z, aus = {}) {
        const E = AnazhRealm.NAH_WIESE.fern.ebene;
        const G = this._wieseEbene || this._wieseEbeneStand();
        // die Höhe an der Stütze (a, b) des halben Gitters (Schritt ebene/2)
        const H = (a, b) => {
            const k = a + "," + b;
            let h = G.h.get(k);
            if (h === undefined) {
                h = this._terrainSaatY((a * E) / 2, (b * E) / 2);
                if (!Number.isFinite(h)) throw new Error(`Ebene der Wiese: die Höhe der Saat ist nicht endlich bei ${(a * E) / 2}, ${(b * E) / 2}`); // prettier-ignore
                if (G.h.size >= 16384) G.h.clear(); // ~1,2 km²: der Ring der Ferne trägt ~4 000 Stützen
                G.h.set(k, h);
            }
            return h;
        };
        const [u, v] = [x / E, z / E];
        const [i, j] = [Math.floor(u), Math.floor(v)];
        const [fu, fv] = [u - i, v - j];
        let [gx, gz] = [0, 0];
        for (let q = 0; q < 4; q++) {
            const [a, b] = [2 * (i + (q & 1)), 2 * (j + (q >> 1))];
            const w = (q & 1 ? fu : 1 - fu) * (q >> 1 ? fv : 1 - fv);
            gx += (w * (H(a + 1, b) - H(a - 1, b))) / E;
            gz += (w * (H(a, b + 1) - H(a, b - 1))) / E;
        }
        [aus.gx, aus.gz] = [gx, gz];
        return aus;
    }

    // DER STAND DER EBENE DES GESETZES (`_wieseHang`): ihr Gedächtnis samt seiner Generation `gen` — sie zählt hoch, wenn sich
    // ändert, was die Höhe der Saat liest (der Rausch der Saat, die Basis-Höhe, der Wasserspiegel des Netzes, das Erbgut — die
    // Welt wechselt; nie der Erdbau eines Orts); der Takt der Ferne prüft ihn je Ruf (`_nahWieseFernTakt`): eine Kachel einer
    // älteren Generation baut neu.
    _wieseEbeneStand() {
        const L = this._gelaende(),
            st = this.state;
        const jetzt = [L.noise, st.terrainBaseHeight, st.waterLevel, L.erbgut];
        const G = this._wieseEbene || (this._wieseEbene = { gen: 0, stand: [], h: new Map() });
        if (jetzt.some((x, i) => x !== G.stand[i])) Object.assign(G, { gen: G.gen + 1, stand: jetzt, h: new Map() });
        return G;
    }

    // DIE LAGE EINER KACHEL DER FERNE (vor ihrem Bau): die Höhe ihres gezeichneten Bodens an 2 × 2 Proben je Kachel der Nähe,
    // die ihr Bau liest (derselbe Leser `_bodenSichtAt`; eine Kachel der Nähe jenseits des Chunk-Rings, `_bodenKommtNie`,
    // trägt nichts und wird nicht gefragt), um den Rand eines Büschels zwischen den Proben geweitet (0,1 m), und die Spanne
    // der EBENE DES GESETZES über ihren Büscheln (`_wieseHang`: stückweise bilinear — ihre Ecken und die Knoten des Gitters
    // dazwischen tragen jedes Extrem, die Spanne ist genau; + 1e-4 für die 32 Bit der Instanz) — die Schranke des Takts
    // (`_wieseFernSchranke`) liest sie. null, solange ein Chunk unter ihr seine Karte noch bekommt (`_bodenSichtChunks`, wie
    // der Bau); eine Probe ohne Boden zählt nicht. Bis w28-pop-treue maß sie die Neigung an denselben Proben über ±1 m der
    // gezeichneten Karte (`_slopeAt`, um 0,02 geweitet).
    _wieseFernLage(fx, fz) {
        const NW = AnazhRealm.NAH_WIESE;
        const [K, k6, E] = [NW.fern.kachel, NW.kachel, NW.fern.ebene];
        const n = K / k6;
        const L = { x0: fx * K - 0.34, x1: (fx + 1) * K + 0.34, z0: fz * K - 0.34, z1: (fz + 1) * K + 0.34 };
        Object.assign(L, { y0: Infinity, y1: -Infinity, gx0: Infinity, gx1: -Infinity, gz0: Infinity, gz1: -Infinity });
        const eb = {};
        const stuetzen = (a, b) => {
            const s = [a, b];
            for (let t = Math.floor(a / E) + 1; t * E < b; t++) s.push(t * E);
            return s;
        };
        for (const z of stuetzen(L.z0, L.z1))
            for (const x of stuetzen(L.x0, L.x1)) {
                this._wieseHang(x, z, eb);
                [L.gx0, L.gx1] = [Math.min(L.gx0, eb.gx - 1e-4), Math.max(L.gx1, eb.gx + 1e-4)];
                [L.gz0, L.gz1] = [Math.min(L.gz0, eb.gz - 1e-4), Math.max(L.gz1, eb.gz + 1e-4)];
            }
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const [x0, z0] = [(fx * n + i) * k6 - 0.34, (fz * n + j) * k6 - 0.34];
                if (this._bodenKommtNie(x0, z0, x0 + k6 + 0.68, z0 + k6 + 0.68)) continue;
                if (!this._bodenSichtChunks(x0, z0, x0 + k6 + 0.68, z0 + k6 + 0.68)) return null;
                for (let q = 0; q < 4; q++) {
                    const [x, z] = [
                        x0 + (((q & 1) + 0.5) / 2) * (k6 + 0.68),
                        z0 + (((q >> 1) + 0.5) / 2) * (k6 + 0.68),
                    ];
                    const y = this._bodenSichtAt(x, z);
                    if (y === null) continue; // kein Boden an der Probe (Wasser): dort steht kein Büschel
                    [L.y0, L.y1] = [Math.min(L.y0, y - 0.1), Math.max(L.y1, y + 0.1)];
                }
            }
        // ganz jenseits des Rings: keine Probe, die Kachel trägt nichts (ihr Bau überspringt jede Kachel der Nähe)
        if (L.y0 === Infinity) Object.assign(L, { y0: 0, y1: 0, gx0: 0, gx1: 0, gz0: 0, gz1: 0 });
        return L;
    }

    // EINE KACHEL DER FERNE: die Büschel ihrer Kacheln der Nähe mit Ordnung unter `anteil` (steht die Kachel der Nähe, liest
    // sie deren Büschel), nach o geordnet — jedes, wie die Nähe es warf (dieselben Masken: Weg, Wasser, Grund der Häuser), es
    // steht unverformt —, mit den Karten und dem Wasser, die sie lasen, und den Kacheln der Nähe jenseits des Chunk-Rings,
    // die nichts trugen (`nie`, ihre Rechtecke: trägt eines Boden, baut die Kachel neu); null, solange eine Kachel der Nähe
    // auf ihren Boden wartet. Bis w28-wiese-schale las sie dazu über die 3 × 3 Gitter ihres Felds je Büschel die Grenze seiner
    // Streckung (`_wieseFernGrenzen`).
    // DER BAU IN RATEN (ein Generator, `_nahWieseFernTakt` geht ihn unter der Frist): je Zeile einer Kachel der Nähe ein Schritt
    // (`_nahWieseKachelLauf`), dann je Phase des Abschlusses. Bis hier baute sie am Stück: 33–43 ms je Kachel bei 3 ms Frist.
    *_nahWieseFernKachel(fx, fz, anteil, reich) {
        const NW = AnazhRealm.NAH_WIESE;
        const [K, k6] = [NW.fern.kachel, NW.kachel];
        const n = K / k6;
        const nw = this.state.nahWiese;
        // DIE KARTEN STEHEN (`_wieseFernBereit`, im Takt VOR Lage und Büscheln gefragt): die Kachel baut in Raten zu Ende; die
        // Karten jeder Kachel der Nähe liest sie VOR ihren Büscheln (ändert sich eine im Lauf, fällt der Satz danach)
        const [bueschel, nie] = [[], []];
        const chunkKarten = AnazhRealm._wieseKarten([
            fx * K - 0.34,
            fz * K - 0.34,
            (fx + 1) * K + 0.34,
            (fz + 1) * K + 0.34,
        ]);
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const [tx, tz] = [fx * n + i, fz * n + j];
                const [x0, z0] = [tx * k6 - 0.34, tz * k6 - 0.34];
                if (this._bodenKommtNie(x0, z0, x0 + k6 + 0.68, z0 + k6 + 0.68)) {
                    nie.push([x0, z0, x0 + k6 + 0.68, z0 + k6 + 0.68]);
                    continue;
                }
                // die Büschel der Kachel der Nähe, solange ihr Satz gilt (ein alter steht noch auf dem Boden von vorher)
                const nah = nw.kacheln.get(tx + "," + tz);
                const karten = this._bodenSichtChunks(x0, z0, x0 + k6 + 0.68, z0 + k6 + 0.68);
                if (!karten) return null;
                const b = nah && !nah.satzAlt ? nah.bueschel : yield* this._nahWieseKachelLauf(tx, tz, anteil);
                if (!b) return null;
                AnazhRealm._wieseKarten(chunkKarten, karten);
                for (const x of b) {
                    if (x.o >= anteil) break;
                    bueschel.push(x);
                }
            }
        bueschel.sort((a, b) => a.o - b.o);
        // das Wasser am Beginn des Abschlusses (die Büschel lasen es in ihren Zeilen; ändert es sich danach, fällt der Satz)
        const wasser = this._wasserKennungen(...chunkKarten.rechteck);
        // je Büschel die EBENE DES GESETZES (`_wieseHang`: gx, gz) — die vierte Zeile seiner Instanz trägt sie (`_nahWieseBestand`),
        // das Gesetz der Ferne misst an ihr; `ebene` die Generation ihres Stands (eine ältere baut neu, `_nahWieseFernTakt`)
        const hang = new Float32Array(bueschel.length * 2);
        const eb = {};
        const ebene = this._wieseEbeneStand().gen;
        for (let i = 0; i < bueschel.length; i++) {
            this._wieseHang(bueschel[i].x, bueschel[i].z, eb);
            [hang[2 * i], hang[2 * i + 1]] = [eb.gx, eb.gz];
            if ((i & 127) === 127) yield;
        }
        yield;
        const ufer = yield* this._wieseUferGrenze(bueschel, reich, wasser, chunkKarten.rechteck);
        yield;
        return Object.assign(
            { anteil, reich, chunkKarten, wasser, nie, hang, ufer, ebene, bloecke: [] },
            this._nahWieseKachelDaten(fx, fz, bueschel, K)
        );
    }

    // DAS UFER DER FERNE (siedlungslage#1, die Gras-Grenze am EINEN Spiegel): der Halm der Ferne trägt seine Fläche waagrecht
    // (`_wieseFernHalm`: Füße × s² bis `skalaMax`² = 6,25) — ein Büschel 1 m vor dem Bach streute seine Füße bis 5 m (reich 0,84 m ×
    // 6,25) über das Ufer: der Bach bei Lusi (0,4 m Wasser) lag im Bild als Grasband. Unter der Mittelwasser-Linie wurzelt keine
    // Landpflanze (Ellenberg 1996: Röhricht und Wasserpflanzen ab der Linie, das Grünland endet an ihr; gelaende-core `flussSohle`
    // voll ab 0,3 m). Je Büschel die GRENZE seiner Waagrechten: die trockene Weite vom Fuß bis zum nächsten nassen Boden
    // (`_nassAt` über `_bodenSichtAt` — das gezeichnete Wasser, der EINE Spiegel des Körpers) durch seine Weite (reich × s),
    // ohne Wasser in der Kachel `skalaMax`² (die Grenze bindet nie). DER WEG IST EIN UFER (`weg`): wo die Wege-Karte getretenen Grund
    // trägt (`_wegeFeldAt` ≥ ½: Pflaster, Gasse, Platz, Tafel — der Boden zeichnet dort Stein oder Erde, die Nähe trägt keinen Halm),
    // endet die Waagrechte ebenso; bis hier lag die Ferne bei skala 2,5 über 686 von 1 438 m² Pflaster um Nami (47,7 %). Die Weite misst `_wieseNassAbstand` über dem Rechteck samt
    // der größten Streuung — nur Kacheln, deren Netze Wasser tragen, zahlen sein Gitter. Leser: die vierte Zeile der Instanz (Element 15), der Stoff `_halmFerne`.
    // In Raten (ein Generator im Lauf der Kachel, `_nahWieseFernKachel`): das Gitter je Zeile, die Büschel je 128.
    *_wieseUferGrenze(bueschel, reich, wasser, rechteck) {
        const F = AnazhRealm.NAH_WIESE.fern;
        const frei = F.skalaMax * F.skalaMax;
        const g = new Float32Array(bueschel.length).fill(frei);
        if (!bueschel.length) return g;
        let sMax = 0;
        for (const b of bueschel) if (b.s > sMax) sMax = b.s;
        // die Weite misst `_wieseNassAbstand` (das grobe Gitter findet das Wasser und den Weg, das feine tastet die Linie)
        const ab = yield* this._wieseNassAbstand(
            rechteck[0],
            rechteck[1],
            rechteck[2],
            rechteck[3],
            reich * sMax * frei,
            true
        );
        if (!ab) return g;
        // der Schritt endet je 128 Büschel oder je 256 Punkte, die die Weite der Büschel neu fragte (das Gitter fragt erst dort)
        let p0 = ab.proben();
        for (let n = 0; n < bueschel.length; n++) {
            const b = bueschel[n];
            const d = ab(b.x, b.z, reich * b.s * frei);
            // ein Büschel, dessen Fuß im Nassen steht (d ≤ 0), wächst nicht (Grenze 0, der Stoff `_halmFerne` legt keine Fläche); am
            // Ufer reicht seine Waagrechte bis an die Linie — bis hier ragte jeder mindestens Skala 1 (0,84 m × s) ins Bett, der Bach
            // unter 2 m wuchs von beiden Ufern zu (omen-b 4.12., der Bach ist Gras)
            g[n] = d <= 0 ? 0 : Math.min(frei, d / (reich * b.s));
            if ((n & 127) === 127 || ab.proben() - p0 >= 256) {
                yield;
                p0 = ab.proben();
            }
        }
        return g;
    }

    // DER ABSTAND ZUM NASSEN BODEN über einem Rechteck samt Rand `rand` (die Weite des Halms am Ufer: die Nähe in
    // `_nahWieseKachelBueschel`, die Ferne in `_wieseUferGrenze`): null, wenn keins der Netze, die es lesen kann, Wasser trägt oder
    // kein Punkt nass ist; sonst (x, z, bis) → die Weite (m) bis zum nächsten nassen Boden (`_nassAt` über `_bodenSichtAt`, der EINE
    // Spiegel des Körpers), höchstens `bis`. Das grobe Gitter der Grenze der Ferne (1 m) findet das Wasser; am Rand des Wassers (die
    // vier Zellen um jeden nassen Knoten mit trockenem Nachbarn) tastet ein Viertel-Gitter die Linie ab, und die Weite ist die zum
    // nächsten nassen Tastpunkt weniger seiner halben Diagonale — nie überschätzt, auch nicht jenseits des Gitters (dort endet sie
    // an seinem Rand). Bis hier maß die Ferne über die Fasen-Distanz des groben Gitters allein (Rosenfeld & Pfaltz 1966): am Bach
    // der Mühle von Fresnid reichten 222 Büschel bis 0,6 m über die Linie. In Raten (ein Generator in den Läufen der Kacheln): die
    // Knoten bis zum ersten nassen je Zeile, den Rest fragt die Weite eines Büschels in seinem Schritt — bis hier am Stück.
    // `weg` (die Ferne, `_wieseUferGrenze`): auch der getretene Grund der Wege-Karte (`_wegeFeldAt` ≥ ½) gilt als Grenze.
    *_wieseNassAbstand(x0, z0, x1, z1, rand, weg = false) {
        const W = this._wasserKennungen(x0 - rand, z0 - rand, x1 + rand, z1 + rand);
        let netz = false;
        for (let i = 6; i < W.length; i += 3) if (W[i]) netz = true;
        if (!netz && !weg) return null;
        const [gx, gz] = [x0 - rand, z0 - rand];
        const nx = Math.ceil(x1 - x0 + 2 * rand) + 1;
        const nz = Math.ceil(z1 - z0 + 2 * rand) + 1;
        let proben = 0; // die gefragten Punkte (der Leser teilt seine Schritte nach ihnen, `_wieseUferGrenze`)
        const nassAm = (x, z) => {
            proben++;
            if (weg && this._wegeFeldAt(x, z) >= 0.5) return true;
            if (!netz) return false;
            const y = this._bodenSichtAt(x, z);
            return y !== null && this._nassAt(x, z, 0, y);
        };
        // DAS GITTER FRAGT NUR, WO EIN BÜSCHEL MISST (Kopf Kalt-Kosten der Ferne, Nami 5.12.): dasselbe grobe Gitter, dieselben
        // Zellen der Linie und dieselben Tastpunkte, doch jeder Knoten und jede Zelle erst, wenn die Suche eines Büschels sie
        // erreicht. Bis hier tastete die Ferne ihr ganzes Rechteck ab (12 m samt Streuung bis 10 m je Seite, am Pflaster jede
        // Kante der Gassen): 12 Kacheln der Bau-Liste in Nami 356 ms, davon 266 im Gitter, 40 065 Rufe `_nassAt` für 762 Zellen.
        // Ob überhaupt ein Knoten nass ist (sonst null wie bisher), sagt der erste nasse Knoten in der Folge der Zeilen.
        const G = new Uint8Array(nx * nz); // 0 ungefragt · 1 nass · 2 trocken
        const nassG = (i, j) => {
            const k = i + j * nx;
            if (!G[k]) G[k] = nassAm(gx + i, gz + j) ? 1 : 2;
            return G[k] === 1;
        };
        let nass = false;
        for (let j = 0; j < nz && !nass; j++) {
            for (let i = 0; i < nx; i++)
                if (nassG(i, j)) {
                    nass = true;
                    break;
                }
            yield;
        }
        if (!nass) return null;
        // die Linie: eine Zelle liegt an ihr, wenn eine ihrer Ecken ein nasser Knoten mit trockenem Nachbarn ist; je Zelle der
        // Linie 4 × 4 Tastpunkte (das Viertel-Gitter), die nassen je 1-m-Zelle ihres Orts gelistet (die Suche wächst Ring um Ring)
        const T = 4;
        const h = 1 / T;
        const trocken = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && !nassG(i, j);
        const amRand = (i, j) =>
            nassG(i, j) && (trocken(i - 1, j) || trocken(i + 1, j) || trocken(i, j - 1) || trocken(i, j + 1));
        const punkte = new Map();
        const punkteIn = (ci, cj) => {
            if (ci < 0 || cj < 0 || ci >= nx - 1 || cj >= nz - 1) return null;
            const k = ci + cj * nx;
            if (punkte.has(k)) return punkte.get(k);
            let l = null;
            if (amRand(ci, cj) || amRand(ci + 1, cj) || amRand(ci, cj + 1) || amRand(ci + 1, cj + 1))
                for (let v = 0; v <= T; v++)
                    for (let u = 0; u <= T; u++) {
                        const [x, z] = [gx + ci + u * h, gz + cj + v * h];
                        const knoten = (u === 0 || u === T) && (v === 0 || v === T);
                        if (!(knoten ? nassG(ci + (u ? 1 : 0), cj + (v ? 1 : 0)) : nassAm(x, z))) continue;
                        if (l) l.push(x, z);
                        else l = [x, z];
                    }
            punkte.set(k, l);
            return l;
        };
        const halb = h * Math.SQRT1_2;
        const ab = (x, z, bis) => {
            // jenseits des Gitters kennt es kein Wasser: die Weite ist höchstens die bis an seinen Rand
            let best = Math.min(bis, x - gx, gx + nx - 1 - x, z - gz, gz + nz - 1 - z) + halb;
            const [ci, cj] = [Math.floor(x - gx), Math.floor(z - gz)];
            for (let ring = 0; ring - 1 < best; ring++) {
                for (let b = cj - ring; b <= cj + ring; b++)
                    for (let a = ci - ring; a <= ci + ring; a++) {
                        if (Math.max(Math.abs(a - ci), Math.abs(b - cj)) !== ring) continue;
                        const l = punkteIn(a, b);
                        if (!l) continue;
                        for (let q = 0; q < l.length; q += 2) {
                            const d = Math.hypot(l[q] - x, l[q + 1] - z);
                            if (d < best) best = d;
                        }
                    }
            }
            return best - halb;
        };
        ab.proben = () => proben;
        return ab;
    }

    // DIE KARTEN EINES FELDS (`_bodenKartenStehen` prüft sie): ohne `dazu` ein leeres Feld über `rechteck`, sonst trägt `ziel`
    // jede Karte aus `dazu` samt der Lage und dem Stand, in dem sie gelesen wurde (so fällt die Kachel auch, wenn ein Chunk
    // seine Karte an Ort und Stelle neu rastert, `_bodenKarteNaht`).
    static _wieseKarten(ziel, dazu) {
        if (Array.isArray(ziel))
            return Object.assign(new Map(), { rechteck: ziel, lage: new Map(), stand: new Map(), gruen: new Map() });
        for (const [ck, m] of dazu) {
            ziel.set(ck, m);
            if (dazu.lage) ziel.lage.set(ck, dazu.lage.get(ck));
            if (dazu.stand) ziel.stand.set(ck, dazu.stand.get(ck));
            if (dazu.gruen) ziel.gruen.set(ck, dazu.gruen.get(ck));
        }
        return ziel;
    }

    // DER GRUND DER WIESE an (x, z) über dem gezeichneten Boden y mit seinem Grün `gruen` (`_bodenSichtAt` … `gruen`: die
    // Wiesen-Wache der Boden-Karte, das Pflaster deckt): das Gewicht ∈ [0, 1], mit dem die Nähe dort Wiese trägt — der Pfad
    // dünnt (`_pfadFeldAt` × `pfadDuennt`: getretene Erde, Gasse, Weg und Pflaster der Wege-Karte, der Ufer-Pfad), die Asche
    // eines Brands trägt keinen Halm, bis sie nachgrünt (`_ascheAt`, stoffe.K2#2), die Decke der Lava nie (`_lavaDeckeAt`,
    // stoffe.K3-2: glühend und erstarrt Stein), im Wasser steht nie einer (`_nassAt`, das EINE Urteil wie die Nah-Streu). Der
    // Wurf der Nähe liest es (× das Gesetz der Bodenschicht); die Ferne zeichnet dieselben Büschel — dieselben Masken.
    // `aus` (optional): `aus.tritt` = das Pfad-Feld am Fuß (der Tritt kürzt das Büschel, `NAH_WIESE.trittKuerzt`).
    _wieseGrund(x, z, y, gruen, aus) {
        // wo die Decke der Lava liegt, auch in ihrem dünnen Rand, steht kein Halm (w28-lava-zuendet: bis hier dünnte sie nur —
        // Büschel standen grün im glühenden Rand)
        if (!(gruen > 0) || this._nassAt(x, z, 0.1, y) || this._lavaDeckeAt(x, z) > 0) return 0;
        // DER ACKER TRÄGT KEINE WIESE (acker-kette 2, `_ackerGrund`): auf ihm steht die Frucht, nie ein Halm des Felds
        if (this._ackerGrund(x, z)) return 0;
        const tritt = this._pfadFeldAt(x, z, y);
        if (aus) aus.tritt = tritt;
        // × der Bewuchs der Gelände-Form (A200, gelaende-core `formWuchs`: frische Tephra und Lava sind kahl; ohne Form 1, byte-gleich)
        return (
            gruen * (1 - tritt * AnazhRealm.NAH_WIESE.pfadDuennt) * (1 - this._ascheAt(x, z)) * this._formWuchsAt(x, z)
        );
    }

    // DER BEWUCHS DER FORM an (x, z) ∈ [0, 1] (A200): das EINE Gesetz der Gelände-Form (gelaende-core `formWuchs`, dieselbe Zeile
    // wie der Wald der Ferne, voxel-worker `fernFarbeTeile`) — frische Tephra und Lava tragen keine Pflanze, der Bewuchs der Form
    // setzt allmählich ein (Primärsukzession, del Moral & Wood 1993 JVS: Mount St. Helens, die Laharen 11 Jahre danach 5,8 % Deckung);
    // gelesen von der Wiese (`_wieseGrund`, als Faktor), den Kräutern der Nah-Streu und dem Strauch-Teppich (über ihre Ordnung)
    _formWuchsAt(x, z) {
        return globalThis.__gelaendeCore.formWuchs(this._gelaende(), x, z);
    }

    // DIE KACHEL DER FERNE BEGINNT ERST, WENN DA IST, WAS SIE LIEST (w25-ankunft-block-2, die Klasse „ein Bau fällt auf null“): die
    // Weite der Büschel (`reich`, `nahWiese.reich`: ohne die gezeichneten Vorlagen zieht keine Kachel der Nähe Büschel,
    // `_nahWieseKachelBueschel`) und die Boden-Karten ihrer Kacheln der Nähe (`_bodenSichtChunks`, dieselben Rechtecke wie Lage und
    // Büschel) — der Takt fragt sie VOR Lage und Büscheln (`_nahWieseFernTakt`), danach baut die Kachel ohne Frist zu Ende. Bis
    // hier rechnete er die Lage jeder Kachel und fragte Weite und Karten erst im Bau: fehlte eines, fiel der Bau auf null und der
    // nächste Takt rechnete die Lage neu (swiftshader kalt an main 87537d3f vor dem Bild: 1 566 Rufe der Kachel, 1 293 davon null,
    // für 273 gebaute). Bis w28-wiese-schale wartete sie dazu auf die 3 × 3 Gitter ihres Felds (die Grenze der Streckung).
    _wieseFernBereit(fx, fz, reich) {
        if (!(reich > 0)) return false;
        const NW = AnazhRealm.NAH_WIESE;
        const [K, k6] = [NW.fern.kachel, NW.kachel];
        const n = K / k6;
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const [x0, z0] = [(fx * n + i) * k6 - 0.34, (fz * n + j) * k6 - 0.34];
                const [x1, z1] = [x0 + k6 + 0.68, z0 + k6 + 0.68];
                if (!this._bodenKommtNie(x0, z0, x1, z1) && !this._bodenSichtChunks(x0, z0, x1, z1)) return false;
            }
        return true;
    }

    // DER BLOCK einer Kachel der Ferne je Vorlage v (`_nahWieseBestand`): die Ordnung ihrer Büschel dieser Vorlage, je Teil der
    // Ferne die Matrizen (Basis × Teil) und der Tint — gebaut, wenn die Kachel oder die Vorlage neu kommt; der Bestand kopiert nur.
    // Die vierte Zeile der Matrix schreibt der Bestand: Element 3 und 7 die Ebene des Gesetzes (gx, gz, `_wieseHang` — das Gesetz
    // der Ferne misst an ihr), Element 11 die Ordnung (≥ 0; der Tod −1, `_bestandFamilie`), Element 15 die Grenze am Ufer (`_wieseUferGrenze`). Bis w28-pop-treue trug Element 7
    // die Ordnung und Element 11 nur den Tod, bis w28-wiese-schale Element 3 die Grenze der Streckung des Büschels.
    _nahWieseFernBlock(k, v, vl) {
        const alt = k.bloecke[v];
        if (alt && alt.flat === vl.flat) return alt;
        const m4 = this._tmpWieseM4 || (this._tmpWieseM4 = new THREE.Matrix4());
        const mw = this._tmpWieseM4b || (this._tmpWieseM4b = new THREE.Matrix4());
        const idx = [];
        for (let i = 0; i < k.bueschel.length; i++) if (k.bueschel[i].vorlage === v) idx.push(i);
        const B = { flat: vl.flat, o: new Float64Array(idx.length), farben: new Float32Array(idx.length * 3) };
        B.hang = new Float32Array(idx.length * 2);
        B.ufer = new Float32Array(idx.length);
        B.matrizen = vl.fern.map(() => new Float32Array(idx.length * 16));
        idx.forEach((i, n) => {
            B.o[n] = k.bueschel[i].o;
            B.hang.set(k.hang.subarray(i * 2, i * 2 + 2), n * 2);
            B.ufer[n] = k.ufer[i];
            B.farben.set(k.farben.subarray(i * 3, i * 3 + 3), n * 3);
            m4.fromArray(k.basis, i * 16);
            vl.fern.forEach((a, j) => B.matrizen[j].set(mw.multiplyMatrices(m4, a.lokal).elements, n * 16));
        });
        k.bloecke[v] = B;
        return B;
    }

    // Die Daten einer Kachel (Kante K, die Ferne trägt ihre eigene): je Büschel die Basis-Matrix (Ort · Hang · Drehung · Skala
    // — die Welt-Skala des Studio-Teils hängt der Bestand an, `_nahWieseBestand`; die Stufe hält die GPU) und sein Tint
    // (`farben`, n×3) und die Kachel-Kugel ohne Büschel-Radius (grober Cull vor dem Büschel-Test). DER HANG (w4-gras-l2): das Büschel steht
    // auf der Ebene seines Hangs (der Gradient gx, gz aus `_slopeAt`, den die Platzierung ohnehin liest) — y += gx·x + gz·z
    // über seiner Fläche, die Halme bleiben lotrecht. Bis dahin lag der Fuß jedes Büschels waagrecht in der Höhe seiner Mitte:
    // für die Nähe (0,5 m Radius) wenige Zentimeter, für die damals gestreckte Ferne (bis 7,4 m) an der Mess-Wiese p90 0,5–1,0 m
    // Luft oder Boden über den Halmen.
    _nahWieseKachelDaten(tx, tz, bueschel, K = AnazhRealm.NAH_WIESE.kachel) {
        const n = bueschel.length;
        const basis = new Float32Array(n * 16);
        const farben = new Float32Array(n * 3);
        const m4 = this._tmpWieseM4 || (this._tmpWieseM4 = new THREE.Matrix4());
        const q = this._tmpWieseQ || (this._tmpWieseQ = new THREE.Quaternion());
        const pv = this._tmpWieseP || (this._tmpWieseP = new THREE.Vector3());
        const sv = this._tmpWieseS || (this._tmpWieseS = new THREE.Vector3());
        const up = this._tmpWieseUp || (this._tmpWieseUp = new THREE.Vector3(0, 1, 0));
        let y0 = Infinity,
            y1 = -Infinity,
            sMax = 0,
            gMax = 0;
        for (let i = 0; i < n; i++) {
            const b = bueschel[i];
            pv.set(b.x, b.y, b.z);
            q.setFromAxisAngle(up, b.rot);
            sv.set(b.s, b.s, b.s);
            const e = m4.compose(pv, q, sv).elements;
            const [gx, gz] = [b.gx || 0, b.gz || 0];
            for (let c = 0; c < 3; c++) e[4 * c + 1] += gx * e[4 * c] + gz * e[4 * c + 2];
            m4.toArray(basis, i * 16);
            farben.set(b.f, i * 3);
            if (b.y < y0) y0 = b.y;
            if (b.y > y1) y1 = b.y;
            if (b.s > sMax) sMax = b.s;
            gMax = Math.max(gMax, Math.hypot(gx, gz));
        }
        return {
            bueschel,
            basis,
            farben,
            mx: (tx + 0.5) * K,
            mz: (tz + 0.5) * K,
            y0: n ? y0 : 0,
            y1: n ? y1 : 0,
            sMax,
            gMax,
        };
    }

    // Die Senken einer Vorlage × Stufe: je Studio-Teil EINE InstancedMesh für den ganzen Ring (`nahWiese:L<stufe>:<v>:<p>`,
    // ein oberster Knoten der Szene — die Täter-Klasse faltet den Namen auf `nahWiese:L<stufe>`, die Band-Linse nennt jede
    // Stufe beim Namen). Sie hält die Studio-Geometrie ihres Teils (`_liveRefs` der Cache-Gruppe), solange sie lebt; ein neues Studio-Asset
    // (Saison) ersetzt die Senken der Vorlage. Die Sicht-Kugel der Vorlage: Höhe der Mitte und Radius in Büschel-Skala 1
    // (die waagrechte Lage der Mitte geht in den Radius — der Büschel dreht um die Hochachse). Ihre WEITE: die weiteste Ecke
    // um den Fuß, waagrecht, je Büschel-Skala 1 — jede Ecke jedes Teils in seiner lokalen Matrix (die Weite der Büschel,
    // `nahWiese.reich`, liest sie).
    _nahWieseSenken(v, stufe, fl) {
        const nw = this.state.nahWiese;
        const kopf = `${v}:L${stufe}`;
        const alt = nw.vorlagen.get(kopf);
        if (alt && alt.flat === fl) return;
        if (alt) for (const a of alt.senken.concat(alt.fern)) this._nahWieseSenkeFaellt(a);
        const kugel = this._tmpWieseKugel || (this._tmpWieseKugel = new THREE.Sphere());
        const ecke = this._tmpWieseEcke || (this._tmpWieseEcke = new THREE.Vector3());
        const senken = [];
        // DIE FERNE zeichnet die Stufe L2 derselben Vorlage (`nahWiese:Lf:<v>:<teil>` — eine Stufe der Nah-Wiese, die Boden-Schicht
        // wie sie; ihr Stoff `_halmFerne`); ihre
        // Ordnung liest der Stoff am Ursprung der Instanz — der Teil darf ihn nicht verschieben (sonst trüge jeder Teil eines
        // Büschels eine andere Ordnung als die, nach der die Kachel sie wählte)
        const fern = [];
        let cy = null,
            r = 0,
            weite = 0;
        for (let p = 0; p < fl.leaves.length; p++) {
            const lf = fl.leaves[p];
            if (!lf || !lf.geom || !lf.mat)
                throw new Error(
                    `Nah-Wiese: Vorlage ${kopf} Teil ${p} ohne Geometrie oder Stoff — kein stiller Ausfall`
                );
            const senke = (key, name, mat) => {
                const a = { key, name, geo: lf.geom, mat, lokal: lf.localMatrix, leafKey: lf.leafKey, quelle: lf._srcGroup || null, mesh: null, kap: 0, anzahl: 0, anders: false, wachse: 0 }; // prettier-ignore
                if (a.quelle) a.quelle._liveRefs = (a.quelle._liveRefs || 0) + 1;
                this._senkeMesh(a, 256, this.state.scene);
                nw.senken.set(a.key, a);
                return a;
            };
            senken.push(senke(`${kopf}:${p}`, `nahWiese:L${stufe}:${v}:${p}`, lf.mat));
            if (stufe === 2) {
                const e = lf.localMatrix.elements;
                if (e[12] !== 0 || e[13] !== 0 || e[14] !== 0)
                    throw new Error(`Nah-Wiese: Vorlage ${kopf} Teil ${p} verschiebt ihren Ursprung — die Ferne liest seine Ordnung dort`); // prettier-ignore
                // der Stoff der Ferne kürzt jeden Halm im Jahr um seinen Fuß (`aCenter`; die Ähre trägt den Fuß ihres Stängels
                // von Geburt, emitGrass) — eine Vorlage ohne Ecken bricht laut
                if (!lf.geom.attributes.aCenter)
                    throw new Error(`Nah-Wiese: Vorlage ${kopf} ohne Ecken (aCenter) — die Ferne kürzt ihre Halme um ihre Füße`); // prettier-ignore
                fern.push(senke(`fern:${v}:${p}`, `nahWiese:Lf:${v}:${p}`, this._halmFerne(lf.mat)));
            }
            if (!lf.geom.boundingSphere) lf.geom.computeBoundingSphere();
            kugel.copy(lf.geom.boundingSphere).applyMatrix4(lf.localMatrix);
            if (cy === null) cy = kugel.center.y;
            r = Math.max(r, kugel.radius + Math.hypot(kugel.center.x, kugel.center.z) + Math.abs(kugel.center.y - cy));
            for (let i = 0, P = lf.geom.attributes.position; i < P.count; i++) {
                ecke.fromBufferAttribute(P, i).applyMatrix4(lf.localMatrix);
                weite = Math.max(weite, Math.hypot(ecke.x, ecke.z));
            }
        }
        nw.vorlagen.set(kopf, { flat: fl, senken, fern, cy: cy || 0, r, weite });
        nw.neu = true;
    }

    // Eine Senke fällt (ihre Vorlage wurde ersetzt): die Mesh verlässt die Szene, die Studio-Referenz geht zurück — war
    // die Cache-Gruppe geräumt (LRU), fällt ihre Geometrie jetzt.
    _nahWieseSenkeFaellt(a) {
        const nw = this.state.nahWiese;
        if (a.mesh) {
            if (a.mesh.parent) a.mesh.parent.remove(a.mesh);
            this._instanzAbschied(a.mesh);
            a.mesh = null;
        }
        nw.senken.delete(a.key);
        this._foundryLoslassen(a.quelle);
    }

    // DER BESTAND DER NÄHE (w25-gpu-wahl, Atlas Schnitt 2 — Tsushima: die Kachel ist Daten, die GPU wählt). Bis hier legte der
    // Sicht-Satz (`_nahWieseSicht`) je neuer Lage jedes Büschel diesseits der Übergabe neu: Stufe (`_nahStufe`), Sicht
    // (`_passTrifft`), 16 Zahlen und den Ton je Teil in seine Senke (der Spike w25 maß an der Mess-Wiese im Gang, Radeon, den Satz
    // samt Ferne 3,1/11,5 ms Mittel/p95 je Bild). Jetzt trägt jede Senke der Nähe (Vorlage × Stufe × Teil) JEDES Büschel ihrer
    // Vorlage im Ring, je Kachel ein BLOCK (gleiche Plätze in jeder Senke der Vorlage, Basis × Teil, die vierte Zeile der Matrix
    // trägt den Fuß — Element 3 x, 7 z — und die Weite, Element 11: die Übergabe `radius`), geschrieben nur bei Geburt und Tod
    // einer Kachel (`_bestandFamilie`). Die Wahl der GPU (`PASS_WAHL_WGSL`, Art 5) urteilt je Büschel und Pass: die Stufe nach
    // `_nahStufe` (L1 bis `stufe1`, gehalten bis `stufe1Rand` dahinter — der ZUSTAND je Platz, `_naheZustand`), die Übergabe
    // `radius` an die Ferne, dann die Sicht; jede Senke ihre Stufe.
    // Je Takt (`_tickNahWiese`), am Anfang und nach dem Bau; ohne Änderung ein Gang über die Kacheln. Rückgabe: geschrieben?
    _nahWieseBestand() {
        const st = this.state,
            nw = st.nahWiese,
            NW = AnazhRealm.NAH_WIESE;
        if (!nw) return false;
        const B = nw.bestand || (nw.bestand = {});
        const m4 = this._tmpWieseM4 || (this._tmpWieseM4 = new THREE.Matrix4());
        const mw = this._tmpWieseM4b || (this._tmpWieseM4b = new THREE.Matrix4());
        const cam = this._lodAuge() || st.camera.position; // das EINE Auge (die Stufe des Platzes aus dem Jetzt)
        const fern = nw.fern ? nw.fern.kacheln : new Map();
        // DIE FAMILIEN: je Vorlage die Nähe (jede Senke beider Stufen, Basis × Teil, der Fuß in Element 3 und 7), je Vorlage die
        // Ferne (die Teile der Stufe L2 mit dem Gesetz der Ferne, `_nahWieseFernBlock`: die Ebene des Gesetzes in 3 und 7, die
        // Ordnung in 11). Je Block: Zahl und Schreiber an seinen ersten Platz.
        const familien = [];
        for (let v = 0; v < 2; v++) {
            const [l1, l2] = [nw.vorlagen.get(`${v}:L1`) || null, nw.vorlagen.get(`${v}:L2`) || null];
            familien.push({
                key: "nah" + v,
                v,
                ident: [l1, l2],
                senken: l1 && l2 ? l1.senken.concat(l2.senken) : null,
                kacheln: nw.kacheln,
                block: (k) => {
                    const idx = [];
                    for (let i = 0; i < k.bueschel.length; i++) if (k.bueschel[i].vorlage === v) idx.push(i);
                    return {
                        n: idx.length,
                        schreib: (s0, senken, nah) =>
                            idx.forEach((i, j) => {
                                const b = k.bueschel[i],
                                    o = (s0 + j) * 16;
                                m4.fromArray(k.basis, i * 16);
                                for (const a of senken) {
                                    const arr = a.mesh.instanceMatrix.array;
                                    arr.set(mw.multiplyMatrices(m4, a.lokal).elements, o);
                                    [arr[o + 3], arr[o + 7], arr[o + 11]] = [b.x, b.z, NW.radius];
                                    a.mesh.instanceColor.array.set(k.farben.subarray(i * 3, i * 3 + 3), (s0 + j) * 3);
                                }
                                // der Zustand des Platzes aus dem Jetzt (`_nahStufe` ohne Gedächtnis)
                                nah[j] = this._stufeAbstand(Math.hypot(b.x - cam.x, b.z - cam.z)) <= NW.stufe1 ? 1 : 0;
                            }),
                    };
                },
            });
            familien.push({
                key: "fern" + v,
                v,
                ident: [l2],
                senken: l2 && l2.fern.length ? l2.fern : null,
                kacheln: fern,
                block: (k) => {
                    const F = this._nahWieseFernBlock(k, v, l2);
                    return {
                        n: F.o.length,
                        schreib: (s0, senken) =>
                            senken.forEach((a, j) => {
                                const arr = a.mesh.instanceMatrix.array;
                                arr.set(F.matrizen[j], s0 * 16);
                                for (let n = 0, o = s0 * 16; n < F.o.length; n++, o += 16) [arr[o + 3], arr[o + 7], arr[o + 11], arr[o + 15]] = [F.hang[2 * n], F.hang[2 * n + 1], F.o[n], F.ufer[n]]; // prettier-ignore
                                a.mesh.instanceColor.array.set(F.farben, s0 * 3);
                            }),
                    };
                },
            });
        }
        // GEBURT UND TOD nur, wenn eine Kachel, eine Vorlage oder die Ferne sich änderte (`nw.neu`, w27-takt-streu: der Stand
        // kostet nichts — vorher ging jeder Takt jede Familie über jede Kachel); der Stempel unten jedes Mal
        const neu = nw.neu === true || nw.neu === undefined;
        nw.neu = false;
        let anders = false;
        for (const f of neu ? familien : AnazhRealm.STAND_LEER) {
            let F = B[f.key];
            // eine neue Vorlage (Saison, Studio): ihre Senken sind neu — jede Kachel wird in ihnen neu geboren
            if (!F || F.ident.some((x, i) => x !== f.ident[i]))
                F = B[f.key] = { ident: f.ident, frei: [], hoch: 0, bloecke: new Map() };
            const nahe = f.key.startsWith("nah") ? "wiese:" + f.key : null;
            if (f.senken && this._bestandFamilie(F, f, nahe)) anders = true;
            if (f.senken && nahe) this._naheMelden(nahe, F.hoch, f.senken);
        }
        if (neu) this._naheZustand();
        // DER STEMPEL DER WAHL auf jeder Senke (auch der gewachsenen), die Art und ihre Größen: die Nähe (5) ihre Stufe, die
        // Basis ihres Zustands, wer ihn schreibt (der erste Teil der L1), das Band (Übergabe, Stufe 1, ihr Rand); die Ferne (6) die
        // Übergabe und den Rand des Anteils. Bis ihre Arena sie nimmt, zählt eine Senke 0
        // und meldet sich selbst (ihr Zeichner trüge den ganzen Bestand).
        const kann = AnazhRealm._arenaKann(st.renderer),
            webgl = !kann && !!(st.renderer && st.renderer.backend && st.renderer.backend.isWebGLBackend === true);
        for (const f of familien) {
            const F = B[f.key];
            if (!f.senken || !F) continue;
            const basis = f.key.startsWith("nah") ? this._naheBasis("wiese:" + f.key) : 0;
            f.senken.forEach((a, p) => {
                const art = f.key.startsWith("nah") ? 5 : 6;
                const stufe = art === 5 && f.ident[0].senken.includes(a) ? 1 : 2;
                Object.assign(a.mesh, {
                    __wahlGpu: true,
                    __bereiche: true, // jeder Schreiber des Bestands setzt seine Bereiche (`_block` kopiert nur sie)
                    __wahlFenster: art === 5 ? [5, stufe, basis, stufe === 1 && p === 0 ? 1 : 0] : [6, 0, 0, 0],
                    __wahlNah: art === 5 ? [NW.radius, NW.stufe1, NW.stufe1Rand] : [NW.radius, NW.fern.rand, 0],
                });
                a.anzahl = F.hoch;
                if (!a.mesh.__arena && kann) AnazhRealm._arenaMelden(a.mesh);
                // die Zahl ist der Bestand: wartet die Senke auf ihre Arena, zieht ihr Zeichner sie nicht (`_instanzZeichnerKlasse`).
                // OHNE GEOMETRIE-ARENA (WebGL2, `__arenaOhne`) wählt niemand: die Ferne zeichnet ihren Bestand voll
                // (ihr Stoff legt das Gesetz je Instanz selbst, `_halmFerne`), die Nähe nicht (sie stünde in beiden Stufen); der
                // Null-Renderer zeichnet nie
                AnazhRealm._instanzZahl(a.mesh, kann || (webgl && art !== 5) ? F.hoch : 0);
            });
        }
        return anders;
    }

    // DIE FAMILIE EINES BESTANDS (`_nahWieseBestand`, `_nahStreuBestand` — Tsushima: die Kachel ist Daten, die GPU wählt): Senken
    // mit gleichen Plätzen, je Kachel ein BLOCK, geschrieben NUR bei Geburt und Tod. Der Tod: die Plätze eines Blocks, dessen
    // Kachel ging oder neu baute (ihre Identität in `f.kacheln` wechselte), werden leer — die Matrix null (ein Zeichner ohne
    // Arena zieht ein Nichts) und Element 11 = −1 (die Wahl verwirft sie) —, ihr Raum wird frei; die Geburt nimmt den ersten
    // freien Raum, der passt, sonst das Ende (eine Senke ohne Mesh oder ohne Platz wächst, `_senkeMesh`), die Arena kopiert nur
    // diese Bereiche (`_block`). `nahe` (der Schlüssel einer Familie der Nähe, Art 5): der Schreiber legt je Platz seine Stufe aus
    // dem Jetzt (`nah[j]` 1/0), der Zustand nimmt sie (`_naheZustand`). Rückgabe: geschrieben?
    _bestandFamilie(F, f, nahe) {
        const geaendert = new Set();
        for (const [key, b] of F.bloecke) {
            if (f.kacheln.get(key) === b.k) continue;
            for (const a of f.senken) {
                const arr = a.mesh.instanceMatrix.array;
                arr.fill(0, b.s * 16, (b.s + b.n) * 16);
                for (let j = 0; j < b.n; j++) arr[(b.s + j) * 16 + 11] = -1;
                a.mesh.instanceMatrix.addUpdateRange(b.s * 16, b.n * 16);
                geaendert.add(a);
            }
            F.bloecke.delete(key);
            AnazhRealm._raumGib(F.frei, b.s, b.n);
        }
        for (const [key, k] of f.kacheln) {
            if (F.bloecke.has(key)) continue;
            const bl = f.block(k, key);
            let s0 = bl.n ? AnazhRealm._raumNimm(F.frei, bl.n) : 0;
            if (s0 < 0) ((s0 = F.hoch), (F.hoch += bl.n));
            F.bloecke.set(key, { k, s: s0, n: bl.n });
            if (!bl.n) continue;
            for (const a of f.senken)
                if (!a.mesh || F.hoch > a.kap) {
                    a.anzahl = a.mesh ? a.kap : 0;
                    this._senkeMesh(a, Math.ceil(F.hoch * 1.5) + 64, this.state.scene);
                }
            const nah = nahe ? new Uint32Array(bl.n) : null;
            bl.schreib(s0, f.senken, nah);
            if (nah) this._naheStand().neu.push(nahe, s0, nah);
            for (const a of f.senken) {
                a.mesh.instanceMatrix.addUpdateRange(s0 * 16, bl.n * 16);
                a.mesh.instanceColor.addUpdateRange(s0 * 3, bl.n * 3);
                geaendert.add(a);
            }
        }
        // die Zahl: der höchste lebende Platz (oben frei gewordener Raum fällt ab)
        let hoch = 0;
        for (const b of F.bloecke.values()) hoch = Math.max(hoch, b.s + b.n);
        if (hoch < F.hoch) {
            AnazhRealm._raumAbschneiden(F.frei, hoch);
            F.hoch = hoch;
        }
        for (const a of geaendert) {
            a.mesh.instanceMatrix.needsUpdate = true;
            a.mesh.instanceColor.needsUpdate = true;
        }
        return geaendert.size > 0;
    }

    // EINE FAMILIE DER NÄHE meldet sich beim Zustand (`_naheZustand`) mit ihrer Zahl (`hoch`) und ihren Senken — wächst der
    // Zustand, legt er die Basis jeder gemeldeten Senke neu (`_naheBasis`).
    _naheMelden(key, hoch, senken) {
        const N = this._naheStand();
        let i = N.index.get(key);
        if (i === undefined) N.index.set(key, (i = N.index.size));
        N.hoch[i] = hoch;
        N.senken[i] = senken;
    }
    _naheBasis(key) {
        const N = this._naheStand();
        return N.basis[N.index.get(key)] | 0;
    }
    _naheStand() {
        return (this.state.nahe ||= { index: new Map(), hoch: [], senken: [], cap: [], basis: [], zustand: null, neu: [], sprung: false }); // prettier-ignore
    }

    // DER ZUSTAND DER NÄHE auf der GPU (Art 5): je Familie (die Vorlagen der Wiese, je Art und Gestalt die Streu) ihr Raum von
    // `cap` Plätzen ab ihrer Basis, je Platz zwei Hälften (die Wahl liest die eine und schreibt die andere, im Wechsel je
    // Hauptbild, in dem die Nähe rechnet, `_wahlRechnen`). Wächst eine Familie über ihren Raum oder kommt eine hinzu, legt er jeden Raum nach seiner Zahl
    // neu (frisch null: jeder Platz wählt aus dem Jetzt), und jede Senke der Nähe trägt ihre neue Basis; sonst schreibt nur die
    // Geburt — je Block EIN Schreiben (`nahe.neu`: Familie, erster Platz, die Stufe je Platz aus dem Jetzt).
    _naheZustand() {
        const st = this.state,
            N = this._naheStand();
        const dev = AnazhRealm._arenaKann(st.renderer) ? st.renderer.backend.device : null;
        const neu = N.neu;
        N.neu = [];
        if (!dev) return;
        const raum = (h) => 2 ** Math.ceil(Math.log2((h | 0) * 1.25 + 64));
        if (!N.zustand || N.cap.length < N.index.size || N.hoch.some((h, i) => h > N.cap[i])) {
            if (N.zustand)
                setTimeout(
                    (
                        (b) => () =>
                            b.destroy()
                    )(N.zustand),
                    0
                ); // nach dem Submit des Bilds
            let summe = 0;
            for (let i = 0; i < N.index.size; i++) {
                [N.cap[i], N.basis[i]] = [raum(N.hoch[i]), summe];
                summe += N.cap[i];
            }
            N.zustand = dev.createBuffer({ label: "nahe-zustand", size: Math.max(summe, 64) * 2 * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }); // prettier-ignore
            N.senken.forEach((senken, i) => {
                for (const a of senken || AnazhRealm.STAND_LEER)
                    if (a.mesh && a.mesh.__wahlFenster) a.mesh.__wahlFenster = [5, a.mesh.__wahlFenster[1], N.basis[i], a.mesh.__wahlFenster[3]]; // prettier-ignore
            });
        }
        for (let i = 0; i < neu.length; i += 3) {
            const nah = neu[i + 2],
                u = new Uint32Array(nah.length * 2);
            for (let j = 0; j < nah.length; j++) u[2 * j] = u[2 * j + 1] = nah[j];
            dev.queue.writeBuffer(N.zustand, (N.basis[N.index.get(neu[i])] + neu[i + 1]) * 8, u);
        }
    }

    // DAS AUGE DER WIESE JE HAUPTBILD (`_passSicht`, vor der Wahl der GPU — die CPU schreibt je Bild nur Kamera und Zeit): die
    // Lage und die Höhe über dem eigenen Boden (`_wieseAuge`) — der Stoff der Ferne liest sie (`_halmFerneAuge`),
    // die Wahl der GPU ebenso (`nw.auge`, die Lage `auge.w`); die Breite des Pixels der Szene (`_halmFernePixel`: der EINE Schirm
    // `_schirm` × die Szenen-Skala); ein Sprung des Auges (`_augeSprung`) lässt die Stufe jeder Nähe einmal aus dem Jetzt wählen.
    // Bis w25-gpu-wahl wählte hier der Sicht-Satz (`_nahWieseSicht`) je neuer Lage jedes Büschel der Nähe und hielt die Ferne
    // über den Weg (`_nahWieseFernSatz`, `_wieseFernWahl` je Kachel an der Schranke ihres Ankers) — beides wählt jetzt die GPU.
    _wieseAugeTakt(kamera) {
        const nw = this.state.nahWiese;
        if (!kamera) return;
        const we = kamera.matrixWorld.elements;
        // ein Sprung des Auges: die Stufe jeder Nähe (Wiese und Streu) wählt einmal aus dem Jetzt
        const N = this.state.nahe;
        if (N && this._augeSprung(N, we[12], we[13], we[14])) N.sprung = true;
        if (!nw) return;
        const auge = (nw.auge = this._wieseAuge({ x: we[12], y: we[13], z: we[14] }));
        if (this._halmFerneAuge) this._halmFerneAuge.value.set(auge.x, auge.y, auge.z, auge.h);
        if (this._halmFernePixel) {
            const pxJeM = this._schirm().pxJeM;
            this._halmFernePixel.value = pxJeM > 0 ? 1 / (pxJeM * this._szeneSkalaWirk()) : 0;
        }
    }

    // ═══ DIE NAH-STREU (Waldboden 04.10.) ═══
    // Nah am Auge wächst der Boden aus dem Pflanzen-Studio: Farn · Gestrüpp · Blume · Schilf · liegendes Totholz ·
    // Stumpf · Geröll, gesetzt nach dem EINEN Boden-Gesetz (`placement.boden`, ring "nah"; Auswerter
    // `__phytoCore.bodenGewicht` — derselbe, mit dem der Labor-Wald pflanzt) und gebaut über die Foundry
    // (`_foundryFlattenFor`: kindStages · budget.gestalten). Der Host erzeugt keine Gestalt — der Klein-Vegetations-
    // Zwilling (eigene Strip-/Kreuz-Geometrie je Art, Deko-Fernfeld, Deck-Streu) ist gefallen. Kosten an den SCHIRM
    // gebunden: ein Kachel-Ring um die Kamera (NAH_STREU), L0 im Armlängen-Kreis (`stufe0`), jenseits die leichte
    // Stufe der Art, das Rand-Band dünnt. Je Art × Gestalt × Stufe × Teil EINE Senke `streuNah:…` (die Daten des
    // Rings), eine Kachel ist ein BLOCK darin; gezeichnet wird je STOFF in seiner Arena, die EINE Wahl der GPU wählt je
    // Pflanze und Pass Stufe, Rand-Band und Sicht (`_nahStreuBestand`). Jenseits des Rings trägt der Boden (Boden-Farbe) und
    // die Strauch-/Blumen-Schicht der Streu-Regionen.
    static get NAH_STREU() {
        return this._einmal(
            "NAH_STREU",
            Object.freeze({ kachel: 4, zelle: 2, stufe0: 3.5, stufe0Rand: 0.75, radius: 24, rand: 5, kachelnJeTakt: 3 })
        );
    }

    // Was eine Boden-Art beim Pflücken gibt — Spieler-Ökonomie, keine Gestalt: je Studio-kind.
    static get STREU_ERNTE() {
        return this._einmal(
            "STREU_ERNTE",
            Object.freeze({
                fern: "kraut",
                reed: "kraut",
                brush: "kraut",
                flower: "kraut",
                grass: "kraut", // die Büschel der Nah-Wiese — sie gibt nur die Mahd (halten.K3), die Hand pflückt kein Gras
                rock: "stein",
                deadwood: "holz",
            })
        );
    }

    // Die Arten der Nah-Streu: die Boden-Zeilen mit ring "nah", deren Preset das LIVE-Buch trägt, nach Namen
    // sortiert (die Wurf-Reihenfolge ist Daten-Identität). null, solange Buch oder Render-Config fehlen — die Streu
    // wartet, sie rät nie.
    _nahStreuArten() {
        const cfg = AnazhRealm._studioRenderConfig;
        const buch = this._foundry ? this._foundry.recipes : null;
        if (!cfg || !buch) return null;
        // Buch und Render-Config docken in EINER Nachricht: steht beides, ist ein fehlendes Boden-Gesetz oder eine
        // Boden-Zeile ohne Rezept ein KERN-PFLICHT-Bruch (laut), nie eine still leere Nah-Streu.
        const boden = cfg.placement ? cfg.placement.boden : null;
        if (!boden) return AnazhRealm._kernPflichtBruch("phyto:placement.boden");
        const c = this._nahStreuArtenCache;
        if (c && c.boden === boden && c.buch === buch) return c.arten;
        const arten = [];
        for (const id of Object.keys(boden).sort()) {
            const zeile = boden[id];
            if (!zeile || zeile.ring !== "nah") continue;
            const rec = buch[id];
            if (!rec) return AnazhRealm._kernPflichtBruch("phyto:placement.boden." + id + " (kein Rezept im Buch)");
            // Die Weite der Art (Studio-Zeile `weite`, m): kleine Arten enden früher, keine reicht über den Ring.
            const weite = Math.min(AnazhRealm.NAH_STREU.radius, Number.isFinite(zeile.weite) ? zeile.weite : Infinity);
            arten.push({ id, zeile, kind: rec.kind, ernte: AnazhRealm.STREU_ERNTE[rec.kind] || null, weite });
        }
        this._nahStreuArtenCache = { boden, buch, arten };
        return arten;
    }

    // Das Gewicht einer Nah-Streu-Art nach dem Boden-Gesetz (`core.bodenGewicht`) über der Höhe über dem Wasser: das
    // Ufer-Band (Schilf) über beiden Bezügen — See/Meer voll, der Fluss mit seiner Kronen-Blende, das Maximum (stetig über
    // die Krone, wie Strand und Schlick in `_bodenFarbeAt`); jede andere Art über der EINEN Wahrheit am Körper (`u.ufer` =
    // Boden − `_koerperWasser`). `uf` = `_waterLevelAt(x, z, aus)`, `y` der Boden.
    _nahStreuBodenGewicht(core, zeile, u, uf, y) {
        if (!zeile.ufer) return core.bodenGewicht(zeile, u);
        let w = core.bodenGewicht(zeile, Object.assign({}, u, { ufer: y - uf.see }));
        if (uf.fluss !== null && uf.ufer > 0)
            w = Math.max(w, uf.ufer * core.bodenGewicht(zeile, Object.assign({}, u, { ufer: y - uf.fluss })));
        return w;
    }

    // Die Pflanzen einer Kachel nach dem Boden-Gesetz: je Zelle (NAH_STREU.zelle) EINE Umwelt-Messung (das Licht der
    // stehenden Kronen `_bodenLichtFeld` · Feuchte · Höhe über dem Wasser · Steinigkeit · Hang, die Welt-Leser), je Art λ = dichte · Zellfläche ·
    // Gewicht · Last-Dichte (`_effectiveFoliageDensity`), n = ⌊λ + Wurf⌋. Der Wurf-Strom je (Zelle, Art) hängt nur
    // an der Zelle (Γ5): dieselbe Streu bei jedem Besuch, und eine dünnere Last ist ein Präfix der vollen (die
    // Ernte-Identität `gi|gj|art|i` bleibt). Fuß und Hang auf dem GERENDERTEN Boden (der EINE Leser `_bodenSichtAt`, am
    // Chunk-Rand die Karte des Nachbarn), Pfade bleiben frei, kein Haus trägt Streu (`_naturSetzen`), nur Arten mit Ufer-Band
    // stehen im Wasser — im GEZEICHNETEN (`_koerperWasser`). Rückgabe { items, chunks, wasser } (`chunks`: die Karten, die
    // die Kachel las, `_bodenSichtChunks`; `wasser`: die Kennungen des gezeichneten Wassers, `_wasserKennungen`) oder null,
    // solange einer dieser Chunks noch keine Boden-Karte hat.
    _nahStreuKachel(tx, tz, arten) {
        const NS = AnazhRealm.NAH_STREU;
        const core = typeof globalThis !== "undefined" ? globalThis.__phytoCore : null;
        if (!core || typeof core.bodenGewicht !== "function")
            throw new Error("_nahStreuKachel: das Boden-Gesetz (__phytoCore.bodenGewicht) fehlt");
        const K = NS.kachel;
        // Die Nah-Streu ist ein Wurf des Feldes: trägt die Wildnis die Kachel nicht, trägt sie nur die Stümpfe der Taten.
        if (!this._wildnisTraegt((tx + 0.5) * K, (tz + 0.5) * K))
            return { items: this._tatStuempfe(tx, tz, arten), chunks: new Map(), wasser: [] };
        // jede Pflanze steht in der Kachel (Zell-Mitte ± halbe Zelle): ihr Boden sind die Karten dieses Rechtecks
        const chunks = this._bodenSichtChunks(tx * K, tz * K, (tx + 1) * K, (tz + 1) * K);
        if (!chunks) return null; // der Boden steht noch nicht — die Kachel wartet
        const items = this._tatStuempfe(tx, tz, arten);
        const seedInt = this._forestSeedInt();
        const last = this._effectiveFoliageDensity();
        const Z = NS.zelle;
        const n = Math.round(K / Z);
        const boden = (px, pz) => {
            const v = this._bodenSichtAt(px, pz);
            return v === null ? NaN : v;
        };
        const licht = this._bodenLichtFeld(tx * K, tz * K, (tx + 1) * K, (tz + 1) * K);
        const [WO, FV] = [this._gelaende().ort.wuchs, AnazhRealm.FEUCHTE];
        // DAS RIFF (die Korallen, Boden-Zeilen mit `wasser`): die Deckung des Riffs der Welt (`_riffDeckung`, außerhalb des Gürtels 0)
        // und das Licht am Grund — gefragt nur, wenn eine Art untergetaucht lebt und die Zelle unter Wasser liegt
        const taucht = arten.some((A) => A.zeile.wasser);
        const riff = taucht ? this._riffDeckung() || 0 : 0;
        // DIE NARBE DES BRANDS (A139): Arten mit `brand` (die Pioniere) lesen die Schicht des Gesetzes am Ort (phyto-wald
        // SUKZESSION.pionier aus Baum-Stand, Narbe und Wald der Sukzession) — gefragt nur, wenn ein Brand in der Welt liegt
        const SK = globalThis.__phytoCore.SUKZESSION;
        // die Narbe als EINE Funktion je Kachel (`_brandNarbeFn`: Saat und Zellen einmal, je Punkt nur ihre vier Zellen)
        const narbe =
            arten.some((A) => A.zeile.brand) && this._tatIndex().brand.length > 0
                ? this._brandNarbeFn(this._brandZellen())
                : null;
        // DER ZÄHLNERV DER NARBE (phyto-wald SUKZESSION.zaehlHaelt): Fläche der Narbe (m ≥ ½), gesetzte Jungkiefern und liegende
        // Stangen gegen ihr Gesetz — über die Kacheln gesammelt, bis 100 m² stehen
        // — je Jahr seit dem jüngsten Feuer (`jahr`, Kalender-Jahre wie `_tatDauer`): ein Sprung der Uhr beginnt die Summe neu
        const jahr = narbe
            ? Math.round(((this._weltStunde() - Math.max(...this._tatIndex().brand.map((a) => a.h))) / AnazhRealm._spieljahrStunden()) * 10) / 10 // prettier-ignore
            : null;
        const zahl = narbe ? { fl: 0, jung: 0, jungSoll: 0, liegt: 0, liegtSoll: 0 } : null;
        for (let gj = tz * n; gj < tz * n + n; gj++) {
            for (let gi = tx * n; gi < tx * n + n; gi++) {
                const x = (gi + 0.5) * Z;
                const z = (gj + 0.5) * Z;
                const y = this._bodenSichtAt(x, z);
                if (y === null) continue;
                if (this._pfadFeldAt(x, z, y) > 0.5) continue; // Ufer-Pfad und Siedlungs-Weg bleiben frei (Labor: trailAt < 3 m)
                if (this._ackerGrund(x, z)) continue; // der Acker trägt keine Wildpflanze (`_ackerGrund`)
                const feucht = this._feuchteAt(x, z, y);
                const feld = this.worldFieldAt(x, z);
                // Die Höhe über dem Wasser: für das Ufer-Band (Schilf) über beiden Bezügen (`_waterLevelAt` → see · fluss ·
                // ufer, wie Strand und Schlick in `_bodenFarbeAt`: das Band über See/Meer und das über dem Fluss mit seiner
                // Kronen-Blende, das Maximum — stetig über die Krone), für jede andere Art über der EINEN Wahrheit am Körper
                // (`_koerperWasser`: nie im Wasser). Bis zur Gegenprüfung las die Streu das Maximum der Spiegel — an der
                // Krone sprang der Bezug auf den Meeresspiegel (der Kronen-Sprung, den 463c4fda in der Boden-Farbe heilte).
                const uf = { see: 0, fluss: null, ufer: 0 };
                this._waterLevelAt(x, z, uf);
                const u = {
                    licht: licht(x, z), // das Licht der stehenden Kronen (Labor: `lightAt` der Bäume)
                    feucht,
                    ufer: y - this._koerperWasser(x, z, y),
                    fels: feld ? feld.dichte : null,
                    hang: this._slopeAt(x, z, boden),
                    leben: this._lebenStufe(x, z), // das Leben-Overlay am Ort in Stufen (feld.K5: die Pflege lässt blühen)
                    riff,
                    bettLicht: null,
                    brandung: null,
                    brand: null,
                };
                if (narbe) {
                    const nb = narbe(x, z);
                    if (nb && nb.baum) u.brand = SK.pionier(nb.baum, nb.m, nb.wald, SK.PIONIER_SOLL);
                    if (nb && nb.m >= 0.5) zahl.fl += Z * Z;
                }
                // DAS LICHT AM GRUND (die Koralle): der Anteil des Lichts der Oberfläche in der Tiefe −ufer, e^(−Kd·z) mit der Dämpfung des
                // Wassers am Ort (`_wasserMedium`: die Optik des EINEN Plankton-Gesetzes, der grüne Kanal trägt das PAR)
                if (taucht && riff > 0 && u.ufer < 0) {
                    const M = this._wasserMedium(x, z);
                    if (M && M.kd) u.bettLicht = Math.exp(-M.kd[1] * -u.ufer);
                    // DIE BRANDUNG AM GRUND: die größte Geschwindigkeit des Wassers am Grund im Sturm des Wetters (WIND_FELD.sturmMS, U 1)
                    // aus der Streichlänge des Orts (gelaende-core `seegangBett`, die EINE Quelle des Seegangs)
                    u.brandung = globalThis.__gelaendeCore.seegangBett(
                        this._gelaende(),
                        x,
                        z,
                        -u.ufer,
                        globalThis.__phytoCore.WIND_FELD.sturmMS,
                        this.state.gravity
                    );
                }
                // DER WUCHS DES ORTS (Reise, Welle 3: die Tafel `ortGesetz(teil).wuchs`, die Heimat 1) je Stoff der Art [Kraut,
                // Holz, Stein]: das Kraut trägt die Krautschicht des Orts — wo der Regen sie nicht trägt, hält die Feuchte des
                // Bodens sie am Wasser (die Oase, dieselbe Kurve wie der kahle Grund in `_bodenFarbeAt`); das Totholz liegt, wo
                // Wald steht; der Stein liegt überall.
                const of = (feucht - FV.sichtbarLo) / (FV.sichtbarHi - FV.sichtbarLo);
                const oase = of > 0 ? (of < 1 ? of : 1) : 0;
                const klima = [WO.decke + (WO.oase - WO.decke) * oase * oase * (3 - 2 * oase), WO.wald, 1];
                for (let a = 0; a < arten.length; a++) {
                    const A = arten[a];
                    const gw = this._nahStreuBodenGewicht(core, A.zeile, u, uf, y);
                    // × der Wuchs des Orts (`klima`, oben): das Kraut die Krautschicht samt der Oase, das Totholz der Wald, der Stein 1
                    const kl = klima[A.ernte === "kraut" ? 0 : A.ernte === "holz" ? 1 : 2];
                    // die Blume ist ein Bedecktsamer (w28-reise-ort): vor ihrer Zeit blüht nichts (`wuchs.laub`, die Heimat 1)
                    const lam = A.zeile.dichte * Z * Z * 0.01 * gw * last * kl * (A.kind === "flower" ? WO.laub : 1);
                    // das Soll des Zählnervs: die Schicht des Gesetzes am Ort, ohne den Leser (`gw`)
                    if (A.zeile.brand && u.brand)
                        zahl.jungSoll +=
                            A.zeile.dichte * Z * Z * 0.01 * last * kl * Math.min(1, u.brand[A.zeile.brand] || 0);
                    if (!(lam > 0)) continue;
                    // der EINE Generator (Welle SAMEN: samen-core `mulberry32`), die Saat je (Zelle, Art)
                    const w = globalThis.__samenCore.mulberry32(
                        ((gi * 73856093) ^ (gj * 19349663) ^ ((a + 1) * 0x85ebca6b) ^ seedInt ^ 0x5eedb0de) >>> 0 || 1
                    );
                    const anzahl = Math.floor(lam + w());
                    for (let i = 0; i < anzahl; i++) {
                        const px = x + (w() - 0.5) * Z;
                        const pz = z + (w() - 0.5) * Z;
                        const s =
                            (A.zeile.skala[0] + w() * (A.zeile.skala[1] - A.zeile.skala[0])) *
                            (A.zeile.brand ? u.brand.hoehe[A.zeile.brand] : 1); // die Schicht in der Höhe ihres Jahrs
                        const rot = w() * Math.PI * 2;
                        const same = (w() * 4294967296) >>> 0;
                        const ordnung = w();
                        const py = this._bodenSichtAt(px, pz);
                        if (py === null) continue;
                        // die Uferart steht im Band ÜBER dem Spiegel bis an die Linie (Marge 0), jede andere 0,1 m darüber — unter Wasser
                        // keine (omen-b 4.12., der Bach ist Gras: die Uferart war vom Nass-Urteil ausgenommen und blühte im Bett)
                        // die Koralle (`wasser`) lebt nur untergetaucht — umgekehrt
                        if (
                            A.zeile.wasser
                                ? !this._nassAt(px, pz, 0, py)
                                : this._nassAt(px, pz, A.zeile.ufer ? 0 : 0.1, py)
                        )
                            continue;
                        // auf der Decke der Lava steht nichts (stoffe.K3-2, dieselben Bytes wie Boden und Nah-Wiese, `_lavaDeckeAt`):
                        // ihr Rand dünnt über die Ordnung der Pflanze, wie die Asche die Kräuter
                        if (this._lavaDeckeAt(px, pz) > ordnung) continue;
                        // was brennt (die Kräuter, `ernte` kraut), wächst auf der Asche erst mit dem Busch der Sukzession
                        if (A.ernte === "kraut" && !this._streuNachBrand(px, pz, ordnung)) continue;
                        // auf der kahlen Gelände-Form (frische Tephra und Lava, A200 `_formWuchsAt`) steht kein Kraut: ihr Bewuchs
                        // dünnt über die Ordnung wie der Rand der Lava — Stein und Totholz liegen (ohne Form 1 − 1 = 0, byte-gleich)
                        if (A.ernte === "kraut" && 1 - this._formWuchsAt(px, pz) > ordnung) continue;
                        const it = { art: a, id: `${gi}|${gj}|${a}|${i}`, x: px, y: py, z: pz, rot, s, same, ordnung };
                        // die EINE Natur-Wand: nie im Haus
                        this._naturSetzen(null, it, null, () => (items.push(it), A.zeile.brand && zahl.jung++));
                    }
                }
            }
        }
        // DER LIEGENDE STAMM (A139, phyto-wald SUKZESSION.liegt; Rhoades et al. 2017): jeder Baum des Walds in der Narbe (≥ ½),
        // den das Gesetz der Zeit mit seinem Wurf gefällt hat (`brandBaum` liegt), liegt neben SEINEM Dart in SEINE Richtung als
        // Eintrag des Walds (`_baumLiegt`) — die Kachel zählt hier Soll und Ist ihrer Narbe
        if (narbe) {
            const C = AnazhRealm.FOREST.cell;
            const [x0, z0, x1, z1] = [tx * K, tz * K, (tx + 1) * K, (tz + 1) * K];
            for (let gz = Math.floor(z0 / C); gz <= Math.floor(z1 / C); gz++)
                for (let gx = Math.floor(x0 / C); gx <= Math.floor(x1 / C); gx++)
                    for (const d of this._forestCellDarts(gx, gz, seedInt)) {
                        if (d.x < x0 || d.x >= x1 || d.z < z0 || d.z >= z1) continue;
                        const nb = narbe(d.x, d.z);
                        if (!nb || !(nb.m >= 0.5) || !nb.baum) continue;
                        const u = (k) => this._brandWurf(d.seed, k);
                        // das Soll: der Wurf liegt mit 1 − stehend (ohne die rote Krone des ersten Jahrs, `brandBaum`)
                        zahl.liegtSoll += (1 - nb.baum.stehend) * (nb.baum.rotNadel > 0.05 ? 0.975 : 1);
                        if (SK.brandBaum(nb.baum, u(1), u(2), u(3), nb.baum.flaeche).form !== "liegt") continue;
                        const L = SK.liegt(nb.baum, u(2), u(4));
                        const bruchL = SK.liegtHaelt(nb.baum, u(2), L);
                        if (bruchL) this._bruchMelden(bruchL);
                        // er liegt als Eintrag des Walds (`_baumLiegt`, die Reichweite des Baums) — hier zählt die Narbe ihn nur
                        if (L) zahl.liegt++;
                    }
        }
        if (zahl && zahl.fl > 0) {
            if (this._narbeZaehl && this._narbeZaehl.jahr !== jahr) this._narbeZaehl = null;
            const S = this._narbeZaehl || (this._narbeZaehl = { fl: 0, jung: 0, jungSoll: 0, liegt: 0, liegtSoll: 0 });
            for (const k in S) S[k] += zahl[k];
            S.jahr = jahr;
            if (S.fl >= 100) {
                const je = 100 / S.fl;
                // der letzte Stand je 100 m² im Jahr seiner Zählung (ein Gedächtnis zum Lesen, wegwerfbar; sein Schlüssel `jahr`):
                // Jungkiefern, liegende Stangen, ihr Soll
                this._narbeZaehlLetzt = { jahr, fl: S.fl, jung: S.jung * je, jungSoll: S.jungSoll * je, liegt: S.liegt * je, liegtSoll: S.liegtSoll * je }; // prettier-ignore
                const b = typeof SK.zaehlHaelt === "function" ? SK.zaehlHaelt(S.fl, S.jung, S.jungSoll, S.liegt, S.liegtSoll) : null; // prettier-ignore
                if (b) this._bruchMelden(`${b} · Täter stamm/vegetation-wiese.js _nahStreuKachel`);
                this._narbeZaehl = null;
            }
        }
        return { items, chunks, wasser: this._wasserKennungen(tx * K, tz * K, (tx + 1) * K, (tz + 1) * K) };
    }

    // Die Senke einer (Art, Gestalt, Stufe, Teil): die DATEN des ganzen Rings — je Kachel ein Block (Matrizen = Ort ·
    // Drehung · Skala · Welt-Skala des Teils, die Tint-Farben, die Ernte-Identitäten, je Pflanze Fuß und Weite `fuss`) — und ihr
    // Bestand für die Wahl der GPU (`mesh`, `_nahStreuBestand`): je Art und Gestalt EINE Familie, jede Senke beider Stufen trägt
    // jede Pflanze. Sie hält die Studio-Geometrie ihres Teils (`_liveRefs` der Cache-Gruppe), solange sie lebt — eine
    // LRU-Räumung zerstört sie nie. `wiegt`: die Art trägt weiches Gewebe — jeder ihrer Teile zeichnet mit dem wiegenden
    // Studio-Stoff (derselbe Bauer `_foundryTreeMaterial`: die Höhe über der Wurzel aus der Instanz, das Rauschen der Pflanze
    // aus ihrem Fuß); die stehende (Holz und Stein) wirft (`wurf`), die wiegende nie.
    _streuNahSenke(art, v, stufe, p, lf, wiegt) {
        const ns = this.state.nahStreu;
        const key = `${art.id}:${v}:L${stufe}:${p}`;
        let a = ns.senken.get(key);
        if (a) return a;
        const u = lf.mat.userData || {};
        a = {
            key,
            name: "streuNah:" + key,
            preset: art.id,
            ernte: art.ernte,
            stufe,
            geo: lf.geom,
            mat: wiegt
                ? this._foundryTreeMaterial(u.foundryKind, u.foundryMp, true, null, u.krone === true, {
                      jahr: u.jahr === true,
                      art: u.jahr === true && typeof u.jahrArtName === "string" ? u.jahrArtName : null, // jahreslauf#2
                  })
                : lf.mat,
            lokal: lf.localMatrix,
            wiegt: !!wiegt,
            wurf: !wiegt,
            leafKey: lf.leafKey,
            tint: u.useInstanceTint === true,
            quelle: lf._srcGroup || null,
            anzahl: 0,
            bloecke: new Map(),
            mesh: null,
            kap: 0,
            wachse: 0,
        };
        if (a.quelle) a.quelle._liveRefs = (a.quelle._liveRefs || 0) + 1;
        ns.senken.set(key, a);
        const fk = `${art.id}:${v}`;
        if (!ns.familien.has(fk)) ns.familien.set(fk, { key: fk, senken: [], stufen: 1, nah: stufe });
        ns.familien.get(fk).senken.push(a);
        return a;
    }

    // DIE SENKE der Nähe (neu oder gewachsen): je Vorlage × Stufe × Teil der Wiese, je Art × Gestalt × Stufe × Teil der Streu
    // EINE InstancedMesh über der geteilten Studio-Geometrie für den ganzen Ring. Die Wiese wirft nicht (Budget schatten
    // false), die stehende Streu wirft (`wurf`); sie trägt den Bestand ihrer Familie
    // (`_nahWieseBestand`), die Wahl der GPU zieht je Büschel und Pass; der Inhalt bis zur Anzahl reist mit, die neue tritt in
    // der Arena der alten an ihren Platz (`tauschen`), dann verlässt die alte Graph und GPU (`_instanzAbschied`). `eltern` =
    // der Knoten der Senke.
    _senkeMesh(a, kap, eltern) {
        if (!eltern) throw new Error(`_senkeMesh(${a.name}): kein Eltern-Knoten`);
        const alt = a.mesh;
        const m = AnazhRealm._instanzMesh(a.geo, a.mat, kap);
        m.name = a.name;
        m.castShadow = a.wurf === true; // die stehende Nah-Streu wirft (`_streuNahSenke`), die Wiese nie
        m.receiveShadow = true;
        m.frustumCulled = false;
        m.userData.leafKey = a.leafKey; // die Studio-Identität (Foundry-Leaf) für Inventur und Linsen
        // der Tint je Büschel (W1, terrain:wiesenTint): r184 multipliziert die Instanz-Farbe im Farb-Pfad, der Zeichner reicht
        // sie durch; sie fällt mit der Senke (`_instanzAbschied`)
        m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(kap * 3).fill(1), 3);
        if (alt) {
            m.instanceMatrix.array.set(alt.instanceMatrix.array.subarray(0, a.anzahl * 16));
            m.instanceColor.array.set(alt.instanceColor.array.subarray(0, a.anzahl * 3));
            if (alt.parent) alt.parent.remove(alt);
            a.wachse++;
        }
        AnazhRealm._instanzZahl(m, a.anzahl);
        a.mesh = m;
        a.kap = kap;
        eltern.add(m);
        // in ihrer Arena tritt die gewachsene an den Platz der alten (`tauschen`: derselbe Block, keine Folgerin), dann geht die alte
        if (alt) {
            if (alt.__arena) alt.__arena.tauschen(alt, m);
            this._instanzAbschied(alt);
        }
    }

    // Ein Kachel-Block tritt ein (Matrizen n×16, Farben n×3 bei Tint-Senken, die Ernte-Identität je Pflanze, Fuß und Weite
    // je Pflanze n×3): die Senke merkt ihn, ihr Bestand schreibt ihn bei seiner Geburt (`_nahStreuBestand`).
    _streuNahEin(a, kachelKey, matrizen, farben, ids, fuss) {
        const n = matrizen.length / 16;
        if (a.tint && (!farben || farben.length !== n * 3))
            throw new Error(`_streuNahEin(${a.name}, ${kachelKey}): die Tint-Senke braucht n×3 Farben`);
        if (!ids || ids.length !== n)
            throw new Error(`_streuNahEin(${a.name}, ${kachelKey}): je Pflanze eine Ernte-Identität`);
        if (!fuss || fuss.length !== n * 3)
            throw new Error(`_streuNahEin(${a.name}, ${kachelKey}): je Pflanze Fuß und Weite (n×3)`);
        a.bloecke.set(kachelKey, { n, ids, matrizen, farben: a.tint ? farben : null, fuss });
        this.state.nahStreu.bestandNeu = true;
    }

    // Ein Kachel-Block tritt aus: die Senke vergisst ihn, ihr Bestand gibt seine Plätze frei.
    _streuNahAus(a, kachelKey) {
        if (!a || !a.bloecke.delete(kachelKey)) return false;
        this.state.nahStreu.bestandNeu = true;
        return true;
    }

    // Die Ernte: die Pflanze am Block-Index i tritt aus dem Block der Kachel aus — die letzte rückt an ihren Platz, der Block
    // schrumpft um eine (eine geerntete Pflanze zeichnet nie). Ein NEUER Block: sein Bestand stirbt und wird neu geboren
    // (`_bestandFamilie` liest die Identität). Der Kachel-Austritt (der ganze Block) geht über `_streuNahAus`.
    _streuNahLuecke(a, kachelKey, i) {
        const b = a.bloecke.get(kachelKey);
        const z = b.n - 1;
        const nimm = (x, k) => {
            if (!x) return null;
            const y = x.slice(0, z * k);
            if (i < z) y.set(x.subarray(z * k, z * k + k), i * k);
            return y;
        };
        const ids = b.ids.slice(0, z);
        if (i < z) ids[i] = b.ids[z];
        a.bloecke.set(kachelKey, { n: z, ids, matrizen: nimm(b.matrizen, 16), farben: nimm(b.farben, 3), fuss: nimm(b.fuss, 3) }); // prettier-ignore
        this.state.nahStreu.bestandNeu = true;
    }

    // Eine Kachel verlässt den Ring (oder baut neu): ihre Blöcke treten aus allen Senken aus.
    _nahStreuKachelEntsorgen(k) {
        const ns = this.state.nahStreu;
        for (const sk of k.senken) this._streuNahAus(ns.senken.get(sk), k.key);
        k.senken.clear();
        k.zustand = null;
    }

    // Eine Kachel der Nah-Streu würfelt neu (ihr Boden, ihr Wasser, ein Feld, ein Weg, eine Räumung, ein gefällter Baum): ihr
    // Satz gilt als alt, der nächste Takt würfelt ihn an derselben Kachel und tauscht die Blöcke in EINEM Bau — die alten
    // Pflanzen stehen bis dahin, kein Loch (`_nahWieseKachelFaellt`: die EINE Regel). Bis w28-pop-treue galt das nur für die
    // Leben-Stufe (`_nahStreuNeuIn`); Boden, Wasser, Weg, Räumung und Fällen ließen die Kachel sofort fallen.
    _nahStreuKachelFaellt(k) {
        k.satzAlt = true;
        k.zustand = null;
    }

    // Die Streu im Rechteck würfelt neu, wo ein Feld sie anders trägt (die Leben-Stufe, `_lebenStufeMalen`): nur die Kacheln, die
    // stehen (`_nahStreuKachelFaellt`). Rückgabe: Zahl der Kacheln.
    _nahStreuNeuIn(x0, z0, x1, z1) {
        const ns = this.state.nahStreu;
        if (!ns || !ns.kacheln.size) return 0;
        const K = AnazhRealm.NAH_STREU.kachel;
        let n = 0;
        for (let tz = Math.floor(z0 / K); tz < Math.ceil(z1 / K); tz++)
            for (let tx = Math.floor(x0 / K); tx < Math.ceil(x1 / K); tx++) {
                const k = ns.kacheln.get(tx + "," + tz);
                if (!k) continue;
                this._nahStreuKachelFaellt(k);
                n++;
            }
        // nur die Streu liest die Stufe: ihr Takt geht (`_standWecken`) — Wuchs, Stufen-Wahl und Cull schlafen weiter
        if (n) this._standWecken("nahStreu");
        return n;
    }

    // (das EINE Bauteil für Welt und Studio) die Polster an den Stellen [{ x, y, z }] (m), höchstens `budget` Triebe: je Stelle ein
    // Klon (`moosPolster`, Saat aus dem Ort), je Sorte EIN InstancedMesh ihrer Kern-Geometrie, die Farbe je Ecke aus Alter × Licht
    // `frist` (die Uhr in ms): die Welt baut die Sorten in Scheiben, je Bild mindestens EINE, und erhält null, bis alle stehen
    // (der kalte Bau nach dem Tausch des Kerns kostete das Bild 42 ms für 0 Polster); das Studio ruft ohne Frist und baut ganz
    _moosTriebSortenBau(frist = Infinity) {
        const GK = globalThis.__gelaendeCore;
        const MT = GK.MOOS_TRIEB;
        // je Sorte `stufen` Geometrien (gelaende-core `moosTriebStufe`, Luebke et al. 2002): der Platz v·stufen + stufe
        const N = (MT.sorten + MT.sporo.length) * MT.stufen;
        // ein Gedächtnis, dessen Schlüssel der Kern trägt: das Studio ruft ohne `_moosNahStand` und hielt die Sorten über jeden
        // Tausch des Kerns (B15d); der Stoff trägt die Generation des Licht-Modells selbst (stoff-instanz `_laubLichtStoff`)
        if (this._moosTriebSorten && this._moosTriebSorten.kern !== GK) this._moosTriebSorten = null;
        if (!this._moosTriebSorten || this._moosTriebSorten.length < N) {
            if (!this._moosTriebSorten) this._moosTriebSorten = Object.assign([], { kern: GK });
            // EIN Knoten-Stoff durch die EINE Licht-Kette des Laubs: das Gegenlicht im Blättchen und im Stiel (phyto-core
            // `laubDurchlass`); er wohnt nur in den Sorten (die erste Scheibe baut ihn), kein zweites Feld, das ein Tausch stehen ließe
            // der Stoff ist SEINE Scheibe (B15d: nach dem Tausch des Kerns kostete die erste Scheibe, Stoff + Sorte 0, das Bild
            // 10,5 ms; eine Sorte allein misst im Kern 0,2 … 2,7 ms kalt): er hängt am Feld der Sorten und fällt mit ihm
            let mat = this._moosTriebSorten.stoff || null;
            if (!mat) {
                mat = new THREE.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.DoubleSide }); // prettier-ignore
                this._laubLichtStoff(mat, "durch"); // die Rückseite strahlt das Durchlicht des Kerns je Ecke (`durch`)
                this._moosTriebSorten.stoff = mat;
                // der Selbsttest des Nervs der Stufe, einmal je Kern: provoziert feuert er, ohne Bruch schweigt er
                if (!GK.moosTriebStufeHaelt(0, 1) || GK.moosTriebStufeHaelt(2, 1) || GK.moosTriebStufeHaelt(0, 20)) // Mutante „Blättchen unter 2 px mit eigener Fläche“
                    this._bruchMelden("moosTrieb: der Nerv der Stufe schweigt am Blättchen von 1 px mit Stufe 0 — Täter gelaende-core moosTriebStufeHaelt"); // prettier-ignore
                if (frist !== Infinity) return null;
            }
            // die Sorten 0 … 6 sind Triebe, 7 … 11 die Sporophyten (Kapsel auf dem Stiel)
            for (let w = this._moosTriebSorten.length, neu = 0; w < N; w++, neu++) {
                if (neu > 0 && performance.now() > frist) return null;
                const v = Math.floor(w / MT.stufen);
                const stufe = w % MT.stufen;
                const T = v < MT.sorten ? GK.moosTriebGeometrie(v, 100 + v, stufe) : GK.moosSporophytGeometrie(v - MT.sorten, 500 + v, stufe); // prettier-ignore
                const geo = new THREE.BufferGeometry();
                geo.setAttribute("position", new THREE.BufferAttribute(T.pos, 3));
                geo.setAttribute("color", new THREE.BufferAttribute(T.col, 3));
                geo.setAttribute("durch", new THREE.BufferAttribute(T.durch, 4));
                geo.setIndex(new THREE.BufferAttribute(T.idx, 1));
                geo.computeVertexNormals();
                this._moosTriebSorten.push({ geo, mat, dreiecke: T.idx.length / 3 });
            }
        }
        return this._moosTriebSorten;
    }
    // DIE TRIEBE DER STELLEN in EINE Instanz je Sorte (Kapazität `budget` Triebe): `gruppe` ist die stehende Gruppe der Welt, deren
    // Instanzen neu gefüllt werden — ohne sie baut der Ruf eine frische (das Studio), die nur ihre gefüllten Sorten trägt. Das Polster
    // einer Stelle ist ihr Gedächtnis (`s.pol`, eine Funktion ihres Orts und der Saat); nach `frist` (die Uhr in ms) rechnet keine
    // Stelle ihr Polster neu, sie zählt `offen` und wartet auf das nächste Bild (die Welt, A16b: 5 ms)
    // `auge` (Ort + Brennweite in px) wählt je Trieb die Stufe aus der Größe seines Blättchens auf dem Schirm (Luebke et al. 2002)
    _moosTriebeGruppe(stellen, budget, gruppe = null, frist = Infinity, auge = null) {
        if (!auge) auge = this._moosAuge(); // ohne Ruf-Auge das Auge des Wirts (die Welt und das Studio rufen ohne)
        const GK = globalThis.__gelaendeCore;
        const MT = GK.MOOS_TRIEB;
        const S = this._moosTriebSortenBau();
        const stufen = [0, 0, 0];
        const frisch = !gruppe;
        if (frisch) {
            gruppe = new THREE.Group();
            gruppe.name = "moos-triebe";
            for (const s of S) gruppe.add(new THREE.InstancedMesh(s.geo, s.mat, budget));
        }
        const ims = gruppe.children.slice();
        const zahl = ims.map(() => 0);
        let n = 0;
        let polster = 0;
        let kapseln = 0;
        let offen = 0;
        let neu = 0;
        const spaet = performance.now() > frist;
        const M = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        const qs = new THREE.Quaternion();
        const p = new THREE.Vector3();
        const sk = new THREE.Vector3();
        const Y = new THREE.Vector3(0, 1, 0);
        const d = new THREE.Vector3();
        for (const s of stellen) {
            let pol = s.pol;
            if (!pol) {
                // je Bild mindestens EIN neues Polster, wenn die Kacheln die Frist nicht schon trugen (dann baut das nächste Bild):
                // ein Schritt trägt nie Kachel UND Polster über der Frist, und der Weg endet, weil die Kacheln enden
                // ein Polster ist unteilbar: nach dem ersten beginnt ein weiteres nur, wenn es (so lang wie das letzte) vor der Frist endet
                if ((neu > 0 || spaet) && performance.now() + (neu > 0 ? this._moosPolsterMs || 0 : 0) > frist) {
                    offen++;
                    continue;
                }
                const saat =
                    (Math.imul(Math.round(s.x * 100), 73856093) ^ Math.imul(Math.round(s.z * 100), 19349663)) >>> 0;
                const r = GK.moosZufall(saat);
                // eine Stelle `kuppel` trägt die Kuppel des Entwurfs (die Kolonien verschmolzen über dem Fels), sonst EINE Kolonie
                neu++;
                const tP = performance.now();
                pol = s.pol = s.kuppel ? GK.moosKuppel(saat) : GK.moosPolster(saat, 1.8 + 2.2 * r(), 0.9 + 1.0 * r(), 0.82 + 0.3 * r()); // prettier-ignore
                this._moosPolsterMs = performance.now() - tP; // die Dauer des letzten Polsters: das Maß des nächsten
                if (pol.length) {
                    // der Nerv (O(1) je Polster, auf dem ersten Trieb, den das Polster ohnehin rechnet)
                    const bruch = GK.moosTriebHaelt(pol[0].sorte, pol[0].sc);
                    if (bruch) this._bruchMelden(bruch);
                    const kap = pol[pol.length - 1];
                    const bruchK = kap.sorte >= MT.sorten ? GK.moosTriebHaelt(kap.sorte, kap.sc) : null; // die letzte ist eine Kapsel, wenn das Polster weiblich ist
                    if (bruchK) this._bruchMelden(bruchK);
                }
            }
            if (!pol.length) continue;
            if (n + pol.length > budget) break;
            const weit = Math.hypot(s.x - auge.x, s.y - auge.y, s.z - auge.z);
            for (let i = 0; i < pol.length; i++) {
                const t = pol[i];
                const v = t.sorte;
                const px = GK.moosTriebPx(v, t.sc, weit, auge.f);
                const stufe = GK.moosTriebStufe(px);
                if (i === 0) {
                    // der Nerv der Stufe (O(1) je Polster, auf dem Maß, das die Wahl ohnehin rechnet)
                    const bruchS = GK.moosTriebStufeHaelt(stufe, px);
                    if (bruchS) this._bruchMelden(bruchS);
                }
                const w = v * MT.stufen + stufe;
                p.set(s.x + t.fuss[0], s.y + t.fuss[1], s.z + t.fuss[2]);
                q.setFromUnitVectors(Y, d.set(t.dir[0], t.dir[1], t.dir[2]));
                q.multiply(qs.setFromAxisAngle(Y, t.spin));
                ims[w].setMatrixAt(zahl[w]++, M.compose(p, q, sk.setScalar(t.sc)));
                stufen[stufe]++;
                if (v >= MT.sorten) kapseln++;
            }
            n += pol.length;
            polster++;
        }
        let dreiecke = 0;
        let aufrufe = 0;
        ims.forEach((im, v) => {
            im.count = zahl[v];
            im.visible = zahl[v] > 0;
            if (!zahl[v]) return;
            im.instanceMatrix.needsUpdate = true;
            im.computeBoundingSphere();
            dreiecke += zahl[v] * S[v].dreiecke;
            aufrufe++;
        });
        if (frisch)
            for (const im of ims)
                if (!im.count) {
                    gruppe.remove(im);
                    im.dispose();
                }
        gruppe.userData.stand = { polster, triebe: n - kapseln, kapseln, dreiecke, aufrufe, offen, stufen };
        return gruppe;
    }
    // das Auge der Triebe: der Ort der Kamera und die Brennweite in px des Schirms (vegetation-streu `_brennweite`)
    _moosAuge() {
        const c = this.state.camera.position;
        return { x: c.x, y: c.y, z: c.z, f: AnazhRealm._brennweite(this._schirm().hoehe) };
    }

    // DAS MOOS-GEWICHT EINES ORTS (B15a): dasselbe Gesetz wie die Ecke des Chunks (`aMoos` = gelaende-core `felsStoffPunkt`
    // aus.moos: Feuchte, Klima, Schatten, Steile, Teppich, Sohle), am Knoten des Rasters `zelleAugeM` um das Auge, bilinear
    // dazwischen — ein Gedächtnis je Knoten, dessen Schlüssel der Kern trägt (`_moosNahStellen`). → m ∈ [0, 1]
    // der Stand der Decke am Auge — EIN Gedächtnis je Kern (die Knoten des Moos-Gewichts, die Kacheln der Polster): die Polster
    // und das Gras (`_nahWieseKachelLauf`) lesen dieselben Knoten, wer zuerst fragt, legt ihn an
    // (A205) der Stand trägt einen eigenen Namen: `_moosNah` bleibt die Form des Buchs vor A205 (Kacheln, Gruppe der Triebe) — trägt
    // die Welt ihn noch, fallen seine Triebe im ersten Bild und das Feld wird frei; ein Tausch zurück findet nie eine fremde Form
    _moosNahStand(GK) {
        if (this._moosNah) {
            if (this._moosNah.gruppe) this._moosNahAus();
            this._moosNah = null;
        }
        if (!this._moosGewicht || this._moosGewicht.kern !== GK) {
            this._moosGewicht = { kern: GK, knoten: new Map() };
            this._moosTriebSorten = null; // die Geometrie der Sorten ist eine Funktion des Kerns
        }
        return this._moosGewicht;
    }

    _moosGewichtAt(x, z) {
        const GK = globalThis.__gelaendeCore;
        const MN = this._moosNahStand(GK);
        const c = GK.MOOS_TRIEB.zelleAugeM;
        const knoten = (i, j) => {
            const k = i + "," + j;
            let m = MN.knoten.get(k);
            if (m !== undefined) return m;
            m = this._moosPunkt(i * c, j * c, 0);
            // ein Knoten ohne gezeichneten Boden ist KEIN Wert: er bleibt aus dem Gedächtnis (sein Schlüssel trüge die Ankunft nicht)
            if (m === null) {
                MN.luecke = true;
                return 0;
            }
            MN.knoten.set(k, m);
            return m;
        };
        const u = x / c,
            v = z / c;
        const i = Math.floor(u),
            j = Math.floor(v);
        const fu = u - i,
            fv = v - j;
        const a = knoten(i, j) + (knoten(i + 1, j) - knoten(i, j)) * fu;
        const b = knoten(i, j + 1) + (knoten(i + 1, j + 1) - knoten(i, j + 1)) * fu;
        return a + (b - a) * fv;
    }
    // WO DAS MOOS DECKT (der Leser des Gesetzes moosDeckung, gefragt über samen-core `entwurfWoGesetz` von jeder Seite, deren
    // VORKOMMEN.buch es nennt): das Gewicht des Hangs (`_moosGewichtAt`) und am Fuß eines Körpers sein Nord-Schatten
    // (`_koerperSchattenNord`: Mauerfuß, Nordseite eines Steins, Stubben) als Nord-Anteil desselben Gesetzes (`_moosPunkt`) — der
    // größere gilt. Ob die Zelle mit dem Wurf u ∈ [0, 1) ein Polster trägt, sagt die Dichte der Decke (gelaende-core
    // moosPolsterDichte, dieselbe Zahl, die die Polster der Decke stellt) zweimal: am Gewicht des Hangs und am Gewicht unter dem Licht
    // der Wiese (1 − `_wieseDeckungAt`) — van der Wal, Pearce & Brooker 2005 (Oecologia 142:159): unter dichter Grasnarbe fällt das
    // Licht der Moosschicht auf ≈ ein Viertel, die Biomasse des Polsters um bis zu 76 % → unter Licht 0,24 kein Polster. Das Licht
    // nimmt dem Gewicht nur (≤ 1): trägt die Zelle ohne Wiese nicht, fragt sie die Wiese nie (43 µs je Frage, OMEN).
    // Der GETRETENE GRUND trägt kein Polster: das EINE Pfad-Feld der Wiese (`_pfadFeldAt`: Trampelpfad, Weg, Pflaster des Markts)
    // nimmt dem Gewicht ganz — Cole 1990 (Great Basin Naturalist 50:321): die Kryptogamen-Kruste ist nach 15 Tritten zerstört, ihre
    // Deckung nach 50 Tritten ≈ 0; ein Markt trägt Tausende im Jahr (bis hier stand am Nordfuß eines Wagens Moos auf dem Pflaster).
    // (x, z, u) → Gewicht, mit dem die Zelle trägt, oder 0
    _woMoosDeckung(x, z, u) {
        const GK = globalThis.__gelaendeCore;
        let wo = this._moosGewichtAt(x, z);
        const y = this._bodenSichtAt(x, z);
        if (y === null) return 0;
        const s = this._koerperSchattenNord(x, z, y);
        if (s > 0) {
            const p = this._moosPunkt(x, z, s);
            if (p !== null && p > wo) wo = p;
        }
        if (!(wo > 0) || !(u < GK.moosPolsterDichte(wo))) return 0;
        const tritt = this._pfadFeldAt(x, z, y);
        if (!(tritt < 1)) return 0;
        const licht = 1 - this._wieseDeckungAt(x, z);
        if (!(licht >= 0.24)) return 0;
        const gw = wo * licht * (1 - tritt);
        if (!(u < GK.moosPolsterDichte(gw))) return 0;
        if (!this._moosTrittHaelt(gw, tritt, x, z)) return 0;
        return gw;
    }
    // DIE URSACHE DES MOOSES (der Leser `_ursache<Gesetz>`, den samen-core entwurfOrtAusUrsachen für den Ort einer Fläche über
    // `entwurfWoGesetz` fragt): das Gewicht des Hangs mit der Feuchte seines Gewässers (`_moosPunkt`) auf dem GESETZ des Geländes
    // (gelaende-core hoehe) — der gezeichnete Boden steht nur um den Spieler (18.12. an :4496: 16 von 1 681 Orten im Raster 100 m
    // bis 2 km), die Ursache gilt an jedem Ort. Tritt, Licht der Wiese und Nord-Schatten eines Körpers sind Glieder am Ort und
    // fragt erst `_woMoosDeckung` nach der Ankunft. Ohne die Wasser-Kachel (`_hydroKachelSteht`, hier ohne ihren Bruch) kennt die
    // Feuchte kein Gewässer → null, nie die Heimat; unter dem Spiegel trägt kein Polster → 0. (x, z) → m ∈ [0, 1] oder null
    _ursacheMoosDeckung(x, z) {
        const GK = globalThis.__gelaendeCore;
        const L = this._gelaende();
        const h = this.state.hydrosphere;
        const m = h && h.ready ? h.dim * h.cell : 0;
        if (m && !(x >= h.originX && z >= h.originZ && x < h.originX + m && z < h.originZ + m)) {
            const t = this.state.hydroTiles && this.state.hydroTiles.get(GK.kachelSchluessel(L, x, z));
            if (!(t && t.ready)) return null;
        }
        const y = GK.hoehe(L, x, z);
        if (this._koerperWasser(x, z, y) > y) return 0;
        return this._moosPunkt(x, z, 0, (px, pz) => GK.hoehe(L, px, pz));
    }
    // DER NERV DES TRITTS (Ratsche): ein Polster, das trägt, steht nie auf ganz getretenem Grund und nie über dem Rest, den der
    // Tritt dem Gewicht lässt (gw ≤ 1 − tritt; Cole 1990: nach 50 Tritten Deckung ≈ 0) — still bis zum Bruch, O(1) auf Werten,
    // die der Leser ohnehin rechnet. (gw, tritt) → Text des Risses oder null
    static _moosTrittRiss(gw, tritt) {
        if (!(gw > 0)) return null;
        if (!(tritt >= 0 && tritt < 1))
            return `Polster ${gw.toFixed(2)} auf getretenem Grund ${tritt} (Schwelle < 1, Cole 1990)`;
        if (gw > 1 - tritt + 1e-9) return `Polster ${gw.toFixed(2)} über dem Rest ${(1 - tritt).toFixed(2)} des Tritts ${tritt.toFixed(2)} (Cole 1990)`; // prettier-ignore
        return null;
    }
    // der Selbsttest des Nervs: provoziert feuert er, ohne Bruch schweigt er (Mutante „gw ohne (1 − tritt)“: Pflaster trägt 0,5)
    static _moosTrittSelbsttest() {
        const f = [];
        if (!AnazhRealm._moosTrittRiss(0.5, 1)) f.push("ein Polster 0,5 auf Pflaster schweigt");
        if (!AnazhRealm._moosTrittRiss(0.6, 0.5)) f.push("ein Polster 0,6 über dem Rest 0,5 schweigt");
        if (AnazhRealm._moosTrittRiss(0.4, 0.5)) f.push("ein Polster 0,4 am halben Pfad feuert");
        if (AnazhRealm._moosTrittRiss(0, 1)) f.push("eine leere Zelle auf Pflaster feuert");
        return f;
    }
    _moosTrittHaelt(gw, tritt, x, z) {
        if (!AnazhRealm._moosTrittGeprueft) {
            AnazhRealm._moosTrittGeprueft = true;
            const f = AnazhRealm._moosTrittSelbsttest();
            if (f.length) this._bruchMelden(`MOOS: der Nerv _moosTrittHaelt trägt nicht — ${f.join(" · ")} · Täter stamm/vegetation-wiese.js _moosTrittRiss`); // prettier-ignore
        }
        const riss = AnazhRealm._moosTrittRiss(gw, tritt);
        if (!riss) return true;
        this._bruchMelden(`MOOS an ${x.toFixed(1)} ${z.toFixed(1)}: ${riss} · Täter stamm/vegetation-wiese.js _woMoosDeckung`); // prettier-ignore
        return false;
    }
    // WO OFFENER BODEN LIEGT (der Leser des Gesetzes Boden, gefragt über samen-core `entwurfWoGesetz` von jeder Seite, deren
    // VORKOMMEN.buch es nennt): Boden ohne Wald und ohne Wasser. Kein Boden (`_bodenSichtAt` null) oder das gezeichnete Wasser
    // (`_nassAt`) → 0; der Wald ist die Deckung der Kronen C = 1 − L aus dem EINEN Kronenlicht (`_bodenLichtFeld`).
    // FAO FRA 2020 Terms and Definitions: Wald ab 10 % Kronendeckung, darunter 5 % kein Baumland — Gewicht 1 bis C 0,05, 0 ab C 0,10,
    // linear dazwischen; die Zelle mit dem Wurf u ∈ [0, 1) trägt, wenn u unter dem Gewicht liegt (Deckung = Gewicht).
    // (x, z, u) → Gewicht, mit dem die Zelle trägt, oder 0
    _woBoden(x, z, u) {
        const y = this._bodenSichtAt(x, z);
        if (y === null || this._nassAt(x, z, -0.05, y)) return 0;
        const c = 1 - this._bodenLichtFeld(x, z, x, z)(x, z);
        const gw = c <= 0.05 ? 1 : c >= 0.1 ? 0 : (0.1 - c) / 0.05;
        return u < gw ? gw : 0;
    }
    // das Moos-Gewicht AN EINEM PUNKT (der Knoten von `_moosGewichtAt` und der Ort einer Fläche): gelaende-core `felsStoffPunkt`
    // aus.moos mit der Normale aus den Nachbarn im Raster `zelleAugeM` — `schatten` (0 … 1) ist der Nord-Anteil, den ein Körper
    // im Süden dem Punkt gibt (`_koerperSchattenNord`); es gilt der größere von Hang und Körper; `hoehe(x, z)` ist der Boden
    // (ohne: der gezeichnete, `_bodenSichtAt`). → m ∈ [0, 1], null ohne Boden
    _moosPunkt(px, pz, schatten, hoehe) {
        const GK = globalThis.__gelaendeCore;
        const c = GK.MOOS_TRIEB.zelleAugeM;
        const H = hoehe || ((x, z) => this._bodenSichtAt(x, z));
        const y = H(px, pz);
        const yx = H(px + c, pz);
        const yz = H(px, pz + c);
        if (y === null || yx === null || yz === null) return null;
        // die Normale aus den Nachbarn des Rasters: (−∂y/∂x, 1, −∂y/∂z) normiert
        const gx = (yx - y) / c,
            gz = (yz - y) / c;
        const l = Math.sqrt(1 + gx * gx + gz * gz);
        const FS = AnazhRealm.FELS_STOFF;
        const aus = {};
        const nz = schatten > gz / l ? -schatten : -gz / l;
        GK.felsStoffPunkt(this._gelaende(), FS.basis, FS.netz, px, y, pz, 1 / l, [0, 0, 0], (fx, fz, fy) => this._feuchteAt(fx, fz, fy), aus, nz); // prettier-ignore
        return aus.moos > 0 ? aus.moos : 0;
    }
    // DER SCHATTEN EINES KÖRPERS AM BODEN (A161, Koordinator 16.12.: „Nordseite von Steinen, Mauerfuss, Stubben“): ein Körper im
    // Süden (+z) des Punkts — jede Box des Blocker-Netzes (`_blockerNetz`: Haus, Fels, Brunnen, Busch) über seiner x-Spanne —
    // wirft den Mittagsschatten der Tag-und-Nacht-Gleiche bis d = h · cot α; α = 90° − φ, φ = 50° (die gemäßigte Breite, Iqbal
    // 1983 „An Introduction to Solar Radiation“ §1: die Mittagshöhe zur Gleiche ist 90° − φ) → cot 40° = 1,19. Nord-Anteil
    // 1 − d / (1,19 h), der größte je Box; im Körper selbst 0 (dort ist kein Boden). → s ∈ [0, 1]
    _koerperSchattenNord(x, z, y) {
        const ar = this.state.architectures;
        if (!ar || !ar.length) return 0;
        const N = this._blockerNetz();
        const Z = AnazhRealm.BLOCKER_ZELLE;
        const COT = 1.19;
        const weit = 12;
        const ix = Math.floor(x / Z);
        let s = 0;
        const frage = ++N.frage;
        for (let c = -1, n = Math.floor((z + weit) / Z) - Math.floor(z / Z) + 1; c < n; c++) {
            const zelle = N.zellen.get(c < 0 ? AnazhRealm.BLOCKER_RIESE : ix * 2097152 + Math.floor(z / Z) + c);
            if (!zelle) continue;
            for (const e of zelle) {
                if (e._blockerFrage === frage) continue;
                e._blockerFrage = frage;
                if (!e.blockerAABBs || N.beweger.has(e)) continue;
                for (const b of e.blockerAABBs) {
                    if (x < b.minX || x > b.maxX || b.maxZ < z || b.topY <= y) continue;
                    if (b.minZ <= z) return 0;
                    const k = 1 - (b.minZ - z) / (COT * (b.topY - y));
                    if (k > s) s = k;
                }
            }
        }
        return s;
    }

    // Der Abbau der gefallenen Triebe (A205): eine Welt, die noch die Gruppe `moos-nah` des alten Buchs trägt, gibt sie beim Wechsel
    // der Decke (studio-bruecke `_moosNeu`) frei; ein neues Buch baut keine mehr.
    _moosNahAus() {
        const MN = this._moosNah;
        MN.gruppe.removeFromParent();
        for (const im of MN.gruppe.children) im.dispose(); // die Geometrie der Sorten hält der Wirt
        MN.gruppe = null;
    }

    // DAS MASS DES WERKS AM AUGE (A205, EIN Moos): die Decke trägt die Ferne, das Werk der Seite (moos-b) die Nähe — die Decke liest
    // Hub, Weite und Sonnen-Ton ihrer Polster aus bindung und derive der Seite an der nächsten Zelle des Belags (`_entwurfBelagZelle`:
    // Hwerk, Rwerk; derive `gold`), nie aus einem zweiten Gesetz; die Triebe des ersten Entwurfs (`moos-nah`) fielen. Ohne Belag
    // trägt die Decke ihr eigenes Gesetz (gelaende-core MOOS_KUPPE, Federmoos 3–10 cm, Tesky 1992). Ein Gedächtnis je Zelle.
    // → { hub (m), zelle (m, der Durchmesser 2·Rwerk), gold [0, 1] }
    _moosWerkMass() {
        const K = globalThis.__gelaendeCore.MOOS_KUPPE;
        let Z = null;
        let R0 = null;
        if (this._entwurfFlaeche)
            for (const R of this._entwurfFlaeche.values())
                if (!R.tot && R.G && R.gesetz === "moosDeckung" && R.suche && R.suche.liste.length) {
                    Z = R.suche.liste[0].Z;
                    R0 = R;
                    break;
                }
        if (!Z) return this._moosWerkEigen || (this._moosWerkEigen = { Z: null, hub: K.hub, zelle: K.zelle, gold: 0 });
        const M = this._moosWerk;
        if (M && M.Z === Z) return M;
        const d = R0.K.derive((R0.W.bindung || R0.K.bindung)(this._entwurfFlaecheW(Z.x, Z.y, Z.z, 0, R0.W)));
        this._moosWerk = { Z, hub: Z.H, zelle: 2 * Z.R, gold: d && d.gold > 0 ? Math.min(1, d.gold) : 0 };
        const bruch = this._moosWerkHaelt(this._moosWerk, K.band);
        if (bruch) this._bruchMelden(bruch, new Error("moosWerk"));
        return this._moosWerk;
    }

    // DER NERV DES WERK-MASSES (A205, rein, O(1) je neue Zelle): die Decke trägt nie ein Kissen, das kein Moos trägt — Hub über 0 und
    // höchstens das hohe Ende des Polster-Bands (MOOS_KUPPE.band, Federmoos 3–10 cm, Tesky 1992; Wüstenmoos 5–6 mm liegt darunter), Weite
    // über dem Hub (ein Polster ist breiter als hoch). Täter: die Seite (belagMass Hwerk/Rwerk) oder dieses Buch. → Grund | null
    _moosWerkHaelt(M, band) {
        if (M.hub > 0 && M.hub <= band[1] && M.zelle > M.hub && M.gold >= 0 && M.gold <= 1) return null;
        return `NERV moosWerkHaelt: die Decke läse Hub ${M.hub} m, Weite ${M.zelle} m, Sonne ${M.gold} aus dem Werk (Soll 0 < Hub ≤ ${band[1]} m < Weite, Tesky 1992) · Täter stamm/vegetation-wiese.js _moosWerkMass oder die Seite (samen-core belagMass)`; // prettier-ignore
    }

    // Je Takt (scatterDeco, prio 2): Kacheln im Ring um die KAMERA anlegen (nah zuerst, ≤ kachelnJeTakt Neubauten),
    // außerhalb fällt die Kachel; jede Kachel trägt jede ihrer Pflanzen in BEIDEN Stufen ihrer Art (die Armlänge `stufe0` trägt
    // L0, sonst die leichteste deklarierte Stufe — `_foundryDeclaredStage`), mit ihrer Weite (das Rand-Band, `_streuWeite`) —
    // Stufe, Rand-Band und Sicht wählt die GPU je Pflanze und Pass (`_nahStreuBestand`, Art 5). Ein Chunk-Neubau (Edit) baut
    // die betroffenen Kacheln neu, eine Ernte nimmt aus, das Nachwachsen baut neu. Wartet eine Art auf ihr Studio-Asset, wartet
    // die Kachel (die Anfrage läuft nah zuerst). Bis w27-takt-streu wählte hier die CPU: je Kachel die Armlänge jeder Pflanze
    // und das Rand-Band am Abstand der Kachel, jede Änderung baute ihre Blöcke neu, und das Frustum jedes Passes wählte je
    // Pflanze im Streu-Satz ihres Stoffs (`_chunkSatzPass`). Rückgabe: Zahl der Neubauten (0 = der Ring steht).
    _tickNahStreu(deadline) {
        const st = this.state;
        if (!st.scene || !st.camera || typeof THREE === "undefined") return 0;
        const arten = this._nahStreuArten();
        if (!arten) return 0;
        const NS = AnazhRealm.NAH_STREU;
        if (!st.nahStreu) st.nahStreu = { kacheln: new Map(), senken: new Map(), familien: new Map(), offen: 0, bestandNeu: false, zerfallFaellig: Infinity }; // prettier-ignore
        const ns = st.nahStreu;
        this._totholzFaellig(ns); // der Zerfall geht an der Welt-Uhr: die Kachel, deren Stufe springt, würfelt neu
        // der Bestand für die Wahl der GPU: jeder Austritt und jede Ernte seit dem letzten Takt (auch aus fremden Takten)
        this._nahStreuBestand();
        // DIE STAND-WACHE: stehen Auge, Chunks, Ernte und Buch, steht jede Kachel in ihrem Zustand — kein Gang.
        const a = this._lodAuge(); // das EINE Auge der Stufen
        if (!a) return 0;
        const cam = { x: a.x, y: a.y, z: a.z };
        if (this._standRuht("nahStreu", 1, { pos: cam, rand: AnazhRealm.STAND_RAND_M }, "karte")) return 0;
        let gefallen = 0;
        const tcx = Math.floor(cam.x / NS.kachel);
        const tcz = Math.floor(cam.z / NS.kachel);
        const reichweite = Math.ceil(NS.radius / NS.kachel) + 1;
        // Chunk-Neubau oder neues gezeichnetes Wasser → die betroffenen Kacheln neu (ihre Pflanzen standen auf dem alten
        // Boden, am alten Ufer): ihr Satz ist alt, sie stehen, bis der Bau unten ihn tauscht (`_nahStreuKachelFaellt`).
        for (const k of ns.kacheln.values()) {
            if (!k.chunks || k.satzAlt) continue;
            if (!this._wasserKennungenGleich(k.wasser) || !this._bodenKartenStehen(k.chunks))
                this._nahStreuKachelFaellt(k);
        }
        const wunsch = [];
        for (let dz = -reichweite; dz <= reichweite; dz++) {
            for (let dx = -reichweite; dx <= reichweite; dx++) {
                const tx = tcx + dx;
                const tz = tcz + dz;
                // in 3D (`_stufeAbstand`, wuchs5), wie die Wahl der GPU (Art 5) die Pflanze an ihrer Weite misst
                const d = this._stufeAbstand(
                    Math.hypot((tx + 0.5) * NS.kachel - cam.x, (tz + 0.5) * NS.kachel - cam.z)
                );
                if (d > NS.radius + NS.kachel * 0.71) continue;
                // dasselbe Rechteck wie der Satz der Kachel (`_nahStreuKachel`)
                if (this._bodenKommtNie(tx * NS.kachel, tz * NS.kachel, (tx + 1) * NS.kachel, (tz + 1) * NS.kachel))
                    continue;
                wunsch.push({ key: `${tx},${tz}`, tx, tz, d });
            }
        }
        const gewollt = new Set(wunsch.map((w) => w.key));
        for (const [key, k] of ns.kacheln) {
            if (gewollt.has(key)) continue;
            this._nahStreuKachelEntsorgen(k);
            ns.kacheln.delete(key);
            gefallen++;
        }
        wunsch.sort((a, b) => a.d - b.d);
        let gebaut = 0;
        ns.offen = 0;
        for (const w of wunsch) {
            let k = ns.kacheln.get(w.key);
            if (k && k.zustand !== null && !k.satzAlt) continue;
            if (
                gebaut >= NS.kachelnJeTakt ||
                (deadline && performance.now() > deadline) ||
                ((!k || k.satzAlt) && this._nahKachelWartet(w.tx, w.tz, NS.kachel))
            ) {
                ns.offen++;
                continue;
            }
            if (!k || k.satzAlt) {
                const satz = this._nahStreuKachel(w.tx, w.tz, arten);
                if (!satz) {
                    ns.offen++;
                    continue;
                }
                // ein alter Satz (`_nahStreuKachelFaellt`) würfelt an seiner Kachel neu: die Blöcke tauschen unten in EINEM Bau
                if (k)
                    k = Object.assign(k, {
                        items: satz.items,
                        chunks: satz.chunks,
                        wasser: satz.wasser,
                        satzAlt: false,
                    });
                else
                    k = {
                        key: w.key,
                        items: satz.items,
                        chunks: satz.chunks,
                        wasser: satz.wasser,
                        senken: new Set(),
                        zustand: null,
                    };
                ns.kacheln.set(w.key, k);
            }
            // Je (Art, Gestalt) die Studio-Teile beider Stufen — fehlt eines (Anfrage läuft), wartet die ganze Kachel; jede
            // fehlende Gruppe fragt im selben Lauf an (die Anfragen reisen parallel, nah zuerst).
            const gruppen = new Map();
            const fehlend = new Set();
            const ernte = this._geerntetIn(w.key); // die Tat bleibt (feld.K4): das Gepflückte fehlt bis zu seiner Heilung
            let bereit = true;
            k.zerfallBis = Infinity; // der nächste Sprung einer Zerfall-Stufe in der Kachel (`_totholzZeit`)
            for (const it of k.items) {
                if (ernte.has(it.id)) continue;
                const art = arten[it.art];
                const v0 = this._foundryVariantFor(it.same, art.id);
                // das Totholz trägt seine Stufe des Zerfalls an der Welt-Uhr: je (Gestalt, Stufe) EIN Körper
                const tzt = v0 == null ? null : this._totholzZeit(it, art);
                const v = tzt ? `${v0}~${tzt.k}` : v0;
                if (tzt && tzt.bis < k.zerfallBis) k.zerfallBis = tzt.bis;
                const gk = `${it.art}:${v}`;
                if (fehlend.has(gk)) continue;
                let g = gruppen.get(gk);
                if (!g) {
                    // die nahe Stufe zuerst (die Rolle 1 der Wahl), dieselbe Stufe einmal
                    const stufen = [...new Set([0, 2].map((x) => this._foundryDeclaredStage(art.id, x)))];
                    // Der Ort reist mit: die Foundry-Schlange bedient nah zuerst (`_foundryAuftrag`).
                    const ort = { seed: it.same, position: { x: it.x, y: it.y, z: it.z } };
                    if (tzt) ort.studioOv = { jahre: tzt.jahre, holz: tzt.holz }; // die Prägung des Kerns: Jahre und Holzart
                    const flats = new Map();
                    for (const stufe of stufen) {
                        const flat = v == null ? null : this._foundryFlattenFor(ort, art.id, stufe);
                        if (flat === false) {
                            this._nahStreuKaputt(art.id, stufe); // das Studio kann die Stufe nicht: laut, benannt
                            fehlend.add(gk);
                            break;
                        }
                        if (!flat || !Array.isArray(flat.leaves) || !flat.leaves.length) {
                            bereit = false;
                            fehlend.add(gk);
                            break;
                        }
                        flats.set(stufe, flat);
                    }
                    if (fehlend.has(gk)) continue;
                    g = { art, v, stufen, flats, liste: [] };
                    gruppen.set(gk, g);
                }
                g.liste.push(it);
            }
            if (!bereit) {
                ns.offen++;
                continue;
            }
            this._nahStreuKachelEntsorgen(k);
            this._nahStreuBloecke(k, gruppen);
            k.zustand = "steht";
            if (k.zerfallBis < ns.zerfallFaellig) ns.zerfallFaellig = k.zerfallBis;
            gebaut++;
        }
        if (gebaut + gefallen) this._nahStreuBestand(); // Geburt und Tod schreiben ihre Blöcke
        this._standMeldet("nahStreu", 1, gebaut + gefallen > 0, ns.offen > 0);
        return gebaut;
    }

    // DIE WEITE EINER PFLANZE (das Rand-Band der Art, Viertel-Stufen der Würfel-Ordnung): sie steht diesseits
    // weite + rand · (½ − ⌊4 · Ordnung⌋ / 4) vom Auge — bis w27-takt-streu dieselbe Regel am Abstand der Kachel-Mitte, je Takt auf
    // der CPU (der Anteil ⌈(½ + (weite − d)/rand) · 4⌉/4 der Ordnung, die die Kachel trug). Die Wahl der GPU liest sie in
    // Element 11 jeder Matrix (Art 5).
    static _streuWeite(weite, ordnung) {
        const NS = AnazhRealm.NAH_STREU;
        return weite + NS.rand * (0.5 - Math.floor(4 * ordnung) / 4);
    }

    // Eine Art, deren Stufe das Studio nicht bauen kann (leere Antwort), fehlt im Bild — LAUT: einmal je (Art, Stufe)
    // ein ERROR mit Namen und der Zähler `nahStreu.kaputt`, den die Wand liest; die übrigen Arten bauen weiter.
    _nahStreuKaputt(preset, stufe) {
        const ns = this.state.nahStreu;
        if (!ns.kaputt) ns.kaputt = new Set();
        const k = preset + ":L" + stufe;
        if (ns.kaputt.has(k)) return;
        ns.kaputt.add(k);
        this.log(`Nah-Streu: das Studio liefert ${k} leer — die Art fehlt im Bild`, "ERROR");
    }

    // Die Blöcke einer Kachel: je Gruppe (Art, Gestalt) × Stufe × Studio-Teil EIN Block in seiner Senke (Matrix = Ort ·
    // Drehung · Skala · Welt-Skala des Teils), ein neutral-naher Tint je Instanz (±8 % Luminanz, ±3 % warm/kühl — aus einem
    // eigenen Hash-Strom, nie aus den Platzierungs-Würfen), je Pflanze Fuß und Weite (`_streuWeite`) — dieselbe Folge der
    // Pflanzen in jeder Senke der Familie.
    _nahStreuBloecke(k, gruppen) {
        const ns = this.state.nahStreu;
        const m4 = this._tmpStreuM4 || (this._tmpStreuM4 = new THREE.Matrix4());
        const q = this._tmpStreuQ || (this._tmpStreuQ = new THREE.Quaternion());
        const pv = this._tmpStreuP || (this._tmpStreuP = new THREE.Vector3());
        const sv = this._tmpStreuS || (this._tmpStreuS = new THREE.Vector3());
        const up = this._tmpStreuUp || (this._tmpStreuUp = new THREE.Vector3(0, 1, 0));
        const tint = (same, achse) => {
            let h = Math.imul(same ^ ((achse + 1) * 0x9e3779b9), 0x85ebca6b) >>> 0;
            h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
            return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
        };
        // Weiches Gewebe (Laub · Blatt-Karte · Stiel — die Studio-Stoffe, die im Labor wiegen) macht die ganze Art
        // wiegend; Holz und Stein (Totstamm · Stumpf · Geröll) stehen.
        const weich = (lf) => {
            const k = lf && lf.mat && lf.mat.userData ? lf.mat.userData.foundryKind : null;
            return k === "foliage" || k === "foliageTex" || k === "stem";
        };
        for (const g of gruppen.values()) {
            const n = g.liste.length;
            const fuss = new Float32Array(n * 3);
            const ids = new Array(n);
            for (let i = 0; i < n; i++) {
                const it = g.liste[i];
                [fuss[i * 3], fuss[i * 3 + 1], fuss[i * 3 + 2]] = [
                    it.x,
                    it.z,
                    AnazhRealm._streuWeite(g.art.weite, it.ordnung),
                ];
                ids[i] = it.id;
            }
            for (const stufe of g.stufen) {
                const flat = g.flats.get(stufe);
                const wiegt = flat.leaves.some(weich);
                for (let p = 0; p < flat.leaves.length; p++) {
                    const lf = flat.leaves[p];
                    if (!lf || !lf.geom || !lf.mat || lf.shadowTwin) continue;
                    const a = this._streuNahSenke(g.art, g.v, stufe, p, lf, wiegt);
                    const fam = ns.familien.get(`${g.art.id}:${g.v}`);
                    [fam.stufen, fam.nah] = [g.stufen.length, g.stufen[0]];
                    const matrizen = new Float32Array(n * 16);
                    const farben = a.tint ? new Float32Array(n * 3) : null;
                    for (let i = 0; i < n; i++) {
                        const it = g.liste[i];
                        pv.set(it.x, it.y, it.z);
                        q.setFromAxisAngle(up, it.rot);
                        sv.set(it.s, it.s, it.s);
                        m4.compose(pv, q, sv).multiply(a.lokal);
                        m4.toArray(matrizen, i * 16);
                        if (farben) {
                            const l = 0.92 + tint(it.same, 0) * 0.16;
                            const wk = (tint(it.same, 1) - 0.5) * 0.06;
                            farben[i * 3] = Math.min(1.08, l + wk);
                            farben[i * 3 + 1] = l;
                            farben[i * 3 + 2] = Math.min(1.08, Math.max(0, l - wk));
                        }
                    }
                    this._streuNahEin(a, k.key, matrizen, farben, ids, fuss);
                    k.senken.add(a.key);
                }
            }
        }
    }

    // DER BESTAND DER NAH-STREU (w27-takt-streu, Atlas Schnitt 2 — die Kachel ist Daten, die GPU wählt; die Klasse der Nah-Wiese,
    // `_nahWieseBestand`): je Art und Gestalt EINE Familie (`ns.familien`), ihre Senken beider Stufen und jedes Teils tragen
    // JEDE Pflanze ihres Rings, je Kachel ein Block, geschrieben nur bei Geburt, Tod und Ernte (`_bestandFamilie`; die
    // Identität einer Kachel ist der Block ihres ersten Teils). Die vierte Zeile der Matrix trägt den Fuß (Element 3 x, 7 z) und
    // die Weite (Element 11, `_streuWeite`). Die Wahl der GPU (`PASS_WAHL_WGSL`, Art 5) urteilt je Pflanze und Pass: das
    // Rand-Band an ihrer Weite, die Stufe nach `_nahStufe` (L0 bis `stufe0`, gehalten 0,75 m dahinter — der ZUSTAND je Platz,
    // `_naheZustand`, geschrieben vom ersten Teil der nahen Stufe), dann die Sicht — im Kaskaden-Pass mit der Licht-Kapsel der
    // stehenden. Eine Art mit EINER Stufe wählt keine Stufe (Rolle 3). OHNE GEOMETRIE-ARENA (WebGL2, `__arenaOhne`) wählt niemand:
    // die ferne Stufe zeichnet jede Pflanze des Rings ohne Rand-Band, die nahe nichts (die Grenze aus w25-gpu-wahl); der
    // Null-Renderer zeichnet nie. Ohne Änderung (`bestandNeu`) kein Gang über Familien und Kacheln, nur der Stempel. Rückgabe:
    // geschrieben?
    _nahStreuBestand() {
        const st = this.state,
            ns = st.nahStreu,
            NS = AnazhRealm.NAH_STREU;
        if (!ns) return false;
        const neu = ns.bestandNeu === true;
        ns.bestandNeu = false;
        const B = ns.bestand || (ns.bestand = new Map());
        const cam = this._lodAuge() || st.camera.position; // das EINE Auge
        let anders = false;
        for (const fam of neu ? ns.familien.values() : AnazhRealm.STAND_LEER) {
            let F = B.get(fam.key);
            // eine neue Senke in der Familie: jede Kachel wird in ihr neu geboren
            if (!F || F.ident !== fam.senken.length)
                B.set(fam.key, (F = { ident: fam.senken.length, frei: [], hoch: 0, bloecke: new Map() }));
            const f = {
                senken: fam.senken,
                kacheln: fam.senken[0].bloecke,
                block: (b, key) => ({
                    n: b.n,
                    schreib: (s0, senken, nah) => {
                        for (const a of senken) {
                            const q = a.bloecke.get(key),
                                arr = a.mesh.instanceMatrix.array;
                            arr.set(q.matrizen, s0 * 16);
                            for (let j = 0; j < b.n; j++) [arr[(s0 + j) * 16 + 3], arr[(s0 + j) * 16 + 7], arr[(s0 + j) * 16 + 11]] = [b.fuss[j * 3], b.fuss[j * 3 + 1], b.fuss[j * 3 + 2]]; // prettier-ignore
                            if (q.farben) a.mesh.instanceColor.array.set(q.farben, s0 * 3);
                            else a.mesh.instanceColor.array.fill(1, s0 * 3, (s0 + b.n) * 3);
                        }
                        // der Zustand des Platzes aus dem Jetzt (`_nahStufe` ohne Gedächtnis)
                        if (nah) for (let j = 0; j < b.n; j++) nah[j] = this._stufeAbstand(Math.hypot(b.fuss[j * 3] - cam.x, b.fuss[j * 3 + 1] - cam.z)) <= NS.stufe0 ? 1 : 0; // prettier-ignore
                    },
                }),
            };
            const nahe = fam.stufen > 1 ? "streu:" + fam.key : null;
            if (this._bestandFamilie(F, f, nahe)) anders = true;
            if (nahe) this._naheMelden(nahe, F.hoch, fam.senken);
        }
        if (neu) this._naheZustand();
        // DER STEMPEL DER WAHL auf jeder Senke (auch der gewachsenen): die Nähe (5), ihre Rolle (1 die nahe Stufe, 2 die ferne,
        // 3 die EINE), die Basis ihres Zustands, wer ihn schreibt (der erste Teil der nahen Stufe), das Band (der Ring,
        // die Armlänge, ihr Rand) und der Saum des Winds der wiegenden
        const kann = AnazhRealm._arenaKann(st.renderer),
            webgl = !kann && !!(st.renderer && st.renderer.backend && st.renderer.backend.isWebGLBackend === true);
        for (const fam of ns.familien.values()) {
            const F = B.get(fam.key);
            if (!F) continue;
            const basis = fam.stufen > 1 ? this._naheBasis("streu:" + fam.key) : 0;
            let schreibt = fam.stufen > 1;
            for (const a of fam.senken) {
                if (!a.mesh) continue;
                const rolle = fam.stufen > 1 ? (a.stufe === fam.nah ? 1 : 2) : 3;
                const w = rolle === 1 && schreibt;
                if (w) schreibt = false;
                Object.assign(a.mesh, {
                    __wahlGpu: true,
                    __bereiche: true, // jeder Schreiber des Bestands setzt seine Bereiche (`_block` kopiert nur sie)
                    __wahlFenster: [5, rolle, basis, w ? 1 : 0],
                    __wahlNah: [NS.radius + NS.rand, NS.stufe0, NS.stufe0Rand],
                    __wahlSaum: a.wiegt ? AnazhRealm.PASS_WAHL.pflanzeRandM : 0,
                });
                a.anzahl = F.hoch;
                if (!a.mesh.__arena && kann) AnazhRealm._arenaMelden(a.mesh);
                AnazhRealm._instanzZahl(a.mesh, kann || (webgl && rolle !== 1) ? F.hoch : 0);
            }
        }
        return anders;
    }

    // Gras deferred (~34 ms/Chunk, der dominante Rebuild-Posten) → kein Aufschlag auf den Streaming-/Spawn-
    // Drain-Frame.
    _enqueueGrass(cx, cz) {
        if (!this.state.pendingGrass) this.state.pendingGrass = new Set();
        this.state.pendingGrass.add(`${cx},${cz}`);
    }

    // Per-Frame-Tick: baut ≤maxPerFrame Gras-Chunks, NAHE zuerst; ferne (Ring
    // > 2, der V16.1-Gras-Ring) aus der Queue werfen. maxPerFrame=1 (Default),
    // weil EIN Gras-Build ~34 ms kostet — nie zwei in einem Frame.
    // `frist` (optional, der Lade-Takt): baut, solange die Frist offen ist — mindestens einen.
    _tickPendingGrass(maxPerFrame = 1, frist) {
        const queue = this.state.pendingGrass;
        if (!queue || queue.size === 0) return 0;
        const lpc = this.state.lastPlayerVoxelChunk;
        // Gras nur im Band 0 der EINEN Kaskade (`DETAIL_CASCADE[0].maxRing`) — jenseits tragen Impostor-
        // Deko + Boden + Fog, Halme dort sind sub-pixel. Kein eigener Ring (Gesetz #0).
        const GRASS_RING = AnazhRealm.DETAIL_CASCADE[0].maxRing;
        let keys = [...queue];
        if (lpc) {
            const distOf = (k) => {
                const ci = k.indexOf(",");
                const kx = parseInt(k.slice(0, ci), 10);
                const kz = parseInt(k.slice(ci + 1), 10);
                return Math.max(Math.abs(kx - lpc.cx), Math.abs(kz - lpc.cz));
            };
            for (const k of keys) if (distOf(k) > GRASS_RING) queue.delete(k);
            keys = [...queue].sort((a, b) => distOf(a) - distOf(b));
        }
        let built = 0;
        for (const key of keys) {
            if (built >= maxPerFrame) break;
            if (built > 0 && Number.isFinite(frist) && performance.now() > frist) break;
            queue.delete(key);
            if (!this.state.voxelChunks || !this.state.voxelChunks.has(key)) continue;
            if (this.state.voxelChunkGrass && this.state.voxelChunkGrass.has(key)) continue;
            const comma = key.indexOf(",");
            const cx = parseInt(key.slice(0, comma), 10);
            const cz = parseInt(key.slice(comma + 1), 10);
            this._buildVoxelChunkGrass(cx, cz);
            built++;
        }
        return built;
    }

    // ===== FORAGING: die Nah-Streu ist pflückbar =====
    // Kein Parallel-System: der PICK prüft die Pflanzen der Senken (die Daten, die ihr Bestand zeichnet: je Block die
    // Matrizen — die Sonde trägt Geometrie und Stoff der Senke, die Pflanze ihre Matrix) und nennt die Ernte-Identität
    // `gi|gj|art|i` der nächsten getroffenen Pflanze, die ERNTE nimmt die Pflanze in allen Teilen aus ihren Blöcken und
    // schreibt sie als Tat der Welt (`_tatSchreiben`, feld.K4; der Kachel-Bau lässt sie weg), geheilt wächst sie nach.
    _pickScatterAtCrosshair() {
        const ns = this.state.nahStreu;
        if (!ns || ns.senken.size === 0) return null;
        const F = this._fadenkreuzStrahl();
        if (!F) return null;
        if (!this._tmpRaycaster) this._tmpRaycaster = new THREE.Raycaster();
        const rc = this._tmpRaycaster;
        rc.set(F.o, F.d);
        rc.far = AnazhRealm.FORAGE.reach;
        const P =
            this._streuPick || (this._streuPick = { mesh: new THREE.Mesh(), kugel: new THREE.Sphere(), hits: [] });
        let best = null;
        for (const a of ns.senken.values()) {
            if (a.bloecke.size === 0 || !a.ernte) continue;
            if (!a.geo.boundingSphere) a.geo.computeBoundingSphere();
            P.mesh.geometry = a.geo;
            P.mesh.material = a.mat;
            for (const [key, b] of a.bloecke)
                for (let i = 0; i < b.n; i++) {
                    P.mesh.matrixWorld.fromArray(b.matrizen, i * 16);
                    P.kugel.copy(a.geo.boundingSphere).applyMatrix4(P.mesh.matrixWorld);
                    if (!rc.ray.intersectsSphere(P.kugel)) continue;
                    P.hits.length = 0;
                    P.mesh.raycast(rc, P.hits);
                    for (const h of P.hits)
                        if ((!best || h.distance < best.d) && this._durchsichtSteht(h))
                            best = { d: h.distance, key, senke: a.key, name: a.preset, id: b.ids[i], point: h.point };
                }
        }
        P.mesh.geometry = null;
        P.mesh.material = null;
        if (!best) return null;
        return { key: best.key, senke: best.senke, name: best.name, id: best.id, point: best.point };
    }

    _harvestScatterPick(pick) {
        if (!pick) return false;
        const ns = this.state.nahStreu;
        const a = ns ? ns.senken.get(pick.senke) : null;
        if (!a || !a.ernte) return false;
        if (!this._streuNehmen(pick.key, pick.id)) return false;
        const got = this.addMaterialToInventory(a.ernte, 1);
        this.log(
            got ? `Gepflückt: ${a.preset} → 1× ${a.ernte}` : `Gepflückt: ${a.preset} — aber das Inventar ist voll`,
            "INFO"
        );
        // Die Tat prägt (V17.30-Substrat — sanft, wie das Sammeln).
        if (typeof this._feelAction === "function") this._feelAction("harvest");
        return true;
    }

    // Die Pflanze `id` der Nah-Streu-Kachel `key` verlässt die Welt (Pflücken und Mahd). DIE TAT BLEIBT (feld.K4): die Ernte
    // ist ein Schreib-Akt der Welt (`_tatSchreiben`) — die Kachel lässt die Pflanze weg, bis ihre Narbe heilt (in Spielzeit,
    // nach dem Leben des Orts), über jeden Save und Reload. Sie verschwindet SOFORT in jedem ihrer Teile (Stiel + Blüte,
    // Rute + Laub): sie tritt aus dem Block ihrer Kachel in jeder Senke aus, ihr Bestand legt den Block neu
    // (`_streuNahLuecke`). false: keine solche Pflanze, oder schon geerntet (Doppel-Klick-Race).
    _streuNehmen(key, id) {
        const ns = this.state.nahStreu;
        const kachel = ns ? ns.kacheln.get(key) : null;
        const it = kachel ? kachel.items.find((x) => x.id === id) : null;
        if (!it || this._geerntetIn(key).has(id)) return false;
        this._tatSchreiben("ernten", it.x, it.z, { kachel: key, id });
        for (const sk of kachel.senken) {
            const s = ns.senken.get(sk);
            const b = s ? s.bloecke.get(key) : null;
            const i = b ? b.ids.indexOf(id) : -1;
            if (i < 0) continue;
            this._streuNahLuecke(s, key, i);
        }
        return true;
    }

    // DAS ZIEL DER ERNTE unter dem Fadenkreuz (der Klick-Dispatcher `tryMouseBreak`, Verb pfluecken): die getroffene Pflanze
    // der Nah-Streu — die Hand pflückt sie. Fasst die Schneide des gehaltenen Geräts den Halm ihres Stoffs (`_ernteBand`,
    // halten.K3: die Sichel), trägt das Ziel die MAHD: der Zug geht durch die Pflanze, ohne Pflanze durch den Boden unter dem
    // Fadenkreuz, wo er die Büschel der Nah-Wiese fasst (ihr Stoff: STREU_ERNTE der Studio-Art des Grases). Der Zug ist der
    // Bogen des EINEN Schwungs (ARENA.schwung.arcHalfRad zu beiden Seiten) mit der Reichweite der Klinge (`_kampfBladeReach`)
    // als Radius, seine Mitte die Reichweite vor dem Zielpunkt zum Spieler hin; geschnitten wird im Band der fassenden
    // Schneide (|Abstand zur Mitte − Radius| ≤ Band/2, höchstens die Reichweite über oder unter dem Zielpunkt) jeder
    // ungeerntete Halm des Stoffs. null: nichts zu ernten.
    _ernteZiel() {
        const ns = this.state.nahStreu;
        const flora = this._pickScatterAtCrosshair();
        const senke = flora && ns ? ns.senken.get(flora.senke) : null;
        const buch = this._foundry ? this._foundry.recipes : null;
        const gras = buch && buch.gras ? AnazhRealm.STREU_ERNTE[buch.gras.kind] || null : null;
        const stoff = flora ? senke && senke.ernte : gras;
        const band = this._ernteBand(this._heldImplementBlueprint(), stoff);
        if (!(band > 0)) return flora;
        const k0 = flora ? ns.kacheln.get(flora.key) : null;
        const h = flora ? null : this._raycastWorldHit(30);
        const ort = flora ? k0 && k0.items.find((it) => it.id === flora.id) : h.hit ? h : null;
        if (!ort) return flora;
        const R = this._kampfBladeReach();
        const pm = this.state.playerMesh.position;
        const F = this._fadenkreuzStrahl();
        const [ux, uz] = Math.hypot(ort.x - pm.x, ort.z - pm.z) > 1e-6 ? [ort.x - pm.x, ort.z - pm.z] : [F.d.x, F.d.z];
        const ul = Math.hypot(ux, uz) || 1;
        const [ex, ez] = [ux / ul, uz / ul];
        const [cx, cz] = [ort.x - R * ex, ort.z - R * ez];
        const cosA = Math.cos(AnazhRealm._arenaGesetz().schwung.arcHalfRad);
        const imZug = (x, y, z) => {
            const [dx, dz] = [x - cx, z - cz];
            const d = Math.hypot(dx, dz);
            return Math.abs(d - R) <= band / 2 && dx * ex + dz * ez >= cosA * d && Math.abs(y - ort.y) <= R;
        };
        // grob: die Kachel berührt den Kreis um die Mitte mit Radius R + Band
        const nah = (key, K) => {
            const [tx, tz] = key.split(",").map(Number);
            const w = R + band;
            return !((tx + 1) * K < cx - w || tx * K > cx + w || (tz + 1) * K < cz - w || tz * K > cz + w);
        };
        const mahd = { stoff, band, streu: [], wiese: [] };
        const arten = this._nahStreuArten();
        for (const [key, k] of ns && arten ? ns.kacheln : []) {
            if (!nah(key, AnazhRealm.NAH_STREU.kachel)) continue;
            const alt = this._geerntetIn(key);
            for (const it of k.items)
                if ((arten[it.art] || {}).ernte === stoff && !alt.has(it.id) && imZug(it.x, it.y, it.z))
                    mahd.streu.push({ key, id: it.id });
        }
        const nw = this.state.nahWiese;
        for (const [key, k] of nw && stoff === gras ? nw.kacheln : []) {
            if (!nah(key, AnazhRealm.NAH_WIESE.kachel)) continue;
            for (const b of k.bueschel)
                if (imZug(b.x, b.y, b.z)) mahd.wiese.push({ key, id: b.gi + "|" + b.gj, x: b.x, z: b.z });
        }
        if (!mahd.streu.length && !mahd.wiese.length) return flora;
        return { point: flora ? flora.point : ort, mahd };
    }

    // DIE MAHD (halten.K3, das Ziel aus `_ernteZiel`): jeder Halm des Zugs ist eine Ernte-Tat der Welt wie das Pflücken
    // (`_tatSchreiben`, feld.K4) und heilt mit ihr — die Pflanze der Nah-Streu tritt aus ihren Blöcken (`_streuNehmen`), das
    // Büschel der Nah-Wiese liegt unter der Kachel „wiese:<Kachel>" mit seiner Gitter-Zelle als Kennung, seine Kachel fällt
    // und baut sich ohne die gemähten Büschel neu (`_nahWieseKachelBueschel`); der Ertrag ist je Halm eine Einheit seines
    // Stoffs. Das Gerät verschleißt je Zug — dieselbe Wand und derselbe Verschleiß wie Hieb und Abbau.
    _maehen(mahd) {
        const bp = this._heldImplementBlueprint();
        if (this._geraetVerbraucht(bp, "Mähen")) return false;
        let n = 0;
        for (const h of mahd.streu) if (this._streuNehmen(h.key, h.id)) n++;
        for (const h of mahd.wiese) {
            const kachel = "wiese:" + h.key;
            if (this._geerntetIn(kachel).has(h.id)) continue;
            this._tatSchreiben("ernten", h.x, h.z, { kachel, id: h.id });
            this._nahWieseKachelFaellt(h.key);
            n++;
        }
        if (!n) return false;
        this._kampfVerschleiss(bp);
        const got = this.addMaterialToInventory(mahd.stoff, n);
        this.log(
            got ? `Gemäht: ${n} Halme → ${n}× ${mahd.stoff}` : `Gemäht: ${n} Halme — aber das Inventar ist voll`,
            "INFO"
        );
        if (typeof this._feelAction === "function") this._feelAction("harvest");
        return true;
    }

    // DAS WUCHS-GESETZ (stoffe.K5): wie schnell am Ort nachwächst, ist EINE Funktion von Feuchte × Licht ∈ [0, 1] — das Wasser
    // des Bodens (`_feuchteAt`, aus der Hydrosphäre; wo kein Fluss und kein See ihn tränkt, trägt der Regen `WUCHS.wasserBasis`)
    // mal das Licht am Boden unter den STEHENDEN Kronen (`_bodenLichtFeld`, dasselbe Licht, nach dem Nah-Wiese und Nah-Streu
    // wachsen). Die Tageszeit ist für jeden Ort dieselbe Sonnenbahn (die Tag-Achse kennt keine Saison) und trägt darum keinen
    // Unterschied der Orte; was Orte trennt, ist das Kronendach. Bis stoffe.K5 heilte jede Narbe nach dem gefrorenen Rauschen
    // `lebendig` (`worldFieldAt`) — ein Zeitgeber mit Ort-Gewicht ohne Wasser und Licht (Mess-Wiese: an den Bäumen F 0, L 0,43).
    // DER NÄHRSTOFF (stoffe.K5#2) ist der dritte Faktor: Monod — f(N) = N·(1 + K) / (N + K), 1 auf dem eigenen Grund.
    // `feuchte` (optional): die Feuchte des Orts, wo der Rufer sie schon trägt (die Asche: das Bett des Brands).
    _wuchsAt(x, z, feuchte) {
        const W = AnazhRealm.WUCHS;
        const wasser =
            W.wasserBasis + (1 - W.wasserBasis) * (Number.isFinite(feuchte) ? feuchte : this._feuchteAt(x, z));
        const N = this._naehrstoffAt(x, z);
        // × die Krautschicht des Orts (die Tafel `ortGesetz(teil).wuchs.decke`; die Heimat 1): wo der Regen nichts trägt, heilt nichts
        return (
            ((wasser * N * (1 + W.naehrK)) / (N + W.naehrK)) *
            this._bodenLichtFeld(x, z, x, z)(x, z) *
            this._gelaende().ort.wuchs.decke
        );
    }

    // DER NÄHRSTOFF am Ort (stoffe.K5#2) — EINE Funktion der Taten seiner 16-m-Zelle und ihrer Leichname: 1 ist der eigene
    // Grund; jede Tat verschiebt ihn um ihr `naehr` (TAT_NARBE: die Ernte und das Fällen tragen ihn mit der Pflanze davon, die
    // Asche des Brands und der Leichnam eines Risses geben ihn dem Boden zurück) und klingt mit ihrer Narbe ab (der Rest fällt
    // linear über ihre Dauer: der Boden mineralisiert nach). Jeder Peer und jeder Reload rechnet dasselbe (die Taten reisen).
    // Während der Index baut (`_tatIndex` misst den Wuchs jeder neuen Tat), zählen die Taten, die er schon trägt — die frühere
    // Tat nährt die spätere, nie umgekehrt.
    // DER NÄHRSTOFF IST DAS MINIMUM VON N UND P (stoffe#2, Liebig): beide trägt der EINE Rechner `_bodenStoffeAt`; jeder Leser
    // des Wuchses (Narbe, Asche, Nah-Wiese) liest diese Zahl, keiner rechnet einen eigenen Nährstoff.
    _naehrstoffAt(x, z) {
        const S = this._bodenStoffeAt(x, z);
        return Math.min(S.N, S.P);
    }

    // DER NÄHRSTOFF DER STEHENDEN NARBE (stoffe#2, phyto-core `bodenStoffe`: Nstand, Pstand): das dauernde Angebot, aus dem die
    // Wiese wuchs — der eigene Grund und die Fixierer, ohne den Puls der Taten einer Stunde (den liest der Wuchs der Narbe,
    // `_naehrstoffAt`). Derselbe Rechner, dasselbe Minimum (Liebig).
    _wieseNaehrAt(x, z) {
        const S = this._bodenStoffeAt(x, z);
        return Math.min(S.Nstand, S.Pstand);
    }

    // DIE STOFFE DES BODENS am Ort (stoffe#2, phyto-core `bodenStoffe`): N und P getrennt, im Maß des eigenen Grunds. N ist das
    // Angebot der Zelle: 1 + die Taten und Leichname wie bis hier (die Ernte trägt es davon, Asche und Leichnam geben es zurück)
    // + die Bindung der FIXIERER — der Klee, den eine Hand in die Zelle säte (die Tat `klee`, ihre Bindung wächst mit den
    // Spieljahren seit der Saat, die Uhr der Welt, `_weltStunde`), und die Erle am Wasser (`_erleAnteilAt`). P ist das Gestein
    // des Orts (die Mischung seiner Bänke, gelaende-core `FELS`). Kein Feld je Zelle: jeder Peer und jeder Reload rechnet dasselbe
    // aus Taten, Uhr und Gelände.
    _bodenStoffeAt(x, z) {
        const J = this._tatIdx && this._tatIdx.baut ? this._tatIdx : this._tatIndex();
        const je = J.n ? J.je.get(this._lifeCellKey(x, z)) : null;
        const h = this._weltStunde();
        // die Leichname der Zelle (oeko.zerfall#1, `_aasNaehrAt`): ein Feld des Lebens, keine Tat
        let n = 1 + this._aasNaehrAt(x, z, h);
        let klee = -1;
        if (je) {
            const N = AnazhRealm.TAT_NARBE;
            for (const a of je) {
                if (a.tat === "klee") klee = Math.max(klee, (h - a.h) / AnazhRealm._spieljahrStunden());
                const d = J.dauer.get(a);
                if (N[a.tat].naehr && d) n += N[a.tat].naehr * this._tatRest(a, h, d, "kohleRest");
            }
        }
        const sand = globalThis.__gelaendeCore.FELS.akzentAnteil;
        return globalThis.__phytoCore.bodenStoffe({
            n0: n,
            klee,
            erle: this._erleAnteilAt(x, z),
            sand,
            sandHeimat: sand,
        });
    }

    // Die Stunden der Welt-Uhr in einem Spieljahr (der Kalender: `tagStunden` ÷ `jahreJeTag`).
    static _spieljahrStunden() {
        const K = AnazhRealm.WELT_GESETZ_ERDE.kalender;
        return K.tagStunden / K.jahreJeTag;
    }

    // DER ANTEIL DER ERLE an der Zelle von (x, z) ∈ [0, 1] (stoffe#2): die Erle steht, wo der Wald steht (`_forestStandDensity`)
    // und der Boden die Feuchte des Ufers trägt (phyto-core `FOREST_PACK.ufer` — dieselbe Schwelle, ab der das Wald-Gesetz die
    // Erle setzt, Alnus glutinosa im Saum), voll am Wasser. Gelesen in der Mitte der 16-m-Zelle: EIN Wert je Zelle des Nährstoffs.
    _erleAnteilAt(x, z) {
        const cs = AnazhRealm.LIFE_FIELD.cell;
        const [mx, mz] = [(Math.floor(x / cs) + 0.5) * cs, (Math.floor(z / cs) + 0.5) * cs];
        const u = globalThis.__phytoCore.FOREST_PACK.ufer;
        const f = Math.max(0, Math.min(1, (this._feuchteAt(mx, mz) - u) / (1 - u)));
        return f > 0 ? f * Math.max(0, Math.min(1, this._forestStandDensity(mx, mz))) : 0;
    }

    // DIE SUKZESSION nach dem Brand (stoffe.K5#2): die Asche einer Tat `brand` trägt ihre Zelle durch die Folge Asche → Gras →
    // Busch → Wald, als FUNKTION ihres Rests (s = Alter / Dauer, die Dauer ist die der Narbe im Wuchs des Orts, `_tatDauer`):
    // `asche` (der Kanal G der Boden-Decke, `_ascheMalen`: der Boden-Stoff und die Nah-Wiese lesen ihn) ist der Kohle-Rest
    // des Gesetzes der Zeit (phyto-wald SUKZESSION.zeit) — das Gras kehrt zurück; `busch` (die Kräuter und Sträucher der Nah-Streu,
    // `_nahStreuKachel`) ist sein Austrieb, `wald` (der Jungwuchs des Walds, `_baumAlter`) seine Reife — die Narbe lebt, bis
    // das Gesetz endet (`_brandEnde`). Der gefällte Baum (Tat `faellen`) geht dieselbe Folge ab ihrem Wald: `stubben` — der Stumpf treibt ab stubben[0]
    // den Sämling, der bis zur Heilung zum Baum wächst. Die Rampen sind in Stufen gezählt (Achtel, der Jungwuchs in den Stufen
    // seiner Gestalt `SUKZESSION.jugend`; `stufe` ihr Schlüssel): nur dort ändert sich ein Leser, und nur dort weckt der
    // Nachwuchs (`_sukzessionNaechste`).
    // DIE ANSAAT DES KLEES (stoffe#2, die Tat `klee`) geht ihre Folge in den Spieljahren seit der Saat: `klee` die Stufe ihrer
    // Bindung (phyto-core `kleeStufe`, Achtel) — an jeder Stufe baut die Wiese der Zelle neu (`_sukzessionMalen`).
    _sukzession(a, h = this._weltStunde()) {
        if (a.tat === "klee") {
            const k = globalThis.__phytoCore.kleeStufe((h - a.h) / AnazhRealm._spieljahrStunden());
            return { s: k, klee: k, asche: 0, busch: 1, wald: 1, stubben: 1, stufe: "klee|" + k };
        }
        const S = AnazhRealm.SUKZESSION;
        const d = this._tatIndex().dauer.get(a);
        const s = d ? Math.max(0, (h - a.h) / d) : 1;
        const q = ([lo, hi], n = S.stufen) => Math.ceil(Math.min(1, Math.max(0, (s - lo) / (hi - lo))) * n) / n;
        const [J, brand] = [S.jugend.length, a.tat === "brand"];
        // Asche (die Albedo des Bodens, `_ascheMalen`) und Deckung (`busch`) folgen DEM GESETZ DER ZEIT SEIT DEM FEUER (phyto-wald
        // SUKZESSION.zeit; Turner et al. 1997, Romme 1982: Kohle e^(−t/0,9), Horstgras 1 − e^(−(t/0,8)²)) in Achteln — t in Kalender-
        // jahren seit dem Feuer (`_brandJahre`, `_tatDauer`)
        // und der Wald (`wald`, das Alter seines Jungwuchses) ist die Reife des Gesetzes (Chapman-Richards der Lodgepole) auf der
        // nächsten Stufe seiner Gestalt (`_jugendStufe`): der Brand ist GESCHICHTE bis ans Ende des Gesetzes (`_brandEnde`), keine Rampe
        const Z = brand ? globalThis.__phytoCore.SUKZESSION.zeit(this._brandJahre(s)) : null;
        const r = (v) => Math.round(v * S.stufen) / S.stufen;
        const z = {
            s,
            asche: brand ? r(Z.kohleRest) : 0,
            busch: brand ? r(Z.aufwuchs) : 1,
            wald: brand ? AnazhRealm._jugendStufe(Z.reife) : 1,
            stubben: a.tat === "faellen" ? q(S.stubben, J) : 1,
            // der Baum im Brand (phyto-wald SUKZESSION.brandBaum, `_baumGestalt`): Snag, rote Krone, Sämling — in Achteln
            baum: brand ? this._brandBaumStand(Z) : null,
        };
        // DER NERV DER HEILUNG: heilt die Narbe (s ≥ 1, `_nachwuchs` streicht die Tat), muss das Gesetz schon dort stehen, wo der
        // geheilte Ort steht (Kohle 0, Deckung 1, Wald 1, kein Snag) — sonst springt der Ort im Bild der Heilung (Schwelle ½ Stufe)
        if (brand && s >= 1 && (z.asche > 0 || z.busch < 1 || z.wald < 1))
            this._bruchMelden(
                `SUKZESSION heilt mit Sprung: Asche ${z.asche} Deckung ${z.busch} Wald ${z.wald} bei t ${this._brandJahre(s).toFixed(2)} J. (Soll 0 | 1 | 1) · Täter phyto-wald SUKZESSION.zeitEnde (stamm/vegetation-wiese.js _brandEnde)`
            );
        const bb = brand ? globalThis.__phytoCore.SUKZESSION.brandBaumHaelt(z.baum, s) : null;
        if (bb)
            this._bruchMelden(`${bb} · Täter phyto-wald SUKZESSION.brandBaum (stamm/vegetation-wiese.js _baumGestalt)`);
        z.stufe = [z.asche, z.busch, z.wald, z.stubben].join("|") + (z.baum ? "|" + z.baum.stufe : "");
        return z;
    }
    // Der Stand des Baums im Brand zur Zeit Z (phyto-wald `zeit`) in Achteln: Snags stehend, rote Kronen, die verkohlte Borke,
    // und die Ansiedlung als Anteil der Würfe des Walds (ein Wurf je `FOREST.cell² / dartsPerCell` m²), der einen Sämling trägt.
    _brandBaumStand(Z) {
        const [n, F] = [AnazhRealm.SUKZESSION.stufen, AnazhRealm.FOREST];
        const r = (v) => Math.round(v * n) / n;
        const fl = (F.cell * F.cell) / F.dartsPerCell;
        const an = r(Math.min(1, ((Z.ansiedlung / 1e4) * fl) / 40));
        const b = {
            stehend: r(Z.stehend),
            rotNadel: r(Z.rotNadel),
            rindeKohle: Z.rindeKohle,
            saemlingH: Z.saemlingH,
            ansiedlung: (an * 4e5) / fl,
            flaeche: fl,
            // die Pionier-Schicht (phyto-wald SUKZESSION.pionier): ihre Höhe in Stufen, ihre Dichte aus dem Gesetz der Zeit
            pionierH: r(Z.pionierH),
            saemlingDichte: Z.saemlingDichte,
            // der Aufwuchs der Krautschicht (das Weidenröschen zwischen den Sämlingen, SUKZESSION.pionier), in Stufen
            aufwuchs: r(Z.aufwuchs),
        };
        b.stufe = [b.stehend, b.rotNadel, b.rindeKohle, an, b.pionierH, b.aufwuchs].join("|");
        return Object.freeze(b);
    }

    // Die nächste Welt-Stunde, zu der sich die Sukzession einer Tat ändert (die nächste Stufen-Grenze einer ihrer Rampen),
    // sonst das Ende ihrer Narbe.
    _sukzessionNaechste(a) {
        if (a.tat === "klee") {
            // die nächste Achtel-Grenze der Bindung 1 − e^(−t/τ): t = −τ · ln(1 − k); die volle Bindung ändert sich nie mehr
            const k = this._sukzession(a).klee;
            const B = globalThis.__phytoCore.BODEN_STOFF_GESETZ;
            if (k >= 1) return Infinity;
            return a.h - B.klee.aufbauJahre * Math.log(1 - k) * AnazhRealm._spieljahrStunden() + 1e-6;
        }
        const S = AnazhRealm.SUKZESSION;
        const d = this._tatIndex().dauer.get(a);
        if (!d || !Number.isFinite(d)) return Infinity;
        const s = (this._weltStunde() - a.h) / d;
        const J = S.jugend.length;
        let n = 1;
        if (a.tat !== "brand")
            for (let k = 0, [lo, hi] = S.stubben; k <= J; k++) {
                const g = lo + ((hi - lo) * k) / J;
                if (g > s + 1e-9 && g < n) n = g;
            }
        // die Stufen von Asche, Deckung und Wald: die Jahre, an denen das Gesetz der Zeit sie kreuzt (phyto-wald `zeitGrenzen`)
        else
            for (const [kanal, m] of [
                ["kohleRest", S.stufen],
                ["aufwuchs", S.stufen],
                ["reife", AnazhRealm._jugendStufen()],
                ["stehend", S.stufen],
                ["rotNadel", S.stufen],
                ["rindeKohle", S.stufen],
                ["pionierH", S.stufen],
            ])
                for (const t of globalThis.__phytoCore.SUKZESSION.zeitGrenzen(kanal, m)) {
                    const g = t / this._brandEnde();
                    if (g > s + 1e-9 && g < n) n = g;
                }
        return a.h + n * d + 1e-6;
    }

    // Die Jahre seit dem Feuer beim Rest `s` der Narbe: die Narbe dauert bis ans Ende des Gesetzes (`_brandEnde` Jahre, im
    // Wuchs w das 1/w-fache — das Gesetz läuft im Takt des Orts), ein Spieljahr `_spieljahrStunden`.
    _brandJahre(s) {
        return s * this._brandEnde();
    }
    // DER REST EINER TAT zur Welt-Stunde h ∈ [0, 1] über ihre Dauer d: linear von 1 auf 0 — der Brand folgt dem Gesetz der Zeit
    // seit dem Feuer (phyto-wald SUKZESSION.zeit, Turner 1997): sein Leben kehrt mit dem Gras zurück (`aufwuchs`), sein
    // Nährstoff geht mit der Kohle (`kohleRest`, e^(−t/0,9)). Leser: `_narbeAt` (stamm/feld-leben.js), `_bodenStoffeAt`.
    // Eine Tat aus der Zukunft (die Uhr lief zurück vor ihre Stunde, A190) hat noch keinen Rest: keine Asche, keine Narbe.
    _tatRest(a, h, d, kanal = "aufwuchs") {
        if (a.h > h + 1e-4) return 0;
        const s = d ? Math.max(0, (h - a.h) / d) : 1;
        if (a.tat !== "brand") return Math.min(1, Math.max(0, 1 - s));
        const Z = globalThis.__phytoCore.SUKZESSION.zeit(this._brandJahre(s));
        return kanal === "aufwuchs" ? 1 - Z.aufwuchs : Z[kanal];
    }
    // DAS ENDE DES BRANDS in Jahren (phyto-wald `zeitEnde`): Kohle und Deckung in Achteln, der Wald in den Stufen seiner Gestalt —
    // ab dann steht jeder Kanal, wo der Ort ohne Feuer stünde, und die Tat fällt ohne Sprung (≈ 159 J., Romme 1982: 100–300 J.).
    _brandEnde() {
        return globalThis.__phytoCore.SUKZESSION.zeitEnde(AnazhRealm.SUKZESSION.stufen, AnazhRealm._jugendStufen());
    }

    // Die Leser einer Tat folgen ihrer Sukzession, wo sich ihre Stufe änderte (`_sukzStand`: die zuletzt gemalte Stufe je Tat,
    // kein Feld im worldMeta): die Asche malt ihre Narbe (`_ascheMalen`), Wiese und Streu darüber bauen neu, und der Wald setzt
    // seinen Jungwuchs in der Fläche der Narbe (`_tatWaldMalen`); der Stubben treibt den Sämling an seinem Ort.
    _sukzessionMalen(a) {
        const st = this._sukzStand || (this._sukzStand = new WeakMap());
        const stufe = this._sukzession(a).stufe;
        if (st.get(a) === stufe) return false;
        st.set(a, stufe);
        this._tatWaldMalen(a);
        const cs = AnazhRealm.LIFE_FIELD.cell;
        // der Klee: die Wiese seiner Zelle wächst im Nährstoff seiner Stufe (`_nahWieseKachelBueschel` liest ihn)
        if (a.tat === "klee") {
            const [kx, kz] = [Math.floor(a.x / cs) * cs, Math.floor(a.z / cs) * cs];
            this._nahRingNeuIn(kx, kz, kx + cs, kz + cs);
            return true;
        }
        if (a.tat !== "brand") return true;
        const [cx, cz] = [Math.floor(a.x / cs), Math.floor(a.z / cs)];
        if (!this._ascheMalen(cx, cz))
            this._nahRingNeuIn((cx - 0.5) * cs, (cz - 0.5) * cs, (cx + 1.5) * cs, (cz + 1.5) * cs);
        // die Pioniere der Narbe stehen in der Nah-Streu (Boden-Zeile `brand`): ihre Kacheln lesen die neue Stufe
        this._nahStreuNeuIn((cx - 0.5) * cs, (cz - 0.5) * cs, (cx + 1.5) * cs, (cz + 1.5) * cs);
        // der Busch des Strauch-Teppichs in der Narbe fällt nach derselben Rechnung wie kalt (`_strauchNarbe`)
        this._strauchNarbe((cx - 0.5) * cs, (cz - 0.5) * cs, (cx + 1.5) * cs, (cz + 1.5) * cs);
        return true;
    }

    // Der Wald am Ort einer Tat steht im Alter seines Orts (`_waldNachwuchs`): die Fläche der Narbe eines Brands (ihre Zelle und
    // die halben Zellen um sie, `_brandNarbe`), der Platz des Stubbens.
    _tatWaldMalen(a) {
        const cs = AnazhRealm.LIFE_FIELD.cell;
        if (a.tat === "faellen") return this._waldNachwuchs(a.x - 1, a.z - 1, a.x + 1, a.z + 1);
        const [cx, cz] = [Math.floor(a.x / cs), Math.floor(a.z / cs)];
        return a.tat === "brand"
            ? this._waldNachwuchs((cx - 0.5) * cs, (cz - 0.5) * cs, (cx + 1.5) * cs, (cz + 1.5) * cs)
            : 0;
    }

    // Der Busch einer Nah-Streu-Pflanze (`_nahStreuKachel`): steht sie in der Narbe eines Brands, wächst sie erst, wenn die
    // Sukzession sie trägt — ihr fester Wurf `ordnung` gegen den Anteil, der am Ort steht (1 − Narbe × (1 − busch): über die
    // Grenze der Narbe dünnt der Brand sie aus wie die Halme). Was nicht brennt (Stein und Holz: ihre Ernte ist kein Kraut),
    // steht durch — der Leser fragt nur die Kräuter.
    _streuNachBrand(x, z, ordnung) {
        const n = this._tatIndex().brand.length ? this._brandNarbe(x, z) : null;
        return !n || ordnung < 1 - n.m * (1 - n.busch);
    }

    // DAS ALTER DES BAUMS AN SEINEM ORT (stoffe.K5#2) ∈ [0, 1]: 1 der gewachsene Wurf des Walds, 0 kein Baum (der Stumpf vor dem
    // Austrieb, die Narbe des Brands vor dem Wald), dazwischen der Jungwuchs — die Stufe seiner Gestalt `SUKZESSION.jugend`
    // (phyto-core `treeParams(…, alter)`): der Stubben eines gefällten Baums binnen ½ m treibt ihn (`stubben`), in der Narbe
    // eines Brands (Narbe ≥ ½, `_brandNarbe`) wächst er mit dem Wald ihrer Sukzession (`wald`); das jüngere gilt. Dasselbe
    // Gesetz wie Gras und Busch. `zelle` wie `_brandNarbe` (der Speicher eines Gangs).
    _baumAlter(x, z, zelle, narbe) {
        const I = this._tatIndex();
        if (!I.n) return 1;
        const J = AnazhRealm.SUKZESSION.jugend;
        const alter = (q) => (q > 0 ? J[Math.min(J.length, Math.max(1, Math.round(q * J.length))) - 1] : 0);
        let al = 1;
        for (const a of I.je.get(this._lifeCellKey(x, z)) || [])
            if (a.tat === "faellen" && Math.hypot(a.x - x, a.z - z) <= 0.5)
                al = Math.min(al, alter(this._sukzession(a).stubben));
        const n = narbe !== undefined ? narbe : I.brand.length ? this._brandNarbe(x, z, zelle) : null;
        return n && n.m >= 0.5 ? Math.min(al, AnazhRealm._jugendStufe(n.wald)) : al;
    }

    // DIE GESTALT DES WALD-BAUMS AN SEINEM ORT (A139, phyto-wald SUKZESSION.brandBaum; Turner et al. 1997): der Wurf `d` selbst
    // (`ortAlter` 1), ohne Tat am Ort; in der Narbe eines Brands (≥ ½) wirft der Baum seine drei festen Würfe gegen den Stand des
    // Gesetzes zur Zeit seit dem Feuer — er steht mit roter Krone, bis die Nadeln fallen, als Snag (verkohlt schwarz, dann
    // silbern) oder er liegt (nicht gezeichnet) und trägt den Sämling seiner Art im Alter des Walds (`_baumAlter`); null = kein
    // Baum. Der stehende Baum im Brand bleibt Art und Gestalt (die Schlüssel seiner Karte), sein Zustand ist der Ton je Instanz
    // (`brandTon`, `BRAND.ton`) — bis A139#2 trug der Snag eine eigene Art und Borke, und der Atlas lief über (Schicht 261 von 256).
    // Je Wurf und Stand EIN eingefrorenes Objekt (der Nachwuchs misst den stehenden Baum gegen dieselbe Gestalt). Leser:
    // `_waldNachwuchs`, `_forestPlantChunk`, `_kronenFeldKandidaten`.
    // DER WURF DES BAUMS IM BRAND (A139): die Zahl k ∈ [0, 1) aus der Saat seines Darts — dieselbe für seine Gestalt
    // (`_baumGestalt`) und seinen liegenden Stamm (die Nah-Streu, `SUKZESSION.liegt`)
    _brandWurf(seed, k) {
        return (Math.imul((seed >>> 0) ^ Math.imul(k, 0x9e3779b9), 2654435761) >>> 0) / 4294967296;
    }

    // DER LIEGENDE STAMM DES DARTS (A139, phyto-wald SUKZESSION.liegt; Rhoades et al. 2017: stehend(10 J.) = 0,62): der Baum, den
    // das Gesetz der Zeit mit seinem Wurf gefällt hat, liegt als EIGENER Eintrag des Walds (die kahle Stange `baum_totholz`,
    // gekippt) — er ist baumgroß und braucht die Reichweite des Baums; bis A139#9 lag er als Nah-Streu im 24-m-Ring und war aus
    // 50 m nie zu sehen. Sein Fuß liegt 0,6 m neben dem Dart in seiner Fallrichtung (der Sämling desselben Darts steht frei);
    // `_liegtOrt` ist allein aus der Saat (der Nachwuchs findet ihn auch, wenn er nicht mehr liegt). null = er liegt nicht.
    // Leser: `_forestPlantChunk`, `_waldNachwuchs`; der Zähler der Narbe (`_nahStreuKachel`) zählt denselben Wurf.
    _liegtOrt(d) {
        return globalThis.__phytoCore.SUKZESSION.liegtOrt(d.x, d.z, this._brandWurf(d.seed, 4));
    }

    _baumLiegt(d, zelle) {
        const I = this._tatIndex();
        if (!I.n || !I.brand.length) return null;
        const n = this._brandNarbe(d.x, d.z, zelle);
        if (!n || !(n.m >= 0.5) || !n.baum) return null;
        const SK = globalThis.__phytoCore.SUKZESSION;
        const u = (k) => this._brandWurf(d.seed, k);
        const b = SK.brandBaum(n.baum, u(1), u(2), u(3), n.baum.flaeche);
        const L = b.form === "liegt" ? SK.liegt(n.baum, u(2), u(4)) : null;
        if (!L) return null;
        const o = this._liegtOrt(d);
        const T = AnazhRealm.BRAND.ton;
        // DER STAMM LIEGT AUF DEM HANG (die Neigung des Gesetzes ist „2° über dem Hang“): die Stange ist so lang wie der Bestand
        // (BRAND.stange: Höhe × Bruch × totholz-Skala 3,4 · 0,82, Koch 1996: 9–19 m) — er ruht auf dem höchsten Grund unter seiner
        // Länge (R_y · R_x um den Fuß, `_archRittNeigung`), statt waagrecht über den fallenden Hang zu ragen (16 m bei 20 % = 3 m Luft)
        const S = AnazhRealm.BRAND.stange,
            len = S.height * S.totBruch * 2.79 * d.s,
            sx = Math.sin(o.richtung),
            sz = Math.cos(o.richtung),
            h0 = this.getTerrainHeightAt(o.x, o.z);
        let hang = -Math.PI / 2;
        for (let k = 1; k <= 4; k++) {
            const r = (len * k) / 4;
            hang = Math.max(hang, Math.atan2(this.getTerrainHeightAt(o.x + sx * r, o.z + sz * r) - h0, r));
        }
        // Ort, Richtung, Neigung und Farbe der Jahre seit dem Feuer sind das Gesetz (SUKZESSION.liegt, liegtOrt) — hier gelesen
        return Object.assign({}, d, {
            x: o.x,
            z: o.z,
            rotY: o.richtung,
            sp: "baum_totholz",
            T: 0,
            ortAlter: 1,
            brandTon: T[L.farbe],
            tonBorke: true, // der Ton liegt auf der Borke (`_archSlotColor`)
            praegung: AnazhRealm.BRAND.stange, // der kahle, gerade Schaft (`BRAND.stange`)
            liegt: L.neigung - (Number.isFinite(hang) ? hang : 0),
        });
    }

    _baumGestalt(d, zelle) {
        const I = this._tatIndex();
        if (!I.n) return d;
        const n = I.brand.length ? this._brandNarbe(d.x, d.z, zelle) : null;
        const al = this._baumAlter(d.x, d.z, zelle, n);
        const B = n && n.m >= 0.5 ? n.baum : null;
        let form = al >= 1 ? "ganz" : al > 0 ? "jung" : "kein";
        if (B) {
            const u = (k) => this._brandWurf(d.seed, k);
            const b = globalThis.__phytoCore.SUKZESSION.brandBaum(B, u(1), u(2), u(3), B.flaeche);
            form = b.form === "snag" ? (b.schwarz ? "schwarz" : "silber") : b.form;
            if (form === "liegt") form = b.jung && al > 0 ? "jung" : "kein";
        }
        if (form === "kein") return null;
        if (form === "ganz" && al >= 1) return d;
        // das Gedächtnis trägt seine Eingabe: die Stange des Brands (`BRAND.stange`) — wechselt ihr Gesetz, ist es neu
        if (this._baumGestaltQuelle !== AnazhRealm.BRAND.stange) {
            this._baumGestaltQuelle = AnazhRealm.BRAND.stange;
            this._baumGestaltMemo = null;
            const sh = AnazhRealm.brandStangeHaelt(AnazhRealm.BRAND.stange);
            if (sh)
                this._bruchMelden(
                    `${sh} · Täter stamm/feld-brand.js BRAND.stange (stamm/vegetation-wiese.js _baumGestalt)`
                );
        }
        const W = this._baumGestaltMemo || (this._baumGestaltMemo = new WeakMap());
        let M = W.get(d);
        if (!M) W.set(d, (M = new Map()));
        const k = form + "|" + al;
        let g = M.get(k);
        if (!g) {
            // der Zustand des Baums im Brand ist ein Ton je Instanz (`BRAND.ton`), nie ein Schlüssel: die rote Krone bleibt
            // Art und Gestalt, der Snag ist die EINE kahle Stange (`baum_totholz`, ihre Gestalten einmal im Atlas für jeden Brand)
            const T = AnazhRealm.BRAND.ton;
            const ton = T[form];
            const snag = form === "schwarz" || form === "silber";
            // DER NERV DER FARBE (phyto-wald SUKZESSION.brandTonHaelt): die Stange auf ihrer Borke grau, nie rot (Chroma ≤ 0,06)
            const bt = snag ? globalThis.__phytoCore.SUKZESSION.brandTonHaelt(form, T.borke, ton) : null;
            if (bt)
                this._bruchMelden(
                    `${bt} · Täter stamm/feld-brand.js BRAND.ton (stamm/vegetation-wiese.js _baumGestalt)`
                );
            g = Object.freeze(
                Object.assign(
                    {},
                    d,
                    ton
                        ? Object.assign(
                              { ortAlter: 1, brandTon: ton },
                              snag
                                  ? {
                                        sp: "baum_totholz",
                                        T: 0,
                                        tonBorke: true, // der Ton liegt auf der Borke (`_archSlotColor`)
                                        praegung: AnazhRealm.BRAND.stange, // der kahle, gerade Schaft
                                    }
                                  : null
                          )
                        : { ortAlter: form === "ganz" ? 1 : al }
                )
            );
            M.set(k, g);
        }
        return g;
    }

    // Die Dauer einer Tat in Spielstunden: die Stunden ihrer Klasse (`TAT_NARBE`) durch den Wuchs ihres Orts. Den Wuchs misst
    // die Tat EINMAL, im Augenblick ihres Schreibens (die Lichtung des gefällten Baums, `w`), und trägt ihn im worldMeta — über
    // Save und Reload heilt sie gleich, auch wenn die Kronen ringsum noch nicht wieder stehen. Eine Tat aus einem Stand vor
    // stoffe.K5 misst ihn beim ersten Lesen.
    _tatDauer(a) {
        const N = AnazhRealm.TAT_NARBE;
        // das Werk heilt nicht (es steht bis zu seinem Abriss): es misst keinen Wuchs — seine Zeile trägt nur Ort, Fläche, Stempel
        if (a.tat === "bauen" || a.tat === "abriss") return Infinity;
        if (!Number.isFinite(a.w)) a.w = Math.round(this._wuchsAt(a.x, a.z) * 1e3) / 1e3;
        // der Brand ist Geschichte bis ans Ende seines Gesetzes (`_brandEnde` Spieljahre), nie eine Rampe fester Stunden — in
        // KALENDERJAHREN seit dem Feuer, nie im Wuchs des Orts: der Fall der Snags und die Ansiedlung der Sämlinge sind in Jahren
        // gemessen (Rhoades et al. 2017, stehend(10 J.) = 0,62; Turner et al. 1997) — bis A139#7 lief die Uhr durch w (0,75 an der
        // Heimat), J10 der Welt stand bei 7,5 J. des Gesetzes: ein Viertel lag, der Jungwuchs 0,38 m im Gras
        if (a.tat === "brand") return this._brandEnde() * AnazhRealm._spieljahrStunden();
        return N[a.tat].stunden / Math.max(N.lebMin, a.w);
    }

    // DER NACHWUCHS (feld.K4): geheilte Taten fallen aus dem Gedächtnis der Welt (`worldMeta.taten`), ihre Kachel baut neu
    // (`_nahStreuTat`: die Pflanze steht wieder, der Stumpf vergeht) — jede nach ihrer Dauer im Wuchs ihres Orts (`_tatDauer`).
    // `stunde` ist die Welt-Stunde (der Takt reicht
    // `_weltStunde`). DIE RUHE IST DER FIXPUNKT (feld.K3): er schläft bis zur ersten fälligen Heilung (`_nachwuchsFaellig`, die
    // Tat setzt sie); eine geladene Welt (eine neue Liste) weckt ihn einmal. Eine Tat ohne Klasse heilt sofort.
    _tickScatterRegrow(stunde) {
        const wm = this.state.worldMeta;
        const L = wm && wm.taten;
        if (L !== this._tatListe) {
            this._tatListe = L;
            this._nachwuchsFaellig = -Infinity;
            this._sukzStand = null; // eine andere Welt: jede Asche malt ihre Stufe neu
            this._sukzessionNeu = null;
            const wk = this.state.wegeKarte;
            if (wk) for (const stufe of wk.stufen) if (stufe.zentriert) this._ascheStufeMalen(stufe);
        }
        // DIE FRISCHE TAT (die Asche, der Stubben): ihre erste Stufe malt der Nachwuchs, nie der Takt, der sie schrieb (der Brand
        // kostet seine Zellen, die Sukzession ihre Fläche: Narbe, Wiese, Streu und Wald) — bis `malMs` je Bild, mindestens eine;
        // bis w3v-brand-bild malte sie der Schritt des Brands (gate:stand-takt BRAND-ZELLEN 127 Einheiten je Zelle, je Asche 6 ms)
        const Q = this._sukzessionNeu;
        if (Q && Q.length) {
            const [J, t0] = [this._tatIndex(), performance.now()];
            const frist = t0 + AnazhRealm.SUKZESSION.malMs;
            let k = 0;
            for (; k < Q.length && (!k || performance.now() < frist); k++)
                if (J.dauer.has(Q[k]) && this._sukzessionMalen(Q[k])) this._weltRegt();
            Q.splice(0, k);
            // der Zeuge wirft nie: kommt das Buch im heißen Tausch vor seinem Kern (die Folge zieht Datei um Datei), schweigt er
            // bis zum Kern — das Malen selbst liest nichts von ihm (Befund Koordinator 15.12. 02:58: drei Würfe in Folge)
            const MH = globalThis.__phytoCore.SUKZESSION.malHaelt;
            const mh = typeof MH === "function" ? MH(performance.now() - t0, k) : null;
            if (mh) this._bruchMelden(`${mh} · Täter stamm/vegetation-wiese.js _tickScatterRegrow`);
        }
        if (!(stunde >= this._nachwuchsFaellig)) return;
        const I = this._tatIndex();
        let naechste = Infinity;
        const [geheilt, neu] = [[], this._sukzessionNeu || (this._sukzessionNeu = [])];
        const n0 = neu.length;
        for (const a of L || []) {
            const ende = a && I.dauer.has(a) ? a.h + I.dauer.get(a) : -Infinity;
            if (stunde >= ende) {
                geheilt.push(a);
                continue;
            }
            naechste = Math.min(naechste, ende);
            // die Asche und der Stubben gehen ihre Sukzession (stoffe.K5#2): ihre Leser folgen der Stufe, der Nachwuchs wacht
            // zur nächsten — gemalt in der Frist der frischen Tat (oben, `malMs` je Bild), nie alle am Stück: nach einem Sprung
            // der Uhr um 10 J. malte dieser Gang jede Narbe in EINEM Bild (OMEN 15.12.: längstes Bild 3 623 ms, 104 von 113 über
            // 100 ms, die Tür 57 s gehalten)
            if (a.tat === "brand" || a.tat === "faellen" || a.tat === "klee") {
                const alt = this._sukzStand && this._sukzStand.get(a);
                if (alt !== this._sukzession(a).stufe && !neu.includes(a)) neu.push(a);
                naechste = Math.min(naechste, this._sukzessionNaechste(a));
            }
        }
        // nah am Auge zuerst (die Narbe im Blick steht im ersten Bild nach dem Sprung, die ferne folgt Bild um Bild)
        const cam = this._lodAuge() || this.state.camera.position;
        if (neu.length > n0) neu.sort((p, q) => Math.hypot(p.x - cam.x, p.z - cam.z) - Math.hypot(q.x - cam.x, q.z - cam.z)); // prettier-ignore
        this._nachwuchsFaellig = naechste;
        if (!geheilt.length) return;
        this._weltRegt(); // die Flora wächst nach (der Weckruf vor jedem Schreiben)
        for (const a of geheilt) L.splice(L.indexOf(a), 1);
        this._tatGen = (this._tatGen | 0) + 1;
        const cs = AnazhRealm.LIFE_FIELD.cell;
        for (const a of geheilt) {
            if (a && a.tat === "brand") this._ascheMalen(Math.floor(a.x / cs), Math.floor(a.z / cs));
            else if (a) this._nahStreuTat(a);
            // der Wald steht wieder gewachsen, wo der Jungwuchs der Tat stand
            if (a) this._tatWaldMalen(a);
        }
    }

    // Die Kachel einer Tat baut neu: der Stumpf eines Fällens tritt ein oder vergeht (die Kachel fällt, ihr Neubau liest die
    // Taten, `_tatStuempfe`), die geheilte Ernte kehrt zurück (ihr Zustand fällt), die gemähte Wiese (halten.K3) fällt und
    // baut sich mit den nachgewachsenen Büscheln neu.
    _nahStreuTat(a) {
        const ns = this.state.nahStreu;
        const K = AnazhRealm.NAH_STREU.kachel;
        const key = typeof a.kachel === "string" ? a.kachel : `${Math.floor(a.x / K)},${Math.floor(a.z / K)}`;
        if (key.startsWith("wiese:")) return void this._nahWieseKachelFaellt(key.slice(6));
        const k = ns ? ns.kacheln.get(key) : null;
        if (!k) return;
        if (a.tat !== "faellen") return void (k.zustand = null);
        this._nahStreuKachelFaellt(k);
    }

    // DAS TOTHOLZ IN DER ZEIT DER WELT (leben.oeko.zerfall#3): die Stufe des Zerfalls ist eine FUNKTION aus Todeszeit und Welt-Uhr
    // (`_weltStunde`, das Spieljahr `_spieljahrStunden`), kein Zustand. Der Stumpf einer Tat trägt seine Todeszeit (die Stunde der
    // Tat `h`, sie reist im worldMeta) und die Art seines Baums; das Totholz des Bodens ist ein Bestand mit stetem Eintrag: jedes
    // Stück trägt seine Phase aus seinem Samen, es liegt die Liegezeit T bis zur Klasse 5 (foundry-core `zerfallJahreVoll` an seiner
    // Holzart) und wird dann von einem frischen abgelöst — die Todeszeit ist Uhr − Jahre. Die Jahre rastern auf T ÷ `stufen`
    // (EIN Körper je Gestalt und Stufe, `_nahStreuKachel`); `bis` ist die Welt-Stunde des nächsten Sprungs. Der Kern macht aus
    // Jahren und Holzart die Klasse (`zerfallStufe`). null: keine Art des Totholzes.
    _totholzZeit(it, art) {
        if (art.kind !== "deadwood") return null;
        const F = globalThis.__terrainCore;
        if (!F || typeof F.zerfallJahreVoll !== "function" || typeof F.zerfallHolz !== "function")
            return AnazhRealm._kernPflichtBruch("foundry:zerfallJahreVoll");
        const [Y, stunde, R] = [AnazhRealm._spieljahrStunden(), this._weltStunde(), AnazhRealm.TOTHOLZ_ZEIT.stufen];
        const holz = F.zerfallHolz(it.holz || "buche");
        const T = F.zerfallJahreVoll(null, holz);
        const schritt = T / R;
        let jahre;
        if (Number.isFinite(it.tod)) jahre = Math.min(T, Math.max(0, (stunde - it.tod) / Y));
        else {
            const t = stunde / Y + ((Math.imul(it.same >>> 0, 0x9e3779b1) >>> 0) / 4294967296) * T;
            jahre = t - Math.floor(t / T) * T;
        }
        const k = Math.min(R, Math.floor(jahre / schritt + 1e-9));
        return {
            k,
            jahre: Math.round(k * schritt * 100) / 100,
            holz,
            bis: k >= R ? Infinity : stunde + ((k + 1) * schritt - jahre) * Y,
        };
    }
    // Der Takt des Zerfalls (Kosten an der Änderung): EIN Vergleich der Welt-Stunde mit dem frühesten Sprung im Ring; ist er da,
    // würfeln genau die Kacheln neu, deren Stufe springt (`_nahStreuKachelFaellt`), und die Streu wacht.
    _totholzFaellig(ns) {
        if (!(ns.zerfallFaellig < Infinity) || !(this._weltStunde() >= ns.zerfallFaellig)) return;
        const h = this._weltStunde();
        let min = Infinity;
        for (const k of ns.kacheln.values()) {
            if (k.zerfallBis <= h) {
                k.zerfallBis = Infinity;
                this._nahStreuKachelFaellt(k);
            } else if (k.zerfallBis < min) min = k.zerfallBis;
        }
        ns.zerfallFaellig = min;
        this._standWecken("nahStreu");
    }

    // DIE STÜMPFE DER TAT (feld.K4): wo ein Baum fiel, steht sein Stumpf — die Studio-Art `stumpf` des Boden-Gesetzes am Ort
    // der Tat, in der Größe des Baums (in den Grenzen ihrer Skala), bis die Narbe heilt; Kennung `tat|x|z`, pflückbar wie jede
    // Pflanze der Nah-Streu. Die Kachel liegt in EINER 16-m-Zelle des Felds (4 m teilt 16).
    _tatStuempfe(tx, tz, arten) {
        const K = AnazhRealm.NAH_STREU.kachel;
        const I = this._tatIndex();
        const sa = I.n ? arten.findIndex((A) => A.id === "stumpf") : -1;
        const je = sa < 0 ? null : I.je.get(this._lifeCellKey((tx + 0.5) * K, (tz + 0.5) * K));
        const out = [];
        for (const a of je || []) {
            if (a.tat !== "faellen" || Math.floor(a.x / K) !== tx || Math.floor(a.z / K) !== tz) continue;
            const y = this._bodenSichtAt(a.x, a.z);
            if (y === null) continue;
            const same = Math.round(a.x * 977 + a.z * 131) >>> 0;
            const sk = arten[sa].zeile.skala;
            const s = Math.min(sk[1], Math.max(sk[0], a.s || 1));
            const it = {
                art: sa,
                id: `tat|${a.x}|${a.z}`,
                x: a.x,
                y,
                z: a.z,
                rot: (same % 628) / 100,
                s,
                same,
                ordnung: 0,
                tod: a.h, // die Todeszeit des Stumpfs: die Welt-Stunde der Tat (sie reist im worldMeta)
                holz: a.art || null, // die Art des gefällten Baums (ein Stand vor zerfall#3 trägt keine: die Buche des Gesetzes)
            };
            this._naturSetzen(null, it, null, () => out.push(it));
        }
        return out;
    }

    // Affinity = wie stark resonieren die Compound-Tags eines Bauplans mit
    // dem Welt-Feld an Position (x, z)? Dot-Product über die 4 Achsen des
    // Welt-Feldes. Resultat 0..1 (sum / 4 da MAX-aggregierte Tags ebenfalls
    // 0..1 nach computeCompoundTags + Felder 0..1). Bauplan-Tags > 1 bei
    // räumlicher Verstärkung würden das überschreiten — wir clampen final.
    spawnAffinityForBlueprint(name, x, z, feuchte) {
        const bp = this.state.blueprints && this.state.blueprints[name];
        if (!bp) return 0;
        const world = this.worldFieldAt(x, z);
        const tags = this.computeCompoundTags(bp);
        // Fünfte Stimme: feuchte resoniert mit lebendig (Bäume folgen Flüssen; brennbar resoniert nicht).
        // Der Populator reicht feuchte je Sample (kein Hot-Path-Bucket-Walk); fehlt sie, misst der seltene
        // Direkt-Aufrufer (Diag/UI) selbst. Legacy-Welten: _feuchteAt → 0.
        return this._affinitaet(tags, world, Number.isFinite(feuchte) ? feuchte : this._feuchteAt(x, z));
    }

    // DIE AFFINITÄT (die EINE Formel): Bauplan-Tags × Welt-Feld an einer Stelle × Feuchte. Der Populator rechnet das
    // Feld je Sample EINMAL und die Tags je Chunk EINMAL (`_vegetationSampleSpawn`) — bis Welle K rechnete jeder der
    // zwölf Kandidaten je Sample beides neu (sechs Rausch-Abfragen, alle Teile des Bauplans).
    _affinitaet(tags, world, fw) {
        if (!tags) return 0;
        let score = 0;
        // Vier Achsen × Tag-Wert. Wenn eine Welt-Achse hoch und der Bauplan
        // dort Material-Tag-Wert hoch hat → Resonanz.
        score += world.lebendig * (tags.lebendig || 0);
        score += world.dichte * (tags.dichte || 0);
        score += world.glut * (tags.brennbar || 0); // glut → brennbar (Material-Achse)
        score += world.magieleitung * (tags.magieleitung || 0);
        score += fw * (tags.lebendig || 0) * AnazhRealm.FEUCHTE.affinitaetGewicht;
        return Math.max(0, Math.min(1, score / 4));
    }

    // Der Boden ist Materie: liest DASSELBE Feld wie der Terrain-Shader (`worldFieldAt`); die dominante
    // der vier Achsen nennt das Material an (x,z). Keine Biom-Tabelle — was der Spieler SIEHT, bekommt
    // er beim Graben.
    // DAS KORN (karte2.planet.relief.boden#2): `aus` (optional) trägt das Korn des Bodens am Ort — dasselbe Feld, das die Farbe
    // der Sohle und Bank zeichnet (gelaende-core `korn` → `sedimentFarbe` in `_bodenFarbeAt`): `kornMm` (Median), `kornKlasse`
    // (Wentworth), `herkunft` (bett · aue · hang · schutt · wind), `laufM` (die Lauf-Länge nach Hack). Ohne `aus` fragt der Stoff
    // das Feld nicht (der Kontakt je Bild zahlt nichts).
    _terrainMaterialAt(x, z, y, aus) {
        if (aus) {
            const G = globalThis.__gelaendeCore;
            const a = {};
            aus.kornMm = G.korn(this._gelaende(), x, z, a);
            aus.kornKlasse = G.KORN_KLASSEN[G.kornKlasse(aus.kornMm)][0];
            aus.herkunft = a.herkunft;
            aus.laufM = a.lauf;
        }
        const f = typeof this.worldFieldAt === "function" ? this.worldFieldAt(x, z) : null;
        if (!f) return "stein";
        // EIN MARSCH DURCH DIE SÄULE (front-brand): der Höhen-Term der Feuchte und die Strata fragen DIESELBE Oberfläche der
        // Säule (`_voxelSurfaceY`) — sie wird einmal gelesen und beiden gereicht, das Ergebnis bleibt bit-gleich. Bis hier
        // marschierte jeder Leser mit `y` (der Stoff unter dem Körper `_kontaktStoffAt`, das Graben, das Rad, das Bett des
        // Brands) zweimal durch dieselbe Säule, je Marsch 17 Dichte-Proben: an der Mess-Wiese kostete die Zündung einer
        // Bett-Maske mit 14 kahlen Punkten 29 Märsche und 3 654 Einheiten der Stand-Linse, mit EINEM Marsch 15 und 3 080
        // (mit 9 kahlen: 19 → 10 Märsche, 3 275 → 2 906). Die Wand: gate:stand-takt --narbe N9-FELD.
        const tief = typeof y === "number" && Number.isFinite(y);
        const gen2 = this._genVersion() >= 2;
        const surfY = (gen2 || tief) && this._voxelSurfaceY ? this._voxelSurfaceY(x, z) : null;
        // Γ1 (genese-plan, Lesart Boden): die FEUCHTE hebt die erde-Achse —
        // Ufer und Niederungen sind grabbar weich (erde schlägt stein), die
        // Farbe, die der Spieler sieht, bleibt das Material, das er bekommt.
        const fw = gen2 ? this._feuchteAt(x, z, surfY) : 0;
        const axes = [
            [(f.lebendig || 0) + fw * AnazhRealm.FEUCHTE.erdeGewicht, "erde"],
            [f.dichte || 0, "stein"],
            [f.glut || 0, "glut"],
            [f.magieleitung || 0, "quarz"],
        ];
        let best = axes[0];
        for (let i = 1; i < axes.length; i++) {
            if (axes[i][0] > best[0]) best = axes[i];
        }
        // DAS BODENPROFIL (relief5, gelaende-core `BODEN_PROFIL`/`bodenAn`): mit y schichtet das Material nach Tiefe — unter dem
        // Cv (`cvM`, der Fels ab 1,5 m) wird es "stein", auch wenn die erde-Achse gewinnt (erde/glut/quarz nur im Solum). Die
        // Tiefe zählt ab der Fläche des Gesetzes, wo ein Edit die Säule öffnet (die Sohle der Grube steht im Fels, den sie
        // freilegt), sonst ab `_voxelSurfaceY`. Bis relief5 lag die Schwelle bei 12 m unter der Fläche mit den Edits
        // (`STRATA_STEIN_DEPTH`): wer eine Grube 3,5 m tief grub, bekam an ihrer Sohle wieder Humus. Ohne y bleibt das Verhalten
        // bit-identisch.
        if (tief) {
            if (Number.isFinite(surfY)) {
                const G = globalThis.__gelaendeCore;
                const meta = this.state.worldMeta;
                const eds =
                    meta && Array.isArray(meta.voxelEdits) && meta.voxelEdits.length
                        ? this._voxelEditsImKasten(x, x, z, z)
                        : null;
                const depth =
                    G.deckeAm(this._gelaende(), x, z, eds) < 1
                        ? G.bodenAn(this._gelaende(), x, z, 0, null).gesetz - y
                        : surfY - y;
                if (depth > G.BODEN_PROFIL.cvM) {
                    // IRON-BANDS: tief (> IRON_BANDS.minDepth) und dichte-haltig (> dichteFloor) kann eine vertikale
                    // Eisen-Ader den Stein ersetzen.
                    if (depth > AnazhRealm.IRON_BANDS.minDepth && (f.dichte || 0) > AnazhRealm.IRON_BANDS.dichteFloor) {
                        const ironAder = this._eisenAderAt(x, z);
                        if (ironAder > AnazhRealm.IRON_BANDS.threshold) {
                            return "eisen";
                        }
                    }
                    return "stein";
                }
            }
        }
        return best[1];
    }

    // Ader-Sampler: Single-Octave-Ridge (1−|noise|)² auf (x,z) → vertikale Säulen in 3D, bewusst nicht
    // rotiert, [0,1]. Eigener Seed-Suffix `-iron-bands` (Γ5: re-rollt keinen anderen Welt-Stream).
    _eisenAderAt(x, z) {
        const n = AnazhRealm._saatJe(this, "wiese.eisen", (s) => new SimplexNoise(s + "-iron-bands")); // das Gedächtnis der Saat
        const SCALE = AnazhRealm.IRON_BANDS.scale;
        const v = n.noise2D(x * SCALE, z * SCALE);
        const nv = 1 - Math.abs(v);
        return nv * nv; // [0, 1] mit Konzentration an Graten
    }

    // Natur-Clumping: EIN seed-deterministisches Klump-Rauschen, zwei Leser auf zwei Skalen — Gras/
    // Büsche λ~28 m (Dickicht ↔ Lichtung), Bäume λ~170 m (Wald ↔ offen). clamp(1 + amp·noise, lo, hi)
    // ist mittelwert-neutral (≈1): die Gesamt-Dichte bleibt, nur die Verteilung ändert sich. Main-only
    // Deko, seed-gebunden (alle Peers gleich); tag-neutral (reiner chance-Skalar, diag-arch-tags wacht).
    _clumpAt(x, z, freq) {
        return AnazhRealm._saatJe(this, "wiese.klump", (s) => new SimplexNoise(s + ":clump")).noise2D(
            x * freq,
            z * freq
        );
    }

    // STAND-Klumpung je Zweck (phytogenesis-standDensity): Γ5-Suffix ':forest' für Bäume λ~170 m,
    // ':meadow' für Unterwuchs λ~40 m. Main-only Deko, seed-gebunden (alle Peers gleich), tag-neutral
    // (reiner chance-Skalar, diag-arch-tags wacht).
    _placementStandAt(x, z, purpose) {
        const P = AnazhRealm.PLACEMENT_DENSITY;
        const wiese = purpose === "meadow";
        const n = wiese
            ? AnazhRealm._saatJe(this, "wiese.stand:meadow", (s) => new SimplexNoise(s + ":meadow"))
            : AnazhRealm._saatJe(this, "wiese.stand:forest", (s) => new SimplexNoise(s + ":forest"));
        const freq = wiese ? P.meadowFreq : P.forestFreq;
        return n.noise2D(x * freq, z * freq);
    }

    // DIE EINE Quelle für „wo wächst wie viel": dicht wo feucht + flach + niedrig, licht an Steilhang +
    // Höhe. Achsen: (1) STAND-Klump `_placementStandAt` (mittelwert-neutral) · (2) SLOPE `_slopeAt`
    // (flach favorisiert, auf |∇h| kalibriert) · (3) FEUCHTE `_feuchteAt` (nass → dichter) · (4) HÖHE
    // über Terrain-Basis (hoch → licht). Perf: × `_foliageDensityScale` (headless 1 = voll).
    // `probe` (optional, `AnazhRealm._saatProbe`): Stand, Steilheit und Feuchte dieses Orts aus dem Feld der Saat (im Faden gerechnet).
    _placementDensityFactor(x, z, surfaceY, purpose, probe) {
        const P = AnazhRealm.PLACEMENT_DENSITY;
        const ss = (e0, e1, v) => {
            let t = (v - e0) / (e1 - e0);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            return t * t * (3 - 2 * t);
        };
        // (1) STAND-Klumpung — Wald ↔ Lichtung / Dickicht ↔ magere Stelle.
        const stand = probe
            ? purpose === "meadow"
                ? probe.standWiese
                : probe.standWald
            : this._placementStandAt(x, z, purpose); // [-1,1]
        const clump = Math.max(P.clumpLo, Math.min(P.clumpHi, 1 + P.clumpAmp * stand));
        // (2) SLOPE-Gate — flach dicht, Steilwand kahl (die Vorlagen-Flach-Präferenz).
        const slope = probe ? probe.steil1 : typeof this._slopeAt === "function" ? this._slopeAt(x, z) : 0;
        const slopeF = 1 - ss(P.slopeLo, P.slopeHi, slope);
        // (3) FEUCHTE-Antrieb — nass → dichter, trocken → licht.
        let wet = probe ? probe.fe : typeof this._feuchteAt === "function" ? this._feuchteAt(x, z, surfaceY) : 0;
        wet = wet < 0 ? 0 : wet > 1 ? 1 : wet;
        const wetF = P.wetBase + P.wetGain * wet;
        // (4) HÖHE über Terrain-Basis — die Höhe lichtet (Vorlagen-`dry`).
        const baseH = (this.state && this.state.terrainBaseHeight) || 0;
        const relH = Number.isFinite(surfaceY) ? surfaceY - baseH : 0;
        const highF = 1 - P.highAmp * ss(P.highLo, P.highHi, relH);
        let f = clump * slopeF * wetF * highF;
        // (4b) DAS KLIMA DES ORTS (Reise, die Tafel `ortGesetz(teil).wuchs`; die Heimat 1): der Wald trägt den Wald-Anteil des
        // Orts, der Unterwuchs den der Krautschicht — die Wüste und das Eis tragen keinen.
        const W = this._gelaende().ort.wuchs;
        f *= purpose === "meadow" ? W.decke : W.wald;
        // (5) PERF — der EINE Qualitäts-Regler; headless (Null-Renderer) → 1 (voll).
        const fd = this.state && this.state._foliageDensityScale != null ? this.state._foliageDensityScale : 1;
        f *= fd;
        return f < 0 ? 0 : f;
    }

    // ─── DER WALD-GENERATOR (die phytogenesis-plantForest-Ökologie, übersetzt) ───
    // Variabel-radius Poisson-Disc (Kronen-Schüchternheit) + Arten-Nische + reverse-J-Größe + bimodaler
    // Dichte-Gradient + Mammut-Nische. ZELL-DETERMINISTISCH statt globaler Poisson: jede FOREST.cell-Zelle
    // trägt Darts (mulberry32 aus Zelle × Seed), ein Dart steht gegen die ±2-Nachbarzellen per reiner Wahl
    // (prio-Maximum im Konflikt-Radius, Positions-Tiebreak) → reihenfolge-unabhängig (Chunk A→B == B→A).

    // Die geteilte Wald-Noise (im Gedächtnis der Saat `_saatJe`, wie die Klumpung — kein Snapshot; der Wald-Faden zieht dieselbe
    // Noise aus demselben Seed, `waldCtx` in voxel-worker.js, gate:worker-dichte Teil W). EIN Instanz, an verschiedenen Frequenzen/Offsets
    // gelesen (die Vorlage sampelt ihre `fbm2` genauso mehrkanalig). 2-Oktav-fbm → [0,1].
    _forestFbm(px, pz) {
        const n = AnazhRealm._saatJe(this, "wiese.wald", (s) => new SimplexNoise(s + ":forest"));
        const a = (n.noise2D(px, pz) + 1) * 0.5;
        const b = (n.noise2D(px * 2.7 + 11.3, pz * 2.7 - 5.9) + 1) * 0.5;
        return a * 0.65 + b * 0.35;
    }

    // ─── PLACE-POLICIES: place { mode, layer?, step?, density?, affinity?, siteTag?, seedSuffix? } ───
    // DIE EINE Auflösung: fx.place im Rezept FÜHRT, sonst KIND_POLICY (placeExtra "forest" → "forest",
    // sonst "none"). Unbekannte Felder reisen unangetastet mit; unbekannter/fehlender mode → GESCHLOSSEN
    // "none". Nicht-Buch-Arten (Basis-Nischen, Understory, Fels/Kiesel) leben bewusst außerhalb.
    _placePolicyFor(rec, kindPolicy) {
        const pol = kindPolicy !== undefined ? kindPolicy : rec && AnazhRealm.KIND_POLICY[rec.kind];
        const src = rec && rec.fx && rec.fx.place && typeof rec.fx.place === "object" ? rec.fx.place : null;
        if (src) {
            const out = Object.assign({}, src); // must-preserve: unbekannte Felder reisen unangetastet mit
            out.mode = AnazhRealm.PLACE_MODES[src.mode] === 1 ? src.mode : "none"; // fail-closed
            return out;
        }
        return { mode: pol && pol.placeExtra === "forest" ? "forest" : "none" };
    }
    // DER PLACE-DISPATCH-CHOKEPOINT: place.mode → Kanal-Name oder null (kein Worldgen); er BENENNT nur,
    // die bestehenden Systeme bauen. forest → Wald-Nische (_forestExtraSpecies → planForestCell; Auflösung
    // VOR den Darts, Γ5). scatter → benannt, noch ohne Konsument. hand/none/site → null (siteTag nur als
    // Daten). settlement → `spawnSettlement` (Seed-Stream ":stadt"); Worldgen streut es nicht automatisch.
    _placeDispatch(policy, _ctx) {
        const mode = policy && policy.mode;
        if (mode === "forest") return "forest";
        if (mode === "scatter") return "scatter"; // benannter Kanal — heute ohne Konsument (s. o.)
        if (mode === "settlement") return "settlement"; // N5.7 — deliberater Kanal (spawnSettlement)
        return null;
    }

    // Auto-Arten für den Wald-Generator: alle Wald-fähigen Presets des LIVE-Rezeptbuchs (Place-Auflösung →
    // "forest") ohne historische Nische; Patch-Zentrum + Grundgewicht per Namens-Hash (seed-frei —
    // der Name IST die Identität). Gecacht auf Buch-Identität, sortiert (deterministische Pick-Folge).
    _forestExtraSpecies() {
        const f = this._foundry;
        const book = f && f.recipes;
        if (!book) return [];
        if (this._forestExtraCache && this._forestExtraCacheBook === book) return this._forestExtraCache;
        const BASE = { eiche: 1, fichte: 1, tanne: 1, birke: 1, weide: 1, mammut: 1 };
        const out = [];
        const ids = Object.keys(book).sort();
        for (const id of ids) {
            const rec = book[id];
            // Wald-Fähigkeit aus der EINEN Place-Auflösung + Dispatch-Chokepoint, nie direkt aus placeExtra.
            // Der prefix bleibt Pflicht (fail-closed: ohne Namensregel keine Nische).
            const _pol = rec && AnazhRealm.KIND_POLICY[rec.kind];
            if (!_pol || !_pol.prefix || BASE[id]) continue;
            if (this._placeDispatch(this._placePolicyFor(rec, _pol), { id }) !== "forest") continue;
            let h = 2166136261 >>> 0;
            for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
            out.push({
                species: _pol.prefix + id,
                w0: 0.18, // bescheidenes Grundgewicht — die neue Art mischt sich ein, dominiert nicht
                center: 0.05 + (h % 1000) / 1110, // Patch-Zentrum ∈ [0.05, 0.95] — eigene Haine
            });
        }
        this._forestExtraCache = out;
        this._forestExtraCacheBook = book;
        return out;
    }

    _forestStandDensity(x, z) {
        // „Drähte statt Kopien" (08.07.): die Formel lebt in phyto-core (forestStandDensity —
        // Studio-Modell: Mittel 0.72, Kontrast 1.35, dichte Kerne + gelichtete Säume); hier nur
        // der Draht mit AnazhRealms fbm. Diag-Linsen (diag-forest-*) lesen weiter diese Methode.
        const core = typeof globalThis !== "undefined" && globalThis.__phytoCore;
        if (core && typeof core.forestStandDensity === "function")
            return core.forestStandDensity(
                (px, pz) => this._forestFbm(px, pz),
                x,
                z,
                undefined,
                this._rodungOrte(), // die Orte der Rodung: [x, z, nH]
                (px, pz) => this._slopeAt(px, pz, (qx, qz) => this.getTerrainHeightAt(qx, qz), 2)
            ); // die Rodung der Orte am Hang (phyto-core `rodungFaktor`)
        return 0;
    }

    // Der Welt-Seed als 32-bit-Int (fnv-1a, gecacht) — treibt die Zell-Hashes → alle
    // Peers/Reloads sehen denselben Wald (Γ5: seed-deterministisch, nie Math.random).
    _forestSeedInt() {
        const s = AnazhRealm._saatJe(this);
        if (this._forestSeedStr === s && this._forestSeedVal != null) return this._forestSeedVal;
        this._forestSeedStr = s;
        this._forestSeedVal = globalThis.__samenCore.samenHash(s); // der EINE Text-Hash (Welle SAMEN: FNV-1a, samen-core)
        return this._forestSeedVal;
    }

    // Ein deterministischer mulberry32 pro Zelle (Hash aus Zell-Koord × Welt-Seed).
    _forestCellRng(cx, cz, seedInt) {
        // Draht zur EINEN Quelle (phyto-core.forestCellRng) — Diag-Linsen lesen weiter hier.
        const core = typeof globalThis !== "undefined" && globalThis.__phytoCore;
        if (core && typeof core.forestCellRng === "function") return core.forestCellRng(cx, cz, seedInt);
        return () => 0;
    }

    // DIE WAHRHEIT DES WALDS (K20): die Darts lesen Boden, Wasser und Feuchte (`_voxelSurfaceY`, `_atlasWaterLevelAt`,
    // `_feuchteAt` — Erosion, Flüsse und Seen der Hydro-Kachel ihres Orts). Vor dem Worldgen (keine Heimat-Hydrosphäre)
    // gibt es sie nicht: jede Antwort des Walds ist dann vorläufig und wird nie gemerkt (`_forestCellDarts`), die Gestalt
    // des Orts wartet (`_foundryGestaltFor` → null, wie auf ein kaltes Buch).
    _forestGesetzWahr() {
        const h = this.state.hydrosphere;
        return !!(h && h.ready);
    }

    // DER WALD HÄNGT AN SEINEN REZEPTEN, NICHT AM GANZEN BUCH (heiss-tausch-1): vom Buch liest der Wald seine Arten — die Rezepte,
    // die ihre Art als Baum führt (KIND_POLICY `impostor`) oder in den Wald setzt (`_forestExtraSpecies`). Ein neues Buch, dessen
    // Wald-Rezepte Zeile für Zeile die alten sind, trägt denselben Stand (`f.waldBuch`); bis hier plante jedes neue Buch den Wald
    // neu (Radeon, dorf, Tausch von fachwerk-core.js mit einem neuen Dach: 1 895 Zellen).
    _forestBuchStand() {
        const f = this._foundry;
        const book = f ? f.recipes || null : null;
        if (!book) return null;
        if (f.waldBuchVon === book) return f.waldBuch;
        const wald = {};
        for (const id of Object.keys(book).sort()) {
            const rec = book[id];
            const pol = rec && AnazhRealm.KIND_POLICY[rec.kind];
            if (!pol) continue;
            if (
                pol.impostor === true ||
                (pol.prefix && this._placeDispatch(this._placePolicyFor(rec, pol), { id }) === "forest")
            )
                wald[id] = rec;
        }
        const text = JSON.stringify(wald);
        if (!f.waldBuch || f.waldBuch.text !== text) f.waldBuch = { text };
        f.waldBuchVon = book;
        return f.waldBuch;
    }

    // DER STAND DES WALD-GESETZES (K20): die Darts sind eine Funktion von Welt-Same, Arten-Satz (die Arten des Buchs,
    // `_forestExtraSpecies`) und Hydrosphäre. Ein neuer Same, neue Wald-Rezepte des Buchs (`_forestBuchStand`), eine neue Hydrosphäre (der Welt-Regen) oder neue
    // Arten (`_foundryAutoRegisterSpecies` leert das Gedächtnis) legen ein neues Dart-Gedächtnis an — seine Nummer IST der
    // Stand. Wer eine Antwort des Walds merkt (die Gestalt des Orts `_foundryGestaltFor`, die Streu-Gestalt
    // `_scatterFoundrySeed`), merkt sie an diesem Stand, nie an der Reihenfolge: der Zweit-Boot fragte den gesetzten Baum,
    // bevor die Wasser-Wahrheit seines Orts stand, und seine Gestalt blieb die eines anderen Walds (A1-Eiche bei −740/−1190:
    // Gestalt 1 statt 2; gate:fernwald E).
    _forestDartStand(seedInt) {
        const buch = this._forestBuchStand();
        const hydro = this.state.hydrosphere || null;
        if (
            !this._forestDartMemo ||
            this._forestDartMemoSeed !== seedInt ||
            this._forestDartMemoBuch !== buch ||
            this._forestDartMemoHydro !== hydro
        ) {
            this._forestDartMemo = new Map();
            this._forestDartMemoSeed = seedInt;
            this._forestDartMemoBuch = buch;
            this._forestDartMemoHydro = hydro;
            this._forestDartGen = (this._forestDartGen || 0) + 1;
        }
        return this._forestDartGen;
    }

    // DER WALD FÄLLT AM ORT (K69, Lehre 25): legt ein Ort seinen Erdbau über die Flächen der Kästen `kaesten` ([x0, x1, z0, z1] je
    // Splat — Platte, Grund, Trasse, der Knoten — oder je Rand, der kam oder ging), ändern sich die geborenen Darts nur in den
    // Zellen, die ein Kasten samt Böschung (`ERDBAU.reichweiteM`, dazu die Hang-Probe von 2 m) oder samt der größten Krone
    // (`KRONE_MAX_M`: `ortFrei` fragt die Krone gegen die Fläche) berührt — und mit ihnen der Bestand jeder Zelle, die sie als
    // Urteils-Nachbarn liest (±`WALD_PLAN.urteil`). Nur diese fallen aus dem Dart-Gedächtnis des Stands (der Stand bleibt), mit
    // ihnen die Freistand-Antwort jedes Orts, der diesen Bestand liest (±6 Zellen darum, `_forestStehtFrei`), und die Gestalt des
    // Orts dort (`_ortSameFaellt`). Bis K69 fiel das Gedächtnis der ganzen Welt (`_forestDartMemo = null`, ein neuer Stand).
    // DER FALL IST DIE VEREINIGUNG DER KÄSTEN, NIE IHR UMRISS (ankunftg3, Reload 4490 7.12. 09:28Z an der GTX 1050): die Zellen
    // stehen als Zeilen (je gz die vereinigten Spannen [a, b]) — der Erdbau einer Flur mit Feldern über 1,2 km warf den Umriss
    // aller Splats, 117 × 138 Zellen samt dem Wald um den Spieler zwischen ihnen, dreimal ab ≈ 210 s, und die Stufen wald und bauten
    // der stehenden Ankunft öffneten wieder (311 Zellen im Blick ohne Plan, das Gedächtnis ≥ 265 → 192).
    // DER FALL IST EIN GEBIET AUCH FÜR DIE LIEFERUNG IM FLUG (w13-dorf-strom): die Zeilen samt Urteils-Nachbarn stehen mit dem
    // Stand des Erdbaus, der sie warf, im Gedächtnis der Fälle (`_erdbauFaelle`, EIN Eintrag je Stand — auch ein Stand ohne
    // Kasten trägt seinen leeren) — eine Lieferung des Wald-Fadens, die vor ihm geschickt wurde, verwirft nur ihre Zellen darin
    // (`_erdbauFielSeit`, `_waldDartsAn`).
    // DER FALL IST EIN GEBIET AUCH FÜR DIE GEBORENEN (w14-strom-tempo): das Gedächtnis der geborenen Darts (`_forestGeborenKarte`,
    // im Faden `waldGeboren`, der Stand der Kamm-Krone `kammStand` mit dem Fenster des Urteils) verliert nur seine Zellen — der
    // Faden mit dem Erdbau im selben Zustand (`waldFall`, voxel-worker `applyStateDelta`). → die Zell-Kästen [ga, gb, ha, hb] der
    // Zeilen (übereinander gleiche Spannen in einem), die der Faden fällt.
    // DER FALL TRÄGT DAS LAND DES ORTS (A157, Fund Meister-Welt 16.12. 06:50, bach10 gegen bach9 an derselben Pose): der Plan liest
    // die Rodung (`_rodungOrte`, ctx.orte), also fällt je Ort, der seit dem letzten Fall kam oder ging, das ganze Land seiner
    // Rodung (phyto-core `rodungFall`) — der Wirt wirft je Rand nur rand + saum. Vorher blieb ein Wald, der vor dem Dorf plante,
    // über Dorf und Feldern stehen: derselbe Ort trug je nach Reihenfolge des Ladens Wiese oder geschlossenen Wald.
    _forestDartsFallen(kaesten) {
        const orte = this._rodungOrte();
        const land = globalThis.__phytoCore.rodungFall(this._waldFallOrte, orte);
        [this._waldFallVorher, this._waldFallOrte] = [this._waldFallOrte, orte]; // der Saum räumt im Land (`_saumRaeumen`)
        if (land.length) kaesten = kaesten.concat(land);
        const C = AnazhRealm.FOREST.cell;
        const U = AnazhRealm.WALD_PLAN.urteil;
        const R = Math.max(globalThis.__gelaendeCore.ERDBAU.reichweiteM + 2, AnazhRealm.KRONE_MAX_M);
        const zk = kaesten.map((k) => [
            Math.floor((k[0] - R) / C),
            Math.floor((k[1] + R) / C),
            Math.floor((k[2] - R) / C),
            Math.floor((k[3] + R) / C),
        ]);
        // die Zeilen der Zell-Kästen, jeder um `rand` Zellen geweitet: je gz die vereinigten Spannen, aufsteigend
        const zeilen = (rand) => {
            const Z = new Map();
            for (const [ga, gb, ha, hb] of zk)
                for (let gz = ha - rand; gz <= hb + rand; gz++) {
                    const l = Z.get(gz);
                    if (l) l.push([ga - rand, gb + rand]);
                    else Z.set(gz, [[ga - rand, gb + rand]]);
                }
            for (const [gz, l] of Z) {
                l.sort((a, b) => a[0] - b[0]);
                const v = [l[0]];
                for (let i = 1; i < l.length; i++)
                    if (l[i][0] <= v[v.length - 1][1] + 1) v[v.length - 1][1] = Math.max(v[v.length - 1][1], l[i][1]);
                    else v.push(l[i]);
                Z.set(gz, v);
            }
            return Z;
        };
        const jede = (Z, f) => {
            for (const [gz, l] of Z) for (const [a, b] of l) for (let gx = a; gx <= b; gx++) f(gx, gz);
        };
        // die Zeilen als Kästen: dieselbe Spanne in Zeile um Zeile ist EIN Kasten
        const alsKaesten = (Z) => {
            const out = [];
            let offen = new Map();
            for (const gz of [...Z.keys()].sort((a, b) => a - b)) {
                const weiter = new Map();
                for (const [a, b] of Z.get(gz)) {
                    const o = offen.get(a + "," + b);
                    const k = o && o[3] === gz - 1 ? ((o[3] = gz), o) : out[out.push([a, b, gz, gz]) - 1];
                    weiter.set(a + "," + b, k);
                }
                offen = weiter;
            }
            return out;
        };
        const [Z0, ZU] = [zeilen(0), zeilen(U)];
        const F = this._erdbauFaelle || (this._erdbauFaelle = []);
        F.push([this._erdbauStand | 0, ZU]);
        if (F.length > AnazhRealm.WALD_PLAN.faelle) F.shift();
        const kasten = alsKaesten(Z0);
        if (!zk.length) return kasten;
        const K = this._forestGeboren;
        if (K && K.karte.size) jede(Z0, (gx, gz) => K.karte.delete(gx + "," + gz));
        const memo = this._forestDartMemo;
        if (!memo || !memo.size) return kasten;
        let n = 0;
        jede(ZU, (gx, gz) => memo.delete(gx + "," + gz) && n++);
        if (n) this._forestDartFall = (this._forestDartFall | 0) + 1; // kein stehender Kasten gilt mehr (`_waldPlanSteht`)
        const Z6 = zeilen(6);
        const fm = this._freistandMemo;
        if (fm && fm.size && this._freistandMemoVon === memo)
            for (const k of fm.keys()) {
                const i = k.indexOf(",");
                const gx = Math.floor(Number(k.slice(0, i)) / C);
                const l = Z6.get(Math.floor(Number(k.slice(i + 1, k.indexOf(",", i + 1))) / C));
                if (l && l.some(([a, b]) => gx >= a && gx <= b)) fm.delete(k);
            }
        for (const [a, b, ha, hb] of alsKaesten(Z6)) this._ortSameFaellt(a * C, ha * C, (b + 1) * C, (hb + 1) * C);
        return kasten;
    }

    // DER BESTAND EINER ZELLE (w4-b-pflanzen): ihre STEHENDEN Darts — die geborenen (`_forestGeborene`), die das Urteil der
    // Kronen-Schüchternheit trägt (phyto-core `forestStehende` über die geborenen Darts der Zellen ±2), in der Reihe ihrer
    // Geburt. Zell-Memo über Aufrufe (das Dart-Gedächtnis des Stands, `_forestDartStand`): seed-gebunden, bounded (voll →
    // clear); Instanz-Feld, kein state/Snapshot. Die Wahrheit zuerst (`_forestGesetzWahr`): wie der Chunk-Bau
    // (`_acquireVoxelChunkBuild`) stehen die Hydro-Kacheln der Zelle und ihrer Urteils-Nachbarn (±2) vor der Frage; vor dem
    // Worldgen ist die Antwort vorläufig (`vorlaeufig`) und kein Gedächtnis. Mit Voxel-Faden rechnet der Wald-Faden jeden
    // Bestand (`_waldFadenSchicken`) und der Haupt-Faden urteilt keinen Dart; ohne Faden (und vorläufig) urteilt hier dasselbe
    // Gesetz. `geborenMerk` (optional, der vorläufige Pflanz-Gang): die geborenen Darts je Zelle ohne Stand-Gedächtnis.
    // Bis w4-b-pflanzen trug das Gedächtnis die GEBORENEN Darts und jeder Leser urteilte selbst (`_forestDartSteht`).
    _forestCellDarts(cx, cz, seedInt, geborenMerk) {
        const memoKey = cx + "," + cz;
        let memo = null;
        const C = AnazhRealm.FOREST.cell;
        if (this._forestGesetzWahr()) {
            this._forestDartStand(seedInt);
            memo = this._forestDartMemo;
            const hit = memo.get(memoKey);
            if (hit) return hit;
            // fehlt eine Kachel, ist sie im Faden bestellt (Karte hydro-faden) — die Antwort bis dahin ist vorläufig
            if (this._ensureHydroTilesAround((cx + 0.5) * C, (cz + 0.5) * C, (AnazhRealm.WALD_PLAN.urteil + 1) * C))
                memo = null;
        }
        const G = memo ? this._forestGeborenKarte() : geborenMerk || new Map();
        const geboren = (gx, gz) => {
            const k = gx + "," + gz;
            let a = G.get(k);
            if (!a) G.set(k, (a = this._forestGeborene(gx, gz, seedInt, !memo)));
            return a;
        };
        const out = globalThis.__phytoCore.forestStehende(cx, cz, geboren, AnazhRealm.FOREST.pack);
        if (!memo) {
            out.vorlaeufig = true;
            return out;
        }
        this._forestDartRaum(memo, 1);
        memo.set(memoKey, out);
        return out;
    }

    // DIE SCHRANKE DES DART-GEDÄCHTNISSES räumt die FERNSTEN Zellen (Gebot 7, w12-dorf-strom): fasst das Gedächtnis `dazu`
    // weitere Zellen nicht mehr (`WALD_PLAN.zellen`), fallen die Zellen mit dem größten Rang (`_spielerD2`, die Zeit bis
    // Bedarf) bis auf drei Viertel; der Plan um den Spieler bleibt. Die Darts einer Zelle sind eine reine Funktion des Stands
    // — kein Stand fällt, nur die stehenden Kästen (`_waldPlanVoll`) fragen neu. Bis w12-dorf-strom warf die Schranke das
    // ganze Gedächtnis (`memo.clear()`): die Fahrt ins Dorf lud 11 108 Zellen, jeder Überlauf nahm den Plan aller Bäume vor
    // dem Spieler, die Schlange stieg auf 1 330 Zellen, und 572 von 578 Bäumen traten ohne Gestalt in den Sichtkegel.
    _forestDartRaum(memo, dazu) {
        const N = AnazhRealm.WALD_PLAN.zellen;
        if (memo.size + dazu <= N) return 0;
        const C = AnazhRealm.FOREST.cell;
        const rang = [];
        // der Rang ist der nähere von Auge und gehaltenem Ort (`_stromHalt`, ankunft1): der Plan des Orts, den die Schau verließ,
        // fällt nicht vor dem Plan der Ferne um das Auge
        const H = this._stromHalt();
        for (const k of memo.keys()) {
            const i = k.indexOf(",");
            const [x, z] = [(Number(k.slice(0, i)) + 0.5) * C, (Number(k.slice(i + 1)) + 0.5) * C];
            rang.push([Math.min(this._spielerD2(x, z), H ? (x - H.x) ** 2 + (z - H.z) ** 2 : Infinity), k]);
        }
        rang.sort((a, b) => b[0] - a[0]);
        const weg = Math.min(rang.length, memo.size + dazu - ((N * 3) >> 2));
        for (let i = 0; i < weg; i++) memo.delete(rang[i][1]);
        this._waldPlanVoll = null;
        return weg;
    }

    // Das Gedächtnis der GEBORENEN Darts am Stand des Dart-Gedächtnisses (`_forestDartMemo` und der Boden ohne Kasten — derselbe
    // Schlüssel wie der des Fadens, `_waldStandSchluessel`): die Urteils-Nachbarn eines Bestands sind die Zellen des nächsten. Ein
    // neuer Stand legt es neu an, ein Erdbau nimmt die Zellen seines Kastens (`_forestDartsFallen`), voll fallen die ältesten
    // (`WALD_PLAN.geboren`, ein Viertel: die Fahrt ließ sie hinter sich — bis w14-strom-tempo fiel das ganze).
    _forestGeborenKarte() {
        const stand = this._waldStandSchluessel();
        let K = this._forestGeboren;
        if (!K || K.memo !== this._forestDartMemo || K.stand !== stand)
            K = this._forestGeboren = { memo: this._forestDartMemo, stand, karte: new Map() };
        AnazhRealm._waldGeborenRaum(K.karte, AnazhRealm.WALD_PLAN.geboren);
        return K.karte;
    }

    // Die GEBORENEN Darts einer Zelle, reine Funktion von (cx, cz, seed): standDensity-Wurf → Boden/Wasser → Slope →
    // Arten-Nische → reverse-J-Größe → Mammut (phyto-core `planForestCell`). Nur geborene Darts treten in die
    // Kronen-Schüchternheit ein (`forestStehende`); ihr Leser ist der Bestand (`_forestCellDarts`). `vorlaeufig`: die Antwort
    // steht vor der Wahrheit des Gesetzes (oder ohne die Kacheln ihrer Nachbarn) und wird nie gemerkt.
    _forestGeborene(cx, cz, seedInt, vorlaeufig) {
        // Die Pflanz-Logik lebt EINMAL in phyto-core (planForestCell); hier nur die Welt-Reads als ctx-
        // Funktionen (Oberfläche · Wasser · Slope · Feuchte · fbm). Ohne Kern → leerer Wald.
        const core = typeof globalThis !== "undefined" && globalThis.__phytoCore;
        // Das Wasser eines Darts ist das Gesetz über SEINEM Boden (`_atlasWaterLevelAt`, die Hälfte von `_landAt`, aus der
        // das Bild wird): der Plan bleibt eine reine Funktion von Zelle und Same (jeder Peer, jede Lade-Reihenfolge derselbe
        // Wald) — das gezeichnete Wasser fragt die Natur-Wand beim Setzen (`_naturWand` → `_landAt`). Der Kern liest erst die
        // Oberfläche, dann das Wasser derselben Stelle — der Boden reist mit. Bis Schau-2 (09.10.) las der Wald den Bezug
        // der Ufer-Bänder (`_waterLevelAt`).
        let bodenX = NaN;
        let bodenZ = NaN;
        let bodenY = null;
        const raender = this._ortRaender(); // die Ränder der Siedlungen (die Waldgrenze am Siedlungsrand, phyto-core `forestOrt`)
        const out =
            core && typeof core.planForestCell === "function"
                ? core.planForestCell(cx, cz, seedInt, {
                      F: AnazhRealm.FOREST,
                      baseH: (this.state && this.state.terrainBaseHeight) || 0,
                      extras: this._forestExtraSpecies(),
                      fbm: (px, pz) => this._forestFbm(px, pz),
                      orte: this._rodungOrte(raender), // die Rodung je Einwohner (phyto-core `rodungFaktor`): die Häuser des Plans je Rand
                      stand: (px, pz) => this._placementStandAt(px, pz, "forest"), // Lichtung und Schluss (phyto-core)
                      // die Waldgrenze (phyto-core `forestWaldgrenze`): der Schnee des Sommers am Boden, Versatz 0 (die Sommer-Mitte)
                      schnee: (px, pz, y) => globalThis.__gelaendeCore.schnee(this._gelaende(), y, px, pz, 0),
                      // die Höhenstufe (phyto-core `forestStufe`): die Höhe im Maß derselben Waldgrenze (gelaende-core `waldStufe`)
                      stufe: (px, pz, y) => globalThis.__gelaendeCore.waldStufe(this._gelaende(), y, px, pz),
                      // der Wuchs des Orts (Reise: die Tafel `ortGesetz` — Trockengrenze, Nadel- und Laubholz; die Heimat 1)
                      wuchs: this._gelaende().ort.wuchs,
                      surfaceYAt: (x, z) => {
                          bodenX = x;
                          bodenZ = z;
                          bodenY = this._voxelSurfaceY(x, z);
                          return bodenY;
                      },
                      waterYAt: (x, z) =>
                          this._landSpiegelAt(x, z, x === bodenX && z === bodenZ ? bodenY : this._voxelSurfaceY(x, z)),
                      slopeAt: (x, z) =>
                          typeof this._slopeAt === "function"
                              ? this._slopeAt(x, z, (px, pz) => this.getTerrainHeightAt(px, pz), 2)
                              : 0,
                      feuchteAt: (x, z, sy) => (typeof this._feuchteAt === "function" ? this._feuchteAt(x, z, sy) : 0),
                      // der Ort vor dem Wald (K10): keine Krone über dem Grund eines Orts (`_ortFrei`, der Erdbau)
                      ortFrei: (x, z, T) => this._ortFrei(x, z, T),
                      // der Saum am Siedlungsrand: der Abstand jenseits des nächsten Rands (`_ortRaender`, wie der Faden `waldOrt`)
                      ort: (x, z) => core.forestOrtAbstand(raender, x, z),
                  })
                : [];
        if (vorlaeufig) out.vorlaeufig = true;
        return out;
    }

    // DER WALD PLANT IM TAKT (K69, Lehre 14 + 25): eine frische Wald-Zelle zu planen kostet 1–3 ms (`planForestCell`, ~160
    // Sichthöhen); die Gestalt EINES Baums in frischem Wald fragt bis zu 9 × 9 Zellen (den Bestand im Freistand ±4,
    // `WALD_PLAN.reich`; das Urteil jedes Darts trägt sein Bestand). Bis K69 plante der erste Frager am Stück — beim Gang ins Dorf die Ausstattung des Dorfs
    // 366 Zellen in EINER Aufgabe neben dem Takt (551 ms, Null-Renderer), ein Takt 113 Zellen (245 ms). Jetzt fragt die
    // Gestalt des Orts (`_ortGestaltSame`) hier: steht der Plan um (x, z), gilt ihr Urteil sofort; fehlen Zellen, bestellt sie
    // sie in der Schlange des Walds (`_tickWaldPlan`) und wartet — wie auf ein kaltes Buch, so warten ihre Leser schon (die
    // Hülle, die Streu, die Promotion, die Karte). Die Frage merkt ihre fehlenden Zellen je Zelle des Orts: jede weitere
    // kostet einen Blick, bis die letzte steht. Fiel eine bestellte Zelle aus der Schlange (ein neuer Stand, ein Erdbau),
    // bestellt die Frage neu.
    // DER STEHENDE KASTEN BLEIBT STEHEN (w4-ankunft-2): stand der Kasten einer Zelle, steht er, bis eine Zelle aus dem Gedächtnis
    // fällt (`_forestDartFall`: ein Erdbau, die Schranke) oder ein neues Gedächtnis kommt — bis dahin fragte jede Gestalt seine
    // Zellen neu (169, swiftshader kalt bis zum Bild 0,6–0,9 s).
    _waldPlanSteht(x, z) {
        const memo = this._forestDartMemo;
        if (!memo) return false;
        const C = AnazhRealm.FOREST.cell;
        const gx = Math.floor(x / C);
        const gz = Math.floor(z / C);
        const bk = gx + "," + gz;
        const V = this._waldPlanVoll;
        if (V && V.memo === memo && V.fall === (this._forestDartFall | 0) && V.kaesten.has(bk)) return true;
        if (!this._waldWarten || this._waldWarten.size > 4096) this._waldWarten = new Map();
        const Q = this._waldPlanSchlange || (this._waldPlanSchlange = new Map());
        let fehlt = this._waldWarten.get(bk);
        if (fehlt) {
            while (fehlt.length && memo.has(fehlt[fehlt.length - 1])) fehlt.pop();
            if (fehlt.length) {
                if (!Q.has(fehlt[fehlt.length - 1]))
                    for (const k of fehlt) {
                        if (memo.has(k) || Q.has(k)) continue;
                        const i = k.indexOf(",");
                        Q.set(k, [Number(k.slice(0, i)), Number(k.slice(i + 1))]);
                    }
                return false;
            }
            this._waldWarten.delete(bk);
        }
        const R = AnazhRealm.WALD_PLAN.reich;
        fehlt = [];
        if (this._waldPlanKasten(gx - R, gz - R, gx + R, gz + R, fehlt)) {
            let W = this._waldPlanVoll;
            if (!W || W.memo !== memo || W.fall !== (this._forestDartFall | 0) || W.kaesten.size > 16384)
                W = this._waldPlanVoll = { memo, fall: this._forestDartFall | 0, kaesten: new Set() };
            W.kaesten.add(bk);
            return true;
        }
        this._waldWarten.set(bk, fehlt);
        return false;
    }

    // Der Plan des Walds im Zell-Kasten ga…gb · ha…hb (inklusiv): true = jede Zelle steht im Dart-Gedächtnis des Stands;
    // sonst bestellt er die fehlenden in der Schlange des Walds (`_tickWaldPlan`), merkt sie in `fehlt` (optional) → false.
    // `halter` (optional, B1c): der Schlüssel des Pflanz-Chunks, der auf den Kasten wartet — die Zelle erbt seinen Blick im Rang
    // (`_waldPlanListe`, `_waldHalterBlick`); der jüngste Halter gilt.
    _waldPlanKasten(ga, ha, gb, hb, fehlt, halter) {
        const memo = this._forestDartMemo;
        if (!memo) return false;
        const Q = this._waldPlanSchlange || (this._waldPlanSchlange = new Map());
        let steht = true;
        for (let gx = ga; gx <= gb; gx++)
            for (let gz = ha; gz <= hb; gz++) {
                const k = gx + "," + gz;
                if (memo.has(k)) continue;
                steht = false;
                if (fehlt) fehlt.push(k);
                const g = Q.get(k);
                if (!g) Q.set(k, halter ? [gx, gz, halter] : [gx, gz]);
                else if (halter) g[2] = halter;
            }
        return steht;
    }

    // Der Blick des Pflanz-Chunks `ck` („cx,cz“) JETZT als Schlüssel des Rangs (`_blickRang` über seinen Kasten): 0 im Blick,
    // ERSTER_BLICK.ausserD2 außer Blick, Infinity, wenn er nicht mehr wartet (`_waldPflanzWarten`) — dann rangt die Zelle allein.
    _waldHalterBlick(ck) {
        if (!this._waldPflanzWarten || !this._waldPflanzWarten.has(ck)) return Infinity;
        const { span } = this._voxelChunkConfig();
        const i = ck.indexOf(",");
        const [cx, cz] = [Number(ck.slice(0, i)), Number(ck.slice(i + 1))];
        return this._blickRang((cx + 0.5) * span, (cz + 0.5) * span, span * Math.SQRT1_2);
    }

    // Der Zell-Kasten, den der Pflanz-Gang eines Chunks liest: seine Zellen — ihr Bestand trägt das Urteil schon (bis
    // w4-b-pflanzen samt ±2, die Nachbarn des Urteils im Haupt-Faden).
    _waldPflanzKasten(cx, cz) {
        const { span } = this._voxelChunkConfig();
        const C = AnazhRealm.FOREST.cell;
        const ox = cx * span;
        const oz = cz * span;
        return [Math.floor(ox / C), Math.floor(oz / C), Math.floor((ox + span) / C), Math.floor((oz + span) / C)];
    }

    // DIE SCHLANGE DES WALDS (K69): der Takt-Planer (Job `waldPlan`, Welt-Substanz) nimmt die bestellten Zellen
    // (`_waldPlanSteht`) nah zuerst. IHR RECHNER IST DER WALD-FADEN (K60-3, `_waldFadenSchicken`): wo ein Voxel-Faden lebt,
    // plant der Haupt-Faden keine Zelle der Schlange — jede reist an den Wald-Faden, sobald sie bestellt ist, und landet im
    // Gedächtnis (`_waldDartsAn`). Ohne Faden plant der Takt je Takt höchstens `WALD_PLAN.ms` (mindestens eine Zelle — nie
    // verhungert; der Lade-Takt gibt sein ganzes Budget). Bis zur Vereinigung K60-4 bestellte die Streu ihre Darts an der
    // Schlange vorbei beim Faden (`_waldDartsBestellen`), und jeder andere Leser plante im Haupt-Faden: zwei Wege an EIN
    // Gedächtnis. Ihre Regung (`_waldPlanGeplant`) weckt die Fege-Takte und die Zusagen, deren Kasten steht — auch wenn ein
    // anderer Leser die Zellen plante (die Liste wirft sie aus der Schlange). → die Zahl der Zellen.
    _tickWaldPlan(ms) {
        const Q = this._waldPlanSchlange || (this._waldPlanSchlange = new Map());
        const [P, N] = [this._waldPflanzWarten, this._waldNachwuchsWarten];
        if (!Q.size && !(P && P.size) && !(N && N.size)) return 0;
        if (!this._forestGesetzWahr()) return 0;
        const seedInt = this._forestSeedInt();
        const t0 = performance.now();
        const vor = Q.size;
        let n = 0;
        if (this._waldFadenLebt()) this._waldFadenSchicken(seedInt);
        else {
            this._forestDartStand(seedInt);
            const liste = this._waldPlanListe(null);
            const budget = Number.isFinite(ms) ? ms : Infinity;
            const frist = this._ladeTakt() ? budget : Math.min(budget, AnazhRealm.WALD_PLAN.ms);
            for (const [, k, g] of liste) {
                if (n > 0 && performance.now() - t0 >= frist) break;
                this._forestCellDarts(g[0], g[1], seedInt);
                Q.delete(k);
                n++;
            }
        }
        // die wartenden Pflanz-Gänge (`_forestPlantChunk`): steht der Plan ihres Chunks, pflanzt die Schlange ihn jetzt — auch
        // wenn sein Chunk inzwischen ging: die Pflanzung geschieht EINMAL je Chunk (`voxelPopulatedChunks` fällt nie), ein
        // verworfener Gang ließ seinen Wald für immer leer (K69-2: die Klang-Linse fand am Waldort 5 Bäume ≤ 15 m)
        if (P && P.size)
            for (const key of [...P]) {
                const i = key.indexOf(",");
                const cx = Number(key.slice(0, i));
                const cz = Number(key.slice(i + 1));
                if (this._waldPlanKasten(...this._waldPflanzKasten(cx, cz))) this._forestPlantChunk(cx, cz);
            }
        // die wartenden Kästen des Jungwuchses (`_waldNachwuchs`): ihr Plan steht → der Wald wechselt dort sein Alter
        for (const [k, b] of [...(N || [])]) (N.delete(k), this._waldNachwuchs(...b));
        if (n > 0 || Q.size < vor) this._waldPlanGeplant(t0);
        return n;
    }

    // Die offenen Zellen der Schlange nach dem EINEN Rang ([Rang², `_spielerD2` — die Zeit bis Bedarf, im Stand der Abstand², Schlüssel, [gx, gz]]): was das Gedächtnis schon trägt, fällt aus ihr;
    // was im Flug ist (`flug`, optional), bleibt in ihr, aber nicht in der Liste.
    // DER BLICK ZUERST (ankunft2, Fund 287ce0725e): der Rang trägt den Blick der Ankunft (`_blickRang`, derselbe Schlüssel wie
    // Pflanzung, Saat und Foundry) — eine Zelle im Blick geht vor jeder außer Blick, nah zuerst in beiden Hälften. Bis hier reihte
    // die Schlange nach dem Abstand allein: nach dem Sprung 600 −650 (Radeon 9.12.) warteten 9–12 Zellen im Blick 10 s lang hinter
    // 188–235 im Flug rundum (`pflanzung.plan` bis 17,5 s).
    _waldPlanListe(flug) {
        const Q = this._waldPlanSchlange;
        const memo = this._forestDartMemo;
        const C = AnazhRealm.FOREST.cell;
        const liste = [];
        const halter = new Map(); // der Blick je wartendem Chunk, einmal je Liste (`_waldHalterBlick`)
        for (const [k, g] of Q) {
            if (memo.has(k)) Q.delete(k);
            else if (!flug || !flug.has(k)) {
                const [x, z] = [(g[0] + 0.5) * C, (g[1] + 0.5) * C];
                let h = Infinity;
                if (g[2]) {
                    h = halter.get(g[2]);
                    if (h === undefined) halter.set(g[2], (h = this._waldHalterBlick(g[2])));
                }
                liste.push([AnazhRealm.waldZellRang(this._spielerD2(x, z), this._blickRang(x, z), h), k, g, h === 0]);
            }
        }
        liste.sort((a, b) => a[0] - b[0]);
        return liste;
    }

    // Zellen sind geplant (von welchem Rechner auch immer): die Regung (`_waldPlanRegung`) liest der Stand-Stempel — sie
    // weckt die Fege-Takte, wenn die Schlange leer ist, und solange sie plant, höchstens alle 250 ms.
    // DIE STREU WARTET AUF DEN WALD WIE AUF IHR ASSET (K69-2): eine Streu-Region, deren Bäume auf die Gestalt ihres Orts
    // warten (`_scatterFoundrySeed` → null), schiebt sich auf (`_deferredFoundry`) und wartet benannt auf die Zellen ihrer
    // Kästen (`_waldPlanZusage`, ihr Wecker `_streuWeckerSpannen`): jede Zusage, deren Kasten keine Zelle mehr in der Schlange
    // hat, kommt hier. Ohne Nachschub stand sie für immer: Null-Gang an der Mess-Wiese 6 von 6 Regionen nach geleerter
    // Schlange aufgeschoben (CI 38736568849). Ist die Schlange leer, baut jede geweckte Region neu wie nach einer Lieferung.
    _waldPlanGeplant(t0) {
        const Q = this._waldPlanSchlange;
        const leer = !(Q && Q.size);
        if (leer || !(t0 < this._waldPlanWeckBis)) {
            this._waldPlanRegung = (this._waldPlanRegung | 0) + 1;
            this._waldPlanWeckBis = t0 + 250;
        }
        const Z = this._waldZusagen;
        if (Z && Z.size)
            for (const [bk, e] of Z) {
                const f = e.zellen;
                while (f.length && !(Q && Q.has(f[f.length - 1]))) f.pop();
                if (f.length) continue;
                Z.delete(bk);
                e.loesen();
            }
        if (leer) this._scatterRefillPending = true;
    }

    // DIE ZUSAGE DES PLANS UM (x, z) (B-Wald; der Wecker der Streu wartet auf sie, `_wartetAuf`): sie kommt, sobald keine
    // Zelle IHRES Kastens — die fehlenden ±`reich`, die `_waldPlanSteht(x, z)` eben bestellte — mehr in der Schlange steht; null,
    // wenn dort nichts aussteht. Bis B-Wald wartete jede Region auf die LEERE Schlange: GTX kalt warteten die 4 Wald-Stücke der
    // Ankunft bis 14,8 s, zuletzt auf Zellen in 405–467 m Ferne (p3/n1910/kette, K2).
    _waldPlanZusage(x, z) {
        const C = AnazhRealm.FOREST.cell;
        const bk = Math.floor(x / C) + "," + Math.floor(z / C);
        const Z = this._waldZusagen || (this._waldZusagen = new Map());
        const da = Z.get(bk);
        if (da) return da.zusage;
        const Q = this._waldPlanSchlange;
        const fehlt = this._waldWarten ? this._waldWarten.get(bk) : null;
        const zellen = fehlt && Q ? fehlt.filter((k) => Q.has(k)) : [];
        if (!zellen.length) return null;
        let loesen = null;
        const zusage = new Promise((res) => (loesen = res));
        Z.set(bk, { zusage, loesen, zellen });
        return zusage;
    }

    // Der Wald-Faden kann rechnen: ein Voxel-Faden lebt — er entstand aus der EINEN Quelle der Fäden (`_fadenQuelle`), aus der
    // auch der Wald-Faden entsteht (`_voxelWorkerWaldDarts`).
    _waldFadenLebt() {
        return !!this.state.voxelWorker;
    }

    // Der Stand, an dem der Wald-Faden seine geborenen Darts merkt (die Urteils-Nachbarn des Bestands, voxel-worker
    // `waldDarts`): das Dart-Gedächtnis des Main (Same, Buch, Hydrosphäre — `_forestDartGen`), sein Fall (Erdbau, Schranke)
    // und der Erdbau — wechselt einer, rechnet der Faden jede Zelle neu, wie der Main sie neu fragt.
    // Ein Erdbau mit Kasten fällt nur seine Zellen (`_forestDartsFallen`, im Faden `waldFall`); den Schlüssel wechselt nur ein
    // Erdbau ohne Kasten (`_erdbauGanz`: der Boden-Umzug legt jeden Ort neu).
    // DER STAND TRÄGT DIE WELT (w28-reise-ort): die Nummer des Gedächtnisses beginnt in jeder Welt neu (der Wechsel räumt sie) —
    // ohne den Samen der Welt im Schlüssel las der Wald-Faden am Ort der Reise die geborenen Darts der Heimat (Stand „1|0“ hier wie
    // dort): ihre Tannen, Kiefern und Eichen standen auf dem Eis 90 m über dem Grund und als Laubbaum auf dem Sand der Wüste.
    _waldStandSchluessel() {
        return this._forestSeedInt() + "|" + (this._forestDartGen | 0) + "|" + (this._erdbauGanz | 0);
    }

    // DER STOFF DES WALDS IM FADEN (K60-3, B-Wald): JEDE offene Zelle der Schlange reist, sobald sie bestellt ist — nah zuerst,
    // je Auftrag `WALD_PLAN.faden` Zellen, alle zugleich im Flug; der Faden rechnet je Takt den nächsten (`rang`, seine Schlange
    // `waldAuftraege`), jede Antwort landet für sich per Transfer (`_waldDartsAn`). Bis B-Wald hielt die Schlange 2 Aufträge im
    // Flug, der nächste ging mit der Ankunft des vorigen — und die kam erst am Ende der Aufgabe des Haupt-Fadens, in der der
    // Faden fertig wurde (GTX kalt 38 von 42): je Lade-Bild EINE Runde von 128 Zellen, der Faden rechnete 3,37 s und seine
    // Antworten warteten 12,57 s (p3/n1910/kette, K2). Die Wahrheit jeder Zelle reist vor ihr (`_ensureHydroTilesAround`), der
    // Zustand über den EINEN Sender. Bis K60-3 rechnete der Haupt-Faden jeden Dart der Streu selbst: Radeon kalt bis zum ersten
    // Bild 1,6 von 2,2 s Streu (K602c/q2: `_forestCellDarts` 1,9 s, davon die Oberfläche 1,5 s).
    _waldFadenSchicken(seedInt) {
        this._forestDartStand(seedInt);
        const memo = this._forestDartMemo;
        if (this._waldFlugVon !== memo || !this._waldFlug) {
            this._waldFlug = new Set(); // die Zellen im Flug gelten dem Gedächtnis, für das sie geschickt wurden
            this._waldFlugVon = memo;
        }
        const N = AnazhRealm.WALD_PLAN.faden;
        const flug = this._waldFlug;
        // DIE UHR DES FADENS (ankunft3): die Zellen, die auf ihre Kachel warten, und je Auftrag im Flug seine Sendezeit — der Halter
        // der Pflanzung nennt beides (`_waldUhrZeile`); je Auftrag seine Zellen und sein Rang (A16b, `_waldNeuReihen`)
        // eine Uhr ohne Zellen stammt von einem Buch vor A16b (heißer Tausch): sie fällt, ihre Aufträge enden an ihrer alten Uhr
        if (!this._waldUhr || !this._waldUhr.zellen)
            this._waldUhr = { kachel: 0, auftraege: new Map(), nr: 0, zellen: new Map(), rang: new Map(), basis: 0, schluessel: "" }; // prettier-ignore
        const U = this._waldUhr;
        this._waldNeuReihen(U);
        const liste = this._waldPlanListe(flug);
        if (!liste.length) return;
        const C = AnazhRealm.FOREST.cell;
        const R = (AnazhRealm.WALD_PLAN.urteil + 1) * C;
        const extras = this._forestExtraSpecies();
        const erd = this._erdbauStand | 0;
        const stand = this._waldStandSchluessel();
        U.kachel = 0;
        // ein Auftrag trägt nie beide Hälften des Rangs (`_waldPlanListe`): die Zellen im Blick reisen in eigenen Aufträgen, der Faden
        // rechnet sie zuerst (sein `rang`), und keine wartet in ihrem Auftrag auf eine Zelle außer Blick
        const aus = AnazhRealm.ERSTER_BLICK.ausserD2;
        for (let a = 0, bis = 0; a < liste.length; a = bis) {
            const zellen = [];
            const gs = [];
            for (bis = a + 1; bis < Math.min(liste.length, a + N) && liste[bis][0] < aus === liste[a][0] < aus;) bis++;
            for (let b = a; b < bis; b++) {
                const g = liste[b][2];
                // fehlt eine Kachel der Zelle oder ihrer Urteils-Nachbarn, ist sie im Faden bestellt (Karte hydro-faden): die
                // Zelle wartet in der Schlange
                if (this._ensureHydroTilesAround((g[0] + 0.5) * C, (g[1] + 0.5) * C, R)) {
                    U.kachel++;
                    continue;
                }
                flug.add(liste[b][1]);
                zellen.push(g[0], g[1]);
                gs.push(g);
            }
            if (!zellen.length) continue;
            // der Nerv des Rangs (`waldRangHaelt`): ein Auftrag mit einer Zelle eines wartenden Chunks im Blick reist im Blick
            const grund = AnazhRealm.waldRangHaelt(
                liste[a][0],
                aus,
                liste.slice(a, bis).some((l) => l[3])
            );
            if (grund && this._waldRangRiss !== grund)
                this._bruchMelden(`WALD: ${grund} — Täter: stamm/vegetation-wiese.js (_waldPlanListe, der Rang der Schlange)`, new Error("wald-rang")); // prettier-ignore
            this._waldRangRiss = grund;
            const nr = ++U.nr;
            U.auftraege.set(nr, performance.now());
            U.zellen.set(nr, gs);
            U.rang.set(nr, liste[a][0]);
            this._voxelWorkerWaldDarts(new Int32Array(zellen), seedInt, extras, liste[a][0], stand, nr).then(
                (r) => (this._waldReiheZeuge(U, nr, r), this._waldDartsAn(memo, zellen, r, erd)),
                (e) => {
                    this._waldReiheZeuge(U, nr, null);
                    this._waldDartsAn(memo, zellen, null, erd); // die Zellen bleiben in der Schlange, der Takt schickt neu
                    this._bruchMelden(
                        "WALD: der Faden rechnete die Darts nicht — " + (e && e.message ? e.message : e),
                        e
                    );
                }
            );
        }
    }

    // Die Zeile der Uhr des Fadens für den Halter der Pflanzung: Aufträge im Flug (der älteste seit s) und die Zellen, die auf ihre
    // Kachel warten (`_waldFadenSchicken`) — leer, wenn nichts davon steht
    _waldUhrZeile() {
        const U = this._waldUhr;
        if (!U) return "";
        let alt = Infinity;
        for (const t of U.auftraege.values()) if (t < alt) alt = t;
        const z = [];
        if (U.auftraege.size)
            z.push(`Aufträge im Flug ${U.auftraege.size}, ältester ${((performance.now() - alt) / 1000).toFixed(1)} s`);
        if (U.kachel) z.push(`${U.kachel} Zellen warten auf ihre Kachel`);
        return z.join(", ");
    }

    // DER RANG IM FLUG GILT DEM JETZT (A16b, Cesium 2019 „Faster 3D Tiles“: die Priorität jeder Anfrage im Flug fällt je Bild neu,
    // was den Blick verließ, fällt zurück): springt die Basis des Rangs (`waldRangBasis`: Ort auf 4 Zellen, unter dem Blick der
    // Ankunft auch die Gier auf 30°), rechnet der Main den Rang jedes Auftrags im Flug neu — das kleinste `waldZellRang` seiner
    // Zellen — und reicht ihn dem Wald-Faden (`wald-rang`). Bis hier rechnete der Faden mit dem Rang vom Senden: am kalten Sprung
    // 1640 −820 (OMEN 15.12., 837 m) warteten 1 052 Zellen im Blick hinter 4 587 im Flug vom alten Ort, der Vorhang fiel am Deckel.
    _waldNeuReihen(U) {
        const p = this.state.playerMesh && this.state.playerMesh.position;
        if (!p || !U.zellen.size) return;
        const C = AnazhRealm.FOREST.cell;
        // die Hälfte des Blicks im Rang (`_blickRang`) gilt bis zum ersten Weltbild und unter dem Vorhang des Sprungs
        const blick = !this.state._weltbildDa || !!this._sprungVorhang;
        const s = AnazhRealm.waldRangBasis(blick, p.x, p.z, this.state.yaw, 4 * C);
        if (s === U.schluessel) return;
        U.schluessel = s;
        const f = this._nebenFaden("wald");
        if (!f) return;
        const nr = new Int32Array(U.zellen.size);
        const rang = new Float64Array(U.zellen.size);
        const halter = new Map();
        let i = 0;
        for (const [n, gs] of U.zellen) {
            let r = Infinity;
            for (const g of gs) {
                const [x, z] = [(g[0] + 0.5) * C, (g[1] + 0.5) * C];
                let h = Infinity;
                if (g[2]) {
                    h = halter.get(g[2]);
                    if (h === undefined) halter.set(g[2], (h = this._waldHalterBlick(g[2])));
                }
                r = Math.min(r, AnazhRealm.waldZellRang(this._spielerD2(x, z), this._blickRang(x, z), h));
            }
            U.rang.set(n, r);
            nr[i] = n;
            rang[i++] = r;
        }
        U.basis++;
        f.worker.postMessage({ type: "wald-rang", nr, rang, basis: U.basis }, [nr.buffer, rang.buffer]);
    }

    // Der Zeuge der Reihe (A16b, `waldReiheHaelt`): eine Antwort des Fadens, der die Basis des Jetzt kannte, trägt den Rang des
    // Jetzt — sonst rechnete er mit dem Rang vom Senden, und der Schirm wartet hinter dem alten Ort. O(1) an der Antwort.
    _waldReiheZeuge(U, nr, r) {
        const jetzt = U.rang.get(nr);
        U.auftraege.delete(nr);
        U.zellen.delete(nr);
        U.rang.delete(nr);
        if (!r) return;
        const grund = AnazhRealm.waldReiheHaelt(r.rang, jetzt, r.basis, U.basis);
        if (grund && this._waldReiheRiss !== grund)
            this._bruchMelden(`WALD: ${grund} — Täter: voxel-worker.js (wald-rang) / stamm/vegetation-wiese.js (_waldNeuReihen)`, new Error("wald-reihe")); // prettier-ignore
        this._waldReiheRiss = grund;
    }

    // Der Bestand des Fadens ins Gedächtnis seines Stands: ein gewechselter Stand verwirft ihn, ein Erdbau seit dem Auftrag
    // (`_erdbauStand`, K69: der Faden rechnete am alten Grund) nur die Zellen in seinem Kasten (`_erdbauFielSeit`) — sie bleiben
    // in der Schlange, ein neuer Auftrag rechnet sie; eine inzwischen gerechnete Zelle behält ihre Darts (die Gedächtnisse je
    // Feld merken die Objekte). Bis w13-dorf-strom verwarf jeder Erdbau der Welt jede Lieferung im Flug (Fahrt-Probe dorf: 10
    // Lieferungen, 474 Zellen, auch im Kegel). Die Schranke des Gedächtnisses greift VOR der Lieferung, nie mitten in ihr
    // (Prüfung K60-3-1). Was seit dem letzten Takt bestellt wurde oder verworfen zurückblieb, reist mit dieser Ankunft.
    _waldDartsAn(memo, zellen, r, erd) {
        if (this._waldFlugVon === memo)
            for (let i = 0; i < zellen.length; i += 2) this._waldFlug.delete(zellen[i] + "," + zellen[i + 1]);
        const Q = this._waldPlanSchlange;
        let n = 0;
        const fiel = this._erdbauFielSeit(erd);
        if (r && this._forestDartMemo === memo && fiel !== true) {
            this._forestDartRaum(memo, zellen.length / 2);
            const alle = this._waldDartsEntpacken(r, zellen.length / 2);
            for (let i = 0; i < alle.length; i++) {
                if (fiel && fiel(zellen[i * 2], zellen[i * 2 + 1])) continue;
                const k = zellen[i * 2] + "," + zellen[i * 2 + 1];
                if (!memo.has(k)) memo.set(k, alle[i]);
                if (Q) Q.delete(k);
                n++;
            }
        }
        if (n > 0) this._waldPlanGeplant(performance.now());
        if (Q && Q.size && this._waldFadenLebt() && this._forestGesetzWahr())
            this._waldFadenSchicken(this._forestSeedInt());
    }

    // Was fiel seit dem Stand `erd` des Erdbaus (`_erdbauStand`)? null: kein Erdbau; sonst (gx, gz) → ob die Wald-Zelle in den Zeilen
    // eines Falls liegt (`_erdbauFaelle`, je gz die Spannen); true, wenn ein Erdbau ohne Kasten fiel (der Boden-Umzug) oder das
    // Gedächtnis der Fälle nicht so weit reicht — dann gilt keine Zelle.
    _erdbauFielSeit(erd) {
        const jetzt = this._erdbauStand | 0;
        if (jetzt === erd) return null;
        const F = (this._erdbauFaelle || []).filter((f) => f[0] > erd && f[0] <= jetzt);
        if (F.length !== jetzt - erd) return true;
        return (gx, gz) =>
            F.some((f) => {
                const l = f[1].get(gz);
                return !!l && l.some(([a, b]) => gx >= a && gx <= b);
            });
    }

    // Die gepackten Darts des Fadens (je Zelle `anzahl`, je Dart 13 Werte, die Arten als Tafel) → je Zelle die Darts, wie
    // `_forestCellDarts` sie gibt (gate:worker-dichte Teil W vergleicht sie Wort für Wort); der zwölfte der Schluss des Bestands
    // (phyto-core `forestSchluss`), der dreizehnte die Schicht (`forestSchicht`: 1 das Dach, sonst `alter` des Unterstands).
    _waldDartsEntpacken(r, zellenZahl) {
        const w = r.werte;
        const alle = [];
        let j = 0;
        for (let i = 0; i < zellenZahl; i++) {
            const out = [];
            for (let m = r.anzahl[i]; m > 0; m--, j += 13) {
                const d = {
                    x: w[j],
                    z: w[j + 1],
                    sp: r.arten[w[j + 2]],
                    s: w[j + 3],
                    T: w[j + 4],
                    prio: w[j + 5],
                    keep: w[j + 6],
                    totRoll: w[j + 7],
                    rotY: w[j + 8],
                    seed: w[j + 9],
                    surfaceY: Number.isNaN(w[j + 10]) ? null : w[j + 10],
                    schluss: w[j + 11],
                };
                if (w[j + 12] < 1) d.alter = w[j + 12];
                out.push(d);
            }
            alle.push(out);
        }
        return alle;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_vegetation_wiese]);

// ===== ATLAS · Vegetation/wiese — Außen-Konstanten =====
// Bekannte place.mode-Werte (Wörterbuch v1): `_placePolicyFor` liest fail-closed — ein unbekannter
// mode platziert nicht ("none"), crasht nicht (must-ignore). site hat noch keinen Worldgen-Kanal
// (`_placeDispatch` → null); settlement = spawnSettlement + Worldgen-Konsument `_tickAutoSettlement`.
AnazhRealm.PLACE_MODES = Object.freeze({ none: 1, hand: 1, scatter: 1, forest: 1, site: 1, settlement: 1 });

AnazhRealm.FORAGE = Object.freeze({
    reach: 6, // m — Pflueck-Reichweite (das Nachwachsen ist die Heilung der Tat, `TAT_NARBE`)
});

// DAS WUCHS-GESETZ (`_wuchsAt`, stoffe.K5): das Wasser des Bodens ohne Fluss und See (der Regen allein) im Maß des nassen
// Ufers. Gesetzt gegen feld.K4: an der Mess-Wiese (Feuchte 0) heilt die Narbe eines gefällten Baums in der Lichtung binnen
// der 36 Stunden ihrer Linse zur Hälfte (Wuchs ≥ 0,65; bis stoffe.K5 trug das Rauschen `lebendig` dort 0,72–0,92).
// DER NÄHRSTOFF (stoffe.K5#2, `_naehrstoffAt`) wirkt nach Monod mit der Halbsättigung `naehrK` (ein halbierter Boden wächst mit
// 0,86, ein leerer nicht) bis zur Decke des Bodens (phyto-core `BODEN_STOFF_GESETZ.decke`: die Asche düngt).
AnazhRealm.WUCHS = Object.freeze({ wasserBasis: 0.75, naehrK: 0.2 });
// DIE SUKZESSION NACH DEM BRAND (stoffe.K5#2, `_sukzession`): die Rampen im Rest der Narbe — die Asche liegt bis 0,08 und ist
// bei 0,3 nachgegrünt (das Gras der Nah-Wiese), der Busch der Nah-Streu wächst von 0,3 bis 0,6, der Wald von 0,6 bis zur
// Heilung (sein Jungwuchs, `_baumAlter`); der Stumpf eines gefällten Baums treibt ab `stubben[0]` seinen Sämling. Gezählt in
// `stufen` Schritten je Rampe, der Jungwuchs in den Stufen seiner Gestalt: `jugend` sind die Alter, in denen er wächst
// (phyto-core `treeParams(…, alter)`, je Alter EIN Körper und EINE Karte je Art und Gestalt), gewachsen ist er bei der Heilung.
// Die erste Stufe einer frischen Tat malt der Nachwuchs bis `malMs` je Bild (mindestens eine Tat).
// DIE KAPPE DER JUGEND (w13-jung-gestalt): der Jungwuchs wächst als EINE Kohorte im Maß seiner Art — seine Größe ist `alter` ×
// höchstens `kappe` × die Größe 1 der Art (`hoeheM`, `_waldDartSetzen`); das Übermaß des Überhälters (`forestTreeSize` bis 1,95)
// ist Alter, kein Wuchs: er trägt es erst gewachsen. Bis w13 stand der Jungwuchs eines Überhälters der Stufe 0,7 mit 35,5 m
// (Tanne, Größe 1,95) über seiner Kohorte (typisch 16,9 m) und jedem gewachsenen Bestandsbaum (24,2 m): die Riesenhalme der Narbe.
// DIE ZEIT DES TOTHOLZES (leben.oeko.zerfall#3, `_totholzZeit`): die Liegezeit bis zur Klasse 5 in `stufen` Schritten — je Schritt
// EIN Körper je Gestalt (~½ Klasse), ein Körper baut nur beim Sprung neu.
AnazhRealm.TOTHOLZ_ZEIT = Object.freeze({ stufen: 8 });
AnazhRealm.SUKZESSION = Object.freeze({
    kappe: 1,
    malMs: 1,
    stubben: Object.freeze([0.25, 1]),
    stufen: 8,
    jugend: Object.freeze([0.06, 0.18, 0.4, 0.7]),
});
// DIE STUFEN DES WALDS IN DER BRAND-NARBE: kein Baum, die Gestalten `jugend`, der gewachsene Wald — die Reife des Gesetzes
// (phyto-wald `zeit().reife`) steht auf der nächsten (`_jugendStufe`), die Grenzen sind ihre Mitten (`zeitGrenzen`).
AnazhRealm._jugendStufen = function () {
    return this._jugendStufenL || (this._jugendStufenL = Object.freeze([0, ...this.SUKZESSION.jugend, 1]));
};
AnazhRealm._jugendStufe = function (v) {
    let b = 0;
    for (const s of this._jugendStufen()) if (Math.abs(s - v) < Math.abs(b - v)) b = s;
    return b;
};

// IRON-BANDS: vertikale Eisenadern in tiefen Berg-Regionen (Ridge-Noise `1−|noise|`², unrotiert →
// vertikale Linien-Cluster). EISEN ersetzt STEIN in der Tiefe, wo der Aderwert hoch ist UND genug
// dichte besteht (nie in Erde/Lava). Sichtbar als dunklere Tönung; härtere Eisen-Werkzeuge.
AnazhRealm.IRON_BANDS = Object.freeze({
    // Tiefe, ab der Eisen-Adern auftreten können (tief im R des Bodenprofils, gelaende-core
    // `BODEN_PROFIL.cvM` — Iron-Bands sind eine Subschicht des Fels).
    minDepth: 24,
    // Ridge-Schwelle: nur an Punkten mit Aderwert > threshold wird stein
    // → eisen umgewandelt. Erst-Wurf 0.7 → ~5-10 % der tiefen Stein-Region.
    threshold: 0.7,
    // Dichte-Floor: kein Eisen in nicht-stein-dominierten Regionen.
    dichteFloor: 0.4,
    // Skala der Ridge-Adern (Noise-Frequenz). 1/180 = ~180 m Adern-Wellenlänge,
    // genug für sichtbare aber nicht überall-präsente Linien.
    scale: 1 / 180,
});
// Platzierungs-Dichte: der Wald ist dicht, wo feucht+flach+niedrig, licht auf Hang+Höhe; alle Achsen
// mittelwert-nah (Gesamt-Baumzahl bleibt, die Verteilung wird Ökologie). Gelesen von
// `_placementStandAt` + `_placementDensityFactor` (EINE Quelle für Bäume + Unterwuchs).
AnazhRealm.PLACEMENT_DENSITY = Object.freeze({
    forestFreq: 0.006, // λ~170 m Wald-Stand (wie der Baum-Klump-Leser _clumpAt 0.006)
    meadowFreq: 0.025, // λ~40 m Unterwuchs: Dickicht ↔ magere Stelle
    clumpAmp: 1.6, // Stand-Amplitude (mittelwert-neutral um 1)
    clumpLo: 0.25, // offenes Land (Lichtung)
    clumpHi: 2.6, // geschlossener Wald-Kern
    slopeLo: 0.35, // ≤ so flach = voll (Wiese/Niederung); die Vorlagen-Flach-Präferenz
    slopeHi: 1.1, // ab so steil (|∇h|, AnazhRealm-Skala) = kahle Felswand
    wetBase: 0.7, // trockener Grund → licht
    wetGain: 0.9, // nass (moW→1) → ×1.6 (die Vorlagen-moW>0.8-Verdichtung)
    highAmp: 0.75, // Höhen-Lichtung-Stärke
    highLo: 12, // ab so hoch über Terrain-Basis beginnt das Lichten
    highHi: 45, // ab so hoch = kahler Grat (nur Rest-Dichte ×0.25)
});

// UNTERWUCHS: `canopyK` ist die EINE Dämpfung des Bodenlichts unter Kronen, L = exp(−canopyK · Deckung) (das Labor-
// Gesetz phytogenesis `canopyLight`). Das Licht der STEHENDEN Kronen (`_bodenLichtFeld`: je Krone des Registers
// exp(−d² / (kronenSigma · r)²) bis q < kronenQMax, wie das Labor) lesen Nah-Wiese und Nah-Streu; dasselbe Licht am Plan
// des Walds (`_waldLichtFeld`) liest der Strauch-Teppich, der mit dem Wald gepflanzt wird — der Saum vor dem Trauf.
// saumZellen: so viele Wald-Zellen um seinen Chunk liest der Teppich (2 × 12 m: die Reichweite des Schattens 2,82 Kronen-
// Radien einer Krone bis 8,5 m); der Pflanz-Gang wartet auf ihren Plan.
// canopyK ist eine FUNKTION des Bestands (C225): ein geschlossenes Dach (Kronen-Deckung 1) summiert im Gauß-Leser die Deckung
// σ² (∫e^(−d²/(σr)²) = π(σr)²), also trägt eine Einheit Deckung k·LAI/σ² — Monsi & Saeki 1953 I/I0 = e^(−k·LAI), k 0,45, LAI des
// Buchen-Altbestands 6,19 (Bréda 2003, der Kern des Entwurfs `DICHTE.derive` am Rezept `DICHTE.standard()`) → canopyK 2,11,
// Licht am Boden 6,2 % (Ellenberg 2–5 %)
const _dach = { k: 0 };
AnazhRealm._dachK = (P, sigma) => {
    const d = P.DICHTE.derive(P.DICHTE.standard());
    return (d.art.kExt * d.lai) / (sigma * sigma);
};
// DER NERV DES DACHS: der Bestand hält Reineke und Monsi & Saeki (`dichteHaelt`) und das Licht unter geschlossenem Dach im
// Leser (e^(−canopyK·σ²)) ist das Licht des Kerns e^(−k·LAI) — null, sonst der Grund
AnazhRealm._dachHaelt = (P, U) => {
    const d = P.DICHTE.derive(P.DICHTE.standard());
    const kern = P.dichteHaelt(d);
    if (kern) return kern;
    const licht = Math.exp(-d.art.kExt * d.lai);
    const L = Math.exp(-U.canopyK * U.kronenSigma * U.kronenSigma);
    return Math.abs(L - licht) > 1e-6
        ? `DACH: Licht unter geschlossenem Dach ${(L * 100).toFixed(1)} % ≠ Kern ${(licht * 100).toFixed(1)} % (canopyK ${U.canopyK.toFixed(3)}, Monsi & Saeki 1953) — Täter: stamm/vegetation-wiese.js (UNDERGROWTH.canopyK)` // prettier-ignore
        : null;
};
AnazhRealm.UNDERGROWTH = Object.freeze({
    get canopyK() {
        return _dach.k || (_dach.k = AnazhRealm._dachK(globalThis.__phytoCore, this.kronenSigma));
    }, // exp(-Deckung·canopyK): Dach-Dämpfung des Bodenlichts (1=Lichtung, 6,2 % unter geschlossenem Dach)
    kronenSigma: 1.15, // der Schatten einer Krone: Gauß-Breite in Kronen-Radien (Labor `cr = T · 1,15`)
    kronenQMax: 6, // bis q = d² / (σ·r)² < 6 wirft eine Krone Schatten (Labor) — Reichweite 2,82 Kronen-Radien
    saumZellen: 2,
});

// Wald-Generator (unten, Vorlage `plantForest`): variabel-radius Poisson-Disc mit
// Kronen-Schüchternheit + Arten-Nische. `crown` = Radius der gewachsenen Krone (m) bei Größe 1; `pack` = Zentren
// ≥ pack·(Ti+Tj); `dartsPerCell` = Kandidaten je Zelle; `slope*` = Boden-Grundierung für Klippen.
// Gelesen NUR von `_forestCellDarts`/`_forestPlantChunk`.
// Zell-Raster `cell` (Kronen-Schüchternheit liest ±2 Zellen) und Packung `pack` (echte Lichtkonkurrenz, kein
// Ineinanderwachsen) sind das Pflanz-Gesetz des Kerns (phyto-core FOREST_PACK) — EINE Quelle für Labor-Wald und Welt-Wald.
AnazhRealm._waldPack = function (k) {
    const FP = globalThis.__phytoCore && globalThis.__phytoCore.FOREST_PACK;
    if (!FP || !Number.isFinite(FP[k]))
        throw new Error("phyto-core fehlt: FOREST_PACK." + k + " (das Pflanz-Gesetz des Walds)");
    return FP[k];
};
AnazhRealm.FOREST = Object.freeze({
    cell: AnazhRealm._waldPack("cell"),
    pack: AnazhRealm._waldPack("pack"),
    // 36 Darts/Zelle (0.25/m²) sättigen den dichten Kern (~15 Born-Kandidaten/Zelle = die
    // Sättigungs-Schwelle); der Überschuss stirbt an der Kronen-Schüchternheit. 48 kostete +30 %
    // Plant-Zeit für +1 % Bäume. Die Dart-Generierung (Terrain-Gates) dominiert — getragen vom
    // Zell-Memo in `_forestCellDarts`.
    dartsPerCell: 36, // Kandidaten-Darts/Zelle (Poisson-Sättigung im dichten Kern, Vorlage ~55)
    slopeLo: 0.35, // ≤ so flach (|∇h|) = voller Grund; die AnazhRealm-Boden-Tauglichkeit
    slopeHi: 1.25, // ab so steil = kahle Felswand (kein Baum)
    dryScale: 40, // Höhen-Trockenheit relH/dryScale (Vorlage e/18 → AnazhRealm-Höhen-Skala)
    standFreq: AnazhRealm.PLACEMENT_DENSITY.forestFreq, // der Stand des Bestands im Faden (`_placementStandAt`, phyto-core bestand)
    // DIE EINE Kronen-Tafel des Pflanz-Gesetzes (T2): phyto-core FOREST_PACK.crown (die gewachsene Krone je Art) unter den
    // Wirts-Namen (FOREST_SPECIES.labToHost, eine Auto-Art des Buchs unter dem Präfix ihrer Art) — kein zweiter Wert hier.
    crown: (() => {
        const core = globalThis.__phytoCore;
        if (!core || !core.FOREST_PACK)
            throw new Error("phyto-core fehlt: FOREST_PACK.crown (die Kronen-Tafel des Walds)");
        const out = {};
        for (const [id, r] of Object.entries(core.FOREST_PACK.crown))
            out[core.FOREST_SPECIES.labToHost[id] || AnazhRealm.KIND_POLICY.tree.prefix + id] = r;
        return Object.freeze(out);
    })(),
});
// Slope-Schwellen des Gras-Gates: voll bis `lo` (≈35°), weg bis `hi` (≈52°), sanfter Übergang.
// `hi` < rock-`SCATTER.slopeMax` (1.45) → Wiese → Mischhang → Geröll → Fels auf DERSELBEN
// `_slopeAt`-Achse.
AnazhRealm.GRASS_SLOPE = Object.freeze({ lo: 0.7, hi: 1.3 });
// Der Rand der Stand-Wache (m, `_standRuht`): erst wenn Spieler oder Auge so weit vom Anker eines Fege-Takts weg sind,
// gilt sein Ort als neu und er geht wieder. Das Zittern der Physik im Stand (gemessen 07.10., Mess-Wiese: bis 5 mm je
// Takt, nur in der Höhe) weckt nichts; die Stufen-Wahlen tragen eine Hysterese von Metern, die Nah-Streu ihre Armlänge
// mit 0,75 m Austritts-Rand. Der Cull urteilt erst ab der Mesh-Zone (Cull-Radius 100–150 m) und am Karten-Horizont
// (Totband 16 m): ihm genügt ein Meter (`STAND_RAND_FERN_M`) — beim Gehen geht er viermal seltener.
AnazhRealm.STAND_RAND_M = 0.25;
// DER WALD PLANT IM TAKT (K69, `_waldPlanSteht` · `_tickWaldPlan`): die Gestalt eines Baums liest den Bestand der Wald-Zellen
// bis ±`reich` um seine Zelle (der Freistand ±4); der Bestand jeder Zelle trägt sein Urteil (die geborenen Darts der Zellen
// ±`urteil` = phyto-core `FOREST_URTEIL_REICH`: das Dach ±2 der Reihe `FOREST_URTEIL_REIHE`, der Schirm des Unterstands ±1
// darüber, w16-wald-innen — die Kacheln dieser Nachbarn stehen vor jeder Bestellung). Ohne
// Wald-Faden plant der Takt frische Zellen höchstens `ms` lang, mit ihm reist jede bestellte Zelle sofort, in Aufträgen von
// `faden` Zellen, alle im Flug (`_waldFadenSchicken`). Bis w4-b-pflanzen las die Gestalt ±6 (das Urteil im Haupt-Faden).
AnazhRealm.WALD_PLAN = Object.freeze({
    reich: 4,
    urteil: globalThis.__phytoCore.FOREST_URTEIL_REICH,
    ms: 3,
    faden: 64,
    zellen: 8192,
    // so viele Fälle des Erdbaus (`_erdbauFaelle`) kennt das Gedächtnis der Lieferungen im Flug (`_erdbauFielSeit`)
    faelle: 64,
    // so viele Zellen trägt das Gedächtnis der geborenen Darts (`_forestGeborenKarte`, im Faden `waldGeboren`), darüber fallen
    // die ältesten (`_waldGeborenRaum`)
    geboren: 16384,
});
// DER RANG GILT DEM JETZT (B1c, Cesium 2019 „Faster 3D Tiles“: Rang nach Blick-Mitte, was den Blick verließ, fällt zurück —
// die Szene steht in der halben Zeit): eine Zelle der Schlange trägt den Abstand d2 und den kleineren Blick-Schlüssel aus ihrer
// Mitte und dem Chunk, der auf sie wartet (`blickHalter`, ERSTER_BLICK.ausserD2 außer Blick, Infinity ohne Halter) — die
// Rand-Zelle eines Pflanz-Chunks im Blick geht mit ihm vor. Bis B1c rang sie allein aus ihrer Mitte: am Rand des Schirms lag
// sie außer Blick, und der Chunk im Blick wartete hinter jeder Zelle des Blicks (OMEN, Sprung nach −1168 −652: Pflanz-Gang 16
// Chunks bis 21 s). → der Rang (kleiner = früher).
AnazhRealm.waldZellRang = function (d2, blickZelle, blickHalter) {
    return d2 + Math.min(blickZelle, blickHalter);
};
// DER NERV DES RANGS (B1c): ein Auftrag an den Wald-Faden, der eine Zelle eines wartenden Chunks im Blick trägt, reist mit dem
// Rang des Blicks (< ausserD2) — sonst rechnet ihn der Faden nach jeder Zelle des Blicks, und der Chunk im Schirm steht leer.
// → "" (hält) oder der Grund.
AnazhRealm.waldRangHaelt = function (rang, ausserD2, halterImBlick) {
    return halterImBlick && !(rang < ausserD2)
        ? `ein Auftrag mit Zellen eines Pflanz-Chunks im Blick reist mit Rang ${rang} ≥ ${ausserD2} (außer Blick)`
        : "";
};
if (
    AnazhRealm.waldZellRang(9, 1e12, 0) !== 9 ||
    AnazhRealm.waldZellRang(9, 1e12, Infinity) !== 9 + 1e12 ||
    !AnazhRealm.waldRangHaelt(1e12 + 9, 1e12, true) ||
    AnazhRealm.waldRangHaelt(9, 1e12, true) ||
    AnazhRealm.waldRangHaelt(1e12 + 9, 1e12, false)
)
    throw new Error("vegetation-wiese: der Selbsttest des Wald-Rangs (waldZellRang/waldRangHaelt) bricht");
// DIE BASIS DES RANGS (A16b): der Ort auf `schrittM` und — nur solange der Rang die Hälfte des Blicks trägt — die Gier auf 30°;
// springt sie, reiht der Main die Aufträge im Flug neu (`_waldNeuReihen`). → der Schlüssel
AnazhRealm.waldRangBasis = function (nurBlick, x, z, gier, schrittM) {
    const g = nurBlick && Number.isFinite(gier) ? Math.round(gier / (Math.PI / 6)) : 0;
    return `${nurBlick ? 1 : 0}|${Math.round(x / schrittM)}|${Math.round(z / schrittM)}|${g}`;
};
// DER NERV DER REIHE (A16b): kannte der Faden die Basis des Jetzt (`basisFaden` = `basisJetzt`), wählte er den Auftrag mit dem
// Rang des Jetzt — sonst rechnete er mit dem Rang vom Senden (der Bruch vor A16b). → "" (hält) oder der Grund.
AnazhRealm.waldReiheHaelt = function (rangFaden, rangJetzt, basisFaden, basisJetzt) {
    return basisFaden === basisJetzt && Number.isFinite(rangJetzt) && rangFaden !== rangJetzt
        ? `der Wald-Faden wählte einen Auftrag mit Rang ${rangFaden} statt dem Rang des Jetzt ${rangJetzt} (Basis ${basisJetzt})`
        : "";
};
if (
    AnazhRealm.waldReiheHaelt(5, 5, 2, 2) ||
    !AnazhRealm.waldReiheHaelt(5, 1e12 + 9, 2, 2) ||
    AnazhRealm.waldReiheHaelt(5, 1e12 + 9, 1, 2) ||
    AnazhRealm.waldRangBasis(true, 0, 0, 0, 48) === AnazhRealm.waldRangBasis(true, 0, 0, Math.PI, 48) ||
    AnazhRealm.waldRangBasis(false, 0, 0, 0, 48) !== AnazhRealm.waldRangBasis(false, 0, 0, Math.PI, 48) ||
    AnazhRealm.waldRangBasis(false, 0, 0, 0, 48) === AnazhRealm.waldRangBasis(false, 837, 0, 0, 48)
)
    throw new Error("vegetation-wiese: der Selbsttest der Reihe des Walds (waldReiheHaelt/waldRangBasis) bricht");
// DER NERV DER STANGE (A139, Zeuge): Thomas et al. 1979 (USDA Handb. 553, Snag-Klasse 3–4): der Brand-Stamm nach Jahren ist kahl
// (Ast-Rest `totAst` < 1: der Schaft allein, keine Wurzel über dem Boden) und steht aufrecht (`trop` ≤ 0) — sonst bauen Äste,
// Wurzel-Teller und Bogen die Tentakel. → "" (hält) oder der Grund.
AnazhRealm.brandStangeHaelt = function (st) {
    if (!st) return "die Stange des Brands fehlt";
    if (!((st.totAst ?? 1) < 1)) return `die Stange trägt Ast-Rest ${st.totAst ?? 1} (Soll < 1: kahl, ohne Wurzel)`;
    if (!((st.trop ?? 0) <= 0)) return `die Stange neigt sich mit trop ${st.trop} (Soll ≤ 0: aufrecht)`;
    // Thomas et al. 1979, Klasse 1–2: im ersten Jahrzehnt bricht nur der Wipfel (Bruch ≥ 0,8 der Höhe des Bestands)
    if (!((st.totBruch ?? 0) >= 0.8))
        return `die Stange bricht bei ${st.totBruch ?? "dem Wurf 0,42–0,68"} (Soll ≥ 0,8: nur der Wipfel)`;
    return "";
};
if (
    AnazhRealm.brandStangeHaelt({ crownBase: 0.7, trop: -0.5, totAst: 0, totBruch: 0.9 }) ||
    !AnazhRealm.brandStangeHaelt({ crownBase: 0.7, trop: -0.5, totBruch: 0.9 }) || // Mutante „Stange mit Ästen“
    !AnazhRealm.brandStangeHaelt({ crownBase: 0.7, trop: 0.4, totAst: 0, totBruch: 0.9 }) ||
    !AnazhRealm.brandStangeHaelt({ crownBase: 0.7, trop: -0.5, totAst: 0 }) // Mutante „Stumpf statt Stange“
)
    throw new Error("vegetation-wiese: der Selbsttest der Stange des Brands (brandStangeHaelt) bricht");
// DIE SCHRANKE DER GEBORENEN (w14-strom-tempo): trägt `karte` mehr als `cap` Zellen, fallen die ältesten (die Reihe der Map ist
// die Reihe der Geburt — die Fahrt ließ sie hinter sich) bis auf drei Viertel; der Plan um den Spieler bleibt. Der Wald-Faden
// trägt dieselbe Schranke (voxel-worker `geborenRaum`). Bis w14-strom-tempo fiel das ganze Gedächtnis. → die Zahl der gefallenen.
AnazhRealm._waldGeborenRaum = function (karte, cap) {
    if (karte.size <= cap) return 0;
    const weg = karte.size - ((cap * 3) >> 2);
    let n = 0;
    for (const k of karte.keys()) {
        if (n >= weg) break;
        karte.delete(k);
        n++;
    }
    return n;
};
