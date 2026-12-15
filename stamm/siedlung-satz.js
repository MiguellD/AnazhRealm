class AnazhRealm_siedlung_satz {
    // ===== ATLAS · Siedlung/satz — Bau-Satz · Satz-Kern · Bau setzen · Fundament · Katalog · Arten-Substanz =====
    // ═══ DER BAU-SATZ (Welle 6) ═══
    // Die Draw-Einheit des gesetzten Studio-Baus ist sein STOFF, nie seine Gestalt. Befund (echte GPU, Mess-Wiese
    // −900/−850, `werkbank band`): jede Instanz-Gruppe ist EINE Geometrie (`f:<preset>|<gestalt>|<lod>[|ov]:<teil>`), und
    // WebGPU zieht jede einzeln — das griechische Dorf (jedes Haus trägt seine Parzelle als ov-Prägung: eine Gestalt je
    // Haus, count 1) zeichnete je Haus seine drei L2-Stoffe, 11 Häuser = 33 Befehle (die Band-Klasse „karten", die
    // Häuser sind keine Karten), die Felszacken je Gestalt eine Gruppe aus EINEM Stoff: 15 Gestalten = 15 Befehle im
    // Hauptbild, 14 + 5 in den Kaskaden. Der Bau-Satz legt jede Gruppe einer Satz-Art (`BAU_SATZ`, je Studio-Art) als
    // BEREICH in den Pool-Satz ihres Stoffs (die EINE Pool-Mechanik des Chunk-Satzes): ihre Instanzen in Welt-Lage,
    // byte-gleich gerechnet aus Geometrie × Instanz-Matrix (Normale × Normalen-Matrix, Farbe × Instanz-Farbe, die
    // Instanz-Attribute der Fassade je Vertex). Die Gruppe bleibt die Wahrheit ihrer Slots (Belegen · Freigeben ·
    // Raycast · Gnadenfrist); sie zeichnet nie selbst — jede Mutation ihrer Draw-Wahrheit meldet der EINE Chokepoint
    // `_archMeshBundleTouch`, der Bereich legt sich im nächsten Satz-Takt neu (Kosten an der Änderung).
    // Nicht im Satz: was wandert (Tür-Flügel `leaf.tuer`, Haspel-Teil `leaf.welle`, Fahrzeug), was die Dither-Blende je Instanz trägt und
    // oft wiederkehrt (Baum, Strauch), die Karte (der EINE Atlas), die Streu (regional), ein Schatten-Zwilling (er lebt
    // auf seiner eigenen Ebene — im Satz stünde er im Hauptbild).
    // DER WURF-SATZ (S3, das Wurf-Gesetz E1): der Schatten-Zwilling einer Satz-Art (die NUR-WURF-Stufe 3 von Haus und
    // Ausstattung, mit dem EINEN Schatten-Stoff, aDeckt 1) liegt im Satz `bauWurf` seines Stoffs — EIN Befehl je Kaskade für
    // jeden Werfer, nie im Hauptbild (SHADOW_TWIN_LAYER, `_chunkSatzPass` wählt dort nie). Vorher warf jedes Haus mit seiner
    // gezeigten Stufe in die Kaskaden (L0 31 660–101 716 Dreiecke je Haus und Kaskade).
    _bauSatzArt(leaf, regionKey, castShadow) {
        if (regionKey != null || !leaf || leaf.tuer || leaf.welle || !leaf.mat) return null;
        const m = typeof leaf.leafKey === "string" ? /^f:([^|]+)\|/.exec(leaf.leafKey) : null;
        if (!m) return null;
        const buch = this._foundry && this._foundry.recipes ? this._foundry.recipes : null;
        const rec = buch ? buch[m[1]] : null;
        const name = rec ? AnazhRealm.BAU_SATZ[rec.kind] : null;
        if (!name) return null;
        const wurf = leaf.shadowTwin === true;
        // DER EINE SATZ-STOFF (K43-2): ein gezeigter Bereich zeichnet im Stoff seiner KLASSE (`_satzStoff`: Art · Seh-Klasse ·
        // Seite · Durchsicht · was der Stoff sonst webt), seine Regler (Rauheit · Metall · Deckkraft · Glut) reisen je Ecke
        // (`aRegler`, `aGlut`, `_bauSatzBlock`). Vorher war die Art die uuid des Studio-Stoffs: jede Glut-Stärke ein Satz.
        const satzMat = wurf ? leaf.mat : this._satzStoff(leaf.mat);
        const art = wurf
            ? "bauWurf|" + leaf.mat.uuid + "|S"
            : name + "|" + satzMat.userData.satzSchluessel + (castShadow ? "|w" : "|-");
        const st = this.state;
        if (!st.satzStoffe) st.satzStoffe = new Map();
        if (!st.satzStoffe.has(art))
            st.satzStoffe.set(
                art,
                wurf
                    ? {
                          name: "bauWurf",
                          mat: leaf.mat,
                          wurf: true,
                          nurWurf: true,
                          // der Wurf liest das Jahr (`JAHR_ARTEN`): sein Satz trägt die Ecken, die sein Stoff liest
                          attr:
                              leaf.mat.userData.jahr === true
                                  ? AnazhRealm.BAU_WURF_JAHR_ATTR
                                  : AnazhRealm.BAU_WURF_ATTR,
                      }
                    : {
                          name,
                          mat: satzMat,
                          wurf: !!castShadow,
                          // der Stein-Stoff liest seine Lage im Verband aus dem uv (`_steinStoff`): sein Satz trägt es mit
                          attr: satzMat.userData.stein ? AnazhRealm.BAU_STEIN_ATTR : undefined,
                      }
            );
        return art;
    }

    // DER SATZ-STOFF EINES STUDIO-STOFFS (K43-2): derselbe Bau des Wirts (`_foundryTreeMaterial`) ohne die Regler, die je
    // Ecke reisen — Rauheit, Metall, Emissiv × Stärke, die Deckkraft (ein durchsichtiger bleibt durchsichtig, die Zahl
    // reist). Was den Stoff sonst trägt (Art · Seh-Klasse · Seite · flach · Umgebung · Gewebe · Leucht-Gesetz · Zeitplan ·
    // Klarlack) bleibt seine Identität. Fail-closed: ein Stoff ohne Studio-Herkunft ist ein Bruch.
    _satzStoff(mat) {
        const u = mat && mat.userData;
        if (!u || typeof u.foundryKind !== "string")
            throw new Error(`_satzStoff: der Stoff ${mat && mat.uuid} trägt keine Studio-Herkunft (foundryKind)`);
        const mp = u.foundryMp ? Object.assign({}, u.foundryMp) : {};
        const durch = typeof mp.opacity === "number" && mp.opacity < 1;
        // (der Verband reist je Ecke in der vierten Stelle von `aRegler`, `_satzRegler` · `BAU_SATZ_ATTR`)
        for (const k of ["roughness", "metalness", "emissive", "emissiveIntensity", "opacity", "verband"]) delete mp[k];
        if (durch) mp.opacity = 0.5; // die Marke der Durchsicht — die Deckkraft liest der Stoff aus `aRegler.z`
        mp.satzRegler = true; // die Marke des Satz-Stoffs (kein Regler, kein Teil der Stoff-Identität `budgetStoff`)
        return this._foundryTreeMaterial(u.foundryKind, mp, false, null);
    }

    // Die Regler eines Bereichs je Ecke (K43-2): Rauheit · Metall · Deckkraft und Emissiv × Glut-Stärke aus dem Studio-Stoff
    // seiner Gruppe — dieselbe Lesung (`budgetRegler`), mit der der Wirt den Stoff sonst baut.
    static _satzRegler(mat) {
        const u = (mat && mat.userData) || {};
        const R = globalThis.__phytoCore.budgetRegler(u.foundryKind, u.foundryMp || null);
        // (die Glut je Ecke ist ein Bildwert des Labors, der Satz-Stoff teilt ihn durch die Belichtung, `_foundryTreeMaterial`;
        // eine Lichtquelle — Seh-Klasse glut — trüge Leuchtdichte und stünde im Satz falsch; das Feuer leuchtet aus
        // seiner Farbe)
        if (R.em && u.foundryMp && u.foundryMp.seh === "glut" && !(u.foundryMp.leucht > 0))
            throw new Error(
                `_satzRegler: der Stoff „${u.foundryKind}“ ist eine Lichtquelle mit Emissiv — der Satz trägt nur Bildwerte`
            );
        const e = R.em ? [R.em[0] * R.emI, R.em[1] * R.emI, R.em[2] * R.emI] : [0, 0, 0];
        // DER VERBAND des Stoffs (w28-haus-stoff, fachwerk `VERBAND_GESETZ`): die Nummer seiner Zeile — 0, wo er keinen trägt
        const vb = u.foundryMp && u.foundryMp.verband > 0 ? u.foundryMp.verband | 0 : 0;
        return { regler: [R.r, R.mt, R.op], glut: e, verband: vb };
    }

    // Die Marke einer geänderten Satz-Gruppe (der Takt legt ihren Bereich neu oder nimmt ihn heraus).
    _bauSatzMarke(key, art) {
        const st = this.state;
        (st.bauSatzSchmutzig || (st.bauSatzSchmutzig = new Map())).set(key, art);
    }

    // Je Render vor dem Index-Takt des Satzes: jede markierte Gruppe legt ihren Bereich (lebt sie) oder verlässt den Satz
    // (leer, entsorgt). DIE KOSTEN AN DER ÄNDERUNG (stadt-takt, Radeon echt, Messort stadt gehend: `_tickBauSatz` 3,08 ms je
    // Takt ab p95; 2323 Marken an 594 Gruppen in 40 s): vorher legte jede Marke den GANZEN Bereich neu — eine Gruppe mit 48
    // Laternen rechnete bei jedem Belegen und Freigeben alle 48 (101 Takte p50 1,1 ms), und der Stufen-Wechsel eines Hauses
    // legte 36k–108k Ecken in EINEM Takt (24 Takte p50 5,9 ms, bis 27,4). Jetzt legt ein stehender Bereich nur die Slots, deren
    // Stempel (Matrix · Farbe · Instanz-Attribute) sich änderte (`_bauSatzSlots`), und ein großer neuer Bereich tritt in Raten
    // ein (`_bauSatzRate`, Stück für Stück von BAU_SATZ_STUECK Ecken, nah zuerst — Lehre 14); solange einer in Raten
    // tritt, wartet jeder Austritt: der alte Stufen-Bereich geht erst, wenn der neue steht. Bis das erste Weltbild steht,
    // gilt kein Deckel (das Bild wartet auf jedes ganze Haus, `_weltbildSteht`); eine Linse, die den Satz auf die Wahrheit
    // seiner Gruppen legt, ruft ihn mit `deckel` Infinity (jede Rate tritt ein, jeder Austritt geht).
    // DIE EINE FRIST DER BAU-ARBEIT (w25-stadt-takt-2, Lehre 14 und 25): die Raten legen ihre Stücke bis zur Frist des Takts
    // (`_bauFrist("satz")`), mindestens EINES — bis hier legten sie je Takt ihre eigenen BAU_SATZ_ECKEN_JE_TAKT (8 192) Ecken
    // NEBEN der Frist, die der Planer davor schon trug: Messort stadt, erster Gang, GTX `_tickBauSatz` 5,3 ms in der Takt-Mitte
    // (`_satzBlockEcken` 3,3 ms, ~0,6 µs je Ecke; gate:geh-zerlegung 90aed4f2).
    _tickBauSatz(deckel) {
        const st = this.state;
        const sm = st.bauSatzSchmutzig;
        const raten = st.bauSatzRaten;
        if (!(sm && sm.size > 0) && !(raten && raten.size > 0)) return this._satzWerkRuhe();
        const groups = st.archInstanceGroups;
        const saetze = st.chunkSaetze;
        const ohne = deckel === Infinity || st._weltbildDa == null;
        const gehen = this._bauSatzGehen || (this._bauSatzGehen = []);
        gehen.length = 0;
        if (sm) {
            for (const [key, art] of sm) {
                const g = groups ? groups.get(key) : null;
                const lebt = !!g && g.satz === art && (g.liveCount || 0) > 0;
                const r = raten ? raten.get(key) : null;
                if (r) {
                    if (lebt && r.art === art && r.g === g && r.geom === g.geom) continue; // die Rate legt weiter
                    this._bauSatzRateFort(r, true);
                }
                const s = saetze ? saetze.get(art) : null;
                const b = s ? s.bloecke.get(key) : null;
                if (!lebt || (b && b.bau && g.liveCount < b.bau.cnt)) gehen.push(key, art);
                else this._bauSatzLege(key, art, g, b, ohne ? Infinity : 0);
            }
            sm.clear();
        }
        if (raten && raten.size > 0) this._bauSatzRaten(ohne ? Infinity : this._bauFrist("satz"));
        const warten = !!raten && raten.size > 0;
        for (let i = 0; i < gehen.length; i += 2) {
            const key = gehen[i],
                art = gehen[i + 1];
            if (warten) {
                this._bauSatzMarke(key, art);
                continue;
            }
            const g = groups ? groups.get(key) : null;
            if (g && g.satz === art && (g.liveCount || 0) > 0)
                this._bauSatzLege(key, art, g, saetze.get(art).bloecke.get(key), Infinity);
            else this._chunkSatzAus(art, key);
        }
    }

    // Legt den Bereich einer lebenden Gruppe: steht er, nur die geänderten Slots; sonst ganz — über dem Deckel in Raten.
    // Rückgabe: die gelegten Ecken (sie zählen gegen den Deckel des Takts).
    _bauSatzLege(key, art, g, b, budget) {
        if (b && b.bau && this._bauSatzSlots(b, g)) {
            this._bauSatzBildSteht(g);
            return b.bau.gelegt;
        }
        const N = g.geom.attributes.position.count * g.liveCount;
        if (N > budget && N > AnazhRealm.BAU_SATZ_STUECK) {
            this._bauSatzRateNeu(key, art, g);
            return 0;
        }
        const a = g.mesh.instanceMatrix.array;
        const bau = this._bauSatzStand(g); // der Stempel zuerst: er trägt die Stufen des Alters, die der Block liest
        this._chunkSatzEin(art, key, this._bauSatzBlock(g, bau), this._bauSatzChunk(a)).bau = bau;
        this._bauSatzBildSteht(g);
        return N;
    }

    // DER BEREICH STEHT (haus-wand): jedes Werk der Gruppe, dessen Bild auf ihn wartete (`_archBildGanz` → `_bildWartet`), wird
    // geweckt — sein Vorgänger (Masse, Satz im Welt-March, Stellvertreter) urteilt im nächsten Gang neu und weicht dem ganzen Bau.
    _bauSatzBildSteht(g) {
        const E = g.slotEntry;
        if (!E) return;
        for (let i = 0, n = g.liveCount | 0; i < n; i++) {
            const e = E[i];
            if (e && e._bildWartet) {
                e._bildWartet = false;
                this._cullWecken(e);
            }
        }
    }

    // Der Chunk eines Bereichs (die Nah-fern-Ordnung des Satzes): der seiner ersten Instanz.
    _bauSatzChunk(im) {
        const span = this._voxelChunkConfig().span;
        return Math.floor(im[12] / span) + "," + Math.floor(im[14] / span);
    }

    // Der Stand eines Bau-Bereichs (`b.bau`): seine Vorlage, sein Stoff, seine Instanzen und je Slot der STEMPEL dessen, was
    // seine Ecken trägt — Matrix (16), Farbe (3), die Instanz-Attribute der Fassade (`je`), die Stufen des Alters seines Werks
    // (je Schicht eine, `_satzAlter`: wo der Stoff altert).
    _bauSatzStand(g) {
        const sts = this.state.satzStoffe ? this.state.satzStoffe.get(g.satz) : null;
        const attr = (sts && sts.attr) || AnazhRealm.BAU_SATZ_ATTR;
        const je = [];
        let K = 19;
        for (const [name, is] of attr) {
            const q = g.geom.attributes[name];
            if (q && q.isInstancedBufferAttribute === true) {
                je.push([name, is]);
                K += is;
            }
        }
        const alter = this._satzAlter(g);
        if (alter) K += alter.L;
        const cnt = g.liveCount | 0;
        const bau = {
            geom: g.geom,
            mat: g.mesh.material,
            n: g.geom.attributes.position.count,
            cnt,
            je,
            alter,
            K,
            stempel: new Float32Array(Math.max(1, cnt) * K),
            gelegt: 0,
        };
        for (let i = 0; i < cnt; i++) this._bauSatzStempel(bau, g, i);
        return bau;
    }

    // Stempelt Slot `i` neu; true, wenn sich etwas änderte, das seine Ecken trägt.
    _bauSatzStempel(bau, g, i) {
        const S = bau.stempel;
        const im = g.mesh.instanceMatrix.array;
        const ic = g.mesh.instanceColor ? g.mesh.instanceColor.array : null;
        let k = i * bau.K,
            anders = false;
        for (let j = i * 16, e = j + 16; j < e; j++, k++)
            if (S[k] !== im[j]) {
                S[k] = im[j];
                anders = true;
            }
        for (let c = 0; c < 3; c++, k++) {
            const v = ic ? ic[i * 3 + c] : 1;
            if (S[k] !== v) {
                S[k] = v;
                anders = true;
            }
        }
        for (const [name, is] of bau.je) {
            const A = g.geom.attributes[name].array;
            for (let c = 0; c < is; c++, k++) {
                const v = A[i * is + c];
                if (S[k] !== v) {
                    S[k] = v;
                    anders = true;
                }
            }
        }
        if (bau.alter && this._satzAlterStempel(bau, g, i)) anders = true;
        return anders;
    }

    // DER SLOT-ABGLEICH eines stehenden Bereichs: die Größe folgt der Gruppe (`_bauSatzGroesse`), jeder Lauf geänderter Slots
    // legt seine Ecken (`_satzBlockEcken` ab seinem ersten Slot), die Zellen legen sich nur neu, wenn Lage oder Zahl sich
    // ändern (neue Zellen: jeder Pass schreibt sie), sonst folgen die Hüllen der gelegten Slots. false: Vorlage oder Stoff
    // wechselten — der Bereich legt sich ganz.
    _bauSatzSlots(b, g) {
        const bau = b.bau;
        if (bau.geom !== g.geom || bau.mat !== g.mesh.material) return false;
        const s = this.state.chunkSaetze.get(g.satz);
        const c = bau.cnt,
            c2 = g.liveCount | 0;
        const v0 = b.vStart;
        bau.gelegt = 0;
        if (c2 !== c) this._bauSatzGroesse(s, b, c2);
        if (bau.stempel.length < c2 * bau.K) {
            const neu = new Float32Array(Math.ceil(c2 * 1.5) * bau.K);
            neu.set(bau.stempel);
            bau.stempel = neu;
        }
        const sts = this.state.satzStoffe ? this.state.satzStoffe.get(g.satz) : null;
        const attr = (sts && sts.attr) || AnazhRealm.BAU_SATZ_ATTR;
        const regler = attr !== AnazhRealm.BAU_WURF_ATTR ? AnazhRealm._satzRegler(g.mesh.material) : null;
        const im = g.mesh.instanceMatrix.array;
        const ic = g.mesh.instanceColor ? g.mesh.instanceColor.array : null;
        let lauf = -1,
            erst = -1,
            letzt = -1;
        for (let i = 0; i <= c2; i++) {
            if (i < c2 && (this._bauSatzStempel(bau, g, i) || i >= c)) {
                if (lauf < 0) lauf = i;
                continue;
            }
            if (lauf < 0) continue;
            const A = this._satzBlockEcken(g.geom, im, ic, i - lauf, attr, g.key, regler, lauf, 0, -1, bau);
            this._chunkSatzLege(s, b.vStart + lauf * bau.n, A, (i - lauf) * bau.n, false);
            bau.gelegt += (i - lauf) * bau.n;
            if (erst < 0) erst = lauf;
            letzt = i;
            lauf = -1;
        }
        b.geom.quelle = [g.geom, im, ic, c2, attr, g.key, regler, bau];
        if (c2 !== c || b.vStart !== v0) {
            const I = this._satzBlockIndex(g.geom, c2);
            const iAlt = b.iAnzahl;
            this._chunkSatzZellen(b, I.index.array, b.vStart, I.zellen, null);
            s.iSumme += b.iAnzahl - iAlt;
            this._chunkSatzHuelle(s, b);
        } else if (erst >= 0) this._chunkSatzHuelle(s, b, null, erst, letzt);
        return true;
    }

    // Die Größe eines stehenden Bereichs folgt seiner Gruppe: er schrumpft am Ende, wächst am Ende (am Hochwasser oder in
    // einen freien Lauf), sonst zieht er um (die gelegten Ecken kopiert, nie neu gerechnet).
    _bauSatzGroesse(s, b, c2) {
        const bau = b.bau;
        const alt = b.vAnzahl,
            neu = c2 * bau.n;
        if (neu < alt) this._chunkSatzVFrei(s, b.vStart + neu, alt - neu);
        else if (neu > alt) {
            const ende = b.vStart + alt,
                mehr = neu - alt;
            if (ende === s.vEnde) {
                if (ende + mehr > s.vKap)
                    this._chunkSatzGeometrie(s, Math.max(ende + mehr, Math.ceil(s.vKap * 1.5)), s.iKap);
                s.vEnde += mehr;
            } else if (!this._satzFreiAb(s.vFrei, ende, mehr)) {
                const v = this._chunkSatzVAlloc(s, neu);
                for (const { name, gis } of s.attr) {
                    const ga = s.geom.attributes[name];
                    ga.array.copyWithin(v * gis, b.vStart * gis, ende * gis);
                    ga.addUpdateRange(v * gis, alt * gis);
                    ga.needsUpdate = true;
                }
                this._chunkSatzVFrei(s, b.vStart, alt);
                b.vStart = v;
            }
        }
        s.vInhalt += neu - alt;
        b.vAnzahl = neu;
        bau.cnt = c2;
        // der Block ist flüchtig (K69): je Attribut ein schlichter Deskriptor — der neue trägt die Zahl seiner Ecken
        for (const { name } of s.attr) b.geom.attributes[name] = { ...b.geom.attributes[name], count: neu };
        this._chunkSatzViews(s, b);
    }

    // DER EINTRITT IN RATEN (Lehre 14): ein Bereich über dem Deckel nimmt seine Lage im Pool sofort (der Satz verdichtet
    // nicht, solange sie reserviert ist) und legt je Takt höchstens den Rest des Deckels — ganze Slots oder das Fenster
    // eines Slots; erst die letzte Rate macht ihn zum Bürger (Zellen, Hüllen), dann zeichnet er.
    _bauSatzRateNeu(key, art, g) {
        const st = this.state;
        const raten = st.bauSatzRaten || (st.bauSatzRaten = new Map());
        const s = this._chunkSatz(art);
        const n = g.geom.attributes.position.count,
            cnt = g.liveCount | 0;
        const im = g.mesh.instanceMatrix.array;
        s.reserviert = (s.reserviert | 0) + 1;
        raten.set(key, {
            key,
            art,
            g,
            geom: g.geom,
            s,
            n,
            cnt,
            vStart: this._chunkSatzVAlloc(s, n * cnt),
            i: 0,
            v: 0,
            d2: this._spielerD2(im[12], im[14]),
            bau: this._bauSatzStand(g),
            bis: this._willeBis(g),
        });
    }

    // DIE FRIST DES WILLENS einer Gruppe (`WILLE_BILD_MS`): der früheste Akt unter ihren lebenden Werken, der nicht vergangen ist,
    // plus das Band — 0, wo kein Akt wartet. Bis hier trat das Werk des Spielers wie jeder Bereich der Welt in Stücken von
    // BAU_SATZ_STUECK Ecken ein, eines je Takt, sobald die Frist der Bau-Arbeit leer war: an der Meister-Welt (Radeon, 18 Bilder/s)
    // stand das Haus des Satzes 4,1 s mit Slots und ohne Bild.
    _willeBis(g) {
        const W = AnazhRealm.WILLE_BILD_MS;
        if (!this._willeLebt(null)) return 0;
        let bis = 0;
        for (let i = 0, n = g.liveCount | 0; i < n; i++) {
            const e = g.slotEntry && g.slotEntry[i];
            if (e && this._willeLebt(e)) bis = bis ? Math.min(bis, e._willeT + W) : e._willeT + W;
        }
        return bis;
    }
    // LEBT DER AKT? Ein Werk (`entry`), dessen Akt (`_willeT`) nicht vergangen ist (`WILLE_VERGEHT_MS`); ohne Werk: irgendeiner der
    // Welt (`_willeLetzt`). Leser: die Frist der Raten (`_willeBis`) und die Bestellung grob vor fein (`_rebuildArchitectureMesh`).
    _willeLebt(entry) {
        const t = entry ? entry._willeT : this._willeLetzt;
        return t > 0 && this._willeJetzt() - t < AnazhRealm.WILLE_VERGEHT_MS;
    }
    // DIE UHR DES WILLENS in ms: der Stempel des Takts (`_taktZeit`, die Wanduhr des Bilds in SEKUNDEN, stamm/dirigent-takt.js
    // `wandZeit = t / 1000`). Bis hier las der Wille ihn als ms gegen sein Band (`WILLE_BILD_MS` 1 000, `WILLE_VERGEHT_MS` 10 000):
    // die Frist eines Akts lag 1 000 s statt 1 s hinter ihm, jede Rate legte je Takt ≈ dt/1 000 s ihres Rests (die Frist rückte nie
    // näher) — Meister-Welt stehend, Haus alemannisch: 4 Raten ihrer Stufe 0 traten nach 1,4 · 2,4 · 3,6 · 4,6 s ins Bild.
    _willeJetzt() {
        return (this._taktZeit || 0) * 1000;
    }

    // Die Raten dieses Takts, nah zuerst, Stück für Stück bis zur Frist `frist` (performance.now(); Infinity: ganz), mindestens EIN Stück.
    // DIE RATE DES WILLENS (`r.bis`, `_willeBis`) geht vor und legt je Takt ihren Teil bis an ihr Band — der Rest ihrer Ecken
    // geteilt durch die Takte bis dorthin (die Bildzeit aus `state.fps`), ist das Band erreicht, alles —, an der Frist vorbei: die
    // Antwort auf einen Akt wartet nie hinter dem Bestand (Radeon ~0,1 µs je Ecke: ein Haus von 150 000 Ecken 15 ms).
    _bauSatzRaten(frist) {
        const R = this.state.bauSatzRaten;
        const jetzt = this._willeJetzt();
        const dt = 1000 / Math.max(1, this.state.fps || 30);
        let erst = true;
        for (const r of Array.from(R.values()).sort((x, y) => (y.bis > 0) - (x.bis > 0) || x.d2 - y.d2)) {
            let soll = 0;
            // die letzte Rate liegt ZWEI Takte vor dem Band: ein Takt legt, der nächste zeichnet den Bürger
            if (r.bis > 0 && frist !== Infinity)
                soll = Math.ceil((((r.cnt - r.i) * r.n - r.v) * dt) / Math.max(dt, r.bis - jetzt - 2 * dt));
            while (R.has(r.key) && (erst || soll > 0 || performance.now() < frist)) {
                const stueck = frist === Infinity ? Infinity : Math.max(AnazhRealm.BAU_SATZ_STUECK, soll);
                soll -= this._bauSatzRate(r, stueck);
                erst = false;
            }
        }
    }

    _bauSatzRate(r, budget) {
        const g = r.g,
            n = r.n;
        const sts = this.state.satzStoffe ? this.state.satzStoffe.get(g.satz) : null;
        const attr = (sts && sts.attr) || AnazhRealm.BAU_SATZ_ATTR;
        const regler = attr !== AnazhRealm.BAU_WURF_ATTR ? AnazhRealm._satzRegler(g.mesh.material) : null;
        const im = g.mesh.instanceMatrix.array;
        const ic = g.mesh.instanceColor ? g.mesh.instanceColor.array : null;
        let gelegt = 0;
        while (r.i < r.cnt && gelegt < budget) {
            const rest = budget - gelegt;
            const ganz = r.v === 0 && rest >= n;
            const k = ganz ? Math.min(r.cnt - r.i, Math.floor(rest / n)) : 1;
            const v1 = ganz ? n : Math.min(n, r.v + rest);
            const A = this._satzBlockEcken(g.geom, im, ic, k, attr, g.key, regler, r.i, r.v, v1, r.bau);
            const m = k * (v1 - r.v);
            this._chunkSatzLege(r.s, r.vStart + r.i * n + r.v, A, m, false);
            gelegt += m;
            if (v1 === n) {
                r.i += k;
                r.v = 0;
            } else r.v = v1;
        }
        if (r.i < r.cnt) return gelegt;
        const N = n * r.cnt;
        const B = this._satzBlockIndex(r.geom, r.cnt);
        B.attributes = {};
        for (const { name, is } of r.s.attr) B.attributes[name] = { array: null, itemSize: is, count: N };
        B.quelle = [r.geom, im, ic, r.cnt, attr, r.key, regler, r.bau];
        this._bauSatzRateFort(r, false);
        if (r.s.bloecke.has(r.key)) this._chunkSatzAus(r.art, r.key);
        this._chunkSatzBuerger(r.s, r.key, B, r.vStart, N, this._bauSatzChunk(im)).bau = r.bau;
        this._bauSatzMarke(r.key, r.art); // der Slot-Abgleich holt nach, was sich während der Raten änderte
        this._bauSatzBildSteht(g); // die letzte Rate: der Bau steht ganz, sein Vorgänger darf weichen (`_archBildGanz`)
        return gelegt;
    }

    // Eine Rate endet: sie verlässt die Schlange, ihre Lage ist nicht mehr reserviert — abgebrochen gibt sie sie frei.
    _bauSatzRateFort(r, frei) {
        this.state.bauSatzRaten.delete(r.key);
        r.s.reserviert--;
        if (frei) this._chunkSatzVFrei(r.s, r.vStart, r.n * r.cnt);
    }

    // Der Bereich einer Gruppe: jede lebende Instanz [0, liveCount) in Welt-Lage (`_satzBlock`, die Attribute des Bau-Satzes),
    // im Alter ihrer Werke (`bau`, der Stand mit den Stempeln).
    _bauSatzBlock(g, bau) {
        const st = this.state.satzStoffe ? this.state.satzStoffe.get(g.satz) : null;
        const attr = (st && st.attr) || AnazhRealm.BAU_SATZ_ATTR;
        return this._satzBlock(
            g.geom,
            g.mesh.instanceMatrix.array,
            g.mesh.instanceColor ? g.mesh.instanceColor.array : null,
            g.liveCount | 0,
            attr,
            g.key,
            attr !== AnazhRealm.BAU_WURF_ATTR ? AnazhRealm._satzRegler(g.mesh.material) : null,
            bau
        );
    }

    // DER EINE BLOCK-BAUER der Stoff-Sätze (Bau): `cnt` Instanzen einer Geometrie in Welt-Lage — Position ×
    // Instanz-Matrix, Normale × ihre Normalen-Matrix (normiert), Farbe × Instanz-Farbe (der InstanceNode multipliziert sie
    // sonst in den Stoff), die Instanz-Attribute der Fassade (`LOD_INSTANZ_ATTRIBUTE`) je Vertex, alle anderen Vertex-Attribute
    // wie sie sind; je Instanz eine Zelle (ihr Lauf im Index).
    // `im` = cnt × 16 Matrix-Werte, `ic` = cnt × 3 Farben oder null. Fail-closed: ein Satz-Attribut ohne Quelle, eine
    // Geometrie ohne Index ist ein lauter Bruch (`wer` nennt den Bereich).
    // `regler` (der Bau-Satz, `_satzRegler`): { regler: [Rauheit, Metall, Deckkraft], glut: [r, g, b] } — je Ecke dieselben
    // Zahlen (`aRegler`, `aGlut`); ein Satz-Attribut der Regler ohne sie ist ein Bruch.
    // DER BLOCK IST FLÜCHTIG (K69): seine Arrays sind Views der EINEN Werkbank (`_satzWerkbank`), der Satz packt sie beim
    // Eintritt und hält nie eine Referenz (`_chunkSatzEin`: `fluechtig`); `quelle` nennt, woraus er entstand (die Linse rechnet
    // ihn daraus nach). Befund (Null-Gang ins Dorf, `_tickBauSatz` 137 ms): der Wechsel eines Hauses auf die Stufe 0 legte
    // 142k Ecken frisch an (~10 MB je Wechsel, dazu die Kopie beim Austritt) — der Heap sprang, die volle Sammlung fiel
    // mitten in den Takt (ein Teil mit 56k Ecken 89–92 ms, sein Nachbar mit 72k Ecken 15 ms).
    // `bau` (der Bau-Satz, `_bauSatzStand`): trägt der Stand das Alter seines Stoffs (`bau.alter`), altert jede Ecke im Alter ihres
    // Werks (`_satzAlterEcken`) — die Quelle trägt ihn mit, die Linse rechnet dasselbe nach.
    _satzBlock(geo, im, ic, cnt, attr, wer, regler, bau = null) {
        if (!geo.index || !geo.index.array) throw new Error(`_satzBlock(${wer}): kein Index`);
        const b = this._satzBlockIndex(geo, cnt);
        b.attributes = this._satzBlockEcken(geo, im, ic, cnt, attr, wer, regler, 0, 0, -1, bau);
        b.quelle = [geo, im, ic, cnt, attr, wer, regler, bau];
        return b;
    }

    // Die Ecken eines Blocks (`_satzBlock`): die Instanzen [ab, ab + cnt), je Instanz das Fenster ihrer Ecken [v0, v1) —
    // der Bau-Satz legt so je Slot (`_bauSatzSlots`) und einen großen Bereich in Raten (`_bauSatzRate`), mit denselben Kernen.
    _satzBlockEcken(geo, im, ic, cnt, attr, wer, regler, ab = 0, v0 = 0, v1 = -1, bau = null) {
        const A = geo.attributes;
        const n0 = A.position.count;
        if (v1 < 0) v1 = n0;
        const n = v1 - v0;
        const N = n * cnt;
        const M = this._bauSatzM || (this._bauSatzM = new THREE.Matrix4());
        const NM = this._bauSatzNM || (this._bauSatzNM = new THREE.Matrix3());
        const attributes = {};
        for (const [name, is] of attr) {
            if (name === "aRegler" || name === "aGlut") {
                const w = regler ? (name === "aRegler" ? regler.regler : regler.glut) : null;
                if (!w) throw new Error(`_satzBlock(${wer}): ${name} ohne die Regler des Stoffs`);
                const out = this._satzWerkbank(name, N * is, Float32Array);
                AnazhRealm._satzKernFuell(out, N, is, w);
                attributes[name] = { array: out, itemSize: is, count: N };
                continue;
            }
            const q = A[name];
            // die Gestalt trägt Normale und Farbe im Eck-Format (`_eckForm`, vier Stellen): der Satz liest sie dicht (`_eckDicht`)
            const eck = !!q && is === 3 && q.itemSize === 4 && (name === "normal" || name === "color");
            if (!q || (q.itemSize !== is && !eck))
                throw new Error(`_satzBlock(${wer}): Attribut ${name} fehlt oder passt nicht`);
            const out = this._satzWerkbank(name, N * is, Float32Array);
            const jeInstanz = q.isInstancedBufferAttribute === true;
            // die Sicht eines verschränkten Puffers (die Jahres-Ecken, `_jahrEcken`) liest dicht (`_sichtDicht`)
            const qa = q.isInterleavedBufferAttribute
                ? AnazhRealm._sichtDicht(q)
                : eck
                  ? AnazhRealm._eckDicht(q, this._satzWerkbank("#eck:" + name, n0 * 3, Float32Array))
                  : q.array;
            const src = jeInstanz || (v0 === 0 && v1 === n0) ? qa : qa.subarray(v0 * is, v1 * is);
            // je Rechnung EIN Kern (`_satzKern*`, K69): eine kleine Funktion, eine Schleife, immer dieselben Array-Arten — die
            // Rechnung des Blocks hält ihre optimierte Form. Vorher lag jede Schleife in diesem Rumpf, und der Wechsel eines
            // Hauses auf die Stufe 0 fiel in die unoptimierte Rechnung: im Null-Gang ins Dorf ein Teil mit 56k Ecken 34–92 ms
            // beim ersten und zweiten Bau, beim dritten 7 ms (der Heap wuchs um 7–14 MB, jede Zahl ein Objekt).
            for (let j = 0; j < cnt; j++) {
                const o0 = j * n * is;
                const i = ab + j;
                // die Mitte eines Blatts (`aCenter`, das Jahr) ist eine Lage wie die Ecke
                if (name === "position" || name === "aCenter")
                    AnazhRealm._satzKernLage(out, o0, src, n, M.fromArray(im, i * 16).elements);
                else if (name === "normal")
                    AnazhRealm._satzKernNormale(out, o0, src, n, NM.getNormalMatrix(M.fromArray(im, i * 16)).elements);
                else if (jeInstanz) AnazhRealm._satzKernJe(out, o0, src, n, is, i * is);
                else if (name === "color" && ic)
                    AnazhRealm._satzKernFarbe(out, o0, src, n, ic[i * 3], ic[i * 3 + 1], ic[i * 3 + 2]);
                else out.set(src.subarray(0, n * is), o0);
            }
            attributes[name] = { array: out, itemSize: is, count: N };
        }
        // DER VERBAND JE ECKE (w28-haus-stoff): die Nummer der Zeile des Verband-Gesetzes (fachwerk `VERBAND_GESETZ`) reist in der
        // vierten Stelle von `aRegler` (snorm8: Nummer / 127, `_satzPacke`) — kein Byte mehr je Ecke. Eine gefaltete Stufe trägt
        // sie je Ecke (`aVerband`, phyto-core `_budgetVerbinden`: Dach, Sockel und Putz in EINEM Teil), sonst gilt die des Stoffs
        // der Gruppe (`_satzRegler`). Der Satz-Stoff webt daraus Stein, Fuge und Ton (`_verbandStoff`).
        if (attr.some((a) => a[3] === "aVerband")) {
            if (!regler) throw new Error(`_satzBlock(${wer}): aVerband ohne die Regler des Stoffs`);
            const out = this._satzWerkbank("aVerband", N, Float32Array);
            const q = A.aVerband;
            if (q && q.itemSize !== 1) throw new Error(`_satzBlock(${wer}): Attribut aVerband passt nicht`);
            if (q) for (let j = 0; j < cnt; j++) AnazhRealm._satzKernMal(out, j * n, q.array, v0, n, 1 / 127);
            else out.fill(regler.verband / 127);
            attributes.aVerband = { array: out, itemSize: 1, count: N };
        }
        // DIE LAGE DER ECKE IN IHRER WAND (`aLage`, fachwerk `_wandLage`: Felder quer · Felder hoch) reist in den vierten Stellen
        // von Farbe und Glut (half) — kein Byte mehr je Ecke; eine Gestalt ohne sie trägt 0 (ihre Zeile liest die Lage der Welt).
        for (let k = 0; k < 2; k++) {
            const nm = k ? "aLageV" : "aLageU";
            if (!attr.some((a) => a[3] === nm)) continue;
            const out = this._satzWerkbank(nm, N, Float32Array);
            const q = A.aLage;
            // die Breite der Lage: 3 (u · v · Schaden, foundry-bruecke) — 2 trägt eine Gestalt, die vor dem Gesetz des Stands
            // geboren und im Gedächtnis der Welt steht (der heiße Tausch), ihr Schaden ist 0
            if (q && q.itemSize !== 3 && q.itemSize !== 2)
                throw new Error(`_satzBlock(${wer}): Attribut aLage passt nicht`);
            if (q) for (let j = 0; j < cnt; j++) AnazhRealm._satzKernSpalte(out, j * n, q.array, v0, n, q.itemSize, k);
            else out.fill(0, 0, N);
            attributes[nm] = { array: out, itemSize: 1, count: N };
        }
        // DER SCHADEN DES STANDS (B12 vierter Lauf, samen-core `standSchaden`) ist die dritte Stelle der Lage (`_foundryBuildMesh`);
        // der Satz packt ihn in die vierte Stelle seiner Normalen (snorm8, `BAU_SATZ_ATTR`) — eine Gestalt ohne Lage trägt 0 (gepflegt)
        if (attr.some((a) => a[3] === "aStand")) {
            const out = this._satzWerkbank("aStand", N, Float32Array);
            const q = A.aLage;
            if (q && q.itemSize === 3)
                for (let j = 0; j < cnt; j++) AnazhRealm._satzKernSpalte(out, j * n, q.array, v0, n, 3, 2);
            else out.fill(0, 0, N);
            attributes.aStand = { array: out, itemSize: 1, count: N };
        }
        if (bau && bau.alter) AnazhRealm._satzAlterEcken(attributes, geo, im, cnt, ab, n, bau);
        return attributes;
    }

    // Der Index eines Blocks (`_satzBlock`): `cnt` Instanzen hintereinander, je Instanz eine Zelle.
    _satzBlockIndex(geo, cnt) {
        const n = geo.attributes.position.count;
        const li = geo.index.array;
        const iN = li.length;
        const idx = this._satzWerkbank("#index", iN * cnt, Uint32Array);
        // je Instanz eine Zelle (ihr Lauf im Index): jeder Pass wählt die Instanzen, deren Hülle sein Frustum schneidet.
        // Den Index der Vorlage (Uint16 ODER Uint32) kopiert `set`, die Schleife rechnet nur in Uint32 (K69): las sie beide
        // Breiten, riss der erste große Uint16-Index die optimierte Rechnung (Null-Gang ins Dorf: ein Teil mit 56k Ecken
        // 54–92 ms, sein Nachbar mit 72k Ecken und Uint32-Index 7–15 ms; der Heap wuchs dabei um 7–14 MB).
        const zellen = new Uint32Array(cnt + 1);
        for (let i = 0; i < cnt; i++) {
            const b = i * n,
                o = i * iN;
            idx.set(li, o);
            if (b > 0) for (let k = o; k < o + iN; k++) idx[k] += b;
            zellen[i + 1] = o + iN;
        }
        return { attributes: null, index: { array: idx }, zellen, fluechtig: true, quelle: null };
    }

    // DIE EINE WERKBANK der Satz-Blöcke (K69): je Attribut-Name ein Array, das mit dem größten Block wächst (×1,5) und nie
    // schrumpft — ein Block ist ein View ihrer ersten `len` Werte, gültig bis zum nächsten `_satzBlock`.
    // DIE WERKBANK RUHT (w28-heap-deckel): ein Block ist ein View bis zum nächsten Block, der Satz packt ihn beim Eintritt
    // (`_chunkSatzEin`) — nach dem Upload liest niemand die Werkbank. Sie hielt am Dorfplatz (Radeon, Kandidat 56fa05ed)
    // 15,5 MB, gewachsen am größten Block der Ankunft, bis zum Ende der Sitzung. Jetzt lebt sie nur, solange Blöcke gelegt
    // werden (die Welle eines Gangs, K69: kein frisches Array je Block); `SATZ_WERK_RUHE_MS` ohne Block, und sie fällt.
    // Leser: `_tickBauSatz` ohne Arbeit (je Render).
    _satzWerkRuhe() {
        if (this._satzWerk && performance.now() - this._satzWerkT > AnazhRealm.SATZ_WERK_RUHE_MS) this._satzWerk = null;
    }
    _satzWerkbank(name, len, Typ) {
        this._satzWerkT = performance.now();
        const W = this._satzWerk || (this._satzWerk = new Map());
        let a = W.get(name);
        if (!a || a.length < len) {
            a = new Typ(Math.max(len, Math.ceil((a ? a.length : 0) * 1.5)));
            W.set(name, a);
        }
        return a.subarray(0, len);
    }

    // DIE DICHTE SICHT eines verschränkten Puffers (die Jahres-Ecken, `_jahrEcken`): je Ecke die Werte der Sicht hintereinander,
    // wie ein eigenes Attribut sie trüge — einmal gerechnet und am Attribut gehalten, solange sein Puffer derselbe ist (die
    // Gestalt ändert ihre Ecken nie; ein GPU-Abschied hebt nur die Version).
    static _sichtDicht(q) {
        if (q.__dicht && q.__dichtVon === q.data.array) return q.__dicht;
        const n = q.count,
            is = q.itemSize,
            s = q.data.stride,
            o = q.offset,
            a = q.data.array;
        const d = new Float32Array(n * is);
        for (let i = 0; i < n; i++) for (let c = 0; c < is; c++) d[i * is + c] = a[i * s + o + c];
        q.__dicht = d;
        q.__dichtVon = a;
        return d;
    }

    // DIE KERNE DES BLOCKS (K69, `_satzBlock`): `out` ab `o0`, `src` die Werte der Vorlage, `n` Ecken.
    // Lage: Position × Instanz-Matrix `e` (16 Werte, spaltenweise).
    static _satzKernLage(out, o0, src, n, e) {
        const e0 = e[0],
            e1 = e[1],
            e2 = e[2],
            e4 = e[4],
            e5 = e[5],
            e6 = e[6],
            e8 = e[8],
            e9 = e[9],
            e10 = e[10],
            e12 = e[12],
            e13 = e[13],
            e14 = e[14];
        for (let k = 0, m = n * 3; k < m; k += 3) {
            const x = src[k],
                y = src[k + 1],
                z = src[k + 2];
            out[o0 + k] = e0 * x + e4 * y + e8 * z + e12;
            out[o0 + k + 1] = e1 * x + e5 * y + e9 * z + e13;
            out[o0 + k + 2] = e2 * x + e6 * y + e10 * z + e14;
        }
    }
    // Normale × Normalen-Matrix `e` (9 Werte, spaltenweise), normiert.
    static _satzKernNormale(out, o0, src, n, e) {
        const e0 = e[0],
            e1 = e[1],
            e2 = e[2],
            e3 = e[3],
            e4 = e[4],
            e5 = e[5],
            e6 = e[6],
            e7 = e[7],
            e8 = e[8];
        for (let k = 0, m = n * 3; k < m; k += 3) {
            const x = src[k],
                y = src[k + 1],
                z = src[k + 2];
            const nx = e0 * x + e3 * y + e6 * z,
                ny = e1 * x + e4 * y + e7 * z,
                nz = e2 * x + e5 * y + e8 * z;
            const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
            out[o0 + k] = nx / l;
            out[o0 + k + 1] = ny / l;
            out[o0 + k + 2] = nz / l;
        }
    }
    // Ein Instanz-Attribut der Fassade (ab `q` in `src`, Breite `is`) je Ecke.
    static _satzKernJe(out, o0, src, n, is, q) {
        for (let v = 0; v < n; v++) for (let c = 0; c < is; c++) out[o0 + v * is + c] = src[q + c];
    }
    // Farbe × Instanz-Farbe.
    static _satzKernFarbe(out, o0, src, n, r, g, b) {
        for (let k = 0, m = n * 3; k < m; k += 3) {
            out[o0 + k] = src[k] * r;
            out[o0 + k + 1] = src[k + 1] * g;
            out[o0 + k + 2] = src[k + 2] * b;
        }
    }
    // Dieselben Zahlen `w` (Breite `is`) in jede der `N` Ecken.
    static _satzKernFuell(out, N, is, w) {
        for (let v = 0; v < N; v++) for (let c = 0; c < is; c++) out[v * is + c] = w[c];
    }
    // `n` Skalare aus `src` ab `v0`, mal `f`, nach `out` ab `o0` (der Verband je Ecke: Nummer → snorm8).
    static _satzKernMal(out, o0, src, v0, n, f) {
        for (let v = 0; v < n; v++) out[o0 + v] = src[v0 + v] * f;
    }
    // die Spalte `k` eines Attributs der Breite `is` (die Lage in der Wand: `aLage` → u, v)
    static _satzKernSpalte(out, o0, src, v0, n, is, k) {
        for (let v = 0; v < n; v++) out[o0 + v] = src[(v0 + v) * is + k];
    }
    // KATALOG-SICHT: der EINE Sicht-Chokepoint aller Picker (Werkstatt-Liste · Rezeptbuch · Omnibox ·
    // Kreatur-Auftrag): donorOnly-Spender und Render-Varianten (grown_*, fels/kristall_var1+)
    // erscheinen nirgends — je Gattung EIN Studio-Eintrag. Ebenso kein Plan des Gesetzes (`vomGesetz`: Trümmer und Rest eines
    // Einsturzes, `_werkBricht`) — Befund w15-einsturz (gate:werkstatt-weg L-Werkstatt): als Nicht-Built-in stand jeder vor den
    // eigenen Werken (`_katalogRang` −1), das Haus rückte im Rezeptbuch eine Raste tiefer (4 Eingaben statt 3).
    _katalogSichtbar(name, bp) {
        const b = bp || (this.state.blueprints && this.state.blueprints[name]);
        if (!b || b.donorOnly || b.vomGesetz === true) return false;
        const n = typeof name === "string" && name ? name : b.name || "";
        if (/^grown_/.test(n) || /^(fels|kristall)_var([1-9]\d*)$/.test(n)) return false;
        // ein Werk des Grunds: der Ort setzt es, nie die Hand. Als neue Art im Start-Gurt füllte es den letzten freien Platz
        // (gate:haus-welt W11: der Bau-Modus fand für das Fremd-Haus keinen Slot, `hotbar_voll`)
        return !this._werkDesGrunds(n, b);
    }
    // EIN WERK DES GRUNDS (`fx.place.grund` des Rezepts, w28-graben-koerper: der Trockengraben — sein Hohlraum liegt im Erdbau
    // seines Orts): der Ort setzt es (`_genesisWerke`, Phase `grund`), nie eine Hand — weder der Katalog des Spielers
    // (`_katalogSichtbar`) noch ein Wort des Satzes oder der KI (`_stammbaum`: sein Teil trägt kein Ziel, der Wort-Katalog kein Wort);
    // gesetzt stünde sein Stein in festem Grund und räumte die Natur unter sich (gate:praegung-welt K: der Satz „trockengraben"
    // setzte ihn 29 × 29 m auf ungeschnittenes Feld). `rec`: das Rezept selbst, sonst das des Bauplans (`studioGestalt`).
    _werkDesGrunds(name, bp, rec) {
        if (!rec) {
            const b = bp || (this.state.blueprints && this.state.blueprints[name]);
            const f = this._foundry;
            rec = b && f && f.recipes && typeof b.studioGestalt === "string" ? f.recipes[b.studioGestalt] : null;
        }
        return !!(rec && rec.fx && rec.fx.place && rec.fx.place.grund === true);
    }
    // DIE REIHE DES KATALOGS (bauen.K1): griffbereit zuerst — die eigenen Werke des Spielers (weder eingebaut noch vom Studio
    // geboren, `_foundryAutoSpecies` ist die Herkunfts-Marke), dann die seiner Hotbar in ihrer
    // Reihe, dann der Rest in seiner Ordnung; jeder Picker liest sie (Werkstatt-Liste · Rezeptbuch). Griffbereit heißt
    // Rang < Hotbar-Länge. Befund 22.10. (echte Eingaben): Eiche, Haus, GT und das eigene Werk lagen 2–22 Mausrad-Rasten tief.
    _katalogRang(name) {
        const b = this.state.blueprints && this.state.blueprints[name];
        const hb = this.state.hotbar || [];
        return b && !b.builtIn && !b._foundryAutoSpecies ? -1 : hb.includes(name) ? hb.indexOf(name) : hb.length;
    }
    _katalogReihe(namen) {
        return namen.slice().sort((a, b) => this._katalogRang(a) - this._katalogRang(b));
    }

    // Architektur-/Chunk-Kollision ist feld-nativ (Dichtefeld + `entry.blockerAABBs` +
    // `_stepCharacterStructures`) — es gibt keine Ammo-Kollisions-Builder.

    // Horizontaler Footprint-Radius eines Bauplans (Zentrum bis äußerster solider Part-Rand), VOR dem
    // Spawn aus bp.parts berechnet (entry.blockerAABBs entsteht erst danach) — für die Spawn-Clearance.
    _blueprintFootprintRadius(type, scale = 1) {
        // AUSLÖSCHUNGS-WELLE — Fallback auf die Substanz-Tabelle: die Spawn-Klemme
        // (`_structureSpawnPos`) darf auch über eine reine Daten-Zeile messen
        // (haus_basis als Siedlungs-Footprint-Klasse — der Blueprint ist gefallen).
        const bp =
            (this.state.blueprints && this.state.blueprints[type]) ||
            (AnazhRealm.KIND_SUBSTANCE && AnazhRealm.KIND_SUBSTANCE[type]) ||
            null;
        if (!bp || !Array.isArray(bp.parts)) return 0;
        let r = 0;
        for (const part of bp.parts) {
            if (!part || !part.size || !part.position) continue;
            const reach =
                Math.hypot(part.position.x || 0, part.position.z || 0) +
                Math.max(part.size.x || 0, part.size.z || 0) * 0.5;
            if (reach > r) r = reach;
        }
        return r * (Number.isFinite(scale) && scale > 0 ? scale : 1);
    }

    // Schiebt die Spawn-Position einer GROSSEN Struktur footprint-bewusst aus dem Spieler-Bereich (näher
    // als footprint+Margin → nach außen entlang Spieler→Ziel, bzw. Blickrichtung, wenn ~auf dem Spieler).
    // Kleine Strukturen (footprint < MIN) bleiben (intentional). Y wird am neuen Ort neu bestimmt (gleiche
    // Fußhöhe wie der Spieler → die 0.5-Kalibrierung von spawnArchitecture greift identisch).
    // `ctx.reichweite` (m): die gemessene Reichweite der Gestalt, die gesetzt wird (das Phantom, `_phantomReichweite`) —
    // sonst die Spender-Teile des Bauplans (deterministisch: Worldgen, Programme, Mitspieler urteilen gleich).
    _structureSpawnPos(type, pos, ctx, scale = 1) {
        const pp = ctx && ctx.state && ctx.state.playerMesh ? ctx.state.playerMesh.position : null;
        if (!pp || !pos) return pos;
        const footprint = Number.isFinite(ctx.reichweite)
            ? ctx.reichweite
            : this._blueprintFootprintRadius(type, scale);
        if (footprint < AnazhRealm.STRUCTURE_CLEAR_MIN_FOOTPRINT) return pos; // klein → intentional
        const clearance = footprint + AnazhRealm.STRUCTURE_PLAYER_CLEAR_MARGIN;
        let dx = pos.x - pp.x;
        let dz = pos.z - pp.z;
        let d = Math.hypot(dx, dz);
        // schon weit genug — unberührt; der Mikrometer macht die Klemme idempotent (ein geklemmter Ort liegt sonst um ein ulp
        // innen, und die Wurzel klemmte ihn ein zweites Mal — mit der Fußhöhe des Spielers statt dem Boden des Suchers)
        if (d >= clearance - 1e-6) return pos;
        if (d < 1e-3) {
            // ~auf dem Spieler → vor ihn (die EINE Vorwärts-Richtung)
            const yaw = typeof ctx.state.yaw === "number" ? ctx.state.yaw : ctx.rng ? ctx.rng() * Math.PI * 2 : 0;
            const vorn = this._blickVorn(yaw, 0);
            dx = vorn.x;
            dz = vorn.z;
            d = 1;
        }
        const nx = pp.x + (dx / d) * clearance;
        const nz = pp.z + (dz / d) * clearance;
        // gleiche Fußhöhe über Grund wie der Spieler am neuen Ort bewahren
        const surfPlayer = this.getTerrainHeightAt(pp.x, pp.z);
        const surfNew = this.getTerrainHeightAt(nx, nz);
        const feetOffset = Number.isFinite(surfPlayer) ? pp.y - surfPlayer : 0;
        const ny = Number.isFinite(surfNew) ? surfNew + feetOffset : pos.y;
        return { x: nx, y: ny, z: nz };
    }

    // Restore); centerY wird aus pos.y abgeleitet, mit Boden-Heuristik
    // (pos.y - 0.5 ≈ Spielerfußhöhe falls at_player benutzt wurde).
    // Die Kennung eines Werks aus Art und Same; trägt die Welt sie schon (derselbe Akt zweimal), die nächste freie Folge.
    _werkKennung(type, seed) {
        const basis = "w-" + type + "-" + (seed >>> 0).toString(36);
        const da = (id) => this.state.architectures.some((e) => e.id === id);
        let id = basis;
        for (let k = 2; da(id); k++) id = basis + "~" + k;
        return id;
    }

    // === DAS ALTER EINES WERKS (stoffe.K4): die Verwitterung wächst mit der Spielzeit ===
    // Ein Werk altert ab seiner Geburt in SPIELZEIT, nie in Wanduhr: `entry.geburt` ist der Welt-Tag seines Akts (ein Werk, das
    // ein Wort setzte: Bau-Modus, Satz, KI — es reist im Stand), sonst der erste Tag der Welt (was das Feld warf und das Gesetz
    // legte, stand, als die Welt begann). Das Alter in Tagen × die Nässe des Orts (`_feuchteAt`: am Ufer altert es schneller)
    // speist den Regler `verwitterung` seiner Art (wo PARAMS_BY_KIND ihn trägt: Ausstattung, Bank, Leiter, Brücke, Geräte) über
    // den EINEN Lese-Punkt des Stempels (`_artifactStudioOv`): vom eigenen Stand w0 (der Stempel, sonst die Vorgabe der Zeile)
    // zieht er zu 1, W = w0 + (1 − w0)·(1 − e^(−t/τ)), gerastert auf den Schritt der Zeile. Was der Stoff daraus macht, sagt
    // sein Kern (fachwerk `ausFaerbe`: Holz vergraut zum Silber, Eisen rostet, Stein trägt den grünen Belag, je nach Freilage
    // der Fläche, und Moos an der Nordseite — der Stempel trägt dazu die Gier des Werks in Achteln, `nord`). Alter 0 trägt keinen Kanal: die Bytes byte-alt. KOSTEN AN DER ÄNDERUNG: der Körper wechselt nur beim Sprung
    // der Rasterstufe (≤ 10 je Leben); der Takt vergleicht EINE Zahl (den Tag), sein Wechsel fragt die gezeichneten Werke einer
    // alternden Art, und ihr neuer Körper tritt ein, sobald er da ist (`_tickWerkAlter`; bis dahin steht die Welt nicht).
    _werkAlterZeile(preset) {
        const f = this._foundry;
        if (!preset || !f || !f.recipes || !f.paramsByKind) return null;
        if (f._alterVon !== f.paramsByKind) [f._alterVon, f._alterZeilen] = [f.paramsByKind, new Map()];
        if (!f._alterZeilen.has(preset)) {
            const rec = f.recipes[preset];
            const zeilen = (rec && f.paramsByKind[rec.kind]) || [];
            f._alterZeilen.set(preset, zeilen.find((z) => z && z.id === "verwitterung") || null);
        }
        return f._alterZeilen.get(preset);
    }
    // Der Stempel eines Werks mit seinem Alter (`ov` = der eigene Stempel oder null); je Eintrag gemerkt, solange Stufe und
    // Stempel gleich sind (derselbe Gegenstand: der ov-Hash merkt sich ihn).
    // DAS ALTER (stoffe.K4) — EINE Funktion je Werk, jeder Stoff liest sie: { zeit, nass } in Tagen, beide × die Lage des Orts
    // (`_feuchteAt`: am Ufer altert es schneller, nassMin + Feuchte). zeit = die Spielzeit seit dem Bau-Akt (Welt-Tag seit
    // `entry.geburt`), nass = die Nässe-Dosis seither (das Wetter-Feld, integriert über die Spielzeit am Uhr-Schreiber,
    // `worldMeta.nassTage` − `entry.geburtNass`; Regen-Tage × Stärke). Beide reisen im Stand: das Alter nach dem Reload ist
    // dasselbe. Leser: der Studio-Regler `verwitterung` (`_werkAlterOv`) und die Stoff-Zeile jedes Bau-Teils (`_werkAlterFaerbe`).
    _werkAlter(entry) {
        const A = AnazhRealm.WERK_ALTER;
        if (!Number.isFinite(entry._nass)) {
            const p = entry.position;
            entry._nass = A.nassMin + Math.max(0, Math.min(1, +this._feuchteAt(p.x, p.z, p.y) || 0));
        }
        const wm = this.state.worldMeta || {};
        // die Zeit am Tag der Prozesse (`_weltTag`, die Welt-Uhr) — nie am Sonnenstand des Spielers (w28-lava-nachlauf)
        const zeit = Math.max(0, Math.floor(this._weltTag()) - (entry.geburt || 0));
        const nass = Math.max(0, (+wm.nassTage || 0) - (+entry.geburtNass || 0));
        return { zeit: zeit * entry._nass, nass: nass * entry._nass };
    }
    _werkAlterOv(entry, ov) {
        const preset = this._foundryPresetForEntry(entry);
        const f = this._foundry;
        const rec = preset && f && f.recipes ? f.recipes[preset] : null;
        if (rec && rec.kind === "vehicle") return this._wagenAlterOv(entry, ov);
        const z = this._werkAlterZeile(preset);
        if (!z) return ov;
        const A = AnazhRealm.WERK_ALTER;
        const alter = this._werkAlter(entry);
        // der EINE Regler des Studios trägt beide Achsen: ein Regen-Tag altert das Werk um `regen` Tage mehr
        const tage = alter.zeit + alter.nass * A.regen;
        const w0 = ov && Number.isFinite(ov.verwitterung) ? ov.verwitterung : z.def;
        const schritt = z.step > 0 ? z.step : 0.05;
        const k = Math.floor(((Math.min(1, z.max) - w0) * (1 - Math.exp(-tage / A.tauTage))) / schritt + 1e-9);
        if (!(k > 0)) {
            entry._alter = null;
            return ov;
        }
        const a = entry._alter;
        if (a && a.k === k && a.quelle === ov) return a.ov;
        const w = Math.round((w0 + k * schritt) * 1e6) / 1e6;
        // die Lage des Werks reist mit (der Sektor seiner Gier in Achteln): der Kern kennt seine Nordseite, das Moos sitzt dort
        const nord = ((Math.round((entry.rotationY || 0) / (Math.PI / 4)) % 8) + 8) % 8;
        entry._alter = { k, quelle: ov, ov: Object.freeze(Object.assign({}, ov, { verwitterung: w, nord })) };
        return entry._alter.ov;
    }
    // DER WAGEN DER WELT TRÄGT DAS ALTER UND DAS KLIMA SEINES ORTS (patina7, same.physik.reaktion#3) — aus DERSELBEN Funktion wie
    // das Studio: vehicle-core `alterDerGestalt` aus dem Jahr der Welt (der Tag der Prozesse `_weltTag` × `jahreJeTag`, das Jahr der
    // Raffung) und der Saat des Wagens (`entry.seed`: jeder Platz trägt seine Folge von Wagen, der Bestand erneuert sich), dazu das
    // Klima seines Platzes (`_ortKlimaAm` an der Stelle, an der er zuerst gefragt wird — dort steht er, dort lebt sein Blech: Tafel
    // des Orts und Abstand zum Meer). Beides reist als `alter` und `klima` im Stempel zum Kern (P.alter, P.klima → schmiede-core
    // `verschleissGruppe`); der Tag-Takt (`_werkeAltern`) vergleicht den Stempel und baut den Wagen, dessen Jahr sprang. Bis hier
    // lasen die Wagen der Welt das Alter des Gestalt-Samens (vier Gestalten an der OMEN, vier Alter für jeden Wagen) und das Klima
    // der Heimat — am Meer und in der Wüste dasselbe Blech. Rechnet das Wasser der Stelle noch (eine ferne Kachel), trägt der Stempel
    // Alter und Tafel des Orts ohne die Küste, ungemerkt: die nächste Frage (der Tag-Takt) liest das Meer, sobald es steht.
    _wagenAlterOv(entry, ov) {
        const V = globalThis.__vehicleCore;
        if (!V || typeof V.alterDerGestalt !== "function")
            return AnazhRealm._kernPflichtBruch("vehicle:alterDerGestalt");
        if (ov && Number.isFinite(ov.alter)) return ov; // ein Werk mit eigenem Alter (die Werkstatt, ein Stempel mit Geburt)
        let klima = entry._wagenKlima;
        if (klima === undefined) {
            const K = this._ortKlimaAm(entry.position.x, entry.position.z);
            klima = K.tafel;
            if (K.sicher) entry._wagenKlima = klima;
        }
        // ein Werk eines Worts (Bau, Satz, KI: `entry.werk`) ist neu an seinem Tag (`entry.geburt`) und altert ab ihm; der Wagen des
        // Gesetzes (der Verkehr eines Orts) steht im Bestand seines Platzes
        const J = AnazhRealm.WELT_GESETZ_ERDE.kalender.jahreJeTag;
        const tag = this._weltTag();
        const k = entry.werk
            ? Math.max(0, Math.floor((tag - (entry.geburt || 0)) * J))
            : V.alterDerGestalt({ jahr: tag * J }, entry.seed >>> 0);
        const a = entry._alter;
        if (a && a.k === k && a.quelle === ov && a.klima === klima) return a.ov;
        entry._alter = { k, quelle: ov, klima, ov: Object.freeze(Object.assign({}, ov, { alter: k, klima })) };
        return entry._alter.ov;
    }
    // DIE STUFE EINES STOFFS im Alter `alter` (`_werkAlter`): die Antwort seiner Zeile (`zeile.alter`, die Stoff-Tafel) —
    // P = 1 − e^−(zeit/zeitTage + nass/nassTage), gerastert auf `WERK_ALTER.stufen` (ein Körper baut nur beim Sprung neu).
    // Ein Stoff ohne Zeit-Achse (Eisen, Moos: `zeitTage` null) altert nur in der Nässe — ein trockener Monat lässt ihn, wie er ist.
    static _werkAlterStufe(a, alter) {
        const e = (a.zeitTage > 0 ? alter.zeit / a.zeitTage : 0) + (a.nassTage > 0 ? alter.nass / a.nassTage : 0);
        const n = AnazhRealm.WERK_ALTER.stufen;
        return Math.floor((1 - Math.exp(-e)) * n + 1e-9) / n;
    }
    // Die Stufen der alternden Stoffe eines gebauten Werks (die Namen merkt der Bau, `_werkAlterFaerbe`) als EIN Schlüssel.
    _werkAlterSchluessel(entry, stoffe) {
        const alter = this._werkAlter(entry);
        return stoffe
            .map((n) =>
                this._stoff(n)
                    .alter.map((a) => AnazhRealm._werkAlterStufe(a, alter))
                    .join("/")
            )
            .join(",");
    }
    // DIE LAGE EINER FLÄCHE IM ALTER (stoffe.K4, die Exposition — die Weathering-Masken der Werkzeuge: Substance, Houdini) —
    // EIN Gesetz für jeden Leser (`_alterKern`): wie sehr die Ecke mit der Welt-Normale n einer Schicht ausgesetzt ist, 0..1.
    // `lage` ist der Index in `WERK_ALTER.lagen`:
    //   frei — die freie Fläche (Licht und Regen), oben am meisten: frei[0] + frei[1]·max(0, n_y)
    //   nord — die Fläche, die nach Norden −z schaut: max(0, −n_z) (schattig, lange nass)
    //   oben — die Fläche unter dem Himmel (Dach, Mauerkrone, Sims): n_y von oben[0] bis oben[1] linear
    //   lauf — der REGEN-LAUF: die senkrechte Fläche (1 − |n_y|/steil), × die Lauf-Länge des Wassers über der Ecke (`lauf` m:
    //          wie viel Werk über ihr steht, voll ab `m`), × der Schlagregen: auf der WETTERSEITE (die Fläche, die den Fronten
    //          entgegenschaut — phyto-core `windGrund` (gx, gz), `_alterWind`) voll, im Lee `lee`.
    //   regen — die Fläche, die der Regen erreicht: von oben voll (max(0, n_y)), die senkrechte (1 − |n_y|) im Schlagregen der
    //          Wetterseite voll, im Lee `lauf.lee` (derselbe Rest des Schlagregens wie im Lauf), die Unterseite nie.
    static _alterLage(lage, nx, ny, nz, lauf, gx, gz) {
        const A = AnazhRealm.WERK_ALTER;
        if (lage === 0) return A.frei[0] + A.frei[1] * Math.max(0, ny);
        if (lage === 1) return Math.max(0, -nz);
        if (lage === 2) return Math.max(0, Math.min(1, (ny - A.oben[0]) / (A.oben[1] - A.oben[0])));
        const L = A.lauf;
        const schlag = L.lee + (1 - L.lee) * Math.max(0, -(nx * gx + nz * gz));
        if (lage === 4) return Math.max(0, ny) + (1 - Math.abs(ny)) * schlag;
        const senk = 1 - Math.abs(ny) / L.steil;
        if (!(senk > 0) || !(lauf > 0)) return 0;
        return senk * Math.min(1, lauf / L.m) * schlag;
    }
    // DIE SCHICHTEN EINES STOFFS für den Kern (`_alterKern`): je Schicht ihre Lage als Index und ihr Ziel auf der Stoff-Farbe
    // `mc` (die Welt liest Vertex-Farbe × Stoff-Farbe, Lehre 19: die Ecke trägt Ziel/Stoff-Farbe), dazu die Wetterseite.
    // Fail-closed: eine Lage, die das Gesetz nicht kennt, ist ein Bruch beim Namen.
    _alterSchichten(schichten, mc) {
        const L = schichten.length;
        const lagen = new Int8Array(L);
        const ziele = new Float32Array(L * 3);
        const c = mc || { r: 1, g: 1, b: 1 };
        schichten.forEach((s, l) => {
            lagen[l] = AnazhRealm.WERK_ALTER.lagen.indexOf(s.lage);
            if (lagen[l] < 0) throw this._stoffBruch("die Lage einer Schicht des Alters", new Error(String(s.lage)));
            ziele[l * 3] = s.ziel[0] / Math.max(1e-4, c.r);
            ziele[l * 3 + 1] = s.ziel[1] / Math.max(1e-4, c.g);
            ziele[l * 3 + 2] = s.ziel[2] / Math.max(1e-4, c.b);
        });
        return { schichten, L, lagen, ziele, wind: this._alterWind() };
    }
    // DIE WETTERSEITE (`_alterLage` lauf): die Grundrichtung, mit der die Fronten ziehen (phyto-core `windGrund` aus der Saat
    // der Welt, derselbe Zug, den der Himmel trägt) — die Fläche, die ihr entgegenschaut, fängt den Schlagregen.
    _alterWind() {
        const g = globalThis.__phytoCore.windGrund(AnazhRealm._saatJe(this));
        return { x: g.x, z: g.z };
    }
    // DER KERN DES ALTERS (stoffe.K4) — EINE Rechnung für jede Ecke jedes alternden Stoffs (das Bau-Teil `_werkAlterFaerbe`,
    // der gesetzte Bau im Satz `_satzAlterEcken`): die Farbe `col` der Ecken [o0/3, o0/3 + n) zieht je Schicht l zu ihrem Ziel
    // um P[p0 + l] (die Stufe, `_werkAlterStufe`) × die Lage der Fläche (`_alterLage`); `nor` die Welt-Normale, `pos` die
    // Welt-Lage (die Lauf-Länge ist `oben` − y: die Höhe des Werks über der Ecke). Alle drei Felder mit Breite 3, ab `o0`.
    static _alterKern(col, nor, pos, o0, n, oben, P, p0, al) {
        const { L, lagen, ziele } = al;
        const gx = al.wind.x,
            gz = al.wind.z;
        for (let v = 0, k = o0; v < n; v++, k += 3) {
            const nx = nor[k],
                ny = nor[k + 1],
                nz = nor[k + 2],
                lauf = oben - pos[k + 1];
            for (let l = 0; l < L; l++) {
                const S = P[p0 + l];
                if (!(S > 0)) continue;
                const p = S * AnazhRealm._alterLage(lagen[l], nx, ny, nz, lauf, gx, gz);
                if (!(p > 0)) continue;
                col[k] += (ziele[l * 3] - col[k]) * p;
                col[k + 1] += (ziele[l * 3 + 1] - col[k + 1]) * p;
                col[k + 2] += (ziele[l * 3 + 2] - col[k + 2]) * p;
            }
        }
    }
    // DIE STOFF-ANTWORT AUF DAS ALTER am gebauten Körper eines Werks (`_rebuildArchitectureMesh`, der Bau-Teil-Pfad): je Teil
    // liest sein Stoff (`userData.stoff`, die Zeile der Stoff-Tafel `_stoff`) die Stufen seiner Schichten und zieht die Albedo
    // jeder Ecke über den EINEN Kern (`_alterKern`) zu ihren Zielen — die Lauf-Länge zählt von der Höhe des ganzen Werks.
    // Alter 0 trägt keinen Kanal (die Bytes byte-alt).
    _werkAlterFaerbe(entry, group) {
        if (!group || !entry || !entry.position) return;
        const alter = this._werkAlter(entry);
        const stufen = new Map();
        const n = new THREE.Vector3();
        const nm = new THREE.Matrix3();
        group.updateMatrixWorld(true);
        const oben = new THREE.Box3().setFromObject(group).max.y;
        group.traverse((m) => {
            const name = m.isMesh && m.geometry && m.userData ? m.userData.stoff : null;
            if (!name) return;
            const zeile = this._stoff(name, "das Bau-Teil aus „" + name + "“ altert ohne Zeile");
            const schichten = zeile && zeile.alter;
            if (!schichten) return;
            if (!stufen.has(name))
                stufen.set(
                    name,
                    schichten.map((a) => AnazhRealm._werkAlterStufe(a, alter))
                );
            const P = stufen.get(name);
            const g = m.geometry;
            const nor = g.attributes.normal;
            const pos = g.attributes.position;
            if (!P.some((x) => x > 0) || !nor || !pos || !m.material || Array.isArray(m.material)) return;
            const al = this._alterSchichten(schichten, m.material.color);
            const alt = g.attributes.color;
            const N = nor.count;
            const c = new Float32Array(N * 3);
            const wn = new Float32Array(N * 3);
            const wp = new Float32Array(N * 3);
            nm.getNormalMatrix(m.matrixWorld);
            for (let i = 0; i < N; i++) {
                n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
                wn[i * 3] = n.x;
                wn[i * 3 + 1] = n.y;
                wn[i * 3 + 2] = n.z;
                n.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
                wp[i * 3 + 1] = n.y;
                for (let k = 0; k < 3; k++) c[i * 3 + k] = alt ? alt.array[i * alt.itemSize + k] : 1;
            }
            AnazhRealm._alterKern(c, wn, wp, 0, N, oben, P, 0, al);
            g.setAttribute("color", new THREE.BufferAttribute(c, 3));
            // DIE ECKE EINMAL (Farbe einmal G1/G2): ein Stoff, dessen colorNode die Ecke schon liest (`eckeImKnoten`: der
            // verschmolzene Bau teilt `_sharedFoliageMaterial`, das Teil mit Vertex-Farbe), liest das neue Attribut — er
            // bleibt, wie er ist (bis hier schaltete das Alter vertexColors an: Farbe² und der geteilte Stoff kippte für jeden
            // Bau). Ein flacher Werk-Stoff (colorNode ohne Ecke) trägt sie IN seinem colorNode (`_eckeFarbe`, EIN Knoten je
            // Quell-Knoten, die Gestalt teilt ihr Programm weiter); ein Stoff ohne colorNode liest sie über vertexColors.
            const mat = m.material;
            if (mat.colorNode) {
                if (!mat.userData.eckeImKnoten) {
                    mat.colorNode = this._eckeFarbe(mat.colorNode);
                    mat.userData.eckeImKnoten = true;
                    mat.needsUpdate = true;
                }
            } else if (!mat.vertexColors) {
                mat.vertexColors = true; // der geteilte Teil-Stoff (`_buildFromBlueprint`); r184 liest Farbe × Ecke, ein Teil ohne Ecke liest Weiß
                mat.needsUpdate = true;
            }
        });
        entry._alterStoffe = stufen.size ? [...stufen.keys()] : null;
        entry._alterStufe = stufen.size ? [...stufen.values()].join(",") : null;
    }
    // Der Farb-Knoten `farbe` × die Ecke (`vertexColor`: ohne color-Attribut 1) — EINER je Quell-Knoten (r184 schlüsselt das
    // Programm nach Knoten-Identität; der Leser: `_werkAlterFaerbe`)
    _eckeFarbe(farbe) {
        const E = this._eckeFarbeCache || (this._eckeFarbeCache = new WeakMap());
        let f = E.get(farbe);
        if (!f) {
            const TSL = THREE.TSL;
            const c = TSL.vec4(farbe);
            E.set(farbe, (f = TSL.vec4(c.rgb.mul(TSL.vertexColor().rgb), c.a)));
        }
        return f;
    }
    // Der Tag der Welt sprang (der Takt: EIN Vergleich): die gezeichneten Werke einer alternden Art, deren Stufe sprang, warten
    // auf ihren neuen Körper — die Studio-Werke (der Regler `verwitterung`) und die Werke aus Bau-Teilen (die Stoff-Zeile,
    // `_werkAlterFaerbe`). Die kalten lesen ihr Alter, wenn sie das nächste Mal gebaut werden.
    _werkeAltern() {
        const tag = Math.floor(this._weltTag());
        if (this._werkAlterTag === tag) return;
        this._werkAlterTag = tag;
        const offen = this._werkAltertOffen || (this._werkAltertOffen = new Set());
        for (const e of this.state.architectures) {
            if (!e.position) continue;
            if (!e.instanced && e.mesh && e._alterStoffe) {
                if (this._werkAlterSchluessel(e, e._alterStoffe) !== e._alterStufe) offen.add(e);
                continue;
            }
            if (!e.instanced || e.instFoundry !== true) continue;
            const vor = e._alter ? e._alter.ov : this._artifactStudioOv({ studioOv: e.studioOv });
            if (this._artifactStudioOv(e) !== vor) offen.add(e);
        }
        // DER GESETZTE BAU IM SATZ (`_satzAlter`): jeder SLOT einer Gruppe, deren Stoff altert, wartet auf seinen Abgleich
        // (`_satzAltern`), NAH ZUERST nach der Lage SEINER Instanz (Lehre 14: die Kosten am Schirm); die Gruppen, die der Satz nicht
        // zeichnet, kosten nichts (sie lesen ihr Alter, wenn sie gelegt werden). Die Reihe steht fern → nah: ihr Ende ist das
        // nächste Stück (`pop`, nie `shift` über tausende Slots). Bis front-stoff wartete je Gruppe EIN Eintrag, gereiht nach
        // ihrer ersten Instanz, und ihre Slots liefen der Nummer nach — eine Gruppe, deren Slot 0 am Rand der Stadt stand, legte
        // ihre Häuser vor dem Spieler zuletzt (stadt-voll, GTX, 30 d: nach 6 s Loop warteten 298 Gruppen, Nord Δ 0,0584 · Wetter
        // Δ 0,0563). Gemessen (stadt-voll headless, 30 d mit 10 Regen-Tagen, je Takt EIN Fenster): nach 50 Fenstern binnen 60 m
        // Nord Δ 0,0653 · Wetter Δ 0,0622 (Seiten 0,0031, gealtert bis 75 %) → 0,1285 · 0,1017 (Seiten 0,0268, ganz).
        const gruppen = this.state.archInstanceGroups;
        if (!gruppen) return;
        const reihe = [];
        for (const g of gruppen.values())
            if (g.satz && (g.liveCount || 0) > 0 && this._satzAlter(g)) {
                const im = g.mesh.instanceMatrix.array;
                for (let i = 0, n = g.liveCount | 0; i < n; i++)
                    reihe.push({ d: this._spielerD2(im[i * 16 + 12], im[i * 16 + 14]), g, i, v: 0, stand: 0 });
            }
        // eine Arbeit mitten im Slot bleibt vorn (ihr Stempel trägt die neue Stufe schon)
        const alt = this._satzAltertOffen;
        const halb = alt && alt.length && alt[alt.length - 1].v > 0 ? alt[alt.length - 1] : null;
        reihe.sort((a, b) => b.d - a.d);
        this._satzAltertOffen = halb ? reihe.filter((x) => x.g !== halb.g || x.i !== halb.i).concat([halb]) : reihe;
    }
    // DER ABGLEICH DES ALTERS IM SATZ (Lehre 14 und 25, Kosten an der Änderung): je Takt die wartenden Slots, nah zuerst, Slot
    // für Slot — ein Slot, dessen Stufen nicht sprangen, kostet den Vergleich mit seinem Stempel (`_satzAlterStempel`); einer,
    // dessen Stufe sprang, trägt die neue in seinen Stempel und legt seine Ecken AM ORT neu, in Fenstern unter dem Deckel des
    // Takts (die EINE Frist der Bau-Arbeit in Stücken von BAU_SATZ_STUECK; `_chunkSatzLege` am Ort lädt nur den Lauf, der sich änderte — die
    // Farbe: Lage, Normale, Zellen und Hüllen bleiben). Ändert sich die Gruppe mitten im Slot (Belegen · Freigeben · Stufe),
    // fällt die Arbeit: ihre Alters-Stempel werden ungültig, der Slot-Abgleich legt sie ganz (`_bauSatzSlots`). Vor dem ersten
    // Weltbild gilt kein Deckel. Gemessen (Dorf, 43 Gruppen, 170 036 Ecken, Cloud headless): ein Sprung der Stufe lag als EIN
    // Takt von 25 ms, am Ort in Fenstern ≤ 8192 Ecken je Takt.
    _satzAltern() {
        const reihe = this._satzAltertOffen;
        if (!reihe || !reihe.length) return;
        const st = this.state;
        const frist = st._weltbildDa == null ? Infinity : this._bauFrist("satz");
        for (let erst = true; reihe.length && (erst || performance.now() < frist);) {
            const a = reihe[reihe.length - 1];
            const g = a.g;
            const s = st.chunkSaetze ? st.chunkSaetze.get(g.satz) : null;
            const b = s ? s.bloecke.get(g.key) : null;
            const bau = b ? b.bau : null;
            const steht =
                !!bau &&
                !!bau.alter &&
                st.archInstanceGroups.get(g.key) === g &&
                bau.geom === g.geom &&
                bau.mat === g.mesh.material &&
                bau.cnt === (g.liveCount | 0) &&
                !(st.bauSatzRaten && st.bauSatzRaten.has(g.key));
            if (a.v > 0 && (!steht || g.slotStand !== a.stand)) {
                if (bau && bau.alter) {
                    AnazhRealm._satzAlterUngueltig(bau);
                    this._bauSatzMarke(g.key, g.satz);
                }
                reihe.pop();
                continue;
            }
            if (!steht) {
                reihe.pop();
                continue;
            }
            if (a.v === 0) {
                // der Slot, dessen Stufen nicht sprangen, kostet den Vergleich mit seinem Stempel
                if (a.i >= bau.cnt || !this._satzAlterStempel(bau, g, a.i)) {
                    reihe.pop();
                    continue;
                }
                a.stand = g.slotStand;
            }
            const n = bau.n;
            const v1 = Math.min(n, a.v + (frist === Infinity ? Infinity : AnazhRealm.BAU_SATZ_STUECK));
            const sts = st.satzStoffe ? st.satzStoffe.get(g.satz) : null;
            const attr = (sts && sts.attr) || AnazhRealm.BAU_SATZ_ATTR;
            const ic = g.mesh.instanceColor ? g.mesh.instanceColor.array : null;
            const regler = AnazhRealm._satzRegler(g.mesh.material);
            const A = this._satzBlockEcken(
                g.geom,
                g.mesh.instanceMatrix.array,
                ic,
                1,
                attr,
                g.key,
                regler,
                a.i,
                a.v,
                v1,
                bau
            );
            this._chunkSatzLege(s, b.vStart + a.i * n + a.v, A, v1 - a.v, true);
            erst = false;
            if (v1 === n) reihe.pop();
            else a.v = v1;
        }
    }
    // Die Stufen des Alters im Stempel von Slot `i` (`_bauSatzStempel`): sprang eine, trägt der Stempel die neue — true.
    _satzAlterStempel(bau, g, i) {
        const { L, schichten } = bau.alter;
        const S = bau.stempel,
            k = i * bau.K + bau.K - L;
        const e = g.slotEntry[i];
        const alter = e && e.position ? this._werkAlter(e) : null;
        let sprang = false;
        for (let l = 0; l < L; l++) {
            const v = alter ? AnazhRealm._werkAlterStufe(schichten[l], alter) : 0;
            if (S[k + l] !== v) {
                S[k + l] = v;
                sprang = true;
            }
        }
        return sprang;
    }
    // Die Stufen des Alters jedes Slots ungültig (der nächste Slot-Abgleich legt sie ganz).
    static _satzAlterUngueltig(bau) {
        const L = bau.alter.L;
        for (let i = 0; i < bau.cnt; i++) for (let l = 0; l < L; l++) bau.stempel[i * bau.K + bau.K - L + l] = -1;
    }
    // DAS ALTER IM SATZ (stoffe.K4): ein gesetzter Bau zeichnet im Satz seines Stoffs (`_bauSatzArt`) — dort, wo seine Albedo
    // entsteht (`_satzBlockEcken`: Farbe × Instanz-Farbe in Welt-Lage), altert er nach dem EINEN Gesetz des Alters (`_alterGesetz`):
    // die Art seines Studio-Stoffs nennt die Tafel (`_satzAlterStoff`: Holz, Putz, Stein, Eisen), deren Schichten altern je Slot mit dem Alter seines Werks (`_werkAlter`: die Zeit seit dem Bau-Akt und die
    // Nässe-Dosis, beide aus dem Stand). Nur der Bau-Satz (der Fels ist alt, als die Welt begann; der Wurf zeichnet keine
    // Farbe), und nie ein Werk, dessen Studio den Regler `verwitterung` trägt (`_werkAlterZeile`: es altert in seinem Kern, der
    // seine Rollen kennt). Gemerkt an der Gruppe (Stoff und Art wechseln nie); null: sie altert nicht.
    // Gemessen (stoffe.K4#1, Dorf −704,2/−885,5, 16 Häuser, headless): bauSatz nach 30 trockenen Tagen nord/süd/oben
    // 0,005/0,005/0,005 → 0,002/0,002/0,033 (die Flechte unter dem Himmel); ein Haus, dessen Bau-Akt heute war, Δ 0.
    _satzAlter(g) {
        if (g._satzAlter !== undefined) return g._satzAlter;
        let al = null;
        const sts = this.state.satzStoffe ? this.state.satzStoffe.get(g.satz) : null;
        const preset = /^f:([^|]+)\|/.exec(String(g.key));
        const u = g.mesh && g.mesh.material && g.mesh.material.userData;
        const name = u && u.foundryMp ? this._satzAlterStoff(u.foundryMp) : null;
        if (
            sts &&
            sts.name === "bauSatz" &&
            sts.nurWurf !== true &&
            preset &&
            name &&
            !this._werkAlterZeile(preset[1])
        ) {
            const schichten = AnazhRealm._alterGesetz()[name];
            if (!schichten)
                throw this._stoffBruch("der Bau-Satz altert ohne Tafel im Gesetz des Alters", new Error(name));
            al = Object.assign(this._alterSchichten(schichten, sts.mat.color), { stoff: name });
        }
        g._satzAlter = al;
        return al;
    }
    // DIE ART, ALS DIE EIN GESETZTER BAU ALTERT (stoffe.K4, `_satzAlter`): die ART SEINES GEFÜGES nennt ihn — die Nummer
    // seines Studio-Stoffs (`mp.verband`, fachwerk `GEFUEGE_GESETZ.reihe`: dieselbe, die sein Korn, seine Faser und seine
    // Wetterseite trägt) über `WERK_ALTER.art`; ein Metall altert als Eisen, das Matte ohne Art als Stein (`WERK_ALTER.seh`), Glas
    // und Glut altern nicht. Eine Art, die das Gesetz nicht nennt, ist ein Bruch beim Namen. Bis front-stoff nannte die Seh-Klasse
    // allein den Stoff: jeder Balken, jede Bohle, jedes Strohdach und jeder Putz alterte wie Stein — Moos und Flechte statt Silber
    // und Grünbelag.
    _satzAlterStoff(mp) {
        const A = AnazhRealm.WERK_ALTER;
        const GG = mp.verband > 0 && mp.seh === "stoff" ? AnazhRealm.Gesetz("fachwerk:GEFUEGE_GESETZ") : null;
        const art = GG ? GG.reihe[mp.verband | 0] : null;
        if (!art) return A.seh[mp.seh] || null;
        if (!A.art[art]) throw this._stoffBruch("das Alter der Gefüge-Art", new Error(String(art)));
        return A.art[art];
    }
    // Die Ecken der Instanzen [ab, ab + cnt) eines Bau-Bereichs im Alter ihres Werks (`_satzBlockEcken`, nach Lage · Normale ·
    // Farbe): je Instanz ihre Stufen aus dem Stempel ihres Slots (`bau.stempel`, `_bauSatzStempel`), die Lauf-Länge von der
    // Höhe ihrer Gestalt in der Welt (`_satzOben`). Eine Instanz ohne Stufe bleibt byte-alt.
    static _satzAlterEcken(A, geo, im, cnt, ab, n, bau) {
        const al = bau.alter;
        const S = bau.stempel,
            K = bau.K;
        if (!A.color || !A.normal || !A.position || A.color.itemSize !== 3)
            throw new Error("_satzAlterEcken: der Bereich trägt Lage, Normale und Farbe (3) nicht");
        if (!geo.boundingBox) geo.computeBoundingBox();
        for (let j = 0; j < cnt; j++) {
            const i = ab + j,
                p0 = i * K + K - al.L;
            let an = false;
            for (let l = 0; l < al.L; l++) if (S[p0 + l] > 0) an = true;
            if (!an) continue;
            const oben = AnazhRealm._satzOben(geo.boundingBox, im, i * 16);
            AnazhRealm._alterKern(A.color.array, A.normal.array, A.position.array, j * n * 3, n, oben, S, p0, al);
        }
    }
    // Die Höhe einer Gestalt in der Welt: die höchste Ecke ihrer Hülle `bb` unter der Instanz-Matrix (ab `o` in `e`).
    static _satzOben(bb, e, o) {
        let y = -Infinity;
        for (let c = 0; c < 8; c++) {
            const x = c & 1 ? bb.max.x : bb.min.x,
                h = c & 2 ? bb.max.y : bb.min.y,
                z = c & 4 ? bb.max.z : bb.min.z;
            const w = e[o + 1] * x + e[o + 5] * h + e[o + 9] * z + e[o + 13];
            if (w > y) y = w;
        }
        return y;
    }
    // Der neue Körper eines alternden Werks tritt ein, sobald er da ist (dieselbe Stufe, der Stempel mit dem Alter); ein Werk aus
    // Bau-Teilen baut seinen Körper im selben Takt neu.
    // ES ALTERT, WAS DER SCHIRM TRÄGT (Gebot 7, die Kosten am Schirm): ein Werk außerhalb des Kegels (`_schirmTraegt`) wartet mit seinem
    // alten Körper (die Instanz hält ihn, `_foundryCacheEvict`), bis der Blick es trägt — dann altert es im selben Takt; die Ankunft
    // zählt nur die Wartenden im Schirm (`_werkeImSchirm`, `_weltOffen().alter`). So hält es der Profi: Epics Animation Budget
    // Allocator rechnet je Bild nach Bedeutung im Blick (a.Budget.BudgetMs 1,0 ms, je Sicht-Weite 1,0–2,5) und deckelt, was außerhalb
    // tickt (MaxTickedOffscreenComponents). Bis hier baute ein heißer Tausch von foundry-core jedes Werk seiner Rezepte in der ganzen
    // Welt neu (`_kernWerkeNeu`), und die Ankunft wartete auf alle: Markt Daetert, alter 82 offen, der Tausch kam nach 180 s nicht an.
    // DAS BUDGET JE BILD (Hülle 22; Akt 1189 an der 4851, 7.12.: nach dem heißen Tausch von fachwerk in Nami baute dieser Takt jedes
    // Haus im Schirm in EINEM Bild neu — Abbau und Neubau je Netz, neue Puffer der GPU im selben Bild —, der Haupt-Faden stand 49 s am
    // Stück, das Gerät der GPU ging 3,5 min später verloren; derselbe Tausch an der Veranda mit wenigen Häusern 8,7 s): je Takt
    // höchstens WERK_ALTER_NETZE Netze neu und WERK_ALTER_INSTANZEN Instanzen umgehängt, der Rest altert in den nächsten Takten — der
    // alte Körper steht bis dahin (kein Loch). Gezählt, nicht gemessen: die Kosten folgen der Zahl der Netze, keine Uhr im Gesetz.
    // Ein Netz-Werk der Foundry fällt erst, wenn sein neuer Körper gebacken ist (`_werkKoerperBereit`) — bis hier fiel es sofort und
    // der Neubau wartete kalt auf die Foundry; solange ein heißer Tausch läuft (`_tauschLauf`), altert keines (EIN Schreiber auf der
    // Schlange der Foundry). Band: Epics Animation Budget Allocator (oben), Unreal World Partition — das gröbere Netz bleibt, bis das
    // feinere resident ist.
    _tickWerkAlter() {
        this._werkeAltern();
        this._alterSprosse();
        this._satzAltern();
        const offen = this._werkAltertOffen;
        if (!offen || !offen.size || this._tauschLauf) return;
        let [netze, instanzen] = [0, 0];
        for (const e of offen) {
            if (!e.instanced && !e.mesh) {
                offen.delete(e);
                continue;
            }
            if (!this._schirmTraegt(e.position)) continue;
            if (!e.instanced) {
                if (!e.mesh || !this.state.architectures.includes(e)) {
                    offen.delete(e);
                    continue;
                }
                if (netze >= AnazhRealm.WERK_ALTER_NETZE || !this._werkKoerperBereit(e)) continue;
                offen.delete(e);
                netze++;
                this._cullArchitectureMesh(e);
                this._rebuildArchitectureMesh(e);
                continue;
            }
            if (instanzen >= AnazhRealm.WERK_ALTER_INSTANZEN) continue;
            const preset = e.instanced && this.state.architectures.includes(e) ? this._foundryPresetForEntry(e) : null;
            const flat = preset ? this._foundryFlattenFor(e, preset, e._lodLevel) : false;
            if (flat === null) continue; // lädt
            offen.delete(e);
            if (!flat || !flat.instanceable) continue;
            instanzen++;
            this._archInstanceRemove(e);
            this._archInstanceAdd(e, flat);
        }
    }
    // DER NEUE KÖRPER EINES WERKS IST DA (Hülle 22): kein Werk der Foundry (oder keines mehr in der Welt) → bereit; sonst bestellt die
    // Frage seine Stufe (`_foundryFlattenFor`, die Schlange der Foundry in der Reihe der Fragen) und ist bereit, sobald sie nicht mehr
    // lädt (null) — eine Lücke des Backens (false) hält nichts auf
    _werkKoerperBereit(e) {
        if (!e || (!e.instanced && !e.mesh) || !(this.state.architectures || []).includes(e)) return true;
        const p = this._foundryEnabled() ? this._foundryPresetForEntry(e) : null;
        return !p || this._foundryFlattenFor(e, p, e._lodLevel) !== null;
    }
    // die alternden Werke, deren neuer Körper noch kommt und die der Schirm trägt (der Leser: die Ankunft, `_weltOffen().alter`)
    _werkeImSchirm() {
        let n = 0;
        for (const e of this._werkAltertOffen || []) if ((e.instanced || e.mesh) && this._schirmTraegt(e.position)) n++;
        return n;
    }

    // DIE SPROSSE DES ALTERS (Karte 2 same.gedaechtnis.alter S1: „Bildpaar vor ↔ nach 30 d: Δ Albedo ≥ 0,02, Nord- und Wetterseite
    // verschieden (ΔE*ab ≥ 2,3)“): je gesetztem Werk (Rezept des Bau-Satzes, `f:<preset>|…`) die Ecken seiner ersten Instanz HEUTE und
    // nach 30 Tagen der Welt-Uhr — durch den EINEN Kern des Alters (`_alterKern`) mit den Stufen seines Werks (`_werkAlter`) und den
    // Stufen nach dem Sprung: Zeit + 30 d, Nässe + der Regen der Front über dieselben 30 d (`_regenSprung`, derselbe Weg, den ein
    // Sprung der Welt-Uhr dem Werk gibt). Δ Albedo = die Luminanz Y (Rec. 709, linear) des Mittels je Lage oben · nord · Wetterseite
    // (mindestens ALTER_SPROSSE.ecken Ecken), die größte — strenger als der größte Kanal; die Seiten = ΔE*ab (CIE76, Schwelle 2,3: Mahy ·
    // Van Eycken · Oosterlinck 1994) zwischen dem Alter der Reste nur-Nord und nur-Wetter (die Seiten ALTERN verschieden). Ein Werk
    // ohne beide Reste trägt keine Seiten-Zahl (die Zeile reißt dort, nie still). Je Werk das Schlechteste seiner Teile wäre milder als
    // das Bild — das Bild zeigt das Werk als Ganzes: je Werk das GRÖSSTE seiner Teile. Kosten an der Änderung: je Tag der Welt-Uhr und
    // je neue Gruppe EINMAL, je Gruppe höchstens ALTER_SPROSSE.ecken × 20 Ecken.
    _alterSprosse() {
        const gruppen = this.state.archInstanceGroups;
        if (!gruppen || !gruppen.size || typeof this._sprosse !== "function") return;
        const tag = Math.floor(this._weltTag());
        const M = this._alterSprosseMerk && this._alterSprosseMerk.tag === tag ? this._alterSprosseMerk : null;
        if (M && M.n === gruppen.size) return;
        const merk = M || (this._alterSprosseMerk = { tag, n: 0, gesehen: new WeakSet(), werke: new Map() });
        merk.n = gruppen.size;
        const st = this.state;
        // der Regen der Front über die nächsten 30 d: EINMAL je Tag, erst wenn ein Werk altert (der Wald trägt keines)
        const regen = () =>
            merk.regen30 != null
                ? merk.regen30
                : (merk.regen30 = this._regenSprung(st.spielZeit, st.spielZeit + 30 * this._kalender().tagS));
        const neu = new Set();
        for (const g of gruppen.values()) {
            if (merk.gesehen.has(g) || !g.satz || !((g.liveCount || 0) > 0) || !g.mesh || !g.geom) continue;
            merk.gesehen.add(g);
            const al = this._satzAlter(g);
            const pre = al && /^f:([^|]+)\|/.exec(String(g.key));
            if (!pre) continue;
            const e = g.slotEntry && g.slotEntry[0];
            const sts = st.satzStoffe ? st.satzStoffe.get(g.satz) : null;
            if (!e || !e.position || !sts || !sts.mat) continue;
            const jetzt = this._werkAlter(e);
            const dann = { zeit: jetzt.zeit + 30 * e._nass, nass: jetzt.nass + regen() * e._nass };
            const P0 = al.schichten.map((a) => AnazhRealm._werkAlterStufe(a, jetzt));
            const P1 = al.schichten.map((a) => AnazhRealm._werkAlterStufe(a, dann));
            const m = AnazhRealm._alterSprosseMass(g.geom, g.mesh.instanceMatrix.array, g.mesh.instanceColor, sts.mat.color, al, P0, P1); // prettier-ignore
            const w = merk.werke.get(pre[1]) || { albedo: null, seiten: null, stoffe: new Set(), teile: 0 };
            if (m.albedo !== null && (w.albedo === null || m.albedo > w.albedo)) w.albedo = m.albedo;
            if (m.seiten !== null && (w.seiten === null || m.seiten > w.seiten)) w.seiten = m.seiten;
            w.stoffe.add(al.stoff);
            w.teile++;
            merk.werke.set(pre[1], w);
            neu.add(pre[1]);
        }
        const T = AnazhRealm.ALTER_SPROSSE;
        // DER UMFANG DES BUCHS („1 Werk, 3 Stoffe“): ein Ort der Zeile ist ein Werk mit mindestens T.stoffe alternden Arten; trägt die
        // Welt keines, SCHWEIGT die Zeile beim Grund
        const voll = [...merk.werke.values()].filter((w) => w.stoffe.size >= T.stoffe).length;
        if (!voll && neu.size)
            this._sprosse(T.leiter, 1, [
                { wort: "delta_albedo_30d", wert: null, richtung: "≥", soll: T.albedo, einheit: "zahl" },
                { wort: "nord_wetterseite_delta_e_ab", wert: null, richtung: "≥", soll: T.seiten, einheit: "zahl" },
            ], undefined, null, "ort", "kein Werk mit " + T.stoffe + " alternden Stoffen (" + merk.werke.size + " Werke gesehen)"); // prettier-ignore
        for (const k of neu) {
            const w = merk.werke.get(k);
            if (w.stoffe.size < T.stoffe) continue;
            this._sprosse(T.leiter, 1, [
                { wort: "delta_albedo_30d", wert: w.albedo, richtung: "≥", soll: T.albedo, einheit: "zahl" },
                { wort: "nord_wetterseite_delta_e_ab", wert: w.seiten, richtung: "≥", soll: T.seiten, einheit: "zahl" },
            ], k, { tag, regen30: Math.round(merk.regen30 * 100) / 100, stoffe: [...w.stoffe], teile: w.teile }); // prettier-ignore
        }
    }
    // DAS MASS DES ALTERS (rein, `_alterSprosse`): die Ecken der Gestalt `geo` unter der ersten Instanz (`im`, `ic`) — jede
    // ALTER_SPROSSE.ecken-te bis höchstens 20 × ecken —, ihre Farbe × Instanz-Farbe durch `_alterKern` mit den Stufen `P0` (heute)
    // und `P1` (nach 30 d), × die Stoff-Farbe `mc` (die Welt liest Ecke × Stoff, Lehre 19). Die Lagen wie das Bild sie trennt: oben
    // (n_y > 0,7), senkrecht (|n_y| < 0,3) nord (n_z < −0,5) und Wetterseite (−n·Wind > 0,5), die Reste nur-Nord und nur-Wetter.
    // → { albedo, seiten, ecken: { lage: Zahl } } (null: die Lage trägt zu wenige Ecken)
    static _alterSprosseMass(geo, im, ic, mc, al, P0, P1) {
        const T = AnazhRealm.ALTER_SPROSSE;
        const A = geo.attributes;
        if (!A.position || !A.normal) return { albedo: null, seiten: null, ecken: {} };
        const lies = (q, i, c) => {
            if (q.isInterleavedBufferAttribute) return q.data.array[i * q.data.stride + q.offset + c];
            if (c >= q.itemSize) return 0;
            const k = q.normalized && q.array instanceof Int8Array ? 1 / 127 : 1;
            return Math.max(k !== 1 ? -1 : -Infinity, q.array[i * q.itemSize + c] * k);
        };
        const N = A.position.count;
        const schritt = Math.max(1, Math.floor(N / (20 * T.ecken)));
        const n = Math.ceil(N / schritt);
        const pos = new Float32Array(n * 3),
            nor = new Float32Array(n * 3),
            c0 = new Float32Array(n * 3);
        const e = im; // die erste Instanz: 16 Werte, spaltenweise
        const r = ic ? [ic.getX(0), ic.getY(0), ic.getZ(0)] : [1, 1, 1];
        for (let v = 0, j = 0; v < N; v += schritt, j += 3) {
            const [x, y, z] = [lies(A.position, v, 0), lies(A.position, v, 1), lies(A.position, v, 2)];
            pos[j] = e[0] * x + e[4] * y + e[8] * z + e[12];
            pos[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
            pos[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
            const [a, b, c] = [lies(A.normal, v, 0), lies(A.normal, v, 1), lies(A.normal, v, 2)];
            // die Normale unter der Drehung der Instanz (gleichförmige Skala: die Matrix selbst, normiert)
            const nx = e[0] * a + e[4] * b + e[8] * c,
                ny = e[1] * a + e[5] * b + e[9] * c,
                nz = e[2] * a + e[6] * b + e[10] * c;
            const l = Math.hypot(nx, ny, nz) || 1;
            [nor[j], nor[j + 1], nor[j + 2]] = [nx / l, ny / l, nz / l];
            for (let k = 0; k < 3; k++) c0[j + k] = (A.color ? lies(A.color, v, k) : 1) * r[k];
        }
        if (!geo.boundingBox) geo.computeBoundingBox();
        const oben = AnazhRealm._satzOben(geo.boundingBox, im, 0);
        const alt = (P) => {
            const c = c0.slice();
            AnazhRealm._alterKern(c, nor, pos, 0, n, oben, Float32Array.from(P), 0, al);
            return c;
        };
        const [a0, a1] = [alt(P0), alt(P1)];
        const gx = al.wind.x,
            gz = al.wind.z;
        const S = {},
            stoff = [mc.r, mc.g, mc.b];
        // je Lage die Summe heute (0–2), nach 30 d (3–5) und die Zahl der Ecken (6), × die Stoff-Farbe
        const sammle = (lage, j) => {
            const q = S[lage] || (S[lage] = [0, 0, 0, 0, 0, 0, 0]);
            for (let k = 0; k < 3; k++) {
                q[k] += a0[j + k] * stoff[k];
                q[3 + k] += a1[j + k] * stoff[k];
            }
            q[6]++;
        };
        for (let j = 0; j < n * 3; j += 3) {
            const [nx, ny, nz] = [nor[j], nor[j + 1], nor[j + 2]];
            if (ny > 0.7) sammle("oben", j);
            else if (Math.abs(ny) < 0.3) {
                const nord = nz < -0.5,
                    wetter = -(nx * gx + nz * gz) > 0.5;
                if (nord) sammle("nord", j);
                if (wetter) sammle("wetter", j);
                if (nord && !wetter) sammle("nordNur", j);
                if (wetter && !nord) sammle("wetterNur", j);
            }
        }
        const mittel = (q, o) => [q[o] / q[6], q[o + 1] / q[6], q[o + 2] / q[6]];
        const Y = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        const genug = (l) => !!S[l] && S[l][6] >= T.ecken;
        let albedo = null;
        for (const l of ["oben", "nord", "wetter"])
            if (genug(l)) {
                const d = Math.abs(Y(mittel(S[l], 3)) - Y(mittel(S[l], 0)));
                if (albedo === null || d > albedo) albedo = d;
            }
        let seiten = null;
        if (genug("nordNur") && genug("wetterNur")) {
            const lab = AnazhRealm._labAus;
            const dL = (l) => {
                const [u, w] = [lab(mittel(S[l], 0)), lab(mittel(S[l], 3))];
                return [w[0] - u[0], w[1] - u[1], w[2] - u[2]];
            };
            const [dn, dw] = [dL("nordNur"), dL("wetterNur")];
            seiten = Math.hypot(dn[0] - dw[0], dn[1] - dw[1], dn[2] - dw[2]);
        }
        return { albedo, seiten, ecken: Object.fromEntries(Object.entries(S).map(([l, q]) => [l, q[6]])) };
    }
    // CIE L*a*b* aus linearer Albedo (sRGB-Primärvalenzen, Weiß D65 — CIE 15:2004)
    static _labAus(c) {
        const f = (x) => (x > (6 / 29) ** 3 ? Math.cbrt(x) : x / (3 * (6 / 29) ** 2) + 4 / 29);
        const X = f((0.4124564 * c[0] + 0.3575761 * c[1] + 0.1804375 * c[2]) / 0.95047),
            Y = f(0.2126729 * c[0] + 0.7151522 * c[1] + 0.072175 * c[2]),
            Z = f((0.0193339 * c[0] + 0.119192 * c[1] + 0.9503041 * c[2]) / 1.08883);
        return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
    }

    // DIE SUBSTANZ EINES BAUPLANS (Tags, Affordanzen, ihre Stärke): rein aus Bauplan und Stoffen. Ein EINGEBAUTER Bauplan (`builtIn`:
    // die Werkstatt weist jede Änderung ab, ein eingebauter Stoff lässt sich nicht überschreiben — der Wald, die gewachsenen Bäume)
    // trägt sie EINMAL (`_bauplanSubstanzMerk`), solange jeder Stoff seiner Teile dasselbe Objekt der Tafel ist (ein Laden, ein
    // neuer Stoff unter dem Namen legt sie neu); je Exemplar nur seine Lage (w15-strom-takt: GT 64 m/s, 235 Bäume und Karten je
    // Sekunde, die Substanz 1,1 s Haupt-Faden in der Minute). Ein Gang der Pflanz-Schlange (`_bauplanJe`) rechnet die übrigen
    // einmal; sonst je Ruf.
    _bauplanSubstanz(bp) {
        const W = this._bauplanSubstanzMerk || (this._bauplanSubstanzMerk = new WeakMap());
        const mats = this.state.materials;
        const fest = bp.builtIn === true && Array.isArray(bp.parts);
        if (fest) {
            const m = W.get(bp);
            if (m && m.mats === mats && m.stoffe.every((n, i) => (mats ? mats[n] : undefined) === m.objekte[i]))
                return m.sub;
        }
        const M = this._bauplanJe;
        const alt = M ? M.get(bp) : null;
        if (alt) return alt;
        const tags = this.computeCompoundTags(bp);
        const aff = this.computeBlueprintAffordances(bp, tags);
        const sub = { tags, aff, staerke: this.computeAffordanceStrength(bp, aff, tags) };
        if (M) M.set(bp, sub);
        if (fest) {
            const stoffe = [...new Set(bp.parts.map((t) => (t && t.material) || "stein"))];
            W.set(bp, { mats, stoffe, objekte: stoffe.map((n) => (mats ? mats[n] : undefined)), sub });
        }
        return sub;
    }

    spawnArchitecture(type, position, opts = {}) {
        // JEDE ABSAGE DER WURZEL TRÄGT IHREN GRUND (Schau-2, Gegenprüfung Runde 3): `opts.absage(grund)` — der Setz-Op zählt sie,
        // der Satz des Ergebnisses (`_ergebnisSatz`, `SETZ_GRUND`) sagt sie; vorher fiel ein Wurf hier still.
        const nein = (grund) => {
            if (typeof opts.absage === "function") opts.absage(grund);
            return null;
        };
        // FOUNDRY-SPAWN-WAND: Studio-Blueprints (fahrzeug_/haus_/tor_/klinge_*) existieren erst nach get-book
        // → kaltes Buch = LAUTER ERROR statt unsichtbarem Tot-Spawn. Opt-out: Worldgen/silent + Restore
        // (precise+id) — die heilen beim Ingest/Rewarm. Die Restore-id ist auch eine ZAHL (Worldgen-ids,
        // `_loadStateRestoreArchitectures`): die Wand nahm nur Text-ids, jeder Reload mit noch kaltem Buch warf
        // die Studio-Häuser der Welt weg, und der nächste Save schrieb den Verlust fest (gate:persistence K).
        const _fdrySpawnHeal =
            opts.silent === true ||
            (opts.precise === true && ((typeof opts.id === "string" && opts.id) || Number.isFinite(opts.id)));
        if (this._foundryEnabled() && this._foundryNeedsBookForType(type) && !_fdrySpawnHeal) {
            const f = this._foundry;
            if (!f || !f.ready || !f.recipes) {
                this.log(
                    `FOUNDRY KALT: spawnArchitecture("${type}") BLOCKIERT — Buch/Worker fehlt (warte Boot, kein stilles Nichts).`,
                    "ERROR"
                );
                return nein("buch");
            }
            if (!(this.state.blueprints && this.state.blueprints[type])) {
                this.log(
                    `FOUNDRY KALT: spawnArchitecture("${type}") BLOCKIERT — Blueprint fehlt trotz Buch (unbekanntes Preset?).`,
                    "ERROR"
                );
                return nein("unbekannt");
            }
        }
        // der Bauer eines Typs ist sein Bauplan (`_architectureBuilders`: je Bauplan einer) — die Frage liest den Bauplan, nie die
        // Karte aller Bauer (w15-strom-takt: je Wurf eine Schließung je Bauplan, 0,31 s Haupt-Faden in der Minute GT)
        if (!Object.prototype.hasOwnProperty.call(this.state.blueprints || {}, type)) {
            if (this._foundryEnabled() && this._foundryNeedsBookForType(type)) {
                const f = this._foundry;
                this.log(
                    `FOUNDRY KALT: spawnArchitecture("${type}") — kein Builder (Buch ${f && f.ready ? "bereit/unbekannt" : "kalt"})`,
                    "ERROR"
                );
                return nein(f && f.ready ? "unbekannt" : "buch");
            }
            this.log(`spawnArchitecture: unbekannter Typ '${type}'`, "ERROR");
            return nein("unbekannt");
        }
        if (!this.state.scene) return nein("buehne");
        // DIE TAT BLEIBT, WO DAS GESETZ NEU SETZT (speicher.K3): ein Wurf des Gesetzes fällt, wo eine Tat ihn nahm (`_tatSperrt`)
        if (opts.ausGesetz === true && position && this._tatSperrt(position.x, position.z, opts.studioOv))
            return nein("tat");
        // Der Same eines Werks ohne eigenen (Bau einer Kreatur, Plattform, Portal) kommt aus dem Welt-Strom seiner Art (Γ5,
        // Lehre 7) — nie Math.random: der Mitspieler und der Reload sähen ein anderes Werk.
        const seed = Number.isFinite(opts.seed) ? opts.seed : this._bauSame("bau:" + type);
        const scale = Number.isFinite(opts.scale) && opts.scale > 0 ? opts.scale : 1;
        // Die EINE Spieler-Klemme an der WURZEL (jeder Spawn-Pfad). Präzisions-Opt-outs: opts.silent
        // (Worldgen-Determinismus), string-id (Multi-User-Sync/confirmBuild, bit-treu), opts.precise
        // (Restore/Tests); kleine Spawns (< 3 m Footprint) sind frei. AUTONOME Spawns (die Vorschau am Tor,
        // `_ensurePortalPreview`) werden IMMER geklemmt, auch mit precise.
        const _playerClamp =
            opts.autonomous === true || (!opts.silent && !opts.precise && !(typeof opts.id === "string" && opts.id));
        if (_playerClamp && position) {
            position = this._structureSpawnPos(type, position, { state: this.state }, scale);
        }
        // DIE WASSER-WAND DER WERKE an der Wurzel (Schau-2 wasser-wahrheit, Gegenprüfung): ein NEUES Werk mit Grundriss-Gesetz
        // (Haus, Tempel, Ausstattung — `_grundrissVon` mit der Art), dessen Ort die Welt wählt (der Satz, der Nexus, ein Programm, die
        // Siedlung, eine Kreatur), steht mit dem ganzen Fundament auf dem Land — geurteilt am Ort NACH der Spieler-Klemme
        // (sie schob ein Haus vom Spieler weg ins Wasser). Ein Werk mit eigener id steht, wo es gewollt oder gespeichert ist:
        // der Bau-Modus und sein Mitspieler (string-id), der Reload (precise + id), die Tor-Vorschau. Befund: der Satz fragte
        // nur die Mitte — „bau mir ein haus am wasser" setzte 11 von 11 Fundamente 0,92–3,68 m tief ins Wasser.
        if (position && opts.id == null && this._werkImWasser(type, position, opts, seed)) {
            this.log(
                `WERK IM WASSER: ${type} bei ${Math.round(position.x)}/${Math.round(position.z)} — sein Fundament stünde im Wasser, kein Bau.`,
                "INFO"
            );
            return nein("wasser");
        }
        // DIE KENNUNG EINES WERKS AUS EINEM AKT ist eine Funktion des Akts (feld.K2): Art und Same reisen mit dem Programm, jeder
        // Peer und jeder Reload nennt es gleich, der Abbau eines Mitspielers trifft es (`remove_architecture`). Bis feld-k2k3 zählte
        // die Seite (`architectureNextId`): „bau mir ein haus" hieß bei A 463, bei B 471 (gate:mp-sync (e)).
        const kennung =
            typeof opts.id === "string" && opts.id
                ? opts.id
                : opts.werk === true && Number.isFinite(opts.seed)
                  ? this._werkKennung(type, opts.seed)
                  : this.state.architectureNextId++;
        const entry = {
            id: kennung,
            type,
            position: { x: position.x || 0, y: position.y || 0, z: position.z || 0 },
            seed,
            scale,
            // W-H (V18.179) — die Pro-Instanz-Yaw (Klon-Killer; default 0 =
            // Bauwerke unberührt, nur Vegetation/Felsen setzen sie).
            rotationY: Number.isFinite(opts.rotationY) ? opts.rotationY : 0,
            mesh: null,
        };
        // Seed-deterministische Pro-Instanz-Tönung aus drei Seed-Bit-Bändern (>>>13, >>>21, >>>5):
        // NEUTRAL-NAHER Jitter (±8 % Luminanz + ±3 % warm/kühl), denn `_archInstanceAdd` multipliziert die
        // Werte als RGB (rohe HSV-Werte = Farbwurf, halb so hell). Nur useInstanceTint-Materialien lesen sie.
        // Bit-treu im Snapshot; explizite opts.tintH/S/V (Restore) führen vor der Seed-Berechnung.
        // die Decke der expliziten Tönung 2,5 (phyto-wald SUKZESSION TON_DECKE): das Silber verwitterten Holzes L* 48,5 braucht auf der
        // Borke des Totholzes den Faktor 2,43 (Dialnet 8565665: L* 47,6–49,2); bis A139#5 hielt 1,2 den liegenden Stamm bei L* 37
        if (Number.isFinite(opts.tintH)) {
            entry.tintH = Math.max(0, Math.min(2.5, +opts.tintH));
        } else {
            const _tl = 0.92 + (((seed >>> 13) & 0xff) / 255) * 0.16;
            const _tw = (((seed >>> 21) & 0xff) / 255 - 0.5) * 0.06;
            entry.tintH = Math.min(1.08, _tl + _tw);
            entry.tintS = _tl;
            entry.tintV = Math.min(1.08, Math.max(0, _tl - _tw));
        }
        if (Number.isFinite(opts.tintS)) {
            entry.tintS = Math.max(0, Math.min(2.5, +opts.tintS));
        }
        if (Number.isFinite(opts.tintV)) {
            entry.tintV = Math.max(0, Math.min(2.5, +opts.tintV));
        }
        // WO DER TON LIEGT (A139): die Stange im Brand trägt ihren Ton auf der Borke, nicht im Laub (`_archSlotColor`)
        if (opts._tonBorke === true) entry._tonBorke = true;
        // Perpetuum-Verbot: die HERKUNFT entscheidet den Ertrag — ein GRATIS geborenes Spieler-Werk
        // (schöpfer-Modus ohne Material) erntet 0 (sonst Modus-Wäsche schöpfer→pfad = Material aus dem
        // Nichts). Worldgen/Nexus-Spawns tragen die Marke NICHT.
        if (opts.freeBorn === true) entry.freeBorn = true;
        // DIE HERKUNFT DES WERKS (die Wiederkehr): was ein Wort setzte — der Bau-Modus und sein Mitspieler (Text-id), der Satz,
        // die KI, eine Regel des Spielers (`opts.werk`, die Spawn-Ops der DSL ohne das Feld) —, ist Werk und weicht keinem
        // Räumer (`_weichtDemBau`), gleich aus welchem Stoff. Sie reist durch den Save.
        if (opts.werk === true || (typeof opts.id === "string" && opts.id)) entry.werk = true;
        // DIE UHR DES WILLENS (erleben.schoepfen.hebel S1): ein Werk, das JETZT ein Akt setzt (nie ein Laden, nie ein Wiederkehr-Ort),
        // trägt den Augenblick seines Akts — sein Satz legt bis ans Band des Willens (`WILLE_BILD_MS`, `_willeBis`)
        if (entry.werk && opts.precise !== true && opts.silent !== true)
            this._willeLetzt = entry._willeT = this._willeJetzt();
        // DIE MARKE DES WURFS (K10-6): was das FELD setzt und kein Wort, weicht dem Bau (`_weichtDemBau`) — es entscheidet die
        // Herkunft, nie die Art: der Wurf des Felds (`_enqueueVegetationSpawn`, der Stand, der ihn trägt) und jeder AKT der Welt ohne
        // Wort (`autonomous` ohne das Gesetz eines Orts: die Vorschau am Tor; das Feld baut seit nexus 1 nie, `dslRun`; `autonomous`
        // reist nie durch den Save, die Marke schon). Bis w22-dorf-reload stand der Akt des Felds als Bau:
        // der Wasserfall des Nexus fiel mitten im Erwachen des Start-Dorfs 6,7 m neben einen offenen Slot, die Bau-Wand
        // (`_bauFrei`) schloss den Slot für immer (gate:haus-welt W9 Zug 16 von 17, CI-Läufer mit 4 Kernen 4 von 5 Läufen).
        else if (opts.feldWurf === true || (opts.autonomous === true && opts.ausGesetz !== true)) entry.feldWurf = true;
        // DIE GEBURT DES WERKS (stoffe.K4, `_werkAlterOv`): der Welt-Tag seines Akts — der Stand bringt seine mit, ein neues Werk
        // nimmt den Tag der Welt; ohne Zeile (Feld, Gesetz, Tag 0) der erste Tag. Sie reist durch den Save.
        const geburt = "geburt" in opts ? opts.geburt : entry.werk ? Math.floor(this._weltTag()) : null;
        if (Number.isInteger(geburt) && geburt > 0) entry.geburt = geburt;
        // ebenso die Nässe-Dosis der Welt bei seinem Akt (`_werkAlter`: die Nässe zählt ab hier)
        const geburtNass =
            "geburtNass" in opts ? +opts.geburtNass : entry.werk ? +(this.state.worldMeta || {}).nassTage : 0;
        if (geburtNass > 0) entry.geburtNass = geburtNass;
        // Der Guss-Stempel reist am Eintrag (Snapshot + P2P): NUR ein non-leeres plain object, tief
        // JSON-kopiert, max 8 KiB (dieselbe Taille-Wand wie _carryUnknown — ein Riesenstempel wäre ein
        // Quota-DoS). _foundryFlattenFor liest ihn als Unikat-ov.
        const praegung = AnazhRealm._stempelVon(opts.studioOv);
        if (praegung) entry.studioOv = praegung;
        // DORF-IN-TERRAIN — der Fundament-Footprint reist am Eintrag (Snapshot + Restore):
        // die halben Ausdehnungen {ex,ez} und der Versatz seiner Mitte zum Haus-Ursprung {ox,oz}
        // (haus-lokal, Welle L — das Hof-Haus reicht 4 m vor seinen Ursprung; ein älterer Stand ohne
        // Versatz liegt mittig), klein und geklemmt; die Podest-TIEFE leitet der Konsument LIVE aus
        // dem Dichte-Feld ab (deterministisch, nie persistiert).
        if (opts.fundament && Number.isFinite(opts.fundament.ex) && Number.isFinite(opts.fundament.ez)) {
            entry.fundament = {
                ex: Math.max(0.5, Math.min(24, +opts.fundament.ex)),
                ez: Math.max(0.5, Math.min(24, +opts.fundament.ez)),
            };
            const fo = opts.fundament;
            if (Number.isFinite(fo.ox) && Number.isFinite(fo.oz) && (fo.ox || fo.oz)) {
                entry.fundament.ox = Math.max(-24, Math.min(24, +fo.ox));
                entry.fundament.oz = Math.max(-24, Math.min(24, +fo.oz));
            }
        }
        // TÜR-ZEILE des Settlement-Exports am Eintrag (Snapshot + Restore): Tür-Rect + Kern-Footprint W/D,
        // haus-lokal. Konsumenten: `_tickHausTueren` und die Liste der Bewohner (`_bewohnerHuellenDa`: das Haus eines Plans); die
        // Hülle des Hauses kommt NUR aus dem Gesetzbuch (EINE Hülle je Haus, `_hausHuelleSetzen`), nie aus dieser Zeile.
        if (opts.tuer && Number.isFinite(opts.tuer.w) && Number.isFinite(opts.tuer.W) && Number.isFinite(opts.tuer.D)) {
            try {
                entry.tuer = JSON.parse(JSON.stringify(opts.tuer));
            } catch (_e) {
                /* nicht-serialisierbar → keine Tür-Zeile (fail-closed) */
            }
        }
        // KAMIN-RAUCH (.105): Spitze haus-lokal → userData.rauchQuelle (Invariant: Rauch ⟺ chimney).
        if (
            opts.chimney &&
            Number.isFinite(opts.chimney.x) &&
            Number.isFinite(opts.chimney.y) &&
            Number.isFinite(opts.chimney.z)
        ) {
            const tip = { x: +opts.chimney.x, y: +opts.chimney.y, z: +opts.chimney.z };
            entry.chimney = tip; // Snapshot/Restore (tuer-Muster)
            entry.userData = entry.userData || {};
            entry.userData.rauchQuelle = tip;
        } else if (opts.chimney === null) entry.chimney = null;
        // KAMIN-RAUCH (.108): das Solo-Haus (nicht Settlement-Slot) kennt seine Spitze, wenn sein Haus steht — sie reist mit der
        // Hülle aus dem Foundry-Worker (`__huelle.kamin`, gesetzt in `_hausHuelleSetzen`). Bis B3c baute der Wirt dafür das GANZE
        // Haus im Haupt-Faden (`chimneyTipFromParams` → `massBau`, beim ersten Haus mit den Karten des Labors): die Portal-
        // Vorschau hielt den kalten Boot vor dem ersten Weltbild 1,6–1,9 s (Radeon), jedes Haus der KI 150–160 ms.
        // AUTONOM: was die Welt ohne Wort setzt (die Vorschau am Tor) — der Kennwert der Leistung zählt seine Geburt (`_feldWerkUhr`)
        if (opts.autonomous === true) [(entry.autonomous = true), this._feldWerkUhr("gebaut")];
        // DIE WELT IST EINE FUNKTION (speicher.K3, Gebot 7): was Saat und Gesetz setzen (`opts.ausGesetz`: Wurf des Felds, Streu,
        // Ort), rechnet jeder Boot neu — der Stand trägt es nie, nur die Tat an ihm (`harvestArchitecture`); die Marke reist nie.
        if (opts.ausGesetz === true) entry._ausGesetz = true;
        // Affordances EINMAL beim Spawn berechnen (nicht pro Frame); Welt-Reaktionen lesen entry.affordances.
        // Bauplan-Edits wirken nur auf NEUE Spawns (Snapshot wie precisionCap).
        const bp = this.state.blueprints && this.state.blueprints[type];
        if (bp) {
            // EINMAL je Spawn: Urteil und Stärke lesen dieselben Tags; in einem Gang der Pflanz-Schlange EINMAL je Bauplan
            // (`_bauplanSubstanz`). W10 ext. Politur — die Affordance-Stärke wird wie das Profil EINMAL beim Spawn eingefroren
            // (Substanz-Schnappschuss); der Eintrag trägt eigene Objekte.
            const sub = this._bauplanSubstanz(bp);
            entry.affordances = Object.assign({}, sub.aff);
            entry.affordanceStrength = Object.assign({}, sub.staerke);
            // ein freier Bauplan (Kiste, Fass, ein Trümmer des Einsturzes) ist ein Starrkörper des Lösers (physik.K3); er liegt,
            // wie der Stand oder der Bruch ihn legt: die Drehung (Quaternion [w, x, y, z]) und der Schlaf
            if (bp.frei === true) {
                if (Array.isArray(opts.drehung) && opts.drehung.length === 4) entry.drehung = opts.drehung.map(Number);
                if (opts.ruht === true) entry.ruht = true;
            }
            // WER DEM LÖSER GEHORCHT, DEN URTEILT DIE STATIK NICHT: erst der Plan ohne Körper des Lösers steht unter der EINEN
            // Statik der Welt (er steht, stürzt, rollt, fängt Regen). Bis same.physik.reaktion#2 urteilte sie über jeden Trümmer
            // (Lastpfad, Rollen, die Mulde des Gefäßes), und der Löser warf das Urteil im selben Zug weg (`_werkGesetzAus`):
            // 0,53 ms je Geburt, 208 Scherben einer Welle 110 ms
            if (!this._freiKoerperSetzen(entry, bp)) this._werkGesetzSetzen(entry, bp);
            // Gewachsene Bäume tragen Species + VariantIndex am Eintrag → `_tickArchitectureLOD` wechselt die
            // Stufe per Distanz ohne Identitätsverlust. Der Wald reicht `_lodSpecies` + `_lodVariantIndex`
            // EXPLIZIT herein, ohne Varianten-Geometrie eager zu bauen; `_rebuildArchitectureMesh` wählt die
            // Quelle (Studio; grown nur lazy ohne Studio). Nicht-Bäume unberührt.
            if (typeof opts._lodSpecies === "string" && Number.isFinite(opts._lodVariantIndex)) {
                entry._lodSpecies = opts._lodSpecies;
                entry._lodVariantIndex = opts._lodVariantIndex;
                entry._lodLevel = Number.isFinite(opts._lodLevel) ? opts._lodLevel : 0;
                // die Schicht des Bestands (phyto-core `forestSchicht`: Zwischen- und Unterstand < 1) — eine Größe, keine Prägung
                if (opts._schicht > 0 && opts._schicht < 1) entry._schicht = opts._schicht;
                // die Herkunft aus dem Wald-Plan (`_waldDartSetzen`): der Bestand folgt seinem Plan (`_waldNachwuchs`)
                if (opts._waldDart === true) entry._waldDart = true;
            } else if (bp._isGrown && typeof bp._grownSpecies === "string" && Number.isFinite(bp._variantIndex)) {
                entry._lodSpecies = bp._grownSpecies;
                entry._lodVariantIndex = bp._variantIndex;
                entry._lodLevel = Number.isFinite(bp._lodLevel) ? bp._lodLevel : 0;
                // Jeder grown-Baum ist ein echtes Welt-Ding → seine Cell wird „promoted" markiert; die Scatter-Bitmask
                // schützt den Slot vor späterer Deko (sonst setzte die GPU-Aktivierung eine zweite Instanz).
                // DER WURF DES FELDS SETZT KEINE MARKE (Heilung 2, w28-preis-ort): er ist eine Funktion des Samens, die Streu auch —
                // die Marke kam, sobald er aus der Pflanz-Schlange trat, und die Streu las sie, wann immer ihre Region baute: wer
                // zuerst kam, stand. Am Kopf 5f7c0bf1 kehrte die Streu der Wiese anders wieder (gate:takt T18: eine Birke weg, drei
                // Bäume neu, alle in Baum-Zellen eines Haselbuschs des Felds; Radeon rand-ost 5,46 % gegen main 1,30 %). Die Marke
                // tragen die Promotion (`_promoteScatterCell`, vor ihrem Spawn) und, was bleibt (Tat, Werk, Ort).
                if (this._scatterMarkCellPromoted && entry.feldWurf !== true) {
                    this._scatterMarkCellPromoted(position.x, position.z, "tree");
                }
                if (this._scatterRegisterCell) {
                    this._scatterRegisterCell(position.x, position.z, "tree", bp._grownSpecies, bp._variantIndex);
                }
            }
        }
        // DER PLATZ (Leben-Schau 2): wählt die Welt den Ort (dieselbe Weiche wie die Spieler-Klemme), steht ein Wagen auf
        // fahrbarem Grund; ein präziser Ort bleibt bit-treu. DER STAND (W5): er parkt auf der Ebene seiner vier Räder.
        // … nie näher als bestellt (`opts.bestellt`, `AnazhRealm._werkNieNaeher`: die Suche liest ihn am Eintrag, solange sie sucht)
        entry._bestellt = _playerClamp && opts.bestellt ? opts.bestellt : null;
        const platz = !_playerClamp || this._fahrPlatzSuche(entry);
        delete entry._bestellt;
        if (!platz) return nein("platz");
        this._fahrzeugStand(entry);
        this.state.architectures.push(entry);
        this._blockerEintritt(entry);
        if (entry._fahrAchseX) this._wagenGrund(entry); // der Halm weicht dem stehenden Wagen

        this._cullWecken(entry, "ein");
        this._weltRegt(); // die Bau-Menge regt sich: die Stand-Wache weckt die Fege-Takte
        // DER BESTAND DER KRONEN-KARTE: ein Wald-Baum trägt seine Krone ein, wo er als Eintrag entsteht — Pflanzung,
        // Promotion und der Reload des Zweit-Boots gehen alle hier durch (`removeArchitecture` nimmt sie heraus).
        const _krone = this._kronenRadiusFuer(type, entry.scale);
        if (_krone) this._kronenStreuNeu("a:" + entry.id, entry.position.x, entry.position.z, _krone, entry);
        // Blocker-AABBs je Architektur cachen: solide Parts (dichte ≥ 0.3) ergeben `entry.blockerAABBs` für
        // den Cell-Stempel. Kein Type-Whitelist — die Substanz entscheidet (Stamm stempelt, Laub nicht).
        this._populateBlockerAABBs(entry);
        // DER GRUND DES HAUSES (S4) ist Plan-Datum: ein Haus ohne Ort legt ihn beim Setzen, vor dem Bau der Chunks um ihn
        this._hausGrundSetzen(entry);
        // DIE EINE RÄUMUNG an der Wurzel jedes Baus mit Grundriss (Haus, Lichtung, jeder Bau mit Boxen): was die Natur dort
        // schon geworfen hat, weicht (`_grundrissRaeumen`, sie baut das Gitter neu) — Dorf, Genesis-Platz, Tore, Spieler, KI
        // und Probe gleich. Nach den Boxen: sie sind der Grundriss eines Baus ohne Haus-Zeile (K52).
        // (`opts.grundErbe`: der Kasten, den sein Vorgänger am Ort hielt — der Rest eines Einsturzes räumt ihn kein zweites Mal)
        if (this._grundrissVon(entry)) this._grundrissRaeumen(entry, opts.grundErbe || null);
        // Voxel-Chunks im Footprint dirty markieren → das Cell-Feld wird mit dem Architektur-Stempel neu
        // gebaut (Damm-Cells SOLID, Wasser-Cells im Stempel überschrieben). Eine Pflanze stempelt nicht
        // (`_stempelSpanne`): ihr Bau lässt die Zellen und den Automaten in Ruhe.
        const stempel = entry.blockerAABBs ? entry.blockerAABBs.filter((a) => !a.stempelfrei) : [];
        if (!opts.silent && stempel.length) {
            const { span: _fpSpan } = this._voxelChunkConfig();
            const footprintKeys = new Set();
            const fussabdruecke = [];
            for (const aabb of stempel) {
                const cxw = (aabb.minX + aabb.maxX) * 0.5;
                const czw = (aabb.minZ + aabb.maxZ) * 0.5;
                const r = Math.max(aabb.maxX - aabb.minX, aabb.maxZ - aabb.minZ) * 0.5;
                fussabdruecke.push({ cx: cxw, cz: czw, r });
                // `skirt=0`: nur die Chunks unter der Architektur-AABB neu bauen, keine Skirt-Nachbarn (Density
                // unverändert → keine Naht-Inkonsistenz) — ~89 % weniger dirty-Chunks, kein Bau-Klick-Spike.
                this._remeshVoxelChunksAround(cxw, czw, r, 0);
                // V18.1 — die Footprint-Chunk-Keys sammeln (gleiches Raster wie
                // `_remeshVoxelChunksAround` mit skirt=0) für den Wasser-Sync unten.
                const minCX = Math.floor((cxw - r) / _fpSpan);
                const maxCX = Math.floor((cxw + r) / _fpSpan);
                const minCZ = Math.floor((czw - r) / _fpSpan);
                const maxCZ = Math.floor((czw + r) / _fpSpan);
                for (let fcx = minCX; fcx <= maxCX; fcx++)
                    for (let fcz = minCZ; fcz <= maxCZ; fcz++) footprintKeys.add(`${fcx},${fcz}`);
            }
            // Verdrängt die Architektur WASSER, muss ihr Footprint SYNCHRON neu meshen: ferne Chunks baut
            // `_rebuildVoxelChunk` async (Worker) → das Wasser stünde sichtbar IN der Struktur, bis der Rebuild
            // kommt. Nur wasser-tragende, schon gestreamte Footprint-Chunks (bounded); ohne Chunk-Map nichts.
            for (const key of this.state.voxelChunks ? footprintKeys : []) {
                const fe = this.state.voxelChunks.get(key);
                if (!fe || !fe.waterCells) continue;
                const comma = key.indexOf(",");
                const fcx = parseInt(key.slice(0, comma), 10);
                const fcz = parseInt(key.slice(comma + 1), 10);
                this._rebuildVoxelChunk(fcx, fcz, null, { forceSync: "fussabdruck" });
                if (this.state.dirtyVoxelChunks) this.state.dirtyVoxelChunks.delete(key);
            }
            // Mutiert eine solide Architektur die Cell-Klassifikation (Wasser strömt um den Damm), antwortet die
            // Welt mit einem kurzen Strömungs-Hauch — nur wo Wasser ist. KEIN Journal-Eintrag je Spawn (Journal-Idempotenz).
            this._playWaterReactionPing(fussabdruecke);
            // V18.129 — eine solide Architektur kann ein DAMM sein: das Wasser staut sich auf. DER AUTOMAT WACHT NUR, WO DIE
            // WELT ABWEICHT (Schau-2 wasser-wahrheit, die Lehre W-W1 der Welle L): nur ein Stempel, der eine Wasser-Zelle
            // überschreibt, ist ein Damm — und er wacht dort, wo der Stempel in die Zellen kommt (`_stampArchitectureSolidCellsInto`,
            // im Neubau des Fußabdrucks oben), nie hier. Bis V18.537 weckte JEDER Bau den Automaten im weiten Stau-Radius —
            // sechs Eichen am Ufer des Flusses −872/−1127 weckten 15 Chunks, der Automat rechnete den fließenden Fluss in
            // ganzen Zellen nach, der Quellen-Pin füllte das Tal: nach 20 s standen 6 von 6 Stämmen 1,9–3,8 m unter Wasser.
        }
        // Das Mesh entsteht sofort nur in der Mesh-Zone des LEBENDEN AUGES (erleben.bild.kamera S1, `_daseinAuge`: unter einem Rig der
        // Leib, in der freien Sicht die Kamera — wo der Cull misst); sonst bleibt der Eintrag „cold" (nur Daten), und der Cull baut
        // ihn, sobald das Auge naht. Bis hier maß es am Leib: erwachte ein Ort vor der freien Kamera, baute es die Häuser am Spieler.
        const playerPos = this._daseinAuge();
        const inRange =
            !playerPos ||
            Math.hypot(entry.position.x - playerPos.x, entry.position.z - playerPos.z) <=
                this.state.architectureCullingRadius;
        if (inRange) this._rebuildArchitectureMesh(entry);
        this.log(
            `Struktur gebaut: ${type} bei (${entry.position.x.toFixed(1)}, ${entry.position.z.toFixed(1)})${scale !== 1 ? ` ×${scale.toFixed(2)}` : ""}${inRange ? "" : " (cold)"}`,
            "DEBUG"
        );
        // Welt-Effekte (awe/hope-Boost, Singing) antworten auf SPIELER-Gesten, nicht auf die eigene Saat:
        // Worldgen (populateChunkVegetation) setzt `silent`. Proximity-Boosts (tickPlayerBoosts) wirken
        // unabhängig davon beim Näherkommen.
        if (!opts.silent) {
            this._applyCompoundWorldEffects(type);
        }
        return entry;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_siedlung_satz]);

// ===== ATLAS · Siedlung/satz — Außen-Konstanten =====
// DER BAU-SATZ (Welle 6, `_bauSatzArt`): die Studio-Arten (Rezept-`kind`), deren gesetzte Gestalt im Satz ihres Stoffs
// zeichnet — je Art der Name des Satzes (die Täter-Klasse der Band-Linse, spec/profiband/haushalt.json: `bauSatz` →
// bau, `formationenSatz` → formationen). Ein gesetzter Bau wandert nie (die Tür-Flügel reisen einzeln), und seine
// Gestalt kehrt selten wieder (das Haus trägt seine Parzelle als Prägung, der Fels 16 Gestalten): die Instanz-Gruppe
// zog je Gestalt einen Befehl je Pass. Baum und Strauch (die Dither-Blende je Instanz, viele Wiederkehrer), Tor und
// Fahrzeug (Flügel, Fahrt) zeichnen als Instanz-Gruppe. Die AUSSTATTUNG (Feuerstelle · Marktstand · Brunnen, seit der
// Welle 5 Studio-Gestalt aus fachwerk) ist gesetzter Bau, der zeichnet UND wirft: eine Instanz-Gruppe dieser Art kann
// ihre Instanzen nicht je Pass wählen (die Wahl teilt den Instanz-Puffer, `_instanzWahlArt`) — 170 Feuerstellen warfen
// je Kaskade alle (37 400 Dreiecke an der Mess-Wiese); im Satz wählt jeder Pass seine Zellen nach dem EINEN Gesetz.
AnazhRealm.BAU_SATZ = Object.freeze({
    haus: "bauSatz",
    ausstattung: "bauSatz",
    // K43: das Tor zeichnet im Bau-Satz seines Stoffs (die Flügel der Stufe 0 wandern und bleiben draußen, `leaf.tuer`); sein
    // Wurf-Zwilling (die NUR-WURF-Stufe 3) liegt im Wurf-Satz — EIN Befehl je Kaskade für alle Werfer.
    gate: "bauSatz",
    rock: "formationenSatz",
    boulder: "formationenSatz",
    scree: "formationenSatz",
    crystal: "formationenSatz",
    columns: "formationenSatz",
});
// Die Attribute eines Bau-Satz-Bereichs: dazu DIE REGLER JE ECKE (K43-2, der EINE Satz-Stoff `_satzStoff`) — `aRegler` =
// Rauheit · Metall · Deckkraft (snorm8x4), `aGlut` = Emissiv × Glut-Stärke (float16x4), beide je Bereich aus dem Stoff seiner
// Gruppe (`budgetRegler`). Befund (Radeon, Genesis, 14.10.): 22 Tor-Stoffe der Stufe 1 unterschieden sich nur in diesen
// Zahlen (die Glut-Stärke je Rezept, Rauheit und Metall nach `metal`) — 24 Satz-Befehle im Hauptbild für sieben Bauten.
// DIE VERTEX-FORM (K44, wie der Boden-Satz): die Normale snorm8x4, die Farbe float16x4 — die Regler kosten so keinen Byte
// (60 → 48 B je Vertex; gemessen Genesis Radeon: Bau-Sätze 12,3 MB Inhalt bei 60 B).
// DAS STÜCK des Bau-Satzes (`_tickBauSatz`, `_satzAltern`): so viele Ecken legt eine Rate je Schritt unter der EINEN Frist der
// Bau-Arbeit (ein Bereich darüber tritt in Raten ein; ist die Frist leer, geht der Takt EIN Stück) — gemessen Messort stadt:
// Radeon 890M ~0,1 µs, GTX 1060 ~0,6 µs je Ecke; bis w25-stadt-takt-2 der Deckel je Takt (BAU_SATZ_ECKEN_JE_TAKT, 8 192).
AnazhRealm.BAU_SATZ_STUECK = 2048;
// DAS BUDGET DES ALTERNS je Takt (`_tickWerkAlter`, Hülle 22): Netze neu · Instanzen umgehängt — der Rest altert in den nächsten Takten
AnazhRealm.WERK_ALTER_NETZE = 2;
AnazhRealm.WERK_ALTER_INSTANZEN = 16;
// DAS BAND DES WILLENS (erleben.schoepfen.hebel S1, `_willeBis`): vom Akt bis das Werk im Bild steht — Nielsen 1993, „Response
// Times: The 3 Important Limits“: 0,1 s gilt als unmittelbar, bis 1,0 s bleibt der Gedankenfluss, ab 10 s geht die Aufmerksamkeit.
// Eine Rate des Willens legt bis 1,0 s nach dem Akt ganz; nach 10 s ist der Akt vergangen (seine Raten gehen wie jede andere).
AnazhRealm.WILLE_BILD_MS = 1000;
AnazhRealm.WILLE_VERGEHT_MS = 10000;
// DIE RUHE DER WERKBANK (w28-heap-deckel, `_satzWerkRuhe`): so lange (ms) legt kein Block eine Ecke, dann fällt die Werkbank.
AnazhRealm.SATZ_WERK_RUHE_MS = 2000;
AnazhRealm.BAU_SATZ_ATTR = Object.freeze([
    Object.freeze(["position", 3]),
    // die vierte Stelle: der Schaden des Stands je Haus (B12, samen-core `standSchaden`, `_satzBlockEcken`)
    Object.freeze(["normal", 3, "snorm8", "aStand"]),
    // die vierte Stelle von Farbe und Glut: die Lage der Ecke in ihrer Wand (w28-haus-stoff, `aLage` der Lieferung: Felder
    // quer · Felder hoch, fachwerk `_wandLage`) — das Gefüge der fernen Fachwerk-Wand steht am Haus, nicht am Raster der Welt
    Object.freeze(["color", 3, "half", "aLageU"]),
    Object.freeze(["aLodLevel", 1]),
    Object.freeze(["aH0", 1]),
    Object.freeze(["aH0L", 1]),
    // die vierte Stelle: der Verband der Ecke (w28-haus-stoff, `_satzBlockEcken`: die Nummer der Zeile / 127)
    Object.freeze(["aRegler", 3, "snorm8", "aVerband"]),
    Object.freeze(["aGlut", 3, "half", "aLageV"]),
]);
// Die Attribute eines Stein-Satz-Bereichs (w4-genesis-tore): Lage · Normale · Farbe · Regler · Glut und das uv der Ecken — die Lage
// im Verband des Stein-Gesetzes (porta STEIN_GESETZ, `_steinStoff`: u = Stein + Weg, v = seine Länge). Die drei Stempel der Blende
// fehlen: ein Bau steht auf dem Null-Stempel, der Stein-Stoff blendet nie (`_foundryTreeMaterial`) — mit ihnen trüge der Satz 9
// Vertex-Puffer (WebGPU 8, das Gerät sagte das Programm ab). Das uv in 32 Bit: die Nummer des Steins reicht bis 4096, die Fuge liest
// ihren Bruchteil (16 Bit trügen dort 4 Einheiten). Jede Bau-Satz-Form außer dem Wurf trägt die Regler je Ecke.
AnazhRealm.BAU_STEIN_ATTR = Object.freeze([
    ...AnazhRealm.BAU_SATZ_ATTR.filter(([n]) => n !== "aLodLevel" && n !== "aH0" && n !== "aH0L"),
    Object.freeze(["uv", 2]),
]);
// Die Attribute eines Wurf-Satz-Bereichs (`bauWurf`, S3): was der EINE Schatten-Stoff liest — Welt-Lage, die Atlas-Lage
// (uv; die Stufe 3 trägt 0), die Deckung (aDeckt 1) und die Stufen-Stempel der Dither-Blende (Haus 0 = ungemaskt).
AnazhRealm.BAU_WURF_ATTR = Object.freeze([
    Object.freeze(["position", 3]),
    Object.freeze(["uv", 2]),
    Object.freeze(["aDeckt", 1]),
    Object.freeze(["aLodLevel", 1]),
    Object.freeze(["aH0", 1]),
    Object.freeze(["aH0L", 1]),
]);
// … und mit den Ecken des Jahrs (w28-baum-programm): der Wurf-Stoff liest das Jahr je Ecke (`_jahrLage`, `JAHR_ARTEN`), jeder Bau
// trägt die stehende Ecke (`JAHR_STEHT`) — die Mitte eine Lage wie die Ecke (`_satzBlockEcken`), der Typ wie geliefert; 8 Vertex-
// Puffer (WebGPU `maxVertexBuffers` 8), 16 B je Ecke mehr (Genesis 8 192 Ecken im Wurf-Satz: 128 KB).
AnazhRealm.BAU_WURF_JAHR_ATTR = Object.freeze([
    ...AnazhRealm.BAU_WURF_ATTR,
    Object.freeze(["aCenter", 3]),
    Object.freeze(["aType", 1]),
]);
AnazhRealm.KIND_SUBSTANCE = Object.freeze({
    geraet_schwert: {
        etikett: ["substanz.schwert"],
        parts: [
            {
                shape: "octahedron",
                material: "eisen",
                color: 10133670,
                position: { x: 0, y: 0.13, z: 0 },
                size: { x: 0.26, y: 0.26, z: 0.26 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "cylinder",
                material: "leder",
                color: 4863270,
                position: { x: 0, y: 0.43000000000000005, z: 0 },
                size: { x: 0.07, y: 0.34, z: 0.07 },
                segments: 8,
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "octahedron",
                material: "eisen",
                color: 10133670,
                position: { x: 0, y: 0.6400000000000001, z: 0 },
                size: { x: 0.46, y: 0.1, z: 0.16 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "bladeProfile",
                material: "eisen",
                color: 13094098,
                position: { x: 0, y: 1.405, z: 0 },
                size: { x: 0.2, y: 1.45, z: 0.06 },
                tipWidth: 0.34,
                fuller: 0.5,
                heightSegments: 16,
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
        ],
    },
    geraet_spitzhacke: {
        etikett: ["substanz.spitzhacke"],
        parts: [
            {
                shape: "cylinder",
                material: "holz",
                holz: "esche:geoelt",
                position: { x: 0, y: 0.6867654114030302, z: 0 },
                size: { x: 0.1, y: 1.3735308228060603, z: 0.1 },
                segments: 6,
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "pickHead",
                material: "eisen",
                color: 12173254,
                position: { x: 0, y: 1.4314084202637896, z: 0 },
                size: { x: 0.47407894089054187, y: 0.1929253248590976, z: 0.14 },
                curve: 0.21169302093330772,
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
        ],
    },
    fahrzeug_wagen: {
        etikett: ["substanz.wagen"],
        parts: [
            {
                shape: "box",
                material: "holz",
                position: { x: 0, y: 0.85, z: 0 },
                size: { x: 1.2852911676524672, y: 0.35, z: 2.076239578515524 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "spokeWheel",
                material: "eisen",
                spokes: 8,
                position: { x: -0.8540178782735021, y: 0.36, z: 0.8 },
                size: { x: 0.8451017794599757, y: 0.14, z: 0.8451017794599757 },
                rotation: { x: 0, y: 0, z: 1.5707963 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "spokeWheel",
                material: "eisen",
                spokes: 8,
                position: { x: 0.8540178782735021, y: 0.36, z: 0.8 },
                size: { x: 0.8451017794599757, y: 0.14, z: 0.8451017794599757 },
                rotation: { x: 0, y: 0, z: 1.5707963 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "spokeWheel",
                material: "eisen",
                spokes: 8,
                position: { x: -0.8540178782735021, y: 0.36, z: -0.8 },
                size: { x: 0.8451017794599757, y: 0.14, z: 0.8451017794599757 },
                rotation: { x: 0, y: 0, z: 1.5707963 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "spokeWheel",
                material: "eisen",
                spokes: 8,
                position: { x: 0.8540178782735021, y: 0.36, z: -0.8 },
                size: { x: 0.8451017794599757, y: 0.14, z: 0.8451017794599757 },
                rotation: { x: 0, y: 0, z: 1.5707963 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                position: { x: -0.7235429246483838, y: 1.22, z: 0 },
                size: { x: 0.0988685513578821, y: 0.4, z: 1.927936751478701 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 0.7235429246483838, y: 1.22, z: 0 },
                size: { x: 0.0988685513578821, y: 0.4, z: 1.927936751478701 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 0, y: 1.22, z: 0.97 },
                size: { x: 1.2852911676524672, y: 0.4, z: 0.0988685513578821 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 0, y: 1.22, z: -0.97 },
                size: { x: 1.2852911676524672, y: 0.4, z: 0.0988685513578821 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                holz: "eiche:umbra",
                position: { x: -0.7116815652279184, y: 1.32, z: 0.92 },
                size: { x: 0.12852911676524673, y: 0.62, z: 0.12852911676524673 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                holz: "eiche:umbra",
                position: { x: 0.7116815652279184, y: 1.32, z: 0.92 },
                size: { x: 0.12852911676524673, y: 0.62, z: 0.12852911676524673 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                holz: "eiche:umbra",
                position: { x: -0.7116815652279184, y: 1.32, z: -0.92 },
                size: { x: 0.12852911676524673, y: 0.62, z: 0.12852911676524673 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                holz: "eiche:umbra",
                position: { x: 0.7116815652279184, y: 1.32, z: -0.92 },
                size: { x: 0.12852911676524673, y: 0.62, z: 0.12852911676524673 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            // die Achsstöcke tragen das Bett (als Latten von 0,13 m ließen sie es 0,25 m schweben — die Statik ließ es stürzen)
            {
                shape: "box",
                material: "holz",
                holz: "eiche:umbra",
                position: { x: 0, y: 0.49, z: 0.8 },
                size: { x: 1.5818968217261136, y: 0.38, z: 0.14830282703682313 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                holz: "eiche:umbra",
                position: { x: 0, y: 0.49, z: -0.8 },
                size: { x: 1.5818968217261136, y: 0.38, z: 0.14830282703682313 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                holz: "eiche:umbra",
                position: { x: 0, y: 0.62, z: 1.95 },
                size: { x: 0.12852911676524673, y: 0.13, z: 1.7796339244418777 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                holz: "eiche:umbra",
                position: { x: 0, y: 0.62, z: 2.78 },
                size: { x: 0.9392512378998799, y: 0.11, z: 0.10875540649367031 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
        ],
        connections: [
            { type: "sitz", partA: 0, partB: -1 },
            { type: "hafting", partA: 1, partB: 0 },
            { type: "hafting", partA: 2, partB: 0 },
            { type: "hafting", partA: 3, partB: 0 },
            { type: "hafting", partA: 4, partB: 0 },
        ],
    },
    tor_basis: {
        etikett: ["substanz.torbogen"],
        parts: [
            {
                shape: "box",
                material: "stein",
                position: { x: -1.7, y: 1.7, z: 0 },
                size: { x: 0.6, y: 3.4, z: 0.7 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "stein",
                position: { x: 1.7, y: 1.7, z: 0 },
                size: { x: 0.6, y: 3.4, z: 0.7 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 3.65, z: 0 },
                size: { x: 4.2, y: 0.5, z: 0.7 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 0.1, z: 0 },
                size: { x: 4.4, y: 0.2, z: 1.2 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
        ],
    },
    haus_basis: {
        etikett: ["substanz.haus"],
        parts: [
            {
                shape: "box",
                material: "holz",
                position: { x: -1.925, y: 1.55, z: -2.55 },
                size: { x: 2.55, y: 3.1, z: 0.3 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 1.925, y: 1.55, z: -2.55 },
                size: { x: 2.55, y: 3.1, z: 0.3 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 1.55, z: 2.55 },
                size: { x: 6.4, y: 3.1, z: 0.3 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                position: { x: -3.05, y: 1.55, z: 0 },
                size: { x: 0.3, y: 3.1, z: 4.8 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 3.05, y: 1.55, z: 0 },
                size: { x: 0.3, y: 3.1, z: 4.8 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 0, y: 3.25, z: 0 },
                size: { x: 6.6, y: 0.3, z: 5.6 },
                opChain: [{ tool: "hände", op: "hand_knap", cap: 0.4, at: 0 }],
            },
        ],
    },
});
for (const z of Object.values(AnazhRealm.KIND_SUBSTANCE)) AnazhRealm._etikett(z); // der Name liest seinen Schlüssel
// DIE WÜRFE DES FELDS (K10-6) — die Arten, die das Affinitäts-Feld wirft (`_vegetationSampleSpawn`: der Sieger der Affinität
// je Sample): die Baumarten, der Fels und die Geode. Was das Feld wirft, trägt die Marke des Wurfs (`feldWurf`,
// `_enqueueVegetationSpawn`) und weicht dem Bau wie die Natur (`_weichtDemBau`): es sperrt keinem Ort den Grund (`_bauFrei`),
// und der Grundriss eines Baus und der Weg eines Dorfs räumen es (`_naturRaeumen`); dieselbe Art aus dem Satz, dem Bau-Modus
// oder der KI ist Bau. EIN FEUER OHNE MENSCHEN WIRFT DAS FELD NICHT (landmarken-geologie): die Feuerstelle (`glutbrunnen`, die
// Gestalt des Fachwerks) setzt nur der Mensch — Satz, Bau-Modus, KI; bis hier warf sie das Glut-Feld als Sieger der Affinität,
// 37 an der Ankunft, 66 an der Mess-Wiese, 101 am Dorf je 0,2 km² („Lagerfeuer bedecken die Karte"). Die Felsbögen und -türme
// wirft die Saat je Chunk nach dem Gesetz des Orts (`_landmarkeChunk`, gelaende-core `landmarke`).
AnazhRealm.FELD_WURF = Object.freeze([
    "baum_eiche",
    "baum_kiefer",
    "baum_birke",
    "baum_erle",
    "baum_buche",
    "baum_tanne",
    "baum_karst",
    "stein_block",
    "kristall_geode",
]);
AnazhRealm.STRUCTURE_CLEAR_MIN_FOOTPRINT = 3.0; // darunter = klein/intentional → nicht schieben
// DAS ALTER EINES WERKS (stoffe.K4, `_werkAlterOv`): τ die Tage, in denen der Regler `verwitterung` 63 % seines Wegs zu 1 geht;
// die Nässe des Orts (`_feuchteAt` 0..1) dehnt die Zeit von nassMin (trocken: das Tempo der Referenz) bis nassMin + 1 (am
// Wasser doppelt). Geeicht an der Staffel (stoffe.K4#2): nach 30 Tagen am trockenen Ort W 0,75 — Holz −35 % Sättigung.
// `regen`: die Tage, um die ein voller Regen-Tag (Regen-Stärke × Tag, `worldMeta.nassTage`) den Studio-Regler weiter altern lässt.
// `stufen`: das Raster der Stoff-Antwort der Bau-Teile (`_werkAlterFaerbe`) — ein Körper baut neu nur beim Sprung einer Stufe.
// DIE LAGEN DES ALTERS (`_alterLage`, die Exposition je Schicht der Stoff-Tafel): `lagen` ihre Namen (der Index ist der Code
// des Kerns). `frei`: Sockel und Gewicht der Oberseite (die freie Fläche trägt Licht und Regen, die oben liegende am meisten,
// die Unterseite den Sockel). `oben`: die Fläche unter dem Himmel, n_y von 0,3 (73°: ein steiles Dach trägt sie kaum) bis 0,9
// voll. `lauf`: der Regen-Lauf — senkrecht bis |n_y| < steil, voll ab `m` Metern Werk über der Ecke (anderthalb Geschosse: der
// Lauf eines Würfels am Boden bleibt kurz, der Fuß einer Hauswand trägt ihn ganz), im Lee `lee` des Schlagregens der Wetterseite.
// `art`: die Tafel des Gesetzes des Alters (`_alterGesetz`) je Art des Gefüges eines Studio-Stoffs (`_satzAlterStoff`; fachwerk
// `GEFUEGE_GESETZ.reihe`) — Holz, Hirnholz und Stroh (Lignin und Zellulose: sie vergrauen, wo der Regen sie wäscht, USDA Wood
// Handbook 2021 Kap. 16) altern als Holz, Putz, Lehmputz und die ferne Fachwerk-Wand (ihr Gefach trägt die Fläche) als Putz
// (der Grünbelag), Naturstein, Backstein und Deckung (Moos, Flechte, Algen) als Stein.
// `seh`: der Stoff der Welt je Seh-Klasse, wo der Studio-Stoff keine Art trägt (phyto-core `BUDGET_GESETZ.seh`) — das Matte
// eines gesetzten Baus altert wie Stein, sein Metall wie Eisen, Glas und Glut tragen keine Zeile.
AnazhRealm.WERK_ALTER = Object.freeze({
    tauTage: 40,
    nassMin: 1,
    regen: 1,
    stufen: 32,
    lagen: Object.freeze(["frei", "nord", "oben", "lauf", "regen"]),
    frei: Object.freeze([0.7, 0.3]),
    oben: Object.freeze([0.3, 0.9]),
    lauf: Object.freeze({ m: 6, lee: 0.35, steil: 0.5 }),
    art: Object.freeze({
        holz: "holz",
        hirnholz: "holz",
        stroh: "holz",
        putz: "putz",
        lehmputz: "putz",
        fachwerkwand: "putz",
        stein: "stein",
        ziegelstein: "stein",
        deckung: "stein",
    }),
    seh: Object.freeze({ stoff: "stein", metall: "eisen" }),
});
// DIE SPROSSE DES ALTERS (`_alterSprosse`, Karte 2 same.gedaechtnis.alter S1, plan/worte.json): das Soll wörtlich aus dem Buch — Δ Albedo
// ≥ 0,02 nach 30 d, Nord- und Wetterseite verschieden ΔE*ab ≥ 2,3 (CIE76; die Schwelle der Wahrnehmung, Mahy · Van Eycken · Oosterlinck
// 1994, Color Res. Appl. 19(2):105–121); `ecken`: so viele Ecken trägt eine Lage mindestens, ehe ihr Mittel urteilt (wie das Bild der Station);
// `stoffe`: der Umfang des Buchs („1 Werk, 3 Stoffe“) — so viele alternde Arten trägt ein Werk, das die Zeile misst
AnazhRealm.ALTER_SPROSSE = Object.freeze({
    leiter: "same.gedaechtnis.alter",
    albedo: 0.02,
    seiten: 2.3,
    ecken: 20,
    stoffe: 3,
});
