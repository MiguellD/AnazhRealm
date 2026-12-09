class AnazhRealm_klang {
    // ===== ATLAS · Klang — Lofi-Symphonie · Umwelt-Klang · Resonanz-Pings =====
    // ### anazhSymphony ###
    // Web Audio: EIN Kontext, EIN Master (UMWELT.masterBasis × Master-Regler). Darauf: die Lofi-Musik (klang:GENRES)
    // und die KLANG-WELT (klang:UMWELT) — Wind · Laub · Ufer · Fluss · Fall · Regen · Glut · Vögel · Grillen aus der
    // Lage am Ohr, der Tier-Ruf aus dem Körper. Der AudioContext braucht eine User-Geste (Autoplay-Policy); headless
    // umgeht `--autoplay-policy=no-user-gesture-required` das.
    initSymphony() {
        const s = this.state.symphony;
        if (s.enabled) return true;
        const AudioCtor = typeof AudioContext !== "undefined" ? AudioContext : window.webkitAudioContext;
        if (!AudioCtor) {
            this.log("Web Audio API nicht verfügbar — Symphonie bleibt stumm", "WARNING");
            return false;
        }
        const UM = AnazhRealm._umweltGesetz(); // Kern-Pflicht VOR dem Kontext: kein halber Graph
        const ctx = new AudioCtor();
        if (ctx.state === "suspended" && typeof ctx.resume === "function") {
            ctx.resume();
        }
        // Master-Bus: UMWELT.masterBasis × masterVolume (0..1); der UI-Schieber zieht live nach (slidersInitDOM).
        const masterGain = ctx.createGain();
        const masterVol = typeof s.masterVolume === "number" ? s.masterVolume : 1.0;
        masterGain.gain.value = UM.UMWELT.masterBasis * masterVol;
        // Die Spitzen-Wand hinter dem Master (klang:UMWELT.spitze, Wirt UND Lab): bis −6 dBFS exakt linear, darüber
        // weich gegen −1 dBFS — das Knistern der Glut auf Armlänge und der Sturm im Wald clippen nicht mehr.
        const spitze = UM.kern.umweltSpitze(ctx);
        masterGain.connect(spitze.eingang);
        spitze.ausgang.connect(ctx.destination);
        s.spitze = spitze;

        // W4 V2 — die Lofi-Pad-Schicht (klang:GENRES).
        s.lofi = this._buildLofiLayer(ctx, masterGain);
        // Welle 5 Klang — die Klang-Welt (klang:UMWELT) auf ihrem Bus.
        s.umwelt = this._umweltKlangBauen(ctx, masterGain, UM);
        // Die Welle des Abrollens (klang:FAHRT, je Kontext einmal) backt beim Einschalten, und EINE stumme
        // Stimme geht einmal Bau, Lage und Halt (ihr Code liegt warm) — nie im Bild des Aufsitzens in Fahrt (die Spitze der Fahrt:
        // der erste Bau, headless 2,0–2,3 ms, w13-klang-fahrt).
        // DER MOTOR ALS KÖRPER (omen-klang-2): der Prozessor "omen-motor" (klang-motor.worklet.js, neben dem Kern) lädt einmal je
        // Kontext; jede Stimme rechnet den Motor dann Probe für Probe im Audio-Faden. Bis er steht, schweigt der Motor (das Rollen
        // klingt). Lädt er nicht, ist das ein BRUCH beim Namen, mit dem Grund (omen-klang-3) — es gibt keinen stillen Zwilling.
        // die Adresse des Prozessors nach einem heißen Tausch (stamm/studio-bruecke.js `_workletTausch`), sonst neben dem Kern
        UM.kern
            .fahrtMotorLaden(ctx, this._workletAdressen && this._workletAdressen.get("klang-motor.worklet.js"))
            .then((l) => {
                if (!l.ok) this._bruchMelden(`KLANG-MOTOR: der Körper lädt nicht, der Motor schweigt — ${l.grund}`);
            });
        UM.kern.fahrtWelle(ctx);
        const warm = UM.kern.fahrtStimme(ctx, ctx.createGain());
        // DIE HUFE liegen mit warm (Kopf „Hufe hören“): der Takt und EIN Puffer in der stummen Stimme, dazu jeder Zweig des Puffer-Baus
        // (Eisen, Streu der Erde, Knirschen des Schnees, Klaue, Kummet, Joch) — kalt kostete der erste Puffer im Bild des ersten
        // Gespanns 5–9 ms (node, erster Ruf), warm 0,2–0,6 ms
        const gw = UM.kern.fahrtGespann({ zahl: 1, kg: 500, huf: "eisen", anspannung: "kummet" }, { omega: 6, schritt: 1.4 }, "pflaster", 0); // prettier-ignore
        warm.anwenden({ v: 0, vmax: 1, motor: true, gespann: gw, ...UM.kern.fahrtAmOhr({}, {}) }, ctx.currentTime);
        warm.stop(ctx.currentTime);
        UM.kern.hufPuffer(ctx.sampleRate, "eisen", "erde", 500, 1, 1);
        UM.kern.hufPuffer(ctx.sampleRate, "klaue", "schnee", 500, 1, 1);
        UM.kern.geschirrPuffer(ctx.sampleRate, "kummet", 1);
        UM.kern.geschirrPuffer(ctx.sampleRate, "joch", 1);

        s.ctx = ctx;
        s.masterGain = masterGain;
        s.enabled = true;
        this.log("anazhSymphony aktiviert: Lofi + Klang-Welt live", "INFO");
        return true;
    }

    disposeSymphony() {
        const s = this.state.symphony;
        if (!s.enabled || !s.ctx) return;
        try {
            if (s.umwelt && s.umwelt.graph) s.umwelt.graph.stopAlle();
            if (s.umwelt && s.umwelt.werkstatt) s.umwelt.werkstatt.terminate();
            const bauten = s.umwelt && s.umwelt.raumStrahl.bauten;
            if (bauten && this._blockerWachen) this._blockerWachen.delete(bauten.wache); // die Wache des Schwenks geht mit
            s.ctx.close();
        } catch (err) {
            this.log(`Symphonie-Dispose-Fehler: ${err.message}`, "WARNING");
        }
        s.ctx = null;
        s.enabled = false;
        // Die Lofi-Oszillatoren und die Umwelt-Quellen sind transient (auto-stop); Gain + Filter räumt der GC
        // mit dem geschlossenen ctx.
        s.lofi = null;
        s.umwelt = null;
        s.fahrt = null; // die Stimme der Fahrt starb mit dem Kontext
        s.masterGain = null;
        s.spitze = null;
    }
    // DIE SYMPHONIE SCHWEIGT, WÄHREND `f` LÄUFT — die EINE Naht des Stummschaltens (der Wurf einer Gruppe `_kreaturWurf`, der Massen-
    // Spawn und die Wiederkehr eines Stands `spawnCreatures`, `_wesenKehrenWieder`): kein Ruf eines Geborenen pingt, danach steht die
    // Symphonie, wie sie stand, auch wenn `f` wirft. Bis hier griff jeder Rufer selbst `state.symphony.enabled` — ein Glied der Seite
    // in einem Buch der Welt: der Tausch jeder stamm/kreatur-*.js lud darum laut neu (`_bauerFaden` „spawnCreatures greift
    // state.symphony“). Band: Unreal Sound Concurrency (UE 5.0 max_count 16 je Gruppe, darüber PreventNew) — der Wurf hält 0. → was `f` gibt
    _symphonieStill(f) {
        const s = this.state.symphony;
        const an = !!(s && s.enabled);
        if (an) s.enabled = false;
        try {
            return f();
        } finally {
            if (an) s.enabled = true;
        }
    }

    // ═══ DIE KLANG-WELT (Welle 5 Klang) ═══
    // Der Wirt ist das Sinnesorgan, das klang-Gesetzbuch das Gesetz: `_umweltLage` misst am Ohr, was dort IST
    // (Wetter-Feld + dieselbe wandernde Böe, die das Gras biegt · Kronen-Deckung aus dem Pflanz-Gesetz · Wasser im
    // Hör-Ring (Ufer) · der Kanal des Flusses · Wasserfälle der Region · Glut-Bauten · Sonne · Leben · Jahreszeit), `umweltMischung` macht daraus
    // Pegel/Filter/Panorama, `umweltGraph` spielt es — Lab und Linse bauen denselben Graphen. Kosten je Frame:
    // UMWELT.ohr.probenJeFrame Ring-Proben und ebenso viele Gesetz-Höhen des Raum-Schwenks (`_raumStrahlen`, nur in einem Bild
    // ohne schweren Teil, im Stand ruht er), die Glut aus dem Verzeichnis (`_blockerMit("glut")`), die Mischung im Takt
    // ohr.mischSek — je Bild EIN Teil (`_umweltKlangTick`); Quellen laufen nur, solange ihre Stimme hörbar ist. Nie die Weltgröße.
    // Gerechnet wird in der KLANG-WERKSTATT (`_klangWerkstattBooten`, ein Worker): der Spiel-Takt rechnet keinen Sample. Linsen:
    // gate:klang-zensus, der Klang-Takt `diag-klang-zensus --takt`.
    _umweltKlangBauen(ctx, masterGain, UM) {
        const K = UM.kern;
        const O = UM.UMWELT.ohr;
        const bus = ctx.createGain();
        const s = this.state.symphony;
        bus.gain.value = typeof s.creaturePingVolume === "number" ? s.creaturePingVolume : 1.0;
        bus.connect(masterGain);
        // DER RAUM (klang.K3#2): der Nachhall des Orts auf dem Welt-Bus — jede Stimme und jeder Ruf klingt in ihm
        const raum = K.umweltRaum(ctx, bus, masterGain);
        const RS = UM.UMWELT.raum.strahlen;
        const um = {
            kern: K,
            bus,
            raum,
            // DER SCHWENK am Ohr (`_raumStrahlen`): je Strahl Bau und Hang getroffen, das Dach (die Höhle), rund um die Uhr wie
            // der Hör-Ring; `am` der Strahl im Gang, `o`/`ganz`/`ruht` der Ort, an dem er zuletzt ganz ging, `regung` die Welt dazu
            raumStrahl: {
                bau: new Uint8Array(RS),
                fels: new Uint8Array(RS),
                hoehle: 0,
                idx: 0,
                am: { k: -1, x: 0, y: 0, z: 0, fy: 0, ux: 0, uz: 0, d: 0, bau: 0, rein: true },
                o: { x: NaN, y: NaN, z: NaN },
                ganz: 0,
                ruht: false,
                wx: NaN, // das Ohr des letzten Bilds, das Guthaben seines Wegs (der Takt nach Weg) und der offene Sprung
                wz: NaN,
                kredit: 0,
                sprung: false,
                regung: { w: 0, e: 0, h: 0, g: 0, s: 0 },
                bauten: null,
            },
            werkstatt: null,
            bestellt: 0,
            geliefert: 0,
            rufeBestellt: 0,
            rufeGespielt: 0,
        };
        um.werkstatt = this._klangWerkstattBooten(um);
        // DER KERN DER WERKSTATT kommt aus der EINEN Quelle (w28-faden-quelle): die Studio-Fäden lesen dieselbe Datei — der Faden
        // der Quelle holt sie EINMAL und schickt sie über den Port der Werkstatt (`_quelleReiche`); vor ihm der Samen-Baum (Welle
        // SAMEN: die Texturen ziehen aus samen-core `mulberry32`)
        if (um.werkstatt)
            this._quelleReiche([um.werkstatt], {
                type: "dateien",
                urls: ["samen-core.js", "klang-core.js"].map(
                    (d) => new URL(d + "?v=" + AnazhRealm.VERSION, location.href).href
                ),
            });
        // Der Hör-Ring: Mitte + ohr.radien × ohr.richtungen, Einheits-Richtungen fest (Welt-Achsen).
        const punkte = [{ r: 0, ux: 0, uz: 0 }];
        for (const r of O.radien) {
            for (let k = 0; k < O.richtungen; k++) {
                const a = (k / O.richtungen) * Math.PI * 2;
                punkte.push({ r, ux: Math.sin(a), uz: Math.cos(a) });
            }
        }
        // Eine hörbare Stimme ohne Puffer bestellt ihr Paket bei der Werkstatt; die Antwort nimmt der Graph auf.
        const liefern = (name) => {
            um.bestellt++;
            if (um.werkstatt) um.werkstatt.postMessage({ typ: "stimme", name });
        };
        return Object.assign(um, {
            graph: K.umweltGraph(ctx, bus, liefern),
            ring: { punkte, nass: new Uint8Array(punkte.length), tempo: new Float32Array(punkte.length), idx: 0 },
            letzteMischung: -Infinity,
            folge: 0, // der Teil des Misch-Takts im nächsten Bild (4 Lage · 1 Mischung · 2 Graph · 3 Tier-Rufe, `_umweltKlangTick`)
            lageEins: null, // die erste Hälfte der Lage (`_umweltLageEins`), geschlossen im nächsten Bild
            rufDt: 0, // der Ruf-Strom steht im Gedächtnis der Saat (`_klangStrom("umwelt")`), nie im Klang-Zustand der Seite
            tat: null, // die jüngste Tat im Buch, die der Takt hörte (eine neue ist ein Ereignis)
            naechste: null, // die Lage im Takt, bis der Graph sie spielt
            lage: null, // die Lage, die der Graph spielt
            mix: null,
        });
    }

    // DIE KLANG-WERKSTATT: ein eigener Worker mit dem klang-Gesetzbuch (importScripts, ?v=) rechnet die Stimmen-Pakete
    // (Texturen + Eichung, `umweltPaket`) und die Rufe (`rufPuffer`: das Tier, der Laut des Bewohners); die Puffer reisen zero-copy zurück
    // (Lehre 24). Der Haupt-Thread nimmt auf und spielt. Fällt die Werkstatt aus, schweigt die Klang-Welt LAUT
    // (WARNING) — nie eine Ersatz-Rechnung im Spiel-Takt. Ihr Kern kommt aus der EINEN Quelle (w28-faden-quelle, der Rufer
    // reicht ihr den Port, `_quelleReiche`); bis dahin hält die Werkstatt jede Bestellung (`_klangWerkstattStart`).
    _klangWerkstattBooten(um) {
        const boot =
            "(function " +
            AnazhRealm._klangWerkstattStart.toString() +
            ")(function " +
            AnazhRealm._klangWerkstattSchale.toString() +
            ");";
        let w = null;
        try {
            w = new Worker(URL.createObjectURL(new Blob([boot], { type: "text/javascript" })), { name: "klang" });
        } catch (e) {
            this.log(`Klang-Werkstatt startet nicht (${e && e.message}) — die Klang-Welt schweigt`, "WARNING");
            return null;
        }
        w.onerror = (e) => {
            this.log(
                `Klang-Werkstatt fiel aus (${(e && e.message) || "Worker-Fehler"}) — die Klang-Welt schweigt`,
                "WARNING"
            );
        };
        w.onmessage = (ev) => {
            const s = this.state.symphony;
            const m = ev.data;
            if (!m || s.umwelt !== um || !s.ctx) return; // abgebaut, während die Werkstatt rechnete
            if (m.typ === "stimme" && m.paket) {
                if (um.graph.aufnehmen(m.paket)) um.geliefert++;
            } else if (m.typ === "ruf" && m.tex) {
                const q = um.kern.rufSpielen(s.ctx, um.bus, m.ruf, m.tex);
                if (q) um.rufeGespielt++;
                // der Donner steht in der Zeile, wenn er am Ohr ankommt — nie mit dem Blitz
                if (q && m.ruf.blitz) {
                    (um.donner || (um.donner = [])).push({
                        t0: q.t0,
                        einsatz: q.einsatz,
                        d: q.d,
                        c: um.kern.schallC(m.ruf.temperatur),
                    });
                    setTimeout(
                        () => this._untertitel("wetter", "donner", null, m.ruf.pan),
                        Math.max(0, (q.einsatz - s.ctx.currentTime) * 1000)
                    );
                }
            }
        };
        return w;
    }

    // Der Start der Werkstatt (Quelltext im Worker): er hält jede Bestellung, bis der Kern als Blob über den Port der Quelle
    // kommt (`quelle-port`, Nachricht `quelle`), führt ihn über seine Blob-Adresse aus, stellt den Rumpf auf und reicht die
    // gehaltenen in ihrer Folge weiter.
    static _klangWerkstattStart(schale) {
        const W = globalThis;
        const gehalten = [];
        const halte = (ev) => {
            const d = ev.data;
            if (!d || d.type !== "quelle-port") return void gehalten.push(d);
            d.port.onmessage = (e) => {
                if (!e.data || e.data.type !== "quelle") return;
                W.removeEventListener("message", halte);
                W.importScripts(...e.data.tafel.map((t) => URL.createObjectURL(t[1]))); // der Samen-Baum, dann der Kern
                schale();
                for (const g of gehalten.splice(0)) W.onmessage({ data: g });
            };
        };
        W.addEventListener("message", halte);
    }
    // Der Rumpf der Werkstatt — läuft als Quelltext im Worker (nach dem klang-Kern), greift auf nichts außerhalb ihres eigenen
    // Rumpfs zu.
    static _klangWerkstattSchale() {
        const W = globalThis;
        const K = W.__klangCore;
        W.onmessage = (ev) => {
            const m = ev.data;
            if (!m || !K) return;
            if (m.typ === "stimme") {
                const p = K.umweltPaket(m.name);
                W.postMessage({ typ: "stimme", paket: p }, p ? p.texturen.map((t) => t.daten.buffer) : []);
            } else if (m.typ === "ruf") {
                const tex = K.rufPuffer(m.ruf);
                W.postMessage({ typ: "ruf", ruf: m.ruf, tex }, [tex.daten.buffer]);
            }
        };
    }

    // DER EINE UMWELT-TAKT (aus symphonyTick, jeden Frame): Proben fortsetzen (konstant je Frame), im Misch-Takt die
    // Lage in zwei Hälften (`_umweltLageEins` fasst Ort, Blick und Wetter, `_umweltLageZwei` schließt sie), im nächsten Bild
    // die Mischung, dann der Graph, dann die Tier-Rufe — je Bild höchstens EIN Teil des Misch-Takts, und die Höhen des Schwenks
    // (`_raumStrahlen`) nur in einem Bild ohne schweren Teil (Lage, Graph). klang.K5: alle in einem Bild trugen jedes sechste
    // Bild über 0,2 ms; bis w12-klang-lage trug das Lage-Bild die ganze Lage (0,07–0,09 ms) über den Strahlen des Bilds
    // (diag-klang-zensus --takt). Spielte die Musik in diesem Bild (`musik`, `_lofiTick`), gehen nur die Ring-Proben.
    // DER SPRUNG: ein Ohr ohne Lage (der erste Takt) oder ein Ortswechsel weiter als raum.weiteM / 2 in einem Bild (Tor, Portal,
    // Teleport — kein Gang, kein Wagen) ist eine Änderung des Orts: im nächsten Bild ohne Musik gehen Ring und Schwenk ganz und
    // die Lage ganz, danach Mischung (`folge` 1), Graph (2) und Ruf (3) — drei Takte nach der Ankunft klingt der Ort mit seinem
    // Nachhall. Im Misch-Takt trägt die zweite Lage-Hälfte die 4. Bis w13-klang-fahrt verschob die geteilte Lage (w12) den Graph
    // in den vierten Takt: der Ort blieb drei Takte nach der Ankunft trocken (klang.K3#2 RT60 0 s an Feld, Wald, Gasse, Höhle).
    // DIE TAT ist ein Ereignis wie der Sprung: eine neue Wertung im Buch (`state.taten`) geht im nächsten Bild ohne Musik die Lage
    // ganz (ihre Antwort, affekt K1, `_tatAntwortAm`), danach Mischung und Graph — zwei Takte nach der Tat singt der Chor ihre
    // Antwort. `um.lage` ist die Lage, die der Graph spielt: der Takt rechnet die nächste in `um.naechste` und reicht sie im Takt
    // des Graphs weiter (der Zensus und die Welt-Wache lesen Lage und Graph als Paar). Bis w13-klang-tat stand die Lage zwei Takte
    // vor ihrem Graph, und die Tat wartete auf den Misch-Takt: die Welt-Wache hörte Tat 1 mit 1,78 dB (Lage) über dem Graph der
    // vorigen (Mischung −37,35, Ausgabe −35,77 dB), Tat 2 mit der Antwort von Tat 1.
    _umweltKlangTick(musik) {
        const s = this.state.symphony;
        const um = s.umwelt;
        if (!um || !s.ctx || !this.state.playerMesh) return;
        const p = this.state.playerMesh.position;
        const U = AnazhRealm._umweltGesetz().UMWELT;
        const O = U.ohr;
        const ohr = um.ohr || (um.ohr = { x: NaN, z: NaN });
        if (!(Math.hypot(p.x - ohr.x, p.z - ohr.z) <= U.raum.weiteM / 2)) um.sprung = true;
        [ohr.x, ohr.z] = [p.x, p.z];
        const buch = this.state.taten;
        const tat = buch && buch.length ? buch[buch.length - 1] : null;
        if (tat !== um.tat) [um.tat, um.ereignis] = [tat, true];
        // DIE GLUT IST EIN EREIGNIS (erleben.kopplung.ein-ereignis#1): ein Feuer tritt ins Verzeichnis oder geht (`_blockerMit`
        // reicht eine neue Liste, sobald sich der Name regt) — im selben Bild, in dem es erscheint, hört das Ohr es
        const glut = this._blockerMit("glut");
        if (glut !== um.glutListe) [um.glutListe, um.ereignis] = [glut, true];
        if (musik) return void this._umweltRingProbe(um, p.x, p.z, O.probenJeFrame, 0);
        const jetzt = s.ctx.currentTime;
        if (um.sprung || um.ereignis) {
            if (um.sprung) this._umweltRingProbe(um, p.x, p.z, um.ring.punkte.length);
            else this._umweltRingProbe(um, p.x, p.z, O.probenJeFrame, 0);
            um.sprung = um.ereignis = false;
            um.rufDt = Number.isFinite(um.letzteMischung) ? Math.min(1, jetzt - um.letzteMischung) : 0;
            um.letzteMischung = jetzt;
            // EIN EREIGNIS, EIN BILD: Lage, Mischung und Graph in diesem Takt (vorher drei Bilder: die Lage, dann die Mischung,
            // dann der Graph — und das Feuer wartete auf den Misch-Takt mischSek, bis 100 ms hinter dem Bild; die Station hörte
            // die Glut nach dem Deckel von 50 s nicht für jedes der 20 Feuer). Danach der Ruf-Takt.
            um.naechste = this._umweltLage();
            um.mix = um.kern.umweltMischung(um.naechste);
            um.lage = um.naechste;
            um.graph.anwenden(um.mix, jetzt);
            um.raum.setzen(um.kern.umweltRaumNachhall(um.lage && um.lage.raum), jetzt);
            this._untertitelStimmen(um.graph);
            um.folge = 3;
            return;
        }
        const teil = um.folge;
        const lage = !teil && jetzt - um.letzteMischung >= O.mischSek;
        const schwer = lage || teil === 4 || teil === 2;
        this._umweltRingProbe(um, p.x, p.z, O.probenJeFrame, schwer ? 0 : O.probenJeFrame);
        if (teil) {
            um.folge = teil === 4 ? 1 : (teil + 1) % 4;
            if (teil === 4) um.naechste = this._umweltLageZwei(um.lageEins);
            else if (teil === 1) um.mix = um.kern.umweltMischung(um.naechste);
            else if (teil === 2) {
                um.lage = um.naechste;
                um.graph.anwenden(um.mix, jetzt);
                um.raum.setzen(um.kern.umweltRaumNachhall(um.lage && um.lage.raum), jetzt);
                this._untertitelStimmen(um.graph);
            } else {
                this._tierRufTakt(um.rufDt);
                this._bewohnerLautTakt(um.rufDt);
                this._donnerTakt(um.rufDt);
            }
            return;
        }
        if (!lage) return;
        um.rufDt = Number.isFinite(um.letzteMischung) ? Math.min(1, jetzt - um.letzteMischung) : 0;
        um.letzteMischung = jetzt;
        um.lageEins = this._umweltLageEins();
        um.folge = 4;
    }

    // Der Hör-Ring: je Frame `n` Punkte (rund um die Uhr), je Punkt nass (`_nassAt`) und Strömung (die EINE
    // Strömungs-Quelle `_waterFlowAt`: ein fließender Punkt ist nie Ufer). Die Punkte wandern mit dem Ohr; der Schwenk des Raums
    // geht `hoehen` Gesetz-Höhen (`_raumStrahlen`).
    _umweltRingProbe(um, px, pz, n, hoehen = n) {
        const R = um.ring;
        for (let k = 0; k < n; k++) {
            const i = R.idx;
            R.idx = (R.idx + 1) % R.punkte.length;
            const pt = R.punkte[i];
            const x = px + pt.ux * pt.r;
            const z = pz + pt.uz * pt.r;
            const nass = this._nassAt(x, z);
            R.nass[i] = nass ? 1 : 0;
            const fl = nass ? this._waterFlowAt(x, z) : null;
            R.tempo[i] = fl ? Math.hypot(fl.x, fl.z) : 0;
        }
        const pm = this.state.playerMesh;
        if (pm) this._raumStrahlen(um, px, pm.position.y - AnazhRealm.PLAYER_FOOT_OFFSET, pz, hoehen);
    }

    // Die Brenn-Fläche eines Baus (m²): Σ der Grundflächen seiner Teile mit Material „glut" (Kugel und Zylinder als
    // Ellipse · Quader als Rechteck · sonst die halbe Box) × Bau-Skala² — je Bauplan gemerkt. Ein Bett-Feuer knistert
    // mit seiner BRENNENDEN Fläche (klang:UMWELT.stimmen.glut, Bezug das Glutbett der Studio-Feuerstelle); die Höhe
    // einer Glut-Hülle ist Flammen-Luft, kein Brennstoff — bis 06.10. las das Ohr ihr Volumen (die Feuerstelle der
    // Architektur-Welle, 0,7 × 0,36 × 0,7 m, fiel damit −9,9 dB unter das Lagerfeuer, Dorf −36,4 dB).
    _glutFlaeche(entry) {
        const memo = this._glutFlaecheMemo || (this._glutFlaecheMemo = new Map());
        let a = memo.get(entry.type);
        if (a === undefined) {
            a = 0;
            const bp = this.state.blueprints && this.state.blueprints[entry.type];
            const parts = bp && Array.isArray(bp.parts) ? bp.parts : [];
            for (const pt of parts) {
                if (!pt || pt.material !== "glut" || !pt.size) continue;
                const sx = +pt.size.x || 0;
                const sz = +pt.size.z || 0;
                if (pt.shape === "sphere" || pt.shape === "cylinder") a += (Math.PI / 4) * sx * sz;
                else if (pt.shape === "box") a += sx * sz;
                else a += 0.5 * sx * sz;
            }
            memo.set(entry.type, a);
        }
        const sk = Number.isFinite(entry.scale) && entry.scale > 0 ? entry.scale : 1;
        return a * sk * sk;
    }

    // DER RAUM AM OHR (klang.K3, der EINE Richtungs-Weg jeder gerichteten Stimme und jedes Rufs): das Panorama eines
    // Abstands (dx, dz) zum Ohr = seine Richtung auf dem waagerechten RECHTS-Vektor der Kamera (−1 links … +1 rechts), am
    // Ohr selbst und ohne Kamera mittig. Linse: diag-klang-zensus (Ra).
    _umweltPanorama() {
        const cam = this.state.camera;
        const v = this._umweltBlick || (this._umweltBlick = new THREE.Vector3());
        if (cam) cam.getWorldDirection(v);
        const l = cam ? Math.hypot(v.x, v.z) : 0;
        const [rx, rz] = l > 1e-6 ? [-v.z / l, v.x / l] : [0, 0];
        return (dx, dz, d = Math.hypot(dx, dz)) => (d > 1e-3 ? Math.max(-1, Math.min(1, (dx * rx + dz * rz) / d)) : 0);
    }

    // DIE NÄCHSTE GLUT AM OHR (px, pz) → { d, flaeche, pan } — das Verzeichnis „glut" (`_blockerMit`: jeder Eintrag mit Brenn-Fläche,
    // gestempelt beim Eintritt; bis K11 lief ein Umlauf über alle Bauten) und der Brand des Felds — jenseits der Hörweite schweigt
    // das Gesetz. Die EINE Quelle des Knisterns (`_umweltLage`, die Linse des Brands).
    _glutAmOhr(px, pz, pan) {
        const glut = { d: Infinity, flaeche: 0, pan: 0 };
        for (const e of this._blockerMit("glut")) {
            if (!e.position) continue;
            const d = Math.hypot(e.position.x - px, e.position.z - pz);
            if (d < glut.d) {
                glut.d = d;
                glut.flaeche = this._glutFlaeche(e);
                glut.pan = pan(e.position.x - px, e.position.z - pz);
            }
        }
        // DER BRAND (stoffe.K2#2) knistert aus demselben Zustand, aus dem er leuchtet: die nächste glühende Zelle des Felds (der
        // Abstand zu ihrer Fläche, 0 in ihr), ihre Brenn-Fläche die Zelle × Glut (`brandFeld`, `_tickBrand`)
        const cs = AnazhRealm.LIFE_FIELD.cell;
        this._brandGlutUm(px, pz, AnazhRealm.BRAND.hoerM, (b) => {
            const [x0, z0] = [b.cx * cs, b.cz * cs];
            const d = Math.hypot(Math.max(x0 - px, 0, px - x0 - cs), Math.max(z0 - pz, 0, pz - z0 - cs));
            if (d < glut.d) {
                glut.d = d;
                glut.flaeche = cs * cs * b.glut;
                glut.pan = pan(x0 + cs / 2 - px, z0 + cs / 2 - pz);
            }
        });
        return glut;
    }

    // DIE LAGE AM OHR — die Eingabe des Klang-Gesetzes (umweltMischung). Alles gelesen, nichts erfunden: der
    // EINE Wind am Ohr (`_windAt`), die Kronen-Deckung der STEHENDEN Bäume (die
    // Kronen-Karte `_kronenStreuAt` — dieselben Bytes, aus denen Boden und Nah-Wiese den Wald lesen; das Kronenlicht-
    // Feld der Platzierung sagt nur, wo Bäume wachsen DÜRFEN), Sonne (Tageszeit), Jahres-Phase, die singenden Vögel (ihre
    // Leiber, `state.voegel`), der Hör-Ring (Ufer), der Kanal des Flusses, der nächste Wasserfall der Region, die nächste Glut (Brenn-Fläche)
    // — und die ANTWORT der Wertung
    // (`_tatAntwortAm`: das abklingende δ der Tat, die hier am stärksten wirkt; affekt K1). In einem Zug für jeden Leser (die
    // Linsen, der Zensus); der Takt rechnet sie in zwei Bildern (`_umweltKlangTick`) — dieselbe Rechnung, die zweite Hälfte am
    // Ort, im Blick und unter dem Wetter der ersten.
    _umweltLage() {
        return this._umweltLageZwei(this._umweltLageEins());
    }

    // Die erste Hälfte der Lage: Ort, Blick (`_umweltPanorama`) und Wetter gefasst, dazu der Wind, der Ring (Ufer), der Fluss, der
    // Wasserfall und die Vögel.
    _umweltLageEins() {
        const um = this.state.symphony.umwelt;
        const pm = this.state.playerMesh;
        if (!um || !pm) return null;
        const px = pm.position.x;
        const pz = pm.position.z;
        const py = pm.position.y;
        const wf = this._weatherFieldFor(this.state.weather);
        const wind = this._windAt(px, pz, this._bildZeit);
        const pan = this._umweltPanorama();
        // Der Ring: stilles Wasser (Ufer) — Abstand, Anteil, Richtung; ein fließender Punkt zählt nie als Ufer.
        const R = um.ring;
        const ufer = { d: Infinity, anteil: 0, pan: 0 };
        let nStill = 0;
        let wU = 0;
        let panU = 0;
        for (let i = 0; i < R.punkte.length; i++) {
            if (!R.nass[i] || R.tempo[i] > 0) continue;
            const pt = R.punkte[i];
            const w = 1 / Math.max(1, pt.r);
            nStill++;
            if (pt.r < ufer.d) ufer.d = pt.r;
            wU += w;
            panU += pan(pt.ux, pt.uz) * w;
        }
        ufer.anteil = nStill / R.punkte.length;
        if (wU > 0) ufer.pan = panU / wU;
        // DER FLUSS aus dem Gesetz des Kanals (klang.K2): der nächste RAND am Ohr (`_hydroDistAt`, gelaende-core `flussRand` über
        // die 3×3-Buckets, ≥ 32 m weit), die Richtung aus dem Gefälle seines Abstands, die Strömung an der Mittellinie aus der
        // EINEN Strömungs-Quelle `_waterFlowAt` — dieselben Kanal-Segmente, deren Fluss das Wasser-Bild treibt. Bis kk2-ufer las
        // der Fluss den Hör-Ring (4 Radien × 8 Richtungen): ein schmaler Bach fiel zwischen die Punkte, im Gang zum Bach der
        // Mess-Wiese schwieg er bei 13–14 m und 23–27 m Abstand, während das Bild ihn zeigte (diag-klang-zensus --gesehen r 0,68).
        const fluss = { d: Infinity, tempo: 0, pan: 0 };
        const rand = this._hydroDistAt(px, pz);
        if (rand.dist < Infinity) {
            const gx = this._hydroDistAt(px + 1, pz).dist - rand.dist;
            const gz = this._hydroDistAt(px, pz + 1).dist - rand.dist;
            const g = Math.hypot(gx, gz) || 1;
            const fl = this._waterFlowAt(px - (gx / g) * rand.dist, pz - (gz / g) * rand.dist);
            if (fl) {
                fluss.d = Math.max(0, rand.dist - rand.halfW);
                fluss.tempo = Math.hypot(fl.x, fl.z);
                fluss.pan = pan(-gx, -gz);
            }
        }
        // Der nächste Wasserfall der Region (wenige je Kachel).
        const fall = { d: Infinity, hoehe: 0, pan: 0 };
        const h = this._hydroFor(px, pz);
        const falls = h && Array.isArray(h.waterfalls) ? h.waterfalls : [];
        for (const wfall of falls) {
            const d = Math.hypot(wfall.x - px, wfall.z - pz);
            if (d < fall.d) {
                fall.d = d;
                fall.hoehe = Math.max(0, wfall.topY - wfall.bottomY);
                fall.pan = pan(wfall.x - px, wfall.z - pz);
            }
        }
        // Die singenden Vögel — die Leiber, die `_vogelTakt` zeichnet (`state.voegel`): Abstand zum Ohr und Richtung je Leib.
        const voegel = [];
        for (const v of this.state.voegel || []) {
            const dh = Math.hypot(v.x - px, v.z - pz);
            voegel.push({
                d: Math.hypot(dh, v.y - py),
                pan: pan(v.x - px, v.z - pz),
            });
        }
        return { um, px, pz, py, wf, wind, pan, ufer, fluss, fall, voegel };
    }

    // Die zweite Hälfte am Ort der ersten (`e`, `_umweltLageEins`): die Glut, die Kronen-Deckung, der Raum (der Stand des Schwenks),
    // Sonne, Wärme und die Antwort der Wertung — schließt die Lage.
    _umweltLageZwei(e) {
        if (!e) return null;
        const { um, px, pz, py, wf, wind, pan } = e;
        const glut = this._glutAmOhr(px, pz, pan);
        const deckung = this._kronenStreuAt(px, pz);
        return {
            // der EINE Wind am Ohr (`_windAt` auf der Bild-Uhr, A9): die Stärke am Ort und die wandernde Böe — dieselben Zahlen
            // (WIND_BOE) und dieselbe Richtung wie `_windSwayOffset` im Shader: was das Gras biegt, rauscht im Ohr
            windFeld: wind.staerke,
            boe: wind.boe,
            deckung,
            // der Raum am Ohr (klang.K3#2): Kronen, Bauten, Hang und Fels über dem Ohr — sein Nachhall (`umweltRaumNachhall`)
            raum: this._raumAmOhr(um, deckung),
            regen: wf.rain,
            sonne: this._sonnenRichtung().y, // die Sonnenhöhe (sin) der EINEN Tag-Achse, mit der Neigung der Bahn
            // die Wärme der Grillen (stoffe.K3): das EINE Temperatur-Feld an der Höhe des Spielers zu Saison und Uhr der Welt, mit
            // der Trägheit ihres Lebensraums (klang:UMWELT.stimmen.grille.traegTage, der Boden ihrer Röhre) — die Sommernacht der
            // Wiese zirpt, über dem gefrorenen Bergsee schweigen sie
            temperatur: this._temperaturAt(py, AnazhRealm._umweltGesetz().UMWELT.stimmen.grille.traegTage),
            // die Luft am Ohr (klang:SCHALLWEG, klang-leib): dasselbe Feld ohne Trägheit — ihr c trägt jede Laufzeit des Wegs
            luft: this._temperaturAt(py, 0),
            voegel: e.voegel,
            ufer: e.ufer,
            fluss: e.fluss,
            fall: e.fall,
            glut,
            antwort: this._tatAntwortAm(px, pz),
        };
    }

    // DER TIER-RUF — die Stimme folgt dem Körper (klang:UMWELT.tier): Länge = `_creatureKoerperLaenge`, Abstand und
    // Richtung zum Ohr, die Stimmung aus dem Innenleben (oder vom Rufer gesetzt). Zählt jeden Ruf (headless messbar);
    // nur ein hörbarer Ruf (über der Hörschwelle, hinter der Symphonie-Wand) geht an die Klang-Werkstatt, die ihn
    // rechnet — gespielt wird ihre Antwort (`_klangWerkstattBooten`).
    _tierRuf(creature, stimmung) {
        // RUF ← LEIB (klang.K1): es ruft nur ein Leib der Welt (`state.creatures`) — ein Ruf ohne Körper ist keiner
        if (!creature || !(this.state.creatures || []).includes(creature)) return null;
        const s = this.state.symphony;
        s.tierRufe = (s.tierRufe || 0) + 1;
        const um = s.umwelt;
        if (!s.enabled || !s.ctx || !um || !um.werkstatt || !creature.position) return null;
        const pm = this.state.playerMesh;
        const dx = pm ? creature.position.x - pm.position.x : 0;
        const dz = pm ? creature.position.z - pm.position.z : 0;
        const d = Math.hypot(dx, dz);
        if (!(um.kern.tierRufPegel(d) >= AnazhRealm._umweltGesetz().UMWELT.hoerschwelleDb)) return null;
        const ruf = {
            laengeM: this._creatureKoerperLaenge(creature),
            stimmung: stimmung || this._tierStimmung(creature),
            d,
            pan: this._umweltPanorama()(dx, dz),
            saat: this._klangZug("umwelt"),
            verdeckung: this._klangVerdeckung(pm, creature),
            // die Luft des Wegs (klang:SCHALLWEG): die Laufzeit d / c(T) ist der Einsatz des Rufs
            temperatur:
                um.lage && Number.isFinite(um.lage.luft)
                    ? um.lage.luft
                    : this._temperaturAt(pm ? pm.position.y : creature.position.y, 0),
        };
        um.rufeBestellt++;
        um.werkstatt.postMessage({ typ: "ruf", ruf });
        this._musikDuck("ruf");
        this._untertitel("ruf", ruf.stimmung, creature.userData && creature.userData.name, ruf.pan);
        return ruf;
    }

    // DIE BAUTEN IM RAUM (klang.K3#2): die Hüllen der Bauten, deren Hülle (x, z) auf `reich` m erreicht — aus dem Blocker-Netz
    // (`_blockerNahe`), ohne den Wuchs der Natur (Bäume und Büsche: `baum_*`, `grown_*`, ein Leib der LOD-Kette); ihre Kronen
    // zählen als Deckung (`_kronenStreuAt`), nie als Wand.
    _klangBauHuellen(x, z, reich) {
        const nah = this._blockerNahe(x, z, reich, -Infinity, (this._klangBauNah = this._klangBauNah || []));
        const aus = [];
        for (const e of nah) {
            if (!e || !e.blockerAABBs || AnazhRealm._klangWuchs(e)) continue;
            for (const b of e.blockerAABBs) if (b && Number.isFinite(b.minX)) aus.push(b);
        }
        nah.length = 0;
        return aus;
    }

    // Der Wuchs der Natur im Blocker-Netz (Bäume und Büsche: `baum_*`, `grown_*`, ein Leib der LOD-Kette) — kein Bau des Raums.
    static _klangWuchs(e) {
        return !!e._lodSpecies || /^(baum_|grown_)/.test(e.type || "");
    }

    // DIE BAUTEN DES SCHWENKS (`_raumStrahlen`): die Einträge des Netzes um (x, z), die ein Strahl treffen kann, ohne den Wuchs —
    // gefragt (`_blockerNahe`) im Umkreis 2 · raum.weiteM um einen Anker und gemerkt, bis das Ohr eine weiteM vom Anker wandert,
    // das Netz neu baut oder ein Fremder seine Wache regt (`_blockerWacheMelden`: jede Hülle, die im Rechteck ein- oder austritt oder
    // neu gestempelt wird, auch der fahrende Wagen; die Gemerkten kennt sie, `kennt`). Der Strahl prüft die Gemerkten, die im Netz
    // stehen, mit ihrer lebenden Hülle wie `_blockerNahe` an seinem Ohr: dieselbe Menge wie die Frage dort — der Wagen unter dem
    // Spieler stempelt sich je Schwelle neu und weckt keine Frage. Bis w12-klang-lage fragte jedes Bild das Netz am Waldrand der Mess-Wiese
    // (50–66 µs je Bild, diag-klang-zensus --takt); jetzt fragt der Anker. → true, wenn er neu fragte.
    _klangBauten(S, x, z, weiteM) {
        const N = this._blockerNetz();
        let B = S.bauten;
        if (
            B &&
            B.gen === N.gen &&
            B.fremd === B.wache.fremd &&
            Math.abs(x - B.x) <= weiteM &&
            Math.abs(z - B.z) <= weiteM
        )
            return false;
        if (!B) {
            const kennt = new Set();
            B = S.bauten = {
                wache: { x0: 0, x1: 0, z0: 0, z1: 0, stand: 0, fremd: 0, verkehr: true, kennt },
                liste: [],
            };
            (this._blockerWachen || (this._blockerWachen = new Set())).add(B.wache);
        }
        const reich = 2 * weiteM;
        const nah = this._blockerNahe(x, z, reich, -Infinity, (this._klangBauNah = this._klangBauNah || []));
        B.liste.length = 0;
        B.wache.kennt.clear();
        for (const e of nah) if (e && !AnazhRealm._klangWuchs(e)) (B.liste.push(e), B.wache.kennt.add(e));
        nah.length = 0;
        Object.assign(B, { x, z, gen: N.gen, fremd: B.wache.fremd });
        Object.assign(B.wache, { x0: x - reich, x1: x + reich, z0: z - reich, z1: z + reich });
        return true;
    }

    // Die Strecke a → b (Welt) gegen eine Hülle: der Bruchteil t ∈ [0, 1] des ersten Eintritts oder null (Platten-Probe in x, y, z).
    static _klangStrecke(a, b, h) {
        let t0 = 0;
        let t1 = 1;
        for (const [p, q, lo, hi] of [
            [a[0], b[0], h.minX, h.maxX],
            [a[1], b[1], h.botY, h.topY],
            [a[2], b[2], h.minZ, h.maxZ],
        ]) {
            const d = q - p;
            if (Math.abs(d) < 1e-9) {
                if (p < lo || p > hi) return null;
                continue;
            }
            let u0 = (lo - p) / d;
            let u1 = (hi - p) / d;
            if (u0 > u1) [u0, u1] = [u1, u0];
            t0 = Math.max(t0, u0);
            t1 = Math.min(t1, u1);
            if (t0 > t1) return null;
        }
        return t0;
    }

    // DIE RAUM-STRAHLEN (klang.K3#2) — DER SCHWENK: am Ohr (Fuß `fy` + UMWELT.raum.augeM) zuerst das Dach (die oberste Fläche des
    // Bodens `_voxelSurfaceY` mehr als 2 m über dem Auge: die Höhle), dann die raum.strahlen waagerechten Strahlen rund um die Uhr wie
    // der Hör-Ring — trifft der Strahl binnen raum.weiteM einen Bau (`_klangBauten`), steigt das Gelände-Gesetz dort über das Auge
    // (der Hang, Stützstellen je 2,5 m, der erste Treffer endet ihn)? Je Bild höchstens `n` Gesetz-Höhen (UMWELT.ohr.probenJeFrame,
    // die Zahl des Rings, `_umweltRingProbe`); ein Strahl misst vom Ohr, an dem er begann, und schreibt sein Urteil, wenn er endet —
    // an einem Ort dieselben Bytes wie der Strahl in einem Bild. Ging der Schwenk an diesem Ohr ganz, und regt sich weder Welt noch
    // Edit noch Wasser noch Bestand (`regung`, wie die Decke `_ceilingHeadroom`), ruht er (Gebot 7). DER TAKT NACH WEG: wandert das
    // Ohr, geht der Schwenk so viele Höhen, wie sein Weg verdient — ein ganzer Schwenk (raum.strahlen × weiteM / 2,5 m Höhen und das
    // Dach) je halber raum.weiteM, das Guthaben `kredit` höchstens probenJeFrame; steht es, geht er n je Bild, bis er an ihm ganz
    // ging. DER SPRUNG (ein neues Ohr, ein Ortswechsel weiter als raum.weiteM / 2 in einem Bild): im ersten Ruf mit Höhen geht er
    // ganz, auch im Stand und ohne die Frage des Ankers als Ende des Bilds — der Raum am neuen Ort ist sofort gemessen. Kosten je Bild: höchstens n Gesetz-Höhen, nie die Weltgröße. Bis w12-klang-lage ging je Bild zwei ganze Strahlen (12 Höhen
    // und das Netz im Umkreis, 0,17–0,19 ms auf dem Null-Renderer, diag-klang-zensus --takt, der Träger des Klang-Takts) und die Lage
    // fragte das Dach selbst; bis w13-klang-fahrt ging er n Höhen in jedem Bild, in dem das Ohr wanderte (Radeon Fahrt 0,07 ms, z242;
    // headless je Fahrt-Bild 21,5 → 14,6 µs, am Ort byte-gleich: 162 Orte frisch und nach Anlauf, 324/324).
    _raumStrahlen(um, px, fy, pz, n) {
        const S = um && um.raumStrahl;
        if (!S) return;
        const R = AnazhRealm._umweltGesetz().UMWELT.raum;
        const ey = fy + R.augeM;
        const weg = Math.hypot(px - S.wx, pz - S.wz);
        [S.wx, S.wz] = [px, pz];
        if (!(weg <= R.weiteM / 2)) S.sprung = true; // ein neues Ohr oder ein Ortswechsel: der Schwenk geht ganz, sobald er Höhen hat
        const sprung = S.sprung && n > 0;
        const wandert = !S.sprung && weg > 0;
        if (wandert) {
            const jeM = (R.strahlen * (R.weiteM / 2.5) + 1) / (R.weiteM / 2);
            S.kredit = Math.min(AnazhRealm._umweltGesetz().UMWELT.ohr.probenJeFrame, S.kredit + weg * jeM);
        }
        const N = this._blockerNetz();
        const r = S.regung;
        const [w, e, h, g, s] = [
            this._weltRegung | 0,
            this._editGenZaehler | 0,
            this.state.hydroTiles ? this.state.hydroTiles.size : 0,
            N.gen,
            S.bauten ? S.bauten.wache.stand : 0,
        ];
        const regt = N.beweger.size > 0 || r.w !== w || r.e !== e || r.h !== h || r.g !== g || r.s !== s;
        if (!regt && S.ruht && S.o.x === px && S.o.y === ey && S.o.z === pz) return;
        if (regt) {
            Object.assign(r, { w, e, h, g, s });
            S.ganz = 0;
            S.am.rein = false; // der Strahl im Gang sah die alte Welt
        }
        S.ruht = false;
        const a = S.am;
        const frei = sprung ? Infinity : wandert ? Math.min(n, Math.floor(S.kredit)) : n;
        for (let budget = frei; budget > 0;) {
            if (a.k < 0) {
                // ein neuer Strahl (k 1 … strahlen; 0 das Dach) vom Ohr dieses Bilds
                Object.assign(a, { k: S.idx, x: px, y: ey, z: pz, fy, d: 2.5, bau: 0, rein: true });
                if (S.o.x !== px || S.o.y !== ey || S.o.z !== pz) {
                    Object.assign(S.o, { x: px, y: ey, z: pz });
                    S.ganz = 0;
                }
                if (a.k > 0) {
                    const wi = ((a.k - 1) / R.strahlen) * Math.PI * 2;
                    [a.ux, a.uz] = [Math.cos(wi), Math.sin(wi)];
                    if (this._klangBauten(S, px, pz, R.weiteM) && !sprung) {
                        if (wandert) S.kredit -= budget;
                        budget = 0; // die Frage des Ankers trägt das Bild allein
                    }
                    a.bau = this._raumBauTrifft(S.bauten.liste, a, R.weiteM, N.gen) ? 1 : 0;
                }
            }
            let fertig = false;
            let fels = 0;
            if (a.k === 0) {
                budget--;
                if (wandert) S.kredit--;
                const dach = this._voxelSurfaceY(a.x, a.z);
                S.hoehle = Number.isFinite(dach) && dach > a.fy + R.augeM + 2 ? 1 : 0;
                fertig = true;
            } else if (a.d > R.weiteM) fertig = true;
            else if (budget > 0) {
                budget--;
                if (wandert) S.kredit--;
                const hh = this.getTerrainHeightAt(a.x + a.ux * a.d, a.z + a.uz * a.d);
                if (Number.isFinite(hh) && hh > a.y) [fertig, fels] = [true, 1];
                else a.d += 2.5;
            }
            if (!fertig) continue;
            if (a.k > 0) [S.bau[a.k - 1], S.fels[a.k - 1]] = [a.bau, fels];
            if (a.rein && a.x === S.o.x && a.y === S.o.y && a.z === S.o.z && ++S.ganz > R.strahlen)
                [S.ruht, S.sprung] = [true, false];
            S.idx = (a.k + 1) % (R.strahlen + 1);
            a.k = -1;
            if (S.ruht) return;
        }
    }

    // Trifft die Strecke vom Ohr des Strahls `a` (raum.weiteM in seiner Richtung) eine Hülle der Bauten? Je Eintrag, der im Netz
    // der Generation `gen` steht (ein Austritt nimmt sie ihm), zuerst die Hülle wie `_blockerNahe` am Ohr (weiter als `weiteM`
    // fällt er), dann jede Box (`_klangStrecke`).
    _raumBauTrifft(liste, a, weiteM, gen) {
        const p = [a.x, a.y, a.z];
        const q = [a.x + a.ux * weiteM, a.y, a.z + a.uz * weiteM];
        for (const e of liste) {
            if (e._blockerGen !== gen || !(e._blockerSeq > -Infinity)) continue;
            const h = e._blockerHuelle;
            if (h && (a.x < h[0] - weiteM || a.x > h[1] + weiteM || a.z < h[2] - weiteM || a.z > h[3] + weiteM))
                continue;
            for (const b of e.blockerAABBs || [])
                if (b && Number.isFinite(b.minX) && AnazhRealm._klangStrecke(p, q, b) !== null) return true;
        }
        return false;
    }

    // DER RAUM AM OHR (klang.K3#2) → { deckung, bau, fels, hoehle }: die Anteile der Raum-Strahlen, die Bau bzw. Hang treffen, und
    // das Dach über dem Ohr — der Stand des Schwenks (`_raumStrahlen`).
    _raumAmOhr(um, deckung) {
        const R = AnazhRealm._umweltGesetz().UMWELT.raum;
        const S = um.raumStrahl;
        let bau = 0;
        let fels = 0;
        for (let i = 0; i < R.strahlen; i++) ((bau += S.bau[i]), (fels += S.fels[i]));
        return {
            deckung: Number.isFinite(deckung) ? deckung : 0,
            bau: bau / R.strahlen,
            fels: fels / R.strahlen,
            hoehle: S.hoehle,
        };
    }

    // DIE VERDECKUNG EINES RUFS (klang.K3#2): die Sichtlinie vom Ohr (Fuß + raum.augeM) zur Quelle (ihr Fuß + raum.quelleM) — schneidet
    // sie Hang oder Bau (`_klangSichtVerdeckt`), trägt der Ruf { db: raum.verdecktDb, hz: raum.tiefpassHz } (gespielt von
    // `rufSpielen`), sonst null.
    _klangVerdeckung(pm, quelle) {
        if (!pm || !quelle || !quelle.position) return null;
        const R = AnazhRealm._umweltGesetz().UMWELT.raum;
        const a = [pm.position.x, pm.position.y - AnazhRealm.PLAYER_FOOT_OFFSET + R.augeM, pm.position.z];
        const b = [quelle.position.x, quelle.position.y + R.quelleM, quelle.position.z];
        return this._klangSichtVerdeckt(a, b) ? { db: R.verdecktDb, hz: R.tiefpassHz } : null;
    }

    // DIE SICHTLINIE a → b (Welt-Punkte, rein): verdeckt, wenn das Gelände-Gesetz über ihr steht (je Meter: der Hang) oder sie einen
    // Bau schneidet (`_klangBauHuellen` um ihre Mitte, `_klangStrecke`).
    _klangSichtVerdeckt(a, b) {
        const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
        const n = Math.max(2, Math.ceil(L));
        for (let i = 1; i < n; i++) {
            const t = i / n;
            const h = this.getTerrainHeightAt(a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t);
            if (Number.isFinite(h) && h > a[1] + (b[1] - a[1]) * t) return true;
        }
        const huellen = this._klangBauHuellen((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, L / 2 + 1);
        return huellen.some((h) => AnazhRealm._klangStrecke(a, b, h) !== null);
    }

    // Die Stimmung des Rufs aus dem Innenleben: Freude/Hoffnung/Staunen → freude, Trauer → trauer, Chaos → furcht,
    // sonst (Frieden, schwach) → ruhe.
    _tierStimmung(creature) {
        const e = creature && creature.userData && creature.userData.emotions;
        if (!e) return "ruhe";
        let best = "peace";
        let v = 0.15;
        for (const k of ["joy", "hope", "awe", "sorrow", "chaos", "peace"]) {
            if ((e[k] || 0) > v) {
                v = e[k];
                best = k;
            }
        }
        return best === "sorrow" ? "trauer" : best === "chaos" ? "furcht" : best === "peace" ? "ruhe" : "freude";
    }

    // Die Tiere rufen von selbst: je Kreatur im Hör-Radius ein Poisson-Ruf mit der Rate ihrer Stimmung
    // (UMWELT.tier.rufProMin). Kosten = die Kreaturen-Zahl (Populations-Deckel), nie die Weltgröße.
    _tierRufTakt(dt) {
        if (!(dt > 0)) return;
        const s = this.state.symphony;
        const um = s.umwelt;
        const T = AnazhRealm._umweltGesetz().UMWELT.tier;
        const pm = this.state.playerMesh;
        const cs = this.state.creatures;
        if (!um || !pm || !Array.isArray(cs)) return;
        for (const c of cs) {
            if (!c || !c.position) continue;
            if (Math.hypot(c.position.x - pm.position.x, c.position.z - pm.position.z) > T.hoerweiteM) continue;
            const stimmung = this._tierStimmung(c);
            if (this._klangZug("umwelt") / 4294967296 < ((T.rufProMin[stimmung] || 0) / 60) * dt)
                this._tierRuf(c, stimmung);
        }
    }

    // DER LAUT DES BEWOHNERS (klang-leib, erleben.klang.stimme#1 — klang:STIMME): ein Bewohner mit Leib spricht aus dem Leib, den
    // er zeigt (`_bewohnerZeigt`: die Höhe seines Genoms, das Geschlecht seiner Gestalt, die Jahre seines Lebenslaufs; bis stimme-leib
    // der Wurf des Genoms, am Dorf −4,−4 15 von 28 Erwachsenen ±15 % nach Peterson & Barney) — sein Laut folgt dem Akt
    // seines Tags (`b.akt`, STIMME.akte) als Rate je Minute, und wem der Spieler auf grussM nahe kommt, grüßt einmal je
    // Begegnung. Gerechnet in der Klang-Werkstatt (`rufPuffer`), gespielt über den EINEN Weg zum Ohr (`rufSpielen`). Bis
    // klang-leib sprach kein Bewohner. Kosten: die Leiber der Siedlungen im Nah-Ring (AUTO_SETTLEMENT.nearM), je Takt ein
    // Abstand je Leib — nie die Bewohner der Welt.
    // DIE MENGE (markt-klang, erleben.klang.getuemmel#1 — klang:MENGE): wessen Akt redet (`mengeRedet`), ist ein Sprecher im
    // Wechsel von Rede und Pause (ITU-T P.59) auf der Uhr des Klangs; seine Stimme hebt der Lärm des letzten Takts (Lombard,
    // `mengeAnstrengung`), der Lärm der am Sprecher (`mengeLaerm`: die Rede der anderen in der Scheibe). Der Deckel des Mischers
    // (UMWELT.stimmenMax): die lautesten Sprecher klingen, je ein Teil ihrer Rede (`mengeSilben`) als Laut ihres Leibs, bis ihre
    // Rede endet. Bis markt-klang sprach die Menge in seltenen Einzel-Lauten (am Markt von stadt-voll 176 Leiber in 30 m, im
    // Graphen nur Wind und Vogel), und jeder Laut duckte die Musik (61,5 % der Zeit gesenkt).
    _bewohnerLautTakt(dt) {
        const alle = this._bewohnerSiedlungen;
        const pm = this.state.playerMesh;
        if (!(dt > 0) || !alle || !alle.size || !pm) return;
        const { kern, UMWELT } = AnazhRealm._umweltGesetz();
        const ST = kern.STIMME;
        const R = kern.MENGE.rede;
        const H = ST.pegel.hoerweiteM;
        const reich = AnazhRealm.AUTO_SETTLEMENT.nearM + H;
        const p = pm.position;
        const gruss = this._bewohnerGruss || (this._bewohnerGruss = new WeakSet());
        const rede = this._mengeRede || (this._mengeRede = new WeakMap());
        const s = this.state.symphony;
        const M =
            s.menge ||
            (s.menge = {
                laermDbA: -Infinity,
                ohrDbA: -Infinity,
                lombardDb: 0,
                sprecher: 0,
                klingen: 0,
                rest: 0,
                kandidaten: [],
            });
        const jetzt = s.ctx ? s.ctx.currentTime : 0;
        const zug = () => this._klangZug("umwelt") / 4294967296;
        const kand = M.kandidaten;
        kand.length = 0;
        let [energie, quelle, klingen, sprecher] = [0, 0, 0, 0];
        for (const S of alle.values()) {
            if (!S.liste || (S.ox - p.x) ** 2 + (S.oz - p.z) ** 2 > reich * reich) continue;
            for (const b of S.liste) {
                const g = b.leib;
                if (!g || !g.position || !b.genom || b.drinnen || b.amSteuer) continue;
                const d = Math.hypot(g.position.x - p.x, g.position.z - p.z);
                if (!(d < H)) {
                    gruss.delete(b);
                    rede.delete(b);
                    continue;
                }
                if (d < ST.grussM && !gruss.has(b)) {
                    gruss.add(b);
                    this._bewohnerLaut(b, "gruss");
                    continue;
                }
                if (d > 2 * ST.grussM) gruss.delete(b);
                const stufe = kern.mengeRedet(b.akt, b.rolle);
                if (stufe != null) {
                    // Rede und Pause: der erste Blick trifft ihn im Anteil der Rede (P.59), danach wechselt er auf der Uhr
                    let z = rede.get(b);
                    if (!z || z.bis < jetzt - 30) {
                        const spricht = zug() < R.sprechSek / (R.sprechSek + R.pauseSek);
                        rede.set(
                            b,
                            (z = {
                                spricht,
                                bis: jetzt + kern.mengeDauer(spricht, zug()),
                                klingtBis: z ? z.klingtBis : 0,
                            })
                        );
                    }
                    while (z.bis <= jetzt) {
                        z.spricht = !z.spricht;
                        z.bis += kern.mengeDauer(z.spricht, zug());
                    }
                    if (z.klingtBis > jetzt) klingen++;
                    if (!z.spricht) continue;
                    sprecher++;
                    const an = kern.mengeAnstrengung(stufe, M.laermDbA);
                    const db = kern.rufPegel({ leib: true, d, anstrengungDb: an });
                    energie += Math.pow(10, db / 10);
                    quelle += Math.pow(10, (kern.MENGE.stufen.sprech + an) / 10);
                    if (!(z.klingtBis > jetzt)) kand.push({ S, b, z, db, an });
                    continue;
                }
                const [laut, rate] = ST.akte[b.akt] || ST.sonst;
                if (zug() < (rate / 60) * dt) this._bewohnerLaut(b, laut);
            }
        }
        // DER DECKEL: die lautesten Sprecher in Rede, die noch nicht klingen, bekommen ihre Stimme — je ein Teil bis zum Ende ihrer Rede.
        // DER TEIL IST EIN STÜCK SEINES SATZES (sprache#2): die Rede spricht den Satz seiner Sprache (der Wirt `_bewohnerLauf` „rede“,
        // fachwerk `sprachSatz`), Silbe um Silbe. Ein Satz läuft über die Teile, bis er gesprochen ist; dann der nächste (`M.saetze`
        // zählt sie, die Nummer ist der Same der Rede). DIE SILBE TRÄGT IHRE LAUTE (sprache#5): die Lautung des Satzes (fachwerk
        // `sprachSilben` in der Schrift seiner Sprache) mit den Dauern der Stimme (klang `stimmRede`, Klatt 1979, im Einsatz der
        // Sprache) — der Teil ist so viele Silben, wie in die Rede passen (`mengeSilben`), seine Dauer ihre Summe (`mengeSek`). Bis
        // sprache#5 klangen nur die Kerne (die Vokale): im Ohr 0,346 der Laute, kein Konsonant.
        kand.sort((a, c) => c.db - a.db);
        let rest = 0;
        for (const k of kand) {
            const z = k.z;
            if (klingen < UMWELT.stimmenMax && !(z.rede && z.ab < z.rede.length)) {
                z.nr = M.saetze = (M.saetze || 0) + 1;
                [z.satz, z.akt] = [this._bewohnerLauf(k.S, k.b, "rede", z.nr), k.b.akt];
                if (typeof z.satz !== "string") return; // der Kern fehlt: `_kernPflichtBruch` hat laut gebrochen
                const FC = globalThis.__fachwerkCore;
                const L = FC.spracheVon(k.S.plan.region, k.S.plan.mundart);
                z.einsatz = L.gesetz.einsatz;
                [z.rede, z.ab] = [kern.stimmRede(FC.sprachSilben(z.satz, L), z.einsatz), 0];
            }
            const rest0 = klingen < UMWELT.stimmenMax ? z.rede.slice(z.ab) : null;
            const teil = rest0 && rest0.slice(0, kern.mengeSilben(z.bis - jetzt, rest0));
            const rede = teil && teil.length ? { rede: teil, einsatz: z.einsatz, anstrengungDb: k.an } : null;
            if (rede && this._bewohnerLaut(k.b, kern.MENGE.laut, rede)) {
                z.ab += teil.length;
                z.klingtBis = jetzt + kern.mengeSek(teil);
                klingen++;
            } else rest += Math.pow(10, k.db / 10);
        }
        M.laermDbA = quelle > 0 ? kern.mengeLaerm(10 * Math.log10(quelle)) : -Infinity;
        M.ohrDbA = energie > 0 ? kern.mengeDbA(10 * Math.log10(energie)) : -Infinity;
        M.lombardDb = kern.mengeLombard(M.laermDbA);
        [M.sprecher, M.klingen, M.rest] = [sprecher, klingen, energie > 0 ? rest / energie : 0];
    }
    // DER DONNER (klang-leib, erleben.kopplung.ein-ereignis#2): der Blitz ist ein Ereignis des EINEN Wetters — eine Poisson-Folge
    // mit der Dichte blitzJeKm2Min × dem Anteil des Sturms am Ort (`_blitzAnteilAm`), gezogen durch Verdünnung (Lewis & Shedler
    // 1979): je Ruf-Takt ein Kandidat mit der vollen Dichte auf der Scheibe der Hörweite, sein Ort gleichverteilt in der Fläche,
    // er schlägt mit der Wahrscheinlichkeit des Anteils dort.
    _donnerTakt(dt) {
        const st = this.state;
        const um = st.symphony.umwelt;
        const pm = st.playerMesh;
        if (!(dt > 0) || !um || !um.kern.DONNER || !pm) return null;
        const D = um.kern.DONNER;
        const zug = () => this._klangZug("umwelt") / 4294967296;
        const rate = (D.blitzJeKm2Min * Math.PI * (D.hoerweiteM / 1000) ** 2) / 60;
        if (!(zug() < 1 - Math.exp(-rate * dt))) return null;
        const r = D.hoerweiteM * Math.sqrt(zug());
        const w = 2 * Math.PI * zug();
        const [x, z] = [pm.position.x + r * Math.cos(w), pm.position.z + r * Math.sin(w)];
        if (!(zug() < this._blitzAnteilAm(x, z))) return null;
        return this._blitz(x, z);
    }
    // Der Anteil des Sturms im Wetter-Feld am Ort (klang `blitzAnteil` über die EINE Tafel WEATHER_FIELD): das Feld ist das des
    // Kerns (`_wetterFeldAm` — die Front am Ort, das Wort des Spielers als Eingriff in seiner Region, das Lee, das er trocknet),
    // ohne den Steigungsregen (der Hang hebt den Regen, nie die Front). Leser: `_donnerTakt`.
    _blitzAnteilAm(x, z) {
        const kern = AnazhRealm._umweltGesetz().kern;
        return kern.blitzAnteil(
            this._wetterFeldAm(x, z, this.state.spielZeit, undefined, false),
            AnazhRealm.WEATHER_FIELD,
            "stormy"
        );
    }
    // Ein Blitz bei (x, z): zählt jeden (headless messbar); sein Donner geht an die Werkstatt, der Einsatz zählt ab dem Blitz.
    _blitz(x, z) {
        const s = this.state.symphony;
        s.blitze = (s.blitze || 0) + 1;
        const um = s.umwelt;
        const pm = this.state.playerMesh;
        if (!s.enabled || !s.ctx || !um || !um.werkstatt || !pm) return null;
        const [dx, dz] = [x - pm.position.x, z - pm.position.z];
        const ruf = {
            blitz: { x, z },
            d: Math.hypot(dx, dz),
            pan: this._umweltPanorama()(dx, dz),
            saat: this._klangZug("umwelt"),
            t0: s.ctx.currentTime,
            temperatur: um.lage && Number.isFinite(um.lage.luft) ? um.lage.luft : this._temperaturAt(pm.position.y, 0),
        };
        if (!(um.kern.rufPegel(ruf) >= AnazhRealm._umweltGesetz().UMWELT.hoerschwelleDb)) return null;
        um.rufeBestellt++;
        um.werkstatt.postMessage({ typ: "ruf", ruf });
        return ruf;
    }
    // Ein Laut des Bewohners `b` (STIMME.laute): zählt jeden (headless messbar); nur ein hörbarer geht an die Werkstatt. Die
    // Rede der Menge (`rede`: ihre Silben und die Anstrengung der Stimme, klang:MENGE) trägt der Ruf zum Gesetz. Kein Laut der
    // Menge duckt die Musik (ihr Gerede und ihr Gruß sind Raum): bis markt-klang griff jeder den Duck-Bus — am Markt von
    // stadt-voll 50 Laute in 30 s, die Musik 61,5 % der Zeit gesenkt, die Station las den Duck aus einem schon gesenkten Bus.
    _bewohnerLaut(b, laut, rede = null) {
        const s = this.state.symphony;
        s.bewohnerLaute = (s.bewohnerLaute || 0) + 1;
        const um = s.umwelt;
        const pm = this.state.playerMesh;
        const g = b && b.leib;
        if (!s.enabled || !s.ctx || !um || !um.werkstatt || !pm || !g || !b.genom) return null;
        const dx = g.position.x - pm.position.x;
        const dz = g.position.z - pm.position.z;
        const ruf = {
            leib: this._bewohnerZeigt(b),
            laut,
            d: Math.hypot(dx, dz),
            pan: this._umweltPanorama()(dx, dz),
            saat: this._klangZug("umwelt"),
            verdeckung: this._klangVerdeckung(pm, g),
            temperatur: um.lage && Number.isFinite(um.lage.luft) ? um.lage.luft : this._temperaturAt(pm.position.y, 0),
        };
        if (rede) [ruf.rede, ruf.einsatz, ruf.anstrengungDb] = [rede.rede, rede.einsatz, rede.anstrengungDb];
        if (!(um.kern.rufPegel(ruf) >= AnazhRealm._umweltGesetz().UMWELT.hoerschwelleDb)) return null;
        um.rufeBestellt++;
        um.werkstatt.postMessage({ typ: "ruf", ruf });
        this._untertitel("laut", laut, null, ruf.pan);
        return ruf;
    }

    // DER KLANG-ZENSUS (Linse gate:klang-zensus): je Umwelt-Stimme Gesetz · Pegel · läuft; dazu die Lage am Ohr und RUF ← LEIB
    // (klang.K1): die Vögel, die das Ohr jetzt hört, und die gezeichneten (der Pool trägt je Vogel EINE Instanz seiner Gestalt).
    _klangZensus() {
        const um = this.state.symphony && this.state.symphony.umwelt;
        if (!um) return null;
        const P = this.state.vogelPool;
        return {
            lage: um.lage,
            stimmen: um.graph.zensus(),
            leiber: { gehoert: this._umweltLage().voegel.length, gezeichnet: P ? P.mesh.count : 0 },
            tierRufe: this.state.symphony.tierRufe || 0,
            // DIE MENGE (klang:MENGE): Sprecher in Rede, ihre klingenden Stimmen, der Lärm am Sprecher und die Menge am Ohr (dB(A)),
            // der Lombard-Hub und der Anteil der Energie, den der Deckel dem Ohr nimmt
            menge: (({ laermDbA, ohrDbA, lombardDb, sprecher, klingen, rest } = this.state.symphony.menge || {}) => ({
                laermDbA,
                ohrDbA,
                lombardDb,
                sprecher: sprecher || 0,
                klingen: klingen || 0,
                rest: rest || 0,
            }))(),
            werkstatt: {
                laeuft: !!um.werkstatt,
                bestellt: um.bestellt,
                geliefert: um.geliefert,
                rufeBestellt: um.rufeBestellt,
                rufeGespielt: um.rufeGespielt,
            },
        };
    }

    // Das Ding im Slot klingt nach seiner stärksten Substanz-Achse — das Gesetz klang:SUBSTANZ.inventar (Schwelle,
    // Tonhöhe je Achse, Drossel gegen das Wischen) über den EINEN Ereignis-Chokepoint `_substanzKlang`.
    playInventoryHoverPing(tags) {
        if (!tags) return;
        const s = this.state.symphony;
        if (!s || !s.enabled || !s.ctx) return;
        const now = performance.now() / 1000;
        const abstand = AnazhRealm._umweltGesetz().kern.SUBSTANZ.inventar.abstandSek;
        if (now - (this.state.inventoryHoverLast || 0) < abstand) return;
        this.state.inventoryHoverLast = now;
        this._substanzKlang("inventar", tags);
    }

    // DER TREFFER IST EIN STOFF-PAAR (halten.K2 Staffel 2): das Werk, das trifft, und der Stoff, den es trifft — je eine
    // Zeile der Stoff-Tafel (`_stoff`). Ihr Klang ist das Gesetz klang:trefferPaar am Master, ihre Funken das Stoff-Gesetz
    // (`_funken`, am Ort `ort` mit dem Energie-Anteil e ∈ [0,1]). Leser: der Hieb (Tier und Bauwerk), der Pfeil und der Stoß
    // des Wagens — vorher klang jeder Treffer nur nach den Tags des Ziels (der Hirsch nach seinem Spawn-Rumpf aus Stein,
    // das Bauwerk gar nicht). Die Marke `state._trefferPaar` nennt das letzte Paar (headless messbar).
    _trefferPaar(waffe, ziel, ort, e) {
        const a = this._stoff(waffe);
        const b = this._stoff(ziel);
        if (!a || !b) return false;
        const funken = this._funken(a, b, ort, e);
        const klang = this._substanzKlang("treffer", a, b);
        this.state._trefferPaar = { waffe: a.name, ziel: b.name, funken, klang };
        return klang;
    }

    // DER EINE EREIGNIS-KLANG-CHOKEPOINT: art (treffer · singen · abschied · wasser · inventar) × Tags → die Einmal-
    // Quelle des klang-Gesetzbuchs am Master; der Treffer klingt aus dem Paar zweier Zeilen der Stoff-Tafel (`tags` die des
    // Werks, `zu` die des Getroffenen, klang:trefferPaar). Stumm ohne Symphonie. Was ein TIER tut (Auftrag, Stufe, Spawn, Tod), klingt nicht hier, sondern
    // mit seiner Stimme (`_tierRuf`).
    _substanzKlang(art, tags, zu) {
        const s = this.state.symphony;
        if (!s || !s.enabled || !s.ctx || !s.masterGain) return false;
        const K = AnazhRealm._umweltGesetz().kern;
        const q =
            art === "treffer"
                ? K.trefferPaar(s.ctx, s.masterGain, tags, zu)
                : K.substanzKlang(s.ctx, s.masterGain, art, tags || {});
        if (q) this._untertitel("substanz", art, art === "treffer" ? `${tags.name} auf ${zu.name}` : null, 0);
        return !!q;
    }

    // ═══ SCHRITT-KLANG ═══
    // Material-getriebene Schritt-/Lande-Klänge, asset-frei: Quelle ist IMMER ein Rausch-Burst, das
    // MATERIAL ist der Filter (Tabelle AnazhRealm.SCHRITT_KLANG). Rein RENDER-seitig (liest Gang-Phase,
    // isInAir, _fieldVy) — die fixe Sim liest und schreibt hier NIE. Linse: gate:schritt-klang.

    // DIE EINE COMPOUND-TAKT-BASIS: der zeit-getriebene Gang der Compound-/Nicht-Rig-Seelen (lokal +
    // Peer) liest EINE Kern-Zahl (fx.bewegung.schritt.taktCompound), skaliert über die Emotions-Brücke
    // (freq-Ratio des koerper-Bewegungsprofils; ohne Emotionen Faktor 1). Fail-closed (Kern-Pflicht).
    _compoundTaktHz(emotions) {
        let hz = AnazhRealm._bewegungsBlock("schritt", ["taktCompound", "klangTempoMin"]).taktCompound;
        if (emotions) {
            const mpv = this._koerperMotionProfile(true, emotions);
            const mpr = mpv ? this._koerperMotionProfile(true, null) : null;
            if (mpv && mpr && Number.isFinite(mpv.freq) && mpr.freq > 0) hz *= mpv.freq / mpr.freq;
        }
        return hz;
    }

    // DER EINE SCHRITT-TICK (aus animatePlayerSoul direkt nach dem Gang-Tick — keine eigene Uhr): je
    // Halbzyklus (π) der Gang-Phase EIN Schritt, nur geerdet + über der Tempo-Schwelle; Luft/Schwimmen/
    // Stand re-ankern den Zähler stumm (der Hit-Stop friert mit). Die LANDUNG ist die des Leib-Lösers: sein Aufprall-Ereignis
    // (`s._aufprall` aus `_loopPhysicsSync`, am Boden und ins Wasser — ein Bild mit zwei Schritten verliert keins, klang.K4); es
    // klingt, wenn der Leib steht (eins aus einer früheren Luft-Strecke verfällt) — NIE über _landImpactPending (die Ego-Kamera
    // nullt ihn vorher, der Kampf-Hit füttert ihn mit), nie über einen eigenen Fall-Zähler (er hörte 0,16–0,33 m/s zu wenig).
    // Schwelle = die EINE Konstante LAND_DIP_MIN_SPEED.
    _schrittKlangTick(halter, speed, underwater, mesh) {
        const s = this.state;
        if (!halter || !mesh) return;
        const k =
            s._schrittKlang ||
            (s._schrittKlang = {
                halb: null, // verankerter Halbzyklus-Index (floor(phase/π))
                aufprall: s._aufprall ? s._aufprall.n : 0, // das zuletzt gehörte Aufprall-Ereignis des Leib-Lösers
                schritte: 0, // Ereignis-Zähler (Linsen-Messpunkte, render-only)
                landungen: 0,
                letzter: null, // Parameter des letzten Ereignisses
            });
        const grounded = s.isInAir !== true;
        const A = s._aufprall;
        if (A && A.n !== k.aufprall) {
            k.aufprall = A.n;
            if (grounded && A.tempo >= AnazhRealm.LAND_DIP_MIN_SPEED) this._schrittKlangEreignis(mesh, true, A.tempo);
        }
        const T = AnazhRealm.SCHRITT_KLANG;
        const phase = Number.isFinite(halter.walkPhase) ? halter.walkPhase : 0;
        // der Ton fällt, wenn ein Fuß aufsetzt: bei der Phase des Aufsetzens des Gang-Gesetzes (je Bein um π versetzt)
        const auf = halter._gait && Number.isFinite(halter._gait.auf) ? halter._gait.auf : 0;
        const halb = Math.floor((phase - auf) / Math.PI);
        if (!grounded || underwater || !(speed > T.tempoMin) || k.halb === null || halb < k.halb) {
            k.halb = halb; // ankern OHNE Ereignis (Stand/Luft/Schwimmen/Phasen-Reset)
            return;
        }
        let n = halb - k.halb;
        if (n <= 0) return;
        k.halb = halb;
        if (n > T.maxProTick) n = T.maxProTick; // Frame-Hänger → kein Burst-Schwall
        for (let i = 0; i < n; i++) this._schrittKlangEreignis(mesh, false, 0, halter._gait);
    }

    // SCHRITT-EREIGNIS (Chokepoint für Schritt UND Landung): zählt IMMER (headless messbar), holt das
    // Material am FUSS (position.y − FOOT_OFFSET), die Stimme nur hinter der s.enabled-Wand. `gang` der Gang des Halters
    // (`_gait`: ω und Tastgrad) — aus ihm dauert die Lastübernahme des Fußes (klang SCHRITT).
    _schrittKlangEreignis(mesh, landung, impact, gang) {
        const k = this.state._schrittKlang;
        if (!k) return;
        const fussY = mesh.position.y - AnazhRealm.PLAYER_FOOT_OFFSET;
        const material = this._schrittMaterialAt(mesh.position.x, mesh.position.z, fussY);
        const param = this._schrittKlangParams(material, landung, impact, gang);
        if (landung) k.landungen++;
        else k.schritte++;
        k.letzter = param;
        const sym = this.state.symphony;
        if (sym && sym.enabled && sym.ctx && sym.masterGain && this._playSchrittOneShot(param))
            this._untertitel("schritt", landung ? "landung" : "schritt", param.material, 0);
    }

    // Der Stoff am Fuß — NASS SCHLÄGT FEST: unter dem Wasserspiegel (watender Ufer-Schritt) platscht er. Das EINE Urteil
    // „ist hier Wasser" (`_nassAt`, der Fuß ist sein Grund), sonst der Stoff, der den Fuß trägt (`_kontaktStoffAt`: die
    // Auflage eines Baus, das Eis des gefrorenen Spiegels, die Wiese, der Boden).
    _schrittMaterialAt(x, z, y) {
        const stoff = this._kontaktStoffAt(x, z, y);
        return stoff !== "eis" && this._nassAt(x, z, 0.02, y) ? "wasser" : stoff;
    }

    // Der Stoff klingt nach seinem GESETZ (klang SCHRITT, klang.K4): Härte E, Dichte ρ, Dämpfung η und Körnung d seiner Zeile der
    // Stoff-Tafel (`_stoff`, stoffe.K1; ein eigener Stoff klingt wie sein nächster Verwandter), die Lastübernahme aus dem Gang
    // (`gang`: ⅙ des Stands, Tastgrad × 2π/ω). Die LANDUNG ist derselbe Schritt, STÄRKER mit dem Aufprall-Tempo (√(2gh)): vom
    // Pegel des Schritts linear bis zur Decke beim Aufprall landVollMs — jeder Stoff steigt über die ganze Spanne (bis klang.K4
    // deckelte ein Zusatz ab 11,7 m/s: 12 m klangen wie 8 m), länger und tiefer.
    _schrittKlangParams(material, landung, impact, gang) {
        const T = AnazhRealm.SCHRITT_KLANG;
        const S = AnazhRealm._schrittGesetz();
        const zeile = this._stoff(material);
        if (!zeile) return null; // der Melder hat gesprochen (`_stoff`), der Fuß schweigt
        const g = gang && gang.omega > 0 && gang.tast > 0 ? gang : null;
        const p = {
            material: zeile.name,
            boden: { E: zeile.E, rho: zeile.rho, eta: zeile.eta, koernung: zeile.koernung },
            gain: S.gain,
            ladeSek: g ? S.ladeAnteil * g.tast * ((2 * Math.PI) / g.omega) : null,
            landung: !!landung,
        };
        if (landung) {
            const im = Number.isFinite(impact) && impact > 0 ? impact : 0;
            p.aufprall = im;
            p.gain = S.gain + (Math.max(S.gain, T.gainDeckel) - S.gain) * Math.min(1, im / T.landVollMs);
            p.dauerFaktor = T.landDauerFaktor;
            p.freqFaktor = T.landFreqFaktor;
        }
        return p;
    }

    // Die Stimme: der Schritt des Klang-Kerns (`schrittKlang`: Ferse, Rollen und Ballen im Band der Härte, das Knistern der
    // Körnung, alles mit der Dämpfung der Zeile) über state.symphony.masterGain (KEIN zweiter AudioContext; Symphonie aus →
    // stumm, ein Boden ohne Gesetz → stumm).
    _playSchrittOneShot(param) {
        const s = this.state.symphony;
        if (!s || !s.enabled || !s.ctx || !s.masterGain || !param) return false;
        if (!AnazhRealm._schrittGesetz().schrittKlang(s.ctx, s.masterGain, param.boden, param)) return false;
        this._musikDuck("schritt");
        return true;
    }

    // Symphonie-Tick (jeden Frame): die Lofi-Musik (eigener Akkord-Takt) und die Klang-Welt (eigener Misch-Takt) — spielt die Musik
    // in diesem Bild einen Teil ihrer Folge, wartet die Klang-Welt mit ihrem (EIN schwerer Teil je Bild, klang.K5).
    symphonyTick() {
        const s = this.state.symphony;
        if (!s.enabled || !s.ctx) return;
        const musik = this._lofiTick();
        this._umweltKlangTick(musik);
        this._fahrtKlangTick();
    }

    // DIE STIMME DER FAHRT (Leben-Schau 2, fahr-bahn — Befund: Fahren war stumm): jeder Gesetz-Wagen in Fahrt klingt aus dem
    // Gesetzbuch (klang:FAHRT — der Motor aus der Zünd-Folge seiner Drehzahl im Gang, das Abrollen aus dem Tempo; die Quellen
    // baut klang-core `fahrtStimme`) auf dem Welt-Master: der im Sattel und jeder im Nachlauf (`_fahrLos`, gestoßen oder im
    // Flug verlassen — ohne Fahrer schweigt sein Motor). Der Wirt reicht nur die Lage: das Tempo des Fahr-Zustands, die
    // Deckel des Fahr-Satzes (vmax, rückwärts vehicle:FAHR.schritt.rueckVmax), das Gas aus den Fahr-Tasten (W, rückwärts S),
    // den Flug und das Ohr (klang:FAHRT_OHR, `fahrtAmOhr`: Doppler aus der Geschwindigkeit des Wagens `_fahrWagenGeschw`
    // gegen die des Leibs am Ohr, Abstand; im Sattel sitzt das Ohr im Wagen). Absteigen, ein Wagen-Wechsel, die Ruhe oder die
    // Hörweite stoppt eine Stimme. Kosten: eine Stimme je hörbarem Wagen in Fahrt, ihre Ziele nur über der Hörschwelle
    // (klang:FAHRT.schwelle: je Fahrt-Bild 5,08 → 2,09 Ziele); ohne Sattel, Nachlauf und Stimme kein Rechnen. Je Bild, nie geballt:
    // ein Steuer-Takt (je halbe Rampe) senkte das Mittel, ballte aber den Kaltstart des Pfads in jedes zweite Bild — der zweite
    // Aufruf im selben Bild kostet 3 µs, der erste 25 (w13-klang-fahrt, headless ABAB).
    _fahrtKlangTick() {
        const s = this.state.symphony;
        const st = this.state;
        const pl = st.player;
        const sattel = pl && pl.mountedArch != null && this._mountedEntry ? this._mountedEntry : null;
        const los = this._fahrLos;
        const stimmen = s.fahrt || (s.fahrt = new Map());
        const verkehr = this._fahrtVerkehr(st.playerMesh);
        if (!sattel && !(los && los.size) && !verkehr.length && !stimmen.size) return;
        const { kern } = AnazhRealm._umweltGesetz();
        const jetzt = s.ctx.currentTime;
        const pm = st.playerMesh;
        const v = st.playerVel;
        const S = AnazhRealm._fahrSchrittGesetz().S;
        const T = st.verbTafel; // Gas analog aus der Verb-Tafel; die Bremse unter bremsV treibt rückwärts
        // die Wagen dieses Bilds und die gehörten: je Bild geleert, nie neu gebaut; das Ohr am Leib erst für einen Wagen
        // außerhalb des Sattels (im Sattel sitzt das Ohr im Wagen: `fahrtAmOhr` mit derselben Lage)
        const wagen = this._fahrtWagen || (this._fahrtWagen = []);
        const hoert = this._fahrtHoert || (this._fahrtHoert = new Map());
        wagen.length = 0;
        hoert.clear();
        if (sattel) wagen.push(sattel);
        if (los) for (const e of los) wagen.push(e);
        for (const e of verkehr) wagen.push(e);
        let ohr = null;
        let pan = null;
        for (const e of wagen) {
            const fz = e._fahrSatz && e._fahr && Number.isFinite(e._fahr.vlong) ? e._fahr : null;
            const imSattel = e === sattel && e.id === pl.mountedArch;
            const W = !imSattel && e._verkehrWagen; // der Bewohner am Steuer gibt Gas (`_fahrerSchritt`), sein Motor klingt
            const vw = fz && pm && this._fahrWagenGeschw(e);
            if (!vw || hoert.has(e)) continue;
            if (!imSattel && !ohr) {
                const p = pm.position;
                // die Luft am Ohr (die Temperatur des Orts; eine relative Feuchte trägt das Wetter nicht — sein `feuchte` ist ein
                // Klima-Index —, es gilt der Bezug von ISO 9613-1, 70 %)
                ohr = {
                    x: p.x,
                    y: p.y,
                    z: p.z,
                    vx: v ? v.x() : 0,
                    vy: v ? v.y() : 0,
                    vz: v ? v.z() : 0,
                    temperatur: this._temperaturAt(p.y, 0),
                };
                pan = this._umweltPanorama();
            }
            const am = imSattel
                ? kern.fahrtAmOhr(pm, pm)
                : kern.fahrtAmOhr(
                      {
                          x: fz.x,
                          y: Number.isFinite(fz.y) ? fz.y : e.position.y,
                          z: fz.z,
                          vx: vw.x,
                          vy: fz.vy,
                          vz: vw.z,
                      },
                      ohr
                  );
            const vmax = e._fahrSatz.vmax;
            const art = this._fahrtKlangArt(e);
            const lage = {
                v: fz.vlong,
                vmax,
                rueckVmax: vmax * S.rueckVmax,
                gas: imSattel
                    ? Math.max(T.gas, fz.vlong <= S.bremsV ? T.bremse : 0)
                    : W && W.T
                      ? Math.max(0, W.T.gas)
                      : 0,
                luft: !!fz.luft,
                motor: art.motor && (imSattel || !!(W && W.b && W.b.amSteuer)),
                gattung: art.gattung,
                medium: art.medium,
                // der Fahr-Satz des Wagens (vehicle-core `fahrGesetz`): Drehzahl, Gang und Last des Motors folgen ihm (klang `fahrtAntrieb`)
                fahr: e._fahrSatz,
                // der Antriebsstrang im Takt (vehicle-core `strangTakt`): Gang, Drehzahl, Last, das Schalten — der Klang folgt ihm
                antrieb: fz.antrieb || null,
                doppler: am.doppler,
                dDb: am.dDb,
                // die Hufe des Gespanns (klang `fahrtGespann`): Art, Masse, Huf, Gang und Grund — ohne Tier null
                gespann: art.gespann ? this._fahrtGespann(e, fz, art.gespann) : null,
                // der Weg zum Ohr (klang `fahrtImOhr`): der Abstand der Aussendung, die Seite, die Luft, die Sperre der Häuser, der Boden
                weg: imSattel
                    ? null
                    : {
                          d: am.d,
                          pan: pan(am.rx, am.rz),
                          temperatur: ohr.temperatur,
                          sperreM: this._fahrtSperre(e, fz, ohr),
                          boden: am.boden,
                      },
            };
            if (imSattel || kern.fahrtImOhr(lage).rollDb > -Infinity) hoert.set(e, lage);
        }
        for (const [e, stimme] of stimmen)
            if (!hoert.has(e)) {
                stimme.stop(jetzt);
                stimmen.delete(e);
            }
        // DER VERKEHR IM WECHSEL (Gebot 7): die Ziele einer Stimme der Stadt (sechs Rampen je Wagen) stellt jedes zweite Bild,
        // die Wagen im Wechsel — die Rampe der Stimme (klang:FAHRT.rampeSek) trägt den Ton dazwischen; der Sattel und der Nachlauf
        // jedes Bild. Bis hier stellte jedes Bild alle vier: am Band-Gerät p95 0,40 ms je Bild (Soll 0,35, GTX 1060, Probe 28fe4dcf)
        const takt = (this._fahrtTakt = (this._fahrtTakt + 1) | 0);
        let n = 0;
        for (const [e, lage] of hoert) {
            let stimme = stimmen.get(e);
            const neu = !stimme;
            if (neu) stimmen.set(e, (stimme = kern.fahrtStimme(s.ctx, s.masterGain)));
            if (!neu && e._verkehrWagen && e.id !== (pl && pl.mountedArch) && (takt + n++) & 1) continue;
            stimme.anwenden(lage, jetzt);
            this._untertitel("fahrt", lage.motor ? "motor" : lage.gespann ? "hufe" : "rollen", null, 0);
        }
    }

    // DIE HÄUSER ZWISCHEN WAGEN UND OHR (Koordinator 6.12., „Abschattung durch Häuser, wo es billig geht“): die Strecke vom Ohr zum
    // Wagen längs des EINEN Blocker-Netzes (`_blockerLaengs`, je Box `_streckeBoxAbstand2`) — jede Box eines Baus (nie Natur, nie
    // ein fahrender Wagen, nie der Wagen selbst), die sie schneidet und über die Sichtlinie ragt, ist eine Kante: der Umweg über
    // ihre Oberkante z = (a + b) − (Strecke) zählt, der größte gilt (die Beugung nach ISO 9613-2, klang `luftLeiter`). → z in m
    // oder −1 (frei). Je Wagen alle FAHRT_SPERRE_TAKT Bilder gefragt, dazwischen gemerkt (die Hörprobe der Straße: ein Haus
    // wandert in 4 Bildern bei 50 km/h 0,9 m).
    _fahrtSperre(e, fz, ohr) {
        const T = (this._fahrtTakt | 0) >>> 0;
        const m = e._fahrtSperreM;
        if (m && T - m.takt < AnazhRealm.FAHRT_SPERRE_TAKT) return m.z;
        const kand = this._fahrtSperreKand || (this._fahrtSperreKand = []);
        kand.length = 0;
        const a = { x: ohr.x, z: ohr.z };
        const b = { x: fz.x, z: fz.z };
        this._blockerLaengs(a, b, 0, 0, kand);
        const L = Math.hypot(b.x - a.x, b.z - a.z);
        const fy = Number.isFinite(fz.y) ? fz.y : e.position.y;
        const { kern } = AnazhRealm._umweltGesetz();
        const [yO, yQ] = [ohr.y, fy + kern.FAHRT_OHR.quelleHoeheM];
        // der billige Filter zuerst (Lehre 25): die Box unter der tieferen Höhe der Sichtlinie, außerhalb des Rahmens der Strecke,
        // dann erst die Strecke gegen die Box; ob der Bau Natur ist, fragt erst seine erste sperrende Box
        const [yMin, x0, x1, z0, z1] = [
            Math.min(yO, yQ),
            Math.min(a.x, b.x),
            Math.max(a.x, b.x),
            Math.min(a.z, b.z),
            Math.max(a.z, b.z),
        ];
        let z = -1;
        for (const ent of kand) {
            if (ent === e || ent._verkehrFaehrt || !ent.blockerAABBs || !(L > 1e-3)) continue;
            let natur = null;
            for (const box of ent.blockerAABBs) {
                if (box.tritt || !(box.topY > yMin) || box.maxX < x0 || box.minX > x1 || box.maxZ < z0 || box.minZ > z1)
                    continue;
                if (this._streckeBoxAbstand2(box, a.x, a.z, b.x, b.z) > 1e-6) continue;
                // die Mitte der Box auf der Strecke (t vom Ohr), die Sichtlinie dort, die Kante darüber
                const cx = box.obb ? box.obb.cx : (box.minX + box.maxX) / 2;
                const cz = box.obb ? box.obb.cz : (box.minZ + box.maxZ) / 2;
                const t = Math.max(0, Math.min(1, ((cx - a.x) * (b.x - a.x) + (cz - a.z) * (b.z - a.z)) / (L * L)));
                const h = box.topY;
                if (!(h > yO + (yQ - yO) * t)) continue;
                if (natur === null) natur = this._istNatur(ent);
                if (natur) break;
                const zz = Math.hypot(t * L, h - yO) + Math.hypot((1 - t) * L, h - yQ) - Math.hypot(L, yQ - yO);
                if (zz > z) z = zz;
            }
        }
        e._fahrtSperreM = { takt: T, z };
        return z;
    }

    // DER MOTOR DER GATTUNG am Wagen (omen-klang-1): vehicle-core `exportDrive.art` sagt, ob die Gattung einen Motor trägt (nicht:
    // Zugtier, Ruderer) und ob sie schwimmt; ihr Name wählt Zylinder, Drehzahl-Band und Endrohr (klang:FAHRT.gattung). Bis hier
    // klang im Sattel jedes Wagens derselbe V8, auch im Ruderboot, und auf dem Wasser rollte ein Reifen. Je Fahr-Satz einmal gelesen.
    _fahrtKlangArt(e) {
        if (e._fahrtKlangArt && e._fahrtKlangArt.satz === e._fahrSatz) return e._fahrtKlangArt;
        const g = this._fahrzeugGesetzFor(e);
        const a = g && g.drive && g.drive.art;
        // der Motor des Wagens (vehicle-core `motorBau`, die Gattung in ihrer Zeit): der Kern lernt ihn, sein Name wählt ihn
        const { kern } = AnazhRealm._umweltGesetz();
        const bau = a && a.bauart && kern && kern.fahrtMotorLernen ? kern.fahrtMotorLernen(a.bauart) : "";
        return (e._fahrtKlangArt = {
            satz: e._fahrSatz,
            gattung: bau || (g && g.gestalt) || null,
            motor: !(a && a.motor === false),
            medium: (a && a.medium) || "land",
            // das Gespann (vehicle-core `exportDrive.gespann`: Art, Zahl, Anspannung, Masse, Huf) — die Hufe klingen aus ihm
            gespann: (g && g.drive && g.drive.gespann) || null,
        });
    }

    // DIE HUFE DES GESPANNS (Koordinator 6.12., „Hufe und Klauen hören“): der Gang der Tiere aus dem EINEN Gang-Gesetz (tetrapoda
    // `gangSchritt` am Tempo des Wagens und an der Bein-Länge des Leibs, `_verkehrGespannLeib` — ohne gebauten Leib klang
    // HUF.beinJeWiderrist × Widerrist), der Grund unter dem Wagen (der Stoff des Rads `_fahrGrund`, die Schnee-Decke
    // `_schneeTrittInDecke`; je Meter Weg gefragt) → klang `fahrtGespann` (je Wagen EIN Objekt, wiederverwendet). Der Takt liegt im
    // Rhythmus des Bilds (dieselbe Fußfolge, derselbe Versatz je Tier VERKEHR_GESPANN.phaseJeTier), seine Phase läuft in der Stimme.
    _fahrtGespann(e, fz, gs) {
        const { kern } = AnazhRealm._umweltGesetz();
        const core = globalThis.__tetrapodaCore;
        if (!core || !kern.fahrtGespann) return null;
        const W = e._verkehrWagen;
        const G = W && W.gespannBild;
        const a0 = G && G.userData && G.userData.fertig && G.children[0];
        const tb = a0 && a0.userData._tierBaum;
        const L = tb && tb.beinL > 0 ? tb.beinL : kern.HUF.beinJeWiderrist * (gs.widerrist || 1.4);
        const H = e._fahrtHuf || (e._fahrtHuf = { lage: {}, art: null, x: NaN, z: NaN, grund: "erde" });
        const gang = core.gangSchritt(Math.abs(fz.vlong), L, this._gangZeile(false), H.art);
        H.art = gang.art;
        if (!(Math.abs(fz.x - H.x) < 1 && Math.abs(fz.z - H.z) < 1)) {
            const fy = Number.isFinite(fz.y) ? fz.y : e.position.y;
            const M = this._fahrGrund(fz);
            H.grund = kern.hufGrund(M && M.stoff, this._schneeTrittInDecke(fz.x, fy, fz.z));
            [H.x, H.z] = [fz.x, fz.z];
        }
        return kern.fahrtGespann(gs, gang, H.grund, AnazhRealm.VERKEHR_GESPANN.phaseJeTier, H.lage);
    }

    // DER VERKEHR IM OHR (w28-verkehr-bild, Leiter mensch.netz.verkehr): die `FAHRT_VERKEHR_K` nächsten Wagen der Städte in Fahrt (`VK.wagen`
    // im Zustand `faehrt`, binnen der Hörweite klang:FAHRT_OHR) — jeder klingt mit der EINEN Stimme der Fahrt, sein Motor aus dem
    // Gas seines Fahrers. Bis hier hörte das Ohr nur den Sattel und den Nachlauf: die Stadt fuhr stumm. Die Kosten tragen die
    // K Stimmen am Ohr, nie die 20 Wagen der Stadt (Gebot 7); je Bild in einer Liste, nie neu gebaut. Leser: `_fahrtKlangTick`.
    _fahrtVerkehr(pm) {
        const nah = this._fahrtVerkehrNah || (this._fahrtVerkehrNah = []);
        const d2 = this._fahrtVerkehrD2 || (this._fahrtVerkehrD2 = []);
        nah.length = 0;
        const alle = this._bewohnerSiedlungen;
        if (!alle || !alle.size || !pm) return nah;
        const K = AnazhRealm.FAHRT_VERKEHR_K;
        const { kern } = AnazhRealm._umweltGesetz();
        const H = kern.FAHRT_OHR.hoerweiteM;
        const p = pm.position;
        const roll = this._fahrtVerkehrRoll || (this._fahrtVerkehrRoll = { v: 0, luft: false });
        for (const S of alle.values()) {
            if (!S.verkehr) continue;
            for (const W of S.verkehr.wagen) {
                const e = W.entry;
                // nur wer klingt: der Wartende an der Haltelinie schweigt und nähme dem Fahrenden dahinter den Platz (Linse VK:
                // 5 von 1800 Bildern stumm, ein Wagen rollte binnen 40 m). Die Wahl fragt DASSELBE Gesetz wie die Stimme
                // (`_fahrtKlangTick`: hörbar, wessen Abrollen klingt, `fahrtImOhr`, ab |vlong| ≥ klang:FAHRT.abrollen.vMin
                // 0,3 m/s) — bis heil-verkehr-ohr wählte sie ab VERKEHR.ruheMs 0,05 m/s: vier Kriechende hielten die Plätze ohne
                // Stimme, und Wagen 12 fuhr mit 8 m/s 38–40 m vom Ohr stumm (main 0cff336f, 10 Uhr, 8 von 17 899 Bildern)
                if (W.zustand !== "faehrt" || !e || !e._fahr || !e._fahrSatz) continue;
                [roll.v, roll.luft] = [e._fahr.vlong, !!e._fahr.luft];
                if (!(kern.fahrtImOhr(roll).rollDb > -Infinity)) continue;
                // der Abstand der Stimme (`fahrtAmOhr`: die Lage des Fahr-Zustands gegen das Ohr, im Raum) — derselbe Rand der Hörweite
                const fz = e._fahr;
                const fy = Number.isFinite(fz.y) ? fz.y : e.position.y;
                const d = (fz.x - p.x) ** 2 + (fy - p.y) ** 2 + (fz.z - p.z) ** 2;
                if (!(d < H * H) || (nah.length === K && d >= d2[K - 1])) continue;
                let i = Math.min(nah.length, K - 1); // die Liste voll: der fernste fällt
                for (; i > 0 && d2[i - 1] > d; i--) [nah[i], d2[i]] = [nah[i - 1], d2[i - 1]];
                [nah[i], d2[i]] = [e, d];
            }
        }
        return nah;
    }

    // ### Lofi-Pad-Schicht ###
    // Ruhige Minor-7th-Akkordfolge, leise neben der Klang-Welt, Web-Audio nativ. Emotion: hope hebt
    // die Terz (Moll → Dur), die Erregung führt das Tempo (klang:MUSIK).

    // Die Lofi-Schicht im Audio-Graph aufbauen: ein warmer Tiefpass + ein
    // leiser Gain an den Master-Bus. Die Akkord-Oszillatoren selbst sind
    // transient (je Akkord neu, mit Hüllkurve, auto-stop).
    _buildLofiLayer(ctx, masterGain) {
        // DER DUCK-BUS (affekt.K5 Staffel 2): jeder Ausgang der Musik — Pad, Melodie, Groove, Bass, Raum — geht über EINEN
        // Gain an den Master; Schritt, Ruf und Gespräch senken ihn (`_musikDuck`, klang:MUSIK.duck), die Welt bleibt unberührt.
        const duck = ctx.createGain();
        duck.gain.value = 1;
        duck.connect(masterGain);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 900; // warm, gedämpft — der Lofi-Charakter
        filter.Q.value = 0.6;
        const gain = ctx.createGain();
        gain.gain.value = 0.12; // leise — der Pad sitzt unter der Melodie
        filter.connect(gain);
        gain.connect(duck);
        // W4 V3 Phase 2 — die Lead-Stimme (Melodie) hat ihren eigenen Gain,
        // etwas präsenter als der Pad, damit die Melodie über ihm singt.
        const melodyGain = ctx.createGain();
        melodyGain.gain.value = 0.24; // V8.91 — Lead-Stimme −20% (Schöpfer-Wunsch)
        melodyGain.connect(duck);
        // W4 V3 Phase 3 — die Groove-Schicht (synthetische Trommeln) + ein
        // kurzer White-Noise-Puffer für Snare/Hihat (je Schlag eine frische,
        // billige BufferSource aus diesem geteilten Puffer).
        const grooveGain = ctx.createGain();
        grooveGain.gain.value = 0.5; // V8.92 — lauter (der Groove war zu leise; war 0.35)
        grooveGain.connect(duck);
        // W4 V3 Phase 4 — der Bass-Layer (folgt den Akkord-Wurzeln, eine
        // Oktave unter dem Pad; verzahnt sich mit der Kick).
        const bassGain = ctx.createGain();
        bassGain.gain.value = 0.46;
        bassGain.connect(duck);
        // DER RAUM (Genre-DNA `space`): gedämpfter Feedback-Delay-Bus als Hall-Ersatz (asset-frei). Der
        // Wet-Pegel folgt Return = space·returnProSpace; `_lofiTick` setzt ihn je Akkord aus dem Rezept
        // (ohne Rezept stumm). Bus-Zahlen = klang-Gesetz RAUM.echo (tempo-synchron via _lofiTick), je Kanal
        // ein Genre-Send (RAUM.DELAY_SENDS); der Bass bleibt trocken (Tiefbass im Hall = Matsch).
        // Kern ohne gültiges RAUM.echo ist ein BRUCH (_kernPflichtBruch), nie ein stiller Literal-Fallback.
        const RE0 = AnazhRealm.Gesetz("klang:RAUM.echo", null);
        if (!RE0 || !["hpHz", "lpHz", "feedback"].every((k) => Number.isFinite(RE0[k])))
            AnazhRealm._kernPflichtBruch("klang:RAUM.echo");
        const raumDelay = ctx.createDelay(2.0);
        raumDelay.delayTime.value = 0.31;
        const raumHochpass = ctx.createBiquadFilter();
        raumHochpass.type = "highpass";
        raumHochpass.frequency.value = RE0.hpHz;
        const raumDaempfer = ctx.createBiquadFilter();
        raumDaempfer.type = "lowpass";
        raumDaempfer.frequency.value = RE0.lpHz;
        const raumFeedback = ctx.createGain();
        raumFeedback.gain.value = RE0.feedback;
        const raumWet = ctx.createGain();
        raumWet.gain.value = 0;
        raumDelay.connect(raumHochpass);
        raumHochpass.connect(raumDaempfer);
        raumDaempfer.connect(raumFeedback);
        raumFeedback.connect(raumDelay);
        raumDaempfer.connect(raumWet);
        raumWet.connect(duck);
        // SCHLUSS-WELLE — die Genre-Sends je Kanal (Pad=harmony · Melodie=lead ·
        // Groove=drums); Start 1 = voller Send (byte-alt), der Tick setzt die
        // DELAY_SENDS-Zeile des gewählten Genres.
        const raumSendPad = ctx.createGain();
        const raumSendMelody = ctx.createGain();
        const raumSendGroove = ctx.createGain();
        gain.connect(raumSendPad);
        raumSendPad.connect(raumDelay);
        melodyGain.connect(raumSendMelody);
        raumSendMelody.connect(raumDelay);
        grooveGain.connect(raumSendGroove);
        raumSendGroove.connect(raumDelay);
        const noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.4), ctx.sampleRate);
        const nd = noiseBuffer.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        return {
            duck, // der Duck-Bus (`_musikDuck`); duckBis/duckZiel: der laufende Duck
            duckBis: -Infinity,
            duckZiel: 1,
            filter,
            gain,
            melodyGain,
            grooveGain,
            bassGain,
            raumWet, // ZENSUS-REST V18.488 — der space-Wet-Pegel (Genre-DNA)
            raumDelay, // SCHLUSS-WELLE — der Tick synct das Echo aufs Genre-Tempo (RAUM.echo)
            raumSendPad, // SCHLUSS-WELLE — die Genre-Sends je Kanal (RAUM.DELAY_SENDS)
            raumSendMelody,
            raumSendGroove,
            noiseBuffer,
            degree: 0,
            bar: 0, // ZENSUS-REST V18.488 — der Takt-Zähler der progressionDeg-Wanderung
            lastChordAt: -Infinity, // der Harmonie-Strom: `_klangStrom("lofi")` (jede Welt ihr eigenes Lied)
            anfang: true, // das Lied beginnt mit seiner Schicht: der erste Zug setzt den Harmonie-Strom an den Anfang der Saat
        };
    }

    // W4 V3 — ein Mulberry32-Schritt auf dem Lofi-Harmonie-RNG. Deterministisch
    // (seed-getrieben), aber über die Akkordfolge hinweg fortschreitend — die
    // Progression ist je Welt reproduzierbar, wiederholt sich aber nie exakt. Der Schritt ist der EINE Generator auf dem
    // Zustand des Stands (Welle SAMEN: samen-core `mulberrySchritt`); ohne Lofi-Zustand bricht der Zug beim Namen — bis hier
    // zog er still aus Math.random.
    _lofiRandom() {
        const lofi = this.state.symphony && this.state.symphony.lofi;
        if (!lofi) throw new Error("Lofi: der Harmonie-Strom zieht ohne Lofi-Zustand (state.symphony.lofi fehlt)");
        // DAS LIED BEGINNT MIT SEINER SCHICHT (bis saat-argument `rngState` je Schicht): der erste Zug einer neuen Lofi-Schicht
        // stellt den Strom an den Anfang ihrer Saat — dieselbe Schicht spielt dasselbe Lied (gate:regler-wirkt, das Ohr: der Grund
        // klingt zweimal gleich; ohne den Anfang lief der Strom über jede neue Schicht weiter, das Ohr hörte jede Klang-Zeile tot)
        const anfang = lofi.anfang === true;
        lofi.anfang = false;
        return globalThis.__samenCore.mulberrySchritt(this._klangStrom("lofi", anfang), "zustand");
    }

    // DIE STRÖME DES KLANGS (Welle saat-argument): der Ruf der Tiere (`umwelt`, ein LCG) und die Harmonie (`lofi`, mulberry32)
    // ziehen aus der Saat der Welt; ihr Zustand steht im Gedächtnis der Saat (`_saatJe`) und fällt mit ihr. Bis hier stand er im
    // Klang-Zustand der Seite — `symphony` reist über jeden Wechsel (`WELT_GRENZE.seite`): die Welt danach rief und spielte mit der
    // Saat der Welt davor. Der Same ist der EINE Text-Hash (`samenHash`; bis hier ein eigener ×31-Hash je Strom).
    // `anfang`: der Strom steht wieder am Anfang seiner Saat (die neue Lofi-Schicht, `_lofiRandom`)
    _klangStrom(zweck, anfang = false) {
        const start = (s) => globalThis.__samenCore.samenHash(s + ":" + zweck) || 1;
        const R = AnazhRealm._saatJe(this, "klang." + zweck, (s) => ({ saat: s, zustand: start(s) }));
        if (anfang) R.zustand = start(R.saat);
        return R;
    }
    // ein Zug des Ruf-Stroms (LCG) → der neue Zustand (uint32)
    _klangZug(zweck) {
        const R = this._klangStrom(zweck);
        return (R.zustand = (Math.imul(R.zustand, 1664525) + 1013904223) >>> 0);
    }

    // DIE EINE SKALEN-QUELLE: das Studio-Klang-Rezept führt die SKALA (fx.klang.scale, im Kern aus
    // scaleFor(darkness) vor-abgeleitet). Fehlt das Feld oder ist es unsauber (must-ignore), gilt die
    // Kern-Wahrheit des Host-Genres (fail-closed) — nie eine Stamm-Konstante. Nur ein nicht-leeres
    // Array endlicher Halbtöne führt.
    _lofiActiveScale() {
        const studio = this._klangStudioPreset();
        const sc = studio && studio.scale;
        if (Array.isArray(sc) && sc.length > 0 && sc.every((v) => Number.isFinite(v))) return sc;
        return this._klangGenreAusKern(AnazhRealm.KLANG_HOST_RECIPE).scale;
    }

    // Tonleiter-Index → Halbton zur Wurzel: `scale[idx mod n] + 12·floor(idx/n)` (Oktav-Faltung,
    // negative Indizes gewickelt). DER EINE Ton-Mapper: Akkord-Stapel (`_lofiChordFromDegree`), Melodie
    // (`_lofiMelodyNotes`) und Bass-Wurzel fließen hierdurch. Die LOFI_HARMONY-Wanderung bleibt 7-stufig
    // (0..6); bei einer 6-Ton-Skala (Blues) wird die "Septime" d+6 zur Oktav-Wurzel — gewollt.
    _lofiScaleSemitone(idx) {
        const scale = this._lofiActiveScale();
        const n = scale.length;
        const wrapped = ((idx % n) + n) % n;
        return scale[wrapped] + 12 * Math.floor(idx / n);
    }

    // W4 V3 — den diatonischen Septakkord einer Tonleiter-Stufe als Halbton-
    // Abstände: gestapelte Terzen (Stufe d, d+2, d+4, d+6), mit Oktav-Umbruch.
    // V18.491.136 COLOR_EXT — dna.color → chord stack width (4/5/6); fail-soft n=4.
    _lofiChordFromDegree(degree) {
        const studio = this._klangStudioPreset();
        const dna = studio && studio.dna ? studio.dna : null;
        const color = dna && Number.isFinite(dna.color) ? dna.color : 0;
        const kc = typeof globalThis !== "undefined" ? globalThis.__klangCore : null;
        const ext =
            kc && typeof kc.colorExt === "function"
                ? kc.colorExt(color)
                : 1 + (color > 0.35 ? 1 : 0) + (color > 0.7 ? 1 : 0);
        const n = 3 + (Number.isFinite(ext) ? ext : 1); // 4 / 5 / 6
        const offsets = [];
        for (let k = 0; k < n; k++) offsets.push(this._lofiScaleSemitone(degree + k * 2));
        return offsets;
    }

    // W4 V3 Phase 2 — die Melodie. Eine improvisierte Phrase über dem Akkord
    // der aktuellen Stufe, auf einem 8-Schritt-Rhythmus-Raster (Achtel-Gefühl).
    // V8.90 — eine ECHTE Rhythmik: nicht jeder Schritt trägt eine Note (eine
    // Onset-Wahrscheinlichkeit lässt PAUSEN), die Noten haben verschiedene
    // LÄNGEN (1-4 Schritte — Halbe, Viertel, Achtel) und DYNAMIK (ein starker
    // Takt-Schritt klingt lauter), plus eine kleine Zeit-Humanisierung — die
    // Phrase ist nicht mehr stur. Tonhöhe: startet auf einem Akkord-Ton,
    // wandert meist schrittweise (Sprünge lösen sich), der letzte Ton löst
    // auf. Liefert [{freq, start, dur, idx, vel}] — seed-deterministisch.
    // DAS GEDÄCHTNIS DER PHRASEN (affekt.K5 Staffel 2, klang:MUSIK.phrase): die Wanderung (`_lofiPhraseZiehen`) zieht, bis
    // ihre Phrase — Stufe + Lead-Töne im Sechzehntel-Raster — binnen sperrSek der Audio-Uhr nicht erklang (höchstens
    // versuche; sonst die am längsten ungehörte). Das Gedächtnis lebt in der Lofi-Schicht (je Kontext neu), in Ordnung der
    // Zeit: was älter als das Fenster ist, fällt vorn ab. Bis dahin kehrte binnen 10 min eine Phrase wieder (600 s: 1 von 185).
    _lofiMelodyNotes(degree, durSec) {
        const s = this.state.symphony;
        const L = s && s.lofi;
        if (!L || !s.ctx) return this._lofiPhraseZiehen(degree, durSec);
        const P = AnazhRealm._musikGesetz().phrase;
        const mem = L.phrasen || (L.phrasen = new Map());
        const now = s.ctx.currentTime;
        for (const [k, t] of mem) {
            if (now - t < P.sperrSek) break;
            mem.delete(k);
        }
        const raster = durSec / 16;
        let best = null;
        let bestT = Infinity;
        let bestK = null;
        for (let v = 0; v < P.versuche; v++) {
            const notes = this._lofiPhraseZiehen(degree, durSec);
            if (!notes.length) return notes;
            let k = degree + ":";
            for (let i = 0; i < notes.length; i++)
                k +=
                    (i ? "," : "") +
                    Math.round(12 * Math.log2(notes[i].freq / AnazhRealm.LOFI_BASE_FREQ)) +
                    "@" +
                    Math.round(notes[i].start / raster);
            const t = mem.has(k) ? mem.get(k) : -Infinity;
            if (t < bestT) [best, bestT, bestK] = [notes, t, k];
            if (t === -Infinity) break;
        }
        mem.delete(bestK);
        mem.set(bestK, now);
        return best;
    }

    // Die Markov-Wanderung EINER Phrase (der Zug, den `_lofiMelodyNotes` gegen das Gedächtnis prüft).
    _lofiPhraseZiehen(degree, durSec) {
        const emotions = this._lofiWorldField().emotion || this.state.player.emotions;
        const joy = Math.max(0, Math.min(1, emotions.joy || 0));
        const peace = Math.max(0, Math.min(1, emotions.peace || 0));
        const STEPS = 8;
        const stepDur = durSec / STEPS;
        // Genre führt die Melodie (studio.melody + dna.flow/tension, klang-Gesetzbuch): None schweigt,
        // Lazy karg, MicroPoly dicht, BlueNotes b-Töne, CallResponse echot die 2. Takthälfte leiser.
        // flow verschiebt die Noten-Dichte um den Anker 0.35; tension: +1 Halbton Reibung, nie am Schluss.
        const studio = this._klangStudioPreset();
        const mStil = studio && typeof studio.melody === "string" ? studio.melody : null;
        if (mStil === "None") return [];
        const dna = studio && studio.dna ? studio.dna : null;
        const flow = dna && Number.isFinite(dna.flow) ? dna.flow : 0.35;
        const tension = dna && Number.isFinite(dna.tension) ? dna.tension : 0;
        const stilOnset = mStil === "Lazy" ? -0.2 : mStil === "MicroPoly" ? 0.2 : mStil === "PlayChanges" ? 0.05 : 0;
        // Onset-Neigung: joy belebt (mehr Noten), peace beruhigt (mehr Pausen).
        const onsetBias = Math.max(
            0.2,
            Math.min(0.95, 0.6 + joy * 0.3 - peace * 0.35 + (flow - 0.35) * 0.35 + stilOnset)
        );
        const chordIdx = [degree, degree + 2, degree + 4, degree + 6];
        let idx = chordIdx[Math.floor(this._lofiRandom() * chordIdx.length)];
        let lastDelta = 0;
        const notes = [];
        let step = 0;
        while (step < STEPS) {
            // Metrisches Gewicht: Takt-Eins stark, Schlag mittel, Off-Beat schwach.
            const strong = step % 4 === 0 ? 1.0 : step % 2 === 0 ? 0.65 : 0.4;
            // Schritt 0 startet die Phrase immer; sonst entscheidet die
            // Onset-Wahrscheinlichkeit — ein Nein ist eine PAUSE.
            const onsetProb = step === 0 ? 1 : onsetBias * strong;
            if (this._lofiRandom() >= onsetProb) {
                step += 1;
                continue;
            }
            // Noten-LÄNGE in Schritten: kurz/mittel/lang; peace dehnt.
            const lr = this._lofiRandom();
            let len = lr < 0.5 ? 1 : lr < 0.82 ? 2 : 3;
            if (peace > 0.5 && this._lofiRandom() < peace) len += 1;
            len = Math.min(len, STEPS - step);
            // DYNAMIK: ein starker Schritt klingt lauter.
            // ZENSUS-REST V18.488 — CallResponse echot die Antwort-Hälfte leiser.
            const vel = (0.14 + 0.16 * strong) * (mStil === "CallResponse" && step >= 4 ? 0.7 : 1);
            // Kleine Zeit-Humanisierung (±6 % eines Schritts) — nicht stur.
            const jitter = (this._lofiRandom() - 0.5) * 0.12 * stepDur;
            // ZENSUS-REST V18.488 — die FARBE des Genres: BlueNotes senken den
            // Ton mit 30 % Chance um einen Halbton (die blaue Terz/Quinte),
            // tension reibt mit tension·20 % Chance einen Halbton nach oben.
            let semi = this._lofiScaleSemitone(idx);
            if (mStil === "BlueNotes" && this._lofiRandom() < 0.3) semi -= 1;
            else if (tension > 0 && this._lofiRandom() < tension * 0.2) semi += 1;
            notes.push({
                freq: AnazhRealm.LOFI_BASE_FREQ * Math.pow(2, (semi + 24) / 12),
                start: Math.max(0, step * stepDur + jitter),
                dur: len * stepDur * 0.92,
                idx,
                vel,
            });
            // Tonhöhen-Walk: meist Schritt, selten Sprung; Sprünge lösen sich.
            const r = this._lofiRandom();
            const stepSize = r < 0.62 ? 1 : r < 0.86 ? 2 : 3;
            let dir = this._lofiRandom() < 0.5 ? -1 : 1;
            if (Math.abs(lastDelta) >= 2) dir = lastDelta > 0 ? -1 : 1;
            const delta = stepSize * dir;
            idx += delta;
            if (idx < degree - 2) idx = degree - 2 + stepSize;
            if (idx > degree + 12) idx = degree + 12 - stepSize;
            lastDelta = delta;
            step += len;
        }
        // Der letzte Ton löst auf dem nächstgelegenen Akkord-Ton auf.
        const last = notes[notes.length - 1];
        const resolveIdx = chordIdx.reduce(
            (best, c) => (Math.abs(c - last.idx) < Math.abs(best - last.idx) ? c : best),
            chordIdx[0]
        );
        last.idx = resolveIdx;
        last.freq = AnazhRealm.LOFI_BASE_FREQ * Math.pow(2, (this._lofiScaleSemitone(resolveIdx) + 24) / 12);
        return notes;
    }

    // W4 V3 Phase 2 — die Melodie-Phrase spielen: je Note ein Sinus-Oszillator
    // (klare, weiche Lead-Stimme über dem Dreieck-Pad) mit Pluck-Hüllkurve.
    _lofiPlayMelody(degree, durSec, t0) {
        const s = this.state.symphony;
        if (!s.enabled || !s.ctx || !s.lofi || !s.lofi.melodyGain) return;
        const ctx = s.ctx;
        const now = t0 != null ? t0 : ctx.currentTime;
        // GENRE-STIMMEN (18.07.) — die LEAD-Stimme des Gesetzbuchs (inst.lead
        // wählt Wellenform/Pegel/Anschlag; tilt.lead mischt) — Flöte singt,
        // LeadSynth sticht, Rhodes perlt. Fail-soft byte-alt (sine, Faktor 1).
        const ST = this._lofiInstStimme("lead");
        for (const note of this._lofiMelodyNotes(degree, durSec)) {
            const osc = ctx.createOscillator();
            osc.type = ST.type;
            osc.frequency.value = note.freq;
            const env = ctx.createGain();
            const t0 = now + note.start;
            // V8.88 — eine SINGENDE Hüllkurve (Anschlag → Halt → Ausklang).
            // V8.90 — der Spitzen-Pegel folgt der Noten-Dynamik (note.vel):
            // ein starker Takt-Schritt klingt lauter, ein schwacher leiser.
            const vel = note.vel * ST.gain;
            env.gain.setValueAtTime(0, t0);
            env.gain.linearRampToValueAtTime(vel, t0 + 0.05 * ST.attackMul);
            env.gain.linearRampToValueAtTime(vel * 0.6, t0 + note.dur * 0.7);
            env.gain.linearRampToValueAtTime(0, t0 + note.dur);
            osc.connect(env);
            env.connect(s.lofi.melodyGain);
            osc.start(t0);
            osc.stop(t0 + note.dur + 0.05);
        }
    }

    // W4 V3 Phase 3 — die Zeit eines Raster-Schritts mit Swing. Gerade
    // Schritte liegen auf dem Schlag; ungerade (Off-Beats) werden verzögert
    // (swing 0.5 = gerade, ~0.6 = Lofi/Jazz-Atem).
    _grooveStepTime(step, stepDur, swing) {
        if (step % 2 === 0) return step * stepDur;
        return (step - 1) * stepDur + swing * 2 * stepDur;
    }

    // Swing liest fx.klang.dna.swing des gewählten Rezepts (das Genre führt). Ohne dna (fremdes
    // Rezept, must-ignore) → Kern-Wahrheit des Host-Genres (fail-closed). swing 0 ist GÜLTIG.
    _grooveSwing() {
        const studio = this._klangStudioPreset();
        const sw = studio && studio.dna ? studio.dna.swing : null;
        return Number.isFinite(sw) ? sw : this._klangGenreAusKern(AnazhRealm.KLANG_HOST_RECIPE).dna.swing;
    }

    // Synthetische Kick: Sinus mit Tonhöhen-Abfall 200 → 70 Hz + kurzer Noise-Klick als Transient.
    // Nie tiefer (etwa 140 → 48 Hz) — auf Laptop-Lautsprechern praktisch stumm.
    _lofiKick(t, pegel = 1, klickFilter = null) {
        const s = this.state.symphony;
        if (!s.ctx || !s.lofi || !s.lofi.grooveGain || !s.lofi.noiseBuffer) return;
        const ctx = s.ctx;
        const TB = this._lofiDrumTimbre(); // ZENSUS-REST V18.488 — inst.drums färbt
        // Körper: Sinus mit schnellem Tonhöhen-Abfall.
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(200, t);
        osc.frequency.exponentialRampToValueAtTime(70, t + 0.08);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.85 * (TB.gainMul || 1) * pegel, t + 0.006);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.24 * TB.kickDauer);
        osc.connect(env);
        env.connect(s.lofi.grooveGain);
        osc.start(t);
        osc.stop(t + 0.28 * TB.kickDauer);
        // Klick: ein sehr kurzer hoch-gefilterter Noise-Tick — der Transient,
        // der den Schlag auch ohne Tiefbass-Wiedergabe trägt.
        const click = ctx.createBufferSource();
        click.buffer = s.lofi.noiseBuffer;
        const hp = klickFilter || this._lofiTrommelFilter().klick;
        const cenv = ctx.createGain();
        cenv.gain.setValueAtTime(0.0001, t);
        cenv.gain.exponentialRampToValueAtTime(0.5 * pegel, t + 0.002);
        cenv.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
        click.connect(cenv);
        cenv.connect(hp);
        click.start(t);
        click.stop(t + 0.05);
    }

    // W4 V3 Phase 3 — eine synthetische Snare: ein White-Noise-Burst durch
    // einen Hochpass, kurze scharfe Hüllkurve.
    _lofiSnare(t, pegel = 1, filter = null) {
        const s = this.state.symphony;
        if (!s.ctx || !s.lofi || !s.lofi.grooveGain || !s.lofi.noiseBuffer) return;
        const ctx = s.ctx;
        const TB = this._lofiDrumTimbre(); // ZENSUS-REST V18.488 — inst.drums färbt
        const src = ctx.createBufferSource();
        src.buffer = s.lofi.noiseBuffer;
        const hp = filter || this._lofiTrommelFilter().snare;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.5 * (TB.gainMul || 1) * pegel, t + 0.005);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.18 * TB.snareDauer);
        src.connect(env);
        env.connect(hp);
        src.start(t);
        src.stop(t + 0.22 * TB.snareDauer);
    }

    // W4 V3 Phase 3 — ein synthetisches Hihat: ein sehr kurzer, hoch-
    // gefilterter White-Noise-Tick.
    _lofiHihat(t, pegel = 1, filter = null) {
        const s = this.state.symphony;
        if (!s.ctx || !s.lofi || !s.lofi.grooveGain || !s.lofi.noiseBuffer) return;
        const ctx = s.ctx;
        const TB = this._lofiDrumTimbre(); // ZENSUS-REST V18.488 — inst.drums färbt
        const src = ctx.createBufferSource();
        src.buffer = s.lofi.noiseBuffer;
        const hp = filter || this._lofiTrommelFilter().hihat;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.22 * TB.hihatGain * (TB.gainMul || 1) * pegel, t + 0.004);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        src.connect(env);
        env.connect(hp);
        src.start(t);
        src.stop(t + 0.08);
    }

    // Die Hochpässe der Trommeln einer Akkord-Dauer, je einer an den Groove-Bus: der Klick der Kick (1600 Hz), die Snare
    // (1200 Hz × inst.drums) und das Hihat — W4 V4: eine glut-Region schärft es, der Hochpass steigt 7000..9500 Hz (dünner,
    // „tssss" — eine Spur Spannung in der Klangfarbe, ohne eine einzige Note zu ändern). Hüllkurve vor dem Filter: beide
    // linear, die Reihenfolge ändert den Klang nicht.
    _lofiTrommelFilter() {
        const s = this.state.symphony;
        const ctx = s.ctx;
        const TB = this._lofiDrumTimbre();
        const hp = (hz) => {
            const f = ctx.createBiquadFilter();
            f.type = "highpass";
            f.frequency.value = hz;
            f.connect(s.lofi.grooveGain);
            return f;
        };
        return {
            klick: hp(1600),
            snare: hp(1200 * TB.snareHp),
            hihat: hp((7000 + this._lofiWorldField().glut * 2500) * TB.hihatHp),
        };
    }

    // Das Genre wählt den Groove: RHYTHMUS_MUSTER (klang-Gesetzbuch) je LAWS.rhythm-Option, gewählt
    // über studio.rhythm. Genre ohne eigene Zeile (auch r=null, must-ignore) → Swing-Zeile.
    // Kalter Kern → Bruch, der schreit (kein Konstanten-Zwilling).
    _lofiGroovePattern() {
        const studio = this._klangStudioPreset();
        const r = studio && typeof studio.rhythm === "string" ? studio.rhythm : null;
        const M =
            (r ? AnazhRealm.Gesetz("klang:RHYTHMUS_MUSTER." + r, null) : null) ||
            AnazhRealm.Gesetz("klang:RHYTHMUS_MUSTER.Swing", null);
        if (M && Array.isArray(M.kick) && Array.isArray(M.snare) && Array.isArray(M.hihat)) return M;
        return AnazhRealm._kernPflichtBruch("klang:RHYTHMUS_MUSTER.Swing");
    }

    // Timbre-Faktoren je inst.drums-Wahl des Gesetzbuchs: LoFi/Acoustic Faktor 1, Electronic längere
    // Kick + schärfere Snare, Brush weiche Snare + leises Hihat, Perc helles Hihat. Tabelle vor if (M8).
    _lofiDrumTimbre() {
        const studio = this._klangStudioPreset();
        const d = studio && studio.inst && typeof studio.inst.drums === "string" ? studio.inst.drums : null;
        const T = {
            Electronic: { kickDauer: 1.35, snareHp: 1.35, snareDauer: 0.75, hihatHp: 1.15, hihatGain: 1 },
            Brush: { kickDauer: 0.9, snareHp: 0.8, snareDauer: 1.5, hihatHp: 0.9, hihatGain: 0.6 },
            Perc: { kickDauer: 0.85, snareHp: 1.2, snareDauer: 0.8, hihatHp: 1.35, hihatGain: 1.1 },
        };
        const tb = Object.assign(
            { kickDauer: 1, snareHp: 1, snareDauer: 1, hihatHp: 1, hihatGain: 1 },
            (d && T[d]) || null
        );
        // V18.491.129 TILT_VIS.host=role-db
        // GENRE-STIMMEN (18.07.) — tilt.drums (dB, die Genre-Mixer-Zeile des
        // Gesetzbuchs) reist als linearer Faktor auf alle Trommel-Pegel.
        const tDb = studio && studio.tilt && Number.isFinite(studio.tilt.drums) ? studio.tilt.drums : 0;
        tb.gainMul = Math.pow(10, tDb / 20);
        return tb;
    }

    // ═══ GENRE-STIMMEN — DIE INSTRUMENT-WAHL FÄRBT DIE MELODIE ═══
    // Der EINE Stimmen-Chokepoint: inst.{harmony,lead,bass} + tilt.<rolle> (klang-core) wählen
    // Wellenform + Pegel + Anschlag je Rolle (Tabelle vor if). Der Host bleibt Lofi-Ofen (Web-Audio-Osc):
    // die WAHL ist Gesetz, die Technik Leser-Sache. Kaltes Buch/unbekannter Name → historische Stimme
    // (triangle/sine/triangle, Faktor 1, Anschlag 1).
    _lofiInstStimme(rolle) {
        const studio = this._klangStudioPreset();
        // Die Komposita sind ECHTE Leser (der Konsum-Wächter rastert inst.*/
        // tilt.* nur über das Kompositum — die nackten Wörter kollidieren).
        const name =
            studio && studio.inst
                ? rolle === "harmony"
                    ? studio.inst.harmony
                    : rolle === "lead"
                      ? studio.inst.lead
                      : studio.inst.bass
                : null;
        const T = {
            GrandPiano: { type: "triangle", gain: 1, attackMul: 0.35 },
            Rhodes: { type: "sine", gain: 1.1, attackMul: 0.6 },
            Guitar: { type: "triangle", gain: 0.95, attackMul: 0.3 },
            DistGuitar: { type: "square", gain: 0.5, attackMul: 0.4 },
            Strings: { type: "sawtooth", gain: 0.5, attackMul: 1.6 },
            SynthPad: { type: "sawtooth", gain: 0.45, attackMul: 2.0 },
            LeadSynth: { type: "sawtooth", gain: 0.6, attackMul: 0.25 },
            SynthBrass: { type: "sawtooth", gain: 0.55, attackMul: 0.5 },
            Flute: { type: "sine", gain: 1.05, attackMul: 0.8 },
            Vibraphone: { type: "sine", gain: 1.05, attackMul: 0.25 },
            Marimba: { type: "sine", gain: 1, attackMul: 0.15 },
            Kalimba: { type: "sine", gain: 1, attackMul: 0.15 },
            Organ: { type: "square", gain: 0.5, attackMul: 0.9 },
            Clavinet: { type: "square", gain: 0.5, attackMul: 0.2 },
            DoubleBass: { type: "triangle", gain: 1, attackMul: 1 },
            PickBass: { type: "square", gain: 0.55, attackMul: 0.5 },
            SynthBass: { type: "sawtooth", gain: 0.6, attackMul: 0.6 },
            ReeseBass: { type: "sawtooth", gain: 0.6, attackMul: 1 },
            Sub808: { type: "sine", gain: 1.15, attackMul: 0.8 },
        };
        const alt = { harmony: "triangle", lead: "sine", bass: "triangle" };
        const v = (typeof name === "string" && T[name]) || { type: alt[rolle] || "sine", gain: 1, attackMul: 1 };
        // V18.491.129 TILT_VIS.host=role-db
        const tiltDb =
            studio && studio.tilt
                ? rolle === "harmony"
                    ? studio.tilt.harmony
                    : rolle === "lead"
                      ? studio.tilt.lead
                      : studio.tilt.bass
                : null;
        const gain = v.gain * (Number.isFinite(tiltDb) ? Math.pow(10, tiltDb / 20) : 1);
        return { type: v.type, gain, attackMul: v.attackMul, name: typeof name === "string" ? name : null };
    }

    // W4 V3 Phase 3 — den Groove einer Akkord-Dauer spielen: das Trommel-
    // Muster über das 8-Schritt-Raster, mit Swing. peace dünnt die Off-Beat-
    // Hihats aus (ruhiger), joy lässt sie voll (lebhafter).
    // DIE SCHICHT (affekt.K5 Staffel 2, `_musikSchicht`): der Regen legt zwischen die Schritte je ein leises Hihat (Sechzehntel,
    // das Rascheln), die Nacht nimmt Snare und Hihats zurück (ganz Nacht: aus, der Kick bleibt leiser als Herzschlag).
    // DIE FILTER DES GROOVE sind je Akkord-Dauer EINE: Klick-, Snare- und Hihat-Hochpass (`_lofiTrommelFilter`) — vorher baute
    // jeder Schlag seinen eigenen und jedes Hihat las das Feld am Ohr (`auraAt`) neu (klang.K5: der Groove trug den Klang-Takt).
    // DIE HÄLFTE (`haelfte` 0 · 1, sonst der ganze Takt): je Hälfte ein Bild der Folge (`_lofiTick`), beide aus derselben Lage `g`,
    // die die erste liest (Muster, Schicht, Swing, Filter) — dieselben Schläge auf denselben Einsätzen. klang.K5: der ganze Groove
    // in einem Bild trug 0,1–0,18 ms (Null-Renderer, diag-klang-zensus --takt).
    _lofiPlayGroove(durSec, t0, haelfte, g = {}) {
        const s = this.state.symphony;
        if (!s.enabled || !s.ctx || !s.lofi || !s.lofi.grooveGain || !s.lofi.noiseBuffer) return;
        const STEPS = 8;
        if (!g.pat) {
            const now = t0 != null ? t0 : s.ctx.currentTime;
            const pat = this._lofiGroovePattern(); // ZENSUS-REST V18.488 — das Genre wählt
            const emotions = this._lofiWorldField().emotion || this.state.player.emotions;
            const peace = Math.max(0, Math.min(1, emotions.peace || 0));
            const swing = this._grooveSwing(); // ZENSUS 17.07. — das Genre führt den Shuffle
            const S = AnazhRealm._musikGesetz().schicht;
            const sch = s.lofi.schicht || (s.lofi.schicht = this._musikSchicht());
            const tag = 1 - sch.nacht; // Snare und Hihats: ganz Nacht schweigen sie (keine unhörbare Quelle)
            const kick = 1 - sch.nacht * (1 - S.nacht.kickPegel);
            const regen = sch.regen * S.regen.hihatPegel;
            const F = this._lofiTrommelFilter();
            Object.assign(g, { stepDur: durSec / STEPS, now, pat, peace, swing, tag, kick, regen, F });
        }
        const { stepDur, now, pat, peace, swing, tag, kick, regen, F } = g;
        const [von, bis] =
            haelfte === 0 || haelfte === 1 ? [(haelfte * STEPS) / 2, ((haelfte + 1) * STEPS) / 2] : [0, STEPS];
        for (let step = von; step < bis; step++) {
            const t = now + this._grooveStepTime(step, stepDur, swing);
            if (pat.kick.indexOf(step) >= 0) this._lofiKick(t, kick, F.klick);
            if (tag > 0.001 && pat.snare.indexOf(step) >= 0) this._lofiSnare(t, tag, F.snare);
            // peace > 0.6 lässt die Off-Beat-Hihats aus — ein ruhigerer Groove.
            if (tag > 0.001 && pat.hihat.indexOf(step) >= 0 && !(peace > 0.6 && step % 2 === 1))
                this._lofiHihat(t, tag, F.hihat);
            if (tag > 0.001 && regen > 0.001) this._lofiHihat(t + stepDur / 2, regen * tag, F.hihat);
        }
    }

    // Nächste Akkord-Stufe. Trägt das Studio-Rezept eine harmony-Wahl, wandert die Stufe über die
    // EINE Kern-Formel progressionDeg (RNG als Parameter — _lofiRandom bleibt der Welt-Seed-Strom);
    // sorrow > 0.6 färbt als inDev-Ausweichung (+4). Sonst Markov-Kette LOFI_HARMONY mit
    // Emotions-Bias: joy/hope → helle Stufen (III/VI), sorrow → dunkle (i/ii°/iv).
    _lofiNextDegree(degree) {
        const studio = this._klangStudioPreset();
        const kc = typeof globalThis !== "undefined" ? globalThis.__klangCore : null;
        if (studio && typeof studio.harmony === "string" && kc && typeof kc.progressionDeg === "function") {
            const lofi = this.state.symphony && this.state.symphony.lofi;
            let bar = lofi ? (lofi.bar = (Number.isFinite(lofi.bar) ? lofi.bar : 0) + 1) : 1;
            // Die Genre-FORM rahmt die Harmonie: am Abschnitts-Ende (FORM_TAKTE) springt der Takt-Zähler auf
            // den Abschnitts-Anfang → progressionDeg kehrt zur Tonika-Phase zurück. Free/kaltes Buch → nie.
            const FORM_TAKTE = { AAB: 3, AABA: 4, Vamp: 2, Build: 8, Sonata: 8 };
            const ft = typeof studio.form === "string" ? FORM_TAKTE[studio.form] : null;
            if (lofi && ft) {
                bar = ((bar - 1) % ft) + 1;
                lofi.formTakt = bar; // die Abschnitts-Uhr (Linse/HUD lesbar)
            }
            const emotions = this._lofiWorldField().emotion || this.state.player.emotions;
            const inDev = (Number(emotions.sorrow) || 0) > 0.6;
            try {
                const r = kc.progressionDeg(studio.harmony, bar, () => this._lofiRandom(), inDev);
                if (r && Number.isFinite(r.deg)) return ((r.deg % 7) + 7) % 7;
            } catch (_e) {}
        }
        const table = AnazhRealm.LOFI_HARMONY;
        const transitions = table[((degree % table.length) + table.length) % table.length] || table[0];
        const emotions = this._lofiWorldField().emotion || this.state.player.emotions;
        const bright = Math.max(0, Math.min(1, (emotions.joy || 0) * 0.5 + (emotions.hope || 0) * 0.5));
        const dark = Math.max(0, Math.min(1, emotions.sorrow || 0));
        // Zweiter, schwächerer Bias: das Welt-Affinitäts-Feld am Spieler (magieleitung/lebendig → hell,
        // glut → dunkel). Gewicht 0.4 = halb der Emotion-Bias (0.8) — die Emotion bleibt dominant.
        const field = this._lofiWorldField();
        const worldBright = Math.max(0, Math.min(1, field.magieleitung * 0.5 + field.lebendig * 0.5));
        const worldDark = field.glut;
        let total = 0;
        const weighted = transitions.map(([d, w]) => {
            let weight = w;
            if (AnazhRealm.LOFI_BRIGHT_DEGREES.indexOf(d) >= 0) weight *= 1 + bright * 0.8 + worldBright * 0.4;
            if (AnazhRealm.LOFI_DARK_DEGREES.indexOf(d) >= 0) weight *= 1 + dark * 0.8 + worldDark * 0.4;
            total += weight;
            return [d, weight];
        });
        let r = this._lofiRandom() * total;
        for (const [d, w] of weighted) {
            r -= w;
            if (r <= 0) return d;
        }
        return weighted[weighted.length - 1][0];
    }

    // Die Halbton-Abstände eines Akkords zu Frequenzen. majorLean (aus der
    // hope-Emotion) hebt die Terz (den 2. Ton) um einen Halbton: Moll → Dur,
    // der Akkord klingt heller.
    _lofiChordFreqs(offsets, majorLean) {
        const base = AnazhRealm.LOFI_BASE_FREQ;
        return offsets.map((semi, i) => {
            const lifted = majorLean && i === 1 ? semi + 1 : semi;
            return base * Math.pow(2, lifted / 12);
        });
    }

    // DIE EINE KLANG-QUELLE: Genre-Presets kommen als Daten durchs Buch (klang-core → __replyRecipes
    // → f.recipes, kind "klang"); Leser ist das bestehende Lofi-System (kein Parallel-Audio).
    // Das Host-Genre ist eine Daten-Zeile (KLANG_HOST_RECIPE). Kaltes Buch/Foundry aus →
    // GENRES-Tafel des Kerns (fail-closed via _klangGenreAusKern).
    _klangStudioPreset() {
        const f = this._foundry;
        // Die Welt-Klang-Wahl führt: state.klangPreset (in der Werkstatt gesetzt, persistiert) wählt das
        // Genre; ohne Wahl oder bei Nicht-klang-Rezept → das Host-Rezept.
        const chosen = this.state && typeof this.state.klangPreset === "string" ? this.state.klangPreset : null;
        // DIE PRÄGUNG DES GENRES (ws.studioOv, der EINE Übergabe-Kanal und die Werkstatt-Regler): Tempo und DNA über das Genre,
        // die Skala aus dem Gesetz des Kerns (scaleFor(darkness) + SCALES) — ohne Prägung das Genre selbst (byte-alt).
        const gepraegt = (k, id) => {
            const p = this._studioPraegung(id);
            if (!p || !k) return k;
            const dna = Object.assign({}, k.dna);
            for (const a in dna) if (typeof p[a] === "number") dna[a] = p[a];
            const scaleName = AnazhRealm.Gesetz("klang:scaleFor")(dna.darkness);
            const scale = AnazhRealm.Gesetz("klang:SCALES")[scaleName].slice();
            return Object.assign({}, k, { bpm: typeof p.bpm === "number" ? p.bpm : k.bpm, dna, scaleName, scale });
        };
        if (f && f.recipes) {
            const cRec = chosen ? f.recipes[chosen] : null;
            const id = cRec && cRec.kind === "klang" ? chosen : AnazhRealm.KLANG_HOST_RECIPE;
            const rec = f.recipes[id];
            const k = rec && rec.fx && rec.fx.klang;
            if (k && typeof k === "object") return gepraegt(k, id);
        }
        // Kaltes Buch (Worker aus/Boot-Fenster): die Wahl löst direkt gegen die GENRES-Tafel des
        // klang-Gesetzbuchs auf — dieselbe Quelle, aus der die Rezepte stammen (scaleFor(darkness) + SCALES).
        const kalt = chosen ? this._klangGenreAusKern(chosen) : null;
        return kalt
            ? gepraegt(kalt, chosen)
            : gepraegt(this._klangGenreAusKern(AnazhRealm.KLANG_HOST_RECIPE), AnazhRealm.KLANG_HOST_RECIPE);
    }

    // Genre-Leser des klang-Gesetzbuchs (kalte-Buch-Brücke von _klangStudioPreset): Rezept-Id →
    // GENRES-Zeile (lowercase, "-klang"-Suffix fällt), Skala über scaleFor(darkness) + SCALES.
    // Memo je Id (Tafel statisch); Kern kalt → _kernPflichtBruch; unbekannte Id → null (must-ignore).
    _klangGenreAusKern(id) {
        const memo = this._klangGenreMemo || (this._klangGenreMemo = new Map());
        if (memo.has(id)) return memo.get(id);
        // ZWILLINGS-ABSCHIED (19.07.): die Kern-Pflicht-Wand steht VOR jedem
        // try (ein eigener catch würde den Bruch ersticken) — der deklarierte
        // „Kern kalt → null → LOFI_*-Konstante"-Pfad ist gefallen.
        const G = AnazhRealm.Gesetz("klang:GENRES", null);
        const SC = AnazhRealm.Gesetz("klang:SCALES", null);
        const kc = typeof globalThis !== "undefined" ? globalThis.__klangCore : null;
        if (!G || !SC || !kc || typeof kc.scaleFor !== "function") return AnazhRealm._kernPflichtBruch("klang:GENRES");
        let out = null;
        const wunsch = String(id || "lofi")
            .toLowerCase()
            .replace(/-klang$/, "");
        let g = null;
        for (const name of Object.keys(G)) {
            if (name.toLowerCase() === wunsch) {
                g = G[name];
                break;
            }
        }
        if (g) {
            const scaleName = kc.scaleFor(g.darkness);
            const scale = Array.isArray(SC[scaleName]) ? SC[scaleName].slice() : null;
            out = {
                bpm: g.bpm,
                scaleName,
                scale,
                dna: {
                    swing: g.swing,
                    darkness: g.darkness,
                    color: g.color,
                    flow: g.flow,
                    tension: g.tension,
                    space: g.space,
                },
                form: g.form,
                harmony: g.harmony,
                rhythm: g.rhythm,
                bass: g.bass,
                melody: g.melody,
                inst: g.inst,
            };
        }
        if (out) memo.set(id, out); // Memo NUR im Erfolgs-Fall (unbekannter Wunsch memo-frei)
        return out;
    }
    // Genre-Echo-Anteile des Welt-Raum-Busses: RAUM.DELAY_SENDS des klang-Gesetzbuchs, aufgelöst über
    // die Rezept-Id (lowercase wie _klangGenreAusKern); Genre ohne Zeile → def-Zeile.
    // null = kalter Kern → die Sends bleiben auf ihrem Start (voll).
    _klangRaumSends() {
        const table = AnazhRealm.Gesetz("klang:RAUM.DELAY_SENDS", null);
        if (!table || typeof table !== "object") return null;
        const chosen =
            this.state && typeof this.state.klangPreset === "string"
                ? this.state.klangPreset
                : AnazhRealm.KLANG_HOST_RECIPE;
        const wunsch = String(chosen || "lofi")
            .toLowerCase()
            .replace(/-klang$/, "");
        for (const name of Object.keys(table)) {
            if (name.toLowerCase() === wunsch) return table[name];
        }
        return table.def || null;
    }
    // Akkord-Dauer in ms. Das Tempo führt das bpm des Studio-Klang-Rezepts; ohne bpm-Feld die
    // Kern-Wahrheit des Host-Genres (fail-closed). DIE ERREGUNG am Ohr (affekt.K5 Staffel 2) skaliert es: die Arousal-Achse
    // von `auraAt(Spieler).emotion` (`_emotionState`, EMOTION_GEOMETRY) → bpm × 2^(erregung · klang:MUSIK.tempo.oktavProErregung),
    // geklemmt; die Valenz bleibt bei Tonart und Modus. Bis dahin verlangsamte nur sorrow (+50 %), die Erregung nie: Staunen
    // und Ruhe spielten dieselbe Periode (3,248 ↔ 3,248 s).
    _lofiChordDurationMs() {
        const studio = this._klangStudioPreset();
        const bpm =
            studio && Number.isFinite(studio.bpm) && studio.bpm > 0
                ? studio.bpm
                : this._klangGenreAusKern(AnazhRealm.KLANG_HOST_RECIPE).bpm;
        const beatMs = 60000 / bpm;
        const base = beatMs * AnazhRealm.LOFI_CHORD_BEATS;
        const T = AnazhRealm._musikGesetz().tempo;
        const erregung = this._emotionState(this._lofiWorldField().emotion || this.state.player.emotions).arousal;
        return base / Math.max(T.min, Math.min(T.max, Math.pow(2, erregung * T.oktavProErregung)));
    }

    // Bass: folgt der Akkord-Wurzel eine Oktave unter dem Pad, auf den Kick-Schritten.
    // Dreieck statt Sinus — die Obertöne tragen ihn auch auf kleinen Lautsprechern.
    _lofiPlayBass(degree, durSec, t0) {
        const s = this.state.symphony;
        if (!s.enabled || !s.ctx || !s.lofi || !s.lofi.bassGain) return;
        const ctx = s.ctx;
        const now = t0 != null ? t0 : ctx.currentTime;
        const stepDur = durSec / 8;
        const chord = this._lofiChordFromDegree(degree);
        const rootOffset = chord[0];
        // Sub eine Oktave unter dem Pad (55-104 Hz) + Oktav-Stimme darüber (110-208 Hz): ~70 Hz ist die
        // Wiedergabe-Untergrenze kleiner Lautsprecher, ohne Oktav-Stimme wäre der Bass dort stumm.
        const subFreqOf = (semi) => AnazhRealm.LOFI_BASE_FREQ * Math.pow(2, (semi - 12) / 12);
        const swing = this._grooveSwing(); // ZENSUS 17.07. — derselbe Genre-Shuffle wie der Groove
        // GENRE-STIMMEN (18.07.) — die BASS-Stimme des Gesetzbuchs (inst.bass:
        // Sub808 rund, PickBass knurrt, DoubleBass byte-alt; tilt.bass mischt).
        const ST = this._lofiInstStimme("bass");
        const spiele = (t, semi, dur, subOnly) => {
            const subFreq = subFreqOf(semi);
            const voices = subOnly
                ? [{ freq: subFreq, attackPeak: 0.55, sustainPeak: 0.4 }]
                : [
                      { freq: subFreq, attackPeak: 0.5, sustainPeak: 0.32 },
                      { freq: subFreq * 2, attackPeak: 0.46, sustainPeak: 0.3 },
                  ];
            for (const voice of voices) {
                const osc = ctx.createOscillator();
                osc.type = ST.type;
                osc.frequency.value = voice.freq;
                const env = ctx.createGain();
                env.gain.setValueAtTime(0, t);
                env.gain.linearRampToValueAtTime(voice.attackPeak * ST.gain, t + 0.03);
                env.gain.linearRampToValueAtTime(voice.sustainPeak * ST.gain, t + dur * 0.6);
                env.gain.linearRampToValueAtTime(0, t + dur);
                osc.connect(env);
                env.connect(s.lofi.bassGain);
                osc.start(t);
                osc.stop(t + dur + 0.05);
            }
        };
        // Das Genre führt den Bass (studio.bass = LAWS.bass-Option; Tabelle vor if): Walking 1-3-5-7,
        // RootFive Grundton/Quinte, Achtel jeden Schritt, FunkRiff synkopiert, Riddim betont die Drei,
        // Sub808 nur Sub, Drone hält den Grundton, None schweigt. Ohne Rezept: Grundton auf den
        // Kick-Schritten. Der Grundton kommt IMMER aus _lofiChordFromDegree (EINE Skalen-Quelle).
        const studio = this._klangStudioPreset();
        const stil = studio && typeof studio.bass === "string" ? studio.bass : null;
        if (stil === "None") return;
        if (stil === "Drone") {
            spiele(now, rootOffset, durSec, false);
            return;
        }
        const kick = this._lofiGroovePattern().kick;
        let plan;
        if (stil === "Walking") {
            plan = [
                { step: 0, semi: chord[0] },
                { step: 2, semi: chord[1] },
                { step: 4, semi: chord[2] },
                { step: 6, semi: chord[3] },
            ];
        } else if (stil === "RootFive") {
            plan = kick.map((step, i) => ({ step, semi: i % 2 === 0 ? chord[0] : chord[2] }));
        } else if (stil === "Achtel") {
            plan = [0, 1, 2, 3, 4, 5, 6, 7].map((step) => ({ step, semi: chord[0], kurz: true }));
        } else if (stil === "FunkRiff") {
            plan = [
                { step: 0, semi: chord[0] },
                { step: 3, semi: chord[0], kurz: true },
                { step: 5, semi: chord[2], kurz: true },
                { step: 7, semi: chord[0] + 12, kurz: true },
            ];
        } else if (stil === "Riddim") {
            plan = [{ step: 4, semi: chord[0], lang: true }];
        } else if (stil === "Sub808") {
            plan = kick.map((step) => ({ step, semi: chord[0], lang: true, subOnly: true }));
        } else {
            plan = kick.map((step) => ({ step, semi: chord[0] })); // Root/byte-alt
        }
        for (const n of plan) {
            const t = now + this._grooveStepTime(n.step, stepDur, swing);
            const dur = stepDur * (n.lang ? 2.2 : n.kurz ? 0.9 : 1.4);
            spiele(t, n.semi, dur, !!n.subOnly);
        }
    }

    // Einen Akkord spielen: je Ton ein Dreieck-Oszillator (weich, pad-artig)
    // durch eine eigene Hüllkurve (langsamer Anschlag + Ausklang) in die
    // Lofi-Schicht. Die Oszillatoren stoppen selbst nach dem Akkord.
    // DER STURM (affekt.K5 Staffel 2, `_musikSchicht`): unter dem Akkord ein Streicher-Tremolo — Sägezähne auf Grundton und
    // Quinte eine Oktave tiefer, tremoloProSchlag Pulse je Schlag, im Pegel des Winds.
    _lofiPlayChord(offsets, t0, dauerSec) {
        const s = this.state.symphony;
        if (!s.enabled || !s.ctx || !s.lofi) return;
        const ctx = s.ctx;
        const now = t0 != null ? t0 : ctx.currentTime;
        const durSec = dauerSec > 0 ? dauerSec : this._lofiChordDurationMs() / 1000;
        const emotions = this._lofiWorldField().emotion || this.state.player.emotions;
        const majorLean = (emotions.hope || 0) > 0.6;
        const freqs = this._lofiChordFreqs(offsets, majorLean);
        // Stimmen-Zahl wächst mit der Stimmung: joy + awe > 0.8 oder eine resonante Struktur in der Nähe
        // (computeSpatialTags.resoniert) → jeder Akkord-Ton bekommt eine leise Oktav-Dopplung.
        const bright = (emotions.joy || 0) + (emotions.awe || 0);
        const nearResonant = this._lofiNearResonantArchitecture();
        const voiceMults = bright > 0.8 || nearResonant ? [1, 2] : [1];
        // W4 V4 Sub-Schritt 1 — eine magieleitung-Region trägt einen leisen,
        // leicht verstimmten Oktav-Schimmer (das Welt-Feld färbt das Timbre).
        const shimmer = this._lofiWorldField().magieleitung > 0.6;
        // GENRE-STIMMEN (18.07.) — die HARMONIE-Stimme des Gesetzbuchs
        // (inst.harmony: GrandPiano perkussiv, SynthPad schwebt mit langem
        // Anschlag, Rhodes weich; tilt.harmony mischt). Byte-alt: triangle/1/1.
        const ST = this._lofiInstStimme("harmony");
        const attack = 0.8 * ST.attackMul;
        const release = 1.4;
        const sustainAt = now + Math.max(attack, durSec - release);
        for (const freq of freqs) {
            for (const mult of voiceMults) {
                const peak = (mult === 1 ? 0.25 : 0.1) * ST.gain; // die Oktav-Dopplung leiser
                const osc = ctx.createOscillator();
                osc.type = ST.type;
                osc.frequency.value = freq * mult;
                const env = ctx.createGain();
                env.gain.setValueAtTime(0, now);
                env.gain.linearRampToValueAtTime(peak, now + attack);
                env.gain.setValueAtTime(peak, sustainAt);
                env.gain.linearRampToValueAtTime(0, now + durSec);
                osc.connect(env);
                env.connect(s.lofi.filter);
                osc.start(now);
                osc.stop(now + durSec + 0.1);
            }
            if (shimmer) {
                const osc = ctx.createOscillator();
                osc.type = ST.type;
                osc.frequency.value = freq * 2 * 1.006; // Oktave, leicht verstimmt
                const env = ctx.createGain();
                env.gain.setValueAtTime(0, now);
                env.gain.linearRampToValueAtTime(0.045 * ST.gain, now + attack);
                env.gain.setValueAtTime(0.045 * ST.gain, sustainAt);
                env.gain.linearRampToValueAtTime(0, now + durSec);
                osc.connect(env);
                env.connect(s.lofi.filter);
                osc.start(now);
                osc.stop(now + durSec + 0.1);
            }
        }
        const SS = AnazhRealm._musikGesetz().schicht.sturm;
        const sturm = (s.lofi.schicht || (s.lofi.schicht = this._musikSchicht())).sturm * SS.pegel;
        if (sturm > 0.001) {
            const puls = (SS.tremoloProSchlag * AnazhRealm.LOFI_CHORD_BEATS) / durSec; // Pulse je s
            const lfo = ctx.createOscillator();
            lfo.type = "sine";
            lfo.frequency.value = puls;
            const tiefe = ctx.createGain();
            tiefe.gain.value = 0.5;
            const trem = ctx.createGain(); // 0,5 ± 0,5: der Puls zwischen still und voll
            trem.gain.value = 0.5;
            lfo.connect(tiefe);
            tiefe.connect(trem.gain);
            const hull = ctx.createGain();
            hull.gain.setValueAtTime(0, now);
            hull.gain.linearRampToValueAtTime(sturm, now + attack);
            hull.gain.setValueAtTime(sturm, sustainAt);
            hull.gain.linearRampToValueAtTime(0, now + durSec);
            hull.connect(trem);
            trem.connect(s.lofi.filter);
            lfo.start(now);
            lfo.stop(now + durSec + 0.1);
            // je Ton zwei Sägezähne, ±7 Cent verstimmt: das Ensemble der Streicher (eine Stimme klänge wie ein Synth)
            for (const semi of [offsets[0] - 12, offsets[0] - 5])
                for (const cent of [-7, 7]) {
                    const osc = ctx.createOscillator();
                    osc.type = "sawtooth";
                    osc.frequency.value = AnazhRealm.LOFI_BASE_FREQ * Math.pow(2, semi / 12);
                    osc.detune.value = cent;
                    osc.connect(hull);
                    osc.start(now);
                    osc.stop(now + durSec + 0.1);
                }
        }
    }

    // DIE SCHICHT AUS WETTER UND UHR (affekt.K5 Staffel 2, klang:MUSIK.schicht): je Kanal ein weicher Schritt von ab bis voll —
    // regen aus der Regen-Spalte, sturm aus der Wind-Spalte der Wetter-Zeile (WEATHER_FIELD ← phyto-core WX_GESETZ), nacht aus
    // der EINEN Tag-Achse (`_tagAchse` an der Sonnenhöhe). Gelesen EINMAL je Akkord (`_lofiTick`): die Musik wechselt die Schicht
    // am Akkord-Wechsel, auf das Wort des Wetters (nicht auf die Blende des Himmels — der Akkord ist ihr Übergang).
    // Die Rechnung ist EINE Funktion des Kerns (klang-core `musikSchicht`, huelle11): dieselbe hört das Klang-Studio an seiner Zeile.
    _musikSchicht() {
        const F = AnazhRealm.WEATHER_FIELD;
        const K = globalThis.__klangCore;
        if (!K || typeof K.musikSchicht !== "function") return AnazhRealm._kernPflichtBruch("klang:musikSchicht");
        return K.musikSchicht(
            F[this.state.weather] || F.sunny,
            this._tagAchse(this._sonnenRichtung().y).nacht,
            AnazhRealm._musikGesetz().schicht
        );
    }

    // DER DUCK (affekt.K5 Staffel 2, klang:MUSIK.duck): Schritt (`_playSchrittOneShot`), Ruf (`_tierRuf`) und Gespräch
    // (`grokRender`, der Begleiter der Mitspieler) senken den Duck-Bus der Musik um db binnen angriffSek, halten haltSek — das
    // Gespräch so lange, wie es spricht (`zeichen` × sekProZeichen) — und lösen in freiSek. Überlappen sich zwei, gilt der
    // tiefere Pegel bis zum späteren Ende. Die Welt-Stimmen gehen am Bus vorbei (sie sind der Sidechain).
    _musikDuck(art, zeichen = 0) {
        const s = this.state.symphony;
        const L = s && s.lofi;
        if (!s || !s.enabled || !s.ctx || !L || !L.duck) return false;
        const D = AnazhRealm._musikGesetz().duck;
        const z = D[art];
        if (!z) return AnazhRealm._kernPflichtBruch("klang:MUSIK.duck." + art);
        const now = s.ctx.currentTime;
        const laeuft = L.duckBis > now;
        const ziel = Math.min(laeuft ? L.duckZiel : 1, Math.pow(10, z.db / 20));
        const bis = Math.max(
            laeuft ? L.duckBis : 0,
            now + D.angriffSek + Math.max(z.haltSek, zeichen * (z.sekProZeichen || 0))
        );
        const g = L.duck.gain;
        if (typeof g.cancelAndHoldAtTime === "function") g.cancelAndHoldAtTime(now);
        else {
            g.cancelScheduledValues(now);
            g.setValueAtTime(g.value, now);
        }
        g.linearRampToValueAtTime(ziel, now + D.angriffSek);
        g.setValueAtTime(ziel, bis);
        g.linearRampToValueAtTime(1, bis + D.freiSek);
        [L.duckBis, L.duckZiel] = [bis, ziel];
        return true;
    }

    // Lofi-Scheduler (aus symphonyTick): LOFI_VORLAUF_S vor dem Einsatz des nächsten Akkords (der letzte Einsatz + die
    // Akkord-Dauer) den Akkord der aktuellen Stufe planen, dann die nächste Stufe über _lofiNextDegree wählen. Pad, Melodie,
    // Bass, die zwei Hälften des Grooves und der Raum fallen je in EIN Bild, alle auf denselben Einsatz der Audio-Uhr
    // (klang.K5: in einem Bild trugen sie die Spitze des Klang-Takts, 2,6–3,4 ms auf der Radeon, diag-klang-zensus --takt).
    // → true, wenn das Bild einen Teil der Musik spielte (die Klang-Welt wartet dann, `symphonyTick`).
    _lofiTick() {
        const s = this.state.symphony;
        if (!s.enabled || !s.ctx || !s.lofi) return;
        const L = s.lofi;
        if (L.folge && L.folge.length) return (L.folge.shift()(), true);
        const now = s.ctx.currentTime;
        const V = AnazhRealm.LOFI_VORLAUF_S;
        // der nächste Einsatz = der letzte + SEINE Dauer (gelesen, als er geplant wurde): das Feld am Ohr wird einmal je Akkord
        // gelesen, nie je Bild
        const einsatz = Number.isFinite(L.lastChordAt) ? L.lastChordAt + L.dauerSek : -Infinity;
        if (einsatz - now > V) return;
        const durSec = this._lofiChordDurationMs() / 1000;
        // verspätet (der erste Akkord, ein Hänger): ein voller Vorlauf ab jetzt — die Folge endet vor dem Einsatz
        const t0 = einsatz - now >= V / 2 ? einsatz : now + V;
        const degree = L.degree;
        L.lastChordAt = t0;
        L.dauerSek = durSec;
        L.schicht = this._musikSchicht();
        L.degree = this._lofiNextDegree(degree);
        this._lofiPlayChord(this._lofiChordFromDegree(degree), t0, durSec);
        this._untertitel("musik", "lofi", null, 0);
        const groove = {}; // die Lage des Grooves, die seine erste Hälfte liest
        L.folge = [
            () => this._lofiPlayMelody(degree, durSec, t0),
            () => this._lofiPlayBass(degree, durSec, t0),
            () => this._lofiPlayGroove(durSec, t0, 0, groove),
            () => this._lofiPlayGroove(durSec, t0, 1, groove),
            () => this._lofiRaum(durSec),
        ];
        return true;
    }

    // Der Raum des Akkords und das Welt-Timbre — das letzte Bild seiner Folge (`_lofiTick`).
    _lofiRaum(durSec) {
        const s = this.state.symphony;
        if (!s.enabled || !s.ctx || !s.lofi) return;
        // Raum des Genres: dna.space führt den Wet-Pegel des Delay-Busses (Return = space ·
        // RAUM.hall.returnProSpace); ohne Studio-Rezept bleibt der Bus stumm. Das Echo synct aufs
        // Genre-Tempo (RAUM.echo: punktierte Achtel, geklemmt); je Kanal führt DELAY_SENDS den Send.
        if (s.lofi.raumWet) {
            const st = this._klangStudioPreset();
            const space = st && st.dna && Number.isFinite(st.dna.space) ? st.dna.space : 0;
            // Kein Literal-Fallback: kalter/alter Kern ohne RAUM ist ein Bruch, der schreit
            // (_kernPflichtBruch, das _fahrGesetz-Muster).
            const RH = AnazhRealm.Gesetz("klang:RAUM.hall", null);
            const proSpace =
                RH && Number.isFinite(RH.returnProSpace)
                    ? RH.returnProSpace
                    : AnazhRealm._kernPflichtBruch("klang:RAUM.hall.returnProSpace");
            s.lofi.raumWet.gain.value = Math.max(0, Math.min(0.5, space * proSpace));
            const RE = AnazhRealm.Gesetz("klang:RAUM.echo", null);
            if (!RE || !Number.isFinite(RE.beatFrac) || !Number.isFinite(RE.minSec) || !Number.isFinite(RE.maxSec))
                AnazhRealm._kernPflichtBruch("klang:RAUM.echo");
            if (s.lofi.raumDelay) {
                const bpm =
                    st && Number.isFinite(st.bpm) && st.bpm > 0
                        ? st.bpm
                        : this._klangGenreAusKern(AnazhRealm.KLANG_HOST_RECIPE).bpm;
                const beatSec = 60 / bpm;
                s.lofi.raumDelay.delayTime.value = Math.max(RE.minSec, Math.min(RE.maxSec, beatSec * RE.beatFrac));
            }
            const ds = this._klangRaumSends();
            if (ds && s.lofi.raumSendPad) {
                s.lofi.raumSendPad.gain.value = Number.isFinite(ds.harmony) ? ds.harmony : 0;
                s.lofi.raumSendMelody.gain.value = Number.isFinite(ds.lead) ? ds.lead : 0;
                s.lofi.raumSendGroove.gain.value = Number.isFinite(ds.drums) ? ds.drums : 0;
            }
        }
        // W4 V4 — die Musik hört die Welt: das Welt-Affinitäts-Feld am
        // Spieler färbt die Klangfarbe der nächsten Akkord-Dauer.
        this._lofiApplyWorldTimbre(durSec);
    }

    // Welt-Affinitäts-Feld (worldFieldAt) am Spieler: lebendig/dichte/glut/magieleitung färben das
    // Timbre, nicht die Noten. Ohne playerMesh/worldFieldAt → neutrales Feld (0.5).
    // DIE STIMMUNG AM OHR (affekt.K5): `emotion` ist die emotion-Achse DESSELBEN Felds — `auraAt` mischt die globale Stimmung
    // und den Abdruck des Orts (`_emotionOverlayAt`); Akkord, Stufe, Melodie, Groove und Tempo lesen sie hier (ein Feld ohne
    // die Achse, der Stub einer Probe, liest die globale). Bis dahin lasen sie `state.player.emotions` am Feld vorbei: der
    // Abdruck einer Tat am Ort blieb stumm.
    _lofiWorldField() {
        const stimmung = (this.state.player && this.state.player.emotions) || {};
        const neutral = { lebendig: 0.5, dichte: 0.5, glut: 0.5, magieleitung: 0.5, emotion: stimmung };
        const pm = this.state.playerMesh;
        if (!pm || !pm.position || typeof this.auraAt !== "function") return neutral;
        const f = this.auraAt(pm.position.x, pm.position.z); // §5 (V17.25): via auraAt (living Lese-API)
        if (!f) return neutral;
        const c = (v) => Math.max(0, Math.min(1, v || 0));
        return {
            lebendig: c(f.lebendig),
            dichte: c(f.dichte),
            glut: c(f.glut),
            magieleitung: c(f.magieleitung),
            emotion: f.emotion || stimmung,
        };
    }

    // Welt-Feld moduliert die Klangfarbe: lebendig öffnet den Pad-Tiefpass, dichte hebt den
    // Bass-Anteil. Sanfte Rampe über die Akkord-Dauer.
    _lofiApplyWorldTimbre(durSec) {
        const s = this.state.symphony;
        if (!s || !s.enabled || !s.ctx || !s.lofi) return;
        const field = this._lofiWorldField();
        const now = s.ctx.currentTime;
        const ramp = Math.max(0.5, Math.min(8, durSec || 4));
        // lebendig 0..1 → Pad-Tiefpass 750..1050 Hz (karg .. üppig-warm).
        if (s.lofi.filter && s.lofi.filter.frequency) {
            const cutoff = 750 + field.lebendig * 300;
            try {
                s.lofi.filter.frequency.cancelScheduledValues(now);
                s.lofi.filter.frequency.setValueAtTime(s.lofi.filter.frequency.value, now);
                s.lofi.filter.frequency.linearRampToValueAtTime(cutoff, now + ramp);
            } catch (e) {
                void e;
            }
        }
        // dichte 0..1 → Bass-Gain 0.40..0.56 (leicht .. schwer).
        if (s.lofi.bassGain && s.lofi.bassGain.gain) {
            const bg = 0.4 + field.dichte * 0.16;
            try {
                s.lofi.bassGain.gain.cancelScheduledValues(now);
                s.lofi.bassGain.gain.setValueAtTime(s.lofi.bassGain.gain.value, now);
                s.lofi.bassGain.gain.linearRampToValueAtTime(bg, now + ramp);
            } catch (e) {
                void e;
            }
        }
    }

    // Steht der Spieler nahe einer Struktur mit computeSpatialTags.resoniert ≥ resonance_strong?
    // Dann verdichtet sich der Pad (das Bauwerk „singt mit").
    _lofiNearResonantArchitecture() {
        const pm = this.state.playerMesh;
        const archs = this.state.architectures;
        if (!pm || !pm.position || !Array.isArray(archs) || !archs.length) return false;
        if (typeof this.computeSpatialTags !== "function") return false;
        const T = AnazhRealm.WORLD_EFFECT_THRESHOLDS;
        const strong = T.resonance_strong;
        const RADIUS2 = 24 * 24;
        // die Plätze um den Spieler (`_blockerUmPlatz`, in der Ordnung des Bestands) — vorher jeder Eintrag je Akkord
        const nahe = this._lofiNahe || (this._lofiNahe = []);
        nahe.length = 0;
        this._blockerUmPlatz(pm.position.x, pm.position.z, 24 + 1e-6, nahe);
        for (const e of nahe) {
            if (!e || !e.position) continue;
            const dx = e.position.x - pm.position.x;
            const dz = e.position.z - pm.position.z;
            if (dx * dx + dz * dz > RADIUS2) continue;
            const bp = this.state.blueprints && this.state.blueprints[e.type];
            if (!bp) continue;
            const tags = this.computeSpatialTags(bp);
            if (tags && (tags.resoniert || 0) >= strong) return true;
        }
        return false;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_klang]);

