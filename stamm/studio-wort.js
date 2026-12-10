class AnazhRealm_studio_wort {
    // ===== ATLAS · Studio/wort — Der Stammbaum der Teile (Studio → Bereich → Teil) · der Wort-Katalog des Co-Schöpfers · der Abruf der Welt-KI je Satz · Werk-Verb · Pflanz-Abstand =====
    // DER STAMMBAUM (Studio-Vertrag B8, studios.K5): der EINE Katalog der Teile, aus den Gesetzbüchern abgeleitet, nie von Hand
    // gepflegt — Studio → Bereich → Teil. Je Kern seine Tafel aus dem Umschlag (`f.stammbaum`: der Name des Studios, je Art der
    // Name ihres Bereichs, die Vertrags-Datei, die Rezepte in der Reihe des Buchs), je Rezept ein Teil samt seinem ZIEL, dem
    // Werk-Ziel, das ihn in die Welt legt. Die Regel des Ziels steht NUR hier, der Wort-Katalog der KI (`_studioWortKatalog`) und
    // die Werkstatt-Bibliothek (`_workshopRenderBlueprintList`) lesen sie: eine Art mit Präfix über ihr Präfix (ein Tor-Wort fällt
    // nie auf das welt_-Portal derselben Gestalt — ein echtes Tor mit Trigger, kein Bauwerk), eine Art mit Werk-Verb (KIND_POLICY
    // `werk`: die Gattung, der Körper, der Klang) als ihr eigenes Werk-Ziel, sonst der Bauplan, der ihre Gestalt trägt (die
    // Ausstattung: feuerstelle → glutbrunnen), sonst der erste Bauplan ihrer Studio-Art (`_foundryPresetForEntry`: der Fels). Die
    // sichtbaren Baupläne ohne Rezept hängen, woher sie kommen: die eigenen des Spielers in der Werkstatt, die Tore in die Welten
    // im Ultiversum (`portalMeta` aus `WORLD_REGISTRY`), die übrigen des Wirts nach ihrer Rolle — ohne Gestalt aus einem Buch sind
    // sie die WAISEN. Je Knoten die Quelle (`datei` · `anker`; die Zeile löst gate:nervensystem S) und je Teil sein Leser
    // (`konsum`): `werk` (der Bauplan des Ziels) · `wesen` · `praegung` · `streu` (die Nah-Streu, ein Name der Streu
    // `STREU_NAMEN`) · `welt` (das Platz-Gesetz führt in den Wald- oder Siedlungs-Kanal); null ist ein toter Knoten. Ein
    // Zwilling steht beim Namen: ein Rezept unter einer schon vergebenen id (die Brücke nimmt es nicht) oder ein zweiter
    // eingebauter Träger einer Gestalt neben ihrem Ziel. Gemerkt je Buch, Tafel und dem Stand, den der Baum liest.
    // { wurzeln: [Studio → Bereich → Teil], teile, teilVon: Rezept → Teil, zielVon: Ziel → Teil, befund }
    _stammbaum() {
        const bps = this.state.blueprints || {};
        const f = this._foundry;
        const recipes = f && f.recipes ? f.recipes : {};
        const tafel = (f && f.stammbaum) || null;
        // DER STAND des Merkers: je Bauplan sein Name und jedes Feld, das seinen Platz im Baum setzt — nie ihre Zahl (bis 30.10.
        // lieferte ein Tausch bei gleicher Zahl, ein Werk fällt und ein anderes kommt, den alten Baum, und die Bibliothek brach
        // an der Zeile des neuen; die Teil-Edits zählen nicht, der Baum liest keine Teile). Flach in der Reihe des Speichers und
        // Feld für Feld verglichen: ein Treffer liest nur (je Wort des Prompts einer; ein Stand als String mit sortierten Namen
        // kostete 115 µs je Treffer und hob das Prompt von 4,4 auf 19,6 ms), sortiert wird nur beim Neubau
        const stand = [];
        for (const n of Object.keys(bps)) {
            const b = bps[n] || {};
            const welt = b.portalMeta ? "@" + b.portalMeta.world : null;
            stand.push(
                n,
                b.label,
                b.role,
                b.builtIn,
                b.donorOnly,
                welt,
                b.studioGestalt,
                b._formClass,
                b._foundryAutoSpecies,
                b.gesetzbuch ? b.gesetzbuch.kern + ":" + b.gesetzbuch.art : null
            );
        }
        const cfg = AnazhRealm._studioRenderConfig || null;
        const alt = this._stammbaumMerker;
        if (
            alt &&
            alt.recipes === recipes &&
            alt.tafel === tafel &&
            alt.cfg === cfg &&
            alt.stand.length === stand.length &&
            alt.stand.every((v, i) => v === stand[i])
        )
            return alt;
        const namen = Object.keys(bps).sort();
        const KP = AnazhRealm.KIND_POLICY;
        const istTor = (n) => !bps[n] || bps[n].role === "portal";
        const sichtbar = (n) => !!(n && bps[n] && this._katalogSichtbar(n, bps[n]));
        const nachArt = {};
        for (const n of namen) {
            if (istTor(n) || bps[n]._foundryAutoSpecies) continue;
            const pr = this._foundryPresetForEntry({ type: n });
            if (pr && !nachArt[pr]) nachArt[pr] = n;
        }
        // die Leser der Welt ohne Bauplan: die Nah-Streu (ihre Boden-Arten) und die Namen der Streu
        const streu = new Set(Object.values(AnazhRealm.STREU_NAMEN));
        for (const a of (cfg && this._nahStreuArten()) || []) streu.add(a.id);
        const teile = [];
        const teilVon = new Map();
        const zielVon = new Map();
        const teil = (id, kern, datei) => {
            const rec = recipes[id];
            const pol = KP[rec.kind];
            const werk = (pol && pol.werk) || null;
            // ein Werk des Grunds hat kein Ziel einer Hand: der Ort setzt es (`_werkDesGrunds`), die Welt ist sein Leser
            const grund = this._werkDesGrunds(null, null, rec);
            let ziel = null;
            if (grund) ziel = null;
            else if (pol && pol.prefix) ziel = bps[pol.prefix + id] ? pol.prefix + id : null;
            else if (werk) ziel = id;
            else
                ziel =
                    namen.find((n) => !istTor(n) && bps[n].studioGestalt === id && !bps[n]._foundryAutoSpecies) ||
                    nachArt[id] ||
                    null;
            const kanal = this._placeDispatch(this._placePolicyFor(rec));
            const t = {
                id: "rezept:" + id,
                ebene: "teil",
                rezept: id,
                art: rec.kind,
                kern,
                lab:
                    (sichtbar(ziel) && bps[ziel].label) ||
                    this._t(...AnazhRealm._buchWort(`gestalt.${id.replace(/_/g, "-")}`, rec.lab)),
                ziel,
                werk,
                sichtbar: sichtbar(ziel),
                konsum:
                    werk ||
                    (ziel
                        ? "werk"
                        : grund
                          ? "welt"
                          : streu.has(id)
                            ? "streu"
                            : kanal === "forest" || kanal === "settlement"
                              ? "welt"
                              : null),
                // die Zeile im Buch: eine erzeugte Gestalt (die Leuchte je Sorte) trägt keine eigene, sie nennt ihre Vorlage
                quelle: { datei, anker: rec.vorlage || id },
            };
            if (grund) t.grund = true;
            teile.push(t);
            teilVon.set(id, t);
            if (ziel && !zielVon.has(ziel)) zielVon.set(ziel, t);
            return t;
        };
        // je Kern ein Studio, je Art ein Bereich — in der Reihe des Buchs; ein Rezept ohne Kern-Tafel hängt unter einer
        // namenlosen Wurzel (ein Teil ohne Eltern, die Linse nennt es)
        const wurzeln = [];
        const studio = (kern, lab, datei, arten) => {
            const s = {
                id: "kern:" + kern,
                ebene: "studio",
                kern,
                lab,
                quelle: { datei, anker: "STAMMBAUM" },
                kinder: [],
            };
            const je = new Map();
            s.bereich = (art) => {
                if (!je.has(art)) {
                    const b = {
                        id: "art:" + kern + ":" + art,
                        ebene: "bereich",
                        art,
                        kern,
                        // der Name, den das Gesetzbuch der Art gibt, gelesen aus der Tafel (`art.<art>`, DE = das Buch)
                        lab:
                            arten && typeof arten[art] === "string"
                                ? this._t(...AnazhRealm._buchWort(`art.${art}`, arten[art]))
                                : null,
                        quelle: { datei, anker: "STAMMBAUM.arten." + art },
                        kinder: [],
                    };
                    je.set(art, b);
                    s.kinder.push(b);
                }
                return je.get(art);
            };
            wurzeln.push(s);
            return s;
        };
        const getafelt = new Set();
        for (const k of (tafel && tafel.kerne) || []) {
            const name = k.studio ? this._t(...AnazhRealm._buchWort(`studio.${k.kern}`, k.studio)) : null;
            const s = studio(k.kern, name, k.datei || null, k.arten);
            for (const id of k.rezepte || [])
                if (recipes[id] && !getafelt.has(id)) {
                    getafelt.add(id);
                    s.bereich(recipes[id].kind).kinder.push(teil(id, k.kern, k.datei || null));
                }
        }
        const ohneTafel = Object.keys(recipes).filter((id) => !getafelt.has(id) && recipes[id] && recipes[id].kind);
        if (ohneTafel.length) {
            const s = studio("?", null, null, null);
            for (const id of ohneTafel) s.bereich(recipes[id].kind).kinder.push(teil(id, null, null));
        }
        // die sichtbaren Baupläne, die kein Rezept trägt: die eigenen (Werkstatt), die Tore in die Welten (Ultiversum),
        // die des Wirts (nach Rolle); ein eingebauter Träger einer Gestalt neben ihrem Ziel ist ein Zwilling
        const zwillinge = ((tafel && tafel.zwillinge) || []).map((z) => ({
            art: "rezept",
            name: z.id,
            grund: `das Rezept „${z.id}" steht in ${z.traeger} und ${z.kern}`,
        }));
        const werkstatt = {
            id: "werkstatt",
            ebene: "studio",
            lab: this._t("werk.baum.werkstatt"),
            quelle: null,
            kinder: [],
        };
        const ultiversum = {
            id: "ultiversum",
            ebene: "studio",
            lab: this._t("werk.baum.ultiversum"),
            quelle: null,
            kinder: [],
        };
        const wirt = {
            id: "wirt",
            ebene: "studio",
            lab: this._t("werk.baum.ohne-gesetzbuch"),
            quelle: null,
            kinder: [],
        };
        const ast = (w, id, lab) => {
            let b = w.kinder.find((x) => x.id === id);
            if (!b) w.kinder.push((b = { id, ebene: "bereich", lab, quelle: null, kinder: [] }));
            return b;
        };
        for (const n of namen) {
            const bp = bps[n];
            if (!sichtbar(n) || zielVon.has(n)) continue;
            const gestalt = this._foundryPresetForEntry({ type: n });
            const t = {
                id: "bauplan:" + n,
                ebene: "teil",
                rezept: null,
                lab: bp.label || n,
                ziel: n,
                werk: null,
                sichtbar: true,
                konsum: "werk",
                gestalt: gestalt && teilVon.has(gestalt) ? gestalt : null,
                quelle: { datei: null, anker: n },
            };
            if (bp.role === "portal" && bp.portalMeta) {
                t.welt = bp.portalMeta.world || null;
                ast(ultiversum, "ultiversum:tore", this._t("werk.baum.tore")).kinder.push(t);
            } else if (!bp.builtIn && !bp._foundryAutoSpecies) {
                t.eigen = true;
                ast(werkstatt, "werkstatt:eigen", this._t("werk.baum.eigene-werke")).kinder.push(t);
            } else if (
                bp.gesetzbuch &&
                !t.gestalt &&
                wurzeln.some((w) => w.kern === bp.gesetzbuch.kern && w.kern !== "?")
            ) {
                // ein eingebautes Werk, dessen Substanz ein Gesetzbuch baut (`gesetzbuch`: {kern, art} — die Mühle aus fachwerk
                // `muehleSubstanz`, ihre Form nennt `MUEHLE_BAUPLAENE`): es hängt unter seinem Studio im Bereich seiner Art, die
                // Quelle ist die Zeile seines Bauplans im Buch
                const s = wurzeln.find((w) => w.kern === bp.gesetzbuch.kern);
                t.gesetz = s.kern;
                t.quelle = { datei: s.quelle.datei, anker: n };
                s.bereich(bp.gesetzbuch.art).kinder.push(t);
            } else {
                // die deklarierte Rolle (Daten), nie die errechnete: `_displayRole` baut für die emergente Rolle Gestalt
                // (`_makePartGeometry`) — der Baum liegt auf dem Prompt-Pfad der KI
                const rolle = bp.role || AnazhRealm.DEFAULT_BLUEPRINT_ROLE;
                t.waise = !t.gestalt;
                const rollenName = AnazhRealm._tafelName(AnazhRealm.BLUEPRINT_ROLE_LABELS, rolle);
                ast(wirt, "wirt:" + rolle, rollenName).kinder.push(t);
                if (t.gestalt)
                    zwillinge.push({
                        art: "traeger",
                        name: n,
                        grund: `„${n}" trägt die Gestalt „${t.gestalt}" neben ihrem Ziel „${teilVon.get(t.gestalt).ziel}"`,
                    });
            }
            teile.push(t);
            zielVon.set(n, t);
        }
        if (werkstatt.kinder.length) wurzeln.unshift(werkstatt);
        if (ultiversum.kinder.length) wurzeln.push(ultiversum);
        if (wirt.kinder.length) wurzeln.push(wirt);
        // DER BEFUND (die Zahlen der Linse): Teile · mit Gesetz-Quelle (ihr Werk baut ein Buch) · ohne Eltern (ein Rezept ohne
        // Kern-Tafel, ein namenloses Studio oder ein namenloser Bereich, ein Werk des Wirts ohne Buch) · Zwillinge · tot (kein
        // Leser) · ohne Griff (kein Ziel, die Bibliothek legt es nicht in die Welt)
        const ohneEltern = [];
        for (const w of wurzeln)
            for (const b of w.kinder)
                for (const t of b.kinder)
                    if (t.waise)
                        ohneEltern.push({ name: t.ziel, grund: `„${t.ziel}" (${b.lab}) trägt kein Gesetzbuch` });
                    else if (t.rezept && (!w.lab || !b.lab))
                        ohneEltern.push({
                            name: t.rezept,
                            grund: `das Rezept „${t.rezept}" hängt ohne ${!w.lab ? "Studio" : "Bereich"} (Art ${t.art}, Kern ${t.kern || "?"})`,
                        });
        const befund = {
            teile: teile.length,
            mitQuelle: teile.filter((t) => t.rezept || t.gestalt || t.gesetz).length,
            ohneEltern,
            zwillinge,
            tot: teile.filter((t) => !t.konsum).map((t) => t.rezept || t.ziel),
            // ein Werk des Grunds (`grund`) hat seinen Griff im Ort, der es setzt
            ohneGriff: teile.filter((t) => !t.ziel && !t.grund).map((t) => t.rezept),
        };
        this._stammbaumMerker = {
            recipes,
            tafel,
            cfg,
            stand,
            wurzeln,
            teile,
            teilVon,
            zielVon,
            befund,
        };
        return this._stammbaumMerker;
    }

    // DER WORT-KATALOG (Welle L Folge, L-Wortschatz): ein Wort des Co-Schöpfers („eiche", „birken", „fachwerkhaus",
    // „häuser", „wagen") löst über den EINEN Rezept-Katalog auf — die Studio-Arten des Buchs, ihre Bauplan-Träger, das
    // Art-Gesetz (`KIND_POLICY`) und die Studios (`WORLD_REGISTRY`) —, nie über eine Hand-Liste (die Brücke STUDIO_WORT
    // kannte neun Wörter, „bau mir ein fachwerkhaus" war unbekannt). Gefragt werden das Wort, seine Stämme (-en/-n/-e/-s/-er,
    // der Plural-Umlaut: Häuser → Haus) und als Kompositum der Anfang eines Werk-Namens („fels" → Felsformation, ≥ 4
    // Buchstaben, das erste in Katalog-Reihenfolge). null = unbekannt (kein Raten). `genau`: ohne den Kompositum-Anfang — der
    // Abruf der Welt-KI (`_kiAbruf`) liest jedes Wort eines Satzes, dort hieße „große" sonst Großschwert, „langen" Langschwert.
    _studioBlueprintForWord(word, genau = false) {
        const h = this._studioWortTreffer(word, genau);
        return h ? h.ziel : null;
    }
    // Der Treffer eines Worts im Katalog: { ziel, stufe } (die Stufe 0–3 unten: 2 und 3 nennen die ART, nie ein Werk) oder null.
    _studioWortTreffer(word, genau = false) {
        if (typeof word !== "string" || !word.trim()) return null;
        const K = this._studioWortKatalog();
        const w = AnazhRealm._wortFalten(word);
        const kandidaten = [w];
        for (const suf of ["en", "n", "e", "s", "er"])
            if (w.length > suf.length + 2 && w.endsWith(suf)) kandidaten.push(w.slice(0, -suf.length));
        for (const k of kandidaten.slice()) {
            const ohne = k.replace(/aeu/g, "au").replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
            if (ohne !== k) kandidaten.push(ohne);
        }
        for (let s = 0; s < K.stufen.length; s++)
            for (const t of kandidaten) if (K.stufen[s].has(t)) return { ziel: K.stufen[s].get(t), stufe: s };
        for (const t of genau ? [] : kandidaten) {
            if (t.length < 4) continue;
            for (const s of [1, 3])
                for (const [name, ziel] of K.stufen[s])
                    if (name.length > t.length && name.startsWith(t)) return { ziel, stufe: s };
        }
        return null;
    }

    // DAS WERK IN DER ZEIT DES ORTS (erleben.schoepfen.satz S1, „Absicht am Ausgabebild“): nennt ein Wort die ART („wagen“, „fahrzeug“ —
    // Stufe 2 und 3 des Katalogs), steht ihr Werk in der Gegenwart des Orts, an dem es entsteht — die Zeit-Achse ist die des Kerns
    // der Art: trägt ihre Regler-Zeile `epoche` (PARAMS_BY_KIND), rechnet ihr Kern das Jahr des Orts auf seine Achse (`epocheAusJahr`,
    // vehicle-core EPOCHE_GESETZ: Schleife −5000 · Ochsenkarren −3000 · Kutsche 1700 · Motorwagen 1900 · heute 2025), und das Werk
    // trägt diesen Regler im Stempel. Das Jahr des Orts ist die Gegenwart des nächsten Orts (`_trasseJahr`: plan.jahr + spanne).
    // Nennt der Satz die Epoche selbst oder ein Werk beim Namen, gilt sein Wort; ohne Ort und ohne Achse das Werk von heute.
    // Bis hier nahm das Art-Wort das ERSTE Werk der Art: „wagen“ setzte im Fachwerk-Dorf Daetert (Gegenwart 1949) den GT von heute.
    // Rückgabe: das ov des Werks (das gegebene, um `epoche` ergänzt) — der Stempel (`_studioStampFor`) klemmt es wie jeden Regler.
    _werkDerZeit(name, treffer, ort, ov) {
        if (!treffer || treffer.stufe < 2 || !ort) return ov;
        if (ov != null && (typeof ov !== "object" || Array.isArray(ov) || "epoche" in ov)) return ov;
        const f = this._foundry;
        const preset = f && f.recipes ? this._foundryPresetForEntry({ type: name }) : null;
        const rec = preset ? f.recipes[preset] : null;
        const zeile =
            rec && f.paramsByKind ? (f.paramsByKind[rec.kind] || []).find((z) => z && z.id === "epoche") : null;
        if (!zeile) return ov;
        const kern = Object.values(AnazhRealm.GESETZ_KERNE)
            .map((n) => globalThis[n])
            .find((ns) => ns && ns.PRESETS && preset in ns.PRESETS && typeof ns.epocheAusJahr === "function");
        if (!kern)
            return AnazhRealm._kernPflichtBruch("epocheAusJahr (die Art " + rec.kind + " trägt den Regler epoche)");
        const jahr = this._trasseJahr([ort.x, ort.z, ort.x, ort.z]);
        if (!Number.isFinite(jahr)) return ov;
        // DER NERV DER ZEIT-ACHSE (platz2 9.12., Schlange B12): die Stufen des Kerns sind Knoten der EINEN Kurve über das Jahr
        // (samen-core `zeitAchse`) — fallen ihre Jahre, liest ein späteres Jahr eine frühere Stufe; die Achse SETZT hier den Regler
        // des Werks, also fragt sie hier (samen-core `zeitKnotenBruch`, Schwelle Δ > 0 a), still bis zum Bruch
        const SC = globalThis.__samenCore;
        const knick =
            SC && Array.isArray(kern.EPOCHE_GESETZ) ? SC.zeitKnotenBruch(kern.EPOCHE_GESETZ.map((E) => E.jahr)) : null;
        if (knick)
            this._bruchMelden(
                `ZEIT-ACHSE fällt: ${rec.kind} Stufe ${knick.i} im Jahr ${knick.jetzt} hinter ${knick.vorher} (Schwelle Δ > 0 a; Buch platz2 B12, samen-core zeitKnotenBruch)`
            );
        const schritt = zeile.step > 0 ? zeile.step : 0.01;
        return Object.assign({}, ov, { epoche: Math.round(kern.epocheAusJahr(jahr) / schritt) * schritt });
    }

    // Der Katalog der Wörter, gestuft (die frühere Stufe gewinnt; in einer Stufe das erste in Katalog-Reihenfolge, ein
    // Art- oder Studio-Wort mit zwei Arten fällt als mehrdeutig weg):
    //   (1) Bauplan-Namen, die Rezept-ids mit ihrem Träger, der Name hinter einem Art-Präfix (`baum_eiche` → „eiche", auch
    //       bei kaltem Buch);
    //   (2) die Namen der Werke: das Kopf-Wort des Rezept-`lab` und des Träger-Labels (vor „·"/„—": „Feuerstelle",
    //       „Ziehbrunnen", „Alemannisch", „Kristall-Geode") — nie ein Art-Wort aus (3) („Lyra-Tor" → „lyra", „tor"
    //       benennt die Art);
    //   (3) die Art-Wörter des Art-Gesetzes: der Präfix-Stamm („baum", „haus", „fahrzeug") und der Stamm des Spenders,
    //       der kein eigener Bauplan ist („fahrzeug_wagen" → „wagen") → das erste Werk der Art;
    //   (4) die Studio-Namen, deren Kompositum-Kopf ein Art-Wort ist („Fachwerkhaus" → das erste Haus).
    // Der Träger eines Rezepts ist das Ziel seines Teils im EINEN Stammbaum (`_stammbaum`, die Regel steht dort): Satz → Wort →
    // Knoten → Ziel → Stempel; ein zweiter Katalog entsteht nicht. Eine Art mit Werk-Verb (die Gattung, der Körper, der Klang)
    // hat keinen Bauplan — ihr Rezept ist sein eigenes Werk-Ziel (KI K2: vorher war „Wolf", „Lofi", „Mensch" kein Wort der
    // Welt). Gemerkt je Stammbaum, Buch und Bauplan-Zahl. { stufen: [Map Wort → Werk-Ziel] ×4, artVon: Werk-Ziel → Art, woerter }.
    _studioWortKatalog() {
        const bps = this.state.blueprints || {};
        const f = this._foundry;
        const recipes = f && f.recipes ? f.recipes : {};
        const ids = Object.keys(recipes);
        // der Stand der Baupläne (Namen, Rolle, Name im Katalog) ist der des Baums: ein neuer Baum, ein neuer Katalog
        const baum = this._stammbaum();
        const alt = this._wortKatalogMerker;
        if (alt && alt.baum === baum && alt.recipes === recipes && alt.nRez === ids.length) return alt;
        // ein Werk des Grunds ist kein Wort (`_werkDesGrunds`: der Ort setzt es) — weder sein Bauplan noch der Name hinter dem Präfix
        const namen = Object.keys(bps)
            .filter((n) => !this._werkDesGrunds(n, bps[n]))
            .sort();
        const KP = AnazhRealm.KIND_POLICY;
        const falte = AnazhRealm._wortFalten;
        // die Wörter eines Etiketts sind seine Nomen und Namen (groß geschrieben): „Dojo mit Pergola" gab der Welt das Wort
        // „mit" (ki.K5: jeder Satz mit „mit" nannte die Arena)
        const kopf = (label) =>
            String(label || "")
                .split(/\s[·—(]|\s-\s/)[0]
                .split(/[^A-Za-zÄÖÜäöüß]+/)
                .filter((x) => x.length >= 3 && x[0] !== x[0].toLowerCase())
                .map(falte);
        const istTor = (n) => !bps[n] || bps[n].role === "portal";
        // die Wörter der DSL sprechen die Quell-Sprache des Gesetzes (de), nie die Sprache des Spielers
        const label = (t) => (bps[t] ? AnazhRealm._etikettQuelle(bps[t]) : recipes[t] && recipes[t].lab);
        // der Träger je Rezept ist das Ziel seines Teils im EINEN Stammbaum (`_stammbaum` trägt die Regel)
        const traeger = {};
        const artVon = {};
        for (const id of ids) {
            const t = baum.teilVon.has(id) ? baum.teilVon.get(id).ziel : null;
            if (!t) continue;
            traeger[id] = t;
            if (!artVon[t]) artVon[t] = recipes[id].kind;
        }
        const stufen = [new Map(), new Map(), new Map(), new Map()];
        const setze = (s, wort, ziel) => {
            if (wort && ziel && !stufen[s].has(wort)) stufen[s].set(wort, ziel);
        };
        // Die sagbaren Wörter (Prompt und Absage): [Wort, Nennung] — Art- und Studio-Wörter zuerst, dann die Werke.
        const gross = (w) => w.charAt(0).toUpperCase() + w.slice(1);
        const nennWoerter = [];
        const werkWoerter = [];
        // (1)
        for (const n of namen) setze(0, n, n);
        for (const id of ids)
            if (traeger[id]) {
                setze(0, falte(id), traeger[id]);
                const lab = String(label(traeger[id]) || id).split(/\s[·—(]/)[0];
                werkWoerter.push([falte(id), lab]);
            }
        for (const k of Object.keys(KP)) {
            const px = KP[k].prefix;
            if (!px) continue;
            for (const n of namen)
                if (n.startsWith(px) && !istTor(n)) {
                    setze(0, n.slice(px.length), n);
                    if (!artVon[n]) artVon[n] = k;
                }
        }
        // (3) und (4): ein Wort, das zwei Arten benennt, fällt (Spender „tor_basis"/„haus_basis" → „basis"). Die Art-Wörter
        // stehen VOR den Namen der Werke fest: (2) nimmt keines davon (unten).
        const eindeutig = (s, paare) => {
            const arten = new Map();
            for (const [w, t] of paare) {
                if (!arten.has(w)) arten.set(w, new Set());
                arten.get(w).add(artVon[t]);
            }
            for (const [w, t] of paare)
                if (arten.get(w).size === 1 && !stufen[s].has(w)) {
                    setze(s, w, t);
                    nennWoerter.push([w, gross(w)]);
                }
        };
        const erstes = {};
        for (const id of ids) if (traeger[id] && !erstes[recipes[id].kind]) erstes[recipes[id].kind] = traeger[id];
        const artPaare = [];
        for (const k of Object.keys(KP)) {
            const px = KP[k].prefix;
            const ziel = erstes[k] || (px ? namen.find((n) => n.startsWith(px) && !istTor(n)) : null);
            if (!ziel) continue;
            if (px) artPaare.push([px.replace(/_+$/, ""), ziel]);
            const sp = KP[k].donor;
            if (typeof sp === "string" && !bps[sp]) artPaare.push([sp.split("_").pop(), ziel]);
        }
        eindeutig(2, artPaare);
        // (2) Ein Art-Wort benennt seine Art, nie das Werk, dessen Label es als Grundwort trägt: „Lyra-Tor" ist ein Tor —
        // „lyra" führt zu ihm, „tor" bleibt das erste Werk der Art (w4-tore-teile2: das Label nahm „tor" dem Drachentor,
        // der Satz „stell ein drachentor auf" verlor seine Absicht; gate:nervensystem S „Wort am Knoten vorbei").
        for (const id of ids) {
            const t = traeger[id];
            if (t) for (const w of [...kopf(recipes[id].lab), ...kopf(label(t))]) if (!stufen[2].has(w)) setze(1, w, t);
        }
        // (4) Ein Studio-Name, dessen Kopf (der letzte Teil des Kompositums) ein Art-Wort ist, ist ein Werk dieser Art:
        // „Fachwerkhaus" ist ein Haus. „Anatomie", „Porta", „Phytogenesis" benennen keine Art und bleiben stumm.
        const studioPaare = [];
        for (const wdef of Object.values(AnazhRealm.WORLD_REGISTRY))
            for (const w of kopf(wdef && wdef.label))
                for (const [art, ziel] of stufen[2])
                    if (w.length > art.length && w.endsWith(art)) studioPaare.push([w, ziel]);
        eindeutig(3, studioPaare);
        const woerter = [...nennWoerter, ...werkWoerter];
        this._wortKatalogMerker = { baum, recipes, nRez: ids.length, stufen, artVon, woerter };
        return this._wortKatalogMerker;
    }

    // Die lebenden Wörter, gruppiert je Art (KI-Prompt und die Absage eines unbekannten Worts): aus dem EINEN Wort-Katalog —
    // nie ein Wort, das die Welt nicht bauen kann. `nennen` = wie der Spieler sie liest („Fachwerkhaus", „Eiche"), sonst die
    // Wörter des Programms („fachwerkhaus", „eiche"). DIE KOMPAKTE FORM (ki.K5, 06.11.): der Vertrag trägt je Gruppe
    // `KI_WOERTER_JE_GRUPPE` Wörter und keinen Regler — die übrigen Wörter und die Regler, die ein Satz nennt, ruft `_kiAbruf` je
    // Satz ab. Bis ki.K5 trug diese Zeile jede Regler-
    // Zeile jeder Art (2 812 von 5 532 Token des Vertrags, `"id" min–max Name` Ziffer um Ziffer): qwen3:4b an 4 CPU-Kernen
    // rechnete je Token der Antwort 305 statt ~200 ms und kopierte die Zeilen als Rauschen in jedes Werk.
    _studioWordsForPrompt(nennen = false) {
        const { GRUPPE, listen } = this._studioWortListen(nennen);
        return Object.entries(listen)
            .map(([a, ws]) => `${GRUPPE[a]}: ${ws.join(", ")}${ws.ganz > ws.length ? " …" : ""}`)
            .join(" · ");
    }

    // Die gezeigten Wörter je Art (`nennen` 5, sonst `KI_WOERTER_JE_GRUPPE`): { GRUPPE, listen: {art: [wort …] (.ganz: alle)} }
    // — gelesen vom Vertrag (`_studioWordsForPrompt`) und vom Abruf (`_kiAbruf`: er nennt nur, was hier fehlt)
    _studioWortListen(nennen = false) {
        const { GRUPPE, gruppen: paare } = this._studioWortGruppen();
        const kappe = nennen ? 5 : AnazhRealm.KI_WOERTER_JE_GRUPPE;
        const listen = {};
        for (const a of Object.keys(GRUPPE)) {
            const alle = [...new Set((paare[a] || []).map(([w, nennung]) => (nennen ? nennung : w)))];
            if (alle.length) listen[a] = Object.assign(alle.slice(0, kappe), { ganz: alle.length });
        }
        return { GRUPPE, listen };
    }

    // EINE Regler-Zeile der Welt-KI: `id Name` und der Bereich, wenn er nicht 0–1 ist (der Vertrag nennt 0–1 als Regel).
    // Leser: der Abruf je Satz (`_kiAbruf`) und seine Linse (diag-praegung-welt K2 „prompt").
    _kiReglerZeile(d) {
        return `${d.id} ${d.lab}${d.min === 0 && d.max === 1 ? "" : ` ${d.min}–${d.max}`}`;
    }

    // DER ABRUF JE SATZ (ki.K5, 06.11.; Tool-Retrieval über die EINE Regler-Tafel PARAMS_BY_KIND): die Regler, die der Satz beim
    // NAMEN nennt — sein Name (`lab`, gefaltet wie jedes Wort der Welt: `_wortFalten`, Stämme -en/-e/-s/-er/-es/-em, Umlaut; ein
    // Teil genügt: „dach" → Dachneigung, „blüten" → Blüten-Zahl) oder genau seine id („turm"). Gesucht wird in den Arten, die der
    // Satz nennt (ein Wort des Katalogs, genau — `_studioBlueprintForWord(w, true)` —, oder der Kopf einer Gruppe: „musik");
    // nennt er keine, in den Arten ohne Ort (KIND_POLICY `werk` "praegung"), dann mit Stamm ≥ 6 („mach mich größer" → „groess",
    // die Gestalt des Spielers; in allen Arten hätte „höher springen" die Federrate des Wagens gerufen, mit Stamm 5 rief „färbe
    // den himmel" die Farbe der Musik: 2,4 s Prefill je Satz für eine falsche Zeile, ki.K5 07.11.). Leser: der Kontext der Welt-KI
    // (`zeile`, hinter dem Prompt-Cache: nur die genannten Zeilen kosten Prefill) und ihre Antwort-Form (`regler`: ein
    // Regler-Objekt trägt GENAU diese Schlüssel, ohne Treffer gibt es keines — „bau mir ein haus" kann keinen Regler mehr
    // schreiben). { regler: {art: [Zeile …]}, zeile } — `zeile` nennt dazu die Werk-Wörter des Satzes in der Form des Programms.
    _kiAbruf(satz) {
        const PBK = (this._foundry && this._foundry.paramsByKind) || {};
        const K = this._studioWortKatalog();
        const { GRUPPE } = this._studioWortGruppen();
        const ohneUmlaut = (w) => w.replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
        const woerter = (t) =>
            AnazhRealm._wortFalten(t)
                .split(/[^a-z]+/)
                .filter((w) => w.length >= 3);
        const stamm = (w) => [
            w,
            ...["en", "es", "em", "er", "e", "n", "s"].filter((s) => w.endsWith(s)).map((s) => w.slice(0, -s.length)),
        ];
        const artVon = (w) => {
            const z = this._studioBlueprintForWord(w, true);
            return z ? K.artVon[z] : null;
        };
        const kopf = {};
        for (const [art, lab] of Object.entries(GRUPPE)) kopf[ohneUmlaut(woerter(lab)[0] || "")] = art;
        // erst der Kopf einer Gruppe („tiere" sind die Tiere, nie das Tier-Tor, dessen Werk-Name „tier" ist), dann das Wort
        const genannt = new Set();
        const werkWort = new Set();
        const werkName = new Set();
        for (const w of woerter(satz)) {
            const gruppe = stamm(ohneUmlaut(w))
                .map((s) => kopf[s])
                .find(Boolean);
            const art = gruppe || artVon(w);
            if (!art || !GRUPPE[art]) continue;
            genannt.add(art);
            werkWort.add(w);
            if (!gruppe) werkName.add(w);
        }
        const ohneArt = !genannt.size;
        const eigen = woerter(satz)
            .filter((w) => !werkWort.has(w))
            .flatMap((w) => stamm(w).map(ohneUmlaut))
            .filter((s) => s.length >= (ohneArt ? 6 : 4));
        const genau = new Set(woerter(satz));
        // ein Teil des Namens („dach" in Dachneigung) oder ein gemeinsamer Anfang ≥ 6 (das Partizip: „verwitterte" ↔ Verwitterung)
        const anfang = (a, b) => {
            let i = 0;
            while (i < a.length && a[i] === b[i]) i++;
            return i;
        };
        const regler = {};
        const KP = AnazhRealm.KIND_POLICY;
        const arten = ohneArt ? Object.keys(GRUPPE).filter((a) => KP[a] && KP[a].werk === "praegung") : genannt;
        for (const art of arten)
            for (const d of Array.isArray(PBK[art]) ? PBK[art] : []) {
                const namen = String(d.lab)
                    .split(/[^A-Za-zÄÖÜäöüß]+/)
                    .filter(Boolean)
                    .map((n) => AnazhRealm._wortFalten(n));
                const trifft =
                    genau.has(AnazhRealm._wortFalten(d.id)) ||
                    namen.some(
                        (n) =>
                            genau.has(n) ||
                            (n.length >= 4 &&
                                eigen.some((s) => ohneUmlaut(n).includes(s) || anfang(s, ohneUmlaut(n)) >= 6))
                    );
                if (trifft) (regler[art] = regler[art] || []).push(d);
            }
        // die Werk-Namen des Satzes (Bauplan und Werk, nie ein Art-Wort: „tiere" meint die Wesen) in der Form des Programms
        // („holzhütte" → holzhuette), die der Vertrag nicht zeigt (er nennt
        // je Gruppe `KI_WOERTER_JE_GRUPPE`): ohne sie schrieb qwen3:4b für „eine kleine holzhütte" das erste Haus; ein gezeigtes
        // Wort zu wiederholen kostete den Satz ~0,5 s Prefill
        const sagbar = new Set(Object.values(this._studioWortGruppen().ziele).flat());
        const gezeigt = new Set(Object.values(this._studioWortListen().listen).flat());
        const werk = [
            ...new Set(
                [...werkName]
                    .map((w) =>
                        stamm(AnazhRealm._wortFalten(w))
                            .flatMap((x) => [x, x.replace(/aeu/g, "au").replace(/ae/g, "a")])
                            .find((x) => sagbar.has(x) && (K.stufen[0].has(x) || K.stufen[1].has(x)))
                    )
                    .filter((w) => w && !gezeigt.has(w))
            ),
        ];
        const zeile = Object.entries(regler)
            .map(([art, ds]) => `${GRUPPE[art]}: ${ds.map((d) => this._kiReglerZeile(d)).join("; ")}`)
            .join(" · ");
        return {
            regler,
            zeile: [
                werk.length && `Wörter des Satzes: ${werk.join(", ")}.`,
                zeile && `Regler, die der Satz nennt: ${zeile}.`,
            ]
                .filter(Boolean)
                .join("\n"),
        };
    }

    // EIN SATZ WIRD WELT (erleben.schoepfen.satz S1) — DIE EINE DEUTUNG eines Satzes des Spielers in die Op `spawn_studio`, ohne
    // fremdes LLM; das LLM steckt an derselben Tür ein (es liefert dieselbe Op, `_kiAbruf` reicht ihm die Regler). Die Grammatik
    // folgt den Profis (Scribblenauts, 5th Cell 2009/10: ein Objekt-Wörterbuch und ein getrenntes Adjektiv-Wörterbuch, jedes
    // Synonym zeigt auf EINEN Eintrag; Super Scribblenauts ≈ 10 000 neue Wörter, fast alle Adjektive): [Verb] [Zahl] Adjektiv*
    // Nomen [mit|ohne Teil …] [Ort]. Das Nomen löst über den EINEN Wort-Katalog (`_studioWortTreffer`); ein Adjektiv über
    // `SATZ_EIGENSCHAFT` (Wort → Regler-id → Anteil des Bereichs) auf die Zeilen der Art (PARAMS_BY_KIND) — was die Art nicht
    // trägt, steht beim Namen in `ungedeutet`; ein Teil („mit Turm“, „mit steilem Dach“) über die Namen der Regler selbst (jedes
    // neue Studio bringt seine Teil-Wörter mit); ein Ort über `SATZ_GRAMMATIK.wasser`, „hier“ oder ein Werk der Welt („am
    // Brunnen“ → `near_werk`). Band: der Korpus `SATZ_KORPUS` (Karte S1: gültig ≥ 95 %, Absicht ≥ 85 %).
    // Rückgabe: null (kein Werk-Satz: eine Frage, ohne Verb mit fremden Wörtern, ohne Nomen) · { verneint } (Negativ-Sätze tun
    // nichts) · { offen: "werk"|"ort", absage } · { program, describe, zusatz, ungedeutet, deutung }.
    _satzDeutung(satz) {
        const roh = String(satz == null ? "" : satz).trim();
        if (!roh || /\?\s*$/.test(roh)) return null;
        const G = AnazhRealm.SATZ_GRAMMATIK;
        const E = AnazhRealm.SATZ_EIGENSCHAFT;
        const falte = AnazhRealm._wortFalten;
        const ohneUmlaut = (w) => w.replace(/aeu/g, "au").replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
        const staemme = (w) => [
            w,
            ...G.endung.filter((s) => w.length > s.length + 2 && w.endsWith(s)).map((s) => w.slice(0, -s.length)),
        ];
        const eigenschaft = (w) => {
            for (const s of staemme(w)) if (Object.hasOwn(E, s)) return { wort: s, vek: E[s] };
            return null;
        };
        const werkWort = (w) => {
            for (const s of staemme(w)) {
                const t = this._studioWortTreffer(s, true);
                if (t) return { t, wort: s };
            }
            const t = this._studioWortTreffer(w);
            return t ? { t, wort: w } : null;
        };
        const toks = roh
            .replace(/(\d)[.'’ ](?=\d{3}(?!\d))/g, "$1") // „1.000 Einwohner“: der Punkt der Tausender trennt kein Wort
            .split(/[\s,.;:!]+/)
            .filter(Boolean)
            .map((r) => ({ roh: r, w: falte(r) }));
        let i = 0;
        while (i < toks.length && G.fuell.has(toks[i].w)) i++;
        // DIE REISE (Verb der Reise, `SATZ_GRAMMATIK.reise`): derselbe Satz, ein anderes Ziel — ein Ort der Welt mit Eigenschaft
        if (i < toks.length && G.reise.verb.test(toks[i].w)) return this._satzReise(toks, i + 1, staemme);
        let verb = false;
        if (i < toks.length && G.verb.test(toks[i].w)) [verb, i] = [true, i + 1];
        else if (i + 1 < toks.length && toks[i].w === "ich" && G.wunsch.test(toks[i + 1].w)) [verb, i] = [true, i + 2];
        let verneint = null;
        // DIE GLIEDER DER REIHUNG („ein paar Birken und ein Fachwerkhaus“): „und“ zwischen Nominal-Phrasen öffnet ein Glied mit
        // eigener Zahl und eigenen Wörtern (`np`: Adjektive, Nomen); `eigen`: das Glied trägt Artikel oder Zahl (sonst erbt es die Zahl)
        const glieder = [{ n: null, eigen: false, np: [] }];
        let gl = glieder[0];
        const teile = []; // { modus: mit|ohne, adj: [tok], nomen: tok, gl: das Glied }
        let ort = null; // { op, wort?, roh }
        let ortOffen = null;
        let modus = "np";
        let ortPraep = null;
        const unbekannt = [];
        for (; i < toks.length; i++) {
            const t = toks[i];
            const w = t.w;
            if (G.verneinung.has(w) || /^kein(e[nmrs]?)?$/.test(w)) {
                verneint = verneint || t.roh;
                continue;
            }
            if (modus === "ort" && G.hier.has(w)) {
                ort = { op: ["at_player_forward", 6], wo: ["chat.satz.vor-dir"] };
                modus = "np";
                continue;
            }
            if (w === "und") {
                if (modus === "np" && gl.np.length) glieder.push((gl = { n: null, eigen: false, np: [] }));
                continue;
            }
            if (G.fuell.has(w)) continue;
            if (G.sehr.has(w)) {
                if (toks[i + 1]) toks[i + 1].sehr = true;
                continue;
            }
            if (w === "mit" || w === "ohne") {
                teile.push({ modus: w, adj: [], nomen: null, gl });
                modus = "teil";
                continue;
            }
            if (G.praep.has(w)) {
                modus = "ort";
                ortPraep = t;
                continue;
            }
            if (modus === "ort") {
                if (G.artikel.has(w) || G.ortFuell.has(w) || Object.hasOwn(G.zahl, w)) continue;
                if (eigenschaft(w)) {
                    unbekannt.push(t.roh); // ein Adjektiv des Orts („am alten Brunnen“) prägt das Werk nicht — beim Namen
                    continue;
                }
                const phrase = toks
                    .slice(toks.indexOf(ortPraep), i + 1)
                    .map((x) => x.roh)
                    .join(" ");
                if (staemme(w).some((s) => G.wasser.has(s)))
                    ort = { op: ["near_water", 80], wo: ["chat.satz.am-wasser"] };
                else {
                    const h = werkWort(w);
                    if (h) ort = { op: ["near_werk", h.wort, 80], wo: phrase };
                    else ortOffen = phrase;
                }
                modus = "np";
                continue;
            }
            if (modus === "teil") {
                const tl = teile[teile.length - 1];
                if (G.artikel.has(w) || Object.hasOwn(G.zahl, w)) continue;
                if (eigenschaft(w)) tl.adj.push(t);
                else if (tl.nomen) teile.push({ modus: tl.modus, adj: [], nomen: t, gl: tl.gl });
                else tl.nomen = t;
                continue;
            }
            if (w === "ein" && toks[i + 1] && toks[i + 1].w === "paar") {
                if (gl.n == null) gl.n = 3;
                gl.eigen = true;
                i++;
                continue;
            }
            if (Object.hasOwn(G.zahl, w) || /^\d+$/.test(w)) {
                if (gl.n == null) gl.n = Object.hasOwn(G.zahl, w) ? G.zahl[w] : Number(w);
                gl.eigen = true;
                continue;
            }
            if (G.artikel.has(w)) {
                gl.eigen = true;
                continue;
            }
            if (G.hier.has(w)) {
                ort = ort || { op: ["at_player_forward", 6], wo: ["chat.satz.vor-dir"] };
                continue;
            }
            gl.np.push(t);
        }
        // DAS NOMEN: das Wort des Katalogs; ein Hain/Wald ist einer seiner Art (ohne Art: der Präfix-Stamm des Art-Gesetzes)
        const nomen = [];
        for (const g of glieder) {
            Object.assign(g, { nomen: [], adj: [], hain: false, teile: [] });
            for (const t of g.np) {
                const e = eigenschaft(t.w);
                const h = e ? null : werkWort(t.w);
                if (e) g.adj.push(Object.assign(t, { e }));
                else if (h) g.nomen.push(Object.assign(t, { h }));
                else {
                    const m = /^(.*?)(hain|wald|gruppe|waeldchen)$/.exec(t.w);
                    const stamm = m ? m[1] || AnazhRealm.KIND_POLICY.tree.prefix.replace(/_+$/, "") : null;
                    const hs = stamm ? werkWort(stamm) : null;
                    if (hs) {
                        g.hain = true;
                        g.nomen.push(Object.assign(t, { h: hs }));
                    } else unbekannt.push(t.roh);
                }
            }
            nomen.push(...g.nomen);
        }
        // ein Glied ohne Werk („große und alte Eichen“) gibt Adjektive, Zahl und Teile an das nächste (am Ende an das vorige);
        // ein Glied ohne Artikel und Zahl erbt die Zahl des vorigen („ein paar Birken und Eichen“: je drei)
        for (let k = glieder.length - 1; k >= 0 && glieder.length > 1; k--) {
            const g = glieder[k];
            if (g.nomen.length) continue;
            const ziel = glieder[k + 1] || glieder[k - 1];
            ziel.adj.unshift(...g.adj);
            if (ziel.n == null) ziel.n = g.n;
            ziel.eigen = ziel.eigen || g.eigen;
            for (const tl of teile) if (tl.gl === g) tl.gl = ziel;
            glieder.splice(k, 1);
        }
        for (let k = 1; k < glieder.length; k++)
            if (glieder[k].n == null && !glieder[k].eigen) glieder[k].n = glieder[k - 1].n;
        for (const tl of teile) tl.gl.teile.push(tl);
        if (!verb && unbekannt.length) return null; // ohne Verb ist ein Satz mit fremden Wörtern Gespräch, kein Werk
        if (!nomen.length) {
            if (verneint && verb) return { verneint };
            if (!verb || !unbekannt.length) return null;
            const wort = unbekannt[unbekannt.length - 1];
            const kennt = this._studioWordsForPrompt(true);
            return {
                offen: "werk",
                wort,
                absage: kennt ? ["studio.absage.wort", { wort, kennt }] : ["studio.absage.buch", { wort }],
            };
        }
        if (verneint) return { verneint };
        if (ortOffen) return { offen: "ort", wort: ortOffen, absage: ["chat.satz.ort-unbekannt", { ort: ortOffen }] };
        const K = this._studioWortKatalog();
        // DAS WERK EINES GLIEDS: je Glied derselbe Weg zum EINEN Stempel (spawn_studio → _studioStampFor); das zweite Glied steht
        // ohne genannten Ort in der Reihe unten (nebeneinander, die Seite des Ort-Ops) — alle im Blick
        const werkDes = (g) => {
            const adj = g.adj;
            const teile = g.teile;
            const nomen = g.nomen;
            // der Kopf: das genaueste Werk (die kleinste Stufe: „gotisches Haus“ → das gotische), bei Gleichstand das erste; ein Werk
            // einer anderen Art oder ein zweites derselben Stufe trägt ein Satz nicht — beim Namen
            let kopf = nomen[0];
            for (const t of nomen) if (t.h.t.stufe < kopf.h.t.stufe) kopf = t;
            const art = K.artVon[kopf.h.t.ziel];
            for (const t of nomen)
                if (t !== kopf && !(K.artVon[t.h.t.ziel] === art && t.h.t.stufe >= 2 && kopf.h.t.stufe < t.h.t.stufe))
                    unbekannt.push(t.roh);
            // ein Adjektiv, das ein Werk derselben Art nennt („modernes Haus“), wählt das Werk, wenn das Nomen nur die Art nennt
            for (const t of adj.slice()) {
                const h = kopf.h.t.stufe >= 2 ? this._studioWortTreffer(t.e.wort, true) : null;
                if (h && h.stufe < 2 && K.artVon[h.ziel] === art) {
                    kopf = Object.assign({}, kopf, { h: { t: h, wort: t.e.wort } });
                    adj.splice(adj.indexOf(t), 1);
                }
            }
            const name = kopf.h.t.ziel;
            const PBK = (this._foundry && this._foundry.paramsByKind) || {};
            const zeilen = Array.isArray(PBK[art]) ? PBK[art] : [];
            const ov = {};
            const gepraegt = [];
            const wert = (d, f) => {
                const v = d.min + Math.max(0, Math.min(1, f)) * (d.max - d.min);
                const s = d.step > 0 ? d.step : 0.01;
                return Number((Math.round(v / s) * s).toFixed(4));
            };
            const zahl = (v) => String(v).replace(".", ",");
            // ein Adjektiv prägt die Regler seiner Art (im Teil nur die Regler des Teils); „sehr“ schiebt den Anteil an den Rand
            const praege = (t, nur) => {
                const treffer = [];
                for (const [id, f0] of Object.entries(t.e.vek)) {
                    const d = zeilen.find((z) => z && z.id === id && (!nur || nur.includes(z)));
                    if (!d) continue;
                    const f = t.sehr ? (f0 >= 0.5 ? (1 + f0) / 2 : f0 / 2) : f0;
                    ov[id] = wert(d, f);
                    treffer.push(`${d.lab} ${zahl(ov[id])}`);
                }
                if (treffer.length) gepraegt.push(`„${t.roh}“ → ${treffer.join(", ")}`);
                else unbekannt.push(t.roh);
            };
            for (const t of adj) praege(t, null);
            // DER TEIL: sein Wort ist ein Name eines Reglers der Art (genau: „Turm“, „Balkon“, „Stelzen“; als Anfang ≥ 4: „Dach“ →
            // Dachneigung, Dachform …). Genau EIN Regler ohne Adjektiv ist ein Merkmal: „mit“ setzt ihn auf 1 (höchstens sein
            // Rand), „ohne“ auf seinen Boden; Adjektive prägen nur die Regler des Teils.
            const namen = (d) =>
                String(d.lab)
                    .split(/[^A-Za-zÄÖÜäöüß]+/)
                    .filter(Boolean)
                    .map((x) => ohneUmlaut(falte(x)));
            for (const tl of teile) {
                if (!tl.nomen) {
                    for (const t of tl.adj) unbekannt.push(t.roh);
                    continue;
                }
                const st = staemme(tl.nomen.w).map(ohneUmlaut);
                const genau = zeilen.filter((d) => namen(d).some((x) => st.includes(x)));
                const anfang = genau.length
                    ? genau
                    : zeilen.filter((d) => namen(d).some((x) => st.some((s) => s.length >= 4 && x.startsWith(s))));
                if (!anfang.length) {
                    unbekannt.push(...tl.adj.map((t) => t.roh), tl.nomen.roh);
                    continue;
                }
                if (tl.adj.length && tl.modus === "mit") {
                    for (const t of tl.adj) praege(Object.assign(t, { e: eigenschaft(t.w) }), anfang);
                    continue;
                }
                if (anfang.length !== 1) {
                    unbekannt.push(tl.nomen.roh);
                    continue;
                }
                const d = anfang[0];
                ov[d.id] = tl.modus === "mit" ? Math.min(d.max, Math.max(d.min, 1)) : d.min;
                gepraegt.push(`„${tl.modus} ${tl.nomen.roh}“ → ${d.lab} ${zahl(ov[d.id])}`);
            }
            let n = g.n;
            if (n == null || (g.hain && n === 1)) n = g.hain ? 6 : 1;
            n = Math.max(1, Math.min(24, Math.round(n)));
            // die Reichweite eines Glieds aus demselben Abstand, mit dem spawn_studio streut (abstand·√n) plus halber Leib
            const abst = this._studioSpawnAbstand(name);
            const natur = this._istNatur({ type: name });
            const pos = ort ? ort.op : ["at_player_forward", 10];
            const seed = this._bauSame("studio:" + name);
            const label = this._werkLabel(name);
            const program = ["spawn_studio", kopf.h.wort, pos, n, seed];
            if (Object.keys(ov).length) program.push(ov);
            return {
                program,
                gepraegt,
                label,
                describe: [
                    natur ? "chat.satz.studio-gewachsen" : "chat.satz.studio-gebaut",
                    { n: String(n), was: label, wo: ort ? ort.wo : ["chat.satz.vor-dir"] },
                ],
                deutung: { ziel: name, n, ort: pos[0], ov },
                natur,
                reich: (n > 1 ? abst * Math.sqrt(n) : 0) + abst / 2,
            };
        };
        // DIE REIHUNG wird EIN Programm: ein Glied ist sein spawn_studio, mehrere Glieder ein chain derselben Stempel
        const werke = glieder.map(werkDes);
        // DIE REIHE ohne genannten Ort: die Glieder stehen NEBENEINANDER in der Folge des Satzes (das erste links), jedes
        // so breit wie seine Reichweite, so steht kein Werk im anderen und keins hinter dem anderen; die Reihe rückt so weit
        // vor, dass sie in ±35° des Blicks passt (tan 35° = 0,70), nie näher als 10 m
        if (!ort && werke.length > 1) {
            const breit = werke.reduce((s, w) => s + 2 * w.reich, 0);
            const weit = Math.min(50, Math.max(10, Math.round((breit / 2 / 0.7) * 10) / 10));
            let links = -breit / 2;
            for (const w of werke) {
                const seit = Math.round((links + w.reich) * 10) / 10;
                links += 2 * w.reich;
                w.program[2] = ["at_player_forward", weit, seit];
            }
        }
        const program = werke.length === 1 ? werke[0].program : ["chain", ...werke.map((w) => w.program)];
        const riss = AnazhRealm._satzReiheHaelt(glieder.length, program);
        if (riss)
            this._bruchMelden(
                `SATZ: die Reihung trägt nicht jedes Glied — ${riss} · Täter: stamm/studio-wort.js (_satzDeutung, die Reihung)`
            );
        const zusatz = werke.slice(1).map((w) => w.describe);
        const gepraegt = werke.flatMap((w) => w.gepraegt);
        if (gepraegt.length) zusatz.push(["chat.satz.gepraegt", { liste: gepraegt.join(" · ") }]);
        if (unbekannt.length)
            zusatz.push([
                "chat.satz.ungedeutet",
                { woerter: unbekannt.map((w) => `„${w}“`).join(", "), was: werke.map((w) => w.label).join(", ") },
            ]);
        const aus = { program, describe: werke[0].describe, zusatz, ungedeutet: unbekannt, deutung: werke[0].deutung };
        if (werke.length > 1) aus.reihe = werke.map((w) => w.deutung);
        return aus;
    }

    // DER REISE-SATZ (erleben.schoepfen.satz, Fund OMEN 5.12.: „reise zur nächsten Stadt ab 300 Häusern“): nach dem Verb der Reise
    // das Ziel als PRÄDIKAT über die Orte des Siedlungs-Felds — die Art (`SATZ_GRAMMATIK.reise.art` → die Klasse `ORT_ART`), eine
    // Grenze („ab|über|mindestens N“, „unter|weniger als|höchstens N“, je Häuser oder Einwohner), „am Wasser“ (die Wörter des
    // Wassers), „mit Markt“, „größte“ (sonst die nächste). Die Suche nach Gesetz ist `_ortSuchen` (feld-dsl), der Akt der Konsole
    // `_reiseZumOrt` (feld-leben) — die Deutung kennt keine Welt. Ein Satz ohne Prädikat ist keine Reise zu einem Ort (null: „reise
    // heim“, „reise 47 8“ gehen an ihre Befehle); ein Wort, das kein Prädikat trägt, steht beim Namen ungedeutet.
    // Rückgabe null | { reise: { art, ab, unter, wasser, markt, groesste }, zusatz, ungedeutet }.
    _satzReise(toks, i, staemme) {
        const G = AnazhRealm.SATZ_GRAMMATIK;
        const R = G.reise;
        const p = { art: null, ab: null, unter: null, wasser: false, markt: false, groesste: false };
        const fremd = [];
        let vergleich = null; // ab | unter — wartet auf seine Zahl
        let streng = false;
        let traegt = false;
        const zahlVon = (w) =>
            /^\d+$/.test(w)
                ? Number(w)
                : Object.hasOwn(R.zahl, w)
                  ? R.zahl[w]
                  : Object.hasOwn(G.zahl, w)
                    ? G.zahl[w]
                    : null;
        for (; i < toks.length; i++) {
            const { w, roh } = toks[i];
            const st = staemme(w);
            if (R.ab.has(w) || R.unter.has(w)) {
                vergleich = R.ab.has(w) ? "ab" : "unter";
                streng = R.streng.has(w);
                if (toks[i + 1] && toks[i + 1].w === "als") i++;
                continue;
            }
            const n = zahlVon(w);
            const einheit = toks[i + 1] ? R.einheit.find(([, re]) => re.test(toks[i + 1].w)) : null;
            // eine Zahl ist eine Grenze mit ihrem Vergleich oder ihrer Einheit („ab 300“, „300 Häuser“) — ein Artikel („einem“) ist keine
            if (
                n != null &&
                (vergleich || einheit) &&
                !(G.artikel.has(w) || (!vergleich && !/^\d/.test(w) && n === 1))
            ) {
                const art = einheit ? einheit[0] : "haus";
                const v = vergleich || "ab";
                // „mehr als 200“: die Häuser sind ganze — 201; die Einwohner zählt die Suche in Häusern (`haushalt`)
                p[v] = { n: streng && art === "haus" ? n + (v === "ab" ? 1 : -1) : n, einheit: art };
                [vergleich, streng, traegt] = [null, false, true];
                if (einheit) i++;
                continue;
            }
            if (st.some((s) => G.wasser.has(s))) {
                [p.wasser, traegt] = [true, true];
                continue;
            }
            if (R.groesst.test(w)) {
                [p.groesste, traegt] = [true, true];
                continue;
            }
            const art = st.map((s) => R.art[s]).find(Boolean);
            if (art) {
                // „mit Markt“: der Markt ist ein Teil des Orts, keine Art — die Klasse des Markts (Christaller M) als Grenze
                if (art === "markt" && toks[i - 1] && toks[i - 1].w === "mit") p.markt = true;
                else p.art = p.art || art;
                traegt = true;
                continue;
            }
            if (R.fuell.test(w) || G.fuell.has(w) || G.hier.has(w) || G.artikel.has(w) || G.praep.has(w)) continue;
            if (w === "mit" || w === "und" || Object.hasOwn(G.zahl, w)) continue;
            fremd.push(roh);
        }
        if (!traegt) return null;
        const zusatz = fremd.length
            ? [["chat.reise.ungedeutet", { woerter: fremd.map((w) => `„${w}“`).join(", ") }]]
            : [];
        return { reise: p, zusatz, ungedeutet: fremd };
    }

    // Die lebenden Wörter je benannter Art aus dem EINEN Wort-Katalog: { GRUPPE: {art: Name}, gruppen: {art: [[wort, nennung], …]} }
    // — der Prompt nennt sie, die Antwort-Form der Welt-KI (`_kiAntwortSchema`) erlaubt GENAU sie, je Art mit ihren Reglern.
    _studioWortGruppen() {
        const K = this._studioWortKatalog();
        // die Gruppen sind die Bereiche des EINEN Stammbaums (`_stammbaum`): je Art der Name, den ihr Gesetzbuch ihr gibt (B8) —
        // der Wirt nennt keine Art, auch das neunte Buch steht unter seinem eigenen Namen im Prompt (studios.K5; bis 30.10.
        // trug der Wirt hier eine Hand-Liste von zwölf Arten-Namen neben den Büchern)
        const GRUPPE = {};
        for (const w of this._stammbaum().wurzeln)
            for (const b of w.kinder) if (b.art && b.lab && !GRUPPE[b.art]) GRUPPE[b.art] = b.lab;
        const gruppen = {};
        for (const [w, nennung] of K.woerter) {
            const ziel = this._studioBlueprintForWord(w);
            const art = ziel && K.artVon[ziel];
            if (GRUPPE[art]) (gruppen[art] = gruppen[art] || []).push([w, nennung]);
        }
        // `ziele`: JEDES Wort, das der Katalog genau auflöst (alle Stufen, die frühere gewinnt — „hirsch" ist sagbar über
        // das Werk), je Art seines Werk-Ziels
        const ziele = {};
        const gesehen = new Set();
        for (const stufe of K.stufen)
            for (const [w, ziel] of stufe) {
                if (gesehen.has(w)) continue;
                gesehen.add(w);
                const art = K.artVon[ziel];
                if (GRUPPE[art]) (ziele[art] = ziele[art] || []).push(w);
            }
        return { GRUPPE, gruppen, ziele };
    }

    // Das Werk-Verb eines Werk-Ziels (`_studioBlueprintForWord`): "wesen" · "praegung" (KIND_POLICY `werk` der Art eines
    // Rezepts ohne Bauplan) oder null — ein Bauplan wird gebaut oder wächst.
    _studioWerkVerb(name) {
        if (this.state.blueprints && this.state.blueprints[name]) return null;
        const rec = this._foundry && this._foundry.recipes ? this._foundry.recipes[name] : null;
        const pol = rec && AnazhRealm.KIND_POLICY[rec.kind];
        return (pol && pol.werk) || null;
    }

    // Der Pflanz-Abstand je Bauplan: Bäume/Stein eng (ein Hain), Häuser/Tore/Fahrzeuge
    // mit Luft (Kind aus dem Rezeptbuch über das Preset).
    _studioSpawnAbstand(name) {
        const f = this._foundry;
        // der EINE Entry-Resolver (studioGestalt eingeschlossen: die Ausstattung löst über ihren Bauplan auf)
        const preset = this._foundryPresetForEntry({ type: name });
        const rec = preset && f && f.recipes ? f.recipes[preset] : null;
        const kind = rec ? rec.kind : name.startsWith("baum_") ? "tree" : null;
        if (kind === "haus" || kind === "gate" || kind === "vehicle") return 9;
        if (kind === "ausstattung") return 4;
        return 2.5;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_studio_wort]);

// ===== ATLAS · Studio/wort — Außen-Konstanten =====
// Die Faltung eines Worts für den Wort-Katalog (`_studioWortKatalog`): klein, Umlaute ausgeschrieben, ß → ss, Leer- und
// Bindestriche → „_" (die Form der Bauplan-Namen und Rezept-ids).
AnazhRealm._wortFalten = function (wort) {
    return String(wort == null ? "" : wort)
        .trim()
        .toLowerCase()
        .replace(/ä/g, "ae")
        .replace(/ö/g, "oe")
        .replace(/ü/g, "ue")
        .replace(/ß/g, "ss")
        .replace(/[\s-]+/g, "_");
};

// DIE GRAMMATIK DES WERK-SATZES (`_satzDeutung`, erleben.schoepfen.satz S1): je Wortklasse EINE Menge gefalteter Wörter
// (`_wortFalten`). Das Verb eröffnet den Satz (nie „baum“: die Endung ist Teil der Regel), ein Wunsch („ich möchte“) ebenso;
// ohne Verb trägt ein Satz nur Wörter dieser Tafeln und des Katalogs, sonst ist er Gespräch.
AnazhRealm.SATZ_GRAMMATIK = Object.freeze({
    verb: /^(?:(?:pflanz|setz|bau|stell|erschaff|schaff|mach|wachs|leg|erricht|zauber|erzeug|platzier)(?:e|en|t|st)?|gib|lass|lasse)$/,
    wunsch: /^(?:will|moechte|moecht|haette|haett|wuensche|brauche)$/,
    fuell: new Set(
        "bitte mir uns doch mal noch auch gern gerne jetzt dazu hin wachsen entstehen stehen erscheinen lassen bauen pflanzen setzen haben hinstellen aufstellen".split(
            " "
        )
    ),
    sehr: new Set(["sehr", "ganz", "richtig", "besonders", "extrem", "riesen"]),
    verneinung: new Set(["nicht", "nie", "niemals"]),
    praep: new Set("am an ans beim bei neben vor hinter zum zur ins im in auf unter nahe nah gegenueber".split(" ")),
    artikel: new Set("der die das den dem des einem einer eines mein meine meinem meiner meinen".split(" ")),
    ortFuell: new Set(["naehe", "rand", "seite", "mitte", "ende"]),
    hier: new Set(["hier", "da", "mir", "mich", "dir", "uns"]),
    wasser: new Set("wasser fluss see ufer bach meer teich strand kueste weiher tuempel flussufer seeufer".split(" ")),
    zahl: Object.freeze({
        ...{ ein: 1, eine: 1, einen: 1, einem: 1, eines: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, sechs: 6, sieben: 7 },
        ...{ acht: 8, neun: 9, zehn: 10, elf: 11, zwoelf: 12, einige: 5, mehrere: 4, viele: 8, dutzend: 12 },
    }),
    endung: Object.freeze(["ern", "en", "em", "er", "es", "e", "n", "s"]),
    // DER REISE-SATZ (`_satzReise`): das Verb der Reise, die Vergleiche einer Grenze, ihre Einheiten (die Einwohner zählt die
    // Suche in Häusern), die Wörter der Art eines Orts (Stamm → Klasse der Tafel `ORT_ART`, feld-dsl) und der Superlativ
    reise: Object.freeze({
        verb: /^(?:reise|reis|geh|gehe|fahr|fahre|flieg|fliege|bring|bringe|fuehr|fuehre|teleportier|teleportiere|spring|springe|zeig|zeige)$/,
        ab: new Set(["ab", "ueber", "mindestens", "mehr", "groesser", "wenigstens"]),
        unter: new Set(["unter", "weniger", "hoechstens", "bis", "kleiner", "maximal"]),
        streng: new Set(["ueber", "mehr", "groesser", "unter", "weniger", "kleiner"]),
        einheit: Object.freeze([
            ["haus", /^(?:haus|haeuser|haeusern|hof|hoefe|hoefen|gebaeude|gebaeuden)$/],
            ["einwohner", /^(?:einwohner|einwohnern|einwohnerinnen|menschen|leute|leuten|seelen|bewohner|bewohnern)$/],
        ]),
        zahl: Object.freeze({ hundert: 100, tausend: 1000, zweihundert: 200, dreihundert: 300, fuenfhundert: 500 }),
        groesst: /^(?:groesst|meist|volkreichst)/,
        art: Object.freeze({
            ...{ dorf: "dorf", doerf: "dorf", doerfchen: "dorf", weiler: "dorf", markt: "markt", marktort: "markt" },
            ...{ marktflecken: "markt", flecken: "markt", marktplatz: "markt", stadt: "stadt", staedt: "stadt" },
            ...{ staedtchen: "stadt", landstadt: "stadt", kleinstadt: "kleinstadt", mittelstadt: "mittelstadt" },
            ...{ grossstadt: "grossstadt", ort: "ort", ortschaft: "ort", siedlung: "ort" },
        }),
        fuell: /^(?:naechst|naeh|naehst|zu|nach|bis|irgend|dort|dorthin|hin|mich|uns|weg)/,
    }),
});

// DAS ADJEKTIV-WÖRTERBUCH (Scribblenauts' getrenntes Adjektiv-Wörterbuch): je Wort (gefaltet, Stamm) ein Vektor Regler-id →
// Anteil ihres Bereichs (0 = min, 1 = max; ein starkes Wort nahe am Rand, „sehr“ schiebt weiter). Die Art des Werks wählt die
// Zeilen, die sie trägt (PARAMS_BY_KIND) — ein Wort ohne Zeile der Art steht beim Namen ungedeutet, nie still. „groß“ bei einem
// Baum heißt stämmig: McMahon 1973, H = k·D^(2/3) — der große Baum ist relativ dicker (Schlankheit k 13 → 22 im Kern).
AnazhRealm.SATZ_EIGENSCHAFT = (() => {
    const E = {
        alt: { flare: 0.9, slim: 0.2, apical: 0.25, weather: 0.85, verwitterung: 0.8, age: 0.85, epoche: 0.4 },
        uralt: { flare: 1, slim: 0.05, apical: 0.1, weather: 1, verwitterung: 1, age: 1, epoche: 0.1 },
        knorrig: { flare: 1, slim: 0.1, apical: 0.1, trop: 0.7 },
        jung: { flare: 0.05, slim: 0.85, apical: 0.7, age: 0.1, weather: 0, verwitterung: 0 },
        neu: { weather: 0, verwitterung: 0, ruin: 0, epoche: 1 },
        modern: { epoche: 1 },
        historisch: { epoche: 0.4 },
        verwittert: { weather: 1, verwitterung: 1 },
        morsch: { verwitterung: 1, weather: 0.9 },
        verfallen: { ruin: 0.9, weather: 0.9, verwitterung: 1 },
        schlank: { slim: 0.95, aspect: 0.95, mass: 0.1, build: 0.1 },
        duenn: { slim: 0.9, mass: 0.05, build: 0.1, bladeW: 0.1 },
        maechtig: { slim: 0.1, flare: 0.85, mass: 0.85, size: 0.9, W: 0.9 },
        dick: { slim: 0.1, mass: 0.9, build: 0.9, flare: 0.7 },
        massiv: { mass: 0.95, slim: 0.1 },
        breit: { W: 0.95, spur: 0.9, slim: 0.2 },
        dicht: { leafD: 0.95, density: 0.95, petalRich: 0.9 },
        buschig: { leafD: 0.9, apical: 0.2, crownBase: 0.1 },
        ueppig: { leafD: 1, density: 1, petalRich: 1, bloomCount: 0.9, fuelle: 0.9 },
        belaubt: { leafD: 0.9 },
        kahl: { leafD: 0.05, density: 0.05 },
        licht: { leafD: 0.25, density: 0.3 },
        haengend: { trop: 1 },
        aufrecht: { trop: 0, apical: 0.8 },
        hoch: { storeys: 0.3, crownBase: 0.85, slim: 0.8, height: 0.9, fahrhoehe: 0.9, dach: 0.9, bladeLen: 0.9 },
        niedrig: { storeys: 0, crownBase: 0.1, height: 0.1, fahrhoehe: 0.1, dach: 0.1, bladeLen: 0.15 },
        flach: { pitchDeg: 0.05, storeys: 0, dach: 0.05, fahrhoehe: 0.1 },
        gross: {
            ...{ W: 0.85, D: 0.85, storeys: 0.2, size: 0.85, height: 0.85, groesse: 0.9, radstand: 0.8, radR: 0.85 },
            ...{ headR: 0.85, bladeLen: 0.85, flare: 0.7, slim: 0.3 },
        },
        riesig: {
            ...{ W: 1, D: 1, storeys: 0.4, size: 1, height: 1, groesse: 1, radstand: 1, radR: 1, headR: 1 },
            ...{ flare: 0.9, slim: 0.15 },
        },
        klein: {
            ...{ W: 0.1, D: 0.1, storeys: 0, size: 0.1, height: 0.15, groesse: 0.1, radstand: 0.15, radR: 0.2 },
            ...{ headR: 0.15, bladeLen: 0.2, flare: 0.1, slim: 0.7 },
        },
        winzig: { W: 0, D: 0, storeys: 0, size: 0, height: 0, groesse: 0, radstand: 0, radR: 0, headR: 0, flare: 0 },
        lang: {
            radstand: 0.95,
            D: 0.9,
            kabineLaenge: 0.9,
            hairLen: 0.9,
            bladeLen: 0.9,
            klinge: 0.9,
            neck: 0.9,
            leg: 0.8,
        },
        kurz: { radstand: 0.05, D: 0.1, kabineLaenge: 0.1, hairLen: 0.1, bladeLen: 0.1, klinge: 0.1, neck: 0.1 },
        steil: { pitchDeg: 0.95, rise: 0.9 },
        spitz: { pitchDeg: 0.9, k: 0.95, apical: 0.9 },
        rund: { roofCurve: 0.9, k: 0 },
        geschwungen: { roofCurve: 1, bend: 0.7, wave: 0.8 },
        golden: { metal: 1, hue: 0.12 },
        metallisch: { metal: 0.95 },
        leuchtend: { glow: 0.95, energy: 0.8 },
        rot: { hue: 0 },
        gruen: { hue: 0.33 },
        blau: { hue: 0.62 },
        gelb: { hue: 0.16 },
        violett: { hue: 0.8 },
        dunkel: { darkness: 0.9 },
        hell: { darkness: 0.1 },
        schnell: { bpm: 0.8 },
        langsam: { bpm: 0.15, tension: 0.1 },
        gelaendegaengig: { fahrhoehe: 0.95, radR: 0.9 },
        tiefergelegt: { fahrhoehe: 0.05, dach: 0.15, grip: 0.9 },
        muskuloes: { tone: 0.95, build: 0.9 },
        mager: { mass: 0.05, build: 0.1 },
        fett: { mass: 0.95 },
        maennlich: { gender: 0.95 },
        weiblich: { gender: 0.05 },
        langhalsig: { neck: 1 },
        bluehend: { petalRich: 0.9, bloomCount: 0.85 },
        wehrhaft: { zinnen: 1, turm: 1 },
    };
    // die Synonyme zeigen auf EINEN Eintrag (die Sprungtafel der Profis), nie auf eine Kopie
    const S = { hoh: "hoch", groess: "gross", gewaltig: "riesig", altehrwuerdig: "uralt", eisern: "metallisch" };
    Object.assign(S, { zerfallen: "verfallen", ruiniert: "verfallen", gluehend: "leuchtend", duester: "dunkel" });
    Object.assign(S, { froehlich: "hell", ruhig: "langsam", sportlich: "tiefergelegt", kraeftig: "muskuloes" });
    Object.assign(S, { stark: "muskuloes", lila: "violett", gold: "golden", stattlich: "maechtig" });
    for (const [w, ziel] of Object.entries(S)) E[w] = E[ziel];
    for (const v of Object.values(E)) Object.freeze(v);
    return Object.freeze(E);
})();

// DER EINGEFRORENE KORPUS (Karte erleben.schoepfen.satz S1: ≥ 40 Sätze, gültig ≥ 95 %, Absicht ≥ 85 %): je Satz das Soll —
// `ziel` (der Bauplan), `n`, `ort` (die Orts-Op), `hoch`/`tief` (Regler über/unter der Mitte ihres Bereichs), `ungedeutet` (die
// Wörter, die laut fallen müssen), `nichts` (Negativ-Satz: es entsteht nichts), `offen` (werk|ort: die Absage nennt das Wort).
// `hilfe`: der Satz steht in der Hilfe des Spiels (`_hilfeZeilen` liest ihn über die Regel des Werk-Satzes).
AnazhRealm.SATZ_KORPUS = Object.freeze(
    [
        ["pflanz mir einen eichenhain am wasser", { ziel: "baum_eiche", n: 6, ort: "near_water", hilfe: true }],
        [
            "eine alte eiche am brunnen",
            { ziel: "baum_eiche", ort: "near_werk", hoch: ["flare"], tief: ["slim"], hilfe: true },
        ],
        ["pflanz mir drei birken", { ziel: "baum_birke", n: 3, hilfe: true }],
        [
            "lass mir ein paar birken und ein fachwerkhaus wachsen",
            { ziel: "baum_birke", n: 3, reihe: ["baum_birke", "haus_alemannisch"], hilfe: true },
        ],
        [
            "drei eichen und zwei kiefern am see",
            { ziel: "baum_eiche", n: 3, ort: "near_water", reihe: ["baum_eiche", "baum_kiefer"] },
        ],
        ["setz eine knorrige alte eiche vor mich", { ziel: "baum_eiche", hoch: ["flare"], tief: ["apical"] }],
        ["eine junge schlanke birke hier", { ziel: "baum_birke", hoch: ["slim"], tief: ["flare"] }],
        ["pflanz eine kahle tanne", { ziel: "baum_tanne", tief: ["leafD"] }],
        ["lass eine dichte buche wachsen", { ziel: "baum_buche", hoch: ["leafD"] }],
        ["eine hängende weide am ufer", { ziel: "baum_weide", ort: "near_water", hoch: ["trop"] }],
        ["fünf kiefern am see", { ziel: "baum_kiefer", n: 5, ort: "near_water" }],
        ["ein birkenwald", { ziel: "baum_birke", n: 6 }],
        ["pflanz eine sehr alte eiche", { ziel: "baum_eiche", hoch: ["flare"], tief: ["slim"] }],
        ["eine große eiche", { ziel: "baum_eiche", hoch: ["flare"] }],
        ["bau mir ein haus", { ziel: "haus_alemannisch", hilfe: true }],
        ["ein kleines fachwerkhaus mit rotem dach", { ziel: "haus_alemannisch", tief: ["W"], ungedeutet: ["rotem"] }],
        ["bau ein gotisches haus", { ziel: "haus_gotisch" }],
        ["bau mir ein großes haus mit turm", { ziel: "haus_alemannisch", hoch: ["W", "turm"] }],
        ["ein hohes haus mit balkon", { ziel: "haus_alemannisch", hoch: ["balcony"] }],
        ["ein haus mit steilem dach", { ziel: "haus_alemannisch", hoch: ["pitchDeg"] }],
        ["bau ein flaches haus ohne turm", { ziel: "haus_alemannisch", tief: ["pitchDeg", "turm"] }],
        ["stell mir eine holzhütte ans ufer", { ziel: "haus_holzhuette", ort: "near_water" }],
        ["ein haus mit veranda und kuppel", { ziel: "haus_alemannisch", hoch: ["veranda", "kuppel"] }],
        ["bau ein haus mit zinnen", { ziel: "haus_alemannisch", hoch: ["zinnen"] }],
        ["bau ein modernes haus", { ziel: "haus_modern" }],
        ["stell einen wagen hin", { ziel: "fahrzeug_gt" }],
        ["ein floß am ufer", { ziel: "floss", ort: "near_water" }],
        ["ein boot am wasser", { ziel: "fahrzeug_boot", ort: "near_water" }],
        ["ein alter wagen", { ziel: "fahrzeug_gt", tief: ["epoche"] }],
        ["einen karren mit großen rädern", { ziel: "fahrzeug_karren", hoch: ["radR"] }],
        ["bau mir einen gt", { ziel: "fahrzeug_gt", hilfe: true }],
        ["ein langer wagen", { ziel: "fahrzeug_gt", hoch: ["radstand"] }],
        ["stell ein drachentor auf", { ziel: "tor_drachentor" }],
        ["ein altes tor", { ziel: "tor_drachentor", hoch: ["weather"] }],
        ["ein goldenes tor", { ziel: "tor_drachentor", hoch: ["metal"] }],
        ["eine verfallene lyra", { ziel: "tor_lyra", hoch: ["ruin"] }],
        ["stell einen brunnen hier", { ziel: "brunnen_dorf" }],
        ["eine alte laterne am brunnen", { ziel: "laterne_dorf", ort: "near_werk", hoch: ["verwitterung"] }],
        ["eine große kiste", { ziel: "kiste", hoch: ["groesse"] }],
        ["ein fass", { ziel: "fass" }],
        ["drei wölfe", { ziel: "wolf", n: 3 }],
        ["ein großer bär", { ziel: "bear", hoch: ["size"] }],
        ["zwei rehe am wasser", { ziel: "reh", n: 2, ort: "near_water" }],
        ["ein kleiner fuchs", { ziel: "fox", tief: ["size"] }],
        ["pflanz blumen", { ziel: "blume_blume" }],
        ["bau mir kein haus", { nichts: true }],
        ["keine eiche am wasser", { nichts: true }],
        ["pflanz keine birken", { nichts: true }],
        ["bau nicht hier", { nichts: true }],
        ["bau mir eine scheune", { offen: "werk" }],
        ["eine eiche auf dem mond", { offen: "ort" }],
        // DER REISE-SATZ (`_satzReise`): `reise` das Soll des Prädikats (nur die genannten Felder), `reise: null` kein Reise-Satz
        ["reise zur nächsten stadt ab 300 häusern", { reise: { art: "stadt", ab: 300 }, hilfe: true }],
        ["reise zum nächsten dorf", { reise: { art: "dorf" } }],
        ["bring mich zur nächsten stadt", { reise: { art: "stadt" } }],
        ["geh zum nächsten dorf am wasser", { reise: { art: "dorf", wasser: true } }],
        ["reise zur größten stadt", { reise: { art: "stadt", groesste: true } }],
        ["reise zu einem ort mit mehr als 200 häusern", { reise: { art: "ort", ab: 201 } }],
        ["reise zu einer stadt mit 5.000 einwohnern", { reise: { art: "stadt", ab: 5000, einheit: "einwohner" } }],
        ["fahr zum nächsten markt", { reise: { art: "markt" } }],
        ["bring mich in die nächste großstadt", { reise: { art: "grossstadt" } }],
        ["reise zum nächsten ort mit markt", { reise: { art: "ort", markt: true } }],
        ["geh zu einem dorf mit weniger als 20 häusern", { reise: { art: "dorf", unter: 19 } }],
        ["reise zur nächsten kleinstadt am fluss", { reise: { art: "kleinstadt", wasser: true } }],
        ["flieg zur nächsten siedlung über 1000 einwohner", { reise: { art: "ort", ab: 1000, einheit: "einwohner" } }],
        ["zeig mir die nächste stadt am meer", { reise: { art: "stadt", wasser: true } }],
        ["reise zu einem dorf mit höchstens 30 häusern am see", { reise: { art: "dorf", unter: 30, wasser: true } }],
        ["reise heim", { reise: null }],
        ["reise 47 8", { reise: null }],
    ].map(([satz, soll]) => Object.freeze([satz, Object.freeze(soll)]))
);

// DER NERV DER REIHUNG (Ficler & Goldberg 2016, ACL P16-1079: Koordination in 38,8 % der PTB-Sätze, jedes Konjunkt ein Kopf):
// je Glied genau EIN spawn_studio im Programm — still, solange die Reihung jedes Glied trägt; sonst der Riss beim Namen.
AnazhRealm._satzReiheHaelt = (glieder, program) => {
    const p = Array.isArray(program) ? program : [];
    const werke = p[0] === "chain" ? p.slice(1) : [p];
    const n = werke.filter((w) => Array.isArray(w) && w[0] === "spawn_studio").length;
    return n === glieder && werke.length === glieder ? null : `${glieder} Glieder, ${n} spawn_studio im Programm`;
};
