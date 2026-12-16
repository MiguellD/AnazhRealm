class AnazhRealm_koerper_leib {
    // ===== ATLAS · Koerper/leib — Rig · Gang und IK · Ofen-Guss · Tier-Animation =====
    // Genom-Roller: aus EINEM Seed ein deterministisches Körper-Genom (Geschlecht · Statur · Muskel ·
    // Kopf-Verhältnis · Größe · Haut · Haar · Kleid) — gleicher Seed → gleicher Körper auf allen Peers.
    // KONVERGENZ II — die Paletten wohnen im Gesetzbuch (koerper-core SKIN_TONES · HAIR_COLORS · CLOTH_COLORS): der Roller
    // PICKT ihre SCHLÜSSEL, die Dials tragen sie in den EINEN Farb-Münzer (`_menschGussFarben`) und den Guss — kein Hex-Zwilling.
    // Das Haar der Natur: die Töne, deren Farbton im Braun-Orange liegt (≤ 50°) oder die kaum gesättigt sind (Schwarz, Grau,
    // Weiß) — die Färbe-Töne der Palette (Blau, Pink, Teal) trägt nur, wer sie im Studio wählt. Leser: die Gestalten jeder
    // Siedlung (`_bewohnerGestalten`) und jeder Bewohner (`_bewohnerGenome`). Kalter Kern → lauter Bruch (fail-closed).
    // DAS ALTER (koerper ALTER_GESETZ, mensch.geist.generationen): `epoche` = { jahr } der Siedlung, dazu entweder `gestalt`/`von`
    // (die Gestalten: geschichtet über die Pyramide) oder `rang`/`n` (der Bewohner: sein Platz im Haushalt seines Hauses).
    _rollHumanoidGenome(seed, epoche) {
        const g = this._rollGenome(String(seed == null ? "h0" : seed), "humanoid");
        const core = typeof window !== "undefined" && window.__koerperCore;
        if (!core || !core.SKIN_TONES || !core.HAIR_COLORS || !core.CLOTH_COLORS || !core.HAAR_KAPPE)
            return AnazhRealm._kernPflichtBruch("koerper:SKIN_TONES/HAIR_COLORS/CLOTH_COLORS/HAAR_KAPPE");
        if (!core.BAU_GESETZ || typeof core.bauWurf !== "function" || typeof core.kopfWurf !== "function")
            return AnazhRealm._kernPflichtBruch("koerper:BAU_GESETZ/kopfWurf");
        if (!core.ALTER_GESETZ || typeof core.alterLeib !== "function")
            return AnazhRealm._kernPflichtBruch("koerper:ALTER_GESETZ");
        const J = this._bewohnerJahre(g, epoche);
        const sex = g.axis("sex");
        const gen = {
            sex,
            build: g.axis("build"),
            muscle: Math.max(0, Math.min(1, g.axis("muscle") * 0.65 + g.axis("build") * 0.35)),
            // DER KOPF (koerper `kopfWurf`, ANSUR II): gehäuft um die Mitte, die Frau größer zu ihrer Höhe — der erste Strom ist der
            // alte „head“ (bis leib-ruhe 19 gleich verteilt 0,92–1,16): wer einen großen Kopf trug, trägt eher weiter einen
            headRatio: core.kopfWurf([g.axis("head"), g.axis("1:head"), g.axis("2:head")], sex),
            // DIE KÖRPERHÖHE (mensch.K4, die EINE Quelle der Höhe jedes Bewohners): ±8 % um 0,215 (1,72 m), die Summe zweier
            // Achsen — gehäuft um die Mitte wie die Größen einer Menge, nie über den Rand (bis mensch.K4 0,195–0,235 gleich verteilt,
            // ±9,3 %, und die Liste trug je Person eine zweite Größe ±4 % darüber). Der Mann steht über, die Frau unter der Mitte
            // (ANSUR II 2012: Mann 1 756 mm, Frau 1 629 mm — je 3,75 % um ihr Mittel, voll ab 0,15 der Achse von ihrer Mitte; bis
            // leib-ruhe 27 trug die Höhe kein Geschlecht: zehn Frauen der Welt maßen 1,73 m wie die Männer, ihr Gesicht stand über NIOSH 2004)
            kh:
                0.215 *
                (1 + 0.0375 * Math.max(-1, Math.min(1, (0.5 - sex) / 0.15))) *
                (1 + 0.08 * (g.axis("height") + g.axis("hoehe") - 1)),
            skinTone: this._hautTon(core.SKIN_TONES, this._herkunftBreite(epoche), g.axis("skin"), g.axis("haut2")),
            hairColor: this._haarTon(core.HAIR_COLORS, this._herkunftBreite(epoche), g.axis("hair")),
            topColor: g.pick("top", Object.keys(core.CLOTH_COLORS)),
            bottomColor: g.pick("bottom", Object.keys(core.CLOTH_COLORS)),
            shoeColor: g.pick("schuh", Object.keys(core.CLOTH_COLORS)),
            // DIE GESTALT ÜBER DIE FARBE HINAUS (mensch.K4): der Schnitt des Haars (die Stile mit Volumen, koerper HAAR_KAPPE),
            // seine Länge und Fülle, das Alter (das Gesicht altert, die Haltung mit ihm) — die Gestalten einer Siedlung lesen
            // sie (`_bewohnerGestalten`), ihre Bewohner wählen nach ihnen (`_bewohnerGenome`)
            schnitt: g.pick("schnitt", Object.keys(core.HAAR_KAPPE)),
            haarLaenge: g.range("haarLaenge", 0.7, 1.4),
            haarFuelle: g.range("haarFuelle", 0.8, 1.3),
            // (das Alter der Epoche, koerper ALTER_GESETZ — bis generationen-band 0,05–0,5 auf dem Regler, 21–49 J: kein Kind, kein Greis)
            alter: core.alterRegler(J),
            // DAS GESICHT (mensch.K4): die Achsen des Gesichts-Gesetzes (koerper GESICHT_GENOM) — die Größe des Auges, die Breite
            // des Munds, die Höhe der Brauen, der Haar-Ansatz; der Kern rechnet ihre Bereiche, die Dials tragen sie in den Guss
            auge: g.axis("auge"),
            mund: g.axis("mund"),
            braue: g.axis("braue"),
            haaransatz: g.axis("haaransatz"),
        };
        // DER BAU (w28-leib-genom, koerper BAU_GESETZ — das Skelett aus dem Genom): je Achse des Gesetzes (die Länge der Beine und
        // der Arme, der Abstand und die Höhe der Schultern) ihr Wurf aus eigenen Strömen, in σ um den Kanon. Die Dials tragen ihn
        // (KOERPER_DIAL_MAP) in JEDEN Leser des Leibs: den Guss, den Punkt im Leib-Raum der Menge, die Knochen des nahen Leibs.
        // Bis hier rollte das Genom nur das Weiche und die Größe — jeder Bewohner trug das Skelett des Kanons. (Der Zähler des
        // Stroms steht VORN im Namen: der Hash des Rollers mischt ein letztes Zeichen kaum — hinten angehängt waren die drei Ströme
        // einer Achse zu 0,97 dieselbe Zahl, die Achse streute σ 1,66 statt 1, jeder fünfte Bewohner stand am Rand der Spanne.)
        for (const a of core.BAU_GESETZ.achsen)
            gen[a.achse] = core.bauWurf(
                Array.from({ length: core.BAU_GESETZ.wurf }, (_, i) => g.axis(i + ":" + a.achse))
            );
        // DAS GESICHT IN SEINEN BÄNDERN (mensch.leib.gesicht, koerper GESICHT_STREUUNG — NIOSH 2004, Tafel 8): je Achse des Gesetzes
        // (Breite und Länge des Gesichts, Breite und Vorsprung der Nase, Mund, Kieferwinkel) ihr Wurf aus eigenen Strömen, in σ um das
        // Mittel des Geschlechts; die Dials tragen ihn (KOERPER_DIAL_MAP) in den Guss. Bis hier trug jeder Bewohner dasselbe Gesicht.
        if (!core.GESICHT_STREUUNG || typeof core.gesichtWurf !== "function")
            return AnazhRealm._kernPflichtBruch("koerper:GESICHT_STREUUNG");
        for (const a of Object.keys(core.GESICHT_STREUUNG.achsen))
            gen[a] = core.gesichtWurf(
                Array.from({ length: core.GESICHT_STREUUNG.wurf }, (_, i) => g.axis(i + ":" + a))
            );
        // DER LEIB ZUM ALTER (koerper `alterLeib`): das Kind trägt seinen Wuchs — die Höhe, den Kopf über ihr, die kürzeren Beine des
        // Baus —, der Greis sein ergrautes Haar; die Dials tragen beides in jeden Leser des Leibs (Guss, Menge, Knochen)
        return core.alterLeib(gen, J, g.axis("grau"), g.axis("weiss"));
    }
    // DIE JAHRE EINES MENSCHEN (koerper `epochenAlter`) aus dem Strom „alter" seines Genoms g und seiner Epoche — die EINE Rechnung,
    // die sein Genom (`_rollHumanoidGenome`) und seine Rolle (`_bewohnerListe`: das Kind) lesen
    // Nennt die Herkunft kein Jahr (ohne Epoche, oder `{ breite }` allein: ein Mensch ohne Siedlung), trägt sein Samen es (koerper
    // `epochenAlter`, der Strom „epoche“); ein genanntes Feld `jahr` ohne Zahl bricht laut (die Siedlung reicht `plan.jahr`).
    _bewohnerJahre(g, epoche) {
        const core = window.__koerperCore;
        const E = epoche || {};
        if (!("jahr" in E))
            return core.epochenAlter(undefined, g.axis("alter"), undefined, undefined, g.axis("epoche"));
        if (E.gestalt != null) return core.epochenAlter(E.jahr, (E.gestalt + 0.5) / E.von);
        return core.epochenAlter(E.jahr, g.axis("alter"), E.rang, E.n);
    }
    // DIE HAUT FOLGT DER SONNE DER HERKUNFT (saaten-sitzung, Karte 2 mensch.kopplung.leib#2): der Hautton eines Menschen ist der Ort
    // seiner Herkunft unter der UV-Last seiner Breite φ, nicht ein Wurf aus der Palette. UV(φ) = cos(φ)^H.uvExp relativ zum Äquator
    // (Jablonski & Chaplin 2000, J Hum Evol 39:57 — die jährliche UVMED fällt von 1 am Äquator auf ≈ 0,5 bei 40° und ≈ 0,2 bei 60°;
    // Hautreflexion gegen UVMED r = −0,93) legt die Mitte auf die Töne der Palette, geordnet nach ihrer Helligkeit (die Palette selbst,
    // koerper SKIN_TONES — kein Zahlensatz daneben); die Streuung im Volk H.sigma Stufen (Relethford 1997, Am J Phys Anthropol 104:449
    // — innerhalb eines Volks ≈ 3 Einheiten Reflexion gegen ≈ 45 zwischen den Völkern: 0,067 der Spanne × 7 Stufen). u1, u2: die Ströme
    // „skin“ und „haut2“ des Genoms (Box-Muller). Leser: `_rollHumanoidGenome` (jedes Genom: Bewohner, Gestalten, Gäste).
    _hautTon(TONE, breite, u1, u2) {
        if (!Number.isFinite(breite)) throw new Error("HAUT: die Herkunft ohne Breite (fail-closed)");
        const H = { sigma: 0.47 }; // HAUT: die Streuung im Volk (Stufen)
        const hell = (k) => {
            const c = TONE[k].hex;
            return 0.2126 * ((c >> 16) & 255) + 0.7152 * ((c >> 8) & 255) + 0.0722 * (c & 255);
        };
        const reihe = Object.keys(TONE).sort((a, b) => hell(b) - hell(a));
        const uv = this._uvLast(breite);
        const z = Math.sqrt(-2 * Math.log(Math.max(1e-12, 1 - u1))) * Math.cos(2 * Math.PI * u2);
        const i = Math.round(uv * (reihe.length - 1) + H.sigma * z);
        return reihe[Math.max(0, Math.min(reihe.length - 1, i))];
    }
    // DIE UV-LAST DER HERKUNFT relativ zum Äquator: cos(φ)^2,5 (Jablonski & Chaplin 2000, s. `_hautTon`) — Haut und Haar lesen sie
    _uvLast(breite) {
        return Math.pow(Math.max(0, Math.cos(breite)), 2.5);
    }
    // DAS HAAR DER NATUR (leib-ruhe-1 16): die Anteile eines Volks, nie ein gleicher Wurf über die Palette — Morgan et al. 2018
    // (Nat Commun, UK Biobank, n = 343 884 weiße Briten, Breite ≈ 53°, Tafel 1): rot 4,6 % · blond 11,5 % · hellbraun 41,1 % ·
    // dunkelbraun 37,2 % · schwarz 4,2 %. Die Palette teilt blond (Blond 10 · Platin 1,5) und hellbraun (Braun 36,6 · Kastanie 4,5).
    // Unter mehr Sonne als an der Quelle wächst das Schwarz mit der UV-Last wie die Haut (`_uvLast`: bei 53° 0,28, am Äquator 1 —
    // dort trägt jeder schwarzes Haar). Grau und Weiß legt allein das Alter an (koerper `alterLeib`, ALTER_GESETZ.grau ab 45 J), die
    // Färbe-Töne (Blau, Pink, Teal) nur, wer sie im Studio wählt. Bis hier fiel das Haar gleich über die sieben Töne der Natur: in
    // Fresnid trugen 5 der 8 Typen Rot oder Kastanie, 19 von 47 Bewohnern. u: der Strom „hair“ des Genoms.
    _haarTon(PAL, breite, u) {
        const A = { ginger: 4.6, blond: 10, platinum: 1.5, chestnut: 4.5, brown: 36.6, darkbrown: 37.2, black: 4.2 }; // HAAR: Morgan 2018
        const uvQ = this._uvLast((53 * Math.PI) / 180);
        const s = Math.max(0, Math.min(1, (this._uvLast(breite) - uvQ) / (1 - uvQ)));
        const keys = Object.keys(A);
        for (const k of keys) if (!PAL[k]) throw new Error("HAAR: der Ton „" + k + "“ fehlt der Palette (fail-closed)");
        const summe = keys.reduce((a, k) => a + A[k], 0);
        const w = keys.map((k) => (A[k] / summe) * (1 - s) + (k === "black" ? s : 0));
        let x = u;
        for (let i = 0; i < keys.length; i++) if ((x -= w[i]) < 0) return keys[i];
        return keys[keys.length - 1];
    }
    // DIE BREITE DER HERKUNFT (rad): die Epoche nennt sie (`breite`, die Probe einer fremden Planeten-Saat am Anker ihres Planeten), sonst
    // ist es die Breite dieser Welt — derselbe Leser wie die Sonne (`_sonnenBahn`: der Anker des Planeten, bis er antwortet der Ort der
    // Bühne). Ein Mensch dieser Welt steht unter ihrer Sonne.
    _herkunftBreite(epoche) {
        if (epoche && epoche.breite !== undefined) return epoche.breite;
        return this._sonnenAnker ? this._sonnenAnker.breite : __weltLicht.BUEHNE_BAHN.breite;
    }
    // Genom→Dial-Brücke: der EINE Bau-Pfad ist bauMensch(dials); die Brücke invertiert die
    // KOERPER_DIAL_MAP-Zeilen (EINE Quelle, kein zweiter Zahlensatz). height = kh/PLAYER-Einheit; die Paletten-Schlüssel des
    // Genoms (Haut, Haar, Kleid) reisen als die String-Wahlen des Studios.
    _dialsAusGenom(g) {
        const core = typeof window !== "undefined" && window.__koerperCore;
        const start = core.START_PARAMS;
        const d = Object.assign({}, start);
        const MAP = AnazhRealm.KOERPER_DIAL_MAP;
        for (const row of MAP) {
            if (!row || !Number.isFinite(row.base) || !Number.isFinite(row.mul) || row.mul === 0) continue;
            if (row.axis === "khMul") {
                const kh = Number.isFinite(g.kh) ? g.kh : AnazhRealm.PLAYER_KH;
                d[row.dial] = (kh / AnazhRealm.PLAYER_KH - row.base) / row.mul;
            } else if (Number.isFinite(g[row.axis])) {
                d[row.dial] = (g[row.axis] - row.base) / row.mul;
            }
        }
        for (const k of ["skinTone", "hairColor", "topColor", "bottomColor", "shoeColor"])
            if (typeof g[k] === "string") d[k] = g[k];
        return d;
    }

    // koerper-core.bauMensch liefert den EINEN Teile-Baum, morphAuf trägt die Regler; der Stamm baut
    // keinen eigenen Körper, er hängt sein Rig an die GELENK-GRUPPEN des Baums. Rückgabe
    // { mesh, rig, kh, bones:[] }; mesh in Welt-Maß (f = 8·0.2125/6 je Lab-Einheit, Größe via charScale).
    _buildHumanoidRig(g) {
        // Template aus dem Mensch-Ofen (Foundry wie Kreatur/Pflanze, memo je Dials+Farben); der Körper ist
        // ein CLONE (Geometrien + Materialien geteilt). Signatur + Rückgabe bleiben stabil für
        // Animator/Equip/Werkstatt/Peers.
        if (typeof THREE === "undefined") return null;
        g = g || {};
        const kh = g.kh || AnazhRealm.PLAYER_KH;
        const oy = g.oy || 0;
        const core = typeof window !== "undefined" && window.__koerperCore;
        if (
            !core ||
            typeof core.bauMensch !== "function" ||
            typeof core.morphAuf !== "function" ||
            typeof core.leibRig !== "function"
        ) {
            this.log(
                "KÖRPER-KERN KALT: koerper-core.bauMensch/leibRig fehlt — ohne Gesetzbuch kein Mensch (fail-closed).",
                "ERROR"
            );
            return null;
        }
        const dials = Object.assign({}, core.START_PARAMS, g.bmDials || this._dialsAusGenom(g));
        // BOOT-LITERAL-ABSCHIED (18.07.): ohne explizite Guss-Farbe greift die
        // Anker-Palette des Gesetzbuchs (fail-closed — der Kern ist oben schon
        // als warm bewiesen, die Tabellen sind Vertragsfläche).
        const anker = this._menschAnkerFarben();
        if (!anker && (typeof g.skinColor !== "number" || typeof g.hairColor !== "number")) {
            this.log("KÖRPER-KERN ohne Paletten (SKIN_TONES/HAIR_COLORS) — fail-closed, kein Ersatz-Ton.", "ERROR");
            return null;
        }
        const skinCol = typeof g.skinColor === "number" ? g.skinColor : anker.skin;
        const hairCol = typeof g.hairColor === "number" ? g.hairColor : anker.hair;
        // DIE GROBSTUFE TRÄGT DEN LEIB VOR DEM BILD (B5): liegt vor dem ersten Weltbild nur die Grobstufe im Memo (die feine
        // bestellt `_ofenSpielerVorlagen` erst nach dem Bild), ist sie die Nah-Gestalt — nie ein Haupt-Faden-Guss der feinen
        // (K60-2: 2,4 s); die feine tauscht der Leerlauf ein (`_leibFeinTausch` im Vorbau)
        const memo = AnazhRealm._tierOfenMemo;
        const grob =
            g.eigen !== true &&
            !this.state._weltbildDa &&
            !!memo &&
            memo.has(this._ofenMenschKey(dials, skinCol, hairCol, 1)) &&
            !memo.has(this._ofenMenschKey(dials, skinCol, hairCol, 0));
        const t0 = this._ofenMenschTemplate(dials, skinCol, hairCol, grob ? 1 : 0, g.eigen === true);
        if (!t0 || !t0.teile || !t0.teile.mensch) {
            this.log("Mensch-Ofen fiel aus (kalter Kern?) — fail-closed, kein Ersatz-Körper.", "ERROR");
            return null;
        }
        const klon = t0.root.clone(true);
        const teile = {};
        klon.traverse((n) => {
            if ((n.isGroup || n.isBone) && n.name) teile[n.name] = n;
        });
        AnazhRealm._ofenKlonRebind(klon, teile);
        const f = (8 * AnazhRealm.PLAYER_KH) / 6.0;
        const wrap = this._leibHuelle();
        wrap.scale.setScalar(f);
        // DIE SOHLE STEHT AUF oy (Gelände H5, Labor = Welt): der Kern stellt den Knöchel trochanterY − Bein über den Ursprung der
        // Vorlage, die Sohle footBelowAnkle darunter — das Labor erdet über footBelowAnkle, die Welt setzt die tiefste Fläche der
        // Vorlage in der Ruhe-Pose (die flache Sohle des Schuhs) auf oy. Bis H5 stand der Leib mit dem Ursprung auf oy, die
        // Sohle 2,6 cm unter der Sohle der Kapsel (gate:koerper-stand K8 fuss, Median −1,3 cm an der Wiese).
        wrap.position.y = oy - f * AnazhRealm._ofenSohleY(t0);
        wrap.add(klon);
        wrap.userData._creatureSkin = true; // die 1st-Person-Regel deckt den GANZEN Leib (wie zuvor die Haut)
        wrap.userData.hautTon = skinCol; // die EINE Farb-Wahrheit für Leser (Band/Tint — Genom/Studio-Zahl)
        // Die Grobstufe aus derselben Pipe (lod 1, gelenkig — dasselbe Gesetz wie das Tier, `_gelenkGestalt`): unter
        // DEMSELBEN Wrap an die Knochen der feinen gebunden, Wurf und Stufen-Grenze aus der Kern-Zeile; fehlt sie, gibt
        // es keinen Menschen (fail-closed).
        const t1 = this._ofenMenschTemplate(dials, skinCol, hairCol, 1, g.eigen === true);
        const gelenk = this._gelenkGestalt(core, "koerper", wrap, klon, teile, t1);
        if (!gelenk) {
            this.log("Mensch: ohne gelenkige Grobstufe kein Körper (fail-closed).", "ERROR");
            return null;
        }
        gelenk.nahStufe = grob ? 1 : 0; // die Stufe, die nah trägt — die Grobstufe wartet auf den Tausch
        wrap.userData._gelenk = gelenk;
        this._gelenkStufe(wrap, 0);
        // der Leib meldet sich bei seinen Vorlagen an (die Grenze des Ofen-Memos, `_ofenVorlage`)
        this._ofenVorlagenBinden(wrap, [t0, t1]);
        const P2 = (n2) => teile[n2] || null;
        // DAS RIG IST DAS DES KERNS (koerper `leibRig`, w28-mensch-samen): die EINE Zuordnung der Gelenke samt der Ruhe der Arme —
        // die Knochen des Klons stehen hier in der Bind-Pose des Gusses (`_armRuhe`: der Arm hängt am Rumpf); die neutrale Pose
        // stellt sie (`leibRigNeutral`). Bis hier trug der Wirt die Zuordnung selbst und stellte jede Schulter auf 0.
        const rig = Object.assign(core.leibRig(teile), {
            // kh in BAUM-Einheiten: der Animator schreibt ·kh-Welt-Beträge auf Knoten
            // UNTER wrap(·f) — kh/f hält die Amplituden welt-gleich.
            kh: kh / f,
            _baum: true,
            _morphDials: dials,
            // Die Hand-Mitte je Handgelenk (Ofen-Beipack, Hand-Raum): dort sitzt der Griff der Faust (_refreshHeldMesh).
            // Eigenes Feld, nie in armL/armR — deren Glieder setzt die Pose je Schlüssel auf neutral.
            handMitte: t0.handMitte || null,
            // trägt die Grobstufe nah (B5), liegt die Hand-Mitte in der feinen Vorlage desselben Leibs (`_leibHandMitte`)
            _feinKey: grob ? this._ofenMenschKey(dials, skinCol, hairCol, 0) : null,
            _skinMat: null, // GEFALLEN mit dem Inline-Bau — die Farb-Wahrheit ist userData.hautTon (Pipe: Vertex-Farben)
        });
        // V18.491.85 — Augen-Welle: iris/lid aus Ofen-Gelenken (fail-closed ohne Refs).
        // Nicht MOTION_RIG_MAP — eigene Welle außerhalb der Knochen-Map.
        rig.irisL = P2("irisL");
        rig.irisR = P2("irisR");
        rig.lidTL = P2("lidTL");
        rig.lidTR = P2("lidTR");
        rig.lidBL = P2("lidBL");
        rig.lidBR = P2("lidBR");
        rig.kiefer = P2("kiefer"); // tag 25: der Unterkiefer (koerper `kiefer`) — seine Drehung öffnet den Mund
        wrap.userData._leibNah = klon; // die Nah-Gestalt (die Masse misst ihre Haut, nie die Fern-Gestalt)
        return { mesh: wrap, rig, kh, bones: [] };
    }

    // DIE SOHLE EINER VORLAGE (Gelände H5): die tiefste Fläche ihrer Teile in der Ruhe-Pose (Rahmen der Vorlage), einmal gemessen —
    // der Leib (`_buildHumanoidRig`) und die Knochen der Vorlage der Menge (`_bewohnerRaumPose`) setzen sie auf die Sohle der Kapsel
    static _ofenSohleY(t) {
        if (Number.isFinite(t.sohleY)) return t.sohleY;
        const box = new THREE.Box3();
        const b = new THREE.Box3();
        t.root.updateMatrixWorld(true);
        t.root.traverse((n) => {
            if (!n.isMesh || !n.geometry || !n.geometry.attributes.position) return;
            if (!n.geometry.boundingBox) n.geometry.computeBoundingBox();
            box.union(b.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld));
        });
        return (t.sohleY = Number.isFinite(box.min.y) ? box.min.y : 0);
    }

    // DIE LEIB-HÜLLE (E2): der Wrap jeder Gelenk-Gestalt (Mensch und Tier, beide Stufen) ist ein BÜNDEL. Ein Leib bewegt sich
    // und atmet in jedem Bild — lose zahlte jedes seiner Teile je Bild den ganzen r184-Weg (Render-Objekt, Pipeline-Prüfung,
    // Zug mit acht Attributen), im Bündel nur seinen Objekt-Gang (Lage, Knochen): gemessen in EINER Welt (Radeon, Regler voll,
    // 24 ABAB-Runden) der lose Weg des Leibs 425 → 66 µs je Takt, das Abspielen +253 µs; CPU-Takt p50 Genesis Third 5,9 → 5,8,
    // Wiese Third 7,7 → 7,6 ms, Ego gleich. Was das Bündel
    // zeichnet, stellt die Projektion je Pass (`_leibBuendelStand`); im Schatten-Pass ist es eine Gruppe (Override-Stoff).
    _leibHuelle() {
        return this._buendelTraegt() ? new THREE.BundleGroup() : new THREE.Group();
    }

    // DER STABILE KNOCHEN-NAME (dieselbe Klasse, die Haut): r184s SkinningNode liest die Knochen-Matrizen jeder
    // SkinnedMesh über `referenceBuffer("skeleton.boneMatrices")` (für die Bewegungs-Spur der Zeit-Auflösung dazu
    // `previousBoneMatrices`) — ohne Namen schreibt der WGSL-Builder `NodeBuffer_<Knoten-id>`, und jeder Knoten-Bau
    // eines Leibs trug seinen EIGENEN Quelltext: der Seelenwechsel in ein Tier kompilierte in der Welt bei JEDEM Wechsel
    // neu (Frost-Wand S2, Radeon +8 Module / +7 Pipelines je Durchgang, GTX +7/+6; zwei Wolf-Leiber unterschieden sich
    // im Vertex-Quelltext nur in `NodeBuffer_512404` ↔ `NodeBuffer_546844`). Je Draw gibt es genau EINE Knochen-Reihe
    // und ihre Vorgängerin → ein fester Name macht gleiche Gestalten gleich: ein Leib zeichnet mit den Programmen, die
    // die Welt für dieselbe Gestalt schon hat. Die Klasse reicht der TSL-Bauer `skinning` (das Bündel exportiert sie
    // nicht an window.THREE): sein Knoten an einer Probe-Haut mit einem Knochen.
    _knochenPufferName() {
        const probeHaut = new THREE.SkinnedMesh();
        probeHaut.bind(new THREE.Skeleton([new THREE.Bone()]));
        const SN = THREE.TSL.skinning(probeHaut).constructor;
        if (typeof SN.prototype.getSkinnedPosition !== "function")
            this.log(
                "KNOCHEN-PUFFER-NAME: r184-SkinningNode.getSkinnedPosition nicht gefunden (Vendor-Drift)",
                "ERROR"
            );
        else if (typeof SN.prototype.getSkinnedNormalAndTangent !== "function")
            throw new Error("KNOCHEN-WURZEL: r184-SkinningNode.getSkinnedNormalAndTangent fehlt (Vendor-Drift)");
        else if (!SN.__anazhName) {
            AnazhRealm._knochenWurzelGesetz();
            const T = THREE.TSL;
            // die Wurzel vor die Knochen (`_knochenWurzelGesetz`): r184 rechnet Lage UND Normale als bindMatrixInverse · Σ … —
            // je Bau steht dort bindMatrixInverse · W_Wurzel (im Vor-Bild W_Wurzel des vorigen Bilds)
            const mitWurzel = (sn, vor, bau) => {
                const roh = sn.bindMatrixInverseNode;
                const w = vor
                    ? sn.__wurzelVorKnoten || (sn.__wurzelVorKnoten = T.reference("skeleton.__wurzelVor", "mat4"))
                    : sn.__wurzelKnoten || (sn.__wurzelKnoten = T.reference("skeleton.__wurzelWelt", "mat4"));
                sn.bindMatrixInverseNode = roh.mul(w);
                try {
                    return bau();
                } finally {
                    sn.bindMatrixInverseNode = roh;
                }
            };
            const lageRoh = SN.prototype.getSkinnedPosition;
            SN.prototype.getSkinnedPosition = function (knochen = this.boneMatricesNode, lage = this.positionNode) {
                if (knochen && knochen.name == null && typeof knochen.setName === "function")
                    knochen.setName(knochen === this.previousBoneMatricesNode ? "knochenMatrixVor" : "knochenMatrix");
                const vor = knochen === this.previousBoneMatricesNode;
                return mitWurzel(this, vor, () => lageRoh.call(this, knochen, lage));
            };
            const normaleRoh = SN.prototype.getSkinnedNormalAndTangent;
            SN.prototype.getSkinnedNormalAndTangent = function (...a) {
                const vor = a.length > 0 && a[0] === this.previousBoneMatricesNode && a[0] != null;
                return mitWurzel(this, vor, () => normaleRoh.apply(this, a));
            };
            SN.__anazhName = true;
        }
    }

    // DIE LEIBER IM VORBAU (Lehre 14, der letzte Schritt von `_vorbauBedienung`): der erste Wechsel in eine Seele, deren Leib
    // die Welt nie zeichnete, baute seine Programme im Spiel-Pfad (GTX, Frost-Wand S2: +5 Module / +4 Pipelines — die Radeon
    // hatte Wölfe schon gezeichnet). Liegt der Ofen-Vorrat (`_ofenVorratSteht`: jede Gattung warm im Memo, der Leib ein Klon
    // ohne Guss), geht je Seele, die der Spieler annehmen kann (jede Tetrapoda-Art und der Mensch), EIN Leib aus der EINEN
    // Leib-Wahl als Gast des Vorbaus in ihre Szene — auf Maßstab 0 — und baut über DIE Erst-Zeichnung ohne Draw. Steht jedes
    // Teil in jedem seiner Pässe (`_vorbauFehlt`), geht er und der nächste kommt; `state._leibWarm` ist das Ereignis. true:
    // jeder Leib steht.
    // DIE EIGENE SEELE ZUERST (w27-takt-gc-2, das Nächste zuerst wie der ganze Planer): ihr Leib ist, was die nächste Eingabe
    // zeigt (Third, der Blick auf sich) — bis hier stand der Mensch am Ende hinter jeder Tier-Art, und sein Leib baute seine
    // sieben Programme der Welt erst, als die Tiere standen (dorf Ego, GTX 1050 eab8e8b3: 50,5–52,3 s nach der Ankunft, die
    // Ich-Bühne hatte dieselben Stoffe für ihr eigenes Ziel schon bei 9 s gebaut); jetzt baut er gleich nach ihr.
    // DIE TIERE DER WELT ALS GAST DER ANKUNFT (Buch Tier): der Leib einer Tier-Seele IST der Leib des Welt-Tiers (die EINE
    // Leib-Wahl baut `bp_koerper_<tier>` über `_buildCreatureGroup`) — sein Programm ist nicht, was die nächste Eingabe zeigt,
    // sondern was die Welt zeigt, sobald ein Tier ans Auge kommt. Bis hier wärmte er als Gast der Bedienung zuletzt, hinter Tuch,
    // stehender Welt, Geistern, Ich-Bühne und Ich (GTX 1050 kalt: `_leibWarm` 6 min nach dem Boot nicht gesetzt), und der erste
    // Bär baute sein Programm am Auge: kalt am Bären (1400/−3568) 58 Bilder ohne Leib. Jetzt geht jede Tier-Art als Gast der
    // Ankunft (`_vorbauGast` "ankunft") gleich nach dem Bild, sobald der Ofen-Vorrat liegt — die eigene Seele zuerst, wenn sie
    // ein Tier ist —, ohne auf die ruhende Eingabe zu warten (`ankunft`: der Ruf der Ankunft, `_vorbauBedienung` vor jedem
    // Tor). Der Mensch bleibt Gast der Bedienung (`bedienung`: der letzte Schritt des Planers) und kommt nach den Tieren: er
    // ist der Leib des Spielers, den die Welt ohnehin zeichnet. true: nichts mehr für diesen Ruf.
    _leibVorwaermen(bedienung = true) {
        const st = this.state;
        if (st._leibWarm) return true;
        if (!st._leibVorwaermung) {
            if (!this._ofenVorratSteht) return false;
            const offen = Object.keys(AnazhRealm.TETRAPODA_SOUL_MAP).map((a) => "bp_koerper_" + a);
            const eigen = offen.indexOf(st.player && st.player.soul);
            if (eigen > 0) offen.unshift(...offen.splice(eigen, 1));
            offen.push("human");
            st._leibVorwaermung = {
                offen,
                leib: null,
                takte: 0,
            };
        }
        const V = st._leibVorwaermung;
        if (!bedienung && (V.leib ? V.leib.name === "vorwaermen:human" : V.offen[0] === "human")) return true;
        if (V.leib) {
            const fehlt = this._vorbauFehlt(V.leib);
            // ein Leib, der in VORBAU_TAKTE Takten nicht ganz steht, ist ein Bruch der Erst-Zeichnung — laut, der nächste kommt
            if (fehlt && ++V.takte < AnazhRealm.VORBAU_TAKTE) return false;
            if (fehlt)
                this._bruchMelden(
                    `LEIB-VORWÄRMEN: ${V.leib.name} steht nach ${V.takte} Takten nicht ganz (${fehlt} Teile)`
                );
            st.scene.remove(V.leib);
            this._disposeSoulGroup(V.leib);
            V.leib = null;
        }
        if (!this._ofenVorratSteht) return false;
        // der Mensch wartet auf den Ruf der Bedienung (die ruhende Eingabe, `_vorbauBedienung`)
        if (V.offen[0] === "human" && !bedienung) return true;
        const name = V.offen.shift();
        if (!name) {
            st._leibWarm = true;
            st._leibVorwaermung = null;
            return true;
        }
        // die Seele einer Art entsteht beim ersten Wechsel aus ihrem Bauplan (`applyPlayerSoulFromBlueprint`): dieselben Teile
        const bp = this.state.blueprints && this.state.blueprints[name.slice(3)];
        const leib = this._leibDerSeele(
            name,
            this._getSoulDef(name) || (bp && { bodyParts: bp.parts }),
            "vorwaermen:" + name
        );
        if (!leib) {
            this._bruchMelden(`LEIB-VORWÄRMEN: kein Leib für „${name}"`);
            return false;
        }
        // er baut ohne Draw als Gast ohne Raum (`_vorbauGast`): das Tier der Welt gleich nach dem Bild, der Mensch nie mitten
        // in der Eingabe
        Object.assign(V, {
            leib: this._vorbauGast(leib, "vorwaermen:" + name, name === "human" || "ankunft"),
            takte: 0,
        });
        return false;
    }

    // DIE GELENK-GESTALT (S3, Lehre 19 — die Grobstufe ist gelenkig, das Standbild fiel an der Wurzel): EIN Wrap trägt
    // beide Klone; die Grobstufe (lod 1) bindet in der Ruhe-Pose an die Knochen der feinen — EIN Skelett je Gestalt (der
    // Ofen bindet jedes ihrer Teile, auch die starren mit Gewicht 1). Den Wurf liest sie aus der Kern-Zeile (`_ofenZeile`):
    // Stufe 0 wirft über `schatten` (1 = die Grobstufe ist ihr Zwilling), die Grobstufe wirft mit ihrem Teil `wurf.seh`,
    // jeder andere Teil nie; die Hysterese `hyst` kommt aus derselben Zeile, die Grenze aus dem Gesetz des Wechsels (`_gelenkGrenzen`:
    // LOD_SCHIRM.fehler je Art × Größe, nie das `ab` der Zeile). Die Grobstufe ist Pflicht:
    // fehlt sie, ihre Zeile oder die Bindung eines Teils, schreit der Bau und liefert nichts (fail-closed).
    _gelenkGestalt(core, kind, wrap, klon, teile, t1) {
        const z0 = this._ofenZeile(core, kind, 0);
        const z1 = this._ofenZeile(core, kind, 1);
        const s1 = z1.zeile;
        if (!t1 || !t1.root || !z0.zeile || z1.stufe !== 1 || !s1 || !(z0.hyst > 0 && z0.hyst < 0.5)) {
            this.log(`GELENK-GESTALT ${kind}: die Grobstufe oder ihre Kern-Zeile (hyst) fehlt — fail-closed`, "ERROR");
            return null;
        }
        const fern = t1.root.clone(true);
        const seh = s1.wurf && Array.isArray(s1.wurf.seh) ? s1.wurf.seh : null;
        const meshes = [];
        const lose = [];
        fern.traverse((n) => {
            if (!n.isMesh) return;
            const namen = n.isSkinnedMesh ? n.userData.__skinJoints : null;
            if (!Array.isArray(namen) || !namen.length || namen.some((nm) => !teile[nm])) lose.push(n.name || n.type);
            n.castShadow = n.castShadow && s1.schatten === 1 && (!seh || seh.indexOf(n.userData.__seh) >= 0);
            meshes.push(n);
        });
        if (lose.length) {
            this.log(
                `GELENK-GESTALT ${kind}: ${lose.length} Teile der Grobstufe ohne Knochen der feinen — fail-closed`,
                "ERROR"
            );
            return null;
        }
        AnazhRealm._ofenKlonRebind(fern, teile); // EIN Skelett: die Grobstufe trägt die Knochen der feinen
        // DAS TUCH IN DER RUHE (haar.K4): hier kommen die Stufen zusammen — der EINE weiche Löser legt das Tuch beider über die
        // Haut beider (`tuchDrapieren`), EINMAL je Vorlage (die Geometrie ist geteilt; jeder Klon trägt das Drapierte)
        if (kind !== "kreatur") this._tuchVorlageDrapieren(klon, fern);
        // EINE Körper-Kugel je Gestalt: die Grobstufe cullt (Bild und Kaskaden) gegen die Kugel der feinen — ihre eigene
        // (ohne die Fell-Schalen) ließ den Schweif im Gang hinaus (Pose-Probe gate:kreatur-kosten (R): 4 von 246 240).
        let kugel = null;
        klon.traverse((n) => {
            if (n.isMesh) n.castShadow = n.castShadow && z0.zeile.schatten === 0;
            if (!kugel && n.isSkinnedMesh && n.boundingSphere)
                kugel = n.boundingSphere.clone().applyMatrix4(n.matrixWorld);
        });
        const inv = new THREE.Matrix4();
        if (kugel)
            for (const m of meshes) m.boundingSphere = kugel.clone().applyMatrix4(inv.copy(m.matrixWorld).invert());
        wrap.add(fern);
        // DIE RUHE des Menschen: die Pose seiner Gelenke beim Bau (der Klon der Vorlage, die Ruhe-Pose des Ofens) —
        // jenseits der Grenze steht er in ihr (`_gelenkRuhe`). Das Tier ruht in der Kern-STAND_POSE (kein Satz nötig).
        const ruhe =
            kind === "kreatur"
                ? null
                : Object.keys(teile).map((nm) => {
                      const k = teile[nm];
                      return [k, k.position.clone(), k.quaternion.clone(), k.scale.clone()];
                  });
        return {
            nah: klon,
            fern,
            meshes,
            art: kind,
            hyst: z0.hyst,
            zwilling: z0.zeile.schatten === 1,
            istFern: true,
            // die Haltung steht fest (der Fall setzt sie, `_kreaturFaellt`): der Wechsel nach fern stellt nie in die Ruhe
            haltungFest: false,
            ruhe,
            wahl: AnazhRealm._wahlGedaechtnis(), // das Gedächtnis der Wahl am Auge (`_gelenkStufe`)
        };
    }

    // DER EINE STUFEN-SCHALTER der Gelenk-Gestalt (Tier, Mensch, Peer, Werkstatt): jenseits ihrer Grenze aus dem Stufen-Gesetz
    // (`_gelenkGrenzen`: der Haushalt `ab` ihrer Kern-Zeile × Größe) trägt die Grobstufe das Bild, diesseits die feine — und die
    // Grobstufe wirft als ihr Zwilling auf SHADOW_TWIN_LAYER (die Haupt-Kamera sieht sie nie, die Kaskaden immer). Die EINE Wahl
    // mit Gedächtnis (`_stufeGemerkt`, Hysterese ±`hyst`) am Abstand des Leibs (`wo`, sonst seine Lage) vom Auge der Stufen
    // `auge` (`_lodAuge`, EINMAL je Takt beim Rufer, wie der Schirm `zeilen`; eine Zahl ist ein erzwungener Abstand², der Bau 0,
    // die Werkstatt ∞ — er wählt ohne Gedächtnis) — steht das Auge und rührt sich der Leib nicht, rechnet sie nichts;
    // geschaltet werden nur `visible` und die Ebenen, nur beim Wechsel. Jenseits ruht jeder Gang
    // (updateCreatures, der Peer-Tick, die Sicht-Kopie) außer dem eines laufenden Tiers (`_kreaturLaeuft`, Welle LF) —
    // der Wechsel nach fern stellt die Gestalt in ihre Ruhe (`_gelenkRuhe`), denn beide Stufen tragen dieselben Knochen;
    // eine Gestalt mit fester Haltung (`haltungFest`: der Gefallene, Welle LF kampf) bleibt in ihr. Rückgabe: fern?
    _gelenkStufe(gruppe, auge, wo = gruppe.position, zeilen) {
        const g = gruppe.userData._gelenk;
        const s = gruppe.scale.x || 1;
        const G = this._gelenkGrenzen(g, zeilen);
        const cur = g.istFern ? 1 : 0;
        const m = g.wahl || (g.wahl = AnazhRealm._wahlGedaechtnis());
        const st =
            typeof auge === "number"
                ? AnazhRealm._stufeNachGrenzen(Math.sqrt(auge), cur, G, s)
                : AnazhRealm._stufeGemerkt(m, cur, G, s, wo, auge);
        const fern = st === 1;
        if (fern !== g.istFern) {
            g.istFern = fern;
            g.nah.visible = !fern;
            g.fern.visible = fern || g.zwilling;
            // das Auge (Ebene 0) schaltet; den Wurf trägt die Wurf-Ebene, die `castShadow` schreibt (K72, `_wurfEbene`)
            const W = 1 << AnazhRealm.SHADOW_TWIN_LAYER;
            for (const m of g.meshes) m.layers.mask = ((fern ? 1 : 0) | (m.layers.mask & W)) >>> 0;
            // wer läuft, behält seinen Schritt (Welle LF, der ferne Gang: die Raten-Leiter wertet ihn jenseits weiter aus); eine
            // Gestalt, die ihre Haltung hält (`haltungFest`, gesetzt vom Fall `_kreaturFaellt`: die Tod-Lage rechnete mit ihr),
            // bleibt in ihr (Tod-Zensus „haltung": der stehend gefallene Hirsch drehte jenseits der Grenze legFL um 1,66 rad)
            if (fern && !g.haltungFest && !this._kreaturLaeuft(gruppe)) this._gelenkRuhe(gruppe);
        }
        return fern;
    }

    // Das Tuch einer Vorlage über die Haut: JEDE STUFE ÜBER IHRER HAUT (die feine zeichnet nah, die grobe fern — keine zeichnet
    // über der Haut der anderen): die Ruhe-Lage des Tuchs ist frei von der Haut (die Achsel, die Hand an der Hüfte, der Kragen) —
    // und damit das Ziel jedes Takts (`_tuchTakt`). Bis w11-koerper prüfte jede Stufe gegen die Haut beider: am Hals lag die grobe
    // Haut innen, die feine außen, und der Kragen der feinen blieb 22–24 mm in ihrem Hals stecken. Meter je Einheit der Bindung:
    // der Maßstab des Leibs (koerper `leibMassstab`).
    _tuchVorlageDrapieren(...stufen) {
        const KC = globalThis.__koerperCore;
        for (const w of stufen) {
            const tuch = [];
            const haut = [];
            w.traverse((n) => {
                if (!n.isSkinnedMesh) return;
                if (n.userData.__seh === "stoff") tuch.push(n);
                else if (n.userData.__seh === "haut" && n.userData.__klasse === "haut") haut.push(n);
            });
            if (!tuch.length || !haut.length || tuch[0].geometry.userData.__tuchDrapiert) continue;
            w.updateMatrixWorld(true);
            // die feine Stufe deckt ihre inneren Lagen, die grobe wirft sie ganz (koerper `tuchDrapieren`, gate:kreatur-kosten (W))
            if (KC.tuchDrapieren(tuch, haut, KC.leibMassstab(), w === stufen[0]) > 0)
                for (const m of tuch) m.geometry.computeVertexNormals();
            for (const m of tuch) m.geometry.userData.__tuchDrapiert = true;
        }
    }

    // DIE RUHE der Gelenk-Gestalt (S3): die Grobstufe hängt an den Knochen der feinen — wo der Gang ruht, stünde sie sonst
    // mitten im Schritt erstarrt (gate:kreatur-kosten (F): der ferne Mensch-Peer 0,454 rad, die Sicht-Kopie 1,064 rad). Das
    // Tier steht in der Kern-STAND_POSE (`_tierBaumNeutralStance`, dieselbe wie hinter der Anim-Leiter), der Mensch in der
    // Ruhe-Pose seiner Vorlage (die Pose, die das Standbild der Basis trug).
    _gelenkRuhe(gruppe) {
        const ruhe = gruppe.userData._gelenk.ruhe;
        if (!ruhe) return this._tierBaumNeutralStance(gruppe, true);
        for (const [k, p, q, s] of ruhe) {
            k.position.copy(p);
            k.quaternion.copy(q);
            k.scale.copy(s);
        }
    }

    // ═══ KÖRPER-BEWEGUNG — DIE GANG-GESETZE ═══
    // EINE kanonische Gang-Mathe für animatePlayerSoul, _p2pUpdatePeer und _animateHumanoidRig.
    // Rein RENDER-seitig — kein Snapshot-/Worker-/Sim-Pfad liest diese Zahlen.
    // Linse: gate:koerper-bewegung.

    // DAS EINE GANG-GESETZ DES ZWEIBEINERS (K07): Takt, Fußweg und Tastgrad aus tetrapoda `gangSchritt` — dieselbe Formel,
    // nach der die Tiere gehen — mit der Zweibeiner-Zeile fx.bewegung.gang; L = die GEBAUTE Beinlänge (einmal am Rig
    // vermessen, Welt-Maß aus der Gelenk-Skala). Die Phase bleibt weg-getrieben (2π je Doppelschritt Λ, ω = 2π·v/Λ).
    // Vorher eichte ein Faktor des Schritt-Blocks (4,0 × Bein ≈ 3,4 m je Schritt) den Takt auf 5,5 rad/s beim Basistempo:
    // beim Gehen 0,34 Schritte/s, zwei Schritt-Töne in sechs Sekunden, der Fuß glitt 130 % des Wegs.
    _gaitGesetz(rig, speed, L = this._gaitBeinMass(rig).L) {
        const core = typeof window !== "undefined" && window.__tetrapodaCore;
        if (!core || typeof core.gangSchritt !== "function")
            return AnazhRealm._kernPflichtBruch("tetrapoda:gangSchritt");
        const v = Number.isFinite(speed) && speed > 0 ? speed : 0;
        return core.gangSchritt(v, L, this._gangZeile(true));
    }
    // DIE ZEILE DES GANGS IN DER WELT (K07): das Gang-Gesetz misst Froude-Zahl und Becken an der Schwere der Welt
    // (`state.gravity`, die DSL setzt sie) — Mensch und Tier lesen sie aus EINER Zeile, Schritt und Becken aus derselben
    // (der Mensch: fx.bewegung.gang, das Tier: GANG_GESETZ). Vorher las der Schritt GANG_GESETZ.g, das Becken ein Literal
    // 9,81, und eine Welt mit anderer Schwere ging wie die Erde. Memo je Schwere und Block.
    _gangZeile(mensch) {
        const g = -this.state.gravity;
        const Z = AnazhRealm._bewegungsBlock("gang", AnazhRealm.GANG_FELDER);
        let m = this._gangZeileMemo;
        if (!m || m.g !== g || m.Z !== Z)
            m = this._gangZeileMemo = { g, Z, mensch: Object.assign({}, Z, { g }), tier: { g } };
        return mensch ? m.mensch : m.tier;
    }
    // Die Bein-Maße des Rigs, einmal vermessen: Ober- und Unterschenkel im Gelenk-Raum (l1, l2), die Welt-Skala der
    // Hüfte lotrecht (wpl) und längs (wz — das Becken des Menschen ist ungleich skaliert, 0,93 quer und längs: ein
    // Fußweg in Metern ist längs ein anderes Maß im Gelenk-Raum als lotrecht, sonst kurzt die Pose den Stand um 7 % und
    // der Fuß gleitet), die Beinlänge in Metern (L = (l1 + l2)·wpl — die L, an der das Gang-Gesetz die Schrittlänge misst).
    _gaitBeinMass(rig) {
        if (rig && rig._beinMass) return rig._beinMass;
        let l1 = 0,
            l2 = 0,
            wpl = 0,
            wz = 0;
        if (rig && rig.legL && rig.legL.hip && rig.legL.knee && rig.legL.ankle) {
            const sv = this._gaitTmpV || (this._gaitTmpV = new THREE.Vector3());
            rig.legL.hip.getWorldScale(sv);
            wpl = Math.abs(sv.y) || 1;
            wz = Math.abs(sv.z) || wpl;
            l1 = rig.legL.knee.position.length();
            l2 = rig.legL.ankle.position.length();
        }
        const M = { l1, l2, wpl, wz, L: (l1 + l2) * wpl };
        if (rig && M.L > 0.1) rig._beinMass = M;
        return M;
    }
    // POSEN-BLEND und ZWEI-KNOCHEN-IK: das Gesetz des EINEN Gang-Takts im Kern (koerper-core `leibGangBlend` · `leibZweiKnochen`,
    // w4-koerper-park — dieselben Funktionen trägt das Körper-Studio); die Wirts-Namen bleiben die Leser der Tiere und der Fuß-IK.
    _gaitBlendStep(wPrev, speed, dt) {
        return AnazhRealm._leibTakt().leibGangBlend(wPrev, speed, dt);
    }
    _twoBoneIK(l1, l2, vor, unten) {
        return AnazhRealm._leibTakt().leibZweiKnochen(l1, l2, vor, unten);
    }
    // (4) HANG-PITCH aus zwei Bodenproben (vorn/hinten). rotation.x-Konvention:
    // +x kippt die Nase ABWÄRTS ⇒ vorn höher → negativ (die Nase hebt sich).
    // Klemme ±GANG_DECKEL_RAD (0,6 rad, ~34°) — steiler ist Kletterwand, kein Gang (`_kreaturKletterwand`).
    _slopePitch(gVorn, gHinten, spann) {
        if (!Number.isFinite(gVorn) || !Number.isFinite(gHinten) || !(spann > 1e-3)) return 0;
        const p = Math.atan2(gHinten - gVorn, spann);
        const d = AnazhRealm.GANG_DECKEL_RAD;
        return Math.max(-d, Math.min(d, p));
    }
    // DER EINE GANG-TICK (Chokepoint Spieler + Peers): Weg-Phase am Halter akkumulieren, Blend-Gewicht
    // glätten, Amplitude mit dem Tempo skalieren (≈1 Basis, 1.3 Sprint). opts.ik=true rüstet Fuß-IK —
    // NUR der lokale Avatar (Budget); Peers tragen Blend + Weg-Takt ohne Boden-IK.
    _gaitTick(mesh, halter, speed, dt, opts) {
        const rig = mesh && mesh.userData && mesh.userData.rig;
        if (!rig || !halter) return null;
        const emoF = opts && Number.isFinite(opts.emoFaktor) && opts.emoFaktor > 0 ? opts.emoFaktor : 1;
        const g = this._gaitTakt(this._gaitBeinMass(rig).L, halter, speed, dt, emoF);
        const d = Number.isFinite(dt) && dt > 0 ? dt : 0;
        // DER BODEN DES HALTERS (platz5 B3d): der nahe Bewohner trägt seinen Träger (`opts.boden`, die Sohle seines Gesetzes) — dieselbe
        // Fuß-IK wie der Spieler (Lock, Probe der Sohle, Becken, Hang-Lehne); ohne ihn steht der Spieler auf seiner Kapsel
        g.ik = opts && opts.ik ? this._gaitIKPrep(mesh, opts.soleY, opts.yaw, d, opts.boden) : null;
        // die Steigung längs der Fahrt aus den Proben der Füße (`ik.hang`, + bergauf): die Pose legt den Fußweg bergauf vor die Hüfte
        // (koerper `leibHangVor`, spieler1) — der stehende Fuß bleibt in R, statt nach der Hälfte des Stands mit dem Leib zu gleiten
        g.hangRad = g.ik ? -g.ik.hang : 0;
        // der Stoß-Zustand des Leibs (physik.K5) reist mit dem Gang des lokalen Avatars zur Pose (der Ausfallschritt)
        g.stossLeib = opts && opts.ik && !opts.boden ? this.state : null;
        // ohne Boden-IK (Luft, Peer) löst jeder Fuß-Lock — die Landung friert die Stand-Füße frisch ein
        const ikC = !g.ik && mesh.userData && mesh.userData._gaitIK;
        if (ikC) ikC.lockL.on = ikC.lockR.on = false;
        return g;
    }
    // DER GANG-TAKT AN DER ZAHL (w28-leib-im-ring): der EINE Takt liest vom Leib nur die Länge seines Beins `L` (in Metern,
    // `_gaitBeinMass`) — wer ohne Leib geht (der Bewohner jenseits des Nah-Rings: sein Stand trägt die Zahl seines Baus,
    // `_bewohnerBeinMass`), geht ihn hier mit derselben Phase und demselben Gewicht; `_gaitTick` ist dieser Takt am Rig, dazu
    // die Fuß-IK des lokalen Avatars. Kein Fuß-Ziel am Boden, kein Stoß (`ik`, `stossLeib` null).
    _gaitTakt(L, halter, speed, dt, emoF = 1) {
        const v = Number.isFinite(speed) && speed > 0 ? speed : 0;
        const d = Number.isFinite(dt) && dt > 0 ? dt : 0;
        const gs = this._gaitGesetz(null, v, L);
        // DER EINE GANG-TAKT (koerper-core `leibGangTakt`, w4-koerper-park — dasselbe Gesetz im Körper-Studio): DER STEHENDE FUSS
        // HÄLT (K07, tetrapoda `gangPhaseHaelt`: ändert sich die Zeile, behält das stehende Bein sein Fuß-Ziel; aus dem Stand
        // setzt das nähere Bein in der Mitte seines Stands ein), die Phase wächst mit dem Takt, das Blend-Gewicht glättet, die
        // Amplitude folgt dem Tempo gegen das Geh-Tempo der Seele. ZWILLINGS-ABSCHIED (19.07.): der „|| 6"-Nebenzwilling fiel —
        // der Falsy-Arm (nur vor der Boot-Eichung erreichbar) liest die Eichungs-Wahrheit selbst (fail-closed via _bewegungsKoeff).
        const vRef = Math.max(
            1,
            Number(this.state.speed) ||
                AnazhRealm._bewegungsKoeff("speed").base + AnazhRealm._bewegungsKoeff("speed").leicht
        );
        const g = AnazhRealm._leibTakt().leibGangTakt(window.__tetrapodaCore, halter, gs, v, d, emoF, vRef, L);
        [g.ik, g.stossLeib] = [null, null];
        return g;
    }
    // DER STAND-LESER DER SICHT (Q4 Erdung, Entscheid a der Leben-Synthese): die Sim steht auf dem Gesetz, die Sicht auf
    // dem, was das Auge sieht. Steht der Körper auf einem Bauwerk (`struktur`), trägt dessen Oberkante (eben per
    // Definition); sonst die Boden-Karte (`_bodenSichtAt`, bilinear, das gezeichnete Mesh) — solange sie im
    // STAND_SICHT_BAND um den Träger liegt. Außerhalb (Höhle, Überhang: die Karte trägt die Oberkante der Säule) liest er das
    // GESETZ AM PUNKT — den Boden unter dem Körper ab dem Träger (`_koerperBodenUnter`: abwärts, der Hang zwei Meter hinauf),
    // im selben Band. Prüfung 2 K02a: dort trug der Träger JEDEN Punkt — die Pfoten des Wolfs am Wandfuß standen auf der
    // Höhe seines Leibs, nicht auf dem Boden unter ihnen (die Haut 0,30–0,46 m im Fels in 5 von 8 Blickrichtungen), und der
    // in die Wand laufende Wolf stand auf seinem 0,5-m-Grund-Cache 0,55 m unter dem Hang. Die Kosten folgen den Körpern
    // unter Fels (nur dort tastet das Feld); ohne Karte (fern, ungebaut) trägt der Träger. Leser: Fuß-IK des Menschen
    // (`_gaitBodenY`) und des Tiers (`_kreaturFussBoden`), Tier-Lage (`_creatureSlopeProben`, die Mitte im Frame-Takt), der
    // Stoß-Schritt, die Tod-Lage. Die Karte am Punkt liest `_bodenSichtAt` (am Chunk-Rand die des Nachbarn).
    // Über einem gefrorenen Spiegel (`_eisAt`, stoffe.K3) sieht das Auge das Eis, nie den Grund unter ihm. In der Schnee-Decke
    // (wetter.K4) steht der Fuß um ihren Tritt unter der gezeichneten Fläche (`_schneeTrittAt`), wie der Leib (`_koerperGrund`).
    _standSicht(x, z, traegerY, struktur) {
        if (struktur === true) return traegerY;
        const band = AnazhRealm.STAND_SICHT_BAND;
        const karte = this._bodenSichtAt(x, z);
        const eis = this._eisAt(x, z, traegerY + band, 2 * band, karte);
        const k =
            eis !== null && !(karte >= eis) ? eis : karte === null ? karte : karte - this._schneeTrittAt(x, karte, z);
        if (!Number.isFinite(traegerY)) return Number.isFinite(k) ? k : NaN;
        if (!Number.isFinite(k)) return traegerY;
        if (Math.abs(k - traegerY) <= band) return k;
        const g = this._koerperBodenUnter(x, traegerY, z);
        return Number.isFinite(g) && Math.abs(g - traegerY) <= band ? g : traegerY;
    }
    // Der Boden unterm Fuß — der EINE Proben-Chokepoint des Biped-IK: der Stand-Leser der Sicht um den TRÄGER desselben
    // Kapsel-Schritts (`_stepCharacter` stempelt `_kapselTraegerY`/`_kapselStruktur`). Vorher las die Probe das Gelände
    // (`getTerrainHeightAt`): auf dem Haus-Podest zog die Fuß-IK Becken und Sohlen 0,25 m ins Podest, in jeder Höhle
    // stand die Probe auf der Wiese darüber und die IK schwieg (Leben-Prüfung N-D1, Kritik §2.1). Ohne Träger (in der Luft)
    // NaN — keine IK.
    _gaitBodenY(x, z, ik) {
        const s = (ik && ik.boden) || this.state;
        return this._fussBoden(x, z, s._kapselTraegerY, s._kapselStruktur);
    }
    // DER BODEN UNTER EINEM FUSS (leib.K2) — Mensch (`_gaitBodenY`) und Tier (`_kreaturFussBoden`): die Auflage eines Baus
    // (`_auflageAt` um den Träger, eine Stufe hinauf oder hinab), wo sie nicht unter dem gezeichneten Boden liegt — auch, wenn
    // der Leib noch auf dem Gelände steht (die erste Stufe, die halb vergrabene Treppe am Hang); sonst der Stand-Leser der
    // Sicht, auf dem Bau nur im selben Band (der Fuß neben der untersten Stufe), sonst der Träger. Vorher trug auf dem Bau der
    // Träger der Kapsel JEDEN Fuß: auf der Treppe stand der zweite eine Stufe in der Luft oder im Stein.
    _fussBoden(x, z, traegerY, struktur) {
        const stufe = AnazhRealm.PLAYER_STEP_UP;
        const a = this._auflageAt(x, z, traegerY, null, stufe);
        const k = this._standSicht(x, z, traegerY, false);
        if (a > -Infinity && !(k > a)) return a;
        return struktur !== true || Math.abs(k - traegerY) <= stufe ? k : traegerY;
    }
    // Die Bodenprobe je Frame: der Stand-Leser ist eine Karten-Lesung (bilinear), kein Feld-Scan — der Fuß, der auf ein
    // Podest tritt, liest es im selben Frame (der frühere 0,3-m-Cache hielt den alten Boden).
    // DIE SOHLE RUHT AUF DEM, WAS UNTER IHR TRÄGT (leib.K2): der Boden des Fußes (`_gaitBodenY`) an sechs Stellen von der
    // Ferse bis zur Spitze längs des Blicks (`ik.sohle`, Meter vor dem Knöchel); die Gerade der Sohle (waagrecht oder durch zwei
    // Stellen, bis ± 0,45 rad — das Sprunggelenk) liegt über jeder Stelle und trägt die meisten (≤ 1 cm über ihnen), bei
    // Gleichstand die flachere: am Hang die Neigung des Hangs, auf der Treppe der Auftritt (Ferse oder Spitze über der tieferen
    // Stufe). p.g ist ihre Höhe unter dem Knöchel, p.kipp ihre Neigung, p.traegt die Zahl der getragenen Stellen, p.vorn die
    // vorderste von ihnen (m vor dem Knöchel), p.luecke die größte Höhe der Sohle über einer Stelle (NaN: eine ohne Boden). Vorher las
    // die Probe den Punkt unter dem Knöchel und kippte nach zwei Proben ± 0,12 m: auf der Treppe stand die Spitze in der
    // nächsten Stufe (gate:koerper-stand K8 stufe p95 16 cm).
    _gaitProbe(p, x, z, ik) {
        const u = (ik && ik.sohle) || AnazhRealm.SOHLE_PUNKT;
        const [s, c] = [Math.sin(ik ? ik.yaw : 0), Math.cos(ik ? ik.yaw : 0)];
        const y = this._gaitProbeY || (this._gaitProbeY = []);
        for (let k = 0; k < u.length; k++) y[k] = this._gaitBodenY(x + u[k] * s, z + u[k] * c, ik);
        [p.x, p.z, p.yaw, p.g, p.kipp, p.traegt, p.luecke, p.vorn] = [x, z, ik && ik.yaw, NaN, 0, 0, NaN, 0];
        if (!Number.isFinite(y[u.indexOf(0)])) return;
        for (let i = 0; i < u.length; i++)
            for (let j = i; j < u.length; j++) {
                const b = j > i ? Math.max(-0.4831, Math.min(0.4831, (y[j] - y[i]) / (u[j] - u[i]))) : 0; // tan 0,45
                let [a, n, l, v] = [-Infinity, 0, 0, 0];
                for (let k = 0; k < u.length; k++) if (y[k] - b * u[k] > a) a = y[k] - b * u[k];
                for (let k = 0; k < u.length; k++) {
                    const h = a + b * u[k] - y[k];
                    if (h <= 0.01) [n, v] = [n + 1, Math.max(v, u[k])];
                    l = h > l || !(h >= 0) ? h : l;
                }
                if (n > p.traegt || (n === p.traegt && Math.abs(b) < Math.abs(Math.tan(p.kipp))))
                    [p.g, p.kipp, p.traegt, p.luecke, p.vorn] = [a, Math.atan(b), n, l, v];
            }
    }
    // DER FUSS SETZT AUF, WO SEINE SOHLE AM MEISTEN TRÄGT (leib.K2): beim Aufsetzen rückt der Lock längs des Blicks um bis zu
    // ± 0,12 m (je 3 cm, der kleinste Versatz zuerst) an die Stelle, an der die Gerade der Sohle die meisten ihrer Stellen trägt
    // (`_gaitProbe`) und 4 cm vor der Spitze nichts über sie steigt — auf der Treppe auf den Auftritt, die Spitze vor der
    // Setzstufe (im späten Abrollen neigt sich die Kappe des Schuhs um ihre Höhe × sin φ nach vorn: an der Kante stand sie
    // 13–15 cm in der nächsten Stufe); auf stetigem Boden (keine Stelle 5 cm unter der Sohle, frei vor ihr) bleibt der Fuß,
    // wo die Pose ihn setzt. Vorher fror er dort ein, wo die Pose ihn hinstellte, mitten über der Kante einer Stufe.
    _gaitSetzen(ik, probe, lock) {
        const [s, c, x, z] = [Math.sin(ik.yaw), Math.cos(ik.yaw), lock.x, lock.z];
        const vor = ik.sohle ? ik.sohle[ik.sohle.length - 1] + 0.04 : 0;
        let best = null;
        for (const d of [0, 0.03, -0.03, 0.06, -0.06, 0.09, -0.09, 0.12, -0.12]) {
            this._gaitProbe(probe, x + d * s, z + d * c, ik);
            const wach = this._gaitBodenY(probe.x + vor * s, probe.z + vor * c, ik);
            probe.wert = probe.traegt + (wach > probe.g + vor * Math.tan(probe.kipp) + 0.01 ? 0 : 100);
            if (!best || probe.wert > best.wert) best = { ...probe };
            if (!ik.sohle || (best.wert >= 100 && (best.traegt === ik.sohle.length || best.luecke <= 0.05))) break;
        }
        Object.assign(probe, best);
        [lock.x, lock.z] = [best.x, best.z];
    }
    // Fuß-IK-Kontext, einmal vermessen — aus der RUHE, nie aus der Pose des Bilds: die Kette liest die EINE Vermessung des
    // Beins (`_gaitBeinMass`, am frischen Rig vor jeder Pose: Gelenk-Längen × die Skala der Hüfte lotrecht und längs), der
    // Knöchel über der Sohle und die Sohle die EINE Messung des gebauten Fußes (koerper `leibSohle`, im Knöchel-Raum der
    // Bind-Pose; ohne gebauten Fuß die Zeile des Gangs, dieselbe, die die Pose liest), beide mit der Skala des Knöchels in der
    // Ruhe (Hüfte × Knie × Knöchel). Vorher maß der erste Stand den Knöchel der Pose des letzten Bilds über der Kapsel: nach
    // dem Spawn-Fall stand er in der Luft-Pose (`leibLuftPose`, w4-koerper-park: die Knie gebeugt) 16,1 statt 8,8 cm hoch,
    // die Sohlen schwebten 9 cm (gate:koerper-stand K8) und 17 cm (gate:fall-waechter B), in der Kontrapost-Ruhe 0,7 cm.
    // Fehlende Gelenke / ungebauter Chunk → null (kein IK diesen Frame). `dt` die Zeit der Anzeige-Uhr seit dem letzten Takt
    // (die Glättung der Hang-Lehne geht mit ihr, nie mit dem Bild).
    _gaitIKPrep(mesh, soleY, yaw, dt = 0, boden = null) {
        const r = mesh && mesh.userData && mesh.userData.rig;
        if (!r || !Number.isFinite(soleY)) return null;
        const L = r.legL;
        const R = r.legR;
        if (!L || !R || !L.hip || !L.knee || !L.ankle || !R.hip || !R.knee || !R.ankle || !r.hips) return null;
        let ik = mesh.userData._gaitIK;
        if (!ik) {
            const M = this._gaitBeinMass(r);
            const wpl = M.wpl;
            const wz = M.wz;
            const l1 = M.l1 * wpl;
            const l2 = M.l2 * wpl;
            if (!(l1 > 0.02) || !(l2 > 0.02)) return null;
            r._sohle = AnazhRealm._leibTakt().leibSohle(mesh, L.ankle);
            const sy = wpl * L.knee.scale.y * L.ankle.scale.y;
            const sz = wz * L.knee.scale.z * L.ankle.scale.z;
            const tief = r._sohle ? r._sohle[1] : this._gangZeile(true).knoechel * AnazhRealm._gaitReich(M.l1 + M.l2);
            const soleH = tief * sy;
            const sohle = r._sohle
                ? [-1, -0.5, 0, 1 / 3, 2 / 3, 1].map((f) => sz * (f < 0 ? -f * r._sohle[2] : f * r._sohle[0]))
                : null;
            ik = mesh.userData._gaitIK = {
                sohle,
                l1,
                l2,
                wpl,
                wz,
                soleH,
                hang: 0,
                soleY: 0,
                yaw: 0,
                probeL: { x: NaN, z: NaN, g: NaN },
                probeR: { x: NaN, z: NaN, g: NaN },
                lockL: { on: false, x: 0, z: 0 },
                lockR: { on: false, x: 0, z: 0 },
                footL: { x: mesh.position.x, z: mesh.position.z },
                footR: { x: mesh.position.x, z: mesh.position.z },
            };
        }
        ik.soleY = soleY;
        ik.yaw = Number.isFinite(yaw) ? yaw : 0;
        ik.boden = boden;
        // DAS SETZEN IST EIN EREIGNIS (praesenz5, koerper `stuetzGleiten`): übernahm der Sim-Takt eine Lage, die externer Code setzte
        // (`_leibSetzen`, `_loopFixedStep`: Reise, Rückkehr an den Start, Rettung, Spawn), lösen beide Locks — die Füße setzen am neuen
        // Ort neu auf, die Strecke des Stands endet am Ereignis
        const ud = mesh.userData;
        if ((ud._leibSetzen || 0) !== (ik.setzen || 0)) {
            ik.setzen = ud._leibSetzen || 0;
            ik.lockL.on = ik.lockR.on = false;
        }
        ik.lockL.setzen = ik.lockR.setzen = ik.setzen || 0;
        // der stehende Fuß liest am Ort, an dem er aufsetzte (`_gaitSetzen`) — einmal je Stand und Blick —, der schwingende
        // unter dem Knöchel der Pose
        for (const [p, l, f] of [
            [ik.probeL, ik.lockL, ik.footL],
            [ik.probeR, ik.lockR, ik.footR],
        ])
            if (!(l.on && p.x === l.x && p.z === l.z && p.yaw === ik.yaw))
                this._gaitProbe(p, l.on ? l.x : f.x, l.on ? l.z : f.z, ik);
        if (!Number.isFinite(ik.probeL.g) || !Number.isFinite(ik.probeR.g)) return null;
        // leichte RUMPF-Neigung am Hang: die Fuß-Proben entlang der Blick-
        // Achse tragen die Steigung (exp-geglättet; Füße beisammen → 0). Die Glättung ist eine Funktion der Anzeige-Uhr
        // (0,12 je 60-Hz-Takt, Lehre 13): bis hierher rückte jeder Ruf 12 % — die Lehne hing an der Bildrate, und bei stehender
        // Uhr (dt 0, Hit-Stop) rückte sie weiter; nach dem Ausfall eines Schwungs trug die Pose so ihren Rest (gate:kampf-gefuehl E).
        const sep = (ik.footL.x - ik.footR.x) * Math.sin(ik.yaw) + (ik.footL.z - ik.footR.z) * Math.cos(ik.yaw);
        let ziel = 0;
        if (Math.abs(sep) > 0.15) {
            ziel =
                sep > 0
                    ? this._slopePitch(ik.probeL.g, ik.probeR.g, Math.abs(sep))
                    : this._slopePitch(ik.probeR.g, ik.probeL.g, Math.abs(sep));
        }
        ik.hang += (ziel - ik.hang) * (1 - Math.pow(0.88, Math.max(0, dt) * 60));
        if (!Number.isFinite(ik.hang)) ik.hang = 0;
        return ik;
    }
    // FUSS-IK + FOOT-LOCK, NACH der Posen-Blende: Becken senkt sich aufs tiefere Bein, der Stance-Fuß
    // lockt an seiner gecachten Boden-Position (Two-Bone-IK), der Rumpf lehnt in den Hang; das
    // Schwung-Bein bleibt Pose. Der Lock löst, sobald das Ziel die Reichweite verlässt (kein Spagat/Pop).
    _gaitApplyFussIK(r, walkPhase, w, ik) {
        // im Stand ohne Gang liest jeder Fuß den Boden unter dem Knöchel DIESER Pose (leib.K2), bevor das Becken sinkt: die
        // Probe der Vorbereitung stand unter dem Knöchel des vorigen Takts — nach dem Gang 1,2 m vor dem Leib, an der Kante des
        // Genesis-Platzes 0,33 m tiefer (das Becken sank im ersten Stand-Takt bis zum Deckel, gate:kampf-gefuehl E)
        if (w < 0.35)
            for (const [leg, p, f] of [
                [r.legL, ik.probeL, ik.footL],
                [r.legR, ik.probeR, ik.footR],
            ]) {
                const av = leg.ankle.getWorldPosition(this._gaitTmpV || (this._gaitTmpV = new THREE.Vector3()));
                [f.x, f.z] = [av.x, av.z];
                if (p.x !== f.x || p.z !== f.z || p.yaw !== ik.yaw) this._gaitProbe(p, f.x, f.z, ik);
            }
        // Becken: nur SENKEN (das tiefere Bein muss reichen; heben macht die Physik) — koerper `leibBeckenSenke`, dasselbe Gesetz im
        // Körper-Studio (spieler1)
        const drop = AnazhRealm._leibTakt().leibBeckenSenke(
            ik.probeL.g - ik.soleY,
            ik.probeR.g - ik.soleY,
            ik.l1 + ik.l2
        );
        if (drop < -0.005 && r.hips && ik.wpl > 0) r.hips.position.y += drop / ik.wpl;
        if (r.spine) r.spine.rotation.x += ik.hang * 0.35;
        // der Stand jedes Beins kommt aus dem Gang-Gesetz (die Pose dieses Takts, _animateHumanoidRig)
        const st = r._gangStand;
        const standL = !st || st[0],
            standR = !st || st[1];
        // DER ROLLENDE FUSS (tetrapoda gangRolle, die Pose dieses Takts): der Lock hält den Fuß, wie er aufsetzte; im späten
        // Stand steht sein Knöchel um heb höher und um dx (im Fußweg) weiter vorn — die Stelle der Sohle, die trägt, bleibt
        const rolle = r._gangRoll || [null, null];
        // EINE SCHWELLE (K07): R (`_gaitReich`) führt das Becken des Gesetzes und hält den stehenden Fuß. Liegt ein
        // gelockter Fuß jenseits von R (der Boden der Probe weicht vom Ruhe-Maß der Pose ab — die Verhältnisse 0,9951 bis
        // 0,9969 lösten 3 von 213 Stand-Takten beim Gehen), senkt sich das Becken um den Fehlbetrag; der Lock löst nur, wo
        // auch das nicht reicht (vorn/hinten jenseits von R oder mehr als 0,05 Bein — Stufe, Kante: dort tritt der Fuß).
        // DER DECKEL AM HANG (platz4, B3c — koerper `leibBeckenDeckel`, dasselbe Gesetz im Körper-Studio): der Fuß, der am meisten braucht,
        // nennt den Deckel — 0,05 Bein auf der Ebene, am stetigen Hang dazu der Boden, um den er vor oder hinter der Hüfte tiefer liegt
        // (|vor| · tan |kipp|). Bis hier galt der Deckel der Ebene auch am Hang: bergab löste der Lock beim zweiten Schritt aus dem Stand.
        if (w >= 0.35 && r.hips && ik.wpl > 0) {
            const KT = AnazhRealm._leibTakt();
            const [bL, bR] = [
                standL && ik.lockL.on ? this._gaitLockBedarf(r.legL, ik, ik.probeL, ik.lockL, rolle[0]) : 0,
                standR && ik.lockR.on ? this._gaitLockBedarf(r.legR, ik, ik.probeR, ik.lockR, rolle[1]) : 0,
            ];
            const [mehr, lock, probe, leg] =
                bL >= bR ? [bL, ik.lockL, ik.probeL, r.legL] : [bR, ik.lockR, ik.probeR, r.legR];
            if (mehr > 0) {
                const hv = leg.hip.getWorldPosition(this._gaitTmpV2 || (this._gaitTmpV2 = new THREE.Vector3()));
                const vor = (lock.x - hv.x) * Math.sin(ik.yaw) + (lock.z - hv.z) * Math.cos(ik.yaw);
                if (mehr <= KT.leibBeckenDeckel(ik.l1 + ik.l2, vor, probe.kipp)) r.hips.position.y -= mehr / ik.wpl;
            }
        }
        this._gaitLegIK(r.legL, ik, ik.probeL, ik.lockL, ik.footL, standL, w, rolle[0]);
        this._gaitLegIK(r.legR, ik, ik.probeR, ik.lockR, ik.footR, standR, w, rolle[1]);
    }
    // DIE ROLLE IN DER EBENE DER SOHLE (leib.K2): der Knöchel des rollenden Fußes steigt und rückt vor — um die vorderste Stelle
    // der Sohle, die trägt (`probe.vorn`; die Rolle des Gesetzes dreht um die Spitze, koerper `leibSohle`, ihr Überstand darüber hinaus
    // zieht ab: dx − Ü·(1 − cos φ), dy − Ü·sin φ), längs der Geraden, auf der die Sohle ruht (`probe.kipp`), nie längs der
    // Waagrechten; [vor, hinauf] in Metern. Vorher fehlte am Hang die Steigung × dx (die Falllinie hinauf tauchte der rollende
    // Fuß 3–6 cm ein), und treppab drehte er um die Spitze über der tieferen Stufe (er hob 3–12 cm von der Kante ab).
    // DIE FERSE UND DER VORFUSS ROLLEN AUCH (nerv-schwung): der Aufsatz des Gesetzes (tetrapoda gangAufsatz — Gehen die Ferse, roll
    // < 0 um die Ferse; Sprint der Vorfuß, roll > 0 um den Ballen) steht in derselben Rolle; der Überstand der Spitze zählt nur über
    // den Ballen. Bis hier rollte nur der Ballen: beim Gehen stand der Knöchel der Ferse 1,5 cm höher, als der Lock ihn suchte — die
    // Kette reichte ihn nicht, der Lock griff erst drei Takte nach dem Aufsetzen, die Ferse stand 2 cm im Boden, der Fuß schlug flach.
    _gaitRollung(rolle, probe, ik) {
        if (!(rolle && rolle.roll)) return [0, 0];
        const ue = rolle.roll > 0 && ik.sohle ? (ik.sohle[ik.sohle.length - 1] - (probe.vorn || 0)) / ik.wpl : 0;
        return AnazhRealm._leibTakt().leibFussRolle(rolle, ue, probe.kipp, ik.wpl); // (spieler1: dasselbe im Körper-Studio)
    }
    // Der Fehlbetrag eines gelockten Fußes an R: wie weit das Becken sinken muss, damit die Kette ihn erreicht (0 = er
    // liegt in R; Infinity = er liegt vorn/hinten jenseits von R, kein Senken hilft).
    _gaitLockBedarf(leg, ik, probe, lock, rolle) {
        const hv = this._gaitTmpV2 || (this._gaitTmpV2 = new THREE.Vector3());
        leg.hip.getWorldPosition(hv);
        const [rx, ry] = this._gaitRollung(rolle, probe, ik);
        const vor =
            ((lock.x - hv.x) * Math.sin(ik.yaw) + (lock.z - hv.z) * Math.cos(ik.yaw)) * (ik.wpl / (ik.wz || ik.wpl)) +
            rx;
        // R gilt im Raum (platz8, koerper `leibBeinQuer`): die Kette rollt den Ort quer zur Gier an — lotrecht und quer statt / cos(Roll)
        const quer = (lock.x - hv.x) * Math.cos(ik.yaw) - (lock.z - hv.z) * Math.sin(ik.yaw);
        const unten = hv.y - (probe.g + ik.soleH) - ry;
        return AnazhRealm._leibTakt().leibBeckenBedarf(vor, unten, AnazhRealm._gaitReich(ik.l1 + ik.l2), quer); // (spieler1: dasselbe im Körper-Studio)
    }
    _gaitLegIK(leg, ik, probe, lock, foot, imStand, w, rolle) {
        const av = this._gaitTmpV || (this._gaitTmpV = new THREE.Vector3());
        leg.ankle.getWorldPosition(av); // FK nach Pose+Becken (frische Ahnen-Matrizen)
        foot.x = av.x;
        foot.z = av.z;
        const geht = w >= 0.35;
        // der Fuß im Ausfallschritt (physik.K5, `leibStossPose`) schwingt, gleich was der Gang sagt
        const stance = (geht ? imStand : true) && !leg.hip.userData.stossSchwung; // Idle: beide Füße geplantet
        if (!stance) {
            lock.on = false;
            lock.schwang = geht; // er setzt aus dem Schwung auf (koerper `leibAufsatzVor`, praesenz5)
            this._fussGleitenNerv(lock, false, 0, 0, 0, ik);
            probe.d = NaN; // im Schwung trägt die Sohle nicht — kein Wert der Lage
            return; // Schwung-Bein: die Pose bleibt (nur die Stance ankert)
        }
        let tx = foot.x;
        let tz = foot.z;
        if (geht) {
            if (!lock.on) {
                lock.on = true; // Stance-Beginn: den Fuß-Weltpunkt EINMAL einfrieren, wo seine Sohle am meisten trägt
                // der Lock hält den Knöchel des FLACHEN Fußes (nerv-schwung): setzt der Fuß rollend auf (Ferse oder Vorfuß), steht
                // sein Knöchel um die Rolle versetzt — sie zieht ab, die Rolle jedes Takts legt sie wieder an (sonst zählte sie doppelt)
                const r0 =
                    geht && rolle && rolle.roll
                        ? this._gaitRollung(rolle, probe, ik)[0] * ((ik.wz || ik.wpl) / ik.wpl)
                        : 0;
                // DER AUFSATZ IM EINBLENDEN (praesenz5, koerper `leibAufsatzVor` — dasselbe im Körper-Studio): der Fuß, der aus dem
                // Schwung aufsetzt, steht, wo der volle Gang ihn hinstellt — die Pose trägt den Gang nur mit dem Gewicht w und stellte
                // ihn um 1 − w zu kurz vor die Hüfte (der zweite Schritt aus dem Stand glitt 5,9 cm am Ende seines Stands)
                let dv = 0;
                if (lock.schwang && w < 1) {
                    const hw = this._gaitTmpV2 || (this._gaitTmpV2 = new THREE.Vector3());
                    leg.hip.getWorldPosition(hw);
                    const fv = (foot.x - hw.x) * Math.sin(ik.yaw) + (foot.z - hw.z) * Math.cos(ik.yaw);
                    dv = AnazhRealm._leibTakt().leibAufsatzVor(fv, w) - fv;
                }
                lock.schwang = false;
                lock.x = foot.x + (dv - r0) * Math.sin(ik.yaw);
                lock.z = foot.z + (dv - r0) * Math.cos(ik.yaw);
                this._gaitSetzen(ik, probe, lock);
            }
            tx = lock.x;
            tz = lock.z;
        } else {
            // im Stand ohne Gang hält kein Lock (leib.K2): vorher trug der erste Schritt nach Halt oder Umsetzen den alten
            // Weltpunkt weiter — bis 4 m neben dem Fuß der Pose, die Sohle 3–20 cm neben dem Boden
            lock.on = lock.schwang = false;
            // die Sohle DIESER Pose (nach dem Becken, das für das tiefere Bein sank) ruht auf dem Boden: die Kontrapost-Pose bleibt
            // byte-alt. Bis hier verglich der Stand den Boden mit der Sohle der Ruhe (`ik.soleY`, vor dem Senken): am 31°-Hang stand der
            // obere Fuß in ihr, das Becken sank für den unteren um 5 cm, und er blieb 5,0–5,6 cm im Hang (OMEN −1268,−647, Nerv
            // fussAmBoden 557 von 557 Brüchen im Stand, praesenz2)
            this._fussGleitenNerv(lock, false, 0, 0, 0, ik);
            const d = av.y - ik.soleH - probe.g;
            if (Math.abs(d) < AnazhRealm._leibTakt().LEIB_AM_BODEN.fussM) return this._fussNerv(d, av, ik, probe);
        }
        const hv = this._gaitTmpV2 || (this._gaitTmpV2 = new THREE.Vector3());
        leg.hip.getWorldPosition(hv);
        // der Vorlauf längs in das lotrechte Maß der Kette (das Becken ist längs ungleich skaliert, _gaitBeinMass)
        // der rollende Fuß im Gang (rolle aus der Pose): der Knöchel über der Stelle der Sohle, die trägt, die Sohle gekippt
        const rollt = !!(geht && rolle && rolle.roll);
        const [rx, ry] = this._gaitRollung(rollt && rolle, probe, ik);
        const vorAn = (x, z) =>
            ((x - hv.x) * Math.sin(ik.yaw) + (z - hv.z) * Math.cos(ik.yaw)) * (ik.wpl / (ik.wz || ik.wpl)) + rx;
        // die quer gerollte Kette (der Ausfallschritt) reicht lotrecht nur um cos(Roll) — ihre Ebene trägt die längere Strecke
        const KC = AnazhRealm._leibTakt();
        const untenV = hv.y - (probe.g + ik.soleH) - ry;
        // DAS BEIN IM RAUM (platz8, koerper `leibBeinQuer` — dasselbe im Körper-Studio): dreht der Leib im Stand (bis 0,9 rad am Hang),
        // liegt der Lock quer zur Gier; die Hüfte rollt die Ebene der Kette vom Knöchel der Pose auf ihn — die ebene Kette verfehlte
        // ihn um den Querversatz (Studio am Hang: 14 von 15 Ständen glitten, bis 13,5 cm)
        const querAn = (x, z) => (x - hv.x) * Math.cos(ik.yaw) - (z - hv.z) * Math.sin(ik.yaw);
        const untenAn = (x, z) =>
            geht ? KC.leibBeinQuer(querAn(x, z), untenV).unten : untenV / Math.cos(leg.hip.userData.stossRoll || 0);
        // der flache Knöchel der Pose (ohne die Rolle), wo der Lock nicht hält: dort steht der Fuß, und der Nerv misst ihn
        const [lx, lz] = [av.x - rx * (ik.wz || ik.wpl) / ik.wpl * Math.sin(ik.yaw), av.z - rx * (ik.wz || ik.wpl) / ik.wpl * Math.cos(ik.yaw)]; // prettier-ignore
        let [vor, unten] = [vorAn(tx, tz), untenAn(tx, tz)];
        const entlaeuft = () =>
            Math.hypot(vor, unten) > R + 1e-6 ||
            KC.leibBeinQuer(querAn(tx, tz), untenV).rest > KC.FUSS_GLEITEN.schwelleM;
        if (!(unten > 0.05)) {
            lock.on = false;
            this._fussGleitenNerv(lock, geht, lx, av.y - ik.soleH - ry, lz, ik, 3);
            return this._fussNerv(av.y - ik.soleH - ry - probe.g, av, ik, probe); // Boden über der Hüfte (Klippe/ungebaut) — NaN-Wand
        }
        const R = AnazhRealm._gaitReich(ik.l1 + ik.l2);
        let ziel = 0;
        if (geht && entlaeuft()) {
            // DAS ZIEL ENTLÄUFT DER REICHWEITE (platz5, koerper `leibStandZiel`): der Fuß setzt im SELBEN Bild unter dem Knöchel der
            // Pose neu auf (`_gaitSetzen`, wie jeder Stand-Beginn) und die Kette stellt ihn dorthin; nur wo auch der neue Ort R
            // entläuft, zeigt das Bild die Pose. Vorher zeigte es sie stets ein Bild lang: unter dem gesunkenen Becken lag ihre
            // Sohle bis 3,5 cm im Pflaster (Markt :4496, Nerv fussAmBoden 3 von 137 311 Bewohner-Füßen), das nächste Bild setzte neu auf.
            const [vorL, untenL] = [vor, unten];
            [lock.x, lock.z] = [lx, lz];
            this._gaitSetzen(ik, probe, lock);
            [tx, tz, vor, unten] = [lock.x, lock.z, vorAn(lock.x, lock.z), untenAn(lock.x, lock.z)];
            ziel = KC.leibStandZiel(vorL, untenL, vor, unten, R);
            if (ziel === 1 && entlaeuft()) ziel = 2;
            if (ziel !== 1) {
                lock.on = false;
                this._fussGleitenNerv(lock, true, lx, av.y - ik.soleH - ry, lz, ik, 2);
                return this._fussNerv(av.y - ik.soleH - ry - probe.g, av, ik, probe, ziel); // auch der neue Ort entläuft R → die Pose übernimmt
            }
        }
        this._fussGleitenNerv(lock, geht, tx, probe.g, tz, ik, ziel === 1 ? 1 : 0); // der Lock hält: der flache Fuß steht auf seinem Ort
        this._fussNerv(0, av, ik, probe, ziel); // die Kette reicht: die Sohle steht auf der Geraden der Probe (`_twoBoneIK` trifft das Ziel)
        const res = this._twoBoneIK(ik.l1, ik.l2, vor, unten);
        leg.hip.rotation.x = res.hip;
        leg.knee.rotation.x = res.knee;
        // die Sohle liegt dem Boden an (der rollende Fuß kippt um seine Rolle darüber hinaus)
        const kipp = this._gaitSohlenKipp(tx, tz, ik.yaw, probe.g, null, ik);
        leg.ankle.rotation.x = (rollt ? rolle.roll : 0) - (res.hip + res.knee) - probe.kipp;
        // die Hüfte rollt die Kette vom Knöchel der Pose auf den Ort, der Knöchel rollt zurück — die Sohle bleibt am Boden
        const dRoll = geht
            ? KC.leibBeinQuer(querAn(tx, tz), untenV).roll - KC.leibBeinQuer(querAn(lx, lz), untenV).roll
            : 0;
        if (dRoll) leg.hip.rotation.z += dRoll;
        leg.ankle.rotation.z = kipp.quer - (leg.hip.userData.stossRoll || 0) - dRoll;
    }
    // DER NERV DES FUSSES (praesenz1, koerper `fussAmBoden` — die Ratsche der Zelle): wo die Fuß-IK die Lage eines tragenden Fußes
    // SETZT, misst sie die Sohle (der Knöchel des Bilds − seine Höhe über der Sohle − die Rolle) gegen den Boden, auf dem ihre Gerade
    // ruht (`probe.g`) — O(1), Werte, die die Kette ohnehin rechnet; die Zahl je Fuß und Bild zählt `_leibAmBodenZahl` (der Anteil
    // über 3 cm ist das p95 der Sprosse; `hist` je 0,5 cm von |d| bis 20 cm, das letzte Fach darüber — das p95 in cm ist eine
    // Lesung dieser Fächer, ohne Takt). `d` die Höhe der Sohle über dem Boden (m), `wo` der Knöchel.
    _fussNerv(d, wo, ik, probe, ziel = 0) {
        const N0 =
            this._leibAmBodenZahl || (this._leibAmBodenZahl = { fuss: 0, fussBruch: 0, kamera: 0, kameraBruch: 0 });
        const bew = !!(ik && ik.boden); // der Halter ist ein Bewohner (B3d): sein eigenes Fach, das p95 des Spielers bleibt seins
        const N = bew ? N0.bewohner || (N0.bewohner = { fuss: 0, fussBruch: 0, kamera: 0, kameraBruch: 0 }) : N0;
        if (probe) probe.d = d; // die Lage der Sohle dieses Bilds — der Leser der Serie (`_gangSatzFussImGrund`) nimmt sie
        N.fuss++;
        if (ziel) (N.loesen || (N.loesen = [0, 0, 0]))[ziel]++; // `leibStandZiel` beim Lösen: [–, neu aufgesetzt, die Pose]
        const H = N.hist || (N.hist = new Array(41).fill(0));
        H[Number.isFinite(d) ? Math.min(40, Math.floor(Math.abs(d) * 200)) : 40]++;
        const U = AnazhRealm._leibTakt().fussAmBoden(d, 0, true);
        if (U) this._leibAmBodenNerv("der Fuß", U, wo, bew ? "eines Bewohners" : "des Spielers", N);
    }
    // DER NERV „FUSS GLEITET“ (spieler1, koerper `stuetzGleiten` · `fussGleitet` — die Ratsche der Zelle): wo die Fuß-IK den stehenden
    // Fuß SETZT, merkt das Gedächtnis des Stands (am Lock, `lock.gleiten`) seinen Ort beim Aufsetzen und misst den Weg des flachen
    // Fußes bis zum Abheben — hält der Lock, steht er auf seinem Ort; löst er im Stand (Reichweite, Boden über der Hüfte), steht er, wo
    // die Pose ihn trägt, und der Weg dorthin ist das Gleiten. Hebt er ab, zählt `_fussGleitenZahl` den Schritt; über 1 cm meldet
    // `_bruchMelden` im selben Bild. O(1), Werte, die die Kette ohnehin rechnet. `kontakt` der Fuß steht im Gang.
    _fussGleitenNerv(lock, kontakt, x, y, z, ik, weg = 0) {
        const C = AnazhRealm._leibTakt();
        const G = lock.gleiten || (lock.gleiten = {});
        const [n0, s0, an0] = [G.schritte || 0, G.gesetzt || 0, G.an];
        C.stuetzGleiten(G, kontakt, x, y, z, lock.setzen); // ein Setzen des Leibs trennt die Strecken (praesenz5)
        // der Weg des Stands (platz8): wodurch der Fuß dort stand — 1 der Lock hielt, 2 neu aufgesetzt, 4 die Pose, 8 Boden über der Hüfte — und
        // wie weit sich der Leib im Stand drehte (rad)
        if (G.an && !an0) [G.weg, G.gier0, G.dreh] = [0, ik ? ik.yaw : 0, 0];
        if (G.an) [G.weg, G.dreh] = [G.weg | (1 << weg), Math.max(G.dreh, Math.abs(Math.atan2(Math.sin(ik.yaw - G.gier0), Math.cos(ik.yaw - G.gier0))))]; // prettier-ignore
        if ((G.schritte || 0) === n0) return;
        const bew = !!(ik && ik.boden);
        const N0 = this._fussGleitenZahl || (this._fussGleitenZahl = { schritte: 0, gleiten: 0, maxM: 0, gesetzt: 0 });
        const N = bew ? N0.bewohner || (N0.bewohner = { schritte: 0, gleiten: 0, maxM: 0, gesetzt: 0 }) : N0;
        N.schritte++;
        N.gesetzt = (N.gesetzt || 0) + (G.gesetzt || 0) - s0;
        if (G.letzt > N.maxM) N.maxM = G.letzt;
        const U = C.fussGleitet(G.letzt);
        if (!U) return;
        N.gleiten++;
        (N.wege || (N.wege = {}))[G.weg | 0] = (N.wege[G.weg | 0] || 0) + 1;
        (N.dreh || (N.dreh = [])).push(+(G.dreh || 0).toFixed(2), Math.round(100 * U.m));
        if (N.dreh.length > 40) N.dreh.splice(0, 2);
        if (!N.erst) N.erst = `${(100 * U.m).toFixed(1)} cm (Schwelle ${(100 * U.schwelle).toFixed(0)} cm) bei ${G.x.toFixed(1)},${G.z.toFixed(1)}`; // prettier-ignore
        this._bruchMelden(`FUSS GLEITET: der stehende Fuß ${bew ? "eines Bewohners" : "des Spielers"} gleitet — koerper fussGleitet; zuerst ${N.erst} · Täter: stamm/koerper-leib.js (_gaitLegIK, spieler1)`); // prettier-ignore
    }
    // DER MELDER DER LAGE AM BODEN (praesenz1): ein Bruch des Fußes oder der Kamera geht im selben Bild an `_bruchMelden` — je Glied
    // EINE Zeile (der Text ist der Schlüssel des Buchs), die erste Tat nennt cm, Schwelle und Ort, die Wiederholung zählt. `U` das
    // Urteil des Kerns (null: still — nur gezählt).
    _leibAmBodenNerv(wer, U, wo, wessen = "des Spielers", N0) {
        const N =
            N0 ||
            this._leibAmBodenZahl ||
            (this._leibAmBodenZahl = { fuss: 0, fussBruch: 0, kamera: 0, kameraBruch: 0 });
        const k = wer === "die Kamera" ? "kamera" : "fuss";
        if (k === "kamera") N.kamera++;
        if (!U) return;
        if (k === "kamera") N.kameraBruch++;
        else N.fussBruch++;
        const E = this._leibAmBodenErst || (this._leibAmBodenErst = new Map());
        const kw = k + wessen;
        if (!E.has(kw)) E.set(kw, `${U.wie || "im Fels"} ${(100 * U.m).toFixed(1)} cm (Schwelle ${(100 * U.schwelle).toFixed(0)} cm) bei ${wo.x.toFixed(1)},${wo.z.toFixed(1)}`); // prettier-ignore
        this._bruchMelden(`LEIB: ${wer} ${wessen} bricht koerper ${k === "kamera" ? "kameraImFels" : "fussAmBoden"}; zuerst ${E.get(kw)} · Täter: stamm/koerper-leib.js · stamm/koerper-bewegung.js (praesenz1, der Ort, der die Lage setzt)`); // prettier-ignore
    }
    // DIE SOHLE AM HANG (Gelände H5): die Neigung des gezeichneten Bodens unter dem Fuß (der Stand-Leser je ± 0,12 m längs und
    // quer zur Blick-Achse), bis ± 0,45 rad (das Sprunggelenk) — die Sohle kippt mit. Bis H5 blieb sie waagrecht: am 25°-Hang
    // quer stand ihr bergseitiger Rand im Boden (gate:koerper-stand K8 fuss, Median −1,4 cm). EIN Gesetz für Mensch UND Tier:
    // mit `leib` liest es den Boden der Pfote (`_kreaturFussBoden`), die Pfoten-IK des Tiers stellt ihre Sohle darauf (K8 huf);
    // längs trägt den Menschen die Gerade seiner Sohle (`_gaitProbe`, leib.K2), quer dieses Gesetz.
    _gaitSohlenKipp(x, z, yaw, g, leib, ik) {
        const d = 0.12;
        const [s, c] = [Math.sin(yaw), Math.cos(yaw)];
        const y = (a, b) => {
            const v = leib ? this._kreaturFussBoden(leib, x + a, z + b) : this._gaitBodenY(x + a, z + b, ik);
            return Number.isFinite(v) ? v : g;
        };
        const w = (dy) => Math.max(-0.45, Math.min(0.45, Math.atan(dy / (2 * d))));
        const k = this._gaitKippTmp || (this._gaitKippTmp = { laengs: 0, quer: 0 });
        k.laengs = w(y(d * s, d * c) - y(-d * s, -d * c));
        k.quer = w(y(d * c, -d * s) - y(-d * c, d * s));
        return k;
    }

    _animateHumanoidRig(rig, t, walkPhase, isMoving, underwater, emotions, gait) {
        if (!rig) return;
        const r = rig;
        const z = (b, v) => {
            if (b) b.rotation.z = v;
        };
        const x = (b, v) => {
            if (b) b.rotation.x = v;
        };
        // alles zuerst auf neutral (absolut → kein Drift zwischen Posen): die neutrale Pose des Kerns (koerper `leibRigNeutral` —
        // die Arm-Kette in der Ruhe ihres Gusses, alles andere auf 0; dieselbe Funktion setzt das Körper-Studio)
        AnazhRealm._leibTakt().leibRigNeutral(r);
        if (underwater) {
            // Schwimm-Pose: Körper waagerecht (group-Lehne in _animateHuman); hier kraulen die Arme, flattern
            // die Beine, der Kopf hebt leicht. Die Kraul-Winkel wohnen in fx.bewegung.schwimmen.pose.
            const SP = AnazhRealm._schwimmGesetz().pose;
            x(r.head, SP.kopf);
            const aA = isMoving ? SP.armZug : SP.armTreten;
            x(r.armL.shoulder, Math.sin(walkPhase) * aA - SP.armAb);
            x(r.armR.shoulder, Math.sin(walkPhase + Math.PI) * aA - SP.armAb);
            z(r.armL.shoulder, SP.armSpreiz);
            z(r.armR.shoulder, -SP.armSpreiz);
            const kA = isMoving ? SP.beinZug : SP.beinTreten;
            x(r.legL.hip, Math.sin(walkPhase * SP.beinTakt) * kA);
            x(r.legR.hip, Math.sin(walkPhase * SP.beinTakt + Math.PI) * kA);
            return;
        }
        // DIE POSE AN LAND (koerper-core `leibRigPose`, w4-koerper-park — dieselbe Funktion setzt das Körper-Studio): Ruhe ×(1−w) —
        // das Kontrapost mit Atem und der Emotion als Daten-Delta (die Profile über die EINE Emotions-Brücke, das Labor-idle ist
        // der Neutralpunkt; MOTION_RIG_MAP) — und Gehen ×w: die Beine auf dem Ziel des Gang-Gesetzes (tetrapoda gangFuss, das Becken
        // gangBecken, die Zwei-Knochen-IK auf die gebauten Beine `_gaitBeinMass`), die Arme gegen die Beine, die Becken-Senke.
        const wB = gait && Number.isFinite(gait.w) ? Math.max(0, Math.min(1, gait.w)) : isMoving ? 1 : 0;
        const mp = wB < 0.999 ? this._koerperMotionProfile(false, emotions) : null;
        // DIE ARME DES TUNS (stand-lebt 2): das Profil, in dem er steht, nennt, was seine Hände tun (koerper `STAND.tun` — der nahe
        // Leib wie der Satz, der den Stand backt: EIN Weg); im Gehen und ohne Tun null
        r.standTun = mp ? AnazhRealm._leibTakt().leibStandTun(this._koerperMotionName(false, emotions)) : null;
        // (stand-lebt 3) die gebackene Zeile nennt ihr tragendes Bein im Gemüt (`_bewohnerStandGemuet` seite) — der lebende Leib keins
        r.standSeite = emotions && (emotions.seite === 0 || emotions.seite === 1) ? emotions.seite : null;
        const mref = mp ? this._koerperMotionProfile(false, null) : null;
        const SB = wB > 0.001 && gait && gait.S > 0 ? gait.S : 0;
        // DER GANG LIEST DEN SATZ (leib-liest-satz-2, koerper `leibSatzPose`): die Haltung des Gemüts nennt seinen Satz („pwalk/krank“)
        // — der Stand trägt ihn im Profil, der Gang dieselbe Zeile über den Beinen des Gesetzes; bis hier ging der Kranke wie der Gesunde
        const KT = AnazhRealm._leibTakt();
        const satz = wB > 0.001 && emotions && typeof emotions.haltung === "string" ? KT.leibSatzPose(emotions.haltung) : null; // prettier-ignore
        KT.leibRigPose(
            r,
            t,
            walkPhase,
            isMoving,
            gait,
            mp,
            mref,
            SB > 0 ? this._gaitBeinMass(r) : null,
            SB > 0 ? this._gangZeile(true) : null,
            window.__tetrapodaCore,
            satz
        );
        // DER AUSFALLSCHRITT (koerper-core `leibStossPose`, physik.K5 — dieselbe Funktion setzt das Körper-Studio): die Hüfte rollt
        // jedes Bein quer zu seinem Fuß des Stoß-Zustands, im Schwung hebt das Knie ihn — vor der Fuß-IK, die den Stand hält
        if (gait && gait.ik)
            AnazhRealm._leibTakt().leibStossPose(r, gait.stossLeib, gait.ik.yaw, this._gaitBeinMass(r));
        // ═══ KÖRPER-BEWEGUNG (3) — Fuß-IK/Foot-Lock/Becken/Hang-Lehne (nur mit
        // gerüstetem Kontext = der lokale Avatar; s. _gaitTick Budget-Disziplin).
        if (gait && gait.ik) this._gaitApplyFussIK(r, walkPhase, wB, gait.ik);
        // V18.491.85 — Augen-Welle außerhalb MOTION_RIG_MAP (irisSpeed/blinkRate).
        this._animateHumanoidAugen(r, t, emotions);
    }

    // V18.491.85 — Augen-Welle: Ofen-Joints iris/lid aus koerper-MOTION (außerhalb Map).
    // Fail-closed ohne Refs; Idle erlaubt schwachen Blink (Lab-idle blinkRate).
    // V18.491.131 AUGEN_VIS.host=noise-iris
    _animateHumanoidAugen(rig, t, emotions) {
        if (!(rig && (rig.irisL || rig.irisR || rig.lidTL || rig.lidTR))) return;
        const mp = this._koerperMotionProfile(false, emotions);
        if (!mp) return;
        // DER LIDSCHLAG IST GESETZ DES KERNS (tag 25, koerper `lidSchlag`): die Rate der Haltung (`blinkRate` × 34 je Minute, Ruhe 17 —
        // Bentivoglio 1997), je Fenster ein Schlag an der Stelle der Saat des Leibs (`standPerson`, die Bewohner nie zugleich), 280 ms
        // lang (Band 100–400) auf der Uhr des Leibs. Bis hier schlug jedes Lid alle 1/Rate s (30 je Minute) 90 ms lang und halb.
        // Das Gelenk des Lids trägt die Schale UND die oberen Ringe des Gesichts-Netzes (foundry `__gesichtNetzEin` lid): das Lid
        // des Gesichts schließt. DER MUND (koerper `mundOeffnung`/`mundWinkel`): die Haltung nennt das Tun (mahl kaut, gesellig
        // spricht, joy lacht, die Ruhe gähnt selten), der Unterkiefer dreht um sein Gelenk.
        const KC = globalThis.__koerperCore;
        if (
            !KC ||
            typeof KC.lidLage !== "function" ||
            typeof KC.lidSchlag !== "function" ||
            typeof KC.mundOeffnung !== "function"
        )
            throw new Error(
                "AUGEN: koerper-Kern ohne lidLage/lidSchlag/mundOeffnung — Lid und Mund folgen dem Gesetz (fail-closed)"
            );
        const saat = Math.round((Number(rig.standPerson) || 0) * 1e6);
        const [lidY, lidZ] = KC.lidLage(KC.lidSchlag(t, Number(mp.blinkRate) || 0.5, saat));
        if (rig.kiefer)
            rig.kiefer.rotation.x = KC.mundWinkel(KC.mundOeffnung(this._koerperMotionName(false, emotions), t, saat));
        for (const lid of [rig.lidTL, rig.lidTR])
            if (lid && lid.position) {
                lid.position.y = lidY;
                lid.position.z = lidZ;
            }
        const irisSpeed = Number.isFinite(mp.irisSpeed) ? mp.irisSpeed : 0.3;
        if (rig.irisL && !rig._irisBaseL && rig.irisL.position) {
            rig._irisBaseL = rig.irisL.position.clone();
        }
        if (rig.irisR && !rig._irisBaseR && rig.irisR.position) {
            rig._irisBaseR = rig.irisR.position.clone();
        }
        const ox = Math.sin(t * (2 + irisSpeed * 2)) * 0.003;
        const oy = Math.sin(t * (1.6 + irisSpeed * 1.6) + 1.7) * 0.002;
        if (rig.irisL && rig._irisBaseL) {
            rig.irisL.position.set(rig._irisBaseL.x + ox, rig._irisBaseL.y + oy, rig._irisBaseL.z);
        }
        if (rig.irisR && rig._irisBaseR) {
            rig.irisR.position.set(rig._irisBaseR.x + ox, rig._irisBaseR.y + oy, rig._irisBaseR.z);
        }
    }

    // ABSCHIEDS-WELLE (Koerper-Dock A2) — DIE EINE KREATUR-DIAL-QUELLE: liest die fünf
    // allometrischen Dials einer tetrapoda-Gattung LIVE (f.recipes[id].s — das
    // `_klangStudioPreset`-Muster). Fail-soft: kaltes Buch/fremder kind → null.
    _tetrapodaStudioDials(recId, saat) {
        const f = this._foundry;
        const rec = f && f.recipes ? f.recipes[recId] : null;
        // WELCHES Rezept eine Seele liest, pinnt TETRAPODA_SOUL_MAP (Daten) — hier nur
        // die Form-Wache (must-ignore, kein kind-Literal: das klang-Leser-Muster).
        const s = rec && rec.s && typeof rec.s === "object" ? rec.s : null;
        // DIE GATTUNG DER WELT (tetrapoda `gattungDerWelt`, fremde-physik#1): die Population dieser Saat streut um das Mittel aus
        // Buch und lebendem Rezept — HIER, an der EINEN Dial-Quelle, damit jeder Leser (Guss, Modul-Glieder, Guss-Stempel) dieselbe
        // Population sieht; `saat` (frei) gießt die Population einer anderen Saat (der Kern-Lauf), ohne sie die der Welt (`_saatJe`).
        const core = typeof window !== "undefined" && window.__tetrapodaCore;
        const welt =
            core && core.GATTUNGEN && core.GATTUNGEN[recId]
                ? core.gattungDerWelt(recId, saat !== undefined ? saat : AnazhRealm._saatJe(this), s)
                : s;
        // DIE PRÄGUNG DER GATTUNG = VORRANG-Quelle (ws.studioOv, geschrieben vom EINEN Übergabe-Kanal und den Werkstatt-
        // Reglern): die fünf allometrischen Dials ÜBER die Population — das Wort des Spielers gilt genau. Alle Konsumenten folgen:
        // _ofenKreaturDials (Memo-Key trägt die Dials) und _tetrapodaSoulParts. Nur KÜNFTIGE Spawns lesen hier; bestehende
        // Kreaturen bleiben wie gegossen.
        const p = this._studioPraegung(recId);
        return p ? Object.assign({}, welt || {}, p) : welt;
    }
    // ═══ DER KREATUR-OFEN ═══
    // Die Gattung reist als ASSET durch dieselbe Foundry wie die Pflanzen (BAKERS_BY_KIND.kreatur, Worker
    // UND hier); der Stamm assembliert via _foundryBuildMesh und memoiert je Art+Dials+Stufe → jede
    // Kreatur ist ein Template-CLONE. _ofenKreaturDials: TETRAPODA_SOUL_MAP = welches Rezept,
    // TETRAPODA_DIAL_MAP = wie; tag-neutral (nur Längen/Positionen). null → Modul-bodyParts bleiben.
    // `schwere` (frei, m/s² wie `state.gravity`): die Schwere, unter der gegossen wird — ohne sie die der Welt (die Erd-Gestalt
    // einer fremden Welt, `_beinQuerErde`, fragt mit der der Erde). `saat` (frei): die Saat, deren Population gegossen wird —
    // ohne sie die der Welt (`_saatJe`); der Kern-Lauf (diag-tier-anatomie --fremde-physik) gießt je Saat seine eigene.
    // DIE GATTUNG DER WELT (tetrapoda `gattungDerWelt`, fremde-physik#1): die Gestalt-Dials der Population dieser Saat im Band der
    // Art, gelesen an der EINEN Dial-Quelle (`_tetrapodaStudioDials`). Weicht sie vom Buch ab, reist sie als Dials (istDefault false: die
    // Platte trägt sie unter ihrem Hash, `_foundryRequest`), sonst gießt der Faden das Buch.
    _ofenKreaturDials(recId, ovOpt, schwere, saat) {
        const core = typeof window !== "undefined" && window.__tetrapodaCore;
        if (!core || !core.GATTUNGEN || !core.GATTUNGEN[recId]) return null;
        const buchG = core.GATTUNGEN[recId];
        const buch = this._tetrapodaStudioDials(recId, saat);
        const dials = Object.assign({}, buchG, buch || {}, ovOpt && typeof ovOpt === "object" ? ovOpt : {});
        // DIE SCHWERE DER WELT IM GUSS (Karte 2 leben.evolution.fremde-physik#1): der Leib wird unter dem Gesetz der Welt
        // gegossen (`state.gravity`, `_weltGesetz` schwere) — tetrapoda `deriveTierParams` liest sie als `schwere` (g/g_Erde, der
        // Glied-Querschnitt ∝ g^0,80, Biewener 2005). Das Wort der Erde ist der Wert des Dials ohne ihn: an der Erde reist er nicht
        // (Memo-Schlüssel, IDB-Platte und Bytes der Erd-Gestalt bleiben), jede andere Schwere gießt ihre eigene Vorlage.
        const gWelt = -(schwere !== undefined ? schwere : this.state.gravity),
            gErde = -AnazhRealm.WELT_GESETZ_ERDE.schwere;
        if (gWelt !== gErde) dials.schwere = gWelt / gErde;
        // istDefault steuert den IDB-Pfad: nur die unveränderte Gattungs-Gestalt
        // darf die Platte lesen/schreiben (Regler-Unikate bleiben Unikate, W-A1).
        const istDefault = !ovOpt && JSON.stringify(dials) === JSON.stringify(Object.assign({}, buchG));
        return { dials, istDefault };
    }
    _ofenKreaturKey(recId, dials, lod) {
        let d = "";
        try {
            d = JSON.stringify(dials || {});
        } catch (_e) {
            d = "";
        }
        // DIE FASSUNG AM SCHLÜSSEL (Hülles Naht `AnazhRealm.fassung`, Netz 6.12.): nach einem heißen Tausch, der einen GIESSER der Art
        // trifft, trägt der Schlüssel dessen Fassung — ein Guss des alten Gesetzes liegt nie unter dem neuen Schlüssel, und wer
        // nach dem Tausch fragt, bestellt neu (Nami 6.12.: das Gespann des Japanrinds stand „offen“, der Büffel am alten Guss).
        // Ein Tausch ohne Gießer (der Gang) lässt ihn stehen (platz5 9.12., `_ofenFassung`). Vor dem ersten Tausch („boot“) byte-gleich.
        const f = this._ofenFassung(recId);
        return recId + "|" + (lod | 0) + "|" + d + (f && /@(?!boot(\+|$))/.test(f) ? "|" + f : ""); // (je Teil des Stempels: eins nach dem ersten Tausch)
    }
    // DAS BUCH EINER ART UND SEINE FASSUNG (`AnazhRealm.fassungStempel`): das Buch aus dem Stammbaum der Foundry (`rezepte` je Kern,
    // derselbe, den `_kernTauschOfen` liest); ohne Naht, ohne Stammbaum oder für ein Rezept ohne Buch null
    // DIE FASSUNG SEINER GIESSER, NIE DIE DES BUCHS (platz5 9.12., FUND 1b61c52e9f; DENKWEISE Satz 8): der Stempel nennt `<buch>:giesser` —
    // die Fassung der Glieder, aus denen der Guss liest (`kernTausch` setzt sie, `AnazhRealm.giesserFassung`) — für das Buch der Art und
    // jedes Buch, dessen Tausch ihre Vorlagen fallen lässt (`KERN_TAUSCH[k].ofen`: koerper trägt die Tier-Haut, `[""]`). Bis hier trug er
    // die Fassung des ganzen Buchs: nach jedem Tausch des Gangs fand kein stehendes Tier seine Vorlage, ferne Tiere behielten die alten
    // Posen und der Back-Leib ihres Satzes goss ohne Vorlage im Haupt-Faden (FADEN-UMGANGEN `_tierSatzFuer`)
    // FEHLT DIE NAHT (ein Gerät lädt diesen Kern vor ihr: GTX, ein halber Tausch, die Boot-Reihenfolge), laufen Schlüssel und Gespann
    // wie vor ihr — ohne Fassung, EINMAL laut im Bruch-Buch beim Namen dessen, was fehlt, nie ein Wurf
    _ofenFassung(recId) {
        if (
            typeof AnazhRealm.fassung !== "function" ||
            typeof AnazhRealm.fassungStempel !== "function" ||
            typeof AnazhRealm.fassungGilt !== "function" ||
            typeof this._fassungBestellung !== "function" ||
            typeof this._abgeleitetMelden !== "function"
        ) {
            if (!this._fassungFehltGemeldet && typeof this._bruchMelden === "function") {
                this._fassungFehltGemeldet = true;
                const fehlt = ["fassung", "fassungStempel", "fassungGilt"]
                    .filter((k) => typeof AnazhRealm[k] !== "function")
                    .concat(["_fassungBestellung", "_abgeleitetMelden"].filter((k) => typeof this[k] !== "function"));
                this._bruchMelden(
                    "FASSUNG: die Naht fehlt (" + fehlt.join(", ") + ") — Ofen-Schlüssel und Gespanne ohne Fassung"
                );
            }
            return null;
        }
        const sb = this._foundry && this._foundry.stammbaum;
        if (!sb) return null;
        let M = this._ofenBuchVon;
        if (!M || M.sb !== sb) {
            M = this._ofenBuchVon = { sb, von: new Map() };
            const KT = AnazhRealm.KERN_TAUSCH || {};
            const faellt = (r) =>
                Object.keys(KT).filter((k) => (KT[k].ofen || []).some((a) => (r + "|").startsWith(a)));
            for (const k of sb.kerne || [])
                for (const r of (k && k.rezepte) || [])
                    M.von.set(
                        r,
                        [...new Set([k.kern, ...faellt(r)])].map((b) => b + ":giesser")
                    );
        }
        const buecher = M.von.get(recId);
        return buecher ? AnazhRealm.fassungStempel(...buecher) : null;
    }
    // KLON-REBIND (V18.463, ein Gesetz für Mensch UND Tier): SkinnedMesh.clone teilt das Template-Skelett —
    // jede Instanz bindet auf IHRE geklonten Bones um (Bind-Matrix bleibt).
    // Häute mit derselben Gelenk-Reihe teilen EIN Skelett (`_ofenEinSkelett`: in der Vorlage tragen alle Häute eines Leibs dieselbe).
    static _ofenKlonRebind(klon, teile) {
        const skelette = new Map();
        klon.traverse((n) => {
            if (!n.isSkinnedMesh || !n.userData.__skinJoints) return;
            const bones = n.userData.__skinJoints.map((nm) => teile[nm]).filter(Boolean);
            if (!bones.length) return;
            const key = bones.map((b) => b.uuid).join(",");
            let sk = skelette.get(key);
            if (!sk) {
                skelette.set(key, (sk = AnazhRealm._ofenSkelett(bones)));
                // die Wurzel des Klons: der oberste Vorfahr der Knochen, solange der Klon noch an keiner Szene hängt
                let w = bones[0];
                while (w.parent) w = w.parent;
                if (w.isScene) throw new Error("KNOCHEN-WURZEL: der Klon hängt beim Binden schon in der Szene");
                AnazhRealm._knochenWurzel(sk, w);
            }
            n.bind(sk, n.bindMatrix.clone());
        });
    }
    // DIE KNOCHEN RELATIV ZUR WURZEL (GTX 1050 als Gast der Meister-Welt, 3.12.: jede Haut lud ihre Knochen-Reihe in JEDEM Bild —
    // r184s Knochen-Puffer ist ein NodeUniformBuffer, `update()` sagt immer ja —, und die Reihe trug die Welt-Lage jedes Knochens:
    // ein Tier, das nur wandert, änderte sie in jedem Bild). Ein Skelett mit Wurzel (`_ofenKlonRebind`: der Klon eines Leibs)
    // rechnet seine Reihe RELATIV zur Wurzel (die Kette der Gelenk-Matrizen bis zu ihr, Bit für Bit dieselbe, solange die Pose
    // steht) und zählt `__knochenVer` nur, wenn ein Wert sich ändert; die Welt-Lage der Wurzel trägt eine Uniform des Objekts
    // (`__wurzelWelt`, im Vor-Bild `__wurzelVor`), die Haut-Naht des Shaders (`_knochenPufferName`) setzt sie vor die Knochen:
    // bindMatrixInverse · W_Wurzel · Σ w·B′ · bindMatrix — dieselbe Lage wie zuvor. Hülle, Knochen, bindMatrix und jeder
    // CPU-Leser (applyBoneTransform, Stoff-Gang, Glieder) bleiben in der Welt; nur die Reihe des Shaders wird relativ. Der Upload
    // fällt, wenn die Version steht (`be.updateBinding`, bild-kosten „EIN SCHREIBEN“).
    static _knochenWurzel(sk, wurzel) {
        sk.__wurzel = wurzel;
        sk.__wurzelWelt = new THREE.Matrix4();
        sk.__wurzelVor = new THREE.Matrix4();
        sk.__wurzelJetzt = new THREE.Matrix4();
    }
    static _knochenWurzelGesetz() {
        const S = THREE.Skeleton.prototype;
        if (S.__anazhWurzel) return;
        if (typeof S.update !== "function")
            throw new Error("KNOCHEN-WURZEL: r184 Skeleton.update fehlt (Vendor-Drift)");
        // ein Skelett ohne Wurzel (Vorlage, Bühne, jede fremde Haut) liest die Identität: seine Reihe trägt die Welt wie bisher
        const eins = new THREE.Matrix4();
        Object.defineProperty(S, "__wurzelWelt", { value: eins, writable: true, configurable: true });
        Object.defineProperty(S, "__wurzelVor", { value: eins, writable: true, configurable: true });
        const rohUpdate = S.update;
        const inv = new THREE.Matrix4(),
            m = new THREE.Matrix4(),
            f = new Float32Array(16);
        let stempel = 0;
        // die Lage eines Knotens relativ zur Wurzel aus der Kette seiner `matrix` (je Ruf einmal je Knoten); null: nicht unter ihr
        const rel = (n, R, s) => {
            if (n === R) return eins;
            if (n.__knochenRelStempel === s) return n.__knochenRel;
            const p = n.parent ? rel(n.parent, R, s) : null;
            if (!p) return null;
            (n.__knochenRel || (n.__knochenRel = new THREE.Matrix4())).multiplyMatrices(p, n.matrix);
            n.__knochenRelStempel = s;
            return n.__knochenRel;
        };
        S.update = function () {
            const R = this.__wurzel;
            if (!R) return rohUpdate.call(this);
            this.__wurzelWelt.copy(R.matrixWorld);
            const B = this.boneMatrices,
                bones = this.bones,
                bi = this.boneInverses;
            // DIE KETTE RUHT (Gebot 7, die Kosten an der Änderung): die Reihe relativ zur Wurzel ist eine Funktion der Gelenk-Matrizen
            // ihrer Kette (jeder Knoten zwischen Knochen und Wurzel, `__kette`). Steht jede seit der letzten Rechnung Bit für Bit, steht
            // die Reihe — 16 Vergleiche je Glied statt zwei Produkten, Kopie und Vergleich je Knochen (GTX 1050: 35,5 µs je Rechnung
            // bei 40 Knochen). Ein Knochen außerhalb der Wurzel liest die Welt: seine Kette ruht nie (`__kette` null).
            const K = this.__kette;
            if (K && B.__knochenVer !== undefined) {
                const L = this.__ketteLokal;
                let ruht = true;
                for (let j = 0, o = 0; ruht && j < K.length; j++, o += 16) {
                    const e = K[j].matrix.elements;
                    for (let k = 0; k < 16; k++)
                        if (L[o + k] !== e[k]) {
                            ruht = false;
                            break;
                        }
                }
                if (ruht) {
                    AnazhRealm._knochenLebend.set(this, AnazhRealm._schattenBild | 0);
                    return;
                }
            }
            const s = ++stempel;
            let neu = B.__knochenVer === undefined,
                welt = false,
                weg = 0,
                leibR = 0;
            for (let i = 0; i < bones.length; i++) {
                const r = bones[i] ? rel(bones[i], R, s) : null;
                if (r && this.__leibR === undefined)
                    leibR = Math.max(leibR, Math.hypot(r.elements[12], r.elements[13], r.elements[14]));
                if (r) m.multiplyMatrices(r, bi[i]);
                else {
                    // ein Knochen außerhalb der Wurzel: W_Wurzel⁻¹ · Welt — richtig, aber nicht Bit für Bit stehend
                    if (!welt) (inv.copy(R.matrixWorld).invert(), (welt = true));
                    m.multiplyMatrices(inv, bones[i] ? bones[i].matrixWorld : eins).multiply(bi[i]);
                }
                m.toArray(f);
                const o = i * 16;
                for (let k = 0; k < 16; k++)
                    if (B[o + k] !== f[k]) {
                        if (k >= 12 && k < 15 && Math.abs(f[k] - B[o + k]) > weg) weg = Math.abs(f[k] - B[o + k]);
                        B[o + k] = f[k];
                        neu = true;
                    }
            }
            if (this.__leibR === undefined) {
                this.__leibR = leibR;
                this.__poseWeg = 0;
            } else if (weg > 0) this.__poseWeg += weg;
            // die Kette einmal (jeder Knoten von Knochen bis unter die Wurzel), ihr Stand nach jeder Rechnung
            if (this.__kette === undefined) {
                const ks = new Set();
                for (const b of bones)
                    for (let n = b; b && n !== R; n = n.parent) {
                        if (!n) {
                            ks.clear();
                            welt = true;
                            break;
                        }
                        ks.add(n);
                    }
                this.__kette = welt ? null : [...ks];
                if (this.__kette) this.__ketteLokal = new Float64Array(this.__kette.length * 16);
            }
            if (this.__kette)
                for (let j = 0; j < this.__kette.length; j++)
                    this.__ketteLokal.set(this.__kette[j].matrix.elements, j * 16);
            // DER LEIB ZIEHT SEINEN SCHATTEN (bild-schatten `_loopShadowUpdate`): wer in diesem Bild seine Reihe rechnete, lebt im
            // Schatten — mit dem Bild, dem Weg seiner Pose (Wurzel-Einheiten, die Summe der größten Verschiebung je Rechnung) und
            // seinem Radius um die Wurzel (die Kette der Bind-Pose)
            AnazhRealm._knochenLebend.set(this, AnazhRealm._schattenBild | 0);
            if (neu) {
                B.__knochenVer = (B.__knochenVer | 0) + 1;
                if (this.boneTexture) this.boneTexture.needsUpdate = true;
            }
        };
        AnazhRealm._knochenLebend = new Map();
        S.__anazhWurzel = true;
    }
    // EIN SKELETT JE LEIB (CPU-Takt, GTX 1050 als Gast der Meister-Welt, 1 987 Werke): jede Haut band nur die Gelenke ihrer
    // Primitive (Haut, Fell, die starren Sippen `_ofenStarrBinden`) — ein Wolf trug 10 Häute in 5 Gelenk-Reihen über 27 Knochen, jede
    // auf 40 aufgefüllt, und jeder Klon band jede Haut an ein EIGENES Skelett: 10 Knochen-Rechnungen und 10 Vor-Kopien je Wolf und
    // Bild (`_bewegungKnochen`), `_diaetObjektGang` 4,9 ms je Bild bei 30 Wölfen. Jetzt trägt jede Haut der Vorlage die EINE Reihe
    // des Leibs (die Gelenke aller Häute in der Ordnung ihres ersten Auftritts), ihr `skinIndex` zeigt EINMAL in der Vorlage auf
    // denselben Knochen in ihr (die Füllplätze auf das erste eigene Gelenk, wie `_ofenSkelett` sie füllt) — derselbe Knochen,
    // dieselbe Inverse aus derselben Pose: das Bild bleibt. Nur, wenn die Reihe dabei nicht über das Raster der längsten Haut
    // wächst (der Shader legt die Knochen-Reihe fest an, jede Haut lädt sie je Bild); sonst behält jede Haut ihre Reihe.
    static _ofenEinSkelett(root) {
        const haeute = [];
        root.traverse((n) => {
            if (n.isSkinnedMesh && Array.isArray(n.userData.__skinJoints) && n.skeleton) haeute.push(n);
        });
        if (haeute.length < 2) return;
        const R = AnazhRealm.KNOCHEN_RASTER;
        const raster = (k) => Math.ceil(k / R) * R;
        const namen = [];
        const platz = new Map();
        const knochen = new Map();
        let laengste = 0;
        for (const h of haeute) {
            const L = h.userData.__skinJoints;
            laengste = Math.max(laengste, raster(L.length));
            L.forEach((nm, j) => {
                if (!platz.has(nm)) {
                    platz.set(nm, namen.length);
                    namen.push(nm);
                    knochen.set(nm, h.skeleton.bones[j]);
                } else if (knochen.get(nm) !== h.skeleton.bones[j])
                    throw new Error("EIN SKELETT: das Gelenk „" + nm + "“ trägt in zwei Häuten zwei Knochen");
            });
        }
        if (raster(namen.length) > laengste) return;
        const sk = AnazhRealm._ofenSkelett(namen.map((nm) => knochen.get(nm)));
        const umgezeigt = new Map();
        for (const h of haeute) {
            const L = h.userData.__skinJoints;
            const a = h.geometry.attributes.skinIndex;
            if (!a || a.isInterleavedBufferAttribute || !a.array)
                throw new Error("EIN SKELETT: die Haut „" + (h.name || h.type) + "“ trägt keinen eigenen skinIndex");
            // die Umzeigung schreibt in eine EIGENE Reihe der Vorlage — das Roh-Array des Werks bleibt, wie es kam (gösse dasselbe
            // Werk ein zweites Mal, zeigte es sonst doppelt um)
            const reihe = L.join("|");
            const da = umgezeigt.get(a);
            if (da) {
                if (da.reihe !== reihe)
                    throw new Error("EIN SKELETT: zwei Häute teilen einen skinIndex mit zwei Gelenk-Reihen");
                h.geometry.setAttribute("skinIndex", da.neu);
            } else {
                const neu = L.map((nm) => platz.get(nm));
                const A = a.array;
                const B = new A.constructor(A.length);
                for (let i = 0; i < A.length; i++) B[i] = A[i] < neu.length ? neu[A[i]] : neu[0];
                const na = new THREE.BufferAttribute(B, a.itemSize, a.normalized);
                umgezeigt.set(a, { reihe, neu: na });
                h.geometry.setAttribute("skinIndex", na);
            }
            h.userData.__skinJoints = namen.slice();
            h.bind(sk, h.bindMatrix.clone());
        }
    }
    // DAS KNOCHEN-RASTER (w27-takt-gc): r184 schlüsselt den Knoten-Bau einer SkinnedMesh mit der Zahl ihrer Knochen
    // (`getMaterialCacheKey`: `skeleton.bones.length` — der Shader legt die Knochen-Reihe mit fester Länge an), und die Haut
    // eines Tiers bindet nur die Gelenke, die eines ihrer Primitive trägt (foundry-core `skinJoints`): die Zahl folgt dem
    // Erbgut und der Stufe. Jeder neue Leib baute so Graph und Programm neu, obwohl er Graph, Geometrie und Stoff mit dem
    // vorigen teilte (dorf Ego eingelaufen, GTX 1050 7ce5b9b6: 17 Knoten-Bauten in 36 s, jeder ein neuer Leib, keiner
    // verdrängt; zwei Wölfe unterschieden sich nur in 29 ↔ 21 und 10 ↔ 7 Knochen). Jede Ofen-Bindung füllt ihr Skelett darum
    // bis zum nächsten Vielfachen von KNOCHEN_RASTER auf — mit ihrem ERSTEN EIGENEN Gelenk, nie einem fremden Knochen: jeder
    // Knochen der Reihe bleibt ein Gelenk des Leibs (die Kreatur-Kosten-Invariante `rZwillingKnochen` zählt jeden, der keins
    // ist — ein Platzhalter ohne Namen färbte z370 rot). Kein skinIndex zeigt auf die Füllplätze; der Knochen-Index, `indexOf`
    // (der erste Platz ist der echte), `__skinJoints` und jeder Leser über sie bleiben, wie sie waren.
    static _ofenSkelett(bones) {
        const n = Math.ceil(bones.length / AnazhRealm.KNOCHEN_RASTER) * AnazhRealm.KNOCHEN_RASTER;
        const alle = bones.slice();
        while (alle.length < n) alle.push(bones[0]);
        return new THREE.Skeleton(alle);
    }
    // DIE STARR-BINDUNG (Mensch UND Tier, am EINEN Ofen-Chokepoint): jedes starre Teil (Pfote · Ohr · Lid ·
    // Kopf · Kiefer · Schwanzspitze …) hing als eigenes Mesh an seinem Gelenk — ein Draw plus ein Schatten-Draw
    // je Teil. Gemessen 02.10. (Mess-Wiese, Holz voll): 5 nahe Wölfe = 421 von 474 Draws, je Wolf 35 starre
    // Teile. Teile derselben Sippe (Stoff × Attribut-Form, phyto-core `budgetSippe`; die Farbe reist als Vertex-Farbe)
    // verschmelzen zu EINEM SkinnedMesh; jeder Vertex hängt starr an sein Gelenk (skinIndex = Gelenk, Gewicht
    // 1), die GPU posiert, was vorher der Szenen-Graph je Teil trug. Die Gelenke bleiben Gelenke: Gang,
    // Lid-Skala, Iris, Halter, Fern-Fit (dominanter Bone) lesen dieselben Objekte. Geometrie im Wurzel-Raum der
    // Bind-Pose; Klone binden über __skinJoints um (_ofenKlonRebind) wie die Haut.
    static _ofenStarrBinden(root) {
        root.updateMatrixWorld(true);
        const wurzelInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
        // Gelenk-Namen müssen eindeutig sein — der Klon findet seine Bones über den Namen.
        const namen = new Map();
        root.traverse((n) => {
            if (!n.isMesh && n.name) namen.set(n.name, namen.has(n.name) ? null : n);
        });
        const gruppen = new Map();
        root.traverse((n) => {
            if (!n.isMesh || n.isSkinnedMesh || n.isInstancedMesh || !n.geometry || !n.parent) return;
            if (Array.isArray(n.material) || !n.material || n.visible === false) return;
            const g = n.geometry;
            if (!g.attributes.position || (g.morphAttributes && Object.keys(g.morphAttributes).length)) return;
            // DIE SIPPE des Budget-Gesetzes (phyto-core `budgetSippe`, am Mesh gestempelt) sagt, was bindet — dieselbe
            // Regel, mit der es die Draws zählt; null (Tür-Flügel drehen sich selbst, eine Haut ist ihr eigenes
            // SkinnedMesh) bindet nie. Zwei Materialien teilen nie eine Geometrie.
            const sippe = n.userData ? n.userData.__sippe : null;
            if (!sippe) return;
            let gelenk = n.parent;
            while (gelenk && gelenk.isMesh) gelenk = gelenk.parent;
            if (!gelenk || !gelenk.name || namen.get(gelenk.name) !== gelenk) return;
            const key = sippe + "|" + n.material.uuid;
            let gr = gruppen.get(key);
            if (!gr) gruppen.set(key, (gr = []));
            gr.push({ mesh: n, gelenk });
        });
        const m = new THREE.Matrix4();
        const nm = new THREE.Matrix3();
        const v = new THREE.Vector3();
        for (const teile of gruppen.values()) {
            if (teile.length < 2) continue;
            const g0 = teile[0].mesh.geometry;
            const attrNamen = Object.keys(g0.attributes);
            let nV = 0,
                nI = 0;
            for (const t of teile) {
                const g = t.mesh.geometry;
                nV += g.attributes.position.count;
                nI += g.index ? g.index.count : g.attributes.position.count;
            }
            // Normale und Farbe stehen im Eck-Format der Pipe (`_eckForm`): sie verschmelzen dicht zu drei Werten je Ecke und gehen
            // in ihrer Form zurück
            const eck = (a) => (a === "normal" || a === "color") && g0.attributes[a].itemSize === 4;
            const daten = {};
            for (const a of attrNamen) daten[a] = new Float32Array(nV * (eck(a) ? 3 : g0.attributes[a].itemSize));
            const index = nV > 65535 ? new Uint32Array(nI) : new Uint16Array(nI);
            const skinIndex = new Uint16Array(nV * 4);
            const skinWeight = new Float32Array(nV * 4);
            const bones = [];
            const boneIdx = new Map();
            let ov = 0,
                oi = 0;
            for (const t of teile) {
                const g = t.mesh.geometry;
                const n = g.attributes.position.count;
                m.multiplyMatrices(wurzelInv, t.mesh.matrixWorld);
                nm.getNormalMatrix(m);
                for (const a of attrNamen) {
                    const src = g.attributes[a];
                    const dst = daten[a];
                    const k = eck(a) ? 3 : src.itemSize;
                    for (let i = 0; i < n; i++) {
                        if (a === "position" || a === "normal") {
                            v.fromBufferAttribute(src, i);
                            if (a === "position") v.applyMatrix4(m);
                            else v.applyMatrix3(nm).normalize();
                            dst[(ov + i) * 3] = v.x;
                            dst[(ov + i) * 3 + 1] = v.y;
                            dst[(ov + i) * 3 + 2] = v.z;
                        } else for (let c = 0; c < k; c++) dst[(ov + i) * k + c] = src.getComponent(i, c);
                    }
                }
                let b = boneIdx.get(t.gelenk);
                if (b === undefined) {
                    b = bones.length;
                    bones.push(t.gelenk);
                    boneIdx.set(t.gelenk, b);
                }
                for (let i = 0; i < n; i++) {
                    skinIndex[(ov + i) * 4] = b;
                    skinWeight[(ov + i) * 4] = 1;
                }
                if (g.index) for (let i = 0; i < g.index.count; i++) index[oi++] = g.index.getX(i) + ov;
                else for (let i = 0; i < n; i++) index[oi++] = ov + i;
                ov += n;
            }
            const geo = new THREE.BufferGeometry();
            for (const a of attrNamen) {
                const src = g0.attributes[a];
                geo.setAttribute(
                    a,
                    eck(a)
                        ? AnazhRealm._eckForm(a, daten[a], nV)
                        : new THREE.BufferAttribute(daten[a], src.itemSize, src.normalized)
                );
            }
            geo.setIndex(new THREE.BufferAttribute(index, 1));
            geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndex, 4));
            geo.setAttribute("skinWeight", AnazhRealm._hautGewicht(skinWeight, 4));
            const t0 = teile[0].mesh;
            const starr = new THREE.SkinnedMesh(geo, t0.material);
            starr.castShadow = t0.castShadow;
            starr.receiveShadow = t0.receiveShadow;
            starr.userData.sharedGeom = true;
            if (t0.userData && t0.userData.__klasse) starr.userData.__klasse = t0.userData.__klasse;
            starr.userData.__skinJoints = bones.map((b) => b.name);
            for (const t of teile) t.mesh.parent.remove(t.mesh);
            root.add(starr);
            starr.updateMatrixWorld(true);
            starr.bind(AnazhRealm._ofenSkelett(bones), starr.matrixWorld.clone());
            // Die Bind-Box reist mit (wie die der Haut aus dem Assemble): Box3-Leser der Welt-Gestalt messen den
            // Klon sonst über ein frisch umgebundenes, noch nicht posiertes Skelett.
            geo.computeBoundingBox();
            starr.boundingBox = geo.boundingBox.clone();
        }
    }
    // Der Beipack-Leser (GENERISCH für jede Gelenk-Gattung — Tier UND Mensch):
    // Reply-Einträge → Gelenk-Gruppen (benannt!) + Meshes an ihren Gelenken.
    // Liefert {root, teile, tailNamen, minY} oder null.
    _ofenAssembleAsset(meshes) {
        if (!Array.isArray(meshes) || !meshes.length || typeof THREE === "undefined") return null;
        let skelett = null;
        for (const m of meshes) if (m && m.kind === "__skelett" && m.skelett) skelett = m.skelett;
        if (!skelett || !Array.isArray(skelett.joints) || !skelett.joints.length) return null;
        const root = new THREE.Group();
        const teile = {};
        // V18.463 — trägt der Beipack skinJoints (Mensch-Hüllen), werden die
        // Gelenke BONES (Bone erbt Object3D — Gruppen-Semantik bleibt), damit
        // die Haut-/Kleid-Hüllen als SkinnedMesh binden können.
        const mitBones = Array.isArray(skelett.skinJoints) && skelett.skinJoints.length > 0;
        for (const j of skelett.joints) {
            if (!j || !j.name) continue;
            const g = mitBones ? new THREE.Bone() : new THREE.Group();
            g.name = j.name;
            teile[j.name] = g;
        }
        const rootName = skelett.root || "wolf";
        for (const j of skelett.joints) {
            if (!j || !j.name) continue;
            const g = teile[j.name];
            if (j.parent && teile[j.parent]) teile[j.parent].add(g);
            else if (j.name === rootName) root.add(g);
            else (teile[rootName] || root).add(g);
            if (Array.isArray(j.pos)) g.position.set(j.pos[0], j.pos[1], j.pos[2]);
            if (Array.isArray(j.quat)) g.quaternion.set(j.quat[0], j.quat[1], j.quat[2], j.quat[3]);
            if (Array.isArray(j.scale)) g.scale.set(j.scale[0], j.scale[1], j.scale[2]);
        }
        // das Volumen der geschlossenen Haut (1310-15, der Ofen misst es vor dem Stoff-Schnitt) hängt am Gelenk der Hülle —
        // die Masse liest es (`_leibVolumen`), nie die offene Fläche
        if (skelett.leibV > 0 && teile[rootName]) teile[rootName].userData.__leibV = skelett.leibV;
        let gebaut = 0;
        for (const m of meshes) {
            if (!m || m.kind === "__skelett") continue;
            const mesh = this._foundryBuildMesh(m);
            if (!mesh) continue;
            // Template-Geometrie ist über ALLE Klone geteilt — der Dispose-
            // Chokepoint (_disposeSoulGroup) lässt sharedGeom stehen.
            mesh.userData.sharedGeom = true;
            // Die Seh-Klasse des Stoffs steht am Teil: die Gelenk-Gestalt wählt mit ihr den Wurf-Teil (`wurf.seh`, S3).
            if (m.mat && typeof m.mat.seh === "string") mesh.userData.__seh = m.mat.seh;
            if (m.lage > 0) mesh.userData.__lage = m.lage; // die Lage des Stoffs über der Haut (der Ofen, `__lage`)
            (teile[m.joint] || teile[rootName] || root).add(mesh);
            gebaut++;
        }
        if (!gebaut) return null;
        root.updateMatrixWorld(true);
        // V18.463 — die Haut-/Kleid-Hüllen BINDEN: SkinnedMesh an die Bone-
        // Gelenke der Default-Pose (Bind-Matrix = Welt-Pose beim Assemble;
        // die Geometrie ist Charakter-lokal gebacken — deckungsgleich).
        if (mitBones) {
            const bones = skelett.skinJoints.map((nm) => teile[nm]).filter(Boolean);
            root.traverse((n) => {
                if (!n.isSkinnedMesh) return;
                n.userData.__skinJoints = skelett.skinJoints.slice();
                n.bind(AnazhRealm._ofenSkelett(bones), n.matrixWorld.clone());
            });
        }
        // DIE SOHLE steht auf dem Boden, nie das Fell darunter (Integration W5-Körper): die Fell-Schalen (aSchale) reichen
        // unter der Pfote bis 3,3 cm tiefer (Bär) — sie hoben das Tier um ihre Länge über den Boden (Wolf 1,3 cm). Der
        // Stand (minY: Boden-Versatz, Bein-IK, Bein-Länge) liest die Haut.
        const sohle = new THREE.Box3();
        root.traverse((n) => {
            if (n.isMesh && !(n.geometry && n.geometry.attributes && n.geometry.attributes.aSchale))
                sohle.expandByObject(n);
        });
        const bb = new THREE.Box3().setFromObject(root);
        AnazhRealm._ofenStarrBinden(root);
        AnazhRealm._ofenEinSkelett(root);
        // DIE KÖRPER-KUGEL: jede geskinnte Hülle (Haut · Fell · Kleid · starre Teile) cullt gegen die Bind-Hülle
        // des GANZEN Körpers × 1,25 — jede Pose bleibt darin (Glieder drehen um Gelenke im Leib). Die Bind-BBox
        // der Einzel-Hülle log (darum zeichneten Haut und Fell nie gecullt), die Körper-Hülle nicht: außerhalb
        // des Blicks und je Schatten-Kaskade fällt der Draw. Klone erben die Kugel (SkinnedMesh.copy).
        if (!bb.isEmpty()) {
            const kugel = bb.getBoundingSphere(new THREE.Sphere());
            kugel.radius *= 1.25;
            const inv = new THREE.Matrix4();
            root.updateMatrixWorld(true);
            root.traverse((n) => {
                if (!n.isSkinnedMesh) return;
                n.boundingSphere = kugel.clone().applyMatrix4(inv.copy(n.matrixWorld).invert());
                n.frustumCulled = true;
            });
        }
        return {
            root,
            teile,
            tailNamen: Array.isArray(skelett.tailSegs) ? skelett.tailSegs.slice() : [],
            minY: Number.isFinite(sohle.min.y) ? sohle.min.y : 0,
            // die Hand-Mitte je Hand-Gelenk (Mensch nah, im Hand-Raum) — der Griff der Faust
            handMitte: skelett.handMitte || null,
            // der Leib-Raum einer Mengen-Stufe (w26-leib-raum, foundry-core `__leibRaumTafel`): die Formziele jeder Ecke der Vorlage
            // je Achse und Knoten — der Satz der Bewohner liest sie (`_gangSatz`)
            raum: skelett.raum || null,
            // das Gesicht einer Mengen-Stufe (w28-satz-menge, foundry-core `__gesichtFern`): die Züge ihres Baus im Raum der Vorlage —
            // der Stoff des Satzes zeichnet sie (`_gangSeite`)
            gesicht: skelett.gesicht || null,
        };
    }
    // Das Art-Template (memo): warm aus dem Prefetch/IDB, kalt über den EINEN
    // Bäcker synchron (foundry-core auf der Stamm-Seite — ein Gesetz, zwei
    // Scheduler). null = LAUT beim Aufrufer (fail-closed, kein Ersatz-Körper).
    _ofenKreaturTemplate(recId, ovOpt, lod, eigen) {
        const core = typeof window !== "undefined" && window.__tetrapodaCore;
        const d = this._ofenKreaturDials(recId, ovOpt);
        if (!core || !d) return null;
        return this._ofenVorlage(this._ofenKreaturKey(recId, d.dials, lod), eigen, () => {
            try {
                const BAKER = typeof globalThis !== "undefined" ? globalThis.BAKERS_BY_KIND : null;
                if (!BAKER || typeof BAKER.kreatur !== "function") return null;
                this._fadenUmgangen("Guss „kreatur“ ohne Vorlage"); // die Vorlage gießt das Werk der Foundry (Lehre 14)
                const g = BAKER.kreatur(core, recId, 0, lod | 0, d.dials);
                const eintraege = [];
                g.traverse((o) => {
                    if (o.isMesh) eintraege.push(this._ofenMeshEintragAusThree(o));
                });
                if (g.userData && g.userData.__skelett)
                    eintraege.push({ kind: "__skelett", skelett: g.userData.__skelett });
                return this._ofenAssembleAsset(this._ofenBudget(core, "kreatur", lod, eintraege, recId));
            } catch (e) {
                this.log("Kreatur-Ofen kalt-Guss scheiterte (" + (e && e.message) + ")", "ERROR");
                return null;
            }
        });
    }
    // DIE EIGENTÜMERSCHAFT DER OFEN-GÜSSE (Frost-Nachbesserung 08.10.) — der EINE Weg in das Memo `_tierOfenMemo`
    // (Kreatur- und Mensch-Ofen). Das Memo hält die Vorlagen, die ÜBERLEBEN (Welt-Spawns, Restore, Peers, Prefetch): ihre
    // Meshes tragen `sharedGeom` (`_ofenAssembleAsset`), jeder Klon teilt sie, keine Gruppe entsorgt sie. Ein Guss `eigen`
    // (das Regler-Einzelstück der Werkstatt) ist keine Vorlage: er betritt das Memo nie, seine Meshes verlieren die
    // Geteilt-Markierung, er gehört dem, der ihn zeigt — der entsorgt ihn über `_disposeSoulGroup`. Befund (Radeon, Wolf,
    // 20 Regler-Werte): jeder Wert legte zwei Einzelstücke für immer ins Memo, als geteilt markiert — der Grafikspeicher
    // der Werkstatt wuchs 2,4 → 50,1 MB, ihre Geometrien 11 → 171. Trifft ein eigener Guss eine Vorlage im Memo (dieselben
    // Dials), zeigt er die Vorlage — geteilt, wie sie ist.
    // DIE GRENZE (Frost-Nachbesserung 4): das Memo wuchs mit jeder neuen Mitspieler-Erscheinung um zwei Vorlagen (~9,6 MB
    // JS) und gab nie frei. Jede Vorlage zählt ihre lebenden Leiber (`_ofenVorlagenBinden` beim Klonen, die Rückgabe in
    // `_disposeSoulGroup`); `fest` hält die Gattungs- und Spieler-Vorlagen des Prefetch (Off-Thread gebacken — ein Neuguss
    // wäre ein Haupt-Thread-Guss); von den übrigen hält das Memo höchstens OFEN_MEMO_RUHEND ohne Leib, die älteste fällt.
    _ofenVorlage(key, eigen, giessen, fest) {
        const memo = AnazhRealm._tierOfenMemo || (AnazhRealm._tierOfenMemo = new Map());
        const takt = (AnazhRealm._ofenTakt = (AnazhRealm._ofenTakt || 0) + 1);
        const da = memo.get(key) || this._ofenRohGiessen(memo, key, takt);
        if (da) {
            if (da.__ofen) {
                da.__ofen.zuletzt = takt;
                if (fest === true) da.__ofen.fest = true;
            }
            return da;
        }
        const asm = giessen();
        if (!asm) return null;
        if (eigen === true)
            asm.root.traverse((n) => {
                if (n.userData && n.userData.sharedGeom) delete n.userData.sharedGeom;
            });
        else {
            asm.__ofen = { key, nutzer: 0, fest: fest === true, zuletzt: takt };
            memo.set(key, asm);
            this._ofenMemoRaeumen();
        }
        return asm;
    }
    // DER ROHGUSS WARTET AUF SEINEN LESER (w14-ankunft-weg): die Antwort des Werks (die Meshes per Transfer) liegt ungegossen
    // (`_ofenRoh`), bis ein Leser die Vorlage fragt (`_ofenVorlage`) — dann gießt der Haupt-Faden sie EINMAL als feste Vorlage
    // ins Memo, wie die Antwort es sonst sofort tat. Was niemand liest, kostet den Haupt-Faden nichts.
    _ofenRoh(key, meshes) {
        (AnazhRealm._ofenRohMemo || (AnazhRealm._ofenRohMemo = new Map())).set(key, meshes);
    }
    _ofenRohGiessen(memo, key, takt) {
        const R = AnazhRealm._ofenRohMemo;
        const roh = R && R.get(key);
        if (!roh) return null;
        R.delete(key);
        const asm = this._ofenAssembleAsset(roh);
        if (!asm) return null;
        asm.__ofen = { key, nutzer: 0, fest: true, zuletzt: takt };
        memo.set(key, asm);
        return asm;
    }
    static get OFEN_MEMO_RUHEND() {
        return 2;
    }
    // Ein Leib aus Ofen-Vorlagen (Kreatur, Mensch) meldet sich bei jeder an; `_disposeSoulGroup` gibt sie zurück. Ein
    // eigener Guss (`eigen`) steht nicht im Memo und zählt nicht.
    _ofenVorlagenBinden(leib, vorlagen) {
        const liste = vorlagen.filter((v) => v && v.__ofen);
        for (const v of liste) v.__ofen.nutzer++;
        if (liste.length) leib.__ofenVorlagen = (leib.__ofenVorlagen || []).concat(liste);
    }
    _ofenVorlageLoesen(v) {
        if (!v || !v.__ofen) return;
        v.__ofen.nutzer = Math.max(0, v.__ofen.nutzer - 1);
        if (v.__ofen.nutzer > 0) return;
        this._ofenMemoRaeumen();
    }
    // Die Räumung: Vorlagen ohne lebenden Leib und ohne `fest`, über OFEN_MEMO_RUHEND hinaus, fallen — die älteste zuerst —
    // und ihre Geometrie wird entsorgt (das Memo ist ihr Eigentümer; Stoffe gehören den Klassen-Caches und bleiben). Die
    // Vorlagen eines getauschten Kerns (`_ofenKernFaellt`, `_ofenGefallen`) fallen ohne Rest, sobald ihr letzter Leib geht.
    _ofenMemoRaeumen() {
        const G = AnazhRealm._ofenGefallen;
        if (G)
            for (const v of [...G])
                if (v.__ofen.nutzer === 0) {
                    G.delete(v);
                    v.root.traverse((n) => {
                        if (n.geometry) this._queueDispose(n.geometry);
                    });
                }
        const memo = AnazhRealm._tierOfenMemo;
        if (!memo) return;
        const ruhend = [];
        for (const v of memo.values()) if (v.__ofen && !v.__ofen.fest && v.__ofen.nutzer === 0) ruhend.push(v);
        if (ruhend.length <= AnazhRealm.OFEN_MEMO_RUHEND) return;
        ruhend.sort((a, b) => a.__ofen.zuletzt - b.__ofen.zuletzt);
        for (const v of ruhend.slice(0, ruhend.length - AnazhRealm.OFEN_MEMO_RUHEND)) {
            memo.delete(v.__ofen.key);
            v.root.traverse((n) => {
                if (n.geometry) this._queueDispose(n.geometry);
            });
        }
    }
    // DER TAUSCH DES LEIB-GESETZES GIESST DIE STEHENDEN LEIBER NEU (leib tag 18 — der Faden des Registers der Ofen-Güsse, studio-bruecke
    // `STAMM_FAEDEN`; `stammTausch` ruft ihn bei jedem Tausch dieses Buchs): jede Vorlage und jeder Rohguss fällt aus dem Ofen-Memo
    // (`_ofenKernFaellt`: ihre Geometrie geht mit ihrem letzten Leib), und was die Welt aus dem Leib-Gesetz ableitet, entsteht neu —
    // die Leute und der Spieler über die EINE Tafel des Körper-Gesetzes (`KERN_TAUSCH.koerper.produkte`, dieselben Leser wie der Tausch
    // des Kerns: Identität, Ort und Plan bleiben), die Tiere über ihren Bestand: der Vorrat der Gattungen steht neu an, jeder Leib
    // geht als Zahl in sein Tier zurück (`_bestandEntkoerpern`: Gedächtnis, Wunde, Name reisen), und steht der Vorrat, zeichnet die
    // Ankunft das Bild neu (`_bestandAnkunftTakt`, auch im Blick). Ein Leib, den Riss, Bindung oder Auftrag hält, bleibt an seinem
    // alten Guss — beim Namen im Bruch-Buch, mit Zahl, nie still. Bis hier stand jeder Tausch dieses Buchs ROT („alt bleibt, was das
    // alte Gesetz schon goss — AnazhRealm._tierOfenMemo (12)“, Folge der Radeon 5.12. an c1c17110): die Leute trugen das Genom des
    // alten Buchs, bis die Seite neu lud. → der Satz für das Tausch-Protokoll
    // Quelle: Flutter, docs.flutter.dev/tools/hot-reload — nach dem Tausch des Codes baut das Framework ALLE stehenden Widgets und Render-Objekte neu, der Zustand bleibt („Reloaded 1 of 448 libraries in 978ms“)
    // SEIT umbau1 9.12. läuft der Faden nur, wenn ein Tausch einen Gießer der Ofen-Vorlagen ändert (studio-bruecke `gestaltGleich`) — der Gang, der Nerv, der Takt tauschen als Funktion, kein Leib fällt
    _leibGussFaden() {
        const memo = AnazhRealm._tierOfenMemo;
        const vorlagen = memo ? memo.size : 0;
        this._ofenKernFaellt([""]);
        for (const p of AnazhRealm.KERN_TAUSCH.koerper.produkte) this[p.leser]("koerper");
        // die Gestalt je Gattung (Volumen, Hüfte: am alten Guss gemessen) misst der nächste Leser an der neuen Vorlage
        this._gattungLeibMemo = null;
        const st = this.state;
        const jagen = this._bestandJagen();
        const haelt = new Map();
        let tiere = 0;
        for (const c of (st.creatures || []).slice()) {
            if (!c.__ofenVorlagen) continue;
            const t = c.userData._bestand;
            const grund = t && t.zu ? "offener Datensatz" : this._bestandHaelt(c, jagen);
            if (grund && grund !== "Nah-Kreis") haelt.set(grund, (haelt.get(grund) || 0) + 1);
            else (this._bestandEntkoerpern(c), tiere++);
        }
        // die Toten gehen und kehren aus dem neuen Guss wieder (`_todeNeuGiessen`, in der Frist von `_todeLeiber`)
        const gefallene = this._todeNeuGiessen();
        if (gefallene) haelt.set("Leichnam", gefallene);
        // ein Tier-Satz, den kein Leib mehr trägt, geht mit seinem Back-Leib (er hielte die gefallene Vorlage bis `leerTakte`)
        const M = this._tierSaetze;
        if (M)
            for (const [key, Z] of [...M])
                if (Z && !st.creatures.some((c) => c.userData._satz === Z)) (this._tierSatzFort(Z), M.delete(key));
        if (this._foundryEnabled()) {
            this._ofenVorratSteht = false;
            this._ofenPrefetchKreaturen().then(
                () => (this._bestandLage = null), // das Bild der neuen Vorlagen ist eine Ankunft
                (e) => this._stoffBruch("der Ofen-Vorrat", e)
            );
        } else this._bestandLage = null;
        if (haelt.size)
            this._bruchMelden(
                `LEIB-TAUSCH: ${[...haelt.values()].reduce((a, b) => a + b, 0)} Tiere tragen den Guss des alten Gesetzes bis zu ihrem Abschied — gehalten: ${[...haelt].map(([g, n]) => `${g} ${n}`).join(", ")}`
            );
        return `${vorlagen} Vorlagen gefallen, Leute und Spieler gießen neu, ${tiere} Tiere neu gezeichnet`;
    }
    // DIE ZEILE DER GELENK-GESTALT (S3, Lehre 19) — der EINE Leser der Kern-Zeile für Tier und Mensch: phyto-core
    // `budgetZeile` (die Stufen-Klammer) und die Art-Ebene (`hyst`). Der Ausgang des Ofens (`_ofenBudget`) faltet auf sie,
    // die Gestalt (`_gelenkGestalt`) liest aus ihr den Wurf (`schatten`, `wurf.seh`) und die Stufen-Grenze (`ab`, `hyst`).
    _ofenZeile(core, kind, lod) {
        const cfg = core && core.PORTAL_RENDER_CONFIG;
        const bz = globalThis.__phytoCore.budgetZeile(cfg, kind, lod | 0);
        const block = cfg && cfg.lod && cfg.lod.budget ? cfg.lod.budget[kind] : null;
        return {
            stufe: bz ? bz.stufe : null,
            zeile: bz ? bz.zeile : null,
            hyst: block && typeof block.hyst === "number" ? block.hyst : null,
        };
    }
    // DAS BUDGET-GESETZ im Sync-Guss (W8): der Haupt-Thread-Guss verlässt das Studio an DERSELBEN Stelle wie die
    // Worker-Antwort (`__replyBuildAsset`) — phyto-core `budgetErzwingen` auf der Zeile des Kerns (seine
    // PORTAL_RENDER_CONFIG.lod.budget[kind][stufe], `_ofenZeile`); ein Bruch schreit, nie still.
    _ofenBudget(core, kind, lod, eintraege, name) {
        const PC = globalThis.__phytoCore;
        this._foundryLiefer(this._foundry, "haupt"); // der Guss des Haupt-Fadens (die Liefer-Marke)
        const bz = this._ofenZeile(core, kind, lod);
        const res = PC.budgetErzwingen(eintraege, bz.zeile);
        if (res.bericht.bruch.length)
            this.log("BUDGET-BRUCH " + name + " L" + (lod | 0) + ": " + JSON.stringify(res.bericht.bruch), "ERROR");
        return res.meshes;
    }
    // Sync-Pendant des Shell-Extractors (phytogenesis __extractAssetMesh): DIESELBE Eintrags-Form, damit
    // _ofenAssembleKreatur/_foundryBuildMesh die EINE Konversion bleiben. Arrays reisen als Referenz.
    _ofenMeshEintragAusThree(mesh) {
        const geo = mesh.geometry;
        const mat = mesh.material || {};
        // DIE KLASSE REIST MIT: der Studio-Bäcker stempelt `material.userData.__klasse` (fell · straehne* · skin ·
        // haut · hair); der Material-Weber webt für GENAU diese Namen die Lab-Shader-Gesetze (FELL_LOOK/HAUT_LOOK/
        // HAAR_LOOK). Befund 30.09.: hier stand `kind: "unknown"` fest — 0 von 11 Wolf-Materialien trugen das
        // Fell-Gesetz, der Weber war ein toter Leser. Andere Klassen (Auge, Klaue …) bleiben "unknown".
        const kl = mat.userData && mat.userData.__klasse;
        const out = { kind: typeof kl === "string" && globalThis.__phytoCore.budgetLook(kl) ? kl : "unknown" };
        if (mesh.userData && mesh.userData.__assetJoint) out.joint = mesh.userData.__assetJoint;
        if (mesh.userData && mesh.userData.__lage > 0) out.lage = mesh.userData.__lage; // die Folge der Lagen (koerper `tuchDrapieren`)
        out.mat = {
            roughness: typeof mat.roughness === "number" ? mat.roughness : 0.7,
            metalness: typeof mat.metalness === "number" ? mat.metalness : 0,
            flatShading: !!mat.flatShading,
            envMapIntensity: typeof mat.envMapIntensity === "number" ? mat.envMapIntensity : 1,
            side: mat.side === THREE.DoubleSide ? 2 : 0,
            alphaTest: typeof mat.alphaTest === "number" ? mat.alphaTest : 0,
            hasNormalMap: !!mat.normalMap,
        };
        if (mat.color && typeof mat.color.r === "number") out.mat.color = [mat.color.r, mat.color.g, mat.color.b];
        if (mat.userData && mat.userData.__webe) out.mat.webe = mat.userData.__webe;
        // Die Seh-Klasse des Gesetzbuchs reist mit (das Budget-Gesetz faltet nur innerhalb EINER, `_ofenBudget`).
        if (mat.userData && mat.userData.__seh) out.mat.seh = mat.userData.__seh;
        if (mat.userData && typeof mat.userData.__stein === "string") out.mat.stein = mat.userData.__stein; // w4-genesis-tore (Brücke)
        if (mat.userData && typeof mat.userData.__leucht === "number") out.mat.leucht = mat.userData.__leucht;
        if (mat.userData && typeof mat.userData.__licht === "string") out.mat.licht = mat.userData.__licht; // K11 (Brücke)
        if (mat.emissive && (mat.emissive.r || mat.emissive.g || mat.emissive.b)) {
            out.mat.emissive = [mat.emissive.r, mat.emissive.g, mat.emissive.b];
            out.mat.emissiveIntensity = typeof mat.emissiveIntensity === "number" ? mat.emissiveIntensity : 1;
        }
        // Klarlack und Durchsicht reisen wie in der Brücke (phytogenesis `__extractAssetMesh`, W5) — DIESELBE Eintrags-
        // Form; ein Bäcker-Stoff ohne die Felder (jede Kreatur heute) bleibt byte-alt.
        if (typeof mat.clearcoat === "number" && mat.clearcoat > 0) {
            out.mat.clearcoat = mat.clearcoat;
            out.mat.clearcoatRoughness = typeof mat.clearcoatRoughness === "number" ? mat.clearcoatRoughness : 0;
        }
        if (mat.transparent && typeof mat.opacity === "number" && mat.opacity < 1) out.mat.opacity = mat.opacity;
        // das Unbeleuchtete ist Licht (w4-genesis-tore, wie die Brücke): ein MeshBasic leuchtet in seiner Farbe, schwarz, matt
        if (mat.isMeshBasicMaterial && mat.visible !== false && out.kind === "unknown") {
            out.mat.roughness = 1;
            out.mat.metalness = 0;
            out.mat.leucht = 1;
            out.mat.unbeleuchtet = true;
        }
        if (geo && geo.attributes) {
            for (const name in geo.attributes) {
                const at = geo.attributes[name];
                if (!at || !at.array) continue;
                out[name] = { array: at.array, itemSize: at.itemSize || 3 };
            }
            if (geo.index) out.index = geo.index.array;
        }
        return out;
    }
    // Anker-Farben des Default-Menschen (Boot-Avatar, Peers ohne Übergabe, Ofen-Prefetch) aus den
    // Kern-Tabellen koerper-core SKIN_TONES/HAIR_COLORS — FNV-deterministisch aus dem Welt-Seed
    // (reload-stabil, alle Peers gleich). Kalter Kern → null (fail-closed).
    _menschAnkerFarben() {
        const kc = typeof window !== "undefined" && window.__koerperCore;
        if (!kc || !kc.SKIN_TONES || !kc.HAIR_COLORS) return null;
        const seed = (this.state && this.state.worldSeed) >>> 0 || 1;
        if (this._menschAnkerMemo && this._menschAnkerMemo.seed === seed) return this._menschAnkerMemo;
        // HAUT UND HAAR AUS EINER QUELLE (mensch.leib.gesicht): die Herkunft unter ihrer Sonne (`_hautTon` · `_haarTon`, dieselben
        // zwei Gesetze wie jedes Genom) — bis hier fiel je ein gleicher Wurf über die GANZE Palette, Haut und Haar ohne einander:
        // die Bühne zeigte Mahagoni-Haut unter weißem Haar und weißen Brauen (Grau und Weiß legt allein das Alter an, Blau das Studio)
        const strom = (salt) => {
            let h = (0x811c9dc5 ^ seed) >>> 0;
            const s = "mensch:" + salt;
            for (let i = 0; i < s.length; i++) {
                h ^= s.charCodeAt(i);
                h = Math.imul(h, 0x01000193);
            }
            h ^= h >>> 15; // (der FNV mischt sein letztes Zeichen kaum in die hohen Bits: die Faltung trägt es dorthin)
            h = Math.imul(h, 0x2c1b3c6d);
            h ^= h >>> 12;
            return (h >>> 0) / 4294967296;
        };
        // (das Haar liest die Sonne, die SEINE Haut nennt: der Rang des gerollten Tons in der Palette ist ihre UV-Last, `_uvLast`
        // umgekehrt — so trägt die dunkle Haut zu vier Fünfteln schwarzes Haar, die helle die Anteile der Quelle)
        const haut = this._hautTon(kc.SKIN_TONES, this._herkunftBreite(), strom("haut"), strom("haut2"));
        const hex = (k) => kc.SKIN_TONES[k].hex;
        const hell = (c) => 0.2126 * ((c >> 16) & 255) + 0.7152 * ((c >> 8) & 255) + 0.0722 * (c & 255);
        const reihe = Object.keys(kc.SKIN_TONES).sort((a, b) => hell(hex(b)) - hell(hex(a)));
        const sonne = Math.acos(Math.pow(reihe.indexOf(haut) / (reihe.length - 1), 1 / 2.5));
        this._menschAnkerMemo = {
            seed,
            skin: hex(haut) >>> 0,
            hair: kc.HAIR_COLORS[this._haarTon(kc.HAIR_COLORS, sonne, strom("haar"))].base >>> 0,
        };
        return this._menschAnkerMemo;
    }

    // DER EINE FARB-MÜNZER des Mensch-Gusses: Anker-Farben, von der Übergabe (skinTone/hairColor →
    // Kern-Tabellen-Lookup) überstimmt. Guss (_buildHumanGroup) UND Prefetch lesen dieselbe Auflösung,
    // damit der Boot-Avatar sein Memo warm trifft.
    _menschGussFarben(dials) {
        const kc = typeof window !== "undefined" && window.__koerperCore;
        const anker = this._menschAnkerFarben();
        const f = { skin: anker ? anker.skin : null, hair: anker ? anker.hair : null };
        if (dials && kc) {
            if (
                typeof dials.skinTone === "string" &&
                kc.SKIN_TONES &&
                Object.prototype.hasOwnProperty.call(kc.SKIN_TONES, dials.skinTone)
            ) {
                f.skin = kc.SKIN_TONES[dials.skinTone].hex >>> 0;
            }
            if (
                typeof dials.hairColor === "string" &&
                kc.HAIR_COLORS &&
                Object.prototype.hasOwnProperty.call(kc.HAIR_COLORS, dials.hairColor)
            ) {
                f.hair = kc.HAIR_COLORS[dials.hairColor].base >>> 0;
            }
        }
        return f;
    }

    // DIE TON-TAFEL (mensch.K4) — die EINE Ablage der Paletten, aus denen jeder Mensch seine Farben liest: je Zeile eine
    // Palette (koerper `menschPalette`, linear, je Ton ein Texel), Zeile 0 die Eins (ein Leib ohne eigene Palette: der Spieler,
    // jeder Mitspieler — sein Guss trägt seine Farben). Die Bewohner einer Siedlung belegen je Gestalt und je Kopf eine Zeile
    // (`_tonZeile`, in EINEM Zug je Siedlung: die Tafel lädt einmal hoch), die Siedlung gibt sie mit ihren Leibern zurück
    // (`_tonZeileFrei`). Leser: der Stoff jedes Menschen (`_tonFaktor`: Leib und Satz der Menge).
    // Die Tafel gehört der Seite (WELT_GRENZE.seite: ein bleibendes Programm liest sie), ihre Belegung der Welt: nach dem Wechsel am
    // Ort beginnt die neue Welt mit leeren Zeilen über derselben Karte — sonst gab der Abschied die Karte frei, die der Stoff des
    // Spielers weiter las („Destroyed texture ton-tafel used in a submit“, z86).
    // DER PUNKT IM LEIB-RAUM (w26-leib-raum, koerper LEIB_RAUM): hinter den Tönen trägt jede Zeile die Lage ihres Menschen auf den
    // Achsen des Raums (`leibRaumPunkt`, vier Achsen je Texel) — der Satz der Menge liest sie am Index seiner Palette
    // (`_gangSatzKnoten`); eine Zeile ohne Punkt steht auf der Vorlage (jede Achse am Mittel-Knoten).
    _tonTafel() {
        const st = this.state;
        if (st.tonTafel) {
            if (!st.tonTafelFrei) [st.tonTafelFrei, st.tonTafelZeilen] = [[], 1];
            return st.tonTafel;
        }
        const kc = window.__koerperCore;
        if (!kc || !kc.MENSCH_TON) return AnazhRealm._kernPflichtBruch("koerper:MENSCH_TON");
        if (!kc.LEIB_RAUM) return AnazhRealm._kernPflichtBruch("koerper:LEIB_RAUM");
        const T = THREE;
        const breite = kc.MENSCH_TON.length + Math.ceil(kc.LEIB_RAUM.achsen.length / 4);
        const D = new Float32Array(breite * AnazhRealm.TON_TAFEL.zeilen * 4).fill(1);
        const mitte = kc.LEIB_RAUM.achsen.map((a) => (a.knoten.length - 1) / 2);
        for (let z = 0; z < AnazhRealm.TON_TAFEL.zeilen; z++) D.set(mitte, (z * breite + kc.MENSCH_TON.length) * 4);
        const tex = new T.DataTexture(D, breite, AnazhRealm.TON_TAFEL.zeilen, T.RGBAFormat, T.FloatType);
        tex.name = "ton-tafel";
        tex.minFilter = tex.magFilter = T.NearestFilter;
        tex.generateMipmaps = false;
        tex.needsUpdate = true;
        st.tonTafel = tex;
        st.tonTafelFrei = [];
        st.tonTafelZeilen = 1; // die nächste nie belegte Zeile (0 ist die Eins)
        return tex;
    }
    // Eine Zeile der Tafel für eine Palette (`menschPalette`); die Tafel lädt im nächsten Bild. Eine volle Tafel bricht LAUT
    // (0: der Leib zeigt die Farben seiner Gestalt — die Linse der Menge nennt jedes Paar).
    _tonZeile(palette, punkt = null) {
        const tex = this._tonTafel();
        const st = this.state;
        const z = st.tonTafelFrei.length
            ? st.tonTafelFrei.pop()
            : st.tonTafelZeilen < AnazhRealm.TON_TAFEL.zeilen
              ? st.tonTafelZeilen++
              : 0;
        if (!z) {
            this._bruchMelden(
                `TON-TAFEL: alle ${AnazhRealm.TON_TAFEL.zeilen} Zeilen belegt — ein Mensch ohne seine Farben`
            );
            return 0;
        }
        const D = tex.image.data;
        const n = tex.image.width;
        const kc = window.__koerperCore;
        const nT = kc.MENSCH_TON.length;
        for (let t = 0; t < nT; t++)
            D.set([palette[t * 3], palette[t * 3 + 1], palette[t * 3 + 2], 1], (z * n + t) * 4);
        D.set(punkt || kc.LEIB_RAUM.achsen.map((a) => (a.knoten.length - 1) / 2), (z * n + nT) * 4);
        tex.needsUpdate = true;
        return z;
    }
    _tonZeileFrei(z) {
        if (z > 0 && this.state.tonTafel) this.state.tonTafelFrei.push(z);
    }
    // DER KAHLE KOPF (haar.K2: die Klasse haar am Leib jedes Menschen): das Haar ist die Kappe UND ihre Strähnen (K57, koerper
    // HAAR_KAPPE · haarStreu) — die Kappe gießt der Ofen in die Kopf-Haut, ihre Ecken tragen den Ton des Haars (`aTon`, koerper
    // `menschTon`) und seine Farbe. Verbirgt eine Linse die Strähnen eines Leibs (`aus`: was sie verbirgt; der Leib nach
    // `_menschLeib`: der Spieler, jeder Bewohner), tragen die Ecken seiner Kappe den Ton und die Farbe der Haut seines Kopfs (der
    // Ton führt die Palette des Bewohners, `_tonFaktor`: die Kappe liest die Haut aus seiner Zeile der Ton-Tafel); jeder Ruf stellt
    // zuerst zurück, was der vorige färbte (ohne Strähnen in `aus`: nur zurück). Rückgabe die Zahl der gefärbten Ecken. Bis hier
    // zeigte das Bild ohne Haar (die Teilung der Werkbank, `bild --klasse spieler:kopf/hair`) die Kappe im Ton ihrer Strähnen —
    // getrennt wurden nur Strähnen-Ränder, die Klasse zeigte keine inneren Pixel (haar.K2#1 an 3ed95dcf, GTX); bis w4-bewohner-wache
    // nur am Spieler.
    _kopfKahl(aus) {
        for (const [a, alt] of this._kahlStand || []) {
            for (const [i, ...w] of alt) {
                if (w.length === 1) a.setX(i, w[0]);
                else a.setXYZ(i, w[0], w[1], w[2]);
            }
            a.needsUpdate = true;
        }
        this._kahlStand = [];
        const haar = (o) =>
            !!o &&
            ((o.userData && o.userData.__klasse) ||
                (o.material && o.material.userData && o.material.userData.__klasse)) === "hair";
        const KC = typeof window !== "undefined" && window.__koerperCore;
        const leiber = new Set((aus || []).filter(haar).map((o) => this._leibWurzel(o)));
        for (const L of leiber) if (!this._menschLeib(L)) leiber.delete(L);
        if (!KC || !leiber.size) return 0;
        const [tH, tS] = [KC.menschTon("haarKappe"), KC.menschTon("skin")];
        let n = 0;
        for (const L of leiber)
            L.traverse((o) => {
                const a = o.isMesh && !haar(o) && o.geometry && o.geometry.attributes;
                const [t, c] = a ? [a.aTon, a.color] : [];
                if (!t || !c) return;
                const m = [0, 0, 0, 0];
                for (let i = 0; i < t.count; i++)
                    if (Math.round(t.getX(i)) === tS)
                        ((m[0] += c.getX(i)), (m[1] += c.getY(i)), (m[2] += c.getZ(i)), m[3]++);
                if (!m[3]) return;
                const [altC, altT] = [[], []];
                for (let i = 0; i < t.count; i++)
                    if (Math.round(t.getX(i)) === tH) {
                        altC.push([i, c.getX(i), c.getY(i), c.getZ(i)]);
                        altT.push([i, t.getX(i)]);
                        c.setXYZ(i, m[0] / m[3], m[1] / m[3], m[2] / m[3]);
                        t.setX(i, tS);
                    }
                if (!altC.length) return;
                this._kahlStand.push([c, altC], [t, altT]);
                c.needsUpdate = t.needsUpdate = true;
                n += altC.length;
            });
        return n;
    }
    // DER LEIB EINES MENSCHEN (die Kopf-Klasse der Soll-Tafel: mensch-kopf und haar an jedem Menschen): die Wurzel eines Leibs
    // (`_leibWurzel`: sein Knoten unter der Szene) heißt nach dem, der er ist — der Spieler `spieler`, jeder Bewohner `bewohner`
    // (der Mensch der Menge, `_bewohnerGeburt`: sein Leib trägt den Baum der Glieder wie ein Tier, `_tierBaum`, und ist doch keines);
    // sonst null. Leser: die Täter-Klasse (`_taeterKlasse`: der EINE Name jeder Kosten-Linse), die Teilung (`_kopfKlasse`), der
    // kahle Kopf (`_kopfKahl`). Bis w4-bewohner-wache hieß jeder Bewohner-Leib `tier:?` — 14 von 14 Teilen am Start-Dorf, jede
    // Kosten-Linse buchte ihn als Tier.
    _menschLeib(top) {
        if (!top) return null;
        if (top === this.state.playerMesh) return "spieler";
        const u = top.userData;
        return u && u._menge === true && top.name === "bewohner" ? "bewohner" : null;
    }
    _leibWurzel(o) {
        let top = o;
        while (top.parent && top.parent !== this.state.scene) top = top.parent;
        return top;
    }
    // DIE KOPF-KLASSE (mensch-kopf, haar): die Teilung jedes Leibs eines Menschen (`_menschLeib`) in seine Stoffe nach EINEM
    // Gesetz — ein Teil, dessen Haut-Gewichte zu `KOPF_TEILUNG.anteil` an den Gelenken des Kopfs hängen (`KOPF_TEILUNG.gelenk`:
    // head, Augen, Lider) oder der unter dem Kopf-Knoten sitzt (die Strähnen), heißt `<leib>:kopf/<Stoff>`, der Rest
    // `<leib>:leib/<Stoff>` (Stoff = `__klasse` des Teils, ohne sie `auge` am Iris-Gelenk, sonst `stoff`). Liefert [grob, fein]:
    // grob die Täter-Klasse (`_taeterKlasse`, das Holz unten ausgenommen), fein der Name des Teils — was kein Leib eines Menschen
    // ist, trägt beide gleich (der Satz der Menge bleibt `bewohner-satz`). Leser: die Teilung der Werkbank (`bild --klasse`: wählt der Ausdruck den Leib, ist er
    // EINE Klasse, sonst zeigt er seine Teile) und ihr Gesicht (die Kopf-Haut des nächsten gewählten Leibs). Bis w4-bewohner-wache
    // teilte die Werkbank selbst und nur den Spieler (nur unter `--gesicht`): kein Bewohner trug `bewohner:kopf/…`.
    // DAS HOLZ IST EIN AUSSEN (w26-eiche-kante, lod.K1#1): ein Teil einer Foundry-Gestalt (`f:<art>:L<n>`), dessen Stoff Holz ist
    // (das Kern-Gesetz phyto-core `budgetRegler(kind).rinde`: Rinde und Stiel), ist ein eigener Leib `<klasse>:holz`, grob wie fein
    // — die Krone eines Baums ist ihr Laub. Bis hier trug die Rinde den Namen ihres Laubs, und die Laub-Kante maß den Stamm im Gras
    // als Umriss der Krone (Spielgang, GTX 1050 30e94000: f:eiche:L1 0,3102 mit, 0,194 ohne Rinde, 2 726 Stamm-Pixel).
    _kopfKlasse(o) {
        const grob = this._taeterKlasse(o);
        if (!o.geometry || this._menschLeib(this._leibWurzel(o)) !== grob) {
            const art = o.material && o.material.userData ? o.material.userData.foundryKind : null;
            const holz = grob.startsWith("f:") && !!art && globalThis.__phytoCore.budgetRegler(art).rinde;
            return holz ? [grob + ":holz", grob + ":holz"] : [grob, grob];
        }
        const K = AnazhRealm.KOPF_TEILUNG;
        const auge = !!(o.isSkinnedMesh && o.skeleton && o.skeleton.bones.some((b) => K.iris.test(b.name)));
        const stoff = (o.userData && o.userData.__klasse) || (auge ? "auge" : "stoff");
        return [grob, `${grob}:${this._kopfAnteil(o) >= K.anteil ? "kopf" : "leib"}/${stoff}`];
    }
    // Der Anteil eines Teils am Kopf: 1 unter dem Kopf-Knoten, sonst seine Haut-Gewichte an den Gelenken des Kopfs über alle.
    _kopfAnteil(o) {
        for (let p = o; p; p = p.parent) if (p.name === "head") return 1;
        const K = AnazhRealm.KOPF_TEILUNG;
        const a = o.geometry.attributes.skinIndex;
        const w = o.geometry.attributes.skinWeight;
        if (!a || !w || !o.skeleton) return 0;
        const amKopf = o.skeleton.bones.map((b) => K.gelenk.test(b.name));
        let [kz, n] = [0, 0];
        for (let i = 0; i < a.count; i++)
            for (let c = 0; c < 4; c++) {
                const wt = w.getComponent(i, c);
                n += wt;
                if (amKopf[a.getComponent(i, c)]) kz += wt;
            }
        return n ? kz / n : 0;
    }
    // DAS VERHÄLTNIS DER PALETTEN je Ecke (der Stoff liest es im Vertex-Takt): die Palette des Leibs (Zeile x) zu der seiner
    // Gestalt (Zeile y) am Ton der Ecke (`aTon`). `zeilen` (vec2-Knoten, optional): die Zeilen je Instanz (der Satz der Menge);
    // ohne sie die des zeichnenden Objekts (`userData.__ton`, `_tonLeibZeilen`).
    _tonFaktor(TSL, zeilen) {
        const tafel = this._tonTafel();
        const z = zeilen || this._tonLeibZeilen(TSL);
        const ton = TSL.int(TSL.attribute("aTon", "float").add(0.5));
        const lies = (zeile) => TSL.textureLoad(tafel, TSL.ivec2(ton, TSL.int(zeile)), TSL.int(0)).rgb;
        return lies(z.x).div(lies(z.y).max(1e-4));
    }
    // Die Zeilen des zeichnenden Objekts (je Objekt in seiner Bindegruppe, Takt object): [Leib, Gestalt], ohne Palette [0, 0]
    _tonLeibZeilen(TSL) {
        if (this._tonLeibKnoten) return this._tonLeibKnoten;
        const v = new THREE.Vector2();
        this._tonLeibKnoten = TSL.uniform(v).onObjectUpdate(({ object }) => {
            const t = object && object.userData ? object.userData.__ton : null;
            return v.set(t ? t[0] : 0, t ? t[1] : 0);
        });
        return this._tonLeibKnoten;
    }
    // DIE ACHSE DER STRÄHNE (haar.K3, w25-haar-albedo): je Ecke des nahen Haars der Rahmen ihrer Strähne `aStraehne` [Achse,
    // Länge] — das EINE Gesetz koerper `haarAchse` (das Gesetz der Ecken des Bäckers `__streuGeo` rückwärts; das Labor
    // liest dasselbe). Die Achse trägt die Feder des Winds, Achse ÷ Länge den Glanz der Spitze (`_foundryTreeMaterial`); die
    // Braue im selben Teil trägt ihren eigenen Ton und steht. Gelesen hier, am Bau jedes Teils (`_foundryBuildMesh`): ein Band,
    // das dem Gesetz nicht folgt, meldet der EINE Melder beim Namen. Der Ofen-Guss bleibt byte-gleich (gate:ofen-contract); die
    // Grobstufe (die Kappe ohne Strähnen, einfarbig) trägt keine Achse. Liefert die Zahl der Strähnen.
    _haarAchse(mesh) {
        const kl =
            mesh &&
            ((mesh.userData && mesh.userData.__klasse) ||
                (mesh.material && mesh.material.userData && mesh.material.userData.__klasse));
        const a = kl === "hair" && mesh.geometry ? mesh.geometry.attributes : null;
        if (!a) return 0;
        // der Versatz der Feder (Welt-Meter, `_haarFederTakt`): ein Klar-Wert am Teil — jeder Klon trägt seinen eigenen
        mesh.userData.__haarFeder = { x: 0, y: 0, z: 0 };
        if (!a.color || !a.aTon || a.aStraehne) return 0;
        const n = a.position.count;
        const je = (b, m) => Float32Array.from({ length: n * m }, (_, j) => b.getComponent((j / m) | 0, j % m));
        const r = globalThis.__koerperCore.haarAchse(
            je(a.position, 3),
            je(a.color, 3),
            je(a.aTon, 1),
            a.normal ? je(a.normal, 3) : null
        );
        if (r.bruch) {
            this._bruchMelden(`HAAR-ACHSE: ${r.bruch} Bänder des Haars folgen nicht dem Gesetz der Ecken (__streuGeo)`);
            return 0;
        }
        if (!r.zahl) return 0;
        mesh.geometry.setAttribute("aStraehne", new THREE.BufferAttribute(r.achse, 2));
        // die Tangente der Strähne und ihr Wurf (Kajiya-Kay, `_haarLichtModell`)
        mesh.geometry.setAttribute("aHaarT", new THREE.BufferAttribute(r.tangente, 4));
        return r.zahl;
    }
    // DAS HAAR IM EINEN WIND UND MIT DEM LEIB (haar.K3) — der Lage-Knoten jedes Haar-Stoffs: der Versatz der Ecke ist die
    // Auslenkung der Feder ihres Teils (`userData.__haarFeder`, Welt-Meter, `_haarFederTakt`) × Länge der Strähne /
    // HAAR_WIND.bezug, höchstens HAAR_WIND.reichweite × Länge (die Spitze bleibt an ihrer Strähne). Die Wurzel (Achse 0) steht;
    // ohne Achse (die Grobstufe, die Kappe) steht das ganze Teil. Die Feder ist ein Objekt-Verweis: im Bündel lädt die Diät ihn,
    // sobald er wechselt (`_diaetVerweisAnders`) — eine Objekt-Uniform stellte r184 dort nur bei der Aufnahme. Das Teil meldet sich
    // beim Zeichnen (`_haarFeder`, die Eins). Ruht die Feder, ist der Versatz 0 und die Lage byte-gleich.
    _haarWindKnoten(T) {
        if (this._haarWindNode) return this._haarWindNode;
        const H = AnazhRealm.HAAR_WIND;
        const meldung = T.uniform(1).onObjectUpdate(({ object }) => (this._haarFeder(object), 1));
        const feder = T.reference("userData.__haarFeder", "vec3");
        const naht = this._weltNaht(T);
        const achse = T.Fn((b) =>
            b.geometry && b.geometry.hasAttribute("aStraehne") ? T.attribute("aStraehne", "vec2").x : T.float(0)
        )();
        const zug = naht.vorlage(feder.mul(achse.mul(naht.skala).div(H.bezug)));
        const deckel = achse.mul(H.reichweite).div(zug.length().max(1e-9)).min(1);
        this._haarWindNode = T.positionLocal.add(zug.mul(deckel).mul(meldung));
        return this._haarWindNode;
    }
    // Die Meldung eines gezeichneten Haar-Teils mit Achse: der Takt (`_haarFederTakt`) führt es, bis es die Szene verlässt.
    _haarFeder(o) {
        const g = o && o.geometry;
        if (!g || !g.attributes.aStraehne || !o.userData.__haarFeder) return null;
        let F = this._haarFedern;
        if (!F) F = this._haarFedern = new Map();
        let f = F.get(o);
        if (!f) {
            if (!g.boundingSphere) g.computeBoundingSphere();
            F.set(
                o,
                (f = {
                    w: new THREE.Vector3(),
                    o: new THREE.Vector3(),
                    v: new THREE.Vector3(),
                    p: null,
                    u: new THREE.Vector3(),
                    t: null,
                    mitte: g.boundingSphere.center.clone(),
                })
            );
        }
        return f;
    }
    // DIE FEDER DES HAARS (haar.K3: im EINEN Wind und mit dem Leib) — die Spitze einer Strähne der Länge HAAR_WIND.bezug in zwei
    // Moden, gerechnet je Takt auf der WELT-Uhr (`spielZeit`, Lehre 13: der Löser geht im Takt der Welt, nie an der Bild-Uhr;
    // die Bühne hält diese, das Portal friert jene). DER WIND: der Luft-Widerstand führt die leichte Strähne ihrem Ziel nach
    // (erste Ordnung, HAAR_WIND.zug), dem EINEN Wind am Ort der Mitte des Haars (`_windAt`) — das Wiegen des Grases
    // (`_windWiegen`, dasselbe Gesetz wie `_windSwayOffset`: die Weite der Böe, die Phase aus dem Rauschen der Strähne) mit der
    // Höhe Länge × HAAR_WIND.hebel, darüber das Flattern der Strähne (HAAR_WIND.flattern: Teil-Frequenzen, je Achse um quer
    // verstimmt, die Phase aus ihrem Rauschen; die Weite staerke × die Wirkung des Winds); ohne Wind ist das Ziel 0 und die
    // Strähne steht im nächsten Takt. DER LEIB: die Mitte des Haars (Lage
    // des Objekts × Mitte seiner Gestalt) trägt Lauf, Sprung und Drehung, ihre Beschleunigung (das Tempo geglättet über glatt s)
    // treibt die Feder (HAAR_WIND.feder, zweite Ordnung) mit der Schein-Kraft −a: die Spitze bleibt zurück und schwingt nach
    // (Trägheit, Rückfedern). Beide zusammen höchstens feder.max. Gerechnet nur für gemeldetes, sichtbares Haar bis
    // HAAR_WIND.nah vom Auge; fern, verborgen, nach einer Pause (> 0,25 s Takt) oder einem Sprung der Lage (> 2 m) ruht es bei
    // 0, und im Stand ohne Wind klingt jede Mode auf genau 0 aus. Ein Teil, das die Szene verlässt, fällt aus dem Takt.
    _haarFederTakt() {
        const F = this._haarFedern;
        if (!F || !F.size) return;
        const H = AnazhRealm.HAAR_WIND;
        const B = H.feder;
        const FL = H.flattern;
        const t = this.state.spielZeit;
        const auge = this.state.camera ? this.state.camera.position : null;
        const w = 2 * Math.PI * B.hz;
        const p = new THREE.Vector3();
        const a = new THREE.Vector3();
        const ziel = new THREE.Vector3();
        const szene = this.state.scene;
        for (const [o, f] of F) {
            const aus = o.userData.__haarFeder;
            let sicht = o.visible;
            let top = o;
            for (; top.parent; top = top.parent) sicht = sicht && top.parent.visible;
            if (top !== szene || !aus) {
                F.delete(o);
                continue;
            }
            p.copy(f.mitte).applyMatrix4(o.matrixWorld);
            const dt = f.t === null ? null : t - f.t;
            if (dt === 0) continue; // derselbe Takt
            if (
                !sicht ||
                !auge ||
                p.distanceTo(auge) > H.nah ||
                f.p === null ||
                !(dt > 0) ||
                dt > 0.25 ||
                p.distanceTo(f.p) > 2
            ) {
                f.w.set(0, 0, 0);
                f.o.set(0, 0, 0);
                f.v.set(0, 0, 0);
                f.u.set(0, 0, 0);
                f.p = p.clone();
                f.t = t;
                aus.x = aus.y = aus.z = 0;
                continue;
            }
            // das geglättete Tempo der Mitte, seine Änderung die Beschleunigung
            const k = 1 - Math.exp(-dt / B.glatt);
            const u0 = f.u.clone();
            f.u.lerp(p.clone().sub(f.p).divideScalar(dt), k);
            a.copy(f.u).sub(u0).divideScalar(dt);
            f.p.copy(p);
            f.t = t;
            // der Wind am Ort zur Uhr des Takts (Stärke, Richtung, Böe); die Phase läuft je Teil-Schritt. Das Rauschen der
            // Strähne (die Ziehung des Orts, Zug 1, wo sie zuerst wehte) bleibt ihr, wohin der Leib sie trägt — wie das Rauschen
            // eines Halms an seinem Fuß (`_windSwayOffset`)
            const wa = this._windAt(p.x, p.z, t);
            if (f.nu == null) f.nu = AnazhRealm._ortZiehung(AnazhRealm._wortAlgebra(), p.x, p.z, 1);
            const hoehe = H.bezug * H.hebel;
            const eff = wa.staerke * AnazhRealm.WEATHER_WIND_AMP * wa.boe * hoehe * FL.staerke;
            const ort = 2 * Math.PI * f.nu;
            const n = Math.ceil(dt * 240);
            const h = dt / n;
            const zug = 1 - Math.exp(-h / H.zug);
            for (let i = 0; i < n; i++) {
                const ti = t - dt + (i + 1) * h;
                const [wx, wz] = this._windWiegen(wa, f.nu, ti, hoehe);
                let [fx, fz] = [0, 0];
                FL.hz.forEach((hz, j) => {
                    fx += Math.sin(2 * Math.PI * hz * ti + ort + 2.1 * j);
                    fz += Math.cos(2 * Math.PI * hz * FL.quer * ti + ort + 1.3 * j);
                });
                const s = eff / Math.sqrt(FL.hz.length);
                ziel.set(wx + fx * s, 0, wz + fz * s);
                // der Wind trägt die Strähne über den Luft-Widerstand (erste Ordnung, Zeitkonstante HAAR_WIND.zug)
                f.w.lerp(ziel, zug);
                // der Leib schwingt sie über ihre Feder (zweite Ordnung) unter der Schein-Kraft −a
                f.v
                    .addScaledVector(f.o, -w * w * h)
                    .addScaledVector(f.v, -2 * B.daempfung * w * h)
                    .addScaledVector(a, -h);
                f.o.addScaledVector(f.v, h);
            }
            if (!(Number.isFinite(f.w.x + f.w.z) && Number.isFinite(f.o.x + f.o.y + f.o.z + f.v.x + f.v.y + f.v.z)))
                (f.w.set(0, 0, 0), f.o.set(0, 0, 0), f.v.set(0, 0, 0));
            // im Stand klingt jede Mode auf genau 0 aus: ohne Wind der Wind-Mode, ohne Beschleunigung die Feder
            if (eff === 0 && wa.staerke === 0 && f.w.length() < 1e-5) f.w.set(0, 0, 0);
            if (f.o.length() < 1e-5 && f.v.length() < 1e-4 && a.length() < 1e-3) (f.o.set(0, 0, 0), f.v.set(0, 0, 0));
            ziel.copy(f.w).add(f.o);
            const l = ziel.length();
            if (l > B.max) ziel.multiplyScalar(B.max / l);
            [aus.x, aus.y, aus.z] = [ziel.x, ziel.y, ziel.z];
        }
    }

    // DER EINE KEY-MÜNZER des Mensch-Ofens (18.07.): Guss und Prefetch münzen
    // DENSELBEN Schlüssel — das Key-Format lebt genau einmal.
    _ofenMenschKey(dials, skinColor, hairColor, lod) {
        let dKey = "";
        try {
            dKey = JSON.stringify(dials || {});
        } catch (_e) {
            dKey = "";
        }
        return "mensch|" + (lod | 0) + "|" + dKey + "|" + (skinColor >>> 0) + "|" + (hairColor >>> 0);
    }

    // DER MENSCH-OFEN (PIPE-VOLLENDUNG V18.459): derselbe Tisch, Zeile "koerper" —
    // bauMensch+morphAuf backen im Bäcker, der Stamm assembliert + memoisiert je
    // Dials+Farben. Der Spieler/Peer ist ein Template-Clone wie jede Kreatur.
    _ofenMenschTemplate(dials, skinColor, hairColor, lod, eigen) {
        const core = typeof window !== "undefined" && window.__koerperCore;
        if (!core || typeof core.bauMensch !== "function") return null;
        return this._ofenVorlage(this._ofenMenschKey(dials, skinColor, hairColor, lod), eigen, () => {
            try {
                const BAKER = typeof globalThis !== "undefined" ? globalThis.BAKERS_BY_KIND : null;
                if (!BAKER || typeof BAKER.koerper !== "function") return null;
                this._fadenUmgangen("Guss „mensch“ ohne Vorlage");
                const g = BAKER.koerper(core, "mensch", 0, lod | 0, { dials, skinColor, hairColor });
                const eintraege = [];
                g.traverse((o) => {
                    if (o.isMesh) eintraege.push(this._ofenMeshEintragAusThree(o));
                });
                if (g.userData && g.userData.__skelett)
                    eintraege.push({ kind: "__skelett", skelett: g.userData.__skelett });
                return this._ofenAssembleAsset(this._ofenBudget(core, "koerper", lod, eintraege, "mensch"));
            } catch (e) {
                this.log("Mensch-Ofen kalt-Guss scheiterte (" + (e && e.message) + ")", "ERROR");
                return null;
            }
        });
    }
    // DER LEIB DES SPIELERS AUS DEM FADEN (K60-2): die zwei Spieler-Vorlagen (Mensch lod 0 und 1, gelenkige Grobstufe) gießt
    // das Werk der Foundry, sobald das Buch steht — die Gestalt des Leibs steht im Buch (`_koerperStudioDials`, die Farben
    // `_menschGussFarben`), derselbe Dial-Merge und derselbe Key-Münzer wie der Rig-Guss (`_buildHumanoidRig`): der Bau des
    // Spielers trifft danach das Memo (Klon ~1 ms). Bis K60-2 goss der Haupt-Faden den Leib im sechsten Frame (Radeon kalt
    // 2,36 s bis zum ersten Weltbild, K602/p2.cpuprofile) und nach dem Buch ein zweites Mal mit den Dials des Studios. Der
    // Auftrag geht NAH zuerst (am Ort des Spielers); der Vorrat (`_ofenPrefetchKreaturen`) wartet auf denselben Zug.
    // DER LEIB WÜNSCHT, WAS SEIN ERSTES BILD ZEIGT (B5): zeigt es nur seinen Wurf (`_leibGrobVorBild`), geht vor dem Bild die
    // Grobstufe allein — die feine bestellt das Ereignis des Bilds (`_weltbildKommt`), sie wartet roh (`_ofenRoh`), bis der
    // Leerlauf sie gießt und eintauscht (`_leibFeinTausch`). Befund B5 (OMEN 18.10., GTX kalt): die feine wartete in w0 hinter dem Blatt-Atlas, baute 4,4 s und
    // hielt den Leib bis 10,46 s, die Grobstufe lag bei 4,23 s. Die Grobstufe zuerst: die erste Bestellung nach dem Buch
    // wartet im Werk hinter dem Atlas. `{ steht, da }`: steht = jede Vorlage des ersten Bilds liegt im Memo — oder ihr Guss
    // fiel LAUT (`_ofenImFlug`: beim Namen `mensch|<Stufe>` im Bruch-Buch), dann gießt der Bau sie hier wie ohne Faden; da = alle
    // Vorlagen (ein Bruch als Wert: der Vorrat endet an ihm, `_ofenPrefetchKreaturen`).
    _ofenSpielerVorlagen() {
        if (this._spielerVorlagen) return this._spielerVorlagen;
        const z = { steht: false, da: null };
        this._spielerVorlagen = z;
        const memo = AnazhRealm._tierOfenMemo || (AnazhRealm._tierOfenMemo = new Map());
        const vorBild = [];
        const auftraege = [];
        // Prefetch münzt aus den LEBENDEN Quellen — derselbe Dial-Merge (START_PARAMS + _koerperStudioDials)
        // und Farb-Münzer (_menschGussFarben) wie der Rig-Guss, durch den EINEN Key-Münzer → warmes Memo.
        const kc = typeof window !== "undefined" && window.__koerperCore;
        if (kc && kc.START_PARAMS) {
            const bmD = this._koerperStudioDials();
            const dM = Object.assign({}, kc.START_PARAMS, bmD || {});
            const fM = this._menschGussFarben(bmD);
            const pm = this.state.playerMesh;
            // NACH DEM ERSTEN BILD IST NICHTS „VOR DEM BILD“ (leib-ruhe 22): die Grobstufe allein trägt den Leib nur vor ihm — so
            // liest es der Bau (`_buildHumanoidRig`: grob nur ohne `_weltbildDa`). Steht das Bild schon (der heiße Tausch des
            // Körper-Buchs, `_spielerLeibNeu`), gehören beide Stufen zu dem, worauf `_leibBereit` wartet. Bis hier wartete der Bau
            // nach dem Tausch nur auf die Grobstufe, verlangte aber die feine: kam sie im Rennen nach der groben, goss der
            // Haupt-Faden sie („FADEN-UMGANGEN: Guss „mensch“ ohne Vorlage — _buildHumanoidRig“ aus `applyPlayerSoul` im Takt;
            // Folge-Welt main 244b404b, Radeon frische Seite: 1 Guss beim ersten Tausch; jetzt 0 nach zwei Tauschgängen)
            const grob = !this.state._weltbildDa && this._leibGrobVorBild();
            // KREATUR-KOSTEN (3) — beide Stufen vorbacken (das Kreatur-Muster
            // unten): lod 0 = der animierte Gelenk-Baum, lod 1 = die gelenkige
            // Grobstufe (`_gelenkGestalt`). Warm = Spawn ~1 ms.
            for (const lodM of [1, 0]) {
                if (fM.skin === null || fM.hair === null) break; // Kern kalt → der Guss schreit ohnehin
                const keyM = this._ofenMenschKey(dM, fM.skin, fM.hair, lodM);
                // die Spieler-Vorlage ist fest (`_ofenVorlage`) — auch wenn ein Sync-Guss sie schon legte
                if (memo.has(keyM)) {
                    this._ofenVorlage(keyM, false, () => null, true);
                    continue;
                }
                const nachBild = lodM === 0 && grob;
                // die Stufen des ersten Bilds sind ein Kopf der Ankunft (`_foundryRang`: die Bahn ohne Arbeit, `_foundryPumpe`) —
                // auch die feine, sobald das erste Bild sie wünscht (`_leibWunsch`)
                // der Rang der feinen nach dem Bild steht am Zustand (`z.rang`): ein Griff vor ihr hebt ihn (`_leibFuerHand`)
                // der Auftrag im Flug beim Namen (`_ofenImFlug`): eine leere oder gebrochene Antwort weist ab, laut mit `mensch|<Stufe>`
                const bestellen = () =>
                    this._ofenImFlug(
                        keyM,
                        `mensch|${lodM}`,
                        () =>
                            this._foundryRequest(
                                "mensch",
                                0,
                                lodM,
                                { dials: dM, skinColor: fM.skin, hairColor: fM.hair },
                                nachBild
                                    ? (z.rang = this._foundryRang(pm ? pm.position : undefined, z.gewuenscht === true))
                                    : this._foundryRang(pm ? pm.position : undefined, true)
                            ),
                        (meshes) => {
                            if (!meshes || !meshes.length) return memo.has(keyM);
                            // die feine nach dem Bild wartet ROH (`_ofenRoh`): zeigt das Bild nur den Wurf, gießt sie der Haupt-Faden
                            // erst im Leerlauf (`_leibFeinTausch` im Vorbau) oder wenn ein anderer Leser sie fragt (die Ich-Bühne, ein Neubau)
                            if (nachBild && !z.gewuenscht) {
                                if (!memo.has(keyM)) this._ofenRoh(keyM, meshes);
                            } else this._ofenVorlage(keyM, false, () => this._ofenAssembleAsset(meshes), true);
                            return true;
                        },
                        false
                    );
                // DER WUNSCH FOLGT DEM BLICK: die feine kommt mit dem Ereignis des Bilds — oder früher, wenn das erste Bild sie
                // doch zeigt (`_leibWunsch`: die Sicht wechselt vor ihm auf Third)
                const fein = () => {
                    z.feinDa = true;
                    z.steht = z.vorBildDa === true;
                };
                // die Ankunft tauscht nur die gewünschte feine (die Sicht ging vor dem Bild auf Third); die rohe tauscht der Leerlauf
                const auftrag = nachBild
                    ? Promise.race([this._weltbildKommt(), new Promise((ja) => (z.wunsch = ja))])
                          .then(bestellen)
                          .finally(fein)
                          // die gewünschte tauscht den Leib; wartete ein Griff auf sie (`z.hand`), trägt die Hand nun ihre Mitte
                          .then(() =>
                              z.gewuenscht === true
                                  ? this._leibFeinTausch()
                                  : z.hand === true && ((z.hand = false), this._refreshHeldMesh())
                          )
                    : bestellen();
                if (!nachBild) vorBild.push(auftrag);
                auftraege.push(auftrag);
            }
        }
        const steht = () => {
            z.vorBildDa = true;
            z.steht = z.gewuenscht !== true || z.feinDa === true;
        };
        Promise.all(vorBild).then(steht, steht);
        z.da = Promise.all(auftraege).then(
            () => {},
            (e) => this._stoffBruch("die Spieler-Vorlagen (Mensch-Ofen im Faden)", e)
        );
        return z;
    }
    // Ist der Leib des Spielers gießbar, ohne den Haupt-Faden zu halten? Ohne Studio-Faden (`_foundryEnabled`: kein Worker,
    // die Grammatik-Bänder) gießt ihn der Bau hier; sonst wartet er auf das Buch und die Vorlagen seines ersten Bilds im Memo.
    _leibBereit() {
        if (!this._foundryEnabled()) return true;
        const f = this._foundry;
        if (!f || !f.ready || !f.recipes) return false;
        return this._ofenSpielerVorlagen().steht;
    }
    // Was das erste Bild vom Leib zeigt (B5): in der Ego-Sicht nur seinen Wurf — die Grobstufe wirft für beide Stufen
    // (`_gelenkGestalt`, Kern-Zeile `schatten`), die feine trägt dort kein Pixel (`_applyEgoSicht`). Die 3rd-Sicht zeigt die
    // Gestalt (die Grenze `ab` 40 m), ein Gerät in der Hand liest die Hand-Mitte der feinen (`handMitte`, nur lod 0 gegossen):
    // dort wünscht das Bild beide Stufen.
    _leibGrobVorBild() {
        const st = this.state;
        const p = st.player;
        // (Third und die freie Sicht zeigen die Gestalt)
        return st.cameraMode === "first" && !(p && p.equipped && p.equipped.held);
    }
    // DER WUNSCH FOLGT DEM BLICK (B5): wartet die feine Stufe auf das erste Bild (`_ofenSpielerVorlagen`: der Boot sah nur
    // den Wurf), und zeigt das erste Bild nun doch die Gestalt (`_leibGrobVorBild` falsch: die Sicht wechselt vor ihm auf Third),
    // geht sie jetzt als Kopf der Ankunft — wie bei einem Boot in Third; ist der Leib noch nicht gegossen, wartet er auf sie
    // (`_leibBereit`) und trägt nah die feine. Bis hier trug ein Leib, dessen Sicht vor dem ersten Bild auf Third ging, nah die
    // Grobstufe (die Kappe ohne Strähnen), bis das Bild kam und die feine eintauschte (haar.K3: die Werkbank tauschte mitten in
    // der Messung, Bild 0 bis 6). NACH DEM BILD wünscht die Eingabe nichts mehr: der Leerlauf tauscht (`_leibFeinTausch`).
    _leibWunsch() {
        const z = this._spielerVorlagen;
        if (!z || this.state._weltbildDa || !z.wunsch || this._leibGrobVorBild()) return;
        const ja = z.wunsch;
        z.wunsch = null;
        z.gewuenscht = true;
        z.steht = z.vorBildDa === true && z.feinDa === true;
        ja();
    }
    // DIE HAND-MITTE DES LEIBS (der EINE Leser — die Faust `_refreshHeldMesh`, der Hieb `_kampfHandMitte`, die Kette `_leibKette`):
    // der Schwerpunkt der Hand-Haut im Raum des Handgelenks, gegossen nur in der feinen Stufe (foundry-core, lod 0). Trägt der Leib nah
    // die Grobstufe (B5, der Ego-Boot), liest er sie aus der feinen Vorlage DESSELBEN Leibs (dieselben Regler, dieselben Gelenke), wo
    // sie liegt: gegossen im Memo oder roh, wie das Werk sie schickte (`_ofenRoh`: das Skelett im Beipack, kein Guss). Bis hier las
    // jeder Leser nur den Leib — an der Grobstufe fiel jede Studio-Gestalt aus der Hand, bis der Leerlauf die feine eintauschte
    // (GTX 1060 am be50815d „klinge_flegel ohne Gestalt in der Hand“; Null-Renderer am Grob-Leib 23 von 23 Gattungen leer).
    _leibHandMitte(rig) {
        if (!rig) return null;
        if (rig.handMitte) return rig.handMitte;
        const k = rig._feinKey;
        if (!k) return null;
        const t = AnazhRealm._tierOfenMemo && AnazhRealm._tierOfenMemo.get(k);
        if (t) return t.handMitte || null;
        const roh = AnazhRealm._ofenRohMemo && AnazhRealm._ofenRohMemo.get(k);
        const sk = Array.isArray(roh) ? roh.find((m) => m && m.kind === "__skelett" && m.skelett) : null;
        return (sk && sk.skelett.handMitte) || null;
    }
    // DER GRIFF VOR DER FEINEN (physik.K4, same.physik.verformung): ist die feine Stufe nach dem Bild noch im Werk, trägt der Part-Bau
    // die Hand (`_refreshHeldMesh`), und der Griff macht ihren Auftrag zum Kopf der Ankunft am Ort des Spielers (`_foundryNaeher`;
    // bestellt ohne Leib war er Vorrat) — ihre Ankunft trägt die Hand neu (`_ofenSpielerVorlagen`). Der Leib tauscht nie im Griff
    // (Lehre 14: der Leerlauf tauscht) — bis hier tauschte ein Griff nach der Ankunft den ganzen Leib (`applyPlayerSoul`) auf dem
    // Pfad der Eingabe, und jeder Leser des alten Leibs hielt eine leere Hand.
    // DIE FEINE IST GEDÄCHTNIS (platz2 9.12., erleben.spieler.hand#1; DENKWEISE Satz 8): kam sie (`z.feinDa`) und liegt doch weder im Memo
    // noch roh, fiel sie mit einem Tausch des Körper-Buchs (`_ofenKernFaellt`, der Leib selbst stand: „Gestalt gleich“) — der Leser,
    // der sie braucht, bestellt sie EINMAL neu (`_ofenSpielerVorlagen`: was im Memo liegt, bleibt; die fehlende Stufe geht in den Faden).
    // Bis hier griff die Hand im Ego nach jedem Tausch von koerper-core nie wieder (Radeon :4496, Akt 3958: `_leibHandMitte` null,
    // `feinDa` wahr, die Spieler-Vorlage lod 0 fehlte, 0 Griffe in 3 Akten), bis die Seite neu lud.
    _leibFuerHand() {
        const st = this.state;
        let z = this._spielerVorlagen;
        const pm = st.playerMesh;
        if (!st._weltbildDa || !z || !pm || this._leibHandMitte(pm.userData.rig)) return;
        const g = pm.userData._gelenk;
        if (!g || g.nahStufe !== 1) return;
        if (z.feinDa === true && !z.nachHand) {
            this._spielerVorlagen = null;
            z = this._ofenSpielerVorlagen();
            z.nachHand = true;
        }
        z.hand = true;
        if (z.rang) {
            z.rang.kopf = true;
            this._foundryNaeher(z.rang, pm.position);
        }
    }
    // DER TAUSCH DER FEINEN STUFE (B5): kam sie nach dem Bild, trägt der Leib des Spielers sie ab jetzt — derselbe Bau
    // (`applyPlayerSoul`, die Lage reist mit), die Grobstufe fällt mit dem alten Leib. Nur ein Leib, der nah die Grobstufe
    // trägt (`nahStufe`), tauscht; ein deferierter Bau trifft die feine selbst. Die feine nach dem Bild wartet roh (`_ofenRoh`):
    // im Fenster Weltbild→Kontrolle gießt und tauscht sie niemand (w14-ankunft-weg, Radeon 111–152 + 81–134 ms).
    // DER LEIB TAUSCHT IM LEERLAUF (w20-leib-takt, Lehre 14): gegossen und getauscht wird sie als erster Schritt des Vorbaus
    // (`_vorbauBedienung`: die Eingabe ruht, die Welt steht), nie auf dem Pfad der Eingabe — die Sicht auf Third und der Sitz im
    // Wagen schalten nur, was schon da ist. Bis hier tauschte der Wunsch beim ersten Wechsel auf Third (`setCameraMode`),
    // beim Griff (`equipHeld`) und beim Einsteigen: GTX ego/wechsel p95 228,9 ms, ego/einsteigen 75,6 ms, Radeon 139,9–140,9 ms;
    // headless `setCameraMode(third)` 34–63 ms (Rohguss 17–36, Gelenk-Gestalt 13–24), und der getauschte Leib ließ jeden Leser
    // des alten mit einer toten Hand zurück (leib.K1#2 „hieb fehlt 15/15 je Sicht"). Leser: der Vorbau, die Ankunft einer
    // gewünschten feinen (Third vor dem Bild) und ein Griff vor dem Tausch (die Hand liest die Hand-Mitte der feinen). → true =
    // getauscht.
    _leibFeinTausch() {
        const st = this.state;
        const g = st.playerMesh && st.playerMesh.userData._gelenk;
        if (!g || g.nahStufe !== 1 || st._deferredAvatarSoul) return false;
        this.applyPlayerSoul(st.player.soul);
        return true;
    }
    // Boot-Prefetch (nach Book-Ingest): die Gattungen off-thread backen — die
    // Welt-Spawns treffen dann NUR noch das Memo (Clone ~1 ms, kein Freeze).
    // DER OFEN-VORRAT NACH DEM ERSTEN BILD (K60, die Regel des Vorrats aus K30): kein Leser des ersten Bildes liest ihn —
    // den Leib des Spielers gießt sein eigener Bau (`_deferredAvatarSoul`), die Kreaturen kommen nach dem Bild
    // (`_tickBootPhase3`). Bis K60 stellte er sich beim Worker-Start vor das Buch-Werk: acht Güsse (Mensch, Reh, Wolf,
    // Fuchs je zwei Stufen) hielten den Faden kalt 7 s, und jeder nahe Baum wartete hinter ihnen (Radeon, Kalt-Zeile
    // 24,9 s: die erste Baum-Antwort bei 13,8 s). Er wartet auf das EREIGNIS des Bildes (`_weltbildKommt`), nie auf die
    // Uhr; `_ofenVorratSteht` sagt Boot-Phase 3, dass jede Gattung im Memo liegt (oder laut fehlt).
    async _ofenPrefetchKreaturen() {
        await this._weltbildKommt();
        // ohne Bild steht es vor der Welt (`_weltbildSteht` im Boot des Null-Renderers): der Vorrat wartet auf das Erwachen (die
        // Heimat aus dem Faden, die Kreaturen des Boots) — sonst rennt er gegen ihren Guss, und jeder Boot bestellt andere Gattungen
        if (this.erwacht) await this.erwacht;
        // der Vorrat gehört der Welt, deren Schwere er gießt: ging sie, bevor er stand, steht er nicht für die nächste (A157)
        const welt = this.state;
        const auftraege = [];
        const map = AnazhRealm.TETRAPODA_SOUL_MAP;
        const gesehen = new Set();
        // die Wesen eines geladenen Stands zuerst (`_ofenStandBestellen`): ihre Vorlagen und Glieder stehen vor dem Rest des Vorrats
        auftraege.push(this._ofenStandBestellen());
        // die Spieler-Vorlagen (Mensch, beide Stufen) bestellt der Leib des Spielers selbst, sobald das Buch steht
        // (`_ofenSpielerVorlagen`, K60-2) — der Vorrat wartet auf denselben Zug und hält sie fest
        auftraege.push(this._ofenSpielerVorlagen().da);
        for (const soulKey of Object.keys(map)) {
            const recId = map[soulKey];
            if (!recId || gesehen.has(recId)) continue;
            gesehen.add(recId);
            const d = this._ofenKreaturDials(recId, null);
            if (!d) continue;
            for (const lod of [0, 1]) auftraege.push(this._ofenVorlageBestellen(recId, d, lod, undefined, true));
        }
        // ein Auftrag, der brach, beendet den Lauf beim Namen (`_ofenImFlug`) — die Spieler-Vorlagen tragen ihren Bruch als Wert (`z.da`)
        const bruch = (await Promise.all(auftraege)).find((x) => x && x.stoff === true);
        if (bruch) throw bruch;
        // DER GLIED-VORRAT (dorf-takt-z13): jede Gattung, die der Lebensraum gebären kann, zerlegt ihre Gestalt im Leerlauf, bevor
        // ein Tier entsteht (`_kreaturenBereit` wartet auf diesen Vorrat) — der Takt liest danach nur das Memo (`_gattungGlieder`)
        const L = AnazhRealm._lebensraumGesetz().L;
        await Promise.all(
            Object.keys(map)
                .filter((s) => map[s] in L.gattung)
                .map((s) => this._gliederBestellen(s))
        );
        this._ofenVorratBruch = null;
        if (welt === this.state) this._ofenVorratSteht = true;
    }
    // DIE EINE BESTELLUNG EINER TIER-VORLAGE (w28-tiere-nach-bild): der Guss kommt aus dem Werk der Foundry (Platte zuerst), die
    // Antwort wird Vorlage im Memo (`_ofenVorlage`). Je Schlüssel EIN Auftrag im Flug — der Vorrat der Gattungen und der Vorrat
    // eines Stands bestellen dieselbe Gattung nie zweimal, der zweite hängt sich an. `wo` = der Ort des nächsten Lesers (der Rang
    // des Auftrags, `_foundryRang`; ohne = Vorrat), `fest` hält die Vorlage im Memo (die Gattungs-Vorlagen des Vorrats).
    _ofenVorlageBestellen(recId, d, lod, wo, fest) {
        const memo = AnazhRealm._tierOfenMemo || (AnazhRealm._tierOfenMemo = new Map());
        const key = this._ofenKreaturKey(recId, d.dials, lod);
        const halte = () => (memo.has(key) ? this._ofenVorlage(key, false, () => null, fest) : null);
        if (memo.has(key)) return Promise.resolve(halte());
        // (die Fassung zur Zeit der Bestellung: kommt die Antwort nach einem Tausch ihres Buchs, fällt sie ins Leere — der Auftrag
        // geht auf, die Vorlage ist null, der Leser bestellt am neuen Buch neu; nie ein alter Guss im Memo)
        const fB = this._ofenFassung(recId);
        return this._ofenImFlug(
            key,
            `${recId}|${lod}`,
            () => this._foundryRequest(recId, 0, lod, d.istDefault ? null : d.dials, wo),
            (meshes) =>
                fB && typeof AnazhRealm.fassungGilt === "function" && !AnazhRealm.fassungGilt(fB)
                    ? true
                    : (meshes && meshes.length && this._ofenVorlage(key, false, () => this._ofenAssembleAsset(meshes), fest), memo.has(key)), // prettier-ignore
            true
        ).then(halte);
    }
    // DER AUFTRAG IM FLUG (gtx-vorrat-laut) — der EINE Merker der Ofen-Aufträge (`_ofenBestellt`, er reist mit dem Wirt): je Schlüssel
    // der Auftrag mit Namen (Art und Stufe: `wolf|0`, `mensch|0`), Welt und Bestellzeit. Er geht nur auf, wenn seine Vorlage liegt
    // (`liefern(meshes)` → true: im Memo oder roh) — sonst weist er ab, LAUT mit Namen und Alter (`_stoffBruch` → das Bruch-Buch;
    // `_ofenVorratBruch` → der Satz des Felds `wesen`): gebrochen im Faden (`f.gebrochen`, die Brücke nennt den Grund) oder leer (Buch
    // kalt, die Frist der Foundry). Der Lauf, der auf ihn wartet, endet mit diesem Namen, der nächste (`_foundryVorraete`) bestellt neu.
    // EIN AUFTRAG GEHÖRT DER WELT, IN DER ER BESTELLT WURDE: ihr Abschied (`_weltAbschied`) legt jeden Wartenden der Foundry still, sein
    // Versprechen geht nie auf — fragt ein Leser den Schlüssel aus einer anderen Welt, geht der Auftrag neu hinaus (beim Namen im Log),
    // und wer auf den alten wartete, bekommt die Antwort des neuen. Bis hier hing jeder Lauf an ihm (GTX 5.12., Kopf 257842af: nach dem
    // Neuladen `creaturesLeft` 10 über 15 min, `_ofenVorratSteht` nie, das Bruch-Buch leer, blick 35-mal verweigert; gate:ankunft LV).
    // `teilen`: ein zweiter Besteller derselben Welt hängt sich an (die Tier-Vorlagen); ohne geht er selbst hinaus (der Leib des
    // Spielers: seine Stufen wechseln mit dem Bild, `_ofenSpielerVorlagen`). → das Versprechen des Auftrags
    // Quelle: Unity Addressables, docs.unity3d.com „Async operation handling“ — eine Operation endet in genau 2 Zuständen (Succeeded | Failed, dann mit OperationException), Completed feuert auch beim Fehlschlag
    _ofenImFlug(key, name, anfrage, liefern, teilen) {
        const Q = this._ofenBestellt || (this._ofenBestellt = new Map());
        const alt = Q.get(key);
        if (alt && alt.welt === this.state && teilen) return alt.da;
        const a = { name, welt: this.state, seit: performance.now(), da: null };
        a.da = new Promise((ja, nein) => Object.assign(a, { ja, nein }));
        Q.set(key, a);
        if (alt && alt.welt !== this.state) {
            const s = ((a.seit - alt.seit) / 1000).toFixed(1);
            this.log(
                `OFEN-VORRAT: der Auftrag ${name} verfiel mit dem Abschied seiner Welt nach ${s} s — neu bestellt`,
                "INFO"
            );
            a.da.then(alt.ja, alt.nein);
        }
        const fort = () => Q.get(key) === a && Q.delete(key);
        anfrage()
            .then((meshes) => {
                fort();
                if (liefern(meshes)) return a.ja();
                const [art, lod] = name.split("|");
                const B = this._foundry && this._foundry.gebrochen;
                let grund = "leer: Buch kalt oder die Frist der Foundry";
                for (const [k, g] of B || []) if (k.startsWith(`${art}|0|${lod}`)) grund = `gebrochen im Faden: ${g}`;
                this._ofenVorratBruch = `${name} nach ${((performance.now() - a.seit) / 1000).toFixed(1)} s (${grund})`;
                a.nein(
                    this._stoffBruch(
                        `OFEN-VORRAT: der Guss ${this._ofenVorratBruch} — der Lauf, der auf ihn wartet, endet`
                    )
                );
            })
            .catch((e) => (fort(), a.nein(this._stoffBruch(`OFEN-VORRAT: der Guss ${name}`, e))));
        return a.da;
    }
    // WORAUF DER OFEN-VORRAT WARTET (gtx-vorrat-laut) — der Grund des Felds `wesen` im Satz der Welt (`_weltStandTakt`): der älteste
    // Auftrag im Flug beim Namen und Alter (verfallen, wenn seine Welt ging — sein nächster Leser bestellt ihn neu), sonst der Bruch,
    // an dem ein Lauf endete (`_ofenImFlug`); null, wenn nichts aussteht.
    _ofenVorratWartet() {
        let alt = null;
        for (const a of this._ofenBestellt ? this._ofenBestellt.values() : []) if (!alt || a.seit < alt.seit) alt = a;
        if (alt)
            return `der Ofen-Vorrat wartet auf ${alt.name} seit ${((performance.now() - alt.seit) / 1000).toFixed(0)} s${alt.welt !== this.state ? " (verfallen mit seiner Welt)" : ""}`;
        return this._ofenVorratBruch ? `der Ofen-Vorrat brach an ${this._ofenVorratBruch}` : null;
    }
    // DER VORRAT EINES STANDS (w28-tiere-nach-bild): die Wesen, die ein geladener Stand trägt (`_wesenAusstehend`), kehren
    // GATTUNG FÜR GATTUNG wieder, die des nächsten Wesens am Spieler zuerst — jede erst, wenn (1) IHRE Vorlagen im Memo liegen:
    // die Gattung (beide Stufen), jede Vorlage mit eigenen Guss-Dials (`_standGussDials`, derselbe Schlüssel wie die
    // Wiederkehr) und ihre Glieder (`_gliederBestellen`, der Takt liest nur das Memo), und (2) die PROGRAMME ihrer Leiber gebaut
    // sind (`_ofenStandVorbau`). Bestellt nach dem ersten Weltbild (K60: davor stünde der Guss im Werk vor den Bäumen des
    // Bildes), jede Bestellung mit dem Ort ihres nächsten Wesens (der Rang, `_foundryRang`). `reihe` trägt die Gattungen, deren
    // Vorlagen stehen, in der Folge der Nähe; je Stash EIN Lauf — der Vorrat der Gattungen ruft ihn als Erstes,
    // `_bootDeferCreatures` für jede spätere Welt. Eine Vorlage mit eigenen Dials ist nicht `fest`: mehr als OFEN_MEMO_RUHEND
    // verschiedene Prägungen in EINEM Stand hält das Memo nicht bis zur Wiederkehr (die älteste gießt dann laut,
    // `_fadenUmgangen`).
    _ofenStandBestellen() {
        const stash = this._wesenAusstehend();
        if (!stash) return Promise.resolve();
        const alt = this._ofenStandAuftrag;
        if (alt && alt.stash === stash) return alt.da;
        this._ofenStandVorbau(true); // die Gäste eines Stands, der nie wiederkehrte, gehen
        const A = (this._ofenStandAuftrag = { stash, da: null, reihe: [], ganz: false });
        const lauf = async () => {
            // steht das Bild schon (der Vorrat der Gattungen ruft von dort), gehen die Bestellungen SOFORT hinaus — vor seinen eigenen
            if (!this.state._weltbildDa) await this._weltbildKommt();
            const map = AnazhRealm.TETRAPODA_SOUL_MAP;
            const L = AnazhRealm._lebensraumGesetz().L;
            const nah = stash
                .filter((s) => s && s.position)
                .map((s) => [this._spielerD2(s.position.x, s.position.z), s])
                .sort((a, b) => a[0] - b[0]);
            const arten = new Map(); // Gattung → ihre Vorlagen im Flug und je Prägung EIN Leib für den Vorbau, in der Folge der Nähe
            for (const [, snap] of nah) {
                const seele = AnazhRealm.CREATURE_SOULS[snap.soul] ? snap.soul : "wesen";
                const recId = map[seele];
                const wo = { x: snap.position.x, z: snap.position.z };
                const eigen = this._standGussDials(snap);
                let art = arten.get(seele);
                if (!art) arten.set(seele, (art = { seele, recId, vorlagen: [], leiber: new Map() }));
                art.leiber.set(JSON.stringify(eigen || null), eigen);
                const praegungen = [this._ofenKreaturDials(recId, null)];
                if (eigen) praegungen.push(this._ofenKreaturDials(recId, eigen));
                for (const [i, d] of praegungen.entries())
                    if (d)
                        for (const lod of [0, 1])
                            art.vorlagen.push(this._ofenVorlageBestellen(recId, d, lod, wo, i === 0));
            }
            // ein Bruch einer Vorlage (`_ofenImFlug`) reist als Wert, bis seine Gattung an der Reihe ist — dann endet der Lauf an ihm
            for (const art of arten.values())
                art.da = Promise.all(art.vorlagen).then(
                    () => (art.recId in L.gattung ? this._gliederBestellen(art.seele) : null),
                    (bruch) => ({ bruch })
                );
            // die Gattungen treten in der Folge der Nähe an: die des nächsten Wesens kehrt zuerst wieder
            for (const art of arten.values()) {
                const b = await art.da;
                if (b && b.bruch) throw b.bruch;
                if (this._ofenStandAuftrag !== A || this._wesenAusstehend() !== stash) return;
                A.reihe.push({ seele: art.seele, leiber: [...art.leiber.values()], gaeste: null, takte: 0 });
            }
            A.ganz = true;
        };
        return (A.da = lauf());
    }
    // DIE NÄCHSTE GATTUNG EINES STANDS, DEREN LEIBER GEZEICHNET WERDEN KÖNNEN (w28-tiere-nach-bild, Nachschnitt) — oder null. Der
    // erste Wurf des Schnitts ließ die Wesen wiederkehren, sobald ihre Vorlagen im Memo lagen: sie standen in der Welt und
    // lebten, gezeichnet aber wurde ein Leib erst, wenn die Erst-Zeichnung seinen Knoten-Bau und seine Pipeline fertig hatte —
    // je Stoff einzeln, GTX 1050 1,4–5,7 s NACH der Wiederkehr (ein Fuchs lief in der Zeit ungesehen von 8,3 auf 2,9 m an den
    // Spieler heran), dann hart in EINEM Bild. Jetzt geht je Prägung der vordersten Gattung der `reihe` EIN Leib als Gast des
    // Vorbaus in die Szene (`_vorbauGast`: Maßstab 0, die Erst-Zeichnung baut Knoten und Pipeline ohne Draw, in ihrer Frist),
    // und erst wenn jeder steht (`_vorbauFehlt`), nennt die Frage die Gattung: ihre Wesen kehren wieder und zeichnen im selben
    // Bild. EINE Gattung zur Zeit — die Bau-Zeit nach dem Bild ist knapp (ERST_BAU_MS je Aufruf), die nächste am Spieler bekommt
    // sie ganz. Nach VORBAU_TAKTE Takten kehrt die Gattung laut ohne ihre Programme wieder. Ohne Erst-Zeichnung (Null-Renderer,
    // Kienspan) gibt es nichts vorzubauen. `gehen`: die Gäste der vordersten Gattung verlassen die Szene, die nächste rückt vor.
    _ofenStandVorbau(gehen) {
        const A = this._ofenStandAuftrag;
        const k = A && A.reihe[0];
        if (!k) return null;
        if (gehen === true) {
            for (const g of k.gaeste || []) {
                this.state.scene.remove(g);
                this._disposeSoulGroup(g);
            }
            A.reihe.shift();
            return null;
        }
        if (!k.gaeste) {
            const R = this.state.renderer;
            k.gaeste = [];
            if (R && R.__anazhErstZeichnung && this.state._holzProfil !== "kienspan")
                // BEIDE STUFEN der Gelenk-Gestalt: ein Gast zeigt nur die Stufe, die sein Schalter wählt (`_gelenkStufe`: beim Bau
                // die feine) — ein Wesen jenseits der Stufen-Grenze trägt die grobe, und ihre Programme fehlten ihm (GTX 1050: Wölfe
                // bei 5–7 m standen 4 s nach der Wiederkehr noch als Schemen). Je Prägung darum zwei Gäste, einer je Stufe.
                for (const eigen of k.leiber)
                    for (const fern of [false, true]) {
                        const leib = this._buildCreatureGroup(k.seele, eigen ? { dialsOv: eigen } : undefined);
                        if (!leib) continue;
                        if (fern && leib.userData._gelenk) this._gelenkStufe(leib, Infinity);
                        k.gaeste.push(this._vorbauGast(leib, "wiederkehr:" + k.seele + (fern ? ":fern" : "")));
                    }
        }
        const fehlt = k.gaeste.reduce((s, g) => s + this._vorbauFehlt(g, true), 0);
        if (fehlt && ++k.takte < AnazhRealm.VORBAU_TAKTE) return null;
        if (fehlt)
            this._bruchMelden(
                `WIEDERKEHR-VORBAU: die Leiber der Gattung „${k.seele}“ stehen nach ${k.takte} Takten nicht ganz (${fehlt} Teile)`
            );
        return k;
    }
    // DIE KÖRPER-KUGEL TRÄGT DIE BEINE (K3): die Kugel der Hüllen (`_ofenAssembleAsset`, Bind-Hülle × 1,25) reichte nicht
    // an das gestreckte Bein — am Hirsch lag die hintere Pfote im vorwärts gehenden Schritt bis 0,18 m außerhalb (die Probe
    // gate:kreatur-kosten (R)). Je Bein das Hüft-Gelenk und die gestreckte Kette (Glieder und Sohle, die Länge, über die
    // die IK nie streckt): die Kugel wächst, bis sie jede umschließt (die Senke zieht die Hüfte zur Mitte, nie fort).
    // Einmal je Vorlage, vor dem ersten Klon (Klone und die Grobstufe erben die Kugel).
    static _tierReichKugel(t0) {
        if (t0._reichKugel) return;
        t0._reichKugel = true;
        const T = t0.teile;
        t0.root.updateMatrixWorld(true);
        const meshes = [];
        t0.root.traverse((n) => {
            if (n.isSkinnedMesh && n.boundingSphere) meshes.push(n);
        });
        if (!meshes.length) return;
        const kugel = meshes[0].boundingSphere.clone().applyMatrix4(meshes[0].matrixWorld);
        const lage = (o) => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
        for (const K of [
            [T.legFL, T.flL, T.flP],
            [T.legFR, T.frL, T.frP],
            [T.legHL, T.hlC, T.hlP],
            [T.legHR, T.hrC, T.hrP],
        ]) {
            const p0 = lage(K[0]),
                p1 = lage(K[1]),
                p2 = lage(K[2]);
            const kette = p0.distanceTo(p1) + p1.distanceTo(p2) + (p2.y - t0.minY);
            kugel.radius = Math.max(kugel.radius, kugel.center.distanceTo(p0) + kette);
        }
        const inv = new THREE.Matrix4();
        for (const m of meshes) m.boundingSphere = kugel.clone().applyMatrix4(inv.copy(m.matrixWorld).invert());
    }
    // DAS QUER-MASS DER GESTALT (physik.K2 Staffel 2, Kollision = Bild; einmal je Vorlage, wie `tierBeinMass`): je Achse des
    // Leibs (Becken · Rumpf-Mitte · Brust bei −0,8 · 0 · +0,8 Hüft-Höhen; ihr Abschnitt reicht bis zur halben Strecke zum
    // Nachbarn) der Radius des Kreises um sie, der die GEZEICHNETE Gestalt dort deckt — Haut und Fell in der Bind-Pose: erst
    // die halbe Breite des Abschnitts (die weiteste Ecke quer zur Blick-Achse), dann die fernste Ecke im Band ± dieser halben
    // Breite / 2 längs um die Achse (das Hinterbein des Bären steht 5 cm hinter seiner Becken-Achse: der Kreis der halben
    // Breite ließ es an einer schrägen Wand 5 mm heraus) —, JE HÜFT-HÖHE (der Leib skaliert an ihr). Der Leib des Tiers liest
    // ihn (`_kreaturLeib`); bis hier galt für jede Gattung und Achse 0,3 × Hüft-Höhe: der Bär zeichnet 0,27–0,32 m halbe Breite
    // bei 0,230 m Radius (an der Mauer stak seine Flanke 5,9 cm in ihr), der Hirsch 0,169 m bei 0,275 m (10 cm vor jeder Wand).
    static _tierQuerMass(t0, f, beinL) {
        if (t0._querMass) return t0._querMass;
        const v = new THREE.Vector3();
        const [breit, halb] = [[0, 0, 0], (0.8 * beinL) / f];
        const jeEcke = (tat) =>
            t0.root.traverse((n) => {
                const P = n.isSkinnedMesh && n.geometry.attributes.position;
                for (let i = 0; P && i < P.count; i++) {
                    v.fromBufferAttribute(P, i).applyMatrix4(n.bindMatrix);
                    const a = v.z < -halb / 2 ? 0 : v.z > halb / 2 ? 2 : 1;
                    tat(a, Math.abs(v.x), v.z - (a - 1) * halb);
                }
            });
        jeEcke((a, x) => (breit[a] = Math.max(breit[a], x)));
        const q = breit.slice(); // mindestens die halbe Breite (die Becken-Achse des Hirschs liegt hinter seinem Leib)
        jeEcke((a, x, dz) => Math.abs(dz) <= breit[a] / 2 && (q[a] = Math.max(q[a], Math.hypot(x, dz))));
        if (!(q[0] > 0 && q[1] > 0 && q[2] > 0 && beinL > 0))
            return AnazhRealm._kernPflichtBruch("leib:Gestalt ohne Quer-Maß");
        return (t0._querMass = q.map((x) => (x * f) / beinL));
    }
    // Der Baum-GANG konsumiert das EINE Gang-Gesetz: cpgStep + STAND_POSE + MOTION-Profile (LIVE-Buch
    // über _motionProfileName) treiben die vier Bein-KETTEN des bauTier-Baums (Lab-Ziel-Mathe direkt,
    // nicht PD-geglättet). Deterministisch (Stand-Unruhe aus t-Sinus); der CPG-Zustand wohnt an
    // tb._gang, walkPhase ist nur der Phasen-Seed.
    _animateTierBaum(group, t, walkPhase, moving, emotions) {
        const tb = group && group.userData && group.userData._tierBaum;
        if (!tb || !tb.teile) return;
        const core = typeof window !== "undefined" && window.__tetrapodaCore;
        // KREATUR-LEBEN/SCHWIMM-HEIMAT — der Körper-Zustand des Halters
        // (updateCreatures stempelt ud._motionZustand) führt in der EINEN Brücke.
        const zust = (group.userData && group.userData._motionZustand) || null;
        // DIE HALTUNG DES KÖRPER-ZUSTANDS (Posen-Gesetz H1): jagd, hetzen, flucht, schwimmen tragen ihr Profil, sonst die
        // Ruhe-Zeile — im Buch der EIGENEN Gattung (`_motionStudioProfile` je Rezept), nie eine Stimmung des Gemüts. Den
        // Rhythmus (Federn, Wiegen, Nicken, Schwanz) trägt das Posen-Gesetz aus Gangart und Phase. Vorher wählte jedes laufende
        // Tier jeder Art das Profil joy des Wolfs (MOTION_HOST_RECIPE, MOTION_PROFILE_MAP kreatur moving).
        const zrow = zust && AnazhRealm.MOTION_ZUSTAND_PROFILES[zust];
        const name = (zrow && zrow.kreatur) || "idle";
        const recId = AnazhRealm.TETRAPODA_SOUL_MAP[group.userData.soul];
        const P = this._motionStudioProfil(name, recId) || this._motionStudioProfil("idle", recId);
        if (!P) return;
        // DIE POSE IST KERN-GESETZ (w11-leib): tetrapoda `tierPose` — derselbe Leib im Labor worlds/tetrapoda
        return core.tierPose(this._tierWirt(), group, tb, t, walkPhase, moving, P, zust);
    }
    // DER WIRT DER TIER-POSE (tetrapoda `tierPose`, w11-leib): die THREE-Mathe der Welt, die Kreatur-Uhr, der Boden unter der
    // Pfote (`_kreaturFussBoden`), seine Neigung (`_gaitSohlenKipp` — EIN Gesetz für Mensch und Tier), die Gang-Zeile der
    // Welt-Schwere, das Jahr der Welt (die Phase der EINEN Jahres-Uhr, `_tickSeason` — das Geweih steht in ihm, tetrapoda
    // `geweihImJahr`) und der laute Bruch — einmal je Instanz, der Zwischenspeicher der Pose wohnt an ihm.
    _tierWirt() {
        return (
            this._tierWirtMemo ||
            (this._tierWirtMemo = {
                M3: THREE,
                nowS: () => this.state.creatureAnimationTime,
                boden: (group, x, z) => this._kreaturFussBoden(group, x, z),
                kipp: (x, z, gier, y, group) => this._gaitSohlenKipp(x, z, gier, y, group),
                zeile: () => this._gangZeile(false),
                jahr: () => this.state.seasonPhase,
                bruch: (n) => AnazhRealm._kernPflichtBruch(n),
                tmp: {},
            })
        );
    }

    // DER BODEN UNTER EINER PFOTE (Welle LF, die Pfoten-IK _animateTierBaum): der Stand-Leser der Sicht um den Träger des
    // Leibs (updateCreatures stempelt ihn je Takt: _traegerY, _traegerStruktur — die Höhe, auf der der Leib steht, und ob
    // ein Bau ihn trägt). Wer keinen Boden unter den Pfoten hat — schwimmend, im Sprung, oder ein Halter außerhalb der Welt
    // (Werkstatt, Sicht-Kopie ohne Träger) —, hält die Pfote an der Ebene seines Leibs (seine Lage).
    _kreaturFussBoden(group, x, z) {
        const ud = group.userData || {};
        const ebene = group.position.y;
        if (!Number.isFinite(ud._traegerY) || ud._motionZustand === "schwimmen" || ud._hopH > 0) return ebene;
        return this._fussBoden(x, z, ud._traegerY, ud._traegerStruktur === true);
    }
    // DIE GESTALT ZWISCHEN DEN STUFEN DER LEITER (S3 der Herde H3, `KREATUR_POSE_SPRUNG` rad je Bild): wertet die Leiter nur
    // jedes 2.–8. Bild aus, sprang die Gestalt — ein ziehender Hirsch auf 37–64 m nach 5–8 stillen Bildern um bis zu 0,28 rad
    // am Hals und 0,26 am Schwanz. Die Kanäle der Gestalt (Rumpf, Hals, Kopf, jedes Schwanz-Glied; je Kanal die Achse, die der
    // Kern stellt — die Beine der Auswertung stehen im Raum des Rumpfs: sein Nicken zwischen zwei Auswertungen, ≤ 0,05 rad je
    // Bild, trägt die Pfoten um ≤ 4 cm je Meter Bein mit, nur auf den groben Stufen jenseits der halben Gestalt-Grenze), halten nach jeder
    // Auswertung ihren Stand als Ziel (`_kreaturPoseZiel`) und das Bild gleitet je Bild ein `animDiv`-tel zu ihm
    // (`_kreaturPoseGleit`, höchstens KREATUR_POSE_SPRUNG) — die Pose des Kerns (seine Haltung, sein Gang) bleibt unberührt,
    // nur die gezeichneten Knoten gleiten. Kosten: eine Handvoll Winkel je Leib und Bild auf den groben Stufen. Friert die
    // Leiter den Leib (`_kreaturPoseStand`), ist das Bild die Ruhe-Pose: der erwachende Leib gleitet aus ihr, nie aus dem
    // Stand vor dem Einfrieren (ein Baum-Wechsel beginnt das Bild neu).
    _kreaturPoseKanaele(tb) {
        const T = tb && tb.teile;
        if (!T) return null;
        const K = tb._poseKanaele || (tb._poseKanaele = []);
        if (!K.length) {
            if (T.wolf) K.push([T.wolf.rotation, "x"]);
            if (T.neckRoot) K.push([T.neckRoot.rotation, "x"]);
            if (T.headGroup) K.push([T.headGroup.rotation, "x"]);
            for (const g of tb.tailSegs || []) K.push([g.rotation, "y"]);
        }
        return K;
    }
    _kreaturPoseZiel(creature) {
        const U = creature.userData;
        const K = this._kreaturPoseKanaele(U._tierBaum);
        if (!K) return;
        if (U._poseBild && U._poseBaum !== U._tierBaum) U._poseBild = null;
        const Z =
            U._poseZiel && U._poseZiel.length === K.length ? U._poseZiel : (U._poseZiel = new Array(K.length).fill(0));
        const B = U._poseBild;
        for (let k = 0; k < K.length; k++) {
            Z[k] = K[k][0][K[k][1]];
            // das Bild bleibt, wo es war: es gleitet ab hier zum neuen Ziel
            if (B) K[k][0][K[k][1]] = B[k];
        }
        if (!B) U._poseBild = Z.slice();
        U._poseBaum = U._tierBaum;
    }
    // DIE POSE VOR DEM ERSTEN BILD (S3 der Herde H3): ein Leib, der wieder ins Bild tritt (der Austritt aus dem Satz,
    // `_tierSatzAus`, am Ende des Kreatur-Takts — nach der Auswertung), zeichnete ein Bild lang die Pose mit allen Winkeln null
    // und sprang im nächsten Takt in seine Gestalt (GPU v17: Hirsch-Hals 0 → 1,27 rad, Wolf-Kopf 0 → 0,21; die Gleitung
    // begann am Bild von vor dem Satz). Er hält seine Haltung (Rumpf, Hals, Kopf, Ohr), wird im selben Takt ausgewertet,
    // bevor er sichtbar wird, und die Gleitung beginnt an dieser Pose. Ein Leichnam (`liegt`) liegt in der Pose bei 0.
    _kreaturPoseFrisch(creature, liegt) {
        const U = creature.userData;
        this._tierBaumNeutralStance(creature, !liegt);
        U._poseBild = null;
        const mroles = !liegt && U._tierBaum && this._motionRolesForSoul(U.soul);
        if (!mroles) return;
        creature.updateMatrixWorld(true);
        U._animFade = 1;
        const geht = !!U._steuer && U._steuer.v > 0.1;
        this._animateCompoundMotion(
            creature,
            mroles,
            this.state.creatureAnimationTime,
            U.walkPhase || 0,
            geht,
            U.emotions
        );
    }
    _kreaturPoseStand(creature) {
        const U = creature.userData;
        const K = this._kreaturPoseKanaele(U._tierBaum);
        U._poseBild = K ? K.map((k) => k[0][k[1]]) : null;
        U._poseZiel = U._poseBild && U._poseBild.slice();
        U._poseBaum = U._tierBaum;
    }
    _kreaturPoseGleit(creature, animDiv) {
        const U = creature.userData;
        const B = U._poseBild;
        const Z = U._poseZiel;
        const K = B && Z && this._kreaturPoseKanaele(U._tierBaum);
        if (!K) return;
        const S = AnazhRealm.KREATUR_POSE_SPRUNG;
        let rest = 0;
        for (let k = 0; k < K.length; k++) {
            const d = (Z[k] - B[k]) / animDiv;
            B[k] += d > S ? S : d < -S ? -S : d;
            K[k][0][K[k][1]] = B[k];
            rest += Math.abs(Z[k] - B[k]);
        }
        // auf der vollen Stufe (ein Biss, das nahe Tier) gleitet das Bild aus, bis es die Auswertung trifft — erst dann zeichnet
        // die Auswertung allein (v18: ein Hirsch, der aus der Stufe 1/8 zum Schnappen ansetzt, sprang 0,081 rad am Hals)
        if (animDiv === 1 && rest < 1e-4) U._poseBild = null;
    }

    _tetrapodaSoulParts(soulKey, ovOpt) {
        const recId = AnazhRealm.TETRAPODA_SOUL_MAP[soulKey];
        const gSpec = AnazhRealm.CREATURE_SKELETON_G[soulKey];
        if (!recId || !gSpec) return null;
        // ERFINDER-WELLE — der optionale ov-Kanal (Werkstatt-Regler): Overrides mergen
        // ueber die LIVE-Buch-Dials (ohne ovOpt byte-alt; kaltes Buch + ov → nur ov,
        // die Finite-Wache je Zeile traegt Teilvektoren).
        const s0 = this._tetrapodaStudioDials(recId);
        const s = ovOpt && typeof ovOpt === "object" ? Object.assign({}, s0 || {}, ovOpt) : s0;
        if (!s) return null;
        const arch = Object.assign({}, AnazhRealm.CREATURE_ARCHETYPES[gSpec.archetypeName] || {});
        for (const row of AnazhRealm.TETRAPODA_DIAL_MAP) {
            const v = Number(s[row.dial]);
            if (!Number.isFinite(v)) continue;
            arch[row.axis] = row.base + row.mul * v;
        }
        try {
            return AnazhRealm._creatureSkeleton(Object.assign({ archetype: arch }, gSpec));
        } catch (_e) {
            return null;
        }
    }

    // Das Pferd aus dem EINEN Skelett-Gesetz `_creatureSkeleton` (REITTIER_SKELETON_G = horse-Archetyp),
    // BODEN-GELIFTET (ein Bauplan steht auf y=0, kein Kreatur-Grounding) + QUARZ-KERN (magieleitung =
    // Antrieb, `_isMoveable`). Tags wert-gleich + Rolle vehicle (kein leder-Limb: gewann nie ein Tag-MAX).
    _holzrossParts() {
        const G = AnazhRealm.REITTIER_SKELETON_G.holzross;
        const arch = Object.assign({}, AnazhRealm.CREATURE_ARCHETYPES[G.archetypeName] || {});
        const parts = AnazhRealm._creatureSkeleton(Object.assign({ archetype: arch }, G));
        let minY = Infinity;
        for (const q of parts) minY = Math.min(minY, q.position.y - (q.size.y || 0) / 2);
        for (const q of parts) q.position.y -= minY;
        const t0 = parts[0].position;
        parts.push({
            shape: "octahedron",
            material: "quarz",
            position: { x: 0, y: t0.y, z: t0.z - 0.2 },
            size: { x: G.kern, y: G.kern, z: G.kern },
        });
        return parts;
    }

    // Builder: Group aus CREATURE_SOULS[name] (unbekannte Soul → wesen). Die Parts aus
    // `_tetrapodaSoulParts` sind die MECHANIK-Wahrheit (Tags/Stats/Physik/Allometrie lesen
    // `userData._soulParts`), die GESTALT trägt der Studio-Baum (bauTier). Tags/Stats aus den frozen
    // bodyParts — dial-tag-neutral, die Spawn-Affinität kippt NIE.
    _buildCreatureGroup(soulName, opts) {
        if (typeof THREE === "undefined") return null;
        const soulKey = AnazhRealm.CREATURE_SOULS[soulName] ? soulName : "wesen";
        const soul = AnazhRealm.CREATURE_SOULS[soulKey];
        // JEDE Kreatur ist ein FOUNDRY-ASSET: Art-Template aus dem Kreatur-Ofen (memo + Prefetch), die
        // Kreatur ein CLONE (Geometrien + Materialien geteilt, ~1 ms — kein Spawn-Freeze). Custom-Namen
        // kanonisieren oben auf wesen. Kalter Kern → LAUT null, nie ein Ersatz-Körper.
        const recId = AnazhRealm.TETRAPODA_SOUL_MAP[soulKey];
        // `opts.vorlagen` [t0, t1]: die Vorlagen, aus denen ein stehender Leib gegossen ist (der Back-Leib seines Satzes, kreatur-leben
        // `_tierSatzFuer`) — derselbe Klon, kein Guss, keine Frage an das Memo
        const [v0, v1] = (opts && opts.vorlagen) || [];
        const t0 =
            v0 || (recId ? this._ofenKreaturTemplate(recId, opts && opts.dialsOv, 0, !!(opts && opts.eigen)) : null);
        if (t0 && t0.teile && t0.teile.wolf) {
            const parts2 = this._tetrapodaSoulParts(soulKey, opts && opts.dialsOv) || soul.bodyParts;
            const group2 = new THREE.Group();
            // DIE EINE WELT-GRÖSSE (Welle 5): der Maßstab des Gesetzbuchs (tetrapoda MASSSTAB, Meter je Lab-Einheit) —
            // der Wolf steht mit 0,8 m am Widerrist. Vorher maß die Gestalt sich an der Scheitel-Höhe der Seelen-Teile,
            // und die Allometrie-Schleife überschrieb diese Skala mit 1: die Welt zeigte Lab-Einheiten als Meter.
            const f2 = window.__tetrapodaCore.MASSSTAB.meterJeEinheit;
            AnazhRealm._tierReichKugel(t0);
            const klon = t0.root.clone(true);
            const teile = {};
            klon.traverse((n) => {
                if ((n.isGroup || n.isBone) && n.name) teile[n.name] = n;
            });
            // Die Tier-Haut (V18.497) ist geskinnt: der Klon bindet an SEINE Bones.
            AnazhRealm._ofenKlonRebind(klon, teile);
            const tailSegs = (t0.tailNamen || []).map((n) => teile[n]).filter(Boolean);
            const wrap2 = this._leibHuelle();
            wrap2.scale.setScalar(f2);
            wrap2.position.y = -t0.minY * f2;
            wrap2.add(klon);
            wrap2.userData._creatureSkin = true; // die 1st-Person-Regel deckt den Leib (beide Stufen)
            group2.add(wrap2);
            // DIE GROBSTUFE aus DERSELBEN Pipe (lod 1, gelenkig): unter DEMSELBEN Wrap an die Knochen der feinen gebunden,
            // Wurf und Stufen-Grenze aus der Kern-Zeile (`_gelenkGestalt`); fehlt sie, gibt es kein Tier (fail-closed).
            const t1 = v1 || this._ofenKreaturTemplate(recId, opts && opts.dialsOv, 1, !!(opts && opts.eigen));
            const gelenk = this._gelenkGestalt(window.__tetrapodaCore, "kreatur", wrap2, klon, teile, t1);
            if (!gelenk) {
                this.log(`Kreatur „${soulKey}": ohne gelenkige Grobstufe kein Tier (fail-closed).`, "ERROR");
                return null;
            }
            // der Leib meldet sich bei seinen Vorlagen an (die Grenze des Ofen-Memos, `_ofenVorlage`)
            this._ofenVorlagenBinden(group2, [t0, t1]);
            group2.userData._soulParts = parts2;
            group2.userData._gelenk = gelenk;
            // die Hüft-Höhe der Gestalt in Metern (das Gang-Gesetz misst die Schritt-Länge an ihr)
            const beinL = (new THREE.Vector3().setFromMatrixPosition(t0.teile.legHL.matrixWorld).y - t0.minY) * f2;
            group2.userData._tierBaum = {
                teile,
                tailSegs,
                f: f2,
                beinL,
                // das Quer-Maß der gezeichneten Gestalt: je Achse des Leibs der Radius, der sie dort deckt, je Hüft-Höhe
                quer: AnazhRealm._tierQuerMass(t0, f2, beinL),
                bein: window.__tetrapodaCore.tierBeinMass(THREE, t0, f2),
                wrap: wrap2,
                // das Volumen der Gestalt bei Größe 1 (m³, die Nah-Gestalt im Rahmen des Tiers) — die Masse liest es
                leibV: AnazhRealm._leibVolumen(klon, group2),
                // die RUHE der Gestalt (`_gestaltRuhe`): die benannten Glieder der Vorlage, die nie ein Gang bewegt
                ruhe:
                    t0.ruheTeile ||
                    (t0.ruheTeile = (() => {
                        const R = {};
                        t0.root.traverse((n) => {
                            if ((n.isGroup || n.isBone) && n.name) R[n.name] = n;
                        });
                        return R;
                    })()),
            };
            this._gelenkStufe(group2, 0);
            return group2;
        }
        this.log(`Kreatur-Ofen für „${soulKey}" fiel aus (kalter Kern?) — fail-closed, kein Ersatz-Körper.`, "ERROR");
        return null;
    }

    // DAS ERBE EINES GRÜNDERS AUS SEINER KENNUNG (leben-erbe): ein Tier ohne Mutter, dessen Erbe keine Geburt im Bestand zog —
    // das Tier eines Geheges (`_gehegeEinsetzen`) und das Tier eines Stands von vor dem Erbe (`_lebenWandeln`) —, trägt den
    // Gründer-Zug des Gesetzes (`__lebenCore.gruender`) und seine Umwelt-Streuung (`umwelt`) aus dem Genom-Strom der Saat der Welt
    // und seiner Kennung (`_rollGenome(Saat/Kennung, "erbe")`, je Achse des Gesetzes zwei Paare Gleichverteilter → Box-Muller):
    // dieselbe Welt und Kennung, dasselbe Tier in jedem Boot und auf jeder Seite; eine andere Saat, ein anderes. Liefert { a, e }.
    // Die Größe würfelt hier nichts mehr: sie ist Physik dieses Erbes über das Alter (`__lebenCore.masseZurZeit`).
    _erbeGruender(kennung) {
        const L = AnazhRealm._lebenKern();
        const welt = AnazhRealm._saatJe(this);
        // der Sub-Strom (`seq`), nie zwei Achsen: Achsen-Namen, die sich nur im letzten Zeichen unterscheiden, tragen fast dieselbe
        // Gleichverteilte (FNV, r ≈ 0,96) — ein Paar daraus ist keine Normale
        const u = this._rollGenome(welt + "/" + String(kennung), "erbe").seq("erbe");
        // je Achse das Paar (a, e) hintereinander (erbe-geburt): die Größe zieht dieselben vier Gleichverteilten wie vor der
        // zweiten Achse — der Gründer einer Kennung behält seine Größe, die Scheu kommt dahinter
        const [na, ne] = [[], []];
        for (let i = 0; i < L.gesetz().achsen.length; i++) (na.push(L.normal(u(), u())), ne.push(L.normal(u(), u())));
        return { a: L.gruender(na), e: L.umwelt(ne) };
    }

    // Der size-Dial braucht KEINE eigene Achse (ein Doppel-Faktor wäre falsch): er reist durch die EINE
    // Pipe (_tetrapodaStudioDials → _ofenKreaturDials); die Spawn-Höhe = Template-Höhe × bodySize
    // (gate:studio-uebergabe).

    // === DIE MOTION-RESONANZ ===
    // Die Bewegungs-Rolle JEDES Parts emergiert aus Form × Lage × Spiegelung gegen
    // MOTION_ROLE_SIGNATURES (argmax, Floor); nur Built-in-Seelen behalten Hand-Skelette
    // (_animateHuman/Phoenix/Dragon). Render-only. Input: parts (Bauplan ODER Soul-bodyParts);
    // Output: parts-alignierte Liste ({role, side, phase} | null) oder null, wenn nichts resoniert.
    computeMotionRoles(parts, connections) {
        if (!Array.isArray(parts) || parts.length < 2) return null;
        const SIG = AnazhRealm.MOTION_ROLE_SIGNATURES;
        const FLOOR = AnazhRealm.MOTION_ROLE_FLOOR;
        const eps = 1e-6;
        const info = [];
        let minY = Infinity;
        let maxY = -Infinity;
        let maxAX = eps;
        let maxAZ = eps;
        for (const p of parts) {
            if (!p || p.shape === "blueprint") {
                info.push(null);
                continue;
            }
            const s = p.size || {};
            let sx = Math.abs(Number(s.x) || 0.3);
            let sy = Math.abs(Number(s.y) || 0.3);
            let sz = Math.abs(Number(s.z) || 0.3);
            // Rotations-bewusste Ausmaße: |R|·s (Beträge der Rotations-Matrix × Halbachsen) = AABB-Hülle des
            // gedrehten Quaders — sonst liest der Klassifikator einen liegenden Schweif als stehendes Bein.
            const rot = p.rotation;
            if (rot && (rot.x || rot.y || rot.z)) {
                const cx = Math.abs(Math.cos(rot.x || 0));
                const sxr = Math.abs(Math.sin(rot.x || 0));
                const cy = Math.abs(Math.cos(rot.y || 0));
                const syr = Math.abs(Math.sin(rot.y || 0));
                const cz = Math.abs(Math.cos(rot.z || 0));
                const szr = Math.abs(Math.sin(rot.z || 0));
                // |R| für Euler XYZ, komponentenweise konservativ kombiniert.
                const ex = cy * cz * sx + (szr * cx + sxr * syr * cz) * sy + (sxr * szr + cx * syr * cz) * sz;
                const ey = cy * szr * sx + (cx * cz + sxr * syr * szr) * sy + (sxr * cz + cx * syr * szr) * sz;
                const ez = syr * sx + sxr * cy * sy + cx * cy * sz;
                sx = ex;
                sy = ey;
                sz = ez;
            }
            const pos = p.position || {};
            const px = Number(pos.x) || 0;
            const py = Number(pos.y) || 0;
            const pz = Number(pos.z) || 0;
            info.push({ sx, sy, sz, px, py, pz, shape: p.shape || "box" });
            minY = Math.min(minY, py - sy / 2);
            maxY = Math.max(maxY, py + sy / 2);
            maxAX = Math.max(maxAX, Math.abs(px) + sx / 2);
            maxAZ = Math.max(maxAZ, Math.abs(pz) + sz / 2);
        }
        const H = Math.max(eps, maxY - minY);
        const c01 = (v) => Math.max(0, Math.min(1, v));
        const roles = parts.map(() => null);
        let any = false;
        for (let i = 0; i < info.length; i++) {
            const a = info[i];
            if (!a) continue;
            const f = {
                elongV: c01((a.sy / Math.max(a.sx, a.sz, eps) - 1) / 1.5),
                elongH: c01((Math.max(a.sx, a.sz) / Math.max(a.sy, eps) - 1) / 1.5),
                // flat = PLATTE: die KLEINSTE Achse ist viel dünner als die
                // MITTLERE (nicht max/min — ein dünner LANGER Zylinder ist
                // gestreckt, keine Platte; der Arm-als-Flügel-Riss, V18.101).
                flat: (() => {
                    const d = [a.sx, a.sy, a.sz].sort((u, v) => u - v);
                    return c01((d[1] / (d[0] + eps) - 2.2) / 3);
                })(),
                lowAnchor: c01(1 - (a.py - a.sy / 2 - minY) / (0.3 * H)),
                topMount: c01((a.py - (minY + 0.55 * H)) / (0.45 * H)),
                sideMount: c01((Math.abs(a.px) / maxAX - 0.35) / 0.45),
                rearMount: c01((Math.abs(a.pz) / maxAZ - 0.4) / 0.4),
                roundish: a.shape === "sphere" || a.shape === "octahedron" ? 1 : a.shape === "box" ? 0.35 : 0.15,
                central: c01(1 - (Math.abs(a.px) / maxAX + Math.abs(a.pz) / maxAZ)),
                paired: 0,
            };
            // paired: ein Spiegel-Zwilling (gleiche Form, ähnliche Größe) auf
            // der x- ODER z-Achse — die Konjunktion als 0/1-Achse (V17.107).
            for (let j = 0; j < info.length; j++) {
                if (j === i) continue;
                const b = info[j];
                if (!b || b.shape !== a.shape) continue;
                if (Math.abs(a.sx - b.sx) + Math.abs(a.sy - b.sy) + Math.abs(a.sz - b.sz) > 0.2) continue;
                const mirrorX =
                    Math.abs(a.px + b.px) < 0.12 && Math.abs(a.px) > 0.04 && Math.abs(a.py - b.py) < 0.2 * H;
                const mirrorZ =
                    Math.abs(a.pz + b.pz) < 0.12 && Math.abs(a.pz) > 0.04 && Math.abs(a.py - b.py) < 0.2 * H;
                if (mirrorX || mirrorZ) {
                    f.paired = 1;
                    break;
                }
            }
            // Ψ1 — das EINE argmax-Organ (der f-Feature-Vektor ist dieselbe
            // Σ tag·gewicht-Sprache); der Floor bleibt die NACH-Prüfung wie eh.
            const m = this._resonateArgmax(f, SIG);
            const bestRole = m.key;
            if (m.score < FLOOR || !bestRole) continue;
            // Seite + Phase: Beine im Diagonal-Trab (die Dragon-Signatur
            // generalisiert: (x>0) xor (z>0) → Gegenphase), Arme gegen das
            // gleichseitige Bein, der Schwanz als |z|-versetzte Welle.
            const side = a.px > 0.02 ? 1 : a.px < -0.02 ? -1 : a.pz >= 0 ? 1 : -1;
            let phase = 0;
            if (bestRole === "bein") phase = ((a.px >= 0 ? 0 : 1) + (a.pz >= 0 ? 0 : 1)) % 2 === 0 ? 0 : Math.PI;
            else if (bestRole === "arm") phase = a.px >= 0 ? Math.PI : 0;
            else if (bestRole === "schwanz") phase = Math.abs(a.pz) * 0.8;
            roles[i] = { role: bestRole, side, phase };
            any = true;
        }
        // VERBINDUNGEN ALS GELENKE (Vorrang-Quelle): {partA, partB} definiert einen ANKER (nächster Punkt
        // zwischen den Zentren, größen-gewichtet) + Gelenk-Typ per Resonanz: RAD (kleinerer Part Zylinder,
        // Achse ⊥ Verbindung) · TÜR (flach, vertikale Achse) · WIRBEL (Kette ≥3, Phase = Index) · sonst
        // SCHARNIER (schwingt um den Anker). Ohne Verbindungen: Lage-Heuristik. ATTACHMENT-Punkte
        // (griff/sitz/trage, partB=-1) sind keine Gelenke; unbekannte Typen passieren (Typ aus Geometrie).
        if (Array.isArray(connections)) {
            connections = connections.filter((cn) => {
                const t = cn && AnazhRealm.CONNECTION_TYPES[cn.type];
                return !(t && t.attachment);
            });
        }
        if (Array.isArray(connections) && connections.length > 0) {
            const vol = (a) => (a ? a.sx * a.sy * a.sz : 0);
            const half = (a) => (a ? (a.sx + a.sy + a.sz) / 6 : 0.2);
            // AUTO-Verbindungen (`auto:1`, Kontakt-Emergenz) sind STRUKTUR: Statik, Stats, RAD und SCHARNIER
            // (das Architektur-Idle filtert es). Mehrdeutige Gelenke nur aus manuellen Verbindungen: flat+y trifft
            // jede Wand-auf-Boden (jede Hüttenwand schwenkte als Tür), jeder ≥3-Stapel ist ein Grad-≤2-Pfad
            // (jeder Turm wellte) → Ketten + TÜR nur manuell. Hütten wackeln NIE.
            const manualConns = connections.filter((cn) => !(cn && cn.auto));
            // Ketten-Erkennung: Verbindungs-Grad pro Part (nur bewusste Hand).
            const degree = new Map();
            for (const cn of manualConns) {
                degree.set(cn.partA, (degree.get(cn.partA) || 0) + 1);
                degree.set(cn.partB, (degree.get(cn.partB) || 0) + 1);
            }
            const chainIdx = new Map();
            {
                // Ketten = zusammenhängende Pfade, deren Glieder Grad ≤ 2 haben.
                const adj = new Map();
                for (const cn of manualConns) {
                    if (!adj.has(cn.partA)) adj.set(cn.partA, []);
                    if (!adj.has(cn.partB)) adj.set(cn.partB, []);
                    adj.get(cn.partA).push(cn.partB);
                    adj.get(cn.partB).push(cn.partA);
                }
                const seen = new Set();
                for (const [start, nbs] of adj) {
                    if (seen.has(start) || nbs.length !== 1 || (degree.get(start) || 0) > 2) continue;
                    // vom Ketten-Ende entlangwandern
                    const path = [start];
                    seen.add(start);
                    let cur = start;
                    for (;;) {
                        const nxt = (adj.get(cur) || []).find((n) => !seen.has(n) && (degree.get(n) || 0) <= 2);
                        if (nxt === undefined) break;
                        path.push(nxt);
                        seen.add(nxt);
                        cur = nxt;
                    }
                    if (path.length >= 3) for (let k = 0; k < path.length; k++) chainIdx.set(path[k], k);
                }
            }
            for (const cn of connections) {
                const A = info[cn.partA];
                const B = info[cn.partB];
                if (!A || !B) continue;
                // der KLEINERE bewegt sich um den Anker
                const movIdx = vol(A) <= vol(B) ? cn.partA : cn.partB;
                const fixIdx = movIdx === cn.partA ? cn.partB : cn.partA;
                const M = info[movIdx];
                const F = info[fixIdx];
                const dx = F.px - M.px,
                    dy = F.py - M.py,
                    dz = F.pz - M.pz;
                const w = half(M) / (half(M) + half(F));
                const anchor = { x: M.px + dx * w, y: M.py + dy * w, z: M.pz + dz * w };
                // dominante Verbindungs-Achse
                const ax = Math.abs(dx),
                    ay = Math.abs(dy),
                    az = Math.abs(dz);
                const connAxis = ay >= ax && ay >= az ? "y" : ax >= az ? "x" : "z";
                const mf = {
                    flat: (() => {
                        const d = [M.sx, M.sy, M.sz].sort((u, v) => u - v);
                        return c01((d[1] / (d[0] + eps) - 2.2) / 3);
                    })(),
                    lowAnchor: c01(1 - (M.py - M.sy / 2 - minY) / (0.3 * H)),
                };
                // F5 (§11): ein `spokeWheel` IST ein Rad (wie der Zylinder, den es ersetzt) →
                // es bekommt dieselbe RAD-Gelenk-Erkennung (rollt um seine Eigen-Achse). Sonst
                // verlöre der Wagen seine Gelenke/Fahr-Tiefe (V18.119/V18.150/M3).
                const isCyl = M.shape === "cylinder" || M.shape === "spokeWheel";
                const longAxis = M.sy >= M.sx && M.sy >= M.sz ? "y" : M.sx >= M.sz ? "x" : "z";
                let jointRole, jointAxis, phase;
                if (chainIdx.has(movIdx)) {
                    jointRole = "wirbel";
                    jointAxis = "y";
                    phase = chainIdx.get(movIdx) * 0.9;
                } else if (
                    isCyl &&
                    longAxis !== connAxis &&
                    // das Flügelkreuz (ein Speichen-Rad mit Segeln, energie#2) ist ein Rad, wie hoch es sitzt — der Galerieholländer
                    // trägt es auf 22,5 m; sonst rollt nur das tiefe Rad (der Wagen)
                    (mf.lowAnchor > 0.4 || (parts[movIdx] && parts[movIdx].segel === true))
                ) {
                    jointRole = "rad";
                    // Das Rad rollt um seine ZYLINDER-EIGEN-Achse (_cylinderWorldAxis), NICHT um die Verbindungs-
                    // Richtung — die ist am Wagen die Fahrt-Richtung (das Rad drehte wie ein Propeller).
                    jointAxis = this._cylinderWorldAxis(parts[movIdx]);
                    // Die Achse läuft DURCH das RAD-Zentrum: der größen-gewichtete
                    // Zwischen-Anker ließe das Rad auf einer ~0.26-m-Kreisbahn EIERN.
                    anchor.x = M.px;
                    anchor.y = M.py;
                    anchor.z = M.pz;
                    phase = 0;
                } else if (connAxis === "y" && mf.flat > 0.4 && !cn.auto) {
                    // §7.1 — TÜR nur aus bewusster Hand (s. manualConns oben).
                    jointRole = "tuer";
                    jointAxis = "y";
                    phase = 0;
                } else {
                    jointRole = "scharnier";
                    // Schwung um die horizontale Achse ⊥ zur Verbindungs-Richtung
                    jointAxis = connAxis === "x" ? "z" : "x";
                    phase = (M.px >= 0 ? 0 : 1) % 2 === 0 ? 0 : Math.PI;
                }
                const side = M.px > 0.02 ? 1 : M.px < -0.02 ? -1 : 1;
                const roleObj = { role: jointRole, side, phase, anchor, axis: jointAxis, joint: true };
                // V18.491.120 — Achs-Semantik front/heck placeholder (second pass fills from longitudinal x)
                if (jointRole === "rad") roleObj.front = false;
                roles[movIdx] = roleObj;
                any = true;
            }
        }
        // V18.491.120 — Achs-Semantik front/heck from longitudinal x (Lab corners.front; Host had none).
        const rads = [];
        for (let i = 0; i < roles.length; i++) {
            if (roles[i] && roles[i].role === "rad") rads.push(roles[i]);
        }
        if (rads.length >= 2) {
            let sx = 0;
            for (let i = 0; i < rads.length; i++) sx += rads[i].anchor.x;
            const mid = sx / rads.length;
            for (let i = 0; i < rads.length; i++) rads[i].front = rads[i].anchor.x > mid + 1e-4;
        }
        return any ? roles : null;
    }

    // Welt-Achse der Zylinder-HÖHE: lokale Y durch die Euler-Rotation ('XYZ': R = Rx·Ry·Rz; v = R·e_y =
    // die mittlere Spalte), dominante |Komponente| → "x"/"y"/"z" (rotation.z=π/2 → X; rotation.x=π/2
    // → Z; unrotiert → Y).
    _cylinderWorldAxis(part) {
        const rot = (part && part.rotation) || {};
        const cx = Math.cos(rot.x || 0),
            sx = Math.sin(rot.x || 0);
        const cy = Math.cos(rot.y || 0),
            sy = Math.sin(rot.y || 0);
        const cz = Math.cos(rot.z || 0),
            sz = Math.sin(rot.z || 0);
        const vx = Math.abs(-sz * cy);
        const vy = Math.abs(cz * cx - sz * sy * sx);
        const vz = Math.abs(cz * sx + sz * sy * cx);
        return vy >= vx && vy >= vz ? "y" : vx >= vz ? "x" : "z";
    }

    // Bewegungs-Rollen pro Kreatur-Seele — einmal berechnet (eine Seele =
    // EINE Part-Liste = EINE Rollen-Liste; Map-Cache über den Seelen-Namen).
    _motionRolesForSoul(soulName) {
        if (!soulName) return null;
        if (!this._motionRolesCache) this._motionRolesCache = new Map();
        if (this._motionRolesCache.has(soulName)) return this._motionRolesCache.get(soulName);
        const soul = AnazhRealm.CREATURE_SOULS[soulName];
        const roles = soul && Array.isArray(soul.bodyParts) ? this.computeMotionRoles(soul.bodyParts) : null;
        this._motionRolesCache.set(soulName, roles);
        return roles;
    }

    // STUDIO-BEWEGUNGS-PROFIL: der EINE Leser der tetrapoda-fx.motion-Daten (Vertrag §8.2) im Buch der Gattung `recId` (die
    // Seele über TETRAPODA_SOUL_MAP), Zustand→Profil = MOTION_PROFILE_MAP. Kein zweites Animations-System:
    // _animateCompoundMotion LIEST die Zahlen (Schwanz: tailRate/tailAmp); _animateHumanoidRig bleibt
    // unberührt. Kaltes Buch oder keine Gattung → die Zeile der Kern-Tafel (MOTION, der Alias derselben Quelle, wie
    // `_tetrapodaVerhalten`); null nur, wenn Buch und Kern kalt sind.
    _motionStudioProfile(moving, emotions, zustand, recId) {
        return this._motionStudioProfil(this._motionProfileName(moving, emotions, "kreatur", zustand), recId);
    }
    _motionStudioProfil(name, recId) {
        const f = this._foundry;
        const rec = recId && f && f.recipes ? f.recipes[recId] : null;
        const m = rec && rec.fx && rec.fx.motion && rec.fx.motion.presets;
        const core = globalThis.__tetrapodaCore;
        const p = (m && m[name]) || (core && core.MOTION[name]);
        return p && typeof p === "object" ? p : null;
    }
    // DER EINE VERHALTENS-LESER: Aktions-Katalog + Stimmung→Wahl wohnen im tetrapoda-Gesetzbuch der Gattung `recId`
    // (fx.verhalten, LIVE-Buch; Kern-Alias derselben Quelle). null = Buch UND Kern kalt → kein Verhalten.
    _tetrapodaVerhalten(recId) {
        const f = this._foundry;
        const rec = recId && f && f.recipes ? f.recipes[recId] : null;
        const v = rec && rec.fx && rec.fx.verhalten;
        if (v && v.aktionen && v.stimmung) return v;
        const core = typeof globalThis !== "undefined" ? globalThis.__tetrapodaCore : null;
        const v2 = core && core.VERHALTEN;
        return v2 && v2.aktionen && v2.stimmung ? v2 : null;
    }
    // KREATUR-LEBEN — der EINE Jagd/Flucht-Stempel für die Motion-Brücke:
    // setzt/löscht NUR die eigenen Zustände (der Schwimm-Stempel im Wasser-
    // Block führt physisch danach — Wasser schlägt Land).
    _kreaturZustandStempel(creature, zustand) {
        const ud = creature.userData;
        if (!ud) return;
        if (zustand) ud._motionZustand = zustand;
        else if (
            ud._motionZustand === "jagd" ||
            ud._motionZustand === "hetzen" ||
            ud._motionZustand === "flucht" ||
            ud._motionZustand === "fressen"
        )
            ud._motionZustand = null;
    }
    // DIE ERNÄHRUNG EINES TIERS (der Dial diet seiner Gattung, über die Soul-Karte — einmal je Wesen gemerkt): der EINE Leser
    // für das Weiden (_tickKreaturVerhalten) und den Kadaver (_kreaturAasZug). Ohne Studio-Dials ein Fleischfresser (1).
    _kreaturDiet(creature) {
        const ud = creature.userData;
        if (ud._verhaltenDiet === undefined) {
            const recId = AnazhRealm.TETRAPODA_SOUL_MAP && AnazhRealm.TETRAPODA_SOUL_MAP[ud.soul];
            const dials = recId && this._tetrapodaStudioDials ? this._tetrapodaStudioDials(recId) : null;
            ud._verhaltenDiet = dials && Number.isFinite(dials.diet) ? dials.diet : 1;
        }
        return ud._verhaltenDiet;
    }
    // KREATUR-LEBEN — der deterministische Verhaltens-Hash (FNV-1a über zwei
    // Zahlen; kein Math.random — dieselbe Kreatur würfelt reproduzierbar).
    _verhaltenHash(a, b) {
        return window.__tetrapodaCore.verhaltenHash(a, b);
    }
    // VERHALTENS-TICK (je nahe Kreatur): Stimmung aus dem echten Zustand (jagd/flucht/schwimmen →
    // Emotions-Achsen → die Tätigkeit des Tags), im deterministischen Takt (alle=[min,max] s, Hash aus Index
    // + Zeit-Bucket) eine AKTION aus dem Buch an ud._verhaltenAktion; _animateTierBaum trägt sie, tempo
    // und hop wirken im Bewegungs-Pfad. Flucht/Schwimmen tragen keine Aktion.
    _tickKreaturVerhalten(creature, i, nowS) {
        const ud = creature.userData;
        if (!ud) return;
        // der Ansprung eines Bisses (_kreaturBissAnsatz) spielt zu Ende — auch in Hetze und Flucht, bis zur Landung
        if (this._kreaturAnsprungOffen(creature)) return;
        const z = ud._motionZustand;
        // DER AUFTRAG TRÄGT DEN LEIB (mensch-zahlen, nahrung.tier#1): wer für seinen Auftrag unterwegs ist — folgen, holen, bauen,
        // zum Wasser; der Wunsch seines Auftrags (`aiDir`, im Auftrag schreibt ihn nur dieser) ist nicht null —, trägt keine Aktion
        // des Gemüts, wie der Fliehende; am Ziel spielt es wieder. Vorher hielt die Spielverbeugung (tempo 0 über 1,2 s) das frohe
        // folgende Tier an, sein Mensch ging 1,7 m davon: am Hang 29,5° Abstand p95 5,33 m, max 5,51 (GTX 1050, Dorf).
        const auftrag = this._getCreatureTask(creature);
        const w = auftrag && auftrag.name !== "wander" ? ud.aiDir : null;
        if (z === "flucht" || z === "schwimmen" || z === "hetzen" || (w && w.x * w.x + w.z * w.z > 0)) {
            ud._verhaltenAktion = null;
            return;
        }
        const V = this._tetrapodaVerhalten(AnazhRealm.TETRAPODA_SOUL_MAP[ud.soul]);
        if (!V) return;
        const Z = ud._gezeigt ? AnazhRealm._lebensraumGesetz().E.zeigt[ud._gezeigt] : null;
        let mood;
        if (z === "jagd") {
            mood = "jagd";
        } else if (z === "fressen") {
            mood = "fressen"; // der Kopf im Kadaver (_kreaturAasZug)
        } else {
            // SCHLUSS-WELLE — die Stimmungs-Schwellen des Ticks sind Gesetzbuch-
            // Zeilen (tetrapoda VERHALTEN.stimmung.schwellen, fail-closed).
            const SW = AnazhRealm._verhaltenGesetz().stimmung.schwellen;
            const em = ud.emotions;
            // DIE HERDE TEILT EINE TÄTIGKEIT (Posen-Gesetz H1): wer eine trägt (das Ethogramm der Gattung, `_kreaturTaetigkeit` —
            // im Verband die des Leittiers), zeigt sie; das Gemüt wählt nur, wo keine ist. Vorher spielte ein „glückliches“ Tier
            // Verbeugung und Bocksprung, während die Herde äste.
            if (Z) mood = Z.stimmung;
            else if (em && (Number(em.chaos) || 0) >= SW.chaos) mood = "alert";
            else if (em && (Number(em.joy) || 0) >= SW.joy) mood = "joy";
            else {
                // DIE TÄTIGKEIT ZEIGT SICH (Tiere K4, tetrapoda ETHOGRAMM_GESETZ.zeigt): wer wandernd ruht, ruht (nacht), wer
                // äst, grast (tag), sonst zieht das Tier (idle) — der Tag aus seinen Pegeln (`_kreaturTaetigkeit`). Vorher
                // ruhte jedes Tier, solange die Sonne unter nachtSin stand, und am Tag weidete jeder Pflanzenfresser.
                mood = Z ? Z.stimmung : "idle";
            }
        }
        // eine Tätigkeit mit Aktion (ruhen, äsen) trägt sie ohne Pause: das ruhende Tier liegt, das äsende grast
        const fort = !!(Z && Z.aktion && Z.stimmung === mood);
        // DIE WAHL IST KERN-GESETZ (w11-leib, tetrapoda `verhaltenWahl` — dieselbe im Labor): Takt, Hash, Aktion
        const def = window.__tetrapodaCore.verhaltenWahl(V, mood, ud, i, nowS, fort);
        // hop: die Aktion springt — über das EINE Sprung-Gesetz (creatureJump: Höhe aus der Freude, Abflug √(2·g·h)); der
        // Würfel je Frame ist gefallen, ein Sprung startet nur hier.
        if (def && def.hop === true) this.creatureJump(creature);
    }
    // DER EINE BRÜCKEN-RESOLVER (MOTION_EMOTION_PROFILES, Vorrang-Zeilen; keine Achse über der Schwelle
    // → MOTION_PROFILE_MAP-Default). Beide Leser (_koerperMotionProfile + _motionStudioProfile) fließen
    // hier durch — EINE Quelle, zwei Spalten (koerper/kreatur).
    _motionProfileName(moving, emotions, column, zustand) {
        // Der KÖRPER-ZUSTAND führt VOR der Emotions-Achse (schwimmend paddelt, jagend pirscht):
        // MOTION_ZUSTAND_PROFILES ist Daten; kein Zustand / keine Zeile → Emotions-Pfad.
        if (zustand) {
            const zrow = AnazhRealm.MOTION_ZUSTAND_PROFILES[zustand];
            const zname = zrow && zrow[column];
            if (zname) return zname;
        }
        const e = emotions && typeof emotions === "object" ? emotions : null;
        if (e) {
            for (const row of AnazhRealm.MOTION_EMOTION_PROFILES) {
                const v = Number(e[row.axis]) || 0;
                if (v < row.min || !row[column]) continue;
                // SCHLUSS-WELLE — die optionale GEGEN-ACHSEN-Wand einer Zeile
                // (Zorn = chaos OHNE Bedrohungs-sorrow): liegt die benannte
                // Gegen-Achse auf/über ihrer max-Schwelle, fällt die Zeile.
                if (row.unter && (Number(e[row.unter.axis]) || 0) >= row.unter.max) continue;
                return row[column][moving ? "moving" : "idle"];
            }
        }
        const d = AnazhRealm.MOTION_PROFILE_MAP[column];
        return d ? d[moving ? "moving" : "idle"] : null;
    }
    // KOERPER-BEWEGUNGS-PROFIL: der EINE Leser der koerper-fx.motion-Daten (Vertrag §8.2), Schwester von
    // `_motionStudioProfile` (Spalte "koerper"). Kaltes Buch → null, Leser fallen auf ihre Konstante.
    _koerperMotionProfile(moving, emotions) {
        const f = this._foundry;
        const rec = f && f.recipes ? f.recipes[AnazhRealm.KOERPER_HOST_RECIPE] : null;
        const m = rec && rec.fx && rec.fx.motion && rec.fx.motion.presets;
        if (!m) return null;
        // Der KAMPF-ZUSTAND führt vor der Emotions-Achse — NUR im Live-Read (emotions gesetzt): die
        // Referenz-Reads (emotions=null) bleiben Neutral-Anker der Delta-Brücken, sonst wäre fight-Delta 0.
        // DIE HALTUNG DES TAGS (w28-mensch-menge, koerper `tagesHaltung`): ein Gemüt mit `haltung` (der Bewohner,
        // `_bewohnerGemuet`) trägt nie den Kampf-Zustand des Spielers; im Stand steht es in der Haltung seines Akts, solange keine
        // Emotion über ihrer Schwelle die Zeile wählt (die Furcht schlägt die Arbeit)
        // DER NAME MIT DEM SATZ (leib-liest-satz): ein Name mit Zusatz („sad/krank“) ist der Grund des Buchs plus das Delta seines
        // Gesetzes (koerper `leibSatzProfil`, je Buch und Namen dasselbe Objekt)
        const KC = window.__koerperCore;
        if (!KC || typeof KC.leibSatzProfil !== "function")
            return AnazhRealm._kernPflichtBruch("koerper:leibSatzProfil");
        const p = KC.leibSatzProfil(m, this._koerperMotionName(moving, emotions));
        return p && typeof p === "object" ? p : null;
    }
    // DER NAME DES PROFILS (w28-steh-haltung — die EINE Wahl, die der Leser der Daten `_koerperMotionProfile` und der Stand
    // des Bewohners im Satz und im Feld lesen, `_bewohnerStandVon`): Zustand vor Emotion vor der Haltung des Tags
    _koerperMotionName(moving, emotions) {
        const eigen = !!emotions && emotions.haltung !== undefined;
        const zust = emotions && !eigen ? this._koerperKampfZustand() : null;
        const name = this._motionProfileName(moving, emotions, "koerper", zust);
        return eigen && emotions.haltung && !moving && name === AnazhRealm.MOTION_PROFILE_MAP.koerper.idle
            ? emotions.haltung
            : name;
    }
    // ZENSUS-REST V18.488 — DER KAMPF-ZUSTAND DES AVATARS: im Schwung ODER in
    // der Nachklang-Haltung (KAMPF_HALTUNG_SEC nach dem letzten Angriff) steht
    // der Körper in Garde ("fight" — die erste lebende koerper-Zustands-Zeile).
    _koerperKampfZustand() {
        const p = this.state && this.state.player;
        if (!p) return null;
        if (p._swing) return "kampf";
        const now = this.state.spielZeit;
        if (Number.isFinite(p.lastAttackAt) && now - p.lastAttackAt < AnazhRealm.KAMPF_HALTUNG_SEC) return "kampf";
        return null;
    }
    // DIE EINE GESTALT-DIAL-QUELLE: liest die acht Morph-Dials des Da-Vinci-Studios LIVE
    // (f.recipes[mensch].s). Kaltes Buch → null → Avatar aus den Host-Konstanten (_buildHumanGroup).
    // VOLL ODER NULL (w28-loop-wurf): die Prägung steht ÜBER dem Buch — ohne Buch gibt es keinen Satz, auch mit Prägung. Bis
    // hier trug der Leser bei kaltem Buch die Prägung ALLEIN (`{height}` ohne mass/tone): der Kern brach an ihr fail-closed
    // (`leibGroesse`, seit 4b1e4eee), der Restore eines Stands mit Mensch-Prägung rechnet die Lebenswerte vor dem Buch — die Welt
    // erwachte nie (kein Takt, main e699a834), und die Heimat ohne Foundry warf im Takt in die Fehler-Grenze des Loops (z385:
    // `tickPlayerBoosts` → `recomputePlayerStats`). Jetzt baut der Leib kalt aus den Konstanten, und das Buch gießt ihn EINMAL nach
    // (`_foundryIngestBook`), mit der Prägung. gate:studio-uebergabe (K)
    _koerperStudioDials() {
        const f = this._foundry;
        const rec = f && f.recipes ? f.recipes[AnazhRealm.KOERPER_HOST_RECIPE] : null;
        const s0 = rec && rec.s;
        const s = s0 && typeof s0 === "object" ? s0 : null;
        if (!s) return null;
        // DIE PRÄGUNG DES MENSCH-REZEPTS = VORRANG-Quelle (ws.studioOv, geschrieben vom EINEN Übergabe-Kanal und den
        // Werkstatt-Reglern): Dials und Gestalt-Wahlen ÜBER das Buch (bmDials → Mensch-Ofen-Memo-Key → bakeMenschInstance).
        // Beim Peer-Avatar-Guss FÜHRT die Prägung des SENDERS: _p2pApplyPeerSoul setzt sie transient in
        // this._activePeerUebergabe (try/finally; {} = der Peer ohne Prägung) — derselbe Merge, andere Quelle.
        const ue =
            this._activePeerUebergabe !== undefined && this._activePeerUebergabe !== null
                ? this._activePeerUebergabe
                : this._studioPraegung(AnazhRealm.KOERPER_HOST_RECIPE);
        return ue && Object.keys(ue).length ? Object.assign({}, s, ue) : s;
    }

    // Der Mensch hängt an derselben Größen-Achse: die koerperstudio-Dials tragen den Größen-Faktor in
    // _applySizeMultipliersToStats. Default-Dials (height 1.0 · mass 0.35 · tone 0.5) → EXAKT 1.0;
    // Spanne ≈ 0.63…1.61 (wie Custom-Avatare 0.7…1.7). Höhe quadratisch, Masse/Tonus linear-mild;
    // der Aufrufer dämpft per sqrt.
    // DIE GRÖSSE DES MENSCHEN aus seinen Dials (koerper-core `leibGroesse`, w4-koerper-park — dieselbe Zahl im Körper-Studio)
    _humanDialSizeFactor() {
        const s = this._koerperStudioDials();
        if (!s) return 1;
        return AnazhRealm._leibTakt().leibGroesse(s);
    }

    // Der EINE generische Animator: Rollen auf die Compound-Children (`children[i] ↔ parts[i]`, der
    // _buildFromBlueprint-Vertrag). Absolute Werte pro Frame (Basis + Delta, kein Drift); part.rotation
    // wird einmal eingefangen und geehrt. t in Sekunden.
    _animateCompoundMotion(group, roles, t, walkPhase, moving, emotions, steerYaw) {
        // KONVERGENZ III — EIN Chokepoint: Baum-Tiere (bauTier-Gestalt) animieren
        // über den Baum-Gang; ALLE Aufrufer (Welt-Kreaturen, Peers, Verkörperung)
        // laufen hier durch — kein Parallel-Verzweigen an jedem Aufrufer.
        if (group && group.userData && group.userData._tierBaum) {
            return this._animateTierBaum(group, t, walkPhase, moving, emotions);
        }
        if (!group || !roles || !Array.isArray(group.children)) return;
        // Studio-Profil EINMAL je Aufruf (lazy, nur für schwanz/kopf); `emotions` vom Halter (Kreatur
        // ud.emotions · Spieler state.player.emotions · Peers null) durch _motionProfileName.
        // ref = Lab-idle-Profil (Delta-Null der Emotions-Offsets).
        let _mpDone = false;
        let _mp = null;
        let _mpRef = null;
        const studioProf = () => {
            if (!_mpDone) {
                _mpDone = true;
                const recId = AnazhRealm.TETRAPODA_SOUL_MAP[group.userData && group.userData.soul];
                _mp = this._motionStudioProfile(moving, emotions, null, recId);
                _mpRef = _mp ? this._motionStudioProfile(false, null, null, recId) : null;
            }
            return _mp;
        };
        const kids = group.children;
        let base = group.userData._motionBase;
        if (!base || base.length !== kids.length) {
            base = kids.map((c) => ({
                rx: c.rotation.x,
                ry: c.rotation.y,
                rz: c.rotation.z,
                px: c.position.x,
                py: c.position.y,
                pz: c.position.z,
            }));
            group.userData._motionBase = base;
        }
        // Rotation um den GELENK-ANKER (Bauplan-lokal): rot += θ UND pos = anchor + R(θ)·(basePos−anchor).
        // Eine-Achsen-Rotation von Hand (kein Quaternion-Alloc pro Frame).
        const applyJoint = (c, b, r, theta) => {
            const a = r.anchor;
            const ox = b.px - a.x,
                oy = b.py - a.y,
                oz = b.pz - a.z;
            const cs = Math.cos(theta),
                sn = Math.sin(theta);
            let nx = ox,
                ny = oy,
                nz = oz;
            if (r.axis === "x") {
                ny = oy * cs - oz * sn;
                nz = oy * sn + oz * cs;
                c.rotation.set(b.rx + theta, b.ry, b.rz);
            } else if (r.axis === "y") {
                nx = ox * cs + oz * sn;
                nz = -ox * sn + oz * cs;
                c.rotation.set(b.rx, b.ry + theta, b.rz);
            } else {
                nx = ox * cs - oy * sn;
                ny = ox * sn + oy * cs;
                c.rotation.set(b.rx, b.ry, b.rz + theta);
            }
            c.position.set(a.x + nx, a.y + ny, a.z + nz);
        };
        let wind = null; // der Wind am Ort des Tuchs, einmal je Aufruf
        for (let i = 0; i < roles.length && i < kids.length; i++) {
            const r = roles[i];
            if (!r) continue;
            const c = kids[i];
            const b = base[i];
            if (!c || !b) continue;
            if (r.joint) {
                // C1 — die Gelenk-Rollen (Verbindungs-Vorrang)
                if (r.role === "rad") {
                    // das Rad dreht NUR mit seinem Trieb: die Fahrt rollt es ∝ walkPhase (steht der Leib, hält es seinen Winkel), die
                    // Architektur reicht den Winkel ihres Triebs aus Wind oder Abfluss (`_muehleWinkel`, tickArchitectures). Bis
                    // energie#2 drehte jedes ruhende Rad im Leerlauf t·0,7 — das Kreuz der Mühle in der Flaute wie im Sturm.
                    applyJoint(c, b, r, walkPhase * 1.6);
                    // V18.491.120 — Lab hub.rotation.y = car.steer. Roll is typically x/z; compose yaw on Y from captured base.
                    if (r.front && Number.isFinite(steerYaw) && r.axis !== "y") {
                        c.rotation.y = b.ry + steerYaw;
                    }
                } else if (r.role === "tuer") {
                    applyJoint(c, b, r, Math.sin(t * 0.7 + r.phase) * 0.12);
                } else if (r.role === "wirbel") {
                    applyJoint(c, b, r, Math.sin(t * 2.2 + r.phase) * 0.3);
                } else {
                    // scharnier: schwingt wie ein Glied — um den ECHTEN Anker
                    applyJoint(
                        c,
                        b,
                        r,
                        moving ? Math.sin(walkPhase + r.phase) * 0.4 : Math.sin(t * 1.1 + r.phase) * 0.04
                    );
                }
                continue;
            }
            if (r.role === "bein") {
                c.rotation.x = b.rx + (moving ? Math.sin(walkPhase + r.phase) * 0.45 : 0);
            } else if (r.role === "arm") {
                c.rotation.x =
                    b.rx + (moving ? Math.sin(walkPhase + r.phase) * 0.3 : Math.sin(t * 1.2) * 0.05 * r.side);
            } else if (r.role === "fluegel") {
                const flap = Math.sin(t * (moving ? 11 : 5.5) + r.phase) * (moving ? 0.65 : 0.3);
                c.rotation.z = b.rz + flap * r.side;
            } else if (r.role === "schwanz") {
                // Schwanz: tailRate/tailAmp aus dem Profil des EINEN Lesers (das Buch der Gattung, ohne Rezept die Kern-Zeile
                // derselben Stimmung; seit H1 ohne Wirt-Rezept). Buch und Kern kalt → kein Wedeln.
                const mp = studioProf();
                if (mp) c.rotation.y = b.ry + Math.sin(t * mp.tailRate + r.phase) * mp.tailAmp;
            } else if (r.role === "kopf") {
                // ABSCHIEDS-WELLE — der KOPF liest die Studio-Haltung als DELTA relativ
                // zum Lab-idle (hunt: −0.12 gesenkt/pirschend · joy: +0.04 gehoben);
                // neutral/ohne Rezept exakt byte-alt (Delta 0 bzw. mp null).
                const mp = studioProf();
                const dHead =
                    mp && _mpRef && Number.isFinite(mp.headX) && Number.isFinite(_mpRef.headX)
                        ? mp.headX - _mpRef.headX
                        : 0;
                c.rotation.x = b.rx + Math.sin(t * 1.6) * 0.05 + (moving ? 0.04 : 0) + dHead;
            } else if (r.role === "segel") {
                // C2 — das Tuch/Segel FLATTERT im EINEN Wind am Ort (`_windAt`, die Bild-Uhr): der Ausschlag wächst mit Stärke
                // und Böe (Sturm 0,14–0,23 rad, Regen ~0,05, klar ~0,01); ohne Wind hängt es still.
                if (!wind) wind = this._windAt(group.position.x, group.position.z, this._bildZeit);
                c.rotation.z = b.rz + Math.sin(t * 4.2 + r.phase + i) * 0.2 * wind.staerke * wind.boe;
            }
        }
    }

    // Compound-Tags der Kreatur via einheitlicher Pipeline. Vision §1.3 fraktal:
    // dieselbe MAX-Aggregation wie computeCompoundTags(blueprint) / computeSoulCompoundTags.
    computeCreatureCompoundTags(creature) {
        if (!creature) return {};
        const soulName = creature.userData && creature.userData.soul;
        const soul = soulName && AnazhRealm.CREATURE_SOULS[soulName];
        if (!soul) return {};
        return this.computeCompoundTags({ parts: soul.bodyParts });
    }

    // EIN STAND DES SATZES (Zeile baender·n + k): der Back-Leib in der Stand-Pose, mit der Aktion der Tätigkeit h (null: der
    // neutrale) 4 s im Posen-Gesetz eingeschwungen (die Haltung folgt kritisch gedämpft, ω ≥ √(g/L) ≈ 3/s), dann gestellt.
    // Zurück: steht die Kopf-Mitte unter der halben Schulterhöhe über der Ebene des Leibs (das Maß S1 der Herden-Bühne).
    _tierSatzStand(S, leib, k, h) {
        const tb = leib.userData._tierBaum;
        this._tierBaumNeutralStance(leib);
        leib.position.set(0, 0, 0);
        const zeigt = h && AnazhRealm._lebensraumGesetz().E.zeigt[h];
        const def = zeigt && zeigt.aktion && AnazhRealm._verhaltenGesetz().aktionen[zeigt.aktion];
        if (def) {
            const t0 = this.state.creatureAnimationTime;
            leib.userData._verhaltenAktion = { name: zeigt.aktion, def, start: t0, bis: Infinity };
            for (let i = 0; i <= 240; i++) {
                leib.updateMatrixWorld(true);
                this._animateTierBaum(leib, i / 60, 0, false, null);
            }
            leib.userData._verhaltenAktion = null;
        }
        leib.updateMatrixWorld(true);
        this._gangSatzPose(S, S.baender * S.n + k, tb.teile, leib.matrixWorld);
        const T = tb.teile;
        if (!T.headGroup || !T.legFL) return false;
        const v = new THREE.Vector3();
        let [y, n] = [0, 0];
        T.headGroup.traverse((o) => ((y += v.setFromMatrixPosition(o.matrixWorld).y), n++));
        const sch = v.setFromMatrixPosition(T.legFL.matrixWorld).y;
        const boden = leib.position.y;
        return y / n - boden < 0.5 * (sch - boden);
    }
    // NEUTRALE STAND-POSE (die Ruhe des Tiers jenseits der Grenze, auch `_gelenkRuhe`): friert den bauTier-Baum in der
    // Kern-STAND_POSE ein (Ketten = Stand-Winkel, Schwanz/Kopf/Roll = 0) statt mitten im Schritt. tb._gang fällt → beim
    // Aufwachen seedet der CPG frisch aus walkPhase. Ketten-Ordnung = _animateTierBaum.
    _tierBaumNeutralStance(group, haltHalten) {
        const tb = group && group.userData && group.userData._tierBaum;
        if (!tb || !tb.teile) return;
        const core = typeof window !== "undefined" && window.__tetrapodaCore;
        const SP = core.STAND_POSE;
        const T = tb.teile;
        // haltHalten (die Ruhe hinter der Anim-Leiter und am Stufen-Schalter): die Haltung des Posen-Gesetzes (tb._halt —
        // Rumpf, Hals, Kopf, Ohr) bleibt stehen, nur der Rhythmus fällt; sonst (der Satz, der Bau) steht alles bei 0
        const Hh = haltHalten && tb._halt ? tb._halt : null;
        const hx = (k) => (Hh && Hh[k] ? Hh[k].x : 0);
        if (T.wolf) {
            T.wolf.rotation.z = 0;
            T.wolf.rotation.x = hx("rumpf") + hx("bissRumpf");
            if (tb._rumpfRuhe) T.wolf.position.copy(tb._rumpfRuhe); // die Senke des Schritts (Welle LF) fällt mit
        }
        if (T.headGroup) {
            T.headGroup.rotation.x = hx("kopf") + hx("bissKopf");
            T.headGroup.rotation.y = hx("kopfY");
        }
        if (T.neckRoot) T.neckRoot.rotation.x = hx("hals"); // der Hals des Posen-Gesetzes (H1)
        if (!Hh) tb._halt = null; // ohne Halten beginnt die Haltung mit der Pose bei 0
        // V18.491.80 — ear-Kanäle mit einfrieren (sonst Mid-ear-Pop beim Aufwachen).
        if (T.earL) T.earL.rotation.z = hx("ohr");
        if (T.earR) T.earR.rotation.z = -hx("ohr");
        const ketten = [
            [T.legFL, T.flU, T.flL, T.flP],
            [T.legFR, T.frU, T.frL, T.frP],
            [T.legHL, T.hlT, T.hlC, T.hlP],
            [T.legHR, T.hrT, T.hrC, T.hrP],
        ];
        // DIE PFOTEN DER RUHE (H1, die Hufe am Boden): ein Leib, der hinter der Leiter STEHEND einfriert (alle vier Pfoten
        // tragen, keine im Tritt), behält die Lösung seiner Pfoten-IK — jede Sohle auf dem Grund unter ihr; die STAND_POSE stand
        // auf der Ebene des Leibs, am Hang 4 cm über oder im Grund. Ein Gehender fällt in die STAND_POSE (nie im Schritt erstarrt).
        const F = Hh && tb._gang && tb._gang.fuss;
        const steht = !!F && F.every((L) => L.an && !(L.tritt >= 0));
        for (let i = 0; i < 4 && !steht; i++) {
            const K = ketten[i];
            // das Abspreizen der Pfoten-IK (Welle LF) und die Sohle am Hang (K8 huf) fallen mit
            for (let k = 0; k < 4; k++) if (K[k]) K[k].rotation.set(SP[i][k], 0, 0);
        }
        const ts = tb.tailSegs || [];
        for (let i = 0; i < ts.length; i++) ts[i].rotation.y = 0;
        tb._gang = null;
    }
    // Dial↔Genom-Zuordnung (axis = base + mul·dial): height→kh · mass→build · tone→muscle · gender→sex.
    // Der Körper baut direkt aus koerper-core.bauMensch(dials); die Tabelle dient nur der
    // Genom→Dial-Brücke (`_dialsAusGenom`, Peers/NPCs, invertiert je Zeile) und den Stat-Konsumenten
    // (`_koerperDials`). Die EINE Quelle ist koerper-core.DIAL_MAP, gelesen durch den Gesetz-Strom fail-closed (K2: kein
    // leerer Ersatz, der still ohne Dials baut).
    static get KOERPER_DIAL_MAP() {
        return AnazhRealm.Gesetz("koerper:DIAL_MAP") || AnazhRealm._kernPflichtBruch("koerper:DIAL_MAP");
    }
    // TETRAPODA_DIAL_MAP — Dial→Archetyp-Zuordnung (axis = base + mul·dial, auf das deer-Paar geeicht:
    // bei Lab-Startwerten fallen die Archetyp-Werte fast byte-gleich): neck→neckFrac · leg→legFrac
    // (Einheiten-Brücke) · build→torsoW · diet→eyeFront (Carnivor frontal, Herbivor lateral).
    // Bewusst unmapped: size (die Welt-Größe ist Physik des Erbes über das Alter, leben-core; g.size ist stats-tragend).
    // Die EINE Quelle ist tetrapoda-core.DIAL_MAP (Gesetz-Strom, fail-closed wie KOERPER_DIAL_MAP).
    static get TETRAPODA_DIAL_MAP() {
        return AnazhRealm.Gesetz("tetrapoda:DIAL_MAP") || AnazhRealm._kernPflichtBruch("tetrapoda:DIAL_MAP");
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_koerper_leib]);

// ===== ATLAS · Koerper/leib — Außen-Konstanten =====
// Equip-Fold-Gewichte (wie stark Gehaltenes/Waffe/Rüstung/Werkzeug den Körper-Compound prägen) sind
// Körper-Gesetz (koerper:kampf.fold); die vier Statics unten sind nur Leser (Getter). Fail-closed.
AnazhRealm._kampfFold = function () {
    const f = AnazhRealm.Gesetz("koerper:kampf.fold", null);
    if (
        f &&
        Number.isFinite(f.held) &&
        Number.isFinite(f.weapon) &&
        Number.isFinite(f.armor) &&
        Number.isFinite(f.tool)
    )
        return f;
    return AnazhRealm._kernPflichtBruch("koerper:kampf.fold");
};
// Die Zweibeiner-Zeile des EINEN Gang-Gesetzes (fx.bewegung.gang): jedes Feld ist Pflicht — fehlt eines (der Lauf-Wechsel,
// der Hub des Laufs, das Becken), bricht der Leser, statt still die Tier-Form zu fahren (K07).
AnazhRealm.GANG_FELDER = Object.freeze([
    "schrittBasis",
    "schrittFroude",
    "tastgrad",
    "tastgradLauf",
    "laufFroude",
    "maxWinkel",
    "hub",
    "hubLauf",
    "hubForm",
    "beckenHub",
    "rollWinkel",
    "fersenAb",
    "ballen",
    "knoechel",
]);
// DER SPRUNG DER LAGE IST KEIN LAUF (tetrapoda GANG_GESETZ.vMax, EINE Regel): das Tempo eines Leibs aus der Änderung
// seiner Lage in dt — über vMax (Spawn, Teleport, Peer-Schnapp, ein Ruf an einen fernen Ort) null. Leser: der Lauf des
// Leibs (`_kreaturLaufTakt`) und der Gang der Pfoten (`_animateTierBaum`).
AnazhRealm._lageTempo = function (dx, dz, dt) {
    return globalThis.__tetrapodaCore.lageTempo(dx, dz, dt);
};
// DIE WAHL DES GANGS — EINE für jedes Tier, ob Leib (`_animateTierBaum`) oder Satz (`_tierSatzSchritt`): das Tempo des Wegs
// geglättet (8/s, ein Takt zählt höchstens 0,1 s; ohne neue Lage `vLage` undefined bleibt es) und die Gangart des Gesetzes
// über die Hysterese der Gangart des Vor-Takts, auch des Stands (wer stand, läuft im Schritt an). `g` trägt beides (v, art);
// zurück kommt der Schritt des Gesetzes. Vorher wählte der Satz aus dem rohen Tempo und vergaß den Stand: ein Tier, das im
// Satz anlief, trabte bei Fr 0,55, wo sein Leib schreitet (gate:tier-gang: Satz − Labor 0,24–0,25 Zyklus, Tastgrad 0,53).
AnazhRealm._gangWahl = function (g, vLage, dt, laeuft, L, Z) {
    return globalThis.__tetrapodaCore.gangWahl(g, vLage, dt, laeuft, L, Z);
};
// Die Reichweite R der Bein-Kette (K07, EINE Schwelle — tetrapoda gangReich, dieselbe im Körper-Studio): an ihr führt
// tetrapoda gangBecken das Becken, an ihr hält die Fuß-IK den stehenden Fuß (`_gaitLegIK`, `_gaitLockBedarf`).
AnazhRealm._gaitReich = function (kette) {
    return globalThis.__tetrapodaCore.gangReich(kette);
};
// LANDUNGS-GEFÜHL (Zensus-Rest V18.488) — DER EINE LANDUNGS-LESER: Aufprall-
// Dip + Kamera-Glättung wohnen im koerperstudio-Gesetzbuch
// (fx.bewegung.landung). Fail-closed (Kern-Pflicht) über _bewegungsBlock.
AnazhRealm._landungGesetz = function () {
    return AnazhRealm._bewegungsBlock("landung", ["dipProV", "dipMax", "minTempo", "erholK", "kameraK"]);
};
// DIE MASSE KOMMT AUS DER GESTALT UND DER STOFF-ZEILE (0710-4, physik K1): der Wirt hält keine Dichte. Das Tier ist Fleisch,
// der Mensch Leib, der Wagen Blech — ρ aus der EINEN Stoff-Zeile, deren Zeilen die Gesetzbücher tragen (tetrapoda MASSSTAB ·
// koerper LEIB · vehicle FAHR.huelleDichte), das Volumen ist ihre Gestalt (`_leibVolumen`: die Haut des Tiers, der Leib des
// Menschen aus dem Ofen; carPhys des Wagens). Bis 0710-4 hielt STOSS zwei Studio-Größen
// (dichteLeib 1000 über eine Kapsel aus der Hüft-Höhe — der Hirsch wog 436 kg, der Bär 255 —, dichteWagen 150).
AnazhRealm.LEIB_KLASSEN = Object.freeze(["fell", "haut"]); // die Material-Klassen der geschlossenen Haut eines Leibs
// DAS KNOCHEN-RASTER (`_ofenSkelett`): die Knochen-Reihe jeder Ofen-Haut ist ein Vielfaches davon. EINE Klasse für jeden Leib
// (w28-fell-programm): das größte Teil trägt 33 Knochen (Fuchs, Grobstufe) — mit 16 standen drei Klassen (16 · 32 · 48) und je
// Leib-Stoff bis zu drei Vertex-Programme, die nur die Zahl trennt; die Frost-Wand S2 nennt jeden solchen Zwilling mit seinen
// Knochenzahlen. Die Reihe kostet je Füllplatz 64 B Knochen-Matrix und eine Matrix-Multiplikation je Bild.
AnazhRealm.KNOCHEN_RASTER = 40;
// DIE KOPF-KLASSE (`_kopfKlasse`, mensch-kopf und haar): gelenk = die Gelenke des Kopfs (Kopf, Augen, Iris, Lider des Rigs) ·
// iris = das Gelenk, an dem ein Teil ohne Stoff-Klasse das Auge ist · anteil = ab diesem Anteil seiner Haut-Gewichte an ihnen
// gehört ein Teil zum Kopf — die Werte der Teilung, die bis w4-bewohner-wache in der Werkbank stand (haar.K2)
AnazhRealm.KOPF_TEILUNG = Object.freeze({
    gelenk: /^(head|eye[LR]|iris[LR]|lid[TB][LR])$/,
    iris: /^iris[LR]$/,
    anteil: 0.3,
});
// DAS HAAR IM WIND UND AM LEIB (haar.K3, `_haarWindKnoten`, `_haarFederTakt`): hebel = die Höhe, mit der die Strähne den EINEN
// Wind liest, je Meter ihrer Länge · reichweite = der Versatz der Spitze höchstens dieser Anteil der Länge · bezug = die Länge,
// für die die Feder rechnet (längere Strähnen schwingen weiter) · nah = bis hierher (m vom Auge) rechnet die Feder · flattern =
// die Anregung der Strähne über dem Wiegen: Weite (× die Wirkung des Winds), Teil-Frequenzen (Hz), Verstimmung der zweiten
// Achse · zug = die Zeitkonstante (s), mit der der Luft-Widerstand die leichte Strähne dem Wind nachführt (überdämpft: ohne
// Wind steht sie im nächsten Takt) · feder = der Schwinger der Spitze unter dem Leib: Eigenfrequenz hz, Dämpfung (Anteil der
// kritischen), Glättung des Tempos glatt (s), Deckel max (m) der ganzen Auslenkung. Bei 5,5 m/s wiegt die Spitze ±1,8 cm und flattert ±1,3 cm, bei sonnigen 0,4 m/s je ±1,5 mm.
AnazhRealm.HAAR_WIND = Object.freeze({
    hebel: 2.5,
    reichweite: 0.8,
    bezug: 0.04,
    nah: 30,
    flattern: Object.freeze({ staerke: 1.5, hz: Object.freeze([1.9, 3.1, 4.7]), quer: 1.13 }),
    zug: 0.02,
    feder: Object.freeze({ hz: 2.5, daempfung: 0.35, glatt: 0.06, max: 0.03 }),
});
// DIE TON-TAFEL (mensch.K4, `_tonTafel`): so viele Paletten trägt sie — je Siedlung eine je Gestalt und je Kopf (die Metropole
// am Messort stadt-voll 1 094 Köpfe), Zeile 0 die Eins; die Tafel lädt je Siedlung einmal
AnazhRealm.TON_TAFEL = Object.freeze({ zeilen: 4096 });
// Das Volumen einer GESCHLOSSENEN Fläche (m³ im Rahmen ihrer Geometrie) über den Divergenz-Satz, Σ a · (b × c) / 6 je
// Dreieck — und ob sie geschlossen ist (jede Kante gerade oft: die glatte Vereinigung der Haut teilt manche Kante mit vier
// Dreiecken, dicht ist sie trotzdem). Eine offene Fläche (Mähne, Strähnen) hat kein Volumen. Ohne Index (je Dreieck eigene
// Ecken, die Polyeder-Formen des Pools: der Keil des Fischs) ist eine Ecke ihre LAGE — die Kante zählt an den Lagen ihrer Enden;
// vorher zählte sie am Index, und jede nicht indizierte Gestalt galt als offen (der Fisch trug kein Volumen).
AnazhRealm._geschlossenesVolumen = function (geo) {
    const pos = geo && geo.attributes && geo.attributes.position;
    if (!pos) return { v: 0, geschlossen: false };
    const p = pos.array;
    const ix = geo.index ? geo.index.array : null;
    const n = ix ? ix.length : pos.count;
    const N = pos.count;
    const kanten = new Map();
    let lage = null;
    if (!ix) {
        const orte = new Map();
        lage = new Uint32Array(N);
        for (let i = 0; i < N; i++) {
            const k =
                Math.round(p[3 * i] * 1e6) +
                "," +
                Math.round(p[3 * i + 1] * 1e6) +
                "," +
                Math.round(p[3 * i + 2] * 1e6);
            if (!orte.has(k)) orte.set(k, i);
            lage[i] = orte.get(k);
        }
    }
    let v = 0;
    for (let t = 0; t + 2 < n; t += 3) {
        const a = ix ? ix[t] : lage[t];
        const b = ix ? ix[t + 1] : lage[t + 1];
        const c = ix ? ix[t + 2] : lage[t + 2];
        const ax = p[3 * a];
        const ay = p[3 * a + 1];
        const az = p[3 * a + 2];
        const bx = p[3 * b];
        const by = p[3 * b + 1];
        const bz = p[3 * b + 2];
        const cx = p[3 * c];
        const cy = p[3 * c + 1];
        const cz = p[3 * c + 2];
        v += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
        for (let k = 0; k < 3; k++) {
            const u = k === 0 ? a : k === 1 ? b : c;
            const w = k === 0 ? b : k === 1 ? c : a;
            const key = u < w ? u * N + w : w * N + u;
            kanten.set(key, (kanten.get(key) || 0) + 1);
        }
    }
    let geschlossen = kanten.size > 0;
    for (const z of kanten.values())
        if (z % 2) {
            geschlossen = false;
            break;
        }
    return { v: Math.abs(v), geschlossen };
};
// DAS VOLUMEN EINER GESTALT (m³ im Rahmen `rahmen`): der Leib, den der Ofen maß (`__leibV`, der Mensch), sonst die
// geschlossene Haut (LEIB_KLASSEN) unter `teil` — die Nah-Gestalt,
// nie die Fern-Gestalt daneben. Offene Teile und der Schalen-Stapel des Fells (`fellSchale`: N Kopien der Haut) tragen
// keine Masse. Je Geometrie gemerkt (jede Kreatur teilt die Geometrien ihrer Vorlage). Gemessen bei Größe 1: Fuchs 0,015 ·
// Wolf 0,064 · Hirsch 0,094 · Bär 0,335 · Mensch 0,090 m³ (Spieler).
AnazhRealm._leibVolumen = function (teil, rahmen) {
    if (!teil || typeof THREE === "undefined") return 0;
    const memo = AnazhRealm._leibVolumenMemo || (AnazhRealm._leibVolumenMemo = new WeakMap());
    const r = rahmen || teil;
    r.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(r.matrixWorld).invert();
    const m = new THREE.Matrix4();
    // DAS GEMESSENE VOLUMEN DES OFENS (1310-15, physik K1): der Mensch-Guss misst seinen Leib selbst — die Vereinigung aller
    // Teile unter der Haut, Kopf und Hände eingeschlossen — und hängt die Zahl ans Gelenk der Hülle (`__leibV`, Einheiten³):
    // sie ist der GANZE Leib, keine Haut zählt daneben. Bis physik K1 maß der Ofen die Haut-Hülle und der Wirt Kopf und Hände
    // dazu (A4) — der Spieler wog 117,3 kg.
    let v = 0;
    teil.traverse((o) => {
        if (!(o.userData && o.userData.__leibV > 0)) return;
        m.multiplyMatrices(inv, o.matrixWorld);
        v += o.userData.__leibV * Math.abs(m.determinant());
    });
    if (v > 0) return v;
    teil.traverse((o) => {
        if (!o.isMesh || !o.geometry) return;
        const kl = o.material && o.material.userData ? o.material.userData.foundryKind : null;
        if (!AnazhRealm.LEIB_KLASSEN.includes(kl)) return;
        let g = memo.get(o.geometry);
        if (!g) {
            g = AnazhRealm._geschlossenesVolumen(o.geometry);
            memo.set(o.geometry, g);
        }
        if (!g.geschlossen) return;
        m.multiplyMatrices(inv, o.matrixWorld);
        v += g.v * Math.abs(m.determinant());
    });
    return v;
};

// MOTION_ROLE_SIGNATURES — die BEWEGUNGS-Rolle eines PARTS emergiert als argmax-Resonanz seines
// Feature-Vektors gegen diese frozen Signaturen (wie die WERK-Rolle, `computeBlueprintRole`) — kein
// Typ-Whitelist, kein Per-Wesen-Hardcode; Konjunktionen als 0/1-Achse, die Disjunktion im argmax.
// Achsen: elongV/elongH · flat · lowAnchor · topMount · sideMount · rearMount · roundish · central ·
// paired. Konsument: `computeMotionRoles` → `_animateCompoundMotion` (Kreaturen, Custom-Avatare und
// Peer-Seelen teilen EINE Bewegungs-Sprache).
// Kreatur-Seelen (CREATURE_SOULS, unten) sind Hylomorphismus-Compounds wie Spieler-Seelen und
// Baupläne: bodyParts → _buildFromBlueprint, Tags → computeCompoundTags.
AnazhRealm.MOTION_ROLE_SIGNATURES = Object.freeze({
    bein: Object.freeze({ lowAnchor: 1.0, paired: 0.6, elongV: 0.7, flat: -0.4, topMount: -0.8, central: -0.6 }),
    arm: Object.freeze({ sideMount: 0.8, elongV: 0.8, paired: 0.5, flat: -0.6, lowAnchor: -0.6 }),
    fluegel: Object.freeze({ sideMount: 0.7, flat: 1.0, paired: 0.4, lowAnchor: -0.7, central: -0.3 }),
    schwanz: Object.freeze({ rearMount: 1.0, elongH: 0.7, paired: -0.6, central: -0.4 }),
    kopf: Object.freeze({ topMount: 0.9, roundish: 0.6, paired: -0.7, elongH: -0.4, lowAnchor: -0.5 }),
    // C2 (gigant-plan §5 — G1-B): SEGEL/TUCH — flach · hoch montiert · un-gepaart
    // → flattert im Wind (Mühlen-Flügel, Banner). Konsument: das Architektur-Idle
    // (nur segel/rad/tuer/wirbel — Hütten wackeln NIE).
    segel: Object.freeze({ flat: 1.0, topMount: 0.7, paired: -0.3, lowAnchor: -0.8, roundish: -0.4 }),
});
// Unter diesem argmax-Score bewegt sich ein Part NICHT (Torso/Deko bleiben ruhig).
AnazhRealm.MOTION_ROLE_FLOOR = 0.55;
// Das Reittier ist ein PFERD: Host-Archetyp `horse` (CREATURE_ARCHETYPES), dasselbe Skelett-Gesetz.
// Shapes×Materialien unverändert → Tags wert-gleich (die labs-Gate-X-Münze wacht). kern =
// Kantenlänge des belebenden Quarz-Oktaeders (magieleitung = Antrieb, `_isMoveable`).
AnazhRealm.REITTIER_SKELETON_G = Object.freeze({
    holzross: Object.freeze({
        size: 1.6,
        archetypeName: "horse",
        bodyMat: "holz",
        limbMat: "holz",
        headMat: "holz",
        shapes: Object.freeze({ torso: "box", limb: "limb", head: "box", snout: "limb", tail: "limb" }),
        bodyBarrel: true,
        kern: 0.22,
    }),
});
// Die Zustands→Profil-Zuordnung (Host moving/idle ↔ Lab-Profil — eine Tabelle, kein if); das Buch ist das der Gattung
// (`_motionStudioProfile` liest f.recipes[recId].fx.motion live).
// ABSCHIEDS-WELLE (Motion-Vollendung) — welches koerper-Rezept den Avatar-Gestalt-
// und Bewegungs-Charakter führt (`_koerperStudioDials`/`_koerperMotionProfile`
// lesen f.recipes[..].s bzw. fx.motion LIVE — das KLANG_HOST_RECIPE-Muster).
AnazhRealm.KOERPER_HOST_RECIPE = "mensch";
// Zustands→Profil-Tabelle je Lab-Spalte: kreatur (tetrapoda) moving→joy · idle→idle; koerper
// (Da Vinci) moving→run · idle→idle.
AnazhRealm.MOTION_PROFILE_MAP = Object.freeze({
    kreatur: Object.freeze({ moving: "idle", idle: "idle" }),
    koerper: Object.freeze({ moving: "run", idle: "idle" }),
});
// Zustand→Profil-Vorrang: der echte Körper-Zustand (updateCreatures stempelt ud._motionZustand:
// schwimmen · jagd · flucht) schlägt in `_motionProfileName` die Emotions-Achse — ein jagendes Wesen
// pirscht ("hunt"), ein schwimmendes paddelt. Kein Zustand → Emotions-Wahl.
AnazhRealm.MOTION_ZUSTAND_PROFILES = Object.freeze({
    schwimmen: Object.freeze({ kreatur: "schwimmen" }),
    jagd: Object.freeze({ kreatur: "hunt" }),
    // die HETZE trägt die Haltung der Flucht (Welle LF: der Sprint der Gestalt; die Gangart wählt sein Tempo, GANG_FOLGE)
    hetzen: Object.freeze({ kreatur: "flee" }),
    flucht: Object.freeze({ kreatur: "flee" }),
    // koerper-Zustand kampf: frischer Schwung/Schuss (_koerperKampfZustand) wählt das Lab-Profil "fight"
    // (Garde-Haltung); "angry" lebt über MOTION_EMOTION_PROFILES. Lab-only bleiben "showcase" (kein
    // Welt-Verb) und "slide" (die Welt-Rutsch-Pose ist parkour.slidePose, Schicht nach dem Rig).
    kampf: Object.freeze({ koerper: "fight" }),
});
// Wie lange die Kampf-HALTUNG nach dem letzten Angriff steht (s) — der Körper
// bleibt in Garde, dann löst sich die Spannung (Wirts-Gefühls-Regler).
AnazhRealm.KAMPF_HALTUNG_SEC = 3;
// DIE EINE EMOTIONS→PROFIL-BRÜCKE (Daten, kein if-Baum): Zeilen in VORRANG-Reihenfolge; die erste
// Achse (EMOTION_AXES; Kreaturen tragen dieselben, Furcht = sorrow+chaos) über ihrer Schwelle wählt
// das Profil je Spalte, sonst die MOTION_PROFILE_MAP-Default-Zeile. Beide Leser (Rig
// `_animateHumanoidRig` via `_koerperMotionProfile`, Compound `_animateCompoundMotion` via
// `_motionStudioProfile`) lesen sie über den EINEN Resolver `_motionProfileName`.
AnazhRealm.MOTION_EMOTION_PROFILES = Object.freeze([
    // Zorn-Achse: Bedrohung speist sorrow+chaos, der eigene Angriff nur chaos — eine aufgewühlte Seele
    // ohne sorrow steht zornig (angry), nicht ängstlich. `unter` = optionale Gegen-Achsen-Wand der Zeile
    // (greift nur, wenn die benannte Achse UNTER max bleibt); ohne kreatur-Spalte bleibt die
    // Kreatur-Wahl bei der chaos-Zeile darunter (alert/flee).
    Object.freeze({
        axis: "chaos",
        min: 0.5,
        unter: Object.freeze({ axis: "sorrow", max: 0.3 }),
        koerper: Object.freeze({ idle: "angry", moving: "run" }),
    }),
    Object.freeze({
        axis: "chaos", // Furcht/Erregung (Phase E: threatened → sorrow+chaos)
        min: 0.5,
        koerper: Object.freeze({ idle: "fear", moving: "run" }),
        kreatur: Object.freeze({ idle: "alert", moving: "flee" }),
    }),
    Object.freeze({
        axis: "sorrow",
        min: 0.5,
        koerper: Object.freeze({ idle: "sad", moving: "pwalk" }),
        kreatur: Object.freeze({ idle: "idle", moving: "idle" }),
    }),
    Object.freeze({
        axis: "joy",
        min: 0.5,
        koerper: Object.freeze({ idle: "joy", moving: "run" }),
    }),
]);
// Profil→Rig-Zuordnung als Daten: welches koerper-fx.motion-Feld welches Rig-Bone um welche Achse
// verschiebt (mul = Vorzeichen-Brücke Lab↔Host: Lab armL + hebt, Host-L-Schulter-z ist die
// Adduktions-Achse, R gespiegelt). Angewandt als DELTA zum Lab-idle (`p[key] − ref[key]`) → Idle ist
// per Konstruktion neutral; breath/freq normalisieren auf das Lab-idle (0.042/1.25), der Host-Atem
// (0.02 · 1.6 rad/s) bleibt am Neutralpunkt.
// Die Zuordnung Profil → Rig wohnt im Gesetzbuch (koerper-core MOTION_RIG_MAP, w4-koerper-park): die Pose an Land
// (`leibRigPose`) liest sie in Welt und Körper-Studio.
AnazhRealm.MOTION_RIG_MAP = AnazhRealm._kernKopie("koerper", "MOTION_RIG_MAP", (K) => K.MOTION_RIG_MAP);
// Welche CREATURE_SOULS-Gestalt welches tetrapoda-Rezept liest: wesen = Hirsch (deer), die
// Gattungs-Tiere ihre eigene (wolf/fox/bear). Die Dials überschreiben NUR die vier Zahl-Achsen
// (TETRAPODA_DIAL_MAP); Shapes+Materialien bleiben → Tags byte-gleich. sprite/geist bleiben bewusst
// draußen: skelettlose 2-Part-Minimalformen, kein Vierbeiner.
AnazhRealm.TETRAPODA_SOUL_MAP = Object.freeze({
    wesen: "deer",
    wolf: "wolf",
    fuchs: "fox",
    baer: "bear",
    reh: "reh",
    wildschwein: "wildschwein",
});
// DER DECKEL DES GANGS (rad, ~34°): so weit nickt und wankt ein gehender Leib höchstens — steiler ist Kletterwand, kein Gang.
// Leser: `_slopePitch` (Mensch und Tier), der Wank der Tier-Proben, die Kletterwand des Tier-Schritts (`_kreaturKletterwand`).
AnazhRealm.GANG_DECKEL_RAD = 0.6;
// DER STAND-LESER DER SICHT (`_standSicht`): die Boden-Karte (das gezeichnete Mesh) zählt nur, solange sie in diesem Band um
// den Träger des Körpers liegt — Mesh gegen Gesetz misst ±0,3 m (Hang-Fuß bis 0,63 m, an Kanten bis 1 m); über einer
// Höhle liegt die Karte um Höhlen-Höhe (≥ 2,4 m) plus Decke darüber, sie trägt dort die Oberkante der Säule, nie den Boden
// unter dem Körper.
AnazhRealm.STAND_SICHT_BAND = 2.0;
// Der größte Sprung eines Gestalt-Kanals (Hals, Kopf, Rumpf, Schwanz) je Bild, den die Anim-Raten-Leiter zulässt (rad; S3 der
// Herde H3): zwischen zwei Auswertungen gleitet das Bild höchstens so weit je Bild (`_kreaturPoseGleit`).
AnazhRealm.KREATUR_POSE_SPRUNG = 0.05;
AnazhRealm.SOHLE_PUNKT = Object.freeze([0]); // die Sohle ohne gebauten Fuß: die Stelle unter dem Knöchel (`_gaitProbe`)
// Die Kopf-Einheit des Avatars (m): 8 Einheiten = die Welt-Körperhöhe ~1,7 m (bauMensch, Wasserlinie, Studio-Maßstab).
AnazhRealm.PLAYER_KH = AnazhRealm._kernKopie("koerper", "PLAYER_KH", (K) => K.LEIB.kopfM); // die Kopf-Einheit des Gesetzbuchs (koerper-core LEIB.kopfM)
