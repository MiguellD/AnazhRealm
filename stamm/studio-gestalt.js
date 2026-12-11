class AnazhRealm_studio_gestalt {
    // ===== ATLAS · Studio/gestalt — Foundry-Gestalt · Gruppen · Bibliothek · Bereitschaft =====
    // DER GEFÜHLTE BAUM DER GESTALT (K20): zeichnet das Studio einen Baum oder Strauch (Rezept-Art tree/shrub), wächst sein
    // gefühlter Leib aus DERSELBEN Gestalt wie das Bild — die Gestalt des Eintrags (`_foundryGestaltFor`, V synchron aus dem
    // Kern wie beim Fels), die Prägung des Bestellers (`_foundryGestaltOv`; den Solitär trägt der Kern), das
    // Skelett, wie der Worker es baut (`_growTreeBlueprintRich` mit `gestalt`, L0). Gemerkt je Art, Gestalt und Prägung (je
    // Art höchstens V+1 Gestalten). Rückgabe: die Teile · false = kein Studio-Baum (der Bauplan ist das Bild) · null = die
    // Gestalt wartet auf ihren Ort (`entry._huelleWartet`; `_foundryGestaltFor` setzt die Hülle, sobald sie steht).
    _baumGestaltTeile(entry) {
        if (!entry || typeof entry.type !== "string" || !this._foundryEnabled()) return false;
        const tc = typeof globalThis !== "undefined" ? globalThis.__terrainCore : null;
        const tab = tc && tc.PHYTO_PRESETS;
        if (!tab) return false;
        const preset = this._foundryPresetForEntry(entry);
        const rec = preset ? tab[preset] : null;
        if (!rec || rec.panel !== "plant") return false;
        // HOLZ IST HART (w28-strauch-gestalt, die EINE Regel jeder Pflanzen-Art, `HOLZ_IST_HART`): der Baum fühlt sich an seinem
        // Skelett aus Stamm und Ästen, Strauch und Gestrüpp am Horst ihrer Triebe (dünne Ruten tragen nicht), das Totholz an seinem
        // ganzen Skelett, eine Art ohne verholzte Triebe trägt keine Kollision (der Leib streift durch Farn, Blume, Gras und Schilf).
        // Eine Art ohne Zeile bricht.
        const holz = AnazhRealm.HOLZ_IST_HART[rec.kind];
        if (holz === undefined)
            return AnazhRealm._kernPflichtBruch("terrain:PHYTO_PRESETS." + preset + ".kind (" + rec.kind + ")");
        if (holz === null) return [];
        entry._huelleWartet = false; // die eigene Frage löst die Hülle nicht erneut aus
        entry._huelleG = null;
        const g = this._foundryGestaltFor(entry, preset, AnazhRealm._studioGestaltenKern(preset));
        if (!Number.isInteger(g)) {
            entry._huelleWartet = true;
            return null;
        }
        entry._huelleG = g;
        const ov = this._foundryGestaltOv(entry.studioOv);
        const k = preset + "|" + g + "|" + (ov ? JSON.stringify(ov) : "");
        if (!this._baumGestaltMerk) this._baumGestaltMerk = new Map();
        let teile = this._baumGestaltMerk.get(k);
        if (teile === undefined) {
            // DIE HÜLLE WÄCHST NACH DEM BILD (w4-ankunft-2): vor dem ersten Weltbild berührt kein Leib einen Baum — der Spieler
            // steht auf dem Platz, die Tiere kommen nach der Kontrolle — und das Bild liest die Hülle nicht (der Spiegel liest die
            // Gestalt `_huelleG`, die steht). Ihr Skelett (je Gestalt 15–30 ms im Haupt-Faden) wächst darum erst nach dem Bild,
            // nah zuerst (`_tickHuellenNach`); bis dahin trägt der Eintrag keine Hülle und steht offen in der Welt
            // (`_weltOffen().huellen`). swiftshader kalt bis zu den Termen des Bilds: `_baumGestaltTeile` 0,6–1,0 s.
            // DIE HÜLLE WARTET AUF IHREN LEIB (w14-ankunft-weg, FUND 06.11. `studio-gestalt.js:55`): auch nach dem Bild berührt
            // keiner einen Baum, bis ein Leib in seine Nähe tritt (`_huellenBedarf`) — wer nach dem Bild in die Ankunft tritt,
            // wartet mit den Wartenden, bis eine Kreatur lebt; danach wächst jede Hülle wie immer am Spawn.
            // DIE UHR DER SKELETTE (w19-gang-hitch, die Idee von w16-haenger auf main): im laufenden Spiel wächst je Takt höchstens
            // EIN neues Skelett (`weltTakt`); wer im selben Takt danach kommt, wartet in derselben Schlange (`_huellenNach`, nah
            // zuerst — `_tickHuellenNach` geht sie unter der EINEN Frist der Bau-Arbeit weiter). Bis hier wuchs jeder Rufer am Stück,
            // sobald eine Kreatur lebte (`_huellenBedarf` "alle"): die Pflanz-Schlange setzte je Takt bis zu 8 Würfe, jeder mit
            // eigener Gestalt ein Skelett (w16-haenger headless: zwei Skelette 95 + 62 ms in EINEM Takt). Ruhender Loop wächst sofort.
            // DIE HAND DES TAKTS GEHT DURCH (ankunft4): wen `_tickHuellenNach` eben aus der Schlange nahm (`_huellenHand`), der stellt
            // sich nicht hinter die Wartenden — bis hier stellte er sich zurück, solange irgendein anderer wartete und keine Kreatur
            // lebte: am Markt Daetert (4496, 7.12.) wartete eine Hasel 26 m vor dem Spieler über 40 min hinter 14 188 Bäumen außer
            // Bedarf, kein Skelett wuchs (`_baumGestaltMerk` 0), die Welt hielt `huellen 1` für immer offen.
            if (
                !this.state._weltbildDa ||
                (this._huellenNach &&
                    this._huellenNach.size &&
                    entry !== this._huellenHand &&
                    this._huellenBedarf() !== "alle") ||
                (this._skelettTakt === this.state.weltTakt && !this._loopRuht())
            ) {
                this._huelleWarte(entry);
                return null;
            }
            this._skelettTakt = this.state.weltTakt;
            // der Welt-Name, unter dem die Art ihre Rezept-Zeile trägt (wie `_foundryPresetForEntry` sie fand)
            const art = [entry._lodSpecies, entry.type, (entry.type.match(/^grown_(baum_[a-z]+)/) || [])[1]].find(
                (s) => typeof s === "string" && this._foundryPresetFor(s) === preset
            );
            teile = art ? this._growTreeBlueprintRich(art, null, { lod: 0, gestalt: { g, ov } }) : null;
            const sk = this._lastTreeSkeleton;
            this._lastTreeSkeleton = null;
            if (!Array.isArray(teile) || !teile.length)
                return AnazhRealm._kernPflichtBruch("terrain:skelettDerGestalt(" + k + ")");
            // DER HORST (w28-strauch-gestalt): EIN Zylinder um die Füße der Triebe (`skelett.horst`), so hoch wie sie stehen; durch
            // Ruten und Laub streift der Leib. Bis hier stieß er an jede Rute des Skeletts als Welt-Box: die schrägen Triebe des
            // Horsts (bis 1,25 rad) spannten an der Hasel eine Wand aus Luft von 1,68 × 1,52 m (am Laib 0,35 m), die den Spieler je
            // Takt 0,354 m hinausschob.
            if (holz === "horst") {
                const H = sk && sk.horst;
                if (!(H && H.r > 0 && H.h > 0))
                    return AnazhRealm._kernPflichtBruch("terrain:horstDerGestalt(" + k + ")");
                teile = [
                    {
                        shape: "cylinder",
                        material: "holz",
                        position: { x: 0, y: H.h / 2, z: 0 },
                        size: { x: 2 * H.r, y: H.h, z: 2 * H.r },
                        rotation: { y: 0, z: 0 },
                        segments: 6,
                    },
                ];
            }
            this._baumGestaltMerk.set(k, teile);
        }
        return teile;
    }
    // DIE HÜLLEN DER ANKUNFT (w4-ankunft-2): nach dem ersten Bild fühlt jeder Baum, dessen Hülle vor ihm wartete
    // (`_baumGestaltTeile`), seine Hülle — nah zuerst, je Takt höchstens EIN neues Skelett und bis zur EINEN Frist der Bau-Arbeit
    // (`_bauFrist`, w19-gang-hitch; bis hier eine eigene Uhr HUELLE_NACH_MS), die übrigen lesen
    // das Gedächtnis ihrer Gestalt; was den Bestand verließ, braucht keine. DER BEDARF IST DER LEIB (w14-ankunft-weg): eine
    // Hülle wächst, wenn ein Leib sie berühren kann — der Spieler, sobald er geht, an jedem Baum in `HUELLE_BEDARF_M` um ihn
    // (`_huellenBedarf`); lebt eine Kreatur, jeder Baum (sie streifen überall). Bis dahin stößt keiner an einen Baum, und wer
    // in die Ankunft tritt, wartet mit. Bis hier wuchsen alle mit dem Bild, im Fenster Weltbild→Kontrolle (Radeon
    // 124–296 ms, swiftshader 124–216 ms, `_baumGestaltTeile` dort 277–294 ms). → die Zahl der gefühlten Einträge.
    _tickHuellenNach() {
        const S = this._huellenNach;
        if (!S || !S.size || !this.state._weltbildDa) return 0;
        const bedarf = this._huellenBedarf();
        if (!bedarf) return 0;
        const neu0 = this._baumGestaltMerk ? this._baumGestaltMerk.size : 0;
        const frist = this._bauFrist("huellen");
        let n = 0;
        for (let e; (e = this._huellenNaechste(S, bedarf));) {
            this._huelleFort(e);
            this._huellenHand = e;
            try {
                if (e._blockerGen) this._populateBlockerAABBs(e);
            } finally {
                this._huellenHand = null;
            }
            // die Uhr der Skelette ging in diesem Takt schon (`_baumGestaltTeile` stellte ihn zurück): er bleibt vorn in der Reihe
            if (S.has(e)) break;
            n++;
            const neu = (this._baumGestaltMerk ? this._baumGestaltMerk.size : 0) > neu0;
            if (neu || performance.now() >= frist) break;
        }
        if (!S.size) this.log("Die Hüllen der Ankunft stehen: jeder Baum und Strauch fühlt seine Gestalt.", "INFO");
        return n;
    }
    // DER BEDARF DER HÜLLEN (w14-ankunft-weg): null = kein Leib regt sich · "alle" = eine Kreatur lebt · sonst der Kreis um den
    // Spieler { x, z, r2 }, sobald er waagrecht `HUELLE_LEIB_M` vom Ort ging, an dem er nach dem Bild zuerst stand.
    _huellenBedarf() {
        const st = this.state;
        if (st.creatures && st.creatures.length) return "alle";
        const pm = st.playerMesh;
        if (!pm || !st._weltbildDa) return null;
        const p = pm.position;
        const o = this._huellenOrt || (this._huellenOrt = { x: p.x, z: p.z });
        if (!this._huellenGeht && Math.hypot(p.x - o.x, p.z - o.z) < AnazhRealm.HUELLE_LEIB_M) return null;
        this._huellenGeht = true;
        return { x: p.x, z: p.z, r2: AnazhRealm.HUELLE_BEDARF_M ** 2 };
    }
    // DAS NETZ DER WARTENDEN HÜLLEN (ankunft4; Gebot 7: die Kosten folgen dem Kreis um den Leib, nie der Weltgröße): die Schlange
    // `_huellenNach` bleibt die EINE Menge (Leser: der Takt, die Tür des Abbaus `_bauVerlaesstTakte`, die Proben); ihr Netz legt jeden
    // Wartenden in seine Zelle von HUELLE_BEDARF_M Kante — der Kreis des Bedarfs liest höchstens 3 × 3 Zellen. Wer wartet oder geht,
    // geht durch `_huelleWarte`/`_huelleFort` (die Version `v` ist das schmutzige Zeichen der Zählung `_huellenOffen`); eine neue
    // Menge (ein Laden, eine Probe) baut ihr Netz beim ersten Leser neu. Bis hier zählte jeder Leser den Sack: am Markt Daetert
    // (4496, 7.12.) 14 189 Wartende, `_huellenOffen` 0,7–3,4 ms je Ruf und der Takt der Hüllen dieselbe Runde je Takt — Glied
    // `huellen` 3,64 ms je Bild bei stehender Welt. Band: Nystrom (Game Programming Patterns, 2014, „Dirty Flag“) — die Szene mit vier
    // bewegten Knoten rechnet zehn Welt-Transformationen, mit dem Zeichen vier: jede genau einmal, nur wenn sie sich änderte.
    _huellenNetz() {
        const S = this._huellenNach || (this._huellenNach = new Set());
        let N = this._huellenNetzWert;
        if (N && N.S === S) return N;
        N = this._huellenNetzWert = { S, zellen: new Map(), wo: new Map(), ohne: new Set(), v: 0, memo: null };
        for (const e of S) this._huellenNetzRein(N, e);
        return N;
    }
    _huellenNetzRein(N, e) {
        if (!e || !e.position) return void N.ohne.add(e);
        const C = AnazhRealm.HUELLE_BEDARF_M;
        const k = (Math.floor(e.position.x / C) + 32768) * 65536 + (Math.floor(e.position.z / C) + 32768);
        const Z = N.zellen.get(k);
        if (Z) Z.add(e);
        else N.zellen.set(k, new Set([e]));
        N.wo.set(e, k);
    }
    // ein Eintrag wartet auf seine Hülle (der EINE Weg hinein)
    _huelleWarte(e) {
        const N = this._huellenNetz();
        if (N.S.has(e)) return;
        N.S.add(e);
        this._huellenNetzRein(N, e);
        N.v++;
    }
    // ein Eintrag wartet nicht mehr (seine Hülle wächst, oder er verließ den Bestand) — der EINE Weg hinaus
    _huelleFort(e) {
        const S = this._huellenNach;
        if (!S || !S.has(e)) return;
        const N = this._huellenNetz();
        S.delete(e);
        N.ohne.delete(e);
        const k = N.wo.get(e);
        if (k !== undefined) {
            N.wo.delete(e);
            const Z = N.zellen.get(k);
            if (Z && Z.delete(e) && !Z.size) N.zellen.delete(k);
        }
        N.v++;
    }
    // je Wartendem in den Zellen um p mit Halbmesser r: `je(e, d²)` (ohne r: jede Zelle des Netzes)
    _huellenNetzUm(N, p, r, je) {
        const C = AnazhRealm.HUELLE_BEDARF_M;
        const zelle = (Z) => {
            for (const e of Z) je(e, (e.position.x - p.x) ** 2 + (e.position.z - p.z) ** 2);
        };
        if (r == null) return void N.zellen.forEach(zelle);
        for (let i = Math.floor((p.x - r) / C); i <= Math.floor((p.x + r) / C); i++)
            for (let j = Math.floor((p.z - r) / C); j <= Math.floor((p.z + r) / C); j++) {
                const Z = N.zellen.get((i + 32768) * 65536 + (j + 32768));
                if (Z) zelle(Z);
            }
    }
    // der nächste Wartende im Bedarf (ohne Ort: zuerst) — null, wenn keiner ihn trifft. Lebt eine Kreatur („alle“), fragt er zuerst
    // die Zellen um den Spieler und danach nur die Zellen, die näher liegen könnten als der Beste.
    _huellenNaechste(S, bedarf) {
        const N = this._huellenNetz();
        for (const e of N.ohne) return e;
        const pm = this.state.playerMesh;
        const p = bedarf === "alle" ? (pm ? pm.position : { x: 0, z: 0 }) : bedarf;
        let best = null;
        let bestD = bedarf === "alle" ? Infinity : bedarf.r2;
        const je = (e, d) => {
            if (d <= bestD) [best, bestD] = [e, d];
        };
        if (bedarf !== "alle") {
            this._huellenNetzUm(N, p, Math.sqrt(bedarf.r2), je);
            return best;
        }
        const C = AnazhRealm.HUELLE_BEDARF_M;
        this._huellenNetzUm(N, p, C, je);
        if (best && bestD <= C * C) return best; // (näher als eine Zellen-Kante: keine andere Zelle liegt näher)
        N.zellen.forEach((Z, k) => {
            // der kleinste Abstand der Zelle zum Spieler: liegt sie weiter als der Beste, fragt sie keiner
            const x0 = (Math.floor(k / 65536) - 32768) * C;
            const z0 = ((k % 65536) - 32768) * C;
            const dx = Math.max(x0 - p.x, 0, p.x - x0 - C);
            const dz = Math.max(z0 - p.z, 0, p.z - z0 - C);
            if (dx * dx + dz * dz <= bestD)
                for (const e of Z) je(e, (e.position.x - p.x) ** 2 + (e.position.z - p.z) ** 2);
        });
        return best;
    }
    // die offenen Hüllen im Bedarf (`_weltOffen().huellen`): was kein Leib fragt, baut niemand — die Welt steht ohne sie. Gemerkt,
    // bis ein Wartender kommt oder geht (`v`) oder der Kreis des Bedarfs wandert: die stehende Welt zählt nicht neu.
    _huellenOffen() {
        const S = this._huellenNach;
        if (!S || !S.size) return 0;
        const bedarf = this._huellenBedarf();
        if (!bedarf) return 0;
        if (bedarf === "alle") return S.size;
        const N = this._huellenNetz();
        const M = N.memo;
        if (M && M.v === N.v && M.x === bedarf.x && M.z === bedarf.z) return M.n;
        let n = N.ohne.size;
        this._huellenNetzUm(N, bedarf, Math.sqrt(bedarf.r2), (e, d) => {
            if (d <= bedarf.r2) n++;
        });
        N.memo = { v: N.v, x: bedarf.x, z: bedarf.z, n };
        this._huellenZaehlungen = (this._huellenZaehlungen | 0) + 1; // die Zählungen, die neu rechneten (`/akt`, Soll im Stand 0)
        return n;
    }
    // DER ZEUGE DER OFFENEN HÜLLEN (ankunft4, der Halter des Felds `huellen` im Alter des Offenen `_weltOffenAlter`): der nächste
    // Wartende im Bedarf beim Namen — Art, Abstand zum Spieler und worauf er wartet; null, wenn keiner offen ist
    _huellenZeuge() {
        const S = this._huellenNach;
        const bedarf = S && S.size ? this._huellenBedarf() : null;
        const e = bedarf ? this._huellenNaechste(S, bedarf) : null;
        if (!e) return null;
        const st = this.state;
        const p = st.playerMesh && st.playerMesh.position;
        const d = p && e.position ? `${Math.round(Math.hypot(e.position.x - p.x, e.position.z - p.z))} m` : "ohne Ort";
        const warum = !st._weltbildDa
            ? "das erste Weltbild"
            : this._skelettTakt === st.weltTakt && !this._loopRuht()
              ? "die Uhr der Skelette (eins je Takt)"
              : "den Takt der Hüllen (`_tickHuellenNach`, Frist huellen)";
        return `${(e.type && this._foundryPresetForEntry(e)) || e.type || "?"} in ${d} von ${S.size} Wartenden — wartet auf ${warum}`;
    }

    // Ein Wartender meldet seine Zusage (der Zug eines Körpers, das Buch, die Karte, der Wald-Plan) — nur, solange einer
    // sammelt (`_zusagenSammler`: die streuende Region, `_zusagenVon`); jeder andere Leser fragt wie bisher. Die Zusage trägt den
    // Rang ihres nächsten wartenden Lesers (`_foundryRang`/`_foundryNaeher` — derselbe Datensatz wie in der Pumpe): den Ort des
    // Wartenden (`_wartendOrt`: die Zelle, der Eintrag), ohne Ort 0 (die Region selbst, im Bild). Der Wecker fragt mit ihm das
    // Bild der Ankunft.
    _wartetAuf(zusage) {
        const s = this._zusagenSammler;
        if (!s || !zusage || typeof zusage.then !== "function") return;
        const wo = this._wartendOrt || 0;
        const rang = s.get(zusage);
        if (rang) this._foundryNaeher(rang, wo);
        else s.set(zusage, this._foundryRang(wo));
        this._zusagenN = (this._zusagenN | 0) + 1;
    }
    // DER WARTENDE SCHLÄFT AUF SEINER ZUSAGE (w4-b-streu, Lehre 25 — die EINE Regel für jeden, der auf die Welt wartet: die
    // Region der Streu, ihre Zelle im Stufen-Takt, der Eintrag in Cull und Rewarm). `frage` läuft mit dem Sammler `zusagen`
    // (eine Karte Zusage → Rang des Rufers, geleert) am Ort `wo`: jeder Haken, der eine Zusage nennt (`_wartetAuf`), legt sie
    // hinein. → was `frage` gab. Bis w4-b-streu fragte jeder Takt jeden Wartenden neu, ob sein Asset da ist — headless kalt bis
    // zum ersten Bild 57 540 Bereitschafts-Fragen der Bauten und 30 961 wartende Streu-Zellen, keine änderte etwas.
    _zusagenVon(wo, frage, zusagen) {
        const sammler = this._zusagenSammler;
        const ort = this._wartendOrt;
        zusagen.clear();
        this._zusagenSammler = zusagen;
        this._wartendOrt = wo || 0;
        try {
            return frage();
        } finally {
            this._zusagenSammler = sammler;
            this._wartendOrt = ort;
        }
    }
    // Der Schlaf auf den Zusagen `zusagen` (Karte oder Liste): `wer._schlaf` steht, bis JEDE kam — die letzte weckt (`wecke(wer)`)
    // — oder bis der Stand seines Wunschs wechselt (`stand`, `_wunschStand`; `_schlaeft` fragt ihn). Ohne Zusage schläft keiner
    // (er fragt wie bisher). → schläft er?
    _schlafen(wer, zusagen, stand, wecke) {
        const liste = zusagen instanceof Map ? [...zusagen.keys()] : zusagen || [];
        if (!liste.length) return false;
        const s = (wer._schlaf = { offen: liste.length, stand });
        const kam = () => {
            if (wer._schlaf !== s || --s.offen > 0) return;
            wer._schlaf = null;
            if (wecke) wecke(wer);
        };
        for (const z of liste) z.then(kam, kam);
        return true;
    }
    // Schläft `wer` noch auf seinen Zusagen? Ein neuer Stand seines Wunschs (`stand`) weckt ihn: er fragt neu.
    _schlaeft(wer, stand) {
        const s = wer && wer._schlaf;
        if (!s) return false;
        if (s.stand === stand) return true;
        wer._schlaf = null;
        return false;
    }
    // DIE EINE PIPE: die EINE Reply-Mesh → THREE-Konversion (Pflanzen-Gruppen-Bau UND Kreatur-Ofen rufen
    // sie); null bei kaputtem Eintrag. `stage` (optional) = { lod, preset } trägt die Stufen-/SSE-Stempel
    // für die Dither-Blende (der Gruppen-Bau); ohne `stage` Stempel 0 = ungemaskt.
    // Liest GENAU die Attribute aus FOUNDRY_LESEN (die Konsum-Wand der Transport-Schale) — sonst nichts.
    _foundryBuildMesh(m, baum, art) {
        if (!m || !m.position || !m.position.array) return null;
        // KEIN TEIL FÄLLT STILL (fachwerk-buehne): hier lag die Kappe „> 200k Ecken je Teil = Transfer-Glitch → überspringen“
        // aus der Baum-Zeit; seit w28-haus-stoff trägt die Wand eines Hauses ihren Stein als EIN Teil (viktorianisch Same 3:
        // 226 308 Ecken, budget.frei 113 440 △) — die Kappe warf Wände, Pfosten und Schornstein still weg (Bühne und Welt).
        const T = THREE;
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.BufferAttribute(m.position.array, 3));
        const vcount = m.position.array.length / 3;
        // DAS ECK-FORMAT (`_eckForm`): die Normale in snorm8 × 4, die Farbe in half × 4 — Float32 trägt nur die Lage. Haut und Tuch
        // des Leibs (`seh` haut · stoff) tragen die Normale weiter in Float32: das Tuch-Gesetz liest sie dicht (koerper-core
        // `_tuchBind`, `tuchGitter`), und das Drapieren rechnet sie neu (`_tuchVorlageDrapieren`, three `computeVertexNormals`
        // summiert in ihr Attribut — in snorm8 fielen kleine Dreiecke auf 0)
        const tuchLiest = !!(m.mat && (m.mat.seh === "haut" || m.mat.seh === "stoff"));
        const normale = (a) => (tuchLiest ? new T.BufferAttribute(a, 3) : AnazhRealm._eckForm("normal", a, vcount));
        if (m.normal && m.normal.array) geo.setAttribute("normal", normale(m.normal.array));
        if (m.color && m.color.array && m.color.array.length >= vcount * 3)
            geo.setAttribute(
                "color",
                AnazhRealm._eckForm(
                    "color",
                    m.color.array,
                    vcount,
                    m.color.itemSize && m.color.itemSize <= 3 ? m.color.itemSize : 3
                )
            );
        else {
            // WebGPU-STRIKT: colorNode = attribute("color") verlangt das Attribut IMMER (sonst schwarz/Crash) →
            // fehlt die Vorlagen-Farbe, ein kind-Default (bark braun, laub grün). Zweit-Kern-Meshes (kind
            // "unknown") füllen mit ihrer Material-Farbe (m.mat.color, r128-linear); Pflanzen-kinds unberührt.
            // DIESELBE Regel füllt die Faltung des Budget-Gesetzes (phyto-core `budgetFuellFarbe`).
            const def = globalThis.__phytoCore.budgetFuellFarbe(m.kind, m.mat);
            const carr = new Float32Array(vcount * 3);
            for (let v = 0; v < vcount; v++) {
                carr[v * 3] = def[0];
                carr[v * 3 + 1] = def[1];
                carr[v * 3 + 2] = def[2];
            }
            geo.setAttribute("color", AnazhRealm._eckForm("color", carr, vcount));
        }
        // DIE ECKEN (vegetation.K5, w14-wiese-saum): die Mitte jedes Blatts und sein Typ — das Laub fällt im Winter auf seine
        // Mitte (`_jahrLage`), die Ferne der Wiese streckt das Büschel um die Mitten seiner Halme (`_halmFerne`); die Schale
        // liefert sie nur an Teilen mit Laub, Blüte oder Halm, immer als Paar. Sie liegen mit uv in EINEM verschränkten Puffer
        // (`_jahrEcken`): die Blatt-Karte belegt ohne sie schon 8 Vertex-Puffer (WebGPU `maxVertexBuffers`). Das JAHR trägt der
        // Stoff nur, wo eine Ecke Laub oder Blüte ist — der Halm steht im Jahr (seine Gestalt kürzt der Gras-Stoff, phyto-core
        // `halmImJahr`). Die Ecken reisen, wie das Studio sie gebiert: der Anker der Ähre IST der Fuß ihres Stängels (emitGrass,
        // w26-winter-fichte-2), der Wirt schreibt keine Ecke um (gate:asset-contract, die Ähren-Wand Ä). Bis dahin verlegte er sie
        // je Lieferung per Float-Schlüssel und warf an jedem Halm-Typ ohne Ähre (Schilf, 748 Würfe je Fernwald-Lauf).
        // JEDE ART DES JAHRS TRÄGT ECKEN (w28-baum-programm): ein Teil der Arten, deren Stoff das Jahr liest (`JAHR_ARTEN`: Laub,
        // Karte, Wurf), dem die Schale keine Ecken lässt (die Nadel, der Wedel: ihre Typen liest kein Leser des Wirts; der Wurf
        // der Nadelbäume und jedes Baus; ein Blumen-Teil ohne Laub), trägt die STEHENDE Ecke (`JAHR_STEHT`, die Mitte ist die
        // Ecke selbst), und jeder Teil dieser Arten trägt den Stoff des Jahrs, auch der Halm des Schilfs. So trennt das Jahr
        // keinen Graphen (die Signatur `jahr`): an main c4010773 (GTX 1050, Wiese) trennte es vier Paare — Karten-Krone, Wurf,
        // Nah-Laub, wiegende Streu —, je Paar zwei Programme jeder Zeichner-Form. Die stehende Ecke fällt nie (`_jahrLage`:
        // jeder Typ außer Laub und Blüte steht) und tönt nie (`_foundryTreeMaterial`). 16 B je Ecke mehr im Grafikspeicher,
        // kein Byte auf Platte und Faden (die Ecke entsteht hier); gezählt im Bild: Wiese 55 648 Ecken der Nadel-Karten,
        // 5 438 des Wurfs, Genesis 20 304 und 32 848, Dorf 455 des Blumen-Teils.
        const paar = !!(m.aCenter && m.aCenter.array) + !!(m.aType && m.aType.array);
        if (paar === 1) throw new Error("_foundryBuildMesh: die Ecken reisen nur als Paar (aCenter · aType)");
        const liest = AnazhRealm.JAHR_ARTEN.includes(m.kind);
        const steht = !paar && liest;
        const SG = paar ? AnazhRealm._saisonGesetz().typ : null;
        const jahr = liest || (!!SG && m.aType.array.some((t) => t === SG.laub || t === SG.bluete));
        if (paar) AnazhRealm._jahrEcken(geo, m.uv && m.uv.array, m.aCenter.array, m.aType.array);
        else if (steht)
            AnazhRealm._jahrEcken(
                geo,
                m.uv && m.uv.array,
                m.position.array,
                new Float32Array(vcount).fill(AnazhRealm.JAHR_STEHT)
            );
        else if (m.uv && m.uv.array) geo.setAttribute("uv", new T.BufferAttribute(m.uv.array, 2));
        // Das Schalen-Fell (V18.497) trägt seine Wurzel (Bind-Punkt der Haar-Maske) und die Schalen-Daten.
        for (const nm of ["aWurzel", "aSchale"])
            if (m[nm] && m[nm].array) geo.setAttribute(nm, new T.BufferAttribute(m[nm].array, m[nm].itemSize || 3));
        // Das Fleckenkleid des Kitzes (lebenszyklus#2): die Lage im Raster je Ecke (z, q, Grenze, Stärke) — den Fleck rechnet der Stoff
        if (m.aKleid && m.aKleid.array) geo.setAttribute("aKleid", new T.BufferAttribute(m.aKleid.array, 4));
        // Der Schatten-Teil (S3) trägt je Vertex, ob er deckt (Rinde 1) oder die Atlas-Alpha schneidet (Karte 0).
        if (m.aDeckt && m.aDeckt.array) geo.setAttribute("aDeckt", new T.BufferAttribute(m.aDeckt.array, 1));
        // DER VERBAND JE ECKE (w28-haus-stoff, phyto-core `_budgetVerbinden`): eine gefaltete Stufe trägt die Nummer der Zeile des
        // Verband-Gesetzes je Ecke — der Bau-Satz legt sie in die vierte Stelle seines `aRegler` (`_satzBlockEcken`), und
        // außerhalb des Satzes (der Foundry-Faden der Welt) liest der Stoff sie hier je Ecke (`_foundryTreeMaterial`, `ecken.verband`).
        // Bis einheit-relief las er dort nur die Zeile des Stoffs der Gruppe: die L1 einer Backstein-Wand (Gruppe Lehm, Zeile 0)
        // webte nie, die L0 webte Naturstein (Zeile des ersten Teils) über Backstein, Giebel und Dach. Als Float32: WebGPU kennt
        // keine einstellige Byte-Spur (three r184 `_getVertexFormat`: einstellig nur 32-Bit und gestreckt 16-Bit).
        const verbandEcke = !!(m.aVerband && m.aVerband.array);
        if (verbandEcke)
            geo.setAttribute(
                "aVerband",
                new T.BufferAttribute(
                    m.aVerband.array instanceof Float32Array ? m.aVerband.array : Float32Array.from(m.aVerband.array),
                    1
                )
            );
        // und ihre Lage in der Wand (`aLage`, fachwerk `_wandLage`) — der Bau-Satz legt sie in die vierten Stellen von Farbe und Glut
        const lageEcke = !!(m.aLage && m.aLage.array);
        // … mit dem Schaden des Stands als dritter Stelle (B12, samen-core `standSchaden`, foundry-bruecke): u · v · Schaden
        if (lageEcke && m.aLage.itemSize !== 3)
            throw new Error(`_foundryBuildMesh: die Lage reist als u · v · Schaden (3), nicht ${m.aLage.itemSize}`);
        if (lageEcke) geo.setAttribute("aLage", new T.BufferAttribute(m.aLage.array, 3));
        // DER TON JE ECKE (mensch.K4, koerper `menschTon`): der Mensch trägt ihn — sein Stoff färbt jede Ecke nach der Palette
        // des Leibs, der ihn zeichnet (`_tonFaktor`)
        const ton = !!(m.aTon && m.aTon.array);
        if (ton) geo.setAttribute("aTon", new T.BufferAttribute(m.aTon.array, 1));
        // DIE ECKEN DER GESTALT, wie sie geliefert sind: ihr Stoff liest Ton, Jahr, Verband und Lage an ihrem Namen
        // (`_foundryTreeMaterial`)
        // … und die Art des Jahrs (jahreslauf#2, `_phaenoArtVon`): das Laub der Gestalt trägt die Phänologie ihrer Spezies
        const ecken = {
            ton,
            jahr,
            verband: verbandEcke,
            lage: lageEcke,
            art: jahr && typeof art === "string" ? art : null,
        };
        if (m.index) geo.setIndex(new T.BufferAttribute(AnazhRealm._indexSchmal(m.index, vcount), 1));
        if (!m.normal || !m.normal.array) {
            geo.computeVertexNormals();
            geo.setAttribute("normal", normale(geo.attributes.normal.array));
        }
        // Attribut-Wand: die geteilten foundry-Materialien lesen aH0/aH0L/aLodLevel (die Maske ist Gesetz des Stoffs,
        // `_foundryTreeMaterial`) — jeder Direkt-Konsument dieser Konversion (Kreatur-Ofen …) braucht sie, sonst warnt three je
        // RenderObject. Der Null-Stempel macht „0 = ungemaskt" physisch wahr (Bild gleich); der Gruppen-Bau
        // überschreibt mit echten Stufen-Werten. Der Mensch (`ton`) trägt keinen: sein Stoff blendet nie (`_foundryTreeMaterial`).
        if (!ton) {
            geo.setAttribute("aLodLevel", new T.BufferAttribute(new Float32Array(vcount), 1));
            geo.setAttribute("aH0", new T.BufferAttribute(new Float32Array(vcount), 1));
            geo.setAttribute("aH0L", new T.BufferAttribute(new Float32Array(vcount), 1));
        }
        // Die Haut-Hülle reist geskinnt: trägt der Eintrag skinIndex/skinWeight, wird er ein SkinnedMesh
        // (Bindung in _ofenAssembleAsset, wenn die Bones stehen). skinIndex Float32 → Uint16 (WebGPU-strikt).
        let mesh;
        if (m.skinIndex && m.skinIndex.array && m.skinWeight && m.skinWeight.array) {
            const si = new Uint16Array(m.skinIndex.array.length);
            for (let v = 0; v < si.length; v++) si[v] = m.skinIndex.array[v];
            geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(si, m.skinIndex.itemSize || 4));
            geo.setAttribute("skinWeight", AnazhRealm._hautGewicht(m.skinWeight.array, m.skinWeight.itemSize || 4));
            mesh = new T.SkinnedMesh(
                geo,
                this._foundryTreeMaterial(m.kind || "bark", m.mat || null, false, null, false, ecken)
            );
        } else {
            mesh = new T.Mesh(
                geo,
                this._foundryTreeMaterial(m.kind || "bark", m.mat || null, false, baum || null, false, ecken)
            );
        }
        mesh.castShadow = AnazhRealm._teilWirft(m);
        mesh.receiveShadow = true;
        // Die Look-Klasse steht am Mesh (das Fell-Bildschirm-Gesetz liest sie: Strähnen schweigen unter ½ px).
        if (globalThis.__phytoCore.budgetLook(m.kind)) mesh.userData.__klasse = m.kind;
        // DIE SIPPE (phyto-core `budgetSippe`, die EINE Verschmelz-Regel): Flatten und Ofen gruppieren nach ihr, das
        // Budget-Gesetz zählt mit ihr — null (Flügel, Haut) verschmilzt nie.
        mesh.userData.__sippe = globalThis.__phytoCore.budgetSippe(m);
        // V18.465 — das Tür-Scharnier reist ans Mesh (Umschlag out.tuer, additiv):
        // der Flatten hebt es aufs Leaf, die Instanz-Gruppe trägt es, der
        // Membran-Tick dreht die Flügel um die Hinge-Achse.
        if (m.tuer && typeof m.tuer.seite === "number") mesh.userData.__tuer = m.tuer;
        // WELLE L (Q13 F-D8) — das RAD reist ans Mesh (Umschlag out.rad, additiv): die Gestalt der Ecke 0 nabenrelativ,
        // `raeder` nennt jede Ecke — der Flatten setzt es je Ecke als Instanz, der Ritt dreht und lenkt sie.
        if (m.rad && Array.isArray(m.rad.raeder) && m.rad.raeder.length) mesh.userData.__rad = m.rad;
        // DAS TEIL DER MASCHINE (brunnen-haspel, Umschlag out.welle, additiv): kurbel · seil · eimer der Haspel — der Flatten hebt
        // es aufs Leaf, die Instanz zeichnet außerhalb von Satz und Bündel, `_haspelSetzen` setzt seine Matrix.
        if (m.welle && typeof m.welle.teil === "string") mesh.userData.__welle = m.welle;
        // DER SCHATTEN-TEIL (S3, Umschlag out.teil, additiv): die Baum-L1 liefert ihren Wurf als eigenes Teil
        // (`teil: "schatten"`, Attribut aDeckt) — der Flatten legt es als Schatten-Zwilling in die Kaskaden.
        if (typeof m.teil === "string") mesh.userData.__teil = m.teil;
        // DIE ACHSE DER STRÄHNE und der Verweis ihrer Feder (haar.K3, `_haarAchse`): jedes Haar-Teil trägt sie ab dem Bau
        this._haarAchse(mesh);
        // DAS SEIL (physik.K4, Umschlag out.seil, additiv): die Nummer des Seil-Teils (Glied 0 … n−1, Kopf n) — die Hand bewegt
        // es nach dem Seil-Gesetz (`_seilAmLeib`)
        if (Number.isInteger(m.seil)) mesh.userData.__seil = m.seil;
        return mesh;
    }
    // DIE JAHRES-ECKEN einer Gestalt (vegetation.K5, `_foundryBuildMesh`): je Ecke [u, v,] Mitte und Typ in EINEM verschränkten
    // Puffer, uv · aCenter · aType sind seine Sichten — die Blatt-Karte zeichnet so mit 8 Vertex-Puffern wie zuvor (WebGPU
    // `maxVertexBuffers`). Der GPU-Kehraus nimmt den Puffer nur ganz (`_gpuAbschiedVerschraenkt`). Fail-closed: Jahres-Ecken,
    // die nicht jede Ecke der Lage tragen, sind ein Bruch der Konsum-Wand.
    static _jahrEcken(geo, uv, mitte, typ) {
        const n = geo.attributes.position.count;
        if (mitte.length < n * 3 || typ.length < n || (uv && uv.length < n * 2))
            throw new Error(`_jahrEcken: ${typ.length} Typen und ${mitte.length / 3} Mitten für ${n} Ecken`);
        const o = uv ? 2 : 0;
        const s = o + 4;
        const a = new Float32Array(n * s);
        for (let i = 0, j = 0; i < n; i++, j += s) {
            if (uv) {
                a[j] = uv[i * 2];
                a[j + 1] = uv[i * 2 + 1];
            }
            a[j + o] = mitte[i * 3];
            a[j + o + 1] = mitte[i * 3 + 1];
            a[j + o + 2] = mitte[i * 3 + 2];
            a[j + o + 3] = typ[i];
        }
        const ib = new THREE.InterleavedBuffer(a, s);
        if (uv) geo.setAttribute("uv", new THREE.InterleavedBufferAttribute(ib, 2, 0));
        geo.setAttribute("aCenter", new THREE.InterleavedBufferAttribute(ib, 3, o));
        geo.setAttribute("aType", new THREE.InterleavedBufferAttribute(ib, 1, o + 3));
        return ib;
    }
    // DAS ECK-FORMAT DER EINEN PIPE (w28-preis-ort, der Preis des Orts): Float32 trägt nur die Lage. Die Normale steht in snorm8 × 4
    // (normiert, die vierte Stelle 0), die Farbe in half × 4 (die vierte Stelle 1) — die Formen, mit denen Boden- und Bau-Satz
    // schon zeichnen (`_chunkSatzGeometrie`, `BAU_SATZ_ATTR`). r184 verlangt je Ecke ein Vielfaches von 4 Byte (snorm8x3 und
    // float16x3 gibt es nicht), darum vier Stellen. An der Mess-Wiese (Radeon, 337846dc) trugen Normale und Farbe der gezeichneten
    // Gestalten 15,1 von 40,9 MB Eck-Bytes in Float32; snorm8 legt die Normale auf 1/127 (0,45°), half die Farbe auf 2⁻¹¹ relativ.
    // `a` = die Werte dicht (`is` je Ecke, Vorgabe 3), `n` Ecken → das Attribut in seiner Form. Jeder Schreiber einer Gestalt ruft sie
    // (Pipe, Haut-Verschmelzung `_leibStarr…`, Alter `_werkAltern`), jeder CPU-Leser dichter Werte `_eckDicht`.
    static _eckForm(name, a, n, is = 3) {
        if (name === "normal") {
            const o = new Int8Array(n * 4);
            for (let i = 0; i < n; i++)
                for (let c = 0; c < 3; c++) {
                    const v = a[i * is + c];
                    o[i * 4 + c] = Math.round((v > 1 ? 1 : v < -1 ? -1 : v) * 127);
                }
            return new THREE.BufferAttribute(o, 4, true);
        }
        if (name === "color") {
            const F16 = globalThis.Float16Array;
            if (typeof F16 !== "function") throw new Error("ECK-FORMAT: Float16Array fehlt (Browser vor Chrome 135)");
            const o = new F16(n * 4);
            for (let i = 0; i < n; i++) {
                for (let c = 0; c < 3; c++) o[i * 4 + c] = c < is ? a[i * is + c] : 0;
                o[i * 4 + 3] = 1;
            }
            return new THREE.BufferAttribute(o, 4);
        }
        throw new Error("ECK-FORMAT: keine Form für " + name);
    }
    // DIE DICHTE LESUNG (`_eckForm`): drei Werte je Ecke als Float32 aus jeder Form — die Normale entnormt wie r184 (`v / 127`,
    // höchstens −1), die Farbe wie sie steht; `ziel` (optional) nimmt sie auf (die Werkbank des Satzes).
    static _eckDicht(q, ziel) {
        const n = q.count,
            a = q.array,
            s = q.itemSize;
        const d = ziel || new Float32Array(n * 3);
        const k = q.normalized && a instanceof Int8Array ? 1 / 127 : 1;
        for (let i = 0; i < n; i++)
            for (let c = 0; c < 3; c++) {
                const v = c < s ? a[i * s + c] * k : 0;
                d[i * 3 + c] = v < -1 && k !== 1 ? -1 : v;
            }
        return d;
    }
    // Die Welt-Höhe einer Foundry-Gruppe: y-Ausdehnung ihrer Vorlage × Preset-Welt-Skala (mindestens 0,1 m) — der
    // aH0-Stempel und das Höhen-Buch lesen DIESE Zahl. DIE SICHTHÖHE EINES BAUMS (K20): ohne den Hub seines Schafts (Beipack
    // `__mass`, phyto-core schaftHub) — die Stufen vereinfachen die Krone, und die wuchs in der Form-Höhe; die ganze Höhe
    // samt Schaft hielt jede Stufe weiter (Mess-Wiese 82 → 89 Befehle, die Tannen-L1 bis 67 statt 36 m). Ein Baum ohne
    // sein Maß ist ein KERN-PFLICHT-Bruch, nie die Höhe samt Schaft.
    _foundryGruppenHoehe(group, preset) {
        // gewachsen ist, was das Skelett-Gesetz baut (Rezept-Art Baum oder Strauch) — nicht jede Karten-Art (Wagen, Tor)
        const rec = preset && this._foundry && this._foundry.recipes ? this._foundry.recipes[preset] : null;
        let hub = 0;
        if (rec && (rec.kind === "tree" || rec.kind === "shrub")) {
            const m = group._mass;
            if (!m || !Number.isFinite(m.schaftHub))
                return AnazhRealm._kernPflichtBruch("phyto:__mass (" + preset + ")");
            hub = m.schaftHub;
            // die Krone reist mit jedem gewachsenen Körper (D10, das Kronen-Buch): ohne sie ist die Brücke alt
            const k = group._krone;
            if (!k || !(k.teile instanceof Float32Array) || (k.teile.length && !Array.isArray(k.farbe)))
                return AnazhRealm._kernPflichtBruch("phyto:__krone (" + preset + ")");
        }
        let minY = Infinity,
            maxY = -Infinity;
        for (const ch of group.children) {
            const pa = ch.geometry && ch.geometry.attributes.position ? ch.geometry.attributes.position.array : null;
            if (!pa) continue;
            for (let i = 1; i < pa.length; i += 3) {
                if (pa[i] < minY) minY = pa[i];
                if (pa[i] > maxY) maxY = pa[i];
            }
        }
        const wsM = preset ? this._foundryWorldScaleMatrix(preset) : null;
        const ws = wsM && wsM.elements ? wsM.elements[0] || 1 : 1;
        return maxY > minY ? Math.max(0.1, (maxY - minY - hub) * ws) : 0.1;
    }
    // DIE ART DES JAHRS EINES REZEPTS (leben.pflanzen.jahreslauf#2): die Spezies der Welt mit eigener Phänologie (phyto-core
    // PHAENO_GESETZ: Laub oder Blüte), deren Gestalt das Rezept `preset` baut (`_foundryPresetFor`: baum_erle → erle, busch_hazel
    // → hazel) — null, wo keine Spezies des Gesetzes auf das Rezept zeigt (das Laub trägt dann den Bestand).
    _phaenoArtVon(preset) {
        const P = globalThis.__phytoCore.PHAENO_GESETZ;
        for (const s of [...new Set([...Object.keys(P.laub), ...Object.keys(P.bluete)])].sort())
            if (this._foundryPresetFor(s) === preset) return s;
        return null;
    }
    _foundryBuildGroup(meshes, stage) {
        if (!Array.isArray(meshes) || !meshes.length) return null;
        const T = THREE;
        let group = null;
        // die Wind-Daten der Art (K19): Rinde und Laub ihrer Gestalt tragen sie im Stoff (`_baumWindStoff`)
        const baum = stage && stage.preset ? this._baumWindDaten(stage.preset, meshes) : null;
        // die Art des Jahrs (jahreslauf#2): die Spezies der Welt, deren Gestalt dieses Rezept baut (`_phaenoArtVon`)
        const art = stage && stage.preset ? this._phaenoArtVon(stage.preset) : null;
        try {
            group = new T.Group();
            for (const m of meshes) {
                // Beipack (`{ kind: "__…" }`, das Skelett der Kreatur) ist kein Mesh — der Ofen liest es vor dem Bau.
                // DIE EINE BEIPACK-KARTE (`FOUNDRY_BEIPACK`): jede Hülle des Gesetzbuchs hängt unter ihrem Namen an der
                // Gruppe — `__huelle` (Welle L: die Kollision der gezeigten Stufe), `__fern` (S3: die Fernform der Stufe 3,
                // der Welt-March liest sie über `_huelleVon`); der Flat reicht beide weiter.
                if (m && typeof m.kind === "string" && m.kind.startsWith("__")) {
                    const feld = AnazhRealm.FOUNDRY_BEIPACK[m.kind];
                    // die Hüllen (`__huelle`, `__fern`) treten HIER gepackt ein (`_huellePacken`) — der Cache der Lieferung und
                    // jedes Haus, das sie trägt, teilen denselben Speicher; die Objekt-Liste des Fadens lebt nicht weiter
                    if (feld && m.huelle && typeof m.huelle === "object")
                        group[feld] =
                            feld === "_huelle" || feld === "_fern"
                                ? AnazhRealm._huellePacken(m.huelle, (stage && stage.preset) + ":" + m.kind)
                                : m.huelle;
                    continue;
                }
                const mesh = this._foundryBuildMesh(m, baum, art);
                if (mesh) group.add(mesh);
            }
        } catch (_e) {
            throw this._stoffBruch("die Gruppe der Foundry-Lieferung", _e);
        }
        // DIE HÖHE EINES BAUM-KÖRPERS (Template-Höhe × Preset-Welt-Skala) — eine Eigenschaft des Körpers, auch ohne
        // Masken-Stempel: das Höhen-Buch (_foundryCacheSet) hält sie über jede Cache-Räumung.
        if (group && group.children.length && stage && stage.preset && this._foundryPresetIsTree(stage.preset))
            group._hoehe = this._foundryGruppenHoehe(group, stage.preset);
        if (group && group.children.length) {
            // Stufen-/SSE-Stempel (das Attribut-Vokabular der Studio-Blende, Gesetz des Körpers wie die Maske seines Stoffs —
            // nie des Schalters `foundryCrossfade`, lod.K5): aLodLevel = 1 (L0) · 2 (L1) · 3 (die
            // einzige Nah-Stufe einer Art ohne L0) · 0 (ungemaskt: Nicht-Baum-Kinds, wie das Studio-`vLod>0.5`-Gate);
            // aH0 = Welt-Sichthöhe der Gruppe (_foundryGruppenHoehe); aH0L = Blatt-Sichthöhe (Laub gekappt auf
            // LOD_DISTANCES.leafVisCap, Rinde aH0L == aH0). VOR der ersten Zeichnung stempeln (der Knoten-Bau liest
            // das Attribut-Layout).
            try {
                const _lodS = stage && Number.isFinite(stage.lod) ? stage.lod | 0 : null;
                const _isTree = !!(
                    stage &&
                    stage.preset &&
                    typeof this._foundryPresetIsTree === "function" &&
                    this._foundryPresetIsTree(stage.preset)
                );
                // Die L1-Maske blendet aus der L0 EIN — nur wo die Art eine L0 deklariert (kindStages). Eine Art ohne
                // L0 (bis Welle 6 der Strauch, [1, 2]) trägt nah die volle Gestalt in der L1, sie blendet nie ein
                // (gemessen 04.10., Werkbank, Mess-Wiese: ein Strauch auf 8,9 m zu 66 % durchsichtig, die L0-Hälfte der
                // Blende fehlte), aber im L1/L2-Band zum Billboard AUS (Stufe 3) — ungemaskt stand sie dort doppelt mit
                // dem Billboard und sprang am Bandende weg. Seit Welle 6 trägt der Strauch die Kette wie der Baum.
                // Dieselbe Regel von der anderen Seite: die L0 weicht der L1 (1) nur, wo die Art eine L1 deklariert; sonst
                // ist sie die einzige Nah-Stufe (3) und weicht nur der Karte, die jede Karten-Art trägt (KIND_POLICY.impostor,
                // `_foundryFlattenFor` baut sie vor der Stufen-Klammer). Wagen und Tore (kindStages [0]) trugen Stempel 1 und
                // dithern ab 8 m zu einer L1, die es nicht gibt — gemessen 06.10. (echte GPU, nur die Gestalt im Bild,
                // Leuchtdichte gegen die ungemaskte): GT bei 9,6 m 0,69, bei 12-45 m 0,08-0,15 — der eigene Wagen der
                // Verfolger-Kamera ein Geist, jeder geparkte Wagen und jedes Tor zwischen 12 m und dem Karten-Band fort.
                const _hat = (s) => this._foundryDeclaredStage(stage.preset, s) === s;
                const _aLodVal = !_isTree ? 0 : _lodS === 0 ? (_hat(1) ? 1 : 3) : _lodS === 1 ? (_hat(0) ? 2 : 3) : 0;
                const _h0 = this._foundryGruppenHoehe(group, stage && stage.preset);
                const _D = AnazhRealm.LOD_DISTANCES;
                const _capL = _D.leafVisCap;
                for (const ch of group.children) {
                    if (ch.geometry.attributes.aTon) continue; // der Mensch blendet nie (`_foundryTreeMaterial`)
                    const _n = ch.geometry.attributes.position.count;
                    const _fk = ch.material && ch.material.userData ? ch.material.userData.foundryKind : null;
                    const _isFol = _fk === "foliage" || _fk === "foliageTex" || _fk === "grass";
                    const _h0L = _isFol ? Math.min(_h0, _capL) : _h0;
                    ch.geometry.setAttribute(
                        "aLodLevel",
                        new T.BufferAttribute(new Float32Array(_n).fill(_aLodVal), 1)
                    );
                    ch.geometry.setAttribute("aH0", new T.BufferAttribute(new Float32Array(_n).fill(_h0), 1));
                    ch.geometry.setAttribute("aH0L", new T.BufferAttribute(new Float32Array(_n).fill(_h0L), 1));
                }
            } catch (_eS) {
                // LAUT (K22): ohne Stempel liest der Blenden-Stoff aLodLevel 0 (ungemaskt), der Baum stünde doppelt mit
                // seiner Karte — der Bau bricht beim Namen, nie still ohne Stempel
                throw this._stoffBruch(
                    "die Stufen-Stempel aLodLevel · aH0 · aH0L (" + ((stage && stage.preset) || "?") + ")",
                    _eS
                );
            }
        }
        if (group && group.children.length) {
            // V4(B) — die Bilanz-Zahl (gebaute Foundry-Baum-Geometrien) für die Leck-Linse
            // (gegen `_geomDisposedCount`). Lazy-init, kein state.X-Feld.
            const _f = this._foundry;
            if (_f) _f._geomBuiltCount = (_f._geomBuiltCount || 0) + (group.children ? group.children.length : 0);
            return group;
        }
        return null;
    }
    // FOUNDRY-WARM — wartet auf ready+Buch (get-book Ingest). Spawn-Pfade (Dorf/Fahrzeug)
    // rufen ihn, statt bei kaltem Worker still null zu liefern.
    async _foundryAwaitBook(timeoutMs) {
        this._ensureAssetFoundry();
        const f = this._foundry;
        if (!f) return { ok: false, reason: "foundry_aus" };
        const budget = Number.isFinite(timeoutMs) ? timeoutMs : 45000;
        const t0 = performance.now();
        // das EREIGNIS des Buchs (`buchDa`), nie eine Uhr-Schleife; die Frist ist die Geduld des Rufers, ihr Ende meldet
        // er laut (FOUNDRY KALT am Dorf-Spawn)
        let frist = 0;
        await Promise.race([f.buchDa, new Promise((r) => (frist = setTimeout(r, budget)))]);
        clearTimeout(frist);
        if (f.ready && f.recipes && f.recipeCount > 0)
            return { ok: true, ms: Math.round(performance.now() - t0), recipeCount: f.recipeCount };
        return {
            ok: false,
            reason: "foundry_kalt",
            ready: !!f.ready,
            recipes: !!(f.recipes && f.recipeCount),
            vorrat: f._vorrat || false,
        };
    }
    // Studio-Arten mit KIND_POLICY.prefix (fahrzeug_/haus_/tor_/klinge_…): brauchen
    // das Buch — ohne Auto-Register gibt es keinen Blueprint → Spawn wäre tot/still.
    _foundryNeedsBookForType(type) {
        if (typeof type !== "string" || !type) return false;
        const KP = AnazhRealm.KIND_POLICY;
        for (const k in KP) {
            if (!Object.prototype.hasOwnProperty.call(KP, k)) continue;
            const pol = KP[k];
            if (!pol || !pol.prefix) continue;
            if (type.startsWith(pol.prefix) && pol.builtIn === false) return true;
        }
        return false;
    }
    // DIE GATTUNGEN DER FAHRZEUGE (fahrzeug-gattungen): die Fahrzeug-Rezepte des EINEN Kerns (vehicle-core `GATTUNGEN`) — der
    // Leser jeder Stelle des Wirts, die Fahrzeug-Arten aufzählt (Vorrat der Platte); die Stadt liest ihre Flotte am Kern selbst.
    _fahrzeugGattungen() {
        const VC = globalThis.__vehicleCore;
        if (!VC || !Array.isArray(VC.GATTUNGEN)) return AnazhRealm._kernPflichtBruch("vehicle:GATTUNGEN");
        return VC.GATTUNGEN.slice();
    }
    _foundryLibrarySpec() {
        // Der Vorrat wärmt GENE, keine Körper ohne Leser: Boden-Arten ihre deklarierten Stufen je Gestalt; Karten-Arten
        // (Bäume, Strauch) wärmt er nicht — ihre Karte bestellt ihr Leser, L0/L1 lädt nah auf Abruf (_foundryFlattenFor +
        // _foundryLodForEntry). Der Vorrat läuft neben der Welt: kein Leser des ersten Frames wartet auf ihn (K30).
        return {
            species: [
                "eiche",
                "fichte",
                "tanne",
                "birke",
                "weide",
                "mammut",
                "findling",
                "basalt",
                "kristalle",
                "blume",
                "strauch",
                // 08.07. — DAS GRAS DOCKT AN (Schöpfer „zum hundertsten Mal: nicht dieselben
                // Gräser"): das echte Studio-gras-Asset in die Bibliothek — die EINE Halm-
                // Geometrie (N7.4: der Alt-Tuft-Bauer ist geschnitten); der Prefetch wärmt sie.
                "gras",
                // Auch Kiesel-Teppich (kiesel→geroell) + zacken/sediment vorwärmen — sonst läuft jede Streu-Zelle in
                // die Defer-Runde (Asset kalt → warten auf Refill) und der Unterwuchs erscheint erst nach ~60 s.
                "geroell",
                "zacken",
                "sediment",
            ],
            // Die Samen je Art sind ihre Gestalten 1..V (Studio-Budget `lod.budget.gestalten`, `_foundryGestalten`) —
            // genau die Körper, die `_foundryVariantFor` wählt; kein eigenes Samen-Literal.
            // FOUNDRY-WARM (Spawn-tot-Heilung): Garage-Fahrzeuge + Siedlung brauchen
            // warmes Buch/build-asset — sonst stirbt In-Welt-Spawn (fahrzeug_*/dorf)
            // als stilles Nichts. Wenige Seeds, lod 0 (vehicle kindStages = [0]). Sie wärmen NUR die Platte
            // (`_foundryVorrat`): vor dem ersten Spawn liest niemand ihre Körper. Die Arten sind die Gattungen des Fahrzeug-Kerns
            // (vehicle-core `GATTUNGEN`), nie eine Tafel des Wirts.
            critical: {
                species: this._fahrzeugGattungen(),
                seeds: [1, 7],
                lods: [0],
            },
        };
    }
    async _foundryPrefetchLibrary() {
        const f = this._foundry;
        if (!f || !f.ready || f._vorrat) return;
        // DER VORRAT NACH DEM ERSTEN BILD (K30): bis der Ladeschirm weicht (`_weltbildDa`), gehört der Worker den Lesern des
        // ersten Frames — nahe Bäume, die Streu in Reichweite, die Karten der fernen Bäume. Bis K30 stellte sich der Vorrat
        // beim Worker-Start vor sie (je Boden-Art jede Gestalt, 10 Wagen, die Siedlungs-Probe), die Streu wartete in seiner
        // Schlange mit. Sein Merker `f._vorrat` nennt die PHASE (`VORRAT_PHASE`), nie nur „an": der Merker `_prefetching`
        // stand ab dem Worker-Start auf true, und die Kalt-Zeile las „Vorrat läuft", solange er auf das Bild wartete
        // (Radeon 8–44 s, die erste Bestellung bei 45 s). Der Null-Renderer setzt das Weltbild beim Renderer-Bau, dort
        // bestellt er sofort; false = durch (warm). Er wartet auf das EREIGNIS des Bildes (`_weltbildKommt`), nie auf die Uhr
        // (die Stoff-Wand: ein Bau, der in einer Schleife auf die Uhr wartet, ist ein Uhr-Deckel — die Integration von K30
        // auf K22-3 pollte `_weltbildDa` alle 200 ms).
        const PH = AnazhRealm.VORRAT_PHASE;
        f._vorrat = PH.wartet;
        await this._weltbildKommt();
        f._vorrat = PH.bestellt;
        const spec = this._foundryLibrarySpec();
        // Die Stufen je Art (kindStages) und die Gestalten-Budgets kommen mit dem Studio-Buch: der Vorrat wartet auf sein
        // EREIGNIS (`buchDa`), nie auf die Uhr. Bis K22 (Nachbesserung 4) wartete er 2 s und wärmte danach ohne Rezepte
        // (FOUNDRY WARM: fünf kritische Presets fehlen, kein Boden-Vorrat); die Regionen bauen erst nach dem Vorrat.
        await f.buchDa;
        // Paralleler Saug: ALLE Anfragen feuern SOFORT (der Worker arbeitet seine serielle Queue Rücken an
        // Rücken ab) statt await je Asset (Worker idle zwischen Antworten). Post kostet den Main-Frame nichts.
        const jobs = [];
        for (const sp of spec.species) {
            // Karten-Arten (Bäume, Strauch: KIND_POLICY impostor) wärmen KEINE Geometrie — ihre Fernstufe IST die Karte
            // (`_foundryFlattenFor` lenkt lod ≥ 2 auf sie), L0/L1 lädt nah auf Abruf. Bis V18.526 bestellte der Vorrat
            // je Art L2-Geometrie, die kein Leser las (headless 56 Aufträge, ~38 MB je Boot).
            if (this._foundryPresetIsTree(sp)) continue;
            // Boden-Arten wärmen EXAKT ihre deklarierten Stufen (kindStages — Gras [1,2], Blume [0,2], Fels [0]; ohne Daten
            // [2,0]) → der nahe Streu-Pass findet seine Stufe warm.
            const _lods = this._foundryKindStages(sp) || [2, 0];
            const _V = this._foundryGestalten(sp);
            if (!_V) this.log(`FOUNDRY VORRAT: ${sp} ohne Gestalten-Budget im Buch — kein Vorrat`, "WARN");
            for (let sd = 1; sd <= _V; sd++) {
                for (const lod of _lods) {
                    const key = this._foundryKoerperKey(sp, sd, lod);
                    if (f.cache.has(key)) continue;
                    // der EINE Zug je Körper-Schlüssel (`_foundryZug`): ein Leser, der den Körper im Flug des Vorrats braucht,
                    // hängt sich an, statt ihn ein zweites Mal zu bestellen (bis 15.10. bestellte der Vorrat am Zug vorbei;
                    // gate:v1-pfad V-D3 Vorrat); ein Ablauf cacht nie null, die Art bleibt auf Abruf nachfragbar.
                    jobs.push(
                        this._foundryZug(key, sp, sd, lod).catch((e) =>
                            this._stoffBruch("die Bibliothek (Vorab-Bau " + key + ")", e)
                        )
                    );
                }
            }
        }
        // Keine Karte im Vorrat: die Karte bestellt ihr Leser (`_foundryBuildImpostorFlat`, mit Bedarf-Stempel nah zuerst) —
        // bis K30 bestellte der Vorrat je Baum-Art jede Gestalt (11 Karten nach der Buchgröße), und das erste Weltbild wartete
        // auf jede (die Karten-Schlange).
        await Promise.all(jobs);
        // FOUNDRY-WARM — kritische Studio-Arten (Garage) + Siedlungs-Kanal: In-Welt-Spawn
        // von fahrzeug_*/dorf trifft warmes Memo statt kalt-404. Fail-closed: leerer
        // Settlement-Probe → lautes ERROR (kein stilles „Dorf tot").
        const crit = spec.critical || { species: [], seeds: [7], lods: [0] };
        const critJobs = [];
        for (const sp of crit.species || []) {
            if (!(f.recipes && f.recipes[sp])) {
                this.log(`FOUNDRY WARM: kritisches Preset „${sp}" fehlt im Buch`, "ERROR");
                continue;
            }
            for (const sd of crit.seeds || [7]) {
                for (const lod of crit.lods || [0]) {
                    if (f.cache.has(this._foundryKoerperKey(sp, sd, lod))) continue;
                    critJobs.push(
                        this._foundryVorrat(sp, sd, lod)
                            .then((warm) => {
                                if (!warm)
                                    this.log(
                                        `FOUNDRY WARM: Vorrat(${sp}|${sd}|lod${lod}) ohne Antwort — Spawn riskiert kalt-404`,
                                        "ERROR"
                                    );
                            })
                            .catch((e) => {
                                this.log(`FOUNDRY WARM: Vorrat(${sp}) warf (${e && e.message})`, "ERROR");
                            })
                    );
                }
            }
        }
        await Promise.all(critJobs);
        try {
            const plan = await this._foundryRequestSettlement({ seed: 7, nH: 4 });
            f._settlementWarm = !!(plan && Array.isArray(plan.slots) && plan.slots.length);
            if (!f._settlementWarm) {
                this.log("FOUNDRY WARM: export-settlement Probe LEER — Dorf-Spawn bleibt fail-closed laut", "ERROR");
            } else {
                this.log(`FOUNDRY WARM: Settlement-Kanal bereit (${plan.slots.length} Probe-Slots)`, "INFO");
            }
        } catch (e) {
            f._settlementWarm = false;
            this.log(`FOUNDRY WARM: Settlement-Probe warf (${e && e.message})`, "ERROR");
        }
        f._warmCritical = true;
        f._vorrat = false;
        // DER NEUBAU WARTET AUF DAS ERWACHEN (vorrat-wartet-erwachen): das Ende des Vorrats ist ein Glied des Takts außerhalb
        // des Takts. Im Tausch der Welt ruht der Takt (`_weltTausch`), und die neue Welt trägt vor ihrem Heil keine Saat: endete
        // der Lauf in diesem Fenster (er beginnt mit dem Abschied neu, `_foundryVorraete`), las der Neubau den Stand der
        // Bereitschaft (`_bereitStand` → `_forestSeedInt`), und der Leser der Saat brach beim Namen — nur wenn der Lauf schnell
        // genug war, ein Wackler der Weltgrenze (24.11., erbe-geburt 6a548391, voll 12/18; erzwungen in 3 von 3 Wechseln). Er
        // wartet auf das EREIGNIS (`erwacht`, der Tausch setzt es mit seinem Merker), nie auf die Uhr; brach der Tausch (die Seite
        // lädt neu), baut er nichts. Linse: gate:weltgrenze — der Weg „saat" erzwingt das Fenster und nennt jeden Neubau in ihm.
        while (this._weltTausch) if (!(await this.erwacht)) return;
        // Die Bibliothek steht jetzt — cold-gebliebene Foundry-Baum-Eintraege (waehrend des
        // Prefetch gespawnt) AKTIV neu bauen, statt auf den budget-gedrosselten Culling-Tick zu
        // hoffen (unter Last baut der NICHTS -> die Baeume blieben cold).
        this._foundryRewarmColdTrees();
    }
    // DOCK-PEEK (nicht-triggernd): ist das Studio-Asset für den AKTUELLEN LOD dieses Eintrags gedockt
    // (Cache/Atlas-Zelle)? Rein lesend, löst KEINEN Bake aus (anders als `_foundryFlattenFor`) → der
    // Rewarm entscheidet vor dem Platzieren: gedockt → billige Instance, sonst Bake-Anfrage (limitiert).
    // Die LOD-Wahl spiegelt `_rebuildArchitectureMesh`/`_foundryFlattenFor` (kalt → Distanz-LOD).
    _foundryEntryReady(entry, preset) {
        const cold = !entry.instanced && !entry.mesh;
        const lod = cold
            ? this._foundryLodForEntry(entry)
            : Number.isFinite(entry._lodLevel)
              ? entry._lodLevel
              : this._foundryLodForEntry(entry);
        return this._foundryStufeBereit(entry, preset, lod);
    }
    // Platziert `_rebuildArchitectureMesh` diesen KALTEN Eintrag jetzt — ist seine Wunsch-Stufe gedockt oder, bei einem
    // Baum, seine Karte als Brücke? Dann ist das Platzieren ein Slot, kein Bau (tickArchitectureCulling).
    _foundryPlatzBereit(entry, preset) {
        if (this._foundryEntryReady(entry, preset)) return true;
        return (
            this._foundryPresetIsTree(preset) &&
            this._foundryLodForEntry(entry) < 2 &&
            this._foundryStufeBereit(entry, preset, 2)
        );
    }
    // DIE BEREITSCHAFT WARTET AUF IHR EREIGNIS (Lehre 25, w4-ankunft): ein kalter Eintrag, dessen Peek „nicht gedockt" sagte
    // und dessen Bestellung draußen ist, ändert sein Urteil erst mit einer Eingabe des Peeks — einer Antwort des Studios
    // (`f.ankunft`), dem Buch, der Wahrnehmung und der Ankunft aus der Ferne (alle im Stand-Stempel), einer gebackenen Karte
    // oder einer Stufen-Wahl des Vorlaufs (`_bauRegung`), der Gestalt seines Orts (der Stand des Walds, ein Grundriss am Ort:
    // `_ortSameGen`) oder dem Auge, das seine Wunsch-Stufe verschiebt (STAND_RAND_FERN_M). Dieser Stand ist EINE Zahl je Takt;
    // der Cull-Gang (`_platzNein`) und der Rewarm (`_dockNein`) merken sie am Eintrag und fragen bis zu ihrem Wechsel nicht
    // neu. Bis hierher ging jeder Takt jeden Wartenden ganz durch (Wunsch-Stufe, Sichthöhe, Gestalt des Orts, Stufen-Klammer,
    // Dock): headless kalt am Kopf 24a0f3ef hielt das 35–65 s lang 19,8 s Haupt-Faden, während die Karten auf ihre Programme
    // warteten — die Karte selbst ist die Arbeit der GPU, das Fragen war Leerlauf.
    // DER STAND DES WUNSCHS (`wunsch`, w4-b-streu): wer auf seine Zusagen schläft (`_schlafen`), dem bringen sie die Lieferung —
    // ihn weckt nur, was seine Wunsch-Stufe oder Gestalt verschiebt: der Stand-Stempel ohne Regung und Ankunft
    // (`_standStempelWunsch`), die Gestalt seines Orts und das Auge. Eine Karte und der Vorlauf tragen ihre eigene Zusage bzw.
    // wecken ihre Einträge selbst (`_stufenVorlaufWahl`).
    _bereitStand(auge, wunsch) {
        const B = wunsch
            ? this._wunschWert || (this._wunschWert = { v: [], id: 0, ax: NaN, az: NaN })
            : this._bereitWert || (this._bereitWert = { v: [], id: 0, ax: NaN, az: NaN });
        const v = [
            wunsch ? this._standStempelWunsch() : this._standStempel(),
            wunsch ? 0 : this._bauRegung | 0,
            this._ortSameGen | 0,
            this._forestDartStand(this._forestSeedInt()),
        ];
        let neu = v.some((x, i) => x !== B.v[i]);
        const R = AnazhRealm.STAND_RAND_FERN_M;
        if (auge && !((auge.x - B.ax) ** 2 + (auge.z - B.az) ** 2 <= R * R)) {
            [B.ax, B.az] = [auge.x, auge.z];
            neu = true;
        }
        if (neu) [B.v, B.id] = [v, B.id + 1];
        return B.id;
    }
    // Der Dock-Peek EINER Stufe (rein lesend, kein Bake): liegt Stufe `lod` dieses Eintrags gedockt bereit? Der
    // Eintrags-Peek oben fragt seine Wunsch-Stufe, die Brücke (`_rebuildArchitectureMesh`) die Karte.
    _foundryStufeBereit(entry, preset, lod) {
        const f = this._foundry;
        if (!f || !preset) return false;
        const variant = this._foundryGestaltFor(entry, preset);
        if (variant == null) return false;
        if (!Number.isFinite(lod) || lod < 0) lod = 0;
        if (lod > 2) lod = 2;
        // Baum-Fernstufe = die Karte (die Zelle im EINEN Atlas), nicht die Cache-Geometrie. Gestempelt: „gedockt"
        // erst, wenn SEINE ov-Karte gebacken ist (sonst baut der Rewarm die geprägte Geometrie).
        if (lod >= 2 && this._foundryPresetIsTree(preset)) {
            const key = "fimp:" + this._foundryKartenKey(preset, variant, this._artifactStudioOv(entry));
            const z = this._kartenAtlas ? this._kartenAtlas.zellen.get(key) : null;
            // T1 BLOB-TOD-Spiegel: mit echtem Renderer ist „gedockt" erst die GEBACKENE Schicht — bis dahin liefert der
            // Flatten für die Baum-Fernstufe nichts (`_foundryBuildImpostorFlat` → false), nie Geometrie. Bis 04.10. fiel
            // der Peek hier auf den L2-Geometrie-Schlüssel durch und sagte „gedockt", wo nichts kam: die Nah-Linse nannte
            // 172 Takte lang „gedockt, noch nicht platziert".
            const rendP = this.state && this.state.renderer;
            const echt = !!(rendP && !rendP._isHeadlessNull);
            return !!(z && !z.gescheitert && z.frame && (z.gebacken || !echt));
        }
        // Der Peek ruft die EINE Stufen-Klammer des Flattens (`_foundryServierStufe`) — sonst fragt er einen Key ab,
        // den der Flatten nie baut (falsch „kalt"). Bis 04.10. klemmte er nur Bäume: ein Fels (kindStages [0]) in 40 m
        // fragte L2, der Flatten servierte L0 — der Peek sah „lädt", die Platzierung lief über das Bau-Budget.
        lod = this._foundryServierStufe(preset, lod);
        // PRÄGUNG-WELT — der Dock-Peek spiegelt den Flatten-Schlüssel: ein gestempelter
        // Eintrag ist erst „gedockt", wenn SEIN Unikat (|ov:-Key) im Cache liegt — sonst
        // urteilte der Rewarm „ready" über das falsche (ungeprägte) Asset.
        const key = this._foundryKoerperKey(preset, variant, lod, this._foundryEintragOv(entry, preset, lod, false));
        return f.cache.has(key) && f.cache.get(key) != null;
    }
    // DER EINE SCHLÜSSEL DES EINTRAGS (B12, Nielsen 1993: die Antwort binnen 1 s hält den Blick): Guss (`_foundryFlattenFor`) und
    // Dock-Peek (`_foundryStufeBereit`) fragen DASSELBE ov — den Stempel und, wo die Stufe das Detail am Bild trägt, sein `__d`.
    // Bis hier baute der Peek seinen Schlüssel ohne `__d`: er fragte einen Guss, den niemand gießt, das Haus in 8 m galt ewig kalt
    // (`_nahWartet` stand, seine Kiste der Ferne blieb, an :4496 schwarzwald|9|1 gegossen als ov:62eee700, gefragt als ov:ef4f392b).
    _foundryEintragOv(entry, preset, lod, ohneAuge) {
        const stempelOv = this._artifactStudioOv(entry);
        return ohneAuge ? stempelOv : this._augeOv(entry, preset, lod, stempelOv);
    }
    // `menge`: die Einträge, die er fragt — der Cull reicht seine wachen (`_cullWache`: jeder Kalte und Klassische der
    // Mesh-Zone wacht), sonst der Bestand.
    _foundryRewarmColdTrees(menge) {
        // Regime-Quelle = `_foundryEnabled`: Foundry aus → Rewarm ist No-op (sonst läuft er im Gate-Hook-
        // Fenster mit, Burst über dem Cull-Budget). `!f || !f.ready` unten deckt jeden foundry-losen Zustand.
        // Rückgabe: die Zahl der Kandidaten (kalt oder vor dem Studio platziert) — die Stand-Wache des Culling-Takts hält
        // sich wach, solange einer wartet; ein Platzieren regt die Welt.
        if (!this._foundryEnabled()) return 0;
        // DIE ANKUNFT BAUT IM TAKT (lod.K5, `_loopRuht`): ruht der Loop, platziert der Ruf der Ankunft (ohne `menge`) nichts — die
        // ruhende Welt ändert sich nur, wo einer fragt; der Takt des Culls platziert, sobald einer geht (er ruft mit `menge`). Mit
        // dem Wächter, der bei ruhendem Loop nichts mehr hält, setzte sonst jede Ankunft einen kalten Eintrag ins Bild einer
        // ruhenden Linse — den eben geräumten Bau der Stufen-Linse in ihren Schuss ohne Exemplar.
        if (!menge && this._loopRuht()) return 0;
        // Die Foundry wartet aufs Terrain: baute in DIESEM Frame ein Terrain-Chunk, konvergiert sie nicht
        // (terrain-first wie der scatterDeco-Job) — der Boot-/Streaming-Fill bleibt leicht.
        // Ohne Urteil (der Bau wartet) bleibt der Cull-Gang wach: 1 Wartender, bis die Terrain-zuerst-Regel den Scan trägt.
        if (this._dekoWartet()) return 1;
        const f = this._foundry;
        if (!f || !f.ready) return 0; // erst wenn das Studio antwortet (sonst wuerde jeder Eintrag verhungern)
        const archs = menge || this.state.architectures;
        if (!archs) return 0;
        const pm = this._daseinAuge(); // das Nachwärmen der Mesh-Zone am lebenden Auge (der Leib unter einem Rig; erleben.bild.kamera S1)
        const rad = this.state.architectureCullingRadius || 200;
        const radiusSq = rad * rad;
        // Zwei Budgets, nie 0: gedockte Assets sind billige WebGPU-Instances → placeBudget (gesund
        // FOUNDRY_PLACE_PER_TICK, über Budget 1); nicht gedockte lösen Bakes aus → bakeBudget (limitiert).
        // Eine harte overBudget-Wand verhungert die Aktivierung auf schwacher HW — progressiv konvergiert
        // die Welt immer zum Foundry-Wald, unter Last nur langsamer.
        const overBudget = this.state._frameOverBudget;
        let placeBudget = overBudget ? 1 : AnazhRealm.FOUNDRY_PLACE_PER_TICK;
        // Backen auch über Budget (2/Tick): der Bake läuft OFF-THREAD im Worker, die Anfrage ist ein billiger
        // postMessage; nur das Platzieren bleibt placeBudget-begrenzt. Ein 0-Throttle ließe die nahen
        // LOD0/1-Bäume unter Last nie backen (kahle Nähe).
        let bakeBudget = overBudget ? 2 : AnazhRealm.FOUNDRY_BAKE_REQ_PER_TICK;
        // NAH ZUERST (Lehre 16): die Budgets gehen an die nächsten Kandidaten, nie in Listen-Reihenfolge an ferne
        // Altbauten (Befund 30.09.: die Mesh-Zone konvergierte vom Listenanfang her, der Baum vor der Kamera wartete).
        const kand = this._rewarmKand || (this._rewarmKand = []);
        kand.length = 0;
        // der Stand der Bereitschaft (`_bereitStand`): wer zu ihm nicht gedockt war (oder nicht platz-bereit, `_platzNein`) und
        // bestellt hat, schläft bis zum nächsten Stand — er zählt weiter als Kandidat (die Stand-Wache des Culls hält ihn wach);
        // wer seine Zusage nannte, schläft auf ihr (`_schlafen`, w4-b-streu), bis sie kam oder sein Wunsch sich verschob — er
        // zählt, ohne dass der Scan sein Preset auflöst (`schlaeft`)
        const stand = this._bereitStand(this._lodAuge());
        const wunsch = this._bereitStand(this._lodAuge(), true);
        let schlaeft = 0;
        // Die billigen Filter zuerst (Lehre 25: der Scan läuft je Frame über JEDEN Eintrag): schon foundry-platziert,
        // dann die Distanz, erst dann die Preset-Auflösung (sie baut je Ruf ihre Namens-Tafel) — eingeschwungen fragt
        // der Scan nur noch die Ungeplatzten der Mesh-Zone (gemessen 05.10., echte GPU, Mess-Wiese, 1563 Einträge:
        // 1563 → 87 Auflösungen je Scan).
        for (const entry of archs) {
            if (!entry) continue;
            if (!(!entry.instanced && !entry.mesh) && entry.instFoundry) continue; // schon foundry-platziert
            let d2 = 0;
            if (pm) {
                const dx = entry.position.x - pm.x;
                const dz = entry.position.z - pm.z;
                d2 = dx * dx + dz * dz;
                if (d2 > radiusSq) continue;
            }
            if (this._stadtAusserKegel(entry)) continue; // ein Haus der Stadt außerhalb des Schirms: seine Kiste steht (stadt-core-1 K3)
            if (this._schlaeft(entry, wunsch)) {
                schlaeft++;
                continue;
            }
            // Die Eignung liest die BASIS-Art (`_foundryPresetForEntry` — `entry._lodSpecies`), NICHT
            // `entry.type` (das bei Wald-Varianten `grown_..._v` ist, im Preset-Map NICHT steht).
            if (!this._foundryPresetForEntry(entry)) continue;
            entry._rewarmD2 = d2;
            kand.push(entry);
        }
        kand.sort((a, b) => a._rewarmD2 - b._rewarmD2);
        const Z = this._rewarmZusagen || (this._rewarmZusagen = new Map());
        for (const entry of kand) {
            if (placeBudget <= 0 && bakeBudget <= 0) break;
            if (entry._dockNein === stand || entry._platzNein === stand) continue;
            const preset = this._foundryPresetForEntry(entry);
            const cold = !entry.instanced && !entry.mesh;
            const classic = !cold && !entry.instFoundry;
            const ready = this._foundryEntryReady(entry, preset);
            if (ready) {
                // GEDOCKT → billiger deterministischer WebGPU-Instance (viele/Tick im Leerlauf).
                if (placeBudget <= 0) continue;
                if (classic) {
                    if (entry.instanced) this._archInstanceRemove(entry);
                    else if (entry.mesh) this._cullArchitectureMesh(entry);
                }
                this._rebuildArchitectureMesh(entry);
                this._bauRegt(); // die Gestalt dockte an: Stufen-Wahl und Cull gehen
                placeBudget--;
            } else if (cold) {
                // NICHT gedockt → EINE Studio-Bake-Anfrage anstoßen (der Eintrag bleibt kalt, bis das
                // Asset andockt → dann platziert ihn der nächste Rewarm billig). Streng limitiert.
                if (bakeBudget <= 0) continue;
                // löst _foundryFlattenFor → _foundryRequest aus; die Zusagen seines Baus sind sein Schlaf
                this._zusagenVon(entry.position, () => this._rebuildArchitectureMesh(entry), Z);
                bakeBudget--;
                if (!entry.instanced && !entry.mesh) {
                    entry._dockNein = stand; // bestellt: er schläft bis zum Stand
                    this._schlafen(entry, Z, wunsch, (e) => this._cullWecken(e)); // seine Zusage holt ihn in die Wache
                }
            } else entry._dockNein = stand; // classic + nicht ready: der klassische Look bleibt sichtbar, bis das Asset andockt (kein Pop)
        }
        return kand.length + schlaeft;
    }
    // `_foundryFlattenFor` (unten): Eintrag → Instancing-Leaves aus der echten Vorlagen-Geometrie, je
    // Art:Gestalt:LOD:Teil ein leafKey im BESTEHENDEN HISM; null solange das Asset lädt (Tick baut nach).
    // DIE GESTALT eines Samens (V18.527): eine von V Gestalten je Art, V aus dem Studio-Budget
    // (`PORTAL_RENDER_CONFIG.lod.budget.gestalten` über das Buch — eiche/fichte/birke/tanne 2 · weide/mammut/strauch 1 ·
    // '*' 16; seit W8 zählt jeder Zweit-Kern die Gestalten SEINER Rezepte selbst, gemergt am Ingest — seit S3 nur
    // verschiedene Individuen: Haus 16 · Fahrzeug 8 (je Lack eine) · Tor/Klinge/Körper/Tier 1, seed-invariant; die
    // Gestalten-Wand in gate:asset-contract), dieselben Zahlen, mit denen der Studio-Wald pflanzt. Die Wahl liest die HOHEN Hash-Bits (h·V / 2³²): das
    // alte `h % 16` hing an den unteren Bits, die im Baum-Raster periodisch laufen — dieselbe Gestalt 16 Zellen weiter
    // mit 0,339 statt 1/16 (ein Klon-Gitter mit 54 m Periode). Ohne Buch null: der Aufrufer deferriert, nie eine
    // geratene Zahl. Gleicher Same = gleicher Baum, scale/yaw/tint je Instanz.
    // `Vk` (optional): die Gestalten-Zahl aus dem Kern (`_studioGestaltenKern`) — der Blocker eines Fels-Werks wählt seine
    // Gestalt synchron am Spawn, das Bild mit der Zahl des Buchs (für die Fels-Arten dieselbe; gate:kollision-bild misst es).
    _foundryVariantFor(seed, preset, Vk) {
        const V = Number.isInteger(Vk) && Vk >= 1 ? Vk : this._foundryGestalten(preset);
        if (!V) {
            // Buch kalt: die streuende Region wartet auf es (ein offenes Buch ohne Gestalten-Zeile ist keine Zusage)
            const f = this._foundry;
            if (f && !(f.ready && f.recipes)) this._wartetAuf(f.buchDa);
            return null;
        }
        const h = Math.imul(seed >>> 0 || 0, 2654435761) >>> 0; // Knuth-Mix
        return 1 + Math.floor((h * V) / 4294967296);
    }
    // DIE PRÄGUNG EINES BESTELLERS (`ov`: die Regler der Werkstatt, die Wald-Overrides, das Werk eines Studios) auf dem Weg
    // zum Kern, der EINE Leser je Worker-Naht (`_foundryRequest`) und des gefühlten Baums (`_baumGestaltTeile`). Die Gestalt
    // des Orts (K20, nordstern §4.5) trägt der Kern selbst: der Same V+1 einer Baum-Art mit V ≥ 2 Bestand-Gestalten IST ihr
    // Solitär (phyto-core `treeParams` mit `solitaerGestalt`) — für die Welt wie für Bühne, Werk und Wald des Studios. Bis
    // w12-eiche-same prägte ihn hier der Wirt (FREISTAND), die Bühne nie: dieselbe Eiche Same 3 stand im Studio als Bestand.
    // Rückgabe: die Prägung, null ohne jede (ein leeres ov ist keine).
    _foundryGestaltOv(ov) {
        let hat = ov && typeof ov === "object" && Object.keys(ov).length ? ov : null;
        // Der Same eines Studio-Werks (`__gestalt`, der Übergabe-Kanal) wählt die Gestalt (`_foundryGestaltFor`) und reist als
        // seed — nie im ov zum Kern.
        if (hat && "__gestalt" in hat) {
            hat = Object.assign({}, hat);
            delete hat.__gestalt;
            if (!Object.keys(hat).length) hat = null;
        }
        return hat;
    }
    // DIE GESTALT EINES EINTRAGS (K20), der EINE Leser: ein Baum mit Lage fragt die Gestalt seines Orts (`_ortGestaltSame`),
    // sein Same bleibt; null = sie wartet (wie auf ein kaltes Buch). Ein Datensatz ohne Lage trägt den Samen seines Orts schon.
    // `Vk` (optional) reicht die Gestalten-Zahl des Kerns durch (der gefühlte Baum fragt synchron, `_baumGestaltTeile`). Die
    // Hülle folgt der Gestalt: wartete sie oder wechselte die Gestalt des Orts, fühlt der Baum neu (`_populateBlockerAABBs`).
    _foundryGestaltFor(entry, preset, Vk) {
        // DAS WERK EINES STUDIOS trägt seinen Samen im Stempel (`studioOv.__gestalt`, der Übergabe-Kanal): es steht in der
        // Gestalt, die die Bühne zeigte — vor dem Ort und dem Samen des Setzens.
        const werk = entry && entry.studioOv && entry.studioOv.__gestalt;
        if (Number.isInteger(werk) && werk >= 0) return werk;
        const p = entry && entry.position;
        if (!p) return this._foundryVariantFor(entry ? entry.seed : 0, preset, Vk);
        const krone = AnazhRealm.FOREST.crown[entry._lodSpecies || entry.type];
        const T = krone > 0 ? krone * (entry.scale || 1) : 0;
        // DER ORT DER ANTWORT AM EINTRAG (Lehre 25, w4-ankunft): der Eintrag trägt, wo seine Antwort im EINEN Gedächtnis liegt
        // (Eimer und Schlüssel, `_ortGestaltSame` mit `merk`), nie die Antwort selbst — solange der Eimer in der Karte des
        // Stands liegt (`_ortSameKarte`; ein Grundriss am Ort räumt ihn, ein neuer Stand die Karte) und Lage, Krone, Same und
        // Art stehen, liest er sie dort, ohne den Schlüssel aus fünf Zahlen je Ruf neu zu bauen (Cull, Rewarm, Stufen-Wahl und
        // Sichthöhe fragen je Takt); fehlt sie, fragt er den Ort neu
        const M = entry._ortMerk;
        const karte = this._ortSameKarte();
        let same =
            M &&
            M.karte === karte &&
            karte.get(M.ek) === M.eimer &&
            M.x === p.x &&
            M.z === p.z &&
            M.T === T &&
            M.seed === entry.seed &&
            M.preset === preset
                ? M.eimer.get(M.k)
                : undefined;
        if (same === undefined) {
            const m = {};
            same = this._ortGestaltSame(p.x, p.z, T, entry.seed, preset, m);
            entry._ortMerk = same === null ? null : Object.assign(m, { x: p.x, z: p.z, T, seed: entry.seed, preset });
        }
        const g = same === null ? null : this._foundryVariantFor(same, preset, Vk);
        if (Number.isInteger(g) && (entry._huelleWartet || (entry._huelleG != null && entry._huelleG !== g)))
            this._populateBlockerAABBs(entry);
        return g;
    }
    // Die Gestalten-Zahl einer Art, wie der Wirt sie bedient: die Bestand-Gestalten der Budget-Zeile (sonst '*'), dazu der
    // Solitär einer Baum-Art (`_solitaerVon`: Gestalt V+1); 0 = Buch kalt. Der Vorrat wärmt 1..T, je Gestalt EINE Karte.
    // Gemerkt je Art am Stand der Wahrnehmung (`_studioRenderConfig`: ein Buch, eine Tafel — die Gestalten der Zweit-Kerne
    // vereint der Ingest, bevor die Wahrnehmung gilt): jede Gestalt des Orts, jede Sichthöhe und jeder Peek fragt sie (w4-ankunft-2:
    // swiftshader kalt bis zum Bild 0,6 s).
    _foundryGestalten(preset) {
        const cfg = AnazhRealm._studioRenderConfig;
        let M = this._gestaltenMerk;
        if (!M || M.cfg !== cfg) M = this._gestaltenMerk = { cfg, je: new Map() };
        let T = M.je.get(preset);
        if (T !== undefined) return T;
        const G = cfg && cfg.lod && cfg.lod.budget ? cfg.lod.budget.gestalten : null;
        const V = !G ? 0 : Number.isInteger(G[preset]) && G[preset] >= 1 ? G[preset] : G["*"];
        T = !(Number.isInteger(V) && V >= 1) ? 0 : AnazhRealm._solitaerVon(preset, V) || V;
        M.je.set(preset, T);
        return T;
    }
    // Foundry-Cache = LRU: ein Treffer wandert nach hinten, beim Überlauf fällt die älteste Gestalt. Eine
    // Räumung zerstört nie einen sichtbaren Baum (Dispose nur ohne lebende Instanz-Gruppe, s.
    // _foundryCacheEvict); ein wieder benötigter Variant wird neu angefragt (build-dedup).
    _foundryCacheGet(key) {
        const f = this._foundry;
        if (!f || !f.cache.has(key)) return undefined;
        const v = f.cache.get(key);
        f.cache.delete(key);
        f.cache.set(key, v); // LRU-Berührung: ans Ende (jüngste)
        if (v && typeof v === "object") {
            // gelesen: der Leser hält den Körper ab jetzt die Wiederkehr einer Hülle (`_foundryOhneLeser`)
            v._ruheSeit = this.state.spielZeit;
            v._losTakt = undefined;
        }
        return v;
    }
    // Eintrags-Gewicht: Byte-Längen der Kind-Geometrien (Attribute + Index), EINMAL beim Einfügen.
    // Nicht-Gruppen wiegen 0 (für sie wacht FOUNDRY_CACHE_CAP). Flach wie `_disposeFoundryGroupGeom`.
    _foundryGroupBytes(g) {
        if (!g || !Array.isArray(g.children)) return 0;
        let bytes = 0;
        const gezaehlt = new Set(); // ein verschränkter Puffer (die Jahres-Ecken, `_jahrEcken`) zählt einmal, nie je Sicht
        for (const ch of g.children) {
            const geo = ch && ch.geometry;
            if (!geo) continue;
            const attrs = geo.attributes || {};
            for (const k in attrs) {
                const a = attrs[k] && attrs[k].isInterleavedBufferAttribute ? attrs[k].data : attrs[k];
                if (!a || !a.array || !Number.isFinite(a.array.byteLength) || gezaehlt.has(a)) continue;
                gezaehlt.add(a);
                bytes += a.array.byteLength;
            }
            const idx = geo.index;
            if (idx && idx.array && Number.isFinite(idx.array.byteLength)) bytes += idx.array.byteLength;
        }
        return bytes;
    }
    _foundryCacheSet(key, v) {
        const f = this._foundry;
        if (!f) return;
        // V4(B) — der Ref-Zähler startet bei 0 (keine lebende InstancedMesh-Gruppe hält die
        // Geometrie dieser Cache-Gruppe, bis _archInstanceGroupFor sie referenziert).
        if (v && v._liveRefs === undefined) v._liveRefs = 0;
        // Gewichts-Bilanz am EINEN Chokepoint: Überschreiben bucht das alte Gewicht aus, das neue ein
        // (`_cacheBytes`-Stempel), die Eviction bucht jede Räumung aus. `f.cacheBytes` = die kanonische Summe.
        if (!Number.isFinite(f.cacheBytes)) f.cacheBytes = 0;
        const prev = f.cache.get(key);
        if (prev && Number.isFinite(prev._cacheBytes)) f.cacheBytes -= prev._cacheBytes;
        if (v && typeof v === "object" && !Number.isFinite(v._cacheBytes)) v._cacheBytes = this._foundryGroupBytes(v);
        if (v && Number.isFinite(v._cacheBytes)) f.cacheBytes += v._cacheBytes;
        if (v && typeof v === "object") {
            // gebaut: sein Besteller hält ihn wie ein Leser, bis er zurückkehrt (die Wiederkehr einer Hülle)
            v._ruheSeit = this.state.spielZeit;
            v._losTakt = undefined;
        }
        f.cache.set(key, v);
        // DAS HÖHEN-BUCH: die Höhe eines Baum-Körpers je Körper-Schlüssel — deterministisch (gleicher Schlüssel =
        // gleiche Geometrie), wenige Bytes, nie geräumt: die LRU vergisst die Geometrie, nie die Höhe.
        if (v && v._hoehe > 0) (f.hoehen || (f.hoehen = new Map())).set(key, v._hoehe);
        // DAS KRONEN-BUCH (D10): die gezeichnete Krone eines Baum-Körpers (Beipack `__krone`) je Körper-Schlüssel — wie die
        // Höhe deterministisch und klein (höchstens 288 Laub-Teile), nie geräumt; der Leser ist `_foundryBaumKrone`.
        if (v && v._krone) (f.kronen || (f.kronen = new Map())).set(key, v._krone);
        f.ankunft = (f.ankunft | 0) + 1; // die Ankunfts-Generation: Wartende im Nah-Zweig fragen erst danach wieder
        const CAP = AnazhRealm.FOUNDRY_CACHE_CAP;
        const BYTES = AnazhRealm.FOUNDRY_CACHE_BYTES || Infinity;
        while (f.cache.size > CAP || f.cacheBytes > BYTES) {
            const oldest = f.cache.keys().next().value;
            if (oldest === key) break; // nie den gerade gesetzten räumen (ein Über-Budget-Solo-Eintrag bleibt — weiche Wand)
            this._foundryCacheEvict(oldest);
        }
        this._foundryOhneLeser();
    }
    // DER CACHE HÄLT NICHTS ÜBER SEINE LESER HINAUS (foundry-halten, Gebot 7): ein Körper ist Besitz, solange ein Leser ihn
    // hält — die Senke, die ihn zeichnet (`_liveRefs`), oder der Leser ohne Senke, der ihn las; sonst leitet das Gesetz ihn neu
    // ab, die Platte trägt ihn. (1) GAB SEIN LETZTER HALTER IHN ZURÜCK (`_foundryLoslassen`, `_losTakt`), fällt er im nächsten
    // Takt — nie im selben, ein Umbau gibt zurück und holt gleich wieder; die Gnade wiederzukehren gewährte schon seine Hülle
    // (die leere Instanz-Gruppe wartet ARCH_LEER_GNADE_MS × ihre Mints, `_tickArchGruppenReaper`), der Cache gewährt keine
    // zweite. (2) EIN LESER OHNE SENKE (der Besteller vor seiner Rückkehr, der Ziegel, der auf Platz wartet, der Vorbau, die
    // Karte) hält ihn ab seinem letzten Lesen oder der Ankunft (`_ruheSeit`) die Wiederkehr einer Hülle: die längste Rückkehr,
    // die die Churn-Linse einer leeren Hülle gewährt (ARCH_LEER_GNADE_MS × ARCH_LEER_MINT_DECKEL) — mit der Gnade EINER Hülle
    // (10 s) bestellten die Ziegel, Vorbauten und Karten des Start-Dorfs 43 Körper neu, die sie nur lasen (Radeon, am Dorf
    // 89 statt 53,5 Aufträge je Minute). Kein Gewichts-Deckel, keine eigene Frist. Bis foundry-halten hielt der Ruhe-Deckel jeden Untätigen 60 s über
    // seinen letzten Leser hinaus, bis 64 MB (Radeon, Wiese nach dem Start-Dorf: 63,9 MB untätig, davon 62,7 MB Häuser des
    // Dorfs, die ihre Hülle schon zurückgab). Gerufen beim Setzen, im Takt nach jeder Rückgabe (`ruheOffen`) und wenn der
    // nächste Leser fertig wird (`ruheFaellig`) — auch der eben gebaute Körper trägt seine Frist ein (bis Vorprüfung 2 übersprang
    // das Setzen ihn: ein Körper, nach dem nichts mehr gebaut und nichts zurückgegeben wurde, hielt ohne Frist). DIE GNADE ZÄHLT AN DER WELT-UHR
    // (`spielZeit` in s, w28-funktion-welt-2; die Takte an `weltTakt`): wie viele Körper der Cache hält, hängt nie an der Dauer
    // der Takte des Geräts; die Pause (das Portal) hält die Uhr und mit ihr die Gnade.
    _foundryOhneLeser() {
        const f = this._foundry;
        f.ruheOffen = false;
        const jetzt = this.state.spielZeit;
        const takt = this.state.weltTakt | 0;
        const gnade = (AnazhRealm.ARCH_LEER_GNADE_MS * AnazhRealm.ARCH_LEER_MINT_DECKEL) / 1000;
        let faellig = Infinity;
        for (const [k, v] of f.cache) {
            if (!v || typeof v !== "object" || v._liveRefs > 0) continue;
            if (!(v._ruheSeit >= 0)) v._ruheSeit = jetzt; // ein Eintrag ohne Stempel (am Setzen vorbei) wird ab jetzt gelesen
            const los = v._losTakt !== undefined;
            if (los ? takt > v._losTakt : jetzt - v._ruheSeit >= gnade) this._foundryCacheEvict(k);
            else if (los) f.ruheOffen = true;
            else if (v._ruheSeit + gnade < faellig) faellig = v._ruheSeit + gnade;
        }
        f.ruheFaellig = faellig;
    }
    // DIE EINE RÜCKGABE einer Cache-Gruppe durch ihren Halter (Senke, Leib, Schatten-Stellvertreter): war sie WÄHREND des
    // Haltens geräumt (`_evicted`), fällt ihre Geometrie mit dem letzten Halter (nie mitten im Leben, nie geleakt); gibt der
    // letzte Halter sie zurück, fällt sie im nächsten Takt (`_losTakt`, `_foundryOhneLeser`) — hält sie bis dahin einer neu, bleibt sie.
    _foundryLoslassen(src) {
        if (!src) return;
        src._liveRefs = Math.max(0, (src._liveRefs || 0) - 1);
        if (src._liveRefs > 0) return;
        if (src._evicted) this._disposeFoundryGroupGeom(src);
        else if (this._foundry) {
            src._losTakt = this.state.weltTakt | 0;
            this._foundry.ruheOffen = true;
        }
    }
    // DIE EINE RÄUMUNGS-NAHT — jede Räumung (LRU-Überlauf UND präge-Flush) geht hier durch, nie rohes
    // f.cache.delete: (a) Dispose nur ohne lebende InstancedMesh-Gruppe (_liveRefs 0), sonst `_evicted`-
    // Marke für den letzten _disposeArchInstanceGroup; (b) cacheBytes ausbuchen; (c) Inventur lruEvicted
    // (gate:asset-inventory); (d) Key verlässt die requested-Dedup-Wache — sonst fragt ihn keine
    // On-demand-Wache je neu an (permanent null bis Reload).
    _foundryCacheEvict(key) {
        const f = this._foundry;
        if (!f || !f.cache || !f.cache.has(key)) return false;
        const og = f.cache.get(key);
        f.cache.delete(key);
        if (og && Number.isFinite(og._cacheBytes) && Number.isFinite(f.cacheBytes)) f.cacheBytes -= og._cacheBytes;
        if (!f.lruEvicted) f.lruEvicted = new Set();
        f.lruEvicted.add(key);
        if (f.requested) f.requested.delete(key);
        if (og) {
            if ((og._liveRefs || 0) > 0) og._evicted = true;
            else this._disposeFoundryGroupGeom(og);
        }
        return true;
    }
    // Geteilte Foundry-Geometrie EINMAL freigeben (jede LRU-Räumung, sonst Leck). NUR
    // Geometrie — das Material ist per kind geteilt → NIE. Idempotent via `_geomDisposed`; der Zähler
    // bilanziert gegen `_geomBuiltCount` (die Leck-Linse).
    _disposeFoundryGroupGeom(g) {
        if (!g || !g.children || g._geomDisposed) return;
        for (const ch of g.children) {
            if (ch.geometry && typeof ch.geometry.dispose === "function") ch.geometry.dispose();
        }
        // die verschmolzenen Flat-Geometrien gehören der Gruppe (_foundryFlatVerschmelzen)
        const fl = g._foundryFlat;
        if (fl && Array.isArray(fl.leaves))
            for (const lf of fl.leaves) {
                // DAS EIGENTUM DES LEAFS: ein Leaf gehört der Gruppe, aus der es gebaut ist (`_srcGroup`). Die L0 trägt die
                // Zwillings-Leaves ihrer Wurf-Stufe — DIESELBEN Objekte (`_foundryFlattenFor`) —, deren Geometrie fällt mit
                // der Wurf-Stufe, nie mit der L0. Befund (Gegenprüfung S3 R2): der L0-Kehraus gab die gestempelte Gestalt
                // des Schatten-Teils der lebenden L1 frei (r184 zerstört dann die GPU-Puffer des Wurfs und lädt sie neu).
                if (lf._srcGroup !== g) continue;
                if (lf._eigen && lf.geom && typeof lf.geom.dispose === "function") lf.geom.dispose();
                // die L0-gestempelte Zwillings-Gestalt teilt die Puffer dieses Leafs — sie fällt mit ihm
                if (lf._schattenGeom) {
                    lf._schattenGeom.dispose();
                    lf._schattenGeom = null;
                }
            }
        g._geomDisposed = true;
        const f = this._foundry;
        if (f) f._geomDisposedCount = (f._geomDisposedCount || 0) + g.children.length;
        // Der Schatten-Stellvertreter gibt seine gepinnte L1-Quelle zurück.
        const q = g._schattenQuelle;
        if (q) {
            g._schattenQuelle = null;
            this._foundryLoslassen(q);
        }
    }
    // Die Gestalt, mit der ein Schatten-Zwilling wirft: die Geometrie der Wurf-Stufe (Baum: die L1), gestempelt als
    // Nah-Stufe ohne Einblende (aLodLevel 3: wirft voll, wo die L0 ODER die L1 gezeichnet wird, und blendet nur im
    // L1→L2-Band zur Karte aus — die Karte wirft nicht). Dieselben Puffer, derselbe Stoff, kein Programm mehr; EIN
    // Zwilling je Gestalt und Teil, gleich welche Stufe ihn ruft (`_foundryFlattenFor`: die L0 und die L1 tragen
    // dieselben Zwillings-Leaves, eine Gruppe je Pass). Die Gestalt gehört dem Leaf, das sie trägt, und fällt mit ihm
    // (`_disposeFoundryGroupGeom`). Ohne Stempel (Blende aus) die Geometrie selbst. Der Schatten-Teil (S3, `teil:
    // "schatten"`) ist ein eigenes Gitter: der Zwilling zeichnet ihn ganz — der drawRange-Vorsatz (W6) ist gefallen.
    _foundrySchattenGeom(lf) {
        const g = lf && lf.geom;
        if (!g || !g.attributes || !g.attributes.aLodLevel) return g;
        // Eine ungemaskte Gestalt (Stempel 0: Haus, Ausstattung — die Stufe 3 wirft in jeder Ferne) bleibt ungemaskt: der
        // Zwilling trägt ihre Geometrie selbst, kein Stempel 3 (der blendete im L1→L2-Band der Bäume aus)
        if (g.attributes.aLodLevel.count > 0 && g.attributes.aLodLevel.array[0] === 0) return g;
        if (lf._schattenGeom) return lf._schattenGeom;
        const z = new THREE.BufferGeometry();
        for (const k in g.attributes) z.setAttribute(k, g.attributes[k]);
        z.setAttribute(
            "aLodLevel",
            new THREE.BufferAttribute(new Float32Array(g.attributes.aLodLevel.count).fill(3), 1)
        );
        if (g.index) z.setIndex(g.index);
        z.drawRange.start = g.drawRange.start;
        z.drawRange.count = g.drawRange.count;
        if (g.boundingSphere) z.boundingSphere = g.boundingSphere.clone();
        if (g.boundingBox) z.boundingBox = g.boundingBox.clone();
        lf._schattenGeom = z;
        return z;
    }
    // DIE EINE STUFEN-KLAMMER der Geometrie-Stufen (`_foundryDeclaredStage`, Vertrags-Daten `PORTAL_RENDER_CONFIG.lod.kindStages`,
    // live) für JEDE Art, baumartig oder nicht: die GRÖSSTE deklarierte Stufe ≤ der Distanz-Wahl, sonst die kleinste —
    // nie eine Stufe, die das Studio nicht vorsieht. Ein BEKANNTES Rezept ohne kindStages-Eintrag (eine Zweit-Kern-Art,
    // neue Domäne vor ihrem Merge) gilt als [0] — nur die feine Stufe, der Wirt gradet selbst (L1=L0, L2=Auto-Impostor).
    // Ohne Config gibt es keine Stufe: der Wurf-Leser (`_foundryBudgetZeile`) bricht KERN-PFLICHT (die Fallback-Karte
    // FOUNDRY_KIND_LOD fiel 05.10. — Buch und Config docken in EINER Nachricht). Leser: der Flatten und sein Dock-Peek.
    _foundryServierStufe(preset, lod) {
        lod = this._foundryDeclaredStage(preset, lod);
        if (!this._foundryPresetIsTree(preset) && !this._foundryKindStages(preset)) {
            const f = this._foundry;
            if (f && f.recipes && f.recipes[preset]) lod = 0;
        }
        return lod;
    }
    // DER NERV DER KARTE (baum3, leben.pflanzen.arten#2 — die ferne Stufe trägt die Gestalt ihres Baums): wo der Flatten einem Baum
    // seine Karte reicht, prüft er O(1), ob sie die Zelle SEINER Gestalt ist (Art, Gestalt des Orts, Prägung/Altersform — Stamm
    // `_foundryKartenKey`, nie das Detail am Bild `__d`, das nur die 3D-Stufen gießen). Trifft die Zelle, kostet er einen Map-Griff;
    // sonst urteilt der Kern (phyto `karteTraegtGestalt`) und `_bruchMelden` nennt Baum, Ort, beide Schlüssel und das Buch, einmal je
    // Täter. Schwelle: Gleichheit der Gestalt-Schlüssel (das Gesetz: die Karte ist eine Funktion derselben Gestalt).
    _karteGestaltNerv(entry, preset, variant, flat) {
        const at = this._kartenAtlas;
        if (!at || !flat.leaves) return;
        const soll = "fimp:" + this._foundryKartenKey(preset, variant, this._artifactStudioOv(entry));
        const z = at.zellen.get(soll);
        if (z && z._flat === flat) return;
        const lf = flat.leaves.find((x) => !x.shadowTwin);
        let ist = "?";
        for (const [k, y] of at.zellen)
            if (y._flat === flat || (lf && y.idx === lf.zelle)) {
                ist = k;
                break;
            }
        const K = globalThis.__phytoCore;
        if (!K || typeof K.karteTraegtGestalt !== "function")
            return AnazhRealm._kernPflichtBruch("phyto:karteTraegtGestalt");
        const grund = K.karteTraegtGestalt(soll, ist);
        if (!grund) return;
        const p = entry.position || entry.wo || { x: NaN, z: NaN };
        this._bruchMelden(
            `KARTE OHNE GESTALT (${grund}): ${entry.type || preset} bei ${(+p.x).toFixed(1)},${(+p.z).toFixed(1)} trägt ${ist} statt ${soll} — Buch vegetation (_foundryBuildImpostorFlat)`
        );
    }
    // `ohneAuge`: der Guss ohne das Detail am Bild (die Höhen-Stufe des Baums, `_foundryBaumHoehe`: seine Höhe ist die des Kanons)
    // `rang` (optional, ein Rang-Datensatz `_foundryRang`): der Besteller trägt seinen eigenen Vorrang — die grobe Stufe eines kalten
    // Baus im Blick (`_rebuildArchitectureMesh`, B1c) geht mit n > 1 vor die feinen Stufen; ohne ihn rangiert der Ort des Eintrags.
    _foundryFlattenFor(entry, preset, lodOverride, ohneAuge, rang) {
        const f = this._ensureAssetFoundry();
        if (!f) return null;
        const variant = this._foundryGestaltFor(entry, preset);
        if (variant == null) return null; // Buch kalt: wie ein ladendes Asset (der Tick baut nach)
        // DIE EINE LOD-AUTORITÄT: die Distanz-LOD (`_tickArchitectureLOD` → `entry._lodLevel`) FÜHRT, die
        // Foundry serviert genau diese Stufe; `lodOverride` reicht sie herein (sonst Distanz-Schätzung).
        // DER WURF- UND FERN-RUF (S3 haus): nennt `lodOverride` eine NUR-WURF-Stufe (B2 Stufe 3), baut der Flatten genau
        // sie — die Klammer 0..2 und die Stufen-Klammer gelten nur dem Distanz-Wunsch (vorher klemmte der Wurf-Ruf der L2
        // auf die L2 selbst und rief sich ohne Ende).
        let lod = Number.isFinite(lodOverride) ? lodOverride : this._foundryLodForEntry(entry);
        if (!(Number.isFinite(lodOverride) && this._foundryNurWurf(preset, lodOverride))) {
            if (lod < 0) lod = 0;
            if (lod > 2) lod = 2;
            // L2 für BÄUME = die Karte des EINEN Bäckers (`_karteWeltBacken`), nie die schwere L2-Geometrie (~15k Verts ×
            // Fernwald = Overdraw); Fels/Kristall/Blume bleiben L2-Geometrie. Der fimp-Key trägt den ov-Hash: ein
            // gestempelter Eintrag zieht seine EIGENE Karte, bis dahin geprägte Geometrie (nie die ungeprägte).
            if (lod >= 2 && this._foundryPresetIsTree(preset)) {
                const flat = this._foundryBuildImpostorFlat(entry, preset);
                if (flat) this._karteGestaltNerv(entry, preset, variant, flat);
                return flat;
            }
            // DIE EINE STUFEN-KLAMMER (`_foundryDeclaredStage`, Vertrags-Daten `PORTAL_RENDER_CONFIG.lod.kindStages`,
            // live) für JEDE Art, baumartig oder nicht: die GRÖSSTE deklarierte Stufe ≤ der Distanz-Wahl, sonst die
            // kleinste — nie eine Stufe, die das Studio nicht vorsieht. Befund 02.10. (Werkbank, Mess-Wiese): der
            // Strauch (shrub [1,2]) galt als baumartig, der Baum-Zweig klemmte nur Ein-Stufen-Arten — nahe Büsche
            // standen mit L0 (112k Dreiecke je Busch statt 45k, 25 s Worker-Bau einer nie deklarierten Stufe).
            lod = this._foundryServierStufe(preset, lod);
        }
        // Gestempelter Welt-Eintrag (entry.studioOv) baut sein Unikat: der ov-Hash trennt Cache-Key UND (via
        // leafKey) den Gruppen-Key — geprägt und ungeprägt vergiften sich nie. Der Request reicht ov als
        // 4. Arg. Ohne Stempel: der Körper-Schlüssel ohne ov.
        // DAS DETAIL AM BILD (`_augeDetail`): trägt die Stufe die Zeile `amBild` ihres Buchs, gießt sie das Werk am d des Eintrags
        // (Bildpunkte je Meter, `ov.__d`) — der Schlüssel trägt es, jede √2-Stufe ist ein eigener Guss; ohne Zeile der alte Weg
        const entryOv = this._foundryEintragOv(entry, preset, lod, ohneAuge);
        const key = this._foundryKoerperKey(preset, variant, lod, entryOv);
        const group = this._foundryCacheGet(key);
        if (group === undefined) {
            // der Rang: der Ort des Eintrags, sonst der Rang seines Bestellers (`wo`, die Streu-Zelle, R1) — ohne beides Vorrat
            this._foundryZug(key, preset, variant, lod, entryOv, rang || entry.position || entry.wo, {
                // Wirft die Stufe mit einer ANDEREN Gestalt (Budget `schatten`: der L0-Baum wirft seine L1), reist diese
                // im selben Zug davor — sonst stellte sie sich erst nach der Ankunft ans Ende der Worker-Schlange, und die
                // Stufe wartete doppelt.
                vor: () => {
                    if (this._artifactStudioOv(entry)) return;
                    const _wurf = this._foundryBudgetZeile(preset, lod).schatten;
                    if (_wurf !== false && _wurf !== lod) this._foundryFlattenFor(entry, preset, _wurf);
                },
                nach: (ok) => {
                    if (ok) this._scatterRefillPending = true; // ein Studio-Asset kam an → deferrierte Fern-Regionen neu streamen
                    this._foundryRewarmColdTrees(); // das eben geladene Asset → wartende Einträge bauen
                },
            });
            return null;
        }
        // null (Anfrage fehlgeschlagen) ODER leere Geometrie (z.B. Kristall-Merge gab nichts) ->
        // `false` = „Foundry kann das nicht", der Aufrufer faellt auf den AnazhRealm-Pfad zurueck.
        if (group === null || !group.children || !group.children.length) return false;
        if (!group._foundryFlat) {
            // DER SCHATTEN-STELLVERTRETER: ein Baum zeichnet nah seine L0-Gestalt und wirft den Schatten seiner
            // L1-Stufe — die L0-Teile casten nicht, die L1-Teile reisen als Schatten-Zwilling (`shadowTwin`,
            // SHADOW_TWIN_LAYER: nur die Kaskaden-Kameras sehen sie) im SELBEN Flat, als Nah-Stufe gestempelt
            // (`_foundrySchattenGeom`: Stempel 3, derselbe Stoff, kein Programm mehr); Entfernen, Stufen-
            // Wechsel und Bundles tragen ihn wie jedes Leaf. Befund 02.10. (Werkbank, Mess-Wiese): eine L0-Eiche warf 155k
            // Dreiecke in JEDE der zwei Kaskaden, ihre L1 trägt 11k. Ein Flat ist erst fertig, wenn seine Teile
            // stehen: lädt L1 noch, wartet L0 (die Bibliothek wärmt L1). WER wirft, sagt das Studio-Budget (B2c
            // `schatten` je Art × Stufe, `_foundryBudgetZeile`): die eigene Stufe wirft selbst, eine andere reist als
            // Zwilling, false wirft nicht — nie ein Stufen-Literal im Host.
            // DER EINE WERFER JE GESTALT (W6, 05.10.): wirft eine Stufe selbst UND ist sie der Zwilling einer anderen
            // (Baum: die L0 wirft die L1), wirft sie über DIESELBEN Zwillings-Leaves wie die andere — EINE Instanz-Gruppe
            // je Gestalt und Teil in jeder Kaskade, gleich ob der Baum nah (L0) oder mittel (L1) steht. Befund (Mess-
            // Wiese, werkbank zaehlen 05.10.): k0 zeichnete je Baum-Gestalt zwei Gruppen derselben L1-Geometrie (die
            // L1 selbst und den Zwilling ihrer L0) — f:tanne:L1 8 Befehle in k0 bei 4 im Hauptbild.
            const wurf = this._foundryBudgetZeile(preset, lod).schatten;
            const zwillingsQuelle = wurf === lod && this._foundryWurfQuelle(preset, lod);
            let schatten = null;
            if (wurf !== false && wurf !== lod) {
                const fw = this._foundryFlattenFor(entry, preset, wurf);
                if (fw === null) return null;
                if (fw && fw.instanceable && fw.lod === wurf && Array.isArray(fw.leaves) && fw.leaves.length)
                    schatten = fw;
            }
            // DIE KOSTEN-REGEL (`_wurfVonBilligerer`, N5): ist die Wurf-Stufe eine NUR-WURF-Stufe, wirft ihr Zwilling nur,
            // wo er weniger Dreiecke trägt als die werfenden Teile dieser Stufe — sonst wirft die Stufe selbst. Der Flat
            // trägt die Kosten (`wurfKosten`: eigen · zwilling · von = die werfende Stufe).
            let wurfKosten = null;
            if (schatten && this._foundryNurWurf(preset, wurf)) {
                let eigen = 0;
                let zwilling = 0;
                for (const c of group.children) {
                    if (!c.geometry || !c.material || c.castShadow === false) continue;
                    const rad = c.userData && c.userData.__rad;
                    const mal = rad && Array.isArray(rad.raeder) && rad.raeder.length ? rad.raeder.length : 1;
                    eigen += AnazhRealm._geomDreiecke(c.geometry) * mal;
                }
                for (const lf of schatten.leaves)
                    if (lf.shadowTwin && lf.castShadow !== false) zwilling += AnazhRealm._geomDreiecke(lf.geom);
                const von = AnazhRealm._wurfVonBilligerer(eigen, zwilling);
                wurfKosten = { eigen, zwilling, von: von === "zwilling" ? wurf : lod };
                if (von !== "zwilling") schatten = null;
            }
            // EINE Sichthöhe je Baum über alle Stufen (vor dem Flat: die Instanz-Fassaden lesen die Vorlage). Ohne
            // bekannte Höhe der Höhen-Stufe wartet die Stufe (nie mit eigenem Stempel).
            if (this._foundryPresetIsTree(preset) && lod !== this._foundryHoehenStufe(preset)) {
                const hz = this._foundryBaumHoehe(preset, entry);
                if (hz == null) return null;
                this._foundryStufenHoeheAngleichen(group, hz);
            }
            // Template→Welt-Übersetzung: das Studio platziert mit `SCALE[sp] · tr.s · 0.82` (eiche 4.16 · fichte
            // 4.85 · …) — ohne sie bleibt der Baum ein Zwerg, der strauch ein Riese. Sie lebt HIER (localMatrix
            // der Flat-Leaves), jede Platzierung (Wald · Scatter · Understory · L2) erbt sie; der Impostor-Rahmen
            // bleibt TEMPLATE-LOKAL (der Studio-Bäcker framet ungescalt, ein Scale sprengte den Atlas).
            const I = this._foundryWorldScaleMatrix(preset);
            // Schatten: die Stufe wirft ihre eigene Gestalt genau dann, wenn das Budget sie nennt (B2c: Baum L0 → L1-
            // Zwilling, L1 selbst, die Karte selbst — `_impostorLeaf`; Strauch/Blume/Fels selbst; Gras nie). Der `leaf.castShadow`-Override
            // gewinnt gegen `_archGroupCastsShadow` (das `_lodN` im Namen liest; Foundry-Einträge tragen ihr LOD im
            // leafKey). Deckungsgleiche Werfer verdunkeln nicht doppelt (Tiefen-Test).
            const castsShadow = (wurf === lod && !zwillingsQuelle) || (wurfKosten !== null && wurfKosten.von === lod);
            const leaves = this._foundryFlatTeile(group, key, lod, I, castsShadow);
            if (zwillingsQuelle) {
                // Nennt die Stufe einen WURF-TEIL (B2c `wurf.teil`, S3 — das EINE Wurf-Gesetz E1: Baum-L1 `teil: "schatten"`),
                // wirft NUR dieses Teil: es ist selbst der Zwilling (SHADOW_TWIN_LAYER, Stempel 3 über `_foundrySchattenGeom`),
                // im Hauptbild zeichnet es nie, jedes andere Teil wirft nicht. Fehlt das Teil, ist das ein Vertragsbruch
                // (KERN-PFLICHT), nie still die ganze Stufe. Ohne Wurf-Zeile (Strauch) wirft jedes Teil ganz als Zwilling.
                // DER WÄHLER IST FAIL-CLOSED (Gegenprüfung S3): eine Zeile `wurf` nennt ihr Teil beim Namen — ohne ihn träfe
                // der Vergleich jedes Leaf ohne Teil (undefined === undefined), die ganze Stufe würfe still als Zwilling.
                const wurf = this._foundryBudgetZeile(preset, lod).wurf;
                const wurfTeil = wurf ? wurf.teil : null;
                if (wurf && !(typeof wurfTeil === "string" && wurfTeil))
                    AnazhRealm._kernPflichtBruch(
                        "phyto:lod.budget." + preset + "[" + lod + "].wurf.teil (kein Teil-Name)"
                    );
                const n = leaves.length;
                if (wurf) {
                    let hat = false;
                    for (let i = 0; i < n; i++) {
                        const lf = leaves[i];
                        if (lf.teil !== wurfTeil) continue;
                        hat = true;
                        const z = Object.assign({}, lf, {
                            leafKey: lf.leafKey + "#S",
                            castShadow: lf.teilWirft,
                            shadowTwin: true,
                            _schattenGeom: null,
                        });
                        z.geom = this._foundrySchattenGeom(z); // die gestempelte Gestalt gehört diesem Leaf (der Kehraus)
                        leaves[i] = z;
                    }
                    if (!hat)
                        AnazhRealm._kernPflichtBruch(
                            "phyto:lod.budget." + preset + "[" + lod + "].wurf (kein Teil " + wurfTeil + ")"
                        );
                } else
                    for (let i = 0; i < n; i++) {
                        const lf = leaves[i];
                        leaves.push(
                            Object.assign({}, lf, {
                                leafKey: lf.leafKey + "#S",
                                geom: this._foundrySchattenGeom(lf),
                                // der Zwilling wirft nach dem Wurf-Recht des Teils, nie nach `lf.castShadow` (das ist bei
                                // einer Zwillings-Quelle false: Sträucher würfen still keinen Schatten)
                                castShadow: lf.teilWirft,
                                shadowTwin: true,
                                _eigen: false, // die Geometrie gehört dem Teil, nie dem Zwilling
                                _schattenGeom: null,
                            })
                        );
                    }
            }
            if (schatten && leaves.length) {
                // Die Zwillings-Leaves der Wurf-Stufe, DIESELBEN Objekte (EIN Werfer je Gestalt); die Cache-Gruppe der
                // Wurf-Stufe bleibt gepinnt, solange dieser Flat lebt (`_disposeFoundryGroupGeom` gibt sie zurück).
                for (const lf of schatten.leaves) if (lf.shadowTwin) leaves.push(lf);
                const quelle = schatten.leaves[0]._srcGroup;
                if (quelle) {
                    quelle._liveRefs = (quelle._liveRefs || 0) + 1;
                    group._schattenQuelle = quelle;
                }
            }
            group._foundryFlat = leaves.length
                ? {
                      instanceable: true,
                      reason: "foundry",
                      foundry: true,
                      lod,
                      leaves,
                      huelle: group._huelle || null,
                      fern: group._fern || null,
                      mass: group._mass || null,
                      wurfKosten,
                      // das Detail des Gusses (`ov.__d`): die Streu trägt es im Namen ihrer Gruppe (eine Gestalt, ein Guss je d)
                      auge: entryOv && entryOv.__d > 0 ? entryOv.__d : undefined,
                  }
                : false;
        }
        return group._foundryFlat;
    }
    // DIE TEILE EINES FLATS (w28-studio-seiten): die Kinder einer Foundry-Gruppe als Leaves in der Welt-Skala `I` — nach der
    // Sippe verschmolzen, gleiche Flügel als Instanz, das Rad der Ecke 0 je Ecke gesetzt. EINE Quelle für die Welt
    // (`_foundryFlattenFor`: Zwillinge, Wurf-Kosten und Karte legt er darum) und für die Bühne der Studios (worlds/huelle/huelle.js
    // `werk`): bis hier zeichnete die Bühne die Kinder der Gruppe roh — der Wagen stand auf dem EINEN Rad der Ecke 0 an seiner
    // Null (nabenrelativ), drei Ecken fehlten (13.11., blick:werk gt).
    _foundryFlatTeile(group, key, lod, I, castsShadow) {
        const leaves = [];
        for (let p = 0; p < group.children.length; p++) {
            const child = group.children[p];
            if (!child.geometry || !child.material) continue;
            leaves.push({
                geom: child.geometry,
                mat: child.material,
                localMatrix: I,
                // V18.465 — Tür-Flügel-Meshes tragen ihr Scharnier (Template-Raum).
                tuer: child.userData && child.userData.__tuer ? child.userData.__tuer : undefined,
                // brunnen-haspel — das Teil der Maschine (kurbel · seil · eimer): eigene Instanz, der Wirt setzt seine Matrix
                welle: child.userData && child.userData.__welle ? child.userData.__welle : undefined,
                // Welle L (Q13 F-D8) — das Rad der Ecke 0 (nabenrelativ); unten je Ecke als Instanz gesetzt
                rad: child.userData && child.userData.__rad ? child.userData.__rad : undefined,
                sippe: child.userData ? child.userData.__sippe || null : null, // die Verschmelz-Regel des Gesetzes
                // der Schatten-Teil (S3: `teil: "schatten"`) — der Flatten legt ihn als Zwilling in die Kaskaden
                teil: child.userData && typeof child.userData.__teil === "string" ? child.userData.__teil : undefined,
                leafKey: "f:" + key + ":" + p,
                stufe: lod, // die Stufe des Leafs — der Rang seiner Gruppe im Bündel (`_buendelKinderReihe`)
                // V4(B) — die Rück-Referenz auf die Cache-Gruppe, damit _archInstanceGroupFor
                // beim Neubau der InstancedMesh-Gruppe den Ref-Zähler dieser Gruppe hebt.
                _srcGroup: group,
                // DAS WURF-RECHT DES TEILS: eine Lichtquelle, ein durchsichtiger Stoff, die Fell-Schale werfen nie
                // (`_foundryBuildMesh` stempelt es ans Mesh) — es gilt der Stufe selbst UND ihrem Zwilling.
                teilWirft: child.castShadow !== false,
                // die Stufe wirft (Budget), wenn sie nicht über ihren Zwilling wirft
                castShadow: castsShadow && child.castShadow !== false,
            });
        }
        this._foundryFlatVerschmelzen(group, leaves);
        this._foundryFluegelInstanz(group, leaves);
        // DIE RÄDER (Welle L, Q13 F-D8): ein Rad-Leaf (die Teile der Ecke 0, nabenrelativ, je Dreh-Klasse
        // verschmolzen) steht je Ecke als EIGENE Instanz derselben Gruppe (derselbe leafKey): Ruhe-Lage =
        // Welt-Skala · Nabe(Ecke) · Drehung π für die Gegenseite. Der Ritt schreibt ihre Matrix je Schritt neu
        // (`_archInstanceUpdate`: Rolle, Lenk-Einschlag, ungefedert) — die geteilte Geometrie bleibt unberührt.
        for (let i = leaves.length - 1; i >= 0; i--) {
            const lf = leaves[i];
            if (!lf.rad) continue;
            const ecken = lf.rad.raeder.map((rd, ecke) => {
                const m4 = new THREE.Matrix4().makeRotationY(rd.dreh || 0);
                // das Maß der Ecke (`rd.s`, foundry-bruecke): die Vorlage gestreckt in der Ebene des Rads, die Achse (z) bleibt
                if (rd.s) m4.multiply(new THREE.Matrix4().makeScale(rd.s, rd.s, 1));
                m4.setPosition(rd.hx, rd.hy, rd.hz);
                return Object.assign({}, lf, {
                    localMatrix: new THREE.Matrix4().multiplyMatrices(I, m4),
                    rad: {
                        ecke,
                        dreht: !!lf.rad.dreht,
                        front: !!rd.front,
                        hx: rd.hx,
                        hy: rd.hy,
                        hz: rd.hz,
                        dreh: rd.dreh || 0,
                        s: rd.s || 1, // das Maß der Ecke (das Rad der Ecke 0 gestreckt)
                        welt: I, // die Welt-Skala der Vorlage (geteilt)
                    },
                    _eigen: ecke === 0 ? lf._eigen : false, // die verschmolzene Geometrie gehört EINER Ecke
                });
            });
            leaves.splice(i, 1, ...ecken);
        }
        return leaves;
    }
    // DIE FLÜGEL-INSTANZ (1310-4, OMEN): porta-core baut Vorder- und Hinterflügel einer Seite mit DERSELBEN Funktion
    // (`makeLeaf(seite, ±zFace)`); gebacken liegen sie bit-gleich um 2·zFace versetzt (Lage und Normalen, gemessen an allen
    // sieben Genesis-Toren), und doch zeichnete jeder Flügel × Stoff eine eigene Gruppe (40 am Ring, CPU-Takt p95 −0,8 ms in
    // EINER Sitzung ohne sie). Wiederholt ein Flügel einen früheren gleichen Stoffs und Wurf-Rechts nur verschoben
    // (`_geoVerschoben`), zeichnet er dessen Geometrie als weitere Instanz derselben Gruppe: sein Leaf trägt die Verschiebung
    // in `localMatrix` und in `tuer.basis` — der Schwenk-Träger dreht um SEIN Scharnier und setzt die Gestalt dann an ihren
    // Platz (`_tickTorFluegel`). Die Drehung bleibt in der Instanz-Matrix: ein Schwung kostet je Flügel eine Matrix, nie die
    // Ecken (die Drehung in der Geometrie kostete beim Gehen am Ring +2,9 ms CPU-Takt p95 und fiel). Links und rechts sind
    // Spiegel mit eigener Teilung — sie bleiben zwei Gestalten.
    _foundryFluegelInstanz(group, leaves) {
        const vorlagen = [];
        for (let i = 0; i < leaves.length; i++) {
            const lf = leaves[i];
            if (!lf.tuer || lf.rad || lf.teil) continue;
            let treffer = null;
            for (const v of vorlagen) {
                if (v.mat !== lf.mat || v.castShadow !== lf.castShadow || v.teilWirft !== lf.teilWirft) continue;
                const d = AnazhRealm._geoVerschoben(v.geom, lf.geom);
                if (d) {
                    treffer = { v, d };
                    break;
                }
            }
            if (!treffer) {
                vorlagen.push(lf);
                continue;
            }
            const basis = new THREE.Matrix4().makeTranslation(treffer.d[0], treffer.d[1], treffer.d[2]);
            leaves[i] = Object.assign({}, lf, {
                geom: treffer.v.geom,
                leafKey: treffer.v.leafKey,
                localMatrix: new THREE.Matrix4().multiplyMatrices(lf.localMatrix, basis),
                tuer: Object.assign({}, lf.tuer, { basis }),
                _eigen: false, // die Geometrie gehört der Vorlage
            });
        }
    }
    // Ist b dieselbe Geometrie wie a, nur verschoben? Die Regel ist die des Budget-Gesetzes (phyto-core `budgetGestaltVersatz`:
    // derselbe Index, jede Spur gleich, die Lage um EINEN Vektor versetzt) — so zählt das Gesetz, was der Wirt zeichnet
    // (gate:sippen-wirt). Der Wirt legt nur die Gestalt der Puffer davor (gleiche Attribut-Namen und Spurbreiten, kein
    // verschränkter Puffer, derselbe Zeichen-Bereich). Gibt den Vektor oder null.
    static _geoVerschoben(a, b) {
        const pa = a.attributes.position;
        const pb = b.attributes.position;
        if (a === b || !pa || !pb || pa.isInterleavedBufferAttribute || pb.isInterleavedBufferAttribute) return null;
        if (pa.itemSize !== 3 || pb.itemSize !== 3 || pa.count !== pb.count) return null;
        if (a.drawRange.start !== b.drawRange.start || a.drawRange.count !== b.drawRange.count) return null;
        const namen = Object.keys(a.attributes)
            .filter((k) => k !== "position")
            .sort();
        if (namen.length + 1 !== Object.keys(b.attributes).length) return null;
        for (const k of namen) {
            const x = a.attributes[k];
            const y = b.attributes[k];
            if (!y || x.isInterleavedBufferAttribute || y.isInterleavedBufferAttribute || x.itemSize !== y.itemSize)
                return null;
        }
        const sicht = (g) => ({
            pos: g.attributes.position.array,
            idx: g.index ? g.index.array : null,
            spuren: namen.map((k) => g.attributes[k].array),
        });
        return globalThis.__phytoCore.budgetGestaltVersatz(sicht(a), sicht(b));
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_studio_gestalt]);

