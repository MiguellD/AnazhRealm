class AnazhRealm_dirigent_regler {
    // ===== ATLAS · Dirigent/regler — Perf-Sinn · der EINE Regler · Holz-Profile · Geräte-Profil · Flug-Schreiber =====
    // FPS als gleitender 1-s-Durchschnitt: ein Einzel-Frame ist vsync-gekoppelt (exakt 1/Refreshrate),
    // zeigt nur 120/60/40/30… und flackert. Kein Pro-Frame-Log (Konsolen-Flut).
    updateFps(delta) {
        if (!(delta > 0) || delta > 0.5) {
            // Erster Frame / Tab war inaktiv → Fenster verwerfen, sauber neu.
            this.state._fpsFrames = 0;
            this.state._fpsElapsed = 0;
            return;
        }
        this.state._fpsFrames += 1;
        this.state._fpsElapsed += delta;
        if (this.state._fpsElapsed >= 1.0) {
            const fps = Math.round(this.state._fpsFrames / this.state._fpsElapsed);
            this.state.fps = fps;
            this.state._fpsFrames = 0;
            this.state._fpsElapsed = 0;
            this._fpsSchreib();
            // Leise Konsole: die Zahl lebt im HUD (#fps) + perf-Overlay; geloggt wird nur ein ECHTER Einbruch
            // (> 30 % unter die laufende Referenz, gedrosselt via Referenz-Reset).
            const ref = this._fpsLogRef || fps;
            if (fps < ref * 0.7 && fps < 45) {
                this.log(`FPS-Einbruch: ${fps} (zuvor ~${Math.round(ref)})`, "WARN");
            }
            // EWMA-Referenz (träge, Instanz-Feld wie _editSaveTimer — nicht serialisiert).
            this._fpsLogRef = ref * 0.9 + fps * 0.1;
        }
    }

    // die FPS-Zeile (#fps) aus dem letzten Fenster: der 1-s-Takt und der Wechsel der Sprache (`_spracheSetzen`) schreiben sie
    _fpsSchreib() {
        const fpsDiv = typeof document !== "undefined" ? document.getElementById("fps") : null;
        if (fpsDiv && this.state && this.state.fps != null)
            fpsDiv.innerText = this._t("kern.fps", { fps: this.state.fps });
    }

    // ===== DER PERFORMANCE-REGELKREIS (der Nexus WERTET seine Last) ===
    // EIN Feld (perfSense: ms/Frame je Subsystem), EINE Wertung (δ = Ist − Soll Frame-Zeit), EIN PID,
    // der das TEUERSTE Subsystem zuerst nachgeben lässt: Architektur (Cull-Radius/Build-Budget),
    // Streaming (Stream-Budget/MaxPerFrame), Wasser-Iso-Budget. `_nexusAdaptiveQuality(fps)` speist nur
    // DENSELBEN Regler. SENSE (immer an): `_perfSenseLap` je Loop-Phase, `_perfMark` für Sub-Signale.
    // DIE BUCH-UHR (takt1, 5.12.; Schöpfer: „wieviele ms sie benötigen, welche flüsse wie belasten, von arbeiter zu renderer … als
    // passive fähigkeit“): EIN Zeiger, der nie springt — jeder Schnitt schreibt die Zeit SEIT DEM LETZTEN Schnitt dem Teil zu, das
    // eben lief (der Name einer Methode, eines Bauers, eines Fadens), das Buch des Teils ist die Zone, aus der der Stamm die Methode
    // trug (`_buchVon`). So hat jede Millisekunde zwischen zwei Bildern genau einen Namen: der Takt Schnitt an Schnitt, die Lücke
    // davor beim Kopf (`_uhrKopf`: Fäden · Skripte · der Takt des Schirms · Rest). Wie Tracy (Zonen immer an, ≈ 2,25 ns je Zone,
    // Handbuch §2.2.3) und Unreal `stat unit` (Frame = Game + Draw + GPU-Wartezeit): der Zeiger kostet eine Lesung der Wanduhr je Teil.
    // Bis hier maßen neun Runden ihre Phase mit Start-Stempel daneben: 28,5 von 68 ms des Bilds hatten einen Namen (Meister-Welt 22:08).
    // `ersetzt`: der Schnitt nimmt eine Lesung, die der Rufer ohnehin las (der Start und das Ende eines Bauers, der Stempel der
    // Leine) — er kostet den Sinn keine Lesung, der Preis zählt ihn nicht
    _perfSenseLap(label, ersetzt) {
        const now = performance.now();
        const U = this._uhr || this._uhrNeu(now);
        const ms = now - U.t;
        U.bild[label] = (U.bild[label] || 0) + ms;
        U.t = now;
        if (!ersetzt) U.n++;
        // der Nerv des Glieds (A220): ein Schnitt über 0,1 s nennt sein Teil beim Namen — O(1), still darunter
        // (nur im Takt: außerhalb trägt der Zeiger die Lücke bis zum Schnitt, nie ein Teil am Stück)
        if (ms > AnazhRealm.GLIED_HALT_MS && U.imTakt) this._gliedHaelt(label, ms, "Buch-Uhr, ein Teil im Takt");
        if (this._szeneNeu !== undefined && this._szeneNeu.length > 0) this._szeneNeuBuchen(label);
        return now;
    }

    // DAS BUCH DES NEUEN (takt5): was seit dem letzten Schnitt in die Welt-Szene kam (`scene.add`, Bild/ankunft), kam im Teil, den
    // dieser Schnitt schließt — es trägt ihn (`__teil`, das Buch liest `_buchVon` beim Leser), und ein Knoten ohne Namen heißt nach
    // ihm: „UNBENANNT“ im Preis des Bilds und in der Täter-Klasse fällt an der Wurzel, nie je Erzeuger
    _szeneNeuBuchen(teil) {
        for (const o of this._szeneNeu) {
            o.__teil = teil;
            if (!o.name) o.name = teil;
        }
        this._szeneNeu.length = 0;
    }

    _uhrNeu(now) {
        // die Kosten einer Lesung der Wanduhr, EINMAL je Seite, das Minimum aus 10 Gängen (ein Gang, den der Planer des Browsers
        // unterbrach, misst die Unterbrechung): der Preis des Sinns zählt sie je Schnitt (`_uhrFalten`)
        let ns = Infinity;
        for (let g = 0; g < 10; g++) {
            const t0 = performance.now();
            for (let i = 0; i < 200; i++) performance.now();
            ns = Math.min(ns, ((performance.now() - t0) / 200) * 1e6);
        }
        this._buchKarteLaden();
        return (this._uhr = {
            t: now, // der Zeiger: das Ende des letzten Teils
            bild: {}, // ms je Teil seit dem letzten gezeichneten Bild
            n: 0, // Schnitte seit dem letzten Bild (der Preis des Zeigers)
            offen: [], // die Lücken mit Rest, die der nächste Kopf beim Namen umbucht (`_uhrRestNennen`)
            rahmen: [], // die langen Bilder, die der Browser meldete (long-animation-frame), bis keine offene Lücke sie mehr braucht
            lang: [], // die langen Aufgaben des Haupt-Fadens (longtask), ebenso
            heap: NaN, // usedJSHeapSize am Ende des letzten Takts (die Senke einer Lücke ist die Müllabfuhr)
            takte: [], // [kopf, ende] der letzten Takte: ein Skript, das IN einem Takt lag, zählt der Takt selbst
            periode: 1000 / 60, // der Takt des Schirms (ms), aus den kürzesten rAF-Abständen
            rafT: null,
            letzt: null, // das letzte Bild (Teile, ms) — der Stocker und der Streifen lesen es
            stockerAm: -Infinity,
            ns,
        });
    }

    // DER KOPF DES TAKTS bucht die Lücke seit dem Ende des letzten Takts: die Arbeit der Fäden am Wirt (`__fadenUhr`, jede Antwort
    // beim Namen ihres Fadens), dann das Warten auf den Takt des Schirms — höchstens EINE Periode (rAF kommt am nächsten Vsync, Unreal nennt es die Wartezeit
    // des Spiel-Fadens) — und was darüber liegt, zuerst als `rest`: das Bild trägt es so (Regler, Stocker), und der NÄCHSTE Kopf
    // nennt es im Sekunden-Buch beim Namen (`_uhrRestNennen`: Skripte außerhalb des Takts — der Tausch eines Kerns, ein Hörer des
    // Netzes —, das Bild, lange Aufgaben, Müll, GPU), sobald der Browser das Bild der Lücke gemeldet hat.
    _uhrKopf(t, kopf) {
        const U = this._uhr || this._uhrNeu(kopf);
        if (this._ohrV !== AnazhRealm.UHR_OHR_V) this._uhrOhren();
        const B = U.bild;
        let luecke = Math.max(0, kopf - U.t);
        let faden = 0;
        const F = globalThis.__fadenUhr;
        if (F)
            for (const [name, e] of F.je) {
                if (!(e.offen > 0)) continue;
                const ms = Math.min(luecke, e.offen);
                e.offen = 0;
                B["faden:" + name] = (B["faden:" + name] || 0) + ms;
                luecke -= ms;
                faden += ms;
            }
        if (Number.isFinite(t) && Number.isFinite(U.rafT) && t > U.rafT) {
            const d = t - U.rafT;
            if (d < U.periode * 1.25) U.periode += 0.1 * (d - U.periode);
        }
        if (Number.isFinite(t)) U.rafT = t;
        const schirm = Math.min(luecke, U.periode);
        if (schirm > 0) B.schirm = (B.schirm || 0) + schirm;
        // ein Akt der Tür im Flug (`__werkAkt`, die Werkbank setzt ihn um jeden Akt): was über dem Schirm liegt, ist sein — der
        // Werkbank, nie der Welt (`weltMs`); sonst steht es als Rest
        if (luecke > schirm) {
            const a = globalThis.__werkAkt;
            const k = a ? "akt:" + String(a.autor || "?") : "rest";
            B[k] = (B[k] || 0) + (luecke - schirm);
            if (!a) {
                const O = U.offen || (U.offen = []);
                O.push({
                    a: U.t,
                    b: kopf,
                    schirm,
                    rest: luecke - schirm,
                    faden,
                    heapVor: U.heap,
                    heap: this._uhrHeap(),
                    bildNr: U.bildNr, // das Bild, das vor der Lücke an die Karte ging (`_uhrGpuDeckt`)
                });
                if (O.length > 8) O.shift();
            }
        }
        if (U.offen && U.offen.length && U.offen[0].b < U.t) this._uhrRestNennen(U);
        U.t = kopf;
        U.kopf = kopf;
        U.imTakt = true;
    }

    // der Nerv des Glieds (A220): der Bruch beim Namen des Teils (`gliedHaeltBruch`), die längste Dauer je Name im Buch der Uhr
    _gliedHaelt(name, ms, wo) {
        const text = AnazhRealm.gliedHaeltBruch(name, ms, wo);
        if (!text) return;
        this._bruchMelden(text);
        // die Dauer nennt nur ein neuer Höchststand (ein Glied, das jedes Bild hält, schreibt sie nicht in jedes Bild)
        const U = this._uhr || this;
        const M = U.gliedMax || (U.gliedMax = {});
        if (M[name] >= ms) return;
        M[name] = Math.round(ms);
        this.log(`GLIED ${name} hielt den Faden ${Math.round(ms)} ms am Stück (${wo})`, "WARN");
    }

    // DER REST BEIM NAMEN (takt24, 7.12.; Schöpfer ≈ 20:50: „das system könnte doch aufschlüsseln wofür, die nerven es passiv zeigen …
    // ohne das system selbst zu verlangsamen“). Eine Lücke über einer Schirm-Periode ist erst einen Kopf später ganz bekannt: der
    // Browser meldet ein langes Bild, wenn es gemalt ist. Dann liest dieser Kopf, was er ohnehin aufzeichnet (`takeRecords`, keine neue
    // Messung) und bucht Schirm und Rest der Lücke im Sekunden-Buch (`acc.teil`, das `perfSense.teil` wird) auf ihre Namen um, je
    // Millisekunde der höchste Rang, der sie deckt: ein Skript ≥ 5 ms außerhalb des Takts (`skript:<datei>@<funktion>`, das Buch der
    // Datei) · die Aktualisierung des Bilds (`browser:stil`: rAF der anderen, Stil, Layout, Malen — `renderStart` bis Ende) · eine
    // lange Aufgabe ohne Skript (`browser:aufgabe`; fiel der Heap in der Lücke um ≥ UHR_MUELL_MIB, ist es `müll −<MB>`: nur der
    // Haupt-Faden räumt im Takt der Welt) · ohne all das (kein Skript ≥ 5 ms, kein Bild, keine lange Aufgabe) wartet der Haupt-Faden
    // oder läuft nur kurz: eine Periode `schirm`, darüber `browser:ungenannt` — bis die Stempel der GPU (`_gpuPassFalten`, die
    // GPU-Zeit des Bilds, das vor der Lücke abging) sie decken: dann heißt der gedeckte Teil `browser:gpu` (`_uhrGpuDeckt`), nie
    // geraten. Das Bild selbst (`U.bild`, Regler, Stocker) bleibt, wie es war.
    // Band: W3C Long Animation Frames (Chrome 123, 2024) — `renderStart`, `styleAndLayoutStart`, Skripte ≥ 5 ms mit `sourceURL` und
    // `sourceFunctionName`; Long Tasks API (≥ 50 ms); Unreal `stat unit` / Insights: jede Lücke beim Faden, „idle“ eine benannte Zeile.
    _uhrRestNennen(U) {
        const von = performance.now();
        if (this._loafObs) this._uhrRahmen(this._loafObs.takeRecords());
        if (this._ltObs) this._uhrLang(this._ltObs.takeRecords());
        const O = U.offen;
        while (O.length && O[0].b < U.t) this._uhrRestBuchen(U, O.shift());
        const ab = O.length ? O[0].a : U.t;
        if (U.rahmen) U.rahmen = U.rahmen.filter((r) => r.E > ab);
        if (U.lang) U.lang = U.lang.filter((l) => l.bis > ab);
        U.streifen = (U.streifen || 0) + (performance.now() - von); // der Preis des Sinns (`_uhrFalten`)
    }

    _uhrRestBuchen(U, o) {
        const L = []; // [von, bis, Rang, Name]
        const T = U.takte;
        const imTakt = (v, b) => {
            for (let i = 0; i < T.length; i += 2) if (v < T[i + 1] && b > T[i]) return true;
            return false;
        };
        for (const r of U.rahmen || []) {
            if (r.E <= o.a || r.S >= o.b) continue;
            for (const s of r.sk)
                if (s.bis > o.a && s.von < o.b && !imTakt(s.von, s.bis)) L.push([s.von, s.bis, 3, s.name]);
            if (r.R > 0) L.push([r.R, r.E, 2, "browser:stil"]);
        }
        for (const l of U.lang || []) if (l.bis > o.a && l.von < o.b) L.push([l.von, l.bis, 1, "aufgabe"]);
        const je = {};
        if (L.length) {
            const P = [o.a, o.b];
            for (const l of L) for (const x of [l[0], l[1]]) if (x > o.a && x < o.b) P.push(x);
            P.sort((x, y) => x - y);
            for (let i = 0; i + 1 < P.length; i++) {
                const m = (P[i] + P[i + 1]) / 2;
                let best = null;
                for (const l of L) if (l[0] <= m && l[1] > m && (!best || l[2] > best[2])) best = l;
                if (best) je[best[3]] = (je[best[3]] || 0) + (P[i + 1] - P[i]);
            }
        }
        let budget = o.schirm + o.rest;
        const nach = new Map();
        const gib = (k, ms) => {
            const x = Math.min(budget, ms);
            if (!(x > 0)) return;
            nach.set(k, (nach.get(k) || 0) + x);
            budget -= x;
        };
        for (const k in je) if (k.startsWith("skript:")) gib(k, je[k]);
        gib("browser:stil", je["browser:stil"] || 0);
        const senke = (o.heapVor - o.heap) / 1048576; // MiB, die der Heap in der Lücke verlor
        const mib = AnazhRealm.UHR_MUELL_MIB;
        gib(
            senke >= mib ? `müll −${Math.round(senke / mib) * mib} MB` : "browser:aufgabe",
            (je.aufgabe || 0) - o.faden
        );
        gib("schirm", Math.min(budget, U.periode));
        const frei = budget;
        gib("browser:ungenannt", budget);
        this._uhrUmbuchen(
            U,
            new Map([
                ["rest", o.rest],
                ["schirm", o.schirm],
            ]),
            nach
        );
        // das Ungenannte wartet auf die Stempel seines Bilds (nur ein Gerät mit timestamp-query trägt sie)
        const R = this.state.renderer;
        if (frei > 0 && o.bildNr != null && R && R.backend && R.backend.trackTimestamp === true) {
            const G = U.gpuOffen || (U.gpuOffen = []);
            G.push({ f: String(o.bildNr), ms: frei, sonst: o.b - o.a - frei });
            if (G.length > 64) G.shift();
        }
    }

    // DAS UMBUCHEN: `von` (Name → ms) wird `nach` (Name → ms, dieselbe Summe) — im laufenden Sekunden-Buch (`acc.teil`), und was dort
    // nicht mehr liegt, weil die Sekunde eben erschien (ein langes Bild schließt sie oft selbst), in der erschienenen
    // (`perfSense.teil`/`buch`, je Bild ihrer Sekunde): ein großer Stocker bleibt nie ungenannt, weil er die Sekunde schloss
    _uhrUmbuchen(U, von, nach) {
        const acc = U.acc;
        if (!acc) return;
        let soll = 0;
        let hier = 0;
        for (const [k, ms] of von) {
            const x = Math.min(ms, acc.teil.get(k) || 0);
            soll += ms;
            hier += x;
            if (x > 0) acc.teil.set(k, acc.teil.get(k) - x);
            von.set(k, ms - x);
        }
        if (!(soll > 0)) return;
        for (const [k, ms] of nach) if (hier > 0) acc.teil.set(k, (acc.teil.get(k) || 0) + (ms * hier) / soll);
        const sense = this.state.perfSense;
        const n = acc.vor;
        if (hier >= soll || !(n > 0) || !sense || !sense.teil || !sense.buch) return;
        const S = sense.teil;
        let dort = 0;
        for (const [k, ms] of von) {
            const x = Math.min(ms / n, S[k] || 0);
            if (!(x > 0)) continue;
            dort += x * n;
            S[k] -= x;
            sense.buch[this._buchVon(k)] -= x;
        }
        for (const [k, ms] of nach) {
            const x = (ms * dort) / soll / n;
            if (!(x > 0)) continue;
            S[k] = (S[k] || 0) + x;
            const b = this._buchVon(k);
            sense.buch[b] = (sense.buch[b] || 0) + x;
        }
        sense.restMs = S.rest || 0;
    }

    // DIE GPU DECKT DAS UNGENANNTE (aus `_gpuPassFalten`: `bild` je Bild-Nummer die GPU-Zeit ohne Einmal-Render). Die Karte beginnt
    // das Bild, sobald der Takt es abgab (das Ende des Takts vor der Lücke); was sie länger rechnete als alles, was die Lücke sonst
    // beim Namen trägt (`sonst`: Skripte, Bild, Aufgaben, Fäden, Schirm), hielt den nächsten Takt — dieser Teil heißt `browser:gpu`,
    // der Rest bleibt `browser:ungenannt`. Eine Nummer, die das Falten überging (ein Bild ohne Stempel), bleibt ungenannt.
    _uhrGpuDeckt(bild) {
        const U = this._uhr;
        const G = U && U.gpuOffen;
        if (!G || !G.length || !U.acc) return;
        let hoch = -Infinity;
        for (const k of bild.keys()) hoch = Math.max(hoch, Number(k));
        const bleibt = [];
        for (const g of G) {
            const gpu = bild.get(g.f);
            if (gpu === undefined) {
                if (Number(g.f) > hoch) bleibt.push(g); // noch nicht gefaltet
                continue;
            }
            const ms = Math.min(g.ms, gpu - g.sonst);
            if (ms > 0) this._uhrUmbuchen(U, new Map([["browser:ungenannt", ms]]), new Map([["browser:gpu", ms]]));
        }
        U.gpuOffen = bleibt;
    }

    // usedJSHeapSize: ein Feld (Chrome; die Seite ist cross-origin-isoliert, der Wert ist genau auf 50 ms) — ohne das Feld NaN, die
    // Senke ist dann nie die Müllabfuhr
    _uhrHeap() {
        const m = performance.memory;
        return m ? m.usedJSHeapSize : NaN;
    }

    // DIE OHREN DER BUCH-UHR, je Fassung EINMAL (`UHR_OHR_V`; ein Tausch dieser Datei setzt sie neu, der alte Beobachter fällt):
    // longtask (die langen Aufgaben, auch der Zähler des Flugschreibers `_ltAcc`) und long-animation-frame (die langen Bilder mit
    // ihren Skripten). Fehlt ein Entry-Typ, bleibt die Lücke `rest` — ehrlich ungenannt, nie geraten.
    _uhrOhren() {
        this._ohrV = AnazhRealm.UHR_OHR_V;
        if (this._buchJe) this._buchJe.clear(); // eine neue Fassung kann ein Glied neu ordnen (`_buchVon` merkt je Name)
        const PerfObs = typeof window !== "undefined" ? window.PerformanceObserver : undefined;
        if (typeof PerfObs !== "function") return;
        const erst = !this._ltObs;
        if (this._ltObs) this._ltObs.disconnect();
        if (this._loafObs) this._loafObs.disconnect();
        this._ltObs = this._loafObs = null;
        if (!this._ltAcc) this._ltAcc = { n: 0, ms: 0, max: 0 };
        try {
            const o = new PerfObs((l) => this._uhrLang(l.getEntries()));
            o.observe({ type: "longtask", buffered: erst }); // der Boot einmal, nie zweimal nach einem Tausch
            this._ltObs = o;
        } catch {
            this._ltObs = null; // ohne den Entry-Typ: ltN/ltMs bleiben 0, die langen Aufgaben der Lücke ungenannt
        }
        try {
            const o = new PerfObs((l) => this._uhrRahmen(l.getEntries()));
            o.observe({ type: "long-animation-frame" });
            this._loafObs = o;
        } catch {
            this._loafObs = null;
        }
    }

    // die langen Aufgaben: der Zähler des Flugschreibers und ihre Spanne für die offenen Lücken
    _uhrLang(es) {
        const A = this._ltAcc;
        const U = this._uhr;
        for (const e of es) {
            if (A) {
                A.n++;
                A.ms += e.duration;
                if (e.duration > A.max) A.max = e.duration;
            }
            if (U) (U.lang || (U.lang = [])).push({ von: e.startTime, bis: e.startTime + e.duration });
        }
        if (U && U.lang && U.lang.length > 16) U.lang.splice(0, U.lang.length - 16);
    }

    // die langen Bilder: Anfang, Beginn der Aktualisierung, Ende und je Skript ≥ 5 ms seine Datei und Funktion. Eine Antwort eines
    // Fadens zählt sein Faden (`__fadenUhr`), ein Skript im Takt der Takt (`_uhrRestBuchen`, `takte`)
    _uhrRahmen(es) {
        const U = this._uhr;
        if (!U) return;
        const R = U.rahmen || (U.rahmen = []);
        for (const e of es) {
            const sk = [];
            for (const s of e.scripts || []) {
                if (String(s.invoker).startsWith("Worker.")) continue;
                const datei =
                    String(s.sourceURL || "")
                        .split(/[?#]/)[0]
                        .split("/")
                        .pop() || String(s.invoker || "skript");
                const wo = s.sourceFunctionName || (s.sourceCharPosition >= 0 ? String(s.sourceCharPosition) : "");
                sk.push({
                    von: s.startTime,
                    bis: s.startTime + s.duration,
                    name: `skript:${datei}${wo ? "@" + wo : ""}`,
                });
            }
            R.push({ S: e.startTime, R: e.renderStart || 0, E: e.startTime + e.duration, sk });
            // die langen Bilder der Reise (A162, netz-portal `reiseAchse`): je Bild über 100 ms seine zwei längsten Skripte, 60 s ab dem Befehl
            const G = this._reiseGlieder;
            if (G && G.bilder && e.duration >= 100 && e.startTime >= G.befehl && e.startTime - G.befehl < 60000 && G.bilder.length < 40) // prettier-ignore
                G.bilder.push({ ab: e.startTime, d: e.duration, sk: sk.slice().sort((a, b) => b.bis - b.von - (a.bis - a.von)).slice(0, 2).map((s) => `${s.name} ${Math.round(s.bis - s.von)} ms`).join(" · ") + (e.renderStart ? ` · Zeichnen ${Math.round(e.startTime + e.duration - e.renderStart)} ms` : "") }); // prettier-ignore
        }
        if (R.length > 16) R.splice(0, R.length - 16);
    }

    // DAS ENDE DES TAKTS: der letzte Teil schließt, der Takt merkt sich [kopf, ende] für die Skripte des Browsers
    _uhrEnde() {
        const U = this._uhr;
        if (!U) return;
        const ende = this._perfSenseLap("dirigent");
        U.imTakt = false;
        U.takte.push(U.kopf, ende);
        U.heap = this._uhrHeap(); // der Anfang der nächsten Lücke (`_uhrRestBuchen`: ihre Senke)
        const R = this.state.renderer;
        U.bildNr = R && R.info ? R.info.frame : null; // r184 `info.frame`: die Nummer in den Stempeln dieses Bilds
        if (U.takte.length > 32) U.takte.splice(0, 2);
    }

    // DIE ZEICHNUNG IN IHREN PÄSSEN (takt2, 6.12.; Gebot 4): der Ruf der Post-Kette ist EIN Teil des Takts, darunter zeichnet r184 die
    // Szene, die Kaskaden ihres Schattens und die Pässe der Kette. Die Uhr nennt jeden Render-Lauf am Saum, den der Vendor dafür hält
    // (`renderer.inspector`: `beginRender`/`finishRender` um jeden Lauf, r184 `_renderScene`), samt der Verschachtelung (der Schatten
    // zeichnet IN der Szene, die Szene IN ihrem Pass): Szene · Schatten · Nach (`_zeichenPass`), das Buch eines Passes das des Glieds,
    // das ihn ordnet (`ZEICHEN_PASS`). Wie Unreal `stat SceneRendering` (InitViews · ShadowDepths · BasePass) und Unity (Camera.Render ·
    // Shadows.RenderShadowMap · PostProcessing). Nur solange der Takt sein Bild zeichnet (`an`, `_loopRender`): ein Einmal-Render
    // (Karte, Spiegel, Umgebung) bleibt beim Teil, der ihn rief. Bis hier stand das ganze Bild als `_loopRender` im Buch
    // dirigent-takt — 12–17 von 18–21 ms am Markt Daetert. Der Preis: zwei Lesungen der Wanduhr je Render-Lauf (≈ 6 je Bild).
    _uhrZeichnet(an) {
        this._bildPreisTakt(an); // der Preis des Bilds je Gruppe und Stufe (Bild/kosten)
        const U = this._uhr;
        if (!U) return;
        U.zeichnet = an;
        if (U.passe) U.passe.length = 0;
        else U.passe = [];
        const I = an && this.state.renderer ? this.state.renderer.inspector : null;
        if (!I || I.__buchUhr === 5) return;
        const welt = this;
        // die Säume des Vendors (r184 InspectorBase, leer) — nie ein Haken über einem Haken, auch nach dem Tausch dieses Buchs
        const roh = Object.getPrototypeOf(I);
        const beginn = roh.beginRender;
        const ende = roh.finishRender;
        I.beginRender = function (uid, szene, kamera) {
            const V = welt._uhr;
            if (V && V.zeichnet) {
                welt._perfSenseLap(V.passe.length ? V.passe[V.passe.length - 1] : "_loopRender");
                V.passe.push(welt._zeichenPass(szene, kamera));
            }
            // der Saum überlebt sein Buch (er sitzt am Inspektor, ein Rücktausch legt ihn nicht ab — 4496, 7.12.: der Kopf davor
            // fragt `__buchUhr` und ließ ihn stehen, jedes Bild warf): er liest das Gesetz je Lauf beim Namen, das Buch ohne es misst nicht
            const merken = welt._gpuPassMerken;
            if (merken) merken.call(welt, uid, szene, kamera);
            return beginn.apply(this, arguments);
        };
        I.finishRender = function () {
            const r = ende.apply(this, arguments);
            const V = welt._uhr;
            if (V && V.zeichnet && V.passe.length) welt._perfSenseLap(V.passe.pop());
            return r;
        };
        // DER STEMPEL ÜBERSPANNT DEN BRUCH: r184 `copyFramebufferToTexture` beendet den Pass und beginnt ihn mit DEMSELBEN
        // Deskriptor neu — samt `beginningOfPassWriteIndex`; der Anfang des Bilds wurde überschrieben, sein Stempel maß nur das Stück
        // nach dem letzten Bruch (4496, Dorf, 7.12.: „szene“ 0,7–1 ms neben TRAA 1,5 ms bei 330 k Dreiecken). Vor dem Neubeginn trägt
        // der Deskriptor nur noch das Ende (WebGPU erlaubt jede Hälfte allein): der Stempel reicht vom ersten Strich bis zum letzten,
        // die Brüche darin gehören dem Pass. Das nächste Bild legt seinen Deskriptor neu an (r184 `initTimestampQuery`)
        const be = this.state.renderer.backend;
        const kopie = be && Object.getPrototypeOf(be).copyFramebufferToTexture;
        if (kopie)
            be.copyFramebufferToTexture = function (textur, ctx, rechteck) {
                const d = this.get(ctx);
                const tw = d.currentPass && d.descriptor && d.descriptor.timestampWrites;
                if (tw && tw.beginningOfPassWriteIndex !== undefined)
                    d.descriptor.timestampWrites = {
                        querySet: tw.querySet,
                        endOfPassWriteIndex: tw.endOfPassWriteIndex,
                    };
                return kopie.call(this, textur, ctx, rechteck);
            };
        // DIE STRECKE DER KLASSE (A165): reihum je Bild bricht EINE Klasse des Szenen-Passes ihre Striche in eigene Pässe mit zwei
        // Stempeln (loadOp load, der Bruch-Weg des Vendors in `copyFramebufferToTexture`); die Säume lesen das Gesetz je Lauf beim
        // Namen (`_gpuStrecke*`), ein Rücktausch dieses Buchs lässt sie durchreichen. Die Vorlagen sind die des Vendors (Prototyp).
        const rend = this.state.renderer;
        const rp = Object.getPrototypeOf(rend);
        const objekte = rp._renderObjects;
        const durch = rp._renderTransparents;
        const bep = be && Object.getPrototypeOf(be);
        if (objekte && durch && bep && bep.beginRender) {
            rend._renderObjects = function (liste, kamera, szene, licht, passId) {
                const f = welt._gpuStreckeObjekte;
                if (passId != null || !f || !welt._gpuStreckeHier(this, szene, kamera)) return objekte.apply(this, arguments); // prettier-ignore
                return f.call(welt, this, objekte, liste, kamera, szene, licht);
            };
            rend._renderTransparents = function (liste, doppelt, kamera, szene) {
                const f = welt._gpuStreckeDurch;
                if (!f || !welt._gpuStreckeHier(this, szene, kamera)) return durch.apply(this, arguments);
                return f.call(welt, this, durch, arguments, liste, doppelt);
            };
            be.beginRender = function (ctx) {
                const r = bep.beginRender.call(this, ctx);
                const f = welt._gpuStreckeBeginn;
                if (f) f.call(welt, this, ctx);
                return r;
            };
        }
        // die Vor-Tiefe ist eine eigene Strecke: bild-kosten ruft sie durch `_gpuStreckeTiefe` (kein Feld auf der Welt-Instanz)
        if (Object.prototype.hasOwnProperty.call(welt, "_tiefeZuerst")) delete welt._tiefeZuerst;
        I.__buchUhr = 5; // die Fassung des Saums: eine neue legt die alte ab (vom Saum des Vendors aus, nie darüber)
    }

    // ---- DIE STRECKE DER KLASSE (A165; Schöpfer 16.12.: „der Szenen-Pass nennt seine Klassen, dauernd, passiv“) ----------------
    // Wie Unreal `ProfileGPU` (je Draw-Gruppe ein Stempel-Paar) und PIX „GPU timing per event“, aber reihum: je Bild EINE Klasse (die
    // Klassen des Haushalts, spec/profiband/haushalt.json — dieselbe Regel-Quelle wie `zerlegen`/band-urteil), dazu `durchsichtig`
    // (die Liste in ihrer Reihenfolge), `vorTiefe` (bild-kosten `_tiefeZuerst`), `aufnahme` (Löschen + Bündel vor der Liste) und
    // `-` (kein Bruch: das Bild, gegen das der Preis des Bruchs steht). WebGPU-Spezifikation 2024 (timestamp-query): je Pass ein
    // Anfang- und ein End-Stempel; ein Bruch ist ein Pass-Ende + Neubeginn mit loadOp „load“ (Band: ≤ 0,3 ms je Bild für alle Brüche).
    _gpuStreckeHier(rend, szene, kamera) {
        const S = this._gpuStrecke;
        const st = this.state;
        return (
            !!S &&
            szene === st.scene &&
            kamera === st.camera &&
            rend._currentRenderBundle === null &&
            !!st.scenePass &&
            !!rend._currentRenderContext &&
            rend._currentRenderContext.renderTarget === st.scenePass.renderTarget
        );
    }

    // das Bild des Szenen-Passes beginnt (aus `_gpuPassMerken`): die Zählung des letzten Bilds wird das Gedächtnis, die Reihe dreht
    _gpuStreckeNeu(uid) {
        if (this._gpuHaushalt === undefined && typeof fetch === "function") {
            this._gpuHaushalt = null; // die Regeln des Haushalts, einmal geholt (bis dahin heißt jede Klasse „?“, sichtbar)
            fetch(this._stammWurzel("spec/profiband/haushalt.json"))
                .then((a) => (a.ok ? a.json() : null))
                .then((h) => (this._gpuHaushalt = h || null), () => {}); // prettier-ignore
        }
        const alt = this._gpuStrecke;
        const S = alt || { stat: new Map(), rest: new Map(), A: [], ks: [], reihe: ["-"], i: 0, bilder: 0 };
        if (alt && alt.stat.size && ++S.bilder % 30 === 1) this._gpuStreckeZaehlen(S);
        S.stat.forEach((z) => {
            z[0] = z[1] = z[2] = 0;
        });
        S.rest.clear();
        S.f = uid.slice(uid.lastIndexOf(":f") + 2);
        S.klasse = S.reihe[S.i++ % S.reihe.length];
        S.lauf = 0;
        S.offen = false;
        S.ende = null;
        S.durch = false;
        const B = this._gpuBildKlasse || (this._gpuBildKlasse = new Map());
        if (B.size > 512) B.clear();
        B.set(S.f, S.klasse);
        this._gpuStrecke = S;
    }

    // die Zählung eines Bilds → das Gedächtnis je Klasse (Striche · Dreiecke · Läufe) und die Reihe der Klassen, die es gibt
    _gpuStreckeZaehlen(S) {
        let striche = 0;
        S.stat.forEach((z) => (striche += z[0]));
        if (striche === 0) return; // das Bild lief nicht durch den Szenen-Pass der Welt: das Gedächtnis bleibt
        const Z = {};
        const reihe = ["-", "aufnahme", "vorTiefe"];
        S.stat.forEach((z, k) => {
            if (z[0] === 0) return;
            Z[k] = { striche: z[0], dreiecke: Math.round(z[1]), laeufe: z[2] };
            if (k !== "durchsichtig") reihe.push(k);
        });
        reihe.push("durchsichtig");
        const rest = [...S.rest].sort((a, b) => b[1] - a[1]).slice(0, 3);
        this._gpuKlasseZahl = { je: Z, rest: rest.map((e) => [e[0], Math.round(e[1])]) };
        S.reihe = reihe;
        // DER STOFF HERAUS (A207): wer heraus ist und noch zeichnet, bleibt; die größten des Rests ab ZEIT_STOFF_MIN Dreiecken kommen dazu
        const H = new Set();
        for (const k in Z) if (k.startsWith("stoff:")) H.add(k.slice(6));
        for (const [n, tri] of rest) if (H.size < AnazhRealm.ZEIT_STOFF_N && tri >= AnazhRealm.ZEIT_STOFF_MIN) H.add(n);
        S.heraus = H;
        if (this._gpuKlasseCache && S.bilder % 600 === 1) this._gpuKlasseCache = new WeakMap(); // ein Name kann wechseln (Stufe)
    }

    // die Klasse eines Leibs: der Täter-Name (`_taeterKlasse`, der Name des Zensus) → die Haushalt-Klasse nach den Regeln aus
    // spec/profiband/haushalt.json (dieselbe Regel wie band-urteil `zuordnen`); ohne Regel `rest` (der Name bleibt als Stoff)
    _gpuKlasseVon(obj) {
        const C = this._gpuKlasseCache || (this._gpuKlasseCache = new WeakMap());
        let e = C.get(obj);
        if (e !== undefined) return e;
        const n = this._taeterKlasse(obj);
        const H = this._gpuHaushalt;
        let k = null;
        // jedes Werk eines Entwurfs ist seine eigene Klasse beim Namen (A207: feld-dsl legt `userData.werk.kind` „entwurf“ an seine Gruppe)
        let top = obj;
        while (top.parent && top.parent !== this.state.scene) top = top.parent;
        const w = top.userData && top.userData.werk;
        if (H && w && w.kind === "entwurf") k = "werk:" + (w.preset || n);
        else if (H && H.klassen && !/^UNBENANNT:/.test(n)) {
            const fm = /^(f|fimp|fscatter|g):/.exec(n);
            const am = /^(f|fimp|fscatter):([^:]+):/.exec(n);
            const sm = /:L(\d)$/.exec(n);
            const rz = this._foundry && this._foundry.recipes;
            const ein = {
                klasse: n,
                familie: fm ? fm[1] : null,
                stufe: sm ? Number(sm[1]) : null,
                art: am && rz && rz[am[2]] ? rz[am[2]].kind || null : null,
            };
            k = AnazhRealm.haushaltKlasse(H, ein);
        }
        e = { k: k || (H ? "rest" : "?"), n };
        if (H) C.set(obj, e);
        return e;
    }

    // die Regel des Haushalts (spec/profiband/haushalt.json `klassen[].regeln`): rein, wie band-urteil `regelPasst`/`zuordnen`
    static haushaltKlasse(H, e) {
        for (const kl of H.klassen) {
            const R = kl.regeln || [];
            for (let i = 0; i < R.length; i++) {
                const r = R[i];
                if (r.muster && !(r._re || (r._re = new RegExp(r.muster))).test(e.klasse)) continue;
                if (r.familie && !r.familie.includes(e.familie)) continue;
                if (r.art && !r.art.includes(e.art)) continue;
                if (r.stufe && !r.stufe.includes(e.stufe)) continue;
                return kl.id;
            }
        }
        return null;
    }

    static gpuDreiecke(it) {
        const g = it.geometry;
        if (!g) return 0;
        let n = g.index ? g.index.count : g.attributes && g.attributes.position ? g.attributes.position.count : 0;
        if (g.drawRange && g.drawRange.count < n) n = g.drawRange.count;
        const o = it.object;
        const m = o && o.isInstancedMesh ? o.count : g.instanceCount > 1 ? g.instanceCount : 1;
        return (n / 3) * m;
    }

    // ein Bruch des Passes: Ende, derselbe Deskriptor mit loadOp „load“ und den neuen Stempeln, der Stand der Bindungen leer — wie
    // r184 `copyFramebufferToTexture` (WebGPU-Backend)
    _gpuBruch(be, ctx, tw) {
        const d = be.get(ctx);
        const D = d && d.descriptor;
        if (!d.currentPass || !D || ctx.occlusionQueryCount > 0) return false;
        d.currentPass.end();
        for (const c of D.colorAttachments) c.loadOp = "load";
        if (D.depthStencilAttachment) {
            if (ctx.depth) D.depthStencilAttachment.depthLoadOp = "load";
            if (ctx.stencil) D.depthStencilAttachment.stencilLoadOp = "load";
        }
        D.timestampWrites = tw;
        d.currentPass = d.encoder.beginRenderPass(D);
        d.currentSets = { attributes: {}, bindingGroups: [], pipeline: null, index: null };
        if (ctx.viewport) be.updateViewport(ctx);
        if (ctx.scissor) be.updateScissor(ctx);
        return true;
    }

    // die Strecke öffnen: ein Stempel-Paar der Klasse (`k:<klasse>:<lauf>:f<bild>`, das Bild wie r184 es liest)
    _gpuStreckeAuf(be, ctx, S) {
        const pool = be.timestampQueryPool && be.timestampQueryPool.render;
        const d = be.get(ctx);
        const tw = d && d.descriptor && d.descriptor.timestampWrites;
        if (S.offen || !pool || !d.currentPass || ctx.occlusionQueryCount > 0) return;
        if (S.ende == null) {
            if (!tw || tw.endOfPassWriteIndex === undefined) return;
            S.qs = tw.querySet;
            S.ende = tw.endOfPassWriteIndex;
        }
        const uid = "k:" + S.klasse + ":" + S.lauf + ":f" + S.f;
        const t = pool.allocateQueriesForContext(uid);
        if (t == null) return;
        const M = this._gpuUidPass || (this._gpuUidPass = new Map());
        M.set(uid, "klasse:" + S.klasse);
        if (
            this._gpuBruch(be, ctx, {
                querySet: pool.querySet,
                beginningOfPassWriteIndex: t,
                endOfPassWriteIndex: t + 1,
            })
        ) {
            S.lauf++;
            S.offen = true;
        }
    }

    // die Strecke schließen: der Pass geht weiter mit dem End-Stempel des Szenen-Passes (er überspannt alle Brüche)
    _gpuStreckeZu(be, ctx, S) {
        if (!S.offen) return;
        S.offen = false;
        this._gpuBruch(be, ctx, { querySet: S.qs, endOfPassWriteIndex: S.ende });
    }

    // der Anfang des Szenen-Passes (Löschen + Bündel bis zur Liste): `aufnahme`
    _gpuStreckeBeginn(be, ctx) {
        const S = this._gpuStrecke;
        const r = this.state.renderer;
        if (!S || S.klasse !== "aufnahme" || S.lauf > 0 || !this._gpuStreckeHier(r, this.state.scene, this.state.camera)) return; // prettier-ignore
        if (r._currentRenderContext !== ctx) return;
        this._gpuStreckeAuf(be, ctx, S);
    }

    // die undurchsichtige Liste: jeder Strich zählt bei seiner Klasse (Striche · Dreiecke · Läufe); die Klasse des Bilds läuft je Lauf
    // in ihrer eigenen Strecke, die Reihenfolge der Liste bleibt
    _gpuStreckeObjekte(rend, roh, liste, kamera, szene, licht) {
        const S = this._gpuStrecke;
        if (S.durch) return roh.call(rend, liste, kamera, szene, licht);
        const be = rend.backend;
        const ctx = rend._currentRenderContext;
        this._gpuStreckeZu(be, ctx, S); // `aufnahme` endet an der Liste
        const C = S.klasse;
        const ks = S.ks;
        ks.length = liste.length;
        let vor = null;
        let hat = false;
        for (let i = 0; i < liste.length; i++) {
            const it = liste[i];
            const e = this._gpuKlasseVon(it.object);
            const tri = AnazhRealm.gpuDreiecke(it);
            const k = e.k === "rest" && S.heraus && S.heraus.has(e.n) ? "stoff:" + e.n : e.k; // der Stoff heraus (A207)
            let z = S.stat.get(k);
            if (!z) S.stat.set(k, (z = [0, 0, 0]));
            z[0]++;
            z[1] += tri;
            if (k !== vor) z[2]++;
            vor = k;
            if (k === "rest") S.rest.set(e.n, (S.rest.get(e.n) || 0) + tri);
            ks[i] = k;
            if (k === C) hat = true;
        }
        if (!hat) return roh.call(rend, liste, kamera, szene, licht);
        const A = S.A;
        A.length = 0;
        let drin = false;
        for (let i = 0; i < liste.length; i++) {
            const ist = ks[i] === C;
            if (ist !== drin) {
                if (A.length) roh.call(rend, A, kamera, szene, licht);
                A.length = 0;
                if (ist) this._gpuStreckeAuf(be, ctx, S);
                else this._gpuStreckeZu(be, ctx, S);
                drin = ist;
            }
            A.push(liste[i]);
        }
        if (A.length) roh.call(rend, A, kamera, szene, licht);
        A.length = 0;
        this._gpuStreckeZu(be, ctx, S);
    }

    // die durchsichtige Liste: eine Klasse in ihrer Reihenfolge (Rück- und Vorderseite der doppelten mitgezählt)
    _gpuStreckeDurch(rend, roh, args, liste, doppelt) {
        const S = this._gpuStrecke;
        this._gpuStreckeZu(rend.backend, rend._currentRenderContext, S); // `aufnahme` ohne undurchsichtige Liste
        let z = S.stat.get("durchsichtig");
        if (!z) S.stat.set("durchsichtig", (z = [0, 0, 0]));
        for (let i = 0; i < liste.length; i++) z[1] += AnazhRealm.gpuDreiecke(liste[i]);
        for (let i = 0; i < doppelt.length; i++) z[1] += AnazhRealm.gpuDreiecke(doppelt[i]);
        z[0] += liste.length + doppelt.length;
        z[2]++;
        const be = rend.backend;
        const ctx = rend._currentRenderContext;
        const C = S.klasse === "durchsichtig";
        if (C) this._gpuStreckeAuf(be, ctx, S);
        S.durch = true;
        try {
            return roh.apply(rend, args);
        } finally {
            S.durch = false;
            if (C) this._gpuStreckeZu(be, ctx, S);
        }
    }

    // die Vor-Tiefe (bild-kosten `_tiefeZuerst`, am ersten Strich der Liste): ihre eigene Klasse; eine offene Strecke einer anderen
    // Klasse schließt davor und öffnet danach neu (ihr nächster Lauf)
    _gpuStreckeTiefe(rend, fn, args) {
        const S = this._gpuStrecke;
        if (!S || !this._gpuStreckeHier(rend, this.state.scene, this.state.camera)) return fn.apply(this, args);
        const be = rend.backend;
        const ctx = rend._currentRenderContext;
        const war = S.offen;
        const T = S.klasse === "vorTiefe";
        if (war) this._gpuStreckeZu(be, ctx, S);
        if (T) this._gpuStreckeAuf(be, ctx, S);
        try {
            return fn.apply(this, args);
        } finally {
            if (T) this._gpuStreckeZu(be, ctx, S);
            if (war) this._gpuStreckeAuf(be, ctx, S);
        }
    }

    // DIE GPU-ZEIT JE PASS (bild-diaet 1; Schöpfer 7.12.: „bringt der auflösungsregler überhaupt etwas … haben wir uns selbst
    // steine gelegt?“): r184 stempelt jeden Render-Lauf (timestamp-query, Schlüssel `r:<Aufruf>:<Kontext>:f<Bild>`), aber der
    // Kontext ist ein Format, kein Pass — der Name kommt vom Saum des Inspektors (Szene + Kamera), gemerkt je Schlüssel bis zum
    // nächsten Auflösen (`_perfGpuResolveKick` faltet und leert). Wie Unreal `stat GPU` und `ProfileGPU` je Pass.
    _gpuPassMerken(uid, szene, kamera) {
        const r = this.state.renderer;
        if (typeof uid !== "string" || !r || !r.backend || r.backend.trackTimestamp !== true) return;
        const M = this._gpuUidPass || (this._gpuUidPass = new Map());
        if (M.size > AnazhRealm.GPU_PASS_MERKEN) M.clear(); // kein Auflösen mehr (Gerät verloren): nie ein Wachsen
        const name = this._gpuPassName(szene, kamera);
        M.set(uid, name);
        if (name === "szene") this._gpuStreckeNeu(uid); // die Strecke der Klasse dieses Bilds (A165)
    }

    // der Name eines Render-Laufs: die Szene durch die Kamera des Spielers · eine Kaskade des Schattens (`schatten:k<i>`) · ein Quad
    // der Kette beim Namen seines Knotens (r184 benennt sie: `TRAA`, `Render Pipeline` = die Ausgabe) · jede andere Szene ist ein
    // Einmal-Render (`einmal:<name>`: Himmel-Tafel, Umgebung, Karte, Spiegel) — die Skala kauft an ihr nichts
    _gpuPassName(szene, kamera) {
        const st = this.state;
        if (kamera && kamera === st.camera) return szene && szene.isScene ? "szene" : "szene:" + ((szene && szene.name) || "quad"); // prettier-ignore
        const csm = st.csmNode;
        if (csm && csm.lights)
            for (let i = 0; i < csm.lights.length; i++)
                if (csm.lights[i].shadow && csm.lights[i].shadow.camera === kamera) return "schatten:k" + i;
        const dl = st.directionalLight;
        if (dl && dl.shadow && dl.shadow.camera === kamera) return "schatten:k0";
        if (szene && szene.isScene !== true)
            return (szene.name === "Render Pipeline" ? "ausgabe" : szene.name || (szene.material && szene.material.name) || "quad"); // prettier-ignore
        return "einmal:" + ((szene && szene.name) || (kamera && (kamera.name || kamera.type)) || "?");
    }

    // DIE FALTUNG JE PASS (aus dem Auflösen, vor dem Leeren der Stempel): je Pass die ms je Bild über alle Bilder des Auflösens, das
    // Bild ohne Einmal-Render je Bild (der Eingang der Skala, `_szeneSkalaMessen`), der Anteil der Zeit mit Namen
    _gpuPassFalten(stempel, bilder) {
        const M = this._gpuUidPass;
        const sense = this.state.perfSense;
        if (!sense || !stempel || stempel.size === 0) return 0;
        const je = {};
        const bild = new Map(); // Bild-Nummer → ms ohne Einmal-Render
        const kl = new Map(); // Klasse → Bild-Nummer → ms (die Läufe einer Strecke summiert; liegt IN der Szene, zählt nie doppelt)
        const szeneJe = new Map(); // Bild-Nummer → ms des Szenen-Passes
        let summe = 0,
            benannt = 0;
        for (const [uid, ms] of stempel) {
            if (!Number.isFinite(ms) || ms < 0) continue;
            const f = uid.slice(uid.lastIndexOf(":f") + 2);
            const pass = (M && M.get(uid)) || "?";
            if (M) M.delete(uid); // nur die aufgelösten: ein Lauf, der während des Auflösens zeichnete, behält seinen Namen
            if (pass.startsWith("klasse:")) {
                const k = pass.slice(7);
                const m = kl.get(k) || new Map();
                kl.set(k, m.set(f, (m.get(f) || 0) + ms));
                continue;
            }
            if (pass === "szene") szeneJe.set(f, (szeneJe.get(f) || 0) + ms);
            summe += ms;
            if (pass !== "?") benannt += ms;
            je[pass] = (je[pass] || 0) + ms;
            if (!pass.startsWith("einmal:")) bild.set(f, (bild.get(f) || 0) + ms);
        }
        const n = Math.max(1, bild.size);
        const r2 = (x) => Math.round(x * 100) / 100;
        for (const k in je) je[k] = r2(je[k] / n);
        sense.gpuPass = je;
        sense.gpuPassBilder = bild.size;
        sense.gpuPassBenannt = summe > 0 ? r2(benannt / summe) : 1;
        // die GPU-Zeit je gezeichnetem Bild für die Skala (ein Puffer, den `_szeneSkalaMessen` je Bild leert)
        const P = this._gpuBilder || (this._gpuBilder = []);
        for (const ms of bild.values()) if (P.length < 256) P.push(ms);
        this._uhrGpuDeckt(bild); // das Ungenannte der Buch-Uhr, das diese Bilder decken
        return this._gpuStreckeFalten(kl, szeneJe, bilder);
    }

    // die Strecken der Klassen je Bild → das Gedächtnis je Klasse (ms je Bild, gleitend über die Reihe) und der Preis des Bruchs:
    // der Szenen-Pass der Bilder mit Bruch gegen die ohne (`-`). → die ms der Strecken im letzten Bild (r184 zählt sie in seine Summe)
    _gpuStreckeFalten(kl, szeneJe, bilder) {
        const K = this._gpuKlasseMs || (this._gpuKlasseMs = {});
        const jetzt = performance.now();
        kl.forEach((m, k) => {
            let s = 0;
            m.forEach((ms) => (s += ms));
            const ms = s / m.size;
            const a = K[k];
            K[k] = { ms: a ? a.ms * 0.6 + ms * 0.4 : ms, um: jetzt };
        });
        const B = this._gpuBildKlasse;
        if (B && szeneJe.size) {
            let mit = 0,
                nm = 0,
                ohne = 0,
                no = 0;
            szeneJe.forEach((ms, f) => {
                const k = B.get(f);
                if (k === "-") ((ohne += ms), no++);
                else if (k !== undefined) ((mit += ms), nm++);
            });
            const P = this._gpuBruchPreis || (this._gpuBruchPreis = { mit: null, ohne: null });
            const gl = (alt, x) => (alt == null ? x : alt * 0.8 + x * 0.2);
            if (nm) P.mit = gl(P.mit, mit / nm);
            if (no) P.ohne = gl(P.ohne, ohne / no);
            szeneJe.forEach((_ms, f) => B.delete(f));
        }
        const letzt = bilder && bilder.length ? String(bilder[bilder.length - 1]) : null;
        let ab = 0;
        if (letzt != null) kl.forEach((m) => (ab += m.get(letzt) || 0));
        return ab;
    }

    // DIE GPU-SCHEIBE JE KLASSE (bild-diaet 3; Schöpfer 7.12.: „lass uns die zukunft zur gegenwart machen“): je Klasse ihre ms je
    // Bild gegen ihre Scheibe (`GPU_SCHEIBE`) — wer reißt und um wie viel, ohne eine Probe. Die Klassen eines eigenen Passes stehen
    // live in den Stempeln (`gpuPass`: `schatten` die Kaskaden, `nach` die Kette nach der Szene); die Klassen IM Szenen-Pass (bau,
    // bewohner, nahWiese, baum, boden) trägt die letzte Zerlegung (`_gpuKlasseBuchen`, ABBA je Klasse) mit ihrem Alter, bis eine
    // neue sie ablöst; `szene` ist der ganze Szenen-Pass gegen die Summe seiner Scheiben und des Rests. Die Skala steht dabei: die
    // Scheiben gelten bei der Skala des Urteils, die ms bei der des Bilds. Leser: die Tür (`/akt` → `leistung.bild_kosten.gpu`).
    _gpuScheibeStand() {
        const G = AnazhRealm.GPU_SCHEIBE;
        const s = this.state.perfSense;
        const je = (s && s.gpuPass) || null;
        const r1 = (x) => Math.round(x * 10) / 10;
        const pass = { szene: 0, schatten: 0, nach: 0 };
        if (je)
            for (const k in je) {
                if (k.startsWith("einmal:") || k === "?") continue;
                // die Kaskaden und die Kontakt-Verdeckung (Bild/schatten) sind der Schatten; Kette, Ort-Anpassung, Karten des Bilds `nach`
                const p = k === "szene" || k.startsWith("szene:") ? "szene" : /^(schatten|kontakt):/.test(k) ? "schatten" : "nach"; // prettier-ignore
                pass[p] += je[k];
            }
        const zeilen = [];
        const zeile = (klasse, ms, quelle) => {
            const sch = klasse === "szene" ? this._gpuScheibeSzene() : G.je[klasse];
            zeilen.push([klasse, ms == null ? null : r1(ms), sch, quelle]);
        };
        zeile("szene", je ? pass.szene : null, "stempel");
        zeile("schatten", je ? pass.schatten : null, "stempel");
        zeile("nach", je ? pass.nach : null, "stempel");
        const K = this._gpuKlasse || null;
        const KS = this._gpuKlasseMs || null;
        const jetzt = performance.now();
        for (const k of G.szene) {
            const s = KS && KS[k];
            const e = K && K[k];
            if (s) zeile(k, s.ms, "strecke vor " + Math.round((jetzt - s.um) / 1000) + " s");
            else
                zeile(
                    k,
                    e ? e.ms : null,
                    e ? "zerlegen vor " + Math.round((jetzt - e.um) / 1000) + " s" : "ungemessen"
                );
        }
        const reisst = zeilen
            .filter((z) => z[1] != null && z[1] > z[2])
            .map((z) => [z[0], z[1], z[2], r1(z[1] - z[2])])
            .sort((a, b) => b[3] - a[3]);
        return {
            bild_ms: G.bild,
            gpu_ms: je ? r1(pass.szene + pass.schatten + pass.nach) : null,
            skala: typeof this._szeneSkalaWirk === "function" ? this._szeneSkalaWirk() : null,
            je: zeilen,
            reisst,
            klassen: this._gpuKlassenTafel(je ? pass.szene : null),
        };
    }

    // DIE TAFEL DES SZENEN-PASSES (A165): je Klasse ms · Anteil · Striche · Dreiecke · Läufe, größte zuerst; der benannte Anteil der
    // Szenen-Zeit, der Rest mit seinen drei größten Stoffen (nach Dreiecken) und der Preis des Bruchs (Bild mit Strecke − ohne)
    _gpuKlassenTafel(szene) {
        const KS = this._gpuKlasseMs;
        if (!KS || !szene) return null;
        const Z = (this._gpuKlasseZahl && this._gpuKlasseZahl.je) || {};
        const r2 = (x) => Math.round(x * 100) / 100;
        const zeilen = [];
        let summe = 0;
        for (const k in KS) {
            const z = Z[k] || {};
            summe += KS[k].ms;
            zeilen.push({ klasse: k, ms: r2(KS[k].ms), anteil: r2(KS[k].ms / szene), striche: z.striche == null ? null : z.striche, dreiecke: z.dreiecke == null ? null : z.dreiecke, laeufe: z.laeufe == null ? null : z.laeufe }); // prettier-ignore
        }
        const P = this._gpuBruchPreis;
        // der Nenner ist die Szene OHNE Bruch (die Bilder „-“ der Reihe), sonst die gemessene Szene
        const nenner = P && P.ohne > 0 ? P.ohne : szene;
        for (const z of zeilen) z.anteil = r2(z.ms / nenner);
        zeilen.sort((a, b) => b.ms - a.ms);
        let laeufe = 0;
        for (const k in Z) laeufe += Z[k].laeufe || 0;
        return {
            szene_ms: r2(nenner),
            summe_ms: r2(summe),
            benannt: r2(Math.min(1, summe / nenner)),
            je: zeilen,
            rest_stoffe: (this._gpuKlasseZahl && this._gpuKlasseZahl.rest) || [],
            bruch_ms: P && P.mit != null && P.ohne != null ? r2(P.mit - P.ohne) : null,
            laeufe_je_reihe: laeufe,
            reihe: this._gpuStrecke ? this._gpuStrecke.reihe.length : 0,
        };
    }

    // DIE ZEIT-TAFEL (A207; Schöpfer 16.12.: „welche Prozesse wie lange dauern … begonnen aber nicht beendet“): wohin EIN Bild seine
    // Zeit gibt, aus den Werten, die das Bild ohnehin faltet — keine Probe. Zwei Spalten, nie addiert: die Grafikkarte (die Pässe,
    // der Szenen-Pass je Klasse, jedes Werk eines Entwurfs `werk:<name>`, jeder Stoff `stoff:<name>`) und der Prozessor (je Buch);
    // jede mit ihrem eigenen Rest „unbenannt“, größte Zeile zuerst; daneben der Hintergrund (die Fäden, ms je Sekunde).
    // Band: Unreal `stat unit` (Epic 2014): Frame ≈ das längste von Game · Draw · GPU — die Spalten laufen gleichzeitig; Soll benannt ≥ 90 %.
    _zeitTafel() {
        const s = this.state.perfSense;
        if (!s) return null;
        return AnazhRealm.zeitTafel({
            bildMs: s.bildMs,
            buch: s.buch,
            gpuPass: s.gpuPass,
            klassen: this._gpuKlasseMs,
            zahl: this._gpuKlasseZahl,
            faeden: s.faeden,
            jetzt: performance.now(),
        });
    }

    static zeitTafel(e) {
        const r2 = (x) => Math.round(x * 100) / 100;
        const UN = AnazhRealm.ZEIT_UNBENANNT;
        const spalte = (roh, gesamt) => {
            let un = 0;
            let summe = 0;
            const zeilen = [];
            for (const z of roh) {
                if (!(z.ms > 0)) continue;
                summe += z.ms;
                if (UN.test(z.name)) un += z.ms;
                else zeilen.push(z);
            }
            const ms = Math.max(gesamt || 0, summe);
            un += ms - summe;
            if (un > 0) zeilen.push({ name: "unbenannt", ms: un });
            for (const z of zeilen) [(z.anteil = ms > 0 ? r2(z.ms / ms) : 0), (z.ms = r2(z.ms))];
            zeilen.sort((a, b) => b.ms - a.ms);
            return { ms: r2(ms), benannt: ms > 0 ? r2(1 - un / ms) : 1, unbenannt_ms: r2(un), zeilen };
        };
        // die Grafikkarte: jeder Pass beim Namen, der Szenen-Pass je Klasse (frisch ≤ ZEIT_FRISCH_MS); was die Klassen nicht decken, ist unbenannt
        const P = e.gpuPass || {};
        const K = e.klassen || {};
        const Z = (e.zahl && e.zahl.je) || {};
        const g = [];
        let szene = 0;
        for (const k in P)
            if (k === "szene") szene = P[k];
            else g.push({ name: k, ms: P[k] });
        const kl = [];
        let ks = 0;
        for (const k in K)
            if (K[k] && K[k].ms > 0 && !(e.jetzt - K[k].um > AnazhRealm.ZEIT_FRISCH_MS))
                [kl.push([k, K[k].ms]), (ks += K[k].ms)];
        const f = ks > szene && ks > 0 ? szene / ks : 1; // die Klassen messen je ihr Bild: ihre Summe deckt die Szene, nie mehr
        for (const [k, ms] of kl) {
            const z = Z[k] || {};
            g.push({ name: k === "rest" || k === "?" ? "szene:" + k : k, ms: ms * f, dreiecke: z.dreiecke == null ? null : z.dreiecke, aufrufe: z.striche == null ? null : z.striche }); // prettier-ignore
        }
        if (szene > ks * f) g.push({ name: "szene:?", ms: szene - ks * f });
        let gpuMs = 0;
        for (const k in P) gpuMs += P[k];
        const gpu = spalte(g, gpuMs);
        // der Prozessor: die Wanduhr des Bilds je Buch
        const B = e.buch || {};
        const c = [];
        for (const k in B) c.push({ name: k, ms: B[k] });
        const cpu = spalte(c, e.bildMs);
        const hintergrund = [];
        for (const k in e.faeden || {}) {
            const x = e.faeden[k];
            if (x && x.ms_s > 0) hintergrund.push({ name: k, buch: x.buch || null, ms_s: x.ms_s });
        }
        hintergrund.sort((a, b) => b.ms_s - a.ms_s);
        const T = {
            bild_ms: r2(e.bildMs || 0),
            n: Math.min(gpu.benannt, cpu.benannt),
            grafik: gpu,
            prozessor: cpu,
            hintergrund,
        };
        T.text = AnazhRealm.zeitTafelText(T, 8);
        return T;
    }

    // die Tafel als Text (der Griff `akt`, der Titel der Kachel): je Spalte ihre größten Zeilen, der Rest „unbenannt“ immer
    static zeitTafelText(T, n) {
        const pc = (x) => Math.round(x * 100) + " %";
        const zeile = (z) => `  ${z.name.padEnd(24)} ${z.ms.toFixed(2).padStart(6)} ms ${pc(z.anteil).padStart(5)}${z.dreiecke != null ? " · " + z.dreiecke + " Dreiecke" : ""}${z.aufrufe != null ? " · " + z.aufrufe + " Aufrufe" : ""}`; // prettier-ignore
        const sp = (titel, S) => {
            const top = S.zeilen.slice(0, n);
            const un = S.zeilen.find((z) => z.name === "unbenannt");
            if (un && !top.includes(un)) top.push(un);
            return [`${titel} ${S.ms.toFixed(2)} ms · benannt ${pc(S.benannt)}`, ...top.map(zeile)];
        };
        const L = [`ZEIT-TAFEL Bild ${T.bild_ms.toFixed(2)} ms · benannt ${pc(T.n)} (die schwächere Spalte)`];
        L.push(...sp("GRAFIKKARTE", T.grafik), ...sp("PROZESSOR", T.prozessor));
        if (T.hintergrund.length) L.push("HINTERGRUND " + T.hintergrund.slice(0, 4).map((h) => `${h.name} ${h.ms_s} ms/s`).join(" · ")); // prettier-ignore
        return L;
    }

    // die Scheibe des Szenen-Passes: das Bild weniger der Scheiben der eigenen Pässe (Schatten, Kette) — die Summe bleibt das Bild
    _gpuScheibeSzene() {
        const G = AnazhRealm.GPU_SCHEIBE;
        return Math.round((G.bild - G.je.schatten - G.je.nach) * 10) / 10;
    }

    // DIE KLASSEN DER ZERLEGUNG (`werkbank.cjs zerlegen`, ABBA je Schalter): je Zeile, deren Schalter eine Klasse der Scheibe ist, ihre
    // ms je Bild mit dem Zeitpunkt — ein Gedächtnis der Messung, das die nächste Zerlegung ablöst. → die Zahl der gebuchten Klassen
    _gpuKlasseBuchen(zeilen) {
        const G = AnazhRealm.GPU_SCHEIBE;
        const K = this._gpuKlasse || (this._gpuKlasse = {});
        let n = 0;
        for (const z of zeilen || []) {
            if (!z || !G.szene.includes(z.id) || !Number.isFinite(z.deltaMs)) continue;
            K[z.id] = { ms: Math.max(0, z.deltaMs), um: performance.now() };
            n++;
        }
        return n;
    }

    // der Pass eines Render-Laufs: ein Quad der Post-Kette (r184 `QuadMesh`, keine Szene), eine Kaskade des Schattens (die Szene durch
    // eine Ortho-Kamera, die nicht die des Bilds ist), sonst die Szene
    _zeichenPass(szene, kamera) {
        if (!szene || szene.isScene !== true) return "zeichnen:nach";
        return kamera && kamera !== this.state.camera && kamera.isOrthographicCamera
            ? "zeichnen:schatten"
            : "zeichnen:szene";
    }

    // DAS BUCH EINES TEILS (die EINE Quelle: spec/stamm/modul-karte.json — je Modul die Namen seiner Glieder, der Atlas hält jeden
    // Namen in der Datei seines Moduls; dieselbe Karte für jeden Lade-Weg, die Klasse trägt nichts): `faden:<name>` das Buch, das den
    // Faden baute; `skript:<datei>` die Datei; ein Bauer des Planers das Buch der ersten Methode, die sein Lauf ruft. Gemerkt je
    // Name, sobald die Karte da ist; bis dahin heißt ein Glied `ohne-karte` (die Lücke beim Namen, nie ein geratenes Buch).
    _buchVon(teil) {
        const M = this._buchJe || (this._buchJe = new Map());
        let b = M.get(teil);
        if (b) return b;
        const K = this._buchKarte;
        if (teil.startsWith("akt:")) b = "werkbank";
        else if (teil.startsWith("faden:")) {
            const e = globalThis.__fadenUhr && globalThis.__fadenUhr.je.get(teil.slice(6));
            b = (e && e.buch) || "faden";
        } else if (teil.startsWith("skript:")) b = teil.slice(7).split("@")[0].replace(/\.js$/, "");
        else if (teil === "schirm" || teil === "rest") b = teil;
        // jeder Teil des Browsers sein eigenes Buch (`browser-stil` · `browser-aufgabe` · `browser-gpu` · `browser-ungenannt`): die
        // STROM-Zeile nennt Bücher, ein Sprung nennt so den Teil beim Namen, nie nur „browser“ (Meister 7.12., K takt24)
        else if (teil.startsWith("browser:")) b = "browser-" + teil.slice(8);
        else if (teil.startsWith("müll")) b = "müll";
        else if (!K) return "ohne-karte";
        else if (teil.startsWith("zeichnen:")) b = K.get(AnazhRealm.ZEICHEN_PASS[teil.slice(9)]) || "dirigent-takt";
        else if (this._istBauer(teil)) {
            const lauf = (AnazhRealm.TAKT_BAUER && AnazhRealm.TAKT_BAUER[teil]) || this._jobQuelle[teil];
            for (const m of String(lauf).matchAll(/\b(?:w|this)\.(_?[A-Za-z]\w*)\(/g)) {
                const z = K.get(m[1]);
                if (z && z !== "dirigent-takt") {
                    b = z;
                    break;
                }
            }
            b = b || "dirigent-takt";
        } else b = K.get(teil) || "dirigent-takt";
        M.set(teil, b);
        return b;
    }

    // DIE WURZEL DES STAMMS, nie die der Seite: eine Datei neben dem Stamm (spec/…) liegt dort, woher die Seite stamm/*.js lud — in
    // der Welt an ihrer Wurzel, in einem Studio unter worlds/<studio>/ (die Bühne lädt den Stamm von `weltBasis`); relativ zur Seite
    // antwortete sie dort 404 (Fund f2f03ed43e: jeder Zug des Skelett-Studios rot an spec/stamm/modul-karte.json)
    _stammWurzel(pfad) {
        const s =
            typeof document === "object" &&
            [...document.scripts].find((e) => /\/stamm\/dirigent-regler\.js(\?|$)/.test(e.src));
        return s ? new URL("../" + pfad, s.src).href : pfad;
    }

    // DIE KARTE DER BÜCHER, einmal je Seite geholt (`_uhrNeu`): Name → Buch (`Bild/himmel` → `bild-himmel`, die Datei stamm/<buch>.js).
    // Fehlt sie, sagt es das Logbuch einmal, und jedes Glied bleibt `ohne-karte`.
    _buchKarteLaden() {
        if (this._buchKarte !== undefined || typeof fetch !== "function") return;
        this._buchKarte = null;
        fetch(this._stammWurzel("spec/stamm/modul-karte.json"))
            .then((a) => (a.ok ? a.json() : Promise.reject(new Error("HTTP " + a.status))))
            .then((k) => {
                const K = new Map();
                for (const [modul, namen] of Object.entries(k.module)) {
                    const buch = modul.toLowerCase().replace("/", "-");
                    for (const n of namen) if (!n.startsWith("AnazhRealm.")) K.set(n, buch);
                }
                // DIE KARTE HEILT WIE IM ATLAS (`ordne`, scripts/lib/stamm.cjs): ein Name ohne Karte folgt seinem Vorgänger, in der
                // Ordnung, in der die Bücher ihre Glieder an die Klasse hängten. Bis hier buchte die Uhr ihn als dirigent-takt
                // (Meister-Welt 6.12.: `_verkehrNachKamera`, einer der Namen, die der Atlas „heilt beim nächsten --nach-karte“ nennt)
                let vor = null;
                for (const n of Object.getOwnPropertyNames(AnazhRealm.prototype))
                    if (K.has(n)) vor = K.get(n);
                    else if (vor) K.set(n, vor);
                this._buchKarte = K;
                if (this._buchJe) this._buchJe.clear();
            })
            .catch((e) =>
                this.log("Buch-Uhr: die Karte der Bücher (spec/stamm/modul-karte.json) fehlt — " + e.message, "WARN")
            );
    }

    // DIE FARBE EINES BUCHS (der Streifen der Leiste): ein fester Ton je Name (hsl(Ton, 80 %, 62 %) als [r, g, b]), nie eine Tafel
    _buchFarbe(buch) {
        const M = this._farbeJe || (this._farbeJe = new Map());
        let f = M.get(buch);
        if (f) return f;
        let h = 0;
        for (let i = 0; i < buch.length; i++) h = (h * 31 + buch.charCodeAt(i)) >>> 0;
        const ton = h % 360;
        const a = 0.8 * Math.min(0.62, 1 - 0.62);
        const kanal = (n) => {
            const k = (n + ton / 30) % 12;
            return Math.round(255 * (0.62 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
        };
        M.set(buch, (f = [kanal(0), kanal(8), kanal(4)]));
        return f;
    }

    _perfMark(field, ms) {
        const f = this.state._perfMarks || (this.state._perfMarks = {});
        f[field] = (f[field] || 0) + 1;
        if (ms != null) {
            f[field + "Ms"] = (f[field + "Ms"] || 0) + ms;
            if (ms > (f[field + "Max"] || 0)) f[field + "Max"] = ms;
        }
    }

    _perfSenseInit() {
        const phase = {};
        const phaseMax = {};
        for (const k of AnazhRealm.PERF_PHASES) {
            phase[k] = 0;
            phaseMax[k] = 0;
        }
        return {
            phase, // EWMA ms/Frame je Subsystem — „was wieviel Leistung zieht"
            // V18.268 — der SPIKE neben dem Mittel: abklingender Max je Subsystem. Die
            // EWMA (α=0.12) glättet einen 157-ms-Einmal-Spike auf ~9 ms WEG → das System
            // war blind für Hitches. phaseMax fängt den Worst-Case (die echte Stocker-Quelle).
            phaseMax,
            // V18.268 — die GPU-RENDER-LAST (vorher gar nicht gemessen — der dominante
            // „kann mich nicht umsehen"-Posten). Draw-Calls + Dreiecke/Frame, EWMA + Max.
            renderCalls: 0,
            renderTris: 0,
            renderCallsMax: 0,
            renderTrisMax: 0,
            frameMs: AnazhRealm.PERF_TARGET_MS,
            frameMaxMs: AnazhRealm.PERF_TARGET_MS,
            // PRO-EINHEIT-KOSTEN (der Keim der Produktions-Ökonomie):
            perCreatureMs: 0,
            perChunkBuildMs: 0,
            // Streaming-Gesundheits-Sub-Signale (gemessen, nicht geraten):
            syncBuildN: 0,
            syncBuildMs: 0,
            workerMeshN: 0,
            bvhMs: 0,
            // Regler-Start = der GERÄTE-SEED (_geraeteReglerSeed): ein Prior aus der EINEN Profil-Quelle
            // (_geraeteProfil — Klasse × Pixel-Fläche), nie ein Urteil; der PID korrigiert ab Frame 1.
            // Headless: Seed 1.
            loadScale: this._geraeteReglerSeed(), // 1 = volle Qualität, 0 = max gedrosselt
            seedStart: this._geraeteReglerSeed(), // Telemetrie: was der Seed entschied (Flugschreiber)
            pidPrevErr: 0,
        };
    }

    // FOLD am Frame-Ende: Pro-Frame-Akkus per EWMA in den geglätteten Sense falten, dann den Regler
    // treiben. frameMs = echte Frame-Zeit (delta·1000) — fängt die Block-Spikes eines Sync-Builds.
    _perfSenseFoldFrame(frameMs, dtSec) {
        const st = this.state;
        let sense = st.perfSense;
        if (!sense) sense = st.perfSense = this._perfSenseInit();
        // W1 — DIE EWMA-NaN-WAND (zweite Hälfte der Loop-Eingangs-Wand): ein einziger
        // nicht-finiter frameMs würde die EWMA dauerhaft vergiften (ewma(NaN,·)=NaN →
        // der Regler für immer im Totband). Kein Aufrufer kann das Gedächtnis brechen.
        if (!Number.isFinite(frameMs)) frameMs = Number.isFinite(sense.frameMs) ? sense.frameMs : 16.7;
        const f = st._perfFrame || {};
        const m = st._perfMarks || {};
        const A = AnazhRealm.PERF_SENSE_ALPHA;
        const ewma = (prev, x) => prev + A * (x - prev);
        // DIE BUCH-UHR FÄLLT IN DAS BILD: der Teil vor der Faltung schließt, das Bild nimmt seine Teile, die Domänen des Reglers sind
        // ihre Summen (`_perfDomaenen`, EINE Messung — bis hier maßen die Phasen mit eigenen Stempeln daneben)
        const U = this._uhr || this._uhrNeu(performance.now());
        const sinnVon = this._perfSenseLap("updateFps");
        const B = U.bild;
        const nSchnitte = U.n;
        U.bild = {};
        U.n = 0;
        this._perfDomaenen(B, f);
        const domMs = performance.now() - sinnVon; // die Domänen sind Arbeit des Sinns, die Phasen danach waren es schon vorher
        if (!sense.phaseMax) sense.phaseMax = {};
        for (const k of AnazhRealm.PERF_PHASES) {
            const v = f[k] || 0;
            sense.phase[k] = ewma(sense.phase[k] || 0, v);
            // V18.268 — der Spike neben dem Mittel (abklingender Max): die EWMA glättet
            // einen Hitch weg, phaseMax behält ihn ~1 s sichtbar (0.92/Frame-Abkling).
            sense.phaseMax[k] = Math.max(v, (sense.phaseMax[k] || 0) * 0.92);
        }
        // V18.268 — die GPU-Render-Last (Draw-Calls + Dreiecke), EWMA + abklingender Max.
        sense.renderCalls = ewma(sense.renderCalls || 0, f.renderCalls || 0);
        sense.renderTris = ewma(sense.renderTris || 0, f.renderTris || 0);
        sense.renderCallsMax = Math.max(f.renderCalls || 0, (sense.renderCallsMax || 0) * 0.92);
        sense.renderTrisMax = Math.max(f.renderTris || 0, (sense.renderTrisMax || 0) * 0.92);
        sense.frameMs = ewma(sense.frameMs, frameMs);
        sense.frameMaxMs = Math.max(frameMs, sense.frameMaxMs * 0.92); // abklingende Spitze
        this._uhrFalten(sense, B, frameMs, nSchnitte, sinnVon, domMs, dtSec);
        this._szeneSkalaMessen(frameMs);
        const nCre = st.creatures ? st.creatures.length : 0;
        sense.perCreatureMs = ewma(sense.perCreatureMs, nCre > 0 ? (f.creatures || 0) / nCre : 0);
        // ein gebauter Chunk je Frame kostet ~syncBuildMs (sync) ODER ~bvhMs (worker+BVH)
        sense.syncBuildN = ewma(sense.syncBuildN, m.syncBuild || 0);
        sense.syncBuildMs = ewma(sense.syncBuildMs, m.syncBuildMs || 0);
        sense.workerMeshN = ewma(sense.workerMeshN, m.workerMesh || 0);
        sense.bvhMs = ewma(sense.bvhMs, m.bvhMs || 0);
        sense.perChunkBuildMs = ewma(sense.perChunkBuildMs, (m.syncBuildMs || 0) + (m.bvhMs || 0));
        // `gpuMs` lebt im selben phase/phaseMax-Objekt (EWMA + abklingender Max), aber BEWUSST NICHT in
        // PERF_PHASES — die trägt CPU-Semantik (cpuSum, CPU-Verdikt, Spike-Suche), GPU-Zeit vergiftete sie.
        // Quelle: echter timestamp-query (`_perfGpuSample` → "echt", 1 Frame Latenz) oder der Proxy
        // frameMs − ΣCPU ("proxy", enthält vsync/GC). Rohwerte reisen als f-Passagiere in den Flugschreiber.
        const gpu = this._perfGpuSample(frameMs, f);
        f.gpuMs = gpu.ms;
        f.gpuQuelle = gpu.quelle;
        sense.phase.gpuMs = ewma(sense.phase.gpuMs || 0, gpu.ms);
        sense.phaseMax.gpuMs = Math.max(gpu.ms, (sense.phaseMax.gpuMs || 0) * 0.92);
        sense.gpuQuelle = gpu.quelle;
        this._perfGpuResolveKick(); // fire-and-forget — das Ergebnis landet im NÄCHSTEN Frame
        // Pipeline-Compiles: Frame-Delta von renderer._pipelines.caches.size (vendor r184, reine Lesung).
        // dispose() leert caches → Schrumpfen zählt nie negativ; ohne die Map (Null-Renderer/WebGL) → 0.
        // Reist als f-Passagier (wie f.gpuMs).
        let nPipes = 0;
        try {
            const p = st.renderer && st.renderer._pipelines;
            if (p && p.caches && typeof p.caches.size === "number") nPipes = p.caches.size;
        } catch {
            nPipes = 0; // fremde Renderer-Formen — der Zähler bleibt ehrlich 0
        }
        f.pipelinesNeu = Math.max(0, nPipes - (Number.isFinite(this._pipeLast) ? this._pipeLast : nPipes));
        this._pipeLast = nPipes;
        sense.pipesTotal = nPipes;
        // HITCH-TELEMETRIE (das-feld-zeichnet §5.1) — (d) UPLOAD-BYTES: den Laufzeit-
        // Tap-Akku (queue.writeBuffer, Anbau an der rendererReady-Naht) je Frame
        // konsumieren + nullen; EWMA für Panel/steadyState (uploadKBProS).
        f.uploadBytes = this._uploadBytesAcc || 0;
        this._uploadBytesAcc = 0;
        sense.uploadBytesEwma = ewma(sense.uploadBytesEwma || 0, f.uploadBytes);
        // V18.293 — DER FLUGSCHREIBER: die ROHEN Frame-Werte (f/m) fangen, BEVOR sie
        // zurückgesetzt werden. Bulletproof gekapselt — diese Fold-Funktion läuft
        // außerhalb der Loop-Fehler-Grenze (V18.278), ein Wurf hier bräche den Loop.
        this._flightRecorderTick(frameMs, dtSec, f);
        st._perfFrame = {};
        st._perfMarks = {};
        this._nexusPerfRegulate(dtSec); // die RÜCKKOPPLUNG
    }

    // DIE DOMÄNEN DES REGLERS aus den Teilen der Buch-Uhr: seine Stellgrößen greifen je Domäne (Architektur · Strom · Wasser), der
    // Flugschreiber und die Skala lesen dieselben Summen. Jeder Bauer des Planers zählt zum Strom, das Wasser für sich.
    _perfDomaenen(B, f) {
        const D = AnazhRealm.PERF_DOMAENE;
        const M = this._domJe || (this._domJe = new Map()); // die Domäne je Teil, gemerkt (ein Teil wechselt sie nie)
        for (const k of AnazhRealm.PERF_PHASES) f[k] = 0;
        for (const teil in B) {
            let dom = M.get(teil);
            if (dom === undefined)
                M.set(teil, (dom = D[teil] || (this._istBauer(teil) ? (teil === "waterIso" ? "waterIso" : "streaming") : null))); // prettier-ignore
            if (dom) f[dom] += B[teil];
        }
    }

    _istBauer(teil) {
        return !!((AnazhRealm.TAKT_BAUER && AnazhRealm.TAKT_BAUER[teil]) || (this._jobQuelle && this._jobQuelle[teil]));
    }

    // DAS BILD IN BÜCHERN (`perfSense.buch` ms je Bild und `teil` je Teil, das Mittel der letzten Sekunde): die Summe aller Teile
    // ist die Wanduhr zwischen zwei Bildern — GANZ; `benannt` der Anteil ohne `rest` (Band ≥ 0,95). `weltMs` ist das Bild ohne das,
    // was nicht der Welt gehört (der Rest, die Akte der Werkbank, die Skripte eines Tauschs) — der Regler regelt auf sie
    // (`_nexusPerfRegulate`). Je Bild nur Summen (der Preis), je Sekunde die Bücher. Der Stocker (Bild > STOCKER_MS, wie
    // long-animation-frame: 50 ms) schreibt seinen Täter ins Logbuch, höchstens einmal je Sekunde. Der Preis des Sinns (`sinnMs`):
    // diese Faltung, der Streifen und je eigener Schnitt eine Lesung der Wanduhr — Band ≤ 0,1 ms je Bild.
    _uhrFalten(sense, B, frameMs, nSchnitte, sinnVon, domMs = 0, dtSec = 0) {
        const faltVon = performance.now();
        const U = this._uhr;
        const A = AnazhRealm.PERF_SENSE_ALPHA;
        if (!sense.buch) Object.assign(sense, { buch: {}, teil: {}, benannt: 1, restMs: 0, weltMs: frameMs });
        const acc =
            U.acc || (U.acc = { teil: new Map(), bilder: 0, seit: -Infinity, jeBuch: new Map(), riss: new Map() }); // das erste Bild füllt die Bücher sofort
        let summe = 0;
        let fremd = 0;
        let topTeil = null;
        let topMs = 0;
        // (ein Sammler von vor dem Tausch dieses Buchs trägt die Scheiben noch nicht: sie kommen mit dem ersten Bild danach)
        const jeBuch = acc.jeBuch || (acc.jeBuch = new Map());
        if (!acc.riss) acc.riss = new Map();
        jeBuch.clear();
        for (const teil in B) {
            const ms = B[teil];
            summe += ms;
            const b = this._buchVon(teil);
            if (b === "rest" || b === "werkbank" || teil.startsWith("skript:")) fremd += ms;
            if (ms > topMs && teil !== "schirm") ((topMs = ms), (topTeil = teil));
            acc.teil.set(teil, (acc.teil.get(teil) || 0) + ms);
            if (b !== "schirm") jeBuch.set(b, (jeBuch.get(b) || 0) + ms);
        }
        acc.bilder++;
        // DIE SCHEIBE JE BUCH IST EINE FUNKTION (scheibe1 9.12., `AnazhRealm.buchScheibeVon`): die Änderung dieses Bilds (die Kamera gegen
        // die des letzten, der Sprung, die laufende Uhr) bestimmt, was jedes Buch nehmen darf — wer mehr nahm, riss (je Bild gezählt);
        // die Sekunde trägt die Summe der Bewegung, ihr Mittel der Scheibe ist exakt (die Scheibe ist linear in `bewegt`)
        const a = this._scheibeAenderung(dtSec);
        if (!acc.bew) acc.bew = { k: 0, ku: 0, neu: 0, sprung: 0 };
        const bK = AnazhRealm.scheibeBewegt(a, false);
        acc.bew.k += bK;
        acc.bew.ku += Math.max(bK, a.uhr);
        acc.bew.neu += a.neu;
        if (a.sprung) acc.bew.sprung++;
        for (const [b, ms] of jeBuch)
            if (!AnazhRealm.scheibeHaelt(b, ms, a)) acc.riss.set(b, (acc.riss.get(b) || 0) + 1);
        // je Sekunde: die Teile und ihre Bücher als Mittel je Bild
        if (sinnVon - acc.seit >= 1000) {
            const teil = {};
            const buch = {};
            for (const [t, ms] of acc.teil) {
                const v = ms / acc.bilder;
                teil[t] = v;
                const b = this._buchVon(t);
                buch[b] = (buch[b] || 0) + v;
            }
            sense.teil = teil;
            sense.restMs = teil.rest || 0; // das Ungenannte je Bild, NACH dem Umbuchen beim Namen (`_uhrRestNennen`)
            sense.buch = buch;
            // die Sekunde der Scheiben: je Buch [ms je Bild, mittlere Scheibe(Änderung)], die Risse [Buch, ms, Scheibe, % der
            // Bilder über ihr] — und der Nerv urteilt sie (`_scheibeNerv`)
            const mittel = {
                k: acc.bew.k / acc.bilder,
                ku: acc.bew.ku / acc.bilder,
                neu: acc.bew.neu / acc.bilder,
                sprung: acc.bew.sprung,
            };
            const r1 = (x) => Math.round(x * 10) / 10;
            const r2 = (x) => Math.round(x * 100) / 100;
            const sch = {};
            for (const b in buch) sch[b] = AnazhRealm.scheibeMittel(b, mittel);
            // DER RISS DER SEKUNDE ist das Urteil des Nervs (scheibe1 9.12., Wache 4496: „dirigent-regler 0,4 ms über 1 ms in 4 % der
            // Bilder“ — einzelne Bilder über einer Scheibe, deren Mittel hält, sind Rauschen): ein Buch steht in `reisst` nur, wenn
            // sein Mittel die mittlere Scheibe um mehr als `SCHEIBE.rausch` übersteigt; der Anteil der Bilder bleibt seine Zahl
            sense.riss = [...acc.riss]
                .filter(([b]) => sch[b] != null && buch[b] > sch[b] + AnazhRealm.SCHEIBE.rausch)
                .map(([b, n]) => [b, r1(buch[b] || 0), r2(sch[b] || 0), Math.round((100 * n) / acc.bilder)])
                .sort((x, y) => y[3] - x[3] || y[1] - x[1]);
            sense.scheiben = {
                v: AnazhRealm.SCHEIBE.v,
                aenderung: { neu_pct: r2(mittel.neu * 100), bewegt: r2(mittel.k), uhr: r2(mittel.ku), sprung_bilder: mittel.sprung }, // prettier-ignore
                je: Object.keys(buch)
                    .filter((b) => !AnazhRealm.SCHEIBE.frei.test(b) && buch[b] >= 0.05)
                    .sort((x, y) => buch[y] - sch[y] - (buch[x] - sch[x]))
                    .map((b) => [b, r2(buch[b]), sch[b] == null ? null : r2(sch[b]), AnazhRealm.scheibeTreiber(b)]),
            };
            this._scheibeNerv(buch, sch, mittel);
            acc.bew = { k: 0, ku: 0, neu: 0, sprung: 0 };
            acc.riss.clear();
            acc.teil.clear();
            acc.vor = acc.bilder; // die Bilder der erschienenen Sekunde (`_uhrUmbuchen` bucht in ihr nach)
            acc.bilder = 0;
            acc.seit = sinnVon;
        }
        sense.bildMs = (sense.bildMs || summe) + A * (summe - (sense.bildMs || summe));
        sense.benannt = sense.bildMs > 0 ? Math.max(0, 1 - sense.restMs / sense.bildMs) : 1;
        sense.weltMs += A * (Math.max(0, frameMs - Math.min(frameMs, fremd)) - sense.weltMs);
        // das letzte Bild: der Bild-Zeit-Ring des Flugschreibers trägt sein schuldiges Buch je Platz (`_bildRingTick`), der Streifen liest es
        const topBuch = topTeil ? this._buchVon(topTeil) : null;
        U.letzt = { B, frameMs, topTeil, topMs, topBuch, am: sinnVon, vor: U.letzt ? U.letzt.am : null };
        // DER STOCKER NENNT SEINEN TÄTER (ins Logbuch, nie ins Bruch-Buch): die drei größten Teile mit Buch, dazu, was außerhalb des
        // Takts lief (ein Skript — der Tausch eines Kerns —, ein Faden, der Rest)
        if (frameMs > AnazhRealm.STOCKER_MS && sinnVon - U.stockerAm >= 1000) {
            U.stockerAm = sinnVon;
            const top = Object.entries(B)
                .filter(([k]) => k !== "schirm")
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([k, v]) => `${k} (${this._buchVon(k)}) ${v.toFixed(1)}`);
            const davor = Object.keys(B).filter((k) => k.startsWith("skript:") || k.startsWith("akt:") || k === "rest");
            this.log(
                `STOCKER ${frameMs.toFixed(0)} ms: ${top.join(" · ")}${davor.length ? " — außerhalb des Takts: " + davor.join(", ") : ""}`,
                "INFO"
            );
            sense.stocker = (sense.stocker || 0) + 1;
        }
        if (frameMs > AnazhRealm.STOCKER_MS)
            sense.stockerOhneTaeter = (sense.stockerOhneTaeter || 0) + (topTeil && topTeil !== "rest" ? 0 : 1);
        // DIE FÄDEN je Sekunde (`perfSense.faeden`): ms des Einarbeitens am Wirt, Antworten und Aufträge — aus ihren Zählern
        const F = globalThis.__fadenUhr;
        if (F && sinnVon - (U.fadenAm || 0) >= 1000) {
            const dt = U.fadenAm ? (sinnVon - U.fadenAm) / 1000 : 0;
            U.fadenAm = sinnVon;
            const fa = sense.faeden || (sense.faeden = {});
            const vor = U.fadenVor || (U.fadenVor = {});
            for (const [name, e] of F.je) {
                const v = vor[name] || { ms: 0, n: 0, post: 0 };
                if (dt > 0)
                    fa[name] = {
                        buch: e.buch,
                        ms_s: Math.round(((e.ms - v.ms) / dt) * 100) / 100,
                        antworten_s: Math.round(((e.n - v.n) / dt) * 10) / 10,
                        auftraege_s: Math.round(((e.post - v.post) / dt) * 10) / 10,
                    };
                vor[name] = { ms: e.ms, n: e.n, post: e.post };
            }
        }
        // der Preis: die Lesungen der Wanduhr (einmal gemessen) je eigenem Schnitt + die Domänen + diese Faltung + der Streifen seit dem
        // letzten Bild (zwei Lesungen mehr je Bild, ≈ 0,8 µs: der Sinn misst sich selbst, nie die Phasen, die vor ihm schon liefen)
        const preis = (nSchnitte * U.ns) / 1e6 + domMs + (performance.now() - faltVon) + (U.streifen || 0);
        U.streifen = 0;
        sense.sinnMs = (sense.sinnMs || preis) + A * (preis - (sense.sinnMs || preis));
        sense.schnitte = nSchnitte;
    }

    // DIE ÄNDERUNG DES BILDS (`AnazhRealm.scheibeAenderung`): die Kamera gegen die des letzten Bilds (16 Zahlen, die die Welt ohnehin
    // hält), der Sprung mit seinen Ankunfts-Bildern, die Uhr (das Bild trägt Spiel-Zeit) — ein Objekt je Welt, je Bild neu beschrieben
    _scheibeAenderung(dtSec) {
        const K = this.state.camera;
        const U = this._uhr;
        const Z = U.scheibeZ || (U.scheibeZ = AnazhRealm._scheibeZustand());
        const fovRad = K && K.fov > 0 ? (K.fov * Math.PI) / 180 : 1.2;
        return AnazhRealm.scheibeAenderung(Z, K ? K.matrixWorld.elements : null, fovRad, dtSec);
    }

    // DIE SCHEIBE EINES BUCHS IN DIESEM BILD (ms): scheibe(buch, a) bei der Änderung, die die Buch-Uhr zuletzt faltete — der Leser
    // eines Kontos (der unteilbare Schritt, `scheibeKonto`); vor dem ersten gefalteten Bild die volle Scheibe
    _scheibeJetzt(buch) {
        const Z = this._uhr && this._uhr.scheibeZ;
        return Z ? AnazhRealm.buchScheibeVon(buch, Z.a) : AnazhRealm.scheibeVoll(buch);
    }

    // DER NERV DER SCHEIBE (die Ratsche, scheibe1 9.12.): je Sekunde, die ohnehin faltet, steht jedes Buch gegen seine mittlere
    // Scheibe(Änderung) — wer `SCHEIBE.folge` Sekunden in Folge darüber lag, steht EINMAL je Fassung beim Namen im Bruch-Buch, mit
    // seiner Änderung und dem Täter; ein einzelner Ausschlag ist Rauschen. Die Bücher sind schon gefaltet: O(Bücher) je Sekunde.
    _scheibeNerv(buch, sch, mittel) {
        let R = this._scheibeNervStand;
        if (!R || R.v !== AnazhRealm.SCHEIBE.v) {
            // eine frühere Fassung des Nervs: ihre Zeilen fallen mit ihr
            const B = this._bruchBuch;
            // (und die des gefallenen Zwillings, des Nervs der ruhenden Bücher in bild-kosten)
            if (B)
                for (const k of [...B.keys()])
                    if (k.startsWith("SCHEIBE GERISSEN") || k.startsWith("BUCH RECHNET IM STEHENDEN SCHIRM"))
                        B.delete(k);
            R = this._scheibeNervStand = AnazhRealm._scheibeNervLeer();
        }
        const kam = this.state.camera ? this.state.camera.matrixWorld.elements : null;
        for (const [b, ms, s, n] of AnazhRealm.scheibeNervUrteil(R, buch, sch, mittel.sprung))
            this._bruchMelden(
                `SCHEIBE GERISSEN: ${b} ${ms.toFixed(2)} ms je Bild über scheibe(${AnazhRealm.scheibeTreiber(b)}) ${s.toFixed(2)} ms, ${n} s in Folge · Änderung: neu ${(mittel.neu * 100).toFixed(2)} % je Bild, bewegt ${mittel.k.toFixed(2)}, Sprung ${mittel.sprung} Bilder${kam ? ` bei ${kam[12].toFixed(0)} ${kam[13].toFixed(0)} ${kam[14].toFixed(0)}` : ""} · Täter: stamm/${b}.js`, // prettier-ignore
                new Error("scheibe")
            );
    }

    // Echte GPU-Zeit statt Proxy: frameMs − ΣCPU enthält vsync/GC/Compositor und lügt unter vsync-Druck.
    // Der vendored r184-WebGPURenderer fordert timestamp-query nur an, wenn adapter.features es trägt
    // (sonst trackTimestamp aus, der Proxy bleibt Quelle). `renderer.resolveTimestampsAsync("render")`
    // (ms) löst ASYNC über mapAsync — der Loop blockt nie, das Ergebnis landet 1 Frame später.
    // "echt" nur, wenn eine Auflösung gelandet UND frisch ist (< PERF_GPU_TS_STALE_MS), sonst "proxy".
    _perfGpuSample(frameMs, f) {
        const nowMs = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
        if (
            Number.isFinite(this._gpuTsLast) &&
            Number.isFinite(this._gpuTsAtMs) &&
            nowMs - this._gpuTsAtMs < AnazhRealm.PERF_GPU_TS_STALE_MS
        ) {
            return { ms: this._gpuTsLast, quelle: "echt" };
        }
        // der heutige Proxy (dieselbe Rechnung wie gpuGapMs im Flugschreiber-Snapshot)
        let cpuSum = 0;
        for (const k of AnazhRealm.PERF_PHASES) cpuSum += f[k] || 0;
        return { ms: Math.max(0, frameMs - cpuSum), quelle: "proxy" };
    }

    // Async-Leser (fire-and-forget): EIN Resolve in Flug (Guard `_gpuTsPending`), Ergebnis in
    // `_gpuTsLast`/`_gpuTsAtMs` (Instanz-Felder, nie serialisiert). `backend.trackTimestamp` ist die
    // EINE Wahrheit; jeder Wurf wird geschluckt — der Pfad läuft außerhalb der Loop-Fehler-Grenze.
    // DER TAKT DES LESERS (K2 Belegung): der Wert gilt PERF_GPU_TS_STALE_MS als frisch — ein Auflösen je Bild schickte je Bild
    // einen Auftrag mehr an die Queue und eine mapAsync-Rückkehr samt Fortsetzung über den Haupt-Faden; es löst höchstens alle
    // PERF_GPU_TS_TAKT_MS (r184 gibt die Summe des LETZTEN Bilds zurück). r184 hält jeden Pass-Stempel für immer (`timestamps`,
    // ein Schlüssel je Pass und Bild: 25 851 Einträge nach 6 729 Bildern, Radeon) — der Regler liest nur die Summe, nach
    // jedem Auflösen fällt die Karte.
    _perfGpuResolveKick() {
        const st = this.state;
        const r = st.renderer;
        if (!r || r._isHeadlessNull || !st.rendererReady || st._deviceLost) return;
        if (this._gpuTsPending) return;
        if (!r.backend || r.backend.trackTimestamp !== true) return;
        if (typeof r.resolveTimestampsAsync !== "function") return;
        const jetzt = performance.now();
        if (jetzt - (this._gpuTsKickMs || -Infinity) < AnazhRealm.PERF_GPU_TS_TAKT_MS) return;
        this._gpuTsKickMs = jetzt;
        this._gpuTsPending = true;
        try {
            r.resolveTimestampsAsync("render").then(
                (v) => {
                    this._gpuTsPending = false;
                    const pool = r.backend.timestampQueryPool && r.backend.timestampQueryPool.render;
                    if (pool && pool.timestamps) {
                        v -= this._gpuPassFalten(pool.timestamps, pool.frames); // je Pass, bevor die Karte fällt; ohne Strecken
                        pool.timestamps.clear();
                    }
                    if (Number.isFinite(v) && v >= 0) {
                        this._gpuTsLast = v;
                        this._gpuTsAtMs =
                            typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
                    }
                },
                () => {
                    this._gpuTsPending = false; // Reject fail-soft — der Proxy bleibt die Quelle
                }
            );
        } catch (_e) {
            this._gpuTsPending = false; // synchroner Wurf fail-soft (fremde/alte Renderer-Formen)
        }
    }

    // PID-Regler: δ = Ist − Soll (Frame-Zeit), Velocity-Form auf `loadScale` ∈ [0..1] — loadScale
    // trägt das Integral-Gedächtnis (glatt), die Sättigung [0,1] ist das Anti-Windup.
    // err>0 (zu teuer) → loadScale fällt → drosseln; err<0 (Luft) → loadScale steigt → relax.
    _nexusPerfRegulate(dtSec) {
        const st = this.state;
        const sense = st.perfSense;
        if (!sense || st.perfRegulator === false) return;
        const dt = Math.max(0.004, Math.min(0.1, dtSec || 0.016));
        // Totband: EIN Sollwert für Wachsen UND Drosseln parkt den Fixpunkt exakt am Anschlag (≈59 fps).
        // Darum zwei Schwellen, EIN Regler: drosseln erst über der Decke (`throttleMs`, ≈59 fps), wachsen
        // nur unter `growMs` = Decke − PERF_HEADROOM_MS (≈77 fps); dazwischen err=0 → halten.
        const throttleMs = Number.isFinite(st.perfTargetMs) ? st.perfTargetMs : AnazhRealm.PERF_TARGET_MS;
        const growMs = Math.max(1, throttleMs - AnazhRealm.PERF_HEADROOM_MS);
        let err; // skaleninvariant; 0 im Totband
        // DER LADESCHIRM MISST NICHTS (K60-3): unter dem Lade-Takt zeigt kein Frame die Welt — sein Abstand ist die Kadenz des
        // Lade-Bilds (LADE_BILD_MS), seine Last die Erst-Zeichnung, nie die Last des Spiels. Das Integral hält, der Seed trägt das
        // erste Weltbild; gemessen wird ab dem ersten Frame, der die Welt zeigt. Prüfung K60-3 Runde 2 (Radeon kalt): der PID
        // trieb loadScale an 500-ms-Lade-Bildern auf 0 (gate:regler-sim S7: 0 statt Seed 0,7).
        // DAS STANDBILD MISST NICHTS (erleben.bild.kamera S1, `standbild`): seine Bilder zeichnen in Skala 1 und mitteln
        // STANDBILD_MITTEL Bilder — ihr Abstand ist der Preis des Fotos, nie die Last des Spiels; das Integral hält.
        // DIE WERKBANK DROSSELT DIE WELT NICHT (takt1): der Regler regelt auf die Bildzeit der WELT (`weltMs`, `_uhrFalten`: das
        // Bild ohne den Rest und ohne die Skripte eines Tauschs) — was ein Akt der Werkbank, ein Tausch oder ein fremder Hörer kostet,
        // kann keine Stellgröße der Welt heilen; bis hier nahm er jedes ms des Bilds und drosselte die Welt für ihre Abnahme
        const ms = Number.isFinite(sense.weltMs) ? sense.weltMs : sense.frameMs;
        if (this._ladeTakt() || this._standbildWunsch) err = 0;
        else if (ms > throttleMs)
            err = (ms - throttleMs) / throttleMs; // zu langsam → drosseln (loadScale ↓)
        else if (ms < growMs)
            err = (ms - growMs) / growMs; // Kopfraum → wachsen (loadScale ↑)
        else err = 0; // Totband → halten
        const K = AnazhRealm.PERF_PID;
        // velocity-PID: Δu = Kp·Δe + Ki·e·dt + Kd·(e−2e'+e'')/dt → loadScale −= Δu
        const dErr = err - sense.pidPrevErr;
        const du = K.p * dErr + K.i * err * dt + K.d * (dErr / dt) * 0; // D klein gehalten (Rauschen)
        sense.pidPrevErr = err;
        sense.loadScale = Math.max(0, Math.min(1, sense.loadScale - du));
        this._nexusPerfActuate(sense);
    }

    // DER RAND AM SCHIRM (lod.K5; einheit18: die EINE Ableitung am Auge, foundry-core `LOD_AUGE.rand`): der Abstand, an dem ein
    // System von seiner nahen Form in die ferne wechselt — `laub` die Saat des Walds, `bau` die Mesh-Zone der Bauten, `stadt` der
    // Satz eines Hauses der Stadt, `ware` die Kisten der Stände, `leib` der Nah-Kreis der Leute. Die Zeile steht im Kern (Meter am
    // Schirm des Solls) und folgt der Brennweite des Schirms, der zeichnet — nie gröber als am Soll: ein kleinerer Schirm staucht
    // keinen Rand (ein Körper von 1 m trägt am Rand des Laubs bei 1080 Zeilen 2,9 px, bei 600 noch 1,6 px), kein Regler und keine
    // Bildrate legen ihn um (Lehre 13). Bis hier trug jedes System seine Meter selbst (ARCH_QUALITY_RADIUS_MAX 150,
    // PERF_FOLIAGE_RADIUS_MAX 240, STADT_FERNE.nahM/planM 300, BESTAND_BILD.nahM 60, BEWOHNER.nahM 8), gleich an welchem Schirm
    // und unter welchem Fernglas. Ohne Zeichenpuffer (Null-Renderer, Boot) der Schirm des Solls.
    // (gemerkt je Schirm, Sichtfeld und Tafel: der Satz-Horizont jedes Baus fragt ihn je Takt)
    _randSchirm(art) {
        const T = AnazhRealm.LOD_SCHIRM;
        const zeilen = this.state.renderer && this._schirm ? this._schirm().hoehe : 0;
        const fov = AnazhRealm._sichtfeldGrad;
        let M = this._randMerk;
        if (!M || M.T !== T || M.z !== zeilen || M.fov !== fov)
            M = this._randMerk = { T, z: zeilen, fov, je: Object.create(null) };
        const v = M.je[art];
        if (v !== undefined) return v;
        const K = AnazhRealm._stufeKern();
        const fSoll = K.brennweite(T, 0, AnazhRealm.KAM_FOV_GRAD);
        return (M.je[art] = K.rand(T, art, AnazhRealm._brennweite(zeilen), fSoll, AnazhRealm._kernPflichtBruch));
    }

    // DER LAUB-RAND (m) — EIN GESETZ, kein Zustand (w28-nadel-bestand): der Haushalt des Laubs (`_randSchirm`), gekappt an der
    // Außenkante des gebauten Rings (`_activeRingRadius`: die Vegetation wächst MIT dem Boden, nie voraus — sonst bepflanzte der
    // Boot einen fernen Karten-Ring vor dem Gelände); ohne Zeichenpuffer (der Null-Renderer, der Boot vor dem Renderer) der Haushalt
    // ganz. EIN Leser für die Saat der Chunks, ihren Wuchs, die Streu und die Grenze der Fern-Krone (die Karte eines Wurfs steht
    // bis an ihren eigenen Horizont, `_archKartenHorizont`). DER TÄTER (Radeon und GTX 1050, Mess-Wiese, main a71e06c7): der Rand war `state.foliageRadius`, den
    // nur der Regler (`_nexusPerfActuate`) um 2,5 m je Takt zum Ziel schob — jede Probe hält den Regler (`__weltStehtNach`), und
    // im Fenster 1920 × 1080 stand die Saat bei 129,6 m (dem Boot-Ring), 53 von 81 Chunks warteten für immer: 565 statt 1 416 Bäume,
    // der Nadel-Bestand hinter dem Waldmantel fehlte (gate:laub-kante „Baum ohne Stufe“). Das TEMPO der Saat trägt ihr Takt
    // (`_tickFoliageGrowth`: nah zuerst, über dem Budget ein Chunk je WUCHS_DROSSEL_MS; `_tickSaat` unter der Frist), nie der Rand.
    _laubRand() {
        const st = this.state;
        const haushalt = this._randSchirm("laub");
        if (!st.renderer || st.renderer._isHeadlessNull) return haushalt;
        const ring =
            st._activeRingRadius != null ? st._activeRingRadius : Math.max(1, Math.min(12, st.chunkRingRadius || 4));
        return Math.min(haushalt, (ring + 1) * this._voxelChunkConfig().span);
    }

    // AKTUIEREN — die EINE Stelle für ALLE Qualitäts-Stellgrößen: loadScale × Kosten-Anteil je
    // Subsystem. Das TEUERSTE regelbare Subsystem (Architektur/Streaming/Wasser, aus dem gemessenen
    // Sense) gibt ZUERST nach. loadScale=1 → alle Stellgrößen auf Maximum.
    _nexusPerfActuate(sense) {
        const st = this.state;
        const ls = sense.loadScale;
        const p = sense.phase;
        // Die drei regelbaren Domänen + ihre gemessene Last. Die GPU-Last des Bilds zählt zur Architektur (Dichte, Strahlen
        // und Schatten-Intervall skalieren sie): `p.render` ist nur CPU-Zeit — ohne sie drosselte der Regler das Streaming,
        // während der Schatten-Pass ungebremst lief. ER LIEST DIE GEMESSENE GPU-ZEIT (w28-takt-frist, `p.gpuMs`: der
        // timestamp-query des letzten Bilds, sonst der Proxy Bild − ΣCPU, `_perfGpuSample`) — bis hier einen zweiten Maßstab
        // daneben, Befehle × 0,011 ms: bei 78–126 Befehlen ~1 ms, wo die Radeon 6,8–8,3 ms maß (Wiese und Dorf, 14.11.).
        const cArch = (p.archCulling || 0) + (p.render || 0) + (p.gpuMs || 0);
        const cStream = p.streaming || 0;
        const cWater = p.waterIso || 0;
        const tot = cArch + cStream + cWater + 1e-6;
        const maxShare = Math.max(cArch, cStream, cWater) / tot;
        // eff(c): 1 = unangetastet, ls = voll gedrosselt. Das teuerste Subsystem
        // (share == maxShare) trägt (1−ls) VOLL; billigere nur anteilig.
        const eff = (c) => {
            if (maxShare < 1e-6) return ls; // keine Last-Info → uniform drosseln
            const rel = c / tot / maxShare; // ∈ [0..1], 1 = das teuerste
            return Math.max(0, Math.min(1, 1 - (1 - ls) * rel));
        };
        const cl = (v) => Math.max(0, Math.min(1, v));
        const lerp = (a, b, t) => a + (b - a) * cl(t);
        const L = AnazhRealm.PERF_LEVERS;
        // (das Wasser zählt als Last in die Anteile, trägt aber keinen Hebel mehr: sein Budget ist der Rest der EINEN Frist)
        // DIE LAUB-DICHTE KAUFT CPU-ZEIT (bild-diaet 1, Inventur der Bremsen): sie folgt der Bildzeit, nicht der GPU-Zeit. Gemessen an
        // 4496 (Radeon, Dorf, 7.12.): als die Dichte nur der GPU folgte, wuchs das Laub 403 k → 637 k Dreiecke und das Zeichnen der
        // Szene auf der CPU 14,7 → 158 ms je Bild — jedes Blatt ist ein Draw-Eintrag der CPU, bevor es Füllung der GPU ist.
        const effArch = eff(cArch),
            effStream = eff(cStream);
        // Frame über Budget = gemessene Frame-ZEIT über dem Drossel-Sollwert (nie ein Draw-Call-Proxy,
        // der Welt-Größe mit Render-Druck verwechselt). Steuert NUR sichtbare Deko-Arbeit (Laub-Wachstum/
        // Dichte/Dünnen); das Streaming (= Bewegung) bleibt unangetastet.
        // Unter dem Ladeschirm zeigt kein Frame die Welt (`_ladeTakt`): kein Frame reißt ein Budget; im Nachlauf des ersten
        // Bilds (`_nachlaufTakt`, B3d) baut die Welt hinter dem Spieler wie unter ihm.
        st._frameOverBudget =
            !this._ladeTakt() &&
            st._nachlauf == null &&
            sense.frameMs > (Number.isFinite(st.perfTargetMs) ? st.perfTargetMs : AnazhRealm.PERF_TARGET_MS);
        // DER RAND AM SCHIRM (lod.K5): Laub- und Architektur-Radius sind Wechsel-Abstände — die Karte des Walds an das Fern-Feld,
        // die Mesh-Zone der Bauten an ihre Fernform — und folgen dem Schirm und dem Haushalt (`_randSchirm`), nie der Bildrate:
        // bis w3v-lod lagen sie bei lerp(MIN, MAX, effArch), der Wald-Rand wanderte unter Last zwischen 70 und 240 m (Pop und
        // Regler zugleich). Der PID regelt die Qualität — Dichte, Schatten, Strahlen —, nie den Rand; den Bau-Durchsatz trägt seit
        // w25-stadt-takt-4 die EINE Frist der Bau-Arbeit (`tickArchitectureCulling`), kein Zähler je Takt.
        const archZiel = this._randSchirm("bau");
        // Der Laub-Rand ist kein Stellglied (`_laubRand`, das Gesetz). Headless (Null-Renderer): die Dichte voll.
        if (st.renderer && st.renderer._isHeadlessNull) {
            st.architectureCullingRadius = archZiel;
            st._foliageDensityScale = 1;
        } else {
            // Die Wand der Dichte: sie wächst nur nach PERF_FOLIAGE_GROW_RUHE_S Sim-Sekunden ohne Über-Budget (Sim-Zeit via
            // sense.frameMs, nie Wanduhr — gate:regler-sim bleibt deterministisch); auch echtes gpuMs über der Decke setzt die
            // Ruhe-Uhr zurück (nur Quelle "echt" — der Proxy lügt bei Stalls); sie schrumpft erst ab dem Totband.
            const _gpuVoll =
                sense.gpuQuelle === "echt" &&
                sense.phase &&
                Number.isFinite(sense.phase.gpuMs) &&
                sense.phase.gpuMs > (Number.isFinite(st.perfTargetMs) ? st.perfTargetMs : AnazhRealm.PERF_TARGET_MS);
            if (st._frameOverBudget || _gpuVoll) this._folRuheSec = 0;
            else this._folRuheSec = (this._folRuheSec || 0) + Math.min(0.3, (sense.frameMs || 17) / 1000);
            const _frRuhig = (this._folRuheSec || 0) >= AnazhRealm.PERF_FOLIAGE_GROW_RUHE_S;
            // DIE WAND der Laub-Dichte (die Ränder folgen dem Schirm, sie atmen nicht mehr): wo der Regler mitten in seiner
            // Spanne steht, pendelte sie je Takt um ihr Ziel (+Schritt, −2 Schritte; OMEN, V18.538, Regler frei: Wechsel in 0,52
            // der Frames). Jeder Wechsel weckte über den Stand-Stempel jeden Fege-Takt zu einer vollen Runde über den Bestand
            // (Stufen-Wahl 299 Einheiten je Frame statt 34) und über `uLodPerf` die Lage jedes Passes (die Satz-Wahl und
            // die Höhlen-Sicht rechneten je Pass neu) — CPU-Takt p95 4,8 → 11,7 ms. Das Totband ist ein Anteil ihrer Spanne
            // (PERF_FOLIAGE_DICHTE_TOTBAND).
            const wand = (cur, ziel, schritt, totband, darfWachsen) =>
                cur < ziel
                    ? _frRuhig && darfWachsen
                        ? Math.min(ziel, cur + schritt)
                        : cur
                    : ziel < cur - totband
                      ? Math.max(ziel, cur - schritt * 2)
                      : cur;
            st.architectureCullingRadius = archZiel; // der Architektur-Radius steht immer am Rand
            // Kapazitäts-gewachsene Dichte: `_foliageDensityScale` skaliert die Instanz-Zahl je Zelle (die Last-Dichte der
            // Nah-Streu, `_nahStreuKachel`) → unter Last weniger Dreiecke. Kaltstart-Wand: das Laub ist ~90 % der GPU-Last,
            // die leere Start-Welt hat aber Luft — wüchse die Dichte da, buken die ersten Chunks DICHT (Freeze). Solange die
            // Welt STREAMT (Rückstau), wächst sie nicht: Start-Chunks backen an PERF_FOLIAGE_DENSITY_MIN.
            const fdMin = AnazhRealm.PERF_FOLIAGE_DENSITY_MIN;
            const fdCur = st._foliageDensityScale != null ? st._foliageDensityScale : fdMin;
            const streamBusy = !!(st.voxelMeshPending && st.voxelMeshPending.size > 0);
            st._foliageDensityScale = wand(
                fdCur,
                lerp(fdMin, 1, effArch),
                AnazhRealm.PERF_FOLIAGE_DENSITY_GROW_STEP,
                AnazhRealm.PERF_FOLIAGE_DICHTE_TOTBAND * (1 - fdMin),
                !streamBusy
            );
        }
        // DIE AUFLÖSUNG IST KEIN STELLGLIED DIESES REGLERS (K50): der PID regelt sie nie je Bild. Die Szene rendert in der EINEN
        // Szenen-Skala (`_szeneSkalaWirk`): der Wert des Spielers, sonst die am Gerät eingemessene (`_szeneSkalaMessen`, höchstens
        // ein Schritt je 10-s-Fenster; der Wechsel ist sicher — 70 Wechsel unter lebenden Bündeln ohne GPU-Fehler an der Radeon,
        // w28-bild-preis, wo realloc-tod 20.07. die Destroyed-Klasse fand). Der Regler trägt die Pixel-Kappe der Geräte-Klasse
        // (`_applyRenderScale`).
        if (!(st.renderer && st.renderer._isHeadlessNull)) this._applyRenderScale();
        // DIE SCHATTEN-REICHWEITE IST EIN RAND, kein Stellglied (w14-lod-uebergang): sie steht, wo der Spieler sie setzt
        // (`atmosphere.shadowRange`, `setShadowRange`). Bis hier zog der Regler sie zwischen 100 m und der Decke in 6-m-Stufen —
        // jede Stufe legte `maxFar` und mit ihm den Saum und den Rast jeder Kaskade neu (`_kaskadenSaum`, `_kaskadeSchritt`), die
        // Texel der Kaskade 15–108 m sprangen, und die Schatten der ganzen Wiese wechselten im Stand (lod.K2#1, Radeon, Uhr
        // gehalten: 6 600–7 800 Pop-Pixel je Schritt mit dem Regler, 550–660 ohne ihn).
        // DIE LICHT-SCHÄFTE SIND KEIN STELLGLIED (sonnenbahn): ihr Pegel ist Licht (`GODRAY.pegel` × `_godrayFrameGate` × Sonne
        // im Bild, `_loopRender`). Bis hier zog der Regler ihn mit `effArch` zwischen 0 und 0,8 — die Stufe kostet aber nur, wenn
        // sie zeigt (`nurBeiStaerke`: 0 oder 20 Abtastungen je Pixel), dazwischen sparte er nichts und pumpte das Bild mit der
        // Bildzeit: GTX 1050, Mess-Wiese Ego, Uhr 0,72, die Sonne im Blick — Y 0,1089 … 0,1200 (0,14 EV) bei gleicher Uhr,
        // Kamera und Belichtung, je nach Stand des Reglers; die Tag-Achse riss dort (SPRUNG wiese −0,15 EV, c2e77db1).
        // Streaming ist RÜCKSTAU-getrieben, nicht fps-getrieben: bei Bau-Rückstau MAX Budget — sonst
        // drosselte der PID genau den Bau, der das hohe frameMs erzeugt (er pendelt, das Laden stockt).
        // Die Qualität (Cull/Schatten/Wasser) regelt der PID weiter; der per-Frame-Zeit-Deckel schützt vor
        // Einzel-Spikes, bremst aber nicht den Durchsatz.
        const streamBacklog = st.voxelMeshPending ? st.voxelMeshPending.size : 0;
        // Streaming ist heilig: die Bewegung lebt vom Terrain-Laden, es wird NIE vom Render-Druck
        // gedrosselt. Rückstau → volles Budget, sonst der eigene gemessene Last-Anteil. Nie an die
        // Draw-Call-ZAHL koppeln — sie misst die Welt-Größe (konstant hoch), nicht transienten Druck.
        const streamEff = streamBacklog > 0 ? 1 : effStream;
        st._voxelStreamBudgetMs = lerp(L.streamBudgetMs[0], L.streamBudgetMs[1], streamEff);
        st._voxelStreamMaxPerFrame = Math.round(lerp(L.streamMaxPerFrame[0], L.streamMaxPerFrame[1], streamEff));
        if (!st.atmosphere) st.atmosphere = {};
        // Schatten-Update-Intervall (V18.264): der Schatten-Pass ist ein zweiter
        // Voll-Render → unter Render-/Architektur-Last seltener neu rendern (auch bei
        // Bewegung). render zählt zur Architektur-Domäne → effArch trägt es.
        st._shadowMinInterval = lerp(L.shadowMinInterval[1], L.shadowMinInterval[0], effArch);
    }

    // Produktions-Kosten-Schätzung: was das Erzeugen von n Einheiten an Frame-Zeit kostet (ms/Frame
    // aus dem gemessenen Sense) — der Nexus entscheidet VOR dem Spawn/Bau.
    _estimatePerfCost(kind, n = 1) {
        const sense = this.state.perfSense;
        if (!sense) return 0;
        const per =
            kind === "creature"
                ? sense.perCreatureMs
                : kind === "chunk"
                  ? sense.perChunkBuildMs
                  : kind === "frame"
                    ? sense.frameMs
                    : 0;
        return Math.max(0, per) * Math.max(0, n);
    }

    // Holz-Wahl: URL ?holz= schlägt localStorage schlägt AUTO (Adapter-Info: Software-Renderer →
    // kienspan; sonst die Messung des Geräts, `_holzGemessen`). Läuft VOR dem Renderer-Bau (init) — der Adapter wird billig vorab befragt.
    // Gibt den Profil-Namen zurück, nie null.
    async _holzWahl() {
        const P = AnazhRealm.HOLZ_PROFILE;
        // DIE EINE ADAPTER-FRAGE (F1): die Holz-Wahl und die Grenzen des Geräts (`_rendererGeraet`, G1) lesen DENSELBEN Adapter,
        // gefragt, wie r184 ihn für das Gerät fragt (`featureLevel: "compatibility"`, WebGPUBackend.init) — eine andere Frage
        // könnte einen Adapter mit anderen Grenzen liefern, und `requestDevice` scheiterte an der geforderten Grenze. Bis F1
        // fragten Holz-Wahl, Renderer-Bau und r184 dreimal. Antwortet keiner binnen 4 s, ist er null — und das ist LAUT (G1): die
        // Grenzen des Geräts (`_rendererGeraet`) fielen sonst still auf den Standard (16 Texturen je Stufe), der Fern-Ring fehlte.
        this._adapter = null;
        try {
            if (typeof navigator !== "undefined" && navigator.gpu && !AnazhRealm._forceWebGL()) {
                const FRIST = Symbol("frist");
                const a = await Promise.race([
                    navigator.gpu.requestAdapter({ featureLevel: "compatibility" }),
                    new Promise((res) => setTimeout(() => res(FRIST), 4000)),
                ]);
                if (a === FRIST)
                    this._bruchMelden(
                        "GERÄTE-GRENZEN: der Adapter antwortet nicht binnen 4 s — das Gerät fährt die Standard-Grenzen " +
                            "(16 Texturen je Stufe), ein Stoff darüber sagt ab (PIPELINE-ABSAGE)"
                    );
                else this._adapter = a;
            }
        } catch (e) {
            this._bruchMelden(`GERÄTE-GRENZEN: der Adapter ließ sich nicht befragen (${(e && e.message) || e})`, e);
        }
        try {
            const url = typeof location !== "undefined" ? new URLSearchParams(location.search).get("holz") : null;
            if (url && P[url]) {
                this.state._holzExplizit = true; // GPU-WAL 20.07.: explizite Wahl schlägt die Klassen-dpr-Kappe
                return url;
            }
        } catch (_e) {
            /* location kann in Workern fehlen */
        }
        try {
            const stored = typeof localStorage !== "undefined" ? localStorage.getItem("anazhHolz") : null;
            if (stored && P[stored]) {
                this.state._holzExplizit = true;
                return stored;
            }
        } catch (_e) {
            /* Privacy-Modus */
        }
        // Gefragt wird das Gerät, das WIRKLICH zeichnet (K67): der WebGPU-Adapter, wenn die Welt ihn bekommt — sonst der
        // WebGL2-Rückfall (r184 fällt ohne Adapter und unter dem forceWebGL-Hook auf GL), dessen Renderer-String. Vorher
        // fragte die Wahl nur den Adapter: auf dem Rückfall antwortete keiner, und eine Software-GL (swiftshader) fuhr
        // „voll" — der GPU-Prozess rasterte auf der CPU unter 200–400 % Last, und ein synchroner Programm-Bau wartete
        // 60–170 s auf ihn (gate:webgl-probe riss in 14 von 192 Läufen, die Stall-Akte der Boot-Lib nannte es).
        let sig = null;
        try {
            const a = this._adapter;
            if (a) {
                const info = a.info || {};
                sig = `${info.vendor || ""} ${info.architecture || ""} ${info.description || ""}`;
            }
            if (sig === null && typeof document !== "undefined") {
                const gl = document.createElement("canvas").getContext("webgl2");
                if (gl) {
                    const ext = gl.getExtension("WEBGL_debug_renderer_info");
                    sig = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
                    const los = gl.getExtension("WEBGL_lose_context");
                    if (los) los.loseContext();
                }
            }
        } catch (e) {
            this.log(
                `HOLZ-WAHL: das zeichnende Gerät ließ sich nicht befragen (${(e && e.message) || e}) — „voll"`,
                "WARN"
            );
        }
        if (sig !== null && /swiftshader|llvmpipe|lavapipe|software|cpu/.test(sig.toLowerCase())) return "kienspan";
        return this._holzGemessen();
    }

    // DAS HOLZ TRÄGT DAS GERÄT (werkbank2, 6.12.): jede Hardware fuhr „voll“ — die Hoffnung, nie das Gerät. Die Grenzen des
    // Adapters tragen keinen Grafikspeicher: Chrome stuft sie (MDN GPUSupportedLimits: Stufen statt Werte, gegen Fingerabdrücke),
    // Dawn kappt `maxBufferSize` auf NVIDIA bei 2 GiB (Dawn 4d0ebb4a, 20.02.2026) — die GTX 1050 mit 2 GB nennt dieselben Grenzen
    // wie eine 1060 mit 6 GB (gelesen an der Tür 4490: maxBufferSize 2 147 483 648, 48 Texturen je Stufe wie die Radeon 890M).
    // Was das Gerät trägt, sagt seine MESSUNG (`_szeneSkalaMessen`, die Ablage des Geräts): hielt es das Ziel selbst auf der
    // untersten Szenen-Stufe nicht, fährt es „nah“ (Ring 3, Schatten 110 m, kein Fern-Wasser), bis es die oberste wieder hält
    // (die Ablage `SZENE_SKALA_MESSUNG.holz`, die Hysterese über die ganze Leiter). Gelesen an der 1050 (Tür 4490, 6.12.): Skala
    // 0,5 gemessen, Holz voll, Bild p95 66–83 ms, die Seite 2,2 GB + GPU-Prozess 1,0 GB privat auf 8 GB — 18:53Z der Browser
    // tot (Abbild 0 B), 19:04Z das System eingefroren, 19:58Z init() ohne Device 537 s.
    _holzGemessen() {
        const M = AnazhRealm.SZENE_SKALA_MESSUNG;
        let roh = null,
            holz = null;
        try {
            if (typeof localStorage !== "undefined") {
                roh = localStorage.getItem(M.ablage);
                holz = localStorage.getItem(M.holz);
            }
        } catch (_e) {
            return "voll"; // Privacy-Modus: keine Ablage, kein gemessenes Gerät
        }
        const boden = Math.max(AnazhRealm.SZENE_SKALA_MIN, M.stufen[M.stufen.length - 1]);
        return holz === "nah" || (roh != null && Number(roh) <= boden) ? "nah" : "voll";
    }

    // Das gewählte Profil auf den State legen (Start+Deckel; der PID atmet darunter).
    _applyHolzProfil(name) {
        const prof = AnazhRealm.HOLZ_PROFILE[name] || AnazhRealm.HOLZ_PROFILE.voll;
        this.state._holzProfil = name;
        this.state._holzPixelCap = prof.pixelCap;
        this.state.chunkRingRadius = Math.min(this.state.chunkRingRadius || 4, prof.ring);
        if (!this.state.atmosphere) this.state.atmosphere = {};
        if (Number.isFinite(prof.shadowRange)) {
            this.state.atmosphere.shadowRange = Math.min(this.state.atmosphere.shadowRange || 170, prof.shadowRange);
        }
        if (prof.farWater === false) this.state.atmosphere.farWater = false;
        this.log(
            `HOLZ-PROFIL „${name}": Ring ≤${prof.ring} · Schatten ≤${prof.shadowRange} m · ` +
                `Fern-Wasser ${prof.farWater === false ? "aus" : "Standard"} · Pixel-Cap ${prof.pixelCap} ` +
                `(überschreibbar: ?holz=voll|nah|kienspan — die Nähe bleibt immer voll)`,
            "INFO"
        );
    }

    _applyRenderScale() {
        const st = this.state;
        const renderer = st.renderer;
        if (!renderer || renderer._isHeadlessNull || typeof renderer.setPixelRatio !== "function") return;
        const dprRaw = typeof window !== "undefined" && window.devicePixelRatio ? window.devicePixelRatio : 1;
        // Die Pixel-Kappe an die GPU (setPixelRatio) mit Dead-Band `_renderScaleApplied` —
        // setPixelRatio realloziert die Framebuffer, nie pro Frame. DPR-Kappe: Profil (kienspan 1) +
        // GERÄTE-KLASSE (konstant je Sitzung → feuert einmal beim Boot, kein Laufzeit-Flackern);
        // eine EXPLIZITE Holz-Wahl (?holz=/localStorage) schlägt die Klassen-Kappe.
        let klasseCap = 2;
        if (!st._holzExplizit) {
            const gp = typeof this._geraeteProfil === "function" ? this._geraeteProfil() : null;
            if (gp && gp.klasse === "schwach") klasseCap = 1.25;
            else if (gp && gp.klasse === "mittel") klasseCap = 1.5;
        }
        const dpr = Math.min(dprRaw, this.state._holzPixelCap || 2, klasseCap);
        const target = dpr;
        if (st._renderScaleApplied != null && Math.abs(target - st._renderScaleApplied) < 0.001) return;
        st._renderScaleApplied = target;
        try {
            renderer.setPixelRatio(target);
        } catch {
            /* setPixelRatio kann bei manchen Backends throwen — der Regler bleibt am Leben */
        }
    }

    // DER STREIFEN IN DER LEISTE (takt1; Schöpfer 5.12.: „ein panel mit performance über zeit … könnte das bild, ui auch weiter
    // überfüllen“): die Bildzeit der letzten STREIFEN_S Sekunden als Streifen am unteren Rand der Statusleiste — kein Pixel Breite
    // mehr, die Welt darunter frei; grau im Band (≤ PERF_BAND_MS, ISA-101: das Normale ruhig), darüber in der Farbe des Buchs, das
    // das Bild trug (`_buchFarbe`); der Tipp nennt die Bücher mit ms. Wie der Frame-Time-Graph von CapFrameX und PresentMon: die
    // Spitzen und ihr Verlauf statt der mittleren FPS. Er ersetzt das Panel (`_perfPanelRender`) und den Debug-Dump (`perf`).
    // Gezeichnet im Takt der Leiste (`updateStatusPanel`, 0,4 s) — nie bei verdecktem Reiter und nie, wenn die Leiste weicht.
    _bildStreifen() {
        if (typeof document === "undefined" || document.hidden || !document.body) return;
        if (document.body.classList.contains("im-spiel") || document.body.classList.contains("hud-hidden")) return;
        const fr = this.state.flightRecorder;
        const R = fr && fr.bildRing;
        const leiste = document.getElementById("statusbar");
        if (!R || !R.buch || !leiste) return; // ein Ring von vor der Buch-Uhr (ein Tausch des Reglers) trägt sein Buch erst ab dem nächsten Bild
        let cv = this._streifenEl;
        if (!cv || !cv.isConnected) {
            cv = this._streifenEl = document.createElement("canvas");
            cv.id = "bild-streifen";
            cv.style.cssText =
                "position:absolute;left:0;bottom:0;width:100%;height:7px;cursor:help;border-radius:0 0 4px 4px;pointer-events:auto";
            cv.addEventListener("mousemove", (ev) => this._streifenTipp(ev));
            leiste.appendChild(cv);
        }
        // die Breite liest das Layout nur, wenn das Fenster sich änderte (`clientWidth` erzwänge sonst je Zeichnung ein Layout)
        if (cv._fensterB !== window.innerWidth)
            ((cv._fensterB = window.innerWidth), (cv._W = Math.max(60, Math.round(cv.clientWidth || 0))));
        const W = cv._W;
        const H = 7;
        if (cv.width !== W) cv.width = W;
        if (cv.height !== H) cv.height = H;
        const ctx = cv.getContext("2d");
        if (!ctx) return;
        const jetzt = performance.now();
        const fenster = AnazhRealm.STREIFEN_S * 1000;
        const spalteMs = this._streifenMs && this._streifenMs.length === W ? this._streifenMs.fill(0) : (this._streifenMs = new Float32Array(W)); // prettier-ignore
        const spalteBuch = this._streifenBuch && this._streifenBuch.length === W ? this._streifenBuch.fill(null) : (this._streifenBuch = new Array(W).fill(null)); // prettier-ignore
        // der Ring läuft im Kreis: vom jüngsten Platz rückwärts, bis das Fenster endet (≈ 30 s Bilder statt des ganzen Rings)
        const L = R.t.length;
        for (let s = 1; s <= R.n; s++) {
            const k = (R.i - s + L) % L;
            const t = R.t[k];
            if (!(t > 0) || jetzt - t > fenster) break;
            const x = Math.min(W - 1, Math.max(0, Math.floor(((t - jetzt + fenster) / fenster) * W)));
            if (R.ms[k] > spalteMs[x]) ((spalteMs[x] = R.ms[k]), (spalteBuch[x] = R.buch[k]));
        }
        // EIN Bild-Puffer, EIN Wurf (`putImageData`): grau im Band, darüber das Buch in seiner Farbe — kein Pinsel je Spalte
        const img = this._streifenBild && this._streifenBild.width === W ? this._streifenBild : (this._streifenBild = ctx.createImageData(W, H)); // prettier-ignore
        const px = img.data;
        px.fill(0);
        const band = AnazhRealm.PERF_BAND_MS;
        const decke = AnazhRealm.STREIFEN_DECKE_MS;
        for (let x = 0; x < W; x++) {
            const ms = spalteMs[x];
            if (!(ms > 0)) continue;
            const b = spalteBuch[x];
            const [cr, cg, cb, ca] = ms > band && b ? this._buchFarbe(b) : AnazhRealm.STREIFEN_GRAU;
            const h = Math.max(1, Math.round(Math.min(1, ms / decke) * H));
            for (let y = H - h; y < H; y++) {
                const o = (y * W + x) * 4;
                px[o] = cr;
                px[o + 1] = cg;
                px[o + 2] = cb;
                px[o + 3] = ca === undefined ? 255 : ca;
            }
        }
        ctx.putImageData(img, 0, 0);
        // der Streifen gehört zum Preis des Sinns: die nächste Faltung zählt ihn (`_uhrFalten`)
        if (this._uhr) this._uhr.streifen = (this._uhr.streifen || 0) + (performance.now() - jetzt);
    }

    // DER TIPP DES STREIFENS (nur beim Zeigen): das Bild unter dem Zeiger mit seinem Buch, dazu die Bücher der Welt in ms je Bild
    _streifenTipp(ev) {
        const cv = this._streifenEl;
        const fr = this.state.flightRecorder;
        const R = fr && fr.bildRing;
        if (!cv || !R || !R.buch) return;
        const W = cv.clientWidth || 1;
        const fenster = AnazhRealm.STREIFEN_S * 1000;
        const ziel = performance.now() - fenster + (ev.offsetX / W) * fenster;
        let best = -1;
        let abstand = Infinity;
        for (let k = 0; k < R.n; k++) {
            const d = Math.abs(R.t[k] - ziel);
            if (R.t[k] > 0 && d < abstand) ((abstand = d), (best = k));
        }
        const zeilen = [];
        if (best >= 0)
            zeilen.push(
                this._t("kern.streifen-bild", { ms: R.ms[best].toFixed(0), buch: R.buch[best] || "—", vor: Math.round((performance.now() - R.t[best]) / 1000) }) // prettier-ignore
            );
        const L = this._leistung();
        for (const [b, ms] of L.buecher || []) zeilen.push(`${b} ${ms}`);
        zeilen.push(this._t("kern.streifen-fuss", { benannt: L.benannt_pct, sinn: L.sinn_ms }));
        cv.title = zeilen.join("\n");
    }

    // V18.472 — DER PERF-EXPORT (Schöpfer: „ein File, das ich im Chat zustellen kann"):
    // derselbe Flugschreiber-Trace, der an den save-server POSTet, als Download —
    // plus der Sekunden-Ring (der Verlaufs-Kontext des Panels). EINE Quelle, zwei Rohre.
    _exportPerfTrace() {
        try {
            const trace = this._flightRecorderBuildTrace();
            if (!trace) return null;
            const fr = this.state.flightRecorder;
            if (fr && fr.secRing && fr.secRingN > 0) {
                const N = fr.secRing.length,
                    n = fr.secRingN | 0,
                    out = new Array(n);
                for (let i = 0; i < n; i++) out[i] = +fr.secRing[(fr.secRingI - n + i + N) % N].toFixed(1);
                trace.sekundenRingMaxMs = out; // ältester → jüngster
            }
            // HITCH-TELEMETRIE (das-feld-zeichnet §5.1) — (b) der Heap-Delta-Ring reist
            // analog (DIESELBEN Indizes wie secRing — kein Zähler-Zwilling): MB je Sekunde,
            // scharfe Negativ-Zacken sind die Major-GCs (gcN zählt sie in memory.gcN).
            if (fr && fr.gcRing && fr.secRingN > 0) {
                const N2 = fr.gcRing.length,
                    n2 = Math.min(fr.secRingN | 0, N2),
                    out2 = new Array(n2);
                for (let i = 0; i < n2; i++) out2[i] = +fr.gcRing[(fr.secRingI - n2 + i + N2) % N2].toFixed(2);
                trace.sekundenRingHeapDeltaMB = out2; // ältester → jüngster
            }
            // Stillstand-Müll: Median des Heap-Wachstums über Sekunden, in denen der Spieler STAND und kein
            // Major-GC fiel (reiner Loop-Müll, Ziel ≈ 0). Nur mit echtem Speicher-Signal (sonst ein falsches
            // 0.00 auf Firefox/Safari) und ohne Stall-Slots (ein >1-s-Frame faltet mehrere Sekunden in einen).
            if (fr && fr.gcRing && fr.stillRing && fr.secRingN > 0 && Number.isFinite(fr._heapLast)) {
                const N3 = fr.gcRing.length,
                    n3 = Math.min(fr.secRingN | 0, N3);
                const still = [];
                for (let i = 0; i < n3; i++) {
                    const idx = (fr.secRingI - n3 + i + N3) % N3;
                    const d = fr.gcRing[idx];
                    if (fr.stillRing[idx] === 1 && d > -8 && fr.secRing[idx] < 1000) still.push(d);
                }
                if (still.length >= 5) {
                    still.sort((a, b) => a - b);
                    trace.stillstandMuellMBProS = +still[Math.floor(still.length / 2)].toFixed(2);
                    trace.stillstandSekunden = still.length;
                }
            }
            trace.exportiertAm = new Date().toISOString();
            const name =
                "anazhRealmPerf-V" + AnazhRealm.VERSION + "-" + trace.exportiertAm.replace(/[:.]/g, "-") + ".json";
            const json = JSON.stringify(trace, null, 1);
            if (typeof document !== "undefined" && typeof Blob !== "undefined" && typeof URL !== "undefined") {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
                a.download = name;
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 5000);
            }
            return { name, bytes: json.length };
        } catch (_e) {
            return null;
        }
    }

    // DER FLUGSCHREIBER: hält die N schlimmsten Frames der Sitzung mit vollem Kontext und reicht sie
    // als anazhRealmPerf.json an den save-server (dasselbe Rohr wie der State-Save) — headless und
    // swiftshader sehen die echte GPU-Last nie. Kein Regler, keine Verhaltensänderung. Schlüsselwert je
    // Frame ist die LÜCKE frameMs − Σ(CPU-Phasen) ≈ GPU/Present-Zeit.
    _flightRecorderInit() {
        const now = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
        const fr = {
            startedAt: now,
            frames: 0,
            sumFrameMs: 0,
            maxFrameMs: 0,
            // grobe Frame-Zeit-Verteilung: <17 / 17-33 / 33-50 / 50-100 / 100-200 / >200 ms
            buckets: [0, 0, 0, 0, 0, 0],
            overBudget: 0,
            worst: [], // die schlimmsten N Frames (absteigend), mit vollem Kontext
            device: this._flightRecorderDevice(),
            memSeries: [], // V18.294 — Leck-Detektor: Heap + Sammlungs-Größen über Zeit
            probeAt: -Infinity, // die letzte Leck-Probe (`_flightRecorderMemProbe`, im Leerlauf)
            probeOffen: false,
            _leakAnnounced: false,
            _announced: false,
            // HITCH-TELEMETRIE (das-feld-zeichnet §5.1) — die vier Hitch-Summen der
            // Sitzung (kumulativ, ab 0 — die Linse liest sie IMMER numerisch):
            ltN: 0, // (a) LongTasks gesamt (Anzahl)
            ltMs: 0, // (a) LongTasks gesamt (ms)
            ltMaxMs: 0, // (a) längste LongTask der Sitzung (ms)
            gcN: 0, // (b) scharfe Heap-Abfälle < −8 MiB je Sekunde ≈ Major-GC
            pipesN: 0, // (c) neue Pipeline-Compiles gesamt (caches.size-Wachstum)
            upBytes: 0, // (d) Upload-Bytes gesamt (queue.writeBuffer-Tap)
        };
        // die Ohren der Buch-Uhr (longtask, long-animation-frame) setzt `_uhrOhren` am Kopf des Takts, auch nach einem Tausch
        const PerfObs = typeof window !== "undefined" ? window.PerformanceObserver : undefined;
        // DAS BEDIENUNGS-OHR (spielgang.K3): die Event-Timing-API misst jede Interaktion des Spielers (Eingabe bis zum
        // nächsten gemalten Bild); je Interaktion (interactionId) zählt ihr längstes Ereignis, die INP liest
        // `_bedienungInp`. Fehlt der Entry-Typ, bleibt die INP ungemessen (null), nie 0.
        if (!this._inp && typeof PerfObs === "function") {
            try {
                const je = new Map();
                const obs = new PerfObs((l) => {
                    for (const e of l.getEntries())
                        if (e.interactionId)
                            je.set(e.interactionId, Math.max(je.get(e.interactionId) || 0, e.duration));
                    while (je.size > AnazhRealm.INP_FENSTER) je.delete(je.keys().next().value);
                });
                obs.observe({ type: "event", durationThreshold: 16, buffered: true });
                this._inp = { je, n0: 0 };
            } catch {
                this._inp = null;
            }
        }
        // DER AUSZUG NUR AUF ANFORDERUNG (stadt-takt): der Takt füllt Ring und Stocker-Liste, die Auswertung
        // (`_flightRecorderBuildTrace`: Heap-, Bündel- und Stoff-Zensus über die Szene) läuft, wenn der Spieler die Seite
        // verlässt oder versteckt, und im Download (`perf`) — nie im Spiel. Vorher baute der Takt sie alle 4 s: am Messort
        // stadt 7,7 ms je Takt ab p95 (Radeon echt).
        if (typeof window !== "undefined" && window.addEventListener) {
            const flush = (final) => {
                try {
                    this._flightRecorderSave(final);
                } catch {
                    /* der Flugschreiber darf nie stören */
                }
            };
            window.addEventListener("pagehide", () => flush(true));
            if (typeof document !== "undefined" && document.addEventListener) {
                document.addEventListener("visibilitychange", () => {
                    if (document.visibilityState === "hidden") flush(false);
                });
            }
        }
        return fr;
    }

    // ═══ DAS GERÄTE-PROFIL — EINE QUELLE (Telemetrie UND Regler-Seed) ═══
    // Liest cores/deviceMemory/dpr + GPU-Adapter-Info und urteilt eine grobe Klasse
    // (schwach/mittel/stark) + den loadScale-Prior — nie ein Urteil, der PID bleibt Richter; ein
    // schwaches Gerät zahlt so nicht den Überlast-Einbruch des optimistischen Kaltstarts.
    // Memoisiert erst, wenn die Adapter-Info da ist (Renderer-Init async).
    _geraeteProfil() {
        if (this._geraeteProfilMemo) return this._geraeteMessungIn(this._geraeteProfilMemo);
        const nav = typeof navigator !== "undefined" ? navigator : {};
        const win = typeof window !== "undefined" ? window : {};
        const r = this.state.renderer;
        const cores = nav.hardwareConcurrency || 0;
        const memGb = nav.deviceMemory || 0;
        const dpr = win.devicePixelRatio || 1;
        let gpu = "";
        try {
            const info = r && r.backend && r.backend.adapter && r.backend.adapter.info;
            if (info) gpu = [info.vendor, info.architecture, info.description].filter(Boolean).join(" ").trim();
        } catch {
            /* Adapter-Info nicht freigelegt — kein Beinbruch */
        }
        const g = gpu.toLowerCase();
        // DIE KARTE WIRD GEMESSEN, NIE AM NAMEN (w28-bild-preis): bis hier hob ein Muster des Adapter-Texts (`rdna`, `gtx` …)
        // eine Karte zur Klasse „stark“. Gelesen an der Radeon 890M (main 2b826a89, werkbank --echt): r184 legt `backend.adapter`
        // nicht frei, `gpu` ist leer — jedes Gerät mit ≥ 8 Kernen stand als „mittel“, das Muster war tot. Der Text trägt nur noch,
        // was er WEISS: eine Software- oder Telefon-Rasterung und ein kleines Gerät (Kerne, Speicher) sind schwach, jedes andere
        // beginnt „mittel“; wie stark es ist, sagt sein Bild (`_szeneSkalaMessen` → `_geraeteMessungIn`).
        const software = /swiftshader|software|llvmpipe|basic render/.test(g);
        const mobil = /\b(arm|mali|qualcomm|adreno|imgtec|powervr|valhall)\b/.test(g);
        const klasse =
            software || mobil || (memGb > 0 && memGb <= 4) || (cores > 0 && cores <= 4) ? "schwach" : "mittel";
        // Der Seed ist die Klasse allein. Bis V18.531 zog ein Pixel-Zuschlag ab 4 MPix 0,1–0,2 ab — ein Schirm-Gesetz
        // VERKEHRT herum (ein größerer Schirm startete mit weniger Welt) und an `_schirm` vorbei (innerWidth·dpr). Die
        // Fill-Last des Schirms trägt die Klassen-Pixel-Kappe (`_applyRenderScale`), danach der PID.
        const seed = klasse === "stark" ? 1 : klasse === "schwach" ? 0.45 : 0.7;
        const profil = { klasse, prior: klasse, seed, cores, memGb, dpr, gpu };
        if (gpu) this._geraeteProfilMemo = profil; // erst mit Adapter-Wahrheit einfrieren
        return this._geraeteMessungIn(profil);
    }

    // DAS GEMESSENE IM PROFIL (w28-bild-preis): `skala` die eingemessene Szenen-Skala (null = ungemessen, es gilt SZENE_SKALA),
    // `messung` das letzte Fenster, die Klasse aus dem Bild — eine Stufe hinab „mittel“, zwei „schwach“, ungestuft der Prior
    // (der Seed des Reglers liest den Prior beim Boot, die Pixel-Kappe `_applyRenderScale` die gemessene Klasse).
    _geraeteMessungIn(profil) {
        const m = this._geraeteMessung;
        profil.skala = m ? m.skala : null;
        profil.messung = m ? m.fenster : null;
        profil.schritte = m ? m.schritte : [];
        profil.klasse =
            !m || m.ab === 0 ? profil.prior : m.ab >= 2 || profil.prior === "schwach" ? "schwach" : "mittel";
        return profil;
    }

    // DIE SZENEN-SKALA FOLGT DER GPU-ZEIT (bild-diaet 1; Schöpfer 7.12.: „bringt der auflösungsregler überhaupt etwas bei einem
    // webgpu system, oder dämpfen wir unser system“). Die Skala kauft nur Pixel-Arbeit der Karte — ihr Urteil liest darum die
    // GPU-Zeit je gezeichnetem Bild (die r184-Stempel jedes Render-Laufs ohne Einmal-Render, `_gpuPassFalten`), nie die Bildzeit,
    // die die CPU mitzählt. Epic, Dynamic Resolution (UE 5): die Skala folgt der GPU-Zeit gegen das Budget (FrameTimeBudget 33,3 ms)
    // mit 10 % Luft (TargetedGPUHeadRoomPercentage) — hier `zielMs` × (1 − `luft`) = 30,6 ms. Bis hier urteilte sie auf der
    // Bildzeit, „an die GPU gebunden“ hieß: die Leine hielt ≥ 50 % der Bilder und die CPU lag unter 75 % des Ziels — an der
    // Meister-Welt 4496 (Radeon 890M, Dorf, 7.12. 16:22) stand die Skala so auf 0,5 bei GPU 17,2 ms und Bild 79 ms (die Bücher
    // der CPU trugen das Bild), die Leine hielt 97 % der Bilder: ihr Warten ist kein Maß der Füllung. Und die eingemessene Stufe
    // lag beim Spieler (`anazh.szeneSkala.geraet`) und stand beim nächsten Laden — ein Gedächtnis ohne Schlüssel (Ort, Code-Stand,
    // Bücher der CPU): an 4496 trug es 0,5 in jede Sitzung. Jetzt beginnt jede Sitzung bei SZENE_SKALA und misst; der klare Fall
    // geht nach `abMs` (3 s). Die Stufe, die die Sitzung fand, schreibt sie weiter in die Ablage — die liest nur das Holz des Geräts
    // (`_holzGemessen`: unterste Stufe = „nah“).
    // Je Fenster von `fensterMs` gezeichneter Bild-Zeit EIN Urteil über das p95 der GPU-Zeit: über dem Budget → hinab bis zu der
    // Stufe, an der es hielte, wäre die GPU-Zeit ganz Füllung (× Pixel-Verhältnis); so tief, dass die Stufe darüber selbst als
    // ganze Füllung unter `aufAnteil` des Budgets bliebe → eine hinauf, bis zur vollen Auflösung (1). Ohne timestamp-query (Adapter ohne
    // das Merkmal) misst die Sitzung nicht: die Skala steht bei SZENE_SKALA, laut einmal im Log.
    _szeneSkalaMessen(frameMs) {
        const st = this.state;
        const r = st.renderer;
        const M = AnazhRealm.SZENE_SKALA_MESSUNG;
        let F = this._skalaFensterGpu;
        const gpu = this._gpuBilder ? this._gpuBilder.splice(0) : [];
        const uhr = !!(r && r.backend && r.backend.trackTimestamp === true);
        if (r && !r._isHeadlessNull && st.rendererReady && !uhr && !this._skalaOhneUhr) {
            this._skalaOhneUhr = true;
            this.log("SZENEN-SKALA: das Gerät trägt kein timestamp-query — die Skala misst nicht, sie steht bei " + AnazhRealm.SZENE_SKALA, "WARN"); // prettier-ignore
        }
        const ruht =
            !r ||
            r._isHeadlessNull ||
            !uhr ||
            !st._traa ||
            st.szeneSkala != null ||
            // eine andere Hand hält die Skala (eine Probe der Werkbank am Standard): ihre Bilder urteilen nicht das Gerät
            this._szeneSkalaWirk() !==
                (this._geraeteMessung && this._geraeteMessung.skala != null
                    ? this._geraeteMessung.skala
                    : AnazhRealm.SZENE_SKALA) ||
            st._nachlauf != null ||
            (st.voxelMeshPending && st.voxelMeshPending.size > 0) ||
            this._ladeTakt();
        // DAS FENSTER TRÄGT SEINE FORM IM NAMEN (4496, 7.12.: der Rücktausch fand das GPU-Fenster unter dem alten Namen und warf je
        // Bild „reading push“): `_skalaFensterGpu` ist das Gedächtnis DIESES Gesetzes; das Fenster der Bildzeit (`_skalaFenster`) des
        // Kopfs davor fällt, sobald es misst — ein Tausch in jede Richtung findet nur die eigene Form
        if (this._skalaFenster !== undefined) this._skalaFenster = undefined;
        if (ruht || !F) {
            this._skalaFensterGpu = ruht ? null : { gpu: [], summe: 0 };
            return;
        }
        for (const g of gpu) F.gpu.push(g);
        F.summe += frameMs;
        const budget = M.zielMs * (1 - M.luft);
        // DER FRÜHE ABSTIEG (w28-wiese-takt): einmal je Fenster, nach `abMs` Bild-Zeit und `abBilder` gemessenen Bildern, fragt die
        // Sitzung nur den klaren Fall — das `abQuantil` der GPU-Zeit über dem Budget. Jeder andere wartet das Fenster ab.
        const voll = F.summe >= M.fensterMs;
        const frueh = !voll && !F.frueh && F.summe >= M.abMs && F.gpu.length >= M.abBilder;
        if (!voll && !frueh) return;
        F.frueh = true;
        const q = (a, x) => {
            const s = a.slice().sort((u, v) => u - v);
            return s[Math.min(s.length - 1, Math.floor(x * s.length))];
        };
        if (frueh && !(q(F.gpu, M.abQuantil) > budget)) return;
        this._skalaFensterGpu = { gpu: [], summe: 0 };
        if (F.gpu.length < M.abBilder) return; // ein Fenster, dessen Stempel nicht kamen, urteilt nicht
        const p50 = q(F.gpu, 0.5),
            p95 = q(F.gpu, 0.95);
        const stufen = M.stufen.filter((s) => s >= AnazhRealm.SZENE_SKALA_MIN);
        const m =
            this._geraeteMessung ||
            (this._geraeteMessung = { skala: null, ab: 0, fenster: null, schritte: [], gezaehlt: 0 });
        m.gezaehlt++;
        const jetzt = m.skala == null ? AnazhRealm.SZENE_SKALA : m.skala;
        const i = stufen.indexOf(jetzt);
        // DER PREIS JE PIXEL (bild-diaet 2): jedes Urteil legt seine Stufe ab, aus zwei Stufen folgt GPU = fest + jeMP × Pixel
        const mod = this._pixelPreisMessen(m, jetzt, p50, p95);
        // die Prognose je Stufe: das Modell der Sitzung, ohne zweite Stufe die alte Annahme (ganz Füllung, p95 × Pixel-Verhältnis)
        const prog = (s) => (mod ? mod.fest95 + mod.fuell95 * s * s : p95 * (s / jetzt) ** 2);
        // was die billigste Stufe kostet: eine Stufe, die höchstens `kauftNichts` darüber liegt, kauft mit weniger Pixeln nichts
        const boden = prog(stufen[stufen.length - 1]) * (1 + M.kauftNichts);
        const traegt = (s, anteil) => prog(s) <= Math.max(anteil * budget, boden);
        let neu = jetzt;
        let probe = false;
        if (p95 > budget && i >= 0 && i + 1 < stufen.length) {
            // hinab bis zu der Stufe, an der die Prognose das Budget hielte — oder nur bis dahin, wo weniger Pixel noch Zeit kaufen
            let j = i;
            while (j + 1 < stufen.length && !traegt(stufen[j], 1)) j++;
            neu = stufen[j];
        } else if (p95 > budget) {
            // HINAUF NIE ÜBER DEM BUDGET (karte4, Epic Dynamic Resolution UE 5: die Skala steigt nur mit Luft unter dem Budget): an der
            // untersten Stufe über dem Budget bleibt die Sitzung dort — bis hier stieg sie 0,5 → 0,625 bei p95 34,9 > 30,6 ms (4496,
            // Markt, 9.12.), weil ein Modell aus Rauschen „fest“ sagte und jede Stufe gleich teuer prognostizierte
        } else if (i > 0 && traegt(stufen[i - 1], M.aufAnteil)) neu = stufen[i - 1];
        else if (!mod && i > 0 && !(m.jeStufe && m.jeStufe[stufen[i - 1]])) {
            // DIE PROBE: ohne zweite Stufe weiß die Sitzung nicht, ob weniger Pixel Zeit kaufen — EIN Fenster eine Stufe hinauf
            // (der frühe Abstieg nimmt sie nach `abMs` zurück, wenn sie das Budget reißt); danach urteilt das Modell
            neu = stufen[i - 1];
            probe = true;
        }
        const gebunden = p95 > budget;
        m.fenster = { p50: +p50.toFixed(1), p95: +p95.toFixed(1), budget: +budget.toFixed(1), gebunden, bilder: F.gpu.length, skala: jetzt }; // prettier-ignore
        if (neu === jetzt) return;
        // DER NERV AM SETZEN (karte4): mehr Pixel bei einer GPU über dem Budget ist der Bruch des Gesetzes — still, solange es hält
        const steigt = AnazhRealm.skalaSteigtUeberBudget(jetzt, neu, p95, budget);
        if (steigt)
            this._bruchMelden(`${steigt} · Täter: stamm/dirigent-regler.js _szeneSkalaMessen`, new Error("skala"));
        m.skala = neu;
        // die Spur der Schritte: nach dem wievielten Urteil (ein Fenster von fensterMs Bild-Zeit oder sein früher Abstieg) die
        // Sitzung ihre Skala fand
        m.schritte.push({ von: jetzt, nach: neu, fenster: m.gezaehlt });
        m.ab = Math.max(0, stufen.indexOf(neu) - stufen.indexOf(AnazhRealm.SZENE_SKALA)); // Stufen unter SZENE_SKALA (die Klasse, `_geraeteMessungIn`)
        // die Ablage des Geräts: nur das Holz liest sie (`_holzGemessen`) — die unterste Stufe setzt „nah“, die Stufe SZENE_SKALA und jede darüber nimmt es zurück
        if (typeof localStorage !== "undefined") {
            localStorage.setItem(M.ablage, String(neu));
            if (neu <= stufen[stufen.length - 1]) localStorage.setItem(M.holz, "nah");
            else if (neu >= AnazhRealm.SZENE_SKALA) localStorage.removeItem(M.holz);
        }
        this.log(
            `SZENEN-SKALA eingemessen: ${jetzt} → ${neu}, GPU je Bild p50 ${p50.toFixed(1)} ms · p95 ${p95.toFixed(1)} ms gegen ` +
                `das Budget ${budget.toFixed(1)} ms (${F.gpu.length} Bilder)` +
                (probe ? " · PROBE der Stufe darüber (der Preis je Pixel braucht zwei Stufen)" : "") +
                (mod ? ` · Preis je Pixel: fest ${mod.fest50} ms + ${mod.jeMP50} ms/MP, Füllung ${Math.round(mod.anteil50 * 100)} % (${mod.stufen} Stufen)` : ""), // prettier-ignore
            "INFO"
        );
    }

    // DER PREIS JE PIXEL (bild-diaet 2; Schöpfer 7.12.: „bringt der auflösungsregler überhaupt etwas … oder dämpfen wir unser
    // system“): je Stufe das letzte Urteil (p50 · p95 der GPU-Zeit je Bild), höchstens `modellMs` alt (ein anderer Ort trägt
    // einen anderen Preis); aus zwei Stufen die Gerade GPU = fest + fuell × s² (kleinste Quadrate über s²) — `fuell` ist die Zeit
    // der vollen Auflösung, die mit den Pixeln geht, `fest` die, die keine Skala kauft (Ecken, Schatten, Ausgabe in voller
    // Größe, Dreiecke kleiner als ein Pixel-Quad). Binks (Intel, Dynamic Resolution Rendering 2011): die Skala kauft nur den
    // Anteil, der mit den Pixeln geht — die Hochskalierung allein kostet ≈ 0,5 ms bei 0,71 auf 1280 × 720.
    _pixelPreisMessen(m, s, p50, p95) {
        const M = AnazhRealm.SZENE_SKALA_MESSUNG;
        const jetzt = performance.now();
        const je = m.jeStufe || (m.jeStufe = {});
        je[s] = { p50, p95, t: jetzt };
        const pkt = [];
        for (const k in je)
            if (jetzt - je[k].t <= M.modellMs) pkt.push([+k * +k, je[k].p50, je[k].p95]);
            else delete je[k];
        if (pkt.length < 2) {
            // EINE STUFE (A144: an der Radeon über dem Budget an der untersten Stufe stand der Preis nie — null): die Obergrenze je
            // gezeichnetem Megapixel (die ganze GPU-Zeit, als ginge sie mit den Pixeln — Binks 2011) und der Preis des Szenen-Passes
            // je Megapixel (`gpuPass.szene`, der Pass, der je Pixel seinen Stoff rechnet); die Gerade fest + fuell folgt der zweiten
            // Stufe, das Regler-Urteil liest weiter nur sie (`m.modell`)
            const c = this.state.renderer && this.state.renderer.domElement;
            const mpS = c ? (c.width * c.height * s * s) / 1e6 : 0;
            const PS = this.state.perfSense;
            const sz = PS && PS.gpuPass ? PS.gpuPass.szene : null;
            if (PS && mpS > 0)
                PS.pixelPreis = { stufen: 1, skala: s, mp: Math.round(mpS * 1000) / 1000, gpuJeMP50: Math.round((p50 / mpS) * 100) / 100, szeneJeMP: sz == null ? null : Math.round((sz / mpS) * 100) / 100 }; // prettier-ignore
            return (m.modell = null);
        }
        const g50 = AnazhRealm.pixelPreisGerade(pkt, 1);
        const g95 = AnazhRealm.pixelPreisGerade(pkt, 2);
        if (!g50 || !g95) {
            // KEIN PREIS AUS ZWEI WELTEN (karte4): die Stufen urteilten über verschiedene Bilder (Laden, Ort, Uhr) — ihre Geschichte endet,
            // es gilt die volle Füllung (Binks), bis die nächste Stufe neben DIESER einen Preis trägt
            for (const k in je) if (+k !== s) delete je[k];
            if (this.state.perfSense) this.state.perfSense.pixelPreis = null;
            return (m.modell = null);
        }
        const [fest50, fuell50] = g50;
        const [fest95, fuell95] = g95;
        const c = this.state.renderer && this.state.renderer.domElement;
        const mp = c ? (c.width * c.height) / 1e6 : 0;
        const r2 = (x) => Math.round(x * 100) / 100;
        m.modell = { fest95, fuell95, fest50: r2(fest50), jeMP50: mp > 0 ? r2(fuell50 / mp) : null, anteil50: r2(fuell50 * s * s / Math.max(1e-6, fest50 + fuell50 * s * s)), stufen: pkt.length }; // prettier-ignore
        if (this.state.perfSense) this.state.perfSense.pixelPreis = m.modell;
        return m.modell;
    }
    // Der EINE Regler-Seed-Leser (nur der Sense-Init ruft ihn): headless/Null-
    // Renderer bleibt BYTE-ALT (loadScale 1 — Gates sehen die volle Welt).
    _geraeteReglerSeed() {
        const r = this.state.renderer;
        if (!r || r._isHeadlessNull) return 1;
        const p = this._geraeteProfil();
        return Number.isFinite(p.seed) ? p.seed : 1;
    }

    // Geräte-Profil, einmal beim Init erfasst: liest die EINE Profil-Quelle (_geraeteProfil) und trägt
    // Klasse + Seed als Telemetrie mit — der Trace zeigt, was der Seed entschieden hat.
    _flightRecorderDevice() {
        const nav = typeof navigator !== "undefined" ? navigator : {};
        const r = this.state.renderer;
        const profil = this._geraeteProfil();
        const schirm = this._schirm();
        const dev = {
            version: AnazhRealm.VERSION,
            userAgent: nav.userAgent || "?",
            cores: profil.cores,
            deviceMemoryGb: profil.memGb,
            // der Zeichenpuffer des EINEN Schirm-Maßstabs (Bildpunkte, die gerendert werden)
            screen: schirm.breite + "x" + schirm.hoehe,
            dpr: profil.dpr,
            // KEIN-WEBGPU-GESCHICHTE: das BACKEND ist die Wahrheit (isWebGPURenderer
            // bleibt true, auch wenn r184 still auf WebGL2 zurückfiel).
            rendererType: r
                ? r._isHeadlessNull
                    ? "headless-null"
                    : r.backend && r.backend.isWebGPUBackend === true
                      ? "webgpu"
                      : r.isWebGPURenderer
                        ? "webgl-fallback"
                        : "other"
                : "none",
            webgpu: typeof nav.gpu !== "undefined",
            foliageRadius: this._randSchirm("laub"), // der Rand des Laubs am Schirm (`_laubRand`)
            klasse: profil.klasse,
            reglerSeed: profil.seed,
            seedKonsumiert: this.state.perfSense ? this.state.perfSense.seedStart : undefined,
        };
        if (profil.gpu) dev.gpu = profil.gpu;
        return dev;
    }

    // Pro Frame (am Ende von _perfSenseFoldFrame, mit den ROHEN f/m vor dem Reset).
    // Bulletproof gekapselt: ein Wurf hier dürfte NIE den Loop brechen (die Ironie
    // eines Mess-Freeze) — der Aufruf-Ort liegt außerhalb der Loop-Fehler-Grenze.
    _flightRecorderTick(frameMs, dtSec, f) {
        try {
            const st = this.state;
            let fr = st.flightRecorder;
            if (!fr) fr = st.flightRecorder = this._flightRecorderInit();
            fr.frames++;
            fr.sumFrameMs += frameMs;
            if (frameMs > fr.maxFrameMs) fr.maxFrameMs = frameMs;
            const b =
                frameMs < 17 ? 0 : frameMs < 33 ? 1 : frameMs < 50 ? 2 : frameMs < 100 ? 3 : frameMs < 200 ? 4 : 5;
            fr.buckets[b]++;
            // V18.472 — DER SEKUNDEN-RING (die EINE Verlaufs-Quelle für Panel + Export):
            // je Sekunde der SCHLIMMSTE Frame (max, nicht Mittel — Stocker sind das Signal).
            // 180 Slots ≈ 3 Minuten Spiel; Ring-Schreiben ist ein Array-Write, nie ein Zähler-Zwilling.
            {
                const nowR = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
                // DER BILD-ZEIT-RING (Koordinator 4.12., „der Preis wird passiv“): je Bild seine Zeit, sein Augenblick und die Nummer des
                // Akts der Tür, in dem es lag (`__werkAkt`, 0 ohne Akt) — fest BILD_RING_S × BILD_RING_HZ Plätze, im Kreis überschrieben,
                // kein Wachsen. Sein Augenblick ist die Zeit, die das Bild trägt (`document.timeline.currentTime`, keine eigene Lesung der
                // Wanduhr — wetter-wache (W): die Tafel des Glieds trägt 3); ohne Bild-Uhr der Sekunden-Ring oben
                const bildNr =
                    typeof document !== "undefined" && document.timeline ? document.timeline.currentTime : null;
                this._bildRingTick(fr, frameMs, bildNr != null ? bildNr : nowR, bildNr);
                if (!fr.secRing) {
                    fr.secRing = new Float32Array(180);
                    fr.secRingI = 0;
                    fr.secRingN = 0;
                    fr._secStart = nowR;
                    fr._secMax = 0;
                }
                // HITCH-TELEMETRIE (das-feld-zeichnet §5.1) — (b) der Heap-Delta-Ring:
                // EXAKT dieselben Indizes wie secRing (secRingI/secRingN) — nie ein
                // Zähler-Zwilling; ein Slot = Heap-Delta-MB der Sekunde.
                if (!fr.gcRing) fr.gcRing = new Float32Array(180);
                if (frameMs > fr._secMax) fr._secMax = frameMs;
                // HITCH-TELEMETRIE — (c)+(d) kumulative Summen der f-Passagiere aus dem Fold.
                if (f && f.pipelinesNeu > 0) {
                    fr.pipesN += f.pipelinesNeu;
                    fr._pipesSec = (fr._pipesSec || 0) + f.pipelinesNeu;
                }
                if (f && f.uploadBytes > 0) fr.upBytes += f.uploadBytes;
                if (nowR - fr._secStart >= 1000) {
                    // HITCH-TELEMETRIE (das-feld-zeichnet §5.1) — die Sekunden-Grenze ist
                    // DIE Falte der Hitch-Zähler (EIN Takt, dieselben Ring-Indizes):
                    // (a) LongTasks der Sekunde aus dem Observer-Akku lesen + nullen.
                    const lt = this._ltAcc;
                    if (lt) {
                        fr._ltSec = { n: lt.n, ms: lt.ms, max: lt.max };
                        fr.ltN += lt.n;
                        fr.ltMs += lt.ms;
                        if (lt.max > fr.ltMaxMs) fr.ltMaxMs = lt.max;
                        lt.n = 0;
                        lt.ms = 0;
                        lt.max = 0;
                    }
                    // (b) Heap-Delta der Sekunde (Chrome performance.memory, sonst 0):
                    // scharfes NEGATIV < −8 MiB ≈ Major-GC (der Sprung nach unten).
                    let heapDeltaMB = 0;
                    const mem = typeof performance !== "undefined" && performance.memory;
                    if (mem) {
                        const h = mem.usedJSHeapSize;
                        if (Number.isFinite(fr._heapLast)) heapDeltaMB = (h - fr._heapLast) / 1048576;
                        fr._heapLast = h;
                        if (heapDeltaMB < -8) fr.gcN++;
                    }
                    fr.gcRing[fr.secRingI] = heapDeltaMB;
                    // (c) Pipeline-Compiles der Sekunde → EWMA (steadyState.pipelines.neuProS).
                    const sns = st.perfSense;
                    if (sns) {
                        const A = AnazhRealm.PERF_SENSE_ALPHA;
                        sns.pipesNeuProS =
                            (sns.pipesNeuProS || 0) + A * ((fr._pipesSec || 0) - (sns.pipesNeuProS || 0));
                    }
                    fr._pipesSec = 0;
                    // Je Sekunde merken, ob WIRKLICH Stillstand war: Spieler < 0.5 m bewegt UND kein Ingest
                    // freigegeben UND keine Gruppe gemünzt — sonst zählte Streaming (die Ruhe-Wand wächst den Radius
                    // gerade im Stand) als Loop-Müll. Gleiche Ring-Indizes, kein Zwilling.
                    if (!fr.stillRing) fr.stillRing = new Uint8Array(180);
                    {
                        const pm = st.playerMesh && st.playerMesh.position;
                        let still = 0;
                        if (pm) {
                            if (fr._stillPos) {
                                const dxS = pm.x - fr._stillPos.x,
                                    dzS = pm.z - fr._stillPos.z;
                                still = dxS * dxS + dzS * dzS < 0.25 ? 1 : 0;
                                fr._stillPos.x = pm.x;
                                fr._stillPos.z = pm.z;
                            } else fr._stillPos = { x: pm.x, z: pm.z };
                        }
                        const ingestJetzt = this._foundryIngestFrei || 0;
                        const mintsJetzt = this._archGruppenMints || 0;
                        if (ingestJetzt !== (fr._stillIngest || 0) || mintsJetzt !== (fr._stillMints || 0)) still = 0;
                        fr._stillIngest = ingestJetzt;
                        fr._stillMints = mintsJetzt;
                        fr.stillRing[fr.secRingI] = still;
                    }
                    fr.secRing[fr.secRingI] = fr._secMax;
                    fr.secRingI = (fr.secRingI + 1) % fr.secRing.length;
                    if (fr.secRingN < fr.secRing.length) fr.secRingN++;
                    fr._secStart = nowR;
                    fr._secMax = 0;
                }
            }
            const targetMs = Number.isFinite(st.perfTargetMs) ? st.perfTargetMs : AnazhRealm.PERF_TARGET_MS;
            if (frameMs > targetMs) fr.overBudget++;
            // einen STOCKER fangen (über der spürbaren Schwelle) + nur die schlimmsten N halten
            const FREEZE = AnazhRealm.FLIGHT_RECORDER_FREEZE_MS;
            const cap = AnazhRealm.FLIGHT_RECORDER_WORST_CAP;
            const smallest = fr.worst.length ? fr.worst[fr.worst.length - 1].frameMs : 0;
            if (frameMs > FREEZE && (fr.worst.length < cap || frameMs > smallest)) {
                fr.worst.push(this._flightRecorderSnapshot(frameMs, f));
                fr.worst.sort((a, c) => c.frameMs - a.frameMs);
                if (fr.worst.length > cap) fr.worst.length = cap;
            }
            // DIE LECK-PROBE IM LEERLAUF (Lehre 14, stadt-takt): je FLIGHT_RECORDER_PROBE_MS eine Probe der Sammlungen
            // (`_flightRecorderMemProbe`) — sie läuft, wenn der Haupt-Faden ruht (`_imLeerlauf`, spätestens nach derselben
            // Frist), nie im Takt; die Speicher-Zeile des HUD und der Leck-Detektor lesen ihre Reihe.
            const jetzt = performance.now();
            if (!fr.probeOffen && jetzt - fr.probeAt > AnazhRealm.FLIGHT_RECORDER_PROBE_MS) {
                fr.probeAt = jetzt;
                fr.probeOffen = true;
                this._imLeerlauf(() => {
                    fr.probeOffen = false;
                    this._flightRecorderMemProbe();
                }, AnazhRealm.FLIGHT_RECORDER_PROBE_MS);
            }
        } catch (e) {
            // der Flugschreiber darf NIE den Loop stören — und nie still fallen (takt 4, Stoff-Wand: der Versuch ruft über
            // `_bildRingTick` → `_weltOffen` → `_augeOffen` den Bau der Baum-Karten): sein Wurf steht beim Namen am EINEN Melder
            this._bruchMelden(`FLUGSCHREIBER: der Takt des Rings wirft — ${(e && e.message) || e}`, e);
        }
    }

    // DER RING TRÄGT GEZEICHNETE BILDER (Koordinator 4.12., Meister-Welt 5878dacf: „der Ring trägt nur 53,5 s (Bildrate über 144/s)“
    // an einer Welt mit 28,7–44 ms je Bild): der Takt läuft nicht nur aus der Bild-Schleife (`setAnimationLoop`, rAF) — jedes
    // Warten der Werkbank und der Proben treibt `_gameLoopTick` selbst (`__seitenTakt`, `__werkTakt`), und jeder dieser Takte
    // faltete einen Platz in den Ring, ≈ 161 je Sekunde. Ein Bild ist erst gezeichnet, wenn der Browser es zeigt: einmal je
    // Bild der Seite (`bildNr` = `document.timeline.currentTime`, der Augenblick des Bilds, steht zwischen zwei Bildern still).
    // Weitere Takte im selben Bild schreiben nichts; ihre Zeit sammelt sich (`sammel`) und geht mit dem nächsten Bild in den
    // Ring — die Deckung misst er in Zeit, nie in Plätzen. Ohne Bild-Uhr (Node, Null-Renderer) zählt jeder Takt
    //
    // DIE LÄNGE IST ZEIT, NICHT ZAHL (Koordinator 4.12., Radeon an c1d17345: „Preis FEHLT: der Ring trägt nur 45.7 s (Bildrate über
    // 144/s)“ — 8 640 Plätze reichten bei mehr als 144 Bildern je Sekunde nicht für 60 s, die schnelle Welt hatte keinen Preis): ein
    // SCHNELLES Bild (unter 1000 / BILD_RING_HZ ms) legt sich in den jüngsten Platz, wenn der nur schnelle Bilder trägt, im selben Akt
    // liegt und vor weniger als 1000 / BILD_RING_HZ ms begann; der Platz behält das GRÖSSTE Bild und zählt die Bilder (`nr`). Jedes
    // langsame Bild steht allein — p95 und max über dem Takt sind die der vollen Liste. Zwei Plätze je Takt (schnell, langsam im
    // Wechsel) ⇒ 2 × BILD_RING_S × BILD_RING_HZ Plätze tragen BILD_RING_S bei jeder Bildrate
    _bildRingTick(fr, frameMs, jetzt, bildNr) {
        const L = 2 * AnazhRealm.BILD_RING_S * AnazhRealm.BILD_RING_HZ,
            Q = 1000 / AnazhRealm.BILD_RING_HZ;
        const R =
            fr.bildRing ||
            (fr.bildRing = {
                ms: new Float32Array(L),
                t: new Float64Array(L),
                t0: new Float64Array(L),
                nr: new Uint32Array(L),
                akt: new Int32Array(L),
                buch: new Array(L).fill(null),
                i: 0,
                n: 0,
                start: jetzt,
                akte: new Map(),
                sammel: 0,
                bildNr: null,
            });
        if (!R.buch) R.buch = new Array(L).fill(null); // ein Ring von vor der Buch-Uhr (ein Tausch des Reglers)
        R.sammel += Number.isFinite(frameMs) ? frameMs : 0;
        if (bildNr != null && bildNr === R.bildNr) return false;
        R.bildNr = bildNr;
        // DIE WELT STEHT (Koordinator 4.12.: die Radeon lud 28-mal neu, die 1060 las 50 ms im Boot an „start“): je Sekunde EINE Lesung von
        // `_weltOffen` — was offen war, zuletzt wann (`offenBis`) und bei welcher spielZeit. Der Preis liest sie, nie der Takt
        if (this && typeof this._weltOffen === "function" && !(jetzt - (R.offenT || -1e12) < 1000)) {
            R.offenT = jetzt;
            const o = this._weltOffen() || {},
                offen = Object.keys(o).filter((k) => o[k] > 0);
            if (offen.length) {
                R.offenBis = jetzt;
                R.offenWas = offen.map((k) => k + " " + o[k]).join(", ");
                R.offenNurLeute = offen.length === 1 && offen[0] === "leute";
                R.offenSpiel =
                    this.state && Number.isFinite(this.state.spielZeit) ? Math.round(this.state.spielZeit) : null;
            }
        }
        // DIE ZEILE same.preis je PREIS_ZEILE.takt Sekunden (aus dem Ring, rein lesend: das Urteil schreibt _sprosse)
        if (
            this &&
            typeof this._preisZeile === "function" &&
            !(jetzt - (R.zeileT || -1e12) < AnazhRealm.PREIS_ZEILE.takt * 1000)
        ) {
            R.zeileT = jetzt;
            this._preisZeile();
        }
        const a = globalThis.__werkAkt;
        const nr = a && a.nr ? Number(a.nr) || 0 : 0;
        const buch = (this && this._uhr && this._uhr.letzt && this._uhr.letzt.topBuch) || null;
        const ms = R.sammel;
        R.sammel = 0;
        const j = (R.i - 1 + L) % L;
        if (R.n && ms < Q && R.ms[j] < Q && R.akt[j] === nr && jetzt - R.t0[j] < Q) {
            R.nr[j]++;
            R.t[j] = jetzt;
            if (ms > R.ms[j]) ((R.ms[j] = ms), (R.buch[j] = buch));
            return true;
        }
        R.ms[R.i] = ms;
        R.t[R.i] = jetzt;
        R.t0[R.i] = jetzt;
        R.nr[R.i] = 1;
        R.akt[R.i] = nr;
        R.buch[R.i] = buch; // das Buch, das das Bild trug (die Buch-Uhr, `_uhrFalten`): der Streifen der Leiste färbt mit ihm
        // je Akt sein Name und seine ART (die Tür führt sie, scripts/werkbank.cjs): „liest“ bricht kein Fenster, alles andere schon
        if (nr && !R.akte.has(nr)) {
            R.akte.set(nr, { name: String(a.autor || "?") + " · " + String(a.was || "").slice(0, 60), art: a.art === "liest" ? "liest" : "aendert" }); // prettier-ignore
            if (R.akte.size > 64) R.akte.delete(R.akte.keys().next().value);
        }
        R.i = (R.i + 1) % L;
        if (R.n < L) R.n++;
        return true;
    }

    // DER PREIS AUS DEM RING (rein lesend, EIN Aufruf): p95 und max der Bildzeit der letzten `sek` Sekunden. Gültig (`sauber`), wenn
    // im Fenster kein ändernder Akt der Tür lag (ein Macher, ein Tausch, ein Umstellen, ein Bild; ein Akt der Art „liest“ bricht nicht; der eigene Lese-Akt
    // `__werkAkt` des Rufers zählt nicht), die Welt nicht neu lud (der Ring ist jünger als das Fenster) und der Ring das Fenster ganz
    // trägt (eine Bildrate über BILD_RING_HZ kürzt ihn). `brach` nennt jede Marke, die das Fenster brach — die Zahlen stehen trotzdem
    _preisFenster(sek = AnazhRealm.BILD_RING_S) {
        const fr = this.state.flightRecorder,
            R = fr && fr.bildRing;
        if (!R || !R.n) return { fehlt: "kein Bild im Ring (der Flugschreiber lief nicht)" };
        // das Jetzt ist die Zeit, die das Bild trägt (`document.timeline`, dieselbe Uhr wie der Ring), ohne sie das jüngste Bild — der
        // Leser liest keine Wanduhr (wetter-wache (W))
        const L = R.ms.length;
        const jetzt =
                typeof document !== "undefined" && document.timeline && document.timeline.currentTime != null
                    ? document.timeline.currentTime
                    : R.t[(R.i - 1 + L) % L],
            von = jetzt - sek * 1000;
        const selbst = globalThis.__werkAkt && globalThis.__werkAkt.nr ? Number(globalThis.__werkAkt.nr) : 0;
        // je Platz sein größtes Bild und seine Zahl (`nr`, ein zusammengelegter Platz schneller Bilder; ein Ring ohne `nr` zählt 1)
        const ms = [],
            akte = new Set();
        let aeltest = jetzt,
            bilder = 0;
        for (let k = 0; k < R.n; k++) {
            const j = (R.i - 1 - k + L) % L;
            if (R.t[j] < von) break;
            const z = R.nr ? R.nr[j] || 1 : 1;
            ms.push([R.ms[j], z]);
            bilder += z;
            aeltest = R.t0 ? R.t0[j] : R.t[j];
            // der eigene Lese-Akt des Rufers und jeder Akt der Art „liest“ brechen nicht (die Tür führt die Art, der Ring prüft sie)
            const A = R.akt[j] ? R.akte.get(R.akt[j]) : null;
            if (R.akt[j] && R.akt[j] !== selbst && !(A && A.art === "liest")) akte.add(R.akt[j]);
        }
        if (!ms.length) return { fehlt: "kein Bild in den letzten " + sek + " s (der Loop steht)" };
        ms.sort((x, y) => x[0] - y[0]);
        // p95 über die BILDER (je Platz seine Zahl), nicht über die Plätze
        const rang = Math.ceil(0.95 * bilder);
        let p95 = ms[ms.length - 1][0];
        for (let k = 0, s = 0; k < ms.length; k++)
            if ((s += ms[k][1]) >= rang) {
                p95 = ms[k][0];
                break;
            }
        const brach = [];
        // DIE STEHENDE WELT ZUERST (Koordinator 4.12.): offen in den letzten PREIS_RUHE_S Sekunden ⇒ kein Preis, beim Grund — ein offenes
        // `leute` allein „leute kreist“; nie ein ROT aus einer Welt im Bau (die Boot-Lesung mit 50 ms ist kein Preis)
        const ruhe = AnazhRealm.PREIS_RUHE_S * 1000;
        const steht = R.offenBis != null && jetzt - R.offenBis < ruhe ? (R.offenNurLeute ? "leute kreist (Welt steht nicht: " + R.offenWas + ")" : "Welt steht nicht (offen: " + R.offenWas + (R.offenSpiel != null ? ", spielZeit " + R.offenSpiel + " s" : "") + ")") : null; // prettier-ignore
        if (steht) brach.push(steht);
        if (jetzt - R.start < sek * 1000) brach.push("Neu-Laden vor " + ((jetzt - R.start) / 1000).toFixed(1) + " s");
        else if (aeltest - von > 1000) brach.push("der Ring trägt nur " + ((jetzt - aeltest) / 1000).toFixed(1) + " s (der Ring ist voll)"); // prettier-ignore
        for (const nr of akte) brach.push("Akt " + nr + " " + ((R.akte.get(nr) || {}).name || ""));
        const r2 = (x) => Math.round(x * 100) / 100;
        return {
            bild_p95_ms: r2(p95),
            bild_max_ms: r2(ms[ms.length - 1][0]),
            bilder,
            sekunden: sek,
            sauber: !brach.length,
            ...(steht ? { stehtNicht: steht } : {}),
            brach,
        };
    }

    // DIE ZEILE same.preis (Koordinator 4.12.: „der Preis ist EINE Zahl der Welt — rot bis p95 ≤ 34 ms in stehender Welt an jedem
    // Gerät, Ship-Tor von v1.0, kein Tor vor jeder Sprosse“): der Ring urteilt als Gesetz-Zeile der Tafel (`_sprosse`, raum „welt“).
    // Steht die Welt nicht (`_weltOffen` in den letzten PREIS_RUHE_S Sekunden nicht leer), brach ein Akt oder ein Neu-Laden das
    // Fenster, oder fehlt der Ring, SCHWEIGT die Zeile mit dem Grund („Welt steht nicht (offen: …)“, „leute kreist (…)“) — kein GRÜN,
    // kein ROT, kein Bruch; nur das Fenster der stehenden Welt urteilt. Rein lesend am Ring; der Ring ruft sie je PREIS_ZEILE.takt s
    _preisZeile() {
        if (typeof this._sprosse !== "function") return null;
        const F = this._preisFenster();
        const T = AnazhRealm.PREIS_ZEILE;
        const masse = [
            { wort: "bild_p95_ms", wert: F.bild_p95_ms, richtung: "≤", soll: T.p95, einheit: "ms" },
            { wort: "bild_max_ms", wert: F.bild_max_ms, richtung: "≤", soll: T.max, einheit: "ms" },
        ];
        const still = F.fehlt
            ? F.fehlt
            : F.stehtNicht
              ? F.stehtNicht
              : !F.sauber
                ? "das Fenster brach: " + F.brach.join(" · ")
                : null;
        return this._sprosse(T.leiter, 1, masse, undefined, null, "welt", still);
    }

    // Die Momentaufnahme eines schlimmen Frames: die ROHEN CPU-Phasen DIESES Frames
    // (nicht die EWMA), die LÜCKE (≈ GPU/Present) und der Welt-Kontext, in dem es stockte.
    _flightRecorderSnapshot(frameMs, f) {
        const st = this.state;
        f = f || {};
        const cpu = {};
        let cpuSum = 0;
        for (const k of AnazhRealm.PERF_PHASES) {
            const v = +(f[k] || 0);
            cpu[k] = +v.toFixed(2);
            cpuSum += v;
        }
        const calls = Math.round(f.renderCalls || 0);
        const tris = Math.round(f.renderTris || 0);
        const gap = Math.max(0, frameMs - cpuSum); // frameMs − CPU ≈ GPU/Present — die unsichtbare Zeit
        const pm = st.playerMesh;
        const pos =
            pm && pm.position
                ? { x: +pm.position.x.toFixed(1), y: +pm.position.y.toFixed(1), z: +pm.position.z.toFixed(1) }
                : null;
        // die gedrückten Verben der Tafel (die Achsen, die nicht ruhen, und jede gehaltene Aktion)
        const T = st.verbTafel;
        const activeKeys = ["vor", "quer", "gas", "bremse", "lenken"]
            .filter((k) => T[k] !== 0)
            .concat(Object.keys(T.gehalten).filter((k) => T.gehalten[k] === true))
            .slice(0, 8);
        return {
            frameMs: +frameMs.toFixed(1),
            cpuSumMs: +cpuSum.toFixed(1),
            gpuGapMs: +gap.toFixed(1),
            // gpuMs: der timestamp-query-Messwert ("echt", 1 Frame Latenz) oder der Proxy (= gpuGapMs).
            // gpuGapMs bleibt daneben — die Differenz echt↔Proxy ist selbst Diagnose (vsync/GC-Anteil).
            gpuMs: Number.isFinite(f.gpuMs) ? +(+f.gpuMs).toFixed(1) : +gap.toFixed(1),
            gpuQuelle: f.gpuQuelle === "echt" ? "echt" : "proxy",
            // Hitch-Passagiere dieses Stockers: LongTasks der Nachbarschaft (laufender Akku + letzte volle
            // Sekunde — der Observer hat 1 Frame Latenz, der exakte Frame ist nie fangbar), neue
            // Pipeline-Compiles + Upload-KB des Frames (f-Passagiere aus dem Fold).
            longTasks: (() => {
                const a = this._ltAcc || { n: 0, ms: 0, max: 0 };
                const sec = (st.flightRecorder && st.flightRecorder._ltSec) || { n: 0, ms: 0, max: 0 };
                return { n: a.n + sec.n, ms: +(a.ms + sec.ms).toFixed(1), max: +Math.max(a.max, sec.max).toFixed(1) };
            })(),
            pipelinesNeu: Math.round(f.pipelinesNeu || 0),
            uploadKB: +((f.uploadBytes || 0) / 1024).toFixed(1),
            cpu,
            drawCalls: calls,
            triangles: tris,
            ctx: {
                foliageRadius: Math.round(this._laubRand()), // das Gesetz des Rands, kein Stellglied
                foliageDensity: st._foliageDensityScale != null ? +(+st._foliageDensityScale).toFixed(2) : null,
                szeneSkala: +this._szeneSkalaWirk().toFixed(2),
                creatures: st.creatures ? st.creatures.length : 0,
                chunks: st.voxelChunks ? st.voxelChunks.size : 0,
                chunkQueue: st.voxelMeshPending ? st.voxelMeshPending.size : 0,
                architectures: st.architectures ? st.architectures.length : 0,
                timeOfDay: typeof st.timeOfDay === "number" ? +st.timeOfDay.toFixed(2) : null,
                pos,
                activeKeys,
            },
            // V18.473 — DIE TRI-ATTRIBUTION (Schöpfer-Trace: Spikes bis 26M Dreiecke,
            // niemand wusste WO): nur auf Freeze-Frames (selten, worst-Cap) die Top-5
            // Szenen-Teilbäume nach Dreiecken — die nächste Datei NENNT den Wal.
            triZensus: this._flightRecorderTriCensus(),
            atFrame: (st.flightRecorder && st.flightRecorder.frames) || 0,
        };
    }

    // DIE TÄTER-KLASSE (Band-Linse, integriert 04.10.): der EINE Name, unter dem jede Kosten-Linse ein gezeichnetes
    // Objekt bucht — Draw- und Puffer-Zensus der Werkbank (scripts/lib/draw-zaehler.cjs), der Flugschreiber
    // (Dreiecks-Wale · Heap · Bundle-Deckung), die Albedo-Sicht und der Szenen-Zensus des Playtests. Drei Klassifizierer
    // (Flugschreiber, Albedo-Sicht, Draw-Zähler) nannten dieselben Objekte verschieden.
    //   - eine Instanz-Gruppe (`archInstanceKey`) →
    //     `AnazhRealm._instanzKlasse`, gleich ob sie in einem Region-Bundle hängt oder direkt in der Szene; eine Gruppe
    //     ohne lebende Instanz heißt `leer:<klasse>` — die leere Hülle in der Gnadenfrist des Leer-Chokepoints
    //     (`_archGroupLeerDispose`); sie zeichnet nie (count 0, unsichtbar — `_archGroupFree`), zeichnet sie doch, ist
    //     sie ein toter Draw und die Band-Linse nennt ihn (Haushalt 0, `gate:freie-slots`);
    //   - der Leib eines Menschen nach dem, der er ist (`_menschLeib`: der Spieler `spieler`, jeder Bewohner `bewohner` — vor
    //     dem Tier: sein Leib trägt den Baum der Glieder, bis w4-bewohner-wache hieß er `tier:?`), ein Tier `tier:<seele>`;
    //   - sonst der Name des obersten Szenen-Knotens, dann des gezeichneten Objekts (`_taeterName`); unter einer Region
    //     ist der Täter ihr Kind, nie die Region (im Schatten-Pass zeichnen die Kinder direkt);
    //   - ohne jeden Namen `UNBENANNT:<type>` — ein Linsen-Fehler, den der Erzeuger heilt, indem er sein Objekt benennt.
    _taeterKlasse(obj) {
        const u0 = obj.userData || {};
        if (u0.archInstanceKey) return this._taeterGruppe(u0.archInstanceKey);
        const scene = this.state.scene;
        let top = obj;
        while (top.parent && top.parent !== scene) top = top.parent;
        const u = top.userData || {};
        const leib = this._menschLeib(top);
        if (leib) return leib;
        if (u._tierBaum) return "tier:" + (u.soul || "?");
        let traeger = top;
        if (top.isBundleGroup === true || u.regionKey !== undefined) {
            traeger = obj;
            while (traeger.parent && traeger.parent !== top) traeger = traeger.parent;
            const k = traeger.userData && traeger.userData.archInstanceKey;
            if (k) return this._taeterGruppe(k);
        }
        return AnazhRealm._taeterName(traeger) || AnazhRealm._taeterName(obj) || "UNBENANNT:" + obj.type;
    }
    _taeterGruppe(key) {
        const g = this.state.archInstanceGroups && this.state.archInstanceGroups.get(key);
        const kl = AnazhRealm._instanzKlasse(key);
        return g && (g.liveCount || 0) === 0 ? "leer:" + kl : kl;
    }

    // Der Name eines Knotens: `name` || Inventar-Stempel || Wasser-Art; ein Schlüssel-Schwanz hinter einem Trenner
    // fällt (`voxelChunk:3,-4:lod0` → `voxelChunk`, `nahWiese:L1:0:2` → `nahWiese:L1`), Ziffern IM Namen bleiben
    // (`p2p-spieler`, `r184-ausgabe`).
    static _taeterName(x) {
        const u = x.userData || {};
        const s = x.name || u.inventar || u.hydroKind || "";
        return s ? String(s).replace(/[-_:#,@|][-\d].*$/, "") || null : null;
    }

    // Ein Instanz-Schlüssel → `<familie>:<preset>:L<stufe>`. Die Schlüssel (`_archInstanceGroupFor`): `<name>#<leaf>`
    // mit `@<region>` für regionale Gruppen; trägt das Leaf eine Studio-Identität, IST es der Schlüssel (der platzierte
    // Bau keyt nach Geometrie): `f:<preset>|<gestalt>|<lod>[|ov:<hash>]:<teil>[#S]` (`#S` = der L1-Schatten-Zwilling
    // eines L0-Baums, er zeichnet als L1) · `fimp:fimp:<preset>|<gestalt>…` (die Karte). Die Familien:
    // `f:<preset>:L<lod>` (Foundry, gesetzt) · `fimp:<preset>:L2` · `fscatter:<preset>:L<lod>` (Streu `fscatter:<preset>:
    // <gestalt>:<lod>`, die Gestalt gefaltet) · `g:<bauplan>:L<n>` (Host-Bauplan, `_lodN`/`_vN` gefaltet). Eine
    // unlesbare Stufe heißt `L?` — kein Stufen-Urteil, die Band-Linse ordnet sie keiner Stufen-Klasse zu.
    static _instanzKlasse(key) {
        const s = String(key);
        const at = s.indexOf("@");
        const body = at >= 0 ? s.slice(0, at) : s;
        const studio = /^(f|fimp):/.test(body);
        const h = studio ? -1 : body.indexOf("#");
        const name = studio ? "" : h >= 0 ? body.slice(0, h) : body;
        const leaf = studio ? body : h >= 0 ? body.slice(h + 1) : "";
        if (name.startsWith("fscatter:")) {
            const t = name.split(":");
            return "fscatter:" + t[1] + ":L" + (/^\d$/.test(t[3] || "") ? t[3] : "?");
        }
        if (leaf.startsWith("fimp:")) return "fimp:" + leaf.replace(/^(fimp:)+/, "").split("|")[0] + ":L2";
        if (leaf.startsWith("f:")) {
            const t = leaf.slice(2).split("|");
            const l = /^\d/.exec(t[2] || "");
            return "f:" + t[0] + ":L" + (l ? l[0] : "?");
        }
        const m = /^(.*?)(?:_lod(\d))?$/.exec(name);
        return "g:" + m[1].replace(/_(v|var)\d+$/, "") + ":L" + (m[2] || "0");
    }

    // Die Top-5 Täter-Klassen nach Dreiecks-Last (instanz-gewichtet: InstancedMesh zählt Geometrie-Dreiecke × count,
    // je sichtbarem Objekt). Läuft NUR im Freeze-Snapshot — ein Walk über die Szene ist dort vernachlässigbar gegen den
    // >250-ms-Frame selbst.
    _flightRecorderTriCensus() {
        try {
            const sc = this.state.scene;
            if (!sc || !sc.children) return null;
            const je = new Map();
            sc.traverse((o) => {
                const g = o.geometry;
                if (!g || o.visible === false) return;
                const idx = g.index
                    ? g.index.count
                    : g.attributes && g.attributes.position
                      ? g.attributes.position.count
                      : 0;
                let t = idx / 3;
                if (o.isInstancedMesh && Number.isFinite(o.count)) t *= o.count;
                if (!t) return;
                const k = this._taeterKlasse(o);
                je.set(k, (je.get(k) || 0) + t);
            });
            const out = [];
            for (const [name, tris] of je)
                if (tris >= 10000) out.push({ name: name.slice(0, 48), trisK: Math.round(tris / 1000) });
            out.sort((a, b) => b.trisK - a.trisK);
            return out.slice(0, 5);
        } catch {
            return null; // der Flugschreiber darf NIE stören
        }
    }

    // Eine kleine, EHRLICHE Selbst-Diagnose des schlimmsten Frames: GPU-gebunden
    // (die LÜCKE dominiert → Render/Draw-Calls) oder CPU-gebunden (eine Phase
    // dominiert)? Genau die Attribution, die der 33-Wellen-Bogen nie hatte.
    _flightRecorderVerdict() {
        const fr = this.state.flightRecorder;
        if (!fr || !fr.worst.length) return "noch kein Stocker erfasst (die Welt lief flüssig).";
        const w = fr.worst[0];
        // GPU-ZEIT-WELLE — das Verdikt urteilt auf der EHRLICHSTEN verfügbaren Zahl:
        // dem timestamp-query-Messwert ("echt"), sonst dem Subtraktions-Proxy (alte
        // Traces ohne gpuMs/gpuQuelle fallen automatisch auf gpuGapMs zurück).
        const wGpu = w.gpuQuelle === "echt" && Number.isFinite(w.gpuMs) ? w.gpuMs : w.gpuGapMs;
        const wQuelle = w.gpuQuelle === "echt" ? "echt gemessen" : "Proxy frameMs−ΣCPU";
        // Proxy-Lügen-Wand: der Subtraktions-Proxy liest Hauptthread-Stalls außerhalb der Loop-Phasen
        // (Worker-Reply-Ingest) als „GPU". Deckt der LongTask-Akku den Großteil der Lücke, urteilt das
        // Verdikt HAUPTTHREAD (nur im Proxy-Zweig — echtes gpuMs bleibt Wahrheit).
        const wLt = w.longTasks && Number.isFinite(w.longTasks.ms) ? w.longTasks.ms : 0;
        if (w.gpuQuelle !== "echt" && wGpu > w.cpuSumMs && wLt > 0.6 * w.gpuGapMs) {
            return (
                `schlimmster Frame ${w.frameMs} ms ist HAUPTTHREAD-BLOCKIERT (ausserhalb der Loop-Phasen): ` +
                `LongTasks ${wLt} ms (max ${w.longTasks.max} ms) decken die ${w.gpuGapMs}-ms-Lücke — ` +
                `Verdacht Worker-Reply-Ingest/Compile, NICHT die GPU (Proxy ohne timestamp-query).`
            );
        }
        if (wGpu > w.cpuSumMs) {
            return (
                `schlimmster Frame ${w.frameMs} ms ist GPU/Render-GEBUNDEN: ${wGpu} ms GPU (${wQuelle}) ` +
                `vs nur ${w.cpuSumMs} ms CPU — bei ${w.drawCalls} draw-calls / ${(w.triangles / 1e6).toFixed(1)}M Dreiecken. ` +
                `Der Hebel ist die RENDER-Last (Culling/Draw-Calls), nicht die CPU.`
            );
        }
        let topK = "?",
            topV = 0;
        for (const k of AnazhRealm.PERF_PHASES)
            if ((w.cpu[k] || 0) > topV) {
                topV = w.cpu[k];
                topK = k;
            }
        return (
            `schlimmster Frame ${w.frameMs} ms ist CPU-GEBUNDEN: Phase „${topK}" ${topV} ms ` +
            `(GPU nur ${wGpu} ms, ${wQuelle}). Der Hebel sitzt in „${topK}".`
        );
    }

    // DIE INP (spielgang.K3) aus dem Bedienungs-Ohr: von n Interaktionen seit `n0` (performance.interactionCount; unter
    // 16 ms meldet der Browser keine) die längste nach Abzug je einer je 50 — der p98 der Web-Vitals. null ohne Ohr.
    _bedienungInp() {
        const I = this._inp;
        if (!I) return null;
        const d = [...I.je.values()].sort((a, b) => b - a);
        const n = Math.max(d.length, (performance.interactionCount || 0) - I.n0);
        return { n, inpMs: +(d[Math.floor(n / 50)] || 16).toFixed(1), maxMs: +(d[0] || 16).toFixed(1) };
    }

    // Die Spur zusammenbauen: Geräte-Profil + Sitzungs-Statistik + die schlimmsten
    // Frames + der eingeschwungene Sense + das Verdikt. Klein + menschen-lesbar.
    _flightRecorderBuildTrace() {
        const st = this.state;
        const fr = st.flightRecorder;
        if (!fr) return null;
        const s = st.perfSense;
        const now = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
        const dur = Math.max(0.001, (now - fr.startedAt) / 1000);
        const avgFrameMs = fr.frames ? fr.sumFrameMs / fr.frames : 0;
        const phaseMs = {};
        if (s && s.phase) for (const k of AnazhRealm.PERF_PHASES) phaseMs[k] = +(+(s.phase[k] || 0)).toFixed(2);
        // V18.294 — DER LECK-DETEKTOR: einen Mess-Punkt nehmen (Heap + jede große
        // Sammlung) und das Wachstum über das Fenster lesen. Die Speicher-Anzeige
        // sagt „es leckt" — DAS sagt WAS. Genau die Attribution, die wir brauchen.
        const memReport = this._flightRecorderMemoryReport();
        // HITCH-TELEMETRIE (das-feld-zeichnet §5.1) — (b) gcN (scharfe Heap-Abfälle
        // < −8 MiB je Sekunde ≈ Major-GC) reist neben heapGrowthMBPerSec. Additiv —
        // kein bestehendes memory-Feld bewegt sich.
        if (memReport) memReport.gcN = fr.gcN || 0;
        return {
            kind: "anazh-flight-recorder",
            version: AnazhRealm.VERSION,
            savedAt: new Date().toISOString(),
            verdict: this._flightRecorderVerdict(),
            leakVerdict: memReport ? memReport.verdict : "noch zu wenig Mess-Punkte für ein Leck-Urteil.",
            memory: memReport,
            device: fr.device,
            session: {
                seconds: +dur.toFixed(1),
                frames: fr.frames,
                avgFps: +(fr.frames / dur).toFixed(1),
                avgFrameMs: +avgFrameMs.toFixed(1),
                maxFrameMs: +fr.maxFrameMs.toFixed(1),
                overBudgetPct: fr.frames ? +((fr.overBudget / fr.frames) * 100).toFixed(1) : 0,
                distribution: {
                    "<17ms (>59fps)": fr.buckets[0],
                    "17-33ms (30-59fps)": fr.buckets[1],
                    "33-50ms (20-30fps)": fr.buckets[2],
                    "50-100ms (10-20fps)": fr.buckets[3],
                    "100-200ms (5-10fps)": fr.buckets[4],
                    ">200ms (<5fps)": fr.buckets[5],
                },
                // HITCH-TELEMETRIE (das-feld-zeichnet §5.1) — (a) die LongTasks der
                // Sitzung: Blocker >50 ms (Anzahl · Summe · längste), vom Observer-Ohr.
                // spielgang.K3 — die Antwort der Bedienung (INP p98, das Bedienungs-Ohr)
                bedienung: this._bedienungInp(),
                longTasks: {
                    n: fr.ltN || 0,
                    ms: +(fr.ltMs || 0).toFixed(0),
                    maxMs: +(fr.ltMaxMs || 0).toFixed(1),
                },
            },
            steadyState: s
                ? {
                      frameMsEwma: +(+s.frameMs).toFixed(1),
                      frameMaxMs: +(+s.frameMaxMs).toFixed(1),
                      drawCalls: Math.round(s.renderCalls || 0),
                      drawCallsMax: Math.round(s.renderCallsMax || 0),
                      triangles: Math.round(s.renderTris || 0),
                      loadScalePct: Math.round((s.loadScale || 0) * 100),
                      phaseMsEwma: phaseMs,
                      // GPU-ZEIT-WELLE — die eingeschwungene WAHRE GPU-Zeit + ihre Quelle:
                      // "echt" = timestamp-query (der Schöpfer-Trace trägt künftig die
                      // gemessene GPU-Zeit), "proxy" = frameMs−ΣCPU (headless / Feature fehlt).
                      gpuMsEwma: s.phase && Number.isFinite(s.phase.gpuMs) ? +(+s.phase.gpuMs).toFixed(1) : null,
                      gpuMaxMs:
                          s.phaseMax && Number.isFinite(s.phaseMax.gpuMs) ? +(+s.phaseMax.gpuMs).toFixed(1) : null,
                      gpuQuelle: s.gpuQuelle === "echt" ? "echt" : "proxy",
                      // HITCH-TELEMETRIE (das-feld-zeichnet §5.1) — (c) Pipeline-Stand
                      // (total = caches.size, neuProS = Sekunden-EWMA) + (d) Upload-Rate
                      // (Frame-EWMA × fps → KB/s). Additiv — kein Feld bewegt sich.
                      pipelines: {
                          total: Math.round(s.pipesTotal || 0),
                          neuProS: +(+(s.pipesNeuProS || 0)).toFixed(2),
                          // DIE ERST-ZEICHNUNG (Welle K, `_configureRenderer`): Knoten-Bauten im Pass (Zahl ·
                          // Summe ms), auf den nächsten Aufruf verschobene Erst-Zeichnungen, asynchrone und noch
                          // offene Pipelines der Welt-Szene — beweist KONSUM des EINEN Orts im Trace.
                          erstBauN: this._erstZeichnung ? this._erstZeichnung.bauN : 0,
                          erstBauMs: this._erstZeichnung ? Math.round(this._erstZeichnung.bauMs) : 0,
                          erstVerschoben: this._erstZeichnung ? this._erstZeichnung.verschoben : 0,
                          erstPipeAsync: this._erstZeichnung ? this._erstZeichnung.pipeAsync : 0,
                          erstPipeOffen: this._erstZeichnung ? this._erstZeichnung.offen.size : 0,
                          erstPipeAbsagen: this._erstZeichnung ? this._erstZeichnung.absagenN : 0,
                          erstNeubauN: this._erstZeichnung ? this._erstZeichnung.neubauN : 0,
                      },
                      uploadKBProS: +(
                          ((s.uploadBytesEwma || 0) * (s.frameMs > 0 ? 1000 / s.frameMs : 0)) /
                          1024
                      ).toFixed(1),
                      // (18.07.) die GRÖSSEN-KLASSEN der Uploads (Session-kumulativ aus dem
                      // EINEN writeBuffer-Tap): WER die 38–53 MB/s trägt — viele kleine
                      // Uniforms oder wenige grosse Geometrie-/Textur-Schübe.
                      uploadKlassen: (() => {
                          const B = this._uploadBuckets;
                          if (!B) return null;
                          const f = (x) => ({ n: x[0], mb: +(x[1] / 1048576).toFixed(1) });
                          return { bis16K: f(B.b16K), bis256K: f(B.b256K), bis2M: f(B.b2M), ueber2M: f(B.gross) };
                      })(),
                      // TRACE-BLINDSTELLEN-HEILUNG (18.07., Schöpfer-Trace 2.8 fps):
                      // (a) ALLE Stellgrößen des EINEN Reglers — der Trace zeigte nur
                      // loadScalePct 0 und ließ raten, wo renderScale/Schatten standen;
                      stellgroessen: {
                          foliageDensity:
                              st._foliageDensityScale != null ? +(+st._foliageDensityScale).toFixed(2) : null,
                          szeneSkala: +this._szeneSkalaWirk().toFixed(2),
                          archRadius:
                              st.architectureCullingRadius != null ? Math.round(+st.architectureCullingRadius) : null,
                          streamBudgetMs:
                              st._voxelStreamBudgetMs != null ? +(+st._voxelStreamBudgetMs).toFixed(1) : null,
                      },
                      // (b) die GRUPPEN-KLASSEN: „archInstanceGroups 0→660" nannte das
                      // Leck, aber nie die KLASSE (fscatter/fimp/@s:/p:/global) — jetzt
                      // zählt der Export die Schlüssel-Präfixe und NENNT den Wächst.
                      gruppenKlassen: this._flightRecorderGruppenKlassen(),
                      // (c) der CHURN-ZENSUS (18.07., zweiter Trace: +366 Gruppen bei
                      // stehendem Spieler): Mints/Tode + die Top-Wiederkehrer-Schlüssel —
                      // die Familie, die im Kreis stirbt und wiederaufersteht, beim Namen.
                      gruppenChurn: this._archGruppenChurnZensus(),
                      // DIE SICHT (Bild/tiefe, E7) im Trace: Bilder (ohne Tiefe), geprüfte und verdeckte Haufen, die
                      // Dreiecke des Bau-Satzes und des Sicht-Index, die Urteile der Region-Bündel.
                      sicht: this._sichtTiefeZahl(),
                      // DER EINE WELT-MARCH im Trace: wie viele Einträge leben (belegt), wie viel Listen-Raum
                      // bleibt, wie viele Analog-Sätze und Gesetz-Plätze — die Kapazitäts-Wahrheit.
                      weltMarch: this.state.weltMarch
                          ? {
                                belegt: this.state.weltMarch.belegt, // Feld-EINTRÄGE (Instanzen)
                                // die Stellvertreter des March-Draws (Obergrenze × Plätze je Gesetz-Block)
                                stellvertreter: this.state.weltMarch.obergrenze * AnazhRealm.WELT_MARCH.gesetzBlock,
                                // ANALOG E — Kapsel-Dedup in den Flugschreiber (nicht nur Live-Konsole)
                                kapseln: this.state.weltMarch.kapselCache ? this.state.weltMarch.kapselCache.size : 0,
                                felderFrei: this.state.weltMarch.freiFelder.length,
                                // DAS VERTEILUNGS-GESETZ (C): Klein-Streu-Blöcke + Plätze
                                gesetzBloecke: this.state.weltMarch.gesetzBloecke || 0,
                                gesetzPlaetze: this.state.weltMarch.gesetzPlaetze || 0,
                            }
                          : null,
                      // V18.491.90 — letzte Chat-Metrologie-Stempel (Ring, Slice −8) im Export
                      eMetrologieStamps: (this._eMetrologieStamps || []).slice(-8),
                      // (d) DER INGEST-TAKT (sechste Welle): freigegeben gesamt + Stau-
                      // Spitze — der Beweis, dass Konversions-Bursts nie mehr bündeln.
                      ingestTakt: {
                          frei: this._foundryIngestFrei || 0,
                          stau: this._foundryIngestQueue ? this._foundryIngestQueue.length : 0,
                          stauMax: this._foundryIngestMaxQ || 0,
                      },
                      // (e) Bundle-Deckung: Anteil sichtbarer Render-Objekte in Region-RenderBundles — die
                      // Nicht-Bundle-Population IST die per-Draw-Uniform-Bahn.
                      bundleDeckung: this._flightRecorderBundleDeckung(),
                      // (f) DER LIVE-SET-ZENSUS (zehnte Welle — GC-Wal): GC-Pausen
                      // skalieren mit dem LIVE-SET (3-GB-Heap des sechsten Traces),
                      // nicht mit der Rate — der Trace kannte nur Zähler, nie BYTES.
                      heapZensus: this._flightRecorderHeapZensus(),
                  }
                : null,
            worstFrames: fr.worst,
            // V18.469 — der Fern-Regime-Beweis vom echten Holz: gescheitert > 0 heißt „die Fernstufe serviert
            // Geometrie statt der Studio-Karte" (W6: Zellen · gebacken · von der Platte · Atlas-MB).
            impostorZensus: this._impostorCensus(),
            // Material-Zensus: LEBENDE Materialien je Familie (unique nach uuid, zum Export-Zeitpunkt) —
            // eine absurd wachsende Familie IST der Pipeline-Münzer.
            materialZensus: this._flightRecorderMaterialFamilien(),
        };
    }

    _flightRecorderMaterialFamilien() {
        try {
            const sc = this.state.scene;
            if (!sc) return null;
            const seen = new Set();
            const fam = new Map();
            sc.traverse((o) => {
                const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : null;
                if (!mats) return;
                for (const m of mats) {
                    if (!m || !m.uuid || seen.has(m.uuid)) continue;
                    seen.add(m.uuid);
                    const u = m.userData || {};
                    const f = u.sharedFoliage
                        ? "sharedFoliage"
                        : u.impostorBillboard
                          ? "impostorBillboard"
                          : m.name || m.type || "?";
                    fam.set(f, (fam.get(f) || 0) + 1);
                }
            });
            const top = Array.from(fam.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 8)
                .map(([name, n]) => ({ name: String(name).slice(0, 40), n }));
            return { unique: seen.size, top };
        } catch {
            return null; // der Flugschreiber darf NIE stören
        }
    }

    // Live-Set-Zensus: CPU-seitig gehaltene TypedArray-Bytes der Szene (Attribute + Index +
    // Instanz-Puffer, dedupliziert über Objekt-Identität) je Familie, plus große Halter außerhalb
    // (Foundry-Cache · Impostor-Atlanten · entlassene Böden). Reine Lese-Linse, nur am Export-Zeitpunkt.
    _flightRecorderHeapZensus() {
        try {
            const sc = this.state.scene;
            if (!sc) return null;
            const gesehen = new Set();
            const fam = new Map();
            let gesamt = 0;
            const zaehle = (a, name) => {
                if (a && a.isInterleavedBufferAttribute) a = a.data; // ein verschränkter Puffer zählt einmal, nie je Sicht
                if (!a || !a.array || gesehen.has(a)) return;
                gesehen.add(a);
                const b = a.array.byteLength || 0;
                gesamt += b;
                fam.set(name, (fam.get(name) || 0) + b);
            };
            sc.traverse((o) => {
                const g = o.geometry;
                if (!g) return;
                const nm = this._taeterKlasse(o);
                if (g.attributes) for (const k in g.attributes) zaehle(g.attributes[k], nm);
                zaehle(g.index, nm);
                if (o.isInstancedMesh === true) {
                    zaehle(o.instanceMatrix, nm);
                    if (o.instanceColor) zaehle(o.instanceColor, nm);
                }
            });
            const top = Array.from(fam.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([k, v]) => ({ familie: String(k).slice(0, 48), mb: +(v / 1048576).toFixed(1) }));
            return {
                szeneMB: +(gesamt / 1048576).toFixed(1),
                top,
                halter: (() => {
                    const f = this._foundry;
                    // DER SATZ (Welle B) — die Linse NENNT die Pool-Puffer: Bereiche, Kapazität, Wachstum je Art, je Pass
                    // die Indizes seines Abschnitts und die Index-Bytes je „Verursacher>Abschnitt" (kumulativ).
                    const saetze = {};
                    if (this.state.chunkSaetze)
                        for (const [art, s] of this.state.chunkSaetze) {
                            const abschnitte = {};
                            const luecken = {};
                            for (const [k, a] of s.abschnitte) {
                                abschnitte[k] = a.n;
                                luecken[k] = a.ende - a.n;
                            }
                            saetze[art] = {
                                bereiche: s.bloecke.size,
                                vEnde: s.vEnde,
                                vKap: s.vKap,
                                index: s.iSumme,
                                abschnitte,
                                luecken,
                                iEnde: s.iEnde,
                                iKap: s.iKap,
                                wachse: s.wachse,
                                schreiben: { ...s.schreiben },
                            };
                        }
                    return {
                        foundryCacheN: f && f.cache ? f.cache.size : 0,
                        foundryCacheMB:
                            f && Number.isFinite(f.cacheBytes) ? +(f.cacheBytes / 1048576).toFixed(1) : null,
                        chunkSaetze: saetze,
                    };
                })(),
            };
        } catch {
            return null; // der Flugschreiber darf NIE stören
        }
    }

    // Bundle-Deckung: der per-Draw-Uniform-Sturm skaliert mit den Render-Objekten AUSSERHALB der
    // Region-RenderBundles. Zählt sichtbare Renderables in/außerhalb, nennt die Top-Draußen-Familien.
    _flightRecorderBundleDeckung() {
        try {
            const sc = this.state.scene;
            if (!sc) return null;
            let drin = 0,
                draussen = 0;
            const fam = new Map();
            const walk = (o, imBundle) => {
                const inB = imBundle || o.isBundleGroup === true;
                if ((o.isMesh || o.isPoints || o.isLine) && o.visible !== false) {
                    if (inB) drin++;
                    else {
                        draussen++;
                        const kurz = this._taeterKlasse(o).slice(0, 32);
                        fam.set(kurz, (fam.get(kurz) || 0) + 1);
                    }
                }
                if (o.children) for (const c of o.children) walk(c, inB);
            };
            walk(sc, false);
            const top = Array.from(fam.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 8)
                .map(([name, n]) => ({ name, n }));
            const gesamt = drin + draussen;
            return { drin, draussen, deckungPct: gesamt ? Math.round((drin / gesamt) * 100) : 0, topDraussen: top };
        } catch {
            return null; // der Flugschreiber darf NIE stören
        }
    }

    // TRACE-BLINDSTELLEN-HEILUNG (18.07.) — die KLASSEN der archInstanceGroups:
    // der Leck-Verdikt nannte „0→660", aber nie WER wächst. Zählt die Schlüssel
    // nach den etablierten Präfix-Klassen (Export-Zeitpunkt, ein Map-Walk).
    _flightRecorderGruppenKlassen() {
        try {
            const m = this.state.archInstanceGroups;
            if (!m || !m.size) return null;
            const k = { fscatter: 0, fimp: 0, foundry: 0, superRegion: 0, streuRegion: 0, global: 0 };
            for (const key of m.keys()) {
                if (typeof key !== "string") continue;
                if (key.startsWith("fscatter:")) k.fscatter++;
                else if (/(^|#)fimp:/.test(key)) k.fimp++;
                else if (/(^|#)f:/.test(key)) k.foundry++;
                if (key.includes("@s:")) k.superRegion++;
                else if (key.includes("@")) k.streuRegion++;
                else k.global++;
            }
            return k;
        } catch {
            return null; // der Flugschreiber darf NIE stören
        }
    }

    // V18.294 — einen Speicher-Mess-Punkt nehmen: Heap (Chrome `performance.memory`)
    // + die Größe jeder großen Sammlung, die lecken KÖNNTE. Reine Lesungen
    // (.size/.length) — vernachlässigbar billig.
    _flightRecorderSampleSizes() {
        const st = this.state;
        const mem = typeof performance !== "undefined" && performance.memory ? performance.memory : null;
        const sz = (x) => (x && typeof x.size === "number" ? x.size : x && typeof x.length === "number" ? x.length : 0);
        return {
            t: (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now()) / 1000,
            heapMB: mem ? +(mem.usedJSHeapSize / 1048576).toFixed(1) : null,
            sizes: {
                sceneChildren: st.scene && st.scene.children ? st.scene.children.length : 0,
                voxelChunks: sz(st.voxelChunks),
                pendingDisposals: sz(st.pendingDisposals),
                voxelMeshCache: sz(st.voxelMeshCache),
                architectures: sz(st.architectures),
                creatures: sz(st.creatures),
                abilities: st.dsl ? sz(st.dsl.abilities) : 0,
                dslHistory: st.dsl ? sz(st.dsl.history) : 0,
                worldRules: sz(st.worldRules),
                rigidBodies: sz(st.rigidBodies),
                pendingWaterIso: sz(st.pendingWaterIso),
                nahStreu: st.nahStreu ? st.nahStreu.kacheln.size : 0,
                pendingGrass: sz(st.pendingGrass),
                pendingFoliage: sz(st.pendingFoliageChunks),
                archInstanceGroups: sz(st.archInstanceGroups),
                scatterRegions: sz(st.scatterRegions),
                logBuffer: sz(st.logBuffer),
            },
        };
    }

    // Leckt `sceneChildren`: gruppiert scene.children nach stabilem Etikett (userData.sourceOp/kind,
    // sonst Konstruktor + Geometrie) und nennt die häufigsten. Billig (~Hunderte Kinder, alle paar s).
    _flightRecorderSceneBreakdown() {
        const sc = this.state.scene && this.state.scene.children;
        if (!sc || !sc.length) return null;
        const counts = {};
        for (const o of sc) {
            if (!o) continue;
            const ud = o.userData || {};
            let label;
            if (ud.archInstanceKey)
                label = "archInstanceGroup"; // pro (Art,Variante,LOD) — Familie
            else label = ud.sourceOp || ud.kind || ud.scatterKind || null;
            if (!label) {
                label = (o.constructor && o.constructor.name) || o.type || "Object3D";
                if (o.isSprite) label = "Sprite";
                else if (o.isInstancedMesh) label += "[instanced]";
                else if (o.isMesh && o.geometry) label += ":" + (o.geometry.type || "geom");
            }
            counts[label] = (counts[label] || 0) + 1;
        }
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([k, v]) => `${k}×${v}`);
    }

    // Mess-Punkt in die Reihe (Fenster ~160 s), Wachstum lesen: Heap-Rate (MB/s) + die am stärksten
    // wachsende Sammlung — die Attribution des Lecks.
    // Eine Probe in die Reihe des Leck-Detektors (Heap + Sammlungs-Größen, ~160 s rollend: 40 Proben je
    // FLIGHT_RECORDER_PROBE_MS); false, wenn sie misslingt.
    _flightRecorderMemProbe() {
        const fr = this.state.flightRecorder;
        if (!fr) return false;
        try {
            fr.memSeries.push(this._flightRecorderSampleSizes());
            if (fr.memSeries.length > 40) fr.memSeries.shift();
        } catch {
            return false;
        }
        return true;
    }

    _flightRecorderMemoryReport() {
        const fr = this.state.flightRecorder;
        if (!fr || !this._flightRecorderMemProbe()) return null;
        const series = fr.memSeries;
        if (series.length < 2) return null;
        const a = series[0],
            b = series[series.length - 1];
        const dt = Math.max(0.001, b.t - a.t);
        const heapRate = a.heapMB != null && b.heapMB != null ? +((b.heapMB - a.heapMB) / dt).toFixed(2) : null;
        const growth = {};
        let topK = null,
            topV = 0;
        for (const k of Object.keys(b.sizes)) {
            const d = (b.sizes[k] || 0) - (a.sizes[k] || 0);
            growth[k] = d;
            if (d > topV) {
                topV = d;
                topK = k;
            }
        }
        const topGrower = topK
            ? `${topK} ${a.sizes[topK]}→${b.sizes[topK]} (+${topV} über ${Math.round(dt)}s)`
            : "keine Sammlung wächst";
        // V18.295 — wächst die SZENE, NENNE die Objekt-Art (der eigentliche Schuldige).
        const sceneBreakdown = topK === "sceneChildren" ? this._flightRecorderSceneBreakdown() : null;
        const breakdownStr = sceneBreakdown ? ` → Szene-Inhalt: ${sceneBreakdown.join(", ")}` : "";
        let verdict;
        if (heapRate != null && heapRate > 0.3) {
            verdict = `LECK: Heap +${heapRate} MB/s über ${Math.round(dt)}s — der größte Wächst: ${topGrower}${breakdownStr}.`;
        } else if (heapRate != null) {
            verdict = `Heap stabil (+${heapRate} MB/s über ${Math.round(dt)}s). Größter Wächst: ${topGrower}${breakdownStr}.`;
        } else {
            verdict = `kein Heap-Messwert (performance.memory fehlt). Größter Wächst: ${topGrower}${breakdownStr}.`;
        }
        // Einmal laut melden, sobald ein klares Leck steht. Ramp-Gate: während die Welt zum Ziel-Ring
        // RAMPT (Boot/Welt-Wechsel), ist Wachstum normal — erst am Ziel wird gemeldet; ein echtes Leck
        // wächst weiter, ein Boot-Transient verstummt.
        const _ramping =
            this.state._activeRingRadius != null &&
            this.state._activeRingRadius < Math.max(1, Math.min(12, this.state.chunkRingRadius || 4));
        if (!fr._leakAnnounced && !_ramping && ((heapRate != null && heapRate > 0.5) || topV > 200)) {
            fr._leakAnnounced = true;
            this.log(`Flugschreiber LECK-VERDACHT — ${verdict}`, "INFO");
        }
        return {
            heapMB: b.heapMB,
            heapGrowthMBPerSec: heapRate,
            windowSec: +dt.toFixed(0),
            verdict,
            topGrower,
            sceneBreakdown,
            sizesNow: b.sizes,
            growthOverWindow: growth,
        };
    }

    // Sichern (Seite verlassen oder versteckt): als anazhRealmPerf.json POSTen NUR auf dem lokalen save-server (sonst
    // stiller Skip), headless nie. Fire-and-forget; `final` (pagehide) lässt den Request die Seite überleben.
    _flightRecorderSave(final) {
        try {
            const trace = this._flightRecorderBuildTrace();
            if (!trace) return;
            const r = this.state.renderer;
            if (r && r._isHeadlessNull) return; // Gate sauber halten — kein File im headless-Lauf
            if (typeof fetch === "undefined" || !this.isSaveServerHost || !this.isSaveServerHost()) return;
            fetch("http://localhost:4312/api/perf-trace", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ trace }),
                keepalive: !!final, // beim pagehide den Request überleben lassen
            })
                .then(() => {
                    const fr = this.state.flightRecorder;
                    if (fr && !fr._announced) {
                        fr._announced = true;
                        this.log(
                            "Flugschreiber aktiv — die echte Frame-Last fließt nach anazhRealmPerf.json (öffne `perf` für das Live-Fenster).",
                            "INFO"
                        );
                    }
                })
                .catch(() => {});
        } catch {
            /* der Flugschreiber darf NIE stören */
        }
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_dirigent_regler]);

// ===== ATLAS · Dirigent/regler — Außen-Konstanten =====
// DIE FADEN-UHR (die Buch-Uhr am Wirt, takt1): jeder Faden der Seite trägt seinen Namen (`new Worker(url, { name })`) und das Buch,
// das ihn baute (die erste Datei unter stamm/ im Stapel seines Baus); jede Antwort, die der Wirt einarbeitet, zählt ihre ms beim
// Namen (`offen` bis zum nächsten Kopf des Takts, `_uhrKopf`, und `ms` · `n` · `post` je Sitzung für `perfSense.faeden`). EINE
// Stelle für alle Fäden — kein Faden und kein Buch ändert dafür eine Zeile, kein neuer Kanal, kein Ping.
AnazhRealm._fadenUhrAnlegen = () => {
    const W0 = globalThis.Worker;
    if (typeof W0 !== "function" || W0.__fadenUhr) return;
    const uhr = globalThis.__fadenUhr || (globalThis.__fadenUhr = { je: new Map() });
    const eintrag = (name, buch) => {
        let e = uhr.je.get(name);
        if (!e) uhr.je.set(name, (e = { ms: 0, n: 0, post: 0, offen: 0, buch }));
        return e;
    };
    const gemessen = (e, f) =>
        function (ev) {
            const t = performance.now();
            try {
                return f.call(this, ev);
            } finally {
                const d = performance.now() - t;
                e.ms += d;
                e.offen += d;
                e.n++;
            }
        };
    const huellen = new WeakMap();
    class Faden extends W0 {
        constructor(url, opts) {
            super(url, opts);
            const m = /stamm\/([a-z0-9-]+)\.js/.exec(
                String(new Error().stack || "")
                    .split("\n")
                    .filter((z) => !z.includes("dirigent-regler"))
                    .join("\n")
            );
            this.__faden = eintrag((opts && opts.name) || "faden", m ? m[1] : "faden");
        }
        set onmessage(f) {
            this.__roh = f;
            super.onmessage = typeof f === "function" ? gemessen(this.__faden, f) : f;
        }
        get onmessage() {
            return this.__roh !== undefined ? this.__roh : super.onmessage;
        }
        addEventListener(typ, f, o) {
            if (typ !== "message" || typeof f !== "function") return super.addEventListener(typ, f, o);
            let h = huellen.get(f);
            if (!h) huellen.set(f, (h = gemessen(this.__faden, f)));
            return super.addEventListener(typ, h, o);
        }
        removeEventListener(typ, f, o) {
            return super.removeEventListener(typ, (typ === "message" && huellen.get(f)) || f, o);
        }
        postMessage(...a) {
            this.__faden.post++;
            return super.postMessage(...a);
        }
    }
    Faden.__fadenUhr = true;
    globalThis.Worker = Faden;
};
AnazhRealm._fadenUhrAnlegen();
// (Die Ränder der Bauten und des Laubs stehen im Kern, foundry-core `LOD_AUGE` T.rand, gelesen über `_randSchirm`; die Vegetation
// eines Chunks füllt nur binnen des Laub-Rands, `_laubRand`, gekappt am gebauten Ring — er wächst mit Ring und Schirm, nie mit
// der Last oder dem Regler.)
AnazhRealm.INP_FENSTER = 2000; // so viele Interaktionen hält das Bedienungs-Ohr (spielgang.K3), die älteste weicht
AnazhRealm.PERF_FOLIAGE_DENSITY_GROW_STEP = 0.012; // pro Aktuator-Tick — sanftes Nach-Verdichten
// Die Wand der Laub-Dichte gegen den Grenzzyklus: Wachsen erst nach so vielen SIM-Sekunden ohne Über-Budget-Frame (kein Jagen
// kurzlebigen Kopfraums); Schrumpfen erst ab diesem Anteil ihrer Spanne (der Wert von bis w28-nadel-bestand: 8 m über die Spanne
// 70–240 m des damals wachsenden Laub-Radius).
AnazhRealm.PERF_FOLIAGE_GROW_RUHE_S = 4;
AnazhRealm.PERF_FOLIAGE_DICHTE_TOTBAND = 8 / 170;
// Der EINE forceWebGL-Hook: die Boot-Probe (gate:webgl-probe) erzwingt den r184-WebGL2-Rückfall;
// alle fünf Renderer-Münzstellen (Welt · Feed-/Hof-/Ich-Bühne · Workshop-Preview) lesen diesen
// Chokepoint über `_rendererGeraet` → die erzwungene Welt fährt EIN Backend.
AnazhRealm._forceWebGL = function () {
    return typeof window !== "undefined" && window.__anazhForceWebGL === true;
};
// Performance-Regelkreis: die Loop-Phasen, deren Kosten der Nexus pro Frame misst (perfSense.phase).
AnazhRealm.PERF_PHASES = Object.freeze(["streaming", "waterIso", "archCulling", "creatures", "physics", "render"]);
// DIE DOMÄNEN DES REGLERS je Teil der Buch-Uhr (`_perfDomaenen`): was seine Stellgrößen regeln; jeder Bauer des Planers zählt zum Strom
// (`_istBauer`), sein Wasser für sich. Teile ohne Domäne (Licht, Rauch, Kamera, Fäden, …) stehen in `perfSense.buch`, nie im Regler.
AnazhRealm.PERF_DOMAENE = Object.freeze({
    _loopFixedStep: "physics",
    _loopVoxelStreaming: "streaming",
    _runFrameScheduler: "streaming",
    _bedarfTakt: "streaming",
    _ensureFarWaterSheet: "streaming",
    _tickWerkAlter: "streaming",
    _tickWegeKarte: "streaming",
    _wegeRaeumen: "streaming",
    _tickSeason: "streaming",
    _ackerKoerperTakt: "streaming",
    _tickRain: "streaming",
    _tickBrand: "streaming",
    _tickDruck: "streaming",
    _tickCanopyStreaming: "streaming",
    _stauFelder: "streaming",
    _tickWorldWaterCA: "streaming",
    _bauPflichtGang: "streaming",
    tickArchitectureCulling: "archCulling",
    _loopWeatherAndGrowth: "creatures",
    // die Welt-Uhr (A220: bis hier ungenannt unter `_loopWeatherAndGrowth`) — dasselbe Buch, die Summe bleibt
    _pegelUhr: "creatures",
    _hangTakt: "creatures",
    _wetterUhrTakt: "creatures",
    updateCreatures: "creatures",
    _tickBewohner: "creatures",
    _tickVerkehr: "creatures",
    _vogelTakt: "creatures",
    _fischTakt: "creatures",
    _bestaeuberTakt: "creatures",
    _artenImBild: "creatures",
    _tierZeilen: "creatures",
    _loopShadowUpdate: "render",
    _loopRender: "render",
    // die Träger des Bilds (takt2, `_loopRender` → die Uhr nennt sie beim Buch): die Frist zieht ihre Summe ab (`phase.render`)
    _ruheImBild: "render",
    _tickChunkSatz: "render",
    _followCelestialBodies: "render",
    _weltLichtTakt: "render",
    _tickGrasBend: "render",
    _ensurePostProcessing: "render",
    _leuchtTakt: "render",
    _zugangTakt: "render",
    "zeichnen:szene": "render",
    "zeichnen:schatten": "render",
    "zeichnen:nach": "render",
    _spiegelPassZeichne: "render",
    _kontaktPassZeichne: "render",
    _ankunftsBild: "render",
    _gpuKehraus: "render",
    // die Schritte des Akkumulators (takt2, `_stepFixedSim`)
    _loopPlayerMovement: "physics",
    _loopPhysicsSync: "physics",
    _geraeteSchwingen: "physics",
    _rittSchritt: "physics",
    _verkehrSchritt: "physics",
    _kreaturStossSchritt: "physics",
    _trittDerLeiber: "physics",
    _leibKontakte: "physics",
    _freiSchritt: "physics",
    _anlegerTakt: "physics",
    _lockstepCaptureFrame: "physics",
});
// DIE PÄSSE DER ZEICHNUNG (`_uhrZeichnet`): das Buch eines Passes ist das Buch des Glieds, das ihn ordnet — die Szene die Reihe alles
// Opaken (`_zeichenRang`, Bild/kosten), die Kaskaden ihr Takt (`_loopShadowUpdate`, Bild/schatten), die Kette ihr Bau (Bild/kosten).
// Das Band (Carucci, GPU Gems 2 Kap. 3, 2005, nach Wloka 2003): 30 000–120 000 Zeichnungen je Sekunde einer CPU ⇒ 8–33 µs je Zeichnung;
// die Szene am Markt Daetert: ≈ 9 ms für ≈ 500 Zeichnungen (18 µs, im Band), die Kaskaden ≈ 2,3 ms.
AnazhRealm.ZEICHEN_PASS = Object.freeze({
    szene: "_zeichenRang",
    schatten: "_loopShadowUpdate",
    nach: "_ensurePostProcessing",
});
// DER STOCKER (`_uhrFalten`): ein Bild über 50 ms — die Schwelle von long-animation-frame und longtask (W3C, Chrome 123+)
AnazhRealm.STOCKER_MS = 50;
// DAS GLIED, DAS DEN FADEN HÄLT (A220, `_perfSenseLap`, die Glieder der Reise): ein Teil, das allein länger als 0,1 s am Stück lief,
// meldet sich beim eigenen Namen — Nielsen 1993 (Usability Engineering, Kap. 5.5): 0,1 s ist die Grenze, unter der eine Antwort
// sofort wirkt; RAIL (Google 2015): Antwort binnen 100 ms. Bis hier hieß ein solches Glied im Bericht des Browsers nur „e“ (der
// Bild-Rufer von three) — gemessen an 30/120: 174 s in EINEM Bild ohne Namen
AnazhRealm.GLIED_HALT_MS = 100;
// der Text des Bruchs (reine Funktion, O(1)): null unter der Schwelle; der Schlüssel ist der Name (`_bruchMelden` zählt Wiederholungen),
// die längste Dauer trägt das Buch der Uhr (`_uhr.gliedMax`)
AnazhRealm.gliedHaeltBruch = function (name, ms, wo) {
    if (!(ms > AnazhRealm.GLIED_HALT_MS)) return null;
    return `GLIED HÄLT DEN FADEN: ${name} lief am Stück über ${AnazhRealm.GLIED_HALT_MS} ms (${wo}; Nielsen 1993: 0,1 s)`;
};
// DIE OHREN DER BUCH-UHR (`_uhrOhren`): ihre Fassung — ein Tausch mit höherer setzt die Beobachter neu (der alte Rückruf fällt)
// und vergisst die gemerkten Bücher der Glieder
AnazhRealm.UHR_OHR_V = 3;
// DIE MÜLLABFUHR IN DER LÜCKE (`_uhrRestBuchen`): so viele MiB muss der Heap in der Lücke verlieren, damit ihre lange Aufgabe `müll`
// heißt — dieselbe Schwelle wie der Hitch-Zähler des Flugschreibers (`gcN`, < −8 MiB ≈ Major-GC); die MB im Namen in ihren Stufen
AnazhRealm.UHR_MUELL_MIB = 8;
// DAS BUDGET DES BILDS (takt16, `_uhrFalten`): `bild` ms je Bild (das Profi-Band, p95 ≤ 33 ms) — je Buch seine VOLLE Scheibe in ms,
// die es nimmt, wenn sich der ganze Schirm ändert; `rest` (das Ungenannte) 5 % des Bilds. Die Scheibe, gegen die ein Buch je Bild
// steht, ist `AnazhRealm.buchScheibeVon(buch, aenderung)` (scheibe1 9.12.): ein Bruchteil dieser vollen nach der Änderung des Bilds.
// `/akt.leistung.scheiben` nennt je Buch Ist, Scheibe(Änderung) und Treiber, `reisst` die Risse mit dem Anteil der Bilder.
// Band: Unreal Animation Budget Allocator (`a.Budget.BudgetMs` 1,0 ms, je Stufe 1,0–2,5 ms für ALLE Figuren); ARINC 653 — jede
// Partition ihr festes Fenster im Zyklus.
AnazhRealm.BILD_SCHEIBE = Object.freeze({
    bild: 33,
    je: Object.freeze({
        "bild-kosten": 9,
        "bild-schatten": 2,
        "siedlung-bewohner": 4,
        "siedlung-verkehr": 1.5,
        "dirigent-takt": 1.5,
        "vegetation-wiese": 1,
        rest: 1.65,
    }),
});
// DIE SCHEIBE ALS FUNKTION VON SCHIRM UND ÄNDERUNG (scheibe1 9.12.; Schöpfer 9.12.: „Leistung ist ein Gesetz der Verteilung, keine
// Messung“; Gebot 7): scheibe(buch, a) = boden + (voll − boden) · bewegt(buch, a) — `voll` die Scheibe des Bild-Budgets
// (`BILD_SCHEIBE.je`, ein Buch ohne eigene `fremd`), `bewegt` ∈ [0, 1] die Änderung, die das Buch treibt: die KAMERA (der Anteil
// neuer Pixel je Bild — Drehung/FOV + Weg/`tiefe` — gegen `neuVoll`: wer den ganzen Schirm binnen einer Sekunde erneuert, 1/30 je
// Bild bei 33 ms, bekommt die volle Scheibe), der SPRUNG (ein Weg über `sprungM` je Bild, 300 m/s bei 30 Bildern/s — kein Gang, kein
// Wagen; `ankunft` Bilder danach die volle Scheibe: die Ankunft lädt), die UHR (nur die Bücher, deren Inhalt f(t) ist — Leiber, Wind,
// Wetter, Wasser, der Takt und sein Sinn —, solange das Bild Spiel-Zeit trägt). Steht der Schirm, darf ein Buch, das nur die Kamera treibt, nur
// `boden` nehmen — die frühere Sonder-Schwelle `BUCH_RUHE` (1 ms, nur stehend, bild-kosten) fiel in diese Funktion. `frei` die Namen der Buch-Uhr,
// die kein Buch der Welt sind. Band: Epic, Animation Budget Allocator (UE 4.27/5): `a.Budget.BudgetMs` 1,0 ms für ALLE Figuren,
// Werte > 0,1 ms — die Signifikanz stuft den Takt; Frostbite FrameGraph (O'Donnell, GDC 2017): ein Pass ohne geänderte Eingabe fällt
// weg; Gregory, Game Engine Architecture 3. Aufl. 2018, Kap. 8: ≈ 30 Systeme teilen das Bild, ein System, dessen Eingang steht, schläft.
// `rausch` das Rauschen des Nervs: die Uhr der Seite ohne crossOriginIsolated löst 100 µs auf (W3C High Resolution Time Level 3,
// §7.1, Chrome/Firefox) — erst ein Überschuss über ihr ist ein Riss, der im Nerv steht (je Bild zählt die Funktion selbst).
// `tiefe` (10 m, das nahe Feld des Ego-Bilds, aus dem die Parallaxe neue Pixel zieht) ist eine Vermutung ohne äußere Zahl.
AnazhRealm.SCHEIBE = Object.freeze({
    v: 4,
    boden: 0.1,
    rausch: 0.1,
    fremd: 1,
    neuVoll: 1 / 30,
    tiefe: 10,
    sprungM: 10,
    ankunft: 30,
    folge: 2,
    uhr: /^(siedlung-(bewohner|menge|verkehr|zug)|vegetation-(wiese|baum)|koerper-(leib|bewegung|seele)|kreatur-(leben|fauna|verhalten|furcht|gehege)|bild-himmel|wasser-(hydro|zellen)|feld-(leben|brand|nexus)|klang|kampf|netz-p2p|dirigent-(takt|regler))$/, // prettier-ignore
    frei: /^(schirm|rest|werkbank|müll|faden|ohne-karte|browser-.*)$/,
});
// der Zustand der Änderung je Welt: die Kamera des letzten Bilds und die Ankunfts-Bilder, die nach einem Sprung bleiben
AnazhRealm._scheibeZustand = function () {
    return { mw: new Float64Array(16).fill(NaN), ankunft: 0, a: { neu: 0, sprung: false, uhr: 0 } };
};
// rein: die Änderung dieses Bilds — `mw` die Welt-Matrix der Kamera (16 Zahlen), `fovRad` ihr Blickwinkel, `dtSec` die Spiel-Zeit des
// Bilds → `Z.a` { neu: Anteil neuer Pixel, sprung, uhr: 0|1 } (dasselbe Objekt je Bild: kein Müll)
AnazhRealm.scheibeAenderung = function (Z, mw, fovRad, dtSec) {
    const S = AnazhRealm.SCHEIBE;
    const a = Z.a;
    a.uhr = dtSec > 0 ? 1 : 0;
    if (!mw) {
        // keine Kamera (der Null-Renderer): kein Schirm, an dem eine Änderung stünde — die volle Scheibe
        a.neu = 1;
        a.sprung = false;
        return a;
    }
    if (!Number.isFinite(Z.mw[0])) {
        // das erste Bild eines neuen Zustands (ein Tausch dieses Buchs, eine neue Welt) merkt die Kamera — kein Ereignis der Welt
        Z.mw.set(mw);
        a.neu = 0;
        a.sprung = false;
        return a;
    }
    const v = Z.mw;
    const weg = Math.hypot(mw[12] - v[12], mw[13] - v[13], mw[14] - v[14]);
    // die Blickrichtung ist die z-Spalte: der Winkel zwischen der alten und der neuen
    const l0 = Math.hypot(v[8], v[9], v[10]) || 1;
    const l1 = Math.hypot(mw[8], mw[9], mw[10]) || 1;
    const c = (v[8] * mw[8] + v[9] * mw[9] + v[10] * mw[10]) / (l0 * l1);
    const winkel = Math.acos(Math.max(-1, Math.min(1, c)));
    Z.mw.set(mw);
    if (weg > S.sprungM) Z.ankunft = S.ankunft;
    else if (Z.ankunft > 0) Z.ankunft--;
    a.sprung = Z.ankunft > 0;
    a.neu = a.sprung ? 1 : Math.min(1, winkel / Math.max(1e-3, fovRad) + weg / S.tiefe);
    return a;
};
// rein: die Bewegung, die ein Buch treibt (`uhr`: das Buch ist f(t)) — 0 der stehende Schirm, 1 die volle Scheibe
AnazhRealm.scheibeBewegt = function (a, uhr) {
    const k = a.sprung ? 1 : Math.min(1, a.neu / AnazhRealm.SCHEIBE.neuVoll);
    return uhr ? Math.max(k, a.uhr) : k;
};
// rein: der Treiber eines Buchs beim Namen (`uhr` oder `kamera`) — die Tür und der Nerv nennen ihn
AnazhRealm.scheibeTreiber = function (buch) {
    return AnazhRealm.SCHEIBE.uhr.test(buch) ? "uhr" : "kamera";
};
// rein: die volle Scheibe eines Buchs (ms je Bild)
AnazhRealm.scheibeVoll = function (buch) {
    const v = AnazhRealm.BILD_SCHEIBE.je[buch];
    return v > 0 ? v : AnazhRealm.SCHEIBE.fremd;
};
// rein: DIE SCHEIBE eines Buchs bei der Änderung `a` (ms je Bild)
AnazhRealm.buchScheibeVon = function (buch, a) {
    const S = AnazhRealm.SCHEIBE;
    const voll = AnazhRealm.scheibeVoll(buch);
    const boden = Math.min(S.boden, voll);
    return boden + (voll - boden) * AnazhRealm.scheibeBewegt(a, S.uhr.test(buch));
};
// rein, DER NERV DER ZELLE: hält das Buch seine Scheibe? (`ms` sein Preis in diesem Bild) — die Namen der Buch-Uhr, die kein Buch
// der Welt sind, halten immer
AnazhRealm.scheibeHaelt = function (buch, ms, a) {
    return AnazhRealm.SCHEIBE.frei.test(buch) || !(ms > AnazhRealm.buchScheibeVon(buch, a));
};
// rein: die mittlere Scheibe der Sekunde aus den Summen der Bewegung (`m.k` Kamera und Sprung, `m.ku` dazu die Uhr) — exakt, weil die
// Scheibe linear in `bewegt` ist
AnazhRealm.scheibeMittel = function (buch, m) {
    const S = AnazhRealm.SCHEIBE;
    if (S.frei.test(buch)) return null;
    const voll = AnazhRealm.scheibeVoll(buch);
    const boden = Math.min(S.boden, voll);
    return boden + (voll - boden) * (S.uhr.test(buch) ? m.ku : m.k);
};
// DER UNTEILBARE SCHRITT (karte1 9.12., gefaltet von scheibe1): ein Buch, dessen Schritt größer ist als seine Scheibe je Bild (ein
// Ring der Karte 4–27 ms gegen 1 ms), spart sie über Bilder an — jedes Bild schreibt dem Konto seinen Anteil an scheibe(buch, a) gut,
// der Schritt beginnt erst, wenn das Konto den erwarteten trägt, und zahlt seine ganze Zeit; so hält das Mittel die Scheibe, auch
// wenn kein einzelnes Bild es kann. Band: ein Impostor backt verteilt neu, alle 5–50 Bilder statt jedes (Forsyth 2001, Game
// Programming Gems 2, „Impostors“). Rein: der erwartete Schritt ist der Median der letzten 16 (ohne Messung 0 — der erste lehrt ihn)
AnazhRealm.scheibeErwartet = function (schrittMs) {
    if (!Array.isArray(schrittMs) || !schrittMs.length) return 0;
    const s = schrittMs.slice(-16).sort((a, b) => a - b);
    return s[s.length >> 1];
};
// rein: die Gutschrift eines Bilds — das Konto wächst höchstens bis zum erwarteten Schritt (Gespartes darüber verfällt, sonst zahlte
// ein langer Halt eine Salve von Schritten in einem Bild)
AnazhRealm.scheibeKonto = function (konto, gut, erwartet) {
    return Math.min((Number.isFinite(konto) ? konto : 0) + gut, Math.max(gut, erwartet));
};
AnazhRealm.scheibeDarf = (konto, erwartet) => konto > 0 && konto >= erwartet;
AnazhRealm._scheibeNervLeer = function () {
    return { v: AnazhRealm.SCHEIBE.v, folge: new Map(), genannt: new Set() };
};
// rein: eine Sekunde des Nervs — `buch` ms je Bild, `sch` die mittlere Scheibe → die NEU genannten [Buch, ms, Scheibe, Sekunden]:
// wer `folge` Sekunden in Folge um mehr als `rausch` über seiner Scheibe lag, einmal je Täter. DIE ANKUNFT URTEILT IHR EIGENES GESETZ (die Raten der
// Ankunft, dirigent-ankunft): eine Sekunde mit `sprung` Bildern fällt aus dem Urteil, die Folge beginnt nach ihr neu
AnazhRealm.scheibeNervUrteil = function (R, buch, sch, sprung = 0) {
    const S = AnazhRealm.SCHEIBE;
    const neu = [];
    if (sprung > 0) {
        R.folge.clear();
        return neu;
    }
    for (const b of [...R.folge.keys()]) if (!(buch[b] > sch[b] + S.rausch)) R.folge.delete(b);
    for (const b in buch) {
        const s = sch[b];
        if (s == null || !(buch[b] > s + S.rausch)) continue;
        const n = (R.folge.get(b) || 0) + 1;
        R.folge.set(b, n);
        if (n >= S.folge && !R.genannt.has(b)) {
            R.genannt.add(b);
            neu.push([b, buch[b], s, n]);
        }
    }
    return neu;
};
// der Selbsttest (rein) → die Fehler: ein Buch, das im stehenden Schirm rechnet, feuert nach zwei Sekunden einmal; dasselbe bei
// gedrehter Kamera (der ganze Schirm neu) bleibt still; ein bewegtes Buch über seiner vollen Scheibe feuert; ein Uhr-Buch (Leiber)
// darf stehend seine Scheibe nehmen; ein einzelner Ausschlag ist Rauschen; der Sprung gibt die volle Scheibe
AnazhRealm._scheibeSelbsttest = function () {
    const f = [];
    const S = AnazhRealm.SCHEIBE;
    const Z = AnazhRealm._scheibeZustand();
    const mw = new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    AnazhRealm.scheibeAenderung(Z, mw, 1.2, 1 / 30);
    for (let i = 0; i < S.ankunft; i++) AnazhRealm.scheibeAenderung(Z, mw, 1.2, 1 / 30);
    const still = { ...AnazhRealm.scheibeAenderung(Z, mw, 1.2, 1 / 30) };
    if (still.neu !== 0 || still.sprung) f.push("stehend: " + JSON.stringify(still));
    if (AnazhRealm.scheibeHaelt("bild-kosten", 2, still)) f.push("bild-kosten 2 ms im stehenden Schirm hielt");
    if (!AnazhRealm.scheibeHaelt("siedlung-bewohner", 2, still)) f.push("die Leiber 2 ms stehend rissen (Uhr-Buch)");
    if (!AnazhRealm.scheibeHaelt("schirm", 20, still)) f.push("das Warten auf den Schirm riss");
    // eine Drehung um 0,1 rad je Bild bei 1,2 rad Blick: 8 % neu ≥ 1/30 → die volle Scheibe
    const dreh = new Float64Array(mw);
    dreh[8] = Math.sin(0.1);
    dreh[10] = Math.cos(0.1);
    const gedreht = { ...AnazhRealm.scheibeAenderung(Z, dreh, 1.2, 1 / 30) };
    if (!AnazhRealm.scheibeHaelt("bild-kosten", 8.9, gedreht)) f.push("bild-kosten 8,9 ms bei gedrehter Kamera riss: " + JSON.stringify(gedreht)); // prettier-ignore
    if (AnazhRealm.scheibeHaelt("bild-kosten", 9.5, gedreht))
        f.push("bild-kosten 9,5 ms über der vollen Scheibe 9 hielt");
    const weit = new Float64Array(dreh);
    weit[12] = 500;
    if (!AnazhRealm.scheibeAenderung(Z, weit, 1.2, 1 / 30).sprung) f.push("500 m in einem Bild ist kein Sprung");
    // der Nerv: zwei Sekunden in Folge → einmal; ein Ausschlag still; nie zweimal
    const R = AnazhRealm._scheibeNervLeer();
    const sch = { "bild-kosten": AnazhRealm.scheibeMittel("bild-kosten", { k: 0, ku: 1 }), "siedlung-bewohner": 4 };
    const ein = AnazhRealm.scheibeNervUrteil(R, { "bild-kosten": 3, "siedlung-bewohner": 3 }, sch);
    if (ein.length) f.push("ein Ausschlag feuerte: " + JSON.stringify(ein));
    const R3 = AnazhRealm._scheibeNervLeer();
    const knapp = { "bild-kosten": sch["bild-kosten"] + S.rausch / 2 };
    AnazhRealm.scheibeNervUrteil(R3, knapp, sch);
    if (AnazhRealm.scheibeNervUrteil(R3, knapp, sch).length) f.push("ein Überschuss im Rauschen der Uhr feuerte");
    const zwei = AnazhRealm.scheibeNervUrteil(R, { "bild-kosten": 3, "siedlung-bewohner": 3 }, sch);
    if (zwei.length !== 1 || zwei[0][0] !== "bild-kosten")
        f.push("provoziert (3 ms stehend, 2 s): " + JSON.stringify(zwei));
    if (AnazhRealm.scheibeNervUrteil(R, { "bild-kosten": 3 }, sch).length) f.push("derselbe Täter zweimal genannt");
    const R2 = AnazhRealm._scheibeNervLeer();
    AnazhRealm.scheibeNervUrteil(R2, { "bild-kosten": 3 }, sch);
    if (AnazhRealm.scheibeNervUrteil(R2, { "bild-kosten": 3 }, sch, 12).length)
        f.push("eine Sekunde der Ankunft feuerte");
    return f;
};
// DIE GPU-SCHEIBE JE KLASSE (bild-diaet 3, `_gpuScheibeStand`): das GPU-Budget des Bilds bei der Skala des Urteils (`bild`: das Ziel
// der Skala × (1 − Luft), SZENE_SKALA_MESSUNG 34 × 0,9 = 30,6 ms) — je Klasse ihre Scheibe in ms; `schatten` und `nach` sind eigene
// Pässe (live gestempelt), die Klassen in `szene` teilen den Szenen-Pass (gemessen per Zerlegung), was dort übrig bleibt, trägt
// den Rest (Himmel, Wasser, Streu, Tier, Feld-Pass). Band: Epic, Lumen Performance Guide (UE 5): GI und Reflexionen 4 ms bei 60 fps,
// 8 ms bei 30 fps (1080p, Konsole) — EIN System, EIN Budget; Unreal `stat gpu` je Pass. Die Scheiben am Dorf (4496, Radeon 890M,
// diaet2 7.12.: GPU p50 15,5 / p95 23,9 ms bei Skala 0,625 — bau 7,5–8,4 · bewohner 3,9 · nahWiese 3,1 · schatten 0,25 ms).
AnazhRealm.GPU_SCHEIBE = Object.freeze({
    bild: 30.6,
    je: Object.freeze({ bau: 4, bewohner: 2.5, nahWiese: 2, baum: 3, boden: 3, schatten: 2.5, nach: 3 }),
    szene: Object.freeze(["bau", "bewohner", "nahWiese", "baum", "boden"]),
});
// DER STREIFEN DER LEISTE (`_bildStreifen`): sein Fenster (s), die Bildzeit seiner vollen Höhe (ms) und das Band, unter dem er grau
// bleibt — das Profi-Band p95 ≤ 33 ms (docs/roadmap.md §0.v1)
AnazhRealm.STREIFEN_S = 30;
AnazhRealm.STREIFEN_DECKE_MS = 100;
AnazhRealm.STREIFEN_GRAU = [214, 200, 170, 115]; // das Band: ruhig, halb durchsichtig (ISA-101)
AnazhRealm.PERF_BAND_MS = 33;
// Die DECKE: über dieser Frame-Zeit drosselt der Regler die Qualität (≈59 fps); der Wachstums-Boden
// liegt PERF_HEADROOM_MS darunter.
AnazhRealm.PERF_TARGET_MS = 17;
// DIE EINMESSUNG DER SKALA (w28-bild-preis, `_szeneSkalaMessen`): je Fenster von `fensterMs` gezeichneter Bild-Zeit (≥ 10 s:
// höchstens ein Schritt je Fenster) urteilt die Sitzung die GPU-Zeit je Bild — p95 über dem Budget `zielMs` × (1 − `luft`)
// (zielMs 34: die Preis-Treppe am Raster des Schirms, 4 Takte bei 120 Hz = 33,5 ms, 2 bei 60 Hz = 33,3 ms; Epic Dynamic Resolution:
// FrameTimeBudget 33,3 ms, TargetedGPUHeadRoomPercentage 10 %) → hinab bis zu der Stufe, an der p95 × Pixel-Verhältnis das Budget
// hielte; hinauf nur, wenn p95 × Pixel-Verhältnis unter `aufAnteil` · Budget bliebe.
// DER FRÜHE ABSTIEG (w28-wiese-takt): nach `abMs` Bild-Zeit und mindestens `abBilder` gemessenen Bildern urteilt das Fenster einmal
// vorab — liegt schon das `abQuantil` der GPU-Zeit über dem Budget, geht die Skala sofort. Hinauf urteilt nur das ganze Fenster.
// `ablage`: der Schlüssel, unter dem die gefundene Stufe beim Spieler liegt — nur das Holz des Geräts liest sie (`_holzGemessen`).
AnazhRealm.SZENE_SKALA_MESSUNG = Object.freeze({
    stufen: Object.freeze([1, 0.875, 0.75, 0.625, 0.5]),
    fensterMs: 10000,
    zielMs: 34,
    luft: 0.1,
    aufAnteil: 0.85,
    abMs: 3000,
    abBilder: 30,
    abQuantil: 0.8,
    // DER PREIS JE PIXEL (`_pixelPreisMessen`): ein Urteil je Stufe gilt `modellMs`; weniger Pixel, die höchstens `kauftNichts`
    // über der billigsten Stufe kosten, kaufen nichts; ohne zweite Stufe prüft die Sitzung die Stufe darüber, solange p95 unter
    // `probeBis` × Budget liegt
    modellMs: 300000,
    kauftNichts: 0.1,
    probeBis: 1.15,
    ablage: "anazh.szeneSkala.geraet",
    holz: "anazh.holz.geraet",
});
// DER PREIS JE PIXEL IST PHYSIK (rein, karte4; Binks, Intel „Dynamic Resolution Rendering“ 2011: die Skala kauft den Anteil, der mit
// den Pixeln geht): `pkt` je Stufe [s², p50, p95], `c` die Spalte → [fest, fuell] der Geraden GPU = fest + fuell · s² (kleinste
// Quadrate), oder null, wenn die Stufen keinen Preis tragen — mehr Pixel kosten nie weniger Zeit: eine Steigung < 0 heißt, die Stufen
// urteilten über verschiedene Welten (die Stufe 0,75 an 4496 9.12. fiel bei t = 157 s ins Laden, 0,625 bei 356 s: p50 20,7 ↔ 38,2 ms),
// nie „die Skala kauft nichts“. Bis hier wurde sie zum Mittel als fester Preis (fest95 48,5 ms + 0 ms/MP, FUND 1ccd42b351), und der
// Regler hob die Skala bei einer GPU über dem Budget. Ein negativer Achsenabschnitt ist die ganze Füllung (fest 0).
AnazhRealm.pixelPreisGerade = function (pkt, c) {
    const n = pkt.length;
    let sx = 0, sy = 0, sxx = 0, sxy = 0; // prettier-ignore
    for (const p of pkt) [sx, sy, sxx, sxy] = [sx + p[0], sy + p[c], sxx + p[0] * p[0], sxy + p[0] * p[c]];
    const d = n * sxx - sx * sx;
    if (!(d > 0)) return null; // eine Stufe allein trägt keine Gerade
    const b = (n * sxy - sx * sy) / d;
    if (!(b >= 0)) return null;
    const a = (sy - b * sx) / n;
    return a < 0 ? [0, sxy / sxx] : [a, b];
};
// DER NERV DER SKALA (rein, karte4 — Epic Dynamic Resolution UE 5: die Auflösung steigt nur mit Luft unter dem GPU-Budget, Budget
// 33,3 ms bei 10 % Luft; hier SZENE_SKALA_MESSUNG zielMs × (1 − luft) = 30,6 ms): `von` → `nach` die Skala, die der Regler SETZT, `p95`
// die GPU-Zeit des Fensters, das urteilte → die Zeile des Bruchs, wenn mehr Pixel kommen, während die GPU über dem Budget liegt, sonst null
AnazhRealm.skalaSteigtUeberBudget = function (von, nach, p95, budget) {
    if (!(nach > von) || !(p95 > budget)) return null;
    return `SKALA STEIGT ÜBER DEM BUDGET: ${von} → ${nach} bei GPU p95 ${(+p95).toFixed(1)} ms über ${(+budget).toFixed(1)} ms`;
};
// der Selbsttest beider (rein): die Fälle von 4496 9.12. und ihre Mutanten → [Fehler]
AnazhRealm._skalaSelbsttest = function () {
    const f = [];
    const G = AnazhRealm.pixelPreisGerade;
    // die drei Stufen der Sitzung an 4496 (0,75 im Laden, 0,625 und 0,5 am Markt): p50 mit Steigung < 0 → kein Preis (der Regler braucht beide)
    const welt = [
        [0.5625, 20.73, 39.98],
        [0.390625, 38.16, 59.25],
        [0.25, 27.41, 34.9],
    ];
    if (G(welt, 1) && G(welt, 2))
        f.push("drei Stufen aus zwei Welten trugen einen Preis: " + JSON.stringify(G(welt, 1)));
    // die zwei Stufen am Markt allein: fest ≈ 8,2 ms, Füllung ≈ 76,8 ms bei voller Auflösung
    const markt = G(
        [
            [0.390625, 38.16, 59.25],
            [0.25, 27.41, 34.9],
        ],
        1
    );
    if (!markt || Math.abs(markt[0] - 8.2) > 0.2 || Math.abs(markt[1] - 76.5) > 1) f.push("der Markt trug nicht fest 8,2 + 76,5 · s²: " + JSON.stringify(markt)); // prettier-ignore
    if (G([[0.25, 10, 12]], 1)) f.push("eine Stufe allein trug eine Gerade");
    const voll = G(
        [
            [0.25, 5, 6],
            [0.5625, 20, 24],
        ],
        1
    );
    if (!voll || voll[0] !== 0) f.push("ein negativer Achsenabschnitt blieb fest < 0: " + JSON.stringify(voll));
    // der Nerv: provoziert (0,5 → 0,625 bei 34,9 > 30,6) feuert, hinab oder unter dem Budget still
    if (!AnazhRealm.skalaSteigtUeberBudget(0.5, 0.625, 34.9, 30.6))
        f.push("der Nerv schwieg beim Schritt hinauf über dem Budget");
    if (AnazhRealm.skalaSteigtUeberBudget(0.625, 0.5, 59.3, 30.6)) f.push("der Nerv feuerte beim Schritt hinab");
    if (AnazhRealm.skalaSteigtUeberBudget(0.5, 0.625, 24, 30.6)) f.push("der Nerv feuerte unter dem Budget");
    return f;
};
// V18.281 — DER ATEM-KOPFRAUM: die Schönheit wächst nur, wenn die Frame-Zeit ≥ diesen
// Abstand UNTER der Decke liegt (17 − 4 = 13 ms ≈ 77 fps). Das Totband [13..17 ms] ist die
// Lunge des Systems: dazwischen hält der Regler → fps ruht über 60 statt am 59er-Anschlag.
AnazhRealm.PERF_HEADROOM_MS = 4;
AnazhRealm.PERF_SENSE_ALPHA = 0.12; // EWMA-Gewicht: ruhige, peer-konsistente Wahrnehmung
// GPU-ZEIT-WELLE — wie lange ein per timestamp-query aufgelöster GPU-Messwert als „echt"
// gilt: bleibt die nächste Auflösung länger aus (Headless-Wechsel, Device-Verlust,
// stockende mapAsync-Kette), fällt `_perfGpuSample` ehrlich auf den Proxy zurück.
AnazhRealm.PERF_GPU_TS_STALE_MS = 2000;
AnazhRealm.PERF_GPU_TS_TAKT_MS = 250; // der Takt des Lesers (`_perfGpuResolveKick`): ein Achtel der Frische
// die Namen je Stempel-Schlüssel bis zum nächsten Auflösen (`_gpuPassMerken`): der Pool fasst 1 024 Läufe (2 048 Abfragen)
AnazhRealm.GPU_PASS_MERKEN = 4096;
// DIE ZEIT-TAFEL (A207, `zeitTafel`): was keinen Namen trägt — der Rest der Uhr, der Browser ohne Namen, der Pass ohne Namen, der
// Szenen-Rest ohne Klasse; eine Klasse gilt, solange ihre Strecke sie in ZEIT_FRISCH_MS maß (sonst ist sie gegangen)
AnazhRealm.ZEIT_UNBENANNT = /^(rest|browser-ungenannt|\?|szene:\?|szene:rest)$/;
AnazhRealm.ZEIT_FRISCH_MS = 5000;
// DER STOFF HERAUS (A207, `_gpuStreckeZaehlen`): die größten Stoffe ohne Haushalt-Klasse ab dieser Zahl Dreiecke bekommen ihre eigene
// Strecke (`stoff:<name>`), höchstens ZEIT_STOFF_N — der Rest der Szene trägt so seine Namen
AnazhRealm.ZEIT_STOFF_MIN = 1000;
AnazhRealm.ZEIT_STOFF_N = 3;
// V18.293 — DER FLUGSCHREIBER (Blackbox): wie viele schlimmste Frames pro Sitzung behalten
// (WORST_CAP), wie oft der Leck-Detektor im Leerlauf eine Probe nimmt (PROBE_MS) und ab welcher Frame-Zeit ein Frame
// als „Stocker" gilt (FREEZE_MS ≈ unter 20 fps = spürbar).
AnazhRealm.FLIGHT_RECORDER_WORST_CAP = 12;
AnazhRealm.FLIGHT_RECORDER_FREEZE_MS = 50;
AnazhRealm.FLIGHT_RECORDER_PROBE_MS = 4000;
// DER BILD-ZEIT-RING (`_flightRecorderTick`, `_preisFenster`): 60 s bei jeder Bildrate — Bilder unter 1000/144 ms legen sich in einen
// Platz (größtes Bild + Zahl), fest 2 × 60 × 144 = 17 280 Plätze ≈ 480 KB, kein Wachsen
AnazhRealm.BILD_RING_S = 60;
AnazhRealm.BILD_RING_HZ = 144;
// der Preis erst, wenn `_weltOffen` so lange leer ist (Koordinator 4.12.: leer plus ≥ 65 s Ruhe; das Fenster selbst ist 60 s)
AnazhRealm.PREIS_RUHE_S = 65;
// die Zeile same.preis (`_preisZeile`): das Soll des Preises (Klasse Ort: p95 ≤ 34 ms, größtes Bild ≤ 101 ms) und ihr Takt in Sekunden
AnazhRealm.PREIS_ZEILE = Object.freeze({ leiter: "same.preis", p95: 34, max: 101, takt: 10 });
// PID-Gewichte (velocity-Form auf loadScale). Konservativ: stabil > schnell.
AnazhRealm.PERF_PID = Object.freeze({ p: 0.25, i: 0.5, d: 0 });
// Die Stellgrößen-Bänder [min(=max gedrosselt), max(=volle Qualität)]. Der
// Regler interpoliert je nach loadScale × gemessenem Subsystem-Kosten-Anteil.
AnazhRealm.PERF_LEVERS = Object.freeze({
    streamBudgetMs: [2.5, 5], // _loopVoxelStreaming Frame-Budget
    streamMaxPerFrame: [3, 6], // _loopVoxelStreaming max Chunks/Frame
    shadowMinInterval: [1, 5], // _loopShadowUpdate min Frames zwischen Schatten-Renders (V18.264)
});
// HOLZ-LEITER: EIN Daten-Profil je Hardware-Klasse setzt die FERNE-Deckel (Ring · Schatten-Frustum ·
// Fern-Wasser · Pixel-Cap · Antialias); die NÄHE (Voxel-Detail · LOD0 · Substanz) bleibt immer voll.
// Der EINE PID atmet darunter (Profil = Start + Deckel, kein Parallel-Regler). Wahl: ?holz=<name> >
// localStorage anazhHolz > AUTO (Software-Adapter swiftshader/llvmpipe/lavapipe → kienspan; die gemessene unterste
// Szenen-Stufe des Geräts → nah, `_holzGemessen`).
AnazhRealm.HOLZ_PROFILE = Object.freeze({
    voll: Object.freeze({ ring: 4, shadowRange: 170, farWater: null, pixelCap: 2, antialias: true }),
    nah: Object.freeze({ ring: 3, shadowRange: 110, farWater: false, pixelCap: 1.25, antialias: true }),
    kienspan: Object.freeze({ ring: 2, shadowRange: 0, farWater: false, pixelCap: 1, antialias: false }),
});
