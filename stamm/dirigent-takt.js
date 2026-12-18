class AnazhRealm_dirigent_takt {
    // ===== ATLAS · Dirigent/takt — die Spielschleife · Frame-Planer · Fixed-Step · Replay =====
    startEternalLoop() {
        // ### Spiel-Loop ###
        this._loopZeit = performance.now();
        // Loop-Funktion exponieren, damit Tests (playtest.cjs) einen Frame SYNCHRON treiben können statt
        // auf das headless gedrosselte rAF zu warten; der Loop selbst läuft weiter über setAnimationLoop.
        // DER TAKT IST DER ORT DES PSO-VORBAUS (`_psoVorbau`): nur was ein Takt zeichnet, darf unter dem Ladeschirm auf seine
        // Pipeline warten — der nächste Takt zeichnet es neu. Ein Leser außerhalb des Takts (eine Probe, `_himmelFrisch`, eine
        // Aufnahme) zeichnet einmal und liest; ihm verschluckte der Vorbau den Draw still (w16-lade-atem an d3708675: das
        // Wasser-Bild 0 Pixel, S0 ohne Lesung der Umgebung, die Frost-Wand 0,00 % der Blöcke).
        // DER LEIB IST EINE METHODE (A136, `_loopLeib`): die Closure hält nur Rahmen und Uhr des Takts und ruft den Leib am
        // Prototyp — ein heißer Tausch dieses Buchs erreicht ihn im nächsten Takt (bis hier lebte der Leib als Abschluss seit
        // dem Boot, ein Tausch war grün und änderte nichts: fund 6ac30cac33).
        const takt = (time) => {
            const vor = this._imTakt;
            this._imTakt = true;
            try {
                return this._loopLeib(time);
            } finally {
                this._imTakt = vor;
                this._ladeBildTakt = false; // der Bild-Takt endet mit dem Takt (`_ladeFrist`)
                this._bauFristTakt = null; // … und mit ihm seine Frist (`_fristStellen`)
                this._uhrEnde(); // der letzte Teil des Takts schließt (die Buch-Uhr)
            }
        };
        this._gameLoopTick = takt;
        this._takt = takt; // er bleibt der Seite: der Welt-Wechsel am Ort legt ihn neu aus (`_weltAbschied`)
        this.state.renderer.setAnimationLoop(takt);
    }

    // DER LEIB DES TAKTS (`startEternalLoop` ruft ihn je Bild): die Uhr des letzten Takts trägt `_loopZeit`
    _loopLeib(time) {
        const lastTime = this._loopZeit;
        // DER KOPF DES TAKTS (w28-takt-frist, Leiter same.preis.takt): die EINE Frist der Bau-Arbeit zählt ab hier (`_fristStellen`,
        // unten, sobald die Phase des Takts steht) — was der Takt vor seinem ersten Bauer rechnet, zählt mit
        const kopf = performance.now();
        // NaN-WAND am Loop-Eingang: ein argloser Aufruf (`_gameLoopTick()`, jeder Test-Warmup) liefert time
        // undefined → NaN in delta/frameMs vergiftet die frameMs-EWMA für immer (der Regler säße still im
        // Totband). Bewacht von `gate:regler-sim`.
        // DIE UHR LÄUFT NACH DEM BILD AM FREIEN PLATZ NIE ZURÜCK (stand-ruht, `_gpuLeineNachholen`): jener Takt stempelt die Wanduhr
        // des Augenblicks; der rAF danach trägt den Beginn SEINES Bilds, der davor liegen kann — er ist dann ein zeitloser Takt
        const t0 = Number.isFinite(time) ? time : performance.now();
        // DIE UHR DES TAKTS IST ENDLICH (A140, ECMA-262 §21.3.2.24/25: Math.max/min mit NaN ist NaN — eine Uhr undefined trug
        // delta NaN in spielZeit, `_uhrSpielZeit`, worldMeta.tag und `_kamZiel.y`, die OMEN :4851 warf 17 641-mal und lud dreimal
        // neu): hält die Uhr des letzten Takts keine endliche Zahl (ein Tausch, der den Takt neu band, ein Boot, der ihn nie
        // stellte), ist DIESER Takt zeitlos (delta 0) und stellt sie; der Täter steht beim Namen im Buch der Brüche (`__werkAkt`)
        const uhrFehlt = !Number.isFinite(lastTime);
        if (uhrFehlt)
            this._bruchMelden(
                `TAKT: die Uhr des letzten Takts ist nicht endlich (_loopZeit ${lastTime}) — zeitloser Takt, delta 0`
            );
        const t = !uhrFehlt && t0 < lastTime && lastTime === this._taktNachT ? lastTime : t0;
        // DIE BUCH-UHR am Kopf (`_uhrKopf`): die Lücke seit dem Ende des letzten Takts bekommt ihre Namen, bevor der Takt rechnet
        this._uhrKopf(t0, kopf);
        // DIE WANDUHR UND DER SPIEL-TAKT (K21, Lehre 13): EINE Obergrenze des Takts, HIER an der Wurzel. Eine Pause
        // (versteckter Tab, Debugger, Lade-Stau) ist eine Pause — die Welt läuft danach mit höchstens EINEM Schritt
        // von `TAKT_DECKEL_S` weiter (vorher trug der ungedeckelte Takt jedes laufende Tier um Tempo × Pause: 73 m bis
        // 5 km, `gate:move-under-load` (d)). `delta` (der Spiel-Takt) liest jede Bewegung: Fix-Schritt, Tiere, Ritt,
        // Rauch, Wetter-Zug. Die Wanduhr lesen nur, die sie benannt brauchen: `wandDelta` das Mess-Instrument
        // (Perf-Sinn, HUD, Flugschreiber — der Frame dauerte so lange), das Foundry-Laden und die Pflanz-Schlange (die
        // Welt lädt mit der Wanduhr, `_pflanzKappe`); `wandZeit` als Stempel der Anzeige, des Pads, des Speichers und des Netzes.
        // DIE WELT ENTSCHEIDET NACH IHRER EIGENEN UHR (w28-welt-uhr): jedes Glied, das Welt-Zustand trägt oder zeichnet, liest die
        // Spiel-Zeit (`spielZeit`, unten) — nie den rAF-Stempel; die Liste der Wanduhr-Leser mit Grund ist die Tafel
        // spec/uhr/geraetezeit.json, ihre Wand gate:wetter-wache (W).
        const wandDelta = uhrFehlt ? 0.001 : Math.max(0.001, (t - lastTime) / 1000);
        // DER ZEITLOSE TAKT (w28-funktion-welt-2): ein Takt am Stempel des letzten — es verging keine Zeit — baut die Welt
        // (Strom, Foundry, Stufen, Fege-Takte) und lebt nicht: Spiel-Takt 0, und er ruht wie ein Lade-Takt (`ruht`, unten).
        // Bis hier trug ihn der Boden der Wanduhr (`wandDelta` ≥ 1 ms) als 1 ms Leben: N Rufe am selben Stempel bewegten Tiere,
        // Bewohner, Licht und Schwarm um N ms — die Welt hing daran, WIE OFT einer fragte, nicht an ihrer Uhr (A gegen A,
        // zwei Abdrücke zugleich an 88b3f266: 515 gegen 206 Takte des Einschwingens, 44 Dinge anders). rAF stempelt nie zweimal.
        const zeitlos = uhrFehlt || t === lastTime;
        const delta = zeitlos ? 0 : Math.min(wandDelta, AnazhRealm.TAKT_DECKEL_S);
        this._loopZeit = t;
        const wandZeit = t / 1000;
        // DER WELT-WECHSEL AM ORT (`_weltWechsel`): die alte Welt geht, die neue kommt an — bis sie steht, taktet keine
        if (this._weltTausch) return;

        // W12 — ist ein Portal offen, friert die Heimat-Welt ein: der
        // Loop kehrt VOR Physik/Ticks/Render um. lastTime wurde gerade
        // gesetzt und bleibt frisch → kein Delta-Sprung beim Verlassen.
        // DIE EINGABE je Bild (leib.K5): das Gamepad in die Verb-Tafel, der Blick in die Kamera-Kugel — auch bei offenem Portal,
        // dessen Zurück-Knopf es verlässt (`_eingabeTakt`)
        if (this._spur) this._spurTakt(false); // die fällige Spur zuerst (spielgang.K1): sie IST die Eingabe dieses Takts
        this._eingabeTakt(delta);
        this._perfSenseLap("_eingabeTakt");
        // die gefrorene Heimat backt nur, was das Labor im Tor erfragt (`_tickKarteAbzug`, pipeline.K2): ihr Takt treibt den
        // Bäcker; ein Bruch geht an die Fehler-Grenze des Loops, die Frist des Abzugs nennt ihn dem Labor
        if (this._portalOverlay) {
            try {
                this._tickKarteAbzug();
                this._perfSenseLap("_tickKarteAbzug");
            } catch (err) {
                this._loopErrorBoundary(err);
            }
            return;
        }
        this._kalenderZeit(); // der Regler der Tag-Länge gilt ab der Grenze des Takts (der Versatz legt sich vor dem Schritt)
        this._perfSenseLap("_kalenderZeit");
        // DIE WELT-UHR: nur Takte der Heimat-Welt zählen (das Portal friert sie ein). Die EINE Tür der Zeit (A174): fährt eine
        // Fahrt, ist `spielZeit` die betrachtete Zeit aus ihrem Tag, das Jetzt (`_weltJetzt`) läuft derweil weiter
        if (this._fahrt) this.state.spielZeit = this._fahrtUhr(delta);
        else this.state.spielZeit += delta;
        // der Nerv der Welt-Uhr (A140): ihre drei Schreiber (dieser Takt, `_weltUhrNimm`, `_weltUhrNeu`) nehmen nur Endliches —
        // steht sie dennoch nicht endlich, schrieb ein Vierter an ihnen vorbei: still bis zum Bruch, O(1)
        if (!Number.isFinite(this.state.spielZeit))
            this._bruchMelden(
                `WELT-UHR: spielZeit ${this.state.spielZeit} nach delta ${delta} — ein Schreiber an den drei vorbei`
            );
        this.state.weltTakt++; // … und ihre Takte (der Eintritt einer Karte, `aEin`)
        const spielZeit = this.state.spielZeit; // die Uhr jedes Glieds dieses Takts, das Welt trägt oder zeichnet
        // DIE BILD-UHR (A9, Gesetz #0): die EINE Shader-Zeit der Welt in Sekunden, hier EINMAL je Takt geschrieben — Himmel,
        // Wasser, Wind und Böe, Tor, Regen, Flackern, Chaos-Flimmern und die TSL-`time` (`_loopRender`) lesen nur sie. Sie IST
        // die Spiel-Zeit dieses Takts (w28-welt-uhr; die Bühne hält sie, `uhrHalten`): bis hier der rAF-Stempel, die Gerätezeit
        // seit dem Laden der Seite — zwei Starts derselben Welt zur selben Spiel-Zeit wehten, wogten und flackerten verschieden
        this._bildZeit = spielZeit;
        // DIE WOLKEN-UHR (w28-wolke-zeit): die Lage der Wolken ist eine Funktion der Welt — Spiel-Zeit (die Uhr von Sonne und
        // Wetter, mit dem Stand geladen und vom Mitspieler übernommen, `_weltUhrNimm`) plus die Saat der Welt. Bis hier las die
        // Kuppel die Bild-Uhr, die Gerätezeit seit dem Laden der Seite: zwei Spieler derselben Welt sahen verschiedene Wolken,
        // und je nach Ladedauer lagen sie anders. Die Bühne hält sie wie die Bild-Uhr (`uhrHalten`).
        this._wolkenZeit = spielZeit + this._wolkenSaat();
        // DER STEMPEL DES TAKTS an der Wanduhr (Messung: die Linse, die den Takt von Hand fortsetzt) — kein Glied der Welt liest ihn
        this._taktZeit = wandZeit;

        // Error-Boundary des ewigen Loops: ein einziger Throw in einem Frame-Schritt bräche den
        // setAnimationLoop-Callback → die Welt erstarrt. Frame-Fehler werden abgefangen und gedrosselt mit
        // Stack geloggt, die Welt läuft weiter (der Headless-Pump fängt selbst ab — sieht den Freeze nie).
        try {
            // DIE PHASE DES TAKTS (B3, Lehre 13) — EINE Frage am Anfang: zeichnet dieser Takt (`bild`, die GPU-Leine und
            // unter dem Ladeschirm das fällige Lade-Bild, `_ladeBildFaellig`)? Ein Takt, der zeichnet, trägt das ganze
            // Spiel — auch das Lade-Bild: was das Bild zeigt (Licht, Bündel-Sicht, Haltung, Rauch, Membranen) und was
            // zum ersten Mal Stoffe baut oder speichert, läuft vor ihm, unter dem Ladeschirm, nie im ersten gespielten
            // Takt (Prüfung B3-1: Rauch im ersten Bild 0 statt 24 Teilchen, eine Aufgabe von 189–210 ms nach dem Bild).
            // Ein Lade-Takt OHNE Bild (`ruht`) trägt nur, was das erste Weltbild füttert — Foundry und Einhängen, den
            // Leib, Strom und Takt-Planer, den Genesis-Ort, Körper und Kamera, den Bau-Gang — und das Netz, das dem
            // Mitspieler gehört (K60). Radeon kalt am Kopf 210fe8a7 rief jeder der 224–256 Takte unter dem Ladeschirm jedes
            // Spiel-Glied (515–1 007 ms); mit der Phase ruft es jedes Lade-Bild (24 von 210 Takten, 281 ms), das Netz
            // jeder Takt.
            const bild = this._gpuLeineFrei();
            this._fristStellen(kopf, bild); // die EINE Frist dieses Takts, ab seinem Kopf
            this._perfSenseLap("_fristStellen");
            // DAS BILD ZÄHLT SICH SELBST (w28-bild-ganz): wer in DIESEM Bild zeichnen will und nicht zeichnet, trägt sich ab
            // hier neu ein (`_erstWartet` (3)) — das erste Weltbild liest die Liste nach dem Render (`_bildWartet`)
            if (bild) this._erstZeichnungStand().bildWartet.clear();
            const ruht = zeitlos || (!bild && this._ladeTakt());
            // DER BILD-TAKT UNTER DEM LADESCHIRM teilt die EINE Frist der Aufgabe mit der Zeichnung (`_ladeFrist`)
            this._ladeBildTakt = bild && this._ladeTakt();
            // DER ZWISCHEN-TAKT (profiband.K2, Gebot 7): ein gespielter Takt OHNE Bild (die Leine ist gespannt) rechnet, was
            // nicht warten darf — Eingabe, Netz, Gesetz und Plan der Welt, Sim, Strom —, nie, was nur das Bild zeigt: das Leben
            // (Tiere, Bewohner, Verkehr, Vögel, Fische, Bestäuber), die Haltung des Leibs, die Kamera, das Licht des Tags und die
            // Sicht (die Anzeige ist DOM, gedrosselt, und geht weiter). Die Spiel-Zeit, die er dafür nicht rechnete, rechnet der nächste Takt mit Bild (`deltaBild`: die
            // Zeit seit dem letzten Bild, höchstens EIN Deckel `TAKT_DECKEL_S` — wie eine Pause); Haltung, Kamera und Licht lesen
            // ihre eigene Uhr. Die Kosten folgen dem Bild, nie dem rAF: GTX an 8ef49bef, Stand-Zellen, 2–16 Takte zu 8,33 ms je Bild
            // trugen je Takt das ganze Spiel (Wiese Ego headless 3,7 ms je Takt ohne Bild). Der Null-Renderer zeichnet jeden Takt.
            // DER RUHENDE LOOP KENNT IHN NICHT (`_loopRuht`: wer dann tickt, ruft `_gameLoopTick` selbst — Linse, Werkbank, Bühne):
            // sein Takt ist eine Frage, die Antwort die ganze Welt dieses Takts; die Leine hält nur sein Bild. Sonst hinge, was eine
            // Sonde misst, an der Wanduhr der GPU — unter swiftshader gab die Leine im Gang der Kamera-Leib-Linse (20 Takte je
            // Atem) ein bis zwei Bilder frei, die Kamera stand in 952 von 1 092 Takten still (Ruck 0), der Arm ohne Flügel-Leib
            // blieb ungenannt (K4).
            const zwischen = !bild && !ruht && !this._loopRuht();
            let deltaBild = delta;
            if (zwischen) this._bildSchuld = Math.min(AnazhRealm.TAKT_DECKEL_S, (this._bildSchuld || 0) + delta);
            else if (this._bildSchuld) {
                deltaBild = Math.min(AnazhRealm.TAKT_DECKEL_S, delta + this._bildSchuld);
                this._bildSchuld = 0;
            }
            // DER SCHIRM einmal je Takt (die EINE Quelle jeder Schirm-Größe, `_schirm`) — und mit ihm die Schwellen der Stufen
            // (das Gesetz des Wechsels, `_stufenSchirm`: sie folgen dem Schirm, nie der Bildrate).
            this._schirmMessen();
            this._perfSenseLap("_schirmMessen");
            this._stufenSchirm();
            this._perfSenseLap("_stufenSchirm");
            // Foundry so FRÜH wie möglich anwerfen: das Studio-iframe lädt ~1–2 s, und `_ensureAssetFoundry`
            // entstünde sonst erst lazy beim ersten Foundry-Baum (`_foundryRewarmColdTrees` liest `_foundry`,
            // erzeugt es nicht). Billig (nur iframe); das Gate (foundry-aus → null, headless-Null → No-op)
            // prüft `_ensureAssetFoundry` selbst.
            if (!this._foundry) this._ensureAssetFoundry(); // ihr Boot-Fehler bricht in ihr selbst laut (K22)
            this._perfSenseLap("_ensureAssetFoundry");

            if (!ruht) {
                // ### Nexus-Update ### (V9.44-f → _loopNexusUpdate)
                this._loopNexusUpdate();
                this._perfSenseLap("_loopNexusUpdate");

                // ### Grok-Stimme (Ring 1) ###
                this.grokTick(wandZeit);
                this._perfSenseLap("grokTick");

                // ### Nexus-DSL Scheduler (Ring 2) ###
                this.dslTick(spielZeit);
                this._perfSenseLap("dslTick");

                // ### Welt-Regeln ###
                // Stehende Bedingung→Effekt-Regeln prüfen + feuern (gebudgetet); nach dslTick, damit eine soeben
                // geplante Geste vor den Regeln läuft. DIE GESETZE LAUFEN AN DER WELT-UHR (feld.K2#2): Takt, Leben und
                // Erneuerung jedes Gesetzes (Nexus, Gemüt, Spieler) zählen `spielZeit` — die Uhr, die jeder Mitspieler trägt
                // (`_weltUhrNimm`) und die der Wurf schon las (`_worldRuleSeed`); bis feld.K2#2 die Takt-Uhr der Seite.
                this._tickWorldRules(this.state.spielZeit);
                this._perfSenseLap("_tickWorldRules");

                // ### Player-Emotionen (Ring 3) ###
                this.updatePlayerEmotions(spielZeit);
                this._perfSenseLap("updatePlayerEmotions");

                // ### Player-Boosts (Welle 6.D Etappe 2) ###
                // 1×/s self-throttled — Emotion-Trigger, Resonance-Trigger, Ablauf.
                this.tickPlayerBoosts(spielZeit);
                this._perfSenseLap("tickPlayerBoosts");

                // ### Kreatur-Boosts (Welle 6.H Phase 2F.3) ###
                // 1×/s per-creature self-throttled — säubert abgelaufene Konsumable-Boosts.
                this.tickCreatureBoosts(spielZeit);
                this._perfSenseLap("tickCreatureBoosts");

                // ### Vitals-Tick (Wunde·Stamina·Mana — ALTLASTEN-NULL) ###
                // HP-Regen während aktiver Wandlung + Ablauf-Detection.
                this.tickPlayerVitals(spielZeit);
                this._perfSenseLap("tickPlayerVitals");

                // ### Stats-HUD (Welle 6.X.4 B3) ###
                // HP/Stamina-Bars über der Hotbar, throttled auf 10 Hz.
                this.tickStatsHud(wandZeit);
                this._perfSenseLap("tickStatsHud");

                // ### Tag-Nacht-Zyklus ###
                // timeOfDay läuft jedes Bild an der Welt-Uhr (`spielZeit`, sein Anker `_uhrSpielZeit`); Lights + Skybox folgen.
                // Das Wetter zuerst (A160): der Zug der Welt-Uhr und sein Übergang stehen, bevor der Tag Licht und Himmel anwendet —
                // das erste Bild nach einem Sprung der Uhr trägt das Wort und den Grad des Übergangs dieser Uhr.
                // ### Wetter-Übergang (Welle 6.G3.b) ### Cross-Fade über 45 s. No-op wenn kein Übergang aktiv.
                if (!zwischen) this._wetterUhrTakt();
                this.tickWeatherTransition(spielZeit);
                this._perfSenseLap("tickWeatherTransition");
                if (!zwischen) this.tickDayNight(spielZeit);
                this._perfSenseLap("tickDayNight");

                // ### Fauna-Lifecycle (Ökologie K2) ###
                // je Takt der Spiel-Zeit die Bilanz des Bestands: Geburt unter, Hunger über der Kapazität aus Nahrung × Lebensraum.
                this.tickFaunaLifecycle();
                this._perfSenseLap("tickFaunaLifecycle");

                // ### Boot-Phase 3 (V18.308) — die deferierte Boot-Arbeit progressiv ###
                // Spawnt die Initial-Kreaturen NACH der Kontrolle, einen Atem je Wurf (die Geburt
                // wartet nicht auf Frame-Luft, `_tickBootPhase3`). No-op, sobald P3 vollendet ist.
                this._tickBootPhase3(performance.now());
                this._perfSenseLap("_tickBootPhase3");

                // ### Fern-Deko (P0.3 Bühnen-Ordnung) — das Sternfeld NACH der Bühne ###
                // No-op, wenn nichts deferiert ist (headless baut sofort in createGalaxySkybox).
                this._tickBootFernDeko();
                this._perfSenseLap("_tickBootFernDeko");

                // ### Symphonie (Ring 4): Lofi + Klang-Welt ###
                this.symphonyTick();
                this._perfSenseLap("symphonyTick");

                // ### Status-Panel (UI V1) ###
                this.updateStatusPanel(wandZeit);
                this._perfSenseLap("updateStatusPanel");

                // ### Bodenprüfung / Frustum-Culling ### (V9.44-f)
                this._loopGroundCheck(spielZeit);
                this._perfSenseLap("_loopGroundCheck");
                if (!zwischen) {
                    this._loopFrustumCulling();
                    this._perfSenseLap("_loopFrustumCulling");
                }
            }

            // ### DAS NETZ ### — in JEDEM Takt, auch unter dem Ladeschirm: es gehört dem Mitspieler (K60, gate:mp-sync (d) —
            // Ort, Eingabe-Strom und Ghost-Verbrauch nach der Wanduhr, die 10-s-Räumung stiller Peers).
            // Region-Übergang: 1×/s reicht (niemand überquert eine 345.6 m-Region in einem Frame). Default OFF
            // (regionsActive=false → no-op); ein Übergang ruft _p2pRegionHandoff(oldKey,newKey).
            if (!this._regionTickLast || wandZeit - this._regionTickLast >= 1000) {
                this._regionTickLast = wandZeit;
                const crossing = this._regionTickDetectCrossing();
                if (crossing && typeof this._p2pRegionHandoff === "function") {
                    this._p2pRegionHandoff(crossing.oldKey, crossing.newKey);
                }
            }
            // Ring 11 V1 — Multi-User Position-Sync: Broadcast (30 Hz Drosselung intern) + Peer-Mesh-Update + Idle-
            // Purge. No-op wenn p2p.enabled === false oder nicht verbunden.
            this.p2pTick(performance.now());
            this._perfSenseLap("p2pTick");

            // ### Physik-Simulation ###
            // Der AKKUMULATOR dirigiert die Sim (Physik + Bewegung pro FIXED_DT-Häppchen, framerate-unabhängig)
            // — der EINE Pfad; `_loopPhysicsSync` lebt als Sim-Schritt in `_stepFixedSim`,
            // `_loopPlayerMovement` zusätzlich im `replayRun`-Pfad. Der Perf-Sense misst jede schwere Phase.
            this._loopFixedStep(delta, spielZeit);
            this._perfSenseLap("_loopFixedStep");
            // das Rumble aus dem Zustand dieses Takts (Fahrt, Treffer), nach der Sim
            if (!ruht) this._rumbleTakt(delta, wandZeit);
            this._perfSenseLap("_rumbleTakt");

            // V17.28 — Boden unter dem Boden: fällt der Spieler durch (Struktur-
            // Remesh-Timing, Teleport in ungebauten Chunk, …), fängt ihn das ab.
            this._rescuePlayerFromVoid();
            this._perfSenseLap("_rescuePlayerFromVoid");
            // DETERMINISMUS-BOGEN P3 — der „weiche Boden" (V18.271) ist entfallen: der
            // Feld-Controller (`_stepCharacter`) erdet den Spieler direkt aus dem Dichtefeld,
            // das überall definiert ist (auch unter ungebauten Chunks) → kein Durchfallen.

            if (!ruht) {
                // V17.55 W1 — Halten-zum-Abbauen: der Auto-Hieb-Tick (gegated durch die gehaltene Abbau-Aktion der
                // Verb-Tafel; das kontinuierliche Mahlen in der strikeInterval-Kadenz).
                this._tickHarvest();
                this._perfSenseLap("_tickHarvest");

                // 3-Phasen-Schwung-Tick: treibt Windup/Strike/Recover auf der ANZEIGE-Uhr (der Hit-Stop pausiert
                // sie, die fixe Sim läuft weiter) und fegt in der Strike-Phase die Klingen-Kapsel durch die
                // Kreaturen (_kampfSweepTick).
                this._tickKampfSchwung(spielZeit);
                this._perfSenseLap("_tickKampfSchwung");

                // BOGEN (B3-Inventar N4) — der Pfeil-Tick: dieselbe Anzeige-Uhr wie der
                // Schwung (die fixe Sim bleibt unberührt); No-op ohne lebende Pfeile.
                this._tickPfeile(spielZeit);
                this._perfSenseLap("_tickPfeile");

                // ARENA-GEFÜHL — der Bogen-Auszug (FOV-Zug + Abbruch-Wache);
                // No-op ohne gespannten Bogen (byte-alt).
                this._tickBogenZug(spielZeit);
                this._perfSenseLap("_tickBogenZug");

                // ### Spielerbewegung + Sprung ### — V18.355/.358 PHASE C: die Bewegung läuft IM
                // Akkumulator (`_stepFixedSim` pro FIXED_DT-Schritt, inkl. der Replay-Capture-Ernte)
                // → hier nichts mehr (der variable Ein-Schritt-Pfad ist abgelöst).

                // ### Selbstanalyse + Nexus-Evolution-Trigger ### (V9.44-f)
                this._loopSelfAnalysis(spielZeit);
                this._perfSenseLap("_loopSelfAnalysis");

                // ### Schicht 1 — IQ-Ticks ###
                // Pfad-Bucket-Sample (alle 2 s), Activity-Sample (jeden Frame), Keyword-Window-Cleanup (60 s),
                // pending Outcomes finalisieren (5 s nach Programm-Lauf: Emotion/Activity-Delta).
                this.samplePathBuckets(spielZeit);
                this._perfSenseLap("samplePathBuckets");
                this.samplePlayerActivity(spielZeit);
                this._perfSenseLap("samplePlayerActivity");
                this.finalizePendingOutcomes(spielZeit);
                this._perfSenseLap("finalizePendingOutcomes");

                // ### Kreaturen, Wetter, Wachstum ### (V9.44-f → _loopWeatherAndGrowth) — das Leben im Takt seines Bilds
                // … und es wartet, solange der Ort der Reise baut (`_reiseBaut`, A162): unter dem Vorhang des Sprungs ruhte es,
                // im Zoom lief es am kalten Ort (OMEN 17.12.: Leben und Kohärenz in Aufgaben bis 4,7 s, der Boden 6 Chunks in 11,5 s)
                if (!zwischen && !this._reiseBaut()) this._loopWeatherAndGrowth(deltaBild);
                this._perfSenseLap("_loopWeatherAndGrowth");
            }

            // ### Unendliches Terrain — Voxel-Streaming ### (V9.44-f)
            this._loopVoxelStreaming(wandDelta);
            this._perfSenseLap("_loopVoxelStreaming");

            if (!ruht) {
                // ### Portal-Membranen ### (V18.464 — die Passage atmet + Hindurchgehen)
                this._tickPortalMembranes(spielZeit);
                this._perfSenseLap("_tickPortalMembranes");
            }

            // DAS BILD, DAS JE TAKT EINSCHWINGT, füttert das erste Weltbild wie der Boden: Rauch (RAUCH_GESETZ je Frame,
            // nicht je Zeit) und Haus-Türen (der Flügel schließt je Takt weich aus der gebackenen Offen-Pose) laufen in
            // JEDEM Takt — nur im Lade-Bild stand der Rauch im ersten Bild mit 3 statt 24 Teilchen (B3-n1, Radeon kalt).
            // ### Haus-Türen ### (DORF-ERLEBNIS — die Tür öffnet sich dem Reisenden)
            this._tickHausTueren(spielZeit);
            this._perfSenseLap("_tickHausTueren");
            // ### Die Haspel ### (brunnen-haspel — die gekurbelte Welle dreht der Hand nach, Seil und Eimer folgen ihr)
            this._tickHaspel(delta);
            this._perfSenseLap("_tickHaspel");
            // ### Der Aufzug ### (B24 — die Kabine fährt aus der Welt-Uhr, `aufzugLauf(t)`, nur die gezeichneten)
            this._tickAufzug();
            this._perfSenseLap("_tickAufzug");

            // ### Der Genesis-Ort ### (Ring der Kern-Portale + Portal-Vorschauen, vor jedem Budget)
            this._tickGenesisOrt(spielZeit);
            this._perfSenseLap("_tickGenesisOrt");

            // ### Kamin-Rauch ### (.105 — Quellen + minimale Lab-Partikel)
            // DER RAUCH IST BILD (takt 17, Gebot 7): der Zwischen-Takt zeichnet nicht, also steigt kein Teilchen in ihm — der
            // nächste Takt mit Bild trägt seine Zeit (`deltaBild`, RAUCH_GESETZ rechnet in der Zeit: dasselbe Steigen je
            // Sekunde). Der Lade-Takt (`ruht`) ist kein Zwischen-Takt: das erste Bild trägt seinen Rauch wie bisher. Bis hier
            // stieg er in jedem Takt — Markt Daetert 4496 6.12.: zwei Takte je Bild, 1,6 ms je Takt, die Hälfte für kein Bild.
            // Das Gesetz ist das des Zwischen-Takts (profiband.K2, oben): was nur das Bild zeigt, rechnet nur der Takt mit Bild.
            if (!zwischen) this._updateDorfRauch(deltaBild);
            this._perfSenseLap("_updateDorfRauch");
            // ### Das Bild des Brands ### (stoffe.K2#2 — Flammen auf der Front, die Fahne des Rauchs)
            this._brandBild(delta);
            this._perfSenseLap("_brandBild");
            // ### Der Staub der Druckwelle ### (druckwelle-bild — die Asche der Narbe, die ihre Front hebt; auf der Welt-Uhr)
            this._druckBild();
            this._perfSenseLap("_druckBild");
            // ### Funken ### (halten.K2 — die Späne eines Treffers aus dem Stoff-Paar fliegen und verlöschen)
            this._funkenTakt(delta);
            this._perfSenseLap("_funkenTakt");

            if (!ruht) {
                // ### Fähigkeiten ### (rule) — gehalten über die Verb-Tafel: ihre Taste oder ihr Pad-Knopf (`_verbTaste`)
                Object.keys(this.state.abilities).forEach((ability) => {
                    if (this.state.verbTafel.gehalten[ability]) this.state.abilities[ability](this, this.state);
                });

                // ### Speichern ### (V9.44-f → _loopAutoSave)
                this._loopAutoSave(wandZeit);
                this._perfSenseLap("_loopAutoSave");
            }

            // ### Kamera ### (V9.44-f → _loopCamera)
            // V18.355 — PHASE C: VOR der Kamera die Render-Interpolation anwenden (das Auge
            // folgt der glatt interpolierten Spieler-Position, nicht der gestuften Sim-Position).
            this._applyFixedInterpolation();
            this._perfSenseLap("_applyFixedInterpolation");
            // DER RITT IM BILD VOR DER KAMERA (F1): der Wagen steht, wo der Reiter gezeichnet wird, BEVOR die Chase-Cam ihn
            // liest — sie las die Sim-Lage des letzten Schritts (ohne Schritt die gezeichnete des Vor-Bilds) und blickte auf
            // den interpolierten Reiter: Lage und Blick aus zwei Quellen derselben Lage.
            this._tickMountedMovement(delta);
            this._perfSenseLap("_tickMountedMovement");
            // die Kamera ist Bild (ihre Glättung liest ihre eigene Uhr): der Zwischen-Takt wirft keinen Strahl — Genesis Third
            // headless 0,68 ms je Takt ohne Bild (die Kugel der Third-Kamera durch das Dichtefeld)
            // die Nähe jedes gesetzten Entwurfs folgt dem Auge des letzten Bilds (A136, feld-dsl.js; ohne Entwurf O(1)) — VOR
            // `_loopCamera`: der Schuss stellt seine Pose nach jedem Takt zurück, hinter der Kamera las der Takt das Auge des Spielers
            // (17 m) und `_entwurfOffen` das des Schusses (0,7 m): 151 Takte offen, kein Bau
            if (!zwischen) this._entwurfNaeheTakt();
            this._perfSenseLap("_entwurfNaeheTakt");
            if (!zwischen) this._loopCamera(spielZeit);
            this._perfSenseLap("_loopCamera");

            if (!ruht && !zwischen) {
                // Ring 5 V2: Soul-Animation. Glieder/Flügel/Schweif werden
                // jedes Bild über sin/cos relativ zum aktuellen walkPhase
                // rotiert (ihre Uhr: `animationLastTick`). Idle-Loop (atmen, hover) läuft auch im Stand.
                this.animatePlayerSoul(spielZeit);
                this._perfSenseLap("animatePlayerSoul");
            }

            // Ring 6 V2: Culling-Tick (1 Hz) — baut/disposed Meshes je nach
            // Spieler-Distanz. Daten-Einträge bleiben immer.
            this.tickArchitectureCulling();
            this._perfSenseLap("tickArchitectureCulling");
            if (!ruht) {
                if (!zwischen) {
                    // Ring 6 V2: Bau-Modus — Phantom-Position nachziehen wenn aktiv.
                    this.tickBuildMode();
                    this._perfSenseLap("tickBuildMode");
                    // Ring 6: Bau-Werke mit Animations-Hook (nur Wasserfälle aktuell).
                    this.tickArchitectures(this._bildZeit);
                    this._perfSenseLap("tickArchitectures");
                }
                // Welle 10b.3 — Affordance-Welt-Reaktionen: mounted-Movement +
                // focusing-Hitze-Tick. Magnifying läuft asynchron via Tastendruck.
                this.tickAffordances(delta);
                this._perfSenseLap("tickAffordances");
            }

            // V9.75 (Welle C.4+5) — kein reaktiver Hydro-Tick mehr. Die
            // Welle-A-Maschinerie ist weg; Cell-Feld ist DERIVED (V9.74),
            // Wasser-Reaktion läuft via Voxel-Chunk-Rebuild.

            // ### Das Spiegel-Feld ### (D10) — im Takt der Welt, nie im Bild: das Fenster folgt dem Auge dieses Takts, ein
            // Auftrag fliegt, der nächste Takt trägt seine Antwort ein. Bis studios-heim-stand rief `_loopRender` ihn: jedes
            // Bild der ruhenden Welt schickte den nächsten Auftrag, jede Antwort landete zwischen zwei Bildern, das Wasser am
            // Bach der Mess-Wiese wechselte unter der stehenden Welt (gate:ziel-zensus RUNDUNG: dieselbe Phase 0,011 der Pixel)
            if (!ruht) this._spiegelFeldTakt();
            this._perfSenseLap("_spiegelFeldTakt");
            // ### Das Haar ### (haar.K3) — die Feder des nahen, gezeichneten Haars im Takt der Welt (`spielZeit`), nie im Bild
            this._haarFederTakt();
            this._perfSenseLap("_haarFederTakt");
            // DAS SEIL AM LEIB (physik.K4): als Letztes vor dem Bild — jede Haltung dieses Takts steht, der Anker folgt der Hand
            if (!ruht) this._seilTakt(delta);
            this._perfSenseLap("_seilTakt");
            // die Naht der Fläche (studio-bruecke _entwurfFlaecheTakt, A161): ein Entwurf mit VORKOMMEN `flaeche` wächst, wo sein Buch
            // es sagt — im Takt der Welt wie die Linie, vor der GPU-Leine: die Suche der Zellen ist Rechnung des Haupt-Fadens. In
            // `_loopRender` stand sie mit der Grafik still (16.12. Radeon, Bilder bis 1,4 s: Zelle 176 von 1 225, 250 Takte ohne Ruf)
            if (this.state.rendererReady && this._entwurfFlaeche && this._entwurfFlaeche.size)
                try {
                    this._entwurfFlaecheTakt(this.state.camera);
                } catch (e) {
                    const g = [...this._entwurfFlaeche.keys()].join(", ");
                    for (const k of [...this._entwurfFlaeche.keys()]) this._entwurfFlaecheWeg(k);
                    this._bruchMelden(`FLAECHE ${g}: der Takt warf (${(e && e.message) || e}) — das Werk geht · Täter stamm/studio-bruecke.js _entwurfFlaecheTakt oder die Seite`, e); // prettier-ignore
                }
            this._perfSenseLap("_entwurfFlaecheTakt");

            // ### Rendering ###
            // VOR dem Render: entscheiden, ob die Schatten-Map neu muss (im Stand gecacht). Eine erste Zeichnung baut
            // verteilt und kompiliert asynchron (die Erst-Zeichnung, `_configureRenderer`) — kein Vorwärmen.
            this._kernPflichtWand();
            this._perfSenseLap("_kernPflichtWand");
            // DIE GPU-LEINE: sind schon GPU_FRAMES_IM_FLUG Frames unterwegs, schickt dieser Takt nichts an die GPU
            // (Simulation, Eingabe und Streaming laufen weiter) — sonst lief die CPU der GPU davon (`bild`, die Phase
            // des Takts oben).
            // DAS ERSTE BILD ZEICHNET IN SEINEM EIGENEN TAKT (w14-ankunft-weg, FUND 06.11. `bild-himmel.js:750`): der Takt
            // des ersten Lade-Bilds trägt Himmel, Atmosphäre, die Umgebung (PMREM samt ihren Programmen) und das Leben — das
            // Bild selbst (die Programme der Erst-Zeichnung) geht im nächsten Takt hinaus, sofort fällig (`ladeBild`). Bis
            // hier trug EINE Aufgabe beides (Radeon 953–1460 ms, swiftshader kalt 1 773–2 398 ms, die längste vor dem Bild);
            // die Umgebung steht vor dem ersten Zeichnen, damit kein Stoff ohne sie gebaut wird (`_ensureSkyEnvironment`).
            if (bild && this._ladeTakt() && !this._gpuLeine.gerendert && !this._erstesBildVorbereitet) {
                this._erstesBildVorbereitet = true;
                this._gpuLeine.ladeBild = -Infinity;
                this._gpuLeine.versuch = false;
            } else if (bild) {
                if (!ruht) this._verkehrNachKamera(); // das ferne Bild im Kegel der Kamera, mit der gleich gezeichnet wird (siedlung-verkehr)
                this._perfSenseLap("_verkehrNachKamera");
                this._loopShadowUpdate();
                this._perfSenseLap("_loopShadowUpdate");
                this._loopRender();
                // das Ende der Zeichnung ist der Stempel der Leine (`_gpuLeineAnlegen`): EINE Lesung der Wanduhr, die Messung der Phase
                this._gpuLeineAnlegen(this._perfSenseLap("_loopRender", true));
            }
        } catch (err) {
            // Ein Frame-Fehler erstarrt die Welt NICHT mehr (V18.278) — abfangen, loggen, weiter.
            this._loopErrorBoundary(err);
        }

        // Frame-Ende: Perf-Sense falten (EWMA) + PID-Regler treiben; frameMs = wandDelta·1000 (fängt auch den
        // Block-Spike eines Sync-Builds). LÄUFT IMMER, auch nach einem abgefangenen Frame-Fehler.
        // Unter der GPU-Leine zählt der Abstand zwischen GERENDERTEN Frames — der Regler, das HUD und der Flugschreiber
        // sähen sonst den 60-Hz-Takt der Simulation, wo die GPU weniger Bilder schafft.
        // Die Faltung steht unter derselben Fehler-Grenze wie der Frame (V18.278: ein werfender Frame-Schritt —
        // auch updateFps — erstarrt den Loop nicht, er wird gezählt).
        const _fms = this._gpuLeineFrameMs(wandDelta * 1000);
        if (_fms != null) {
            try {
                this.updateFps(_fms / 1000);
                this._perfSenseFoldFrame(_fms, _fms / 1000);
                this._perfSenseLap("_perfSenseFoldFrame");
            } catch (err) {
                this._loopErrorBoundary(err);
            }
        }
        // Ingest-Takt ebenfalls auf der LÄUFT-IMMER-Seite: im try-Block hungerte ein persistenter
        // Phasen-Fehler den Drain für immer aus. Sekunden-normalisiert: `wandDelta` (s) treibt eine
        // fps-unabhängige Freigabe-Rate (gedeckelt) — die Welt lädt mit der Wanduhr, nicht der Framerate.
        this._tickFoundryIngest(wandDelta);
        this._perfSenseLap("_tickFoundryIngest");
        // DER STAND DER WELT je Takt (A9, `_weltSteht`): auf der LÄUFT-IMMER-Seite wie das Laden, das ihn bewegt
        this._weltStandTakt();
        this._perfSenseLap("_weltStandTakt");

        // Deferierter Avatar-Bau: EINMAL bauen, sobald seine zwei Vorlagen aus dem Faden im Memo liegen (`_leibBereit`,
        // K60-2 — bis dahin hielt der Guss im sechsten Frame den Haupt-Faden 2,4 s, und nach dem Buch goss er neu).
        // Eigenes try/catch (darf den Loop nicht reißen); headless setzt `_deferredAvatarSoul` nie (baut synchron).
        if (this.state._deferredAvatarSoul) {
            if (this._leibBereit()) {
                const soul = this.state._deferredAvatarSoul;
                this.state._deferredAvatarSoul = null;
                try {
                    this.applyPlayerSoul(soul);
                } catch (err) {
                    this._loopErrorBoundary(err);
                }
                this._perfSenseLap("applyPlayerSoul");
            }
        }
        // was die nächste Eingabe zeigt, baut im Leerlauf vor (`_vorbauBedienung`) — als Bauer der EINEN Frist im Planer
        // (`TAKT_BAUER.vorbau`, `_runFrameScheduler`), nie mehr hier nach dem Bild am Tor vorbei
    }

    // DER LOOP RUHT (lod.K5): kein Takt kommt — der Spiel-Loop hängt nicht am Renderer (`getAnimationLoop()` null: jede Bild-Linse
    // ruht ihn, Lehre 17, die Werkbank zwischen ihren Befehlen; wer dann tickt, ruft `_gameLoopTick` selbst). Was nur ein Takt
    // freigibt oder baut, wartet dann auf keinen: der Wächter der Foundry hält nichts (`_foundryWaechterRuht`), und die Ankunft
    // eines Körpers platziert nichts von selbst (`_foundryRewarmColdTrees`) — die ruhende Welt ändert sich nur, wo einer fragt.
    // Der Null-Renderer kennt keinen Loop: headless ruht er nie (der Wächter lässt dort ohnehin alles durch).
    // VOR DEM INIT DES RENDERERS KOMMT KEIN TAKT (w28-loop-vor-init): r184 legt die Bild-Schleife erst in `init()` an
    // (`_animation`), sein `getAnimationLoop()` wirft davor (TypeError auf null) — und `setAnimationLoop` wartet auf das init. Die
    // Lage sagt die EINE Quelle des Spiels (`state.rendererReady`, ihr Schreiber: das Ende von `renderer.init()`): davor ruht
    // der Loop. Bis hier fragte der Stand den Vendor ungeprüft: eine Antwort der Foundry in diesem Fenster warf im Wächter
    // (`_foundryIngestTakt` → `_foundryWaechterRuht`), die Kette der Spieler-Vorlagen riss („STOFF: die Spieler-Vorlagen …“),
    // `_leibBereit` gab den Bau trotzdem frei, und er goss beide Stufen des Leibs im Haupt-Faden („FADEN-UMGANGEN: Guss
    // „mensch“ …“). GTX 1050, main e6f0cf7e: in 7 von 126 Zweit-Boots kam die Vorlage 44–64 ms vor `rendererReady` — EINE
    // Aufgabe 3,3–3,9 s (`_ofenMenschTemplate` 2 813 + 496 ms), das Weltbild 15,3–19,8 statt 12,4–15,8 s. Jeder Leser fällt mit
    // (`_bauFristOhneEnde`, `_foundryRewarmColdTrees`). Linsen: gate:ankunft L2a (`loopVorInit`), die Kalt-Zeile von
    // gate:boot-stage („die Ankunft bricht nicht“).
    _loopRuht() {
        // das Portal friert die Heimat ein (der Takt kehrt vor jedem Tick um): sie ruht wie ohne Bild-Schleife — der Wächter
        // hält nichts, das Bäcker-Bild baut am Stück (der Abzug der Karte für das Labor, pipeline.K2)
        if (this._portalOverlay) return true;
        const r = this.state.renderer;
        if (!r || typeof r.getAnimationLoop !== "function") return false;
        return this.state.rendererReady !== true || !r.getAnimationLoop();
    }

    // ═══ DAS WORT „DIE WELT STEHT" (A9) ═══
    // Die Welt steht, wenn ihre Regungs-Stempel (`_weltRegt`: Welt · Bau · Boden-Karte) WELT_STEHT_TAKTE Takte unverändert
    // blieben, nichts mehr baut (`_weltOffen`: kein Foundry-Auftrag wartet, fliegt oder liegt unverteilt, kein Chunk ist
    // schmutzig oder im Bau, der Wald plant und pflanzt nicht mehr, keine Karte wartet auf ihren Bake) und jeder geweckte Fege-Takt der Stand-Wache seine Runde
    // zu Ende ging (`_standGeht`; A9 Zweit-Boot an der Mess-Wiese: die Stufen-Wahl tauschte die nahen Bäume noch Karte → Mesh,
    // als die Stempel schon 30 Takte standen — boden-nah 2,418 statt 1,830). So ist „steht" ein FIXPUNKT: ohne Eingabe wirkt
    // danach nichts mehr (gate:stand-takt FIXPUNKT; K-WANDUHR zählte kurz nur die Wirkung — nach einem Dichte-Schritt stand die
    // Welt nach 1 Takt, mitten in der Runde der Stufen-Wahl 256 von 2 304, und wirkte danach noch 4×). Ein atmender Regler weckt
    // die Takte ohne Ende: wer auf das Wort wartet, hält ihn (`__weltStehtNach`; unter Last stand die Welt am Genesis-Ring sonst
    // nie, CI 39439645378 · 39449804810 · 39452595795).
    // Gezählt in Takten des Loops, nie in Wanduhr: ein Bild der stehenden Welt ist dasselbe Bild in jeder Sitzung.
    // Die Bühne wartet vor jedem Schuss darauf, jede Linse, die eine stehende Welt braucht, fragt dieses Wort.
    // `grund` nennt, was die Ruhe zuletzt brach (die Regung, der Fege-Takt beim Namen samt Runde, das Offene) — wer auf das
    // Wort wartet und es nicht bekommt, bricht beim Namen des Täters.
    _weltStandTakt() {
        const W = this._weltStand || (this._weltStand = { welt: -1, bau: -1, karte: -1, ruhe: 0, takte: 0 });
        W.takte++;
        const welt = this._weltRegung | 0,
            bau = this._bauRegung | 0,
            karte = this._karteRegung | 0;
        // DER ZWISCHEN-TAKT FRAGT NICHT NACH DEM OFFENEN (takt 17, Gebot 7: die Kosten folgen dem Bild): ein Takt ohne Bild ändert, was
        // das Auge sieht, erst im nächsten Takt mit Bild — dort fragt der Stand jedes Feld (`_weltOffen`, die Ankunft). Ruhte die Welt
        // im letzten Takt und regte sich seither kein Stempel, zählt er die Ruhe weiter; sonst wartet er auf den Takt mit Bild.
        // `_weltSteht` fragt die Felder ohnehin selbst, bevor es ja sagt. Bis hier fragte jeder Takt alles: Markt Daetert 4496 6.12.,
        // zwei Takte je Bild, `_weltOffen` 1,2 ms je Takt — das Glied riss seine Scheibe (1,5 ms) in 91 % der Bilder.
        if (this._bauFristTakt && this._bauFristTakt.zwischen === true) {
            if (W.ruhe > 0 && welt === W.welt && bau === W.bau && karte === W.karte) W.ruhe++;
            return;
        }
        this._standFrageBild();
        const geht = this._standGeht();
        const o = this._weltOffen();
        const uhr = this._imTakt === true;
        if (uhr) this._perfSenseLap("_weltOffen");
        this._weltOffenAlter(o);
        if (uhr) this._perfSenseLap("_weltOffenAlter");
        const gebrochen =
            this._foundry && this._foundry.gebrochen && this._foundry.gebrochen.size ? this._foundry.gebrochen : null;
        const regung = gebrochen
            ? `GEBROCHEN: ${gebrochen.values().next().value}`
            : welt !== W.welt
              ? "Welt-Regung"
              : bau !== W.bau
                ? "Bau-Regung"
                : karte !== W.karte
                  ? "Karten-Regung"
                  : geht
                    ? `Fege-Takt ${geht}`
                    : o.foundry
                      ? `Foundry offen ${o.foundry}`
                      : o.chunks
                        ? `Chunks offen ${o.chunks}`
                        : o.stau
                          ? "Stau offen"
                          : o.horizont
                            ? `Horizont offen ${o.horizont}`
                            : o.wald
                              ? `Wald offen ${o.wald}`
                              : o.karten
                                ? `Karten offen ${o.karten}`
                                : o.blende
                                  ? `Blende offen ${o.blende}`
                                  : o.spiegel
                                    ? `Spiegel offen ${o.spiegel}`
                                    : o.felder
                                      ? `Felder offen ${o.felder}`
                                      : o.dorf
                                        ? `Dorf offen ${o.dorf}`
                                        : o.haeuser
                                          ? `Häuser ohne Hülle ${o.haeuser}: ${this._haeuserZeuge()}`
                                          : o.leib
                                            ? "Leib offen"
                                            : o.leute
                                              ? `Leute offen ${o.leute}`
                                              : o.wesen
                                                ? `Wesen offen ${o.wesen} (Wiederkehr ${o.wesen - this._geburtenAusstehend()} · Geburten ${this._geburtenAusstehend()}${((v) => (v ? ` · ${v}` : ""))(this._ofenVorratWartet())})`
                                                : o.huellen
                                                  ? `Hüllen offen ${o.huellen}`
                                                  : o.auge
                                                    ? `Auge offen ${o.auge} (Bäume in der Stufe eines anderen Auges)`
                                                    : o.ankunft
                                                      ? `Ankunft gleitet ${o.ankunft}`
                                                      : o.tore
                                                        ? `Tore offen ${o.tore} (das Fenster wartet auf sein Ziel)`
                                                        : o.zeichnung
                                                          ? `Zeichnung offen ${o.zeichnung}: ${this._zeichnungZeuge()}`
                                                          : null;
        // DER SCHIRM DIESES TAKTS (w28-probe-schirm): die Zeilen, an denen er wählte — wechselten sie seit dem letzten, bricht das die
        // Ruhe wie eine Regung (`_weltSteht` fragt zwischen den Takten selbst, ob der Schirm seither wechselte)
        // (stufe-ein-auge: `zeilen` bleibt die Zahl, die das Bild liest; `wahl` trägt dazu das Sichtfeld der EINEN Brennweite)
        const { hoehe: zeilen, wahl } = this._schirm();
        const grund =
            !gebrochen && W.wahl !== undefined && wahl !== W.wahl
                ? `Schirm-Wechsel ${W.wahl} → ${wahl} (Zeilen:Sichtfeld)`
                : regung;
        W.zeilen = zeilen;
        W.wahl = wahl;
        if (grund) {
            W.welt = welt;
            W.bau = bau;
            W.karte = karte;
            W.grund = grund;
            W.ruhe = 0;
        } else {
            W.ruhe++;
            if (this._ankunftSoll) this._ankunftUrteil(); // der erste ruhige Takt nach der Ankunft am Ort: trägt der Stand, was er trug?
        }
        if (uhr) this._perfSenseLap("_weltStandTakt");
        this._ankunftStufenTakt(o, W);
        if (uhr) this._perfSenseLap("_ankunftStufenTakt");
    }
    // DAS ALTER DES OFFENEN (ankunft4; Gebot 7 und das Verbot von fail-soft: nichts bleibt still für immer offen): je Feld von
    // `_weltOffen` die Zeit, seit der es offen ist (`t0`), und seit der sich seine Zahl nicht mehr rührte (`tFort`) — gelesen im Takt
    // mit Bild, ohne eigene Frage. `/akt.ankunft.offen` nennt je offenem Feld „1 seit 2400 s, still seit 2400 s — <Halter>“
    // (`_weltOffenHalter`). Steht die Ankunft und rührt sich ein offenes Feld WELT_OFFEN_LAUT_S lang nicht, meldet es sich EINMAL
    // laut im Bruch-Buch mit seinem Halter; schließt es, darf es beim nächsten Öffnen wieder. Bis hier hielt am Markt Daetert (4496,
    // 7.12.) eine Hülle die Welt über 40 min offen (`blick`: „TROTZ OFFEN nach 20 s: huellen 1“), und keiner nannte, worauf sie wartete.
    _weltOffenAlter(o) {
        const jetzt = performance.now();
        const A = this._offenSeit || (this._offenSeit = new Map());
        for (const k in o) {
            const n = o[k];
            const a = A.get(k);
            if (!(n > 0)) {
                if (a) A.delete(k);
                continue;
            }
            if (!a) {
                A.set(k, { t0: jetzt, tFort: jetzt, n, laut: false });
                continue;
            }
            if (n !== a.n) [a.n, a.tFort] = [n, jetzt];
            if (a.laut || jetzt - a.tFort < AnazhRealm.WELT_OFFEN_LAUT_S * 1000) continue;
            const L = this._ankuenfte;
            const U = L && L[L.length - 1];
            if (!U || U.steht == null) continue;
            a.laut = true;
            this._bruchMelden(
                `DIE WELT HÄLT OFFEN: ${k} ${n} rührt sich seit ${Math.round((jetzt - a.tFort) / 1000)} s nicht bei stehender Ankunft — ${this._weltOffenHalter(k) || `kein Halter nennt sich · ${this._weltOffenAkte()}`}`
            );
        }
    }
    // DER LEIB, DEN DIE WELT SCHULDET (ankunft6; die EINE Frage des Felds `leiber`, des Terms „zeichnet“ der Ankunft und ihres
    // Halters): draußen, nicht am Steuer, ungezeichnet — und nicht vom Blick zurückgestellt. Wer ankommt oder ungeboren ist und den
    // der Blick nicht trägt (`_bewohnerWarte` → `W.nein`), ruht „blick“ (`_bewohnerRuhig`) und steht in keiner Schleife des Takts:
    // sein Kreis wird nie gefragt, sein Satz-Zeichen bleibt falsch, und die Welt zeichnet ihn nach ihrem Gesetz nicht, bis der Blick
    // ihn trifft. Bis hier zählte ihn das Feld trotzdem: am Markt Daetert (4496, 7.12.) stand „leiber 2–6“ bei stehender Ankunft über
    // 40 min offen und meldete sich laut — ein Wohnhaus-Leib in 113 m, Kreis ungefragt, ruht „blick“, kommt an.
    _leibSchuldet(b) {
        return !!b.leib && !b.drinnen && !b.amSteuer && b.ruht !== "blick" && !this._leibGezeichnet(b.leib);
    }
    // der Halter eines offenen Felds beim Namen (null: das Feld nennt keinen) — der Zeuge seiner Schlange
    _weltOffenHalter(k) {
        if (k === "huellen") return this._huellenZeuge();
        if (k === "haeuser") return this._haeuserZeuge();
        if (k === "zeichnung") return this._zeichnungZeuge();
        if (k === "wesen") return this._ofenVorratWartet();
        if (k === "ereignis") return this._gelaendeFormLauf ? "der Rufer der Form (gelaende-boden.js _gelaendeFormRufen)" : `das Werk von ${this._ereignisLage && this._ereignisLage.g} (samen-core entwurfLauf, Wirt studio-bruecke.js _ereignisLauf)`; // prettier-ignore
        // der erste Leib, den die Welt schuldet (dieselbe Frage wie das Feld `leiber`, `_leibSchuldet`), mit Siedlung, Rolle, Abstand
        // und seinem Stand im Takt — WORAN er hängt: Kreis, Nah-Wahl, Blick, Ruhe, Ankunft (ankunft6: der Halter nennt den Auftrag)
        if (k === "leiber" && this._bewohnerSiedlungen) {
            const p = this.state.playerMesh && this.state.playerMesh.position;
            for (const S of this._bewohnerSiedlungen.values())
                for (const b of S.liste || [])
                    if (this._leibSchuldet(b)) {
                        const q = b.leib.position;
                        const d = p && q ? `${Math.round(Math.hypot(q.x - p.x, q.z - p.z))} m` : "?";
                        const stand = `Kreis ${b.kreis === undefined ? "ungefragt" : !!b.kreis} · nah ${!!b.nah} · gesehen ${b.gesehen === undefined ? "ungefragt" : b.gesehen} · ruht ${b.ruht || "nein"}${b.ankunft ? " · kommt an" : ""} · Satz ${S.satz ? "steht" : "fehlt"}`; // prettier-ignore
                        return `ein Leib in ${(S.plan && S.plan.name) || "?"} (${b.rolle || b.beruf || "?"} #${b.nr}, ${d}) zeichnet nicht (_leibGezeichnet; ${stand})`;
                    }
        }
        if (k === "foundry" && this._foundry && this._foundry.gebrochen && this._foundry.gebrochen.size)
            return `GEBROCHEN: ${this._foundry.gebrochen.values().next().value}`;
        if (k === "foundry") return this._foundryZeuge();
        return null;
    }
    // DER HALTER DER FOUNDRY beim Namen (A16b, Hänger der OMEN 07:57: foundry 42 und haeuser 29 hielten den Vorhang, das Feld
    // nannte keinen Auftrag): je Glied des Felds `foundry` (`_weltOffen`: wartend · im Flug · nach dem Atlas · Freigabe) die Zahl
    // und der dringlichste Auftrag (der EINE Rang `_foundryAuftragD2`, die Wahl der Pumpe) mit Art, Weg und Alter — null ohne Auftrag
    _foundryZeuge() {
        const f = this._foundry;
        if (!f) return null;
        const jetzt = performance.now();
        let best = null;
        let bd = Infinity;
        let flug = 0;
        const sieh = (a, wie) => {
            if (!a || !a.rang) return;
            const d2 = this._foundryAuftragD2(a.rang.wo, null, a.rang.n);
            if (best && !(d2 < bd)) return;
            best = { a, wie };
            bd = d2;
        };
        for (const a of f.warte || []) sieh(a, "wartet");
        if (f.pending)
            for (const r of f.pending.values())
                if (r && r.auftrag) {
                    flug++;
                    sieh(r.auftrag, "im Flug");
                }
        const warte = f.warte ? f.warte.length : 0;
        const atlas = f.nachAtlas ? f.nachAtlas.length : 0;
        const frei = this._foundryIngestQueue ? this._foundryIngestQueue.length : 0;
        const glieder = `wartend ${warte} · im Flug ${flug} von ${f.pending ? f.pending.size : 0} · nach dem Atlas ${atlas} · Freigabe ${frei}`; // prettier-ignore
        if (!best) return glieder;
        const m = best.a.msg || {};
        const art = [m.type, m.preset || m.name || m.kind].filter(Boolean).join(" ") || best.a.praefix || "?";
        const weg = Number.isFinite(bd) ? `${Math.round(Math.sqrt(bd))} m` : "ohne Ort";
        return `${glieder} — zuerst ${art} in ${weg} (Rang), ${best.wie} seit ${((jetzt - best.a.t) / 1000).toFixed(1)} s`;
    }
    // das Alter des Offenen für die Tür (`/akt.ankunft.offen`): je offenem Feld seine Zahl, wie lange offen und still, sein Halter
    _weltOffenAlterBild() {
        const jetzt = performance.now();
        const B = {};
        for (const [k, a] of this._offenSeit || []) {
            const h = this._weltOffenHalter(k);
            B[k] = `${a.n} seit ${Math.round((jetzt - a.t0) / 1000)} s, still seit ${Math.round((jetzt - a.tFort) / 1000)} s${a.laut ? " (laut gemeldet)" : ""}${h ? ` — ${h}` : ""}`; // prettier-ignore
        }
        return B;
    }
    // DIE ANKUNFT IN STUFEN (takt 8; Schöpfer 6.12.: „schnell zwischen den orten, zeiten, welten, ja ganze planeten zu reisen … um
    // die effizienz und geschwindigkeit zu erreichen, die wir wollen“): jede Ankunft — das Laden der Seite (ab der Navigation), ein
    // Sprung des Spielers über mehr als einen Chunk in einem Takt (die Reise, `umstellen`, das Tor), eine andere Welt — trägt ihre
    // Uhr: je Stufe (ANKUNFT_STUFEN, was IM BLICK offen ist: `_ankunftOffen`) die Sekunde, seit der sie nichts mehr offen trägt — öffnet
    // sie wieder (der Wald plant erst nach dem Boden), fällt ihre Sekunde, bis sie neu schließt —, und das Meiste, das sie offen trug;
    // `steht` ist der erste Takt nach dem Weltbild, in dem der Blick ganz ist (jede Stufe und jeder Term ohne Stufe leer) — was außer
    // Blick entsteht, läuft danach weiter und hält weder Stufe noch `steht` (bis einheit13 hielt `steht` jedes Feld von `_weltOffen`
    // der ganzen Welt samt WELT_STEHT_TAKTE Takten Ruhe: die Frage von `_weltSteht`, nicht die des Spielers). Die Wagen: keine
    // städtische Siedlung im Nah-Ring ohne Verkehr. Gelesen am EINEN Takt, solange die Ankunft offen ist.
    // Band: Cerny (Sony, Wired 2019) — die Schnellreise in Spider-Man: PS4 Pro 15 s, PS5 0,8 s; eine Generation 15–60 s → „Bruchteil
    // einer Sekunde bis wenige Sekunden“
    _ankunftStufenTakt(o, W) {
        const st = this.state;
        const p = st.playerMesh && st.playerMesh.position;
        if (!p) return;
        const jetzt = performance.now();
        const welt = st.worldMeta ? st.worldMeta.worldId || st.worldMeta.slug || null : null;
        const L = this._ankuenfte || (this._ankuenfte = []);
        const U = L[L.length - 1];
        const span = this._voxelChunkConfig ? this._voxelChunkConfig(0).span : 32;
        // die erste Uhr einer Seite, deren Weltbild schon stand, kam mit dem Tausch dieses Buchs: sie misst ab ihm, nie ab der Navigation.
        // JEDER heiße Tausch ist eine Ankunft (ankunft2; die Marke `_tauschAnkunft` setzt die EINE Tür der Tausche `_tauschReihe`):
        // bis hier lief nach einem Tausch die Uhr der alten Ankunft weiter — an der 4496 nannte `/akt.ankunft` um 06:59 für das Laden
        // von 06:42:33 „steht 838,7 s“ und Stufen 779–832 s, die Löcher, die der Tausch riss, standen auf der Uhr des Ladens
        const T = this._tauschAnkunft || null;
        // DIE REISE IST EIN SPRUNG IM UNIVERSUM (A162): sie tauscht den Ort unter derselben Lage (`_ortTausch`, OMEN 18.12. reise heim:
        // 0, 50, 0 → 0, 61, 0) — der Wechsel der Reise (`_reiseGlieder.wechsel`) ist ein Sprung wie der über einen Chunk; ohne ihn
        // trug die Reise keine Ankunft, und der Zoom (`_reiseZoomOben`) hielt ohne Stufen bis zu seinem Deckel
        const reise = (this._reiseGlieder && this._reiseGlieder.wechsel) || 0;
        const art = AnazhRealm.ankunftArt(U, {
            weltbildDa: !!st._weltbildDa,
            welt,
            sprung: !!U && (Math.hypot(p.x - U.px, p.z - U.pz) > span || (U.reise != null && U.reise !== reise)),
            tausch: T,
        });
        if (U) [U.px, U.pz, U.reise] = [p.x, p.z, reise];
        // DAS LADEN SCHLUCKT SEINE TAUSCHE (platz4 9.12.): ein Tausch, solange die Seite noch nicht steht, gehört zum Boot — er zählt
        // an ihm (`tausche`), seine Marke ist gelesen
        if (U && !art && T !== U.tausch) [U.tausch, U.tausche] = [T, (U.tausche | 0) + 1];
        let A = U;
        if (art) {
            // die abgelöste Ankunft behält ihre Zahl; stand sie nicht, nennt sie die Sekunde, in der die nächste sie ablöste
            if (U && U.steht == null) U.abgeloest = +((jetzt - U.t0) / 1000).toFixed(1);
            // NERV LADUNG ABGELÖST: ein offenes Laden fällt nie an einen Tausch (`ankunftArt`) — sonst misst kein Boot je zu Ende
            if (U && U.steht == null && U.art === "laden" && art === "tausch")
                this._bruchMelden(`LADUNG ABGELÖST: das Laden fiel nach ${U.abgeloest} s an den Tausch ${(T && T.was) || "?"}, ohne dass die Seite stand — der Boot trägt keine Zahl (Schwelle 0, Cerny 2019: das Ladebild hält, bis der Ort steht; Täter: stamm/dirigent-takt.js ankunftArt)`); // prettier-ignore
            // die Uhr der Ankunft (`ankunftUhr`): das Laden ab der Herkunft der Welt (`_weltAnfang`), jede andere ab diesem Takt
            const uhr0 = AnazhRealm.ankunftUhr(art, jetzt, this._weltAnfang, performance.timeOrigin, Date.now());
            A = { art, welt, um: uhr0.um, t0: uhr0.t0, x: p.x, z: p.z, px: p.x, pz: p.z, reise, stufen: {}, max: {}, steht: null, tausch: T, ...(art === "tausch" && T ? { was: T.was } : {}) }; // prettier-ignore
            // DER NERV DER UHR (A17): der Ladeschirm, den ein Wechsel am Ort hob, trägt dessen Zeit — beginnt das Laden davor, misst es eine
            // Welt, die es nicht mehr gibt
            const zeuge = typeof document !== "undefined" && document.getElementById("ladeschirm");
            const vor = AnazhRealm.ankunftVorIhrerWelt(art, A.t0, zeuge && zeuge.dataset ? Number(zeuge.dataset.weltAnfang) : NaN); // prettier-ignore
            if (vor) this._bruchMelden(vor);
            // der Stand der Uhr des Pflanz-Gangs bei der Ankunft (`_pflanzUhrZeile` nennt den Zuwachs seither)
            A.pflanz0 = Object.assign({ wuerfe: 0, gaenge: 0, ms: 0, dazu: 0 }, this._pflanzUhr);
            L.push(A);
            if (L.length > AnazhRealm.ANKUNFT_GEDAECHTNIS) L.shift();
        }
        const s = +((jetzt - A.t0) / 1000).toFixed(1);
        // DIE LEUTE IM BLICK DER ANKUNFT (bewohner14, mensch.menge.bild S2): die Gesehenen jetzt (`_bewohnerGesehen`) und die Sekunde,
        // in der zuerst ANKUNFT_LEUTE_BLICK im Bild standen — gezählt, bis sie stehen (auch über `steht` hinaus: die Welt kann vor
        // ihren Leuten ruhen)
        if (A.leuteS == null && typeof this._bewohnerGesehen === "function") {
            A.leuteN = this._bewohnerGesehen();
            if (A.leuteN >= AnazhRealm.ANKUNFT_LEUTE_BLICK) A.leuteS = s;
        }
        // RUNDUM STEHT (ankunft3): die Sekunde, in der das Weltbild auch außer Blick nichts mehr offen trägt (`_weltbildLuecken(true)`,
        // dieselbe Frage wie der Nachlauf) — je ANKUNFT_VERLAUF.schrittS gefragt, auch nach `steht`: der Blick steht nach n s, der
        // Ring nach m s, und jeder liest, ob das Auge wartet oder nur der Ring. Gefragt erst, wenn der Blick steht (davor fragt der
        // Takt den Blick ohnehin), und nur im Fenster des Verlaufs (n · schrittS): eine Ankunft, deren Ring nie schließt, fragte
        // sonst je Sekunde für immer den ganzen Ring (Markt 7.12.: dirigent-takt 18,7–25,9 ms je Bild bei offener Ankunft)
        const V = AnazhRealm.ANKUNFT_VERLAUF;
        if (
            A.rundum == null &&
            A.steht != null &&
            st._weltbildDa &&
            s <= V.n * V.schrittS &&
            !(s - (A.rundumGefragt ?? -Infinity) < V.schrittS)
        ) {
            A.rundumGefragt = s;
            if (!this._weltbildLuecken(true).length) A.rundum = s;
        }
        // DIE NACHFÜLLER NACH `steht` (A16b): im selben Fenster des Verlaufs je schrittS gefragt — die Sekunde, in der sie schlossen
        if (A.steht != null) {
            // DER SCHLEIER FÄLLT MIT `steht` (A16b, EINE Quelle): liegt er über einer stehenden Ankunft, nennt ihn der Nerv einmal, und
            // die Uhr der Ankunft lässt ihn fallen — O(1), ein Blick auf das Element; der Wechsel der Welt hebt ihn für die NÄCHSTE
            // Ankunft (`_weltTausch`), die ihn mit ihrem `steht` fallen lässt
            if (!this._weltTausch && this._ladeschirmSteht()) {
                const b = AnazhRealm.ankunftSchleierHaelt(A.steht, true, A.art);
                if (b && A.schleierS == null) {
                    A.schleierS = s;
                    this._bruchMelden(b);
                }
                this._sprungVorhang = null;
                this._ladeschirmWeg();
            }
            if (st._weltbildDa && s <= V.n * V.schrittS && !(s - (A.nachGefragt ?? -Infinity) < V.schrittS)) {
                A.nachGefragt = s;
                this._ankunftNachTakt(A, this._ankunftOffen(o.leute), s);
            }
            return;
        }
        const Z = this._ankunftOffen(o.leute);
        this._halterStillUrteil(A, Z, s);
        this._ankunftNachTakt(A, Z, s);
        let leer = !!st._weltbildDa && !Z.sonst;
        for (const k of AnazhRealm.ANKUNFT_STUFEN) {
            const n = Z[k];
            if (n > (A.max[k] | 0)) A.max[k] = n;
            if (n) [A.stufen[k], leer] = [null, false];
            else if (A.stufen[k] == null) A.stufen[k] = s;
        }
        // DER VORHANG DES SPRUNGS FÄLLT (ankunft2, `_sprungVorhangZu`): in diesem Bild, wenn der Schirm steht — dieselbe Frage, dieselbe Zahl
        if (this._sprungVorhang) this._sprungVorhangZu(Z, jetzt);
        // DER TERM, DER DIE STUFE HIELT (ankunft1; Gebot 7): je Term die letzte Sekunde, in der er offen war, sein Meistes und sein
        // Halter in dieser Sekunde (`_ankunftOffen` → `terme`) — die Uhr nennt je Stufe den Term, der zuletzt schloss, mit seinem
        // Halter (`_ankunftStufenBild` → `halter`): nach einem Sprung liest jeder in einer Zeile, WAS die Ankunft hielt
        const TT = A.terme || (A.terme = {});
        for (const k in Z.terme) {
            const z = Z.terme[k];
            const t = TT[k] || (TT[k] = { s: 0, max: 0, halter: null, verlauf: [] });
            [t.s, t.halter] = [s, z.halter];
            if (z.n > t.max) [t.max, t.haltMax] = [z.n, z.halter];
            // DER VERLAUF DES TERMS (ankunft3): je ANKUNFT_VERLAUF.schrittS Sekunden seine Zahl [s, n], höchstens ANKUNFT_VERLAUF.n —
            // wann er fiel, wann er stand, ob eine Zelle allein ihn hielt (die Sekunde, in der er schloss, ist `s`)
            const V = t.verlauf;
            if (!V.length || s - V[V.length - 1][0] >= AnazhRealm.ANKUNFT_VERLAUF.schrittS) {
                V.push([s, z.n]);
                if (V.length > AnazhRealm.ANKUNFT_VERLAUF.n) V.splice(1, 1);
            }
        }
        if (leer) A.steht = s;
        else A.grund = Z.grund || W.grund || null;
    }
    // DER STILLE HALTER (ankunft2, A17, `halterStill`): je Term des Blicks — die Lücken des Weltbilds (`Z.still`) und die Leute und
    // Wagen (`Z.terme`) — ein ZEUGE, kein Richter: steht ein Halter `meldeS` still, nennt der Nerv ihn einmal beim Namen; die Stufe
    // bleibt offen, bis ihr Bild steht. Bis hier zog ihn ein Nachzieher nach 10 s an den Kopf der Schlange (`_ankunftZiehe`) und ab
    // 60 s gab ihn eine grobe Freigabe ohne Bild frei — beides fiel mit der Ursache: die Schlange der Karten ordnet je Bild der Schirm
    // (`karteRang`), und der Term der Bauten fragt den Kegel des Culls (`_stadtAusserKegel`). O(Terme) je Takt, nur solange sie offen ist
    // DIE NACHFÜLLER DER ANKUNFT (A16b, `ankunftNachUrteil`): je Stufe die Sekunde, in der ihr Nachfüller schloss (`A.nach`), ihr
    // Meistes, ihr Halter; der Nerv nennt einen Nachfüller, der HALTER_STILL.meldeS nach `steht` noch offen ist, einmal beim Namen
    _ankunftNachTakt(A, Z, s) {
        const N = Z.nach;
        if (!N) return;
        const B = A.nach || (A.nach = {});
        const offen = {};
        for (const k of AnazhRealm.ANKUNFT_STUFEN) {
            offen[k] = N[k] | 0;
            if (offen[k]) B[k] = null;
            else if (B[k] == null) B[k] = s;
        }
        const H = A.nachHalter || (A.nachHalter = {});
        for (const k in N.terme) H[k] = N.terme[k].halter;
        for (const k of AnazhRealm.ankunftNachUrteil(A, offen, s)) {
            const t = Object.keys(N.terme).filter((x) => AnazhRealm.ANKUNFT_TERME[x] === k);
            this._bruchMelden(`NACHFÜLLER OFFEN: die Stufe ${k} der Ankunft „${A.art}“ füllt ${Math.round(s - A.steht)} s nach dem ersten Bild noch nach — ${offen[k]} offen, es hält: ${t.map((x) => String(N.terme[x].halter).slice(0, 160)).join(" · ")} (Schwelle ${AnazhRealm.HALTER_STILL.meldeS} s; Unreal World Partition 2021: Nachfüller streamen, sie halten nicht; Täter: der Halter, gelesen in stamm/dirigent-takt.js _ankunftNachTakt)`); // prettier-ignore
        }
    }
    _halterStillUrteil(A, Z, s) {
        const H = A.still || (A.still = {});
        const G = AnazhRealm.HALTER_STILL;
        const urteile = (k, S) => {
            if (AnazhRealm.halterStill(H, k, AnazhRealm.halterZeichen(S.n, S.halter), s) !== "still!") return;
            const stufe = AnazhRealm.ANKUNFT_TERME[k];
            this._bruchMelden(`ANKUNFT STEHT STILL: ${stufe ? `die Stufe ${stufe}` : "das Bild"} der Ankunft „${A.art}“ hält der Term ${k} ${Math.round(s - H[k].ab)} s ohne Regung — es hält: ${String(S.halter || k).slice(0, 200)} (Schwelle ${G.meldeS} s, Deckel des ersten Weltbilds; Nielsen 1993: 10 s; Täter: der Halter, gelesen in stamm/dirigent-takt.js _halterStillUrteil)`); // prettier-ignore
        };
        // die Nachfüller (ANKUNFT_NACH) halten die Ankunft nicht — sie nennt nach `steht` der Nerv der Nachfüller (`_ankunftNachTakt`)
        for (const k in Z.still) if (AnazhRealm.ankunftHaelt(k)) urteile(k, Z.still[k]);
        for (const k in H) if (!Z.still[k] && !(k in Z.terme)) delete H[k]; // ein Term, der schloss, beginnt neu
    }
    // DER WALD DER ANKUNFT IST OFFEN (ankunft3; Gebot 7: die Ankunft kostet, was der Schirm am NEUEN Ort zeigt): die jüngste Ankunft
    // ist ein Sprung oder eine andere Welt, sie steht noch nicht, und ihre Stufe wald trägt im Blick noch Offenes. Bis hier war der
    // Blick eine Frage des ERSTEN Weltbilds allein (`_weltbildDa`): nach einem Sprung bekam der Pflanz-Bauer keine Scheibe des
    // Blicks, nur die Kappe vor der Frist und das Pflicht-Stück — an der Meister-Welt 7.12. an −2600 −7300 368 Gänge in 98 s
    // (3,75 je s, je Baum 0,60 ms), 865 Bäume im Blick offen, die Stufe wald nach 90 s nicht stehend. Leser: die Zeile des
    // Pflanz-Bauers und des Walds (`BAUER_BLICK.pflanz` · `.waldPlan`), die Kappe der Pflanzung (`_pflanzKappe`) und der EINE Rang
    // (`_blickRang`: der Blick zuerst in jeder Schlange).
    _ankunftWaldOffen() {
        return this._ankunftStufeOffen("wald");
    }
    // ist die Stufe `stufe` der letzten Ankunft (Laden, Sprung, Reise oder Welt — jede außer dem Tausch, dieselbe Wahl wie der Zoom
    // `_reiseZoomOben`) noch offen? Bis A162 fragte sie das Laden nie: der Blick des ersten Bilds wartete hinter dem Ring
    _ankunftStufeOffen(stufe) {
        const L = this._ankuenfte;
        const A = L && L[L.length - 1];
        return !!A && A.art !== "tausch" && A.steht == null && A.stufen[stufe] == null;
    }
    // ist die Stufe `stufe` offen und jede vor ihr (ANKUNFT_STUFEN) geschlossen? Ihr Blick-Bauer baut erst dann ohne Frist — sonst
    // nimmt er dem Boden den Lade-Takt (OMEN 13.12., kalter Sprung 0 0: boden 2,8 s ohne, 7–8,3 s mit den Bauten ohne Frist)
    _ankunftStufeDran(stufe) {
        if (!this._ankunftStufeOffen(stufe)) return false;
        const S = AnazhRealm.ANKUNFT_STUFEN;
        for (let i = 0; i < S.length && S[i] !== stufe; i++) if (this._ankunftStufeOffen(S[i])) return false;
        return true;
    }
    // je Stufe der Term, der sie am längsten hielt (der zuletzt schloss), mit Sekunde, Meistem und Halter — beim Meisten und
    // zuletzt (null: keiner ihrer Terme war offen)
    _ankunftHalter(A) {
        const H = {};
        const T = AnazhRealm.ANKUNFT_TERME;
        for (const [k, t] of Object.entries(A.terme || {})) {
            const stufe = T[k];
            // bei gleicher Sekunde nennt das Glied (`pflanzung.plan`) den Halter genauer als sein Term
            if (stufe && (!H[stufe] || t.s > H[stufe].s || (t.s === H[stufe].s && k.includes("."))))
                H[stufe] = { term: k, s: t.s, max: t.max, halter: t.halter, ...(t.haltMax !== t.halter ? { beimMeisten: t.haltMax } : {}) }; // prettier-ignore
        }
        return H;
    }
    // WAS DIE ANKUNFT IM BLICK NOCH OFFEN HAT (einheit13, same.entfaltung.schirm#1; Gebot 7 „die Welt ist eine FUNKTION, kein Sack“):
    // je Stufe (ANKUNFT_STUFEN) die Löcher der Terme des Weltbilds IM BLICK (`_weltbildLuecken`: der Ladeschirm wartet auf genau sie,
    // ANKUNFT_TERME ordnet jeden einer Stufe zu), die Leute im Blick (`_bewohnerBlickOffen`, `leute` der Takt reicht sie) samt den
    // Gesehenen, deren Leib nicht zeichnet, die Wagen (`_ankunftOhneVerkehr`); `sonst` die Terme ohne Stufe (Zeichnung, Licht),
    // `grund` der Satz des ersten Lochs. Die EINE Frage für die Uhr der Ankunft und jeden Wartenden der Tür (die Schau, das Ende der
    // Ableitung nach einem Tausch). Bis hier zählte die Uhr die Felder von `_weltOffen` (ANKUNFT_FELDER) — jede Schlange der GANZEN
    // Welt: `foundry` jeden Körper rundum, der Wald jede Zelle des Plans — und hielt jede Stufe, bis die Runde außer Blick fertig war:
    // Markt Daetert, Laden 6.12. 21:04 an der Meister-Welt, das Weltbild nach 64,1 s, die Stufen danach bei Bauten 94,2/128 ·
    // Wald 130,1 · Leute 144 · Boden 143,7 s, `steht` 151,2 s. Band: Unreal World Partition — eine Zelle lädt, weil eine Quelle des
    // Streamings sie verlangt, und nur `bBlockOnSlowLoading` hält das Spiel an; Cerny (Wired 2019): Schnellreise PS4 Pro 15 s → PS5 0,8 s
    _ankunftOffen(leute) {
        const st = this.state;
        // `terme`: je Term seiner Stufe die Zahl und sein Halter (die Zeile der Lücke, `halter` aus `_weltbildLuecken`, sonst ihr Satz)
        const Z = { boden: 0, bauten: 0, wald: 0, leute: 0, wagen: 0, sonst: 0, grund: null, terme: {} };
        // `zeilen`: die Zeilen der Lücken für die Stand-Zeile des Ladeschirms (der Vorhang des Sprungs, `_sprungVorhangZu`) — nicht
        // aufzählbar: jeder Leser, der die Antwort als Feld der Stufen liest (die Tür, die Schau), sieht sie nicht
        Object.defineProperty(Z, "zeilen", { value: [], enumerable: false });
        // `still`: je Term des Blicks (mit Stufe oder ohne) seine Zahl, sein Halter und sein Zeuge (das erste Ding, das ihn hält) — das
        // Urteil über den stillen Halter (`halterStill`, `_ankunftStufenTakt`) liest sie; nicht aufzählbar wie `zeilen`
        Object.defineProperty(Z, "still", { value: {}, enumerable: false });
        // `nach`: die Nachfüller (ANKUNFT_NACH) je Stufe und je Term — sie halten keine Stufe, `steht` wartet nicht auf sie; nicht
        // aufzählbar: ein Leser der Stufen (die Tür, ANKUNFT_OFFEN) sähe sonst ein offenes Feld
        Object.defineProperty(Z, "nach", { value: { boden: 0, bauten: 0, wald: 0, leute: 0, wagen: 0, werke: 0, terme: {} }, enumerable: false }); // prettier-ignore
        const pm = st.playerMesh;
        if (!pm) return Z;
        const T = AnazhRealm.ANKUNFT_TERME;
        const term = (k, n, halter) => {
            const N = AnazhRealm.ankunftHaelt(k) ? Z.terme : Z.nach.terme;
            const t = N[k] || (N[k] = { n: 0, halter });
            t.n += n;
        };
        const zaehle = (k, n, halter) => {
            if (AnazhRealm.ankunftHaelt(k)) Z[T[k]] += n;
            else Z.nach[T[k]] += n;
            term(k, n, halter);
        };
        for (const l of this._weltbildLuecken()) {
            if (T[l.term]) zaehle(l.term, l.n, l.halter || l.satz);
            else Z.sonst += l.n;
            const S =
                Z.still[l.term] || (Z.still[l.term] = { n: 0, halter: l.halter || l.satz, zeuge: l.zeuge || null });
            S.n += l.n;
            // die Glieder eines Terms (`teile`, die Pflanzung: plan · gang · saat · gesetzt) je als eigener Term seiner Stufe — sie
            // zählen nicht zur Stufe (die trägt der Term selbst), sie nennen nur, welches Glied ihn wie lange hielt
            if (l.teile) for (const k in l.teile) if (l.teile[k] > 0) term(l.term + "." + k, l.teile[k], l.halter);
            if (!Z.grund) Z.grund = l.satz;
            Z.zeilen.push(l.zeile);
        }
        const uhr = this._imTakt === true; // die Buch-Uhr: die Lücken und die Leiber je mit Namen (ankunft5)
        if (uhr) this._perfSenseLap("_weltbildLuecken");
        const gerendert = st.renderer && !st.renderer._isHeadlessNull;
        const blick = leute != null ? leute | 0 : gerendert ? this._bewohnerBlickOffen() : 0;
        if (blick) zaehle("blick", blick, `Leute im Blick ${blick} (siedlung-bewohner _bewohnerBlickOffen: Werk der Liste, Nah-Wahl, Ungeborene)`); // prettier-ignore
        let ohneLeib = 0;
        if (gerendert && this._bewohnerSiedlungen && st.creaturesHidden !== true)
            for (const S of this._bewohnerSiedlungen.values())
                for (const b of S.liste || []) if (b.gesehen && this._leibSchuldet(b)) ohneLeib++;
        if (uhr) this._perfSenseLap("_leibGezeichnet");
        if (ohneLeib) zaehle("zeichnet", ohneLeib, `Gesehene ${ohneLeib}, deren Leib nicht zeichnet (_leibGezeichnet)`); // prettier-ignore
        const wagen = this._ankunftOhneVerkehr(pm.position);
        if (wagen) zaehle("verkehr", wagen, `${wagen} städtische Siedlungen ohne Verkehr (_ankunftOhneVerkehr)`);
        // die Wege-Karte im Gang (A162): Äcker, Wege und Fluss-Band des Bodens stehen erst mit ihrem neuen Fenster
        const wege = this._wegeGangOffen();
        if (wege.n) zaehle("wege", wege.n, wege.halter);
        // die Werke der freien Entwürfe im Blick (A204) je Art ein Term mit den Namen ihrer Entwürfe — Nachfüller: der Vorhang wartet
        // nie auf sie, nur der Schuss (ausgabe-aufnahme `ankunft`, Stufe `werke`)
        const W = this._entwurfWerkeOffen();
        for (const art of AnazhRealm.ENTWURF_WERK_ARTEN)
            if (W[art]) zaehle("entwurf." + art, W[art], W.halter[art].join(" · "));
        return Z;
    }
    // DIE WERKE DER FREIEN ENTWÜRFE IM BLICK (A204, Glied 5 der Kette: die Maschine liefert das Bild): je Art — Ereignis · Linie ·
    // Fläche — die Zahl der offenen Werke, ihr Halter mit dem Namen des Entwurfs und je Entwurf seine Teile n von m (das Werk trägt
    // `teile`, samen-core entwurfWerkBauen; die Fläche ihren Stand). Bis hier zählte nur `_weltOffen` das Ereignis: an OMEN (16.12.,
    // 1532 48 -5340 --uhr 0.5) baute das Flusswerk 1,2 s im Werker, der Schuss ging nach 2 Takten mit dem einfachen Wasserband GRÜN.
    // Offen ist: der Rufer im Flug · Linie: baut im Werker, Loch im Grund, Fenster mit Lage ohne Werk · Fläche: Suche nicht fertig,
    // Güsse beim Werker. Ein toter Entwurf ist nie offen (er meldete seinen Bruch laut). Gelesen, nie geschrieben
    _entwurfWerkeOffen() {
        const O = { ereignis: 0, linie: 0, flaeche: 0, halter: { ereignis: [], linie: [], flaeche: [] }, je: [] };
        const teile = (T) => (T && T.m > 0 ? `${T.n | 0} von ${T.m | 0}` : "0 von ?");
        const offen = (art, n, wer, warum) => n > 0 && ((O[art] += n), O.halter[art].push(`${wer} ${warum}`));
        const E = this._ereignisLage;
        if (this._gelaendeFormLauf) offen("ereignis", 1, "Form", "im Flug (gelaende-boden _gelaendeFormRufen)");
        if (E && E.an) {
            offen(
                "ereignis",
                E.G ? 0 : 1,
                E.g,
                "läuft ohne Werk (samen-core entwurfLauf, Wirt studio-bruecke _ereignisLauf)"
            );
            O.je.push({ g: E.g, art: "ereignis", offen: !E.G, teile: teile(E.stand && E.stand.teile) });
        }
        if (this._linieLauf) offen("linie", 1, "Seiten der Linie", "im Flug (wasser-hydro _linieRufen)");
        // die Linie liest den EINEN Lauf (samen-core entwurfLauf): der Stand je Vorkommen, die Lage je Seite aus `_linieLage`
        const LS = this._linieEinLauf ? this._linieEinLauf.stand() : [];
        for (const R of this._linieLage ? this._linieLage.values() : []) {
            const V = LS.find((v) => v.g === R.g);
            const werk = V && V.G;
            const n = O.linie;
            if (V && V.baut) offen("linie", 1, R.g, "baut im Werker (samen-core entwurfLauf)");
            if (R.luecke) offen("linie", 1, R.g, `wartet auf den Grund unter dem Fenster ${R.fenster}`);
            if (R.lage && !werk && !(V && V.baut) && !(V && V.fehler)) offen("linie", 1, R.g, `Fenster ${R.fenster} mit Lauf ohne Werk`); // prettier-ignore
            if (werk || O.linie > n)
                O.je.push({ g: R.g, art: "linie", offen: O.linie > n, teile: teile(V && V.teile) });
        }
        for (const R of this._entwurfFlaeche ? this._entwurfFlaeche.values() : []) {
            if (R.tot) continue;
            const n = O.flaeche;
            if (!R.suche || !R.suche.fertig) offen("flaeche", 1, R.g, "sucht seine Zellen");
            if (R.wartet && R.wartet.size) offen("flaeche", R.wartet.size, R.g, `${R.wartet.size} Güsse beim Werker`);
            const T = R.stand && R.stand.teile && R.stand.teile.alle;
            O.je.push({ g: R.g, art: "flaeche", offen: O.flaeche > n, teile: T || "0 von ?" });
        }
        return O;
    }
    // die städtischen Siedlungen im Nah-Ring, deren Verkehr noch nicht steht (er entsteht mit ihrer Liste, `_tickBewohner`)
    _ankunftOhneVerkehr(p) {
        let n = 0;
        const nah = AnazhRealm.AUTO_SETTLEMENT ? AnazhRealm.AUTO_SETTLEMENT.nearM : 260;
        if (this._bewohnerSiedlungen)
            for (const S of this._bewohnerSiedlungen.values())
                if (S && S.plan && S.plan.staedtisch && !S.verkehr && Math.hypot(S.ox - p.x, S.oz - p.z) <= nah) n++;
        return n;
    }
    // das Bild der Ankünfte für die Tür (`/akt` ankunft, die Antwort von `umstellen`/`reload`/`tausch`): die jüngsten `n`, je
    // Stufe die Sekunde (null: noch offen) und das Meiste, das sie offen trug; die offene nennt den Grund der Ruhe; `leben` die Zahl
    // der Leiste jetzt (`_lebenZahl`: Menschen mit Leib, Tiere)
    _ankunftStufenBild(n = 2) {
        const jetzt = performance.now();
        const l = typeof this._lebenZahl === "function" ? this._lebenZahl() : null;
        const L = this._ankuenfte || [];
        // DAS GEDÄCHTNIS DER ANKÜNFTE (ankunft2, das Werkzeug jedes Machers an jedem Gerät): die jüngste trägt die früheren
        // (ANKUNFT_GEDAECHTNIS) je mit Art, Ort, `steht` (oder der Sekunde, in der die nächste sie ablöste) und je Stufe dem Term,
        // der sie hielt — dazu, was der gehaltene Ort jetzt hält, je Buch in MB (`_stromHaltBild`): was ein Sprung kostete und
        // was das Halten kostet, in EINER Lesung von `/akt.ankunft`
        const kurz = (A) => ({
            art: A.art,
            um: new Date(A.um).toISOString(),
            ort: [Math.round(A.x), Math.round(A.z)],
            steht: A.steht,
            rundum: A.rundum ?? null,
            ...(A.abgeloest != null ? { abgeloest: A.abgeloest } : {}),
            ...(A.was ? { was: A.was } : {}),
            ...(A.vorhang ? { gezeigt: A.gezeigt, gezeigtOffen: A.gezeigtOffen } : {}),
            hielt: Object.fromEntries(
                Object.entries(this._ankunftHalter(A)).map(([k, h]) => [k, `${h.term} ${h.s} s`])
            ),
        });
        const juengste = L[L.length - 1];
        return L.slice(-n).map((A) => ({
            art: A.art,
            ...(A.was ? { was: A.was } : {}),
            ...(A.abgeloest != null ? { abgeloest: A.abgeloest } : {}),
            um: new Date(A.um).toISOString(),
            ort: [Math.round(A.x), Math.round(A.z)],
            seitS: +((jetzt - A.t0) / 1000).toFixed(1),
            stufen: Object.fromEntries(AnazhRealm.ANKUNFT_STUFEN.map((k) => [k, A.stufen[k] ?? null])),
            max: A.max,
            steht: A.steht,
            // der Ring: die Sekunde, in der auch außer Blick nichts mehr offen war (null: noch offen)
            rundum: A.rundum ?? null,
            // die Nachfüller (A16b, ANKUNFT_NACH): je Stufe die Sekunde, in der sie schlossen (null: noch offen), und ihre Halter
            nach: A.nach || null,
            nachHalter: A.nachHalter || null,
            // DER VORHANG DES SPRUNGS (ankunft2, `_sprungVorhangZu`): die Sekunde des ersten gezeigten Bilds, was darin offen war (leer im
            // Soll), und der Sprung, der ihn hob — ohne Vorhang fehlt das Feld (der Schirm stand am neuen Ort schon)
            ...(A.vorhang ? { gezeigt: A.gezeigt, gezeigtOffen: A.gezeigtOffen, vorhang: A.vorhang } : {}),
            // (die Leute im Blick: n jetzt — bis ANKUNFT_LEUTE_BLICK stehen —, `s` die Sekunde, in der so viele zuerst im Bild standen)
            blick: { leute: A.leuteN ?? null, s: A.leuteS ?? null },
            // je Stufe der Term, der sie hielt, mit seinem Halter (`_ankunftHalter`)
            halter: this._ankunftHalter(A),
            // je Term, der offen war: [die letzte Sekunde offen, sein Meistes]
            terme: Object.fromEntries(Object.entries(A.terme || {}).map(([k, t]) => [k, [t.s, t.max]])),
            // je Term sein Verlauf [[s, n], …] (`ANKUNFT_VERLAUF`): wann er fiel und was zuletzt allein hielt
            verlauf: Object.fromEntries(Object.entries(A.terme || {}).map(([k, t]) => [k, t.verlauf || []])),
            ...(A.steht == null && A.grund ? { grund: A.grund } : {}),
            ...(l ? { leben: l.menschen + l.tiere } : {}),
            // das Laden der Seite in Gliedern (`_ladeGliederBild`): nur die Ankunft „laden“ trägt sie
            ...(A.art === "laden" && this._ladeGlieder ? { glieder: this._ladeGliederBild() } : {}),
            ...(A === juengste
                ? {
                      // was die Welt jetzt offen hält, je Feld mit Alter und Halter (`_weltOffenAlter`) — auch nach `steht`
                      offen: this._weltOffenAlterBild(),
                      // wie oft die Frage nach dem Stand je Bild neu rechnet und wessen Regung sie dazu bringt (`_standFrageZeile`)
                      frage: this._standFrageZeile(),
                      letzte: L.slice(0, -1).reverse().map(kurz),
                      gehalten: typeof this._stromHaltBild === "function" ? this._stromHaltBild() : null,
                  }
                : {}),
        }));
    }
    // das erste Haus ohne Hülle, auf das eine Liste wartet, beim Namen (Art, Same, Abstand zum Auge)
    _haeuserZeuge() {
        for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : [])
            if (!S.listeWerk && S.huellenOffen && S.huellenZeuge) {
                const e = S.huellenZeuge;
                const a = this._daseinAuge();
                const d = a && e.position ? Math.round(Math.hypot(e.position.x - a.x, e.position.z - a.z)) : "?";
                return `${this._foundryPresetForEntry(e) || e.type} #${e.seed >>> 0} in ${d} m`;
            }
        return "?";
    }
    // Die Fege-Takte mitten in ihrer Runde, beim Namen (`wartet`: auf ein Budget oder ein Asset, sonst gegangen/Runde) — null,
    // wenn jeder schläft.
    _standGeht() {
        let geht = null;
        if (this._standWache)
            for (const [n, t] of this._standWache.takte)
                if (t.leer < t.runde)
                    geht = `${geht ? `${geht}, ` : ""}${n} ${t.offen ? `wartet${t.warum ? ` (${t.warum})` : ""}` : `${t.leer}/${t.runde}`}`;
        return geht;
    }
    // Was die Welt noch baut: Foundry-Aufträge (wartend, im Flug, Antworten vor der Freigabe — auch die gehaltenen: Laub-Körper
    // vor dem Blatt-Atlas, das Buch vor dem Wirt, B3a), Chunks (schmutzig, im Bau) und der Wald (die Plan-Schlange, die
    // Pflanz-Gänge, die wartenden Pflanzungen, K69) und die Karten (die Schlange des Karten-Takts, wartend und backend bis
    // zur Lieferung in den Atlas), der Spiegel (die Aufträge des Spiegel-Felds bis zum Eintrag), die Felder (die Schuld der EINEN Bake-Uhr, `_weltBakeSchuld`), das Dorf (`_dorfOffen`), der Leib des Spielers (`leib`) und die Leiber der Bewohner,
    // deren Feld noch nicht gebacken ist (mit Bild, wer draußen ist — `_kzLeib` vorab, mensch.K2) — jede Linse liest SIE, nie
    // die Marken; wer „nichts offen" fragt, liest JEDES Feld.
    _weltOffen() {
        const f = this._foundry;
        const st = this.state;
        const o =
            this._weltOffenWert ||
            (this._weltOffenWert = {
                foundry: 0,
                chunks: 0,
                wald: 0,
                karten: 0,
                spiegel: 0,
                felder: 0,
                leiber: 0,
                dorf: 0,
                haeuser: 0,
                leib: 0,
                ankunft: 0,
                stau: 0,
                horizont: 0,
                blende: 0,
                huellen: 0,
                auge: 0,
                zeichnung: 0,
                tore: 0,
                alter: 0,
                wesen: 0,
                ereignis: 0,
            }); // je Takt, ohne Müll
        o.foundry = f
            ? (f.pending ? f.pending.size : 0) +
              (f.warte ? f.warte.length : 0) +
              (f.nachAtlas ? f.nachAtlas.length : 0) +
              (f.buch ? 1 : 0)
            : 0;
        o.foundry += this._foundryIngestQueue ? this._foundryIngestQueue.length : 0;
        // … und das Buch, das sich noch öffnet (`_foundryBuchOffen`, dieselbe Antwort wie `_weltbildFehlt`): ohne Faden und Buch
        // hat die Bibliothek noch keinen Auftrag — die Welt baut trotzdem
        o.foundry += this._foundryBuchOffen() ? 1 : 0;
        // … samt den Nähten im Faden (w4-b-boden2): Eintritte ohne Antwort (`_bodenImFlug`) und Teile, die der Takt noch anlegt
        o.chunks =
            (st.dirtyVoxelChunks ? st.dirtyVoxelChunks.size : 0) +
            (st.voxelMeshPending ? st.voxelMeshPending.size : 0) +
            (this._bodenImFlug | 0) +
            (this._bodenTeile ? this._bodenTeile.length : 0);
        // DER STAU IM FADEN (`_stauFelder`): sein Auftrag baut, bis die Felder ankamen (`_stauAn`) — bis ci-werk-wasser stand die
        // Welt, während er flog, und gate:werk-im-wasser D zählte den Stausee nach dem Reload vor seiner Antwort
        o.stau = this._stauImFlug ? 1 : 0;
        // DER HORIZONT IM FADEN (B2, `_fernRingRefresh`): bis jede bestellte Scheibe und jeder Edit-Auftrag des Fern-Rings
        // eingehängt ist und der Ring ganz steht — bis ci-wackler-zensus stand die Welt, während der Fern-Faden noch rechnete,
        // und die Saum-Wache ging ihre erste Runde nach dem Stand (gate:stand-takt FIXPUNKT · STUFE · GEHEN, CI unter Last)
        const fr = st.fernRing;
        o.horizont = fr
            ? fr.flug +
              (fr.editFlug | 0) +
              fr.einhaengen.length +
              fr.nachEdit.length +
              (fr.cursor < fr.totalVerts ? 1 : 0) +
              (fr.ready && !this._fernRingGeteilt(fr) ? 1 : 0) // die Teilung der Schale 0 im Fern-Faden (`_fernRingTeilung`)
            : 0;
        // DER FLUG IST DER FADEN (heil-horizont): zählt der Ring mehr Bestellungen im Flug, als der Fern-Faden trägt, ist eine
        // verloren — ein Neubestellen neben `_fernRingNeuBestellen` vergaß sie, und der Horizont stünde nie mehr (CI 40594858957:
        // „Horizont offen 1“, erst nach 3 729 Takten beim Deckel); laut am Ereignis, beim Namen
        // (die Scheiben rechnen auf den Ring-Bahnen, `_fernRingBahn`: der Flug zählt gegen die offenen Aufträge aller)
        let traegt = 0;
        if (fr && this._nebenFaeden)
            for (const name of AnazhRealm.fernRingBahnen()) {
                const f = this._nebenFaeden.get(name);
                traegt += f ? f.pending.size : 0;
            }
        if (fr && fr.flug + (fr.editFlug | 0) > traegt)
            this._bruchMelden(
                "HORIZONT: der Fern-Ring zählt eine Bestellung im Flug, die der Fern-Faden nicht trägt — ein Neubestellen neben `_fernRingNeuBestellen` vergaß sie"
            );
        // die Schlange des Walds, seine Pflanz- und Saat-Wartenden, und die frischen Taten, deren erste Stufe der Nachwuchs
        // noch malt (`_sukzessionNeu`: Narbe, Wiese, Streu und Wald der Asche) — gezählt mit jedem Blick-Leser (`_blickZahlen`)
        const blick = this._blickZahlen("_weltOffen");
        o.wald = blick._waldOffen;
        // … die Karten der Schlange ohne die im DRIFT des Jahrs (`_jahrDrift`, stoff-karte): ihre Schicht von eben zeichnet (karte-puls1)
        const zellen = this._kartenAtlas && this._kartenAtlas.zellen;
        o.karten = 0;
        for (const k of this._impostorBakeQueue || []) {
            const z = zellen && zellen.get(k);
            if (!z || z._jahrDrift !== true) o.karten++;
        }
        // DIE BLENDE DES EINTRITTS (w22-wald-geburt-heil, `aEin`): die Takte, bis die zuletzt eingetretene Karte eines Wurfs des
        // Felds ganz steht — endlich ab ihrem Eintritt, an keinem Auge; die Ruhe der Welt sieht erst die eingeblendete Karte
        const blende = (this._einBlendeBis | 0) - (st.weltTakt | 0);
        o.blende = blende > 0 && blende <= AnazhRealm.KARTEN_EINTRITT_TAKTE ? blende : 0; // eine neue Welt zählt neu
        // DER SPIEGEL IM FADEN (D10, `_spiegelFeldTakt`): bis jeder Auftrag des Spiegel-Felds gebacken und im Takt eingetragen ist
        // (wartend, im Flug, die Antwort vor ihrem Eintrag) — bis studios-heim-stand stand die Welt, während der Faden das Feld
        // noch backte (am Bach der Mess-Wiese 16 von 24 Aufträgen offen, als die Linse ihre Bilder schoss)
        const sf = st.spiegelFeld;
        o.spiegel = sf ? sf.auftraege.length + (sf.imFlug ? 1 : 0) : 0;
        o.felder = this._weltBakeSchuld();
        o.dorf = this._dorfOffen();
        // DIE HÄUSER OHNE HÜLLE (w28-huelle-kegel): eine Liste der Bewohner im Nah-Ring wartet auf die Hüllen ihrer Häuser
        // (`_bewohnerHuellenDa`) — bis jedes Haus sie trägt, steht die Welt nicht. Bis hier schwieg sie: das Start-Dorf stand mit
        // 11 von 18 Häusern ohne Hülle, „die Welt hat nichts mehr offen“ (bewohner, Null-Renderer)
        o.haeuser = 0;
        if (this._bewohnerSiedlungen)
            for (const S of this._bewohnerSiedlungen.values()) if (!S.listeWerk) o.haeuser += S.huellenOffen | 0;
        // DER LEIB DES SPIELERS (Lehre 13, Existenz vor Framerate): auf echter GPU gießt der Loop den Avatar erst, wenn seine
        // Vorlagen im Memo liegen (`_deferredAvatarSoul` → `applyPlayerSoul`) — bis dahin ist der Spieler der leere Anker, und
        // die Welt steht nicht (mensch.K1 Radeon: die Probe hielt den Anker, die Stadt lag 735 m vom Spieler)
        o.leib = st._deferredAvatarSoul ? 1 : 0;
        // DIE WESEN DES STANDS (w28-wesen-offen): seit w28-tiere-nach-bild kehren die Wesen eines geladenen Stands nach dem ersten
        // Weltbild wieder, Gattung für Gattung (`_tickBootPhase3`, `_ofenStandVorbau`) — und die Welt nannte sich ruhig, während sie
        // noch ausstanden: ihre Vorlagen zählten als Foundry-Aufträge, ihre Glieder im Leerlauf und der Vorbau ihrer Programme
        // nicht. `_weltSteht` gab ein Bild ohne die Tiere frei (Radeon an dc9eacb0: speicher.K4#2, das Bild nach dem Neuladen
        // 1,08 % anders; tiere.K3#2 ohne die Tiere) — dieselbe Klasse wie die Leute im Werk (`leute`). Offen ist jedes Wesen,
        // das noch aussteht (`_wesenAusstehend`); eine Welt, deren Tiere noch kommen, steht nicht.
        // DIE GEBURTEN DER FRISCHEN WELT SIND DIESELBE KLASSE: der Boot bestellt ihre ersten Tiere (`_bootDeferCreatures`), die
        // Boot-Phase 3 wirft sie nach dem Bild, einen Atem je Wurf — bis dahin stand die Welt ohne sie. EIN Feld zählt beide:
        // die Ausstehenden der Wiederkehr und die bestellten, noch nicht geworfenen Köpfe (`_geburtenAusstehend`). Ihr Satz nennt, worauf
        // der Ofen-Vorrat wartet oder woran er brach, beim Namen und Alter (`_ofenVorratWartet`, gtx-vorrat-laut).
        const aus = this._wesenAusstehend();
        o.wesen = (aus ? aus.length : 0) + this._geburtenAusstehend();
        // DIE HÜLLEN DER ANKUNFT (w4-ankunft-2, `_tickHuellenNach`): die Bäume, deren Hülle vor dem ersten Bild wartete, bis jeder
        // sie fühlt — bis dahin stößt kein Leib an ihnen; offen nur, die ein Leib fragt (`_huellenOffen`, w14-ankunft-weg): was
        // keiner fragt, baut niemand, die Welt steht ohne sie
        // DIE BUCH-UHR IN DER FRAGE (ankunft5): im Takt trägt jedes teure Feld seinen Namen (`_perfSenseLap`, wie die Blick-Leser
        // oben) — bis hier stand alles nach den Blick-Lesern als EIN Glied `_weltStandTakt` (Markt 4496 7.12.: 13,7–19 ms ohne Täter)
        const uhr = this._imTakt === true;
        if (uhr) this._perfSenseLap("_weltOffen");
        o.huellen = this._huellenOffen();
        if (uhr) this._perfSenseLap("_huellenOffen");
        o.auge = this._augeOffen(); // was am Auge, das zeichnet, noch in der Stufe eines anderen Auges steht (erleben.bild.kamera S1)
        if (uhr) this._perfSenseLap("_augeOffen");
        // DIE WELT STEHT, WENN SIE GEZEICHNET IST (w28-welt-steht): bis hier zählte jedes Feld GESETZTES (das Tor trägt seine Membran,
        // die Schlange ist leer), nie GEZEICHNETES — ein Bürger der Welt-Szene, dessen Pipeline der GPU-Prozess noch übersetzt, zeichnet
        // nicht (`_erstWartet` (3)), und die Welt durfte sich ruhig nennen. Gemessen an der Radeon mit der kalten Platte der GTX 1050
        // (die Ziel-Bilder der Tore 15 s später, `o.tore` unten): als die Membran endlich hing, hielt die Welt zuletzt dieses Feld —
        // „Zeichnung offen 1: Bild 1 (portal-membran)“ —, bis ihr Programm stand. EINE Quelle für beide Fragen:
        // die Liste des Bilds (`_bildWartet`, der Leser des ersten Weltbilds) und die Einmal-Renders, deren Pipeline noch entsteht
        // (`_einmalWartet`: Tafeln, Umgebung, Horizont-Karte, Spiegel — ihr Leser hält bis dahin den alten Stand)
        o.zeichnung = this._bildWartet().n + this._einmalWartet().n;
        // DAS FENSTER DES TORS WARTET AUF SEIN ZIEL (D8, `_tickPortalMembranes`): die Membran entsteht erst mit der Zeile ihrer Ziel-Welt
        // — nach dem ersten Weltbild die Karte, dann je Welt eine Datei von 1 MB (`_torZielBuendel`), der einzige Abruf eines Bilds der
        // Welt neben Foundry und Buch. Bis hier stand die Welt, während die Platte sie noch las: an der GTX 1050 (HDD, kalt) zeigte der
        // erste Schuss die Tore ohne Membran (bild:genesis@0.5 „portal-membran 0,0 %“ an zwei Zweigen, der zweite Start aus dem warmen
        // Cache 2,8 %); an der Radeon mit den Ziel-Bildern 15 s später (werkbank `start --abruf-verzug 15000 --abruf-muster
        // panorama`) stand die Welt über zehn Toren ohne Membran, derselbe Befund. Offen ist jedes wache Tor ohne Membran, dessen
        // Ziel kommt (benannt ohne Bild oder gebrochen: nie)
        o.tore = this._toreOffen();
        o.bau = st.bauSatzRaten ? st.bauSatzRaten.size : 0; // ein Bau-Bereich, der in Raten eintritt, steht noch nicht
        o.alter = this._werkeImSchirm(); // ein alterndes Werk im Schirm, dessen Körper noch kommt (der Rest altert im Blick)
        o.alter += this._entwurfOffen(); // ein Entwurf im Schirm, dessen Nähe noch kommt (A136, feld-dsl.js)
        o.alter += this._leichnamOffen(); // ein Leichnam im Schirm, dessen Leib noch kommt (C294, kreatur-leben.js)
        o.ereignis = this._entwurfEreignisOffen(); // der Rufer der Form im Flug, ein laufendes Ereignis ohne Werk (A155, studio-bruecke.js)
        // (der Fahrer am Steuer ist nicht offen: sein Leib gehört dem Wagen, kein Feld trägt ihn (`_verkehrEinsteigen`) — bis hier
        // zählte er für immer, die Welt einer Stadt mit Verkehr stand nie: z78, GTX, Messort stadt „offen leiber 4–6")
        // OFFEN IST, WER DRAUSSEN NOCH NICHT ZEICHNET (menge-steht): die EINE Antwort, ob ein Leib zeichnet (`_leibGezeichnet`
        // — nah sein Mesh, sonst der Satz der Menge, `_satz`). Bis hier fragte die Zählung das Feld (`_kzVersuch`), das seit
        // menge-voll-3 keinen Bewohner mehr trägt: jeder Leib draußen blieb offen, die Welt am Dorf stand nie (main f2250502)
        o.leiber = 0;
        if (this._bewohnerSiedlungen && st.renderer && !st.renderer._isHeadlessNull && st.creaturesHidden !== true)
            for (const S of this._bewohnerSiedlungen.values())
                for (const b of S.liste || []) if (this._leibSchuldet(b)) o.leiber++;
        if (uhr) this._perfSenseLap("_leibGezeichnet");
        // DIE LEUTE IM WERK (w4-linsen-b; mensch.K5#1, mensch.K1#1/K2#2 an 3ed95dcf GTX: „DER BAU STEHT NICHT: begegnung: die Leiber nach
        // 306 Takten — die Welt hat nichts mehr offen"): seit bewohner-takt rechnet das Werk der Liste (`listeWerk`: `_bewohnerListe`,
        // dann `_bewohnerStandPruefen`) mit Bild je Takt unter der EINEN Frist (`_bewohnerWerkTakt`) — an der Karte geht die Liste des Start-Dorfs über Hunderte
        // Takte, und die Welt nannte sich ruhig, während ihre Leute noch entstanden: jeder Deckel zählte die Takte als still und brach,
        // `_weltSteht` gab ein Bild ohne die Leute frei. Offen ist je Siedlung im Nah-Ring (dort geht ihr Werk, `_tickBewohner`) ihr
        // Werk samt seinem Rest (`listeRest`: Personen, Besuche, Stände, die es noch stellt) und je Kopf, wer noch geboren wird
        // (`leib` null; `false` heißt: ohne Leib) oder noch ankommt (`ankunft`).
        // DER LEIB IM RING (w28-leib-im-ring): geboren ist der STAND (die Hülle `b.leib`, Lage und Zahlen seines Baus) — den Leib
        // trägt nur, wen das Gesetz ihn tragen heißt (der Erste je Gestalt, solange er backt: er trägt ihn ab der Geburt; die
        // Nah-Wahl; der Fahrer im gezeichneten Wagen). Offen ist darum auch, wen die Nah-Wahl traf und der Deckel der Geburten
        // noch warten lässt (`S.leibOffen`, `_tickBewohner`) — EINE Definition von „die Leute stehen“: der Blick-Leser der Leute
        // (`_bewohnerBlickOffen`, bewohner2: das Werk zählt nur, wenn ein Haus seines Plans im Blick steht), derselbe, den die Frist
        // liest (`BLICK_OFFEN`). Bis takt1-blick zählte hier eine zweite Schleife jedes Werk im Nah-Ring ganz — der Markt Daetert
        // hielt die Welt mit `leute` 1 274 offen, auch wenn der Spieler von ihm fortsah.
        o.leute = st.renderer && !st.renderer._isHeadlessNull ? blick._bewohnerBlickOffen : 0;
        return o;
    }
    // DAS AUGE HAT NACHGELADEN (erleben.bild.kamera S1, `o.auge`): was am Auge, das zeichnet, noch in der Stufe eines ANDEREN Auges
    // steht — die Bäume der Streu im Kreis der Berührung um das lebende Auge (`_daseinAuge`, SCATTER.promoteM: dort ist jeder Baum
    // ein echter Eintrag, `_tickScatterStreaming` (3)), solange sie noch als Streu-Zelle stehen, und jeder Baum-Eintrag diesseits der
    // Verdeckungs-Grenze (OCCLUSION.occDist) um das Auge der Stufen (`_lodAuge`), der als Karte steht, wo seine Wahl am Abstand
    // (`_chooseLODForDistance`, mit Hysterese-Zustand und Sichthöhe wie `_archStufeUrteil`) eine feinere Stufe nennt. `je(art, ding)`
    // (optional) nimmt jedes. Bis hier wusste die Welt es nicht: die Sonde `bild` setzte die Kamera 86 m vom Spieler, die Welt
    // nannte sich nach 0 Takten angekommen, und 15 Streu-Bäume und 2 Baum-Einträge in 0–40 m vor der Kamera standen als Karte (Daetert,
    // Radeon 5.12.: die Kronen als verschmierte Lappen). Der Profi (Epic, UE5 World Partition, Doku 2025): „The state of a World
    // Partition cell is determined by nearby streaming sources“ — die Quelle folgt dem Pawn, `ForceUsingCameraAsStreamingSource`
    // legt sie auf die Kamera, die Kamera der Simulation ist selbst eine Quelle; Zelle 128 m, Lade-Reichweite 256 m um die Quelle.
    _augeOffen(je) {
        const st = this.state;
        const a = this._daseinAuge();
        const s = this._lodAuge();
        if (!a || !s) return 0;
        const M = this._augeOffenMemo || (this._augeOffenMemo = { v: [], n: 0 });
        // DIE STEHENDE WELT FRAGT IHR AUGE NICHT JE BILD (ankunft3, Gebot 7: die Kosten folgen Schirm und Änderung): die Antwort
        // ändert sich nur, wenn ein Auge wandert, ein Stempel die Welt, den Bau oder die Karte regt (`_weltRegt`, `_bauRegt`: jede
        // Stufe, jedes angedockte Asset) oder ein Eintrag, eine Streu-Region dazukommt oder geht. Bis hier trug der Schlüssel den
        // Takt der Welt: jeder Takt mit Bild lief alle Bau-Einträge durch (Markt Daetert 4496 7.12.: 13,8 ms der ersten Frage je
        // Takt, die zweite 0,01 ms; `_weltStandTakt` 15,1 ms je Bild bei stehender Welt, Scheibe 1,5 ms)
        // (das Auge auf den Meter: ein Atmen der Kamera ist kein Wandern)
        const v = [
            Math.round(a.x),
            Math.round(a.z),
            Math.round(s.x),
            Math.round(s.z),
            this._weltRegung | 0,
            this._bauRegung | 0,
            this._karteRegung | 0,
            st.architectures ? st.architectures.length : 0,
            st.scatterRegions ? st.scatterRegions.size : 0,
        ];
        if (!je && v.every((x, i) => x === M.v[i])) return M.n;
        const t0 = je ? 0 : performance.now();
        let n = 0;
        const SC = AnazhRealm.SCATTER;
        const [pr, regM] = [SC.promoteM, SC.regionM];
        const map = st.scatterRegions;
        for (let rx = Math.floor((a.x - pr) / regM); map && rx <= Math.floor((a.x + pr) / regM); rx++)
            for (let rz = Math.floor((a.z - pr) / regM); rz <= Math.floor((a.z + pr) / regM); rz++) {
                const reg = map.get(`${rx},${rz}`);
                for (const c of reg && Array.isArray(reg.cells) ? reg.cells : []) {
                    if (!c || !c.slots || !c.promotable || (c.x - a.x) ** 2 + (c.z - a.z) ** 2 > pr * pr) continue;
                    // was nie reift, wartet nicht (`_streuBaumStufen`: die Foundry kennt die Art, die Zelle bleibt Streu)
                    if (this._scatterIsCellPromoted(c.x, c.z, c.layer) || !this._streuBaumStufen(c)) continue;
                    n++;
                    if (je) je("streu", c);
                }
            }
        // DIE FRAGE GEHT DIE WACHE UND DIE NÄHE, NIE DEN BESTAND (ankunft5, Gebot 7: die Kosten folgen Schirm und Änderung, nie der
        // Weltgröße). Die Antwort kann sich am lebenden Markt je Bild ändern — der Cull wirkt je Gang, die Stufen-Wahl liest nach
        // (`_bauRegt` 2–4 × je Bild) —, also muss die Frage billig sein, wenn sich etwas REGT, nicht nur bei toter Welt. Bis hier ging
        // jede Neurechnung alle Einträge des Bestands: Markt Daetert 4496 7.12. bei Tag 14 681 Einträge, 12,7–19 ms je Bild,
        // `_weltStandTakt` 13,7–15,4 ms. Jetzt fragt sie nur, wer die Antwort tragen KANN:
        //   · das Karten-Ding ohne Bild diesseits seines Rands — der Cull hält genau sie in seiner Wache (`_cullWache`: wach oder auf
        //     seiner Zusage schlafend); ein Schläfer im Eimer des Wegs liegt jenseits seines Rands, bis der Weg des Auges ihn weckt
        //     (Eimer CULL_EIMER_M 2 m > Anker des Gangs STAND_RAND_FERN_M 1 m), und jeder Schreiber seiner Stufe weckt ihn (`_cullWecken`);
        //   · der Baum in der Fernstufe diesseits der Verdeckungs-Grenze (OCCLUSION.occDist) — die Plätze des Blocker-Netzes um das Auge
        //     (`_blockerUmPlatz`, Zellen BLOCKER_ZELLE m, samt Riesen-Zelle und Bewegern).
        // Gemessen an der 4496 (derselbe Augenblick, dieselbe Antwort): Bestand 19,05 ms ↔ Wache 254 + Nähe 55 Einträge 0,31 ms.
        // Profi: Nystrom, Game Programming Patterns (2014), „Spatial Partition“ — die Frage liest nur die Zellen um den Ort, ihre
        // Kosten hängen an der Dichte dort, nicht an der Zahl der Objekte der Welt.
        const R = AnazhRealm.OCCLUSION.occDist;
        const ferne = this._ankunftsFerne();
        const K = this._cullWache();
        // DAS KARTEN-DING DIESSEITS SEINES HORIZONTS OHNE BILD (`_archImBild`): der Cull bestellt es am Auge der Stufen, sobald es
        // diesseits seines Rands steht (`tickArchitectureCulling`, die Reihe `nahOffen`) — bis sein Bild steht, hat das Auge
        // nicht nachgeladen. Bis hier zählte das Auge nur die Streu und die Karte, die feiner wählen sollte: die Tür schoss an
        // der lebenden Welt, ehe der Cull an der neuen Kamera ging (Daetert 5.12., Radeon: 11 Tür-Bilder, die Lücke der Bäume
        // bis 23 %, am Spieler 91 von 91 gezeichnet). Der Wagen des Verkehrs zählt als Wagen (`_standbildLuecke`).
        for (const menge of [K.wach, K.schlaefer])
            for (const e of menge)
                if (
                    e &&
                    e.position &&
                    !e._verkehrWagen &&
                    !this._archIsRendered(e) &&
                    this._archKartenPreset(e) &&
                    Math.hypot(e.position.x - s.x, e.position.z - s.z) <= this._archKartenHorizont(e) &&
                    !this._archImBild(e)
                ) {
                    n++;
                    if (je) je("karte", e);
                }
        // DER BAUM, DER FEINER WÄHLEN SOLLTE (gezeichnet, also nie ein Karten-Ding oben)
        const nah = M.nah || (M.nah = []);
        nah.length = 0;
        this._blockerUmPlatz(s.x, s.z, R, nah);
        for (const e of nah) {
            if (!e || !e.position || !this._archIsRendered(e)) continue;
            if (!(e._lodLevel >= 2) || e._occluded === true || !this._archStufeWaehlt(e)) continue;
            const d = Math.hypot(e.position.x - s.x, e.position.z - s.z);
            if (d > R || !e._lodSpecies || !Number.isFinite(e._lodVariantIndex)) continue;
            const visH = this._lodTreeVisHeight(e);
            if (visH === null) continue; // die Höhen-Stufe lädt: die Bauten der Foundry halten die Welt (`o.foundry`)
            const zustand = e._lodAmAbstand === true && ferne <= 1 ? e._lodLevel : undefined;
            // die Stufe misst in 3D (`_stufeAbstand`, wuchs5) wie die Wahl der Stufen, der Ring in XZ
            if (this._chooseLODForDistance(this._stufeAbstand(d) * ferne, e._bruecke ? undefined : zustand, visH) >= 2)
                continue;
            n++;
            if (je) je("baum", e);
        }
        const gingen = K.wach.size + K.schlaefer.size + nah.length;
        nah.length = 0;
        if (!je) {
            this._standFrageZaehlt("auge", v, M.v, performance.now() - t0, gingen);
            [M.v, M.n] = [v, n];
        }
        return n;
    }
    // DIE NEURECHNUNGEN DER FRAGE NACH DEM STAND (ankunft5, das Werkzeug jedes Machers): je Frage von `_weltOffen` mit Gedächtnis,
    // wie oft sie je Bild neu rechnet, was sie dabei ging, ihre ms und WAS sich regte (das erste Glied ihres Schlüssels, das wechselte)
    // — gefaltet je STAND_FRAGE_MS, gelesen von `/akt.ankunft.frage` und der Strömung jedes Tauschs (`_standFrageZeile`). Wessen
    // Regung die Welt je Bild neu fragen lässt, steht so beim Namen.
    _standFrageZaehlt(frage, v, alt, ms, gingen) {
        const F =
            this._standFrageZahl || (this._standFrageZahl = { t0: performance.now(), bilder: 0, je: {}, letzt: null });
        const Q = F.je[frage] || (F.je[frage] = { neu: 0, ms: 0, gingen: 0, grund: {} });
        const i = v.findIndex((x, k) => x !== alt[k]);
        const g = i < 0 ? "erste Frage" : AnazhRealm.STAND_FRAGE_GLIEDER[frage][i];
        Q.neu++;
        Q.ms += ms;
        Q.gingen += gingen;
        Q.grund[g] = (Q.grund[g] | 0) + 1;
    }
    // ein Bild der Welt (der Takt mit Bild, `_weltStandTakt`): je STAND_FRAGE_MS falten die Zähler zu „je Bild“
    _standFrageBild() {
        const F =
            this._standFrageZahl || (this._standFrageZahl = { t0: performance.now(), bilder: 0, je: {}, letzt: null });
        F.bilder++;
        const jetzt = performance.now();
        if (jetzt - F.t0 < AnazhRealm.STAND_FRAGE_MS) return;
        const b = F.bilder;
        const r1 = (x) => Math.round(x * 100) / 100;
        F.letzt = { bilder: b, je: {} };
        for (const k in F.je) {
            const Q = F.je[k];
            const gruende = Object.entries(Q.grund).sort((x, y) => y[1] - x[1]);
            F.letzt.je[k] = { neu: r1(Q.neu / b), ms: r1(Q.ms / b), gingen: Math.round(Q.gingen / Math.max(1, Q.neu)), grund: gruende.map(([g, n]) => `${g} ${r1(n / b)}`).join(", ") }; // prettier-ignore
        }
        [F.t0, F.bilder, F.je] = [jetzt, 0, {}];
    }
    // die Zeile der Frage (null vor dem ersten Fenster): „FRAGE je Bild · auge 2,9 neu (Bau-Regung 2,9) · 0,31 ms · 309 gegangen“
    _standFrageZeile() {
        const L = this._standFrageZahl && this._standFrageZahl.letzt;
        if (!L) return null;
        const z = (x) => String(x).replace(".", ",");
        const teile = Object.entries(L.je).map(([k, q]) => `${k} ${z(q.neu)} neu${q.grund ? ` (${q.grund.replace(/\d+\.\d+/g, z)})` : ""} · ${z(q.ms)} ms · ${q.gingen} gegangen`); // prettier-ignore
        return `FRAGE je Bild · ${teile.length ? teile.join(" | ") : "keine Neurechnung"} (über ${L.bilder} Bilder)`;
    }
    // DER OFFENE WALD (`o.wald`, die EINE Zählung): die Schlange des Walds, seine Pflanz- und Saat-Wartenden, die Würfe der
    // Pflanz-Schlange und der Nachwuchs der frischen Taten — Leser: der Stand (`_weltOffen`) und die Frist (`_fristStellen`)
    _waldOffen() {
        const st = this.state;
        return (
            (this._sukzessionNeu ? this._sukzessionNeu.length : 0) +
            (this._waldPlanSchlange ? this._waldPlanSchlange.size : 0) +
            (this._waldPflanzWarten ? this._waldPflanzWarten.size : 0) +
            (this._saatOffen ? this._saatOffen.size : 0) +
            (st.pendingVegSpawns ? st.pendingVegSpawns.length : 0)
        );
    }
    // DIE OFFENE ARBEIT IM BLICK (`AnazhRealm.BLICK_OFFEN`): der Name des ersten Blick-Lesers, der offene Arbeit zählt, sonst null —
    // Leser: die Frist (`_fristStellen`: ihr ganzes Soll im Bild-Takt, das Soll im Zwischen-Takt), ihr Buch nennt ihn (`T.blick`)
    // DER BLICK DES STANDS (takt2, Gebot 7): die Frist liest den Blick der letzten Lesung des Stands (`_weltOffen`, am Ende jedes Takts
    // `_weltStandTakt`), EINMAL — nur wer nach ihr fragt, ohne dass seither einer las (eine Aufgabe außer dem Takt, der erste Takt),
    // zählt neu. Bis hier zählte jede Frist jeden Leser selbst, der Stand danach noch einmal, der Preis je Sekunde dazu: Markt
    // Daetert (Meister-Welt 6.12., ≈ 300 Leute) 2,5 Zählungen der Leute je Takt zu 0,67 ms
    _blickOffen() {
        const Z = this._weltOffenBlick;
        if (!Z || !Z.frisch) this._blickZahlen("_fristStellen");
        this._weltOffenBlick.frisch = false;
        return this._weltOffenBlick.erster;
    }
    // jeder Blick-Leser zählt einmal (`zahl` je Name), `erster` nennt den ersten mit offener Arbeit, `frisch` bis die Frist ihn las;
    // im Takt schließt die Buch-Uhr die Arbeit davor als `vor` und jeden Leser beim Namen (sein Buch, `_buchVon`) → `zahl`
    _blickZahlen(vor) {
        const Z = this._weltOffenBlick || (this._weltOffenBlick = { zahl: {}, erster: null, frisch: false });
        const uhr = this._imTakt === true;
        if (uhr) this._perfSenseLap(vor);
        Z.erster = null;
        for (const m of AnazhRealm.BLICK_OFFEN) {
            const n = (Z.zahl[m] = this[m]());
            if (uhr) this._perfSenseLap(m);
            if (Z.erster === null && n > 0) Z.erster = m;
        }
        Z.frisch = true;
        return Z.zahl;
    }
    // DIE EINMAL-RENDERS IM BAU (der zweite Teil von `o.zeichnung`): je Einmal-Render (sein Schlüssel in `einmalWarte` der
    // Erst-Zeichnung), dessen Pipeline noch entsteht (`offen` der Warteschlange) — bis sie steht, hält sein Leser den alten Stand
    // (`_einmalRender`); steht sie oder fiel sie ab, zählt er nicht mehr. Der Zeuge ist sein Etikett.
    _einmalWartet() {
        const E = this._erstZeichnung;
        let n = 0;
        let zeuge = null;
        if (E && E.einmalWarte)
            for (const ps of E.einmalWarte.values())
                for (const p of ps)
                    if (E.offen.has(p)) {
                        if (!n++)
                            zeuge = {
                                programm: String(E.namen.get(p) || "ein Einmal-Render").replace("renderPipeline_", ""),
                            };
                        break;
                    }
        return { n, zeuge };
    }
    // Wer die Zeichnung offen hält, beim Namen (der Grund der Ruhe, `_weltStandTakt`, und die Akte des Offenen)
    _zeichnungZeuge() {
        const b = this._bildWartet();
        const e = this._einmalWartet();
        return `${b.n ? `Bild ${b.n} (${b.zeuge.programm})` : ""}${b.n && e.n ? " · " : ""}${e.n ? `Einmal ${e.n} (${e.zeuge.programm})` : ""}`;
    }
    // Die Tore, deren Fenster noch kommt (`o.tore`): je wachem Tor des Rings (`_portalMembranes`) ohne Membran, dessen Ziel-Welt eine
    // Zeile bekommt — sie ist noch nicht gefragt, im Abruf, oder steht und der Bau folgt im nächsten Gang des Rings
    _toreOffen() {
        const reg = this._portalMembranes;
        if (!reg || !reg.size) return 0;
        const Z = this._torZielAtlas;
        let n = 0;
        for (const rec of reg.values()) {
            if (rec.mesh || rec.wach === false) continue;
            const meta = this._torZielWelt(rec.entry);
            const z = meta && Z ? Z.welten.get(meta.world) : null;
            if (meta && !(z && (z.ohne || z.fehler))) n++;
        }
        return n;
    }
    // DIE AKTE DES OFFENEN (w19-gang-hitch, Nacharbeit): was die Welt offen hält, beim Namen seiner Schlange — der Wald je Schlange
    // (Saat mit Probe und Flug, die Würfe samt denen außer dem ersten Blick), die Karten (Stand jeder Zelle der Schlange: gebacken,
    // gescheitert, neu, die Frage an die Platte; die halbe Karte der Bühne), das Weltbild mit seinen Lücken und der Hunger jedes
    // Bauers der Frist (`_bauFrist`: jetzt / längster). Leser: jede Wand, die auf das Wort wartet und es nicht bekommt (welt-boot
    // `__weltStehtNach`, der Deckel) — bis hier nannte sie „Wald offen 116" (CI z289 · z292 · z293, an keinem Rechner sonst).
    _weltOffenAkte() {
        const [st, at] = [this.state, this._kartenAtlas];
        const S = this._saatOffen ? [...this._saatOffen.values()] : [];
        const P = st.pendingVegSpawns || [];
        const zelle = (k, z = at && at.zellen.get(k)) =>
            k +
            ":" +
            (z ? `${z.gebacken ? "g" : ""}${z.gescheitert ? "x" : ""}${z._weltNeu ? "n" : ""}p${z._platte}` : "?");
        const o = at && at.offen;
        const n = (x) => (x ? x.size | 0 || x.length | 0 : 0);
        return (
            `Wald: Saat ${S.length} [${S.slice(0, 4).map((c) => `${c.cx},${c.cz} i${c.i}${c.flug ? " flug" : ""}`)}] · Plan ` +
            `${n(this._waldPlanSchlange)} · Pflanz-Warten ${n(this._waldPflanzWarten)}` +
            // der Ort, auf den der Wald zuletzt wartete (`_ortInArbeit`), und ob sein Takt lebt (`_dorfTaktLebt`)
            (n(this._waldPflanzWarten) && this._waldWartetAmOrt
                ? ` (zuletzt am Ort ${this._waldWartetAmOrt}, Dorf-Takt ${this._dorfTaktLebt() ? "lebt" : "ruht"})`
                : "") +
            ` · Würfe ${P.length} (außer Blick ` +
            `${P.filter((t) => t && !this._rangImErstenBlick(this._foundryAuftragD2(t.position))).length}) · Nachwuchs ` +
            `${n(this._sukzessionNeu)} · Karten: ${(this._impostorBakeQueue || []).map((k) => zelle(k))} · halbe ` +
            `${o ? `${o.z.key} r${o.r} v${o.v | 0}${o.frage ? " frage" : ""}` : "-"} · Wesen des Stands ${n(this._wesenAusstehend())} · Geburten ${this._geburtenAusstehend()} · Leine ${this._gpuLeineStraff()} · Zeichnung ${this._zeichnungZeuge() || "ganz"} · Tore ohne Fenster ${this._toreOffen()} · Auge ${this._augeOffen()} · Weltbild ` +
            `${st._weltbildDa ? "da" : `fehlt: ${this._weltbildFehlt()}`} · Lade-Takt ${this._ladeTakt()} · Frist ` +
            `${this._bauFristOhneEnde() ? "ohne Ende" : "im Takt"} · Hunger ${[...(this._bauHunger || [])].map(([k, h]) => `${k} ${h.hunger}/${h.satt}`)}` +
            ` · nach der Frist ${[...(this._bauHunger || [])].filter(([, h]) => h.nachMax > 0).map(([k, h]) => `${k} ${h.nachMax.toFixed(1)} ms`)}`
        );
    }
    _weltSteht() {
        const W = this._weltStand;
        if (!W || W.ruhe < AnazhRealm.WELT_STEHT_TAKTE) return false;
        // live: eine Regung oder ein Auftrag seit dem letzten Takt (der Loop ruht, ein Bild weckte) zählt sofort
        if ((this._weltRegung | 0) !== W.welt || (this._bauRegung | 0) !== W.bau || (this._karteRegung | 0) !== W.karte)
            return false;
        // DER SCHIRM WECHSELTE seit dem letzten Takt (w28-probe-schirm; das Fenster, die Pixel-Kappe — `_schirmMessen` folgt dem
        // Ereignis sofort): jede Stufen-Wahl liest seine Zeilen (`_standStempel`) und wählt erst im nächsten Takt — bis dahin steht
        // die Welt nicht. Bis hier stand sie: die Werkbank lebt in 640 × 360, stellt das Fenster für das Bild auf 1920 × 1080, und
        // der Schuss ging ohne einen Takt (GTX 1050, Dorf: 10 von 50 Bewohnern als Feld-Kapseln bis 6,6 m ans Auge, 192
        // Bildpunkte hoch — die Grenze des Felds bei 64 px von 360 Zeilen statt bei 19,8 m; jedes Probe-Bild zeigte so die Stufen
        // eines Drittel-Schirms).
        if (this._schirm().wahl !== W.wahl) return false;
        const o = this._weltOffen();
        for (const k in o) if (o[k]) return false; // jedes Feld, ohne Müll je Takt
        // DER SPRUNG DES ANKERS: stand die Kamera einer Sonde (das Auge der Stufen, `_lodAuge` setzt es neu) oder der Spieler seit
        // dem letzten Takt woanders, ginge jeder Fege-Takt, der dort an seinem Anker fegte, im nächsten eine Runde — bis dahin
        // steht die Welt nicht (tiere.K1: der Schuss 43 m quer zum Spieler zeichnete den Mammut 14 m vor dem Auge als Karte)
        this._lodAuge();
        // DAS FREIE AUGE DREHTE (erleben.bild.kamera S1): in der freien Sicht ist die Kamera das Auge — drehte sie seit dem letzten
        // Gang des Haus-Culls über seinen Rand (`_stadtKegelGedreht`, die EINE Frage des Cull-Takts), bestellen die Häuser, die
        // ins Bild kamen, erst im nächsten Gang: bis dahin steht die Welt nicht (unter einem Rig setzt es die Kamera vor dem Gang)
        if (this.state.cameraMode === "frei" && this._stadtKegelGedreht(this._stadtKegelNeu())) return false;
        for (const t of this._standWache ? this._standWache.takte.values() : [])
            if (
                t.pos &&
                t.anker &&
                t.takt >= W.takte - 1 &&
                (t.pos.x - t.anker.x) ** 2 + (t.pos.y - t.anker.y) ** 2 + (t.pos.z - t.anker.z) ** 2 > t.rand * t.rand
            )
                return false;
        return !this._standGeht();
    }

    // ═══ DIE GPU-LEINE ═══
    // WebGPU lässt die CPU beliebig viele Frames vorauslaufen: gemessen 04.10. (echte GPU, Radeon 890M, Mess-Wiese,
    // Regler voll) war ein Frame erst 600 ms nach dem CPU-Ende auf der GPU fertig (≈ 10 Frames in der Schlange) —
    // jede Eingabe sah der Spieler 0,6 s später. Die Leine hält höchstens GPU_FRAMES_IM_FLUG Frames unterwegs: ist
    // sie gespannt, rechnet der Takt (Simulation, Eingabe, Streaming), schickt aber nichts an die GPU. Der EINE
    // Zähler lebt an diesem Chokepoint (Frei-Prüfung am Anfang des Takts — seine Phase, B3 —, Anmelden nach den Submits).
    // Headless (kein Device): immer frei, byte-alt.
    _gpuLeineQueue() {
        const r = this.state.renderer;
        return r && !r._isHeadlessNull && r.backend && r.backend.device ? r.backend.device.queue : null;
    }
    _gpuLeineFrei() {
        // DER VORHANG DES SPRUNGS (ankunft2, `_sprungVorhangWache`) steht VOR der Frage nach dem Bild — sie ist die Phase des Takts:
        // das erste Bild am neuen Ort ist schon ein Lade-Bild (`_ladeBildFaellig`). Gerufen hier, im Glied der Phase (der Leib
        // `_loopLeib` ist seit A136 eine Methode, ein Tausch erreicht ihn wie jedes Glied)
        this._sprungVorhangWache();
        this._perfSenseLap("_sprungVorhangWache");
        const L =
            this._gpuLeine ||
            (this._gpuLeine = {
                imFlug: 0,
                gerendert: 0,
                ausgesetzt: 0,
                sammelMs: 0,
                versuch: false,
                erledigt: 0,
                erledigtMs: null,
                haeltSeit: null, // unter dem Ladeschirm: seit wann die Leine das Bild einer offenen Bau-Schuld hält
                gehaltenMs: 0, // die gehaltene Zeit bis zum fälligen Bild — sein Bau-Guthaben (`_ladeBildFaellig`)
                haelt: false, // die Leine hielt den Takt der gespielten Welt: sein Bild geht am freien Platz (`_gpuLeineNachholen`)
                nachgeholt: 0, // … so viele Bilder gingen dort
            });
        L.versuch = false;
        const E = this._erstZeichnung;
        if (this._gpuLeineStraff()) {
            L.ausgesetzt++;
            // die gespielte Welt hält ihr Bild bis zum freien Platz (`_gpuLeineNachholen`); unter dem Ladeschirm taktet das Lade-Bild
            if (!this._ladeTakt()) L.haelt = true;
            // DIE LEINE HÄLT DAS BILD, WÄHREND EIN BAU WARTET (`ladeSchuld`): ihre Zeit wird das Guthaben des Baus (`_ladeBildFaellig`)
            if (E && E.ladeSchuld === true && L.haeltSeit == null) L.haeltSeit = performance.now();
            return false;
        }
        L.haelt = false; // der Takt zeichnet selbst — kein Bild am freien Platz mehr fällig
        if (L.haeltSeit != null)
            [L.gehaltenMs, L.haeltSeit] = [(L.gehaltenMs || 0) + performance.now() - L.haeltSeit, null];
        if (!this._ladeBildFaellig(L)) return false;
        L.versuch = true;
        return true;
    }
    // DAS BILD DES LADESCHIRMS (K60-2): unter dem Ladeschirm (`_ladeTakt`) zeigt kein Frame die Welt, und keine Lücke des ersten
    // Weltbilds schließt erst im Bild (`_weltbildLuecken`: Boden, Horizont, Buch, Bauten, Pflanzung, Streu und Karten stehen im
    // Takt und in den Fäden, das Panorama rechnet seine eigene GPU-Arbeit). Ein Lade-Takt schickt sein Bild darum nur, wenn es
    // fällig ist: alle LADE_BILD_MS — die Erst-Zeichnung baut die Knoten der neuen Stoffe und stößt ihre Pipelines an, lange
    // bevor das Bild steht — und sobald am Anfang des Takts keine Lücke mehr fehlt: der Takt trägt dann das ganze Spiel vor
    // dem Bild, nach dem `_ankunftsBild` urteilt (eine Lücke, die erst im Takt schließt, zeichnet der nächste). Radeon kalt
    // zeichnete jeder Lade-Takt (3,3 s Render bis zum Bild, K602/p2.cpuprofile), die Erst-Zeichnung trug davon ~1,6 s.
    // DIE SCHULD DER ERST-ZEICHNUNG (w19-ankunft-takt): wartete im letzten Bild ein Knoten-Bau auf die Frist (`ladeSchuld`), ist das
    // Bild jedes zweiten Takts fällig, bis sie getilgt ist — die Bauten verteilen sich über die Takte, statt eine Aufgabe zu halten.
    // DIE GEHALTENE ZEIT IST DAS GUTHABEN (`ladeGuthaben`, `_knotenRate`): hielt die GPU-Leine das Bild, während die Schuld offen
    // war (`gehaltenMs`, `_gpuLeineFrei`), baut das fällige Bild so lange — der Bau wartete auf die GPU, nie auf den Faden
    // (swiftshader, CPU ×4: 11 Lade-Bilder in 15 s, die Leine 797-mal gespannt, der Haupt-Faden 2,3 s von 15 s belegt).
    _ladeBildFaellig(L) {
        if (!this._ladeTakt()) return true;
        const jetzt = performance.now();
        const E = this._erstZeichnung;
        const schuld = !!E && E.ladeSchuld === true && L.ladeVorher !== true;
        if (
            schuld ||
            jetzt - (L.ladeBild || -Infinity) >= AnazhRealm.LADE_BILD_MS ||
            this._weltbildLuecken().length === 0
        ) {
            if (E) [E.ladeGuthaben, E.ladeSchuld] = [L.gehaltenMs || 0, false];
            L.gehaltenMs = 0;
            L.ladeBild = jetzt;
            L.ladeVorher = true;
            return true;
        }
        L.ladeVorher = false;
        L.ladeAus = (L.ladeAus || 0) + 1;
        return false;
    }
    // Gespannt: GPU_FRAMES_IM_FLUG Arbeiten unterwegs. Jede GPU-Arbeit des Takts fragt dieselbe Zahl — das Bild, die Tafeln
    // des Himmels samt Horizont-Karte (`_atmoTakt`) und die Umgebung (`_ensureSkyEnvironment`), die das Bild des Takts mit
    // anbindet, und die Karte, diese bei ihrem Beginn (`_tickKarteWelt`: ihre Hebungs-Ringe folgen ohne neue Frage) (S2b: die Karte backte neben
    // der Leine; swiftshader, Mess-Wiese, 20 Karten: in 15 s 3 Bilder, 17 Bakes bei gespannter Leine — die Probe des
    // Hauptbilds sah in der CI kein Bild).
    _gpuLeineStraff() {
        const L = this._gpuLeine;
        return !!L && L.imFlug >= AnazhRealm.GPU_FRAMES_IM_FLUG && !!this._gpuLeineQueue();
    }
    // `anMs`: das Ende des Abschickens (die Lesung der Render-Phase, `_perfSenseLap`) — die Warte-Zeit des Zwischen-Takts zählt ab
    // hier (`_fristStellen`); keine eigene Lesung der Wanduhr
    _gpuLeineAnlegen(anMs) {
        const L = this._gpuLeine;
        if (!L) return;
        L.gerendert++;
        L.anMs = Number.isFinite(anMs) ? anMs : null;
        this._gpuLeineBinden(true);
    }
    // Eine abgeschickte GPU-Arbeit an die Leine (das Bild, die Karte): unterwegs, bis die Queue sie abgearbeitet hat. Ein
    // abgearbeitetes BILD zählt mit Zeitpunkt (`erledigt`, `erledigtMs` — der Takt der GPU; `werkbank lauf` liest ihn, statt
    // je Bild eine zweite Abfrage an die Queue zu stellen).
    _gpuLeineBinden(bild) {
        const L = this._gpuLeine;
        const q = this._gpuLeineQueue();
        if (!L || !q) return;
        L.imFlug++;
        const auftrag = this._gpuBuchAn(bild);
        const los = () => {
            L.imFlug = Math.max(0, L.imFlug - 1);
            this._gpuBuchFertig(auftrag);
        };
        const frei = () => {
            los();
            this._gpuLeineNachholen();
        };
        const erledigt = () => {
            los();
            L.erledigt++;
            L.erledigtMs = performance.now();
            this._gpuLeineNachholen();
        };
        try {
            q.onSubmittedWorkDone().then(bild ? erledigt : frei, frei);
        } catch (_e) {
            los();
        }
    }
    // DAS BUCH DER GPU-AUFTRÄGE (treiber 1; OMEN 7.12.: drei device lost in 58 min an der 4851, jeder mit einem Fehler von nvlddmkm
    // „Error occurred on GPUID: 100“, nie ein TDR 4101 — und kein Akt nannte, welche Arbeit die GPU so lange hielt): jede Arbeit an der
    // Leine (das Bild, die Karte) ist ein Auftrag mit Inhalt — Zeichen-Aufrufe, Dreiecke, hochgeladene Bytes und neue Pipelines seit
    // dem Auftrag davor (alles, was zwischen zwei Bindungen abgeschickt wurde, liegt in der FIFO-Schlange vor seiner Quittung: Rücklesung,
    // Tafel, Umgebung, Aufnahme gehören zum Auftrag, mit dem sie gingen). Seine GPU-Zeit ist die Quittung ab dem Ende des Auftrags davor
    // (`ms`); daneben die Takte, die die Leine in dieser Zeit hielt, weil die GPU nicht nachkam (`gehalten`, `ausgesetzt` der Leine:
    // der Haupt-Faden war frei und wartete auf die GPU). Ein langer Auftrag ohne gehaltenen Takt wartete auf den Haupt-Faden oder den
    // ruhenden Loop, nicht auf die GPU (das Ohr der langen Aufgaben `_ltAcc` zählte an der 4851 7.12. null, es trägt das nicht). Band: Microsoft Learn „TDR“ — TdrDelay 2 s je Paket; das Soll der
    // Tür ≈ 0,5 s je Auftrag. Leser: die Tür am Ende jedes Akts (`_gpuBuchLesen` → werkbank.cjs `gpuUrteil`).
    _gpuBuchAn(bild) {
        const B =
            this._gpuBuch || (this._gpuBuch = { nr: 0, fertigMs: 0, hoch: 0, pipes: null, offen: new Set(), lang: [] });
        const R = this.state.renderer;
        // der Augenblick des Verlusts (die Tür urteilt, ob er in ihren Akt fiel; der Wächter der Ankunft nennt nur den Grund)
        if (!B.lostWache && R && R.backend && R.backend.device && R.backend.device.lost) {
            B.lostWache = true;
            R.backend.device.lost.then(() => (B.verlorenUm = Date.now()));
        }
        const info = R && R.info && R.info.render;
        let pipes = 0;
        try {
            pipes = R && R._pipelines && R._pipelines.caches ? R._pipelines.caches.size : 0;
        } catch (_e) {
            pipes = 0;
        }
        // die hochgeladenen Bytes der Sitzung (die Klassen des Taps `_uploadBuckets`, kumulativ; der Akku `_uploadBytesAcc` fällt je Bild)
        const U = this._uploadBuckets;
        const hoch = U ? U.b16K[1] + U.b256K[1] + U.b2M[1] + U.gross[1] : 0;
        const a = {
            nr: ++B.nr,
            art: bild ? "bild" : "karte",
            an: performance.now(),
            aus: this._gpuLeine ? this._gpuLeine.ausgesetzt : 0,
            dc: info ? info.drawCalls : 0,
            dreiecke: info ? info.triangles : 0,
            hochMb: +((hoch - B.hoch) / 1048576).toFixed(1),
            pipesNeu: B.pipes == null ? 0 : Math.max(0, pipes - B.pipes),
            // die NEUBAUTEN im Bild (bild-kosten `neubauN`: ein Objekt, das in seinem Pass schon zeichnete, baut Knoten und Pipeline
            // synchron im Bild — der GPU-Prozess übersetzt den Shader, bevor er das nächste Bild zeigt) und die Namen der neuen Programme
            neubau: 0,
            namen: null,
        };
        const E = this._erstZeichnung;
        if (E && Number.isFinite(E.neubauN)) {
            a.neubau = B.neubauN == null ? 0 : Math.max(0, E.neubauN - B.neubauN);
            B.neubauN = E.neubauN;
        }
        // die neuen Pipelines beim Namen (nur in einem Bild, das welche anlegte: der Gang über den Cache kostet dann ≈ 0,1 ms)
        const G = B.gesehen || (B.gesehen = new WeakSet());
        if (B.pipes == null || pipes !== B.pipes) {
            const namen = new Set();
            try {
                for (const pl of R._pipelines.caches.values()) {
                    if (G.has(pl)) continue;
                    G.add(pl);
                    if (B.pipes == null) continue;
                    const pr = pl.fragmentProgram || pl.computeProgram || pl.vertexProgram;
                    namen.add(String((pr && pr.name) || "?").slice(0, 40));
                }
            } catch (_e) {
                namen.clear();
            }
            if (namen.size) a.namen = [...namen].slice(0, 6);
        }
        B.hoch = hoch;
        B.pipes = pipes;
        B.offen.add(a);
        return a;
    }
    _gpuBuchFertig(a) {
        const B = this._gpuBuch;
        if (!B || !a || !B.offen.delete(a)) return;
        const t = performance.now();
        a.ms = Math.round(t - Math.max(a.an, B.fertigMs));
        a.gehalten = (this._gpuLeine ? this._gpuLeine.ausgesetzt : 0) - a.aus;
        B.fertigMs = t;
        // jeder Auftrag ab GPU_BUCH_AB_MS bleibt, die jüngsten GPU_BUCH_N (je Akt liest die Tür die seit seinem Beginn)
        if (a.ms >= AnazhRealm.GPU_BUCH_AB_MS) {
            B.lang.push(a);
            if (B.lang.length > AnazhRealm.GPU_BUCH_N) B.lang.shift();
        }
    }
    // Die Lesung der Tür (rein lesend): die drei längsten quittierten Aufträge seit `seitEpochMs` (Date.now der Tür), die offenen
    // mit ihrem Alter und der Augenblick des Verlusts; das Leeren der Schlange und das verlorene Gerät liest die Tür selbst
    // (werkbank.cjs `GPU_DES_AKTS`, auch an einer Welt vor diesem Buch)
    _gpuBuchLesen(seitEpochMs) {
        const B = this._gpuBuch;
        const t0 = performance.timeOrigin;
        const jetzt = performance.now();
        const ab = Number.isFinite(seitEpochMs) ? seitEpochMs - t0 : -Infinity;
        const bild = (a) => ({ nr: a.nr, art: a.art, ms: a.ms, gehalten: a.gehalten, dc: a.dc, dreiecke: a.dreiecke, hochMb: a.hochMb, pipesNeu: a.pipesNeu, neubau: a.neubau, namen: a.namen }); // prettier-ignore
        const lang = B
            ? B.lang
                  .filter((a) => a.an >= ab)
                  .sort((x, y) => y.ms - x.ms)
                  .slice(0, 3)
                  .map(bild)
            : [];
        const offen = B
            ? [...B.offen].map((a) => Object.assign(bild(a), { ms: null, altMs: Math.round(jetzt - a.an) }))
            : [];
        return {
            lang,
            offen,
            n: B ? B.nr : 0,
            abMs: AnazhRealm.GPU_BUCH_AB_MS,
            verlorenUm: (B && B.verlorenUm) || null,
        };
    }
    // DAS BILD GEHT AM FREIEN PLATZ (stand-ruht): hielt die Leine den Takt (`haelt`), zeichnet der Takt, sobald die Queue eine
    // Arbeit abgearbeitet hat — nie erst der nächste rAF. Der Profi wartet so auf den Platz in der Schlange und zeichnet dann
    // sofort (DXGI 1.3 `GetFrameLatencyWaitableObject`: warten, BEVOR das Bild beginnt; learn.microsoft.com „Reduce latency
    // with DXGI 1.3 swap chains“). Gemessen GTX 1050, Fresnid Mittag 150 s nach der Ruhe, ABAB je 12 s: die Fertig-Meldung kam
    // im Median 4,8 ms nach dem Ende des gehaltenen Takts, der nächste rAF erst 16,7 ms später — der Takt von 19–22 ms riss
    // dann den Vsync: 135/147 von 355 Bildern über 40 ms, Bild-p95 50 ms; am freien Platz 10/6 über 40 ms, p95 38–39 ms,
    // die Latenz der Bindung 37 → 42 ms (eine dritte Leine dagegen: 62/59 über 40, p95 50, Latenz 67 ms; ohne Leine p95
    // 33,7 bei 170 ms Latenz). Der Takt läuft in der Rückkehr der Queue (nie in einem Takt, nie bei ruhendem Loop: wer dann
    // tickt, ruft `_gameLoopTick` selbst); er ist ein gespielter Takt mit Bild, die Zwischen-Takte davor rechneten ohne.
    _gpuLeineNachholen() {
        const L = this._gpuLeine;
        if (!L || !L.haelt || this._imTakt === true || this._loopRuht()) return;
        L.haelt = false;
        L.nachgeholt++;
        // der Takt, den die Bild-Schleife ruft (die Seite, die Werkbank, eine Linse) — mit dem Bild-Schritt des Vendors davor
        // (r184 `Animation.start`: die Zähler des Bilds zurück, das Knoten-Bild weiter, der Inspektor um den Ruf)
        const rend = this.state.renderer;
        const loop = rend.getAnimationLoop();
        const t = (this._taktNachT = performance.now());
        if (rend.info.autoReset === true) rend.info.reset();
        rend._animation.nodes.nodeFrame.update();
        rend.info.frame = rend._animation.nodes.nodeFrame.frameId;
        rend._inspector.begin();
        try {
            loop(t);
        } finally {
            rend._inspector.finish();
        }
    }
    // Der Frame-Takt für Perf-Sinn, HUD und Flugschreiber: der Abstand zwischen GERENDERTEN Frames (null = der Takt
    // hat nicht gerendert) — die SUMME der Takt-Deltas seit dem letzten gerenderten Takt. Rendert jeder Takt, ist
    // das exakt das Takt-Delta; eine Loop-Pause (Portal, inaktiver Tab) zählt nicht als Frame-Zeit (die Wanduhr-
    // Lücke seit dem letzten Render warf `updateFps` das Fenster weg — Playtest W12). Ein Frame-Fehler nach der
    // Frei-Prüfung zählt als Versuch — der Regler atmet weiter.
    _gpuLeineFrameMs(deltaMs) {
        const L = this._gpuLeine;
        if (!L) return deltaMs;
        L.sammelMs += deltaMs;
        if (!L.versuch) return null;
        const ms = L.sammelMs;
        L.sammelMs = 0;
        return ms;
    }

    // Die EINE Fehler-Grenze des ewigen Loops: ein Frame-Throw landet hier statt den Loop zu brechen — gezählt
    // (`_loopErrorCount`, undefined-sicheres Laufzeit-Feld, audit:strict-whitelisted) und gemeldet über den EINEN Melder
    // (`_bruchMelden`: jede neue Meldung sofort ERROR mit Stack, dieselbe wieder mit ihrem Zähler), nie verschluckt.
    // DER BRUCH NENNT SEINEN FAHRER (bewohner25, OMEN 7.12. 06:23: „Generator is already running at _dorfErwachen.next“ hing die
    // Folge an einen Kopf, der siedlung-ort nie berührte): die Zeile trägt den Bauer des Tors, der eben fuhr (`_bauerFahrt`), und den
    // Fehler selbst — `_bruchMelden` nennt daraus die innersten Funktionen (`wo`) und den Akt der Tür, in dessen Fenster er fiel.
    _loopErrorBoundary(err) {
        const st = this.state;
        st._loopErrorCount = (st._loopErrorCount || 0) + 1;
        const msg = (err && (err.stack || err.message)) || String(err);
        const bauer = this._bauerFahrt;
        // der jüngste Wurf, den das Bild beim Namen nennt, wenn er ein Ziel stehen ließ (`_bildZielSetzen`)
        st._loopWurfZuletzt = (bauer ? bauer + ": " : "") + String(msg).split(/\r?\n/)[0].slice(0, 160);
        this._bauerFahrt = null;
        this._bruchMelden(
            `Loop-Frame-Fehler abgefangen (die Welt läuft weiter${bauer ? `, Bauer „${bauer}“` : ""}): ${msg}`,
            err
        );
    }

    // DER EINE FAHRER EINES GEHALTENEN GANGS (bewohner25): ein Generator, der über Takte lebt (der Zug eines Dorfs, das Werk der
    // Leute, der Fahrplan, der Besen des Stands), geht nur durch diesen Schritt. Die Tür bricht einen Akt, der den Haupt-Faden über
    // ihre Grenze hält, mit `Runtime.terminateExecution` ab (werkbank.cjs `schneide`) — das beendet, was EBEN rechnet, auch den
    // Welt-Takt mitten im Rumpf eines Gangs, und läuft durch kein finally: der Generator bleibt für immer „executing“, jedes weitere
    // `next` wirft „Generator is already running“ (ECMA-262 GeneratorValidate; OMEN 7.12. 06:23 nach fünf bild-Akten am Ort Nami,
    // dreimal in 30 s, das Dorf erwachte nie; der Verkehr trug dafür bis hier einen eigenen Merker). Der Schritt merkt sich Takt
    // und Abbruch-Epoche der Tür (`__abbruchEpoche`); steht der Merker beim Eintritt noch und ist seither ein Takt oder ein Abbruch
    // vergangen, ist der Gang ABGERISSEN — er beginnt neu aus seiner Quelle (`neu`: der Gang ist eine Funktion seines Plans, Lehre 7),
    // beim Namen im Log mit dem Akt, in dem er fiel. Im selben Takt ohne Abbruch ist es ein WIEDER-EINTRITT: er wirft beim Namen.
    // Ein Gang, der selbst wirft, ist danach zu (finally) — wie jeder Generator.
    // Band: Gyrling, GDC 2015 (Naughty Dog, Fibers): 160 Fibers, 6 Worker, 800–1 000 Jobs je Bild — je Fiber genau EIN Fahrer zur Zeit.
    _gang(name, neu) {
        const welt = this;
        const H = {
            name,
            neu,
            gang: neu(0),
            faehrt: false,
            takt: -1,
            epoche: 0,
            akt: null,
            abriss: 0,
            next() {
                return welt._gangSchritt(H);
            },
            [Symbol.iterator]() {
                return H;
            },
        };
        return H;
    }
    _gangSchritt(H) {
        const takt = this.state.weltTakt | 0;
        const epoche = globalThis.__abbruchEpoche | 0;
        if (H.faehrt) {
            if (H.takt === takt && H.epoche === epoche)
                throw new Error(
                    `GANG ${H.name}: wieder betreten, während er läuft (Takt ${takt}) — ein Fahrer je Schritt`
                );
            H.abriss++;
            const a = H.akt;
            this.log(
                `GANG ${H.name}: abgerissen im Takt ${H.takt}${epoche !== H.epoche ? ` (die Tür brach ab, Epoche ${epoche})` : ""}${a ? ` [Akt ${a.nr} · ${a.autor} · ${a.was}]` : ""} — er beginnt neu aus seiner Quelle (${H.abriss}×)`,
                "WARN"
            );
            H.gang = H.neu(H.abriss); // (`neu(n)`: der n-te Neubeginn — ein Gang, dessen halbe Gedächtnisse nicht gelten, liest es)
        }
        H.faehrt = true;
        H.takt = takt;
        H.epoche = epoche;
        H.akt = globalThis.__werkAkt || null;
        try {
            return H.gang.next();
        } finally {
            H.faehrt = false;
        }
    }

    // Substanz-Kosten eines DSL-Programms in WIRK-Einheiten (AST-Walk über die Op-Köpfe): spawn_blueprint
    // zahlt die computeBuildCost-Summe (dieselbe Wahrheit wie der Spieler), Struktur-/Kreatur-Spawns
    // ihre Substanz-Klasse, Welt-Schreiber einen Sockel; Lese-Ops kosten nichts.
    _dslProgramWirkCost(program) {
        let cost = 0;
        const walk = (node) => {
            if (!Array.isArray(node)) return;
            const op = node[0];
            if (typeof op === "string") {
                if (op === "spawn_blueprint" && typeof node[1] === "string") {
                    const c = this.computeBuildCost(node[1]);
                    let units = 0;
                    for (const m in c) units += c[m];
                    cost += Math.max(3, units * 0.5);
                } else if (op === "spawn_village" || op === "spawn_temple") cost += 20;
                else if (op === "spawn_waterfall") cost += 12;
                else if (op === "spawn_tree") cost += 6;
                else if (op === "spawn_creature") cost += 8;
                else if (op.startsWith("deposit_")) cost += 2;
                else if (op === "weather" || op === "skybox_color" || op === "set_time_of_day") cost += 3;
            }
            for (const child of node) walk(child);
        };
        walk(program);
        return Math.min(AnazhRealm.NEXUS_WIRK.costCap, cost);
    }

    _loopNexusUpdate() {
        // Der Nexus wirkt erst auf stehender Bühne: kein dslRun/Regel-Registrieren, solange der Boden
        // streamt; die Queue drained danach (nur Reihenfolge, nichts verloren). Headless steht sie sofort.
        if (!this._buehneSteht()) return;
        if (this.state.nexusEvolutionQueue.length > 0) {
            const evolution = this.state.nexusEvolutionQueue.shift();
            if (Array.isArray(evolution.program)) {
                // Wirk-Budget-Tor: eine Tat kostet ∝ Substanz; reicht die Wirk-Kraft nicht, ruht der Nexus (er
                // verdient sie über bewährte Outcomes zurück, s. Finalizer). schöpfer-Modus = frei.
                if (this.state.nexusWirk === undefined) this.state.nexusWirk = AnazhRealm.NEXUS_WIRK.start;
                const mode = typeof this.getGameMode === "function" ? this.getGameMode() : "frieden";
                let wirkCost = 0;
                if (mode !== "schöpfer") {
                    // Kosten atmen invers zur Balance: in einem kippenden Moment kostet jeder Eingriff bis 2× —
                    // dieselbe Richtung wie die gedrosselte Regeneration (EIN Regelkreis).
                    const balanceCostMul = 2 - this._emotionBalanceFactor();
                    wirkCost =
                        (evolution.program[0] === "rule"
                            ? AnazhRealm.NEXUS_WIRK.ruleRegisterCost
                            : this._dslProgramWirkCost(evolution.program)) * balanceCostMul;
                    if (wirkCost > this.state.nexusWirk) {
                        this.log(
                            `Nexus ruht — Wirk-Kraft erschöpft (${this.state.nexusWirk.toFixed(0)}/${wirkCost} nötig)`,
                            "INFO"
                        );
                        return;
                    }
                }
                // das Programm trägt den Namen seiner Evolution — die Stimme des Felds nennt ihn als Gesetz der Tat (`_tatWerten`)
                const result = this.dslRun(evolution.program, {
                    source: evolution.source || "nexus",
                    programId: evolution.name,
                    ausgleich: evolution.ausgleich || null, // der Grund der Tat (Lage und Zahlen der Lesung): Stimme und Logbuch nennen ihn
                });
                // was die Wand des Felds abwies (`dslRun`: das Feld baut nicht), kostet nichts und tritt in keine Geschichte — sonst
                // stünde es als bewährte Tat in der Wertung
                if (result.feldWand) return;
                this.state.nexusWirk -= wirkCost;
                // Eine REGEL-Evolution registriert (rule-Op) eine stehende Regel in state.worldRules; ihre Fitness
                // läuft über deren Lebens-Fenster (_worldRuleFitness), NICHT über den 5-s-Gesten-Finalizer →
                // nicht in pendingOutcomes/Gesten-History.
                if (evolution.program[0] === "rule") {
                    this.log(`Nexus-Evolution (Regel) registriert: ${evolution.name}`, "INFO");
                    return;
                }
                // Schicht 1 — Initiale Fitness aus FPS allein. Endgültiger
                // Wert kommt vom Finalizer 5 s später (Emotion + Activity).
                const fpsDmg = Math.max(0, result.outcome.fpsBefore - result.outcome.fpsAfter);
                const initialFitness = result.ok ? Math.max(0, 1 - fpsDmg / 100) : 0;
                const abilityEntry = {
                    name: evolution.name,
                    ...(Array.isArray(evolution.etikett) ? { etikett: evolution.etikett } : {}), // der Name der Seite
                    program: evolution.program,
                    source: evolution.source || "nexus",
                    createdAt: evolution.createdAt || this.state.spielZeit,
                    fitness: initialFitness,
                };
                this.state.dsl.abilities.push(abilityEntry);
                const historyEntry = {
                    id: evolution.name,
                    program: evolution.program,
                    at: this.state.spielZeit,
                    outcome: result.outcome,
                    ok: result.ok,
                    fitness: initialFitness,
                    finalized: false,
                };
                this.state.dsl.history.push(historyEntry);
                if (this.state.dsl.history.length > this.state.dsl.historyCap) {
                    this.state.dsl.history = this.state.dsl.history.slice(-this.state.dsl.historyCap);
                }
                // Pending einreihen — Finalizer holt 5 s später Emotion/Activity-Delta.
                if (result.ok) {
                    this.state.dsl.pendingOutcomes.push({
                        name: evolution.name,
                        program: evolution.program,
                        outcome: result.outcome,
                        historyRef: historyEntry,
                    });
                }
                this.log(
                    `Nexus-Evolution (DSL) ausgeführt: ${evolution.name}, fitness=${initialFitness.toFixed(2)}`,
                    "INFO"
                );
            } else {
                this.log(`Nexus-Evolution ohne DSL-Programm verworfen: ${evolution.name}`, "WARNING");
            }
            // was der Nexus tat, sagt die Stimme des Felds mit Ort, Ursache und Gesetz (`_feldStimme`); die generische
            // Pool-Zeile („Ich habe etwas verschoben …") nach jeder Evolution war ihr Zwilling und überschrieb sie
        }
    }

    _loopGroundCheck(currentTime) {
        // V9.31 voxel-aware: in einer Voxel-Welt sind groundChunks
        // LEGITIM leer (V9.27 überspringt den Heightfield-Build).
        if (currentTime - this.state.lastGroundCheck >= this.state.groundCheckInterval) {
            this.state.lastGroundCheck = currentTime;
        }
    }

    _loopFrustumCulling() {
        // V8.26 Polish §6.1 — Frustum + Matrix4 als state-Pool statt
        // pro-Frame-Allocation. Vorher: 60 Allocs/s = unnötiger GC-Druck.
        // Jetzt: einmal allokiert, im Render-Loop nur Werte aktualisiert.
        if (!this._frustumCache) {
            this._frustumCache = this._frustumVon(null);
            this._frustumMatrixCache = new THREE.Matrix4();
        }
        // die Kamera, wie sie STEHT, nicht wie sie zuletzt gezeichnet wurde: ihre Matrizen zieht sonst erst das Rendern nach —
        // unter der GPU-Leine (und im Zeitraffer der Kreis-Station, 10 Takte je Bild) war das Frustum bis 1 Spiel-s alt, und
        // eine Geburt „außer Blick" (`_kreaturLeibImBlick`) prüfte gegen den Blick von gestern (w7-begegnung)
        this._frustumVon(this.state.camera, undefined, this._frustumCache, this._frustumMatrixCache);
        // Mesh-Tiere cullt three JE PASS (Geometrie- bzw. Körper-Kugel gegen Blick und Kaskaden-Box) — ein
        // Frustum-Schreiber hier nahm ihnen den Schatten, sobald sie den Blick verließen (W7).
        // T3 — RENDERBUNDLES: das Region-Culling der gebündelten Gruppen lebt auf der
        // Bundle-Sichtbarkeit (three-Culling friert im Bundle-Replay ein — Sonde
        // diag-render-bundle). Nutzt das frisch gebaute _frustumCache von oben.
        this._archRegionBundleCull();
    }

    // DAS FRUSTUM EINER KAMERA (der EINE Bau des Sichtkegels: der Takt für seinen Blick, jeder Beobachter für seine Kamera — die
    // Kaskade, das Licht, die Kamera einer Probe): `kam` wie sie STEHT (ihre Welt-Matrix frisch), mit `eigen` im Koordinaten-System
    // und der Tiefe der Kamera (`coordinateSystem`, `reversedDepth`), ohne Wort in dem, das der Takt immer las (WebGL), in `F`
    // (sonst neu); ohne Kamera das leere Frustum. Bis beobachter-ein-weg bauten zehn Proben ihr Frustum selbst neben dem des Takts.
    _frustumVon(kam, eigen, F = new THREE.Frustum(), m = new THREE.Matrix4()) {
        if (!kam) return F;
        kam.updateMatrixWorld();
        m.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse);
        return eigen
            ? F.setFromProjectionMatrix(m, kam.coordinateSystem, kam.reversedDepth)
            : F.setFromProjectionMatrix(m);
    }

    // Steckt der Spieler nach einem fill-Edit im Fels: die nächste offene Luft-Lücke ÜBER ihm finden
    // (Füße + Kopf frei) und ihn hinaufsetzen. Höhlen-sicher per Konstruktion: in einer Höhle sind die
    // Füße in Luft → kein Eingriff (ein „unter getTerrainHeightAt?"-Check teleportierte Höhlen-Spieler
    // auf den Berg). Nur nach fill-Edits in Spieler-Nähe (wenige Dichte-Proben, kein Per-Frame-Pfad);
    // Teleport-Mechanik wie _rescuePlayerFromVoid (Fall unter PLAYER_VOID_Y → zurück an die Oberfläche).
    _rescuePlayerFromEditSolid(ex, ey, ez, radius) {
        const pm = this.state.playerMesh;
        if (!pm) return;
        const px = pm.position.x,
            py = pm.position.y,
            pz = pm.position.z;
        const dx = px - ex,
            dy = py - ey,
            dz = pz - ez;
        if (dx * dx + dy * dy + dz * dz > (radius + 3) * (radius + 3)) return;
        const solidAt = (y) => this._terrainDensityAt(px, y, pz) > 0;
        // Body-Box (halfExtent 0.5): Füße ODER Zentrum im Fels → eingeschlossen.
        if (!solidAt(py - 0.35) && !solidAt(py + 0.35)) return;
        for (let cy = py + 0.6; cy <= py + radius * 2 + 8; cy += 0.6) {
            if (solidAt(cy - 0.3) || solidAt(cy + 1.2)) continue;
            const safeY = cy + 0.25;
            pm.position.set(px, safeY, pz);
            // P3 — feld-nativ: Velocity nullen, vertikalen Feld-Zustand zurück (kein Ammo-Body).
            if (this.state.playerVel) this.state.playerVel.setValue(0, 0, 0);
            this.state._fieldVy = 0;
            this.log(`Aufschütten hob dich auf die neue Oberfläche (y=${safeY.toFixed(1)})`, "INFO");
            return;
        }
    }

    _rescuePlayerFromVoid() {
        const pm = this.state.playerMesh;
        if (!pm || pm.position.y > AnazhRealm.PLAYER_VOID_Y) return;
        const surf = this.getTerrainHeightAt(pm.position.x, pm.position.z);
        const safeY = (Number.isFinite(surf) ? surf : this.state.terrainBaseHeight || 0) + 2.0;
        pm.position.set(pm.position.x, safeY, pm.position.z);
        // P3 — feld-nativ: Velocity nullen, vertikalen Feld-Zustand zurück (kein Ammo-Body).
        if (this.state.playerVel) this.state.playerVel.setValue(0, 0, 0);
        this.state._fieldVy = 0;
        this.log(`Spieler fiel durch die Welt — zurück an die Oberfläche (y=${safeY.toFixed(1)})`, "WARNING");
    }

    // Kein Ammo: der Spieler läuft feld-nativ (`_stepCharacter`), Kreaturen erden aus
    // `_creatureGroundY`, Fahrzeuge aus `_werkBoden` (beide `_koerperBodenUnter`). Dieser Schritt fährt nur den
    // Feld-Controller (Wasser-Auftrieb/Killplane des Spielers leben in `_stepCharacter`).
    // DER STURZ (halten.K5): das Aufprall-Tempo dieses Schritts (`_sturzTempo`, der Leib-Löser misst es im Fang der Landung)
    // kostet Lebenskraft nach dem Gesetz des Leibs (koerper LEIB.sturz: ½(v² − schadlosMs²) × lebenJeJkg, die Energie je kg
    // über der Schwelle der Beine) — hier, im Schritt des EIGENEN Leibs: der Mitspieler-Geist fährt `_stepCharacter` mit dem
    // lokalen Leben (`_lockstepStepGhost`), sein Aufprall wird vor dem Schritt verworfen. Nie aus einer Fall-Höhe; vorher
    // kostete kein Sturz etwas (2–30 m, 6,2–24,2 m/s, 0 Schaden).
    _loopPhysicsSync(delta, currentTime) {
        const s = this.state;
        const [luft, vy] = [s.isInAir === true, s._fieldVy];
        s._sturzTempo = 0;
        this._stepCharacter(delta, currentTime);
        const G = s._sturzTempo > 0 && AnazhRealm.Gesetz("koerper:LEIB.sturz");
        if (G && s._sturzTempo > G.schadlosMs)
            this.damagePlayer(0.5 * (s._sturzTempo ** 2 - G.schadlosMs ** 2) * G.lebenJeJkg, "sturz");
        // DIE LANDUNG als Ereignis für die Leser des Bilds (der Klang, `_schrittKlangTick` — `_sturzTempo` lebt einen Schritt):
        // Luft → Boden mit dem Fang-Tempo des Lösers, Luft → Wasser mit dem Tempo, mit dem der Leib eintrat
        if (luft && s.isInAir !== true)
            s._aufprall = { tempo: s._sturzTempo || Math.max(0, -vy), n: (s._aufprall ? s._aufprall.n : 0) + 1 };
    }

    // ===== FIXED-TIMESTEP SIM/RENDER-SPLIT (Fiedler „Fix Your Timestep!") =====
    // Die SIM (Charakter-Physik + Bewegung) steppt deterministisch bei FIXED_DT → zwei Maschinen
    // steppen identisch (Lockstep-MP, framerate-unabhängig); der RENDER interpoliert einmal/Frame
    // (alpha). EIN Sim-Schritt = `_loopPhysicsSync` + `_loopPlayerMovement(simTime, FIXED_DT)`
    // (+ Replay-Capture) = reine Funktion (state, input, FIXED_DT); `replayRun` reicht kein dtOverride.

    // Der EINE Sim-Schritt (deterministisch, fixed-dt). Die Bewegung SETZT die Velocity aus der Eingabe dieses Schritts, die
    // Physik integriert sie im SELBEN Schritt (leib.K1: die Ordnung Physik → Bewegung trug die Taste erst einen Schritt später
    // in die Lage — 16,7 ms jeder Anfahrt; die Folge der Schritte ist dieselbe, die Eingabe greift einen Schritt früher).
    // DIE UHR NENNT JEDEN SCHRITT BEIM BUCH, DAS IHN TRÄGT (takt2): Eingabe und Gang (Koerper/bewegung), Ritt (Koerper/fahrt), Verkehr
    // (Siedlung/verkehr), Stoß und Kontakt (Kreatur/verhalten), Tritt (Siedlung/wege), freier Körper, Anleger, Lockstep — bis hier
    // stand der ganze Akkumulator als `_loopFixedStep` im Buch dirigent-takt (2,6 ms je Bild am Markt Daetert)
    _stepFixedSim(simTime, dt) {
        const lap = (n) => this._perfSenseLap(n);
        lap("_loopFixedStep");
        if (this._spur) this._spurTakt(true); // die Spur dieses Schritts (spielgang.K1), vor dem Sammler
        this._verbTafelSammeln(); // die Eingabe dieses Schritts: Tastatur und Pad → die Verb-Tafel (leib.K5)
        // die Gier des gerittenen Werks VOR dem Schritt: das Bild dreht den Wagen zwischen ihr und der neuen (`_tickMountedMovement`)
        if (this._mountedEntry) this._mountedEntry._gierVor = this._mountedEntry._rideYaw;
        this._loopPlayerMovement(simTime, dt);
        lap("_loopPlayerMovement");
        this._loopPhysicsSync(dt, simTime);
        lap("_loopPhysicsSync");
        // DIE GERÄTE SCHWINGEN AUS (w4-koerper-park): ein Gerät, das kein Leib führt, schwingt nach dem Gesetz des Verbs aus, bis
        // es ruht (die Schaukel, die Wippe) — nur die wachen in Reichweite (`_leibAngebote`), jedes andere ruht als Zahl
        this._geraeteSchwingen(dt);
        lap("_geraeteSchwingen");
        // Welle L (Q1): der Ritt schreibt Sitz, Ebene, Gier und Federn IM Sim-Schritt (vor der Interpolation).
        this._rittSchritt(dt);
        // ein im Flug verlassener Gesetz-Wagen fällt auf der Vertikale des Kerns, bis er steht (Gegenprüfung 07.10.)
        if (this._fahrLos && this._fahrLos.size) this._fahrNachlauf(dt);
        lap("_rittSchritt");
        this._verkehrSchritt(dt); // die Wagen der Städte mit ihren Fahrern (Leiter mensch.netz.verkehr)
        lap("_verkehrSchritt");
        // DER GESTOSSENE LEIB und LEIB AN LEIB im Sim-Schritt (0710-5): was einen Körper bewegt, läuft im festen Schritt.
        this._kreaturStossSchritt(dt);
        lap("_kreaturStossSchritt");
        this._trittDerLeiber(); // der Gang der Leiber tritt den Pfad (stoffe.K4), an ihrer Lage vor dem Leib-Löser
        lap("_trittDerLeiber");
        this._leibKontakte();
        lap("_leibKontakte");
        this._freiSchritt(dt); // DER FREIE KÖRPER (physik.K3): Kiste, Fass — fallen, stapeln, gestoßen kippen
        lap("_freiSchritt");
        this._anlegerTakt(); // DER ANLEGER (siedlungslage#1): das Boot schwimmt am Spiegel, den der Fuß liest
        lap("_anlegerTakt");
        if (this.state._replayRec) this._replayCaptureFrame(dt);
        // Lockstep-MP: der Input dieses Fixed-Steps geht gebatcht übers P2P-Mesh; Peers simulieren den
        // Charakter durch DENSELBEN Schritt-Pfad. simTime reist im 1-Hz-Anker mit — der Ghost läuft auf
        // MEINER Sim-Zeitachse (Timestamp-Vergleiche bit-identisch).
        this._lockstepCaptureFrame(simTime);
        lap("_lockstepCaptureFrame");
    }

    // Der AKKUMULATOR (Fiedler): sammelt die echte Frame-Zeit, steppt die Sim in FIXED_DT-Häppchen,
    // geklemmt gegen den Spiral-of-Death (der Takt kommt gedeckelt aus dem Loop, `TAKT_DECKEL_S`, + FIXED_MAX_STEPS hart). Die
    // Sim-Position wird VOR den Schritten wiederhergestellt (der Render setzte mesh evtl. auf die
    // interpolierte) + `_fixedPrevPos` für die Interpolation gemerkt. Gibt die Schritt-Zahl zurück.
    _loopFixedStep(realDt, spielZeit) {
        const st = this.state;
        const mesh = st.playerMesh;
        if (!mesh || !st.playerVel) return 0;
        const FIXED_DT = AnazhRealm.FIXED_DT;
        // Authoritative Sim-Position wiederherstellen ODER einen externen Teleport übernehmen: ist mesh
        // genau `_fixedRenderPos` (vom Vorframe-Render), die Sim-Position wiederherstellen; hat externer
        // Code mesh gesetzt (Rescue · Portal · Spawn · Teleport · Test), diese übernehmen — sonst
        // überschriebe der Loop jeden Teleport. Exakt (Vector3.equals), kein Lerp über den Sprung.
        if (st._fixedSimPos) {
            if (st._fixedRenderPos && mesh.position.equals(st._fixedRenderPos)) {
                mesh.position.copy(st._fixedSimPos);
            } else {
                st._fixedSimPos.copy(mesh.position);
                // DAS SETZEN IST EIN EREIGNIS (praesenz5, koerper `stuetzGleiten`): die Füße setzen am neuen Ort neu auf (`_gaitIKPrep`),
                // kein Weg über den Sprung gilt als Gleiten des stehenden Fußes
                mesh.userData._leibSetzen = (mesh.userData._leibSetzen || 0) + 1;
                st._fixedPrevPos = null; // Teleport → kein Interpolations-Schweif über den Sprung
                st._freierSchritt = null; // … und kein Schritt, der an der Lage vor dem Sprung neu nähme
            }
        }
        // prev = die Sim-Position VOR DEM LETZTEN SCHRITT (Fiedler: das Bild liegt zwischen den zwei jüngsten Zuständen, um den
        // Rest des Akkumulators). DIE SIM LÄUFT VORAUS (leib.K1): sie schreitet, solange die Wanduhr vor ihr liegt, und steht
        // danach bis zu einem Schritt vor ihr — das Bild liegt zwischen prev und cur genau auf der Wanduhr. Vorher stand die Sim
        // bis zu einem Schritt hinter der Wanduhr und das Bild noch einen Schritt dahinter: der eigene Leib zeigte jede Taste
        // 16,7 ms zu spät (Radeon, Mess-Wiese, Taste bis 1 cm im Bild: Ego p95 78,2 ms, Third 72,2 ms). Ein Bild ohne Schritt behält sein Paar und gleitet weiter; ein Teleport beginnt ohne Schweif.
        // F1 (Befund des Schöpfers 17.10.: „Third ruckelt horizontal"): prev war die Lage VOR DEM BILD — mit zwei Schritten
        // lag das Bild um zwei Schritte zurück, ohne Schritt sprang es auf den Zustand; der gezeichnete Wagen lief je Bild
        // 0,56–2,3-mal so weit, wie die Physik ihn trug (Spielgang, Null-Renderer, p95 der Abweichung).
        if (!st._fixedPrevPos) st._fixedPrevPos = mesh.position.clone();
        // DIE LEIB-ANTWORT IM SELBEN TAKT (praesenz3, koerper `leibSchrittNeu` · `eingabeImSchritt`; Ivkovic et al. 2015: lokale
        // Latenz ab 41 ms mindert die Leistung, das Soll der Karte ≤ 50 ms): die Sim läuft bis zu einem Schritt voraus, und der vorausliegende Schritt trug die Tafel seines Beginns — jede Taste
        // wartete bis 16,7 ms auf die nächste Schrittgrenze (OMEN, Markt Debaunert, Taste bis 1 cm im Bild Third p95 66,9 ms, `warten`
        // 35–48 ms: erst das zweite Bild). Ging der Leib im letzten Schritt zu Fuß am Boden (`_freierSchritt`, unten), ist der Schritt
        // eine Funktion von Lage, Tempo, Ausdauer und Tafel davor: er nimmt die geänderte Tafel dieses Takts neu — Anfahrt, Halt,
        // Richtung, Sprint — und nur der Leib-Teil (Tafel, Plan, Kontakt-Löser) läuft noch einmal; Geräte, Verkehr, Tiere und Körper
        // der Welt liefen ihren Schritt und laufen ihn nie zweimal. Spur, Lockstep und der Fahrer tragen die Eingabe je Schritt (der
        // Schritt n sieht, was vor ihm ankam): dort wartet sie auf die Grenze, wie ihr Gesetz es will.
        const KL = AnazhRealm._leibTakt();
        const R = st._freierSchritt;
        const T = st.verbTafel;
        const p2p = st.p2p;
        const jeSchritt =
            !!this._spur || !!this._fahrer || !!(p2p && p2p.enabled && p2p.connected && p2p.lockstep !== false);
        let neu = false;
        const pl0 = st.player;
        if (R && !jeSchritt && !(pl0 && pl0.mountedArch != null) && !st.leibVerb && st.cameraMode !== "frei") {
            this._verbTafelSammeln(); // die Tafel dieses Takts (der nächste Schritt sammelt dieselbe)
            neu = KL.leibSchrittNeu(R.tafel, [T.vor, T.quer, T.sprint, T.sprung, T.rutsch], true);
        }
        let genommen = false;
        if (neu) {
            mesh.position.copy(st._fixedPrevPos);
            st.playerVel.setValue(R.vx, R.vy, R.vz);
            st._fieldVy = R.fvy;
            if (st.player && Number.isFinite(R.ausdauer)) st.player.stamina = R.ausdauer;
            this._loopPlayerMovement(R.t, FIXED_DT);
            this._loopPhysicsSync(FIXED_DT, R.t);
            if (st._replayRec && st._replayRec.frames.length) {
                st._replayRec.frames.pop(); // die Aufnahme trägt den Schritt mit der Tafel, die er nun trug
                this._replayCaptureFrame(FIXED_DT);
            }
            R.tafel = [T.vor, T.quer, T.sprint, T.sprung, T.rutsch];
            genommen = true;
        }
        // den Akkumulator füllen — der Takt ist an der Wurzel gedeckelt (`TAKT_DECKEL_S` in startEternalLoop, kein Spiral-of-Death)
        st._fixedAccumulator = (st._fixedAccumulator || 0) + realDt;
        // DIE SIM-UHR BEGINNT AUF DER SPIEL-ZEIT (w28-welt-uhr): bis hier auf dem rAF-Stempel des ersten Takts — die Uhr jedes Schritts
        // (`_simZeit`: Wind am Wagen, Parkour, Lockstep) trug die Gerätezeit seit dem Laden der Seite als Saat
        let simTime = Number.isFinite(st._fixedSimTime) ? st._fixedSimTime : spielZeit;
        let steps = 0;
        while (st._fixedAccumulator > 0 && steps < AnazhRealm.FIXED_MAX_STEPS) {
            st._fixedPrevPos.copy(mesh.position);
            st._stossImSchritt = false; // der Stoß gehört seinem Schritt (`_stossEreignis` setzt ihn)
            // DER FREIE SCHRITT (oben): was ihn neu nehmen lässt — Tempo, Ausdauer und Luft davor, seine Tafel und seine Uhr
            const v0 = st.playerVel;
            const pl = st.player;
            const vor = {
                vx: v0.x(),
                vy: v0.y(),
                vz: v0.z(),
                fvy: st._fieldVy || 0,
                ausdauer: pl ? pl.stamina : NaN,
                t: simTime,
            };
            const luft0 = st.isInAir === true || !!st.isJumping;
            this._stepFixedSim(simTime, FIXED_DT);
            const frei =
                !luft0 &&
                st.isInAir !== true &&
                !st.isJumping &&
                !(pl && pl.mountedArch !== null && pl.mountedArch !== undefined) &&
                !st.playerUnderwater &&
                !st.leibVerb &&
                !st._parkourSlide &&
                !st.leibStoss &&
                st.cameraMode !== "frei";
            st._freierSchritt = frei
                ? Object.assign(vor, { tafel: [T.vor, T.quer, T.sprint, T.sprung, T.rutsch] })
                : null;
            st._fixedAccumulator -= FIXED_DT;
            simTime += FIXED_DT;
            steps++;
        }
        // DER NERV DER ANTWORT: sah der Takt eine neue Tafel und nahm sie kein Schritt, wartet die Taste auf die Grenze
        const U = KL.eingabeImSchritt(neu, genommen, -st._fixedAccumulator);
        if (U)
            this._bruchMelden(`LEIB: die Taste des Spielers wartet auf die Schrittgrenze, koerper eingabeImSchritt (Schwelle ${U.schwelle} ms) · Täter: stamm/dirigent-takt.js _loopFixedStep (praesenz3)`); // prettier-ignore
        this._leibAntwortTaste(T, genommen); // die Tafel dieses Takts beginnt die Probe der Antwort im Bild (praesenz4)
        // bei hartem Cap den Rest-Akkumulator verwerfen (Zeit fallen lassen statt einholen → kein Spiral)
        if (steps >= AnazhRealm.FIXED_MAX_STEPS && st._fixedAccumulator > 0) st._fixedAccumulator = 0;
        st._fixedSimTime = simTime;
        // der Akkumulator liegt in (−FIXED_DT, 0]: die Wanduhr steht um 1 + Rest/FIXED_DT zwischen prev und cur
        // DER STOSS STEHT IM BILD (physik.K2 Staffel 2; Bullet klemmt die gezeichnete Lage am Treffer: `synchronizeSingleMotionState`
        // × `getHitFraction`): trug der letzte Schritt einen Stoß der gerittenen Hülle, zeichnet jedes Bild seines Paars die
        // Stoß-Lage (cur), nie die Sehne davor. Der Wagen liegt genau EINEN Sim-Zustand an der Wand (der Stoß wirft ihn im
        // nächsten Schritt zurück) — die Sehne zeigte ihn dort um (1 − alpha) · Weg des Schritts davor, im Schritt danach schon
        // fort: bei 81,67 m/s prallte er im Bild 0,10–0,22 m VOR der Mauer ab (GTX da0e790f 0,218 m, headless 0,18 @60), während
        // Funken, Klang und Kamera-Ruck desselben Bilds schon den Stoß trugen (`_stossEreignis`).
        st._fixedAlpha = st._stossImSchritt || !(FIXED_DT > 0) ? 1 : 1 + st._fixedAccumulator / FIXED_DT;
        return steps;
    }

    // Die RENDER-Interpolation: zwischen prev (Sim-Position des Vorframes) und cur (jetzt) nach
    // alpha lerpen → die Optik gleitet glatt bei jeder FPS. `_fixedSimPos` wird HIER (nach Rescue/
    // Harvest, die mesh noch bewegt haben könnten) als authoritativ erfasst → der nächste Sim-Schritt
    // stellt sie wieder her. Nur der Spieler-Mesh interpoliert (die statische Welt braucht es nicht).
    _applyFixedInterpolation() {
        const st = this.state;
        const mesh = st.playerMesh;
        if (!mesh) return;
        if (!st._fixedSimPos) st._fixedSimPos = mesh.position.clone();
        else st._fixedSimPos.copy(mesh.position); // die authoritative Sim-Position (post-Rescue) festhalten
        const a = Math.max(0, Math.min(1, st._fixedAlpha || 0));
        if (st._fixedPrevPos) mesh.position.lerpVectors(st._fixedPrevPos, st._fixedSimPos, a);
        st._bildAlpha = a; // der Rest dieses Bilds — der Ritt im Bild liest ihn EINMAL (`_tickMountedMovement`)
        // V18.356 — merken, WAS wir mesh setzten → der nächste _loopFixedStep unterscheidet
        // „unangetastet" (Sim wiederherstellen) von „extern teleportiert" (übernehmen).
        if (!st._fixedRenderPos) st._fixedRenderPos = mesh.position.clone();
        else st._fixedRenderPos.copy(mesh.position);
    }

    // ===== DETERMINISTISCHER INPUT-REPLAY =====
    // Die Spieler-Simulation ist eine REINE Funktion (Position × Dichtefeld × Input × dt) — kein
    // Float-Drift, kein Math.random, keine ungemessene Zeit: derselbe Start + dieselbe Input-Folge ⇒
    // bit-identisches Ergebnis. Die bit-Gleichheit zweier Läufe IST der Beweis; Lockstep-MP baut darauf.

    // Hält den Input dieses Frames fest (im Loop nach `_loopPlayerMovement`). Genau die
    // Größen, die Bewegung + Feld-Schritt deterministisch treiben: die Leib-Felder der Verb-Tafel (analog),
    // der Blick-Yaw und das Zeit-Delta.
    _replayCaptureFrame(delta) {
        const rec = this.state._replayRec;
        if (!rec) return;
        if (rec.frames.length >= AnazhRealm.REPLAY_MAX_FRAMES) {
            this.state._replayRec = null; // Sicherheits-Cap gegen unbegrenztes Wachstum
            return;
        }
        const T = this.state.verbTafel;
        rec.frames.push({
            dt: delta,
            yaw: this.state.yaw,
            vor: T.vor,
            quer: T.quer,
            sprint: T.sprint,
            sprung: T.sprung,
            rutsch: T.rutsch,
        });
    }

    // Beginnt eine Aufnahme: friert den Start-Zustand ein (Position + die feld-eigene
    // Velocity + `_fieldVy` + Yaw) und öffnet den Frame-Puffer.
    startReplayRecording() {
        const s = this.state,
            pm = s.playerMesh;
        if (!pm || !s.playerVel) return false;
        s._replayRec = {
            start: this._replaySnapshotState(),
            frames: [],
        };
        return true;
    }

    stopReplayRecording() {
        const rec = this.state._replayRec;
        this.state._replayRec = null;
        return rec;
    }

    // Der vollständige deterministische Zustand des Spieler-Schritts.
    _replaySnapshotState() {
        const s = this.state,
            pm = s.playerMesh;
        return {
            x: pm.position.x,
            y: pm.position.y,
            z: pm.position.z,
            vx: s.playerVel.x(),
            vy: s.playerVel.y(),
            vz: s.playerVel.z(),
            fieldVy: s._fieldVy || 0,
            yaw: s.yaw,
        };
    }

    // Spielt eine Aufnahme DETERMINISTISCH ab: setzt den Start zurück und füttert jede Input-Frame durch DENSELBEN Spieler-Schritt
    // wie der Sim-Schritt (`_stepFixedSim`: die ganze Verb-Tafel, die Bewegung im festen dt der Frame, der Feld-Schritt, die
    // Geräte, der Ritt — w4-koerper-park: vorher fehlten der Rutsch, das feste dt und die Geräte, ein aufgenommener Rutsch spielte
    // nie zurück). `rec.spur` (ein Array) nimmt je Frame die Zeile des Takts (koerper `leibTaktZeile` über `rec.boden`, das Gerät
    // mit der Kennung `rec.geraet`). Gibt den End-Zustand zurück; der Spieler bleibt dort, seine Hilfszustände kehren zurück.
    replayRun(rec) {
        if (!rec || !Array.isArray(rec.frames)) return null;
        const s = this.state,
            pm = s.playerMesh;
        if (!pm || !s.playerVel) return null;
        // Start restaurieren.
        pm.position.set(rec.start.x, rec.start.y, rec.start.z);
        s.playerVel.setValue(rec.start.vx, rec.start.vy, rec.start.vz);
        s._fieldVy = rec.start.fieldVy;
        s.yaw = rec.start.yaw;
        // Die Bewegungs-/Erdungs-Hilfszustände auf den Start eines frischen Leibs (die Werte des Konstruktors), damit zwei
        // Replays vom selben Start bit-gleich laufen (kein Carry-over): die Bewegung liest sie VOR dem ersten Feld-Schritt
        // (leib.K1) — der Sprung-Puffer des Vor-Replays sprang sonst im ersten Schritt des nächsten.
        const frisch = {
            verbTafel: Object.assign({}, s.verbTafel, { rutsch: false, gehalten: {} }),
            _lastMoveT: 0,
            _fieldWasGrounded: false,
            isInAir: false,
            onSteepSlope: false,
            groundNormalY: 1,
            lastGroundedTime: 0,
            isJumping: false,
            _jumpPressedAt: undefined,
            _spaceWasDown: undefined,
            _cWasDown: false,
            _parkourSlide: null,
            _parkourKletter: 0,
            leibVerb: null,
            _verbLage: null,
            _wandKontaktAt: null,
            playerUnderwater: false,
            playerEyesUnderwater: false,
            _groundedCache: undefined,
            _groundedCachedAt: undefined,
        };
        // der Stoß-Zustand des Leibs (physik.K5): das Replay beginnt ohne Stoß, der des Spiels kehrt danach zurück
        for (const k of AnazhRealm._leibTakt().LEIB_STOSS_FELDER) frisch[k] = null;
        const gerettet = {};
        for (const k in frisch) ((gerettet[k] = s[k]), (s[k] = frisch[k]));
        let t = 0;
        for (let i = 0; i < rec.frames.length; i++) {
            const f = rec.frames[i];
            Object.assign(s.verbTafel, {
                vor: f.vor,
                quer: f.quer,
                sprint: !!f.sprint,
                sprung: !!f.sprung,
                rutsch: !!f.rutsch,
            });
            s.yaw = f.yaw;
            t += f.dt;
            // die Ordnung des Sim-Schritts (`_stepFixedSim`): erst die Bewegung (setzt die Intent-Velocity dieses
            // Schritts), dann der Feld-Schritt (integriert sie + Kollision), die Geräte, der Ritt.
            this._loopPlayerMovement(t, f.dt);
            this._stepCharacter(f.dt, t);
            this._geraeteSchwingen(f.dt);
            this._rittSchritt(f.dt);
            if (rec.spur) {
                const a = rec.geraet && (this._leibAngeboteListe || []).find((g) => g.id === rec.geraet);
                rec.spur.push(
                    AnazhRealm._leibTakt().leibTaktZeile(
                        s,
                        [pm.position.x, pm.position.y - AnazhRealm.PLAYER_FOOT_OFFSET, pm.position.z],
                        rec.boden || 0,
                        a
                    )
                );
            }
        }
        const end = this._replaySnapshotState();
        Object.assign(s, gerettet);
        return end;
    }

    // ═══ DIE SPUR (spielgang.K1) — die Aufnahme der Spieler-Eingaben und ihr Abspieler ═══
    // Die Spur steht am Rand des Geräts: was der Browser der Seite liefert — jedes Tasten-, Zeiger- und Rad-Ereignis, die
    // Eingabe in ein Feld, der Fokus, der gefangene Zeiger und das Gamepad —, gestempelt mit dem Sim-Schritt der Welt-Uhr seit
    // der Kontrolle (der Ladeschirm weicht; was er hält, gehört keinem). Der Abspieler liefert dasselbe zurück: er wirft jedes
    // Ereignis an sein Ziel (dieselben Hörer, derselbe Pfad — kein Zwilling der Eingabe), steht für den gefangenen Zeiger und
    // das Gamepad ein wie das Gerät und wirft am Kopf jedes Takts und jedes Sim-Schritts, was fällig ist: der Schritt n sieht,
    // was der Aufnahme vor dem Schritt n ankam. `?spur=aufnahme` nimmt ab dem Boot auf (`_spurText`), `?spur=<pfad>` spielt die
    // Datei ab dem Boot. Eine Zeile: `<schritt> <art> <ziel> <felder …>` (die Felder je Familie nennt `AnazhRealm.SPUR`).
    async _spurAnlegen() {
        const quelle = typeof location !== "undefined" ? new URLSearchParams(location.search).get("spur") : null;
        if (!quelle) return;
        const S = AnazhRealm.SPUR;
        const sp = (this._spur = {
            quelle,
            schritt: 0,
            zeilen: [],
            marken: {},
            i: 0,
            verfehlt: [],
            zeiger: null,
            pad: null,
        });
        const padLesen = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : () => [];
        if (quelle === "aufnahme") {
            sp.auf = true;
            const g = this._schirm(); // der Kopf der Spur nennt den Schirm aus der EINEN Quelle (gate:schirm-monotonie Q)
            sp.schirm = [g.breite, g.hoehe];
            for (const art of Object.values(S.arten).flat())
                window.addEventListener(art, (e) => this._spurNimm(e), { capture: true, passive: true });
            // das Gamepad, wie das Spiel es liest (`_eingabeTakt`): jeder Wechsel seines Stands ist eine Zeile
            Object.defineProperty(navigator, "getGamepads", {
                configurable: true,
                value: () => {
                    const liste = padLesen();
                    if (!this._ladeschirmSteht()) this._spurPadNimm(liste);
                    return liste;
                },
            });
            this.log("Spur: die Aufnahme läuft ab der Kontrolle", "INFO");
            return;
        }
        try {
            const datei = await (await fetch(quelle)).json();
            if (datei.art !== S.art || datei.fassung !== S.fassung)
                throw new Error(`keine Spur der Fassung ${S.fassung}`);
            Object.assign(sp, {
                zeilen: datei.zeilen.map((z) => z.split(" ")),
                marken: datei.marken,
                ende: datei.schritte,
            });
        } catch (err) {
            sp.fehler = String(err && err.message ? err.message : err);
            this._bruchMelden(`Spur ${quelle}: ${sp.fehler}`);
            return;
        }
        // DAS GERÄT steht ein: der gefangene Zeiger und das Gamepad sind der Stand der Spur
        Object.defineProperty(document, "pointerLockElement", { configurable: true, get: () => sp.zeiger });
        Object.defineProperty(navigator, "getGamepads", { configurable: true, value: () => [sp.pad] });
        this.log(`Spur: ${sp.zeilen.length} Eingaben über ${sp.ende} Schritte aus ${quelle}`, "INFO");
    }

    // Der Name eines Ziels: das Fenster `w`, das Dokument `d`, der Leib `b`, eine Kennung `#id`, sonst die Kette der Kinder-Plätze
    // ab der nächsten Kennung (`#workshop-list/6/1`: das erste Kind des sechsten Kinds).
    _spurZiel(el) {
        if (el === window) return "w";
        if (el === document) return "d";
        if (el === document.body) return "b";
        if (!el || !el.tagName) return null;
        if (el.id) return "#" + window.CSS.escape(el.id);
        const p = el.parentElement;
        return p && `${this._spurZiel(p)}/${[...p.children].indexOf(el) + 1}`;
    }

    _spurZielVon(name) {
        const [kopf, ...kette] = name.split("/");
        let el = { w: window, d: document, b: document.body }[kopf] || document.querySelector(kopf);
        for (const i of kette) el = el && el.children[i - 1];
        return el || null;
    }

    // DIE AUFNAHME: ein Ereignis am Rand des Geräts → eine Zeile (ab der Kontrolle), die Felder ohne die Nullen am Ende. Die Bewegung
    // des Zeigers verschmilzt je Schritt und Ziel (die Summe der Wege, die letzte Lage); ein getipptes Zeichen geht als Einfügung
    // (`+`), jeder andere Wechsel eines Felds als sein Wert (`=`).
    _spurNimm(e) {
        const sp = this._spur;
        // nur, was das Gerät lieferte (isTrusted): ein Ereignis, das die Seite selbst wirft, ist keine Eingabe; der Stand eines
        // Knopfs (Radio, Haken) folgt seinem Klick, das Fenster verliert den Fokus nur als Fenster
        if (!e.isTrusted || this._ladeschirmSteht() || (e.type === "blur" && e.target !== window)) return;
        if (e.type === "input" && /^(checkbox|radio)$/.test(e.target.type)) return;
        const [S, enc, n] = [AnazhRealm.SPUR, AnazhRealm._spurKodiere, (x) => Math.round(x * 1000) / 1000];
        const ziel =
            e.type === "pointerlockchange"
                ? this._spurZiel(document.pointerLockElement) || "-"
                : this._spurZiel(e.target);
        if (!ziel) return;
        const mods =
            (e.shiftKey ? 1 : 0) | (e.ctrlKey ? 2 : 0) | (e.altKey ? 4 : 0) | (e.metaKey ? 8 : 0) | (e.repeat ? 16 : 0);
        const fam = S.familie[e.type];
        const t = e.target;
        let f = [];
        if (fam === "taste") f = [enc(e.key), e.code || "-", mods];
        else if (fam === "zeiger")
            f = [n(e.clientX), n(e.clientY), n(e.movementX || 0), n(e.movementY || 0), e.button, e.buttons, mods];
        else if (fam === "rad") f = [n(e.clientX), n(e.clientY), n(e.deltaX), n(e.deltaY), e.deltaMode, mods];
        else if (fam === "feld")
            f =
                e.inputType === "insertText" && e.data
                    ? ["+", enc(e.data)]
                    : ["=", enc(t.isContentEditable ? t.textContent : t.value)];
        const letzte = sp.zeilen[sp.zeilen.length - 1];
        if (
            e.type === "mousemove" &&
            letzte &&
            letzte[0] === sp.schritt &&
            letzte[1] === "mousemove" &&
            letzte[2] === ziel
        ) {
            const [, , , , , mx = 0, my = 0] = letzte;
            f[2] = n(mx + f[2]);
            f[3] = n(my + f[3]);
            sp.zeilen.pop();
        }
        while (f.length && f[f.length - 1] === 0) f.pop();
        sp.zeilen.push([sp.schritt, e.type, ziel, ...f]);
    }

    // Das Gamepad der Aufnahme: das erste verbundene, Achsen und Knopf-Werte; jede Änderung eine Zeile, `-` getrennt.
    _spurPadNimm(liste) {
        const sp = this._spur;
        let gp = null;
        for (const g of liste || []) if (!gp && g && g.connected) gp = g;
        const r = (x) => Math.round(x * 1000) / 1000;
        const stand = gp ? [gp.axes.map(r).join(","), gp.buttons.map((b) => r(b.value)).join(",")] : ["-", "-"];
        if (stand.join(" ") === (sp.padStand || "- -")) return;
        sp.padStand = stand.join(" ");
        sp.zeilen.push([sp.schritt, "pad", "-", ...stand]);
    }

    // Die Marke eines Spielgang-Schritts (ankommen · laufen · bauen …) am Schritt der Aufnahme.
    _spurMarke(name) {
        if (this._spur && this._spur.auf) this._spur.marken[name] = this._spur.schritt;
    }

    // Die Spur als Datei (spec/): Kopf, Marken und je Eingabe eine Zeile.
    _spurText() {
        const sp = this._spur;
        const S = AnazhRealm.SPUR;
        const kopf = {
            art: S.art,
            fassung: S.fassung,
            schritt_s: AnazhRealm.FIXED_DT,
            schirm: sp.schirm,
            schritte: sp.schritt,
        };
        return JSON.stringify(
            Object.assign(kopf, { marken: sp.marken, zeilen: sp.zeilen.map((z) => z.join(" ")) }),
            null,
            1
        );
    }

    // DER ABSPIELER am Kopf jedes Takts (vor `_eingabeTakt`) und jedes Sim-Schritts (`_stepFixedSim`, `schritt` true: danach
    // zählt der Schritt): jede fällige Zeile an ihr Ziel. Die Aufnahme zählt dieselben Schritte.
    _spurTakt(schritt) {
        const sp = this._spur;
        if (sp.fehler || this._ladeschirmSteht()) return;
        if (!sp.auf)
            while (sp.i < sp.zeilen.length && +sp.zeilen[sp.i][0] <= sp.schritt) this._spurWirf(sp.zeilen[sp.i++]);
        if (!schritt) return;
        sp.schritt++;
        if (!sp.auf && sp.schritt === sp.ende)
            this.log(
                `Spur: abgespielt, ${sp.zeilen.length} Eingaben, ${sp.verfehlt.length} ohne Ziel`,
                sp.verfehlt.length ? "WARN" : "INFO"
            );
    }

    _spurWirf(z) {
        const [sp, S, dec] = [this._spur, AnazhRealm.SPUR, decodeURIComponent];
        const [, art, name, ...f] = z;
        const ziel = art === "pad" || art === "pointerlockchange" ? document : this._spurZielVon(name);
        if (!ziel) return void sp.verfehlt.push(z.join(" "));
        const fam = S.familie[art];
        const zahl = (i) => +(f[i] || 0);
        const m = (b) => ({ shiftKey: !!(b & 1), ctrlKey: !!(b & 2), altKey: !!(b & 4), metaKey: !!(b & 8) });
        const o = { bubbles: true, cancelable: true, composed: true };
        if (art === "pad") {
            const [ax, kn] = f.map((x) => (x === "-" ? null : x ? x.split(",").map(Number) : []));
            sp.pad = ax && {
                connected: true,
                axes: ax,
                buttons: (kn || []).map((v) => ({ value: v, pressed: v > S.padDruck })),
            };
        } else if (art === "pointerlockchange") {
            sp.zeiger = name === "-" ? null : this._spurZielVon(name);
            document.dispatchEvent(new window.Event(art));
        } else if (art === "focusin") {
            if (document.activeElement !== ziel && ziel.focus) ziel.focus();
        } else if (fam === "taste")
            ziel.dispatchEvent(
                new window.KeyboardEvent(
                    art,
                    Object.assign(o, m(zahl(2)), { key: dec(f[0]), code: f[1], repeat: !!(zahl(2) & 16) })
                )
            );
        else if (fam === "zeiger") {
            const [clientX, clientY, movementX, movementY, button, buttons, b] = [0, 1, 2, 3, 4, 5, 6].map(zahl);
            ziel.dispatchEvent(
                new window.MouseEvent(
                    art,
                    Object.assign(o, m(b), { clientX, clientY, movementX, movementY, button, buttons, view: window })
                )
            );
        } else if (fam === "rad") {
            const [clientX, clientY, deltaX, deltaY, deltaMode, b] = [0, 1, 2, 3, 4, 5].map(zahl);
            ziel.dispatchEvent(
                new window.WheelEvent(art, Object.assign(o, m(b), { clientX, clientY, deltaX, deltaY, deltaMode }))
            );
        } else if (fam === "feld") {
            const [wie, wert] = [f[0], dec(f[1] || "")];
            if (ziel.isContentEditable) ziel.textContent = wie === "+" ? ziel.textContent + wert : wert;
            else if (wie === "+") ziel.setRangeText(wert, ziel.selectionStart, ziel.selectionEnd, "end");
            else ziel.value = wert;
            ziel.dispatchEvent(
                new window.InputEvent(art, {
                    bubbles: true,
                    inputType: wie === "+" ? "insertText" : "",
                    data: wie === "+" ? wert : null,
                })
            );
        } else ziel.dispatchEvent(new window.FocusEvent(art));
    }

    _loopSelfAnalysis(currentTime) {
        // ### Selbstanalyse + Nexus-Evolution-Trigger ###
        // `selfAwarenessAnalyze` macht den FPS-/Tunneling-/Boden-Check, `evolveNexus` queued ein
        // DSL-Programm in den `nexusEvolutionQueue` (Zeit-Schwelle 5 s).
        if (currentTime - this.state.lastSelfAnalysis >= 5.0) {
            this.selfAwarenessAnalyze();
            // Wirk-Tropf: langsame Grund-Regeneration gegen permanente Verarmung (die echte Regeneration ist
            // die Wertung); atmet mit der Balance (ruhig → voll, gekippt → 40 %).
            if (this.state.nexusWirk === undefined) this.state.nexusWirk = AnazhRealm.NEXUS_WIRK.start;
            this.state.nexusWirk = Math.min(
                AnazhRealm.NEXUS_WIRK.max,
                this.state.nexusWirk + AnazhRealm.NEXUS_WIRK.idleRegenPer5s * (0.4 + 0.6 * this._emotionBalanceFactor())
            );
            // E3 (gigant-plan §5 — Mana-Symmetrie): MANA regeneriert am SELBEN
            // 5-s-Takt — schneller, wo der Spieler magie-leitend IST (statTags)
            // ODER auf magie-leitendem Feld steht (auraAt — das Feld speist).
            {
                const p = this.state.player;
                if (p) {
                    const tags = p.statTags || {};
                    const lead = Math.max(0, Math.min(1, tags.magieleitung || 0));
                    let fieldLead = 0;
                    const pm = this.state.playerMesh && this.state.playerMesh.position;
                    if (pm && typeof this.auraAt === "function") {
                        const a = this.auraAt(pm.x, pm.z);
                        fieldLead = Math.max(0, Math.min(1, (a && a.magieleitung) || 0));
                    }
                    p.manaMax = Math.round(40 + 80 * lead);
                    if (typeof p.mana !== "number") p.mana = p.manaMax;
                    p.mana = Math.min(p.manaMax, p.mana + 2 + 6 * (0.4 * lead + 0.6 * fieldLead));
                }
            }
            // Kein Physik-Selbstheil hier: der EINE fps-Regler ist der Perf-Regelkreis — Physik-Resets heilen
            // keinen render-gebundenen fps-Drop.
            this.journalTick(currentTime);
            // die Ruhe der Welt-KI (ki.K5): nach `KI_RUHE_S` ohne Satz und Eintrag wärmt sie ihren Vertrag vor (`_kiVorwaermen`)
            this._kiRuhe();
            // Welle 3 F — Welt-Info nur alle 5 s aktualisieren (gleicher
            // Takt wie selfAwareness; DOM-Cost ist gering aber nicht null).
            this.updateWorldInfo();
        }
        // Der Nexus atmet mit der Last: Basis-Intervall 24 s; ist der Frame über Budget (`_frameOverBudget`,
        // derselbe Zeit-Zustand wie Laub-/Ring-Regler), streckt es sich ×2 (gedeckelt) — still, nie tot.
        // Auch die Registrierung wartet auf die Bühne; nexusLastEvolution ist der Boot-Stempel → kein Burst.
        // SEINE GEBURT TRIFFT DAS MEMO (K60, w4-b-streu): er wirft erst, wenn die Kreaturen bereit sind (`_kreaturenBereit`:
        // das erste Weltbild und der Ofen-Vorrat) — sein `spawn_creature` goss sonst die Gattung im Haupt-Faden, sobald die
        // Bühne vor dem Bild stand (swiftshader kalt 5,5 s unter dem Ladeschirm, `_ofenKreaturTemplate`).
        // Nur der Hebel der Geburt wartet auf den Ofen (`_nexusHebel`, nexus 4): bis dahin hielt das Warten den ganzen Ausgleich — an
        // der Meister-Welt stellt jeder Tausch eines Tier-Buchs den Vorrat neu an (`_ofenVorratSteht` false), der Nexus las nie.
        if (this.nexus && this._buehneSteht()) {
            const evoInterval = this.state.nexusEvolutionInterval * (this.state._frameOverBudget ? 2.0 : 1.0);
            if (currentTime - this.state.nexusLastEvolution >= evoInterval) {
                this.evolveNexus(currentTime);
            }
        }
    }

    _loopWeatherAndGrowth(delta) {
        // ### Kreaturen und Wetter ### — das Wachsen der Tiere (updateGrowth, ×1,01 je 5-%-Würfel, V7.66) ist gefallen:
        // die Größe ist die Achse bodySize aus der Identität (Leben-Prüfung R-D2: ×1,05 in Minuten, der Reload setzte
        // zurück).
        // jedes Glied des Lebens ein Teil der Buch-Uhr (die Domäne „creatures“ des Reglers ist ihre Summe, PERF_DOMAENE)
        this._perfSenseLap("_loopWeatherAndGrowth");
        this.updateCreatures(delta);
        this._perfSenseLap("updateCreatures");
        this._tickBewohner(delta); // die Bewohner der Siedlungen (Meisterkarte mensch.K1)
        this._perfSenseLap("_tickBewohner");
        this._tickVerkehr(); // wer einsteigt, heimfährt, aussteigt; der Leib am Steuer (Leiter mensch.netz.verkehr)
        this._perfSenseLap("_tickVerkehr");
        this._vogelTakt(); // die Vögel des Hör-Kreises (Klang K1: jeder Ruf hat einen Leib)
        this._perfSenseLap("_vogelTakt");
        this._fischTakt(delta); // die Fische lesen die Strömung (luftwasser.K3)
        this._perfSenseLap("_fischTakt");
        this._bestaeuberTakt(delta); // die Bestäuber lesen Blüte, Wind, Feuchte und Tag (luftwasser.K4)
        this._perfSenseLap("_bestaeuberTakt");
        this._artenImBild(); // die Arten im Bild nennen ihre Sprosse (leben.tiere.arten S1)
        this._perfSenseLap("_artenImBild");
        this._tierZeilen(); // die Gesetz-Zeilen der Tiere: Strouhal und Fußfall, Streifgebiet, Gruppe und Räuber
        this._perfSenseLap("_tierZeilen");
        // DER WETTER-ZUG AUF DER WELT-UHR (wetter.K1, feld.K2#2): je `WETTER_ZUG_SEK` (120 s) der Welt-Uhr (`spielZeit`) EIN Zug
        // (`_wetterZugZiehen`). Steht das Wort des Spielers (`wetterWort`) oder der Halt einer Messung, zählt er seinen Zug und
        // zieht nicht (danach steht das Wetter bis zum nächsten): der Zug bleibt eine Funktion der Welt-Uhr, auch unter dem Wort,
        // das jetzt auch sein Gesetz schreibt (wetter-ein-schreiber; vorher stand er unter dem Wort, und zwei Seiten mit Wort
        // trugen denselben alten Zug, gleich welche Uhr galt — gate:mp-sync (e)(f) Selbsttest). Er wartet auf die Bühne.
        // jedes der drei Glieder der Welt-Uhr steht beim eigenen Namen in der Buch-Uhr (A220: bis hier zählten sie unter
        // `_loopWeatherAndGrowth`, an 30/120 hielt dieses Glied 187 ms je Bild ohne Täter)
        this._pegelUhr(); // der Pegel folgt der Welt-Uhr: der Regen fließt über die Lag-Zeit seines Laufs ab, die Dürre senkt ihn
        this._perfSenseLap("_pegelUhr");
        this._hangTakt(); // der Hang unter dem Regen: der Boden sättigt, ohne Wurzeln geht er ab (gelaende-core `HANG`)
        this._perfSenseLap("_hangTakt");
        this._wetterUhrTakt(); // im Bild zog er schon vor dem Tag (dann hier still); wer den Takt allein treibt, zieht ihn hier
        this._perfSenseLap("_wetterUhrTakt");
    }

    // DAS WETTER VOR DEM HIMMEL (A160, Satz 8): der Zug der Welt-Uhr zieht im Takt VOR dem Tag (`tickDayNight`), damit Abdruck,
    // Tafeln und Wolke des ersten Bilds nach einem Sprung der Uhr das Wort tragen, das die Front zu dieser Uhr spricht. Bis hier zog
    // er nach dem Himmel (`_loopWeatherAndGrowth`): das Bild des Sprungs malte Medium und Himmels-Sicht des alten Worts, die Leine
    // hielt sie (Koordinator 16.12., Markt +3,6884 T: Sonnenschatten unter grauem Himmel; die Wache „Himmel-Abdruck kommt nach").
    _wetterUhrTakt() {
        const st = this.state;
        const zug = Math.floor(st.spielZeit / AnazhRealm.WETTER_ZUG_SEK);
        if (!this._buehneSteht()) return;
        // DIE LUFT DER SCHAU (A194): hält eine Fahrt die Sonne (`_schauUhr`), hält sie auch das Wetter — EIN Wort (`_schauLuft`), bis
        // sie endet; dann trägt `_wetterZug` keinen Zug und der nächste Takt zieht die Front zur Uhr. Bis hier zog die Uhr der Fahrt
        // in 30 s rund 25 Worte, die Tafeln der Atmosphäre kamen je ein Wort zu spät: die Blende sprang zwischen 0,44 und 19,7.
        // Das Wort des Spielers steht darüber wie über jedem Zug
        const luft = this._fahrt && this._fahrt.schau != null && !st.wetterWort ? this._fahrt.luft : null;
        if (luft) {
            if (this._wetterZug === "schau" && st.weather === luft) return;
            this._wetterZug = "schau";
            this._setWeather(luft, "auto-zug", { von: luft, beginn: zug * AnazhRealm.WETTER_ZUG_SEK });
            return;
        }
        // das Wort ist Geschichte (A160): läuft es aus, zieht der Takt sofort die Front am Ort, der Übergang geht AUS dem Wort
        const wort = st.wetterWort;
        const lief = this._wetterWortLaeuft();
        if (zug === this._wetterZug && !lief) return;
        this._wetterZug = zug;
        if (!st.wetterWort && !this._messHalt()) this._wetterZugZiehen(zug, lief ? wort : undefined);
    }

    // DER ZUG `zug` ZIEHT: das Wort des Wunschs der Welt aus dem Fenster des Zugs davor (`_wunschDesZugs` — Nexus, seine Gesetze,
    // das Gemüt, die Wesen schreiben nie selbst, ihr Wunsch ist ein Akt mit Stempel, `_wunschAkt`), sonst das Wort der Front am
    // Ort zur Zeit des Zugs (`_wetterAmOrt`: phyto-core wetterAt über Saat, Ort und Uhr), und geht ab DIESER Zeit 45 s über aus
    // dem Wort, das die Front einen Zug vorher am Ort trug. Wort, Übergang und Schreiber sind eine Funktion von Saat, Ort,
    // Welt-Uhr und den Akten — nie davon, was vorher galt: zwei Seiten einer Uhr, ein Reload mitten im Sturm und ein Akt, der
    // spät kam (`_wunschNimm` zieht neu), stehen im selben Übergang. Bis feld.K2#2 zählte jede Seite ihre Sitzung
    // (`weatherEffectTime`) und ihre Wanduhr, danach zog sie den Wunsch ihres eigenen Nexus, und ein Zug ohne neues Wort ließ den
    // Übergang des vorigen stehen.
    _wetterZugZiehen(zug, ausWort) {
        const st = this.state;
        const Z = AnazhRealm.WETTER_ZUG_SEK;
        const wunsch = this._wunschDesZugs(zug);
        const pm = st.playerMesh;
        const [x, z] = pm ? [pm.position.x, pm.position.z] : [0, 0];
        const next = wunsch ? wunsch.wort : this._wetterAmOrt(x, z, zug * Z);
        const von = ausWort || this._wetterAmOrt(x, z, (zug - 1) * Z);
        this._pegelVergangenheit(x, z); // eine Welt ohne Gedächtnis des Pegels tritt mit ihrer Vergangenheit in die Front
        if (next !== st.weather)
            this.log(`Das Wetter zieht zu ${next}${wunsch ? ` (Wunsch: ${wunsch.quelle})` : ""}`, "INFO");
        else if (wunsch) this.log(`Das Wetter bleibt ${next} (Wunsch: ${wunsch.quelle})`, "INFO");
        this._setWeather(next, "auto-zug", { von, beginn: zug * Z, wunsch });
    }

    // DIE SAAT DER WOLKEN-UHR (s, < 1 h): aus der Saat der Welt gestreut — jede Welt beginnt mit ihrem eigenen Himmel, dieselbe Welt
    // auf jedem Gerät mit demselben
    _wolkenSaat() {
        const s = AnazhRealm._saatJe(this); // wie die Grammatik der Bäume
        let h = 2166136261; // FNV-1a
        for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
        return (h >>> 0) % 3600;
    }

    // DIE EINE REGEL DER WELT-UHR (feld.K2#2): eine Uhr von außen — der Stand beim Laden, der Mitspieler in jedem Ort (`pos.w`) —
    // gilt, wenn sie später ist; die Uhr geht nie zurück. So tragen alle Seiten eines Raums die Uhr der ältesten, ohne dass
    // ein Zustand reist: Wetter, Leben, Brand und Nässe folgen ihr als Funktion.
    // Ein Sprung der Welt-Uhr (die Uhr eines Mitspielers, ein geladener Stand) ist ein Sprung der Uhr wie der der Stunde: wer
    // seinen Tag aus der Uhr liest, stellt sich neu (`_weltUhrSprung`, die Bewohner in `_bewohnerTakt` — der Tag danach ist
    // f(Same, t), nie die Folge der Takte davor)
    _weltUhrNimm(t) {
        // die Regel gilt dem JETZT (A174): fährt eine Fahrt, nimmt das Jetzt die spätere Uhr, die betrachtete Zeit bleibt der Fahrt
        const F = this._fahrt;
        if (F) {
            if (Number.isFinite(t) && t > F.jetzt) F.jetzt = t;
            return;
        }
        if (!(Number.isFinite(t) && t > this.state.spielZeit)) return;
        if (t - this.state.spielZeit >= AnazhRealm.WELT_UHR_SPRUNG_S)
            this._weltUhrSprung = (this._weltUhrSprung | 0) + 1;
        this.state.spielZeit = t;
    }

    // DIE UHR EINER NEUEN WELT (`_weltUhrNeu(t)`): nur die Geburt stellt die Welt-Uhr zurück — eine Messung, die je Saat ab einer
    // festen Welt-Uhr misst (gate:kreatur-leben, gate:wetter-wache, die Stunde der Fahr-Probe) oder zu ihrem Anfang zurückkehrt,
    // bestellt sie hier. Der Anker des Tags springt mit (`_uhrSpielZeit`: sonst stünde der Tag, bis die Uhr den alten Anker
    // einholt). Ein Sprung (`_weltUhrSprung`) ist die Geburt NICHT: wer eine Welt gebiert, stellt ihren Bestand selbst — der
    // Sprung nähme die Ströme der Saat (`_bestandSprung`: gate:kreatur-takt Teil 2 maß acht Saaten als eine). Bis
    // beobachter-ein-weg schrieben acht Proben die Welt-Uhr selbst (auch rückwärts), und der Tag stand.
    _weltUhrNeu(t = 0) {
        // die Uhr der Welt nimmt nur endliche Zeit (A140): eine nicht endliche Geburt stellt nichts und steht beim Namen
        if (!Number.isFinite(t))
            return this._bruchMelden(`WELT-UHR: _weltUhrNeu(${t}) — keine endliche Zeit, die Uhr bleibt`);
        this.state._uhrSpielZeit = t;
        this.state.spielZeit = t;
    }

    // Reiner Prioritäts-Dispatcher (Job-System, single-thread). jobs: [{name, prio, run(ms)}] — in der Reihe ihres Rangs, jeder am
    // EINEN Tor der Bau-Arbeit (`_bauer`): solange die Frist des Takts offen ist, trägt ein Job ihren Rest (`ms`; prio 0, der
    // Strom, fragt sie selbst), nach ihr geht nur der EINE mit Vortritt sein Pflicht-Stück (ms 0). Bis w28-takt-frist hielt er
    // daneben eine zweite Uhr (der Budget-Pool aus dem Bild-Soll 17 ms, ab dem Planer gezählt, mit einem Zeit-Boden je Job) —
    // unter „Regler voll" 1 000 ms, keine Grenze. Setzt KEIN State; gibt die gelaufenen Job-Namen zurück.
    _dispatchFrameJobs(jobs) {
        const ran = [];
        const sorted = jobs.slice().sort((a, b) => (a.prio || 0) - (b.prio || 0));
        this._schedFrameNo = (this._schedFrameNo || 0) + 1; // der 4er-Takt der Terrain-zuerst-Regel (`_dekoWartet`)
        const Q = this._jobQuelle || (this._jobQuelle = Object.create(null)); // der Lauf je Job: sein Buch (`_buchVon`)
        for (const job of sorted) {
            if (!job || typeof job.run !== "function") continue;
            if (!Q[job.name]) Q[job.name] = job.run;
            try {
                if (this._bauer(job.name, AnazhRealm._jobLauf, job)) ran.push(job.name);
            } catch (e) {
                this._loopErrorBoundary(e);
            }
        }
        return ran;
    }

    // DIE TERRAIN-ZUERST-REGEL (EINE Stelle, Leser: der Deko-Job und `_foundryRewarmColdTrees`): baute dieser Takt
    // Terrain, wartet die Deko — nie länger als bis zum 4. Takt (`_schedFrameNo`), dann baut sie unter der EINEN Frist
    // wie jeder Bauer (`_bauer`). Bis K40 wartete sie, solange der Strom Chunks lieferte: auf dem Radeon
    // baute jeder von 160 Takten nach einem Umzug Terrain, die Nah-Wiese lief 0-mal und 925 Büschel blieben am alten Ort.
    _dekoWartet() {
        if (this._ladeTakt()) return false;
        return !!this.state._frameChunksBuilt && (this._schedFrameNo || 0) % 4 !== 0;
    }

    // DER LADE-TAKT (K60): steht der Ladeschirm (`_ladeschirmSteht`, die DOM-Wahrheit) vor dem ersten Weltbild, zeigt kein
    // Frame die Welt — und keine Taste gehört ihr. Die Drosseln des Spiels (die EINE Frist des Takts und ihr Tor, die
    // Terrain-zuerst-Regel, `_frameOverBudget` mit seinen Lesern: Platzieren 1 je Takt, Karten 4/s, ein Dorf-Slot je
    // Drossel-Takt, Gras 1 Chunk je Frame, die Ring-Rampe bis zum Existenz-Boden, drei Fern-Scheiben im Flug — gate:takt T9)
    // schützen den Takt, den der Spieler sieht. Unter dem Ladeschirm hielten sie die
    // Welt fest: Radeon kalt rissen ALLE Frames das Budget, der Takt-Planer gab der Welt 2 ms je Frame, und jeder Leser
    // des ersten Weltbilds lief mit der Frame-Rate des Boots (4–8 Frames je Sekunde) statt mit der Arbeit. Jetzt trägt
    // jeder Lade-Frame LADE_TAKT_MS Arbeit, und keine Drossel des Spiels greift.
    _ladeTakt() {
        const r = this.state.renderer;
        // … und unter dem Vorhang des Sprungs (ankunft2, `_sprungVorhangWache`): der Sprung über den geladenen Ring ist eine Ankunft
        // wie das Laden — derselbe Schirm, derselbe Takt
        // … und unter dem Zoom der Reise, solange er das Auge über dem Ort hält (`_reiseZoomOben`, netz-portal.js): er ist ihr Vorhang
        return (
            !(r && r._isHeadlessNull) &&
            (((!this.state._weltbildDa || !!this._sprungVorhang) && this._ladeschirmSteht()) || this._reiseZoomOben())
        );
    }

    // DER PSO-VORBAU GILT JETZT (w16-lade-atem, ankunft.K5): unter dem Ladeschirm UND im Takt des Loops (`_imTakt`) — ein Render
    // außerhalb der Welt-Szene wartet dann auf seine Pipeline, statt sie synchron zu bauen; der nächste Takt zeichnet ihn neu.
    // Wer außerhalb des Takts zeichnet, liest danach (Probe, `_himmelFrisch`, Aufnahme): er zeichnet ganz, wie vor dem Vorbau.
    _psoVorbau() {
        return this._imTakt === true && this._ladeTakt();
    }
    // DER VORBAU DES EINMAL-RENDERS (`_einmalRender`, w25-ankunft-block): unter dem Ladeschirm wie jeder Render außerhalb der Welt
    // (`_psoVorbau`), nach dem Bild in jedem Takt des laufenden Loops — ein Pass, der dann zum ersten Mal zeichnet (der Spiegel,
    // die Horizont-Karte, eine neue Tafel), übersetzt seine Pipeline nie im GPU-Prozess vor dem nächsten Bild. Der ruhende Loop
    // (eine Linse, die Werkbank, das Portal) und jeder Leser außerhalb des Takts zeichnen ganz.
    _einmalVorbau() {
        const r = this.state.renderer;
        if (this._psoVorbau()) return true;
        return this._imTakt === true && !!this.state._weltbildDa && !!r && !r._isHeadlessNull && !this._loopRuht();
    }

    // DIE FRIST DES LADE-FRAMES (K60-2): EINE je Aufgabe des Event-Loops — der Frame des Loops ist eine, jede Scheibe im
    // eigenen Takt (per setTimeout; bis K5 die Ort-Wahl, heute im Ort-Faden) eine andere; gestellt beim ersten Leser, gelöscht am Ende
    // der Aufgabe (Mikro-Task). LADE_TAKT_MS für alle Leser mit Kappe zusammen (bis G2-n1 gab jeder Ruf „jetzt + 100 ms",
    // fünf Leser streckten den Lade-Frame auf 500 ms). Am Frame-Stempel des Loops las die Ort-Wahl außerhalb des Frames
    // die verbrauchte Frist des letzten und rechnete 3 ms je Scheibe (Radeon kalt Dorf nach Export 0,1–0,5 → 1,6–8,4 s).
    // Außerhalb des Lade-Takts −∞. DER BILD-TAKT (`_ladeBildTakt`, w19-ankunft-takt): zeichnet die Aufgabe ihr Lade-Bild, gehört
    // die zweite Hälfte der Frist der Zeichnung (`zeichnung`: der Knoten-Bau der Erst-Zeichnung) — die Leser des Takts arbeiten bis
    // zu ihrer Mitte. Bis hier trug der Bild-Takt LADE_TAKT_MS Arbeit UND je Render-Aufruf LADE_TAKT_MS Knoten-Bau (headless kalt
    // 5fb21e29: Aufgaben von 347–737 ms). Hielt die GPU-Leine das Bild einer offenen Bau-Schuld, trägt die Zeichnung ab ihrem
    // ersten Schritt die gehaltene Zeit, höchstens LADE_TAKT_MS (`ladeGuthaben`, gelesen beim ersten Fragen der Zeichnung in der
    // Aufgabe) — auch wenn die Leser die Frist schon verbrauchten: der Bau wartete auf die GPU, nie auf den Faden. Die Zeichnung
    // fragt sie über die EINE Frist der Bau-Arbeit (`_bauFrist(„knoten“, true)` in `_knotenRate`).
    _ladeFrist(zeichnung = false) {
        if (!this._ladeTakt()) return -Infinity;
        if (this._ladeFristBis == null) {
            [this._ladeFristBis, this._ladeZeichnungBis] = [performance.now() + AnazhRealm.LADE_TAKT_MS, null];
            Promise.resolve().then(() => (this._ladeFristBis = this._ladeZeichnungBis = null));
        }
        if (!zeichnung)
            return this._ladeBildTakt ? this._ladeFristBis - AnazhRealm.LADE_TAKT_MS / 2 : this._ladeFristBis;
        if (this._ladeZeichnungBis == null) {
            const E = this._erstZeichnung;
            const g = E ? Math.min(E.ladeGuthaben || 0, AnazhRealm.LADE_TAKT_MS) : 0;
            if (E) E.ladeGuthaben = 0;
            this._ladeZeichnungBis = Math.max(this._ladeFristBis, performance.now() + g);
        }
        return this._ladeZeichnungBis;
    }

    // DIE KAPPE JE TAKT (K60-2, die EINE Stelle der Klasse): ein Leser des ersten Weltbilds mit eigener Kappe je Takt (`n`
    // Stück oder ms von `kappe`) darf weiter, solange er unter ihr ist — im Lade-Takt darüber bis zur Frist des Lade-Frames.
    // Die Kappen schützen den Takt, den der Spieler sieht; unter dem Ladeschirm lief der Lade-Frame 3–13-mal je Sekunde, und
    // jede Kappe wurde zur Uhr des Bilds (Radeon kalt: die Ort-Wahl rechnete 305 ms in 3-ms-Scheiben über 10,3 s, der Dorf-
    // Zug hob 15 Häuser zu je 2 über 6 s). Leser: Pflanz-Schlange, Ort-Wahl, Dorf-Zug, Cull-Bau (Platz-Uhr, Versuche,
    // Budget), Nachwuchs des Laubs, Boden-Strom (Stück und ms, keine eigene Uhr) — gate:takt T9 fährt jeden. `frist` false: ein
    // Stück außer dem Bild der Ankunft (B-Blick, der Ring) — es bekommt nur die Kappe, die Frist gehört dem Bild.
    _kappeOffen(n, kappe, frist = true) {
        return n < kappe || (frist && performance.now() < this._ladeFrist());
    }

    // DIE EINE FRIST DER BAU-ARBEIT (w28-takt-frist, Leiter same.preis.takt — die Idee von w16-haenger und w19-gang-hitch zu Ende): jede
    // Bau-Arbeit des Takts, die in Raten geht, arbeitet bis zu EINER Frist, und die zählt ab dem KOPF des Takts (`loop`):
    //     Frist = Takt-Kopf + Takt-Soll − Render
    // Das Soll ist das des Profi-Bands (TAKT_FRIST: 5,8 ms im Stand, 8 ms, sobald die Bahn Tempo trägt, `_bedarfTempo`), der Render
    // die gemessene CPU-Zeit der Zeichnung je Bild (`perfSense.phase.render`, EWMA) in einem Takt, der zeichnet; der Zwischen-Takt
    // (die GPU-Leine ist gespannt) trägt das ganze Soll — gebaut wird, wo der Faden auf die GPU wartet, nie vor dem Bild.
    // NACH DER FRIST GEHT NUR DER EINE MIT VORTRITT (das Gesetz gegen das Verhungern): wer nach ihr am Tor steht (`_bauer`), wartet;
    // am Ende des Planers geht der Hungrigste der Wartenden sein Pflicht-Stück (`_bauPflichtGang` — wer nichts zu bauen hat, gibt
    // es weiter), jeder andere Wartende wird hungriger. Der Hunger ist die Zahl der Takte in Folge, die ein Bauer am Tor wartete.
    // SEIN STÜCK IST EINE SCHEIBE (TAKT_FRIST.vortritt ms, die Alterung von w19-gang-hitch): wartete im letzten Takt einer, endet
    // die Frist der Übrigen um sie früher — die Summe des Takts bleibt sein Soll; lief die Frist schon vor dem Planer ab (der
    // Render allein füllt das Soll), reicht sie um die Scheibe darüber hinaus. Mit EINEM Stück je Takt für alle stand die Welt
    // nach 30 s Gang erst nach 63 s (Radeon unter voller Last, 222 Würfe warteten; main 1,5 s).
    // Ein Leser ohne Tor (der Knoten-Bau im Render, `_knotenRate`) fragt nach der Frist selbst, ob das EINE Stück des Takts noch
    // frei ist (`_bauStueck`); sein Hunger zählt die Bilder in Folge, und ist er der Hungrigste, hält der Planer es ihm frei.
    // Bis hier begann die Frist beim ERSTEN Bauer, der fragte (6 ms, über dem ganzen Soll des Takts), daneben liefen der
    // Budget-Pool des Planers (17 ms Bild-Soll ab dem Planer, unter „Regler voll" ohne Grenze), die Uhr der Wiesen-Ferne und die
    // Scheiben der Streu, und JEDER der 17 Bauer ging nach ihr sein Pflicht-Stück: Radeon, Dorf im Gang, main 7f778d44 —
    // `_runFrameScheduler` 10,0 ms in der Mitte und 16,4 ms ab p95 je Takt mit Bild, 88,8 % aller Takte über 8 ms.
    // AUSSER DEM TAKT (Leerlauf, Zeitgeber, die Antwort eines Fadens, eine Linse, die einen Bauer von Hand ruft) ist der Kopf der
    // Aufgabe ihr erster Bauer (`_fristAufgabe`). UNTER DEM LADESCHIRM ist sie die Frist des Lade-Frames (`_ladeFrist`, K60-2) — für
    // die Zeichnung (`zeichnung`: der Knoten-Bau der Erst-Zeichnung) die ganze samt dem Guthaben der gehaltenen Leine, für jeden
    // anderen Bauer im Bild-Takt ihre Hälfte —, und kein Tor hält (K60: unter dem Ladeschirm greift keine Drossel). Am
    // Null-Renderer und im ruhenden Loop ist sie ohne Ende (eine Sonde, ein Befehl der Werkbank, das Portal bauen am Stück — die
    // Frist gilt dem Takt, den der Spieler fühlt).
    _fristStellen(kopf, bild) {
        const S = AnazhRealm.TAKT_FRIST;
        const T =
            this._bauFristBuch ||
            (this._bauFristBuch = {
                nr: 0, // die Aufgabe (ein Takt oder eine Aufgabe außer ihm)
                bildNr: 0, // die Takte mit Bild (der Hunger eines Lesers ohne Tor zählt sie)
                bild: false,
                kopf: 0,
                soll: 0,
                bis: 0,
                ohne: false,
                lade: false,
                pflicht: null, // wer das EINE Pflicht-Stück dieses Takts ging
                vortritt: null, // … während er es geht: seine Frist ist `vortrittBis`
                vortrittBis: 0,
                blick: null, // der Blick-Leser, der offene Arbeit am Auge zählt (`_blickOffen`): die Frist baut im ganzen Soll
                knapp: false, // ein Bauer baute nach der Frist (über sie hinaus oder sein Pflicht-Stück): sie band
                kurz: false, // die Frist des Zwischen-Takts ist die Warte-Zeit der GPU, nicht das Soll: ihr Ende ist kein Über-Budget
                zwischen: false, // ein gespielter Takt ohne Bild (die GPU-Leine hält es): die Folger des Bilds gehen nicht
                fragen: 0, // jede Frage eines Lesers (`_bauFrist`): wer fragt, hat Arbeit
                nachMs: 0, // die Bau-Arbeit dieses Takts nach der Frist (ms)
                warten: [], // die Wartenden des Takts [wer, lauf, a, …]
            });
        const tempo = this._bedarfTempo();
        const sense = this.state.perfSense;
        T.nr++;
        T.bild = !!bild;
        if (bild) T.bildNr++;
        T.kopf = kopf;
        T.ohne = this._bauFristOhneEnde();
        T.lade = this._ladeTakt();
        T.soll = Math.hypot(tempo[0], tempo[1]) > S.bewegtAb ? S.bewegt : S.steht;
        // DIE OFFENE ARBEIT IM BLICK BAUT IM GANZEN SOLL (auge 8, same.preis S1 „die Welt steht“): solange nach dem ersten Bild ein
        // Blick-Leser offene Arbeit zählt (`_blickOffen`, die EINE Stelle `BLICK_OFFEN`: der Wald, die Leute im Blick), zieht der
        // Render die Frist nicht ab — die Lade-Arbeit des Haupt-Fadens ist ein festes Budget je Bild, nie
        // der Rest neben der Zeichnung (Unity `backgroundLoadingPriority`: 4 / 10 ms je Bild im Spiel, 50 ms unter dem Ladeschirm;
        // Unreal `PriorityAsyncLoadingExtraTime`: Extra-Zeit, solange eine Ladung mit Vorrang aussteht). Bis hier stand die Frist
        // im Bild-Takt vor dem Kopf (Render 14,9 ms > Soll 5,8 ms, Meister-Welt 4.12.): ALLE Bauer warteten, der Wald wuchs nur im
        // EINEN Pflicht-Stück je Takt — am Dorf 576–810 Stücke offen bis 73 s nach dem Laden, ganz erst nach ≈ 100 s. Bis
        // takt1-blick las die Frist nur den Wald: die Leute am Markt Daetert bekamen nach der Frist ein Stück je Takt (Hunger 7 von
        // 11, ≈ 4 ms/s), während der Spieler auf die leeren Gassen sah
        const render = bild && sense && sense.phase ? sense.phase.render || 0 : 0;
        T.blick = this._blickOffen();
        T.bis = kopf + T.soll - (render && this.state._weltbildDa && T.blick ? 0 : render);
        // DER ZWISCHEN-TAKT BAUT NUR IN DER WARTE-ZEIT DER GPU (Gebot 7: die Kosten folgen dem Bild, nie dem rAF): hält die Leine
        // den Takt, trägt seine Frist höchstens, was die GPU an den Bildern im Flug noch rechnet — die GEMESSENE Zeit je Bild
        // (timestamp-query, `gpuQuelle` „echt“) × Bilder im Flug, ab dem letzten Abschicken (`anMs`). Der Profi wartet, bis die
        // Kette ein Bild annimmt, und beginnt es dann sofort; Arbeit im Warten darf den Beginn nicht schieben (Microsoft, „Reduce
        // latency with DXGI 1.3 swap chains“: Latenz 2 nur, wenn CPU und GPU je < 16,7 ms; im Warten Netz, KI, Physik, Laden — auf
        // anderen Fäden). Bis hier baute jeder Zwischen-Takt das volle Soll: Radeon, Meister-Welt Daetert stehend, GPU 5,7 ms je
        // Bild, die Leine hielt 122 von 123 Bildern (die Fertig-Meldung des Bilds davor wartete hinter dem Takt), Phase `streaming`
        // 17,9 ms je Bild, Bild p50 41,5 · p95 60,7 ms. Ohne echte Messung (der Proxy enthält das Warten selbst) und solange Wald
        // offen ist (die Lade-Arbeit im Blick, auge 8, `T.blick`) bleibt das Soll.
        T.kurz = false;
        // die Phase des Takts ohne Bild (der Leser: die Folger des Bilds im Planer, `_runFrameScheduler`)
        const zwischen = (T.zwischen = !bild && this._imTakt === true && !T.lade && !T.ohne);
        if (zwischen && sense && sense.gpuQuelle === "echt" && !T.blick) {
            const L = this._gpuLeine;
            const g = sense.phase && sense.phase.gpuMs;
            if (L && L.anMs != null && Number.isFinite(g)) {
                const rest = Math.max(0, L.imFlug * g - (kopf - L.anMs));
                if (rest < T.soll) [T.bis, T.kurz] = [kopf + rest, true];
            }
        }
        // wartete in der letzten Aufgabe ein Bauer am Tor, gehört die Scheibe des Vortritts ihm: die Übrigen enden um sie früher
        if (this._bauHunger)
            for (const h of this._bauHunger.values())
                if (h.hunger > 0 && h.nr === T.nr - 1 && !h.ohneTor) {
                    T.bis -= S.vortritt;
                    break;
                }
        T.pflicht = null;
        T.vortritt = null;
        T.knapp = false;
        T.nachMs = 0;
        T.warten.length = 0;
        return (this._bauFristTakt = T);
    }
    _fristAufgabe() {
        const T = this._fristStellen(performance.now(), false);
        const nr = T.nr;
        Promise.resolve().then(() => {
            if (this._bauFristTakt === T && T.nr === nr) this._bauFristTakt = null;
        });
        return T;
    }
    // DIE FRAGE EINES LESERS: bis wann er baut (ms der Wanduhr) — wer fragt, hat Arbeit (`T.fragen`, das Tor liest es)
    // DER BLICK BAUT UNTER DEM LADESCHIRM OHNE FRIST (same.preis P1b): ein Bauer, dessen Gang dort nur nimmt, was im Blick der
    // Ankunft liegt (`_bauerImBlick` — die Pflanz-Schlange bricht am ersten Baum außer Blick, `_rangImErstenBlick`), begrenzt
    // der Blick, nie die Frist. Bis hier teilte er die EINE Frist des Lade-Frames mit dem Planer vor ihm: Radeon, Meister-Welt
    // 4.12. 18:39, der Planer trug 1,3 s je Lade-Takt (3 Takte je s), die Schlange setzte je Takt EINEN Baum — 840 → 797 Bäume
    // im Blick in 14 s; als der Planer leicht wurde, 797 in 12 s.
    _bauFrist(wer, zeichnung = false) {
        const T = this._bauFristTakt || this._fristAufgabe();
        if (T.ohne || (T.lade && this._bauerImBlick(wer))) return Infinity;
        this._bauHungerVon(wer);
        T.fragen++;
        return Math.max(T.vortritt === wer ? T.vortrittBis : T.bis, this._ladeFrist(zeichnung));
    }
    // hat der Bauer `wer` Arbeit im Blick (`AnazhRealm.BAUER_BLICK`, sein Leser zählt > 0)? Ohne Zeile: nein
    _bauerImBlick(wer) {
        const f = AnazhRealm.BAUER_BLICK[wer];
        return f !== undefined && f(this) > 0;
    }
    // der Rest der Frist eines Jobs des Planers in ms (er trägt ihn als sein Budget), nie unter 0
    _fristRest(wer) {
        const T = this._bauFristTakt || this._fristAufgabe();
        if (T.ohne) return Infinity;
        return Math.max(0, Math.max(T.vortritt === wer ? T.vortrittBis : T.bis, this._ladeFrist()) - performance.now());
    }
    // das Hauptbuch des Tors je Bauer: sein Hunger (jetzt · der längste seit dem Start, `satt`) und seine Arbeit nach der Frist
    // (ms im letzten Takt · die größte seit dem Start) — Leser: die Akte des Offenen (`_weltOffenAkte`), gate:takt T12/T13
    _bauHungerVon(wer) {
        const H = this._bauHunger || (this._bauHunger = new Map());
        let h = H.get(wer);
        if (!h) {
            if (typeof wer !== "string")
                this._bruchMelden("BAU-FRIST: ein Bauer fragt ohne Namen — sein Hunger hätte keinen Vortritt");
            H.set(
                wer,
                (h = {
                    hunger: 0,
                    satt: 0,
                    nr: -1,
                    stueck: -1,
                    ohneTor: false,
                    bild: -2,
                    nach: 0,
                    nachMax: 0,
                    lade: 0,
                    ladeMax: 0,
                })
            );
        }
        return h;
    }
    // er wartete in dieser Aufgabe am Tor: sein Hunger zählt je Aufgabe EINMAL (wer geht, beginnt bei 0 — er steht in jedem Takt
    // am Tor, sein Hunger zählt so die Takte in Folge)
    _bauHungert(h, T) {
        if (h.nr === T.nr) return;
        h.nr = T.nr;
        if (++h.hunger > h.satt) h.satt = h.hunger; // der längste Hunger seit dem Start (die Linse liest ihn)
    }
    // DAS TOR DER BAU-ARBEIT: jeder Bauer des Takts geht durch es (`lauf(welt, a)` ist sein Gang) — die Jobs des Planers und seine
    // festen Ticks. Vor der Frist geht er (und baut mindestens ein Stück: jeder Leser fragt die Frist erst nach seinem ersten);
    // nach ihr wartet er auf den Pflicht-Gang. Gemessen wird, was er NACH der Frist baute — die Linse nennt ihn beim Namen
    // („Arbeit nach der Frist: <Bauer> X ms“). → true, wenn er jetzt ging.
    // DIE BUCH-UHR AM TOR: was der Planer vor dem Bauer rechnete, schließt als `_runFrameScheduler`, der Gang des Bauers als sein
    // Name (`wer`; sein Buch die Zone der Methode, die sein Lauf ruft, `_buchVon`) — dieselben Lesungen der Wanduhr wie die Frist
    _bauer(wer, lauf, a) {
        // solange der Ort der Reise baut (`_reiseBaut`, A162), gehen nur die Bauer des Bodens (OMEN 17.12. reise 47 8: der Häuser-Zug
        // des Orts hielt mit kalten Höhen der Wege-Karte 17,1 s in EINER Aufgabe, der Boden stand 41,7 s)
        if (!AnazhRealm.REISE_BAUER.has(wer) && this._reiseBaut()) return false;
        const T = this._bauFristTakt || this._fristAufgabe();
        const start = this._perfSenseLap("_runFrameScheduler", true);
        this._bauerFahrt = wer; // wer eben fährt (ein Wurf nennt ihn, `_loopErrorBoundary`)
        if (T.ohne || T.lade) {
            lauf(this, a);
            this._bauerFahrt = null;
            const ende = this._perfSenseLap(wer);
            // die Arbeit des Lade-Takts beim Namen (`lade` · `ladeMax`, ms): wer den Lade-Frame trägt, steht im Hauptbuch
            if (T.lade) {
                const h = this._bauHungerVon(wer);
                h.lade = ende - start;
                if (h.lade > h.ladeMax) h.ladeMax = h.lade;
            }
            return true;
        }
        if (start >= T.bis) {
            this._bauerFahrt = null;
            T.warten.push(wer, lauf, a);
            return false;
        }
        const h = this._bauHungerVon(wer);
        const fragen = T.fragen;
        h.hunger = 0; // er geht: er wartet nicht
        h.nr = T.nr;
        lauf(this, a);
        this._bauerFahrt = null;
        const ende = this._perfSenseLap(wer, true);
        // über die Frist gebaut (er fragte sie oder arbeitete merklich): die Linse liest es
        if (ende > T.bis && (T.fragen !== fragen || ende - start >= AnazhRealm.TAKT_FRIST.stueckAb))
            this._bauNachFrist(T, h, ende - T.bis);
        return true;
    }
    _bauNachFrist(T, h, ms) {
        h.nach = ms;
        if (ms > h.nachMax) h.nachMax = ms;
        T.nachMs += ms;
        T.knapp = true;
    }
    // DER PFLICHT-GANG (am Ende des Planers, EINMAL je Takt): von den Wartenden des Tors geht der Hungrigste (unter Gleichen der
    // zuerst Gekommene) sein Pflicht-Stück; hatte er nichts zu bauen, der nächste — bis EINER baute. Jeder, der nicht ging, wird
    // hungriger. Ist ein Leser ohne Tor hungriger als jeder Wartende (`_bauStueck`: er wartete im letzten Bild) und zeichnet
    // dieser Takt, bleibt das Stück ihm. → der Name dessen, der es ging (sonst null).
    _bauPflichtGang() {
        const T = this._bauFristTakt;
        if (!T || T.ohne || T.lade || T.warten.length === 0) return null;
        const W = T.warten;
        this._bauBlickGang(T, W);
        let frei = 0; // der Hunger des hungrigsten Lesers ohne Tor, der im letzten Bild wartete
        if (T.bild && this._bauHunger)
            for (const h of this._bauHunger.values())
                if (h.ohneTor && h.bild === T.bildNr - 1 && h.hunger > frei) frei = h.hunger;
        while (T.pflicht === null) {
            let i = -1;
            let satt = -1;
            for (let k = 0; k < W.length; k += 3) {
                if (W[k] === null) continue;
                const hu = this._bauHungerVon(W[k]).hunger;
                if (hu > satt) {
                    i = k;
                    satt = hu;
                }
            }
            if (i < 0 || frei > satt) break;
            const wer = W[i];
            const lauf = W[i + 1];
            const a = W[i + 2];
            const h = this._bauHungerVon(wer);
            W[i] = null;
            h.hunger = 0;
            h.nr = T.nr;
            const fragen = T.fragen;
            // die Buch-Uhr: die Wahl schließt als `_bauPflichtGang`, das Stück als der Name dessen, der es ging (sein Buch, `_buchVon`)
            // — bis hier stand jedes Pflicht-Stück im Buch dirigent-takt (2,3 ms je Bild am Markt Daetert)
            const start = this._perfSenseLap("_bauPflichtGang", true);
            T.vortritt = wer;
            T.vortrittBis = Math.max(start, T.bis) + AnazhRealm.TAKT_FRIST.vortritt;
            this._bauerFahrt = wer;
            try {
                lauf(this, a);
                this._bauerFahrt = null;
            } catch (e) {
                this._loopErrorBoundary(e); // ein Wurf im Pflicht-Stück erstarrt den Takt nicht (wie im Planer)
            }
            T.vortritt = null;
            const ms = this._perfSenseLap(wer, true) - start;
            if (T.fragen !== fragen || ms >= AnazhRealm.TAKT_FRIST.stueckAb) {
                T.pflicht = wer;
                this._bauNachFrist(T, h, ms);
            }
        }
        for (let k = 0; k < W.length; k += 3) if (W[k] !== null) this._bauHungert(this._bauHungerVon(W[k]), T);
        W.length = 0;
        return T.pflicht;
    }
    // DIE SCHEIBE DES BLICKS (bewohner14, Gebot 7: die Geburt kostet, was der Schirm zeigt): vor dem Pflicht-Stück geht jeder
    // Wartende mit Arbeit im Blick (`_bauerImBlick`, seine Zeile in BAUER_BLICK) bis zum Ende EINER Scheibe je Takt
    // (TAKT_FRIST.blick ms ab der Frist, alle Blick-Bauer zusammen, der Reihe des Tors nach; wer nach ihr kommt, wartet und wird
    // hungriger). Was außer Blick wartet, teilt danach das Pflicht-Stück wie zuvor. Bis hier bekam der Blick nur jedes zweite
    // Pflicht-Stück (`_pflichtBlind`, 3 ms): das Werk der Liste Daetert (Meister-Welt 6.12., 15 Bilder/s) ≈ 1,5 ms je Takt, 7 402
    // Takte vom Beginn bis die Liste lebte, die ersten Leute standen 672 s nach dem Laden.
    // Das Band: Unity `Application.backgroundLoadingPriority` — die Zeit je Bild, die alle Lade-Arbeit im Haupt-Faden nehmen
    // darf: Low 2 · BelowNormal 4 · Normal 10 · High 50 ms (die Scheibe hier: Normal, solange Arbeit im Blick offen ist).
    _bauBlickGang(T, W) {
        let bis = 0;
        for (let k = 0; k < W.length; k += 3) {
            const wer = W[k];
            if (wer === null || !this._bauerImBlick(wer)) continue;
            const [lauf, a] = [W[k + 1], W[k + 2]];
            const start = this._perfSenseLap("_bauPflichtGang", true);
            if (!bis) bis = Math.max(start, T.bis) + AnazhRealm.TAKT_FRIST.blick;
            if (start >= bis) break;
            const h = this._bauHungerVon(wer);
            W[k] = null;
            [h.hunger, h.nr, T.vortritt, T.vortrittBis, this._bauerFahrt] = [0, T.nr, wer, bis, wer];
            try {
                lauf(this, a);
                this._bauerFahrt = null;
            } catch (e) {
                this._loopErrorBoundary(e);
            }
            T.vortritt = null;
            this._bauNachFrist(T, h, this._perfSenseLap(wer, true) - start);
        }
    }
    // DAS STÜCK EINES LESERS OHNE TOR (der Knoten-Bau im Render: sein Gang liegt im Bild, nie im Planer): vor der Frist geht es
    // immer; nach ihr (`nach`) nur sein erstes dieser Aufgabe — und im Spiel nur, wenn das EINE Pflicht-Stück des Takts noch frei
    // ist. Sonst wartet er und wird hungriger (der Pflicht-Gang des nächsten Takts liest es). → true: er baut.
    _bauStueck(wer, nach) {
        const T = this._bauFristTakt || this._fristAufgabe();
        const h = this._bauHungerVon(wer);
        h.ohneTor = true;
        if (nach && !T.ohne) {
            if (h.stueck === T.nr) return false;
            if (!T.lade) {
                T.knapp = true;
                if (T.pflicht !== null) {
                    // er wartet: sein Hunger zählt je Bild EINMAL, in Folge (wer ein Bild lang nicht fragte, beginnt neu)
                    if (h.bild !== T.bildNr || h.hunger === 0) {
                        h.hunger = h.bild >= T.bildNr - 1 ? h.hunger + 1 : 1;
                        h.bild = T.bildNr;
                        if (h.hunger > h.satt) h.satt = h.hunger;
                    }
                    return false;
                }
                T.pflicht = wer;
            }
        }
        h.stueck = T.nr;
        h.hunger = 0;
        h.bild = T.bildNr;
        return true;
    }
    // DER VORBAU GEHT IM ZWISCHEN-TAKT (w28-preis-ort, Schnitt 3, die Regel der EINEN Frist „gebaut wird, wo der Faden auf die GPU
    // wartet“): ein Takt ohne Bild (die GPU-Leine ist gespannt) trägt ihn — dort wartet der Faden ohnehin auf das Bild davor, ein
    // Stück, das die Frist nicht teilen kann (das Auslegen einer Schublade, das Werte-Feld der Werkstatt: je 60–70 ms Stil und
    // Rechnung), verschiebt das nächste Bild nur um seinen Überhang. Ein Takt MIT Bild trägt ihn nicht: er wartet dort und wird
    // hungriger; erst nach VORBAU_BILD_HUNGER Bild-Takten in Folge geht er auch dort (das Gerät, dessen Leine nie hält, verhungert
    // ihn nie). Kopf 94f2e615, Radeon, Mess-Wiese stehend 60 s: im Bild-Takt hielt er drei Bilder zu 110–134 ms (zwei davon das
    // Pflicht-Stück nach der Frist). Ohne Ende (Null-Renderer, ruhender Loop) und unter dem Ladeschirm geht er wie jeder Bauer.
    // Sein Warten zählt ein eigener Zähler, nie das Hauptbuch des Tors: ein Hunger dort nähme den Übrigen im nächsten Takt die
    // Scheibe des Vortritts (`_fristStellen`), ohne dass er am Tor stand.
    _vorbauDran() {
        const T = this._bauFristTakt;
        const geht = !T || T.ohne || T.lade || !T.bild || this._vorbauBildTakte >= AnazhRealm.VORBAU_BILD_HUNGER;
        this._vorbauBildTakte = geht ? 0 : (this._vorbauBildTakte | 0) + 1;
        return geht;
    }
    // OHNE ENDE baut, was kein Spieler fühlt: der Null-Renderer und der ruhende Loop (eine Sonde, ein Befehl der Werkbank, das Portal)
    // — nie die LEBENDE Welt (`__weltLebt`, die Werkbank unter `folge --lebt`): taktet die Tür sie selbst (`__werkTakt`, jeder Akt,
    // die Folge), zeigt sie dasselbe Bild wie im Loop, und der Ring des Preises zählt es (`_bildRingTick`, ein Akt „liest“ bricht ihn
    // nicht). Bis hier baute jeder Bauer in diesen Takten ohne Grenze: Radeon, Meister-Welt an stadt-voll 4.12., 411 von 452
    // Ring-Bildern aus Akten ohne Frist (p95 556 ms gegen 343 ohne Akt), die Bewohner 48 ms je Bild
    _bauFristOhneEnde() {
        const r = this.state.renderer;
        return !!(r && r._isHeadlessNull) || (this._loopRuht() && globalThis.__weltLebt !== true);
    }

    // Deferrable-Job-Registry (die Prioritäts-Ordnung als Daten). Terrain vor Deko: der Stream-Job (prio 0) setzt
    // `_frameChunksBuilt`, der Scatter-Deko-Job (prio 2) fragt `_dekoWartet`.
    _buildDeferrableJobs(playerPos) {
        const st = this.state;
        return [
            {
                name: "stream",
                prio: 0, // HEILIG — Terrain/Bewegung wird NIE vom Render-/Deko-Druck verhungert
                run: () => {
                    st._frameChunksBuilt = !!this._tickVoxelChunkStreaming(playerPos);
                },
            },
            {
                name: "morphFolge",
                prio: 1, // Welt-Substanz: die Nähte, die der Faden morphte (`_tickMorphFolge` legt sie an), nach dem Strom
                run: () => {
                    this._tickMorphFolge();
                },
            },
            {
                name: "waterIso",
                prio: 1, // Welt-Substanz (kein throttle-bares Deko), aber nach dem Terrain
                run: (ms) => {
                    // Wasser hält mit dem Terrain Schritt bis an die Ring-Kante: JEDER Rückstau zieht nach, solange die EINE
                    // Frist trägt (`ms`, ihr Rest) — sonst bleibt eine mitwandernde Wasser-Front hinter dem Terrain zurück
                    // (`waterK < builtK`). Der Worker trägt die CA-freie ferne See off-thread, Restlücken deckt der Fern-Ring
                    // (Loch-Deckel, Wasser flach auf dem Spiegel). Bis w28-takt-frist trug der Job eine eigene Uhr daneben (der
                    // Hebel des Reglers 3,5–8 ms, bei Rückstau 22 ms — mit Rückstau band sie nie, ohne ihn gab es nichts zu bauen).
                    // Ohne Frist (Null-Renderer, ruhender Loop) bleibt ihre Scheibe (OHNE_FRIST_MS): der Takt der Linse misst wie zuvor.
                    const backlog = st.pendingWaterIso && st.pendingWaterIso.size > 0;
                    this._tickPendingWaterIso(
                        backlog ? 32 : 4,
                        Number.isFinite(ms) ? ms : AnazhRealm.OHNE_FRIST_MS.wasser
                    );
                },
            },
            {
                name: "waldPlan",
                prio: 1, // Welt-Substanz: die Gestalt jedes Baums in frischem Wald wartet auf ihre Zellen (K69)
                run: (ms) => {
                    const _wp = performance.now();
                    // erst die Saat der Chunks (`_tickSaat`, mindestens ein Schritt), dann die Zellen und Pflanzungen des Walds
                    this._tickSaat(_wp + ms, null, false, 1);
                    this._tickWaldPlan(ms - (performance.now() - _wp));
                },
            },
            {
                name: "bewohner",
                prio: 1, // Welt-Substanz: die Leute einer Siedlung im Nah-Ring (das Werk der Liste, `_bewohnerWerkTakt`), hinter dem Wald
                run: (ms) => this._bewohnerWerkTakt(ms),
            },
            {
                name: "nahWiese",
                // Welt-Substanz am Schirm (w24-wiese-ferne): die Wiese der Nähe und ihre Ferne bis 200 m sind, was das Bild um den
                // Spieler trägt — jedes Bild ihr Boden unter der EINEN Frist der Bau-Arbeit, nach dem Boden wie die Deko
                // (`_dekoWartet`). Als Deko bekam sie unter Last nur jedes 4. Bild 2,5 ms: im Start-Dorf mit 81 Leibern stand die
                // Ferne erst nach 542 von 583 Takten (Null-Renderer, die Deko gedrosselt wie auf der Karte), an main 1561bf3a riss
                // mensch.K1#1 „DIE WELT STEHT NICHT nach 765 Takten, nahWiese wartet“.
                prio: 1,
                run: (ms) => {
                    if (this._dekoWartet()) return;
                    this._tickNahWiese(Number.isFinite(ms) ? performance.now() + ms : undefined);
                },
            },
            {
                name: "scatterDeco",
                prio: 2, // reine Optik — wartet, wenn das Terrain diesen Frame baute oder die Frist abgelaufen ist
                run: (ms) => {
                    // erst der Boden, dann der Wald — nie verhungert; die Streu im Blick der Ankunft wartet nicht (sie hält das Bild)
                    const imBlick = this._bauerImBlick("scatterDeco");
                    if (!imBlick && this._dekoWartet()) return;
                    // Die Streu zählt die Buch-Uhr als Bauer `scatterDeco` (`_bauer`, ihr Buch die Zone von `_tickScatterStreaming`).
                    // Der Region-Bau läuft bis zur EINEN Frist (`ms`, ihr Rest) statt atomar (~54 ms);
                    // bis w28-takt-frist schnitt er daneben in eigenen Scheiben (6 ms, im Takt mit Terrain-Bau 2,5 ms).
                    // Im Lade-Takt ist die Deko ein Leser mit Kappe (K60-2): bis zur EINEN Frist des Lade-Frames, mindestens ihr
                    // Boden — das Gras baut darin.
                    // OHNE FRIST (Null-Renderer, ruhender Loop: One-Shot) bleibt die Scheibe neben dem Terrain (w15-strom-takt: baut
                    // der Strom oder wartet ein Netz im Fenster seines Fadens, `_frameBodenWartet`, trägt die Deko nur sie — headless
                    // nahm sie sich sonst jedes Bild ganz, die Nah-Wiese 8,5 ms in den Bildern über p90): die Linse misst wie zuvor.
                    // DIE STREU IM BLICK FRAGT IHRE ZEILE DES TORS (ankunft2 9.12., P1b): wartet eine Region im Blick der Ankunft
                    // (`BAUER_BLICK.scatterDeco`), baut sie unter dem Ladeschirm ohne Frist (`_bauFrist`) und danach mit der Scheibe
                    // des Blicks (TAKT_FRIST.blick, Unity backgroundLoadingPriority Normal 10 ms je Bild). Bis hier rechnete der Job
                    // seine Frist neben dem Tor: nach dem Sprung 600 −650 bekam er 3 ms je Lade-Bild (≈ 5 Bilder/s), dann den Rest
                    // 0 ms — die fünf Regionen im Blick standen nacheinander 13,6 · 15,6 · 16,2 · 16,8 s (je Region ≈ 1 ms Arbeit je
                    // Takt, 2,0–3,5 s), die Streu hielt das erste Bild bis 6,2 s (Radeon 9.12.); nach dem Lade-Takt wartete sie dazu drei von vier Takten auf den Boden
                    const lade = this._ladeTakt();
                    const S = AnazhRealm.OHNE_FRIST_MS.deko;
                    const _dl = lade
                        ? Math.max(this._bauFrist("scatterDeco"), performance.now() + S)
                        : imBlick
                          ? performance.now() + Math.max(Number.isFinite(ms) ? ms : 0, AnazhRealm.TAKT_FRIST.blick)
                          : Number.isFinite(ms)
                            ? performance.now() + ms
                            : st._frameChunksBuilt || st._frameBodenWartet
                              ? performance.now() + S
                              : undefined;
                    this._tickScatterStreaming(playerPos, _dl);
                    this._tickPendingGrass(lade ? Infinity : 1, lade ? _dl : undefined);
                    this._tickScatterRegrow(this._weltStunde());
                    this._tickLebenStufen();
                    this._tickNahStreu(_dl);
                    const nowTiles = performance.now();
                    const lastTileCheck = this._lastHydroTileCheck ?? -Infinity;
                    if (nowTiles - lastTileCheck > 1000 && playerPos) {
                        this._lastHydroTileCheck = nowTiles;
                        const ringR = (st.chunkRingRadius || 4) + 0.5;
                        const reach = ringR * this._voxelChunkConfig(0).span + 300;
                        this._ensureHydroTilesAround(playerPos.x, playerPos.z, reach);
                    }
                },
            },
        ];
    }

    // Der EINE Stempel der Wache: wächst, sobald eine ortsfreie Eingabe der Fege-Takte sich ändert. Daneben der Stempel des
    // WUNSCHS (`W.wunsch`, w4-b-streu): dieselbe Liste ohne die Lieferungen (`lief`: die Welt-Regung, die Schlange des Walds, die
    // Ankunft des Studios) — wer auf seine Zusagen schläft (`_schlafen`), den wecken sie selbst.
    _standStempel() {
        const st = this.state;
        const W = this._standWache || (this._standWache = { stempel: 0, wunsch: 0, v: [], takte: new Map() });
        const v = W.v;
        let i = 0,
            neu = false,
            wunsch = false;
        const setze = (x, lief) => {
            if (!Object.is(v[i], x)) {
                v[i] = x;
                neu = true;
                wunsch = wunsch || !lief;
            }
            i++;
        };
        setze(this._weltRegung | 0, true);
        setze(this._waldPlanRegung | 0, true); // die Schlange des Walds (K69): ihre Zellen tragen die Gestalt jedes wartenden Baums
        setze(st._foliageDensityScale); // der EINE Regler: Wahrnehmungs-Faktor der Stufen-Wahl und Verdeckungs-Schwelle
        setze(this._ankunftsFerne()); // die Ankunft aus der Ferne (B2): bis zum Bild aus der Ferne, danach am Abstand
        setze(st.lodRef);
        setze(st.chunkRingRadius);
        setze(st._activeRingRadius); // der Boot-Ring wächst bis zum Ziel (`_voxelChunkConfig`)
        setze(st.architectureCullingRadius);
        setze(this._laubRand()); // die Saat der Chunks und die Streu liegen in ihm (`_foliageChunkInRadius`, `_streuRegionInReichweite`)
        const f = this._foundry;
        setze(f ? f.ankunft | 0 : -1, true);
        // was die Takte ortsfrei vom Studio lesen, liest der Stempel selbst (kein Schreiber kann den Weckruf vergessen): die
        // Antwort des Studios, das Buch (Rezepte, Vorlagen), die Wahrnehmung (Stufen-Klammer, Budget, Sichtweite) und die
        // LOD-Distanzen, die `_foundryIngestRenderConfig` (oder wer auch immer) in die EINE LOD-Quelle schreibt
        setze(!!(f && f.ready));
        setze(f ? f.recipes : null);
        setze(AnazhRealm._studioRenderConfig);
        const D = AnazhRealm.LOD_DISTANCES;
        setze(D.thresh01);
        setze(D.thresh12);
        setze(D.hysteresis);
        setze(D.fade);
        setze(D.fade0);
        setze(st.waterLevel);
        setze(st.foundryCrossfade === true);
        setze(!!(st.atmosphere && st.atmosphere.treeLOD === false));
        setze(st.useOcclusionDemotion !== false);
        setze(st.voxelTerrainActive === true);
        // DER SCHIRM (w28-probe-schirm): jede Grenze des Stufen-Gesetzes liest die Zeilen des Zeichenpuffers (`_wechselGesetz`,
        // `_gelenkGrenzen`, `_feldGrenzen` über `_schirm`) — ein Fenster-Wechsel weckt die Stufen-Wahlen wie eine neue LOD-Distanz
        // (kein Schreiber kann den Weckruf vergessen). Bis hier schliefen sie über ihn hinweg, bis der Spieler ging.
        // (stufe-ein-auge: samt dem Sichtfeld des Bilds, das die EINE Brennweite trägt — `_schirm().wahl`)
        setze(this._schirm().wahl);
        if (neu) W.stempel++;
        if (wunsch) W.wunsch = (W.wunsch | 0) + 1;
        return W.stempel;
    }
    // Der Stempel des Wunschs (`_standStempel` ohne die Lieferungen): ihn liest der Stand des Wunschs (`_bereitStand(auge, true)`).
    _standStempelWunsch() {
        this._standStempel();
        return this._standWache.wunsch | 0;
    }

    // Der Stempel der BODEN-Takte: der Ring liest Chunk-Menge, Ring-Regler und Spieler-Zelle, der Saum Chunk-Menge,
    // Wasserspiegel und Anker — die Wirkung der anderen Fege-Takte (eine Stufe, ein Bau, eine Kachel) weckt sie nicht. Beim
    // Gehen gehen sie nur, wo die Zelle oder der Anker wechselt oder ein Chunk kommt und geht.
    _standStempelBoden() {
        const st = this.state;
        const W = this._standWache || (this._standWache = { stempel: 0, v: [], takte: new Map() });
        const b = W.boden || (W.boden = { stempel: 0, v: [] });
        const jetzt = [
            this._bodenRegung | 0,
            st.chunkRingRadius,
            st._activeRingRadius,
            st.waterLevel,
            st.voxelTerrainActive === true,
        ];
        if (jetzt.some((x, i) => !Object.is(b.v[i], x))) {
            b.v = jetzt;
            b.stempel++;
        }
        return b.stempel;
    }

    // DIE PFLANZ-SCHLANGE LÄDT MIT DER WANDUHR (w15-strom-takt, das Muster der Foundry-Freigabe `_tickFoundryIngest`): ein Bild
    // setzt die Würfe des Ziel-Takts (PFLANZ_RATE_PER_S / 60) und mehr, wenn es länger dauert — so viele, wie die Rate in
    // seiner Wanduhr trägt (`dt` s), gedeckelt durch PFLANZ_BURST_CAP; ohne Uhr (Linse, Test) die des Ziel-Takts. Bis
    // w15-strom-takt setzte jedes Bild 4 — der Durchsatz der Karten folgte der Bildrate (GT 64 m/s, Station headless:
    // 2 131 Bilder → Karten 51,6 % fertig beim Eintritt, 2 542 → 59,6 %; die Bäume der Bahn warteten in der Schlange, als
    // sie in den Kegel traten).
    // Unter dem Ladeschirm keine Kappe (same.preis P1b): sie schützt das Bild, das der Spieler sieht — dort setzt die Schlange
    // jeden Baum im Blick (`BAUER_BLICK.pflanz`), und der Blick begrenzt sie.
    // In der offenen Ankunft eines Sprungs (`_ankunftWaldOffen`) ebenso: die Scheibe des Blicks begrenzt sie (`_bauBlickGang`) — nie
    // ohne Frist (`_bauFristOhneEnde`: Null-Renderer, ruhender Loop), dort hält die Kappe den Takt der Linse.
    _pflanzKappe(dt) {
        if (this._ladeTakt() || (this._ankunftWaldOffen() && !this._bauFristOhneEnde())) return Infinity;
        const R = AnazhRealm.PFLANZ_RATE_PER_S;
        const ziel = Math.round(R / 60);
        if (!(dt > 0)) return ziel;
        return Math.max(ziel, Math.min(AnazhRealm.PFLANZ_BURST_CAP, Math.round(R * Math.min(0.25, dt))));
    }

    // Ein Bau-Eintrag änderte Stufe oder Gestalt (ein Bau-Takt wirkte, ein Studio-Asset dockte an): die Bau-Takte gehen.
    _bauRegt() {
        this._bauRegung = (this._bauRegung | 0) + 1;
    }

    // Dispatcher-Lauf (Verteil-Schicht, KEIN zweiter Regler): die Jobs des Planers (`_dispatchFrameJobs`) und die festen Ticks,
    // die bauen (Pflanzung, Hüllen, Stufen, Karte, Streu-Stufen, Horizont, schmutzige Chunks), gehen durch das EINE Tor der
    // Bau-Arbeit (`_bauer`), am Ende der Pflicht-Gang (`_bauPflichtGang`); die Uhren der Welt (Jahr, Regen, Brand, Wasser-Automat,
    // das Alter der Werke) ticken in jedem Takt. `_frameOverBudget` ist die FOLGE: die Frist lief ab, und ein Bauer wartete.
    // `wandDelta` (s, optional): die Wanduhr des Bilds — die Pflanz-Schlange lädt mit ihr (`_pflanzKappe`), nie mit der Bildrate.
    // DIE FOLGER DES BILDS RECHNEN JE BILD (auge 16, same.preis S1, Gebot 7): was nur das Bild zeigt und aus Auge und Uhr folgt —
    // das Fern-Wasser („Render-only“, sein Anker), die Tönung des Jahrs samt Schnee, Pegel und Karten-Stufe (eine Funktion der
    // Welt-Uhr, `_saisonPhaseZu`), der Körper der Äcker, die Kronen-Kacheln — geht im Zwischen-Takt (`T.zwischen` der EINEN
    // Frist, `_fristStellen`: die GPU-Leine hält sein Bild, profiband.K2) nicht: kein Pixel liest ihn dort, und das nächste Bild
    // rechnet ihn aus derselben Funktion. Der Profi
    // bindet die Arbeit des Planers an den Zustand seiner Quellen, nie an den Tick (Epic, UE5 World Partition: der Zustand einer
    // Zelle — Raster 128 m, Lade-Reichweite 256 m — folgt allein den Streaming-Quellen, ihr Hash zeigt die Änderung).
    // Bis hier lief jeder davon in jedem Takt: Meister-Welt Daetert stehend (Radeon, 4.12.), 2,3 Takte des Planers je Bild, je
    // Lauf Fern-Wasser 0,11 · Jahr 0,14 · Acker 0,10 ms — Phase `streaming` p50 3,99 ms je Bild.
    _runFrameScheduler(playerPos, wandDelta) {
        const st = this.state;
        const B = AnazhRealm.TAKT_BAUER;
        const zwischen = !!this._bauFristTakt && this._bauFristTakt.zwischen === true;
        this._bauerFahrt = null; // (ein Abbruch der Tür mitten in einem Bauer ließ ihn stehen: der Takt beginnt ohne Fahrer)
        this._bedarfTakt(); // DER EINE RANG (w7-rang): das Tempo der Bahn, bevor eine Schlange dieses Bilds nach ihm fragt
        this._perfSenseLap("_bedarfTakt");
        if (!zwischen) this._ensureFarWaterSheet(); // V18.381 — steady-state No-op (Anker-Hysterese), Rebuild budget-gegated
        this._perfSenseLap("_ensureFarWaterSheet");
        st._frameChunksBuilt = false;
        st._frameBodenWartet = false; // der Boden-Strom setzt ihn, wenn ein Netz im Fenster seines Fadens wartet
        st._bodenEinbau = null; // der Einbau des Frames (`_finalizeVoxelChunkBuild` → `_tickDirtyVoxelChunks`, K69-2)
        this._dispatchFrameJobs(this._buildDeferrableJobs(playerPos));
        this._bauer("dorf", B.dorf, playerPos); // die Orte der Welt (Zell-Wahl, Vorrat, Häuser-Zug): Welt-Substanz gleich nach den Jobs des Planers
        this._bauer("pflanz", B.pflanz, this._pflanzKappe(wandDelta));
        this._bauer("huellen", B.huellen); // nach dem ersten Bild und dem ersten Leib: die Hüllen der Bäume, die warteten (nah zuerst)
        const auge = this._lodAuge(); // das EINE Auge der Stufen (Maske und Wahl messen vom selben Ort)
        this._bauer("stufen", B.stufen, auge);
        this._tickWerkAlter(); // DAS ALTER DER WERKE (stoffe.K4): EIN Vergleich je Takt, Arbeit nur am Tag-Wechsel
        this._perfSenseLap("_tickWerkAlter");
        // DER KARTEN-TAKT (S2: die Karte backt im Welt-Renderer, `_tickKarteWelt`; lazy beim ersten L2-Bedarf
        // enqueued; headless No-op) läuft hier, ungegatet wie sein eigenes
        // Gesetz („EAGER, netto last-senkend"). Bis 04.10. hing er im Deko-Job (prio 2: nur ohne Chunk-Bau im Frame,
        // unter Last jeden 4. Frame) — beim Boot an der Mess-Wiese standen 60 s lang 10 von 11 Karten ungebacken in der
        // Schlange, und jeder Baum, der seine Karte brauchte, blieb als Kapsel-Klumpen stehen (141 Sätze < 64 m).
        this._bauer("karte", B.karte);
        this._bauer("streuLod", B.streuLod, auge); // V18.464 — der Fernwald folgt der LIVE-Distanz (baum-D1), vom Auge (K36)
        this._bauer("horizont", B.horizont, playerPos); // STUFE 2 (das-feld-zeichnet §2) — der Horizont-Tick (headless-default No-op)
        this._tickWegeKarte(playerPos); // Wege-, Kronen- und Fluss-Karte folgen dem Spieler
        this._perfSenseLap("_tickWegeKarte");
        this._wegeRaeumen(); // die neuen Flächen eines Dorfs räumen die Natur, die schon auf ihnen stand (K52)
        this._perfSenseLap("_wegeRaeumen");
        if (!zwischen) {
            this._tickSeason(); // JAHRESZEIT: die langsame Jahres-Uhr (Foundry-Phaenologie)
            this._perfSenseLap("_tickSeason");
            this._ackerKoerperTakt(playerPos); // der Acker trägt Furche und Frucht im Stand seiner Saat (mensch.nahrung, phyto ACKER_GESETZ)
            this._perfSenseLap("_ackerKoerperTakt");
        }
        this._tickRain(); // WETTER: sichtbarer Regen bei rainy/stormy (auf der Bild-Uhr)
        this._perfSenseLap("_tickRain");
        this._tickBrand(); // BRAND: das Feuer auf dem Feld, nur in brennenden Zellen (feld.K3#2)
        this._perfSenseLap("_tickBrand");
        this._tickDruck(); // DRUCKWELLE: die Fristen der Ladungen und der Körper, die eine Welle trifft (same.physik.reaktion#2)
        this._perfSenseLap("_tickDruck");
        if (!zwischen) this._tickCanopyStreaming();
        this._perfSenseLap("_tickCanopyStreaming");
        this._stauFelder(); // der Stau folgt den Werken (ein Bau kam oder fiel; die Edits rechnen ihn sofort)
        this._perfSenseLap("_stauFelder");
        this._tickWorldWaterCA();
        this._perfSenseLap("_tickWorldWaterCA");
        this._bauer("boden", B.boden, playerPos);
        this._bauer("todLage", B.todLage); // die Tafel eines Gefallenen Winkel für Winkel, bevor sein Fall sie braucht (`_todLageTakt`)
        // DER VORBAU DER BEDIENUNG IST EIN BAUER DER EINEN FRIST (w28-preis-ort, Schnitt 3): was die nächste Eingabe zeigt, baut
        // durch dasselbe Tor wie jede Bau-Arbeit — vor der Frist ein Schritt, nach ihr nur als das EINE Pflicht-Stück. Bis hier lief
        // er je Takt NACH dem Bild, außerhalb der Frist, sein Tor nur „die Welt steht, die Eingabe ruht“ — der Zustand jedes
        // stehenden Spielers (Radeon, Mess-Wiese 41ec3a96: Rezeptbuch 175,6 · Werkstatt 159,1 · Tuch-Gitter 159,0 ms in EINEM Bild)
        if (this._vorbauDran()) this._bauer("vorbau", B.vorbau);
        this._bauPflichtGang(); // nach der Frist: der EINE mit Vortritt geht sein Pflicht-Stück
        this._perfSenseLap("_bauPflichtGang");
        // `_frameOverBudget` als FOLGE der abgelaufenen Frist (zusätzliches Signal; der Regler setzt es am Frame-Ende weiter aus
        // frameMs): ein Bauer baute nach ihr — eine Welt, die nichts zu bauen hat, reißt sie nie
        const T = this._bauFristTakt;
        if (T && T.knapp && !T.ohne && !T.lade && !T.kurz && st._nachlauf == null) st._frameOverBudget = true;
    }

    _loopVoxelStreaming(wandDelta) {
        // Der Planer dirigiert die Bau-Arbeit des Takts unter der EINEN Frist: der Strom zuerst [prio 0], Welt-Substanz
        // [prio 1], Deko [prio 2]; Terrain zuerst über `_dekoWartet` (nie verhungert). EIN Pfad.
        // DER STROM FOLGT DEM LEBENDEN AUGE (erleben.bild.kamera S1, `_daseinAuge`): unter einem Rig der Leib, in der freien Sicht
        // das Auge, das zeichnet — Ring, Orte, Wege-Karte, Acker und Boden stehen, wo das Bild entsteht. Bis hier ankerte der Strom
        // am Leib: über dem Markt von Lusi (Auge 846 64 470, der Leib 290 m fern) stand unter dem Auge kein Chunk des Rings, der
        // gezeichnete Boden antwortete null (`_bodenSichtAt`), und kein Stand zeigte seine Ware (0 von 5, `_bestandKisten`).
        return this._runFrameScheduler(this._daseinAuge(), wandDelta);
    }

    // DAS SPEICHERN IM LEERLAUF (fahrt-takt, Lehre 14): der Takt entscheidet nur, dass ein Stand fällig ist; Schnappschuss,
    // JSON und die Schreiber laufen im nächsten Leerlauf-Fenster des Haupt-Fadens (`requestIdleCallback`, Frist 2 s — das
    // Alter eines Stands bleibt ≤ saveInterval + 2 s), nie im Takt. Bis fahrt-takt trug der Takt beides (Radeon GT-Fahrt
    // 20 m/s: _loopAutoSave 5,8 ms an der Mess-Wiese, 9,2 ms am Genesis-Ring je Takt ab p95).
    _loopAutoSave(currentTime) {
        const st = this.state;
        this._standBesen(); // der Besen des Stands backt im Leerlauf vor (`_standFegen`), ab dem ersten Takt
        const lokal = currentTime - st.lastSaveUpdate >= st.saveInterval;
        const server = !st.isServerSaveInFlight && currentTime - st.lastServerSaveUpdate >= st.serverSaveInterval;
        if (lokal) st.lastSaveUpdate = currentTime;
        if (server) {
            st.lastServerSaveUpdate = currentTime;
            st.isServerSaveInFlight = true;
        }
        if (!lokal && !server) return;
        this._imLeerlauf(() => {
            if (lokal) this.saveState(true);
            if (server)
                this.saveToProjectFolder({ fallbackToDownload: false }).finally(() => {
                    st.isServerSaveInFlight = false;
                });
        }, 2000);
    }

    // DER LEERLAUF DES HAUPT-FADENS (Lehre 14): `f` läuft im nächsten Leerlauf-Fenster (`requestIdleCallback`), spätestens
    // nach `fristMs` — nie im Takt; ohne die API im nächsten Task. Leser: das Speichern (`_loopAutoSave`), die Leck-Probe des
    // Flugschreibers (`_flightRecorderTick`).
    _imLeerlauf(f, fristMs) {
        const ric = globalThis.requestIdleCallback;
        if (typeof ric === "function") ric.call(globalThis, f, { timeout: fristMs });
        else setTimeout(f, 0);
    }

    // DER PEGEL DER GODRAYS (Welt `_loopRender` und Bühne `_buehneKette`, studio13 7.12.: bis hier stand der Pegel der Bühne auf 0,
    // die Welt rechnete ihn allein im Takt ihres Bilds): Lage der Sonne im Schirm (`sonnenOrt` projiziert, `_schirmUV`, y nach unten) ×
    // `GODRAY.pegel` (das Licht, nie die Last) × `_godrayFrameGate` (Höhe, Wetter) × Sichtbarkeit (vor der Kamera, im Bild). `voraus`:
    // die Sonne steht als Richtung (sonst gilt sie als hinter der Kamera). Band: Mitchell 2007 (GPU Gems 3, Kap. 13) — die Strahlen
    // marschieren zur Lage der Lichtquelle im Schirm und blenden aus, wenn sie das Bild verlässt
    _godrayTakt(cam, sunDir, sonnenOrt, voraus, weatherSun) {
        const gu = this.state.godrayUniforms;
        const proj = (this._godrayProjV || (this._godrayProjV = new THREE.Vector3())).copy(sonnenOrt).project(cam);
        const [uvx, uvy] = AnazhRealm._schirmUV(proj.x, proj.y);
        gu.sunScreenPos.value.set(uvx, uvy);
        // die Kamera der Szene für die Luft vor der Fläche (`luftVorFlaeche`: der Schacht endet am Verdecker)
        gu.projInv.value.copy(cam.projectionMatrixInverse);
        gu.kamWelt.value.copy(cam.matrixWorld);
        // Sichtbarkeit: (a) VOR der Kamera (Blickrichtung · Sonnen-Richtung, statt der zweideutigen NDC-z), (b) im Bild, (c) über dem
        // Horizont (`_godrayFrameGate`)
        const sm = (a, b, x) => {
            const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
            return k * k * (3 - 2 * k);
        };
        const fwd = this._godrayFwd || (this._godrayFwd = new THREE.Vector3());
        cam.getWorldDirection(fwd);
        const facing = voraus ? fwd.x * sunDir.x + fwd.y * sunDir.y + fwd.z * sunDir.z : -1;
        const onScreen =
            sm(-0.2, 0.05, uvx) * (1 - sm(0.95, 1.2, uvx)) * sm(-0.2, 0.05, uvy) * (1 - sm(0.95, 1.2, uvy));
        gu.strength.value = AnazhRealm.GODRAY.pegel * this._godrayFrameGate(sunDir.y, weatherSun) * sm(0.02, 0.25, facing) * onScreen; // prettier-ignore
    }

    // DIE LEIB-ANTWORT IM BILD (praesenz4, Sprosse erleben.spieler.praesenz#1, Wort bild_leib_antwort_p95_ms ≤ 50; koerper
    // `leibAntwortTaste` · `leibAntwortBild` · `leibAntwortSpaet`; Ivkovic et al. 2015, CHI: lokale Latenz ab 41 ms mindert die Leistung → Soll ≤ 50 ms):
    // jeder Druck einer Taste stempelt die Zeit des Geräts (`event.timeStamp`, nie die Wiederholung); springt die Tafel eines Takts
    // aus der Ruhe auf Weg, beginnt die Probe; das erste gezeichnete Bild, das den Leib ≥ 1 cm von seiner Lage davor zeigt, beendet
    // sie. Gemessen an jedem gespielten Bild, keine Reihe — `_leibAntwortZahl` trägt die Fächer je 1 ms (das p95 liest
    // koerper `faecherP`). Der Hörer steht am Rand des Geräts vor jedem Hörer des Spiels (Capture) und ruft diese Methode beim Namen:
    // er hängt einmal, beim ersten Takt, und folgt jedem Tausch des Buchs.
    _tasteNimm(e) {
        if (!e.repeat) this._tasteT = e.timeStamp;
    }

    _leibAntwortTaste(T, genommen) {
        if (!this._tasteHoerer && typeof window !== "undefined") {
            this._tasteHoerer = (e) => this._tasteNimm(e);
            window.addEventListener("keydown", this._tasteHoerer, true);
        }
        const A = this._leibAntwortZahl || (this._leibAntwortZahl = {});
        AnazhRealm._leibTakt().leibAntwortTaste(
            A,
            this._tasteT,
            performance.now(),
            T.vor !== 0 || T.quer !== 0,
            null,
            genommen
        );
    }

    // DAS BILD DER ANTWORT: nach dem Zeichnen, der Leib, den dieses Bild zeigt. Der Nerv urteilt, wenn eine Probe fällt (selten,
    // O(Fächer)): das p95 über 50 ms ab 20 Proben meldet `_bruchMelden` im selben Bild.
    _leibAntwortBild() {
        const A = this._leibAntwortZahl;
        const pm = this.state.playerMesh;
        if (!A || !pm) return;
        const KL = AnazhRealm._leibTakt();
        const p = pm.position;
        // die Glieder (platz8): der Abstand der Bilder zählt die Antwort in Bildern, die Buch-Uhr des laufenden Takts (`U.bild`, bis
        // hier) nennt an der Antwort das Buch, das am längsten zwischen Taste und Bild stand
        // — gelesen NUR bei offenem Eingang (Heil platz8 10.12.): ohne Taste merkt sich das Bild allein die Lage des Leibs (`A.still`)
        if (!Number.isFinite(A.t0)) return void KL.leibAntwortBild(A, performance.now(), p.x, p.y, p.z);
        const Ur = this._uhr;
        const bildMs = Ur && Ur.letzt ? Ur.letzt.frameMs : 0;
        const buchVon = this._buchVonFn || (this._buchVonFn = (k) => this._buchVon(k));
        if (KL.leibAntwortBild(A, performance.now(), p.x, p.y, p.z, null, bildMs, Ur && Ur.bild, buchVon) == null)
            return;
        // der Nerv urteilt je `nMin` Antworten (20, 40, …), nie je Taste: jede Meldung trägt ihr n im Text, ist also ein neuer
        // Eintrag im Bruch-Buch mit Fundort und ERROR-Zeile — je Taste war das eine Flut
        if (A.n % KL.LEIB_ANTWORT_BILD.nMin) return;
        const U = KL.leibAntwortSpaet(A);
        if (!U) return;
        // der Täter aus der Zerlegung (platz6): steht die Antwort im ersten Bild, ist es die Bildzeit der Welt, nie der Eingabe-Pfad
        const gl = U.glieder.map((g) => `${g.buch} ${g.ms} ms (längstes ${g.top}×)`).join(", ");
        const zl = `im ersten Bild ${Math.round(100 * U.erstes)} %, ${U.bilder} Bilder p95 (Soll ≤ ${U.bilderMax}, West 2008), Warten p95 ${U.warten} ms, Zeichnen p95 ${U.zeichnen} ms`; // prettier-ignore
        const wer =
            U.taeter === "bild"
                ? `die Bildzeit der Welt, je Antwort die Glieder ${gl} (leiter same.preis.takt)`
                : "stamm/koerper-bewegung.js _loopPlayerMovement · stamm/dirigent-takt.js _loopFixedStep (der Leib braucht mehr als ein Bild bis 1 cm)";
        this._bruchMelden(`LEIB: die Antwort des Leibs im Bild bricht koerper leibAntwortSpaet — p95 ${U.ms} ms über ${U.schwelle} ms in ${U.n} Proben, ${zl} · Täter: ${wer} (praesenz4 · platz6)`); // prettier-ignore
    }

    _loopRender() {
        // ### Rendering ###
        // DER BLICK DES BILDS (K59): die Kamera dieses Bilds steht — wen sie sieht, der ruht nicht mehr (`_ruheImBild`
        // weckt ihn und schreibt sein Feld, bevor er gezeichnet wird; Teleport, Portal, Schwenk, die Ausgabe-Aufnahme).
        // DIE UHR NENNT DIE TRÄGER DES BILDS (takt2): jeder Ruf in ein fremdes Buch schließt als sein Teil (`_perfSenseLap`, das Buch
        // aus der Karte), die Zeichnung selbst in ihren Pässen (`_uhrZeichnet`); was danach bleibt, ist `_loopRender` — der Takt selbst
        this._ruheImBild();
        this._perfSenseLap("_ruheImBild");
        // DER SATZ (Welle B): alle Chunk-Ein-/Austritte dieses Frames legen ihren Index JETZT, direkt vor dem
        // Zeichnen — ein frei gewordener und im selben Frame neu vergebener Bereich ist nie ungelegt sichtbar.
        this._tickChunkSatz();
        this._perfSenseLap("_tickChunkSatz");
        // Skybox-Position DIREKT vor dem Render kopieren (die Kamera ist hier schon aktualisiert).
        if (this.state.camera && this.state.skybox) {
            this.state.skybox.position.copy(this.state.camera.position);
        }
        // Stern-Feld folgt der Kamera (sonst wandert man heraus) und dreht sidereal mit der Tageszeit um
        // eine geneigte Achse.
        if (this.state.camera && this.state.starField) {
            this.state.starField.position.copy(this.state.camera.position);
            this._sternDrehung(); // die siderale Drehung des Felds und das Band der Galaxie mit ihr (stern-bild)
        }
        // WELLE J3 — Sonne·Mond SYNCHRON an die Kamera heften (wie das
        // Stern-Feld) → sie stehen fest am Himmel statt um den Welt-Ursprung zu
        // orbiten + neben dem fernen Spieler durchs Terrain zu rasen.
        this._followCelestialBodies();
        this._perfSenseLap("_followCelestialBodies");
        // DIE BILD-UHR AM BILD (A9): jede Shader-Zeit dieses Bilds liest die EINE Uhr `_bildZeit` (Sekunden, der Loop schreibt
        // sie je Takt) — Himmel, Wasser (der Flow-Shader scrollt den Schaum stromab nach `aFlow`), Wind und seine Richtung, die
        // Böe und die TSL-`time` des Vendors (die Knoten-Uhr, die seine Animations-Schleife je Frame weiterzählt: der Atem
        // des Fells). Wer ein Bild zeichnet, zeichnet es zur Bild-Uhr; die Bühne hält nur sie.
        const bildZeit = this._bildZeit;
        if (this.state.skyboxUniforms && this.state.skyboxUniforms.time)
            this.state.skyboxUniforms.time.value = this._wolkenZeit || 0; // die Wolken-Uhr (Kuppel, Spiegel, Wurf am Boden)
        // das Auge des Bilds: der Anker des Wolken-Felds in der Welt (Kuppel, Umgebung, Wurf der Wolke — `_wolkenMenge`)
        if (this.state.skyboxUniforms && this.state.skyboxUniforms.auge && this.state.camera)
            this.state.skyboxUniforms.auge.value.copy(this.state.camera.position);
        if (this.state.hydroSurfaceUniforms && this.state.hydroSurfaceUniforms.time)
            this.state.hydroSurfaceUniforms.time.value = bildZeit;
        // DAS LICHT DER WELT am Bild (`_weltLicht`): Spiegel, Wasser, Feld und Panorama lesen die Lichter dieses Bilds
        this._perfSenseLap("_loopRender");
        this._weltLichtTakt();
        // … und die Kamera des Welt-Marchs: DIESES Bilds, nie die des Takts davor (`_feldPassKamera`)
        this._feldPassKamera();
        this._perfSenseLap("_weltLichtTakt");
        const knotenUhr = this.state.renderer && this.state.renderer._nodes && this.state.renderer._nodes.nodeFrame;
        if (knotenUhr) knotenUhr.time = bildZeit;
        // die Böen-Drift am Bild (`_windWob` auf der Bild-Uhr; die Uhr-Wache liest sie)
        this._weatherWob = this._windWob(bildZeit);
        // `uEmotion` füttern: die Stimmung hebt den Schaum (s. `_ensureHydroSurfaceMaterial`) — positive
        // Gefühle beleben das Wasser, Trauer dämpft.
        if (this.state.hydroSurfaceUniforms && this.state.hydroSurfaceUniforms.emotion) {
            const em = this.state.player && this.state.player.emotions;
            const vital = em
                ? Math.max(
                      0,
                      Math.min(
                          1,
                          (em.joy || 0) * 0.6 + (em.peace || 0) * 0.5 + (em.hope || 0) * 0.3 - (em.sorrow || 0) * 0.5
                      )
                  )
                : 0;
            this.state.hydroSurfaceUniforms.emotion.value = vital;
        }
        // V8.28 6.G4.b D — Wind. uWindTime läuft kontinuierlich; Stärke und Richtung sind der EINE Wind am Auge (`_windAt`:
        // der Wind-Kanal des Wetter-Felds × die Böen-Drift `_weatherWob` × die Form des Geländes; stormy 1.0·AMP, sunny
        // 0.06·AMP, AMP=0.55), auf der Bild-Uhr wie uWindTime; uBend = Spieler/Ritt/nahe Kreaturen (`_tickGrasBend`).
        if (this.state.windUniforms) {
            this.state.windUniforms.uWindTime.value = bildZeit;
            // die Böe zieht mit dem Wind (`_boePhase`, Taylor): dieselbe Phase wie `_windAt` auf der Bild-Uhr
            this.state.windUniforms.uBoePhase.value = this._boePhase(bildZeit);
            const auge = (this.state.camera || this.state.playerMesh || { position: { x: 0, z: 0 } }).position;
            const w = this._windAt(auge.x, auge.z, bildZeit);
            this.state.windUniforms.uWindStrength.value = w.staerke * AnazhRealm.WEATHER_WIND_AMP;
            if (this.state.windUniforms.uWindDir) this.state.windUniforms.uWindDir.value.set(w.x, w.z);
            // die Wetterseite des Stoffs (`uWetterVon`): gegen den Zug der Fronten, je Saat einmal (`_windUniformsEnsure`)
            const wm = this.state.worldMeta;
            if (wm && wm.seed && this._wetterVonSaat !== wm.seed && this.state.windUniforms.uWetterVon) {
                const g = this._alterWind();
                const l = Math.hypot(g.x, g.z) || 1;
                this.state.windUniforms.uWetterVon.value.set(-g.x / l, 0, -g.z / l);
                this._wetterVonSaat = wm.seed;
            }
            this._tickGrasBend();
            this._tickHalmWelle();
            this._perfSenseLap("_tickGrasBend");
        }
        // uLodRef spiegelt live die EINE Quelle `state.lodRef` (Slider ohne Mesh-Rebuild; dieselbe Zahl
        // liest `_lodPerceptionDistance`), uLodMaskOn den A/B-Toggle. uDitherT rotiert golden-ratio, wo die
        // zeitliche Auflösung in der Kette steht (state.traaNode, _ensurePostProcessing): das zeitliche Mittel ist die
        // glatte Blende (statisch wäre das Mittel das Muster). Ohne TRAA (Holz kienspan) bleibt es statisch —
        // rotierendes Dither ohne zeitliche Auflösung wäre kriechendes Rauschen (Studio-Gesetz phytogenesis FIX v32).
        if (this.state.lodUniforms) {
            const _lu = this.state.lodUniforms;
            if (_lu.uDitherT && this.state.traaNode) _lu.uDitherT.value = (_lu.uDitherT.value + 0.61803398875) % 1;
            // der Versatz des Laubs (A3, `_laubVersatz`) gehört der Folge der zeitlichen Auflösung (ihr `setViewOffset`, A3b);
            // ohne die Auflösung 0
            if (_lu.uLaubVersatz && !this.state.traaNode) _lu.uLaubVersatz.value.set(0, 0, 0);
            if (_lu.uLodRef)
                _lu.uLodRef.value =
                    Number.isFinite(this.state.lodRef) && this.state.lodRef > 0 ? +this.state.lodRef : 14;
            if (_lu.uLodMaskOn) _lu.uLodMaskOn.value = this.state.lodMaskOn === false ? 0 : 1;
            if (_lu.uLodAuge && this.state.camera) _lu.uLodAuge.value.copy(this._lodAuge());
            if (_lu.uLodPerf) _lu.uLodPerf.value = this._ankunftsFerne();
            if (_lu.uLodTakt) _lu.uLodTakt.value = this.state.weltTakt; // die Welt-Uhr des Eintritts (`aEin`)
            // W5.4 (Schritt 3) — die Band-Zahlen spiegeln LIVE die EINE Quelle LOD_DISTANCES (der Studio-Ingest mutiert sie → die
            // Foundry-Maske folgt ohne Material-Rebuild), ihre Bänder zur Mitte geschlossen, sobald das Auge ruht (`_lodBandSpiegeln`)
            this._lodBandSpiegeln(_lu);
        }
        // DER PEGEL DER GODRAYS (`_godrayTakt`): die Sonne der Welt an ihrem sichtbaren Körper
        if (this.state.godrayUniforms && this.state.sunMesh && this.state.camera) {
            const sm = this.state.sunMesh;
            this._godrayTakt(this.state.camera, this._sonnenRichtung(), sm.position, !!(sm.userData && sm.userData.skyOffset), this._weatherFieldFor(this.state.weather).sun); // prettier-ignore
        }
        // WebGPURenderer.init() ist async, der Loop läuft sofort — Render-Frames überspringen, bis
        // rendererReady.
        if (!this.state.rendererReady) return;
        // die Naht des Ereignisses (A249: der EINE Lauf, Wirt studio-bruecke _ereignisLauf): ein VORKOMMEN `ereignis` lebt je Bild
        if (this._ereignisLage)
            try {
                this._ereignisLaufTakt(this.state.camera);
            } catch (e) {
                const g = this._ereignisLage && this._ereignisLage.g;
                this._entwurfEreignisWeg();
                this._bruchMelden(`EREIGNIS ${g}: der Takt warf (${(e && e.message) || e}) — das Werk geht · Täter stamm/studio-bruecke.js _ereignisLauf (der Wirt) oder die Seite`, e); // prettier-ignore
            }
        // Nach GPU-Device-Verlust rendert kein Pfad mehr (jeder Versuch wirft createBuffer-Fehler, endlos):
        // EIN Chokepoint. Der Wächter hat Error + Gate schon gezeigt; die Simulation läuft weiter.
        if (this.state._deviceLost) return;
        // V18.268 — perfSense-Render-Tap: EINMAL pro Frame zurücksetzen, dann am Ende
        // die akkumulierte Per-Frame-Last (alle render()-Pässe) lesen (autoReset=false).
        const _rinfo = this.state.renderer.info;
        if (_rinfo && typeof _rinfo.reset === "function") _rinfo.reset();
        // Die Shadow-Map rendert der WebGPU-Renderer nativ (Cache-Steuerung in _loopShadowUpdate).
        // render() ist async: Pipeline-Compile-Fehler werden geloggt (kein WebGL-Hot-Swap — schwarze Welt).
        // Steht die Post-Pipeline, rendert sie die Szene; bei postProcessingFailed direkter
        // renderer.render() — nie ein schwarzer Schirm.
        this._perfSenseLap("_loopRender");
        const pp = this._ensurePostProcessing();
        this._perfSenseLap("_ensurePostProcessing");
        // DER LICHT-TAKT (K11): die Plätze des Licht-Pools und die Fenster-Glut für dieses Bild (die Kamera steht)
        this._leuchtTakt();
        this._perfSenseLap("_leuchtTakt");
        // Die Kehraus-Marke vor dem Frame: was dieser Frame zeichnet, trägt einen höheren Zähler.
        const zaehlerVor = this._gpuKehrausMarke();
        // DIE SZENEN-SKALA am Szenen-Pass: nie je Bild — ein neuer Wert des Spielers (`state.szeneSkala`, der Regler im Menü) oder
        // ein Schritt der Einmessung am Gerät (`_szeneSkalaMessen`, höchstens einer je 10-s-Fenster), und er legt die Ziele beim
        // nächsten Frame neu an wie ein Fenster-Wechsel (der Vorher-Textur-Wächter der Diät folgt jeder Textur; 70 Wechsel unter
        // lebenden Bündeln ohne GPU-Fehler an der Radeon, w28-bild-preis — realloc-tod 20.07. war ein Wechsel je Last).
        const sp = this.state.scenePass;
        if (sp && sp.getResolutionScale() !== this._szeneSkalaWirk()) sp.setResolutionScale(this._szeneSkalaWirk());
        const ppu = this.state.postProcessingUniforms;
        if (ppu && ppu.nachSchaerfe)
            ppu.nachSchaerfe.value = this.state.traaNode ? AnazhRealm.ZEIT_SCHAERFE * (1 - this._szeneSkalaWirk()) : 0;
        this._zugangTakt(ppu); // die Farbsicht und die Unschärfe der Bewegung aus dem Stand (spielgang.K4)
        // DIE WEICHE: Post-Kette oder Direktpfad — und mit ihr Leinwand-Tiefe und Rahmen-Ziel (`_leinwandWeg`, der EINE Weg).
        let direkt = !pp || this.state.postProcessingFailed === true;
        // das Mikro-Detail der Stoffe gilt dem Pixel des Schirms (`schirmJeSzene`, w4-wiese-nah): die Skala des Szenen-Passes,
        // der Direktpfad zeichnet in der Ausgabe
        this._ensureAtmoUniforms().schirmJeSzene.value = direkt || !sp ? 1 : sp.getResolutionScale();
        this._perfSenseLap("_zugangTakt"); // die Skala und der Zugang des Bilds (Bild/kosten)
        this._uhrZeichnet(true);
        // DER ZUSTAND DES RENDERERS IST EINE FUNKTION DES BILDS (werk23; 4496 und 4851 7.12. je zweimal schwarz bis zum Neu-Laden nach
        // EINEM Wurf im Bild): r184 setzt im Lauf der Kette Zustand des Renderers und stellt ihn erst am Ende zurück —
        // RenderPipeline.render Tonkurve, Farbraum, XR; der Szenen-Pass das Ziel; `_renderScene` Tiefe der Rufe und Kontext. Ein Wurf
        // dazwischen ließ das Ziel des Szenen-Passes stehen: jedes Bild danach zeichnete dorthin, nie auf die Leinwand. Darum steht
        // der Zustand vor dem Bild (`THREE.RendererUtils.saveRendererState`, der Weg, den die Knoten der Vendor selbst nehmen, dazu die
        // Interna des Rufs), ein Wurf stellt ihn zurück. Band: Unreal RDG — der Graph der Kette ist eine Funktion je Bild, kein Zustand
        const R = this.state.renderer;
        this._bildZielSetzen(R);
        const vorBild = this._renderZustandVor(R);
        if (!direkt) {
            this._leinwandWeg(false);
            try {
                // V18.113 — renderAsync() ist im PR-#81-Vendor deprecated (Warnung
                // in der Schöpfer-Konsole); render() ist der eine Pfad.
                if (this.state.traaNode) this._traaReprojektion();
                // springt das Auge (K68, `_traaR.sprung`), zeigt der Spiegel des letzten Bilds einen anderen Ort: das Wasser
                // liest in DIESEM Bild den Himmel allein, der Pass danach rechnet den neuen (D10)
                const L = this.state.spiegelLeser;
                if (L && this.state._traaR && this.state._traaR.sprung) L.an.value = 0;
                pp.render();
                // das Szenen-Ziel trägt jetzt L × dieses k (`_vorBelichtung`): die Rückleser des nächsten Bilds teilen dadurch
                this._vorBelichtung().kBild.value = this.state.renderer.toneMappingExposure;
                if (this.state._ketteWurf) this.state._ketteWurf.n = 0;
            } catch (err) {
                // r184 baut Post-Kette und Szenen-Pass erst im ersten render() (PostProcessing.render → _update): ein Knoten-Fehler
                // der Kette bricht HIER — laut beim Namen (K22). Der Zustand vor dem Bild kehrt zurück, DIESES Bild zeichnet direkt,
                // das nächste wieder die Kette; erst AnazhRealm.KETTE_WURF_FOLGE Würfe in Folge sind ein Bruch ihres Gesetzes —
                // dann bleibt der Schirm direkt und das Banner nennt ihn (vorher nahm ein einziger Wurf die Kette bis zum Neu-Laden)
                this._renderZustandZurueck(R, vorBild);
                const W = this.state._ketteWurf || (this.state._ketteWurf = { n: 0, gesamt: 0 });
                W.n++;
                W.gesamt++;
                W.letzt = String((err && err.message) || err).slice(0, 200);
                direkt = true;
                const fiel = W.n >= AnazhRealm.KETTE_WURF_FOLGE;
                if (fiel) this.state.postProcessingFailed = true;
                if (W.n === 1 || fiel)
                    this._stoffBruch(
                        fiel
                            ? `die Post-Kette (Render-Lauf: TRAA · Bloom · Grading) warf ${W.n} Bilder in Folge — der Schirm zeichnet direkt`
                            : "die Post-Kette (Render-Lauf: TRAA · Bloom · Grading) warf in einem Bild — der Zustand kehrt zurück, das nächste Bild baut sie neu",
                        err
                    );
            }
        }
        if (direkt) {
            this._leinwandWeg(true);
            try {
                this.state.renderer.render(this.state.scene, this.state.camera);
            } catch (err) {
                this._renderZustandZurueck(R, vorBild);
                throw err;
            }
        }
        this._uhrZeichnet(false);
        this._leibAntwortBild(); // das erste Bild, das den Leib nach der Taste zeigt, beendet die Probe (praesenz4)
        this._perfSenseLap("_loopRender");
        // DER SPIEGEL DES GESETZES (D10): nach dem Bild der Post-Kette, aus ihrer Tiefe — das Wasser des nächsten liest ihn
        if (!direkt) this._spiegelPassZeichne();
        this._perfSenseLap("_spiegelPassZeichne");
        // DIE KONTAKT-VERDECKUNG (schatten.K3): nach dem Bild, aus seiner Tiefe — der Boden des nächsten liest sie
        this._kontaktPassZeichne(direkt);
        // DER RÜCKSTRAHL DES BODENS (schatten.K4): aus dem Szenen-Pass dieses Bilds — die Umgebung des nächsten liest ihn
        if (!direkt) this._rueckstrahlZeichne();
        else this._rueckstrahlLeser().an.value = 0;
        this._perfSenseLap("_kontaktPassZeichne");
        // Das erste fertige Weltbild nimmt den Ladeschirm weg (L2: nie die schwarze Leinwand).
        if (!this.state._weltbildDa || this.state._nachlauf != null) this._ankunftsBild();
        this._perfSenseLap("_ankunftsBild");
        if (this._standbildWunsch)
            this._standbildNehmen(); // das Standbild der Welt: dieses Bild der Leinwand (`standbild`)
        else if (
            this._standbildTuer ||
            (this.state.renderer.getOutputRenderTarget && this.state.renderer.getOutputRenderTarget())
        )
            this._standbildTuerNehmen(); // … und das der Tür: ihr Schuss in der freien Sicht (der Null-Zeichner hat kein Ziel)
        // GPU-Last in den perfSense-Frame-Akku (Draw-Calls + Dreiecke, alle Pässe). Im r184-WebGPU-Info ist
        // `render.calls` ein LEBENSZEIT-Zähler der render()-Aufrufe (reset() löscht ihn nicht) → er
        // vergiftete HUD/Flugschreiber/Regler mit wachsender Phantom-Last. Pro Frame zählt
        // `render.drawCalls`; `.calls` nur als Fallback für alte/fremde Info-Formen.
        if (_rinfo && _rinfo.render) {
            const f = this.state._perfFrame || (this.state._perfFrame = {});
            f.renderCalls = _rinfo.render.drawCalls != null ? _rinfo.render.drawCalls : _rinfo.render.calls || 0;
            f.renderTris = _rinfo.render.triangles || 0;
        }
        // Nach dem Frame: was weder der Graph noch dieser Frame zeichnet, verlässt die GPU (der EINE Kehraus).
        this._gpuKehraus(zaehlerVor, this._perfSenseLap("_loopRender", true));
        this._perfSenseLap("_gpuKehraus");
        // pendingDisposals über `device.queue.onSubmittedWorkDone()` leeren — die EINZIGE deterministische
        // API (resolved, wenn die GPU alle bisherigen Submits durch hat); ein Frame-Zähler rät nur.
        if (this.state.pendingDisposals.size > 0) {
            // V10.0-j.g — Set → Array für stable iteration. Set wird nach
            // dem Snapshot geleert (neue Disposes pushen für den nächsten
            // Frame, NICHT in den aktuellen Drain).
            const queue = Array.from(this.state.pendingDisposals);
            this.state.pendingDisposals.clear();
            const backend = this.state.renderer && this.state.renderer.backend;
            const device = backend && backend.device;
            const queueObj = device && device.queue;
            if (queueObj && typeof queueObj.onSubmittedWorkDone === "function") {
                queueObj.onSubmittedWorkDone().then(() => {
                    for (const obj of queue) {
                        try {
                            obj.dispose();
                        } catch (_e) {
                            /* defensive */
                        }
                    }
                });
            } else {
                // Fallback ohne `backend.device.queue` (headless/WebGL2-Backend ohne onSubmittedWorkDone): synchron
                // dispose ist sicher — WebGL hat keine async-submit-Race.
                for (const obj of queue) {
                    try {
                        obj.dispose();
                    } catch (_e) {
                        /* defensive */
                    }
                }
            }
        }
    }

    // DAS BILD BESITZT SEIN ZIEL (ferne1 8.12., Gesetz des Koordinators „eine Funktion des Bilds, kein gehaltener Wert“): am Anfang
    // jedes Bilds der Schleife ist das Ziel des Renderers die Leinwand (null; das Ausgabe-Ziel einer Aufnahme setzt
    // `setOutputRenderTarget`, nie dieses). Steht dort ein fremdes Ziel, fällt es — und der NERV meldet es EINMAL je Täter beim Namen
    // (`_bruchMelden`): welches Ziel stand und welcher Wurf zuletzt fiel (`_loopWurfZuletzt`, die Fehler-Grenze). Bis hier sicherte
    // `_renderZustandVor` das stehende Ziel als „Zustand von vorher“ und stellte es nach jedem Wurf wieder her: an der Meister-Welt
    // 4496 stand ab ≈ 20:24 `scenePass.renderTarget` vor jedem Bild, die Welt rechnete 27 Bilder je s in das Ziel des Szenen-Passes,
    // die Leinwand zeigte 25 min dasselbe Bild (Welt-Uhr 12:22, 15:30, 19:28 pixelgleich) und `bild` las ein Ziel ohne Textur
    // („reading 'format'“). → der Täter (Text) oder null, wenn die Leinwand schon stand
    _bildZielSetzen(R) {
        if (!R || typeof R.getRenderTarget !== "function") return null;
        const ziel = R.getRenderTarget();
        if (ziel === null || ziel === undefined) return null;
        const sp = this.state && this.state.scenePass;
        const wer =
            sp && ziel === sp.renderTarget
                ? "das Ziel des Szenen-Passes"
                : `das Ziel ${ziel.name || (ziel.texture && ziel.texture.name) || "ohne Namen"} ${ziel.width}×${ziel.height}`;
        const zuletzt = (this.state && this.state._loopWurfZuletzt) || "kein Wurf an der Fehler-Grenze";
        const taeter = `${wer} · zuletzt warf: ${zuletzt}`;
        R.setRenderTarget(null);
        const G = this._bildZielGemeldet || (this._bildZielGemeldet = new Set());
        if (!G.has(taeter)) {
            G.add(taeter);
            this._bruchMelden(
                `DAS BILD BESITZT SEIN ZIEL: am Anfang des Bilds stand ${taeter} — die Leinwand zeichnet wieder`
            );
        }
        return taeter;
    }
    // … sein SELBSTTEST (rein, an einem Renderer aus Papier, kein Bild der Welt): ein fremdes Ziel → das nächste Bild steht auf der
    // Leinwand UND der Nerv meldet genau einmal je Täter; ohne fremdes Ziel → still. → { ok, faelle }
    static _bildZielSelbsttest() {
        const papier = (ziel) => ({
            ziel,
            getRenderTarget() {
                return this.ziel;
            },
            setRenderTarget(z) {
                this.ziel = z;
            },
        });
        const welt = (sp) => {
            const w = { state: { scenePass: sp }, meldungen: [] };
            w._bruchMelden = (m) => w.meldungen.push(m);
            w._bildZielSetzen = AnazhRealm.prototype._bildZielSetzen;
            return w;
        };
        const sp = { renderTarget: { name: "", width: 1440, height: 810 } };
        const w1 = welt(sp);
        const R1 = papier(sp.renderTarget);
        w1._bildZielSetzen(R1);
        w1._bildZielSetzen(R1);
        R1.setRenderTarget(sp.renderTarget);
        w1._bildZielSetzen(R1);
        const w2 = welt(sp);
        const R2 = papier(null);
        w2._bildZielSetzen(R2);
        const faelle = {
            fremdFaellt: R1.ziel === null,
            nervEinmal: w1.meldungen.length === 1 && /Szenen-Passes/.test(w1.meldungen[0]),
            ohneStill: R2.ziel === null && w2.meldungen.length === 0,
        };
        return { ok: Object.values(faelle).every(Boolean), faelle };
    }
    // DER ZUSTAND DES RENDERERS VOR DEM BILD (`_loopRender`): was r184 im Lauf eines Bilds setzt und erst an dessen Ende zurückstellt —
    // der öffentliche Teil über den Weg der Vendor (`RendererUtils.saveRendererState`: Tonkurve, Belichtung, Farbraum, Ziel, MRT,
    // Klar-Farbe, autoClear …), dazu die Interna des Rufs (`_renderScene`: Tiefe, Kontext, Objekt-Funktionen; das offene Bündel; XR)
    // und das Überschreib-Material der Szene. Ein Objekt je Welt, je Bild neu beschrieben (12 Felder)
    _renderZustandVor(R) {
        const z = this._renderZustand || (this._renderZustand = { utils: {} });
        if (!R || R._isHeadlessNull) return null;
        const U = THREE.RendererUtils;
        if (U && typeof U.saveRendererState === "function") U.saveRendererState(R, z.utils);
        z.tiefe = R._callDepth;
        z.kontext = R._currentRenderContext;
        z.objekt = R._currentRenderObjectFunction;
        z.griff = R._handleObjectFunction;
        z.buendel = R._currentRenderBundle;
        z.xr = R.xr ? R.xr.enabled : null;
        z.ueber = this.state.scene ? this.state.scene.overrideMaterial : null;
        return z;
    }
    // … und nach einem Wurf im Bild: der Zustand von vorher, als hätte das Bild nie begonnen
    _renderZustandZurueck(R, z) {
        if (!R || !z) return;
        const U = THREE.RendererUtils;
        if (U && typeof U.restoreRendererState === "function") U.restoreRendererState(R, z.utils);
        R._callDepth = z.tiefe;
        R._currentRenderContext = z.kontext;
        R._currentRenderObjectFunction = z.objekt;
        R._handleObjectFunction = z.griff;
        R._currentRenderBundle = z.buendel;
        if (R.xr && z.xr != null) R.xr.enabled = z.xr;
        if (this.state.scene) this.state.scene.overrideMaterial = z.ueber;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_dirigent_takt]);

// ===== ATLAS · Dirigent/takt — Außen-Konstanten =====
// SCATTER (unten) — FERN dichter Wald als InstancedMesh-Streu, gegated gegen die gebackenen Felder,
// deterministisch aus pcg2d-Integer-Hash (bit-identisch CPU↔GPU), ohne Architektur-Einträge; NAH
// kristallisiert ein Baum im promoteRadius zu einem echten Bauplan (harvestbar) mit IDENTISCHER
// Geometrie (derselbe `grown_<species>_v<idx>`-Pool) → kein Sprung. Dieselben archInstanceGroups.
// DIE EINE FRIST DER BAU-ARBEIT (`_fristStellen`): das Soll des Takts ab seinem Kopf in ms — das des Profi-Bands (Leiter same.preis.takt:
// CPU-Takt p95 ≤ 5,8 ms im Stand; die Station profiband.K2 verlangt bewegt ≤ 8 ms). `bewegtAb`: ab diesem Tempo der Bahn (m/s,
// `_bedarfTempo`) gilt das Soll der Bewegung. `stueckAb`: ab so vielen ms hat ein Gang durch das Tor gebaut (`_bauer`), auch wenn
// er die Frist nicht fragte. `vortritt`: die Scheibe des EINEN mit Vortritt (`_bauPflichtGang`; bis w28-takt-frist BAU_ALTER_MS).
// `blick`: die Scheibe der Arbeit im Blick je Takt (`_bauBlickGang`; Unity backgroundLoadingPriority Normal 10 ms je Bild).
AnazhRealm.TAKT_FRIST = Object.freeze({
    steht: 5.8,
    bewegt: 8,
    bewegtAb: 0.5,
    stueckAb: 0.25,
    vortritt: 3,
    blick: 10,
});
// DER BLICK EINES BAUERS (bewohner13, `_bauerImBlick`): je Bauer des Tors, dessen Gang nimmt, was der Schirm zeigt, EINE Zeile —
// sein Leser zählt die offene Arbeit im Blick. Zählt er > 0, gehört ihm die Scheibe des Blicks je Takt (`_bauBlickGang`,
// TAKT_FRIST.blick), und unter dem Ladeschirm baut er ohne Frist (`_bauFrist`, P1b). Ein Buch, das eine Menge gebiert (Leute,
// Wagen, Tiere, Bestand), erbt das mit seiner Zeile, nie mit einem eigenen Vorrang. Die Pflanz-Schlange nimmt vor dem ersten
// Weltbild allein den Blick (`_rangImErstenBlick`), danach jeden Baum der Schlange — ihre Zeile zählt bis dahin und wieder,
// solange der Wald einer Ankunft im Blick offen ist (`_ankunftWaldOffen`: ein Sprung, eine Welt; ihr Gang reiht dann den Blick
// zuerst); das Werk der Leute zählt nur die Liste, die noch nicht lebt und deren Plan im Blick steht (`_bewohnerWerkImBlick`).
AnazhRealm.BAUER_BLICK = Object.freeze({
    pflanz: (w) =>
        w.state.pendingVegSpawns && (!w.state._weltbildDa || w._ankunftWaldOffen())
            ? w.state.pendingVegSpawns.length
            : 0,
    // die Saat und die wartenden Pflanz-Gänge des Walds (der Job `waldPlan`): nach dem Sprung, solange der Wald der Ankunft offen
    // ist — vor dem ersten Weltbild baut er im Lade-Takt ohne Frist
    waldPlan: (w) =>
        w._ankunftWaldOffen()
            ? (w._saatOffen ? w._saatOffen.size : 0) + (w._waldPflanzWarten ? w._waldPflanzWarten.size : 0)
            : 0,
    // die Streu-Regionen, die im Blick der Ankunft warten (die letzte Lesung des Weltbilds, `_streuBlickOffen`): nach dem Sprung,
    // solange der Wald der Ankunft offen ist
    scatterDeco: (w) => (w._ankunftWaldOffen() ? w._streuBlickOffen | 0 : 0),
    // DAS DORF IM BLICK BAUT OHNE FRIST (A16b): die Lose des Dorf-Zugs, die im Blick der Sprung-Ankunft liegen (die letzte Lesung
    // des Terms dorf, `_dorfBlickOffen`), solange ihre Stufe bauten offen ist. Bis hier teilte der Zug die Lade-Frist und hob ein
    // Haus je Takt: OMEN 13.12., Sprung 0 0, 34 Häuser im Blick bei 7,5 s, 31 bei 9,9 s, 2 bei 50 s. Epic, World Partition 2021:
    // die Zellen der Streaming-Quelle laden blockierend (bBlockOnSlowLoading), der Rest streamt nach
    dorf: (w) => (w._ankunftStufeDran("bauten") ? w._dorfBlickOffen | 0 : 0),
    // DIE BAUTEN IM BLICK BAUEN OHNE FRIST (A16b): der Gang des Culls (`_bauFrist("bau")`) und die Stufen-Wahl gießen unter dem
    // Ladeschirm, solange die Stufe bauten offen ist und der Term bauten Einträge ohne Bild zählt (`_bautenBlickOffen`). Bis hier
    // teilten sie die Lade-Frist: OMEN 13.12., kalter Sprung 0 0, 148 Bauten neu, der Term bauten hielt die Ankunft bis 7–8,3 s
    bau: (w) => (w._ankunftStufeDran("bauten") ? w._bautenBlickOffen | 0 : 0),
    stufen: (w) => (w._ankunftStufeDran("bauten") ? w._bautenBlickOffen | 0 : 0),
    bewohner: (w) => w._bewohnerWerkImBlick(),
    // DER HORIZONT HAT SEINEN RANG NEBEN DEM WALD (ankunft2 9.12.): ein Ring, der noch nie ganz stand (`ready` fehlt: ein Sprung,
    // ein Boot — er zeichnet nicht, jede Richtung zeigt das Loch), hat alle seine offenen Punkte im Blick. Bis hier fragte sein
    // Einhängen die geteilte Frist des Lade-Takts und hängte je Takt 64 Punkte ein: nach dem Sprung 600 −650 standen die Scheiben
    // aus dem Faden bei 2,95 s, der Cursor bei 448 von 13 056, ganz erst bei 4,95 s (Radeon 9.12.)
    horizont: (w) => {
        const fr = w.state.fernRing;
        return fr && !fr.ready ? fr.totalVerts - fr.cursor : 0;
    },
    // DIE KARTE IM OFFENEN WECHSEL DES GESETZES (A46b, stoff-karte `karteBlickOffen`): die Karten, die der Kegel noch unter dem
    // alten Gesetz zeigt — bis hier nahm ihr Bauer nur das Pflicht-Stück (745 von 1 507 Takten ohne Frist, OMEN 12.12.)
    karte: (w) => w._karteBlickOffen(),
});
// DIE OFFENE ARBEIT IM BLICK GEHT VOR (`_blickOffen`, die EINE Stelle des Planers): je Buch sein Blick-Leser — eine Methode, die
// zählt, was am Auge noch entsteht. Zählt einer > 0, zieht der Render die Frist nicht ab, und der Zwischen-Takt bleibt beim Soll
// statt der Warte-Zeit der GPU (Unity `backgroundLoadingPriority`: 4 / 10 ms je Bild im Spiel). Ein Buch hängt hier seinen Leser
// an, nie einen Sonderfall in die Frist: der Wald (`_waldOffen`), die Leute im Blick (`_bewohnerBlickOffen`, siedlung-bewohner).
AnazhRealm.BLICK_OFFEN = Object.freeze(["_waldOffen", "_bewohnerBlickOffen"]);
// DER VORBAU IM BILD-TAKT (`_vorbauDran`): so viele Takte mit Bild in Folge wartet er, bevor er auch dort geht (ein Gerät, dessen
// GPU-Leine nie hält, hat keinen Zwischen-Takt — 60 Bilder ≈ 1 s bei 60 fps)
AnazhRealm.VORBAU_BILD_HUNGER = 60;
// OHNE FRIST (`_bauFristOhneEnde`: Null-Renderer, ruhender Loop) baut jeder Bauer am Stück — bis auf drei Scheiben je Ruf (ms),
// die den Takt einer Linse halten, wie er vor w28-takt-frist maß: das Wasser bei Rückstau, die Ferne der Wiese (ohne sie baute ein
// Ruf jede Kachel, bis 155 ms im Null-Renderer) und die Deko neben dem Terrain; `deko` ist auch ihr Boden je Lade-Frame (K60-2).
AnazhRealm.OHNE_FRIST_MS = Object.freeze({ wasser: 22, wiese: 6, deko: 2.5 });
// DIE BAUER DER FESTEN TICKS am Tor (`_bauer(wer, lauf, a)` ruft `lauf(welt, a)`): einmal angelegt, kein Abschluss je Takt
AnazhRealm.TAKT_BAUER = Object.freeze({
    pflanz: (w, kappe) => w._tickPendingVegSpawns(kappe),
    huellen: (w) => w._tickHuellenNach(),
    stufen: (w, auge) => w._tickArchitectureLOD(5, auge),
    karte: (w) => w._tickImpostorBake(),
    streuLod: (w, auge) => w._tickScatterLod(auge, 4, 160),
    horizont: (w, pos) => w._tickFernRing(pos),
    boden: (w, pos) => w._tickDirtyVoxelChunks(pos),
    dorf: (w, pos) => w._tickAutoSettlement(pos), // der Häuser-Zug der Orte: er fragt die Frist vor jedem Haus (`_dorfZugSchritt`)
    todLage: (w) => w._todLageTakt(),
    // ein Wurf im Vorbau reißt den Planer nicht (sein try/catch stand bis Schnitt 3 im Loop)
    vorbau: (w) => {
        try {
            w._vorbauBedienung();
        } catch (e) {
            w._loopErrorBoundary(e);
        }
    },
});
// der Gang eines Jobs des Planers durch das Tor: sein Budget ist der Rest der Frist (prio 0, der Strom, fragt sie selbst)
AnazhRealm._jobLauf = (w, job) => job.run((job.prio || 0) === 0 ? Infinity : w._fristRest(job.name));
// Die Pflanz-Schlange (`_pflanzKappe`): Würfe je Sekunde der Wanduhr (= 4 je Bild bei 60 fps, byte-alt am Ziel-Takt) und je
// einzelnem Bild höchstens (Anti-LongTask-Deckel).
AnazhRealm.PFLANZ_RATE_PER_S = 240;
AnazhRealm.PFLANZ_BURST_CAP = 8;
// Das Budget eines Lade-Frames (ms, `_ladeTakt`): unter dem Ladeschirm trägt jeder Frame so viel aufschiebbare Arbeit
// (Streu, Gras, Wasser), dass der Boot mit der Arbeit läuft, nicht mit der Frame-Rate.
AnazhRealm.LADE_TAKT_MS = 100;
// Der Abstand der Bilder unter dem Ladeschirm (ms, `_ladeBildFaellig`): dazwischen schickt der Lade-Takt nichts an die GPU.
AnazhRealm.LADE_BILD_MS = 500;
AnazhRealm.TAKT_DECKEL_S = 0.1;
// Ab wie vielen Sekunden eine Uhr von außen ein SPRUNG ist (`_weltUhrNimm`): darunter gleicht sie nur das Laufen zweier Seiten an.
AnazhRealm.WELT_UHR_SPRUNG_S = 60;
AnazhRealm.FIXED_MAX_STEPS = 8;
AnazhRealm.ZEIT_SCHAERFE = 1;
// DIE POST-KETTE IST GEBROCHEN (`_loopRender`, werk23): erst so viele Bilder in Folge, deren Kette warf, stellen den Schirm auf
// direkt — ein einzelner Wurf (ein Zähler, ein Wechsel mitten im Bild) kehrt zum Zustand vor dem Bild zurück, das nächste baut sie neu
AnazhRealm.KETTE_WURF_FOLGE = 3;
// DIE GPU-LEINE (_gpuLeineFrei): die EINE Zahl der Frames im Flug steht im Baustein des Lichts, Welt und Bühne lesen sie
// (welt-licht.js `GPU_FRAMES_IM_FLUG`).
AnazhRealm.GPU_FRAMES_IM_FLUG = __weltLicht.GPU_FRAMES_IM_FLUG;
// DAS BUCH DER GPU-AUFTRÄGE (`_gpuBuchFertig`): ein Auftrag ab 30 ms (zwei Bilder bei 60 Hz) bleibt, die jüngsten 256 — ein Akt der Tür
// von 30 s mit einem langen Auftrag je Sekunde liegt darin ganz
AnazhRealm.GPU_BUCH_AB_MS = 30;
AnazhRealm.GPU_BUCH_N = 256;
// DIE WELT STEHT (`_weltSteht`, A9): so viele Takte ohne Regung und ohne Offenes (die Rundungs-Probe maß mit 30 die Ruhe)
AnazhRealm.WELT_STEHT_TAKTE = 30;
// DIE STUFEN DER ANKUNFT (`_ankunftStufenTakt`, `_ankunftOffen`): der Boden, die Bauten, der Wald, die Leute, die Wagen — und je Term
// des Weltbilds IM BLICK (`_weltbildLuecken`, WELTBILD_TERME) seine Stufe; ein Term ohne Stufe (welt, licht, zeichnung) hält nur
// `steht`. Die Leute im Blick zählt `_bewohnerBlickOffen`, die Wagen `_ankunftOhneVerkehr`. Das Gedächtnis: so viele Ankünfte trägt die Seite
AnazhRealm.ANKUNFT_STUFEN = Object.freeze(["boden", "bauten", "wald", "leute", "wagen"]);
// die Bauer und Jobs des Bodens (TAKT_BAUER, `_buildDeferrableJobs`): sie allein gehen, solange der Ort der Reise baut (`_bauer`,
// `_reiseBaut`) — der Strom, die Nähte seines Fadens, der Einbau, der Horizont; dazu die Tod-Lage: ruhte ihr Gang über die
// Reise, rechnete ihre Frist (`_todLageFrist`) den Rest danach in EINER Aufgabe (OMEN 17.12. reise 47 8: 3,2 s)
AnazhRealm.REISE_BAUER = new Set(["stream", "morphFolge", "boden", "horizont", "todLage"]);
AnazhRealm.ANKUNFT_TERME = Object.freeze({
    boden: "boden",
    horizont: "boden",
    // der Bau der Reise am Ziel (`_reiseLauf`, A162): Form, Querschnitt, Boden — er hält das erste Bild wie der Boden selbst
    reise: "boden",
    // die Wege-Karte im Gang (`_wegeGangOffen`, A162): Äcker, Wege, Fluss-Band — der Boden steht erst mit ihrem Fenster
    wege: "boden",
    buch: "bauten",
    bauten: "bauten",
    dorf: "bauten",
    pflanzung: "wald",
    // die Glieder der Pflanzung (`teile` der Lücke): der Plan der Zellen, der Pflanz-Gang, die Saat, die gesetzten Bäume
    "pflanzung.plan": "wald",
    "pflanzung.gang": "wald",
    "pflanzung.saat": "wald",
    "pflanzung.gesetzt": "wald",
    // die Zellen des Plans jenseits von Nahring und Saum, die das Dach ihrer Deckung trägt (`fernDachInnen`) — ein Nachfüller
    "pflanzung.fern": "wald",
    streu: "wald",
    // die Streu, deren Region auf ihr Asset der Gießerei wartet (`_streuRegionWartet` „wartet auf ihr Asset“) — ein Nachfüller
    "streu.asset": "wald",
    karten: "wald",
    // die Karten, deren nächster Leser jenseits von Nahring und Saum steht (`ankunftFern`) — ein Nachfüller unter dem Dach
    "karten.fern": "wald",
    // die Bauten im Blick jenseits der Nähe der Ankunft (`ANKUNFT_NAH_ANTEIL`) — ein Nachfüller
    "bauten.fern": "bauten",
    leib: "leute",
    // die Terme außerhalb des Weltbilds (`_ankunftOffen`): die Leute im Blick, die Gesehenen ohne gezeichneten Leib, der Verkehr
    blick: "leute",
    zeichnet: "leute",
    verkehr: "wagen",
    // die Werke der freien Entwürfe im Blick (`_entwurfWerkeOffen`, A204): je Art ein Term der Stufe `werke`, die nur `nach` trägt
    "entwurf.ereignis": "werke",
    "entwurf.linie": "werke",
    "entwurf.flaeche": "werke",
});
// die Arten der Werke freier Entwürfe (A204): auf jede wartet der Schuss (ausgabe-aufnahme Stufe `werke`), nie der Vorhang
AnazhRealm.ENTWURF_WERK_ARTEN = Object.freeze(["ereignis", "linie", "flaeche"]);
// DIE NACHFÜLLER DER ANKUNFT (ankunft2, A16b; rein): die Terme, die das erste Bild NIE halten — sie füllen nach, während das Spiel
// läuft: die Streu ohne Asset, die Leute im Blick, die Gesehenen ohne Leib, der Verkehr. `_ankunftOffen` zählt sie in `nach`, nicht in
// den Stufen; `steht`, der Vorhang und das erste Weltbild warten nur auf die tragenden Terme. Epic, Unreal World Partition 2021: nur
// Zellen mit bBlockOnSlowLoading halten das Spiel, der Rest streamt nach; Cerny 2019: Schnellreise 15 s -> 0,8 s
AnazhRealm.ANKUNFT_NACH = Object.freeze([
    "streu.asset",
    "pflanzung.fern",
    "karten.fern",
    "bauten.fern",
    "blick",
    "zeichnet",
    "verkehr",
    // die Werke der freien Entwürfe (A204): sie bauen im Werker abseits des Takts — der Ladeschirm steht dadurch nie länger
    "entwurf.ereignis",
    "entwurf.linie",
    "entwurf.flaeche",
]);
AnazhRealm.ankunftHaelt = (term) => !AnazhRealm.ANKUNFT_NACH.includes(term);
// DIE FERNE DER ANKUNFT (rein, A16b — Nähe vor Ferne, EIN Maß für Pflanzung und Karte): ein Halter, dessen nächster Rand `dRandM`
// jenseits von Nahring `R` und Saum (`KARTEN_HORIZONT_SAUM_M`) liegt, trägt im ersten Bild das Dach seiner Deckung (gelaende-fern
// `fernDachInnen`) und füllt nach; ohne Leser (∞, NaN) wartet kein Bild auf ihn. Cerny 2019 (PS5): Schnellreise 15 s -> 0,8 s, weil
// nur das Nahe vor dem ersten Bild steht; OMEN 15.12., Sprung 802 m: 40 Karten im Blick, alle in 185 … 1501 m, hielten den Vorhang 10 s
AnazhRealm.ankunftFern = (dRandM, R, saum = AnazhRealm.KARTEN_HORIZONT_SAUM_M) => !(dRandM < R + (saum || 0));
// die Nähe der Bauten (Anteil des Mesh-Radius): diesseits hält ein Bau ohne Bild den Vorhang, jenseits füllt er nach (OMEN 15.12.,
// Sprung 802 m: 220 Bauten im Blick in 150 m ohne Bild hielten das erste Bild 10 s)
AnazhRealm.ANKUNFT_NAH_ANTEIL = 0.5;
// Mutante „fern hält“: ohne "bauten.fern" in ANKUNFT_NACH (oder ein Bau in 80 m diesseits der Nähe) reißt der Selbsttest
if (
    AnazhRealm.ankunftFern(60, 75, 0) ||
    !AnazhRealm.ankunftFern(80, 75, 0) ||
    AnazhRealm.ankunftHaelt("bauten.fern") ||
    AnazhRealm.ankunftFern(120, 150, 32) ||
    !AnazhRealm.ankunftFern(185, 150, 32) ||
    !AnazhRealm.ankunftFern(Infinity, 150, 32) ||
    AnazhRealm.ankunftHaelt("karten.fern") ||
    !AnazhRealm.ankunftHaelt("karten") ||
    // Mutante „das Werk hält den Vorhang“ (A204): ein Term der Entwürfe außer ANKUNFT_NACH oder ohne die Stufe `werke`
    AnazhRealm.ENTWURF_WERK_ARTEN.some((a) => AnazhRealm.ankunftHaelt("entwurf." + a) || AnazhRealm.ANKUNFT_TERME["entwurf." + a] !== "werke") // prettier-ignore
)
    // prettier-ignore
    throw new Error("ankunftFern: der Selbsttest der Ferne der Ankunft reisst (dirigent-takt.js)");
// DER NERV DES BLICK-BAUERS (rein, O(1)): die Lose im Blick, die ohne Frist bauen (`BAUER_BLICK.dorf`), sind eine Zahl aus 0 … Rest
// des Zugs — mehr hieße, der Zähler zählt etwas anderes als die Arbeit, und die Frist bliebe ohne Ende offen
AnazhRealm.blickZaehlerHaelt = (n, rest) => Number.isInteger(n) && n >= 0 && n <= Math.max(0, rest);
// sein Selbsttest beim Laden: provoziert (35 Lose im Blick bei 34 offenen, −1, NaN) feuert er, im Gesetz (34 von 34, 0 von 0) schweigt er
if (
    AnazhRealm.blickZaehlerHaelt(35, 34) ||
    AnazhRealm.blickZaehlerHaelt(-1, 3) ||
    AnazhRealm.blickZaehlerHaelt(NaN, 3) ||
    !AnazhRealm.blickZaehlerHaelt(34, 34) ||
    !AnazhRealm.blickZaehlerHaelt(0, 0)
)
    throw new Error("blickZaehlerHaelt: der Selbsttest des Nervs des Blick-Bauers reisst (dirigent-takt.js)");
// DER NERV DER NACHFÜLLER (rein, O(Stufen)): `A.nach` je Stufe die Sekunde, in der ihr Nachfüller schloss; `offen` je Stufe die Zahl
// jetzt. Steht ein Nachfüller `HALTER_STILL.meldeS` nach `steht` noch offen und ist noch nicht gemeldet, nennt die Antwort die Stufen
// (der Aufrufer meldet sie einmal) — die Ankunft wartet nicht auf ihn, aber er bleibt laut
AnazhRealm.ankunftNachUrteil = (A, offen, s) => {
    const raus = [];
    if (A.steht == null || s - A.steht < AnazhRealm.HALTER_STILL.meldeS) return raus;
    const G = A.nachGemeldet || (A.nachGemeldet = {});
    for (const k in offen) if (offen[k] > 0 && A.nach[k] == null && !G[k]) ((G[k] = true), raus.push(k));
    return raus;
};
// DIE SCHULD DER LEUTE (A2b, rein, O(Orte)): `orte` die Siedlungen, deren Leute vor einer Ankunft am Ort lebten ({ key, ox, oz }),
// `S` ihre Karte jetzt (Map oder null), der Spieler bei `px`/`pz`, `nah` der Nah-Ring → wie viele davon im Ring noch nicht wieder
// leben. Die Ankunft ist erst mit ihrem Ende-Ereignis da (Gray & Reuter 1993); verlässt der Spieler den Ring, fällt die Schuld mit ihm.
// `imBlick(s)` (optional): eine wieder registrierte Siedlung, deren Plan nicht im Blick steht, schuldet nichts — ihr Werk geht nur am
// Tor des Blicks (`BAUER_BLICK.bewohner`), sonst hielte eine Siedlung im Rücken die Ankunft ohne Ende offen
AnazhRealm.ankunftLeuteSchuld = (orte, S, px, pz, nah, imBlick) => {
    let n = 0;
    for (const o of orte) {
        if ((o.ox - px) ** 2 + (o.oz - pz) ** 2 > nah * nah) continue;
        const s = S && S.get(o.key);
        if (!s || (!s.lebt && (!imBlick || imBlick(s)))) n++;
    }
    return n;
};
// DER NERV LEUTE (rein; Gray & Reuter 1993: nach dem Ende-Ereignis gilt der ganze Zustand, 0 % halb — und Satz 8: nach dem
// getauschten Buch steht die Welt wie kalt geladen, also stehen nachher ≥ 100 % der Leute, die davor standen; Koordinator Tor 1
// 11.12.: ein Rollout darf ein Viertel fehlen lassen, eine Welt nicht): die Gesehenen vorher/nachher und die Schuld am Urteil →
// null (hält) oder der Grund
AnazhRealm.ANKUNFT_LEUTE_HALTEN = 1;
AnazhRealm.ankunftLeuteHaelt = (vorher, nachher, schuld) =>
    schuld > 0
        ? `${schuld} Siedlungen im Ring leben nicht wieder`
        : nachher < AnazhRealm.ANKUNFT_LEUTE_HALTEN * vorher
          ? `Gesehene ${vorher} → ${nachher} (Soll ≥ ${Math.ceil(AnazhRealm.ANKUNFT_LEUTE_HALTEN * vorher)})`
          : null;
AnazhRealm.ANKUNFT_GEDAECHTNIS = 6;
// DIE ART EINER NEUEN ANKUNFT (rein; platz4 9.12., B1 „Ankunft 46 bis 133 s“): die letzte Ankunft `U` ({ art, welt, steht }) und der
// Takt ({ weltbildDa, welt, sprung, tausch }) → "laden" · "welt" · "sprung" · "tausch" oder null (dieselbe Ankunft läuft). Ein Tausch
// ist eine Ankunft (ankunft2) — außer solange das LADEN der Seite offen ist: die Geschichte, die die Tür nach dem Laden einspielt
// (`geschichteSpielen`, an :4496 9.12. 09:45Z sieben Blobs in 14,2 s), und jeder Tausch davor gehören zum Boot; bis hier löste der
// erste die Ladung nach 31,1 s ab, und kein kalter Boot trug je seine Zahl bis zur Kontrolle.
// Band: Cerny (Sony, Wired 2019) — das Ladebild hält, bis der Ort steht (Spider-Man PS4 Pro 15 s → PS5 0,8 s)
AnazhRealm.ankunftArt = function (U, o) {
    if (!U) return o.weltbildDa ? "tausch" : "laden";
    if (o.welt !== U.welt) return "welt";
    if (o.sprung) return "sprung";
    if (o.tausch === U.tausch) return null;
    return U.art === "laden" && U.steht == null ? null : "tausch";
};
// der Selbsttest des Gesetzes (node, vm): der Boot von 09:45Z nachgespielt — Laden, dann sieben Tausche der Geschichte, dann ein
// Tausch nach dem Stehen; `art` nimmt eine Mutante → [Fehler]
AnazhRealm._ankunftArtSelbsttest = function (art = AnazhRealm.ankunftArt) {
    const f = [];
    const takt = (tausch, z = {}) => ({ weltbildDa: true, welt: "w", sprung: false, tausch, ...z });
    if (art(null, takt(null, { weltbildDa: false })) !== "laden")
        f.push("die erste Ankunft einer Seite ohne Weltbild ist kein Laden");
    const L = { art: "laden", welt: "w", steht: null, tausch: null };
    for (let i = 1; i <= 7; i++)
        if (art(L, takt({ was: "geschichte " + i })) !== null)
            f.push(`der Tausch ${i} der Geschichte löst das offene Laden ab`);
    if (art(L, takt(null, { sprung: true })) !== "sprung")
        f.push("ein Sprung während des Ladens ist keine neue Ankunft");
    if (art(L, takt(null, { welt: "v" })) !== "welt")
        f.push("eine andere Welt während des Ladens ist keine neue Ankunft");
    if (art({ ...L, steht: 455 }, takt({ was: "nach" })) !== "tausch")
        f.push("ein Tausch nach dem Stehen ist keine Ankunft");
    if (art({ ...L, art: "sprung" }, takt({ was: "x" })) !== "tausch")
        f.push("ein Tausch während eines offenen Sprungs ist keine Ankunft (ankunft2)");
    if (art(L, takt(null)) !== null) f.push("ohne Wechsel entsteht eine Ankunft");
    return f;
};
// DIE UHR EINER ANKUNFT (rein; platz1 9.12., A17 — GLIED Ankunft/Schlange; Satz 8 der Denkweise: eine Ankunft ist GESCHICHTE, ein
// Ereignis mit Zeit): das Laden misst ab der HERKUNFT SEINER WELT — der Navigation (0) oder dem Beginn des Welt-Wechsels am Ort
// (`weltAnfang`, speicher-laden `_weltWechsel`) —, jede andere Ankunft ab ihrem Takt `jetzt`. → { t0 (performance.now), um (ms der
// Epoche) }. Bis hier begann das Laden immer bei 0: der Abschied (`_weltAbschied`) ließ `_ankuenfte` und `_weltbildDa` fallen, die
// Ankunft nach einem Wechsel am Ort hieß „laden“ und zählte ab der Navigation — OMEN 9.12. 16:42 „WELT LÄDT seit 2280 s“ bei einem
// Wechsel von ≈ 70 s, um 16:05 las die frische Tür denselben Fall als „ANKUNFT HÄNGT seit 3240 s“ und lud die Seite neu, die Treppe der
// Tür trug danach die Dauer 1149 s (Frist 128 → 1 800 s). Band: Cerny (Sony, Wired 2019) — die Ankunft misst ab dem Sprung, Spider-Man
// PS4 Pro 15 s → PS5 0,8 s; Unity 2025 `backgroundLoadingPriority` — hinter dem Ladebild High 50 ms je Bild, im Spiel Normal 10 ms
AnazhRealm.ankunftUhr = function (art, jetzt, weltAnfang, timeOrigin, epoche) {
    if (art !== "laden") return { t0: jetzt, um: epoche };
    const a = Number.isFinite(weltAnfang) && weltAnfang > 0 ? weltAnfang : 0;
    return { t0: a, um: Math.round(timeOrigin + a) };
};
// DER NERV DER UHR (rein): `zeuge` ist die Zeit, die der Ladeschirm beim Wechsel am Ort trägt (NaN ohne Wechsel) — ein Laden, das mehr
// als eine Sekunde davor beginnt, misst eine Welt, die es nicht mehr gibt → die Zeile des Bruchs oder null. Schwelle 1 s: die Herkunft
// und der Zeuge sind dieselbe Zeit (`_weltWechsel` schreibt beide im selben Ruf), jede Sekunde mehr ist die Uhr der alten Welt
AnazhRealm.ankunftVorIhrerWelt = function (art, t0, zeuge) {
    if (art !== "laden" || !Number.isFinite(zeuge) || !(zeuge > 0) || !(t0 < zeuge - 1000)) return null;
    return `ANKUNFT VOR IHRER WELT: das Laden misst ab ${Math.round(t0 / 1000)} s der Seite, die Welt kam am Ort erst bei ${Math.round(zeuge / 1000)} s (Schwelle 1 s; Cerny 2019: die Ankunft misst ab ihrem Ereignis) — jede Sekunde dazwischen liest die Tür als Hänger (Täter: stamm/dirigent-takt.js ankunftUhr)`; // prettier-ignore
};
// der Selbsttest der Uhr (in der Seite, `lies`): der Fall der OMEN 9.12. — ein Wechsel am Ort bei 3 210 s der Seite; `uhr` nimmt die
// Mutante (das Laden ab der Navigation) → [Fehler]; der Nerv feuert am provozierten Bruch und schweigt am Gesetz
AnazhRealm._ankunftUhrSelbsttest = function (uhr = AnazhRealm.ankunftUhr) {
    const f = [];
    const T0 = 1796826000000;
    const kalt = uhr("laden", 5000, undefined, T0, T0 + 5000);
    if (kalt.t0 !== 0 || kalt.um !== T0)
        f.push(`das kalte Laden misst nicht ab der Navigation (${JSON.stringify(kalt)})`);
    const amOrt = uhr("laden", 3240e3, 3210e3, T0, T0 + 3240e3);
    if (amOrt.t0 !== 3210e3 || amOrt.um !== T0 + 3210e3) f.push(`das Laden nach dem Wechsel am Ort misst nicht ab dem Wechsel (${JSON.stringify(amOrt)})`); // prettier-ignore
    if ((3240e3 - amOrt.t0) / 1000 > 128)
        f.push(`der Wechsel am Ort liest sich als ${(3240e3 - amOrt.t0) / 1000} s (Frist der OMEN 128 s)`);
    const sprung = uhr("sprung", 900e3, 3210e3, T0, T0 + 900e3);
    if (sprung.t0 !== 900e3) f.push("ein Sprung misst nicht ab seinem Takt");
    if (!/ANKUNFT VOR IHRER WELT/.test(AnazhRealm.ankunftVorIhrerWelt("laden", 0, 3210e3) || "")) f.push("der Nerv schweigt am Laden ab der Navigation nach einem Wechsel am Ort"); // prettier-ignore
    if (AnazhRealm.ankunftVorIhrerWelt("laden", amOrt.t0, 3210e3)) f.push("der Nerv feuert am Gesetz");
    if (AnazhRealm.ankunftVorIhrerWelt("laden", 0, NaN)) f.push("der Nerv feuert am kalten Laden ohne Wechsel");
    if (AnazhRealm.ankunftVorIhrerWelt("sprung", 900e3, 3210e3)) f.push("der Nerv feuert an einem Sprung");
    return f;
};
// die Mutante der Uhr: das Laden ab der Navigation (der Stand bis A17) — der Selbsttest muss fallen
AnazhRealm._ankunftUhrMutante = (art, jetzt, weltAnfang, timeOrigin, epoche) =>
    art === "laden" ? { t0: 0, um: timeOrigin } : { t0: jetzt, um: epoche };
// die Mutante: der Tausch löst jedes offene Laden ab (der Stand vor platz4) — der Selbsttest muss fallen
AnazhRealm._ankunftArtMutante = (U, o) =>
    !U ? (o.weltbildDa ? "tausch" : "laden") : o.welt !== U.welt ? "welt" : o.sprung ? "sprung" : o.tausch !== U.tausch ? "tausch" : null; // prettier-ignore
// DER VERLAUF JE TERM (`_ankunftStufenTakt`): eine Probe je `schrittS` Sekunden, höchstens `n` (die erste bleibt, die zweite fällt)
AnazhRealm.ANKUNFT_VERLAUF = Object.freeze({ schrittS: 1, n: 120 });
// DER STILLE HALTER (ankunft2, A17; D9/Schlange): ein ZEUGE, kein Richter — ein Term, dessen Zahl und Halter sich `meldeS` Sekunden
// nicht regen, nennt der Nerv ANKUNFT STEHT STILL einmal beim Namen; seine Stufe bleibt offen, bis ihr Bild steht (DENKWEISE Satz 8:
// kein Nachzieher, keine Freigabe ohne Bild). Die Ursache der bekannten Fälle fiel an der Wurzel: die Back-Schlange der Karten ordnet
// je Bild der Schirm (`karteRang`, bis hier „einmal im Blick“ für immer — :4496 wald 151 s an EINER Karte der `_impostorBakeQueue`),
// der Term der Bauten fragt den Kegel des Culls (`_stadtAusserKegel` — OMEN :4851: bauten 17 902 s, alemannisch #244348 in 63 m).
// Band: Nielsen 1993 (Usability Engineering 5.5) — nach 10 s wandert die Aufmerksamkeit; der Deckel des ersten Weltbilds 60 s
AnazhRealm.HALTER_STILL = Object.freeze({ meldeS: 60 }); // meldeS = WELTBILD_DECKEL_MS
// das Zeichen eines Halters (rein): seine Zahl und sein Satz ohne Abstand und ohne Klammer — die Schlange hinter ihm und der Schritt
// des Spielers regen ihn nicht, nur ein anderes Ding oder eine andere Zahl
AnazhRealm.halterZeichen = (n, halter) =>
    `${n}|${String(halter || "")
        .replace(/\([^)]*\)/g, "")
        .replace(/in \d+ m/g, "")
        .trim()}`;
// das Urteil über einen Term (rein, O(1)): das Gedächtnis `H` je Term `k` { zeichen, ab, laut }, das Zeichen jetzt und die Sekunde
// der Ankunft `s` → null (er regt sich oder wartet) · "still!" (der erste Takt an `meldeS`, der Nerv spricht) · "still" (jeder weitere)
AnazhRealm.halterStill = function (H, k, zeichen, s, G = AnazhRealm.HALTER_STILL) {
    const h = H[k];
    if (!h || h.zeichen !== zeichen) return void (H[k] = { zeichen, ab: s, laut: false });
    if (s - h.ab < G.meldeS) return null;
    return h.laut ? "still" : ((h.laut = true), "still!");
};
// der Selbsttest (in der Seite, `lies`): der Fall der OMEN — EIN Ding hält still → der Nerv spricht nach 60 s genau einmal und hält ihn
// still bis zum Ende (keine Freigabe); ein Halter, der sich regt, bleibt still; die Schlange hinter ihm regt ihn nicht. `f` nimmt die
// Mutante (ein Nerv, der nie spricht) → [Fehler]
AnazhRealm._halterStillSelbsttest = function (f = AnazhRealm.halterStill) {
    const F = [];
    const H = {};
    const z = (n, q, d) => AnazhRealm.halterZeichen(n, `Bauten ${n} im Blick, zuerst alemannisch #244348 in ${d} m: ohne Bild (Schlange ${q})`); // prettier-ignore
    const urteil = [];
    for (let s = 0; s <= 17902; s += s < 120 ? 1 : 600)
        urteil.push([s, f(H, "bauten", z(1, 31 - (s % 7), 63 + (s % 3)), s)]);
    const erst = (u) => (urteil.find(([, x]) => x === u) || [])[0];
    if (erst("still!") !== 60) F.push(`der Nerv nennt den stillen Halter nicht am Deckel 60 s (${erst("still!")})`);
    if (urteil.filter(([, x]) => x === "still!").length !== 1)
        F.push("der Nerv meldet den stillen Halter nicht genau einmal");
    if (urteil[urteil.length - 1][1] !== "still") F.push("nach 17 902 s gilt der stille Halter nicht mehr als still");
    const R = {};
    let regt = 0;
    for (let s = 0; s <= 120; s++)
        if (f(R, "karten", AnazhRealm.halterZeichen(1 + (s % 5), "Karten im Blick"), s)) regt++;
    if (regt) F.push(`ein Halter, der sich je Sekunde regt, wird ${regt}-mal still gemeldet`);
    return F;
};
// die Mutante: ein Nerv, der nie spricht — der stille Halter hält ohne Ende und ohne Namen; der Selbsttest muss fallen
AnazhRealm._halterStillMutante = () => null;
// DAS OFFENE MELDET SICH (`_weltOffenAlter`): so lange (s) darf ein offenes Feld bei stehender Ankunft still stehen, dann nennt es
// sich einmal laut mit seinem Halter — das Fenster der Ruhe des Preises (60 s, `PREIS_RUHE_S`), das Soll des Markts ≤ 60 s
AnazhRealm.WELT_OFFEN_LAUT_S = 60;
// DIE NEURECHNUNGEN DER FRAGE (`_standFrageZaehlt`, `_standFrageBild`): das Fenster der Faltung (ms, das Mittel der Buch-Uhr
// `perfSense.teil` ist ebenfalls eine Sekunde) und je Frage die Namen der Glieder ihres Schlüssels — das erste, das wechselte, ist der Grund
AnazhRealm.STAND_FRAGE_MS = 1000;
AnazhRealm.STAND_FRAGE_GLIEDER = Object.freeze({
    auge: Object.freeze(["Auge", "Auge", "Stufen-Auge", "Stufen-Auge", "Welt-Regung", "Bau-Regung", "Karten-Regung", "Einträge", "Streu-Regionen"]), // prettier-ignore
});
// DIE LEUTE IM BLICK DER ANKUNFT (`_ankunftStufenTakt`, `blick.s`): ab so vielen Gesehenen stehen sie (das Soll des Markts Daetert
// ≤ 60 s; Leiter mensch.menge.bild S2)
AnazhRealm.ANKUNFT_LEUTE_BLICK = 50;
// Fällt der Spieler trotzdem durch (jede Ursache: Remesh-Timing, Teleport, …),
// fängt ihn dieser Boden: unter dem Voxel-Boden (base−floorDrop ≈ −90 m) → zurück
// an die Oberfläche. Bis V17.28 hatten NUR Kreaturen so eine Rettung (y < −50).
AnazhRealm.PLAYER_VOID_Y = -120;

// Determinismus-Bogen P4 (Stufe 1) — Sicherheits-Cap für die Replay-Aufnahme (Frames).
// 18000 ≈ 5 min bei 60 fps — genug für eine echte Spiel-Sequenz, gedeckelt gegen Runaway.
AnazhRealm.REPLAY_MAX_FRAMES = 18000;

// DIE SPUR (spielgang.K1, `_spurAnlegen`): die Ereignisse, die sie am Rand des Geräts nimmt, je Familie ihre Felder
// (taste: Taste · Code · Umschalter; zeiger: Lage · Weg · Knopf · Knöpfe · Umschalter; rad: Lage · Weg · Modus · Umschalter;
// feld: `+` Zeichen oder `=` Wert; die übrigen tragen nur ihr Ziel; fehlt ein Feld am Ende, ist es 0), je Ereignis seine Familie
// (eingefroren wie die Tafel) und der Druck, ab dem ein Knopf des Gamepads gedrückt ist.
AnazhRealm.SPUR = (() => {
    const arten = {
        taste: ["keydown", "keyup"],
        zeiger: ["mousedown", "mouseup", "click", "mousemove"],
        rad: ["wheel"],
        feld: ["input"],
        rest: ["focusin", "pointerlockchange", "blur"],
    };
    const familie = Object.freeze(Object.fromEntries(Object.entries(arten).flatMap(([f, l]) => l.map((a) => [a, f]))));
    return Object.freeze({ art: "anazh-spur", fassung: 1, arten: Object.freeze(arten), familie, padDruck: 0.5 });
})();
// Ein Wort der Zeile trägt kein Leerzeichen: `%` und ` ` gehen als URI-Zeichen.
AnazhRealm._spurKodiere = (s) => String(s).replace(/%/g, "%25").replace(/ /g, "%20");