// ===== ATLAS · Studio/gestalt — Außen-Konstanten =====
// Foundry-Cache-LRU-Deckel: max distinkte Körper (`_foundryKoerperKey`: Art|Gestalt|LOD[|ov]) im Speicher. Ein BOOT
// räumt nie (V18.527): bei 256 räumte die LRU im Boot 162 Einträge (headless, 16 Gestalten je Art) — die Räumung löschte
// `requested`, die Neu-Anfrage traf die eben geschriebene Platte. Mit den Budget-Gestalten hält ein Boot ~230 Körper;
// 512 lässt das Doppelte Luft. Den Speicher deckelt FOUNDRY_CACHE_BYTES (das Gewicht), dieser Deckel die Zahl.
AnazhRealm.FOUNDRY_CACHE_CAP = 512;
// Foundry-Cache-GEWICHTS-DECKEL: `_foundryCacheSet` bilanziert die typed-array-Bytes je Eintrag
// (`_cacheBytes`) und räumt LRU, bis Byte-Budget UND Entries-Cap stehen (ein Eintrags-Zähler ist
// byte-blind: Haus-L0 ≈ 7–8 MB, Blume wenige KB). Die Kappe MUSS über dem Ring-Working-Set liegen
// (~351 MB @ Ring 4) — darunter fallen gewärmte Assets vor dem Konsum (gate:foundry-crossfade).
// Räumung graziös (re-anfragbar; _liveRefs: nie ein sichtbarer Baum).
AnazhRealm.FOUNDRY_CACHE_BYTES = 512 * 1024 * 1024;
// Proaktiver Dock, zwei Kosten: ein GEDOCKTES Asset (schon im Cache) ist ein billiger
// WebGPU-Instance → viele je Idle-Tick; ein nicht gedocktes löst einen Studio-Bake aus (das iframe
// ist EIN Thread) → streng limitiert, damit die Bake-Schlange nicht flutet.
AnazhRealm.FOUNDRY_PLACE_PER_TICK = 48; // gedockte Assets (billiger Instance) je Frame im Leerlauf
AnazhRealm.FOUNDRY_BAKE_REQ_PER_TICK = 3; // NEUE Studio-Bake-Anfragen je Frame (Ein-Thread-Schlange schonen)
// Die Gestalten-Zahl einer Art aus dem Kern (`PORTAL_RENDER_CONFIG.lod.budget.gestalten`, synchron): die Budget-Zeile der
// Art, sonst '*' — dieselbe Regel wie `_foundryGestalten` am Buch (das Buch mischt die Zeilen der Zweit-Kerne hinzu, die
// Fels-Arten tragen nur die Zeilen dieses Kerns). Leser: der Fels-Blocker (`_felsBlockerParts`).
AnazhRealm._studioGestaltenKern = function (preset) {
    const tc = typeof globalThis !== "undefined" ? globalThis.__terrainCore : null;
    const rc = tc ? tc.PORTAL_RENDER_CONFIG : null;
    const G = rc && rc.lod && rc.lod.budget ? rc.lod.budget.gestalten : null;
    if (!G) return AnazhRealm._kernPflichtBruch("terrain:PORTAL_RENDER_CONFIG.lod.budget.gestalten");
    const V = Number.isInteger(G[preset]) && G[preset] >= 1 ? G[preset] : G["*"];
    if (!(Number.isInteger(V) && V >= 1)) return AnazhRealm._kernPflichtBruch("terrain:lod.budget.gestalten['*']");
    return AnazhRealm._solitaerVon(preset, V) || V;
};
// WÄHLT DER ORT DIE GESTALT DIESER ART? (K20, w4-b-streu) — nur, wo die Art einen Solitär trägt (die Gestalt T = V+1 des
// Kerns, `_foundryGestaltSame`); jede andere behält ihren Samen. Die EINE Frage vor dem Gedächtnis des Orts (`_ortGestaltSame`)
// und vor dem Eimer: gemerkt je Art an der Gestalten-Tafel des Kerns. Bis w4-b-streu baute jede Frage nach Fels, Blume und
// Strauch ihren Schlüssel aus fünf Zahlen und fragte das Gedächtnis, um den Samen zurückzubekommen.
AnazhRealm._ortWaehlt = function (preset) {
    const tc = typeof globalThis !== "undefined" ? globalThis.__terrainCore : null;
    const L = tc && tc.PORTAL_RENDER_CONFIG ? tc.PORTAL_RENDER_CONFIG.lod : null;
    const G = L && L.budget ? L.budget.gestalten : null;
    let M = AnazhRealm._ortWaehltMerk;
    if (!M || M.G !== G) M = AnazhRealm._ortWaehltMerk = { G, je: new Map() };
    let ja = M.je.get(preset);
    if (ja === undefined) {
        const T = AnazhRealm._studioGestaltenKern(preset);
        M.je.set(preset, (ja = T >= 2 && AnazhRealm._solitaerVon(preset, T - 1) === T));
    }
    return ja;
};
// Die Gestalt des Solitärs einer Art mit V Bestand-Gestalten (K20, phyto-core `solitaerGestalt`: V+1 für eine Baum-Art mit
// V ≥ FREISTAND.ab), 0 = die Art trägt keinen. Leser: `_foundryGestalten`, `_studioGestaltenKern`, `_ortWaehlt`.
AnazhRealm._solitaerVon = function (preset, V) {
    const tc = typeof globalThis !== "undefined" ? globalThis.__terrainCore : null;
    const rec = tc && tc.PHYTO_PRESETS ? tc.PHYTO_PRESETS[preset] : null;
    if (!rec || rec.kind !== "tree") return 0;
    const PC = globalThis.__phytoCore;
    if (!PC || typeof PC.solitaerGestalt !== "function") return AnazhRealm._kernPflichtBruch("phyto:solitaerGestalt");
    return PC.solitaerGestalt(rec.kind, V);
};
// DER BEDARF DER HÜLLEN (`_huellenBedarf`): der waagrechte Weg des Spielers (m), ab dem er Bäume berühren kann (weniger als ein
// Schritt), und der Kreis um ihn (m), in dem eine wartende Hülle wächst — die Reichweite einer Baum-Hülle (bis ~10 m vom Stamm)
// plus ~3 s Spurt bei je Takt einer neuen Gestalt
AnazhRealm.HUELLE_LEIB_M = 0.05;
AnazhRealm.HUELLE_BEDARF_M = 32;
// DIE EINE BEIPACK-KARTE der Foundry-Antwort (`_foundryBuildGroup`): Beipack-Name → das Feld der Gruppe (der Flat reicht es
// als `huelle` · `fern` weiter). `__huelle` (Welle L) die Kollision der gezeigten Stufe, `__fern` (S3) die Fernform der Stufe 3
// — beide in der EINEN Hüllen-Form (docs/studio-vertrag.md N5, der Leser `_huelleVon`); `__mass` (K20) der Hub des Schafts
// und (physik.K2 Staffel 2) der Umriss des Wagens, den der Flat als `mass` weiterreicht (`_wagenMassSetzen`),
// `__krone` (D10) die gezeichnete Krone eines Baums oder Strauchs (das Kronen-Buch, `_foundryBaumKrone`).
AnazhRealm.FOUNDRY_BEIPACK = Object.freeze({
    __huelle: "_huelle",
    __fern: "_fern",
    __mass: "_mass",
    __krone: "_krone",
});
// DIE PHASEN DES VORRATS (`_foundryPrefetchLibrary`, Merker `f._vorrat`): er wartet auf das erste Weltbild, dann bestellt er;
// durch ist er false. Jeder Leser (Kalt-Zeile, Warm-Anker, gate:ankunft) nennt die Phase, nie nur „an".
AnazhRealm.VORRAT_PHASE = Object.freeze({ wartet: "wartet auf das erste Bild", bestellt: "bestellt" });
// DIE STEHENDE ECKE (w28-nadel-laub, `_foundryBuildMesh`): der Typ der Jahres-Ecke eines Teils, dem die Schale keine Ecken lässt
// (die Nadel) — kein Typ des Gesetzbuchs (SAISON_GESETZ `typ`: Laub 1, Blüte 3, Halm 4; „Rinde 0, Nadel 2 … stehen"): sie steht
// (`_jahrLage`: nur Laub und Blüte ziehen sich auf ihre Mitte) und tönt nie (`_foundryTreeMaterial`).
AnazhRealm.JAHR_STEHT = -1;
// DIE ARTEN DES JAHRS (w28-baum-programm, `_foundryBuildMesh`): Laub, Karte und Wurf — ihr Stoff liest das Jahr je Ecke
// (`_jahrLage`, der Ton), jeder ihrer Teile trägt darum Ecken (geliefert oder stehend); der Wind webt das Jahr in Laub- und
// Ast-Knoten (`_baumWindStoff`), der Bau-Satz trägt die Ecken des Wurfs (`BAU_WURF_JAHR_ATTR`).
AnazhRealm.JAHR_ARTEN = Object.freeze(["foliage", "foliageTex", "schatten"]);
// HOLZ IST HART (w28-strauch-gestalt, `_baumGestaltTeile`): je Art des Pflanzen-Kerns (PHYTO_PRESETS kind), woran sich ein Leib
// stößt — "skelett" das verholzte Skelett der Gestalt (der Baum: Stamm und Äste — sie tragen, was oben geschieht: der Leib auf
// dem Ast, die Luft-Sperre, das Tier; das Totholz), "horst" das Holz der Triebe am Boden (die Füße der Wurzel-Läufe, so hoch wie
// ihre Ketten: Strauch und Gestrüpp, deren dünne Ruten nicht tragen), null keine Kollision (ohne verholzte Triebe).
AnazhRealm.HOLZ_IST_HART = Object.freeze({
    tree: "skelett",
    shrub: "horst",
    brush: "horst",
    deadwood: "skelett",
    fern: null,
    flower: null,
    grass: null,
    reed: null,
});