// ===== ATLAS · Klang — Außen-Konstanten =====
// Der EINE Leser des Schritt-Gesetzs: der Schritt aus dem Stoff im klang-Gesetzbuch (SCHRITT: Pegel und Lastübernahme,
// `schrittKlang` die Stimme aus Härte, Dämpfung und Körnung der Zeile); die Bewegungs-Schwelle wohnt getrennt im
// koerper-Gesetzbuch. Fail-closed; Memo nur im Erfolgs-Fall.
AnazhRealm._schrittGesetz = function () {
    if (AnazhRealm._schrittGesetzMemo) return AnazhRealm._schrittGesetzMemo;
    const S = AnazhRealm.Gesetz("klang:SCHRITT", null);
    const stimme = AnazhRealm.Gesetz("klang:schrittKlang", null);
    if (S && S.gain > 0 && S.ladeAnteil > 0 && typeof stimme === "function") {
        AnazhRealm._schrittGesetzMemo = { gain: S.gain, ladeAnteil: S.ladeAnteil, schrittKlang: stimme };
        return AnazhRealm._schrittGesetzMemo;
    }
    return AnazhRealm._kernPflichtBruch("klang:SCHRITT");
};
// Der EINE Umwelt-Klang-Leser (Welle 5 Klang): das Klang-Gesetz der Welt (UMWELT: Stimmen · Ohr · Tier · Orte) und
// die reinen Funktionen des Gesetzbuchs (Mischung · Graph · Tier-Ruf). Fail-closed: ein alter Kern ist ein Bruch,
// nie eine stille Ersatz-Welt. Memo nur im Erfolgs-Fall.
AnazhRealm._umweltGesetz = function () {
    if (AnazhRealm._umweltGesetzMemo) return AnazhRealm._umweltGesetzMemo;
    const U = AnazhRealm.Gesetz("klang:UMWELT", null);
    const kern = AnazhRealm.Gesetz("klang:umweltGraph", null) ? globalThis.__klangCore : null;
    if (
        U &&
        U.stimmen &&
        U.ohr &&
        U.tier &&
        Number.isFinite(U.masterBasis) &&
        Number.isFinite(U.hoerschwelleDb) &&
        Array.isArray(U.ohr.radien) &&
        U.spitze &&
        Number.isFinite(U.spitze.linearBisDb) &&
        Number.isFinite(U.spitze.deckeDb) &&
        kern &&
        kern.umweltMischung &&
        kern.umweltGraph &&
        kern.umweltSpitze &&
        kern.umweltPaket &&
        kern.tierRufPuffer &&
        kern.rufPuffer &&
        kern.rufSpielen &&
        kern.rufPegel &&
        kern.stimmLeib &&
        kern.donnerPuffer &&
        kern.blitzAnteil &&
        kern.DONNER &&
        kern.tierRufPegel &&
        kern.substanzKlang &&
        kern.trefferPaar &&
        kern.SUBSTANZ &&
        kern.fahrtStimme &&
        kern.fahrtMotorLaden &&
        kern.fahrtMischung &&
        kern.fahrtAmOhr &&
        kern.fahrtImOhr &&
        kern.FAHRT &&
        kern.MENGE &&
        kern.mengeRedet &&
        kern.mengeDbA &&
        kern.mengeLaerm &&
        kern.mengeLombard &&
        kern.mengeAnstrengung &&
        kern.mengeSilben &&
        kern.mengeSek &&
        kern.stimmRede &&
        kern.mengeDauer
    ) {
        AnazhRealm._umweltGesetzMemo = { UMWELT: U, kern };
        return AnazhRealm._umweltGesetzMemo;
    }
    return AnazhRealm._kernPflichtBruch("klang:UMWELT");
};
// Der EINE Musik-Leser (affekt.K5 Staffel 2): das Gesetz der Musik am Ohr (klang:MUSIK — Tempo aus der Erregung, die Schicht
// aus Wetter und Uhr, das Gedächtnis der Phrasen, der Duck-Bus). Fail-closed: ein alter Kern ist ein Bruch, nie eine stille
// Ersatz-Musik. Memo nur im Erfolgs-Fall.
AnazhRealm._musikGesetz = function () {
    if (AnazhRealm._musikGesetzMemo) return AnazhRealm._musikGesetzMemo;
    const M = AnazhRealm.Gesetz("klang:MUSIK", null);
    const zahlen = (o, ks) => o && ks.every((k) => Number.isFinite(o[k]));
    if (
        M &&
        zahlen(M.tempo, ["oktavProErregung", "min", "max"]) &&
        M.schicht &&
        zahlen(M.schicht.regen, ["ab", "voll", "hihatPegel"]) &&
        zahlen(M.schicht.sturm, ["ab", "voll", "pegel", "tremoloProSchlag"]) &&
        zahlen(M.schicht.nacht, ["ab", "voll", "kickPegel"]) &&
        zahlen(M.phrase, ["sperrSek", "versuche"]) &&
        zahlen(M.duck, ["angriffSek", "freiSek"]) &&
        ["schritt", "ruf", "gespraech"].every((a) => zahlen(M.duck[a], ["db", "haltSek"]))
    ) {
        AnazhRealm._musikGesetzMemo = M;
        return M;
    }
    return AnazhRealm._kernPflichtBruch("klang:MUSIK");
};
// DER VERKEHR IM OHR (`_fahrtVerkehr`): so viele Wagen der Städte klingen zugleich, die nächsten in Fahrt
AnazhRealm.FAHRT_VERKEHR_K = 4;
// je Wagen die Frage nach den Häusern zwischen ihm und dem Ohr alle n Bilder (`_fahrtSperre`)
AnazhRealm.FAHRT_SPERRE_TAKT = 4;
// Lofi-Pad-Schicht: Wurzel 110 Hz = A2; die Akkordfolge wächst aus
// Tonleiter + funktionaler Markov-Kette, ein Akkord je 4 Schläge. Web-Audio nativ, kein Asset.
AnazhRealm.LOFI_BASE_FREQ = 110; // A2
// Die Skala wohnt im klang-Gesetzbuch (SCALES + scaleFor; _lofiActiveScale liest fail-closed via
// _klangGenreAusKern).
// Funktionale Harmonie-Markov-Kette: je Stufe (0=i … 6=VII) eine Liste [nächste Stufe, Gewicht] —
// Tonika → Subdominante → Dominante → Tonika; seed-getrieben, nie exakt wiederholt, zielgerichtet.
AnazhRealm.LOFI_HARMONY = Object.freeze([
    Object.freeze([
        [3, 3],
        [5, 3],
        [1, 2],
        [4, 1],
        [2, 1],
    ]), // 0 i   → iv/VI/ii°
    Object.freeze([
        [4, 4],
        [6, 3],
        [0, 1],
    ]), // 1 ii° → v/VII
    Object.freeze([
        [5, 3],
        [3, 3],
        [1, 2],
        [0, 1],
    ]), // 2 III → VI/iv
    Object.freeze([
        [4, 3],
        [6, 3],
        [0, 2],
        [1, 1],
    ]), // 3 iv  → v/VII/i
    Object.freeze([
        [0, 5],
        [5, 2],
        [2, 1],
    ]), // 4 v   → i (Auflösung)
    Object.freeze([
        [3, 3],
        [1, 3],
        [4, 2],
        [2, 1],
    ]), // 5 VI  → iv/ii°
    Object.freeze([
        [0, 4],
        [2, 3],
        [5, 1],
    ]), // 6 VII → i/III
]);
// W4 V3 — helle (Dur-Qualität) + dunkle Stufen für die Emotion-Bias der
// Harmonie-Wahl: joy/hope ziehen zu hell, sorrow zu dunkel.
AnazhRealm.LOFI_BRIGHT_DEGREES = Object.freeze([2, 5]); // III, VI
AnazhRealm.LOFI_DARK_DEGREES = Object.freeze([0, 1, 3]); // i, ii°, iv
// Das Tempo wohnt im klang-Gesetzbuch (GENRES; Leser fail-closed via
// _klangGenreAusKern(KLANG_HOST_RECIPE)). KLANG_HOST_RECIPE = das Genre-Rezept des Host-Lofi-Pads
// (`_klangStudioPreset` liest f.recipes[..].fx.klang live).
AnazhRealm.KLANG_HOST_RECIPE = "lofi";
AnazhRealm.LOFI_CHORD_BEATS = 4; // ein Akkord je 4 Schläge
AnazhRealm.LOFI_VORLAUF_S = 0.3; // so weit vor seinem Einsatz plant `_lofiTick` den Akkord: seine Stimmen fallen je in ein Bild
// Das Trommel-Muster wohnt im klang-Gesetzbuch (RHYTHMUS_MUSTER, Leser _lofiGroovePattern), der
// Swing in fx.klang.dna.swing je Genre (Leser _grooveSwing) — beide fail-closed.
AnazhRealm.MOUNT_SPEED_FACTOR = 0.7; // Compounds fahren etwas langsamer als zu Fuß
// ═══ SCHRITT-KLANG — der Schritt aus dem Stoff (gate:schritt-klang, klang.K4) ═══
// Asset-freie Synthese: der Stoff unter dem Fuß klingt nach seinem Gesetz im klang-Gesetzbuch (SCHRITT, `schrittKlang`) —
// Härte, Dämpfung und Körnung derselben Zeile der Stoff-Tafel (`_stoff`), die Lastübernahme aus dem Gang; gain bewusst
// dezent unter dem Kampf-One-Shot. Die Bewegungs-Schwelle wohnt in bewegung.schritt.klangTempoMin; Tick-Deckel und
// Landungs-Wichtung sind Wirts-Mischpult.
AnazhRealm.SCHRITT_KLANG = Object.freeze({
    get tempoMin() {
        // m/s — darunter (Mikro-Rutsch im Stand) feuert kein Schritt
        return AnazhRealm._bewegungsBlock("schritt", ["taktCompound", "klangTempoMin"]).klangTempoMin;
    },
    maxProTick: 2, // Frame-Hänger feuern keinen Burst-Schwall (max 2 Füße/Frame)
    gainDeckel: 0.12, // absolute Decke jedes Bursts (unter dem Kampf-Treffer)
    landVollMs: 16, // m/s Aufprall (ein Sturz aus ≈ 13 m): hier erreicht die Landung die Decke, darunter steigt sie linear
    landDauerFaktor: 2.0, // die Landung klingt länger nach
    landFreqFaktor: 0.7, // und tiefer — Masse im Aufprall
});
