class AnazhRealm_studio_bruecke {
    // ===== ATLAS · Studio/bruecke — Foundry-Brücke · Bücher · Aufträge · Uhren · Vorrat =====
    // ==================== ASSET-FOUNDRY: die Vorlage pflanzt ihre echten Bäume ====================
    // Der Studio-Generator (die Kerne + die Foundry-Brücke foundry-bruecke.js, K42) läuft als Worker und liefert
    // seine echten Baum-Instanzen (buildInstance, eigenes LOD) als Geometrie-Puffer; AnazhRealm baut daraus
    // Meshes — kein Nachbau. Ein Edit am Kern oder an der Brücke ändert die Bäume hier, ein Edit am Labor nie.
    _foundryEnabled() {
        // Studio-Asset AUSLESEN + PLATZIEREN, nie nachbauen. Der Geometrie-Motor läuft als WORKER (die Brücke
        // startet ohne Renderer → kein zweiter GPU-Kontext), auch headless — die EINE aktive Quelle.
        // Kein Grammatik-Render-Fallback: ein noch nicht gebackenes Asset heißt kurz KEIN Mesh. Richter
        // (`_growTreeBlueprintRich`) + Understory-Grammatik (`_growTreeBlueprintForSpawn`) bleiben.
        // Nur ohne Worker (exotische Einbettung) → Alt-Pfad.
        if (typeof Worker === "undefined") return false;
        // TEST-HOOK: Gate-Bänder, die die Grammatik-MECHANIK isoliert prüfen (Richter, LOD-Bauplan, Scatter-
        // Promotion, Understory), schalten die Foundry aus; die Foundry als Quelle beweisen
        // fluss/deadlock/parity/contract.
        if (typeof window !== "undefined" && window.__anazhGateNoFoundry) return false;
        return true;
    }
    // `vorWelt` (B3a): die Geburt mit der Seite (`init`, vor dem Laden der Welt) — das Buch wartet, bis der Wirt steht
    // (`_foundryWirtSteht`); jede spätere Geburt findet ihn stehend.
    _ensureAssetFoundry(vorWelt) {
        if (!this._foundryEnabled()) return null;
        if (this._foundry) return this._foundry;
        const f = {
            wirt: !vorWelt, // der Wirt steht: das Buch darf in die Welt (Baupläne, Hotbar, Leib — nach dem Spielstand)
            buch: null, // das Buch, das vor dem Wirt kam
            blattAtlas: false, // die Fracht des EINEN Blatt-Atlas ist da (`_foundryBlattAtlas`)
            nachAtlas: [], // Laub-Körper, die auf ihn warten (`_foundryAntwort`)
            worker: null, // P3a: der Studio-Generator als Web-Worker (Geometrie/Daten, kein DOM)
            bootUrl: null,
            ready: false,
            platte: false, // die Transport-Schale führt die Platte (gesetzt beim Worker-Boot)
            pending: new Map(),
            reqSeq: 1,
            cache: new Map(),
            retry: [],
            _vorrat: false, // die Phase des Vorrats (`VORRAT_PHASE`); false = steht nicht an oder ist durch (warm)
            recipes: null,
            // DAS BUCH IST EIN EREIGNIS (K22, Nachbesserung 4): wer auf das Studio-Buch wartet (der Vorrat, der Dorf-Spawn,
            // die Portal-Vorschau, die Werkstatt-Vorschau, die Hand), wartet auf `buchDa` — `_foundryIngestBook` erfüllt es. Bis hierher wartete der Vorrat
            // 2 s auf die Uhr und wärmte danach ohne Rezepte (FOUNDRY WARM: fünf kritische Presets fehlen im Buch).
            buchDa: null,
            buchKam: null,
            // V4(B) — die Leck-Linse: gebaute vs. deferred-freigegebene Foundry-Geometrien (die
            // Schnitte heben sie ohnehin lazy via `|| 0`; hier explizit für die Auffindbarkeit).
            _geomBuiltCount: 0,
            _geomDisposedCount: 0,
        };
        f.buchDa = new Promise((r) => (f.buchKam = r));
        this._foundry = f;
        try {
            // Studio-Generator als WORKER (self.__PHYTO_FOUNDRY_WORKER=true; die Brücke startet ohne Renderer). DER FADEN
            // KOMMT MIT DER SEITE (B3a): er liest das Kern-Manifest selbst (`_foundryStart`) — bis B3a holte es der Haupt-Faden
            // vor der Geburt, und die Antwort wartete, bis der volle Haupt-Faden sie las (Radeon kalt geboren bei 2,17 s statt
            // mit init bei 1,04 s). Die Platte: aus unter dem Null-Renderer (gate-deterministisch) und ohne IndexedDB/WebCrypto;
            // die Wahl des Renderers fällt vor ihm (`_nullRendererGewaehlt`).
            f.platte =
                typeof indexedDB !== "undefined" &&
                typeof crypto !== "undefined" &&
                !!crypto.subtle &&
                !this._nullRendererGewaehlt();
            // DER WIRT DER KARTE (pipeline.K4 Stufe 2): die Karte zeichnet der Welt-Renderer — ihr Gesetz neben dem ihrer Art
            // sind die Engine (r184 aus der Import-Karte: der Stempel `w`, mit dem die Schale jede Karte der Platte stempelt) und
            // das Gesetz des Stamms, das sie backt (der Rest `|g<Fassung>`, stoff-karte `_karteGesetz`; `karteSchluesselBruch`)
            const karte = typeof document !== "undefined" && document.querySelector('script[type="importmap"]');
            // die Module der Import-Karte, aufgelöst wie die Welt sie lädt: die Engine des Fadens (Manifest `engine`) und
            // der Stempel des Wirts lesen DIESE Liste
            const module = {};
            for (const [n, u] of Object.entries(karte ? JSON.parse(karte.textContent).imports || {} : {}))
                module[n] = new URL(u, location.href).href;
            const start = {
                v: "?v=" + AnazhRealm.VERSION,
                base: typeof window !== "undefined" && window.location ? window.location.href : "",
                lesen: AnazhRealm.FOUNDRY_LESEN,
                // die Typen, deren Ecken ein Leser des Wirts liest (SAISON_GESETZ `typ`: Laub und Blüte das Jahr, den Halm die
                // Ferne der Wiese): nur deren Teile behalten aCenter · aType
                ecken: Object.values(AnazhRealm._saisonGesetz().typ),
                format: AnazhRealm.FOUNDRY_PLATTE_FORMAT,
                deckel: AnazhRealm.FOUNDRY_PLATTE_DECKEL,
                platte: f.platte,
                module,
                // DIE BÜCHER DES SPIELERS (ultiversum.K4): die Gesetzbücher der Bibliothek, gesiebt an der Sperrliste — der
                // Faden prüft ihre Signatur selbst und hängt sie an die EINE Liste der Kerne (`_foundryStart`)
                buecher: this._bibliothekBuecher(),
                buchMax: AnazhRealm.BIBLIOTHEK.buch,
                // der Stempel trägt genau die Engine (karte4, A9a): bis hier trug er jede der 76 Quellen des Stamms, und jede Landung
                // irgendeines Buchs (30 von 40 an der Linie) ließ die Platte 0 von 41 Karten treffen, deren Gesetz gleich blieb
                wirt: karte ? Object.values(module) : [],
            };
            // der Nerv des Stempels (karte4, `karteSchluesselBruch`): einmal je Geburt der Foundry, still, solange er die Engine allein trägt
            const stempelRiss = AnazhRealm.karteSchluesselBruch(start.wirt);
            if (stempelRiss) this._bruchMelden(`KARTEN-SCHLÜSSEL: ${stempelRiss} · Täter: stamm/studio-bruecke.js start.wirt`); // prettier-ignore
            // die Helfer des Fadens reisen als Quelltext (die Schale, die EINE Signatur-Prüfung, das Auspacken eines Buchs,
            // der EINE Abruf des Fadens)
            const fn = (m) => {
                const q = m.toString();
                return q.startsWith("async ") ? "async function " + q.slice(6) : "function " + q;
            };
            const boot =
                "(" +
                fn(AnazhRealm._foundryStart) +
                ")(" +
                [
                    JSON.stringify(start),
                    fn(AnazhRealm._foundrySchale),
                    fn(AnazhRealm._ed25519Pruefe),
                    fn(AnazhRealm._buchAuspacke),
                    fn(AnazhRealm._foundryHole),
                    fn(AnazhRealm._modulImporte),
                ].join(",") +
                ");"; // die Brücke startet sich selbst (Foundry-Modus, Kanal-Hörer, ready)
            f.bootUrl = URL.createObjectURL(new Blob([boot], { type: "text/javascript" }));
            f.start = start;
            this._foundryFaedenGebaeren(f);
        } catch (_e) {
            this._stoffBruch("die Foundry bootet nicht", _e);
        }
        return f;
    }
    // DIE GEBURT DER STUDIO-FÄDEN aus dem EINEN Boot-Blob (`f.bootUrl`): der Buch-Faden, seine Helfer, ihre Quelle und ihre Hörer —
    // mit der Foundry (`_ensureAssetFoundry`) und nach dem heißen Tausch eines Kerns (`_studioFaedenTausch`).
    // DER FADEN WARTET NIE AUF DEN HAUPT-FADEN (K60-2, B3a): die Buch-Frage reist IN der Geburt — der Faden
    // heißt „buch" und antwortet, sobald sein Studio steht (die Brücke, Worker-Start). Eine Nachricht vor dem
    // Ende seines Start-Skripts reicht Chrome erst weiter, wenn der Haupt-Faden die Meldung „Skript gelaufen"
    // liest: bis B3a ruhte der Buch-Faden so 0,73–1,26 s (Radeon kalt). die Helfer kommen mit ihm
    // (`_foundryHelfer`).
    _foundryFaedenGebaeren(f) {
        const worker = new Worker(f.bootUrl, { name: "buch" });
        f.worker = worker;
        this._foundryHelfer(f);
        this._foundryQuelleSenden(f, f.start); // jede Datei, die ein Studio-Faden liest, kommt aus der EINEN Quelle
        this._foundryErneuernFrei(); // nach dem Weltbild geboren (der heiße Tausch): er prüft sofort nach
        // Ein Boot-/Laufzeit-Fehler des Studio-Fadens bricht LAUT (K22): ohne Faden kein Studio-Mesh, und es
        // gibt keinen Alt-Pfad (`_foundryEnabled`: ein nicht gebackenes Asset heißt KEIN Mesh)
        worker.onerror = (ev) =>
            this._stoffBruch("der Foundry-Faden fällt — " + ((ev && ev.message) || "Boot-/Laufzeit-Fehler"));
        worker.onmessage = (ev) => {
            const m = ev.data;
            if (!m || typeof m !== "object") return;
            if (/^draht-(frage|gabe|falsch|kann)$/.test(m.type)) return this._drahtVomFaden(f, worker, m); // der Draht (einheit16, stamm/netz-p2p.js)
            if (m.type === "ready" && m.world === "terrain") {
                f.ready = true; // der Stand-Stempel liest die Antwort selbst (`_standStempel`)
                this._foundryVorraete();
            } else if (m.type === "book") {
                // das Buch geht in die Welt, sobald der Wirt steht (nach dem Spielstand, `_foundryWirtSteht`)
                if (f.wirt) this._foundryIngestBook(m);
                else f.buch = m;
            } else if (m.type === "blatt-atlas") this._foundryBlattAtlas(f, m);
            else this._foundryAntwort(f, m);
            this._foundryPumpe(f); // ein Platz im Worker wurde frei → der nächste Wartende (nah zuerst)
        };
    }
    // DER TAUSCH DER STUDIO-FÄDEN (heiss-tausch-1): die Fäden gehen (`terminate`), jeder Auftrag, den sie im Flug hielten
    // (die Pumpe hängt ihn an seine Zusage in `f.pending`, `auftrag` — er geht mit ihr), geht zurück in die EINE Schlange — kein Besteller verliert seine Zusage —, und neue
    // Fäden entstehen aus demselben Boot-Blob mit der Quelle von jetzt (`_foundryFaedenGebaeren`; ihr Buch geht wieder in die Welt,
    // `_foundryIngestBook`). Die Platte urteilt am Gesetz-SHA jedes Kerns: was der getauschte Kern baute, baut der neue Faden neu, alles
    // andere trifft sie.
    _studioFaedenTausch(f) {
        for (const w of [f.worker, ...(f.helfer || []).map((h) => h.w)]) if (w) w.terminate();
        const q = f.warte || (f.warte = []);
        for (const [reqId, p] of f.pending) {
            const fr = f.fristen && f.fristen.get(reqId);
            if (fr && fr.uhr !== null) clearTimeout(fr.uhr);
            if (f.fristen) f.fristen.delete(reqId);
            if (f.gesendet) f.gesendet.delete(reqId);
            if (p.auftrag)
                q.push(p.auftrag); // der Auftrag im Flug zurück in die Schlange
            else p(null); // ein Geist löst ins Leere
        }
        f.pending.clear();
        if (f.koepfe) f.koepfe.clear();
        // die Schuld des Nachprüfens geht mit den alten Fäden (`_foundryRuhen`): ihr Neubau kommt nie
        const E = f.erneuert;
        if (E) f.schuldFiel = Math.max(0, E.alt - E.gleich - E.ersetzt);
        f.buchTausch = !!f.buchRoh; // das nächste Buch kommt vom neuen Faden: bringt er dasselbe, bleibt das alte (`_foundryIngestBook`)
        [f.worker, f.helfer] = [null, null];
        this._foundryFaedenGebaeren(f);
        this._foundryPumpe(f);
    }
    // DIE TÜR DER TAUSCHE (speicher 1, 6.12.; Meister-Welt 6.12. 04:10: der Zug phyto + gelaende-fern hielt die Tür 61 s, sie gab
    // auf, die Seite rechnete weiter — und der zweite Zug derselben Bücher lief NEBEN dem ersten: zwei Fassungen, zwei Geburten der
    // Studio-Fäden, ein Welt-Wechsel, der nie ankam, und die Seite starb am V8-OOM im Käfig der Zeiger): EIN heißer Tausch zur Zeit
    // (`kernTausch` · `stammTausch` · `fadenTausch`; ihre inneren Rufe tragen `inReihe`). Ein zweiter, solange einer läuft, baut nie
    // daneben — er fällt sofort beim Namen des laufenden und seiner Dauer, der Rufer sagt es (die Folge, die Tür). Band: Erlang/OTP
    // release_handler — eine Installation zur Zeit, die nächste erst nach `make_permanent` (erlang.org/doc/system/release_handling)
    // DER HALTER DER KETTE (Hülle 17; Meister-Welt 4851 7.12. 01:35, Probe 979 fachwerk: ein await der Kette hing an einem
    // Versprechen, das niemand mehr hielt — der Sammler nahm die Kette, die Tür hörte „Promise was collected“, das `finally` lief
    // nie, und `_tauschLauf` hielt die Tür 313 s gegen jeden Tausch, bis ein Akt sie löste): die Marke HÄLT das Versprechen, das der
    // Rufer erwartet (`kette`) — kein Rufer verliert es an den Sammler. Ob die Kette selbst noch lebt, sagt ihr ZEUGE: ein Ding, das
    // nur im Rahmen der Kette nach ihrem await lebt. Nimmt der Sammler den Rahmen (genau die Bedingung, unter der die Tür sonst
    // „collected“ hörte), meldet ihn das Register (`_tauschVerwaist`): die Tür fällt, die Kette bricht beim Namen. Eine Uhr hätte
    // langsam und tot nicht getrennt — ein langer Tausch hält die Tür, ein toter nie. Band: WHATWG/TC39 FinalizationRegistry
    async _tauschReihe(was, lauf) {
        const L = this._tauschLauf;
        if (L)
            throw new Error(
                `TAUSCH ${was}: der Tausch ${L.was} läuft seit ${Math.round((performance.now() - L.seit) / 1000)} s — ein zweiter baut nie neben ihm (beide Fassungen stünden im Käfig der Zeiger)`
            );
        const marke = { was: String(was), seit: performance.now(), kette: null, nein: null, fertig: false };
        // (A134) DIE ZEIT JEDER KETTE: der Beginn dieser Kette grenzt das „nach“ der vorigen (`tauschBildLang` bis); eine Kette eines
        // Buchs (stamm, Faden — der Kern trägt seine Schritte selbst) hält ihr Bild unter demselben Nerv, sonst stand ihre Aufgabe
        // beim Kern davor (Meister-Welt 01:13: siedlung-wege hielt 1578 ms, der Nerv nannte gelaende)
        AnazhRealm.__tauschKetteSeit = marke.seit;
        const buchKette = /\.js$/.test(marke.was);
        const langB = buchKette ? AnazhRealm._tauschLangeAufgaben() : null;
        const vc = this.state && this.state.voxelChunks;
        const bodenVor = vc ? vc.size : 0; // trug die Welt Boden, muss sie ihn nach dem Tausch tragen (`_tauschZeichnetNach`)
        const leuteVor = typeof this._bewohnerHalb === "function" ? this._bewohnerHalb().halb : null; // (die Halben vor dem Tausch; null: der Nerv kam erst mit ihm)
        const texteVor = new Map(this._buchTexte || []); // (platz8, A122) was die Seite vor dem Tausch trug — die Änderung reist als Zug
        this._tauschLauf = marke;
        const kette = (async () => {
            // der Zeuge lebt im Rahmen DIESER Kette allein (nie im Rahmen des Rufers, den die Marke hält): ihr `finally` liest ihn
            const zeuge = { was: marke.was };
            this._tauschWaisen().register(zeuge, { wirt: this, marke });
            try {
                return await lauf();
            } finally {
                zeuge.ende = marke.fertig = true;
                if (this._tauschLauf === marke) this._tauschLauf = null;
                if (langB) {
                    const zeit = [
                        { s: "kette", t: marke.seit },
                        { s: "nach", t: performance.now() },
                    ];
                    setTimeout(() => {
                        const k = AnazhRealm.__tauschKetteSeit || 0;
                        const nerv = AnazhRealm.tauschBildLang(marke.was, langB.nimm(), zeit, k > zeit[1].t ? k : Infinity); // prettier-ignore
                        if (nerv) this._bruchMelden(nerv);
                    }, AnazhRealm.TAUSCH_BILD_NACH);
                }
            }
        })();
        marke.kette = new Promise((ja, nein) => {
            marke.nein = nein;
            kette.then(ja, nein);
        });
        const aus = await marke.kette;
        // DER ZUG DES BUCHS (platz8, A122; stamm/netz-p2p.js `_zugNachTausch`): an jeder lebenden Welt reist jede Datei,
        // deren Text der Tausch änderte, mit sha256 über den Raum der Werkstatt an die lebenden Welten der anderen Geräte
        if (typeof this._zugNachTausch === "function") {
            try {
                this._zugNachTausch(marke.was, texteVor);
            } catch (e) {
                this._bruchMelden(`ZUG ${marke.was}: der Sender warf — ${String((e && e.message) || e).slice(0, 200)}`);
            }
        }
        // der Tausch ist eine Ankunft (ankunft2, `_ankunftStufenTakt`): seine Marke beginnt eine neue Uhr der Art „tausch“
        this._tauschAnkunft = { was: marke.was };
        // KAM DER TAUSCH AM ORT AN (`amOrt`: ein Bauer der Welt nahm ihn, werk25; Fund 7.12.: `tausch --zurueck` von speicher-laden.js
        // stand „Naht HALB · Boden 81 → 0“), baut die Welt ihren Boden neu wie nach dem Laden — die Ankunft hat ihre eigene Frist und ihr
        // Urteil (`_ankunftOffen`); die Naht urteilt dann nur, ob ein Bild zeichnet, nie den Boden von vorher
        const amOrt = !!(aus && typeof aus === "object" && aus.amOrt);
        if (typeof this._tauschZeichnetNach === "function")
            this._tauschZeichnetNach(marke.was, amOrt ? 0 : bodenVor, leuteVor);
        // ein Rücktausch dieses Buchs selbst kann die Methode unter sich nehmen: dann ist er fertig, wie er ist
        return typeof this._tauschHalbUrteil === "function" ? this._tauschHalbUrteil(marke.was, aus) : aus;
    }
    // DER ZUG IST ATOMAR (platz8, A134; Zug 49dd8d46ee 15.12.: gelaende-core + stoff-material, der Leser `_bodenNeu` des Glieds
    // gelaende baute den Boden mit dem ALTEN stoff-material, `moosPolsterDichteSaumO` fehlte, der Zug fiel 3 von 3 an der Folge):
    // die Tür öffnet den Zug vor dem ersten Glied (`zugOeffnen`), jedes Glied stellt nur sein Buch (laden, prüfen, Namensraum) und
    // reiht seine Lese-Phase ein (`_zugLeserOderJetzt`), `zugSchliessen` liest sie nach dem letzten Glied der Reihe nach — kein Leser
    // sieht einen halben Zug. Band: webpack HMR (2024: erst jedes Modul des Updates `apply`, dann die accept-Handler) · Erlang/OTP
    // release_handler (erst alle Module laden, dann `code_change` je Prozess). Die Frist schließt einen Zug, dessen Rufer starb.
    static ZUG_FRIST_MS = 180000;
    // Ein Rücktausch mitten im Zug öffnet keinen zweiten: er reiht sich in den offenen ein, und jeder Leser liest den Stand am Ende
    zugOeffnen(mutante = null) {
        if (this._zugLeser) return { offen: true, mit: this._zugLeser.glieder.length };
        const Z = { glieder: [], seit: Date.now(), mutante, uhr: null };
        Z.uhr = setTimeout(() => {
            if (this._zugLeser !== Z) return;
            this._bruchMelden(`ZUG: offen seit ${AnazhRealm.ZUG_FRIST_MS / 1000} s, kein Rufer schloss ihn — die Frist liest ${Z.glieder.length} Glied(er)`); // prettier-ignore
            this.zugSchliessen().then(
                (o) => o && o.fehler && this._bruchMelden(`ZUG (Frist): ${o.fehler}`),
                () => {}
            );
        }, AnazhRealm.ZUG_FRIST_MS);
        this._zugLeser = Z;
        return { offen: true };
    }
    // steht ein Zug offen, wartet die Lese-Phase des Glieds auf das Ende des Zugs (null: der Rufer nennt „Leser nach dem Zug“);
    // sonst liest sie jetzt. Mutante „leser zwischen den gliedern“: der Leser läuft im Glied, wie vor dem Schnitt
    _zugLeserOderJetzt(id, lauf) {
        const Z = this._zugLeser;
        if (Z && Z.mutante !== "leser zwischen den gliedern") {
            Z.glieder.push({ id, lauf });
            return null;
        }
        return lauf();
    }
    _zugNehmen() {
        const Z = this._zugLeser;
        if (!Z) return null;
        this._zugLeser = null;
        clearTimeout(Z.uhr);
        return Z;
    }
    // die Lese-Phasen der Glieder, der Reihe nach, jede in ihrem eigenen Bild; die erste beginnt im Ruf selbst (der Selbsttest
    // sieht sie synchron). Wirft eine, fällt der Zug: der Rufer tauscht zurück wie bei einem Glied, das warf
    static async _zugLesen(glieder) {
        const zeilen = [];
        for (const g of glieder) {
            let aus;
            try {
                aus = await g.lauf();
            } catch (e) {
                const f = new Error(`LESER DES ZUGS ${g.id}: ${String((e && e.message) || e).slice(0, 300)}`);
                f.zeilen = zeilen;
                throw f;
            }
            const was = aus && (aus.abgeleitet || aus.nach);
            zeilen.push(`${g.id}${Array.isArray(was) && was.length ? ` (${was.join(" · ").slice(0, 200)})` : ""}`);
            await new Promise((r) => setTimeout(r, 0));
        }
        return zeilen;
    }
    async zugSchliessen() {
        const Z = this._zugNehmen();
        if (!Z) return null;
        if (!Z.glieder.length) return { leser: [], glieder: 0 };
        try {
            const leser = await this._tauschReihe("leser des zugs", () => AnazhRealm._zugLesen(Z.glieder));
            this.log(`ZUG: ${Z.glieder.length} Lese-Phase(n) nach dem letzten Glied — ${leser.join(" · ")}`, "INFO");
            return { leser, glieder: Z.glieder.length };
        } catch (e) {
            const fehler = String((e && e.message) || e).slice(0, 400);
            this._bruchMelden(`ZUG: ${fehler} (Täter stamm/studio-bruecke.js zugSchliessen, Schwelle: jeder Leser liest den ganzen Zug)`); // prettier-ignore
            return { fehler, leser: (e && e.zeilen) || [], glieder: Z.glieder.length };
        }
    }
    // DIE WELT ZEICHNET NACH DEM TAUSCH (Hülle 24; Radeon 7.12. 03:00, GTX 4490: der Zug 4bab813f ließ die Stoffe der Welt nicht mehr
    // zeichnen — 0 Zeichen-Rufe, kein Boden, 60 FPS —, und der Tausch hieß fertig): nach jedem Tausch liest der Wirt die nächsten
    // GEZEICHNETEN Bilder (die Kehraus-Marke `_gpuKehrausMarke` steigt, derselbe Zähler wie der Puls der Tür; ruht der Loop, urteilt er nicht). Zeichnet keines von TAUSCH_ZEICHNET_BILDER einen
    // Ruf, oder trug die Welt vorher Boden (`bodenVor`) und steht jetzt kein Chunk, ist der Tausch HALB: laut beim Namen, und
    // `_tauschHalb` trägt ihn, bis ein Tausch desselben Buchs die Fäden fährt oder heilt (`_tauschHalbUrteil`, `_kernHeilNeu`)
    static TAUSCH_ZEICHNET_BILDER = 30;
    _tauschZeichnetNach(was, bodenVor, leuteVor = null) {
        const R = this.state && this.state.renderer;
        if (!R || R._isHeadlessNull || !R.info || !R.info.render) return;
        // der Zähler der render()-Aufrufe nur über die EINE Marke (gate:pipeline-constitution G7, bild-kosten `_gpuKehrausMarke`)
        const marke = () => this._gpuKehrausMarke();
        let [frame, bilder, rufe, blicke] = [marke(), 0, 0, 0];
        // KAM WÄHREND DER NAHT EINE ANKUNFT AM ORT (A2b, OMEN 11.12.: der Zug dirigent-takt · siedlung-bewohner · studio-bruecke ·
        // speicher-laden stand „Naht studio-bruecke HALB · Boden 43 → 0“ — das letzte Buch des Zugs nahm die Welt, die Naht des
        // ersten urteilte ihren Boden), gehört der Boden ihr: sie hat Frist und Urteil (`_ankunftUrteil`), die Naht urteilt nur Bilder
        const ankunft = () => this._ankunftSoll || this._ankunftZuletzt || null;
        const ankunftVor = ankunft();
        const blick = () => {
            const f = marke();
            if (f !== frame) {
                frame = f;
                bilder++;
                if ((R.info.render.drawCalls | 0) > 0) rufe++;
            }
            if (
                !rufe &&
                bilder < AnazhRealm.TAUSCH_ZEICHNET_BILDER &&
                ++blicke < 20 * AnazhRealm.TAUSCH_ZEICHNET_BILDER
            )
                return void requestAnimationFrame(blick);
            const vc = this.state.voxelChunks;
            const boden = vc ? vc.size : 0;
            const grund = !bilder
                ? null
                : !rufe
                  ? `0 Zeichen-Rufe in ${bilder} Bildern`
                  : bodenVor > 0 && !boden && ankunft() === ankunftVor
                    ? `kein Chunk des Bodens (vorher ${bodenVor})`
                    : null;
            // DIE LEUTE STEHEN GANZ (bewohner22, `_bewohnerHalb`): stehen nach dem Tausch mehr Leute mit Füßen oder Hüfte im Boden als
            // vor ihm (`leuteVor`), steht der Tausch laut beim Ort — der Macher sieht in der Antwort seines Tauschs, ob ER Leute halb
            // ließ; die Halben, die schon vor ihm standen, nennt die Zeile ohne Rot
            const leute = typeof this._bewohnerHalb === "function" ? this._bewohnerHalb() : null;
            const halbText = leute && leute.halb ? `${leute.halb} von ${leute.n} Bewohnern nah halb im Boden (vor dem Tausch ${leuteVor ?? "ungezählt"}) — ${leute.orte.join(" · ")}` : null; // prettier-ignore
            if (halbText && leuteVor !== null && leute.halb > leuteVor) this._bruchMelden(`TAUSCH ${was}: ${halbText}`);
            else if (halbText) this.log(`TAUSCH ${was}: ${halbText}`, "INFO");
            // die letzten Urteile stehen am Wirt (`lies`: ein gesunder Tausch urteilt „zeichnet“, ein ruhender Loop „ohne Bild“)
            const U = Array.isArray(this._tauschZeichnet) ? this._tauschZeichnet : (this._tauschZeichnet = []);
            U.push({ was, bilder, rufe, blicke, bodenVor, boden, leute: leute && leute.halb, urteil: !bilder ? "ohne Bild" : grund ? "HALB" : "zeichnet" }); // prettier-ignore
            if (U.length > 8) U.shift();
            if (!grund) return;
            const H = this._tauschHalb || (this._tauschHalb = new Map());
            H.set(was, { seit: performance.now(), s: 0 });
            this._bruchMelden(`TAUSCH ${was}: HALB — die Welt zeichnet nach dem Tausch nicht (${grund}); ein Tausch von ${was}, der die Fäden fährt, oder sein Heilen nimmt es ab`); // prettier-ignore
        };
        requestAnimationFrame(blick);
    }
    // das EINE Register der Zeugen (die Methode zur Rufzeit: ein getauschtes Buch ruft den neuen Rumpf von `_tauschVerwaist`)
    _tauschWaisen() {
        return AnazhRealm._tauschWaisenReg || (AnazhRealm._tauschWaisenReg = new FinalizationRegistry((h) => typeof h.wirt._tauschVerwaist === "function" && h.wirt._tauschVerwaist(h.marke))); // prettier-ignore
    }
    // DIE VERDECKTE METHODE (Hülle 18; Fund takt 21, 7.12.: 18 Mess-Haken lagen als `r[k] = alt` auf der Instanz, ein Tausch am
    // Prototyp erreichte sie nie und meldete „getauscht“; an der 4851 spielten `_foundryBuildGroup` und `_foundryIngestTakt` die
    // Fassung, die die Fluss-Linse beim Einhängen band, und füllten je Ruf ihre Liste — 1 809 und 2 497 Einträge): nach dem Tausch
    // steht jede Methode des Buchs, die ein EIGENES Feld der Welt verdeckt, beim Namen in der Antwort (`verdeckt`). Ein Rest fällt
    // sofort, der neue Prototyp greift: die KOPIE eines alten Stands (textgleich mit der Methode, die der Tausch ersetzte) und die
    // HÜLLE von außen (ihr Text steht in keinem Buch — eine Linse, ein Akt). Ein eigenes Feld, dessen Text das Buch selbst trägt,
    // bleibt und steht als Bruch: dort spielt die Welt am Tausch vorbei. Der stille Fallback IST der Bruch
    _stammVerdeckt(rueck, text) {
        const P = AnazhRealm.prototype;
        const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
        const quelle = (f) => {
            try {
                return Function.prototype.toString.call(f);
            } catch {
                return "";
            }
        };
        const alt = new Map();
        for (const [ort, k, d] of rueck) if (ort === P && !alt.has(k)) alt.set(k, d);
        const aus = [];
        for (const [k, d] of alt) {
            if (!has(this, k) || typeof this[k] !== "function" || typeof P[k] !== "function") continue;
            const q = quelle(this[k]);
            const kopie = !!d && typeof d.value === "function" && q === quelle(d.value);
            const art = kopie ? "Kopie des alten Stands" : q && String(text).includes(q) ? null : "Hülle von außen";
            if (!art) {
                aus.push(`${k} (eigenes Feld aus dem Buch — verdeckt den Prototyp)`);
                this._bruchMelden(`STAMM-TAUSCH: ${k} ist ein eigenes Feld der Welt, das Buch setzt es selbst — der Tausch erreicht es nicht`); // prettier-ignore
                continue;
            }
            delete this[k];
            aus.push(`${k} (${art}, geräumt · eigen ${has(this, k)})`);
        }
        if (aus.length) this.log(`STAMM-TAUSCH: verdeckt ${aus.join(", ")}`, "INFO");
        return aus;
    }
    // DIE KETTE VERWAISTE (`_tauschReihe`, das Register ruft es, sobald der Sammler ihren Rahmen nahm): die Tür fällt, der Rufer hört
    // den Namen statt „collected“, und das Buch steht als HALB — was vor dem Verwaisen schon tauschte (die Quelle der Fäden, die Fäden),
    // trägt womöglich das neue Buch, die Seite das alte (Probe 979: die Fäden bauten die Probe, die Seite stand am Kopf)
    _tauschVerwaist(marke) {
        if (marke.fertig) return;
        marke.fertig = true;
        if (this._tauschLauf === marke) this._tauschLauf = null;
        const s = Math.round((performance.now() - marke.seit) / 1000);
        const H = this._tauschHalb || (this._tauschHalb = new Map());
        H.set(marke.was, { seit: performance.now(), s });
        const text = `TAUSCH ${marke.was}: die Kette verwaiste nach ${s} s${marke.schritt ? ` im Schritt „${marke.schritt}“` : ""} (ihr Versprechen hielt niemand, der Sammler nahm sie, ihr finally lief nie) — die Tür ist frei; WELT TRÄGT VIELLEICHT PROBE-FASSUNG: Seite ≠ Fäden, bis ein Tausch von ${marke.was} die Fäden wirklich tauscht`; // prettier-ignore
        this._bruchMelden(text);
        if (marke.nein) marke.nein(Object.assign(new Error(text), { verwaist: true, tausch: true }));
    }
    // NACH DEM VERWAISTEN (`_tauschHalb`): ein Tausch desselben Buchs, der die Fäden NICHT tauscht (`fahrtNeu` leer — er urteilte
    // „nichts“ gegen den Text der Seite, die Fäden tragen ein anderes), sagt es in der Antwort (`halb`) und im Bruch-Buch; erst ein
    // Tausch, der die Fäden fährt, nimmt das Zeichen ab
    _tauschHalbUrteil(was, aus) {
        const H = this._tauschHalb;
        const h = H && H.get(was);
        if (!h || !aus || typeof aus !== "object") return aus;
        if (!Array.isArray(aus.fahrtNeu) || aus.fahrtNeu.length) {
            H.delete(was);
            return aus;
        }
        aus.halb = `WELT TRÄGT PROBE-FASSUNG: Seite ≠ Fäden — der Tausch ${was} verwaiste vor ${Math.round((performance.now() - h.seit) / 1000)} s, dieser tauschte keinen Faden (Urteil ${aus.urteil || "?"})`; // prettier-ignore
        this._bruchMelden(aus.halb);
        return aus;
    }
    // DER HEISSE TAUSCH EINES KERNS (heiss-tausch-1, Wort des Schöpfers 1.12.: „eine Art Hotupgrades … die Bremsen lösen“): in der
    // laufenden Sitzung liest die Seite das Gesetzbuch `id` neu — die Datei, wie der Server sie JETZT trägt —, ersetzt seinen
    // Namensraum und leitet ab, was die Welt aus ihm erzeugt (`AnazhRealm.KERN_TAUSCH`). Bis hier kostete jeder Blick eines Machers auf
    // seine Änderung eine neue Sitzung (Radeon ≈ 110 s bis zum ersten Bild, leib-ruhe-1). FAIL-CLOSED: ein Kern ohne Zeile, ein Text,
    // der beim Laden wirft (Syntax, Laufzeit), ein Namensraum, der nicht neu steht oder einen Schlüssel des alten verliert — das alte
    // Buch bleibt ganz, der Grund steht beim Namen (der EINE Melder und das rote Banner), das Versprechen bricht. Die Folge: lesen →
    // prüfen am Haupt-Faden → die Quelle der Fäden trägt den neuen Text → die Studio-Fäden entstehen neu → die Gedächtnisse des Kerns
    // fallen, die Zahlen beim Laden (`_kernKopie`) lesen neu → seine Erzeugnisse entstehen neu. Am Ende DIE LINSE DES ALTEN BUCHS: hält
    // ein Feld am Wirt noch den alten Namensraum oder einen seiner Blöcke, steht es beim Namen (`alt`) — dort spielte die Welt still alt.
    async kernTausch(id, inReihe = false) {
        if (!inReihe) return this._tauschReihe(id, () => this.kernTausch(id, true));
        // EIN TAUSCH OHNE ZIEL (weder Kern noch Buch — ein Rufer, der `zug` schickt, an einer Tür, die ihn nicht kennt): die Tür ist
        // älter als der Rufer. Ein Satz, kein Banner ohne Namen (bis hier warf `_t` „welt.kern-tausch-banner verlangt den Wert kern“,
        // und die Folge lud neu: GTX 271 s je Schub)
        if (id == null || id === "") throw new Error(AnazhRealm.TAUSCH_OHNE_ZIEL);
        const bruch = (grund) => {
            const text = "KERN-TAUSCH " + id + ": " + grund + " — das alte Buch bleibt";
            this._bruchMelden(text);
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-banner", { kern: id, grund }));
            return new Error(text);
        };
        const T = AnazhRealm.KERN_TAUSCH[id];
        // EIN BUCH, DAS DIE SITZUNG NICHT TAUSCHT (`neuLaden`, sein Grund in der Tafel): der Tausch sagt es laut — die Sitzung lädt
        // neu (der Rufer: die Werkbank), nie ein stiller Rückfall, nie ein halber Tausch
        if (T && T.neuLaden) {
            this.log("KERN-TAUSCH " + id + ": lädt neu — " + T.neuLaden, "WARN");
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-neu", { kern: id, grund: T.neuLaden }));
            return { kern: id, neuLaden: T.neuLaden, dateien: [], alt: [] };
        }
        if (!T) throw bruch("nicht tauschbar — KERN_TAUSCH nennt nicht, was die Welt aus ihm ableitet");
        const leserFehlt = T.produkte.filter((p) => typeof this[p.leser] !== "function");
        if (leserFehlt.length)
            throw bruch("kein Leser für " + leserFehlt.map((p) => p.was + " (" + p.leser + ")").join(", "));
        const adresse = (p) => new URL(p + "?v=" + AnazhRealm.VERSION, location.href).href;
        const hole = async (u) => {
            const r = await fetch(u, { cache: "no-cache" }); // die Datei von jetzt (der Server trägt ETag und no-cache)
            if (!r.ok) throw bruch(u + " antwortet " + r.status);
            return r.text();
        };
        // DIE ZEILE DES MANIFESTS IST DIE EINE QUELLE DES BUCHS — seine Dateien und je Datei ihr Namensraum (fluss 2, 4.12.: bis hier
        // fragte der Tausch GESETZ_KERNE, den Strom der Gesetz-Pfade; samen, planet und phyto stehen dort nicht, und ihr Tausch am Ort
        // fiel an „kein Kern dieses Namens in GESETZ_KERNE“ — Meister-Folge 19:52, phyto, die Seite lud ganz neu)
        // DER SCHRITT DER KETTE (Hülle 24; Probe 1099, 7.12.: der Rücktausch von fachwerk verwaiste nach 23 s, und niemand wusste, an
        // welchem await): die Marke der Tür (`_tauschLauf`) trägt den Schritt, an dem die Kette steht — verwaist sie, nennt
        // `_tauschVerwaist` ihn beim Namen
        // … und seine Zeit (platz7 10.12., `tauschBildLang`): jede lange Aufgabe der Seite während der Kette wird ihren Schritten zugeteilt
        const zeit = [];
        const lang = AnazhRealm._tauschLangeAufgaben();
        const schritt = (s) => {
            const L = this._tauschLauf;
            if (L && L.was === String(id)) L.schritt = s;
            zeit.push({ s, t: performance.now() });
        };
        // das Ende der Kette (jeder Ausgang, auch „nichts“): die Aufgaben liegen erst nach ihrem Ende im Puffer; der Nerv urteilt
        // TAUSCH_BILD_NACH ms später und zählt, was die Kette danach anstieß (Ofen, Leser im Takt, Wache), als „nach“
        const fertig = () => {
            schritt("nach");
            const nachT = performance.now();
            setTimeout(() => {
                const k = AnazhRealm.__tauschKetteSeit || 0; // die nächste Kette der Reihe beginnt: ihr gehört, was danach anfängt
                const nerv = AnazhRealm.tauschBildLang(id, lang.nimm(), zeit, k > nachT ? k : Infinity);
                if (nerv) this._bruchMelden(nerv);
                if (!AnazhRealm.__tauschBildGeprueft)
                    for (const f of AnazhRealm._tauschBildSelbsttest((AnazhRealm.__tauschBildGeprueft = true)))
                        this._bruchMelden(f);
            }, AnazhRealm.TAUSCH_BILD_NACH);
        };
        schritt("lesen");
        const kerne = JSON.parse(await hole(adresse("cores.manifest.json")));
        const zeile = kerne.find((c) => c && c.id === id);
        if (!zeile) throw bruch("das Kern-Manifest trägt keine Zeile " + id);
        const urls = zeile.scripts.map(adresse);
        const texte = [];
        for (const u of urls) texte.push(await hole(u));
        schritt("buchart");
        const buecher = texte.map((t) => AnazhRealm._kernBuchArt(t, zeile.scripts.length === 1 ? zeile.ns : null));
        // DIE FAMILIEN EINES KERNS (gtx-phyto-familien): eine Datei ohne eigenen Namensraum ist eine Familie des Kerns, der nach ihr
        // in der Zeile steht und ihre Naht schließt (phyto-blatt.js … phyto-jahr.js vor phyto-core.js: `__phytoCore`)
        for (let i = buecher.length - 2; i >= 0; i--) if (!buecher[i].ns) buecher[i].ns = buecher[i + 1].ns;
        const ohneNs = zeile.scripts.filter((d, i) => !buecher[i].ns);
        if (ohneNs.length)
            throw bruch("kein Namensraum in " + ohneNs.join(", ") + " (`var __xCore =` oder `root.__xCore =`)");
        // DAS URTEIL ÜBER DIE ÄNDERUNG (`_kernAenderung`, fluss 19): es entscheidet, was fällt — nie die Zeile. (c) nichts geändert,
        // was ein Leser liest: das Buch bleibt, der Text gilt als getragen, nichts fällt
        schritt("urteil");
        const urteil = await this._kernAenderung(zeile.scripts, texte, AnazhRealm._kernKoerperGrenze(T), {
            id,
            ns: buecher[0].ns,
            kerne,
        });
        const merkeTexte = () => {
            const B = this._buchTexte || (this._buchTexte = new Map());
            zeile.scripts.forEach((d, i) => B.set(d, texte[i]));
        };
        // was die Fäden tragen (`_buchFaeden`): gemerkt erst, wenn sie den Tausch bestätigten — ein Tausch, der davor stirbt, lässt
        // den alten Eintrag stehen, und der nächste urteilt an ihm (Hülle 19)
        const merkeFaeden = () => {
            const B = this._fadenTexte || (this._fadenTexte = new Map());
            zeile.scripts.forEach((d, i) => B.set(d, texte[i]));
        };
        const ankunft = urteil.fall === "bauer" && T.produkte.some((p) => p.leser === "_kernWeltAmOrt");
        // die Gedächtnisse der Seite, die der Ruf erreicht (B19, `_seiteGemerkt`): ihr Wert VOR dem Laden — der Nerv vergleicht danach
        const gemerktVor = (urteil.gemerkt || []).map((g) => AnazhRealm[g.name]);
        const urteilZeile = `${urteil.fall}${urteil.geaendert.length ? ` (geändert: ${urteil.geaendert.slice(0, 6).join(", ")}${urteil.geaendert.length > 6 ? ` … ${urteil.geaendert.length}` : ""})` : ""}${urteil.welt.length ? ` — verlangt von ${urteil.welt.slice(0, 4).join(", ")}` : ""}${urteil.fadenAnders ? ` — die Fäden trugen eine andere Fassung: ${urteil.fadenAnders.join(", ")}` : ""}`; // prettier-ignore
        // DER BEWEIS AM NAMENSRAUM (fluss 22; Band: Vite HMR — ein Update, das keine Grenze annimmt, lädt die Seite GANZ und sagt es,
        // vite.dev/guide/api-hmr; Erlang/OTP: die neue Fassung gilt erst, wenn der Code-Server sie geladen meldet,
        // erlang.org/doc/system/code_loading): „getauscht“ heißt, jeder Export des neuen Texts steht im Namensraum der Seite — sonst
        // kam die Datei nicht an, und der Tausch sagt „lädt neu“ mit ihrem Namen VOR dem Laden, nie GRÜN über dem alten Rumpf.
        // Das Zeichen: jede Funktion des Namensraums trägt den Code des neuen Texts (`_nsFaehrt`) — der Faden lädt denselben Text
        // (`_gesetzFaedenTausch`, die Quelle `ersetze`)
        schritt("getragen");
        const getragen = [];
        for (const d of zeile.scripts) getragen.push(await this._buchGeladen(d));
        schritt("angekommen");
        const getragenFaeden = zeile.scripts.map((d, i) => (typeof this._buchFaeden === "function" ? this._buchFaeden(d, getragen[i]) : getragen[i])); // prettier-ignore
        const angekommen = () => {
            const fehlt = [];
            let n = 0;
            zeile.scripts.forEach((d, i) => {
                const f = AnazhRealm._nsFaehrt(globalThis[buecher[i].ns], texte[i], getragen[i]);
                n += f.n;
                if (f.alt.length) fehlt.push(`${d} (${buecher[i].ns} fährt ${f.alt.slice(0, 4).join(", ")}${f.alt.length > 4 ? ` … ${f.alt.length}` : ""} alt)`); // prettier-ignore
            });
            return { fehlt, n };
        };
        const nichtAn = (fehlt) => {
            const grund = "nicht angekommen: " + fehlt.join("; ");
            this.log("KERN-TAUSCH " + id + ": lädt neu — " + grund, "WARN");
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-neu", { kern: id, grund }));
            return { kern: id, neuLaden: grund, dateien: [], alt: [], urteil: urteilZeile };
        };
        if (urteil.fall === "nichts") {
            const an = angekommen();
            if (an.fehlt.length) return nichtAn(an.fehlt);
            merkeTexte();
            merkeFaeden(); // „nichts“ urteilte auch am Text der Fäden: sie fahren, was der neue Text sagt
            // DER HEIL-PFAD (Hülle 24; Probe 1099: der Rücktausch verwaiste NACH Seite und Fäden — der heilende Tausch urteilte „nichts“,
            // und die Körper der Bauten trugen womöglich noch die Probe): verwaiste der letzte Tausch dieses Buchs (`_tauschHalb`), leiten
            // seine Leser neu ab, was er vielleicht nicht mehr ableitete — die Körper der Rezepte und die gemerkten Pläne des Buchs
            const heil = this._tauschHalb && this._tauschHalb.has(id) ? this._kernHeilNeu(id, T) : null;
            this.log(`KERN-TAUSCH ${id}: ${urteilZeile} — kein Leser liest eine Änderung, nichts fällt${heil ? ` · HEIL nach dem Verwaisen: ${heil}` : ""}`, "INFO"); // prettier-ignore
            fertig();
            return { kern: id, dateien: urls, faeden: 0, alt: [], urteil: urteilZeile, namensraum: an.n, ...(heil ? { heil } : {}) }; // prettier-ignore
        }
        // DIE RUF-ZEILE LÄDT NUR IHRE NAMENSRÄUME (Koordinator 7.12., fernost: der Kuppel-Tausch lud die ganze Zeile phyto samt
        // foundry-core — die Welt stand 26 s, 9,2 s davon das Laden; Band: Erlang/OTP — nur das geänderte Modul lädt neu): im Fall
        // `ruf` laden nur die Dateien der Namensräume, in denen eine Datei sich ändert (eine Familie mit ihrem Kern — die Naht braucht
        // jede Familie, der Kern liest sie alle), nie ein Namensraum, dessen Text gleich blieb. Liest ein Text, der nicht lädt (die
        // anderen Namensräume der Zeile, ihre Brücke in den Studio-Fäden), einen Namen des Rufs beim Namen, lädt die ganze Zeile wie
        // bisher: was dort beim Bau rechnet, bauen Ofen und Studio-Fäden neu
        let nur = null; // die Indizes der Zeile, die laden (null: alle)
        if (urteil.fall === "ruf") {
            const anders = (i) =>
                getragen[i] == null || AnazhRealm._codeKern(getragen[i]) !== AnazhRealm._codeKern(texte[i]);
            const raeume = new Set(buecher.filter((b, i) => anders(i)).map((b) => b.ns));
            const ix = buecher.map((b, i) => i).filter((i) => raeume.has(buecher[i].ns));
            const fern = buecher
                .map((b, i) => i)
                .filter((i) => !raeume.has(buecher[i].ns))
                .map((i) => texte[i]);
            if (zeile.bruecke) fern.push(await hole(adresse(zeile.bruecke)));
            const nennt = (k) => new RegExp(`(?<![\\w$])${k.replace(/\$/g, "\\$")}(?![\\w$])`);
            if (ix.length < buecher.length && !urteil.ruf.some((k) => fern.some((t) => nennt(k).test(t)))) nur = ix;
        }
        const laedt = (i) => !nur || nur.includes(i);
        const alt = new Map(buecher.filter((b, i) => laedt(i)).map((b) => [b.ns, globalThis[b.ns]]));
        const baecker = AnazhRealm._ofenBaecker(); // die Bäcker des Ofens VOR dem Laden (`_kernTauschOfen`)
        const zurueck = () => {
            for (const [n, a] of alt) globalThis[n] = a;
        };
        const plaene = new Map(); // je klassischem Buch (Top-Level-Bindungen statt EINES Namensraums) der Plan seines Umzugs
        // DIE LETZTE KALTE REISE (giesserei1 9.12., Hülle `seiteLexikalisch`): hält die Seite einen Namen, den der neue Text am Kopf als
        // `var` oder `function` deklariert, noch lexikalisch (sie lud ihn als const · let · class — foundry-core bis giesserei1), würfe
        // das Laden SyntaxError (ECMA-262 2015 §15.1.8) in der Seite und in jedem Faden — die Seite sagt es beim Namen (`neuLaden`), die
        // Tür lädt EINMAL mit genau diesem Text, danach tauscht das Buch heiß
        const H = AnazhRealm._huelleGesetz();
        const lexikalisch = [];
        // … und trägt die Hülle der Seite das Gesetz der Bindung noch nicht (sie ist älter als diese Naht: eine Folge, deren Prozess die
        // Reihe vor `zugOrdnung` „Hülle vor der Naht“ las, tauschte die Naht zuerst — giesserei1 b639ff0c, FOLGE @LAPTOP „H.seiteLexikalisch
        // is not a function“), kann die Seite nicht urteilen: dieselbe letzte kalte Reise, beim Namen, aus der Linie
        if (typeof H.seiteLexikalisch !== "function") {
            const grund =
                "die Hülle der Seite ist älter als ihre Naht (ohne `seiteLexikalisch`) — EINMAL kalt aus der Linie";
            this.log("KERN-TAUSCH " + id + ": lädt neu — " + grund, "WARN");
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-neu", { kern: id, grund }));
            return { kern: id, neuLaden: grund, dateien: [], alt: [], urteil: urteilZeile };
        }
        for (let i = 0; i < urls.length; i++) {
            if (!laedt(i) || buecher[i].klassisch) continue;
            const L = await H.seiteLexikalisch(H.buchNamen(texte[i]), (c, u) => AnazhRealm._skriptLaden(c, u), urls[i]);
            if (L.length) lexikalisch.push(H.lexikalischGrund(zeile.scripts[i], L));
        }
        if (lexikalisch.length) {
            const grund = lexikalisch.join("; ");
            this.log("KERN-TAUSCH " + id + ": lädt neu — " + grund, "WARN");
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-neu", { kern: id, grund }));
            return { kern: id, neuLaden: grund, dateien: [], alt: [], urteil: urteilZeile };
        }
        schritt("laden");
        try {
            for (let i = 0; i < urls.length; i++)
                if (!laedt(i)) continue;
                else if (buecher[i].klassisch)
                    plaene.set(i, await this._klassischPlan(texte[i], urls[i], buecher[i].klassisch, zeile.scripts));
                else await AnazhRealm._skriptLaden(texte[i], urls[i]);
        } catch (e) {
            zurueck();
            throw bruch("der neue Text wirft beim Laden — " + ((e && e.message) || e));
        }
        const neuJe = buecher.map((b, i) => (plaene.has(i) ? plaene.get(i).neu[b.ns] : globalThis[b.ns]));
        // DIE PFLICHT-SCHLÜSSEL KOMMEN VOM STAND VOR DEM ERSTEN TAUSCH (OMEN 4.12.: eine Probe brachte fachwerk mit dem neuen Schlüssel
        // LICHT_TEILUNG_M, der RÜCKtausch scheiterte an „Pflicht-Schlüssel fehlen: LICHT_TEILUNG_M“ und die Welt lud neu — der
        // Kandidat hatte die Pflicht gesetzt): Pflicht ist, was das Buch trug, als die Seite es lud, nie, was ein Tausch dazubrachte.
        // Band: Erlang/OTP release_handler — schlägt die Installation fehl, läuft der alte Stand weiter (erlang.org/doc/system/release_handling)
        const S = this._kernSchluessel || (this._kernSchluessel = {});
        for (let i = 0; i < buecher.length; i++) {
            if (!laedt(i)) continue; // ein Namensraum, der nicht lud, steht wie er stand (die Ruf-Zeile)
            const [ns, a, neu] = [buecher[i].ns, alt.get(buecher[i].ns), neuJe[i]];
            const pflicht = S[ns] || (S[ns] = Object.keys(a || {}));
            const fehlt = neu && neu !== a && typeof neu === "object" ? pflicht.filter((k) => !(k in neu)) : null;
            // DER SCHLÜSSEL FÄLLT AM ZUG (fluss 20; GTX 5.12.: der Kleintier-Kopf gab `fischLeib` in tetrapoda-core ab, weil der neue
            // Stamm ihn nicht mehr liest — die Brücke lehnte ab, es blieb nur kalt mit Neuladen an drei Geräten): ein Pflicht-Schlüssel
            // darf fallen, wenn im Stand NACH dem Zug kein Leser ihn liest — die Texte der Seite und des Fadens, wie der Server sie
            // jetzt trägt (der Zug bringt seine Leser mit; das Buch selbst zählt nicht). Liest ihn einer: ROT mit dem Namen des Lesers
            const leser = fehlt && fehlt.length ? await this._pflichtLeser(fehlt, zeile.scripts, ns) : new Map();
            const bleibt = fehlt ? fehlt.filter((k) => leser.get(k).length) : null;
            if (!fehlt || bleibt.length) {
                zurueck();
                throw bruch(
                    !fehlt
                        ? "der Text setzt " + ns + " nicht neu"
                        : "Pflicht-Schlüssel fehlen: " +
                              bleibt.map((k) => `${k} (gelesen von ${leser.get(k).slice(0, 3).join(", ")})`).join(", ")
                );
            }
            if (fehlt.length) {
                S[ns] = pflicht.filter((k) => !fehlt.includes(k));
                this.log(`KERN-TAUSCH ${id}: ${fehlt.join(", ")} fällt mit dem Zug — kein Leser liest es`, "INFO");
            }
        }
        // ZUSTAND, DER NICHT REIST (`_klassischPlan`): die Seite lädt laut neu, beim Namen — nie ein halber Tausch, der alt weiterspielt
        const nicht = [...plaene.values()].flatMap((p) => p.nicht);
        if (nicht.length) {
            zurueck();
            const grund = "sein Zustand reist nicht — " + nicht.join("; ");
            this.log("KERN-TAUSCH " + id + ": lädt neu — " + grund, "WARN");
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-neu", { kern: id, grund }));
            return { kern: id, neuLaden: grund, dateien: [], alt: [] };
        }
        for (const p of plaene.values()) AnazhRealm._klassischAnnehmen(p);
        merkeTexte();
        this._kernBanner("kern-tausch-banner", null);
        // die Quelle trägt die neue Fassung (`_quelleFaden`: höchstens zwei Fassungen je Datei, die dritte gibt die älteste frei);
        // die lebenden Fäden laden sie über die Adresse des Wirts (`_gesetzFaedenTausch`, dieselbe Regel) — `frei` zählt beide
        const S0 = this._quelleStand();
        const frei0 = S0.frei | 0;
        schritt("quelle");
        for (let i = 0; i < urls.length; i++) {
            if (!laedt(i)) continue;
            const a = await this._quelleFrage({ type: "ersetze", url: urls[i], blob: new Blob([texte[i]], { type: "text/javascript" }) }); // prettier-ignore
            S0.frei = (S0.frei | 0) + ((a && a.frei) | 0);
        }
        const f = this._foundry;
        if (f && f.worker) this._studioFaedenTausch(f); // die Studio-Fäden tragen jeden Kern ihres Starts: sie entstehen neu, auch für den Ruf
        const nurJe = (L) => L.filter((x, i) => laedt(i));
        schritt("fäden");
        const faedenUrteil = await this._gesetzFaedenTausch(
            nurJe(buecher.map((b) => b.ns)),
            nurJe(urls),
            nurJe(texte),
            nurJe(getragenFaeden)
        );
        if (!faedenUrteil.alt.length) merkeFaeden();
        // das Bild atmet zwischen den Antworten der Fäden und den Lesern: sonst trägt die letzte Antwort die ganze Kette als EINE
        // Aufgabe (Mikro-Aufgaben) — der Stand dazwischen ist derselbe wie während der Fäden (web.dev RAIL, Google 2020: ≤ 50 ms)
        const atme = () => new Promise((r) => setTimeout(r, 0));
        // (A134) DAS GEDÄCHTNIS FÄLLT IM ZUG DES KERNS, VOR DEM ERSTEN BILD (OMEN 15.12. 00:52: nach dem Folge-Tausch der phyto-Kerne
        // warf `wetterFeldAm` 4837-mal, TREPPE 1): zwischen dem neuen Namensraum und dem Leeren der Gedächtnisse lag ein Atem, und das
        // Bild las den neuen Kern unter dem alten Gedächtnis. Satz 8: ein Gedächtnis eines Kerns fällt in DEMSELBEN Zug, in dem er tauscht
        // die Gesetz-Pfade jedes getauschten Namensraums (phyto trägt __terrainCore: „terrain:…“) fallen aus dem Memo des Stroms
        const G = AnazhRealm.GESETZ_KERNE;
        const pfade = new Set([id, ...Object.keys(G).filter((k) => alt.has(G[k]))]);
        const GM = AnazhRealm._gesetzStromMemo;
        if (GM) for (const k of [...GM.keys()]) if (pfade.has(k.slice(0, k.indexOf(":")))) GM.delete(k);
        for (const k of T.memo) AnazhRealm[k] = null;
        for (const k of AnazhRealm._kernKopien)
            if (pfade.has(k.kern)) AnazhRealm[k.name] = k.lies(globalThis[G[k.kern]]);
        await atme();
        schritt("leser");
        const frei = (S0.frei | 0) - frei0; // die Adressen alter Fassungen, die dieser Tausch freigab (die Antwort nennt sie)
        const faeden = faedenUrteil.n;
        // DIE FASSUNG DES BUCHS (`_fassungTausch`, huelle 6.12.): die Fäden tragen das neue Buch — jetzt gilt seine Fassung, und
        // jedes Abgeleitete, das es liest, bestellt am Ort neu, VOR dem Ofen und den Lesern; das Alte bleibt, bis das Neue ankommt
        this._fassungTausch(id, texte);
        await atme(); // (auch zwischen Lesern, Gießer und jedem Leser der Zeile: je Schritt eine Aufgabe)
        // DIE GIESSER DES TAUSCHS (umbau2 9.12., `_kernGiesser`): eine Zeile, deren Leser Instanzen gießen (`produkte[].giesser`), fragt,
        // welche Glieder ein Gießer liest und welche die Änderung erreicht — der Ofen und jeder dieser Leser urteilen daran
        // (`urteil.giesser`), auch im Ruf zur Rufzeit: eine Zahl, die eine Instanz aus dem alten Glied ableitete (das Tempo ihres Tags),
        // hält das alte Gesetz wie ein Halter seine Funktion
        schritt("gießer");
        const giesser = T.produkte.some((p) => p.giesser) ? await this._kernGiesser(id, urteil, buecher, texte) : null;
        if (giesser) urteil.giesser = giesser;
        schritt("ofen");
        // DIE FASSUNG DER GIESSER (platz5 9.12., `giesserFassung`): der Schlüssel der Vorlagen des Buchs (`_ofenFassung`) trägt sie, nie die
        // Fassung des ganzen Buchs — ein Tausch, der keinen Gießer trifft, lässt jede Vorlage unter ihrem Schlüssel; ohne Urteil die des Buchs
        const giesserVor = AnazhRealm.fassung(id + ":giesser");
        AnazhRealm._fassungTafel().set(
            id + ":giesser",
            giesser ? AnazhRealm.giesserFassung(id, giesser) : AnazhRealm.fassung(id)
        );
        // die Vorlagen im Ofen (`_kernTauschOfen`, die EINE Entscheidung): trug das Buch den Bäcker, fällt jede; sonst die Rezepte
        // (die Ruf-Zeile: kein Bäcker lud neu, kein Text eines Bäckers liest ihre Namen — keine Vorlage fällt)
        const { anfaenge, tiere, baeckerNeu } = nur
            ? { anfaenge: [], tiere: [] }
            : this._kernTauschOfen(id, baecker, giesser);
        this._ofenKernFaellt(anfaenge);
        // DER NERV DES OFEN-SCHLÜSSELS (platz5 9.12.): fallen die Vorlagen des Buchs, steigt der Schlüssel, unter dem neu gegossen wird — und nur dann
        if (giesser && !nur && !baeckerNeu) {
            const nerv = AnazhRealm.ofenSchluesselBruch(
                id,
                anfaenge.length,
                giesserVor,
                AnazhRealm.fassung(id + ":giesser")
            );
            if (nerv) this._bruchMelden(nerv);
        }
        if (anfaenge.includes("")) this._gattungLeibMemo = null; // die Gestalt je Gattung misst der nächste Leser am neuen Guss
        // … und trägt das Buch Gattungen der Tiere (`TETRAPODA_SOUL_MAP`), fallen ihre Glieder (Treffer-Namen, Kapseln) und der
        // Ofen-Vorrat steht neu an: die Ankunft am Ort (`_foundryVorraete`) oder hier der Vorrat bestellt jede Gattung beim neuen Buch
        if (tiere.length) {
            for (const r of tiere) if (this._trefferGliedNamen) this._trefferGliedNamen.delete(r);
            const K = this._gliedKapseln;
            if (K) for (const k of [...K.keys()]) if (tiere.some((r) => k.startsWith("kapsel:" + r + ":"))) K.delete(k);
            this._ofenVorratSteht = false;
            if (!ankunft && !(urteil.fall !== "bauer" && urteil.ofen.length))
                this._ofenPrefetchKreaturen().catch((e) => this._stoffBruch("der Ofen-Vorrat", e));
        }
        // die Leser, die das Urteil nennt: (a) die Grenze eines Körper-Lesers — der Ofen (die stehenden Leiber der Leute, des Spielers
        // und der Tiere gießt sein Faden neu, `_leibGussFaden`, er bestellt den Vorrat) und die Körper der Rezepte (`_kernWerkeNeu`: der
        // Cache fällt, jeder gezeichnete Bau wartet auf seinen neuen Körper), keine Ankunft; (b) jeder Leser der Zeile, mit der Ankunft
        // DER ZUG IST ATOMAR (Schöpfer 15.12. über den Koordinator: „kein Bild der Welt sieht einen halben Zug“; Zug 49dd8d46ee fiel
        // an der Folge, weil `_bodenNeu` im Glied gelaende den Boden mit dem alten stoff-material baute): steht ein Zug offen
        // (`zugOeffnen`), läuft diese Lese-Phase erst in `zugSchliessen`, wenn jedes Buch des Zugs steht
        const lesePhase = async () => {
            const ofenLeser = urteil.fall !== "bauer" && urteil.ofen.length ? this._leibGussFaden() : null;
            const werkeLeser = urteil.fall === "werke" ? this._kernWerkeNeu(id) : null;
            // was jeder Leser neu ableitet, beim Namen und mit Zahl (`abgeleitet`: die Folge-Zeile nennt es je Landung)
            const abgeleitet = [];
            {
                const leser = AnazhRealm._kernProduktLeser(urteil.fall, T.produkte, giesser);
                const riss = AnazhRealm._kernLeserRiss(urteil.fall, T.produkte, leser);
                if (riss) this._bruchMelden(`KERN-TAUSCH ${id}: ${riss}`);
                for (const p of leser) {
                    // DIE GESTALT DES ERZEUGNISSES (umbau1 9.12., `gestaltGleich` am Kern): nennt die Zeile die Glieder, aus denen die
                    // Gestalt ihres Erzeugnisses folgt (`gestalt`), und erreicht die Änderung keines (`urteil.betroffen`), liest jede
                    // Instanz die neue Funktion beim nächsten Ruf — der Leser baut nichts neu (stadt: ankunft1 Bildzeit 33 → 117 ms je Tausch)
                    if (
                        p.gestalt &&
                        Array.isArray(urteil.betroffen) &&
                        !p.gestalt.some((g) => urteil.betroffen.includes(g))
                    ) {
                        abgeleitet.push(`${p.leser} Gestalt gleich (${p.gestalt.join(", ")} unberührt)`);
                        continue;
                    }
                    await atme();
                    schritt(`leser ${p.leser}`);
                    const n = await this[p.leser](id, urteil);
                    abgeleitet.push(`${p.leser}${n != null && typeof n !== "object" ? ` ${n}` : ""}`);
                }
            }
            // DER LESER DES GEDÄCHTNISSES (B19): der neue Namensraum ist ein neuer Schlüssel, der Ruf rechnet das Gedächtnis neu, und sein
            // Leser (`GEMERKT_LESER`) leitet am Ort ab, was der alte Wert gebacken hat — ohne Ankunft; der Nerv sieht den neuen Wert
            for (const [i, g] of (urteil.fall === "bauer" ? [] : urteil.gemerkt || []).entries()) {
                const b = AnazhRealm.gemerktFolgtBruch(g, gemerktVor[i], AnazhRealm[g.name], this);
                if (b) {
                    this._bruchMelden(`KERN-TAUSCH ${id}: ${b} (Täter stamm/studio-bruecke.js, Schwelle: neuer Wert vor dem nächsten Bild)`); // prettier-ignore
                    abgeleitet.push(`ROT: ${b}`);
                    continue;
                }
                await atme();
                schritt(`leser ${g.leser}`);
                const n = await this[g.leser](id, { betroffen: [] });
                abgeleitet.push(`${g.leser} (${g.name})${n != null && typeof n !== "object" ? ` ${n}` : ""}`);
            }
            // die gemerkten Pläne, die die Änderung erreicht (`_kernPlaene`): ihr Leser leitet sie am Ort neu ab — die Fäden tragen das
            // neue Buch schon (`_gesetzFaedenTausch` oben); fehlt er, ist der Plan alt und der Tausch sagt es ROT
            schritt("pläne");
            const planLeser = urteil.plaene.map((p) => {
                if (typeof this[p.leser] === "function") return `${p.leser} (${this[p.leser](p.treffer)} Orte, ${p.treffer.join(", ")})`; // prettier-ignore
                this._bruchMelden(`KERN-TAUSCH ${id}: ${p.was} ist alt — kein Leser ${p.leser}`);
                return `ROT: ${p.was} ist alt`;
            });
            return { ofenLeser, werkeLeser, abgeleitet, planLeser };
        };
        const { ofenLeser, werkeLeser, abgeleitet, planLeser } = (await this._zugLeserOderJetzt(
            `KERN-TAUSCH ${id}`,
            lesePhase
        )) || { ofenLeser: null, werkeLeser: null, abgeleitet: ["Leser nach dem Zug"], planLeser: [] };
        // ein Faden, der alt fährt oder beim Laden wirft, hält das alte Buch wie ein Feld am Wirt — beim Namen, nie still; wer noch
        // rechnet, steht in `wartet` (seine Quittung wartet der nächste Akt ab, `_fadenQuittAbwarten`)
        const halter = [...[...alt.values()].flatMap((a) => (a ? this._kernAltHalter(a) : [])), ...faedenUrteil.alt];
        if (halter.length)
            this._bruchMelden("KERN-TAUSCH " + id + ": am Wirt hält das alte Buch — " + halter.join(", "));
        const leser = [
            ...(urteil.fall === "bauer"
                ? [abgeleitet.join(" · ") || "jeder Leser liest beim Ruf"]
                : [
                      ...(ofenLeser != null ? [`_leibGussFaden (${ofenLeser})`] : []),
                      ...(werkeLeser != null ? [`_kernWerkeNeu (${werkeLeser} Bauten warten)`] : []),
                      ...(abgeleitet.length ? [abgeleitet.join(" · ")] : []),
                      // der Ruf zur Rufzeit (`_kernAenderung`): kein Leser baut, jeder liest den neuen Namensraum beim nächsten Ruf
                      ...((urteil.ruf || []).length ? [`zur Rufzeit: ${urteil.ruf.slice(0, 6).join(", ")}${urteil.ruf.length > 6 ? ` … ${urteil.ruf.length}` : ""} (${AnazhRealm.RUF_GRENZE})`] : []), // prettier-ignore
                  ]),
            ...planLeser,
        ].join(" · ");
        // die Zahl der Abgeleiteten des Buchs, NACH den Lesern: wer neu bestellt hat, zählt als offen — jeder Schritt nach den
        // Lesern in seinem eigenen Bild (der Schwanz ritt sonst mit dem letzten Leser in EINER Aufgabe, RAIL 50 ms, Google 2015)
        await atme();
        schritt("fassung");
        const fassungZeile = this._fassungZahl(id);
        await atme();
        schritt("angekommen");
        const an = angekommen();
        fertig();
        if (an.fehlt.length) return nichtAn(an.fehlt);
        this.log(
            `KERN-TAUSCH ${id}: ${urls.length} Datei(en) neu (${[...alt.keys()].join(", ")}), Urteil ${urteilZeile}, ${leser} · ${fassungZeile}`,
            "INFO"
        );
        return {
            kern: id,
            dateien: urls,
            faeden,
            fahrtNeu: faedenUrteil.neu,
            alt: halter,
            frei,
            ...(faedenUrteil.wartet.length ? { wartet: faedenUrteil.wartet } : {}),
            ...(faedenUrteil.geboren.length ? { geboren: faedenUrteil.geboren } : {}),
            urteil: urteilZeile,
            namensraum: an.n,
            ...(abgeleitet.length ? { abgeleitet } : {}),
            ...(planLeser.length ? { plaene: planLeser } : {}),
            fassung: fassungZeile,
            ...(plaene.size ? { umzug: [...plaene.values()].map((p) => p.zahl) } : {}),
            ...(ankunft ? { amOrt: `${T.welt} — verlangt von ${urteil.welt.slice(0, 4).join(", ")}` } : {}),
        };
    }
    // DAS URTEIL ÜBER DIE ÄNDERUNG EINES KERNS (fluss 19, Wort des Schöpfers 5.12.: „sofern etwas ändert das durch die pipline fliesst
    // … müsste es auch ohne neustart gehen“): die Ankunft am Ort ist ein Urteil über die ÄNDERUNG, nie eine Eigenschaft der Zeile. Bis
    // hier trug jede der neun Zeilen des Bodens die Konstante `amOrt`: EINE Ofen-Funktion in foundry-core (Zeile phyto) ließ die ganze
    // Welt neu ankommen (30–40 s, die Urteile der anderen Macher blind), und die Probe sagte ab. Jetzt vergleicht `_buchWirkung` je
    // Datei der Zeile den Text, den die Seite trägt (`_buchGeladen`), mit dem neuen: (c) `nichts` — kein Code geändert, den ein Glied
    // oder Leser liest (Kommentar, Format): nichts fällt; (a) `ofen` — die Änderung steigt nur bis an die Grenze des Ofens (die
    // Bäcker in `BAKERS_BY_KIND` und die Tafel selbst): sein Leser gießt die stehenden Leiber neu (`_leibGussFaden`), KEINE Ankunft;
    // (b) `bauer` — sie erreicht den Rumpf des Buchs (Export, Anweisungen), ein Glied der Wurzel, das kein Glied des Buchs liest (ein
    // Leser außerhalb: Faden, Studio, Seite), oder eines, das die Seite beim Namen liest: die Leser der Zeile bauen wie bisher, mit
    // der Ankunft am Ort, wo sie eine trägt — beim Namen, WELCHES Glied sie verlangt. Ein unbekannter alter Text ist (b), laut.
    // Band: Vite HMR (vite.dev/guide/api-hmr) — ein Update ohne `accept`-Grenze auf seinem Weg lädt ganz; Erlang/OTP `code_change`
    // (erlang.org/doc/system/release_handling): der Zustand reist, nur die Fassung des geänderten Moduls wechselt.
    // DIE GRENZE DER KÖRPER (fluss 20, `koerper`: die Glieder, deren Erzeugnis ein Leser der Zeile ganz neu baut — KERN_TAUSCH
    // `produkte[].grenze`, `_kernKoerperGrenze`; vehicle und porta: `buildInstance`, die EINE Bau-Funktion des Studio-Vertrags,
    // docs/studio-vertrag.md B2, der Faden ruft sie je Auftrag und legt den Körper in den Cache, den `_kernWerkeNeu` räumt): wie der
    // Ofen hält sie das Steigen der Änderung an — eine Änderung, die nur bis zu ihr steigt, baut die Körper der Rezepte neu, KEINE
    // Ankunft (Fall a `werke`; Band: webpack HMR — die `accept`-Grenze nimmt das Update, ihre Importeure sehen es nie)
    async _kernAenderung(dateien, neu, koerper = new Set(), ziel = null) {
        const grenze = new Set([
            "BAKERS_BY_KIND",
            ...AnazhRealm._ofenBaecker()
                .map((b) => b.name)
                .filter(Boolean),
            ...koerper,
        ]);
        const [geaendert, ofen, welt, fragen, werke, betroffen] = [[], new Set(), [], [], new Set(), new Set()];
        let [rumpfNeu, unbekannt] = [false, false];
        const paare = []; // je Datei [alt, neu] — das Urteil über die gemerkten Pläne liest sie an der Ebene ihrer Quelle
        const [ruf, rufHalt] = [new Set(), new Set()]; // DER RUF ZUR RUFZEIT (unten): die Namen; die, deren alte Funktion ein Halter tragen kann
        const [nsWert, gemerkt] = [[], new Set()]; // DER WERT IM NAMENSRAUM (B19, unten): [d, k]; die Gedächtnisse der Seite, die ihn lesen
        // DER TEXT DER FÄDEN URTEILT MIT (Hülle 19; Probe 979, 7.12.: der Rücktausch verwaiste zwischen `merkeTexte` und
        // `_gesetzFaedenTausch` — die Seite trug den Kopf, die Fäden die Probe, der nächste Tausch des Kopfs urteilte an der Seite
        // „nichts“ und die Fäden fuhren weiter die Probe): je Datei urteilt der Text der Seite UND, wo er anders ist, der Text, den die
        // Fäden zuletzt bestätigten (`_buchFaeden`) — was einer der beiden ändert, fällt; `fadenAnders` nennt die Dateien beim Namen
        const fadenAnders = [];
        for (let i = 0; i < dateien.length; i++) {
            const d = dateien[i];
            const alt = await this._buchGeladen(d);
            if (alt == null) {
                welt.push(`${d} (der Text, den die Seite trägt, ist unbekannt)`);
                rumpfNeu = unbekannt = true;
                continue;
            }
            const faden = typeof this._buchFaeden === "function" ? this._buchFaeden(d, alt) : alt;
            if (faden !== alt) fadenAnders.push(d);
            for (const vor of faden !== alt ? [alt, faden] : [alt]) {
                paare.push([vor, neu[i]]);
                const U = AnazhRealm._kernBuchUrteil(d, vor, neu[i], grenze, koerper);
                geaendert.push(...U.W.geaendert);
                for (const k of U.W.betroffen) betroffen.add(k);
                welt.push(...U.welt);
                fragen.push(...U.fragen);
                for (const [k, felder] of U.nsWert) nsWert.push([d, k, felder]);
                if (U.rumpfNeu) rumpfNeu = true;
                for (const [Z, Q] of [[werke, U.werke], [ofen, U.ofen], [ruf, U.ruf], [rufHalt, U.rufHalt]]) for (const k of Q) Z.add(k); // prettier-ignore
            }
        }
        // DIE SEITE LIEST ES, wo es als Bezeichner steht (`liest`: nie in einem Kommentar oder einer Zeichenkette — koerper-core nennt
        // `__gesichtNetzEin` in einem Kommentar, und die erste Messung urteilte daran „Bauer“). Gefragt erst, wenn sonst nichts die
        // Ankunft verlangt, und nur an den Büchern, deren Text den Namen trägt (die Probe fragt VOR jedem Griff: Fall b in ms, nie s)
        const seite = new Map();
        for (const [d, k, liest] of welt.length ? [] : fragen) {
            if (!seite.has(d)) seite.set(d, await this._seitenTexte([d]));
            if (seite.get(d).some((t) => t.includes(k) && liest(t).has(k))) welt.push(`${k} (die Seite liest es)`);
        }
        // DER WERT IM NAMENSRAUM (B19): bindet der Rumpf ihn nur an den Namensraum und liest ihn kein Glied des Buchs, fragt das
        // Urteil die Seite (`_seiteGemerkt`) — liest sie ihn nur in Gedächtnissen unter der Identität des Kerns, ist er Ruf, und der
        // Leser jedes Gedächtnisses (`GEMERKT_LESER`) leitet ab, was es gebacken hat; jede andere Nennung, und keine, bleibt Ankunft
        for (const [d, k, felder] of welt.length ? [] : nsWert) {
            if (!seite.has(d)) seite.set(d, await this._seitenTexte([d]));
            const G = AnazhRealm._seiteGemerkt(seite.get(d), k, felder);
            if (G.frei.length || !G.gemerkt.length)
                welt.push(`${k} (der Rumpf bindet es, die Seite liest es${G.frei.length ? ` in ${G.frei.slice(0, 3).join(", ")}` : " ohne Gedächtnis"})`); // prettier-ignore
            else (ruf.add(k), G.gemerkt.forEach((n) => gemerkt.add(n)));
        }
        // DER HALTER DER ALTEN FUNKTION (der Ruf zur Rufzeit, oben): erst gefragt, wenn sonst nichts die Ankunft verlangt — hält ein
        // Leser außerhalb der Zeile sie (ein Feld am Wirt, eine Bindung beim Laden), bliebe er alt: die Ankunft, beim Namen des Halters
        if (!welt.length && rufHalt.size) {
            const raeume = [...new Set(neu.map((t) => AnazhRealm._kernBuchArt(t, null).ns).filter(Boolean))];
            if (ziel && ziel.ns && !raeume.includes(ziel.ns)) raeume.push(ziel.ns);
            const H = await this._rufHalter([...rufHalt], dateien, raeume);
            for (const [k, wo] of H) if (wo.length) welt.push(`${k} (gehalten von ${wo.slice(0, 3).join(", ")})`);
        }
        const fall = welt.length ? "bauer" : werke.size ? "werke" : ofen.size ? "ofen" : ruf.size ? "ruf" : "nichts";
        const plaene = ziel && fall !== "nichts" ? await this._kernPlaene(ziel, paare, betroffen, rumpfNeu) : [];
        // `betroffen`: die Glieder, die die Änderung erreicht (der Leser einer Zeile, die nur ableitet, was ihre Glieder lesen —
        // `_bodenNeu`); ein unbekannter alter Text trägt keine Liste (null: jeder Eingang gilt als getroffen); `ruf` die Namen, die
        // ihre Leser zur Rufzeit neu lesen (keine Ankunft, wo nichts anderes sie verlangt)
        return { fall, geaendert: [...new Set(geaendert)], ofen: [...ofen], werke: [...werke], welt: [...new Set(welt)], plaene, ruf: [...ruf], gemerkt: fall === "bauer" ? [] : [...gemerkt].map((name) => ({ name, leser: AnazhRealm.GEMERKT_LESER[name] })), betroffen: unbekannt ? null : [...betroffen], ...(rumpfNeu ? { rumpfNeu } : {}), ...(fadenAnders.length ? { fadenAnders } : {}) }; // prettier-ignore
    }
    // DAS URTEIL ÜBER EIN BUCH EINER ZEILE (rein, `_kernAenderung` je Datei `d`): was die Änderung `alt` → `neu` erreicht, bis an die
    // Grenze `grenze` (der Ofen; `koerper` die Bau-Funktion der Rezepte) — `welt` die Gründe der Ankunft, `fragen` die Glieder, nach
    // denen die Seite gefragt wird, `ruf` die Namen, die ihre Leser zur Rufzeit neu lesen, `rufHalt` die darunter, deren alte
    // Funktion ein Halter außerhalb tragen kann (`_rufHalter`, async, fragt der Rufer)
    // DER RUF ZUR RUFZEIT (Koordinator 7.12., fernost — der Kopf der Wetter-Blase änderte `wetterAt` und legte `frontForm` neben es,
    // und die Probe sagte ab: „der Rumpf liest es“, jede Änderung eines Exports hieß Ankunft am Ort): der Rumpf, der sich NUR in den
    // Namen seiner Listen unterscheidet (der Export `Object.assign(N, {` · `__xCore = {`, das Lesen der Naht `const {`; je Zeile ein
    // Name `k` oder `k: k`, `_rumpfListen`), ist kein neuer Rumpf; ein Glied, das er NUR dort liest, erreicht seine Leser über den
    // Namensraum. Ein NEUER Name hat keinen alten Leser. Eine exportierte FUNKTION, deren Code sich ändert (selbst oder über ein
    // Glied, das sie liest), kommt ohne Ankunft an, wenn jeder Leser sie zur Rufzeit über den Namensraum holt — das prüft
    // `_rufHalter`, nie angenommen; die Dateien der Zeile laden im selben Zug neu und binden ihre Listen neu. Ein Wert (Tafel, Zahl),
    // der ein geändertes Glied liest, bleibt Ankunft: er ist beim Laden gerechnet. Band: Erlang/OTP — der voll qualifizierte Ruf
    // `Mod:f()` nimmt die neue Fassung, ein gehaltener Fun die alte (erlang.org/doc/system/code_loading)
    static _kernBuchUrteil(d, alt, neu, grenze = new Set(), koerper = new Set()) {
        const W = AnazhRealm._buchWirkung(alt, neu, grenze);
        const [welt, fragen, werke, ofen, ruf, rufHalt, nsWert] = [[], [], new Set(), new Set(), new Set(), new Set(), []]; // prettier-ignore
        let rumpfNeu = false;
        const [ra, rn] = [W.A.rumpf.join("\n"), W.N.rumpf.join("\n")];
        const [LA, LN] = [AnazhRealm._rumpfListen(W.A.rumpf), AnazhRealm._rumpfListen(W.N.rumpf)];
        if (ra !== rn && AnazhRealm._codeKern(ra) !== AnazhRealm._codeKern(rn)) {
            if (LA.rest.join("\n") !== LN.rest.join("\n"))
                (welt.push(`${d}: der Rumpf (Kopf, Anweisungen, Export)`), (rumpfNeu = true));
            else for (const k of new Set([...LA.namen, ...LN.namen])) if (!LA.namen.has(k) || !LN.namen.has(k)) ruf.add(k); // prettier-ignore
        }
        const rumpf = W.betroffen.size ? W.liest(rn) : new Set();
        const rumpfFest = W.betroffen.size ? W.liest(LN.rest.join("\n")) : new Set(); // der Rumpf ohne seine Listen
        const funktion = (t) => /^\s*(?:async\s+)?function\b/.test(t || "");
        // DIE NEUE ZEILE EINER TAFEL IM NAMENSRAUM (A72): liest der Rumpf die Tafel nur, um sie neu zu binden (`__xCore.k = k;`), und
        // kommt nur eine Zeile HINZU (`_tafelZeilen` neu), hat sie keinen alten Leser — die Seite holt die Tafel zur Rufzeit über den
        // Namensraum; eine geänderte Zeile bleibt Ankunft, beim Namen der Zeile
        const bindet = (k) =>
            W.N.rumpf.filter((z) => W.liest(z).has(k)).every((z) => new RegExp(`^\\s*[\\w$.]+\\.${k}\\s*=\\s*${k}\\s*;?\\s*$`).test(z)); // prettier-ignore
        for (const k of W.betroffen) {
            const nurListe = rumpf.has(k) && !rumpfFest.has(k) && LN.namen.has(k);
            if (koerper.has(k)) werke.add(k);
            else if (grenze.has(k)) ofen.add(k);
            else if (nurListe && !W.A.g.has(k)) ruf.add(k);
            else if (nurListe && funktion(W.A.g.get(k)) && funktion(W.N.g.get(k))) (ruf.add(k), rufHalt.add(k));
            else if (
                rumpf.has(k) &&
                W.zeilen.has(k) &&
                [...(W.leser.get(k) || [])].every((l) => W.verschont.has(l)) &&
                bindet(k)
            )
                ruf.add(k); // prettier-ignore
            // ein Wert, den der Rumpf nur an den Namensraum bindet (`__xCore.k = k;`) und kein Glied liest: die Seite urteilt (B19)
            else if (rumpf.has(k) && !(W.leser.get(k) || []).length && bindet(k))
                nsWert.push([k, AnazhRealm._literalFelder(alt, neu, k)]); // prettier-ignore
            else if (rumpf.has(k))
                welt.push(`${k} (der Rumpf liest es${W.zeilen.has(k) ? ` · Zeile ${W.zeilen.get(k).name}` : ""})`); // prettier-ignore
            else if (W.N.ebene > 0)
                continue; // ein Glied einer IIFE liest nur das Buch selbst
            else if (!(W.leser.get(k) || []).length) welt.push(`${k} (kein Glied liest es — ein Leser außerhalb)`);
            else fragen.push([d, k, W.liest]);
        }
        return { W, welt, fragen, werke, ofen, ruf, rufHalt, rumpfNeu, nsWert };
    }
    // DAS GEDÄCHTNIS DER SEITE (B19, rein): wo die Texte `texte` den Wert `k` eines Namensraums lesen — jede Nennung außerhalb eines
    // Kommentars liegt in einem Getter, der sein Ergebnis unter der Identität des Kerns merkt (`_gemerkt("N", globalThis.__xCore)` …
    // `_merke("N", …)`, daten.js), und `GEMERKT_LESER` nennt den Leser, der ableitet, was N gebacken hat → `gemerkt` [N]; jede andere
    // Nennung → `frei` [Getter oder Zeile]. Ein neuer Namensraum ist ein neuer Schlüssel: der nächste Ruf rechnet N am neuen Wert.
    // Band: Vite HMR (vite.dev/guide/api-hmr, 2024) — ein Update mit accept-Grenze lädt nur, was hinter ihr hängt, ohne Grenze alles
    // Ein Leser, der nur Felder greift, die die Änderung nicht trägt (`felder`, `_literalFelder`), ist unberührt: sein Ausdruck
    // (`…k….f` oder `const X = …k…;` und `X.f` in den drei Zeilen danach) nennt jedes gelesene Feld — sonst ist er frei
    static _seiteGemerkt(texte, k, felder = null) {
        const [gemerkt, frei] = [new Set(), new Set()];
        const unberuehrt = (t, i) => {
            if (!felder) return false;
            const zeilen = t.slice(i).split("\n").slice(0, 4);
            const direkt = /^(?:"(?:, ?[^)\n]*)?\))?\.([A-Za-z_$][\w$]*)/.exec(t.slice(i + k.length)); // `k.f` · `"ns:k").f` · `"ns:k", null).f` // prettier-ignore
            const kopf = t.slice(t.lastIndexOf("\n", i) + 1, i);
            const x = /(?:const|let|var) ([A-Za-z_$][\w$]*) = [^;\n]*$/.exec(kopf);
            const f = new Set(direkt && !x ? [direkt[1]] : []);
            if (x) for (const m of zeilen.slice(1).join("\n").matchAll(new RegExp(`(?<![\\w$.!])${x[1]}(?:\\.([A-Za-z_$][\\w$]*)|(?![\\w$]))`, "g"))) f.add(m[1] || "*"); // prettier-ignore
            return f.size > 0 && !f.has("*") && [...f].every((n) => !felder.includes(n));
        };
        const wort = new RegExp(`(?<![\\w$])${k}(?![\\w$])`, "g");
        const leer = (m) => m.replace(/[^\n]/g, " ");
        for (const roh of texte || []) {
            if (!roh || !roh.includes(k)) continue;
            const t = roh
                .replace(/\/\*[\s\S]*?\*\//g, leer)
                .replace(/(^|\s)\/\/.*$/gm, (m, a) => a + leer(m.slice(a.length)));
            const getter = [];
            for (const m of t.matchAll(wort)) {
                const vor = t.lastIndexOf("static get ", m.index);
                const g = vor < 0 ? null : /^static get ([A-Za-z_$][\w$]*)\s*\(\)\s*\{/.exec(t.slice(vor, vor + 120));
                let ende = -1;
                if (g) {
                    const cached = getter.find((x) => x[0] === vor);
                    if (cached) ende = cached[1];
                    else {
                        let tief = 0;
                        for (let i = vor + g[0].length - 1; i < t.length; i++)
                            if (t[i] === "{") tief++;
                            else if (t[i] === "}" && --tief === 0) {
                                ende = i;
                                break;
                            }
                        getter.push([vor, ende]);
                    }
                }
                const koerper = g && m.index < ende ? t.slice(vor, ende) : "";
                const n = g && g[1];
                const merkt = koerper && koerper.includes(`_gemerkt("${n}"`) && koerper.includes(`_merke("${n}"`) && /globalThis\.__\w+Core\b/.test(koerper); // prettier-ignore
                if (merkt && AnazhRealm.GEMERKT_LESER[n]) gemerkt.add(n);
                else if (!merkt && unberuehrt(t, m.index)) continue;
                else frei.add(merkt ? `${n} (gemerkt ohne Leser)` : koerper ? n : `Zeile ${t.slice(0, m.index).split("\n").length}`); // prettier-ignore
            }
        }
        return { gemerkt: [...gemerkt], frei: [...frei] };
    }
    // (rein, A134) DIE LESER DER ERZEUGNISSE EINES KERN-TAUSCHS (Koordinator 15.12. 01:02, drei Zeugen einer Klasse — platz4 :4851:
    // nach dem Tausch von gelaende-core fehlte der See bei −170/−140, Boden 75,05 unter Pegel 76,8 trocken, `_moosGewichtAt` 1 → 0;
    // platz6: `wetterFeldAm` warf 4837-mal nach dem Tausch der phyto-Kerne): im Ruf zur Rufzeit holt jeder Leser die NEUE Funktion,
    // aber was er mit der alten schon gerechnet hat (Chunks, Hydrosphäre, Wald, Gewichte), steht — ein Gedächtnis, dessen Schlüssel den
    // Kern nicht trägt. Darum leitet im Ruf jeder Leser der Zeile neu ab wie im Bauer, nur die Ankunft (`_kernWeltAmOrt`) nicht: der
    // Ruf verlangt sie nie. Band: Erlang/OTP code_change/3 (erlang.org/doc/system/code_loading) — der neue Code bekommt den Zustand,
    // den der alte baute, und leitet ihn um; webpack HMR — die Abhängigen eines Moduls entstehen neu. Mutante „Ruf ohne Leser“: die
    // Regel bis 15.12. (im Ruf nur ein Leser mit Gießer-Urteil)
    static _kernProduktLeser(fall, produkte, giesser = false, mutante = null) {
        const P = Array.isArray(produkte) ? produkte : [];
        if (fall === "bauer") return P;
        if (fall !== "ruf") return [];
        if (mutante === "Ruf ohne Leser") return giesser ? P.filter((p) => p.giesser) : [];
        return P.filter((p) => p.leser !== "_kernWeltAmOrt" || (giesser && p.giesser));
    }
    // (rein, A134) DER NERV DES RUFS: ein Erzeugnis der Zeile, das im Ruf keinen Leser bekam, steht unter dem alten Kern — die Zeile
    // nennt es, sonst null (O(Erzeugnisse), still bis zum Bruch)
    static _kernLeserRiss(fall, produkte, leser) {
        if (fall !== "ruf") return null;
        const L = new Set((leser || []).map((p) => p.leser));
        const fehlt = (produkte || [])
            .filter((p) => p.leser !== "_kernWeltAmOrt" && !L.has(p.leser))
            .map((p) => p.leser);
        return fehlt.length ? `im Ruf ohne Leser: ${fehlt.join(", ")} — ihr Erzeugnis steht unter dem alten Kern (Soll 0) · Täter stamm/studio-bruecke.js _kernProduktLeser` : null; // prettier-ignore
    }
    // (rein, A134) DIE HYDROSPHÄRE NACH DEM BODEN: leitet `_bodenNeu` den Boden neu ab, leitet sie neu ab („neu“) — sie liest die
    // Fläche als Parameter. Mutante „Hydro nach Eingang“: die Regel bis 15.12. (nur wenn die Änderung hydrosphaere/hydroBand nannte)
    static _hydroFolgtBoden(urteil, mutante = null) {
        if (mutante === "Hydro nach Eingang" && urteil && Array.isArray(urteil.betroffen))
            return urteil.betroffen.some((k) => k === "hydrosphaere" || k === "hydroBand") ? "neu" : "steht";
        return "neu";
    }
    // (rein, A134) DIE FAULEN GEDÄCHTNISSE EINES STATISCHEN BAUERS: jeder Name X, den der Text an der Klasse schreibt (`AnazhRealm.X =` ·
    // `this.X =`) UND faul fragt (`if (!?AnazhRealm.X` · `X ||=` · `X ??=` · `X || (X =`) — Satz 8: ein Gedächtnis, dessen Schlüssel das
    // Gesetz nicht trägt, ist wegwerfbar und fällt mit dem Tausch seines Bauers. Band: Vite HMR API (2020) `import.meta.hot.dispose` —
    // der Zustand, den ein Modul baute, fällt mit seinem Tausch. Mutante „Gedächtnis überlebt den Blob“: der Stand vor dem 15.12.
    static _faulStatisch(q, mutante = null) {
        if (mutante === "Gedächtnis überlebt den Blob") return [];
        const s = String(q || "");
        const namen = new Set();
        for (const m of s.matchAll(/\b(?:AnazhRealm|this)\.(_\w+)\s*(?:\|\||\?\?)?=(?!=)/g)) {
            const n = m[1];
            const o = `(?:AnazhRealm|this)\\.${n}`;
            if (new RegExp(`if \\(!?${o}\\b|${o}\\s*(?:\\|\\||\\?\\?)\\s*(?:=|\\(\\s*${o}\\s*=)`).test(s)) namen.add(n);
        }
        return [...namen];
    }
    // DIE GEÄNDERTEN FELDER EINES WERTS (B19, rein): `var k = {` … `};` in beiden Texten, je Zeile genau ein Eintrag `name: wert,`
    // — die Namen, deren Zeile sich änderte, kam oder fiel; null, wo eine Zeile kein Eintrag ist (dann trägt die Änderung alles)
    static _literalFelder(alt, neu, k) {
        const lies = (t) => {
            const a = (t || "").indexOf(`\nvar ${k} = {\n`);
            const e = a < 0 ? -1 : t.indexOf("\n};", a + 1);
            if (e < 0) return null;
            const M = new Map();
            for (const z of t.slice(a + k.length + 10, e).split("\n")) {
                if (/^ {4}\/\/ /.test(z)) continue; // ein Kommentar trägt keinen Wert (eine Änderung nur dort ändert kein Feld)
                const m = /^ {4}([A-Za-z_$][\w$]*): ([^\n]*),$/.exec(z);
                if (!m || M.has(m[1])) return null;
                M.set(m[1], m[2]);
            }
            return M;
        };
        const [A, N] = [lies(alt), lies(neu)];
        if (!A || !N) return null;
        return [...new Set([...A.keys(), ...N.keys()])].filter((n) => A.get(n) !== N.get(n));
    }
    // DER NERV DES GEDÄCHTNIS-LESERS (B19, rein, O(1)): nach dem Leser `g.leser` des Gedächtnisses `g.name` ist sein Wert ein NEUER
    // (`jetzt !== vor`: der Schlüssel trug den neuen Namensraum) und der Leser lebt am Wirt — sonst der Grund des Bruchs, still null
    static gemerktFolgtBruch(g, vor, jetzt, wirt) {
        if (!g || typeof (wirt && wirt[g.leser]) !== "function")
            return `${g && g.name}: kein Leser ${g && g.leser} am Wirt`;
        if (jetzt === vor) return `${g.name}: nach ${g.leser} derselbe Wert wie vor dem Tausch — das Gedächtnis trug den alten Namensraum`; // prettier-ignore
        return null;
    }
    // DER GEMERKTE PLAN IM URTEIL (fluss 20, `GEMERKTE_PLAENE`): welche gemerkten Pläne die Änderung des Buchs `ziel` ({ id, ns,
    // kerne: das Manifest }) erreicht — `betroffen` die Glieder, die sie ändert oder die ein geändertes lesen, `rumpfNeu` ihr Rumpf.
    // Gelesen an der EBENE DER QUELLE (`_buchGlieder` `fest`): fachwerk-core trägt Erklärungen in zwei Einrückungen, die flachste
    // (2, der Körper des Hauses) machte 17 702 von 19 900 Zeilen zum Rumpf — jede Änderung des Buchs hieß „Rumpf“ und hätte jeden
    // Ort neu geplant. Im Buch des Plans (`paare`: je Datei [alt, neu]): der Code der HÜLLE der Quelle (sie und jedes Glied, das sie
    // mittelbar beim Namen liest) ist ein anderer — nie sein Rumpf (eine Anweisung auf oberster Ebene, die ein Gesetz des Plans
    // umschreibt, sähe das Urteil nicht; keine trägt fachwerk-core heute). Aus einem Buch, das es liest (Manifest `liest`): die Hülle
    // nennt den Namensraum des Buchs, und sie ruft ein betroffenes Glied als Glied (`flurKern().flurPlan`) oder sein Rumpf (Export)
    // ist neu. Ein unbekannter Text trifft jede Quelle (nie grün mit altem Plan). → [{ was, leser, treffer: [Quelle] }]
    async _kernPlaene(ziel, paare, betroffen, rumpfNeu) {
        const aus = [];
        const ebeneVon = (t, q) => {
            const m = new RegExp(
                "^([ \\t]*)(?:(?:async\\s+)?function\\*?\\s+|(?:const|let|var)\\s+)" + q + "\\b",
                "m"
            ).exec(t || "");
            return m ? m[1].length : null;
        };
        // die Hülle der Quelle `q` im Text `t`: sie und jedes Glied ihrer Ebene, das sie mittelbar beim Namen liest — ihr Code
        const liest = AnazhRealm._buchWirkung("", "").liest;
        const zerlegt = new Map(); // je Text und Ebene EINE Zerlegung (ortPlan und exportSettlement stehen auf derselben)
        const huelle = (t, q) => {
            const e = ebeneVon(t, q);
            const zk = zerlegt.get(t) || zerlegt.set(t, new Map()).get(t);
            const G = zk.get(e) || zk.set(e, AnazhRealm._buchGlieder(t, e).g).get(e);
            const [h, offen] = [new Set(G.has(q) ? [q] : []), G.has(q) ? [q] : []];
            while (offen.length)
                for (const n of liest(G.get(offen.pop()))) if (G.has(n) && !h.has(n)) (h.add(n), offen.push(n));
            return [...h].map((n) => G.get(n)).join("\n");
        };
        // die Tafel und das Manifest sind Pflicht des Kerns (fluss 21): fehlt eins, urteilte der Tausch „kein Plan betroffen“ und
        // spielte den alten Plan weiter — er fällt ROT beim Namen
        const [P, K] = [AnazhRealm.GEMERKTE_PLAENE, ziel.kerne];
        if (!Array.isArray(P) || !Array.isArray(K))
            throw new Error(
                `KERN-TAUSCH ${ziel.id}: ${!Array.isArray(P) ? "die Tafel GEMERKTE_PLAENE" : "das Kern-Manifest (ziel.kerne)"} fehlt — kein Urteil über die gemerkten Pläne, das alte Buch bleibt`
            );
        for (const Z of P) {
            const zeile = K.find((c) => c && c.id === Z.buch);
            const treffer = new Set();
            if (Z.buch === ziel.id)
                for (const [alt, neu] of paare)
                    for (const q of Z.quellen)
                        if (AnazhRealm._codeKern(huelle(alt, q)) !== AnazhRealm._codeKern(huelle(neu, q)))
                            treffer.add(q);
            if (Z.buch !== ziel.id && zeile && (zeile.liest || []).includes(ziel.id)) {
                const texte = [];
                for (const d of zeile.scripts) texte.push(await this._buchGeladen(d));
                for (const q of Z.quellen) {
                    if (texte.includes(null) || texte.includes(undefined)) {
                        treffer.add(q);
                        continue;
                    }
                    const t = texte.map((x) => huelle(x, q)).join("\n");
                    if (!ziel.ns || !t.includes(ziel.ns)) continue;
                    const ruft = new Set((t.match(/\.[A-Za-z_$][\w$]*/g) || []).map((s) => s.slice(1)));
                    if (rumpfNeu || [...betroffen].some((k) => ruft.has(k))) treffer.add(q);
                }
            }
            if (treffer.size) aus.push({ was: Z.was, leser: Z.leser, treffer: [...treffer] });
        }
        return aus;
    }
    // die Grenze der Körper einer Zeile (`KERN_TAUSCH[id].produkte[].grenze`, nur am Leser `_kernWerkeNeu`): die Glieder, deren Erzeugnis er
    // ganz neu baut
    static _kernKoerperGrenze(T) {
        // `produkte` ist Pflicht jeder Zeile, beide Rufer prüfen die Zeile vorher (fluss 21: bis hier `(T && T.produkte) || []`)
        return new Set(T.produkte.filter((p) => p.leser === "_kernWerkeNeu" && p.grenze).map((p) => p.grenze));
    }
    // DER HEIL-PFAD NACH DEM VERWAISEN (Hülle 24, `kernTausch` im Fall „nichts“): die Leser, die der verwaiste Tausch vielleicht nicht
    // mehr rief, leiten am Buch von jetzt neu ab — die Körper der Rezepte (`_kernWerkeNeu`: der Cache fällt, jeder Bau altert in seinen
    // neuen Körper) und jeder gemerkte Plan des Buchs ganz (`GEMERKTE_PLAENE`, alle Quellen). Eine Ankunft am Ort (`_kernWeltAmOrt`)
    // ruft er nie: sie steht in der Antwort beim Namen. → die Zeile des Heilens
    _kernHeilNeu(id, T) {
        const aus = [];
        for (const p of T.produkte)
            if (p.leser === "_kernWerkeNeu") aus.push(`_kernWerkeNeu ${this._kernWerkeNeu(id)} Bauten`);
            else aus.push(`${p.leser} nicht gerufen (eine Ankunft heilt nur ein Tausch, der sie verlangt)`);
        for (const Z of AnazhRealm.GEMERKTE_PLAENE || [])
            if (Z.buch === id && typeof this[Z.leser] === "function")
                aus.push(`${Z.leser} ${this[Z.leser]([...Z.quellen])} Orte`);
        return aus.join(" · ");
    }
    // DIE FRAGE DER PROBE (werkbank `/probe`, VOR jedem Griff): das Urteil über DIESE Texte (`texte`: Pfad → Inhalt, sonst die Datei
    // von jetzt) — `ankunft`, wenn ein Bauer der Welt sich ändert und die Zeile die Ankunft am Ort trägt; nichts wird angefasst
    async kernUrteil(id, texte = null) {
        const T = AnazhRealm.KERN_TAUSCH[id];
        const hole = async (p) =>
            texte && texte[p] !== undefined
                ? texte[p]
                : (
                      await fetch(new URL(p + "?v=" + AnazhRealm.VERSION, location.href).href, { cache: "no-cache" })
                  ).text();
        const kerne = JSON.parse(await hole("cores.manifest.json"));
        const zeile = kerne.find((c) => c && c.id === id);
        if (!T || !zeile)
            return { fall: "bauer", ankunft: false, geaendert: [], ofen: [], welt: [`${id}: keine Zeile`], plaene: [] };
        const neu = [];
        for (const d of zeile.scripts) neu.push(await hole(d));
        const ns =
            zeile.scripts.length === 1 ? zeile.ns : neu.map((t) => AnazhRealm._kernBuchArt(t, null).ns).find(Boolean); // die Familien vor ihrem Kern tragen keinen
        const u = await this._kernAenderung(zeile.scripts, neu, AnazhRealm._kernKoerperGrenze(T), { id, ns, kerne });
        return { ...u, ankunft: u.fall === "bauer" && T.produkte.some((p) => p.leser === "_kernWeltAmOrt") };
    }
    // DIE ART EINES BUCHS (`kernTausch`): sein Namensraum — die Zeile des Manifests, sonst der Text (`var __xCore =` · `root.__xCore =`)
    // — und, trägt es Top-Level-Bindungen (`const`, `let`, `class`; foundry-core trägt 22), die Liste seiner Top-Level-Namen
    // (`klassisch`, die Hülle zählt sie: `buchNamen`) — ein solches Buch zieht um (`_klassischPlan`)
    static _kernBuchArt(text, ns) {
        const namen = AnazhRealm._huelleGesetz().buchNamen(text);
        const lex = namen.some((x) => x.art === "const" || x.art === "let" || x.art === "class");
        const m = ns ? null : /(?:^var |\b(?:root|self|globalThis)\.)(__\w+Core)\s*=(?!=)/m.exec(text);
        return { ns: ns || (m && m[1]) || null, klassisch: lex ? namen : null };
    }
    // DAS GESETZ DES UMZUGS WOHNT IN DER HÜLLE (schlange1, Schlange A3 + A8): worlds/huelle/huelle.js `klassischPlan` ·
    // `klassischAnnehmen` · `buchNamen` — die Seite jedes Studios und die Welt ziehen ein klassisches Buch nach EINEM Gesetz um (bis
    // hier stand es hier, und jedes Studio lud dasselbe Buch kalt: 34 von 1 089 Zügen der Radeon 8.–9.12.). Fehlt die Hülle, bricht
    // der Tausch laut (fail-closed), nie ein Zwilling hier
    static _huelleGesetz() {
        const H = globalThis.AnazhHuelle;
        if (!H || typeof H.klassischPlan !== "function")
            throw new Error(
                "die Hülle (worlds/huelle/huelle.js) trägt das Gesetz des Umzugs nicht — `klassischPlan` fehlt"
            );
        return H;
    }
    // DER UMZUG EINES KLASSISCHEN BUCHS (`kernTausch`): das Gesetz der Hülle, geladen als Blob-Skript der Seite, gelesen gegen die
    // anderen Bücher der Seite (`_seitenTexte`); nichts fasst die Seite an, bis `_klassischAnnehmen` (nach der Pflicht)
    async _klassischPlan(text, url, namen, eigene) {
        return AnazhRealm._huelleGesetz().klassischPlan({
            text,
            url,
            namen,
            laden: (code, u) => AnazhRealm._skriptLaden(code, u),
            leser: () => this._seitenTexte(eigene),
        });
    }
    static _klassischAnnehmen(p) {
        AnazhRealm._huelleGesetz().klassischAnnehmen(p);
    }
    // DIE LESER DER SCHLÜSSEL `namen` IM STAND NACH DEM ZUG (`kernTausch`, die Pflicht am Zug): je Name die Skripte der Seite und der
    // Faden des Gesetzes (`FADEN_QUELLE.faden`), deren Code ihn als Namen trägt (`x.name`, `name`, `["name"]`) — vom Server, wie er
    // sie jetzt trägt; die Dateien des Buchs (`ohne`) zählen nicht; ob ein Code den Schlüssel DES Namensraums `ns` liest, sagt
    // `_liestSchluessel`. → Map Name → [Datei]
    async _pflichtLeser(namen, ohne, ns) {
        const je = new Map(namen.map((k) => [k, []]));
        const quellen = [...document.scripts]
            .map((s) => (s.getAttribute("src") || "").replace(/\?.*$/, ""))
            .filter((d) => d && /\.js$/.test(d) && !ohne.includes(d));
        // der Faden ist Pflicht (`FADEN_QUELLE`, gelaende-chunks): bis fluss 21 fiel er bei fehlender Tafel still aus der Frage
        const F = AnazhRealm.FADEN_QUELLE.faden;
        if (!ohne.includes(F)) quellen.push(F);
        for (const d of [...new Set(quellen)]) {
            const r = await fetch(new URL(d + "?v=" + AnazhRealm.VERSION, location.href).href, { cache: "no-cache" });
            if (!r.ok) {
                for (const k of namen) je.get(k).push(`${d} (antwortet ${r.status} — ungelesen)`);
                continue;
            }
            const t = AnazhRealm._codeKern(await r.text());
            for (const k of namen) if (AnazhRealm._liestSchluessel(t, ns, k)) je.get(k).push(d);
        }
        return je;
    }
    // LIEST DER CODE `t` DEN SCHLÜSSEL `k` DES NAMENSRAUMS `ns`? (rein, `_pflichtLeser`; A128, platz3 14.12.: der Rücktausch von
    // phyto-core an :4851 scheiterte an „SUKZESSION gelesen von gelaende-fern.js“ und „ENTWURF gelesen von planet-core.js“ — der
    // bloße Name zählte das Feld des Wirts `AnazhRealm.SUKZESSION` und das EIGENE `ENTWURF: {` eines anderen Kerns als Leser).
    // Ein Leser nennt den Namensraum (`root.__phytoCore`; die generischen Leser über alle Kerne prüfen den Schlüssel ohnehin,
    // foundry-bruecke `zk.kern.ENTWURF`) und nennt `k` nicht nur als Feld des Wirts (`AnazhRealm.k`), als eigene Bindung
    // (`const k =`) oder als Schlüssel eines eigenen Literals (`k: {`, `k: k`, `k: "…"`). Ohne `ns` zählt der Name allein.
    // Mit `ns` liest ein Code `k` nur AM Namensraum: `ns.k`, `ns?.k`, `ns["k"]` oder an einer Bindung, die ihn hält (`const PC =
    // self.__phytoCore; … PC.k`); der zweite Rücktausch an :4851 scheiterte an „ENTWURF gelesen von worlds/huelle/huelle.js“ —
    // huelle nennt `__phytoCore` (:3431) und liest `k.ENTWURF` nur im generischen Gang über alle Kerne (:1805, `|| {}`).
    static _liestSchluessel(t, ns, k) {
        const esc = (w) => w.replace(/[$.]/g, "\\$&");
        const wort = (w) => new RegExp(`(?<![\\w$])${esc(w)}(?![\\w$])`);
        if (!wort(k).test(t)) return false;
        if (ns && !wort(ns).test(t)) return false;
        const e = esc(k);
        const eigen = new RegExp(
            `AnazhRealm\\.${e}(?![\\w$])|\\b(?:const|let|var|function|class)\\s+${e}(?![\\w$])|` +
                `(?<![\\w$.])${e}\\s*:\\s*(?:[{\\[("'\`\\d-]|function\\b|${e}(?![\\w$]))`,
            "g"
        );
        const s = t.replace(eigen, " ");
        if (!ns) return wort(k).test(s);
        const halter = new Set([ns]);
        const bindung = new RegExp(`([\\w$]+)\\s*=(?!=)[^;=\\n]*?(?<![\\w$])${esc(ns)}\\s*(?=[;,)\\n]|$)`, "g");
        for (let m; (m = bindung.exec(s));) halter.add(m[1]);
        const h = [...halter].map(esc).join("|");
        const am = new RegExp(
            `(?<![\\w$])(?:${h})\\s*(?:\\?\\.|\\.)\\s*${e}(?![\\w$])|(?<![\\w$])(?:${h})\\s*\\[\\s*["'\`]${e}["'\`]\\s*\\]`
        );
        const zerlegt = new RegExp(
            `\\{[^{}]*(?<![\\w$])${e}(?![\\w$])[^{}]*\\}\\s*=\\s*[^;\\n]*(?<![\\w$])(?:${h})(?![\\w$])`
        );
        return am.test(s) || zerlegt.test(s);
    }
    // DIE TEXTE DER ANDEREN BÜCHER DER SEITE (`_klassischPlan`: wer liest eine Bindung am Wirt?) — jedes Skript der Seite außer `ohne`
    async _seitenTexte(ohne) {
        const aus = [];
        for (const s of document.scripts) {
            const src = s.getAttribute("src");
            if (!src) aus.push(s.textContent || "");
            else if (
                /^((stamm|worlds\/[\w-]+)\/)?[\w-]+\.js(\?|$)/.test(src) &&
                !ohne.includes(src.replace(/\?.*$/, ""))
            )
                aus.push(await (await fetch(src)).text());
        }
        return aus;
    }
    // DIE LISTEN DES RUMPFS (rein, `_kernAenderung` — der Ruf zur Rufzeit): die Zeilen des Rumpfs als Code (`_codeKern`), getrennt in
    // die Namen seiner Listen — je Zeile EIN Name `k` oder `k: k` in einem Export (`Object.assign(N, {`, `__xCore = {`) oder im Lesen
    // der Naht (`const {`) — und den Rest. Nur ein Rumpf, dessen Rest gleich bleibt, ändert nichts als Namen. Gezählt werden die
    // Klammern je Zeile (Zeichenketten leer); eine Liste in EINER Zeile ist Rest (ihr Wechsel bleibt ein Rumpf-Wechsel)
    static _rumpfListen(rumpf) {
        const auf = /(?:Object\.assign\([\w$.]+, ?|(?:^|[\s.])__\w+Core ?= ?|^(?:const|let|var) ?)\{$/;
        const eintrag = /^([A-Za-z_$][\w$]*)(?: ?: ?\1)?,?$/;
        const [stapel, rest, namen] = [[], [], new Set()];
        for (const z of AnazhRealm._codeKern(rumpf.join("\n")).split("\n")) {
            const c = z.trim();
            if (!c) continue;
            const m = stapel.length && stapel[stapel.length - 1] ? eintrag.exec(c) : null;
            if (m) {
                namen.add(m[1]);
                continue;
            }
            rest.push(c);
            const q = c.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""');
            const netto = (q.match(/[{([]/g) || []).length - (q.match(/[})\]]/g) || []).length;
            if (netto < 0) stapel.splice(Math.max(0, stapel.length + netto));
            else if (netto > 0) {
                for (let j = 1; j < netto; j++) stapel.push(false);
                stapel.push(auf.test(q));
            }
        }
        return { rest, namen };
    }
    // DER HALTER EINER ALTEN FUNKTION (`_kernAenderung`, der Ruf zur Rufzeit): je Name `namen` (eine exportierte Funktion der
    // Namensräume `raeume`, deren Code sich ändert), wer ihre alte Fassung über den Tausch hinaus hielte — (1) ein Feld am Wirt
    // (AnazhRealm, die Welt, `state`; die Linse `_kernAltHalter`, hier VOR dem Tausch und je Name), (2) im Code der Seite und des
    // Fadens des Gesetzes (wie `_pflichtLeser`, die Dateien der Zeile `ohne` zählen nicht — sie laden im selben Zug neu): JEDE Zeile,
    // gleich wie tief, die den Namen als WERT nimmt statt ihn zu rufen (`k(`) — der Rückruf (`setInterval(P.k)`, `addEventListener(…,
    // P.k)`, `requestAnimationFrame`), `.bind`, die Liste der Werfer, die Map der Leser, `const f = P.k` (Koordinator 7.12.: der
    // Halter, den eine Ebene nicht sieht, spielte still alt weiter); und eine Zeile auf der Ebene des Ladens (kein Funktionsleib
    // umschließt sie — die erste Probe nannte `const tc = globalThis.__terrainCore` IN `AnazhRealm._x = function () {` einen Halter),
    // die den Namensraum selbst bindet (`X = …__xCore;`). DIE GRENZE (laut im Urteil, `RUF_GRENZE`):
    // ein Closure TIEFER, das den Namensraum selbst über seinen Ruf hinaus fängt (`const P = __xCore; this.cb = () => P.k()`), sieht
    // kein Text — die Linse nach dem Tausch (`_kernAltHalter`) sieht nur Felder. → Map Name → [wo]
    async _rufHalter(namen, ohne, raeume) {
        const je = new Map(namen.map((k) => [k, []]));
        for (const ns of raeume) {
            const a = globalThis[ns];
            if (!a) continue;
            for (const k of namen) {
                if (typeof a[k] !== "function") continue;
                for (const [wo, o] of [
                    ["AnazhRealm", AnazhRealm],
                    ["Welt", this],
                    ["state", this.state],
                ])
                    for (const x of Object.keys(o || {})) if (o[x] === a[k]) je.get(k).push(`${wo}.${x}`);
            }
        }
        const quellen = [...document.scripts]
            .map((s) => (s.getAttribute("src") || "").replace(/\?.*$/, ""))
            .filter((d) => d && /\.js$/.test(d) && !ohne.includes(d));
        const F = AnazhRealm.FADEN_QUELLE.faden;
        if (!ohne.includes(F)) quellen.push(F);
        const nennt = (k) => new RegExp(`(?<![\\w$])${k.replace(/\$/g, "\\$")}(?![\\w$])`, "g");
        for (const d of [...new Set(quellen)]) {
            const r = await fetch(new URL(d + "?v=" + AnazhRealm.VERSION, location.href).href, { cache: "no-cache" });
            if (!r.ok) {
                for (const k of namen) je.get(k).push(`${d} (antwortet ${r.status} — ungelesen)`);
                continue;
            }
            const t = await r.text();
            if (!namen.some((k) => t.includes(k)) && !raeume.some((ns) => t.includes(ns))) continue;
            const zeilen = t.split("\n");
            // DIE EBENE DES LADENS je Zeile: keine offene Klammer eines Funktionsleibs umschließt sie (`function … {`, `=> {`, eine
            // Methode `name(…) {`) — die Hülle `(function (root) {` in Spalte 0 läuft beim Laden und zählt nicht als Leib; gezählt
            // werden die Klammern je Zeile, Zeichenketten leer
            const stapel = [];
            const leib =
                /(?:\bfunction\b[^{]*|=>\s*|^(?:static\s+)?(?:async\s+)?(?:get\s+|set\s+)?[\w$]+\s*\([^)]*\)\s*)\{$/;
            zeilen.forEach((z, i) => {
                const c = z.trim();
                if (!c || /^(?:\/\/|\/\*|\*)/.test(c)) return;
                const tief = stapel.includes(true);
                const k0 = c
                    .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\\n]|\\.)*`/g, '""')
                    .replace(/\s\/\/.*$/, "");
                const netto = (k0.match(/[{([]/g) || []).length - (k0.match(/[})\]]/g) || []).length;
                if (netto < 0) stapel.splice(Math.max(0, stapel.length + netto));
                else if (netto > 0) {
                    for (let j = 1; j < netto; j++) stapel.push(false);
                    stapel.push(leib.test(k0) && !(z === c && /^[;!]?\(/.test(c)));
                }
                // Zeichenketten leer, der Kommentar am Ende fällt, der Schlüssel eines Objekts (`{ k: …`) ist kein Wert
                const q = c
                    .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\\n]|\\.)*`/g, '""')
                    .replace(/\s\/\/.*$/, "")
                    .replace(/(^|[{,])(\s*)[\w$]+(\s*):(?!:)/g, "$1$2$3:");
                for (const k of namen)
                    for (const m of q.matchAll(nennt(k)))
                        if (!/^\s*\(/.test(q.slice(m.index + k.length))) je.get(k).push(`${d}:${i + 1}`);
                if (tief) return;
                for (const ns of raeume)
                    if (new RegExp(`=\\s*(?:[\\w$]+\\.)*${ns}\\s*[;,]?$`).test(q))
                        for (const k of namen) je.get(k).push(`${d}:${i + 1} (hält ${ns})`);
            });
        }
        for (const [k, wo] of je) je.set(k, [...new Set(wo)]);
        return je;
    }
    // DER HEISSE TAUSCH EINES STAMM-BUCHS (heiss-tausch-2; Wort des Schöpfers 3.12.: „im system arbeiten … alles fällt weg durch die
    // selbsthaltung“): die Seite liest `datei` (stamm/<buch>.js) wie der Server sie JETZT trägt und führt sie ein zweites Mal aus —
    // in einer Hülle, deren Naht-Ruf `_stammZonen` der Tausch selbst hält (die Naht bleibt byte-gleich, scripts/lib/stamm.cjs): das
    // GESETZ des Buchs (Methoden, Accessoren, Zahlen, gefrorene Tafeln, `AnazhRealm.X` des Buchs) ist danach das neue, sein ZUSTAND
    // (jedes veränderliche statische Feld und jede veränderliche `AnazhRealm.X`; die Welt selbst, `this` und `state`) bleibt — der
    // nächste Ruf jeder Methode läuft im neuen Text (Erlang/OTP `code_change`: zwei Fassungen, der voll qualifizierte Ruf nimmt die
    // neue, der Zustand wandert). Bis hier lud jede Landung eines Stamm-Buchs die Seite neu (Folge-Welt 3.12.: ≈ 30 von 37 Folgen
    // kalt, siedlung-bewohner 11×). Ein Glied gehört dem Buch, das es zuletzt trug (`_stammGlieder`; vor dem ersten Tausch die Klasse
    // der Seite) — ein neues Glied, das ein ANDERES Buch trägt, bleibt ein Zwilling und bricht laut.
    // FAIL-CLOSED: ein Text, der beim Laden wirft, ein Buch ohne Naht-Ruf, ein Zwilling — jeder Griff geht zurück (`rueck`, die
    // Tafel von AnazhRealm), das alte Buch bleibt ganz, der Grund steht beim Namen (der EINE Melder und das rote Banner).
    // EIN WURF, DER KEIN BRUCH DES TAUSCHS IST (ein TypeError, eine SecurityError aus der Prüfung selbst), nennt seine Stelle: die
    // Antwort der Tür trägt nur die Zeile des Fehlers — „Blocked a frame … isObject3D“ fiel 7.12. zweimal (netz5 Akt 182, netz6 Akt
    // 226) ohne Ort, die Suche nach dem Täter ging über Kandidaten
    async stammTausch(datei, inReihe = false, getragen = null) {
        if (!inReihe)
            return this._tauschReihe(datei, () =>
                this.stammTausch(datei, true).catch((e) => {
                    const m = String((e && e.message) || e);
                    if (/^STAMM-TAUSCH /.test(m) || !e || !e.stack) throw e;
                    const ort = String(e.stack)
                        .split("\n")
                        .filter((z) => /^\s+at /.test(z))
                        .slice(0, 3)
                        .map((z) => z.trim().replace(/\(?(?:blob:)?https?:\/\/[^/]+\//, "("))
                        .join(" ← ");
                    throw new Error(`${m} — bei ${ort}`);
                })
            );
        const t0 = performance.now();
        // die Linse der verdeckten Methoden, gegriffen VOR der Naht: tauscht das Buch sich selbst zurück, nimmt die Naht sie vom Prototyp
        const verdecktLinse = this._stammVerdeckt;
        const bruch = (grund) => {
            const text = "STAMM-TAUSCH " + datei + ": " + grund + " — das alte Buch bleibt";
            this._bruchMelden(text);
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-banner", { kern: datei, grund }));
            return new Error(text);
        };
        // eine Studio-Seite der Welt (worlds/…) und ein Prozessor des Klangs (*.worklet.js) tauschen durch `_seitenTeilTausch`
        if (/^[\w-]+-bruecke\.js$/.test(String(datei))) return this._brueckeTausch(datei, bruch, t0);
        if (AnazhRealm._seitenTeil(datei)) return this._seitenTeilTausch(datei, bruch, t0);
        const entwurf = /^artifacts\/entwurf\/([a-z0-9_-]+)\/index\.html$/.exec(String(datei));
        if (entwurf) return this._entwurfSeiteTausch(datei, entwurf[1], bruch, t0);
        // ein Buch ist, was die Seite als Skript lädt: stamm/<buch>.js oder ein Buch der Wurzel (welt-licht.js); die Naht lädt kalt;
        // der Faden des Gesetzes (voxel-worker.js) ist kein Skript der Seite — er tauscht durch `fadenTausch`
        // DER PFAD AB DER WURZEL DER WELT (takt 32): die Seite der Welt steht an ihr, eine Studio-Seite mit dem Stamm (worlds/bild)
        // nennt sie als Basis des Dokuments (`<base>`) und lädt die Bücher mit voller Adresse — verglichen wird der Pfad der Adresse
        // DIE WURZEL IST DER ORT DES KERNS, NIE DIE BASIS DES DOKUMENTS (speichern1 9.12.): eine Studio-Seite ohne `<base>`
        // (worlds/koerperstudio) lädt den Stamm ihrer Bühne von der Wurzel der Welt (huelle `weltEngine`), der Tausch suchte ihn unter
        // worlds/koerperstudio/stamm/ — jedes Stamm-Buch hieß „kein tauschbares Buch der Seite“ (Radeon 9.12.: 718 Züge, siedlung-ort
        // 622, koerper-leib 31), das alte Buch blieb, und der Halter zog dasselbe Speichern alle 6 s neu
        const basis = AnazhRealm.stammWurzel(
            [...document.scripts].map((s) => s.src),
            AnazhRealm.KERN_BUCH
        );
        if (!basis)
            throw bruch(`die Seite trägt ${AnazhRealm.KERN_BUCH} nicht als Skript — die Wurzel der Welt ist unbekannt`);
        const pfad = (u) => new URL(u, basis).pathname;
        const wurzel = /^[\w-]+\.js$/.test(String(datei));
        const geladen = [...document.scripts].some((s) => !!s.getAttribute("src") && pfad(s.src) === pfad(datei));
        if ((!wurzel && !/^stamm\/[\w-]+\.js$/.test(String(datei))) || !geladen) {
            const nerv = AnazhRealm.stammPfadBruch(
                [...document.scripts].map((s) => s.src),
                datei,
                basis
            );
            if (nerv) this._bruchMelden(nerv);
            throw bruch("kein tauschbares Buch der Seite (stamm/<buch>.js oder ein Buch der Wurzel)");
        }
        // der Text, den die Seite JETZT trägt (vor dem Abruf des neuen: der Abruf schreibt den Speicher des Browsers neu)
        const kern = datei === AnazhRealm.KERN_BUCH;
        const altText = wurzel || kern ? await this._buchGeladen(datei) : null;
        const url = new URL(datei + "?v=" + AnazhRealm.VERSION, basis).href;
        // `getragen`: der Text, den die Seite schon trägt (ein Leser der Wurzel bindet neu, `_wurzelTausch`) — nie der des Servers
        let text = getragen;
        if (text == null) {
            const antwort = await fetch(url, { cache: "no-cache" });
            if (!antwort.ok) throw bruch(url + " antwortet " + antwort.status);
            text = await antwort.text();
        }
        if (wurzel) return this._wurzelTausch(datei, url, text, bruch, t0, altText);
        const A = AnazhRealm;
        if (!Object.prototype.hasOwnProperty.call(A, "_stammGlieder"))
            Object.defineProperty(A, "_stammGlieder", { value: new Map(), enumerable: false });
        const reg = A._stammGlieder;
        // DIE NAHT TAUSCHT SICH SELBST (takt 15; Wort des Schöpfers 6.12. ≈ 20:14: „die werkstatt startet noch zu oft neu, nicht mit
        // hotswaps“): der Kern (`KERN_BUCH`, die Klasse selbst) läuft als Zone `AnazhRealm_kern` (`_kernZone`) durch DIESELBE Hülle wie
        // jedes Buch — seine Methoden und Accessoren tauschen, sein Zustand bleibt. Was eine lebende Welt nicht nachholen kann, lädt
        // laut beim Namen: der Konstruktor (die Felder der EINEN Instanz entstanden einmal), die Naht `_stammZonen` und die Wache des
        // Boots davor. Der Profi: Erlang/OTP (Compilation and Code Loading) — zwei Fassungen eines Moduls zugleich, der Code-Server
        // ist selbst ein Modul; Unreal Live Coding tauscht Funktionsrümpfe, nie das Layout einer Klasse und nie ihren Konstruktor.
        // Bis hier lud JEDE Landung an stamm/dirigent-kern.js die Meister-Welt für alle neu (6.12. 20:54, Bauten erst nach 94 s).
        let kernRoh = null;
        if (kern) {
            if (altText == null) return { datei, neuLaden: "der Kern: der Text des Ladens fehlt (`_buchTexte`, die Tür legt ihn)", alt: [] }; // prettier-ignore
            const [za, zn] = [A._kernZone(altText), A._kernZone(text)];
            if (za.fehlt || zn.fehlt) return { datei, neuLaden: `der Kern: ${za.fehlt || zn.fehlt}`, alt: [] };
            const fest = ["konstruktor", "naht", "boot"].filter((k) => A._codeKern(za[k]) !== A._codeKern(zn[k]));
            if (fest.length) return { datei, neuLaden: `der Kern wechselt, was nur ein Laden trägt: ${fest.join(", ")}`, alt: [] }; // prettier-ignore
            // die Glieder der Fassung, die die Seite trägt (einmal, vor dem ersten Tausch des Kerns): ihr Text als Zone, ohne Wirkung
            if (!reg.has("AnazhRealm_kern")) {
                await A._skriptLaden(
                    `globalThis.__kernAlt = (function (AnazhRealm, _stammZonen) {${za.zone}\nreturn AnazhRealm_kern;\n})({}, () => {});`,
                    url
                );
                const K = globalThis.__kernAlt;
                delete globalThis.__kernAlt;
                const ohne0 = ["constructor", "length", "name", "prototype"];
                reg.set("AnazhRealm_kern", {
                    proto: new Set(Reflect.ownKeys(K.prototype).filter((k) => !ohne0.includes(k))),
                    stat: new Set(Reflect.ownKeys(K).filter((k) => !ohne0.includes(k))),
                });
            }
            [kernRoh, text] = [text, zn.zone];
        }
        const zustandWert = (v) => v !== null && typeof v === "object" && !Object.isFrozen(v);
        const tafel = new Map(Reflect.ownKeys(A).map((k) => [k, Object.getOwnPropertyDescriptor(A, k)]));
        const namen = [...text.matchAll(/^class (AnazhRealm_\w+)\b/gm)].map((m) => m[1]);
        // DER LETZTE KALTE WEG EINES GESETZES (platz7 9.12., FUND 47b4d055d3): ein Gesetz an AnazhRealm ist ein Glied seiner Zone
        // (`static get X()` der Klasse, ECMA-262 ClassDefinitionEvaluation: configurable true) — die Naht trägt es wie jede Methode, jeder
        // nächste Tausch nimmt es heiß. Bis hier standen 17 Gesetze in sechs Büchern als `Object.defineProperty(ies)(AnazhRealm, …)` ohne
        // configurable (MDN/ECMA: Default false, ein solcher Accessor wechselt get/set nie, TypeError auch bei gleichem Text) — eine Welt,
        // die sie so lud, trägt sie fest. Trägt die Zone des neuen Texts ein statisches Glied, das hier fest steht (kein Glied einer Zone
        // steht je fest), lädt die Welt EINMAL (`neuLaden` beim Namen, kern-heiss `buchUebergang`), bevor der Text läuft, danach heiß
        const fest = [...new Set([...text.matchAll(/^ {4}static\s+(?:async\s+)?(?:get\s+|set\s+)?\*?([A-Za-z_$][\w$]*)\s*[(=;]/gm)].map((m) => m[1]))].filter((k) => !["length", "name", "prototype"].includes(k) && (Object.getOwnPropertyDescriptor(A, k) || {}).configurable === false); // prettier-ignore
        if (fest.length) return { datei, neuLaden: `${fest.join(", ")} steht in dieser Welt nicht konfigurierbar (geladen vor dem Gesetz der Zone) — die Welt lädt EINMAL, danach heiß`, alt: [] }; // prettier-ignore
        const T = (globalThis.__stammTausch = { alt: {}, rueck: [], glieder: [], gerufen: false });
        const ohne = ["constructor", "length", "name", "prototype"];
        const def = Object.defineProperty; // die echte Einzahl: der Lauf des Buchs hält `Object.defineProperty` kurz selbst (unten)
        const glieder = (Z) => ({
            proto: new Set(Reflect.ownKeys(Z.prototype).filter((k) => !ohne.includes(k))),
            stat: new Set(Reflect.ownKeys(Z).filter((k) => !ohne.includes(k))),
        });
        const setze = (ort, k, d) => {
            T.rueck.push([ort, k, Object.getOwnPropertyDescriptor(ort, k) || null]);
            if (d) def(ort, k, d);
            else delete ort[k];
        };
        // DIE NAHT DES TAUSCHS — dieselbe Ordnung wie `_stammZonen` (erst Methoden und Accessoren, dann die statischen Felder)
        T.zonen = (Ziel, zonen) => {
            T.gerufen = true;
            const eigen = zonen.map((Z) => {
                const vor = T.alt[Z.name];
                const alt = reg.get(Z.name) || (vor ? glieder(vor) : { proto: new Set(), stat: new Set() });
                return { Z, alt, neu: glieder(Z) };
            });
            const tragen = (quelle, ziel, mein, felder) => {
                for (const k of Reflect.ownKeys(quelle)) {
                    if (ohne.includes(k)) continue;
                    const d = Object.getOwnPropertyDescriptor(quelle, k);
                    if (felder !== (d.enumerable === true)) continue;
                    const da = Object.prototype.hasOwnProperty.call(ziel, k);
                    if (da && !mein.has(k))
                        throw new Error(`Stamm-Zwilling: ${String(k)} (${quelle.name || quelle.constructor.name})`);
                    if (felder && da && zustandWert(ziel[k])) continue;
                    setze(ziel, k, d);
                }
            };
            for (const { Z, alt } of eigen) {
                tragen(Z.prototype, Ziel.prototype, alt.proto, false);
                tragen(Z, Ziel, alt.stat, false);
            }
            for (const { Z, alt } of eigen) tragen(Z, Ziel, alt.stat, true);
            // was die alte Fassung trug und die neue nicht mehr, fällt (das Gesetz ist das neue, kein Rest der alten)
            for (const { Z, alt, neu } of eigen) {
                for (const k of alt.proto) if (!neu.proto.has(k)) setze(Ziel.prototype, k, null);
                for (const k of alt.stat) if (!neu.stat.has(k)) setze(Ziel, k, null);
                T.glieder.push([Z.name, reg.get(Z.name) || null]);
                reg.set(Z.name, neu);
            }
        };
        const zurueck = () => {
            for (let i = T.rueck.length - 1; i >= 0; i--) {
                const [ort, k, d] = T.rueck[i];
                if (d) Object.defineProperty(ort, k, d);
                else delete ort[k];
            }
            for (let i = T.glieder.length - 1; i >= 0; i--) {
                const [name, alt] = T.glieder[i];
                if (alt) reg.set(name, alt);
                else reg.delete(name);
            }
            for (const k of Reflect.ownKeys(A)) if (!tafel.has(k)) delete A[k];
            for (const [k, d] of tafel) {
                const jetzt = Object.getOwnPropertyDescriptor(A, k);
                if (jetzt && (jetzt.configurable || jetzt.writable)) Object.defineProperty(A, k, d);
            }
        };
        // EIN GESETZ DER ALTEN FORM (`Object.defineProperty(AnazhRealm, "KOERPER_DIAL_MAP", { get })` ohne configurable — die Linie trägt
        // keines mehr, die Probe kern-heiss (d) hält jeden Kopf, der eines bringt; es reist noch im Text eines Baums vor seinem Rebase und
        // in der Geschichte der Tür, die ihn nach einem Laden nachspielt): die Hülle reicht dem Buch ein `Object`, dessen `defineProperty`
        // an AnazhRealm einen gleichen Getter stehen lässt (dasselbe Gesetz, nichts zu tauschen) und einen geänderten beim Namen bricht —
        // ohne sie warf jeder zweite Tausch eines solchen Texts „Cannot redefine property: KOERPER_DIAL_MAP“. Die MEHRZAHL
        // (`Object.defineProperties(AnazhRealm, { ARMOR_STAT_WEIGHT: { get }, … })`) geht je Schlüssel durch DIESELBE Einzahl
        const einzahl = (ziel, name, d) => {
            const jetzt = Object.getOwnPropertyDescriptor(ziel, name);
            if (ziel !== A || !jetzt || jetzt.configurable) return def(ziel, name, d);
            if (["get", "set", "value"].every((f) => String(jetzt[f]) === String(d[f]))) return ziel;
            throw new TypeError(
                `${String(name)} steht nicht konfigurierbar und trägt ein neues Gesetz — ein Gesetz an AnazhRealm ist ein \`static get\` seiner Zone`
            );
        };
        // die Mehrzahl nach ihrem Gesetz (ECMA-262 ObjectDefineProperties): die eigenen aufzählbaren Schlüssel des Deskriptor-Objekts
        const mehrzahl = (ziel, ds) => {
            for (const k of Reflect.ownKeys(ds))
                if (Object.getOwnPropertyDescriptor(ds, k).enumerable) einzahl(ziel, k, ds[k]);
            return ziel;
        };
        // KEINE FASSUNG HÄLT IHRE VORGÄNGERIN (fluss 3, 4.12.: die Meister-Welt starb 20:37 am V8-OOM „young object promotion failed“
        // in einem Isolat von 137 MB bei 17,7 GB freiem Commit — der Käfig der Zeiger, 4 GB für ALLE Isolate der Seite (V8 docs
        // pointer-compression, shared cage), war voll): bis hier reichte die Hülle dem Buch ein `Object` als Proxy, und jede Methode der
        // neuen Fassung las ihn — der Proxy hielt den Raum dieses Tauschs (`T.rueck`: jede alte Methode, `tafel`: jedes Feld von
        // AnazhRealm samt der Caches, die der Tausch fallen ließ), die alte Methode den Raum des Tauschs davor: in node 20 Tausche,
        // 20 von 20 alten Fassungen lebendig nach GC. Jetzt hält die Hülle `Object.defineProperty(ies)` NUR für den synchronen Lauf
        // des Texts selbst und gibt sie im `finally` zurück — die Methoden lesen das echte `Object`, die alte Fassung fällt mit dem GC
        T.objekt = { defineProperty: einzahl, defineProperties: mehrzahl };
        // die Klassen der Seite vor dem ersten Tausch: ihr Name steht nur im globalen Gültigkeitsraum, die Hülle liest ihn AUSSEN —
        // und in DERSELBEN Zeile wie die erste des Buchs: ein Wurf nennt die Zeile der Datei
        const vorn = namen.map((n) => `__T.alt.${n} = typeof ${n} === "function" ? ${n} : null;`).join(" ");
        try {
            await AnazhRealm._skriptLaden(
                `{ const __T = globalThis.__stammTausch; ${vorn} const __O = [Object.defineProperty, Object.defineProperties]; [Object.defineProperty, Object.defineProperties] = [__T.objekt.defineProperty, __T.objekt.defineProperties]; try { (function (_stammZonen) {${text}\n})(__T.zonen); } finally { [Object.defineProperty, Object.defineProperties] = __O; } }`,
                url
            );
            if (!T.gerufen) throw new Error("der Text trägt keinen Naht-Ruf (_stammZonen)");
            // das Buch, wie die Seite es nun trägt (der Kern als ganzer Text): ein Leser der Wurzel bindet mit IHM neu (`_wurzelTausch`)
            (this._buchTexte || (this._buchTexte = new Map())).set(datei, kernRoh != null ? kernRoh : text);
        } catch (e) {
            zurueck();
            throw bruch("der neue Text wirft beim Laden — " + ((e && e.message) || e));
        } finally {
            delete globalThis.__stammTausch;
        }
        // DAS NEU-GIESSEN ÜBER DIE BILDER (A143b, 15.12.: der Rücktausch von sieben Büchern hielt an :4851 EIN Bild 2 476 ms, die
        // Meister-Welt 802 ms — alles nach dem Laden lief im onload des Skripts, Urteil, Merker, jeder Faden in EINER Aufgabe): nach
        // jeder Stufe gibt der Tausch das Bild frei, sobald seine Arbeit seit dem letzten Bild 16 ms trägt (RAIL, Google 2015: 50 ms
        // je Aufgabe, ein Bild 16 ms) — wie `atme` im Kern-Tausch; die Stufen mit ms stehen in der Antwort (`stufen`)
        const stufen = new Map();
        let [stufeSeit, atemSeit] = [performance.now(), performance.now()];
        const atme = async (wo) => {
            const jetzt = performance.now();
            stufen.set(wo, (stufen.get(wo) || 0) + jetzt - stufeSeit);
            stufeSeit = jetzt;
            if (jetzt - atemSeit < 16) return;
            await new Promise((r) => setTimeout(r, 0));
            stufeSeit = atemSeit = performance.now();
        };
        // DER TAKT LEGT SICH NEU AUS (A136): der Renderer hält die Closure, die `startEternalLoop` band — trägt die Welt einen Takt,
        // den nicht der Text am Prototyp band (ein Zug an `startEternalLoop`, oder der Boot vor dem Text: `_taktVon` ist das Gedächtnis,
        // sein Schlüssel der Text), legt der Tausch ihn hier einmal neu aus: die Uhr `_loopZeit` läuft stetig, eine Linse am Takt
        // bleibt ihr; sonst führe die Welt den alten Leib still bei grüner Antwort. Band: Vite HMR `accept` ersetzt den Rückruf, nie die Seite
        const taktText = String(AnazhRealm.prototype.startEternalLoop);
        const taktNeu = !!this._takt && this._taktVon !== taktText;
        if (taktNeu) {
            const [uhr, linse, alt] = [this._loopZeit, this._gameLoopTick, this._takt];
            this.startEternalLoop();
            if (Number.isFinite(uhr)) this._loopZeit = uhr; // ein Takt vor `_loopLeib` hielt seine Uhr im Abschluss: dann gilt die neue
            if (linse !== alt) this._gameLoopTick = linse;
        }
        if (this._takt) this._taktVon = taktText;
        await atme("takt");
        // DER ZUSTAND DES BUCHS BLEIBT: eine Zeile `AnazhRealm.X = …` des Buchs, die ein veränderliches Feld neu setzte (eine Liste,
        // ein Gedächtnis), nimmt das alte zurück — was das Buch hält, ist nicht sein Gesetz
        let zustand = 0;
        for (const [k, d] of tafel) {
            const jetzt = Object.getOwnPropertyDescriptor(A, k);
            if ("value" in d && zustandWert(d.value) && jetzt && jetzt.value !== d.value && jetzt.writable) {
                A[k] = d.value;
                zustand++;
            }
        }
        const verdeckt = typeof verdecktLinse === "function" ? verdecktLinse.call(this, T.rueck, text) : [];
        await atme("zustand");
        // DIE ERZEUGNISSE DES ALTEN GESETZES (`_dslEffectsCache`, ein Memo einer Tafel): was das Buch selbst faul baut und beim Namen
        // Cache oder Memo nennt (`if (this.X) return this.X`, `this.X || (this.X = …)`, `??=`, `||=`), fällt am Tausch — der nächste
        // Leser baut es aus dem neuen Gesetz; sein Name steht in der Antwort (`neu`), nie still alt
        const faul = new Set();
        for (const m of text.matchAll(
            /\b(this|AnazhRealm)\.(_\w+(?:Cache|Memo))\b(?:\s*(?:\|\||\?\?)=| \|\| \(\1\.\2 =)|if \((this|AnazhRealm)\.(_\w+(?:Cache|Memo))\) return \3\.\4\b/g
        ))
            faul.add((m[1] || m[3]) + "." + (m[2] || m[4]));
        // — ein Register (Map, Set: die Eigentümerschaft der Ofen-Güsse in `_tierOfenMemo`, die rohen Güsse in `_ofenRohMemo`) hält
        // Gegossenes, das ein Leib trägt: es bleibt, bis sein Halter geht — gefüllt steht es als ALT im Bruch-Buch, mit Zahl; ein
        // WeakMap-Memo (`_leibVolumenMemo`) hält nur Gerechnetes und fällt wie jeder Cache
        // — GEGOSSEN heißt: ein Netz, eine Geometrie, ein Stoff, eine Textur, ein Puffer, ein Ofen-Guss, auch eine Ebene tief; ein
        // Register OHNE Gegossenes (`_gesetzStromMemo`: das Gesetz, das der Strom las; `_torGesetzMemo`) hält nur Gerechnetes und fällt
        // wie jeder Cache (fluss 2, 4.12.: jeder Schub von dienst.js stand ROT an „alt bleibt … _gesetzStromMemo (82)“)
        const gegossen = (v) =>
            !!v &&
            typeof v === "object" &&
            !AnazhRealm._fensterFremd(v) &&
            !!(v.isObject3D || v.isBufferGeometry || v.isMaterial || v.isTexture || v.__ofen || ArrayBuffer.isView(v));
        const haeltGuss = (m) =>
            [...m.values()].some(
                (v) => gegossen(v) || (!!v && typeof v === "object" && Object.values(v).some(gegossen))
            );
        const [neu, bleibt] = [[], []];
        // WAS ALT BLEIBT, STEHT MIT SEINEN STÜCKEN (wetter 5.12.: jeder Tausch von stoff-karte.js stand ROT an „alt bleibt … r._kartenAtlas
        // (1 Stoff)“, auch wenn ein Faden den Atlas neu baute — die Liste entstand VOR dem Faden): je Eintrag das Glied und die Stücke,
        // die es jetzt hält; nach den Fäden und der Ankunft bleibt nur, wessen altes Stück das Glied NOCH hält
        const istStoff = (v) => typeof THREE !== "undefined" && v instanceof THREE.Material;
        const stueckVon = (v) => !!v && typeof v === "object" && (gegossen(v) || istStoff(v));
        const behaelter = (v) => v instanceof Map || v instanceof Set || Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype; // prettier-ignore
        const gussVon = (v) =>
            !v || typeof v !== "object"
                ? []
                : stueckVon(v)
                  ? [v]
                  : behaelter(v)
                    ? [...(v instanceof Map || v instanceof Set ? v.values() : Object.values(v))].flatMap((x) => stueckVon(x) ? [x] : x && typeof x === "object" && behaelter(x) ? Object.values(x).filter(stueckVon) : []) // prettier-ignore
                    : [];
        const altGuss = new Map(); // der Text des Eintrags → [Ort, Schlüssel, die Stücke beim Tausch]
        const merkeAlt = (text, o, k) => {
            altGuss.set(text, [o, k, gussVon(o[k])]);
            return text;
        };
        const nochAlt = (text) => {
            const [o, k, alt] = altGuss.get(text) || [];
            if (!o) return true;
            const jetzt = new Set(gussVon(Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null));
            return alt.some((x) => jetzt.has(x));
        };
        // DAS REGISTER MIT FADEN (leib tag 18, `STAMM_FAEDEN[<Register>]`): nennt die Tafel der Fäden das Register selbst, läuft sein
        // Faden bei JEDEM Tausch des Buchs, das es füllt — er lässt das Gegossene fallen und leitet die stehenden Halter neu ab
        // (`_leibGussFaden`: die Vorlagen des Ofens, die Leiber der Leute, des Spielers und der Tiere). Ein Faden je Bauer läuft nur,
        // wenn sein Bauer sich ändert; was ein Register hält, goss das GANZE Buch (Genom, Dials, Schlüssel, Guss). Hält das Register
        // danach kein altes Stück mehr, steht es nicht als alt (`nochAlt`, unten)
        const registerFaeden = new Set();
        // DIE GESTALT DES REGISTERS (umbau1 9.12., `gestaltGleich`): sein Faden läuft nur, wenn der Tausch einen seiner Gießer ändert —
        // sonst bleibt das Gegossene, und es ist nicht alt (das neue Gesetz gösse dasselbe). Bis hier lief er bei JEDEM Tausch des Buchs
        const vorText = new Map();
        for (const [, k, d] of T.rueck) if (!vorText.has(String(k))) vorText.set(String(k), d && typeof d.value === "function" ? String(d.value) : null); // prettier-ignore
        const textJetzt = (k) =>
            typeof AnazhRealm.prototype[k] === "function"
                ? String(AnazhRealm.prototype[k])
                : typeof A[k] === "function"
                  ? String(A[k])
                  : null;
        const textVor = (k) => (vorText.has(k) ? vorText.get(k) : textJetzt(k));
        let texteJetzt = null; // die Texte der Klasse, EINMAL je Tausch (`_stammTexte`)
        const stammTexte = () => texteJetzt || (texteJetzt = AnazhRealm._stammTexte());
        const gestaltGleichJe = [];
        let gestaltAnders = 0;
        for (const f of faul) {
            await atme("faul");
            const [wer, k] = f.split(".");
            const o = wer === "this" ? this : A;
            if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
            const name = f.replace(/^this\./, "r.");
            const reg = o[k] instanceof Map || o[k] instanceof Set;
            if (reg && !o[k].size) continue;
            if (reg && haeltGuss(o[k]) && A.STAMM_FAEDEN[k]) {
                const g = AnazhRealm.gestaltGleich(textVor, textJetzt, AnazhRealm.gestaltWurzeln(stammTexte(), k)); // prettier-ignore
                if (g.gleich) {
                    gestaltGleichJe.push(`${name} (${o[k].size}, ${g.glieder} Glieder der Gießer gleich)`);
                    continue;
                }
                gestaltAnders++;
            }
            if (reg && haeltGuss(o[k])) {
                const fd = A.STAMM_FAEDEN[k];
                if (fd && typeof this[fd] === "function") registerFaeden.add(fd);
                bleibt.push(merkeAlt(`${name} (${o[k].size})`, o, k));
            } else if (delete o[k]) neu.push(name);
        }
        // — die Stoffe (THREE.Material), die das Buch in ein eigenes Feld schrieb (`_foundryMats`, `_stlWegeMat`, `_treeShadowTwinMats`):
        // ein Netz der Welt trägt sie; der nächste Bau nähme sie wieder — sie stehen mit Zahl beim Namen als alt, nie still
        const stoff = (v) => typeof THREE !== "undefined" && v instanceof THREE.Material;
        const stoffe = (v) =>
            stoff(v)
                ? 1
                : v instanceof Map || Array.isArray(v) || (v && Object.getPrototypeOf(v) === Object.prototype)
                  ? [...(v instanceof Map ? v.values() : Object.values(v))].filter(stoff).length
                  : 0;
        // ein Feld LEEREN gießt nichts (`this._moosTriebSorten = null` in `_moosNeu`): wer nur `= null` schreibt, ist der Abräumer,
        // nie der Gießer — sonst stand jeder Tausch dieses Buchs mit dem Moos-Stoff des Gelände-Buchs als „alt bleibt“ (16.12.)
        const geschrieben = new Set();
        for (const m of text.matchAll(
            /\b(this|AnazhRealm)\.(_\w+)\s*(?:\|\||\?\?)?=(?!=|\s*(?:null|undefined)\s*[;,)])/g
        ))
            geschrieben.add(m[1] + "." + m[2]);
        await atme("faul");
        for (const f of geschrieben) {
            await atme("stoffe");
            const [wer, k] = f.split(".");
            const o = wer === "this" ? this : A;
            if (faul.has(f) || !Object.prototype.hasOwnProperty.call(o, k)) continue;
            const n = stoffe(o[k]);
            if (!n) continue;
            // … es sei denn, das Feld nennt seinen Faden (`STAMM_FAEDEN`, das Register als Schlüssel: `_foundryMats` →
            // `_foundryStoffFaden`): er baut, was das neue Gesetz anders gießt, am Ort neu — dann steht es nicht als alt
            const fd = AnazhRealm.STAMM_FAEDEN[k];
            // … und auch er nur, wenn der Tausch einen Gießer des Felds ändert (`gestaltGleich`, wie das Register oben)
            const g = wer === "this" && fd ? AnazhRealm.gestaltGleich(textVor, textJetzt, AnazhRealm.gestaltWurzeln(stammTexte(), k)) : null; // prettier-ignore
            if (g && g.gleich)
                gestaltGleichJe.push(`r.${k} (${n} Stoff${n > 1 ? "e" : ""}, ${g.glieder} Glieder der Gießer gleich)`); // prettier-ignore
            else if (wer === "this" && fd && typeof this[fd] === "function") (registerFaeden.add(fd), gestaltAnders++);
            else bleibt.push(merkeAlt(`${f.replace(/^this\./, "r.")} (${n} Stoff${n > 1 ? "e" : ""})`, o, k));
        }
        // DAS GEBAUTE EINER GEÄNDERTEN METHODE (Bruch 3.12.: ein Tausch meldete GRÜN, das Bild blieb byte-alt): eine Methode, deren
        // Text der Tausch ändert, ist ein BAUER, wenn sie Gebautes erzeugt (`new THREE.…` Netz, Geometrie, Stoff, Textur, Attribut;
        // ein Knoten aus TSL) oder in ein Feld schreibt (`this._x`, `this.state.x`, `st.x`), das Gebautes hält — was sie schon baute,
        // trägt ihr ALTES Gesetz. Ein Faden baut es neu (`STAMM_FAEDEN`, je Bauer), sonst lädt die Seite laut neu — nie GRÜN mit dem
        // alten Bild
        // GEÄNDERT HEISST: der CODE ist ein anderer (`_codeKern`: ohne Kommentare und Leerraum) — ein Kommentar in einem Bauer baut nichts neu
        const anders = (a, b) => a !== b && AnazhRealm._codeKern(a) !== AnazhRealm._codeKern(b);
        const bauer = new Map();
        const vorher = new Map(); // je Bauer sein alter Text (der Satz der Uniformen vergleicht alt und neu, `_satzFolgt`)
        const traege = []; // die Bauer, deren geänderte Zeilen nichts bauen (`_bauerTraege`)
        const gezogen = []; // die Bauer, deren Änderung ganz in einer gezogenen Methode liegt (`_bauerZog`)
        await atme("stoffe");
        for (const [ort, k, d] of T.rueck) {
            await atme("bauer");
            if (!d || typeof d.value !== "function" || typeof ort[k] !== "function") continue;
            const q = String(ort[k]);
            if (!anders(q, String(d.value))) continue;
            const warum = this._bauerWarum(q);
            if (!warum.length) continue;
            const zog = this._bauerTraege(q, String(d.value), String(k)) ? "" : this._bauerZog(q, String(d.value));
            if (zog === null) (bauer.set(String(k), warum), vorher.set(String(k), d.value));
            else if (!zog) traege.push(String(k));
            else (gezogen.push(`${k} → ${zog}`), bauer.set(zog, this._bauerWarum(String(this[zog]))));
        }
        if (traege.length) neu.push(`geänderte Zeilen bauen nichts: ${traege.join(", ")} (sein Gebautes gilt)`);
        if (gezogen.length)
            neu.push(`gezogen: ${gezogen.join(", ")} (der Rest des Rufers gilt, die gezogene Methode gießt neu)`);
        // DIE EINE REGEL DER FÄDEN (`_bauerFaden`): ein Faden beim Namen (`STAMM_FAEDEN`), sonst die Ankunft der Welt am Ort, wenn
        // alles, was der Bauer baute, der WELT gehört — oder laut neu laden, der Grund beim Namen
        const FF = AnazhRealm.STAMM_FAEDEN;
        await atme("bauer");
        // der Code jeder Methode in Scheiben über die Bilder (`_herkunftKern`): danach liest die Herkunft nur das Gedächtnis
        if (bauer.size) for (const [, f] of AnazhRealm._herkunftMethoden(this)) AnazhRealm._herkunftKern(f), await atme("code"); // prettier-ignore
        let H = bauer.size ? this._stammHerkunft() : null;
        await atme("herkunft");
        const [ohneFaden, amOrt, faeden, merker, neuBau] = [[], [], new Set(registerFaeden), new Set(), []];
        // DAS BUCH GIESST, WAS SEINE LESER ABLEITEN (A148, die blinde Kette in `_bauerFaden`): legt ein Bauer sein Erzeugnis selbst in
        // das, was ihm ein Rufer DESSELBEN Buchs reicht, liegt es in der Welt dieses Buchs — die Leser seiner Glieder (`WELT_FAEDEN`)
        // leiten sie am Ort neu ab, der Rest der Welt bleibt stehen (bis hier kam die GANZE Welt am Ort neu an: 261 Häuser)
        const buch = new Set(T.rueck.map(([, x]) => String(x)));
        let leserJe = null;
        const buchLeser = () => {
            if (leserJe) return leserJe;
            leserJe = new Set();
            for (const m of buch)
                if (typeof this[m] === "function")
                    for (const n of H.greift(m).welt)
                        if (AnazhRealm.WELT_FAEDEN[n] && typeof this[AnazhRealm.WELT_FAEDEN[n]] === "function")
                            leserJe.add(AnazhRealm.WELT_FAEDEN[n]);
            return leserJe;
        };
        const gehend = new Map(); // die Fäden, die mit dem Tausch gehen und mit den geltenden Bauern gießen
        for (const [k, w] of bauer) {
            await atme("fadenwahl");
            // DER FADEN, DER MIT DEM TAUSCH FIEL (Bruch 7.12., Akt 1026): nennt die Tafel einen Faden, den die Fassung davor trug und
            // die geltende nicht mehr, baut niemand, was er baute — die Kette darunter fände eine Grenze, die das Gegossene der
            // gehenden Fassung stehen lässt. Die Seite lädt laut neu, der Faden beim Namen …
            const fk = FF[k];
            const geht =
                fk && typeof this[fk] !== "function"
                    ? T.rueck.find(([, x, d]) => x === fk && d && typeof d.value === "function")
                    : null;
            if (geht) {
                // … ES SEI DENN, ER BAUT SELBST NICHTS (A143b, 15.12.: der Rückzug von siedlung-tor auf die Linie verlangte kalt, weil
                // nur die neue Fassung `_membranFaden` trägt): ein gehender Faden ohne eigenen Bau (`_bauerWarum` leer), der jeden Bau
                // beim Namen ruft (`this._m(`), gießt nach dem Tausch mit den Bauern der GELTENDEN Fassung — die Welt steht wie kalt
                const q = String(geht[2].value);
                if (this._bauerWarum(q).length || !/\bthis\.(_\w+)\(/.test(q))
                    ohneFaden.push([k, [...w, `sein Faden ${fk} fiel mit dem Tausch und baut selbst`]]);
                else
                    (gehend.set(fk, geht[2].value), faeden.add(fk), neu.push(`der gehende Faden ${fk} gießt für ${k}`));
                continue;
            }
            const u = this._bauerFaden(k, H);
            // DER SATZ DER UNIFORMEN FOLGT AM ORT (`_satzFolgt`): bricht sein Bau, lädt die Seite laut neu
            if (u.satz)
                try {
                    neu.push(this._satzFolgt(k, u.satz, vorher.get(k)));
                } catch (e) {
                    ohneFaden.push([k, [...w, `der Satz ${u.satz.join(", ")} folgt nicht: ${(e && e.message) || e}`]]);
                }
            else if (
                u.amOrt &&
                u.blind &&
                buchLeser().size &&
                u.kette.every((m) => H.rufer(m).every((c) => buch.has(c)))
            )
                for (const f of buchLeser()) faeden.add(f);
            else if (u.amOrt) amOrt.push(k);
            else if (u.neuBau) neuBau.push([k, u.neuBau]);
            else if (!u.faden) ohneFaden.push([k, [...w, u.grund]]);
            if (u.faden) faeden.add(u.faden);
            for (const f of u.faeden || []) faeden.add(f);
            for (const m of u.merker || []) merker.add(m);
        }
        // DIE TAFELN, DIE DER KONSTRUKTOR ABLEITET (form 4.12.: der Tausch von stamm/bau-vorlagen.js spielte die alte Bauplan-Tafel
        // weiter, sie entstand nur in `constructor`, dirigent-kern.js — still byte-alt): die Tafeln des Zustands leitet EINE Methode ab
        // (`_zustandTafeln`); ändert der Tausch sie oder eine Methode, die sie nennt, fährt er sie neu — ihr Ertrag steht in `neu`.
        // Eine andere Zeile des Konstruktors, die eine Tafel aus einer Methode zieht (`this.state.X = this._m(…)`), deren Text der Tausch
        // ändert, lädt die Seite laut neu — nie eine stille alte Tafel
        const geaendert = new Set(
            T.rueck
                .filter(
                    ([ort, k, d]) =>
                        d &&
                        typeof d.value === "function" &&
                        typeof ort[k] === "function" &&
                        anders(String(ort[k]), String(d.value))
                )
                .map(([, k]) => String(k))
        );
        const ableitung = typeof this._zustandTafeln === "function" ? String(this._zustandTafeln) : "";
        const quellen = new Set(["_zustandTafeln", ...[...ableitung.matchAll(/\b(_\w+)\b/g)].map((m) => m[1])]);
        const ktor =
            (/\n {4}constructor\([^)]*\) \{([\s\S]*?)\n {4}\}\n/.exec(String(this.constructor)) || [])[1] || "";
        // … die Ankunft am Ort leitet sie mit: der Abschied baut den Zustand der neuen Welt im NEUEN Konstruktor (`_weltAbschied`) —
        // laut neu lädt nur eine Tafel, die die Seite über den Wechsel trägt (`WELT_GRENZE.seite`, `_seite.zustand`)
        const fremd = [];
        for (const m of ktor.matchAll(/\bthis\.state\.(\w+)\s*=\s*[^;]*\bthis\.(_\w+)\(/g)) {
            if (!geaendert.has(m[2])) continue;
            if ((H || (H = this._stammHerkunft())).seiteZustand(m[1])) fremd.push(m);
            else amOrt.push(`state.${m[1]} ← ${m[2]}`);
        }
        await atme("konstruktor");
        // EIN Neu-Laden für beide Gründe (die Bauer ohne Faden, die Tafeln des Konstruktors ohne Ableitung)
        const laden = [
            ohneFaden.length &&
                `geänderte Bauer ohne Faden: ${ohneFaden.map(([k, w]) => `${k} (${w.join(", ")})`).join(" · ")}`,
            fremd.length &&
                `Tafeln des Konstruktors ohne Ableitung im Tausch: ${fremd.map((m) => `state.${m[1]} ← ${m[2]}`).join(" · ")}`,
        ].filter(Boolean);
        // EIN lauter Ausgang für jedes Neu-Laden (die Gründe oben, ein Bauer, der am Ort nicht neu baut)
        const neuLaden = (grund) => {
            this.log(`STAMM-TAUSCH ${datei}: lädt neu — ${grund}`, "WARN");
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-neu", { kern: datei, grund }));
            return { datei, neuLaden: grund, griffe: T.rueck.length, ms: Math.round(performance.now() - t0), alt: [] };
        };
        if (laden.length) return neuLaden(laden.join(" · "));
        if ([...geaendert].some((k) => quellen.has(k)))
            neu.push(`Tafeln des Zustands (${Object.entries(this._zustandTafeln()).map(([k, n]) => `${k} ${n}`).join(", ")})`); // prettier-ignore
        // die Merker der Seite fallen zuerst (`_merkerLeeren`): jeder Faden und die Ankunft fragen sie nach dem Gesetz von jetzt
        // DER MERKER TRÄGT DEN FADEN SEINES BAUERS: jeder Merker, den ein geänderter Bauer oder ein Glied, das er ruft, füllt
        // (`this._x = …`, `this._x.set(…)`, `this.state.x …`), hält Gebautes nach dem alten Gesetz — auch wo die Kette ihn nicht nennt
        // (der geteilte Graph `_geteilteGraphen` in `_graphTeilen` hinter `_werkStoffGestalt`: ohne ihn nähme der neue Stoff den alten
        // Graphen beim gleichen Zeichen). Ein Register, das kein geänderter Bauer füllt, bleibt (es trägt Eigentum bis zum Abschied)
        // DER WEG NACH OBEN (A134, 14.12.: das Moos im Studio gelaende blieb über drei Züge sRGB 131,145,71, obwohl `_terrainGeologyAlbedo`
        // das Korn senkte): das Gesetz eines Bauers lebt auch in jedem FAULEN Gedächtnis, das sein RUFER füllt — `_buildPbrNodeMaterial`
        // legt den Graphen in `_werkStoffGestalt` und `_geteilteGraphen` (Schlüssel: die Werte des Stoffs, nie das Gesetz); der
        // nächste Werk-Stoff gleicher Signatur nahm den alten Graphen ganz. Satz 8: ein Gedächtnis ohne das Gesetz im Schlüssel ist
        // wegwerfbar — es fällt (nur das faule: `X || (X = …)`, `X ??= …`, `if (X) return X`; eine Tafel des Baus bleibt)
        if (H) {
            const glieder = (k) => [...String(this[k]).matchAll(/\bthis\.(_\w+)\(/g)].map((c) => c[1]);
            const nah = new Set(bauer.keys());
            for (const k of bauer.keys()) for (const c of glieder(k)) nah.add(c);
            const oben = new Set();
            for (const k of bauer.keys())
                for (const r of H.rufer(k))
                    if (typeof this[r] === "function" && !nah.has(r)) {
                        oben.add(r);
                        for (const c of glieder(r)) if (!nah.has(c)) oben.add(c);
                    }
            const faulGelegt = (q, n) =>
                new RegExp(`this\\.${n}\\s*(?:\\|\\||\\?\\?)\\s*(?:=|\\(\\s*this\\.${n}\\s*=)|if \\(!?this\\.${n}\\)`).test(q); // prettier-ignore
            for (const [satz, alle] of [
                [nah, true],
                [oben, false],
            ])
                for (const k of satz) {
                    await atme("merker");
                    if (typeof this[k] !== "function") continue;
                    const q = String(this[k]);
                    for (const m of q.matchAll(/\bthis\.(state\.)?(\w+)(?:\s*(?:\|\||\?\?)?=(?!=)|\.set\()/g)) {
                        const v = m[1] ? this.state && this.state[m[2]] : this[m[2]];
                        if (H.merkerWert(v) && (alle || (!m[1] && faulGelegt(q, m[2]))))
                            merker.add((m[1] ? "state." : "r.") + m[2]);
                    }
                }
        }
        await atme("merker");
        // DAS GEDÄCHTNIS DER KLASSE (A134, 15.12.: die OMEN lud in einer Nacht dreimal über die Treppe neu; platz4s `--zurueck` von
        // stamm/stoff-material.js warf im Loop, `_felsRechenwerkTSL` ist `static` und legt `AnazhRealm._felsRwMemo` mit dem Schlüssel
        // T · raum, nie dem Gesetz — der Scan oben fragt nur `this[k]`, ein statischer Bauer und sein Gedächtnis blieben unsichtbar):
        // fällt beim Tausch jedes faule Gedächtnis, das eine geänderte statische Methode an der Klasse legt (`_faulStatisch`) — auch
        // wo der Tausch sie nicht Bauer nennt: ihr Gedächtnis hält, was ihr altes Gesetz rechnete
        for (const k of geaendert)
            if (typeof this[k] !== "function" && typeof AnazhRealm[k] === "function")
                for (const n of AnazhRealm._faulStatisch(String(AnazhRealm[k]))) if (AnazhRealm[n] != null) merker.add("A." + n); // prettier-ignore
        await atme("statisch");
        if (merker.size) neu.push(`Merker der Seite geleert: ${this._merkerLeeren([...merker]).join(", ")}`);
        await atme("merker leeren");
        // ein Faden, der bricht (ein NaN im Satz des Himmels, `_himmelSatzFaden`), lädt laut neu — nie GRÜN mit dem halben Bau
        for (const fd of faeden) {
            try {
                neu.push(`${fd} (${(this[fd] || gehend.get(fd)).call(this)})`);
            } catch (e) {
                return neuLaden(`der Faden ${fd} bricht: ${(e && e.message) || e}`);
            }
            await atme(fd);
        }
        // DER BAUER BAUT AM ORT NEU (`_bauerNeuBau`, nach den Merkern: er fragt sie nach dem Gesetz von jetzt); bricht sein Bau, steht
        // das Alte wieder und die Seite lädt laut neu — der Grund beim Namen
        for (const [k, gl] of neuBau) {
            try {
                neu.push(this._bauerNeuBau(k, gl));
            } catch (e) {
                return neuLaden(`geänderter Bauer ${k} baut am Ort nicht neu: ${(e && e.message) || e}`);
            }
            await atme(k);
        }
        // DIE WELT KOMMT AM ORT NEU AN (die Ankunft, die jede Reise der Welt nimmt, `_kernWeltAmOrt`): was die geänderten Bauer der
        // Welt bauten, fällt mit ihrem Abschied, die Ankunft baut es nach dem Gesetz von jetzt; Spieler, Uhr und Journal reisen, die
        // Seite, ihre Programme und jedes getauschte Buch bleiben warm. Was die Seite selbst trägt, hat oben einen Faden — oder lud neu
        const welt = amOrt.length ? `geänderte Bauer der Welt: ${amOrt.join(", ")}` : null;
        if (welt) {
            await this._kernWeltAmOrt("STAMM-TAUSCH " + datei);
            neu.push(`die Welt am Ort (${welt})`);
        }
        // was die Welt hielt, ging mit ihrem Abschied, was ein Faden oder ein geleerter Merker neu baute, ist neu — alt bleibt nur,
        // wessen altes Stück sein Glied jetzt noch hält
        // DER FADEN BAUT AM ORT UM (wetter 5.12., `_karteZelleFolgt`: dieselben Texturen und derselbe Stoff des Karten-Atlas folgen dem
        // Gesetz von jetzt AM ORT — Programm und Bindungen behalten ihre Textur): das Glied hält dasselbe Stück, und doch trägt es das
        // neue Gesetz. Ein Glied, das ein gelaufener Faden beim Namen nennt (`this._x` in seinem Text oder in einer Methode, die er
        // ruft), ist neu gebaut — nie „alt bleibt“ an einem Stück, das sein Faden eben umbaute
        const fadenText = [...faeden]
            .flatMap((fd) => [
                fd,
                ...[...String(this[fd] || gehend.get(fd) || "").matchAll(/\bthis\.(_\w+)\(/g)].map((c) => c[1]),
            ])
            .map((fn) => (typeof this[fn] === "function" ? String(this[fn]) : ""))
            .join("\n");
        const amOrtUmgebaut = (text) => {
            const [o, k] = altGuss.get(text) || [];
            return !!o && new RegExp(`\\b${o === this ? "this" : "AnazhRealm"}\\.${k}\\b`).test(fadenText);
        };
        for (const t of bleibt.filter((t) => nochAlt(t) && amOrtUmgebaut(t))) neu.push(`${t} am Ort umgebaut`);
        bleibt.splice(0, bleibt.length, ...bleibt.filter((t) => nochAlt(t) && !amOrtUmgebaut(t)));
        await atme("alt bleibt");
        if (bleibt.length)
            this._bruchMelden(
                `STAMM-TAUSCH ${datei}: alt bleibt, was das alte Gesetz schon goss — ${bleibt.join(", ")}; es trägt das alte Gesetz bis zum Abschied seines Halters`
            );
        // DIE GESTALT DES TAUSCHS (umbau1 9.12.): `gleich`, wenn er keinen Gießer änderte (kein geänderter Bauer, kein Register mit anderer
        // Gestalt) und nichts neu baute — die Seite nimmt ihn dann ohne Neubau an (huelle `tausch`), jeder Leib liest beim nächsten
        // Schritt die neue Funktion. Der Nerv an derselben Stelle: gebaut ohne geänderten Gießer ist die Klasse „ein Tausch baut alle neu“
        const gebaut = faeden.size + neuBau.length + (welt ? 1 : 0);
        const nerv = AnazhRealm.tauschBautNeuBruch(datei, gestaltAnders + bauer.size, gebaut, [...faeden, ...neuBau.map(([k]) => k)].join(", ")); // prettier-ignore
        if (nerv) this._bruchMelden(nerv);
        const gestalt = gestaltAnders + bauer.size + gebaut ? "neu" : "gleich";
        this._kernBanner("kern-tausch-banner", null);
        const ms = Math.round(performance.now() - t0);
        const stufenMs = [...stufen].filter(([, v]) => v >= 2).map(([k, v]) => `${k} ${Math.round(v)}`);
        this.log(
            `STAMM-TAUSCH ${datei}: ${T.rueck.length} Griffe, ${zustand} Zustand bleibt, Gestalt ${gestalt}${gestaltGleichJe.length ? ` (bleibt: ${gestaltGleichJe.join(", ")})` : ""}${neu.length ? `, neu gebaut: ${neu.join(", ")}` : ""}${bleibt.length ? `, Register bleiben: ${bleibt.join(", ")}` : ""} (${ms} ms${stufenMs.length ? ` · Stufen ${stufenMs.join(", ")}` : ""})`,
            "INFO"
        );
        return { datei, griffe: T.rueck.length, zustand, neu, bleibt, ms, alt: [], gestalt, stufen: stufenMs, ...(gestaltGleichJe.length ? { gestaltBleibt: gestaltGleichJe } : {}), ...(verdeckt.length ? { verdeckt } : {}), ...(welt ? { amOrt: welt } : {}), ...(taktNeu ? { takt: "neu ausgelegt" } : {}) }; // prettier-ignore
    }
    // DER TAUSCH EINES BUCHS DER WURZEL (welt-licht.js: `var __weltLicht = (function () { … })()`, das Licht der Welt und der Bühne):
    // sein Text läuft ein zweites Mal und setzt seinen Namensraum neu — jeder Leser, der ihn beim Ruf liest (`__weltLicht.himmelSicht`),
    // liest das neue Gesetz; jedes Buch des Stamms, das eine Tafel bei seinem Laden ABSCHRIEB (`AnazhRealm.X = __weltLicht.X`,
    // bild-himmel), tauscht mit. Ein Kern (`__xCore`) tauscht durch `kernTausch`. FAIL-CLOSED: wirft der Text oder ein Leser, steht der
    // alte Namensraum wieder, die schon getauschten Leser lesen ihn erneut, der Grund steht beim Namen
    // DAS GEBAUTE ERREICHT DER TAUSCH NUR DURCH EINEN FADEN (Bruch 3.12., Folge-Welt der Radeon: welt-licht.js „heiß getauscht ·
    // GRÜN“, der Fleck im Schatten-Pflaster blieb byte-gleich (B − R)/Y 1,106, erst kalt 0,476 — der Knoten der Umgebung trug das
    // alte Gesetz): der neue Namensraum erreicht nur, wer ihn beim Ruf liest; ein Knoten, ein Stoff, eine Tafel, die ein Leser beim
    // BAU aus ihm goss, trägt das alte. Darum nennt der Tausch, was das neue Buch ändert (`_wurzelWirkung`: die geänderten Glieder
    // des Texts und alles, was sie liest, bis zu den Exporten), und welche davon ein Buch der Seite liest; jeden gelesenen
    // geänderten Export muss ein FADEN tragen (`WURZEL_FAEDEN`: die Leser, die ihr Gebautes neu bauen) — sonst lädt die Seite LAUT
    // neu (`neuLaden`, der Grund beim Namen), nie GRÜN mit dem alten Bild.
    async _wurzelTausch(datei, url, text, bruch, t0, altText) {
        const m = /^var (__\w+) = /m.exec(text);
        if (!m || /Core$/.test(m[1]))
            throw bruch("kein Namensraum eines Buchs der Wurzel (`var __name = …`; ein Kern tauscht durch kernTausch)");
        const ns = m[1];
        const alt = globalThis[ns];
        try {
            await AnazhRealm._skriptLaden(text, url);
            if (!globalThis[ns] || globalThis[ns] === alt) throw new Error("der Text setzt " + ns + " nicht neu");
        } catch (e) {
            globalThis[ns] = alt;
            throw bruch("der neue Text wirft beim Laden — " + ((e && e.message) || e));
        }
        const abschrift = new RegExp("^AnazhRealm\\.\\w+\\s*=[^\\n]*\\b" + ns + "\\.", "m");
        // DER LESER BINDET MIT DEM TEXT, DEN DIE SEITE TRÄGT — EINE Quelle, `_buchTexte` (sterne6/studio1 7.12., Akt 447 an der 4851:
        // der Tausch von welt-licht holte bild-himmel.js vom Server — die Linie 5a0613a4 — und warf den eben getauschten Blob des
        // Machers ab; `_kosmosFaden` fehlte): je Buch der Text aus `_buchGetragen` (jeder Tausch legt ihn, `stammTausch`). Band: webpack
        // HMR — die Importeure binden an die Module, die die Laufzeit HÄLT, nie an eine neue Fassung vom Server
        const getragen = await this._wurzelTexte();
        const leser = new Map([...getragen].filter(([d, t]) => /^stamm\/[\w-]+\.js$/.test(d) && abschrift.test(t)));
        const mit = [];
        try {
            for (const [d, t] of leser) mit.push((await this.stammTausch(d, true, t)).datei); // in der Reihe dieses Tauschs
        } catch (e) {
            globalThis[ns] = alt;
            const zurueck = [];
            // ein Rücktausch, der bricht, steht sofort beim Namen am EINEN Melder (takt 4, Stoff-Wand: er versucht den Bau der Seite)
            for (const d of mit)
                await this.stammTausch(d, true, leser.get(d)).catch((f) => {
                    zurueck.push(`${d}: ${(f && f.message) || f}`);
                    this._bruchMelden(`STAMM-TAUSCH ${datei}: der Rücktausch von ${zurueck[zurueck.length - 1]}`);
                });
            throw bruch(
                `ein Leser des Namensraums bricht (${(e && e.message) || e}) — ${ns} steht wieder alt` +
                    (zurueck.length ? `; der Rücktausch brach an ${zurueck.join(" · ")}` : "")
            );
        }
        // WAS DAS NEUE BUCH ÄNDERT, UND WER ES LIEST: ohne den alten Text (`_buchGeladen`) ist die Änderung unbekannt — laut neu
        const wirkt = altText == null ? null : this._wurzelWirkung(altText, text);
        const inline = [...document.scripts].filter((s) => !s.getAttribute("src")).map((s) => s.textContent || "");
        const texte = [...inline, ...getragen.values()];
        const gelesen = wirkt
            ? [...wirkt].filter((k) => texte.some((t) => new RegExp("\\b" + ns + "\\." + k + "\\b").test(t)))
            : null;
        const F = AnazhRealm.WURZEL_FAEDEN[datei];
        // EIN GEÄNDERTER EXPORT FINDET SEINE GEBAUTEN LESER ÜBER DIE EINE REGEL DER FÄDEN (fluss 9, 5.12.: welt-licht.js lud die
        // Meister-Welt neu an „geänderte Exporte ohne Faden …: himmelSicht“): jede Methode der Seite, die ihn liest (`__ns.k`), trägt
        // `_bauerFaden` — ein Faden, ein Merker der Seite, die Ankunft am Ort — oder der Export bleibt offen und die Seite lädt laut
        // neu, der Leser und sein Grund beim Namen
        const ohneTafel = gelesen
            ? gelesen.filter((k) => !(F && (F.traegt.includes(k) || F.jeBild.includes(k))))
            : null;
        const [faeden, merker, amOrt, offen] = [new Set(), new Set(), [], []];
        if (ohneTafel && ohneTafel.length) {
            const H = this._stammHerkunft();
            for (const k of ohneTafel) {
                const re = new RegExp("\\b" + ns + "\\s*\\.\\s*" + k + "\\b"); // auch über den Zeilenwechsel (`__weltLicht\n.himmelSicht`)
                const leser = [...H.code]
                    .filter(([m, q]) => !m.startsWith("AnazhRealm.") && re.test(q))
                    .map(([m]) => m);
                const ohne = [];
                for (const m of leser) {
                    // jeder Leser ist ein Bauer: ein Export der Wurzel gießt Knoten (`himmelSicht` → TSL), ihr Gebautes erkennt
                    // `_bauerWarum` am Leser nicht
                    if (typeof this[m] !== "function") continue;
                    const u = this._bauerFaden(m, H);
                    if (u.grund) ohne.push(`${m} (${u.grund})`);
                    if (u.faden) faeden.add(u.faden);
                    for (const f of u.faeden || []) faeden.add(f);
                    for (const x of u.merker || []) merker.add(x);
                    if (u.amOrt) amOrt.push(m);
                }
                if (ohne.length) offen.push(`${k} ← ${ohne.join(" · ")}`);
            }
        }
        const ms = () => Math.round(performance.now() - t0);
        if (!ohneTafel || offen.length) {
            const grund = !ohneTafel
                ? "der Text, den die Seite trug, ist unbekannt — die Änderung ist nicht zu nennen"
                : `geänderte Exporte ohne Faden, der ihre gebauten Leser neu baut: ${offen.join(", ")}`;
            this.log(`STAMM-TAUSCH ${datei}: lädt neu — ${grund}`, "WARN");
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-neu", { kern: datei, grund }));
            return { datei, neuLaden: grund, neu: [ns], mit, ms: ms(), alt: [] };
        }
        (this._buchTexte || (this._buchTexte = new Map())).set(datei, text);
        // der Faden der Tafel baut, was die gelesenen geänderten Exporte goss (die Zahl: die neu gebauten Stoffe); die Leser nach der
        // Regel: die Merker fallen, ihre Fäden bauen, die Welt kommt am Ort neu an
        const tafel = !!F && gelesen.some((k) => F.traegt.includes(k));
        // der Zug ist atomar (`_zugLeserOderJetzt`): steht ein Zug offen, lesen Tafel, Merker, Fäden und Ort erst, wenn jedes Glied steht
        const nachLesen = async () => {
            const gebaut = tafel ? this[F.leser]() : 0;
            const nach = [];
            if (merker.size) nach.push(`Merker der Seite geleert: ${this._merkerLeeren([...merker]).join(", ")}`);
            for (const fd of faeden) nach.push(`${fd} (${this[fd]()})`);
            if (amOrt.length) {
                await this._kernWeltAmOrt("STAMM-TAUSCH " + datei);
                nach.push(`die Welt am Ort (gebaute Leser: ${amOrt.join(", ")})`);
            }
            return { gebaut, nach };
        };
        const { gebaut, nach } = (await this._zugLeserOderJetzt(`STAMM-TAUSCH ${datei}`, nachLesen)) || {
            gebaut: tafel ? "nach dem Zug" : 0,
            nach: ["Leser nach dem Zug"],
        };
        this._kernBanner("kern-tausch-banner", null);
        const zeile = [
            gelesen.length ? `geändert gelesen: ${gelesen.join(", ")}` : "",
            tafel ? `${F.leser} baut ${gebaut} Stoffe neu` : "",
            ...nach,
        ].filter(Boolean);
        this.log(
            `STAMM-TAUSCH ${datei}: ${ns} neu, mit ihm ${mit.join(", ") || "kein Leser"}${zeile.length ? "; " + zeile.join(" — ") : ""} (${ms()} ms)`,
            "INFO"
        );
        return {
            datei,
            griffe: 1,
            zustand: 0,
            neu: [ns, ...nach],
            mit,
            geaendert: gelesen,
            gebaut,
            ms: ms(),
            alt: [],
            ...(amOrt.length ? { amOrt: amOrt.join(", ") } : {}),
        };
    }
    // DIE FÄDEN DER BÜCHER DER WURZEL: je Buch die Exporte, deren gebaute Leser ein Faden neu baut (`traegt`), und der Faden
    // (`leser`, eine Methode der Welt) — welt-licht.js: die Bestrahlung der Stoffe (die Umgebung der Welt, `_umgebungNeuBauen`) und
    // die Zahlen der CPU, die sie je Bild rufen (`bestrahlung`, `himmelGrau`).
    // WAS JEDES BILD RUFT (`jeBild`, studio1 7.12.; Wort des Schöpfers: „statt sauber direkt aus dem seed abzuleiten … messen und
    // korrigieren“): die Tonkurve ist eine FUNKTION von Uhr und Licht — ihr Leser (bild-himmel `_dayNightApplyBelichtung`) ruft sie
    // in jedem Bild aus der Uhr, und das neue Buch setzt im ersten Bild nach dem Tausch SEINE Kurve in die Tafel des Renderers
    // (`tonKurveSetzen` → neu) und ihre Stufen aus der Sonnenhöhe der Uhr. Nichts reist über den Tausch, kein Faden trägt nach (bis
    // hier: der Zustand des Buchs reiste per Faden `_tonFaden`). Band: Hot Module Replacement (webpack/Vite) — ein Modul gibt Zustand
    // nur über `hot.data` weiter, alles andere baut der neue Text aus seinen Eingaben neu
    static WURZEL_FAEDEN = Object.freeze({
        "welt-licht.js": Object.freeze({
            traegt: Object.freeze(["bestrahlung", "bestrahlungTon", "bestrahlungTonKnoten", "himmelGrau"]),
            leser: "_umgebungNeuBauen",
            // … und die Lichtglocke (nacht8 8.12.): ihr Leser (bild-himmel `_atmoGlockeJetzt`, aus `_atmoSternenLicht` je Takt) trägt den
            // Kern im Schlüssel seines Satzes und rechnet sie im ersten Bild nach dem Tausch aus dem neuen Gesetz
            jeBild: Object.freeze([
                "tonKurveSetzen",
                "tonStufen",
                "tonStufenSetzen",
                "tonStand",
                "lichtGlocke",
                "GLOCKE",
                // … und die Blende der Stunde (licht2 8.12.): ihr Leser (bild-himmel `_lichtDerKarte` → `_belichtungAusLicht`, je Takt aus
                // `_dayNightApplyBelichtung`) ruft sie in jedem Bild aus Uhr, Himmel und Ort und schreibt `_ortLesung` ganz neu — nichts
                // reist über den Tausch. Ohne sie lud 658ae726 die OMEN „neu“ an „belichtungDerStunde ← _belichtungAusLicht“, die Seite
                // trug danach bild-himmel neu und __weltLicht alt: `belichtungDerStunde is not a function` in jedem Bild, die Ankunft
                // schloss nie (Term „licht“, 710 s)
                "belichtungDerStunde",
                "belichtung",
                "belichtungOrt",
                "belichtungRaum",
                "belichtungStufen",
                // … und der Nerv der Blende (licht3 8.12.): bild-himmel `_blendeNerv` und `_raumBlendeTakt` rufen ihn je Takt
                "belichtungStetig",
                "uhrSprung",
                "jahrSprung",
                // … und das Gesetz der Leuchtdichte (licht7 9.12.): bild-himmel `_belichtungAusLicht` und `_dayNightApplyBelichtung` rufen
                // es je Takt (die Stufen hinter dem Fuß, das Auge der Nacht, der Nerv der Kette) — nichts davon ist gegossen
                "belichtungVon",
                "augeLeuchtdichte",
                "belichtungKetteHaelt",
                "KETTE_HAELT",
                // … und das Ozon des Planeten und das Auge der Nacht (himmel1 9.12.): bild-himmel `_atmoGesetz` ruft `luftGesetz` je Takt
                // (gemerkt je Licht-Buch, ein Tausch rechnet es im nächsten Bild neu), `ozonHaelt` beim Setzen des Mediums, `nachtAnteil`
                // je Belichtung — nichts davon ist gegossen
                "luftGesetz",
                "ozonHaelt",
                "nachtAnteil",
                // der Nerv ABDRUCK ALT (himmel1 9.12.): bild-himmel `_atmoTakt` ruft ihn je Sprung der Uhr — nichts davon ist gegossen
                "abdruckHaelt",
                // die Eichung selbst: jeder Leser ruft sie je Bild (`belichtung`, `_belichtungStufen`); gegossen ist nur `deckel` (bild-kosten
                // `_vorBelichtung`: T.float(BELICHTUNG.deckel), `deckeln`) — ein Tausch, der den Deckel ändert, trägt einen Faden
                "BELICHTUNG",
                "deckeln",
            ]),
        }),
    });
    // der Satz eines Tauschs ohne Ziel (`kernTausch`, die Tür der Werkbank, die Folge): die Folge lädt an ihm NICHT neu
    static TAUSCH_OHNE_ZIEL = "Rufer neuer als die Tür — Werkbank neu starten (der Tausch trägt weder kern noch datei)";
    // so lange wartet `_gesetzFaedenTausch` auf die Bestätigung jedes Fadens: ein Bau in seiner Reihe trägt 50–200 ms (voxel-worker
    // „DIE NÄHTE GEHEN VOR“), die Frist der Tür 60 s — 5 s sind 25 Bauten; wer dann noch rechnet, steht in `wartet`, und der nächste
    // Akt wartet seine Quittung ab (`_fadenQuittAbwarten`, fluss 25)
    static FADEN_QUITT_MS = 5000;
    // DIE FÄDEN DER STAMM-BÜCHER: je Bauer (eine Methode, die Gebautes erzeugt oder hält) der Faden, der es aus dem Gesetz von
    // jetzt neu baut — die Umgebung der Stoffe (bild-sicht `_spiegelUmgebung`: der Knoten der Umgebung, sein Faden selbst)
    static STAMM_FAEDEN = Object.freeze({
        // Sonne und Mond (dirigent-ankunft `_sonneMondBauen`, aus `init` gezogen — `_bauerZog`): der Faden gießt beide neu
        _sonneMondBauen: "_sonneMondFaden",
        _sonneMondFaden: "_sonneMondFaden",
        // die Kuppel (bild-himmel `_himmelKuppelBauen`, aus `createGalaxySkybox` gezogen): idempotent, ihr eigener Faden
        _himmelKuppelBauen: "_himmelKuppelBauen",
        // der Regen und das Kronendach (bild-himmel): ihr Gedächtnis fällt, der Bau legt es neu
        _ensureRainSystem: "_regenFaden",
        _regenFaden: "_regenFaden",
        _canopyEnsureChunk: "_kronendachFaden",
        _kronendachFaden: "_kronendachFaden",
        // die Membranen der Tore (siedlung-tor): Graph und Stoff je Gesetz fallen, jede stehende Membran baut neu
        _membranGraph: "_membranFaden",
        _membranMaterialFor: "_membranFaden",
        _membranBauFor: "_membranFaden",
        _membranFaden: "_membranFaden",
        // das Gedächtnis der geteilten Stoffe (siedlung-bauten `_sharedFoliageMaterial`): jeder trägt den Namen seines Schlüssels
        _sharedFoliageMaterial: "_geteilterStoffFaden",
        _geteilterStoffName: "_geteilterStoffFaden",
        _geteilterStoffFaden: "_geteilterStoffFaden",
        _spiegelUmgebung: "_umgebungNeuBauen",
        _umgebungNeuBauen: "_umgebungNeuBauen",
        // der Stoff der Gestalt (studio-stoff `_foundryTreeMaterial` und jedes Glied, dessen Kette an ihn steigt): je Signatur EINE
        // Probe, nur ein anderer Graph baut neu und zieht in den alten Stoff, in Scheiben (7.12.: f7d8f590e6 lud ohne ihn kalt)
        _foundryTreeMaterial: "_foundryStoffFaden",
        _foundryStoffFaden: "_foundryStoffFaden",
        // … und das REGISTER der Stoffe (`_foundryMats`): bis hier stand es nach jedem Tausch von studio-stoff „alt bleibt, was das
        // alte Gesetz schon goss“ (242 Stoffe, Akt 924) — sein Faden prüft je Signatur und baut nur einen anderen Graphen neu
        _foundryMats: "_foundryStoffFaden",
        // der Werk-Stoff (stoff-material `_buildPbrNodeMaterial`: Haus-Teil, Stand, Brücke, Rinde, Fels, Boden, Ring) und jedes Gesetz,
        // das sein Bau liest (`_substanceCharacter`, `_mikroGestalt`): sein Faden baut jeden Stoff des Verzeichnisses aus seiner Eingabe
        // neu, am Ort, und prüft die Gestalt-Stoffe (bild-diaet 4; bis hier lud jeder solche Tausch kalt — „greift r._werkStoffGestalt“)
        _buildPbrNodeMaterial: "_werkStoffNeu",
        _buildToonNodeMaterial: "_werkStoffNeu",
        _substanceCharacter: "_werkStoffNeu",
        _mikroGestalt: "_werkStoffNeu",
        _bodenStoffNeu: "_werkStoffNeu",
        _werkStoffNeu: "_werkStoffNeu",
        // der Chunk-Stoff des Bodens (wasser-zellen `_getVoxelChunkMaterial`): sein Faden gießt ihn neu, jedes Netz trägt den neuen
        _getVoxelChunkMaterial: "_bodenStoffNeu",
        // das Register der fernen Halm-Stoffe (stoff-material schreibt es): bis hier stand jeder Tausch des Buchs ROT an „alt bleibt …
        // r._halmFerneStoffe (1 Stoff)“ — sein Faden baut den Knoten der Ferne neu, jeder Klon nimmt ihn am Ort
        _halmFerneStoffe: "_halmFerneFaden",
        // die Kuppel und alles, was die Wolke goss (bild-himmel, das Wetter als Blase 7.12.): die Deckung am Ort (`_frontDeckung`), das
        // Feld, die Menge, die Sicht, die Karte des Wurfs und die Körper hinter der Wolke — ihr Faden baut Kuppel, Pass der Karte,
        // Sonne, Mond und Sterne neu, lässt den Spiegel-Pass fallen und richtet den Satz der Uniformen (bis hier hatte die Kuppel keinen:
        // jeder Kopf an ihr lud kalt). Er wohnt in dieser Naht, damit er auch den Rücktausch auf eine Fassung ohne ihn trägt
        _frontDeckung: "_kuppelFaden",
        _wolkenFeld: "_kuppelFaden",
        _wolkenMenge: "_kuppelFaden",
        _himmelSicht: "_kuppelFaden",
        _wolkenKarte: "_kuppelFaden",
        _hinterDerWolke: "_kuppelFaden",
        _himmelImUnendlichen: "_kuppelFaden", // das Gesetz des Unendlichen (Clip-z, keine Luft der Szene) auf der stehenden Kuppel
        _kuppelFaden: "_kuppelFaden",
        // die Karte der Sicht (bild-himmel A210: Oktaeder, Pass, Takt, Griff des Lesers, rohe Sicht): ihr Faden gießt den Pass neu, ganz,
        // in dasselbe Ziel, und danach jeden Leser (`_himmelKarteFaden`)
        _himmelOktZurueckTsl: "_himmelKarteFaden",
        _himmelKarte: "_himmelKarteFaden",
        _himmelKarteNeu: "_himmelKarteFaden",
        _himmelKarteTakt: "_himmelKarteFaden",
        _himmelKarteLies: "_himmelKarteFaden",
        _himmelSichtRoh: "_himmelKarteFaden",
        _himmelKarteFaden: "_himmelKarteFaden",
        // die Luft der Stoffe (bild-himmel `_luftEnsure`, `scene.fogNode`): ihr Faden baut die Knoten aus dem Gesetz von jetzt auf dem
        // stehenden Satz der Uniformen und lässt die Pässe fallen, die ihre Knoten beim Bau nahmen (Spiegel, Feld mit Panorama)
        _luftEnsure: "_luftFaden",
        _luftFaden: "_luftFaden",
        // die Tafeln der Atmosphäre (bild-himmel `_atmoLutBau`, welt-licht `atmoTafeln`): ihr Faden baut die Pässe aus dem Gesetz von
        // jetzt in DIESELBEN Ziele und Uniform-Objekte (das Erbe der Puffer, studio20) — `state.atmoLut` bleibt dasselbe Objekt
        _atmoLutBau: "_atmoTafelnFaden",
        _atmoTafelnFaden: "_atmoTafelnFaden",
        // die Front am Ort als Funktion des Shaders (bild-himmel `_frontAm`): Kuppel, Karte und Luft der Stoffe rufen sie — ihr Faden
        // baut beide neu (`_frontFaden`)
        _frontAm: "_frontFaden",
        _frontFaden: "_frontFaden",
        // der Kosmos der Saat (bild-himmel `_kosmosJetzt`, welt-licht `kosmos` …): der Stand fällt, Feld der Sterne, Band und Kuppel bauen
        // neu, die Gezeit liest den neuen Mond (`_kosmosFaden`); der Satz der Uniformen des Himmels folgt mit der Kuppel (`_kuppelFaden`)
        _kosmosJetzt: "_kosmosFaden",
        _kosmosBand: "_kosmosFaden",
        _himmelUniformen: "_kuppelFaden",
        _gezeitMond: "_kosmosFaden",
        _gezeitHafen: "_kosmosFaden",
        _kosmosFaden: "_kosmosFaden",
        // … und die Bauer des Felds und des Bands, die das Gesetz des Kosmos lesen (`KOSMOS`, `kosmosBand`; studio1 7.12., Akt 487 an
        // der 4851: der Tausch von welt-licht kam ohne sie am Ort neu an, 40 s Bau der ganzen Welt): `_kosmosFaden` baut beide neu
        _buildStarField: "_kosmosFaden",
        _sternPunkt: "_kosmosFaden",
        _kosmosBandFuellen: "_kosmosFaden",
        // der Knoten des Gangs (stoff-gang `_gangSatzKnoten`, je Seite EINER: Pose, Weg, Hub der Weg-Zeile) und der Satz, der die Kugel
        // seines Wegs misst: ihr Faden baut je Seite den Knoten neu, jeder Stoff ihrer Sätze nimmt ihn am Ort (platz4 9.12.: ohne ihn
        // fuhr jeder Tausch des Gang-Stoffs die Ankunft am Ort, ≈ 40 s und 5 Brüche)
        _gangSatzKnoten: "_gangSatzFaden",
        _gangSatz: "_gangSatzFaden",
        _gangSatzFaden: "_gangSatzFaden",
        _tickBewohner: "_bewohnerSpielerFaden", // der Bewohner-Takt: er hält den Leib des Spielers (`_bewohnerSpieler`)
        _ensureHydroSurfaceMaterial: "_tiefenKnotenTausch", // der Stoff des Wassers: neu gebaut aus dem Gesetz von jetzt, an jedem Netz
        _ackerKoerperTakt: "_ackerKoerperFaden", // der Körper des Ackers: seine Pools fallen, der nächste Takt legt sie aus dem Plan neu
        _rueckstrahlLeser: "_rueckstrahlFaden", // der Satz des Rückstrahls: neu nach dem Gesetz, Zustand und Knoten wandern mit
        _rueckstrahlFaden: "_rueckstrahlFaden",
        // die Vorschau der Werkstatt: sie legt die alte Gestalt ab und baut die neue aus dem Bauplan nach dem Gesetz von jetzt (ohne offene
        // Vorschau tut sie nichts — die nächste baut frisch); jeder Bauer, dessen Kette an sie steigt, hat sie als Faden
        _workshopRebuildPreviewMesh: "_workshopRebuildPreviewMesh",
        // der Karten-Atlas: seine Zelle folgt dem Gesetz von jetzt (Maße, Ringe, Texturen leer, jede Karte backt neu) und sein
        // PROGRAMM baut neu (`_karteProgrammNeu`: es backt die Maße beim Bau ein) — der Nerv `_karteNerv` urteilt danach
        _impostorAtlasTexturen: "_karteZelleFolgt",
        // … und der Atlas selbst (karte2 0aa3786d, karte4): jede Schicht trägt ihr Gesetz im Schlüssel, der Faden liest das Gedächtnis —
        // was unter einem anderen Gesetz liegt, backt neu (`_karteGesetzFolgt`); bis hier stand jeder Tausch von stoff-karte, der den
        // Bake änderte, ROT an „alt bleibt … r._kartenAtlas (1 Stoff)“ (FUND 3248061ff9: Akt 3928 und die Folge an jedem Gerät)
        _kartenAtlas: "_karteZelleFolgt",
        // die fernen Halm-Stoffe (`_halmFerneStoffe`): der Knoten der Ferne baut neu, jeder gegossene Klon nimmt ihn am Ort
        _halmFerne: "_halmFerneFaden",
        // der Pass des Felds (bild-sicht, der Welt-March mit seinem WGSL — huelle-fenster): er fällt, der nächste Takt baut ihn aus dem
        // Gesetz von jetzt (`_tickFeldPass` › `_feldPassEnsure`); der Welt-March (`state.weltMarch`, Liste und Kapseln) bleibt
        _feldPassEnsure: "_feldPassDispose",
        // das Tiefen-Abbild (bild-sicht): sein Satz ist ein GPU-Gedächtnis seines Gesetzes (`_gpuGedaechtnis`, Gerät und Text im Schlüssel)
        // — sein Faden gibt ihn frei, das nächste Bild baut ihn nach dem Gesetz von jetzt (schnee6: bis hier lud jeder Tausch kalt)
        _tiefenAbbild: "_tiefenAbbildFaden",
        _tiefenAbbildFaden: "_tiefenAbbildFaden",
        // der Halm im Jahr unter der Decke des Schnees (stoff-material `_halmImJahr` · `_halmPraesenz`, schnee7): die Ferne (`_halmFerne`)
        // und die Nähe (der Stoff der Gestalt, `_foundryTreeMaterial`) bauen ihn — sein Faden fährt beide
        _halmImJahr: "_halmImJahrFaden",
        _halmPraesenz: "_halmImJahrFaden",
        // der Fern-Ring (gelaende-fern): seine Geometrie trägt die Zeile, die sein Stoff liest (`FERN_RING_ZEILE`) — ein neues Gesetz
        // seines Baus fällt mit dem stehenden Ring, der nächste Takt rollt ihn aus dem Gesetz von jetzt (schnee4: `aSchnee` kam neu,
        // der stehende Ring trug die alte Zeile, der neue Stoff las ein Attribut, das sein Netz nicht hatte — die Ferne lag flach)
        _fernRingEnsure: "_fernRingDispose",
        // der Pass des Spiegels (bild-sicht): sein Stoff fällt, der nächste Takt baut ihn aus dem Gesetz von jetzt (`_spiegelPassFaden`)
        _spiegelPass: "_spiegelPassFaden",
        // das Register der Ofen-Güsse (koerper-leib `_ofenVorlage`): am Tausch des Leib-Gesetzes fällt jede Vorlage, die stehenden
        // Leiber gießen neu (`_leibGussFaden`) — der Schlüssel ist das REGISTER, sein Faden läuft bei jedem Tausch seines Buchs
        _tierOfenMemo: "_leibGussFaden",
        // die zeitliche Auflösung (bild-kosten): der stehende Knoten baut seinen Stoff aus dem Gesetz von jetzt (`_zeitGesetz`),
        // die Bewegung je Pixel aus ihrem (`_traaKameraBewegung`) — die Kette bleibt, nichts lädt neu
        _zeitGesetz: "_zeitGesetzFaden",
        _zeitAufloesung: "_zeitGesetzFaden",
        _traaKameraBewegung: "_zeitGesetzFaden",
        _zeitGesetzFaden: "_zeitGesetzFaden",
        // der Wurf des Feuers (bild-schatten `_lichtWurf`, der Würfel-Schatten der wichtigsten Quelle): sein Faden stellt den stehenden
        // Wurf auf das Gesetz von jetzt — Knoten und Filter, auf SEINER Karte (die Programme, die ihn lesen, behalten ihr Ziel)
        _lichtWurf: "_lichtWurfFaden",
        _lichtWurfFaden: "_lichtWurfFaden",
        // die Kette der Bühne (bild-kosten `_buehneKette`, je Bild einer Bühne der Hülle): ihr Faden lässt fallen, was sie faul legte,
        // das nächste Bild der Bühne bindet es nach dem Gesetz von jetzt (`_buehneFaden`; studio13 7.12.: jeder Tausch lud das Studio kalt)
        _buehneKette: "_buehneFaden",
        _buehneFaden: "_buehneFaden",
        // das Auge der Nacht (bild-kosten `_nachtAuge`; nacht5 8.12.: der Tausch lud das Studio kalt): sein Faden wohnt in dieser Naht
        // (er trägt auch den Rücktausch) und setzt NUR das Auge in der stehenden Post-Kette neu — Pass, Ziele, Kuppel und Uniformen
        // erbt er (`_nachtAugeFaden`; nacht6 8.12.: der Neubau von Kette und Kuppel ließ die 4851 tote Ziele lesen, Akt 792)
        _nachtAuge: "_nachtAugeFaden",
        _nachtAugeFaden: "_nachtAugeFaden",
        // die Erst-Zeichnung am Renderer der Welt (bild-kosten `_erstZeichnungEinbau`, ein Abschluss an `_renderObjectDirect`): ihr
        // Faden nimmt den Leib von r184 zurück und legt sie neu, Stand und Warteschlange bleiben (studio16 7.12.: Akt 698 rollte zurück).
        // Er trägt NUR die Erst-Zeichnung: ein Tausch, der einen anderen Eingriff von `_configureRenderer` ändert, erweitert ihn
        _configureRenderer: "_erstZeichnungFaden",
        _erstZeichnungEinbau: "_erstZeichnungFaden",
        _erstZeichnungFaden: "_erstZeichnungFaden",
        // … und das Einmal-Tor, das sie an den Renderer legt (studio18 7.12., `_einmalTorLegen`: welt-licht fragt es je Tafel)
        _einmalTorLegen: "_erstZeichnungFaden",
    });
    // WAS EIN BAUER IST (die EINE Regel für den Tausch und für jede Zählung): eine Methode, die Gebautes erzeugt (`new THREE.…` Netz,
    // Geometrie, Stoff, Textur, Attribut; ein Knoten aus TSL) oder in ein Feld schreibt (`this._x`, `this.state.x`, `st.x`), das
    // Gebautes hält → ihre Gründe ("baut", "r._x", "state.x"). LEEREN IST KEIN BAUEN: `= null | undefined | false` (der Abschied
    // `_disposeFarWaterSheet`, `_kammKroneDispose`) baut nichts, was ein Faden neu bauen müsste — sein neuer Text gilt beim nächsten Abschied
    // NUR DER CODE ZÄHLT (`_codeKern`, takt 9): ein Kommentar, der `T.vec3(` oder `this._x = new …` nennt, baut nichts — die erste
    // Probe dieser Regel nannte ihren eigenen Kommentar einen Bauer, und die Meister-Welt kam am Ort neu an
    _bauerWarum(text) {
        const q = AnazhRealm._codeKern(text);
        const g1 = (v) =>
            !!v &&
            typeof v === "object" &&
            !AnazhRealm._fensterFremd(v) &&
            !!(v.isMaterial || v.isTexture || v.isBufferGeometry || v.isObject3D || v.isNode === true);
        // das Ansehen ruft keinen Getter (A120: `_gelaendeLage.seed` las die Saat vor dem Heil und warf im Selbsttest der Tür)
        const werte = (v) => Object.values(Object.getOwnPropertyDescriptors(v)).filter((d) => "value" in d).map((d) => d.value); // prettier-ignore
        const gebaut = (v) =>
            g1(v) ||
            ((v instanceof Map || Array.isArray(v) || (!!v && Object.getPrototypeOf(v) === Object.prototype)) &&
                [...(v instanceof Map ? v.values() : werte(v))].some(g1));
        // EIN KNOTEN AUS TSL, WIE DER STAMM IHN SCHREIBT (takt 9; flur 31, 6.12.: `_ackerFurche` und `_wegeBodenFarbe` tauschten GRÜN,
        // der Boden-Stoff blieb am alten Programm): der Namensraum kommt als Eingang (`_wegeBodenFarbe(_T, …)`, `_kleidFarbe(TSL, …)`)
        // — sein Knoten-Bau (`T.vec3(`, `_T.mix(`, `TSL.positionWorld`) ist Bauen wie `THREE.TSL`. Bis hier sah die Regel 41 solcher
        // Bauer der Seite nicht, ihr Tausch ließ jeden gebauten Stoff still alt
        const warum = AnazhRealm.BAUT.test(q) ? ["baut"] : [];
        // EIN ABSCHLUSS AM RENDERER IST GEBAUTES (studio18 7.12.): wer eine Funktion an den Renderer legt (`renderer._renderObjectDirect =
        // function …`, die Erst-Zeichnung), hält darin sein Gesetz von damals — bis hier sah die Regel ihn nicht, der Tausch von
        // bild-kosten.js meldete GRÜN, die Erst-Zeichnung zeichnete im Studio bild weiter nach dem alten Text (Zug 328: der neue Nerv
        // `verpasstJe` leer, das Einmal-Tor nie gelegt). Sein Faden legt ihn neu (`STAMM_FAEDEN`), ohne Faden lädt die Seite laut
        for (const m of AnazhRealm._codeKern(q).matchAll(
            /\b(?:renderer|R)\.(_{1,2}\w+) ?= ?(?:function\b|\([^()]*\) ?=>|\w+ ?=>)/g
        ))
            warum.push("renderer." + m[1]);
        const leer = /^\s*(?:null|undefined|false)\s*(?:[;,)\n]|$)/;
        for (const m of q.matchAll(/\b(this\.state|this|st)\.(\w+)\s*(?:\|\||\?\?)?=(?!=)/g)) {
            if (leer.test(q.slice(m.index + m[0].length, m.index + m[0].length + 24))) continue;
            const o = m[1] === "this" ? this : this.state;
            if (o && Object.prototype.hasOwnProperty.call(o, m[2]) && gebaut(o[m[2]]))
                warum.push((m[1] === "this" ? "r." : "state.") + m[2]);
        }
        return [...new Set(warum)];
    }
    // EIN FENSTER EINER ANDEREN TÜR (Fund 5bfa6d6863, netz6 7.12.): der Rahmen eines Studios (der Reiter der Werkstatt, ein anderer
    // Ursprung) ist ein Fenster, dessen Felder die Seite nicht lesen darf — jedes Lesen außer `window`, `self`, `frames`, `closed` …
    // wirft „Blocked a frame … cross-origin frame“. Die Prüfung des Tauschs fragt Gebautes nach `isObject3D`, `isMaterial` …; ein
    // solches Fenster ist nie Gebautes: sie nimmt es aus, bevor sie liest. `window` ist über die Grenze lesbar (HTML, WindowProxy
    // [[Get]] erlaubt `window`), das eigene Fenster ist nie fremd. Bis hier fiel jeder Tausch eines bauenden Buchs, solange ein
    // Reiter offen war und die Prüfung das Fenster erreichte (netz5 Akt 182, netz6 Akt 226, fernost5 mit stoff-gang aus d-netz)
    static _fensterFremd(v) {
        return !!v && typeof v === "object" && v.window === v && v !== globalThis;
    }
    // DER CODE EINES TEXTS (rein): ohne Kommentare, jeder Lauf Leerraum ein Zeichen (mit Zeilenwechsel „\n“, sonst „ “), Zeichenketten,
    // Schablonen (samt `${…}`) und reguläre Ausdrücke unberührt — zwei Fassungen, die nur Kommentar und Umbruch trennt, tragen DENSELBEN
    // Code: ihr Tausch baut nichts neu (gemessen 4.12.: ein Kommentar in einem Bauer lud die Meister-Welt neu wie ein neues Gesetz)
    static _codeKern(q) {
        const s = String(q);
        return s.length < AnazhRealm.CODE_KERN_MERK ? AnazhRealm._codeKernRein(s) : AnazhRealm._codeKernEintrag(s).kern;
    }
    // DAS GEDÄCHTNIS DES CODES (Satz 8: sein Schlüssel IST der Text — wegwerfbar, nie falsch): ein großes Buch (koerper-core 1,3 MB,
    // `_codeKern` 90 ms) liest der Tausch je Namensraum und je Faden neu — der Eintrag trägt den Code und je Quelle, ob er sie enthält
    // (`hat`), der Code erst, wenn ihn einer fragt; die letzten vier Texte, der älteste fällt
    static _codeKernEintrag(s) {
        const M = (AnazhRealm.__codeKernMerk ||= new Map());
        let e = M.get(s);
        if (e) M.delete(s);
        else {
            let kern = null;
            e = { hat: new Map(), get kern() { return (kern ??= AnazhRealm._codeKernRein(s)); } }; // prettier-ignore
        }
        M.set(s, e);
        while (M.size > 4) M.delete(M.keys().next().value);
        return e;
    }
    static _codeKernRein(s) {
        const aus = [];
        const stapel = []; // je offener Schablone die Tiefe ihrer Klammern in `${…}`
        const vorRegex = /^(?:return|typeof|case|do|else|in|of|new|delete|void|throw|yield|await)$/;
        let [i, sig, wort] = [0, "", ""];
        while (i < s.length) {
            const [c, d] = [s[i], s[i + 1]];
            if (c === "/" && d === "/") {
                const e = s.indexOf("\n", i);
                i = e < 0 ? s.length : e;
                continue;
            }
            if (c === "/" && d === "*") {
                const e = s.indexOf("*/", i + 2);
                const [a, b] = [(aus[aus.length - 1] || "").slice(-1), s[e + 2] || ""];
                if (s.slice(i, e).includes("\n")) aus.push("\n");
                else if ((/[\w$]/.test(a) && /[\w$]/.test(b)) || (a === b && "+-/".includes(a))) aus.push(" ");
                i = e < 0 ? s.length : e + 2;
                continue;
            }
            if (/\s/.test(c)) {
                let j = i;
                while (j < s.length && /\s/.test(s[j])) j++;
                // ein Leerzeichen trennt nur zwei Wörter (oder `+ +`, `- -`, `/ /`); ein Zeilenwechsel bleibt (ASI)
                const [a, b] = [(aus[aus.length - 1] || "").slice(-1), s[j] || ""];
                if (s.slice(i, j).includes("\n")) aus.push("\n");
                else if ((/[\w$]/.test(a) && /[\w$]/.test(b)) || (a === b && "+-/".includes(a))) aus.push(" ");
                i = j;
                continue;
            }
            if (c === '"' || c === "'") {
                let j = i + 1;
                while (j < s.length && s[j] !== c && s[j] !== "\n") j += s[j] === "\\" ? 2 : 1;
                aus.push(s.slice(i, j + 1));
                [i, sig, wort] = [j + 1, "a", ""];
                continue;
            }
            if (c === "`" || (c === "}" && stapel.length && stapel[stapel.length - 1] === 0)) {
                if (c === "}") stapel.pop();
                let j = i + 1;
                while (j < s.length && s[j] !== "`" && !(s[j] === "$" && s[j + 1] === "{")) j += s[j] === "\\" ? 2 : 1;
                const auf = s[j] === "$";
                if (auf) stapel.push(0);
                aus.push(s.slice(i, j + (auf ? 2 : 1)));
                [i, sig, wort] = [j + (auf ? 2 : 1), auf ? "{" : "a", ""];
                continue;
            }
            if (c === "/" && (!sig || "(,=:[!&|?{};+-*%<>~^".includes(sig) || vorRegex.test(wort))) {
                let [j, klasse] = [i + 1, false];
                while (j < s.length && s[j] !== "\n" && (klasse || s[j] !== "/")) {
                    if (s[j] === "\\") j++;
                    else if (s[j] === "[") klasse = true;
                    else if (s[j] === "]") klasse = false;
                    j++;
                }
                j++;
                while (j < s.length && /[a-z]/.test(s[j])) j++;
                aus.push(s.slice(i, j));
                [i, sig, wort] = [j, "a", ""];
                continue;
            }
            if (stapel.length && c === "{") stapel[stapel.length - 1]++;
            if (stapel.length && c === "}") stapel[stapel.length - 1]--;
            wort = /[\w$]/.test(c) ? wort + c : "";
            sig = c;
            aus.push(c);
            i++;
        }
        return aus
            .join("")
            .split("\n")
            .map((z) => z.trim())
            .filter(Boolean)
            .join("\n");
    }
    // DIE HERKUNFT DER ERZEUGNISSE (`_bauerFaden`, einmal je Tausch): je Methode der Seite ihr Code (`_codeKern`), wer sie nennt, und
    // welche Glieder sie greift — gegen DIE GRENZE der Welt gelesen, die jede Reise zieht (`_weltAbschied`): am Wirt bleibt, was init
    // vor der Welt schrieb (`_seite.felder`) und `WELT_GRENZE.wirt` samt der Sammler; im Zustand, was die Seite trägt (`_seite.zustand`,
    // `WELT_GRENZE.seite`); in der Szene, was init hineinstellte (`_seite.szene`). Alles andere gehört der Welt und fällt mit ihr.
    // Ohne `_seite` (die Seite stand nie) gehört alles der Seite: keine Ankunft trägt es (fail-closed)
    // DER CODE JE METHODE ALS GEDÄCHTNIS (A143b, 15.12.: `_stammHerkunft` las bei jedem Tausch eines Buchs mit Bauer den Code aller
    // Methoden der Seite neu, `_codeKern` Zeichen für Zeichen — an :4851 1 317 ms in EINER Aufgabe): sein Schlüssel ist die Funktion
    // selbst (ihr Text ändert sich nie, ein getauschtes Buch bringt neue Funktionen), wegwerfbar und nie falsch; der Tausch füllt es
    // in Scheiben über die Bilder (`atme`), die Herkunft liest es. Band: RAIL (Google 2015) — 50 ms je Aufgabe
    static _herkunftKern(f) {
        const M = (AnazhRealm.__herkunftKern ||= new WeakMap());
        let k = M.get(f);
        if (k === undefined) M.set(f, (k = AnazhRealm._codeKern(f)));
        return k;
    }
    // die Methoden, deren Code die Herkunft liest: [Name, Funktion, statisch] — der Seite (über die Instanz) zuerst, dann der Klasse
    static *_herkunftMethoden(w) {
        const da = new Set();
        for (const [ort, st] of [
            [AnazhRealm.prototype, false],
            [AnazhRealm, true],
        ])
            for (const k of Object.getOwnPropertyNames(ort)) {
                const d = Object.getOwnPropertyDescriptor(ort, k);
                if (k === "constructor" || typeof d.value !== "function" || da.has(k)) continue;
                da.add(k);
                const f = st ? d.value : w[k];
                if (typeof f === "function") yield [k, f, st];
            }
    }
    _stammHerkunft() {
        const S = this._seite;
        const G = AnazhRealm.WELT_GRENZE;
        const code = new Map();
        const statisch = new Set();
        for (const [k, f, st] of AnazhRealm._herkunftMethoden(this)) {
            code.set(k, AnazhRealm._herkunftKern(f));
            if (st) statisch.add(k);
        }
        // die Tafeln des Takts (`TAKT_BAUER`: `(w, a) => w._tickX(a)`): ihr Läufer ruft sie und verwirft, was sie geben (`_bauer`)
        const tafel = new Set();
        for (const k of Object.getOwnPropertyNames(AnazhRealm)) {
            const v = AnazhRealm[k];
            if (!/^TAKT_/.test(k) || !v || typeof v !== "object") continue;
            for (const [j, f] of Object.entries(v))
                if (typeof f === "function") code.set(`AnazhRealm.${k}.${j}`, AnazhRealm._herkunftKern(f)), tafel.add(`AnazhRealm.${k}.${j}`); // prettier-ignore
        }
        const seiteFeld = (k) => !S || S.felder.has(k) || G.wirt.includes(k) || G.sammler.has(k);
        const seiteZustand = (k) => !S || S.zustand.includes(k) || G.seite.includes(k);
        // DER SEITEN-CACHE (fluss 9, 5.12.: 13 Bauer hingen an `r._werkStoffGestalt`, 6 an `r._foundryMats` — die Merker der Stoffe
        // leben am Wirt, über jede Ankunft, und luden die Welt bei jedem Tausch ihres Buchs neu): ein Glied der Seite, das ein
        // VERZEICHNIS von Gebautem hält — eine Map, deren Einträge Gebautes tragen; ein Objekt, dessen Werte Stoffe, Texturen,
        // Geometrien, Netze oder abgeleitete Knoten sind (nie ein Satz Uniformen: den lesen bleibende Stoffe je Bild); ein WeakMap/WeakSet —, ist ein Merker: der
        // Tausch leert ihn (`_merkerLeeren`), sein Besitzer füllt ihn beim nächsten Fragen nach dem Gesetz von jetzt, und die Ankunft
        // am Ort fragt. Was ein bleibender Halter schon nahm, behält sein altes Gesetz bis zu seinem Abschied (wie jeder Bau der Welt).
        // Quelle: Vite HMR API (vite.dev/guide/api-hmr): `import.meta.hot.dispose(cb)` — der Besitzer eines gebauten Zustands räumt ihn beim Tausch selbst ab, `accept` nimmt das neue Modul an; ohne Annahme steigt der Tausch bis zum vollen Neu-Laden
        const stueck = (x) => !!x && typeof x === "object" && !AnazhRealm._fensterFremd(x) && !!(x.isMaterial || x.isTexture || x.isBufferGeometry || x.isObject3D); // prettier-ignore
        // ein Eintrag trägt Gebautes bis zwei Ebenen tief (`_werkStoffGestalt`: { werte, graph: { colorNode, … } })
        const knoten = (y) => stueck(y) || (!!y && typeof y === "object" && y.isNode === true);
        const flach = (x) => !!x && typeof x === "object" && (Array.isArray(x) || Object.getPrototypeOf(x) === Object.prototype); // prettier-ignore
        const traegtGebautes = (x) =>
            knoten(x) ||
            (flach(x) && Object.values(x).some((y) => knoten(y) || (flach(y) && Object.values(y).some(knoten))));
        const stehtLeib = (x) =>
            !!x &&
            typeof x === "object" &&
            (x.isObject3D === true ? !!x.parent : flach(x) && Object.values(x).some((y) => !!y && y.isObject3D === true && !!y.parent)); // prettier-ignore
        const merkerWert = (v) => {
            if (v instanceof WeakMap || v instanceof WeakSet) return true;
            // ein LEERER Merker bleibt ein Merker (takt 9: `_werkStoffGestalt` war in der frisch geladenen Welt leer, und 24 Bauer des
            // Stoffs luden laut neu statt am Ort — dieselbe Regel urteilte je nach dem Augenblick der Welt anders); er hält nichts Altes
            // EIN BESTAND IST KEIN MERKER (A143b, 15.12.: der Tausch von siedlung-tor ließ `_portalMembranes` fallen, je Tausch blieben
            // 10 Membranen als Waisen in der Szene, 30 Leiber für 10 Tore): eine Tafel, deren Eintrag einen STEHENDEN Leib trägt
            // (ein Object3D mit Eltern), hält Geschichte der Welt — sie fällt nie, der Faden ihres Buchs gießt aus ihr neu
            if (v instanceof Map) return [...v.values()].every(traegtGebautes) && ![...v.values()].some(stehtLeib);
            if (!v || typeof v !== "object" || Object.getPrototypeOf(v) !== Object.prototype) return false;
            const w = Object.values(v);
            return w.length > 0 && w.every((y) => stueck(y) || (!!y && y.isNode === true && !y.isUniformNode));
        };
        // — DAS FAULE EINZELSTÜCK (`_instanzMatrixKnoten`, `_stlWegeMatMemo`): ein abgeleiteter Knoten, ein Stoff, eine Textur, eine
        // Geometrie, die ihr Besitzer nur faul legt (`X || (X = …)`, `X ??= …`, `if (!X) X = …`, `if (X) return X`) — jeder Leser
        // trug ihr Fehlen schon vor dem ersten Bau. Nie eine Uniform: sie schreibt der Takt je Bild in DAS Stück, das bleibende Stoffe lesen
        let alles = null;
        const faul = (k) => {
            alles = alles || [...code.values()].join("\n");
            const g = "(?:this\\.state|this|st|AnazhRealm)\\." + k + "\\b";
            // der Code ohne Leerraum zwischen Zeichen (`_codeKern`): `if(!this.X)this.X=…`, `this.X||(this.X=…)`
            return new RegExp(`${g}\\|\\|\\(${g}=(?!=)|${g}(?:\\|\\||\\?\\?)=(?!=)|if\\(!${g}\\)\\{?\\n?${g}=(?!=)|if\\(${g}\\)return\\b`).test(alles); // prettier-ignore
        };
        const einzel = (v) => stueck(v) || (!!v && typeof v === "object" && v.isNode === true && !v.isUniformNode);
        const merker = (art, k) => {
            const v = art === "zustand" ? this.state && this.state[k] : art === "klasse" ? AnazhRealm[k] : this[k];
            return merkerWert(v) || (einzel(v) && faul(k));
        };
        // DIE SZENE DER SEITE (`_seite.szene`, was init hineinstellte — die Ankunft lässt es stehen): hält jedes ihrer Glieder ein Glied
        // der Seite beim Namen (`state.skybox`, `state.sunMesh` …), stellt, wer nur `scene.add` ruft, der Welt hinein — sonst greift
        // jedes `scene.add` die Seite. Eine Gestalt der Seite trägt ihre Gestalt-Glieder mit (das Ziel des Sonnenlichts `light.target`:
        // gemessen an der Meister-Welt 4.12. die EINE Waise unter 5 Gliedern der Szene, ein namenloses Object3D)
        const traegt = new Set();
        const gestalt = (x) => {
            traegt.add(x);
            if (AnazhRealm._fensterFremd(x)) return;
            if (x.isObject3D)
                for (const y of Object.values(x))
                    if (y && !AnazhRealm._fensterFremd(y) && y.isObject3D && y !== x.parent) traegt.add(y);
        };
        const sammle = (v) => {
            if (!v || typeof v !== "object") return;
            gestalt(v);
            if (v instanceof Map || Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype)
                for (const x of v instanceof Map ? v.values() : Object.values(v))
                    if (x && typeof x === "object") gestalt(x);
        };
        for (const k of Object.keys(this)) if (seiteFeld(k)) sammle(this[k]);
        for (const k of Object.keys(this.state || {})) if (seiteZustand(k)) sammle(this.state[k]);
        const szeneFrei = !!S && [...S.szene].every((o) => traegt.has(o));
        const nennt = new Map();
        const rufer = (k) => {
            if (!nennt.has(k)) {
                const re = new RegExp("(?<![\\w$])" + k.replace(/\$/g, "\\$") + "(?![\\w$])");
                nennt.set(
                    k,
                    [...code].filter(([n, q]) => n !== k && q.includes(k) && re.test(q)).map(([n]) => n)
                );
            }
            return nennt.get(k);
        };
        const griffe = new Map();
        // DIE GRIFFE EINER METHODE: jedes Glied am Wirt oder im Zustand, das sie setzt oder füllt (`=`, `||=`, `.set(`, `.push(`, `.add(`,
        // `[i] =`, `.x.y =`) — auch durch einen Namen, der es hält (`const st = this.state`, `const kk = st.kammKrone`, `const f =
        // this._foundry`); `AnazhRealm.X` (der Klasse, bleibt immer) und `this.X` einer statischen Methode greifen die Seite
        const greift = (m) => {
            if (griffe.has(m)) return griffe.get(m);
            const q = code.get(m) || "";
            const al = new Map([["st", ["zustand"]]]);
            for (const a of q.matchAll(/\b(?:const|let|var)\s+(\w+)\s*=\s*(this\.state|this)\s*[;,)\n]/g))
                al.set(a[1], [a[2] === "this" ? "feld" : "zustand"]);
            for (const a of q.matchAll(
                /\b(?:const|let|var)\s+(\w+)\s*=\s*(this\.state|this|\w+)\.(\w+)\s*(?:[;,)\n]|\|\||\?\?|&&)/g
            )) {
                // … auch ein Glied der KLASSE (`const memo = AnazhRealm._tierOfenMemo || (…)`, und `this.X` einer statischen Methode)
                const b =
                    a[2] === "this.state"
                        ? ["zustand"]
                        : a[2] === "AnazhRealm" || (a[2] === "this" && statisch.has(m))
                          ? ["klasse"]
                          : a[2] === "this"
                            ? ["feld"]
                            : al.get(a[2]);
                if (b && b.length === 1 && !(b[0] === "feld" && a[3] === "state")) al.set(a[1], [b[0], a[3]]);
            }
            const AEND = "((?:\\.\\w+)*\\.(?:set|push|add|unshift|splice|attach)\\(|\\s*(?:\\|\\||\\?\\?|\\+|-)?=(?!=)|\\[[^\\]\\n]*\\]\\s*=(?!=)|(?:\\.\\w+)+\\s*=(?!=))"; // prettier-ignore
            const [seite, welt, merk] = [new Set(), new Set(), new Set()];
            // EIN WERT TRÄGT KEIN ERZEUGNIS: geleert (`= null`), gezählt (`+=`, `n + 1`, `aussen + 500`), eine Zahl, ein Text, eine
            // Zeit — nie ein Objekt, das ein Bauer goss (`st.camera.far = aussen + 500` am Fern-Ring, `fr.rauchQuellen = n` am Rauch);
            // ein Vektor, der sich setzt (`.position.set(…)`), ebenso
            const wert = (e) => {
                // … ein Zähler, der sich aus seinem Vorgabewert hebt (`(AnazhRealm._ofenTakt || 0) + 1`), ist eine Zahl
                const t = e.trim().replace(/\(\s*[\w$.]+\s*(?:\|\||\?\?)\s*-?\d[\d.]*\s*\)/g, "0");
                if (/^(?:-?[\d.]|["'`]|true\b|false\b|null\b|undefined\b|!|typeof\b|void\b|Date\.now\(|performance\.now\(|Math\.|Number\(|String\(|Boolean\()/.test(t)) return true; // prettier-ignore
                return !/\bnew\b|\|\||\?\?|&&|\?|[{[]/.test(t) && /\d|[+\-*/%<>]|[!=]==?/.test(t.replace(/=>/g, ""));
            };
            const nimm = (art, k, x) => {
                const rest = q.substr(x.index + x[0].length - x[x.length - 1].length, 160);
                const zug = x[x.length - 1];
                if (/^\s*[+-]=/.test(zug)) return;
                // DAS FAULE LEERE GEFÄSS (takt 9): `X || (X = {})`, `X ??= new WeakMap()` legt ein Gefäß, das nichts trägt — was es füllt
                // (`.set(`, `[k] =`), greift für sich (der Schlüssel `_leuchtOhne` am `_leuchtStoff` ließ vier Bauer des Lichts laut neu
                // laden). Ein Glied, das LEERT (`state.creatures = []`), greift weiter: es setzt die Welt zurück
                if (/^\s*(?:\|\||\?\?)?=\s*(?:\{\s*\}|\[\s*\]|new (?:Weak)?(?:Map|Set)\(\s*\))\s*[;,)\n]/.test(rest) && (/^\s*(?:\|\||\?\?)=/.test(rest) || /(?:\|\||\?\?)\($/.test(q.slice(Math.max(0, x.index - 3), x.index)))) return; // prettier-ignore
                if (/=$/.test(zug.trim()) && wert(rest.slice(rest.indexOf("=") + 1).split(/[;\n]/)[0])) return;
                const ruf = /^((?:\.\w+)*)\.(set|push|add|unshift|splice|attach)\($/.exec(zug);
                if (ruf && ruf[1] && ruf[2] === "set") return;
                if (ruf && rest.slice(zug.length).split(/[;\n]/)[0].split(",").every(wert)) return;
                // die Szene selbst ist der Seite, ihre Glieder sind der Welt — außer was die Seite hineinstellt (`_seite.szene`)
                if (art === "zustand" && k === "scene" && /^\.(?:add|attach)\(/.test(rest) && szeneFrei) return;
                const n = (art === "zustand" ? "state." : art === "klasse" ? "A." : "r.") + k;
                // DIE KLASSE BLEIBT IMMER (`AnazhRealm.X`, `this.X` einer statischen Methode) — und urteilt nach DERSELBEN Regel wie der
                // Wirt (fluss 45; 6.12. 23:57 lud f7d8f590 jede Welt kalt, die Kette von `_foundryTreeMaterial` stieg bis `_ofenVorlage`,
                // und dort hob allein der Zähler `AnazhRealm._ofenTakt` „die Seite“): ein Wert, ein leeres Gefäß greifen nichts, ein
                // Verzeichnis von Gebautem (das Memo der Ofen-Vorlagen `_tierOfenMemo`) ist ein Merker, der Tausch leert es
                const derSeite = art === "zustand" ? seiteZustand(k) : art === "klasse" || seiteFeld(k);
                // ein Merker der Seite fällt am Tausch wie ein Glied der Welt mit ihrem Abschied: er ist die Grenze, nie der Grund
                if (derSeite && merker(art, k)) (merk.add(n), welt.add(n));
                else (derSeite ? seite : welt).add(n);
            };
            for (const x of q.matchAll(new RegExp("\\bthis\\.state\\.(\\w+)" + AEND, "g"))) nimm("zustand", x[1], x);
            for (const x of q.matchAll(new RegExp("(?<![\\w$.])this\\.(?!state\\b)(\\w+)" + AEND, "g"))) nimm(statisch.has(m) ? "klasse" : "feld", x[1], x); // prettier-ignore
            for (const x of q.matchAll(new RegExp("(?<![\\w$.])AnazhRealm\\.(\\w+)" + AEND, "g")))
                nimm("klasse", x[1], x);
            for (const [a, b] of al)
                for (const x of q.matchAll(new RegExp("(?<![\\w$.])" + a + "\\.(\\w+)" + AEND, "g")))
                    if (b.length === 1) nimm(b[0], x[1], x);
                    else nimm(b[0], b[1], x);
            const g = { seite: [...seite], welt: [...welt], merker: [...merk] };
            griffe.set(m, g);
            return g;
        };
        // WAS EIN RUFER MIT DEM ERZEUGNIS VON `von` TUT, je Zeile, die es nennt: „reicht“ (gibt es weiter: `return`, `=> this.von(`),
        // „verwirft“ (der Ruf allein: `this.von(…);` — der Bauer legte es selbst ab), sonst „haelt“ (er legt es irgendwo hin)
        // (der Satz beginnt nach dem letzten `;`, `{` oder `}` am Zeilenende vor dem Namen)
        // NUR EIN RUF NIMMT EIN ERZEUGNIS (fluss 9, 5.12.: 15 Bauer stiegen über `typeof this._workshopRebuildPreviewMesh ===
        // "function"` und `if (bp) this.selectBlueprintForEdit(…);` bis in die Omnibox und luden die Welt neu): ein Name, der kein Glied
        // ist (in einer Zeichenkette, im Log), und ein Typ-Test (`typeof this.von`) nehmen nichts; ein Ruf, der hinter seiner
        // Bedingung (`if (…)`, `else`) den Satz beendet, verwirft seinen Wert wie der Ruf allein
        const klammerZu = (s, i) => {
            for (let t = 0; i < s.length; i++) if (s[i] === "(") t++; else if (s[i] === ")" && --t === 0) return i; // prettier-ignore
            return -1;
        };
        const ohneBedingung = (satz) => {
            for (let s = satz.trim(), alt = null; ; alt = s) {
                if (s === alt) return s;
                s = s.replace(/^\}\s*/, "").replace(/^else\b\s*/, "");
                const b = /^(?:if|while)\s*\(/.exec(s);
                if (b) {
                    const z = klammerZu(s, b[0].length - 1);
                    if (z < 0) return s;
                    s = s.slice(z + 1).trim();
                }
            }
        };
        // DER RÜCKRUF GIBT SEINEN WERT DEM, DER IHN RUFT (fluss 45; die Kette von `_foundryTreeMaterial` stieg über
        // `this._imLeerlauf(() => this._gliederVorratTick(), 1000)` in `_gliederBestellen` und las dessen Auftrags-Verzeichnis als Halter
        // des Erzeugnisses — der Leerlauf verwirft, was sein Rückruf gibt): ein Pfeil im Ruf einer Methode der Seite reicht seinen Wert
        // nur weiter, wenn jene Methode den Ruf eines ihrer Eingänge zurückgibt (`_syncBauen(w, g) { … return g(); }`) — sonst fällt er
        const rueckrufFaellt = (satz) => {
            // vom Pfeil rückwärts über seine Eingänge (`()`, `(a, b)`, `x`) bis zur offenen Klammer des Rufs, der ihn trägt
            let [i, t] = [satz.slice(0, satz.lastIndexOf("=>")).trimEnd().length - 1, 0];
            for (; i >= 0; i--) {
                const c = satz[i];
                if (c === ")") t++;
                else if (c === "(" && --t < 0) break;
            }
            const callee = i > 0 && /(?:this|AnazhRealm)\.(\w+)\s*$/.exec(satz.slice(0, i));
            const cq = callee && code.get(callee[1]);
            const kopf = cq && /^(?:async\s+)?\w+\s*\(([^()]*)\)\s*\{/.exec(cq);
            if (!kopf) return false; // ein fremder Ruf (`.then`, `.map`) oder ein Kopf, den die Regel nicht liest: der Wert reicht weiter
            const ein = kopf[1]
                .split(",")
                .map((s) => s.trim().split(/[\s=]/)[0])
                .filter(Boolean);
            return !ein.some((e) =>
                new RegExp(`(?:\\breturn\\s+(?:await\\s+)?|=>\\s*)${e.replace(/\$/g, "\\$")}\\(`).test(cq)
            );
        };
        const fluss = (m, von) => {
            const q = code.get(m) || "";
            if (tafel.has(m)) return "verwirft";
            let art = "verwirft";
            for (const x of q.matchAll(new RegExp("(?<![\\w$])" + von + "(?![\\w$])", "g"))) {
                const vor = q.slice(0, x.index);
                if (!/\.$/.test(vor) || /\btypeof\s+(?:this|AnazhRealm)\.$/.test(vor)) continue;
                const a = Math.max(vor.lastIndexOf(";\n"), vor.lastIndexOf("{\n"), vor.lastIndexOf("}\n"));
                const satz = vor.slice(a < 0 ? 0 : a + 2);
                if (/^return\b/.test(satz)) return "reicht";
                if (/=>\s*\(?\s*(?:this|AnazhRealm)\.$/.test(satz)) {
                    if (rueckrufFaellt(satz)) continue;
                    return "reicht";
                }
                const ruf = q[x.index + von.length] === "(";
                if (ruf && /^(?:await\s+)?(?:this|AnazhRealm)\.$/.test(satz)) continue;
                const zu = ruf ? klammerZu(q, x.index + von.length) : -1;
                if (zu > 0 && /^(?:await\s+)?(?:this|AnazhRealm)\.$/.test(ohneBedingung(satz)) && /^\s*(?:[;}\n]|$)/.test(q.slice(zu + 1, zu + 3))) continue; // prettier-ignore
                art = "haelt";
            }
            return art;
        };
        return { code, rufer, greift, fluss, seiteFeld, seiteZustand, szeneFrei, merkerWert };
    }
    // DER FADEN DER KUPPEL (das Wetter als Blase 7.12.; er wohnt in der NAHT, nicht im Buch des Himmels): ein neues Gesetz der Wolke
    // (`_frontDeckung` · `_wolkenFeld` · `_wolkenMenge` · `_himmelSicht` · `_hinterDerWolke` · `_wolkenKarte`, bild-himmel) baut, was
    // es goss, aus dem Gesetz von JETZT — jedes Stück mit dem Bauer, der jetzt gilt: die Kuppel (ihr Knoten, wie `_polarlichtKuppel`),
    // der Pass der Karte des Wurfs (der jetzige Bau der Karte, nur sein Pass zieht in die stehende Karte — ihr Ziel und seine Leser
    // bleiben, sie malt im nächsten Takt), Sonne, Mond und Sterne hinter der Wolke (ihr Faktor neu auf der Deckkraft davor), der
    // Spiegel-Pass (er fällt, der nächste Spiegel baut ihn mit der Sicht von jetzt) und der Satz der Uniformen des Himmels
    // (`_himmelSatzFaden`). WARUM IN DER NAHT (Bruch 7.12., Akt 1026 an der Meister-Welt: nach hin und zurück der Kuppel zeichnete die
    // Welt 121 Rufe in ein Bild aus Schwarz, `skyboxUniforms.front` stand noch): stand der Faden im Buch des Himmels, ging er mit dem
    // Rücktausch auf eine Fassung ohne ihn — `STAMM_FAEDEN` nannte ihn, die Seite trug ihn nicht mehr, und Kuppel, Karte und Körper
    // behielten die Knoten der Fassung, die eben ging. Die Naht tauscht zuerst und kehrt zuletzt zurück: so läuft der Faden in beide
    // Richtungen mit den Bauern der Fassung, die gilt. → die Zahl der neu gebauten Stücke
    _kuppelFaden() {
        const st = this.state;
        if (!st.skyboxUniforms) return 0;
        const T = THREE.TSL;
        let n = 0;
        const m = st.skybox && st.skybox.material;
        if (m) {
            m.colorNode = this._himmelSicht(T.normalize(T.positionLocal));
            AnazhRealm._himmelImUnendlichen(m);
            m.needsUpdate = true;
            n++;
        }
        const K = st.wolkenKarte;
        if (K) {
            st.wolkenKarte = null;
            let neu = null;
            try {
                neu = this._wolkenKarte();
            } finally {
                st.wolkenKarte = K;
            }
            // der neue Pass liest seinen Ursprung; er teilt den Vektor der stehenden Karte (ihr Takt schreibt ihn, ihre Leser lesen
            // ihn) — sein eigenes Ziel und seine übrigen Uniforms fallen
            neu.U.ursprung.value = K.U.ursprung.value;
            const alt = K.pass;
            K.pass = neu.pass;
            K.zeit = NaN;
            neu.rt.dispose();
            if (alt && alt.material && typeof alt.material.dispose === "function") alt.material.dispose();
            n++;
        }
        n += this._hinterFaden(T.materialOpacity);
        if (st.spiegelPass) {
            if (st.spiegelPass.mat && typeof st.spiegelPass.mat.dispose === "function") st.spiegelPass.mat.dispose();
            st.spiegelPass = null;
            n++;
        }
        return n + this._himmelSatzFaden();
    }
    // DER FADEN DER KARTE DER SICHT (A210; er wohnt in der NAHT wie `_kuppelFaden`, damit er auch den Rücktausch trägt): ein neues
    // Gesetz der Karte (bild-himmel `_himmelKarteNeu`, `_himmelOktZurueckTsl`, `_himmelSichtRoh` …) gießt ihren Pass im nächsten Takt
    // neu und ganz (`neu`, `ganz`) in DASSELBE Ziel — ein Ziel fällt nie, solange ein Leser es hält (OMEN 16.12. 23:01: „Destroyed
    // texture himmel-karte used in a submit“, jeder Submit verworfen, das Bild schwarz); danach bauen ihre Leser neu, Kuppel und
    // Spiegel (`_kuppelFaden`). Bis hier lud jeder Tausch der Karte kalt („geänderte Bauer ohne Faden: _himmelOktZurueckTsl“).
    // → die Zahl der neu gebauten Stücke
    _himmelKarteFaden() {
        const K = this.state.himmelKarte;
        let n = 0;
        if (K) {
            K.neu = true;
            K.ganz = true;
            n++;
        }
        return n + this._kuppelFaden();
    }
    // DER FADEN DES AUGES DER NACHT (nacht6 8.12.; er wohnt in der NAHT wie `_kuppelFaden`, damit er auch den Rücktausch trägt): ein
    // neues Gesetz des Auges (bild-kosten `_nachtAuge`) zieht in den EINEN Knoten, der es in der STEHENDEN Post-Kette trägt — die
    // Summe `gesehen = combined + nurBeiStaerke(auge, nightFactor)` (`_ensurePostProcessing`): ihr Auge baut neu aus `combined` nach
    // dem Gesetz, das jetzt gilt (hin wie zurück), alles andere ERBT: Pass, Ziele, TRAA, Bloom, Kuppel, Uniform-Objekte (die Uniform
    // der Nacht `_nachtAugeU` bleibt dasselbe Objekt, ihr Schreiber schreibt weiter). Neu kompiliert nur das Ausgabe-Quad. Bis hier
    // (nacht5, Akt 792 an der 4851) baute der Faden Post-Kette und Kuppel NEU und gab die alten frei: die Welt las danach tote
    // Ziele, das Bild stand schwarz, und der Rücktausch heilte nicht. Die Stoffe der Erscheinung (Umkehr `vor`: Mond-Scheibe,
    // Tor, Flamme, Aura) behalten das Auge ihres Baus — ihr nächster Bau liest das jetzige; beim Namen in der Zeile. Band: Unreal
    // Engine Live Coding — Render Targets, Uniform Buffer und Post-Process-Volumes überleben als dieselben Objekte, nur der Code
    // des geänderten Knotens wechselt. → die Zeile der Antwort
    _nachtAugeFaden() {
        const st = this.state;
        const [pp, u] = [st.postProcessing, st.postProcessingUniforms];
        const rest = "Stoffe der Erscheinung (Mond-Scheibe, Tor, Flamme, Aura) behalten das Auge ihres Baus";
        if (!pp || !u) return `keine Post-Kette (die nächste baut nach dem Gesetz von jetzt) · ${rest}`;
        const N = u.nightFactor;
        const wurzeln = [pp.outputNode, ...Object.values(u.ausgabe || {})].filter((n) => n && n.isNode === true);
        // die Summe, deren zweiter Summand der Ruf der Stufe mit der Stärke `nightFactor` ist — der EINE Ort des Auges (je Knoten
        // seine id: ein Knoten reist als Hülle von TSL und roh, wie in der Zerleg-Linse `ketteKante`)
        // … und durch die Hülle der Absicht (r184: jeder Ruf einer `Fn` und jeder Operator kommt als `toVarIntent()`, ein VarNode um
        // den Knoten) bis zum Kern: der Ruf der Stufe ist ein ShaderCallNodeInternal mit den Eingängen [stufe, staerke]
        const kern = (x) => {
            for (let i = 0; x && i < 8 && (x.isVarNode === true || x.isContextNode === true) && x.node; i++) x = x.node;
            return x;
        };
        const nId = kern(N).id;
        const treffer = new Map();
        const gesehen = new Set();
        const stapel = [...wurzeln];
        while (stapel.length) {
            const n = stapel.pop();
            if (!n || gesehen.has(n.id)) continue;
            gesehen.add(n.id);
            const b = n.isOperatorNode === true && n.op === "+" ? kern(n.bNode) : null;
            const s =
                b && b.isShaderCallNodeInternal === true && Array.isArray(b.rawInputs) ? kern(b.rawInputs[1]) : null;
            if (s && s.id === nId) treffer.set(n.id, [n, b]);
            for (const key of Object.getOwnPropertyNames(n)) {
                if (key[0] === "_") continue;
                const v = n[key];
                if (v && v.isNode === true) stapel.push(v);
                else if (Array.isArray(v)) for (const x of v) if (x && x.isNode === true) stapel.push(x);
            }
        }
        // fail-closed: ohne genau EINEN Ort bleibt die Kette, wie sie steht — der Bruch beim Namen
        if (treffer.size !== 1)
            throw new Error(
                `DAS AUGE DER NACHT: die stehende Post-Kette trägt ${treffer.size} Summen des Auges (combined + nurBeiStaerke(auge, nightFactor)) statt einer — die Kette bleibt`
            );
        const [[g, ruf]] = treffer.values();
        const alt = ruf.rawInputs[0];
        ruf.rawInputs[0] = this._nachtAuge(g.aNode);
        if (!ruf.rawInputs[0] || ruf.rawInputs[0].isNode !== true) {
            ruf.rawInputs[0] = alt;
            throw new Error("DAS AUGE DER NACHT: das Gesetz von jetzt gibt keinen Knoten — die Kette bleibt");
        }
        // die Graph-Schlüssel rechnen neu (die Wurzel trägt die Version, wie die Zerleg-Linse), das Ausgabe-Quad baut sein Programm
        for (const w of wurzeln) w.needsUpdate = true;
        pp.needsUpdate = true;
        return `Auge der Post-Kette neu (1 Knoten in ${gesehen.size}, Pass, Ziele, Kuppel und Uniformen geerbt) · ${rest}`;
    }
    // DER FADEN DES WURFS (takt 34, 7.12.; er wohnt in der NAHT wie `_kuppelFaden`, damit er auch den Rücktausch trägt): ein neues
    // Gesetz des Wurfs des Feuers (bild-schatten `_lichtWurf`) stellt den STEHENDEN Wurf (`_lichtWurfK`) auf das Gesetz von jetzt.
    // Trägt die Fassung den EINEN Vergleich der Würfel-Tiefe (`_wurfEinKnoten`), baut er seinen Knoten damit neu, auf seiner Karte;
    // trägt sie ihn nicht (der Rücktausch: bis hier lehnte die Naht ihn ab — „geänderte Bauer ohne Faden: _lichtWurf“, Studio des
    // Bilds Zug 155 lud kalt), filtert der Wurf wieder mit dem Rumpf des Vendors: der eigene Filter fällt, der Knoten baut beim
    // nächsten Programm neu — auf derselben Karte, solange der Wurf sein Ziel hält (sonst bleibt der Knoten, wie er ist).
    // → die Zahl der neu gestellten Stücke
    _lichtWurfFaden() {
        const W = this._lichtWurfK;
        const roh = W && W.roh;
        if (!roh) return 0;
        if (typeof this._wurfEinKnoten === "function") {
            this._wurfEinKnoten(W);
            return 1;
        }
        const eigen = (k) => Object.prototype.hasOwnProperty.call(roh, k);
        if (!eigen("setupShadowFilter")) return 0;
        delete roh.setupShadowFilter;
        if (eigen("setupRenderTarget") && roh.shadowMap) roh._node = null;
        return 1;
    }
    // DER FADEN DER LUFT (fernost5 7.12.; er wohnt in der NAHT wie `_kuppelFaden`, damit er auch den Rücktausch trägt): ein neues Gesetz
    // der Luft der Stoffe (bild-himmel `_luftEnsure`, oder ein Export der Wurzel, den sie liest — welt-licht `luftUnterDecke`) baut ihre
    // Knoten neu und legt sie in `scene.fogNode` — jeder Stoff der Szene nimmt sie mit seinem nächsten Programm. Der Satz der Uniformen
    // bleibt (`state.luftUniformen`, die Fassung davor hielt ihn nur in `state.luft.U`): der Takt der Luft, der Schacht und jeder Leser
    // behalten ihre Bindung. Der Spiegel-Pass und das Feld mit seinem Panorama nahmen die Knoten beim Bau — sie fallen, ihr nächster
    // Takt baut sie aus der Luft von jetzt. Bricht der Bau, steht die alte Luft wieder und der Grund fällt laut.
    // → die Zahl der neu gebauten Stücke
    _spiegelPassFaden() {
        const st = this.state;
        if (!st.spiegelPass) return 0;
        if (st.spiegelPass.mat && typeof st.spiegelPass.mat.dispose === "function") st.spiegelPass.mat.dispose();
        st.spiegelPass = null;
        return 1;
    }
    // DER FADEN DES TIEFEN-ABBILDS (schnee6 8.12.; er wohnt in der NAHT, damit er auch den Rücktausch trägt): der Satz (Pipeline,
    // Attrappe) fällt mit seinen Puffern (`_gpuFreigeben`), das nächste Bild baut ihn aus dem Gesetz von jetzt — die Leser (Pyramide,
    // weiche Ufer) lesen dasselbe Abbild weiter. → die Zahl der gefallenen Sätze
    _tiefenAbbildFaden() {
        const A = this._tiefenAbbildGpu;
        if (!A) return 0;
        if (typeof AnazhRealm._gpuFreigeben === "function") AnazhRealm._gpuFreigeben(A); // der Rücktausch trägt die Freigabe nicht
        this._tiefenAbbildGpu = null;
        return 1;
    }
    // DER FADEN DES HALMS IM JAHR (schnee7 8.12.; in der NAHT, damit er auch den Rücktausch trägt): die Gestalt des Halms liest die
    // Präsenz des Jahrs × (1 − Decke des Schnees) — die Ferne baut ihren Knoten neu (`_halmFerneFaden`), die Nähe ihren Stoff der Gestalt
    // (`_foundryStoffFaden`). → die Zeile der Antwort
    _halmImJahrFaden() {
        const fern = typeof this._halmFerneFaden === "function" ? this._halmFerneFaden() : 0;
        const nah =
            typeof this._foundryStoffFaden === "function" ? this._foundryStoffFaden() : "ohne Stoff der Gestalt";
        return `Halm im Jahr: Ferne ${fern} Stoffe · Nähe ${nah}`;
    }
    _luftFaden() {
        const st = this.state;
        const alt = st.luft;
        if (!alt || !st.scene) return 0;
        const fogAlt = st.scene.fogNode;
        if (!st.luftUniformen) st.luftUniformen = alt.U;
        st.luft = null;
        try {
            this._luftEnsure();
        } catch (e) {
            st.luft = alt;
            st.scene.fogNode = fogAlt;
            throw e;
        }
        let n = 1;
        if (st.spiegelPass) {
            if (st.spiegelPass.mat && typeof st.spiegelPass.mat.dispose === "function") st.spiegelPass.mat.dispose();
            st.spiegelPass = null;
            n++;
        }
        if (st.feldPass) {
            this._feldPassDispose();
            n++;
        }
        // JEDES BÜNDEL DER SZENE NIMMT NEU AUF: die Luft steht in jedem Programm, ein Bündel spielte die Aufnahme mit den Programmen
        // der Luft davor ab — sie bauen nicht mehr, und was es trug, fiel aus dem Bild (fernost5 7.12., Nami: die Bäume fehlten nach
        // dem Tausch, bis die Seite neu lud). Wie beim Wechsel der Horizont-Karte (dirigent-kern)
        st.scene.traverse((o) => {
            if (o.isBundleGroup === true) {
                o.needsUpdate = true;
                n++;
            }
        });
        return n;
    }
    // DER FADEN DER TAFELN (studio20 7.12., das Erbe der Puffer; Band: Unreal Live Coding und Unity Shader Reload binden die LEBENDEN
    // Puffer neu): ein neuer Text der Tafeln (welt-licht `atmoTafeln`) baut ihre Pässe mit dem Gesetz von jetzt, gebunden an DIESELBEN
    // Ziele und Uniform-Objekte — zurück kommt dasselbe `state.atmoLut` (Kuppel, Luft, Spiegel und Umgebung behalten ihre Knoten, kein
    // Programm baut neu), seine Schlüssel stehen leer, der Takt der Atmosphäre zeichnet die Tafeln im nächsten Bild neu. Bis hier
    // lud die Seite an jedem geänderten `atmoTafeln` kalt („_atmoLutBau greift state.atmoLut“). → die Zahl der neu gebauten Stücke
    // DIE WELT BINDET IHRE LEBENDEN UNIFORMEN SELBST (nacht2 8.12.): `teilen` legt jedem neuen Satz der Tafeln je Schlüssel das
    // Uniform-Objekt des stehenden Satzes unter (gleiche Art des Werts), BEVOR ein Pass des neuen Texts entsteht — jeder Text, mit
    // Erbe oder ohne, baut auf DENSELBEN Uniformen, die der Takt schreibt und jeder Leser goss (die Umgebung der Stoffe, das Feld der
    // Sterne, der Schatten, das Portal, das Wasser). Kennt der neue Satz einen Schlüssel des stehenden nicht oder trägt er ihn in
    // anderer Art, bricht der Faden beim Namen (die Seite lädt laut neu) — nie liest ein Leser eine Uniform, die keiner mehr schreibt.
    // Bis hier legte der Rücktausch auf einen Text ohne Erbe ein neues A mit neuen Uniformen an und baute nur Kuppel und Luft neu:
    // jeder andere Leser stand auf den toten Uniformen des alten A, eingefroren in der Stunde der Probe (4851, Akt 760 hin und
    // zurück, studio20: die Umgebung der Stoffe trug das Licht des Tags — PMREM in Nacht-Einheit 3,1·10⁻⁸ × `licht` des Tags —,
    // jede Fläche der Welt stand nachts rosa-weiß, der Himmel schwarz).
    _atmoTafelnFaden() {
        const st = this.state;
        const alt = st.atmoLut;
        if (!alt) return 0;
        const art = (u) => (u.value !== null && typeof u.value === "object" ? u.value.constructor : typeof u.value);
        let gebunden = null;
        const neu = __weltLicht.atmoTafeln({
            G: this._atmoGesetz(),
            M: this._atmoMediumJetzt(),
            teilen: (u) => {
                const satz = this._uniformHeimatTeilen(u);
                const fehlt = [];
                for (const k of Object.keys(alt.U)) {
                    const [a, n] = [alt.U[k], satz[k]];
                    if (!a || a.isNode !== true) continue;
                    if (!n || n.isNode !== true || art(a) !== art(n)) fehlt.push(k);
                    else satz[k] = a;
                }
                if (fehlt.length)
                    throw new Error(
                        `_atmoTafelnFaden: der neue Text der Tafeln trägt die lebenden Uniformen ${fehlt.join(", ")} nicht (oder in anderer Art) — ihre Leser stünden auf toten Uniformen`
                    );
                return (gebunden = satz);
            },
            erbe: alt,
        });
        if (neu.U !== gebunden) throw new Error("_atmoTafelnFaden: der neue Text der Tafeln ging an `teilen` vorbei");
        if (neu === alt) return 1;
        // EIN TEXT OHNE ERBE (der Rücktausch einer Probe auf die Linie davor): das neue A gilt auf den Uniformen von eben; seine
        // Ziele sind neu — Kuppel, Luft und das Feld der Sterne (es goss die Himmels-Sicht, `himmelFarbe`) bauen aus ihm neu (laut,
        // die Zahl der Stücke), nie bleibt die Welt auf einem Text, den sie nicht trägt
        st.atmoLut = neu;
        this.log(
            "FADEN DER TAFELN: der Text von atmoTafeln kennt kein Erbe — Kuppel, Luft und Sterne bauen aus dem neuen A neu, die Uniformen bleiben",
            "WARN"
        );
        let n = 1 + this._kuppelFaden() + this._luftFaden();
        if (st.starField) {
            this._buildStarField();
            n++;
        }
        return n;
    }
    // DER FADEN DER FRONT (`_frontAm`, die Front am Ort als Funktion des Shaders): Kuppel, Karte des Wurfs und Luft der Stoffe tragen sie
    // in ihren Programmen — beide Fäden bauen sie aus der Fassung von jetzt. → die Zahl der neu gebauten Stücke
    _frontFaden() {
        return this._kuppelFaden() + this._luftFaden();
    }
    // DIE KÖRPER HINTER DER WOLKE NEU (`_kuppelFaden`): Sonne, Mond und Sterne tragen den Faktor des Gesetzes von jetzt auf ihrer
    // Deckkraft davor — der Stoff bleibt, nur sein Faktor wechselt (kein Bau: kein Knoten entsteht hier, `_hinterDerWolke` legt ihn).
    // `deckkraft`: die Deckkraft des Stoffs als Knoten (`materialOpacity`, der Rufer reicht sie). → die Zahl der Stoffe
    _hinterFaden(deckkraft) {
        const st = this.state;
        let n = 0;
        const B = this._hinterBasis || (this._hinterBasis = new WeakMap());
        for (const o of [st.sunMesh, st.moonMesh, st.starField]) {
            const mat = o && o.material;
            if (!mat || !mat.opacityNode) continue;
            // die Deckkraft davor: gemerkt, sonst der erste Faktor des Produkts (Deckkraft) × (1 − Menge), das die Fassung davor legte
            const o0 = mat.opacityNode;
            const basis = B.has(mat)
                ? B.get(mat)
                : o0.isOperatorNode && o0.op === "*" && o0.aNode !== deckkraft
                  ? o0.aNode
                  : null;
            B.delete(mat);
            mat.opacityNode = basis;
            this._hinterDerWolke(mat);
            mat.needsUpdate = true;
            n++;
        }
        return n;
    }
    // DER SATZ DER UNIFORMEN DES HIMMELS NACH DEM GESETZ VON JETZT (`_kuppelFaden`; Wort des Koordinators 7.12.: „ein Rücktausch, der
    // Reste stehen lässt, ist ‚sagt getauscht, spielt anders‘“): (1) ein Glied von `state.skyboxUniforms`, das keine Methode der Seite
    // mehr anlegt — kein Schlüssel im Satz von `_himmelUniformen`, kein `.<glied> =` in einer Methode, die den Satz liest —, fällt
    // (der Rücktausch der Kuppel ließ `front` stehen: ein Satz, den niemand mehr schreibt); (2) jede Uniform des Satzes und seiner
    // Teil-Sätze trägt endliche Zahlen — ein NaN färbt die Kuppel und mit dem Bloom das ganze Bild: der Faden bricht beim Namen, der
    // Tausch lädt laut neu (nie ein schwarzes Bild, das GRÜN heißt). → die Zahl der gefallenen Glieder
    _himmelSatzFaden() {
        const u = this.state.skyboxUniforms;
        if (!u) return 0;
        const P = AnazhRealm.prototype;
        const selbst = new Set(["_kuppelFaden", "_hinterFaden", "_himmelSatzFaden"]);
        const texte = [];
        for (const k of Object.getOwnPropertyNames(P)) {
            if (selbst.has(k)) continue;
            const d = Object.getOwnPropertyDescriptor(P, k);
            const t = d && typeof d.value === "function" ? String(d.value) : "";
            if (t.includes("_himmelUniformen()") || t.includes("skyboxUniforms")) texte.push(t);
        }
        const satz = String(this._himmelUniformen);
        const fiel = [];
        for (const k of Object.keys(u)) {
            const e = k.replace(/\$/g, "\\$");
            if (new RegExp(`(?<![\\w$.])${e}\\s*:`).test(satz)) continue;
            const legt = new RegExp(`\\.${e}\\s*=(?!=)`);
            if (texte.some((t) => legt.test(t))) continue;
            delete u[k];
            fiel.push(k);
        }
        const endlich = (v) =>
            typeof v === "number"
                ? Number.isFinite(v)
                : v && typeof v === "object"
                  ? ["x", "y", "z", "w", "r", "g", "b"].every((c) => !(c in v) || Number.isFinite(v[c]))
                  : true;
        const krank = [];
        const pruefe = (x, name, tief) => {
            if (Array.isArray(x)) return x.forEach((e, i) => pruefe(e, `${name}[${i}]`, tief));
            if (!x || typeof x !== "object") return;
            if ("value" in x) {
                if (!endlich(x.value)) krank.push(name);
                return;
            }
            if (tief) for (const k of Object.keys(x)) pruefe(x[k], `${name}.${k}`, false);
        };
        for (const k of Object.keys(u)) pruefe(u[k], k, true);
        if (krank.length) throw new Error(`der Himmel trägt NaN in ${krank.slice(0, 6).join(", ")}`);
        if (fiel.length)
            this.log(
                `HIMMEL: der Satz der Uniformen verliert, was kein Gesetz mehr anlegt — ${fiel.join(", ")}`,
                "INFO"
            );
        return fiel.length;
    }
    // DER FADEN EINES BAUERS — DIE EINE REGEL (Wort des Koordinators 4.12.: „ein Schub tauscht, er lädt die Welt nicht neu“; Band:
    // webpack HMR — ein Update steigt vom geänderten Modul durch seine Importeure bis zur nächsten Grenze, die es annimmt, findet es
    // keine, lädt die Seite ganz neu): (1) ein Faden beim Namen (`STAMM_FAEDEN`) → `{ faden }`; (2) die Grenze der WELT: jedes
    // Glied, das der Bauer greift, gehört der Welt, und wohin sein Erzeugnis geht, gehört der Welt — steigend durch die Rufer (ein
    // Rufer, der es weiterreicht oder nur in Namen hält, gibt die Frage an SEINE Rufer; einer, der es in ein Glied der Welt legt, ist
    // die Grenze) → `{ amOrt: true }`, die Ankunft am Ort leitet es neu ab; (3) sonst → `{ grund }`, laut neu laden. Ein Erzeugnis, das
    // ein Glied der Seite hält (`_stammHerkunft`), überlebt jede Ankunft — dort reicht nur ein Faden beim Namen.
    // Quelle: React Native Fast Refresh (Meta, reactnative.dev/docs/fast-refresh): Edit sichtbar in 1–2 s, Zustand bleibt, Effekte laufen neu, Importeur außerhalb der Grenze → voller Neu-Laden
    _bauerFaden(k, H) {
        const FF = AnazhRealm.STAMM_FAEDEN;
        if (FF[k] && typeof this[FF[k]] === "function") return { faden: FF[k] };
        // (A) DER BAUER DER ANKUNFT (werk24, 7.12.; das Tür-Log 4496 6.12.: „_weltAbschied (r.state, greift r._foundry — die Seite trägt
        // es über jede Ankunft)“ lud kalt): ruft ihn allein die Ankunft am Ort (`ANKUNFT_AM_ORT`, `_weltAmOrt`: die alte Welt geht, die
        // neue kommt aus denselben Gliedern wie beim Boot), baut die Ankunft sein Erzeugnis nach dem Gesetz von jetzt — der Abschied
        // läuft in ihr als erstes Glied, sein Werk ist die frische Welt. Sein Faden IST die Ankunft am Ort. Band: Erlang/OTP — der
        // Zustandswechsel läuft im neuen Code (`code_change/3`), der Prozess bleibt
        const R0 = H.rufer(k);
        if (R0.length && R0.every((c) => c === AnazhRealm.ANKUNFT_AM_ORT) && typeof this[AnazhRealm.ANKUNFT_AM_ORT] === "function") return { amOrt: true }; // prettier-ignore
        // (0) DER SATZ DER UNIFORMEN (takt 9; die GTX 1050 lud 6.12. 12:08 kalt 12–19 min an `_ensureAtmoUniforms`): ein Bauer ohne
        // Eingang, der NUR Sätze der Uniformen der Seite füllt (`_uniformSatz`), folgt am Ort — sein neuer Text baut zur Probe, neue
        // Glieder treten in den lebenden Satz, jeder Stoff behält seine Bindung (`_satzFolgt`). Band: Erlang/OTP `code_change/3` — der
        // Zustand wandert in die neue Fassung, der Prozess bleibt
        const g0 = H.greift(k);
        const glied = (n) => (n.startsWith("state.") ? this.state && this.state[n.slice(6)] : n.startsWith("r.") ? this[n.slice(2)] : null); // prettier-ignore
        if (
            g0.seite.length &&
            !g0.welt.length &&
            /^\w+\(\)/.test(String(this[k])) &&
            g0.seite.every((n) => AnazhRealm._uniformSatz(glied(n)))
        )
            return { satz: g0.seite };
        const oben = new Map(); // je Methode: nehmen ihre Rufer, was sie weiterreicht (null) — oder der Grund; ein Kreis gilt als genommen
        const merk = new Set(); // die Merker der Seite (`merkerWert`), an denen die Kette vorbeikam: der Tausch leert sie vor der Ankunft
        const traeger = new Set(); // die Fäden, an die die Kette stieg: sie bauen ihr Erzeugnis aus dem Gesetz von jetzt
        let welt = false; // ein Erzeugnis liegt in einem Glied der Welt: die Ankunft am Ort leitet es neu ab
        // … es sei denn, JEDES Glied der Welt, das die Grenze greift, nennt seinen Leser (`WELT_FAEDEN`): er leitet es am Ort neu ab
        const WF = AnazhRealm.WELT_FAEDEN;
        const ableiten = new Set();
        const liest = (g) => g.welt.every((n) => WF[n] && typeof this[WF[n]] === "function");
        const grenze = (g) => {
            if (liest(g)) for (const n of g.welt) ableiten.add(WF[n]);
            else welt = true;
        };
        const steigt = (m, von) => {
            const art = von ? H.fluss(m, von) : "reicht";
            if (art === "verwirft") return null; // der Rufer nimmt das Erzeugnis nicht: was er sonst greift, ist nicht seins
            // EIN FADEN AUF DER KETTE TRÄGT SIE (die Vorschau der Werkstatt, `_workshopRebuildPreviewMesh`: sie baut ihr Erzeugnis bei
            // jedem Ruf ganz neu) — was über ihm liegt, nimmt nur, was er baut
            // … und jeder Glied der Kette mit einem Faden beim Namen (`STAMM_FAEDEN[m]`, takt 9): er baut, was m baut, aus dem Gesetz von
            // jetzt — auch was ein geänderter Zulieferer darunter beitrug (`_halmWelle` → `_halmFerne` → `_halmFerneFaden`; bis hier
            // stieg die Kette an ihm vorbei an das Auge der Seite und lud laut neu)
            if (von && FF[m] && typeof this[FF[m]] === "function") {
                traeger.add(FF[m]);
                return null;
            }
            const g = H.greift(m);
            for (const x of g.merker || []) merk.add(x);
            if (g.seite.length)
                return `${m} greift ${g.seite.slice(0, 2).join(", ")} — die Seite trägt es über jede Ankunft`;
            // die Grenze: es liegt in einem Glied der Welt
            if (von && art === "haelt" && g.welt.length) {
                grenze(g);
                return null;
            }
            if (oben.has(m)) return oben.get(m);
            oben.set(m, null);
            const R = H.rufer(m);
            // DIE WURZEL LEGT SELBST IN DIE WELT (gtx-kreatur-tausch; `spawnCreatureAt` schiebt das Tier in `state.creatures`, seine
            // Rufer werfen den Wert weg): nennt jedes Glied, das sie greift, seinen Leser, leitet er es am Ort ab — sonst gilt, was
            // die Kette sagt (Ankunft am Ort, Faden, Grund)
            if (!von && R.length && g.welt.length && liest(g)) for (const n of g.welt) ableiten.add(WF[n]);
            let x = null;
            // DIE KETTE HAT IHRE GRENZE IM GRAPHEN, NIE IN EINER ZAHL (fluss 45; bis hier endete sie nach 8 Gliedern laut — 6.12. 23:57
            // lud f7d8f590 so jede Welt kalt, „_bestandWild: die Kette der Rufer reicht über 8 Glieder“; Band: webpack HMR, das Update
            // steigt durch die Eltern bis zur ersten Grenze, die es annimmt, voll neu nur, wenn es den Einstieg erreicht): jedes Glied
            // steigt EINMAL (`oben`, ein Kreis gilt als genommen). Ein GESTIEGENES Glied, das kein Glied der Seite ruft
            // (`_bestandMasseAdult`, nur Werkzeuge in node lesen es), nimmt das Erzeugnis nirgends hin: die Kette endet dort
            if (!R.length)
                x = !von && g.welt.length ? (grenze(g), null) : von ? null : `${m}: kein Rufer in der Seite nimmt, was es baut`; // prettier-ignore
            else for (const c of R) if ((x = steigt(c, m))) break;
            oben.set(m, x);
            return x;
        };
        const grund = steigt(k, null);
        // (4) DER BAUER DER SEITE BAUT AM ORT NEU (`_bauerNeuBauGlieder`): greift er selbst Glieder der Seite und ersetzt sie ganz, läuft
        // er nach dem Gesetz von jetzt noch einmal — sein Gebautes steht neu, das Alte gibt `_bauerNeuBau` frei
        if (grund) {
            const nb = grund.startsWith(`${k} greift`) ? this._bauerNeuBauGlieder(k, g0, H) : null;
            return nb ? { neuBau: nb, ...(merk.size ? { merker: [...merk] } : {}) } : { grund };
        }
        const alle = new Set([...traeger, ...ableiten]);
        const mit = { ...(merk.size ? { merker: [...merk] } : {}), ...(alle.size ? { faeden: [...alle] } : {}) };
        // trägt ein Faden die ganze Kette und liegt nichts in der Welt, baut er allein; leitet ein Leser der Welt jedes gegriffene Glied
        // am Ort neu ab (`WELT_FAEDEN`, die Merker fallen vor ihm) — sonst kommt die Welt am Ort neu an
        if (!welt && ableiten.size) return { faden: [...ableiten][0], ...mit };
        if (!welt && traeger.size && !merk.size) return { faden: [...traeger][0], ...mit };
        // DIE BLINDE KETTE (A148, Koordinator 15.12.: der Tausch von stamm/kreatur-leben.js baute an der OMEN 261 Häuser neu, die
        // Bildzeit sprang 34 → 233 ms — `_kadaverLeib` legt den Leib selbst in das Tier, das sein Rufer reicht, und jeder Rufer
        // verwirft): sah die Kette kein Glied der Welt und keinen Faden, liegt das Erzeugnis in dem, was die Rufer reichen — `kette`
        // nennt die Glieder, an denen sie stieg; `stammTausch` gibt es den Lesern des eigenen Buchs, wenn jeder Rufer dort wohnt
        // Quelle: webpack HMR (2014, Doku „Hot Module Replacement“): ein Update steigt bis zur NÄCHSTEN Grenze, die es annimmt — 0 Neu-Laden darüber
        return !welt && !alle.size
            ? { amOrt: true, blind: true, kette: [...oben.keys()], ...mit }
            : { amOrt: true, ...mit };
    }
    // DER BAUER, DER SICH SELBST ERSETZT (`_bauerFaden` (4); fluss 42, 6.12.: 22:21 lud der Tausch von bild-himmel.js jede Welt kalt
    // neu — „_buildStarField (baut state.starFieldUniforms, state.starField)“, die Seite trägt das Feld über jede Ankunft, also fand
    // keine Ankunft und kein Faden es): ein Bauer OHNE Eingang (`name() {`, nicht async), dessen Rufer seinen Wert verwerfen und der
    // JEDES Glied der Seite, das er greift, ganz neu setzt (`this.state.X =`, `st.X =`, `this.X =` — nie nur `.push`/`.add`), ist sein
    // eigener Faden: er läuft am Ort noch einmal. → die Glieder, oder null (dann bleibt der Grund, und die Seite lädt laut)
    // Band: Unreal Engine Live Coding, Object Reinstancing (Epic, dev.epicgames.com „Using Live Coding“): die bestehenden Instanzen
    // werden durch neu gebaute ersetzt und tragen sofort die neue Gestalt — kein Neustart des Editors
    _bauerNeuBauGlieder(k, g, H) {
        const q = AnazhRealm._codeKern(String(this[k]));
        if (!/^\w+\(\)\{/.test(q) || H.rufer(k).some((c) => H.fluss(c, k) !== "verwirft")) return null;
        if (!g.seite.length || g.seite.length > 4) return null;
        for (const n of g.seite) {
            const m = /^(state|r)\.(\w+)$/.exec(n);
            if (!m) return null;
            const ziel = m[1] === "state" ? `(?:this\\.state|st)\\.${m[2]}` : `this\\.${m[2]}`;
            if (!new RegExp(`(?<![\\w$.])${ziel}=(?!=)`).test(q)) return null;
            // … und kein ANDERER Bauer goss das Glied beim Bau in sein Programm (ein Satz Uniformen, ein Knoten): sonst läse jenes Programm
            // nach dem Neubau ein Glied, das niemand mehr schreibt — dann bleibt der Grund (die Grenze, nie geraten)
            const v = m[1] === "state" ? this.state && this.state[m[2]] : this[m[2]];
            if (v && !AnazhRealm._fensterFremd(v) && v.isObject3D) continue;
            const nennt = new RegExp(`\\.${m[2]}\\b`);
            for (const [name, code] of H.code)
                if (name !== k && nennt.test(code) && this._bauerWarum(code).includes("baut")) return null;
        }
        return g.seite;
    }
    // DER NEUBAU AM ORT (`_bauerFaden` (4)): der Bauer läuft nach dem Gesetz von jetzt; was er in seinen Gliedern ersetzte, geht frei —
    // aus seinem Elter, und jede Geometrie, jeder Stoff, jede Textur, die das Neue nicht trägt, gibt ihren Speicher zurück. Der Zustand
    // reist: Spieler, Uhr, Welt und jedes andere Glied bleiben; Uniformen, die der Takt je Bild schreibt, liest das Neue im nächsten Bild.
    // Wirft der Bau, stehen die alten Glieder wieder und der Wurf steigt (die Seite lädt laut). → „k neu gebaut am Ort (…)“
    _bauerNeuBau(k, glieder) {
        const lage = (n) => (n.startsWith("state.") ? [this.state, n.slice(6)] : [this, n.slice(2)]);
        const alt = glieder.map((n) => lage(n)[0] && lage(n)[0][lage(n)[1]]);
        try {
            const r = this[k]();
            if (r && typeof r.then === "function") throw new Error("der Bau läuft asynchron");
        } catch (e) {
            glieder.forEach((n, i) => {
                const [o, x] = lage(n);
                if (o) o[x] = alt[i];
            });
            throw e;
        }
        const stuecke = (v, aus = new Set()) => {
            if (!v || typeof v !== "object" || AnazhRealm._fensterFremd(v)) return aus;
            if (v.isObject3D)
                v.traverse((o) => {
                    if (o.geometry) aus.add(o.geometry);
                    for (const m of [].concat(o.material || [])) aus.add(m);
                });
            else if (v.isMaterial || v.isTexture || v.isBufferGeometry) aus.add(v);
            else if (v instanceof Map || Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype)
                for (const x of v instanceof Map ? v.values() : Object.values(v))
                    if (
                        x &&
                        !AnazhRealm._fensterFremd(x) &&
                        (x.isObject3D || x.isMaterial || x.isTexture || x.isBufferGeometry)
                    )
                        stuecke(x, aus);
            return aus;
        };
        let frei = 0;
        glieder.forEach((n, i) => {
            const [o, x] = lage(n);
            const [a, b] = [alt[i], o && o[x]];
            if (!a || a === b || typeof a !== "object" || AnazhRealm._fensterFremd(a)) return;
            const traegt = stuecke(b);
            if (a.isObject3D && a.parent) a.parent.remove(a);
            for (const s of stuecke(a)) if (!traegt.has(s) && typeof s.dispose === "function") (s.dispose(), frei++);
        });
        return `${k} neu gebaut am Ort (${glieder.join(", ")}${frei ? `; ${frei} alte Stücke frei` : ""})`;
    }
    // DIE TRÄGE ÄNDERUNG (fluss 42, 6.12.: 22:11 lud der Tausch von dirigent-ankunft.js jede Welt kalt neu — „geänderte Bauer ohne
    // Faden: init“; der Kopf 06e6bbb3 gab `init` nur neun Zeilen `this._ladeMarke("…")`): ein Bauer, dessen geänderte Zeilen nur
    // Glieder RUFEN, die selbst nichts bauen (`_bauerWarum` leer, bis vier Rufe tief, nie async), baut dasselbe wie vorher — was er
    // baute, gilt. Verglichen wird der Code ohne diese Rufe (`_codeKern`): jede andere Zeile, jede Zahl, jede Reihenfolge gleich
    // … und DIE STILLEN ZEILEN DES EINSTIEGS (werk24, 7.12.; Koordinator: „was lässt sich noch nicht heiß tauschen, wo laden wir noch
    // neu“): der Einstieg der Seite (`SEITE_EINSTIEG`, `init`) lief EINMAL — was er an Stehendem legte, legten seine bauenden Zeilen.
    // Ändert der Kopf nur Zeilen, die nichts Stehendes berühren (`_bootZeilenStill`: kein Bau, kein Feld, keine Eigenschaft eines
    // Glieds, kein Eintrag in eine Sammlung, kein Sprung des Ablaufs, jede Klammer im eigenen Block, ein Ruf nur in Glieder, die
    // selbst so still sind), steht die Seite, wie sie kalt stünde: die alte Wache des Boots, ein Wort des Logs, ein Zähler einer
    // Marke. Gemessen am Tür-Log 4496 (5.–6.12.): drei kalte Ladungen an `init`, die Köpfe 22209a1a (eine Wache des Boots fiel) und
    // 06e6bbb3 (Marken) tragen keine stehende Zeile. Band: React Fast Refresh — ein Modul, dessen Änderung keinen Zustand berührt,
    // nimmt die Grenze an; erst die Änderung am stehenden Zustand verlangt den vollen Neu-Laden
    static SEITE_EINSTIEG = "init";
    static ANKUNFT_AM_ORT = "_weltAmOrt"; // die Ankunft der Welt am Ort (speicher-laden.js, `_weltWechsel` → `_weltAmOrt`)
    _bauerTraege(neu, alt, k = null) {
        const ruf = /^(?:if\([^()]*\))?(?:await )?this\.(\w+)\(([^()]*)\);?$/;
        const gesehen = new Map();
        const baut = (m, tiefe) => {
            if (gesehen.has(m)) return gesehen.get(m);
            gesehen.set(m, true); // ein Kreis baut (vorsichtig)
            const f = this[m];
            let b = typeof f !== "function" || tiefe > 4 || /^async\b/.test(String(f)) || this._bauerWarum(String(f)).length > 0; // prettier-ignore
            if (!b)
                for (const c of AnazhRealm._codeKern(String(f)).matchAll(/\bthis\.(\w+)\(/g))
                    if (c[1] !== m && c[1] !== "log" && baut(c[1], tiefe + 1)) {
                        b = true;
                        break;
                    }
            gesehen.set(m, b);
            return b;
        };
        const rest = (t) =>
            AnazhRealm._codeKern(t)
                .split("\n")
                .filter((z) => {
                    const x = ruf.exec(z);
                    return !(x && !baut(x[1], 0));
                })
                .join("\n");
        const [rn, ra] = [rest(neu), rest(alt)];
        if (rn === ra) return true;
        return k != null && k === AnazhRealm.SEITE_EINSTIEG && this._bootZeilenStill(rn, ra, baut);
    }
    // DIE GEZOGENE METHODE (A143b: `init` legte Sonne und Mond, jeder Tausch dieses Buchs lud die Seite kalt). Ein Bauer, dessen neue
    // Fassung an EINER Stelle `this.m();` ruft, wo die alte den Rumpf von m inline trug, ändert nichts außerhalb von m: setzt man den
    // Rumpf von m (ohne Eingang, nicht async) an den Ruf, liegt jeder Unterschied zur alten Fassung in ihm. Dann gilt der Rest des
    // Rufers, und m ist der Bauer — sein Faden gießt neu, was er baut. → m, oder null
    // Quelle: Fowler 1999, „Refactoring“ (Extract Method, S. 110): der Rumpf zieht in eine eigene Methode, das Verhalten bleibt
    _bauerZog(neu, alt) {
        const zeilen = (t) => AnazhRealm._codeKern(t).split("\n").filter(Boolean);
        const [N, A] = [zeilen(neu), zeilen(alt)];
        for (let i = 0; i < N.length; i++) {
            const x = /^this\.(\w+)\(\);?$/.exec(N[i]);
            if (!x || A.includes(N[i])) continue;
            const f = this[x[1]];
            if (typeof f !== "function" || !/^\w+\(\)\s*\{/.test(String(f).trim())) continue;
            const R = zeilen(String(f)).slice(1, -1);
            const M = [...N.slice(0, i), ...R, ...N.slice(i + 1)];
            let p = 0;
            while (p < M.length && p < A.length && M[p] === A[p]) p++;
            let s = 0;
            while (s < M.length - p && s < A.length - p && M[M.length - 1 - s] === A[A.length - 1 - s]) s++;
            if ((p === M.length && M.length === A.length) || (p >= i && M.length - s <= i + R.length)) return x[1];
        }
        return null;
    }
    // die geänderten Zeilen (je Zeile des Codes, gezählt: was wegfiel, was hinzukam) sind still — rein bis auf die Glieder der Seite,
    // die ein Ruf nennt (`baut`: bauen sie, ist der Ruf nicht still; ihr eigener Code muss es auch sein, bis drei Rufe tief)
    _bootZeilenStill(neuT, altT, baut) {
        const zaehl = (t) => t.split("\n").reduce((m, z) => m.set(z, (m.get(z) | 0) + 1), new Map());
        const [A, N] = [zaehl(altT), zaehl(neuT)];
        const ab = (X, Y) => [...X].flatMap(([z, n]) => Array(Math.max(0, n - (Y.get(z) | 0))).fill(z));
        const [weg, dazu] = [ab(A, N), ab(N, A)];
        const feld = /(?:\.[\w$]+|\])\s*(?:[-+*/%&|^]|\*\*|<<|>>>?|\|\||&&|\?\?)?=(?!=|>)|(?:\.[\w$]+|\])\s*(?:\+\+|--)|(?:\+\+|--)\s*[\w$.]+\./; // prettier-ignore
        const sammlung = /\.(?:add|remove|push|pop|shift|unshift|splice|set|delete|clear|attach|dispose|append\w*|prepend|insert\w*|remove\w+|replace\w+|add\w+Listener|observe|start|connect)\(/; // prettier-ignore
        const ablauf = /\b(?:return|break|continue|throw|yield|await)\b/;
        const gesehen = new Map();
        const stillM = (m, tiefe) => {
            if (gesehen.has(m)) return gesehen.get(m);
            gesehen.set(m, false); // ein Kreis ist nicht still (vorsichtig)
            const f = this[m];
            const ok = typeof f === "function" && tiefe <= 3 && !baut(m, 0) && AnazhRealm._codeKern(String(f)).split("\n").slice(1, -1).every((z) => still(z, tiefe + 1)); // prettier-ignore
            gesehen.set(m, ok);
            return ok;
        };
        const still = (z, tiefe = 0) =>
            !this._bauerWarum(z).length &&
            !/\bnew THREE\b|\bTHREE\.TSL\b/.test(z) &&
            !feld.test(z) &&
            !sammlung.test(z) &&
            !ablauf.test(z) &&
            [...z.matchAll(/\bthis\.(\w+)\(/g)].every((c) => c[1] === "log" || stillM(c[1], tiefe));
        const zu = (L) => L.join("").split("{").length === L.join("").split("}").length && L.join("").split("(").length === L.join("").split(")").length; // prettier-ignore
        return (
            weg.length + dazu.length > 0 &&
            zu(weg) &&
            zu(dazu) &&
            weg.every((z) => still(z)) &&
            dazu.every((z) => still(z))
        );
    }
    // DER MERKER FÄLLT (`merkerWert` in `_stammHerkunft`): eine Map und ein Verzeichnis leeren sich am Ort (jeder Leser hält dasselbe
    // Glied, nie ein undefined), ein WeakMap/WeakSet steht neu — der Besitzer füllt ihn beim nächsten Fragen nach dem Gesetz von jetzt.
    // Was ein Halter schon nahm, gibt der Merker nicht frei (kein dispose: ein bleibendes Netz trüge sonst einen zerstörten Stoff)
    // → je Glied „Name (Einträge)“ (`state.X` im Zustand, `A.X` an der Klasse, `r.X` am Wirt)
    _merkerLeeren(namen) {
        return namen.map((n) => {
            const [o, k] = n.startsWith("state.")
                ? [this.state, n.slice(6)]
                : n.startsWith("A.")
                  ? [AnazhRealm, n.slice(2)]
                  : [this, n.slice(2)];
            const v = o[k];
            if (v instanceof WeakMap || v instanceof WeakSet) {
                o[k] = new v.constructor();
                return `${n} (schwach)`;
            }
            if (v instanceof Map) {
                const z = v.size;
                v.clear();
                return `${n} (${z})`;
            }
            // das faule Einzelstück (ein Knoten, ein Stoff, eine Textur) UND der faule Satz von Knoten fallen ganz: das Glied fällt, sein
            // Besitzer legt es beim nächsten Fragen neu. Bis hier leerte der Tausch einen Satz an Ort und Stelle — sein Besitzer fragt
            // `if (this._x) return this._x` und gab das leere Objekt weiter (bild-diaet 4 an der 4496: `_werkStoffNeu` brach im Boden-Stoff
            // „Cannot read properties of undefined (reading 'x')“); wer den alten Satz schon hält, behält ihn ganz statt leer
            const z = v && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype ? Object.keys(v).length : null; // prettier-ignore
            if (o === this) delete o[k];
            else o[k] = null;
            return z == null ? `${n} (Einzelstück)` : `${n} (${z})`;
        });
    }
    // EIN SATZ DER UNIFORMEN (`_bauerFaden` (0)): ein schlichtes Objekt mit mindestens einer Uniform, dessen Glieder Uniformen sind —
    // oder Reihen und Fächer von Uniformen und den Texturen, die sie binden (`lichtKarte.gitter`); nie ein abgeleiteter Knoten, nie
    // ein Stoff: ihn liest jedes Programm je Bild, keins hat ihn beim Bau eingegossen
    static _uniformSatz(v) {
        const flach = (x) => !!x && typeof x === "object" && (Array.isArray(x) || Object.getPrototypeOf(x) === Object.prototype); // prettier-ignore
        const uni = (x) => !!x && x.isUniformNode === true;
        const blatt = (x) => uni(x) || (!!x && x.isTexture === true) || (flach(x) && Object.values(x).every((y) => uni(y) || (!!y && y.isTexture === true))); // prettier-ignore
        return flach(v) && !Array.isArray(v) && Object.values(v).some(uni) && Object.values(v).every(blatt);
    }
    // DER SATZ FOLGT DEM GESETZ (takt 9, `_bauerFaden` (0)): der neue Text des Bauers baut zur Probe (das Glied leer, danach steht
    // der lebende Satz wieder), der alte ebenso; jedes Glied, das der neue Satz trägt und der lebende nicht, tritt hinzu (bis zwei
    // Ebenen: `lichtGlut.<Datum>`); eine Uniform, deren Anfangswert das neue Gesetz anders setzt als das alte, nimmt ihn — jede
    // andere behält ihren Wert und jeder Stoff seine Bindung. → „Satz (n neu, m nach dem Gesetz)“
    _satzFolgt(k, felder, alt) {
        const lage = (n) => (n.startsWith("state.") ? [this.state, n.slice(6)] : [this, n.slice(2)]);
        const probe = (fn) => {
            const vor = felder.map((n) => lage(n)[0][lage(n)[1]]);
            try {
                for (const n of felder) lage(n)[0][lage(n)[1]] = null;
                fn.call(this);
                return felder.map((n) => lage(n)[0][lage(n)[1]]);
            } finally {
                felder.forEach((n, i) => (lage(n)[0][lage(n)[1]] = vor[i]));
            }
        };
        const jetzt = probe(this[k]);
        const vorher = typeof alt === "function" ? probe(alt) : felder.map(() => null);
        const gleich = (a, b) => (a && typeof a.equals === "function" ? a.equals(b) : a === b);
        let [dazu, gesetz] = [0, 0];
        const folge = (L, N, V, tiefe) => {
            for (const key of Object.keys(N)) {
                const [l, n, v] = [L[key], N[key], V ? V[key] : undefined];
                if (l === undefined) ((L[key] = n), dazu++);
                else if (l && l.isUniformNode && n && n.isUniformNode) {
                    if (v && v.isUniformNode && !gleich(n.value, v.value) && !gleich(l.value, n.value))
                        l.value && typeof l.value.copy === "function" ? l.value.copy(n.value) : (l.value = n.value), gesetz++; // prettier-ignore
                } else if (
                    tiefe < 2 &&
                    l &&
                    typeof l === "object" &&
                    n &&
                    typeof n === "object" &&
                    !l.isNode &&
                    !l.isTexture
                )
                    folge(l, n, v, tiefe + 1);
            }
        };
        felder.forEach((f, i) => {
            if (!AnazhRealm._uniformSatz(jetzt[i])) throw new Error(`${k} baut für ${f} keinen Satz der Uniformen`);
            folge(lage(f)[0][lage(f)[1]], jetzt[i], vorher[i], 0);
        });
        return `${felder.join(", ")} folgt (${dazu} neu, ${gesetz} nach dem Gesetz)`;
    }
    // DER TEXT EINES BUCHS DER WURZEL, WIE DIE SEITE IHN TRÄGT: EINE Quelle, `_buchTexte` — nach einem Tausch der getauschte, vor
    // ihm der Text des Ladens, den die Tür VOR dem Tausch hineinlegt (werkbank `seitenTausch` `getragen`: `git show <Kopf des
    // Ladens>:<datei>`) — fehlt er, ist er unbekannt (null, das Urteil sagt laut „bauer“). Bis fluss 22 las sie den Speicher des
    // Browsers (`only-if-cached`); jeder Abruf mit `no-cache` schreibt ihn neu — der Tausch selbst holte den neuen Text VOR dem
    // Urteil (`kernTausch` `hole`), das Urteil verglich neu mit neu („nichts“), die Folge meldete samen getauscht, die Seite fuhr
    // den alten Rumpf (einheit 2, 7ebc674f, 5.12. 19:40)
    async _buchGeladen(datei) {
        return this._buchTexte && this._buchTexte.has(datei) ? this._buchTexte.get(datei) : null;
    }
    // DIE TEXTE ALLER BÜCHER DER SEITE, WIE SIE SIE TRÄGT (der Tausch eines Buchs der Wurzel, `_wurzelTausch`: wer liest den
    // Namensraum, und mit welchem Text bindet er neu) → Map Pfad → Text. EINE Quelle, `_buchTexte`: ein Buch, das die Seite tauschte
    // oder das die Tür vor dem Tausch legte, steht dort und wird nie vom Server gelesen (Akt 447: der getauschte Blob von bild-himmel
    // fiel so). Nur ein Buch, das seit dem Laden weder getauscht noch gelegt ist, liest die Adresse seines Skripts — der Text seines
    // Ladens an einer Tür, die der Linie folgt (jede Landung tauscht sie oder lädt neu); gemerkt wird er nicht, die Tür legt den
    // Text ihres Ladens (`git show <Kopf des Ladens>`) über ihm
    async _wurzelTexte() {
        const aus = new Map();
        for (const s of document.scripts) {
            const src = s.getAttribute("src");
            if (!src || !/^(stamm\/)?[\w-]+\.js(\?|$)/.test(src)) continue;
            const d = src.replace(/\?.*$/, "");
            let t = await this._buchGeladen(d);
            if (t == null) {
                const a = await fetch(src);
                if (!a.ok) throw new Error(`der Text des Ladens von ${d} fehlt (${a.status})`);
                t = await a.text();
            }
            aus.set(d, t);
        }
        return aus;
    }
    // DER TEXT EINES KERNS, WIE DIE FÄDEN DES GESETZES IHN TRAGEN (Hülle 19, `_fadenTexte`): der Text, den sie zuletzt bestätigten
    // (`kernTausch` merkt ihn NACH `_gesetzFaedenTausch`, ohne Faden, der alt fährt) — vor ihrem ersten Tausch tragen sie, was die
    // Seite lud (`seite`). Verwaiste ein Tausch zwischen Seite und Fäden, ist er anders als der Text der Seite, und `_kernAenderung`
    // urteilt an beiden
    _buchFaeden(datei, seite) {
        return this._fadenTexte && this._fadenTexte.has(datei) ? this._fadenTexte.get(datei) : seite;
    }
    // DIE TEILE DER SEITE OHNE GESETZ (fluss 23): die Studio-Seiten, die die Welt-Seite selbst lädt (worlds/huelle/huelle.js, das
    // Gelände- und das Wolken-Studio), und die Prozessoren des Audio-Fadens (klang-motor.worklet.js) — bis hier lud ihre Landung die
    // ganze Welt neu (Meister 5.12., Landung 4e0c8e6a: 67 s für die Hülle), obwohl die Welt sie heiß nehmen oder gar nicht braucht
    // … und die BRÜCKE eines Kerns (`*-bruecke.js`, die Zeile `bruecke` des Manifests, takt 9: die Meister-Folge lud 6.12. 15:01 kalt
    // 67 s, „foundry-bruecke.js (kein heißer Weg …)“): sie läuft nur in den Studio-Fäden, ihr Tausch ist `_brueckeTausch`
    // DER KERN ALS ZONE (rein, takt 15, `stammTausch` des `KERN_BUCH`): sein Text geschnitten in die Wache des Boots (alles vor der
    // Klasse), den Konstruktor, die Naht (`function _stammZonen`) und die Zone — die Klasse heißt `AnazhRealm_kern`, Boot und Naht
    // stehen als Leerzeilen (ein Wurf nennt die Zeile der Datei), am Ende ihr Naht-Ruf. Fehlt ein Teil: `fehlt` beim Namen
    static _kernZone(t) {
        const q = String(t);
        const k = q.indexOf("\nclass AnazhRealm {\n");
        const c = q.indexOf("\n    constructor() {\n", k);
        const ce = c < 0 ? -1 : q.indexOf("\n    }\n", c + 1);
        const n = q.indexOf("\nfunction _stammZonen(", ce);
        const ne = n < 0 ? -1 : q.indexOf("\n}\n", n + 1);
        if (k < 0 || c < 0 || ce < 0 || n < 0 || ne < 0) return { fehlt: "der Text trägt Klasse, Konstruktor oder Naht nicht in ihrer Form" }; // prettier-ignore
        const leer = (a, b) => q.slice(a, b).replace(/[^\n]/g, "");
        const zone = `${leer(0, k)}\nclass AnazhRealm_kern {\n${q.slice(k + 20, n)}${leer(n, ne + 3)}${q.slice(ne + 3)}\n_stammZonen(AnazhRealm, [AnazhRealm_kern]);\n`; // prettier-ignore
        return { boot: q.slice(0, k), konstruktor: q.slice(c, ce), naht: q.slice(n, ne), zone };
    }
    static _seitenTeil(datei) {
        return /^worlds\/[\w/.-]+\.js$/.test(String(datei)) || /^[\w-]+\.worklet\.js$/.test(String(datei)) || /^[\w-]+-bruecke\.js$/.test(String(datei)); // prettier-ignore
    }
    // DER TAUSCH EINER BRÜCKE (takt 9; Band: webpack HMR — ein Update steigt bis zur Grenze, die es annimmt; hier ist die Grenze der
    // Faden, der sie lädt): der neue Text tritt in die EINE Quelle der Fäden (`ersetze`), die Studio-Fäden entstehen neu aus ihr
    // (`_studioFaedenTausch` — die Platte stempelt mit dem Gesetz-SHA ihres Kerns, die Brücke zählt zu ihm: was er baute, backt neu),
    // und die Werke der Rezepte ihres Kerns warten auf ihre neuen Körper (`_kernWerkeNeu`). Nur Kommentar: nichts fällt
    async _brueckeTausch(datei, bruch, t0) {
        const adresse = (d) => new URL(d + "?v=" + AnazhRealm.VERSION, location.href).href;
        const getragen = await this._buchGeladen(datei);
        const antwort = await fetch(adresse(datei), { cache: "no-cache" });
        if (!antwort.ok) throw bruch(adresse(datei) + " antwortet " + antwort.status);
        const text = await antwort.text();
        const merke = () => (this._buchTexte || (this._buchTexte = new Map())).set(datei, text);
        const ms = () => Math.round(performance.now() - t0);
        if (getragen != null && AnazhRealm._codeKern(getragen) === AnazhRealm._codeKern(text)) {
            merke();
            return { datei, griffe: 0, neu: [], bleibt: [], ms: ms(), alt: [] };
        }
        const m = await fetch(adresse("cores.manifest.json"), { cache: "no-cache" });
        const zeile = (m.ok ? JSON.parse(await m.text()) : []).find(
            (c) => c && [].concat(c.bruecke || []).includes(datei)
        );
        if (!zeile) throw bruch(`keine Zeile des Manifests trägt die Brücke ${datei}`);
        await this._quelleFrage({ type: "ersetze", url: adresse(datei), blob: new Blob([text], { type: "text/javascript" }) }); // prettier-ignore
        const f = this._foundry;
        const neu = [];
        if (f && f.worker) (this._studioFaedenTausch(f), neu.push(`die Studio-Fäden aus der neuen Brücke`));
        if (f && f.stammbaum)
            neu.push(`_kernWerkeNeu (${this._kernWerkeNeu(zeile.id)} Bauten des Kerns ${zeile.id} warten)`);
        merke();
        this.log(`STAMM-TAUSCH ${datei}: Brücke des Kerns ${zeile.id}, neu: ${neu.join(", ") || "nichts (kein Faden stand)"} (${ms()} ms)`, "INFO"); // prettier-ignore
        return { datei, griffe: 1, neu, bleibt: [], ms: ms(), alt: [] };
    }
    // DER TAUSCH EINES TEILS DER SEITE (`stammTausch`; Band: Vite HMR — ein Modul nimmt sein Update an (`import.meta.hot.accept`)
    // oder sagt laut ab, dann lädt die Seite GANZ, vite.dev/guide/api-hmr; Erlang/OTP `code_change` — der Zustand wandert in die neue
    // Fassung). DIE STUDIO-SEITE lädt ihren neuen Text als Skript unter dem Vertrag `__seitenTausch` ({ datei, src, ns, nein }): sie
    // nimmt ihn an (setzt `ns`, ihr Namensraum steht neu, ihr Zustand reiste — der Beweis am Namensraum `_nsFaehrt` wie am Kern),
    // sagt laut ab (`nein`: die Seite ist das Studio selbst, sein Panel lädt mit ihr) oder fährt in dieser Seite gar nicht (keins von
    // beiden: der Text ist getragen, nichts fällt). Ein Text ohne den Vertrag lädt laut neu, nie still doppelt
    async _seitenTeilTausch(datei, bruch, t0) {
        const url = new URL(datei + "?v=" + AnazhRealm.VERSION, location.href).href;
        const getragen = await this._buchGeladen(datei);
        const antwort = await fetch(url, { cache: "no-cache" });
        if (!antwort.ok) throw bruch(url + " antwortet " + antwort.status);
        const text = await antwort.text();
        const ms = () => Math.round(performance.now() - t0);
        const merke = () => (this._buchTexte || (this._buchTexte = new Map())).set(datei, text);
        const laut = (grund) => {
            this.log("STAMM-TAUSCH " + datei + ": lädt neu — " + grund, "WARN");
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-neu", { kern: datei, grund }));
            return { datei, neuLaden: grund, dateien: [], alt: [] };
        };
        if (/\.worklet\.js$/.test(datei)) return this._workletTausch(datei, text, bruch, ms, merke);
        // (A120) ein Modul (`export`) ohne Vertrag lädt kein Skript der Seite, ein Buch ruft es beim Pfad: das Register tauscht es
        if (/^\s*export\s/m.test(text) && !text.includes("__seitenTausch"))
            return this._seitenModulTausch(datei, text, bruch, ms, merke);
        if (![...document.scripts].some((s) => (s.getAttribute("src") || "").replace(/\?.*$/, "") === datei))
            throw bruch(
                "kein Skript dieser Seite — eine Studio-Seite, die die Welt nicht lädt, gehört dem Reiter ihres Studios"
            );
        if (!text.includes("__seitenTausch"))
            return laut(`${datei} trägt den Vertrag des Tauschs nicht (\`__seitenTausch\`)`);
        const T = (globalThis.__seitenTausch = { datei, src: url, ns: null, nein: null });
        try {
            await AnazhRealm._skriptLaden(text, url);
        } catch (e) {
            throw bruch("der neue Text wirft beim Laden — " + ((e && e.message) || e));
        } finally {
            delete globalThis.__seitenTausch;
        }
        if (T.nein) return laut(T.nein);
        if (!T.ns) {
            merke();
            this.log(`STAMM-TAUSCH ${datei}: diese Seite fährt es nicht — der Text ist getragen, nichts fällt`, "INFO");
            return { datei, ms: ms(), alt: [], namensraum: 0, faehrt: "nicht in dieser Seite — nichts fällt" };
        }
        const f = AnazhRealm._nsFaehrt(globalThis[T.ns], text, getragen);
        if (f.alt.length) return laut(`nicht angekommen: ${datei} (${T.ns} fährt ${f.alt.slice(0, 4).join(", ")} alt)`);
        merke();
        this._kernBanner("kern-tausch-banner", null);
        this.log(`STAMM-TAUSCH ${datei}: ${T.ns} neu, ${f.n} Funktionen am neuen Text (${ms()} ms)`, "INFO");
        return { datei, ms: ms(), alt: [], namensraum: f.n, faehrt: T.ns };
    }
    // DAS REGISTER DER SEITEN-MODULE (A120; Armstrong 2003, Erlang/OTP code loading: je Modul 2 Fassungen, current und old, der
    // Wechsel ohne Neustart): ein Modul unter worlds/, das ein Buch beim Pfad lädt (der Bauer des Kadavers, die Bühne eines Entwurfs),
    // kommt nur über `_seitenModul(pfad)` — die Modul-Karte des Browsers hält je URL EIN Ergebnis (HTML Standard, module map), darum
    // trägt das Register die Fassung, und der Tausch legt die neue unter neuer Adresse hinein. Bis hier hielt jeder Leser seine
    // Adresse selbst, und ein getauschter Bauer kam erst mit dem Neu-Laden der Seite. `liest` nennt das Glied seines Buchs, das die
    // Namen erklärt, die dieser Leser aus dem Modul ruft (A131) — der Tausch liest es zur Stunde des Tauschs, nie die vorige Fassung.
    // → { fassung, zug, modul, url, leser, liest }
    _seitenModul(pfad, liest = null) {
        const R = this._seitenModule || (this._seitenModule = new Map());
        let e = R.get(pfad);
        if (!e) {
            e = { fassung: 0, url: new URL(pfad, document.baseURI).href, alt: null, modul: null, leser: new Set(), liest: new Set() }; // prettier-ignore
            e.zug = import(e.url).then((m) => (e.fassung === 0 && (e.modul = m), m));
            R.set(pfad, e);
        }
        if (liest) (e.liest || (e.liest = new Set())).add(liest); // ein Eintrag aus der Fassung vor A131 trägt noch kein `liest`
        return e;
    }
    // DER TAUSCH EINES SEITEN-MODULS (`_seitenTeilTausch`): der neue Text läuft unter einer Blob-Adresse, seine relativen Pfade zeigen
    // auf ihre Adresse oder auf die getauschte Fassung des Bruders. Fail-closed: wirft der Text beim Laden oder fehlt ein Name, den
    // ein Leser liest, der nach dem Zug lebt (`seitenModulLuecke`), bleibt sie (`bruch`) — ein Name, den nur die vorige Fassung trug
    // und kein Leser ruft, fällt mit ihr (A131). Danach baut jeder Leser, der seinen Bau an der Fassung schlüsselt, im nächsten
    // Takt neu; wer einen Rückruf ins Register legte (`leser`), baut sofort
    async _seitenModulTausch(datei, text, bruch, ms, merke) {
        const R = this._seitenModule || (this._seitenModule = new Map());
        const wurzel = new URL(".", document.baseURI).href;
        const basis = new URL(datei, document.baseURI).href;
        const quelle = text.replace(
            /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.\.?\/[^"']+)\2/g,
            (_, a, q, s) => {
                const abs = new URL(s, basis).href;
                const b = R.get(abs.slice(wurzel.length).replace(/[?#].*$/, ""));
                return a + q + (b && b.fassung ? b.url : abs) + q;
            }
        );
        const url = URL.createObjectURL(new Blob([quelle + "\n//# sourceURL=" + basis], { type: "text/javascript" }));
        let m;
        try {
            m = await import(url);
        } catch (x) {
            URL.revokeObjectURL(url);
            throw bruch("der neue Text wirft beim Laden — " + ((x && x.message) || x));
        }
        let e = R.get(datei);
        // die Erklärung jedes Lesers aus dem Glied seines Buchs, wie es JETZT steht: ein Buch, das früher im selben Zug kam, liest
        // schon mit seinem neuen Wort; ein Leser, dessen Glied fiel, liest nicht mehr
        const lesen = e && e.liest ? [...e.liest].map((g) => AnazhRealm[g]).filter(Boolean) : [];
        const fehlt = AnazhRealm.seitenModulLuecke(lesen, m);
        if (fehlt.length) {
            URL.revokeObjectURL(url);
            throw bruch(`das neue Modul trägt ${fehlt.slice(0, 4).join(", ")} nicht — der Leser lebt nach dem Zug und ruft es`); // prettier-ignore
        }
        if (!e) R.set(datei, (e = { fassung: 0, url: null, alt: null, modul: null, leser: new Set(), liest: new Set() })); // prettier-ignore
        // zwei Fassungen (Armstrong 2003): die vorige bleibt adressierbar für einen Leser mitten im Bau, die davor fällt
        if (e.alt && e.alt.startsWith("blob:")) URL.revokeObjectURL(e.alt);
        ((e.alt = e.url), (e.url = url), (e.modul = m), (e.zug = Promise.resolve(m)), e.fassung++);
        merke();
        let n = 0;
        for (const f of e.leser)
            try {
                (f(m, e.fassung), n++);
            } catch (x) {
                this._bruchMelden(`SEITEN-MODUL ${datei}: ein Leser baut die Fassung ${e.fassung} nicht — ${(x && x.message) || x}`, x); // prettier-ignore
            }
        this._kernBanner("kern-tausch-banner", null);
        this.log(`STAMM-TAUSCH ${datei}: Modul Fassung ${e.fassung}, ${n} Leser sofort, die übrigen im nächsten Takt (${ms()} ms)`, "INFO"); // prettier-ignore
        return { datei, ms: ms(), alt: [], namensraum: Object.keys(m).length, faehrt: `Modul Fassung ${e.fassung}` };
    }
    // DER NERV DES REGISTERS (rein, O(1) auf Werten, die der Leser ohnehin hält): wer mit der Fassung baut, die das Register trägt, hält
    // dessen Modul — sonst baute ein altes Buch im neuen Stand (die Wand; Armstrong 2003: höchstens 2 Fassungen). → null oder Grund
    // DIE LÜCKE DES TAUSCHS (rein; Armstrong 2003, Erlang/OTP soft_purge: verweigert wird, solange >= 1 Leser im alten Code steht,
    // 0 Leser -> laden): lesen = [{ wer, namen }] der Leser nach dem Zug, modul = das neue -> ["<name> (Leser <wer>)"], leer = es lädt
    static seitenModulLuecke(lesen, modul) {
        const f = [];
        for (const l of lesen || []) for (const n of (l && l.namen) || []) if (!modul || !(n in modul)) f.push(`${n} (Leser ${l.wer})`); // prettier-ignore
        return f;
    }
    static seitenModulHaelt(e, fassung, modul) {
        if (!e || fassung !== e.fassung || !e.modul) return null;
        return modul === e.modul ? null : `die Fassung ${fassung} baute mit einem anderen Modul als dem des Registers`;
    }
    _seitenModulHaelt(pfad, fassung, modul, taeter) {
        const g = AnazhRealm.seitenModulHaelt(this._seitenModule && this._seitenModule.get(pfad), fassung, modul);
        if (g) this._bruchMelden(`SEITEN-MODUL ${pfad}: ${g} — Täter ${taeter} (Schwelle: das Modul des Registers, Armstrong 2003)`); // prettier-ignore
        return !g;
    }
    // DER PROZESSOR DES AUDIO-FADENS (`_seitenTeilTausch`): ein Prozessor-Name gilt je Kontext EINMAL (`registerProcessor` wirft beim
    // zweiten) — darum prüft ein stiller Kontext (OfflineAudioContext, ohne Geste) den neuen Text, die Seite merkt seine Adresse
    // (`_workletAdressen`, stamm/klang.js `initSymphony` lädt sie), und ein laufender Klang baut sich mit einem NEUEN Kontext neu: der
    // Audio-Faden bestätigt, wenn `fahrtMotorLaden` dort den neuen Prozessor geladen meldet. Schläft der Klang, lädt ihn der nächste
    // Kontext. Wirft der neue Text, bleibt der alte Prozessor (fail-closed)
    async _workletTausch(datei, text, bruch, ms, merke) {
        const A = this._workletAdressen || (this._workletAdressen = new Map());
        const neu = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
        if (typeof globalThis.OfflineAudioContext !== "function")
            throw bruch("kein OfflineAudioContext — der neue Prozessor bliebe ungeprüft");
        try {
            await new globalThis.OfflineAudioContext(1, 128, 44100).audioWorklet.addModule(neu);
        } catch (e) {
            URL.revokeObjectURL(neu);
            throw bruch("der neue Prozessor lädt nicht — " + ((e && (e.message || e.name)) || e));
        }
        const vor = A.get(datei);
        A.set(datei, neu);
        const s = this.state.symphony;
        let faden = "Audio-Faden schläft (kein Kontext) — der nächste lädt den neuen Prozessor";
        if (s && s.enabled) {
            this.disposeSymphony();
            this.initSymphony();
            const l = s.ctx
                ? await AnazhRealm._umweltGesetz().kern.fahrtMotorLaden(s.ctx, neu)
                : { ok: false, grund: "kein Kontext" };
            if (!l.ok) {
                if (vor) A.set(datei, vor);
                else A.delete(datei);
                this.disposeSymphony();
                this.initSymphony();
                throw bruch("der Audio-Faden lädt den neuen Prozessor nicht — " + l.grund);
            }
            faden = "Audio-Faden fährt neu (ein neuer Kontext lud den neuen Prozessor)";
        }
        if (vor) URL.revokeObjectURL(vor);
        merke();
        this.log(`STAMM-TAUSCH ${datei}: ${faden} (${ms()} ms)`, "INFO");
        return { datei, ms: ms(), alt: [], fahrtNeu: [faden] };
    }
    // DER RUMPF, DEN DER NAMENSRAUM FÄHRT (rein bis auf die Seite): je Funktion im Namensraum `ns` ihr Text (`Function.prototype.toString`
    // gibt die Quelle, die die Seite lud), als Code (`_codeKern`: ohne Kommentar und Umbruch) gesucht im Code des neuen Texts — eine
    // Funktion, deren Code der neue Text nicht trägt, der getragene (`getragen`, der Text vor dem Tausch) aber schon, fährt die alte
    // Fassung, ebenso eine, deren Name der neue Text als Funktion erklärt (so hält der Beweis auch, wenn der getragene Text falsch
    // wäre); sonst gehört sie einem anderen Buch (fachwerk reicht `flurPlan` der Flur weiter). → { alt: [Name], n: geprüfte Funktionen }
    static _nsFaehrt(ns, text, getragen = null) {
        return AnazhRealm._quellenFahren(AnazhRealm._nsQuellen(ns), text, getragen);
    }
    // DIE QUELLEN EINES NAMENSRAUMS (rein bis auf `ns`): je Funktion [Schlüssel, Quelle, Name] — dieselbe Form liefert jeder Faden aus
    // seinem eigenen Namensraum (voxel-worker `kern-neu`, fluss 23), so urteilt EINE Regel (`_quellenFahren`) über Haupt-Faden und Fäden
    static _nsQuellen(ns) {
        return Object.keys(ns || {})
            .filter((k) => typeof ns[k] === "function")
            .map((k) => [k, Function.prototype.toString.call(ns[k]), ns[k].name]);
    }
    static _quellenFahren(quellen, text, getragen = null) {
        // je Text EIN Gedächtnis und je Quelle EIN Treffer (`_codeKernEintrag`): Namensraum und jeder Faden fragen dasselbe. Eine
        // Funktion, die der Text erklärt, IST ein Stück von ihm (`Function.prototype.toString` gibt die Quelle wörtlich) — der wörtliche
        // Fund, ab dem letzten weitergesucht, trägt fast jede Quelle in einem Lauf über den Text; nur was er nicht findet (eine Fassung,
        // die nur Kommentar trennt, oder ein altes Glied), fragt den Code (koerper-core 1,3 MB: 344 → wenige ms je Tausch)
        const roh = String(text);
        const N = AnazhRealm._codeKernEintrag(roh);
        let vor;
        const getrCode = () =>
            vor === undefined ? (vor = getragen == null ? null : AnazhRealm._codeKern(getragen)) : vor;
        const aus = { alt: [], n: 0 };
        let ab = 0;
        for (const [k, q, name] of quellen) {
            if (q.includes("[native code]")) continue;
            let c = null;
            const code = () => (c ??= AnazhRealm._codeKern(q).trim());
            let hat = N.hat.get(q);
            if (hat === undefined) {
                let i = roh.indexOf(q, ab);
                if (i < 0 && ab > 0) i = roh.indexOf(q);
                if (i >= 0) ab = i + q.length;
                N.hat.set(q, (hat = i >= 0 || N.kern.includes(code())));
            }
            // das eigene Glied: sein Code stand im getragenen Text, oder der neue Text erklärt eine Funktion seines Namens
            const eigen = () =>
                (getrCode() !== null && vor.includes(code())) ||
                (/^[A-Za-z_$][\w$]*$/.test(name) && new RegExp(`function\\s*\\*?\\s*${name.replace(/\$/g, "\\$")}\\s*\\(`).test(text)); // prettier-ignore
            if (hat) aus.n++;
            else if (eigen()) aus.alt.push(k);
        }
        return aus;
    }
    // WAS EIN NEUER TEXT EINES BUCHS DER WURZEL ÄNDERT (`var __ns = (function () { … return Object.freeze({ … }); })();`): seine
    // Glieder sind die Erklärungen der obersten Ebene (`function x`, `const|let|var x`), je bis zur nächsten, ohne ganze
    // Kommentar-Zeilen; geändert ist ein Glied, dessen Text sich unterscheidet (oder das nur ein Text trägt), betroffen jedes, das
    // ein betroffenes beim Namen liest (bis nichts mehr dazukommt) — zurück kommen die Exporte, deren Ausdruck ein betroffenes liest
    // oder die nur ein Text trägt. Der Kopf vor dem ersten Glied geändert: jeder Export.
    _wurzelWirkung(alt, neu) {
        const W = AnazhRealm._buchWirkung(alt, neu);
        // der Export (`return Object.freeze({ … })`, je Zeile `name: Ausdruck`) und der Kopf — der Rumpf ohne den Export
        const teile = (B) => {
            const [aus, kopf] = [new Map(), []];
            let im = false;
            for (const z of B.rumpf) {
                if (/^ {4}return Object\.freeze\(\{/.test(z)) im = true;
                const e = im && /^ {8}(\w+)(?:\s*:\s*(.*?))?,?$/.exec(z);
                if (e) aus.set(e[1], e[2] || e[1]);
                else if (!im) kopf.push(z);
            }
            return { aus, kopf: AnazhRealm._codeKern(kopf.join("\n")) };
        };
        const [A, N] = [teile(W.A), teile(W.N)];
        const alle = A.kopf !== N.kopf;
        return new Set(
            [...new Set([...N.aus.keys(), ...A.aus.keys()])].filter(
                (k) =>
                    alle ||
                    A.aus.get(k) !== N.aus.get(k) ||
                    [...W.liest(N.aus.get(k) || A.aus.get(k))].some((b) => W.betroffen.has(b))
            )
        );
    }
    // DIE GLIEDER EINES BUCHS (rein; `_buchWirkung` — die EINE Zerlegung für die Bücher der Wurzel und die Kerne): die Erklärungen
    // seiner obersten Ebene — der flachsten Einrückung, die mehr als eine trägt (`function x`, `const|let|var|class x`: die Wurzel
    // eines klassischen Buchs wie foundry-core, der Rumpf einer IIFE; `fest`: die Ebene, die der Rufer nennt — die Ebene eines
    // gesuchten Glieds, `_kernPlaene`) —, je bis zur nächsten Code-Zeile auf dieser Ebene, die keine
    // schließende Klammer ist; was dazwischen steht (Kopf, Anweisungen, der Export), ist der Rumpf. Eine Kommentar-Zeile endet nichts
    // (ein Gedächtnis seines Texts: der Tausch eines Buchs zerlegt denselben neuen Text in `_buchWirkung`, `_kernGiesser` und bei den
    // Lesern — 19 198 Zeilen koerper-core je Mal; der Schlüssel ist der Text selbst und die Ebene, die letzten acht Texte bleiben. Kein
    // Rufer ändert, was zurückkommt)
    static _buchGlieder(text, fest = null) {
        const M = AnazhRealm._buchGliederMemo || (AnazhRealm._buchGliederMemo = new Map());
        const s = String(text);
        const je = M.get(s) || new Map();
        if (je.has(fest)) return je.get(fest);
        const r = AnazhRealm._buchGliederRoh(s, fest);
        M.delete(s);
        M.set(s, je.set(fest, r));
        if (M.size > 8) M.delete(M.keys().next().value);
        return r;
    }
    static _buchGliederRoh(text, fest) {
        const zeilen = String(text).split("\n");
        const erkl =
            /^(\s*)(?:async\s+)?(?:function\*?\s+([A-Za-z_$][\w$]*)|(?:const|let|var|class)\s+([A-Za-z_$][\w$]*))/;
        const je = new Map();
        for (const z of zeilen) {
            const d = erkl.exec(z);
            if (d) je.set(d[1].length, (je.get(d[1].length) | 0) + 1);
        }
        const ebene = fest ?? [...je.keys()].sort((a, b) => a - b).find((e) => je.get(e) > 1) ?? 0;
        const [g, rumpf] = [new Map(), []];
        let name = null;
        for (const z of zeilen) {
            const t = z.trimStart();
            const ein = z.length - t.length;
            const d = erkl.exec(z);
            if (d && d[1].length === ebene) name = d[2] || d[3];
            else if (t && ein <= ebene && !/^(?:\/\/|\/\*|\*)/.test(t) && (ein < ebene || !/^[}\])]/.test(t)))
                name = null;
            if (name) g.set(name, (g.get(name) || "") + z + "\n");
            else rumpf.push(z);
        }
        return { ebene, g, rumpf };
    }
    // WAS EIN NEUER TEXT EINES BUCHS ÄNDERT (rein): geändert ist ein Glied, dessen CODE (`_codeKern`: ohne Kommentar und Leerraum)
    // sich unterscheidet oder das nur ein Text trägt; betroffen jedes, das ein betroffenes beim Namen liest, bis nichts dazukommt —
    // nie über eine GRENZE (`grenze`: ein Glied, dessen Leser sein Erzeugnis selbst neu baut, der Ofen-Bäcker) hinaus. Band: webpack
    // HMR (webpack.js.org/api/hot-module-replacement) — ein Update steigt vom geänderten Modul durch seine Importeure, bis eine Grenze
    // es annimmt (`accept`); erreicht es die Wurzel ohne Grenze, lädt die Seite ganz (hier: die Welt kommt am Ort an).
    // → { A, N (die Glieder), geaendert, betroffen, leser (je Name die Glieder, die ihn lesen), liest (Text → seine Bezeichner) }
    static _buchWirkung(alt, neu, grenze = new Set(), ebene = null) {
        const [A, N] = [AnazhRealm._buchGlieder(alt, ebene), AnazhRealm._buchGlieder(neu, ebene)];
        // erst der Text, dann der Code: ein gleicher Text ist gleicher Code (`_codeKern` nur am anderen — die Probe fragt VOR jedem Griff)
        const kern = (t) => AnazhRealm._codeKern(t || "");
        const geaendert = [...new Set([...N.g.keys(), ...A.g.keys()])].filter(
            (k) => A.g.get(k) !== N.g.get(k) && kern(A.g.get(k)) !== kern(N.g.get(k))
        );
        // ein Glied LIEST einen Namen, wo er als Bezeichner steht — nie in einer Zeichenkette, einem Kommentar am Zeilenende, als
        // Glied eines Objekts (`x.name`) oder als Schlüssel eines Objekt-Literals (`{ name: …`, `, name: …`)
        const liest = (t) =>
            new Set(
                String(t || "")
                    .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""')
                    .replace(/\s\/\/.*$/gm, "")
                    .replace(/(^|[{,])(\s*)[\w$]+(\s*):(?!:)/gm, "$1$2$3:")
                    .match(/(?<![\w$.])[A-Za-z_$][\w$]*/g) || []
            );
        const leser = new Map();
        if (geaendert.length)
            for (const [k, t] of N.g)
                for (const n of liest(t)) if (n !== k && N.g.has(n)) (leser.get(n) || leser.set(n, []).get(n)).push(k);
        // DIE ZEILE EINER TAFEL (A72): ändert sich an einem Glied nur ein Eintrag seiner Tafel (`_tafelZeilen`), erreicht es nur die
        // Leser, die diesen Eintrag lesen — wer beim Namen eine andere Zeile wählt (`"tree"`), bleibt stehen (`verschont`)
        const zeilen = new Map();
        for (const k of geaendert) {
            const Z = A.g.has(k) && N.g.has(k) && leser.has(k) ? AnazhRealm._tafelZeilen(A.g.get(k), N.g.get(k)) : null;
            if (Z) zeilen.set(k, Z);
        }
        const [betroffen, verschont] = [new Set(geaendert), new Map()];
        const offen = geaendert.filter((k) => !grenze.has(k));
        while (offen.length) {
            const q = offen.pop();
            for (const k of leser.get(q) || [])
                if (!betroffen.has(k)) {
                    if (zeilen.has(q) && !zeilen.get(q).liest(N.g.get(k), q)) {
                        verschont.set(k, `${q}.${zeilen.get(q).name}`);
                        continue;
                    }
                    betroffen.add(k);
                    verschont.delete(k);
                    if (!grenze.has(k)) offen.push(k);
                }
        }
        return { A, N, geaendert, betroffen, leser, liest, zeilen, verschont };
    }
    // DIE GEÄNDERTEN ZEILEN EINER TAFEL (rein, A72 — aeba93ac81 legte `aufzug: [0.04]` in `LOD_AUGE.fehler.ausstattung`, das Urteil
    // las LOD_AUGE als EIN Symbol, und der Wald von phyto kam am Ort neu an, die Tür 45,4 s gehalten): `alt` → `neu` eines Glieds, das
    // sich nur in ganzen einzeiligen Einträgen eines Objekt-Literals unterscheidet (`k: …,` · `get k() {…}`, das Komma am Ende und
    // Kommentare zählen nicht) → { zeilen (die Schlüssel der Einträge), pfad (die Schlüssel der Einträge, die sie umschließen),
    // geschwister (die Schlüssel daneben auf jeder Ebene des Pfads), neu (nur hinzugefügt), name, liest(text) }; jede andere
    // Änderung → null (das Glied gilt ganz). `liest`: ein Leser liest die Zeile, wenn er einen Schlüssel des Pfads oder der Zeile nennt
    // oder keine Geschwister-Zeile beim Namen (`"k"`, `'k'`, `.k`) wählt — wer `"tree"` wählt und nichts vom Pfad nennt, liest sie nicht.
    // Band: Arnold & Kaashoek 2009 (Ksplice, EuroSys) — 64 von 64 Kernel-Flicken ohne Neustart, weil der Flicken am geänderten Glied
    // des Objektcodes ansetzt, nie am ganzen Kern
    static _tafelZeilen(alt, neu) {
        const code = (z) => AnazhRealm._codeKern(z).replace(/,$/, "");
        const roh = (t) => String(t).split("\n");
        const [ZA, ZN] = [roh(alt), roh(neu)];
        const [CA, CN] = [
            ZA.map((z, i) => [code(z), i]).filter(([c]) => c),
            ZN.map((z, i) => [code(z), i]).filter(([c]) => c),
        ];
        let [p, s] = [0, 0];
        while (p < CA.length && p < CN.length && CA[p][0] === CN[p][0]) p++;
        while (s < CA.length - p && s < CN.length - p && CA[CA.length - 1 - s][0] === CN[CN.length - 1 - s][0]) s++;
        const [RA, RN] = [CA.slice(p, CA.length - s), CN.slice(p, CN.length - s)];
        if (!RA.length && !RN.length) return null;
        const schluessel = /^\s*(?:get\s+)?(["']?)([A-Za-z_$][\w$]*)\1\s*(?:\(\s*\)\s*)?[:{]/;
        const eintrag = (c, z) => {
            const m = schluessel.exec(z);
            if (!m) return null;
            let tiefe = 0;
            for (const ch of c.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""'))
                if ("([{".includes(ch)) tiefe++;
                else if (")]}".includes(ch) && --tiefe < 0) return null;
            return tiefe === 0 ? m[2] : null;
        };
        const ein = (z) => z.length - z.trimStart().length;
        const [zeilen, pfad, geschwister] = [new Set(), new Set(), new Set()];
        const ebene = (T, j, kind) => {
            // die Schlüssel auf der Einrückung `kind` im Block des Eintrags an Zeile j (bis zur nächsten Code-Zeile, die nicht tiefer steht)
            const e = ein(T[j]);
            for (let i = j + 1; i < T.length; i++) {
                if (!code(T[i])) continue;
                if (ein(T[i]) <= e) break;
                const m = ein(T[i]) === kind && schluessel.exec(T[i]);
                if (m) geschwister.add(m[2]);
            }
        };
        for (const [T, R] of [
            [ZA, RA],
            [ZN, RN],
        ])
            for (const [c, i] of R) {
                const k = eintrag(c, T[i]);
                if (!k) return null;
                zeilen.add(k);
                let [cur, kind] = [ein(T[i]), ein(T[i])];
                for (let j = i - 1; j >= 0 && cur > 0; j--) {
                    if (!code(T[j]) || ein(T[j]) >= cur) continue;
                    cur = ein(T[j]);
                    const m = schluessel.exec(T[j]);
                    if (!m) continue;
                    ebene(T, j, kind);
                    pfad.add(m[2]);
                    kind = cur;
                }
            }
        if (!pfad.size) return null; // eine Zeile ohne umschließenden Eintrag ist keine Tafel-Zeile
        for (const k of [...zeilen, ...pfad]) geschwister.delete(k);
        const nennt = [...zeilen, ...pfad].map((k) => new RegExp(`(?<![\\w$])${k.replace(/\$/g, "\\$")}(?![\\w$])`));
        const waehlt = [...geschwister].map((k) => new RegExp(`["'.]${k.replace(/\$/g, "\\$")}(?![\\w$])`));
        const name = [...pfad].reverse().join(".") + "." + [...zeilen].join("|");
        // (Koordinator Tor 1: im Zweifel Ankunft) verschont ist ein Leser nur, wenn JEDE seiner Zeilen, die das Glied `g` greift, eine
        // Geschwister-Zeile beim Namen wählt — wer die Tafel einmal mit einer Variablen (`detail(t, art)`) oder ganz (`Object.keys`) greift, liest sie
        const liest = (text, g) => {
            const c = AnazhRealm._codeKern(text || "");
            if (nennt.some((r) => r.test(c))) return true;
            const greift = g
                ? c.split("\n").filter((z) => new RegExp(`(?<![\\w$])${g.replace(/\$/g, "\\$")}(?![\\w$])`).test(z))
                : [];
            return (greift.length ? greift : [c]).some((z) => !waehlt.some((r) => r.test(z)));
        };
        return {
            zeilen: [...zeilen],
            pfad: [...pfad].reverse(),
            geschwister: [...geschwister],
            neu: !RA.length,
            name,
            liest,
        };
    }
    // DER TAUSCH DES FADENS DES GESETZES (heiss-tausch-2 Scheibe D; Folge-Welt der Radeon am main ae2b040c: ein Kopf berührte
    // voxel-worker.js, die Welt lud KALT neu, zwei Brüche, Bildzeit 26,2 → 47,1 ms): der Text des Fadens (`FADEN_QUELLE.faden`) steht
    // in der Quelle neu, und jeder Faden aus ihr entsteht NEBEN seinem alten — wie Erlang zwei Fassungen eines Moduls hält (die alte
    // lebt, bis ihr letzter Prozess sie verlässt; erlang.org „Compilation and Code Loading“: höchstens zwei Fassungen). Der neue
    // Voxel-Faden bekommt den Stand von jetzt (init) und rechnet die bestellten Regionen nach seinem Gesetz; erst
    // sein `ack` hängt ihn ein: dann hält er den Boden (jedes Netz des Rings reist ganz zu ihm, `_bodenEin`), die Zellen reicht der
    // Main selbst (`zellenId` fällt), die Neben-Fäden entstehen neu, Planet und Gau beim nächsten Auftrag. Der alte Faden antwortet,
    // was er im Flug hielt (die EINE Tafel der Rückfragen), und endet erst, wenn kein Auftrag mehr bei ihm offen ist; was ihn danach
    // noch erreicht, geht an den neuen — kein Auftrag geht verloren. FAIL-CLOSED: ein Text, der nicht parst, ein Faden, der seine
    // Geburt nicht quittiert — der alte bleibt ganz eingehängt, der Grund steht beim Namen.
    async fadenTausch(datei, inReihe = false) {
        if (!inReihe) return this._tauschReihe(datei, () => this.fadenTausch(datei, true));
        const t0 = performance.now();
        const bruch = (grund) => {
            const text = "FADEN-TAUSCH " + datei + ": " + grund + " — der alte Faden bleibt";
            this._bruchMelden(text);
            this._kernBanner("kern-tausch-banner", this._t("welt.kern-tausch-banner", { kern: datei, grund }));
            return new Error(text);
        };
        if (datei !== AnazhRealm.FADEN_QUELLE.faden)
            throw bruch("kein Faden des Gesetzes (" + AnazhRealm.FADEN_QUELLE.faden + ")");
        const url = new URL(datei + "?v=" + AnazhRealm.VERSION, location.href).href;
        const antwort = await fetch(url, { cache: "no-cache" });
        if (!antwort.ok) throw bruch(url + " antwortet " + antwort.status);
        return this._fadenTausch(datei, url, await antwort.text(), bruch, t0);
    }
    async _fadenTausch(datei, url, text, bruch, t0) {
        const S = this._quelleStand();
        const alt = this.state.voxelWorker;
        // DER TEXT PARST (ohne ihn auszuführen): in einem Probe-Faden als Rumpf einer nie gerufenen Funktion
        const probe = new Worker(
            URL.createObjectURL(
                new Blob(["function __fadenProbe() {\n", text, "\n}\npostMessage(0);"], { type: "text/javascript" })
            ),
            { name: "faden-probe" }
        );
        const parst = await new Promise((ja) => {
            probe.onmessage = () => ja(null);
            probe.onerror = (ev) => (ev.preventDefault(), ja((ev && ev.message) || "Boot-Fehler"));
        });
        probe.terminate();
        if (parst) throw bruch("der neue Text parst nicht — " + parst);
        await this._quelleFrage({ type: "ersetze", url, blob: new Blob([text], { type: "text/javascript" }) });
        const urlAlt = S.url;
        S.faden = null;
        await this._fadenQuelle();
        const zurueck = () => {
            S.url = urlAlt;
            S.faden = Promise.resolve(urlAlt);
        };
        if (!alt) {
            // kein Voxel-Faden steht (die Welt bootet ihn noch): er entsteht aus der Quelle von jetzt
            this.log(`FADEN-TAUSCH ${datei}: kein Faden stand, der nächste entsteht neu`, "INFO");
            return { datei, faeden: 0, netze: 0, ms: Math.round(performance.now() - t0), alt: [] };
        }
        // DER NEUE FADEN NEBEN DEM ALTEN: init mit dem Stand von jetzt, die Regionen rechnet er selbst; bis zum `ack` hört er jede Änderung
        // des Zustands mit (`_voxelZustandPost`), der alte trägt die Welt
        const neu = this._getVoxelWorker(true);
        if (!neu) {
            zurueck();
            throw bruch("der neue Faden startet nicht");
        }
        const P = this.state.voxelWorkerPending;
        const geburt = this.state.voxelWorkerNextRequestId++;
        const fehler = neu.onerror;
        let frist = null;
        const halt = new Promise((_, n) => {
            neu.onerror = (ev) => n(new Error((ev && ev.message) || "Boot-Fehler"));
            frist = setTimeout(() => n(new Error("kein ack in 30 s")), 30000);
        });
        const quittiert = new Promise((ja, n) => P.set(geburt, { resolve: ja, reject: n }));
        this._voxelWerdend = neu;
        neu.postMessage({ type: "init", snapshot: this._voxelWorkerSnapshotState(), requestId: geburt });
        // DIE REGIONEN RECHNET ER SELBST, wie jeder nachgeborene Voxel-Faden (`_getVoxelWorker`): an derselben Stelle seiner Reihe,
        // nach dem Gesetz seines Texts — die Regionen eines Neben-Fadens (`hydro-an`) tragen keine Flüsse und Seen, ein Voxel-Faden
        // aus ihnen reichte sie keinem Neben-Faden weiter (gemessen am ersten Tausch: sechs Würfe „hydro-an … reading 'length'“)
        for (const [key, e] of this._hydroBestellt || [])
            if (e.gepostet) neu.postMessage({ type: "hydro", key, origin: e.origin });
        // … und TRÄGT: der erste Auftrag hinter ihnen antwortet erst, wenn jede Region bei ihm steht — erst dann darf der alte gehen
        const probeAuftrag = { type: "density-grid", ox: 0, oy: 0, oz: 0, dimX: 0, dimY: 0, dimZ: 0, step: 1 };
        const traegt = this._voxelFadenAuftrag(neu, probeAuftrag);
        try {
            await Promise.race([Promise.all([quittiert, traegt]), halt]);
        } catch (e) {
            P.delete(geburt);
            P.delete(probeAuftrag.requestId);
            this._voxelWerdend = null;
            neu.terminate();
            zurueck();
            throw bruch("der neue Faden quittiert seine Geburt nicht — " + ((e && e.message) || e));
        } finally {
            clearTimeout(frist);
        }
        // DER WECHSEL (in EINEM Takt): ab hier trägt der neue Faden jeden Auftrag und den Boden
        this._voxelWerdend = null;
        neu.onerror = fehler;
        const offen = new Set(P.keys());
        this.state.voxelWorker = neu;
        this._bodenFaden = neu;
        this._fadenTauschNr = (this._fadenTauschNr | 0) + 1;
        this._bodenImFlug = 0; // der Morph des alten fällt (`boden-morph` hört nur den Faden des Bodens)
        let netze = 0;
        for (const [key, e] of this.state.voxelChunks || []) {
            if (!e) continue;
            e.zellenId = null; // die Zellen hält nur der alte — das Wasser-Blatt reicht die des Mains (`eigen`)
            if (e.empty || !e.mesh) continue;
            const u = e.mesh.geometry.userData;
            u.bid = 0;
            u.netzImFaden = false;
            const [cx, cz] = key.split(",").map(Number);
            this._bodenEin(cx, cz, e, null);
            netze++;
        }
        // KEIN LOCH AUS DEM ABSCHIED: die offenen Aufträge eines alten Fadens, der nach der Frist geht, bestellen beim Faden von jetzt
        // nach (`_fadenAuftraegeFallen`) → [nachbestellt, gefallen]
        const fallen = (P2, ids, name) => this._fadenAuftraegeFallen(P2, ids, name, datei);
        // DER ABSCHIED DER ALTEN FÄDEN: jeder endet, wenn kein Auftrag mehr bei ihm offen ist; hält er nach 30 s noch einen, steht
        // er beim Namen (nie still); was ihn nach dem Ende erreicht, geht an den Faden von jetzt
        const abschied = (name, w, offenNoch, weiter, merke, ende) => {
            let weg = false;
            const geh = () => {
                if (weg || offenNoch()) return;
                weg = true;
                w.terminate();
            };
            const post = w.postMessage.bind(w);
            w.postMessage = (m, t) => {
                if (!weg) {
                    if (merke && m && m.requestId) merke(m.requestId); // ein Auftrag, der ihn noch erreicht, hält ihn
                    return void post(m, t);
                }
                const z = weiter();
                if (z) z.postMessage(m, t);
            };
            const h = w.onmessage;
            w.onmessage = (ev) => {
                if (h) h(ev);
                geh();
            };
            // DER ALTE GEHT NACH DER FRIST MIT ÜBERGABE (huelle 7.12., studio9 Fund 637676934a; Band: Erlang/OTP soft_purge → purge,
            // Kubernetes terminationGracePeriodSeconds 30 s): ein Auftrag, den der alte nie beantwortet oder der länger als die Frist
            // rechnet, hielt ihn bis ans Ende der Seite. Hält er nach 30 s noch Aufträge, endet er beim Namen, und jeder offene
            // Auftrag geht an den Faden von jetzt (`ende`, `fallen`)
            setTimeout(() => {
                if (weg) return;
                weg = true;
                w.terminate();
                const [nach, fiel] = ende ? ende() : [0, 0];
                this._bruchMelden(
                    `FADEN-TAUSCH ${datei}: der alte ${name}-Faden hielt nach 30 s noch ${nach + fiel} Aufträge — er ging; ${nach} beim Faden von jetzt nachbestellt, ${fiel} an ihre Besteller gefallen`
                );
            }, 30000);
            geh();
        };
        abschied(
            "Voxel",
            alt,
            () => [...offen].some((id) => P.has(id)),
            () => this.state.voxelWorker,
            (id) => offen.add(id),
            () => fallen(P, [...offen], "Voxel")
        );
        const neben = [...(this._nebenFaeden || new Map())];
        for (const [name, f] of neben) {
            this._nebenFaeden.delete(name);
            abschied(
                name,
                f.worker,
                () => f.pending.size > 0,
                () => {
                    const n = this._nebenFaeden && this._nebenFaeden.get(name);
                    return n && n.worker;
                },
                null,
                () => fallen(f.pending, [...f.pending.keys()], name)
            );
            this._nebenFaden(name);
        }
        // DER RING IST EIN ERZEUGNIS DES FADENS (schnee4): sein neues Gesetz bestellt den Ring neu beim Faden von jetzt — derselbe
        // Weg wie ein Re-Anker (`_fernRingNeuBestellen`: die Generation steigt, jede Antwort des alten Fadens fällt; Netz und Stoff
        // bleiben). Bis hier hing der stehende Ring die Antworten des alten Fadens neben denen des neuen ein: ein Teil, den nur der
        // neue trägt (`schnee`), fehlte („reading 'subarray'“ im Bauer „horizont“, die Ankunft an :4496 schloss 14:55–15:02 nicht)
        if (this.state.fernRing) this._fernRingNeuBestellen(this.state.fernRing);
        for (const k of ["_planetFadenStand", "_gauFadenStand", "_teilungFadenStand"]) {
            const f = this[k];
            if (!f) continue;
            this[k] = null;
            abschied(
                k,
                f.worker,
                () => f.pending.size > 0,
                () => null,
                null,
                () => fallen(f.pending, [...f.pending.keys()], k)
            );
        }
        this._kernBanner("kern-tausch-banner", null);
        const ms = Math.round(performance.now() - t0);
        this.log(
            `FADEN-TAUSCH ${datei}: Voxel-Faden neu, ${netze} Netze bei ihm, ${neben.length} Neben-Fäden neu, ${offen.size} Aufträge beim alten (${ms} ms)`,
            "INFO"
        );
        return { datei, faeden: 1 + neben.length, netze, offen: offen.size, ms, alt: [] };
    }
    // DIE FÄDEN DES GESETZES TRAGEN DAS NEUE BUCH (heiss-tausch-1, `kernTausch`): Voxel, Boden, die Neben-Fäden (Wald, Streu, Fern,
    // Feld, Ort, Kamm), Planet und Gau entstehen aus EINEM Blob der Quelle, vorn die Tafel ihrer Datei-Adressen (`_fadenQuelle`) —
    // bis hier behielt jeder stehende Faden das Buch, das er lud (der Voxel-Faden das alte Fachwerk für `wegZwischen`, den alten
    // Körper für `tuchGitter`), und jeder später geborene las die alte Tafel. Jetzt: die Tafel der Geburt steht neu (die Quelle gab
    // der Datei eine neue Adresse), und jeder lebende Faden lädt den neuen Text, wenn er das Buch trägt (voxel-worker `kern-neu`);
    // was er erst später lädt, liest er von der neuen Adresse. → die Zahl der Fäden, die es hörten. `nsJe`: je Datei ihr Namensraum
    // (phyto: phyto-core `__phytoCore`, foundry-core `__terrainCore` — der Faden lädt neu, was er trägt)
    // JEDER FADEN BESTÄTIGT SEINEN TAUSCH (fluss 23; Band: Erlang/OTP — die neue Fassung gilt erst, wenn der Code-Server sie geladen
    // meldet, erlang.org/doc/system/code_loading; Vite HMR — ein Modul, das das Update nicht annimmt, sagt es laut): mit `kern-neu`
    // reist ein Port, der Faden antwortet an derselben Stelle seiner Reihe mit den Quellen seines Namensraums (`_nsQuellen`, oder
    // `traegt: false` — er lädt das Buch erst später, von der neuen Adresse), und EINE Regel (`_quellenFahren`) urteilt wie am
    // Haupt-Faden. → { n: Fäden, neu: [Name], alt: [„Faden <name>: …“] } — ein Faden, der alt fährt, wirft oder in FADEN_QUITT_MS
    // nicht antwortet, steht beim Namen in `alt` (bis hier: kein Faden antwortete, der Beweis stand nur am Haupt-Faden)
    // DIE QUITTUNG KOMMT, WENN DER FADEN DRAN IST (fluss 25; Meister 5.12.: 18 Tausche „bestätigt nicht in 5000 ms — er fährt
    // unbestätigt“ von 18:39 bis 22:47, die Probe von stadt 3 exportierte den Plan danach am alten Buch; Band: webpack HMR — ein
    // Update gilt erst nach `accept`, `module.hot.status()` steht bis dahin auf „apply“, nie auf „idle“): `kern-neu` steht in der
    // Reihe des Fadens hinter dem, was er schon hat (ein Ort-Plan von 282 Häusern rechnet länger als 5 s) — der Tausch wartet
    // FADEN_QUITT_MS und nennt jeden, der dann noch rechnet, in `wartet` (nie „alt“, nie „unbestätigt“); seine Quittung bleibt im
    // Register `_fadenQuitt` offen, und JEDER Akt, der das neue Buch braucht, wartet sie ab (`_fadenQuittAbwarten`, die Tür vor
    // eval · bild · schirm · probe) oder fällt laut beim Namen des Fadens. Kommt sie spät und fährt alt, bricht es dann beim Namen.
    // DIE ADRESSE DER NEUEN FASSUNG (studio 7; Erlang/OTP code_loading: höchstens zwei Fassungen eines Moduls leben, die dritte
    // Ladung räumt die älteste): je Datei hält der Wirt die Adresse dieser und der vorigen Fassung (`_gesetzAdressen`) — ein Faden,
    // der den Tausch noch nicht quittierte, merkt die vorige als späte Quelle; der dritte Tausch gibt die älteste frei. Bis hier blieb
    // jede Adresse jedes Tauschs bis zum Ende der Seite (je Tausch der ganze Text der Datei)
    async _gesetzFaedenTausch(nsJe, urls, texte, getragen) {
        const S = this._quelleStand();
        const GA = this._gesetzAdressen || (this._gesetzAdressen = new Map());
        const adressen = urls.map((u, i) => {
            const d = u.replace(/\?.*$/, "");
            const liste = GA.get(d) || GA.set(d, []).get(d);
            liste.push(URL.createObjectURL(new Blob([texte[i]], { type: "text/javascript" })));
            while (liste.length > 2) (URL.revokeObjectURL(liste.shift()), (S.frei = (S.frei | 0) + 1));
            return liste[liste.length - 1];
        });
        if (S.faden) {
            S.faden = null;
            await this._fadenQuelle();
        }
        const spaet = AnazhRealm.FADEN_QUELLE.spaet;
        const datei = (u) => u.replace(/\?.*$/, "").replace(/^.*\//, "");
        const je = this._gesetzFaedenJe();
        const Q = this._fadenQuittRegister();
        const eintraege = [];
        const bestaetigt = new Set();
        const urteilJe = new Map();
        // DIE FAMILIE URTEILT AM KERN (fernost 7.12., die erste Kuppel-Probe mit Ruf: „Faden voxel (__phytoCore) fährt wetterAt alt“
        // an JEDEM Faden — phyto-wetter.js legt seine Namen in die Naht, erst phyto-core bindet sie in den Namensraum; die Antwort des
        // Fadens auf die Familie las den Namensraum VOR dem Kern): eine Datei, nach der in der Zeile noch eine Datei desselben
        // Namensraums kommt, urteilt nicht selbst — die Antwort auf die letzte urteilt über die Texte aller (und ihre getragenen)
        const letzte = new Map(nsJe.map((n, j) => [n, j]));
        const ihre = (i, T) => {
            const L = T.filter((t, j) => nsJe[j] === nsJe[i]);
            return L.some((t) => t == null) ? null : L.join("\n");
        };
        for (let i = 0; i < urls.length; i++) {
            const name = Object.keys(spaet).find((k) => spaet[k] === datei(urls[i])) || null;
            const url = adressen[i];
            for (const [w, { faden, pending }] of je) {
                const kanal = new MessageChannel();
                const e = { w, faden, ns: nsJe[i], buch: datei(urls[i]), seit: performance.now(), vorN: pending ? pending.size : null }; // prettier-ignore
                // eine haltende Reihe nennt ihren Grund sofort (`haelt`, voxel-worker `reiheHalten`) — die Quittung kommt danach
                const hoer = (ja) => (ev) => {
                    const d = ev.data || {};
                    if (d.haelt != null) e.haelt = d;
                    else ja(d);
                };
                e.zeile = new Promise((ja) => (kanal.port1.onmessage = hoer(ja))).then((a) => {
                    kanal.port1.close();
                    e.ms = Math.round(performance.now() - e.seit);
                    e.vor = Array.isArray(a.vor) ? a.vor : null;
                    Q.offen.delete(e);
                    Q.zuletzt.push(e);
                    if (Q.zuletzt.length > 32) Q.zuletzt.shift();
                    const wer = `Faden ${faden} (${e.ns})`;
                    let z = null;
                    if (a.fehler) z = `${wer} wirft beim Laden — ${a.fehler}`;
                    else if (a.quellen && letzte.get(nsJe[i]) !== i) {
                        // eine Familie: ihr Kern urteilt (oben)
                    } else if (a.quellen) {
                        // dieselben Quellen urteilen EINMAL (sieben Fäden tragen meist denselben Text: 1,2 s → einmal ≈ 0,2 s, gelaende-core)
                        const schluessel = i + "\u0000" + a.quellen.map((q) => q[1]).join("\u0000");
                        if (!urteilJe.has(schluessel))
                            urteilJe.set(schluessel, AnazhRealm._quellenFahren(a.quellen, ihre(i, texte), ihre(i, getragen))); // prettier-ignore
                        const f = urteilJe.get(schluessel);
                        if (!f.alt.length) bestaetigt.add(faden);
                        else
                            z = `${wer} fährt ${f.alt.slice(0, 4).join(", ")}${f.alt.length > 4 ? ` … ${f.alt.length}` : ""} alt`;
                    } // ohne Quellen trägt er das Buch nicht: was er später lädt, liest er von der neuen Adresse
                    e.alt = z;
                    // die späte Quittung, die alt fährt, bricht DANN beim Namen (der Tausch hat schon geantwortet)
                    if (z && e.spaet) this._bruchMelden(`KERN-TAUSCH ${e.buch}: am Wirt hält das alte Buch — ${z} (quittiert nach ${e.ms} ms)`); // prettier-ignore
                    return z;
                });
                Q.offen.add(e);
                eintraege.push(e);
                w.postMessage({ type: "kern-neu", ns: nsJe[i], name, url, gesetz: S.gesetz, port: kanal.port2 }, [
                    kanal.port2,
                ]);
            }
        }
        let uhr = null;
        await Promise.race([
            Promise.all(eintraege.map((e) => e.zeile)),
            new Promise((ja) => (uhr = setTimeout(ja, AnazhRealm.FADEN_QUITT_MS))),
        ]);
        clearTimeout(uhr);
        const geboren = this._fadenNeuGebaeren(
            eintraege.filter((e) => Q.offen.has(e)),
            Q
        );
        const offen = eintraege.filter((e) => Q.offen.has(e));
        for (const e of offen) e.spaet = true;
        const alt = eintraege.filter((e) => !Q.offen.has(e) && e.alt).map((e) => e.alt);
        const wartet = offen.map((e) => AnazhRealm._fadenQuittZeile(e, performance.now()));
        // „fährt neu“ heißt: er trug das Buch, lud es und sein Namensraum steht am neuen Text; wer es nicht trug, lädt es später
        const zaehlt = (f) => !alt.some((z) => z.startsWith(`Faden ${f} `)) && !offen.some((e) => e.faden === f);
        const neu = [...bestaetigt].filter(zaehlt);
        const namen = [...je.values()].map((x) => x.faden);
        return { n: je.size, neu, spaeter: namen.filter((f) => !neu.includes(f) && zaehlt(f)), alt, wartet, geboren };
    }
    // DER FADEN, DER NICHT DRAN KOMMT, WIRD NEU GEBOREN (platz7 16.12.; Band: Erlang/OTP code_loading — ein Prozess, der nach dem
    // zweiten Laden noch alten Code fährt, wird beendet und neu gestartet; Kubernetes rollt einen Pod, der nicht bereit wird, statt
    // ihn abzuwarten): rechnet ein Neben-, Planet-, Gau- oder Teilungs-Faden nach FADEN_QUITT_MS noch am ALTEN Gesetz (ein Ort-Plan,
    // eine Region, auf die seine Reihe wartet — OMEN 16.12.: 35–150 s, jeder Akt danach fiel an der Tür), endet er jetzt, und jeder
    // seiner offenen Aufträge geht am neuen Buch noch einmal hinein (`_fadenAuftraegeFallen`: `nach`, sonst `tausch` an seinen
    // Besteller) — der Faden von jetzt liest die neue Adresse. Kein Auftrag geht still verloren; der Voxel- und der Boden-Faden
    // tragen die Netze der Welt (ihr Tausch ist `_fadenTausch`) und warten weiter beim Namen. → [Zeile je neu geborenem Faden]
    _fadenNeuGebaeren(offen, Q) {
        const zeilen = [];
        const jetzt = performance.now();
        for (const w of new Set(offen.map((e) => e.w))) {
            const ihre = offen.filter((e) => e.w === w);
            const name = ihre[0].faden;
            let f = null;
            const stand = { planet: "_planetFadenStand", gau: "_gauFadenStand", teilung: "_teilungFadenStand" }[name];
            if (stand && this[stand] && this[stand].worker === w) ((f = this[stand]), (this[stand] = null));
            const nf = this._nebenFaeden && this._nebenFaeden.get(name);
            if (!f && nf && nf.worker === w) ((f = nf), this._nebenFaeden.delete(name));
            if (!f) continue; // Voxel, Boden: sie warten beim Namen (`wartet`)
            w.terminate();
            // die Geburt eines Neben-Fadens (Auftrag 1, noch nicht quittiert) bestellt der neue Faden selbst
            const ids = [...f.pending.keys()].filter((id) => !(id === 1 && "quittiert" in f && f.quittiert == null));
            const [nach, fiel] = this._fadenAuftraegeFallen(f.pending, ids, name, ihre[0].buch);
            f.pending.clear();
            if (nf === f) this._nebenFaden(name);
            for (const e of ihre) Q.offen.delete(e);
            const grund = AnazhRealm._fadenQuittZeile(ihre[0], jetzt);
            zeilen.push(`${grund} — neu geboren am neuen Buch, ${nach} Aufträge nachbestellt, ${fiel} an ihre Besteller gefallen`); // prettier-ignore
        }
        if (zeilen.length) this.log(`FADEN-QUITTUNG: ${zeilen.join(" · ")}`, "WARN");
        return zeilen;
    }
    // DIE AUFTRÄGE EINES GEHENDEN FADENS (`_fadenTausch` · `_fadenNeuGebaeren`): jeder bestellt beim Faden von jetzt nach (`nach`
    // am Auftrag: dieselbe Zusage, `_voxelFadenAuftrag` · `_nebenAuftrag` · `_planetAuftrag` · `_gauFrage` · die Hydro-Kachel · der
    // Stand); nur ein Auftrag, dessen Puffer mit dem alten reisten, fällt an seinen Besteller (`tausch` am Fehler — das Tuch-Gitter,
    // die Wahl des Orts und der Wald bestellen neu, das Wasser-Blatt baut der Haupt-Faden) → [nachbestellt, gefallen]
    _fadenAuftraegeFallen(P2, ids, name, datei) {
        const z = [0, 0];
        for (const id of ids) {
            const p = P2.get(id);
            if (!p) continue;
            P2.delete(id);
            let neu = null;
            try {
                neu = p.nach ? p.nach() : null;
            } catch (e) {
                this._bruchMelden(`FADEN-TAUSCH ${datei}: ein Auftrag des alten ${name}-Fadens bestellt nicht nach — ${e && e.message}`, e); // prettier-ignore
            }
            if (neu && typeof neu.then === "function") {
                neu.then(p.resolve, p.reject);
                z[0]++;
                continue;
            }
            const fehler = Object.assign(new Error(`der alte ${name}-Faden ging nach dem Tausch`), { tausch: true });
            if (typeof p.reject === "function") p.reject(fehler);
            z[1]++;
        }
        return z;
    }
    // DIE LEBENDEN FÄDEN DES GESETZES (`_gesetzFaedenTausch`, `_fadenQuittAbwarten`): je Worker sein Name und die Karte seiner
    // offenen Aufträge (die Zahl vor einem `kern-neu` — was er rechnen muss, bevor er quittiert)
    _gesetzFaedenJe() {
        const je = new Map();
        const dazu = (w, faden, pending) => w && !je.has(w) && je.set(w, { faden, pending: pending || null });
        dazu(this.state.voxelWorker, "voxel", this.state.voxelWorkerPending);
        dazu(this._bodenFaden, "boden", null);
        for (const [k, n] of this._nebenFaeden || new Map()) dazu(n && n.worker, k, n && n.pending);
        dazu(this._planetFadenStand && this._planetFadenStand.worker, "planet", this._planetFadenStand && this._planetFadenStand.pending); // prettier-ignore
        dazu(
            this._gauFadenStand && this._gauFadenStand.worker,
            "gau",
            this._gauFadenStand && this._gauFadenStand.pending
        );
        dazu(this._teilungFadenStand && this._teilungFadenStand.worker, "teilung", this._teilungFadenStand && this._teilungFadenStand.pending); // prettier-ignore
        return je;
    }
    _fadenQuittRegister() {
        return this._fadenQuitt || (this._fadenQuitt = { offen: new Set(), zuletzt: [] });
    }
    // EINE ZEILE JE QUITTUNG (rein): der Faden, das Buch, wie lange er es trägt oder noch nicht trägt, und was vor ihm rechnete —
    // die Aufträge, die beim Tausch in seiner Reihe standen (`vorN`), nach der Quittung beim Namen mit ihrer Zeit (voxel-worker `vor`)
    static _fadenQuittZeile(e, jetzt) {
        const vor = Array.isArray(e.vor) && e.vor.length ? ` hinter ${e.vor.map((v) => `${v.typ}${v.n > 1 ? ` ×${v.n}` : ""} ${v.ms} ms`).join(", ")}` : e.vorN ? ` hinter ${e.vorN} Aufträgen seiner Reihe` : ""; // prettier-ignore
        const h = e.haelt ? `, seine Reihe hält an ${e.haelt.haelt} seit ${(e.haelt.seitMs / 1000).toFixed(1)} s vor dem Tausch (${e.haelt.reihe} warten)` : ""; // prettier-ignore
        if (e.ms != null) return `Faden ${e.faden} trägt ${e.buch} nach ${e.ms} ms${vor}${h}`;
        return `Faden ${e.faden} (${e.ns}) quittiert ${e.buch}, sobald er dran ist — seit ${((jetzt - e.seit) / 1000).toFixed(1)} s${vor}${h}`; // prettier-ignore
    }
    // DER AKT WARTET AUF DAS NEUE BUCH (fluss 25, die Tür vor eval · bild · schirm · probe): jede offene Quittung eines lebenden
    // Fadens bis `frist` ms — ein Faden, der seit dem Tausch neu geboren wurde oder ging, liest die neue Adresse und fällt aus dem
    // Register. → null (keine offen) | { ms, je: [Zeile] }; nach der Frist WIRFT es mit dem Namen jedes Fadens und dem, was vor ihm
    // rechnet — nie misst ein Akt am alten Buch, nie still
    // DER NERV „KEIN NEBEN-FADEN HÄLT DIE TÜR“ (platz7 16.12., `_fadenNeuGebaeren`; Schwelle: FADEN_QUITT_MS + 1 s, Erlang/OTP
    // code_loading): eine offene Quittung eines Fadens, den der Tausch neu gebären kann (nie Voxel, nie Boden), älter als die
    // Schwelle, ist der Bruch — der Tausch hätte ihn neu geboren. Rein, still ohne Bruch → null | die Zeile beim Namen
    static _fadenQuittHaelt(offen, jetzt, quittMs) {
        const e = offen.find((x) => x.faden !== "voxel" && x.faden !== "boden" && jetzt - x.seit > quittMs + 1000);
        return e ? `FADEN-QUITTUNG: ${AnazhRealm._fadenQuittZeile(e, jetzt)} — ein Neben-Faden hält die Tür über ${quittMs + 1000} ms, der Tausch gebar ihn nicht neu (_fadenNeuGebaeren)` : null; // prettier-ignore
    }
    async _fadenQuittAbwarten(frist = 30000) {
        const Q = this._fadenQuitt;
        if (!Q || !Q.offen.size) return null;
        if (!AnazhRealm.__fadenQuittGeprueft) {
            // der Selbsttest des Nervs (Mutante „der Tausch gebiert nicht neu“): ein Ort-Faden 7 s offen reißt bei 5 s Quittung,
            // der Voxel-Faden und ein Ort-Faden 1 s offen schweigen
            AnazhRealm.__fadenQuittGeprueft = true;
            const H = AnazhRealm._fadenQuittHaelt, z = { faden: "ort", ns: "ort", buch: "t", seit: 0 }; // prettier-ignore
            if (!H([z], 7000, 5000) || H([{ ...z, faden: "voxel" }], 7000, 5000) || H([z], 1000, 5000)) throw new Error("fadenQuittHaelt: der Selbsttest hält nicht"); // prettier-ignore
        }
        const lebend = this._gesetzFaedenJe();
        for (const e of [...Q.offen]) if (!lebend.has(e.w)) Q.offen.delete(e);
        const offen = [...Q.offen];
        if (!offen.length) return null;
        const nerv = AnazhRealm._fadenQuittHaelt(offen, performance.now(), AnazhRealm.FADEN_QUITT_MS);
        if (nerv) this._bruchMelden(nerv);
        const t0 = performance.now();
        let uhr = null;
        await Promise.race([
            Promise.all(offen.map((e) => e.zeile)),
            new Promise((ja) => (uhr = setTimeout(ja, frist))),
        ]);
        clearTimeout(uhr);
        const ms = Math.round(performance.now() - t0);
        const jetzt = performance.now();
        const noch = offen.filter((e) => Q.offen.has(e));
        if (noch.length)
            throw new Error(`FADEN-QUITTUNG: ${noch.map((e) => AnazhRealm._fadenQuittZeile(e, jetzt)).join(" · ")} — der Akt wartete ${ms} ms und fällt, statt am alten Buch zu messen`); // prettier-ignore
        return { ms, je: offen.map((e) => AnazhRealm._fadenQuittZeile(e, jetzt)) };
    }
    // EIN SKRIPT AUS TEXT im Haupt-Faden (`kernTausch`): als Blob-Skript (die CSP der Seite trägt blob:, kein eval) — sein Wurf beim
    // Laden (Syntax, Laufzeit) kommt als Fehler-Ereignis der Seite mit Datei, Zeile und Spalte; er bricht das Versprechen beim Namen
    static _skriptLaden(text, u) {
        return new Promise((ja, nein) => {
            const b = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
            const name = u.replace(/\?.*$/, "").replace(/^.*\//, "");
            let wurf = null;
            const hoer = (ev) => {
                if (ev.filename !== b) return;
                wurf = `${name}:${ev.lineno}:${ev.colno} ${ev.message}`;
            };
            const s = document.createElement("script");
            const ende = (fehler) => {
                window.removeEventListener("error", hoer);
                s.remove();
                URL.revokeObjectURL(b);
                if (fehler) nein(new Error(fehler));
                else ja();
            };
            window.addEventListener("error", hoer);
            s.onload = () => ende(wurf);
            s.onerror = () => ende(name + " lädt nicht als Skript");
            s.src = b;
            document.head.appendChild(s);
        });
    }
    // IST DAS NEUE BUCH DAS ALTE? (`_foundryIngestBook` nach `_studioFaedenTausch`): ROH gegen ROH, Zeile für Zeile als JSON. Die
    // Wahrnehmung des alten Buchs vereint der Ingest am Ort mit den Blöcken der Zweit-Kerne (`_foundryIngestRenderConfig`, die EINE
    // Stelle) — darum liest die Frage sie im Abdruck, wie der Faden sie lieferte (`f.buchRcRoh`); jedes andere Feld des Buchs
    // schreibt niemand
    static _buchGleich(f, neu) {
        const ohne = (b) => JSON.stringify(Object.assign({}, b, { renderConfig: null }));
        return f.buchRcRoh === JSON.stringify(neu.renderConfig ?? null) && ohne(f.buchRoh) === ohne(neu);
    }
    // DIE LINSE DES ALTEN BUCHS (`kernTausch`): jedes Feld am Wirt (die statischen Felder der Klasse, die Felder der Welt und ihres
    // Zustands), das den alten Namensraum `alt` oder einen seiner Blöcke (Objekt, Funktion) hält — beim Namen
    _kernAltHalter(alt) {
        const bloecke = new Set([alt]);
        for (const v of Object.values(alt)) if (v && (typeof v === "object" || typeof v === "function")) bloecke.add(v);
        const aus = [];
        for (const [wo, o] of [
            ["AnazhRealm", AnazhRealm],
            ["Welt", this],
            ["state", this.state],
        ])
            for (const k of Object.keys(o)) if (bloecke.has(o[k])) aus.push(wo + "." + k);
        return aus;
    }
    // DIE VORLAGEN EINES GETAUSCHTEN KERNS FALLEN (`kernTausch`, `KERN_TAUSCH[id].ofen`): jeder Eintrag des Ofen-Memos und jeder
    // Rohguss, dessen Schlüssel so beginnt, verlässt das Memo in die Liste der Gefallenen (`_ofenGefallen`); ihre Geometrie gibt der
    // EINE Besitzer frei (`_ofenMemoRaeumen`): sofort ohne Leib, sonst sobald der letzte Leib, der sie hält, geht (`_ofenVorlageLoesen`)
    // DIE BÄCKER DES OFENS (`BAKERS_BY_KIND`, foundry-core: kreatur · koerper) — die Funktionen, nie die Tafel: das Annehmen eines
    // klassischen Buchs kann die alte Tafel spiegeln (`_klassischAnnehmen`), jede neu ausgewertete Funktion ist ein neues Objekt
    static _ofenBaecker() {
        const B = typeof globalThis !== "undefined" ? globalThis.BAKERS_BY_KIND : null;
        return B ? Object.keys(B).map((k) => B[k]) : [];
    }
    // WAS BEIM TAUSCH DES KERNS `id` AUS DEM OFEN FÄLLT (rein, `kernTausch` ruft sie nach dem Laden mit den Bäckern davor): stehen
    // danach andere Bäcker (`_ofenBaecker`), trug das Buch den Ofen selbst — JEDE Vorlage fällt (`[""]`) und mit ihr jede Gattung;
    // sonst die Anfänge der Zeile (`KERN_TAUSCH[id].ofen`) und jedes Rezept des Buchs im Stammbaum (`wolf|…` — der Schlüssel eines
    // Ofen-Gusses beginnt mit seinem Rezept, `_ofenKreaturKey`). Bis fluss18 erklärte eine Hand-Liste den Fall: phyto (mit
    // foundry-core, dem Bäcker) trug `ofen: []`, der Wolf behielt nach dem Tausch die alte Haut (GTX 5.12.: Haut ÷ Feld 0,884 statt
    // 1,004). Quelle: Flutter hot reload (docs.flutter.dev/tools/hot-reload) — geänderter Code baut JEDES abgeleitete Objekt neu
    // … und nur, wenn die Änderung einen Gießer erreicht (umbau2 9.12., `_kernGiesser`): erreicht sie kein Glied, aus dem ein Bäcker oder
    // ein Gießer der Seite gießt, gösse das neue Buch dieselben Vorlagen — keine fällt (bis hier fiel mit JEDEM Tausch von koerper jede
    // Vorlage der Welt, `ofen: [""]`, und jeder Leib wartete auf seinen neuen Guss)
    _kernTauschOfen(id, baeckerVorher, giesser = null) {
        const T = AnazhRealm.KERN_TAUSCH[id] || {};
        const f = this._foundry;
        const sb = f && f.stammbaum && (f.stammbaum.kerne || []).find((k) => k && k.kern === id);
        const rez = (sb && sb.rezepte) || [];
        const jetzt = AnazhRealm._ofenBaecker();
        const vor = baeckerVorher || [];
        const baeckerNeu = jetzt.length !== vor.length || jetzt.some((b, i) => b !== vor[i]);
        if (!baeckerNeu && giesser && !giesser.getroffen.length) return { anfaenge: [], tiere: [], baeckerNeu };
        const anfaenge = baeckerNeu ? [""] : [...new Set([...(T.ofen || []), ...rez.map((r) => r + "|")])];
        const gattung = new Set(Object.values(AnazhRealm.TETRAPODA_SOUL_MAP));
        const tiere = anfaenge.includes("") ? [...gattung] : rez.filter((r) => gattung.has(r));
        return { anfaenge, tiere, baeckerNeu };
    }
    // DAS URTEIL ÜBER DIE GIESSER EINES KERN-TAUSCHS (umbau2 9.12., Schlange A3): welche Glieder des Buchs `id` ein Gießer liest — die Bäcker
    // des Ofens (`BAKERS_BY_KIND`, foundry-core: ihre ganze Hülle im Text des Ladens) und die Gießer der Seite (die Schreiber des
    // Ofen-Registers und ihr gereichter Guss, `gestaltWurzeln`, dazu der Bau der Instanz je Leser, `KERN_TAUSCH[id].produkte[].giesser`) —
    // und welche davon die Änderung erreicht. Die Fassung jedes erreichten Glieds steigt (`gliedFassungTausch`); `vor` nennt die alte.
    // Ein unbekannter alter Text, ein neuer Rumpf oder ein fehlender Text des Ofens trifft jeden Gießer (laut, nie still gleich).
    // → { glieder, getroffen, vor, huelle }
    async _kernGiesser(id, urteil, buecher, texte) {
        const T = AnazhRealm.KERN_TAUSCH[id] || { produkte: [] };
        const exporte = new Map();
        buecher.forEach((b, i) => {
            const ns = b && b.ns && globalThis[b.ns];
            for (const [k, g] of AnazhRealm.exportGlieder(AnazhRealm._buchGlieder(texte[i]).rumpf, ns))
                exporte.set(k, g);
        });
        const glieder = new Set();
        let huelle = 0;
        let fehlt = null;
        // der Ofen: der Text, mit dem die Seite foundry-core lud (eine Quelle: `_buchTexte`, sonst die Adresse seines Skripts)
        const src = [...document.scripts].map((s) => s.getAttribute("src") || "").find((s) => /(^|\/)foundry-core\.js(\?|$)/.test(s)); // prettier-ignore
        let fc = await this._buchGeladen("foundry-core.js");
        if (fc == null && src) {
            const M = this._ofenTextMemo;
            if (M && M.src === src) fc = M.text;
            else {
                const a = await fetch(src);
                if (a.ok) this._ofenTextMemo = { src, text: (fc = await a.text()) };
            }
        }
        if (fc == null) fehlt = "der Text des Ofens (foundry-core.js) fehlt";
        else {
            const M = this._ofenGlieder && this._ofenGlieder.text === fc ? this._ofenGlieder : (this._ofenGlieder = { text: fc, G: AnazhRealm._buchGlieder(fc).g }); // prettier-ignore
            const G = M.G;
            for (const b of AnazhRealm._ofenBaecker()) {
                const H = AnazhRealm.giesserGlieder((k) => (G.has(k) ? G.get(k) : null), [b.name], exporte, true);
                for (const g of H.glieder) glieder.add(g);
                huelle += H.huelle;
            }
        }
        const S = AnazhRealm._stammTexte();
        const text = (k) => (S.has(k) ? S.get(k) : S.has("AnazhRealm." + k) ? S.get("AnazhRealm." + k) : null);
        const wurzeln = [
            ...AnazhRealm.gestaltWurzeln(S, "_tierOfenMemo"),
            ...T.produkte.flatMap((p) => p.giesser || []),
        ];
        const H = AnazhRealm.giesserGlieder(text, wurzeln, exporte);
        for (const g of H.glieder) glieder.add(g);
        huelle += H.huelle;
        const alle = !Array.isArray(urteil.betroffen) || urteil.rumpfNeu || fehlt;
        const getroffen = alle ? [...glieder] : urteil.betroffen.filter((k) => glieder.has(k));
        // (trifft das Urteil jeden Gießer — kein alter Text, ein neuer Rumpf, der Ofen ohne Text —, hebt es die Epoche: jeder Schlüssel fällt, auch
        // der der Vorlagen, `giesserFassung`; bis hier hob ein Ofen ohne Text nur die Glieder der Liste, und die Vorlagen blieben still gleich)
        const vor = AnazhRealm.gliedFassungTausch(id, alle ? null : urteil.betroffen);
        // `exportiert`: jedes Glied hinter einem Export — der Schlüssel der Zahlen, die eine Instanz aus dem Buch ableitet (ein Leser liest es
        // nur über seinen Namensraum); ein Urteil ohne Liste hob die Epoche, also jeden Schlüssel
        const exportiert = [...new Set([...exporte.values()].flat())].sort();
        return { glieder: [...glieder].sort(), getroffen: alle && !getroffen.length ? ["*"] : getroffen, vor, huelle, exportiert, ...(fehlt ? { fehlt } : {}) }; // prettier-ignore
    }
    // die Glieder eines Gießer-Urteils als Schlüssel-Teil (`ableitungsSchluessel`): die Fassung vor dem Tausch (`vor`) oder jetzt
    static giesserFassungen(id, giesser, vor) {
        return giesser.glieder.map((n) => [n, vor ? giesser.vor(n) : AnazhRealm.gliedFassung(id, n)]);
    }
    _ofenKernFaellt(anfaenge) {
        const hat = (k) => anfaenge.some((a) => String(k).startsWith(a));
        const R = AnazhRealm._ofenRohMemo;
        if (R) for (const k of [...R.keys()]) if (hat(k)) R.delete(k);
        // DER BRUCH FÄLLT MIT SEINEM BUCH (tag 25): ein Guss, der am alten Stand brach (`f.gebrochen`, nie neu bestellt), gilt nach dem
        // Tausch nicht mehr — er bricht am neuen Buch laut neu oder steht. Bis hier blieb er: ein Zug tauschte phyto (der Ofen) vor
        // koerper, der Spieler brach dazwischen („mensch L0: reading '0'“) und die Welt stand nie wieder (_weltOffen bau ≠ 0)
        const B = this._foundry && this._foundry.gebrochen;
        if (B) for (const k of [...B.keys()]) if (hat(k)) B.delete(k);
        // … und mit ihm jede Bestellung des alten Buchs, die noch offen ist (`_ofenBestellt`): sie wird am neuen neu gegeben. Bis hier
        // hielt eine Zusage, deren Auftrag im Tausch verloren ging, den Vorrat der Gattungen für immer (Meister-Welt 5.12. 20:31: 12
        // Tier-Vorlagen offen, im Werk 0 im Flug — `wesen: 10` in `_weltOffen`, 0 Kreaturen)
        const Q = this._ofenBestellt;
        if (Q) for (const k of [...Q.keys()]) if (hat(k)) Q.delete(k);
        const memo = AnazhRealm._tierOfenMemo;
        if (!memo) return;
        const G = AnazhRealm._ofenGefallen || (AnazhRealm._ofenGefallen = new Set());
        for (const [k, v] of [...memo])
            if (hat(k)) {
                memo.delete(k);
                if (v.__ofen) G.add(v);
            }
        this._ofenMemoRaeumen();
    }
    // DIE WELT KOMMT AM ORT NEU AN (`kernTausch`, wenn das Urteil `_kernAenderung` einen Bauer der Welt nennt): ihr Stand wird gesichert, dann
    // geht sie und kommt als dieselbe Welt wieder (`_weltWechsel`, die Tür jedes Welt-Wechsels) — alles, was sie aus dem getauschten
    // Buch ableitet, entsteht aus dem neuen; die Seite, ihre Programme und jedes getauschte Buch bleiben. Ohne worldId bricht er laut
    async _kernWeltAmOrt(id) {
        const w = this.state.worldMeta && this.state.worldMeta.worldId;
        if (!w) throw new Error((/ /.test(id) ? id : "KERN-TAUSCH " + id) + ": die Welt trägt keine worldId — sie kommt nicht am Ort neu an"); // prettier-ignore
        // DER STAND REIST GANZ (fluss17): dieselbe Welt kommt an — was ihr Stand an Bauten trug (`_standBauten`), trägt er danach.
        // Gemerkt je Bau Art und Ort, VOR dem Abschied; geurteilt im ersten ruhigen Takt der neuen Ankunft (`_ankunftUrteil`,
        // `_weltStandTakt`) — ein Verlust ist ein Bruch beim Namen. Das Feld entsteht nach dem Abschied (er nimmt jedes Feld am Wirt).
        // DIE ÜBERHOLTE ANKUNFT (A2b, OMEN 11.12.: drei Macher tauschen an einer Tür, die Ankunft „planet“ kam 40 s in die von
        // speicher-laden und maß Leute 0 → 3 statt der Welt davor): ist eine Ankunft noch offen, trägt die neue ihr Soll weiter —
        // Bauten und Leute der Welt VOR beiden (Gray & Reuter 1993: eine abgebrochene Transaktion hinterlässt den Zustand davor)
        const offen = this._ankunftSoll && this._ankunftSoll.leute ? this._ankunftSoll : null;
        const soll = offen ? offen.soll : this._standBauten().map((e) => AnazhRealm._standBauWort(e));
        // DIE LEUTE REISEN MIT (A2b): die Siedlungen, deren Leute lebten, und die Gesehenen — die Ankunft endet erst, wenn sie
        // wieder leben (`ankunftLeuteSchuld` hält `_bewohnerBlickOffen` und damit den ruhigen Takt offen), das Urteil misst sie
        const orte = [];
        for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : [])
            if (S.lebt) orte.push({ key: S.key, ox: S.ox, oz: S.oz });
        const leute = offen ? offen.leute : { orte, vorher: this._bewohnerGesehen() };
        const zuletzt = offen ? { id: offen.id, ueberholt: id } : this._ankunftZuletzt || null;
        const t0 = performance.now();
        this.saveState();
        await this._weltWechsel(w, id);
        // (der Abschied nimmt jedes Feld am Wirt: das letzte Urteil reist mit, die Folge liest es)
        if (zuletzt) this._ankunftZuletzt = zuletzt;
        this._ankunftSoll = { id, soll, leute, t0 };
        return w;
    }
    // die Schuld der Leute der laufenden Ankunft am Ort (0 ohne sie)
    _ankunftLeuteSchuld() {
        const A = this._ankunftSoll;
        const p = this.state.playerMesh && this.state.playerMesh.position;
        if (!A || !A.leute || !A.leute.orte.length || !p) return 0;
        return AnazhRealm.ankunftLeuteSchuld(
            A.leute.orte,
            this._bewohnerSiedlungen,
            p.x,
            p.z,
            AnazhRealm.AUTO_SETTLEMENT.nearM,
            (s) => !s.plan || this._bewohnerPlanImBlick(s) // (ohne Plan ist sie nicht ganz registriert: sie schuldet)
        );
    }
    // Art und Ort eines Baus des Stands (auf den Dezimeter: die Kennung wechselt mit jedem Laden, der Ort nie)
    static _standBauWort(e) {
        return `${e.type} an ${Math.round(e.position.x * 10) / 10}/${Math.round(e.position.z * 10) / 10}`;
    }
    // DAS URTEIL DER ANKUNFT AM ORT (`_kernWeltAmOrt`): jeder Bau, den der Stand vor ihr trug und jetzt nicht mehr trägt, ist ein
    // Bruch beim Namen (Art, Ort) — gerufen im ersten ruhigen Takt nach ihr (`_weltStandTakt`), einmal je Ankunft.
    _ankunftUrteil() {
        const A = this._ankunftSoll;
        if (!A) return 0;
        const schuld = this._ankunftLeuteSchuld();
        this._ankunftSoll = null;
        if (A.leute) {
            const nachher = this._bewohnerGesehen();
            this._ankunftZuletzt = {
                id: A.id,
                s: Math.round(performance.now() - A.t0) / 1000,
                leute: [A.leute.vorher, nachher],
            };
            const grund = AnazhRealm.ankunftLeuteHaelt(A.leute.vorher, nachher, schuld);
            if (grund)
                this._bruchMelden(`LEUTE: die Ankunft am Ort (${A.id}) — ${grund} (studio-bruecke _kernWeltAmOrt)`);
        }
        const ist = new Map();
        for (const e of this._standBauten()) {
            const k = AnazhRealm._standBauWort(e);
            ist.set(k, (ist.get(k) | 0) + 1);
        }
        let n = 0;
        for (const k of A.soll) {
            const da = ist.get(k) | 0;
            if (da > 0) ist.set(k, da - 1);
            else if (++n)
                this._bruchMelden(
                    `STAND: die Ankunft am Ort (${A.id}) kostete den Stand „${k.replace(" an ", '" an ')} — ${A.soll.length} Bauten trug er davor`
                );
        }
        return n;
    }
    // DER LEIB DES SPIELERS ENTSTEHT NEU (`kernTausch`): seine Vorlagen bestellt der Faden neu (`_ofenSpielerVorlagen`), der Loop
    // gießt ihn, sobald sie im Memo liegen — derselbe Weg wie beim Boot (`_deferredAvatarSoul` → `applyPlayerSoul`)
    // … NUR, WENN SEINE GESTALT ANDERS IST (umbau2 9.12., `ableitungsSchluessel`): der Schlüssel seiner Vorlagen trägt ihre Eingänge (die
    // Dials und Farben, `_ofenSpielerVorlagen` `eingang`) und die Fassung jedes Glieds, aus dem ein Gießer gießt (`urteil.giesser`) —
    // bleibt er, steht der Leib, und jeder Schritt liest die neue Funktion. Ohne Urteil (der Heil-Pfad) gießt er neu, laut in der Antwort
    _spielerLeibNeu(id = "koerper", urteil = null) {
        const st = this.state;
        if (!st.playerMesh || !st.player) return "kein Spieler";
        const soul = st.player.soul && this.playerSoulDefs[st.player.soul] ? st.player.soul : "human";
        const g = urteil && urteil.giesser;
        const u = st.playerMesh.userData || {};
        const kc = window.__koerperCore;
        // (die Eingänge, aus denen er gegossen steht, trägt sein Leib: die Dials am Rig, `_morphDials`, und der Ton seiner Haut, `hautTon`
        // — die Paletten selbst sind Glieder der Gießer, `SKIN_TONES` · `HAIR_COLORS` im Bäcker)
        const vor = u.rig && u.rig._morphDials ? { dials: u.rig._morphDials, skin: u.hautTon } : null;
        if (g && vor && soul === "human" && !st._deferredAvatarSoul && kc && kc.START_PARAMS) {
            const bmD = this._koerperStudioDials();
            const jetzt = {
                dials: Object.assign({}, kc.START_PARAMS, bmD || {}),
                skin: this._menschGussFarben(bmD).skin,
            };
            const S = (e, alt) => AnazhRealm.ableitungsSchluessel(e, AnazhRealm.giesserFassungen(id, g, alt));
            if (S(vor, true) === S(jetzt, false)) return "Gestalt gleich (der Leib steht)";
        }
        this._spielerVorlagen = null;
        st._deferredAvatarSoul = soul;
        return g
            ? `Gestalt neu (${g.getroffen.slice(0, 4).join(", ") || "Eingang"})`
            : "neu gegossen (ohne Gießer-Urteil)";
    }
    // DIE TIERE KEHREN AUS DEM NEUEN BUCH WIEDER (`KERN_TAUSCH` tetrapoda · leben, `WELT_FAEDEN`; takt 3): jedes Wesen der Welt geht als
    // sein Glied im Stand (`_wesenImStand` → `_serializeCreature`: Art, Ort, Erbe, Alter, Bindung, Auftrag) in den Stash, sein Leib
    // fällt (`_bootDeferCreatures` → `clearCreatures`; der Bestand bleibt, er ist die Welt), und die Wiederkehr gießt jedes nach dem
    // neuen Buch — dieselbe Wiederkehr wie nach dem Laden (`_tickBootPhase3`: nach dem Bild, Gattung für Gattung, sobald ihr Vorrat am
    // neuen Ofen steht). Boden, Orte, Leute und Häuser bleiben stehen; bis hier kam dafür die ganze Welt am Ort neu an
    // (`_kernWeltAmOrt`). → „n Tiere (m im Schirm)“
    // EIN TIER STEHT, WO SEINE GESTALT STEHT (umbau3 9.12., Schlange A3; DENKWEISE Satz 8): ein Tier ist eine Funktion aus Saat, Ort und Uhr
    // plus seiner Geschichte — was es hält, ist Gedächtnis, und sein Schlüssel trägt jede Eingabe (`ableitungsSchluessel`): die Eingänge
    // seines Gusses (`tierLeibEingang`: Seele, Guss-Dials, die Stufe des Alters) und die Fassung jedes Glieds, aus dem ein Gießer gießt
    // (`urteil.giesser`). Bleibt der Schlüssel, steht der Leib an seinem Ort, mit Auftrag, Wunde, Bindung und Phase des Gangs, und leitet
    // seine Zahlen am Ort aus dem neuen Buch ab (`_tierAbleitungNeu`: Größe, Leben, Temperament, Streifgebiet, Auge, Raum; der Satz der
    // Fernen trägt die Posen seines Gusses, bis die Gestalt neu gießt). Ein Tier des Bestands, dessen Stufe des Alters das neue Buch anders
    // nennt, trägt seine Stufe, bis er außer Blick ist — dann gießt die Zeichnung ihn (`_bestandVerkoerpern`). Bis hier kehrte jedes Tier mit jedem
    // Tausch aus dem Stand wieder — auch für eine Zahl des Gangs. Ohne Gießer-Urteil (der Heil-Pfad, ein Faden des Stamms) wie bisher.
    _tiereNeu(id = null, urteil = null) {
        const st = this.state;
        const g = urteil && urteil.giesser;
        const leiber = st.creatures.filter((c) => c && c.userData && c.userData.kind === "creature");
        let anders = leiber.length;
        if (g) {
            const S_ = (e, vor) => AnazhRealm.ableitungsSchluessel(e, AnazhRealm.giesserFassungen(id, g, vor));
            const zahlen = (vor) => AnazhRealm.ableitungsSchluessel({}, g.exportiert.map((n) => [n, vor ? g.vor(n) : AnazhRealm.gliedFassung(id, n)])); // prettier-ignore
            if (zahlen(true) === zahlen(false))
                return `${leiber.length} Tiere stehen — kein Glied, das ein Tier liest, ist anders`;
            anders = leiber.filter((c) => {
                const E = AnazhRealm.tierLeibEingang(c.userData);
                return S_(E, true) !== S_(E, false);
            }).length;
            if (!anders) {
                // (wessen Stufe des Alters das neue Buch anders nennt, trägt seine, bis er außer Blick ist — dann gießt die Zeichnung ihn
                // neu, `_bestandVerkoerpern`, dasselbe Gesetz wie das Wachsen; die Wesen, die noch aus dem Stand kommen, gießt das neue Buch)
                this._jungArtMemo = null; // (die Art je Gattung, aus der die Stufe des Alters folgt, liest das neue Buch)
                let [schirm, stufe] = [0, 0];
                for (const c of leiber) {
                    this._tierAbleitungNeu(c);
                    if (this._schirmTraegt(c.position)) schirm++;
                    const t = c.userData._bestand;
                    const j = t ? this._jungGuss(t) : null;
                    if (t && (j ? j.alter : null) !== (c.userData._jungStufe ?? null)) stufe++;
                }
                return `${leiber.length} Tiere stehen (${schirm} im Schirm), 0 neu gebaut (Schlüssel anders: 0), am Ort neu abgeleitet${stufe ? ` · ${stufe} wechseln die Stufe des Alters außer Blick` : ""}`; // prettier-ignore
            }
        }
        const da = this._wesenImStand();
        const schirm = da.filter((c) => c && c.userData && c.position && this._schirmTraegt(c.position)).length;
        const snaps = da.map((c) => (c.userData ? this._serializeCreature(c) : c));
        st.creatureEmotions = this._etikettenImStand().slice();
        st._pendingCreatureSnapshots = snaps.length ? snaps : null;
        this._bootDeferCreatures(0);
        // DER NERV (umbau1 `tauschBautNeuBruch`, hier am Ort der Tiere): gebaut ohne geänderten Schlüssel ist die Klasse „ein Tausch baut alle neu“
        const nerv = AnazhRealm.tauschBautNeuBruch(`KERN-TAUSCH ${id || "?"} → die Tiere`, g ? anders : leiber.length, leiber.length, "_tiereNeu"); // prettier-ignore
        if (nerv) this._bruchMelden(nerv);
        return `${snaps.length} Tiere kehren wieder (${schirm} im Schirm; Schlüssel anders: ${g ? anders : "ohne Gießer-Urteil"})`; // prettier-ignore
    }
    // DIE WAGEN DER ORTE STEHEN NEU (`KERN_TAUSCH.vehicle`, takt 3): jeder Ort mit Verkehr gibt seine Wagen ab (`_verkehrFort`) und legt
    // ihn aus seiner Liste neu an (`_verkehrAnlegen`: der Wagen seiner Epoche aus `wagenFuer`, sein Platz an der Wende) — die Fahrer,
    // die Leute, die Häuser und der Plan bleiben. → „n Wagen an k Orten (m im Schirm)“
    _verkehrWagenNeu() {
        let [orte, wagen, schirm] = [0, 0, 0];
        for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : []) {
            if (!S.verkehr || !S.liste) continue;
            this._verkehrFort(S);
            const VK = this._verkehrAnlegen(S);
            orte++;
            for (const W of (VK && VK.wagen) || []) {
                wagen++;
                if (W.entry && this._schirmTraegt(W.entry.position)) schirm++;
            }
        }
        return `${wagen} Wagen an ${orte} Orten (${schirm} im Schirm)`;
    }
    // DER BODEN LEITET SICH AM ORT NEU AB (`KERN_TAUSCH.gelaende`, takt 4; Gebot 7 „die Welt ist eine FUNKTION, kein Sack“): was
    // die Welt aus dem Gelände-Buch ERZEUGT, entsteht aus dem neuen — und nur das. Die Gedächtnisse des Bodens fallen (die Lagen
    // der Saat `gelaende.*`, das Erbgut, der Erdbau, das Gedächtnis des Fern-Fadens); der Voxel-Faden trägt den neuen Text schon
    // (`_gesetzFaedenTausch`, sein Stempel der Platte mit), der Stand reist ihm neu (`_voxelWorkerSyncWorldgenState`: Caches leer,
    // jeder Auftrag im Flug verfällt); jeder stehende Chunk steht im Neubau-Satz, der Takt baut ihn nach dem EINEN Rang ein
    // (`_tickDirtyVoxelChunks`: die Zeit bis Bedarf — der Blick zuerst, in Scheiben `DIRTY_IM_FLUG`), das alte Netz steht bis zum
    // Tausch des neuen (kein Loch, die Welt bleibt begehbar: die Kollision liest das Feld sofort); der Fern-Ring bestellt sich
    // neu (nah zuerst). Die Hydrosphäre entsteht mit dem Boden neu (`_hydroFolgtBoden`, sie liest die Fläche): ihre Regionen
    // kommen aus dem Faden, die alten stehen bis dahin, dann baut `_buildHydrosphereMeshes`
    // Wasser und Chunks nach. Leute, Wagen, Bauten, Tiere, Orte und ihre Pläne bleiben stehen (der Erdbau der Orte ist Stand, nie
    // Ableitung). Bis hier kam für jede Änderung des Buchs die GANZE Welt am Ort neu an (`_kernWeltAmOrt`; Folge 6.12. 07:11:
    // 181 s ohne Ankunft, die Welt lud frisch — mit ihr fiel jeder ungelandete Tausch der anderen Macher).
    // Band: Nielsen 1993 (Usability Engineering, Kap. 5) — 1 s hält den Fluss, 10 s die Aufmerksamkeit; webpack HMR — nur die
    // Abhängigen des geänderten Moduls entstehen neu. → „n Chunks neu (m im Schirm) · Ferne neu · Hydro …“
    async _bodenNeu(id, urteil = null) {
        const st = this.state;
        let t0 = performance.now();
        const M = this._saatGedaechtnis;
        if (M) for (const k of [...M.je.keys()]) if (k.startsWith("gelaende.")) M.je.delete(k);
        this._erbgutCache = null;
        this._erdbauGemerkt = false;
        this._fernMemoGen = (this._fernMemoGen | 0) + 1;
        // DAS JAHR DES BODENS AUS DEM NEUEN BUCH (schnee1): die Schneegrenze, die Tafel des Tritts und der Pegel sind Gedächtnisse des
        // Buchs (`schneeVersatz`, `schneeTafel`, `pegelSchmelze` über `temperaturFeld`) — ihr Schlüssel trägt Tag, Feld und Meer, nie das
        // Buch: bis hier trug die Welt nach dem Tausch den Versatz des alten (der Gipfel der Luft 0,375 → 0,329 stand im Bild erst mit
        // der nächsten Phase). Sie fallen, der Faden bekommt mit dem Stand (`_voxelWorkerSyncWorldgenState`) die des neuen.
        this._schneeStand = this._schneeTafelStand = this._pegelStand = null;
        this._pegelTafelGilt = undefined;
        // (A134) DIE HYDROSPHÄRE IST EINE FUNKTION DES BODENS: der Faden ruft `hydrosphaere(L, H, boden, origin)` mit der Fläche als
        // Parameter (voxel-worker `voxelGitterY`) — kein lexikalisches Urteil sieht, dass eine geänderte Höhe sie trifft. Bis hier stand
        // sie, wenn die Änderung `HYDRO_EINGANG` nicht nannte (platz4 :4851, Akt 9886/9899: die Höhe bei −161/−135 fiel 79,2 → 78,74,
        // der See bei −170/−140 fehlte, Boden 75,05 unter Pegel 76,8 trocken, `_moosGewichtAt` 1 → 0 an 4 Orten). Ihr Schlüssel trägt das
        // Buch: leitet der Boden neu ab, leitet sie neu ab (Satz 8), die Liste fällt
        const hydro = AnazhRealm._hydroFolgtBoden(urteil);
        // die neue Welt der Regionen VOR dem Stand (wie `_worldgenComputeAndBuildHydrosphere`): der Faden liest `hydroWelt` aus dem
        // Stand (gelaende-chunks `snap.hydroWelt`) und die Bestellung reist dahinter an demselben Port (HTML Web Messaging: die
        // Nachrichten eines Ports in Reihe) — kam sie danach, rechnete er die neue Bestellung unter der alten Welt, und die Neu-Wahl
        // des Orts wartete auf Wasser, das nie kam (OMEN :4851: der Faden ort hing nach dem Tausch 218 s hinter 1 Auftrag, Fund b36fccf80a)
        const altHydro = hydro === "neu" ? [...(this._hydroBestellt || new Map()).entries()].map(([k, e]) => [k, e.origin]) : null; // prettier-ignore
        if (altHydro) {
            this._hydroWelt = (this._hydroWelt | 0) + 1;
            this._hydroBestellt = new Map();
        }
        // die Gedächtnisse des neuen Buchs, die der Stand des Fadens trägt (`_voxelWorkerSnapshotState`), je in einer eigenen Scheibe
        // (:4496 platz8 14.12.: Faden 216 ms in EINER Aufgabe; RAIL 50 ms, Google 2015) — der Stand liest sie danach gemerkt
        const scheiben = [];
        for (const [n, f] of [
            ["Erbgut", () => this._erbgut()],
            ["Ränder", () => this._ortRaender()],
            ["Pegel", () => this._pegelGilt()],
        ]) {
            // prettier-ignore
            const a = performance.now();
            f();
            const b = performance.now();
            scheiben.push(`${n} ${Math.round(b - a)}`);
            await new Promise((r) => setTimeout(r, 0));
            t0 += performance.now() - b; // die Zeit des Atems zählt nicht als Arbeit
        }
        const tStand = performance.now();
        this._voxelWorkerSyncWorldgenState();
        scheiben.push(`Stand ${Math.round(performance.now() - tStand)}`);
        // der Faden und der Stoff sind je eine Aufgabe (B20, OMEN :4851: zusammen 120 ms = Faden 78 + Stoff 41 in EINER Aufgabe über
        // dem Band von RAIL 50 ms): das Bild atmet dazwischen — der Stand dazwischen ist der alte Boden, die Kollision liest das Feld
        const tSync0 = performance.now();
        await new Promise((r) => setTimeout(r, 0));
        const tSync = performance.now();
        t0 += tSync - tSync0; // die Zeit des Atems zählt nicht als Arbeit
        const vc = st.voxelChunks || new Map();
        const D = st.dirtyVoxelChunks || (st.dirtyVoxelChunks = new Set());
        const G = st.grassDirtyChunks || (st.grassDirtyChunks = new Set());
        const { span, ringRadius } = this._voxelChunkConfig();
        // DIE REISE TAUSCHT DEN ORT (A162; Satz 8: nach dem Sprung steht die Welt, wie sie dort kalt geladen stünde): bis hier blieb
        // jedes Netz der verlassenen Adresse gezeichnet, bis die Heimat kam (OMEN :4851, Vulkan: 5,97 s) und der Neubau-Takt sie
        // zu dritt in der Reihe des Satzes ersetzte — die Kachel unter den Füßen fehlte nach 15 s. Jetzt fällt jedes Netz des alten
        // Orts im Tausch, der Fern-Ring deckt das Loch (seine Maske trägt die Zahl der Chunks), und der Strom baut wie beim Laden:
        // die Zelle des Spielers zuerst, dann der Blick, dann der Rest (`_tickVoxelChunkStreaming`)
        const reise = id === "reise";
        let schirm = 0;
        for (const k of vc.keys()) {
            if (!reise) G.add(k);
            const [cx, cz] = k.split(",").map(Number);
            if (this._schirmTraegt({ x: (cx + 0.5) * span, z: (cz + 0.5) * span })) schirm++;
        }
        const altChunks = vc.size;
        if (reise) {
            for (const k of [...vc.keys()]) this._disposeVoxelChunk(k);
            this._bodenAltNetze = vc.size; // der Zeuge der Reise (`reiseOrtGedaechtnisBruch`, netz-portal.js): 0
            D.clear();
            G.clear();
            this._weltRegt(true);
        }
        if (hydro === "neu") {
            // die Regionen, die die Welt trägt, kommen neu — Heimat zuerst; die alten stehen, bis `_hydroAn` sie ersetzt. Auf der
            // Reise gehören die Kacheln dem verlassenen Ort: sie fallen (Haupt und Faden), die unter dem Ring des Spielers gehen VOR
            // der Heimat in die Reihe des Fadens (eine Reihe, HTML Web Messaging) — bis hier standen alle alten vor ihr (9 Kacheln)
            if (reise) {
                const T = st.hydroTiles;
                if (T && T.size) {
                    const weg = [...T.keys()];
                    T.clear();
                    this._hydroGeht(weg);
                }
                const p = st.playerMesh && st.playerMesh.position;
                if (p) this._ensureHydroTilesAround(p.x, p.z, (ringRadius + 0.5) * span + 64);
            }
            const heim = this._hydroBestellen("heim", null);
            if (!reise) for (const [k, o] of altHydro) if (k !== "heim") this._hydroBestellen(k, o);
            // `hydroDa` endet das Warten der Ankunft (`bodenNeubauOffen`) auch ohne Hydrosphäre — der Bruch nennt sich dann selbst
            const da = () => { const L = this._bodenNeuLauf; if (L && L.kern === id && !L.hydroDa) L.hydroDa = Date.now(); }; // prettier-ignore
            heim.then((h) => {
                da();
                if (!h) return;
                if (!reise) return this._buildHydrosphereMeshes(); // sie legt jeden stehenden Chunk in den Neubau-Satz
                // die Heimat (Region 0,0 um den Ursprung) trägt auf der Reise nur die Chunks, die sie samt Polster berühren — der
                // Vulkan bei −6 795 | 3 872 baute bis hier alle 81 ein zweites Mal
                const R = AnazhRealm.HYDROSPHERE.regionSize / 2 + 64 + span;
                let n = 0;
                for (const k of st.voxelChunks.keys()) {
                    const [cx, cz] = k.split(",").map(Number);
                    if (Math.abs((cx + 0.5) * span) <= R && Math.abs((cz + 0.5) * span) <= R) {
                        D.add(k);
                        n++;
                    }
                }
                if (n) this._weltRegt(true);
            }).catch((e) => (da(), this._stoffBruch("die Hydrosphäre nach dem Boden-Tausch", e))); // prettier-ignore
        } else {
            for (const k of vc.keys()) D.add(k);
            this._weltRegt(true);
        }
        const tHydro = performance.now();
        if (st.fernRing) this._fernRingNeuBestellen(st.fernRing);
        const tFern = performance.now();
        // das Programm des Bodens las das alte Buch beim Bau (`_bodenStoffNeu`): es entsteht neu, jedes Netz trägt es
        const stoff = this._bodenStoffNeu();
        const t1 = performance.now();
        this._bodenNeuLauf = { kern: id, seit: Date.now(), chunks: [...vc.keys()], schirm, hydro, stoff };
        // die Zeit je Glied der Kette (RAIL: eine Aufgabe ≤ 50 ms) — der Nerv `tauschBildLang` nennt die Summe, diese Zeile das Glied
        const je = [["Faden", tSync - t0], ["Hydro", tHydro - tSync], ["Ferne", tFern - tHydro], ["Stoff", t1 - tFern]].map(([n, ms]) => `${n} ${Math.round(ms)}`).join(" · "); // prettier-ignore
        return `${reise ? `${altChunks} Chunks des alten Orts gefallen` : `${vc.size} Chunks neu`} (${schirm} im Schirm) · Stoff neu an ${stoff} Netzen · Ferne neu · Hydro ${hydro} · ${Math.round(t1 - t0)} ms (${je}; Faden in Scheiben ${scheiben.join(" · ")})`; // prettier-ignore
    }
    // DER LESER DER PFLANZEN (A16b, KERN_TAUSCH.phyto): bis hier kam beim Tausch von phyto die ganze Welt am Ort neu an
    // (`_kernWeltAmOrt`, OMEN :4851: ein Bild 5174 ms). Phyto trägt nur Wald, Streu, Wiese und Karten — sie leiten sich neu ab, in
    // Scheiben über die Bilder, der Schirm zuerst: der Bestand des Walds fällt (`_forestDartMemo`, der Faden plant neu), jeder
    // gesäte Chunk sät neu in der Saat des Takts (nah zuerst) und sein alter Wurf weicht erst, wenn der neue pflanzt (kein Loch);
    // die Streu baut Region um Region im Faden neu (`_tickPflanzenNeu`), die Wiese baut neu, die Karten folgen ihrer Fassung
    // (`_karteGesetzFolgt`). RAIL (Google 2015): eine Aufgabe ≤ 50 ms; React Scheduler 2019: frameYieldMs 5 (die Frist je Bild).
    async _pflanzenNeu(id) {
        const st = this.state;
        const ankunftVor = this._ankunftSoll || null;
        let t0 = performance.now();
        this._forestDartMemo = null; // der nächste `_forestDartStand` zählt die Generation → der Faden des Walds plant neu
        this._forestExtraCache = null;
        const { span } = this._voxelChunkConfig();
        const P = st.voxelPopulatedChunks || new Set();
        const halt = st.worldMeta && st.worldMeta.feldStand; // ein gehaltenes Feld steht (wie `_saatGeht`)
        const W = new Map();
        for (const e of st.architectures || []) {
            if (!e || e._ausGesetz !== true || e.feldWurf !== true || !e.position) continue;
            const k = Math.floor(e.position.x / span) + "," + Math.floor(e.position.z / span);
            if (!P.has(k) || (halt && halt.has && halt.has(k))) continue;
            (W.get(k) || W.set(k, []).get(k)).push(e);
        }
        const tSammel0 = performance.now();
        await new Promise((r) => setTimeout(r, 0));
        const tSammel = performance.now();
        t0 += tSammel - tSammel0; // die Zeit des Atems zählt nicht als Arbeit
        const S = this._saatOffen || (this._saatOffen = new Map());
        const neu = new Set();
        let schirm = 0;
        for (const k of P) {
            if (halt && halt.has && halt.has(k)) continue;
            const [cx, cz] = k.split(",").map(Number);
            S.set(k, { cx, cz, i: 0 }); // auch ein halb gesäter Chunk beginnt neu: seine wartenden Würfe fallen unten
            if (this._waldPflanzWarten) this._waldPflanzWarten.delete(k); // er pflanzt aus der Saat, nie zweimal
            neu.add(k);
            if (this._schirmTraegt({ x: (cx + 0.5) * span, z: (cz + 0.5) * span })) schirm++;
        }
        const pend = st.pendingVegSpawns;
        if (pend && pend.length) {
            // die wartenden Würfe der Chunks, die neu säen, fallen (wie `_saatGeht`): ihre Saat wirft sie neu
            let j = 0;
            for (const t of pend) if (!(t && t.position && neu.has(Math.floor(t.position.x / span) + "," + Math.floor(t.position.z / span)))) pend[j++] = t; // prettier-ignore
            pend.length = j;
        }
        this._waldWeicht = W; // `_forestPlantChunk` reicht den alten Wurf eines Chunks in `_waldWeichtGang`, wenn der neue pflanzt
        const tWald = performance.now();
        const R = st.scatterRegions;
        this._streuNeuOffen = new Set(R ? R.keys() : []);
        const G = st.grassDirtyChunks || (st.grassDirtyChunks = new Set());
        for (const k of (st.voxelChunks || new Map()).keys()) G.add(k);
        const t1 = performance.now();
        this._pflanzenNeuLauf = { kern: id, seit: Date.now(), chunks: W.size, schirm, streu: this._streuNeuOffen.size };
        const je = [
            ["Sammeln", tSammel0 - t0 + (tSammel - tSammel0)],
            ["Wald", tWald - tSammel],
            ["Streu", t1 - tWald],
        ];
        const nerv = AnazhRealm.pflanzenTauschBruch({
            ankunft: (this._ankunftSoll || null) !== ankunftVor,
            ms: Math.max(...je.map(([, ms]) => ms)),
        });
        if (nerv) this._bruchMelden(`KERN-TAUSCH ${id}: ${nerv}`);
        if (!AnazhRealm.__pflanzenTauschGeprueft)
            for (const f of AnazhRealm._pflanzenTauschSelbsttest((AnazhRealm.__pflanzenTauschGeprueft = true)))
                this._bruchMelden(f);
        const zeile = je.map(([n, ms]) => `${n} ${Math.round(ms)}`).join(" · ");
        return `${neu.size} Chunks säen neu (${schirm} im Schirm) · ${this._streuNeuOffen.size} Streu-Regionen neu · Wiese neu · Karten folgen der Fassung · ${Math.round(t1 - t0)} ms (${zeile})`; // prettier-ignore
    }
    // DER LESER DES MOOSES AM AUGE (A2b, `WELT_FAEDEN` r._moosNah …): bis hier kam beim Tausch von stamm/vegetation-wiese.js die
    // ganze Welt am Ort neu an (`_kernWeltAmOrt` → `_weltAbschied` nahm jedes Feld am Wirt; OMEN :4851 14.12. 21:35: Gesehene Leute
    // 16 → 5). Das Moos am Auge ist ein GEDÄCHTNIS des Gelände-Kerns (Schlüssel `kern`): es fällt mit Gruppe, Sorten und Stoff, der
    // nächste `_tickMoosNah` legt es nach dem Gesetz von jetzt in Scheiben an — was andere Bücher halten, bleibt stehen.
    // Band: Erlang/OTP code_change (Armstrong 2003): je Modul höchstens 2 Fassungen, es wechseln nur die Prozesse des Moduls, 0 andere
    _moosNeu() {
        const t0 = performance.now();
        const MN = this._moosNah;
        const gruppe = MN && MN.gruppe;
        if (gruppe && typeof this._moosNahAus === "function") this._moosNahAus();
        else if (gruppe) gruppe.removeFromParent();
        const S = this._moosTriebSorten || [];
        const stoffe = new Set(this._moosTriebStoff ? [this._moosTriebStoff] : []);
        for (const s of S) {
            if (s && s.geo) s.geo.dispose();
            if (s && s.mat) stoffe.add(s.mat);
        }
        for (const m of stoffe) if (m && typeof m.dispose === "function") m.dispose();
        const kacheln = MN && MN.kacheln ? MN.kacheln.size : 0;
        this._moosNah = null;
        this._moosTriebSorten = null;
        this._moosTriebStoff = null;
        this._moosPolsterMs = 0;
        const ms = performance.now() - t0;
        const nerv = AnazhRealm.moosTauschBruch({ haengt: !!(gruppe && gruppe.parent), ms });
        if (nerv) this._bruchMelden(`STAMM-TAUSCH: ${nerv}`);
        if (!AnazhRealm.__moosTauschGeprueft)
            for (const f of AnazhRealm._moosTauschSelbsttest((AnazhRealm.__moosTauschGeprueft = true)))
                this._bruchMelden(f);
        return `Moos am Auge neu (${S.length} Sorten, ${stoffe.size} Stoff, ${kacheln} Kacheln frei) · ${ms.toFixed(1)} ms`;
    }
    // DER LESER DES PLANETEN (werkzeug1 B20, KERN_TAUSCH.planet): bis hier kam beim Tausch von planet-core die ganze Welt am Ort neu
    // an (`_kernWeltAmOrt`, Bild-Halt 31 078 ms an :4496) — und trug danach doch das Lager der Ankunft, weil jedes Gedächtnis des
    // Planeten nur den Samen im Schlüssel trug, nie das Buch. Jetzt fällt genau dieses Gedächtnis: der Plan je Samen im Faden
    // (voxel-worker `planetPlaene`, mit `kern-neu`), Anker und Bucht je Samen am Wirt, die Frage der Sonne (der alte Anker steht, bis
    // der neue ankommt); die Lage fragt der Leser `reiseLage` (`_fassungTausch`, vor diesem Leser) — ändert sich das Lager, baut ER
    // den Boden einmal neu, sonst steht jeder Chunk. Band: Mokhov, Mitchell, Peyton Jones 2018 (Build Systems à la carte: höchstens
    // ein Lauf je geänderter Eingabe, keiner ohne); RAIL (Google 2015): eine Aufgabe ≤ 50 ms.
    async _planetNeu(id, urteil = null) {
        const ankunftVor = this._ankunftSoll || null;
        const bodenVor = this._bodenNeuLauf || null;
        const anker = (this._planetAnkerJe ? this._planetAnkerJe.size : 0) + (this._planetBuchtJe ? this._planetBuchtJe.size : 0); // prettier-ignore
        if (this._planetAnkerJe) this._planetAnkerJe.clear();
        if (this._planetBuchtJe) this._planetBuchtJe.clear();
        this._sonnenAnkerFrage = null;
        this._sonnenAnkerFragen();
        const lauf = this._reiseLageLauf || null;
        if (lauf) await lauf;
        const nerv = AnazhRealm.planetTauschBruch({
            ankunft: (this._ankunftSoll || null) !== ankunftVor,
            boden: (this._bodenNeuLauf || null) !== bodenVor ? 1 : 0,
        });
        if (nerv) this._bruchMelden(`KERN-TAUSCH ${id}: ${nerv}`);
        if (!AnazhRealm.__planetTauschGeprueft)
            for (const f of AnazhRealm._planetTauschSelbsttest((AnazhRealm.__planetTauschGeprueft = true)))
                this._bruchMelden(f);
        const lage = lauf ? this._reiseLageStand || "Lage ohne Antwort" : "Lage ohne Leser (die Welt fragte sie nie)";
        return `Gedächtnis ${anker} fällt · Sonne fragt neu · ${lage}`;
    }
    // DER LESER DER PALETTE (B19, GEMERKT_LESER.BODEN_FARBE): die Palette ist NUR Farbe — gebacken in die Farben der Chunks (der
    // Werker, `attachFieldColors` aus `state.bodenPalette`), die Ferne und den Stein-Stoff (`FELS_STOFF` liest das Gedächtnis selbst).
    // Bis hier lief der ganze Boden-Leser `_bodenNeu`: Saat-Lagen `gelaende.*`, Erdbau, Erbgut, Gras, Dichte und ein neues Programm
    // des Bodens (Stoff-Kompilat, längstes Bild 4 168 ms) — Bauten auf dem Grat standen danach anders oder nicht mehr. Jetzt geht
    // ein Delta an den Werker, der Gitter-Speicher (er trägt die alten Farben) fällt, die Chunks gehen in den Neubau-Satz, den der
    // Takt in Scheiben schneidet, der Blick zuerst. RAIL (Google 2015): ein Bild ≤ 50 ms; Nielsen 1993: Antwort ≤ 10 s.
    _bodenFarbeNeu(id) {
        const st = this.state;
        const t0 = performance.now();
        const M = this._saatGedaechtnis;
        const vor = { saat: M ? M.je.size : 0, erdbau: !!this._erdbauGemerkt, gras: st.grassDirtyChunks ? st.grassDirtyChunks.size : 0 }; // prettier-ignore
        this._voxelZustandPost({ type: "state-update", delta: { bodenPalette: AnazhRealm.BODEN_FARBE } });
        const mc = st.voxelMeshCache;
        if (mc) {
            for (const v of mc.values()) this._bodenFrei(v);
            mc.clear();
        }
        const vc = st.voxelChunks || new Map();
        const D = st.dirtyVoxelChunks || (st.dirtyVoxelChunks = new Set());
        for (const k of vc.keys()) D.add(k);
        this._weltRegt(true);
        this._fernMemoGen = (this._fernMemoGen | 0) + 1;
        if (st.fernRing) this._fernRingNeuBestellen(st.fernRing);
        const nach = { saat: M ? M.je.size : 0, erdbau: !!this._erdbauGemerkt, gras: st.grassDirtyChunks ? st.grassDirtyChunks.size : 0 }; // prettier-ignore
        const riss = AnazhRealm.bodenFarbeTauschHaelt(vor, nach);
        if (riss) this._bruchMelden(`NERV bodenFarbeTauschHaelt · ${riss} · Schwelle 0 · Täter: stamm/studio-bruecke.js _bodenFarbeNeu`); // prettier-ignore
        this._bodenNeuLauf = {
            kern: id,
            seit: Date.now(),
            chunks: [...vc.keys()],
            schirm: 0,
            hydro: "steht",
            stoff: 0,
        };
        return `${vc.size} Chunks neu gefärbt (Takt in Scheiben, Blick zuerst) · Ferne neu · Saat, Erdbau, Gras, Stoff stehen · ${Math.round(performance.now() - t0)} ms`; // prettier-ignore
    }
    // DER NERV DES PALETTEN-TAUSCHS (rein, O(1)): die Palette ist Farbe — die Saat-Lagen, der Erdbau und das Gras (aus ihnen stehen
    // Bauten und Wuchs) sind vor und nach ihrem Leser dieselben. null oder der Riss mit Feld, vorher → jetzt
    static bodenFarbeTauschHaelt(vor, nach) {
        for (const k of ["saat", "erdbau", "gras"]) if (vor[k] !== nach[k]) return `${k} ${vor[k]} → ${nach[k]}`;
        return null;
    }
    // WIE WEIT DER BODEN NACH SEINEM TAUSCH STEHT (`_bodenNeu`; der Leser der Folge und jedes Machers, `/akt` → `lies`): die Chunks
    // des Tauschs, die noch im Neubau-Satz warten, und die Sekunden seit ihm — „neu“ heißt eingebaut aus dem neuen Buch
    _bodenNeuStand() {
        const L = this._bodenNeuLauf;
        if (!L) return null;
        const D = this.state.dirtyVoxelChunks || new Set();
        // eine neue Hydrosphäre, die noch nicht kam, hält jeden Chunk offen (der Neubau wartet auf sie)
        const wartet = L.hydro === "neu" && !L.hydroDa;
        const offen = wartet ? L.chunks.length : L.chunks.filter((k) => D.has(k)).length;
        const hydro = L.hydro === "neu" ? (wartet ? "wartet" : `neu nach ${Math.round((L.hydroDa - L.seit) / 100) / 10} s`) : L.hydro; // prettier-ignore
        return { kern: L.kern, s: Math.round((Date.now() - L.seit) / 100) / 10, chunks: L.chunks.length, offen, schirm: L.schirm, hydro, stoff: L.stoff }; // prettier-ignore
    }
    // DIE WERKE EINES GETAUSCHTEN BUCHS ENTSTEHEN NEU (`kernTausch`, `KERN_TAUSCH[id].produkte`): die Rezepte, die der Kern `id` ins
    // Buch trug (der Stammbaum des Umschlags, `f.stammbaum`), tragen ab jetzt die Zahl des Tauschs im Schlüssel (`_kernStandJe`,
    // `_foundryKoerperKey`); ihre alten Körper verlassen den Cache über die EINE Räumungs-Naht (`_foundryCacheEvict`: ein Körper, den
    // eine Instanz hält, fällt mit ihr), und jeder gezeichnete Bau eines dieser Rezepte wartet auf seinen neuen Körper wie ein
    // alterndes Werk (`_werkAltertOffen`, `_tickWerkAlter`: der alte steht, bis der neue da ist — nie ein Loch). Der Ort, sein Plan,
    // seine Slots und jeder kalte Bau bleiben; ein kalter baut beim nächsten Mal mit dem neuen Schlüssel (Gebot 7: die Kosten an
    // den Bauten des Buchs im Blick, nie an der Größe der Welt).
    _kernWerkeNeu(id) {
        const f = this._foundry;
        const z = f && f.stammbaum && (f.stammbaum.kerne || []).find((k) => k && k.kern === id);
        if (!z || !Array.isArray(z.rezepte) || !z.rezepte.length) {
            this._bruchMelden(
                "KERN-TAUSCH " + id + ": der Stammbaum des Buchs nennt keine Rezepte des Kerns — kein Werk neu"
            );
            return 0;
        }
        const rez = new Set(z.rezepte);
        const J = this._kernStandJe || (this._kernStandJe = new Map());
        for (const p of rez) J.set(p, (J.get(p) | 0) + 1);
        const alt = [];
        for (const k of f.cache.keys()) if (rez.has(String(k).slice(0, String(k).indexOf("|")))) alt.push(k);
        for (const k of alt) this._foundryCacheEvict(k);
        const offen = this._werkAltertOffen || (this._werkAltertOffen = new Set());
        let n = 0;
        for (const e of this.state.architectures || [])
            if (e && (e.instanced || e.mesh) && rez.has(this._foundryPresetForEntry(e))) {
                offen.add(e);
                n++;
            }
        // es altert, was der Schirm trägt (`_tickWerkAlter`); der Rest wartet mit seinem alten Körper, bis der Blick ihn trägt
        this.log(`KERN-TAUSCH ${id}: ${rez.size} Rezepte, ${alt.length} Körper geräumt, ${n} Bauten warten, ${this._werkeImSchirm()} im Schirm`, "INFO"); // prettier-ignore
        return n;
    }
    // DAS NACHPRÜFEN DER LETZTEN FASSUNG (einheit15): die Schale trug ein Körper-Bild aus der letzten Fassung der Platte (`alt`) und
    // baut ihn nach dem Weltbild neu (`erneuern`) — je Gerät ihre Zahl in `f.erneuert` (alt gezeigt · gleich · ersetzt · offen · der
    // letzte, Sekunden nach dem Weltbild), Leser: `/akt.ankunft.glieder.erneuert` (`_ladeGliederBild`)
    _foundryErneuertZaehlen(f, wie) {
        const E = f.erneuert || (f.erneuert = { alt: 0, gleich: 0, ersetzt: 0, letzte: null });
        E[wie]++;
        if (wie !== "alt") E.letzte = performance.now();
        return E;
    }
    // ein Neubau kam (`asset-erneuert`): gleiche Bytes tauschen nichts; andere räumen die Körper des Rests aus dem Cache (die EINE
    // Räumungs-Naht `_foundryCacheEvict`), und jeder gezeichnete Bau dieser Art und Gestalt altert wie nach dem heißen Tausch
    // (`_werkAltertOffen`, `_tickWerkAlter`: der alte steht, bis der neue von der Platte da ist — nie ein Loch, nie still byte-alt)
    _foundryErneuert(f, m) {
        this._foundryErneuertZaehlen(f, m.gleich ? "gleich" : "ersetzt");
        if (m.gleich || typeof m.rest !== "string") return;
        const [preset, gestalt] = m.rest.split("|");
        for (const k of [...f.cache.keys()]) if (this._foundryPlattenRest(k) === m.rest) this._foundryCacheEvict(k);
        const offen = this._werkAltertOffen || (this._werkAltertOffen = new Set());
        for (const e of this.state.architectures || [])
            if (e && (e.instanced || e.mesh) && this._foundryPresetForEntry(e) === preset)
                if (String(this._foundryGestaltFor(e, preset)) === gestalt) offen.add(e);
    }
    // DAS WACHSTUM DER PLATTE JE ORT (einheit15, sein Wort 6.12. ≈ 22:25 „an ein paar orte reisen, und schauen wie der permanente
    // speicher wächst“): jede Lieferung, die die Schale neu ablegt, nennt ihre Bytes (`gelegt`); der Wirt bucht sie auf den Ort des
    // Spielers (ein Feld von PLATTE_ORT_M Metern) — die Reise nennt ihr Wachstum von selbst, keine Mess-Reihe daneben
    _platteGelegt(f, b) {
        const p = this.state.playerMesh && this.state.playerMesh.position;
        const k = p ? Math.round(p.x / AnazhRealm.PLATTE_ORT_M) + "," + Math.round(p.z / AnazhRealm.PLATTE_ORT_M) : "?";
        const O = f.platteOrte || (f.platteOrte = new Map());
        const o =
            O.get(k) ||
            (O.set(k, { x: p ? Math.round(p.x) : null, z: p ? Math.round(p.z) : null, b: 0, n: 0 }), O.get(k));
        o.b += b;
        o.n++;
    }
    // `/akt.speicher.platte`: der Stand nach dem Deckel (`platte-stand`, einmal je Seite) plus das Gelegte seither, das Kontingent des
    // Geräts (`navigator.storage.estimate`), je Ort das Wachstum und die Division: wie viele Orte dieses Mittels die Platte trägt
    // (der kleinere von Deckel der Platte und Kontingent)
    _platteBild() {
        const f = this._foundry;
        const S = f && f.platteStand;
        if (!S) return null;
        const mb = (b) => Math.round(b / 104857.6) / 10;
        const orte = [...(f.platteOrte || new Map()).values()].map((o) => [o.x, o.z, mb(o.b), o.n]);
        const neu = orte.reduce((s, o) => [s[0] + o[2], s[1] + o[3]], [0, 0]);
        const K = f.platteKontingent;
        const kontingentMb = K && K.quota > 0 ? Math.round(K.quota / 1048576) : null;
        const traeger = Math.min(S.deckelMb, kontingentMb || Infinity);
        const mittel = orte.length ? neu[0] / orte.length : 0;
        return {
            mb: Math.round((S.mb + neu[0]) * 10) / 10,
            eintraege: S.n + neu[1],
            deckelMb: S.deckelMb,
            kontingentMb,
            belegtMb: K && K.usage >= 0 ? Math.round(K.usage / 1048576) : null,
            beimLaden: { mb: S.mb, eintraege: S.n, fielen: S.weg, freiMb: S.frei || 0 }, // `freiMb`: was die Regel der zwei Fassungen räumte
            je: S.je,
            fassungen: S.fassungen,
            orte,
            traegtOrte: mittel > 0 ? Math.floor(traeger / mittel) : null,
        };
    }
    // das Weltbild steht (`_weltbildSteht`) oder ein Faden wird nach ihm geboren: jeder Studio-Faden darf nachprüfen
    _foundryErneuernFrei() {
        const f = this._foundry;
        if (!f || !this.state._weltbildDa) return;
        for (const w of [f.worker, ...(f.helfer || []).map((h) => h.w)]) if (w) w.postMessage({ type: "erneuern" });
    }
    // DIE VORRÄTE DER SEITE (EIN Starter): der Vorrat der Bibliothek — EIN Umschlag, das komplette Studio-Buch (Rezepte, B4-Tabellen,
    // Welt-Palette, Wahrnehmung) ist mit der Geburt gefragt, DANN wärmen die Assets vor; er wartet ohne Frist auf das Buch
    // (`f.buchDa`), fällt die Anfrage, bricht sie LAUT beim Namen (K22) — und DIE EINE PIPE des Ofens: die Gattungs-Vorlagen
    // off-thread, Welt-Spawns treffen dann nur das Memo (Clone, kein Freeze), ein Bruch seines Gusses meldet sich laut. Beide warten
    // auf das erste Bild (K60). Gerufen, sobald der Faden steht (`ready`), und vom Tausch am Ort, der sie nach dem ersten Bild der
    // alten Welt traf (`_weltAmOrt`): sein Abschied lässt jeden Wartenden an Foundry und Fäden verfallen, auch ihre Aufträge im Flug —
    // die Bibliothek hing bei „bestellt", der Ofen stand nie, kein Tier wurde mehr geboren (Radeon 30.10., 48 im Flug). Was steht,
    // steht: die Bibliothek mit ihrem Stempel (`f._warmCritical`), der Ofen mit `_ofenVorratSteht`. Ihr Merker `f._vorrat` taugt
    // nicht dazu — false heißt auch „steht noch nicht an": las der Starter ihn, lief die Bibliothek in keinem Boot (kein Wagen auf
    // der Platte, kein Dorf-Export für den Zweit-Boot, gate:fluss W8 und W3). Jeder Vorrat fragt nur, was Cache und Memo nicht tragen.
    _foundryVorraete() {
        const f = this._foundry;
        if (!f || !f.ready) return;
        if (!f._warmCritical) this._foundryPrefetchLibrary();
        if (!this._ofenVorratSteht) this._ofenPrefetchKreaturen().catch((e) => this._stoffBruch("der Ofen-Vorrat", e));
    }
    // Die Antwort eines Studio-Fadens löst ihren Auftrag ein: Körper (asset), Siedlung (settlement), Slot (slot), die Frage
    // der Karte an die Platte (karte; sie backt seit S2 im Welt-Renderer, `_karteWeltBacken`) — EINE pending-Map, die reqIds
    // sind disjunkt.
    _foundryAntwort(f, m) {
        if (m.reqId != null) this._foundryDienst(f, m.reqId);
        if (m.gelegt > 0) this._platteGelegt(f, m.gelegt);
        // ein Gesetzbuch der Bibliothek fällt im Faden beim Namen (Signatur, Auspacken, Namensraum, Laden) — laut, je Faden
        if (m.type === "buch-abgewiesen")
            this.log(`GESETZBUCH ${String(m.code).slice(0, 16)} abgewiesen: ${m.grund}`, "ERROR");
        // die Platte eines Fadens fiel (die Schale meldet es einmal, `faellt`): er baut jede Lieferung im Studio
        else if (m.type === "platte-fiel")
            this.log(
                `FOUNDRY-PLATTE ${m.teil === "karte" ? "trägt keine Karte" : m.teil === "deckel" ? "hält ihren Deckel nicht" : "gefallen"}: ${String(m.grund).slice(0, 200)}`,
                "ERROR"
            );
        else if (m.type === "asset") {
            // Das Budget-Gesetz am Studio-Ausgang (W8) meldet einen Bruch LAUT — nie still.
            if (Array.isArray(m.budgetBruch) && m.budgetBruch.length)
                this.log("BUDGET-BRUCH " + m.presetId + " L" + m.lod + ": " + JSON.stringify(m.budgetBruch), "ERROR");
            this._foundryLiefer(
                f,
                m.bau ? "werk" : m.draht ? "draht" : m.platte ? "platte" : "leer",
                "koerper",
                m.liefer
            );
            if (m.alt) this._foundryErneuertZaehlen(f, "alt");
            const p = f.pending.get(m.reqId);
            if (m.soll) this._foundrySollStand(f, m, p && p.auftrag); // der Merker des Solls im Faden (die Pumpe, `_foundrySatzBahn`)
            // DER GEBROCHENE GUSS (w28-leib-kanon): die Brücke nennt ihn beim Namen (`bruch`); das Versprechen trägt ihn
            // (`_foundryRequest` legt ihn in `f.gebrochen`: der Körper wird nie neu bestellt, die Welt nennt ihn, `_weltStandTakt`)
            if (p && m.bruch) {
                f.pending.delete(m.reqId);
                p(Object.assign([], { bruch: String(m.bruch) }));
            } else if (p) {
                f.pending.delete(m.reqId);
                const meshes = m.meshes || [];
                // der Stein außer der Zeile (E8.1): die Zahl des Ausgangs reist am Körper zur Kosten-Leiste (`_foundryKosten`)
                if (m.budget && m.budget.frei > 0) meshes.frei = m.budget.frei;
                // EIN AUFTRAG WARTET NUR AUF DAS, WAS ER BRAUCHT (B3a): ein Körper mit Laub-Karte oder Wurf liest den EINEN
                // Blatt-Atlas (`_foundryTreeMaterial` → `_blattAtlasProbe`); kam er vor dessen Fracht, geht er mit ihr in
                // die Welt (`_foundryBlattAtlas`) — nie malt der Haupt-Faden den Atlas selbst. Sein Platz im Faden ist frei.
                if (!f.blattAtlas && meshes.some((x) => x && (x.kind === "foliageTex" || x.kind === "schatten")))
                    f.nachAtlas.push(() => p(meshes));
                else p(meshes);
            }
        } else if (m.type === "platte-stand") {
            f.platteStand = m;
            const sp = typeof navigator !== "undefined" && navigator.storage && navigator.storage.estimate;
            if (sp) navigator.storage.estimate().then((e) => (f.platteKontingent = e)).catch((e) => this.log(`FOUNDRY-PLATTE: das Kontingent des Geräts liest sich nicht — ${e && e.message}`, "ERROR")); // prettier-ignore
        } else if (m.type === "asset-erneuert") {
            this._foundryLiefer(f, "werk", "erneuert", m.liefer);
            this._foundryErneuert(f, m);
        } else if (m.type === "ortplan-kann") f.ortplanKann = true;
        else if (m.type === "ortplan") {
            // DER ORTSPLAN VON DER PLATTE (einheit17, `_ortWahlGeholt`): die ganze Antwort — der Wert oder null samt Rest für die Ablage
            this._foundryLiefer(f, m.platte ? "platte" : m.draht ? "draht" : "leer", "ortplan", m.liefer);
            const ps = f.pending.get(m.reqId);
            if (ps) (f.pending.delete(m.reqId), ps(m));
        } else if (m.type === "zerfall") {
            // der Leib des Leichnams (C294, foundry-bruecke `__replyZerfall`): die ganze Antwort (q, Schichten, Vorlagen)
            const ps = f.pending.get(m.reqId);
            if (ps) (f.pending.delete(m.reqId), ps(m));
        } else if (m.type === "settlement" || m.type === "slot" || m.type === "karte" || m.type === "ort-fern") {
            // N5.7 (W-A5b) — der Settlement-Kanal: die Slot-DATEN einer Siedlung (fachwerk exportSettlement, generisch
            // über die Zweit-Kern-Schleife der Brücke, der Dorf-Export der Platte); der Slot-Plan-Kanal (bauen.K2): das
            // gesetzte Haus als Slot; die Karte: die ganze Antwort (ihre Bytes oder null, die Liefer-Marke)
            if (m.type === "settlement")
                this._foundryLiefer(f, m.platte ? "platte" : m.bau ? "werk" : "leer", "dorf-export", m.liefer);
            const ps = f.pending.get(m.reqId);
            if (ps) {
                f.pending.delete(m.reqId);
                ps(m.type === "karte" ? m : (m.type === "slot" ? m.slot : m.type === "ort-fern" ? m.fern : m.plan) || null); // prettier-ignore
            }
        }
        // die Antwort ist das Ereignis der Fristen: die Uhr des nächsten ihres Fadens läuft an (`_foundryUhren`)
        this._foundryUhren(f);
    }
    // DIE DIENSTZEIT EINER BAHN (die Tiefe der Pumpe, `_foundryPumpe`): je Antwort die Zeit seit ihrem Senden oder seit der
    // vorigen Antwort derselben Bahn (die spätere: der Faden arbeitet seine Nachrichten nacheinander ab), geglättet je Bahn
    // (`f.dienst`: {ende, ms}, ein Fünftel je Antwort).
    _foundryDienst(f, reqId) {
        const t0 = f.gesendet && f.gesendet.get(reqId);
        if (t0 === undefined) return;
        f.gesendet.delete(reqId);
        const D = f.dienst || (f.dienst = new Map());
        const b = this._foundryBahn(reqId);
        const jetzt = performance.now();
        const d = D.get(b) || { ende: 0, ms: 0 };
        const s = jetzt - Math.max(t0, d.ende);
        d.ende = jetzt;
        d.ms = d.ms > 0 ? d.ms + (s - d.ms) * 0.2 : s;
        D.set(b, d);
    }
    // DIE LIEFER-MARKE (pipeline.K4) am EINEN Weg jeder Lieferung: der Auftrag eines Körpers (`_foundryAuftrag`), wie seine
    // Antwort kam (`_foundryAntwort`: von der Platte · im Werk gebaut — die Schale stempelt `bau` an jeden Studio-Lauf · leer),
    // der Guss des Haupt-Fadens (`_ofenBudget`) — die Körper oben (Stufe 1); je Art (`je`: koerper · blatt-atlas · dorf-export ·
    // karte, die Karte backt im Haupt-Faden) dieselben Wege und die ms ihres Erzeugers im Haupt-Faden, je Lieferung mit
    // Platten-Schlüssel ihr Rest, ihr Weg und die Kerne, die sie liest (`liste`, die Schale nennt sie: Stufe 2). Der Leser:
    // diag-boot-stage --kalt (die Liefer-Zeilen).
    _foundryLiefer(f, wie, art, liefer, ms) {
        const L =
            f &&
            (f.lieferung ||
                (f.lieferung = { auftrag: 0, platte: 0, draht: 0, werk: 0, leer: 0, haupt: 0, je: {}, liste: [] }));
        if (!L) return;
        if (!art || art === "koerper") L[wie]++;
        const J = art && (L.je[art] || (L.je[art] = { platte: 0, draht: 0, werk: 0, haupt: 0, leer: 0, ms: 0 }));
        if (J && wie) J[wie]++;
        if (J) J.ms += ms || 0;
        if (liefer) L.liste.push([art, liefer.rest, wie, liefer.kerne.join(",")]);
    }
    // DER EINE BLATT-ATLAS (S7, B3a): seine Fracht kommt NACH dem Buch — der Buch-Faden malt, mippt und kodiert ihn, während
    // die Welt schon bestellt (bis B3a war er die Vorbedingung des ganzen Buchs: Radeon kalt 1,81 s Malen + 0,98 s Fracht vor
    // jedem Auftrag); per Transfer, `_ensureFoliageClusterAtlas` lädt ihn, ohne im Haupt-Faden zu malen. Die Laub-Körper, die
    // vor ihm kamen, gehen jetzt in die Welt.
    _foundryBlattAtlas(f, m) {
        const a = m.blattAtlas;
        if (f.blattAtlas) return; // ein zweites Bild trägt nichts Neues
        this._foundryLiefer(f, m.platte ? "platte" : "werk", "blatt-atlas", m.liefer);
        if (!a || !a.rgba || !Array.isArray(a.rgba.mips) || !a.rgba.mips.length)
            throw this._stoffBruch("der Blatt-Atlas kam ohne Bild (blatt-atlas)");
        this._blattAtlasBild = a;
        f.blattAtlas = true;
        for (const los of f.nachAtlas.splice(0)) los();
    }
    // DER WIRT STEHT (B3a): der Faden kommt mit der Seite (`init`), das Buch geht erst nach dem Spielstand in die Welt — seine
    // Baupläne, die Hotbar und der Leib lesen den geladenen Stand, wie zuvor, als der Wirt es erst hier erfragte.
    _foundryWirtSteht() {
        const f = this._foundry;
        if (!f || f.wirt) return;
        f.wirt = true;
        const m = f.buch;
        f.buch = null;
        if (m) this._foundryIngestBook(m);
    }
    // DAS BUCH ÖFFNET SICH (EINE Antwort, zwei Leser): solange der Faden nicht steht oder sein Buch nicht in der Welt liegt, ist
    // die Bibliothek offen — dem ersten Bild sagt es `_weltbildFehlt`, jeder Linse und dem Wort „die Welt steht" `_weltOffen`.
    // Bis w27-foundry-halter zählte `_weltOffen` die Foundry erst ab ihrem ersten Auftrag: an der GTX 1050 (HDD) erreicht die
    // Antwort auf fetch und import den Faden 9–25 s nach dem Ruf (Chromes Code-Cache-Faden stempelt davor je geladenem Skript,
    // 196 × ~130 ms, und beantwortet die Rückfrage des Fadens der Reihe nach) — so lange nannte die Welt sich „nichts offen".
    _foundryBuchOffen() {
        const f = this._foundry;
        return this._foundryEnabled() && !(f && f.ready && f.recipes);
    }
    // Wie viele Werk-Fäden: einer je vier Kerne, höchstens FOUNDRY_WERK_FAEDEN — die Kerne
    // allein entscheiden, nie der Renderer.
    _foundryFaedenZahl() {
        const kerne =
            typeof navigator !== "undefined" && Number.isFinite(navigator.hardwareConcurrency)
                ? navigator.hardwareConcurrency
                : 4;
        return Math.max(1, Math.min(AnazhRealm.FOUNDRY_WERK_FAEDEN, Math.floor(kerne / 4)));
    }
    // DIE WERK-FÄDEN (K60): das Werk baut jeden Körper in EINEM Faden — Radeon kalt bis zum ersten Bild hielt er 19 s Arbeit
    // (Bäume, Bauten, das Dorf), während 20 der 24 Kerne der Maschine ruhten. Jetzt bauen neben ihm Helfer aus DEMSELBEN
    // Boot-Blob (dieselbe Schale, dieselbe Platte, dasselbe Studio); die EINE Schlange
    // speist sie (`_foundryPumpe`). Ihre Zahl folgt der Maschine: ein Werk-Faden je vier Kerne, höchstens
    // FOUNDRY_WERK_FAEDEN (das Werk zählt mit). Die Kerne allein entscheiden, nie der Renderer: bis zur Prüfung K60-1 baute
    // unter dem Null-Renderer das Werk allein — kein Tor fuhr die Mehrbahn-Pumpe (gate:fluss W6 gibt der Seite 16 Kerne).
    _foundryHelfer(f) {
        if (f.helfer || !f.bootUrl) return;
        f.helfer = [];
        const n = this._foundryFaedenZahl();
        for (let k = 1; k < n; k++) {
            const h = { k, w: null, bereit: false, uhr: null };
            this._foundryHelferGeburt(f, h);
            f.helfer.push(h);
        }
    }
    // DIE GEBURT EINES HELFERS aus dem EINEN Boot-Blob — mit der Foundry (`_foundryHelfer`; die Quelle reicht `_foundryQuelleSenden`)
    // und beim Wecken aus der Ruhe (`_foundryWecken`, die Quelle reicht er selbst). Sein Hörer ruft die Methode beim Namen
    // (`_foundryHelferHoert`): ein heißer Tausch des Stamms erreicht auch den Hörer eines lebenden Helfers.
    _foundryHelferGeburt(f, h) {
        const w = new Worker(f.bootUrl, { name: "werk" });
        Object.assign(h, { w, bereit: false });
        w.onerror = (ev) => this._foundryHelferFaellt(h, ev);
        w.onmessage = (ev) => this._foundryHelferHoert(f, h, w, ev);
        return w;
    }
    // ein Boot-/Laufzeit-Fehler eines Helfers bricht LAUT (K22) wie der des Werks
    _foundryHelferFaellt(h, ev) {
        this._stoffBruch(`der Werk-Faden ${h.k} fällt — ` + ((ev && ev.message) || "Boot-/Laufzeit-Fehler"));
    }
    _foundryHelferHoert(f, h, w, ev) {
        const m = ev.data;
        if (!m || typeof m !== "object" || h.w !== w) return;
        if (/^draht-(frage|gabe|falsch|kann)$/.test(m.type)) return this._drahtVomFaden(f, w, m); // der Draht (einheit16, stamm/netz-p2p.js)
        if (m.type === "ready" && m.world === "terrain") h.bereit = true;
        else this._foundryAntwort(f, m);
        this._foundryPumpe(f);
    }
    // DIE RUHE DER WERK-HELFER (studio8; Schöpfer 6.12.: „wichtig ist das ihr schlau handelt, nicht speicher überfüllt, ram etc.“): ein
    // Helfer ohne Auftrag im Flug endet nach FOUNDRY_WERK_RUHE_MS, solange ihm keiner kam und kein Faden das Nachprüfen schuldet — sein
    // Isolat ist die Arena seiner Bauten und fällt als Ganzes; wartet die Schlange, weckt die Pumpe ihn neu (`_foundryWecken`).
    // Vorversuch in Node (ein Faden mit allen Kernen und der Brücke, 217 Körper aller Arten): lebend 30 → 48 MB, die Seiten des Heaps
    // 64 → Spitze 336, nach dem Collector noch 181 MB — was ein Werk-Faden hält, ist der Abfall seiner Bauten, nicht seine Lieferung
    // (die reist schon als Übergabe, `_foundrySchale` TRANSFER), und kein Web-Faden kann seinen Collector rufen; sein Ende gibt alles
    // zurück. Im Spiel hielten drei Helfer und das Buch 870 MB (Meister-Welt 6.12. ≈ 22:56). Band: V8 v9.2 (2021) — alle Isolate eines
    // Prozesses teilen EINEN Käfig von 4 GB (die Seite starb 6.12. viermal am V8-OOM bei 11–13 GB freiem Speicher); Gregory 2009 (Game
    // Engine Architecture, die Arena je Auftrag): der Speicher eines Auftrags fällt mit seiner Lieferung als Ganzes.
    // DIE SCHULD DES NACHPRÜFENS (einheit15, `_foundryErneuertZaehlen`): ein Körper der letzten Fassung (`alt`) baut sein Faden nach dem
    // Weltbild neu und meldet ihn (`asset-erneuert`) — bis dahin hält ein Faden Arbeit, die der Wirt nicht als Auftrag sieht; die
    // Meldung nennt ihren Faden nicht, darum ruht keiner, solange einer schuldet (was ein Tausch der Fäden mitnahm, `schuldFiel`, zählt nicht).
    // Gerufen am Ende jeder Pumpe: sie läuft nach jeder Antwort jedes Studio-Fadens.
    _foundryRuhen(f) {
        const E = f.erneuert || { alt: 0, gleich: 0, ersetzt: 0 };
        const schuld = E.alt - E.gleich - E.ersetzt - (f.schuldFiel || 0) > 0;
        const im = new Set([...f.pending.keys()].map((k) => this._foundryBahn(k)));
        for (const h of f.helfer || []) {
            if (!h.w || !h.bereit || schuld || im.has("werk" + h.k)) {
                if (h.uhr) (clearTimeout(h.uhr), (h.uhr = null));
                continue;
            }
            if (h.uhr) continue;
            h.uhr = setTimeout(() => {
                h.uhr = null;
                if (!h.w || !f.helfer || !f.helfer.includes(h)) return;
                for (const k of f.pending.keys()) if (this._foundryBahn(k) === "werk" + h.k) return;
                h.w.terminate();
                Object.assign(h, { w: null, bereit: false });
                const R = f.ruhe || (f.ruhe = { gingen: 0, kamen: 0 });
                R.gingen++;
                this.log(`DIE RUHE: Werk-Faden ${h.k} endet nach ${AnazhRealm.FOUNDRY_WERK_RUHE_MS / 1000} s ohne Auftrag — sein Isolat geht zurück (gingen ${R.gingen}, geweckt ${R.kamen})`, "INFO"); // prettier-ignore
            }, AnazhRealm.FOUNDRY_WERK_RUHE_MS);
        }
    }
    // DAS WECKEN: wartet ein Auftrag länger als FOUNDRY_WERK_WECK_MS, den die stehenden Bahnen nicht nehmen, kommt EIN ruhender Helfer
    // neu — mit der Quelle von jetzt (die Adressen des Wirts) und, nach dem Weltbild, mit dem Nachprüfen; der nächste erst, wenn er steht.
    // Bis hier weckte jeder Auftrag, der hinter einem im Flug des Werks wartete (außer Blick nimmt ihn nur eine leere Bahn), alle drei
    // Ruhenden zugleich: Meister 6.12. 23:47–23:50 nach der Landung 9 gegangen, 6 geweckt in 2,5 min — jede Geburt lädt alle Kerne.
    _foundryWecken(f) {
        const q = f.warte || [];
        const schlafen = (f.helfer || []).filter((h) => !h.w);
        if (!q.length || !schlafen.length || !f.bootUrl || !f.start) return;
        if ((f.helfer || []).some((h) => h.w && !h.bereit)) return; // eine Geburt zur Zeit: der Geborene ruft die Pumpe, wenn er steht
        const W = AnazhRealm.FOUNDRY_WERK_WECK_MS;
        const wartet = performance.now() - Math.min(...q.map((a) => a.t));
        if (wartet < W) {
            if (!f.weckUhr)
                f.weckUhr = setTimeout(() => {
                    f.weckUhr = null;
                    this._foundryPumpe(f);
                }, W - wartet);
            return;
        }
        const w = this._foundryHelferGeburt(f, schlafen[0]);
        this._quelleReiche([w], { type: "foundry", b: f.start });
        if (this.state._weltbildDa) w.postMessage({ type: "erneuern" });
        (f.ruhe || (f.ruhe = { gingen: 0, kamen: 0 })).kamen++;
    }
    // DIE QUELLE DER STUDIO-FÄDEN (w28-faden-quelle): kein Studio-Faden holt eine Datei selbst — der Faden der Quelle
    // (`_quelleFrage`, `_quelleFaden`) holt jede, die einer liest (das Manifest, je Kern Skripte und Brücke, die Engine samt den
    // Importen ihrer Module: `_foundryQuelle`; die Quellen des Wirts für den Stempel der Karte, `b.wirt`, erbittet der Faden, wenn
    // die Karte fragt), EINMAL und reicht sie jedem Studio-Faden als Blobs über dessen eigenen Port (`quelle-port`, Nachrichten
    // `quelle`) — Faden zu Faden, der Haupt-Faden reicht nur die Ports; der Faden liest sie synchron (`_foundryHole`). Bis hier holte jeder Studio-Faden jede
    // Datei mit eigenem Abruf, Buch und Werk dieselbe Adresse im selben Augenblick (GTX 1050 kalt: das Manifest 3549/3553 ms) —
    // und blieben im Kalt-Boot dahinter stehen (3 von 82 Zeugen-Boots: Buch und Werk antworteten nie).
    _foundryQuelleSenden(f, b) {
        this._quelleReiche([f.worker, ...(f.helfer || []).map((h) => h.w)], { type: "foundry", b });
    }
    // DIE DATEIEN DES STUDIO-STARTS (w28-faden-quelle; statisch: das Harness der Linsen fährt denselben Text): das Kern-Manifest,
    // je Kern Skripte und Brücke, die Engine der Import-Karte samt jedem relativen Import ihrer Module (die EINE Lesung der
    // Importe, `importe` = `_modulImporte`) — als Liste [Adresse, Blob]; `hole(adresse)` → Promise<Blob>. Was der Start daran
    // urteilt (lib, eine Engine, ein Modul der Karte, ein Kreis), urteilt er im Faden beim Namen.
    static _foundryQuelle(b, hole, importe) {
        const url = (p) => new URL(p + b.v, b.base).href;
        const tafel = new Map();
        const nimm = (u) => (tafel.has(u) ? tafel.get(u) : (tafel.set(u, hole(u)), tafel.get(u)));
        const gesehen = new Set();
        const modul = (u) => {
            if (gesehen.has(u)) return Promise.resolve();
            gesehen.add(u);
            return nimm(u)
                .then((blob) => blob.text())
                .then((q) => {
                    const neu = [];
                    importe(q, u, (z) => (neu.push(z), z));
                    return Promise.all(neu.map(modul));
                });
        };
        return nimm(url("cores.manifest.json"))
            .then((blob) => blob.text())
            .then((t) => {
                const warte = [];
                for (const c of [].concat(JSON.parse(t) || [])) {
                    for (const feld of ["scripts", "bruecke"])
                        for (const s of [].concat((c && c[feld]) || []))
                            if (typeof s === "string" && s) warte.push(nimm(url(s)));
                    const m = c && c.engine && b.module && b.module[c.engine];
                    if (m) warte.push(modul(m));
                }
                return Promise.all(warte);
            })
            .then(() => Promise.all([...tafel].map(([u, p]) => p.then((blob) => [u, blob]))));
    }
    // DIE EINE LESUNG DER MODUL-IMPORTE (w28-faden-quelle): jeder relative Import eines Moduls (`from "./…"`, `import "./…"`) mit
    // der absoluten Adresse seiner Datei, ersetzt durch `ziel(adresse)` — der Wirt sammelt so die Dateien der Engine
    // (`_foundryQuelle`), der Start schreibt jedes Modul als Blob-Modul (`_foundryStart`); statisch, als Quelltext im Faden.
    static _modulImporte(q, u, ziel) {
        return q.replace(
            /(\bfrom\s*|\bimport\s*)(["'])(\.{1,2}\/[^"']+)\2/g,
            (_, vor, a, rel) => vor + a + ziel(new URL(rel, u).href) + a
        );
    }
    // DER EINE INGEST-CHOKEPOINT für das Studio-Buch (Kanal "get-book" → Reply "book"): das Rezeptbuch
    // (PRESETS: Regler s + fx) wird die EINE Quelle, der Blueprint liest daraus statt Hardcodes. Feste
    // Reihenfolge: Rezepte→Blueprint/AutoRegister · Welt-Palette→Farben · Wahrnehmung→LOD/Fog/Placement.
    // must-ignore: fehlt ein Teilfeld, bleibt dieser Teil byte-alt.
    _foundryIngestBook(m) {
        if (!m || typeof m !== "object") return;
        // DAS GLEICHE BUCH NACH DEM TAUSCH IST DASSELBE BUCH (heiss-tausch-1, `_studioFaedenTausch`): bringt der neue Faden ein Buch,
        // das Zeile für Zeile das alte ist (`_buchGleich`), bleibt das alte samt seiner Identität — sonst fiel mit jedem Gedächtnis, das
        // am Buch hängt, der Plan des ganzen Walds (Radeon stadt-voll nach dem Tausch von koerper-core.js: 1 601 Zellen neu geplant,
        // Gebot 7). Nur der Kopf der Ankunfts-Kette geht mit ihm (`_buchKoepfe`: der Leib des Spielers). Ein anderes Buch geht ganz in die Welt.
        const f = this._foundry;
        const tausch = !!(f && f.buchTausch);
        if (f) f.buchTausch = false;
        const gleich = tausch && AnazhRealm._buchGleich(f, m);
        if (tausch)
            this.log("KERN-TAUSCH: das Buch des neuen Fadens ist " + (gleich ? "das alte — es bleibt" : "neu"), "INFO");
        if (!gleich) {
            if (f) {
                // der Abdruck der Wahrnehmung, wie der Faden sie lieferte (`_buchGleich`) — der Welt-Wechsel trägt dasselbe Buch
                // vereint wieder herein (`_weltAbschied`), sein Abdruck bleibt der rohe
                if (m !== f.buchRoh) f.buchRcRoh = JSON.stringify(m.renderConfig ?? null);
                f.buchRoh = m; // jeder Welt-Wechsel am Ort trägt es neu in die Welt (`_weltAbschied`)
            }
            this._foundryIngestRecipes(m.book, m.paramsByKind, m.kindPolicy, m.stammbaum);
            this._foundryIngestWorldParams(m.worldParams);
            this._foundryIngestRenderConfig(m.renderConfig);
            this._foundryIngestSiedlung(m.siedlung);
        }
        // der Kopf der Ankunfts-Kette zuerst (`_buchKoepfe`: der Leib) — vor jedem Baum; das Start-Dorf wartet auf `buchDa`
        this._buchKoepfe();
        // (Die Fracht des EINEN Blatt-Atlas reist nach dem Buch, `_foundryBlattAtlas`.)
        // das Ereignis für jeden, der auf das Buch wartet (`buchDa`); ein Buch ohne Rezepte bricht laut, die Wartenden
        // sehen es (der Vorrat: FOUNDRY WARM je kritischem Preset, der Dorf-Spawn: FOUNDRY KALT)
        if (!m.book || typeof m.book !== "object") this._stoffBruch("das Studio-Buch kam ohne Rezepte (get-book)");
        if (f && f.buchKam) f.buchKam();
        if (gleich) return; // das gleiche Buch: Katalog und Grund der Häuser stehen schon
        // Der Katalog steht: die Hotbar urteilt über ihre Namen und legt, wenn sie leer ist, den Start-Gurt.
        this._hotbarNachBuch();
        // die Häuser, die vor dem Buch gesetzt wurden (der Reload mit kaltem Buch), legen ihren Grund, jetzt ist ihr Plan lesbar
        for (const e of this.state.architectures || []) this._hausGrundSetzen(e);
        // (Die Stamm-Hüllen brauchen das Buch nicht mehr: die Welt-Skala liest vor ihm DIESELBE Tafel aus dem Kern —
        // `_baumHuellenNachBuch` fiel mit dem Hand-Spiegel, Leben-Schau 2.)
    }

    // DER START-GURT (Leben-Schau 07.10., L7): je Studio-Art EIN platzierbares Werk, in der Reihenfolge des Katalogs
    // (`_katalogSichtbar` — dieselbe Sicht wie Werkstatt und Rezeptbuch). Die Art ist der kind des Studio-Rezepts, am Ort sein Ort
    // (`fx.place.siteTag`: die Werke eines Orts sind einander Wahl — der Spielplatz zählt EINMAL, w4-koerper-park: seine acht
    // Geräte füllten sonst die Hotbar). Heute: Eiche · GT · Drachentor · ein Fachwerkhaus · Bank · Leiter · Brücke · ein Gerät des
    // Spielplatzes. Vorher Felsblock · Wasserfall · Damm (Alt-Baupläne, im Katalog versteckt). Null bei kaltem Buch.
    _startGurt() {
        const f = this._foundry;
        if (!f || !f.recipes) return null;
        const bps = this.state.blueprints || {};
        const arten = new Set();
        const gurt = [];
        // der billige Filter zuerst (Lehre 25): die Art liest das Rezept, die Platzierbarkeit die Rolle des Bauplans (seine
        // Analyse) — nur ein Name, dessen Art noch frei ist, fragt sie (w16-lade-atem: headless kalt 61 ms im Buch-Ingest)
        for (const name of Object.keys(bps)) {
            const art = this._gurtArt(name);
            if (!art || arten.has(art)) continue;
            if (!this._katalogSichtbar(name, bps[name]) || !this._isPlaceableBlueprint(bps[name])) continue;
            arten.add(art);
            gurt.push(name);
        }
        return gurt;
    }
    // DIE ART IM GURT (die EINE Zuordnung, die der Gurt legt und gate:ankunft L7 urteilt): der kind des Studio-Rezepts eines
    // Namens, am Ort sein Ort („ort:" + `fx.place.siteTag`); null für einen Namen ohne Studio-Rezept oder bei kaltem Buch
    _gurtArt(name) {
        const f = this._foundry;
        const preset = f && f.recipes ? this._foundryPresetFor(name) : null;
        const rec = preset ? f.recipes[preset] : null;
        if (!rec || typeof rec.kind !== "string") return null;
        const ort = rec.fx && rec.fx.place && rec.fx.place.mode === "site" && rec.fx.place.siteTag;
        return ort ? "ort:" + ort : rec.kind;
    }

    // Nach der Buch-Ankunft: ein Name ohne Bauplan fällt aus der Hotbar (laut), und eine ganz leere Hotbar bekommt den
    // Start-Gurt — ein neuer Spieler wie einer, dessen Gurt leer gespeichert wurde.
    _hotbarNachBuch() {
        const hb = this.state.hotbar;
        if (!Array.isArray(hb)) return;
        for (let i = 0; i < hb.length; i++) {
            if (hb[i] && !this.state.blueprints[hb[i]]) {
                this.log(`Hotbar-Slot ${i + 1}: „${hb[i]}" hat keinen Bauplan im Buch — der Platz wird frei.`, "WARN");
                hb[i] = null;
            }
        }
        // ein Studio-Name, der vor dem Buch ohne Bauplan stand, bekommt sein Phantom-Vorbacken zurück
        if (this._prebakedBlueprints) for (const n of hb) if (n) this._prebakedBlueprints.delete(n);
        if (hb.some(Boolean)) return this._renderHotbarDOM();
        const gurt = this._startGurt() || [];
        for (let i = 0; i < gurt.length && i < hb.length; i++) hb[i] = gurt[i];
        this._renderHotbarDOM();
    }
    // Siedlungs-Gesetz aus dem Buch (fachwerk-core SIEDLUNG, Feld `siedlung`): wo und wie viele Dörfer.
    // Ganz oder gar nicht: EIN nicht-finites Feld → kein Gesetz (`_siedlungGesetz` → null, kein Dorf — nie ein Ersatz).
    // Jeder Siedlungs-Urteils-Pfad läuft erst nach Buch-Ankunft (`_autoSettlementChannelLive`/Export) — Rezepte und
    // Gesetz kommen im selben Buch (`_foundryIngestBook`).
    _foundryIngestSiedlung(s) {
        if (
            s &&
            typeof s === "object" &&
            Number.isFinite(s.cellM) &&
            Number.isFinite(s.rarity) &&
            Number.isFinite(s.nHMin) &&
            Number.isFinite(s.nHSpan) &&
            // DAS RANG-GESETZ (siedlung.K2): je Stufe ein Raster und die kleinste Größe, die Reichweite eines Orts
            Array.isArray(s.rang) &&
            s.rang.every((r) => r && r.zellen >= 1 && Number.isInteger(r.zellen) && r.nH >= 1) &&
            s.reichM &&
            Number.isFinite(s.reichM.kern) &&
            Number.isFinite(s.reichM.jeWurzel) &&
            // DIE TRASSE ZIEHT DEN ORT (w28-trasse-ort): das Band, in dem ein Dorf an die Flanke einer Trasse rückt
            s.trasse &&
            s.trasse.zugM > 0 &&
            Number.isFinite(s.trasse.randM)
        ) {
            AnazhRealm._siedlungGesetzMemo = s;
        }
    }
    // DER ANSCHLUSS (A131, system-entwurf Schnitt 2): die Welt liest die Seite eines Entwurfs selbst. artifacts/entwurf/INDEX.txt
    // nennt die Gegenstände; der Kern-Block der Seite (KERN-ANFANG … KERN-ENDE) trägt PARAMETER, derive, build und
    // `zeichne(bau, T)` — die Welt lädt ihn als Modul nach seinem Hash (SHA-256, 12 Zeichen) und setzt das Rezept entwurf_<g> mit
    // fx.seite: kein Einbau in einen Kern, keine Bühne, kein Rezept-Schritt je Entwurf. Eine Seite ohne `zeichne` fährt noch über
    // ihren Kern (foundry-bruecke `ENTWURF`); trägt ein Kern dieselbe Zeile, gewinnt die Seite (die EINE Quelle).
    _entwurfSeitenEin() {
        const M = this._entwurfSeiten || (this._entwurfSeiten = new Map());
        for (const [g, S] of M) this._entwurfSeiteRezept(g, S);
        if (this._entwurfSeitenZug) return;
        this._entwurfSeitenHalb = false;
        // von der WURZEL des Baums (platz5 A134): relativ las das Studio unter /worlds/<studio>/ ein 404 und sein Bild starb — Welt und
        // Studio lesen denselben Weg
        this._entwurfSeitenZug = fetch("/artifacts/entwurf/INDEX.txt", { cache: "no-store" })
            .then((r) => (r.ok ? r.text() : Promise.reject(new Error("INDEX.txt antwortet " + r.status))))
            .then((text) => {
                // ein Eintrag trägt sein Datum; der Kopf der Tafel („gegenstand · Zeilen der Schlange · Datum“) ist kein Entwurf (platz7 Fund 1ffab7e7d8: 404 gegenstand)
                const namen = new Set(text.split("\n").filter((z) => /·\s*\d{1,2}\.\d{1,2}\.\d{4}\s*$/.test(z)).map((z) => z.split("·")[0].trim()).filter((g) => /^[a-z0-9_-]+$/.test(g))); // prettier-ignore
                // IN SCHEIBEN (platz8, A142; Folge 15.12.: der Tausch der Brücke hielt das Bild 117/264 ms, Band 50 ms RAIL): eine Seite je
                // Aufgabe, nie 18 Importe am Stück — zwischen zwei Seiten bekommt das Bild den Faden zurück (React Scheduler 2019 frameYieldMs 5)
                const reihe = [...namen];
                const ohne = (this._entwurfOhne = new Set());
                const eine = (i) =>
                    i >= reihe.length
                        ? null
                        : this._entwurfSeiteLaden(reihe[i])
                              .catch(
                                  (e) => (
                                      ohne.add(reihe[i]),
                                      this.log(`ENTWURF-SEITE ${reihe[i]}: ${e && e.message}`, "ERROR")
                                  )
                              ) // prettier-ignore
                              .then(() => new Promise((r) => setTimeout(r, 0)))
                              .then(() => eine(i + 1));
                return (
                    Promise.resolve(eine(0))
                        .then(() =>
                            this.log(
                                `ENTWURF-SEITEN: ${M.size} von ${namen.size} Kern-Blöcken am Anschluss, ${[...M.values()].filter((S) => S.zeichnet).length} mit Zeichner, ${[...M.values()].filter((S) => S.law).length} geladen`,
                                M.size < namen.size ? "ERROR" : "INFO"
                            )
                        ) // prettier-ignore
                        .then(() => this.entwurfZaehler())
                        // der Rufer der Fläche liest die Seiten derselben Lesung (A161), jedes neue Buch ruft ihn wieder
                        .then(() => this._entwurfFlaecheRufen())
                );
            })
            .catch((e) => this.log(`ENTWURF-SEITEN: ${e && e.message} — keine Seite gelesen`, "ERROR"))
            // jedes neue Buch liest die Seiten wieder (eine Landung der Seite zieht mit dem nächsten Buch ein); der Hash hält den Import.
            // Am Ende des Zugs EIN Stoß (platz8, A159; :4496 16.12.: die Form las zuerst, die Linie las darauf ohne Warten eine halbe
            // Liste und hielt „keine Seite der Art linie“): ein neuer sha im Zug, oder eine neue Seite, nachdem ein Rufer die Liste
            // halb las, ruft jede Art einmal; der Nerv schaut danach, ob jede Art so viele Seiten las, wie das Verzeichnis trägt
            .finally(() => {
                this._entwurfSeitenZug = null;
                const halb = this._entwurfSeitenHalb !== false && M.size > this._entwurfSeitenHalb;
                const stoss = this._entwurfRufenNachZug || halb;
                this._entwurfRufenNachZug = this._entwurfSeitenHalb = false;
                if (stoss) this._entwurfSeitenStoss();
                this._entwurfRuferNervIn(3);
            });
    }
    // DIE SEITE EINES ENTWURFS IST EIN TAUSCHBARES BUCH (platz7, A139; die Probe der Sukzession 15.12.: „kein tauschbares Buch der
    // Seite“, die Welt las die Seite der Linie, die Kopie im Kern einen anderen sha): der Tausch liest die Seite neu durch den EINEN
    // Leser des Anschlusses — ein neuer sha ist ein neues Gedächtnis, dasselbe sha kein Griff, nie ein Neu-Laden
    async _entwurfSeiteTausch(datei, g, bruch, t0) {
        const M = this._entwurfSeiten || (this._entwurfSeiten = new Map());
        const vor = M.get(g);
        const WG = () => this._entwurfWeltGed && this._entwurfWeltGed.get(g);
        const wVor = WG();
        try {
            await this._entwurfSeiteLaden(g);
        } catch (e) {
            throw bruch(`die Seite des Entwurfs ${g} liest nicht — ${(e && e.message) || e}`);
        }
        const S = M.get(g);
        if (!S) throw bruch(`die Seite des Entwurfs ${g} trägt keinen Kern-Block (// KERN-ANFANG … // KERN-ENDE)`);
        const ms = Math.round(performance.now() - t0);
        // der Welt-Block zählt mit (A155): bis 16.12. hieß ein Tausch, der nur ihn änderte, „unverändert“
        const wNeu = WG();
        const welt = wVor && wNeu && wVor.sha !== wNeu.sha ? `Welt-Seite ${wNeu.sha} statt ${wVor.sha}` : null;
        const griffe = vor && vor.hash === S.hash && !welt ? 0 : 1;
        const neu = griffe
            ? [vor && vor.hash === S.hash ? welt : `Kern-Block ${S.hash} statt ${vor ? vor.hash : "keinem"}`]
            : [];
        this.log(`STAMM-TAUSCH ${datei}: ${neu[0] || `Kern-Block ${S.hash} unverändert`} (${ms} ms)`, "INFO");
        return { datei, griffe, neu, bleibt: [], ms, alt: [] };
    }
    async _entwurfSeiteLaden(g) {
        const r = await fetch("/artifacts/entwurf/" + g + "/index.html", { cache: "no-store" });
        if (!r.ok) throw new Error("die Seite antwortet " + r.status);
        // (A142) JEDER Kern-Block reist über den Anschluss, mit und ohne Zeichner: `zeichne` entscheidet nur, ob die Welt das Werk
        // als Gegenstand setzt (`_entwurfSeiteRezept`); ein Gesetz ohne Zeichner liest sein Leser am sha (`entwurfGesetz`) — den
        // Block schneidet der Samen-Kern (`entwurfKernBlock`), dasselbe Messer wie das Skelett-Studio (A147)
        const html = await r.text();
        // hält ein Rufer die Welt-Seite, tritt ihr neuer Stand durch den EINEN Eingang ein (A155) — auch wenn der Kern-Block gleich blieb
        if (this._entwurfWeltGed && this._entwurfWeltGed.has(g)) await this._entwurfWeltLesen(g, null, html);
        const block = globalThis.__samenCore.entwurfKernBlock(html);
        if (block == null) return; // die Seite trägt keinen Kern-Block
        const hash = await globalThis.__samenCore.entwurfKernHash(block);
        const vor = this._entwurfSeiten.get(g);
        if (vor && vor.hash === hash) return;
        // DER BLOCK IST GEDÄCHTNIS (platz8, A142; Satz 8): sein Schlüssel ist der sha, geladen wird er, wenn sein erster Leser ihn braucht —
        // nur die Seite mit Zeichner setzt ein Rezept und lädt sofort, ein Gesetz ohne Zeichner lädt `entwurfGesetz` beim ersten Ruf
        const namen = AnazhRealm._entwurfBlockNamen(block);
        if (!globalThis.__samenCore.entwurfTiefeHaelt(namen)) this._bruchMelden(`ENTWURF-TIEFE ${g} sha ${hash}: der Scanner endet bei Klammer-Tiefe ${namen.rest} (Soll 0) — die Namen der Tiefe 0 sind falsch gelesen · Täter samen-core.js entwurfBlockNamen`); // prettier-ignore
        const S = { hash, block, namen, law: null, laedt: null, zeichnet: namen.includes("zeichne") };
        this._entwurfSeiten.set(g, S);
        // JEDER EINTRITT IN DAS VERZEICHNIS STÖSST (A159): eine neue Seite oder ein neuer Kern-Block ändert die Liste, die jeder Rufer
        // liest (`_entwurfSeitenRoh`); eine NEUE Seite im Zug stößt nur, wenn ein Rufer die Liste vor ihr las (`_entwurfSeitenHalb`)
        if (vor || !this._entwurfSeitenZug) this._entwurfSeitenStoss();
        if (S.zeichnet) await this._entwurfSeiteImport(g, S);
        this.log(`ENTWURF-SEITE ${g}: Kern-Block ${hash} gelesen, ${namen.length} Namen — ${S.zeichnet ? `das Rezept entwurf_${g} zeichnet die Seite` : "ein Gesetz ohne Zeichner, sein erster Leser lädt es am sha"}`, "INFO"); // prettier-ignore
    }
    // der Import EINES Blocks (einmal je sha; ein neuer sha ist ein neues S): danach trägt S das Gesetz, die Seite mit Zeichner ihr Rezept
    _entwurfSeiteImport(g, S) {
        if (S.laedt) return S.laedt;
        const quelle = globalThis.__samenCore.entwurfModulQuelle(S.block, S.namen);
        const url = URL.createObjectURL(new Blob([quelle], { type: "text/javascript" }));
        S.laedt = import(/* @vite-ignore */ url)
            .then((law) => {
                S.law = law;
                S.zeichnet = typeof law.zeichne === "function";
                S.block = null;
                if (this._entwurfSeiten.get(g) === S) this._entwurfSeiteRezept(g, S);
            })
            .catch((e) => this.log(`ENTWURF-SEITE ${g}: der Block ${S.hash} lädt nicht — ${e && e.message}`, "ERROR"))
            .finally(() => URL.revokeObjectURL(url));
        return S.laedt;
    }
    // DIE NAHT DES EREIGNISSES (A155, Vertrag artifacts/meister-1512/ergaenzer.md „Was die Welt reicht“): nennt das VORKOMMEN einer
    // Seite die Art `ereignis`, ruft die Welt build, zeichne und bewege des Entwurfs UNVERÄNDERT — sie reicht Auge, Uhr, Licht, Tiefe
    // und Umwelt im Raum des Werks (Ursprung = der Anker der Form), nie ein Wort des Entwurfs. Das Werk ist ein GEDÄCHTNIS seines
    // Fensters (Schlüssel g:sha:id:Beginn): gebaut, wenn aktiv(p, t) > 0 wird, weg, wenn es 0 wird; dazwischen nur bewege (Satz 8).
    // `anker` = { g, sha, K, W, w, x, z, feld0, rand, id } aus _gelaendeFormRufen (gelaende-boden.js), null = kein Ereignis am Ort → Stand-Zeile
    // Das Werk heißt `_ereignisWerk`: als `_entwurfEreignis` teilte es den Namen der Methode in feld-dsl.js (Brand der Sukzession) —
    // vor dem ersten Ruf nahm der Takt die Methode als Werk („undefined .bindung“), danach beschattete null die Methode
    _entwurfEreignisRufen(anker) {
        const SC = globalThis.__samenCore;
        const alt = this._ereignisWerk;
        const art = anker && SC.entwurfVorkommen(anker.W).some((v) => v.art === "ereignis");
        if (alt && (!art || alt.schluessel0 !== `${anker.g}:${anker.sha}:${anker.id}`)) this._entwurfEreignisWeg();
        // DIE NAHT ALS FELD (A159 liest es, ohne Rechnung je Bild): je Entwurf, welche Teile des Vertrags die Welt ruft und welche nicht
        const T = anker ? SC.entwurfTeile({ K: anker.K, W: anker.W }) : null;
        if (T)
            (this.state.entwurfNaht || (this.state.entwurfNaht = {}))[anker.g] = Object.assign({ sha: anker.sha }, T);
        if (!art) return "";
        // DER NERV DER NAHT (`_entwurfAnkerRiss`): ein Anker ohne jeden Teil, den der Takt je Bild ruft, wird nie gesetzt — der Takt
        // wirft nie namenlos, ein unvollständiger Anker bricht laut am Setzer
        const riss = !this._ereignisWerk && AnazhRealm._entwurfAnkerRiss(anker);
        if (riss) {
            this._bruchMelden(`EREIGNIS ${anker.g}: ${riss} — die Welt setzt das Werk nicht · Täter der Welt-Block der Seite oder stamm/gelaende-boden.js _gelaendeFormRufen (der Anker)`); // prettier-ignore
            return ` · EREIGNIS ${anker.g}: bricht (${riss})`;
        }
        if (!this._ereignisWerk) this._ereignisWerk = Object.assign({}, anker, { schluessel0: `${anker.g}:${anker.sha}:${anker.id}`, G: null, fenster: null }); // prettier-ignore
        const R = this._ereignisWerk;
        const p = this._ereignisP(R);
        const a = R.K.aktiv(p, p.t);
        R.an = a > 1e-6; // `_entwurfEreignisOffen` liest es: ein laufendes Ereignis ohne Werk hält „steht“
        const bis = p.weltBeginnTag - this._weltTag();
        const wann = a > 1e-6 ? `läuft (t ${Math.round(p.t / 3600)} h)` : Number.isFinite(bis) && bis > 0 ? `ruht, nächstes Fenster in ${bis.toFixed(1)} Tagen` : "ruht"; // prettier-ignore
        return ` · EREIGNIS ${anker.g}: ${wann} · die Welt ruft ${T.n} von ${T.m} Teilen${T.fehlt.length ? " (fehlt: " + T.fehlt.join(", ") + ")" : ""}`; // prettier-ignore
    }
    _entwurfEreignisWeg() {
        const R = this._ereignisWerk;
        this._ereignisWerk = null;
        if (R && R.werk) globalThis.__samenCore.entwurfWerkWeg(R.werk, this.state.scene);
    }
    // DER FÜTTERER DER WELT (A159): Ort, Auge, Licht und beim Bau die Tiefe — den Einbau selbst (T im Raum des Werks, ZEICHNET, die
    // Einheit des Lichts, die Fern-Ebene, bewege, UMWELT) hält samen-core entwurfWerkBauen/Setzen, derselbe wie im Skelett-Studio.
    // Die Tiefe an einer beliebigen Schirmstelle: ein Leser in halber Auflösung kennt weder die Kamera des Bildes noch dessen Pixel
    _entwurfEreignisF(R, cam, bau) {
        const sd = this._sonnenRichtung();
        // der Himmel der Stunde, des Wetters und des Orts (bild-himmel `_lichtDerKarte`: Himmel + Sonne minus Sonne), Anteil von E0
        const [E, S, e0] = [this._belichtungE, this._belichtungSonne, __weltLicht.e0(1)];
        const himmel = E && S ? E.map((x, c) => Math.max(x - S[c], 0) / e0) : null;
        // das Maß der Pixel ist das GEZEICHNETE (A182, samen-core `entwurfPixel`): Ausgabe × Szenen-Skala, nie die Leinwand
        const P = this._entwurfPixel(cam);
        const F = { THREE, tsl: THREE.TSL, himmel, ort: { x: R.x, y: R.y0, z: R.z }, auge: cam, pix: P.pix, breite: P.breite, hoehe: P.hoehe, skala: P.skala, sonne: [sd.x, sd.y, sd.z], licht: this._atmoE0Bild / __weltLicht.e0(1), e0: __weltLicht.e0(1), szene: this.state.scene }; // prettier-ignore
        // der Nerv: das genannte Maß gegen das Ziel, in das der Szenen-Pass zeichnet — gemeldet, wenn derselbe Riss zweimal steht
        // (ein Wechsel der Skala legt das Ziel erst im nächsten Bild neu an)
        const rt = this.state.scenePass && this.state.scenePass.renderTarget;
        if (rt && rt.height > 1) {
            const riss = globalThis.__samenCore.entwurfPixelHaelt(F, rt.height);
            if (riss && riss === this._entwurfPixelRiss && riss !== this._entwurfPixelGemeldet) this._bruchMelden("ENTWURF-AUFLÖSUNG: " + (this._entwurfPixelGemeldet = riss) + " · Täter stamm/studio-bruecke.js _entwurfPixel"); // prettier-ignore
            this._entwurfPixelRiss = riss;
        }
        if (!bau) return F;
        const TS = THREE.TSL;
        F.tiefe = this._szeneTiefe();
        const tk = this._szeneTiefeKnoten;
        F.tiefeBei = (uv) => {
            if (tk.isViewportDepthTextureNode) return TS.viewportDepthTexture(uv).x;
            const a = TS.texture(tk.value);
            return a.load(TS.ivec2(uv.mul(TS.vec2(TS.textureSize(a))))).x;
        };
        return F;
    }
    // DER WIND DER WELT IM WERK (A155, der Vertrag `windMs`): wetterFeldAm(Schlot, Beginn).wind × WIND_FELD.sturmMS × windProfil(Hsaeule/2)
    // — eine Funktion des Fensters, nie die Vorgabe der Seite (6,4 m/s fuhr in jeder Welt); das Gedächtnis trägt Tag, Ort und Kerne.
    // Hellmann 1916 (α = 1/7, Bezug 10 m): in 1 300 m Säulen-Mitte trägt die Fahne das 2,0-fache des Bodenwinds.
    _ereignisP(R) {
        const tag = this._weltTag();
        const w = Object.assign({}, R.w, { weltTag: tag });
        const PC = globalThis.__phytoCore;
        const p0 = R.W.bindung(w);
        const b = p0.weltBeginnTag;
        const M = R.wind;
        if (!M || M.b !== b || M.kern !== PC || M.x !== R.x || M.z !== R.z) {
            const z = this.state.spielZeit || 0;
            const s = this._weltTag(z + 86400) - tag;
            const uhr = Number.isFinite(b) && s > 0 ? z + ((b - tag) * 86400) / s : z;
            const h = Math.max(R.K.derive(p0).Hsaeule || 0, 0) / 2;
            const ms = this._wetterFeldAm(R.x, R.z, uhr, {}, false).wind * PC.WIND_FELD.sturmMS * PC.windProfil(h);
            R.wind = { b, kern: PC, x: R.x, z: R.z, ms, h, uhr };
        }
        w.windMs = R.wind.ms;
        return R.W.bindung(w);
    }
    // der Form-Term des Gesetzes am Schlot des Werks (gelaende-core `formTerm`), 0 ohne Form im Grund
    _ereignisFormT(R) {
        const E = this._gelaende().erbgut;
        const L0 = E && E.terme && E.terme[0];
        return L0 && L0.form ? globalThis.__gelaendeCore.formTerm(L0.form, R.x, R.z) : 0;
    }
    // die Auflösung, in der die Szene zeichnet: die Leinwand mal der EINEN Szenen-Skala (bild-kosten `_szeneSkalaWirk`)
    _entwurfPixel(cam) {
        const el = this.state.renderer.domElement;
        return globalThis.__samenCore.entwurfPixel(el.width, el.height, cam.fov || 60, this._szeneSkalaWirk());
    }
    // je Bild (dirigent-takt _loopRender): p aus der Uhr der Welt, aktiv entscheidet Bauen · Bewegen · Gehen, die Umwelt im Werk-Raum
    _entwurfEreignisTakt(cam) {
        const R = this._ereignisWerk;
        if (!R || !cam) return;
        const p = this._ereignisP(R);
        const an = (R.an = R.K.aktiv(p, p.t) > 1e-6);
        this._ereignisGuesseSetzen(R, p);
        const fenster = `${R.schluessel0}:${Math.round(p.weltBeginnTag * 1e3)}`;
        // DER LEBENSLAUF (samen-core entwurfLaufTat): die Eingaben des Werks sind Seite, sha, Anker und Fenster; ruht es, wartet er
        // und merkt nichts; ein neuer Schlüssel baut, und das alte Werk geht erst, wenn das neue steht
        const SC = globalThis.__samenCore;
        const E = an ? { ein: { g: R.g, sha: R.sha, id: R.id, fenster } } : { wartet: "ruht" };
        const tat = SC.entwurfLaufTat(R, E);
        if (tat === "wartet") {
            if (R.werk) (SC.entwurfWerkWeg(R.werk, this.state.scene), (R.werk = R.G = null), (R.fenster = null));
            return;
        }
        if (tat === "baue") {
            const jetzt = performance.now();
            const riss = AnazhRealm._entwurfNeubauRiss(R.letzterBau == null ? null : jetzt - R.letzterBau, R.fenster0, fenster); // prettier-ignore
            if (riss && !R.neubauGemeldet) ((R.neubauGemeldet = true), this._bruchMelden(`EREIGNIS ${R.g}: ${riss}`));
            R.y0 = AnazhRealm.ereignisFussY(this.hoeheMitHerkunft(R.x, R.z).y, this._ereignisFormT(R), R.rand);
            R.fussL = null;
            const alt = R.werk;
            R.werk = SC.entwurfWerkBauen(R.K, R.W, p, this._entwurfEreignisF(R, cam, true));
            R.werk.schluessel = SC.entwurfLaufSchluessel(E.ein);
            if (alt) SC.entwurfWerkWeg(alt, this.state.scene);
            R.G = R.werk.G;
            R.bauMs = R.werk.bauMs;
            R.fenster = R.fenster0 = fenster;
            R.bauten = (R.bauten || 0) + 1;
            R.letzterBau = jetzt;
            if (R.bautenAb == null) R.bautenAb = jetzt;
            this.log(`EREIGNIS ${R.g}: gebaut in ${R.bauMs.toFixed(0)} ms (Fenster ${fenster}, Bau ${R.bauten})`);
        }
        // der Fuß ist eine FUNKTION des Gesetzes am Schlot, sein Schlüssel ist das Erbgut: trägt das Gelände nach dem Bau
        // (Reise, Tausch, Form kommt nach) ein anderes, steht y0 im selben Bild neu, nie ein beim Bau gemerkter Boden (:4851 16.12.: 1967,6 m)
        const erbgut = this._gelaende().erbgut;
        if (R.fussL !== erbgut) {
            R.fussL = erbgut;
            // der Selbsttest des Nervs mit den Zahlen von :4496 (16.12.): y0 −2057,65 bei feld0 2069,11 reißt, +35,9 schweigt
            const F = AnazhRealm.ereignisFussBruch;
            if (!F(-2057.65, 2069.11, 2105) || F(35.9, 2069.11, 2105)) throw new Error("ereignisFussBruch: der Selbsttest hält nicht"); // prettier-ignore
            const fT = this._ereignisFormT(R);
            const Hy = this.hoeheMitHerkunft(R.x, R.z).y;
            const y0 = AnazhRealm.ereignisFussY(Hy, fT, R.rand);
            if (y0 !== R.y0) ((R.y0Vorher = R.y0), (R.y0 = y0));
            SC.entwurfWerkOrt(R.werk, y0);
            const riss = fT ? AnazhRealm.ereignisFussBruch(R.y0, R.feld0, Hy) : null;
            if (riss) this._bruchMelden(`EREIGNIS ${R.g}: ${riss}`);
        }
        // bewege, UMWELT und die Einheit des Lichts (samen-core entwurfWerkSetzen); Wetter, Aura und Epoche der Sonne trägt welt.licht
        // in die Sonnen- und Himmelszeilen, das Eigenlicht der Glut strahlt absolut (A155). DER NERV DES WERKS: eine nicht endliche
        // Zahl der Umwelt oder userData.riss eines Teils, das in bewege eine Invariante seines Gesetzes prüft
        const werkRiss = SC.entwurfWerkSetzen(R.werk, R.K, R.W, p, this._entwurfEreignisF(R, cam, false));
        if (werkRiss && !R.rissGemeldet) {
            R.rissGemeldet = true;
            this._bruchMelden(
                `EREIGNIS ${R.g}: ${werkRiss} · Täter die Seite oder stamm/studio-bruecke.js _entwurfEreignisTakt`
            );
        }
    }
    // DAS EREIGNIS AM ORT IST OFFEN (A155, `_weltOffen` Feld `ereignis`): eine Reise steht erst, wenn der Rufer der Form zurück ist
    // und ein laufendes Ereignis sein Werk trägt — bis hier meldete `reise` „steht“, und drei Bilder über zwei Minuten zeigten keine
    // Fahne (Vulkan B, :4496 an 7584f0cc27); O(1) auf den Werten, die Rufer und Takt ohnehin setzen
    _entwurfEreignisOffen() {
        const R = this._ereignisWerk;
        return (this._gelaendeFormLauf ? 1 : 0) + (R && R.an && !R.G ? 1 : 0);
    }
    // DIE GLUT DES EREIGNISSES IST EIN MOTIV (A155, welt-licht `motivAdaption`, Zone VIII): die Lichter, die der Kern je Bild setzt
    // (`u.lichter`: Ort im Werk, I in cd über `u.motivE`), im Blickkegel wie die Lava einer Tat — L·A·cos θ / d² am Auge, die
    // Leuchtdichte der Lava absolut aus der Seite (`u.motivL`, Planck × CIE ȳ). Bis hier sah der Messer der Nacht nur den Mond:
    // der Schlot stand weit über der Schulter der Tonkurve, die Fahne kippte nach Weiss (lachs statt glutrot, Vulkan B 12d)
    _entwurfEreignisMotiv(cam) {
        const R = this._ereignisWerk;
        const u = R && R.an && R.G && R.G.userData;
        if (!u || !(u.motivL > 0) || !(u.motivE > 0) || !u.lichter || !u.lichter.length) return null;
        const v = cam.getWorldDirection(this._ereignisMotivBlick || (this._ereignisMotivBlick = cam.position.clone()));
        const p = cam.position;
        const cosH = Math.cos(Math.atan(Math.tan(((cam.fov || 60) * Math.PI) / 360) * Math.hypot(1, cam.aspect || 1)));
        let [lMax, lOmega] = [0, 0];
        for (const l of u.lichter) {
            const [dx, dy, dz] = [l.pos[0] + R.x - p.x, l.pos[1] + R.y0 - p.y, l.pos[2] + R.z - p.z];
            const d = Math.hypot(dx, dy, dz);
            if (!(d > 0) || !(l.I > 0) || (dx * v.x + dy * v.y + dz * v.z) / d < cosH) continue;
            lMax = u.motivL;
            lOmega += (l.I * u.motivE * Math.max(Math.abs(dy) / d, 0.1)) / (d * d);
        }
        return lMax > 0 ? { lMax, lOmega } : null;
    }
    // (rein, A155) DER NERV DES ANKERS: jeder Teil, den der Takt je Bild ruft (Vertrag ergaenzer.md, samen-core ENTWURF_RUFT.ereignis:
    // bindung und UMWELT am Welt-Block, aktiv · build · zeichne · bewege am Kern), ist eine Funktion — sonst der Riss mit den Namen,
    // still sonst (Meyer 1992, Design by Contract: die Vorbedingung prüft der Setzer, 0 Würfe im Rufer)
    static _entwurfAnkerRiss(a) {
        const W = (a && a.W) || {};
        const K = (a && a.K) || {};
        const fehlt = ["bindung", "UMWELT"].filter((n) => typeof W[n] !== "function").map((n) => "W." + n);
        for (const n of ["aktiv", "build", "zeichne", "bewege"]) if (typeof K[n] !== "function") fehlt.push("K." + n);
        for (const n of ["feld0", "rand"]) if (!Number.isFinite(a && a[n])) fehlt.push(n); // der Fuß des Werks (ereignisFussY)
        return fehlt.length ? `der Anker trägt ${fehlt.length} von 8 Teilen nicht (${fehlt.join(", ")})` : null;
    }
    // (rein, A155) DER NERV DES GEDÄCHTNISSES: ein Ereignis ist EIN Werk je Fenster (Satz 8) — baut es sich im selben Fenster binnen
    // 60 s neu (Schwelle: 0 Neubauten je laufendem Ausbruch und Minute, Zeile A155), reißt er und nennt Abstand und Fenster; still sonst
    // (rein, A155) DER FUSS DES WERKS ist eine Funktion des Gesetzes, nie des geladenen Bodens (Satz 8): der Grund ohne Form
    // (Höhe − Form-Term am Schlot) minus das Fernfeld `rand` der Form — gleich, ob das Gesetz die Form beim Bau schon trug
    // (vorher: y0 = Boden − feld0 nahm 11,5 m vor dem Kegel, das Werk stand 2093 m zu tief, :4496 16.12.)
    static ereignisFussY(hoeheY, formT, rand) {
        return hoeheY - (Number.isFinite(formT) ? formT : 0) - rand;
    }
    // (rein, A155) DER NERV DES FUSSES: der Schlot des Werks (y0 + feld0) gegen den Boden des Gesetzes am Schlot, sobald das Gesetz
    // die Form trägt — Schwelle 5 m (ein Stockwerk; Zeile A155); still sonst
    // DIE GÜSSE DES EREIGNISSES (A168, Schöpfer 16.12.: „einfach überschreiben statt synergetisieren“): das Werk nennt seine Güsse
    // als FUNKTION der Welt-Uhr (`W.guesse(p, t)` → [{ x, z m im Werk-Raum, Q m³/s, tau s, hang, h s vor t }]); die Welt legt sie an
    // den Ort des Werks und gibt sie dem EINEN Lava-Buch (feld-leben `_lavaGuesse`: Zungen, Decke, Licht, Kontakt) — keine Tat wird
    // geschrieben. Ein GEDÄCHTNIS: sein Schlüssel trägt Ort, Güsse und Erbgut; der Beginn steht als Welt-Stunde (das h der Tat), so
    // steht der Strom nach einem Sprung der Uhr wie kalt gerechnet. Ohne `guesse` an der Seite zeichnet die Welt keinen Strom.
    _ereignisGuesseSetzen(R, p) {
        const f = R.W && R.W.guesse;
        const roh = typeof f === "function" ? f.call(R.W, p, p.t) : null;
        const L = Array.isArray(roh) ? roh : [];
        const erbgut = this._gelaende().erbgut;
        const k = `${R.x},${R.z}@` + L.map((g) => `${g.x},${g.z},${g.Q},${g.tau},${g.hang},${g.b},${g.d},${g.L}`).join("|"); // prettier-ignore
        const M = R.guesse;
        if (M && M.k === k && M.erbgut === erbgut) return;
        const [G, sS, jetzt] = [
            globalThis.__gelaendeCore,
            AnazhRealm.WELT_GESETZ_ERDE.kalender.stundeS,
            this._weltStunde(),
        ];
        const liste = [];
        for (const g of L) {
            // DER NERV DES GUSSES (`ereignisGussRiss`, O(1) je neuer Guss): ein Guss ohne Ort, Rate, Dauer oder Beginn bricht laut
            const riss = AnazhRealm.ereignisGussRiss(g);
            if (riss) {
                this._bruchMelden(`EREIGNIS ${R.g}: ${riss} · Täter die Seite (W.guesse) oder stamm/studio-bruecke.js _ereignisGuesseSetzen`); // prettier-ignore
                continue;
            }
            const [x, z] = [R.x + g.x, R.z + g.z];
            const S = (dx, dz) => this._voxelSurfaceY(x + dx, z + dz);
            // der Hang des Werks gilt; nennt es keinen, der Hang am Ort wie beim Guss der Hand (`_lavaGiessen`, `lavaStromHang`)
            const hang = Number.isFinite(g.hang) ? g.hang : G.lavaStromHang(S(8, 0) - S(-8, 0), S(0, 8) - S(0, -8), 16);
            const y = Math.round(S(0, 0) * 100) / 100;
            const h = Math.round((jetzt - g.h / sS) * 1e4) / 1e4;
            const a = { tat: "lava", quelle: `ereignis ${R.g}`, x, z, y, wasser: this._nassAt(x, z) ? 1 : 0, h, Q: g.Q, tau: g.tau, hang }; // prettier-ignore
            // die Gestalt des Werks (Breite b, Dicke d, Länge L am Ende der Dauer, m, freiwillig): lavaStrom liest sie, ohne sie die Rinne
            if (g.b > 0) Object.assign(a, { b: g.b, d: g.d, L: g.L });
            const bruch = G.lavaStromGestaltHaelt(G.lavaStrom(a, a.tau), a); // der Nerv der Gestalt, O(1) je neuem Guss
            if (bruch) this._bruchMelden(`EREIGNIS ${R.g}: ${bruch} · Täter gelaende-core.js lavaStrom`);
            liste.push(a);
        }
        R.guesse = { k, erbgut, liste };
        this._lavaTaktT = -Infinity; // der nächste Takt der Lava malt den neuen Satz (`_lavaTakt`)
    }
    // Ein Guss des Werks ist gültig mit endlichem Ort, Q > 0, tau > 0 und Beginn h ≥ 0 (s vor t) → null, sonst der Riss
    static ereignisGussRiss(g) {
        if (!g || !Number.isFinite(g.x) || !Number.isFinite(g.z)) return `Guss ohne Ort (x ${g && g.x}, z ${g && g.z})`;
        if (!(g.Q > 0) || !(g.tau > 0)) return `Guss ohne Rate oder Dauer (Q ${g.Q} m³/s, tau ${g.tau} s)`;
        if (!(g.h >= 0)) return `Guss ohne Beginn vor t (h ${g.h} s)`;
        const gestalt = [g.b, g.d, g.L].filter((v) => v !== undefined);
        if (gestalt.length && !(gestalt.length === 3 && gestalt.every((v) => v > 0 && Number.isFinite(v))))
            return `Guss mit halber Gestalt (b ${g.b}, d ${g.d}, L ${g.L} m — alle drei > 0 oder keine)`;
        return null;
    }
    static ereignisFussBruch(y0, feld0, boden) {
        const d = y0 + feld0 - boden;
        return Math.abs(d) <= 5 ? null : `der Schlot des Werks steht ${d.toFixed(1)} m neben dem Boden am Schlot (Schwelle 5 m) — y0 ${y0.toFixed(1)} · feld0 ${feld0.toFixed(1)} · Boden ${boden.toFixed(1)} · Täter stamm/studio-bruecke.js ereignisFussY oder der Anker (gelaende-boden.js _gelaendeFormRufen)`; // prettier-ignore
    }
    static _entwurfNeubauRiss(msSeit, fensterVor, fenster) {
        if (msSeit == null || !(msSeit < 60000)) return null;
        return `Neubau ${(msSeit / 1000).toFixed(1)} s nach dem letzten Bau (Schwelle: 0 je Minute im laufenden Ausbruch, Satz 8) · Fenster ${fensterVor} → ${fenster} — Täter stamm/studio-bruecke.js _entwurfEreignisTakt (der Schlüssel des Fensters) oder aktiv() der Seite`; // prettier-ignore
    }
    // DER LADER DER WELT-SEITEN (A161): Kern-Block + Welt-Block jeder Seite am Anschluss, deren VORKOMMEN die Art nennt — ein
    // GEDÄCHTNIS am sha (ein neuer sha ist ein neuer Import, derselbe kein Griff); gelaende-boden _gelaendeFormRufen und der Rufer
    // der Fläche und der Rufer der Linie (wasser-hydro _linieSeitenLesen) lesen ihn, kein zweiter Lader → [{ g, sha, K, W, V, Vs,
    // block, namen }] (V das erste, Vs jedes Vorkommen der Art)
    // NICHT LESBAR IST NICHT „KEINE SEITE“ (A157, :4496 16.12.: die Folge stellte den Baum um, die Seite fehlte einen Augenblick, der
    // Rufer der Linie las „keine Seite der Art linie“ und der ganze Fluss fiel ohne Wort): antwortet die Seite nicht, gilt ihr zuletzt
    // gelesener sha weiter, der Bruch wird laut, und der nächste Ruf fragt sie wieder
    // EIN LESEN FÜR ALLE RUFER (A162, OMEN 16.12.: das Glied Form der Reise las 23 Seiten nacheinander, 6 370 ms, und Querschnitt
    // und Fläche lasen dieselben 2,2 MB gleich danach noch einmal): die Seiten gehen nebeneinander, ein Rufer, der kommt, während
    // ein Lesen läuft, nimmt dessen Ergebnis — ein Gedächtnis nur für die Dauer des Lesens, danach fragt der nächste Ruf neu
    _entwurfSeitenRoh() {
        if (this._entwurfSeitenRohLauf) return this._entwurfSeitenRohLauf;
        // wer liest, während der Zug noch Seiten einträgt, liest eine halbe Liste — der Zug stößt an seinem Ende (A159)
        const gs = [...(this._entwurfSeiten || new Map()).keys()].sort();
        if (this._entwurfSeitenZug && this._entwurfSeitenHalb === false) this._entwurfSeitenHalb = gs.length;
        const lies = (g) =>
            fetch("/artifacts/entwurf/" + g + "/index.html", { cache: "no-store" }).then(
                (r) =>
                    r.ok ? r.text().then((html) => ({ g, html })) : { g, html: null, riss: "antwortet " + r.status },
                (e) => ({ g, html: null, riss: "liest nicht — " + ((e && e.message) || e) })
            );
        const lauf = (this._entwurfSeitenRohLauf = Promise.all(gs.map(lies)).finally(() => {
            if (this._entwurfSeitenRohLauf === lauf) this._entwurfSeitenRohLauf = null;
        }));
        return lauf;
    }
    async _entwurfWeltSeiten(art) {
        const SC = globalThis.__samenCore;
        const aus = [];
        const roh = await this._entwurfSeitenRoh();
        // der Zeuge der halben Liste (A159): wie viele Seiten diese Art zuletzt las — der Nerv vergleicht mit dem Verzeichnis
        (this._entwurfGelesen || (this._entwurfGelesen = {}))[art] = roh.length;
        for (const { g, html, riss } of roh) {
            const S = await this._entwurfWeltLesen(g, art, html, riss);
            if (!S) continue;
            const Vs = SC.entwurfVorkommen(S.W).filter((v) => v.art === art);
            if (Vs.length) aus.push(Object.assign({ V: Vs[0], Vs }, S));
        }
        return aus;
    }
    // DER EINGANG DER WELT-SEITE (A155, :4496 16.12.: nach der Landung der Seite fluss trug das Verzeichnis den neuen Stand, die Linie
    // zeichnete weiter mit dem alten, und nach dem Tausch der Vulkan-Seite blieb der Ausbruch weg — der Tausch las nur den Kern-Block,
    // ein neuer Welt-Block hieß „unverändert“, und keiner der Rufer erfuhr ihn): EINE Stelle, an der ein sha in das Gedächtnis der
    // Welt-Seiten (`_entwurfWeltGed`) eintritt — `_entwurfWeltSeiten` jeder Art, der Lader der Seiten und der Tausch lesen hier, und
    // ein NEUER sha einer gehaltenen Seite ruft jede Art (`_entwurfSeitenRufen`). `art` (oder null) spart den Import einer Seite, deren
    // Welt-Block die Art nicht nennt; `html` (oder `riss`) reicht ein Lader, der die Seite schon las (`_entwurfSeitenRoh`); dieselben
    // Zeichen sind derselbe sha (`_entwurfWeltHtml`, A162): kein Schnitt, kein Hash → S { g, sha, K, W, block, namen } oder null
    async _entwurfWeltLesen(g, art = null, html = null, riss = null) {
        const SC = globalThis.__samenCore;
        const M = this._entwurfWeltGed || (this._entwurfWeltGed = new Map());
        const H = this._entwurfWeltHtml || (this._entwurfWeltHtml = new Map());
        if (html == null && riss == null)
            try {
                const r = await fetch("/artifacts/entwurf/" + g + "/index.html", { cache: "no-store" });
                if (r.ok) html = await r.text();
                else riss = "antwortet " + r.status;
            } catch (e) {
                riss = "liest nicht — " + ((e && e.message) || e);
            }
        let S = M.get(g);
        if (html == null) {
            this._bruchMelden(`ENTWURF-SEITE ${g}: ${riss} — ${S ? `der zuletzt gelesene Stand sha ${S.sha} gilt weiter` : "noch kein Stand gelesen"}, der nächste Ruf der Art ${art} fragt sie wieder · Täter der Anschluss (/artifacts/entwurf/${g}/index.html) oder die Folge, die den Baum umstellt`); // prettier-ignore
            return S || null;
        }
        if (S && H.get(g) === html) return S;
        const welt = SC.entwurfWeltBlock(html);
        if (welt == null || (art && !welt.includes(art))) return null;
        const block = SC.entwurfKernBlock(html) + "\n" + welt;
        const sha = await SC.entwurfKernHash(block);
        S = M.get(g); // ein zweiter Leser kann während des Hash eingetreten sein
        if (S && S.sha === sha) return (H.set(g, html), S);
        const namen = SC.entwurfBlockNamen(block);
        const url = URL.createObjectURL(new Blob([SC.entwurfModulQuelle(block, namen)], { type: "text/javascript" })); // prettier-ignore
        let law;
        try {
            law = await import(/* @vite-ignore */ url);
        } finally {
            URL.revokeObjectURL(url);
        }
        const E = SC.entwurfEinKern(law);
        const vor = M.get(g);
        H.set(g, html);
        if (vor && vor.sha === sha) return vor;
        S = { g, sha, K: E.K, W: E.W, block, namen };
        M.set(g, S);
        if (vor) this._entwurfSeitenRufen(g, vor.sha, sha);
        return S;
    }
    // JEDE ART ERFÄHRT DEN NEUEN STAND (A155): Form und Ereignis (gelaende-boden `_gelaendeFormStart`, der Anker trägt den sha), die
    // Fläche (`_entwurfFlaecheRufen`) und die Linie (wasser-hydro `_linieAnstoss` trägt `_entwurfSeitenN` im Schlüssel) — einmal je
    // Aufgabe, wie viele Seiten auch eintreten; jeder Rufer liest wieder über `_entwurfWeltSeiten`, derselbe sha ist kein Griff.
    // Danach prüft der Nerv `_entwurfRuferHaelt`, ob jeder gehaltene Stand den sha des Verzeichnisses trägt
    _entwurfSeitenRufen(g, vor, neu) {
        this.log(`ENTWURF-SEITE ${g}: Welt-Seite sha ${vor || "keiner"} → ${neu} — Form, Ereignis, Linie und Fläche lesen neu`, "INFO"); // prettier-ignore
        this._entwurfSeitenStoss();
    }
    // DER EINE STOSS (platz8, A159): ein neuer sha (`_entwurfSeitenRufen`) und jeder Eintritt in das Verzeichnis (`_entwurfSeiteLaden`)
    // kommen hier an; `_entwurfSeitenN` zählt einmal je Stoß, den Form, Fläche, Linie (Schlüssel `_linieAnstoss`), Ereignis und Himmel
    // (Schlüssel bild-himmel) lesen. Läuft der Zug der Seiten, sammelt er bis zu dessen Ende — wer kurz nacheinander gestoßen wird,
    // liest einmal
    _entwurfSeitenStoss() {
        if (this._entwurfSeitenZug) return void (this._entwurfRufenNachZug = true);
        if (this._entwurfRufenZug) return;
        this._entwurfRufenZug = setTimeout(() => {
            this._entwurfRufenZug = null;
            this._entwurfSeitenN = (this._entwurfSeitenN || 0) + 1;
            if (this._gelaendeFormStart) this._gelaendeFormStart();
            Promise.resolve(this._entwurfFlaecheRufen()).catch((e) => this._bruchMelden("FLAECHE: der Rufer warf nach dem neuen Stand — " + ((e && e.message) || e), e)); // prettier-ignore
            this._entwurfRuferNervIn(3);
        }, 0);
    }
    // der Nerv schaut 20 s nach dem Eintritt (die Rufer lesen asynchron; die Form wartet auf ihren Lauf) — läuft ein Rufer noch, schaut
    // er bis zu dreimal wieder, sonst einmal; passiv, kein Takt
    _entwurfRuferNervIn(n) {
        clearTimeout(this._entwurfRuferNervZug);
        this._entwurfRuferNervZug = setTimeout(() => {
            if (n > 1 && (this._linieLauf || this._gelaendeFormLauf || this._entwurfRufenZug))
                return this._entwurfRuferNervIn(n - 1);
            this._entwurfRuferHaelt();
        }, 20000);
    }
    // (rein, A155) DER NERV DER RUFER: jeder gehaltene Stand { art, g, sha } einer Seite, die das Verzeichnis kennt, trägt dessen sha —
    // sonst der Riss mit Art, Seite und beiden sha; still sonst. Schwelle 0 abweichende Rufer (Satz 8: der Schlüssel trägt jede Eingabe)
    static _entwurfRuferAbweichung(verz, rufer) {
        const f = rufer.filter((r) => r && verz.has(r.g) && verz.get(r.g) !== r.sha);
        return f.length ? `${f.length} Rufer ${f.length === 1 ? "hält" : "halten"} einen alten Stand: ${f.map((r) => `${r.art} ${r.g} sha ${r.sha} statt ${verz.get(r.g)}`).join(" · ")}` : null; // prettier-ignore
    }
    // (rein) DER SELBSTTEST: provoziert (die Linie fluss 0f20af8c30da gegen 0dd9563bdaf7 des Verzeichnisses, :4496 16.12.) feuert er,
    // gleich und ohne Eintrag im Verzeichnis schweigt er → [] oder die Liste der Fehler
    static _entwurfRuferSelbsttest() {
        const V = new Map([["fluss", "0dd9563bdaf7"]]);
        const f = [];
        if (!AnazhRealm._entwurfRuferAbweichung(V, [{ art: "linie", g: "fluss", sha: "0f20af8c30da" }])) f.push("fluss 0f20 gegen 0dd9 feuert nicht"); // prettier-ignore
        if (AnazhRealm._entwurfRuferAbweichung(V, [{ art: "linie", g: "fluss", sha: "0dd9563bdaf7" }])) f.push("gleicher sha feuert"); // prettier-ignore
        if (AnazhRealm._entwurfRuferAbweichung(V, [{ art: "flaeche", g: "moos", sha: "a" }])) f.push("Seite ohne Eintrag feuert"); // prettier-ignore
        // die halbe Liste (:4496 16.12.: die Linie las 9 von 23 Seiten und hielt „keine Seite der Art linie“)
        if (!AnazhRealm._entwurfLesungHalb(23, { linie: 9, gelaendeform: 23 })) f.push("Linie 9 von 23 feuert nicht");
        if (AnazhRealm._entwurfLesungHalb(23, { linie: 23, himmel: 23 })) f.push("volle Lesung feuert");
        return f;
    }
    // (rein, A159) DER NERV DER HALBEN LISTE: jede Art, die gelesen hat, las so viele Seiten, wie das Verzeichnis trägt — sonst der
    // Riss mit Art und beiden Zahlen; Schwelle 0 fehlende Seiten (die Liste ist ein Gedächtnis des Verzeichnisses, Satz 8)
    static _entwurfLesungHalb(n, gelesen) {
        const f = Object.entries(gelesen || {}).filter(([, k]) => k < n);
        return f.length ? `${f.map(([a, k]) => `${a} las ${k} von ${n} Seiten`).join(" · ")}` : null;
    }
    _entwurfRuferHaelt() {
        if (!AnazhRealm._entwurfRuferGeprueft) {
            AnazhRealm._entwurfRuferGeprueft = true;
            const f = AnazhRealm._entwurfRuferSelbsttest();
            if (f.length) this._bruchMelden(`ENTWURF-RUFER: der Nerv trägt nicht — ${f.join(" · ")}`);
        }
        const M = this._entwurfWeltGed;
        if (!M) return null;
        const verz = new Map([...M].map(([g, S]) => [g, S.sha]));
        const rufer = (this._linieSeiten || []).map((s) => ({ art: "linie", g: s.g, sha: s.sha }));
        if (this._ereignisWerk) rufer.push({ art: "ereignis", g: this._ereignisWerk.g, sha: this._ereignisWerk.sha });
        for (const R of (this._entwurfFlaeche || new Map()).values())
            rufer.push({ art: "flaeche", g: R.g, sha: R.sha });
        const riss = AnazhRealm._entwurfRuferAbweichung(verz, rufer);
        if (riss) this._bruchMelden(`ENTWURF-RUFER: ${riss} — er zeichnet mit dem alten Stand · Täter der Eingang (stamm/studio-bruecke.js _entwurfWeltLesen, _entwurfSeitenRufen) oder der Schlüssel des Rufers`); // prettier-ignore
        const halb = this._entwurfSeiten ? AnazhRealm._entwurfLesungHalb(this._entwurfSeiten.size, this._entwurfGelesen) : null; // prettier-ignore
        if (halb) this._bruchMelden(`ENTWURF-RUFER: halbe Liste — ${halb} · Täter der Stoß (stamm/studio-bruecke.js _entwurfSeitenStoss, _entwurfSeitenRoh) oder der Schlüssel des Rufers`); // prettier-ignore
        return riss || halb;
    }
    // DER RUFER DER ART FLÄCHE (A161, Vertrag artifacts/meister-1512/ergaenzer.md): WO die Art steht, rechnet die Welt in dem Buch,
    // das das VORKOMMEN nennt; WAS dort wächst, gibt der Entwurf — bindung aus Saat, Ort und Uhr der Welt, build im Werker (samen-core
    // entwurfWerkerQuelle), zeichne und bewege im Hauptfaden, kein Wort des Entwurfs im Stamm. Das Werk ist ein GEDÄCHTNIS am Schlüssel
    // g:sha:Stelle (Satz 8): gebaut, wenn das Auge eine neue Stelle sieht oder die Nähe eine Stufe springt, sonst nur bewege
    // DER NAMENSRAUM DES ENTWURFS: die Seite zeichnet gegen `three/webgpu` (ihre Import-Map), die Tür der Welt (vendor/three-bootstrap)
    // reicht nur eine Auswahl — MeshSSSNodeMaterial fehlte, zeichne warf im Hauptfaden still und der Takt bestellte 990 Bauten ohne
    // ein Bild. Dasselbe Modul derselben Map: Mesh, Stoffe und TSL sind dieselben Klassen wie die des Renderers (OMEN, 16.12.)
    _entwurfFlaecheRufen() {
        const drei = this._entwurfDreiP || (this._entwurfDreiP = import("three/webgpu"));
        return Promise.all([this._entwurfWeltSeiten("flaeche"), drei]).then(([seiten, D]) => {
            this._entwurfDrei = D;
            const SC = globalThis.__samenCore;
            const N = this.state.entwurfNaht || (this.state.entwurfNaht = {});
            const F = this._entwurfFlaeche || (this._entwurfFlaeche = new Map());
            for (const s of seiten) {
                N[s.g] = Object.assign({ sha: s.sha }, SC.entwurfTeile({ K: s.K, W: s.W }));
                const alt = F.get(s.g);
                if (alt && alt.sha === s.sha) continue;
                if (alt) this._entwurfFlaecheWeg(s.g);
                F.set(s.g, { g: s.g, sha: s.sha, K: s.K, W: s.W, buch: String(s.V.buch), um: s.V.um || null, block: s.block, namen: s.namen, werker: null, G: null, stelle: null, naehe: 0, baut: 0, minute: NaN, id: 0 }); // prettier-ignore
                this.log(`FLAECHE ${s.g}: Seite ${s.sha} am Rufer, die Welt ruft ${N[s.g].n} von ${N[s.g].m} Teilen${N[s.g].fehlt.length ? " (fehlt: " + N[s.g].fehlt.join(", ") + ")" : ""}${N[s.g].ohne.length ? " · die Seite trägt nicht: " + N[s.g].ohne.join(", ") : ""}`); // prettier-ignore
            }
            for (const g of [...F.keys()]) if (!seiten.some((s) => s.g === g)) this._entwurfFlaecheWeg(g);
            // ohne freigegebene Seite ruft der Rufer nichts und sagt es laut — einmal je Wechsel, nie je Lesung
            if (!seiten.length && !this._entwurfFlaecheLeer) this.log(`FLAECHE: keine freigegebene Seite trägt die Art flaeche im Welt-Block — der Rufer ruft nichts (${this._entwurfSeiten ? this._entwurfSeiten.size : 0} Seiten gelesen)`); // prettier-ignore
            this._entwurfFlaecheLeer = !seiten.length;
        });
    }
    // WO eine Fläche steht, liest der Rufer im Buch der Welt, das das VORKOMMEN nennt: die Tafel bildet den Namen des Gesetzes im
    // Kern (gelaende-core) auf seinen Leser im Stamm ab, (x, z) → Gewicht 0..1; ein Buch ohne Leser ist ein Bruch, nie ein Ersatz
    // moosDeckung: das Gewicht des Hangs (`_moosGewichtAt`) und am Fuß eines Körpers sein Nord-Schatten (`_koerperSchattenNord`:
    // Mauerfuß, Nordseite eines Steins, Stubben) als Nord-Anteil desselben Gesetzes (`_moosPunkt`) — der größere gilt
    _entwurfFlaecheWo(buch) {
        const moos = (x, z) => {
            const m = this._moosGewichtAt(x, z);
            const y = this._bodenSichtAt(x, z);
            const s = y === null ? 0 : this._koerperSchattenNord(x, z, y);
            if (!(s > 0)) return m;
            const p = this._moosPunkt(x, z, s);
            return p !== null && p > m ? p : m;
        };
        const LESER = { moosDeckung: moos };
        for (const n in LESER) if (buch.includes(n)) return LESER[n];
        return null;
    }
    _entwurfFlaecheWeg(g) {
        const R = this._entwurfFlaeche && this._entwurfFlaeche.get(g);
        if (!R) return;
        this._entwurfFlaeche.delete(g);
        if (R.werker) (R.werker.terminate(), URL.revokeObjectURL(R.url));
        if (!R.G) return;
        this.state.scene.remove(R.G);
        R.G.traverse(
            (o) => (o.geometry && o.geometry.dispose(), o.material && o.material.dispose && o.material.dispose())
        );
    }
    // die Bindung an einer Stelle: jede Größe aus dem Buch der Welt (das Ort-Gesetz gelaende-core `ortGesetz`, die Uhr, die Schwere,
    // die Saat) — was die Welt nicht gibt, trägt der Entwurf als seinen Wert (GROESSEN.wert)
    // die Adresse des Orts: die Saat der Welt und die Marke ihres Ort-Gesetzes (gelaende-core ortGesetz .marke, ein Gedächtnis je Teil)
    // — ein Gedächtnis auf (worldMeta, ort): je Bild zwei Vergleiche, gerechnet nur, wenn eine Reise eines von beiden tauscht
    // — und die Fassung der Form (A201): der Grund jeder Zelle liegt auf ihr, eine neue Form legt den Belag neu (der Leser „belagForm“)
    _entwurfFlaecheAdresse() {
        const m = this.state.worldMeta || null;
        const o = this._gelaende().ort;
        const f = AnazhRealm.fassung("form");
        const A = this._entwurfFlaecheAdr;
        if (A && A.m === m && A.o === o && A.f === f) return A.s;
        const s = AnazhRealm._saatVon(m || {}) + "|" + (o.marke || "") + "|" + f;
        this._entwurfFlaecheAdr = { m, o, f, s };
        return s;
    }
    _entwurfFlaecheW(x, y, z, nord) {
        const o = this._gelaende().ort;
        const k = o.klimaHeute;
        let saat = AnazhRealm._saatVon(this.state.worldMeta || {}) | 0;
        for (const c of String(o.marke || "")) saat = Math.imul(saat ^ c.charCodeAt(0), 16777619);
        return {
            ortSaat:
                1 + ((((saat * 73856093) ^ (Math.round(x) * 19349663) ^ (Math.round(z) * 83492791)) >>> 0) % 999983),
            niederschlagMm: k.niederschlagMm,
            // das Wort der Welt ganz: Jahr, Sommer und Winter am Ort (die Kühlung mit der Höhe, Ort-Gesetz) — die Seite rechnet
            // daraus Typ, Höhe und Breite des Werks (derive Hwerk, Rwerk), die Welt keine Größe des Mooses
            tJahrC: (k.sommer + k.winter) / 2 - o.kuehlungKJeM * Math.max(0, y),
            tSommerC: k.sommer - o.kuehlungKJeM * Math.max(0, y),
            tWinterC: k.winter - o.kuehlungKJeM * Math.max(0, y),
            nebel: o.wetter ? o.wetter.nebelQuote : undefined,
            wald: o.wuchs ? o.wuchs.wald : undefined,
            nord,
            hoeheM: y,
            g: Math.max(0, -this.state.gravity),
            saison: this.state.seasonPhase,
            stunde: this.state.timeOfDay,
            weltTag: this._weltTag(),
        };
    }
    // DER BELAG (A161, Koordinator 16.12.: „die Art FLÄCHE ist kein Gegenstand, sie ist ein Belag“): das Werk des Entwurfs ist eine
    // KACHEL, die überall liegt, wo das Gewicht des Buchs trägt — WAS dort liegt, ist eine Funktion der ZELLE (Satz 8, Koordinator
    // 16.12.: die Welt am Fuß → bindung → derive Hwerk, Rwerk), der Werker gießt EINMAL je Klasse (Typ × Stufe von Hwerk) und Stufe
    // (ein Guss, build der Seite), WO es liegt, rechnet die Welt je Zelle des Rasters der Werk-Breite der Art im Umkreis um das
    // Auge (`_entwurfBelagSuche`), und EIN Zeichnen je Klasse und Stufe legt den Guss an jede tragende Zelle mit eigener Drehung aus
    // ihrem Hash und dem Maß ihrer Zelle (samen-core `belagGuss`): nie ein Zeichnen je Werk. Die Nähe des Gusses ist eine Funktion
    // des Abstands der Zelle zum Auge (`belagSprosse`), sein Preis hängt am Schirm (`belagBudget`)
    // je Bild (dirigent-takt _loopRender): Zellen suchen unter der Frist; legen (und den Guss einer neuen Sprosse bestellen), wenn die
    // Liste der tragenden Zellen sich ändert oder das Auge einen Dezimeter geht; bewegen, wenn die Uhr eine Minute geht
    // DIE NÄHE IST EINE FUNKTION DES ABSTANDS (A161), DER PREIS HÄNGT AM SCHIRM: Sprosse, Nähe, Budget, Maß, Guss und Legen sind
    // reine Funktionen im Kern (samen-core belagSprosse · belagNaehe · belagBudget · belagMass · belagGuss · belagLegen, A189) — das
    // Skelett-Studio legt denselben Belag mit denselben; hier hält die Welt nur WO (Zellen) und WANN (Werker, Gedächtnis)
    _entwurfFlaecheTakt(cam) {
        const F = this._entwurfFlaeche;
        if (!F || !F.size || !cam) return;
        const SC = globalThis.__samenCore;
        for (const R of F.values()) {
            if (R.tot) continue;
            // ein Werk aus dem Guss vor dem heissen Tausch trägt den Werker und die Stufen des alten Takts: es geht ganz und kehrt neu
            if (R.werker && R.takt !== this._entwurfFlaecheTakt) {
                R.werker.terminate();
                if (R.url) URL.revokeObjectURL(R.url);
                R.werker = null;
                R.gussAdr = null;
            }
            if (!R.werker) {
                // die Fläche UM DAS AUGE (A221) steht überall, wo die Welt Boden zeichnet: sie fragt kein WO, keine Zelle
                if (R.um !== "auge" && !this._entwurfFlaecheWo(R.buch)) {
                    R.tot = true;
                    this._bruchMelden(`FLAECHE ${R.g}: das Buch „${R.buch}“ hat keinen Leser in der Welt (studio-bruecke _entwurfFlaecheWo) — WO die Fläche steht, rechnet niemand · Täter das VORKOMMEN der Seite oder der Rufer`); // prettier-ignore
                    continue;
                }
                R.url = URL.createObjectURL(new Blob([SC.entwurfWerkerQuelle(R.block, R.namen)], { type: "text/javascript" })); // prettier-ignore
                R.werker = new Worker(R.url, { type: "module" });
                R.takt = this._entwurfFlaecheTakt;
                R.augeWartet = 0;
                R.wartet = new Map();
                R.zellen = new Map();
                R.zelleWartet = new Map();
                R.zelleGuss = new Map();
                // wirft das Zeichnen der Antwort, geht das Werk laut — nie still bestellen, bis die Uhr der Welt steht
                R.werker.onmessage = (ev) => {
                    try {
                        this._entwurfFlaecheAntwort(R, ev.data);
                    } catch (e) {
                        R.tot = true;
                        this._bruchMelden(`FLAECHE ${R.g}: zeichne warf (${(e && e.message) || e}) — das Werk geht · Täter die Seite (zeichne) oder der Namensraum _entwurfDrei`, e); // prettier-ignore
                    }
                };
                R.werker.onerror = (ev) => ((R.tot = true), this._bruchMelden(`FLAECHE ${R.g}: der Werker brach (${ev.message}) · Täter samen-core entwurfWerkerQuelle oder die Seite`)); // prettier-ignore
                // DIE EINHEIT DES RASTERS: die Breite des Werks im Gesetz der Art ohne Ort (derive der Vorgaben der Seite) — eine Zahl
                // der Art, nie des Nullpunkts der Welt; Höhe und Breite jedes gelegten Werks trägt seine Zelle
                const d = R.um === "auge" ? null : R.K.derive({});
                R.breite = d ? 2 * d.Rwerk : 0;
                if (d && !(R.breite > 0)) {
                    R.tot = true;
                    this._bruchMelden(`FLAECHE ${R.g}: derive gibt Rwerk ${d.Rwerk} — die Breite des Werks ist keine Länge · Täter die Seite (derive)`); // prettier-ignore
                    continue;
                }
            }
            // die Zellen tragen die ADRESSE des Orts (Saat der Welt · Marke des Ort-Gesetzes): eine Reise im selben Universum behält
            // Welt und Koordinaten, der Belag dort ist ein anderer (Satz 8, Koordinator 16.12.) — Zellen und Güsse fallen mit ihr
            const adr = this._entwurfFlaecheAdresse();
            if (R.gussAdr !== adr) {
                R.gussAdr = adr;
                R.guss = new Map();
                R.wartet.clear();
                R.zellen.clear();
                R.zelleWartet.clear();
                R.zelleGuss.clear();
                R.suche = null;
                R.augeWartet = 0;
                R.saat = 0;
                for (const c of adr.slice(0, adr.lastIndexOf("|")))
                    R.saat = Math.imul(R.saat ^ c.charCodeAt(0), 16777619); // die Saat ohne die Form (A201) // prettier-ignore
            }
            // das Auge der Welt: Öffnung und gezeichnete Pixel des Bilds (samen-core belagAuge, dasselbe im Skelett-Studio), an
            // denen die Sprosse ihre Nähe und ihren Preis misst
            const P = this._entwurfPixel(cam);
            Object.assign(R, globalThis.__samenCore.belagAuge(cam.fov, P.breite, P.hoehe));
            if (R.um === "auge") this._entwurfFlaecheAuge(R, cam, adr);
            else {
                this._entwurfBelagSuche(R, cam, adr);
                const aq = `${Math.round(cam.position.x * 10)},${Math.round(cam.position.y * 10)},${Math.round(cam.position.z * 10)}`; // prettier-ignore
                if (aq !== R.augeQ) ((R.augeQ = aq), (R.belagNeu = R.belagNeu || !!(R.suche && R.suche.fertig)));
                if (R.belagNeu) this._entwurfBelagLege(R, cam);
            }
            if (!R.G || !R.G.children.length) continue;
            const minute = Math.floor((this.state.timeOfDay || 0) * 1440);
            if (minute !== R.minute) {
                R.minute = minute;
                const uhr = { stunde: this.state.timeOfDay, saison: this.state.seasonPhase };
                for (const g of R.G.children) R.K.bewege(g, (R.W.bindung || R.K.bindung)(Object.assign({}, g.userData.wBelag, uhr))); // prettier-ignore
            }
        }
    }
    // EIN GUSS AN SEINER SPROSSE k: beim Werker bestellt an der Welt der Zelle, die ihn zuerst trägt — ihr Maß (H, R) ist der Bezug,
    // an dem jedes gelegte Werk auf dem Maß seiner eigenen Zelle steht (samen-core `belagGuss` sy, sr); das Auge im Rahmen des Werks
    _entwurfBelagBestelle(R, key, Z, k, pos, zk) {
        const D = 0.25 * 2 ** k;
        const SC = globalThis.__samenCore;
        const naehe = SC.belagNaehe(D, Z.H);
        const budget = SC.belagBudget(R.W, naehe, D, Z.R, R.pxProRad, R.schirmPx);
        const G = { key, zk, kl: Z.kl, w: Z.w, H: Z.H, R: Z.R, k, bau: null, baut: performance.now(), ms: 0 };
        R.guss.set(key, G);
        R.wartet.set(++R.id, { G, zk });
        R.werker.postMessage({ id: R.id, w: Z.w, naehe, auge: { pos, dir: [0, -1, 0], fov: R.fov, px: R.px, frei: true, budget } }); // prettier-ignore
        return G;
    }
    // der Guss der KLASSE an der fernen Sprosse k (≥ 3, ab 2 m: das Auge über der Mitte in D_k) — fehlt er, wird er bestellt, und
    // bis er steht, trägt die nächste fertige Sprosse derselben Klasse
    _entwurfBelagKlasse(R, Z, k) {
        const key = Z.kl + "@" + k;
        if (!R.guss.has(key)) this._entwurfBelagBestelle(R, key, Z, k, [0, 0.25 * 2 ** k, 0.0001], null);
        for (let i = 0; i < 5; i++)
            for (const j of [k + i, k - i]) {
                const G = j >= 3 && j <= 7 ? R.guss.get(Z.kl + "@" + j) : null;
                if (G && G.bau) return G;
            }
        return null;
    }
    // DIE ZELLEN DES BELAGS: das Raster der Werk-Breite b im Kreis von 30 m um den Schritt des Auges (3 m oder b) — je Zelle ein
    // Gedächtnis am Schlüssel Adresse@i:j (`_entwurfBelagZelle`), gesucht unter einer Frist: ein Zwanzigstel des letzten Bilds, mindestens 0,8 ms. Die
    // feste Frist band die Suche an die ZAHL der Bilder: bei der Ankunft (21 Bilder in 4,9 s, OMEN 17.12.) kamen 17 ms von den 26 ms
    // zusammen, die ihre 1 225 Zellen kosten, und kein Bild sah je das Moos. Ein Bild, dem die Frist schnitt, sucht im nächsten weiter. Am Ende die Liste der tragenden Zellen nach Abstand, `belagNeu` ruft das Legen
    _entwurfBelagSuche(R, cam, adr) {
        const WEIT = 30;
        const b = 2 * R.breite; // die Zelle zwei Werk-Breiten: ein Werk deckt ≤ ¼ der Zelle (Bartels 2018: Moos-Deckung ≤ 31 %)
        // WIE WEIT EIN WERK TRÄGT: so weit SEINE Höhe im Bild ≥ 1 px misst (Schirm-Fehler τ = 1 px, Luebke et al. 2003) — je Zelle an
        // ihrer eigenen Höhe, dahinter trägt der Stoff des Bodens allein; px je rad aus dem Auge der Welt
        const pxProRad = R.pxProRad;
        const schritt = Math.max(3, b);
        const px = cam.position.x;
        const pz = cam.position.z;
        // der Stand des gezeichneten Bodens gehört in den Schlüssel: ein Gang, der Zellen ohne Boden fand, kehrt wieder, sobald neuer
        // Boden steht — nie wartet die Suche auf das GANZE Fenster, nie bleibt eine Lücke still liegen
        // dieselbe Regung wie der Rufer der Linie (platz4, A157): jeder Schreiber des gezeichneten Bodens oder der Karte zählt sie
        const boden = (this._bodenRegung | 0) + (this._karteRegung | 0);
        const k = adr + "@" + Math.round(px / schritt) + ":" + Math.round(pz / schritt);
        // regt sich der Boden, sucht die Suche neu (ihre Zellen prüfen den Stempel ihres Bodens, `_belagKarte`); bis sie steht,
        // bleibt das gelegte Bild (das Legen ruft erst die fertige Suche)
        // die Antwort am selben Ort bleibt eine Antwort (`steht`): die Uhr des Bodens regt sich öfter, als die Suche je endete, und der
        // Takt las „sucht seine Zellen" stundenlang (16.12. moos-b daheim)
        let steht = false;
        if (R.suche && R.suche.k === k && (R.suche.fertig || R.suche.steht) && R.suche.boden !== boden)
            ((steht = true), (R.suche = null));
        if (!R.suche || R.suche.k !== k) {
            const n = Math.ceil(WEIT / b);
            R.suche = { k, x: px, z: pz, i0: Math.round(px / b), j0: Math.round(pz / b), n, q: 0, liste: [], fertig: false, ms: 0, luecke: 0, boden, steht }; // prettier-ignore
        }
        const U = R.suche;
        if (U.fertig) {
            this._flaecheTeileGeprueft();
            // DER NERV DES WARTENS (O(1) je Bild): gerufen, aber 0 Werke und Zellen ohne Boden — länger als die Ankunft (5 s)
            const riss = AnazhRealm._flaecheWarteRiss(U.liste.length, U.luecke, performance.now() - U.tFertig);
            if (riss && !U.gemeldet) {
                U.gemeldet = true;
                this._bruchMelden(`FLAECHE ${R.g}: ${riss} · Täter der gezeichnete Boden (gelaende-boden _bodenSichtAt) oder stamm/studio-bruecke.js _entwurfBelagSuche`); // prettier-ignore
            }
            return;
        }
        if (R.zellen.size > 40000) R.zellen.clear();
        const W = this._entwurfFlaecheWo(R.buch);
        const GK = globalThis.__gelaendeCore;
        // DIE SUCHE GEHT VOM AUGE NACH AUSSEN (Satz 8: nach dem Sprung steht im ersten Bild die feine Sprosse): die Zellen in der
        // Folge ihres Abstands (`_belagSpirale`); ist der Kreis der nahen Sprossen (k ≤ 2 bis 2 m, mit der Werk-Breite und dem Schritt
        // der Suche 2 m + schritt) ganz gesucht, legt das Legen schon — bis hier lief das Quadrat Zeile um Zeile, die Zellen unter dem
        // Auge kamen in der Mitte der Frist, gelegt wurde erst am Ende (16.12. OMEN: 40 401 Zellen, 0 nahe Güsse im Bild nach dem Sprung)
        const spirale = AnazhRealm._belagSpirale(U.n);
        const nahR2 = ((2 + schritt) / b) ** 2;
        const t0 = performance.now();
        const q0 = U.q;
        const letzt = this._uhr && this._uhr.letzt;
        const frist = Math.min(10, Math.max(0.8, ((letzt && letzt.frameMs) || 0) / 20)); // 10 ms: RAIL, Arbeit je Bild
        while (U.q < spirale.length / 2) {
            if (U.q > q0 && (U.q & 7) === 0 && performance.now() - t0 > frist)
                return void (U.ms += performance.now() - t0);
            const di = spirale[2 * U.q];
            const dj = spirale[2 * U.q + 1];
            if (!U.nah && di * di + dj * dj > nahR2) ((U.nah = true), (R.belagNeu = true));
            const i = U.i0 + di;
            const j = U.j0 + dj;
            U.q++;
            const zk = adr + "@" + i + ":" + j;
            let Z = R.zellen.get(zk);
            // der Boden unter dem Fuß wurde neu gezeichnet (Stufe, Tausch, Neubau): das Gedächtnis fällt, die Zelle liest neu
            if (Z && Z.karte !== this._belagKarte(Z.x, Z.z)) Z = undefined;
            if (Z === undefined) {
                Z = this._entwurfBelagZelle(R, W, GK, i, j);
                if (Z !== undefined)
                    R.zellen.set(zk, Z); // ohne gezeichneten Boden kein Gedächtnis: die Zelle fragt wieder
                else U.luecke++;
            }
            if (!Z) continue;
            const ab = Math.hypot(Z.x - U.x, Z.z - U.z);
            if (ab <= Math.min(WEIT, Math.max(b, Z.H * pxProRad))) U.liste.push({ Z, ab, k: zk });
        }
        U.ms += performance.now() - t0;
        U.liste.sort((a, c) => a.ab - c.ab);
        U.fertig = true;
        U.tFertig = performance.now();
        R.belagNeu = true;
    }
    // EINE ZELLE DES BELAGS (i, j) — eine Funktion von Saat, Adresse und Ort, nie vom Auge: ihr Fuß gejittert aus dem Hash, das
    // Gewicht des Buchs × das Licht am Boden (1 − Deckung der Wiese, `_wieseDeckungAt`); unter LICHT_MIN steht keine Fläche — van
    // der Wal, Pearce & Brooker 2005 (Oecologia 142:159): unter dichter Grasnarbe fällt das Licht der Moosschicht auf ≈ ein Viertel,
    // die Biomasse des Polsters um bis zu 76 % → 0,24. Die Zelle trägt ihr Werk, wenn ein zweiter Hash unter der Dichte der Moos-Decke
    // liegt (gelaende-core moosPolsterDichte, dieselbe Zahl, die die Polster der Decke stellt). → null (trägt nicht) · undefined (noch
    // kein Boden) · { x, y, z, gw, licht, dreh }
    _entwurfBelagZelle(R, W, GK, i, j) {
        const b = 2 * R.breite;
        const h = (n) => {
            let v = Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(R.saat + n, 83492791);
            v = Math.imul(v ^ (v >>> 13), 1274126177);
            return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
        };
        const x = (i + (h(1) - 0.5) * 0.5) * b;
        const z = (j + (h(2) - 0.5) * 0.5) * b;
        // ohne gezeichneten Boden ist das Gewicht des Buchs kein Wert (`_moosGewichtAt` sagt dort 0): die Zelle bleibt ohne
        // Gedächtnis und fragt wieder, nie „trägt nicht“ — sonst stünde eine falsche Leere im Gedächtnis, bis es fällt
        const y = this._bodenSichtAt(x, z);
        if (y === null) return undefined;
        // unter dem Spiegel trägt kein Polster der Decke (Fund platz8 16.12.: eine Zelle 32,9 m unter Wasser bei -6793 3879)
        if (this._koerperWasser && this._koerperWasser(x, z, y) > y) return null;
        const wo = W(x, z);
        // das Licht nimmt dem Gewicht nur (≤ 1): trägt die Zelle schon ohne Wiese nicht, fragt sie die Wiese nie (43 µs je Frage, OMEN)
        if (!(wo > 0) || !(h(0) < GK.moosPolsterDichte(wo))) return null;
        const licht = 1 - this._wieseDeckungAt(x, z);
        if (!(licht >= 0.24)) return null;
        const gw = wo * licht;
        if (!(h(0) < GK.moosPolsterDichte(gw))) return null;
        // DAS MASS DES WERKS IST EINE FUNKTION DER ZELLE (Satz 8, Koordinator 16.12.): die Welt am Fuß — Klima mit der Kühlung der
        // Höhe, Saat des Orts — durch bindung und derive der Seite zu Hwerk und Rwerk, nie das Auge beim ersten Besuch
        const fw = this._entwurfFlaecheW(x, y, z, 0);
        const m = globalThis.__samenCore.belagMass(R.K, R.W, (R.W.bindung || R.K.bindung)(fw), fw);
        if (!m) {
            R.tot = true;
            this._bruchMelden(`FLAECHE ${R.g}: derive gibt an ${x.toFixed(1)} ${z.toFixed(1)} kein Maß des Werks (Hwerk, Rwerk) — die Zelle trägt keine Länge · Täter die Seite (bindung, derive)`); // prettier-ignore
            return null;
        }
        // das Werk liegt dem Hang an: die Neigung des gezeichneten Bodens über die halbe Werk-Breite (Ost−West, Nord−Süd), der Rest
        // ist die Krümmung, um die der Rand des Werks unter den Grund taucht oder über ihm schwebt
        const r = m.R;
        const yO = this._bodenSichtAt(x + r, z);
        const yW = this._bodenSichtAt(x - r, z);
        const yN = this._bodenSichtAt(x, z + r);
        const yS = this._bodenSichtAt(x, z - r);
        if (yO === null || yW === null || yN === null || yS === null) return undefined;
        const gx = (yO - yW) / (2 * r);
        const gz = (yN - yS) / (2 * r);
        const S = { x, y, z, gw, licht, dreh: h(3) * 2 * Math.PI, gx, gz, krumm: (yO + yW + yN + yS) / 4 - y, w: m.w, H: m.H, R: m.R, kl: m.kl, karte: this._belagKarte(x, z) }; // prettier-ignore
        this._flaecheLichtHaelt(R, S);
        this._flaecheObenHaelt(R, S);
        return S;
    }
    // (rein) DIE FOLGE DER SUCHE: die Versätze (di, dj) des Quadrats ±n nach Abstand zur Mitte, einmal je n (Int16, n ≤ 16 383)
    static _belagSpirale(n) {
        const M = AnazhRealm._belagSpiralen || (AnazhRealm._belagSpiralen = new Map());
        let s = M.get(n);
        if (s) return s;
        const seite = 2 * n + 1;
        const q = new Uint32Array(seite * seite);
        const D = new Uint32Array(seite * seite);
        for (let k = 0; k < q.length; k++) ((q[k] = k), (D[k] = ((k % seite) - n) ** 2 + (((k / seite) | 0) - n) ** 2));
        q.sort((a, c) => D[a] - D[c] || a - c);
        s = new Int16Array(2 * q.length);
        for (let k = 0; k < q.length; k++) ((s[2 * k] = (q[k] % seite) - n), (s[2 * k + 1] = ((q[k] / seite) | 0) - n));
        M.set(n, s);
        return s;
    }
    // DER STEMPEL DES BODENS AM FUSS (Satz 8: ein Gedächtnis trägt jede Eingabe im Schlüssel): die Nummer der Höhen-Karte des Chunks,
    // der dort zeichnet — gelaende-chunks baut sie je Bau neu (Stufe, Tausch, Neubau), ihre Nummer wechselt mit ihr; 0 ohne Karte
    _belagKarte(x, z) {
        const vc = this.state.voxelChunks;
        if (!vc) return 0;
        const span = this._voxelChunkConfig(0).span;
        const E = vc.get(`${Math.floor(x / span)},${Math.floor(z / span)}`);
        const m = E && E.surfMap;
        if (!m) return 0;
        const N = this._belagKarten || (this._belagKarten = { ids: new WeakMap(), n: 0 });
        let id = N.ids.get(m);
        if (!id) N.ids.set(m, (id = ++N.n));
        return id;
    }
    // DER NERV DER OBERKANTE (A161, passiv, O(1) auf der gewählten Zelle): das gelegte Werk steht mit SEINER Höhe über dem gezeichneten
    // Boden — Oberkante = H_Werk − |Krümmung des Grunds über das Werk| ≥ 1 cm (Koordinator 16.12.), für Rasen unter 2 cm die halbe Höhe
    // (Syntrichia 0,2–1 cm, Flora of North America). Reißt es, liegt das Polster im Boden oder nur seine Platte ist zu sehen
    static _flaecheObenRiss(H, krumm) {
        const oben = H - Math.abs(krumm);
        const soll = Math.min(0.01, 0.5 * H);
        if (oben >= soll) return null;
        return `Oberkante ${(oben * 100).toFixed(2)} cm über dem Boden (H_Werk ${(H * 100).toFixed(2)} cm, Krümmung ${(krumm * 100).toFixed(2)} cm, Schwelle ${(soll * 100).toFixed(2)} cm)`; // prettier-ignore
    }
    // DER NERV DES FUSSES (A161): der Fuß des nächsten Werks liegt höchstens 25 cm neben dem jetzt gezeichneten Boden — die Schwelle
    // des Stands (gate:koerper-stand K6: 25 cm neben dem gezeichneten Boden ist ein Fehl-Stand). Reißt es, trägt das Gedächtnis der
    // Zelle einen Boden, der nicht mehr gezeichnet ist (16.12. OMEN: Fuß 15,5 m unter dem Auge bei 0,7 m Augenhöhe → Sprosse 5 statt 1)
    static _flaecheFussRiss(fuss, boden) {
        if (typeof boden !== "number" || !Number.isFinite(boden)) return null; // kein Boden gezeichnet: nichts zu vergleichen
        const d = fuss - boden;
        if (Math.abs(d) <= 0.25) return null;
        return `Fuß des nächsten Werks ${d.toFixed(2)} m neben dem gezeichneten Boden (${fuss.toFixed(2)} gegen ${boden.toFixed(2)}, Schwelle 0,25 m)`; // prettier-ignore
    }
    // der Selbsttest des Nervs: provoziert feuert er, ohne Bruch schweigt er
    static _flaecheObenSelbsttest() {
        const f = [];
        if (!AnazhRealm._flaecheObenRiss(0.002, 0.003)) f.push("ein Rasen 2 mm unter 3 mm Krümmung schweigt");
        if (!AnazhRealm._flaecheObenRiss(0.016, 0.012)) f.push("ein Polster 16 mm unter 12 mm Krümmung schweigt");
        if (!AnazhRealm._flaecheObenRiss(NaN, 0)) f.push("ein Werk ohne Höhe schweigt");
        if (AnazhRealm._flaecheObenRiss(0.02, 0.001)) f.push("ein Polster 20 mm auf ebenem Grund feuert");
        if (AnazhRealm._flaecheObenRiss(0.004, 0)) f.push("ein Rasen 4 mm auf ebenem Grund feuert");
        // Mutante „Fuss -5.0 neben Boden 9.8“: der Fuß aus einem Gedächtnis, dessen Boden neu gezeichnet ist
        if (!AnazhRealm._flaecheFussRiss(-5.0, 9.8)) f.push("ein Fuß 14,8 m unter dem Boden schweigt");
        if (AnazhRealm._flaecheFussRiss(9.9, 9.8)) f.push("ein Fuß 10 cm über dem Boden feuert");
        if (AnazhRealm._flaecheFussRiss(9.8, null)) f.push("ein Fuß ohne gezeichneten Boden feuert");
        return f;
    }
    _flaecheObenHaelt(R, S) {
        if (!AnazhRealm._flaecheObenGeprueft) {
            AnazhRealm._flaecheObenGeprueft = true;
            const f = AnazhRealm._flaecheObenSelbsttest();
            if (f.length) this._bruchMelden(`FLAECHE: der Nerv _flaecheObenHaelt trägt nicht — ${f.join(" · ")} · Täter stamm/studio-bruecke.js _flaecheObenRiss`); // prettier-ignore
        }
        const riss = AnazhRealm._flaecheObenRiss(S.H, S.krumm);
        if (!riss) return true;
        this._bruchMelden(`FLAECHE ${R.g}: Polster an ${S.x.toFixed(1)} ${S.z.toFixed(1)} — ${riss} · Täter stamm/studio-bruecke.js _entwurfBelagZelle oder die Seite (derive Hwerk)`); // prettier-ignore
        return false;
    }
    // DER NERV DES LICHTS (A161, passiv, O(1) auf der gewählten Zelle): eine Fläche steht nie, wo das Licht am Boden unter
    // LICHT_MIN liegt (van der Wal 2005, 0,24) — reißt es, legt der Rufer ein Polster unter dichte Wiese
    _flaecheLichtHaelt(R, S) {
        if (S.licht >= 0.24) return true;
        this._bruchMelden(
            `FLAECHE ${R.g}: Polster unter dichter Wiese an ${S.x.toFixed(1)} ${S.z.toFixed(1)} — Licht am Boden ${S.licht.toFixed(2)} (Schwelle 0,24, van der Wal 2005) · Täter stamm/studio-bruecke.js _entwurfBelagZelle`
        );
        return false;
    }
    // trägt der Rufer einer Fläche das Moos? — liegt sein Belag, rechnet die Welt die Größe des Mooses nur noch im Gesetz der Seite:
    // die alten Polster der Decke (`_tickMoosNah`, gelaende-core moosPolster) stellen keine Stelle mehr, EIN Rechner der Größe
    _entwurfFlaecheTraegt() {
        if (!this._entwurfFlaeche) return false;
        for (const R of this._entwurfFlaeche.values()) if (!R.tot && R.G && R.um !== "auge") return true;
        return false;
    }
    // steht eine Fläche UM DAS AUGE (A221: Bodenhaut, Schnee, Laub, Asche)? — dann trägt SIE den Boden am Auge: Nah-Wiese und
    // Nah-Streu (stamm/vegetation-wiese.js) zeichnen dort nicht, EIN Gesetz für Gras und Streu
    _entwurfHautTraegt() {
        if (!this._entwurfFlaeche) return false;
        for (const R of this._entwurfFlaeche.values()) if (!R.tot && R.G && R.um === "auge") return true;
        return false;
    }
    // wo die Haut um das Auge steht, kleidet EIN Werk den Boden: Nah-Wiese und Nah-Streu gehen nicht (der Takt fragt hier), ihre
    // Senken ruhen unsichtbar; fällt die Haut, stehen sie wieder (niemand sonst schreibt ihr `visible`)
    _entwurfHautDeckt() {
        const deckt = this._entwurfHautTraegt();
        if (deckt === !!this._hautDeckte) return deckt;
        this._hautDeckte = deckt;
        for (const s of [this.state.nahWiese, this.state.nahStreu])
            for (const a of s && s.senken ? s.senken.values() : []) if (a.mesh) a.mesh.visible = !deckt;
        return deckt;
    }
    // DIE FLÄCHE UM DAS AUGE (A221) bestellt ihren Bau: neu nach dem Weg der Seite (samen-core flaecheAugeNeu), höchstens einer
    // beim Werker, das alte Werk steht, bis das neue da ist. Der Hauptfaden liest nur den Boden der Welt an den Knoten der Gitter
    // (samen-core flaecheAugeGitter, 4 × 441 Lesungen `_bodenSichtAt`); die Augenhöhe über diesem Boden reicht er dem Werker, der
    // sie auf den Boden des Kerns stellt und danach jeden Punkt auf den der Welt (flaecheAufBoden). Die Saat ist die der Adresse,
    // nie die des Meters: das Muster liegt an der Welt und springt nicht mit dem Schritt
    _entwurfFlaecheAuge(R, cam, adr) {
        if (R.augeWartet) return;
        const SC = globalThis.__samenCore;
        const x = cam.position.x;
        const z = cam.position.z;
        const yb = this._bodenSichtAt(x, z);
        if (typeof yb !== "number") return; // keine Karte des Bodens unter dem Auge: nichts, worauf die Haut läge
        const he = Math.max(0.02, cam.position.y - yb);
        const pix = 1 / R.pxProRad;
        const B = R.augeBau;
        if (B && B.adr === adr && !SC.flaecheAugeNeu(B, x, z, he, pix)) return;
        const t0 = performance.now();
        const gitter = SC.flaecheAugeGitter(x, z);
        const { welt, leer } = SC.flaecheAugeWelt(gitter, (gx, gz) => this._bodenSichtAt(gx, gz));
        const w = this._entwurfFlaecheW(x, Math.round(yb / 10) * 10, z, 0);
        w.ortSaat = 1 + ((R.saat >>> 0) % 999983);
        R.augeBau = {
            x,
            z,
            he,
            pix,
            adr,
            leer,
            msLesen: +(performance.now() - t0).toFixed(1),
            baut: performance.now(),
        };
        R.augeWartet = ++R.id;
        R.wartet.set(R.id, { auge: true, B: R.augeBau, w });
        R.werker.postMessage({ id: R.id, w, naehe: 1, auge: { pos: [x, 0, z], fov: R.fov, px: R.px }, boden: { he, gitter, welt } }, welt.map((a) => a.buffer)); // prettier-ignore
    }
    // die Antwort des Werkers für die Fläche um das Auge: EIN zeichne mit den Stoffen der ersten (T bleibt, die Seite merkt ihre
    // Stoffe an T), das neue Werk ersetzt das alte im selben Bild
    _entwurfFlaecheAugeLege(R, auf, a) {
        R.augeWartet = 0;
        if (a.fehler) {
            R.tot = true;
            this._bruchMelden(`FLAECHE ${R.g}: build um das Auge warf im Werker — ${a.fehler.split("\n")[0]} · Täter die Seite (build, feld) oder samen-core flaecheAufBoden`); // prettier-ignore
            return;
        }
        const t0 = performance.now();
        const SC = globalThis.__samenCore;
        const D = this._entwurfDrei;
        const sd = this._sonnenRichtung();
        const umwelt = { licht: this._atmoE0Bild / __weltLicht.e0(1), sonne: [sd.x, sd.y, sd.z] };
        const T = R.augeT || (R.augeT = { THREE: D, tsl: D.TSL, TSL: D.TSL, cache: {} });
        T.umwelt = umwelt;
        T.sonne = umwelt.sonne;
        const g = R.K.zeichne(a.bau, T, null);
        const P = SC.entwurfPufferFalten(g, D);
        if (P.riss && !g.userData.riss) g.userData.riss = P.riss;
        g.userData.wBelag = auf.w;
        const Z = Array.isArray(R.W.ZEICHNET) ? R.W.ZEICHNET : null;
        let tri = 0;
        const gezeichnet = new Set();
        const null0 = [];
        g.traverse((m) => {
            if (m.userData && m.userData.grund && m.name) null0.push(m.name);
            if (!m.isMesh) return;
            m.visible = !Z || Z.includes(m.name);
            const geo = m.geometry;
            const k = geo.isInstancedBufferGeometry ? geo.instanceCount : m.isInstancedMesh ? m.count : 1;
            const n = ((geo.index ? geo.index.count : geo.attributes.position.count) / 3) * k;
            if (m.visible && n > 0) ((tri += n), gezeichnet.add(m.name));
        });
        const gebaut = new Set();
        for (const S of a.bau.schichten) if (S.dreiecke > 0 && (!Z || Z.includes(S.name))) gebaut.add(S.name);
        this._flaecheTeileGeprueft();
        const teileRiss = AnazhRealm._flaecheTeileRiss(gebaut, gezeichnet);
        if (teileRiss && R.teileRiss !== teileRiss) this._bruchMelden(`FLAECHE ${R.g}: um das Auge — ${teileRiss} · Täter stamm/studio-bruecke.js _entwurfFlaecheAugeLege (Namen der Schichten gegen ZEICHNET)`); // prettier-ignore
        R.teileRiss = teileRiss;
        const G = new D.Group();
        G.name = "flaeche-" + R.g;
        G.add(g);
        this.state.scene.add(G);
        const alt = R.G;
        if (alt) {
            if (alt.parent) alt.parent.remove(alt);
            alt.traverse((o) => o.geometry && o.geometry.dispose());
        }
        R.G = G;
        // die Sicht-Tiefe liest die Lage einer Schar nur aus im0..im3 (stamm/bild-tiefe.js:335); ein InstancedMesh trägt sie in
        // instanceMatrix oder im Fuß-Feld a0 — sie zeichnet ohne Haufen-Schnitt, bis bild-tiefe sie liest (bodenhaut gras: Wurf 1 -> 0)
        const ohneLage = (o) => !o.geometry.attributes.im0 && (o.isInstancedMesh || Object.values(o.geometry.attributes).some((a) => a.isInstancedBufferAttribute || (a.isInterleavedBufferAttribute && a.data.isInstancedInterleavedBuffer))); // prettier-ignore
        G.traverse((o) => o.isMesh && !ohneLage(o) && this._sichtKoerper(o));
        // DER NERV DES FUSSES (O(1)): der nächste Halm unter den ersten 64 steht auf dem Boden, der JETZT gezeichnet ist
        const S0 = a.bau.schichten.find((s) => s.instanz && s.instanz.daten && s.instanz.daten.a0);
        if (S0) {
            const f = S0.instanz.daten.a0;
            let best = -1;
            let bd = Infinity;
            for (let o = 0; o < Math.min(f.length, 256); o += 4) {
                const d = Math.hypot(f[o] - auf.B.x, f[o + 2] - auf.B.z);
                if (d < bd) ((bd = d), (best = o));
            }
            const fussRiss = best >= 0 && AnazhRealm._flaecheFussRiss(f[best + 1], this._bodenSichtAt(f[best], f[best + 2])); // prettier-ignore
            if (fussRiss && !R.fussGemeldet) {
                R.fussGemeldet = true;
                this._bruchMelden(`FLAECHE ${R.g}: ${fussRiss} an ${f[best].toFixed(1)} ${f[best + 2].toFixed(1)} · Täter samen-core flaecheAufBoden oder stamm/studio-bruecke.js _entwurfFlaecheAuge (Boden der Gitter)`); // prettier-ignore
            }
        }
        R.minute = NaN;
        R.dreiecke = tri;
        const m = Z ? Z.length : gezeichnet.size;
        const bo = a.bau.boden || {};
        const msZeichne = +(performance.now() - t0).toFixed(1);
        R.stand = { um: "auge", werke: 1, teile: { alle: `${gezeichnet.size} von ${m}` }, gezeichnet: [...gezeichnet], null: null0, dreiecke: tri, punkte: bo.punkte, ohneBoden: bo.ohne, leerKnoten: auf.B.leer, msLesen: auf.B.msLesen, msZeichne, msHaupt: +(auf.B.msLesen + msZeichne).toFixed(1), msWerker: Math.round(performance.now() - auf.B.baut), auge: [Math.round(auf.B.x), Math.round(auf.B.z)], he: +auf.B.he.toFixed(2) }; // prettier-ignore
        (R.verlauf || (R.verlauf = [])).push(R.stand);
        if (R.verlauf.length > 6) R.verlauf.shift();
        let summe = tri;
        for (const R2 of this._entwurfFlaeche.values()) if (R2 !== R && R2.G && R2.dreiecke > 0) summe += R2.dreiecke;
        const riss = SC.entwurfFlaecheHaelt(summe / 1e6);
        if (riss && R.riss !== riss)
            this._bruchMelden(`FLAECHE ${R.g}: um das Auge: ${riss} · Täter die Seite (build)`);
        R.riss = riss;
        this.log(`FLAECHE ${R.g}: um das Auge (${R.stand.auge.join(" ")}, ${R.stand.he} m) Teile ${R.stand.teile.alle} [${R.stand.gezeichnet.join(", ")}]${null0.length ? " · das Gesetz setzt 0: " + null0.join(", ") : ""} — ${(tri / 1e3).toFixed(0)} k Dreiecke, ${bo.punkte} Punkte auf dem Boden der Welt (${bo.ohne} ohne), Hauptfaden ${R.stand.msHaupt} ms (Boden ${auf.B.msLesen} + zeichne ${msZeichne}), Werker ${R.stand.msWerker} ms`); // prettier-ignore
    }
    // die Antwort des Werkers: ein Guss je Klasse und Stufe, gemerkt an der Klasse unter der Adresse; gelegt wird er in `_entwurfBelagLege`
    _entwurfFlaecheAntwort(R, a) {
        if (!this._entwurfFlaeche || this._entwurfFlaeche.get(R.g) !== R) return;
        const auf = R.wartet.get(a.id);
        R.wartet.delete(a.id);
        if (auf && auf.auge) return this._entwurfFlaecheAugeLege(R, auf, a);
        if (auf && auf.zk && R.zelleWartet.get(auf.zk) === auf.G.key) R.zelleWartet.delete(auf.zk);
        if (!auf || R.guss.get(auf.G.key) !== auf.G) return;
        if (a.fehler) {
            R.tot = true;
            this._bruchMelden(
                `FLAECHE ${R.g}: build warf im Werker — ${a.fehler.split("\n")[0]} · Täter die Seite (build)`
            );
            return;
        }
        auf.G.bau = a.bau;
        auf.G.ms = Math.round(performance.now() - auf.G.baut);
        R.belagSig = null;
        R.belagNeu = true;
    }
    // DAS LEGEN (samen-core belagLegen, A189): jede tragende Zelle an den Guss ihrer Sprosse; die Welt reicht nur das WANN — der
    // Guss einer nahen Zelle (k ≤ 2) mit dem Auge in ihrem Rahmen ist ein Gedächtnis am Schlüssel Zelle|Sprosse|Auge, beim Werker
    // höchstens einer je Zelle bestellt (seine Antwort ruft das Legen), bis dahin trägt der letzte fertige der Zelle oder die nächste
    // fertige Sprosse der Klasse. Jeder Guss einer Klasse erbt Stoffe und Uniforms der ersten (zeichne `vorher`)
    _entwurfBelagLege(R, cam) {
        const U = R.suche;
        // eine Suche legt, sobald ihr naher Kreis steht (`U.nah`); davor wartet die Antwort des Werkers, `belagNeu` bleibt
        if (!U || !(U.fertig || U.nah)) return;
        R.belagNeu = false;
        const SC = globalThis.__samenCore;
        const aktuell = new Map();
        const wahl = {
            nah: (e, k, [lx, ly, lz]) => {
                const key = `${e.k}|${k}|${lx.toFixed(3)},${ly.toFixed(3)},${lz.toFixed(3)}`;
                aktuell.set(e.k, key);
                let G = R.guss.get(key) || null;
                if (!G && !R.zelleWartet.has(e.k)) {
                    R.zelleWartet.set(e.k, key);
                    G = this._entwurfBelagBestelle(R, key, e.Z, k, [lx, ly, lz + 0.0001], e.k);
                }
                if (G && G.bau) R.zelleGuss.set(e.k, G);
                else G = R.zelleGuss.get(e.k) || null;
                return G;
            },
            klasse: (Z, k) => this._entwurfBelagKlasse(R, Z, k),
            fertig: (Z, j) => R.guss.get(Z.kl + "@" + j),
        };
        const gelegt = SC.belagLegen(U.liste, [cam.position.x, cam.position.y, cam.position.z], wahl);
        const lagen = gelegt.lagen;
        const erst = gelegt.erst;
        const sig = R.gussAdr + "|" + gelegt.sig;
        // die Güsse der nahen Zellen sind ein Gedächtnis des Auges (der Schlüssel trägt Zelle, Sprosse und Auge): wer zurückkehrt,
        // findet sie; über 48 fallen die ältesten, die kein Werk trägt (Map-Reihe = Reihe der Bestellung)
        for (const zk of R.zelleGuss.keys()) if (!aktuell.has(zk)) R.zelleGuss.delete(zk);
        let nahe = 0;
        for (const G of R.guss.values()) if (G.k <= 2) nahe++;
        for (const [key, G] of R.guss) {
            if (nahe <= 48) break;
            if (G.k <= 2 && G.bau && !lagen.has(G) && aktuell.get(G.zk) !== key) (R.guss.delete(key), nahe--);
        }
        if (sig === R.belagSig) return;
        R.belagSig = sig;
        const alt = R.G;
        // „kein Ort hier" ist eine fertige Antwort: 0 Güsse in 0 Zellen der Art, der Takt zählt 0 von 0 statt „0 von ?"
        if (!lagen.size && !alt) return void (R.stand = { werke: 0, teile: { alle: "0 von 0" }, keinOrt: true, zellen: R.zellen.size, luecke: U.luecke }); // prettier-ignore
        const t0 = performance.now();
        const yA = this._bodenSichtAt(U.x, U.z);
        const ax = U.x;
        const az = U.z;
        const ay = yA === null ? (erst || { y: 0 }).y : yA;
        const D = this._entwurfDrei;
        const G = new D.Group();
        G.name = "flaeche-" + R.g;
        const Z = Array.isArray(R.W.ZEICHNET) ? R.W.ZEICHNET : null;
        const vorher = new Map();
        if (alt) for (const g of alt.children) if (!vorher.has(g.userData.klBelag)) vorher.set(g.userData.klBelag, g);
        // das Lichtmaß der Welt im Vertrag (wie das Ereignis: E0 des Bilds / E0 heute, die Sonne der Stunde)
        const sd = this._sonnenRichtung();
        const umwelt = { licht: this._atmoE0Bild / __weltLicht.e0(1), sonne: [sd.x, sd.y, sd.z] };
        let tri = 0;
        let werke = 0;
        const klassen = new Set();
        const je = {};
        const teile = {};
        const alle = new Set();
        const msWerker = {};
        // GERUFEN IST NICHT GEZEICHNET (Koordinator 16.12.): ein Teil zählt nur, wenn ein Platz seines Gusses im Blick liegt und dort
        // ≥ 1 px misst (Schirm-Fehler τ = 1 px, Luebke et al. 2003) — das Auge der Welt, nicht die Liste der Bestellung; die Matrix
        // des Auges aus SEINER Pose in diesem Bild (ein Sprung des Orts legt, bevor der Zeichner sie nachzieht: 17 Werke, 0 im Blick)
        cam.updateMatrixWorld();
        const blick = new D.Frustum().setFromProjectionMatrix(new D.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); // prettier-ignore
        const kugel = new D.Sphere();
        const ppr = R.pxProRad;
        let imBlick = 0;
        let nah = [Infinity, 0, 0, 0, 0, 0]; // das nächste Werk: Abstand zum Auge · Fuß unter dem Auge · Höhe (m) · x · z · Sprosse
        let nahP = null;
        for (const [Gs, plaetze] of lagen) {
            let sicht = 0;
            for (const p of plaetze) {
                const ab = Math.max(0.01, Math.hypot(p.x - cam.position.x, p.y - cam.position.y, p.z - cam.position.z));
                kugel.center.set(p.x, p.y + 0.5 * p.H, p.z);
                kugel.radius = Math.max(p.R || 0, p.H);
                if ((p.H * ppr) / ab >= 1 && blick.intersectsSphere(kugel)) sicht++;
                if (ab < nah[0]) ((nahP = p), (nah = [+ab.toFixed(2), +(p.y - cam.position.y).toFixed(2), +p.H.toFixed(3), Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10, Gs.k])); // prettier-ignore
            }
            imBlick += sicht;
            const g = globalThis.__samenCore.belagZeichne(R.K, Gs, plaetze, ax, ay, az, D, D.TSL, umwelt, vorher.get(Gs.kl)); // prettier-ignore
            g.userData.klBelag = Gs.kl;
            g.userData.wBelag = Gs.w;
            if (!vorher.has(Gs.kl)) vorher.set(Gs.kl, g);
            const gezeichnet = new Set();
            g.traverse((m) => {
                if (!m.isMesh) return;
                const name = Z && !Z.includes(m.name) ? m.parent && m.parent.name : m.name;
                m.visible = !Z || Z.includes(m.name) || Z.includes(m.parent && m.parent.name);
                const geo = m.geometry;
                const k = geo.isInstancedBufferGeometry ? geo.instanceCount : 1;
                const n = geo ? ((geo.index ? geo.index.count : geo.attributes.position ? geo.attributes.position.count : 0) / 3) * k : 0; // prettier-ignore
                if (m.visible && n > 0) ((tri += n), gezeichnet.add(name));
            });
            const gebaut = new Set();
            for (const S of Gs.bau.schichten) if (S.dreiecke > 0 && (!Z || Z.includes(S.name))) gebaut.add(S.name);
            if (sicht) this._flaecheTeileHaelt(R, Gs, gebaut, gezeichnet);
            const st = `${0.25 * 2 ** Gs.k} m`;
            const T = teile[st] || (teile[st] = new Set());
            if (sicht && g.visible !== false) for (const n of gezeichnet) (T.add(n), alle.add(n));
            je[st] = (je[st] || 0) + plaetze.length;
            werke += plaetze.length;
            klassen.add(Gs.kl);
            msWerker[Gs.key.length > 24 ? "zelle " + st : Gs.key] = Gs.ms;
            G.add(g);
        }
        // DER NERV DES FUSSES (O(1), eine Lesung des Bodens je Legen): das nächste Werk steht auf dem Boden, der JETZT gezeichnet ist
        const fussRiss = nahP && AnazhRealm._flaecheFussRiss(nahP.y, this._bodenSichtAt(nahP.x, nahP.z));
        if (fussRiss && !R.fussGemeldet) {
            R.fussGemeldet = true;
            this._bruchMelden(`FLAECHE ${R.g}: ${fussRiss} an ${nahP.x.toFixed(1)} ${nahP.z.toFixed(1)} · Täter stamm/studio-bruecke.js _entwurfBelagSuche (Gedächtnis der Zelle ohne ihren Boden)`); // prettier-ignore
        }
        const m = Z ? Z.length : alle.size;
        for (const st in teile) teile[st] = `${teile[st].size} von ${m}`;
        teile.alle = `${alle.size} von ${m}`;
        G.position.set(ax, ay, az);
        this.state.scene.add(G);
        if (alt) {
            if (alt.parent) alt.parent.remove(alt);
            alt.traverse((o) => o.geometry && o.geometry.dispose());
        }
        R.G = G.children.length ? G : null;
        if (!R.G) this.state.scene.remove(G);
        // DIE LEIBER IM HAUFEN-SCHNITT (A202, stamm/bild-tiefe.js `_sichtKoerper`): Sicht und Verdeckung je Haufen, kein Deckel je Werk
        const leiber = [];
        if (R.G) G.traverse((o) => o.isMesh && leiber.push(o));
        for (const o of leiber) this._sichtKoerper(o);
        R.minute = NaN;
        R.dreiecke = tri;
        R.stand = { werke, imBlick, nah, je, teile, klassen: [...klassen], guesse: lagen.size, zellen: R.zellen.size, luecke: U.luecke, dreiecke: tri, msLege: +(performance.now() - t0).toFixed(1), msSuche: +U.ms.toFixed(1), msWerker, auge: [Math.round(cam.position.x), Math.round(cam.position.z)] }; // prettier-ignore
        // die letzten sechs Stände mit ihrem Auge: ein Bild an fremder Pose lässt seine Teile lesbar, wenn das Auge heimkehrt
        (R.verlauf || (R.verlauf = [])).push(R.stand);
        if (R.verlauf.length > 6) R.verlauf.shift();
        // die alten Polster der Decke fallen: der Belag trägt das Moos, ihre Kacheln bauen im nächsten Bild ohne Stelle
        if (this._moosNah) this._moosNah.schluessel = null;
        // DER NERV DER FLÄCHE (samen-core entwurfFlaecheHaelt): die Dreiecke ALLER Flächen-Beläge im Bild gegen ein Viertel des
        // Profi-Bands — das Budget gilt dem ganzen Bild, nicht einem je Fläche (Koordinator 16.12.: ein Polster trägt bis 1,2 M)
        let summe = tri;
        for (const R2 of this._entwurfFlaeche.values()) if (R2 !== R && R2.G && R2.dreiecke > 0) summe += R2.dreiecke;
        const riss = globalThis.__samenCore.entwurfFlaecheHaelt(summe / 1e6);
        if (riss && R.riss !== riss) this._bruchMelden(`FLAECHE ${R.g}: Belag ${R.stand.werke} Werke: ${riss} · Täter die Seite (build) oder samen-core belagBudget`); // prettier-ignore
        R.riss = riss;
        this.log(`FLAECHE ${R.g}: Belag ${werke} Werke (${Object.keys(je).map((s) => s + " " + je[s]).join(", ")}; Teile ${teile.alle}) aus ${R.zellen.size} Zellen — legen ${R.stand.msLege} ms, ${(tri / 1e3).toFixed(0)} k Dreiecke`); // prettier-ignore
    }
    // DER NERV DER TEILE (A161, passiv, je gezeichnetem Guss O(Teile)): was die Seite an einer Sprosse baut (n von m ihrer Liste
    // ZEICHNET), zeichnet die Welt — fehlt ein gebautes Teil im Bild (Name ohne Leser, Mesh verborgen, Schicht im Guss verloren) oder
    // trägt der Guss kein Teil, reißt es (Soll: fehlt 0). Er liest jede Fläche (Moos, Fluss, Vulkan, Felswand), die ZEICHNET trägt
    static _flaecheTeileRiss(gebaut, gezeichnet) {
        if (!gebaut.size) return "der Guss trägt kein Teil der Liste ZEICHNET";
        const fehlt = [...gebaut].filter((n) => !gezeichnet.has(n));
        if (!fehlt.length) return null;
        return `die Welt zeichnet ${gebaut.size - fehlt.length} von ${gebaut.size} gebauten Teilen (fehlt: ${fehlt.join(", ")})`; // prettier-ignore
    }
    // (rein) gerufen ist nicht gezeichnet: eine Fläche, deren Suche 0 Werke trägt, während Zellen ohne gezeichneten Boden liegen,
    // wartet — über die Ankunft hinaus (5 s) reißt es, statt still nichts zu zeigen (der Fluss seit 6838643ced: 2 880 von 66 049)
    static _flaecheWarteRiss(werke, luecke, ms) {
        if (werke > 0 || !(luecke > 0) || !(ms > 5000)) return null;
        return `gerufen, aber 0 Werke im Bild: ${luecke} Zellen ohne gezeichneten Boden seit ${(ms / 1e3).toFixed(0)} s`;
    }
    // der Selbsttest des Nervs: provoziert feuert er, ohne Bruch schweigt er
    static _flaecheTeileSelbsttest() {
        const f = [];
        const S = (...a) => new Set(a);
        const W = AnazhRealm._flaecheWarteRiss;
        if (!W(0, 12, 6000)) f.push("eine wartende Fläche schweigt");
        if (W(3, 12, 6000)) f.push("eine tragende Fläche feuert");
        if (W(0, 12, 1000)) f.push("die Ankunft feuert");
        if (W(0, 0, 6000)) f.push("eine leere Gegend feuert");
        const R = AnazhRealm._flaecheTeileRiss;
        if (!R(S("polster", "seten"), S("polster"))) f.push("verlorene Seten schweigen");
        if (!R(S(), S())) f.push("ein leerer Guss schweigt");
        if (R(S("polster", "seten"), S("seten", "polster"))) f.push("ein ganzer Guss feuert");
        if (R(S("polster"), S("polster", "tropfen"))) f.push("ein Teil mehr im Bild feuert");
        return f;
    }
    _flaecheTeileGeprueft() {
        if (AnazhRealm._flaecheNervGeprueft) return;
        AnazhRealm._flaecheNervGeprueft = true;
        const f = AnazhRealm._flaecheTeileSelbsttest();
        if (f.length) this._bruchMelden(`FLAECHE: der Nerv _flaecheTeileHaelt trägt nicht — ${f.join(" · ")} · Täter stamm/studio-bruecke.js _flaecheTeileRiss`); // prettier-ignore
    }
    _flaecheTeileHaelt(R, G, gebaut, gezeichnet) {
        this._flaecheTeileGeprueft();
        const riss = AnazhRealm._flaecheTeileRiss(gebaut, gezeichnet);
        if (!riss || R.teileRiss === riss) return !riss;
        R.teileRiss = riss;
        this._bruchMelden(`FLAECHE ${R.g}: Guss der Sprosse ${0.25 * 2 ** G.k} m — ${riss} · Täter stamm/studio-bruecke.js _entwurfBelagLege (Namen der Schichten gegen ZEICHNET) oder samen-core belagGuss`); // prettier-ignore
        return false;
    }
    // (rein, A142) die Namen eines Kern-Blocks auf seiner äußersten Ebene (die kleinste Einrückung einer Erklärung) — das Modul
    // des Anschlusses reicht jeden hinaus, so liest ein Leser jedes Gesetz der Seite, nicht nur PARAMETER/derive/build/zeichne
    static _entwurfBlockNamen(block) {
        return globalThis.__samenCore.entwurfBlockNamen(block);
    }
    // (rein, A142) DER NERV DER KOPIE: eine Kopie eines Kern-Blocks im Kern ist nur Gedächtnis MIT dem sha des Blocks, aus dem sie
    // geschrieben wurde (SHA-256 des Blocktexts, 12 Zeichen wie der Anschluss) — ohne sha oder mit einem anderen als dem der Seite
    // reißt er und nennt beide; ohne gelesene Seite oder ohne Kopie still (O(1))
    static _entwurfKopieRiss(g, hash, kopie, mutante = null) {
        if (!kopie || !hash) return null;
        const sha = mutante === "Kopie ohne sha wird gelesen" ? undefined : kopie.SHA;
        if (typeof sha !== "string")
            return `ENTWURF-KOPIE ${g}: die Kopie im Kern trägt keinen sha, die Seite ${hash} — Täter: der Einbau (scripts/lib/entwurf-saug.cjs einbauBlock) oder die Hand am Kern`; // prettier-ignore
        if (sha !== hash)
            return `ENTWURF-KOPIE ${g}: die Kopie im Kern trägt ${sha}, die Seite ${hash} — der Leser liest die Seite; die Kopie ist veraltet oder von Hand geändert`; // prettier-ignore
        return null;
    }
    // (rein, A142) DIE ZÄHLER DES ANSCHLUSSES: `ohne` = Seiten mit Kern-Block, die nicht am Anschluss stehen; `seiten` g → { hash };
    // `kopien` [{ g, wo, SHA }] = jede Kopie eines Blocks (Namensraum im Kern, Bühne im Studio) → { ohneAnschluss, cacheOhneSha,
    // quelleAbweichend, risse } — eine Kopie ohne gelesene Seite zählt nicht (der Riss braucht beide Seiten), die Mutante reicht durch
    static _entwurfZaehler(ohne, seiten, kopien, mutante = null) {
        const z = { ohneAnschluss: ohne.length, cacheOhneSha: 0, quelleAbweichend: 0, risse: ohne.map((g) => `ENTWURF-SEITE ${g}: der Kern-Block steht nicht am Anschluss`) }; // prettier-ignore
        for (const k of kopien) {
            const S = seiten.get(k.g);
            const riss = S && AnazhRealm._entwurfKopieRiss(k.g, S.hash, k, mutante);
            if (!riss) continue;
            if (/keinen sha/.test(riss)) z.cacheOhneSha++;
            else z.quelleAbweichend++;
            z.risse.push(riss.replace("die Kopie im Kern", "die Kopie " + k.wo));
        }
        return z;
    }
    // die Kopien der Welt: je Kern sein `ENTWURF` (g → Namensraum + Bühne) und jeder Namensraum, der seine Seite selbst nennt
    // (`ENTWURF: "<g>"`, einbauBlock); die Bühne nennt ihren sha in `KERN` — einmal je Anschluss gelesen, nie im Bild
    async _entwurfKopien() {
        const aus = [],
            buehnen = new Map();
        for (const k of Object.keys(globalThis).filter((k) => /^__\w+Core$/.test(k))) {
            const c = globalThis[k];
            if (!c || typeof c !== "object") continue;
            const E = c.ENTWURF && typeof c.ENTWURF === "object" ? c.ENTWURF : {};
            const gesehen = new Set();
            for (const g in E) {
                const ns = E[g] && E[g].ns;
                if (ns && c[ns]) (gesehen.add(ns), aus.push({ g, wo: `${k}.${ns}`, SHA: c[ns].SHA }));
                if (E[g] && typeof E[g].buehne === "string") buehnen.set(E[g].buehne, g);
            }
            for (const n of Object.keys(c)) {
                const v = c[n];
                if (!gesehen.has(n) && v && typeof v === "object" && typeof v.ENTWURF === "string") aus.push({ g: v.ENTWURF, wo: `${k}.${n}`, SHA: v.SHA }); // prettier-ignore
            }
        }
        for (const [datei, g] of buehnen) {
            const r = await fetch("/" + datei, { cache: "no-store" }).catch(() => null);
            const t = r && r.ok ? await r.text() : "";
            const m = /export const KERN = .*"sha":"([0-9a-f]{12})"/.exec(t);
            aus.push({ g, wo: datei, SHA: m ? m[1] : undefined });
        }
        return aus;
    }
    // DER NERV DER ZÄHLER (A142): nach jedem Anschluss gezählt; jeder Riss meldet sich einmal je Text (Datei der Kopie, beide sha)
    async entwurfZaehler(mutante = null) {
        const z = AnazhRealm._entwurfZaehler(this._entwurfOhne ? [...this._entwurfOhne] : [], this._entwurfSeiten || new Map(), await this._entwurfKopien(), mutante); // prettier-ignore
        const M = this._entwurfKopieGemeldet || (this._entwurfKopieGemeldet = new Set());
        for (const r of z.risse) if (!M.has(r)) (M.add(r), this._bruchMelden(r));
        this._entwurfStand = {
            ohneAnschluss: z.ohneAnschluss,
            cacheOhneSha: z.cacheOhneSha,
            quelleAbweichend: z.quelleAbweichend,
        };
        this.log(`ENTWURF-ZÄHLER: entwurf.ohneAnschluss ${z.ohneAnschluss} · entwurf.cacheOhneSha ${z.cacheOhneSha} · entwurf.quelleAbweichend ${z.quelleAbweichend}`, z.risse.length ? "ERROR" : "INFO"); // prettier-ignore
        return this._entwurfStand;
    }
    // DER ANSCHLUSS EINES LESERS (A142): das Gesetz der Seite g, gelesen am sha; `kopie` (der Namensraum im Kern) ist nur Gedächtnis —
    // steht die Seite, liest der Leser die Seite und der Nerv vergleicht den sha; steht sie noch nicht, gilt die Kopie nur MIT sha
    entwurfGesetz(g, kopie = null) {
        const S = this._entwurfSeiten && this._entwurfSeiten.get(g);
        if (!S) {
            if (!this._entwurfSeitenZug) this._entwurfSeitenEin();
            return kopie && typeof kopie.SHA === "string" ? kopie : null;
        }
        const riss = AnazhRealm._entwurfKopieRiss(g, S.hash, kopie);
        const M = this._entwurfKopieGemeldet || (this._entwurfKopieGemeldet = new Set());
        if (riss && !M.has(g + S.hash)) (M.add(g + S.hash), this._bruchMelden(riss));
        // der erste Leser lädt den Block; bis er steht, gilt nur die Kopie am SELBEN sha (dasselbe Gedächtnis derselben Funktion)
        if (!S.law) return (this._entwurfSeiteImport(g, S), kopie && kopie.SHA === S.hash ? kopie : null);
        return S.law;
    }
    // das Rezept der Seite: s = die Werte ihrer PARAMETER, die Regler aus den Zahl-Zeilen (bereich → min/max, wert → def, quelle → law)
    _entwurfSeiteRezept(g, S) {
        const f = this._foundry;
        // ein Gesetz ohne Zeichner setzt kein Werk (A142) — es reist über den Anschluss zu seinem Leser
        if (!f || !f.recipes || !S || !S.law || !S.zeichnet || !Array.isArray(S.law.PARAMETER)) return;
        const s = {},
            rows = [];
        for (const z of S.law.PARAMETER) {
            if (!z || typeof z.name !== "string") continue;
            if (typeof z.wert === "number" || typeof z.wert === "string") s[z.name] = z.wert;
            else if (Array.isArray(z.wert) && z.wert.every((v) => Number.isFinite(v))) s[z.name] = z.wert.slice(); // ein Wert je Glied (foundry-bruecke, A134)
            if (!Array.isArray(z.bereich) || typeof z.wert !== "number") continue;
            const row = { id: z.name, lab: z.name + (z.einheit ? " (" + z.einheit + ")" : ""), min: z.bereich[0], max: z.bereich[1], def: z.wert }; // prettier-ignore
            if (Number.isInteger(z.bereich[0]) && Number.isInteger(z.bereich[1]) && z.bereich[1] - z.bereich[0] > 1e4)
                row.step = 1;
            if (typeof z.quelle === "string" && z.quelle.length > 1) row.law = z.quelle;
            rows.push(row);
        }
        const id = "entwurf_" + g;
        f.recipes[id] = { kind: "entwurf", panel: "entwurf-seite", lab: g, s, fx: { seite: g, hash: S.hash } };
        if (f.paramsByKind) f.paramsByKind[id] = rows;
    }
    _foundryIngestRecipes(book, paramsByKind, kindPolicy, stammbaum) {
        const f = this._foundry;
        if (!f || !book || typeof book !== "object") return;
        f.recipes = book;
        // B8 — die Tafeln des Stammbaums (je Kern Studio, Bereiche, Rezepte, Datei; die Zwillinge der Brücke): der EINE Baum
        // (`_stammbaum`) leitet aus ihnen ab. Ein Umschlag ohne Feld (eine Alt-Brücke) trägt keinen — jedes Rezept hängt dann
        // ohne Eltern, und die Linse nennt es.
        f.stammbaum = stammbaum && typeof stammbaum === "object" ? stammbaum : null;
        // B4-Regler-Tabellen der Kerne je kind (id/lab/min/max/step/def/law/grp): die Werkstatt rendert ihre
        // Slider daraus. must-ignore: Alt-Brücke ohne Feld → {} (keine Studio-Regler).
        f.paramsByKind = paramsByKind && typeof paramsByKind === "object" ? paramsByKind : {};
        // DER ANSCHLUSS (A131): jede Entwurf-Seite mit `zeichne` im Kern-Block trägt ihr Rezept selbst — auch nach jedem Buch
        this._entwurfSeitenEin();
        // Der Blueprint WIRD das Rezeptbuch: je Studio-Preset ein Rezept-Eintrag im foundry-State,
        // den der Generierungs-Pfad (_foundryRequest -> Studio buildInstance) + die kuenftige
        // in-process-Ableitung lesen. Kein Abbild in Code — die Daten leben im State, vom Studio gespeist.
        let n = 0;
        for (const id in book) {
            if (Object.prototype.hasOwnProperty.call(book, id)) n++;
        }
        f.recipeCount = n;
        // AUTO-BLUEPRINT: jedes kind:"tree"-Preset ohne AnazhRealm-Spezies registriert sich als
        // `baum_<preset>` — Identität (Name·Tags·_grownSpecies) geklont von baum_eiche (der Physik-Richter
        // urteilt sie als Baum), der RENDER kommt ganz aus dem Studio (`_foundryPresetFor`, alle drei LODs,
        // Werkstatt-Regler aus dem Rezept). Der Wald streut sie über `_forestExtraSpecies`. Idempotent. Davor die Wirts-Zeilen
        // der Arten, die ihr Buch mitbringt (B7, `_kindPolicyVereinen`): eine neue Art braucht keine Zeile im Wirt.
        AnazhRealm._kindPolicyVereinen(kindPolicy, (text, stufe) => this.log(text, stufe));
        this._foundryAutoRegisterSpecies(book);
        // Avatar zieht nach: baute der Boot den Rig-Avatar vor der Buch-Ankunft, trägt er die Konstanten-
        // Gestalt (`_koerperDials === null`). Jetzt EINMAL über den Seelen-Chokepoint applyPlayerSoul neu
        // gießen (Position/Physik/Held reisen mit; der Stempel wird non-null → idempotent).
        try {
            const pmU = this.state.playerMesh && this.state.playerMesh.userData;
            if (pmU && pmU._koerperDials === null && this._koerperStudioDials()) {
                this.applyPlayerSoul(this.state.player.soul || "human");
            }
        } catch (_e) {
            this._stoffBruch("der Avatar (Körper-Studio-Gestalt)", _e);
        }
    }
    // DAS WORT EINES BUCHS (spielgang.K5 × Studio-Vertrag B1/B8): ein Werk, eine Art, ein Studio heißt, wie die Tafel es
    // übersetzt (`gestalt.<id>` · `art.<art>` · `studio.<kern>`) — jedes Buch des Manifests trägt dort jede Zeile (gate:sprache F
    // zählt sie aus dem Kanal get-book). Ein Rezept, das die Tafel nicht kennt (ein neues Rezept im alten Buch, ein neues
    // Gesetzbuch ohne Zeile im Wirt, gate:nervensystem E), nennt sich mit dem Wort seines Buchs (`lab`, `STAMMBAUM`) — Daten
    // wie ein Name des Spielers; ohne Wort bricht die Zeile laut (`_t`). → `[schlüssel, werte]` für `_t`/`etikett`
    static _buchWort(schluessel, wort) {
        return schluessel in AnazhRealm.TEXTE.de || typeof wort !== "string" || !wort
            ? [schluessel]
            : ["buch.wort", { wort }];
    }
    _foundryAutoRegisterSpecies(book) {
        const bps = this.state && this.state.blueprints;
        if (!bps || !book) return 0;
        // DER EINE Register-Chokepoint läuft die KIND_POLICY-Tabelle (Tabelle vor if): eine neue Domäne ist
        // eine Policy-Zeile + Donor (oder die Substanz ihrer Buch-Zeile, B7), kein Zweig. Fail-closed je kind (kein Donor →
        // Klasse übersprungen).
        // `grown` trägt die Pflanzen-Identität (`_grownSpecies` = der load-bearing Name, clone.name bleibt
        // Donor), sonst clone.name; `builtIn` nur wenn die Policy es definiert. Unbekannter kind: must-ignore.
        const KP = AnazhRealm.KIND_POLICY;
        let registered = 0;
        for (const id in book) {
            if (!Object.prototype.hasOwnProperty.call(book, id)) continue;
            const rec = book[id];
            const pol = rec && KP[rec.kind];
            if (!pol) continue;
            // N4.4 — eine RENDER-ONLY-Policy-Zeile (nur `impostor`, kein prefix/donor — heute
            // shrub) registriert KEINEN Blueprint: fail-closed ueberspringen, BEVOR ein
            // undefined-Praefix einen Namen formen koennte.
            if (!pol.prefix || !(pol.donor || pol.substanz)) continue;
            const name = pol.prefix + id;
            if (bps[name]) {
                // Heilung persistierter Alt-Klone: ein früher registrierter Auto-Blueprint erbte donorOnly über den
                // JSON-Klon (picker-unsichtbar) — beim Ingest entfernen (die eine Klon-Sichtbarkeits-Regel).
                if (bps[name]._foundryAutoSpecies && bps[name].donorOnly) delete bps[name].donorOnly;
                // Heilung persistierter Alt-Blueprints: trägt ein Auto-Blueprint seine Rezept-Identität nur im Namen,
                // verliert ein Klon/Umbenennen sie → `studioGestalt` nachstempeln (dieselbe Daten-Zeile wie unten).
                if (bps[name]._foundryAutoSpecies && typeof bps[name].studioGestalt !== "string") {
                    bps[name].studioGestalt = id;
                }
                // Heilung: ein Auto-Blueprint, geboren, bevor der Durchlass mit der Substanz reiste, trägt ihn nach
                if (bps[name]._foundryAutoSpecies && pol.substanz && pol.substanz.durchlass === true)
                    bps[name].durchlass = true;
                // Heilung persistierter Alt-Klone: die role-Zeile der Policy (gate → "portal") nachstempeln, damit
                // ein altes tor_* zum Welt-Tor wird (Affordances stehender Einträge ziehen Spawn/setBlueprintAsPortal
                // nach).
                if (bps[name]._foundryAutoSpecies && pol.role && !bps[name].role) {
                    bps[name].role = pol.role;
                    bps[name].roleManual = true;
                }
                continue; // existiert (historische Arten + schon registrierte)
            }
            const clone = this._autoArtGeburt(id, rec, pol);
            if (!clone) continue; // fail-closed je kind (Blueprint UND Tabelle leer)
            bps[name] = clone;
            this._bauplanGeboren(clone); // der Stand fragt ihn nie neu, bis er sich regt (speicher.K2#2)
            registered++;
        }
        if (registered > 0) {
            // Neue Arten in FRISCHE Zellen: den Dart-Memo (vor Rezept-Ankunft gecacht) einmal leeren — gepflanzte
            // Chunks bleiben (kein Churn). Deterministisch je (Seed, Rezept-Satz).
            this._forestDartMemo = null;
            this._forestExtraCache = null; // die Auto-Arten-Liste neu ableiten (gleiche Buch-Identität möglich)
            this.log(`Nervensystem: ${registered} neue Studio-Art(en) automatisch registriert.`, "INFO");
            this._wartendeTreten(); // die Werke des Gesetzes, die auf ihren Bauplan warteten (der Anleger)
        }
        return registered;
    }
    // DIE GEBURT EINER ART AUS DEM BUCH (die EINE Quelle des Auto-Bauplans): die Zeile `rec` des Buchs unter ihrer Policy `pol`
    // wird ein Bauplan — der Spender geklont, Name, Etikett und Herkunft gestempelt. Das Register legt ihn in die Welt, der
    // Stand fragt sie, ob ein Bauplan noch seine Geburt ist (`_bauplanAusBuch`: dann reist er nicht, das Buch gebiert ihn neu).
    // → der Bauplan oder null (kein Spender: fail-closed je kind)
    _autoArtGeburt(id, rec, pol) {
        const bps = this.state.blueprints || {};
        const name = pol.prefix + id;
        // Donor-Auflösung: ein LEBENDER Blueprint (tree → baum_eiche) ODER die eingefrorene Substanz-Zeile
        // (KIND_SUBSTANCE); donorTool (Policy-Daten): ein fx.tool-Rezept zieht die Werkzeug-Substanz.
        const dKey = pol.donorTool && rec.fx && rec.fx.tool ? pol.donorTool : pol.donor;
        const donor =
            pol.substanz || bps[dKey] || (AnazhRealm.KIND_SUBSTANCE && AnazhRealm.KIND_SUBSTANCE[dKey]) || null;
        if (!donor || !Array.isArray(donor.parts)) return null;
        const clone = JSON.parse(JSON.stringify(donor));
        // DIE EINE Klon-Sichtbarkeits-Regel (wie cloneBlueprint, gate:trias B10): ein Klon ist SICHTBAR —
        // `donorOnly` reist NIE mit (sonst fällt jeder Auto-Blueprint still aus allen Pickern).
        delete clone.donorOnly;
        // der Name des Werks ist eine Zeile der Tafel je Rezept (`gestalt.<id>`, DE = der Name im Gesetzbuch), ein Rezept
        // ohne Zeile spricht das Wort seines Buchs (`_buchWort`)
        delete clone.label;
        clone.etikett = AnazhRealm._buchWort(`gestalt.${id.replace(/_/g, "-")}`, rec.lab);
        AnazhRealm._etikett(clone);
        if (pol.grown) clone._grownSpecies = name;
        else clone.name = name;
        if (pol.builtIn !== undefined) clone.builtIn = pol.builtIn;
        clone._foundryAutoSpecies = id; // die Herkunfts-Marke (Diag/Provenienz)
        // Rezept-Identität als DATEN-Feld, nicht nur im Namen: `studioGestalt` liest der EINE Resolver
        // (`_foundryPresetForEntry`), `cloneBlueprint` erbt es → jeder Klon/Umbenennung behält die Gestalt.
        clone.studioGestalt = id;
        // V18.464 — die role-DATEN-Zeile der Policy stempeln (gate → "portal"):
        // jedes registrierte Studio-Tor ist ab Geburt ein Welt-Tor.
        if (pol.role) {
            clone.role = pol.role;
            clone.roleManual = true;
        }
        return clone;
    }
    // DIE WIRTS-ZEILE EINER ART REIST IM BUCH (Studio-Vertrag B7, studios.K5): der Wirt kennt eine Art nicht beim Namen —
    // ihr Gesetzbuch bringt die Zeile (`KIND_POLICY` des Kerns, die Brücke reicht sie mit der Kern-id als `kindPolicy`), der
    // EINE Ingest vereint sie mit den Wirts-Zeilen zu `AnazhRealm.KIND_POLICY`, und jeder Leser (Register, Werkstatt,
    // Wort-Katalog, Präfix-Auflösung) liest dieselbe Tafel. Disjunkt: eine Art mit Wirts-Zeile behält sie (die Verben des
    // Wirts, synchron vor dem Buch — Lockstep), die Buch-Zeile fällt laut. Fail-closed je Zeile (G4.2, laut): Art-Name,
    // Präfix `[a-z][a-z0-9]*_` (frei, nicht schon vergeben) und die Substanz (label, parts mit shape · material · position
    // · size) — eine kaputte Zeile registriert nichts, nie halb. Nur prefix und substanz reisen, jedes andere Feld ist
    // must-ignore. Rückgabe: die Zahl der vereinten Zeilen.
    static _kindPolicyVereinen(buch, log) {
        if (!buch || typeof buch !== "object") return 0;
        const KP = AnazhRealm.KIND_POLICY;
        const vergeben = new Set(Object.values(KP).map((z) => !z.kern && z.prefix));
        const v3 = (v, pos) => !!v && ["x", "y", "z"].every((a) => Number.isFinite(v[a]) && (!pos || v[a] > 0));
        const teil = (p) =>
            !!p && typeof p.shape === "string" && typeof p.material === "string" && v3(p.position) && v3(p.size, 1);
        const neu = {};
        for (const kind of Object.keys(buch).sort()) {
            const z = buch[kind] || {};
            const s = z.substanz || {};
            const wo = `Die Wirts-Zeile der Art „${kind}" (Gesetzbuch ${z.kern || "?"})`;
            if (KP[kind] && !KP[kind].kern) {
                log(`${wo} fällt: die Art trägt eine Wirts-Zeile, sie führt.`, "WARN");
                continue;
            }
            const fehler = [
                ["der Art-Name", /^[a-z][a-z0-9_]*$/.test(kind)],
                [
                    `das Präfix „${z.prefix}" (Form [a-z][a-z0-9]*_, frei)`,
                    /^[a-z][a-z0-9]*_$/.test(z.prefix) && !vergeben.has(z.prefix),
                ],
                [
                    "die Substanz (label, parts: shape · material · position · size)",
                    typeof s.label === "string" && Array.isArray(s.parts) && s.parts.length > 0 && s.parts.every(teil),
                ],
            ].find(([, gut]) => !gut);
            if (fehler) {
                log(`${wo} fällt (fail-closed): ${fehler[0]}.`, "ERROR");
                continue;
            }
            vergeben.add(z.prefix);
            // DER DURCHLASS REIST MIT (die Brücke, fachwerk `werkSubstanz`: `durchlass` — unter ihr fließt das Wasser, ihre Pfähle
            // stehen im Bach): die Hülle des Werks stempelt keine Wasser-Zelle (`_populateBlockerAABBs`, `stempelfrei`). Bis hier
            // reisten nur label und parts — jedes Jochfeld stand als Damm und als Wand im Fahrkorridor seiner Gasse (stadt-voll:
            // 216 von 252 Boxen der 36 Felder ohne die Marke; OMEN, mensch.netz.gestalt S1: 89 Wand-Stellen an EINER Brücke).
            const substanz = JSON.parse(
                JSON.stringify(
                    Object.assign({ label: s.label, parts: s.parts }, s.durchlass === true ? { durchlass: true } : {})
                )
            );
            neu[kind] = Object.freeze({
                prefix: z.prefix,
                substanz,
                kern: z.kern || null,
                grown: false,
                builtIn: false,
                placeExtra: null,
            });
        }
        const n = Object.keys(neu).length;
        if (n) AnazhRealm.KIND_POLICY = Object.freeze(Object.assign({}, KP, neu));
        return n;
    }
    // Studio-Welt-Parameter (der Buch-Umschlag): die Atmosphäre-Anker. Die Boden-Palette reist NICHT hier — sie
    // liegt synchron im Terrain-Namensraum (`AnazhRealm.BODEN_FARBE`), der Voxel-Worker braucht sie vor dem ersten Chunk.
    _foundryIngestWorldParams(params) {
        if (!params || typeof params !== "object") return;
        this.state.studioWorldParams = params;
        // DIE ATMOSPHAERE-ANKER (Mittag): Himmel-Top + Sonnenfarbe als HEX → der Himmel-Top ist der Nenner der Tönung
        // (`_dayNightComputeTint`, S7: EINE Farbe, keine Tafel nach der Uhr). Fallback = die Vorlage 0x6a9ed0.
        const sk = params.sky || {};
        const sky = {};
        if (typeof sk.top === "number") sky.top = sk.top;
        if (typeof sk.sun === "number") sky.sun = sk.sun;
        AnazhRealm._studioSky = Object.keys(sky).length ? sky : null;
    }
    // Wahrnehmungs-Kanal: Studio-PORTAL_RENDER_CONFIG ist die EINE Quelle für Sichtweite/LOD-Bänder/Dichte.
    // LOD-Fades/Hysterese → mutables LOD_DISTANCES (CPU-/Shader-Leser ziehen live nach) + state.lodRef;
    // Sichtweite/Dichte/Understory → statisches `AnazhRealm._studioRenderConfig` (Fallback = alter Wert).
    _foundryIngestRenderConfig(config) {
        if (!config || typeof config !== "object") return;
        this.state.studioRenderConfig = config;
        AnazhRealm._studioRenderConfig = config; // der Stand-Stempel liest die Wahrnehmung selbst (`_standStempel`)
        // LOD-Distanzen/Fades in die EINE LOD-Quelle (LOD_DISTANCES ist jetzt mutable — die Defaults
        // matchen die Vorlage schon; hier folgt AnazhRealm einem LIVE-Edit des Config-Blocks).
        const L = config.lod;
        const D = AnazhRealm.LOD_DISTANCES;
        if (L && typeof L === "object") {
            // Die Schwellen der Stufen legt das Gesetz des Schirms (`_stufenSchirm`, lod.K5) aus dem Fehler des Baus; d0/d1 des
            // Buchs sind die Distanzen des Labors. Bänder, Hysterese und Referenz-Höhe liest die Welt aus dem Buch.
            // (in Metern am Schirm des Solls: `_stufenSchirm` trägt sie mit dem Maßstab des Schirms in die Bänder — ein neues `buch`
            // ist eine neue Epoche der Schwellen)
            const b = D.buch;
            D.buch = {
                fade: Number.isFinite(L.fade) ? L.fade : b.fade,
                fade0: Number.isFinite(L.fade0) ? L.fade0 : b.fade0,
                hyst: Number.isFinite(L.hyst) ? L.hyst : b.hyst,
            };
            if (Number.isFinite(L.ref)) {
                D.lodRef = L.ref;
                // leafVisCap NIE an ref koppeln: die Blatt-Kappe ist die eigene Zeile lod.blattKappe (24 m), LOD_DISTANCES
                // liest sie beim Laden. state.lodRef ist die LIVE-Spiegel-Quelle (CPU-Membership + Shader-
                // uLodRef, in _loopRender gespiegelt).
                if (this.state) this.state.lodRef = L.ref;
            }
        }
        // DER MERGE-CHOKEPOINT: die Blöcke der Zweit-Kerne — Stufen (N7.5), Budget je Art (B2c) und Gestalten je Rezept
        // (W8) — fallen NUR hier in die EINEN Karten `lod.kindStages` / `lod.budget` / `lod.budget.gestalten`,
        // disjunkt, first-wins (foundry-core führt), unbekannte Felder must-ignore (phyto-core `kerneVereinen` —
        // dieselbe Funktion liest die Wand auf dem Umschlag). Der Clamp-Leser (_foundryFlattenFor) und die Gestalten-
        // Wahl (_foundryGestalten: ein Haus, ein Tor, eine Klinge zählt seine Gestalten aus SEINEM Gesetzbuch) sehen ihn.
        globalThis.__phytoCore.kerneVereinen(config);
    }
    // Das Rezept eines Presets (aus dem Studio-Buch) — die EINE Rezept-Quelle fuer den Blueprint.
    _foundryRecipeFor(preset) {
        const f = this._foundry;
        return f && f.recipes ? f.recipes[preset] || null : null;
    }
    // DER EINE ABRUF DES STUDIO-FADENS (w28-foundry-frueh): synchron. KEIN ABRUF DES FADENS STEHT HINTER DER SEITE AN — jede
    // ASYNCHRONE Antwort an einen Faden (fetch, import() von http) hält Chrome, bis sein Code-Cache-Faden im Browser-Prozess
    // ihre Rückfrage beantwortet; der arbeitet der Reihe nach und stempelt davor jedes Skript, das die Seite lud (GTX 1050,
    // HDD, Chrome 148: 196 Nachrichten zu ~130 ms). Ein synchroner Abruf fragt dort nicht. Er läuft als Quelltext im Faden
    // (der Boot-Blob, `_ensureAssetFoundry`); mit ihm holen der Start (`_foundryStart`: Manifest, Engine) und die
    // Transport-Schale (`_foundrySchale`: die Quellen der Kerne für das Gesetz der Platte, die des Wirts für den Stempel der
    // Karte) — der Faden tut bis dahin nichts anderes. Gemessen im Spiel (GTX 1050 kalt, echter Renderer, je 3 frische Läufe
    // im Wechsel): das Buch offen 30,5–44,6 s → 5,8–6,4 s nach der Navigation, das erste Weltbild 41,3–57,1 s → 24,0–25,1 s;
    // mit Manifest und Engine allein kamen die Quellen der Schale noch bei 26,7 s an, so lange fragte kein Körper die Platte.
    // Die Wand: gate:fluss S9 (kein fetch, kein import() von http im Faden), gate:pack-contract fährt den Boot ohne fetch.
    // DIE QUELLE DES WIRTS (w28-faden-quelle): der Abruf liest die Datei aus den Blobs, die der Wirt reichte
    // (`self.__anazhQuelle`, die Nachricht `quelle`, `_foundryQuelleSenden`) — synchron wie zuvor, ohne HTTP-Anfrage des Fadens.
    static _foundryHole(u) {
        const blob = globalThis.__anazhQuelle && globalThis.__anazhQuelle.get(u);
        if (!blob) throw new Error("STOFF: der Foundry-Faden holt nicht — die Quelle des Wirts trägt " + u + " nicht");
        return new globalThis.FileReaderSync().readAsText(blob);
    }
    // DER START DES STUDIO-FADENS (B3a): läuft als Quelltext im Faden (der Boot-Blob, `_ensureAssetFoundry`) und greift auf
    // nichts außerhalb seines Rumpfs zu. DER FADEN RECHNET AUF DER ENGINE DER WELT (w5-pipeline, pipeline.K5): die Kerne
    // lesen `THREE` — das ist das Modul, das die Import-Karte der Welt für den Namen ihres Manifest-Felds `engine` nennt
    // (`b.module`, aufgelöst im Haupt-Faden; three r184, dieselbe URL, derselbe HTTP-Cache); keine zweite
    // three im Faden, kein Addon. Die Farbe trägt kein ColorManagement: die Kerne rechnen ihr FARB-GESETZ selbst (die
    // sRGB-Kurve beim Bau, wie unter r128, das keines kannte) — die Komponente ist, was der Kern setzt. Das Kern-Manifest
    // (ALLES aus cores.manifest.json, EINE Quelle, ?v= Pflicht) und die Engine holt der Faden mit seinem EINEN Abruf
    // (`hole`, `_foundryHole`: synchron); die Engine wird samt jedem relativen Import ihrer Module ein Blob-Modul (`modul`) —
    // ein Blob-Modul fragt den Code-Cache so wenig wie der synchrone Abruf. Einzeln trägt keiner der beiden Schritte (unter
    // dem Null-Renderer das Buch ab Navigation: Stand 22,6–29,2 s, das Manifest allein 23,6–26,6 s, die Engine allein
    // 22,5–26,6 s), zusammen 9,2–10,1 s. Bis Engine und
    // Kerne stehen, HÄLT der Faden jede Nachricht (der erste Hörer, `halte`) und reicht sie danach in ihrer Folge weiter —
    // dann steht die Transport-Schale VOR dem Studio (ihr Kanal-Hörer zuerst) und die Kerne laden in Manifest-Folge
    // (phyto- VOR foundry-core), danach die Bücher des Spielers → die Brücke ZULETZT (K42: keine Labor-Shell im Faden); importScripts braucht ABSOLUTE URLs
    // (die Blob-URL hat keine Basis). Die Platte stempelt jede Lieferung mit dem Gesetz-SHA ihrer Kerne: je Kern seine
    // Quellen (scripts · engine · bruecke — die Brücke trägt `__extractAssetMesh`), nie die Labor-Shell; die Basis ist der
    // Kern der Brücke. Ein Manifest ohne Kern, eine Engine ohne Modul der Karte, ein Ladefehler brechen laut (`worker.onerror`).
    // DIE EINE LISTE DER KERNE (ultiversum.K4): das Manifest des Servers ⊕ die Gesetzbücher des Spielers (`b.buecher`, aus der
    // Bibliothek, gesiebt an der Sperrliste) — je Buch prüft der Faden die Signatur über die signierten Bytes (`pruefe`, die
    // EINE Ed25519-Prüfung des Wirts), packt es aus (`auspacken`, gedeckelt `b.buchMax`) und lädt es nach den Kernen des
    // Servers als Blob; sein Namensraum ist der EINE `__<art>Core` seines Quelltexts, den kein Kern des Servers trägt — der
    // Lauf bestätigt ihn, kein Kern des Servers darf sich dabei ändern. Seine Zeile (id · ns · scripts) steht in der Liste
    // wie jede des Servers, VOR der Schale: die Schale stempelt es,
    // die Brücke liest es als Zweit-Kern (Rezepte, Stufen, Budget, Regler, KIND_POLICY). Ein Buch, das fällt, fällt beim
    // Namen (`buch-abgewiesen`, der Wirt meldet es laut), nie die Welt.
    // DIE QUELLE DES WIRTS (w28-faden-quelle): der Wirt reicht dem Faden einen Port (`quelle-port`, `_foundryQuelleSenden`), über
    // den der Faden der Quelle die Dateien des Starts als Blobs schickt (Nachricht `quelle`) — der Hörer des Ports steht vor jedem
    // anderen, der Start wartet auf die erste Tafel. Was die Schale später braucht (die Quellen des Wirts für den Stempel der
    // Karte), erbittet sie über denselben Port (`dateien`, `spaeter`); eine Datei, die nicht kommt (`fehlt`), bricht ihren
    // Leser beim Namen. Ausgeführt wird jede über ihre Blob-Adresse (`adresse`).
    static _foundryStart(b, schale, pruefe, auspacken, hole, importe) {
        const W = globalThis;
        const url = (p) => new URL(p + b.v, b.base).href;
        const Q = (W.__anazhQuelle = new Map());
        const kommt = new Map();
        let [quelleDa, port] = [null, null];
        const bereit = new Promise((r) => (quelleDa = r));
        W.addEventListener("message", (ev) => {
            const d = ev.data;
            if (!d || d.type !== "quelle-port") return;
            ev.stopImmediatePropagation();
            port = d.port;
            port.onmessage = (e) => {
                if (!e.data || e.data.type !== "quelle") return;
                for (const [u, blob] of e.data.tafel) Q.set(u, blob);
                for (const u of e.data.tafel.map(([x]) => x).concat(e.data.fehlt || [])) {
                    for (const [ja, nein] of kommt.get(u) || [])
                        if (Q.has(u)) ja();
                        else nein(new Error("die Quelle des Wirts trägt " + u + " nicht — " + e.data.grund));
                    kommt.delete(u);
                }
                quelleDa();
            };
        });
        const spaeter = (u) => {
            if (Q.has(u)) return hole(u);
            if (!kommt.has(u)) port.postMessage({ type: "dateien", urls: [u] });
            return new Promise((ja, nein) => kommt.set(u, (kommt.get(u) || []).concat([[ja, nein]]))).then(() =>
                hole(u)
            );
        };
        const adresse = (u) => {
            if (!Q.has(u))
                throw new Error("STOFF: die Foundry bootet nicht — die Quelle des Wirts trägt " + u + " nicht");
            return URL.createObjectURL(Q.get(u));
        };
        const gehalten = [];
        const halte = (ev) => {
            ev.stopImmediatePropagation();
            gehalten.push(ev.data);
        };
        W.addEventListener("message", halte);
        const engine = (c) => {
            if (!c || !c.engine) return null;
            const u = b.module && b.module[c.engine];
            if (!u)
                throw new Error(
                    "STOFF: die Foundry bootet nicht — die Import-Karte der Welt nennt kein Modul „" + c.engine + "“"
                );
            return u;
        };
        // das Modul `u` als Blob-Modul, jeder relative Import darin das Blob-Modul SEINER Datei (three r184: module → core);
        // ein Kreis ließe sich so nicht tragen und bricht beim Namen
        const blobs = new Map();
        const modul = (u) => {
            if (blobs.get(u) === null)
                throw new Error("STOFF: die Foundry bootet nicht — die Engine importiert im Kreis (" + u + ")");
            if (!blobs.has(u)) {
                blobs.set(u, null);
                const q = importe(hole(u), u, modul);
                blobs.set(u, URL.createObjectURL(new Blob([q], { type: "text/javascript" })));
            }
            return blobs.get(u);
        };
        bereit
            .then(() => {
                const manifest = JSON.parse(hole(url("cores.manifest.json")));
                if (!Array.isArray(manifest) || !manifest.length)
                    throw new Error("STOFF: die Foundry bootet nicht — das Kern-Manifest trägt keinen Kern");
                // eine Bibliothek neben den Kernen (`lib`, bis w5-pipeline three r128 + BufferGeometryUtils) wäre eine zweite
                // Engine im Faden — sie bricht beim Namen, nie still übergangen
                const lib = manifest.filter((c) => c && c.lib).map((c) => c.id || c.ns);
                if (lib.length)
                    throw new Error(
                        "STOFF: die Foundry bootet nicht — das Kern-Manifest trägt lib (" + lib.join(", ") + ")"
                    );
                const motoren = [...new Set(manifest.map(engine).filter(Boolean))];
                if (motoren.length !== 1)
                    throw new Error("STOFF: die Foundry bootet nicht — " + motoren.length + " Engines im Manifest");
                return import(modul(motoren[0])).then((T) => {
                    for (const u of blobs.values()) URL.revokeObjectURL(u);
                    return [manifest, T, motoren[0]];
                });
            })
            .then(([manifest, T, motor]) =>
                Promise.all(
                    (b.buecher || []).map((e) =>
                        pruefe(e.kanon, e.sig, e.autor)
                            .then((ok) => (ok ? auspacken(JSON.parse(e.kanon).buch, b.buchMax) : false))
                            .catch(() => null)
                            .then((quelle) => [e, quelle])
                    )
                ).then((buecher) => [manifest, T, motor, buecher])
            )
            .then(([server, T, motor, buecher]) => {
                const manifest = server.slice();
                const liste = (feld, kerne = manifest) => {
                    const out = [];
                    for (const core of kerne)
                        for (const s of [].concat((core && core[feld]) || []))
                            if (typeof s === "string" && s) out.push(url(s));
                    return out;
                };
                // DIE BÜCHER DES SPIELERS in die EINE Liste: ein Buch nennt seinen Namensraum selbst — der EINE `__<art>Core`
                // seines Quelltexts, den kein Kern des Servers trägt; seine Zeile steht VOR der Schale (ihr Stempel liest sie)
                const ab = (e, grund) => W.postMessage({ type: "buch-abgewiesen", code: e.code, grund });
                const vergeben = new Set(manifest.flatMap((c) => [c.id, c.ns]).filter(Boolean));
                const zeilen = [];
                // DIE QUELLE EINES BUCHS HOLT KEIN ABRUF (w28-weltbild-kalt): sie liegt unter einer Blob-Adresse, und die CSP der
                // Seite (connect-src ohne blob:) trägt im Faden weder XHR noch fetch dorthin, nur importScripts — die Schale
                // bekommt den Text, den der Start schon hält (`texte`, über den EINEN Abruf). Bis hier fiel ihr Abruf, und
                // die Platte des Fadens schwieg sich aus: mit einem Buch des Spielers baute jeder Boot jede Lieferung neu.
                const texte = new Map();
                for (const [e, quelle] of buecher) {
                    if (typeof quelle !== "string") {
                        ab(e, quelle === false ? "signatur" : "auspacken");
                        continue;
                    }
                    const ns = [...new Set(quelle.match(/\b__[A-Za-z]\w*Core\b/g) || [])].filter(
                        (n) => !vergeben.has(n)
                    );
                    const id = ns.length === 1 ? ns[0].slice(2, -4) : null;
                    if (!id || vergeben.has(id)) {
                        ab(e, "namensraum (" + ns.length + " freie __…Core)");
                        continue;
                    }
                    [id, ns[0]].forEach((n) => vergeben.add(n));
                    const u = URL.createObjectURL(new Blob([quelle], { type: "text/javascript" }));
                    texte.set(u, quelle);
                    zeilen.push([e, { id, ns: ns[0], scripts: [u], buch: e.code }]);
                    manifest.push(zeilen[zeilen.length - 1][1]);
                }
                const kerne = manifest.map((c) => ({
                    id: c.id || c.ns,
                    ns: c.ns || null,
                    basis: !!c.bruecke,
                    urls: c.buch
                        ? c.scripts.slice()
                        : liste("scripts", [c]).concat(c.engine ? [motor] : [], liste("bruecke", [c])),
                }));
                schale({
                    lesen: b.lesen,
                    ecken: b.ecken,
                    format: b.format,
                    deckel: b.deckel,
                    platte: b.platte,
                    kerne,
                    wirt: b.wirt || [],
                    hole: (u) => (texte.has(u) ? texte.get(u) : spaeter(u)),
                });
                T.ColorManagement.enabled = false;
                W.THREE = Object.assign({}, T);
                W.__PHYTO_FOUNDRY_WORKER = true;
                W.__anazhCores = manifest; // die Brücke liest die ns-Kerne generisch (vor den importScripts)
                W.importScripts(...liste("scripts", server).map(adresse));
                // je Buch der Lauf als Richter: es lädt, setzt seinen Namensraum und lässt jeden stehenden Kern, wie er war —
                // sonst fällt es beim Namen, seine Zeile verlässt die Liste, der Kern steht wieder
                for (const [e, zeile] of zeilen) {
                    const vorher = Object.keys(W)
                        .filter((k) => /^__\w+Core$/.test(k))
                        .map((k) => [k, W[k]]);
                    let grund = null;
                    try {
                        W.importScripts(zeile.scripts[0]);
                    } catch (err) {
                        grund = "laden: " + String((err && err.message) || err).slice(0, 120);
                    }
                    const fremd = vorher.filter(([k, v]) => W[k] !== v);
                    if (!grund && fremd.length) grund = "überschreibt " + fremd.map(([k]) => k).join(", ");
                    if (!grund && (!W[zeile.ns] || typeof W[zeile.ns] !== "object"))
                        grund = "namensraum (" + zeile.ns + " steht nicht)";
                    if (!grund) continue;
                    for (const [k, v] of fremd) W[k] = v;
                    delete W[zeile.ns];
                    manifest.splice(manifest.indexOf(zeile), 1);
                    ab(e, grund);
                }
                W.importScripts(...liste("bruecke").map(adresse)); // die Brücke startet sich selbst
                W.removeEventListener("message", halte);
                for (const data of gehalten.splice(0)) W.dispatchEvent(new W.MessageEvent("message", { data }));
            })
            .catch((e) =>
                setTimeout(() => {
                    throw e;
                })
            );
    }
    // ==================== DIE TRANSPORT-SCHALE: der Host-Teil des Foundry-Kanals IM Worker ====================
    // Befund 02.10. (Fluss-Linse, Mess-Wiese, Holz voll): beim Boot liefen 262 Studio-Assets = 404 MB durch den
    // HAUPT-Thread — strukturierter Klon beim Empfang (Σ 600 ms, max 76 ms je Antwort), IDB-Put-Serialisierung
    // (Σ 3,7 s, max 207 ms) und IDB-Gets hinter den Schreib-Transaktionen (Median 3,3 s, max 60 s); 32 % der
    // Bytes (aWind · aCenter · aType) las niemand. Die Schale läuft im Worker VOR den Studio-Skripten (der
    // Boot-Blob stellt ihren Quelltext voran, `_ensureAssetFoundry`) und trägt den ganzen Transport:
    //   PLATTE        Get · Put je Lieferung unter dem GESETZ-SHA ihrer Kerne (pipeline.K4 Stufe 2): je Kern SHA-256 über
    //                 seine Quellen (`cfg.kerne`). Eine Lieferung hängt an den Kernen, die ihr Bau LAS (w28-platte-fein): die
    //                 Basis (der Kern der Brücke), jeder Kern, dessen Tafel sie trägt (PRESETS, exportSettlement), und jeder,
    //                 dessen Namensraum der Studio-Lauf beim Namen las (die Lese-Spur) — ihr Schlüssel trägt deren SHA nach
    //                 dem Rest (`f<FOUNDRY_PLATTE_FORMAT>~<rest>~<kern>:<sha>,…`): ein geänderter Kern baut nur seine Leser
    //                 neu (bis 28.10. leerte jeder Kern-Edit die ganze Platte, bis 13.11. jeder Edit an einem GENANNTEN Kern).
    //                 Die Fassungen eines Kerns liegen nebeneinander, das Öffnen fegt nichts; der Deckel urteilt nach Alter
    //                 und Gewicht (`cfg.deckel`). Der Haupt-Thread fasst die Platte nie an (Store `anazhFoundryAssets/assets`).
    //   KONSUM-WAND   nur die Attribute, die `_foundryBuildMesh` liest (FOUNDRY_LESEN), reisen und liegen auf Platte; die
    //                 Ecken aCenter · aType nur an einem Teil, dessen aType einen Typ trägt, den ein Leser des Wirts liest
    //                 (`cfg.ecken`, SAISON_GESETZ `typ`: Laub und Blüte das Jahr, der Halm die Ferne der Wiese `_halmFerne`) —
    //                 Rinde und Nadel stehen im Jahr, sie tragen nichts davon. Bis w14-wiese-saum strich die Schale sie am Halm:
    //                 r184 las das fehlende Attribut als 0, jede Ähre der Ferne streckte sich wie ein Halm (helle Striche am Horizont).
    //   VERENGUNG     Index Uint32 → Uint16, wo das Teil ≤ 65 536 Vertices trägt.
    //   TRANSFER      jede Asset-/Karten-/Pixel-Antwort reist zero-copy (die Puffer sind frisch je Antwort).
    //   SAISON-NAGEL  jeder Körper und jede Karte erreicht das Studio als Sommer (das Jahr färbt der Host).
    // DIE LIEFERUNGEN gehen alle durch DIESE Schale: ein `build-asset` mit `platte` (Rest `_foundryKoerperKey`:
    // `<preset>|<gestalt>|<lod>[|ov:…]`) fragt erst die Platte; ein Miss geht an das Studio (byte-unberührt), dessen Antwort
    // die Schale abfängt, verschlankt, schreibt und überträgt — so auch der Dorf-Export (`export-settlement`, Rest = SHA seiner
    // Frage) und der EINE Blatt-Atlas (der Buch-Faden fragt ihn nach dem Buch selbst). Die Karte backt der Welt-Renderer:
    // `karte` fragt die Platte (Treffer = ihre Bytes, Miss = null), `karte-ablage` legt die gebackene ab; ihr Wert trägt dazu
    // den Stempel des Wirts (`cfg.wirt`: die Engine, VERSION maskiert; das Gesetz des Stamms im Rest). Jede Antwort nennt die Kerne, die sie liest
    // (`lesen`, die Liefer-Marke). `vorrat` wärmt nur die Platte (leere Antwort). `nurPlatte` (der Ship-Hook
    // `__anazhLiveBake === false`) baut nie: Miss = leere Antwort. Diese Funktion läuft als
    // Quelltext im Worker — sie greift auf nichts außerhalb ihres eigenen Rumpfs zu.
    static _foundrySchale(cfg) {
        const W = globalThis; // der Worker-Scope (self)
        const LESEN = new Set(cfg.lesen);
        if (!Array.isArray(cfg.ecken) || !cfg.ecken.length)
            throw new Error(
                "STOFF: die Transport-Schale kennt die Typen der gelesenen Ecken nicht (cfg.ecken, SAISON_GESETZ typ)"
            );
        const ECKEN = new Set(cfg.ecken);
        if (typeof cfg.hole !== "function")
            throw new Error("STOFF: die Transport-Schale kennt den Abruf des Fadens nicht (cfg.hole, _foundryHole)");
        const roh = W.postMessage.bind(W);
        const schreibAuftrag = new Map(); // reqId (der Atlas: "blatt-atlas") → die Lieferung des Studio-Baus, der gerade läuft
        // DIE PLATTE HÄLT KEINEN FADEN. Die Studio-Fäden (Werk und Helfer, `_foundryHelfer`) teilen EINE IndexedDB. Ein
        // synchroner Studio-Lauf, gerufen aus dem Lese-Erfolg, hält dessen Transaktion bis zu seinem Ende offen — und jede
        // Transaktion des anderen Fadens wartet dahinter (gemessen 05.10., die frühere Feld-Linse der Bauten Erst-Boot: fünf L1-Körper des
        // Werks, in Takt 3 gesendet, kamen in Takt 746–753, einen Takt nach dem kalten Karten-Bake des Bäckers, der seine
        // Karten-Lese-Transaktion 742 Takte offen hielt). Darum läuft ein Studio-Auftrag erst, wenn DIESER Faden keine
        // Transaktion offen hat (`offen`), in Ankunfts-Reihenfolge — die Arbeits-Uhr des Hosts bleibt FIFO je Faden.
        let offen = 0,
            laeuft = false;
        const bauten = [];
        // DAS NACHPRÜFEN (einheit15, `erneuern`): die Körper, die das erste Bild aus der LETZTEN Fassung der Platte trug — ihr Neubau
        // läuft erst, wenn der Wirt das Weltbild meldet (`frei`, die Nachricht `erneuern`), und nur, wenn kein Auftrag wartet
        const erneuern = [];
        let frei = false;
        // DIE LESE-SPUR (w28-platte-fein): die Kerne, die der laufende Studio-Lauf beim Namen las (`spurAn`); außerhalb eines
        // Laufs null — die Schale selbst fragt nur, wer eine Art trägt (`eigner`)
        let spur = null;
        const los = () => {
            while (!laeuft && offen === 0 && (bauten.length || (frei && erneuern.length))) {
                laeuft = true;
                spur = new Set();
                try {
                    (bauten.length ? bauten : erneuern).shift()();
                } catch (e) {
                    // laut wie vorher (das Fehler-Ereignis des Workers), und die Schlange dahinter läuft weiter
                    setTimeout(() => {
                        throw e;
                    });
                } finally {
                    spur = null;
                    laeuft = false;
                }
            }
        };
        const tx = (d, art) => {
            const t = d.transaction("assets", art);
            offen++;
            let zu = false;
            const ende = () => {
                if (zu) return;
                zu = true;
                offen--;
                los();
            };
            t.addEventListener("complete", ende);
            t.addEventListener("abort", ende);
            return t;
        };
        // DAS GESETZ DER PLATTE: je Kern sein SHA (16 Hex, `G`). DIE KERNE EINER LIEFERUNG (`leser`, sortiert) sind die, die ihr
        // Bau LAS: die Kerne ohne Spur (`immer`: die Basis — der Kern der Brücke, er baut jede), ihre Eigner (`eigner`: die
        // Kerne, deren Tafel die Art trägt — wer baut, entscheidet die Brücke allein daran) und jeder Kern, dessen Namensraum
        // der Studio-Lauf beim Namen las (`spur`). Bis w28-platte-fein hing die Lieferung an jedem Kern, den ein gelesener im
        // Quelltext NENNT (eine Text-Suche): foundry-core nennt `__koerperCore` für die Tier-Haut und `__gelaendeCore` für
        // den Fels — jede Eiche und der Blatt-Atlas hingen an beiden, eine Landung im Körper-Kern baute 113 von 113
        // Lieferungen der Ankunft neu, byte-anders waren 2.
        const hex = (s) =>
            crypto.subtle
                .digest("SHA-256", new TextEncoder().encode(s))
                .then((b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join(""));
        // die Quellen holt der EINE Abruf des Fadens (`cfg.hole`, synchron): eine asynchrone Antwort stünde hinter den
        // Skript-Stempeln der Seite an (`_foundryHole`) — und mit ihr jede Lieferung, die die Platte fragt
        const text = (u) => new Promise((ok) => ok(cfg.hole(u)));
        const kerne = cfg.kerne || [];
        const D = cfg.deckel;
        if (cfg.platte && !(D && D.mb > 0 && D.tage > 0))
            throw new Error(
                "STOFF: die Transport-Schale kennt den Deckel der Platte nicht (cfg.deckel, FOUNDRY_PLATTE_DECKEL)"
            );
        let G = null;
        const immer = new Set(kerne.filter((k) => k.basis || !k.ns).map((k) => k.id));
        // DIE SPUR HÄNGT AM NAMEN: sobald die Platte steht (die Kerne des Fadens stehen dann längst, der Start lädt sie im Lauf
        // der Schale), liegt jeder Namensraum eines Kerns hinter seinem globalen Namen als Abruf — wer ihn in einem
        // Studio-Lauf liest (ein Kern den anderen: foundry-core die Hüllen-Maschine `__koerperCore` und das Fels-Gesetz
        // `self.__gelaendeCore`, die Schmiede den weichen Löser), steht in der Spur des Laufs. Die Brücke liest ihre
        // Kern-Liste EINMAL je Faden (foundry-bruecke.js `__zweitKerne`): Aufzählen ist kein Lesen, sie baut durch den Eigner.
        // Ein Name, der den Abruf nicht trägt (nicht konfigurierbar), zählt als immer gelesen.
        const spurAn = () => {
            for (const k of kerne) {
                const d = k.ns && Object.getOwnPropertyDescriptor(W, k.ns);
                if (!d) continue; // die Basis, oder ein Buch, das fiel (sein Name steht nicht)
                if (!("value" in d) || !d.configurable) {
                    immer.add(k.id);
                    continue;
                }
                let wert = d.value;
                Object.defineProperty(W, k.ns, {
                    configurable: true,
                    enumerable: d.enumerable,
                    get() {
                        if (spur) spur.add(k.id);
                        return wert;
                    },
                    set(v) {
                        wert = v;
                    },
                });
            }
        };
        const leser = (l, gelesen) => [...new Set([...immer, ...l.eigner, ...gelesen])].sort();
        // je Art die Kerne ihres letzten Treffers oder Baus in diesem Faden — die Vermutung des warmen Wegs (`lies`)
        const kennt = new Map();
        // was der Lauf las, der eben antwortet: seine Spur — eine Antwort außerhalb eines Laufs trägt jeden Kern
        const spurIn = (l) => (kennt.set(l.art, (l.kerne = leser(l, spur || kerne.map((k) => k.id)))), l.kerne);
        // DER SCHLÜSSEL: `f<format>~<rest>~<kern>:<sha>,…` — der Rest vorn. Die Schlüssel eines Rests sind das Register seiner
        // Fassungen (`lesart`): die Lese-Spur steht erst NACH dem Bau fest, die Frage an die Platte davor — sie liest die
        // Schlüssel des Rests und nimmt den, dessen Gesetz gilt (`wahl`: jeder seiner Kerne trägt heute denselben SHA, und er
        // nennt jeden Kern ohne Spur und jeden Eigner). Das trägt: ein Eintrag liegt unter den Kernen, die sein Bau las —
        // tragen sie denselben Text, liest derselbe Auftrag dieselben Kerne in derselben Folge und baut dieselben Bytes.
        // Daneben je Eintrag sein Gewicht (`g<format>~…`, Bytes) für den Deckel.
        const [KOPF, WAAGE, ENDE] = ["f" + cfg.format + "~", "g" + cfg.format + "~", String.fromCharCode(0xffff)];
        const paare = (ids) => ids.map((id) => id + ":" + G.sha.get(id)).join(",");
        const bereich = (rest) => W.IDBKeyRange.bound(KOPF + rest + "~", KOPF + rest + "~" + ENDE);
        const lesart = (k, rest) => {
            const i = k.lastIndexOf("~");
            if (k.slice(KOPF.length, i) !== rest) return null;
            const p = k
                .slice(i + 1)
                .split(",")
                .map((x) => x.split(":"));
            return { k, ids: p.map((x) => x[0]), gilt: p.every(([id, sha]) => G.sha.get(id) === sha) };
        };
        // → { k: der Schlüssel, der gilt (oder null), ids: seine Kerne — ohne Treffer die einer Fassung davor (für die Liefer-Marke),
        // alt: die LETZTE Fassung davor — die mit den meisten Kernen, deren SHA heute gilt (das Erste Bild nach einer Landung zeigt sie) }
        const wahl = (keys, l) => {
            const muss = leser(l, []);
            let [davor, nah] = [null, -1];
            for (const k of keys) {
                const e = lesart(String(k), l.rest);
                if (e && e.gilt && muss.every((id) => e.ids.includes(id))) return e;
                if (!e) continue;
                const n = e.k.slice(e.k.lastIndexOf("~") + 1).split(",").filter((p) => G.sha.get(p.split(":")[0]) === p.split(":")[1]).length; // prettier-ignore
                if (n >= nah) [davor, nah] = [e, n];
            }
            return { k: null, ids: davor && davor.ids, alt: davor && davor.k };
        };
        // DER SPIEGEL EINES KÖRPERS (early cutoff): ein 64-bit-Abdruck seiner verschlankten Bytes (zwei FNV-Bahnen über die Worte jedes
        // Puffers, die Schlüssel sortiert) — gleich vor und nach dem Neubau heißt: der Erbauer hat sich geändert, DIESER Körper nicht.
        // Band: rustc red-green (rustc-dev-guide „incremental compilation“): ein neu gerechnetes Ergebnis mit gleichem Hash färbt
        // seine Abnehmer grün; Rust 2016 (blog.rust-lang.org/2016/09/08/incremental): ein Neubau ohne Änderung kostet 10–22 % der Vollzeit.
        const spiegel = (x) => {
            let [a, b] = [0x811c9dc5, 0x9e3779b9];
            const wort = (w) => {
                a = Math.imul(a ^ w, 0x01000193);
                b = Math.imul(b ^ w, 0x85ebca6b) ^ (b >>> 13);
            };
            const lauf = (v) => {
                if (v == null) return wort(7);
                if (ArrayBuffer.isView(v)) {
                    const n4 = v.byteLength >> 2;
                    const w = v.byteOffset % 4 === 0 ? new Uint32Array(v.buffer, v.byteOffset, n4) : null;
                    const u = new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
                    wort(v.byteLength);
                    for (let i = 0; i < n4; i++) wort(w ? w[i] : u[4 * i] | (u[4 * i + 1] << 8) | (u[4 * i + 2] << 16) | (u[4 * i + 3] << 24)); // prettier-ignore
                    for (let i = n4 * 4; i < u.length; i++) wort(u[i]);
                    return;
                }
                if (typeof v !== "object") {
                    const s = String(v);
                    for (let i = 0; i < s.length; i++) wort(s.charCodeAt(i));
                    return wort(9);
                }
                for (const k of Object.keys(v).sort()) {
                    lauf(k);
                    lauf(v[k]);
                }
            };
            lauf(x);
            return (a >>> 0).toString(16) + (b >>> 0).toString(16);
        };
        // die Liefer-Marke: die Kerne im Schlüssel der Lieferung (ihre Spur; vor einem Bau die der Fassung davor)
        const liest = (l) => (G && l ? { kerne: l.kerne || leser(l, []), rest: l.rest } : undefined);
        const eigner = (traegt) =>
            kerne.filter((k) => k.ns && W[k.ns] && typeof W[k.ns] === "object" && traegt(W[k.ns])).map((k) => k.id);
        const artVon = (pid) => eigner((n) => !!n.PRESETS && Object.prototype.hasOwnProperty.call(n.PRESETS, pid));
        // das Gewicht eines Werts: die Bytes seiner Puffer und Texte (Körper, Fracht, Karte, Plan)
        const gewicht = (x) => {
            if (x == null || typeof x === "boolean") return 0;
            if (typeof x === "number") return 8;
            if (typeof x === "string") return x.length;
            if (ArrayBuffer.isView(x)) return x.byteLength;
            let n = 0;
            for (const k in x) n += gewicht(x[k]);
            return n;
        };
        let db = null;
        let dbTot = !cfg.platte || typeof indexedDB === "undefined";
        // DIE PLATTE FÄLLT LAUT (w28-weltbild-kalt): eine Platte, die der Wirt will und die nicht trägt — eine Quelle, die der
        // Faden nicht holt, eine IndexedDB, die nicht öffnet oder nicht schreibt —, meldet es EINMAL beim Namen
        // (`platte-fiel`, der Wirt loggt ERROR, `_foundryAntwort`); der Faden baut weiter jede Lieferung im Studio. Bis hier
        // fing ein stummes `catch` den Fall: der Faden arbeitete byte-gleich ohne Platte, und kein Lauf sagte es.
        const faellt = (grund) => {
            if (!dbTot) roh({ type: "platte-fiel", world: "terrain", grund: String(grund).slice(0, 200) });
            dbTot = true;
            return null;
        };
        // DER DECKEL DER PLATTE (w28-platte-fein): die Fassungen eines Kerns liegen NEBENEINANDER — das Öffnen fegt nichts
        // (bis hier fiel beim Öffnen jeder Schlüssel, dessen SHA kein Kern der laufenden Fassung trug: Boot A · B · A baute
        // dreimal alles, der zweite Faden einer anderen Fassung fegte 139 von 139). Über die Platte urteilt der Deckel, einmal
        // je Seite im Buch-Faden, nach ALTER und GEWICHT (`cfg.deckel`, FOUNDRY_PLATTE_DECKEL): das Alter eines Eintrags
        // sind die Tage, seit zuletzt ein Boot ihn treffen KONNTE — das Minimum über seine Kerne `<kern>:<sha>` aus `__zeit`
        // (der Tag, an dem ein Buch-Faden diesen SHA zuletzt trug; kein Treffer schreibt je, der warme Weg bleibt eine Lesung).
        // Es fällt: ein Schlüssel fremder Form (ein altes Format, sein Stempel), ein Eintrag älter als `tage`, und über `mb`
        // die ältesten zuerst (im selben Alter die schwersten) — nie ein Eintrag, den das Gesetz von heute trifft.
        // ZWEI FASSUNGEN JE KERN (huelle 7.12., Radeon „kein Tausch macht die Welt schwerer“; einheit 17: 34 fachwerk-Fassungen, 408 MB,
        // die Platte 771 von 768 MB — jeder heiße Tausch ist eine neue Fassung desselben Tags, das Alter sah sie alle als jung): je
        // Kern, den dieser Faden trägt, liegen nur die Fassung von heute und die jüngste andere (`__folge`: wann ein Buch-Faden die
        // Fassung zuerst trug — die Seite daneben, die noch die vorige fährt, trifft weiter); jeder Eintrag mit einer älteren fällt
        // sofort, gleich wie jung sein Tag. Ein Kern, den dieser Faden nicht trägt, bleibt unbeurteilt. Band: Erlang/OTP code_loading
        // (höchstens zwei Fassungen eines Moduls leben, die dritte Ladung räumt die älteste) — dieselbe Regel wie `_gesetzAdressen`.
        const deckel = (d) => {
            const melde = (e) => roh({ type: "platte-fiel", world: "terrain", teil: "deckel", grund: String((e && e.message) || e).slice(0, 200) }); // prettier-ignore
            try {
                const tag = Math.floor(Date.now() / 864e5);
                const t = tx(d, "readonly");
                const st = t.objectStore("assets");
                const [alle, waage, zt, ft] = [st.getAllKeys(), st.getAll(W.IDBKeyRange.bound(WAAGE, WAAGE + ENDE)), st.get("__zeit"), st.get("__folge")]; // prettier-ignore
                t.addEventListener("complete", () => {
                    const zeit = Object.assign({}, zt.result);
                    const folge = Object.assign({}, ft.result);
                    const heute = new Set(kerne.map((k) => k.id + ":" + G.sha.get(k.id)));
                    let neu = false;
                    for (const p of heute) if (folge[p] == null) [folge[p], neu] = [Date.now(), true];
                    // der Tag eines Paars: heute, wenn es gilt; ein fremdes ohne Eintrag zählt ab heute
                    const tagVon = (p) => {
                        if (zeit[p] == null || (heute.has(p) && zeit[p] !== tag)) [zeit[p], neu] = [tag, true];
                        return zeit[p];
                    };
                    heute.forEach(tagVon);
                    const keys = alle.result.map(String);
                    const bytes = new Map(keys.filter((k) => k.startsWith(WAAGE)).map((k, i) => [k.slice(WAAGE.length), +waage.result[i] || 0])); // prettier-ignore
                    const [weg, liegt] = [[], []];
                    for (const k of keys) {
                        if (k === "__zeit" || k === "__folge" || k.startsWith(WAAGE)) continue;
                        // fremde Form ist auch ein Rest mit der Zahl eines Tauschs (`_foundryPlattenRest`): kein Boot fragt ihn je
                        if (!k.startsWith(KOPF) || /\|t\d+$/.test(k.slice(KOPF.length, k.lastIndexOf("~")))) {
                            weg.push(k);
                            continue;
                        }
                        const kurz = k.slice(KOPF.length);
                        const p = kurz.slice(kurz.lastIndexOf("~") + 1).split(",");
                        const e = { kurz, p, alter: tag - Math.min(...p.map(tagVon)), b: bytes.get(kurz) || 0, trifft: p.every((x) => heute.has(x)) }; // prettier-ignore
                        bytes.delete(kurz);
                        if (e.alter > D.tage) weg.push(KOPF + kurz, WAAGE + kurz);
                        else liegt.push(e);
                    }
                    for (const kurz of bytes.keys()) weg.push(WAAGE + kurz); // ein Gewicht ohne Eintrag
                    // ZWEI FASSUNGEN JE KERN: je getragenem Kern die von heute und die jüngste andere (`__folge`, dann der Tag, dann die
                    // Zahl ihrer Einträge — eine Fassung von vor dieser Regel trägt keine Folge)
                    const kernVon = (x) => x.slice(0, x.indexOf(":"));
                    const getragen = new Set([...heute].map(kernVon));
                    const zahl = new Map();
                    for (const e of liegt) for (const x of e.p) if (!heute.has(x)) zahl.set(x, (zahl.get(x) | 0) + 1);
                    const rang = (y) => [folge[y] || 0, zeit[y] || 0, zahl.get(y) | 0];
                    const juenger = (a, b) => {
                        const [A, B] = [rang(a), rang(b)];
                        for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return A[i] > B[i];
                        return a > b;
                    };
                    const vorige = new Map();
                    for (const x of zahl.keys()) {
                        const [k, v] = [kernVon(x), vorige.get(kernVon(x))];
                        if (getragen.has(k) && (!v || juenger(x, v))) vorige.set(k, x);
                    }
                    let frei = 0;
                    const fassungFern = (x) =>
                        getragen.has(kernVon(x)) && !heute.has(x) && vorige.get(kernVon(x)) !== x;
                    for (const e of liegt)
                        if (e.p.some(fassungFern)) {
                            weg.push(KOPF + e.kurz, WAAGE + e.kurz);
                            frei += e.b;
                            e.faellt = true;
                        }
                    let summe = liegt.reduce((s, e) => s + (e.faellt ? 0 : e.b), 0);
                    const fern = liegt
                        .filter((e) => !e.trifft && !e.faellt)
                        .sort((a, b) => b.alter - a.alter || b.b - a.b);
                    for (const e of fern) {
                        if (summe <= D.mb * 1048576) break;
                        weg.push(KOPF + e.kurz, WAAGE + e.kurz);
                        summe -= e.b;
                        e.faellt = true;
                    }
                    // `__zeit` trägt nur Paare, die gelten oder die ein Eintrag noch nennt
                    const lebt = new Set(heute);
                    for (const e of liegt) if (!e.faellt) for (const x of e.p) lebt.add(x);
                    for (const p of Object.keys(zeit)) if (!lebt.has(p)) neu = delete zeit[p];
                    for (const p of Object.keys(folge)) if (!lebt.has(p)) neu = delete folge[p];
                    // DIE PLATTE KENNT IHR GEWICHT (einheit15, `/akt.speicher.platte`): was nach dem Deckel liegt — Einträge und Bytes je
                    // Studio (der Eigner der Art im Rest) und je Kern die Zahl seiner Fassungen nebeneinander
                    const je = new Map();
                    const fass = new Map();
                    for (const e of liegt) {
                        if (e.faellt) continue;
                        const a = e.kurz.slice(0, e.kurz.indexOf("~")).split("|")[0];
                        const s = /^(stl|orp|blatt-atlas)$/.test(a) ? a : artVon(a)[0] || "?";
                        const z = je.get(s) || [0, 0];
                        je.set(s, [z[0] + e.b, z[1] + 1]);
                        for (const x of e.p) (fass.get(x.split(":")[0]) || fass.set(x.split(":")[0], new Set()).get(x.split(":")[0])).add(x); // prettier-ignore
                    }
                    const mb = (b) => Math.round(b / 104857.6) / 10;
                    roh({ type: "platte-stand", world: "terrain", n: [...je.values()].reduce((s, z) => s + z[1], 0), mb: mb([...je.values()].reduce((s, z) => s + z[0], 0)), deckelMb: D.mb, weg: weg.length, frei: mb(frei), je: [...je].sort((a, b) => b[1][0] - a[1][0]).map(([s, z]) => [s, mb(z[0]), z[1]]), fassungen: [...fass].map(([k, s]) => [k, s.size]).sort((a, b) => b[1] - a[1]) }); // prettier-ignore
                    if (!weg.length && !neu) return;
                    try {
                        const t2 = tx(d, "readwrite");
                        const s2 = t2.objectStore("assets");
                        s2.put(zeit, "__zeit");
                        s2.put(folge, "__folge");
                        for (const k of weg) s2.delete(k);
                        t2.addEventListener("abort", () => melde(t2.error));
                        if (typeof t2.commit === "function") t2.commit();
                    } catch (e) {
                        melde(e);
                    }
                });
            } catch (e) {
                melde(e);
            }
        };
        const platte = dbTot
            ? Promise.resolve(null)
            : Promise.all(kerne.map((k) => Promise.all(k.urls.map(text)).then((t) => t.join("\n"))))
                  .then((quellen) =>
                      Promise.all(quellen.map(hex)).then((sha) => {
                          G = { sha: new Map(kerne.map((k, i) => [k.id, sha[i].slice(0, 16)])) };
                          return new Promise((resolve) => {
                              const req = indexedDB.open("anazhFoundryAssets", 1);
                              req.onupgradeneeded = () => req.result.createObjectStore("assets");
                              req.onerror = () =>
                                  resolve(faellt("die IndexedDB öffnet nicht — " + (req.error && req.error.message)));
                              req.onsuccess = () => {
                                  spurAn();
                                  if (W.name === "buch") deckel(req.result);
                                  resolve(req.result);
                              };
                          });
                      })
                  )
                  .catch((e) => faellt((e && e.message) || e))
                  .then((d) => {
                      db = d;
                      if (!d) dbTot = true;
                      // der Buch-Faden mit Platte kann geben (`gib`): der Wirt reicht ihm erst danach die Fragen der Geschwister — ein Faden
                      // älterer Schale (vor einheit16, geboren vor dem Tausch) hört sie nicht, für ihn sagt der Wirt sofort nein
                      if (d && W.name === "buch") roh({ type: "draht-kann", world: "terrain" });
                      // die Platte trägt Ortspläne (einheit17, `ortplan`): erst dann fragt der Wirt sie — eine Schale älteren Codes (der
                      // Faden einer Seite vor dem Tausch) hörte die Frage nie, die Wahl wartete ihre Frist
                      if (d) roh({ type: "ortplan-kann", world: "terrain" });
                      return d;
                  });
        // die Schlüssel des Rests einer Lieferung `l` am Store `st` (eine Lese-Transaktion) → ihre Wahl (`wahl`); `l.kerne` trägt ihre Kerne
        const frage = (st, l, dann) => {
            const q = st.getAllKeys(bereich(l.rest));
            q.onsuccess = () => {
                const e = wahl(q.result, l);
                l.kerne = e.ids || undefined;
                l.altK = e.k ? null : e.alt || null;
                dann(e.k);
            };
            q.onerror = () => dann(null);
        };
        // Der Platten-Wert einer Lieferung `l` ({art, eigner, rest}) — oder null. DER WARME WEG IST EINE LESUNG: zuerst der
        // VERMUTETE Schlüssel — der Rest unter den Kernen, die dieser Faden an der Art zuletzt sah (`kennt`), dazu Basis und
        // Eigner, mit den SHA von heute. Liegt dort ein Wert, ist er der Treffer: sein Gesetz gilt (jeder Kern im Schlüssel
        // trägt den SHA von heute), und er nennt jeden Kern ohne Spur und jeden Eigner. Erst wenn er fehlt, liest die Frage die
        // Schlüssel des Rests (`wahl`: eine Fassung unter anderen Kernen) — ginge sie jeder Lesung voraus, kostete der Treffer
        // zwei Anfragen (200 Körper zu 300 kB warm: 0,72 → 0,88 ms je Lieferung).
        const lies = (l) =>
            platte.then((d) =>
                d
                    ? new Promise((resolve) => {
                          const wert = (g) => (g.result && typeof g.result === "object" ? g.result : null);
                          try {
                              const st = tx(d, "readonly").objectStore("assets");
                              const ids = leser(l, kennt.get(l.art) || []);
                              const vermutet = KOPF + l.rest + "~" + paare(ids);
                              const v = st.get(vermutet);
                              v.onsuccess = () => {
                                  if (wert(v)) return resolve(((l.kerne = ids), wert(v)));
                                  frage(st, l, (k) => {
                                      // DIE LETZTE FASSUNG (`l.stale`, nur ein Körper der Welt): gilt kein Schlüssel, trägt sie das
                                      // Bild, bis der Neubau sie bestätigt oder ersetzt (`l.alt`, der Auftrag des Nachprüfens)
                                      if (!k && l.stale && l.altK) {
                                          const g = st.get(l.altK);
                                          g.onsuccess = () => resolve(wert(g) ? ((l.alt = l.altK), wert(g)) : null);
                                          g.onerror = () => resolve(null);
                                          return;
                                      }
                                      if (!k || k === vermutet) return resolve(null);
                                      kennt.set(l.art, l.kerne);
                                      const g = st.get(k);
                                      g.onsuccess = () => resolve(wert(g));
                                      g.onerror = () => resolve(null);
                                  });
                              };
                              v.onerror = () => resolve(null);
                          } catch (_e) {
                              resolve(null);
                          }
                      })
                    : null
            );
        // der Wert unter den Kernen, die sein Bau las (`l.kerne`), daneben sein Gewicht
        const schreib = (l, wert) => {
            if (!db || dbTot) return;
            try {
                const t = tx(db, "readwrite");
                const st = t.objectStore("assets");
                const k = l.rest + "~" + paare(l.kerne);
                st.put(wert, KOPF + k).onerror = (ev) => {
                    // Quota/Fehler → nur noch Studio, laut und nie halb
                    faellt(
                        "ein Wert schreibt nicht — " + (ev && ev.target && ev.target.error && ev.target.error.message)
                    );
                };
                st.put(gewicht(wert), WAAGE + k);
                // Der Put schließt, ohne dass dieser Faden seinen Erfolg erst abholt (er fällt mitten in einen Studio-
                // Lauf): der nächste Lauf wartet nur einen Ereignis-Umlauf, nie die Schreib-Zeit.
                if (typeof t.commit === "function") t.commit();
            } catch (e) {
                faellt("ein Wert schreibt nicht — " + (e && e.message));
            }
        };
        // die Einträge `keys` (volle Schlüssel) samt ihrem Gewicht fallen von der Platte
        const weg = (keys) => {
            if (!db || dbTot) return;
            try {
                const st = tx(db, "readwrite").objectStore("assets");
                for (const k of keys) [k, WAAGE + k.slice(KOPF.length)].forEach((x) => st.delete(x));
            } catch (e) {
                faellt("ein Eintrag fällt nicht — " + (e && e.message));
            }
        };
        // Liegt die Lieferung auf der Platte? (nur die Schlüssel: der Vorrat fragt nie die Bytes)
        const hat = (l) =>
            platte.then((d) =>
                d
                    ? new Promise((resolve) => {
                          try {
                              frage(tx(d, "readonly").objectStore("assets"), l, (k) => resolve(!!k));
                          } catch (_e) {
                              resolve(false);
                          }
                      })
                    : false
            );
        // DER DRAHT (einheit16; Schöpfer 6.12. ≈ 22:31: „wenn die radeon als master die welt rechnet, wird sie gestreamt und die gtx
        // selbst muss weniger rechnen“): WAS EIN GERÄT GEBAUT HAT, BAUT KEIN ZWEITES. Fehlt der Platte ein Körper, fragt die Schale die
        // Geschwister (`draht-frage` → der Wirt, stamm/netz-p2p.js `_drahtVomFaden`: der Werk-Raum am Signal-Dienst) unter IHREM Gesetz
        // (je Kern der SHA von heute — der Schlüssel ist geräte-frei); wer ihn trägt, gibt ihn als DATEN (`kodiere`: JSON, Puffer als
        // Base64 einer festen Liste von Arten — nichts Geliefertes wird ausgeführt), die Schale prüft Schlüssel und Abdruck
        // (`genommen`), legt ihn auf die eigene Platte und antwortet; erst was keiner trägt, baut das Studio. Band: Dolstra 2006 (Nix,
        // „substituters“: vor dem Bau fragt der Bauer, wer das Ergebnis unter demselben Hash trägt); Froyd 2019 (Mozilla, Bazel mit
        // entferntem Speicher: ein CI-Bau 30 → 5 min, −83 % — die Latenz des Netzes entscheidet, darum EIN Bündel je Takt)
        const ARTEN = new Set(["Float32Array", "Float64Array", "Int8Array", "Int16Array", "Int32Array", "Uint8Array", "Uint8ClampedArray", "Uint16Array", "Uint32Array"]); // prettier-ignore
        const kodiere = (wert) =>
            JSON.stringify(wert, (_k, v) => {
                if (!ArrayBuffer.isView(v)) return v;
                const u = new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
                let s = "";
                for (let i = 0; i < u.length; i += 0x8000)
                    s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
                return { $a: v.constructor.name, b: btoa(s) };
            });
        const dekodiere = (s) =>
            JSON.parse(s, (_k, v) => {
                if (!v || typeof v !== "object" || !("$a" in v)) return v;
                if (!ARTEN.has(v.$a) || typeof v.b !== "string")
                    throw new Error("eine fremde Art " + String(v.$a).slice(0, 24));
                const bin = atob(v.b);
                const u = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
                return new W[v.$a](u.buffer);
            });
        let drahtN = 0;
        const drahtOffen = new Map(); // id → { l, dann }
        // `dann(wert | null)`: der Wert eines Geschwisters, geprüft und auf der eigenen Platte — oder null (keiner trägt ihn)
        const holen = (l, dann) => {
            if (!G || dbTot) return dann(null);
            const id = ++drahtN;
            drahtOffen.set(id, { l, dann });
            roh({ type: "draht-frage", world: "terrain", id, kopf: KOPF, rest: l.rest, muss: leser(l, []), sha: paare(kerne.map((k) => k.id)) }); // prettier-ignore
        };
        const genommen = (m) => {
            const o = drahtOffen.get(m.id);
            if (!o) return;
            drahtOffen.delete(m.id);
            if (typeof m.s !== "string") return o.dann(null);
            const falsch = (grund) => (roh({ type: "draht-falsch", world: "terrain", rest: o.l.rest, grund }), o.dann(null)); // prettier-ignore
            hex(m.s).then((h) => {
                if (h !== m.h) return falsch("der Abdruck der Bytes trifft nicht");
                const e = typeof m.k === "string" && m.k.startsWith(KOPF) ? lesart(m.k, o.l.rest) : null;
                if (!e || !e.gilt || !leser(o.l, []).every((id) => e.ids.includes(id)))
                    return falsch("der Schlüssel trägt nicht das Gesetz von heute");
                let wert;
                try {
                    wert = dekodiere(m.s);
                } catch (x) {
                    return falsch(String((x && x.message) || x).slice(0, 120));
                }
                if (!wert || typeof wert !== "object") return falsch("kein Wert");
                [o.l.kerne, o.l.draht, o.l.gelegt] = [e.ids, true, gewicht(wert)];
                kennt.set(o.l.art, e.ids);
                schreib(o.l, wert);
                o.dann(wert);
            });
        };
        // DER GEBER: ein Geschwister fragt (`draht-gib`, der Wirt reicht es dem Buch-Faden) — der Schlüssel des Rests, dessen jeder Kern
        // den SHA des FRAGENDEN trägt und der jeden seiner Pflicht-Kerne nennt, gelesen und als Daten gegeben; sonst nein
        const gib = (m) => {
            const nein = () => roh({ type: "draht-gabe", world: "terrain", id: m.id, s: null });
            if (m.kopf !== KOPF || typeof m.rest !== "string" || typeof m.sha !== "string" || !Array.isArray(m.muss)) return nein(); // prettier-ignore
            const recht = new Map(m.sha.split(",").map((p) => p.split(":")));
            platte.then((d) => {
                if (!d) return nein();
                try {
                    const st = tx(d, "readonly").objectStore("assets");
                    const q = st.getAllKeys(bereich(m.rest));
                    q.onsuccess = () => {
                        const k = q.result.map(String).find((x) => {
                            const i = x.lastIndexOf("~");
                            const p = x
                                .slice(i + 1)
                                .split(",")
                                .map((y) => y.split(":"));
                            return x.slice(KOPF.length, i) === m.rest && p.every(([id, sha]) => recht.get(id) === sha) && m.muss.every((id) => p.some((y) => y[0] === id)); // prettier-ignore
                        });
                        if (!k) return nein();
                        const g = st.get(k);
                        g.onsuccess = () => {
                            if (!g.result || typeof g.result !== "object") return nein();
                            const s = kodiere(g.result);
                            hex(s).then((h) => roh({ type: "draht-gabe", world: "terrain", id: m.id, k, h, s }));
                        };
                        g.onerror = nein;
                    };
                    q.onerror = nein;
                } catch (_e) {
                    nein();
                }
            });
        };
        const schlank = (meshes) => {
            for (const m of meshes) {
                if (!m || typeof m !== "object") continue;
                for (const k of Object.keys(m)) {
                    const a = m[k];
                    if (a && a.array && ArrayBuffer.isView(a.array) && !LESEN.has(k)) delete m[k];
                }
                // die Ecken: nur, wo eine Ecke einen gelesenen Typ trägt — sonst reisen sie nie (die Nadel-Krone)
                const typ = m.aType && m.aCenter && m.aCenter.array ? m.aType.array : null;
                let gelesen = false;
                for (let i = 0; typ && i < typ.length && !gelesen; i++) gelesen = ECKEN.has(typ[i]);
                if (!gelesen) {
                    delete m.aCenter;
                    delete m.aType;
                }
                if (m.index instanceof Uint32Array && m.position && m.position.array.length / 3 <= 65536)
                    m.index = Uint16Array.from(m.index);
            }
            return meshes;
        };
        const puffer = (meshes) => {
            const set = new Set();
            for (const m of meshes) {
                if (!m || typeof m !== "object") continue;
                for (const k of Object.keys(m)) {
                    const a = m[k];
                    if (a && a.array && ArrayBuffer.isView(a.array)) set.add(a.array.buffer);
                }
                if (m.index && ArrayBuffer.isView(m.index)) set.add(m.index.buffer);
            }
            return Array.from(set);
        };
        const fracht = (fr) =>
            Array.from(new Set(fr.rgba.mips.concat(fr.bc ? fr.bc.mips : []).map((s) => s.data.buffer)));
        const antwort = (m, meshes, vonPlatte, l, frei) =>
            roh(
                {
                    type: "asset",
                    world: "terrain",
                    cv: 1,
                    reqId: m.reqId,
                    presetId: m.presetId,
                    seed: m.seed,
                    lod: m.lod | 0,
                    meshes,
                    platte: vonPlatte,
                    liefer: liest(l),
                    ...(frei > 0 ? { budget: { frei } } : {}),
                    ...(l && l.alt ? { alt: true } : {}),
                    ...(l && l.draht ? { draht: true, gelegt: l.gelegt } : {}), // vom Geschwister, jetzt auf der eigenen Platte
                },
                puffer(meshes)
            );
        W.postMessage = function (msg, a, b) {
            const auftrag = msg && schreibAuftrag.get(msg.type === "blatt-atlas" ? msg.type : msg.reqId);
            if (auftrag) schreibAuftrag.delete(msg.type === "blatt-atlas" ? msg.type : msg.reqId);
            if (msg && msg.type === "asset" && Array.isArray(msg.meshes)) {
                msg.bau = true; // das Bau-Ereignis im Werk (die Liefer-Marke): nur ein Studio-Lauf antwortet hier
                schlank(msg.meshes);
                if (auftrag !== undefined) {
                    if (G) spurIn(auftrag);
                    msg.liefer = liest(auftrag);
                    // Put VOR dem Transfer (die Serialisierung läuft hier im Worker; danach sind die Puffer weg).
                    // der Stein außer der Zeile (E8.1, `budget.frei`) liegt mit dem Körper — die Leiste der Werkstatt liest ihn auch von der Platte
                    const frei = msg.budget && msg.budget.frei > 0 ? msg.budget.frei : 0;
                    const wert = frei ? { meshes: msg.meshes, frei } : { meshes: msg.meshes };
                    if (msg.meshes.length) schreib(auftrag, wert);
                    if (msg.meshes.length && db && !dbTot) msg.gelegt = gewicht(wert); // das Wachstum der Platte (`/akt.speicher.platte`)
                    // DAS NACHPRÜFEN SCHLIESST (einheit15): der Neubau liegt unter dem Gesetz von heute, die Fassung, die er ersetzt,
                    // fällt von der Platte (`weg`: die Platte wächst je Landung nur um die Körper, deren Bytes sich änderten). Gleiche
                    // Bytes tauschen nichts in der Welt; andere sagt der Wirt beim Namen und tauscht den Körper im Bild (`_foundryErneuert`).
                    if (auftrag.erneuert) {
                        const neu = KOPF + auftrag.rest + "~" + paare(auftrag.kerne);
                        if (auftrag.erneuert.alt !== neu) weg([auftrag.erneuert.alt]);
                        return roh({
                            type: "asset-erneuert",
                            world: "terrain",
                            presetId: msg.presetId,
                            rest: auftrag.rest,
                            gleich: spiegel(wert) === auftrag.erneuert.h,
                            liefer: msg.liefer,
                        }); // prettier-ignore — er ersetzt eine Fassung, die Platte wächst nicht
                    }
                    // Der Vorrat: der Körper liegt jetzt auf der Platte — zum Haupt-Thread reist er nicht (kein Leser).
                    if (auftrag.vorrat) return roh(Object.assign({}, msg, { meshes: [], vorrat: true }));
                }
                return roh(msg, puffer(msg.meshes));
            }
            // Das Bild des EINEN Blatt-Atlas (es reist nach dem Buch, B3a): die Schale macht es im Worker zur FRACHT
            // (`__phytoCore.blattAtlasFracht`: BC3 ab Stufe 0 für den Wirt mit BC (K20), rgba ab Stufe 1 ohne), legt sie auf
            // die Platte und reicht sie per Transfer, nie als Klon — der Haupt-Thread kodiert nichts.
            if (msg && msg.type === "blatt-atlas" && msg.blattAtlas && Array.isArray(msg.blattAtlas.mips)) {
                const fr = W.__phytoCore.blattAtlasFracht(msg.blattAtlas, true);
                if (G && auftrag) spurIn(auftrag);
                if (fr && auftrag) schreib(auftrag, fr);
                return roh(
                    Object.assign({}, msg, { blattAtlas: fr, bau: true, liefer: liest(auftrag) }),
                    fr ? fracht(fr) : []
                );
            }
            // Der Plan des Dorfs (der Dorf-Export, reine Daten): auf die Platte, wenn das Studio einen trug
            if (msg && msg.type === "settlement") {
                if (G && auftrag) spurIn(auftrag);
                if (auftrag && msg.plan) schreib(auftrag, { plan: msg.plan });
                return roh(Object.assign({}, msg, { bau: true, liefer: liest(auftrag) }));
            }
            return roh(msg, a, b);
        };
        // DER EINE BLATT-ATLAS: der Buch-Faden fragt ihn nach dem Buch selbst (B3a, vor jedem Körper seiner Schlange) — von
        // der Platte, sonst malt ihn das Studio (Kanal `blatt-atlas`) und die Schale legt seine Fracht ab.
        if (W.name === "buch") {
            const l = { art: "blatt-atlas", eigner: [], rest: "blatt-atlas" };
            lies(l).then((wert) => {
                if (wert && wert.rgba)
                    return roh(
                        { type: "blatt-atlas", world: "terrain", blattAtlas: wert, platte: true, liefer: liest(l) },
                        fracht(wert)
                    );
                schreibAuftrag.set("blatt-atlas", l);
                bauten.push(() => W.onmessage({ data: { type: "blatt-atlas" } }));
                los();
            });
        }
        // DIE KARTE: ihr Wert trägt den Stempel des Wirts (die Quellen des Welt-Renderers, VERSION maskiert: ein Versions-
        // Sprung allein baut keine Karte neu); ohne ihn gibt es keine Karte auf der Platte. SIE HÄNGT AN DEN KERNEN, DIE IHR
        // KÖRPER LAS (w28-platte-fein): der Wirt backt sie aus einem Körper und nennt dessen Rest in der Ablage (`koerper`) —
        // die Schale liest die Kerne am Schlüssel dieses Körpers unter dem Gesetz von heute (`kerneVon`); steht er dort nicht,
        // trägt die Karte jeden Kern. Der Stempel `w` ist der SHA über die Engine (`start.wirt`); das Gesetz des Stamms, durch
        // dessen Methoden der Bake im Haupt-Faden läuft, trägt der Rest selbst (`|g<Fassung>`, die Hülle des Bakes — karte2, karte4).
        let wirt = null;
        const wirtSha = () =>
            wirt ||
            (wirt = Promise.all((cfg.wirt || []).map(text))
                .then((t) => (t.length ? hex(t.map((s) => s.replace(/VERSION = "[^"]*"/g, "")).join("\n")) : null))
                // eine Quelle des Wirts, die der Faden nicht holt: laut beim Namen, die Platte trägt dann keine Karte
                .catch((e) => {
                    roh({
                        type: "platte-fiel",
                        world: "terrain",
                        teil: "karte",
                        grund: String((e && e.message) || e).slice(0, 200),
                    });
                    return null;
                }));
        const kerneVon = (d, rest) =>
            new Promise((resolve) => {
                const k = { eigner: [], rest };
                if (typeof rest !== "string") return resolve(null);
                try {
                    frage(tx(d, "readonly").objectStore("assets"), k, (treffer) => resolve(treffer ? k.kerne : null));
                } catch (_e) {
                    resolve(null);
                }
            });
        const karte = (m) => {
            const l = { art: "karte|" + m.presetId, eigner: artVon(m.presetId), rest: m.platte };
            if (m.type === "karte-ablage")
                return platte.then(
                    (d) =>
                        d &&
                        m.karte &&
                        wirtSha().then(
                            (w) =>
                                w &&
                                kerneVon(d, m.koerper).then((ids) => {
                                    l.kerne = leser(l, ids || kerne.map((k) => k.id));
                                    schreib(l, Object.assign({ w }, m.karte));
                                })
                        )
                );
            return lies(l)
                .then((wert) => wert && wirtSha().then((w) => (w === wert.w && wert.jahr === m.jahr ? wert : null)))
                .then((wert) =>
                    roh(
                        {
                            type: "karte",
                            world: "terrain",
                            reqId: m.reqId,
                            karte: wert ? { bytes: wert.bytes, frame: wert.frame, jahr: wert.jahr } : null,
                            platte: !!wert,
                            liefer: liest(l),
                        },
                        wert ? [wert.bytes.buffer] : []
                    )
                );
        };
        // DER ORTSPLAN IST EIN STÜCK DER PLATTE (einheit17, der Wirt `_ortWahlGeholt`): die Antwort der Ort-Wahl im Ort-Faden liegt
        // hier wie ein Körper — ihr Rest ist der SHA ihrer GANZEN Frage (der Auftrag an den Faden samt dem Gesetz seiner Tafel, der
        // Fassung seiner Bücher und dem Stempel der Welt), ihre Eigner die Kerne mit `ortPlan`. `ortplan` liest die Platte, dann den
        // Draht (`holen`: ein Geschwister trug ihn) — erst wenn keiner ihn trägt, antwortet sie null mit dem Rest, der Wirt rechnet im
        // Faden und legt die Antwort ab (`ortplan-ablage`). Der Plan des Markts Daetert rechnet 16–18 s im Faden, ein Dorf 3–4 s.
        const ortplanL = (rest) => ({ art: "orp", eigner: eigner((n) => typeof n.ortPlan === "function"), rest });
        const ortplan = (m) => {
            if (m.type === "ortplan-ablage")
                return platte.then((d) => {
                    if (!d || typeof m.rest !== "string" || !m.wert || typeof m.wert !== "object") return;
                    const l = ortplanL(m.rest);
                    l.kerne = leser(l, []);
                    schreib(l, m.wert);
                    roh({ type: "ortplan-gelegt", world: "terrain", gelegt: gewicht(m.wert) }); // das Wachstum der Platte (`/akt.speicher.platte`)
                });
            const antworte = (l, wert, draht) =>
                roh({ type: "ortplan", world: "terrain", reqId: m.reqId, rest: l ? l.rest : null, wert: wert || null, platte: !!wert && !draht, draht: !!wert && !!draht, gelegt: wert && draht ? gewicht(wert) : 0, liefer: l ? liest(l) : undefined }); // prettier-ignore
            if (dbTot) return antworte(null, null);
            return hex(JSON.stringify(m.frage, (k, v) => (ArrayBuffer.isView(v) ? Array.from(v) : v))).then((h) => {
                const l = ortplanL("orp|" + h.slice(0, 32));
                return lies(l).then((wert) => (wert ? antworte(l, wert) : holen(l, (g) => antworte(l, g, true))));
            });
        };
        // Der Kanal-Hörer steht VOR dem `onmessage` des Studios (registriert beim Import) — er sieht jede
        // Nachricht zuerst und hält jeden Auftrag einer Lieferung an. DER SAISON-NAGEL (V18.527): jeder Bau ist
        // Golden-Sommer — das Studio sieht season "summer", gleich was der Auftrag trägt; das Jahr färbt der Host
        // (uSeasonMul). So kann kein Saison-Rest im Studio (setSeasonColors) einen Körper oder die Platte färben.
        W.addEventListener("message", (ev) => {
            const m = ev.data;
            if (!m || !/^(build-asset|export-settlement|karte|karte-ablage|ortplan|ortplan-ablage|erneuern|draht-gib|draht-antwort)$/.test(m.type)) return; // prettier-ignore
            ev.stopImmediatePropagation();
            if (m.type === "erneuern") return ((frei = true), los());
            if (m.type === "draht-gib") return gib(m);
            if (m.type === "draht-antwort") return genommen(m);
            if (m.type === "karte" || m.type === "karte-ablage") return karte(m);
            if (m.type === "ortplan" || m.type === "ortplan-ablage") return ortplan(m);
            const weiter = Object.assign({}, m, { season: "summer" });
            delete weiter.platte;
            delete weiter.nurPlatte;
            const studio = () => {
                bauten.push(() => {
                    if (typeof W.onmessage === "function") W.onmessage({ data: weiter });
                });
                los();
            };
            if (m.type === "export-settlement") {
                // DER DORF-EXPORT: sein Rest ist der SHA seiner Frage (Plan-Daten und Höhen-Raster), seine Eigner die Kerne
                // mit exportSettlement
                if (dbTot) return studio();
                const frage = JSON.stringify(m.dp, (k, v) => (ArrayBuffer.isView(v) ? Array.from(v) : v));
                return hex(String(frage)).then((h) => {
                    const l = {
                        art: "stl",
                        eigner: eigner((n) => typeof n.exportSettlement === "function"),
                        rest: "stl|" + h.slice(0, 32),
                    };
                    return lies(l).then((wert) => {
                        if (wert && wert.plan)
                            return roh({
                                type: "settlement",
                                world: "terrain",
                                reqId: m.reqId,
                                plan: wert.plan,
                                platte: true,
                                liefer: liest(l),
                            });
                        schreibAuftrag.set(m.reqId, l);
                        studio();
                    });
                });
            }
            if (typeof m.platte !== "string") return studio();
            const l = { art: m.presetId, eigner: artVon(m.presetId), rest: m.platte };
            if (m.vorrat) {
                // DER VORRAT wärmt nur die Platte: liegt der Körper schon dort — oder gibt es keine Platte (nichts zu
                // wärmen) —, antwortet die Schale leer ohne Bau; sonst baut das Studio, die Schale schreibt.
                return hat(l).then((da) => {
                    if (da || dbTot) return antwort(m, [], da, l);
                    holen(l, (geholt) => {
                        if (geholt) return antwort(m, [], true, l);
                        schreibAuftrag.set(m.reqId, Object.assign({ vorrat: true }, l));
                        studio();
                    });
                });
            }
            // DAS LADEN HOLT, ES RECHNET NICHT (einheit15): ein Körper der Welt fragt auch die LETZTE Fassung seines Rests — nach einer
            // Landung an seinem Erbauer trägt sie das erste Bild (Vorversuch Markt Daetert, 273 Körper, die 12 Landungen an fachwerk
            // 6.12. 18:44–22:06: elf ließen jeden Körper byte-gleich, eine änderte 23 von 60 Arten). Ihr Neubau wartet auf das Weltbild
            // (`erneuern`) und meldet sich beim Wirt (`asset-erneuert`). Band: RFC 5861 (Nottingham 2010) stale-while-revalidate — das
            // Vorhandene zeigen und im Hintergrund erneuern, hier laut mit Zahl (`/akt.ankunft.glieder.erneuert`). Ohne Neubau (`nurPlatte`)
            // gilt die letzte Fassung nie.
            l.stale = !m.nurPlatte;
            lies(l).then((wert) => {
                const hit = wert && Array.isArray(wert.meshes) ? wert.meshes : null;
                if (hit && l.alt) {
                    const nach = {
                        art: l.art,
                        eigner: l.eigner,
                        rest: l.rest,
                        erneuert: { alt: l.alt, h: spiegel(wert) },
                    };
                    antwort(m, hit, true, l, wert.frei);
                    schreibAuftrag.set(m.reqId, nach);
                    erneuern.push(() => {
                        if (typeof W.onmessage === "function") W.onmessage({ data: weiter });
                    });
                    return los();
                }
                if (hit) return antwort(m, hit, true, l, wert.frei);
                if (m.nurPlatte) return antwort(m, [], false, l);
                holen(l, (geholt) => {
                    if (geholt && Array.isArray(geholt.meshes)) return antwort(m, geholt.meshes, true, l, geholt.frei);
                    schreibAuftrag.set(m.reqId, l);
                    studio();
                });
            });
        });
    }

    // DIE KÖRPER-IDENTITÄT (V18.527): ein Foundry-Körper ist (Art, Gestalt, Stufe) und — geprägt — sein ov-Hash.
    // Keine Saison: jeder Körper ist Golden-Sommer gebacken (die Transport-Schale nagelt season "summer"), das Jahr
    // trägt die Uniform `uSeasonMul` (`_tickSeason`). Cache-Schlüssel, Platten-Schlüssel und leafKey-Stamm sind
    // DIESER eine String — ein Saison-Wechsel baut nichts neu.
    // DER STAND DES BUCHS IM SCHLÜSSEL (heiss-tausch-1, `_kernWerkeNeu`): nach dem heißen Tausch seines Kerns trägt jeder Schlüssel
    // eines Rezepts die Zahl des Tauschs (`|t<n>`) — der neue Körper ist ein neuer Schlüssel, eine neue Instanz-Gruppe, ein neuer
    // Platz auf der Platte; ohne Tausch byte-alt.
    _foundryKoerperKey(preset, gestalt, lod, ov) {
        const k = preset + "|" + gestalt + "|" + lod + (ov ? "|ov:" + this._studioOvHash(ov) : "");
        const J = this._kernStandJe;
        return J && J.has(preset) ? k + "|t" + J.get(preset) : k;
    }
    // DER REST AUF DER PLATTE IST DER SCHLÜSSEL OHNE DIE ZAHL DES TAUSCHS (einheit12, Gebot 7: das Abgeleitete bleibt unter seinem
    // Schlüssel, solange das Gesetz steht): `|t<n>` trennt im Cache der Seite und in ihren Instanz-Gruppen den neuen Körper vom alten
    // — auf der Platte trennt ihn das Gesetz selbst, denn die Schale hängt jeden Eintrag an die SHA der Kerne, die sein Bau las, und
    // die Fäden des Tauschs werden aus der Quelle von jetzt geboren (`_studioFaedenTausch`). Bis hier trug die Platte die Zahl mit:
    // jeder nach einem Tausch gebaute Körper lag unter einem Rest, den kein frischer Boot je fragt — die Meister-Welt (4496, 6.12.)
    // hielt 4 646 von 17 526 Einträgen so, 1 491 davon zweimal unter demselben Gesetz gebaut, und weil ihr Gesetz „von heute“ war,
    // fiel keiner unter den Deckel (1 080 MB auf 768). Band: Unreal DDC — der Schlüssel ist Version des Erbauers + Hash der Eingaben,
    // nie ein Zähler der Sitzung (FCacheKeyBuilder, dev.epicgames.com): gleiche Eingaben, gleiches Gesetz → 0 Neu-Rechnungen.
    _foundryPlattenRest(key) {
        return String(key).replace(/\|t\d+$/, "");
    }
    // Die Karte eines (Art, Gestalt[, ov]): Record-Schlüssel "fimp:" + dieser String.
    _foundryKartenKey(preset, gestalt, ov) {
        const k = preset + "|" + gestalt + (ov ? "|ov:" + this._studioOvHash(ov) : "");
        const J = this._kernStandJe;
        return J && J.has(preset) ? k + "|t" + J.get(preset) : k;
    }
    // `wo` = der Rang in der Worker-Schlange (`_foundryAuftrag`): die Position des Bestellers ({x,z}, d² wird beim
    // Senden frisch gemessen) · eine Zahl (d², 0 = sofort: Hand, Werkstatt) · nichts = Vorrat (Bibliothek, Ofen, Bäcker) — oder
    // sein Rang-Datensatz (`_foundryRang`). Das Versprechen trägt den Datensatz (`.rang`): der Zug hebt ihn (`_foundryNaeher`).
    _foundryRequest(presetId, seed, lod, ov, wo) {
        const rang = this._foundryRang(wo);
        wo = rang.wo;
        const f = this._foundry;
        if (!f) return Promise.resolve(null);
        // Die Prägung des Bestellers (`_foundryGestaltOv`); die Gestalt des Orts (K20, der Solitär) trägt der Same im Kern.
        ov = this._foundryGestaltOv(ov);
        // Regler-Kanal: ein nicht-leeres ov formt den Körper; sein Hash trennt den Schlüssel (geprägt und ungeprägt
        // vergiften sich nie). Die Werkstatt-Vorschau (wo === 0) umgeht die Platte KOMPLETT — ein Unikat je Regler-Stand.
        const hasOv = !!(ov && typeof ov === "object" && Object.keys(ov).length);
        // Ship-Pfad-Hook (spec/pack/v0/CONTRACT.md): `window.__anazhLiveBake === false` → NUR die Platte (die
        // Transport-Schale baut nie, Miss = null). Default: Platte zuerst, Studio beim Miss (beides im Worker).
        const nurPlatte = typeof window !== "undefined" && window.__anazhLiveBake === false;
        // Der Platten-Schlüssel reist mit JEDEM Welt-Körper — ob eine Platte lebt, entscheidet die Schale (cfg.platte,
        // Quota). Ein geprägter Körper (Ofen-Mensch, Tier mit Reglern, gestempelter Eintrag) trägt seinen ov-Hash und
        // trifft beim nächsten Boot die Platte; nur die Werkstatt-Vorschau und die Hand (wo === 0 mit ov) sind Unikate.
        // EIN GEBROCHENER KÖRPER BLEIBT GEBROCHEN (w28-leib-kanon): derselbe Auftrag geht nie wieder in den Faden — der Grund
        // steht einmal laut in der Konsole und in der Auskunft der Welt (`f.gebrochen`, `_weltStandTakt` „GEBROCHEN: …“); die
        // Kennung trägt die Zahl des Tauschs (der neue Körper eines getauschten Buchs darf heilen), die Platte nur das Gesetz
        const kennung = this._foundryKoerperKey(presetId, seed, lod, hasOv ? ov : null);
        const platte = hasOv && wo === 0 ? null : this._foundryPlattenRest(kennung);
        if (nurPlatte && !platte) return Promise.resolve(null);
        if (f.gebrochen && f.gebrochen.has(kennung)) return Promise.resolve(null);
        if (!f.ready || !f.worker) {
            // Fail-LAUT: das kalte Buch benennt den null-Pfad mit einem ratenbegrenzten Konsolen-Wort (max
            // 1×/10 s); das Verhalten bleibt (Aufrufer deferrieren + heilen beim Ingest).
            const now = Date.now();
            if (!this._foundryKaltWarnAt || now - this._foundryKaltWarnAt > 10000) {
                this._foundryKaltWarnAt = now;
                this.log(`FOUNDRY KALT: build-asset(${presetId}) ohne Buch/Worker → null (heilt beim Ingest)`, "WARN");
            }
            return Promise.resolve(null);
        }
        // DER INGEST-TAKT: jedes Ergebnis passiert _foundryIngestTakt; der Loop-Tick gibt je Frame nur wenige frei —
        // sonst laufen Burst-Konversionen (_foundryBuildGroup) als Microtasks in EINER LongTask. Misses und headless
        // passieren sofort; Konsumenten tragen null-bis-fertig.
        const auftrag = this._foundryWorkerRequest(presetId, seed, lod, hasOv ? ov : null, platte, nurPlatte, rang)
            .then((meshes) => {
                if (!(meshes && meshes.bruch)) return meshes;
                const G = f.gebrochen || (f.gebrochen = new Map());
                // durch den EINEN Melder ins Bruch-Buch (leib-ruhe 28): bis hier stand der Bruch nur in der Konsole — die offene Welt
                // zeichnete den Körper still nicht, ihr Buch und ihr Streifen schwiegen (der Kopf-Ring in L1, 3.12.)
                if (!G.has(kennung)) {
                    G.set(kennung, meshes.bruch);
                    this._bruchMelden(`DER BAU IST GEBROCHEN: ${meshes.bruch} (${kennung.slice(0, 80)})`);
                }
                return null;
            })
            .then((meshes) => (nurPlatte && !(meshes && meshes.length) ? null : meshes))
            .then((ergebnis) => this._foundryIngestTakt(ergebnis, rang));
        auftrag.rang = rang;
        return auftrag;
    }
    // DER EINE RANG-DATENSATZ je Auftrag bzw. Zug (B5): `wo` = der Ort des nächsten Lesers ({x,z}, eine Zahl d² oder nichts =
    // Vorrat), `kopf` = der Kopf einer Ankunfts-Kette (`_buchKoepfe`: die Bahn ohne Arbeit, `_foundryPumpe`). DERSELBE Datensatz
    // wartet in der Schlange (`_foundryAuftrag`), reist im Flug mit und wartet am Wächter (`_foundryIngestTakt`) — `_foundryNaeher`
    // hebt ihn, wo der Zug gerade steht, die EINE Wahl (`_foundryWahl`) liest ihn. Befund des B4-Prüfers: die Freigabe las das
    // `wo` aus dem Closure von `_foundryRequest`, ein naher Leser, der sich an einen fernen Zug hängte, blieb am Wächter hinten.
    // `n` = wie viele Dinge seine Antwort an den Schirm bringt (ein Körper 1, der Plan eines Orts seine Häuser als Hülle): die
    // Dringlichkeit (`_foundryAuftragD2`) teilt den Weg durch sie.
    _foundryRang(wo, kopf, n) {
        return wo && wo.rangSatz === true ? wo : { rangSatz: true, wo, kopf: kopf === true, n: n > 1 ? n : 1 };
    }
    // DAS BILD DER ANKUNFT (B-Blick, die EINE Frage): liegt der Leser (`wo`: Ort, Zahl d² mit Blick-Schlüssel oder ein
    // Rang-Datensatz) im Bild der Ankunft — was die Ankunfts-Kamera sieht (`_foundryAuftragD2` trägt vor dem Bild den Blick,
    // `_blickRang`), danach liegt alles darin? DIESE Menge rangiert vorn und nur sie hält das erste Weltbild. Leser: die Pumpe
    // (`_foundryPumpe`), der Wecker der Streu (`_streuWeckerSpannen`, `_streuZelleWartet`) und der Ring unter dem Ladeschirm
    // (`_tickVoxelChunkStreaming`). Mit Radius `r` (ein Stück Welt: ein Chunk) fragt sie den Blick mit seinem Rand wie die Terme.
    _rangImBild(wo, r) {
        const w = this._foundryRang(wo).wo;
        if (r > 0 && w) return !!this.state._weltbildDa || this._imErstenBlick(w.x, w.z, r);
        return this._rangImErstenBlick(this._foundryAuftragD2(w));
    }
    // DER EINE ZUG je Körper-Schlüssel: die Dedup-Wache `f.requested` wusste, DASS ein Schlüssel unterwegs war, nie WER auf
    // ihn wartet — den Rückruf trug nur der erste Besteller. Die Werkstatt-Vorschau hinter dem Zug der Welt wartete darum
    // für immer (Zweig-CI 38453848494: „keine Vorschau-Gestalt" nach 90 s, der Körper lag längst im Cache), die Hand trug
    // dafür ihren eigenen 45-s-Poll. Jetzt hält `f.zuege` je Schlüssel im Flug EINE Zusage: der erste Besteller stellt den
    // Auftrag, jeder spätere hängt sich an (`_foundryWecker`) und hebt den Rang auf seine Nähe (`_foundryNaeher`). Die
    // Zusage löst mit true, wenn der Körper im Cache liegt, mit false nach Ablauf (die Wache gibt den Schlüssel frei, der
    // nächste Leser fragt neu). `erst` gilt nur dem ersten Besteller: `vor` läuft vor dem Auftrag (der Wurf-Körper reist
    // im selben Zug davor), `nach(ok)` nach der Ankunft.
    _foundryZug(key, preset, variant, lod, ov, wo, erst) {
        const f = this._foundry;
        if (!f) return Promise.resolve(false);
        const zuege = f.zuege || (f.zuege = new Map());
        const da = zuege.get(key);
        // EIN VERWORFENER ZUG FÄLLT (ankunft3, Meister-Welt 7.12.): warf ein Glied der Kette (ein halber Tausch zweier Bücher:
        // „this._ankunftWaldOffen is not a function“ im Rang), blieb der Zug für immer in `zuege` und `requested` — jeder spätere
        // Leser hing sich an ein Versprechen, das nie mehr löst (13 Karten am Markt ≥ 17 min, die Ankunft stand nie). Der Fang
        // hängt an jedem Zug, auch an einem, der vor diesem Code entstand: der nächste Leser gibt den Schlüssel frei und fragt neu.
        if (da && !da.fang) da.fang = da.then(null, (e) => this._foundryZugFiel(f, key, da, e));
        if (da) {
            if (wo != null && da.rang) this._foundryNaeher(da.rang, wo); // ohne Ort kein Rang (Lehre 17: null ist nie 0)
            this._wartetAuf(da);
            this._foundryWaechterRuht(); // ruht der Loop, bekommt der Leser, was ein Takt am Wächter ließ
            return da;
        }
        if (!f.requested) f.requested = new Set();
        f.requested.add(key);
        if (erst && erst.vor) erst.vor();
        const auftrag = this._foundryRequest(preset, variant, lod, ov || undefined, wo);
        const zug = auftrag.then((meshes) => {
            if (zuege.get(key) === zug) zuege.delete(key);
            if (meshes) {
                this._foundryCacheSet(key, this._foundryBuildGroup(meshes, { lod, preset }));
                return true;
            }
            f.requested.delete(key); // Ablauf/Fehler: nie null cachen (das doomte die Art) — der nächste Leser fragt neu
            f.ankunft = (f.ankunft | 0) + 1; // auch das Ende ohne Körper ist eine Antwort: wer auf sie schläft, fragt neu
            return false;
        });
        zug.rang = auftrag.rang;
        zug.fang = zug.then(null, (e) => this._foundryZugFiel(f, key, zug, e));
        zuege.set(key, zug);
        if (erst && erst.nach) zug.then(erst.nach);
        this._wartetAuf(zug); // die streuende Region wartet auf diesen Zug (K60-2)
        return zug;
    }
    // Der Fall eines Zugs (`_foundryZug`): laut beim Namen, der Schlüssel frei, die Wartenden geweckt — nie still weiter
    _foundryZugFiel(f, key, zug, e) {
        if (f.zuege && f.zuege.get(key) === zug) f.zuege.delete(key);
        if (f.requested) f.requested.delete(key);
        f.ankunft = (f.ankunft | 0) + 1;
        this._bruchMelden(`FOUNDRY: der Zug ${String(key).slice(0, 60)} warf — ${e && e.message}`, e);
        return false;
    }
    // Der Takt-Wächter: hält ein Request-Ergebnis zurück, bis der Loop-Tick es
    // freigibt (die Konversion des Aufrufers folgt als Microtask im selben Frame). `rang` = der Rang-Datensatz des Auftrags
    // (`_foundryRang`, derselbe wie in der Worker-Schlange): die Freigabe wählt mit der EINEN Wahl der Pumpe (`_foundryWahl`).
    // ER HÄLT NUR FÜR EINEN LOOP, DER LÄUFT (`_foundryWaechterRuht`).
    _foundryIngestTakt(x, rang) {
        if (x == null) return Promise.resolve(x); // Miss/Timeout: sofort — nulls stauen nie
        const r = this.state.renderer;
        if (!r || r._isHeadlessNull) return Promise.resolve(x); // headless byte-schnell (Gates)
        if (this._foundryWaechterRuht()) return Promise.resolve(x);
        const q = this._foundryIngestQueue || (this._foundryIngestQueue = []);
        this._foundryIngestMaxQ = Math.max(this._foundryIngestMaxQ || 0, q.length + 1); // Linse
        return new Promise((res) =>
            q.push({ frei: () => res(x), rang: this._foundryRang(rang), t: performance.now() })
        );
    }
    // DER WÄCHTER BEI RUHENDEM LOOP (lod.K5, `_loopRuht`): kein Takt gibt frei, und kein Bild, dessen Zeit die Freigabe schützt —
    // er hält nichts. Eine Antwort geht durch wie headless, und was ein Takt, der lief, noch am Wächter ließ, geht beim nächsten
    // Ankommen (`_foundryIngestTakt`) oder Fragen (`_foundryZug`) mit, der Reihe nach. Bis lod-stufen hielt er für einen Takt, der
    // nie kam: die Stufen-Linse (koordination `bericht/2910-lod-k5/kanten.js`) stellte an der Mess-Wiese 0 von 14 Stufen, 13
    // Antworten des Worker lagen am Wächter (swiftshader, 30.10.). true = der Loop ruht.
    _foundryWaechterRuht() {
        if (!this._loopRuht()) return false;
        const q = this._foundryIngestQueue;
        while (q && q.length) q.shift().frei();
        return true;
    }
    // DIE EINE WAHL der Foundry (Worker-Schlange `_foundryPumpe`, Freigabe `_tickFoundryIngest`): dringlich zuerst nach dem EINEN
    // Rang (`_foundryAuftragD2`: (Weg je Ding am Schirm)², vor dem ersten Weltbild der Blick zuerst), unter Gleichen FIFO, nie verhungert — wartet der
    // Älteste (der erste, der `darf`) länger als FOUNDRY_ALTER_MS, wählt jedes zweite Mal (`halter.warteZug`) nur unter denen, die so
    // lange warten (die Schlange steht in der Reihe der Ankunft: sie sind ihr Anfang) — kein Frischer geht öfter als jedes zweite
    // Mal an einem Alten vorbei, unter den Alten gilt derselbe Rang. Index, −1 wenn keiner darf. Bis B4-n1 ging die Freigabe FIFO
    // (die Vorlagen des Leibs warteten hinter 13–24 Baum-Ergebnissen des Boden-Rings, Radeon kalt Leib 5,9 -> 7,1 s), danach in
    // einer zweiten Wahl mit eigener Hunger-Regel (der Älteste immer zuerst); bis stadt-zehntausend-5 ging jedes zweite Mal der
    // Älteste selbst: stand die Schlange länger als FOUNDRY_ALTER_MS (headless an „dorf 7 10000“ 250 Aufträge, 30–60 s), lief
    // die Hälfte der Wahlen FIFO, die Pläne der Ferne warteten 18–25 s beim Host. gate:takt T5 + T6 fahren Pumpe UND Freigabe.
    _foundryWahl(q, halter, darf) {
        let i = 0;
        if (darf) while (i < q.length && !darf(q[i])) i++;
        if (i >= q.length) return -1;
        const jetzt = performance.now();
        const A = AnazhRealm.FOUNDRY_ALTER_MS;
        const alt = jetzt - q[i].t > A && (halter.warteZug = !halter.warteZug);
        const bahn = this._bedarfBahn(); // der Stand der Bahn EINMAL je Wahl
        let best = this._foundryAuftragD2(q[i].rang.wo, bahn, q[i].rang.n);
        for (let k = i + 1; k < q.length; k++) {
            if (alt && !(jetzt - q[k].t > A)) break; // die Wahl der Alten endet am ersten Frischen
            if (darf && !darf(q[k])) continue;
            const d2 = this._foundryAuftragD2(q[k].rang.wo, bahn, q[k].rang.n);
            if (d2 < best) {
                best = d2;
                i = k;
            }
        }
        return i;
    }
    // Freigabe-Tick (EIN Aufruf je Frame), sekunden-normalisiert: n = round(INGEST_RATE_PER_S·dt),
    // gedeckelt durch INGEST_BURST_CAP — die Welt lädt mit der Wanduhr, nicht mit der Framerate. Über
    // Budget halbe Rate (der Stau schrumpft immer, kein LongTask). Ohne dt (Gate/Test): 3 unter / 1 über
    // Budget (gate:leistungs-vertrag).
    _tickFoundryIngest(dtSec) {
        // eine Rückgabe im letzten Takt (`_foundryLoslassen`) oder ein Leser ohne Senke, dessen Gnade ablief (`ruheFaellig`):
        // der Cache lässt los, was kein Leser mehr hält
        const _f = this._foundry;
        if (_f && (_f.ruheOffen || this.state.spielZeit >= _f.ruheFaellig)) this._foundryOhneLeser();
        const q = this._foundryIngestQueue;
        if (!q || !q.length) return;
        let n;
        if (!Number.isFinite(dtSec)) {
            n = this.state._frameOverBudget ? 1 : 3; // Gate/Test-Pfad: byte-alte Frame-Semantik
        } else {
            const rate = this.state._frameOverBudget
                ? AnazhRealm.INGEST_RATE_PER_S * 0.5
                : AnazhRealm.INGEST_RATE_PER_S;
            const dt = Math.min(0.25, Math.max(0.001, dtSec));
            n = Math.max(1, Math.min(AnazhRealm.INGEST_BURST_CAP, Math.round(rate * dt)));
        }
        for (let i = 0; i < n && q.length; i++) {
            const { frei } = q.splice(this._foundryWahl(q, q), 1)[0];
            this._foundryIngestFrei = (this._foundryIngestFrei || 0) + 1; // Linse (freigegeben gesamt)
            // die Freigabe erfüllt nur ein Versprechen (`res(x)` wirft nie); der Bau des Aufrufers läuft danach in SEINER
            // Kette, deren Fang laut bricht (K22: kein toter catch um die Freigabe)
            frei();
        }
    }
    // DIE EINE FOUNDRY-FRIST: der Worker arbeitet seine Aufträge FIFO ab — die Uhr eines Auftrags läuft erst,
    // wenn kein FRÜHER gesendeter mehr offen ist (vorher wartet er in der Schlange, nicht im Bau). Befund
    // 01.10.: die Uhr ab Senden ließ Impostor-Karten in der belebten Welt ablaufen, bevor der Worker sie
    // anfasste (strauch|16: 45 s Ablauf im Betrieb, 0,6 s bei freiem Worker) — drei Abläufe, und die Art
    // stand terminal ohne Fernstufe. Nie verklemmt: der älteste offene Auftrag hat immer eine laufende Uhr. FIFO gilt
    // je FADEN (`_foundryBahn`): ein Auftrag eines Helfers hält die Uhr eines Körpers im Werk nie an, und umgekehrt.
    // DER ABGELAUFENE BLEIBT IM FADEN: der Besteller bekommt null (seine Wiederhol-Disziplin läuft), aber der Worker baut
    // ihn weiter — als GEIST hält er seinen Platz und die Uhr der Späteren seines Fadens an, bis seine späte Antwort kommt
    // (höchstens GEIST_FACHE × die Frist, dann fällt er: nie verklemmt). Bis 05.10. startete die Uhr des Wiederholers,
    // während der Faden den Abgelaufenen noch baute (die frühere Feld-Linse der Bauten, CPU-Raster unter Fremdlast: Weide und Eiche je 3
    // Versuche, die Karte der fernen Eiche kam in Takt 3281; der dritte Ablauf macht eine Zelle für immer gescheitert).
    // DIE UHR STARTET AM EREIGNIS (K38-N2): ein Auftrag meldet seine Frist an (`f.fristen`), `_foundryUhren` stellt sie,
    // sobald kein früherer seines Fadens offen ist — beim Anmelden, nach jeder Antwort und beim Fall eines Geistes. Bis
    // K38-N2 fragte je Auftrag im Flug ein 1-s-Poll, ob er schon der älteste sei (die Uhr lief bis 1 s zu spät an).
    _foundryFrist(f, reqId, dauerMs, beiAblauf) {
        const fristen = f.fristen || (f.fristen = new Map());
        fristen.set(reqId, { dauerMs, beiAblauf, uhr: null });
        this._foundryUhren(f);
    }
    _foundryUhren(f) {
        const fristen = f.fristen;
        if (!fristen || !fristen.size) return;
        // die Nummer steht am Ende (die Bahn eines Werk-Helfers trägt ihren Faden davor, `_foundryPumpe`)
        const nr = (id) => {
            const m = /(\d+)$/.exec(String(id));
            return m ? Number(m[1]) : NaN;
        };
        for (const [reqId, fr] of fristen) {
            if (!f.pending.has(reqId)) {
                // beantwortet: die Uhr fällt mit
                if (fr.uhr !== null) clearTimeout(fr.uhr);
                fristen.delete(reqId);
                continue;
            }
            if (fr.uhr !== null) continue;
            const meine = nr(reqId);
            const bahn = this._foundryBahn(reqId);
            let vorMir = false;
            for (const k of f.pending.keys()) {
                if (nr(k) < meine && this._foundryBahn(k) === bahn) {
                    vorMir = true;
                    break;
                }
            }
            if (!vorMir) fr.uhr = setTimeout(() => this._foundryAblauf(f, reqId), fr.dauerMs);
        }
    }
    _foundryAblauf(f, reqId) {
        const fr = f.fristen && f.fristen.get(reqId);
        if (!fr) return;
        f.fristen.delete(reqId);
        if (!f.pending.has(reqId)) return; // beantwortet im selben Takt
        const geist = () => {};
        geist.geist = true; // der Abschied der Welt lässt ihn stehen (`_weltAbschied`): seine Uhr unten bleibt sein einziger Ausgang
        f.pending.set(reqId, geist); // die späte Antwort löst den Geist ein (`_foundryAntwort`)
        (f.geister || (f.geister = new Map())).set(reqId, fr.dauerMs); // der Nerv der Pumpe liest ihn am Namen (`bahnStummNerv`)
        // DER STUMME FADEN (der Hänger „der Spieler erhält seinen Leib“, OMEN 16.12.): kommt auch nach GEIST_FACH Fristen keine
        // Antwort, hängt sein Faden — er arbeitet FIFO, nichts dahinter kommt je zurück. Bis hier fiel nur der Geist, und die Pumpe
        // schickte die nächsten in denselben stummen Faden; die Ankunft wartete 628 s auf ihren Leib, bis ein fremder Tausch die
        // Fäden neu gebar. Jetzt entstehen sie neu, und jeder Auftrag im Flug geht zurück in die Schlange (`_studioFaedenTausch`)
        setTimeout(() => {
            if (f.pending.get(reqId) !== geist) return;
            const s = ((fr.dauerMs * (1 + AnazhRealm.FOUNDRY_GEIST_FACH)) / 1000).toFixed(0);
            this.log(`FADEN STUMM: ${reqId} ohne Antwort nach ${s} s Arbeit — die Studio-Fäden entstehen neu, ihre Aufträge im Flug gehen zurück in die Schlange`, "ERROR"); // prettier-ignore
            this._studioFaedenTausch(f);
        }, fr.dauerMs * AnazhRealm.FOUNDRY_GEIST_FACH);
        fr.beiAblauf();
    }
    _foundryWorkerRequest(presetId, seed, lod, ov, platte, nurPlatte, wo) {
        const f = this._foundry;
        if (!f || !f.ready || !f.worker) return Promise.resolve(null);
        // W-A1 — msg.ov reist NUR, wenn wirklich Overrides da sind (die Bruecke reicht ov ausschliesslich an
        // Zweit-Kern-buildInstance durch). `platte` (der Schlüssel) und `nurPlatte` liest die Transport-Schale
        // und nimmt sie heraus, bevor das Studio die Anfrage sieht; die Saison setzt NUR die Schale (Sommer).
        const msg = { type: "build-asset", presetId, seed, lod };
        if (ov && typeof ov === "object" && Object.keys(ov).length) msg.ov = ov;
        if (platte) msg.platte = platte;
        if (nurPlatte) msg.nurPlatte = true;
        // 45 s ARBEITS-Zeit (die EINE Frist, `_foundryFrist`): ein Koniferen-lod0-Asset hat ~170k Verts; die
        // Wartezeit in der Schlange zählt nicht mit. fail-LAUT (V18.462): das Timeout ist vom kalten Buch
        // unterscheidbar — der Aufrufer sieht sonst beide als null.
        return this._foundryAuftrag(
            f,
            "r",
            msg,
            wo,
            45000,
            `FOUNDRY TIMEOUT: build-asset(${presetId}) nach 45 s Arbeit ohne Reply → null`
        );
    }
    // DER VORRAT AUF DER PLATTE (V18.527): ein Körper, den noch kein Leser braucht (Garage-Fahrzeuge vor dem ersten Spawn),
    // wärmt NUR die Platte — die Transport-Schale baut, schreibt und antwortet leer; der Haupt-Thread baut keine Gruppe
    // ohne Leser (bis V18.526 lief jeder Vorrats-Körper je Boot durch `_foundryBuildGroup`). Liegt er schon auf der Platte
    // oder gibt es keine (Null-Renderer, Quota), antwortet die Schale sofort leer. true = gewärmt, null = Timeout.
    _foundryVorrat(presetId, seed, lod) {
        const f = this._foundry;
        if (!f || !f.ready || !f.worker) return Promise.resolve(null);
        const msg = {
            type: "build-asset",
            presetId,
            seed,
            lod,
            platte: this._foundryPlattenRest(this._foundryKoerperKey(presetId, seed, lod)),
            vorrat: true,
        };
        return this._foundryAuftrag(
            f,
            "r",
            msg,
            null,
            45000,
            `FOUNDRY TIMEOUT: Vorrat(${presetId}) nach 45 s Arbeit ohne Reply → null`
        ).then((m) => (m ? true : null));
    }
    // DIE EINE WORKER-SCHLANGE: der Foundry-Worker arbeitet FIFO, ein Bau dauert 0,1–25 s. Vorher ging jede Anfrage
    // sofort per postMessage hinein — eine nahe Eiche-L0 wartete hinter JEDEM früher gestellten Vorrats- und
    // Fernauftrag (gemessen 03.10.: beim Boot 241 Aufträge im Worker, die nahe Eiche-L0 kam nach 9,0 s, die Tanne nach
    // 9,4 s; die frühere Feld-Linse der Bauten: 17 offene Aufträge, Eiche in 10 m und Haus in 27 m 800 Takte ohne Mesh). Jetzt hält der
    // Host die Schlange: höchstens FOUNDRY_IM_FLUG Aufträge je Studio-Faden (Werk · Helfer, `_foundryPumpe`; so viele,
    // dass er ohne Rundlauf-Lücke arbeitet:
    // der Vorrat läuft so schnell leer wie FIFO), der nächste geht NAH zuerst (d² zum Spieler,
    // beim Senden frisch gemessen; Vorrat = ∞, unter Gleichen FIFO) — und nie verhungert: ist der älteste Wartende
    // älter als FOUNDRY_ALTER_MS, wechselt die Wahl ab (der Älteste, dann der Nächste). Die Request-Nummer entsteht
    // beim SENDEN: die EINE Frist (`_foundryFrist`) bleibt eine Arbeits-Uhr in Worker-Reihenfolge.
    _foundryAuftrag(f, praefix, msg, wo, fristMs, ablaufWort) {
        if (msg.type === "build-asset") this._foundryLiefer(f, "auftrag");
        // DER NERV DES SCHLÜSSELS DER KARTE (karte4, `karteSchluesselBruch`): jede Frage der Platte trägt Stempel und Rest — still, bis
        // einer mehr oder weniger trägt als seine Eingaben
        if (msg.type === "karte") {
            const riss = AnazhRealm.karteSchluesselBruch(null, msg.platte);
            if (riss && riss !== f.schluesselRiss) this._bruchMelden(`KARTEN-SCHLÜSSEL: ${riss} · Täter: stamm/stoff-karte.js _kartePlatteFragen`); // prettier-ignore
            f.schluesselRiss = riss;
        }
        return new Promise((resolve) => {
            const q = f.warte || (f.warte = []);
            q.push({ praefix, msg, rang: this._foundryRang(wo), fristMs, ablaufWort, resolve, t: performance.now() });
            this._foundryPumpe(f);
        });
    }
    // DIE DRINGLICHKEIT (stadt-zehntausend-5): was ein Auftrag am Schirm entsperrt, durch seinen Weg — der Bildfehler eines Dings
    // ist linear, seine Größe durch den Abstand (Cesium 3D Tiles: screen-space error = geometrischer Fehler · Schirmhöhe /
    // (Abstand · 2 tan(fov/2))), `n` Dinge tragen n-mal den Fehler; der Rang ist sein Kehrwert, (D / n)² (`n` aus dem
    // Rang-Datensatz, `_foundryRang`; ein Körper 1 — für ihn bleibt der Rang der Weg²). Der Plan einer fernen Kachel (n = ihre
    // Häuser als Hülle) geht so vor die Stufe 3 EINES Hauses in 100–800 m: die grobe Stufe der ganzen Stadt vor der feinen eines
    // Hauses (Cesium, „Faster 3D Tiles“ 2019: der Vorrang nach Bedeutung im Bild bringt in jedem Teil der Szene etwas ans Bild in
    // etwa der halben Zeit). Bis hier rangierte nur der Weg: headless an „dorf 7 10000“ warteten die Pläne der Ferne 15–20 s beim
    // Host hinter 86–115 Stufen 3 in 100–800 m.
    _foundryAuftragD2(wo, bahn, n) {
        // ein Rang als Funktion (A46b, die Frage der Platte: `() => z._bedarfD2`) wird bei JEDER Wahl gelesen, nie beim Fragen gehalten
        if (typeof wo === "function") wo = wo();
        // eine Zahl trägt den Blick-Schlüssel ihres Lesers (`_blickRang`, die Karte) — wie beim Ort gilt er nur vor dem Bild
        if (typeof wo === "number") {
            const A = AnazhRealm.ERSTER_BLICK.ausserD2;
            return !Number.isFinite(wo) ? Infinity : this.state._weltbildDa && wo >= A ? wo - A : wo;
        }
        if (!wo || !Number.isFinite(wo.x) || !Number.isFinite(wo.z)) return Infinity;
        const D = this._bedarfWeg(wo.x, wo.z, bahn);
        if (!Number.isFinite(D)) return Infinity;
        // DER BLICK ZUERST (B3d): bis das erste Weltbild steht, ist der Rang (im Blick, Bedarf²) — `_blickRang`
        const k = n > 1 ? D / n : D;
        return k * k + this._blickRang(wo.x, wo.z);
    }
    // DER EINE RANG: ZEIT BIS BEDARF (w7-rang). Jede Schlange der Welt — Foundry, Wuchs, Saat, Karten, Bauten, Streu und Boden —
    // ordnet nach der Zeit, bis der Spieler ein Ding braucht: die Bahn ist der Spieler (wo der Rang bis hier maß) mit seinem Tempo-Vektor
    // (`_bedarfTakt`, je Bild aus seinem Weg geglättet), der Spieler fährt die Bahn mit dem Tempo s und geht den Rest zu
    // Fuß (die Gier des Leibs, `state.speed`, v0). Die schnellste Ankunft fährt bis zum Punkt x der Bahn, an dem der Weg zu Fuß
    // schneller schließt als die Fahrt — Abstand entlang der Bahn a, seitab b, w = √(s² − v0²): T = (a + b · w / v0) / s, solange
    // a ≥ b · v0 / w; sonst (seitab, dahinter, im Stand) T = d / v0. Gemessen wird in Metern zu Fuß (`v0 · T`): im Stand ist der
    // Rang der Abstand selbst (jeder Leser der alten Zahl d² liest dasselbe), voraus rückt ein Ding um s / v0 näher. Bis w7-rang
    // ordnete jede Schlange für sich: der Boden nach Chebyshev ohne Tempo, der Wuchs und die Foundry nach d², die Bauten nach d²,
    // die Streu in Ring-Reihe — beim GT-Tempo (16 m/s) trat die Welt unfertig in den Sichtkegel
    // (streaming.K2, Null-Renderer an main 6eeeb856: fertig beim Eintritt Boden 42,6 %, Bäume 11,1 %, Karten 7,7 %, Bauten
    // 78,6 %, Streu 0 von 15; mit dem Rang 100 · 98,7 · 100 · 100 %, und 0 statt 1 627 Lücken-Bilder in Sprint und GT, streaming.K1).
    // `bahn` (optional, `_bedarfBahn`): der Stand der Bahn EINMAL je Gang (w15-strom-takt: je Wartendem gefragt 3,2 s/min GT).
    _bedarfWeg(x, z, bahn) {
        const B = bahn || this._bedarfBahn();
        const e = B.e;
        if (!e) return Infinity;
        const qx = x - e.x,
            qz = z - e.z;
        const d = Math.hypot(qx, qz);
        const [vx, vz, v0] = [B.vx, B.vz, B.v0];
        const s = Math.hypot(vx, vz);
        if (!(s > v0 * AnazhRealm.BEDARF.fahrtAb)) return d;
        const a = (qx * vx + qz * vz) / s;
        const b = Math.sqrt(Math.max(0, d * d - a * a));
        const w = Math.sqrt(s * s - v0 * v0);
        if (a < (b * v0) / w) return d;
        return ((a + (b * w) / v0) / s) * v0;
    }
    // DER STAND DER BAHN für einen Gang: Spieler, Tempo (`_bedarfTempo`) und Gier zu Fuß — EIN Objekt je Welt, je Ruf neu gefüllt.
    // DIE BAHN IST DAS LEBENDE AUGE (erleben.bild.kamera S1, `_daseinAuge`): unter einem Rig der Leib wie bisher, in der freien Sicht
    // das Auge, das zeichnet — jede Schlange der Welt (Foundry, Wuchs, Saat, Karten, Bauten, Streu, Boden) rangiert und lässt zu,
    // wo das Bild entsteht. Bis hier maß die Bahn in allen sieben Lesern am Leib: über der Stadt (Auge 700 150 330, der Leib 464 m
    // fern) warteten 91 von 94 Chunks des Rings am Auge auf ihre Saat, kein Wald stand (1 Wurf des Felds im Bestand).
    _bedarfBahn() {
        const B = this._bedarfBahnStand || (this._bedarfBahnStand = { e: null, vx: 0, vz: 0, v0: 1 });
        B.e = this._daseinAuge();
        [B.vx, B.vz] = this._bedarfTempo();
        B.v0 = this._bedarfFuss();
        return B;
    }
    // Die Gier zu Fuß (v0 des Rangs): das Gehen des Leibs (`state.speed`, aus dem Körper-Gesetz geeicht), vor der Eichung 1 m/s.
    _bedarfFuss() {
        const v = this.state.speed;
        return v > 0 ? v : 1;
    }
    // DER TEMPO-VEKTOR DER BAHN (EIN Ruf je Bild, der Takt `_runFrameScheduler`): der Weg des Spielers je Sekunde der Spiel-Uhr
    // (`state.spielZeit`, der gedeckelte Takt jeder Bewegung — nie die Wanduhr: eine Linse, die Takte dicht fährt, sähe sonst ein
    // Tempo, das der Spieler nie hat), geglättet mit BEDARF.tauS. Ein Sprung (`_bedarfSprung`: Teleport, Tor) oder eine Lücke
    // über 1 s setzt ihn auf 0 — die Bahn beginnt neu, nie ein Tempo aus dem Sprung.
    _bedarfTakt() {
        const e = this._daseinAuge();
        if (!e) return;
        const t = Number(this.state.spielZeit) || 0;
        const B = this._bedarf || (this._bedarf = { x: e.x, z: e.z, t, vx: 0, vz: 0 });
        const dt = t - B.t;
        const dx = e.x - B.x,
            dz = e.z - B.z;
        // DER SPRUNG HÄLT DEN ORT, DEN ER VERLÄSST (ankunft2, `_stromSprung`): über mehr als einen Chunk (die Uhr der Ankunft nennt
        // denselben Weg einen Sprung) und schneller als jedes Fahrzeug — hier, vor jeder Schlange und jedem Abschied dieses Bilds
        const weit = Math.hypot(dx, dz) > (this._voxelChunkConfig ? this._voxelChunkConfig(0).span : 32);
        if (!(dt > 0)) {
            if (weit) this._stromSprung(B.x, B.z);
            if (dx || dz) [B.x, B.z, B.vx, B.vz] = [e.x, e.z, 0, 0]; // gestellt ohne Takt: ein Sprung
            return;
        }
        if (weit && Math.hypot(dx, dz) > this._bedarfSprung() * dt) this._stromSprung(B.x, B.z);
        if (dt > 1 || Math.hypot(dx, dz) > this._bedarfSprung() * dt) {
            B.vx = B.vz = 0;
        } else {
            const k = 1 - Math.exp(-dt / AnazhRealm.BEDARF.tauS);
            B.vx += (dx / dt - B.vx) * k;
            B.vz += (dz / dt - B.vz) * k;
            // DIE BAHN RUHT (ankunft6): das Mittel klingt im Stand nie auf null — es fällt in die Subnormalen und bleibt an der
            // kleinsten stehen (Markt Daetert 4496 7.12.: vx −5e-324, vz 5e-324; k × 5e-324 rundet zu 0). Ihr Quadrat ist 0, und der
            // Abstand der Bahn teilte 0/0 für jeden Ort nahe der Diagonale des Spielers: NaN galt dem Cull als jenseits der Mesh-Zone,
            // die Tafel in 6 m blieb über 40 min ungezeichnet. Unter BEDARF.ruheMps ist das Tempo exakt 0 — Catto, Box2D 2.x
            // (b2Settings.h, b2_linearSleepTolerance 0,01 m/s): darunter ruht ein Körper
            if (Math.hypot(B.vx, B.vz) < AnazhRealm.BEDARF.ruheMps) B.vx = B.vz = 0;
        }
        [B.x, B.z, B.t, B.wand] = [e.x, e.z, t, performance.now()];
    }
    // DAS TEMPO EINES SPRUNGS (m/s, w14-strom-tempo): die `vmax` jeder Art des Fahrzeug-Kerns (vehicle-core `exportDrive`) mal
    // BEDARF.sprungUeber, gemerkt je Kern; ohne Kern bricht es laut. Bis w14-strom-tempo stand hier eine Kopie (`tempoMax` 60 m/s):
    // der GT fährt 63,8 m/s, jeder Schritt galt als Sprung, die Bahn blieb 0 (streaming.K2 an a4dc2a45: Boden 11,3 %, Bäume
    // 5,2 %). Der Fix-Schritt der Physik quantelt den Weg je Bild bis zum Doppelten des Tempos — mit 1,5 sprang die Bahn im GT
    // zwischen 0 und 42 m/s (Fahrt-Probe, Cloud 06.11.).
    // DAS GEDÄCHTNIS IST EINE ZAHL, NIE DAS BUCH (verkehr2 6.12.): es steht in der Zeile des Tauschs (`KERN_TAUSCH.vehicle.memo`)
    // und fällt mit ihm. Bis hier hielt der Wirt den Namensraum als Schlüssel (`_bedarfSprungVon`): jeder Tausch von vehicle
    // meldete „am Wirt hält das alte Buch — Welt._bedarfSprungVon“ (Folge ROT je Landung des Fahrzeug-Kerns, 1 von 1)
    _bedarfSprung() {
        if (AnazhRealm._fahrSprungMemo) return AnazhRealm._fahrSprungMemo;
        const VC = globalThis.__vehicleCore;
        if (!VC || !VC.PRESETS || typeof VC.exportDrive !== "function" || typeof VC.presetPatch !== "function")
            return AnazhRealm._kernPflichtBruch("vehicle:exportDrive");
        let v = 0;
        for (const id of Object.keys(VC.PRESETS))
            if (VC.PRESETS[id] && VC.PRESETS[id].kind === "vehicle")
                v = Math.max(v, VC.exportDrive(VC.presetPatch(id)).vmax);
        if (!(v > 0)) return AnazhRealm._kernPflichtBruch("vehicle:vmax");
        return (AnazhRealm._fahrSprungMemo = v * AnazhRealm.BEDARF.sprungUeber);
    }
    // DAS TEMPO DER BAHN [vx, vz] — nur, solange ein Takt es erneuert (`_bedarfTakt`, je Bild): ruht der Loop länger als
    // BEDARF.frischMs (eine Linse fährt den Strom von Hand, das Spiel steht), gilt es nicht mehr — ein stehengebliebenes Tempo
    // schöbe die Vorausschau über eine Welt, die niemand fährt (gate:chunk-satz: die Stufen erreichten ihr Soll nie).
    _bedarfTempo() {
        const B = this._bedarf;
        return B && performance.now() - B.wand <= AnazhRealm.BEDARF.frischMs ? [B.vx, B.vz] : AnazhRealm.BEDARF_STEHT;
    }
    // DER ORT DER BAHN IN BEDARF.vorlaufS SEKUNDEN (die Vorausschau): wo `p` (der Ort eines Lesers — der Spieler, das Auge der Stufen;
    // ohne Angabe der Spieler) mit dem Tempo-Vektor der Bahn sein wird. Jeder Leser, der Dinge NACH ABSTAND zulässt (der Ring des
    // Bodens und seine Pflege, die Stufe eines Chunks, die Mesh-Zone der Bauten, die Reichweite der Streu, der Laub-Rand), lässt zu,
    // was an `p` JETZT oder an diesem Punkt im Radius liegt: was die Bahn binnen des Vorlaufs braucht, steht. `weg` = der Weg dahin.
    _bedarfVoraus(p) {
        const e = p || this._daseinAuge();
        if (!e) return null;
        const T = AnazhRealm.BEDARF.vorlaufS;
        const [vx, vz] = this._bedarfTempo();
        return { x: e.x + vx * T, z: e.z + vz * T, weg: Math.hypot(vx, vz) * T }; // je Ruf ein eigener Ort: ein Leser hält ihn
    }
    // DER ABSTAND DER BAHN zu (x, z) vom Auge `auge` (`_lodAuge`; sonst der Spieler): der kleinste zur STRECKE, die es binnen des
    // Vorlaufs fährt — Stufen-Wahl, Mesh-Zone, Laub-Rand und Streu lesen ihn: die feine Stufe steht, bevor die Bahn ankommt, und
    // bleibt, bis sie vorbei ist. Bis w14-strom-tempo galt der nähere Endpunkt: im GT fiel die L1 eines Baums der Streckenmitte
    // (95 m von beiden) zurück auf die Karte. `bahn` (optional, `_bedarfBahn`): sein Tempo, EINMAL je Gang gelesen.
    _bedarfAbstand(x, z, auge, bahn) {
        const e = auge || this._daseinAuge();
        if (!e) return Infinity;
        const [qx, qz] = [x - e.x, z - e.z];
        const [vx, vz] = bahn ? [bahn.vx, bahn.vz] : this._bedarfTempo();
        const T = AnazhRealm.BEDARF.vorlaufS;
        const [sx, sz] = [vx * T, vz * T];
        const L = sx * sx + sz * sz; // die Länge² der Strecke — sie entscheidet, nie die Wahrheit der Komponenten (ankunft6)
        if (!(L > 0)) return Math.hypot(qx, qz);
        const u = Math.max(0, Math.min(1, (qx * sx + qz * sz) / L));
        return Math.hypot(qx - sx * u, qz - sz * u);
    }
    // DER KASTEN-ABSTAND DER BAHN zu [x0, x1] × [z0, z1] von `p` (sonst der Spieler) längs derselben Strecke: Chebyshev (die Stufe
    // eines Chunks, `_voxelChunkLodFor`) oder `euklid` (`_streuRegionInReichweite`), konvex: `_konvexMin` findet ihn.
    _bedarfKasten(x0, x1, z0, z1, p, euklid = false) {
        const e = p || this._daseinAuge();
        if (!e) return Infinity;
        const k = (x, z) => {
            const [dx, dz] = [Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)];
            return euklid ? Math.hypot(dx, dz) : Math.max(dx, dz);
        };
        const [vx, vz] = this._bedarfTempo();
        if (!(vx || vz)) return k(e.x, e.z);
        const T = AnazhRealm.BEDARF.vorlaufS;
        const f = (u) => k(e.x + vx * T * u, e.z + vz * T * u);
        return Math.min(f(0), f(1), f(AnazhRealm._konvexMin(f, 0, 1)));
    }
    // DIE ZEIT BIS ZUM KASTEN (s, w14-strom-tempo): bis die Bahn (`p`, sonst der Spieler) dem Kasten auf den Chebyshev-Abstand
    // `B` nahe kommt — 0 schon dort, Infinity nicht binnen zweier Vorläufe; das Minimum (`_konvexMin`), davor die Halbierung.
    // Leser: die Reihe des Boden-Strom (`_tickVoxelChunkStreaming`).
    _bedarfKastenZeit(x0, x1, z0, z1, B, p) {
        const e = p || this._daseinAuge();
        if (!e) return Infinity;
        const k = (x, z) => Math.max(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
        if (k(e.x, e.z) <= B) return 0;
        const [vx, vz] = this._bedarfTempo();
        if (!(vx || vz)) return Infinity;
        const f = (t) => k(e.x + vx * t, e.z + vz * t);
        let hi = AnazhRealm._konvexMin(f, 0, 2 * AnazhRealm.BEDARF.vorlaufS);
        if (f(hi) > B) return Infinity;
        for (let i = 0, lo = 0, m; i < 24; i++) [lo, hi] = f((m = (lo + hi) / 2)) <= B ? [lo, m] : [m, hi];
        return hi;
    }
    // DIE ZEIT BIS ZUR SICHT eines Rings (w13-dorf-strom): die Sekunden, bis die Bahn (der Spieler mit dem Tempo-Vektor
    // `_bedarfTempo`) den Kreis `r` um (x, z) betritt — 0, wenn er darin steht, Infinity, wenn die Bahn ihn nicht trifft (im
    // Stand, seitab, dahinter). Ein Leser mit eigener Vorlaufzeit T lässt zu, was die Bahn binnen T erreicht — der Ring vor
    // dem Spieler wächst um Tempo × T, im Stand bleibt er der Ring. Leser: der Vorlauf der Orte (`_autoSettlementZelle`,
    // `_tickAutoSettlement`); bis w13-dorf-strom bereitete sich ein Ort in einer festen Strecke vor seinem Erwachen vor
    // (`AUTO_SETTLEMENT.vorlaufM` 160 m): im GT (16 m/s) lag sein Grund erst 269–301 m vor dem Anker, der Wald im Kegel fiel.
    // `bahn` (optional, `_bedarfBahn`): Spieler und Tempo, EINMAL je Gang gelesen.
    _bedarfZeit(x, z, r, bahn) {
        const e = bahn ? bahn.e : this._daseinAuge();
        if (!e) return Infinity;
        const qx = x - e.x,
            qz = z - e.z;
        const d2 = qx * qx + qz * qz;
        if (d2 <= r * r) return 0;
        const [vx, vz] = bahn ? [bahn.vx, bahn.vz] : this._bedarfTempo();
        const s = Math.hypot(vx, vz);
        if (!(s > 0)) return Infinity;
        const a = (qx * vx + qz * vz) / s;
        const b2 = d2 - a * a;
        if (!(a > 0) || b2 >= r * r) return Infinity;
        return (a - Math.sqrt(r * r - b2)) / s;
    }
    // Die BAHN eines Auftrags (Präfix der Request-Nummer): ein Werk-Helfer (`_foundryHelfer`) trägt seinen Faden in der
    // Nummer (`w<k>_<n>`): seine Bahn ist "werk<k>", sonst das Werk.
    _foundryBahn(reqIdOderMsg) {
        const h = typeof reqIdOderMsg === "string" ? /w(\d+)_\d+$/.exec(reqIdOderMsg) : null;
        return h ? "werk" + h[1] : "werk";
    }
    // Die Pumpe speist die Fäden aus der EINEN Schlange: je Faden höchstens FOUNDRY_IM_FLUG im Flug (vor dem ersten Weltbild
    // FOUNDRY_IM_FLUG_ANKUNFT), die Wahl unter den
    // Wartenden ist die EINE Wahl (`_foundryWahl`: nah zuerst, nie verhungert). Ein Auftrag geht in die Bahn mit den meisten freien Plätzen
    // (das Werk und jeder bereite Helfer, `_foundryHelfer`; unter Gleichen das Werk).
    // DER BILD-RANG DER BAHN (B5): nach dem Buch malt das Werk den Blatt-Atlas (bis seine Fracht ankommt, `f.blattAtlas`) — es
    // ist belegt, auch ohne Auftrag im Flug. Ein Kopf der Ankunft (`rang.kopf`: der Leib, das Start-Dorf) geht in eine Bahn ohne
    // Arbeit, und keiner stellt sich hinter ihn, solange eine Bahn ohne Kopf Platz hat. Befund B5 (OMEN 18.10., GTX kalt): die
    // Leib-Stufe wartete im Werk hinter dem Atlas, hinter dem Dorf-Export (3,4–5,4 s) wartete jeder Auftrag seiner Bahn.
    // DIE WAHL FÄLLT, WENN DER FADEN FREI WIRD (w28-ankunft-faden): ein gesendeter Auftrag gehört seinem Faden, der arbeitet
    // FIFO — kein anderer Faden nimmt ihn je. Vor dem ersten Weltbild hält eine Bahn darum nur FOUNDRY_IM_FLUG_ANKUNFT im Flug
    // (einer in Arbeit, einer dahinter gegen den Rundlauf), die übrigen warten beim Host auf den Faden, der zuerst frei wird.
    // Befund GTX 1050 kalt, main 3e4f99cd (2 Paare im Wechsel, Sonde): der Leib (ein Kopf, 5–7,5 s) hielt seine Bahn, die
    // Pflanzung stellte derweil 12 Baum-Körper L1 in die andere — der Helfer stand danach 2,5 und 5,6 s leer, während dort noch
    // fünf Körper warteten: letzter Baum-Körper 19,7 · 20,6 → 16,2 · 16,2 s, alle Karten gebacken 19,8 · 20,7 → 15,9 · 16,5 s.
    _foundryPumpe(f) {
        const q = f && f.warte;
        if (!q || !f.worker) return;
        const K = this.state._weltbildDa ? AnazhRealm.FOUNDRY_IM_FLUG : AnazhRealm.FOUNDRY_IM_FLUG_ANKUNFT;
        const werke = [{ bahn: "werk", ziel: f.worker, k: 0 }];
        for (const h of f.helfer || []) if (h.bereit) werke.push({ bahn: "werk" + h.k, ziel: h.w, k: h.k, h });
        // DIE TIEFE DER BAHN IST ZEIT (stadt-zehntausend-5): eine Bahn hält so viele im Flug, wie ihre Arbeit FOUNDRY_BAHN_VORLAUF_MS
        // deckt — einer in Arbeit und so viele dahinter, wie ihre gemessene Dienstzeit (`_foundryDienst`) in den Vorlauf passt,
        // höchstens K. Kleine Aufträge (der Vorrat des Boots, ms) füllen die Bahn bis K wie bisher (die Messung vom 03.10.: 2 im
        // Flug 20,4 s, 12 im Flug 12,3 s); ein Auftrag von 0,4 s hält einen dahinter, die Wahl der Dringlichkeit fällt beim Host.
        // Bis hier hielt jede Bahn K: headless an „dorf 7 10000“ warteten die Pläne der Ferne in der Bahn 6,4 s (Median, p90 15 s)
        // hinter Stufen 3, die vor ihnen kamen — bei 0,6 s Rechnen je Plan.
        const D = f.dienst;
        const tiefe = (b) => {
            const d = D && D.get(b);
            return d && d.ms > 0 ? Math.min(K, 1 + Math.ceil(AnazhRealm.FOUNDRY_BAHN_VORLAUF_MS / d.ms)) : K;
        };
        let frei = 0,
            bahn = null,
            bahnLeer = false;
        // DER BLICK ZUERST (B3d): vor dem ersten Weltbild geht ein Auftrag außer Blick (sein Rang, `_blickRang`) nur in eine
        // LEERE Bahn — der Faden arbeitet seine Nachrichten nacheinander ab, und jeder Auftrag im Blick wartete hinter bis zu
        // FOUNDRY_IM_FLUG außer Blick (Radeon kalt am Kopf 1aebfc6e: 0 wartend, bis 33 im Werk, die Bauten im Blick bis 18 s)
        let leer = null;
        const darf = (a) => (a.rang.kopf ? !!(leer || bahn) : !!bahn && (bahnLeer || this._rangImBild(a.rang)));
        const koepfe = f.koepfe || (f.koepfe = new Set());
        // der Nerv der stummen Bahn (`bahnStummNerv`): still, solange jede Bahn mit Auftrag im Flug binnen ihrer Grenze antwortet
        if (f.geister && f.geister.size) {
            const jetzt = performance.now();
            for (const [k, fristMs] of f.geister) {
                const t0 = f.gesendet && f.gesendet.get(k);
                if (!f.pending.has(k) || t0 === undefined) {
                    f.geister.delete(k);
                    continue;
                }
                const d = D && D.get(this._foundryBahn(k));
                const satz = AnazhRealm.bahnStummNerv(jetzt - Math.max(t0, d ? d.ende : 0), fristMs, AnazhRealm.FOUNDRY_GEIST_FACH); // prettier-ignore
                if (!satz) continue;
                f.geister.delete(k); // einmal je Geist
                this._bruchMelden(`BAHN STUMM ${this._foundryBahn(k)} (${k}): ${satz} — ihr Geist fand keinen Ausgang (stamm/studio-bruecke.js _foundryAblauf)`); // prettier-ignore
            }
        }
        while (q.length) {
            const im = new Map();
            const mitKopf = new Set();
            for (const k of f.pending.keys()) {
                const b = this._foundryBahn(k);
                im.set(b, (im.get(b) || 0) + 1);
                if (koepfe.has(k)) mitKopf.add(b);
            }
            for (const k of koepfe) if (!f.pending.has(k)) koepfe.delete(k);
            if (f.recipes && !f.blattAtlas) im.set("werk", (im.get("werk") || 0) + 1); // das Werk malt den Atlas
            frei = 0;
            bahn = null;
            bahnLeer = false;
            leer = null;
            for (const w of werke) {
                const n = im.get(w.bahn) || 0;
                if (!n && !leer) leer = w;
                const fr = tiefe(w.bahn) - n;
                // DIE ARBEIT SAMMELT SICH VORN (studio8, die Ruhe `_foundryRuhen`): unter leeren Bahnen nimmt die erste — das Werk vor
                // den Helfern, der kleinere Helfer vor dem größeren —, nie die mit der kürzeren Dienstzeit. Bis hier zog das Rinnsal des
                // Stands (ein Auftrag je Sekunden) jeden Helfer im Wechsel, keiner stand je FOUNDRY_WERK_RUHE_MS leer (Meister 6.12.
                // 23:43: drei Helfer lebend, 0 im Flug, 0 wartend, 0 gegangen); erst ein Stau füllt die hinteren Bahnen
                if (!mitKopf.has(w.bahn) && fr > frei && !(bahnLeer && !n)) {
                    frei = fr;
                    bahn = w;
                    bahnLeer = !n;
                }
            }
            if (!bahn && !leer) break; // kein Faden mit Platz
            const i = this._foundryWahl(q, f, darf);
            if (i < 0) break; // kein Wartender, der in die freiste Bahn darf
            const a = q.splice(i, 1)[0];
            let ziel = a.rang.kopf ? leer || bahn : bahn;
            // der Blick zuerst gilt auch beim Folgen: außer Blick nur in eine leere Reihe (`darf`)
            if (!a.rang.kopf && this._foundrySatz(f, a))
                ziel = this._foundrySatzBahn(f, a.satz, ziel, werke, im, mitKopf, tiefe, this._rangImBild(a.rang));
            const reqId = a.praefix + (ziel.k ? "w" + ziel.k + "_" : "") + f.reqSeq++;
            f.pending.set(reqId, a.resolve);
            a.resolve.auftrag = a; // der Auftrag im Flug hängt an seiner Zusage (der Tausch der Fäden stellt ihn neu, `_studioFaedenTausch`)
            (f.gesendet || (f.gesendet = new Map())).set(reqId, performance.now()); // die Uhr der Dienstzeit (`_foundryDienst`)
            if (a.rang.kopf) koepfe.add(reqId);
            if (a.satz && f.satzWahl && !a.rang.kopf) {
                // die längste Reihe (in Aufträgen im Flug), die ein Haus-Auftrag antraf (die Linse der Pumpe, `f.satzWahl`)
                const W = f.satzWahl;
                W.reiheMax = Math.max(W.reiheMax, (im.get(ziel.bahn) || 0) + 1);
            }
            if (ziel.h && ziel.h.uhr) (clearTimeout(ziel.h.uhr), (ziel.h.uhr = null)); // der Posten hat wieder Arbeit (`_foundryRuhen`)
            try {
                ziel.ziel.postMessage(Object.assign({ reqId }, a.msg));
            } catch (_e) {
                f.pending.delete(reqId);
                f.gesendet.delete(reqId);
                a.resolve(null);
                continue;
            }
            this._foundryFrist(f, reqId, a.fristMs, () => {
                this.log(a.ablaufWort, "WARN");
                a.resolve(null);
                this._foundryPumpe(f);
            });
        }
        if (q.length) this._foundryWecken(f); // es wartet, was die stehenden Bahnen nicht nehmen: die Ruhenden kommen
        this._foundryRuhen(f);
    }
    // DAS HAUS EINES AUFTRAGS (der Stellvertreter des Soll-Schlüssels, fachwerk `sollSchluessel`): Art, Gestalt und Prägung ohne
    // das Detail am Bild und die Sehne der Stufe — L1, L2 und der Wurf L3 eines Hauses messen dasselbe Soll. null: keine Stufe des
    // Hauses über 0 (jede andere Art, die Stufe 0 misst kein Soll); einmal je Auftrag gerechnet (`a.satz`)
    _foundrySatz(f, a) {
        if (a.satz !== undefined) return a.satz;
        const m = a.msg,
            rec = m && m.type === "build-asset" && f.recipes ? f.recipes[m.presetId] : null;
        if (!rec || rec.kind !== "haus" || !((m.lod | 0) >= 1)) return (a.satz = null);
        let ov = m.ov || null;
        if (ov && (ov.__d !== undefined || ov.__sehne !== undefined)) {
            ov = Object.assign({}, ov);
            delete ov.__d;
            delete ov.__sehne;
        }
        return (a.satz = this._foundryKoerperKey(m.presetId, m.seed, "satz", ov && Object.keys(ov).length ? ov : null));
    }
    // EIN SOLL JE HAUS AUCH ÜBER DIE FÄDEN: der Auftrag eines Hauses folgt dem Faden, der zuletzt sein Haus bekam — dort liegt sein
    // Soll im Merker (fachwerk `SOLL_TON`) —, wenn dessen Reihe höchstens EINEN Auftrag länger ist als die kürzeste und Platz hat;
    // sonst nimmt er die Bahn der Pumpe, und das Haus wohnt ab dann dort. Die Länge zählt in Aufträgen im Flug, ohne Uhr, gegen die
    // Tiefe der eigenen Bahn (`tiefe`: ein schneller Faden hält 4, ein langsamer 2 — roh gezählt läge der schnelle immer „zu lang“,
    // Welt :4851 Tiefen 3 · 2 · 4): die Reihe ist lang um die Plätze, die ihr zur Tiefe fehlen, die kürzeste ist die freiste. Ein
    // Haus mit vielen Aufträgen (der Turm, L1 · L2 · L3) zieht so keinen Faden voll, während die anderen leer stehen.
    // `f.satzWahl` zählt: folgt (zum Faden des Hauses, den die Pumpe nicht gewählt hätte) · gleich (dort ohnehin) · zuLang
    // (seine Reihe zu lang) · ohne (das Haus noch ohne Faden) · reiheMax (die längste angetroffene Reihe)
    _foundrySatzBahn(f, satz, ziel, werke, im, mitKopf, tiefe, imBild) {
        const M = f.satzBahn || (f.satzBahn = new Map());
        const S = f.satzWahl || (f.satzWahl = { folgt: 0, gleich: 0, zuLang: 0, ohne: 0, reiheMax: 0 });
        const b = M.get(satz);
        let wahl = ziel;
        if (b === undefined) S.ohne++;
        else if (b === ziel.bahn) S.gleich++;
        else {
            const w = werke.find((x) => x.bahn === b);
            let frei = 0;
            for (const x of werke)
                if (!mitKopf.has(x.bahn)) frei = Math.max(frei, tiefe(x.bahn) - (im.get(x.bahn) || 0));
            const n = w ? im.get(b) || 0 : Infinity,
                fr = w ? tiefe(b) - n : 0;
            if (w && !mitKopf.has(b) && fr >= 1 && fr >= frei - 1 && (imBild || !n)) {
                wahl = w;
                S.folgt++;
            } else S.zuLang++;
        }
        M.delete(satz);
        M.set(satz, wahl.bahn);
        if (M.size > AnazhRealm.FOUNDRY_SATZ_MERK) M.delete(M.keys().next().value);
        return wahl;
    }
    // DER MERKER DES SOLLS IM FADEN (die Brücke meldet je Guss `soll`: fachwerk `sollStand`, Treffer und neue Messungen): je Stufe
    // die Aufträge, die maßen, und die, deren Soll ganz aus dem Merker kam (`f.soll.je`); je Haus dasselbe (`f.soll.haus`, die
    // Linse nimmt Häuser aus, etwa die autonomen Teile) — gezählt in Aufträgen
    _foundrySollStand(f, m, a) {
        const S = f.soll || (f.soll = { je: {}, haus: new Map() });
        const L = m.lod | 0,
            t = m.soll.neu === 0 && m.soll.treffer > 0 ? 1 : 0;
        const z = S.je[L] || (S.je[L] = { auftraege: 0, treffer: 0 });
        z.auftraege++;
        z.treffer += t;
        const k = a && this._foundrySatz(f, a);
        if (!k) return;
        const h = S.haus.get(k) || { L: {} };
        const hz = h.L[L] || (h.L[L] = [0, 0]);
        hz[0]++;
        hz[1] += t;
        S.haus.delete(k);
        S.haus.set(k, h);
        if (S.haus.size > AnazhRealm.FOUNDRY_SATZ_MERK * 8) S.haus.delete(S.haus.keys().next().value);
    }
    // Ein Besteller, dessen Schlüssel schon unterwegs ist (der Boot-Vorrat oder ein ferner Leser fragte ihn zuerst), hebt den
    // Rang-Datensatz des Zugs auf seine Nähe — wo der Zug gerade steht: wartend, im Flug, am Wächter (`_foundryRang`).
    _foundryNaeher(rang, wo) {
        if (this._foundryAuftragD2(wo) < this._foundryAuftragD2(rang.wo)) rang.wo = wo;
    }
    // Die Foundry-Art einer Grammatik-Spezies (Bäume, Sträucher …): ihre Fernstufe ist die Karte, die die Welt aus der L1
    // derselben Art bäckt (`_karteWeltBacken`).
    _foundryPresetFor(species) {
        const map = AnazhRealm.STREU_NAMEN;
        if (map[species]) return map[species];
        // Generische Regel hinter der Tabelle: `baum_<preset>`/`<preset>` mit Preset im LIVE-Rezeptbuch
        // (`f.recipes`) löst ohne Tabellen-Edit auf; die Tabelle trägt nur historische Namen (baum_kiefer …).
        const f = this._foundry;
        if (f && f.recipes && typeof species === "string") {
            // N1 (M8): der Praefix-Strip laeuft ueber die KIND_POLICY-Tabelle — jede Domaene
            // loest `<prefix><id>` ueber das LIVE-Buch (praefix-freie Built-ins bleiben
            // unberuehrt: "wagen" steht in keinem Buch -> null -> ihr Part-Pfad haelt).
            let bare = species;
            const KP = AnazhRealm.KIND_POLICY;
            for (const k in KP) {
                const px = KP[k].prefix;
                if (px && species.startsWith(px)) {
                    bare = species.slice(px.length);
                    break;
                }
            }
            if (Object.prototype.hasOwnProperty.call(f.recipes, bare)) return bare;
        }
        return null;
    }

    // Foundry-Preset EINES Eintrags — die EINE Auflösung für den Platzier-Pfad. Gewachsene Bäume (Typ
    // `grown_<art>_v<idx>`, nicht im Map) lösen über `entry._lodSpecies` (= `baum_eiche` …); Fels/
    // Kristall/Blume ohne LOD-Spezies über den direkten Typ.
    _foundryPresetForEntry(entry) {
        if (!entry) return null;
        if (typeof entry._lodSpecies === "string") {
            const p = this._foundryPresetFor(entry._lodSpecies);
            if (p) return p;
        }
        if (typeof entry.type === "string") {
            const p = this._foundryPresetFor(entry.type);
            if (p) return p;
            // Fallback: grown-Präfix + Variante/LOD abstreifen (`grown_baum_eiche_v0[_lodN]` → `baum_eiche`),
            // sonst verfehlt der Preset-Map-Lookup den Eintrag und die Foundry serviert nichts.
            const m = entry.type.match(/^grown_(baum_[a-z]+)/);
            if (m) {
                const gp = this._foundryPresetFor(m[1]);
                if (gp) return gp;
            }
            // Formations-Varianten (`kristall_var7`/`fels_var3`) verfehlen den exakten Lookup → Suffix abstreifen:
            // Kristall → das EINE Rezept `kristalle`; Fels nach Form-Klasse (brocken→findling · geroell→geroell ·
            // nadel→zacken · stapel→sediment, sonst sediment); Instanz-Variation: `_foundryVariantFor(seed, preset)`.
            const vm = entry.type.match(/^(kristall|fels)_var\d+$/);
            if (vm) {
                if (vm[1] === "kristall") return "kristalle";
                const bp = this.state.blueprints && this.state.blueprints[entry.type];
                const fc = bp && bp._formClass;
                return (
                    { brocken: "findling", geroell: "geroell", nadel: "zacken", stapel: "sediment" }[fc] || "sediment"
                );
            }
            // Gestalt-Wechsel als DATEN: trägt der Bauplan eine `studioGestalt`-Zeile (welt_portal → "geisttor")
            // und steht sie im LIVE-Buch, serviert das Studio die Render-Schicht; die Parts bleiben unsichtbare
            // Substanz (Tags · blockerAABBs · Portal-Trigger). Generisch, kein welt_-Literal. Unbekannte Gestalt/
            // Foundry aus → null → Part-Pfad; kaltes Buch → null, und der Eintrag wartet kalt (`_rebuildArchitectureMesh`).
            if (typeof this._foundryEnabled === "function" && this._foundryEnabled()) {
                const gbp = this.state.blueprints && this.state.blueprints[entry.type];
                if (gbp && typeof gbp.studioGestalt === "string") {
                    const gf = this._foundry;
                    if (gf && gf.recipes && Object.prototype.hasOwnProperty.call(gf.recipes, gbp.studioGestalt)) {
                        return gbp.studioGestalt;
                    }
                }
            }
        }
        return null;
    }
    // DER VERTRAG EINES FREMDEN STEMPELS (teilen-sicher): ein studioOv aus fremder Hand (Code, Mitspieler) trägt nur, was der
    // Kern seiner Art als Regler ausweist — jede Zeile von PARAMS_BY_KIND[kind] als Zahl in ihrem Band [min, max], dazu die
    // Charakter-Achse (`KIND_CHARAKTER`) als genau EINE Zeile ihrer Tafel. Die Kerne lesen ov per Object.assign(P, ov): ein
    // Schlüssel außerhalb schriebe ein inneres Bau-Feld. null = trägt; sonst der Grund beim Namen (regler:<id> · band:<id> ·
    // buch, kaltes Buch). Leser: spawn_blueprint (Slot 6, die Engstelle fremder Stempel) und `empfangeWerk` vor jedem Schreiben.
    _ovVertrag(name, ov) {
        if (ov == null) return null;
        if (typeof ov !== "object" || Array.isArray(ov)) return "regler:form";
        const f = this._foundry;
        if (!f || !f.ready || !f.recipes || !f.paramsByKind) return "buch";
        const preset = this._foundryPresetForEntry({ type: name });
        const kind = preset && f.recipes[preset] ? f.recipes[preset].kind : null;
        const zeilen = new Map(((kind && f.paramsByKind[kind]) || []).map((z) => [z.id, z]));
        const wort = (k) =>
            String(k)
                .replace(/[^\w.-]/g, "?")
                .slice(0, 32);
        const rest = [];
        for (const k of Object.keys(ov)) {
            const z = zeilen.get(k);
            const v = ov[k];
            if (!z) rest.push(k);
            else if (typeof v !== "number" || !Number.isFinite(v) || v < z.min || v > z.max) return "band:" + wort(k);
        }
        if (!rest.length) return null;
        const achse = kind && AnazhRealm.KIND_CHARAKTER[kind];
        const tafel = achse && globalThis[achse.ns] ? globalThis[achse.ns][achse.tabelle] : null;
        const soll = tafel ? Object.keys(tafel).map((n) => achse.ov(n, tafel)) : [];
        const traegt = (s) => Object.keys(s).length === rest.length && rest.every((k) => k in s && ov[k] === s[k]);
        if (soll.some(traegt)) return null;
        // benannt wird der Schlüssel, den keine Zeile der Achse kennt, sonst der erste (eine Zeile, die die Tafel nicht trägt)
        return "regler:" + wort(rest.find((k) => !soll.some((s) => k in s)) || rest[0]);
    }
    // Impostort das Preset (Fernstufe = Billboard statt L2-Geometrie)? Daten in zwei Schichten: (a) das
    // Studio klassifiziert (`PRESETS[id].kind` via `f.recipes`), (b) KIND_POLICY-Zeile `impostor: true`
    // sagt, welche kind-Klasse (tree, shrub, gate, vehicle; sonst fail-closed keine Karte). Vor dem Ingest
    // Fallback auf die bekannten Baum-Presets (die Liste wächst bewusst nicht).
    _foundryPresetIsTree(preset) {
        const f = this._foundry;
        const rec = f && f.recipes && f.recipes[preset];
        if (rec && typeof rec.kind === "string") {
            const pol = AnazhRealm.KIND_POLICY[rec.kind];
            return !!(pol && pol.impostor === true);
        }
        return (
            preset === "eiche" ||
            preset === "fichte" ||
            preset === "tanne" ||
            preset === "birke" ||
            preset === "weide" ||
            preset === "mammut" ||
            preset === "strauch"
        );
    }
    // Stufen-Klammer je Art (`PORTAL_RENDER_CONFIG.lod.kindStages`): größte deklarierte Stufe ≤ Wunsch,
    // sonst die kleinste; ohne Deklaration der Wunsch (wie die Distanz-Klammer in _foundryFlattenFor).
    // Die deklarierten Stufen einer Art (kindStages ihres Rezept-kinds) oder null.
    _foundryKindStages(preset) {
        const f = this._foundry;
        const rec = f && f.recipes ? f.recipes[preset] : null;
        const cfg = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.lod;
        const st = rec && cfg && cfg.kindStages ? cfg.kindStages[rec.kind] : null;
        return Array.isArray(st) && st.length ? st : null;
    }
    // Eine NUR-WURF-Stufe (B2 Stufe 3, S3 haus: `nurWurf`) wird nie gezeigt — sie wirft für die Art (B2c `schatten`) und
    // trägt die Fernform. Die Klammer überspringt sie: kein Distanz-Wunsch serviert sie als Anzeige.
    // GEMERKT JE BUCH (Lehre 25, w4-ankunft): die Klammer ist eine reine Funktion von Rezept-Tafel und Wahrnehmung — beide
    // wechseln nur als neues Objekt (Ingest), also gilt das Gedächtnis je (Rezepte, Render-Config). Unter dem Ladeschirm
    // fragte jede Höhe jedes wartenden Baums je Takt die Tafel neu (headless kalt 35–65 s: 2,0 von 4,2 s `_foundryBaumHoehe`).
    _foundryDeclaredStage(preset, wish) {
        const f = this._foundry;
        const rez = f ? f.recipes : null;
        const cfg = AnazhRealm._studioRenderConfig;
        let K = this._stufenKlammer;
        if (!K || K.rez !== rez || K.cfg !== cfg) K = this._stufenKlammer = { rez, cfg, je: new Map() };
        let je = K.je.get(preset);
        if (!je) K.je.set(preset, (je = new Map()));
        const hat = je.get(wish);
        if (hat !== undefined) return hat;
        const st = this._foundryKindStages(preset);
        let sv = st ? null : wish;
        for (let i = 0; st && i < st.length; i++) {
            if (this._foundryNurWurf(preset, st[i])) continue;
            if (sv === null || st[i] <= wish) sv = st[i];
        }
        if (sv === null) return AnazhRealm._kernPflichtBruch("phyto:lod.kindStages (" + preset + ": nur nurWurf)");
        je.set(wish, sv);
        return sv;
    }
    // Die NUR-WURF-Stufe einer Art mit Fernform "huelle" — sie trägt die Liste (`__fern`). Fehlt sie, bricht die Art.
    _foundryFernStufe(preset) {
        const st = this._foundryKindStages(preset) || [];
        for (const s of st) if (this._foundryNurWurf(preset, s)) return s;
        return AnazhRealm._kernPflichtBruch("phyto:lod.budget (" + preset + ": fernform huelle ohne nurWurf-Stufe)");
    }
    // Ist die Stufe einer Art eine NUR-WURF-Stufe (B2c `lod.budget[kind][stufe].nurWurf`)? Der EINE Leser.
    _foundryNurWurf(preset, stufe) {
        const f = this._foundry;
        const rec = f && f.recipes ? f.recipes[preset] : null;
        return rec ? AnazhRealm._budgetNurWurf(rec.kind, stufe) : false;
    }
    static _budgetNurWurf(kind, stufe) {
        const L = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.lod;
        const art = L && L.budget ? L.budget[kind] : null;
        return !!(art && art[stufe] && art[stufe].nurWurf === true);
    }
    // DAS BUDGET je Art × Stufe (Studio-Vertrag B2c, `PORTAL_RENDER_CONFIG.lod.budget`, live): der EINE Host-Leser des
    // Wurfs. `schatten` = die Stufe, deren Gestalt wirft (die eigene, eine andere = Schatten-Zwilling, false = keine).
    // Fail-closed (KERN-PFLICHT): ein Buch ohne Budget, eine Art ohne Budget, eine Budget-Art ohne die gelieferte
    // Stufe, ein Wurf auf eine nicht gelieferte Stufe. Seit W8 trägt JEDE Art mit Gestalt ihr Budget (foundry-core und
    // die sechs Zweit-Kerne, gemergt am Ingest) — die Wirt-Stufen-Tafel für Arten ohne Zeile ist gefallen.
    _foundryBudgetZeile(preset, stufe) {
        const f = this._foundry;
        const rec = f && f.recipes ? f.recipes[preset] : null;
        const L = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.lod;
        if (!rec || !L || !L.budget) return AnazhRealm._kernPflichtBruch("phyto:lod.budget (" + preset + ")");
        const art = L.budget[rec.kind];
        if (!art) return AnazhRealm._kernPflichtBruch("phyto:lod.budget." + rec.kind);
        const z = art[stufe];
        const w = z ? z.schatten : undefined;
        // Ein Zwilling (w ≠ stufe) muss selbst werfen — sonst kreiste der Zwillings-Zug (B2c-Validator: dieselbe Regel).
        if (!(w === false || (Number.isInteger(w) && art[w] && (w === stufe || art[w].schatten === w))))
            return AnazhRealm._kernPflichtBruch("phyto:lod.budget." + rec.kind + "[" + stufe + "].schatten");
        return z;
    }
    // DIE STUFEN-GRENZEN EINER GEBAUTEN ART aus dem Gesetz des Schirms (lod.K5, `_wechselAbstand`): je gezeigter Stufe der
    // Abstand (Meter × Welt-Skala des Eintrags), an dem der Kanten-Versatz IHRER VORLAGE (`preset`) zur L0 das Soll trägt,
    // frühestens ihr Haushalt (w25-lod-pop: die Geisttor-L2 erst ab 104 m, das Drachentor am Haushalt 12 m); die
    // Hysterese des Buchs (B2c `hyst`, sonst LOD_SCHIRM.hyst) — der LOD-Takt wählt nach IHNEN (`_stufeNachGrenzen`), Haus, Tor
    // und Ausstattung am selben Gesetz (bis w3v-lod: das Tor nach `ab` seines Buchs, das Haus nach den rohen Baum-Distanzen).
    // → { erste, grenzen: [{ stufe, ab }], h } oder null: eine Karten-Art (KIND_POLICY `impostor`: Baum, Strauch, Wagen) wechselt,
    // wo ihre Maske blendet — an den Schwellen der Bäume (`_stufenSchirm`, der Wagen in rohen Metern, Sichthöhe 0); eine eigene
    // Zeile wäre ein Zwilling der Maske (der Wagen auf L1 ab 3,1 m, seine Maske zeigte die L0 bis 12 m). Am Eintrag gemerkt, je
    // Schirm (die Art eines Eintrags wechselt nie).
    // IM HAUS GILT DIE STUFE 0 (gate:haus-welt „Häuser ohne Stufe 0“): der Fehler einer Stufe steht am Schirm im Abstand zur
    // HÜLLE des Baus, nie zu seinem Anker — Karis 2021 (Nanite, SIGGRAPH): der Fehler ≤ 1 px, projiziert an der Bounds-Kugel der
    // Gruppe; im Innern der Kugel gilt die feinste Stufe. Das Haus trägt seinen Innen-Stoff nur in der Stufe 0 (fachwerk
    // „DER INNEN-STOFF“), der Außen-Kanten-Versatz seiner Zeile misst ihn nicht: jede Grenze eines Hauses liegt um den Umkreis
    // seines Grundrisses (`_grundrissVon`, vom Anker aus, ÷ (1 − Hysterese): wer im Grundriss steht, hält und bekommt die L0)
    // weiter draußen. Bis hier wechselte Schwarzwald 0,14 m neben dem Anker auf die L1 (Zeile 0,0002 m), Barock zeigte die L0 nie
    // (Zeile 0) — wer im Haus stand, stand in der Kiste. Gemerkt je Schirm UND je Hülle (ihr Grundriss löst den des Gesetzes ab).
    _archStufenGrenzen(entry) {
        const wahl = this._schirm().wahl; // Zeilen und Sichtfeld der EINEN Brennweite
        if (
            entry._stufenGrenzen !== undefined &&
            entry._stufenGrenzenZeilen === wahl &&
            entry._stufenGrenzenHuelle === entry._hausHuelle
        )
            return entry._stufenGrenzen;
        const preset = this._foundryEnabled() ? this._foundryPresetForEntry(entry) : null;
        const f = this._foundry;
        const rec = preset && f && f.recipes ? f.recipes[preset] : null;
        if (!rec) return null; // das Buch lädt: noch kein Urteil, der nächste Takt fragt neu
        const st = this._foundryKindStages(preset) || [];
        // der Umkreis des Grundrisses vom Anker (`_grundrissVon`), in den Metern der Grenzen (Größe 1; die Wahl nimmt sie × die Größe)
        const fp = rec.kind === "haus" && entry.position ? this._grundrissVon(entry) : null;
        entry._stufenGrenzenZeilen = wahl;
        entry._stufenGrenzenHuelle = entry._hausHuelle;
        entry._stufenGrenzen = AnazhRealm._werkStufenGrenzen(
            rec.kind,
            preset,
            st,
            fp,
            Number.isFinite(entry.scale) && entry.scale > 0 ? entry.scale : 1,
            AnazhRealm._brennweite(this._schirm().hoehe)
        );
        return entry._stufenGrenzen;
    }
    // Ist die Stufe der Zwilling einer anderen Stufe ihrer Art (B2c `schatten`: Baum L0 → L1)? Dann wirft sie über die
    // Zwillings-Leaves (`_foundryFlattenFor`: EIN Werfer je Gestalt), nie über ihre Teile.
    _foundryWurfQuelle(preset, lod) {
        const st = this._foundryKindStages(preset);
        if (!st) return false;
        for (const s of st) if (s !== lod && this._foundryBudgetZeile(preset, s).schatten === lod) return true;
        return false;
    }
    // DIE FERNFORM einer Art (B2c `lod.budget[kind].fernform`): "karte" · "gesetz" · "boden" · "huelle" — was die Art
    // jenseits der Nah-Grenze IST (`_streuFernBahn`). Der Zellen-Chokepoint (`_scatterMaterializeCell`) liest sie VOR jedem
    // Mesh-Zug. Fail-closed: eine gestreute Art ohne gültige Fernform ist ein KERN-PFLICHT-Bruch, nie ein stilles L0.
    // "huelle" (S3, N5): die Liste der Stufe 3 des Gesetzbuchs (Beipack `__fern`, der Leser `_huelleVon`) — der gesetzte Bau
    // zeichnet sie im Welt-March (`_archFoundryZiegel`); ein Leser, der sie nicht trägt, bricht (KERN-PFLICHT).
    _foundryFernForm(preset) {
        const f = this._foundry;
        const rec = f && f.recipes ? f.recipes[preset] : null;
        const L = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.lod;
        const art = rec && L && L.budget ? L.budget[rec.kind] : null;
        const fern = art ? art.fernform : null;
        if (fern === "gesetz" || fern === "boden" || fern === "karte" || fern === "huelle") return fern;
        return AnazhRealm._kernPflichtBruch("phyto:lod.budget." + (rec ? rec.kind : preset) + ".fernform");
    }
    // DIE EINE HÜLLEN-FORM (docs/studio-vertrag.md N5, S3): `{ stufe, teile: [{ art: "box" | "keil" | "kapsel", c, h | a, b,
    // r, first ("+x" · "-x" · "+z" · "-z", der Keil), walm (0..1), farbe (linear), rolle: "fest" | "sicht" | "wurf" | "beide" |
    // "strahl" }] }`, asset-lokal. Der EINE Leser: die Teile EINER Rolle — "fest" die Kollision, "sicht" das Fernbild, "beide" zählt
    // für beide; "strahl" der Leib, an dem nur der Strahl hält (das Geländer der Treppe: die Kamera-Kugel, der Hieb — die Kapsel des
    // Gangs liest "fest"); "wurf" liest hier niemand (das Teil wirft nur: die NUR-WURF-Stufe ist die ganze Liste, das Tor 1110-9) —,
    // fail-closed geprüft (eine kaputte Hülle ist ein KERN-PFLICHT-Bruch mit Quelle, nie still leer). null: keine Hülle.
    // DER GEPACKTE SPEICHER (heap-huelle-gepackt): der Wirt hält die Hülle nie als Objekt-Liste — sie tritt EINMAL ein
    // (`_huellePacken` an der Gruppe der Lieferung, `_foundryBuildGroup`) und liegt dann als `{ code: Uint16Array, f: Float32Array }`
    // asset-lokal (Lehre 22: der Anker des Hauses bleibt double am Eintrag) neben ihren Zeilen (`stufe`, `kamin`, `tuer`, `decken`).
    // Der EINE Leser ist `_huelleLauf` (je Teil der Rolle: Art, Versatz in `f`, Code); `_huelleVon` gibt dieselben Teile als
    // flüchtige Objekte (das Fernbild, ≤ 24 Teile). Bis hier hielt jedes Haus der Metropole seine Liste (308 Häuser, 132 012 Teile,
    // 1,7 Mio. Objekte, 26,4 MB an stadt-voll, Radeon j1 am ddaf883d) — 158 davon doppelt gehalten über den Cache der Lieferung.
    static _huelleVon(h, rolle, quelle) {
        if (!h) return null;
        const out = [];
        const n = AnazhRealm._huelleLauf(h, rolle, quelle, (art, o, code) => {
            const F = h.f;
            const v = (i) => [F[o + i], F[o + i + 1], F[o + i + 2]];
            const t = { art: AnazhRealm.HUELLE_ART[art], rolle: AnazhRealm.HUELLE_ROLLE[(code >> 2) & 7] };
            let k = 6;
            if (art === 2) {
                Object.assign(t, { a: v(0), b: v(3), r: F[o + 6] });
                k = 7;
            } else Object.assign(t, { c: v(0), h: v(3) });
            if (art === 1) t.first = AnazhRealm.HUELLE_FIRST[(code >> 5) & 3];
            if (code & 128) t.walm = F[o + k++];
            if (code & 256) t.farbe = v(k);
            if (code & 512) t.fenster = F[o + k + (code & 256 ? 3 : 0)]; // der Träger des Fenster-Rasters (`_huelleFensterTraeger`)
            out.push(t);
        });
        return n == null ? null : out;
    }
    // DER EINE LESER DES SPEICHERS: je Teil der Rolle `rolle` (und jedes "beide") `fn(art, o, code)` — art 0 Kasten · 1 Keil ·
    // 2 Kapsel, `o` der Versatz seiner Zahlen in `h.f` (Kasten/Keil c·h, Kapsel a·b·r, danach walm, danach farbe), `code` die Bits
    // (art 0–1, rolle 2–4, first 5–6, walm 7, farbe 8, fenster 9 — eine Zahl nach der Farbe). Gibt die Zahl der Teile der Rolle; null: keine Hülle. Eine Hülle, die nicht
    // gepackt eintrat, ist ein Bruch beim Namen (der Wirt hält die Objekt-Liste nie).
    static _huelleLauf(h, rolle, quelle, fn) {
        if (!h) return null;
        if (!(h.f instanceof Float32Array) || !(h.code instanceof Uint16Array))
            return AnazhRealm._kernPflichtBruch(
                (quelle || "huelle") + " (Hüllen-Form: ungepackt — `_huellePacken` am Eintritt)"
            );
        const ri = AnazhRealm.HUELLE_ROLLE.indexOf(rolle);
        let o = 0;
        let n = 0;
        for (let i = 0; i < h.code.length; i++) {
            const code = h.code[i];
            const art = code & 3;
            const r = (code >> 2) & 7;
            if ((r === ri || r === 3) && (rolle !== "sicht" || code & 256)) {
                n++;
                if (fn) fn(art, o, code);
            } else if (rolle === "sicht" && (r === ri || r === 3))
                return AnazhRealm._kernPflichtBruch((quelle || "huelle") + " (Hüllen-Form: farbe)");
            o += (art === 2 ? 7 : 6) + (code & 128 ? 1 : 0) + (code & 256 ? 3 : 0) + (code & 512 ? 1 : 0);
        }
        return n;
    }
    // DER EINTRITT DER HÜLLE (die Form N5 aus dem Gesetzbuch → der gepackte Speicher): fail-closed geprüft wie die Form es fordert
    // (Rolle, Art, c/h · a/b/r endlich, Keil mit First, Walm 0..1) — eine kaputte Hülle bricht hier mit Quelle. Die Zeilen neben den
    // Teilen reisen unverändert mit. Leser: `_foundryBuildGroup` (der EINE Eintritt im Spiel), die Linsen, die eine Hülle des Kerns lesen.
    static _huellePacken(h, quelle) {
        if (!h) return null;
        const bruch = (was) => AnazhRealm._kernPflichtBruch((quelle || "huelle") + " (Hüllen-Form: " + was + ")");
        if (!Array.isArray(h.teile)) return bruch("teile");
        const v3 = (v) =>
            Array.isArray(v) &&
            v.length === 3 &&
            Number.isFinite(v[0]) &&
            Number.isFinite(v[1]) &&
            Number.isFinite(v[2]);
        const code = new Uint16Array(h.teile.length);
        const zahlen = [];
        for (let i = 0; i < h.teile.length; i++) {
            const t = h.teile[i];
            const r = t ? AnazhRealm.HUELLE_ROLLE.indexOf(t.rolle) : -1;
            if (r < 0) return bruch("rolle");
            let c = r << 2;
            if (t.art === "box" || t.art === "keil") {
                if (!v3(t.c) || !v3(t.h)) return bruch(t.art + " c/h");
                if (t.art === "keil") {
                    const fi = AnazhRealm.HUELLE_FIRST.indexOf(t.first);
                    if (fi < 0 || AnazhRealm.HUELLE_KEIL_TYP[t.first] == null) return bruch("keil first");
                    c |= 1 | (fi << 5);
                }
                if (t.walm != null && !(t.walm >= 0 && t.walm <= 1)) return bruch("keil walm");
                zahlen.push(...t.c, ...t.h);
            } else if (t.art === "kapsel") {
                if (!v3(t.a) || !v3(t.b) || !(t.r > 0)) return bruch("kapsel a/b/r");
                c |= 2;
                zahlen.push(...t.a, ...t.b, t.r);
            } else return bruch("art " + t.art);
            if (t.art !== "kapsel" && t.walm != null) {
                c |= 128;
                zahlen.push(t.walm);
            }
            if (v3(t.farbe)) {
                c |= 256;
                zahlen.push(...t.farbe);
            }
            if (t.fenster != null) {
                if (t.art !== "box" || !Number.isInteger(t.fenster) || !(t.fenster > 0 && t.fenster < 2 ** 30))
                    return bruch("box fenster");
                c |= 512;
                zahlen.push(AnazhRealm._huelleFensterTraeger(t.fenster));
            }
            code[i] = c;
        }
        const out = {};
        for (const k of Object.keys(h)) if (k !== "teile") out[k] = h[k];
        out.code = code;
        out.f = Float32Array.from(zahlen);
        return out;
    }
    // Tragen zwei gepackte Hüllen dieselben Teile (Codes und Zahlen)? Leser: `_hausHuelleSetzen` (ein Stufen-Wechsel mit derselben
    // Hülle schreibt die Blocker nicht neu).
    static _huelleGleich(a, b) {
        if (!a || !b || a.code.length !== b.code.length || a.f.length !== b.f.length) return false;
        for (let i = 0; i < a.code.length; i++) if (a.code[i] !== b.code[i]) return false;
        for (let i = 0; i < a.f.length; i++) if (a.f[i] !== b.f[i]) return false;
        return true;
    }
    // DIE HÜLLE FERN (w28-march-schirm): eine Lese-Regel des Wirts über der Liste des Gesetzbuchs, kein Fit und kein zweites Haus —
    // jenseits der Mesh-Zone trägt ein Bau im Welt-March jeden Kasten ab einem Viertel seines größten (Turm, Flügel) und jeden
    // Keil ab einem Viertel seines größten Keils (das Dach: es trägt den Ton der Stadt); Schornstein, Gaube und Vorbau fallen
    // (bei 150 m unter drei Bildpunkten). Bis hier trug jedes Haus die ganze Liste (9,2 Teile im Mittel der Kulturen, jetzt
    // 3,3): 839 Häuser füllten 6459 der 8192 Kapsel-Slots, 990 standen ohne Bild. Die Keile messen sich an den KEILEN: das
    // Satteldach sind zwei gleiche (je ein Viertel des Kastens) — am Kasten gemessen fiel der zweite, und 420 von 516 Häusern
    // trugen fern das halbe Dach über einem hellen Deckel (Netz-Stadt, das Bild aus 90 m). Linse: gate:haus-fern (H).
    static _huelleFern(teile) {
        if (!Array.isArray(teile) || teile.length <= 2) return teile;
        const vol = (q) => (q.h ? Math.abs(q.h[0] * q.h[1] * q.h[2]) * (q.art === "keil" ? 0.5 : 1) : 0);
        let kasten = 0,
            dach = 0;
        for (const q of teile) {
            if (q.art === "keil") dach = Math.max(dach, vol(q));
            else kasten = Math.max(kasten, vol(q));
        }
        const aus = teile.filter((q) => vol(q) >= (q.art === "keil" ? dach : kasten) / 4);
        return aus.length ? aus : teile;
    }
    // Die Teile einer Hülle als Welt-March-Defs (`_weltKapselHolen`): Kasten, Keil (Typ 2..5 = First +z · −z · +x · −x, der
    // Walm im Bruchteil), Kapsel — die Farbe linear wie jedes Mesh.
    // DER TRÄGER DES FENSTER-RASTERS (huelle-fenster, fachwerk `fensterRasterVon`: 30 Bit je Kasten): die Zahl als NEGATIVER, normaler
    // f32 — die Bits 0–22 in der Mantisse, 23–29 im Exponenten (+1: nie denormal), das Vorzeichen gesetzt. Er reist im Platz des
    // Kasten-Typs (pB.w, `_weltKapselHolen`): jeder Leser, der „pB.w < 0,5 = Kasten“ fragt, liest ihn als Kasten; das WGSL
    // `fensterTon` liest die Bits zurück (bitcast). Ein Kasten ohne Raster trägt dort 0 wie bisher.
    static _huelleFensterTraeger(code) {
        const u = AnazhRealm._hfU || (AnazhRealm._hfU = new Uint32Array(1));
        const f = AnazhRealm._hfF || (AnazhRealm._hfF = new Float32Array(u.buffer));
        u[0] = (0x80000000 | ((((code >>> 23) & 127) + 1) << 23) | (code & 0x7fffff)) >>> 0;
        return f[0];
    }
    static _huelleMarchDefs(teile) {
        const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
        const F = (a) => ({ r: a[0], g: a[1], b: a[2] });
        return teile.map((t) =>
            t.art === "kapsel"
                ? { a: V(t.a), b: V(t.b), r: t.r, farbe: F(t.farbe) }
                : t.art === "keil"
                  ? {
                        prism: true,
                        keilTyp: AnazhRealm.HUELLE_KEIL_TYP[t.first],
                        walm: t.walm || 0,
                        c: V(t.c),
                        h: V(t.h),
                        farbe: F(t.farbe),
                    }
                  : t.fenster
                    ? { box: true, c: V(t.c), h: V(t.h), farbe: F(t.farbe), fenster: t.fenster }
                    : { box: true, c: V(t.c), h: V(t.h), farbe: F(t.farbe) }
        );
    }
    // DIE EINE NAH-GRENZE der Streu-Fernform (Schöpfer-Wort 30.09.: „AAA nah, nicht Kapseln"): die Fernform einer Art
    // (gesetz · boden) gilt mit Fern-Wunsch erst ab `ANALOG_NAH_M` — diesseits trägt ihr Studio-Mesh (die Stufen-Klammer
    // serviert die Art, Fels sein L0, die Blume ihre L2, Gras seine Stufe). null = die Mesh-Bahn, auch für "karte" (Baum, Strauch).
    // Leser: der Zellen-Chokepoint (`_scatterMaterializeCell`), der Bahnwechsel des LOD-Ticks und die Gestalt-Gleichheit
    // — EINE Grenze für Tier, Bau und Streu, kein zweites Maß: das Feld des Stufen-Gesetzes (`_feldTraegt`, `nah` = die Zelle
    // trägt ihr Mesh, die Hysterese hält sie bis zum Austritt; W1 las bis 05.10. Welt-d1 + Hysterese, 29,4 m).
    _streuFernBahn(preset, lod, dist, nah) {
        if (!(lod >= 2) || !this._feldTraegt(false, dist, !!nah)) return null;
        const fern = this._foundryFernForm(preset);
        return fern === "karte" ? null : fern;
    }

    // Die ZELLE einer (Art, Gestalt[, ov]) im EINEN Karten-Atlas (`_impostorAtlas`): null = die Geometrie für den
    // Rahmen lädt (Null-Renderer), false = gescheitert (der Aufrufer serviert Geometrie), sonst die Zelle. Mit echtem
    // Renderer entsteht sie rahmenlos und reiht ihren Bake sofort ein — Rahmen und Pixel liefert die Schicht; keine
    // Körper-Stufe wird für die Karte gezogen. `wer` (optional, K38-N2): ein Wartender { wo, wecke(zusage) } — er bekommt
    // den Zug der Rahmen-Stufe und stellt ihn in seinen Rang.
    _foundryEnsureImpostorRecord(preset, variant, ov, wer) {
        const at = this._impostorAtlas();
        if (!at) return null;
        // BÄCKER-OV (V18.478) — ein GEPRÄGTES Entry (ov) trägt seine eigene Zelle: Schlüssel und Bake tragen den
        // ov-Hash (die EINE _studioOvHash-Quelle). Keine Saison im Schlüssel: die Schicht trägt ihre Stufe (`_karteJahr`, die Platte).
        const ovK = ov && typeof ov === "object" ? ov : null;
        const key = "fimp:" + this._foundryKartenKey(preset, variant, ovK);
        const da = at.zellen.get(key);
        if (da) return da.gescheitert ? false : da;
        const rendR = this.state && this.state.renderer;
        if (rendR && !rendR._isHeadlessNull) {
            this._scatterRefillPending = true;
            return this._impostorZelleNeu(at, key, preset, variant, ovK);
        }
        // Der Null-Renderer bäckt nie: der Rahmen der Zelle kommt aus der Gestalt, aus der die Karte backt (`_karteStufe`,
        // die Höhen-Stufe; fehlt sie: EINMAL anfordern) — Höhe box.max.y (Anker Stammbasis), Breite der radiale Vertex-Scan,
        // Formel in phyto-core (__phytoCore.scanRadialXZ / impostorFrame, wie der Studio-Bäcker).
        const bakeLod = this._karteStufe(preset);
        const gkey = this._foundryKoerperKey(preset, variant, bakeLod, ovK);
        const group = this._foundryCacheGet(gkey);
        if (group === undefined) {
            if (!this._ensureAssetFoundry()) return null;
            const zug = this._foundryZug(gkey, preset, variant, bakeLod, ov, wer ? wer.wo : undefined, {
                nach: (ok) => {
                    if (ok) {
                        this._scatterRefillPending = true;
                        // Im Ankunfts-Moment die Zelle anlegen (Cache-Hit → Rahmen) — sonst entsteht sie erst beim
                        // nächsten zufälligen Leser.
                        this._foundryEnsureImpostorRecord(preset, variant, ov || undefined);
                    }
                    this._foundryRewarmColdTrees();
                },
            });
            if (wer) wer.wecke(zug);
            return null; // die Geometrie lädt (der Aufrufer lässt L2 kalt)
        }
        const z = this._impostorZelleNeu(at, key, preset, variant, ovK);
        if (group === null || !group.children || !group.children.some((c) => c.geometry && c.material)) {
            this._karteEndet(z, false); // Foundry kann das nicht → Aufrufer nimmt Geometrie
            return false;
        }
        const box = new THREE.Box3().setFromObject(group);
        let rad2 = 0.25;
        const core = globalThis.__phytoCore;
        group.traverse((o) => {
            if (o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.position)
                rad2 = core.scanRadialXZ(o.geometry.attributes.position.array, rad2);
        });
        z.frame = core.impostorFrame(Math.max(1, box.max.y), Math.sqrt(rad2));
        this._scatterRefillPending = true;
        return z;
    }
    // L2 — die Studio-Karte als HISM-Flat: das Einheits-Quad des Atlas mit dem EINEN Karten-Material, Schicht und
    // Rahmen der Zelle reisen je Instanz. Gecacht auf der Zelle. null solange der Rahmen lädt, false bei Fehler oder —
    // mit echtem Renderer — bis die Schicht gebacken ist (der Aufrufer serviert Geometrie, die Stufen-Klammer).
    // `wer` (optional, K38-N2): ein Wartender { wo, wecke(zusage) } — die Werkstatt-Vorschau. Liefert die Karte noch nichts,
    // bekommt er die EINE Zusage, auf die sie wartet (das Buch, der Zug ihrer Höhen-Stufe, ihr Bake), und `wo` ist sein
    // Rang in Schlange und Karten-Takt; ohne Zusage kann die Karte nicht kommen. Die Welt ruft ohne `wer` (ihr Tick baut nach).
    _foundryBuildImpostorFlat(entry, preset, wer) {
        const variant = this._foundryGestaltFor(entry, preset);
        if (variant == null) {
            if (wer && this._foundry) wer.wecke(this._foundry.buchDa);
            return null; // Buch kalt — L2 kalt, der Tick baut nach
        }
        // Ein geprägtes Entry zieht seine ov-Zelle; ist sie noch nicht da (null), fällt der Pfad auf GEOMETRIE (nie
        // kalt, nie die ungeprägte Karte). Ungeprägt: ovE null.
        const ovE = this._artifactStudioOv(entry);
        const z = this._foundryEnsureImpostorRecord(preset, variant, ovE || undefined, ovE ? undefined : wer);
        if (z === null) return ovE ? false : null; // geprägt+backend → Geometrie · sonst L2 kalt
        if (!z) return false;
        z._gelesen = performance.now(); // die Uhr des letzten Lesers: an der Decke des Atlas fällt die älteste (A141, `karteSchichtOpfer`)
        // Die Leser der Karte für den Karten-Takt (`karteRang`): ein GEDÄCHTNIS des Orts, nie ein gehaltener Wert — Weg und
        // Blick rechnet der Rang aus ihm, wenn Blick oder Leser sich ändern (`_karteRangVon`). `_leserWo` der nächste Wartende (wer näher
        // fragt, ersetzt ihn), `_leserBlick` einer, den der Kegel zeigt (wer im Blick fragt, ersetzt einen, der ihn verließ).
        // Bis hier hielt die Karte die kleinste Distanz² und „einmal im Blick“ für immer: nach einer Drehung stand die
        // Schlange hinter Karten, die keiner mehr sah (OMEN 35 von 69 Zellen, :4496 151 s Stille, A17).
        if (!z.gebacken) {
            const wo = wer ? wer.wo : entry && (entry.position || entry.wo);
            if (wo != null) {
                if (z._leserWo == null || this._foundryAuftragD2(wo) < this._foundryAuftragD2(z._leserWo)) {
                    z._leserWo = wo;
                    z._leserV = (z._leserV | 0) + 1; // der Schlüssel des Rang-Gedächtnisses (`_karteRangVon`)
                }
                if (!(z._leserBlick != null && this._rangImBlick(z._leserBlick)) && this._rangImBlick(wo)) {
                    z._leserBlick = wo;
                    z._leserV = (z._leserV | 0) + 1;
                }
            }
        }
        // Mit echtem Renderer trägt die Karte erst gebacken: bis dahin liefert der Flatten für die Baum-Fernstufe NICHTS
        // (false), nie Geometrie — nah trägt die Wunsch-Stufe, fern wartet der Baum (ein Karten-Ding hat keinen Satz).
        // Headless/Null-Renderer trägt der Rahmen aus der Gestalt der Karte (`_karteStufe`; dort bäckt nie einer).
        const rendB = this.state && this.state.renderer;
        if (!z.gebacken && rendB && !rendB._isHeadlessNull) {
            this._kartePlatteFragen(z); // die Platte fragt der erste Leser, mit seinem Rang
            if (wer) wer.wecke(z.ende);
            this._wartetAuf(z.ende); // die streuende Region wartet auf ihre Karte (K60-2)
            return false;
        }
        if (z._flat) return z._flat;
        // Die Karte blendet nach DERSELBEN Sichthöhe wie ihre 3D-Stufen (das Studio: die Karten-Instanz trägt bh, die
        // Sichthöhe des echten Baums): die Höhe der Höhen-Stufe aus dem Höhen-Buch, je Slot × Instanz-Skala gestempelt
        // (|aKarte.w|) — nie die Rahmen-Höhe des Bakes (sie wich bis ~2 % + Bake-Rand ab). Unbekannt: die Karte wartet.
        const hz = this._foundryBaumHoehe(preset, entry, wer);
        if (hz == null) return null;
        // PARITÄT: der Rahmen ist TEMPLATE-lokal → dieselbe Template→Welt-Übersetzung wie die 3D-Stufen
        // (localMatrix), sonst wäre der ferne Baum ⅓ so groß wie sein nahes Pendant (LOD-Pop beim Übergang).
        const leaf = this._impostorLeaf(z, this._foundryWorldScaleMatrix(preset), hz);
        if (!leaf) return false;
        // der Wurf der Karte (B2c: sie wirft sich selbst) reist als ihr Zwilling (`_impostorWurfLeaf`, w14-lod-sprung)
        const wurf = this._impostorWurfLeaf(leaf, preset);
        const leaves = wurf ? [leaf, wurf] : [leaf];
        z._flat = { instanceable: true, reason: "foundry-impostor", foundry: true, lod: 2, leaves };
        return z._flat;
    }
    // ═══ DER FLÄCHEN-SPLAT (die EINE Splat-Wurzel aller drei Bäcker) ═══
    // Rastert DREIECKE statt Vertices (ein Vertex-Splat lässt die meisten Oberflächen-Voxel leer → Matsch
    // im March): je Dreieck ~2 Proben je Voxel-Fläche (goldene 2D-Folge, kein Math.random), Farbe
    // barycentrisch; das Proben-Budget skaliert proportional über die Gesamt-Fläche. Indexlose Soups =
    // (i, i+1, i+2); Riesen-Meshes tasten im Schritt ab und wichten hoch. randArt: "klemm" (Default) |
    // "skip" (Teil-Box-Bakes: Proben außerhalb fallen).
    _feldFlaechenSplat(daten, d, bbMin, sx, sy, sz, geo, col, mc, m, sollProben, randArt) {
        const pos = geo && geo.attributes && geo.attributes.position;
        if (!pos || pos.count < 3) return;
        const idx = geo.index || null;
        const triN = Math.floor((idx ? idx.count : pos.count) / 3);
        if (triN < 1) return;
        const A = this._ffsA || (this._ffsA = new THREE.Vector3());
        const B = this._ffsB || (this._ffsB = new THREE.Vector3());
        const C = this._ffsC || (this._ffsC = new THREE.Vector3());
        const kx = d / sx;
        const ky = d / sy;
        const kz = d / sz;
        const schrittT = triN > 40000 ? Math.ceil(triN / 40000) : 1;
        // Pass 1: Gesamt-Fläche in Voxel² (der Proportional-Faktor braucht sie).
        let gesamtFl = 0;
        for (let t = 0; t < triN; t += schrittT) {
            const i0 = idx ? idx.getX(t * 3) : t * 3;
            const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
            const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
            A.fromBufferAttribute(pos, i0);
            B.fromBufferAttribute(pos, i1);
            C.fromBufferAttribute(pos, i2);
            if (m) {
                A.applyMatrix4(m);
                B.applyMatrix4(m);
                C.applyMatrix4(m);
            }
            const ux = (B.x - A.x) * kx;
            const uy = (B.y - A.y) * ky;
            const uz = (B.z - A.z) * kz;
            const wx = (C.x - A.x) * kx;
            const wy = (C.y - A.y) * ky;
            const wz = (C.z - A.z) * kz;
            const cxp = uy * wz - uz * wy;
            const cyp = uz * wx - ux * wz;
            const czp = ux * wy - uy * wx;
            gesamtFl += Math.sqrt(cxp * cxp + cyp * cyp + czp * czp) * 0.5 * schrittT;
        }
        if (!(gesamtFl > 0)) return;
        const f = Math.min(2.5, (sollProben || d * d * 24) / gesamtFl);
        // Pass 2: säen.
        for (let t = 0; t < triN; t += schrittT) {
            const i0 = idx ? idx.getX(t * 3) : t * 3;
            const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
            const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
            A.fromBufferAttribute(pos, i0);
            B.fromBufferAttribute(pos, i1);
            C.fromBufferAttribute(pos, i2);
            if (m) {
                A.applyMatrix4(m);
                B.applyMatrix4(m);
                C.applyMatrix4(m);
            }
            const ax = (A.x - bbMin.x) * kx;
            const ay = (A.y - bbMin.y) * ky;
            const az = (A.z - bbMin.z) * kz;
            const bx = (B.x - bbMin.x) * kx;
            const by = (B.y - bbMin.y) * ky;
            const bz = (B.z - bbMin.z) * kz;
            const cx = (C.x - bbMin.x) * kx;
            const cy = (C.y - bbMin.y) * ky;
            const cz = (C.z - bbMin.z) * kz;
            const ux = bx - ax;
            const uy = by - ay;
            const uz = bz - az;
            const wx = cx - ax;
            const wy = cy - ay;
            const wz = cz - az;
            const cxp = uy * wz - uz * wy;
            const cyp = uz * wx - ux * wz;
            const czp = ux * wy - uy * wx;
            const fl = Math.sqrt(cxp * cxp + cyp * cyp + czp * czp) * 0.5 * schrittT;
            const n = Math.min(128, Math.max(1, Math.round(fl * f)));
            let c0r = 0.55,
                c0g = 0.5,
                c0b = 0.45,
                c1r = 0.55,
                c1g = 0.5,
                c1b = 0.45,
                c2r = 0.55,
                c2g = 0.5,
                c2b = 0.45;
            if (col) {
                c0r = col.getX(i0);
                c0g = col.getY(i0);
                c0b = col.getZ(i0);
                c1r = col.getX(i1);
                c1g = col.getY(i1);
                c1b = col.getZ(i1);
                c2r = col.getX(i2);
                c2g = col.getY(i2);
                c2b = col.getZ(i2);
            } else if (mc) {
                c0r = c1r = c2r = mc.r;
                c0g = c1g = c2g = mc.g;
                c0b = c1b = c2b = mc.b;
            }
            for (let s2 = 0; s2 < n; s2++) {
                let u = ((s2 + 0.5) * 0.7548776662) % 1;
                let w2 = ((s2 + 0.5) * 0.5698402909) % 1;
                if (u + w2 > 1) {
                    u = 1 - u;
                    w2 = 1 - w2;
                }
                const q0 = 1 - u - w2;
                const px = ax * q0 + bx * u + cx * w2;
                const py = ay * q0 + by * u + cy * w2;
                const pz = az * q0 + bz * u + cz * w2;
                if (randArt === "skip" && (px < 0 || px >= d || py < 0 || py >= d || pz < 0 || pz >= d)) continue;
                const vx = Math.min(d - 1, Math.max(0, px | 0));
                const vy = Math.min(d - 1, Math.max(0, py | 0));
                const vz = Math.min(d - 1, Math.max(0, pz | 0));
                const oI = (vz * d * d + vy * d + vx) * 4;
                // Gekoppelte Akkumulation: rgb UND alpha wachsen im selben 90er-Schritt und stoppen zusammen am
                // Alpha-Deckel → rgb/alpha ist auf jeder Füllstufe exakt die Albedo (sonst sättigt rgb gegen Weiß).
                if (daten[oI + 3] < 255) {
                    daten[oI] = Math.min(255, daten[oI] + (c0r * q0 + c1r * u + c2r * w2) * 90);
                    daten[oI + 1] = Math.min(255, daten[oI + 1] + (c0g * q0 + c1g * u + c2g * w2) * 90);
                    daten[oI + 2] = Math.min(255, daten[oI + 2] + (c0b * q0 + c1b * u + c2b * w2) * 90);
                    daten[oI + 3] = Math.min(255, daten[oI + 3] + 90);
                }
            }
        }
    }

    // Die WELT-PLATZIERUNGS-MATRIX eines Eintrags aus seiner Transform allein
    // (position mit −0.5-baseY wie _rebuildArchitectureMesh · rotationY · scale)
    // — so kann eine DEDUP-Instanz platziert werden, OHNE ihr Mesh zu bauen. `out`: die Matrix, in die sie schreibt (der Satz
    // des Bewegten folgt je Takt, `_archBewegteUrteilen` — ohne `out` eine neue).
    _archWeltMatrix(entry, out) {
        const p = entry.position || { x: 0, y: 0, z: 0 };
        const baseY = Number.isFinite(p.y) ? p.y - 0.5 : 0;
        const s = Number.isFinite(entry.scale) ? entry.scale : 1;
        const q = (this._archWeltQ || (this._archWeltQ = new THREE.Quaternion())).setFromAxisAngle(
            this._archUp || (this._archUp = new THREE.Vector3(0, 1, 0)),
            entry.rotationY || 0
        );
        const t = (this._archWeltT || (this._archWeltT = new THREE.Vector3())).set(p.x || 0, baseY, p.z || 0);
        const k = (this._archWeltS || (this._archWeltS = new THREE.Vector3())).set(s, s, s);
        return (out || new THREE.Matrix4()).compose(t, q, k);
    }

    // ═══ DIE ARCH-BAHN: Bau = BOX-SATZ ═══
    // Key `aarch:type:variant` (mit studioOv `…:ov:<hash>`, ohne ov byte-alt), Dedup über gleiche Vorlage.
    // Payload = die Hülle des Gesetzbuchs (Studio-Dinge mit fernform "huelle", `_archFoundryZiegel`), sonst _archBoxFit
    // (bis 24 AABB-Boxen im Vorlagen-Raum).
    // Voxel-Bricks fail-closed; das Mesh ist nur unsichtbarer Interaktions-Körper. Bake getaktet.
    _archZiegelFern(entry) {
        const st = this.state;
        if (st.renderer && st.renderer._isHeadlessNull) return false;
        // Ein Karten-Ding hat keinen Satz: fern IST es seine Karte (`_archKartenPreset`, B2c `fernform`).
        if (this._archKartenPreset(entry)) {
            this._archZiegelTod(entry);
            return false;
        }
        if (entry._ziegelSlot) {
            // Der Slot zeichnet, außer in der Mesh-Zone über dem stehenden Mesh — dieselbe Regel wie der Culling-Tick.
            // Vorher schaltete dieser Ruf jeden Takt AN und der Culling-Tick gleich wieder AUS (je Takt jede Seite der
            // Mesh-Zone schmutzig) — der Schwund begann so jeden Takt von vorn und endete nie (gemessen 04.10.: 197
            // Sätze dauerhaft „schwindend").
            this._weltFeldAktiv(entry._ziegelSlot, !(entry._ziegelNah && this._archBildGanz(entry)));
            return false;
        }
        if (entry._ziegelGebacken) return false; // endgültig aufgegeben (8 Versuche / Erschöpfung)
        const wm = this._weltMarchEnsure();
        // wer vorbackt (sein Mesh zeichnet), nimmt nur, was über der Reserve frei ist (w28-march-schirm, `_weltLeibTakt`) — sonst
        // wartet er als Vorbacker (`_weltPlatzWarten(true)`: ihn weckt erst Platz über der Reserve)
        if (
            wm &&
            wm.freiFelder.length <= AnazhRealm.WELT_MARCH.reserve &&
            entry._ziegelNah === true &&
            this._archIsRendered(entry)
        ) {
            this._weltPlatzWarten(true);
            return false;
        }
        const ov =
            entry.studioOv && typeof entry.studioOv === "object" && !Array.isArray(entry.studioOv)
                ? entry.studioOv
                : null;
        const ovH = ov ? `:ov:${this._studioOvHash(ov)}` : "";
        // Foundry-Naht: ein gesetztes Studio-Ding ohne Karte (Fels, Kristall) passt aus der Foundry-Flat, NIE aus
        // einem temporär gebauten Async-Mesh (leer → nach 8 Versuchen ausgebrannt → für immer unsichtbar). „Lädt
        // noch" verbrennt weder Versuch noch Bake-Takt.
        const fPreset = this._archFoundryPreset(entry);
        // DIE FERNE IST DIE KISTE DER KACHEL (stadt-core-1 K2, Gebot 7): trägt das Los des Hauses eine Kiste im Pool der Ferne
        // (`state.stadtFerne`, `_stadtFerneBauen` aus fachwerk `kachelMassen` — eine Funktion der Adresse, kein Bau), ist sie seine
        // Fernform: sie steht, solange das Haus kein eigenes Bild trägt (`_stadtMasseStand`). Bis hier holte der Welt-March daneben
        // je Haus seine Hülle aus einem eigenen Bau (die Stufe 3, gestempelt je Los) — an stadt-gross ein Auftrag je Haus jenseits
        // der Mesh-Zone, die Schlange wuchs mit der Stadt. Ein Dorf ohne Kachel-Kisten bleibt beim Fernkörper.
        if (fPreset && this._stadtLosTraegt(entry)) return false;
        if (fPreset) return this._archFoundryZiegel(entry, fPreset, ovH);
        const key = `aarch:${entry.type}:${entry._lodVariantIndex || 0}${ovH}`;
        if (!(wm && wm.kapselCache.has(key)) && !this._weltBakeErlaubt(this._archZiegelD2(entry))) return false; // Fit-Takt
        const M = this._archWeltMatrix(entry);
        let fitWar = "hit";
        const einblenden = entry._ziegelNah === undefined; // fern entstanden (nie in der Mesh-Zone): die Geburt blendet ein
        const handle = this._weltKapselSpawn(
            key,
            M,
            () => {
                // Ein Bau ohne Studio-Vorlage (der Grammatik-Bau): die Vorlage EINMAL bauen + LOKAL passen (relativ zu M⁻¹).
                // Das Studio-Haus trägt seine Fernform selbst (die Hülle des Gesetzbuchs, oben `_archFoundryZiegel`).
                const hatte = this._archIsRendered(entry);
                if (!hatte) this._rebuildArchitectureMesh(entry); // temporärer Bau NUR für den Erst-Fit
                const inv = M.clone().invert();
                const defs = entry.mesh ? this._archBoxFit(entry.mesh, inv) : null;
                if (!hatte && this._archIsRendered(entry)) this._cullArchitectureMesh(entry);
                fitWar = defs && defs.length ? "gepasst" : "leer";
                return defs;
            },
            einblenden
        );
        if (handle) return this._archZiegelHalten(entry, handle); // genau EIN Eintrag je Bau
        if (fitWar === "leer") {
            // ASYNC-Foundry: der temporäre Bau war beim ersten Tick noch leer —
            // begrenzt wiederversuchen statt den Einmal-Schuss verbrennen.
            entry._ziegelVersuche = (entry._ziegelVersuche || 0) + 1;
            if (entry._ziegelVersuche >= 8) entry._ziegelGebacken = true;
            return true;
        }
        // VOLL HEISST WARTEN (w28-march-schirm, `_archZiegelVoll`): bis hier gab der Bau an der vollen Liste für immer auf
        if (this._weltPlatzVoll()) return this._archZiegelVoll(entry);
        entry._ziegelGebacken = true; // kein Satz und kein voller Platz: der Bau trägt keinen
        return true;
    }

    // Welche Foundry-Vorlage trägt diesen gesetzten Bau? null = kein Studio-Ding (S3 haus: auch das Haus ist eines — seine
    // Fernform ist die Hülle des Gesetzbuchs, `_archFoundryZiegel`). Ohne Rezeptbuch zählt die Vorlage trotzdem: der Eintrag wartet
    // auf die Flat (nie Rückfall auf einen Temporär-Mesh-Fit). Die Vorlage liest der EINE Leser
    // `_foundryPresetForEntry` (Basis-Art `_lodSpecies`, grown-Präfix): `entry.type` allein verfehlte die
    // Wald-Varianten (`grown_busch_hazel_v2`) — sie fielen in den Temporär-Bau-Fit, der für Foundry-
    // INSTANZEN nie passt (kein entry.mesh): je Versuch Slots belegen + freigeben, die Region-Bundles nahmen
    // in allen Pässen neu auf (gemessen 04.10., echte GPU, Mess-Wiese: Hasel bei 125 m, 9 Bau/Cull in 4 s).
    _archFoundryPreset(entry) {
        const typ = entry && typeof entry.type === "string" ? entry.type : "";
        if (!typ || !this._foundryEnabled()) return null;
        return this._foundryPresetForEntry(entry) || null;
    }

    // Ist dieser gesetzte Eintrag ein KARTEN-DING — ist seine Fernform die Studio-Karte? Die EINE Quelle ist das
    // Gesetzbuch (B2c `lod.budget[kind].fernform`, der Leser `_foundryFernForm`): "karte" tragen Baum und Strauch;
    // Tor und Fahrzeug tragen "gesetz" (porta-core, vehicle-core: jenseits der Nah-Grenze der Box-Satz) — bis zur
    // Integration 05.10. las diese Frage KIND_POLICY.impostor (kalt eine feste Namensliste), und Tor wie Fahrzeug
    // verschwanden jenseits des Karten-Horizonts. Ein Karten-Ding trägt fern seine Karte und nie einen Analog-Satz
    // (`tickArchitectureCulling`, `_archZiegelFern`). Das Preset oder null; ohne Buch kein Urteil (null).
    // Der Culling-Scan fragt JEDEN Eintrag je Frame: die Antwort steht am Eintrag, gültig solange Typ und Buch dieselben
    // sind (das Buch wechselt einmal, kalt → geladen; der Typ nur auf dem Grammatik-Stufen-Weg) — transient, nie im
    // Snapshot.
    _archKartenPreset(entry) {
        if (!this._foundryEnabled()) return null;
        const buch = (this._foundry && this._foundry.recipes) || null;
        if (!buch) return null;
        if (entry._kartenBuch === buch && entry._kartenTyp === entry.type) return entry._kartenPreset;
        const preset = this._foundryPresetForEntry(entry);
        // Eine Art ohne Budget-Zeile (Klang) trägt keine Fernform — kein Karten-Ding; jede mit Budget fragt den Leser
        // (fail-closed: ein Budget ohne Fernform bricht laut).
        const rec = preset ? buch[preset] : null;
        const L = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.lod;
        const mitBudget = !!(rec && L && L.budget && L.budget[rec.kind]);
        entry._kartenPreset = mitBudget && this._foundryFernForm(preset) === "karte" ? preset : null;
        entry._kartenBuch = buch;
        entry._kartenTyp = entry.type;
        return entry._kartenPreset;
    }

    // DER KARTEN-HORIZONT eines Karten-Dings (m): jedes zieht seinen eigenen Rand in [outerM − Saum, outerM] aus seinem
    // Samen — der gesetzte Wald dünnt über den Saum aus, kein Ring poppt, und keine Karte dithert. Befund Integration
    // 05.10.: der Horizont-Schwund der Welle (eine Distanz-Blende 352–384 m in der Karten-Maske, für JEDE Karte des
    // Atlas) ließ jeden Baum, der im Band STAND, dauerhaft halb durchsichtig — am Grat der Mess-Wiese Geister, und die
    // ganze Streu dort mit. Die Streu hat ihren eigenen Rand (`_scatterRegion`, outerM ab dem Erzeugungs-Ort).
    // DER WURF DES FELDS STEHT BIS AN SEINEN HORIZONT (erleben.bild.kamera S1, Schöpfer 3.12.: „einheitliche analoge lod ableitung
    // für alle systeme“): ein Wurf des Felds (`feldWurf`: der Wald, sein Strauch-Teppich, sein Nachwuchs) entsteht mit der Saat
    // seines Chunks (`_foliageChunkInRadius`) und steht als Karte bis an seinen Rand im Saum vor `SCATTER.outerM`, wo das Dach des
    // Walds ihn trägt — gleich, wo das Auge war; seine Karte blendet ab dem Eintritt in Welt-Takten ein (`aEin`,
    // KARTEN_EINTRITT_TAKTE). Bis hier trat er erst im Saum vor dem Laub-Rand ein (216 m − Saum) und hielt danach bis zum Horizont:
    // ob ein gesäter Baum zwischen 184 und 384 m stand, entschied der Weg des Auges — das freie Auge am Bach (600 50 650) sah 5 von
    // 21 gesäten Bäumen in 267–303 m nicht (Lücke 23,8 %), der Wald endete als stehendes Ding bei 216 m, wo ein 10-m-Baum 27 px trägt.
    // DER HORIZONT DES GESETZTEN DINGS IST DER SCHIRM (erleben.bild.kamera S1, Schöpfer 3.12.: „einheitliche analoge lod ableitung
    // für alle systeme“): ein gesetzter Baum, Strauch oder Wagen (kein Wurf des Felds: der Baum der Stadt, der gepflanzte) steht als
    // Karte im Bild, bis seine Sichthöhe unter LOD_SCHIRM.px fällt (`_schirmGrenze`, die EINE Ableitung der Ferne; Karis 2021,
    // Nanite: Fehler ≤ 1 px) — jenseits trägt ihn keine andere Stufe, kein Dach des Walds steht für ihn. Bis hier endete er am
    // Meter-Rand der Deko-Streu (356–384 m): über den Dächern (Auge 700 150 330) standen die fernen Städte ohne einen Baum. Die
    // Höhe liest er aus dem Höhen-Buch seines Körpers, ohne zu bestellen; solange sie fehlt, tritt er ein (sein Bau misst sie —
    // wie der erste Satz eines Typs, `_archSatzHorizont`). Der WURF DES FELDS hält den Rand, an dem das Dach des Walds ihn trägt
    // (stamm/gelaende-fern.js `waldR`, der Saum vor `SCATTER.outerM`): seine fernste Stufe ist das Dach, nicht die Karte.
    _archKartenHorizont(entry) {
        if (entry.feldWurf !== true) {
            const wahl = this._schirm().wahl;
            if (entry._kartenRandWahl === wahl) return entry._kartenRand;
            const preset = this._archKartenPreset(entry);
            const f = this._foundry;
            const gestalt = preset && f ? this._foundryGestaltFor(entry, preset) : null;
            const h0 =
                gestalt != null && f.hoehen
                    ? f.hoehen.get(
                          this._foundryKoerperKey(
                              preset,
                              gestalt,
                              this._foundryHoehenStufe(preset),
                              this._artifactStudioOv(entry)
                          )
                      )
                    : undefined;
            if (!(h0 > 0)) return Infinity;
            const s = Number.isFinite(entry.scale) && entry.scale > 0 ? entry.scale : 1;
            entry._kartenRandWahl = wahl;
            return (entry._kartenRand = AnazhRealm._schirmGrenze(h0 * s, this._schirm().hoehe));
        }
        const u = this._pcg2d(entry.seed >>> 0, AnazhRealm.KARTEN_HORIZONT_SALZ) / 4294967296;
        return AnazhRealm.SCATTER.outerM - AnazhRealm.KARTEN_HORIZONT_SAUM_M * u;
    }

    // Foundry-Fit eines gesetzten Studio-Dings ohne Karte (Fels, Kristall): der Box-Satz (_archBoxFit) über eine
    // transiente Gruppe aus den Flat-Leaves (nie in der Szene). Karten-Dinge erreichen ihn nie (`_archZiegelFern`).
    // Flat lädt noch → warten OHNE Versuch/Bake-Takt; `false` → aufgegeben. Gestempelt (ovH): eigener Satz.
    // DIE FERNFORM "huelle" (S3, N5): der Satz IST die Liste der NUR-WURF-Stufe des Gesetzbuchs (Beipack `__fern`, der Leser
    // `_huelleVon`) — kein Fit im Wirt; fehlt die Liste, bricht die Art (KERN-PFLICHT), nie ein Box-Fit-Rückfall.
    _archFoundryZiegel(entry, preset, ovH) {
        const wm = this._weltMarchEnsure();
        if (!wm) return false;
        const variant = this._foundryGestaltFor(entry, preset);
        if (variant == null) return false; // Buch kalt — der nächste Tick fragt wieder, nichts verbrannt
        const huelle = this._foundryFernForm(preset) === "huelle";
        const stufe = huelle ? this._foundryFernStufe(preset) : 1;
        const key = `aarch:${entry.type}:f${variant}${ovH}`;
        let bf = null;
        if (!wm.kapselCache.has(key)) {
            bf = this._foundryFlattenFor(entry, preset, stufe);
            if (bf === false) {
                entry._ziegelGebacken = true;
                return true;
            }
            if (!bf || !bf.instanceable || !Array.isArray(bf.leaves) || !bf.leaves.length || bf.lod === 2) return false; // lädt noch — der nächste Tick fragt wieder, nichts verbrannt
            if (huelle && !bf.fern)
                return AnazhRealm._kernPflichtBruch("fachwerk:__fern (" + preset + ", Stufe " + stufe + ")");
            // EINE HÜLLE JE HAUS (eine-huelle): die Lieferung des Fernkörpers trägt die Solids des Gesetzbuchs wie jede Stufe —
            // das ferne Haus steht mit ihr in seiner Hülle (`_hausHuelleSetzen`; dieselbe Zeile wie die der gezeigten Stufe)
            if (bf.huelle) this._hausHuelleSetzen(entry, bf.huelle);
            // DER FIT-TAKT ZÄHLT FITS (sk5-haus, Gebot 7): die Hülle ist die Liste des Gesetzbuchs, kein Fit im Wirt — sie
            // kostet, was ein Treffer kostet, und wartet nie am Takt. Bis sk5-haus wartete das erste Haus des kleinen Dorfs
            // (nH 12, Hülle in 234 m, Flat vorgebacken) hinter den näheren Fits der Streu auf die zweite Fenster-Hälfte
            // (GTX 562 ms; am Dorf antwortete der Takt 49 ja / 1 210 nein).
            if (!huelle && !this._weltBakeErlaubt(this._archZiegelD2(entry))) return false; // Fit-Takt (Treffer sind frei)
        }
        const einblenden = entry._ziegelNah === undefined; // fern entstanden (nie in der Mesh-Zone): die Geburt blendet ein
        const handle = this._weltKapselSpawn(
            key,
            this._archWeltMatrix(entry),
            () => {
                if (huelle)
                    return AnazhRealm._huelleMarchDefs(
                        AnazhRealm._huelleFern(
                            AnazhRealm._huelleVon(bf.fern, "sicht", "fachwerk:__fern (" + preset + ")")
                        )
                    );
                const g = new THREE.Group();
                for (const lf of bf.leaves) {
                    if (!lf || !lf.geom) continue;
                    const m = new THREE.Mesh(lf.geom, lf.mat);
                    m.matrixAutoUpdate = false;
                    if (lf.localMatrix) m.matrix.copy(lf.localMatrix);
                    g.add(m);
                }
                return this._archBoxFit(g, new THREE.Matrix4());
            },
            einblenden
        );
        if (handle) return this._archZiegelHalten(entry, handle);
        // VOLL HEISST WARTEN (w28-march-schirm, `_archZiegelVoll`): bis hier zählte die volle Liste als Versuch — nach acht gab der
        // Bau für immer auf (Netz-Stadt, 3 × 3 Kacheln: 989 von 1829 Häusern ohne Bild). Ein leerer Fit versucht begrenzt wieder.
        if (this._weltPlatzVoll()) return this._archZiegelVoll(entry);
        entry._ziegelVersuche = (entry._ziegelVersuche || 0) + 1;
        if (entry._ziegelVersuche >= 8) entry._ziegelGebacken = true;
        return true;
    }

    // (Die Oktanten-Zerlegung der Voxel-Ära fiel mit dem Schöpfer-Wort
    // „analog!" — der Bau ist sein Box-Satz, _archBoxFit ist die Naht.)

    // DER BOX-FIT: je Kind-Mesh eine Box (lokale AABB im Vorlagen-Raum) mit
    // Material-/Vertex-Mittel-Farbe; Instanz-Kinder fassen ihre ganze
    // Population in EINE Box (erste Ordnung). Die 24 größten tragen.
    _archBoxFit(gruppe, wurzelInv) {
        if (!gruppe || typeof THREE === "undefined") return null;
        gruppe.updateMatrixWorld(true);
        const v = this._abfV || (this._abfV = new THREE.Vector3());
        const mL = new THREE.Matrix4();
        const mI = new THREE.Matrix4();
        const kand = [];
        gruppe.traverse((o) => {
            if (!o.isMesh && !o.isInstancedMesh) return;
            const g = o.geometry;
            const pos = g && g.attributes && g.attributes.position;
            if (!pos || !pos.count) return;
            const col = g.attributes.color || null;
            const mc = !col && o.material && o.material.color ? o.material.color : null;
            const bb = new THREE.Box3();
            bb.makeEmpty();
            let fr = 0,
                fg = 0,
                fb = 0,
                fn = 0;
            const schritt = pos.count > 2000 ? Math.ceil(pos.count / 2000) : 1;
            const proj = (m) => {
                for (let i = 0; i < pos.count; i += schritt) {
                    bb.expandByPoint(v.fromBufferAttribute(pos, i).applyMatrix4(m));
                    if (col) {
                        fr += col.getX(i);
                        fg += col.getY(i);
                        fb += col.getZ(i);
                        fn++;
                    } else if (mc) {
                        fr += mc.r;
                        fg += mc.g;
                        fb += mc.b;
                        fn++;
                    }
                }
            };
            if (o.isInstancedMesh) {
                const n = Math.max(1, o.count | 0);
                for (let k2 = 0; k2 < n; k2++) {
                    o.getMatrixAt(k2, mI);
                    mI.premultiply(o.matrixWorld).premultiply(wurzelInv);
                    proj(mI);
                }
            } else {
                mL.multiplyMatrices(wurzelInv, o.matrixWorld);
                proj(mL);
            }
            if (bb.isEmpty()) return;
            const c = bb.getCenter(new THREE.Vector3());
            const h = bb.getSize(new THREE.Vector3()).multiplyScalar(0.5);
            kand.push({
                box: true,
                c,
                h,
                farbe: fn ? { r: fr / fn, g: fg / fn, b: fb / fn } : null,
                vol: Math.max(1e-6, h.x) * Math.max(1e-6, h.y) * Math.max(1e-6, h.z),
            });
        });
        if (!kand.length) return null;
        kand.sort((p2, q2) => q2.vol - p2.vol);
        return kand.slice(0, 24);
    }

    // Das Feld stirbt mit seinem Eintrag (der Slot wird frei — kein Atlas-Leck).
    _archZiegelTod(entry) {
        if (!entry) return;
        if (!entry._ziegelSlot) return;
        this._weltFeldFrei(entry._ziegelSlot);
        entry._ziegelSlot = null;
        this._stadtMasseRegt(entry);
        const wm = this.state.weltMarch;
        if (wm) wm.halter.delete(entry);
    }
    // DER SATZ HÄNGT AM SCHIRM (w28-march-schirm, das Gesetz in stamm/dienst.js) — die Glieder des Baus:
    // Der Bau hält sein Feld: er steht unter den Haltern (der fernste weicht dem näheren Warter, `_weltSatzWeichen`), und die
    // Ansicht seines Satzes ist sein Pixel-Horizont (`_archSatzHorizont`; sein Typ merkt sie für den, der noch keinen trug). → true
    _archZiegelHalten(entry, handle) {
        entry._ziegelGebacken = true;
        entry._ziegelSlot = handle;
        entry._ziegelVersuche = 0;
        this._stadtMasseRegt(entry);
        const wm = this.state.weltMarch;
        if (!wm) return true;
        wm.halter.add(entry);
        entry._satzA = AnazhRealm._satzAnsicht(handle.brick, this._archWeltMatrix(entry).getMaxScaleOnAxis());
        if (entry._satzA > 0) wm.ansichtTyp.set(entry.type, entry._satzA);
        return true;
    }
    // Der Satz fällt, der Bau darf wieder fragen (am Pixel-Horizont, oder er wich einem Näheren) — UND SEIN GANG GEHT
    // (march-warter): fällt er außerhalb des Gangs (`_weltStillWeicht` aus dem Leib-Takt, `_weltSatzWeichen` für einen Leib),
    // weckt er den Takt des Culls; `_cullWecken` weckt ihn nur für den, der in die Wache tritt. Bis march-warter fragte ein
    // Haus der Mesh-Zone, dessen schweigendes Feld an der Reserve fiel, nie wieder: der Gang ruhte, kein Warter stand am Platz,
    // freier Platz weckte keinen (Mess-Wiese, Null-Renderer mit Feld: 120 Takte ohne Frage, 600 ohne Satz bei 192 freien Feldern).
    _archZiegelWeicht(entry) {
        this._archZiegelTod(entry);
        entry._ziegelGebacken = false;
        entry._ziegelVersuche = 0;
        this._standWecken("archCull");
    }
    // VOLL HEISST WARTEN: der fernste Halter weicht (→ true: der nächste Gang fragt neu), sonst nennt der Bau die Zusage „Platz
    // im Welt-March“ und schläft auf ihr (→ false, wie „lädt noch“: nichts verbrannt). Wer sein Mesh zeigt, backt nur vor (für
    // den Rand der Mesh-Zone): er verdrängt keinen — sein Satz schwiege, und ein ferner Bau verlöre dafür sein einziges Bild.
    _archZiegelVoll(entry) {
        const vorab = entry._ziegelNah === true && this._archIsRendered(entry);
        const wm = this.state.weltMarch;
        const A = entry._satzA > 0 ? entry._satzA : wm ? wm.ansichtTyp.get(entry.type) : 0; // ohne Maß (der erste seines Typs): jedem
        if (!vorab && !entry._ziegelWich && this._weltSatzWeichen(entry, A)) {
            // das freie Feld nimmt der Verdränger im selben Zug — bis zum nächsten Gang holte es sich der Verdrängte zurück
            // (die frühere Feld-Linse der Bauten S2: 158 Wechsel in 120 Takten)
            entry._ziegelWich = true;
            this._archZiegelFern(entry);
            entry._ziegelWich = false;
            return true;
        }
        if (vorab) {
            this._weltPlatzWarten(true);
            return false;
        }
        this._weltPlatzWarten();
        return false;
    }
    // Der Pixel-Horizont eines Baus (m): die Ansicht seines Satzes, sonst die seines Typs; Infinity, solange keine bekannt ist
    // (der erste Satz des Typs misst sie). `bild`: der Horizont des Hauses selbst, ohne die Kappe der Masse (`_archUnterPixel`).
    _archSatzHorizont(entry, bild) {
        const wm = this.state.weltMarch;
        const A = entry._satzA > 0 ? entry._satzA : wm ? wm.ansichtTyp.get(entry.type) : 0;
        const h = A > 0 ? this._satzHorizont(A) : Infinity;
        // das Haus einer Stadt trägt jenseits des Nah-Rings seine Masse (`_stadtMasseRegt`): sein Satz endet dort
        return entry._masse === true && !bild ? Math.min(h, this._randSchirm("stadt")) : h;
    }
    // DER BAU JENSEITS DER MESH-ZONE FRAGT SEINEN PIXEL-HORIZONT (der Gang der Bauten, `tickArchitectureCulling`): → die Meter,
    // die er bis dorthin schläft (> 0: er trägt keinen Satz — ein gehaltener fiel hinter dem Totband `satzBand`), 0: er trägt
    // seinen Satz wie bisher. Ein Karten-Ding hat keinen Satz und fragt nicht.
    _archSatzFern(entry, d) {
        const h = this._archSatzHorizont(entry);
        if (h === Infinity) return 0;
        if (!entry._ziegelSlot) return d > h ? d - h : 0;
        if (d <= h * (1 + AnazhRealm.WELT_MARCH.satzBand)) return 0;
        this._archZiegelWeicht(entry);
        this.state.weltMarch.horizont++;
        return d - h;
    }
    // Steht der Bau (ohne Mesh, ohne Satz) jenseits seines Pixel-Horizonts — vom Auge der Stufen gemessen? Dort wählt seine Kette
    // kein Bild; der Leser `_archImBild` (die Abnahme des Blicks) zählt ihn nicht als fehlend.
    // Das Karten-Ding fragt SEINEN Horizont (`_archKartenHorizont`): jenseits liegt das gesetzte unter dem Pixel, den Wurf des Felds
    // trägt das Dach des Walds.
    // DAS HAUS MIT MASSE FRAGT SEINEN EIGENEN HORIZONT (w28-orte-horizont): jenseits `nahM` endet nur sein SATZ — sein Bild ist dort die
    // Masse; steht sie nicht, fehlt es. Bis hier hieß es dort „unter dem Pixel“: am Auge 400/190/20 drei Häuser in 469–525 m ohne Bild.
    _archUnterPixel(entry) {
        if (!entry || !entry.position || entry._ziegelSlot) return false;
        const h = this._archKartenPreset(entry) ? this._archKartenHorizont(entry) : this._archSatzHorizont(entry, true);
        const auge = h === Infinity ? null : this._lodAuge();
        return !!auge && Math.hypot(entry.position.x - auge.x, entry.position.z - auge.z) > h;
    }
    // Der Rest bis zum Rand, an dem ein gehaltener Satz fällt (m; der Schlaf eines Baus, dessen Satz steht, endet auch dort).
    _archSatzRand(entry, d) {
        const h = this._archSatzHorizont(entry);
        return h === Infinity ? Infinity : h * (1 + AnazhRealm.WELT_MARCH.satzBand) - d;
    }
    // DAS WURF-RECHT EINES GELIEFERTEN TEILS (der Leser der Welt: `_foundryBuildMesh`): das EINE Gesetz steht im Licht-Baustein
    // (welt-licht.js `teilWirft` — Fell-Schale, Lichtquelle und durchsichtiger Stoff werfen nie); die Bühne jedes Studios wirft
    // nach demselben (`stoffRecht` in jedem Bild, `buehneZeichnet`). r184 zöge einen doppelseitig-durchsichtigen Werfer im
    // Schattenpass zweimal (der Schatten-Stoff trägt kein forceSinglePass) — gemessen am GT k0 9 -> 7 Befehle, am Brunnen 2 -> 1.
    static _teilWirft(m) {
        return __weltLicht.teilWirft(m);
    }
    // DIE KOSTEN-REGEL DES WURFS (1110-9, docs/studio-vertrag.md N5): geworfen wird von der billigeren Stufe — wirft eine
    // gezeigte Stufe über ihre NUR-WURF-Stufe, nimmt der Wirt deren Zwilling nur, wo er WENIGER Dreiecke in die Kaskaden
    // trägt als die werfenden Teile der Stufe selbst; sonst wirft die Stufe selbst. `eigen` und `zwilling` = Dreiecke der
    // werfenden Teile (`_teilWirft`). Gemessen am Regler-Rand: kathedrale orders=9 trägt eine Stufe 3 von 20 308 gegen eine
    // werfende L0 von 16 652 — der Zwilling wäre dort teurer als das, was er ersetzt (gate:regler-wirkt WURF).
    static _wurfVonBilligerer(eigen, zwilling) {
        return zwilling < eigen ? "zwilling" : "selbst";
    }
    // Die Kosten einer Foundry-Antwort (die Kosten-Leiste der Werkstatt): Dreiecke, Stoffe (je Material-Datensatz), Teile und
    // Werfer (`_teilWirft`) — gezählt an den Teilen mit Gestalt, nie an einem Pseudo-Eintrag.
    static _foundryKosten(meshes) {
        const teile = (meshes || []).filter((m) => m && m.position && m.position.array);
        const stoffe = new Set(teile.map((m) => m.kind + "|" + JSON.stringify(m.mat || null)));
        let tris = 0;
        for (const m of teile) tris += Math.floor((m.index ? m.index.length : m.position.array.length / 3) / 3);
        const werfer = teile.filter((m) => AnazhRealm._teilWirft(m)).length;
        // `frei`: der Stein außer der Zeile (E8.1), gezählt am Ausgang vor der Faltung (phyto budgetFrei) — die Leiste urteilt ohne ihn
        return { tris, stoffe: stoffe.size, meshes: teile.length, werfer, frei: (meshes && meshes.frei) || 0 };
    }
    // Die Dreiecke einer Geometrie (indiziert oder nicht).
    static _geomDreiecke(g) {
        if (!g || !g.attributes || !g.attributes.position) return 0;
        return Math.floor((g.index ? g.index.count : g.attributes.position.count) / 3);
    }
    // ===== DIE FASSUNG JE BUCH (huelle 6.12., Koordinator „Regel statt Fall“) =====
    // Jedes Abgeleitete trägt die Fassung des Buchs, aus dem es kam; ein Stempel, der nicht mehr gilt, heißt „alt“ — es wird am Ort neu
    // bestellt, und das Alte bleibt stehen, bis das Neue ankommt (nie leer, nie ein Loch). Die EINE Naht ist `kernTausch`: er setzt die
    // neue Fassung, sobald die Fäden das neue Buch tragen, ruft `erneuere` jedes Abgeleiteten, das das Buch liest — VOR den Lesern
    // (`_kernWerkeNeu`, `produkte`, `plaene`) — und schreibt die Zahl „abgeleitet alt n · neu n · offen n“ in seine Antwort.
    // Band: salsa (Revision je Eingabe, ein Abgeleitetes ist gültig, solange seine Eingaben dieselbe Revision tragen), Bazel (der
    // Schlüssel trägt den Inhalts-Hash seiner Eingaben), React (die alte Ansicht bleibt, bis die neue fertig ist — Suspense/Transition).
    //   AnazhRealm.fassung(buch)            "boot" vor dem ersten Tausch, danach der Inhalts-Hash der neuen Texte
    //   AnazhRealm.fassungStempel(...b)     "buch@fassung" je Buch, sortiert, mit "+" verbunden — beim BESTELLEN genommen
    //   AnazhRealm.fassungGilt(st)          jedes Teil trägt die Fassung von jetzt (ohne Stempel: gilt)
    //   this._abgeleitetMelden(name, { buecher, zaehle: () => ({ alt, neu, offen }), erneuere: (buch) => n })
    //                                        einmal je Wirt, überlebt den Wechsel der Welt (`_wirtSammler`)
    //   this._fassungBestellung(name, schluessel, st, zusage)
    //                                        die Antwort oder null: null, wenn der Stempel beim Ankommen nicht mehr gilt oder die
    //                                        Frist (FASSUNG_FRIST_MS) verstreicht — der Leser bestellt dann unter dem neuen Schlüssel
    static FASSUNG_FRIST_MS = 60000;
    static _fassungTafel() {
        return AnazhRealm.__fassungen || (AnazhRealm.__fassungen = new Map());
    }
    static fassung(buch) {
        return AnazhRealm._fassungTafel().get(String(buch)) || "boot";
    }
    static fassungStempel(...buecher) {
        const B = [...new Set(buecher.flat().filter(Boolean).map(String))].sort();
        return B.map((b) => b + "@" + AnazhRealm.fassung(b)).join("+");
    }
    static fassungGilt(st) {
        if (!st) return true;
        return String(st)
            .split("+")
            .every((t) => {
                const i = t.lastIndexOf("@");
                return i > 0 && AnazhRealm.fassung(t.slice(0, i)) === t.slice(i + 1);
            });
    }
    // der Inhalts-Hash der Texte eines Buchs (FNV-1a 32, je Text getrennt): gleiche Texte, gleiche Fassung
    static _fassungHash(texte) {
        let h = 0x811c9dc5;
        for (const t of texte) {
            const s = String(t);
            for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
            h = Math.imul(h ^ 0x1f, 0x01000193);
        }
        return (h >>> 0).toString(16).padStart(8, "0");
    }
    _abgeleitetMelden(name, eintrag) {
        this._wirtSammler("_abgeleitete", () => new Map()).set(name, eintrag);
        return eintrag;
    }
    _fassungBestellung(name, schluessel, st, zusage) {
        const frist = AnazhRealm.FASSUNG_FRIST_MS;
        let uhr = null;
        const ab = new Promise((ok) => {
            uhr = setTimeout(() => {
                this.log(
                    `FASSUNG ${name}: ${schluessel} ohne Antwort nach ${frist / 1000} s — der Leser bestellt neu`,
                    "WARN"
                );
                ok(null);
            }, frist);
        });
        const an = Promise.resolve(zusage).then((w) => (AnazhRealm.fassungGilt(st) ? w : null));
        return Promise.race([an, ab]).finally(() => clearTimeout(uhr));
    }
    // die Zahl der Abgeleiteten eines Buchs (ohne Buch: alle): „abgeleitet alt n · neu n · offen n (name alt n · neu n · offen n, …)“
    _fassungZahl(buch = null) {
        const M = this._abgeleitete;
        const sum = { alt: 0, neu: 0, offen: 0 };
        const je = [];
        if (M)
            for (const [name, e] of M) {
                if (!e || (buch != null && !(e.buecher || []).includes(buch))) continue;
                let z = null;
                try {
                    z = typeof e.zaehle === "function" ? e.zaehle() : null;
                } catch (err) {
                    this._bruchMelden(`FASSUNG ${name}: zaehle wirft — ${(err && err.message) || err}`);
                }
                if (!z) continue;
                for (const k of ["alt", "neu", "offen"]) sum[k] += z[k] | 0;
                je.push(`${name} alt ${z.alt | 0} · neu ${z.neu | 0} · offen ${z.offen | 0}`);
            }
        return `abgeleitet alt ${sum.alt} · neu ${sum.neu} · offen ${sum.offen}${je.length ? ` (${je.join(", ")})` : ""}`;
    }
    // DIE NAHT (`kernTausch`): die neue Fassung steht, jedes Abgeleitete des Buchs bestellt am Ort neu — es leert nie
    _fassungTausch(buch, texte) {
        AnazhRealm._fassungTafel().set(String(buch), AnazhRealm._fassungHash(texte));
        const M = this._abgeleitete;
        if (M)
            for (const [name, e] of M) {
                if (!e || !(e.buecher || []).includes(buch) || typeof e.erneuere !== "function") continue;
                try {
                    e.erneuere(buch);
                } catch (err) {
                    this._bruchMelden(`FASSUNG ${name}: erneuere wirft — ${(err && err.message) || err}`);
                }
            }
        return this._fassungZahl(buch);
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_studio_bruecke]);

// ===== ATLAS · Studio/bruecke — Außen-Konstanten =====
// DAS BUCH DES KERNS (takt 15): die Klasse selbst — es tauscht als Zone (`_kernZone`), nur Konstruktor, Naht und Boot laden
AnazhRealm.KERN_BUCH = "stamm/dirigent-kern.js";
// DIE WURZEL DER WELT (rein, speichern1 9.12.; `stammTausch`): die Adresse, unter der die Seite das Buch des Kerns lud, ohne den Pfad des
// Buchs — die Seite der Welt, eine Studio-Seite mit `<base>` und eine ohne (ihre Bühne lädt den Stamm von der Wurzel) nennen dieselbe.
// `srcs` die Adressen der Skripte, `kern` der Pfad des Kerns ab der Wurzel → href | null
AnazhRealm.stammWurzel = (srcs, kern) => {
    for (const s of srcs || []) {
        let u = null;
        try {
            u = new URL(String(s || ""));
        } catch {
            /* kein Skript mit Adresse */
        }
        if (u && u.pathname.endsWith("/" + kern)) return u.origin + u.pathname.slice(0, -kern.length);
    }
    return null;
};
// DER NERV DES PFADS (rein, O(Skripte), speichern1 9.12.; die Ratsche der Klasse „ein Stamm-Buch der Seite erreicht der Tausch nicht“):
// an der Stelle, wo `stammTausch` „kein tauschbares Buch der Seite“ SETZT — trägt die Seite ein Skript, dessen Pfad auf `/<datei>`
// endet, unter einer anderen Wurzel als `basis`, sucht der Tausch am falschen Ort (der Fall der Radeon 9.12.: die Basis des Dokuments
// statt der Wurzel des Kerns). Schwelle 0 solche Absagen (Vite HMR: ein Modul, das die Seite trägt, erreicht sein Update immer)
// → null | die Zeile des Bruchs
AnazhRealm.stammPfadBruch = (srcs, datei, basis) => {
    const soll = (() => {
        try {
            return new URL(String(datei), basis).pathname;
        } catch {
            return null;
        }
    })();
    for (const s of srcs || []) {
        let p = null;
        try {
            p = new URL(String(s || "")).pathname;
        } catch {
            /* kein Skript mit Adresse */
        }
        if (p && p !== soll && p.endsWith("/" + datei))
            return `NERV stammPfad: ${datei} lädt die Seite unter ${p}, der Tausch sucht es unter ${soll} — Täter: die Wurzel des Tauschs (stamm/studio-bruecke.js stammTausch, stammWurzel)`; // prettier-ignore
    }
    return null;
};
// WAS GIESST (die EINE Regel, `_bauerWarum` und `gestaltGleich` lesen sie): ein Netz, eine Geometrie, ein Stoff, eine Textur, ein
// Attribut (`new THREE.…`) oder ein Knoten aus TSL, wie der Stamm ihn schreibt (`T.vec3(`, `_T.mix(`, `TSL.positionWorld`)
AnazhRealm.BAUT =
    /\bnew THREE\.\w*(?:Mesh|Geometry|Material|Texture|Attribute|Points|Line|Sprite)\b|\bTHREE\.TSL\b|\.nodeObject\(|\b(?:_?T[a-z]?|TSL)\.(?:(?:vec[234]|float|int|uint|bool|mix|Fn|If|select|step|smoothstep|texture|uniform|attribute|fract)\(|(?:positionWorld|positionLocal|normalWorld\w*|cameraPosition)\b)/; // prettier-ignore
// EIN TAUSCH TAUSCHT DIE FUNKTION, NICHT DIE INSTANZEN (rein, umbau1 9.12., Schlange A3): eine Gestalt im Gedächtnis (die Vorlagen des
// Ofens, die Leiber, die sie tragen) ist eine Funktion ihrer GIESSER — sie bleibt, solange der Code jeder Methode, die ihre Wurzeln
// (`wurzeln`) rufen oder nennen, bis hinab gleich ist; jede andere Methode (der Gang, der Nerv, der Takt) liest der Leib beim nächsten
// Schritt in ihrer neuen Fassung. Bis hier goss der Register-Faden bei JEDEM Tausch von koerper-leib.js alle Leiber der Welt neu (Leute,
// Spieler, Tiere: FADEN-UMGANGEN `_tierSatzFuer`, spieler1 Akt 3427) und die Seite des Körper-Studios ihren Leib (8 599 ms an `_gaitTick`).
// DIE HÜLLE: jede Wurzel und jedes Glied, das sie ruft; weiter hinab steigt sie nur durch ein Glied, das selbst GIESST (`BAUT`: Netz,
// Geometrie, Stoff, Textur, Knoten) — ein Glied, das nur rechnet, ist ein Gehilfe des Gusses, seine Rufe sind es nicht mehr. Eine Hülle
// über JEDEN Ruf trug am Buch 4 462 Glieder bis zum Gang (der Ruf-Graph der Klasse ist zusammenhängend, gemessen 9.12.).
// Quelle: Erlang/OTP 2024, Compilation and Code Loading (erlang.org/doc/system/code_loading) — höchstens 2 Fassungen eines Moduls, ein Prozess wechselt beim nächsten voll qualifizierten Ruf, sein Zustand bleibt (0 Neubau)
// `alt`, `neu`: Name → Text der Methode | null (die Fassung vor und nach dem Tausch), `wurzeln`: die Namen der Gießer
// → { gleich, anders: [die geänderten Glieder der Hülle], glieder: Zahl der Glieder der Hülle, weg: Wurzel → erstes geändertes }
AnazhRealm.gestaltGleich = (alt, neu, wurzeln) => {
    const ruft = /\b(?:this|AnazhRealm|A)\.(\w+)\b/g;
    const wurzel = new Set(wurzeln || []);
    const [von, offen, anders] = [new Map(), [...wurzel].map((w) => [w, null]), []];
    while (offen.length) {
        const [k, vor] = offen.pop();
        if (von.has(k)) continue;
        const [a, n] = [alt(k), neu(k)];
        if (a == null && n == null) continue;
        von.set(k, vor);
        if (a !== n && (a == null || n == null || AnazhRealm._codeKern(a) !== AnazhRealm._codeKern(n))) anders.push(k);
        if (!wurzel.has(k) && ![a, n].some((t) => t && AnazhRealm.BAUT.test(t))) continue; // ein Gehilfe: seine Rufe gießen nicht
        for (const t of a === n ? [n] : [a, n])
            if (t) for (const m of String(t).matchAll(ruft)) if (!von.has(m[1])) offen.push([m[1], k]);
    }
    // der Weg von einer Wurzel zum ersten geänderten Glied (wer die Hülle bis zu ihm trägt — der Name in jedem Urteil „neu“)
    const weg = [];
    for (let k = anders[0]; k != null && weg.length < 40; k = von.get(k)) weg.unshift(k);
    return { gleich: !anders.length, anders, glieder: von.size, weg };
};
// DIE GIESSER EINES REGISTERS (rein): jede Methode, die das Feld `register` füllt (`this.R = …`, `AnazhRealm.R || (AnazhRealm.R = new
// Map())` — Leeren mit null/undefined/false ist kein Füllen), und jede, die einen dieser Schreiber ruft: sie reicht ihm den Guss
// (`_ofenVorlage(key, eigen, giessen)`). DIE GRENZE: was ein Rufer weiter oben als Eingang rechnet (die Dials), trägt der Schlüssel
// des Gedächtnisses — ein neuer Eingang gießt unter neuem Schlüssel, nie über dem alten. `code`: Map Name → Code der Methode
AnazhRealm.gestaltWurzeln = (code, register) => {
    const schreibt = new RegExp(
        `\\b(?:this|AnazhRealm)\\.${register}\\s*(?:\\|\\||\\?\\?)?=(?!=)(?!\\s*(?:null|undefined|false)\\b)`
    );
    const schreiber = [...code].filter(([, q]) => schreibt.test(q)).map(([k]) => k.replace(/^AnazhRealm\./, ""));
    if (!schreiber.length) return [];
    // der Guss, den ein Rufer reicht, steht in den ARGUMENTEN seines Rufs (`this._ofenVorlage(key, eigen, () => this._giess(d))`):
    // nur ihre Namen sind Gießer, nie der Rest des Rufers (er ist ein Dirigent der Welt, seine Hülle wäre die ganze Klasse)
    const ruf = new RegExp(`\\.(?:${schreiber.join("|")})\\(`, "g");
    const namen = /\b(?:this|AnazhRealm|A)\.(\w+)\b/g;
    const gereicht = new Set();
    for (const [, q] of code)
        for (const m of q.matchAll(ruf)) {
            let [i, tiefe] = [m.index + m[0].length, 1];
            while (i < q.length && tiefe > 0) tiefe += q[i] === "(" ? 1 : q[i] === ")" ? -1 : 0, i++; // prettier-ignore
            for (const n of q.slice(m.index + m[0].length, i).matchAll(namen)) gereicht.add(n[1]);
        }
    return [...new Set([...schreiber, ...gereicht])];
};
// die Texte der Methoden der Klasse, wie sie jetzt stehen (Name → Text; die statischen unter `AnazhRealm.<name>`) — roh, ohne `_codeKern`:
// die Suche der Gießer liest nur, wer ein Feld füllt oder einen Schreiber ruft (ein Kommentar macht die Hülle nur weiter, nie enger)
AnazhRealm._stammTexte = () => {
    const m = new Map();
    for (const [ort, vor] of [
        [AnazhRealm.prototype, ""],
        [AnazhRealm, "AnazhRealm."],
    ])
        for (const k of Object.getOwnPropertyNames(ort)) {
            const d = Object.getOwnPropertyDescriptor(ort, k);
            if (k !== "constructor" && d && typeof d.value === "function") m.set(vor + k, String(d.value));
        }
    return m;
};
// DER NERV DER KLASSE (rein, O(1); die Ratsche „ein Tausch baut alle Leiber neu“): an der Stelle, wo `stammTausch` seine Fäden laufen
// ließ — hat der Tausch KEINEN Gießer geändert (`gestaltAnders` 0: kein geänderter Bauer, kein Register mit anderer Gestalt) und
// trotzdem etwas neu gebaut (`neuGebaut` Fäden, Neubauten, Ankunft), baute er Instanzen statt die Funktion zu tauschen. Schwelle 0
// (Erlang/OTP: der Wechsel der Fassung baut keinen Prozess neu) → null | die Zeile des Bruchs
AnazhRealm.tauschBautNeuBruch = (datei, gestaltAnders, neuGebaut, was) =>
    gestaltAnders === 0 && neuGebaut > 0
        ? `NERV TAUSCH BAUT NEU: ${datei} änderte keinen Gießer und baute ${neuGebaut} neu (${was || "?"}) — Täter: der Faden ohne Gestalt-Urteil (stamm/studio-bruecke.js stammTausch, gestaltGleich)`
        : null;
// DER NERV DES LANGEN BILDS IM TAUSCH (rein, platz7 10.12., Schlange A16; die Ratsche „ein Tausch hält die Welt an“): jede lange Aufgabe
// der Seite während der Kette (`lang`: [{ start, dauer }], `_tauschLangeAufgaben`) wird den Schritten (`zeit`: [{ s, t }], `schritt`)
// zugeteilt, über deren Spanne sie lag — über dem Band steht der Schritt, der das Bild hielt, beim Namen und mit ms. Quelle: web.dev
// RAIL (Google 2020) und W3C Long Tasks API — eine Aufgabe über 50 ms hält Eingabe und Bild → null | die Zeile des Bruchs
AnazhRealm.TAUSCH_BILD_MS = 50;
// ab dieser Länge (Zeichen) merkt `_codeKern` seinen Text: darunter kostet der Lauf weniger als das Nachschlagen (eine Funktion)
AnazhRealm.CODE_KERN_MERK = 65536;
AnazhRealm.TAUSCH_BILD_NACH = 3000;
// (A134) `bis`: der Beginn der NÄCHSTEN Kette der Reihe — was danach anfängt, gehört ihr, nie diesem Buch (Meister-Welt 15.12. 01:13,
// Akt 7485: der Zug gelaende-core + stamm/siedlung-wege.js nannte gelaende mit 1579 ms „nach“, die Aufgabe war das `onload` des
// Blobs der Wege, ihr Stamm-Tausch hatte keinen Nerv). Band: W3C Long Tasks / LoAF — eine Aufgabe zählt dem, der sie anstieß
AnazhRealm.tauschBildLang = (datei, lang, zeit, bis = Infinity) => {
    let w = null;
    for (const a of lang || [])
        if (a.start < bis && a.dauer > AnazhRealm.TAUSCH_BILD_MS && (!w || a.dauer > w.dauer)) w = a;
    if (!w || !zeit || !zeit.length) return null;
    const ende = w.start + w.dauer;
    const je = w.start < zeit[0].t ? [`davor ${Math.round(Math.min(zeit[0].t, ende) - w.start)}`] : [];
    for (let i = 0; i < zeit.length; i++) {
        const bis = Math.min(i + 1 < zeit.length ? zeit[i + 1].t : ende, ende);
        const von = Math.max(zeit[i].t, w.start);
        if (bis - von >= 1) je.push(`${zeit[i].s} ${Math.round(bis - von)}`);
    }
    return `NERV TAUSCH-BILD LANG: ${datei} hielt das Bild ${Math.round(w.dauer)} ms (Band ${AnazhRealm.TAUSCH_BILD_MS} ms, RAIL) — Schritte ${je.join(" · ")} ms${w.wer ? ` · im Bild ${w.wer}` : ""} · Täter: ${/\.js$/.test(datei) ? `der Tausch von ${datei} (stamm/studio-bruecke.js stammTausch)` : "stamm/studio-bruecke.js kernTausch"}`; // prettier-ignore
};
// die langen Aufgaben der Seite (passiv: EIN Beobachter je Seite, ein Ring der letzten 128; kein Takt): `nimm()` gibt die seit dem Ruf
AnazhRealm._tauschLangeAufgaben = () => {
    let R = AnazhRealm.__langeAufgaben;
    const PO = globalThis.PerformanceObserver;
    if (!R && typeof PO === "function" && (PO.supportedEntryTypes || []).includes("longtask")) {
        R = AnazhRealm.__langeAufgaben = [];
        const auf = (l) => {
            for (const e of l) R.push({ start: e.startTime, dauer: e.duration });
            if (R.length > 128) R.splice(0, R.length - 128);
        };
        (AnazhRealm.__langeBeob = new PO((l) => auf(l.getEntries()))).observe({ type: "longtask" });
        R.auf = auf;
    }
    {
        // WER HIELT DAS BILD (W3C Long Animation Frames, Chrome 123): die Skripte eines langen Bilds mit Datei, Funktion und Rufer —
        // der Nerv nennt beim „nach“ den Täter statt nur den Schritt; ohne Skript hielt es der Browser, der Sammler oder ein CDP-Ruf
        if (R && !R.loafBeob && (PO.supportedEntryTypes || []).includes("long-animation-frame")) {
            const S = (R.skripte = []);
            const name = (s) => `${String(s.sourceURL || "").split(/[/?#]/).filter(Boolean).pop() || "?"}:${s.sourceFunctionName || "?"} (${s.invoker || s.invokerType || "?"})`; // prettier-ignore
            const lies = (l) => {
                for (const e of l) for (const s of e.scripts || []) if (s.duration >= 5) S.push({ start: s.startTime, dauer: s.duration, wer: name(s) }); // prettier-ignore
                if (S.length > 256) S.splice(0, S.length - 256);
            };
            (R.loafBeob = new PO((l) => lies(l.getEntries()))).observe({ type: "long-animation-frame" });
            R.lies = lies;
        }
    }
    const ab = performance.now();
    // die Skripte, die in der Aufgabe liefen — das längste nennt den Täter
    const wer = (a) => {
        if (!R.skripte) return undefined;
        let b = null;
        for (const s of R.skripte) if (s.start >= a.start - 1 && s.start < a.start + a.dauer && (!b || s.dauer > b.dauer)) b = s; // prettier-ignore
        return b ? `${b.wer} ${Math.round(b.dauer)} ms` : "ohne Skript der Seite (Browser, Sammler oder ein CDP-Ruf)";
    };
    // `takeRecords`: was im Puffer wartet, zählt, bevor der Beobachter es bekommt
    const nimm = () => {
        if (!R) return [];
        if (AnazhRealm.__langeBeob) R.auf(AnazhRealm.__langeBeob.takeRecords());
        if (R.loafBeob) R.lies(R.loafBeob.takeRecords());
        return R.filter((a) => a.start + a.dauer >= ab).map((a) => ({ ...a, wer: wer(a) }));
    };
    return { nimm };
};
// der Selbsttest des Nervs (rein): provoziert feuert er und nennt den Schritt, ohne Bruch schweigt er
AnazhRealm._tauschBildSelbsttest = () => {
    const f = [];
    const z = [
        { s: "lesen", t: 0 },
        { s: "gießer", t: 100 },
        { s: "ende", t: 400 },
    ];
    const n = AnazhRealm.tauschBildLang("x", [{ start: 90, dauer: 300 }], z);
    if (!n || !/gießer 290/.test(n))
        f.push("NERV tauschBildLang: eine Aufgabe von 300 ms im Gießer schweigt oder nennt ihn nicht");
    if (AnazhRealm.tauschBildLang("x", [{ start: 90, dauer: 40 }], z)) f.push("NERV tauschBildLang: 40 ms feuern");
    if (
        !/im Bild a\.js:f/.test(
            AnazhRealm.tauschBildLang("x", [{ start: 90, dauer: 300, wer: "a.js:f (x) 280 ms" }], z) || ""
        )
    )
        // prettier-ignore
        f.push("NERV tauschBildLang: das Skript, das das Bild hielt, steht nicht in der Zeile");
    // die Aufgabe der nächsten Kette (Start 500 nach ihrem Beginn 450) gehört ihr: dieses Buch schweigt, ohne Grenze feuerte es
    const naechste = [{ start: 500, dauer: 1579 }];
    if (AnazhRealm.tauschBildLang("x", naechste, z, 450)) f.push("NERV tauschBildLang: die Aufgabe der nächsten Kette zählt dem Buch davor"); // prettier-ignore
    if (!AnazhRealm.tauschBildLang("x", naechste, z)) f.push("NERV tauschBildLang: ohne Grenze schweigt die Aufgabe nach der Kette"); // prettier-ignore
    return f;
};
// DER NERV DES PLANETEN-TAUSCHS (rein, O(1), werkzeug1 B20): ein Tausch von planet-core ruft keine Ankunft und baut den Boden
// höchstens einmal (Mokhov, Mitchell, Peyton Jones 2018: ein Lauf je geänderter Eingabe) — reißt es, nennt er Wert und Täter
AnazhRealm.planetTauschBruch = ({ ankunft, boden }) => {
    if (!ankunft && !(boden > 1)) return null;
    return `NERV PLANET-TAUSCH: Ankunft ${ankunft ? 1 : 0} (Soll 0), Boden-Läufe ${boden | 0} (Soll ≤ 1) · Täter: stamm/studio-bruecke.js _planetNeu`; // prettier-ignore
};
// DER NERV DES PFLANZEN-TAUSCHS (rein, O(1), A16b): ein Tausch von phyto ruft keine Ankunft, und kein Glied seines Lesers hält
// das Bild über dem Band (RAIL, Google 2015: eine Aufgabe ≤ 50 ms) — reißt es, nennt er Wert, Schwelle und Täter
AnazhRealm.pflanzenTauschBruch = ({ ankunft, ms }) => {
    if (!ankunft && !(ms > 50)) return null;
    return `NERV PFLANZEN-TAUSCH: Ankunft ${ankunft ? 1 : 0} (Soll 0), längstes Glied ${Math.round(ms || 0)} ms (Soll ≤ 50) · Täter: stamm/studio-bruecke.js _pflanzenNeu`; // prettier-ignore
};
// DER NERV DES MOOS-TAUSCHS (rein, O(1), A2b): der Leser `_moosNeu` lässt keine alte Gruppe in der Szene (ein Geist des alten
// Gesetzes neben dem neuen), und er hält das Bild nicht über dem Band (RAIL, Google 2015: eine Aufgabe ≤ 50 ms)
AnazhRealm.moosTauschBruch = ({ haengt, ms }) => {
    if (!haengt && !(ms > 50)) return null;
    return `NERV MOOS-TAUSCH: alte Gruppe in der Szene ${haengt ? 1 : 0} (Soll 0), Leser ${Math.round(ms || 0)} ms (Soll ≤ 50) · Täter: stamm/studio-bruecke.js _moosNeu`; // prettier-ignore
};
AnazhRealm._moosTauschSelbsttest = () => {
    const f = [];
    if (!AnazhRealm.moosTauschBruch({ haengt: true, ms: 0 }))
        f.push("NERV moosTauschBruch: eine hängende Gruppe schweigt");
    if (!AnazhRealm.moosTauschBruch({ haengt: false, ms: 120 })) f.push("NERV moosTauschBruch: 120 ms schweigen");
    if (AnazhRealm.moosTauschBruch({ haengt: false, ms: 1 })) f.push("NERV moosTauschBruch: 1 ms feuern");
    return f;
};
AnazhRealm._pflanzenTauschSelbsttest = () => {
    const f = [];
    if (!AnazhRealm.pflanzenTauschBruch({ ankunft: true, ms: 0 }))
        f.push("NERV pflanzenTauschBruch: eine Ankunft schweigt");
    if (!AnazhRealm.pflanzenTauschBruch({ ankunft: false, ms: 5174 }))
        f.push("NERV pflanzenTauschBruch: 5174 ms schweigen");
    if (AnazhRealm.pflanzenTauschBruch({ ankunft: false, ms: 4 })) f.push("NERV pflanzenTauschBruch: 4 ms feuern");
    return f;
};
AnazhRealm._planetTauschSelbsttest = () => {
    const f = [];
    if (!AnazhRealm.planetTauschBruch({ ankunft: true, boden: 0 }))
        f.push("NERV planetTauschBruch: eine Ankunft schweigt");
    if (!AnazhRealm.planetTauschBruch({ ankunft: false, boden: 2 })) f.push("NERV planetTauschBruch: zwei Boden-Läufe schweigen"); // prettier-ignore
    if (AnazhRealm.planetTauschBruch({ ankunft: false, boden: 1 }))
        f.push("NERV planetTauschBruch: ein Boden-Lauf feuert");
    return f;
};
// DER SCHLÜSSEL DER KARTE AUF DER PLATTE (rein, O(Stempel), karte4 9.12., Schlange A9a; DENKWEISE Satz 8): die Bytes einer Karte sind
// eine Funktion der Engine (der Stempel `w`, `start.wirt`: die Module der Import-Karte) und des Gesetzes des Stamms, das sie backt (der
// Rest `…|g<Fassung>`, die Hülle des Bakes, stoff-karte `_karteGesetz`). Ein Stempel mit einer Quelle des Stamms trägt MEHR als seine
// Eingaben — jede Landung irgendeines Buchs leert die Platte (bis karte4: 76 Quellen, 30 von 40 Landungen, 0 von 41 Karten getroffen);
// ein Rest ohne Fassung trägt WENIGER — die Karte eines alten Gesetzes läge still alt. Quelle: Mokhov, Mitchell & Peyton Jones 2018
// (Build Systems à la Carte, minimal: je geänderter Eingabe höchstens 1 Neubau, ohne Änderung 0) → null | die Zeile des Risses
// (`rest` undefined: nur der Stempel — die Geburt des Fadens; `wirt` null: nur der Rest — jede Frage der Platte)
AnazhRealm.karteSchluesselBruch = (wirt, rest) => {
    const stamm = (wirt || []).filter((u) => /\/stamm\//.test(String(u)));
    if (stamm.length)
        return `der Stempel trägt ${stamm.length} Quellen des Stamms (${String(stamm[0]).split("/").pop().split("?")[0]} …) — jede Landung eines Buchs leert die Platte`; // prettier-ignore
    if (rest !== undefined && (typeof rest !== "string" || !/\|g[0-9a-f]{8}$/.test(rest)))
        return `der Rest „${String(rest).slice(0, 60)}“ trägt kein Gesetz des Bakes (|g<Fassung>) — die Karte eines alten Gesetzes läge still alt`; // prettier-ignore
    return null;
};
// der Selbsttest des Nervs (rein; `_karteGedaechtnisSelbsttest` ruft ihn): provoziert feuert er, ohne Bruch schweigt er
AnazhRealm._karteSchluesselSelbsttest = () => {
    const f = [];
    const B = AnazhRealm.karteSchluesselBruch;
    const eng = ["https://x/vendor/three.module.min.js", "https://x/vendor/three.webgpu.min.js"];
    if (!B(["https://x/stamm/stoff-karte.js?v=1", ...eng], "fimp|bc|a1|g1fa3fde9")) f.push("NERV karteSchluesselBruch: ein Stempel mit dem Stamm schweigt"); // prettier-ignore
    if (!B(["https://x/stamm/koerper-leib.js", ...eng])) f.push("NERV karteSchluesselBruch: die Geburt mit dem Stamm im Stempel schweigt"); // prettier-ignore
    if (B(eng)) f.push("NERV karteSchluesselBruch: die Geburt mit der Engine allein feuert");
    if (!B(null, "fimp|bc|a1")) f.push("NERV karteSchluesselBruch: ein Rest ohne Gesetz schweigt");
    if (!B(eng, "fimp|bc|a1|g1fa3fde9|kahl")) f.push("NERV karteSchluesselBruch: ein Gesetz mitten im Rest schweigt");
    if (B(eng, "fimp|bc|a1|kahl|g1fa3fde9") || B(eng, "fimp|bc|a1|g1fa3fde9")) f.push("NERV karteSchluesselBruch: feuert ohne Bruch"); // prettier-ignore
    return f;
};
// DER SCHLÜSSEL EINES GEDÄCHTNISSES JE INSTANZ (rein, umbau2 9.12., Schlange A3; DENKWEISE Satz 8): was eine Instanz hält (die Vorlage, aus
// der sie gegossen steht, die Zahlen ihres Leibs), ist das Gedächtnis einer Funktion — sein Schlüssel trägt JEDE Eingabe: die Werte der
// Instanz (`instanz`, ein schlichtes Objekt — Zahlen, Texte, Listen, Objekte; Funktionen zählen nicht) UND die Fassung jedes Glieds, das
// den Wert ableitet (`glieder`: [[Name, Fassung]], `gliedFassung`). Ein Tausch trifft genau die Schlüssel, deren Glied er ändert; ein
// anderer Schlüssel heißt: neu ableiten (die Zahlen) oder neu gießen (die Gestalt) — nie still das Alte. Quelle: salsa (rust-analyzer,
// Matsakis 2018) — jede Abfrage merkt die Revision ihrer Eingaben, eine neue Revision einer gelesenen Eingabe macht genau sie ungültig
AnazhRealm.ableitungsSchluessel = (instanz, glieder) => {
    const kanon = (v) =>
        v == null
            ? "null"
            : typeof v === "number"
              ? String(Number.isFinite(v) ? +v.toPrecision(12) : v)
              : typeof v !== "object"
                ? JSON.stringify(v)
                : Array.isArray(v) || ArrayBuffer.isView(v)
                  ? `[${Array.from(v, kanon).join(",")}]`
                  : `{${Object.keys(v).sort().filter((k) => typeof v[k] !== "function").map((k) => `${JSON.stringify(k)}:${kanon(v[k])}`).join(",")}}`; // prettier-ignore
    const g = [...(glieder || [])].map(([n, f]) => `${n}@${f}`).sort();
    return AnazhRealm._fassungHash([kanon(instanz), g.join("+")]);
};
// DIE FASSUNG EINES GLIEDS (umbau2): jedes Glied eines Buchs trägt seine Zahl — `kernTausch` hebt sie für jedes, das die Änderung erreicht
// (`urteil.betroffen`: geändert oder liest ein geändertes); ein Urteil ohne Liste (der alte Text unbekannt) hebt die Epoche des ganzen
// Buchs. `gliedFassungTausch` gibt die Fassung VOR dem Tausch als Funktion zurück (der Schlüssel, unter dem die Instanz abgeleitet war)
AnazhRealm.gliedFassung = (buch, name) => {
    const B = AnazhRealm.__gliedFassungen && AnazhRealm.__gliedFassungen.get(String(buch));
    return B ? `${B.epoche}.${B.je.get(name) | 0}` : "0.0";
};
AnazhRealm.gliedFassungTausch = (buch, betroffen) => {
    const T = AnazhRealm.__gliedFassungen || (AnazhRealm.__gliedFassungen = new Map());
    if (!T.has(String(buch))) T.set(String(buch), { epoche: 0, je: new Map(), zug: 0 });
    const B = T.get(String(buch));
    const vor = { epoche: B.epoche, je: new Map(B.je) };
    if (!Array.isArray(betroffen)) B.epoche++;
    else for (const k of betroffen) B.je.set(k, (B.je.get(k) | 0) + 1);
    if (!Array.isArray(betroffen) || betroffen.length) B.zug = (B.zug | 0) + 1;
    return (name) => `${vor.epoche}.${vor.je.get(name) | 0}`;
};
// DER STAND DER GLIEDER EINES BUCHS (platz5 9.12.): steigt mit jedem Tausch, der ein Glied des Buchs erreicht (ein Kommentar nie) — der Schlüssel
// eines Gedächtnisses, das aus dem GANZEN Gesetz des Buchs rechnet (der Satz der Fernen backt seine Posen am Gang-Gesetz, kreatur-leben
// `_tierSatzFuer`); O(1), „0“ vor dem ersten Tausch
AnazhRealm.gliedStand = (buch) => {
    const B = AnazhRealm.__gliedFassungen && AnazhRealm.__gliedFassungen.get(String(buch));
    return B ? String(B.zug | 0) : "0";
};
// DIE FASSUNG DER GIESSER EINES BUCHS (rein, platz5 9.12., FUND 1b61c52e9f; DENKWEISE Satz 8): der Schlüssel einer Vorlage des Ofens trägt
// genau die Eingaben ihres Gusses — die Fassung jedes Gießer-Glieds (`giesser.glieder`, `_kernGiesser`) und die Epoche des Buchs (`*`) —,
// nie die Fassung des ganzen Buchs: ein Tausch des Gangs lässt jede Vorlage unter ihrem Schlüssel, jedes stehende Tier findet die seine, und
// der Satz der Fernen backt am Back-Leib aus ihr (bis hier fand nach jedem Tausch von tetrapoda-core kein Tier seine Vorlage: der Back-Leib
// goss ohne sie im Haupt-Faden, FADEN-UMGANGEN `_tierSatzFuer`). „boot“, solange kein Gießer-Glied stieg (der Schlüssel byte-gleich mit dem
// Boot). Quelle: Bazel Remote Caching (bazel.build/remote/cache-remote, 2024) — identische Eingaben, identischer Aktions-Schlüssel; ein
// unhermetischer Eingang macht die Treffer 0 % → "boot" | Hash
AnazhRealm.giesserFassung = (buch, giesser) => {
    const g = [["*", AnazhRealm.gliedFassung(buch, "*")], ...AnazhRealm.giesserFassungen(buch, giesser, false)];
    return g.every(([, f]) => f === "0.0") ? "boot" : AnazhRealm.ableitungsSchluessel({}, g);
};
// DER NERV DES OFEN-SCHLÜSSELS (rein, platz5 9.12.; am Ort, wo `kernTausch` die Fassung der Gießer setzt): die Vorlagen eines Buchs fallen
// (`fallen` > 0: Anfänge im Ofen, `_kernTauschOfen`) genau dann, wenn der Schlüssel ihres Gusses steigt (`vor` → `nach`). Fallen sie unter
// demselben Schlüssel, läge eine Antwort des alten Gesetzes unter dem neuen; steigt er, ohne dass eine fällt, findet kein stehendes Tier seine
// Vorlage (der Back-Leib des Satzes gösse ohne sie). Schwelle 0 (Bazel: ein Schlüssel ist eine Funktion seiner Eingaben) → null | die Zeile
AnazhRealm.ofenSchluesselBruch = (buch, fallen, vor, nach) =>
    (fallen > 0) === (vor !== nach)
        ? null
        : `NERV OFEN-SCHLÜSSEL: ${buch} ${fallen > 0 ? `ließ ${fallen} Anfänge des Ofens fallen, der Schlüssel der Vorlagen blieb ${vor} — ein Guss des alten Gesetzes läge unter dem neuen` : `ließ keine Vorlage fallen, der Schlüssel sprang ${vor} → ${nach} — kein stehendes Tier findet seine Vorlage`} · Täter: stamm/studio-bruecke.js giesserFassung`; // prettier-ignore
// DIE GLIEDER EINES BUCHS, AUS DENEN EIN GIESSER GIESST (rein, umbau2): die Hülle der Wurzeln (`wurzeln`; `text(k)` der Code eines Glieds
// oder null) — jede Wurzel und jedes Glied, das sie ruft, weiter hinab nur durch ein Glied, das selbst GIESST (`BAUT`, wie `gestaltGleich`),
// oder durch jedes (`voll`: der Ofen der Wurzel, dessen Funktionen Daten statt Netze gießen) — und darin jeder Name, den das Buch
// exportiert (`exporte`: Export → Glieder seines Ausdrucks, `leibGriff: _griff`). Ein Name zu viel heißt einmal zu oft gegossen, ein Name
// zu wenig hieße still alt: gezählt wird jeder Bezeichner, auch hinter einem Punkt (`kern.leibBauAuf`). → { glieder, huelle }
AnazhRealm.giesserGlieder = (text, wurzeln, exporte, voll = false) => {
    const wurzel = new Set(wurzeln || []);
    const [huelle, offen, glieder, wer] = [new Set(), [...wurzel].map((w) => [w, null]), new Set(), new Map()];
    const namen = /(?<![\w$])[A-Za-z_$][\w$]*/g;
    while (offen.length) {
        const [k, von] = offen.pop();
        if (huelle.has(k)) continue;
        const t = text(k);
        if (t == null) continue;
        huelle.add(k);
        if (von != null) wer.set(k, von);
        const steigt = voll || wurzel.has(k) || AnazhRealm.BAUT.test(t);
        // (ein Name im Kommentar ruft nichts: `// wie bei der Geburt, _bewohnerGeburt` zog die Geburt samt Tempo in die Hülle; Zeichenketten
        // bleiben — ein Name zu viel ist einmal zu oft gegossen)
        const code = String(t).replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, "$1");
        for (const m of code.matchAll(namen)) {
            const n = m[0];
            if (exporte.has(n))
                for (const g of exporte.get(n)) if (!glieder.has(g)) (glieder.add(g), wer.set("@" + g, k));
            if (steigt && n !== k && !huelle.has(n)) offen.push([n, k]);
        }
    }
    // `weg(g)`: der Weg von einer Wurzel bis zum Glied der Hülle, das `g` liest (wer es zum Gießer macht — der Name in jedem Urteil)
    const weg = (g) => {
        const w = [];
        for (let k = wer.get("@" + g); k != null && w.length < 40; k = wer.get(k)) w.unshift(k);
        return w;
    };
    return { glieder: [...glieder].sort(), huelle: huelle.size, weg };
};
// die Exporte eines Buchs (rein): je Zeile seines Rumpfs `name: Ausdruck` oder `name,` → Map Export → [er selbst, die Namen des Ausdrucks];
// `ns` der Namensraum (ohne ihn zählt jede solche Zeile — ein Name zu viel, nie einer zu wenig)
AnazhRealm.exportGlieder = (rumpf, ns) => {
    const aus = new Map();
    for (const z of rumpf || []) {
        const e = /^\s*([A-Za-z_$][\w$]*)\s*(?::\s*(.*?))?,?\s*(?:\/\/.*)?$/.exec(z);
        if (e && (!ns || e[1] in ns)) aus.set(e[1], [...new Set([e[1], ...((e[2] || "").match(/(?<![\w$.])[A-Za-z_$][\w$]*/g) || [])])]); // prettier-ignore
    }
    for (const k of Object.keys(ns || {})) if (!aus.has(k)) aus.set(k, [k]);
    return aus;
};
// DER EINGANG DES GUSSES EINES TIERS (umbau3 9.12., Schlange A3; `_tiereNeu`): was ein Tier hält, steht in genau einer Liste —
// `schluessel`: die Felder, aus denen sein Leib gegossen ist (`spawnCreatureAt` → `_buildCreatureGroup`: die Seele, die Guss-Dials, die
// Stufe des Alters); ein anderer Wert heißt: dieser Leib wird neu gegossen. `memo`: die Gedächtnisse am Leib, die eine Zahl aus dem Buch
// tragen (je Gedächtnis sein Wert und sein Schlüssel) — `_tierAbleitungNeu` lässt sie fallen, der nächste Ruf liest das neue Buch. Alles
// andere ist Geschichte (Ort, Auftrag, Wunde, Bindung, Gedächtnis, Phase des Gangs) und reist. Der Selbsttest (`tausch --regel
// --selbsttest`) liest die Bücher der Tiere: ein Gedächtnis am Leib außerhalb von `memo` hieße ein Tier, das still die alte Zahl trägt.
// Band: Erlang/OTP code loading — höchstens zwei Fassungen je Modul, der Prozess wechselt mit seinem Zustand in die neue (erlang.org)
AnazhRealm.TIER_LEIB_EINGANG = Object.freeze({
    schluessel: Object.freeze(["soul", "gussDials", "_jungStufe"]),
    memo: Object.freeze(["_temperament", "_temperamentKey", "_moveChar", "_moveCharKey", "_auge", "_augeBs", "_raum", "_raumL", "_koerperLaengeM", "_slopeHalbLen"]), // prettier-ignore
});
// die Eingänge des Gusses eines Tiers (rein): `ud` sein userData → das Objekt des Schlüssels (`ableitungsSchluessel`)
AnazhRealm.tierLeibEingang = (ud) =>
    Object.fromEntries(AnazhRealm.TIER_LEIB_EINGANG.schluessel.map((k) => [k, ud && ud[k] != null ? ud[k] : null]));
// DIE GEDÄCHTNISSE AM LEIB OHNE ABLEITUNG (rein; der Nerv des Selbsttests): je Text eines Buchs jede Zeile `if (… ud.X … ud.Y === k) return ud.X`
// — Wert und Schlüssel eines Gedächtnisses am Leib eines Tiers (`ud`/`u`) —, deren Namen `memo` nicht trägt. → [Name]
AnazhRealm.tierMemoOhneAbleitung = (texte, memo) => {
    const fehlt = new Set();
    for (const t of texte || [])
        for (const m of String(t).matchAll(/if \(([^;{}]*?)\) return (?:ud|u)\.(_\w+);/g)) {
            const namen = [...m[1].matchAll(/\b(?:ud|u)\.(_\w+)\b/g)].map((x) => x[1]);
            if (!namen.includes(m[2]) || !/===/.test(m[1])) continue;
            for (const n of namen) if (!memo.includes(n)) fehlt.add(n);
        }
    return [...fehlt].sort();
};
// DIE GRENZE DES RUFS ZUR RUFZEIT (`_rufHalter`, laut in jeder Antwort eines Tauschs mit Ruf): was weder Text noch Linse sieht
// DIE LESER DER GEDÄCHTNISSE DER SEITE (B19, `_seiteGemerkt`): je Gedächtnis unter der Identität eines Kerns der Leser, der ableitet,
// was es gebacken hat — die Boden-Palette sitzt in Chunks, Fern-Ring und Boden-Stoff, `_bodenNeu` baut sie am Ort neu
AnazhRealm.GEMERKT_LESER = Object.freeze({ BODEN_FARBE: "_bodenFarbeNeu" });
AnazhRealm.RUF_GRENZE =
    "Grenze: ein Closure, das den Namensraum selbst über seinen Ruf hinaus fängt, sieht kein Text, die Linse sieht nur Felder";
// Die Wirts-Zeilen der Arten mit Wirts-Verben (synchron vor dem Buch, Lockstep); jede andere Art bringt ihre Zeile im Buch
// (B7) — der Ingest vereint beide hier (`_kindPolicyVereinen`).
AnazhRealm.KIND_POLICY = Object.freeze({
    tree: Object.freeze({ prefix: "baum_", donor: "baum_eiche", grown: true, placeExtra: "forest", impostor: true }),
    // Render-only-Zeile: shrub trägt bewusst kein prefix/donor (Auto-Register überspringt sie
    // fail-closed, keine Wald-Nische) — sie steuert NUR die Impostor-Politik.
    shrub: Object.freeze({ impostor: true }),
    // Fahrzeug-Fernstufe: ein GEPARKTES Fahrzeug wird fern zum 8-Winkel-Billboard (dieselbe Bäckerei wie
    // Baum/Tor; vehicle-core B2 weist L1/L2 dem Wirt zu). Ein GERITTENES erreicht den Impostor nie:
    // `_tickMountedMovement` pinnt entry.position auf den Spieler → die Distanz-Autorität
    // (`_foundryLodForEntry`/`_tickArchitectureLOD`) urteilt ≈ 0 → L0. Crossfade: `_updateFoundryLodBand`.
    vehicle: Object.freeze({
        prefix: "fahrzeug_",
        donor: "fahrzeug_wagen",
        grown: false,
        builtIn: false,
        placeExtra: null,
        impostor: true,
    }),
    // Tor-Domäne (porta-core, kind:"gate"): Platzierung als Rezept-Daten (fx.place mode "site" +
    // siteTag "tor") → placeExtra null. role: "portal" — ein platziertes tor_<rezept> IST ab Geburt ein
    // Welt-Tor (isPortal-Affordance, E-Betreten, Default-Ziel Skelett-Welt; `richte portal …` zielt um).
    // KEINE Karte (K43): das Tor trägt seine Stufen-Kette im Gesetzbuch (porta-core L0 → L1, die Grenzen `ab` im Kern) und
    // jenseits der Nah-Grenze seine Fernform "huelle" — vorher galt es über `impostor: true` als baumartig (Wahrnehmungs-
    // Distanz, Dither-Masken des Baums, die Karte ab 26 m) und zeigte die L0 bis 26 m.
    gate: Object.freeze({
        prefix: "tor_",
        donor: "tor_basis",
        grown: false,
        builtIn: false,
        placeExtra: null,
        role: "portal",
    }),
    // Waffen-/Werkzeug-Domäne (schmiede-core, kind:"weapon", 22 Gattungen): fx.place mode "hand" →
    // placeExtra null; Donor = Substanz-Datenblock (Tags · Ω-PHYSIS · wield), die Gestalt aus dem
    // Appear-Pfad. handAxis: das Lab baut entlang +X — der Hand-Konsument (_heldFoundryGroup/buildHand)
    // mappt Template-X auf lange Achse +Y, Griff unten; ohne handAxis unrotiert. donorTool: Rezepte mit
    // fx.tool klonen KIND_SUBSTANCE.geraet_spitzhacke → Rolle/Wield/Abbau urteilen als Werkzeug.
    weapon: Object.freeze({
        prefix: "klinge_",
        donor: "geraet_schwert",
        donorTool: "geraet_spitzhacke",
        grown: false,
        builtIn: false,
        placeExtra: null,
        handAxis: "x",
    }),
    // Haus-Domäne (fachwerk-core, kind:"haus", 32 Kultur-Archetypen): fx.place mode "settlement" +
    // siteTag "haus" über den Settlement-Kanal (exportSettlement → spawnSettlement) → placeExtra null.
    // Donor = begehbarer Substanz-Datenblock (blockerAABBs mit TÜR-LÜCKE); kindStages.haus = [0,1,2] —
    // alle drei serviert: L1 ist seit V18.500 die FLÄCHEN-STUFE des Studios (17–33 % von L0, höchstens 31k).
    haus: Object.freeze({
        prefix: "haus_",
        donor: "haus_basis",
        grown: false,
        builtIn: false,
        placeExtra: null,
    }),
    // Die Pflanzen mit Reglern (KI K2, phyto-core PARAMS_BY_KIND flower · grass): ein Natur-Bauplan je Rezept aus der Kraut-
    // Substanz (ein Halm aus `kraut`, weicher Stoff unter BLOCKER_DENSITY_MIN: kein Blocker, man geht hindurch; das Bild
    // zeichnet das Studio), gesetzt durch die Natur-Wand wie der Hain; die Streu und die Nah-Wiese bleiben ohne Eintrag.
    // Vorher war „Blume" kein Wort der Welt und neun Regler-Zeilen für kein Programm erreichbar.
    ...Object.fromEntries(
        [
            ["flower", "blume_"],
            ["grass", "gras_"],
        ].map(([art, prefix]) => [
            art,
            Object.freeze({
                prefix,
                substanz: AnazhRealm._etikett({
                    etikett: ["substanz.kraut"],
                    parts: [
                        {
                            shape: "cylinder",
                            material: "kraut",
                            position: { x: 0, y: 0.3, z: 0 },
                            size: { x: 0.05, y: 0.6, z: 0.05 },
                        },
                    ],
                }),
                grown: false,
                builtIn: false,
                placeExtra: null,
            }),
        ])
    ),
    // DIE ARTEN OHNE BAUPLAN (KI K2): ihr Werk steht nicht als Bau — `werk` ist ihr Wirts-Verb, kein prefix (kein Auto-Bauplan).
    // "wesen": die Gattung erscheint als Kreatur, der Stempel ist ihr Guss (`spawnCreatureAt` dialsOv); "praegung": der Körper
    // des Spielers und der Klang der Welt lesen die Prägung des Rezepts (`_praegungSetzen`, der EINE Übergabe-Empfang). Leser:
    // der Wort-Katalog (das Rezept ist sein eigenes Werk-Ziel), spawn_studio und der Ofen der Werkstatt-Vorschau.
    kreatur: Object.freeze({ werk: "wesen" }),
    koerper: Object.freeze({ werk: "praegung" }),
    klang: Object.freeze({ werk: "praegung" }),
    // "entwurf" (A102): der Entwurf eines Kerns erscheint, wie ihn seine Bühne baut (`_entwurfSetzen`, feld-dsl) — dieselbe Seite wie im Studio
    entwurf: Object.freeze({ werk: "entwurf" }),
});
// Die Leser eines Teils im Stammbaum (`konsum`, `_stammbaum`) beim Namen — je Leser der Schlüssel seiner Zeile der Sprach-Tafel;
// die Bibliothek der Werkstatt nennt ihn im Titel der Zeile.
AnazhRealm.KONSUM_LESER = Object.freeze({
    werk: "werk.leser.werk",
    wesen: "werk.leser.wesen",
    praegung: "werk.leser.praegung",
    streu: "werk.leser.streu",
    welt: "werk.leser.welt",
    entwurf: "werk.leser.entwurf", // der Leser des Werk-Ziels KIND_POLICY.entwurf (A102) — ohne ihn warf die Zeile der Bibliothek und jeder Kern-Tausch lud die Welt neu
});
AnazhRealm.KNUTH_INVERS = 244002641;
// DIE FENSTER-ZELLE DES KASTENS (huelle-fenster, neben ihrem Träger `_huelleFensterTraeger`): der Welt-March malt den Treffer auf
// einer Wand-Fläche (die Normale ⟂ y) eines Kastens mit Raster (pB.w < 0) im Ton des Schlaf-Glases, wenn er in einer Zelle liegt —
// `q` der Treffer relativ zur Mitte des Kastens, `hb` seine Halbmaße, `n` die Achsen-Normale (Kasten-Raum). Die Felder wie
// fachwerk `FENSTER_RASTER` (Takt 0,4 + 0,2·i · Fuß der ersten Reihe 1,0 + 0,1·i · Reihen-Abstand 1,8 + 0,1·i · Breite 0,7 + 0,1·i ·
// Höhe 0,9 + 0,2·i). Der Ton: fachwerk M.glasdunkel 0x1e2830 (sRGB) linear — das Schlaf-Glas der L0, das die L2 fern deckend trägt.
AnazhRealm.HUELLE_FENSTER_WGSL =
    "fn fensterTon(rgb: vec3<f32>, w: f32, q: vec3<f32>, hb: vec3<f32>, n: vec3<f32>) -> vec3<f32> {\n" +
    "    if (w >= 0.0 || abs(n.y) > 0.5) { return rgb; }\n" +
    "    let b = bitcast<u32>(w);\n" +
    "    let c = ((((b >> 23u) & 255u) - 1u) << 23u) | (b & 0x7fffffu);\n" +
    "    let amZ = abs(n.z) > 0.5;\n" +
    "    let d = c >> select(8u, 0u, amZ);\n" +
    "    let nn = d & 3u;\n" +
    "    if (nn == 0u) { return rgb; }\n" +
    "    let lage = (d >> 2u) & 3u;\n" +
    "    let a = 0.4 + 0.2 * f32((d >> 4u) & 15u);\n" +
    "    let off = select(select(0.0, 0.5, lage == 1u), 1.0, lage == 0u);\n" +
    "    let u = abs(select(q.z, q.x, amZ));\n" +
    "    let k = clamp(round(u / a - off), 0.0, f32(nn) - 1.0);\n" +
    "    let fw = 0.7 + 0.1 * f32((c >> 26u) & 3u);\n" +
    "    if (abs(u - a * (k + off)) > fw * 0.5) { return rgb; }\n" +
    "    let fh = 0.9 + 0.2 * f32((c >> 28u) & 3u);\n" +
    "    let y0 = 1.0 + 0.1 * f32((c >> 16u) & 15u);\n" +
    "    let ay = 1.8 + 0.1 * f32((c >> 20u) & 15u);\n" +
    "    let nyc = (c >> 24u) & 3u;\n" +
    "    let ny = select(f32(nyc + 1u), floor((2.0 * hb.y - 0.5 * fh - y0) / ay) + 1.0, nyc == 3u);\n" +
    "    if (ny < 1.0) { return rgb; }\n" +
    "    let v = q.y + hb.y;\n" +
    "    let r = clamp(round((v - y0) / ay), 0.0, ny - 1.0);\n" +
    "    if (abs(v - (y0 + r * ay)) > fh * 0.5) { return rgb; }\n" +
    "    return vec3<f32>(0.01298, 0.02122, 0.02957);\n" +
    "}";
// DIE NAMEN DER STREU (`_foundryPresetFor`, die Tabelle vor der generischen Regel): die Spezies, unter denen Wald, Streu und
// Scatter der Welt ein Studio-Rezept setzen (historische Namen, Nischen, Fels- und Kristall-Formen) → das Rezept, das ihre Gestalt
// baut. Der Stammbaum (`_stammbaum`) liest sie als Leser der Streu: ein Rezept, auf das ein Name zeigt, konsumiert die Welt.
AnazhRealm.STREU_NAMEN = Object.freeze({
    // Baeume
    baum_eiche: "eiche",
    baum_fichte: "fichte",
    baum_tanne: "tanne",
    baum_birke: "birke",
    baum_weide: "weide",
    baum_mammut: "mammut",
    // DIE GATTUNG TRÄGT IHRE GESTALT (landmarken-9, leben.pflanzen.arten#1): die Kiefer und die Erle des Walds sind eigene
    // Studio-Arten (foundry-core `kiefer`, `erle`) — bis hier liehen sie die Gestalt der Fichte und der Trauerweide (Blind-Test
    // der Gattung: 4 von 7 Kiefern als Tanne, 4 von 7 Erlen als Hasel). Buche und Karst-Baum sind seit 04.10. eigene
    // Studio-Arten, die Mammut-Nische des Wald-Generators heißt baum_mammut. Das stehende Totholz pflanzt der Wald selbst
    // (phyto-core `forestStehende`: wer in der Konkurrenz starb, steht als baum_totholz) — es löst über die generische Regel
    // auf die Studio-Art totholz.
    baum_kiefer: "kiefer",
    baum_erle: "erle",
    baum_buche: "buche",
    baum_karst: "karst",
    // OFFEN (landmarken-9, leben.pflanzen.arten#1; die Gründe stehen in gate:altlasten GATTUNG_OFFEN): die Säulen-Zypresse der
    // armen Böden trägt die Gestalt der Tanne, die Palme der warmen Orte die der Weide.
    baum_zypresse: "tanne",
    baum_palme: "weide",
    // Fels: ALLE 6 Vorlagen-Stein-Rezepte (emitRock), nach Charakter verteilt — vorher
    // fielen sediment/zacken/geroell durch (nur findling/basalt genutzt = Rueckzug).
    // findling = runder Findling:
    noiserock: "findling",
    findling: "findling",
    // basalt = Saeulen:
    stein_block: "basalt",
    stein: "basalt",
    // sediment = Schichtfels (geschichtet):
    fels: "sediment",
    fels_var: "sediment",
    schichtfels: "sediment",
    sediment: "sediment",
    // zacken = Felszacken (schroffe Tuerme/Boegen):
    felsturm: "zacken",
    felszacken: "zacken",
    felsbogen: "zacken",
    zacken: "zacken",
    // geroell = Geroellhalde (Schutt/Talus/Kiesel):
    geroell: "geroell",
    talus: "geroell",
    felsbrocken: "geroell",
    kiesel: "geroell",
    // Kristall (emitCrystals)
    kristall_geode: "kristalle",
    geode: "kristalle",
    kristall: "kristalle",
    kristalle: "kristalle",
    kristall_var: "kristalle",
    // Blume (emitFlower) + Strauch — die Bodenflora der Streu-Regionen (blume_gross); die Arten-Namen des gefallenen
    // Klein-Vegetations-Zwillings (Tulpe · Klee · Mohn) fielen mit ihm (Waldboden 04.10.).
    blume_gross: "blume",
    blume: "blume",
    // Straeucher -> Vorlagen-strauch (LOD haelt die Perf: lod2 ~16k Verts; die Distanz-
    // LOD-Wahl gibt dem fernen Busch die leichte Stufe, instanziert).
    busch_hazel: "strauch",
    busch: "strauch",
    // Das Kraut-Stratum feuchter Senken (`_scatterSpeciesForLayer` moisture>0.55) ist der Studio-Farn (Waldboden
    // 04.10., integriert 05.10.): der Alias auf den Strauch fiel wie Buche, Karst-Baum und Totholz.
    farn_busch: "farn",
});
// Sekunden-normalisierter Ingest-Takt: Ziel ist eine RATE je echter Sekunde — jeder Frame gibt
// `rate·dt` Konversionen frei, gedeckelt durch INGEST_BURST_CAP (Schutz gegen LongTasks). So lädt
// die Welt mit der Wanduhr statt mit der Framerate (fix pro Frame hieß bei 8 fps nur 8–24/s).
// Über Budget = halbe Rate; der Stau schrumpft immer.
// DIE KONSUM-WAND des Foundry-Kanals (V18.511): GENAU die Vertex-Attribute, die `_foundryBuildMesh` liest — die
// Transport-Schale (`_foundrySchale`) streicht im Worker jedes andere VOR Kopie, Platte und Transfer (aWind · aCenter ·
// aType reisten 32 % der Bytes ohne Leser). Ein neuer Leser in `_foundryBuildMesh` = ein Name hier (gate:fluss prüft
// beide Seiten gegeneinander). DIE ECKEN aCenter · aType: die Mitte jedes Blatts und sein Typ — das Laub fällt im Winter auf
// seine Mitte (`_jahrLage`, vegetation.K5), die Ferne der Wiese streckt das Büschel um die Mitten seiner Halme (`_halmFerne`);
// sie reisen nur an Teilen mit Laub, Blüte oder Halm (die Schale streicht sie an jedem anderen, `cfg.ecken`), aWind bleibt
// ohne Leser.
AnazhRealm.FOUNDRY_LESEN = [
    "position",
    "normal",
    "color",
    "uv",
    "aWurzel",
    "aSchale",
    "aKleid", // die Lage im Raster des Fleckenkleids (das Kitz, foundry `__tierKleidLagen`; der Stoff rechnet den Fleck je Pixel)
    "aDeckt",
    "aTon",
    "aVerband", // der Verband je Ecke einer gefalteten Stufe (w28-haus-stoff, fachwerk VERBAND_GESETZ)
    "aLage", // die Lage der Ecke in ihrer Wand (das Gefüge der fernen Fachwerk-Wand, fachwerk `_wandLage`)
    "skinIndex",
    "skinWeight",
    "aCenter",
    "aType",
];
// Das Transport-Format der Platte (reist als `|f<n>` im Stempel): 2 = Konsum-Wand + Uint16-Index (V18.511); 3 =
// saisonfreie Körper-Schlüssel `<preset>|<gestalt>|<lod>[|ov:…]`, Karten `karte|…` mit `{ payload }` (V18.527); 4 = die
// Jahres-Ecken aCenter · aType reisen an Laub und Blüte (vegetation.K5 — ein Körper der Platte 3 trüge sie nie, sein Laub
// stünde still im Winter); 5 = dazu am Halm (w14-wiese-saum — ein Gras der Platte 4 trüge sie nie, die Ähre der Ferne
// streckte sich weiter); 6 = der Schlüssel `f6~<rest>~<kern>:<sha>,…` unter den Kernen, die der Bau LAS, daneben sein Gewicht
// (w28-platte-fein — ein Eintrag der Platte 5 hing an jedem genannten Kern). Ein geändertes Format baut jede Lieferung neu,
// der Deckel nimmt die fremde Form von der Platte.
AnazhRealm.FOUNDRY_PLATTE_FORMAT = 6;
// DER DECKEL DER PLATTE (w28-platte-fein, `_foundrySchale` `deckel`): die Fassungen eines Kerns liegen nebeneinander. `tage` —
// so lange liegt ein Eintrag, den kein Boot mehr treffen konnte (einer seiner Kerne trägt seither einen anderen SHA): ein
// Macher wechselt binnen eines Monats zwischen zwei Ständen, ein Spieler kehrt nach einer Landung nie zurück. `mb` — darüber
// fällt die älteste fremde Fassung zuerst, nie ein Eintrag, den das Gesetz von heute trifft (eine Ankunft am Genesis-Ort wiegt
// 27–30 MB, Befund 12.11.; eine Landung legt nur ihre Leser als zweite Fassung daneben).
AnazhRealm.FOUNDRY_PLATTE_DECKEL = Object.freeze({ mb: 768, tage: 30 });
// DER ORT DER PLATTE (`_platteGelegt`): ein Feld dieser Kantenlänge (m) — das Wachstum der Platte bucht sich auf das Feld des
// Spielers; die Ankunft an einem Ort holt Körper bis ≈ 1 km (die Ferne der Bauten), ein Feld von 1 km ist darum EIN Ort
AnazhRealm.PLATTE_ORT_M = 1000;
AnazhRealm.INGEST_RATE_PER_S = 180; // Ziel-Freigaben je echter Sekunde (= 60 fps × 3 → healthy-fps byte-alt)
AnazhRealm.INGEST_BURST_CAP = 8; // max Freigaben je EINZELFRAME (Anti-LongTask-Deckel; bei 8 fps = 64/s statt 8/s)
// Der Horizont-Saum (m): über so viele Meter vor `SCATTER.outerM` liegen die Ränder der Karten-Dinge, je Eintrag aus
// seinem Samen (Salz: der Hash-Kanal des Saums, `_pcg2d`) — der Wald dünnt aus, jeder Baum steht ganz oder gar nicht.
AnazhRealm.KARTEN_HORIZONT_SAUM_M = 32;
// Der Eintritt einer Karte (Takte der Welt-Uhr, `state.weltTakt`): so lange blendet die Karte eines Wurfs des Felds ab ihrem ersten
// Bild ein (`aEin`, `_archInstanceAdd`) — bei 60 Bildern eine halbe Sekunde, endlich an jedem ruhenden Auge.
AnazhRealm.KARTEN_EINTRITT_TAKTE = 32;
// DER EINE RANG, ZEIT BIS BEDARF (`_bedarfWeg`, w7-rang): `vorlaufS` — so weit voraus lässt jeder Leser nach Abstand zu, was
// die Bahn braucht (`_bedarfVoraus`). Die Kette eines Walds am Rand des Rings — der Chunk im Faden (0,15–0,4 s), seine Saat,
// der Plan seiner Zellen im Wald-Faden, die Pflanzung, die Karte — braucht beim GT-Tempo mehr als 1,5 s (Null-Renderer: Karten
// 81,7 % fertig beim Eintritt bei 1,5 s, 100 % bei 3 s); die Bahn legt in 3 s 48 m zurück, ihr Ring hält die Pflege
// (`_pruneDistantVoxelChunks`). `tauS` — die Zeit-Konstante des Tempos; `sprungUeber` — × `vmax` (`_bedarfSprung`): ein
// Schritt darüber ist ein Sprung; `fahrtAb` — unter diesem Vielfachen des Gehens ist der Rang der Abstand (Stand, Gang).
// `frischMs` — so lange gilt das Tempo nach seinem letzten Takt (TAKT_DECKEL_S 0,1 s ist der längste Schritt des Spiels, ein Bild unter Last 0,2–0,3 s).
// `vorbauS` (w13-dorf-strom): so viele Sekunden, bevor die Bahn ein Ding in seine Zone holt, bestellt sie seine Studio-Stufe
// (`_archVorbau`, der Vorrat eines Orts `_dorfVorbacken`) — ein Bau wartete im GT bis 6,4 s auf die Foundry (Fahrt-Probe dorf)
// `ruheMps` (ankunft6): darunter ist das Tempo der Bahn exakt 0 (`_bedarfTakt`) — Box2D 2.x b2_linearSleepTolerance 0,01 m/s
AnazhRealm.BEDARF = Object.freeze({ vorlaufS: 3, vorbauS: 8, tauS: 0.3, sprungUeber: 3, fahrtAb: 1.05, frischMs: 500, ruheMps: 0.01 }); // prettier-ignore
// Das Minimum einer konvexen Funktion `f` auf [a, b] (die Dreiteilung, 24 Schritte) — die Stelle; Leser: die Kästen der Bahn.
AnazhRealm._konvexMin = function (f, a, b) {
    for (let i = 0; i < 24; i++)
        [a, b] = f(a + (b - a) / 3) <= f(b - (b - a) / 3) ? [a, b - (b - a) / 3] : [a + (b - a) / 3, b];
    return (a + b) / 2;
};
// Das Tempo der stehenden Bahn (`_bedarfTempo` ohne frischen Takt) — EIN Wert, kein Array je Ruf.
AnazhRealm.BEDARF_STEHT = Object.freeze([0, 0]);
AnazhRealm.KARTEN_HORIZONT_SALZ = 0x4b48;
// DIE EINE WORKER-SCHLANGE (`_foundryAuftrag`): Aufträge gleichzeitig im Worker und das Alter, ab dem der Älteste jede
// zweite Wahl bekommt. Jeder Nachschub braucht einen Haupt-Thread-Rundlauf; kleine Aufträge (Platte, Fels, Klinge) sind
// schneller als er — gemessen 03.10. (Boot-Vorrat leer · nahe Eiche/Tanne-L0): FIFO 12,4 s · 9,0/9,4 s; im Flug 2:
// 20,4 s · 0,4/0,9 s; 4: 15,2 s; 8: 13,2 s; 12: 12,3 s · 0,9/1,4 s — zwölf halten den Worker ohne Lücke beschäftigt.
AnazhRealm.FOUNDRY_IM_FLUG = 12;
// Wie viele Häuser die Pumpe ihrem Faden zuordnet (`_foundrySatzBahn`): doppelt so viele, wie der Merker des Solls je Faden hält
// (fachwerk `SOLL_TON_PLAETZE` 256) — ein älteres Haus liegt dort ohnehin nicht mehr.
AnazhRealm.FOUNDRY_SATZ_MERK = 512;
// VOR DEM ERSTEN WELTBILD (`_foundryPumpe`): einer in Arbeit, einer dahinter. Dort sind die Aufträge im Blick groß (ein
// Baum-Körper 0,3–2,6 s) und die Bahnen ungleich belegt (der Leib, der Blatt-Atlas) — zwölf im Flug binden die Arbeit an einen
// Faden, während der andere leer steht; der Vorrat außer Blick geht dann ohnehin nur in eine leere Bahn (B3d).
AnazhRealm.FOUNDRY_IM_FLUG_ANKUNFT = 2;
AnazhRealm.FOUNDRY_ALTER_MS = 6000;
// Die Tiefe je Bahn ist ZEIT (`_foundryPumpe`, `_foundryDienst`): so viele Aufträge, wie ihr gemessener Dienst in diesem Vorlauf
// abarbeitet, +1 — W3C Long Tasks (2017): 50 ms ist die Schwelle einer langen Aufgabe; ein Dringender wartet in der Bahn nie
// länger als einen Vorlauf auf den Faden (gemessen stadt-zehntausend-5: Plan-Exporte 6,4 s im Median hinter Stufen 3 in der Bahn).
AnazhRealm.FOUNDRY_BAHN_VORLAUF_MS = 50;
// Die Werk-Fäden (`_foundryHelfer`, K60): höchstens so viele Fäden bauen Körper (das Werk zählt mit), einer je vier Kerne.
AnazhRealm.FOUNDRY_WERK_FAEDEN = 4;
// Die Ruhe eines Helfers (`_foundryRuhe`): so lange ohne Auftrag und ohne Nachricht, dann endet er und sein Isolat geht zurück. Die
// Geburt eines Helfers lädt alle Kerne (Node-Vorversuch studio8 ≈ 2 s) — nach 20 s Ruhe kostet ein Wecken, das gleich wieder ruht,
// höchstens ein Zehntel der Zeit, die er schlief (Ohno 1978: das Band hält nur das Stück in Arbeit).
AnazhRealm.FOUNDRY_WERK_RUHE_MS = 20000;
// So lange darf ein Auftrag warten, bevor ein ruhender Helfer geweckt wird (`_foundryWecken`): die Hälfte einer Geburt (≈ 2 s) — wer
// kürzer wartet, ist von den stehenden Bahnen bedient, bevor der Geborene stünde.
AnazhRealm.FOUNDRY_WERK_WECK_MS = 1000;
// Wie lange ein abgelaufener Auftrag als Geist seinen Faden hält (× seine Frist, `_foundryFrist`): auf CPU-Raster unter
// Fremdlast lief ein Karten-Bake über zwei Fristen (die frühere Feld-Linse der Bauten 05.10.: die Weide dreimal gesendet in ~1000 Takten) —
// vier tragen ihn, ein toter Auftrag fällt.
AnazhRealm.FOUNDRY_GEIST_FACH = 4;
// DER NERV DER STUMMEN BAHN (Armstrong 2003 / OTP supervisor: ein Werker, der hängt, wird neu geboren, höchstens 1 Neustart je
// 5 s): eine Bahn mit Auftrag im Flug schweigt seit ihrer letzten Antwort oder dem Senden ihres ältesten höchstens eine Frist und
// GEIST_FACH Fristen (`_foundryAblauf` gebiert die Fäden dann neu), das Anderthalbfache ist der Bruch — dann fehlt der Ausgang des
// Geists (der Wechsel der Welt nahm ihn ihm, OMEN 16.12.: 628 s stumm). Gelesen in der Pumpe über die Uhren, die sie ohnehin hält.
AnazhRealm.bahnStummNerv = (stummMs, fristMs, fach) =>
    stummMs > fristMs * (1 + fach) * 1.5
        ? `stumm seit ${(stummMs / 1000).toFixed(0)} s, Grenze ${((fristMs * (1 + fach) * 1.5) / 1000).toFixed(0)} s`
        : null;
if (
    !/stumm seit 628 s, Grenze 338 s/.test(AnazhRealm.bahnStummNerv(628000, 45000, 4)) ||
    AnazhRealm.bahnStummNerv(225000, 45000, 4) !== null
)
    throw new Error("bahnStummNerv: Selbsttest bricht");

// DIE GRENZEN EINES WERKS (E3, Gebot 4): die Welt (`_archStufenGrenzen`) und die Studio-Bühne (huelle `S.stufeAmAuge`) fragen
// DENSELBEN Ruf mit denselben Eingängen — Art, Vorlage, Stufen, Grundriss `fp` (`_grundrissVon`), Größe, Brennweite `f` des
// eigenen Schirms. Die Grenzen fragt der Kern (`LOD_AUGE.grenzen`/`wechsel`); ein HAUS legt jede Grenze um den Umkreis seines
// Grundrisses ÷ (1 − Hysterese) hinaus (Karis 2021, Nanite: der Fehler an der Bounds-Kugel, innen die feinste Stufe). Bis 5.12.
// rechnete die Bühne `innen = 0`: sie wechselte jedes Haus um den Umkreis seines Grundrisses (4–14 m) früher als die Welt.
AnazhRealm._werkStufenGrenzen = function (kind, preset, st, fp, groesse, f) {
    const L = AnazhRealm._studioRenderConfig && AnazhRealm._studioRenderConfig.lod;
    const budget = L ? L.budget : undefined;
    const karte = AnazhRealm.KIND_POLICY[kind];
    const K = AnazhRealm._stufeKern();
    const innen =
        kind === "haus" && fp
            ? (h) => Math.hypot(Math.abs(fp.ox) + fp.ex, Math.abs(fp.oz) + fp.ez) / groesse / (1 - h)
            : 0;
    return K.grenzen(
        AnazhRealm.LOD_SCHIRM,
        st,
        budget ? budget[kind] : null,
        !!(karte && karte.impostor === true),
        innen,
        (s) =>
            K.wechsel(
                AnazhRealm.LOD_SCHIRM,
                kind,
                s,
                1,
                f,
                AnazhRealm.KAM_FOV_GRAD,
                preset,
                budget,
                AnazhRealm._kernPflichtBruch
            )
    );
};
