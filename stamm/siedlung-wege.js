class AnazhRealm_siedlung_wege {
    // ===== ATLAS · Siedlung/wege — Wege-Karte · Kronen-Streu · Fluss-Karte · Boden-Decke · Tritt-Fläche · Zaun und Mauer =====
    // ═══ DIE WEGE-KARTE (V18.530): Siedlungs-Wege sind BODEN, kein Bauwerk ═══
    // Befund 04.10. (Blick-Tour 1-nord · 3-markt · 4-west, echte GPU): Straßen, Feldwege, Platz und Äcker lagen als
    // flache Box-Streifen (0,14 m) auf der Gesetz-Höhe — der sichtbare Boden (Surface-Nets, ±0,2 m) schnitt sie:
    // harte Kanten, schwarze Linien zwischen den gekippten Segmenten (die Stirnflächen des nächsten Streifens),
    // Gras stach durch, am Ring-Rand schwebten sie über der Leere. Jetzt trägt der Boden den Weg: eine welt-
    // verankerte Karte um den Spieler (R = getretene Erde, G = Acker), weich gerändert aus dem Kapsel-/Kasten-
    // Abstand, gelesen vom Boden-Shader (`_terrainGeologyAlbedo`: die Pfad-Erde der Boden-Palette, nur auf
    // Begehbarem) und von der Wiese (`_pfadFeldAt`: kein Halm auf dem Weg) — DIESELBEN Bytes sind GPU-Textur
    // und CPU-Leser. Die Formen (Segmente, Plätze, Äcker) bleiben je Siedlung gemerkt; ein Fenster-Umzug malt neu.
    // DIE CLIPMAP (Integration 05.10.): EIN Fenster von 512 m sicherte mit dem Umzug ab 128 m nur ~120 m — zwischen
    // 120 m und der Ring-Kante (194 m) fielen Wege weg und poppten beim Umzug (der alte Pool zeichnete jede Siedlung).
    // Zwei Stufen (`WEGE_KARTE.stufen`): NAH 0,5-m-Texel bis 208 m, FERN 2-m-Texel bis 768 m (der größte Chunk-Ring
    // reicht 540 m); Boden-Shader und CPU-Leser wählen dieselbe Stufe nach derselben Grenze (`_wegeStufeNah`).
    _wegeKarteEnsure() {
        const st = this.state;
        if (st.wegeKarte) return st.wegeKarte;
        if (typeof THREE === "undefined") return null;
        const W = AnazhRealm.WEGE_KARTE;
        const TSL = THREE.TSL;
        // DIE SCHICHTEN EINER KARTE (Karte W2, 16.10.): Wege, Kronen-Streu und Flüsse tragen je Art EINE Array-Textur, die
        // Schicht ist die Stufe (nah 0, fern 1) — jede Stufe trägt dasselbe Raster (nah 512 m / 0,5 m = fern 2048 m / 2 m).
        // Bis 16.10. band jede Stufe eigene Texturen: der Naht-Stoff des Fern-Rings zählte 17 Sampler und linkte auf WebGL2
        // (16 Einheiten) nie, der Rückfall zeichnete keinen Boden (gate:webgl-probe W6). `daten` jeder Stufe ist die Sicht
        // auf ihre Schicht (dieselben Bytes für GPU und CPU-Leser); ein Upload trägt nur die Schicht (`_wegeSchichtHoch`).
        const raster = (texelM) => {
            const n = W.stufen.map((S, si) => Math.round(S.fensterM / texelM[si]));
            if (n.some((x) => x !== n[0]))
                throw new Error(`Wege-Karte: die Stufen tragen verschiedene Raster (${n.join(" ≠ ")}) — EINE Array-Textur trägt eines`); // prettier-ignore
            return n[0];
        };
        // `nul`: das Byte der leeren Karte — die Wege-Karte trägt je Kanal zwei Belage mit Vorzeichen um `WEGE_KARTE.null`
        // (`WEGE_KARTE.belag`, nie snorm wie im Rausch-Atlas: r184 legt jede Daten-Textur auch als Render-Ziel an, rg8snorm ist
        // das nur mit texture-formats-tier1 — swiftshader fehlt es, die Textur wäre ungültig und der Boden-Stoff bände nichts)
        const karte = (n, kanaele, format, name, nul = 0, schichten = W.stufen.length) => {
            const tex = new THREE.DataArrayTexture(
                new Uint8Array(n * n * kanaele * schichten).fill(nul),
                n,
                n,
                schichten
            );
            tex.format = format;
            tex.type = THREE.UnsignedByteType;
            tex.name = name;
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.wrapS = THREE.ClampToEdgeWrapping;
            tex.wrapT = THREE.ClampToEdgeWrapping;
            tex.generateMipmaps = false;
            tex.needsUpdate = true;
            return { tex, schicht: (si) => tex.image.data.subarray(si * n * n * kanaele, (si + 1) * n * n * kanaele) };
        };
        const N = raster(W.stufen.map((S) => S.texelM));
        const kN = raster(AnazhRealm.LAUB_STREU.texelM);
        // DIE ZELGEN DER FLUR (flur S2, `WEGE_KARTE.kanaele`): B und A tragen den Anteil der Zelgen 0 und 1 am Acker (dasselbe
        // Gewicht der Form wie der Acker, um `null` wie jeder Kanal), die Zelge 2 ist der Rest — der Boden-Stoff färbt jeden Acker
        // nach der Rolle seiner Zelge im Jahr (`_zelgenTakt`), im selben Sampler (der Ring-Stoff trägt 16 von 16 Texturen)
        const wege = karte(N, W.kanaele, THREE.RGBAFormat, "wege-karte", W.null);
        // DIE DECKE DES BODENS (stoffe.K2#2, stoffe.K3-2): die Kronen-Karte trägt vier Kanäle derselben Fläche — R die Laubstreu
        // unter den Kronen, G die Asche des Brands (`_ascheMalen`), B die Decke der Lava und A ihre Glut (`_lavaMalen`); EIN
        // Sampler, EIN Abgriff je Stufe im Boden-Stoff. Hinter den Stufen trägt sie eine Schicht im selben Raster: DIE NEIGUNG DES
        // GESETZES für den Fern-Ring (`_fernNeigungTakt`, R/G die Normale x/z) — der Ring-Stoff trägt 16 von 16 Texturen, eine
        // eigene Karte bände er nie (WebGPU 16 je Stufe, WebGL2 16 Einheiten): darum trägt die Lava ihre Kanäle HIER (B/A).
        // Hinter der Neigung je Stufe EINE Schicht des INFLATIONSRISSES (C8, `_lavaFlaeche`): R seine Weite (cm), G die Wärme
        // seiner Wand in der Spanne der Glut, B die Hebung der Decke (2 cm), A der Guss mit Rate — derselbe Sampler
        const streu = karte(kN, 4, THREE.RGBAFormat, "kronen-streu", 0, 2 * W.stufen.length + 1);
        const fluesse = karte(N, 1, THREE.RedFormat, "fluss-karte");
        const stufen = W.stufen.map((S, si) => {
            const daten = wege.schicht(si);
            const tex = wege.tex;
            // DIE KRONEN-STREU dieser Stufe: dasselbe Fenster, dieselbe Mitte (also dasselbe UV), eigenes Raster.
            // `summe` ist die Wahrheit (die ungekappte Summe aller Kronen-Beiträge je Texel — eine Krone fällt exakt
            // heraus), `daten` ihr gekapptes Abbild für die Karte, nachgezogen im Schmutz-Rechteck beim Upload.
            // `asche` ist die Wahrheit des Kanals G (die Asche je Texel, 0…255, gemalt aus den Taten `brand`), `lava` und `glut`
            // die der Kanäle B und A (die Decke der Lava und ihre Glut je Texel, gemalt aus den Taten `lava`).
            const kronen = {
                N: kN,
                summe: new Uint16Array(kN * kN),
                asche: new Uint8Array(kN * kN),
                lava: new Uint8Array(kN * kN),
                glut: new Uint8Array(kN * kN),
                daten: streu.schicht(si),
                tex: streu.tex,
                riss: streu.schicht(W.stufen.length + 1 + si),
                rissSchicht: W.stufen.length + 1 + si,
                schmutz: null,
                upload: 0,
            };
            const U = this._uniformHeimatTeilen({
                mitte: TSL.uniform(new THREE.Vector2(0, 0)),
                groesse: TSL.uniform(S.fensterM),
            });
            // DIE FLUSS-KARTE dieser Stufe (K16, die Naht des Wassers): dasselbe Fenster, dasselbe Raster wie die Wege — je Texel
            // der Anteil, den das Wasser eines Flusses deckt (`_flussKarteMalen`, dieselben Segmente und Breiten wie
            // `_fernFlussDeckung`). Der Fern-Ring liest sie je Fragment (`_flussKarteNode`): ein 4–17 m breiter Fluss
            // trägt seine Kante im Bild statt im Kasten-Mittel seiner Masche (6–24 m).
            const fluss = { daten: fluesse.schicht(si), tex: fluesse.tex, regionen: new Set() };
            return { S, N, schicht: si, daten, tex, kronen, fluss, U, mitteX: 0, mitteZ: 0, zentriert: false };
        });
        // `kronen` ist das Register (Schlüssel → [x, z, Radius, Scheitel, Baum]), `kronenZellen` sein Raum-Index (Zellen
        // `LAUB_STREU.zelleM` → die Kronen darin), `kronenRandMax` der größte Laub-Rand im Register (der Umzug fragt um ihn weiter).
        // `raeumen`: die neuen Flächen, deren schon gewachsene Natur der Takt räumt (`_wegeRaeumen`, K52).
        // DIE ZELGEN IM BODEN-STOFF (flur S2, `_zelgenTakt` setzt sie): `bisM` die Grenze des Körpers (`_ackerBlick` halmM); je Zelge
        // und Stufe des Anteils Farbe und Deckung (`_zelgenUniform`, flur29)
        const zelgen = this._uniformHeimatTeilen({ bisM: TSL.uniform(AnazhRealm.ACKER_KOERPER.nahM) });
        st.wegeKarte = {
            stufen,
            zelgen,
            // die Schicht der Neigung (`_fernNeigungTakt` schreibt sie, `_fernNeigungNormale` liest sie)
            neigung: { N: kN, tex: streu.tex, schicht: W.stufen.length, daten: streu.schicht(W.stufen.length) },
            siedlungen: [],
            raeumen: [],
            kronen: new Map(),
            kronenZellen: new Map(),
            kronenRandMax: 0,
            trittGemalt: new Map(), // je getretene Zelle die Stufe, die die Nah-Stufe trägt (`_tritt`, `_trittMalen`)
            trittOffen: new Set(), // die Zellen, die der Gang der Welt trat und deren Wiese am nächsten Tag neu wächst (`_trittErholen`)
        };
        return st.wegeKarte;
    }

    // Der EINE Upload einer Schicht der Wege-Karten: r184 lädt bei `layerUpdates` nur die genannten Schichten hoch, sonst
    // alle — darum nennt JEDER Schreiber seine, sonst trüge ein fremder Upload im selben Bild nur die fremde Schicht.
    _wegeSchichtHoch(tex, schicht) {
        tex.addLayerUpdate(schicht);
        tex.needsUpdate = true;
    }

    // ═══ DIE KRONEN-STREU (Welle 5 Boden): der Waldboden liegt unter den ECHTEN Kronen ═══
    // Befund 05.10. (echte GPU, Mess-Wiese, 207 Bäume gegen das Feld): die Laubstreu folgte dem Kronenlicht-Feld
    // (`_canopyLightAt`, der Platzierungs-Bestand) — die Bäume stehen aber nach `lebendig` (Baum-Streu) und dem
    // Wald-Generator (Bestandsdichte, Kronen-Schüchternheit, Kappen): wo das Feld „geschlossen" sagte (Licht 0,2–0,4)
    // stand im 10-m-Kreis 0,01 Baum, und die Streu lag als braune Steppe in der offenen Wiese. Jetzt malt JEDE
    // stehende Krone (Radius `_kronenRadiusFuer`: `FOREST.crown[art] × Skala`, dieselbe Zahl wie die Kronen-
    // Schüchternheit) eine weiche Scheibe in die Kronen-Karte jeder Wege-Stufe; der Boden-Stoff mischt dort die
    // Laubstreu der Palette (`_wegeBodenFarbe`), die Nah-Wiese lichtet dort ihre Halme. Das Register ist der Bestand:
    // ein Wald-Baum trägt sich ein, wo er als Eintrag entsteht und fällt (`spawnArchitecture` · `removeArchitecture`,
    // `a:<id>` — Pflanzung, Promotion UND der Reload des Zweit-Boots), eine Streu-Baum-Zelle, wo ihre Region sie zeichnet
    // und entsorgt (`s:<schicht>:<zelle>`). NUR diese Haken tragen aus — kein Umzug vergisst eine Krone: bis 06.10.
    // vergaß der Umzug der fernen Stufe alles jenseits ihres Fensters, auch die Eintrags-Kronen, die nur beim Entstehen
    // eintragen; wer > 1 km lief und zurückkam, fand unter jedem Eintrags-Baum (Mess-Wiese: 722 von 789 Kronen) bis zum
    // Reload keine Streu. Der Raum-Index (`kronenZellen`) bindet die Kosten des Umzugs an den Streifen, nie an den Bestand.
    // DER SCHEITEL (der Schwarm landet auf ihm): der gezeichnete des Baums `baum` — der Eintrag oder die Streu-Zelle, deren Slots
    // ihn zeichnen (`_kronenOben`).
    _kronenStreuNeu(schluessel, x, z, radius, baum = null) {
        const wk = this._wegeKarteEnsure();
        if (!wk || !(radius > 0)) return;
        // Dieselbe Krone zweimal (eine Region baut neu) malt nicht doppelt; eine GEÄNDERTE fällt erst heraus.
        const alt = wk.kronen.get(schluessel);
        if (alt && alt[0] === x && alt[1] === z && alt[2] === radius) return void (alt[3] = baum);
        if (alt) this._kronenStreuWeg(schluessel);
        const c = [x, z, radius, baum];
        wk.kronen.set(schluessel, c);
        const zk = AnazhRealm._kronenZelle(x, z);
        let zelle = wk.kronenZellen.get(zk);
        if (!zelle) wk.kronenZellen.set(zk, (zelle = new Map()));
        zelle.set(schluessel, c);
        wk.kronenRandMax = Math.max(wk.kronenRandMax, radius * AnazhRealm.LAUB_STREU.rand);
        for (const stufe of wk.stufen) if (stufe.zentriert) this._kronenStreuMale(stufe, x, z, radius, null, 1);
        const rand = radius * AnazhRealm.LAUB_STREU.rand;
        this._wegeGangRegt("kronen", x - rand, z - rand, x + rand, z + rand);
        // Die erste Krone zentriert die Karte sofort (wie die erste Siedlung), sonst läse der Neubau der Wiese noch 0.
        const pm = this.state.playerMesh;
        if (pm && wk.stufen.some((s) => !s.zentriert)) this._tickWegeKarte(pm.position);
        this._kronenStreuWiese(x, z, radius);
    }

    // Eine Krone fällt (der Baum ist gefällt, abgebaut oder seine Streu-Region entsorgt): ihr Beitrag fällt EXAKT aus
    // jeder zentrierten Stufe (die Summe kennt ihn), die Wiese darunter wächst neu.
    _kronenStreuWeg(schluessel) {
        const wk = this.state.wegeKarte;
        const c = wk && wk.kronen.get(schluessel);
        if (!c) return;
        wk.kronen.delete(schluessel);
        const zk = AnazhRealm._kronenZelle(c[0], c[1]);
        const zelle = wk.kronenZellen.get(zk);
        if (zelle && zelle.delete(schluessel) && zelle.size === 0) wk.kronenZellen.delete(zk);
        for (const stufe of wk.stufen) if (stufe.zentriert) this._kronenStreuMale(stufe, c[0], c[1], c[2], null, -1);
        const rand = c[2] * AnazhRealm.LAUB_STREU.rand;
        this._wegeGangRegt("kronen", c[0] - rand, c[1] - rand, c[0] + rand, c[1] + rand);
        this._kronenStreuWiese(c[0], c[1], c[2]);
    }

    // Der Schlüssel der Index-Zelle (Kante `LAUB_STREU.zelleM`), in der der Kronen-Mittelpunkt (x, z) liegt.
    static _kronenZelle(x, z) {
        const Z = AnazhRealm.LAUB_STREU.zelleM;
        return Math.floor(x / Z) + "," + Math.floor(z / Z);
    }

    // Nah-Wiese und Nah-Streu lesen das Licht derselben Kronen (`_bodenLichtFeld`): ihre Kacheln, so weit Streu ODER
    // Schatten einer geänderten Krone reichen, fallen und wachsen neu — so weit der WEITERE der beiden Ringe um ihre EINE
    // Mitte (das Auge `_lodAuge`, `_tickNahWiese` · `_tickNahStreu`) reicht; weiter weg steht keine Kachel. Bis K70-N1 galt die
    // Reichweite der Wiese (27 m) um den Spieler: die Streu-Kacheln am Ringrand (bis 35 m) behielten das alte Licht.
    _kronenStreuWiese(x, z, radius) {
        const mitte = this._lodAuge(); // das EINE Auge der Stufen
        if (!mitte) return;
        const a = AnazhRealm._kronenReich(radius);
        if (!(Math.hypot(x - mitte.x, z - mitte.z) - a < AnazhRealm._nahRingReich())) return;
        if (this._kronenWieseSammel) this._kronenWieseSammel.push([x - a, z - a, x + a, z + a]);
        else this._nahWieseNeuIn(x - a, z - a, x + a, z + a);
    }
    // VIELE KRONEN FALLEN IN EINEM ZUG (die Reise nimmt den Wald der verlassenen Adresse, A162): ihre Rechtecke gehen als EIN Wurf
    // an die Wiese (`_nahWieseNeuInListe`) — bis hier warf jede ihren eigenen, OMEN :4851 reise heim → 30 31: 0,8 s in einem Bild
    _kronenStreuZug(fn) {
        const R = (this._kronenWieseSammel = []);
        try {
            return fn();
        } finally {
            this._kronenWieseSammel = null;
            if (R.length) {
                this._setzerWirft();
                this._nahWieseNeuInListe(R);
            }
        }
    }
    // DIE REICHWEITE EINER KRONE am Boden (m): so weit reichen ihre Streu (`LAUB_STREU.rand`) oder ihr Schatten
    // (`_bodenLichtFeld`: σ · √qMax Kronen-Radien) — die EINE Zahl für die Kacheln, die unter ihr fallen (`_kronenStreuWiese`),
    // und die, die auf sie warten (`_kroneKommt`).
    static _kronenReich(radius) {
        const U = AnazhRealm.UNDERGROWTH;
        return radius * Math.max(AnazhRealm.LAUB_STREU.rand, U.kronenSigma * Math.sqrt(U.kronenQMax));
    }

    // DIE KRONE VOR DER KACHEL (w28-krone-vor-kachel): kommt über dem Rechteck noch eine Krone, die JETZT gesetzt wird? Eine
    // Kachel der Nah-Wiese, ihrer Ferne oder der Nah-Streu liest das Licht der Kronen (`_bodenLichtFeld`); gebaut vor ihrer
    // Krone, fällt sie mit ihr (`_kronenStreuWiese`) und baut neu. Die Kachel fragt darum vor ihrem Bau (`_nahKachelWartet`,
    // der EINE Chokepoint der drei Bauer), und wartet. Zwei Quellen, die der Lücke „pflanzung" (`_weltbildLuecken`):
    //  · ein Baum der Pflanz-Schlange (`pendingVegSpawns`; sein Radius `_kronenRadiusFuer`, seine Reichweite `_kronenReich`),
    //    der für die Ankunft jetzt gilt (`_blickDerAnkunft` mit ERSTER_BLICK.dingM — die Frage seines Rangs, `_blickRang`: vor
    //    dem ersten Weltbild setzt der Pflanz-Gang nur im Blick, eine Krone außer Blick kommt erst im Nachlauf);
    //  · ein Chunk, dessen Pflanzung offen ist (`_pflanzungOffen`: seine Bäume stehen noch in keiner Schlange), so weit die
    //    größte Krone reicht, die steht oder die das Wald-Gesetz gewachsen nennt.
    // Der Stempel der Schlange (`_pflanzRegung`: ihre zwei Schreiber `_enqueueVegetationSpawn` und `_pflanzGang`, ein Zähler
    // der Welt — nie eine Eigenschaft des Zustands-Felds, das im Stand reist); der Index ihrer Kronen (Zellen der Kronen-Karte,
    // `_kronenZelle`) baut nur neu, wenn sie sich regte (Lehre 25).
    // VERWORFEN, gemessen (GTX 1050, Wiederkehr): die Krone schon beim Eintritt in die Schlange ins Licht zu nehmen, ohne zu
    // warten — die Ferne baute 368–396 Kacheln für 138–152 stehende (heute 283–312): die Kacheln stehen, bevor ihr Chunk gepflanzt ist.
    // VOR DEM ERSTEN WELTBILD zählt nur, worauf das Bild selbst wartet: die Pflanzung im Blick UND im Radius der Bauten
    // (`architectureCullingRadius`, die Lücke „pflanzung" in `_weltbildLuecken`). Die Ferne der Wiese reicht weiter (200 m): eine
    // Krone dahinter landet vielleicht erst im Nachlauf — wartete ihre Kachel auf sie, fehlte sie dem ersten Bild (GTX 1050,
    // Wiederkehr: 138 statt 152 Kacheln der Ferne am Bild); sie baut darum sofort und fällt einmal, wenn die Krone landet.
    // DIE KACHEL WARTET NUR IM TAKT (`_imTakt`): nur der Takt des laufenden Loops arbeitet die Pflanzung ab (`_tickPendingVegSpawns`,
    // die Saat im Planer). Ein Rufer außerhalb des Takts — der ruhende Loop, eine Linse, die Werkbank, der Playtest, der den Bauer
    // von Hand ruft — wartete auf eine Krone, die nie landet: er baut ganz, wie jeder Leser außerhalb des Takts (`_psoVorbau`).
    // Der volle Playtest an 8e11abe9: „Nah-Streu: der Takt baut den Ring … offen 107" nach 900 Rufen von Hand.
    _kroneKommt(x0, z0, x1, z1) {
        if (this._imTakt !== true) return false;
        const st = this.state;
        const pm = st.playerMesh;
        const R = Number.isFinite(st.architectureCullingRadius) ? st.architectureCullingRadius : 150;
        const gilt = (x, z, r) =>
            this._blickDerAnkunft(x, z, r) &&
            (!!st._weltbildDa || !pm || (x - pm.position.x) ** 2 + (z - pm.position.z) ** 2 <= R * R);
        const schlange = st.pendingVegSpawns;
        if (schlange && schlange.length) {
            let I = this._kronenKommen;
            if (!I || I.schlange !== schlange || I.regung !== (this._pflanzRegung | 0)) {
                I = this._kronenKommen = { schlange, regung: this._pflanzRegung | 0, zellen: new Map(), reich: 0 };
                for (const wurf of schlange) {
                    const p = wurf && wurf.position;
                    const radius = p ? this._kronenRadiusFuer(wurf.name, wurf.opts && wurf.opts.scale) : null;
                    if (!radius) continue;
                    const a = AnazhRealm._kronenReich(radius);
                    const zk = AnazhRealm._kronenZelle(p.x, p.z);
                    const zelle = I.zellen.get(zk);
                    if (zelle) zelle.push(p.x, p.z, a);
                    else I.zellen.set(zk, [p.x, p.z, a]);
                    if (a > I.reich) I.reich = a;
                }
            }
            if (I.zellen.size) {
                const Z = AnazhRealm.LAUB_STREU.zelleM;
                const D = AnazhRealm.ERSTER_BLICK.dingM;
                for (let zz = Math.floor((z0 - I.reich) / Z); zz <= Math.floor((z1 + I.reich) / Z); zz++)
                    for (let xx = Math.floor((x0 - I.reich) / Z); xx <= Math.floor((x1 + I.reich) / Z); xx++) {
                        const zelle = I.zellen.get(xx + "," + zz);
                        for (let i = 0; zelle && i < zelle.length; i += 3) {
                            const [x, z, a] = [zelle[i], zelle[i + 1], zelle[i + 2]];
                            if (x + a < x0 || x - a > x1 || z + a < z0 || z - a > z1) continue;
                            if (gilt(x, z, D)) return true;
                        }
                    }
            }
        }
        if (!st.voxelChunks) return false;
        const wk = st.wegeKarte;
        let krone = wk ? wk.kronenRandMax / AnazhRealm.LAUB_STREU.rand : 0;
        for (const r of Object.values(AnazhRealm.FOREST.crown)) if (r > krone) krone = r;
        const a = AnazhRealm._kronenReich(krone);
        const { span } = this._voxelChunkConfig();
        for (let cz = Math.floor((z0 - a) / span); cz <= Math.floor((z1 + a) / span); cz++)
            for (let cx = Math.floor((x0 - a) / span); cx <= Math.floor((x1 + a) / span); cx++)
                if (this._pflanzungOffen(cx, cz) && gilt((cx + 0.5) * span, (cz + 0.5) * span, span * Math.SQRT1_2))
                    return true;
        return false;
    }
    // Ist die Pflanzung des Chunks (cx, cz) offen? Er sät (`_saatOffen`, `_tickSaat`), wartet auf den Plan seines Walds
    // (`_waldPflanzWarten`) oder steht gebaut im Laub-Radius und wartet auf seine Saat (`pendingFoliageChunks`) — dieselben
    // drei Sammlungen, die das erste Weltbild als „pflanzung" zählt (`_weltbildLuecken`).
    _pflanzungOffen(cx, cz) {
        const st = this.state;
        const ck = cx + "," + cz;
        if (this._saatOffen && this._saatOffen.has(ck)) return true;
        if (this._waldPflanzWarten && this._waldPflanzWarten.has(ck)) return true;
        const P = st.pendingFoliageChunks;
        return !!P && P.has(ck) && !!st.voxelChunks && st.voxelChunks.has(ck) && this._foliageChunkInRadius(cx, cz);
    }

    // Der EINE Kronen-Radius eines Wald-Baums: wie der Wald-Generator (phyto-core planForestCell) `FOREST.crown[art] ×
    // Skala`, eine Auto-Art des Buchs ohne Kronen-Eintrag 4 m × Skala; null für alles, was kein Wald-Baum ist.
    _kronenRadiusFuer(type, scale) {
        const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
        const kc = AnazhRealm.FOREST.crown[type];
        if (kc) return kc * s;
        for (const e of this._forestExtraSpecies()) if (e.species === type) return 4.0 * s;
        return null;
    }

    // Eine Krone in EINE Stufe malen: `dichte` bis `kern` × Radius, weich (smoothstep) bis `rand` × Radius; die Kronen
    // SUMMIEREN sich (gekappt) — unter einer einzelnen Krone dringt noch Gras durch, wo Kronen sich schließen, deckt
    // die Streu den ganzen Grund (die Karte kappt bei 1, die Summe darunter nicht). `ausschnitt` [i0, i1, j0, j1] (Texel,
    // inklusive) begrenzt das Malen auf den Streifen, den ein Umzug frisch freilegt; `vorzeichen` −1 nimmt die Krone
    // wieder heraus (dieselben gerundeten Beiträge, also exakt).
    _kronenStreuMale(stufe, x, z, radius, ausschnitt, vorzeichen) {
        const K = AnazhRealm.LAUB_STREU;
        const kr = stufe.kronen;
        const N = kr.N;
        const t = stufe.S.fensterM / N;
        const x0w = stufe.mitteX - stufe.S.fensterM / 2;
        const z0w = stufe.mitteZ - stufe.S.fensterM / 2;
        const aussen = radius * K.rand;
        const innen = radius * K.kern;
        const a = ausschnitt || [0, N - 1, 0, N - 1];
        const i0 = Math.max(a[0], Math.floor((x - aussen - x0w) / t));
        const i1 = Math.min(a[1], Math.ceil((x + aussen - x0w) / t));
        const j0 = Math.max(a[2], Math.floor((z - aussen - z0w) / t));
        const j1 = Math.min(a[3], Math.ceil((z + aussen - z0w) / t));
        if (i1 < i0 || j1 < j0) return;
        const s = kr.summe;
        const D = K.dichte * 255;
        const sg = vorzeichen < 0 ? -1 : 1;
        for (let j = j0; j <= j1; j++) {
            const pz = z0w + (j + 0.5) * t - z;
            for (let i = i0; i <= i1; i++) {
                const px = x0w + (i + 0.5) * t - x;
                let q = (aussen - Math.hypot(px, pz)) / (aussen - innen);
                if (q <= 0) continue;
                q = q >= 1 ? 1 : q * q * (3 - 2 * q);
                s[j * N + i] += sg * Math.round(q * D);
            }
        }
        AnazhRealm._kronenSchmutz(kr, i0, i1, j0, j1);
    }

    // Das Schmutz-Rechteck der Kronen-Karte wächst um [i0, i1] × [j0, j1]; der Upload zieht dort `daten` aus `summe` nach.
    static _kronenSchmutz(kr, i0, i1, j0, j1) {
        const r = kr.schmutz;
        kr.schmutz = r
            ? [Math.min(r[0], i0), Math.max(r[1], i1), Math.min(r[2], j0), Math.max(r[3], j1)]
            : [i0, i1, j0, j1];
    }

    // Der Umzug der Kronen-Karte einer Stufe (Lehre 25: die Kosten tragen, was sich ändert, nie das Register): das
    // Raster VERSCHIEBT sich um den Umzug (die Mitte rastet auf ganze Texel), gemalt wird nur der Streifen, den der
    // Umzug freilegt, aus den Kronen, die ihn berühren. Bis 06.10. leerte jeder Umzug die Karte und malte das ganze
    // Register neu (Mess-Wiese: 1078 Kronen, 230k Texel je Nah-Umzug alle 48 m Weg, synchron im Takt). Voll gemalt wird
    // nur ohne alte Mitte oder bei einem Sprung über das Fenster. Gefragt werden nur die Kronen der Index-Zellen am
    // Streifen (`kronenZellen`, um den größten Laub-Rand erweitert) — das Register bleibt der ganze Bestand.
    _kronenStreuUmzug(stufe, war) {
        const kr = stufe.kronen;
        const N = kr.N;
        const t = stufe.S.fensterM / N;
        const di = war ? Math.round((stufe.mitteX - war[0]) / t) : N;
        const dj = war ? Math.round((stufe.mitteZ - war[1]) / t) : N;
        const d = kr.summe;
        let streifen;
        if (Math.abs(di) >= N || Math.abs(dj) >= N) {
            d.fill(0);
            streifen = [[0, N - 1, 0, N - 1]];
        } else if (di === 0 && dj === 0) {
            streifen = [];
        } else {
            // neu[j][i] = alt[j + dj][i + di]; die Zeilen-Reihenfolge folgt dem Vorzeichen (nie eine Quelle überschreiben).
            const src0 = Math.max(0, di);
            const dst0 = Math.max(0, -di);
            const len = N - Math.abs(di);
            for (let n = 0; n < N; n++) {
                const j = dj >= 0 ? n : N - 1 - n;
                const sj = j + dj;
                if (sj < 0 || sj >= N) {
                    d.fill(0, j * N, j * N + N);
                    continue;
                }
                d.copyWithin(j * N + dst0, sj * N + src0, sj * N + src0 + len);
                if (di > 0) d.fill(0, j * N + len, j * N + N);
                else if (di < 0) d.fill(0, j * N, j * N + dst0);
            }
            // Die freigelegten Streifen: die Spalten (volle Höhe), dann die Zeilen ohne diese Spalten (keine Ecke doppelt).
            streifen = [];
            const sp = di > 0 ? [N - di, N - 1] : di < 0 ? [0, -di - 1] : null;
            if (sp) streifen.push([sp[0], sp[1], 0, N - 1]);
            const zi0 = di < 0 ? -di : 0;
            const zi1 = di > 0 ? N - di - 1 : N - 1;
            if (dj > 0) streifen.push([zi0, zi1, N - dj, N - 1]);
            else if (dj < 0) streifen.push([zi0, zi1, 0, -dj - 1]);
        }
        this._kronenStreifenMalen(stufe, streifen);
        this._ascheStufeMalen(stufe); // die Asche des Fensters neu (die Aschen der Taten, nie die Welt)
        this._lavaStufeMalen(stufe); // die Lava des Fensters neu (die Laven der Taten)
        kr.schmutz = [0, N - 1, 0, N - 1]; // das ganze Abbild zog um
        kr.upload = -Infinity; // nach dem Umzug sofort hochladen
    }

    // Die Kronen des Registers in die Streifen `streifen` ([i0, i1, j0, j1] Kronen-Texel, disjunkt) der Summe malen — der Umzug
    // und der Gang (`_wegeGangBeginn`) teilen diesen Maler.
    _kronenStreifenMalen(stufe, streifen) {
        const wk = this.state.wegeKarte;
        const N = stufe.kronen.N;
        const t = stufe.S.fensterM / N;
        const hk = stufe.S.fensterM / 2;
        if (streifen.length) {
            const x0w = stufe.mitteX - hk;
            const z0w = stufe.mitteZ - hk;
            const rand = AnazhRealm.LAUB_STREU.rand;
            const Z = AnazhRealm.LAUB_STREU.zelleM;
            const R = wk.kronenRandMax;
            // Je Streifen die Index-Zellen, deren Kronen ihn erreichen können (jede Krone liegt in GENAU einer Zelle,
            // die Streifen teilen kein Texel — jede Krone malt jeden Streifen höchstens einmal).
            for (const s of streifen) {
                const zx0 = Math.floor((x0w + s[0] * t - R) / Z);
                const zx1 = Math.floor((x0w + (s[1] + 1) * t + R) / Z);
                const zz0 = Math.floor((z0w + s[2] * t - R) / Z);
                const zz1 = Math.floor((z0w + (s[3] + 1) * t + R) / Z);
                for (let zz = zz0; zz <= zz1; zz++)
                    for (let zx = zx0; zx <= zx1; zx++) {
                        const zelle = wk.kronenZellen.get(zx + "," + zz);
                        if (!zelle) continue;
                        for (const c of zelle.values()) {
                            const aussen = c[2] * rand;
                            if (
                                (c[0] + aussen - x0w) / t >= s[0] &&
                                (c[0] - aussen - x0w) / t <= s[1] + 1 &&
                                (c[1] + aussen - z0w) / t >= s[2] &&
                                (c[1] - aussen - z0w) / t <= s[3] + 1
                            )
                                this._kronenStreuMale(stufe, c[0], c[1], c[2], s, 1);
                        }
                    }
            }
        }
    }

    // Die Kronen-Streu an (x, z) ∈ [0, 1] — bilinear aus DENSELBEN Bytes, die der Boden-Shader liest (dieselbe
    // Stufen-Wahl wie `_wegeFeldAt`). DIE EINE Lese-Stelle für „hier steht Wald": das Kronendach der gepflanzten Bäume
    // (0 offen, 0,6 unter einer Krone, 1 wo Kronen sich schließen) — Boden, Nah-Wiese und Klang lesen sie, nie das
    // Kronenlicht-Feld der Platzierung (`_canopyLightAt` sagt, wo Bäume wachsen DÜRFEN, nicht wo sie stehen).
    _kronenStreuAt(x, z) {
        return this._bodenDeckeAt(x, z, "summe");
    }

    // Der EINE Leser der Kronen-Karte: die Stufe wie `_wegeFeldAt`, bilinear über R (die Laubstreu aus der Summe, gekappt wie
    // die Karte, `kanal` "summe"), G (die Asche, "asche") oder B (die Decke der Lava, "lava").
    _bodenDeckeAt(x, z, kanal) {
        const wk = this.state.wegeKarte;
        if (!wk) return 0;
        const [nah, fern] = wk.stufen;
        const g = AnazhRealm._wegeStufeNah(nah.N);
        const innen =
            Math.abs((x - nah.mitteX) / nah.S.fensterM) < g && Math.abs((z - nah.mitteZ) / nah.S.fensterM) < g;
        const stufe = innen ? nah : fern;
        if (!stufe.zentriert) return 0;
        const kr = stufe.kronen;
        const N = kr.N;
        const t = stufe.S.fensterM / N;
        const fx = (x - (stufe.mitteX - stufe.S.fensterM / 2)) / t - 0.5;
        const fz = (z - (stufe.mitteZ - stufe.S.fensterM / 2)) / t - 0.5;
        const i = Math.floor(fx);
        const j = Math.floor(fz);
        if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return 0;
        const tx = fx - i;
        const tz = fz - j;
        // aus der Summe, gekappt wie die Karte (die `daten` ziehen erst beim gebündelten Upload nach), oder aus der Asche, der Lava
        const A = kr[kanal];
        if (!A) throw new Error("_bodenDeckeAt: die Kronen-Karte trägt keinen Kanal „" + kanal + "“");
        const at = kanal === "summe" ? (a, b) => Math.min(255, A[b * N + a]) / 255 : (a, b) => A[b * N + a] / 255;
        return (
            (at(i, j) * (1 - tx) + at(i + 1, j) * tx) * (1 - tz) +
            (at(i, j + 1) * (1 - tx) + at(i + 1, j + 1) * tx) * tz
        );
    }

    // DIE DECKE EINER ZELLE (die Asche, die Lava): `flaeche` malt die Fläche ±½ Zelle um (cx, cz) in jede zentrierte Stufe und
    // nennt, was sich änderte (0 nichts, 1 nur das Leuchten, 2 die Decke); wo die Decke sich änderte, baut die Nah-Wiese darüber
    // neu. Rückgabe: ob sich ein Texel änderte.
    _deckeMalen(cx, cz, flaeche) {
        const wk = this.state.wegeKarte;
        if (!wk) return false;
        const cs = AnazhRealm.LIFE_FIELD.cell;
        const [x0, z0, x1, z1] = [(cx - 0.5) * cs, (cz - 0.5) * cs, (cx + 1.5) * cs, (cz + 1.5) * cs];
        let neu = 0;
        for (const stufe of wk.stufen) if (stufe.zentriert) neu = Math.max(neu, flaeche(stufe, x0, z0, x1, z1));
        // auf der Decke wächst nichts: die Nah-Wiese und die Nah-Streu (Blumen, Kiesel, Totholz) würfeln darüber neu
        if (neu >= 2) (this._nahRingNeuIn(x0, z0, x1, z1), this._nahStreuNeuIn(x0, z0, x1, z1));
        return neu > 0;
    }

    // Die Texel der Kronen-Karte EINER Stufe, deren Mitte in [x0, x1) × [z0, z1) liegt: `je(k, x, z)` schreibt das Texel k an
    // seiner Mitte (x, z) und nennt, was sich änderte (0, 1, 2); das Größte kommt zurück, ein geändertes Rechteck geht hoch.
    _deckeTexel(stufe, x0, z0, x1, z1, je) {
        const kr = stufe.kronen;
        const N = kr.N;
        const t = stufe.S.fensterM / N;
        const x0w = stufe.mitteX - stufe.S.fensterM / 2;
        const z0w = stufe.mitteZ - stufe.S.fensterM / 2;
        const i0 = Math.max(0, Math.ceil((x0 - x0w) / t - 0.5));
        const i1 = Math.min(N - 1, Math.ceil((x1 - x0w) / t - 0.5) - 1);
        const j0 = Math.max(0, Math.ceil((z0 - z0w) / t - 0.5));
        const j1 = Math.min(N - 1, Math.ceil((z1 - z0w) / t - 0.5) - 1);
        if (i1 < i0 || j1 < j0) return 0;
        let neu = 0;
        for (let j = j0; j <= j1; j++)
            for (let i = i0; i <= i1; i++) neu = Math.max(neu, je(j * N + i, x0w + (i + 0.5) * t, z0w + (j + 0.5) * t));
        if (neu > 0) AnazhRealm._kronenSchmutz(kr, i0, i1, j0, j1);
        return neu;
    }

    // Jede Tat der Liste im Fenster der Stufe malt die vier Flächen zwischen den Zell-Mitten um ihre Zelle (`flaeche`), jede
    // Fläche einmal; danach geht das ganze Abbild hoch.
    _deckeStufeMalen(stufe, taten, flaeche) {
        const kr = stufe.kronen;
        const cs = AnazhRealm.LIFE_FIELD.cell;
        const h = stufe.S.fensterM / 2 + cs;
        const gemalt = new Set();
        for (const a of taten) {
            if (Math.abs(a.x - stufe.mitteX) > h || Math.abs(a.z - stufe.mitteZ) > h) continue;
            // ein Ort mit Reichweite (`a.r`, der Saum der Zunge quer zur Bahn wie in `_lavaSchlangeLegen`) legt die Flächen so weit —
            // bis hier endete eine Zunge breiter als die zwei Zellen um ihren Ort an deren Kante (Studio: 6 m vor dem Leib, gerade)
            const [cx, cz, n] = [Math.floor(a.x / cs), Math.floor(a.z / cs), Math.ceil((a.r || 0) / cs)];
            for (let qj = cz - 1 - n; qj <= cz + n; qj++)
                for (let qi = cx - 1 - n; qi <= cx + n; qi++) {
                    if (gemalt.has(qi + "," + qj)) continue;
                    gemalt.add(qi + "," + qj);
                    const [x0, z0] = [(qi + 0.5) * cs, (qj + 0.5) * cs];
                    flaeche(stufe, x0, z0, x0 + cs, z0 + cs);
                }
        }
        kr.schmutz = [0, kr.N - 1, 0, kr.N - 1];
    }

    // === DIE LAVA IM BODEN (stoffe.K3-2): die Decke liegt im Bild, glühend und erstarrt ===
    // Bis hier trug die Lava nur das Licht über ihr (`_leuchtQuellen`) und die glut-Achse (`auraAt`): der Boden unter dem Guss
    // blieb Wiese, die Halme standen durch, glühend und erstarrt sahen gleich aus (Radeon fe885d9d, Station
    // karte2.same.kopplung.ereignis: Glut R/G 0,969, erstarrt 0,962). Jetzt liegt jede Decke in der Kronen-Karte (B die Decke,
    // A ihre Temperatur, `_wegeKarteEnsure`): der Boden-Stoff zeichnet dort die Kruste der Boden-Palette (`kruste`, Basaltglas)
    // und darauf das Leuchten ihrer Temperatur (`_lavaKruste`: Schollen und glühende Risse), Nah-Wiese und Nah-Streu tragen auf
    // ihr nichts (`_lavaDeckeAt`).
    // Ihr Rand ist das EINE Rand-Gesetz einer Tat auf den Zellen des Felds (`_brandNarbeFn`: die weiche, verrauschte Grenze statt
    // des 16-m-Quadrats), ihre Temperatur je Texel der Gang des Kerns an der Dicke der Decke dort (`_lavaFlaeche`).
    // Die Decke an (x, z) ∈ [0, 1] — dieselben Bytes, die der Boden-Shader liest (`_bodenDeckeAt`).
    _lavaDeckeAt(x, z) {
        return this._bodenDeckeAt(x, z, "lava");
    }

    // Die Spanne, in der die Lava sichtbar glüht (K): vom Draper-Punkt des Kerns (`LAVA.glueht`) bis zum Ausbruch des Kerns
    // (`LAVA.ausbruch`, der Entwurf vulkan: Helz & Thornber 1987, 1145 °C) — dieselben Zahlen wie der Gang.
    _lavaSpanne() {
        const L = globalThis.__gelaendeCore.LAVA;
        if (!(L.ausbruch > L.glueht))
            throw new Error("_lavaSpanne: der Kern trägt keinen Ausbruch über dem Draper-Punkt");
        return [L.glueht, L.ausbruch];
    }

    // DAS HELLSTE MOTIV DER LAVA IM BLICK (vulkan C8, welt-licht `motivAdaption`): je glühende Decke im Kegel der Kamera (die halbe
    // Diagonale des Bilds) ihre Leuchtdichte — die Haut, der schwarze Körper beim Ausbruch × `glut` (fachwerk `glutLeuchtdichte`) —
    // und ihr Raumwinkel: die Scheibe des Lichts (`_leuchtQuellen`, Halbmesser die halbe Zelle) als waagrechte Platte, Ω = A·|Δy|/d³
    // → { lMax, lOmega } oder null. Leser: die Blende der Stunde (`_belichtungAusLicht`).
    _lavaMotiv() {
        const cam = this.state.camera;
        // die Glut eines laufenden Ereignisses ist dasselbe Motiv (A155, studio-bruecke `_entwurfEreignisMotiv`)
        const e = cam ? this._entwurfEreignisMotiv(cam) : null;
        const I = cam && this._lavaGuesse();
        if (!I || !I.length) return e;
        const t0 = this._lavaSpanne()[1];
        if (!(this._lavaL0 && this._lavaL0[0] === t0))
            this._lavaL0 = [t0, globalThis.__fachwerkCore.glutLeuchtdichte(t0)];
        const v = this._lavaMotivBlick || (this._lavaMotivBlick = cam.position.clone());
        cam.getWorldDirection(v);
        const p = cam.position;
        const halb = Math.atan(Math.tan(((cam.fov || 60) * Math.PI) / 360) * Math.hypot(1, cam.aspect || 1));
        const A = Math.PI * (AnazhRealm.LIFE_FIELD.cell / 2) ** 2;
        let [lMax, lOmega] = e ? [e.lMax, e.lOmega] : [0, 0];
        for (const a of I) {
            const [dx, dy, dz] = [a.x - p.x, a.y - p.y, a.z - p.z];
            const d = Math.hypot(dx, dy, dz);
            if (!(d > 0) || (dx * v.x + dy * v.y + dz * v.z) / d < Math.cos(halb)) continue;
            const g = this._lavaZustand(a).glut;
            if (!(g > 0)) continue;
            const L = this._lavaL0[1] * g;
            lMax = Math.max(lMax, L);
            lOmega += (L * A * Math.abs(dy)) / (d * d * d);
        }
        return lMax > 0 ? { lMax, lOmega } : null;
    }

    // Die Temperatur der Lava-Tat `a` in ihrer Spanne (`_lavaSpanne`) ∈ [0, 1]: 0 am Draper-Punkt und darunter (sie glüht nicht
    // mehr), 1 beim Ausbruch — im Innern der Decke das Byte A der Kronen-Karte; ändert es sich, malt der Takt neu (`_lavaTakt`).
    _lavaWaerme(a) {
        const L = this._lavaZustand(a);
        // das Byte der Decke (`_lavaByte`): sein Erstarren und sein Gang unter 0 °C malen die Zelle neu
        return this._lavaByte(L.temperatur + 273.15, !L.erstarrt) / 255;
    }

    // DAS BYTE A DER LAVA (B13a): die HAUT des Kerns (`lava().temperatur`, K) ab dem Gefrierpunkt — 0 kalt (≤ 0 °C: dort liegt
    // der Schnee, Edwards et al. 2015, Nat. Commun. 5:5666: Schnee unter frischer Lava schmilzt binnen 24 h), 1 warm unter dem
    // Draper-Punkt (kein Schnee, kein Leuchten), ab 2 die Spanne der Glut (`_lavaSpanne`, 254 Stufen; ≥ 2, solange das Innere
    // flüssig ist, `flues`: der Riss glüht). Bis hier endete A am Draper-Punkt bei 0: der Schnee lag auf 500 °C heißer Kruste.
    _lavaByte(TK, flues) {
        if (!(TK > 273.15) && !flues) return 0;
        const [td, t0] = this._lavaSpanne();
        return 1 + Math.max(flues ? 1 : 0, Math.round(Math.min(1, Math.max(0, (TK - td) / (t0 - td))) * 254));
    }

    // DER GRUND OHNE SCHNEE (B13a): die Decke der Lava an (x, z), wo ihre Haut über 0 °C liegt (das Byte A ≥ 1) — dieselben Bytes,
    // die der Boden-Stoff liest (`aus.warm`, `_wegeBodenFarbe`); Leser: `_offenAm` (Tritt, Stand und Boden-Leser des Schnees).
    _lavaWarmAt(x, z) {
        const L = this._lavaDeckeAt(x, z);
        return L > 0 ? Math.min(1, L * 255) * Math.min(1, this._bodenDeckeAt(x, z, "glut") * 255) : 0;
    }

    // DAS LEUCHTEN DER LAVA (TSL, Leser `_lavaKruste`) aus der Temperatur `w` ihrer Oberfläche in der Spanne: das EINE Gesetz der
    // Glut im Kern (gelaende-core `glutBild`: Planck × CIE 1931 in linearem sRGB, Wyman, Sloan & Shirley 2013) — beim Ausbruch t0
    // die Leuchtdichte je Kanal, kühler fällt jeder Kanal mit seiner wirksamen Wellenlänge (e^(c₂/λ · (1/t0 − 1/T)), am Draper-
    // Punkt und am Ausbruch gleich dem Gesetz) — Grün schneller als Rot: die Lava glüht orange aus, kirschrot, dunkel am Draper-
    // Punkt. Bis hier fiel jeder Kanal an der dominanten Wellenlänge seiner Primärfarbe aus dem Planck-Ort (fachwerk `lichtFarbe`,
    // erst ab 1 667 K, über dem Ausbruch). `kalt` = 1/t0 − 1/T (1/K) der Oberfläche, T in der Spanne (`_lavaKruste` rechnet ihn).
    _lavaGlutNode(_T, kalt) {
        const G = globalThis.__gelaendeCore;
        if (!G || typeof G.glutBild !== "function")
            throw new Error("_lavaGlutNode: gelaende-core trägt das Bild der Glut (glutBild) nicht");
        const B = G.glutBild(...this._lavaSpanne());
        const k7 = AnazhRealm._f32; // die kürzeste Zahl desselben f32 (`_f32`)
        // die Leuchtdichte je Kanal beim Ausbruch (Planck × CIE 1931, cd/m²) in der EINEN Skala; kühler fällt jeder Kanal mit
        // seiner wirksamen Wellenlänge (`glutBild`), ein Kanal ohne Licht ist 0 (kein Glied im Programm); am Draper-Punkt 0, kein
        // Rest (`glutKanal`: − boden, Draper 1847) — bis hier lag ein roter Film über dem Feld, Stunden nach dem Guss
        const E = __weltLicht.EINHEIT_LX;
        const kanal = (k) =>
            B.lambdaNm[k] > 0
                ? _T.exp(kalt.mul(k7(B.c2 / (B.lambdaNm[k] * 1e-9)))).mul(k7(B.farbe[k] / E)).sub(k7(B.boden[k] / E)).max(0) // prettier-ignore
                : _T.float(0);
        return _T.vec3(kanal(0), kanal(1), kanal(2));
    }

    // Die Zelle (cx, cz) → { asche: das Alter ihrer jüngsten Lava (s, `_lavaZustand`), busch: die Luft (°C), wald: 1 am Wasser }
    // (die Form, die `_brandNarbeFn` mittelt: am Rand zweier Güsse das gemittelte Alter) oder null; der Speicher für EINEN Gang.
    // Der Guss mit Rate und Dauer ist keine Zelle: er trägt seine ZUNGE (`_lavaZungen`) — ihre Zellen tragen den Weg der Front
    // als jüngeres Alter und den Umriss als `front`; `orte` sind die Flächen, die die Zungen zum Malen brauchen.
    _lavaJeZelle() {
        const [M, Z, G] = [new Map(), this._lavaZungen(), globalThis.__gelaendeCore];
        const je = (cx, cz) => {
            const k = cx + "," + cz;
            let c = M.get(k);
            if (c === undefined) {
                const [a0, zg] = [this._lavaJuengste(k), Z.get(k)];
                const a = zg && !(a0 && !(a0.Q > 0) && a0.h > zg.a.h) ? zg.a : a0 && !(a0.Q > 0) ? a0 : null;
                let z = null;
                if (a) {
                    const L = zg && a === zg.a ? zg.L : this._lavaZustand(a);
                    z = {
                        asche: Math.max(0, L.alterS - (L.strom ? G.lavaStromAnkunft(L.strom, zg.weg) : 0)),
                        busch: this._temperaturAt(a.y, 0),
                        wald: a.wasser === 1 ? 1 : 0,
                        // der Guss mit Rate und Dauer (`_lavaGiessen`): sein Strom trägt den Inflationsriss (`_lavaFlaeche`)
                        strom: L.strom ? { Q: a.Q, tau: a.tau, hang: a.hang, b: a.b, d: a.d, L: a.L } : null,
                        front: L.strom ? zg.zunge.front : undefined,
                        // die Front ist eine Funktion der Welt: ihr Rand ist der Umriss, nie die Kante der Zelle (`_brandNarbeFn`)
                        umriss: !!L.strom,
                        // die Haut der Rinne je Punkt (gelaende-core `lavaRinneHaut`): der Strom, sein Alter, der Ort der Zunge
                        rinne: L.strom ? { s: L.strom, t: L.alterS, ort: zg.zunge.ort } : null,
                    };
                }
                M.set(k, (c = z));
            }
            return c;
        };
        je.orte = Z.orte;
        return je;
    }

    // DIE ZUNGEN der Güsse mit Rate (C8, gelaende-core `lavaZunge`): je Zelle, die ein Saum trägt, die jüngste Zunge und der Weg
    // ihrer Front dorthin. Die Bahn hangab ist ein Gedächtnis der Höhe (Schlüssel: Ort und L_gz), die Zunge eine Funktion des Alters.
    _lavaZungen() {
        const [G, cs, Z] = [globalThis.__gelaendeCore, AnazhRealm.LIFE_FIELD.cell, new Map()];
        const [B, ZM] = [(this._lavaBahnen ||= new Map()), (this._lavaZungeMemo ||= new Map())];
        Z.orte = [];
        for (const a of this._lavaGuesse()) {
            if (!(a.Q > 0)) continue;
            const L = this._lavaZustand(a);
            if (!L.strom) continue;
            const bk = a.x + "," + a.z + "," + L.strom.Lgz.toFixed(1);
            let b = B.get(bk);
            if (!b) B.set(bk, (b = G.lavaZungeBahn((x, z) => this._voxelSurfaceY(x, z), a.x, a.z, L.strom, null)));
            // die Zunge ist ein GEDÄCHTNIS ihrer Bahn und ihrer Länge im Schritt (2 m): der Takt der Lava (je 250 ms) baute sie
            // bis hier jedes Mal neu (1 099 m: 4,3 ms je Guss und Takt)
            const zk = bk + "|" + Math.floor(L.strom.L / G.LAVA_ZUNGE.schrittM) + "|" + (this._forestSeedInt() % 251);
            let zm = ZM.get(bk);
            if (!zm || zm.k !== zk) {
                ZM.set(bk, (zm = { k: zk, zunge: G.lavaZunge(b, L.strom, cs, this._forestSeedInt() % 251) }));
                // DER NERV DES UMRISSES (`lavaZungeHaelt`, O(1) auf der Zunge, die das Malen ohnehin rechnet)
                const riss = G.lavaZungeHaelt(zm.zunge, L.strom);
                if (riss)
                    this._bruchMelden(`LAVA_STROM: ${riss} · Täter: gelaende-core.js (lavaZunge)`, new Error("umriss"));
            }
            const zunge = zm.zunge;
            for (const [k, weg] of zunge.zellen) if (!(Z.get(k)?.a.h > a.h)) Z.set(k, { a, zunge, weg, L });
            // jeder Ort trägt die Reichweite seines Saums (Leib, Zeh, Saum): so weit legt die Schlange ihre Flächen quer zur Bahn
            const r = zunge.halb + zunge.saum + G.LAVA_ZUNGE.saumM;
            for (const o of zunge.orte) Z.orte.push(Object.assign(o, { a, r }));
        }
        return Z;
    }

    // Die Fläche [x0, x1) × [z0, z1) in EINE Stufe: B die Decke (der Rand `m` der Narbe), A ihre Temperatur in der Spanne
    // (`_lavaSpanne`), die HAUT des Kerns (`lava`: Alter, Luft, Wasser, Dicke m · `LAVA.dicke` — Hon 1994, die Kruste ∝ √t; die
    // dünne Decke am Rand erstarrt früher). Der Kern rechnet je Schlüssel (Dicke-Byte, Alter in s, Luft, Wasser) EINMAL je Gang.
    // Rückgabe: 2, wenn sich eine Decke änderte, 1 nur ein Leuchten, sonst 0.
    _lavaFlaeche(stufe, x0, z0, x1, z1, zelle) {
        const [B, A, rand] = [stufe.kronen.lava, stufe.kronen.glut, this._brandNarbeFn(zelle)];
        const [G, t0] = [globalThis.__gelaendeCore, this._lavaSpanne()[1]];
        const st = { stein: this._stoff("stein") };
        const [M, flues] = [new Map(), new Set()];
        let hk = "";
        // DIE HAUT JE ORT (C8): der Saum des Gusses ist jung, wo die Front noch Zehen knospt (gelaende-core `lavaHautAlter`,
        // Hon 1994) — der Weg hinter der Front q/|∇q| der Narbe; das Innere trägt das Alter des Gusses. Gestuft (≤ 120 s je
        // Sekunde, darüber je 10 s), damit der Speicher je Gang klein bleibt; der Nerv hält die ungestufte Haut.
        const hinterFront = (n, x, z) => {
            const qd = (dx, dz) => (rand(x + dx, z + dz) || { q: n.q - 1 }).q;
            const gq = Math.hypot(qd(0.5, 0) - qd(-0.5, 0), qd(0, 0.5) - qd(0, -0.5));
            return gq > 1e-6 ? Math.max(0, n.q) / gq : Infinity;
        };
        // DIE DICKE AN DER FRONT (C8): die Stirn einer Fließgrenzen-Schmelze steht im Profil h(x) = √(2τx/(ρg)) hinter der Front
        // (Hulme 1974, gelaende-core `hulmeHoehe`: 0,28 m bei 0,45 m) bis zur Decke des Gusses — nie die gemalte Rampe des Rands,
        // die eine 1-cm-Haut in 15 s durchkühlen ließ und den jungen Zeh dunkel zeigte (das Byte trägt die Dicke, `LAVA.dicke` = 255)
        const dickeByte = (sM) => Math.max(1, Math.round(Math.min(1, G.hulmeHoehe(sM) / G.LAVA.dicke) * 255));
        const hautAlter = (n, sM) => {
            const a = G.lavaHautAlter(n.asche, sM);
            const riss = G.lavaHautAlterHaelt(a, n.asche);
            if (riss) this._bruchMelden(`LAVA: ${riss} · Täter: gelaende-core.js (lavaHautAlter)`, new Error("haut"));
            return Math.min(n.asche, a < 120 ? Math.round(a) : Math.round(a / 10) * 10);
        };
        const haut = (d, n, alter) => {
            const [s, w] = [Math.round(alter), n.wald > 0.5];
            hk = d + "," + s + "," + Math.round(n.busch) + "," + w;
            let T = M.get(hk);
            if (T === undefined) {
                const L = G.lava(s, w, Math.round(n.busch), st, (d / 255) * G.LAVA.dicke);
                M.set(hk, (T = L.temperatur + 273.15));
                if (!L.erstarrt) flues.add(hk);
                // DER NERV DER HAUT (`lavaHautHaelt`, still bis zum Bruch): die Haut zwischen Luft und Schmelze
                const riss = G.lavaHautHaelt({
                    haut: T,
                    luftK: Math.round(n.busch) + 273.15,
                    inneresK: t0,
                    kruste: L.kruste,
                });
                if (riss) this._bruchMelden(`LAVA: ${riss} bei Alter ${s} s, Dicke ${d}/255 · Täter: gelaende-core.js (lava)`, new Error("riss")); // prettier-ignore
            }
            return T;
        };
        // DER SCHMELZSAUM (B13a): außerhalb der Decke trägt A den Anteil des geschmolzenen Schnees (`lavaSchmelzFrei`, Kern) am
        // Abstand zum Rand q/|∇q| der Narbe — die Strahlung der Front je Zelle EINMAL (`lavaStrahlung`, dieselbe Haut des Kerns)
        const [hoeheM, E] = [G.LAVA.dicke, new Map()];
        const strahlung = (n) => {
            const sk = Math.round(n.asche) + "," + Math.round(n.busch) + "," + (n.wald > 0.5);
            let e = E.get(sk);
            if (e === undefined) E.set(sk, (e = G.lavaStrahlung(Math.round(n.asche), n.wald > 0.5, Math.round(n.busch), st, hoeheM))); // prettier-ignore
            return e;
        };
        const saum = (n, x, z) => {
            const qd = (dx, dz) => (rand(x + dx, z + dz) || { q: n.q - 1 }).q;
            const gq = Math.hypot(qd(0.5, 0) - qd(-0.5, 0), qd(0, 0.5) - qd(0, -0.5));
            if (!(gq > 1e-6) || !(n.q < 0.5)) return 0;
            const waerme = strahlung(n);
            const abstandM = Math.max(0, -n.q / gq);
            const b = Math.round(G.lavaSchmelzFrei({ abstandM, hoeheM, waerme }) * 255);
            // DER NERV DES SAUMS (still bis zum Bruch): das gemalte Byte folgt der geschlossenen Breite des Gesetzes
            const riss = b > 0 && G.lavaSaumHaelt({ frei: b / 255, abstandM, hoeheM, waerme });
            if (riss)
                this._bruchMelden(`LAVA: ${riss} · Täter: stamm/siedlung-wege.js (_lavaFlaeche)`, new Error("saum"));
            return b;
        };
        // DER INFLATIONSRISS (C8, gelaende-core `lavaStrom`, Hon et al. 1994: die gespeiste Decke hebt sich, ihre Kruste klafft):
        // die Zelle eines Gusses mit Rate und Dauer trägt in der Riss-Schicht R die Weite (cm), G die Wärme ihrer Wand in der Weite
        // der Glut — die Leuchtdichte von `lava().rissGlut` (Sparrow & Cess 1978: der Spalt unter seiner Tiefe dunkel) —, B die
        // Hebung (2 cm); EINMAL je Zelle und Gang
        const [Ri, cs, I, [td]] = [stufe.kronen.riss, AnazhRealm.LIFE_FIELD.cell, new Map(), this._lavaSpanne()];
        const wandByte = (glut) => {
            if (!(glut > 0)) return 0;
            let [lo, hi] = [td, t0];
            for (let i = 0; i < 24; i++) {
                const m = (lo + hi) / 2;
                if (G.glutAus(m, t0) < glut) lo = m;
                else hi = m;
            }
            const f = (hi - td) / (t0 - td);
            return Math.max(2, Math.round((G.GLUT_FLUES_STUFE + f * (1 - G.GLUT_FLUES_STUFE)) * 255));
        };
        // das Alter des Risses ist das des PUNKTS seit der Ankunft der Front (`lavaStromAnkunft` am Weg der Zunge), nie das der
        // Zelle — bis hier glühte die Zelle des Schlots als Rechteck mit gerader Kante, die junge Zunge hinter ihr nirgends
        const inflation = (c, alter) => {
            if (!c || !c.strom) return null;
            const a = alter < 120 ? Math.round(alter) : Math.round(alter / 10) * 10;
            const ik = c.strom.Q + "," + c.strom.tau + "," + c.strom.hang + "," + a + "," + Math.round(c.busch); // prettier-ignore
            let v = I.get(ik);
            if (v === undefined) {
                const s = G.lavaStrom(c.strom, a);
                const L = G.lava(a, c.wald > 0.5, Math.round(c.busch), st, G.LAVA.dicke, c.strom);
                v = s && s.w > 0 ? [Math.min(255, Math.round(s.w * 100)), wandByte(L.rissGlut), Math.min(255, Math.round(s.dh / 0.02))] : null; // prettier-ignore
                I.set(ik, v);
            }
            return v;
        };
        return this._deckeTexel(stufe, x0, z0, x1, z1, (k, x, z) => {
            const n = rand(x, z);
            const d = n ? Math.round(n.m * 255) : 0;
            const c = d > 0 ? zelle(Math.floor(x / cs), Math.floor(z / cs)) : null;
            const ri = c && c.rinne ? c.rinne : null;
            const o = ri ? ri.ort(x, z) : null;
            const iv = c ? inflation(c, ri ? Math.max(0, ri.t - G.lavaStromAnkunft(ri.s, o.weg)) : c.asche) : null;
            // DIE GLUT DER RINNE (C8, gelaende-core `lavaRinneHaut`): im Guss mit Rate trägt jeder Punkt das Alter seiner Kruste
            // seit der Extrusion — die Rinne jung, offen zum Kern (FLOWGO), die Levée seit der Front, die Stirn frisch; der Ort
            // VOR `hinterFront`, deren Nachbarn den letzten Punkt der Zunge überschreiben
            const h = ri ? G.lavaRinneHaut(ri.s, o.weg, o.quer, ri.t) : null;
            // DIE STIRN KNOSPT (C8 platz5, Hon et al. 1994: die gespeiste Front treibt alle 30–60 s einen Zeh von ≈ 1 m, gelaende-core
            // `lavaHautAlter`): um das Ende der Bahn ist der Rand die Front — ihre Haut ist sM/vHaut jung, solange gefördert wird
            const stirn = h && ri.t < ri.s.tau && o.weg >= ri.s.L - ri.s.W / 2;
            // DER OFFENE KERN (C8 platz5, Harris & Rowland 2001: die gespeiste Rinne zeigt ≥ 1 − 0,9 = 10 % Kern zwischen ihren
            // Platten): solange gefördert wird, trägt die Riss-Schicht ohne Inflationsriss in G die Schmelze (255) — die Risse der
            // ganzen Rinne zeigen den Kern (`_lavaKruste`), nicht die gealterte Haut; bis hier hatte `offen` keinen Leser, die Glut
            // stand nur am Schlot und an der Stirn, die Mitte der 5 min jungen Zunge lag dunkel
            const sM = d > 0 ? hinterFront(n, x, z) : 0;
            let [T, fa] = [0, -1];
            if (h) {
                // DER NERV DER RINNE (`lavaRinneHaelt`, O(1) auf der Haut, die das Malen ohnehin rechnet)
                const rr = G.lavaRinneHaelt(h, ri.s, o.quer, ri.t);
                if (rr)
                    this._bruchMelden(
                        `LAVA_RINNE: ${rr} · Täter: gelaende-core.js (lavaRinneHaut)`,
                        new Error("rinne")
                    );
                // die Platte trägt IHR Alter, der offene Kern (FLOWGO `offen`) glüht nur in den Rissen (`_lavaKruste`) — bis hier mischte
                // jeder Texel 10 % Kern in die Platte (Wien-Mittel 1 216 K): der ganze Lappen glühte gleich orange, keine Platte dunkelte
                const ah = stirn ? Math.min(ri.t, sM / G.LAVA_ZEH.vHaut) : h.alterS;
                const [db, a] = [dickeByte(sM), ah < 120 ? Math.round(ah) : Math.round(ah / 10) * 10];
                T = haut(db, n, a);
                if (stirn) fa = G.lavaFugeAlter(ri.t, sM);
            } else if (d > 0) {
                T = haut(dickeByte(sM), n, hautAlter(n, sM));
                if (n.asche < G.LAVA_ZEH.aktivS) fa = G.lavaFugeAlter(n.asche, sM);
            }
            // DIE FUGE DES GESPEISTEN ZEHS (gelaende-core `lavaFugeAlter`, Hon et al. 1994): im Zeh von ≈ 1 m hinter der Front reißt
            // die Haut fortwährend bis auf die Schmelze, die Fuge trägt ihr Alter max(0, s − zehM)/vHaut — G trägt die Temperatur
            // ihrer Wand wie die Platte (≤ 254: die Fuge glüht in JEDEM Netz, `_lavaKruste`; 255 bleibt der offene Kern der Rinne,
            // nur im Netz der Schollen). Bis hier glühte am Zeh nur die Linie der Stirn, die Fugen alterten mit der Platte
            let gf = 0;
            if (fa >= 0) {
                const hk0 = hk;
                const pa = stirn ? Math.min(ri.t, sM / G.LAVA_ZEH.vHaut) : hautAlter(n, sM);
                const fb = G.lavaFugeHaelt(fa, pa);
                if (fb) this._bruchMelden(`LAVA: ${fb} · Täter: gelaende-core.js (lavaFugeAlter)`, new Error("fuge"));
                const Tf = haut(dickeByte(sM), n, fa < 120 ? Math.round(fa) : Math.round(fa / 10) * 10);
                hk = hk0;
                const f = (Tf - td) / (t0 - td);
                gf = f > 0 ? Math.min(254, Math.max(2, Math.round((G.GLUT_FLUES_STUFE + f * (1 - G.GLUT_FLUES_STUFE)) * 255))) : 0; // prettier-ignore
            }
            // der gespeiste Zeh ist noch nicht gebläht (Hon 1994: die Decke hebt sich in Stunden HINTER der Front): wo seine Fuge
            // glüht, trägt R keine Kluft — bis hier deckte die Kluft-Weite der Zunge (R > 0) jede Fuge, der Zeh lag ganz dunkel
            const [r0, g0, b0] = gf > 0 ? [0, gf, iv ? iv[2] : 0] : iv || [0, h && h.offen > 0 && ri.t < ri.s.tau ? 255 : 0, 0]; // prettier-ignore
            const neu = Ri[4 * k] !== r0 || Ri[4 * k + 1] !== g0 || Ri[4 * k + 2] !== b0;
            [Ri[4 * k], Ri[4 * k + 1], Ri[4 * k + 2], Ri[4 * k + 3]] = [r0, g0, b0, iv || g0 ? 255 : 0];
            // A (`_lavaByte`): 0 die kalte Decke (≤ 0 °C, der Schnee liegt), 1 warm, ≥ 2 die Glut und das flüssige Innere; außen der Saum
            const g = d > 0 ? this._lavaByte(T, flues.has(hk)) : n ? saum(n, x, z) : 0;
            // DER NERV DES GRUNDS (B13a, still bis zum Bruch): über 0 °C trägt das Byte die Wärme, sonst läge Schnee auf der Haut
            const grund = d > 0 && G.lavaGrundHaelt({ haut: T, byte: g });
            if (grund)
                this._bruchMelden(`LAVA: ${grund} · Täter: stamm/siedlung-wege.js (_lavaByte)`, new Error("grund"));
            const aus = d !== B[k] ? 2 : g !== A[k] || neu ? 1 : 0;
            [B[k], A[k]] = [d, g];
            return aus;
        });
    }

    // Die Lava EINER zentrierten Stufe ganz neu (nach ihrem Umzug, einer geladenen Welt).
    _lavaStufeMalen(stufe) {
        stufe.kronen.lava.fill(0);
        stufe.kronen.glut.fill(0);
        stufe.kronen.riss.fill(0);
        const zelle = (this._lavaZelle = this._lavaJeZelle());
        this._deckeStufeMalen(stufe, this._lavaGuesse(), (s, x0, z0, x1, z1) =>
            this._lavaFlaeche(s, x0, z0, x1, z1, zelle)
        );
        // die Flächen der Zungen gehen in die Schlange (`_lavaSchlangeMalen`): EINE Stufe, in Scheiben der Frist
        this._lavaSchlangeLegen(zelle.orte, stufe);
    }

    // DIE SCHLANGE DER ZUNGEN (C8): die Flächen zwischen den Zell-Mitten um jeden Ort der Bahn (dieselben vier wie
    // `_deckeStufeMalen`), je Fläche einmal, `stufe` nur sie (ihr Umzug) oder null (jede zentrierte); das Auge zuerst.
    _lavaSchlangeLegen(orte, stufe = null) {
        const [cs, Q, E] = [AnazhRealm.LIFE_FIELD.cell, (this._lavaSchlange ||= new Map()), new Map()];
        const si = stufe ? this.state.wegeKarte.stufen.indexOf(stufe) : -1;
        for (const o of orte) {
            // die Flächen reichen quer so weit wie der Saum der Zunge (`o.r`, `_lavaZungen`): bis hier legte jeder Ort nur die
            // zwei Zellen um sich — eine Zunge breiter als 16 m endete an der Kante der gelegten Flächen, gerade wie ein Lineal
            const [cx, cz, n] = [Math.floor(o.x / cs), Math.floor(o.z / cs), Math.ceil((o.r || 0) / cs)];
            for (let qj = cz - 1 - n; qj <= cz + n; qj++)
                for (let qi = cx - 1 - n; qi <= cx + n; qi++)
                    for (let v = 0; v < 4; v++) {
                        const k = qi + "," + qj + "," + v + "@" + si;
                        const [x0, z0] = [(qi + 0.5 + (v & 1) / 2) * cs, (qj + 0.5 + (v >> 1) / 2) * cs];
                        if (Q.has(k) || E.has(k)) continue;
                        // die Höhe der Fläche für den Blick (`_lavaSchlangeMalen`): der Grund, auf dem die Zunge liegt — dieselbe Lesung
                        // wie ihre Bahn (`_voxelSurfaceY`), nie `getTerrainHeightAt`, das vor der Hydrosphäre der Kachel fragte (Folge 58f9f819e9)
                        const y = this._voxelSurfaceY(x0 + cs / 4, z0 + cs / 4);
                        E.set(k, { k, x0, z0, y, stufe });
                    }
        }
        // die neuen hinter die wartenden (keine Fläche verhungert), unter sich das Auge zuerst
        const m = this._lodAuge() || { x: 0, z: 0 };
        const d = (e) => (e.x0 + cs / 4 - m.x) ** 2 + (e.z0 + cs / 4 - m.z) ** 2;
        for (const e of [...E.values()].sort((a, b) => d(a) - d(b))) Q.set(e.k, e);
    }

    // Die Schlange in Scheiben der EINEN Frist des Bilds (`_bauFrist`, nach ihr das Pflicht-Stück `_bauStueck`): je Fläche
    // 8 × 8 m in ihre Stufe(n) (node, Guss der OMEN 967 m: Mittel 0,3 ms, 504 Scheiben, 142 ms), wo die Decke sich änderte die
    // Nah-Wiese darüber neu. Bis hier malte EIN Takt jede Zelle der
    // Zunge (1 099 m: ~70 Zellen à 32 × 32 m, je Stufe, je Wärme-Byte) — die OMEN stand bei 348 ms je Bild (Koordinator 15.12.).
    // Gebot 7: der Preis folgt der Änderung im Schirm, nie der Länge der Zunge. Es malt nur die Fläche, die der Blick des Bilds
    // schneidet (`_frustumCache`, ±8 m um ihre Höhe); die übrigen warten in der Schlange, bis der Blick sie trifft — bis hier
    // malte ein laufender Guss außer Blick 1,97 ms je Bild (Koordinator 15.12., gegen 0,12 ms ohne Guss). Rückgabe: gemalte Flächen.
    _lavaSchlangeMalen() {
        const Q = this._lavaSchlange;
        const wk = this.state.wegeKarte;
        if (!Q || !Q.size || !wk || !this._lavaZelle) return 0;
        const [cs, zelle, frist] = [AnazhRealm.LIFE_FIELD.cell, this._lavaZelle, this._bauFrist("lava")];
        const [F, B] = [this._frustumCache, (this._lavaBlickBox ||= new THREE.Box3())];
        let n = 0;
        for (const [k, e] of Q) {
            const [x0, z0, h] = [e.x0, e.z0, cs / 2];
            if (F && !F.intersectsBox((B.min.set(x0, e.y - 8, z0), B.max.set(x0 + h, e.y + 8, z0 + h), B))) continue;
            if (!this._bauStueck("lava", performance.now() >= frist)) break;
            Q.delete(k);
            let neu = 0;
            for (const stufe of e.stufe ? [e.stufe] : wk.stufen)
                if (stufe.zentriert) neu = Math.max(neu, this._lavaFlaeche(stufe, x0, z0, x0 + h, z0 + h, zelle));
            if (neu >= 2) (this._nahRingNeuIn(x0, z0, x0 + h, z0 + h), this._nahStreuNeuIn(x0, z0, x0 + h, z0 + h));
            n++;
        }
        return n;
    }

    // DIE LAVA ZÜNDET (w28-lava-zuendet, aus `_lavaTakt`): solange ihre Decke heißer ist als die Zünd-Temperatur des Betts
    // daneben (die Zeile seines Stoffs, `tZuend` — dieselbe Zahl, aus der die Front ihre Zünd-Wärme rechnet), fängt jede der acht
    // Zellen um sie am nächsten Punkt ihres Rands zur Decke (`_brandEntfachen`: der Herd am Ort der Hitze, die Front läuft von
    // dort). Sie fragt wieder, wenn sich ändert, was ein Bett trägt oder erstickt: eine Tat heilt (`_tatGen`), die Nässe der
    // Welt wandert (in Zwanzigsteln) — in Ruhe kostet die heiße Decke einen Vergleich. Bis hier stand das Gras grün am Rand
    // der 1 377 °C heißen Decke. Rückgabe: wie viele Zellen fingen.
    _lavaZuendet(a) {
        const stand = (this._tatGen || 0) + "|" + Math.round((this.state.naesse || 0) * 20);
        const G = this._lavaGefragt || (this._lavaGefragt = new WeakMap());
        if (G.get(a) === stand) return 0;
        G.set(a, stand);
        const tK = this._lavaZustand(a).temperatur + 273.15;
        const cs = AnazhRealm.LIFE_FIELD.cell;
        const [cx, cz] = [Math.floor(a.x / cs), Math.floor(a.z / cs)];
        let n = 0;
        for (let dz = -1; dz <= 1; dz++)
            for (let dx = -1; dx <= 1; dx++) {
                const f = this._brandStoff(cx + dx, cz + dz);
                if (!f || !(tK > f.zeile.tZuend)) continue;
                if (!dx && !dz) continue; // ihre eigene Zelle ist Decke, kein Bett
                // der nächste Punkt der Nachbarin zur Mitte der Decke, einen Hauch in ihr; teilt sie eine Kante mit der Decke, zündet
                // der RAND der Decke auf seiner Länge (`ein`, je Achtel der Zelle ein Eintritt, `_brandWeg`): jeder dort, wo die
                // Decke nach außen endet (`_lavaDeckeAt` 0 — ab dort steht der Halm, `_wieseGrund`), im Viertelmeter gesucht
                const ex = (cx + (dx > 0 ? 1 : dx < 0 ? 0 : 0.5)) * cs + dx * 0.01;
                const ez = (cz + (dz > 0 ? 1 : dz < 0 ? 0 : 0.5)) * cs + dz * 0.01;
                const ein = [];
                if (!dx !== !dz)
                    for (let i = -4; i <= 4; i++) {
                        const [qx, qz] = [ex + (dx ? 0 : (i * cs) / 8.02), ez + (dz ? 0 : (i * cs) / 8.02)];
                        let d = -cs / 8;
                        while (d < cs / 4 && this._lavaDeckeAt(qx + dx * d, qz + dz * d) > 0) d += 0.25;
                        ein.push(qx + dx * d, qz + dz * d);
                    }
                // ein Akt DIESER Seite (jede Seite trägt die Tat der Lava und zündet aus ihr), zur Uhr des Felds
                const akt = { art: "brand", w: this.state.spielZeit, x: ex, z: ez, ein: ein.length ? ein : null };
                if (this._feldAkt(akt, false)) n++;
            }
        return n;
    }

    // DER TAKT DER LAVA (aus `_tickWegeKarte`, höchstens je `LAUB_STREU.uploadMs`): die Temperatur jeder Decke ist eine Funktion
    // der Welt-Zeit (`_lavaZustand`) — ändert sich ihr Byte (sie kühlt, ein Sprung der Uhr, ein neuer Guss), malt ihre Zelle neu; eine
    // andere Liste der Taten (eine geladene Welt) leert die Decken und malt jede Lava neu. Ohne Lava kostet er einen Vergleich.
    _lavaTakt(jetzt) {
        // die Flächen der Zungen malen in jedem Bild ihre Scheibe der Frist (`_lavaSchlangeMalen`)
        this._lavaSchlangeMalen();
        if (jetzt - (this._lavaTaktT || -Infinity) < AnazhRealm.LAUB_STREU.uploadMs) return;
        this._lavaTaktT = jetzt;
        const wk = this.state.wegeKarte;
        const L = this.state.worldMeta && this.state.worldMeta.taten;
        // ein anderer Satz Güsse des Ereignisses (`_ereignisGuesseSetzen`: Fenster, Güsse, Erbgut) gilt wie eine andere Liste
        const E = this._lavaGuesseDesEreignisses();
        if (L !== this._lavaListe || E !== this._lavaEreignisListe) {
            // eine andere Welt: ihre Laven fallen, jede Decke der neuen malt ihre Zelle (und die Nah-Wiese darüber) neu
            this._lavaListe = L;
            this._lavaEreignisListe = E;
            this._lavaGemalt = new WeakMap();
            if (this._lavaSchlange) this._lavaSchlange.clear();
            for (const stufe of wk ? wk.stufen : []) {
                const kr = stufe.kronen;
                kr.lava.fill(0);
                kr.glut.fill(0);
                if (kr.riss) kr.riss.fill(0); // der Inflationsriss eines gegangenen Stroms fällt mit seiner Decke
                kr.schmutz = [0, kr.N - 1, 0, kr.N - 1];
            }
        }
        const gemalt = this._lavaGemalt;
        const I = this._lavaGuesse();
        if (!I.length) return;
        const cs = AnazhRealm.LIFE_FIELD.cell;
        const [neu, zelle] = [new Set(), (this._lavaZelle = this._lavaJeZelle())];
        for (const a of I) {
            // der Saum wächst mit der gestrahlten Wärme (`lavaStrahlung`, monoton im Alter): seine Stufe ist ein Viertel-Oktav des Alters
            const alterS = (this._weltStunde() - a.h) * AnazhRealm.WELT_GESETZ_ERDE.kalender.stundeS;
            const g =
                Math.round(this._lavaWaerme(a) * 255) + 256 * Math.round(4 * Math.log2(1 + Math.max(0, alterS) / 60));
            if (gemalt.get(a) === g) continue;
            gemalt.set(a, g);
            // die Zunge des Gusses mit Rate (`_lavaZungen`): jede Fläche ihrer Bahn geht in die Schlange der Frist
            if (a.Q > 0) this._lavaSchlangeLegen(zelle.orte.filter((o) => o.a === a));
            const [cx, cz] = [Math.floor(a.x / cs), Math.floor(a.z / cs)];
            if (neu.has(cx + "," + cz)) continue;
            neu.add(cx + "," + cz);
            this._deckeMalen(cx, cz, (s, x0, z0, x1, z1) => this._lavaFlaeche(s, x0, z0, x1, z1, zelle));
        }
        // der Rand der heißen Decke zündet das Bett daneben — NACH dem Malen: er sucht sein Ende in den Bytes der Decke
        // (`_lavaZuendet`; davor lagen sie leer, die Eintritte standen 2 m in der Zelle der Lava: gate:stand-takt L2-DECKE)
        for (const a of I) this._lavaZuendet(a);
    }

    // Die EINE Ausdehnung einer Form um ihre Achse (Malen und Siedlungs-Hülle): ein gedrehter Kasten reicht bis zur
    // Diagonale — max(ex, ez) beschnitt die Ecken (ein um 45° gedrehtes Quadrat wurde zum Achteck); die Fläche eines Plans
    // (`zone`) bis zur Ecke ihrer Hülle.
    static _wegeFormRadius(f) {
        if (f.typ === "zone") return Math.hypot(f.q.huelle[2] - f.q.huelle[0], f.q.huelle[3] - f.q.huelle[1]) / 2;
        return f.halb + (f.saum || 0) + (f.typ === "kasten" ? Math.hypot(f.ex, f.ez) : 0);
    }

    // Der EINE Abstand eines Punkts zu einer Form (m, innen negativ): der gedrehte Kasten um (ax, az) mit den Halbachsen ex/ez
    // und der Drehung phi (yaw wie der alte Pool), das Segment als Kapsel um seine Mittellinie (`halb`), die Fläche eines Plans
    // (`zone`: ihre Zone `q` um den Ort ox/oz) mit dem Rand ihres Gesetzbuchs (fachwerk `genesisZoneRand`, dieselbe Geometrie wie
    // die Natur-Wand des Orts). Leser: der Maler (`_wegeKarteMale`) und die Natur-Wand (`_aufWeg`) — der Boden zeigt den Weg, wo
    // die Natur ihm weicht. Drehung und Länge merkt die Form beim ersten Ruf.
    static _wegeFormAbstand(f, px, pz) {
        if (f.typ === "zone") {
            const rand = globalThis.__fachwerkCore.genesisZoneRand;
            let d = rand(f.q, px - f.ox, pz - f.oz);
            for (const w of f.ohne) d = Math.max(d, -rand(w, px - f.ox, pz - f.oz));
            return d;
        }
        if (f.typ === "kasten") {
            if (f._co === undefined) {
                f._co = Math.cos(f.phi || 0);
                f._si = Math.sin(f.phi || 0);
            }
            const rx = px - f.ax;
            const rz = pz - f.az;
            const u = f._co * rx - f._si * rz;
            const v = f._si * rx + f._co * rz;
            const lx = Math.abs(u) - f.ex;
            const lz = Math.abs(v) - f.ez;
            const d = Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) + Math.min(Math.max(lx, lz), 0);
            // die Gehre am Stoß ist ein Keil (flur-core `keil` [ku, kv, kd], flur27): der Kasten geschnitten an der Halbebene
            // ku·u + kv·v ≤ kd — dieselbe Probe wie `flurImStueck`
            return f.keil ? Math.max(d, f.keil[0] * u + f.keil[1] * v - f.keil[2]) : d;
        }
        const dx = f.bx - f.ax;
        const dz = f.bz - f.az;
        if (f._ll === undefined) f._ll = dx * dx + dz * dz;
        let h = f._ll > 1e-6 ? ((px - f.ax) * dx + (pz - f.az) * dz) / f._ll : 0;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        return Math.hypot(px - (f.ax + dx * h), pz - (f.az + dz * h)) - f.halb;
    }

    // DER SAUM DER ERDE an (x, z) (`WEGE_KARTE.saum`): die getretene Erde `e` (0 … 1, bilinear aus der Karte) verschoben um das
    // Rauschen des Bodens im Rampen-Inneren — die CPU-Seite des Boden-Shaders (`_wegeBodenFarbe`, dieselbe Probe `rauschRaum`
    // des Gelände-Kerns wie der Rausch-Atlas): Boden, Wiese und Streu lesen EINEN Rand.
    static _wegeErdeSaum(e, x, z) {
        const S = AnazhRealm.WEGE_KARTE.saum;
        if (!(e > 0 && e < S.kern)) return e;
        const w = (4 * S.amp * e * (S.kern - e)) / (S.kern * S.kern);
        const v = e + w * globalThis.__gelaendeCore.rauschRaum(x * S.freq, z * S.freq, S.schicht);
        return v < 0 ? 0 : v > 1 ? 1 : v;
    }

    // DIE HÖHE AUF DEM GITTER (A162): ein Gedächtnis der Höhen-Funktion `h(x, z)` für EINEN Maler-Lauf — je Gitterpunkt
    // (Kante `WEGE_KARTE.ausbissGitterM`) einmal gefragt, dazwischen bilinear; wegwerfbar mit dem Lauf, nie falsch an den Ecken. Leser: der
    // Ausbiss des Rasen-Malers (`_wegeKarteMale`), dessen Gewicht über den Hof des Erzkörpers (Meter, `lagerAusbiss`) glatt läuft.
    static _wegeHoeheGitter(h) {
        const g = AnazhRealm.WEGE_KARTE.ausbissGitterM;
        const ecken = new Map();
        const ecke = (ix, iz) => {
            const k = ix * 4194304 + iz;
            let y = ecken.get(k);
            if (y === undefined) ecken.set(k, (y = h(ix * g, iz * g)));
            return y;
        };
        return (x, z) => {
            const ix = Math.floor(x / g);
            const iz = Math.floor(z / g);
            const fx = x / g - ix;
            const fz = z / g - iz;
            const a = ecke(ix, iz) + (ecke(ix + 1, iz) - ecke(ix, iz)) * fx;
            const b = ecke(ix, iz + 1) + (ecke(ix + 1, iz + 1) - ecke(ix, iz + 1)) * fx;
            return a + (b - a) * fz;
        };
    }

    // Das Gewicht EINER Form am Punkt (0 … 1): voll ab −rand innen, 0 ab +rand außen, dazwischen smoothstep — an der Kante 0,5.
    // Leser: der Maler (`_wegeKarteMale`) und die Linse des Vorplatzes (gate:settlement Teil O) — DIESELBE Zahl.
    // `aussen` (optional, ≥ rand): DER SAUM DES TRITTS (haus-saum-1, `WEGE_KARTE.saum.aussenM`) — außerhalb der Kante fällt das Gewicht
    // von ½ nicht über `rand`, sondern über `aussen` auf 0 (½ · smoothstep), innen bleibt die Rampe: die Form behält ihre Kante (½),
    // die Wiese dünnt vor ihr über die Zone des Tritts aus.
    static _wegeFormGewicht(f, px, pz, rand, aussen = rand) {
        const d = AnazhRealm._wegeFormAbstand(f, px, pz);
        if (d > 0 && aussen > rand) {
            const s = 1 - d / aussen;
            return s <= 0 ? 0 : 0.5 * s * s * (3 - 2 * s);
        }
        const q = (rand - d) / (2 * rand);
        if (q <= 0) return 0;
        return q >= 1 ? 1 : q * q * (3 - 2 * q);
    }

    // Die Lage EINES Punkts zum Bord der Fahrbahn `f` (0 … 1, LINEAR über ±rand um ihren Rand: 0 ab +rand außen, ½ am Bord,
    // 1 ab −rand innen). Leser: der Maler (`_wegeKarteMale`) und die Linse des Weg-Körpers — DIESELBE Zahl.
    static _wegeFahrLage(f, px, pz, rand) {
        const q = (rand - AnazhRealm._wegeFormAbstand(f, px, pz)) / (2 * rand);
        return q <= 0 ? 0 : q >= 1 ? 1 : q;
    }

    // DER SCHUB EINER KARTE um (di, dj) Texel (der Umzug ihres Fensters): neu[j][i] = alt[j + dj][i + di] je `k` Kanälen, was keine
    // Quelle hat, wird `leer`; der Rahmen außerhalb [a, b] bleibt `leer` (der Rand-Texel der Wege-Karte). → die Streifen in [a, b]
    // ([i0, i1, j0, j1], geleert), deren Quelle außerhalb lag — die Spalten über die volle Höhe, die Zeilen ohne sie (keine Ecke
    // doppelt) —, oder null bei einem Sprung über das Fenster (dann malt der Aufrufer ganz). Die Zeilen-Folge folgt dem Vorzeichen
    // (nie eine Quelle überschreiben), dieselbe Regel wie der Kronen-Umzug (`_kronenStreuUmzug`). Leser: die Wege und die Flüsse.
    static _karteSchieben(d, N, k, di, dj, a, b, leer) {
        if (Math.abs(di) > b - a || Math.abs(dj) > b - a) return null;
        const len = N - Math.abs(di);
        const src0 = Math.max(0, di);
        const dst0 = Math.max(0, -di);
        for (let n = 0; n < N; n++) {
            const j = dj >= 0 ? n : N - 1 - n;
            const sj = j + dj;
            if (sj < 0 || sj >= N) {
                d.fill(leer, j * N * k, (j + 1) * N * k);
                continue;
            }
            if (di !== 0 || dj !== 0) d.copyWithin((j * N + dst0) * k, (sj * N + src0) * k, (sj * N + src0 + len) * k);
            if (di > 0) d.fill(leer, (j * N + len) * k, (j + 1) * N * k);
            else if (di < 0) d.fill(leer, j * N * k, (j * N + dst0) * k);
        }
        // der Rahmen außerhalb [a, b] (er trug nach dem Schub Bytes von innen)
        for (let j = 0; j < N; j++)
            if (j < a || j > b) d.fill(leer, j * N * k, (j + 1) * N * k);
            else {
                d.fill(leer, j * N * k, (j * N + a) * k);
                d.fill(leer, (j * N + b + 1) * k, (j + 1) * N * k);
            }
        const streifen = [];
        if (di > 0) streifen.push([Math.max(a, b - di + 1), b, a, b]);
        else if (di < 0) streifen.push([a, Math.min(b, a - di - 1), a, b]);
        const [zi0, zi1] = [di < 0 ? a - di : a, di > 0 ? b - di : b];
        if (dj > 0 && zi0 <= zi1) streifen.push([zi0, zi1, Math.max(a, b - dj + 1), b]);
        else if (dj < 0 && zi0 <= zi1) streifen.push([zi0, zi1, a, Math.min(b, a - dj - 1)]);
        for (const [i0, i1, j0, j1] of streifen)
            for (let j = j0; j <= j1; j++) d.fill(leer, (j * N + i0) * k, (j * N + i1 + 1) * k);
        return streifen;
    }

    // Die Grenze der NAH-Stufe als Bruchteil ihres Fensters (relativ zur Mitte, je Achse): zwei Texel vor dem Rand,
    // damit die bilineare Probe nie den leeren Rand-Texel liest. CPU-Leser und Boden-Shader lesen dieselbe Zahl.
    static _wegeStufeNah(N) {
        return 0.5 - 2 / N;
    }

    // Eine Form in EINE Stufe malen (nur innerhalb des Fensters, der Rand-Texel bleibt 0 — Clamp-to-Edge liest
    // außerhalb nichts). Segment: Kapsel-Abstand zur Mittellinie; Rechteck: gedrehter Kasten-Abstand. Der Rand
    // fällt über ±rand weich (smoothstep; rand = max(randM, randMinM der Stufe) — die ferne Stufe trägt 2-m-Texel,
    // ein schmaler Feldweg zerfiele dort sonst in Punkte), Kanal und Vorzeichen nach dem Belag der Form (`wert`, ohne ihn +,
    // `WEGE_KARTE.belag`); überlappende Formen: die positive Art schlägt die negative (der Weg über den Rasen), je Art das
    // Maximum. DIE DECKENDE FORM (`deckt`, der Grund der Häuser): in ihr liest jede bilineare Probe (Shader und
    // `_wegeFeldAt`) volle Erde — der Kasten wächst um die Spanne der Probe (je Welt-Achse ein Texel, in seinen Rahmen
    // gedreht t · (|cos φ| + |sin φ|)) und seinen weichen Rand (½ Texel der Stufe, nie der Feldweg-Boden `randMinM`): der
    // Übergang liegt ganz vor der Wand, wo die Büschel ohnehin ihre Reichweite halten (`erdbauGrund`). `c` (optional,
    // [i0, i1, j0, j1] in Texeln): nur dieses Rechteck — der Streifen eines Umzugs (`_karteSchieben`).
    _wegeKarteMale(stufe, f, c) {
        if (f.kanal < 0) return; // eine Fläche ohne Boden-Kanal (der Gras-Anger) bleibt Wiese
        const S = stufe.S;
        const N = stufe.N;
        const t = S.texelM;
        let rand;
        if (f.deckt) {
            if (f.typ !== "kasten") throw new Error(`Wege-Karte: nur ein Kasten deckt (Form ${f.typ})`);
            rand = t / 2;
            const w = t * (Math.abs(Math.cos(f.phi || 0)) + Math.abs(Math.sin(f.phi || 0))) + rand;
            f = { ...f, ex: f.ex + w, ez: f.ez + w };
        } else rand = Math.max(f.rand !== undefined ? f.rand : AnazhRealm.WEGE_KARTE.randM, S.randMinM);
        // DER GEMALTE SAUM (der gepflasterte Gehweg einer Gasse, `_stlWegeBuild`): der Maler deckt die Form um ihn breiter, die Form
        // selbst bleibt die Fahrbahn — EINE gemerkte Mal-Form je Gasse
        // DIE FAHRBAHN IST DIE ZWEITE HÖHE DES PFLASTERS (w28-weg-koerper, fachwerk WEG_GESETZ, `fahr` an der Form der Fahrstraße):
        // das Pflaster trägt bis `gehAnteil` seine Deckung (wie bisher das Gewicht der Form: der Gehweg, der Platz), darüber die
        // Lage zum Bord — LINEAR über ±`fahrRandM` um den Rand der Fahrbahn (`_wegeFahrLage`: am Bord ½, in der Fahrbahn 1). Die
        // bilineare Probe einer linearen Rampe trägt die gerade Bordlinie genau, der Boden-Stoff liest aus ihr den Abstand zum
        // Bord in Metern (`_wegBord`). Je Texel das Maximum (wie jede Art): die Mischung kennt weiter keine Reihenfolge.
        const WK = AnazhRealm.WEGE_KARTE;
        const fahr = f.fahr ? f : null;
        const fahrRand = fahr ? Math.max(WK.fahrRandM, S.randMinM) : 0;
        if (f.saum) f = f._mal || (f._mal = { ...f, halb: f.halb + f.saum, saum: 0 });
        const x0w = stufe.mitteX - S.fensterM / 2;
        const z0w = stufe.mitteZ - S.fensterM / 2;
        const wert = f.wert || 1;
        // die getretene Erde (Kanal 0 +) trägt den Saum des Tritts außerhalb ihrer Kante (`_wegeFormGewicht` `aussen`)
        const erde = f.kanal === 0 && wert > 0;
        const aussen = erde ? Math.max(WK.saum.aussenM, rand) : rand;
        const rest = Math.max(aussen, fahrRand - (fahr ? fahr.saum || 0 : 0));
        let [hx, hz] = Array(2).fill(AnazhRealm._wegeFormRadius(f) + rest);
        // DER KASTEN MALT NUR SEIN BAND (auge 7, same.preis): die Texel, deren Mitte im gedrehten Kasten samt seinem weichen Rand
        // liegt — je Zeile die Spanne, in der |u| ≤ ex + r und |v| ≤ ez + r (u, v sein Rahmen, `_wegeFormAbstand`); außerhalb ist
        // das Gewicht 0, die Bytes bleiben dieselben. Bis hier ging der Maler das Quadrat um seinen Umkreis (2 · √(ex² + ez²) je
        // Achse): an der Meister-Welt trugen die Äcker (lange Streifen der Flur, gedreht) 95–99 % der Mal-Zeit eines Orts —
        // 1,1–1,8 s je Plan und Stufe —, 3,3-mal so viele Texel wie ihr umschließendes Rechteck. Profi-Band: Unity integriert
        // Lade-Arbeit im Haupt-Faden 2–10 ms je Bild (Application.backgroundLoadingPriority Low/Normal), 50 ms unter dem Ladeschirm.
        let kz = null;
        if (f.typ === "kasten") {
            const [co, si, ri] = [Math.cos(f.phi || 0), Math.sin(f.phi || 0), f.halb + (f.saum || 0) + rest];
            kz = { co, si, eu: f.ex + ri, ev: f.ez + ri };
            [hx, hz] = [Math.abs(co) * kz.eu + Math.abs(si) * kz.ev, Math.abs(si) * kz.eu + Math.abs(co) * kz.ev];
        }
        // DER KREIS MALT NUR SEINE SEHNE (flur7, die Weide der Gemarkung: ein Segment ohne Länge): je Zeile die Texel in seinem
        // Radius samt Rand, innerhalb des vollen Kerns (Abstand < halb − rand) das Gewicht 1 ohne Probe — die Kosten tragen die
        // Texel der Fläche, nie ihr Quadrat
        const kr = f.typ === "segment" && f.ax === f.bx && f.az === f.bz && !kz ? f.halb + rest : 0;
        const kern = kr ? Math.max(0, f.halb - rand) : 0;
        const minX = Math.min(f.ax, f.bx) - hx;
        const maxX = Math.max(f.ax, f.bx) + hx;
        const minZ = Math.min(f.az, f.bz) - hz;
        const maxZ = Math.max(f.az, f.bz) + hz;
        const i0 = Math.max(c ? c[0] : 1, Math.floor((minX - x0w) / t));
        const i1 = Math.min(c ? c[1] : N - 2, Math.ceil((maxX - x0w) / t));
        const j0 = Math.max(c ? c[2] : 1, Math.floor((minZ - z0w) / t));
        const j1 = Math.min(c ? c[3] : N - 2, Math.ceil((maxZ - z0w) / t));
        if (i1 < i0 || j1 < j0) return;
        // Der EINE Maler hält die Leer-Marke: jede gemalte Form (Siedlung, Trittfläche, Fenster-Umzug) macht die Stufe
        // nicht-leer, der nächste Umzug lädt sie leer hoch — kein Maler kann die Marke vergessen.
        stufe.wegeLeer = false;
        const daten = stufe.daten;
        const { voll, null: nul } = WK;
        const stein = f.kanal === WK.belag.pflaster.kanal && wert === WK.belag.pflaster.wert;
        // DER BELAG SCHLÄGT DEN ACKER (markt-planum 5): wo eine Fläche eines Plans Belag trägt — getretene Erde (Kanal 0 +: Gasse,
        // Vorplatz, der Grund der Häuser) oder Pflaster (Kanal 1 −: Platz, Saum, Zwickel, Gasse) —, liegt kein Acker, gleich welcher
        // Plan zuerst malte: der Acker (Kanal 1 +) trägt je Texel höchstens, was der Belag frei lässt (voll − Erde, nichts auf
        // Pflaster), und jeder Belag nimmt ihm dort, was er deckt. Bis hier schlug im Kanal 1 das Positive das Negative: der Acker
        // eines Nachbar-Orts lag über dem Pflaster des Markts (stadt-voll nach dem Weg über stadt, main 9551b2fb: 405 Zellen des
        // Platzes, 2 373 Halme der Frucht zwischen den Ständen). Im Kanal 0 schlägt weiter die Erde den Rasen (der Weg über die Wiese).
        const acker = f.kanal === 1 && wert > 0;
        // die Zelge des Ackers und die Stufe seines Anteils in B (`_zelgeCode`: je Zelge ein Band des Bytes, in ihm die Stufe des Loses,
        // flur29), mit dem Gewicht der Form: je Texel das mit dem größten Betrag. DIE LAGE IM STREIFEN in A (flur28, flur-core `flurFurche`): s = v / ez quer zum Kasten
        // (0 der Scheitel des Wölbackers, ±1 seine Grenzfurche) — linear im Texel, der Boden-Stoff liest aus ihr Richtung, Breite
        // und Lage der Furchen (`_ackerFurche`). Bis flur28 trug A das Gewicht der Zelge 1: der Acker lag als flache Farbe.
        const zv = acker ? AnazhRealm._zelgeCode(f.zelge, f.los) : 0;
        if (acker && f.typ === "kasten" && f._co === undefined) AnazhRealm._wegeFormAbstand(f, f.ax, f.az); // sein Rahmen (_co, _si)
        const KN = WK.kanaele;
        // DER AUSBISS DES ERZKÖRPERS (B20, gelaende-core `lagerAusbiss`): der Rasen (Kanal 0 −) deckt den bloßen Fels der
        // Lagerstätte nicht — sein Gewicht × (1 − Ausbiss), derselbe Ausbiss, den der Stoff je Ecke und am Punkt als Fels trägt.
        // Bis B20 lag die Wiese des Dorfs über Eisenhut und Gangquarz (lager:2, Rasen über dem Ausbiss 100 %). Ohne Lagerstätte
        // bleibt der Maler byte-gleich.
        const GK = f.kanal === 0 && wert < 0 ? globalThis.__gelaendeCore : null;
        const geo = GK ? GK.felsGeologie(this._gelaende()) : null;
        const lager = geo && geo.lager ? geo : null;
        const lagerY = lager && !GK.LAGER_FELS.koerper[lager.lager].steil;
        // die Höhe des Ausbisses: ein Gedächtnis der Höhen-Funktion je Form auf dem Gitter `WEGE_KARTE.ausbissGitterM` (Schlüssel: Gitterpunkt),
        // bilinear zwischen den vier Ecken — bis A162 fragte jeder Texel `getTerrainHeightAt`, auf kalten Spalten das ganze Genom
        // (OMEN 17.12. reise 30 31: 16,1 s in EINER Aufgabe; Band RAIL ≤ 50 ms je Aufgabe, Google 2015)
        const hoehe = lagerY ? AnazhRealm._wegeHoeheGitter((x, z) => this.getTerrainHeightAt(x, z)) : null;
        const ausbiss = lager ? (px, pz) => GK.lagerAusbiss(lager, px, hoehe ? hoehe(px, pz) : 0, pz) : null;
        for (let j = j0; j <= j1; j++) {
            const pz = z0w + (j + 0.5) * t;
            let [ia, ib] = [i0, i1];
            if (kz) {
                // die Spanne der Zeile: co · rx ∈ [si · rz ± eu], si · rx ∈ [−co · rz ± ev] (rx, rz zur Mitte), ein Texel Spiel
                const rz = pz - f.az;
                let lo = -Infinity;
                let hi = Infinity;
                for (let s = 0; s < 2; s++) {
                    const k = s ? kz.si : kz.co;
                    const m = s ? -kz.co * rz : kz.si * rz;
                    const e = s ? kz.ev : kz.eu;
                    if (Math.abs(k) > 1e-9) {
                        const a = (m - e) / k;
                        const b = (m + e) / k;
                        lo = Math.max(lo, Math.min(a, b));
                        hi = Math.min(hi, Math.max(a, b));
                    } else if (Math.abs(m) > e) lo = Infinity;
                }
                if (!(lo <= hi)) continue;
                ia = Math.max(i0, Math.floor((f.ax + lo - x0w) / t - 0.5) - 1);
                ib = Math.min(i1, Math.ceil((f.ax + hi - x0w) / t - 0.5) + 1);
            }
            // der Kreis: seine Sehne samt Rand [ia, ib], der volle Kern [ka, kb] (Abstand < halb − rand: das Gewicht 1) — trägt er
            // Rasen (Kanal 0 −), malt der Kern in EINEM Lauf ohne Probe (je Texel die Regel des Rasens: nur wo keine Erde liegt, das
            // Stärkere), Rand und jede andere Art durch die Probe
            let [ka, kb] = [ib + 1, ib];
            if (kr) {
                const rz = pz - f.az;
                const w2 = kr * kr - rz * rz;
                if (!(w2 > 0)) continue;
                const w = Math.sqrt(w2);
                ia = Math.max(i0, Math.floor((f.ax - w - x0w) / t - 0.5) - 1);
                ib = Math.min(i1, Math.ceil((f.ax + w - x0w) / t - 0.5) + 1);
                const wk2 = kern * kern - rz * rz;
                if (wk2 > 0) {
                    const wk = Math.sqrt(wk2);
                    const innen = (i) => (x0w + (i + 0.5) * t - f.ax) ** 2 < wk2;
                    ka = Math.max(ia, Math.ceil((f.ax - wk - x0w) / t - 0.5));
                    kb = Math.min(ib, Math.floor((f.ax + wk - x0w) / t - 0.5));
                    while (ka <= kb && !innen(ka)) ka++;
                    while (kb >= ka && !innen(kb)) kb--;
                }
            }
            const rasenLauf = kr && f.kanal === 0 && wert < 0 && ka <= kb && !lager;
            for (let i = ia; i <= ib; i++) {
                if (rasenLauf && i === ka) {
                    const v = Math.round(voll) * wert;
                    for (let k = (j * N + ka) * KN, e = (j * N + kb) * KN; k <= e; k += KN) {
                        const alt = daten[k] - nul;
                        if (alt <= 0 && v < alt) daten[k] = v + nul;
                    }
                    i = kb;
                    continue;
                }
                const px = x0w + (i + 0.5) * t;
                const q = i >= ka && i <= kb ? 1 : AnazhRealm._wegeFormGewicht(f, px, pz, rand, aussen);
                if (!(q > 0)) continue;
                const k0 = (j * N + i) * KN;
                if (zv) {
                    const z = Math.round(q * voll * zv);
                    if (Math.abs(z) > Math.abs(daten[k0 + 2] - nul)) daten[k0 + 2] = z + nul;
                }
                const k = k0 + f.kanal;
                let m = q;
                if (ausbiss) m *= 1 - ausbiss(px, pz);
                if (stein) {
                    m *= WK.gehAnteil;
                    if (fahr) m += AnazhRealm._wegeFahrLage(fahr, px, pz, fahrRand) * (1 - WK.gehAnteil);
                }
                let v = Math.round(m * voll) * wert;
                const alt = daten[k] - nul;
                if (acker) {
                    if (alt < 0) continue; // auf Pflaster kein Acker
                    v = Math.min(v, voll - Math.max(0, daten[k0] - nul)); // auf Erde nur, was sie frei lässt
                    if (v > alt) {
                        daten[k] = v + nul;
                        if (f.typ === "kasten") {
                            const s = (f._si * (px - f.ax) + f._co * (pz - f.az)) / f.ez;
                            daten[k0 + 3] = Math.round((s < -1 ? -1 : s > 1 ? 1 : s) * voll) + nul;
                        }
                    }
                } else if (f.kanal === 1 && wert < 0) {
                    if (alt > 0 || v < alt) daten[k] = v + nul; // das Pflaster deckt den Acker
                } else if (wert > 0 ? v > alt : alt <= 0 && v < alt) daten[k] = v + nul;
                if (erde && daten[k0 + 1] - nul > voll - (daten[k0] - nul))
                    daten[k0 + 1] = Math.max(0, voll - (daten[k0] - nul)) + nul; // die Erde nimmt dem Acker, was sie deckt
            }
        }
    }

    // Jede Stufe folgt dem Spieler (Umzug ab ihrem `umzugM`, Mitte auf ihr Texel-Raster gerastet): leeren, die
    // Formen der Siedlungen im Fenster neu malen (die Hülle je Siedlung verwirft ferne in O(1) — die Kosten binden an
    // die Nähe, nie an die Zahl besuchter Siedlungen), EIN Upload je umgezogener Stufe.
    _tickWegeKarte(playerPos) {
        const wk = this.state.wegeKarte;
        if (!wk || !playerPos) return;
        const jetzt = performance.now();
        // der Pfad erholt sich am Tag-Wechsel (EIN Vergleich je Takt)
        const tag = Math.floor(this._weltTag());
        if (this._trittTag !== tag) {
            this._trittTag = tag;
            this._trittErholen();
        }
        this._lavaTakt(jetzt); // die Glut der Lava im Boden folgt der Welt-Zeit (`_lavaTakt`)
        const regionen = this._flussKarteStand();
        // DIE FRIST DES GANGS (A233): dieselbe wie die Suche des Belags (`_entwurfBelagSuche`, 8eb29cb723) — ein Zwanzigstel des
        // letzten Bilds, 0,8 bis 10 ms; ALLE Stufen teilen sie in einem Takt
        const frist = Math.min(
            10,
            Math.max(0.8, ((this._uhr && this._uhr.letzt && this._uhr.letzt.frameMs) || 0) / 20)
        );
        const ende = jetzt + frist;
        for (const stufe of wk.stufen) {
            const S = stufe.S;
            // DER GANG (A233): ein volles Fenster (der Sprung über das Fenster, ein neuer Grund) malt in Kacheln unter der Frist in
            // seine hinteren Puffer, nah zuerst; bis es ganz ist, steht das alte Bild mit SEINER Mitte — Shader und CPU-Leser
            // (Tritt, Wiese, Erholung) lesen nie ein halbes Fenster. Bis hier malte jeder Sprung jede Stufe am Stück: Wege,
            // Kronen und Flüsse von 1024² Texeln in EINEM Bild, 665 ms an der OMEN nach `reise 30 120`.
            if (this._wegeGangEigen(stufe)) {
                if (stufe.grundNeu) stufe.gang.geregt.add("wege"); // die Welt regte sich: der Gang wird fertig, dann neu
            } else if (
                !stufe.zentriert ||
                Math.hypot(playerPos.x - stufe.mitteX, playerPos.z - stufe.mitteZ) >= S.umzugM
            ) {
                const war = stufe.zentriert ? [stufe.mitteX, stufe.mitteZ] : null;
                const raster = S.texelM * 16;
                const mx = Math.round(playerPos.x / raster) * raster;
                const mz = Math.round(playerPos.z / raster) * raster;
                if (war && AnazhRealm._wegeGangSprung(stufe, war, mx, mz))
                    this._wegeGangBeginn(stufe, mx, mz, regionen, true);
                else {
                    stufe.mitteX = mx;
                    stufe.mitteZ = mz;
                    stufe.zentriert = true;
                    // DER UMZUG SCHIEBT (w11-stoss): Wege und Flüsse tragen ihr Bild um den Versatz und malen nur die freigelegten
                    // Streifen (`_karteSchieben`), wie die Kronen-Streu (`_kronenStreuUmzug`) — bis hier malte jeder Umzug beide
                    // Karten ganz neu (1024² Texel, je Texel jede Form im Fenster): ein Bild von 125–285 ms im Gehen und Fahren
                    // (Radeon, profiband.K4, `_tickWegeKarte › _wegeStufeMalen › _wegeKarteMale`, zoneRand des Gesetzbuchs).
                    this._wegeStufeMalen(stufe, war);
                    if (stufe.U) stufe.U.mitte.value.set(stufe.mitteX, stufe.mitteZ);
                    this._kronenStreuUmzug(stufe, war);
                    this._flussKarteSchub(stufe, war);
                }
            } else if (stufe.grundNeu) {
                // ein Grund fiel oder ein Ort plante neu (S4): die Stufe malt ihre Flächen neu, im Gang (die Flüsse und die Kronen
                // tragen eigene Bytes)
                this._wegeGangBeginn(stufe, stufe.mitteX, stufe.mitteZ, regionen, false);
            }
            // ein Haus legte seinen Grund (`_erdbauWirkt` `dazu`): nur seine Boxen malen — auch nach einem Umzug, dessen
            // Streifen den Rest des Fensters nicht berührten (w28-stadt-netz)
            if (stufe.grundDazu) this._wegeStufeMalen(stufe, null, stufe.grundDazu);
            stufe.grundNeu = false;
            stufe.grundDazu = null;
            // ein neuer Tritt (`_tritt`) geht gebündelt hoch, höchstens ein Upload je `TRITT.uploadMs`
            if (stufe.trittHoch && !(jetzt - (stufe.trittUpload || -Infinity) < AnazhRealm.TRITT.uploadMs)) {
                this._wegeSchichtHoch(stufe.tex, stufe.schicht);
                [stufe.trittHoch, stufe.trittUpload] = [false, jetzt];
            }
            if (stufe.gang) this._wegeGangSchritt(stufe, ende);
            this._flussKarteAbgleich(stufe, regionen, ende);
            this._kronenHoch(stufe, jetzt);
        }
    }

    // Springt die Mitte einer Stufe über ihr Fenster (`_karteSchieben` der Wege trüge keinen Texel), malt sie ein volles Fenster
    // (rein). Die Flüsse (b − a = N − 1) und die Kronen (halbe Texel-Zahl, |d| < N) springen nie früher als die Wege.
    static _wegeGangSprung(stufe, war, mx, mz) {
        const t = stufe.S.texelM;
        // ein Sprung ist, was kein Gehen in einem Takt schafft: mehr als zwei Umzüge — er malt im Gang; ein Umzug darunter schiebt
        const g = Math.min(stufe.N - 3, Math.ceil((2 * stufe.S.umzugM) / t));
        return Math.abs(Math.round((mx - war[0]) / t)) > g || Math.abs(Math.round((mz - war[1]) / t)) > g;
    }

    // Die Welt regte sich während eines Gangs (eine Form, eine Krone, ein Grund kam oder fiel): sein Fenster trüge sie nicht —
    // er wird fertig und beginnt dann EINMAL neu (`_wegeGangFertig`), nie endlos von vorn — und nur mit dem Teil, der sich regte
    // (`art` "wege": Formen und Gründe · "kronen": die Kronen-Streu; platz52, A162). NUR der Gang, der eine Kachel seiner Art
    // in der Hülle (x0, z0)–(x1, z1) des Geregten SCHON gemalt hat (`g.fertig`): eine Kachel danach liest die Welt erst, wenn sie
    // dran ist, ein Ort jenseits des Fensters malt sie nie. Bis 18.12. regte jede Form jedes fernen Dorfs jeden Gang — die kalte
    // Ankunft an der 4496 hielt den Boden „Wege-Karte im Gang … geregt“, beide Stufen malten ihr Fenster zweimal. `nur`: eine Stufe
    _wegeGangRegt(art, x0, z0, x1, z1, nur) {
        const wk = this.state.wegeKarte;
        if (wk)
            for (const stufe of nur ? [nur] : wk.stufen) {
                const g = this._wegeGangEigen(stufe);
                if (!g || g.klammer) continue;
                const hk = stufe.S.fensterM / 2;
                if (x1 < g.mitteX - hk || x0 > g.mitteX + hk || z1 < g.mitteZ - hk || z0 > g.mitteZ + hk) continue;
                const fertig = g.fertig[art]; // null: der Gang malt diese Art nicht (die Kronen eines Gangs nur der Wege)
                if (fertig && !fertig.some((k) => !(x1 < k[0] || x0 > k[1] || z1 < k[2] || z0 > k[3]))) continue;
                g.geregt.add(art);
            }
    }

    // DER GANG IST GEDÄCHTNIS (platz52, A162): er trägt seinen Bauer (`bauer`: die Methode `_wegeGangBeginn` der Fassung dieses
    // Buchs, die ihn begann); ein heißer Tausch setzt eine neue. Ein Gang einer anderen Fassung (andere Felder — `geregt` ein
    // Wahrwert statt der Menge der Arten, `teuer` eine Zahl statt je Art) fällt und beginnt NEU aus seinem Fenster, wie kalt
    // geladen: bis hier lief er unter dem neuen Code weiter und warf (an der 4496 18.12. „g.geregt.has is not a function“, der
    // Tausch nahm sich zurück). Jeder Schreiber des Gangs geht durch dieses Tor
    _wegeGangEigen(stufe) {
        const g = stufe.gang;
        if (g && g.bauer !== AnazhRealm.prototype._wegeGangBeginn)
            this._wegeGangBeginn(stufe, g.mitteX, g.mitteZ, this._flussKarteStand(), true);
        return stufe.gang;
    }

    // DER GANG HÄLT DIE ANKUNFT (platz52, A162; Term `wege` der Stufe `boden`): solange eine Stufe im Gang malt, steht ihr altes
    // Fenster — nach dem kalten Laden und nach der Reise ein Boden ohne Äcker, Wege und Fluss-Band. Gelesen, nie geschrieben
    _wegeGangOffen() {
        const wk = this.state.wegeKarte;
        let n = 0;
        const je = [];
        if (wk)
            for (const s of wk.stufen)
                if (s.gang) {
                    const rest = s.gang.aufgaben.length - s.gang.n + 1; // + 1: der Abschluss (`_wegeGangFertig`)
                    n += rest;
                    je.push(
                        `Stufe ${s.S.texelM} m ${s.gang.n}/${s.gang.aufgaben.length}${s.gang.geregt.size ? " geregt" : ""}`
                    );
                }
        return { n, halter: `Wege-Karte im Gang ${je.join(" · ")} (siedlung-wege _wegeGangSchritt)` };
    }

    // DER GANG BEGINNT (A233): die hinteren Puffer (Wege, Flüsse, Kronen-Summe; einmal je Stufe gehalten) leer, die Aufgaben in
    // Kacheln, nah zuerst — die Wege in Kacheln von 64² Texeln (je Kachel Formen, Tritt, Gründe in der Reihenfolge des Neu-Malers),
    // die Kronen in Kacheln von 32², die Flüsse je Segment (ein breites Segment der nahen Stufe deckt Tausende Texel: 8 am Stück hielten 20 ms). `voll` false (ein neuer Grund): nur die Wege.
    // `flussDa` (der Neubeginn am selben Fenster, `_wegeGangFertig`): die Flüsse stehen schon in diesem Fenster, der Gang trägt ihre
    // Bytes, statt jedes Segment neu zu malen
    _wegeGangBeginn(stufe, mx, mz, regionen, voll, flussDa) {
        const N = stufe.N;
        const kr = stufe.kronen;
        const fl = stufe.fluss;
        const hin =
            stufe.hinten ||
            (stufe.hinten = {
                daten: new Uint8Array(stufe.daten.length),
                fluss: new Uint8Array(fl.daten.length),
                summe: new kr.summe.constructor(kr.summe.length),
            });
        const g = {
            mitteX: mx,
            mitteZ: mz,
            voll,
            wegeLeer: true,
            geregt: new Set(),
            fertig: { wege: [], kronen: voll ? [] : null }, // die schon gemalten Kacheln je Art, in Welt-Metern (`_wegeGangRegt`)
            klammer: false,
            aufgaben: [],
            n: 0,
        };
        [g.t0, g.teuer, g.bauer] = [performance.now(), {}, AnazhRealm.prototype._wegeGangBeginn]; // `bauer`: `_wegeGangEigen`
        g.regionen = regionen;
        // auch das Leeren der Puffer und die Zellen des Tritts sind Aufgaben unter der Frist, vor der ersten Kachel
        const viertel = hin.daten.length / 4;
        for (let o = 0; o < hin.daten.length; o += viertel)
            g.aufgaben.push(() => hin.daten.fill(AnazhRealm.WEGE_KARTE.null, o, o + viertel));
        g.tritt = null;
        if (stufe === this.state.wegeKarte.stufen[0])
            g.aufgaben.push(() => (g.tritt = this._trittImFenster(stufe, mx, mz)));
        if (voll)
            g.aufgaben.push(flussDa ? () => hin.fluss.set(fl.daten) : () => hin.fluss.fill(0), () => hin.summe.fill(0));
        const kacheln = (a, b, K, gross) => {
            const out = [];
            for (let j = a; j <= b; j += K)
                for (let i = a; i <= b; i += K) out.push([i, Math.min(b, i + K - 1), j, Math.min(b, j + K - 1)]);
            const m = gross / 2;
            const d = (q) => Math.hypot((q[0] + q[1]) / 2 - m, (q[2] + q[3]) / 2 - m);
            return out.sort((p, q) => d(p) - d(q));
        };
        // die Kachel q (Texel i0..i1 × j0..j1 einer Kante von n Texeln) in Welt-Metern des neuen Fensters
        const welt = (q, n) => {
            const t = stufe.S.fensterM / n;
            const [x0, z0] = [mx - stufe.S.fensterM / 2, mz - stufe.S.fensterM / 2];
            return [x0 + q[0] * t, x0 + (q[1] + 1) * t, z0 + q[2] * t, z0 + (q[3] + 1) * t];
        };
        for (const q of kacheln(1, N - 2, 64, N))
            g.aufgaben.push(() => {
                this._wegeStufeMalen(stufe, null, null, null, q);
                g.fertig.wege.push(welt(q, N));
            });
        if (voll) {
            for (const q of kacheln(0, kr.N - 1, 32, kr.N))
                g.aufgaben.push(
                    Object.assign(
                        () => {
                            this._kronenStreifenMalen(stufe, [q]);
                            g.fertig.kronen.push(welt(q, kr.N));
                        },
                        { art: "kronen" }
                    )
                );
            // NUR DIE SEGMENTE IM FENSTER (platz52, A162): bis hier ging JEDES Segment jeder Region als Aufgabe in den Gang —
            // kalt an der OMEN 50 328 von 60 092 Aufgaben, davon 451 im Fenster; der Gang hielt Äcker und Fluss-Band ≈ 490 s fern
            const F = globalThis.__gelaendeCore.KANAL_FELDER;
            const alle = [[0, N - 1, 0, N - 1]];
            const halb = stufe.S.fensterM / 2;
            const t = stufe.S.texelM;
            const nah = (h) => (h.kanal.seg.length ? Math.hypot(h.kanal.seg[0] - mx, h.kanal.seg[1] - mz) : 0);
            for (const h of flussDa ? [] : [...regionen].sort((p, q) => nah(p) - nah(q))) {
                const seg = h.kanal.seg;
                for (let o = 0; o < seg.length; o += F) {
                    const r = Math.max(seg[o + 4], seg[o + 5]) + t;
                    if (
                        Math.min(seg[o], seg[o + 2]) - r > mx + halb ||
                        Math.max(seg[o], seg[o + 2]) + r < mx - halb ||
                        Math.min(seg[o + 1], seg[o + 3]) - r > mz + halb ||
                        Math.max(seg[o + 1], seg[o + 3]) + r < mz - halb
                    )
                        continue;
                    const o1 = Math.min(seg.length, o + F);
                    g.aufgaben.push(
                        Object.assign(() => this._flussRegionMalen(stufe, h, o, o1, alle), { art: "fluss" })
                    );
                }
            }
        }
        g.tritte = new Map(); // Tritte, die während des Gangs ins alte Bild kamen (`_tritt`): der Abschluss trägt sie nach
        stufe.gang = g;
    }

    // Die Zellen des Pfads im Fenster um (mx, mz) in ihrer Stufe von heute: [Schlüssel, Form, Stufe, i, j] (die Texel-Mitte)
    _trittImFenster(stufe, mx, mz) {
        const wm = this.state.worldMeta;
        const out = [];
        if (!wm || !wm.tritt) return out;
        const T = AnazhRealm.TRITT;
        const jetzt = this._trittJetzt();
        const h = stufe.S.fensterM / 2;
        for (const key in wm.tritt) {
            const [n, t] = wm.tritt[key];
            const st = AnazhRealm._trittStufe(AnazhRealm._trittErholt(n, t, jetzt));
            if (!(st > 0)) continue;
            const [i, j] = key.split(",").map(Number);
            const [x, z] = [(i + 0.5) * T.zelleM, (j + 0.5) * T.zelleM];
            if (Math.abs(x - mx) > h || Math.abs(z - mz) > h) continue;
            out.push([
                key,
                this._trittForm(i, j, st),
                st,
                (x - mx + h) / stufe.S.texelM,
                (z - mz + h) / stufe.S.texelM,
            ]);
        }
        return out;
    }

    // DIE KLAMMER des Gangs: für die Dauer von `fn` tragen Stufe, Fluss und Kronen die hinteren Puffer und die neue Mitte — die
    // Maler (`_wegeStufeMalen`, `_kronenStreifenMalen`, `_flussRegionMalen`) malen unverändert; danach steht das alte Bild wieder.
    _wegeGangKlammer(stufe, fn) {
        const g = stufe.gang;
        const hin = stufe.hinten;
        const kr = stufe.kronen;
        const fl = stufe.fluss;
        const alt = [stufe.daten, stufe.mitteX, stufe.mitteZ, stufe.wegeLeer, kr.summe, kr.schmutz, fl.daten];
        [stufe.daten, stufe.mitteX, stufe.mitteZ, stufe.wegeLeer] = [hin.daten, g.mitteX, g.mitteZ, g.wegeLeer];
        [kr.summe, fl.daten, g.klammer] = [hin.summe, hin.fluss, true];
        try {
            fn();
        } finally {
            g.wegeLeer = stufe.wegeLeer;
            [stufe.daten, stufe.mitteX, stufe.mitteZ, stufe.wegeLeer, kr.summe, kr.schmutz, fl.daten] = alt;
            g.klammer = false;
        }
    }

    // Ein Schritt des Gangs: Aufgaben, bis die Frist des Takts (`ende`) fällt; ist er ganz, geht er zur Grafikkarte.
    _wegeGangSchritt(stufe, ende) {
        const g = stufe.gang;
        // der Abschluss (Kopie, Upload, Aschen, Kronen) hat seinen eigenen Takt, nie hinter der letzten Kachel
        if (g.n >= g.aufgaben.length) return this._wegeGangFertig(stufe);
        // eine Aufgabe beginnt nur, wenn die teuerste IHRER ART bisher noch vor der Frist endet (die erste des Takts immer) —
        // bis hier hielt EINE Wege-Kachel von 24 ms (OMEN, kalt) jede folgende Aufgabe, auch ein leeres Fluss-Segment, bei
        // einer je Bild (platz52, A162)
        const teuer = g.teuer;
        this._wegeGangKlammer(stufe, () => {
            let t = performance.now();
            let art;
            do {
                const a = g.aufgaben[g.n++];
                art = a.art || "wege";
                a();
                const u = performance.now();
                teuer[art] = Math.max(teuer[art] || 0, u - t);
                t = u;
            } while (g.n < g.aufgaben.length && t + (teuer[g.aufgaben[g.n].art || "wege"] || teuer[art]) < ende);
        });
    }

    // DER GANG IST GANZ: das neue Fenster tritt in EINEM Takt an die Stelle des alten — Bytes, Mitte, Tritt-Gedächtnis, Aschen und
    // Laven, EIN Upload je Karte. Regte sich die Welt, beginnt er einmal neu (am selben Ort, volles Fenster).
    _wegeGangFertig(stufe) {
        const g = stufe.gang;
        const hin = stufe.hinten;
        const kr = stufe.kronen;
        const fl = stufe.fluss;
        const wk = this.state.wegeKarte;
        stufe.gang = null;
        const warLeer = stufe.wegeLeer === true;
        stufe.daten.set(hin.daten);
        stufe.wegeLeer = g.wegeLeer;
        [stufe.mitteX, stufe.mitteZ, stufe.zentriert] = [g.mitteX, g.mitteZ, true];
        if (stufe.U) stufe.U.mitte.value.set(stufe.mitteX, stufe.mitteZ);
        if (g.tritt) {
            // wie der Neu-Maler: ein neuer Grund vergisst das Gedächtnis, ein Sprung trägt nur die Zellen des neuen Fensters ein
            if (!g.voll) wk.trittGemalt.clear();
            for (const z of g.tritt) wk.trittGemalt.set(z[0], z[2]);
            for (const [key, st] of g.tritte)
                if (st > (wk.trittGemalt.get(key) || 0)) {
                    const [i, j] = key.split(",").map(Number);
                    this._wegeKarteMale(stufe, this._trittForm(i, j, st));
                    wk.trittGemalt.set(key, st);
                }
        }
        if (!warLeer || !stufe.wegeLeer) this._wegeSchichtHoch(stufe.tex, stufe.schicht);
        if (g.voll) {
            fl.daten.set(hin.fluss);
            fl.regionen = new Set(g.regionen);
            fl.auftrag = [];
            this._wegeSchichtHoch(fl.tex, stufe.schicht);
            [kr.summe, hin.summe] = [hin.summe, kr.summe];
            this._ascheStufeMalen(stufe);
            this._lavaStufeMalen(stufe);
            kr.schmutz = [0, kr.N - 1, 0, kr.N - 1];
            kr.upload = -Infinity;
        }
        // DER NERV DES GANGS (A162): ein Fenster, das länger als WEGE_GANG_MELDE_S malt, hält Äcker und Fluss-Band vom Boden fern
        const s = (performance.now() - g.t0) / 1000;
        if (s > AnazhRealm.WEGE_GANG_MELDE_S)
            this._bruchMelden(`WEGE-GANG ZU LANG: die Stufe ${stufe.S.texelM} m malte ihr Fenster ${g.mitteX},${g.mitteZ} in ${s.toFixed(1)} s — ${g.aufgaben.length} Aufgaben, die teuerste je Art ${JSON.stringify(g.teuer)} (Schwelle ${AnazhRealm.WEGE_GANG_MELDE_S} s; Cerny 2019: Schnellreise PS4 Pro 15 s; Täter: stamm/siedlung-wege.js _wegeGangBeginn)`); // prettier-ignore
        // DER NEUBEGINN AM SELBEN FENSTER malt nur, was sich regte (platz52, A162): eine Form, ein Grund → die Wege-Kacheln; eine
        // Krone → dazu die Kronen; die Flüsse tragen ihre Bytes (`flussDa`) — bis hier begann jeder Regen das volle Fenster von vorn
        if (g.geregt.size)
            this._wegeGangBeginn(stufe, g.mitteX, g.mitteZ, this._flussKarteStand(), g.geregt.has("kronen"), true);
    }

    // Neu gemalte Kronen, Aschen und Laven gehen gebündelt hoch (höchstens ein Upload je Stufe und `uploadMs`): das Abbild zieht
    // nur im Schmutz-Rechteck aus der Summe (R, gekappt bei 255), der Asche (G) und der Lava (B Decke, A Glut) nach. Der EINE Griff
    // des Uploads für den Takt der Welt und die Bühne des Bodens (`__boden.lava`, `jetzt` = Infinity drängt).
    _kronenHoch(stufe, jetzt) {
        const kr = stufe.kronen;
        if (!kr.schmutz || !(jetzt - kr.upload >= AnazhRealm.LAUB_STREU.uploadMs)) return;
        const [i0, i1, j0, j1] = kr.schmutz;
        const N = kr.N;
        for (let j = j0; j <= j1; j++)
            for (let k = j * N + i0, e = j * N + i1; k <= e; k++) {
                const v = kr.summe[k];
                kr.daten[4 * k] = v > 255 ? 255 : v;
                kr.daten[4 * k + 1] = kr.asche[k];
                kr.daten[4 * k + 2] = kr.lava[k];
                kr.daten[4 * k + 3] = kr.glut[k];
            }
        this._wegeSchichtHoch(kr.tex, stufe.schicht);
        this._wegeSchichtHoch(kr.tex, kr.rissSchicht);
        kr.schmutz = null;
        kr.upload = Number.isFinite(jetzt) ? jetzt : performance.now();
    }

    // Der Stand der Hydrosphäre, den die Fluss-Karte trägt: die bereiten Regionen mit Kanal (Heimat + Kacheln).
    _flussKarteStand() {
        const st = this.state;
        const out = [];
        for (const h of [st.hydrosphere, ...(st.hydroTiles ? st.hydroTiles.values() : [])])
            if (h && h.ready && h.kanal) out.push(h);
        return out;
    }

    // Die Flüsse EINER zentrierten Stufe im Umzug (`war` die alte Mitte): das Bild schiebt sich um den Versatz, die gemalten
    // Regionen (`fluss.regionen`) malen nur die freigelegten Streifen (`_karteSchieben`); ohne alte Mitte leert sie sich, der
    // Abgleich (`_flussKarteAbgleich`) malt dann jede Region. EIN Upload.
    _flussKarteSchub(stufe, war) {
        const fl = stufe.fluss;
        const N = stufe.N;
        const t = stufe.S.texelM;
        const streifen = war
            ? AnazhRealm._karteSchieben(fl.daten, N, 1, Math.round((stufe.mitteX - war[0]) / t), Math.round((stufe.mitteZ - war[1]) / t), 0, N - 1, 0) // prettier-ignore
            : null;
        if (!streifen) {
            fl.daten.fill(0);
            fl.regionen = new Set();
            fl.auftrag = [];
        } else {
            for (const h of fl.regionen || [])
                if (h.kanal && h.kanal.seg) this._flussRegionMalen(stufe, h, 0, h.kanal.seg.length, streifen);
            // ein offenes Stück mit Kasten trägt Texel des alten Fensters: es malt nun das ganze (das Maximum malt doppelt gleich)
            for (const a of fl.auftrag || []) a[3] = null;
        }
        this._wegeSchichtHoch(fl.tex, stufe.schicht);
    }

    // DIE NEUE KACHEL MALT NUR SICH (A233): der Abgleich der gemalten Regionen mit den bereiten — eine neue malt nur ihre
    // Segmente (das Maximum je Texel kennt keine Reihenfolge, dieselben Bytes wie ein Neu-Malen), eine gefallene leert ihr
    // Rechteck und die übrigen malen nur dort neu. Bis hier änderte jede neue Kachel den Stand und JEDE Stufe malte ihre
    // Flüsse ganz neu (1024² Texel, jedes Segment jeder Region) — bei der Ankunft so oft, wie Kacheln kamen.
    // Die neue malt je Segment unter der Frist des Takts (`ende`): das Maximum kennt auch kein halbes Malen —
    // jedes Stück steht so, wie es im ganzen Bild stünde.
    _flussKarteAbgleich(stufe, regionen, ende) {
        // ein voller Gang malt die Flüsse seines Fensters selbst; was danach kam, gleicht der nächste Takt ab
        if (!stufe.zentriert || (stufe.gang && stufe.gang.voll)) return;
        const fl = stufe.fluss;
        const alt = fl.regionen || (fl.regionen = new Set());
        const auftrag = fl.auftrag || (fl.auftrag = []);
        let neu = 0;
        for (const h of regionen) if (!alt.has(h)) neu++;
        if (neu || alt.size !== regionen.length) this._flussKarteWechsel(stufe, regionen);
        if (!auftrag.length) return;
        const alle = [[0, stufe.N - 1, 0, stufe.N - 1]];
        let n = 0;
        do {
            const [h, o0, o1, q] = auftrag[n++];
            this._flussRegionMalen(stufe, h, o0, o1, q || alle);
        } while (n < auftrag.length && performance.now() < ende);
        auftrag.splice(0, n);
        this._wegeSchichtHoch(fl.tex, stufe.schicht);
    }

    _flussKarteWechsel(stufe, regionen) {
        const fl = stufe.fluss;
        const alt = fl.regionen;
        const auftrag = fl.auftrag;
        const da = new Set(regionen);
        const N = stufe.N;
        const S = stufe.S;
        const t = S.texelM;
        const x0w = stufe.mitteX - S.fensterM / 2;
        const z0w = stufe.mitteZ - S.fensterM / 2;
        const F = globalThis.__gelaendeCore.KANAL_FELDER;
        // eine gefallene Region ohne Kanal kennt ihr Rechteck nicht mehr: dann leert sich die Karte, jede Region malt neu
        for (const h of alt)
            if (!da.has(h) && !(h.kanal && h.kanal.seg)) {
                fl.daten.fill(0);
                alt.clear();
                auftrag.length = 0;
                break;
            }
        // DER WECHSEL IST LINEAR (platz52, A162): bis hier fiel jede Region einzeln — ihre offenen Stücke per splice aus dem
        // Auftrag (O(A) je Stück) und JEDE übrige Region schob je gefallener ALLE Segmente neu nach; bei der Reise, wo alle alten
        // Regionen fallen, hielt das eine Bild 28,6 s (CDP-Profil, reise 47 8). Nun: die gefallenen gesammelt, ihre Rechtecke
        // geleert, der Auftrag EINMAL gefiltert, jede übrige Region EINMAL mit der Liste der Rechtecke.
        const t0 = performance.now();
        const gefallen = new Set();
        const kaesten = [];
        for (const h of [...alt]) {
            if (da.has(h)) continue;
            alt.delete(h);
            gefallen.add(h);
            // das Rechteck der gefallenen Region (jedes Segment samt Halbbreite und Texel) leeren, die übrigen malen dort neu
            const seg = h.kanal.seg;
            let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
            for (let o = 0; o < seg.length; o += F) {
                const r = Math.max(seg[o + 4], seg[o + 5]) + t;
                x0 = Math.min(x0, seg[o] - r, seg[o + 2] - r);
                x1 = Math.max(x1, seg[o] + r, seg[o + 2] + r);
                z0 = Math.min(z0, seg[o + 1] - r, seg[o + 3] - r);
                z1 = Math.max(z1, seg[o + 1] + r, seg[o + 3] + r);
            }
            const q = [
                Math.max(0, Math.floor((x0 - x0w) / t)),
                Math.min(N - 1, Math.ceil((x1 - x0w) / t)),
                Math.max(0, Math.floor((z0 - z0w) / t)),
                Math.min(N - 1, Math.ceil((z1 - z0w) / t)),
            ];
            if (q[1] < q[0] || q[3] < q[2]) continue;
            for (let j = q[2]; j <= q[3]; j++) fl.daten.fill(0, j * N + q[0], j * N + q[1] + 1);
            kaesten.push(q);
        }
        if (gefallen.size) {
            // ihre noch offenen Stücke fallen mit ihnen — ein Gang über den Auftrag
            let w = 0;
            for (let i = 0; i < auftrag.length; i++) if (!gefallen.has(auftrag[i][0])) auftrag[w++] = auftrag[i];
            auftrag.length = w;
            // die übrigen malen die Rechtecke in Stücken unter der Frist nach (Stücke mit der Liste der Kästen im Auftrag)
            if (kaesten.length)
                for (const o of alt)
                    for (let a = 0, L = o.kanal.seg.length; a < L; a += F) auftrag.push([o, a, Math.min(L, a + F), kaesten]); // prettier-ignore
        }
        // die neue: ihre Segmente stehen im Auftrag, nah zuerst gemalt ist hier jedes Stück gleich
        const k = F;
        for (const h of regionen)
            if (!alt.has(h)) {
                alt.add(h);
                const L = h.kanal.seg.length;
                for (let o = 0; o < L; o += k) auftrag.push([h, o, Math.min(L, o + k)]);
            }
        this._wegeSchichtHoch(fl.tex, stufe.schicht);
        const grund = AnazhRealm._flussWechselNerv(performance.now() - t0, gefallen.size, auftrag.length);
        if (grund && !fl.wechselRiss) {
            fl.wechselRiss = grund;
            this._bruchMelden(`FLUSS-KARTE: der Wechsel der Regionen hielt das Bild — ${grund} · Täter: stamm/siedlung-wege.js (_flussKarteWechsel)`); // prettier-ignore
        }
    }

    // DER NERV DES WECHSELS (platz52, A162): ein Bild-Takt hält höchstens 50 ms (RAIL, Google 2015: „one task ≤ 50 ms“);
    // der lineare Wechsel bleibt darunter, der alte quadratische hielt 28,6 s. → Grund oder null.
    static _flussWechselNerv(ms, gefallen, offen) {
        return ms > 50 ? `${ms.toFixed(0)} ms > 50 ms (RAIL) bei ${gefallen} gefallenen Regionen, ${offen} offenen Stücken` : null; // prettier-ignore
    }

    // Die Segmente [o0, o1) EINER Region (K16, die Naht des Wassers) in die Streifen `streifen` der Fluss-Karte malen: je Segment
    // (der Kanal `kanal`) der Kasten-Filter seines Wassers über die Texel-Kante — der Anteil des Texels, den [−Halbbreite,
    // +Halbbreite] quer zum Segment deckt (dieselbe Breite wie `_fernFlussDeckung`), das Maximum je Texel.
    _flussRegionMalen(stufe, h, o0, o1, streifen) {
        const S = stufe.S;
        const N = stufe.N;
        const t = S.texelM;
        const x0w = stufe.mitteX - S.fensterM / 2;
        const z0w = stufe.mitteZ - S.fensterM / 2;
        const daten = stufe.fluss.daten;
        const KANAL_FELDER = globalThis.__gelaendeCore.KANAL_FELDER;
        const seg = h.kanal.seg;
        for (let o = o0; o < o1; o += KANAL_FELDER) {
            const ax = seg[o];
            const az = seg[o + 1];
            const bx = seg[o + 2];
            const bz = seg[o + 3];
            const hwA = seg[o + 4];
            const hwB = seg[o + 5];
            const r = Math.max(hwA, hwB) + t;
            const ex = bx - ax;
            const ez = bz - az;
            const len2 = ex * ex + ez * ez || 1;
            for (const q of streifen) {
                const i0 = Math.max(q[0], Math.floor((Math.min(ax, bx) - r - x0w) / t));
                const i1 = Math.min(q[1], Math.ceil((Math.max(ax, bx) + r - x0w) / t));
                const j0 = Math.max(q[2], Math.floor((Math.min(az, bz) - r - z0w) / t));
                const j1 = Math.min(q[3], Math.ceil((Math.max(az, bz) + r - z0w) / t));
                if (i1 < i0 || j1 < j0) continue;
                for (let j = j0; j <= j1; j++) {
                    const pz = z0w + (j + 0.5) * t;
                    for (let i = i0; i <= i1; i++) {
                        const px = x0w + (i + 0.5) * t;
                        let u = ((px - ax) * ex + (pz - az) * ez) / len2;
                        u = u < 0 ? 0 : u > 1 ? 1 : u;
                        const d = Math.hypot(px - (ax + ex * u), pz - (az + ez * u));
                        const hw = hwA + (hwB - hwA) * u;
                        const c = Math.max(0, Math.min(d + t / 2, hw) - Math.max(d - t / 2, -hw)) / t;
                        if (c <= 0) continue;
                        const v = Math.round(Math.min(1, c) * 255);
                        const k = j * N + i;
                        if (v > daten[k]) daten[k] = v;
                    }
                }
            }
        }
    }

    // Der Wasser-Anteil der Fluss-Karte je Fragment (dieselbe Stufen-Wahl und dasselbe UV wie `_wegeBodenFarbe`):
    // { wert, imFenster } — jenseits des Fern-Fensters trägt der Leser seinen Kasten-Anteil (aNass).
    _flussKarteNode(_T) {
        const wk = this._wegeKarteEnsure();
        if (!wk || !wk.stufen[0].U || !wk.stufen[0].fluss)
            throw new Error("Fluss-Karte: der Ring-Stoff braucht die Wege-Karte mit ihrer Fluss-Schicht");
        const [nah, fern] = wk.stufen;
        const xz = _T.positionWorld.xz;
        const relNah = xz.sub(nah.U.mitte).div(nah.U.groesse);
        const relFern = xz.sub(fern.U.mitte).div(fern.U.groesse);
        const innen = _T.step(_T.max(relNah.x.abs(), relNah.y.abs()), _T.float(AnazhRealm._wegeStufeNah(nah.N)));
        const imFenster = _T.step(_T.max(relFern.x.abs(), relFern.y.abs()), _T.float(0.5 - 1 / fern.N));
        const wert = _T.mix(
            _T.texture(fern.fluss.tex, relFern.add(0.5)).depth(_T.int(fern.schicht)).r,
            _T.texture(nah.fluss.tex, relNah.add(0.5)).depth(_T.int(nah.schicht)).r,
            innen
        );
        return { wert, imFenster };
    }

    // Die Wege EINER zentrierten Stufe neu malen — der EINE Neu-Maler für Umzug und Abbau: leeren, die Formen der
    // Siedlungen im Fenster malen (die Hülle verwirft ferne in O(1)), EIN Upload, wenn sich etwas ändert. Eine leere
    // Karte bleibt leer — kein Upload ohne Weg (der Umzug kommt auch für die Kronen). Die Marke setzt allein der Maler
    // (`_wegeKarteMale`): was er seit dem letzten Upload malte, geht leer hoch. Mit `war` (die alte Mitte, der Umzug) schiebt er
    // das Bild um den Versatz und malt nur die freigelegten Streifen (`_karteSchieben`): jede Form trägt je Texel denselben Wert
    // aus seiner Welt-Lage, die Mischung (je Art das Maximum, die positive schlägt die negative) kennt keine Reihenfolge — der
    // Schub trägt dieselben Bytes wie ein Neu-Malen, die Kosten binden an den Streifen statt an das Fenster.
    // `band` (A233, der Gang): nur diese Kachel, ohne Leeren und ohne Upload, der Tritt aus der Liste des Gangs — in der Klammer.
    _wegeStufeMalen(stufe, war, nurGruende, kasten, band) {
        const g = this._wegeGangEigen(stufe);
        // das alte Bild ändert sich: der Gang beginnt danach neu, wenn er den Kasten (sonst das Fenster) schon gemalt hat
        if (g && !g.klammer)
            if (kasten) this._wegeGangRegt("wege", kasten.x0, kasten.z0, kasten.x1, kasten.z1, stufe);
            else this._wegeGangRegt("wege", -Infinity, -Infinity, Infinity, Infinity, stufe);
        const S = stufe.S;
        const N = stufe.N;
        const nul = AnazhRealm.WEGE_KARTE.null;
        const warLeer = stufe.wegeLeer === true;
        const t = S.texelM;
        // die Boxen der Gründe `gruende` (Normalform des Erdbaus), deren Boden der Grund ist, DECKEND in die Streifen `c`
        const gruendeMalen = (gruende, c, weit, welt) => {
            for (const g of gruende) {
                if (Math.abs(g.cx - stufe.mitteX) > weit + 64 || Math.abs(g.cz - stufe.mitteZ) > weit + 64) continue;
                // nur Streifen: ein Grund, der keinen trifft (seine Boxen liegen binnen 48 m um ihn), malt nichts
                if (
                    welt &&
                    !welt.some((w) => g.cx + 48 > w[0] && g.cx - 48 < w[1] && g.cz + 48 > w[2] && g.cz - 48 < w[3])
                )
                    continue;
                for (const b of g.boxen) {
                    if (b[4]) continue;
                    const lx = (b[0] + b[1]) / 2;
                    const lz = (b[2] + b[3]) / 2;
                    const ax = g.cx + lx * g.c + lz * g.s;
                    const az = g.cz - lx * g.s + lz * g.c;
                    const phi = Math.atan2(g.s, g.c);
                    const [ex, ez] = [(b[1] - b[0]) / 2, (b[3] - b[2]) / 2];
                    const form = { typ: "kasten", kanal: 0, ax, az, bx: ax, bz: az, ex, ez, phi, halb: 0, deckt: true };
                    for (const q of c) this._wegeKarteMale(stufe, form, q);
                }
            }
        };
        // NUR DIE GELEGTEN GRÜNDE (`nurGruende`, w28-stadt-netz): das Bild bleibt, ihre Boxen kommen dazu (das Maximum je Texel
        // kennt keine Reihenfolge) — die Kosten binden an den neuen Grund, nie an das Fenster
        if (nurGruende) {
            gruendeMalen(nurGruende, [[1, N - 2, 1, N - 2]], S.fensterM / 2 + S.randMinM + AnazhRealm.WEGE_KARTE.randM);
            if (!warLeer || !stufe.wegeLeer) this._wegeSchichtHoch(stufe.tex, stufe.schicht);
            return;
        }
        let streifen = war
            ? AnazhRealm._karteSchieben(stufe.daten, N, AnazhRealm.WEGE_KARTE.kanaele, Math.round((stufe.mitteX - war[0]) / t), Math.round((stufe.mitteZ - war[1]) / t), 1, N - 2, nul) // prettier-ignore
            : band
              ? [band]
              : null;
        // NUR EIN KASTEN (`kasten` {x0, z0, x1, z1} in der Welt, w28-stadt-netz): eine Fläche fiel aus der Karte — die Texel ihres
        // Kastens (samt dem weichen Rand und einem Texel) werden leer, und jede Form, die ihn trifft, malt in ihm neu: dieselben
        // Bytes wie ein Neu-Malen (jeder Texel trägt das Maximum seiner Formen), die Kosten binden an den Kasten
        if (kasten && !streifen) {
            const r = AnazhRealm.WEGE_KARTE.randM + S.randMinM + t;
            const [x0w, z0w] = [stufe.mitteX - S.fensterM / 2, stufe.mitteZ - S.fensterM / 2];
            const i0 = Math.max(1, Math.floor((kasten.x0 - r - x0w) / t));
            const i1 = Math.min(N - 2, Math.ceil((kasten.x1 + r - x0w) / t));
            const j0 = Math.max(1, Math.floor((kasten.z0 - r - z0w) / t));
            const j1 = Math.min(N - 2, Math.ceil((kasten.z1 + r - z0w) / t));
            if (i1 < i0 || j1 < j0) return;
            const KN = AnazhRealm.WEGE_KARTE.kanaele;
            for (let j = j0; j <= j1; j++) stufe.daten.fill(nul, (j * N + i0) * KN, (j * N + i1 + 1) * KN);
            streifen = [[i0, i1, j0, j1]];
            war = [stufe.mitteX, stufe.mitteZ]; // das Fenster steht: der Tritt malt in den Streifen
        }
        if (!streifen) {
            stufe.daten.fill(nul);
            stufe.wegeLeer = true;
            streifen = [[1, N - 2, 1, N - 2]];
        }
        const h = S.fensterM / 2 + S.randMinM + AnazhRealm.WEGE_KARTE.randM;
        // DER STREIFEN FRAGT NUR SEINE FORMEN (w28-stadt-netz, Gebot 7): malt die Stufe nur Streifen (der Umzug, ein Kasten), holt
        // jede Siedlung die Formen aus den Zellen ihres Rasters (`_wegeFormenIm`: 32 m, je Form die Hülle samt 8 m Reichweite — der
        // weiche Rand, der Saum und der gewachsene Kasten einer deckenden Form liegen darunter), die ein Streifen trifft — eine
        // Form, die keinen Streifen trifft, malt nichts, das Bild ist dasselbe. Bis hier fragte jeder Umzug (alle 48 m) jede Form
        // jeder Siedlung im Fenster: in der Stadt der Kacheln rund 20 000 Formen, 203–209 ms in einem Bild (GTX, 15.11.).
        const [x0w, z0w] = [stufe.mitteX - S.fensterM / 2, stufe.mitteZ - S.fensterM / 2];
        const ganz = streifen.some((c) => c[0] <= 1 && c[1] >= N - 2 && c[2] <= 1 && c[3] >= N - 2);
        const welt = ganz
            ? null
            : streifen.map((c) => [x0w + c[0] * t, x0w + (c[1] + 1) * t, z0w + c[2] * t, z0w + (c[3] + 1) * t]);
        for (const sd of this.state.wegeKarte.siedlungen) {
            if (sd.x1 < stufe.mitteX - h || sd.x0 > stufe.mitteX + h) continue;
            if (sd.z1 < stufe.mitteZ - h || sd.z0 > stufe.mitteZ + h) continue;
            if (!welt) {
                for (const f of sd.formen) for (const c of streifen) this._wegeKarteMale(stufe, f, c);
                continue;
            }
            for (let q = 0; q < streifen.length; q++)
                for (const f of this._wegeFormenIm(sd, welt[q][0], welt[q][1], welt[q][2], welt[q][3]))
                    this._wegeKarteMale(stufe, f, streifen[q]);
        }
        // DER TRAMPELPFAD (stoffe.K4, `_tritt`): die Nah-Stufe malt jede getretene Zelle in ihrer Stufe von heute (die Ferne trägt
        // 2-m-Texel, ein Pfad von Leibes-Breite zerfiele dort in Punkte)
        if (band) {
            // die Hülle der Scheibe samt Saum der Erde (`_wegeKarteMale` `aussen`) und zwei Texeln
            const [T, WK] = [AnazhRealm.TRITT, AnazhRealm.WEGE_KARTE];
            const r = (T.halbM + Math.max(T.randM, WK.saum.aussenM, S.randMinM)) / t + 2;
            for (const z of stufe.gang.tritt || [])
                if (z[3] + r >= band[0] && z[3] - r <= band[1] + 1 && z[4] + r >= band[2] && z[4] - r <= band[3] + 1)
                    this._wegeKarteMale(stufe, z[1], band);
        } else if (stufe === this.state.wegeKarte.stufen[0]) this._trittMalen(stufe, war && streifen, war);
        // DER GRUND DER HÄUSER IST ERDE (S4): jede Box des Körper-Satzes, deren Boden der Grund ist (boden 0: der Turm, das Rund,
        // das Pfahlhaus; der Erdbau `grund`, gelaende-core), malt Kanal 0 DECKEND (`deckt`) — der Halm des Boden-Stoffs liest in
        // der GANZEN Box Erde statt Wiese; wo das Haus seinen Boden zeichnet, fällt der gezeichnete Boden (`erdbauSchnitt`),
        // dort malt keine Box (Radeon kalt: der Neu-Maler 1 → 17 ms, als jede Box malte). Bis 23.10. lag der weiche Rand (±½
        // Texel) AUF der Wand: im Turm des haus_gotisch (2,2 m) las der Boden 0,1–0,3 m vor der Wand 0,39–0,9 Erde, die Wiese
        // schien durch (vegetation.K4, Radeon: 7 290 Boden-Pixel)
        const E = this._erdbauLage();
        if (E && E.gruende) gruendeMalen(E.gruende, streifen, h, welt);
        if (!band && (!warLeer || !stufe.wegeLeer)) this._wegeSchichtHoch(stufe.tex, stufe.schicht);
    }

    // DIE FORMEN EINER SIEDLUNG AM ORT (w28-stadt-netz, Gebot 7): die Formen von `sd`, deren Hülle samt 8 m Reichweite (der weiche
    // Rand, der Saum, der gewachsene Kasten einer deckenden Form, der Rand der Natur-Wand) den Kasten x0…x1 · z0…z1 (m) erreichen
    // kann, in der Reihe ihres Baus — aus dem Raster der Siedlung (32 m; ihre Formen kommen nur hinzu, `_stlWegeRaten`: das Raster
    // wächst mit ihnen). Unter 64 Formen, ohne endlichen Kasten und über 1 km² alle. Leser: der Streifen der Wege-Karte
    // (`_wegeStufeMalen`) und die Räumung am Ort (`_grundrissWegeIn`) — bis hier fragte jede Räumung jede Form ihrer Siedlung:
    // die Kachel einer Stadt trägt rund 2 000, jedes Haus des Zugs räumte sechsmal (GTX, Gang durch drei Kacheln: 3 760 Räumungen
    // zu 0,58 ms — 3,5 von 5,7 ms je Haus).
    _wegeFormenIm(sd, x0, x1, z0, z1) {
        if (sd.formen.length < 64 || !((x1 - x0) * (z1 - z0) < 1e6)) return sd.formen;
        const Z = 32;
        if (!sd.netz) [sd.netz, sd.netzN] = [new Map(), 0];
        for (; sd.netzN < sd.formen.length; sd.netzN++) {
            const f = sd.formen[sd.netzN];
            f._nr = sd.netzN;
            const r = AnazhRealm._wegeFormRadius(f) + (f.saum || 0) + 8;
            for (
                let a = Math.floor((Math.min(f.ax, f.bx) - r) / Z);
                a <= Math.floor((Math.max(f.ax, f.bx) + r) / Z);
                a++
            )
                for (
                    let b = Math.floor((Math.min(f.az, f.bz) - r) / Z);
                    b <= Math.floor((Math.max(f.az, f.bz) + r) / Z);
                    b++
                ) {
                    const l = sd.netz.get(a * 2097152 + b);
                    if (l) l.push(f);
                    else sd.netz.set(a * 2097152 + b, [f]);
                }
        }
        const marke = (this._wegeMarke = (this._wegeMarke || 0) + 1); // Instanz-Feld (die _editSaveTimer-Klasse)
        const aus = [];
        for (let a = Math.floor(x0 / Z); a <= Math.floor(x1 / Z); a++)
            for (let b = Math.floor(z0 / Z); b <= Math.floor(z1 / Z); b++)
                for (const f of sd.netz.get(a * 2097152 + b) || AnazhRealm.STAND_LEER)
                    if (f._marke !== marke) {
                        f._marke = marke;
                        aus.push(f);
                    }
        return aus.sort((p, q) => p._nr - q._nr);
    }

    // Der getretene Grund an (x, z) ∈ [0, 1]: die getretene Erde und das Pflaster (`_wegeBelagAt`) — dort wächst kein Halm und
    // keine Streu.
    _wegeFeldAt(x, z) {
        return this._wegeBelagAt(x, z, null);
    }

    // DER BELAG an (x, z) — bilinear aus DENSELBEN Bytes, die der Boden-Shader liest: die NAH-Stufe innerhalb ihrer Grenze
    // (`_wegeStufeNah`), sonst die FERN-Stufe; je Kanal das Vorzeichen gefiltert, dann geteilt wie im Shader (`_wegeBodenFarbe`,
    // `WEGE_KARTE.belag`). `aus` (optional) trägt erde · rasen · acker · pflaster · fahr (0 … 1) und das Gewicht der Zelgen 0 und 1
    // (`zelge0`, `zelge1`: B, A der Karte, `_wegeKarteMale`). → der getretene Grund (Erde + Pflaster,
    // höchstens 1). Leser: das Pfad-Feld der Wiese und der Streu (`_wegeFeldAt`) und der gezeichnete Boden (`_bodenSichtAt`: der
    // Rasen grünt, das Pflaster deckt).
    _wegeBelagAt(x, z, aus) {
        if (aus) aus.erde = aus.rasen = aus.acker = aus.pflaster = aus.fahr = aus.zelge0 = aus.zelge1 = aus.stufe = 0;
        // DIE DECKE ENDET AM SCHNITT (relief5, gelaende-core `deckeAm`): jeder Belag der Karte liegt nur auf der Decke — wo ein
        // Edit die Fläche öffnet, steht der Fuß im Boden des Profils, nie auf dem Pflaster darüber (bis hier klang der Schritt in
        // der Grube nach Stein). Derselbe Schnitt wie im Stoff (`_bodenStufenKnoten().decke`). Der OFFENE Boden (1 − Decke) ist
        // getretener Grund: frischer Unterboden trägt keine Narbe, kein Halm, keine Streu (bis hier wuchs nach dem Schnitt die
        // Wiese auf der Sohle der Grube am Markt). `aus.decke` liest das Grün (`_bodenGruenAt`) und der Kontakt-Stoff.
        const meta = this.state.worldMeta;
        const dk =
            meta && Array.isArray(meta.voxelEdits) && meta.voxelEdits.length
                ? globalThis.__gelaendeCore.deckeAm(this._gelaende(), x, z, this._voxelEditsImKasten(x, x, z, z))
                : 1;
        if (aus) aus.decke = dk;
        const offen = 1 - dk;
        if (!(dk > 0)) return 1;
        const wk = this.state.wegeKarte;
        if (!wk) return offen;
        const [nah, fern] = wk.stufen;
        const g = AnazhRealm._wegeStufeNah(nah.N);
        const innen =
            Math.abs((x - nah.mitteX) / nah.S.fensterM) < g && Math.abs((z - nah.mitteZ) / nah.S.fensterM) < g;
        const stufe = innen ? nah : fern;
        if (!stufe.zentriert) return offen;
        const S = stufe.S;
        const fx = (x - (stufe.mitteX - S.fensterM / 2)) / S.texelM - 0.5;
        const fz = (z - (stufe.mitteZ - S.fensterM / 2)) / S.texelM - 0.5;
        const i = Math.floor(fx);
        const j = Math.floor(fz);
        if (i < 0 || j < 0 || i >= stufe.N - 1 || j >= stufe.N - 1) return offen;
        const tx = fx - i;
        const tz = fz - j;
        const d = stufe.daten;
        const N = stufe.N;
        const { voll, null: nul } = AnazhRealm.WEGE_KARTE;
        const KN = AnazhRealm.WEGE_KARTE.kanaele;
        const k = (a, b, c) => (d[(b * N + a) * KN + c] - nul) / voll;
        const bi = (c) =>
            (k(i, j, c) * (1 - tx) + k(i + 1, j, c) * tx) * (1 - tz) +
            (k(i, j + 1, c) * (1 - tx) + k(i + 1, j + 1, c) * tx) * tz;
        const r = bi(0) * dk;
        const gk = bi(1) * dk;
        const erde = AnazhRealm._wegeErdeSaum(r > 0 ? r : 0, x, z);
        // das Pflaster trägt zwei Höhen (`_wegeKarteMale`): bis `gehAnteil` seine Deckung, darüber die Lage zum Bord der Fahrbahn
        const G = AnazhRealm.WEGE_KARTE.gehAnteil;
        const stein = gk < 0 ? -gk : 0;
        const pflaster = stein < G ? stein / G : 1;
        if (aus) {
            aus.erde = erde;
            aus.rasen = r < 0 ? -r : 0;
            aus.acker = gk > 0 ? gk : 0;
            aus.pflaster = pflaster;
            aus.fahr = stein > G ? (stein - G) / (1 - G) : 0;
            if (aus.acker > 0) {
                // die Zelge und die Stufe des Anteils (`_zelgeCode`): der Code ist B je Gewicht des Ackers
                const [z0, z1, j] = AnazhRealm._zelgeLesen(bi(2) / Math.max(1e-3, gk / dk));
                [aus.zelge0, aus.zelge1, aus.stufe] = [z0 * aus.acker, z1 * aus.acker, j];
            }
        }
        // DAS PFLASTER HAT EINE KANTE (w28-weg-koerper): der Boden zeichnet es ab der halben Deckung ganz (`_wegeBodenFarbe`, die
        // Reihe seiner Randsteine) — ab dort steht kein Halm. Bis hier lichtete die Wiese über den weichen Rand (±randM) nur
        // anteilig: auf den äußeren 0,6 m jedes Pflasters standen Halme im Stein.
        return Math.min(1, erde + 2 * pflaster + offen);
    }

    // Die Boden-Farbe unter Kronen und Wegen (TSL): die Vertex-Farbe mischt zum Rasen (R −), zur Laubstreu der Kronen-Karte,
    // zur getretenen Erde (R +), zum Acker (G +) und zuletzt zum Kopfstein (G −) der Wege-Karte (`WEGE_KARTE.belag`), in den
    // Farben der Boden-Palette (dieselbe Pfad-Erde wie der gebackene Ufer-Pfad), dem Mittel des Halms (`WIESEN_GRUND`) und
    // dem Stein-Gesetz (`_kopfsteinFarbe`), nur auf Begehbarem — ein Hang unter dem Weg bleibt Hang. Die Stufe wählt dieselbe Grenze wie `_wegeFeldAt`. Ohne die
    // Karte bricht der Boden-Stoff laut (der Chunk-Boden liest sie immer, kein stiller Boden ohne Weg). `aus.stein`: der Belag
    // aus Stein für den Boden-Stoff (unten).
    // `decke` (optional, der Chunk-Boden): der Anteil der Decke am Vertex (1 auf der Fläche, 0 im Schnitt eines Edits, relief4)
    // — jeder Belag der Karte liegt nur auf ihr; die Grube zeigt den Boden, der unter ihm liegt.
    // `fest` (optional, der Chunk-Boden): die Decke im Rand eines Edits (`_bodenStufenKnoten().randDecke`) — dort ist die Fläche
    // begehbar, wie weit die Normale des Netzes über die Kante der Grube auch kippt.
    _wegeBodenFarbe(_T, vc, aus, decke = null, fest = null) {
        const wk = this._wegeKarteEnsure();
        if (!wk || !wk.stufen[0].U || !_T.texture || !_T.positionWorld || !_T.normalWorldGeometry)
            throw new Error("Wege-Karte: der Boden-Stoff braucht Karte, Uniforms und TSL (texture/positionWorld)");
        const P = AnazhRealm.BODEN_FARBE;
        // die Farben der Palette als Konstanten mit 7 Stellen (die Genauigkeit von f32): jedes Zeichen des Boden-Programms zählt
        const farbe = (c) => _T.vec3(AnazhRealm._f32(c[0]), AnazhRealm._f32(c[1]), AnazhRealm._f32(c[2]));
        const [nah, fern] = wk.stufen;
        const xz = _T.positionWorld.xz;
        const relNah = xz.sub(nah.U.mitte).div(nah.U.groesse);
        const wNah = _T.texture(nah.tex, relNah.add(0.5)).depth(_T.int(nah.schicht));
        const relFern = xz.sub(fern.U.mitte).div(fern.U.groesse);
        const wFern = _T.texture(fern.tex, relFern.add(0.5)).depth(_T.int(fern.schicht));
        const innen = _T.step(_T.max(relNah.x.abs(), relNah.y.abs()), _T.float(AnazhRealm._wegeStufeNah(nah.N)));
        // Jenseits des Fern-Fensters liegt weder Weg noch Streu (K16: der Fern-Ring trägt denselben Stoff bis 8 km — die Karte
        // klemmte ihren Rand-Texel sonst radial über die Ferne). Im Fenster, wo jeder Chunk steht, dieselbe Zahl.
        const imFenster = _T.step(_T.max(relFern.x.abs(), relFern.y.abs()), _T.float(0.5));
        // die Bytes um `null` (`WEGE_KARTE`): der Sampler liest u / 255, der Belag ist (u − null) / voll — affin, darum nach der Mischung
        const WK = AnazhRealm.WEGE_KARTE;
        const _wm = _T
            .mix(wFern, wNah, innen)
            .mul(255 / WK.voll)
            .sub(WK.null / WK.voll)
            .mul(decke ? imFenster.mul(decke) : imFenster);
        const _hang = _T.smoothstep(_T.float(0.6), _T.float(0.85), _T.normalWorldGeometry.y); // der Hang selbst, nie die Licht-Normale
        const _begehbar = fest ? _hang.max(fest) : _hang;
        // DER BELAG (rg8 um `null`, je Kanal mit Vorzeichen gefiltert, dann geteilt — `_wegeBelagAt` rechnet dieselbe Teilung)
        // DER SAUM DER ERDE (`_wegeErdeSaum`, `WEGE_KARTE.saum`): der Rand der Erde folgt dem Rauschen des Bodens — dieselbe Probe
        // wie der Rand der Laubstreu (unten `_laubFeld`), kein zweiter Abgriff. Bis hier lief jede Form als gerade Rampe über
        // ±randM aus: zwischen Gasse und Grund lagen Wiesen-Inseln mit geraden Kanten (Radeon, Dorf Uhr 0,5, über -726/-928).
        const WS = WK.saum;
        const _laubFeld = this._rauschAtlas().raum(_T.vec3(xz.x.mul(WS.freq), xz.y.mul(WS.freq), _T.float(WS.schicht)));
        const _er = _wm.r.max(0.0);
        const _erde = _er
            .add(
                _er
                    .mul(_T.float(WS.kern).sub(_er).max(0.0))
                    .mul(_laubFeld)
                    .mul((4 * WS.amp) / (WS.kern * WS.kern))
            )
            .clamp(0.0, 1.0)
            .mul(_begehbar);
        const _rasen = _wm.r.negate().max(0.0).mul(_begehbar);
        // DER ACKER LIEGT, WO SEIN PLAN IHN LEGT (flur S2): die Flur legt ihn nur bis zum Hang ihres Gesetzes (fachwerk `flurPlan`,
        // die Bank der Terrasse eben), der Körper und die Wiese lesen dieselben Bytes (`_ackerGrund`). Bis hier nahm ihm die Neigung
        // des NETZES Deckung: das Netz der Chunks (1,8 m) trägt die 2,5–5 m breite Bank mit ihrer Böschung nicht, die Bank las als
        // Hang (Mitte der Streifen am Dorf 400/20: 9,6 % ohne Deckung) — Gras unter Kamm und Halm, der Streifen halb durchsichtig
        const _acker = _wm.g.max(0.0);
        // DAS PFLASTER TRÄGT ZWEI HÖHEN (w28-weg-koerper, `_wegeKarteMale`): bis `gehAnteil` seine Deckung `_pq`, darüber die Lage
        // zum Bord der Fahrbahn (`_wegBord`). SEINE KANTE: es deckt ab der halben Deckung ganz (die Linie der Form selbst, über
        // einen Pixel weich, nie schärfer als `kantWeich` der Deckung — zwei Formen, die sich nur berühren, tragen an ihrer Naht
        // je ½) — bis hier lief jedes Pflaster über ±randM in Erde und Wiese aus, ein Anstrich ohne Rand.
        const _stein = _wm.g.negate().max(0.0);
        const _pq = _stein.div(WK.gehAnteil).min(1.0);
        const _pa = _T.fwidth(_pq).max(WK.kantWeich);
        const _pk = _pq.sub(0.5).div(_pa).add(0.5).clamp(0.0, 1.0);
        const _pflaster = _pk.mul(_begehbar);
        // DER RASEN (das Gras-Gesetz): wo der Plan Rasen erklärt, ist der Grund das Mittel des Halms (`WIESEN_GRUND`) — die
        // Geologie legt das Relief der Halme darauf (Grün × Flachheit), die Nah-Wiese ihre Büschel (`_bodenSichtAt`: er grünt)
        const _wg = AnazhRealm.WIESEN_GRUND.farbe;
        const mitRasen = _T.mix(vc, farbe(_wg), _rasen);
        // DIE KRONEN-STREU (`_kronenStreuNeu`): unter den echten Kronen die Laubstreu der Palette (`lit`) — zuerst, die
        // Wege liegen darüber. Dieselbe Stufen-Wahl, dasselbe UV (dasselbe Fenster). Derselbe Abgriff trägt in G die Asche.
        const dNah = _T.texture(nah.kronen.tex, relNah.add(0.5)).depth(_T.int(nah.schicht));
        const dFern = _T.texture(fern.kronen.tex, relFern.add(0.5)).depth(_T.int(fern.schicht));
        const kNah = dNah.r;
        const kFern = dFern.r;
        // Der Rand ist keine Scheibe: das Laub liegt in Zungen und Flecken (Rauschen λ ≈ 1,4 m verschiebt die Kante).
        const _laubRausch = _laubFeld.mul(0.3);
        const _k = _T
            .smoothstep(_T.float(0.15), _T.float(0.85), _T.mix(kFern, kNah, innen).add(_laubRausch))
            .mul(_begehbar)
            .mul(imFenster)
            .mul(_T.float(1).sub(this._fernKroneOhneWald(_T)));
        const l = P.lit;
        // Unter der Krone liegt die Streu — ihre Albedo, nie ein Schatten: das Labor dunkelt seinen Bestandeskern
        // (`c.multiplyScalar(0.58 + 0.46 · Licht)` in worlds/terrain), die Welt hat die echte Schattenkarte der Kronen
        // (Lehre 21: nie doppelt; bis 06.10. lag die Streu so bei Y 0,065 unter dem Soll 0,08–0,15).
        const mitStreu = _T.mix(mitRasen, farbe(l), _k);
        // DIE ASCHE DES BRANDS (stoffe.K2#2, `_ascheMalen`): wo die Front ein Bett verzehrte, liegt die Asche der Palette über
        // Wiese und Streu, bis sie nachgrünt (`_sukzession`) — nur auf Begehbarem (die Wand des Hangs trug kein Bett). Dieselben
        // Bytes liest die Nah-Wiese (`_ascheAt`): auf der Asche steht kein Halm.
        const s = P.asche;
        const _a = _T.mix(dFern.g, dNah.g, innen).mul(_begehbar).mul(imFenster);
        const mitAsche = _T.mix(mitStreu, farbe(s), _a);
        const e = P.dirt;
        const a = AnazhRealm._ackerErde(); // der Acker ist frisch gewendete Erde (acker-kette 2), nie die nasse Wiese
        const mitErde = _T.mix(mitAsche, farbe(e), _erde);
        // DIE ZELGEN DER FLUR (flur S2, `_zelgenTakt`): der Anteil der Zelgen 0 und 1 am Acker (B der Karte mit Vorzeichen), die Zelge
        // 2 der Rest; je Zelge die Decke ihrer Rolle über der Erde — nah die Erde (der Körper trägt die Frucht), ab `bisM` vom Auge ihre
        // Deckung (die Weide der Brache auch nah: kein Körper steht auf ihr)
        // DER STREIFEN TRÄGT SEINEN TAG (flur29, flur-core `flurStreifenZelge`): B ist Zelge und Stufe des Anteils (`_zelgeCode`) —
        // je Stufe j die Decke der Zelge an IHREM Tag (`_zelgenTakt`: `stufeFarbe`/`stufeDeck` je Zelge × Stufe), die nächste Stufe
        // gewählt (dieselbe, die der Körper des Ackers baut). Bis flur29 trug jede Zelge EINE Farbe: das Gewann lag als eine Fläche.
        const Z = this._zelgenUniform(wk);
        const ZK = AnazhRealm.ZELGE_KARTE;
        const nS = Z.stufen - 1;
        const _ak = _wm.g.max(1e-3);
        const _zc = _wm.b.div(_ak).clamp(-1.0, 1.0);
        const _zt = 1 / (ZK.teil[1] - ZK.teil[0]);
        const _z0 = _zc.sub(ZK.teil[0]).mul(_zt).clamp(0.0, 1.0);
        const _z1 = _zc.negate().sub(ZK.teil[0]).mul(_zt).clamp(0.0, 1.0);
        const _zf = [_z0, _z1, _T.float(1).sub(_z0).sub(_z1)];
        const _zm = _z0.mul(ZK.mitte[0]).add(_z1.mul(ZK.mitte[1])).add(_zf[2].mul(ZK.mitte[2]));
        const _zj = _zc
            .sub(_zm)
            .div(ZK.band)
            .add(1)
            .mul(nS / 2);
        const _zw = [];
        for (let j = 0; j <= nS; j++) _zw.push(_T.float(1).sub(_T.step(_T.float(0.5), _zj.sub(j).abs())));
        const _zFern = _T.smoothstep(Z.bisM.mul(0.8), Z.bisM, _T.positionWorld.sub(_T.cameraPosition).length());
        const _fk = [];
        const _dk = [];
        let _offen = _T.float(1);
        for (let k = 0; k < 3; k++) {
            let fk = null;
            let gk = null;
            for (let j = 0; j <= nS; j++) {
                const u = k * Z.stufen + j;
                fk = fk ? fk.add(Z.stufeFarbe[u].mul(_zw[j])) : Z.stufeFarbe[u].mul(_zw[j]);
                gk = gk ? gk.add(Z.stufeDeck[u].mul(_zw[j])) : Z.stufeDeck[u].mul(_zw[j]);
            }
            const dk = _T.mix(gk.x, gk.y, _zFern);
            _fk.push(fk);
            _dk.push(dk);
            _offen = _offen.sub(dk.mul(_zf[k]));
        }
        // DER WÖLBACKER UND SEINE FURCHEN (flur28, flur-core `flurFurche`): die Lage im Streifen (A beider Stufen, flur29: auch die
        // ferne trägt die Grenzfurche) trägt Richtung, Breite und Lage der Furchen — der Grund kippt nach dem Profil des Wölbackers
        // und der Kämme des Pflugs, die Furche dunkelt
        // die Breite des Streifens liest der Pflug aus der fernen Stufe (2-m-Texel: das Byte der Lage stört |∇s| dort ein Viertel so
        // stark wie im 0,5-m-Texel — flur29, die Furchen liefen wellig)
        const _sFern = wFern.a.mul(255 / WK.voll).sub(WK.null / WK.voll);
        const _furche = this._ackerFurche(_T, _wm.a, _acker, xz, _offen, _sFern);
        // DIE FRUCHT STEHT AUF DEN KÄMMEN (flur31, flur-core `flurDeckeReihe`): die Decke jeder Zelge rückt aus der Sohle auf den Kamm
        // (Hub min(d, 1 − d) an der Phase des Kamms, ihr Mittel bleibt) — die Reihen der Frucht stehen im Bild, solange Erde zwischen
        // ihnen liegt. Bis flur31 lag die Decke gleichmäßig: hinter der Grenze des Grüns las der Acker als Filz ohne Reihe.
        let ackerFarbe = null;
        for (let k = 0; k < 3; k++) {
            const dr = _dk[k].add(_dk[k].min(_T.float(1).sub(_dk[k])).mul(_furche.reihe));
            const c = _T.mix(farbe(a), _fk[k], dr).mul(_zf[k]);
            ackerFarbe = ackerFarbe ? ackerFarbe.add(c) : c;
        }
        ackerFarbe = ackerFarbe.mul(_furche.ton);
        // DER RAIN (flur29, flur-core `FLUR_GESETZ.bild.rainTon`): die Kante des Gewanns folgt dem Rauschen des Bodens (dieselbe Probe und dasselbe
        // Maß wie der Saum der Erde), auf ihrer Rampe liegt das alte Gras des Rains — bis flur29 lag der Acker als Teppich mit gerader Kante
        const AF = globalThis.__flurCore.FLUR_GESETZ.bild;
        const _ra = _acker
            .add(
                _acker
                    .mul(_T.float(WS.kern).sub(_acker).max(0.0))
                    .mul(_laubFeld)
                    .mul((4 * WS.amp) / (WS.kern * WS.kern))
            )
            .clamp(0.0, 1.0);
        const _rain = _ra.mul(_T.float(1).sub(_ra)).mul(4 * AF.rainDeck);
        const mitRain = _T.mix(mitErde, mitErde.mul(farbe(AF.rainTon)), _rain);
        const mitAcker = _T.mix(mitRain, ackerFarbe, _ra);
        // DAS PFLASTER deckt jeden Grund (porta STEIN_GESETZ.kopfstein). DER STEIN IST KEIN ERDREICH (w28-stein-kamm): der Boden-Stoff
        // legt danach sein Korn, seine Kavität und sein Mikro-Relief über jede Farbe — `aus.stein` nennt ihm den Belag (Albedo,
        // Deckung, die Kante als Kipp der Normale, das Korn seiner Zeile), er hält unter ihm den Stein (`_buildPbrNodeMaterial`)
        const stein = {};
        // DER KÖRPER DES WEGS (fachwerk WEG_GESETZ, `_wegBord`): der Ton je Teil des Querschnitts, wo Bord, Flanke und Kante glatt
        // gesägt sind statt Kleinpflaster (`glatt`: der blanke Stein des Farb-Gesetzes, ohne die Kante der Köpfe), und der Kipp der
        // Flanke des Bords
        const bord = this._wegBord(
            _T,
            _stein
                .sub(WK.gehAnteil)
                .div(1 - WK.gehAnteil)
                .max(0.0),
            _T.mix(
                _T.float(Math.max(WK.fahrRandM, fern.S.randMinM)),
                _T.float(Math.max(WK.fahrRandM, nah.S.randMinM)),
                innen
            ),
            _pk.sub(
                _pq
                    .sub(0.5 + AnazhRealm._wegKantAnteil())
                    .div(_pa)
                    .add(0.5)
                    .clamp(0.0, 1.0)
            ),
            xz
        );
        const kopf = this._kopfsteinFarbe(_T, xz, stein);
        const blank = AnazhRealm._srgbHexLinear(
            AnazhRealm.Gesetz("porta:STEIN_GESETZ.farbe")[AnazhRealm.Gesetz("porta:STEIN_GESETZ.kopfstein").stein]
        ).map(AnazhRealm._f32);
        const pflaster = _T.mix(kopf, _T.vec3(blank[0], blank[1], blank[2]), bord.glatt).mul(bord.ton);
        stein.kipp = stein.kipp ? stein.kipp.mul(_T.float(1).sub(bord.glatt)).add(bord.kipp) : bord.kipp;
        // DIE LAVA (stoffe.K3-2, `_lavaFlaeche`): ihre Decke (B) liegt über jedem Grund, auch über Weg und Pflaster — ihre Kruste
        // aus Basalt mit den Rissen, die ihre Temperatur (A) öffnet (`_lavaKruste`); der Boden-Stoff trägt die Kruste als Belag aus
        // Stein (`aus.stein`: das Stein-Gesetz unter ihr, die Kanten der Schollen kippen die Normale) und die Glut als sein
        // Leuchten (`aus.glut`). Am gefilterten Rand nur auf Begehbarem (die Decke fließt vom Hang, sie haftet nicht an der Wand);
        // wo sie mehr als halb deckt (B 0,35 … 0,75: der Filter des Rands liegt auf der Stirn), ist die steile Wand ihr EIGENER Leib — die Stirn des Kissens (gelaende-core `lavaLeib`, Hon
        // 1994: 1–2 m, am Fuß 63°). Bis hier zeigte die Stirn jedes Zehs den Grund unter der Lava, braun und gestreckt (Studio 300 s)
        const _lavaVoll = _T.smoothstep(0.35, 0.75, _T.mix(dFern.b, dNah.b, innen));
        const _lava = _T.mix(dFern.b, dNah.b, innen).mul(_begehbar.max(_lavaVoll)).mul(imFenster);
        // A (`_lavaByte`): 0 kalt, 1/255 warm, ab 2/255 die Glut — die Kruste liest die Glut ab 0, der Schnee die Wärme
        const wA = _T.mix(dFern.a, dNah.a, innen);
        // die Glut nur IN der Decke: am Rand mischt der Filter den Schmelzsaum (A draußen ≤ 1) mit DENSELBEN Gewichten wie B in
        // die Glut — sein Teil ist höchstens 1 − B, die Glut darüber ist die der Decke. Bis hier schnitt smoothstep(0,5, 1, B): der
        // Saum hob den Rand eines 71 min alten Felds auf ≈ 600 °C, eine hellrote Linie (Welt :4851, Front bei Nacht)
        const glutIn = _T
            .max(wA.sub(_T.float(256 / 255).sub(_T.mix(dFern.b, dNah.b, innen))), 0)
            .mul(255 / 254)
            .mul(imFenster);
        // die Riss-Schicht des Inflationsrisses (`_lavaFlaeche`, C8): R Weite, G Wand, B Hebung
        const rS = (st, rel) => _T.texture(st.kronen.tex, rel.add(0.5)).depth(_T.int(st.kronen.rissSchicht)).xyz;
        const kruste = this._lavaKruste(
            _T,
            _laubFeld,
            glutIn,
            _lava,
            _T.mix(rS(fern, relFern), rS(nah, relNah), innen),
            _hang
        );
        if (aus) {
            // DER GRUND OHNE SCHNEE (B13a, Edwards 2015: Schnee unter frischer Lava schmilzt binnen 24 h): wo die Haut über 0 °C
            // liegt, nimmt der Boden-Stoff die Schneedecke von der Lava (`_wegeBodenFarbe` → `_schneeW`)
            // — über der GANZEN Decke, auch am dünnen Rand (die Byte-Stufe, `_lavaWarmAt`): die warme Zunge taut ihren Saum
            // DER SCHMELZSAUM daneben (B13a, `lavaSchmelzFrei`): außerhalb der Decke trägt A den geschmolzenen Anteil der Decke
            // am Abstand zur Front — der Schnee nimmt ab, wie die Strahlung der Wand fällt, und der Grund darunter liegt NASS
            // (Idso et al. 1975: die Albedo nackter Erde fällt nass auf ≈ 0,5 der trockenen)
            const aufLava = _T.min(_lava.mul(255), 1);
            aus.warm = _T.mix(wA, _T.min(wA.mul(255), 1), aufLava);
            aus.nass = aus.warm.mul(_T.float(1).sub(aufLava));
            // EIN Belag aus Stein: das Pflaster, wo keine Decke liegt, darüber die Kruste — Farbe und Kipp je Deckung gewichtet
            // (die Deckung pflaster · (1 − lava) + lava, der Anteil der Kruste an ihr `k`)
            const deckung = _T.mix(_pflaster, _T.float(1), _lava);
            const k = _lava.div(_T.max(deckung, 1e-3));
            aus.stein = {
                farbe: _T.mix(pflaster, kruste.farbe, k),
                deckung,
                // die Schollen kippen nur auf dem Rücken, gewogen am Hang des Netzes selbst (`_hang`, nie `_begehbar`: der Leib
                // der Zunge ist ein Edit, sein Rand trägt `fest` 1 bis über die Stirn): die Platten liegen in xz, an der Stirn des
                // Kissens (63°) ist die Haut glatt gedehnt und reißt als Spalte (Hon 1994)
                kipp: stein.kipp ? _T.mix(stein.kipp, kruste.kipp.mul(_hang), k) : kruste.kipp.mul(_hang).mul(k),
                korn: stein.korn,
            };
            aus.glut = kruste.glut.mul(_lava);
            // DIE ERDE IST KEINE NASSE NIEDERUNG (flur S2): der gewendete Acker (Y 0,047) und die getretene Erde (Y 0,076) liegen
            // dunkel und nicht grün — der Boden-Stoff las sie als nasse kahle Niederung und legte ihren Glanz auf (das grau-weiße
            // Feld der Flur im flachen Licht, Dorf 400/20). `aus.erde` nennt ihm die Decke aus trockener Erde: auf ihr steht der
            // Treiber der Nässe nicht, die Nässe des Regens legt `_naesseImStoff` weiter darüber
            // DIE KRUSTE IST KEIN NASSES BLECH (B13a/C8): der Basalt der Decke ist trocken und dunkel — der Treiber las ihn als
            // nasse Niederung und legte den Glanz auf; die Decke der Lava zählt zur trockenen Decke (Idso et al. 1975: nur nass
            // fällt die Albedo auf ≈ 0,5 — trocken steht der Fels matt, sein Glanz kommt allein aus dem Regen)
            aus.erde = {
                deckung: _erde
                    .add(_acker)
                    .clamp(0.0, 1.0)
                    .mul(_T.float(1).sub(_pflaster))
                    .mul(_T.float(1).sub(_lava))
                    .add(_lava),
            };
            // DER KIPP DES ACKERS (flur28, `_ackerFurche`): der Wölbacker und die Kämme des Pflugs kippen die Licht-Normale des Bodens
            // (unter Pflaster und Lava nicht)
            aus.acker = {
                kipp: _furche.kipp.mul(_T.float(1).sub(_pflaster)).mul(_T.float(1).sub(_lava)),
            };
            // DIE ASCHE IST KEIN NASSER FELS (w28-brand-bild): der Boden-Stoff legt danach Korn, Kavität und den Glanz der „nassen
            // kahlen Niederung" über jede dunkle, nicht grüne Farbe — `aus.asche` nennt ihm die Decke (Albedo, Deckung unter Weg,
            // Acker, Pflaster und der Decke der Lava), er hält auf ihr die Rauheit ihrer Zeile im Stoff-Gesetz und ihre Farbe
            // (`_terrainGeologyAlbedo`)
            aus.asche = {
                farbe: farbe(s),
                deckung: _a
                    .mul(_T.float(1).sub(_erde.add(_acker).add(_pflaster).clamp(0.0, 1.0)))
                    .mul(_T.float(1).sub(_lava)),
            };
            // DIE KRUSTE TRÄGT DIE RAUHEIT IHRES STOFFS (B13a/C8): die Decke der Lava ist Basalt, der Boden-Stoff hält auf ihr die
            // Zeile `stein` des Stoff-Gesetzes statt der Rauheit der Niederung (Essack et al. 2020: rauer Basalt diffus, Albedo ≤ 0,1)
            aus.kruste = { deckung: _lava };
        }
        return _T.mix(_T.mix(mitAcker, pflaster, _pflaster), kruste.farbe, _lava);
    }

    // DER WÖLBACKER UND SEINE FURCHEN (TSL, Leser `_wegeBodenFarbe`; das Gesetz flur-core FLUR_GESETZ.woelbung und phyto
    // ACKER_GESETZ.furche, dieselbe Rechnung wie `flurFurche` und `flurAckerTon`): `s` die Lage im Streifen (−1 … 1, A der Karte, linear im Texel), `a`
    // das Gewicht des Ackers, `offen` der Anteil des nackten Grunds (1 − die Decke der Zelge). Die Richtung quer zum Streifen ist
    // ∇s in der Welt (aus den Ableitungen am Schirm durch die der Welt-Lage, wie der Bord des Wegs `_wegBord`), |∇s| = 2 / Breite:
    //   DER WÖLBACKER h = H·(1 + cos π·s) / 2, H = Breite · jeBreite im Band [minM, maxM] — kippt die Normale um −∇h, an jedem Ort
    //     (die Form des Lands, auch unter der Frucht), die Grenzfurche dunkelt um `tonScheitel` (die Feuchte der Furche);
    //   DIE KÄMME DES PFLUGS je `abstandM` quer, `hoeheM` hoch — kippen die Normale, die Sohle dunkelt um `tonFurche`, nur auf dem
    //     nackten Grund (`offen`) und nur, solange der Pixel die Furche trägt (die Spanne des Pixels quer zur Furche unter einer
    //     halben Furche, Nyquist): dahinter bleibt ihr Mittel im Ton, kein Flimmern;
    //   DIE NAHT zweier Streifen (s springt von +1 auf −1, |∇s| über `naht`) und der Grund ohne Lage (|∇s| unter 2 / `breitMaxM`)
    //     tragen keine Furche.
    // Bis flur28 lag der Acker der Flur als flache Farbe (der Kamm des Körpers gehört nur der Hand, `_ackerKoerperTakt`). Das Vorbild
    // der Profis: die Karte der Flächen als Quelle der Information, je Fläche ihr Material in ihrer Richtung (Splat-Karte, InnoGames
    // Terrain-Shader) — 0 Dreiecke, EIN Abgriff, den der Boden ohnehin lädt. EINE WGSL-FUNKTION (`ackerFurche`, wie `wegBord`):
    // ihre Zwischenwerte leben in ihr (die Ratsche `S0_ZEICHEN`). Rückgabe { ton, kipp, reihe } (reihe: die Phase des Kamms, flur31).
    _ackerFurche(_T, s, a, xz, offen, sFern) {
        const Wb = globalThis.__flurCore.FLUR_GESETZ.woelbung;
        const Fu = globalThis.__phytoCore.ACKER_GESETZ.furche;
        const B = globalThis.__flurCore.FLUR_GESETZ.bild;
        const k7 = AnazhRealm._f32;
        // die WGSL-Funktion hängt an DIESER Fassung der Methode (flur31): ein heißer Tausch des Buchs baut sie neu, statt die alte
        // Rechnung unter dem neuen Leser weiterzureichen (bis hier am Exemplar: nach dem Tausch las `_wegeBodenFarbe` die alte w)
        const fassung = AnazhRealm.prototype._ackerFurche;
        const fn =
            fassung.wgsl ||
            (fassung.wgsl = _T
                .Fn(([s, a, xz, o, sf]) => {
                    const [px, py, sx, sy] = [_T.dFdx(xz), _T.dFdy(xz), _T.dFdx(s), _T.dFdy(s)];
                    const det = px.x.mul(py.y).sub(px.y.mul(py.x));
                    const g = _T
                        .vec2(sx.mul(py.y).sub(sy.mul(px.y)), sy.mul(px.x).sub(sx.mul(py.x)))
                        .mul(det.div(det.mul(det).max(1e-24)));
                    const gl = g.length();
                    // DIE BREITE AUS DER FERNEN STUFE (flur29): |∇s| aus dem 2-m-Texel (das Byte stört es dort ein Viertel so stark: am Rand
                    // des 14-m-Streifens ±0,2 m statt ±0,8 m Lage der Furche) — wo die ferne Stufe die Naht breiter trägt (ihr |∇s| weicht
                    // um mehr als ein Drittel ab), gilt die nahe
                    const [fx, fy] = [_T.dFdx(sf), _T.dFdy(sf)];
                    const glF = _T
                        .vec2(fx.mul(py.y).sub(fy.mul(px.y)), fy.mul(px.x).sub(fx.mul(py.x)))
                        .mul(det.div(det.mul(det).max(1e-24)))
                        .length();
                    const gb = _T.mix(glF, gl, _T.step(_T.float(1 / 3), glF.sub(gl).abs().div(gl.max(1e-3))));
                    // DIE NAHT IST DIE GRENZFURCHE (flur29): wo s von +1 auf −1 springt (|∇s| über `naht`), liegt die Furche zweier
                    // Streifen — sie trägt keinen Kipp (die Richtung springt), aber den Ton der Furche (cos π·s → −1). Bis flur29
                    // nahm die Naht dem Acker auch den Ton: genau auf der Grenzfurche lag der Grund im Mittel, die Linie fehlte.
                    const nt = _T.smoothstep(_T.float(B.naht[0]), _T.float(B.naht[1]), gl);
                    const wt = a.mul(_T.smoothstep(_T.float(k7(1 / B.breitMaxM)), _T.float(k7(2 / B.breitMaxM)), gl));
                    const w = wt.mul(_T.float(1).sub(nt));
                    const H = _T.float(2).div(gb.max(0.05)).mul(k7(Wb.jeBreite)).clamp(Wb.minM, Wb.maxM);
                    const ps = s.mul(Math.PI);
                    // der Kamm des Pflugs: die Lage quer in Metern s / |∇s|, die Richtung quer ∇s / |∇s|
                    const pf = s.div(gb.max(0.05)).mul(k7((2 * Math.PI) / Fu.abstandM));
                    // die Spanne des Pixels QUER zur Furche (m): die Ableitung der Lage selbst (|∂s/∂x| + |∂s/∂y|) / |∇s|, nie die
                    // Spanne am Boden — längs des Blicks ist sie flach gestreckt (Auge 1,7 m, 20 m fort: 0,56 m je Pixel), quer zur
                    // Furche, die zum Horizont läuft, 0,05 m (das filterbare Muster nach seiner eigenen Ableitung, Quilez 2017)
                    const pa = sx.abs().add(sy.abs()).div(gb.max(0.05));
                    const ny = _T
                        .float(1)
                        .sub(_T.smoothstep(_T.float(k7(Fu.abstandM / 4)), _T.float(k7(Fu.abstandM / 2)), pa))
                        .mul(_T.float(1).sub(nt));
                    const nf = ny.mul(o.clamp(0.0, 1.0));
                    const kw = g.mul(H.mul(ps.sin()).mul(Math.PI / 2));
                    const kf = g.div(gl.max(1e-3)).mul(
                        pf
                            .sin()
                            .mul(k7((Fu.hoeheM * Math.PI) / Fu.abstandM))
                            .mul(nf)
                    );
                    const kipp = kw.add(kf).mul(w);
                    const tonF = _T
                        .float(1)
                        .sub(o.clamp(0.0, 1.0).mul(B.tonFurche / 2))
                        .add(nf.mul(pf.cos()).mul(B.tonFurche / 2));
                    const ton = _T
                        .float(1)
                        .add(_T.mix(ps.cos(), _T.float(-1), nt).mul(B.tonScheitel))
                        .mul(tonF)
                        .sub(1)
                        .mul(wt)
                        .add(1);
                    // die Phase des Kamms, soweit der Pixel ihn trägt (flur-core `flurAckerTon` reihe): der Leser legt die Decke darauf
                    const reihe = ny.mul(pf.cos()).mul(wt);
                    return _T.vec4(ton, kipp.x, kipp.y, reihe);
                })
                .setLayout({
                    name: "ackerFurche",
                    type: "vec4",
                    inputs: [
                        { name: "s", type: "float" },
                        { name: "a", type: "float" },
                        { name: "xz", type: "vec2" },
                        { name: "o", type: "float" },
                        { name: "sf", type: "float" },
                    ],
                }));
        const q = fn(s, a, xz, offen, sFern);
        return { ton: q.x, kipp: _T.vec3(q.y, 0, q.z), reihe: q.w };
    }

    // Die halbe Breite der Kante des Pflasters als Anteil seiner Deckung: die Reihe der Randsteine (`WEG_GESETZ.kant.breitM`) liegt
    // innen an der Linie der Form; dort steigt das Gewicht der Form mit 1,5 ÷ (2 · randM) je Meter (`_wegeFormGewicht`).
    static _wegKantAnteil() {
        return (AnazhRealm.Gesetz("fachwerk:WEG_GESETZ").kant.breitM * 1.5) / (2 * AnazhRealm.WEGE_KARTE.randM);
    }

    // DER BORD DES WEGS (TSL, Leser `_wegeBodenFarbe`; fachwerk WEG_GESETZ — w28-weg-koerper): der Körper der Fahrstraße als
    // FUNKTION im Boden-Stoff, keine Geometrie und kein Befehl. `f` die Lage zum Bord aus der Wege-Karte (0 … 1, ½ am Bord,
    // linear über ±`R` Meter: d = (f − ½) · 2R ist der Abstand zum Bord, + in der Fahrbahn), `k` die Kante des Pflasters (0 … 1).
    // Die Richtung quer zum Bord `n` ist ∇d in der Welt (aus den Ableitungen am Schirm durch die der Welt-Lage, wie die Schollen
    // der Lava). Der Boden bleibt die Ebene der Fahrbahn; der Gehweg steht `hochM` darüber:
    //   DER SCHATTEN des Bords fällt auf die Fahrbahn, 0 < d < hochM · cot(Sonnenhöhe) · cos(Azimut zum Bord)
    //     (= hochM · (−n · s.xz) ÷ s.y, `s` die Richtung des aktiven Körpers, `uSunDir`) — mittags schmal, bei tiefer Sonne breit;
    //   DIE FLANKE des Bords steht vor dem Gehweg, −hochM · (n · v.xz) ÷ v.y < d < 0 (`v` zum Auge: was der Strahl des Auges von
    //     der Ebene der Fahrbahn hinter dem Bord nicht sieht, ist die Flanke) — im eigenen Ton, ihre Normale liegt waagrecht (`kipp`);
    //   DER BORDSTEIN hinter der Flanke (`breitM`), glatt, je `steinM` längs eine Stoßfuge; DIE RINNE vor dem Bord (`rinneM`);
    //   DIE FAHRBAHN im Ton `ton.fahr`; DIE KANTE des Pflasters (`k`) im Ton `ton.kant`.
    // Jede Linie ist über einen Pixel weich (`wegAn`), Schatten, Flanke und Bordstein tragen ihr Relief bis `fernM` (halb ab
    // ½ · fernM), dahinter bleibt der Ton der Fahrbahn — kein Flimmern. Beide Bänder halten ¾ der Rampe der Karte.
    // ZWEI WGSL-FUNKTIONEN (`wegAn`, `wegBord`, wie die Kruste der Lava): ihre Zwischenwerte leben in ihnen statt im
    // Boden-Programm (die Ratsche `S0_ZEICHEN`). Rückgabe { ton, glatt, kipp }.
    // OFFEN: der Schatten des Bords liest die Schattenkarte nicht — im Schlagschatten eines Hauses steht er weiter (Lehre 21).
    _wegBord(_T, f, R, k, xz) {
        const W = AnazhRealm.Gesetz("fachwerk:WEG_GESETZ");
        if (
            !W ||
            !W.bord ||
            !(W.bord.hochM > 0) ||
            !(W.bord.breitM > 0) ||
            !(W.bord.steinM > 0) ||
            !W.ton ||
            !(W.fernM > 0)
        )
            throw new Error("Weg-Körper: das Gesetz fachwerk:WEG_GESETZ trägt Bord, Ton oder Ferne nicht");
        const [B, T, k7] = [W.bord, W.ton, AnazhRealm._f32];
        const an =
            this._wegAnFn ||
            (this._wegAnFn = _T
                .Fn(([x, a]) => x.div(a).add(0.5).clamp(0.0, 1.0))
                .setLayout({
                    name: "wegAn",
                    type: "float",
                    inputs: [
                        { name: "x", type: "float" },
                        { name: "a", type: "float" },
                    ],
                }));
        const fn =
            this._wegBordFn ||
            (this._wegBordFn = _T
                .Fn(([f, R, k, xz, s, v]) => {
                    const d = f.sub(0.5).mul(R).mul(2);
                    const [px, py, sx, sy] = [_T.dFdx(xz), _T.dFdy(xz), _T.dFdx(d), _T.dFdy(d)];
                    const det = px.x.mul(py.y).sub(px.y.mul(py.x));
                    const g = _T
                        .vec2(sx.mul(py.y).sub(sy.mul(px.y)), sy.mul(px.x).sub(sx.mul(py.x)))
                        .mul(det.div(det.mul(det).max(1e-24)));
                    const n = g.div(g.length().max(1e-4));
                    const a = px.length().add(py.length()).max(1e-3); // die Spanne des Pixels am Boden (m)
                    const nah = _T
                        .float(1)
                        .sub(_T.smoothstep(_T.float(W.fernM / 2), _T.float(W.fernM), v.length()))
                        .mul(f.mul(40).min(1.0)); // jenseits der Rampe (f = 0: tief im Gehweg) steht kein Band
                    const lim = R.mul(0.75);
                    const ws = n.dot(s.xz).negate().max(0.0).mul(B.hochM).div(s.y.max(0.05)).min(lim);
                    const wf = n.dot(v.xz).max(0.0).mul(B.hochM).div(v.y.max(0.1)).min(lim);
                    const fb = an(d, a).mul(f.mul(40).min(1.0)); // ohne Rampe (f = 0: Gehweg, Platz, Gasse) keine Fahrbahn
                    const schatten = fb
                        .mul(an(ws.sub(d), a))
                        .mul(ws.div(a).min(1.0))
                        .mul(nah);
                    const rinne = fb.mul(an(d.negate().add(B.rinneM), a));
                    const o = d.add(wf); // der Abstand hinter der Flanke (− im Gehweg)
                    const flanke = an(d.negate(), a).mul(an(o, a)).mul(wf.div(a).min(1.0)).mul(nah);
                    const stein = an(o.negate(), a)
                        .mul(an(o.add(B.breitM), a))
                        .mul(nah);
                    // die Stoßfuge des Bordsteins: der Abstand zur nächsten Fuge längs des Bords (m)
                    const fuge = an(
                        _T
                            .fract(xz.dot(_T.vec2(n.y.negate(), n.x)).div(B.steinM))
                            .sub(0.5)
                            .abs()
                            .sub(0.5)
                            .mul(B.steinM)
                            .add(0.008),
                        a
                    );
                    const ton = _T.mix(
                        _T.mix(
                            fb
                                .mul(k7(T.fahr - 1))
                                .add(1)
                                .mul(rinne.mul(k7(T.rinne / T.fahr - 1)).add(1))
                                .mul(schatten.mul(k7(T.schatten - 1)).add(1))
                                .mul(k.mul(k7(T.kant - 1)).add(1)),
                            _T.float(T.flanke),
                            flanke
                        ),
                        fuge.mul(k7(-0.35 * T.bord)).add(T.bord),
                        stein
                    );
                    return _T.vec4(ton, flanke.add(stein).add(k).min(1.0), n.mul(flanke).mul(4));
                })
                .setLayout({
                    name: "wegBord",
                    type: "vec4",
                    inputs: [
                        { name: "f", type: "float" },
                        { name: "R", type: "float" },
                        { name: "k", type: "float" },
                        { name: "xz", type: "vec2" },
                        { name: "s", type: "vec3" },
                        { name: "v", type: "vec3" },
                    ],
                }));
        const q = fn(f, R, k, xz, this._windUniformsEnsure().uSunDir, _T.cameraPosition.sub(_T.positionWorld));
        return { ton: q.x, glatt: q.y, kipp: _T.vec3(q.z, 0, q.w) };
    }

    // DIE KRUSTE DER LAVA (TSL, Leser `_wegeBodenFarbe`): EIN Gesetz aus der Temperatur `w` (das Byte A, `_lavaFlaeche`: der Gang
    // des Kerns an der Dicke der Decke) und EINEM Feld in Welt-Lage aus Proben, die der Boden-Stoff an diesem Fragment OHNEHIN lädt
    // (keine eigene Ladung des Atlas — die Kosten des Bodens fern der Lava bleiben, wie sie waren, RAUSCH-GESETZ (B) 70): die
    // Schollen sind das Feld, das den Rand der Laubstreu zerreißt (`schollen`, Raum-Probe λ ≈ 1,4 m), die feinen Risse die
    // Kiesel-Oktave des Mikro-Reliefs (`_mikroFestProbe`, `TERRAIN_BUMP.freq2`, ihr Anteil `rissAnteil`). Die Oberfläche erstarrt
    // sofort zur Kruste; wo das Feld seine Null kreuzt, reißt sie: die Risse sind das Band |n| < `offen` · w — heiß weit offen (die
    // Schmelze steht zwischen treibenden Schollen), kühler enger, kalt zu. Die Haut der Scholle trägt `platte` der Temperatur des
    // Innern (sie isoliert), am dünnen Rand der Decke weniger, der Riss das Innere ganz; ihr Leuchten ist das der Temperatur der
    // Oberfläche (`_lavaGlutNode`, Planck je Kanal): der Riss glüht hell orange, die Scholle kirschrot bis schwarz, am Rand der
    // Decke ist sie dunkel (dort reißt nichts, `randDicke`). Die Farbe ist die Kruste der Boden-Palette (`kruste`, Basaltglas), je
    // Scholle im Ton verschieden, in der kalten Fuge dunkel; die Kante der Scholle kippt die Normale (`relief`, sichtbar nur,
    // solange der Pixel die Fuge trägt — fern glatt, kein Flimmern). Rückgabe { farbe, kipp, glut }.
    // DIE KRUSTE IST EINE WGSL-FUNKTION (`lavaKruste`, wie die Mischungen des Rausch-Atlas, K17-3 Runde 2): rein — die Proben
    // (Schollen `s`, Risse `r`), die Bytes (Temperatur `w`, Decke `L`) und die Welt-Lage `xz` als Parameter, keine Bindung —, ihre
    // Zwischenwerte leben in ihr statt als Variablen des Boden-Programms (ausgeschrieben trug die Kruste 2 943 Zeichen WGSL und
    // riss die Ratsche des Boden-Programms, gate:pruefbuehne-licht 101 675 > 100 062; mit der Atlas-Lage als ivec2 und den
    // kürzesten f32-Zahlen, `_rauschAtlas` · `_f32`, trägt das Programm 98 415, main 98 732). Rückgabe vec4: der Ton der
    // Kruste, `kalt` (1/t0 − 1/T der Oberfläche, `_lavaGlutNode`) und der Kipp (x, z).
    _lavaKruste(_T, schollen, w, decke, riss, flach = null) {
        const K = AnazhRealm.LAVA_KRUSTE;
        const f2 = AnazhRealm.TERRAIN_BUMP.freq2;
        const n2 = this._mikroFestProbe(_T, _T.positionWorld, f2);
        // DAS FEINE NETZ der jungen Haut (Bai & Pollard 2000: Plattenmaß ≈ 5·C; Hon 1994 C = 0,0779 m·√(t/h) → 3,7 cm bei 32 s)
        const n3 = this._mikroFestProbe(_T, _T.positionWorld, f2 * K.netz);
        // die Zahlen kurz (die kürzeste desselben f32): jedes Zeichen des Boden-Programms zählt (`S0_ZEICHEN`)
        const k7 = AnazhRealm._f32;
        const fn =
            this._lavaKrusteFn ||
            (this._lavaKrusteFn = _T
                .Fn(([s, r, w, L, xz, r3, ri]) => {
                    const n = s.add(r.x.mul(K.rissAnteil));
                    const c = n.abs();
                    const aa = _T.fwidth(c);
                    const rand = _T.smoothstep(_T.float(K.randDicke[0]), _T.float(K.randDicke[1]), L);
                    // der Riss zeigt die Schmelze UNTER der Kruste: das Innere (`K.rissK`, Helz & Thornber 1987: Kilauea-Schmelze
                    // 1140 °C; USGS HVO Wärmebild: Haut-Pixel < 900 °C über ~1140 °C), nie die 1070-°C-Basis der Kruste (Hon 1994) —
                    // er glüht, solange das Innere flüssig ist (das Byte A ≥ 1, `_lavaFlaeche`) — nie nur die ~100 s der Haut
                    const [td, t0] = this._lavaSpanne();
                    // DER NERV DES RISSES (`lavaRissHaelt`, O(1) beim Bau, still bis zum Bruch)
                    const rb = AnazhRealm.lavaRissHaelt(K.rissK, globalThis.__gelaendeCore.LAVA.krusteBasis, t0);
                    if (rb) this._bruchMelden(`LAVA_KRUSTE: ${rb} · Täter: stamm/siedlung-wege.js (LAVA_KRUSTE.rissK)`, new Error("riss")); // prettier-ignore
                    // DER NERV DER FORM (`lavaKrusteFormHaelt`, O(1) beim Bau): die Kante der Scholle ist der Freibord ihrer Kruste
                    const kf = globalThis.__gelaendeCore.lavaKrusteForm(1 / AnazhRealm.WEGE_KARTE.saum.freq);
                    const fb = globalThis.__gelaendeCore.lavaKrusteFormHaelt(K.relief, kf.krusteM);
                    if (fb) this._bruchMelden(`LAVA_KRUSTE: ${fb} · Täter: gelaende-core.js (lavaKrusteForm)`, new Error("form")); // prettier-ignore
                    // die Weite des Risses: offen, solange darunter Schmelze liegt — er schließt sich nicht, er erlischt (`wr` unten)
                    // der offene Kern der gespeisten Rinne (`_lavaFlaeche`: G ohne Weite R, Harris & Rowland 2001): der Riss steht
                    // weit wie in der Schmelze und zeigt sie — nur im Netz der Schollen (`rS`), nie im feinen Netz der jungen Haut,
                    // das bei 300 s die ganze Zunge orange deckte (Keszthelyi & Denlinger 1996: die Haut ist nach einer Minute dunkel)
                    const ko = ri.y.mul(_T.float(1).sub(_T.step(_T.float(0.5 / 255), ri.x)));
                    // die Fuge des gespeisten Zehs (`_lavaFlaeche`: G ≤ 254, gelaende-core `lavaFugeAlter`) glüht in JEDEM Netz
                    const kz = ko.mul(_T.float(1).sub(_T.step(_T.float(254.5 / 255), ri.y)));
                    // die Fuge weitet die Schollen NICHT (Hon 1994: die Haut des jungen Zehs reißt im cm-Netz, nicht in Rinnen) —
                    // nur der offene Kern (255) steht weit; bis hier öffnete die Fuge das 1,4-m-Netz zu glatten Strömen ohne Platte
                    const wo = _T.max(_T.max(w, _T.step(_T.float(0.5 / 255), w).mul(k7((K.rissK - td) / (t0 - td)))), ko.sub(kz)); // prettier-ignore
                    // zwei Netze (Dance, Hancock, Sparks, Wallman 2001, J. Struct. Geol.: Pahoehoe-Kruste 24,2 cm (10,5–48) zwischen
                    // Platten von Metern): die Schollen (λ 1,4 m) und die Kiesel-Oktave (`freq2`, ≈ 37 cm), schmaler um `fein`
                    const o = wo.mul(K.offen).mul(rand);
                    const cf = r.x.abs();
                    // DIE LINIE BEHÄLT IHRE ENERGIE (Gefilterte Linie, Gupta & Sproull 1981: Deckung = Breite / Fußabdruck des
                    // Pixels): ein Riss schmaler als das Pixel deckt o/(o+aa) davon, nie das ganze — bis hier glühte jeder ferne Riss
                    // pixelbreit voll (Kiesel ≈ 3 % der Fläche → 15–20 %), die Schmelze überstrahlte die Platte zu EINER Farbe
                    const fcf = _T.fwidth(cf);
                    const o2 = o.mul(K.fein);
                    const rS = _T
                        .float(1)
                        .sub(_T.smoothstep(_T.float(0), o.add(aa), c))
                        .mul(o.div(o.add(aa).max(1e-6)));
                    const rK = _T
                        .float(1)
                        .sub(_T.smoothstep(_T.float(0), o2.add(fcf), cf))
                        .mul(o2.div(o2.add(fcf).max(1e-6)));
                    const riss0 = _T.max(rS, rK);
                    // das feine Netz öffnet mit der Hitze der Haut (w) und schließt, wenn sein Pixel die Zelle nicht trägt
                    const c3 = r3.x.abs();
                    const a3 = _T.fwidth(c3);
                    const o3 = _T.max(w, kz).mul(K.offen * K.netzOffen);
                    const riss = _T.max(riss0, _T.float(1).sub(_T.smoothstep(_T.float(0), o3.add(a3), c3)).mul(o3.div(o3.add(a3).max(1e-6))).mul(_T.float(1).sub(_T.smoothstep(_T.float(0.1), _T.float(0.4), a3)))); // prettier-ignore
                    // die Temperatur der Oberfläche als `kalt`: die Scholle ist die HAUT des Kerns (`lava`, Hon 1994: über der
                    // Kruste C ∝ √t), der Riss die Schmelze darunter (`wr`). DIE HAUT IST GESTRECKT (C8 platz7): ihre Dicke wechselt
                    // im cm-Maß (Keszthelyi & Denlinger 1996, Bull. Volcanol. 58:5: mm–cm-Texturen der ersten Minuten), C·f mit dem
                    // Streckfeld f = 1 + streck·r.x (Mittel 1: im Mittel Hons C); die Leitung trägt den Abfall der Basis zur Haut
                    // als ALTER: die Haut der Dicke C·f ist f²·t alt (gelaende-core `lavaHautStreck`: w − 2b·ln f), dünne Haut glüht
                    // länger, dicke kürzer — unter dem Draper-Punkt (das Byte am Boden der Glut) trägt w kein Alter, dort streckt nichts.
                    // Bis hier lief f linear zwischen Haut und Schmelze: wo f ≤ 0, glühte die Haut wie die Schmelze, Stunden nach dem Guss
                    const hs = globalThis.__gelaendeCore.lavaHautStreck({ stein: this._stoff("stein") }, globalThis.__gelaendeCore.LAVA.dicke); // prettier-ignore
                    // DER NERV DER STRECKUNG (`lavaHautStreckHaelt`, O(1) beim Bau, still bis zum Bruch)
                    const hb = globalThis.__gelaendeCore.lavaHautStreckHaelt(hs);
                    if (hb) this._bruchMelden(`LAVA_KRUSTE: ${hb} · Täter: gelaende-core.js (lavaHautStreck)`, new Error("streck")); // prettier-ignore
                    const fh = r.x.mul(K.streck).add(1).max(K.streckMin);
                    const gh = w
                        .sub(2 / 255)
                        .mul(255 / 8)
                        .clamp(0.0, 1.0);
                    // DER RISS ERLISCHT (gelaende-core `lavaRissGlut`): er zeigt die Schmelze, bis das feine Netz reißt (tR ≈ 32 s),
                    // danach altert die Haut IM Spalt wie die Platte, t − tR alt: w_r = w − b·ln(1 − (tR/tE)·e^(w/b)) — das Alter t
                    // liest die Welt aus der Haut selbst (w = b·ln(tE/t)). Bis hier glühte der Riss, solange das Byte Schmelze trug: Stunden
                    const rg = globalThis.__gelaendeCore.lavaRissGlut(hs, (K.rissK - td) / (t0 - td));
                    // DER NERV DES ERLÖSCHENS (`lavaRissGlutHaelt`, O(1) beim Bau, still bis zum Bruch)
                    const eb = globalThis.__gelaendeCore.lavaRissGlutHaelt(rg);
                    if (eb) this._bruchMelden(`LAVA_KRUSTE: ${eb} · Täter: gelaende-core.js (lavaRissGlut)`, new Error("erlischt")); // prettier-ignore
                    // DER NERV DES KALTEN FELDS (`glutFeldHaelt`, O(1) beim Bau): das Feld bei Alter 4 260 s, auf der Stufe des
                    // flüssigen Inneren (`_lavaByte` → die Weite unten → `_lavaGlutNode`), leuchtet ≤ 10⁻⁵ cd/m² (Schwelle des Auges)
                    const G = globalThis.__gelaendeCore;
                    const wk = (this._lavaByte(G.lava(4260, false, 20, { stein: this._stoff("stein") }).temperatur + 273.15, true) - 1) / 254; // prettier-ignore
                    const kb = G.glutFeldHaelt(
                        G.glutBild(td, t0),
                        td + G.glutWeite(wk) * (t0 - td),
                        G.GLUT_SCHWELLE_CDM2
                    );
                    if (kb) this._bruchMelden(`LAVA_KRUSTE: ${kb} · Täter: stamm/siedlung-wege.js (_lavaByte, _lavaKruste)`, new Error("kalt")); // prettier-ignore
                    const wr = _T.max(w, w.sub(_T.float(1).sub(w.div(k7(hs.b)).exp().mul(k7(rg.tR / rg.tE))).max(1e-4).log().mul(k7(hs.b))).mul(gh)).min(k7(rg.wR)); // prettier-ignore
                    const wh = w
                        .sub(
                            fh
                                .log()
                                .mul(k7(2 * hs.b))
                                .mul(gh)
                        )
                        .max(0)
                        .min(wr);
                    // die Weite der Glut über der Stufe des flüssigen Inneren (gelaende-core `glutWeite`): die Stufe hält den Riss
                    // offen, sie glüht nicht. Bis hier lag die Haut eines 71 min alten Felds 2,4 K über dem Draper-Punkt
                    // der Ton: je Scholle verschieden, in der kalten Fuge dunkel (mix(fugeTon, 1, 1 − fuge))
                    const ton = s
                        .mul(K.ton)
                        .add(1)
                        .mul(
                            _T
                                .smoothstep(_T.float(0), aa.add(K.fuge), c)
                                .mul(1 - K.fugeTon)
                                .add(K.fugeTon)
                        );
                    // die Neigung von |n| in der Welt (1/m), mit dem Vorzeichen von n: die der Schollen aus den Ableitungen am
                    // Schirm durch die der Welt-Lage (J⁻¹, det/max(det², ε²) statt eines Zweigs; die Raum-Probe trägt keine
                    // Neigung, λ 1,4 m ist glatt über ein Pixel-Quad), die der Risse aus ihrer Probe (`r.yz` je Zelle, mal f2)
                    const [px, py, sx, sy] = [_T.dFdx(xz), _T.dFdy(xz), _T.dFdx(s), _T.dFdy(s)];
                    const det = px.x.mul(py.y).sub(px.y.mul(py.x));
                    const j = det.div(det.mul(det).max(1e-24));
                    const grad = _T
                        .vec2(sx.mul(py.y).sub(sy.mul(px.y)), sy.mul(px.x).sub(sx.mul(py.x)))
                        .mul(j)
                        .add(r.yz.mul(k7(K.rissAnteil * f2)))
                        .mul(n.div(c.add(1e-4)));
                    // DER INFLATIONSRISS (C8, Hon et al. 1994, GSA Bull. 106:351: die gespeiste Decke hebt sich in steilen
                    // Monoklinen am Rand, die Kruste klafft dort): die Kluft liegt auf der Höhenlinie 0,9 der Decke, gezackt von den
                    // Schollen, ri.x · 2,55 m weit IN DER WELT (∇ durch J⁻¹); ihre Wand glüht mit ri.y (`_lavaFlaeche`), und die
                    // Decke steigt über ihrem inneren Rand um ri.z · 5,1 m — die Normale kippt gegen ∇h
                    const wg = (a) => {
                        const [ax, ay] = [_T.dFdx(a), _T.dFdy(a)];
                        return _T.vec2(ax.mul(py.y).sub(ay.mul(px.y)), ay.mul(px.x).sub(ax.mul(py.x))).mul(j);
                    };
                    const fi = L.sub(0.9).add(s.mul(0.04));
                    const fa = fi.abs();
                    const ki = _T.float(1).sub(_T.smoothstep(_T.float(0), ri.x.mul(1.275).mul(wg(fi).length()).add(_T.fwidth(fa)), fa)).mul(_T.step(_T.float(0.5 / 255), ri.x)); // prettier-ignore
                    const T = _T
                        .mix(_T.mix(_T.mix(wh, _T.max(wr, kz), riss), _T.max(wr, ko.sub(kz)), rS), ri.y, ki)
                        .sub(k7(G.GLUT_FLUES_STUFE))
                        .max(0)
                        .mul(k7((t0 - td) / (1 - G.GLUT_FLUES_STUFE)))
                        .add(td);
                    const kalt = _T.float(k7(1 / t0)).sub(_T.float(1).div(T));
                    const hub = wg(ri.z.mul(5.1).mul(_T.smoothstep(_T.float(0.1), _T.float(0.9), L)));
                    // die Scholle wölbt sich über der Fuge: h = smoothstep(0, 2·fuge, |n|) · relief, die Normale kippt gegen ∇h
                    // (sichtbar, solange der Pixel die Fuge trägt)
                    const t = c.div(2 * K.fuge).clamp(0.0, 1.0);
                    const steil = t
                        .mul(_T.float(1).sub(t))
                        .mul(k7((-6 * K.relief) / (2 * K.fuge)))
                        .mul(_T.float(1).sub(_T.smoothstep(_T.float(K.fuge), _T.float(4 * K.fuge), aa)));
                    return _T.vec4(ton, kalt, grad.mul(steil).sub(hub));
                })
                .setLayout({
                    name: "lavaKruste",
                    type: "vec4",
                    inputs: [
                        { name: "s", type: "float" },
                        { name: "r", type: "vec3" },
                        { name: "w", type: "float" },
                        { name: "L", type: "float" },
                        { name: "xz", type: "vec2" },
                        { name: "r3", type: "vec3" },
                        { name: "ri", type: "vec3" },
                    ],
                }));
        const q = fn(schollen, n2, w, decke, _T.positionWorld.xz, n3, riss);
        const b = AnazhRealm.BODEN_FARBE.kruste.map(k7);
        return {
            // die Stirn trägt das Mittel der Platte (Ton 1): das Netz der Platten liegt in xz, die 63°-Wand dehnt es zu Streifen
            farbe: _T.vec3(b[0], b[1], b[2]).mul(flach ? _T.mix(_T.float(1), q.x, flach) : q.x),
            kipp: _T.vec3(q.z, 0, q.w),
            // WIDERLEGT (w28-lava-zuendet): die Glut über die Umkehr des Nacht-Auges (`_nachtAuge(…, true)`) — die dunklen Schollen
            // stehen unter dem Stäbchen-Anteil, die Umkehr hob sie nachts zehnfach ins Rosa-Rot, die Risse blieben blass
            glut: this._lavaGlutNode(_T, q.y),
        };
    }

    // DAS KOPFSTEIN (porta STEIN_GESETZ.kopfstein, der Belag `pflaster` der Wege-Karte): Granit-Kleinpflaster im Segmentbogen als
    // Term des Boden-Stoffs, kein Befehl und keine Textur — ein LESER DES EINEN KAMMS (`_steinStoff`, w28-stein-kamm): er liefert nur
    // die LAGE aus der Welt. Je Bogen der Sehne hebt sich der Lauf der Reihen um den Stich (v, eine ganze Zahl ist die Lagerfuge),
    // die Steine einer Reihe im Läufer-Verband (u, jede zweite Reihe um einen halben Stein versetzt), die Spanne des Pixels je Achse
    // aus den Ableitungen der Welt-Lage, die Richtungen der Lage in der Ebene des Bodens (u längs x, v quer zum Lauf der Reihe).
    // Fuge, Bruchton, Kopf, Fase und die Fern-Regel rechnet der Kamm. Die Farbe ist der Stein des Farb-Gesetzes
    // (`STEIN_GESETZ.farbe`, linear: `_srgbHexLinear`). Leser: `_wegeBodenFarbe`. → vec3 (die Albedo); `aus.kipp` die Kante des
    // Steins als Kipp der Boden-Normale (Welt), `aus.korn` das Korn seiner Zeile.
    _kopfsteinFarbe(_T, xz, aus) {
        const K = AnazhRealm.Gesetz("porta:STEIN_GESETZ.kopfstein");
        if (!K || !(K.steinM > 0) || !(K.fuge > 0) || !(K.ton >= 0) || !(K.fugeTon > 0) || !(K.korn >= 0))
            throw new Error("Kopfstein: die Zeile porta:STEIN_GESETZ.kopfstein trägt Stein, Fuge, Ton oder Korn nicht");
        const c = AnazhRealm._srgbHexLinear(AnazhRealm.Gesetz("porta:STEIN_GESETZ.farbe")[K.stein]);
        const s = K.steinM;
        // der Bogen: t ∈ [−1, 1] über die Sehne, die Reihe hebt sich zur Mitte des Bogens um den Stich
        const t = _T.fract(xz.x.div(K.sehneM)).mul(2).sub(1);
        const v = xz.y.add(_T.float(1).sub(t.mul(t)).mul(K.stichM)).div(s);
        const u = xz.x.div(s).add(_T.fract(_T.floor(v).mul(0.5)));
        const S = this._steinStoff(_T, K, {
            u,
            v,
            mU: s,
            mV: s,
            sU: _T.fwidth(xz.x).div(s),
            sV: _T.fwidth(v),
            rU: _T.vec3(1, 0, 0),
            // ∇v: der Lauf der Reihe steigt mit −4 · t · Stich ÷ Sehne (die Zahl kurz: jedes Zeichen des Boden-Programms zählt)
            rV: _T.normalize(_T.vec3(t.mul(AnazhRealm._f32((-4 * K.stichM) / K.sehneM)), 0, 1)),
        });
        if (aus) [aus.kipp, aus.korn] = [S.kipp, K.korn];
        return _T.vec3(c[0], c[1], c[2]).mul(S.farbe);
    }

    // DAS EINE PFAD-FELD der Wiese: der getrampelte Ufer-Pfad (Drainage, im Boden gebacken) ODER der Siedlungs-Weg
    // (die Wege-Karte) — wo einer liegt, wächst kein Halm.
    _pfadFeldAt(x, z, surfY) {
        const a = this._pathFieldAt(x, z, surfY);
        const b = this._wegeFeldAt(x, z);
        return a > b ? a : b;
    }

    // DER TRAMPELPFAD (stoffe.K4) — ein Schreib-Akt des Felds: wo Leiber gehen (der Spieler, sein Mitspieler, die Bewohner,
    // die Tiere — jeder Leib, der im Sim-Schritt geht), zählt die Zelle (`TRITT.zelleM`) jeden Tritt, mit dem ein Leib sie
    // betritt (ein Versatz über `sprungM` ist kein Schritt; `steht` sagt der Schritt des Leibs selbst — wer springt oder
    // schwimmt, tritt nichts —, nie ein Leser des gezeichneten Bodens: jeder Peer zählt dieselben Tritte). Die Zahl erholt sich in der
    // Spielzeit (n · e^(−Δt/erholTage) — eine Funktion der Uhr, kein Takt), ihre Stufe (1 − e^(−n/tritte), gerastert auf
    // `stufen`, sichtbar erst als Pfad: `TRITT.pfadGras`, `_trittStufe`) ist getretene Erde in der EINEN Wege-Karte (Kanal Erde):
    // der Boden zeigt den Pfad, Wiese und Nah-Streu lesen ihn
    // über `_pfadFeldAt` — Kosten nur am Schritt in eine neue Zelle und am Sprung einer Stufe. Die Zellen leben im worldMeta
    // (`tritt`: "i,j" → [n, t]) und reisen gepackt (`_trittPacken`): der Reload und der Mitspieler (sein Geist geht durch denselben
    // Schritt) sehen denselben Pfad. Die Zahl liegt auf dem Raster des Stands (`TRITT.standN` je Tritt, `TRITT.standT` je Tag) —
    // was der Stand trägt, IST der Zustand, der Reload kehrt Bit für Bit wieder.
    // DER GANG DER LEIBER im Sim-Schritt: jedes Tier und der Spieler zu Fuß (dieselben Leiber wie im Leib-Löser
    // `_leibKontakte`, an ihrer Lage vor ihm) treten den Pfad; der Spieler tritt, wo er steht, ein Tier geht am Boden. Bis zum
    // Merge von main f69a7305 lag dieser Schreib-Akt im Leib-Löser (stamm/kreatur-verhalten.js riss die Decke von 4 000 Zeilen).
    // EIN Tier tritt nur in der Reichweite des Gedächtnisses (`_trittReichweite`, w28-halter-register): jenseits fiele seine Zelle
    // am nächsten Gang des Registers (Radeon 18.11., Runde reise: Tiere 2,6–6,5 km fern hielten 70 von 789 Einträgen außerhalb).
    _trittDerLeiber() {
        const st = this.state;
        const pm = st.playerMesh;
        const p = pm && pm.position;
        const rw = p ? AnazhRealm._trittReichweite(this) : Infinity;
        for (const c of st.creatures || AnazhRealm.STAND_LEER)
            if (
                c &&
                c.position &&
                c.userData &&
                !(p && Math.max(Math.abs(c.position.x - p.x), Math.abs(c.position.z - p.z)) > rw)
            )
                this._tritt(c, c.position.x, c.position.z, true, false);
        if (!pm || !pm.position || (st.player && st.player.mountedArch != null)) return;
        const K = this._spielerKapsel(this._trittKapsel || (this._trittKapsel = {}));
        this._tritt(pm, K.x, K.z, st.isInAir !== true && st.playerUnderwater !== true, true);
    }
    // `last` (fahrzeug-medium-2): wie viele Tritte des Fußes der Schritt in die Zelle trägt — der Fuß 1, das Rad `TRITT.rad`.
    _tritt(leib, x, z, steht, spieler, last = 1) {
        const T = AnazhRealm.TRITT;
        const i = Math.floor(x / T.zelleM);
        const j = Math.floor(z / T.zelleM);
        const M = this._trittMemo || (this._trittMemo = new WeakMap());
        const m = M.get(leib);
        if (!m) return void M.set(leib, { i, j, x, z });
        if (m.i === i && m.j === j) return;
        const sprung = Math.hypot(x - m.x, z - m.z) > T.sprungM;
        [m.i, m.j, m.x, m.z] = [i, j, x, z];
        if (sprung || !steht) return;
        const wm = this.state.worldMeta;
        if (!wm) return;
        // DER STAND TRÄGT NUR DEN PFAD (gate:persistence D, speicher.K3: „die Datei wächst mit den Änderungen, nie mit dem Weg"):
        // eine Zelle reist erst mit ihrer ersten Stufe, dem Pfad (`_trittStufe`); was darunter getreten ist (sichtbar nichts),
        // zählt das flüchtige Gedächtnis `_trittSchwach`
        const F = wm.tritt || (wm.tritt = {});
        const schwach = this._trittSchwach || (this._trittSchwach = new Map());
        const key = i + "," + j;
        const jetzt = this._trittJetzt();
        const n = Math.round((this._trittZahl(x, z) + last) * T.standN) / T.standN;
        const zeile = [n, Math.floor(jetzt * T.standT) / T.standT];
        const stufe = AnazhRealm._trittStufe(n);
        if (stufe > 0) {
            F[key] = zeile;
            this._trittSchrieb = (this._trittSchrieb || 0) + 1;
            schwach.delete(key);
        } else schwach.set(key, zeile);
        if (!(stufe > 0)) return;
        // DER ERSTE PFAD ZENTRIERT DIE KARTE SOFORT (wie die erste Krone und die erste Siedlung): der Umzug malt jede Zelle des
        // Stands (`_wegeStufeMalen` samt den Tritten, `trittGemalt`), diese eingeschlossen. Bis hier fiel der Tritt vor dem ersten
        // Takt der Karte still: der Stand trug den Pfad, die Wege-Karte nicht, und Wiese, Boden-Stoff (`_kontaktStoffAt`) und
        // Shader lasen bis zum nächsten Pfad-Sprung der Zelle keine Erde (gate:vehicle-drive B-k an der Radeon: 90 Tritte je
        // Zelle, gemalt 0 von 24, Erde 0 von 24 — der gestellte GT fuhr vor dem ersten Takt der Karte)
        const wk = this._wegeKarteEnsure();
        const pm = this.state.playerMesh;
        if (wk && pm && wk.stufen.some((s) => !s.zentriert)) this._tickWegeKarte(pm.position);
        const nah = wk && wk.stufen[0];
        if (!nah || !nah.zentriert || !(stufe > (wk.trittGemalt.get(key) || 0))) return;
        this._wegeKarteMale(nah, this._trittForm(i, j, stufe));
        wk.trittGemalt.set(key, stufe);
        if (nah.gang) nah.gang.tritte.set(key, stufe); // der Gang trägt ihn in sein Fenster nach (`_wegeGangFertig`)
        nah.trittHoch = true; // der Upload bündelt sich im Takt (`_tickWegeKarte`); der CPU-Leser liest die Bytes sofort
        // die Wiese über der Zelle wächst neu: unter dem Schritt eines Spielers sofort (seine Eingabe weckt die Welt), unter dem Gang
        // der Welt (Bewohner, Tiere) am nächsten Tag (`_trittErholen`) — im Stand kostet die Welt nichts
        if (spieler) this._trittWiese(key);
        else wk.trittOffen.add(key);
    }
    // DIE ZAHL DER TRITTE an (x, z) (fahrzeug-medium): wie oft die Zelle schon getreten ist — Fuß, Huf und Rad —, erholt auf die Uhr
    // von heute (n · e^(−Δt/erholTage): der Stand, darunter das flüchtige Gedächtnis); was unter `vergessen` erholt ist, ist
    // vergessen — dieselbe Schwelle wie der Kehraus des Tags (`_trittErholen`), so ist die Zahl eine Funktion der Uhr, nie des
    // Tags, an dem der Kehraus zuletzt lief. Bis hier las sie die Zeile roh: der Sprung der Uhr kehrte im Zwilling der Stunde
    // die Reste vor dem Sprung aus, der Lauf danach am selben Tag las sie noch (gate:fahr-leben VK-V Bild 0: unter den
    // Vorderrädern von Wagen 0 je 6,1e-6 Tritte gegen 0, der Wagen 1 mm daneben). Leser: der Tritt selbst (`_tritt`, n + 1) und das Rad im Boden (`_fahrRad`: die Rinne der
    // Durchfahrten vor ihm). Kosten: ein Schlüssel, wenn ein Fuß oder ein Rad eine neue Zelle betritt.
    _trittZahl(x, z) {
        const T = AnazhRealm.TRITT;
        const key = Math.floor(x / T.zelleM) + "," + Math.floor(z / T.zelleM);
        const wm = this.state.worldMeta;
        const alt = (wm && wm.tritt && wm.tritt[key]) || (this._trittSchwach && this._trittSchwach.get(key));
        const n = alt ? AnazhRealm._trittErholt(alt[0], alt[1], this._trittJetzt()) : 0;
        return n >= T.vergessen ? n : 0;
    }
    // DIE ERHOLUNG EINER ZELLE (rein): n Tritte zur Zeit t, gelesen zur Uhr `jetzt` — n · e^(−Δt/erholTage) mit Δt ≥ 0. Ein Tritt
    // aus der Zukunft der Uhr (die Uhr fuhr zurück, `fahrt zeit`) zählt voll, nie mehr: bis hier wuchs er um e^(−Δt/20) je Tritt
    // (eine Zelle bei t = 775 Tagen, gelesen am Tag 9: × e^38), der Stand trug 36 von 36 Zellen bei 1,5e16 … 3,8e16 Tritten, und
    // `_trittPacken` warf „kein Varint“ — jede Reise brach (`_ortTausch` packt den Stand). Leser: `_trittZahl`, `_trittWegeMalen`, `_trittErholen`.
    static _trittErholt(n, t, jetzt) {
        return n * Math.exp(-Math.max(0, jetzt - t) / AnazhRealm.TRITT.erholTage);
    }
    // DIE DURCHFAHRTEN an (x, z) (fahrzeug-medium-2): das Feld zählt in Tritten des Fußes, das Rad trägt `TRITT.rad` je Durchfahrt
    // (`_fahrRad`) — die Rinne liest die Zahl der Räder, die vor ihm gruben, ein Fuß zählt ein `TRITT.rad`-tel. Leser: `_fahrRad`
    // und die Station mensch.fahrzeug.medium S2 (vehicle-core `radImBoden`, k).
    _trittDurchfahrten(x, z) {
        return this._trittZahl(x, z) / AnazhRealm.TRITT.rad;
    }
    // Die Kacheln der Wiese und der Nah-Streu über der Zelle `key` fallen (sie wachsen auf dem Pfad neu)
    _trittWiese(key) {
        const T = AnazhRealm.TRITT;
        const [i, j] = key.split(",").map(Number);
        const [cx, cz, r] = [(i + 0.5) * T.zelleM, (j + 0.5) * T.zelleM, T.halbM + T.randM];
        this._nahWieseNeuIn(cx - r, cz - r, cx + r, cz + r, true);
    }
    // Die Uhr des Pfads: der Tag der Prozesse (`_weltTag`, die Welt-Uhr im Tag des Gesetzes)
    _trittJetzt() {
        return this._weltTag();
    }
    // Die Stufe einer Zelle mit n Tritten (rein): der getretene Anteil, gerastert — sichtbar erst als PFAD (`TRITT.pfadGras`, das
    // Gesetz von stoffe.K4): die erste Stufe, auf der die Wiese (Dichte × (1 − Stufe · `NAH_WIESE.pfadDuennt`)) höchstens
    // `pfadGras` ihrer Halme trägt. Darunter ist die Zelle 0 — kein Boden, kein Stand: ein Weg entsteht erst durch Wiederholung, ein
    // einmaliger Gang und ein Tier, das an seinem Ort kreist, ändern nichts, was man sieht (bis w12-tritt die erste Achtel-Stufe
    // ab 2,7 Tritten: 5,1 km in 30 min trugen 7,4 kB Trampelpfad im Stand, jede Zelle von Tieren am Weg).
    static _trittStufe(n) {
        const T = AnazhRealm.TRITT;
        const stufe = Math.floor((1 - Math.exp(-n / T.tritte)) * T.stufen + 1e-9) / T.stufen;
        const pfad = Math.ceil(((1 - T.pfadGras) / AnazhRealm.NAH_WIESE.pfadDuennt) * T.stufen - 1e-9) / T.stufen;
        return stufe >= pfad ? stufe : 0;
    }
    // Die Form einer getretenen Zelle in der Wege-Karte: eine Scheibe von Leibes-Breite um ihre Mitte, Erde in ihrer Stufe
    _trittForm(i, j, stufe) {
        const T = AnazhRealm.TRITT;
        const [x, z] = [(i + 0.5) * T.zelleM, (j + 0.5) * T.zelleM];
        return { typ: "segment", kanal: 0, ax: x, az: z, bx: x, bz: z, halb: T.halbM, rand: T.randM, wert: stufe };
    }
    // Der Maler der Nah-Stufe (`_wegeStufeMalen`): jede Zelle im Fenster in ihrer Stufe von heute. Im Umzug (`streifen`, die alte
    // Mitte `war`) nur die Streifen — eine Zelle, deren Mitte erst jetzt ins Fenster kam, ganz (ihr Rand reicht ins geschobene Bild).
    _trittMalen(stufe, streifen, war) {
        const wm = this.state.worldMeta;
        const wk = this.state.wegeKarte;
        if (!streifen) wk.trittGemalt.clear();
        if (!wm || !wm.tritt) return;
        const T = AnazhRealm.TRITT;
        const jetzt = this._trittJetzt();
        const h = stufe.S.fensterM / 2;
        const drin = (x, z, mx, mz) => Math.abs(x - mx) <= h && Math.abs(z - mz) <= h;
        for (const key in wm.tritt) {
            const [n, t] = wm.tritt[key];
            const st = AnazhRealm._trittStufe(AnazhRealm._trittErholt(n, t, jetzt));
            if (!(st > 0)) continue;
            const [i, j] = key.split(",").map(Number);
            const [x, z] = [(i + 0.5) * T.zelleM, (j + 0.5) * T.zelleM];
            if (!drin(x, z, stufe.mitteX, stufe.mitteZ)) continue;
            const form = this._trittForm(i, j, st);
            if (!streifen || !drin(x, z, war[0], war[1])) {
                this._wegeKarteMale(stufe, form);
                wk.trittGemalt.set(key, st);
            } else {
                for (const c of streifen) this._wegeKarteMale(stufe, form, c);
                wk.trittGemalt.set(key, Math.max(st, wk.trittGemalt.get(key) || 0));
            }
        }
    }
    // DIE ERHOLUNG (je Welt-Tag, `_tickWegeKarte`): eine Zelle, deren Stufe fiel, wächst zu — die Nah-Stufe malt neu, Wiese und
    // Nah-Streu wachsen über ihr nach; eine Zelle unter dem Pfad fällt aus dem Stand in das flüchtige Gedächtnis (ihre Zahl ist eine
    // Funktion der Uhr, ein neuer Tritt zählt weiter); was der Gang der Welt seit gestern trat, wächst neu
    _trittErholen() {
        const wm = this.state.worldMeta;
        const wk = this.state.wegeKarte;
        if (!wm || !wm.tritt || !wk) return;
        const T = AnazhRealm.TRITT;
        const jetzt = this._trittJetzt();
        let neu = false;
        for (const key of Object.keys(wm.tritt)) {
            const [n, t] = wm.tritt[key];
            const st = AnazhRealm._trittStufe(AnazhRealm._trittErholt(n, t, jetzt));
            if (!(st > 0)) {
                (this._trittSchwach || (this._trittSchwach = new Map())).set(key, wm.tritt[key]);
                delete wm.tritt[key];
                this._trittSchrieb = (this._trittSchrieb || 0) + 1;
            }
            if (st >= (wk.trittGemalt.get(key) || 0)) continue;
            neu = true;
            wk.trittOffen.add(key);
        }
        // das flüchtige Gedächtnis vergisst, was unter einem halben Tritt erholt ist
        if (this._trittSchwach)
            for (const [key, [n, t]] of this._trittSchwach)
                if (AnazhRealm._trittErholt(n, t, jetzt) < T.vergessen) this._trittSchwach.delete(key);
        for (const key of wk.trittOffen) this._trittWiese(key);
        wk.trittOffen.clear();
        if (neu) wk.stufen[0].grundNeu = true;
    }

    // DER PFAD IM STAND (gate:persistence D, Gebot 7: die Kosten an der Änderung): die Zellen reisen als [tMax, base64] — je Zelle,
    // geordnet nach (j, i), vier Varints: der Zeilen-Sprung dj und der Spalten-Sprung (in derselben Zeile hinter der vorigen Zelle,
    // sonst gegen ihre Spalte; beide im Zickzack), die Zahl n · standN und das Alter tMax − t · standT (die jüngste Zelle 0).
    // Ein Pfad liegt dicht: eine Zelle kostet ~4 Bytes statt ~24 im JSON-Paar "i,j":[n,t]. Gemerkt am Feld und seinem Schreib-Zähler
    // (`_trittSchrieb`: `_tritt` und `_trittErholen`) — der Stand ohne neuen Tritt packt nichts. Leser: die Stand-Zeile worldMeta.
    _trittStand(F) {
        const m = this._trittStandMemo;
        if (m && m.feld === F && m.schrieb === this._trittSchrieb) return m.stand;
        const stand = AnazhRealm._trittPacken(F);
        this._trittStandMemo = { feld: F, schrieb: this._trittSchrieb, stand };
        return stand;
    }
    static _trittPacken(F) {
        const T = AnazhRealm.TRITT;
        const zellen = Object.entries(F).map(([key, [n, t]]) => {
            const [i, j] = key.split(",").map(Number);
            return [j, i, Math.round(n * T.standN), Math.round(t * T.standT)];
        });
        zellen.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        let tMax = -Infinity;
        for (const z of zellen) if (z[3] > tMax) tMax = z[3];
        const b = [];
        const vari = (v) => {
            if (!(Number.isSafeInteger(v) && v >= 0)) throw new Error(`Trampelpfad: ${v} ist kein Varint`);
            for (; v >= 0x80; v = Math.floor(v / 0x80)) b.push((v % 0x80) | 0x80);
            b.push(v);
        };
        const zz = (v) => (v < 0 ? -2 * v - 1 : 2 * v);
        let [pj, pi] = [0, 0];
        for (const [j, i, n, t] of zellen) {
            vari(zz(j - pj));
            vari(zz(j === pj ? i - pi - 1 : i - pi));
            vari(n);
            vari(tMax - t);
            [pj, pi] = [j, i];
        }
        let bin = "";
        for (let k = 0; k < b.length; k += 0x2000) bin += String.fromCharCode.apply(null, b.slice(k, k + 0x2000));
        return [zellen.length ? tMax : 0, btoa(bin)];
    }
    // Die Umkehr (das Heil jeder geladenen Welt, `_weltMetaHeil`): [tMax, base64] → "i,j" → [n, t]
    static _trittAuspacken([tMax, b64]) {
        const T = AnazhRealm.TRITT;
        const bin = atob(b64);
        let k = 0;
        const vari = () => {
            let [v, f] = [0, 1];
            for (;;) {
                if (k >= bin.length) throw new Error("Trampelpfad: der Stand bricht mitten in einer Zelle ab");
                const c = bin.charCodeAt(k++);
                v += (c & 0x7f) * f;
                if (c < 0x80) return v;
                f *= 0x80;
            }
        };
        const unzz = (v) => (v % 2 ? -(v + 1) / 2 : v / 2);
        const F = {};
        let [pj, pi] = [0, 0];
        while (k < bin.length) {
            const dj = unzz(vari());
            const di = unzz(vari());
            const j = pj + dj;
            const i = dj === 0 ? pi + di + 1 : pi + di;
            const n = vari() / T.standN;
            F[i + "," + j] = [n, (tMax - vari()) / T.standT];
            [pj, pi] = [j, i];
        }
        return F;
    }

    // DIE TRITTFLÄCHE (Architektur-Welle 05.10.): um eine Feuerstelle, einen Brunnen, einen Marktstand ist der Boden
    // getreten. Befund (Werkbank, echte GPU, Armlänge): Halme der Nah-Wiese stachen durch Glutbett und Brunnenkranz.
    // Das Gesetzbuch nennt die Fläche (`fx.tritt` des Rezepts: Kreis r oder Kasten ex/ez im Asset-Raum), der Wirt malt
    // sie als Form in die EINE Wege-Karte (Kanal Erde) — der Boden-Shader zeigt getretene Erde, Wiese und Nah-Streu
    // wachsen dort nicht (`_pfadFeldAt`). Einmal je Eintrag, beim ersten Studio-Platz (das Buch ist warm); sie bleibt,
    // solange der Eintrag lebt — der Boden vergisst die Feuerstelle nicht, wenn ihr Mesh die Mesh-Zone verlässt.
    // Die Frage stellt jeder Eintrag EINMAL (Lehre 25): `_trittBox` ist undefined (nie gefragt), false (keine Fläche)
    // oder die Form — jeder weitere Primär-Add (Stufen-Wechsel eines Baums, Hauses, Tors, der Karten-Platzierungen)
    // kostet einen Feld-Vergleich, nie die Preset-Auflösung.
    _trittFlaecheSetzen(entry) {
        if (!entry || entry._trittBox !== undefined || !entry.position) return;
        const preset = this._foundryPresetForEntry(entry);
        const f = this._foundry;
        const rec = preset && f && f.recipes ? f.recipes[preset] : null;
        const t = rec && rec.fx ? rec.fx.tritt : null;
        entry._trittBox = false; // transient (kein Snapshot)
        if (!t || typeof t !== "object") return;
        const s = Number.isFinite(entry.scale) && entry.scale > 0 ? entry.scale : 1;
        const x = entry.position.x;
        const z = entry.position.z;
        const form =
            t.typ === "kasten" && Number.isFinite(t.ex) && Number.isFinite(t.ez)
                ? {
                      typ: "kasten",
                      kanal: 0,
                      ax: x,
                      az: z,
                      bx: x,
                      bz: z,
                      ex: t.ex * s,
                      ez: t.ez * s,
                      phi: Number.isFinite(entry.rotationY) ? entry.rotationY : 0,
                      halb: 0,
                  }
                : Number.isFinite(t.r)
                  ? { typ: "segment", kanal: 0, ax: x, az: z, bx: x, bz: z, halb: t.r * s }
                  : null;
        if (!form) return;
        const wk = this._wegeKarteEnsure();
        if (!wk) return;
        const r = AnazhRealm._wegeFormRadius(form);
        const box = { x0: x - r, z0: z - r, x1: x + r, z1: z + r, formen: [form], ort: this._reiseOrtSchluessel() };
        wk.siedlungen.push(box);
        wk.raeumen.push(box); // was schon um die Ausstattung wuchs, räumt der Takt (`_wegeRaeumen`)
        this._grundrissFaellt(box.x0, box.z0, box.x1, box.z1); // die Natur-Wand kennt die neue Fläche (`_aufWeg`)
        entry._trittBox = box; // transient (kein Snapshot): der Restore setzt sie beim ersten Platz neu
        for (const stufe of wk.stufen)
            if (stufe.zentriert) {
                this._wegeKarteMale(stufe, form);
                this._wegeSchichtHoch(stufe.tex, stufe.schicht);
            }
        this._wegeGangRegt("wege", box.x0, box.z0, box.x1, box.z1);
        const pm = this.state.playerMesh;
        if (pm && wk.stufen.some((st) => !st.zentriert)) this._tickWegeKarte(pm.position);
        this._nahWieseNeuIn(box.x0, box.z0, box.x1, box.z1);
    }
    // Der Abbau nimmt die Trittfläche mit: die Form fällt aus der Karte, jede zentrierte Stufe malt JETZT neu (der
    // EINE Neu-Maler — bis 06.10. wartete der Abbau auf den Takt, der ohne Weg und Krone früh zurückkehrte: die
    // GPU-Karte zeigte weiter Erde, der CPU-Leser 0), Wiese und Nah-Streu wachsen über der Fläche zurück.
    _trittFlaecheLoesen(entry) {
        const box = entry ? entry._trittBox : null;
        if (!box || !this.state.wegeKarte) return;
        entry._trittBox = undefined;
        this._wegeKastenFaellt(box);
    }
    // EIN KASTEN FÄLLT AUS DER WEGE-KARTE (die Trittfläche, der Feldweg zwischen den Orten, der neu gelegt wird — `_wegenetzFaellt`):
    // aus dem Register und der Räumung, aus der Natur-Wand, jede zentrierte Stufe malt nur seinen Kasten neu, die Wiese wächst zurück
    _wegeKastenFaellt(box) {
        const wk = this.state.wegeKarte;
        if (!box || !wk) return;
        const i = wk.siedlungen.indexOf(box);
        if (i >= 0) wk.siedlungen.splice(i, 1);
        if (wk.raeumen.includes(box)) wk.raeumen.splice(wk.raeumen.indexOf(box), 1);
        this._grundrissFaellt(box.x0, box.z0, box.x1, box.z1); // die Fläche fällt aus der Natur-Wand (`_aufWeg`)
        for (const stufe of wk.stufen) if (stufe.zentriert) this._wegeStufeMalen(stufe, null, null, box); // nur ihr Kasten malt neu
        this._nahWieseNeuIn(box.x0, box.z0, box.x1, box.z1);
    }

    // Die Nah-Wiese UND die Nah-Streu über einer neuen Weg-/Tritt-Fläche neu wachsen lassen: jede Kachel im Rechteck
    // fällt, der nächste Takt baut sie auf dem Pfad-Feld neu (beide lesen `_pfadFeldAt` — bis 05.10. fiel nur die Wiese,
    // die Blume des Waldbodens blieb auf dem neuen Weg stehen).
    // `karte`: nur die Boden-Karte regte sich (der Trampelpfad, `_tritt`) — die Wache weckt nur ihre Leser (Wiese, Nah-Streu).
    // Es fallen nur die Kacheln im Rechteck (auch wenn nur das Licht der Kronen sich änderte, `_kronenStreuWiese`: ihr Wurf und
    // ihr Tint lesen es). Bis w28-wiese-schale fiel ohne dieses Wissen der Rand von 3 × 3 Kacheln der Ferne samt Gittern (am
    // Messort, Null-Renderer, 750 Takte, 1 915 Kacheln in 1 951 ms gegen 915 ms); die Ferne liest seither kein Gitter.
    // DER SETZER RECHNET AB (Kopf Setzer, Nami 5.12.: die Welt ist eine Funktion — gleiche Eingabe, kein Wurf): ein Maler der
    // Wege-Karte, der einen Kasten setzt oder nimmt (`_stlWegeRaten`, `_stadtFerneStrassen`, `_ferneWegeFallen`), wirft nicht
    // mehr jede Kachel darin, sondern bucht seine Formen (+1 gesetzt, −1 genommen); der Wurf (`_setzerWirft`, am Beginn von
    // `_tickNahWiese` und vor jedem anderen Wurf) trifft nur das Rechteck jeder Form, deren Bilanz nicht 0 ist. Ein Ort, der
    // fällt und mit demselben Plan neu malt (ein neuer Plan nach einem Tausch, der ferne Anstrich, der dem eigenen weicht), wirft
    // so nichts; ein neuer Weg wirft sein Rechteck. Bis hier warf jeder Bau alle Kacheln seines Kastens (Nami 35 Kacheln der
    // Ferne alt, an der Radeon 733 nach einem fremden Tausch).
    static _setzerSchluessel(f) {
        try {
            return Object.keys(f)
                .filter((k) => k[0] !== "_")
                .sort()
                .map((k) => k + ":" + (f[k] !== null && typeof f[k] === "object" ? JSON.stringify(f[k]) : String(f[k])))
                .join("|");
        } catch {
            return f; // eine Form, die sich nicht schreiben lässt, ist nur sich selbst gleich
        }
    }
    _setzerBucht(box, vz) {
        const P = this._setzerOffen || (this._setzerOffen = new Map());
        for (const f of box.formen) {
            const k = AnazhRealm._setzerSchluessel(f);
            const e = P.get(k);
            if (!e) P.set(k, { n: vz, f });
            else if ((e.n += vz) === 0) P.delete(k);
        }
    }
    _setzerWirft() {
        const P = this._setzerOffen;
        if (!P || !P.size) return 0;
        this._setzerOffen = null;
        const R = [];
        for (const { f } of P.values()) {
            const r = AnazhRealm._wegeFormRadius(f);
            R.push([
                Math.min(f.ax, f.bx) - r,
                Math.min(f.az, f.bz) - r,
                Math.max(f.ax, f.bx) + r,
                Math.max(f.az, f.bz) + r,
            ]);
        }
        return this._nahWieseNeuInListe(R);
    }
    _nahWieseNeuIn(x0, z0, x1, z1, karte = false) {
        this._setzerWirft(); // was die Maler bis hier buchten, fällt vor diesem Wurf
        return this._nahWieseNeuInListe([[x0, z0, x1, z1]], karte);
    }
    // derselbe Wurf über eine Liste von Rechtecken [x0, z0, x1, z1] (die Kachel fällt, wenn eines sie trifft) — EIN Weckruf
    _nahWieseNeuInListe(R, karte = false) {
        this._weltRegt(karte, karte); // die Kacheln fallen: die Stand-Wache weckt Wiese und Streu
        let n = 0;
        const imRechteck = (key, K, rand = 0) => {
            const [tx, tz] = key.split(",").map(Number);
            for (const [x0, z0, x1, z1] of R)
                if (!((tx + 1) * K + rand < x0 || tx * K - rand > x1 || (tz + 1) * K + rand < z0 || tz * K - rand > z1))
                    return true;
            return false;
        };
        // DIE KACHEL FÄLLT ERST MIT IHREM NACHFOLGER (`_nahWieseKachelFaellt`, `_nahStreuKachelFaellt`): ihr Satz gilt HIER als alt,
        // unter dem Weckruf oben (kein Rückruf: die Schreiber-Wand deckt nur den eigenen Pfad) — sie steht, bis ihr Takt den
        // Neubau an ihre Stelle setzt (der Block der Wiese stirbt und wird im selben Gang neu geboren, die Streu tauscht ihre
        // Blöcke in EINEM Bau). Bis w28-pop-treue fiel sie hier sofort: jeder Tritt, der den Pfad eine Stufe hob, jeder Weg und
        // jede Krone riss ein Loch in die Wiese, bis der Takt nachbaute (die Nähe eine Kachel je Takt).
        const nw = this.state.nahWiese;
        if (nw)
            for (const key of nw.kacheln.keys())
                if (imRechteck(key, AnazhRealm.NAH_WIESE.kachel) && this._nahWieseKachelFaellt(key)) n++;
        // die Kacheln der Ferne lesen dieselben Felder wie die Nähe (`_nahWieseFernKachel`, ihre Büschel samt Jitter 0,34 m): eine
        // Kachel, die die Fläche trifft, baut neu (bis w28-wiese-schale las sie über ein Gitter auch die acht Nachbarn)
        const KF = AnazhRealm.NAH_WIESE.fern.kachel;
        for (const [key, k] of nw && nw.fern ? nw.fern.kacheln : [])
            if (!k.satzAlt && imRechteck(key, KF, 0.34)) ((k.satzAlt = true), n++);
        this._nahWieseLaufFaellt(imRechteck); // die Läufe im Bau, die die Fläche lasen, beginnen neu
        const ns = this.state.nahStreu;
        if (ns)
            for (const [key, k] of ns.kacheln) {
                if (!imRechteck(key, AnazhRealm.NAH_STREU.kachel)) continue;
                this._nahStreuKachelFaellt(k);
                n++;
            }
        return n;
    }

    // DIE KENNUNG EINES BAU-POOLS (gate:asset-inventory): Name UND Inventar-Stempel eines Instanz-Pools der Bau-Substanz
    // (die Kisten-Pools: Acker, Vogel, die Ferne der Stadt), bei jeder Erzeugung — auch beim Verdoppeln. Die Inventur liest den
    // Stempel (`userData.inventar`), nie den Namen: bis 08.10. trugen die Pools nur ihren Namen, und kam das Auto-Dorf
    // während der Inventur, stand der Zaun als „UNBEKANNTER Emitter“ rot (CI 37709343976; der Zaun-Pool fiel mit mauer-im-stoff).
    static _poolKennung(mesh, name) {
        mesh.name = name;
        mesh.userData.inventar = name;
        return mesh;
    }

    // ═══ DIE EINFRIEDUNG IM STOFF DER WELT (mauer-im-stoff) ═══
    // Stadtmauer und Zaun der Siedlungen zeichnen im EINEN Bau-Stoff der Welt (`_foundryTreeMaterial`, der matte Satz-Stoff der
    // Häuser: Verband, Fuge und Gefüge webt er aus Welt-Lage und Nummer der Ecke, `_verbandStoff`) als EIN Satz — ein Draw im
    // Hauptbild, einer je Kaskade. Die Gestalt liefert das Gesetzbuch als Netz (fachwerk `mauerNetz` · `zaunNetz`: Zinne,
    // Brustwehr, Zeltdach, Pfahl, Pfosten und Riegel; das Labor zeichnet dasselbe Netz). Bis hier standen beide als Kiste mit
    // Instanz-Farbe in zwei Pools (`_kistenPool`: weißer Stoff ohne Verband): je Segment EIN Quader von 37 m in einem Ton — am
    // Messort stadt-voll las die Mauer als glatte Platte, im Schatten als schwarze (Schöpfer 24.11.: „die grauen blöcke“).
    // Kein Snapshot-Feld: die Stücke entstehen je Sitzung aus dem Export der Siedlung (`_stlWegeRaten`, `_stlMauerBuild`).
    _einfriedungArt() {
        const st = this.state;
        const art = "siedlung-einfriedung";
        if (!st.satzStoffe) st.satzStoffe = new Map();
        if (!st.satzStoffe.has(art))
            st.satzStoffe.set(art, {
                name: art,
                // derselbe Stoff, dasselbe Programm wie der matte Bau-Satz der Häuser (`_satzStoff`: Regler und Verband je Ecke)
                mat: this._foundryTreeMaterial("unknown", { seh: "stoff", side: 2, satzRegler: true }, false, null),
                wurf: true,
                userData: { einfriedung: true, inventar: art },
                kapazitaet: "bau",
            });
        return art;
    }
    // EIN STÜCK (Wand, Turm, Zaun) IN DEN SATZ: `netze` = die Netze des Gesetzbuchs je Stoff im Rahmen des Stücks, die Pose ist
    // seine Mitte am Boden und die Gier (`yaw`: z längs). Je Stoff EIN Bereich (die Rauheit der Rolle gilt je Bereich,
    // `_satzBlock`); ein Stück desselben Schlüssels fällt vorher. Der Eintrag merkt je TEIL die Matrix Einheits-Form → Welt
    // (Pose × `m` des Gesetzbuchs — dieselben Zahlen, aus denen die Ecken im Puffer stehen): `_mauerGebaut` liest ihn.
    _einfriedungLege(key, plan, netze, x, y, z, yaw) {
        const st = this.state;
        const satz = this._einfriedungArt();
        const E = st.einfriedung || (st.einfriedung = new Map());
        this._einfriedungFaellt(key);
        const pose = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
        const im = pose.elements;
        const e = { plan, schluessel: [], teile: [], ort: this._reiseOrtSchluessel() }; // die Adresse des Stücks (A167, `_ortFremdeFallen`)
        for (const N of netze) {
            const n = N.pos.length / 3;
            const je = (array, itemSize) => ({ array, itemSize, count: n });
            const eins = new Float32Array(n).fill(1);
            const geo = {
                attributes: {
                    position: je(N.pos, 3),
                    normal: je(N.nrm, 3),
                    color: je(N.farbe, 3),
                    // die Stempel der Blende: ungemaskt (Stufe 0, beide Höhen 1 — wie ein Haus auf dem Null-Stempel)
                    aLodLevel: je(new Float32Array(n), 1),
                    aH0: je(eins, 1),
                    aH0L: je(eins, 1),
                    aVerband: je(N.nr, 1),
                    aLage: je(N.lage, 2),
                },
                index: { array: N.idx },
            };
            const k = key + "|" + N.stoff;
            const regler = { regler: [N.rau, 0, 1], glut: [0, 0, 0], verband: 0 };
            const block = this._satzBlock(geo, im, null, 1, AnazhRealm.BAU_SATZ_ATTR, k, regler);
            this._chunkSatzEin(satz, k, block, this._bauSatzChunk(im));
            e.schluessel.push(k);
            for (const t of N.teile)
                e.teile.push({
                    art: t.art,
                    form: t.form,
                    arg: t.arg,
                    stoff: t.stoff,
                    m: new THREE.Matrix4().fromArray(t.m).premultiply(pose).elements.slice(),
                    bereich: k,
                    v0: t.v0,
                    n: t.n,
                    ton: t.ton,
                });
        }
        E.set(key, e);
        return e;
    }
    // ein Stück verlässt den Satz (die Mauer wächst mit dem Ort, die Welt wechselt)
    _einfriedungFaellt(key) {
        const st = this.state;
        const e = st.einfriedung ? st.einfriedung.get(key) : null;
        if (!e) return false;
        for (const k of e.schluessel) this._chunkSatzAus("siedlung-einfriedung", k);
        st.einfriedung.delete(key);
        return true;
    }
    // DER LESER DES GEBAUTEN (die Station mensch.macht.wehrbau, gate:settlement): je Teil der Mauer des Plans `plan` (ohne Plan:
    // jeder Mauer) { art: wand · krone · untersicht · brustwehr · zinne · wallkrone · wandkopf · turm · dach, x, y, z (die Mitte),
    // yaw, pitch, dick, hoch, lang, m (16 Zahlen: Einheits-Würfel [−0,5; 0,5]³ → Welt), form, arg, stoff, stueck, bereich, v0, n,
    // ton (der Anteil des Tons der Rolle, den das Teil trägt: 1, die Untersicht des Wehrgangs `MAUER_GESTALT.untersicht`) } — aus den
    // Zahlen des Eintrags, mit denen die Ecken in den Puffer gingen (`_einfriedungLege`), nie aus dem Plan nachgerechnet. Die
    // Linse (gate:settlement) rechnet den Puffer des Bereichs aus `m` und der Einheits-Form nach (fachwerk `mauerEinheit`).
    _mauerGebaut(plan = null) {
        const aus = [];
        for (const [stueck, e] of this.state.einfriedung || [])
            if (stueck.startsWith("mauer:") && (!plan || e.plan === plan))
                for (const t of e.teile) {
                    const m = t.m;
                    aus.push({
                        art: t.art,
                        x: m[12],
                        y: m[13],
                        z: m[14],
                        yaw: Math.atan2(m[8], m[10]),
                        pitch: -Math.atan2(m[9], Math.hypot(m[8], m[10])),
                        dick: Math.hypot(m[0], m[1], m[2]),
                        hoch: Math.hypot(m[4], m[5], m[6]),
                        lang: Math.hypot(m[8], m[10]),
                        m,
                        form: t.form,
                        arg: t.arg,
                        stoff: t.stoff,
                        stueck,
                        bereich: t.bereich,
                        v0: t.v0,
                        n: t.n,
                        ton: t.ton,
                    });
                }
        return aus;
    }
    // DIE KISTE DER POOLS (Vogel · Feld · Acker · die Ferne der Stadt): EIN Stoff — EIN Programm, je Pool EIN Draw (das Fundament-Muster: welt-weit,
    // nie gecullt); die Form der Einheit ist der Würfel, oder `geo` (dieselben Attribute: Lage, Normale, UV). Farbe je Instanz
    // (setColorAt); Standard (rau, nicht-metallisch) liest den EINEN Himmel — r184-Lambert liest scene.environment nie diffus,
    // die Wege-Kisten standen im Schatten schwarz.
    _kistenPool(
        name,
        cap,
        geo = this._stlWegeGeo || (this._stlWegeGeo = new THREE.BoxGeometry(1, 1, 1)),
        stoff = null
    ) {
        // der Stoff ist ein Memo des Buchs: der Tausch räumt ihn mit jedem `…Memo ??=` (studio-bruecke `faul`), der nächste Pool
        // gießt ihn aus dem neuen Gesetz — nie alt über den Tausch
        this._stlWegeMatMemo ??= (() => {
            const m = new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
            m.userData.naesseFarbe = THREE.TSL.varyingProperty("vec3", "vInstanceColor"); // die Farbe ist die der Instanz
            return this._leuchtStoff(m, null); // der Licht-Pool (K11) und die Nässe
        })();
        const mat = stoff || this._stlWegeMatMemo;
        mat.name ||= stoff ? name : "kiste"; // der Stoff trägt den Namen seiner Art (A143b): der geteilte heißt kiste, der eigene wie sein Pool
        const mesh = AnazhRealm._poolKennung(AnazhRealm._instanzMesh(geo, mat, cap), name);
        // instanceColor-Buffer anlegen SOLANGE count == cap (r128: setColorAt
        // alloziert count*3 — nach count=0 wäre der Buffer leer, GEMESSEN).
        mesh.setColorAt(0, this._stlWegeTmpC || (this._stlWegeTmpC = new THREE.Color(1, 1, 1)));
        AnazhRealm._instanzZahl(mesh, 0);
        mesh.frustumCulled = false;
        mesh.receiveShadow = true;
        return mesh;
    }
    // DIE FENSTER DER FERNEN WAND (fenster-rhythmus, der Leser des Schlüssels `fassade`: fachwerk `kachelMassen`/`planMassen`): die
    // Kiste eines Hauses zeichnet seine Fenster als Bild ihrer Wand — je Instanz die zwölf Zahlen des Gusses (FASSADE_GESETZ, dieselben,
    // mit denen HAUS seine Fenster setzt) in drei Vec4 (`_stadtWandFassade`), das Fragment legt Geschoss, Brüstung, Fensterhöhe und
    // Achse über die Wand, kein Dreieck je Fenster: die Kosten hängen am Schirm, nie an der Zahl der Häuser. Die Kante ist ein Pixel
    // breit (`fwidth`, die Kante der Profis: Gustavson 2012, OpenGL Insights Kap. 7 — Übergang über 1 px), und das Fenster steht ganz, solange es
    // ≥ 2 px misst (Fensterhöhe ÷ Meter je Pixel — Brennweite und Abstand liest das Fragment, keine feste Meterzahl); darunter
    // blendet es bis 1 px stetig in den Ton der Wand (Nyquist: ein Muster unter 2 px je Periode flimmert). Die Giebelseiten tragen
    // dieselbe Achse auf ihre Tiefe gerundet. Bis hier stand jede Kiste der Ferne fensterlos, auch in 60 m.
    _stadtWandStoff() {
        this._stadtWandStoffMemo ??= (() => {
            const T = THREE.TSL;
            const S = AnazhRealm._senkenKnoten();
            const [fa, fb, fc] = [S.attribut("aFassadeA", "vec4"), S.attribut("aFassadeB", "vec4"), S.attribut("aFassadeC", "vec4")]; // prettier-ignore
            const [p, nl] = [T.positionGeometry, T.normalGeometry];
            const [n, egH, ogH, achse] = [fa.x, fa.y, fa.z, fa.w];
            const [wd, chPack, glasPack, traufe] = [fb.x, fb.y, fb.z, fb.w];
            const [sillEG, sillOG, W, D] = [fc.x, fc.y, fc.z, fc.w];
            const ent = (x, d) => [x.sub(T.floor(x.div(d)).mul(d)), T.floor(x.div(d))]; // Rest, Quotient
            const [chEGq, chOGq] = ent(chPack, 4096);
            const [chEG, chOG] = [chEGq.div(256), chOGq.div(256)];
            const [gr, gRest] = ent(glasPack, 256);
            const [gg, gb] = ent(gRest, 256);
            const glas = T.vec3(gr, gg, gb).div(255).pow(2); // die Wurzel trug die Tiefen (8 bit je Kanal)
            const hy = p.y.add(0.5).mul(traufe.add(AnazhRealm.STADT_FERNE.sockelM)).sub(AnazhRealm.STADT_FERNE.sockelM);
            const seite = T.abs(nl.x); // 1 an den Giebeln (die Tiefe), 0 an den Traufseiten (die Breite)
            const u = T.mix(p.x.add(0.5).mul(W), p.z.add(0.5).mul(D), seite);
            const achseD = D.div(T.max(T.float(1), T.floor(D.div(T.max(achse, 0.5)).add(0.5))));
            const ach = T.max(T.mix(achse, achseD, seite), 0.5);
            const breit = T.min(wd, wd.mul(ach).div(T.max(achse, 0.5)));
            const b0 = traufe.sub(egH).sub(n.sub(1).mul(ogH)); // der Boden des Erdgeschosses über dem Grund
            const t = hy.sub(b0);
            const og = T.step(egH, t);
            const [hOG] = ent(t.sub(egH), T.max(ogH, 0.5));
            const hf = T.mix(t, hOG, og);
            const [sill, ch] = [T.mix(sillEG, sillOG, og), T.mix(chEG, chOG, og)];
            const dv = T.min(hf.sub(sill), sill.add(ch).sub(hf));
            const dh = breit.mul(0.5).sub(T.abs(T.fract(u.div(ach)).sub(0.5)).mul(ach));
            const [py, pu] = [T.max(T.fwidth(hy), 1e-4), T.max(T.fwidth(u), 1e-4)];
            const kante = T.clamp(dv.div(py).add(0.5), 0, 1).mul(T.clamp(dh.div(pu).add(0.5), 0, 1));
            const px = T.min(ch.div(py), breit.div(pu));
            const gilt = T.step(0.5, n)
                .mul(T.step(T.abs(nl.y), 0.5))
                .mul(T.step(0, t))
                .mul(T.step(hy, traufe));
            const w = kante.mul(T.smoothstep(1, 2, px)).mul(gilt);
            const ton = T.varyingProperty("vec3", "vInstanceColor");
            const m = new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
            m.colorNode = T.vec4(T.mix(T.vec3(1), glas.div(T.max(ton, T.vec3(0.02))), w), 1); // r184 trägt die Instanz-Farbe nach
            m.roughnessNode = T.mix(T.float(1), T.float(0.2), w); // das Glas spiegelt den Himmel
            m.userData.naesseFarbe = ton;
            return this._leuchtStoff(m, null);
        })();
        return this._stadtWandStoffMemo;
    }
    // die Einheit der fernen Wand: der Würfel mit den drei Instanz-Feldern der Fassade (`cap` Plätze; `alt`: die Felder ziehen um)
    _stadtWandGeo(cap, alt) {
        const geo = new THREE.BoxGeometry(1, 1, 1);
        for (const k of ["aFassadeA", "aFassadeB", "aFassadeC"]) {
            const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
            if (alt && alt.attributes[k]) a.array.set(alt.attributes[k].array.subarray(0, Math.min(cap * 4, alt.attributes[k].array.length))); // prettier-ignore
            geo.setAttribute(k, a);
        }
        return geo;
    }
    // die zwölf Zahlen der Fassade eines Hauses (fachwerk FASSADE_FELDER) in die drei Felder am Platz `j` (ohne Fassade: Geschosse 0,
    // die Wand bleibt ohne Fenster)
    _stadtWandFassade(geo, j, f, traufe, W, D) {
        const [A, B, C] = [
            geo.attributes.aFassadeA.array,
            geo.attributes.aFassadeB.array,
            geo.attributes.aFassadeC.array,
        ];
        if (!f || !(f[0] > 0)) return void [A.fill(0, j * 4, j * 4 + 4), B.fill(0, j * 4, j * 4 + 4), C.fill(0, j * 4, j * 4 + 4)]; // prettier-ignore
        const q = (v, s) => Math.max(0, Math.min(s - 1, Math.round(v)));
        const g = (c) => q(Math.sqrt(Math.max(0, c)) * 255, 256);
        A.set([f[0], f[1], f[2], f[3]], j * 4);
        B.set([f[4], q(f[5] * 256, 4096) + q(f[6] * 256, 4096) * 4096, g(f[9]) + g(f[10]) * 256 + g(f[11]) * 65536, traufe], j * 4); // prettier-ignore
        C.set([f[7], f[8], W, D], j * 4);
    }
    // DIE FERNE DER STADT (w28-stadt-netz, Stufe 1 im Bild): jede Kachel einer Stadt, die in dieser Sitzung nicht steht, trägt
    // ihre Häuser als MASSEN — die Liste des Gesetzbuchs (fachwerk `kachelMassen`: Zahl, Maße, Geschosse, Ton der Kachel an den
    // Straßen ihres Netzes), je Haus eine Kiste bis zur Traufe und ein Satteldach, in zwei Pools der EINEN Kiste (EIN Programm,
    // zwei Draws für die ganze Stadt; die Farbe je Instanz ist der Ton des Hauses). Der Grund je Haus ist die Höhe des Gesetzes
    // an seiner Mitte, die Kiste reicht `sockelM` darunter; was im Wasser stünde, steht nicht. Die Kachel steht, sobald die
    // Sitzung ihre Siedlung kennt (`_bewohnerSiedlungen`) und ihr Zug endete — dann fallen ihre Massen (die Häuser der Stufe 2
    // stehen auf demselben Netz an anderen Losen). Bis hier trug die Stadt jenseits der wachen Kacheln nichts: „dorf 7 4750“
    // stand als neun Kacheln auf der Wiese. Je `jeTakte` Takte baut der Takt EINE Kachel (2–4 ms im Kern, einmal je Sitzung).
    _stadtFerneTakt(playerPos) {
        const st = this.state;
        // die Städte des Worts und des Rangs (stadt-groesse-1, `_staedteUm`): zwei Blöcke der obersten Rang-Stufe um den Spieler
        // tragen jede Mitte, deren Ringe in `reichM` reichen (Block 4 096 m, Fassung 15 Ringe × 256 m + 3 000 m < 8 192 m)
        // ohne das Gesetz der Siedlung (noch nicht geladen) trägt die Welt keine Zellen: die Ferne hat nichts, woran sie steht
        const SG = AnazhRealm._siedlungGesetz();
        if (!st.scene || !SG) return;
        const staedte = this._staedteUm(Math.floor(playerPos.x / SG.cellM), Math.floor(playerPos.z / SG.cellM), 2);
        const A = AnazhRealm.STADT_FERNE;
        const F = this._stadtFerneStand();
        const [B, q, M] = [this._bewohnerSiedlungen, this._autoSettlementQueue, SG.cellM];
        const V = this._dorfVorraete;
        let darf = ++F.takt % A.jeTakte === 0;
        let weg = F.takt % A.jeTakte === 3; // EINE Kachel je Takt-Runde legt oder löst ihre Straßen
        const planNah = []; // die Kacheln ohne Plan, nach ihrem Weg zur Bahn (der EINE Rang)
        const kacheln = new Set(); // die Kacheln der Städte (die Dörfer unten tragen jeden anderen Ort)
        let bahn = null;
        for (const s of staedte) {
            if (Math.hypot(s.x - playerPos.x, s.z - playerPos.z) > A.reichM + s.ringe * M) continue;
            for (let k = -s.ringe; k <= s.ringe; k++)
                for (let i = -s.ringe; i <= s.ringe; i++) {
                    const key = !i && !k ? s.key : s.cx + i + "," + (s.cz + k);
                    kacheln.add(key);
                    const imZug = !!(q && q.cellKey === key && q.plan && q.origin);
                    // der Plan der Kachel: die Sitzung kennt ihre Siedlung, ihr Zug hebt sie gerade — oder ihr Vorrat liegt
                    // bereit (`_dorfBereiten`: der Plan v2 am Ort der Kachel, im Vorlauf des Erwachens): die Massen stehen an
                    // ihren Losen, ehe die Kachel erwacht, und das Erwachen stellt kein Haus um
                    const w = V && V.get(key);
                    const S0 = B && B.get(key);
                    // DIE FERNE STEHT AUS IHREM PLAN (stadt-zehntausend): auch die gemeldete Kachel (`_ortMelden`: der Plan ihres
                    // Exports, kein Haus, kein Grund) trägt jedes Haus als Hülle an seinem ECHTEN Los — die Massen des Worts
                    // (Stufe 1) stehen nur, bis ihr Plan kommt. Der Plan des Erlebnisses (wach, im Zug, im Vorrat) geht vor.
                    const S2 =
                        (S0 && !S0.gemeldet ? S0 : null) ||
                        (imZug ? { plan: q.plan, ox: q.origin.x, oz: q.origin.z } : null) ||
                        (w && w.da && w.v2 && Array.isArray(w.v2.slots) ? { plan: w.v2, ox: w.x, oz: w.z } : null) ||
                        (S0 && S0.gemeldet && S0.plan && Array.isArray(S0.plan.slots) ? S0 : null);
                    let e = F.je.get(key);
                    if (!S2 && !w && !F.flug.has(key) && (i || k) && !F.ohneOrt.has(key)) {
                        // DIE NÄCHSTEN PLÄNE DER FERNE: die Kacheln ohne Plan, die der Bahn am nächsten liegen, bestellen ihn (unten)
                        // DER PLAN HÄNGT AM SCHIRM (stadt-core-1 K2, Gebot 7): nur bis zum Rand am Schirm (`_randSchirm("stadt")`) — dahinter stehen die Massen des Worts
                        // (Stufe 1, `kachelMassen`: eine Funktion der Adresse), ein Los ist dort kleiner als ein Pixel. Bis hier bestellte
                        // JEDE Kachel bis `reichM` ihren Export: an stadt-gross wartete die Welt 566 s auf die Pläne der ganzen Stadt.
                        const d = this._bedarfWeg(s.x + i * M, s.z + k * M, bahn || (bahn = this._bedarfBahn()));
                        if (d <= this._randSchirm("stadt")) planNah.push({ d, key, s, i, k });
                    }
                    if (S2 && !(e && e.los && e.plan === S2.plan && e.ox === S2.ox && e.oz === S2.oz)) {
                        // STUFE 2: dieselben Massen an den ECHTEN Losen — sofort, ehe das erste Haus des Zugs steht; kommt ein
                        // anderer Plan (der Export des Meldens → der Plan v2 des Erwachens), steht die Kachel neu an seinen Losen
                        const alt = e;
                        if (alt) this._stadtFerneLoesen(F, alt);
                        if (alt && alt.los) this._stadtFerneLoseFallen(F, alt);
                        e = this._stadtFerneBauen(
                            F,
                            AnazhRealm.Gesetz("fachwerk:planMassen")(S2.plan),
                            S2.ox,
                            S2.oz,
                            S2.plan
                        );
                        if (alt) [e.strassen, e.box, e.band] = [alt.strassen, alt.box, alt.band];
                        F.je.set(key, e);
                    } else if (!e && darf) {
                        // die Stadt im Klima ihres Orts (wie der Eingang ihrer Kachel, `_zellEingang`), unter dem gehaltenen Himmel
                        const m = AnazhRealm.Gesetz("fachwerk:kachelMassen")(
                            s.seed,
                            s.nH,
                            i,
                            k,
                            s.epoche,
                            this._siedlungKlima(),
                            this._himmelDesPlans()
                        );
                        e = this._stadtFerneBauen(F, m, s.x + i * M, s.z + k * M, null);
                        e.strassen = m ? m.strassen : null;
                        F.je.set(key, e);
                        darf = false;
                    }
                    if (!e) continue;
                    // der Zug endete: ein Los, das kein Haus trägt (es fiel an der Bau-Wand), trägt auch keine Masse
                    // (die Kachel STEHT: die Sitzung kennt ihre Siedlung und ihr Zug ist durch — ein Vorrat steht noch nicht)
                    // (ein gemeldeter Eintrag steht nicht: der Nachbar vor seinem Erwachen, die Kachel, die schlief)
                    if (e.los && !e.steht && !imZug && B && B.get(key) && !B.get(key).gemeldet)
                        this._stadtMasseZugEnde(F, e);
                    const d = Math.hypot(s.x + i * M - playerPos.x, s.z + k * M - playerPos.z);
                    // eine Kachel, die ihren Plan ohne Stufe 1 bekam (der Reload: die Sitzung kennt ihre Siedlung), holt die
                    // Gassen ihres Netzes für das Band, sobald sie jenseits `bandAbM` liegt
                    if (!e.strassen && e.los && darf && d > A.bandAbM) {
                        // die Stadt im Klima ihres Orts (wie der Eingang ihrer Kachel, `_zellEingang`), unter dem gehaltenen Himmel
                        const m = AnazhRealm.Gesetz("fachwerk:kachelMassen")(
                            s.seed,
                            s.nH,
                            i,
                            k,
                            s.epoche,
                            this._siedlungKlima(),
                            this._himmelDesPlans()
                        );
                        e.strassen = m ? m.strassen : [];
                        darf = false;
                    }
                    if (!e.strassen) continue;
                    // das Band der Straßen: jenseits `bandAbM` (dort malt keine Stufe der Wege-Karte mehr die ganze Kachel)
                    // liegt es, diesseits fällt es (`bandSpielM` Spiel gegen das Flattern an der Grenze)
                    if (!!e.band !== d > A.bandAbM - (e.band ? A.bandSpielM : 0))
                        this._stadtFerneBand(F, e, !e.band, s.x + i * M, s.z + k * M);
                    // die Straßen der Stufe 1: bis `strassenM` vom Spieler (dahinter malt keine Stufe der Wege-Karte); sie
                    // fallen eine Kachel weiter draußen — und sobald die Kachel steht (ihr Plan malt seine Gassen selbst)
                    if (e.box ? e.steht || d > A.strassenM + M : !e.los && d < A.strassenM && weg) {
                        this._stadtFerneStrassen(e, !e.box);
                        weg = false;
                    }
                }
        }
        // DIE FERNE DER DÖRFER (mensch.netz.gestalt S1): jeder Ort, den die Sitzung kennt (`_bewohnerSiedlungen`: der gemeldete
        // Nachbar mit dem Plan seines Exports, der wache mit seinem Plan v2) und der keine Kachel einer Stadt ist, trägt jedes
        // Haus seines Plans als Masse an seinem ECHTEN Los — dieselbe Stufe 2 wie die Kachel (`planMassen`, die Lose im Register,
        // das gegossene Haus bindet sich und verdrängt sie, `_stadtMasseRegt`), EIN Ort je Takt. Erwacht er, steht er an den Losen
        // seines neuen Plans neu, und nach seinem Zug fällt die Masse jedes Loses ohne Haus (`_stadtMasseZugEnde`). Das Band: das
        // Auge löst 1′ (Snellen) — ein Haus von 10 m Breite misst aus 700 m 49′, am Schirm (1 280 px, 75°) 14 px. Bis hier stand
        // ein Nachbar-Dorf unsichtbar, bis es erwachte (`AUTO_SETTLEMENT.nearM`): am Markt von Lödungrin (stadt-voll) 1 von 12
        // Orten mit Häusern, die elf Nachbarn 292–694 m weit leere Wiese.
        // DIE GASSEN UND DIE WEGE ZWISCHEN DEN ORTEN (mensch.netz.gestalt S1, Netz): der gemeldete Ort malt die Gassen seines Plans in
        // die Wege-Karte (`_stlWegeBuild` ohne Zaun, Schlüssel „ferne:“ — die Marke „steht“ eines Orts bleibt seine Zelle), und
        // jedes Paar benachbarter Orte, deren Pläne die Sitzung kennt, trägt seinen Feldweg (`_wegenetzLegen`, der EINE Weg-Sucher
        // des Netzes, `wegZwischen` im Ort-Faden) — wie zwischen zwei erwachten. Erwacht der Ort, fällt sein ferner Anstrich: er
        // malt seine Gassen selbst. Kosten an der Änderung: EIN Anstrich je Takt, je Ort einmal je Sitzung; die Wege kosten keinen
        // Zeichen-Aufruf (sie sind Kanäle der EINEN Karte). Bis hier stand der Nachbar ohne Weg auf kahler Wiese, und zwischen den
        // Orten lag kein Meter (`_wegenetzKanten` 0, das Netz der zwölf Orte an stadt-voll 4,49 km).
        let [dorfDarf, wegeDarf, netzDarf, bankDarf] = [true, true, true, true];
        const wunsch = new Map(); // die Nachbarn im Netz, die die Sitzung noch nicht kennt: Schlüssel → Abstand zum Spieler
        for (const S0 of B ? B.values() : []) {
            const key = S0.key;
            if (kacheln.has(key) || !S0.plan || !Array.isArray(S0.plan.slots)) continue;
            if (Math.hypot(S0.ox - playerPos.x, S0.oz - playerPos.z) > A.reichM) continue;
            const imZug = !!(q && q.cellKey === key && q.plan && q.origin);
            const S2 = S0.gemeldet && imZug ? { plan: q.plan, ox: q.origin.x, oz: q.origin.z } : S0;
            let e = F.je.get(key);
            if (!(e && e.los && e.plan === S2.plan && e.ox === S2.ox && e.oz === S2.oz)) {
                if (!dorfDarf) continue;
                dorfDarf = false;
                if (e) this._stadtFerneLoesen(F, e);
                if (e && e.los) this._stadtFerneLoseFallen(F, e);
                if (e) this._ferneWegeFallen(F, e);
                e = this._stadtFerneBauen(F, AnazhRealm.Gesetz("fachwerk:planMassen")(S2.plan), S2.ox, S2.oz, S2.plan);
                F.je.set(key, e);
            }
            if (!e.steht && !imZug && !S0.gemeldet) this._stadtMasseZugEnde(F, e);
            if (!S0.gemeldet) this._ferneWegeFallen(F, e);
            else if (!(e.wege && e.band) && wegeDarf) {
                wegeDarf = false;
                const wk = this._wegeKarteEnsure();
                const mk =
                    "ferne:" + key + ":" + (S0.plan.seed >>> 0) + ":" + Math.round(S0.ox) + "," + Math.round(S0.oz);
                // DIE WEGE DER FERNE IN RATEN (A162 2, OMEN :4851 18.12.: der Anstrich eines Orts von 282 Häusern hielt
                // `_stadtFerneTakt` 4 462 ms in EINEM Bild): der Bau läuft als Gang (`_stlWegeRaten`), je Takt `wegeMsJeTakt`;
                // der Gang hängt am Schlüssel des Anstrichs, ein neu gebauter Eintrag desselben Orts setzt ihn fort.
                const G = F.wegeGang || (F.wegeGang = new Map());
                // der Kasten, mit dem der Ort die Adresse verließ, tritt wieder ein (`_ferneWegeWieder`): kein Gang
                if (!e.wege && !G.has(mk) && !this._ferneWegeWieder(mk, S0.plan))
                    G.set(mk, { g: this._stlWegeRaten(S0.plan, { x: S0.ox, z: S0.oz }, mk, true), n: wk.siedlungen.length }); // prettier-ignore
                const gang = G.get(mk);
                const offen = !!gang && !this._gangRate(gang.g, A.wegeMsJeTakt);
                if (gang && !offen) {
                    G.delete(mk);
                    const b0 = wk.siedlungen.find((b, j) => j >= gang.n && b.plan === S0.plan && !b.ferneWege);
                    if (b0) b0.ferneWege = mk;
                }
                if (!offen) {
                    e.wege = { mk, box: wk.siedlungen.find((b) => b.ferneWege === mk) || null }; // auch ein früherer Eintrag desselben Orts
                    // DAS BAND DER GASSEN (wie die ferne Kachel, `_stadtFerneBand`): die Wege-Karte malt jenseits ihres nahen Fensters je
                    // 2 m einen Texel — die Gasse von 3 m liest sich aus 650 m nicht. Je Stück jeder Gasse und jedes Feldwegs des Plans
                    // (fachwerk `wegQuerschnitt`: Fahrbahn, Gehweg, Belag, Art) EINE Kiste im Pool der Ferne, EIN Draw für alle.
                    const FC = globalThis.__fachwerkCore;
                    e.strassen = [];
                    for (const [L, feld] of [
                        [S0.plan.roads || [], false],
                        [S0.plan.feldwege || [], true],
                    ])
                        for (const rd of L) {
                            const Q = FC.wegQuerschnitt(S0.plan, rd, feld);
                            const P = (rd && rd.pts) || [];
                            for (let j = 0; j + 1 < P.length; j++)
                            e.strassen.push({ p: [P[j].x, P[j].z, P[j + 1].x, P[j + 1].z], w: Q.fahrM, saum: Q.gehM, belag: Q.belag, art: Q.art }); // prettier-ignore
                        }
                    this._stadtFerneBand(F, e, true, S0.ox, S0.oz, this._ortGrundY(S0)); // die Gasse auf dem Grund ihres Plans
                }
            }
            // die Bänke seiner Flur liegen in der Welt (`_ferneBankTakt`, flur5): EINE Rate je Takt für alle gemeldeten Orte
            if (S0.gemeldet && e.wege && bankDarf && this._ferneBankTakt(S0, e)) bankDarf = false;
            const nb = S0.plan === S2.plan ? this._wegenetzNachbarn(key) : null;
            if (nb && !e.netz && netzDarf) {
                const n0 = this._wegenetzKanten ? this._wegenetzKanten.size : 0;
                for (const n of nb) if (B.has(n) && B.get(n).plan) this._wegenetzLegen(key, n);
                netzDarf = (this._wegenetzKanten ? this._wegenetzKanten.size : 0) === n0; // EIN neuer Auftrag-Satz je Takt
                e.netz = nb.every((n) => B.has(n));
            }
            for (const n of nb || []) if (!B.has(n) && !wunsch.has(n)) wunsch.set(n, null);
        }
        // DAS NETZ MELDET SEINE ORTE (mensch.netz.gestalt S1, Umfang): der Nachbar im Netz jedes Orts, den die Sitzung kennt
        // (`_wegenetzNachbarn`: die Nachbarschaft des Wegenetzes, ohne verdrängte Zelle), meldet sich, sobald er binnen
        // `STADT_FERNE.strassenM` vom Spieler liegt — die nächsten zuerst, zwei je Werk-Faden und Takt (wie die Kacheln der
        // Stadt); kein Ring um den Spieler, der Weg trägt die Kunde. Bis hier meldete nur ein ERWACHTER Ort seine Nachbarn bis
        // `WEGENETZ.maxM` (720 m): an stadt-voll kannte die frische Sitzung 5 Orte, die nächsten Dörfer dahinter (780–850 m vom
        // Markt) blieben Wiese.
        // Die Saaten des Gesetzes (`_fernSaaten`) melden sich wie die Nachbarn: jede, die die Sitzung noch nicht kennt — der Ort
        // im Gedächtnis der Welt (die Stadt des Worts „d:…“, die Zelle, die schon erwachte) mit dem Eingang seines Gedächtnisses
        // (`_ortDp`, wie `_bewohnerMelden`), jede andere mit dem ihrer Zelle
        const saaten = B ? this._fernSaaten(playerPos) : undefined;
        for (const k of saaten ? saaten.keys() : []) if (!B.has(k) && !wunsch.has(k)) wunsch.set(k, null);
        // DIE ORTE IM BLICK (w28-orte-horizont, `_orteImBlick`): jenseits `strassenM` meldet sich jeder Ort des Gesetzes, den das Auge
        // bis zu seiner Sichtweite sieht — nach den nahen (die Reihe unten nach dem Abstand)
        const blick = B ? this._orteImBlick() : null;
        for (const k of blick || []) if (!B.has(k) && !wunsch.has(k)) wunsch.set(k, null);
        if (wunsch.size && B) {
            const flug = B.flug || new Map();
            const cells = (this.state.worldMeta && this.state.worldMeta.settlementCells) || {};
            const L = [];
            for (const k of wunsch.keys()) {
                if (flug.has(k) || kacheln.has(k) || F.ohneOrt.has(k)) continue;
                if (this._autoSettlementRejected && this._autoSettlementRejected.has(k)) continue;
                if (!this._saatGilt(k, cells)) continue;
                const c = cells[k];
                const gemerkt = this._saatGemerkt(c);
                const m = !gemerkt && /^(-?\d+),(-?\d+)$/.exec(k);
                const info = m && this._autoSettlementCellInfo(+m[1], +m[2]);
                const o = gemerkt ? c : info && !info.stadt ? this._zellOrt(k) : null;
                if (!o) continue;
                const d = Math.hypot(o.x - playerPos.x, o.z - playerPos.z);
                const dp = gemerkt ? () => this._ortDp(k, c) : () => ({ seed: info.seed, nH: info.nH, ...this._zellEingang(k, info.seed), ort: { x: o.x, z: o.z } }); // prettier-ignore
                if (d <= A.strassenM || (saaten && saaten.has(k)) || (blick && blick.has(k))) L.push({ k, dp, o, d });
            }
            L.sort((a, b) => a.d - b.d);
            for (const { k, dp, o } of L.slice(0, 2 * this._foundryFaedenZahl()))
                this._ortMelden(k, dp(), o, `der Nachbar ${k} im Netz`);
        }
        // JEDE KACHEL OHNE PLAN BESTELLT IHN (stadt-zehntausend-5): die Kacheln ohne Plan melden sich (`_ortMelden`), die nächsten
        // zuerst — die EINE Schlange der Foundry ordnet ihre Exporte nach der Dringlichkeit (`_foundryAuftragD2`: der Plan bringt
        // seine Häuser an den Schirm), keine Kappe der Ferne hält sie zurück. Je Takt fragen höchstens zwei je Werk-Faden nach
        // ihrem Ort (`_zellOrt`; eine offene Kachel bestellt ihr Wasser und hält die nächste nicht auf). Bis hier flogen so viele
        // Pläne, wie die Maschine Werk-Fäden trägt (stadt-zehntausend-2), und jeder wartete in der Schlange hinter jedem näheren
        // Körper: headless an „dorf 7 10000“ standen 4 Pläne 15–20 s hinter 86–115 Stufen 3, die Stadt 17–33 s bei 2 767 Häusern.
        // Das Band: die City Sample (Epic, Big_City_LLV der Matrix Awakens) streamt ihre Stadt in Zellen der World Partition, jedes
        // Gebäude aus 2–3 Akteuren mit Dutzenden instanzierter Teile (ISM; Unreal-Forum, Beobachtung, keine Doku) — hier EINE Instanz je Haus. Die Stelle der
        // Kachel ist ihr Platz im Raster (`_zellOrt`, offen solange ihr Wasser bestellt ist); trägt sie keinen Ort, steht sie leer.
        // DER PLAN RANGIERT WIE EIN DING AUSSER BLICK (stadt-core-1 K3/K4): die Kachel steht schon aus den Massen ihres Worts (Stufe 1) —
        // ihr Plan rückt nur die Lose zurecht und bringt kein Haus neu ans Bild; sein Rang ist der Weg² (`n` 1), vor dem ersten Bild außer
        // Blick (`ERSTER_BLICK.ausserD2`: nur in eine leere Bahn, `_foundryPumpe`). Bis hier ging er mit n = Häuser vor jede Stufe im
        // Blick, und ein Plan rechnet im Faden 10–75 s (Zeitstrahl stadt-gross, K3): die 92 Häuser des Platzes warteten 200–300 s hinter
        // den Plänen der Ferne (6 Fäden belegt, gebaut 0 bis +318 s), dann standen sie binnen 60 s.
        if (planNah.length) {
            planNah.sort((a, b) => a.d - b.d);
            for (let j = 0, n = Math.min(planNah.length, 2 * this._foundryFaedenZahl()); j < n; j++) {
                const { key, s, i, k } = planNah[j];
                const info = this._viertelInfo(s.cx + i, s.cz + k);
                const o = info ? this._zellOrt(key) : null;
                if (!o) {
                    if (o === null) F.ohneOrt.add(key);
                    continue;
                }
                F.flug.set(key, this._ortMelden(key, { seed: info.seed, nH: info.nH, ...this._zellEingang(key, info.seed), ort: { x: o.x, z: o.z } }, o, `die Kachel ${key} der Stadt ${s.key}`, this._foundryRang(planNah[j].d ** 2 + AnazhRealm.ERSTER_BLICK.ausserD2, false, 1)).finally(() => F.flug.delete(key))); // prettier-ignore
            }
        }
        // DIE SPROSSE DES NETZES (mensch.netz.gestalt S1, Station k2-mensch-netz.js — dieselben drei Größen wie sie): sobald jede
        // Saat des Gesetzes um die Zelle des Spielers (`_fernSaaten`) ihren Plan trägt oder keinen Ort hat (`F.ohneOrt`, verworfen),
        // nennt sie (1) die Saaten mit stehendem Plan (Umfang ≥ 8), (2) `netzKm`, die Summe der Gassen und Feldwege ihrer Pläne
        // (≥ 10 km; nie die Wege zwischen den Orten), daneben im Bau den größten Ort mit seinen km, und (3) das Gefälle p95 der
        // steilsten Saat (≤ 9,5 %: |Δ Grund| / Länge je Schritt ≥ 0,5 m jeder Gasse, über dem Grund, auf dem ihr Plan steht,
        // `_ortGrundY`). Am Ort der Zelle des Spielers (`_sprosse` mit `wo`: der Rückfall ist der Riss an DEMSELBEN Ort); Länge und
        // Gefälle merkt je Plan sein Gedächtnis (`_netzSaatMemo`). Bis hier zählte sie jeden Ort binnen reichM, den die Sitzung
        // kannte, sobald ihre Ferne stand: zwei Welten am selben Kopf lasen 26 und 33 Saaten, das Netz des einen Orts 7,16 km.
        const R0 = this._autoSettlementRejected;
        if (
            saaten &&
            [...saaten.keys()].every((k) => (B.get(k) && B.get(k).plan) || F.ohneOrt.has(k) || (R0 && R0.has(k)))
        ) {
            const LM = this._netzSaatMemo || (this._netzSaatMemo = new WeakMap());
            const saat = (S) => {
                if (LM.has(S.plan)) return LM.get(S.plan);
                const [y, gs] = [this._ortGrundY(S), []];
                let m = 0;
                for (const w of [...(S.plan.roads || []), ...(S.plan.feldwege || [])])
                    for (let i = 1, P = (w && w.pts) || []; i < P.length; i++) m += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); // prettier-ignore
                for (const w of S.plan.roads || [])
                    for (let i = 1, P = (w && w.pts) || []; i < P.length; i++) {
                        const d = Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
                        if (d >= 0.5) gs.push(Math.abs(y(S.ox + P[i].x, S.oz + P[i].z) - y(S.ox + P[i - 1].x, S.oz + P[i - 1].z)) / d); // prettier-ignore
                    }
                gs.sort((x, z) => x - z);
                const s = { km: m / 1000, gef: gs.length ? 100 * gs[Math.round(0.95 * (gs.length - 1))] : 0 };
                LM.set(S.plan, s);
                return s;
            };
            let [orte, km, gef, gross, steil] = [0, 0, 0, null, null];
            for (const key of saaten.keys()) {
                const S = B.get(key);
                if (!S || !S.plan) continue;
                const s = saat(S);
                [orte, km] = [orte + 1, km + s.km];
                if (s.gef >= gef) [gef, steil] = [s.gef, key];
                if (!gross || s.km > gross.km) gross = { ort: key, km: +s.km.toFixed(2) };
            }
            this._sprosse("mensch.netz.gestalt", 1, [{ wort: "saaten", wert: orte, richtung: "≥", soll: 8 }, { wort: "netzKm", wert: km, richtung: "≥", soll: 10 }, { wort: "gefaelle", wert: gef, richtung: "≤", soll: 9.5 }], Math.floor(playerPos.x / M) + "," + Math.floor(playerPos.z / M), { saaten: [...saaten.keys()].filter((k) => B.get(k) && B.get(k).plan).sort(), groesster: gross, steilste: steil }); // prettier-ignore
        }
        this._stadtMasseStand();
    }
    // DIE SAATEN DES GESETZES (mensch.netz.gestalt S1, Umfang): die Orte des Netzes wie `_wegenetzNachbarn` sie kennt (das
    // Start-Dorf, die Stadt des Worts „d:…“ aus dem Gedächtnis, jede Zelle mit Ort `_zellOrt`; die verdrängte Zelle und die
    // Kachel einer Stadt nicht) binnen `STADT_FERNE.strassenM` um die MITTE der Zelle des Spielers — eine Funktion der Welt-Saat
    // und der Zelle, nie des Wegs, den der Spieler ging. → Map Schlüssel → Ort, undefined solange ein Ort offen ist (sein Wasser
    // ist bestellt, `_zellOrt`); gemerkt je Saat, Zelle und Gedächtnis der Wort-Orte.
    _fernSaaten(p) {
        const SG = AnazhRealm._siedlungGesetz();
        if (!SG || !this._genesisMitte()) return undefined; // vor dem Genesis-Ort steht kein Ort (`_zellOrt`)
        const [A, M] = [AnazhRealm.STADT_FERNE, SG.cellM];
        const [cx, cz, ws] = [Math.floor(p.x / M), Math.floor(p.z / M), AnazhRealm._saatJe(this)];
        const zellen = (this.state.worldMeta && this.state.worldMeta.settlementCells) || {};
        const wort = Object.keys(zellen).filter((k) => k.startsWith("d:") && this._saatGilt(k, zellen));
        const dn = wort.join(";") + (this._saatGilt("start", zellen) ? ";start" : "");
        const G = this._fernSaatMemo;
        if (G && G.ws === ws && G.cx === cx && G.cz === cz && G.dn === dn) return G.saaten;
        const [mx, mz, R] = [(cx + 0.5) * M, (cz + 0.5) * M, Math.ceil(A.strassenM / M) + 1];
        const keys = ["start", ...wort].filter((k) => this._saatGilt(k, zellen));
        for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) keys.push(cx + dx + "," + (cz + dz));
        const saaten = new Map();
        let offen = false;
        for (const k of keys) {
            let o;
            if (k.startsWith("d:")) {
                const c = zellen[k];
                o = c && Number.isFinite(c.x) && Number.isFinite(c.z) ? { key: k, x: c.x, z: c.z, nH: c.nH } : null;
            } else {
                o = this._zellOrt(k);
                if (o && (o.stadt || (k !== "start" && this._wortOrtVerdraengt(o)))) o = null;
            }
            if (o === undefined) offen = true;
            else if (o && Math.hypot(o.x - mx, o.z - mz) <= A.strassenM) saaten.set(k, o);
        }
        if (offen) return undefined;
        this._fernSaatMemo = { ws, cx, cz, dn, saaten };
        return saaten;
    }
    // DIE ORTE IM BLICK (w28-orte-horizont): die Zellen des Gesetzes, deren Ort das Auge sieht — sein Anker (`_autoSettlementCellInfo`:
    // rein, ohne Wasser) samt seinem Reich (fachwerk `siedlungsReich`) im Kegel des Schirms (`_stadtKegelStand`, ohne Kegel rundum),
    // jenseits `strassenM` (davor melden die Saaten) und diesseits der Sichtweite des Auges (`_luftSichtM` in seiner Höhe, gedeckelt an
    // `reichM`, der Reichweite der Massen). → Set der Schlüssel oder null. Erst die Meldung fragt den Ort (`_zellOrt`, sein Wasser) —
    // nie die Suche. Die Anker um die Zelle des Auges merkt sie je Saat, Zelle und Reichweite. Bis hier meldete sich kein Ort jenseits
    // 1 200 m um die Mitte der Zelle des Spielers: am Auge 400/190/20 standen bis zum Horizont 19 von 488 Häusern (fünf Orte in
    // 1,6–2,5 km Wiese, `-6,-6` mit 419 Häusern).
    _orteImBlick() {
        const SG = AnazhRealm._siedlungGesetz();
        const a = this._lodAuge();
        if (!SG || !a || !Number.isFinite(a.y) || !this._genesisMitte()) return null;
        const [A, M] = [AnazhRealm.STADT_FERNE, SG.cellM];
        const R = Math.min(A.reichM, this._luftSichtM(a.y));
        if (!(R > A.strassenM)) return null;
        const [cx, cz, ws, rz] = [Math.floor(a.x / M), Math.floor(a.z / M), AnazhRealm._saatJe(this), Math.ceil(R / M)];
        let G = this._orteImBlickMemo;
        if (!G || G.ws !== ws || G.cx !== cx || G.cz !== cz || G.rz !== rz) {
            const [reich, anker] = [AnazhRealm.Gesetz("stadt:siedlungsReich"), []];
            for (let dz = -rz - 1; dz <= rz + 1; dz++)
                for (let dx = -rz - 1; dx <= rz + 1; dx++) {
                    const i = this._autoSettlementCellInfo(cx + dx, cz + dz);
                    if (i && !i.stadt) anker.push({ key: i.key, x: i.x, z: i.z, r: reich(SG, i.nH) });
                }
            G = this._orteImBlickMemo = { ws, cx, cz, rz, anker };
        }
        const K = this._stadtKegelStand;
        const im = new Set();
        for (const o of G.anker) {
            const [dx, dz] = [o.x - a.x, o.z - a.z];
            const d = Math.hypot(dx, dz);
            if (d <= A.strassenM || d - o.r > R) continue;
            if (
                K &&
                (dx * K.fx + dz * K.fz) / d < Math.cos(Math.min(Math.PI, K.halb + Math.asin(Math.min(1, o.r / d))))
            )
                continue;
            im.add(o.key);
        }
        return im;
    }
    // DIE SAAT GILT (mensch.netz.gestalt S1, Gebot 4: zwei Leser derselben Frage, eine Antwort): der Ort des Worts („d:…“) und das
    // Start-Dorf („start“) sind eine Saat nur mit ihrer gemerkten Zelle (`settlementCells`: x, z und Same) — jede Zelle des Gesetzes
    // ohne Bedingung. Leser: die Saaten (`_fernSaaten`) und ihre Bestellung (`_stadtFerneTakt`). Bis hier nannte `_fernSaaten` das
    // Start-Dorf ohne Zelle als Saat, die Bestellung übersprang es — eine Saat blieb an der Frist ohne Plan.
    _saatGemerkt(c) {
        return !!c && typeof c === "object" && Number.isFinite(c.x) && Number.isFinite(c.z) && Number.isFinite(c.seed);
    }
    _saatGilt(k, zellen) {
        return !(k.startsWith("d:") || k === "start") || this._saatGemerkt((zellen || {})[k]);
    }
    // die Lose einer Kachel, deren Plan wechselt (`_stadtFerneTakt`), fallen aus dem Register: ihre Häuser binden sich am neuen Plan
    _stadtFerneLoseFallen(F, alt) {
        for (const [k, m] of F.los) if (m.e === alt) F.los.delete(k);
        for (const [entry, m] of F.von)
            if (m.e === alt) {
                F.von.delete(entry);
                entry._masse = undefined;
            }
    }
    // EIN ORT WIRD GEMELDET (der Nachbar eines erwachten Orts, `_bewohnerMelden`, und die ferne Kachel einer Stadt,
    // `_stadtFerneTakt`): der Plan seines Exports (Region, Name, Häuser; im Faden, Lehre 14) steht im Register der Orte
    // (`_bewohnerSiedlungen`) — Plan und Namen, keine Leiber, kein Weg, kein Grund, bis er selbst erwacht. `wer` nennt ihn im
    // Bruch. → Promise (erfüllt, sobald der Ort gemeldet ist oder laut brach). EIN EXPORT JE ORT IM FLUG (`flug`, je Register): wer einen Ort meldet, dessen Plan schon
    // unterwegs ist, wartet auf DIESEN Export — headless an `dorf 7 9310` bestellten Nachbar und Ferne die Kachel 627/419 (nH 166)
    // zweimal, der zweite Export stand 40 s hinter 139 Leibern in der Schlange. DIE MELDUNG IST VORRAT (`wo` null, der Rang ohne
    // Ort: hinten; die Kachel der Stadt nennt ihren eigenen): der Nachbar zeigt am Schirm nichts — bis hier fiel er auf 0 (vorn,
    // `_foundryRequestSettlement`), an stadt-gross gingen 19–21 Nachbar-Pläne (10–25 s je Plan) vor die 79 Häuser im Blick.
    // DER ORT BLEIBT, BIS SEIN NEUER PLAN DA IST (studio 7, `alt`: der gemeldete Eintrag, den ein neues Buch neu plant — `_flurOrteNeu`):
    // er steht im Register und in der Ferne, die neue Meldung ersetzt ihn erst mit ihrem Plan (die Ferne tauscht am Plan,
    // `_stadtFerneTakt`). Bis hier fiel er beim Tausch aus dem Register und wartete, bis der Takt der Ferne ihn neu meldete — OMEN
    // 6.12.: Siedlungen / Ortspläne nach dem heißen Tausch 12/12 → 1/1 (fachwerk), 8 → 3 (vehicle). Jeder Eintrag trägt seine
    // Meldung (`meldung`: Eingang, Ort, Name, Rang), damit ein Tausch ihn am neuen Buch ohne Lücke neu melden kann.
    _ortMelden(k, dp, ort, wer, wo = null, alt = null) {
        const [welt, B] = [this.state, this._bewohnerSiedlungen || (this._bewohnerSiedlungen = new Map())];
        if (B.has(k) && (!alt || B.get(k) !== alt)) return Promise.resolve();
        const flug = B.flug || (B.flug = new Map());
        if (!alt && flug.has(k)) return flug.get(k);
        // DER GEMELDETE ORT TRÄGT DEN PLAN, DER ER WIRD (mensch.netz.gestalt S1): der Export samt Trasse und Ort-Wahl wie das
        // Erwachen (`_ortMitTrasse`, wie `_dorfBereiten`: kein Spieler frei, die Kachel fest) — sein Plan v2 am Ort der Wahl, die
        // Gassen auf dem Grund des Gesetzes (`ortPlan`), dasselbe Gedächtnis (`_ortPlaene`), aus dem er erwacht — seine fernen
        // Gassen und die Feldwege zu den Nachbarn (`_stadtFerneTakt`) liegen, wo er stehen wird. Bis hier trug er den Export am
        // Wunsch (2D, ohne Wahl), die Wahl rückt ihn bis 128 m (dorf 7 300: 5,3 um 96 m, 2,−1 um 80 m). Die Kachel einer Stadt (`wo`: ihr Rang außer Blick) steht
        // fest an ihrem Platz im Raster (die Wahl rückt sie nie, `_autoSettlementCellInfo` `fest`): ihr Export IST ihr Ort.
        const stand = this._ortPlanStand | 0;
        const zug = (
            wo
                ? this._foundryRequestSettlement(dp, false, wo).then((p) => p && { plan: p, ort, roh: true })
                : this._ortMitTrasse(dp, { x: ort.x, z: ort.z }, null, false, !!(ort.fest || ort.stadt))
        )
            .then((b) => {
                if (this.state !== welt || this._bewohnerSiedlungen !== B || flug.get(k) !== zug) return;
                // steht ein anderer Eintrag (oder erwachte der alte inzwischen), trägt sich diese Meldung nicht ein
                if (B.has(k) && (!alt || B.get(k) !== alt || !alt.gemeldet)) return;
                // DAS BUCH WECHSELTE IM FLUG (`_ortPlanStand`, `_flurOrteNeu`; fluss 20): der Plan dieser Meldung entstand am alten
                // Buch — er fällt aus dem Gedächtnis; der Takt der Ferne meldet den Ort am neuen, und ein Ort, der noch steht (`alt`),
                // meldet sich selbst am neuen neu (er bleibt bis dahin)
                // — sein Plan fällt nicht mehr (huelle 6.12.): die Wahl hielt ihn als alt fest (`_ortWahl`, `_ortPlanAltStand`), der
                // nächste Ruf wählt ihn neu, bis dahin steht das Alte
                if ((this._ortPlanStand | 0) !== stand) {
                    if (alt) {
                        flug.delete(k);
                        return this._ortMelden(k, dp, ort, wer, wo, alt);
                    }
                    return;
                }
                // die Trasse blieb nicht an ihrem Ort (`_ortMitTrasse` nennt es laut): der Ort trägt in dieser Welt keinen Plan — eine
                // Funktion von Saat und Gesetz, sie bleibt so; die Ferne merkt ihn (`ohneOrt`) und meldet ihn nie wieder (bis hier
                // stieg die Kette still aus, und das Netz bestellte denselben Plan in jedem Takt neu)
                if (b && !b.plan) {
                    if (alt) B.delete(k); // das neue Buch trägt hier keinen Ort: der alte geht mit ihm
                    return void this._stadtFerneStand().ohneOrt.add(k);
                }
                const p = b && (b.roh ? b.plan : this._ortPlaene.get(AnazhRealm._ortSchluessel(b.plan, b.ort)));
                if (!p || !Array.isArray(p.slots)) return void this._bruchMelden(`ORT: ${wer} trägt keinen Plan — die Foundry gab keinen`); // prettier-ignore
                const meldung = { dp, ort, wer, wo };
                B.set(k, { key: k, plan: p, ox: b.ort.x, oz: b.ort.z, liste: null, gestalten: null, wirt: this, gemeldet: true, meldung }); // prettier-ignore
                // sein Rand gilt wie der eines erwachten Orts (`_ortRandMelden`): hier ist Ort, kein Wald — in jedem Faden
                if (!b.roh) this._ortRandMelden(AnazhRealm._ortSchluessel(b.plan, b.ort));
            })
            .catch((e) => this._stoffBruch(`der Plan: ${wer}`, e))
            .finally(() => flug.get(k) === zug && flug.delete(k));
        flug.set(k, zug);
        return zug;
    }
    // der Stand der Ferne (je Welt): die zwei Pools, je Kachel ihr Eintrag, die Lose der Stufe 2 nach ihrem Ort (`los`), je
    // gebundenem Haus seine Masse (`von`) und die Häuser, deren Bild wechselte (`schmutz`)
    _stadtFerneStand() {
        const st = this.state;
        return (
            st.stadtFerne ||
            (st.stadtFerne = {
                wand: null,
                dach: null,
                band: null,
                je: new Map(),
                takt: 0,
                los: new Map(),
                von: new Map(),
                schmutz: new Set(),
                flug: new Map(), // die Pläne der Ferne im Flug, je Kachel (`_ortMelden`)
                ohneOrt: new Set(), // die Kacheln, deren Platz keinen Ort trägt (`_zellOrt` null)
            })
        );
    }
    static _stadtLosKey(x, z) {
        return Math.round(x * 20) + "," + Math.round(z * 20);
    }
    // EIN HAUS DER STADT TRÄGT EIN BILD (w28-stadt-netz, der Schnitt der Kapsel-Liste): sein Mesh in der Mesh-Zone, seinen Satz
    // im Welt-March bis zum Rand am Schirm (`_randSchirm("stadt")`, `_archSatzHorizont`), dahinter — und solange es weder Mesh noch Satz trägt — seine
    // MASSE in den Pools der Ferne, an seinem Los. Bis hier trug jedes stehende Haus bis zu seinem Pixel-Horizont einen Satz:
    // die Liste des March wuchs mit der Stadt (3 × 3 Kacheln, 1641 Häuser: 6779 von 8192 Plätzen; bei 14 Kacheln voll).
    // `_stadtMasseRegt`: der Weckruf des Baus (`_cullWecken`: Eintritt, Abbau, Mesh und Instanz) und sein Satz
    // (`_archZiegelHalten`, `_archZiegelTod`) melden den Wechsel; der Eintritt bindet das Haus an das Los seines Orts.
    _stadtMasseRegt(entry, art) {
        const F = this.state.stadtFerne;
        if (!F || !F.los.size || !entry || entry._masse === null) return;
        if (entry._masse === undefined) {
            const p = entry.position;
            const m = p ? F.los.get(AnazhRealm._stadtLosKey(p.x, p.z)) : null;
            if (!m || m.e.gebunden[m.j]) {
                entry._masse = null;
                return;
            }
            entry._masse = true;
            m.e.gebunden[m.j] = 1;
            F.von.set(entry, m);
        }
        const m = F.von.get(entry);
        if (!m) return;
        if (art === "weg") m.weg = true; // abgebaut: an seinem Los steht nichts mehr
        F.schmutz.add(entry);
    }
    // der Stand der Massen nach den Wechseln dieses Takts: die Masse steht, wo das Haus kein eigenes Bild trägt
    _stadtMasseStand() {
        const F = this.state.stadtFerne;
        if (!F || !F.schmutz.size) return;
        for (const entry of F.schmutz) {
            const m = F.von.get(entry);
            if (!m) continue;
            const an = !m.weg && !entry._ziegelSlot && !this._archBildGanz(entry); // der Bau steht ganz (`_archBildGanz`), erst dann weicht die Masse
            if (!!m.e.anH[m.j] !== an) this._stadtMasseSchreiben(F, m.e, m.j, an);
            if (m.weg) F.von.delete(entry);
        }
        F.schmutz.clear();
    }
    // STEHT DIE MASSE DES HAUSES IM BILD (der Leser `_archImBild`): sein Los trägt sie (`anH`, `_stadtMasseStand` schrieb sie in den
    // Pool der Wände), ihre Kiste ist keine Null-Kiste (ein Haus im Wasser trägt keine), und der Pool wird gezeichnet. Bis hier
    // kannte der Leser nur Mesh und Satz: über dem Markt von Lusi hießen 38 von 197 Bauten im Kegel „in keiner Stufe“, die jenseits
    // der Mesh-Zone als Masse mit Fassade im Bild standen (150–295 m, `an` 1 von 1). Das Maß der Kette bleibt der Fehler am Schirm:
    // Karis 2021 (Nanite, SIGGRAPH „A Deep Dive into Nanite“): eine Stufe gilt, solange ihr Fehler projiziert ≤ 1 px bleibt.
    _stadtMasseSteht(entry) {
        const F = this.state.stadtFerne;
        const m = F && entry && entry._masse === true ? F.von.get(entry) : null;
        if (!m || !m.e.anH[m.j] || !m.e.wand || !F.wand) return false;
        const [M, o] = [m.e.wand.matrizen, m.j * 16];
        if (M[o + 5] === 0 || !F.wand.mesh.visible || !F.wand.mesh.parent) return false;
        // STEHT HEISST SICHTBAR (w28-orte-horizont): die Traufe ragt über den gezeichneten Grund (`_fernFlaecheY`) — eine Masse im
        // Ring ist keine Stufe im Bild
        return M[o + 13] + M[o + 5] / 2 > this._fernFlaecheY(M[o + 12], M[o + 14], null, true);
    }
    // DIE MASSE FOLGT IHREM GRUND (w28-orte-horizont, der Weckruf des Rings `_fernRingHoch`): je Takt, in dem der Ring Ecken bewegt
    // (das Einhängen seiner Antworten, die Deck-Wache am Chunk-Strom, das Wasser), steht jede Masse neu, deren Dreieck eine von
    // ihnen trägt; eine Masse ohne Dreieck (der Ring stand noch nicht, er rollte neu) fragt mit dem nächsten Stand des Rings.
    // Kein Abfragen je Bild: bis hier las die Masse ihren Grund einmal beim Bau, und die Fläche wanderte ohne sie.
    // DER ROLLENDE RING TRÄGT KEINE MASSE (A228): nach einem Sprung des Auges rollt der Ring neu (`_fernRingNeuBestellen`) — seine
    // Ecken tragen bis zum Einhängen die Lage des alten Ankers, die Masse fragte dort Höhen einer anderen Stelle. Sie wartet, bis er
    // ganz steht (`stehtGanz`), dann steht JEDE neu (ein neuer Ring oder ein neuer Stand: der Ring selbst ist Teil des Stands).
    // Bis hier galt der Stand nur als `gen` — ein neuer Ring nach dem Sprung trug wieder gen 1, und an der OMEN (Auge -1180/-420)
    // standen 370 von 727 Massen mehr als 1 m neben dem gezeichneten Grund, die größte 34,7 m darüber (Boden 169,3, Ring 134,7).
    _stadtMasseGrundFolgt(fr, bewegt) {
        const F = this.state.stadtFerne;
        if (!F || !F.je.size) return;
        const stand = fr.ready && fr.stehtGanz ? fr.gen | 0 : -1;
        const neu = (F.grundRing !== fr || F.grundStand !== stand) && stand >= 0;
        // NERV: derselbe Stand an einem anderen Anker heißt, der Ring zog weiter, ohne dass die Massen neu standen (vorher 34,7 m)
        if (!neu && stand >= 0 && F.grundAx !== undefined && (F.grundAx !== fr.anchorX || F.grundAz !== fr.anchorZ))
            this._bruchMelden(`STADT_FERNE: Stand ${stand} am Anker ${F.grundAx}/${F.grundAz} → ${fr.anchorX}/${fr.anchorZ} ohne neuen Grund der Massen · Täter: stamm/siedlung-wege.js (_stadtMasseGrundFolgt)`, new Error("anker")); // prettier-ignore
        [F.grundRing, F.grundStand, F.grundAx, F.grundAz] = [fr, stand, fr.anchorX, fr.anchorZ];
        if (stand < 0) return;
        const B = F.grundBewegt && F.grundBewegt.length === fr.totalVerts ? F.grundBewegt : (F.grundBewegt = new Uint8Array(fr.totalVerts)); // prettier-ignore
        let n = 0;
        for (let s = 0; s < bewegt.length; s++)
            for (const li of bewegt[s] || []) ((B[fr.schalen[s].off + li] = 1), n++);
        for (const e of F.je.values()) {
            if (!e.wand) continue;
            // eine Kachel ohne Ecken (gebaut vor dem Tausch dieses Buchs) stellt jede ihrer Massen einmal
            const ganz = !e.ecken && (e.ecken = new Int32Array(e.anH.length * 3).fill(-1));
            if (!n && !neu && !ganz) continue;
            const [M, C] = [e.wand.matrizen, e.ecken];
            for (let j = 0, c = 0; j < e.anH.length; j++, c += 3)
                if (M[j * 16 + 5] !== 0 && (ganz || neu || (C[c] >= 0 && (B[C[c]] || B[C[c + 1]] || B[C[c + 2]]))))
                    this._stadtMasseGrundSetzen(F, e, j);
        }
        for (let s = 0; s < bewegt.length; s++) for (const li of bewegt[s] || []) B[fr.schalen[s].off + li] = 0;
    }
    // die Masse j der Kachel e auf den gezeichneten Grund an ihrer Mitte: ihr Grund steht in der Kiste (die Mitte liegt
    // (traufe − sockel)/2 über ihm, die Höhe ist traufe + sockel), Kiste und Dach heben sich um den Unterschied
    _stadtMasseGrundSetzen(F, e, j) {
        const [M, o] = [e.wand.matrizen, j * 16];
        const y = this._fernFlaecheY(M[o + 12], M[o + 14], e.ecken.subarray(j * 3, j * 3 + 3));
        const d = y - (M[o + 13] - M[o + 5] / 2 + AnazhRealm.STADT_FERNE.sockelM);
        if (!(Math.abs(d) >= 1e-3)) return;
        for (const art of ["wand", "dach"]) {
            const [t, P] = [e[art], F[art]];
            if (!t || t.matrizen[o + 5] === 0) continue;
            t.matrizen[o + 13] += d;
            if (!e.anH[j] || !P) continue;
            P.mesh.instanceMatrix.array[(t.a + j) * 16 + 13] = t.matrizen[o + 13];
            P.mesh.instanceMatrix.needsUpdate = true;
        }
    }
    _stadtMasseSchreiben(F, e, j, an) {
        e.anH[j] = an ? 1 : 0;
        for (const art of ["wand", "dach"]) {
            const [t, P] = [e[art], F[art]];
            if (!t || !P) continue;
            const [ziel, o] = [P.mesh.instanceMatrix.array, (t.a + j) * 16];
            if (an) ziel.set(t.matrizen.subarray(j * 16, j * 16 + 16), o);
            else {
                ziel.fill(0, o, o + 16);
                ziel[o + 15] = 1;
            }
            P.mesh.instanceMatrix.needsUpdate = true;
        }
    }
    _stadtMasseZugEnde(F, e) {
        e.steht = true;
        for (let j = 0; j < e.anH.length; j++)
            if (e.anH[j] && !e.gebunden[j]) this._stadtMasseSchreiben(F, e, j, false);
    }
    // DIE KACHEL SCHLÄFT (`_kachelSchlafTakt`): ihre Häuser fielen (jedes meldete sein Los „weg“, `_stadtMasseRegt`) — jedes ihrer
    // Lose ist wieder frei und trägt seine Masse wie vor dem Erwachen; das nächste Erwachen bindet seine Häuser neu
    _stadtFerneSchlaf(key) {
        const F = this.state.stadtFerne;
        const e = F && F.je.get(key);
        if (!e || !e.los) return;
        this._stadtMasseStand();
        for (const m of F.los.values()) if (m.e === e) m.weg = false;
        e.gebunden.fill(0);
        e.steht = false;
        for (let j = 0; j < e.anH.length; j++) if (!e.anH[j]) this._stadtMasseSchreiben(F, e, j, true);
    }
    // die zwei Pools der Ferne: die Kiste (die Wände) und das Dach — das Prisma der Einheit: Grund 1 × 1 um die Mitte, der First
    // längs x in der Höhe 1 (zwei Schrägen, zwei Giebel)
    _stadtFernePool(F, art) {
        if (F[art]) return F[art];
        let geo;
        if (art === "dach") {
            const [h, n] = [0.5, Math.hypot(0.5, 1)];
            // prettier-ignore
            const P = [-h, 0, h, h, 0, h, h, 1, 0, -h, 1, 0, h, 0, -h, -h, 0, -h, -h, 1, 0, h, 1, 0, h, 0, h, h, 0, -h, h, 1, 0, -h, 0, -h, -h, 0, h, -h, 1, 0];
            // prettier-ignore
            const N = [0, 0.5 / n, 1 / n, 0, 0.5 / n, 1 / n, 0, 0.5 / n, 1 / n, 0, 0.5 / n, 1 / n, 0, 0.5 / n, -1 / n, 0, 0.5 / n, -1 / n, 0, 0.5 / n, -1 / n, 0, 0.5 / n, -1 / n, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0];
            geo = new THREE.BufferGeometry();
            geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
            geo.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
            geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(28), 2));
            geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 11, 12, 13]);
        }
        if (art === "wand") geo = this._stadtWandGeo(1024); // die Wand trägt die Fassade ihrer Häuser
        const mesh = this._kistenPool("stadt-ferne-" + art, 1024, geo, art === "wand" ? this._stadtWandStoff() : null);
        this.state.scene.add(mesh);
        return (F[art] = { mesh, cap: 1024, top: 0, geo, frei: [] });
    }
    // n Plätze am Ende eines Pools der Ferne (er wächst durch Verdopplung, wie jeder Bau-Pool) → der erste Platz
    _stadtFernePlatz(P, n) {
        // ein gelöster Bereich (die Massen der Stufe 1 einer Kachel, die ihren Plan bekam) trägt den nächsten, der passt
        const f = P.frei.findIndex((r) => r.n >= n);
        if (f >= 0) {
            const r = P.frei[f];
            const a = r.a;
            if (r.n === n) P.frei.splice(f, 1);
            else [r.a, r.n] = [r.a + n, r.n - n];
            return a;
        }
        if (P.top + n > P.cap) {
            let cap = P.cap;
            while (P.top + n > cap) cap *= 2;
            // die Felder der Fassade ziehen mit (die Wand: eine neue Einheit mit `cap` Plätzen, die alte geht nach dem Bild)
            const alt = P.geo && P.geo.attributes.aFassadeA ? P.geo : null;
            if (alt) {
                P.geo = this._stadtWandGeo(cap, alt);
                globalThis.setTimeout(() => alt.dispose(), 0);
            }
            const neu = this._kistenPool(P.mesh.name, cap, P.geo, alt ? this._stadtWandStoff() : null);
            neu.instanceMatrix.array.set(P.mesh.instanceMatrix.array);
            neu.instanceColor.array.set(P.mesh.instanceColor.array);
            this.state.scene.add(neu);
            this.state.scene.remove(P.mesh);
            this._instanzAbschied(P.mesh);
            [P.mesh, P.cap] = [neu, cap];
        }
        const a = P.top;
        P.top += n;
        AnazhRealm._instanzZahl(P.mesh, P.top);
        return a;
    }
    // die Massen EINER Kachel in die Pools (`m`: fachwerk `kachelMassen` oder `planMassen`, um den Ursprung ox/oz): je Haus
    // seine Kiste und (mit First) sein Dach am Platz seiner Nummer — der Eintrag merkt ihre Matrizen (ein Haus ohne Masse,
    // im Wasser oder ohne First trägt die Null-Kiste). Mit `plan` (Stufe 2) steht jedes Haus an seinem Los: sein Grund ist
    // der des Slots, sein Ort trägt es ins Register der Lose (`F.los`), und die Häuser, die dort schon stehen, binden sich.
    _stadtFerneBauen(F, m, ox, oz, plan) {
        const A = AnazhRealm.STADT_FERNE;
        const n = m ? m.n : 0;
        const e = { wand: null, dach: null, band: null, ox, oz, plan, strassen: null, box: null, los: !!plan, steht: false, anH: new Uint8Array(n), gebunden: new Uint8Array(n), ort: this._reiseOrtSchluessel(), form: AnazhRealm.fassung("form") }; // prettier-ignore
        if (!n) return e;
        const [L, T] = [m.lage, m.ton];
        const [GK, GL] = [globalThis.__gelaendeCore, this._gelaende()];
        // DER GRUND JEDER MASSE (w28-orte-horizont): die gezeichnete Fläche ohne Dach an ihrer Mitte (`_fernFlaecheY`) samt den Ecken des Rings,
        // die sie trägt — bewegt der Ring eine von ihnen, steht die Masse neu (`_stadtMasseGrundFolgt`)
        e.ecken = new Int32Array(n * 3).fill(-1);
        const [mat, quat, pos, mass, auf] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(0, 1, 0)]; // prettier-ignore
        const [wm, dm] = [new Float32Array(n * 16), new Float32Array(n * 16)];
        for (let h = 0; h < n; h++) {
            wm[h * 16 + 15] = dm[h * 16 + 15] = 1; // die Null-Kiste: kein Dreieck trägt Fläche
            const [x, z, gier, W, D, traufe, first] = [ox + L[h * 7], oz + L[h * 7 + 1], L[h * 7 + 2], L[h * 7 + 3], L[h * 7 + 4], L[h * 7 + 5], L[h * 7 + 6]]; // prettier-ignore
            const sl = plan ? plan.slots[h] : null;
            if (!(W > 0)) continue;
            const y = this._fernFlaecheY(x, z, e.ecken.subarray(h * 3, h * 3 + 3));
            if (!Number.isFinite(y) || !this._landAt(x, z, 0.2)) continue;
            if (!GK.formBauland(GL, x, z)) continue; // kein Haus auf der frischen Form (A201, USGS Zone 1)
            // DIE WÄNDE DES HAUSES (stadt-zehntausend-4): die Hülle steht, wo das Haus stünde — nie auf einer Fläche des Genesis-Orts
            // (`_genesisFlaeche`, die Bau-Wand jedes Slots, `_bauFrei`), nie im Wasser (die Wasser-Wand, auch an den Losen des Plans:
            // die Kachel urteilt das Wasser je Haus, `_autoSettlementFindSite`)
            if (sl && this._genesisFlaeche(x, z, Math.hypot(W, D) / 2 + 2)) continue;
            if (sl) F.los.set(AnazhRealm._stadtLosKey(ox + sl.x, oz + sl.z), { e, j: h, weg: false });
            e.anH[h] = 1;
            quat.setFromAxisAngle(auf, gier);
            mat.compose(pos.set(x, y + (traufe - A.sockelM) / 2, z), quat, mass.set(W, traufe + A.sockelM, D));
            wm.set(mat.elements, h * 16);
            if (!(first > 0)) continue;
            mat.compose(pos.set(x, y + traufe, z), quat, mass.set(W + A.ueberM, first, D + A.ueberM));
            dm.set(mat.elements, h * 16);
        }
        const lege = (art, matrizen, ab) => {
            const P = this._stadtFernePool(F, art);
            const a = this._stadtFernePlatz(P, n);
            const farben = P.mesh.instanceColor.array;
            for (let h = 0; h < n; h++) farben.set(T.subarray(h * 6 + ab, h * 6 + ab + 3), (a + h) * 3);
            P.mesh.instanceColor.needsUpdate = true;
            P.mesh.instanceMatrix.array.set(matrizen, a * 16);
            P.mesh.instanceMatrix.needsUpdate = true;
            return { a, n, matrizen };
        };
        [e.wand, e.dach] = [lege("wand", wm, 0), lege("dach", dm, 3)];
        // die Fassade jedes Hauses an seinen Platz der Wand (die zwölf Zahlen des Gusses, `_stadtWandStoff` zeichnet sie)
        const [G, FF] = [F.wand.geo, AnazhRealm.Gesetz("fachwerk:FASSADE_FELDER")];
        for (let h = 0; h < n; h++) {
            const f = m.fassade && L[h * 7 + 3] > 0 ? m.fassade.subarray(h * FF, h * FF + FF) : null;
            this._stadtWandFassade(G, e.wand.a + h, f, L[h * 7 + 5], L[h * 7 + 3], L[h * 7 + 4]);
        }
        for (const k of ["aFassadeA", "aFassadeB", "aFassadeC"]) G.attributes[k].needsUpdate = true;
        // die Häuser, die schon stehen (der Wege-Bau nach dem Reload, der Akt): jedes bindet sich an sein Los
        if (plan) for (const entry of this.state.architectures || []) if (entry && entry._masse !== true) [(entry._masse = undefined), this._stadtMasseRegt(entry)]; // prettier-ignore
        return e;
    }
    // die Massen einer Kachel fallen aus den Pools (Stufe 1, wenn ihr Plan kommt): Null-Kisten, die Plätze frei für die nächste
    // (`arten`: die Pools — ohne sie Wand und Dach; das Band der Straßen löst `_stadtFerneBand`)
    _stadtFerneLoesen(F, e, arten = ["wand", "dach"]) {
        for (const art of arten) {
            const [t, P] = [e[art], F[art]];
            if (!t || !P) continue;
            const ziel = P.mesh.instanceMatrix.array;
            ziel.fill(0, t.a * 16, (t.a + t.n) * 16);
            for (let j = t.a; j < t.a + t.n; j++) ziel[j * 16 + 15] = 1;
            P.mesh.instanceMatrix.needsUpdate = true;
            P.frei.push({ a: t.a, n: t.n });
            e[art] = null;
        }
    }
    // DAS BAND DER STRASSEN EINER FERNEN KACHEL (`an`: legen, sonst lösen; `ox`/`oz` die Mitte der Kachel): jenseits `bandAbM`
    // malt keine Stufe der Wege-Karte die ganze Kachel (ihr fernes Fenster reicht 1024 m) — dort trägt jede Gasse ihres Netzes
    // (fachwerk `kachelMassen` `strassen`) EINE Kiste im dritten Pool der Ferne: von ihrem ersten zu ihrem letzten Punkt, so
    // breit wie Belag und Saum, `bandHubM` über dem Grund des Gesetzes an ihren Enden (`bandDickM` dick: der Hang), im Ton des
    // Kopfsteins (der Stein des Farb-Gesetzes mal dem Anteil seiner Fuge, porta `STEIN_GESETZ`). EIN Draw für alle Straßen
    // aller fernen Kacheln. Bis hier standen die Massen jenseits 1 200 m ohne Weg: aus 1 km lag fast die Hälfte der Stadt als
    // Konfetti auf der Wiese.
    _stadtFerneBand(F, e, an, ox, oz, hoehe = (x, z) => this.getTerrainHeightAt(x, z)) {
        if (!an) {
            if (e.band && e.band.n) this._stadtFerneLoesen(F, e, ["band"]);
            e.band = null;
            return;
        }
        const A = AnazhRealm.STADT_FERNE;
        const n = e.strassen.length;
        e.band = { a: 0, n: 0 }; // auch leer gemerkt: die Kachel fragt nicht je Takt neu
        if (!n) return;
        const K = AnazhRealm.Gesetz("porta:STEIN_GESETZ.kopfstein");
        const c = AnazhRealm._srgbHexLinear(AnazhRealm.Gesetz("porta:STEIN_GESETZ.farbe")[K.stein]);
        const ton = 1 - ((1 - K.fugeTon) * 2 * K.fuge) / K.steinM;
        // DER TON DES BANDS FOLGT DEM WEG (w28-weg-koerper, fachwerk WEG_GESETZ): die Erd-Gasse trägt die getretene Erde der Palette,
        // das Pflaster den Stein, die Fahrstraße ihn im Mittel aus Fahrbahn (`ton.fahr`) und Gehweg nach ihren Breiten — derselbe
        // Ton, den der Boden-Stoff in der Wege-Karte zeichnet. Bis hier trug jedes Band Kopfstein, auch die Erd-Gasse.
        const W = AnazhRealm.Gesetz("fachwerk:WEG_GESETZ");
        const erde = AnazhRealm.BODEN_FARBE.dirt;
        const P = this._stadtFernePool(F, "band");
        const a = this._stadtFernePlatz(P, n);
        const [ziel, farben] = [P.mesh.instanceMatrix.array, P.mesh.instanceColor.array];
        const [mat, quat, pos, mass, dreh] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Euler()]; // prettier-ignore
        for (let h = 0; h < n; h++) {
            const [s, o] = [e.strassen[h], (a + h) * 16];
            ziel.fill(0, o, o + 16);
            ziel[o + 15] = 1; // die Null-Kiste: eine Gasse im Wasser trägt kein Band
            const [fahrM, breit] = [Math.max(1.2, s.w), Math.max(1.2, s.w) + 2 * Math.max(0, s.saum || 0)];
            const t = ton * (W.art[s.art].bord ? (fahrM * W.ton.fahr + breit - fahrM) / breit : 1);
            farben.set(s.belag === "pflaster" ? [c[0] * t, c[1] * t, c[2] * t] : erde, (a + h) * 3);
            const p = s.p;
            const [ax, az, bx, bz] = [ox + p[0], oz + p[1], ox + p[p.length - 2], oz + p[p.length - 1]];
            const lang = Math.hypot(bx - ax, bz - az);
            if (!(lang > 0.5) || !this._landAt((ax + bx) / 2, (az + bz) / 2, 0.2)) continue;
            const [ya, yb] = [hoehe(ax, az), hoehe(bx, bz)];
            if (!Number.isFinite(ya) || !Number.isFinite(yb)) continue;
            quat.setFromEuler(dreh.set(-Math.atan2(yb - ya, lang), Math.atan2(bx - ax, bz - az), 0, "YXZ"));
            mat.compose(
                pos.set((ax + bx) / 2, (ya + yb) / 2 + A.bandHubM - A.bandDickM / 2, (az + bz) / 2),
                quat,
                mass.set(breit, A.bandDickM, Math.hypot(lang, yb - ya))
            );
            ziel.set(mat.elements, o);
        }
        P.mesh.instanceColor.needsUpdate = true;
        P.mesh.instanceMatrix.needsUpdate = true;
        e.band = { a, n };
    }
    // DIE STRASSEN EINER FERNEN KACHEL (`an`: legen, sonst lösen): die Gassen ihres Netzes mit dem Belag des Gesetzbuchs
    // (fachwerk `kachelMassen` `strassen`) als Formen der Wege-Karte — der Boden malt Pflaster, die Natur-Wand hält die Linie
    // frei, was auf ihr wuchs, räumt der Takt (`_wegeRaeumen`). Eine Stadt liest sich aus der Ferne über ihr Straßennetz: bis
    // hier standen die Massen auf der Wiese. Gelöst fällt der Kasten aus dem Register, jede zentrierte Stufe malt ihn neu.
    // DIE FORM EINES STÜCKS GASSE in der Wege-Karte — nah (`_stlWegeRaten`) und fern (`_stadtFerneStrassen`) DIESELBE: die Form
    // ist die Fahrbahn (`halb`), das Pflaster deckt dazu den Gehweg als gemalten `saum`; trägt die Art des Wegs einen Bord
    // (fachwerk WEG_GESETZ.art), ist die Fahrbahn die zweite Höhe des Pflasters (`fahr`, `_wegeKarteMale`).
    static _wegStueck(B, ax, az, bx, bz, w, saum, art) {
        const A = globalThis.__fachwerkCore.WEG_GESETZ.art[art];
        if (!A) throw new Error(`Wege-Karte: eine Gasse trägt die Art „${art}", die das Weg-Gesetz nicht kennt`);
        const f = { typ: "segment", kanal: B.kanal, wert: B.wert, ax, az, bx, bz, halb: Math.max(1.2, w || 2.5) / 2 };
        if (saum > 0) f.saum = saum;
        if (A.bord && saum > 0) f.fahr = true;
        return f;
    }
    _stadtFerneStrassen(e, an) {
        const wk = this._wegeKarteEnsure();
        if (!an) {
            const box = e.box;
            e.box = null;
            const i = wk.siedlungen.indexOf(box);
            if (i < 0) return;
            wk.siedlungen.splice(i, 1);
            if (wk.raeumen.includes(box)) wk.raeumen.splice(wk.raeumen.indexOf(box), 1);
            this._grundrissFaellt(box.x0, box.z0, box.x1, box.z1);
            for (const stufe of wk.stufen) if (stufe.zentriert) this._wegeStufeMalen(stufe, null, null, box);
            this._setzerBucht(box, -1); // der Wurf trifft nur, was sich änderte (`_setzerWirft`)
            return;
        }
        const box = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity, formen: [], ferne: true, ort: this._reiseOrtSchluessel() }; // prettier-ignore
        for (const s of e.strassen) {
            const belag = AnazhRealm.WEGE_KARTE.belag[s.belag];
            if (!belag)
                throw new Error(`Wege-Karte: eine ferne Gasse trägt den Belag „${s.belag}", den der Boden nicht kennt`);
            for (let j = 0; j + 3 < s.p.length; j += 2) {
                const [ax, az, bx, bz] = [e.ox + s.p[j], e.oz + s.p[j + 1], e.ox + s.p[j + 2], e.oz + s.p[j + 3]];
                if (!this._landAt((ax + bx) / 2, (az + bz) / 2, 0.2)) continue; // die Wasser-Wand
                const f = AnazhRealm._wegStueck(belag, ax, az, bx, bz, s.w, s.saum, s.art);
                box.formen.push(f);
                const r = AnazhRealm._wegeFormRadius(f);
                box.x0 = Math.min(box.x0, ax - r, bx - r);
                box.x1 = Math.max(box.x1, ax + r, bx + r);
                box.z0 = Math.min(box.z0, az - r, bz - r);
                box.z1 = Math.max(box.z1, az + r, bz + r);
            }
        }
        e.box = box; // auch leer gemerkt: die Kachel fragt nicht je Runde neu
        if (!box.formen.length) return;
        wk.siedlungen.push(box);
        for (const stufe of wk.stufen)
            if (stufe.zentriert) {
                for (const f of box.formen) this._wegeKarteMale(stufe, f);
                this._wegeSchichtHoch(stufe.tex, stufe.schicht);
            }
        this._wegeGangRegt("wege", box.x0, box.z0, box.x1, box.z1);
        wk.raeumen.push(box);
        this._grundrissFaellt(box.x0, box.z0, box.x1, box.z1);
        this._setzerBucht(box, 1);
    }
    // Der ferne Anstrich eines gemeldeten Orts fällt (`_stadtFerneTakt`): er erwachte und malt seine Gassen selbst, oder sein Plan
    // wechselte. Seine Form-Liste geht aus dem Register, nur ihr Kasten malt neu, und die Marke fällt mit (ein neuer Anstrich darf).
    // DER GRUND DES ORTS (mensch.netz.gestalt S1, Gefälle: „die Gasse folgt dem Hang“): die Höhe, auf der sein Plan steht — das
    // Gelände-Gesetz samt dem Erdbau SEINES Plans (`plan.erdbau`: Platten, Trassen der Gassen, Grund; gelaende-core
    // `erdbauNormal`), solange er gemeldet ist; der erwachte Ort trägt ihn in der Welt (`_terrainMacroSurfaceY`). → (x, z) → y.
    // Leser: das Band seiner Gassen in der Ferne (`_stadtFerneBand`) und jede Probe der Gasse. Bis hier lag die ferne Gasse auf
    // der Natur unter ihr, ihre Häuser auf den Platten: an stadt-voll stiegen die Gassen von 4 der 26 Orte über 9,5 % (p95 bis
    // 11,2 % am Ort 7,1), auf ihrem Erdbau keine über 9,0 % — der Plan, der erwacht, ist der Plan der Ferne.
    _ortGrundY(S) {
        const welt = (x, z) => this._terrainMacroSurfaceY(x, z, true);
        if (!S || !S.gemeldet || !S.plan || !Array.isArray(S.plan.erdbau) || !S.plan.erdbau.length) return welt;
        const G = globalThis.__gelaendeCore;
        const basis = this._gelaende();
        const M = this._ortGrundMemo || (this._ortGrundMemo = new WeakMap());
        let m = M.get(S.plan);
        if (!m || m.basis !== basis) {
            const leser = Object.getOwnPropertyDescriptors(basis);
            const E = G.erdbauNormal(S.plan.erdbau);
            leser.erdbau = { get: () => E, enumerable: true, configurable: true };
            m = { basis, lage: Object.defineProperties({}, leser) };
            M.set(S.plan, m);
        }
        return (x, z) => G.hoehe(m.lage, x, z, true);
    }
    // DIE BANK LIEGT AUCH IN DER FERNE (flur5, Karte 2 mensch.nahrung.erdbau S3 „Terrassen über Schwelle ≥ 80 %“): der gemeldete Ort
    // trägt seine Gassen auf dem Grund seines Plans (`_ortGrundY`), seine Flur lag bis hier auf der Natur — die Bank der Terrasse
    // (fachwerk `flurErdbau`, `acker`) gab es nur im Plan, das Gelände der Ferne zeigte den Hang, und die Sprosse las ihn (am Dorf
    // 1496180800, 2,5 km fern: 32,4 % der Bänke eben, an 3402897500 19,7 %, an 1751349452 16,7 %). Jetzt legt die Welt die Bänke
    // seines Plans unter dem Schlüssel `flur:<Same>:<x>,<z>` (der Erdbau aus dem Gesetz, `_erdbauSetzen` ausGesetz: der Stand trägt
    // ihn nie) — dieselben Platten, die sein Erwachen legt, nach dem Wasser-Urteil in Raten (`_dorfWasserUrteil`, wie der Vorrat),
    // EIN Ort je Takt; dann misst die Flur ihre Sprosse am gelegten Boden neu (`_flurSprosse`). Legt der Ort seinen ganzen Grund
    // (Vorrat, Erwachen), weichen ihm die Bänke (`_ferneBankFaellt`); wechselt sein Plan, fallen sie mit den Gassen. Band: FAO
    // Watershed Management Field Manual Kap. 7 (Bench terraces): Gegengefälle der Bank 5 %, nach außen 3 % (`terrasse.querMax`).
    // → ob der Takt hier arbeitete.
    _ferneBankTakt(S0, e) {
        const wm = this._weltMetaDa();
        const ort = AnazhRealm._ortSchluessel(S0.plan, { x: S0.ox, z: S0.oz });
        if (wm.erdbau && Array.isArray(wm.erdbau[ort])) return this._ferneBankFaellt(ort); // sein ganzer Grund liegt: er trägt die Bänke
        let b = e.bank;
        if (b && b.plan !== S0.plan) {
            this._ferneBankFaellt(b.ort);
            b = null;
        }
        if (!b) {
            const splats = (Array.isArray(S0.plan.erdbau) ? S0.plan.erdbau : []).filter((p) => p && p.acker === true);
            const w = splats.length ? this._dorfWasserUrteil(splats) : null;
            e.bank = { plan: S0.plan, ort, key: "flur:" + ort.slice(4), splats, w, liegt: false };
            return !!w;
        }
        if (b.liegt || !b.w) return false;
        if (!this._dorfWasserSchritt(b.w)) return true;
        b.liegt = this._erdbauSetzen(b.key, b.splats, b.w.nass, true);
        const box = e.wege && e.wege.box;
        if (b.liegt && box && box.flur) this._flurSprosse(S0.plan, { x: S0.ox, z: S0.oz }, e.wege.mk, box);
        return true;
    }
    // die fernen Bänke des Orts `ort` (Schlüssel `ort:…`) fallen: sein Grund kommt ganz, sein Plan wechselt oder seine Gassen gehen
    _ferneBankFaellt(ort) {
        const F = this.state.stadtFerne;
        let b = null;
        for (const e of F ? F.je.values() : [])
            if (e.bank && e.bank.ort === ort) {
                b = e.bank;
                e.bank = null;
            }
        const [wm, key] = [this.state.worldMeta, "flur:" + String(ort).slice(4)];
        const l = wm && wm.erdbau ? wm.erdbau[key] : null;
        if (!Array.isArray(l)) return false;
        const nass = b && b.w && b.w.nass !== undefined ? b.w.nass : this._erdbauAmWasser(globalThis.__gelaendeCore.erdbauNormal(l)); // prettier-ignore
        return this._ortGrundFaellt(key, nass);
    }
    // DIE BANK GIBT HER (die Naht des Abschieds, `_erdbauAbschiedTakt`): die Bänke `key` („flur:…“) fallen, wenn ihr Ort jenseits der
    // Ferne der Dörfer steht (sein Anker weiter als `STADT_FERNE.reichM` — dort fragt `_stadtFerneTakt` ihn nie wieder, seine Bänke
    // lagen bis hier für immer) oder keiner sie mehr trägt; naht der Spieler, legt `_ferneBankTakt` sie neu. → ob sie fielen
    _ferneBankGibtHer(key, p) {
        const [F, ort, R] = [this.state.stadtFerne, "ort:" + key.slice(5), AnazhRealm.STADT_FERNE.reichM];
        for (const e of F ? F.je.values() : [])
            if (e.bank && e.bank.ort === ort && (e.ox - p.x) ** 2 + (e.oz - p.z) ** 2 <= R * R) return false;
        return this._ferneBankFaellt(ort);
    }
    _ferneWegeFallen(F, e) {
        if (e && e.bank) this._ferneBankFaellt(e.bank.ort); // die Bänke des alten Plans fallen mit seinen Gassen (flur5)
        if (e && e.band) this._stadtFerneBand(F, e, false);
        const w = e && e.wege;
        if (!w) return;
        e.wege = null;
        if (this._stlWegeKeys) this._stlWegeKeys.delete(w.mk); // nach der Reise leer (WELT_GRENZE.gedaechtnis)
        const wk = this._wegeKarteEnsure();
        const box = w.box;
        const i = box ? wk.siedlungen.indexOf(box) : -1;
        if (i < 0) return;
        wk.siedlungen.splice(i, 1);
        if (wk.raeumen.includes(box)) wk.raeumen.splice(wk.raeumen.indexOf(box), 1);
        if (this._wegeFallSammel) return void this._wegeFallSammel.push(box); // die Reise fällt alles in EINEM Gang
        this._grundrissFaellt(box.x0, box.z0, box.x1, box.z1);
        for (const stufe of wk.stufen) if (stufe.zentriert) this._wegeStufeMalen(stufe, null, null, box);
        this._setzerBucht(box, -1);
    }
    // DIE LEIBER EINER ADRESSE (A167, Satz 8: der Schlüssel trägt jede Eingabe): jede Masse der Ferne (`F.je`, Schlüssel nur die
    // Zelle „cx,cz“), jede Siedlung der Wege-Karte (`wk.siedlungen`: Pflaster der Genesis, Gassen, „ferne:“/„netz:“-Wege) und jedes
    // Stück der Einfriedung trägt die Adresse, an der es entstand (`ort`, `_reiseOrtSchluessel`). Die Reise (`_ortTausch`) lässt
    // jedes fremde fallen, die Welt am Ziel legt ihre eigenen aus ihrem Gesetz. Bis hier lebten die drei Behälter je Seite: nach
    // heim → fern stand das Pflaster der Heimat am Ziel, nach dem dritten Besuch ihre Häuser dazu, zwei davon schwebend (OMEN
    // 16.12., −50,51/−98,29). → die Zahl der gefallenen
    // DER ALTE ORT FÄLLT IN EINEM GANG (platz52, A162): bis hier fiel jede Box einzeln — je Box das Gitter der Grundrisse am Ort
    // und je Stufe der Kasten neu gemalt; bei der Reise fallen ALLE, das hielt ein Bild 13,9 s (CDP-Profil, reise 30 31). Nun
    // sammeln die Fallenden ihre Boxen (`_wegeFallSammel`), danach fällt das Gitter einmal ganz und jede Stufe malt einmal neu.
    _ortFremdeFallen(ortK) {
        const wk = this.state.wegeKarte;
        const faellt = (this._wegeFallSammel = []);
        let n = 0;
        try {
            n = this._stadtFerneFallen((e) => e.ort !== ortK);
            const fremd = new Set(wk ? wk.siedlungen.filter((b) => b.ort !== ortK) : []);
            for (const L of fremd.size ? [wk.siedlungen, wk.raeumen] : []) {
                let w = 0;
                for (let i = 0; i < L.length; i++) if (!fremd.has(L[i])) L[w++] = L[i];
                L.length = w;
            }
            for (const box of fremd) if (box.x0 <= box.x1) faellt.push(box);
            n += fremd.size;
        } finally {
            this._wegeFallSammel = null;
        }
        this._ferneWegeMerken(faellt);
        if (faellt.length) {
            this._grundrissFaellt(); // ohne Kasten: das Gitter des alten Orts fällt ganz
            for (const stufe of this._wegeKarteEnsure().stufen) if (stufe.zentriert) this._wegeStufeMalen(stufe);
            for (const box of faellt) this._setzerBucht(box, -1);
        }
        const E = this.state.einfriedung;
        for (const [k, e] of E ? [...E] : []) if (e.ort !== ortK) (this._einfriedungFaellt(k), n++);
        return n;
    }
    // die Massen der Ferne, die `weg(e)` nennt, fallen samt Losen, Gassen-Box, Band und Bänken; der Takt (`_stadtFerneTakt`) legt
    // ihre Kacheln neu. Leser: die Reise (`_ortFremdeFallen`, die fremde Adresse) und die Form (A201, der Leser „ferneForm“: die Masse
    // trägt die Fassung der Form, unter der sie stand — eine neue Form lässt die alten fallen). → die Zahl der gefallenen
    _stadtFerneFallen(weg) {
        let n = 0;
        const F = this.state.stadtFerne;
        for (const [k, e] of F ? [...F.je] : [])
            if (weg(e)) {
                this._stadtFerneLoesen(F, e);
                if (e.los) this._stadtFerneLoseFallen(F, e);
                this._ferneWegeFallen(F, e); // Gassen-Box, Band und Bänke
                F.je.delete(k);
                n++;
            }
        return n;
    }
    // der Nerv der Reise (`_weltbildLuecken`, Term „reise“): die gezeichneten Leiber, deren Adresse nicht `ortK` ist — er zählt die
    // drei Behälter selbst (`AnazhRealm.reiseOrtFremde`), keine Liste von Hand
    _ortLeiberFremd(ortK = this._reiseOrtSchluessel()) {
        const [F, wk, E] = [this.state.stadtFerne, this.state.wegeKarte, this.state.einfriedung];
        return AnazhRealm.reiseOrtFremde(ortK, F && F.je.values(), wk && wk.siedlungen, E && E.values());
    }
    // (rein) wie viele Einträge der Behälter eine andere Adresse tragen als `ortK` → Zahl
    static reiseOrtFremde(ortK, ...behaelter) {
        let n = 0;
        for (const B of behaelter) for (const e of B || []) if (e && e.ort !== ortK) n++;
        return n;
    }
    // DIE GASSEN UND ÄCKER DER FERNE REISEN MIT IHRER ADRESSE (A162, Koordinator 18.12.: „die Ankunft an einem Ort, an dem ich
    // 30 min vorher stand, baut die Äcker neu“): die Reise lässt jeden Kasten der verlassenen Adresse fallen (`_ortFremdeFallen`),
    // und jeder Ort legte seine Gassen und Äcker danach neu im Gang (`_stlWegeRaten`, 3 ms je Takt, ein Ort je Takt) — OMEN :4851
    // heim → 48 84 → heim: 468 von 3 712 Äckern nach 1 s, 867 nach 5 s. Der Kasten ist Gedächtnis seines Plans (Schlüssel `mk`:
    // Ort, Saat, Mitte; dazu Adresse und Stand der Pläne): er geht ins Gedächtnis der Adresse und tritt am Ziel wieder ein, wenn
    // derselbe Plan dort steht. Je Adresse die Kästen ihres letzten Verlassens, höchstens `FERNE_WEGE_ORTE` Adressen.
    _ferneWegeMerken(faellt) {
        const J = this._wirtSammler("_ferneWegeJe", () => new Map()); // Gedächtnis des Wirts: der Abschied der Welt lässt es stehen
        const stand = this._ortPlanStand | 0;
        for (const box of faellt) {
            if (!box.ferneWege || !box.ort) continue;
            if (!J.has(box.ort)) J.set(box.ort, new Map());
            J.get(box.ort).set(box.ferneWege, { box, stand });
        }
        while (J.size > 4) J.delete(J.keys().next().value); // FERNE_WEGE_ORTE: die älteste Adresse fällt
    }
    // der gemerkte Kasten des Schlüssels `mk` an der Adresse hier tritt wieder ein (Register, Gitter der Grundrisse, Kasten der
    // Stufen, Bilanz des Setzers), wenn sein Plan (`plan`) und der Stand der Pläne gelten → der Kasten | null
    _ferneWegeWieder(mk, plan) {
        const ortK = this._reiseOrtSchluessel();
        const J = this._ferneWegeJe && this._ferneWegeJe.get(ortK);
        const m = J && J.get(mk);
        if (!m) return null;
        J.delete(mk);
        if (m.stand !== (this._ortPlanStand | 0) || m.box.plan !== plan) return null;
        const riss = AnazhRealm.ferneWegeWiederBruch(m.box, mk, ortK);
        if (riss) {
            this._bruchMelden(`FERNE: ${riss} (Täter siedlung-wege.js _ferneWegeMerken)`);
            return null;
        }
        const [wk, box] = [this._wegeKarteEnsure(), m.box];
        wk.siedlungen.push(box);
        if (box.formen.length) wk.raeumen.push(box); // was am Ziel schon auf Weg und Acker wuchs, räumt der Takt
        (this._stlWegeKeys || (this._stlWegeKeys = new Set())).add(mk);
        this._grundrissFaellt(box.x0, box.z0, box.x1, box.z1);
        for (const stufe of wk.stufen) if (stufe.zentriert) this._wegeStufeMalen(stufe, null, null, box);
        if (box.x0 < box.x1) this._setzerBucht(box, 1);
        return box;
    }
    // (rein) DER NERV DES GEMERKTEN KASTENS: ein Gedächtnis ist nie falsch — der Kasten, der unter `mk` an der Adresse `ortK`
    // wieder eintritt, trägt genau diesen Schlüssel, diese Adresse und die Saat und Mitte seines Plans, aus denen `mk` gerechnet
    // ist (`_stadtFerneTakt`) → null | Text
    static ferneWegeWiederBruch(box, mk, ortK) {
        if (!box || box.ort !== ortK) return `der Kasten ${mk} gehört ${box ? box.ort : "keinem"}, nicht ${ortK}`;
        const soll = ":" + ((box.plan && box.plan.seed) >>> 0) + ":" + Math.round(box.ox) + "," + Math.round(box.oz);
        if (box.ferneWege !== mk || !String(mk).endsWith(soll))
            return `der Kasten trägt ${box.ferneWege} mit Saat und Mitte ${soll} — gemerkt unter ${mk}`;
        return null;
    }
    // Die Boden-Schichten EINES Settlement-Exports (Straßen · Feldwege · Platz · Äcker) in die Wege-Karte und die
    // Zäune in den Satz der Einfriedung — verankert am `origin`, je Form Wasser-bewacht (`_nassAt`; Fluss-Querungen
    // bleiben offen, die bruecken-Schicht reist unkonsumiert). `key` = Session-Gedächtnis (kein Doppel-Bau je Boot). `nurWege`:
    // ein neuer Plan desselben Orts (`_ortNeuRechnen`) — Zaun und Mauer stehen schon. Die Formen merken ihren Plan (`plan`).
    // JEDE FORM DES PLANS WIRD GEMALT (w28-stadt-grund): die Kosten binden an das Fenster jeder Stufe (der Maler malt nur, was in
    // ihm liegt, `_wegeKarteMale`), nie an eine Zahl. Bis hier hielt eine stille Kappe von 900 Formen je Plan: die Metropole von
    // stadt-voll („dorf 7 300") trägt 1 646 Gassen- und Feldweg-Stücke, gemalt wurden die ersten 900 — ihr Platz, alle 300 Vorplätze
    // und die 47 Äcker fielen ungenannt, 76,9 % des Grunds vor den Türen trug Wiese (Halme kniehoch in Gasse und Vorplatz).
    _stlWegeBuild(plan, origin, key, nurWege) {
        for (const g = this._stlWegeRaten(plan, origin, key, nurWege); ;) {
            const s = g.next();
            if (s.done) return s.value;
        }
    }
    // eine Rate eines Gangs unter der Frist `ms` (mindestens ein Schritt): true, wenn der Gang durch ist
    _gangRate(g, ms) {
        const t0 = performance.now();
        do if (g.next().done) return true;
        while (performance.now() - t0 < ms);
        return false;
    }
    // DER WEGE-BAU IN RATEN (w28-stadt-netz, Lehre 14): derselbe Bau als Gang — nach jedem Stück (Gasse, Fläche, Tafel, Vorplatz,
    // Front, Acker) eine Rate (`yield` mit dem Namen des Stücks), der Abschluss in der letzten; die Siedlung steht von der ersten Form an im Register der
    // Karte (ein Umzug des Fensters zwischen zwei Raten malt, was schon liegt). Leser: der Gang des Erlebnisses (`_dorfErlebnis`:
    // je Zug-Schritt eine Rate) und `_stlWegeBuild` (alle Raten in einem Zug — jeder andere Rufer). Bis hier legte das Erwachen
    // die Wege eines Orts in EINEM Stück: die Kachel einer Stadt trägt rund 2 000 Formen, 227–257 ms in einem Bild (GTX, 15.11.).
    *_stlWegeRaten(plan, origin, key, nurWege) {
        if (!plan || !origin || !this.state.scene) return 0;
        if (!this._stlWegeKeys) this._stlWegeKeys = new Set(); // Instanz-Feld (die _editSaveTimer-Klasse)
        if (key && this._stlWegeKeys.has(key)) return 0;
        if (key) this._stlWegeKeys.add(key);
        const wk = this._wegeKarteEnsure();
        let n = 0;
        // Die Siedlung merkt ihre Formen samt Hülle (der Fenster-Umzug verwirft ferne Siedlungen in O(1)).
        const box = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity, formen: [], plan, ox: origin.x, oz: origin.z, ort: this._reiseOrtSchluessel() }; // prettier-ignore
        wk.siedlungen.push(box); // von der ersten Form an im Register (leer fällt sie am Ende wieder heraus)
        const form = (f) => {
            box.formen.push(f);
            for (const stufe of wk.stufen) if (stufe.zentriert) this._wegeKarteMale(stufe, f);
            const r = AnazhRealm._wegeFormRadius(f);
            const fx0 = Math.min(f.ax, f.bx) - r;
            const fx1 = Math.max(f.ax, f.bx) + r;
            const fz0 = Math.min(f.az, f.bz) - r;
            const fz1 = Math.max(f.az, f.bz) + r;
            this._wegeGangRegt("wege", fx0, fz0, fx1, fz1);
            box.x0 = Math.min(box.x0, fx0);
            box.x1 = Math.max(box.x1, fx1);
            box.z0 = Math.min(box.z0, fz0);
            box.z1 = Math.max(box.z1, fz1);
            n++;
        };
        // DER BELAG DER GASSE (fachwerk BELAG_GESETZ: Rang × Größe × Jahr): die Gasse trägt Kanal und Vorzeichen ihres Belags wie die
        // Flächen des Genesis-Orts. Die FORM bleibt die Fahrbahn (`halb` = w/2: an ihr messen die Natur-Wand, die Laterne am
        // Wegrand und der Vorplatz); das Pflaster deckt dazu den Gehweg bis zur Bauflucht als gemalten `saum` (fachwerk
        // `gassenBreite` − w, je Seite) — der Maler und die Hülle lesen ihn, sonst niemand. Bis w28-stadt-boden malte der Wirt jede
        // Gasse als getretene Erde (Kanal 0): die Hauptgasse der Metropole stand in Halmen (Auge 10.11., „dorf 7 300“).
        // Eine Art, die die Karte nicht kennt, wirft laut (kein stiller Rückfall auf Erde).
        const FC = globalThis.__fachwerkCore;
        const belagVon = (art, wer) => {
            const B = AnazhRealm.WEGE_KARTE.belag[art];
            if (!B) throw new Error(`Wege-Karte: ${wer} trägt den Belag „${art}", den der Boden nicht kennt`);
            return B;
        };
        const strasse = (pts, w, belag, saum, art) => {
            if (!Array.isArray(pts)) return;
            const B = belagVon(belag, "eine Gasse");
            for (let i = 0; i + 1 < pts.length; i++) {
                const ax = origin.x + pts[i].x;
                const az = origin.z + pts[i].z;
                const bx = origin.x + pts[i + 1].x;
                const bz = origin.z + pts[i + 1].z;
                if (!(Math.hypot(bx - ax, bz - az) > 0.01)) continue;
                if (!this._landAt((ax + bx) / 2, (az + bz) / 2, 0.2)) continue; // die Wasser-Wand
                form(AnazhRealm._wegStueck(B, ax, az, bx, bz, w, saum, art));
            }
        };
        // DIE RATE IST EIN STÜCK (A162 2, OMEN :4851 18.12.: je 12 Gassen eine Rate hielt der Bau eines fernen Orts noch 130 ms
        // in EINER Rate — Flächen, Tafeln, Äcker und der Abschluss liefen ohne): nach jedem Stück eine Rate, der Treiber misst die
        // Zeit (`_gangRate`, der Gang des Orts, die Fahrbahn) — eine Rate kostet ein Stück, nie einen Ort
        for (const rd of plan.roads || []) {
            const Q = FC.wegQuerschnitt(plan, rd);
            strasse(rd.pts, Q.fahrM, Q.belag, Q.gehM, Q.art);
            yield "gasse";
        }
        for (const fw of plan.feldwege || []) {
            const Q = FC.wegQuerschnitt(plan, fw, true);
            strasse(fw.pts, Q.fahrM, Q.belag, Q.gehM, Q.art);
            yield "feldweg";
        }
        // DIE FLÄCHEN EINES PLANS (fachwerk `zonen`, der Genesis-Ort): jede Fläche mit Belag in ihrem Kanal und Vorzeichen
        // (`WEGE_KARTE.belag`), gemalt mit dem Rand ihres Gesetzbuchs (`zone`, `genesisZoneRand`) — eine Art, die die Karte nicht
        // kennt, wirft laut (kein stiller Rückfall auf Erde). Das Wasser des Plans, das nach einer Fläche kommt, nimmt sie aus
        // (`ohne`: der Rasen des Ufers malt nicht in den Teich); der Rasen ist kein Weg der Natur-Wand (`sperr` −∞ — die Flächen des
        // Orts urteilt `_genesisFlaeche`).
        // DER GRUND DES FELDS IST WIESE (w28-stadt-grund): das Feld des Orts (Zone `feld`, der Gürtel des Genesis-Orts — der Wald des
        // Felds in Park-Gestalt) trägt den Rasen des Gras-Gesetzes; was eine Fläche des Plans erklärt (Weg, Pflaster), liegt darüber
        // (die positive Art schlägt die negative, das Pflaster deckt), das Wasser des Plans nimmt sich aus (`ohne`), die Natur-Wand
        // liest ihn nicht (`sperr` −∞: die Bäume des Felds stehen). Bis hier malte der Maler nur Flächen: unter dem gelichteten
        // Feld lag der Waldboden der Geologie ohne Grün — am Genesis-Ort 19 von 100 Rasterzellen nackte Erde im Gürtel (Ankunft:
        // das halbe Bild braune Rausch-Erde bis an die Baumreihe).
        const zonen = plan.zonen || [];
        for (let i = 0; i < zonen.length; i++) {
            const q = zonen[i];
            // jede Zone, die einen Belag erklärt — die Fläche wie das Gehege und sein Graben (w28-gehege: bis hier malte der Maler
            // nur die Art `flaeche`; Gehege und Graben lagen unter dem Schau-Rasen des Zoos, der Graben war im Bild nicht zu lesen)
            const belag = q.art === "feld" ? "gras" : q.belag || null;
            if (!belag) continue;
            const B = AnazhRealm.WEGE_KARTE.belag[belag];
            if (!B)
                throw new Error(
                    `Wege-Karte: die Fläche ${q.name} trägt den Belag „${belag}", den der Boden nicht kennt`
                );
            // DER RASEN TRÄGT DEN WUCHS DES ORTS (Reise, Welle 3: die Tafel `ortGesetz(teil).wuchs`, die Heimat 1): wo das Klima die
            // Krautschicht nicht trägt oder die Zeit keine Gräser kennt, liegt unter der Fläche der Grund des Orts (Sand, Schnee,
            // Streu) — der Rasen malt mit seinem Anteil, ohne Anteil gar nicht.
            const rasen = B.kanal === 0 && B.wert < 0;
            const WO = this._gelaende().ort.wuchs;
            const anteil = rasen ? WO.decke * WO.gras : 1;
            if (!(anteil > 0)) continue;
            const h = q.huelle;
            const ohne = zonen
                .slice(i + 1)
                .filter(
                    (w) =>
                        w.art === "wasser" &&
                        w.huelle[0] < h[2] &&
                        w.huelle[2] > h[0] &&
                        w.huelle[1] < h[3] &&
                        w.huelle[3] > h[1]
                );
            const zoneForm = (zq, zh) => {
                const ax = origin.x + (zh[0] + zh[2]) / 2;
                const az = origin.z + (zh[1] + zh[3]) / 2;
                form({
                    typ: "zone",
                    q: zq,
                    ohne,
                    ox: origin.x,
                    oz: origin.z,
                    kanal: B.kanal,
                    wert: B.wert * anteil,
                    ax,
                    az,
                    bx: ax,
                    bz: az,
                    halb: 0,
                    ...(rasen ? { sperr: -Infinity } : {}),
                });
            };
            if (q.form !== "band" || q.pts.length < 3) {
                zoneForm(q, h);
                yield "flaeche";
                continue;
            }
            // DAS BAND JE STÜCK (die Kosten am Weg, nie an seiner Hülle): sein Rand ist das Minimum der Ränder seiner Stücke
            // (fachwerk `laufAbstand` − w/2, je Stück dieselbe Rechnung), das Gewicht fällt mit dem Rand, und der Maler nimmt je
            // Texel das stärkste — je Stück eine Form mit seiner eigenen Hülle malt dieselben Bytes. Bis hier malte das Band
            // jedes Texel seiner GANZEN Hülle gegen jedes Stück (feldweg_6: 31 Stücke über 56 × 182 m): der Genesis-Ort hielt
            // den Haupt-Faden beim ersten Zentrieren der Karte 539 ms (gate:fahr-leben, die Fahr-Bahn, Bild 20).
            for (let j = 1; j < q.pts.length; j++) {
                const [a, b] = [q.pts[j - 1], q.pts[j]];
                const zh = [
                    Math.min(a.x, b.x) - q.w / 2,
                    Math.min(a.z, b.z) - q.w / 2,
                    Math.max(a.x, b.x) + q.w / 2,
                    Math.max(a.z, b.z) + q.w / 2,
                ];
                zoneForm({ ...q, pts: [a, b], huelle: zh }, zh);
                yield "band";
            }
        }
        // Der PLATZ (Anger/Markt) — ein gedrehtes Rechteck im Belag seines Gesetzes (fachwerk `platzBelag`: Erde, oder Pflaster
        // ab dem Markt seiner Zeit); ein Gras-Anger bleibt Wiese: er malt keinen Boden-Kanal (`kanal` −1), und die Natur-Wand
        // hält sein Inneres frei wie das Gesetzbuch des Dorfs (fachwerk-core: kein Baum tiefer als 1 m im Anger, `sperr` −1
        // statt des Stamm-Rands).
        const pz = plan.platz;
        if (pz && Number.isFinite(pz.cx) && Number.isFinite(pz.ex)) {
            const wx = origin.x + pz.cx;
            const wz = origin.z + pz.cz;
            const pb = FC.platzBelag(plan);
            const anger = pb === "gras";
            const PB = anger ? null : belagVon(pb, "der Platz");
            if (this._landAt(wx, wz, 0.2))
                form({
                    typ: "kasten",
                    kanal: anger ? -1 : PB.kanal,
                    ...(anger ? {} : { wert: PB.wert }),
                    ax: wx,
                    az: wz,
                    bx: wx,
                    bz: wz,
                    ex: pz.ex,
                    ez: pz.ez,
                    phi: pz.phi || 0,
                    halb: 0,
                    ...(anger ? { sperr: -1 } : {}),
                });
            // DER GRUND DER TAFEL (leib-ruhe-1 12, Folge-Welt-Bild l11-dorf-jetzt: Halme wuchsen durch Bank und Tischbock): wo die
            // Sitzgruppe steht, ist der Boden getreten — der Raum ihrer Form (koerper `tafelForm`: hu längs, hw quer samt dem Rücken
            // des Sitzenden, `_ortTafeln`) um das Band des Malers (2 · randM) gewachsen, im Belag des Platzes; auf dem Gras-Anger
            // getretene Erde. Dieselbe Form liest die Wiese (`_pfadFeldAt`) und die Natur-Wand (`_aufWeg`).
            const KC = globalThis.__koerperCore;
            const TF = KC.tafelForm();
            const TB = belagVon(anger ? "weg" : pb, "eine Tafel");
            const RT = 2 * AnazhRealm.WEGE_KARTE.randM;
            for (const t of this._ortTafeln(plan)) {
                const tx = origin.x + t.x;
                const tz = origin.z + t.z;
                if (!this._landAt(tx, tz, 0.2)) continue;
                form({ typ: "kasten", kanal: TB.kanal, wert: TB.wert, ax: tx, az: tz, bx: tx, bz: tz, ex: TF.hu + RT, ez: TF.hw + RT, phi: t.th, halb: 0 }); // prettier-ignore
                yield "tafel";
            }
        }
        yield "platz";
        // DIE VORPLÄTZE (K66, Augen-Runde 15.10.: Gras wuchs über die Türtreppe): vor jedem Eingang liegt getretene Erde bis an den Weg —
        // Grundriss gegen Natur gilt für Treppe und Vorplatz wie für den Weg. Die Fläche ist die Erdbau-Platte des Vorplatzes selbst (fachwerk
        // `ortPlan`, Marke `vorplatz`, im Erdbau der Welt, `_erdbauRoh`) samt dem Saum der Gasse (`vorplatzBoden`) — Akt, Dorf-Zug und
        // Wege-Rebuild aus dem Export lesen dieselbe Platte; bis K66 malte der Wirt eine eigene Fläche von 1,6 m Tiefe, die Platte reichte
        // bis zur Gasse, dazwischen wuchs Wiese. Beim HOF-Haus dazu die Stufe vor der Haustür im Hof (fachwerk `eingangVon`). Die Wiese
        // (`_pfadFeldAt`) und die Natur-Wand (`_aufWeg`) lesen dieselbe Form.
        // Der Vorplatz trägt den Belag seiner Gasse (fachwerk `belagAm` an seinem Gassen-Ende): vor dem Pflaster liegt Pflaster bis an
        // die Schwelle, vor der Erd-Gasse getretene Erde — sonst stünde je Tür ein Erd-Fleck im Kopfstein.
        const kasten = (vp, belag) => {
            if (!vp || !this._landAt(vp.cx, vp.cz, 0.2)) return;
            const B = belagVon(belag || "weg", "ein Vorplatz");
            form({
                typ: "kasten",
                kanal: B.kanal,
                wert: B.wert,
                ax: vp.cx,
                az: vp.cz,
                bx: vp.cx,
                bz: vp.cz,
                ex: vp.ex,
                ez: vp.ez,
                phi: vp.phi || 0,
                halb: 0,
            });
        };
        let reich = 0; // so weit reicht der Plan um seinen Ursprung (dieselbe Hülle wie die Ort-Wahl, `_ortWahl`)
        for (const s of plan.slots || []) reich = Math.max(reich, Math.hypot(s.x || 0, s.z || 0) + 16);
        // Der Maler malt weich (±`WEGE_KARTE.randM`, `_wegeFormGewicht`): zwei Formen, die sich nur berühren, tragen an ihrer Naht je
        // die Hälfte — dort wuchs die Wiese mit 54 % ihrer Dichte zwischen Gasse und Stufe (K66, Prüfung 1: Bild tuer2, das Feld
        // fiel auf 0,5; an der Schwelle, wo die Fläche an der Hauswand endet, auf 0,8). Der Boden des Vorplatzes greift darum um den
        // Rand des Malers unter die Schwelle und um sein ganzes Band (2 · randM) über den Saum hinaus in die Gasse (mit einem randM
        // blieben am Akt zwei Häuser bei 0,89 am Rand der Gasse). Ebenso quer: um ein randM über jede Flanke der Platte — sonst trug die
        // Flanke der Stufe das Feld 0,5 und die Wiese stand dort mit der Hälfte ihrer Dichte auf der Platte (K66, Prüfung 3: Bild tuer2,
        // Halme über der Stufe; gate:settlement Teil O misst die ganze Breite).
        const RW = AnazhRealm.WEGE_KARTE.randM;
        for (const p of this._erdbauRoh())
            if (p.vorplatz != null && Math.hypot(p.cx - origin.x, p.cz - origin.z) <= reich) {
                yield "vorplatz";
                const b = FC.vorplatzBoden(p);
                const sn = Math.sin(b.phi);
                const cs = Math.cos(b.phi);
                kasten(
                    {
                        cx: b.cx - (sn * RW) / 2,
                        cz: b.cz - (cs * RW) / 2,
                        phi: b.phi,
                        ex: b.ex + RW,
                        ez: b.ez + 1.5 * RW,
                    },
                    // das Gassen-Ende der Platte (plan-lokal): dort liest sie den Belag ihrer Gasse oder ihres Platzes
                    FC.belagAm(plan, b.cx - sn * b.ez - origin.x, b.cz - cs * b.ez - origin.z, 2 * RW) || "weg"
                );
            }
        for (const sl of plan.slots || []) {
            if (!sl.tuer || !FC.eingangVon(sl).hof) continue;
            const st = FC.vorplatzFlaeche(sl, undefined, true);
            if (st)
                kasten({
                    cx: origin.x + st.cx,
                    cz: origin.z + st.cz,
                    phi: st.phi,
                    ex: st.ex + RW,
                    ez: st.ez + RW,
                });
            yield "hof";
        }
        // DIE FRONT BIS ZUR FAHRBAHN (omen-b 4.12., Markt Lusi: vor dem Block rechts lag zwischen Sockel und Pflaster ein Grasstreifen,
        // die Stufe endete auf ihm): steht die Fassade hinter der Bauflucht ihres Wegs, malt die ganze Front (Breite `tuer.W`) den
        // Belag des Wegs, den sie trifft (`belagAm`), von der Wand bis an ihn — je Ecke und Tür die Tiefe, die größte gilt.
        // DIE GASSEN AN DER FRONT (A162 2, OMEN :4851 18.12.: `belagAm` misst jeden Punkt gegen jede Gasse des Plans, die Front
        // fragt je Haus bis 69-mal — ein Ort von 282 Häusern hielt den Wege-Bau 4 462 ms in einem Bild): die Front fragt einen
        // Plan, der nur die Gassen trägt, deren Bauflucht ihre Punkte erreichen kann (Abstand zur Mitte des Hauses ≤ Reichweite
        // der Front + größte halbe Gassenbreite) — dasselbe Urteil, dieselbe Reihenfolge der Gassen, der Rest des Plans geerbt.
        let halbMax = 0;
        for (const rd of plan.roads || []) halbMax = Math.max(halbMax, FC.gassenBreite(plan, rd) / 2);
        const planAm = (x, z, r) => {
            const roads = (plan.roads || []).filter((rd) => AnazhRealm.wegNaheAm(rd.pts, x, z, r + halbMax));
            return Object.create(plan, { roads: { value: roads } }); // auch am gefrorenen Plan
        };
        for (const sl of plan.slots || []) {
            const tu = sl.tuer;
            if (!tu || !Number.isFinite(tu.W) || !Number.isFinite(tu.z) || FC.eingangVon(sl).hof) continue;
            yield "front";
            const c = Math.cos(sl.phi || 0);
            const s = Math.sin(sl.phi || 0);
            let tief = -1;
            let belag = null;
            const vorn = planAm(sl.x, sl.z, Math.hypot(tu.W / 2, Math.abs(tu.x || 0), Math.abs(tu.z) + 4.4) + 0.01);
            for (const lx of [-tu.W / 2, tu.x || 0, tu.W / 2]) {
                for (let t = 0; t <= 4.4; t += 0.2) {
                    const lz = tu.z - t;
                    const b = FC.belagAm(vorn, sl.x + lx * c + lz * s, sl.z - lx * s + lz * c, 0);
                    if (b) {
                        if (t > tief) tief = t;
                        belag = belag || b;
                        break;
                    }
                }
            }
            if (tief <= 0) continue;
            const lz = tu.z - tief / 2;
            kasten(
                {
                    cx: origin.x + sl.x + lz * s,
                    cz: origin.z + sl.z + lz * c,
                    phi: sl.phi || 0,
                    ex: tu.W / 2 + RW,
                    ez: tief / 2 + RW,
                },
                belag
            );
        }
        // Die ÄCKER (felder-Schicht): je Parzelle der Flur (fachwerk `flurPlan`, Plan v2 `felder`) ein gedrehtes Acker-Rechteck
        // (Kanal G) — die Flur lebt im Boden, wo der Wirt sie liegen lässt (`_ackerLiegt`, dasselbe Urteil liest die Orte der Bewohner);
        // die Gehre am Weg (flur-core `gehre`, flur26) liegt, wo ihr Streifen liegt — ein Besitz, ein Urteil, keine Gehre ohne Streifen
        for (const fd of plan.felder || []) {
            if (!fd || !Number.isFinite(fd.cx) || !Number.isFinite(fd.ex)) continue;
            const wx = origin.x + fd.cx;
            const wz = origin.z + fd.cz;
            if (!this._ackerLiegt(origin.x + (fd.gehre || fd).cx, origin.z + (fd.gehre || fd).cz)) continue;
            // DAS LOS DES ANTEILS (flur29, flur-core `flurLos`, gelesen von `flurStreifenZelge`): je Streifen fest aus der Lage seiner
            // Mitte im Plan — die Gehre trägt das Los ihres Streifens (ein Besitz, ein Tag der Arbeit)
            const los = globalThis.__flurCore.flurLos((fd.gehre || fd).cx, (fd.gehre || fd).cz);
            form({
                typ: "kasten",
                kanal: 1,
                ax: wx,
                az: wz,
                bx: wx,
                bz: wz,
                ex: fd.ex,
                ez: fd.ez,
                phi: fd.phi || 0,
                halb: 0,
                keil: fd.keil, // die Gehre am Stoß: der Keil schneidet den Kasten (flur27)
                zelge: fd.zelge, // die Zelge der Parzelle (fachwerk `flurPlan`): der Boden-Stoff färbt sie nach ihrer Rolle im Jahr
                los,
            });
            // DER ACKER GEHÖRT SEINEM PLAN (der Körper des Ackers, `_ackerKoerperTakt`; das Verb `bestellen`, `_ackerAt`): er steht
            // in der Form-Liste seines Plans in der Wege-Karte (`box.aecker`, gelesen über `_aecker`) und fällt mit ihr
            (box.aecker || (box.aecker = [])).push({ x: wx, z: wz, phi: fd.phi || 0, ex: fd.ex, ez: fd.ez, keil: fd.keil, zelge: fd.zelge, los }); // prettier-ignore
            yield "acker";
        }
        const weide = this._gemarkungWeide(plan, origin, box.aecker);
        if (weide) form(weide);
        yield "weide";
        // die Flur des Orts nennt ihre Sprosse (mensch.nahrung.flur S2) — JEDE gelegte Fläche misst, auch die neu abgeleitete ohne Schlüssel
        if (plan.flur) this._flurSprosse(plan, origin, key, box);
        yield "flur";
        if (key) this._gartenSprosse(plan, origin, key); // der Garten des Orts nennt seine (mensch.nahrung.jenseits S1)
        yield "garten";
        if (key && Array.isArray(plan.slots)) {
            this._flotteSprosse(plan); // die Flotte des Orts nennt ihre (mensch.fahrzeug.gestalt S1)
            yield "flotte";
            this._werkeSprosse(origin, key); // seine Werke, Gleiter und Floß (mensch.fahrzeug.form S3 · S4)
        }
        yield "sprossen";
        if (box.formen.length) {
            wk.raeumen.push(box); // was schon auf Weg, Platz und Acker wuchs, räumt der Takt (`_wegeRaeumen`)
            this._grundrissFaellt(box.x0, box.z0, box.x1, box.z1); // die Natur-Wand kennt die neue Fläche (`_aufWeg`)
        } else wk.siedlungen.splice(wk.siedlungen.indexOf(box), 1); // ein Plan ohne Form steht nicht im Register
        yield "grundriss";
        // der Feldweg zwischen den Orten weicht dem, was jetzt im Register steht (`_wegenetzWeicht`, flur16): Acker und Grundriss
        if (box.formen.length && (box.aecker || Array.isArray(plan.slots))) this._wegenetzWeicht(box);
        yield "wegenetz";
        // der Acker weicht dem Weg eines fremden Plans (`_flurWeicht`, flur17): wer über fremdem Acker liegt, plant ihn neu
        if (box.formen.length && (Array.isArray(plan.slots) || Array.isArray(plan.zonen))) this._flurWeicht(box);
        for (const stufe of wk.stufen) if (stufe.zentriert) this._wegeSchichtHoch(stufe.tex, stufe.schicht);
        // DIE ERSTE SIEDLUNG zentriert die Karte SOFORT: die Wiese über ihr wächst neu (die Bilanz des Setzers, `_setzerBucht`,
        // wirft am Beginn von `_tickNahWiese`) und läse vor dem Zentrieren 0 — Halme im Weg.
        const pm = this.state.playerMesh;
        if (pm && wk.stufen.some((s) => !s.zentriert)) this._tickWegeKarte(pm.position);
        if (box.x0 < box.x1) this._setzerBucht(box, 1);
        if (nurWege) return n;
        // ZÄUNE (fences-Schicht): je Segment ein Zaun des Gesetzbuchs (fachwerk `zaunNetz`: Pfosten und zwei Riegel, wie im
        // Labor) im Satz der Einfriedung — bewusst KEIN Blocker, das Dorf bleibt durchlässig. Bis mauer-im-stoff stand je
        // Segment ein Brett von 0,12 × 0,85 m in einem Ton.
        const ortKey = Math.round(origin.x) + "," + Math.round(origin.z);
        let zi = -1;
        for (const fz of plan.fences || []) {
            zi++;
            if (!fz || !Number.isFinite(fz.x0) || !Number.isFinite(fz.x1)) continue;
            const ax = origin.x + fz.x0;
            const az = origin.z + fz.z0;
            const bx = origin.x + fz.x1;
            const bz = origin.z + fz.z1;
            const dx = bx - ax;
            const dz = bz - az;
            const len = Math.hypot(dx, dz);
            if (!(len > 0.4)) continue;
            if (!this._landAt((ax + bx) / 2, (az + bz) / 2, 0.2)) continue;
            const y0 = this.getTerrainHeightAt(ax, az);
            const y1 = this.getTerrainHeightAt(bx, bz);
            if (!Number.isFinite(y0) || !Number.isFinite(y1)) continue;
            this._einfriedungLege(
                "zaun:" + ortKey + ":" + zi,
                plan,
                FC.zaunNetz(len, (y1 - y0) / len, (Math.round(ax * 7) * 73856093) ^ (Math.round(az * 7) * 19349663)),
                (ax + bx) / 2,
                (y0 + y1) / 2,
                (az + bz) / 2,
                Math.atan2(dx, dz)
            );
            n++;
        }
        return n + this._stlMauerBuild(plan, origin);
    }
    // DIE STADTMAUER (siedlung.K2): die Mauer des Exports (fachwerk `dorfLayout` → exportSettlement `mauer`: Segmente zwischen
    // den Toren, Türme) im Satz der Einfriedung (`_einfriedungLege`: der Bau-Stoff der Welt), in Gestalt und Maßen des
    // Gesetzbuchs (fachwerk `mauerNetz` über STADTMAUER und MAUER_GESTALT — dasselbe Netz zeichnet das Labor): Wehrgang,
    // Brustwehr und Zinnen, das Zeltdach des Turms, die Pfähle der Palisade, die begrünte Krone des Walls. Der Fuß liest den
    // Boden an beiden Enden und über die Länge: die Wand reicht `STADTMAUER_FUSS_M` unter den tiefsten Punkt unter ihrer Sehne,
    // die Krone folgt dem Hang (das Stück schert: Stoß und Zinne stehen lotrecht — die starre Kiste kippte mit dem Hang); der
    // Turm steht auf seiner tiefsten Ecke. Was die Wasser-Wand nimmt, steht nicht. Die Natur weicht der Mauer wie dem Anger
    // (`kanal` −1: kein Boden-Kanal, die Natur-Wand hält die Linie frei). Bis K2 strich der Export die Mauer — die Stadt der
    // Welt stand ohne sie.
    // DIE WEHR IHRER ZEIT (mensch.macht.wehrbau#2, fachwerk `MAUER_FORM` über `mauerGestalt`): der Export trägt Form, Maße und
    // Stoff — die Palisade aus Stämmen mit hölzernen Türmen, der Steinring mit Wehrgang und Türmen, die Bastion als niedriger,
    // dicker Wall mit der Brustwehr außen und Bollwerken (je eine Raute, deren Spitze vor den Ring springt) an Stelle der Türme.
    // Bis front-stoff stand jede Epoche in EINER Wand (STADTMAUER, dick 1,6 m, hoch 5,6 m): die Stadt von 1650 trug den Ring von 1350.
    // WAS VOM GEFALLENEN RING STEHT (fachwerk DENKMAL_GESETZ, `plan.denkmal`): ohne Mauer trägt der Plan die Torbauten und Türme, die
    // nach der Entfestigung blieben — die Gestalt des Steinrings ohne Wand, die Bauten vom Gesetz gesetzt (`tore`, `tuerme`); sie
    // stehen wie jedes Stück der Mauer (dasselbe Netz, derselbe Fuß, dieselbe Linie der Natur-Wand).
    _stlMauerBuild(plan, origin) {
        const M = plan && (plan.mauer || plan.denkmal);
        if (!M || !Array.isArray(M.segs) || !this.state.scene) return 0;
        const FC = globalThis.__fachwerkCore;
        if (!M.wand || !M.art)
            throw new Error("_stlMauerBuild: die Mauer trägt keine Form (fachwerk `mauerGestalt`: art, wand)");
        const [W, K, T, BW] = [M.wand, M.krone, M.turm, M.bollwerk];
        const wk = this._wegeKarteEnsure();
        const FUSS = AnazhRealm.STADTMAUER_FUSS_M;
        const ortKey = "mauer:" + Math.round(origin.x) + "," + Math.round(origin.z);
        // die Mauer merkt ihren Plan und ihre Stücke im Satz (`_stlMauerNeu`: sie wächst mit dem Ort)
        const box = {
            x0: Infinity,
            z0: Infinity,
            x1: -Infinity,
            z1: -Infinity,
            formen: [],
            mauerVon: plan,
            stuecke: [],
            ort: this._reiseOrtSchluessel(),
        };
        const form = (f) => {
            box.formen.push(f);
            const r = AnazhRealm._wegeFormRadius(f);
            box.x0 = Math.min(box.x0, f.ax - r, f.bx - r);
            box.x1 = Math.max(box.x1, f.ax + r, f.bx + r);
            box.z0 = Math.min(box.z0, f.az - r, f.bz - r);
            box.z1 = Math.max(box.z1, f.az + r, f.bz + r);
        };
        let n = 0;
        let si = -1;
        for (const sg of M.segs) {
            si++;
            const ax = origin.x + sg.x0;
            const az = origin.z + sg.z0;
            const bx = origin.x + sg.x1;
            const bz = origin.z + sg.z1;
            const dx = bx - ax;
            const dz = bz - az;
            const len = Math.hypot(dx, dz);
            if (!(len > 0.5) || !this._landAt((ax + bx) / 2, (az + bz) / 2, 0.2)) continue;
            const y0 = this.getTerrainHeightAt(ax, az);
            const y1 = this.getTerrainHeightAt(bx, bz);
            if (!Number.isFinite(y0) || !Number.isFinite(y1)) continue;
            let tief = 0;
            for (let k = 1; k < 4; k++) {
                const y = this.getTerrainHeightAt(ax + (dx * k) / 4, az + (dz * k) / 4);
                if (Number.isFinite(y)) tief = Math.max(tief, y0 + ((y1 - y0) * k) / 4 - y);
            }
            const fuss = FUSS + tief;
            const mx = (ax + bx) / 2;
            const mz = (az + bz) / 2;
            const my = (y0 + y1) / 2;
            const yaw = Math.atan2(dx, dz);
            // +x des Stücks zeigt vom Ort weg (`aussen`): dort stehen Brustwehr und Zinnen
            const aussen = Math.cos(yaw) * (mx - origin.x) - Math.sin(yaw) * (mz - origin.z) >= 0 ? 1 : -1;
            const saat = (Math.round(mx * 7) * 73856093) ^ (Math.round(mz * 7) * 19349663);
            const stueck = { art: "wand", lang: len, fuss, steig: (y1 - y0) / len, aussen, saat };
            const sk = ortKey + ":w" + si;
            this._einfriedungLege(sk, plan, FC.mauerNetz(M, stueck), mx, my, mz, yaw);
            box.stuecke.push(sk);
            form({ typ: "segment", kanal: -1, ax, az, bx, bz, halb: Math.max(W.dick, K ? K.dick : 0) / 2 });
            n++;
        }
        // die Türme (Palisade, Steinring) oder die Bollwerke (Bastion: die Raute mit der Seite vor × √2, ihre innere Ecke am Ring);
        // DER STEINRING TRÄGT SEINE TÜRME IM TAKT DER SCHUSSWEITE (wehr `mauerTuerme`, MAUER_GESTALT.bau.turm): je Lauf an den Enden,
        // an den Türmen des Plans und dazwischen ≤ 50 m, vor die Flucht gerückt (+x ins Feld) — bis hier stand je fünfte Ecke des
        // Rings ein Turm (an R 150 m alle 157 m), mitten in der Wand
        const WK = globalThis.__wehrCore;
        let ti = -1;
        for (const t of M.tuerme || (T || BW ? WK.mauerTuerme(M) : [])) {
            ti++;
            const tb = t.halb; // der Halbmesser, über den der Fuß den Boden liest
            const breit = BW ? BW.vor * Math.SQRT2 : 2 * tb; // die Raute des Bollwerks: ihre Seite (wie bis hier)
            const x = origin.x + t.x;
            const z = origin.z + t.z;
            if (!this._landAt(x, z, 0.2)) continue;
            const y = this.getTerrainHeightAt(x, z);
            if (!Number.isFinite(y)) continue;
            let tief = 0;
            for (const [ex, ez] of [
                [-tb, -tb],
                [tb, -tb],
                [-tb, tb],
                [tb, tb],
            ]) {
                const ye = this.getTerrainHeightAt(x + ex, z + ez);
                if (Number.isFinite(ye)) tief = Math.max(tief, y - ye);
            }
            const fuss = FUSS + tief;
            const gier = t.gier; // die Raute: eine Ecke zeigt vom Ort weg; der Steinturm: +x ins Feld
            const tk = ortKey + ":t" + ti;
            const saat = (Math.round(x * 7) * 73856093) ^ (Math.round(z * 7) * 19349663);
            this._einfriedungLege(tk, plan, FC.mauerNetz(M, { art: "turm", fuss, saat }), x, y, z, gier);
            box.stuecke.push(tk);
            form({
                typ: "kasten",
                kanal: -1,
                ax: x,
                az: z,
                bx: x,
                bz: z,
                ex: breit / 2,
                ez: breit / 2,
                phi: gier,
                halb: 0,
            });
            n++;
        }
        // DIE TORBAUTEN (wehr `mauerTore`, MAUER_GESTALT.bau.tor): wo eine Straße des Plans den Ring am Tor kreuzt, steht der Bau
        // auf ihrer Achse — die Durchfahrt nimmt ihre Fahrbahn, die lichte Höhe den beladenen Wagen; der Fuß liest den Boden an den
        // vier Ecken wie der Turm. Bis hier stand am Tor die Lücke der Mauer ohne Bau.
        let gi = -1;
        for (const g of M.tore || WK.mauerTore(M, plan.roads)) {
            gi++;
            const x = origin.x + g.x;
            const z = origin.z + g.z;
            if (!this._landAt(x, z, 0.2)) continue;
            const y = this.getTerrainHeightAt(x, z);
            if (!Number.isFinite(y)) continue;
            let tief = 0;
            for (const [ex, ez] of [
                [-g.halb, -g.halb],
                [g.halb, -g.halb],
                [-g.halb, g.halb],
                [g.halb, g.halb],
            ]) {
                const ye = this.getTerrainHeightAt(x + ex, z + ez);
                if (Number.isFinite(ye)) tief = Math.max(tief, y - ye);
            }
            const gk = ortKey + ":g" + gi;
            const saat = (Math.round(x * 7) * 73856093) ^ (Math.round(z * 7) * 19349663);
            this._einfriedungLege(gk, plan, FC.mauerNetz(M, { art: "tor", fuss: FUSS + tief, saat, breit: g.breit }), x, y, z, g.gier); // prettier-ignore
            box.stuecke.push(gk);
            form({
                typ: "kasten",
                kanal: -1,
                ax: x,
                az: z,
                bx: x,
                bz: z,
                ex: g.halb,
                ez: g.halb,
                phi: g.gier,
                halb: 0,
            });
            n++;
        }
        if (box.formen.length) {
            wk.siedlungen.push(box); // die Natur-Wand liest die Linie (`_aufWeg`); einen Boden-Kanal malt sie nicht
            wk.raeumen.push(box); // was schon in der Linie der Mauer wuchs, räumt der Takt (`_wegeRaeumen`)
            this._grundrissFaellt(box.x0, box.z0, box.x1, box.z1);
        }
        return n;
    }

    // DIE SPROSSE DER FLUR (Meisterkarte 2 mensch.nahrung.flur S2 „Flur eines Dorfs ≈ 1 km²“, Richter „Feldgrößen-Verteilung gegen
    // reale Flur KS ≤ 0,25“, die Worte des Buchs wörtlich): was der Boden des Orts als Acker malt (die Äcker des Plans, die liegen —
    // `_ackerLiegt`, dasselbe Urteil wie der Maler) — der KS-Abstand ihrer Feldgrößen zum Vorbild (fachwerk
    // `flurMass`: die Gewannflur an der Parzelle des Vorbilds, die Hang-Flur an den Böschungen des Thurgauer Inventars). `bau`: die Fläche in km², das Soll des Plans und warum (Höfe × Hufe,
    // der Anteil des Ackers am Land des Orts — fachwerk `flurPlan`).
    _flurSprosse(plan, origin, key, box) {
        const FC = globalThis.__fachwerkCore;
        const liegt = (plan.felder || []).filter((fd) =>
            this._ackerLiegt(origin.x + (fd.gehre || fd).cx, origin.z + (fd.gehre || fd).cz)
        ); // die Gehre mit ihrem Streifen
        const m2 = liegt.reduce((s, fd) => s + 4 * fd.ex * fd.ez, 0);
        const ks = FC.flurMass(liegt).ks; // die Form der Flur an ihrem Band: die Gewannflur am Vorbild, die Hang-Flur an ihren Böschungen
        const F = plan.flur;
        // DER SCHLECHTESTE ORT DER WELT (Koordinator 4.12.: „ein bequemer Ort darf nie buchen“): die Flur jedes Orts steht an der
        // Form-Liste seines Plans (`box.flur`, sie fällt mit ihr); die Zeile nennt den größten Abstand über ALLE Orte, die die Welt
        // gerade trägt, und schweigt, solange weniger als drei gelesen sind
        // EIN ORT OHNE FLUR IST KEINE FLUR (Nachwache 4.12.: KS 1 „keine Flur oder ein Akt“): ein Plan ohne Parzelle (die Stadt eines
        // Akts, der Weiler ohne Land) steht nicht in der Reihe — ein Plan MIT Parzellen, von denen keine liegt, steht mit KS 1 darin
        // DER ORT IST SEIN PLAN (Klasse „1 von 3 Orten gesehen“, Koordinator 4.12.): die Zeile nennt jeden Ort beim Samen seines Plans
        // (`ort`) — derselbe Ort, ob fern gemeldet (`ferne:…`) oder wach, zählt einmal — und urteilt über die Orte selbst (`_sprosse`
        // trägt den schlechtesten, schweigt unter drei). Bis hier schrieb sie den schlechtesten aller Orte ohne Ort (`wo` null): ihr
        // Gedächtnis kannte EINEN Ort, und die Zeile schwieg „1 von 3 Orten gesehen“ bei KS 0,23
        // die Messung trägt den Abdruck der Felder, an denen sie maß (`sig`): plant der Ort anders, gilt sie nicht mehr (derselbe Plan
        // neu gerechnet — `_ortNeuRechnen` gleich — trägt neue Felder mit demselben Abdruck)
        const sig = (fe) => fe.reduce((h, fd) => (h * 31 + Math.round(10 * fd.cx) * 7 + Math.round(10 * fd.cz) * 3 + Math.round(10 * fd.ex) + Math.round(10 * fd.ez) * 5) % 2147483647, fe.length); // prettier-ignore
        if (box && (plan.felder || []).length) box.flur = { key, ort: String(plan.seed >>> 0), sig: sig(plan.felder), ks, m2, aecker: liegt.length, hoefe: F.hoefe, sollM2: F.sollM2, landM2: F.landM2, terrassen: F.terrassen }; // prettier-ignore
        // DIE ZEILE ZÄHLT, WAS GELEGT IST, AN DEN ORTEN VON JETZT (flur11, erdbau S3): eine Bank misst ihr Quergefälle erst, wenn der
        // Erdbau ihres Orts liegt — der ganze Grund (`ort:…`, der wache Ort) oder die Bänke der Ferne (`flur:…`, `_ferneBankTakt`);
        // und die Erinnerung der Zeile (`_sprossenOrte`) trägt nur die Orte des Registers (`_bewohnerSiedlungen`), deren JETZIGER
        // Plan Flur trägt (flur S2) oder Bänke, die liegen (erdbau S3). Bis hier maß die Ferne ihre Bänke beim Bau der Gassen, bevor
        // sie lagen (der Hang statt der Bank), und ein Ort, der neu plante (der Weiler von flur10 legt keine Flur), behielt die Zeile
        // seines alten Plans: an der Meister-Welt standen die Weiler Lomami 13,33 % und Paschmarschon 8,7 % ohne eine einzige Bank —
        // erdbau S3 ROT —, Paschmarschon in flur S2 mit KS 0,28 ohne einen Acker.
        const E = this._weltMetaDa().erdbau || {};
        const bankLiegt = (seed, x, z) => {
            const k = AnazhRealm._ortSchluessel({ seed }, { x, z });
            return Array.isArray(E[k]) || Array.isArray(E["flur:" + k.slice(4)]);
        };
        const baenke = liegt.filter((fd) => fd.terrasse);
        const vonJetzt = (id, gilt) => {
            const O = this._sprossenOrte && this._sprossenOrte.get(id);
            if (!O || !this._bewohnerSiedlungen) return null; // ohne Register (das Studio) kennt die Zeile nur, was sie sah
            const jetzt = new Set();
            for (const S of this._bewohnerSiedlungen.values())
                if (S && S.plan && gilt(S.plan.felder || [], S)) jetzt.add(String(S.plan.seed >>> 0));
            let fiel = 0;
            for (const o of [...O.je.keys()]) if (!jetzt.has(o)) fiel += O.je.delete(o) ? 1 : 0;
            return fiel ? O : null;
        };
        // fiel ein Ort und spricht dieser Ort die Zeile nicht, spricht sie der schlechteste der übrigen neu (der Stand trägt die Orte von jetzt)
        const neuSprechen = (leiter, n, O) => {
            let w = null;
            for (const [o, L] of O.je) if (!w || L[0].wert === null || (w.L[0].wert !== null && (L[0].richtung === "≤" ? L[0].wert > w.L[0].wert : L[0].wert < w.L[0].wert))) w = { o, L }; // prettier-ignore
            if (w) this._sprosse(leiter, n, w.L, w.o);
        };
        const flurFiel = vonJetzt("mensch.nahrung.flur S2", (fe) => fe.length > 0);
        const bankFiel = vonJetzt("mensch.nahrung.erdbau S3", (fe, S) => fe.some((fd) => fd.terrasse) && bankLiegt(S.plan.seed >>> 0, S.ox, S.oz)); // prettier-ignore
        // DIE ZEILE SPRICHT JE ORT, DESSEN PLAN IN DER WELT LIEGT (flur15): jeder Ort des Registers (`_bewohnerSiedlungen`), dessen
        // Flur gemessen (`box.flur` seiner Form-Liste) oder dessen Bänke gelegt sind, spricht bei JEDEM Ruf neu, der Ort des Rufs
        // zuletzt (der Melder liest ihn). Bis hier sprach nur der Ort des Rufs, und die Erinnerung (`_sprossenOrte`) verlor jeden Ort,
        // der in einem Augenblick ohne gelegte Bank aus der Reihe fiel (`vonJetzt`) — er kam nie zurück, weil seine Bänke schon lagen
        // und kein Ruf ihn wieder nannte: an der Meister-Welt trugen vier Orte gelegte Bänke (Daetert, Camlaegas, Bänmun,
        // Deichlachbeg), die Zeile kannte zwei (erdbau S3), die Flur kannte Bänmun und Deichlachbeg gar nicht (flur S2).
        const ich = String(plan.seed >>> 0);
        const andere = this._bewohnerSiedlungen
            ? [...this._bewohnerSiedlungen.values()].filter((S) => S && S.plan && String(S.plan.seed >>> 0) !== ich)
            : [];
        const flurSprich = (o) =>
            this._sprosse(
                "mensch.nahrung.flur",
                2,
                [{ wort: "verteilung_reale_flur_ks", wert: o.ks, richtung: "≤", soll: 0.25, einheit: "zahl" }],
                o.ort,
                { flurKm2: o.m2 / 1e6, hoefe: o.hoefe, sollKm2: o.sollM2 / 1e6, landKm2: o.landM2 / 1e6, aecker: o.aecker, terrassen: o.terrassen } // prettier-ignore
            );
        // DIE ZEILE LIEST DEN LEBENDEN PLAN (flur25): je Ort die Form-Liste SEINES Plans (`b.plan === S.plan`) und ihre Messung nur,
        // wenn sie an seinen JETZIGEN Feldern maß (`sig`); eine gelegte Fläche ohne gültige Messung spricht ROT „Plan fehlt“ (kein
        // Wert), ein Ort, dessen Fläche noch nicht liegt, fällt aus der Erinnerung — nie spricht ein alter Wert. Bis hier las die Zeile
        // die Messung beim Samen, und die neu gelegte Fläche eines umgeplanten Orts (`_ortFlaecheAbleiten`, ohne Schlüssel) maß nie:
        // an der Meister-Welt sprach Daetert KS 0,26 aus dem Plan vor flur24, sein lebender Plan maß 0,169.
        const flurBox = new Map();
        for (const b of (this.state.wegeKarte && this.state.wegeKarte.siedlungen) || []) if (b && b.plan && (b.flur || b.aecker)) flurBox.set(b.plan, b); // prettier-ignore
        const flurO = this._sprossenOrte && this._sprossenOrte.get("mensch.nahrung.flur S2");
        let flurSprach = 0;
        for (const S of andere) {
            if (!(S.plan.felder || []).length) continue;
            const o = String(S.plan.seed >>> 0);
            const b = flurBox.get(S.plan);
            if (!b) {
                if (flurO) flurO.je.delete(o); // die Fläche des Plans liegt noch nicht: kein Wert, auch kein alter
                continue;
            }
            if (b.flur && b.flur.sig === sig(S.plan.felder)) flurSprich(b.flur);
            else this._sprosse("mensch.nahrung.flur", 2, [{ wort: "verteilung_reale_flur_ks", wert: null, richtung: "≤", soll: 0.25, einheit: "zahl" }], o, { grund: "Plan fehlt: die gelegte Flur trägt keine Messung des lebenden Plans" }); // prettier-ignore
            flurSprach++;
        }
        if (box && box.flur) flurSprich(box.flur);
        else if (flurFiel && !flurSprach) neuSprechen("mensch.nahrung.flur", 2, flurFiel);
        // DIE BANK IST EBEN (mensch.nahrung.erdbau S3 „Terrassen über Schwelle ≥ 80 %“): je Bank der Terrasse (der Acker über der
        // Pflug-Grenze, fachwerk `flurErdbau` → der Erdbau des Orts) ihr Quergefälle am Boden der Welt (`getTerrainHeightAt`, der
        // Erdbau als letzter Term) an drei Stellen längs — eben heißt höchstens `querMax`. Je Plan EINMAL je Lage seines Erdbaus
        // (`_bankEbenMemo`, schwach am Plan: die Kosten tragen die Änderung, nie die Zahl der Rufe).
        // FAO Watershed Management Field Manual (1998) Kap. 7: Gegengefälle der Bank 5 % (RH = Breite × 0,05), nach außen 3 % — `querMax`
        const T = FC.FLUR_GESETZ.terrasse;
        const memo = this._bankEbenMemo || (this._bankEbenMemo = new WeakMap());
        const bankEben = (P, ox, oz) => {
            const k = AnazhRealm._ortSchluessel(P, { x: ox, z: oz });
            const L = Array.isArray(E[k]) ? E[k] : E["flur:" + k.slice(4)];
            if (!Array.isArray(L)) return null;
            const m = memo.get(P);
            if (m && m.L === L && m.ox === ox && m.oz === oz) return m;
            const baenke = (P.felder || []).filter((fd) => fd.terrasse && this._ackerLiegt(ox + fd.cx, oz + fd.cz));
            if (!baenke.length) return null;
            let eben = 0;
            for (const fd of baenke) {
                const [c, s, w] = [Math.cos(fd.phi), Math.sin(fd.phi), 0.7 * fd.ez];
                let quer = 0;
                for (const t of [-0.5, 0, 0.5]) {
                    const x = ox + fd.cx + t * fd.ex * c;
                    const z = oz + fd.cz - t * fd.ex * s;
                    quer = Math.max(quer, Math.abs(this.getTerrainHeightAt(x + w * s, z + w * c) - this.getTerrainHeightAt(x - w * s, z - w * c)) / (2 * w)); // prettier-ignore
                }
                if (quer <= T.querMax) eben++;
            }
            const r = { L, ox, oz, wert: (100 * eben) / baenke.length, baenke: baenke.length, F: P.flur || {} };
            memo.set(P, r);
            return r;
        };
        const bankSprich = (r, ort) =>
            this._sprosse(
                "mensch.nahrung.erdbau",
                3,
                [{ wort: "terrassen_ueber_schwelle_pct", wert: r.wert, richtung: "≥", soll: 80, einheit: "%" }],
                ort, // der Ort beim Samen seines Plans: fern gemeldet und wach EIN Ort
                { baenke: r.baenke, bankM2: r.F.terrasseM2, steileGewanne: r.F.steileGewanne }
            );
        let bankSprach = 0;
        for (const S of andere) {
            const r = (S.plan.felder || []).some((fd) => fd.terrasse) ? bankEben(S.plan, S.ox, S.oz) : null;
            if (r) (bankSprich(r, String(S.plan.seed >>> 0)), bankSprach++);
        }
        const hier = baenke.length ? bankEben(plan, origin.x, origin.z) : null;
        if (hier) bankSprich(hier, ich);
        else if (bankFiel && !bankSprach) neuSprechen("mensch.nahrung.erdbau", 3, bankFiel);
    }

    // DIE SPROSSE DES GARTENS (Meisterkarte 2 mensch.nahrung.jenseits S1 „Gewächshaus und Garten im Ort … nur in passendem Klima“):
    // je Gärtnerei des Plans (die Rolle `gaertnerei`, STADT_GRAMMATIK) zwei Orte des Anbaus — die Beete vor der Front (im Freien) und
    // das Glashaus am Giebel (unter Glas) —, und welcher Anteil des GEBAUTEN Anbaus in seinem Klima steht (flur-core `gartenKlima`,
    // die Früchte an ihrer Zeile im FAO-EcoCrop: das Beet, wo eine Frucht im Freien wächst, das Glas, wo eine im Freien oder erst unter
    // Glas wächst). Gebaut ist, was HAUS zeichnet: der Garten des Loses (`ov.garten`, fachwerk `exportSettlement` `gartenWo`), ohne
    // ihn beide. Das Klima ist das EINE des Orts (gelaende-core `ortKlima`, wie Region und Dach), die Höhe wirkt nur über die
    // Schneegrenze (`waldStufe` ≥ 1 am Grund der Mitte: dort trägt das Klima nichts). Bis hier las das Wort das Klima am Grund
    // (`temperaturFeld` mit der gestauchten Kühlung) und maß, was es tragen KÖNNTE, nie, was steht (573,−290: 50) — das bleibt
    // Nebenzahl der Akte (`klimaTraegtPct`).
    _gartenSprosse(plan, origin, key) {
        const gaerten = (plan.slots || []).filter((sl) => sl.rolle === "gaertnerei");
        if (!gaerten.length) return;
        const GC = globalThis.__gelaendeCore;
        const L = this._gelaende();
        const kl = GC.ortKlima(L.ort);
        const [mittelC, ampK, regenMm] = [(kl.winter + kl.sommer) / 2, (kl.sommer - kl.winter) / 2, kl.niederschlagMm];
        const schnee = GC.waldStufe(L, GC.ortCtx(L).grundAt(origin.x, origin.z), origin.x, origin.z) >= 1;
        const k = globalThis.__fachwerkCore.gartenKlima(mittelC, ampK, regenMm);
        const [frei, glas] = [!schnee && k.freiland.length > 0, !schnee && k.freiland.length + k.glas.length > 0];
        let [gebaut, ausser] = [0, 0];
        for (const sl of gaerten) {
            const g = sl.ov && sl.ov.garten;
            if (!g || g.freiland) [gebaut, ausser] = [gebaut + 1, ausser + (frei ? 0 : 1)];
            if (!g || g.glas) [gebaut, ausser] = [gebaut + 1, ausser + (glas ? 0 : 1)];
        }
        // LAUT, NIE STILL: eine Gärtnerei ohne (volles) Urteil des Plans (`gartenFehlt`, fachwerk `exportSettlement`: dem Wirt fehlte
        // Klima oder Stufe) zählt oben wie gebaut — und meldet sich EINMAL je Ort ins Bruch-Buch, damit die Folge sie rot nennt
        const fehlt = gaerten.map((sl) => sl.gartenFehlt || (sl.ov && sl.ov.garten ? "" : "Urteil")).find(Boolean);
        if (fehlt) this._bruchMelden(`GARTEN: Gärtnerei ohne Klima-Urteil: ${fehlt} fehlt am Ort ${plan.seed >>> 0}`);
        this._sprosse(
            "mensch.nahrung.jenseits",
            1,
            [{ wort: "anbau_in_ecocrop_klima_pct", wert: gebaut ? (100 * (gebaut - ausser)) / gebaut : 100, richtung: "≥", soll: 100, einheit: "%" }], // prettier-ignore
            String(plan.seed >>> 0), // der Ort beim Samen seines Plans: fern gemeldet und wach EIN Ort
            { gaertnereien: gaerten.length, gebaut, ausser, ohneUrteil: fehlt || null, schnee, klimaTraegtPct: 50 * ((frei ? 1 : 0) + (glas ? 1 : 0)), mittelC: Math.round(mittelC * 10) / 10, ampK: Math.round(ampK * 10) / 10, regenMm, freiland: k.freiland, glas: k.glas, keine: k.keine } // prettier-ignore
        );
    }

    // OB EIN ACKER LIEGT (das EINE Urteil des Wirts; Leser: das Register `_stlWegeBuild` und die Orte der Bewohner
    // `_bewohnerListe` → koerper `tagesOrte` feldLiegt): auf Land; DER ACKER TRÄGT DEN WUCHS DES ORTS (Reise, w28-reise-ort:
    // gelaende-core `ortKraut` ≥ `ORT_SIEDLUNG.naehrt`, die Heimat 1): wo der Grund an seiner Mitte die Krautschicht nicht trägt
    // (die Wüste fern vom Wasser), liegt kein Acker. DEN HANG URTEILT DER PLAN, nie der Wirt (getreide-feld 8): fachwerk `flurPlan`
    // (`ortPlan` Schritt 5) legt jeden Acker der Welt, wo der Pflug oder die Bank trägt (`ortCtx.ackerLand`, gelaende-core
    // `ACKER_LAND`). Bis Kopf 7 urteilte der Wirt ein zweites Mal und verwarf still, was ein Plan ausdrücklich stellte
    // (gate:weg-boden an der Welt der CI: „Acker 0 · Ecke 0“).
    _ackerLiegt(wx, wz) {
        if (!this._landAt(wx, wz, 0.2)) return false;
        const KG = globalThis.__gelaendeCore;
        const WO = this._gelaende().ort.wuchs;
        if (WO.decke >= KG.ORT_SIEDLUNG.naehrt) return true;
        const wy = this.getTerrainHeightAt(wx, wz);
        return Number.isFinite(wy) && KG.ortKraut(WO, this._ortNass(wx, wz, wy)) >= KG.ORT_SIEDLUNG.naehrt;
    }
    // DER SCHLÜSSEL EINES ACKERS (das Register `_aecker`, die Tat „bestellen"): seine Mitte auf den Meter
    static _ackerSchluessel(x, z) {
        return Math.round(x) + "," + Math.round(z);
    }
    // die Lage (u, v) eines Weltpunkts im Acker a und zurück — die Drehung seines Anstrichs (`_wegeFormAbstand`, Kasten)
    static _ackerLage(a, x, z) {
        const [c, s, dx, dz] = [Math.cos(a.phi), Math.sin(a.phi), x - a.x, z - a.z];
        return [c * dx - s * dz, s * dx + c * dz];
    }
    static _ackerWelt(a, u, v) {
        const [c, s] = [Math.cos(a.phi), Math.sin(a.phi)];
        return [a.x + c * u + s * v, a.z - s * u + c * v];
    }
    // DIE ÄCKER DER WELT (das EINE Register): die Äcker jedes Plans, der in der Wege-Karte steht (`box.aecker`, `_stlWegeRaten`).
    // Fällt ein Plan aus der Karte — der Ort fällt der Stadt (`_ortFaelltDerStadt`), ein neuer Plan desselben Orts ersetzt ihn
    // (`_ortNeuRechnen`), die Welt geht —, fallen seine Äcker mit (markt-planum 5; bis hier ein zweites Register `state.aecker`,
    // das nur das Ende der Welt leerte). Wo ein Acker WÄCHST, sagt der Boden (`_ackerGrund`: der gemalte Acker, den der Belag
    // jedes Plans schlägt). Leser: `_ackerAt` (bestellen) und der Körper des Ackers (`_ackerKoerperTakt`).
    *_aecker() {
        const wk = this.state.wegeKarte;
        for (const box of wk ? wk.siedlungen : []) if (box.aecker) yield* box.aecker;
    }
    // DER ACKER UNTER (x, z): der Eintrag des Registers, dessen Rechteck den Punkt trägt, oder null; `lokal` (optional) trägt die
    // Lage im Acker (u längs ex, v längs ez — dieselbe Drehung wie sein Anstrich, der Kasten der Wege-Karte `_wegeFormAbstand`)
    _ackerAt(x, z, lokal) {
        for (const a of this._aecker()) {
            const [u, v] = AnazhRealm._ackerLage(a, x, z);
            if (Math.abs(u) > a.ex || Math.abs(v) > a.ez || !this._ackerFlaeche(x, z)) continue; // auf Belag kein Acker
            if (a.keil && a.keil[0] * u + a.keil[1] * v > a.keil[2]) continue; // jenseits des Keils der Gehre (flur27)
            if (lokal) [lokal.u, lokal.v] = [u, v];
            return a;
        }
        return null;
    }

    // DIE FLÄCHE DES ACKERS (acker-kette 2): trägt (x, z) den gemalten Acker ab der halben Deckung (`_wegeBelagAt` Kanal acker —
    // dieselben Bytes, die der Boden-Stoff als feuchte Erde zeichnet, `ACKER_KOERPER.wieseWeicht`)? Leser: das Bestellen
    // (`_ackerAt`) und der Körper des Ackers (`_ackerKoerperTakt`: Kamm und Frucht nur auf ihr). `B` (optional) trägt den Belag.
    _ackerFlaeche(x, z, B = this._ackerGrundAus || (this._ackerGrundAus = {})) {
        this._wegeBelagAt(x, z, B);
        return B.acker >= AnazhRealm.ACKER_KOERPER.wieseWeicht;
    }
    // DER GRUND DES ACKERS: weicht ihm an (x, z) die Natur? Der bestellte Acker ist ein Grundriss der Natur-Wand: die Nah-Wiese
    // (`_wieseGrund`, die Ferne mit ihr) und die Nah-Streu (`_nahStreuKachel`) tragen auf ihm nichts, die Würfe des Felds weichen
    // ihm schon über `_imGrundriss` („weg"). Fällt der Acker aus der Karte, wächst beides zurück (dieselbe Räumung wie jede
    // Fläche, `_nahWieseNeuIn`). Bis acker-kette 2 standen 224 Büschel und 3 Pflanzen im Acker der Station.
    // DIE GRÜNE ZELGE TRÄGT HALM (flur7, fachwerk `flurZelge` gruen): auf der Stoppelweide, der Brache nach dem Umbruch und der
    // Weide der Brache deckt der Aufwuchs den Anteil `gruen` des Grunds — dort weicht die Natur nicht, sie steht auf genau diesem
    // Anteil (die Ordnung der Wiese `_wieseOrdnung` unter dem Grün der Zelge, je Zelge ihr Gewicht im Texel wie im Boden-Stoff
    // `_wegeBodenFarbe`, das Grün dieselbe Zahl, mit der er nah die Decke malt: `wk.zelgen.deck[k].x`). Bis hier wich die Nah-Wiese
    // JEDEM gemalten Acker: die begrünte Stoppel und die Weide lagen als flache Teppiche ohne einen Halm.
    _ackerGrund(x, z) {
        const B = this._ackerGrundAus || (this._ackerGrundAus = {});
        if (!this._ackerFlaeche(x, z, B)) return false;
        // das Grün der Zelge an der Stufe des Streifens (flur29, `_zelgenUniform` gruen)
        const Z = this._zelgenUniform(this.state.wegeKarte);
        const z0 = Math.min(1, B.zelge0 / B.acker);
        const z1 = Math.min(1, B.zelge1 / B.acker);
        const zs = Math.max(1, z0 + z1);
        const j = B.stufe;
        const g =
            (z0 / zs) * Z.gruen[j] +
            (z1 / zs) * Z.gruen[Z.stufen + j] +
            (1 - (z0 + z1) / zs) * Z.gruen[2 * Z.stufen + j];
        return !(g > 0) || AnazhRealm._wieseOrdnung(x, z) >= g;
    }

    // DAS BESTELLEN (mensch.nahrung hand S2, das Verb der Klick-Kette nach der Mühe des Grabens, kampf `tryMouseBreak`): ein Hieb
    // des Geräts, das den Boden öffnet, pflügt und sät am Acker unter dem Fadenkreuz ein Stück (`ACKER_KOERPER` stueckM × bahnM)
    // — seine Reihen laufen in der Zugrichtung (die Achse des Ackers, die dem Blick am nächsten liegt). Die Tat „bestellen"
    // trägt den Acker und die Achse; ab ihrer Stunde wächst das Stück nach dem Gesetz der Frucht (`_ackerKoerperTakt`). Ein
    // zweiter Hieb auf dasselbe Stück bestellt es nicht noch einmal.
    _ackerBestellen(target) {
        const lokal = {};
        const a = this._ackerAt(target.x, target.z, lokal);
        if (!a) return false;
        const cam = this.state.camera;
        const d = cam
            ? cam.getWorldDirection(this._ackerTmpV || (this._ackerTmpV = new THREE.Vector3()))
            : { x: 1, z: 0 };
        const [c, s] = [Math.cos(a.phi), Math.sin(a.phi)];
        const achse = Math.abs(d.x * c - d.z * s) >= Math.abs(d.x * s + d.z * c) ? 0 : 1;
        const ak = AnazhRealm._ackerSchluessel(a.x, a.z);
        const AK = AnazhRealm.ACKER_KOERPER;
        for (const q of this._tatIndex().bestellen) {
            if (q.acker === ak && q.achse === achse && Math.hypot(q.x - target.x, q.z - target.z) < AK.bahnM / 2) {
                this.log("Bestellen: dieses Stück ist bestellt.", "INFO");
                return true;
            }
        }
        this._tatSchreiben("bestellen", target.x, target.z, { acker: ak, achse });
        if (this.state.ackerKoerper) this.state.ackerKoerper.takt = null; // das Bild folgt dem Hieb, nicht dem Takt
        this.log(
            `Bestellt: ${AK.stueckM} m × ${AK.bahnM} m, ${Math.floor(AK.bahnM / globalThis.__phytoCore.ACKER_GESETZ.furche.abstandM)} Furchen gesät.`,
            "INFO"
        );
        return true;
    }

    // DER BLICK DES ACKERS (Meisterkarte 2 mensch.nahrung.flur S2, Wort des Schöpfers 3.12. „≈ 1 Dreieck je Pixel“): die Flur legt
    // Äcker um das ganze Auge, der Körper trägt je m² so viele Dreiecke, wie der Boden dort Bildpunkte deckt. Flacher Grund im
    // waagrechten Abstand d unter dem Auge der Höhe hA deckt f²·hA/r³ Bildpunkte je m² (r = √(d² + hA²), f die Brennweite des
    // Schirms `_schirm().pxJeM`). Das Bündel k (Zweier-Potenz) wächst, bis die Halme einer Instanz (`_ackerHalme`: T Dreiecke auf
    // reiheM·k × segM) darunter bleiben; über `buendelMax` Reihen fällt die Frucht (`halmM`: der Boden trägt sie), der Kamm
    // (`_ackerPrisma`) reicht, solange er nicht dichter ist (`kammM`). → { buendel(d), halmM, kammM, wahl } oder null ohne Schirm.
    // Bis hier zeichnete der Körper die ganze Fläche jedes Ackers im Kreis von 90 m, die Frucht in Bändern 10/20/45 m mit 1/2/4
    // Reihen: auf der Flur hätte die Scheibe von 45 m 11 000 Halm-Instanzen getragen (4,6 Mio. Dreiecke).
    _ackerBlick(p) {
        const AK = AnazhRealm.ACKER_KOERPER;
        const AG = globalThis.__phytoCore.ACKER_GESETZ;
        const f = this._schirm().pxJeM;
        if (!(f > 0)) return null;
        // die Höhe des Auges ist die der Kamera über dem Grund UNTER IHR (bis hier über dem Grund am Mittelpunkt p des Körpers: ruft
        // ein Leser den Körper fern vom Auge, maß das Gesetz eine Höhe, die kein Auge hat — gate:settlement B, der Platz 400 m vom
        // Spieler: kein Kamm, keine Frucht, kein Urteil)
        const cam = this.state.camera;
        const g = cam ? this._bodenSichtAt(cam.position.x, cam.position.z) : null;
        const hA = Math.max(AK.augeMinM, cam && g != null ? cam.position.y - g : AK.augeMinM);
        const dreiecke = (geo) => (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
        const tHalm = dreiecke(AnazhRealm._ackerHalme()) / (AG.bestand.reiheM * AK.segM);
        const tKamm = dreiecke(AnazhRealm._ackerPrisma()) / (AG.furche.abstandM * AK.segM);
        const px = f * f * hA; // Bildpunkte je m² × r³
        const weit = (dichte) => Math.sqrt(Math.max(0, Math.cbrt(px / dichte) ** 2 - hA * hA));
        const halmM = weit(tHalm / AK.buendelMax);
        return {
            halmM,
            einsM: weit(tHalm),
            kammM: weit(tKamm),
            wahl: Math.round(f) + ":" + Math.round(hA * 2),
            buendel: (d) => {
                if (!(d <= halmM)) return 0;
                const k = (tHalm * Math.hypot(d, hA) ** 3) / px;
                return k <= 1 ? 1 : Math.min(AK.buendelMax, 2 ** Math.ceil(Math.log2(k)));
            },
        };
    }

    // DER KÖRPER DES ACKERS (Meisterkarte 2 mensch.nahrung frucht S1 · hand S2; das Gesetz: phyto-core ACKER_GESETZ · ackerStand):
    // über dem gemalten Grund jedes nahen Ackers (`_aecker`, im Kreis `ACKER_KOERPER.nahM` um das Auge) die Kämme des Pflugs
    // in Reihen aus der Erde des Ackers, auf ihnen die Halme der Frucht nach ihrer Höhe und Deckung — im Stand der Tage seit seiner Saat: der Acker des Dorfs sät zur Phase des Jahrs
    // (`ackerTage`, die EINE Uhr des Jahrs `seasonPhase`), jedes Stück, das eine Hand bestellt hat (die Tat „bestellen",
    // `_ackerBestellen`), trägt den Stand seit SEINER Stunde und seine Reihen in SEINER Zugrichtung. Gezeichnet in ZWEI Pools der
    // Kiste der Wege (`_kistenPool`: ein Stoff, je Pool ein Draw, die Farbe je Instanz) — das Prisma des Kamms, die Halme der Reihe; je Strecke
    // `segM` ein Kamm und eine Reihe auf dem gezeichneten Boden (`_bodenSichtAt`, Lehre 22: wo er noch nicht steht, wartet die
    // Strecke auf den nächsten Takt). Neu gelegt nur, wenn sich das Bild ändert (die nahen Äcker, der Stand auf `stufeTage`, die
    // Stücke): die Kosten tragen der Schirm und die Änderung, nie die Welt (Gebot 7). Bis hier lag jeder Acker als brauner
    // Anstrich im Boden: keine Furche, keine Frucht (frucht#1 GTX f68dbf09: 2 Blumen im Acker). `K.je` nennt je Acker die Zahlen
    // seines Bilds (die Leser: die Stationen der Leiter, gate:koerper-kern). Der Takt zählt an der WELT-Uhr (`spielZeit`): die
    // Bühne hält die Bild-Uhr (`uhrHalten`, T 12,5 s) — an ihr gedrosselt, baute der Takt nach dem Sprung vom Anlauf an den Acker
    // nie neu (getreide-feld, GTX 1050 am e0300346: bild:acker „kein gezeichnetes Objekt“ siedlung-frucht, der Pool stand bei 0)
    // DIE ZELGEN IM JAHR (flur S2, flur-core `flurZelge`): je Zelge der Flur ihre Rolle im Jahr der Welt (Brache · Winterfrucht ·
    // Sommerfrucht, je Sommersaat eine weiter) und ihr Stand (phyto `ackerStand`; die Weide der Brache: null) `dorf` Tage nach der
    // Sommersaat. DER TAG DES ANTEILS (flur29, flur-core `flurStreifenZelge`): je Zelge und Stufe des Anteils j (das Los des
    // Streifens) dieselbe Rechnung an SEINEM Tag — der Boden-Stoff färbt jeden Streifen nach seiner Stufe (`_zelgenUniform`: die
    // Decke und ihre Deckung nah/fern), der Körper des Ackers baut die Frucht seiner Stufe. Das Jahr zählt die Sommersaaten seit dem
    // Anker der Uhr (Kalender-Zeit in Jahren minus die Tage seit der Saat als Anteil des Jahrs: zwischen zwei Saaten eine Zahl); ein
    // stehendes Jahr steht im Jahr 0. → je Zelge { jahr, je: [{ rolle, weide, gruen, stand }] je Stufe }.
    _zelgenTakt(P, dorf, jahrTage) {
        const st = this.state;
        const FL = globalThis.__flurCore;
        if (!FL || typeof FL.flurStreifenZelge !== "function")
            return AnazhRealm._kernPflichtBruch("flur:flurStreifenZelge");
        const jahr =
            st.autoSeason === false
                ? 0
                : Math.round(this._kalenderZeit(st.spielZeit) / this._kalender().jahrK - dorf / jahrTage);
        const wk = st.wegeKarte;
        const Z = wk ? this._zelgenUniform(wk) : null;
        const S = FL.FLUR_GESETZ.zelgenJahr.versatzStufen;
        const wg = AnazhRealm.WIESEN_GRUND.farbe;
        const AG = P.ACKER_GESETZ;
        const ernte = { sommer: AG.frucht.ernteTag, winter: AG.winter.ernteTag };
        // DER TAG IN DER FERNE (S10): je Zelge das Mittel ihrer Stufen, wie der Boden-Stoff es nah über der Erde malt (Erde unter der
        // offenen Decke, Frucht und Grün in ihrer Fläche) minus das Jahresmittel, das der Ring trägt (`_flurZelgenJahr`) — der Stoff
        // der Ferne legt den Abstand je Anteil der Zelge darüber (`_fernZelgenUniform`). Bis hier blieb die Ferne im Jahresmittel.
        const erde = AnazhRealm._ackerErde();
        const jahrM = this._flurZelgenJahr().zelgen;
        const fernD = this._fernZelgenUniform().d;
        const aus = [0, 1, 2].map((k) => {
            const je = [];
            const heute = [0, 0, 0];
            for (let j = 0; j < S; j++) {
                const r = FL.flurStreifenZelge(k, jahr, dorf, jahrTage, ernte, j / (S - 1));
                const stand = r.weide ? null : P.ackerStand(r.tage, r.frucht === "winter" ? AG.winter : undefined);
                {
                    const s = stand ? AnazhRealm._srgbHexLinear(stand.farbe) : wg;
                    const d = stand ? stand.deckung : 0;
                    const dg = d + (1 - d) * (r.gruen || 0);
                    for (let i = 0; i < 3; i++) heute[i] += (erde[i] * (1 - dg) + s[i] * d + wg[i] * (dg - d)) / S;
                }
                if (j === S - 1)
                    fernD[k].value.set(heute[0] - jahrM[k][0], heute[1] - jahrM[k][1], heute[2] - jahrM[k][2]);
                // DIE STOPPELWEIDE (flur-core `flurZelge` gruen): zwischen den Halmen der Stoppel deckt das Grün des Aufwuchses seinen
                // Anteil des Grunds (nah unter dem Körper wie fern), seine Farbe die der Wiese — die Decke der Stoppel steigt mit ihm,
                // ihre Farbe mischt Stroh und Grün nach ihrer Fläche; die Weide der Brache trägt kein Stroh, nur ihr Grün über der Erde
                // (flur7: bis hier deckte sie den Grund ganz). Bis f00e84c7 lag die Stoppel bis zum nächsten Umbruch zu 65 % als Erde
                const g = r.gruen || 0;
                if (Z) {
                    const s = stand ? AnazhRealm._srgbHexLinear(stand.farbe) : wg;
                    const d = stand ? stand.deckung : 0;
                    const dg = d + (1 - d) * g;
                    const c = [0, 1, 2].map((i) => (s[i] * d + wg[i] * (dg - d)) / Math.max(1e-6, dg));
                    Z.stufeFarbe[k * S + j].value.set(c[0], c[1], c[2]);
                    Z.stufeDeck[k * S + j].value.set(g, dg);
                    Z.gruen[k * S + j] = g;
                }
                je.push({ rolle: r.rolle, weide: r.weide, gruen: g, stand, versatz: r.versatz });
            }
            return { jahr, je };
        });
        // DAS GRÜN TRÄGT HALM (`_ackerGrund`): ändert sich der Grad einer Zelge (einer ihrer Stufen) um ein Sechzehntel, wirft die
        // Wiese über den Äckern neu — die Änderung trägt die Kosten, nie der Takt. Sie wirft NUR die Äcker der Zelge, deren Grad
        // wechselte (ihr Kasten samt 1 m Saum des Malers): bis hier warf jeder Wechsel die Hülle jedes Orts mit Äckern (Ort −15,−4:
        // 1,6 × 1,6 km), und der Ring der Ferne baute je Wechsel ganz neu (149 von 149 Kacheln, nah 14, Streu 86 — die Äcker einer
        // Zelge treffen 3–27)
        const wurf = aus.map((z) => z.je.map((q) => Math.round(q.gruen * 16)).join(":")).join(",");
        if (Z && Z.wurf !== wurf) {
            const vorher = String(Z.wurf || "").split(",");
            const wechsel = wurf.split(",").map((g, k) => g !== vorher[k]);
            Z.wurf = wurf;
            const R = [];
            for (const b of wk.siedlungen)
                for (const a of b.aecker || [])
                    if (wechsel[a.zelge] !== false) {
                        const m = Math.hypot(a.ex, a.ez) + 1;
                        R.push([a.x - m, a.z - m, a.x + m, a.z + m]);
                    }
            if (R.length) this._nahWieseNeuInListe(R);
        }
        return aus;
    }
    // DIE ZELGEN IM BODEN-STOFF (flur29, Leser `_wegeBodenFarbe` und `_ackerGrund`, gesetzt von `_zelgenTakt`): je Zelge k und Stufe
    // des Anteils j (u = k · Stufen + j) die Farbe der Decke `stufeFarbe[u]`, ihre Deckung nah/fern `stufeDeck[u]` (x das Grün unter
    // dem Körper, y die Decke jenseits `bisM`) und das Grün als Zahl `gruen[u]` (die Wiese liest es ohne Uniform). → `wk.zelgen`.
    _zelgenUniform(wk) {
        const Z = wk.zelgen;
        if (Z.stufeFarbe) return Z;
        const S = globalThis.__flurCore.FLUR_GESETZ.zelgenJahr.versatzStufen;
        const TSL = THREE.TSL;
        Object.assign(
            Z,
            this._uniformHeimatTeilen({
                stufeFarbe: Array.from({ length: 3 * S }, () => TSL.uniform(new THREE.Vector3(0, 0, 0))),
                stufeDeck: Array.from({ length: 3 * S }, () => TSL.uniform(new THREE.Vector2(0, 0))),
            }),
            { stufen: S, gruen: new Float32Array(3 * S) }
        );
        return Z;
    }
    // DER FADEN DES ACKER-KÖRPERS (`STAMM_FAEDEN._ackerKoerperTakt`, flur3): was der Takt gebaut hat, sind zwei Pools der Kiste
    // (`_ackerPoolFuellen`) — ihre Hülle und ihr Stoff tragen kein Gesetz des Buchs, ihre Instanzen legt der Takt je Schlüssel neu.
    // Der Faden löscht Schlüssel und Takt: der nächste Takt legt Kamm und Frucht nach dem Gesetz von jetzt in dieselben Pools, der
    // Acker kommt am Ort neu an. → 1 mit Körper, sonst 0. Bis hier trug der Takt keinen Faden: jeder Tausch von siedlung-wege.js,
    // der `_ackerKoerperTakt` änderte, lud jede offene Welt neu (Banner „geänderte Bauer ohne Faden“, Meister 4.12.)
    // DIE WEIDE DER GEMARKUNG kommt mit ihm am Ort neu an (`_gemarkungNeu`): jede Siedlung der Karte legt ihren Kreis aus dem
    // Gesetz von jetzt — ein Tausch, der die Flur ändert, sieht ihren Grund im selben Zug.
    _ackerKoerperFaden() {
        const g = this._gemarkungNeu();
        const K = this.state.ackerKoerper;
        if (!K) return g ? 1 : 0;
        K.schluessel = null;
        K.takt = null;
        return 1;
    }
    // DER GRUND DER GEMARKUNG IST WEIDE (flur7, die Allmende): was der Ort bewohnt und bestellt — der Grund zwischen seinen
    // Häusern, um Platz und Gassen, der Anger und das Land zwischen und um die Streifen seiner Flur bis zum fernsten (`reich`: das
    // fernste Haus samt 16 m wie die Ort-Wahl, der fernste Acker, der liegt — `aecker` in Welt-Lage) —, trägt den Rasen des
    // Gras-Gesetzes wie das Feld des Genesis-Orts (w28-stadt-grund): Gasse, Vorplatz und Pflaster liegen darüber (die positive Art
    // schlägt die negative), der Acker in seinem eigenen Kanal, die Natur-Wand liest ihn nicht (`sperr` −∞: Wald und Hof-Baum
    // stehen, unter ihren Kronen die Streu), der Wuchs des Orts trägt seinen Anteil (ein Klima ohne Gräser: kein Kreis). Das Land
    // eines Dorfs ist Acker 35 %, Weide und Wiese 25 %, Wald 15 % (Domesday 1086, `FLUR_GESETZ.anteilAcker`) — nie nackter Fels:
    // die beweidete Narbe deckt ihren Grund zu 81–95 % (NRCS Pasture Condition Score Sheet, „live plant cover“ Stufe 4, über 95 %
    // Stufe 5), die Dichte trägt das Gesetz der Wiese. EIN Kreis je Ort (ein Segment ohne Länge: der Maler malt je Zeile nur seine
    // Sehne, `_wegeKarteMale`). Bis hier lag der Grund, wo das Feld der Welt kein Leben trägt (`worldFieldAt` lebendig < 0,25:
    // der Stein der Palette, die Flecken der Magie), grauviolett und ohne Halm unter Dorf und Flur — am Dorf −1168/−652 52,5 % des
    // Grunds im Kreis von 90 m. Nur ein Plan mit Flur trägt eine Gemarkung (fachwerk `flurPlan`, `plan.flur`): die Kachel einer
    // Stadt, die Naht eines Netzes, der Akt einer Fläche malen keinen Kreis. → die Form oder null.
    _gemarkungWeide(plan, origin, aecker) {
        if (!plan || !plan.flur || !origin || !Number.isFinite(origin.x) || !Number.isFinite(origin.z)) return null;
        let reich = 0;
        for (const s of plan.slots || []) reich = Math.max(reich, Math.hypot(s.x || 0, s.z || 0) + 16);
        for (const a of aecker || []) reich = Math.max(reich, Math.hypot(a.x - origin.x, a.z - origin.z) + Math.hypot(a.ex, a.ez)); // prettier-ignore
        const WO = this._gelaende().ort.wuchs;
        const weide = WO.decke * WO.gras;
        if (!(weide > 0 && reich > 0)) return null;
        const B = AnazhRealm.WEGE_KARTE.belag.gras;
        return { typ: "segment", kanal: B.kanal, wert: B.wert * weide, ax: origin.x, az: origin.z, bx: origin.x, bz: origin.z, halb: reich, sperr: -Infinity, gemarkung: true }; // prettier-ignore
    }
    // DIE GEMARKUNG AM ORT NEU (der Faden der Flur, `_ackerKoerperFaden`): je Siedlung der Karte mit Plan und Ort (`plan.ort`) fällt
    // ihr alter Kreis, der neue tritt ans Ende ihrer Formen (die Hülle wächst mit, das Raster der Formen legt sich neu an), die
    // Stufen malen ihre Flächen neu (`grundNeu`), die Wiese wirft über der Hülle neu. → die Zahl der Kreise.
    _gemarkungNeu() {
        const wk = this.state.wegeKarte;
        if (!wk) return 0;
        let n = 0;
        for (const b of wk.siedlungen) {
            if (!b.plan || !b.plan.ort || !b.formen) continue;
            const neu = this._gemarkungWeide(b.plan, b.plan.ort, b.aecker);
            const alt = b.formen.findIndex((f) => f.gemarkung);
            if (!neu && alt < 0) continue;
            if (alt >= 0) b.formen.splice(alt, 1);
            if (neu) {
                b.formen.push(neu);
                b.x0 = Math.min(b.x0, neu.ax - neu.halb);
                b.x1 = Math.max(b.x1, neu.ax + neu.halb);
                b.z0 = Math.min(b.z0, neu.az - neu.halb);
                b.z1 = Math.max(b.z1, neu.az + neu.halb);
                n++;
            }
            [b.netz, b.netzN] = [null, 0];
            this._nahWieseNeuIn(b.x0, b.z0, b.x1, b.z1);
        }
        for (const stufe of wk.stufen) if (stufe.zentriert) stufe.grundNeu = true;
        return n;
    }
    _ackerKoerperTakt(p) {
        const st = this.state;
        const alle = [...this._aecker()];
        if (!st.scene) return;
        // ohne Acker kein Körper (fiel der letzte, leert er sich) — die Zelgen gehen dennoch im Takt: die Ferne trägt ihren Tag (S10)
        const ohne = !alle.length && !st.ackerKoerper;
        const AK = AnazhRealm.ACKER_KOERPER;
        const t = st.spielZeit || 0;
        const K = ohne
            ? st.zelgenOhneAcker || (st.zelgenOhneAcker = { takt: null })
            : st.ackerKoerper ||
              (st.ackerKoerper = { mesh: null, cap: 0, n: 0, takt: null, schluessel: null, fehlt: 0, je: new Map() });
        if (K.takt != null && t - K.takt < AK.taktS) return;
        K.takt = t;
        const P = globalThis.__phytoCore;
        if (!P || typeof P.ackerStand !== "function") return AnazhRealm._kernPflichtBruch("phyto:ackerStand");
        const F = P.ACKER_GESETZ.furche;
        const jahrTage = this._gelaende().ort.klimaHeute.jahrTage;
        const dorf = P.ackerTage(st.seasonPhase || 0, jahrTage);
        const zelgen = this._zelgenTakt(P, dorf, jahrTage); // je Zelge Rolle und Stand (die Farben des Bodens im selben Takt)
        if (ohne) return;
        const h = this._weltStunde();
        const taten = this._tatIndex().bestellen;
        const nah = alle.filter((a) => Math.hypot(a.x - p.x, a.z - p.z) < AK.nahM + Math.max(a.ex, a.ez));
        // DER KÖRPER STEHT AUF DEM GEMALTEN ACKER (markt-planum 5): Kamm und Frucht nur, wo der Boden Acker trägt (`_ackerGrund`,
        // dieselben Bytes, die der Boden-Stoff zeichnet und vor denen die Wiese weicht) — wo der Belag eines Plans liegt, malt der
        // Acker nicht (`_wegeKarteMale`: der Belag schlägt den Acker). Ohne zentrierte Karte wartet er; der Schlüssel trägt die
        // Flächen, die seine Äcker berühren (ein Plan, der über ihnen kommt oder geht, baut ihn neu).
        const wk = st.wegeKarte;
        if (nah.length && !(wk && wk.stufen[0].zentriert)) return;
        const decke = nah.map((a) => {
            const r = Math.hypot(a.ex, a.ez);
            let n = 0;
            for (const b of wk ? wk.siedlungen : [])
                if (b.x0 < a.x + r && b.x1 > a.x - r && b.z0 < a.z + r && b.z1 > a.z - r) n += b.formen.length;
            return n;
        });
        const stufe = (d) => Math.floor(d / AK.stufeTage);
        // die Zelle des Auges (`halmSchrittM`): der Kreis der Halme wandert mit ihm, in Schritten — nie je Bild
        const zelle = Math.round(p.x / AK.halmSchrittM) + ":" + Math.round(p.z / AK.halmSchrittM);
        let key =
            nah.map((a) => AnazhRealm._ackerSchluessel(a.x, a.z)).join(";") +
            "|" +
            stufe(dorf) +
            "|" +
            zelgen[0].jahr +
            "|" +
            zelle +
            "|" +
            decke;
        for (const q of taten) key += "," + q.acker + ":" + stufe((h - q.h) / 24);
        const blick = this._ackerBlick(p); // die Dichte des Körpers folgt dem Schirm (ohne Schirm wartet er)
        if (!blick) return;
        // DER BODEN UNTER DEM BÜNDEL (flur2): wo eine Instanz mehr als EINE Drillreihe trägt (jenseits `einsM`, das Bündel k > 1
        // steht als eine Linie je k Reihen), trägt der Boden die Decke der Frucht (`_wegeBodenFarbe`) — bis hier erst jenseits der
        // Halme (`halmM`): zwischen den Bündeln lag die nackte Erde, die Reihen lasen als Striche über dunklem Grund
        if (wk && wk.zelgen) wk.zelgen.bisM.value = Math.min(blick.einsM, blick.halmM);
        key += "|" + blick.wahl;
        if (key === K.schluessel && !K.fehlt) return;
        K.schluessel = key;
        K.fehlt = 0;
        K.je.clear();
        const M = [];
        const C = [];
        const H = [];
        const HC = [];
        // DIE FURCHE IST ERDE (acker-kette 2): der Kamm trägt den Stoff des gemalten Ackers — die frisch gewendete Erde
        // (`_ackerErde`, dieselbe Farbe, die der Boden-Stoff im Kanal Acker mischt, `_wegeBodenFarbe`), je Strecke um `streuErde`
        // gestreut. Bis acker-kette 1 färbte die Frucht den Kamm (orange Dreiecke unter der Wiese).
        const erde = AnazhRealm._ackerErde();
        const BE = P.ACKER_GESETZ.bestand;
        // das Bündel der Drillreihen je Abstand vom Auge (`_ackerBlick`: EINE Instanz trägt k Reihen, k-fach breit — die Blattfläche
        // je Boden bleibt, die Zahl der Dreiecke fällt mit 1/k); jenseits `blick.halmM` trägt der Boden die Frucht
        const buendel = (ax, az) => blick.buendel(Math.hypot(ax - p.x, az - p.z));
        // die Sehne einer Strecke von a nach b (Welt) auf dem gezeichneten Boden (null: er steht dort noch nicht)
        const sehne = (ax, az, bx, bz) => {
            const ya = this._bodenSichtAt(ax, az);
            const yb = this._bodenSichtAt(bx, bz);
            if (ya == null || yb == null) return null;
            const [dx, dz] = [bx - ax, bz - az];
            const len = Math.hypot(dx, dz);
            return { ax, az, bx, bz, ya, yb, yaw: Math.atan2(dx, dz), pitch: -Math.atan2(yb - ya, len), len };
        };
        // EINE Strecke: ein Kamm von a nach b (Welt) — der gewendete Grund unter der Frucht
        const strecke = (ax, az, bx, bz, S, z) => {
            if (!this._ackerFlaeche((ax + bx) / 2, (az + bz) / 2)) return void z.belag++;
            const ziel = sehne(ax, az, bx, bz);
            if (!ziel) return void K.fehlt++;
            // der Kamm (seine Sohle `sohleM` im Grund: die Strecke folgt der Sehne, der Boden dazwischen nicht)
            M.push([ziel, F.breiteM, F.hoeheM + AK.sohleM, -AK.sohleM]);
            const k = 1 + (AnazhRealm._ackerZahl(ax, az) - 0.5) * AK.streuErde;
            C.push(erde.map((b) => b * k));
            z.kaemme++;
        };
        // DIE FRUCHT STEHT IN DRILLREIHEN (getreide-feld, frucht S1 „Bestand in Reihen“): je Strecke einer Drillreihe (Abstand
        // `bestand.reiheM`) die Pflanzen des Gesetzes (`_ackerHalme`: Saat × Feldaufgang je Meter Reihe, je Pflanze die Halme der
        // Bestockung und ihre Blätter), so hoch wie der Stand (`hoeheM`), ihre Blätter so weit in die Zwischenreihe, wie die
        // Deckung des Stands reicht (`deckung`: die Decke schließt sich mit dem Stadium), in seiner Farbe (grün im Schossen,
        // gelb zur Reife, die Stoppel fahl). Bis hier stand je 0,3-m-Kamm EIN Fächer aus 30 Blättern je 1,5 m: 67 Halme/m², der
        // Boden lag zwischen den Kämmen offen (frucht#1 R11 am e80f9c5d: 44 von 44 erkannt)
        // Der Fuß der Reihe: auf dem Kamm einer Hand (`kamm`) in seiner Mitte, auf dem Acker der Flur im Grund (seine Sohle)
        const halmStrecke = (ax, az, bx, bz, S, z, k, kamm) => {
            if (!this._ackerFlaeche((ax + bx) / 2, (az + bz) / 2)) return void z.belag++;
            const ziel = sehne(ax, az, bx, bz);
            if (!ziel) return void K.fehlt++;
            const lin = AnazhRealm._srgbHexLinear(S.farbe);
            const kf = 1 + (AnazhRealm._ackerZahl(bx, bz) - 0.5) * AK.streuFarbe;
            H.push([
                ziel,
                BE.reiheM * k * (0.5 + 0.5 * Math.min(1, S.deckung / AK.deckeVoll)),
                S.hoeheM,
                kamm ? F.hoeheM * AK.fussAnteil : -AK.sohleM,
            ]);
            HC.push(lin.map((b) => b * kf));
            z.frucht++;
            z.halmeGezeichnet += AnazhRealm._ackerHalme().userData.halme;
        };
        for (const a of nah) {
            const ak = AnazhRealm._ackerSchluessel(a.x, a.z);
            const welt = (u, v) => AnazhRealm._ackerWelt(a, u, v);
            // die Stücke der Hand an diesem Acker: ihr Rechteck in der Lage des Ackers, die Reihen längs ihrer Achse
            const stuecke = [];
            for (const q of taten) {
                if (q.acker !== ak) continue;
                const [pu, pv] = AnazhRealm._ackerLage(a, q.x, q.z);
                const [hu, hv] = q.achse ? [AK.bahnM / 2, AK.stueckM / 2] : [AK.stueckM / 2, AK.bahnM / 2];
                stuecke.push({ q, u0: pu - hu, u1: pu + hu, v0: pv - hv, v1: pv + hv });
            }
            const unter = (u, v, ab) => {
                for (let i = ab; i < stuecke.length; i++) {
                    const b = stuecke[i];
                    if (u >= b.u0 && u <= b.u1 && v >= b.v0 && v <= b.v1) return true;
                }
                return false;
            };
            const z = {
                kaemme: 0,
                frucht: 0,
                belag: 0, // Strecken, die auf dem Belag eines Plans lägen (kein gemalter Acker)
                halmeGezeichnet: 0,
                drillreihen: 0,
                halmeM2: P.ackerBestand().halmeM2,
                reiheM: BE.reiheM,
                reihen: 0,
                stuecke: stuecke.length,
                achsen: [],
                dorfTage: dorf,
                hand: [],
            };
            // die Reihen eines Rechtecks [u0,u1] × [v0,v1] längs der Achse `achse` (0: u, 1: v), im Stand S; `ab` die Stücke, die
            // über ihm liegen (ein späteres Stück deckt ein früheres)
            // DER KREIS DES BLICKS (flur S2): die Flur legt Äcker um das ganze Auge — je Reihe nur die Sehne im Kreis vom Radius R um
            // das Auge (Lage eq quer, el längs), die Strecken im Raster ihres Ackers ab l0 (der Kreis wandert, die Strecke bleibt)
            const [eu, ev] = AnazhRealm._ackerLage(a, p.x, p.z);
            const sehneIm = (q, eq, el, R, l0, l1) => {
                const d2 = R * R - (q - eq) * (q - eq);
                if (!(d2 > 0)) return null;
                const w = Math.sqrt(d2);
                const a0 = Math.max(l0, l0 + Math.floor((el - w - l0) / AK.segM) * AK.segM);
                return [a0, Math.min(l1, el + w)];
            };
            // DER KAMM GEHÖRT DER HAND (flur2, erdbau S3): nur das Stück, das eine Hand eben bestellt hat (`kamm`), trägt seine Kämme als
            // Körper — der Acker der Flur ist GRUND mit Stoff (der Boden-Stoff im Kanal Acker, beleuchtet wie das Gelände daneben),
            // kein Deckel über ihm. Bis hier lag über jedem Acker im Kreis `kammM` eine Decke aus 0,3-m-Prismen (am Dorf 38 900),
            // Sehnen von 1,5 m über dem 1,8-m-Netz: an jedem Knick und jedem Rand stand die Stirn als Sägezahn, auf der Bank schwebte
            // sie als Platte über dem Grund, von oben lag sie schwarz unter den Halmen
            const reihen = (u0, u1, v0, v1, achse, S, ab, kamm) => {
                const [q0, q1, l0, l1] = achse ? [u0, u1, v0, v1] : [v0, v1, u0, u1];
                const [eq, el] = achse ? [eu, ev] : [ev, eu];
                const nR = Math.floor((q1 - q0) / F.abstandM);
                for (let k = 0; k < nR; k++) {
                    const q = q0 + (k + 0.5) * F.abstandM + (q1 - q0 - nR * F.abstandM) / 2;
                    z.reihen++;
                    const lk = kamm && sehneIm(q, eq, el, blick.kammM, l0, l1);
                    if (!lk) continue;
                    for (let l = lk[0]; l < lk[1] - 0.05; l += AK.segM) {
                        const l2 = Math.min(l1, l + AK.segM);
                        const m = (l + l2) / 2;
                        if (achse ? unter(q, m, ab) : unter(m, q, ab)) continue;
                        const [A, B] = achse ? [welt(q, l), welt(q, l2)] : [welt(l, q), welt(l2, q)];
                        strecke(A[0], A[1], B[0], B[1], S, z);
                    }
                }
                // die Drillreihen der Frucht über demselben Rechteck in derselben Zugrichtung (brach, vor dem Auflaufen: keine)
                if (!S || !(S.deckung > 0) || !(S.hoeheM > 0)) return;
                const nD = Math.floor((q1 - q0) / BE.reiheM);
                const rD = (q1 - q0 - nD * BE.reiheM) / 2;
                z.drillreihen += nD;
                const lh = sehneIm(Math.max(q0, Math.min(q1, eq)), eq, el, blick.halmM, l0, l1);
                if (!lh) return;
                for (let l = lh[0]; l < lh[1] - 0.05; l += AK.segM) {
                    const l2 = Math.min(l1, l + AK.segM);
                    const m = (l + l2) / 2;
                    for (let k = 0; k < nD; k++) {
                        const q = q0 + rD + (k + 0.5) * BE.reiheM;
                        if (achse ? unter(q, m, ab) : unter(m, q, ab)) continue;
                        const [A0, B0] = achse ? [welt(q, l), welt(q, l2)] : [welt(l, q), welt(l2, q)];
                        const b = buendel((A0[0] + B0[0]) / 2, (A0[1] + B0[1]) / 2);
                        if (!b || k % b) continue;
                        // das Bündel aus b Reihen steht in ihrer Mitte (am Rand des Ackers nur so viele, wie dort liegen)
                        const n = Math.min(b, nD - k);
                        const qm = q + ((n - 1) / 2) * BE.reiheM;
                        const [A, B] = achse ? [welt(qm, l), welt(qm, l2)] : [welt(l, qm), welt(l2, qm)];
                        halmStrecke(A[0], A[1], B[0], B[1], S, z, n, kamm);
                    }
                }
            };
            // DIE ZELGE DES ACKERS (flur S2, `_zelgenTakt`): die Frucht ihrer Rolle im Jahr; die Weide der Brache trägt weder Kamm
            // noch Halm (der Boden-Stoff zeichnet ihr Gras) — nur die Stücke einer Hand
            // DER STREIFEN AN SEINEM TAG (flur29, flur-core `flurStreifenZelge`): die Stufe seines Loses wählt den Stand — reif neben
            // grün neben Stoppel, wie der Boden-Stoff ihn färbt (dieselbe Stufe, `_zelgeCode`)
            const za = zelgen[a.zelge >= 0 && a.zelge < 3 ? a.zelge : 2].je[AnazhRealm._losStufe(a.los)];
            z.zelge = za.rolle;
            z.versatz = za.versatz;
            if (!za.weide) reihen(-a.ex, a.ex, -a.ez, a.ez, 0, za.stand, 0);
            stuecke.forEach((b, i) => {
                const tage = (h - b.q.h) / 24;
                z.hand.push({ x: b.q.x, z: b.q.z, achse: b.q.achse, tage, kaemme0: z.kaemme });
                reihen(
                    Math.max(-a.ex, b.u0),
                    Math.min(a.ex, b.u1),
                    Math.max(-a.ez, b.v0),
                    Math.min(a.ez, b.v1),
                    b.q.achse,
                    P.ackerStand(tage),
                    i + 1,
                    true
                );
                z.hand[z.hand.length - 1].kaemme = z.kaemme - z.hand[z.hand.length - 1].kaemme0;
            });
            z.stand = za.stand;
            K.je.set(ak, z);
        }
        // ZWEI Pools derselben Kiste (EIN Stoff, je Pool EIN Draw): die Kämme (`_ackerPrisma`) und die Halme (`_ackerHalme`)
        K.n = this._ackerPoolFuellen(K, "mesh", "cap", "siedlung-acker", AnazhRealm._ackerPrisma(), M, C);
        K.halme = this._ackerPoolFuellen(K, "halmMesh", "halmCap", "siedlung-frucht", AnazhRealm._ackerHalme(), H, HC);
    }
    // EIN Pool des Ackers (`_ackerKoerperTakt`): wächst in Zweier-Potenzen (die alte Hülle geht durch den Abschied der
    // Instanzen), je Strecke eine Instanz (Mitte auf der Sehne + `sockel`, gedreht längs der Strecke, Maß breite × höhe × Länge)
    _ackerPoolFuellen(K, feld, capFeld, name, geo, M, C) {
        const st = this.state;
        if (M.length > (K[capFeld] || 0) || !K[feld]) {
            const cap = Math.max(1024, 2 ** Math.ceil(Math.log2(Math.max(1, M.length))));
            if (K[feld]) {
                st.scene.remove(K[feld]);
                this._instanzAbschied(K[feld]);
            }
            K[feld] = this._kistenPool(name, cap, geo);
            st.scene.add(K[feld]);
            K[capFeld] = cap;
        }
        const mesh = K[feld];
        const m = this._stlWegeTmpM || (this._stlWegeTmpM = new THREE.Matrix4());
        const q = this._stlWegeTmpQ || (this._stlWegeTmpQ = new THREE.Quaternion());
        const e = this._stlWegeTmpE || (this._stlWegeTmpE = new THREE.Euler());
        const v = this._stlWegeTmpV || (this._stlWegeTmpV = new THREE.Vector3());
        const sc = this._stlWegeTmpS || (this._stlWegeTmpS = new THREE.Vector3());
        const col = this._stlWegeTmpC || (this._stlWegeTmpC = new THREE.Color());
        M.forEach(([g, breite, hoehe, sockel], i) => {
            e.set(g.pitch, g.yaw, 0, "YXZ");
            q.setFromEuler(e);
            m.compose(
                v.set((g.ax + g.bx) / 2, (g.ya + g.yb) / 2 + sockel, (g.az + g.bz) / 2),
                q,
                sc.set(breite, hoehe, g.len)
            );
            mesh.setMatrixAt(i, m);
            mesh.setColorAt(i, col.setRGB(C[i][0], C[i][1], C[i][2]));
        });
        AnazhRealm._instanzZahl(mesh, M.length);
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        return M.length;
    }
    // DIE ERDE DES ACKERS (linear): die Erde der Studio-Palette (`BODEN_FARBE.dirt`, PORTAL_GROUND) frisch gewendet — die feuchte
    // Krume aus der Tiefe dunkelt ihre Albedo um `ACKER_KOERPER.erdeFeucht` (trockener Oberboden ~0,2, die frische Scholle ~0,12).
    // Leser: der Boden-Stoff im Kanal Acker (`_wegeBodenFarbe`) und die Kämme des Körpers (`_ackerKoerperTakt`) — EINE Erde. Bis
    // acker-kette 2 mischte der Boden den Acker zur nassen Wiese (`wet` 0x33402a, oliv): die Furchen lagen grün.
    static _ackerErde() {
        const k = AnazhRealm.ACKER_KOERPER.erdeFeucht;
        return AnazhRealm.BODEN_FARBE.dirt.map((c) => c * k);
    }
    // DIE ZELGE UND DER ANTEIL IN EINEM BYTE (flur29, B der Wege-Karte, `ZELGE_KARTE`): die Zelge k wählt ihr Band um `mitte[k]`, das
    // Los des Streifens seine Stufe j (flur-core `flurStreifenZelge`: j = round(los · (Stufen − 1))) in ihm, ± `band` — der Code je
    // Gewicht der Form, rein. Der Boden-Stoff und `_wegeBelagAt` lesen ihn zurück (`_zelgeLesen`): Anteil je Zelge und die Stufe.
    static _zelgeCode(zelge, los) {
        const ZK = AnazhRealm.ZELGE_KARTE;
        const n = globalThis.__flurCore.FLUR_GESETZ.zelgenJahr.versatzStufen - 1;
        return ZK.mitte[zelge >= 0 && zelge < 3 ? zelge : 2] + ZK.band * ((2 * AnazhRealm._losStufe(los)) / n - 1);
    }
    // die Stufe des Anteils j aus dem Los des Streifens (dieselbe Rundung wie flur-core `flurStreifenZelge`)
    static _losStufe(los) {
        const n = globalThis.__flurCore.FLUR_GESETZ.zelgenJahr.versatzStufen - 1;
        return Math.max(0, Math.min(n, Math.round((los >= 0 && los < 1 ? los : 0.5) * n)));
    }
    // der Code `c` (B / Acker, −1 … 1) zurück → [Anteil Zelge 0, Anteil Zelge 1, Stufe des Anteils j] (die Zelge 2 trägt den Rest);
    // zwischen zwei Bändern (die Naht zweier Zelgen im Texel) teilt der Anteil linear
    static _zelgeLesen(c) {
        const ZK = AnazhRealm.ZELGE_KARTE;
        const n = globalThis.__flurCore.FLUR_GESETZ.zelgenJahr.versatzStufen - 1;
        const [lo, hi] = ZK.teil;
        const z0 = Math.max(0, Math.min(1, (c - lo) / (hi - lo)));
        const z1 = Math.max(0, Math.min(1, (-c - lo) / (hi - lo)));
        const m = z0 * ZK.mitte[0] + z1 * ZK.mitte[1] + (1 - z0 - z1) * ZK.mitte[2];
        const j = Math.max(0, Math.min(n, Math.round((((c - m) / ZK.band + 1) / 2) * n)));
        return [z0, z1, j];
    }
    // die Zahl einer Strecke in [0, 1) (rein, aus ihrer Lage: dieselbe Strecke trägt bei jedem Bau denselben Ton)
    static _ackerZahl(x, z) {
        let h = (Math.imul(Math.round(x * 10), 73856093) ^ Math.imul(Math.round(z * 10), 19349663)) >>> 0;
        h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
        h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    // DAS PRISMA DES KAMMS (die Form des Acker-Pools): Sohle y 0 (x ±0,5), First y 1 (x 0), längs z ±0,5 — zwei Flanken und zwei
    // Stirnen, Lage, Normale und UV wie die Kiste der Wege (EIN Programm)
    static _ackerPrisma() {
        if (AnazhRealm._ackerPrismaGeo) return AnazhRealm._ackerPrismaGeo;
        const pos = [];
        const nor = [];
        const uv = [];
        const dreieck = (a, b, c) => {
            const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
            const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
            const l = Math.hypot(...n) || 1;
            for (const p of [a, b, c]) {
                pos.push(...p);
                nor.push(n[0] / l, n[1] / l, n[2] / l);
                uv.push(p[0] + 0.5, p[1]);
            }
        };
        const [L0, R0, F0, L1, R1, F1] = [
            [-0.5, 0, -0.5],
            [0.5, 0, -0.5],
            [0, 1, -0.5],
            [-0.5, 0, 0.5],
            [0.5, 0, 0.5],
            [0, 1, 0.5],
        ];
        dreieck(L0, L1, F1);
        dreieck(L0, F1, F0);
        dreieck(R0, F0, F1);
        dreieck(R0, F1, R1);
        dreieck(L0, F0, R0);
        dreieck(L1, R1, F1);
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
        return (AnazhRealm._ackerPrismaGeo = g);
    }
    // DIE PFLANZEN EINER DRILLREIHE (die Form des Frucht-Pools, getreide-feld): je Strecke `segM` die Pflanzen des Gesetzes
    // (phyto `ackerBestand().jeReiheM` × segM, längs z geschichtet mit Zitter, quer ±`halm.quer` der Reihe um ihre Linie), je
    // Pflanze die Halme der Bestockung — jeder ein schlankes Dreieck vom Fuß (Spitze nach unten, y 0) bis zur Ähre oben (Breite
    // `halmBreiteM` × `halm.aehre`, Höhe `spitze`…1, geneigt um `neigM`) — und ihre Blätter (`blaetter`, Fuß bei `blattFuss`,
    // die Spitze bei `blattSpitze` der Höhe quer bis `blattWeit` in die Zwischenreihe gebogen). Beidseitig (zwei Windungen, die
    // Normale zum Himmel gekippt wie die Halme der Wiese). Gebaut in der Einheit der Instanz: x in Reihen-Breiten (`reiheM`), y
    // in der Höhe des Stands, z in Strecken (`segM`) — die Instanz skaliert auf Meter, ihr Bündel (k Reihen) auf k-fache
    // Breite. `userData.halme` die Halme je Strecke (die Leser: `_ackerKoerperTakt`, die Station).
    static _ackerHalme() {
        if (AnazhRealm._ackerHalmGeo) return AnazhRealm._ackerHalmGeo;
        const AK = AnazhRealm.ACKER_KOERPER;
        const HA = AK.halm;
        const P = globalThis.__phytoCore;
        const BE = P.ACKER_GESETZ.bestand;
        const [sx, sz] = [BE.reiheM, AK.segM];
        const pflanzen = Math.round(P.ackerBestand().jeReiheM * sz);
        const pos = [];
        const nor = [];
        const uv = [];
        let s = 0x9e3779b9;
        const zuf = () => {
            s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0;
            s = Math.imul(s ^ (s >>> 13), 3266489909) >>> 0;
            return (s >>> 0) / 4294967296;
        };
        // je Ecke: x in Metern (÷ reiheM), y relativ zur Höhe, z in Metern (÷ segM)
        const ecke = (p, n, v) => {
            pos.push(p[0] / sx, p[1], p[2] / sz);
            nor.push(...n);
            uv.push(v[0], v[1]);
        };
        // ein Dreieck a–b–c beidseitig, die Normale der Ebene zum Himmel gekippt
        const blatt = (a, b, c) => {
            const [ux, uz] = [b[0] - a[0], b[2] - a[2]];
            const l0 = Math.hypot(ux, uz) || 1;
            for (const sg of [1, -1]) {
                const [nx, ny, nz] = [(-uz / l0) * sg * HA.kipp, 1, (ux / l0) * sg * HA.kipp];
                const l = Math.hypot(nx, ny, nz);
                const n = [nx / l, ny / l, nz / l];
                const [p, q] = sg > 0 ? [a, b] : [b, a];
                ecke(p, n, [0, 0]);
                ecke(q, n, [1, 0]);
                ecke(c, n, [0.5, 1]);
            }
        };
        let halme = 0;
        for (let i = 0; i < pflanzen; i++) {
            const px = (zuf() - 0.5) * 2 * HA.quer * sx;
            const pz = ((i + zuf()) / pflanzen - 0.5) * sz;
            for (let h = 0; h < BE.bestockung; h++) {
                const th = zuf() * Math.PI;
                const [ux, uz] = [Math.cos(th), Math.sin(th)];
                const ph = zuf() * Math.PI * 2;
                const nm = HA.neigM * (0.3 + zuf() * 0.7);
                const top = HA.spitze + (1 - HA.spitze) * zuf();
                const w = (BE.halmBreiteM * HA.aehre) / 2;
                const [tx, tz] = [px + Math.cos(ph) * nm, pz + Math.sin(ph) * nm];
                // der Halm: Fuß am Boden, die Ähre oben breit
                blatt([tx - ux * w, top, tz - uz * w], [tx + ux * w, top, tz + uz * w], [px, 0, pz]);
                halme++;
            }
            for (let b = 0; b < BE.blaetter; b++) {
                const seite = b % 2 ? 1 : -1; // die Blätter stehen zweizeilig quer zur Reihe
                const fy = HA.blattFuss[0] + (HA.blattFuss[1] - HA.blattFuss[0]) * zuf();
                const ty = HA.blattSpitze[0] + (HA.blattSpitze[1] - HA.blattSpitze[0]) * zuf();
                const wx = seite * HA.blattWeit * (0.5 + 0.5 * zuf()) * sx;
                const wz = (zuf() - 0.5) * HA.blattWeit * sx;
                const w = BE.blattBreiteM / 2;
                blatt([px, fy, pz - w], [px, fy, pz + w], [px + wx, ty, pz + wz]);
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
        g.userData.halme = halme;
        g.userData.pflanzen = pflanzen;
        return (AnazhRealm._ackerHalmGeo = g);
    }

    _stlWegeDispose() {
        // Mauer und Zaun gehören der alten Welt: ihre Stücke verlassen den Satz der Einfriedung
        for (const k of this.state.einfriedung ? [...this.state.einfriedung.keys()] : []) this._einfriedungFaellt(k);
        for (const feld of ["ackerKoerper"]) {
            const P = this.state[feld];
            for (const mesh of P ? [P.mesh, P.halmMesh] : [])
                if (mesh) {
                    if (mesh.parent) mesh.parent.remove(mesh);
                    this._instanzAbschied(mesh);
                }
            this.state[feld] = null;
        }
        // Die Wege-Karte leert sich (die Formen und die Kronen gehören der alten Welt; die neue pflanzt neu); die
        // Texturen bleiben (kein Re-Compile).
        const wk = this.state.wegeKarte;
        if (wk) {
            wk.siedlungen.length = 0;
            wk.kronen.clear();
            wk.kronenZellen.clear();
            wk.kronenRandMax = 0;
            for (const stufe of wk.stufen) {
                stufe.daten.fill(AnazhRealm.WEGE_KARTE.null);
                stufe.zentriert = false;
                stufe.gang = null;
                this._wegeSchichtHoch(stufe.tex, stufe.schicht);
                stufe.kronen.summe.fill(0);
                stufe.kronen.asche.fill(0);
                stufe.kronen.lava.fill(0);
                stufe.kronen.glut.fill(0);
                stufe.kronen.daten.fill(0);
                stufe.kronen.riss.fill(0);
                stufe.kronen.schmutz = null;
                this._wegeSchichtHoch(stufe.kronen.tex, stufe.schicht);
                this._wegeSchichtHoch(stufe.kronen.tex, stufe.kronen.rissSchicht);
            }
        }
        if (this._stlWegeKeys) this._stlWegeKeys.clear(); // die Session-Marken fallen mit (Rebuild baut neu)
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_siedlung_wege]);

// ===== ATLAS · Siedlung/wege — Außen-Konstanten =====
// WEGE_KARTE (`_wegeKarteEnsure`): die welt-verankerte Clipmap der Siedlungs-Wege um den Spieler, je Stufe ein
// Fenster (Kante `fensterM`, Texel `texelM`), Umzug ab `umzugM` Abstand zur Mitte — gesichert ist fensterM/2 −
// umzugM: NAH 512 m zu 0,5 m (ein 2,5-m-Weg = 5 Texel, die Kante bilinear weich), gesichert 208 m ≥ die Ring-Kante
// 194 m des Standard-Rings; FERN 2048 m zu 2 m, gesichert 768 m ≥ der größte Chunk-Ring (12,5 × 43,2 = 540 m).
// Der Rand fällt über ±max(randM, randMinM) weich (getretene Erde läuft in die Wiese aus; fern ≥ 1 Texel).
// DER BELAG (rg8unorm um `null` = 127, `voll` = 127 der volle Anteil; nie rg8snorm — r184 legt jede Daten-Textur auch als
// Render-Ziel an, ohne texture-formats-tier1 ist sie ungültig): je Kanal zwei Arten mit Vorzeichen — R: + getretene Erde, − Rasen;
// G: + Acker, − Pflaster. Ein Belag der Flächen eines Plans (fachwerk `belag`) trägt seinen Kanal und sein Vorzeichen (`belag`);
// eine Art, die die Karte nicht kennt, wirft laut (`_stlWegeBuild`). Das Pflaster liegt in G über dem Rasen in R: Kopfstein und
// Rasen-Keil grenzen ohne Naht aneinander; nur Erde und Rasen teilen den Kanal (der Rand des Wegs läuft über den Grund aus).
// DER TRAMPELPFAD (`_tritt`): die Zelle (m), die Halbbreite der getretenen Spur (der Leib, m) und ihr weicher Rand, die Tritte, mit
// denen 63 % der Erde stehen (ein Pfad nach einigen Dutzend Gängen), die Tage, in denen der Halm 63 % zurückholt, das Raster der
// Stufen, der PFAD (stoffe.K4: „ein 100× gegangener Weg wird Pfad (Gras-Dichte −60 %)“ — der Anteil der Halme, den die Wiese auf
// ihm höchstens trägt; die erste Stufe, die das hält, ist 6/8 bei 27,7 Tritten, `_trittStufe`), der Versatz, der kein Schritt
// ist (m), der Takt der Uploads (ms) und das Raster des Stands: die Zahl je Achtel-Tritt, die Zeit je Spiel-Stunde (die Erholung
// verschiebt sich um ≤ 2,1 ‰ der Zahl). DAS RAD TRITT SCHWERER (fahrzeug-medium-2, `rad`): die Durchfahrt eines Rads trägt 4,5
// Tritte des Fußes in die Zelle — Weaver & Dale 1978 (J. Appl. Ecol. 15, Bergwiese Poa pratensis / Festuca idahoensis, Montana;
// zitiert USDA Forest Service SDTDC 0423-1201, Kap. 3): 200 Durchfahrten eines Motorrads nahmen 9× so viel Bewuchs wie 200
// Wanderer, zwei Räder in EINER Spur = 4,5 je Rad. Bis hier trat das Rad wie ein Fuß: 10 Durchfahrten eines Wagens trugen der
// Zelle seiner Spur 20 Tritte, die Wege-Karte malt erst ab 27,7 — die Spur blieb unsichtbar (rinne_sichtbar).
AnazhRealm.TRITT = Object.freeze({
    zelleM: 0.5,
    halbM: 0.55,
    randM: 0.3,
    tritte: 20,
    erholTage: 20,
    vergessen: 0.5, // was unter einem halben Tritt erholt ist, ist vergessen (`_trittZahl`, `_trittErholen`)
    stufen: 8,
    pfadGras: 0.4,
    sprungM: 1.5,
    uploadMs: 250,
    standN: 8,
    standT: 24,
    rad: 4.5,
});
// DIE SCHWELLE DES WEGE-GANGS (A162, rein): ein Fenster der Wege-Karte malt in höchstens 30 s — die Zeit, in der der Boden nach
// Laden und Reise Äcker, Wege und Fluss-Band trägt (Cerny, Wired 2019: Schnellreise PS4 Pro 15 s, PS5 0,8 s; Soll A162 ≤ 30 s)
AnazhRealm.WEGE_GANG_MELDE_S = 30;
AnazhRealm.WEGE_KARTE = Object.freeze({
    stufen: Object.freeze([
        Object.freeze({ name: "nah", fensterM: 512, texelM: 0.5, umzugM: 48, randMinM: 0 }),
        Object.freeze({ name: "fern", fensterM: 2048, texelM: 2, umzugM: 256, randMinM: 2 }),
    ]),
    randM: 0.6,
    ausbissGitterM: 4, // das Gitter der Höhe unter dem Ausbiss (`_wegeHoeheGitter`): eine Ecke je 16 m² statt eines Rufs des Genoms je Texel
    kanaele: 4, // je Texel: R Erde/Rasen · G Acker/Pflaster · B die Zelge des Ackers (± 0/1) · A seine Lage im Streifen (`_wegeKarteMale`)
    // das Pflaster trägt zwei Höhen (w28-weg-koerper, `_wegeKarteMale`): bis `gehAnteil` des Bytes seine Deckung (Gehweg, Platz),
    // darüber die Lage zum Bord der Fahrbahn, linear über ±`fahrRandM` (die ferne Stufe: ± ihr `randMinM`)
    gehAnteil: 0.5,
    fahrRandM: 1,
    kantWeich: 0.08, // die Kante des Pflasters ist nie schärfer als dieser Anteil seiner Deckung (`_wegeBodenFarbe`)
    // DER SAUM DER ERDE (haus-grasmatte-1, `_wegeErdeSaum`): der Rand der getretenen Erde folgt dem Rauschen des Bodens (`freq`,
    // `schicht`: dieselbe Probe wie der Rand der Laubstreu, λ ≈ 1,4 m), nie der geraden Kante der Form; `amp` verschiebt ihn im
    // Rampen-Inneren (4 · e · (kern − e) / kern²), die volle Wiese und der KERN des Pfads (ab `kern` blanke Erde: die Wiese vor der
    // Tür hält ≥ 0,9, diag-settlement) bleiben — Dale & Weaver 1974: der Tritt wirkt bis ≈ 2 m vom Rand des Pfads, der Saum ist
    // eine Zone, keine Linie.
    // `aussenM` (haus-saum-1): außerhalb ihrer Kante fällt die Erde über 1,4 m aus (`_wegeFormGewicht` `aussen`) — mit der inneren
    // Rampe (randM 0,6) ist die Zone des Tritts 2 m breit (Dale & Weaver 1974); die Wiese dünnt und kürzt sich in ihr
    // (`NAH_WIESE.trittKuerzt`). Bis hier kippte der Rand über ±0,6 m.
    saum: Object.freeze({ amp: 0.75, freq: 0.7, schicht: 3.3, kern: 0.9, aussenM: 1.4 }),
    voll: 127,
    null: 127,
    belag: Object.freeze({
        weg: Object.freeze({ kanal: 0, wert: 1 }),
        gras: Object.freeze({ kanal: 0, wert: -1 }),
        pflaster: Object.freeze({ kanal: 1, wert: -1 }),
    }),
});
// DIE KRUSTE DER LAVA (`_lavaKruste`): das Feld der Schollen (die Raum-Probe des Laub-Rands, λ ≈ 1,4 m) und der feinen Risse (die
// Kiesel-Oktave des Mikro-Reliefs, `TERRAIN_BUMP.freq2`, ihr Anteil `rissAnteil`) — beide lädt der Boden-Stoff ohnehin; der Riss
// ist offen bis |n| < `offen` · w (beim Ausbruch etwa die Hälfte der Fläche im weichen Band, σ des Felds 0,25), die Scholle trägt
// die Haut des Kerns (`lava`), der Riss die Schmelze; am Rand der Decke (Dicke unter `randDicke`) reißt nichts. Die kalte Fuge
// (|n| < `fuge`) dunkelt die Kruste auf `fugeTon`, die Schollen streuen ±`ton` im Ton, ihre Kante hebt sich um `relief` (m).
AnazhRealm.LAVA_KRUSTE = Object.freeze({
    rissAnteil: 0.2,
    offen: 0.17,
    fein: 0.4,
    randDicke: Object.freeze([0.5, 1]),
    fuge: 0.035,
    fugeTon: 0.45,
    ton: 0.25,
    // DIE FORM DER KRUSTE liest der Kern (`lavaKrusteForm`, Hon 1994 × Bai & Pollard 2000 × Archimedes): die Schollen sind Platten
    // von 1/saum.freq m, sie rissen, als die Kruste ein Fünftel davon trug — die Kante steht um ihren Freibord (1 − ρk/ρ)·C über
    // der Fuge (bis hier 6 cm von Hand). Das feine Netz ist die Platte der jungen Haut κ·C(alter_zehe) (3,7 cm), als Vielfaches
    // von freq2 (bis hier 10 von Hand).
    get relief() {
        return globalThis.__gelaendeCore.lavaKrusteForm(1 / AnazhRealm.WEGE_KARTE.saum.freq).freibordM;
    },
    streck: 4.5, // Keszthelyi & Denlinger 1996: Hautdicke mm–cm — f = 1 + 4,5·r.x (Blindpaar 86,5 → 85,6 %, σL* 13,5 → 13,7)
    streckMin: 0.1, // die dünnste Haut: 1 mm in 1 cm (Keszthelyi & Denlinger 1996, mm–cm) — f ≥ 0,1, sonst wäre ln f unendlich
    rissK: 1140 + 273.15, // das Innere, das der Riss zeigt (K): Helz & Thornber 1987, Kilauea-Schmelze 1140 °C
    get netz() {
        const g = globalThis.__gelaendeCore;
        return 1 / (g.lavaPlatteM(g.VULKAN.werte().alter_zehe) * AnazhRealm.TERRAIN_BUMP.freq2);
    },
    netzOffen: 0.6, // seine Fuge, Anteil der Schollen-Fuge (offen)
});
// DER NERV DES RISSES (rein, O(1)): der Riss zeigt die Schmelze — nie kälter als die Basis der Kruste (Hon 1994: 1070 °C), nie
// heißer als der Ausbruch (`_lavaSpanne` t0); Rückgabe der Bruch als Satz oder null.
AnazhRealm.lavaRissHaelt = (rissK, basisK, t0) =>
    rissK >= basisK && rissK < t0 ? null : `Riss ${rissK} K ausserhalb [Basis ${basisK} K, Ausbruch ${t0} K)`;
// Selbsttest des Nervs: provoziert feuert er, still ohne Bruch
if (!AnazhRealm.lavaRissHaelt(1300, 1343.15, 1650) || AnazhRealm.lavaRissHaelt(1413.15, 1343.15, 1650))
    throw new Error("lavaRissHaelt: der Selbsttest des Nervs riss");
// DIE LAUB-STREU UNTER DEN KRONEN (`_kronenStreuNeu`, Welle 5 Boden): je Wege-Stufe eine R8-Karte im selben Fenster — `texelM` je Stufe
// (nah 1 m, fern 4 m: 512² = 256 KB je Stufe); eine Krone legt `dichte` Laubstreu bis `kern` × Kronen-Radius, weich
// fallend bis `rand` × Radius (die Krone des Studio-Baums reicht über den Schüchternheits-Radius hinaus, das Laub weht
// vor die Traufe), Kronen summieren sich (zwei überlappende decken den Grund); `kroneJeHoehe` = Kronen-Radius je Meter
// Sichthöhe für Streu-Arten ohne Kronen-Eintrag im Wald-Generator; `uploadMs` = höchstens ein Upload je Stufe in diesem
// Takt; `zelleM` = die Kante der Index-Zellen des Kronen-Registers (ein Nah-Umzug fragt ≤ 30 Zellen, ein ferner ≤ 204 —
// um den größten Laub-Rand 21 m erweitert —, nie den Bestand).
// DIE FERNE DER STADT (`_stadtFerneTakt`): bis `reichM` vom Spieler trägt eine Stadt ihre Massen (plus ihre Ringe); die Kiste
// eines Hauses reicht `sockelM` unter seinen Grund (der Hang), das Dach steht `ueberM` über die Wand; je `jeTakte` Takte EINE Kachel.
// Ihre Straßen liegen bis `strassenM` in der Wege-Karte (das Fenster der fernen Stufe reicht 1024 m), jenseits `bandAbM`
// (drei Kacheln: bis dahin liegt jede Kachel ganz im Fenster) als Band im Pool der Ferne (`_stadtFerneBand`: `bandHubM` über
// dem Grund, `bandDickM` dick, `bandSpielM` Spiel an der Grenze).
// Ein stehendes Haus der Stadt trägt bis zum Rand am Schirm (`_randSchirm("stadt")`, foundry-core T.rand) seinen Satz im Welt-March, dahinter seine Masse (`_stadtMasseRegt`).
// Eine Kachel ohne Plan bestellt ihn bis zu demselben Rand (dahinter ist ein Los ≤ 5 px); dahinter tragen die Massen des Worts ihre Häuser. `wachM`: so weit
// erwacht eine Kachel (ihr Dasein, Lehre 13: kein Schirm legt die Existenz um — siedlung-ort `_ortAmSchirm`).
// Ein Haus mit Kiste bestellt seine Stufe bis `kegelAbM` rundum, dahinter im Blickkegel (+ `kegelRandGrad`, Grundriss `kegelHausM`).
AnazhRealm.STADT_FERNE = Object.freeze({
    reichM: 3000,
    strassenM: 1200,
    bandAbM: 768,
    bandSpielM: 64,
    bandHubM: 0.6,
    bandDickM: 3,
    sockelM: 2.5,
    ueberM: 0.5,
    jeTakte: 6,
    // die Wege eines fernen Orts in Raten: so viele ms je Takt (RAIL, Google 2015: 10 ms Arbeit je Bild bei 60 Hz — das Buch nimmt ein Drittel)
    wegeMsJeTakt: 3,
    wachM: 300,
    kegelAbM: 30,
    kegelRandGrad: 15,
    kegelHausM: 12,
});
// liegt ein Stück des Linienzugs `pts` (plan-lokal) binnen `r` um (x, z)? (der Abstand Punkt–Strecke wie fachwerk `belagAm`)
AnazhRealm.wegNaheAm = (pts, x, z, r) => {
    if (!Array.isArray(pts)) return false;
    for (let i = 0; i + 1 < pts.length; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        const [dx, dz] = [b.x - a.x, b.z - a.z];
        const ll = dx * dx + dz * dz;
        const h = ll > 1e-9 ? Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / ll)) : 0;
        if (Math.hypot(x - (a.x + dx * h), z - (a.z + dz * h)) <= r) return true;
    }
    return false;
};
{
    const L = [
        { x: 0, z: 0 },
        { x: 10, z: 0 },
    ];
    const f = AnazhRealm.wegNaheAm;
    if (
        !f(L, 5, 3, 3) ||
        f(L, 5, 3.1, 3) ||
        !f(L, 12, 0, 2) ||
        f(L, 12.5, 0, 2) ||
        f(null, 0, 0, 9) ||
        f([L[0]], 0, 0, 9)
    )
        throw new Error("wegNaheAm Selbsttest: der Abstand zur Strecke trägt nicht");
}
// DER KÖRPER DES ACKERS (`_ackerKoerperTakt`; das Maß der Furche und der Frucht trägt phyto-core ACKER_GESETZ): der Takt des
// Neulegens in Bild-Sekunden, der Kreis um das Auge, die Länge einer Strecke, die Sohle des Kamms im Grund, die Stufe des
// Stands in Tagen (darunter legt nichts neu), das Stück einer Hand (längs seiner Reihen · quer: vier Furchen) und die Streuung
// der Farbe je Reihe. acker-kette 2: `streuErde` die Streuung der Erde je Kamm; `wieseWeicht` die Deckung des gemalten Ackers, ab
// der Wiese und Nah-Streu ihm weichen (`_ackerGrund`, die halbe Deckung wie die Kante des Pflasters); die Halme der Frucht stehen
// in Drillreihen (getreide-feld): je Abstand vom Auge trägt EINE Instanz k Reihen k-fach breit (die Blattfläche je Boden bleibt,
// die Dreiecke fallen mit 1/k) — k nach dem BLICK (`_ackerBlick`, flur S2: höchstens ein Dreieck je Bildpunkt des Bodens), über
// `buendelMax` Reihen trägt der Boden die Frucht, `augeMinM` die kleinste Höhe des Auges über dem Acker; der Kreis wandert in
// Schritten `halmSchrittM`, der Fuß bei `fussAnteil` der Kamm-Höhe (die Drillreihe läuft
// über Kamm und Furche: ihr Fuß in der Mitte des Kamms); `deckeVoll` die Deckung des
// Stands, bei der die Blätter die Zwischenreihe ganz erreichen; `halm` die Form der Pflanze (`_ackerHalme`: die Pflanze quer um
// ±`quer` Reihen-Breiten, die Neigung des Halms in Metern, die kürzeste Spitze relativ, die Ähre als Vielfaches der Halm-Breite,
// Fuß und Spitze des Blatts relativ zur Höhe, seine Weite in Reihen-Breiten, die Kippung der Normale zum Himmel) — 416 Dreiecke
// je Strecke (52 Pflanzen, 104 Halme). Bis hier: je 0,3-m-Kamm 30 Blätter je 1,5 m, 67 Halme/m², 60 Dreiecke je Strecke.
// DAS BILD DER FURCHE (flur30): sein Gesetz steht im Kern der Flur (flur-core FLUR_GESETZ.bild, `flurAckerTon`) — der Boden-Stoff
// (`_ackerFurche`, der Rain in `_wegeBodenFarbe`) liest es dort, das Studio der Flur rechnet damit sein Auge (worlds/flur/auge.js).
// DIE ZELGE IM BYTE (flur29, `_zelgeCode` / `_zelgeLesen`, B der Wege-Karte): je Zelge die Mitte ihres Bands (Zelge 0 +, Zelge 1 −,
// Zelge 2 um 0), ± `band` die Stufe des Anteils; `teil` die Grenzen, zwischen denen der Anteil einer Zelge 0 → 1 steigt (die Lücke
// zwischen den Bändern trägt das Runden des Bytes bis zum Gewicht 0,15 am Rand der Form; je Band 51 der 127 Werte, die 5 Stufen 13 auseinander)
AnazhRealm.ZELGE_KARTE = Object.freeze({
    mitte: Object.freeze([0.8, -0.8, 0]),
    band: 0.2,
    teil: Object.freeze([0.25, 0.55]),
});
AnazhRealm.ACKER_KOERPER = Object.freeze({
    taktS: 0.5,
    nahM: 90,
    segM: 1.5,
    sohleM: 0.05,
    stufeTage: 3,
    stueckM: 3,
    bahnM: 1.2,
    streuFarbe: 0.16,
    streuErde: 0.12,
    erdeFeucht: 0.62,
    wieseWeicht: 0.5,
    buendelMax: 64,
    augeMinM: 0.5,
    halmSchrittM: 8,
    fussAnteil: 0.5,
    deckeVoll: 0.8,
    halm: Object.freeze({
        quer: 0.12,
        neigM: 0.06,
        spitze: 0.82,
        aehre: 2.2,
        blattFuss: Object.freeze([0.12, 0.45]),
        blattSpitze: Object.freeze([0.4, 0.75]),
        blattWeit: 0.5,
        kipp: 0.6,
    }),
});
AnazhRealm.LAUB_STREU = Object.freeze({
    texelM: Object.freeze([1, 4]),
    dichte: 0.6,
    kern: 1.0,
    rand: 1.7,
    kroneJeHoehe: 0.35,
    uploadMs: 250,
    zelleM: 64,
});
