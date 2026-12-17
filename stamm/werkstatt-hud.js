class AnazhRealm_werkstatt_hud {
    // ===== ATLAS · Werkstatt/hud — Drawer · Omnibox · Statusleiste · Regler-Räume · Konsole =====
    // ### Ring 1 – Grok-Stimme ###
    grokInitDOM() {
        const grok = this.state.grok;
        grok.dialogueBox = document.getElementById("dialogue-box");
        try {
            const saved = localStorage.getItem("anazhRealmGrok");
            if (saved) grok.seenFirstSpawn = !!JSON.parse(saved).seenFirstSpawn;
        } catch {
            // Defektes Grok-State ignorieren; defaults gelten.
        }
        const toggle = document.getElementById("grok-voice-toggle");
        const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;
        if (toggle && speechSupported) {
            toggle.hidden = false;
            toggle.addEventListener("click", () => {
                grok.speechEnabled = !grok.speechEnabled;
                toggle.setAttribute("aria-pressed", grok.speechEnabled ? "true" : "false");
                toggle.textContent = grok.speechEnabled ? this._t("hud.stimme-an") : this._t("hud.stimme-aus");
            });
        }
    }

    grokSpeak(key) {
        const grok = this.state.grok;
        const now = performance.now() / 1000;
        if (now - grok.lastSpoke < grok.minGapSeconds) return false;
        const cfg = grok.triggers[key];
        if (cfg && now - cfg.lastFired < cfg.cooldown) return false;
        const pool = grok.pool[key];
        if (!pool || pool.length === 0) return false;
        const idx = grok.poolIndex[key] % pool.length;
        const text = pool[idx];
        // V9.95-e (Schöpfer-Browser-Audit-Folge): Defensive — wenn `text`
        // undefined ist (pool hat sparse-Array-Holes oder corrupted state),
        // den Sprech-Slot überspringen statt „Grok: undefined" zu loggen.
        // eine Zeile der Tafel (`[schlüssel]`, die Sätze des Begleiters: die Sprache des Spielers, spielgang.K5) oder ein freier Satz
        // (dslSay, die KI: Daten, wie er kam)
        const zeile = Array.isArray(text) && typeof text[0] === "string";
        if (!zeile && (typeof text !== "string" || text.length === 0)) return false;
        grok.poolIndex[key] = (idx + 1) % pool.length;
        grok.lastSpoke = now;
        if (cfg) cfg.lastFired = now;
        this.grokRender(text);
        // Welle 6.X.4 F1 V8.13 — Begleiter-Name durchziehen statt hardcoded.
        this.log(`${grok.companionName || "Grok"}: ${zeile ? AnazhRealm._tIn("de", text[0], text[1]) : text}`, "INFO");
        return true;
    }

    grokRender(text) {
        const grok = this.state.grok;
        // eine Zeile der Tafel `[schlüssel, werte]` trägt ihren Schlüssel in den Knoten (`_tSetze`): ein Wechsel der Sprache füllt
        // die Box neu (spielgang.K5#1: die Begrüßung blieb deutsch); ein freier Satz (die KI) löst den Schlüssel
        const zeile = Array.isArray(text) ? text : null;
        if (zeile) text = this._t(zeile[0], zeile[1]);
        // Ein leerer/fehlender Satz blankt den Dialog NIE: grokRender ist der EINE Sprech-Engpass, und
        // der Fade entfernt nur die visible-Klasse, nie den Text — ein geblankter Dialog bliebe leer.
        if (typeof text !== "string" || text === "") return;
        const box = grok.dialogueBox || document.getElementById("dialogue-box");
        if (box) {
            if (zeile) this._tSetze(box, zeile[0], zeile[1]);
            else {
                box.removeAttribute("data-t");
                box.textContent = text;
            }
            box.classList.add("visible");
            if (grok.fadeTimeout) clearTimeout(grok.fadeTimeout);
            grok.fadeTimeout = setTimeout(() => box.classList.remove("visible"), 8000);
        }
        if (grok.speechEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
            try {
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = AnazhRealm._spracheKi() === "en" ? "en-US" : "de-DE"; // die Sprache des Spielers
                utterance.rate = 1.0;
                utterance.pitch = 1.0;
                // Welle 6.X.4 D2 V8.15 — Stimme-Volume aus state.symphony.voiceVolume.
                // Default 1.0, Schieber in Einstellungen mutiert live.
                const voiceVol =
                    typeof this.state.symphony.voiceVolume === "number" ? this.state.symphony.voiceVolume : 1.0;
                utterance.volume = Math.max(0, Math.min(1, voiceVol));
                // W11 Phase 4 — die gewählte Begleiter-Stimme, falls vorhanden
                // (getVoices() lädt async; fehlt sie noch, greift der Default).
                const wantVoice = grok.companionVoice || "";
                if (wantVoice) {
                    const match = window.speechSynthesis.getVoices().find((v) => v.name === wantVoice);
                    if (match) utterance.voice = match;
                }
                window.speechSynthesis.speak(utterance);
                this._musikDuck("gespraech", text.length); // die Musik tritt unter die Stimme (klang:MUSIK.duck)
            } catch {
                // Speech-API kann auf manchen Plattformen werfen; stumm fallback.
            }
        }
        // W11 Phase 4 (Voice-Sync) — wenn der Begleiter spricht, den Text an
        // alle Mitspieler senden; sie spielen ihn via SpeechSynthesis ab.
        // grokRender ist der EINE Sprech-Engpass (Trigger/Journal/LLM/dsl).
        if (this.state.p2p && this.state.p2p.enabled) this._p2pBroadcastCompanionSay(text);
    }

    grokMarkFirstSpawn() {
        const grok = this.state.grok;
        if (grok.seenFirstSpawn) return;
        grok.seenFirstSpawn = true;
        try {
            localStorage.setItem("anazhRealmGrok", JSON.stringify({ seenFirstSpawn: true }));
        } catch {
            // localStorage voll/blockiert – Grok wird beim nächsten Reload nochmal grüßen, kein Drama.
        }
        // Erst-Spawn-Satz mit eigenem Mini-Delay, damit der Spieler die Welt sieht bevor Grok spricht.
        setTimeout(() => this.grokSpeak("firstSpawn"), 1500);
    }

    grokTick(currentTime) {
        // Der proaktive Begleiter-Chatter wartet auf die Bühne (sonst plappert Grok, während der Boden
        // streamt). Der Erst-Spawn-Gruß (grokMarkFirstSpawn) bleibt unberührt; danach re-armen die Timer
        // sauber. Headless steht die Bühne sofort.
        if (!this._buehneSteht()) return;
        // die Stimme des Felds: eine wartende Tat der Welt spricht, sobald ihre Pause um ist (`_feldStimmeTakt`, affekt K4)
        this._feldStimmeTakt();
        const grok = this.state.grok;
        const T = this.state.verbTafel;
        const moving = T.vor !== 0 || T.quer !== 0 || T.sprung;
        if (moving) {
            grok.idleSince = null;
        } else if (grok.idleSince === null) {
            grok.idleSince = currentTime;
        } else if (currentTime - grok.idleSince > 45) {
            this.grokSpeak("idle");
            grok.idleSince = currentTime; // einmal pro Idle-Phase, dann re-armen
        }

        // Sprung-Burst: steigende Flanke von isJumping erkennen, letzte 8 s zählen.
        if (this.state.isJumping && !grok.prevIsJumping) {
            grok.recentJumps.push(currentTime);
        }
        grok.prevIsJumping = this.state.isJumping;
        const cutoff = currentTime - 8;
        while (grok.recentJumps.length > 0 && grok.recentJumps[0] < cutoff) grok.recentJumps.shift();
        if (grok.recentJumps.length >= 4) {
            if (this.grokSpeak("jumpBurst")) grok.recentJumps.length = 0;
        }

        // Regen-Dauer beobachten (D5a: die wet-Frage — rainy UND stormy nässen).
        if (this._weatherIsWet() && !this._weatherIsWet(grok.prevWeather)) {
            grok.rainStartedAt = currentTime;
        } else if (!this._weatherIsWet()) {
            grok.rainStartedAt = null;
        }
        grok.prevWeather = this.state.weather;
        if (grok.rainStartedAt !== null && currentTime - grok.rainStartedAt > 60) {
            if (this.grokSpeak("rainLong")) grok.rainStartedAt = currentTime; // re-arm bis cooldown durch ist
        }

        // journalEvent: ist das Journal seit dem letzten Tick gewachsen, kommentiert Grok den jüngsten
        // Eintrag — grokSpeakFromJournal versucht zuerst das LLM, sonst/bei Fehler den Pool-Satz.
        const journalSize = (this.state.worldJournal && this.state.worldJournal.entries.length) || 0;
        if (grok.lastJournalSize === 0) {
            grok.lastJournalSize = journalSize;
        } else if (journalSize > grok.lastJournalSize) {
            const newest = this.state.worldJournal.entries[journalSize - 1];
            // Genesis-Eintrag selbst nicht extra kommentieren (firstSpawn
            // ist schon der Genesis-Anker).
            if (newest && newest.type !== "genesis") {
                this.grokSpeakFromJournal(newest);
            }
            grok.lastJournalSize = journalSize;
        }

        // Welle 3 E — emotionShift. Wenn eine Achse seit dem letzten Snapshot
        // um ≥ 0.4 gestiegen ist, kommentiert Grok kurz. Snapshot wird alle
        // ~10 s aktualisiert, damit langsame Drift den Trigger nicht zündet.
        const e = this.state.player && this.state.player.emotions;
        if (e) {
            if (!grok.emotionsSnapshot) grok.emotionsSnapshot = { ...e, takenAt: currentTime };
            if (currentTime - grok.emotionsSnapshot.takenAt >= 10) {
                for (const axis of Object.keys(e)) {
                    const prev = grok.emotionsSnapshot[axis] || 0;
                    const now = e[axis] || 0;
                    if (now - prev >= 0.4) {
                        this.grokSpeak("emotionShift");
                        break;
                    }
                }
                grok.emotionsSnapshot = { ...e, takenAt: currentTime };
            }
        }
        // W4 (V17.48) — die KI KOMMENTIERT nicht nur (emotionShift oben), sie TENDET: bei
        // anhaltend trüber Stimmung eine tröstende Geste (Ko-Regulation, Pfeiler 1/Symbiose).
        this._aiTendPlayer();
    }

    // ### Status-Panel (UI V1) ###
    // DOM einmal anlegen, Werte alle 0.4 s aktualisieren; Refs gecacht (kein Lookup im Tick).
    // Alle Chat-Befehle gruppiert — Quelle des Hilfe-Drawers; die DSL-Patterns liefern den ersten Block.
    get chatCommandHelp() {
        if (this._chatCommandHelpCache) return this._chatCommandHelpCache;
        const dslExamples = this.chatDslPatterns.map((p) => p.example);
        this._chatCommandHelpCache = [
            { title: "hilfe.gruppe.dsl", commands: dslExamples },
            {
                title: "hilfe.gruppe.trigger",
                commands: ["Spawne neue Welt", "Boden nicht sichtbar"],
            },
            {
                title: "hilfe.gruppe.faehigkeiten",
                commands: [
                    "Lerne Fähigkeit farbwechsel Ändere Farbe von Kreaturen zu blau",
                    "Führe Fähigkeit aus farbwechsel",
                ],
            },
            {
                title: "hilfe.gruppe.sinne",
                commands: ["Aktiviere Anazh-Symphonie"],
            },
            {
                title: "hilfe.gruppe.seele",
                commands: ["Werde Mensch", "Werde Wolf", "Werde Hirsch"],
            },
            {
                title: "hilfe.gruppe.bauwerke",
                commands: [
                    "Baue Dorf hier",
                    "Baue Tempel hier",
                    "Baue Wasserfall hier",
                    "Baue Fraktal Tempel",
                    "Baue Fraktal Dorf",
                    "Baue Fraktal Wasserfall",
                ],
            },
            {
                title: "hilfe.gruppe.system",
                commands: [
                    "Speichere Zustand",
                    "Lade Zustand",
                    "Lade Datei",
                    "Aktiviere Version 7.67",
                    "Aktiviere Debug-Logs",
                    "Deaktiviere Debug-Logs",
                ],
            },
            {
                title: "hilfe.gruppe.heilung",
                commands: ["Behebe Physik-Tunneling", "Optimiere Physik"],
            },
        ];
        return this._chatCommandHelpCache;
    }

    // Die EINE `data-cmd → processChatCommand`-Klick-Delegation für alle Befehls-Container.
    // `closeDrawers`: der help-list-Pfad schließt nach dem Befehl die Drawer.
    _wireCmdDelegation(elementId, closeDrawers) {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.addEventListener("click", (event) => {
            const target = event.target;
            if (!(target instanceof HTMLElement)) return;
            const cmd = target.getAttribute("data-cmd");
            if (!cmd) return;
            this.processChatCommand(cmd);
            if (closeDrawers) this.closeAllDrawers();
        });
    }

    // DER EINE EMOTIONS-RENDERER (6-Achsen-Reihen name·bar·value) für Ich UND Hof-Karte:
    // {live:true} liefert refs für den updateStatusPanel-Tick (Werte starten leer), sonst statisch aus
    // dem Wesen-Vektor. Labels + Wirkung aus EMOTION_LABEL/EMOTION_WIRKT. Gibt {rows, refs}.
    _buildEmotionRows(emotions, opts = {}) {
        const rows = [];
        const refs = {};
        for (const axis of Object.keys(emotions || {})) {
            const row = document.createElement("div");
            row.className = `emotion ${axis}`;
            // Legende: deutscher Name + was die Emotion in der Welt bewirkt (Hover) —
            // löst das "welche Farbe = welche Emotion"-Rätsel. Die Balkenfarbe (CSS
            // .emotion.<axis>) zeigt die Farbe direkt neben dem Namen.
            // eine Achse der sechs liest ihre Zeilen der Tafel (`gefuehl.*`); eine fremde Achse aus einem alten Stand trägt
            // ihren rohen Namen (sie ist Inhalt des Stands, keine Zeile der Welt)
            // die Zeilen tragen ihren Schlüssel am Knoten (`_tSetze`): der Wechsel der Sprache liest sie neu
            const wort = AnazhRealm.EMOTION_LABEL[axis] ? [AnazhRealm.EMOTION_LABEL[axis]] : axis;
            const wirkt = AnazhRealm.EMOTION_WIRKT[axis] ? [AnazhRealm.EMOTION_WIRKT[axis]] : "";
            this._tSetze(row, "hud.gefuehl-titel", { wort, wirkt }, "title");
            const name = document.createElement("span");
            name.className = "name";
            if (Array.isArray(wort)) this._tSetze(name, wort[0]);
            else name.textContent = wort;
            const bar = document.createElement("span");
            bar.className = "bar";
            const fill = document.createElement("div");
            bar.appendChild(fill);
            const value = document.createElement("span");
            value.className = "value";
            const v = Math.max(0, Math.min(1, Number(emotions[axis]) || 0));
            fill.style.width = opts.live ? "0%" : `${Math.round(v * 100)}%`;
            value.textContent = opts.live ? "0.00" : v.toFixed(2);
            row.appendChild(name);
            row.appendChild(bar);
            row.appendChild(value);
            rows.push(row);
            refs[axis] = { fill, value };
        }
        return { rows, refs };
    }

    initStatusPanel() {
        // UI V2: kein zentrales #status-panel mehr — Sektionen leben in den
        // sechs Drawer (Welt, Kreaturen, Spieler, Fähigkeiten, Einstellungen,
        // Hilfe). Wir greifen direkt auf die einzelnen IDs zu.
        const emotions = document.getElementById("status-emotions");
        if (!emotions) return;
        emotions.innerHTML = "";
        // W-B — der EINE Renderer baut die Reihen; das Ich tickt sie live.
        const built = this._buildEmotionRows(this.state.player.emotions, { live: true });
        for (const row of built.rows) emotions.appendChild(row);
        const emotionRefs = built.refs;
        this._statusRefs = {
            weather: document.getElementById("status-weather"),
            slug: document.getElementById("status-slug"),
            position: document.getElementById("status-position"),
            fps: document.getElementById("status-fps"),
            leben: document.getElementById("status-leben"),
            soul: document.getElementById("status-soul"),
            architectures: document.getElementById("status-architectures"),
            // Welle 6.G3 — Status-Bar zeigt die aktuelle Tageszeit
            time: document.getElementById("status-time"),
            emotions: emotionRefs,
            abilities: document.getElementById("status-abilities"),
            abilitiesSignature: "",
            // V17.37 D-2 — die Gesetze-Sektion (Welt-Regeln) in der Fähigkeiten-UI
            worldrules: document.getElementById("status-worldrules"),
            worldrulesSignature: "",
            lastTick: -Infinity,
        };
        // FP-sichtbares Emotion-Feedback (UI-Putz): die Ref für das WORT — W-C(g)/R-009:
        // das Wort lebt IN der Statusbar (#status-emotion). Der Bildschirmrand-Ring fiel
        // (V18.364, Schöpfer „doppelt + wirkt nicht real — die Emotion steht schon als Wort").
        this._emotionLabel = document.getElementById("status-emotion");

        // GEMERKTER FADEN #8 (V18.149) — die Statusbar auf ESSENZ: die
        // Werkstatt-Zahlen (status-dev) ruhen hinter dem ···-Toggle; die
        // Wahl überlebt den Reload (anazh.ui.statusDev, global wie jede
        // UI-Präferenz — nie im Welt-Snapshot). Alle Schreiber schreiben
        // weiter (display:none liest niemandem die textContent weg — P17,
        // die bestehenden Status-Invarianten bleiben wahr).
        const statusbar = document.getElementById("statusbar");
        const devToggle = document.getElementById("status-dev-toggle");
        if (statusbar && devToggle) {
            let devOn = false;
            try {
                devOn = localStorage.getItem("anazh.ui.statusDev") === "1";
            } catch {
                /* Privacy-Modus — Default bleibt Essenz */
            }
            statusbar.classList.toggle("dev-hidden", !devOn);
            devToggle.addEventListener("click", () => {
                const hidden = statusbar.classList.toggle("dev-hidden");
                try {
                    localStorage.setItem("anazh.ui.statusDev", hidden ? "0" : "1");
                } catch {
                    /* Quota — die Wahl gilt für diese Session */
                }
            });
        }

        // Abilities-Container: Event-Delegation — ▶ ausführen · ✕ eine Geste vergessen · „leeren" (V18.53).
        const abilitiesContainer = this._statusRefs.abilities;
        if (abilitiesContainer) {
            abilitiesContainer.addEventListener("click", (event) => {
                const target = event.target;
                if (!(target instanceof HTMLElement)) return;
                const run = target.getAttribute("data-run-ability");
                if (run && this.state.abilities[run]) {
                    this.state.abilities[run]();
                    return;
                }
                // V18.53 — eine störende Geste direkt vergessen (Schöpfer-Befund „kann ihn nicht stoppen").
                const forget = target.getAttribute("data-forget-ability");
                if (forget) {
                    const list = this.state.dsl.abilities;
                    const i = list.findIndex((a) => a.name === forget);
                    if (i >= 0) list.splice(i, 1);
                    delete this.state.abilities[forget];
                    this._statusRefs.abilitiesSignature = "";
                    this.renderAbilitiesList();
                    return;
                }
                // „leeren": alle EPHEMEREN Nexus-Gesten auf einmal verwerfen (Mensch-gelehrte bleiben).
                if (target.getAttribute("data-clear-abilities") != null) {
                    this.state.dsl.abilities = this.state.dsl.abilities.filter((a) => {
                        const keep = !(a.source === "nexus" || (a.source || "").startsWith("ability"));
                        if (!keep) delete this.state.abilities[a.name];
                        return keep;
                    });
                    this._statusRefs.abilitiesSignature = "";
                    this.renderAbilitiesList();
                    return;
                }
                // den Auf-/Zuklappen-Toggle (▸ alle N) der Gesten-Liste.
                if (target.getAttribute("data-toggle-abilities") != null) {
                    this.state.hofGestenExpanded = !this.state.hofGestenExpanded;
                    this._statusRefs.abilitiesSignature = "";
                    this.renderAbilitiesList();
                }
            });
        }
        // Gesetze-Steuerung (Event-Delegation): ✕ vergessen/verwerfen, ⏸/▶ pausieren/aktivieren,
        // ★/📌 Favorit/behalten (adoptiert eine ephemere Nexus-Regel → permanent). Eigene/adoptierte Regeln
        // immer löschbar; eine FREMDE (Nexus-)Regel verwerfen ist eine Schöpfer-Geste.
        const worldrulesContainer = this._statusRefs.worldrules;
        if (worldrulesContainer) {
            worldrulesContainer.addEventListener("click", (event) => {
                const target = event.target;
                if (!(target instanceof HTMLElement)) return;
                const rules = this.state.worldRules || [];
                const findRule = (attr) => {
                    const idStr = target.getAttribute(attr);
                    return idStr == null ? null : rules.find((x) => x.id === Number(idStr)) || null;
                };
                let changed = false;
                const forget = findRule("data-forget-rule");
                if (forget) {
                    // V18.53 — JEDE Regel direkt verwerfen, auch ein ephemeres Nexus-Experiment in JEDEM Modus
                    // (die Partitur gehört dem Schöpfer; ⏸ ist die sanfte Option, ✕ das Recht zu verwerfen).
                    this.state.worldRules = rules.filter((x) => x.id !== forget.id);
                    changed = true;
                } else {
                    const toggle = findRule("data-toggle-rule");
                    if (toggle) {
                        toggle.disabled = !toggle.disabled;
                        changed = true;
                    } else {
                        const pin = findRule("data-pin-rule");
                        if (pin) {
                            pin.pinned = !pin.pinned;
                            // Adoptieren: eine ephemere Regel wird beim Anpinnen permanent.
                            if (pin.pinned && pin.ttlSec != null) pin.ttlSec = null;
                            changed = true;
                        }
                    }
                }
                if (changed) {
                    this._statusRefs.worldrulesSignature = ""; // sofortiges Feedback (kein Warten auf den Tick)
                    this.renderWorldRulesList();
                }
            });
        }

        // Export-Button: lokaler Download des aktuellen Zustands ohne Chat-
        // Umweg, damit man den Status-Snapshot direkt teilen kann.
        const exportBtn = document.getElementById("action-export-state");
        if (exportBtn) {
            exportBtn.addEventListener("click", () => {
                this.triggerStateDownload(this.buildStateSnapshot());
            });
        }

        // Tuning-Slider: drei state.player-Werte live manipulierbar (Defaults aus dem State).
        // Diagnose-Werkzeug zum Ausprobieren, nicht für Persistenz.
        const wireTuningSlider = (id, valueId, apply) => {
            const slider = document.getElementById(id);
            const valueLabel = document.getElementById(valueId);
            if (!slider || !valueLabel) return;
            slider.addEventListener("input", () => {
                const v = parseFloat(slider.value);
                if (!Number.isFinite(v)) return;
                apply(v);
                valueLabel.textContent = slider.step.includes(".")
                    ? v.toFixed(slider.step.split(".")[1].length)
                    : String(v);
            });
        };
        const p = this.state.player;
        const thresholdSlider = document.getElementById("tune-threshold");
        if (thresholdSlider) thresholdSlider.value = String(p.emotionThreshold);
        const decaySlider = document.getElementById("tune-decay");
        if (decaySlider) decaySlider.value = String(p.emotionDecayPerSec);
        const cooldownSlider = document.getElementById("tune-cooldown");
        if (cooldownSlider) cooldownSlider.value = String(p.emotionApplyCooldown);
        const thresholdValue = document.getElementById("tune-threshold-v");
        if (thresholdValue) thresholdValue.textContent = p.emotionThreshold.toFixed(2);
        const decayValue = document.getElementById("tune-decay-v");
        if (decayValue) decayValue.textContent = p.emotionDecayPerSec.toFixed(3);
        const cooldownValue = document.getElementById("tune-cooldown-v");
        if (cooldownValue) cooldownValue.textContent = String(p.emotionApplyCooldown);

        wireTuningSlider("tune-threshold", "tune-threshold-v", (v) => {
            p.emotionThreshold = v;
        });
        wireTuningSlider("tune-decay", "tune-decay-v", (v) => {
            p.emotionDecayPerSec = v;
        });
        wireTuningSlider("tune-cooldown", "tune-cooldown-v", (v) => {
            p.emotionApplyCooldown = v;
            this._gemuetGesetze();
        });

        // Quick-Action-, Kreatur- und Bauwerk-Buttons teilen den
        // data-cmd → processChatCommand-Delegate (V9.44-e: eine Quelle). (V18.35: quick-actions
        // entfiel — die Welt-Aktionen waren Duplikate der durchsuchbaren Befehle.)
        this._wireCmdDelegation("creature-actions");
        this._wireCmdDelegation("architecture-actions");

        // DIE EINE Selbst-Suche treibt das ganze Ich: tippen → das Rezeptbuch filtert UND die Habe dimmt
        // Nicht-Treffer; Treffer bleiben klickbar. _applyIchFilter ist die EINE Quelle, nach jedem Render
        // re-applied. Die Befehlsliste trägt die Omnibox (`c:`).
        const ichSearch = document.getElementById("ich-search");
        if (ichSearch) {
            ichSearch.addEventListener("input", () => this._applyIchFilter());
        }
        // V18.36/37 — die Werkstatt-Baupläne als Such-Dropdown (Spielersicht: ~5% wählen,
        // ~90% im Viewer): der Such-Balken ist dünn, die Liste klappt nur bei Fokus/Tippen auf.
        const workshopSearch = document.getElementById("workshop-search");
        if (workshopSearch) {
            const picker = workshopSearch.closest(".workshop-picker");
            const open = () => picker && picker.classList.add("open");
            workshopSearch.addEventListener("focus", open);
            workshopSearch.addEventListener("input", () => {
                open();
                this._applyWorkshopFilter();
            });
            workshopSearch.addEventListener("keydown", (e) => {
                if (e.key === "Escape") {
                    this._workshopClosePicker();
                    workshopSearch.blur();
                }
            });
            document.addEventListener("mousedown", (e) => {
                if (picker && !picker.contains(e.target)) picker.classList.remove("open");
            });
        }
    }

    // V18.37 — schliesst das Bauplan-Dropdown + leert die Suche (nach der Wahl).
    _workshopClosePicker() {
        if (typeof document === "undefined") return;
        const picker = document.querySelector(".workshop-picker");
        if (picker) picker.classList.remove("open");
        const search = document.getElementById("workshop-search");
        if (search && search.value) {
            search.value = "";
            this._applyWorkshopFilter();
        }
    }

    // DIE KONSOLE (werk 12, Schöpfer 5.12.: „die konsole/chat/logbuch ist voll mit altlasten und funktioniert kaum, verdeckt die
    // ganze zeit“): in Ruhe kein Kasten — die Zeilen der Welt stehen kurz im Feed (`_feedZeile`) und verblassen; offen ist sie nur,
    // solange der Spieler spricht (`_chatOeffnen` setzt `.offen`, `_chatSchliessen` und der Fokus, der die Konsole verlässt, nehmen
    // es). Gefallen: der Klapp-Knopf mit der gemerkten Wahl `anazhRealmConsole` („open“ hielt die leere Kiste über jeder Welt offen),
    // der Größen-Griff `anazh.resize.console`, das Diagnose-Log #log mit seinen zwei Schaltern (`anazh.logbookVisible`).
    initConsoleDOM() {
        if (typeof document === "undefined") return;
        const panel = document.getElementById("console");
        if (!panel || this._konsoleVerdrahtet) return;
        this._konsoleVerdrahtet = true;
        // die Reste der gefallenen Wahl räumen (ein Profil trug „open“ und eine gezogene Höhe)
        try {
            for (const k of ["anazhRealmConsole", "anazh.resize.console", "anazh.logbookVisible"])
                localStorage.removeItem(k);
        } catch {
            /* Privacy-Modus — nichts gemerkt */
        }
        panel.addEventListener("focusout", (e) => {
            if (!panel.contains(e.relatedTarget)) panel.classList.remove("offen");
        });
        this._installChatFeed();
        this._ruheWache();
    }

    // DER FEED: ein MutationObserver auf #chat-output spiegelt JEDE neue Zeile (aller Schreiber, `_chatEcho`) in #chat-feed; die
    // Taten der Welt legt das Logbuch selbst hinein (`_logbuchTat`)
    _installChatFeed() {
        if (typeof document === "undefined" || typeof window === "undefined" || !window.MutationObserver) return;
        if (this._chatFeedWired) return;
        const out = document.getElementById("chat-output");
        if (!out || !document.getElementById("chat-feed")) return;
        this._chatFeedWired = true;
        const obs = new window.MutationObserver((muts) => {
            for (const m of muts) for (const node of m.addedNodes) if (node && node.nodeType === 1) this._feedZeile(node.cloneNode(true)); // prettier-ignore
        });
        obs.observe(out, { childList: true });
        // der Verlauf hält die letzten 100 Zeilen (Minecraft: 100 Nachrichten)
        const kappe = new window.MutationObserver(() => {
            while (out.children.length > AnazhRealm.KONSOLE.verlauf) out.firstChild.remove();
        });
        kappe.observe(out, { childList: true });
    }

    // EINE Zeile im Feed: sie steht `KONSOLE.zeileMs` (10 s, Minecraft Java), die letzten 0,7 s verblasst sie; höchstens
    // `KONSOLE.feed` Zeilen zugleich. → die Zeile
    _feedZeile(el) {
        const feed = typeof document !== "undefined" && document.getElementById("chat-feed");
        if (!feed) return null;
        const K = AnazhRealm.KONSOLE;
        el.classList.add("chat-feed-line");
        el.classList.remove("chat-feed-out");
        if (el._feedTimers) el._feedTimers.forEach(clearTimeout);
        if (el.parentNode !== feed) feed.appendChild(el);
        el._feedTimers = [
            setTimeout(() => el.classList.add("chat-feed-out"), K.zeileMs - 700),
            setTimeout(() => el.remove(), K.zeileMs),
        ];
        while (feed.children.length > K.feed) {
            const alt = feed.firstChild;
            if (alt._feedTimers) alt._feedTimers.forEach(clearTimeout);
            alt.remove();
        }
        return el;
    }

    // DAS LOGBUCH (werk 12, Schöpfer 5.12.: „der nexus … evt. zu proaktiv und ungesehen dinge verändert“): JEDE Tat, die die Welt
    // ändert, geht durch die EINE Engstelle `_tatWerten` (stamm/feld-sprache.js — Nexus, seine Gesetze, die Stimmung, die Wesen, die
    // KI, der Spieler, und die Selbst-Heilung des Nexus `_handTat(…, "nexus")`) — dort ruft sie hierher, und hier wird sie EINE Zeile:
    // wann (die Uhr der Welt) · wer · was · wo (x, z) · Gesetz oder Programm. Die Zeile steht im Logbuch der offenen Konsole (die
    // letzten `KONSOLE.verlauf`); eine Tat der WELT (`_himmelSchreiber` „welt“: Nexus, Gesetz, Stimmung, Wesen) steht dazu im Feed —
    // dieselbe Quelle (Gesetz oder Programm) frischt dort ihre Zeile auf (×n) statt zu stapeln und meldet sich höchstens alle
    // `KONSOLE.quelleMs` neu (ein Gesetz, das alle 4,7 s Leben sät, füllte sonst den Schirm).
    _logbuchTat(e) {
        if (typeof document === "undefined" || !e) return;
        const buch = document.getElementById("logbuch");
        if (!buch) return;
        const K = AnazhRealm.KONSOLE;
        const welt = this._himmelSchreiber(e.wer, "wetter") === "welt";
        const zeile = this._logbuchZeile(e);
        // dieselbe Zeile zweimal (ohne die Uhr: ein Gesetz feuert im Takt) frischt die letzte auf (×n), nie eine zweite Zeile
        const kern = JSON.stringify([zeile[1].wer, zeile[1].was, zeile[1].wo, zeile[1].gesetz]);
        let el = buch.lastElementChild;
        if (el && el._logKern === kern) {
            el._logN++;
            this._tSetze(el, "logbuch.mal", { zeile, n: String(el._logN) });
        } else {
            el = document.createElement("div");
            el._logKern = kern;
            el._logN = 1;
            el.className = "logbuch-zeile" + (welt ? " nexus" : "");
            this._tSetze(el, zeile[0], zeile[1]);
            buch.appendChild(el);
            while (buch.children.length > K.verlauf) buch.firstChild.remove();
            buch.scrollTop = buch.scrollHeight;
        }
        if (!welt) return;
        const quelle = e.regel != null ? `regel:${e.regel}` : `programm:${e.programm}`;
        const Q = this._logbuchQuellen || (this._logbuchQuellen = new Map());
        const jetzt = performance.now();
        const q = Q.get(quelle);
        if (q && q.el.isConnected) {
            q.n++;
            this._tSetze(q.el, "logbuch.mal", { zeile, n: String(q.n) });
            this._feedZeile(q.el);
            return;
        }
        if (q && jetzt - q.um < K.quelleMs) return void q.n++;
        const f = el.cloneNode(true);
        this._tSetze(f, zeile[0], zeile[1]);
        Q.set(quelle, { el: f, n: 1, um: jetzt });
        this._feedZeile(f);
    }

    // die Zeile einer Tat als Zeile der Tafel `[schlüssel, werte]` (spielgang.K5: die Sprache von jetzt), jede Angabe aus ihrem Eintrag
    _logbuchZeile(e) {
        const wer = e.wer === "human" ? ["logbuch.du"] : this._tatSchreiber(e.wer).nom;
        const was = e.wunsch
            ? ["feldstimme.wunsch", { wetter: this._wetterZeile(e.args[0]) }]
            : this.describeProgram([e.op, ...(e.args || [])], e.x != null); // den Ort sagt `wo`
        const wo = e.x != null ? ["logbuch.ort", { x: String(Math.round(e.x)), z: String(Math.round(e.z)) }] : ["feldstimme.ueberall"]; // prettier-ignore
        // jede Tat nennt ihren Grund in der Sprache des Spiels (nexus 3) — der Ausgleich die Lesung, auf die er antwortet, ein
        // Gesetz seine Bedingung —, nie die Nummer eines Gesetzes oder den Namen eines Programms
        const g = e.ausgleich
            ? [AnazhRealm.AUSGLEICH_SATZ[e.ausgleich.lage], e.ausgleich]
            : e.bedingung
              ? ["feldstimme.weil", { bedingung: this._describeDslCondition(e.bedingung) }]
              : null;
        const gesetz = g ? ["logbuch.und", { g }] : "";
        // die Uhr der Welt ohne ihr Tageszeit-Zeichen (`_timeOfDayLabel` „☀️ 12:00“ → „12:00“): die Zeile ist Schrift, kein Bild
        const uhr = typeof this._timeOfDayLabel === "function" ? this._timeOfDayLabel(this.state.timeOfDay).replace(/^\D+/, "") : ""; // prettier-ignore
        return ["logbuch.zeile", { uhr, wer, was, wo, gesetz }];
    }

    // DIE RUHE DER OBERFLÄCHE (werk 12): 3 s ohne Zeiger, Taste oder Rad (Band Video.js: die Steuerung weicht nach 2 s; YouTube und
    // Vimeo nach der letzten Mausbewegung) trägt der Körper `ruht` — die Menü-Leiste weicht (index.html `body.ruht #topbar`), jede
    // Regung holt sie. Nie, solange ein Feld den Fokus hält oder eine Schublade offen ist (Video.js: der Fokus hält die Steuerung).
    _ruheWache() {
        if (typeof window === "undefined" || typeof document === "undefined" || this._ruhe) return;
        const R = (this._ruhe = { t: null, um: 0 });
        const ms = AnazhRealm.KONSOLE.ruheMs;
        const ruhe = () => {
            R.t = null;
            const f = document.activeElement;
            if ((f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)) || this._uiSchubladeOffen()) return void (R.t = setTimeout(ruhe, ms)); // prettier-ignore
            document.body.classList.add("ruht");
        };
        const regt = () => {
            const jetzt = performance.now();
            if (document.body.classList.contains("ruht")) document.body.classList.remove("ruht");
            else if (R.t && jetzt - R.um < 250) return; // ein Zeiger in Fahrt stellt die Frist höchstens viermal je Sekunde
            R.um = jetzt;
            if (R.t) clearTimeout(R.t);
            R.t = setTimeout(ruhe, ms);
        };
        for (const art of ["pointermove", "pointerdown", "keydown", "wheel"]) window.addEventListener(art, regt, { passive: true, capture: true }); // prettier-ignore
        regt();
    }

    // Die Taste einer Schublade (K/P/B/I, `_verbTaste`): ist sie offen, schließt sie, sonst zeigt sie sich — über den EINEN
    // Schalter (`_menueZeigen`) mit ihren Scheiben (`_menueScheiben`), wie ihr Reiter.
    toggleDrawer(name) {
        if (typeof document === "undefined") return;
        const drawer = document.querySelector(`.drawer[data-drawer="${name}"]`);
        if (!drawer) return;
        if (!drawer.hidden) this.closeAllDrawers();
        else this._menueZeigen(name, this._menueScheiben(name));
    }

    // DAS MENÜ ZEIGT SICH IN EINEM BILD (spielgang.K3) — der EINE Schalter jeder Tafel: das Ich (`ziel` "ich": Tab, sein Reiter
    // „spieler") und jede Schublade (ihr Name: ihre Taste, ihr Reiter); null verbirgt jede (Esc, das Zurück, der Schließ-Knopf).
    // Offen ist höchstens EINE Tafel. Im Hörer läuft nur der Schalter — [hidden], die Reiter, der Zustand, der freie Zeiger, jede
    // Bühne ruht —; was die Tafel füllt (Habe, Spec-Sheet und Bühne des Ich, Liste und Vorschau der Werkstatt, Listen und Bühne
    // des Hofs, die Bibliothek), reicht ihr Öffner als `scheiben` (`_menueScheiben`, das Ich `_ichScheiben`) und kommt nach ihrem
    // ersten Bild, je Bild EINE Scheibe (`_menueNachbau`). Der Schalter selbst kennt keine Tafel: das Schließen (null, ohne
    // Scheiben) erreicht nichts, was eine Tafel füllt — ein Schalter mit dem Tisch aller Tafeln verband jedes Schließen (Fertigen,
    // Esc) und das Ich mit der Bibliothek und darüber der Welt (gate:v1-pfad W7, z224: ein Zeit-Kreis aus 430 Gliedern um
    // `_foundryAwaitBook`). Vorher öffnete jeder der vier Öffner (Taste, Reiter, Tab, Esc) mit eigenem Bau im Hörer: headless am
    // Null-Renderer, Tab · Tab · I · Esc in fünf Runden, hielt das erste Tab den Hörer 99 ms (Rezeptbuch 29 ms, Bauplan-Massen
    // 29 ms, Spec-Sheet, Bühne), jedes weitere 6–7 ms, davon 4,5 ms ein erzwungenes Layout (das Rezeptbuch nach oben gerollt).
    _menueZeigen(ziel, scheiben = []) {
        if (typeof document === "undefined") return;
        const st = this.state;
        const ich = document.getElementById("inventory-overlay");
        const ichAuf = ziel === "ich";
        if (ich && !ichAuf && !ich.hidden) {
            // das Rezeptbuch öffnet oben, wo das Griffbereite steht (bauen.K1): gerollt beim Verbergen, solange sein Layout steht
            const rezepte = document.getElementById("inventory-recipes");
            if (rezepte) rezepte.scrollTop = 0;
            this._uiVerbergen(ich); // [hidden] ohne laufende Animation im gefrorenen Baum
            st.inventorySelected = null;
        } else if (ich && ichAuf) ich.hidden = false;
        st.inventoryOpen = !!ich && ichAuf;
        document.body.classList.toggle("inventory-open", st.inventoryOpen);
        const reiter = ichAuf ? "spieler" : ziel;
        for (const tab of document.querySelectorAll("#topbar .tab")) {
            const an = tab.getAttribute("data-tab") === reiter;
            tab.classList.toggle("active", an);
            tab.setAttribute("aria-selected", an ? "true" : "false");
        }
        for (const d of document.querySelectorAll(".drawer[data-drawer]"))
            d.hidden = d.getAttribute("data-drawer") !== ziel;
        st.uiActiveDrawer = !ziel || ichAuf ? null : ziel;
        // jede Bühne ruht im Schalter (ihr Takt hält an); die der gezeigten Tafel läuft nach deren erstem Bild an
        this._ichHandleOverlay(false);
        this._workshopHandleDrawerChange(null);
        this._hofHandleDrawerChange(null);
        this._feedHandleDrawerChange(null);
        if (ziel) this._uiZeigerFrei(); // die Tafel gehört der Maus (Welle L, V-D2)
        if (this._werkstatt) this._werkstattStand(); // die Reiter der Werkstatt folgen der Tafel (vorn zeichnet genau EINER)
        this._menueNachbau(scheiben);
    }

    // ═══ DIE STUDIOS SIND REITER DER WERKSTATT (Schöpfer 5.12.: „im system wie in einem browser mehrere tabs der studios öffnen …
    // die übersicht haben, die systeme innerhalb der masterwerkstatt“) ═══
    // Die Werkstatt trägt eine Leiste: „Werkbank“ (die Tafel, wie sie war) und je offenem Studio ein Reiter — Name · wessen Baum ·
    // Zug · letztes Urteil mit Sekunden Speichern → Blatt. Der Rahmen kommt aus dem EINEN Rahmen-Bauer (`_weltRahmen`, Vertrauen
    // „eigener Code“); ein Macher öffnet seinen Reiter über den Halter seines Baums (werkbank.cjs `studio`), der Spieler über „+“.
    // DAS GESETZ (Gebot 7, Kosten an Schirm + Änderung; Probe des Koordinators 15:27: Welt und Rahmen teilen EINEN Haupt-Faden,
    // Welt 21,2 → 15,2 Bilder/s, solange ein Studio sichtbar mitzeichnet, verdeckt kein Verlust):
    // (1) vorn zeichnet genau EINER — ein Studio vorn, ruht die Welt (`_werkstattRuhe`: ihre Bild-Schleife steht, wer dann tickt,
    //     tickt selbst; ein Wunsch, sie wieder anzuhängen, wartet bis zum Wechsel); die Welt vorn, zeichnet kein Studio.
    // (2) ein Studio im Hintergrund zeichnet nur auf einen Zug (`_werkstattZug`: sichtbar ohne Deckkraft, danach wieder aus).
    // (3) die Leiste IST die Übersicht, lebend (`_werkstattMelde`); `_werkstattListe` liest dieselbe Liste für die Werkbank.
    // (4) höchstens vier Rahmen leben; der älteste verdeckte gibt seinen frei, sein Reiter bleibt.
    // (5) DIE WERKSTATT GEHÖRT DER SEITE, NICHT DER WELT (werk 8; Meister-Welt 5.12. 17:23: drei Leisten, drei Stil-Blätter, drei
    //     Rahmen im Dokument, je Leiste EINE Kachel, übereinander am rechten Rand): als Feld am Wirt fiel `_werkstatt` an jeder Ankunft
    //     am Ort (`_weltAbschied`: was die Welt am Wirt anlegte, fällt), ihre Elemente blieben stehen, und der nächste Ruf baute eine
    //     zweite Werkstatt daneben. Sie trägt sich in die Grenze ein (`_wirtSammler`): EIN Zustand je Seite, über jede Ankunft und
    //     jeden Tausch. Jedes Element im Dokument hat genau EINEN Besitzer (`_werkstattEigen`), ein verstummter Halter nimmt seinen
    //     Reiter mit (`_werkstattPuls`).
    _werkstattTafel() {
        // `hoechstens`: so viele Rahmen leben zugleich (Gesetz 4; Wieder-Öffnen eines freigegebenen ≈ 1 s, Probe 15:27)
        const W = this._wirtSammler("_werkstatt", () => ({
            reiter: new Map(),
            vorn: "werkbank",
            ruhe: null,
            katalog: null,
            hoechstens: 4,
            griff: 0,
        }));
        // DIE FLÄCHE HÄNGT WIEDER EIN (huelle 6.12.: nach dem Neuladen der 4851 um 22:34 stand `#werkstatt-reiter` nicht mehr im Dokument,
        // `W.el` hielt sie lose — jeder neue Rahmen kam in die lose Bühne, Chrome lud ihn nie, jeder Halter stand ROT „der Rahmen steht
        // nicht im Baum“ / „trägt keinen Kontext“): wie Kacheln und Liste (`isConnected`) stellt ihr Besitzer sie zurück, samt Rahmen
        if (W.el && typeof document !== "undefined" && !W.el.isConnected) {
            document.body.appendChild(W.el);
            this.log(
                "Werkstatt: die Reiter-Fläche stand nicht mehr im Dokument — sie hängt wieder ein (samt Rahmen)",
                "WARN"
            );
        }
        if (W.el || typeof document === "undefined") return W;
        // das Stil-Blatt der Leiste und der Rahmen (Daten, heiß getauscht mit dem Buch: ein angenommenes Blatt, kein Block in index.html)
        W.blatt = new window.CSSStyleSheet();
        W.stil = this._werkstattStil();
        W.blatt.replaceSync(W.stil);
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, W.blatt];
        const el = document.createElement("div");
        el.id = "werkstatt-reiter";
        const leiste = document.createElement("nav");
        leiste.id = "werkstatt-leiste";
        leiste.setAttribute("role", "tablist");
        const buehne = document.createElement("div");
        buehne.id = "werkstatt-buehne";
        el.append(leiste, buehne);
        document.body.appendChild(el);
        Object.assign(W, { el, leiste, buehne });
        // was ein Studio der Werkstatt der Welt sagt: sein Werk reicht es über den EINEN Übergabe-Kanal, „exit“ führt zur Welt
        W.hoerer = (ev) => {
            const R = [...W.reiter.values()].find((x) => x.rahmen && ev.source === x.rahmen.contentWindow);
            const m = R && ev.data;
            if (!m || typeof m !== "object") return;
            if (m.type === "uebergabe") this._studioUebergabeEmpfang(m);
            else if (m.type === "exit") this.closeAllDrawers();
        };
        window.addEventListener("message", W.hoerer);
        this._werkstattZeichneLeiste();
        return W;
    }

    // EIN BESITZER JE ELEMENT (Gesetz 5): was die Werkstatt ins Dokument stellt — Reiter-Fläche (Leiste, Bühne), Kacheln, Rahmen,
    // Stil-Blatt — steht dort genau EINMAL, und es ist das von `W`. Was eine verlorene Werkstatt zurückließ (vor Gesetz 5 je Ankunft
    // am Ort eine), fällt beim nächsten Zeichnen: eine fremde Fläche samt ihren Rahmen, ein Rahmen, den kein Reiter hält, ein zweites
    // Blatt. Ihr Hörer (`message`) bleibt ohne Rahmen stumm — er antwortet nur einem Rahmen seiner Werkstatt. → wie viele fielen
    _werkstattEigen(W) {
        this._wirtSammler("_werkstatt", () => W);
        const fremd = [];
        for (const [kennung, mein] of [
            ["#werkstatt-reiter", W.el],
            ["#werkstatt-kacheln", W.kacheln],
            ["#werkstatt-liste", W.liste],
        ])
            for (const e of document.querySelectorAll(kennung)) if (e !== mein) fremd.push(e);
        const gehalten = new Set([...W.reiter.values()].map((R) => R.rahmen).filter(Boolean));
        for (const f of document.querySelectorAll("iframe.werkstatt-rahmen"))
            if (!gehalten.has(f) && !fremd.some((e) => e.contains(f))) fremd.push(f);
        for (const e of fremd) e.remove();
        const blaetter = document.adoptedStyleSheets;
        const unser = (s) => s.cssRules.length > 0 && s.cssRules[0].selectorText === "#werkstatt-reiter";
        const bleiben = blaetter.filter((s) => s === W.blatt || !unser(s));
        const blattFremd = blaetter.length - bleiben.length;
        if (!bleiben.includes(W.blatt)) bleiben.push(W.blatt);
        if (bleiben.length !== blaetter.length || blattFremd) document.adoptedStyleSheets = bleiben;
        const n = fremd.length + blattFremd;
        if (n)
            this.log(
                `Werkstatt: ${n} Element(e) einer verlorenen Werkstatt fielen (Fläche, Kacheln, Rahmen, Blatt)`,
                "INFO"
            );
        return n;
    }

    // DER PULS DER WERKSTATT (`W.puls`, je 5 s, Gesetz 5): (1) das Hauptbuch — hat sich sein Stand geändert (`_werkstattBuch`.zeichen),
    // zeichnen Leiste und Kacheln neu, steht eine seiner Ansichten vorn, zeichnet sie (ihr Alter läuft); (2) jeder dritte Schlag fragt
    // die Halter. DER HALTER LEBT, SOLANGE ER SEINEN BAUM AUSLIEFERT: der Reiter eines Machers lädt alles unter `__baum/<baum>/` über
    // seinen Halter (werkbank.cjs `studio`: `Fetch` an der Welt-Seite) — antwortet die Adresse seines Studios nicht mehr aus dem Baum
    // (ohne Halter weist der Server der Seite sie ab, gemessen 405), ist er fort. EINE Frage je Reiter eines Baums; eine Frage ohne
    // Antwort bis zur nächsten zählt wie ein Nein. Ein Nein: der Reiter altert sichtbar (`stumm`); zwei in Folge: er schließt. Die Uhr
    // ist der Puls selbst, keine Gerätezeit.
    // EIN RAHMEN, IN DEM EIN ZUG LÄUFT, FÄLLT NIE (tag 24, 5.12.: der Reiter portale an 4470 verlor dreimal mitten im Gießen seinen
    // Kontext, der Zug starb ROT bei 36,9 s — eine Frage ohne Antwort zählte als Nein, zwei Pulse später schloss der Reiter seinen
    // Rahmen unter dem laufenden Zug): ein Nein ist nur eine ANTWORT (nicht ok, gescheitert oder nach 90 s abgebrochen), eine laufende
    // Frage zählt nicht; solange der Reiter zieht, schließt er nie
    _werkstattPuls() {
        return this._leitstandMiss(() => this._werkstattPulsSchlag());
    }

    _werkstattPulsSchlag() {
        const W = this._werkstatt;
        if (!W) return;
        W.schlag = (W.schlag | 0) + 1;
        const B = this._werkstattBuch();
        if ((B ? B.zeichen : null) !== W.buchZeichen) this._werkstattZeichneLeiste();
        else {
            this._werkstattHauptbuch(W, B);
            this._werkstattKacheln(W, B); // eine große Kachel schrumpft im Takt des Pulses
            this._werkstattLeitstand(W, B);
        }
        if (W.schlag % 3) return;
        const fort = (R) => {
            if (R.stumm < 2 || R.zieht || W.reiter.get(R.id) !== R) return false;
            this.log(`Werkstatt: der Halter von ${R.name} (${R.baum}) verstummte — sein Reiter schließt`, "INFO");
            this._werkstattSchliesse(R.id);
            return true;
        };
        for (const R of [...W.reiter.values()].filter((x) => x.baum)) {
            if (R.frage) continue; // die Frage des letzten Pulses läuft noch — ein Halter mitten im Zug antwortet später
            if (fort(R)) continue;
            const frage = (R.frage = fetch(R.welt, {
                method: "HEAD",
                cache: "no-store",
                signal: window.AbortSignal.timeout(90000),
            }).then(
                (a) => a.ok,
                () => false
            ));
            frage.then((lebt) => {
                if (R.frage !== frage) return;
                const vor = R.stumm | 0;
                R.frage = null;
                R.stumm = lebt ? 0 : vor + 1;
                if (!fort(R) && R.stumm !== vor) this._werkstattZeichneLeiste(); // gezeichnet wird nur eine Änderung
            });
        }
    }

    // DAS STIL-BLATT DER WERKSTATT (Daten, EINE Quelle für Leiste, Rahmen und Kacheln): ein getauschtes Buch setzt es neu (`_werkstattKacheln`)
    _werkstattStil() {
        // die Leiste bricht nie um (nexus 4: kam das Gefühl „Trauer“ dazu, standen Welt, Zeit, Bauten und Ort zweizeilig): jedes Feld
        // hält seine Breite, nur die lange Zeile der Kosten gibt nach und kürzt sich am Ende
        return `#statusbar .status-item{white-space:nowrap;flex-shrink:0}#statusbar .status-item:has(#status-fps){flex-shrink:1;min-width:0}#statusbar #status-fps{white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}#statusbar #status-fps.rot{color:#f77}.werkstatt-kachel .leise,.werkstatt-liste-zeile .leise{opacity:.6}
#werkstatt-reiter{position:fixed;top:70px;left:12px;right:12px;bottom:14px;z-index:7;display:flex;flex-direction:column;pointer-events:none}
#werkstatt-leiste{visibility:hidden;pointer-events:auto;display:flex;gap:4px;align-items:center;height:30px;flex:0 0 30px;padding:0 6px;background:#1c1208;border-radius:10px 10px 0 0;font:12px/1.2 system-ui,sans-serif;color:#eee;overflow-x:auto;white-space:nowrap}
body.werkstatt-offen #werkstatt-leiste{visibility:visible}
body.werkstatt-offen .drawer[data-drawer="werkstatt"]{top:102px;max-height:calc(100vh - 116px)}
.werkstatt-tab{display:inline-flex;gap:6px;align-items:center;padding:4px 8px;border-radius:6px;background:rgba(255,255,255,.08);cursor:pointer;border:0;color:inherit;font:inherit}
.werkstatt-tab.vorn{background:#7a5424;color:#fff}.werkstatt-tab .baum{opacity:.7}.werkstatt-tab .gruen{color:#8f8}.werkstatt-tab .rot{color:#f77}
.werkstatt-tab .ruht{opacity:.5;font-style:italic}.werkstatt-tab .zu{opacity:.6;padding:0 2px}.werkstatt-tab .zu:hover{opacity:1;color:#f77}
#werkstatt-buehne{position:relative;flex:1;pointer-events:none}
.werkstatt-rahmen{position:absolute;inset:0;width:100%;height:100%;border:0;display:none;background:#111;border-radius:0 0 10px 10px}
.werkstatt-rahmen.vorn{display:block;pointer-events:auto}.werkstatt-rahmen.zieht{display:block;opacity:0;pointer-events:none}
#werkstatt-kacheln{position:fixed;right:12px;top:112px;z-index:6;display:flex;flex-direction:column;gap:3px;width:18vw;min-width:200px;max-width:340px;pointer-events:none;font:11px/1.25 system-ui,sans-serif;color:#ddd}
#werkstatt-kacheln[hidden],#werkstatt-liste[hidden],body.werkstatt-offen #werkstatt-kacheln,body.werkstatt-offen #werkstatt-liste{display:none}
#topbar,#statusbar,#werkstatt-reiter,#werkstatt-kacheln,#werkstatt-liste,.drawer{translate:0 var(--kern-banner-h,0px)}
#werkstatt-kacheln .griff,#werkstatt-liste .griff{align-self:flex-end;flex:0 0 auto;border:0;border-radius:6px;padding:1px 8px;background:rgba(28,18,8,.86);color:#e8c890;font:inherit;cursor:pointer;pointer-events:auto}
#werkstatt-liste .griff{align-self:flex-start}
#werkstatt-kacheln.zu{width:auto;min-width:0}#werkstatt-kacheln.zu>:not(.griff){display:none}
.werkstatt-welt-kopf{pointer-events:auto;padding:2px 6px;border-radius:5px;background:rgba(20,14,8,.84);color:#aaa;font-size:10.5px;line-height:1.3}
.werkstatt-welt-kopf b{color:#ddd;font-weight:600}.werkstatt-welt-kopf .rot{color:#f77}.werkstatt-welt-kopf .hell{color:#ffd76a}.werkstatt-welt-kopf.alt{opacity:.5}
.werkstatt-kachel{position:relative;flex:0 0 auto;width:100%;aspect-ratio:16/9;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;pointer-events:auto}
.werkstatt-kachel .flaeche{position:absolute;inset:0;border-radius:6px;overflow:hidden;background:#111;box-shadow:0 0 0 1px rgba(255,255,255,.14)}
.werkstatt-kachel img{display:block;width:100%;height:100%;object-fit:contain}
.werkstatt-kachel .zeile{position:absolute;left:0;right:0;bottom:0;padding:1px 5px;background:rgba(0,0,0,.64);color:#ccc;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left}
.werkstatt-kachel .rot{color:#f77}.werkstatt-kachel .gruen{color:#8f8}.werkstatt-kachel.zugrot .flaeche{box-shadow:0 0 0 2px #e44}
.werkstatt-kachel.konflikt .flaeche{box-shadow:0 0 0 1px #f77}.werkstatt-kachel.stumm{opacity:.45;filter:grayscale(1)}
.werkstatt-kachel.stufe-orange .flaeche{box-shadow:0 0 0 2px #f90}.werkstatt-kachel.stufe-rot .flaeche{box-shadow:0 0 0 2px #f22;background:rgba(60,8,8,.92)}.werkstatt-kachel.stufe-wartet .flaeche{box-shadow:0 0 0 1px #7ab}
.werkstatt-kachel .zeit{color:#e8c890}.werkstatt-kachel .wartet{color:#9cd}.werkstatt-kachel.stufe-rot .zeit{color:#f88;font-weight:700}.werkstatt-kachel.stufe-orange .zeit{color:#fb3;font-weight:700}
.werkstatt-kachel.blatt,.werkstatt-kachel.nur-zeile,.werkstatt-kachel.eng{aspect-ratio:auto}.werkstatt-kachel.blatt .flaeche,.werkstatt-kachel.nur-zeile .flaeche,.werkstatt-kachel.eng .flaeche{position:relative;inset:auto;min-height:15px;padding-bottom:15px;background:rgba(14,11,8,.9)}
.werkstatt-kachel.blatt .flaeche>img,.werkstatt-kachel.nur-zeile .flaeche>img,.werkstatt-kachel.eng .flaeche>img,.werkstatt-kachel .tafel{display:none}.werkstatt-kachel.blatt .tafel{display:block;padding:2px 4px 1px}.werkstatt-kachel.eng .tafel{display:none}.werkstatt-kachel.nur-zeile .flaeche,.werkstatt-kachel.eng .flaeche{min-height:0;height:16px;padding:0}
.werkstatt-kachel .tafel .titel{color:#e8c890;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left}
.werkstatt-kachel .tafel table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:9.5px;line-height:11.5px;color:#ccc}
.werkstatt-kachel .tafel th,.werkstatt-kachel .tafel td{padding:0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;border-bottom:1px solid rgba(255,255,255,.07)}
.werkstatt-kachel .tafel th{color:#998;font-weight:400}.werkstatt-kachel .tafel td.mark{background:#e8c890;color:#111;font-weight:700}
.werkstatt-kachel .tafel th:first-child{width:36%}.werkstatt-kachel .tafel table.pflichtenheft th:first-child{width:7%}.werkstatt-kachel .tafel table.pflichtenheft th:nth-child(2){width:58%}
.werkstatt-kachel .tafel td.ja{color:#8f8;font-weight:700}.werkstatt-kachel .tafel td.nein{color:#f77;font-weight:700}
.werkstatt-kachel .marken{font-weight:700;letter-spacing:1px;margin-right:4px}.werkstatt-kachel .marken span{color:#665}.werkstatt-kachel .marken .war{color:#e8c890}
.werkstatt-kachel .tafel .ort{color:#9cd;font-size:9.5px;line-height:11px;text-align:left;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:1px}
.werkstatt-kachel .marken .jetzt{color:#111;background:#e8c890;border-radius:2px}.werkstatt-kachel .marken .jetzt.lang{background:#fb3}
.werkstatt-kachel .tafel .leib{display:flex;gap:4px;align-items:flex-start}.werkstatt-kachel .tafel .leib>img.vorschau{display:block;flex:0 0 34%;width:34%;height:auto;max-height:86px;object-fit:cover;border-radius:3px}.werkstatt-kachel .tafel .leib>:not(img){flex:1 1 auto;min-width:0}
.werkstatt-kachel .tafel .fuss{font-size:9.5px;line-height:11px;color:#bba;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;margin-top:1px}.werkstatt-kachel .tafel .fuss.rot{color:#f77;font-weight:700}
.werkstatt-kachel .tafel .fuss.lehre{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.werkstatt-kachel .tafel .runde span{margin-left:3px;padding:0 2px;border-radius:2px;color:#665;font-weight:700}.werkstatt-kachel .tafel .runde .war{color:#e8c890}.werkstatt-kachel .tafel .runde .jetzt{background:#e8c890;color:#111}.werkstatt-kachel .tafel .runde .rot{color:#f77}
.werkstatt-kachel .tafel .kasten-huelle{position:relative}.werkstatt-kachel .tafel .kasten{position:relative;display:grid;gap:3px 1px;font-size:9.5px;line-height:11.5px}
.werkstatt-kachel .tafel .kasten span{padding:0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;background:rgba(255,255,255,.06);color:#999}
.werkstatt-kachel .tafel .kasten .tf{background:none;color:#ccc}.werkstatt-kachel .tafel .kasten .weg{background:#e8c890;color:#111;font-weight:700}.werkstatt-kachel .tafel .kasten .leer{background:none}
.werkstatt-kachel .tafel .kasten-huelle svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}.werkstatt-kachel .tafel .kasten-huelle polyline{fill:none;stroke:#ffcf6a;stroke-width:2;vector-effect:non-scaling-stroke;opacity:.9}
.werkstatt-kachel .tafel .balken .bz{display:flex;align-items:center;gap:3px;height:12px;font-size:9.5px;line-height:12px}
.werkstatt-kachel .tafel .balken .bn{flex:0 0 32%;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;color:#ccc}
.werkstatt-kachel .tafel .balken .spur{position:relative;flex:1 1 auto;height:9px;background:rgba(255,255,255,.06);border-radius:1px}.werkstatt-kachel .tafel .balken .spur i{position:absolute;left:0;top:0;bottom:0}
.werkstatt-kachel .tafel .balken .spur .vor{background:rgba(210,205,190,.3)}.werkstatt-kachel .tafel .balken .spur .nach{top:2px;bottom:2px;background:#aaa}.werkstatt-kachel .tafel .balken .spur .nach.ja{background:#5d5}.werkstatt-kachel .tafel .balken .spur .nach.nein{background:#f44}
.werkstatt-kachel .tafel .balken .spur .soll{left:auto;width:2px;top:-1px;bottom:-1px;margin-left:-1px;background:#fff}
.werkstatt-kachel .tafel .balken .bw{flex:0 0 auto;max-width:26%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;color:#ccc}.werkstatt-kachel .tafel .balken .bw.ja{color:#8f8}.werkstatt-kachel .tafel .balken .bw.nein{color:#f77}
.werkstatt-kachel .tafel .balken .bs{flex:0 0 auto;max-width:18%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#998}
.werkstatt-kachel .tafel .journal{display:flex;height:11px;margin-top:2px;border-radius:2px;overflow:hidden;font-size:8.5px;line-height:11px;font-weight:700}.werkstatt-kachel .tafel .journal span{flex:1 1 0;min-width:0;overflow:hidden;white-space:nowrap;text-align:center;color:#111}
.werkstatt-kachel .tafel .j-I{background:#9cd}.werkstatt-kachel .tafel .j-P{background:#b9e}.werkstatt-kachel .tafel .j-E{background:#e8c890}.werkstatt-kachel .tafel .j-R{background:#8c8}.werkstatt-kachel .tafel .j-K{background:#fb7}.werkstatt-kachel .tafel .j-A{background:#ddd}
#werkstatt-liste{position:fixed;left:12px;top:112px;z-index:6;display:flex;flex-direction:column;gap:1px;width:16vw;min-width:200px;max-width:300px;max-height:calc(100vh - 412px - var(--kern-banner-h,0px));overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:3px;border-radius:8px;background:rgba(20,14,8,.74);pointer-events:auto;font:11px/1.2 system-ui,sans-serif;color:#999}
#werkstatt-liste.zu{width:auto;min-width:0;background:none;padding:0}#werkstatt-liste.zu>:not(.griff){display:none}
.werkstatt-liste-zeile{display:flex;gap:5px;align-items:center;flex:0 0 18px;padding:0 4px;border:0;border-radius:4px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;white-space:nowrap;overflow:hidden}
.werkstatt-liste-zeile:hover{background:rgba(255,255,255,.08)}.werkstatt-liste-zeile .punkt{flex:0 0 7px;height:7px;border-radius:50%;background:#666}
.werkstatt-liste-zeile .punkt.hell{background:#f4e4b8}.werkstatt-liste-zeile .punkt.rot{background:#e44}.werkstatt-liste-zeile .punkt.orange{background:#f90}.werkstatt-liste-zeile .name{flex:0 0 auto;color:#bbb}
.werkstatt-liste-zeile.hell .name{color:#eee}.werkstatt-liste-zeile.rot .name,.werkstatt-liste-zeile .rot{color:#f77}.werkstatt-liste-zeile.ende{opacity:.55}
.werkstatt-liste-zeile .iperka{flex:0 0 auto;font-weight:700;color:#e8c890}.werkstatt-liste-zeile .iperka.lang{color:#111;background:#fb3;border-radius:3px;padding:0 3px}
.werkstatt-liste-zeile .buecher{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;opacity:.75}.werkstatt-liste-zeile .zug{flex:0 0 auto}.werkstatt-liste-zeile .gruen{color:#8f8}
.werkstatt-wort-feld{flex:0 0 18px;margin:2px 0;padding:0 4px;border:1px solid rgba(232,200,144,.35);border-radius:4px;background:rgba(0,0,0,.35);color:#eee;font:inherit}
.werkstatt-buch{position:absolute;inset:0;display:none;overflow:auto;padding:10px 14px;background:rgba(20,13,6,.97);border-radius:0 0 10px 10px;font:12px/1.35 system-ui,sans-serif;color:#eee}
.werkstatt-buch.vorn{display:block;pointer-events:auto}.werkstatt-buch h3{margin:10px 0 4px;font:600 13px/1.3 system-ui,sans-serif;color:#e8c890}.werkstatt-buch h3.alt{opacity:.5}
.werkstatt-buch table{width:100%;border-collapse:collapse;margin-bottom:6px}.werkstatt-buch th{text-align:left;font-weight:600;opacity:.7;padding:3px 8px;border-bottom:1px solid rgba(255,255,255,.18)}
.werkstatt-buch td{padding:3px 8px;border-bottom:1px solid rgba(255,255,255,.06);vertical-align:top}.werkstatt-buch tr.konflikt td{background:rgba(255,80,80,.10)}.werkstatt-buch tr.alt td{opacity:.5}
.werkstatt-buch .rot{color:#f77}.werkstatt-buch .gruen{color:#8f8}.werkstatt-buch .leise{opacity:.6}
`;
    }

    // einen Reiter öffnen (idempotent je `id`): { id, name, welt (worlds/… oder __baum/<baum>/worlds/…), baum, macher, neutral, vorn }
    // `neutral` — der Werktisch eines Machers: das enter trägt keinen Spieler, keinen Himmel (Vorher und Nachher zweier Züge
    // stehen unter demselben Licht). → { id, rahmen: der Name des Rahmens (window.name), neu }
    _werkstattOeffne(o) {
        const W = this._werkstattTafel();
        const id = String(o.id || o.name);
        let R = W.reiter.get(id);
        const meta = this._sanitizePortalMeta(
            { world: o.welt || `worlds/${o.name}/index.html`, label: o.name },
            o.name
        );
        if (!R) {
            R = { id, name: String(o.name || id), welt: meta.world, baum: o.baum || null, macher: o.macher || null, neutral: !!o.neutral, rahmen: null, zieht: false, genutzt: ++W.griff }; // prettier-ignore
            W.reiter.set(id, R);
        } else Object.assign(R, { welt: meta.world, baum: o.baum || R.baum, macher: o.macher || R.macher, neutral: o.neutral ?? R.neutral, stumm: 0 }); // prettier-ignore
        if (o.zieht !== undefined) R.zieht = !!o.zieht; // ein Halter öffnet mitten in seinem Zug: der Rahmen zeichnet ab dem Laden
        const neu = !R.rahmen;
        if (neu) this._werkstattRahmen(R, o.src !== false);
        if (o.vorn) this._werkstattVorne(id);
        else this._werkstattZeichneLeiste();
        return { id, rahmen: R.rahmen.name, neu };
    }

    // DER RAHMEN EINES REITERS: aus dem EINEN Rahmen-Bauer; die Werkstatt hält höchstens `W.hoechstens` (der älteste verdeckte,
    // der nicht zieht, gibt seinen frei — sein Reiter bleibt, das Wieder-Öffnen lädt ihn neu)
    _werkstattRahmen(R, laden) {
        const W = this._werkstatt;
        const leben = [...W.reiter.values()].filter((x) => x.rahmen && x !== R);
        while (leben.length >= W.hoechstens) {
            const frei = leben.filter((x) => x.id !== W.vorn && !x.zieht).sort((a, b) => a.genutzt - b.genutzt)[0];
            if (!frei) break;
            frei.rahmen.remove();
            frei.rahmen = null;
            leben.splice(leben.indexOf(frei), 1);
        }
        // EIN RAHMEN JE TÜR (OMEN 5.12.: zwei Rahmen `werkstatt-tuer-4471`, der Halter hing am verwaisten, der sichtbare blieb 0×0): ein
        // Rahmen desselben Namens, den kein Reiter mehr hält, fällt, bevor der neue steht — der Halter findet seinen Rahmen am Namen
        for (const alt of document.querySelectorAll("iframe.werkstatt-rahmen"))
            if (alt.name === `werkstatt-${R.id}`) alt.remove();
        const f = this._weltRahmen({ label: R.name, trust: "trusted" }, "werkstatt-rahmen");
        f.name = `werkstatt-${R.id}`;
        f.addEventListener("load", () => {
            const win = f.contentWindow;
            if (!win) return;
            // DER RAHMEN EINES HALTERS IN SEINEM EIGENEN PROZESS (werkbank.cjs `studio`, takt 11): er lädt vom Halter unter dem
            // Zwilling-Namen der Welt (localhost ↔ 127.0.0.1, eine andere Site — Chromium gibt ihm einen eigenen Renderer, er zieht,
            // während die Welt lädt). Sein Fenster ist hier nicht greifbar und braucht es nicht: Tor des Bildtakts, GL-Kontexte und
            // Heimat führt der Halter an seiner eigenen Sitzung; die Welt grüßt ihn nur (das enter an seinen Ursprung)
            let fremd = null;
            try {
                void win.location.href;
            } catch {
                fremd = f.src ? new URL(f.src, location.href).origin : "*";
            }
            if (fremd) {
                let heimat = {};
                try {
                    heimat = this._werkstattHeimat(R); // die ladende Welt trägt ihre Heimat vielleicht noch nicht
                } catch (e) {
                    this.log(`Werkstatt: ${R.name} bekam keine Heimat der ladenden Welt (${e.message})`, "INFO");
                }
                win.postMessage(Object.assign({ type: "enter", avatar: {} }, heimat), fremd);
                return;
            }
            // DAS TOR DES BILDTAKTS (Gesetz 2): ein Rahmen desselben Ursprungs teilt den Haupt-Faden der Welt, und Chrome drosselt sein
            // requestAnimationFrame unter display:none NICHT (gemessen 15:42: ein verdecktes Studio rief 35 Bilder/s) — die Werkstatt hält
            // jeden Ruf des Rahmens an, solange er weder vorn steht noch zieht, und reicht die wartenden weiter, sobald er es tut
            const roh = win.requestAnimationFrame.bind(win);
            const rohWeg = win.cancelAnimationFrame.bind(win);
            const wartet = new Map();
            let n = 0;
            win.requestAnimationFrame = (cb) => {
                if (R.zeichnet) return roh(cb);
                wartet.set(--n, cb);
                return n;
            };
            win.cancelAnimationFrame = (id) => (id < 0 ? wartet.delete(id) : rohWeg(id));
            R.wecke = () => {
                const w = [...wartet.values()];
                wartet.clear();
                for (const cb of w) roh(cb);
            };
            // DER KONTEXT EINES REITERS IST EINE WUNDE, NIE EIN STUMMES SCHWARZ (werk11; tag 24, 5.12.: der Reiter portale verlor mitten
            // im Zug dreimal seinen Kontext, die Kachel stand schwarz): Chromium hält je Renderer höchstens 16 aktive WebGL-Kontexte und
            // opfert den ältesten (WebGLRenderingContextBase, „Too many active WebGL contexts“) — die Welt und jeder Rahmen desselben
            // Ursprungs teilen sie. Das Ereignis steigt nicht auf; im Fang an seinem Fenster hört der Reiter jede Leinwand seines Studios.
            // Ein Studio der Hülle zeichnet mit WebGPU (worlds/huelle/huelle.js `buehne`): sein Gerät meldet den Verlust an `device.lost`
            // — der Reiter hängt sich an jedes Gerät, das sein Fenster ab jetzt verlangt (die Hülle verlangt es beim ersten Bild, und das
            // Tor des Bildtakts oben hält das erste Bild, bis der Reiter vorn steht oder zieht); „destroyed“ ist ein gewolltes Ende
            const kontext = (weg) => R.rahmen === f && this._werkstattKontext(R, weg);
            if (R.kontextWeg) kontext(false); // ein neu geladener Rahmen trägt einen neuen Kontext
            win.addEventListener("webglcontextlost", () => kontext(true), true);
            win.addEventListener("webglcontextrestored", () => kontext(false), true);
            const gpu = win.GPUAdapter && win.GPUAdapter.prototype;
            if (gpu && typeof gpu.requestDevice === "function") {
                const verlangt = gpu.requestDevice;
                gpu.requestDevice = async function (...a) {
                    const d = await verlangt.apply(this, a);
                    if (d && d.lost) d.lost.then((info) => info && info.reason !== "destroyed" && kontext(true));
                    return d;
                };
            }
            // das enter der Hülle: der Spieler-Reiter trägt den Reisenden, der Werktisch eines Machers keinen (`neutral`); jeder trägt
            // die Heimat (E2, `_studioHeimat`): das Studio steht unter dem Himmel, zur Stunde und auf der Saat dieser Welt
            win.postMessage(
                Object.assign(
                    { type: "enter", avatar: R.neutral ? {} : this._portalEnterPayload() },
                    this._werkstattHeimat(R)
                ),
                window.location.origin
            );
        });
        R.rahmen = f;
        R.genutzt = ++W.griff;
        W.buehne.appendChild(f);
        if (laden) f.src = R.welt;
        this._werkstattStand();
    }

    // DIE HEIMAT DES WERKTISCHS ist die der LAUFENDEN Welt (studio7 7.12., Wort des Schöpfers: „tragen den selben himmel und licht wie
    // die welt?“): bis hier hielt der Reiter eines Machers (`neutral`) die Heimat seines ersten Ladens fest (huelle 6.12.: je Ladung
    // drehte der Teller anders zur Sonne) — ein Wetter- oder Uhrwechsel der Welt erreichte das Studio erst mit einem neuen Reiter.
    // Der Teller dreht jetzt nur beim Betreten (worlds/huelle `nachHeimat`, `laufend`), das Licht folgt der Welt (`_studioHeimatTakt`)
    _werkstattHeimat() {
        return this._studioHeimat(false);
    }

    // DER URSPRUNG EINES RAHMENS (die Regel des enter, `_werkstattRahmen`): ein Rahmen desselben Ursprungs hört die Welt; der Rahmen
    // eines Halters lädt in seinem eigenen Prozess unter dem Zwilling-Namen der Welt (sein Fenster ist hier nicht greifbar, seine
    // Adresse setzt der Halter) — sein Ursprung aus `src`, ohne `src` jeder
    _rahmenUrsprung(f) {
        try {
            void f.contentWindow.location.href;
            return window.location.origin;
        } catch {
            return f.src ? new URL(f.src, location.href).origin : "*";
        }
    }

    // DAS STUDIO LIEST DAS LICHT DER WELT LAUFEND (studio7 7.12.; Band: Unreal Engine 5 — die Lookdev-Ebene erbt Sky Atmosphere, Sky
    // Light und Auto-Exposure der Szene in jedem Bild, Blender LookDev „Scene World“; die Himmels-Sicht der Welt teilt den Azimut in
    // 192 Spalten zu 1,875°, Hillaire 2020): je Anwendung von Tag und Nacht (`_applyDayNightToScene`) fragt die Welt, ob ihr Licht
    // für ein Studio gewechselt hat — die Sonne um eine Spalte der Himmels-Sicht (`STUDIO_LICHT_STUFE`, bei 60 min je Tag alle 19 s),
    // das Wort des Wetters, die Stufe seines Mediums (ein Sprung der Uhr dreht die Sonne mit; der Sprung selbst zählt nicht — die Bühne der Werkbank ruft ihn je Takt) — und reicht dann jedem offenen
    // Reiter und dem Tor dieselbe Heimat wie beim Betreten (`_studioHeimat`, Nachricht `heimat`). Die Bühne nimmt sie in dieselben
    // Tafeln (welt-licht `lichtSetzen`). Ohne offenen Rahmen kostet die Frage einen Blick in die Reiter. → die Zahl der Empfänger
    _studioHeimatTakt(sunDir) {
        const W = this._werkstatt;
        const po = this._portalOverlay;
        const ziele = [];
        // jeder offene Rahmen, an seinen Ursprung (`_rahmenUrsprung`, dieselbe Regel wie das enter)
        if (W) for (const R of W.reiter.values()) if (R.rahmen && R.rahmen.contentWindow) ziele.push(R);
        const tor = po && po.iframe && po.iframe.contentWindow ? po : null;
        if (!ziele.length && !tor) return 0;
        const k = this._studioLicht0 || (this._studioLicht0 = { dir: new THREE.Vector3(), steht: false, wort: "" });
        // das Wort des Wetters und die Stufe seines Mediums; Decke und Licht im Übergang (45 s) trägt die nächste Stufe der Sonne mit —
        // ein Blitz oder ein Zug des Tints wechselt nie das Licht eines Studios
        const wort = `${this.state.weather}|${this._atmoMBeta}`;
        const gedreht = !k.steht || k.dir.dot(sunDir) < Math.cos(AnazhRealm.STUDIO_LICHT_STUFE);
        if (!gedreht && wort === k.wort) return 0;
        k.dir.copy(sunDir);
        k.steht = true;
        k.wort = wort;
        const h = this._studioHeimat(false);
        if (!h.himmel) return 0;
        for (const R of ziele)
            R.rahmen.contentWindow.postMessage(Object.assign({ type: "heimat" }, h), this._rahmenUrsprung(R.rahmen));
        if (tor) {
            const sand = tor.trust === "sandboxed";
            tor.iframe.contentWindow.postMessage(
                Object.assign({ type: "heimat" }, sand ? { himmel: h.himmel } : h),
                sand ? "*" : window.location.origin
            );
        }
        return ziele.length + (tor ? 1 : 0);
    }

    // ein Reiter verlor (oder gewann zurück) seinen GL-Kontext: Zähler am Reiter und in der Werkstatt (`_leistung`.kontext_verloren),
    // eine Zeile im Log beim Namen des Reiters, die Marke an seinem Knopf, solange er ohne Kontext steht
    _werkstattKontext(R, verloren) {
        R.kontextWeg = verloren;
        if (verloren) {
            R.kontext = (R.kontext | 0) + 1;
            const S = this.state.werkstatt || (this.state.werkstatt = {});
            S.kontextVerloren = (S.kontextVerloren | 0) + 1;
            this.log(`Werkstatt: der Reiter ${R.name}${R.baum ? ` (${R.baum})` : ""} verlor seinen GL-Kontext (${R.kontext}×) — sein Bild steht, bis er ihn zurückerhält`, "WARN"); // prettier-ignore
        }
        this._werkstattZeichneLeiste();
    }

    // welcher Reiter vorn steht: "werkbank" (die Tafel) oder die id eines Studios — öffnet die Werkstatt, wenn sie zu ist
    _werkstattVorne(id) {
        const W = this._werkstattTafel();
        const R = W.reiter.get(id);
        W.vorn = R || id === "buecher" || id === "sitzungen" ? id : "werkbank";
        if (R && !R.rahmen) this._werkstattRahmen(R, true);
        if (R) R.genutzt = ++W.griff; // die Reihenfolge der Griffe (wer zuletzt vorn stand), keine Uhr
        if (this.state.uiActiveDrawer !== "werkstatt") this._menueZeigen("werkstatt", this._menueScheiben("werkstatt"));
        else this._werkstattStand();
        if (R && R.rahmen) R.rahmen.focus();
    }

    _werkstattSchliesse(id) {
        const W = this._werkstattTafel();
        const R = W.reiter.get(id);
        if (!R) return false;
        if (R.rahmen) R.rahmen.remove();
        W.reiter.delete(id);
        if (W.vorn === id) W.vorn = "werkbank";
        this._werkstattStand();
        return true;
    }

    // DER ZUG EINES VERDECKTEN STUDIOS (Gesetz 2): sichtbar ohne Deckkraft, solange der Zug zeichnet — danach wieder aus
    _werkstattZug(id, an) {
        const R = this._werkstattTafel().reiter.get(id);
        if (!R) return false;
        R.zieht = !!an;
        this._werkstattStand();
        return true;
    }

    // DIE MELDUNG DES HALTERS (Gesetz 3): Zug, Urteil, Sekunden und der Name des Blatts stehen im Hauptbuch (`_werkstattBuch`), das
    // Blatt selbst liegt im Baum (`_werkstattKacheln` lädt es über den Halter) — die Meldung sagt nur noch: ich lebe, zeichne neu.
    // Jedes Feld der Meldung (auch die Bytes des Blatts) fällt: kein Zwilling neben dem Buch
    _werkstattMelde(id, _felder) {
        const R = this._werkstattTafel().reiter.get(id);
        if (!R) return false;
        R.stumm = 0; // wer meldet, lebt (`_werkstattPuls`)
        this._werkstattZeichneLeiste();
        return true;
    }

    _werkstattListe() {
        const W = this._werkstatt;
        if (!W) return [];
        const offen = this.state.uiActiveDrawer === "werkstatt";
        const B = this._werkstattBuch();
        return [...W.reiter.values()].map((R) => {
            const r = (B && B.amReiter(R)?.reiter) || {};
            return { id: R.id, name: R.name, welt: R.welt, baum: R.baum, macher: R.macher, zug: r.zug ?? null, urteil: r.urteil ?? null, sek: r.s ?? null, lebt: !!R.rahmen, stumm: R.stumm | 0, zieht: R.zieht, vorn: offen && W.vorn === R.id }; // prettier-ignore
        });
    }

    // DIE EINE LESE-FUNKTION DES HAUPTBUCHS (Schöpfer 5.12.: „siehst du … welche bücher ausgecheckt? eine art sap/erp system innerhalb
    // der werkstatt … die mastersitzung (welche worker in dieser arbeiten) und die slavesitzungen“): Kacheln, Leiste, die Ansichten
    // „Bücher“ und „Sitzungen“ und `_werkstattListe` lesen NUR sie, sie liest NUR `state.werkstatt.buch` (stamm/netz-p2p.js, Vertrag
    // am Gesetz `_werkBuch`, Griff `_werkBuchLesen`: nach dem Altern, mit der Uhr des Buchs `jetzt` — hier liest keiner eine
    // Gerätezeit). Das Alter eines Geräts zählt ab `gehoert` (Zeit am Empfänger), das eines Buchs ab `um` (am Sender).
    // Band (Perforce `p4 opened -a`: je geöffnete Datei EINE Zeile — Datei · Änderung · wer@Arbeitsplatz; SAP-Belegliste: die
    // Tatsache je Zeile, sortierbar): die Zeilen je Buch und Arbeiter, Konflikte oben, dann nach Buch.
    // → null ohne Buch, sonst { geraete: [{ name, rolle, tuer, kopf, alt, gehoertS, arbeiter }], arbeiter: [{ name, geraet, baum,
    //   zweig, akt, aktivS, reiter, buecher: [{ buch, seitS, konflikt }], konflikt, alt }], zeilen, konflikte, raum, amReiter(R), zeichen }
    // der Satz des verlorenen Raums (takt 11): `raum.fehler` des Buchs (netz-p2p: „der Signal-Dienst antwortet nicht“) mit seiner Adresse,
    // sonst null — Leser die Kacheln und das Buch der Werkstatt
    _werkstattRaumTot(B) {
        // DAS UNBEKANNTE GERÄT (werkbank1): ein Slave ohne `hier` zeigt keine fremde Kachel, sondern diese EINE Zeile (`_werkstattBuch`)
        if (B && B.hierFehlt) return this._t("ui.werkstatt-geraet-unbekannt");
        const R = B && B.raum;
        return R && R.fehler ? this._t("ui.werkstatt-raum-tot", { grund: R.fehler, url: R.url || "?" }) : null;
    }
    _werkstattBuch() {
        const roh = this.state.werkstatt && this.state.werkstatt.buch && typeof this._werkBuchLesen === "function" ? this._werkBuchLesen() : null; // prettier-ignore
        if (!roh) return null;
        const { jetzt } = roh;
        const alter = (um) => (Number.isFinite(um) && Number.isFinite(jetzt) ? Math.max(0, Math.round((jetzt - um) / 1000)) : null); // prettier-ignore
        // DIESE WELT STEHT AM MEISTER-GERÄT, wenn ihr Raum am Signal-Dienst des eigenen Geräts hängt (dort steht der Dienst, `rolle`)
        const host = (/^wss?:\/\/([^:/]+)/.exec((roh.raum && roh.raum.url) || "") || [])[1] || "";
        const hierMeister = host === "127.0.0.1" || host === "localhost" || (typeof location !== "undefined" && host === location.hostname); // prettier-ignore
        // DER SLAVE SIEHT NUR DAS EIGENE (Schöpfer 5.12. 18:43: „verwirrt das den koordinator der omen nicht, sollte er nicht nur seine
        // kacheln als vorschau zeigen?“): der Meister sieht alles; ein Slave nur sein Gerät (`hier`, genannt vom Wächter des Geräts) —
        // vom Fremden erreicht ihn genau der Konflikt an einem seiner Bücher, sonst nichts. DIE WELT KENNT IHR GERÄT OHNE DEN WÄCHTER
        // (werkbank1; Schöpfer 6.12. 19:20, zum zweiten Mal: die Kacheln der GTX zeigten die Studios von OMEN und Radeon — nach dem
        // Reload um 19:00 war `hier` null, der Wächter schwieg 19:17–19:31, die Slave-Welt zeigte ALLES): `hier` setzt die Tür bei jedem
        // Einrichten (werkbank.cjs `einrichten`), der Wächter je Abgleich; fehlt es dennoch, zeigt ein Slave nichts Fremdes, nur die
        // Zeile „Gerät unbekannt“ (`hierFehlt`, `_werkstattRaumTot`) — der stille Rückfall auf ALLE Kacheln war der Bruch
        const hier = (this.state.werkstatt && this.state.werkstatt.hier) || null;
        const nurEigen = !hierMeister;
        const hierFehlt = !hierMeister && !hier;
        const konflikte = (roh.konflikte || []).filter((k) => !nurEigen || k.wer.some((w) => w.geraet === hier));
        const streit = new Set(konflikte.map((k) => k.buch));
        // DAS ABNORMALE IST, WAS HANDLUNG VERLANGT (Koordinator 18:42 am Bild: tag24 groß und rot 28 min nach seinem Ende, fünf beendete
        // Macher als Arbeiter; ISA-101): ein Arbeiter ohne Regung seit RUHE_S lebt nicht — sein rotes Urteil wird klein und grau mit Alter.
        // OB ER NOCH ARBEITER IST, sagt EINE Quelle: der Wächter seines Geräts (scripts/werkbank.cjs `werkArbeiterEnde`, fluss 24 — bis
        // 5.12. warf hier ein Zwilling nur den Stillen mit sauberem Baum hinaus; das OMEN stand mit drei toten Arbeitern samt Kacheln):
        // gelandet oder 10 min still, reist er als Zeile `beendet`, nie als Arbeiter — keine Kachel, keine Zählung
        const RUHE_S = 600;
        const geraete = [];
        const arbeiter = [];
        const zeilen = [];
        for (const [name, S] of Object.entries(roh.geraete || {})) {
            if (nurEigen && name !== hier) continue;
            const G = { name, rolle: S.rolle === "meister" ? "meister" : "slave", eigen: !!hier && name === hier, tuer: S.tuer, kopf: S.kopf, welt: S.welt || null, haushalt: S.haushalt || null, alt: !!S.alt, gehoertS: alter(S.gehoert), arbeiter: [], schlange: S.schlange || null, beendet: (S.beendet || []).map((e) => ({ ...e, seitS: alter(e.um) })), geraete: hierMeister && S.rolle === "meister" ? S.geraete || [] : [] }; // prettier-ignore
            for (const a of S.arbeiter || []) {
                const aktivS = alter(a.aktivUm);
                const lebt = aktivS != null && aktivS <= RUHE_S;
                const buecher = (a.buecher || []).map((b) => ({ buch: b.buch, seitS: alter(b.um), konflikt: streit.has(b.buch), zurueck: b.zurueck || null })); // prettier-ignore
                // das Bild des Arbeiters (der Wächter seines Geräts reist es verkleinert, `_werkBlatt`) — an jedem Gerät dieselbe Quelle
                const bild = typeof this._werkBlatt === "function" ? this._werkBlatt(name, a.name) : null;
                // DER SCHRITT IN IPERKA (Schöpfer 5.12.: „wo der jeweilige macher sich in iperka befindet … wie lange an seinem
                // projektschritt, und gesamtaufgabe?“): das Feld der Tür (`/akt.schritte[autor]`: buchstabe · zeile · seitSchritt ·
                // seitAufgabe in s · versuche · lang), am Arbeiter über den Draht des Buchs (`a.schritt`) — ohne Feld kein Schritt, nie geraten
                const schritt = a.schritt || null;
                const A = { name: a.name, geraet: name, baum: a.baum, zweig: a.zweig, akt: a.akt, aktivS, lebt, reiter: a.reiter, buecher, konflikt: buecher.some((b) => b.konflikt), alt: G.alt, bild, schritt }; // prettier-ignore
                G.arbeiter.push(A);
                arbeiter.push(A);
                for (const b of buecher) zeilen.push({ ...b, wer: A.name, geraet: name, rolle: G.rolle, reiter: A.reiter, alt: G.alt }); // prettier-ignore
            }
            geraete.push(G);
        }
        geraete.sort(
            (x, y) => (x.rolle === "meister" ? 0 : 1) - (y.rolle === "meister" ? 0 : 1) || x.name.localeCompare(y.name)
        );
        zeilen.sort(
            (x, y) => y.konflikt - x.konflikt || x.buch.localeCompare(y.buch) || (x.seitS ?? 1e9) - (y.seitS ?? 1e9)
        );
        // DER ANTEIL AM HAUSHALT (brief2 6.12.; Schöpfer: „auch liefen manchmal auf der omen 6 arbeiter, hier keiner“): je Gerät sein
        // USD-Gegenwert im Fenster geteilt durch die Summe aller gehörten Geräte — gleiche Drittel sind das Gesetz (scripts/lib/haushalt.cjs)
        const hSumme = geraete.reduce(
            (s, G) => s + (G.haushalt && !G.alt && Number.isFinite(G.haushalt.usd) ? G.haushalt.usd : 0),
            0
        );
        for (const G of geraete) G.anteil = hSumme > 0 && G.haushalt && !G.alt && Number.isFinite(G.haushalt.usd) ? G.haushalt.usd / hSumme : null; // prettier-ignore
        // das Zeichen des Stands (ohne die Uhr): die Kacheln zeichnen nur eine Änderung des Buchs
        const zeichen = JSON.stringify([
            roh.geraete,
            konflikte,
            arbeiter.map((A) => [A.bild ? A.bild.sum : 0, A.lebt]),
        ]);
        // DER ARBEITER EINES REITERS DIESER WERKSTATT: seine Tür (`tuer-<tür>`, werkbank.cjs STUDIO_REITER), sein Baum und sein Studio —
        // die Tür allein trügt, jedes Gerät zählt seine Studio-Türen ab 4470 (Meister-Welt 5.12.: der Slave omen-d-gestalt2 trug das
        // Blatt von tag24)
        const amReiter = (R) => arbeiter.find((A) => A.reiter && `tuer-${A.reiter.tuer}` === R.id && A.baum === R.baum && A.reiter.studio === R.name) || null; // prettier-ignore
        // `jetzt` die Uhr des Buchs (werk 14): die Kachel misst an ihr, wie lange ihr Inhalt frisch ist und wie lange ein Schritt steht
        return { geraete, arbeiter, zeilen, konflikte, raum: roh.raum, amReiter, zeichen, hierMeister, hier, hierFehlt, jetzt }; // prettier-ignore
    }

    // DER STAND DER WERKSTATT (nach jedem Wechsel): welcher Rahmen zeichnet, ob die Welt ruht, die Leiste
    _werkstattStand() {
        const W = this._werkstatt;
        if (!W || typeof document === "undefined") return;
        const offen = this.state.uiActiveDrawer === "werkstatt";
        document.body.classList.toggle("werkstatt-offen", offen);
        const studioVorn = offen && W.reiter.has(W.vorn) ? W.reiter.get(W.vorn) : null;
        for (const R of W.reiter.values()) {
            if (!R.rahmen) continue;
            R.rahmen.classList.toggle("vorn", R === studioVorn);
            R.rahmen.classList.toggle("zieht", R !== studioVorn && R.zieht);
            const zeichnet = R === studioVorn || R.zieht;
            if (zeichnet && !R.zeichnet && R.wecke) R.wecke();
            R.zeichnet = zeichnet;
        }
        this._werkstattRuhe(!!studioVorn);
        this._werkstattZeichneLeiste();
    }

    // DIE WELT RUHT, solange ein Studio vorn steht (Gesetz 1): ihre Bild-Schleife steht (`_loopRuht`: wer dann tickt, tickt selbst
    // — die Akte der Tür tun es); wer sie währenddessen wieder anhängt (die Tür nach einem Akt), dessen Wunsch gilt erst beim Wechsel
    _werkstattRuhe(an) {
        const W = this._werkstatt;
        const R = this.state.renderer;
        if (!R || typeof R.setAnimationLoop !== "function") return;
        if (an && !W.ruhe) {
            let wunsch = null;
            try {
                wunsch = R.getAnimationLoop();
            } catch {
                return; // vor dem init des Renderers kommt ohnehin kein Takt (`_loopRuht`)
            }
            const eigen = Object.prototype.hasOwnProperty.call(R, "setAnimationLoop");
            W.ruhe = { wunsch, eigen, orig: R.setAnimationLoop };
            W.ruhe.orig.call(R, null);
            R.setAnimationLoop = (f) => void (W.ruhe.wunsch = f);
        } else if (!an && W.ruhe) {
            const r = W.ruhe;
            W.ruhe = null;
            if (r.eigen) R.setAnimationLoop = r.orig;
            else delete R.setAnimationLoop;
            R.setAnimationLoop(r.wunsch);
        }
    }

    _werkstattZeichneLeiste() {
        return this._leitstandMiss(() => this._werkstattZeichne());
    }

    // DIE KOSTEN DES LEITSTANDS (werk11, 5.12.; Gebot 7: Kosten an Schirm und Änderung): jeder Griff des Leitstands — Zeichnen, Puls,
    // jede Nachricht des Raums (stamm/netz-p2p.js) — misst seine Zeit EINMAL am äußersten Ruf (ein Zeichnen im Puls zählt nicht
    // doppelt) und legt sie in den Ring der letzten 10 s (`state.werkstatt.kosten`, Uhr `performance.now` = die Uhr des Bild-Rings);
    // `_leistung` teilt die Summe durch die Bilder derselben 10 s
    _leitstandMiss(f) {
        if (this._leitstandTief) return f();
        this._leitstandTief = true;
        const t0 = performance.now();
        try {
            return f();
        } finally {
            this._leitstandTief = false;
            const jetzt = performance.now();
            const W = this.state.werkstatt || (this.state.werkstatt = {});
            const K = W.kosten || (W.kosten = { t: [], ms: [] });
            K.t.push(jetzt);
            K.ms.push(jetzt - t0);
            while (K.t.length > 512 || (K.t.length && K.t[0] < jetzt - 10000)) (K.t.shift(), K.ms.shift());
        }
    }

    _werkstattZeichne() {
        const W = this._werkstatt;
        if (!W || !W.leiste) return;
        this._werkstattEigen(W);
        // der Puls (Gesetz 5): ruft die Methode beim Namen (ein Tausch des Buchs gilt beim nächsten Puls); fällt sie mit einem
        // Rücktausch, endet er — das Buch, das sie wieder trägt, stellt ihn neu
        if (!W.puls)
            W.puls = setInterval(() => {
                if (typeof this._werkstattPuls === "function") return this._werkstattPuls();
                clearInterval(W.puls);
                W.puls = null;
            }, 5000);
        const B = this._werkstattBuch();
        W.buchZeichen = B ? B.zeichen : null;
        const offen = this.state.uiActiveDrawer === "werkstatt";
        this._werkstattHauptbuch(W, B);
        this._werkstattKacheln(W, B);
        this._werkstattLeitstand(W, B);
        // DIE REITER-LEISTE ZEICHNET NUR, WAS MAN SIEHT UND WAS SICH ÄNDERTE (werk11, Gebot 7): bei geschlossener Werkstatt ist sie leer
        // (sie ist dann unsichtbar), offen setzt sie ihre Knöpfe nur neu, wenn sich ihr Zeichen (vorn · Zahlen · Reiter) änderte
        const amR = (R) => (B && B.amReiter(R)?.reiter) || null;
        const sig = offen ? JSON.stringify([this._t("ui.werkstatt-werkbank"), W.vorn, B ? [B.konflikte.length, B.zeilen.length, B.geraete.length] : 0, [...W.reiter.values()].map((R) => [R.id, R.name, R.baum, R.macher, amR(R), !!R.rahmen, R.stumm | 0, R.kontextWeg ? R.kontext : 0]), (W.katalog || []).length]) : "zu"; // prettier-ignore
        if (sig === W.leisteSig && W.leiste.isConnected) return;
        W.leisteSig = sig;
        if (!offen) return void W.leiste.replaceChildren();
        const knopf = (vorn, inhalt, klick) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "werkstatt-tab" + (vorn ? " vorn" : "");
            b.setAttribute("role", "tab");
            b.setAttribute("aria-selected", vorn ? "true" : "false");
            b.append(...inhalt);
            b.addEventListener("click", klick);
            return b;
        };
        const span = (klasse, text) =>
            Object.assign(document.createElement("span"), { className: klasse, textContent: text });
        const teile = [
            knopf(offen && W.vorn === "werkbank", [span("", this._t("ui.werkstatt-werkbank"))], () =>
                this._werkstattVorne("werkbank")
            ),
        ];
        // die Ansichten des Hauptbuchs (`_werkstattHauptbuch`): „Bücher“ mit der Zahl der Konflikte, „Sitzungen“ mit der Zahl der Geräte
        if (B) {
            const k = B.konflikte.length;
            teile.push(knopf(offen && W.vorn === "buecher", [span("", this._t("ui.werkstatt-buecher")), span(k ? "rot" : "baum", k ? `${k} ⚠` : String(B.zeilen.length))], () => this._werkstattVorne("buecher"))); // prettier-ignore
            teile.push(knopf(offen && W.vorn === "sitzungen", [span("", this._t("ui.werkstatt-sitzungen")), span("baum", String(B.geraete.length))], () => this._werkstattVorne("sitzungen"))); // prettier-ignore
        }
        for (const R of W.reiter.values()) {
            const zu = span("zu", "×");
            zu.title = this._t("ui.schliessen");
            zu.addEventListener("click", (e) => (e.stopPropagation(), this._werkstattSchliesse(R.id)));
            // Zug und Urteil stehen im Hauptbuch beim Arbeiter dieses Reiters (seine Tür), nie am Reiter
            const r = amR(R);
            const b = knopf(offen && W.vorn === R.id, [span("", R.name), span("baum", R.baum ? `${R.macher ? R.macher + " · " : ""}${R.baum}` : this._t("ui.werkstatt-welt")), ...(r && r.zug != null ? [span("", this._t("ui.werkstatt-zug-n", { n: r.zug }))] : []), ...(r ? this._werkstattUrteil(r) : []), ...(R.rahmen ? [] : [span("ruht", this._t("ui.werkstatt-ruht"))]), ...(R.stumm > 0 ? [span("rot", this._t("ui.werkstatt-stumm"))] : []), ...(R.kontextWeg ? [span("rot", this._t("ui.werkstatt-kontext-weg", { n: R.kontext }))] : []), zu], () => this._werkstattVorne(R.id)); // prettier-ignore
            if (R.stumm > 0) b.classList.add("stumm");
            teile.push(b);
        }
        // „+“: ein Studio der Welt öffnen (die Studios mit Tor, `worlds/tor-ziele.json` — die Datei, die das Tor schon liest)
        const plus = document.createElement("select");
        plus.className = "werkstatt-tab";
        plus.setAttribute("aria-label", this._t("ui.werkstatt-studio-oeffnen"));
        const wahl = (text, wert) =>
            Object.assign(document.createElement("option"), { textContent: text, value: wert });
        plus.append(wahl("+", ""));
        for (const w of W.katalog || []) plus.append(wahl(w.split("/")[1], w));
        plus.addEventListener("focus", () => this._werkstattKatalog(), { once: true });
        plus.addEventListener("change", () => {
            const w = plus.value;
            if (w) this._werkstattOeffne({ id: "welt-" + w.split("/")[1], name: w.split("/")[1], welt: w, vorn: true });
        });
        teile.push(plus);
        W.leiste.replaceChildren(...teile);
    }

    // DIE METHODE IN DER KACHEL (studio2 6.12.; Schöpfer ≈ 13:46: „sobald morphkasten erstellt sieht man ihn, wie in meiner arbeit die
    // bilder oder diagramme, schritte erkennbar“). Die Wahl (rein): das Blatt des Buchstabens, in dem er steht — sonst sein Bild (R das
    // Studio-Auge, A das Spiel) — sonst sein jüngstes Blatt; { buchstabe, b } oder null
    // (kachel1) die Karte (A) ist ein Blatt wie die vier: sie steht, sobald die Tür sie trägt, und sie ist das jüngste
    _werkstattBlattWahl(S, bildDa) {
        const B = (S && S.blaetter) || {};
        if (S && B[S.buchstabe]) return { buchstabe: S.buchstabe, b: B[S.buchstabe] };
        if (bildDa) return null;
        const j = ["A", "K", "E", "P", "I"].find((x) => B[x]);
        return j ? { buchstabe: j, b: B[j] } : null;
    }

    // DAS BILD DER AUFGABE (kachel1, rein): das Bild des Arbeiters gehört zur Aufgabe, wenn es nach ihrem Beginn entstand (die Uhr des
    // Wächters an der Datei, `um`, gegen den Beginn an der Tür, `aufgabeUm`) — nur dieses steht neben einem Blatt; ein Bild einer
    // früheren Aufgabe stünde als Referenz neben einem fremden Pflichtenheft
    _werkstattBildFrisch(A, S) {
        const b = A && A.bild;
        if (!b || b.schwarz) return false;
        return !S || !Number.isFinite(S.aufgabeUm) || !Number.isFinite(b.um) || b.um >= S.aufgabeUm;
    }

    // die sechs Marken IPERKA: der Verlauf der Aufgabe hell, der Buchstabe, in dem er steht, hinterlegt (ALT gelb), der Rest leise
    // (platz5 A134) kein Blatt ist Pflicht: die rote Marke des fälligen Blatts (werk 15, `S.fehlt`) fiel mit ihrer Quelle in der Tür
    _werkstattMarken(S) {
        const m = Object.assign(document.createElement("span"), { className: "marken" });
        const jetzt = String(S.buchstabe || "").charAt(0);
        for (const b of "IPERKA") {
            const k = b === jetzt ? `jetzt${S.lang ? " lang" : ""}` : String(S.verlauf || "").includes(b) ? "war" : ""; // prettier-ignore
            m.append(Object.assign(document.createElement("span"), { className: k, textContent: b }));
        }
        return m;
    }

    // das Blatt als Tafel (scripts/lib/schritt.cjs `blattNorm`, gesiebt in stamm/netz-p2p.js `_werkBlattSieben`): Titel mit Summe,
    // Kopf, Zeilen; `mark` hinterlegt (Pfad des Kastens, Sieger des Nutzwerts, Forderung M) — im Soll-Ist grün, `rot` rot
    // (werk 15) `ort` Zeile 5 des Briefs — der Kopf des Pflichtenhefts und das Soll, gegen das das Soll-Ist rechnet: über I und K
    // JEDE STUFE IHR BILD (kachel1 7.12.; Schöpfer ≈ 18:15: „ein Nutzwertdiag bei E in den kacheln, das ist super … aber nichts
    // einheitliches bei I wie referenzbilder und quellen, Plan, Kontrolle, Auswertung“): EINE Form für alle sechs — Titel, das Bild der
    // Aufgabe links (`bild`, nur wenn es zur Aufgabe gehört, `_werkstattBildFrisch`), rechts die Zeichnung der Art, darunter EINE Fußzeile.
    // I die Forderungen mit Quelle und Referenz · P die Matrix mit dem Pfad als Linie (Zwicky 1966) · E die Tafel mit dem Sieger · K je
    // Größe ein Balken (Few 2006, Bullet Graph: Ist als schmaler Balken, vorher heller dahinter, das Soll als Querstrich) und die Runde
    // R1–K3 · A die Noten als Balken, die Lehre und das Journal der Stufen. Band: Tufte 1983, Small Multiples (dieselbe Form, gleiche
    // Achsen — der Blick vergleicht, statt zu lesen)
    _werkstattBlatt(buchstabe, b, ort, S = null, bild = null) {
        const el = (tag, klasse, text) => Object.assign(document.createElement(tag), { className: klasse || "", textContent: text == null ? "" : String(text) }); // prettier-ignore
        const titel = el(
            "div",
            "titel",
            `${buchstabe} ${this._werkstattBlattName(b.art)}${b.summe ? ` · ${b.summe}` : ""}`
        );
        const kopf0 = ort && (b.art === "pflichtenheft" || b.art === "sollist") ? [el("div", "ort", this._t("ui.werkstatt-ort", { ort }))] : []; // prettier-ignore
        const zeichnung =
            b.art === "morphkasten"
                ? this._werkstattKasten(b, el)
                : b.art === "sollist"
                  ? this._werkstattBalken(b, el)
                  : b.art === "karte"
                    ? this._werkstattKarte(b, el)
                    : this._werkstattBlattTafel(b, el);
        const fuss = this._werkstattFuss(b, S, el);
        if (!bild || !bild.src) return [...kopf0, titel, zeichnung, ...fuss];
        const leib = el("div", "leib");
        const img = Object.assign(document.createElement("img"), { className: "vorschau", decoding: "async", alt: "" }); // prettier-ignore
        img.src = bild.src;
        leib.append(img, zeichnung);
        return [...kopf0, titel, leib, ...fuss];
    }

    // die Tafel (I · E · das Gerät): Kopf und Zeilen, `mark` hinterlegt, `rot` rot
    _werkstattBlattTafel(b, el) {
        const an = (L, z, s) => L.some((p) => p[0] === z && p[1] === s);
        const gut = b.art === "sollist" ? "ja" : "mark";
        const t = Object.assign(document.createElement("table"), { className: b.art }); // die Breite der Spalten je Art (Stil-Blatt)
        const kopf = document.createElement("tr");
        for (const k of b.kopf || []) kopf.append(el("th", "", k));
        t.append(kopf);
        (b.zeilen || []).forEach((z, i) => {
            const tr = document.createElement("tr");
            z.forEach((c, j) =>
                tr.append(el("td", an(b.mark || [], i, j) ? gut : an(b.rot || [], i, j) ? "nein" : "", c))
            );
            t.append(tr);
        });
        return t;
    }

    // DER KASTEN ALS MATRIX (P): je Teilfunktion eine Zeile, je Lösung eine Zelle, der Pfad gold und als EINE Linie durch die
    // gewählten Zellen — Zwicky 1966: der Weg durch den Kasten ist die Lösung, Π der Zeilen die Zahl der Wege (im Titel)
    _werkstattKasten(b, el) {
        const n = Math.max(1, (b.kopf || []).length - 1);
        const zeilen = b.zeilen || [];
        const weg = new Set((b.mark || []).map((p) => `${p[0]}/${p[1]}`));
        const box = el("div", "kasten");
        box.style.gridTemplateColumns = `30% repeat(${n}, 1fr)`;
        zeilen.forEach((z, i) => {
            box.append(el("span", "tf", z[0]));
            for (let j = 1; j <= n; j++) box.append(el("span", weg.has(`${i}/${j}`) ? "weg" : z[j] ? "los" : "leer", z[j] || "")); // prettier-ignore
        });
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("viewBox", "0 0 100 100");
        svg.setAttribute("preserveAspectRatio", "none");
        const pfad = (b.mark || []).slice().sort((x, y) => x[0] - y[0]);
        const linie = document.createElementNS(NS, "polyline");
        linie.setAttribute("points", pfad.map(([i, j]) => `${(30 + ((j - 0.5) * 70) / n).toFixed(2)},${(((i + 0.5) * 100) / Math.max(1, zeilen.length)).toFixed(2)}`).join(" ")); // prettier-ignore
        svg.append(linie);
        const huelle = el("div", "kasten-huelle");
        huelle.append(svg, box); // die Linie hinter den Zellen: sie verbindet die goldenen, ohne ihre Schrift zu kreuzen
        return huelle;
    }

    // eine Zahl aus einem Wort der Methode (dieselbe Regel wie scripts/lib/schritt.cjs `blattZahl`: „≤ 33 ms“ → 33, „0,25“ → 0.25)
    _werkstattZahl(s) {
        const m = /-?\d[\d\s  ]*(?:[.,]\d+)?/.exec(String(s == null ? "" : s));
        return m ? Number(m[0].replace(/[\s  ]/g, "").replace(",", ".")) : NaN;
    }

    // EIN BALKEN JE GRÖSSE (K, Few 2006 Bullet Graph): die Spur bis zum größten der drei Beträge × 1,1, „vorher“ breit und hell
    // dahinter, „nachher“ schmal davor — grün im Soll, rot daneben (das Urteil der Tür, `mark`/`rot`), das Soll als Querstrich
    _werkstattBalken(b, el) {
        const box = el("div", "balken");
        const an = (L, i) => (L || []).some((p) => p[0] === i && p[1] === 3);
        (b.zeilen || []).forEach((z, i) => {
            const [g, soll, vor, nach] = z;
            const [s, v, n] = [soll, vor, nach].map((x) => this._werkstattZahl(x));
            const max = Math.max(1e-9, ...[s, v, n].filter(Number.isFinite).map(Math.abs)) * 1.1;
            const pct = (x) => `${Math.min(100, (Math.abs(x) / max) * 100).toFixed(1)}%`;
            const urteil = an(b.mark, i) ? "ja" : an(b.rot, i) ? "nein" : "";
            const spur = el("span", "spur");
            if (Number.isFinite(v)) spur.append(Object.assign(el("i", "vor"), { style: `width:${pct(v)}` }));
            if (Number.isFinite(n)) spur.append(Object.assign(el("i", `nach ${urteil}`), { style: `width:${pct(n)}` }));
            if (Number.isFinite(s)) spur.append(Object.assign(el("i", "soll"), { style: `left:${pct(s)}` }));
            const zeile = el("div", "bz");
            zeile.title = this._t("ui.werkstatt-blatt-balken-titel", { g, soll, vor: vor || "–", nach: nach || "–" });
            zeile.append(el("span", "bn", g), spur, el("span", `bw ${urteil}`, `${vor || "–"}→${nach || "–"}`), el("span", "bs", soll)); // prettier-ignore
            box.append(zeile);
        });
        return box;
    }

    // DIE KARTE (A): je Forderung aus I ihre Note 0–10 als Balken mit dem Ist — rot unter 5 (das Urteil der Tür, `rot`)
    _werkstattKarte(b, el) {
        const box = el("div", "balken karte");
        (b.zeilen || []).forEach((z, i) => {
            if (z[0] !== "N") return;
            const note = this._werkstattZahl(z[2]);
            const rot = (b.rot || []).some((p) => p[0] === i);
            const spur = el("span", "spur");
            if (Number.isFinite(note)) spur.append(Object.assign(el("i", `nach ${rot ? "nein" : "ja"}`), { style: `width:${Math.min(100, note * 10)}%` })); // prettier-ignore
            const zeile = el("div", "bz");
            zeile.title = this._t("ui.werkstatt-blatt-note-titel", { f: z[1], note: z[2], ist: z[3] || "" });
            zeile.append(el("span", "bn", z[1]), spur, el("span", `bw ${rot ? "nein" : "ja"}`, z[2]), el("span", "bs", z[3] || "")); // prettier-ignore
            box.append(zeile);
        });
        return box;
    }

    // DIE FUSSZEILE DER STUFE: I die Quelle (Autor Jahr · Zahl) und das Referenzbild — ohne Quelle rot beim Namen; K die Runde
    // R1 K1 R2 K2 R3 K3 (champion.md: die Tür zählt sie, `versuche`); A die Lehre und das Journal der Stufen als EIN Streifen (die
    // Minuten je Buchstabe an der Uhr der Tür, scripts/lib/schritt.cjs `stufenJetzt`)
    _werkstattFuss(b, S, el) {
        if (b.art === "pflichtenheft") {
            const q = b.quelle && b.quelle[0] ? b.quelle : null;
            const f = el("div", `fuss${q ? "" : " rot"}`, q ? `${this._t("ui.werkstatt-blatt-quelle")} ${q[0]} · ${q[1]}` : this._t("ui.werkstatt-blatt-fehlt", { b: "I", was: this._t("ui.werkstatt-blatt-quelle") })); // prettier-ignore
            if (b.referenz) f.append(el("span", "leise", ` · ${this._t("ui.werkstatt-blatt-referenz")} ${b.referenz}`));
            return [f];
        }
        if (b.art === "sollist" && S) {
            const n = Math.min(3, (S.versuche | 0) + 1);
            const jetzt = String(S.buchstabe || "");
            const hier =
                jetzt === "R" || jetzt === "K" ? (n - 1) * 2 + (jetzt === "K" ? 1 : 0) : jetzt === "A?" ? 6 : -1;
            const f = el("div", "fuss runde", `${this._t("ui.werkstatt-blatt-runde")} `);
            ["R1", "K1", "R2", "K2", "R3", "K3"].forEach((r, i) => f.append(el("span", i === hier ? "jetzt" : i < hier ? "war" : "", r))); // prettier-ignore
            if (jetzt === "A?") f.append(el("span", "rot", " A?"));
            return [f];
        }
        if (b.art === "karte") {
            const aus = [];
            if (b.lehre) aus.push(el("div", "fuss lehre", `${this._t("ui.werkstatt-blatt-lehre")}: ${b.lehre}`));
            // das Journal des Transkripts (s und Tokens je Stufe, `b.journal`) — sonst die Uhr der Tür (`S.stufen`, nur s)
            const J = Array.isArray(b.journal) && b.journal.length ? b.journal : null;
            const st = J ? Object.fromEntries(J.map((j) => [j[0], j[1]])) : (S && S.stufen) || {};
            const tok = J ? Object.fromEntries(J.map((j) => [j[0], j[2]])) : {};
            const summe = "IPERKA".split("").reduce((s, x) => s + (st[x] || 0), 0);
            if (summe > 0) {
                const streifen = el("div", "journal");
                for (const x of "IPERKA") {
                    if (!st[x]) continue;
                    const min = Math.round(st[x] / 60);
                    const k = tok[x] ? ` · ${Math.round(tok[x] / 1000)} k` : "";
                    const t = Object.assign(el("span", `j-${x}`, `${x} ${min}′${k}`), { title: `${x} ${min} min${k}` });
                    t.style.flexGrow = String(st[x]);
                    streifen.append(t);
                }
                streifen.title = `Σ ${Math.round(summe / 60)} min`;
                aus.push(streifen);
            }
            return aus;
        }
        return [];
    }

    // der Name eines Blatts (wörtlich gelesen, damit jede Zeile der Sprache ihren Leser trägt — diag-sprache)
    _werkstattBlattName(art) {
        const n = {
            pflichtenheft: this._t("ui.werkstatt-blatt-pflichtenheft"),
            morphkasten: this._t("ui.werkstatt-blatt-morphkasten"),
            nutzwert: this._t("ui.werkstatt-blatt-nutzwert"),
            sollist: this._t("ui.werkstatt-blatt-sollist"),
            karte: this._t("ui.werkstatt-blatt-karte"),
            bild: this._t("ui.werkstatt-blatt-bild"),
            geraet: this._t("ui.werkstatt-blatt-geraet"),
        };
        return n[art] || art;
    }

    // (kachel1) „R ohne Bild“ (in R kein Bild dieser Aufgabe) — (platz5 A134) die Blatt-Pflichten „I ohne Pflichtenheft · P ohne
    // Morphkasten · E ohne Nutzwert · K ohne Soll-Ist · A ohne Karte“ fielen: geschuldet ist allein das Bild
    _werkstattFehlt(fehlt) {
        const art = { R: "bild" };
        return [...String(fehlt || "")].map((b) => this._t("ui.werkstatt-blatt-fehlt", { b, was: this._werkstattBlattName(art[b]) })).join(" · "); // prettier-ignore
    }

    // das Urteil eines Zugs (Hauptbuch `reiter`): „GRÜN 16,7 s“ grün oder rot, ohne Urteil nichts
    _werkstattUrteil(r, lebt = true) {
        if (!r || !r.urteil) return [];
        // ein rotes Urteil ohne lebenden Arbeiter ist ein Datum, kein Alarm: grau (ISA-101)
        const s = Object.assign(document.createElement("span"), {
            className: r.urteil === "ROT" ? (lebt ? "rot" : "leise") : "gruen",
        });
        s.textContent = `${this._werkstattUrteilWort(r.urteil)}${r.s != null ? ` ${String(r.s).replace(".", ",")} s` : ""}`;
        return [s];
    }

    // das Wort eines Urteils (das Protokoll spricht GRÜN/ROT, der Spieler seine Sprache); ohne Urteil „–“
    _werkstattUrteilWort(u) {
        if (!u) return "–";
        return u === "ROT" ? this._t("ui.werkstatt-urteil-rot") : u === "GRÜN" ? this._t("ui.werkstatt-urteil-gruen") : String(u); // prettier-ignore
    }

    // die Dauer in Worten der Uhr (Sekunden → „12 s“, „4 min“, „2 h“); ohne Zahl „–“
    _werkstattAlter(s) {
        if (s == null) return "–";
        return s < 90 ? `${s} s` : s < 5400 ? `${Math.round(s / 60)} min` : `${Math.round(s / 3600)} h`;
    }

    // DIE ANSICHTEN DES HAUPTBUCHS IN DER WERKSTATT (Reiter „Bücher“ und „Sitzungen“ der Leiste; Quelle `_werkstattBuch`):
    // „Bücher“ — das Auscheck-Buch: je Zeile Buch · wer · Gerät · seit · letzter Zug/Urteil, die Konflikte oben und rot (Perforce
    // `p4 opened -a`); „Sitzungen“ — je Gerät seine Sitzung (Meister oder Slave, Tür, Kopf, zuletzt gehört) mit ihren Arbeitern
    // (Baum · Zweig · Akt · Reiter · Bücher). Eine Fläche in der Bühne wie ein Rahmen (vorn heißt sichtbar); gezeichnet nur, wenn
    // sie vorn steht — die Welt ruht dabei nicht (es zeichnet kein Studio)
    _werkstattHauptbuch(W, B) {
        const ansicht = this.state.uiActiveDrawer === "werkstatt" && (W.vorn === "buecher" || W.vorn === "sitzungen") ? W.vorn : null; // prettier-ignore
        if (!W.buch) {
            if (!ansicht) return;
            W.buch = Object.assign(document.createElement("section"), { className: "werkstatt-buch" });
            W.buehne.appendChild(W.buch);
        }
        W.buch.classList.toggle("vorn", !!ansicht);
        if (!ansicht) return;
        const el = (tag, klasse, text) => {
            const e = document.createElement(tag);
            if (klasse) e.className = klasse;
            if (text != null) e.textContent = text;
            return e;
        };
        const zeile = (zellen, klasse) => {
            const tr = el("tr", klasse);
            for (const z of zellen) tr.append(typeof z === "string" ? el("td", "", z) : z);
            return tr;
        };
        const td = (...kinder) => {
            const t = el("td");
            t.append(...kinder);
            return t;
        };
        const tabelle = (koepfe, zeilen) => {
            const t = el("table");
            const kopf = el("tr");
            for (const k of koepfe) kopf.append(el("th", "", k));
            t.append(el("thead"), el("tbody"));
            t.tHead.append(kopf);
            t.tBodies[0].append(...zeilen);
            return t;
        };
        const zug = (r) => td(...(r ? [el("span", "", `${r.studio || ""}${r.zug != null ? ` · ${this._t("ui.werkstatt-zug-n", { n: r.zug })} ` : " "}`), ...this._werkstattUrteil(r)] : [el("span", "leise", "–")])); // prettier-ignore
        const teile = [];
        if (!B || !B.geraete.length) {
            // DER VERLORENE RAUM (takt 11): schweigt der Signal-Dienst (`raum.fehler`, netz-p2p `_werkRaum`), sagt es das Buch — nie „noch kein Gerät“
            teile.push(el("p", "leise", this._werkstattRaumTot(B) || this._t("ui.werkstatt-buch-leer")));
        } else if (ansicht === "buecher") {
            const geraeteN = B.geraete.length;
            teile.push(el("h3", "", `${this._t("ui.werkstatt-buecher")} · ${B.zeilen.length} · ${this._t("ui.werkstatt-konflikte")} ${B.konflikte.length} · ${this._t("ui.werkstatt-geraete")} ${geraeteN}`)); // prettier-ignore
            const zeilen = B.zeilen.map(
                (z) =>
                zeile([td(el("span", z.konflikt ? "rot" : "", z.buch)), z.wer, td(el("span", "", z.geraet), el("span", "leise", ` ${this._t(z.rolle === "meister" ? "ui.werkstatt-meister-kurz" : "ui.werkstatt-slave-kurz")}`)), this._werkstattAlter(z.seitS), zug(z.reiter)], (z.konflikt ? "konflikt" : "") + (z.alt ? " alt" : "")) // prettier-ignore
            );
            teile.push(tabelle([this._t("ui.werkstatt-buch"), this._t("ui.werkstatt-wer"), this._t("ui.werkstatt-geraet"), this._t("ui.werkstatt-seit"), this._t("ui.werkstatt-zug")], zeilen)); // prettier-ignore
        } else {
            for (const G of B.geraete) {
                teile.push(el("h3", G.alt ? "alt" : "", `${G.name} · ${this._t(G.rolle === "meister" ? "ui.werkstatt-meister" : "ui.werkstatt-slave")}${G.tuer != null ? ` · ${this._t("ui.werkstatt-tuer-n", { n: G.tuer })}` : ""}${G.kopf ? ` · ${G.kopf}` : ""} · ${this._t("ui.werkstatt-gehoert")} ${this._werkstattAlter(G.gehoertS)}${G.alt ? ` · ${this._t("ui.werkstatt-alt")}` : ""}`)); // prettier-ignore
                const zeilen = G.arbeiter.map(
                    (A) =>
                    zeile([td(el("b", A.konflikt ? "rot" : "", A.name)), td(el("span", "", A.baum || "–"), el("span", "leise", A.zweig ? ` ${A.zweig}` : "")), A.akt && A.akt.was ? A.akt.was : this._werkstattAlter(A.aktivS), zug(A.reiter), td(...A.buecher.map((b, i) => el("span", b.konflikt ? "rot" : "", (i ? " · " : "") + b.buch)))], A.konflikt ? "konflikt" : "") // prettier-ignore
                );
                teile.push(tabelle([this._t("ui.werkstatt-wer"), this._t("ui.werkstatt-baum"), this._t("ui.werkstatt-akt"), this._t("ui.werkstatt-zug"), this._t("ui.werkstatt-buecher")], zeilen)); // prettier-ignore
            }
        }
        W.buch.replaceChildren(...teile);
    }

    // DER LEITSTAND DER WERKSTATT (Schöpfer 5.12.: „das gute an der kacheln ist das ich hier alles sehe. Sehe die drei welten und was
    // darunter passiert … sobald eine kachel aktiv wird, vergrössert sie sich … viel platz aktuell für listeneinträge die sowieso keine
    // vorschau halten“). Bänder: Regie-Multiviewer (Ross MultiViewer: je Quelle EINE Box mit Bild, die Beschriftung AN der Box, der
    // Tally-Rahmen rot = auf Sendung); ISA-101 (High-Performance-HMI: Farbe NUR für das Abnorme, Ruhiges grau und klein, Ebene 1
    // Übersicht → 2 Einheit → 3 Detail). Am rechten Rand, an JEDEM Gerät gleich: je Arbeiter MIT Bild EINE Kachel — das Bild mit EINER
    // Zeile darauf (Arbeiter · Studio · Zug · Urteil); der Welt-Kopf jedes Geräts steht EINMAL, in der Liste (`_werkstattLeitstand`).
    // Das Bild reist verkleinert durch den Raum (`_werkBlatt`, der Wächter jedes Geräts) — dieselbe Quelle am eigenen und am fremden
    // Gerät. AKTIV = SICHTBAR (werk 13): ein neues Bild (ein neuer Zug) zeigt die Kachel 4 Pulse (≈ 20 s) lang; ein roter Zug bleibt
    // mit rotem Rahmen bis zum nächsten Bild; höchstens ZWEI, die jüngsten, in der Reihe des Buchs. Klick → sein Reiter vorn, sonst
    // bleibt sie 4 Pulse („folgen“, auch aus der Liste). EINE KACHEL, DIE KEINER SIEHT, KOSTET NICHTS (werk11, Gebot 7; Band Grafana:
    // ein Panel fragt nur im Sichtfeld ab): zugeklappt, unter der offenen Werkstatt oder weichend setzt sie kein Bild; sie fasst einen
    // Knoten nur an, wenn sich sein Text, sein Bild oder seine Klasse änderte
    _werkstattKacheln(W, B) {
        if (typeof document === "undefined") return;
        // das Stil-Blatt neu nur nach einem Tausch des Buchs (die Methode ist dann eine andere) — kein Text von 6 KB je Zeichnen
        if (W.stilFn !== this._werkstattStil) {
            W.stilFn = this._werkstattStil;
            const stil = this._werkstattStil();
            if (W.stil !== stil) W.blatt.replaceSync((W.stil = stil));
        }
        if (!W.kacheln || !W.kacheln.isConnected) {
            W.kacheln = document.createElement("aside");
            W.kacheln.id = "werkstatt-kacheln";
            document.body.appendChild(W.kacheln);
        }
        // DER GRIFF: die Spalte ein- und ausklappen (die Wahl hält die Werkstatt, `W.zu`, über Tausch und Ankunft)
        if (!W.griffKnopf) {
            W.griffKnopf = Object.assign(document.createElement("button"), { type: "button", className: "griff" });
            W.griffKnopf.addEventListener("click", () => ((W.zu = !W.zu), this._werkstattZeichneLeiste()));
        }
        const setze = (el, kinder) => {
            const c = el.children;
            if (c.length !== kinder.length || kinder.some((k, i) => c[i] !== k)) el.replaceChildren(...kinder);
        };
        const mitBild = B ? B.arbeiter.filter((A) => A.bild && !A.bild.schwarz).length : 0;
        const griff = W.zu ? `◀ ${mitBild}` : "▶";
        if (W.griffKnopf.textContent !== griff) W.griffKnopf.textContent = griff;
        W.kacheln.classList.toggle("zu", !!W.zu);
        const da = !!(B && B.geraete.length);
        // DER VERLORENE RAUM VORN (takt 11; Koordinator 6.12.: 18:28–18:37 leerten sich die Spalten aller Geräte still, als der
        // Signal-Dienst starb): ohne Geräte, aber mit dem Fehler des Raums, steht die Spalte und sagt ihn in EINER Zeile
        const tot = !da && this._werkstattRaumTot(B);
        if (W.kacheln.hidden !== !(da || tot)) W.kacheln.hidden = !(da || tot);
        if (tot) {
            const z =
                W.raumTotZeile ||
                (W.raumTotZeile = Object.assign(document.createElement("p"), { className: "raum-tot" }));
            if (z.textContent !== tot) z.textContent = tot;
            return void setze(W.kacheln, [W.griffKnopf, z]);
        }
        if (!da || W.zu || document.body.classList.contains("werkstatt-offen")) return void setze(W.kacheln, [W.griffKnopf]); // prettier-ignore
        const je = W.kachelJe || (W.kachelJe = new Map());
        const span = (klasse, text) =>
            Object.assign(document.createElement("span"), { className: klasse, textContent: text });
        const kurzName = (g) =>
            String(g)
                .replace(/^(DESKTOP|LAPTOP)-/, "")
                .slice(0, 8);
        const reiterVon = new Map();
        for (const R of W.reiter.values()) {
            const A = B.amReiter(R);
            if (A) reiterVon.set(A, R);
        }
        const schlag = W.schlag | 0;
        const hier = new Set();
        const kacheln = [];
        for (const G of B.geraete) {
            for (const A of G.arbeiter) {
                // EIN SCHWARZES BILD IST KEIN BILD (werk 12): die Kachel fällt ganz, das Wort „Bild schwarz“ steht in der Zeile des
                // Arbeiters in der Liste (`_werkstattLeitstand`). DER STAND DER METHODE (studio2 6.12., Schöpfer ≈ 13:46: „in der kachel
                // der macher, ihren aktuellen stand anzeigen, sobald morphkasten erstellt sieht man ihn“): ein lebender Macher mit Schritt
                // hat immer eine Kachel — sein Blatt (`_werkstattBlattWahl`) oder sein Bild, die sechs Marken IPERKA in der Zeile
                const bildDa = !!(A.bild && !A.bild.schwarz);
                // DIE STUFE (werk 14, scripts/lib/schritt.cjs `kachelStufe`, über Tür und Wächter): klein · orange · rot · wartet — ein
                // Stiller, dessen Kachel rot steht, bleibt sichtbar (still heißt rot, nie unsichtbar)
                const stufe = A.schritt && A.schritt.kachel ? A.schritt.kachel.stufe : null;
                const S = A.schritt && (A.lebt || stufe === "rot") ? A.schritt : null;
                if (!bildDa && !S) continue;
                const schluessel = `${G.name}/${A.name}`;
                hier.add(schluessel);
                let K = je.get(schluessel);
                if (!K || !K.img || !K.tafel) {
                    // eine Kachel älterer Fassung (heißer Tausch) entsteht neu
                    K = { el: document.createElement("button"), flaeche: document.createElement("div"), img: document.createElement("img"), tafel: document.createElement("div"), zeile: document.createElement("div"), sum: null, aktiv: 0, bis: -1 }; // prettier-ignore
                    K.el.type = "button";
                    K.el.className = "werkstatt-kachel";
                    K.flaeche.className = "flaeche";
                    K.tafel.className = "tafel";
                    K.zeile.className = "zeile";
                    Object.assign(K.img, { alt: A.name, decoding: "async" });
                    K.flaeche.append(K.img, K.tafel, K.zeile);
                    K.el.append(K.flaeche);
                    je.set(schluessel, K);
                }
                const r = A.reiter;
                // was die Fläche zeigt: das Blatt des Buchstabens, in dem er steht — sonst sein Bild — sonst sein jüngstes Blatt
                // (kachel1) neben dem Blatt steht nur das Bild DIESER Aufgabe (`_werkstattBildFrisch`); ein älteres weicht dem Blatt
                const bildFrisch = bildDa && this._werkstattBildFrisch(A, S);
                const wahl = this._werkstattBlattWahl(S, bildFrisch);
                K.blatt = wahl ? wahl.b : null;
                const bz = wahl ? JSON.stringify([wahl.buchstabe, wahl.b, S && S.ort]) : "";
                if (K.bz !== bz) {
                    // ein neues Blatt ist ein neuer Schritt der Methode: die Kachel wird aktiv wie bei einem neuen Bild
                    if (K.bz !== undefined && bz) [K.aktiv, K.bis] = [++W.griff, schlag + 4];
                    K.bz = bz;
                }
                // gezeichnet wird, wenn sich Blatt, Bild, Runde oder eine abgeschlossene Stufe des Journals ändert — die laufende Stufe
                // zählt erst bei ihrem Wechsel (sonst zeichnete die Karte jeden Puls neu); nie ein Grund, die Kachel aktiv zu stellen
                const st = S && S.stufen ? Object.fromEntries(Object.entries(S.stufen).filter(([x]) => x !== String(S.buchstabe).charAt(0))) : 0; // prettier-ignore
                const tz = wahl ? JSON.stringify([bz, bildFrisch ? A.bild.sum : 0, S ? [S.buchstabe, S.versuche] : 0, wahl.b.art === "karte" ? st : 0]) : ""; // prettier-ignore
                if (K.tz !== tz) {
                    K.tz = tz;
                    K.tafel.replaceChildren(...(wahl ? this._werkstattBlatt(wahl.buchstabe, wahl.b, S && S.ort, S, bildFrisch ? A.bild : null) : [])); // prettier-ignore
                }
                // ein neues Bild ist ein neuer Zug: die Kachel wird aktiv (das erste Bild nach dem Laden zählt nicht — nur ein roter Zug);
                // das Bild setzt nur die gezeigte Kachel (unten), eine weichende dekodiert nichts
                if (bildDa && K.sum !== A.bild.sum) {
                    if (K.sum !== null) [K.aktiv, K.bis] = [++W.griff, schlag + 4];
                    K.sum = A.bild.sum;
                }
                // DER INHALT IST FRISCH (werk 14; Schöpfer 6.12. ≈ 20:52: „nach 1min der letzten aktualisierung minimiert es sich“): ein
                // neues Bild, Blatt, eine neue Zeile oder ein neuer Buchstabe hält die Kachel `frischMs` groß (die Frist reist mit der
                // Stufe, scripts/lib/schritt.cjs KACHEL) — gemessen an der Uhr des Buchs ab ANKUNFT (der Stand reist bis 75 s), beim
                // ersten Sehen ab dem letzten Lebenszeichen; danach steht sie als EINE Zeile
                const KS = S && S.kachel;
                const inhalt = JSON.stringify([bildDa ? A.bild.sum : 0, bz, S ? [S.buchstabe, S.zeile] : 0]);
                if (K.inhalt !== inhalt) {
                    if (KS && Number.isFinite(B.jetzt))
                        K.frischBis = (K.inhalt === undefined ? KS.um : B.jetzt) + KS.frischMs;
                    K.inhalt = inhalt;
                }
                K.stufe = KS ? KS.stufe : null;
                K.frisch = !!KS && B.jetzt < K.frischBis;
                K.src = bildDa && !K.blatt ? A.bild.src : null;
                K.zugRot = !!(r && r.urteil === "ROT" && A.lebt); // rot und groß nur, solange jemand handeln kann
                K.slave = !!((r && r.studio && A.lebt) || S); // ein lebender Slave, ein Macher mit Schritt: seine Kachel steht auch in Ruhe
                K.bildUm = bildDa ? A.bild.um || 0 : 0;
                K.el.classList.toggle("blatt", !!K.blatt);
                K.el.classList.toggle("nur-zeile", !K.blatt && !K.src);
                if (K.zugRot && !K.aktiv) K.aktiv = ++W.griff;
                const R = reiterVon.get(A) || null;
                K.el.onclick = () => (R ? this._werkstattVorne(R.id) : this._werkstattFolge(W, schluessel));
                // KEINE KACHEL IST WORTLOS SCHWARZ (fluss 24; zwei schwarze Kacheln ohne Wort am Leitstand 5.12.): verlor der Rahmen dieses
                // Reiters seinen Kontext (`_werkstattKontext`), sagt die Kachel es mit Zahl; maß der Wächter das Bild schwarz (`schwarz`
                // im Blatt, dasselbe Maß wie der Blick), sagt sie „Bild schwarz“ — rot, denn beides verlangt Handlung
                const wunde = R && R.kontextWeg ? this._t("ui.werkstatt-kontext-weg", { n: R.kontext | 0 }) : null;
                // DIE ZEIT STEHT IN DER KACHEL (werk 14; Schöpfer: „die zeiten in den kacheln statt überfüllt in der masterliste“):
                // Buchstabe · Name · im Schritt · gesamt (volle Minuten — die Zeile entsteht nur neu, wenn eine Minute umschlägt) · die
                // Ursache des Wartens · die letzte Zeile; die Zeit ab dem Eintrag der Tür, an der Uhr des Buchs
                const seit = (um, s) => (Number.isFinite(um) && Number.isFinite(B.jetzt) ? Math.max(0, Math.round((B.jetzt - um) / 1000)) : s); // prettier-ignore
                const minute = (s) => (s == null ? "–" : s < 60 ? this._t("ui.werkstatt-jetzt") : this._werkstattAlter(60 * Math.floor(s / 60))); // prettier-ignore
                const zeit = S ? this._t("ui.werkstatt-kachel-zeit", { schritt: minute(seit(S.schrittUm, S.seitSchritt)), gesamt: minute(seit(S.aufgabeUm, S.seitAufgabe)) }) : ""; // prettier-ignore
                const wartet =
                    KS && KS.stufe === "wartet" ? this._t("ui.werkstatt-kachel-wartet", { was: KS.wartet || "?" }) : "";
                // DAS FEHLENDE BILD BEIM NAMEN (kachel1): ein Macher (Name mit Ziffer, dieselbe Regel wie die Tür) in R ohne Bild dieser
                // Aufgabe steht rot, ein Brief ohne fünf Zeilen „ohne Ort“ — (platz5 A134) kein Blatt ist Pflicht, die Blatt-Marken fielen
                // (platz6 A124) nur wo ein Bild geschuldet ist: eine Zeile ohne Welt und ohne Studio (scripts/lib/schritt.cjs
                // `bildGeschuldet`, die Tür nennt `bildSchuld: false`) zeigt in R ihr Blatt ohne Rot
                const fehltB = S && /\d$/.test(A.name) && S.buchstabe === "R" && S.bildSchuld !== false && !bildFrisch ? "R" : ""; // prettier-ignore
                const fehlt = fehltB ? this._werkstattFehlt(fehltB) : "";
                const ohneOrt = S && S.ort === "" ? this._t("ui.werkstatt-ort-fehlt") : "";
                // DIE MAPPE JE MACHER (netz1 8.12., scripts/lib/mappe.cjs): ab der Zwischenpräsentation (R · K · A im Verlauf) liegt seine Abgabe als
                // EINE Seite im Blatt-Ort des Geräts — die Kachel nennt sie beim Namen (`werkbank.cjs mappe <macher>` zeichnet sie neu)
                const mappe = S && /\d$/.test(A.name) && /[RKA]/.test(S.verlauf || "") ? this._t("ui.werkstatt-mappe", { datei: `${A.name}-mappe.png` }) : ""; // prettier-ignore
                // DIE TÜR DES MACHERS (tuer1, scripts/lib/schritt.cjs `schrittBild` heim): „OMEN :4851“ — seine Heim-Tür aus dem Brief —
                // oder „← Radeon“ an der Tür, die ein Rufer eines anderen Geräts über den Raum erreicht; ein Datum, kein Satz der Tafel
                const heim = S && typeof S.heim === "string" ? S.heim.replace(/^Raum ← /, "← ") : "";
                const zz = JSON.stringify([A.konflikt, A.name, heim, r ? [r.studio, r.zug, r.urteil, r.s] : 0, A.lebt || S ? 0 : this._werkstattAlter(A.aktivS), wunde, S ? [S.buchstabe, S.verlauf, S.lang, S.zeile] : 0, zeit, wartet, fehlt, ohneOrt, mappe]); // prettier-ignore
                if (K.zz !== zz) {
                    K.zz = zz;
                    K.zeile.replaceChildren(...(S ? [this._werkstattMarken(S)] : []), span(A.konflikt ? "rot" : "", A.name), ...(heim ? [span("", ` · ${heim}`)] : []), span("", r ? ` · ${r.studio || ""}${r.zug != null ? ` · ${this._t("ui.werkstatt-zug-n", { n: r.zug })}` : ""} ` : ""), ...this._werkstattUrteil(r, A.lebt), ...(A.lebt || S ? [] : [span("", ` · ${this._werkstattAlter(A.aktivS)}`)]), ...(wunde ? [span("rot", ` · ${wunde}`)] : []), ...(zeit ? [span("zeit", ` · ${zeit}`)] : []), ...(wartet ? [span("wartet", ` · ${wartet}`)] : []), ...(fehlt ? [span("rot", ` · ${fehlt}`)] : []), ...(ohneOrt ? [span("rot", ` · ${ohneOrt}`)] : []), ...(mappe ? [span("", ` · ${mappe}`)] : []), ...(S && S.zeile ? [span("leise", ` · ${S.zeile}`)] : [])); // prettier-ignore
                }
                const titel = `${A.name} · ${G.name} · ${A.baum || ""}${A.zweig ? " " + A.zweig : ""}${S && S.zeile ? `\n${S.buchstabe} ${S.zeile}` : ""}${S && S.ort ? `\n${this._t("ui.werkstatt-ort", { ort: S.ort })}` : ""}${fehlt ? `\n${fehlt}` : ""}${KS && KS.stufe !== "klein" ? `\n${KS.stufe}: ${this._t("ui.werkstatt-kachel-still", { zeit: this._werkstattAlter(KS.stillS) })}` : ""}${S && S.tuer && S.tuer.frageS > 0 ? `\n${this._t("ui.werkstatt-tuer-s", { s: S.tuer.frageS })}` : ""}\n${A.buecher.map((x) => x.buch).join("\n")}`; // prettier-ignore
                if (K.el.title !== titel) K.el.title = titel;
                K.el.classList.toggle("konflikt", A.konflikt);
                K.el.classList.toggle("zugrot", K.zugRot);
                for (const s of ["orange", "rot", "wartet"]) K.el.classList.toggle(`stufe-${s}`, K.stufe === s);
                K.el.classList.toggle("stumm", K.stufe !== "rot" && (A.alt || !A.lebt || !!(R && R.stumm > 0)));
                kacheln.push(K);
            }
            // DAS GERÄT ALS KACHEL AM MEISTER (werk 16; Schöpfer 6.12. ≈ 22:10: „beim mastergerät eine kachel der slave-werkzeugkasten,
            // welche bei änderungen auch maximieren, wie bei den anderen wieder minimieren“): je Gerät, das der Wächter des Meisters hört
            // (scripts/lib/schritt.cjs `geraetKachel`, nur im Stand des Meisters), EINE Kachel — der Werkzeugkasten als Tafel, groß
            // `frischMs` nach jeder Änderung ihres Inhalts, sonst EINE Zeile; dieselbe Stufe färbt sie (unter Deckel, still, taub, offline;
            // „wartet“ mit dem Grund, wenn der Haushalt drosselt)
            for (const D of G.geraete || []) {
                const schluessel = `geraet/${D.name}`;
                hier.add(schluessel);
                let K = je.get(schluessel);
                if (!K || !K.geraet) {
                    K = { geraet: true, el: document.createElement("button"), flaeche: document.createElement("div"), img: document.createElement("img"), tafel: document.createElement("div"), zeile: document.createElement("div"), sum: null, aktiv: 0, bis: -1 }; // prettier-ignore
                    K.el.type = "button";
                    K.el.className = "werkstatt-kachel geraet";
                    K.flaeche.className = "flaeche";
                    K.tafel.className = "tafel";
                    K.zeile.className = "zeile";
                    K.flaeche.append(K.img, K.tafel, K.zeile);
                    K.el.append(K.flaeche);
                    je.set(schluessel, K);
                }
                const anlass = (D.anlass || []).map((a) => a.text).join(" · ");
                // der Inhalt ohne das p95 (es zittert in jedem Takt): Stufe, Anlässe, Macher, Folge, Landung, rote Macher
                const inhalt = JSON.stringify([D.stufe, (D.anlass || []).map((a) => [a.art, a.stufe]), (D.zeilen || []).filter((z) => z[0] !== "p95")]); // prettier-ignore
                if (K.inhalt !== inhalt) {
                    if (Number.isFinite(B.jetzt)) K.frischBis = B.jetzt + (D.frischMs || 60e3);
                    K.inhalt = inhalt;
                }
                const tz = JSON.stringify([D.zeilen, D.rot, anlass]);
                if (K.tz !== tz) {
                    K.tz = tz;
                    K.blatt = { art: "geraet", kopf: [], zeilen: D.zeilen || [], mark: [], rot: (D.rot || []).map((i) => [i, 1]), summe: anlass }; // prettier-ignore
                    K.tafel.replaceChildren(...this._werkstattBlatt(kurzName(D.name), K.blatt, null));
                    K.zeile.replaceChildren(span(D.stufe === "rot" ? "rot" : "", kurzName(D.name)), span("leise", ` · ${anlass || this._t("ui.werkstatt-geraet-ruhig")} · ${(D.zeilen || []).slice(0, 3).map((z) => `${z[0]} ${z[1]}`).join(" · ")}`)); // prettier-ignore
                    K.el.title = `${D.name}\n${anlass}\n${(D.zeilen || []).map((z) => `${z[0]}: ${z[1]}`).join("\n")}`;
                }
                K.stufe = D.stufe === "klein" ? null : D.stufe;
                K.frisch = Number.isFinite(B.jetzt) && B.jetzt < K.frischBis;
                K.src = null;
                K.zugRot = false;
                K.slave = true;
                K.bildUm = 0;
                K.el.classList.add("blatt");
                for (const s of ["orange", "rot", "wartet"]) K.el.classList.toggle(`stufe-${s}`, K.stufe === s);
                K.el.onclick = () => this._werkstattFolge(W, schluessel);
                kacheln.push(K);
            }
        }
        for (const k of [...je.keys()]) if (!hier.has(k)) je.delete(k);
        // DIE KACHEL ERSCHEINT, WENN SIE ETWAS ZU SAGEN HAT (werk 13; Meister-Welt 6.12.: Welt-Kopf und Arbeiter standen links in der
        // Liste UND rechts als Kachel-Spalte — dieselbe Auskunft zweimal, 6,9 % des Bilds in Ruhe). Band Tobii (Dynamic HUD, Design-
        // Leitfaden): ein Element erscheint sofort, es weicht nach 2 s ohne Blick. Die Kopfzeile jedes Geräts steht EINMAL, in der Liste
        // (`_werkstattLeitstand`); hier stehen nur die aktiven Kacheln — ein neues Bild in den letzten 4 Pulsen, ein roter Zug eines
        // Lebenden, ein „folgen“ —, höchstens ZWEI, die jüngsten, in der Reihe des Buchs (kein Platz springt); in Ruhe nur der Griff
        // DIE KACHEL JEDES LEBENDEN SLAVES STEHT (studio1 6.12., Schöpfer: „auch sehe ich die slavekacheln hier auf der radeon nichtmehr“):
        // das Blatt eines Studios, dessen Macher lebt — gleich an welchem Gerät (OMEN und GTX reisen über `werk-blatt`) — steht in Ruhe
        // weiter; das Aktive (neues Bild, roter Zug) rückt nach oben. Höchstens KACHEL_HOECHSTENS (die Spalte trägt bei 1080 Zeilen vier)
        // Bild-Kacheln; ein Blatt zählt KACHEL_BLATT, eine Kachel jenseits des Maßes steht als Zeile mit den sechs Marken — jeder lebende
        // Macher mit Schritt bleibt sichtbar (studio2 6.12.: Methode-Stand an 0 von 9 laufenden Machern; am OMEN 3 Macher, 0 Kacheln)
        // GROSS NUR, WAS FRISCH IST (werk 14): ein frischer Inhalt (`K.frisch`), ein „folgen“ (4 Pulse) oder ein roter Zug eines Lebenden
        // steht groß — jede andere Kachel ist EINE Zeile (`eng`) und kostet keinen Platz; ROT und ORANGE stehen oben (Andon: die Leuchte
        // am Platz, die Hilfe verlangt, sieht man zuerst). Die Kachel eines lebenden Slaves steht weiter — als Zeile, groß nur frisch
        let platz = AnazhRealm.KACHEL_HOECHSTENS;
        const RANG = { rot: 0, orange: 1 };
        const juengste = kacheln
            .filter((x) => x.bis >= schlag || (x.zugRot && x.aktiv) || x.slave)
            .sort(
                (x, y) =>
                    (RANG[x.stufe] ?? 2) - (RANG[y.stufe] ?? 2) ||
                    y.aktiv - x.aktiv ||
                    (y.bildUm || 0) - (x.bildUm || 0)
            ) // prettier-ignore
            .filter((x) => {
                const gross = x.frisch || x.bis >= schlag || (x.zugRot && x.aktiv);
                const n = !gross ? 0 : x.blatt ? AnazhRealm.KACHEL_BLATT : x.src ? 1 : 0;
                x.eng = !gross || n > platz + 1e-9;
                if (!x.eng) platz -= n;
                return true;
            });
        const zeigen = kacheln.filter((K) => juengste.includes(K));
        for (const K of zeigen) {
            K.el.classList.toggle("eng", !!K.eng);
            if (K.src && !K.eng && K.img.getAttribute("src") !== K.src) K.img.src = K.src;
        }
        setze(W.kacheln, [W.griffKnopf, ...zeigen.map((K) => K.el)]);
    }

    // EBENE 1 — DIE WELT EINES GERÄTS in einer Zeile: Gerät · Rolle · Kopf der Linie · p95 ihrer Leiste · Folge · Arbeiter · rot
    // (Farbe nur für das Abnorme: die rote Folge, ein p95 über dem Band, die roten Arbeiter). DIE BILDZEIT HAT EINE QUELLE (werk11,
    // Gebot 4; der Kopf zeigte 208,8 ms, die Leiste zur selben Zeit 114 ms — der Kopf trug den Augenblick, den der Wächter je Minute
    // griff): am eigenen Gerät steht sie in der Leiste und der Kopf schweigt; ein fremdes Gerät nennt das p95 SEINER Leiste (sein
    // Wächter liest `_leistung` seiner Welt), rot über dem Profi-Band 33 ms (docs/roadmap.md §0.v1)
    _werkstattWeltKopf(G) {
        const d = document.createElement("div");
        d.className = "werkstatt-welt-kopf" + (G.alt ? " alt" : "");
        const s = (k, t) => Object.assign(document.createElement(k === "b" ? "b" : "span"), { className: k === "b" ? "" : k, textContent: t }); // prettier-ignore
        const w = G.welt || {};
        const rot = G.arbeiter.filter((A) => A.konflikt || (A.lebt && A.reiter && A.reiter.urteil === "ROT")).length;
        const folgeRot = w.folge === "ROT";
        const p95 = !G.eigen && Number.isFinite(w.p95) ? Math.round(w.p95) : null;
        // DER LEITSTAND NENNT SEINEN PREIS am Kopf des eigenen Geräts (`_leistung`.leitstand_ms), rot über LEITSTAND_BAND
        const L = G.eigen ? this._leistung() : null;
        const LB = AnazhRealm.LEITSTAND_BAND;
        const ls = L && L.leitstand_ms != null ? L.leitstand_ms : null;
        const lsRot = ls != null && (ls > LB.ms || L.leitstand_spitze_ms >= LB.griffMs);
        const lsKlasse = lsRot ? "ls rot" : "ls"; // eine Klasse, kein Wort (gate diag-sprache C liest jedes Literal in `append(`)
        const HD = AnazhRealm.HAUSHALT_DRITTEL;
        const anteilKlasse = G.anteil != null && Math.abs(G.anteil - HD.soll) > HD.band ? "hell" : ""; // über oder weit unter dem Drittel
        // der Deckel des Geräts (fluss 31, `werkbank.cjs haushalt deckel <n>`; Schöpfer 6.12.: Radeon 4 · OMEN 3 · GTX 1050 2): „n/d Arbeiter“, rot darüber
        const dk = G.haushalt && Number.isInteger(G.haushalt.deckel) ? G.haushalt.deckel : null;
        // (platz7, A20a (6)) DIE ARBEITER SIND DIE LEBENDEN PLÄTZE der Schlange (`werkSchlange` → scripts/lib/brief.cjs `schlangeHier`:
        // Brief, Leben, Landung, Heim-Ende) — dieselbe Zahl, die `brief koordinator` druckt; die Bäume des Wächters zählten „1/4“ bei zwei
        // lebenden. Trägt der Stand keine Schlange, steht „–“, nie die Zahl der Bäume; gezählt hat sie scripts/lib/brief.cjs `schlangeZahl`
        const nPl = G.schlange && G.schlange.zahl ? G.schlange.zahl.hier : null;
        // DER ZUSTAND UND DIE GLIEDER DER WELT (fluss 38; der Wächter des Geräts trägt sie aus `/akt` seiner Tür, scripts/werkbank.cjs
        // `weltZustand` · `gliederStand`): „steht“ schweigt (ISA-101), jedes andere Wort steht in der Zeile — tot und heilt rot, lädt,
        // schweigt hell; „ruht“ (ein Akt hält die Tür — der Alltag der Meister-Welt) nur im Titel; der Grund im Titel; dahinter die drei teuersten Glieder des Geräts (ms je Bild, Mittel der Sekunde)
        const Z = w.zustand && w.zustand.wort !== "steht" ? w.zustand : null;
        const zuWort = Z ? { lädt: "ui.werkstatt-zustand-laedt", heilt: "ui.werkstatt-zustand-heilt", tot: "ui.werkstatt-zustand-tot", schweigt: "ui.werkstatt-zustand-schweigt" }[Z.wort] : null; // prettier-ignore
        const zuKlasse = Z && (Z.wort === "tot" || Z.wort === "heilt") ? "rot" : "hell";
        const gl = (w.glieder || []).flatMap(([b, l]) => l.map(([g, ms]) => [g, ms, b])).sort((x, y) => y[1] - x[1]);
        const glZeile = gl
            .slice(0, 3)
            .map(([g, ms]) => `${g} ${ms.toFixed(1).replace(".", ",")}`)
            .join(" · ");
        // (platz5, A207) DIE ZEIT-TAFEL der Welt (stamm/dirigent-regler.js `zeitTafel`, der Wächter trägt sie): je Spalte ihre zwei
        // größten Zeilen, rot unter dem Band benannt ≥ 90 % (Unreal `stat unit`); die ganze Tafel im Titel
        const zt = w.zeitTafel && w.zeitTafel.grafik ? w.zeitTafel : null;
        const ztSp = (S) => S.zeilen.slice(0, 2).map((z) => `${z.name} ${z.ms.toFixed(1).replace(".", ",")}`).join(" ") + ` /${S.ms.toFixed(1).replace(".", ",")}`; // prettier-ignore
        const ztZeile = zt ? this._t("ui.werkstatt-zeit", { n: Math.round(100 * zt.n), gpu: ztSp(zt.grafik), cpu: ztSp(zt.prozessor) }) : null; // prettier-ignore
        d.append(s("b", G.name), s("", ` · ${this._t(G.rolle === "meister" ? "ui.werkstatt-meister-kurz" : "ui.werkstatt-slave-kurz")}${G.kopf ? ` · ${G.kopf.slice(0, 8)}` : ""}`), ...(p95 != null ? [s("", " · "), s(p95 > 33 ? "rot" : "", `p95 ${p95} ms`)] : []), ...(ls != null ? [s(lsKlasse, " · " + this._t("ui.werkstatt-leitstand-ms", { ms: ls.toFixed(2).replace(".", ",") }))] : []), s("", " · "), s(folgeRot ? "rot" : "", this._t("ui.werkstatt-folge-n", { urteil: this._werkstattUrteilWort(w.folge) })), s("", " · "), s(dk != null && nPl != null && nPl > dk ? "rot" : "", this._t("ui.werkstatt-arbeiter-n", { n: dk != null ? `${nPl ?? "–"}/${dk}` : nPl ?? "–" })), ...(G.anteil != null ? [s("", " · "), s(anteilKlasse, this._t("ui.werkstatt-haushalt-n", { n: Math.round(100 * G.anteil) }))] : []), ...(rot ? [s("rot", ` · ${this._t("ui.werkstatt-rot-n", { n: rot })}`)] : []), ...(zuWort ? [s("", " · "), s(zuKlasse, this._t(zuWort))] : []), ...(glZeile ? [s("", " · "), s("", this._t("ui.werkstatt-glieder", { liste: glZeile }))] : []), ...(ztZeile ? [s("", " · "), s(zt.n < 0.9 ? "rot" : "", ztZeile)] : [])); // prettier-ignore
        // das Alter des Stands nur, wenn das Gerät schweigt (ISA-101: das Normale schweigt) — so bleibt der Kopf derselbe Knoten
        const H = G.haushalt;
        d.title = `${G.name} · ${this._t("ui.werkstatt-tuer-n", { n: G.tuer ?? "–" })}${H ? ` · ${(H.usd || 0).toFixed(1)} $ / 5 h · ${(H.usdH || 0).toFixed(1)} $/h` : ""}${G.alt ? ` · ${this._t("ui.werkstatt-gehoert")} ${this._werkstattAlter(G.gehoertS)}` : ""}${nPl && G.schlange.plaetze ? `\n${G.schlange.plaetze.map((p) => `${p.macher} · ${(p.zeilen || []).join(" + ")}`).join("\n")}` : ""}${Z && Z.grund ? `
${Z.wort}: ${Z.grund}` : ""}${(w.glieder || []).map(([b, l]) => `
${b}: ${l.map(([g, ms]) => `${g} ${ms.toFixed(2)}`).join(" · ")}`).join("")}${zt && zt.text ? "\n" + zt.text.join("\n") : ""}`; // prettier-ignore
        return d;
    }

    // DER PREIS IM KOPF (`.ls`, `leitstand_ms`) ändert sich fast in jedem Puls: das Zeichen eines Kopfs sieht ihn nicht (sonst schriebe
    // der Preis des Leitstands den Leitstand neu — gemessen 5.12.: 50 Neubauten der Spalten in 20 s); er setzt nur seinen eigenen Text
    _werkstattKopfZeichen(el) {
        return el.className + "|" + el.title + "|" + el.innerHTML.replace(/<span class="ls[^"]*">[^<]*<\/span>/, "");
    }

    _werkstattKopfPreis(alt, neu) {
        const a = alt && alt.querySelector(".ls");
        const n = neu && neu.querySelector(".ls");
        if (!a || !n) return;
        if (a.textContent !== n.textContent) a.textContent = n.textContent;
        if (a.className !== n.className) a.className = n.className;
    }

    // „FOLGEN“ (Ebene 3, Figma: ein Klick auf eine Anwesenheit): die Kachel des Arbeiters wird groß, als jüngste
    _werkstattFolge(W, schluessel) {
        const K = W.kachelJe && W.kachelJe.get(schluessel);
        if (K) [K.aktiv, K.bis] = [++W.griff, (W.schlag | 0) + 4];
        if (W.zu) W.zu = false;
        this._werkstattZeichneLeiste();
        return !!K;
    }

    // DIE HAUPTBUCH-LISTE (Ebene 2, NUR am Meister-Gerät offen — ein Slave hält sie zugeklappt, ein Griff öffnet sie): am linken Rand
    // zwischen Statusleiste und Konsole je Arbeiter aller Geräte EINE Zeile (18 px), auch ohne Bild: Punkt (grau ruhig · hell regt sich
    // in 5 min · rot) · Name · Bücher gekürzt „+n“ · Zug/Urteil · regte sich vor … Oben die Konflikte (beide Halter in einer Zeile, eine
    // Gegenprobe mit der Landung, die sie zurückdrehen würde), dann je Gerät sein Welt-Kopf; Rot zuerst, Ruhiges grau.
    // Klick → sein Reiter vorn, sonst folgt die Kachel (`_werkstattFolge`). Wie die Kacheln (werk11): zugeklappt oder verdeckt baut sie
    // keine Zeile; offen setzt sie ihre Zeilen nur neu, wenn sich ihr Zeichen änderte — das Alter unter einer Minute heißt „jetzt“
    // (eine Uhr in Sekunden schriebe die Liste in jedem Puls neu, und keine Handlung hängt an ihr)
    _werkstattLeitstand(W, B) {
        if (typeof document === "undefined") return;
        if (!W.liste || !W.liste.isConnected) {
            W.liste = document.createElement("aside");
            W.liste.id = "werkstatt-liste";
            document.body.appendChild(W.liste);
            W.listeSig = null;
        }
        const da = !!(B && B.geraete.length);
        if (W.liste.hidden !== !da) W.liste.hidden = !da;
        if (!da) return;
        if (W.listeZu === undefined) W.listeZu = !B.hierMeister;
        if (!W.listeGriff) {
            W.listeGriff = Object.assign(document.createElement("button"), { type: "button", className: "griff" });
            W.listeGriff.addEventListener("click", () => ((W.listeZu = !W.listeZu), this._werkstattZeichneLeiste()));
        }
        // DAS WORT DES SCHÖPFERS (fluss 31; Koordinator 6.12. 11:06: „Kommunikation ist Zustand“): ein Feld unter dem Griff — Enter legt ein
        // Wort in den Raum der Werkstatt (`_werkstattWortSenden`); die Taste bleibt im Feld (der Spieler läuft nicht los, wer schreibt)
        if (!W.wortFeld) {
            W.wortFeld = Object.assign(document.createElement("input"), { type: "text", className: "werkstatt-wort-feld", placeholder: "✉ @… · § …", maxLength: 400 }); // prettier-ignore
            W.wortFeld.addEventListener("keydown", (e) => {
                e.stopPropagation();
                if (e.key === "Enter" && this._werkstattWortSenden(W.wortFeld.value)) W.wortFeld.value = "";
            });
            W.wortFeld.addEventListener("keyup", (e) => e.stopPropagation());
        }
        // (platz7, A20a (3)(6)) die Zahl am Griff sind die lebenden Plätze aller Geräte, wie die Schlange dieses Geräts sie rechnet
        // (scripts/lib/brief.cjs `schlangeZahl` → `plaetze`), nie die Kacheln der Bäume und nie hier gezählt
        const SZ = (B.geraete.find((G) => G.schlange && G.schlange.zahl && G.name === W.hier) || B.geraete.find((G) => G.schlange && G.schlange.zahl) || {}).schlange; // prettier-ignore
        const nPlaetze = SZ ? SZ.zahl.plaetze : "–";
        const griff = W.listeZu ? `▶ ${nPlaetze}${B.konflikte.length ? ` · ${B.konflikte.length} ⚠` : ""}` : "◀"; // prettier-ignore
        if (W.listeGriff.textContent !== griff) W.listeGriff.textContent = griff;
        W.liste.classList.toggle("zu", !!W.listeZu);
        if (W.listeZu || document.body.classList.contains("werkstatt-offen")) {
            W.listeSig = null;
            if (W.liste.childElementCount !== 1 || W.liste.firstChild !== W.listeGriff) W.liste.replaceChildren(W.listeGriff); // prettier-ignore
            return;
        }
        const kurz = (g) => g.replace(/^(DESKTOP|LAPTOP)-/, "").slice(0, 8);
        const alter = (s) => (s != null && s < 60 ? this._t("ui.werkstatt-jetzt") : this._werkstattAlter(s));
        // die Zeilen als Daten (Klasse · Punkt · Teile · Titel · Ziel), dann EIN Vergleich — gebaut wird nur eine Änderung
        const zeilen = [];
        const klasseRot = "buecher rot";
        // DER KONFLIKT NENNT, WER (werk 13; Meister-Welt 6.12.: die rote Falte „4 Bücher doppelt offen“ nannte weder Buch noch Halter —
        // wer hinsah, wusste nicht, wen er fragen sollte): je Kreis der Halter (dieselben Macher an denselben Geräten, oder einer, dessen
        // Stand eine Landung zurückdrehen würde) EINE rote Zeile — vorn „n Bücher“ (oder das eine Buch), dahinter die Halter beim Namen, die Bücher im Titel. So viele
        // Zeilen, wie Paare streiten (meist eine), nie eine je Buch; ein Klick folgt dem ersten Halter
        const kreise = new Map();
        for (const k of B.konflikte) {
            const wer = k.wer
                .map((w) => `${w.name}@${kurz(w.geraet)}${w.zurueck ? ` ↶ ${w.zurueck}` : ""}`)
                .join(" · ");
            const K = kreise.get(wer) || kreise.set(wer, { wer, erster: k.wer[0], buecher: [] }).get(wer);
            K.buecher.push(k);
        }
        for (const K of kreise.values()) {
            const eins = K.buecher.length === 1 ? K.buecher[0].buch.replace(/^.*\//, "") : null;
            zeilen.push({ k: "rot", p: "rot", t: [["name", eins || this._t("ui.werkstatt-buecher-n", { n: K.buecher.length })], [klasseRot, K.wer]], titel: K.buecher.map((k) => `${k.buch} — ${k.wer.map((w) => `${w.name} @ ${w.geraet}${w.zurueck ? ` ${this._t("ui.werkstatt-zurueck", { kopf: w.zurueck })}` : ""}`).join(" · ")}`).join("\n"), ziel: [K.erster.geraet, K.erster.name] }); // prettier-ignore
        }
        // DIE WORTE IM RAUM (scripts/lib/wort.cjs über den Wächter des Geräts, `state.werkstatt.worte`): je Wort EINE Zeile — § Gesetz ·
        // ⚑ Fund · ✉ Wort, Sender, Text, dahinter ✓ wer las, sonst ○ an wen (ungelesen leuchtet der Punkt); Gesetze zuerst, höchstens 6
        for (const w of ((this.state.werkstatt && this.state.werkstatt.worte) || []).slice(0, 6))
            zeilen.push({ k: w.gesetz ? "hell" : "", p: w.gelesen.length ? "" : "hell", t: [["name", `${w.gesetz ? "§" : w.datei ? "⚑" : "✉"} ${w.von}`], ["buecher", w.text], ["zug", w.gelesen.length ? `✓ ${w.gelesen.map((x) => x.split("@")[0]).join(" · ")}` : `○ ${w.an.join(" · ")}`]], titel: `${w.von}@${w.geraet} → ${w.an.join(" · ")}${w.datei ? ` · ${w.datei}` : ""}\n${w.text}\n✓ ${w.gelesen.join(" · ") || "–"}`, ziel: null }); // prettier-ignore
        // die Stufe der Kachel (werk 14): ROT steht oben bei den Roten (ein Stiller verschwindet nie mehr in der Falte), ORANGE regt sich
        const stufeVon = (A) => (A.schritt && A.schritt.kachel ? A.schritt.kachel.stufe : null);
        const rang = (A) => (A.konflikt || (A.lebt && A.reiter && A.reiter.urteil === "ROT") || stufeVon(A) === "rot" ? 0 : (A.aktivS != null && A.aktivS <= 300) || stufeVon(A) === "orange" ? 1 : 2); // prettier-ignore
        // EIN STILLES GERÄT SCHWEIGT GANZ (werk 13; ISA-101): ohne regen Macher (Rang 0 oder 1) und ohne rote Folge steht sein Welt-Kopf
        // nicht — alle stillen Geräte teilen EINE graue Zeile „still: …“ am Ende, ein Klick faltet sie auf (`W.endeAuf`, STILL_FALTE)
        const STILL_FALTE = "\u0000still"; // kein Gerät heißt so
        const stillAuf = !!(W.endeAuf && W.endeAuf.has(STILL_FALTE));
        const stilleGeraete = [];
        for (const G of B.geraete) {
            const regt = G.arbeiter.some((A) => rang(A) < 2) || (G.welt && (G.welt.folge === "ROT" || (G.welt.zustand && ["tot", "heilt", "lädt"].includes(G.welt.zustand.wort)))); // prettier-ignore
            if (!regt) stilleGeraete.push(G);
            if (!regt && !stillAuf) continue;
            const kopf = this._werkstattWeltKopf(G);
            zeilen.push({ kopf, zeichen: this._werkstattKopfZeichen(kopf) });
            // IN RUHE NUR, WAS LEBT (werk 12; ISA-101: das Normale schweigt): beendete und stille Macher — die Zeilen `beendet` des
            // Wächters und Arbeiter ohne Regung seit 5 min (Rang 2, auch wenn ihr Prozess noch lebt) — falten je Gerät zu EINER Zeile
            // „+ n beendet oder still“; ein Klick faltet sie auf (`W.endeAuf`), ein zweiter wieder zu
            const still = G.arbeiter.filter((A) => rang(A) === 2);
            const ende = G.beendet.length + still.length;
            const auf = !!(W.endeAuf && W.endeAuf.has(G.name));
            for (const A of [...G.arbeiter].sort(
                (x, y) => rang(x) - rang(y) || (x.aktivS ?? 1e9) - (y.aktivS ?? 1e9)
            )) {
                if (!auf && still.includes(A)) continue;
                const n = rang(A);
                const r = A.reiter;
                const buecher = A.buecher.slice(0, 2).map((x) => x.buch.replace(/^.*\//, "")).join(" · ") + (A.buecher.length > 2 ? ` +${A.buecher.length - 2}` : ""); // prettier-ignore
                const zug = r && r.zug != null ? [["zug", `${this._t("ui.werkstatt-zug-n", { n: r.zug })} `], ["urteil", r.urteil, r.s, A.lebt]] : []; // prettier-ignore
                // die Kachel eines schwarzen Bilds fiel (`_werkstattKacheln`) — ihr Wort steht hier, rot: es verlangt Handlung
                const schwarz =
                    A.bild && A.bild.schwarz ? [[klasseRot, ` ${this._t("ui.werkstatt-bild-schwarz")} `]] : [];
                // IPERKA vorn (der Buchstabe der Tür, „?“ wenn sie keinen nennt; bei K die Versuche), dahinter Zeit im Schritt · Zeit der
                // Aufgabe; ein Schritt, der länger dauert als üblich (`lang`), leuchtet. Die Zeile des Schritts ersetzt die Datei-Liste
                // (EINE Zeile je Macher, in Ruhe wenig Fläche); die Bücher stehen dann im Titel beim Überfahren
                const S2 = A.schritt;
                // OHNE SCHRITT NIE STUMM (studio2 6.12.; Koordinator 14:15: vor den Machern des OMEN und der GTX stand kein Buchstabe,
                // der Kommentar oben versprach „?“): ein Lebender ohne Eintrag der Tür trägt „?“, sein letzter Akt steht im Titel
                // DIE ZEIT-SPALTEN FIELEN (werk 14; Schöpfer 6.12.: „die zeiten in den kacheln statt überfüllt in der masterliste“):
                // im Schritt, gesamt, die Tür je Stunde und „regte sich vor …“ stehen in der Kachel (Zeile und Titel) — die Zeile hier
                // trägt Buchstabe · Name · den Text in der ganzen Breite; die Stufe färbt den Punkt (orange) oder die Zeile (rot)
                const iperka = S2 ? [[S2.lang ? "iperka lang" : "iperka", (S2.buchstabe || "?") + (S2.versuche != null ? ` ${S2.versuche}` : "")]] : A.lebt ? [["iperka", "?"]] : []; // prettier-ignore
                const was = S2 && S2.zeile ? String(S2.zeile) : buecher;
                const punkt = n === 0 ? "rot" : stufeVon(A) === "orange" ? "orange" : ["rot", "hell", ""][n];
                zeilen.push({ k: ["rot", "hell", ""][n], p: punkt, t: [...iperka, ["name", A.name], ["buecher", was], ...schwarz, ...zug], titel: `${A.name} · ${G.name} · ${A.baum || ""}${A.zweig ? " " + A.zweig : ""}${S2 && S2.zeile ? "\n" + S2.zeile : ""}${!S2 && A.akt && A.akt.was ? "\n? " + A.akt.was : ""}\n${A.buecher.map((x) => x.buch).join("\n")}`, ziel: [A.geraet, A.name] }); // prettier-ignore
            }
            // DAS LETZTE BILD EINES BEENDETEN MACHERS ist EINE graue Zeile, keine Kachel (`werkArbeiterEnde` des Wächters) — gefaltet
            if (auf) for (const e of G.beendet) zeilen.push({ k: "ende", p: "", t: [["name", e.name], ["buecher", e.grund === "beendet" ? this._t("ui.werkstatt-beendet", { kopf: e.kopf || "–" }) : `${this._t("ui.werkstatt-still")} ${this._werkstattAlter(e.seitS)}${e.kopf ? " · " + e.kopf : ""}`], ["zug", e.grund === "beendet" ? alter(e.seitS) : ""]], titel: `${e.name} · ${G.name} · ${e.baum || ""}`, ziel: [G.name, e.name] }); // prettier-ignore
            if (ende) zeilen.push({ k: "ende", p: "", t: [["buecher", (auf ? "▾ " : "▸ ") + this._t("ui.werkstatt-ende-n", { n: ende })]], titel: [...G.beendet.map((e) => e.name), ...still.map((A) => A.name)].join("\n"), falte: G.name }); // prettier-ignore
        }
        if (stilleGeraete.length) zeilen.push({ k: "ende", p: "", t: [["buecher", (stillAuf ? "▾ " : "▸ ") + this._t("ui.werkstatt-geraete-still", { namen: stilleGeraete.map((G) => kurz(G.name)).join(" · ") })]], titel: stilleGeraete.map((G) => `${G.name} · ${this._t("ui.werkstatt-arbeiter-n", { n: G.arbeiter.length })}`).join("\n"), falte: STILL_FALTE }); // prettier-ignore
        // DIE SCHLANGE UNTER DEN MACHERN (tuer4; Brief tuer4: „A ≤ 10 · B ≤ 10 · C ≤ 5, je Zeile ihr Halter oder frei“): die Schlange des
        // eigenen Geräts (sonst der ersten, die sie trägt — `schlange` im Stand des Wächters, scripts/lib/brief.cjs `schlangeLesen`), je
        // Block EINE Kopfzeile „A · 3 frei von 9 · vor A1“, ein Klick faltet seine Zeilen auf (A offen, B und C gefaltet)
        const SG = B.geraete.find((G) => G.schlange && G.name === W.hier) || B.geraete.find((G) => G.schlange);
        if (SG) {
            // die Karte über der Schlange (tuer4; buch8): „Karte 2 · 208 / 1 718 · zuletzt buch8“ — was gebucht ist neben dem, was ansteht
            const KS = SG.schlange.karte;
            if (KS) zeilen.push({ k: "", p: "", t: [["name", "Karte 2"], ["buecher", `${KS.heute.toLocaleString("de-DE")} / ${(KS.sprossen || 1718).toLocaleString("de-DE")}${KS.wer ? ` · zuletzt ${KS.wer}` : ""}`]], titel: `Karte 2 · gebucht ${KS.heute} von ${KS.sprossen || 1718} (Stand der Folge ${kurz(SG.name)})` }); // prettier-ignore
            // (platz7, A20a (7); Koordinator Tor 1: „die Ansicht rechnet NICHTS selbst — sie zeichnet, was `wahlReihe`/`werkSchlange` liefert“)
            // DIE ZAHL DER SCHLANGE IST DIE DES ZUGS: „offen n · zu z · Plätze p“ aus `werkSchlange` (scripts/lib/brief.cjs
            // `schlangeZahl`), nie aus den Zeilen hier gezählt. Je Familie EINE Zeile (Koordinator 9.12. 21:3x: Mutter und Teilzeilen fallen
            // zu einer, keine ruht): ihr Halter oder „frei“, die oberste freie (`vor`) mit „→“, die Familie und das Soll heute aus den Läufen
            // im Titel. Anderson & Bozheva 2018 (Kanban Maturity Model LW 4.1): EINE Karte je Arbeit, ihr Blocker steht an ihr
            const SS = SG.schlange;
            const PL = SS.plaetze || [];
            const SZl = SS.zahl;
            if (SZl) zeilen.push({ k: "", p: "", t: [["name", "Schlange"], ["buecher", `offen ${SZl.offen} · zu ${SZl.zu} · Plätze ${SZl.plaetze}`]], titel: PL.length ? PL.map((p) => `${p.macher} · ${(p.zeilen || []).join(" + ")}`).join("\n") : `Schlange · ${kurz(SG.name)}` }); // prettier-ignore
            const zu = W.schlangeZu || (W.schlangeZu = new Set(["\u0000schlange-B", "\u0000schlange-C"]));
            const zeile = (x) => ({ k: x.ref === "✕" ? "rot" : x.halter || x.ortHalter ? "" : "hell", p: x.ref === "✕" ? "rot" : x.id === SS.vor ? "orange" : x.halter || x.ortHalter ? "" : "hell", t: [["name", `${x.id === SS.vor ? "→ " : ""}${x.ref ? x.ref + " " : ""}${x.id}`], ["zug", x.halter || (x.ortHalter ? `Ort ${x.ortHalter}` : x.id === SS.vor ? "oberste frei" : "frei")], ["buecher", `${x.buch ? x.buch + " · " : ""}${x.laeufe ? `${x.laeufe} Läufe · Soll heute ${x.soll || "ohne Zahl"} · ` : ""}${x.titel || x.sprosse || ""}`]], titel: [x.familie && `Familie ${x.familie.join("/")}`, x.titel, x.sprosse, x.geraet, x.ref && `Referenz bei Grok: ${x.ref === "●" ? "liegt" : x.ref === "○" ? "bestellt" : x.ref === "✕" ? "ohne Bestellung an der Linie" : "gehalten, ohne Bestellung"}`].filter(Boolean).join(" · ") }); // prettier-ignore
            for (const k of ["A", "B", "C"]) {
                const L = SS[k] || [];
                if (!L.length) continue;
                const falte = `\u0000schlange-${k}`;
                const auf = !zu.has(falte);
                zeilen.push({ k: "ende", p: "", schlange: falte, t: [["name", `${auf ? "▾" : "▸"} ${k}`], ["buecher", SS.vor && L.some((x) => x.id === SS.vor) ? `→ ${SS.vor}` : ""]], titel: `Schlange ${k} · ${kurz(SG.name)}` }); // prettier-ignore
                // (recherche1) je Zeile das Zeichen der Reihe bei Grok: ● liegt · ○ bestellt · ✕ frei ohne Bestellung an der Linie (rot) · – gehalten
                if (auf) for (const x of L) zeilen.push(zeile(x));
            }
            // DER BLOCK GROK (recherche1; Brief: „offen n · geliefert m · letzte Lieferung vor x h · die nächsten 3 Punkte“): die Reihe bei Grok
            // (referenz/REIHE.csv an der Linie, eine Funktion dieser Schlange — scripts/lib/referenz.cjs `grokBlock`), seine letzte Lieferung,
            // die die Wache ohne Hand brückte, und sein letztes Wort (`antwort/WORT.md`); rot, wenn eine freie Zeile ohne Bestellung steht
            const GK = SG.schlange.grok;
            if (GK) {
                const rot = GK.fehlen > 0 || !!GK.fehler;
                const vor = (ms) => (ms ? this._werkstattAlter(Math.max(0, (Date.now() - ms) / 1000)) : "–");
                zeilen.push({ k: rot ? "rot" : "", p: rot ? "rot" : "", t: [["name", "Grok"], ["buecher", `offen ${GK.offen} · geliefert ${GK.geliefert} · letzte Lieferung vor ${GK.letzteH != null ? this._werkstattAlter(GK.letzteH * 3600) : "–"}`]], titel: `Reihe bei Grok (referenz/REIHE.csv) · letzte Lieferung ${GK.letzte || "–"}` }); // prettier-ignore
                if (GK.fehlen) zeilen.push({ k: "rot", p: "rot", t: [["name", "✕"], ["buecher", `${GK.fehlen} Posten ohne Bestellung an der Linie — \`referenz reihe\``]], titel: "freie Zeilen der Schlange und nächste Sprossen, die REIHE.csv an der Linie noch nicht trägt" }); // prettier-ignore
                if (GK.fehler)
                    zeilen.push({
                        k: "rot",
                        p: "rot",
                        t: [
                            ["name", "Brücke"],
                            ["buecher", GK.fehler],
                        ],
                        titel: GK.fehler,
                    });
                // die nächsten 3 in EINER Zeile (die Liste ist am Schirm gedeckelt: sechs Zeilen schoben den Block unter den Rand), ihr Was im Titel
                const NX = GK.naechste || [];
                if (NX.length) zeilen.push({ k: "hell", p: "", t: [["name", "→"], ["buecher", NX.map((n) => n.punkt).join(" · ")]], titel: NX.map((n) => `${n.punkt} · ${n.was}`).join("\n") }); // prettier-ignore
                if (GK.lieferung) zeilen.push({ k: "", p: "", t: [["name", "Lief."], ["zug", vor(GK.lieferung.um)], ["buecher", GK.lieferung.text]], titel: GK.lieferung.text }); // prettier-ignore
                if (GK.wort) zeilen.push({ k: "", p: "orange", t: [["name", "Wort"], ["zug", vor(GK.wort.um)], ["buecher", GK.wort.text]], titel: GK.wort.text }); // prettier-ignore
            }
        }
        const sig = JSON.stringify(zeilen.map((z) => (z.kopf ? z.zeichen : z)));
        if (sig === W.listeSig) {
            for (const z of zeilen) if (z.kopf) this._werkstattKopfPreis([...W.liste.children].find((k) => k.classList.contains("werkstatt-welt-kopf") && k.firstChild && k.firstChild.textContent === z.kopf.firstChild.textContent), z.kopf); // prettier-ignore
            return;
        }
        W.listeSig = sig;
        const span = (klasse, text) =>
            Object.assign(document.createElement("span"), { className: klasse, textContent: text });
        // das Ziel eines Klicks wird beim Klick gesucht (der Reiter kann seit dem Zeichnen gekommen sein)
        const folge =
            ([geraet, name]) =>
            () => {
                const B2 = this._werkstattBuch();
                const A = B2 && B2.arbeiter.find((x) => x.geraet === geraet && x.name === name);
                const R = A ? [...W.reiter.values()].find((x) => B2.amReiter(x) === A) : null;
                if (R) this._werkstattVorne(R.id);
                else this._werkstattFolge(W, `${geraet}/${name}`);
            };
        const knoten = zeilen.map((z) => {
            if (z.kopf) return z.kopf;
            const el = Object.assign(document.createElement("button"), { type: "button", className: "werkstatt-liste-zeile " + z.k, title: z.titel || "" }); // prettier-ignore
            el.append(span("punkt " + z.p, ""), ...z.t.flatMap(([k, t, s, lebt]) => (k === "urteil" ? this._werkstattUrteil({ urteil: t, s }, lebt) : [span(k, t)]))); // prettier-ignore
            el.addEventListener("click", z.schlange ? () => { const F = W.schlangeZu || (W.schlangeZu = new Set()); if (!F.delete(z.schlange)) F.add(z.schlange); W.listeSig = null; this._werkstattZeichneLeiste(); } : z.falte ? () => { const F = W.endeAuf || (W.endeAuf = new Set()); if (!F.delete(z.falte)) F.add(z.falte); W.listeSig = null; this._werkstattZeichneLeiste(); } : z.ziel ? folge(z.ziel) : () => {}); // prettier-ignore
            return el;
        });
        // das Feld bleibt derselbe Knoten (wer schreibt, verliert weder Fokus noch Text, wenn die Liste neu entsteht)
        if (W.liste.firstChild !== W.listeGriff || W.listeGriff.nextSibling !== W.wortFeld) W.liste.replaceChildren(W.listeGriff, W.wortFeld); // prettier-ignore
        while (W.wortFeld.nextSibling) W.wortFeld.nextSibling.remove();
        W.liste.append(...knoten);
    }

    // EIN WORT AUS DEM LEITSTAND (rein bis auf das Senden): „@<an>[,<an>] “ vorn adressiert (Gerät · Macher · Buch), „§ “ heftet es als
    // Gesetz in jeden Brief; es reist als `werk-wort` durch den Raum (jeder Wächter mischt es in das Protokoll seines Geräts) und steht
    // sofort in der Liste — der nächste Stand des Wächters ersetzt sie mit den Lesern
    _werkstattWortSenden(roh) {
        const R = this._werkRaum;
        const m = /^\s*(?:@([\w.,-]+)\s+)?(§\s*)?(\S[\s\S]*?)\s*$/.exec(String(roh || ""));
        if (!m || !R || !R.ws || R.ws.readyState !== 1) return false;
        const S = this.state.werkstatt || (this.state.werkstatt = {});
        const id = [...crypto.getRandomValues(new Uint8Array(5))].map((b) => b.toString(16).padStart(2, "0")).join("");
        const w = { id, von: "schoepfer", geraet: S.hier || "seite", an: m[1] ? m[1].split(",").filter(Boolean) : ["alle"], text: m[3].slice(0, 400), um: Date.now(), gesetz: !!m[2] }; // prettier-ignore
        const M = AnazhRealm.WERK_RAUM;
        R.ws.send(JSON.stringify({ type: "subworld-net", worldId: M.name, data: JSON.stringify({ type: "werk-wort", pv: M.pv, geraet: w.geraet, worte: [w], gelesen: {}, los: [] }) })); // prettier-ignore
        S.worte = [{ ...w, datei: null, gelesen: [] }, ...(S.worte || [])];
        this._werkstatt.listeSig = null;
        this._werkstattZeichneLeiste();
        return true;
    }

    _werkstattKatalog() {
        const W = this._werkstatt;
        if (W.katalog) return;
        // KEIN FANG UM DEN BAU (werk 13; diag-altlasten, Stoff-Wand: der catch hinter der ganzen Kette schluckte auch jeden Bruch des
        // Zeichnens und meldete ihn als „Liste fehlt“): der Fehler-Zweig gilt nur dem Holen der Datei (`then(gut, fehlt)`), ein Bruch
        // im Zeichnen fällt laut als Fehler der Seite
        fetch("worlds/tor-ziele.json")
            .then((r) => r.json())
            .then(
                (j) => {
                    W.katalog = Object.keys(j.welten || {}).filter((w) => /^worlds\/[\w-]+\/index\.html$/.test(w));
                    this._werkstattZeichneLeiste();
                },
                (e) => this.log(`Werkstatt: die Liste der Studios fehlt (worlds/tor-ziele.json) — ${e.message}`, "WARN")
            );
    }

    // DIE SCHEIBEN JEDER TAFEL (spielgang.K3, für `_menueZeigen`): was die Tafel `ziel` nach ihrem ersten Bild füllt — die des Ich
    // (`_ichScheiben`), der Werkstatt, des Hofs und der Bibliothek. Nur die Öffner, die jede Tafel öffnen (ihre Taste, ihr Reiter),
    // lesen diesen Tisch; das Ich öffnet sein Tab mit seinen eigenen Scheiben.
    _menueScheiben(ziel) {
        if (ziel === "ich") return this._ichScheiben();
        return (
            {
                werkstatt: [() => this._workshopHandleDrawerChange("werkstatt")],
                kreaturen: [() => this._hofHandleDrawerChange("kreaturen")],
                bibliothek: [
                    () => this.updateWorldInfo(),
                    () => this.renderLibraryUI(),
                    () => this._feedHandleDrawerChange("bibliothek"),
                ],
            }[ziel] || []
        );
    }

    // DER NACHBAU DER TAFEL (spielgang.K3, aus `_menueZeigen`): ihre Scheiben nach ihrem ersten Bild, je Bild EINE — ein Bild
    // läuft (`requestAnimationFrame`), die Scheibe ist die Aufgabe nach ihm (`setTimeout`), keine fällt in den Hörer einer Taste
    // und keine in das Bild, das die Tafel zeigt. Ein neuer Schalter verwirft, was für die alte Tafel noch ansteht (das Schließen
    // reicht keine Scheibe); `_menueSteht()` verspricht das Ende des laufenden Nachbaus. Eine Scheibe, die wirft, bricht laut
    // (der Fehler der Seite), der Nachbau geht weiter.
    _menueNachbau(liste) {
        const N = this._menueStand || (this._menueStand = { n: 0, fertig: Promise.resolve(), ende: null });
        const n = ++N.n;
        const scheiben = [...liste];
        if (N.ende) N.ende();
        N.fertig = new Promise((ok) => (N.ende = ok));
        const weiter = () => {
            if (N.n !== n) return;
            if (!scheiben.length) return (N.ende(), (N.ende = null));
            requestAnimationFrame(() =>
                setTimeout(() => {
                    if (N.n !== n) return;
                    try {
                        scheiben.shift()();
                    } finally {
                        weiter();
                    }
                }, 0)
            );
        };
        weiter();
    }

    // Das Ende des laufenden Nachbaus der Tafel (`_menueNachbau`): wer nach dem Öffnen liest, was die Tafel füllt, wartet darauf
    // — die Bedienung (`__bedienung2`, welt-boot) und V-D3 der V1-Pfad-Linse (die Werkstatt-Vorschau entsteht erst in der Scheibe;
    // im Takt der Taste gelesen fehlte sie, Zug z243).
    _menueSteht() {
        return this._menueStand ? this._menueStand.fertig : Promise.resolve();
    }

    // Die Reiter der Topbar, ihre Schließ-Knöpfe und Esc — jeder schaltet über `_menueZeigen` (der Reiter „spieler" ist das Ich).
    initTopbar() {
        const tabs = Array.from(document.querySelectorAll("#topbar .tab"));
        const drawers = Array.from(document.querySelectorAll(".drawer[data-drawer]"));
        if (tabs.length === 0 || drawers.length === 0) return;
        for (const tab of tabs) {
            tab.addEventListener("click", () => {
                const name = tab.getAttribute("data-tab");
                const ziel = name === "spieler" ? "ich" : name;
                if (ziel) this._menueZeigen(ziel, this._menueScheiben(ziel));
            });
        }
        // Close-Buttons schließen den eigenen Drawer und entaktivieren den Tab.
        for (const closeBtn of document.querySelectorAll("[data-drawer-close]")) {
            closeBtn.addEventListener("click", () => this.closeAllDrawers());
        }
        // ESC schließt offene Drawers → zurück zum Default-Blick: die Welt.
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") this.closeAllDrawers();
        });
        // UI-Putz: kein "Welt"-Tab mehr — der Default-Blick IST die 3D-Welt (kein Drawer
        // offen, kein Tab aktiv = der WOW-Start). state.uiActiveDrawer trackt den aktuellen
        // Tab (null = die Welt), damit Tests + spätere Save-Persistenz darauf greifen können.
        this.state.uiActiveDrawer = null;
        // P12 (UI-Putz §1.5) — der geteilte Overlay-Hebel verdrahtet (einmal, delegiert).
        this._installHelpPopovers();
        // V18.45 — die Omnibox (Ctrl/Cmd+K): der EINE beschwörbare Ort für jede Absicht.
        this._installOmnibox();
    }

    // DIE ZEIT-LEISTE (A176, Schöpfer: „basis im schöpfermodus“): im Modus schöpfer und in der freien Sicht EIN Regler entlang des
    // Ereignisses am Ort — Beginn, Höhepunkt, Ende beim Namen aus der Bindung des Entwurfs (`_ereignisP`) —, vor, zurück, Halt und
    // die Raffung. Sie spricht nur Sätze des Spiels (`chatSatzReise`: „fahrt ausbruch n [rückwärts]“, „fahrt halt“, „reise b l“),
    // kein zweiter Weg neben A174; der Regler stellt die laufende Fahrt (`_fahrtSuche`). Ein Griff von der freien Sicht zum
    // laufenden Zeitraffer (▶ oder T), zwei, wo kein Ereignis steht (die Reise, dann ▶).
    _zeitLeisteEin() {
        if (typeof document === "undefined" || this._zeitLeiste) return;
        const Z = AnazhRealm.ZEIT_LEISTE;
        const st = document.createElement("style");
        st.textContent = `#zeit-leiste{position:fixed;left:50%;translate:-50% 0;z-index:8;display:none;width:min(720px,92vw);padding:8px 12px 6px;border-radius:10px;background:rgba(20,14,8,.88);color:#eee;font:13px/1.3 system-ui,sans-serif;box-shadow:0 0 0 1px rgba(255,255,255,.12)}
#zeit-leiste.an{display:block}#zeit-leiste .kopf{display:flex;gap:10px;align-items:center;margin-bottom:4px}#zeit-leiste .kopf b{color:#ffd76a}
#zeit-leiste .kopf .stand{margin-left:auto;opacity:.8}#zeit-leiste .bahn{position:relative;height:18px;margin:0 7px}
#zeit-leiste .marke{position:absolute;top:0;translate:-50% 0;font-size:11px;color:#e8c890;white-space:nowrap}#zeit-leiste .marke::after{content:"";position:absolute;left:50%;top:14px;width:1px;height:8px;background:#e8c890}
#zeit-leiste input[type=range]{width:100%;margin:2px 0 4px;accent-color:#ffb347;cursor:pointer}
#zeit-leiste .griffe{display:flex;gap:6px;align-items:center}#zeit-leiste button,#zeit-leiste select{border:0;border-radius:6px;padding:4px 10px;background:rgba(255,255,255,.12);color:#fff;font:inherit;cursor:pointer}
#zeit-leiste button:hover{background:#7a5424}#zeit-leiste .leise{opacity:.6;font-size:11px;margin-left:auto}#zeit-leiste.ohne .mit,#zeit-leiste:not(.ohne) .ohne{display:none}`;
        document.head.appendChild(st);
        const el = document.createElement("div");
        el.id = "zeit-leiste";
        const t = (k, v) => this._t(k, v);
        const raff = Z.raffung.map((s) => `<option value="${s}"${s === Z.raffungStart ? " selected" : ""}>${t("zeit.leiste.sekunden", { s })}</option>`).join(""); // prettier-ignore
        const ziel = Z.ziele[0];
        el.innerHTML = `<div class="kopf"><b>${t("zeit.leiste.titel")}</b><span class="name"></span><span class="stand"></span></div>
<div class="mit"><div class="bahn"></div><input type="range" min="0" max="1000" step="1" value="0">
<div class="griffe"><button data-g="zurueck">${t("zeit.leiste.zurueck")}</button><button data-g="halt">${t("zeit.leiste.halt")}</button><button data-g="vor">${t("zeit.leiste.vor")}</button>
<label>${t("zeit.leiste.raffung")} <select>${raff}</select></label><span class="leise">${t("zeit.leiste.taste")}</span></div></div>
<div class="ohne griffe"><span>${t("zeit.leiste.kein")}</span><button data-g="reise">${t("zeit.leiste.reise", { name: t(ziel.name), breite: String(ziel.breite).replace(".", ","), laenge: String(ziel.laenge).replace(".", ",") })}</button></div>`; // prettier-ignore
        document.body.appendChild(el);
        const L = (this._zeitLeiste = { el, regler: el.querySelector("input"), raffung: el.querySelector("select"), bahn: el.querySelector(".bahn"), name: el.querySelector(".name"), stand: el.querySelector(".stand"), marken: null, bereich: null, zieht: false, sicht: false }); // prettier-ignore
        el.addEventListener("click", (e) => {
            const b = e.target.closest("button[data-g]");
            if (b) this._zeitLeisteGriff(b.dataset.g);
        });
        L.regler.addEventListener("pointerdown", () => (L.zieht = true));
        window.addEventListener("pointerup", () => (L.zieht = false));
        L.regler.addEventListener("input", () => this._zeitLeisteRegler(Number(L.regler.value) / 1000));
        document.addEventListener("keydown", (e) => {
            if (!L.sicht || e.code !== "KeyT" || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
            const z = e.target;
            if (z && (z.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(z.tagName))) return;
            e.preventDefault();
            this._zeitLeisteGriff(this._fahrt && !this._fahrt.ende ? "halt" : e.shiftKey ? "zurueck" : "vor");
        });
        setInterval(() => this._zeitLeisteTakt(), Z.taktMs);
    }

    // ein Griff der Leiste ist ein Satz des Spiels — seine Antwort steht im Gespräch wie die getippte
    _zeitLeisteGriff(g) {
        const Z = AnazhRealm.ZEIT_LEISTE;
        const s = Number(this._zeitLeiste.raffung.value) || Z.raffungStart;
        const ziel = Z.ziele[0];
        const satz = { vor: `fahrt ausbruch ${s}`, zurueck: `fahrt ausbruch ${s} rueckwaerts`, halt: "fahrt halt", reise: `reise ${ziel.breite} ${ziel.laenge}` }[g]; // prettier-ignore
        if (!satz) return null;
        const r = this.chatSatzReise(satz, (z) => this._chatEcho(z));
        if (r && r.fehler)
            this._bruchMelden(`ZEIT-LEISTE: „${satz}“ — ${r.fehler} · Täter stamm/werkstatt-hud.js _zeitLeisteGriff`);
        this._zeitLeisteTakt();
        return r;
    }

    // der Regler: steht keine Fahrt, beginnt sie vorwärts und springt dorthin; sonst springt die laufende (`_fahrtSuche`)
    _zeitLeisteRegler(f) {
        const L = this._zeitLeiste;
        if (!L.bereich) return;
        if (!(this._fahrt && !this._fahrt.ende)) this._zeitLeisteGriff("vor");
        const [lo, hi] = L.bereich;
        this._fahrtSuche(lo + f * (hi - lo));
    }

    // DER REGLER DER LEISTE (A176, `_zeitLeisteRegler`): stellt die laufende Fahrt auf den Tag `tag` — nur die Film-Uhr
    // springt (t0), die Fahrt bleibt dieselbe Funktion; die Film-Sekunde zum Tag sucht `fahrtBei` selbst (der Tag läuft entlang
    // der Fahrt monoton, Fritsch-Carlson 1980), 24 Halbierungen
    _fahrtSuche(tag) {
        const F = this._fahrt;
        if (!F || F.ende || !Number.isFinite(tag)) return false;
        const d = F.fahrt.dauer;
        const steigt = AnazhRealm.fahrtBei(F.fahrt, d).weltTag >= AnazhRealm.fahrtBei(F.fahrt, 0).weltTag;
        let [lo, hi] = [0, d];
        for (let i = 0; i < 24; i++) {
            const m = 0.5 * (lo + hi);
            if (AnazhRealm.fahrtBei(F.fahrt, m).weltTag < tag === steigt) lo = m;
            else hi = m;
        }
        const u = Math.min(Math.max(0.5 * (lo + hi), d * 0.001), d * 0.999); // am Rand endete die Fahrt im selben Takt
        F.t0 = performance.now() / 1000 - (F.rueck ? d - u : u);
        return true;
    }

    // der Takt der Leiste (4 Hz): sichtbar nur im Modus schöpfer in der freien Sicht; die Marken aus der Bindung am Ort, solange
    // keine Fahrt läuft (die Fahrt hält ihre Stationen, `_ereignisP` liest am Tag der Fahrt schon das nächste Fenster)
    _zeitLeisteTakt() {
        const L = this._zeitLeiste;
        const sicht = this.state.cameraMode === "frei" && this.getGameMode() === "schöpfer";
        if (sicht !== L.sicht) {
            L.el.classList.toggle("an", (L.sicht = sicht));
            L.el.style.bottom = `${AnazhRealm.ZEIT_LEISTE.untenPx}px`; // über der Werkzeugleiste
        }
        if (!sicht) return;
        const F = this._fahrt && !this._fahrt.ende ? this._fahrt : null;
        const R = this._ereignisLage;
        if (!F) {
            const p = R ? this._ereignisP(R) : null;
            const [a, e] = p ? [p.weltBeginnTag, p.weltEndeTag] : [NaN, NaN];
            // der Höhepunkt DIESES Fensters: die Bindung nennt nach ihm schon den nächsten (Tag 2736 statt −2), also am Beginn gefragt
            const h = Number.isFinite(a) ? R.W.bindung(Object.assign({}, R.w, { weltTag: a })).weltHoehepunktTag : NaN;
            const da = Number.isFinite(a) && Number.isFinite(e) && e > a;
            L.marken = da ? { beginn: a, hoehepunkt: h, ende: e } : null;
            L.bereich = da ? [a, e + 0.15 * (e - a)] : null; // derselbe Bogen wie der Satz (feld-leben „fahrt ausbruch“)
        } else {
            const S = F.fahrt.stationen;
            L.bereich = [S[0].weltTag, S[S.length - 1].weltTag].sort((x, y) => x - y);
        }
        L.el.classList.toggle("ohne", !L.bereich);
        if (!L.bereich) return void (L.name.textContent = L.stand.textContent = "");
        const [lo, hi] = L.bereich;
        const anteil = (d) => Math.min(Math.max((d - lo) / (hi - lo), 0), 1);
        const mk = L.marken ? Object.entries(L.marken).filter(([, d]) => Number.isFinite(d)).map(([k, d]) => `<span class="marke" style="left:${(100 * anteil(d)).toFixed(2)}%">${this._t(AnazhRealm.ZEIT_LEISTE.marken[k])} · ${this._reiseZahl(d, 1)}</span>`).join("") : ""; // prettier-ignore
        if (mk !== L.mkAlt) L.bahn.innerHTML = L.mkAlt = mk;
        const tag = F && F.pose ? F.pose.weltTag : this._weltTag();
        if (!L.zieht) L.regler.value = String(Math.round(1000 * anteil(tag)));
        const name = R ? R.g : "";
        if (L.name.textContent !== name) L.name.textContent = name;
        const wie = F ? (F.rueck ? "zeit.leiste.laeuft-zurueck" : "zeit.leiste.laeuft-vor") : "zeit.leiste.steht";
        const stand = `${this._t("zeit.leiste.tag", { tag: this._reiseZahl(tag, 1) })} · ${this._t(wie)}`;
        if (L.stand.textContent !== stand) L.stand.textContent = stand;
    }

    // Overlay-Integrität für ALLE „?"-Popovers: der `.drawer` trägt `transform` + `overflow:hidden`
    // → Containing-Block für position:fixed UND Clip. Darum das Popover bei Hover/Fokus nach
    // `document.body` PORTALIEREN (fixed am Viewport, opak, z-index:9999). Delegiert über document
    // (trifft auch später gerenderte „?"-Punkte). Idempotent.
    _installHelpPopovers() {
        if (typeof document === "undefined" || this._helpPopWired) return;
        this._helpPopWired = true;
        const popFor = (dot) => {
            // Nach dem Portal ist das Popover kein Kind mehr → die Referenz am Dot halten.
            if (dot._helpPop && dot._helpPop.isConnected) return dot._helpPop;
            const pop = dot.querySelector(":scope > .help-pop") || dot._helpPop;
            if (pop) dot._helpPop = pop;
            return pop || null;
        };
        const show = (dot) => {
            const pop = popFor(dot);
            if (!pop) return;
            if (pop.parentElement !== document.body) document.body.appendChild(pop);
            pop.classList.add("help-pop-open");
            // Messen (getBoundingClientRect erzwingt Reflow → echte Maße trotz frisch display:block).
            const r = dot.getBoundingClientRect();
            const pr = pop.getBoundingClientRect();
            const M = 8;
            // dot-right öffnet rechtsbündig zum Punkt, sonst linksbündig — dann am Rand klemmen.
            let left = dot.classList.contains("dot-right") ? r.right - pr.width : r.left;
            left = Math.max(M, Math.min(left, window.innerWidth - pr.width - M));
            // unter dem Punkt; kein Platz → darüber kippen.
            let top = r.bottom + 6;
            if (top + pr.height > window.innerHeight - M) top = Math.max(M, r.top - pr.height - 6);
            pop.style.left = `${Math.round(left)}px`;
            pop.style.top = `${Math.round(top)}px`;
        };
        const hide = (dot) => {
            const pop = dot._helpPop;
            if (pop) pop.classList.remove("help-pop-open");
        };
        document.addEventListener("pointerover", (e) => {
            const t = e.target;
            const dot = t && t.closest && t.closest(".help-dot");
            if (dot) show(dot);
        });
        document.addEventListener("pointerout", (e) => {
            const t = e.target;
            const dot = t && t.closest && t.closest(".help-dot");
            // Beim Verlassen des Punktes (das Popover lebt in body → kein relatedTarget im Punkt).
            if (dot && !(e.relatedTarget && dot.contains(e.relatedTarget))) hide(dot);
        });
        document.addEventListener("focusin", (e) => {
            const t = e.target;
            const dot = t && t.closest && t.closest(".help-dot");
            if (dot) show(dot);
        });
        document.addEventListener("focusout", (e) => {
            const t = e.target;
            const dot = t && t.closest && t.closest(".help-dot");
            if (dot) hide(dot);
        });
    }

    // DIE OMNIBOX (Ctrl/Cmd+K): EIN Ort für jede Absicht. Ruft NUR bestehende Pfade
    // (processChatCommand · selectBlueprintForEdit · Tab-Klick) + liest bestehende Vektoren
    // (chatCommandHelp · state.blueprints · _displayRole). Tags c/b/w/s/t/a/g/p/geh/welt/k,
    // Freitext → Nexus. Idempotent.
    _installOmnibox() {
        if (typeof document === "undefined" || this._omniboxWired) return;
        const overlay = document.getElementById("omnibox-overlay");
        const input = document.getElementById("omnibox-input");
        const list = document.getElementById("omnibox-results");
        if (!overlay || !input || !list) return;
        this._omniboxWired = true;
        this._omniboxState = { results: [], sel: 0 };
        const open = () => {
            overlay.hidden = false;
            input.value = "";
            this._omniboxUpdate("");
            input.focus();
        };
        const close = () => {
            overlay.hidden = true;
        };
        this._omniboxOpen = open;
        this._omniboxClose = close;
        // Globaler Hotkey Ctrl/Cmd+K (toggle). Esc schließt.
        window.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
                e.preventDefault();
                overlay.hidden ? open() : close();
            } else if (!overlay.hidden && e.key === "Escape") {
                e.preventDefault();
                close();
            }
        });
        // Klick auf den Hintergrund schließt.
        overlay.addEventListener("mousedown", (e) => {
            if (e.target === overlay) close();
        });
        // V18.47 — der sichtbare Maus-Trigger in der Topbar (Ctrl+K war nur Tastatur). Die GLOBALE Omnibox
        // (Befehle/Räume/Baupläne) bleibt hier; das ICH hat seit V18.65 seine EIGENE Selbst-Suche (#ich-search,
        // treibt Habe + Rezeptbuch) statt eines toten Knopfes auf die globale Omnibox (der war die Nullnummer).
        const trigger = document.getElementById("omnibox-trigger");
        if (trigger) trigger.addEventListener("click", () => (overlay.hidden ? open() : close()));
        input.addEventListener("input", () => this._omniboxUpdate(input.value));
        // Tastatur im Feld: ↑↓ wählen, ⏎ ausführen. stopPropagation schirmt die Spiel-Steuerung ab
        // (sonst liefen WASD beim Tippen). preventDefault nur für die Navigations-Tasten.
        input.addEventListener("keydown", (e) => {
            e.stopPropagation();
            const st = this._omniboxState;
            if (e.key === "ArrowDown") {
                e.preventDefault();
                st.sel = Math.min(st.sel + 1, st.results.length - 1);
                this._omniboxHighlight();
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                st.sel = Math.max(st.sel - 1, 0);
                this._omniboxHighlight();
            } else if (e.key === "Enter") {
                e.preventDefault();
                const r = st.results[st.sel];
                if (r) this._omniboxExecute(r);
            }
        });
    }

    _omniboxUpdate(query) {
        if (typeof document === "undefined") return;
        const list = document.getElementById("omnibox-results");
        if (!list) return;
        const results = this._omniboxSearch(query);
        this._omniboxState.results = results;
        this._omniboxState.sel = 0;
        list.innerHTML = "";
        if (!results.length) {
            list.appendChild(
                this._el("div", {
                    class: "omnibox-empty",
                    text: this._t("hud.omnibox-leer"),
                })
            );
            return;
        }
        results.forEach((r, i) => {
            list.appendChild(
                this._el(
                    "div",
                    {
                        class: "omnibox-item" + (i === 0 ? " sel" : ""),
                        role: "option",
                        onClick: () => this._omniboxExecute(r),
                    },
                    this._el("span", { class: "omnibox-kind", text: r.kindLabel }),
                    this._el("span", { class: "omnibox-label", text: r.label, translate: r.befehl ? false : null }),
                    r.sub ? this._el("span", { class: "omnibox-sub", text: r.sub }) : null
                )
            );
        });
    }

    _omniboxHighlight() {
        if (typeof document === "undefined") return;
        const list = document.getElementById("omnibox-results");
        if (!list) return;
        const items = list.querySelectorAll(".omnibox-item");
        items.forEach((el, i) => el.classList.toggle("sel", i === this._omniboxState.sel));
        const sel = items[this._omniboxState.sel];
        if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: "nearest" });
    }

    _omniboxExecute(r) {
        if (!r) return;
        try {
            if (typeof r.run === "function") r.run();
        } catch (e) {
            this.log(`Omnibox-Fehler: ${e && e.message}`, "ERROR");
        }
        if (this._omniboxClose) this._omniboxClose();
    }

    // Der EINE Such-KERN aller Such-Flächen (keine Privat-Filter daneben): Mehrwort-UND — jedes
    // Query-Wort muss im Heuhaufen vorkommen („eisen klinge" findet die Eisen-Klinge).
    _matchQuery(hay, query) {
        const q = (query || "").trim().toLowerCase();
        if (!q) return true;
        const h = (hay || "").toLowerCase();
        for (const word of q.split(/\s+/)) {
            if (word && !h.includes(word)) return false;
        }
        return true;
    }

    // Der EINE Blueprint-Heuhaufen: Name + Label + Rolle (ID UND deutsches Label — „bauwerk" trifft
    // architecture) + Materialien + die 2 stärksten Tag-Achsen. Jede Bauplan-Such-Fläche liest IHN.
    _blueprintSearchText(bp) {
        if (!bp) return "";
        const parts = Array.isArray(bp.parts) ? bp.parts : [];
        const role = this._displayRole(bp);
        const bekannt = !!(AnazhRealm.ROLE_LABELS[role] || AnazhRealm.BLUEPRINT_ROLE_LABELS[role]);
        const roleLabel = bekannt ? AnazhRealm._rolleName(role) : "";
        const mats = [...new Set(parts.map((p) => p && p.material).filter(Boolean))];
        const tags = this.computeCompoundTags(bp) || {};
        const topTags = Object.entries(tags)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map(([k]) => AnazhRealm._tafelName(AnazhRealm.AXIS_LABELS, k));
        return [bp.label || "", bp.name || "", role, roleLabel, mats.join(" "), topTags.join(" ")]
            .join(" ")
            .toLowerCase();
    }

    // Das Herz: parse die Tag-Grammatik, lese die BESTEHENDEN Vektoren, ranke. Liefert
    // [{kindLabel, label, sub, run}]. Reine Lese-Funktion (headless verifizierbar).
    _omniboxSearch(query) {
        const q = (query || "").trim();
        const m = q.match(/^([a-zäöü]+):\s*(.*)$/i);
        const prefix = m ? m[1].toLowerCase() : null;
        const term = (m ? m[2] : q).trim().toLowerCase();
        const out = [];
        const LIMIT = 14;
        const ROLE_PREFIX = {
            w: ["weapon"],
            s: ["armor"],
            t: ["consumable"],
            a: ["soul"],
            g: ["tool", "held", "brecher", "weapon"],
            p: ["portal"],
        };
        const addCommands = (t) => {
            for (const g of this.chatCommandHelp || []) {
                for (const cmd of g.commands || []) {
                    if (out.length >= LIMIT) return;
                    if (!t || cmd.toLowerCase().includes(t))
                        out.push({
                            kindLabel: this._t("hud.befehl"),
                            label: cmd,
                            befehl: true, // ein Befehl der Eingabe-Grammatik: der Spieler tippt ihn so — Daten, keine Sprache
                            sub: this._t(g.title),
                            run: () => this.processChatCommand(cmd),
                        });
                }
            }
        };
        const addBlueprints = (t, roles) => {
            for (const bp of Object.values(this.state.blueprints || {})) {
                if (out.length >= LIMIT) return;
                if (!bp || !Array.isArray(bp.parts)) continue;
                // KATALOG-SICHT (18.07., M1): die EINE Sicht-Regel — donorOnly
                // UND Render-Varianten (grown_*, *_var1+) treten nie auf.
                if (!this._katalogSichtbar(bp.name, bp)) continue;
                const role = this._displayRole(bp);
                if (roles && !roles.includes(role)) continue;
                // M4 (V18.158) — der EINE Heuhaufen + Kern: Name/Rolle(label)/Material/Tags.
                if (this._matchQuery(this._blueprintSearchText(bp), t)) {
                    const rl = AnazhRealm._rolleName(role);
                    out.push({
                        kindLabel: rl,
                        label: bp.label || bp.name,
                        sub: this._t("hof.bauplan"),
                        run: () => {
                            const tab = document.querySelector('[data-tab="werkstatt"]');
                            if (tab) tab.click();
                            if (typeof this.selectBlueprintForEdit === "function") this.selectBlueprintForEdit(bp.name);
                        },
                    });
                }
            }
        };
        // V18.76 — `welt:` surfaced die einzelnen WELTEN (wie `b:` die Baupläne) — die Konsistenz-Lücke
        // vs. den 3 Räumen (bibliothek-plan §D.4): jede Welt liest ihren `_worldProfile`-Such-Index;
        // ein Treffer öffnet die Bibliothek + treibt die Selbst-Suche auf den Namen (der J5-Loop).
        const addWorlds = (t) => {
            for (const w of this._libraryWorlds()) {
                if (out.length >= LIMIT) return;
                const p = this._worldProfile(w);
                if (!this._matchQuery(p.searchText, t)) continue; // M4 — der EINE Kern
                out.push({
                    kindLabel: p.trust === "sandboxed" ? this._t("hud.sandbox-welt") : this._t("hud.welt"),
                    label: p.label,
                    sub: p.hasDsl ? p.dsl.slice(0, 3).join(" ") : this._t("hud.welt"),
                    run: () => {
                        const tab = document.querySelector('[data-tab="bibliothek"]');
                        if (tab) tab.click();
                        const search = document.getElementById("library-search");
                        if (search) {
                            search.value = p.label;
                            if (typeof this._applyLibraryFilter === "function") this._applyLibraryFilter();
                        }
                    },
                });
            }
        };
        const ROOMS = [
            ["werkstatt", "werkstatt", this._t("hud.raum-werkstatt")],
            ["hof", "kreaturen", this._t("hud.raum-hof")],
            ["kreaturen", "kreaturen", this._t("hud.raum-hof")],
            ["ich", "spieler", this._t("hud.raum-ich")],
            ["spieler", "spieler", this._t("hud.raum-ich")],
            ["bibliothek", "bibliothek", this._t("hud.raum-bibliothek")],
            ["einstellungen", "einstellungen", this._t("hud.raum-einstellungen")],
        ];
        const addRooms = (t) => {
            const seen = new Set();
            for (const [key, tabName, label] of ROOMS) {
                if (t && !key.includes(t) && !label.toLowerCase().includes(t)) continue;
                if (seen.has(tabName)) continue;
                seen.add(tabName);
                out.push({
                    kindLabel: this._t("hud.raum"),
                    label,
                    sub: this._t("hud.oeffnen"),
                    run: () => {
                        const el = document.querySelector(`[data-tab="${tabName}"]`);
                        if (el) el.click();
                    },
                });
            }
        };
        const addCreatureTasks = (t) => {
            const TASKS = [
                ["folge", "alle folgt mir"],
                ["komm", "alle folgt mir"],
                ["warte", "alle warten"],
                ["erkunde", "alle erkundet"],
            ];
            for (const [word, cmd] of TASKS) {
                if (out.length >= LIMIT) return;
                if (!t || word.includes(t))
                    out.push({
                        kindLabel: this._t("hud.kreatur"),
                        label: this._t("hud.alle-wesen", { wort: word }),
                        sub: this._t("hud.auftrag"),
                        run: () => this.processChatCommand(cmd),
                    });
            }
        };
        const nexusFallback = () => {
            if (q)
                out.push({
                    kindLabel: this._t("hud.nexus"),
                    label: this._t("hud.sprich", { satz: q }),
                    sub: this._t("hud.zum-nexus"),
                    run: () => this.processChatCommand(q),
                });
        };

        if (prefix === "c") addCommands(term);
        else if (prefix === "b") addBlueprints(term, null);
        else if (ROLE_PREFIX[prefix]) addBlueprints(term, ROLE_PREFIX[prefix]);
        else if (prefix === "geh") addRooms(term);
        else if (prefix === "k") addCreatureTasks(term);
        else if (prefix === "welt") addWorlds(term);
        else {
            // Freitext: über die Domänen ranken (Befehl → Bauplan → Welt → Raum), dann der Nexus-Pfad.
            addCommands(term);
            addBlueprints(term, null);
            addWorlds(term);
            addRooms(term);
            nexusFallback();
        }
        // Ein präfixierter Query ohne Treffer bietet trotzdem den Nexus an (nichts ist eine Sackgasse).
        if (prefix && out.length === 0) nexusFallback();
        return out.slice(0, LIMIT);
    }

    closeAllDrawers() {
        // Im Werkstatt-Connect-Mode (Source-Part gewählt ODER Popover offen) bricht ESC nur die
        // Connect-Geste ab, nicht den ganzen Drawer.
        const ws = this.state.workshop;
        if (
            ws &&
            this.state.uiActiveDrawer === "werkstatt" &&
            ws.manipulatorMode === "connect" &&
            (ws.connectFirstPartIdx !== null ||
                (typeof document !== "undefined" && document.getElementById("workshop-connect-overlay")))
        ) {
            ws.connectFirstPartIdx = null;
            if (typeof this._workshopCloseConnectPopover === "function") {
                this._workshopCloseConnectPopover();
            }
            if (typeof this._workshopSetSelection === "function") {
                this._workshopSetSelection(null);
            }
            return;
        }
        // jede Tafel fällt (der EINE Schalter): die Bühnen ruhen, ihre Renderer bleiben für das nächste Öffnen
        this._menueZeigen(null);
    }

    // Der Größen-Griff der Schubladen „b“ (nur die Höhe; die Breite hält ihr symmetrischer CSS-Rahmen left:12;right:12). Die Höhe
    // überlebt den Reload (`anazh.resize.<schublade>`); Doppelklick → Standard. (Der Eck-Griff der Konsole fiel mit ihrem Kasten, werk 12.)
    installResizeHandles() {
        if (typeof document === "undefined") return;
        document.querySelectorAll(".drawer[data-drawer]").forEach((d) => {
            this._wrapDrawerScroll(d);
            d.style.width = "";
            d.style.maxHeight = "";
            this._installResizeHandle(d);
        });
    }

    // V8.01 — wrappt alle children eines Drawers (außer Header h2, close-button
    // und Resize-Handle) in einen scrollbaren <div class="drawer-scroll">.
    // Idempotent: zweiter Aufruf macht nichts.
    _wrapDrawerScroll(drawer) {
        if (!drawer) return;
        if (drawer.querySelector(":scope > .drawer-scroll")) return;
        const wrapper = document.createElement("div");
        wrapper.className = "drawer-scroll";
        // Sammle alle direkten children, die wir in den Wrapper verschieben:
        // alles außer h2, .drawer-close, .resize-handle (die bleiben am Container).
        const children = Array.from(drawer.children);
        const toMove = children.filter((c) => {
            if (c.tagName === "H2") return false;
            if (c.classList && c.classList.contains("drawer-close")) return false;
            if (c.classList && c.classList.contains("resize-handle")) return false;
            return true;
        });
        toMove.forEach((c) => wrapper.appendChild(c));
        drawer.appendChild(wrapper);
    }

    _installResizeHandle(container) {
        if (!container) return;
        if (container.querySelector(":scope > .resize-handle")) return; // idempotent
        const handle = document.createElement("div");
        handle.className = "resize-handle resize-b";
        this._tSetze(handle, "hud.groesse-default", null, "title");
        this._tSetze(handle, "hud.groesse-aendern", null, "aria-label");
        container.appendChild(handle);
        const storageKey = `anazh.resize.${container.id || container.getAttribute("data-drawer") || "container"}`;
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
            if (saved && typeof saved.height === "number" && saved.height > 0) {
                container.style.height = `${saved.height}px`;
                container.style.maxHeight = "none";
            }
        } catch {
            /* Privacy-Modus oder defekter Eintrag — die CSS-Höhe gilt */
        }
        let drag = null;
        handle.addEventListener("mousedown", (event) => {
            event.preventDefault();
            event.stopPropagation();
            drag = { y: event.clientY, h: container.getBoundingClientRect().height };
        });
        window.addEventListener("mousemove", (event) => {
            if (!drag) return;
            // die Mindesthöhe achtet den Start (wer kleiner beginnt, springt nicht auf 180 px)
            const h = Math.max(
                Math.min(180, drag.h),
                Math.min(window.innerHeight - 140, drag.h + event.clientY - drag.y)
            );
            container.style.height = `${h}px`;
            container.style.maxHeight = "none";
        });
        window.addEventListener("mouseup", () => {
            if (!drag) return;
            drag = null;
            try {
                localStorage.setItem(storageKey, JSON.stringify({ width: 0, height: parseInt(container.style.height, 10) || 0 })); // prettier-ignore
            } catch {
                /* Quota — die Höhe gilt für diese Sitzung */
            }
        });
        handle.addEventListener("dblclick", (event) => {
            event.preventDefault();
            event.stopPropagation();
            container.style.height = "";
            container.style.maxHeight = "";
            try {
                localStorage.removeItem(storageKey);
            } catch {
                /* ignore */
            }
        });
    }

    // DIE LEISTUNG DER WELT — EINE QUELLE (werk11, 5.12.; Gebot 4: der Geräte-Kopf des Leitstands zeigte 208,8 ms, die Leiste zur selben
    // Zeit 114 ms): FPS · Bildzeit (`perfSense.frameMs`) · p95 der letzten 10 s (`_preisFenster`) · die Kosten des Leitstands je Bild
    // (`leitstand_ms`: die Zeit aller Griffe des Leitstands der letzten 10 s, `_leitstandMiss`, geteilt durch die Bilder derselben 10 s;
    // `leitstand_spitze_ms` der teuerste Griff) · die Kontexte, die Reiter verloren. Leser: die Leiste (`updateStatusPanel`), der Kopf
    // des eigenen Geräts im Leitstand (`_werkstattWeltKopf`: `leitstand_ms`), der Wächter jedes Geräts (scripts/werkbank.cjs `buchWache`:
    // der Kopf des Geräts im Leitstand des Meisters), die Tür (`/akt` → `leistung`)
    _leistung() {
        const s = this.state.perfSense;
        const pf = typeof this._preisFenster === "function" ? this._preisFenster(10) : null;
        const p95 = pf && Number.isFinite(pf.bild_p95_ms) ? pf.bild_p95_ms : null;
        const S = this.state.werkstatt || {};
        const K = S.kosten;
        let summe = 0;
        let spitze = 0;
        if (K) {
            const von = performance.now() - 10000;
            for (let i = 0; i < K.t.length; i++)
                if (K.t[i] >= von) ((summe += K.ms[i]), (spitze = Math.max(spitze, K.ms[i])));
        }
        const r3 = (x) => Math.round(x * 1000) / 1000;
        const bilder = pf && pf.bilder > 0 ? pf.bilder : 0;
        // DIE BÜCHER DES BILDS (die Buch-Uhr, `_uhrFalten`): ms je Bild je Buch, die größten zuerst, dazu der benannte Anteil, der
        // Rest, die Welt ohne Fremdes (der Regler), der Preis des Sinns, die Fäden und die Stocker — jeder Macher liest SEIN Buch
        const r1 = (x) => Math.round(x * 10) / 10;
        const buecher = s && s.buch ? Object.entries(s.buch).filter(([, v]) => v >= 0.05).sort((a, b) => b[1] - a[1]).slice(0, AnazhRealm.LEISTUNG_BUECHER).map(([b, v]) => [b, r1(v)]) : []; // prettier-ignore
        return {
            fps: this.state.fps || 0,
            ms: s && Number.isFinite(s.frameMs) ? Math.round(s.frameMs * 10) / 10 : null,
            p95,
            leitstand_ms: bilder ? r3(summe / bilder) : null,
            leitstand_spitze_ms: r3(spitze),
            kontext_verloren: S.kontextVerloren | 0,
            buecher,
            benannt_pct: s && Number.isFinite(s.benannt) ? Math.round(s.benannt * 1000) / 10 : null,
            rest_ms: s && Number.isFinite(s.restMs) ? r1(s.restMs) : null,
            // DIE SCHEIBEN DES BILDS (`AnazhRealm.buchScheibeVon`, `_uhrFalten`): das Budget je Bild, die Änderung der Sekunde (neue Pixel je
            // Bild, Bewegung, Uhr, Sprung), je Buch [Buch, ms je Bild, Scheibe(Änderung), Treiber] — der größte Überschuss zuerst — und
            // wer seine Scheibe riss: [Buch, ms je Bild, Scheibe, % der Bilder über ihr]
            scheiben: {
                bild_ms: AnazhRealm.BILD_SCHEIBE.bild,
                ...((s && s.scheiben) || {}),
                reisst: (s && s.riss) || [],
            },
            welt_ms: s && Number.isFinite(s.weltMs) ? r1(s.weltMs) : null,
            sinn_ms: s && Number.isFinite(s.sinnMs) ? r3(s.sinnMs) : null,
            faeden: s && s.faeden ? s.faeden : null,
            stocker: s ? s.stocker | 0 : 0,
            stocker_ohne_taeter: s ? s.stockerOhneTaeter | 0 : 0,
            feld_werke: this._feldWerkUhr(),
            nexus: this._nexusKennwert(),
            // DER PREIS DES BILDS (Bild/kosten, `_bildKostenStand`): Pässe, Stufen, die acht teuersten Gruppen mit Buch
            bild_kosten: this._bildKostenStand(true),
            verkehr: this._verkehrKennwert(),
            leute: this._leuteKennwert(), // die Köpfe je Ring und die ms je Kopf (siedlung-bewohner)
        };
    }

    // DER KENNWERT DES AUSGLEICHS (nexus 2, 6.12.): die letzte Lesung des Nexus (Saat und Leben der ärmsten Zelle, die Taten der
    // Nutzer, das Tun des Spielers in 5 min, der Druck, die Ruhe — leben-core `tatLesung`), seine Antwort (Lage, Hebel — null: Ruhe), die Zahl seiner Taten und die letzte mit Grund
    _nexusKennwert() {
        const nx = this.nexus;
        if (!nx) return null;
        const L = nx.lesung;
        const r2 = (x) => Math.round(x * 100) / 100;
        // DIE LETZTE TAT DES AUSGLEICHS, wie sie in der Welt stand (nexus 4): je Hebel sein Gesetz (die Op des Programms) und seine
        // Wirkung aus dem EINEN Buch der Taten (`state.taten`, `_tatWerten`: nur was stand) — ein Hebel ohne Eintrag wirkte nicht
        // (das Wort des Spielers hielt das Wetter, kein Wesen, ein Budget); Ort und Alter in Spiel-s
        const v = nx.letzte;
        let letzte = null;
        if (v) {
            const buch = (this.state.taten || AnazhRealm.STAND_LEER).filter((e) => e.programm === v.name);
            letzte = {
                lage: v.lage,
                grund: v.grund,
                ort: v.ort ? [Math.round(v.ort.x), Math.round(v.ort.z)] : null,
                alter_s: Math.round(this.state.spielZeit - v.t),
                hebel: v.hebel.map((h, i) => {
                    const op = v.program[i + 1][0];
                    const e = buch.find((b) => b.op === op);
                    return {
                        hebel: h,
                        gesetz: op,
                        wirkung: e ? (e.wunsch ? "wunsch " + e.args[0] : e.ergebnis || "steht") : "ohne",
                    };
                }),
            };
        }
        return {
            lesung: L ? { saat: r2(L.saat), jetzt: r2(L.jetzt), taten: L.taten, tun: L.tun, druck: r2(L.druck), ruhe_s: Math.round(L.ruheS) } : null, // prettier-ignore
            antwort: nx.antwort ? { lage: nx.antwort.lage, hebel: nx.antwort.hebel.slice(), staerke: r2(nx.antwort.staerke) } : null, // prettier-ignore
            taten: nx.taten,
            letzte,
        };
    }

    // DIE UHR DER AUTONOMEN WERKE (nexus 1, 6.12.): was die Welt ohne Wort baut (`entry.autonomous`) — wie viele stehen, wie viele
    // die letzte Minute gebaut (`art` "gebaut", `spawnArchitecture`) und verworfen (`art` "verworfen", `removeArchitecture`)
    // wurden. Bis nexus 1 gründete der Würfel des Nexus Dörfer, der Deckel von 48 Teilen verwarf das Fernste: an Markt Daetert
    // ≈ 45 Teile je Minute gebaut UND verworfen, ohne dass ein Leser es nannte. Ohne `art` → { stehen, gebaut_min, verworfen_min }
    // (Leser: `_leistung`, die Tür `/akt`). Band: ein Ort je Rasterzelle, nie je Minute (Mojang 2021, structure_set villages:
    // 34 Chunks) — mehr als 1 je Minute ist eine Mühle. Die Uhr ist die Spielzeit (`spielZeit`, s): die Minute der Welt, nie die
    // Gerätezeit (gate:wetter-wache W).
    _feldWerkUhr(art) {
        const U = this._feldWerkZeiten || (this._feldWerkZeiten = { gebaut: [], verworfen: [] });
        const jetzt = this.state.spielZeit || 0;
        for (const k in U) while (U[k].length && U[k][0] < jetzt - 60) U[k].shift();
        if (art) return void U[art].push(jetzt);
        let stehen = 0;
        for (const e of this.state.architectures || AnazhRealm.STAND_LEER) if (e && e.autonomous) stehen++;
        return { stehen, gebaut_min: U.gebaut.length, verworfen_min: U.verworfen.length };
    }

    // DIE ZAHL DES LEBENS (werk 13; Meister-Welt 6.12.: „Kreaturen 0“ in der Leiste am Markt Daetert bei ≈ 40 Menschen im Bild — das
    // Feld zählte nur die Körper des Tier-Bestands): wie viele Leiber um das Auge leben, gelesen an ihren Quellen — die Menschen jeder
    // Siedlung mit Leib (`_bewohnerSiedlungen`, je Kopf der Liste `leib`) und die Körper des Bestands (`state.creatures`, die Kappe
    // `maxCreatures` wählt sie). Kein eigener Zähler: die Leiste liest, was die Welt hält. → { menschen, tiere }
    _lebenZahl() {
        let menschen = 0;
        const siedlungen = this._bewohnerSiedlungen;
        if (siedlungen) for (const S of siedlungen.values()) for (const b of S.liste || AnazhRealm.STAND_LEER) if (b.leib) menschen++; // prettier-ignore
        return { menschen, tiere: (this.state.creatures || AnazhRealm.STAND_LEER).length };
    }

    updateStatusPanel(currentTime) {
        if (!this._statusRefs) return;
        if (currentTime - this._statusRefs.lastTick < 0.4) return;
        this._statusRefs.lastTick = currentTime;
        // DIE WERKSTATT WACHT (Gesetz 5): die Werkstatt und ihr Puls stehen — auch ohne Reiter, nach dem Boot und nach einem Tausch
        // dieses Buchs (die Kacheln nennen die Arbeiter des Hauptbuchs, bevor einer ein Studio öffnet; ihr Blatt hält die Kopfzeile frei)
        const WS = this._werkstatt;
        // ein heiß getauschtes Buch (sein Stil-Blatt ist eine andere Methode) zeichnet sofort, nicht erst beim nächsten Puls
        if (!(WS && WS.puls) || WS.stilFn !== this._werkstattStil)
            if (WS && WS.el) this._werkstattZeichneLeiste();
            else this._werkstattTafel();
        // DIE KOPFZEILE BLEIBT FREI (Schöpfer 5.12.: das rote Band der Folge lag über Kopfzeile und Leiste): die Säule der roten Bänder
        // (`_kernBanner`, oben) ist eine eigene Zeile ÜBER der Kopfzeile — ihre Höhe schiebt Kopfzeile, Leiste, Tafeln und Spalten nach
        // unten (`--kern-banner-h`, gelesen im Stil-Blatt der Werkstatt); geschrieben nur bei einer Änderung
        const saeule = document.getElementById("kern-banner-saeule");
        const bandH = saeule ? saeule.offsetHeight : 0;
        if (bandH !== this._bandH) {
            this._bandH = bandH;
            document.documentElement.style.setProperty("--kern-banner-h", bandH + "px");
        }
        const r = this._statusRefs;
        // das Wetter als Wort der Sprach-Tafel (`wetter.<wort>`, `_wetterZeile`) — nie das Wort des Gesetzes am Schirm; der Name
        // der Welt ist ein Datum (`#status-slug` trägt translate="no")
        const wz = this.state.weather ? this._wetterZeile(this.state.weather) : "—";
        this._hudSchreib(r.weather, Array.isArray(wz) ? this._t(wz[0]) : wz);
        this._hudSchreib(r.slug, this.state.worldMeta.slug || "—");
        if (this.state.playerMesh) {
            const p = this.state.playerMesh.position;
            this._hudSchreib(r.position, `${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.z.toFixed(1)}`);
        }
        if (r.fps) {
            // V18.390 — die Trias SYNERGETISCH in die bestehende Status-Bar (FPS · Bauten · Position),
            // statt eines zweiten Panels (Schöpfer-Befund „wieso nicht dort wo wir schon fps/Bauten haben").
            const s = this.state.perfSense;
            let extra = "";
            let bild = "";
            let ms = null;
            if (s) {
                const dc = Math.round(s.renderCalls || 0);
                const trisK = Math.round((s.renderTris || 0) / 1000);
                const szenePct = Math.round(this._szeneSkalaWirk() * 100);
                // DAS WORT SAGT, WAS ES IST (Schöpfer 6.12.: „die szene wird kaum oder nie über 50% geladen“): die Zahl ist die innere
                // Auflösung der Szene (`_szeneSkalaWirk`), nie ein Ladestand; was die Welt am Ort noch entfaltet (`_weltOffen`: Chunks,
                // Karten, Leiber, Häuser … die der Schirm sieht und noch nicht trägt), steht als eigene Zahl daneben, solange es offen ist
                const W = this._weltOffen();
                let offenN = 0;
                for (const k in W) offenN += W[k] | 0;
                const offen = offenN > 0 ? this._t("hud.perf-offen", { n: offenN }) : "";
                extra = this._t("hud.perf-extra", { dc, tris: trisK, szene: szenePct, offen });
                // DIE LEISTUNG OBEN (Schöpfer 5.12. 18:10: „oben die erweiterung damit man die aktive performance panel sieht und position,
                // fps“): Bildzeit und p95 aus `_leistung` (die EINE Quelle, auch des Wächters und der Tür; die Kosten des Leitstands
                // nennt der Kopf des eigenen Geräts im Leitstand — die Leiste trägt 1 832 von 1 894 px, +98 px brächen sie in zwei
                // Zeilen). Farbe NUR über dem Band (ISA-101: das Normale grau; Profi-Band p95 ≤ 33 ms, docs/roadmap.md §0.v1)
                const L = this._leistung();
                if (L.ms != null) {
                    ms = L.p95 != null ? L.p95 : L.ms;
                    bild = this._t("hud.perf-bild", { ms: Math.round(L.ms), p95: L.p95 != null ? Math.round(L.p95) : "–" }); // prettier-ignore
                }
            }
            this._hudSchreib(r.fps, String(this.state.fps || 0) + bild + extra);
            this._bildStreifen(); // der Streifen der Bildzeit am Rand der Leiste (die Buch-Uhr, `_bildStreifen`)
            const zuLang = ms != null && ms > 33;
            if (r.fps.classList.contains("rot") !== zuLang) r.fps.classList.toggle("rot", zuLang);
        }
        // die Erweiterung steht offen, wo die Werkstatt arbeitet (ein Hauptbuch steht) und niemand anders wählte (`anazh.ui.statusDev`)
        if (!this._statusDevVorgabe && this.state.werkstatt && this.state.werkstatt.buch) {
            this._statusDevVorgabe = true;
            let wahl = null;
            try {
                wahl = localStorage.getItem("anazh.ui.statusDev");
            } catch {
                /* Privacy-Modus — die Vorgabe gilt */
            }
            const leiste = document.getElementById("statusbar");
            if (wahl === null && leiste) leiste.classList.remove("dev-hidden");
        }
        if (r.leben) {
            // die Leiste trägt 1 894 px und nichts mehr (+67 px brachen fünf ihrer Felder in zwei Zeilen): die Zahl steht, ihre
            // Teilung (Menschen · Tiere) im Titel beim Überfahren
            const { menschen, tiere } = this._lebenZahl();
            this._hudSchreib(r.leben, menschen + tiere);
            this._hudSchreib(r.leben, this._t("hud.leben", { menschen, tiere }), "title");
        }
        if (r.soul) {
            // ALTLASTEN-NULL: die EINE Auflösungs-Quelle (_getSoulDef) — auch ein
            // getragener Tier-Körper (Custom-Seele bp_koerper_*) zeigt sein Label.
            const def = this._getSoulDef(this.state.player.soul || "human");
            this._hudSchreib(r.soul, (def && def.label) || "—");
        }
        if (r.architectures) {
            const counts = this.countArchitecturesNearPlayer(60);
            this._hudSchreib(r.architectures, this._t("hud.bauten-nah", { nah: counts.near, gesamt: counts.total }));
        }
        // DIE UHR DER LEISTE hat EINEN Schreiber (werk 13, Gebot 4): `_uhrAnzeigen` (stamm/bild-himmel.js) — im Gang der Uhr je 0,1 s
        // Spielzeit und nach jedem Satz (`_uhrSetzen`), beide lesen `state.timeOfDay`, dieselbe Uhr wie das Logbuch (`_logbuchZeile`).
        // Hier schrieb ein zweiter „Backup“ dieselbe Zahl je 0,4 s nach
        const e = this.state.player.emotions;
        for (const axis of Object.keys(r.emotions)) {
            const v = Math.max(0, Math.min(1, e[axis] || 0));
            r.emotions[axis].fill.style.width = `${(v * 100).toFixed(0)}%`;
            this._hudSchreib(r.emotions[axis].value, v.toFixed(2));
        }
        this._updateEmotionFeedback();
        // Gesten und Gesetze leben im Hof-Drawer: geschlossen schreibt niemand hinein, das Öffnen rendert sie frisch
        // (`_hofHandleDrawerChange`).
        if (this._uiSchubladeOffen("kreaturen")) {
            this.renderAbilitiesList();
            this.renderWorldRulesList();
        }
    }

    // Emotion-Feedback: färbt das Leisten-WORT in der Farbe der dominanten Emotion (EINE Quelle
    // _emotionState), Intensität → Opazität. Trägt die Stimmung in jeder Kamera.
    _updateEmotionFeedback() {
        const lab = this._emotionLabel;
        if (!lab) return;
        const es = this._emotionState();
        const item = typeof lab.closest === "function" ? lab.closest(".status-item") : null;
        if (es.dominant && es.intensity > 0.2) {
            const css = window.getComputedStyle(document.body).getPropertyValue(`--${es.dominant}`).trim() || "#ffffff";
            if (this._emotionLabelHideTimer) {
                clearTimeout(this._emotionLabelHideTimer);
                this._emotionLabelHideTimer = null;
            }
            if (item) item.style.display = "";
            this._hudSchreib(lab, es.label);
            lab.style.color = css;
            lab.style.opacity = "0.8";
        } else {
            lab.style.opacity = "0";
            // Nach dem 1.4-s-Fade verlässt das Item den Leisten-Flow (display:none) — mit opacity 0 bliebe
            // ein Loch und der Flex-Gap verdoppelte sich um ein unsichtbares Mitglied.
            if (item && item.style.display !== "none" && !this._emotionLabelHideTimer) {
                this._emotionLabelHideTimer = setTimeout(() => {
                    this._emotionLabelHideTimer = null;
                    if (lab.style.opacity === "0") item.style.display = "none";
                }, 1500);
            }
        }
    }

    // V18.53 Hof-Partitur — die Gesten („Der Nexus komponiert") auf denselben Stand wie die Regeln:
    // jede Geste ist eine EINMALIGE Tat (✦), zeigt WANN sie wirkte, ist direkt vergessbar (✕) + die Liste
    // ist gekappt/„leerbar" (Schöpfer-Befund: „kann nicht stoppen/löschen, die Liste wächst aus dem Bild").
    renderAbilitiesList() {
        const r = this._statusRefs;
        if (!r || !r.abilities) return;
        const list = this.state.dsl.abilities;
        const now = this.state.spielZeit;
        const GESTEN_SHOWN = 6;
        const expanded = !!this.state.hofGestenExpanded;
        // Neueste zuerst; default die Top-N, „alle"-Toggle zeigt mehr (wie die Regel-Gruppe).
        const ordered = list.slice().reverse();
        const shown = expanded ? ordered : ordered.slice(0, GESTEN_SHOWN);
        const hidden = ordered.length - shown.length;
        const signature = AnazhRealm._zeichenSig(
            `${list.length}:${expanded ? "E" : "C"}:` + shown.map((a) => `${a.name}:${a.source || "?"}`).join("|")
        );
        if (signature === r.abilitiesSignature) return;
        r.abilitiesSignature = signature;
        const container = r.abilities;
        container.innerHTML = "";
        if (list.length === 0) {
            const empty = document.createElement("div");
            empty.className = "ability-empty";
            empty.textContent = this._t("hud.gesten-leer");
            container.appendChild(empty);
            return;
        }
        // Gruppen-Kopf: Anzahl + „leeren" + (bei vielen) der Auf-/Zuklappen-Toggle.
        const headRow = document.createElement("div");
        headRow.className = "worldrule-group-head nexus";
        const lbl = document.createElement("span");
        lbl.textContent =
            expanded || hidden === 0
                ? this._t("hud.gesten-kopf", { n: list.length })
                : this._t("hud.gesten-kopf-juengste", { n: list.length, gezeigt: shown.length });
        headRow.appendChild(lbl);
        const headBtns = document.createElement("span");
        if (ordered.length > GESTEN_SHOWN) {
            const toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "worldrule-toggle";
            toggle.textContent = expanded ? this._t("hud.weniger") : this._t("hud.alle-n", { n: ordered.length });
            toggle.setAttribute("data-toggle-abilities", "1");
            headBtns.appendChild(toggle);
        }
        const clear = document.createElement("button");
        clear.type = "button";
        clear.className = "worldrule-toggle";
        clear.textContent = this._t("hud.leeren");
        clear.setAttribute("data-clear-abilities", "1");
        clear.setAttribute("aria-label", this._t("hud.gesten-verwerfen"));
        headBtns.appendChild(clear);
        headRow.appendChild(headBtns);
        container.appendChild(headRow);
        const fmtAgo = (sec) => {
            const d = Math.max(0, Math.round(now - sec));
            return d < 60 ? this._t("hof.vor-s", { n: d }) : this._t("hof.vor-m", { n: Math.round(d / 60) });
        };
        for (const ability of shown) {
            const row = document.createElement("div");
            const src = ability.source || "unknown";
            row.className = `ability-row source-${src}`;
            const head = document.createElement("div");
            head.className = "ability-head";
            const kind = document.createElement("span");
            kind.className = "ability-kind";
            kind.textContent = this._t("hud.geste");
            kind.title = this._t("hud.geste-titel");
            // der Name der Geste: ihr Etikett (die Nexus-Geste, Zeile der Tafel), sonst ihr Name (ein Wort des Spielers, Daten)
            const wort = Array.isArray(ability.etikett) ? ability.etikett : String(ability.name);
            const name = document.createElement("span");
            name.className = "name";
            name.textContent = Array.isArray(wort) ? this._t(wort[0], wort[1]) : wort;
            head.appendChild(kind);
            head.appendChild(name);
            // WANN sie wirkte (Schöpfer-Befund „sehe nicht ob sie feuern") — die Geste ist einmalig, also „vor Xs".
            if (Number.isFinite(ability.createdAt)) {
                const when = document.createElement("span");
                when.className = "rule-status";
                when.textContent = fmtAgo(ability.createdAt);
                head.appendChild(when);
            }
            const run = document.createElement("button");
            run.type = "button";
            run.textContent = "▶";
            run.setAttribute("data-run-ability", ability.name);
            run.setAttribute("aria-label", this._t("hud.geste-wirken", { name: wort }));
            head.appendChild(run);
            const forget = document.createElement("button");
            forget.type = "button";
            forget.textContent = "✕";
            forget.setAttribute("data-forget-ability", ability.name);
            forget.setAttribute("aria-label", this._t("hud.geste-vergessen", { name: wort }));
            head.appendChild(forget);
            row.appendChild(head);
            // die Beschreibung aus dem Programm, in der Sprache von jetzt (`describeProgram`)
            if (Array.isArray(ability.program)) {
                const desc = document.createElement("div");
                desc.className = "ability-desc";
                this._tSetze(desc, ...this.describeProgram(ability.program));
                row.appendChild(desc);
            }
            container.appendChild(row);
        }
        if (hidden > 0) {
            const more = document.createElement("div");
            more.className = "worldrule-more";
            more.textContent = this._t("hud.aeltere-gesten", { n: hidden });
            container.appendChild(more);
        }
    }

    // Gesetze-Sektion: listet state.worldRules im Row-Pattern der Fähigkeiten-UI (kein Parallel-Panel);
    // eine Regel STEHT (kein ▶) → ✕ vergessen (nur Mensch-Regeln; Nexus-Regeln verfallen per ttl).
    // describeProgram macht Regeln lesbar; Signature-Diff hält den Re-Render billig.
    // Persistenz-Status: „pausiert" / „permanent" (ttlSec==null) / „verfällt in ~Ns" (10-s-granular);
    // eigene Methode, damit Signatur + Label sie teilen.
    _worldRuleStatusLabel(rule, now) {
        if (rule.disabled) return this._t("hud.pausiert");
        if (rule.ttlSec == null) return this._t("hud.permanent");
        const rem = Math.max(0, Math.ceil((rule.ttlSec - (now - rule.born)) / 10) * 10);
        return this._t("hud.verfaellt", { n: rem });
    }

    // Live-Aktivitäts-Faden eines Gesetzes: „⚡ feuert" (innerhalb threadRecentSec), sonst
    // „⚡ aktiv · N×", „ruht" (nie gefeuert), „pausiert". EINE Quelle für Namen-Span UND Render-Signatur;
    // bounded: „feuert" bleibt stabil während des Feuerns (Frist > everySec), ein Re-Render beim
    // Verstummen.
    _worldRuleActivityLabel(rule, now) {
        if (rule.disabled) return this._t("hud.pausiert");
        const fires = rule.fires || 0;
        if (fires === 0) return this._t("hud.ruht");
        if (now - rule.lastFired <= AnazhRealm.WORLD_RULES.threadRecentSec) return this._t("hud.feuert");
        return this._t("hud.aktiv", { n: fires });
    }

    // V18.52 Hof-Partitur — EINE Regel-Karte (wiederverwendet in beiden Gruppen). Der gelernte WERT
    // (`rule.value`, V17.43) wird endlich GELESEN: ein Chip an ephemeren Nexus-Regeln (Konsum V17.31).
    _buildWorldRuleRow(rule, now) {
        // der Geber eines Spieler-Gesetzes (`_gesetzGeber`: du oder der Mitspieler, dessen Satz reiste)
        const geber = this._gesetzGeber(rule);
        const src = geber
            ? "human"
            : rule.source === "nexus"
              ? "nexus"
              : rule.source && rule.source.startsWith("llm")
                ? "llm"
                : "unknown";
        const permanent = rule.ttlSec == null; // Spieler-Gesetz ODER adoptierte (gepinnte) Nexus-Regel
        const mkBtn = (label, attr, aria) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = label;
            b.setAttribute(attr, String(rule.id));
            b.setAttribute("aria-label", aria);
            return b;
        };
        const row = document.createElement("div");
        row.className = `ability-row source-${src}` + (rule.disabled ? " rule-disabled" : "");
        const head = document.createElement("div");
        head.className = "ability-head";
        const name = document.createElement("span");
        const activity = this._worldRuleActivityLabel(rule, now);
        name.className = "name" + (activity === this._t("hud.feuert") ? " rule-firing" : "");
        name.textContent = activity;
        const source = document.createElement("span");
        source.className = "source";
        // die Gesetze der Gefühle (`emotion:<achse>`, feld-sprache) heißen wie ihr Gefühl in der Sprache von jetzt — bis hier
        // stand die Kennung „emotion:joy“ im Hof
        const quelle = /^emotion:/.test(rule.source || "")
            ? AnazhRealm._tafelName(AnazhRealm.EMOTION_LABEL, rule.source.slice(8))
            : rule.source;
        source.textContent =
            (geber || (src === "nexus" ? this._t("hud.nexus") : src === "llm" ? this._t("hud.grok") : quelle)) +
            (rule.pinned ? " ★" : "");
        const status = document.createElement("span");
        status.className = "rule-status" + (permanent ? " perma" : "");
        status.textContent = this._worldRuleStatusLabel(rule, now);
        head.appendChild(name);
        head.appendChild(source);
        head.appendChild(status);
        // Der gelernte WERT — nur an ephemeren Experimenten (die permanenten sind bereits adoptiert).
        if (!permanent) {
            const v = rule.value || 0;
            const chip = document.createElement("span");
            chip.className = "rule-value-chip " + (v > 0.05 ? "val-pos" : v < -0.05 ? "val-neg" : "val-neu");
            chip.textContent = (v >= 0 ? "+" : "") + v.toFixed(2);
            chip.title = this._t("hud.wert-titel");
            head.appendChild(chip);
        }
        if (permanent) {
            head.appendChild(mkBtn(rule.pinned ? "★" : "☆", "data-pin-rule", this._t("hud.favorit")));
            head.appendChild(
                mkBtn(
                    rule.disabled ? "▶" : "⏸",
                    "data-toggle-rule",
                    rule.disabled ? this._t("hud.gesetz-aktivieren") : this._t("hud.gesetz-pausieren")
                )
            );
            head.appendChild(mkBtn("✕", "data-forget-rule", this._t("hud.gesetz-vergessen")));
        } else {
            // V18.53 — ein ephemeres Nexus-Experiment ist DIREKT steuerbar, ohne erst zu pinnen (Schöpfer-Befund
            // „muss zuerst pinnen, um Stopp/Löschen zu nutzen"): 📌 behalten · ⏸ verstummen (das Experiment bleibt,
            // stört aber nicht — respektiert die Welt-Autonomie) · ✕ verwerfen (dein Recht, in JEDEM Modus).
            head.appendChild(mkBtn("📌", "data-pin-rule", this._t("hud.experiment-behalten")));
            head.appendChild(
                mkBtn(
                    rule.disabled ? "▶" : "⏸",
                    "data-toggle-rule",
                    rule.disabled ? this._t("hud.experiment-aktivieren") : this._t("hud.experiment-verstummen")
                )
            );
            head.appendChild(mkBtn("✕", "data-forget-rule", this._t("hud.experiment-verwerfen")));
        }
        row.appendChild(head);
        const desc = document.createElement("div");
        desc.className = "ability-desc";
        this._tSetze(desc, ...this.describeProgram(["rule", rule.cond, rule.effect]));
        row.appendChild(desc);
        return row;
    }

    renderWorldRulesList() {
        const r = this._statusRefs;
        if (!r || !r.worldrules) return;
        const now = this.state.spielZeit; // die Uhr der Gesetze (`_tickWorldRules`)
        const mode = typeof this.getGameMode === "function" ? this.getGameMode() : "frieden";
        const all = this.state.worldRules || [];
        // Zwei Gruppen: DEINE Gesetze (Mensch + adoptiert, stabil, oben) ↔ DER NEXUS ERPROBT (ephemer,
        // nach gelerntem WERT sortiert, nur Top-N) — die Experimente begraben nicht die eigenen Regeln.
        const yours = all
            .filter((x) => this._gesetzGeber(x) || x.pinned)
            .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || a.id - b.id);
        const nexus = all
            .filter((x) => !(this._gesetzGeber(x) || x.pinned))
            .sort((a, b) => (b.value || 0) - (a.value || 0) || (b.fires || 0) - (a.fires || 0) || a.id - b.id);
        const NEXUS_SHOWN = 5;
        const expanded = !!this.state.hofNexusExpanded;
        const nexusShown = expanded ? nexus : nexus.slice(0, NEXUS_SHOWN);
        const nexusHidden = nexus.length - nexusShown.length;
        // Signatur = die GEZEIGTE Komposition + ihr Live-Puls (re-rendert, wenn sich Reihenfolge/Status/Wert ändert).
        const sigOf = (x) =>
            `${x.id}:${x.pinned ? "p" : "_"}:${x.disabled ? "x" : "_"}:${(x.value || 0).toFixed(1)}:` +
            `${this._worldRuleActivityLabel(x, now)}:${this._worldRuleStatusLabel(x, now)}`;
        const signature = AnazhRealm._zeichenSig(
            `${mode}|${expanded ? "E" : "C"}|Y:${yours.map(sigOf).join(",")}|N:${nexusShown.map(sigOf).join(",")}|h:${nexusHidden}`
        );
        if (signature === r.worldrulesSignature) return;
        r.worldrulesSignature = signature;
        const container = r.worldrules;
        container.innerHTML = "";
        if (all.length === 0) {
            const empty = document.createElement("div");
            empty.className = "ability-empty";
            empty.textContent = this._t("hud.gesetze-leer", { vorlage: AnazhRealm.GESETZ_VORLAGEN[0] });
            container.appendChild(empty);
            return;
        }
        // Gruppe 1 — DEINE GESETZE (stabil, manipulierbar, oben).
        const yourHead = document.createElement("div");
        yourHead.className = "worldrule-group-head";
        yourHead.textContent = this._t("hud.deine-gesetze", { n: yours.length });
        container.appendChild(yourHead);
        if (yours.length === 0) {
            const hint = document.createElement("div");
            hint.className = "ability-empty";
            hint.textContent = this._t("hud.gesetze-eigene-leer");
            container.appendChild(hint);
        } else {
            for (const rule of yours) container.appendChild(this._buildWorldRuleRow(rule, now));
        }
        // Gruppe 2 — DER NEXUS ERPROBT (ephemer, wert-sortiert, Top-N + Auf-/Zuklappen).
        if (nexus.length > 0) {
            const nexHead = document.createElement("div");
            nexHead.className = "worldrule-group-head nexus";
            const lbl = document.createElement("span");
            lbl.textContent =
                expanded || nexusHidden === 0
                    ? this._t("hud.nexus-erprobt", { n: nexus.length })
                    : this._t("hud.nexus-erprobt-wertvollste", { n: nexus.length, gezeigt: nexusShown.length });
            nexHead.appendChild(lbl);
            if (nexus.length > NEXUS_SHOWN) {
                const toggle = document.createElement("button");
                toggle.type = "button";
                toggle.className = "worldrule-toggle";
                toggle.textContent = expanded ? this._t("hud.weniger") : this._t("hud.alle-n", { n: nexus.length });
                toggle.addEventListener("click", () => {
                    this.state.hofNexusExpanded = !expanded;
                    this.renderWorldRulesList();
                });
                nexHead.appendChild(toggle);
            }
            container.appendChild(nexHead);
            for (const rule of nexusShown) container.appendChild(this._buildWorldRuleRow(rule, now));
            if (nexusHidden > 0) {
                const more = document.createElement("div");
                more.className = "worldrule-more";
                more.textContent = this._t("hud.weitere-geringer", { n: nexusHidden });
                container.appendChild(more);
            }
        }
    }

    // DIE GERÄTE-GRENZEN (G1): was JEDER WebGPURenderer der Seite vom Gerät verlangt (Welt · Feed-/Hof-/Ich-Bühne · Workshop-
    // Preview) — der EINE forceWebGL-Hook und je Stufe die Grenzen des EINEN Adapters der Holz-Wahl (`GERAET_GRENZEN`). Ohne
    // `requiredLimits` gibt WebGPU dem Gerät die Standard-Grenzen (16 Texturen · 16 Sampler · 8 Speicher-Puffer je Stufe), auch
    // wenn der Adapter 48 Texturen trägt: der Boden-Stoff des Fern-Rings (17) sagte ab. Die Bühnen entstehen nach dem Boot und
    // lesen den Adapter synchron; ein Renderer vor der Holz-Wahl bricht laut (jede Münzstelle meldet ihren Fehlschlag als ERROR).
    _rendererGeraet() {
        if (this._adapter === undefined)
            throw new Error("GERÄTE-GRENZEN: ein Renderer vor der Adapter-Frage der Holz-Wahl (`_holzWahl` beim Boot)");
        const a = this._adapter;
        const requiredLimits = {};
        if (a)
            for (const k of AnazhRealm.GERAET_GRENZEN)
                if (Number.isFinite(a.limits[k])) requiredLimits[k] = a.limits[k];
        return { forceWebGL: AnazhRealm._forceWebGL(), requiredLimits };
    }

    // Welle 6.X.4 D2 (Audit 17.05.2026) — Drei Schieber: Master-Volume,
    // Umgebungsgeräusche, Render-Ring-Radius. Lädt persistierte Werte
    // aus localStorage. Master + Umgebung wirken live auf den Master-Bus und
    // den Bus der Klang-Welt. Render-Ring greift im nächsten worldgen-Tick.
    // DER STAND IM MENÜ: jeder Regler und Schalter, dessen Wert im Stand reist, zeigt ihn — beim Bau des Menüs und nach dem Laden
    // des Stands (`loadState` läuft nach `slidersInitDOM`: bis w15-farbsicht zeigte das Menü nach dem Neuladen Ziel-FPS,
    // Szenen-Skala, LOD-Referenz, Perf-Panel und Untertitel im Default, während der Stand den geladenen Wert fuhr). Die Hörer der
    // Regler schreiben den Stand (`slidersInitDOM`), dieser EINE Spiegel liest ihn.
    _menueZeigtStand() {
        if (typeof document === "undefined") return;
        const st = this.state;
        const el = (id) => document.getElementById(id);
        const setze = (id, wert, text) => {
            const e = el(id);
            if (!e) return;
            if (typeof wert === "boolean") e.checked = wert;
            else e.value = String(wert);
            if (text != null && el(id + "-val")) el(id + "-val").textContent = text;
        };
        const fps = Math.max(
            30,
            Math.min(
                60,
                Math.round(
                    1000 / (Number.isFinite(st.perfTargetMs) ? st.perfTargetMs : AnazhRealm.PERF_TARGET_MS) / 5
                ) * 5
            )
        );
        setze("slider-fpstarget", fps, this._t("rede.fps-wert", { fps }));
        const sk = Math.round((st.szeneSkala == null ? AnazhRealm.SZENE_SKALA : st.szeneSkala) * 100);
        setze("slider-szeneskala", sk, `${sk} %`);
        const lod = Math.max(4, Math.min(30, Math.round(Number.isFinite(st.lodRef) ? st.lodRef : 14)));
        setze("slider-lodref", lod, `${lod} m`);
        setze("untertitel-toggle", st.untertitel === true);
        // spielgang.K4 — der Zugang
        const Z = st.zugang || {};
        setze("farbsicht-wahl", AnazhRealm.FARBSICHT.arten.includes(Z.farbsicht) ? Z.farbsicht : "aus");
        const grad = Math.round(Number.isFinite(Z.fov) ? Z.fov : AnazhRealm.KAM_FOV_GRAD);
        setze("slider-sichtfeld", grad, `${grad}°`);
        setze("kopfwackeln-toggle", Z.wackeln !== false);
        setze("unschaerfe-toggle", Z.unschaerfe !== false);
    }

    slidersInitDOM() {
        if (typeof document === "undefined") return;
        // Persistierte Werte laden
        if (typeof localStorage !== "undefined") {
            try {
                const mv = parseFloat(localStorage.getItem("anazh.audio.masterVol"));
                if (Number.isFinite(mv) && mv >= 0 && mv <= 1) this.state.symphony.masterVolume = mv;
                const pv = parseFloat(localStorage.getItem("anazh.audio.pingVol"));
                if (Number.isFinite(pv) && pv >= 0 && pv <= 1) this.state.symphony.creaturePingVolume = pv;
                // V8.15 — TTS-Stimme-Volume separat persistiert.
                const vv = parseFloat(localStorage.getItem("anazh.audio.voiceVol"));
                if (Number.isFinite(vv) && vv >= 0 && vv <= 1) this.state.symphony.voiceVolume = vv;
                const rr = parseInt(localStorage.getItem("anazh.world.ringRadius"), 10);
                if (Number.isFinite(rr) && rr >= 1 && rr <= 12) this.state.chunkRingRadius = rr;
            } catch {
                /* ignore */
            }
        }
        // Helper: Ring-Radius zu Format-String (1 → "3×3", 2 → "5×5", …)
        const ringText = (r) => `${r * 2 + 1}×${r * 2 + 1}`;
        // Master Slider
        const ms = document.getElementById("slider-master");
        const msv = document.getElementById("slider-master-val");
        if (ms) {
            ms.value = String(Math.round((this.state.symphony.masterVolume || 1) * 100));
            if (msv) msv.textContent = `${ms.value}%`;
            ms.addEventListener("input", () => {
                const v = parseFloat(ms.value) / 100;
                this.state.symphony.masterVolume = v;
                if (msv) msv.textContent = `${ms.value}%`;
                // Live-Update wenn Audio-Graph läuft (EIN Mischpult: UMWELT.masterBasis, Wirt und Lab)
                if (this.state.symphony.masterGain) {
                    this.state.symphony.masterGain.gain.value = AnazhRealm._umweltGesetz().UMWELT.masterBasis * v;
                }
                if (typeof localStorage !== "undefined") {
                    try {
                        localStorage.setItem("anazh.audio.masterVol", String(v));
                    } catch {
                        /* ignore */
                    }
                }
            });
        }
        // Pings Slider
        const ps = document.getElementById("slider-pings");
        const psv = document.getElementById("slider-pings-val");
        if (ps) {
            ps.value = String(Math.round((this.state.symphony.creaturePingVolume || 1) * 100));
            if (psv) psv.textContent = `${ps.value}%`;
            ps.addEventListener("input", () => {
                const v = parseFloat(ps.value) / 100;
                this.state.symphony.creaturePingVolume = v;
                // Der Regler IST der Bus der Klang-Welt (Wind · Wasser · Glut · Regen · Vögel · Tier-Rufe).
                const sym = this.state.symphony;
                if (sym.enabled && sym.ctx && sym.umwelt)
                    sym.umwelt.bus.gain.setTargetAtTime(v, sym.ctx.currentTime, 0.1);
                if (psv) psv.textContent = `${ps.value}%`;
                if (typeof localStorage !== "undefined") {
                    try {
                        localStorage.setItem("anazh.audio.pingVol", String(v));
                    } catch {
                        /* ignore */
                    }
                }
            });
        }
        // V8.15 — Voice (TTS) Slider
        const vs = document.getElementById("slider-voice");
        const vsv = document.getElementById("slider-voice-val");
        if (vs) {
            vs.value = String(Math.round((this.state.symphony.voiceVolume || 1) * 100));
            if (vsv) vsv.textContent = `${vs.value}%`;
            vs.addEventListener("input", () => {
                const v = parseFloat(vs.value) / 100;
                this.state.symphony.voiceVolume = v;
                if (vsv) vsv.textContent = `${vs.value}%`;
                if (typeof localStorage !== "undefined") {
                    try {
                        localStorage.setItem("anazh.audio.voiceVol", String(v));
                    } catch {
                        /* ignore */
                    }
                }
            });
        }
        // Ring-Radius Slider
        const rs = document.getElementById("slider-ring");
        const rsv = document.getElementById("slider-ring-val");
        // Welle 6.X.4 — der Ring-Radius-Slider treibt chunkRingRadius, den
        // Pruning-Radius (`_pruneDistantVoxelChunks` liest ihn direkt).
        const applyRingRadius = (v) => {
            this.state.chunkRingRadius = v;
            if (rsv) rsv.textContent = ringText(v);
        };
        if (rs) {
            rs.value = String(this.state.chunkRingRadius || 4);
            applyRingRadius(parseInt(rs.value, 10));
            rs.addEventListener("input", () => {
                // V8.40 — Regler-Bereich 1–8; Welle E (E2): erweitert auf 1–12
                // (3×3 … 25×25). Die fernen Ringe 9–12 sind dank der LOD-Pyramide
                // (E1) billig (LOD2/LOD3) → Weitsicht bis ~518 m ohne FPS-Einbruch.
                const v = Math.max(1, Math.min(12, parseInt(rs.value, 10)));
                applyRingRadius(v);
                if (typeof localStorage !== "undefined") {
                    try {
                        localStorage.setItem("anazh.world.ringRadius", String(v));
                    } catch {
                        /* ignore */
                    }
                }
            });
        }

        // Wald-Perf-Regler: jeder setzt ein kanonisches State-Feld, das der EINE Perf-Regler
        // (`_nexusPerfActuate`) bzw. der SSE-LOD-Leser (`_lodPerceptionDistance`) liest — kein
        // Parallel-Regler; persistiert via Snapshot. Die Sichtweite ist der Ring-Slider (chunkRingRadius).
        // (1) Ziel-FPS: PID-Sollwert `perfTargetMs = 1000/fps`.
        const fpsS = document.getElementById("slider-fpstarget");
        const fpsSv = document.getElementById("slider-fpstarget-val");
        if (fpsS) {
            fpsS.addEventListener("input", () => {
                const fps = Math.max(30, Math.min(60, parseInt(fpsS.value, 10) || 60));
                this.state.perfTargetMs = Math.round(1000 / fps);
                if (fpsSv) fpsSv.textContent = this._t("rede.fps-wert", { fps });
            });
        }
        // (2) DIE SZENEN-SKALA (K50): die interne Auflösung der Szene (50..100 %), die zeitliche Auflösung löst auf die
        // Ausgabe auf; der neue Wert legt die Ziele im nächsten Frame neu an (`_loopRender`).
        const skS = document.getElementById("slider-szeneskala");
        const skSv = document.getElementById("slider-szeneskala-val");
        if (skS) {
            skS.addEventListener("input", () => {
                const pct = Math.max(50, Math.min(100, parseInt(skS.value, 10) || 75));
                this.state.szeneSkala = pct / 100;
                if (skSv) skSv.textContent = `${pct} %`;
            });
        }
        // (3) LOD-Referenz (Vorlage `_lodU.uLodRef`): die Screen-Space-Error-Bezugshöhe
        // `state.lodRef` (Subsystem A's EINE Quelle), die der SSE-LOD-Leser LIVE liest.
        const lodS = document.getElementById("slider-lodref");
        const lodSv = document.getElementById("slider-lodref-val");
        if (lodS) {
            lodS.addEventListener("input", () => {
                const v = Math.max(4, Math.min(30, parseInt(lodS.value, 10) || 14));
                this.state.lodRef = v;
                if (lodSv) lodSv.textContent = `${v} m`;
            });
        }
        // spielgang.K4 — die Untertitel der Klang-Welt (default aus): aus, fällt jede stehende Zeile.
        const utCb = document.getElementById("untertitel-toggle");
        if (utCb) {
            utCb.addEventListener("change", () => {
                this.state.untertitel = !!utCb.checked;
                const buch = this.state._untertitel;
                if (!this.state.untertitel && buch)
                    for (const schl of [...buch.offen.keys()]) this._untertitelWeg(schl);
            });
        }
        // spielgang.K4 — DER ZUGANG: jede Wahl schreibt `state.zugang` (die EINE Quelle; die Kette und das Rig lesen sie je Bild),
        // die Schalter zeigt `_menueZeigtStand` (auch nach dem Laden des Stands)
        const zg = () => (this.state.zugang = this.state.zugang || {});
        const fsW = document.getElementById("farbsicht-wahl");
        if (fsW)
            fsW.addEventListener(
                "change",
                () => (zg().farbsicht = AnazhRealm.FARBSICHT.arten.includes(fsW.value) ? fsW.value : "aus")
            );
        const svS = document.getElementById("slider-sichtfeld");
        if (svS)
            svS.addEventListener("input", () => {
                Object.assign(zg(), { fov: AnazhRealm._zugangFov(parseInt(svS.value, 10) || AnazhRealm.KAM_FOV_GRAD) });
                this._menueZeigtStand();
            });
        for (const [id, feld] of [
            ["kopfwackeln-toggle", "wackeln"],
            ["unschaerfe-toggle", "unschaerfe"],
        ]) {
            const cb = document.getElementById(id);
            if (cb) cb.addEventListener("change", () => (zg()[feld] = !!cb.checked));
        }
        this._menueZeigtStand();
        // V18.472 — der Perf-Export-Button (unter dem Panel-Toggle): lädt den
        // Flugschreiber-Trace (+ Sekunden-Ring) als .json herunter — die Datei,
        // die der Schöpfer im Chat zustellt. EINE Quelle (_flightRecorderBuildTrace).
        const expBtn = document.getElementById("perf-export-btn");
        if (expBtn) {
            expBtn.addEventListener("click", () => {
                const r2 = this._exportPerfTrace();
                const st2 = document.getElementById("perf-export-status");
                if (st2)
                    st2.textContent = r2
                        ? this._t("hud.perf-datei", { name: r2.name, kb: Math.round(r2.bytes / 1024) })
                        : this._t("hud.perf-keine-daten");
            });
        }

        // Welle 6.G3 (V8.24) — Tag-Nacht-Slider + Tageszeit-Slider.
        // Tag-Länge: 1-60 Min. Tageszeit: 0-1000 (skaliert auf 0..1, drei
        // Nachkomma-Stellen-Präzision damit Drag smooth fühlt).
        const dl = document.getElementById("slider-daylength");
        const dlVal = document.getElementById("slider-daylength-val");
        if (dl) {
            // Persistierte Tag-Länge aus localStorage einlesen (Init).
            try {
                if (typeof localStorage !== "undefined") {
                    const stored = localStorage.getItem("anazh.dayLengthMinutes");
                    if (stored) {
                        const v = Math.max(
                            this.constructor.DAY_LENGTH_MIN_MINUTES,
                            Math.min(
                                this.constructor.DAY_LENGTH_MAX_MINUTES,
                                parseInt(stored, 10) || this.constructor.DAY_LENGTH_DEFAULT_MINUTES
                            )
                        );
                        this.state.dayLengthMinutes = v;
                    }
                }
            } catch (e) {
                void e;
            }
            dl.value = String(this.state.dayLengthMinutes || this.constructor.DAY_LENGTH_DEFAULT_MINUTES);
            if (dlVal) dlVal.textContent = this._t("hud.minuten", { n: dl.value });
            dl.addEventListener("input", () => {
                const v = parseInt(dl.value, 10);
                this.setDayLength(v);
                if (dlVal) dlVal.textContent = this._t("hud.minuten", { n: v });
            });
        }

        const tod = document.getElementById("slider-timeofday");
        const todVal = document.getElementById("slider-timeofday-val");
        if (tod) {
            // Der Regler zeigt die Welt-Zeit (`_uhrAnzeigen`, im Gang der Uhr) und stellt sie als Hand des Spielers.
            this._tageszeitRegler = { tod, todVal };
            this._uhrAnzeigen(typeof this.state.timeOfDay === "number" ? this.state.timeOfDay : 0.5);
            tod.addEventListener("input", () => {
                this.setTimeOfDay(parseInt(tod.value, 10) / 1000, "regler");
            });
        }

        // V13.9 — Wasser-Cull-Slider (uMinDepth). Range 0..200 → minDepth
        // 0..0.02 (Schritt 0.0001), feinfühlig im dünnen Lineardepth-Bereich.
        const wcS = document.getElementById("slider-watercull");
        const wcVal = document.getElementById("slider-watercull-val");
        if (wcS) {
            const w0 =
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.waterCull)
                    ? this.state.atmosphere.waterCull
                    : 0.0025;
            wcS.value = String(Math.round(w0 * 10000));
            if (wcVal) wcVal.textContent = w0.toFixed(4);
            wcS.addEventListener("input", () => {
                const raw = parseInt(wcS.value, 10) / 10000;
                const v = this.setWaterCull(raw);
                if (wcVal) wcVal.textContent = v.toFixed(4);
            });
        }
        // V18.14 M1 — Fluss-Schaum-Tiefe (uDepthFoam, m): Schaum nur bis dieser ECHTEN Tiefe.
        const dfS = document.getElementById("slider-waterdepthfoam");
        const dfVal = document.getElementById("slider-waterdepthfoam-val");
        if (dfS) {
            const f0 =
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.waterDepthFoam)
                    ? this.state.atmosphere.waterDepthFoam
                    : 1.2;
            dfS.value = String(Math.round(f0 * 10));
            if (dfVal) dfVal.textContent = f0.toFixed(1) + " m";
            dfS.addEventListener("input", () => {
                const v = this.setWaterDepthFoam(parseInt(dfS.value, 10) / 10);
                if (dfVal) dfVal.textContent = v.toFixed(1) + " m";
            });
        }
        // Kavitäts-AO (0..200 % → aoScale 0..2) + Kanten-Schärfe (0..100 → local-contrast 0..1);
        // Live-Wert im Label.
        const aoS = document.getElementById("slider-cavityao");
        const aoVal = document.getElementById("slider-cavityao-val");
        if (aoS) {
            const a0 =
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.cavityAO)
                    ? this.state.atmosphere.cavityAO
                    : 1.0;
            aoS.value = String(Math.round(a0 * 100));
            if (aoVal) aoVal.textContent = `${Math.round(a0 * 100)} %`;
            aoS.addEventListener("input", () => {
                const pct = parseInt(aoS.value, 10);
                this.setCavityAO(pct / 100);
                if (aoVal) aoVal.textContent = `${pct} %`;
            });
        }
        // Cel-Kontrast (Stufen-Spreizung), Mikro-Struktur (Textur) + Terrain-Nacht-Boden als Live-Regler.
        const mtS = document.getElementById("slider-microtex");
        const mtVal = document.getElementById("slider-microtex-val");
        if (mtS) {
            const m0 =
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.microStrength)
                    ? this.state.atmosphere.microStrength
                    : AnazhRealm.AERIAL.microStrength;
            mtS.value = String(Math.round(m0 * 100));
            if (mtVal) mtVal.textContent = m0.toFixed(2);
            mtS.addEventListener("input", () => {
                const v = parseInt(mtS.value, 10) / 100;
                this.setMicroStrength(v);
                if (mtVal) mtVal.textContent = v.toFixed(2);
            });
        }
        // V18.210 (§1-A2) — der R5-STRUKTUR-BOOST-Slider „Struktur-Tiefe"
        // (Default 1.3, Range 0.5..2.5 via input 50..250, multipliziert das
        // micro-Gewicht für Strukturen — das LEBT, kein V18.65-Knopf-ohne-Loop).
        const stbS = document.getElementById("slider-structureboost");
        const stbVal = document.getElementById("slider-structureboost-val");
        if (stbS) {
            const s0 =
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.r5StructureBoost)
                    ? this.state.atmosphere.r5StructureBoost
                    : AnazhRealm.R5_STRUCTURE_TEXTURE.microBoost;
            stbS.value = String(Math.round(s0 * 100));
            if (stbVal) stbVal.textContent = s0.toFixed(2);
            stbS.addEventListener("input", () => {
                const v = parseInt(stbS.value, 10) / 100;
                this.setStructureBoost(v);
                if (stbVal) stbVal.textContent = v.toFixed(2);
            });
        }
        const esS = document.getElementById("slider-edgesharp");
        const esVal = document.getElementById("slider-edgesharp-val");
        if (esS) {
            const e0 =
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.kantenSchaerfe)
                    ? this.state.atmosphere.kantenSchaerfe
                    : 0;
            esS.value = String(Math.round(e0 * 100));
            if (esVal) esVal.textContent = e0.toFixed(2);
            esS.addEventListener("input", () => {
                const pct = parseInt(esS.value, 10);
                const v = this.setEdgeSharp(pct / 100);
                if (esVal) esVal.textContent = v.toFixed(2);
            });
        }
        const txS = document.getElementById("slider-surftex");
        const txVal = document.getElementById("slider-surftex-val");
        if (txS) {
            const t0 =
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.triplanar)
                    ? this.state.atmosphere.triplanar
                    : 1.0;
            txS.value = String(Math.round(t0 * 100));
            if (txVal) txVal.textContent = `${Math.round(t0 * 100)} %`;
            txS.addEventListener("input", () => {
                const pct = parseInt(txS.value, 10);
                this.setSurfaceTexture(pct / 100);
                if (txVal) txVal.textContent = `${pct} %`;
            });
        }
        const cvS = document.getElementById("slider-colorvar");
        const cvVal = document.getElementById("slider-colorvar-val");
        if (cvS) {
            const c0 =
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.colorVar)
                    ? this.state.atmosphere.colorVar
                    : 1.0;
            cvS.value = String(Math.round(c0 * 100));
            if (cvVal) cvVal.textContent = `${Math.round(c0 * 100)} %`;
            cvS.addEventListener("input", () => {
                const pct = parseInt(cvS.value, 10);
                this.setColorVariation(pct / 100);
                if (cvVal) cvVal.textContent = `${pct} %`;
            });
        }
        // Schatten-Reichweite (Frustum-Halbbreite 80..400 m; kleiner = schärfere Texel) + Schatten-Bias
        // (der Hebel auf das Gesetz `_schattenBias` ×100, 0..3; 1 = das Gesetz). Das Wandern heilt der Light-Space-Snap; diese
        // Regler feilen die Schärfe.
        const srS = document.getElementById("slider-shadowrange");
        const srVal = document.getElementById("slider-shadowrange-val");
        if (srS) {
            const s0 =
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.shadowRange)
                    ? this.state.atmosphere.shadowRange
                    : 300;
            srS.value = String(Math.round(s0));
            if (srVal) srVal.textContent = `${Math.round(s0)} m`;
            srS.addEventListener("input", () => {
                const v = this.setShadowRange(parseInt(srS.value, 10));
                if (srVal) srVal.textContent = `${Math.round(v)} m`;
            });
        }
        const sbS = document.getElementById("slider-shadowbias");
        const sbVal = document.getElementById("slider-shadowbias-val");
        if (sbS) {
            const b0 =
                this.state.atmosphere && Number.isFinite(this.state.atmosphere.shadowBias)
                    ? this.state.atmosphere.shadowBias
                    : 1.0;
            sbS.value = String(Math.round(b0 * 100));
            if (sbVal) sbVal.textContent = b0.toFixed(2);
            sbS.addEventListener("input", () => {
                const v = this.setShadowBias(parseInt(sbS.value, 10) / 100);
                if (sbVal) sbVal.textContent = v.toFixed(2);
            });
        }
    }

    // Begleiter-Stimme-Auswahl aus den SpeechSynthesis-Stimmen: getVoices() lädt async (erst leer),
    // `voiceschanged` füllt nach. Die aktuelle Wahl bleibt erhalten, auch wenn die Stimme noch fehlt.
    _populateCompanionVoiceSelect() {
        if (typeof document === "undefined" || typeof window === "undefined") return;
        if (!("speechSynthesis" in window)) return;
        const sel = document.getElementById("companion-voice");
        if (!sel) return;
        const voices = window.speechSynthesis.getVoices() || [];
        const current = this.state.grok.companionVoice || "";
        sel.textContent = "";
        const def = document.createElement("option");
        def.value = "";
        def.textContent = this._t("hud.stimme-standard");
        sel.appendChild(def);
        for (const v of voices) {
            const opt = document.createElement("option");
            opt.value = v.name;
            // der Name einer Stimme ist ein Datum des Geräts („Microsoft Hedda - German (Germany)“), kein Wort der Tafel
            opt.setAttribute("translate", "no");
            opt.textContent = `${v.name} (${v.lang})`;
            sel.appendChild(opt);
        }
        sel.value = current;
    }

    // Lädt persistierte Werte aus localStorage und bindet die Inputs an die
    // state-Felder. Name + Voice werden im LLM-System-Prompt bzw. im
    // `companion-say`-Voice-Sync (W11 P4) referenziert.
    identityInitDOM() {
        if (typeof document === "undefined") return;
        // Begleiter-Name: aus localStorage laden, sonst Default „Grok".
        if (typeof localStorage !== "undefined") {
            try {
                const cn = localStorage.getItem("anazh.companion.name");
                if (cn && cn.trim()) this.state.grok.companionName = cn.trim().slice(0, 32);
                const pn = localStorage.getItem("anazh.player.name");
                if (pn && pn.trim()) this.state.player.name = pn.trim().slice(0, 32);
                const cv = localStorage.getItem("anazh.companion.voice");
                if (cv) this.state.grok.companionVoice = cv.slice(0, 80);
            } catch {
                /* ignore */
            }
        }
        const companionInput = document.getElementById("companion-name-input");
        const playerInput = document.getElementById("player-name-input");
        if (companionInput) {
            companionInput.value = this.state.grok.companionName || "Grok";
            companionInput.addEventListener("input", () => {
                const v = (companionInput.value || "").trim().slice(0, 32) || "Grok";
                this.state.grok.companionName = v;
                if (typeof localStorage !== "undefined") {
                    try {
                        localStorage.setItem("anazh.companion.name", v);
                    } catch {
                        /* ignore */
                    }
                }
            });
        }
        if (playerInput) {
            // leer = unbenannt: der Platzhalter des Felds trägt den Namen der Tafel (`ui.schoepfer-2`)
            playerInput.value = this.state.player.name || "";
            playerInput.addEventListener("input", () => {
                const v = (playerInput.value || "").trim().slice(0, 32) || null;
                this.state.player.name = v;
                if (typeof localStorage !== "undefined") {
                    try {
                        if (v) localStorage.setItem("anazh.player.name", v);
                        else localStorage.removeItem("anazh.player.name");
                    } catch {
                        /* ignore */
                    }
                }
            });
        }
        // W11 Phase 4 — Begleiter-Stimme-Auswahl (SpeechSynthesis-Voice).
        // voiceschanged füllt die Liste nach (getVoices ist async; im
        // Headless bleibt sie leer — nur die Default-Option).
        const voiceSel = document.getElementById("companion-voice");
        if (voiceSel && typeof window !== "undefined" && "speechSynthesis" in window) {
            this._populateCompanionVoiceSelect();
            window.speechSynthesis.addEventListener("voiceschanged", () => this._populateCompanionVoiceSelect());
            voiceSel.addEventListener("change", () => {
                const v = (voiceSel.value || "").slice(0, 80);
                this.state.grok.companionVoice = v;
                if (typeof localStorage !== "undefined") {
                    try {
                        localStorage.setItem("anazh.companion.voice", v);
                    } catch {
                        /* ignore */
                    }
                }
            });
        }
    }

    // Keybindings-UI: je Aktion Label, aktuelle Taste und Pad-Knopf, je ein „Ändern"-Button → Rebind-Capture (die nächste
    // Taste, Maus-Taste oder der nächste Pad-Knopf bindet, leib.K5); Reset stellt die Defaults beider Schichten her.
    keybindingsInitDOM() {
        if (typeof document === "undefined") return;
        const section = document.getElementById("keybindings-section");
        if (!section) return;
        const list = section.querySelector("#keybindings-list");
        const resetBtn = section.querySelector("#keybindings-reset");
        if (!list) return;
        list.innerHTML = "";
        const aktionen = new Set([...AnazhRealm.KEYBINDING_ACTIONS, ...Object.keys(AnazhRealm.PAD_BELEGUNG)]);
        for (const action of aktionen) {
            const row = document.createElement("div");
            row.className = "keybind-row";
            row.dataset.action = action;
            const label = document.createElement("span");
            label.className = "keybind-label";
            this._tSetze(label, AnazhRealm.KEYBINDING_LABELS[action]);
            row.appendChild(label);
            for (const art of ["keybind-rebind", "keybind-rebind keybind-pad"]) {
                const pad = art !== "keybind-rebind";
                if (!pad && !(action in AnazhRealm.DEFAULT_KEYBINDINGS)) continue;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = art;
                btn.dataset[pad ? "pad" : "action"] = action;
                btn.addEventListener("click", () => {
                    if (this.state.keybindRebind && this.state.keybindRebind.action === action) {
                        this.cancelKeybindRebind();
                    } else {
                        this.beginKeybindRebind(action);
                    }
                });
                row.appendChild(btn);
            }
            list.appendChild(row);
        }
        if (resetBtn) {
            resetBtn.addEventListener("click", () => {
                this.resetKeybindings();
            });
        }
        this._renderKeybindingsUI();
    }

    // DER NAME EINER TASTE für die Anzeige (Knopf, Hilfe, Bau-HUD, Off-Hand-Slot): „KeyF" → „F", „Mouse0" → „Linke Maustaste",
    // „Pad5" → „Pad RB". Jede Taste der Standard-Tastatur, deren Name ein Wort trägt, und jeder Pad-Knopf lesen ihre Zeile der
    // Sprach-Tafel (`taste.*`, `hud.*`); Buchstaben, Ziffern, Pfeile und F-Tasten zeigen ihr Zeichen. Ein Code außerhalb der
    // Standard-Tastatur (Medien-, Eingabe-Methoden-Tasten), auf den der Spieler selbst umband, zeigt den Namen, den sein Gerät
    // ihm gibt — wie der Name, den ein Spieler vergibt.
    _formatBindingCode(code) {
        if (Array.isArray(code)) return code.length ? code.map((c) => this._formatBindingCode(c)).join(" / ") : "—";
        if (!code) return "—";
        const name = {
            Mouse0: "hud.maus-links",
            Mouse1: "hud.maus-mitte",
            Mouse2: "hud.maus-rechts",
            Space: "hud.leertaste",
            Tab: "taste.tab",
            Escape: "taste.esc",
            Enter: "taste.enter",
            Backspace: "taste.backspace",
            ShiftLeft: "taste.shift-links",
            ShiftRight: "taste.shift-rechts",
            ControlLeft: "taste.strg-links",
            ControlRight: "taste.strg-rechts",
            AltLeft: "taste.alt-links",
            AltRight: "taste.alt-rechts",
            MetaLeft: "taste.meta-links",
            MetaRight: "taste.meta-rechts",
            CapsLock: "taste.capslock",
            ContextMenu: "taste.kontextmenue",
            Insert: "taste.einfuegen",
            Delete: "taste.entfernen",
            Home: "taste.pos1",
            End: "taste.ende",
            PageUp: "taste.bild-auf",
            PageDown: "taste.bild-ab",
            NumLock: "taste.numlock",
            ScrollLock: "taste.scrolllock",
            Pause: "taste.pause",
            PrintScreen: "taste.druck",
            Backquote: "taste.backquote",
            Minus: "taste.minus",
            Equal: "taste.gleich",
            BracketLeft: "taste.klammer-auf",
            BracketRight: "taste.klammer-zu",
            Backslash: "taste.backslash",
            IntlBackslash: "taste.intl-backslash",
            Semicolon: "taste.semikolon",
            Quote: "taste.quote",
            Comma: "taste.komma",
            Period: "taste.punkt",
            Slash: "taste.slash",
            NumpadAdd: "taste.num-plus",
            NumpadSubtract: "taste.num-minus",
            NumpadMultiply: "taste.num-mal",
            NumpadDivide: "taste.num-durch",
            NumpadDecimal: "taste.num-komma",
            NumpadComma: "taste.num-trenner",
            NumpadEqual: "taste.num-gleich",
            NumpadEnter: "taste.num-enter",
        }[code];
        if (name) return this._t(name);
        if (code.startsWith("Key")) return code.slice(3);
        if (code.startsWith("Digit")) return code.slice(5);
        if (/^Numpad\d$/.test(code)) return this._t("taste.num-ziffer", { ziffer: code.slice(6) });
        if (code.startsWith("Arrow"))
            return "↑↓←→".charAt(["Up", "Down", "Left", "Right"].indexOf(code.slice(5))) || code;
        if (/^Pad\d+$/.test(code)) {
            const knopf = AnazhRealm.PAD_KNOPF_NAMEN[+code.slice(3)];
            return knopf ? this._t(knopf) : this._t("taste.pad-nummer", { nummer: code.slice(3) });
        }
        return code;
    }

    _renderKeybindingsUI() {
        if (typeof document === "undefined" || !this.state.keybindings) return;
        const section = document.getElementById("keybindings-section");
        if (!section) return;
        const rb = this.state.keybindRebind;
        for (const btn of section.querySelectorAll("button.keybind-rebind")) {
            const action = btn.dataset.action || btn.dataset.pad;
            if (rb && rb.action === action) {
                btn.textContent = btn.dataset.pad ? this._t("hud.druecke-knopf") : this._t("hud.druecke-taste");
                btn.classList.add("rebinding");
            } else {
                btn.textContent = this._formatBindingCode(
                    (btn.dataset.pad ? this.state.padBelegung : this.state.keybindings)[action]
                );
                btn.classList.remove("rebinding");
            }
        }
    }

    cameraModeInitDOM() {
        const toggle = document.getElementById("camera-mode-toggle");
        if (!toggle) return;
        const stored = (() => {
            try {
                return localStorage.getItem("anazhRealmCameraMode");
            } catch {
                return null;
            }
        })();
        const initial = stored === "third" ? "third" : "first";
        this.setCameraMode(initial);
        toggle.addEventListener("click", () => {
            this.setCameraMode(this.state.cameraMode === "third" ? "first" : "third");
        });
    }

    playerSoulInitDOM() {
        const select = document.getElementById("player-soul-select");
        if (!select) return;
        this._refreshSoulSelect();
        select.addEventListener("change", () => {
            const v = select.value;
            // V17.74 Welle 1b — ein role:"soul"-Bauplan (noch kein registrierter Soul) → VERKÖRPERN
            // (embodyBlueprint formt ihn, zahlt pfad/frieden); eine Built-in/Custom-Seele → frei tragen.
            const bp = this.state.blueprints && this.state.blueprints[v];
            const isSoulBlueprint =
                bp &&
                bp.role === "soul" &&
                !(this.playerSoulDefs[v] || (this.state.customSouls && this.state.customSouls[v]));
            if (isSoulBlueprint) {
                const result = this.embodyBlueprint(v);
                if (!result.ok) {
                    if (result.reason === "not_enough_material") {
                        const missingStr = Object.entries(result.missing || {})
                            .map(([m, n]) => `${n}× ${m}`)
                            .join(", ");
                        this.log(
                            `Avatar „${bp.label || v}" formen — es fehlt ${missingStr || "Material"} (⚒ Werkstatt).`,
                            "ERROR"
                        );
                    } else {
                        this.log(`Verkörpern fehlgeschlagen: ${result.reason}`, "ERROR");
                    }
                    // V17.75 — der Fehlschlag (z.B. kein Material) → das Select auf die WIRKLICHE Seele
                    // zurücksetzen (sonst zeigt es den Wächter, während der Avatar der alte bleibt — der Bug).
                    select.value = this.state.player.soul;
                } else {
                    this._refreshSoulSelect(); // den neuen customSoul aufnehmen + selektieren
                }
            } else {
                this.applyPlayerSoul(v);
            }
        });
        // Status-Bar mit Default beschriften, falls vorhanden.
        const status = document.getElementById("status-soul");
        if (status) {
            const cur = this._getSoulDef(this.state.player.soul || "human");
            status.textContent = (cur && cur.label) || "—";
        }
        // Equipment-Sektion initial rendern (die Stats zeigt das Spec-Sheet `_ichBuildSpecSheet`).
        if (typeof this.renderPlayerEquipUI === "function") this.renderPlayerEquipUI();
    }

    // Equipment-UI im Ich-Drawer (#player-equip).
    renderPlayerEquipUI() {
        if (typeof document === "undefined") return;
        const container = document.getElementById("player-equip");
        if (!container) return;
        container.innerHTML = "";
        // Nur die Schnell-Trünke (Gebrauch, kein Crafting; leer = unsichtbar): das gehaltene Gerät wechselt
        // über Hotbar/Rezeptbuch (wieldBlueprint), die Rüstung im Slot (_renderInventoryEquip), die
        // Intent-Akte leben in der Werkstatt — kein Parallel-Pfad.
        this._equipAppendConsumablesSection(container);
    }

    // Teilt eigene Baupläne in Rüstung / Waffe / Markier-Kandidat. Kandidat bleibt auch ein schon
    // markierter Bauplan (roleManual) — sonst verschwände er und ließe sich nicht mehr umwidmen.
    _equipPartitionEquipBlueprints() {
        const armorBlueprints = [];
        const weaponBlueprints = [];
        const candidateBlueprints = [];
        for (const name of Object.keys(this.state.blueprints || {})) {
            const bp = this.state.blueprints[name];
            if (!bp) continue;
            // V17.74 Welle 1b — Rüstung wird nach ROLLE gelistet (Built-in-Bibliothek INKLUSIVE) → die
            // GEBRAUCHS-Fläche erkennt eine craftbare Beispiel-Rüstung (ruestung_brustpanzer), nicht nur
            // eigene Baupläne. Andere Built-ins (Strukturen) sind keine Markier-/Tragen-Kandidaten.
            if (bp.role === "armor") armorBlueprints.push(name);
            else if (bp.builtIn) continue;
            else if (bp.role === "weapon") weaponBlueprints.push(name);
            else candidateBlueprints.push(name);
        }
        return { armorBlueprints, weaponBlueprints, candidateBlueprints };
    }

    // Nur die DSL-TABELLEN-Konsumables (kein Bauplan → nicht im Rezeptbuch). Trank-Baupläne
    // (role:consumable) braut + trinkt man im Rezeptbuch (renderRecipeBook, kind=drink) — kein Duplikat.
    _equipAppendConsumablesSection(container) {
        const tableConsumables = Object.keys(this.state.consumables || {});
        if (tableConsumables.length === 0) return;
        const consumableHeader = document.createElement("div");
        consumableHeader.className = "equip-mark-header";
        consumableHeader.textContent = this._t("hud.schnell-truenke");
        container.appendChild(consumableHeader);
        for (const name of tableConsumables) {
            const c = this.state.consumables[name];
            const row = document.createElement("div");
            row.className = "equip-mark-row";
            const label = document.createElement("span");
            label.className = "equip-mark-label";
            label.textContent = this._t("hud.trunk-zeile", { name: c.label || name, sekunden: c.durationSeconds });
            row.appendChild(label);
            const drinkBtn = document.createElement("button");
            drinkBtn.type = "button";
            drinkBtn.textContent = this._t("hud.trinken");
            drinkBtn.addEventListener("click", () => {
                const result = this.activateConsumable(name);
                if (!result.ok) this.log(`activateConsumable: ${result.reason}`, "ERROR");
            });
            row.appendChild(drinkBtn);
            container.appendChild(row);
        }
    }

    // Welle 6.D Etappe 1.6 — Soul-Select neu befüllen (Built-ins + Custom).
    // Wird sowohl beim Init aufgerufen als auch nach jedem define_soul, damit
    // neue Custom-Seelen ohne Reload im Dropdown erscheinen.
    _refreshSoulSelect() {
        if (typeof document === "undefined") return;
        const select = document.getElementById("player-soul-select");
        if (!select) return;
        const previous = select.value;
        select.innerHTML = "";
        // Die primäre Körper-Sicht ist das STUDIO-BUCH: zuoberst die „Studio-Wesen"-Gruppe (mensch +
        // wolf/fox/bear/deer). Die Alt-Doppel (koerper_*, donorOnly) bleiben als Werte/Aliase funktional
        // (der Tier-Eintrag trägt den koerper_<tier>-Wert, derselbe embody-Pfad), aber ohne eigene Zeile.
        const seen = new Set();
        const addOpt = (parent, value, text, title) => {
            const opt = document.createElement("option");
            opt.value = value;
            opt.textContent = text;
            if (title) opt.title = title;
            parent.appendChild(opt);
            seen.add(value);
            return opt;
        };
        const gStudio = document.createElement("optgroup");
        gStudio.label = this._t("hud.studio-wesen");
        // (1) mensch — die gegebene Identität (koerperstudio); die Prägung des Mensch-Rezepts (der Übergabe-Kanal, ws.studioOv)
        // ist SICHTBAR am Eintrag (✦ Studio-Gestalt).
        const ueK = this._studioPraegung(AnazhRealm.KOERPER_HOST_RECIPE);
        addOpt(
            gStudio,
            "human",
            ueK ? this._t("hud.mensch-gestalt") : this._t("hud.mensch"),
            ueK ? this._t("hud.mensch-titel-uebergabe") : this._t("hud.mensch-titel")
        );
        // (2) die vier Gattungen des tetrapoda-Buchs (deer · wolf · fox · bear), beim Namen ihrer Seele (`CREATURE_SOULS`, die
        // Zeile der Sprach-Tafel). Verkörpert (bp_koerper_<tier> als customSoul) → freier Wechsel; sonst der embody-Wert
        // (koerper_<tier>) mit Kosten-Marker — derselbe change-Handler wie immer.
        const SM = AnazhRealm.TETRAPODA_SOUL_MAP;
        for (const soulKey of Object.keys(SM)) {
            const studioName = this._t(AnazhRealm.CREATURE_SOULS[soulKey].label);
            const bpName = `koerper_${soulKey}`;
            if (this.state.customSouls && this.state.customSouls[`bp_${bpName}`]) {
                addOpt(
                    gStudio,
                    `bp_${bpName}`,
                    `${studioName} ✦`,
                    this._t("hud.tetrapoda-titel", { name: studioName })
                );
            } else if (this.state.blueprints && this.state.blueprints[bpName]) {
                const opt = addOpt(gStudio, bpName, studioName + " ⚒" + this._makeActCostSuffix(bpName));
                opt.title = this._blueprintCostTooltip(bpName);
            }
        }
        select.appendChild(gStudio);
        for (const key of Object.keys(this.playerSoulDefs)) {
            if (seen.has(key)) continue;
            addOpt(select, key, this.playerSoulDefs[key].label);
        }
        if (this.state.customSouls) {
            for (const key of Object.keys(this.state.customSouls)) {
                if (seen.has(key)) continue;
                addOpt(select, key, this.state.customSouls[key].label + " ✦");
            }
        }
        // Listet auch noch nicht verkörperte role:"soul"-Baupläne (inkl. Built-in-Bibliothek) zum
        // Verkörpern; schon verkörperte (bp_<name> als customSoul) stehen oben — kein Doppel.
        // ⚒ = Bauplan-Avatar. Alt-Doppel (donorOnly) erscheinen hier nicht.
        const blu = this.state.blueprints || {};
        for (const name of Object.keys(blu)) {
            const bp = blu[name];
            if (!bp || bp.role !== "soul" || !Array.isArray(bp.parts) || !bp.parts.length) continue;
            if (seen.has(name) || bp.donorOnly) continue;
            if (this.state.customSouls && this.state.customSouls[`bp_${name}`]) continue; // schon verkörpert
            const opt = addOpt(select, name, (bp.label || name) + " ⚒" + this._makeActCostSuffix(name));
            opt.title = this._blueprintCostTooltip(name);
        }
        const desired = previous || this.state.player.soul || "human";
        // Wenn die zuvor gewählte Option weg ist (z. B. Custom gelöscht),
        // fall back auf die aktuell aktive Seele.
        if ([...select.options].some((o) => o.value === desired)) {
            select.value = desired;
        } else if (this.state.player.soul) {
            select.value = this.state.player.soul;
        }
    }

    // WebGPU-Gate-Screen: NodeMaterials/TSL rendern nur auf WebGPURenderer; ein WebGL2-Fallback wäre
    // ein voller Parallel-Render-Pfad → KEIN Fallback, sondern eine gestaltete Erklärung. Reines DOM
    // (kein innerHTML → CSP-rein), headless-sicher; feuert nur ohne navigator.gpu.
    _showWebGPUGate() {
        if (typeof document === "undefined" || !document.body) return;
        this._ladeschirmWeg(); // das Tor ist die Antwort — der Ladeschirm läge über ihm
        try {
            if (document.getElementById("webgpu-gate")) return;
            const overlay = document.createElement("div");
            overlay.id = "webgpu-gate";
            overlay.style.cssText =
                "position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;" +
                "background:radial-gradient(circle at 50% 28%,#2a1810,#120804 78%);" +
                "font-family:'Georgia','Times New Roman',serif;color:#f0dcc0;padding:24px;box-sizing:border-box;";
            const card = document.createElement("div");
            card.style.cssText =
                "max-width:560px;width:100%;background:#1d120b;border:1px solid #6b4326;border-radius:14px;" +
                "padding:34px 36px;box-shadow:0 18px 60px rgba(0,0,0,.6);line-height:1.55;";
            const title = document.createElement("h1");
            title.textContent = this._t("hud.gate-titel");
            title.style.cssText = "margin:0 0 6px;font-size:24px;color:#ffd9a8;font-weight:600;letter-spacing:.3px;";
            const lead = document.createElement("p");
            lead.textContent = this._t("hud.gate-lead");
            lead.style.cssText = "margin:0 0 16px;font-size:16px;color:#e8d2b4;";
            const how = document.createElement("p");
            how.textContent = this._t("hud.gate-wie");
            how.style.cssText = "margin:0 0 8px;font-size:var(--schrift-min);color:#ffce96;font-weight:600;";
            const list = document.createElement("ul");
            list.style.cssText = "margin:0 0 18px;padding-left:20px;font-size:var(--schrift-min);color:#e2cba8;";
            const rows = [this._t("hud.gate-chrome"), this._t("hud.gate-safari"), this._t("hud.gate-firefox")];
            for (const t of rows) {
                const li = document.createElement("li");
                li.textContent = t;
                li.style.cssText = "margin:4px 0;";
                list.appendChild(li);
            }
            const link = document.createElement("a");
            link.href = "https://caniuse.com/webgpu";
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = this._t("hud.gate-link");
            link.style.cssText =
                "display:inline-block;color:#ff9a52;text-decoration:none;font-size:var(--schrift-min);border-bottom:1px solid #ff9a52;";
            const foot = document.createElement("p");
            foot.textContent = this._t("hud.gate-fuss");
            foot.style.cssText = "margin:18px 0 0;font-size:var(--schrift-min);color:#b89a78;font-style:italic;";
            card.appendChild(title);
            card.appendChild(lead);
            card.appendChild(how);
            card.appendChild(list);
            card.appendChild(link);
            card.appendChild(foot);
            overlay.appendChild(card);
            document.body.appendChild(overlay);
        } catch (_e) {
            /* DOM nicht verfügbar (sehr alte Browser) — der throw in init() trägt die Meldung */
        }
    }

    // Ist eine Schublade offen? Die DOM-Wahrheit (ein sichtbarer .drawer), nicht ein Merker — der Werkstatt-, Hof- oder
    // Bibliotheks-Drawer gehört der UI, nie der Welt (Welle L, Q9). `name` fragt nach EINER Schublade.
    _uiSchubladeOffen(name) {
        if (typeof document === "undefined" || typeof document.querySelector !== "function") return false;
        return !!document.querySelector(`.drawer[data-drawer${name ? `="${name}"` : ""}]:not([hidden])`);
    }

    // DER EINE HUD-SCHREIBER (K2 Belegung, 21.10.): ein Wert, der sich nicht ändert, berührt das DOM nie. Blink ersetzt
    // bei jedem textContent den Text-Knoten, jedes setAttribute invalidiert auch bei gleichem Wert, und `body:has(…)`
    // prüft jede Mutation — die Takt-Schreiber (Status-Leiste 2,5 Hz, Lebens-HUD und Uhr 10 Hz) trugen so Stil, Layout
    // und Paint in jedes vierte Bild (Radeon, Mess-Wiese stehend). `attr`: ein Attribut-Name, "html" = innerHTML, sonst
    // textContent.
    _hudSchreib(el, wert, attr) {
        if (!el) return;
        const s = String(wert);
        if (attr === "html") {
            if (el.innerHTML !== s) el.innerHTML = s;
        } else if (attr) {
            if (el.getAttribute(attr) !== s) el.setAttribute(attr, s);
        } else if (el.textContent !== s) el.textContent = s;
    }

    // DIE RUHE DER LEBENS-LEISTE (spielgang.K3, die Fläche nach Gesetz): `ruht` lässt sie weichen (`#stats-hud.ruht`); nur
    // ein Wechsel berührt das DOM. Es rufen der Lebens-Takt (`tickStatsHud`, 10 Hz) und der Bogen je Bild (`_bogenHudZeige`).
    _statsHudRuht(ruht) {
        const hud = typeof document !== "undefined" ? document.getElementById("stats-hud") : null;
        if (hud && hud.classList.contains("ruht") !== ruht) hud.classList.toggle("ruht", ruht);
    }

    // DER VORBAU DER SCHUBLADEN (spielgang.K3, aus `_vorbauBedienung`): die erste Öffnung des Ich und jeder Schublade trug die
    // kalten Wege ihres Baums im Tasten-Hörer und im ersten Bild — das erste Rezeptbuch mit seinen Bauplan-Analysen, den ersten
    // Stil, das erste Layout (Radeon echt, werkbank bedienung: Tab 82 ms im Hörer, die Einstellungen 81 ms Layout; warm 20 und
    // 4 ms). Der Vorbau zeichnet das Ich einmal vor und legt jede verborgene Schublade einmal aus — unsichtbar und im selben
    // Takt wieder verborgen, kein Bild sieht sie —, je Takt EINE. true: alles vorgebaut.
    // JE STÜCK BIS ZUR FRIST (w28-preis-ort, Schnitt 3; der Vorbau ist ein Bauer der EINEN Frist, `_bauer("vorbau")`): das
    // Rezeptbuch je Bauplan (`_rezeptBau`), dann die Habe, dann Werte und Steckbrief, die Werkstatt je Teil (`_werkstattBau`) —
    // bis hier zeichnete EIN Schritt das ganze Ich samt Rezeptbuch (175,6 ms) und die ganze Werkstatt (159,1 ms) in einem Takt.
    _uiVorbau() {
        if (typeof document === "undefined") return true;
        const V = this._uiVorbauStand || (this._uiVorbauStand = { ich: 0, aus: new WeakSet(), alle: false });
        if (V.alle) return true;
        if (V.ich < 3) {
            if (V.ich === 0 && !this._rezeptBau(this._bauFrist("vorbau"))) return false;
            if (V.ich === 1) this.renderInventoryUI(); // das Buch steht: die Habe zeichnet es nicht neu (seine Signatur)
            if (V.ich === 2) {
                this.recomputePlayerStats();
                this._ichRenderSpecSheet();
            }
            V.ich++;
            return false;
        }
        // die Werkstatt ihren ersten Bau (der Init baut sie nicht, w16-lade-atem)
        if (!this._werkstattGemalt) return (this._werkstattBau(this._bauFrist("vorbau")), false);
        for (const el of [
            document.getElementById("inventory-overlay"),
            ...document.querySelectorAll(".drawer[data-drawer]"),
        ]) {
            if (!el || V.aus.has(el)) continue;
            V.aus.add(el);
            if (!el.hidden) continue; // offen ist sie ausgelegt
            const sicht = el.style.visibility;
            el.style.visibility = "hidden";
            el.hidden = false;
            void el.offsetHeight; // Stil und Layout jetzt — die Eingabe ruht
            this._uiVerbergen(el);
            el.style.visibility = sicht;
            return false;
        }
        return (V.alle = true);
    }

    // DAS VERBERGEN EINER TAFEL (spielgang.K3) — die EINE Naht, an der das Ich [hidden] trägt (`toggleInventoryOverlay`, und im
    // Vorbau jede Tafel). Verborgen ruht das Ich in content-visibility: hidden, und dort tickt Chrome keine Animation: eine
    // laufende endliche wird nie zu Ende gespielt, ihr `finished` erfüllt sich nie (headless: nach 6 s weder erfüllt noch
    // verworfen), und wer auf die Ruhe der Seite wartet, wartet ohne Ende (gate:werkstatt-weg, Zug z129: `ruht` 600 s bis zur
    // Frist des Protokolls). display: none brach jede ab; darum bricht das Verbergen hier jede endliche Animation des Baums ab
    // (die Breite eines Emotions-Balkens, der Rand eines Slots), bevor [hidden] ihn einfriert. Was verborgen neu entstünde,
    // verbietet index.html (`#inventory-overlay[hidden] *`). Eine unendliche bleibt: auf sie wartet niemand, sie ruht mit.
    _uiVerbergen(el) {
        for (const a of el.getAnimations({ subtree: true }))
            if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.cancel();
        el.hidden = true;
    }

    // DIE KLEINSTE SCHRIFT IM BILD (spielgang.K3#2, das Gesetz `--schrift-min` in index.html): jeder sichtbare Text unter
    // `wurzel` (ein Element, sonst die Seite) — jeder Text-Knoten und jedes ::before/::after mit Inhalt, seine berechnete Größe mal
    // dem Maßstab der transform-Kette; die gefalteten Sektionen zeigen ihren Inhalt, solange er zählt. Was unter der kleinsten
    // Schrift liegt, steht beim Namen (Ort im Baum, Größe, Text). Der Leser: `werkbank bedienung --staffel 2` am Gerät und die
    // Tasten-Tafel-Probe im Playtest. → { knoten, klein: [{ wo, px, text, n }], ueber: [{ wo, text, grund, n }], bild: [w, h] } —
    // das Bild ist der Schirm der Welt (`_schirm`, die EINE Quelle jeder Schirm-Größe; gate:schirm-monotonie Q), in dem der
    // Spieler die Schrift liest.
    // DER TEXT IN SEINEM KASTEN (`ueber`, w12-menue): die 16-px-Schrift schnitt in ihren alten Kästen 32 Texte ab (Radeon
    // 155a934f: „KNOCH“, „AUFTRAC“, „Verschmelzen“ in „Empfangen“); diese Linse nannte headless 1280 x 720 dort 84 Texte an 66
    // Orten (main 5, nach dem Layout aus der Schrift 0). Jeder gezählte Text steht beim Namen, wenn eines seiner
    // Rechtecke aus einem Kasten der Kette ragt — sein eigener (der nächste Vorfahr, der kein Inline ist), dann jeder Vorfahr bis
    // zur Seite oder bis zum ersten, der außer Fluss liegt (absolute, fixed): quer sein Rechteck, längs sein Geviert (1 em um
    // die Mitte — das Rechteck einer Zeile trägt den Raum ihrer Schrift, Cinzel 22 px bei 16 px), je um 1 px. Ein Roll-Kasten
    // rollt längs, quer gilt er;
    // ein Auslassen mit „…“ (text-overflow: ellipsis) ist gelesen und gilt. Ein <select> zeigt seine Wahl ohne Text-Knoten: sein
    // Klon ohne Breite misst die Breite, die sie braucht, sein Kasten ragt wie jeder.
    _schriftZensus(wurzel = document.body) {
        const min = parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue("--schrift-min"));
        const gefaltet = [...wurzel.querySelectorAll(".collapsed")];
        for (const s of gefaltet) s.classList.remove("collapsed");
        const wo = (el) => {
            const teile = [];
            for (let e = el; e && e !== document.body && teile.length < 4; e = e.parentElement) {
                teile.unshift(
                    e.id
                        ? "#" + e.id
                        : e.tagName.toLowerCase() +
                              [...e.classList]
                                  .slice(0, 2)
                                  .map((k) => "." + k)
                                  .join("")
                );
                if (e.id) break;
            }
            return teile.join(" > ");
        };
        const massstab = (el) => {
            let s = 1;
            for (let e = el; e; e = e.parentElement) {
                const t = window.getComputedStyle(e).transform;
                if (t && t !== "none") s *= Math.hypot(...new window.DOMMatrix(t).toFloat64Array().slice(0, 2));
            }
            return s;
        };
        const sichtbar = (el) =>
            el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getClientRects().length > 0;
        const schirm = this._schirm();
        const [klein, ueber] = [new Map(), new Map()];
        const aus = { knoten: 0, klein: [], ueber: [], bild: [schirm.breite, schirm.hoehe] };
        const css = (el) => window.getComputedStyle(el);
        const ausgelassen = (cs) => cs.textOverflow === "ellipsis" && cs.overflowX !== "visible";
        const schneidet = (el, rechtecke, eigen) => {
            let k = el;
            while (k.parentElement && /^(inline|contents)$/.test(css(k).display)) k = k.parentElement;
            const em = parseFloat(css(k).fontSize);
            let laengs = true;
            // ein Kasten ragt nie aus seinem eigenen Rand (ein ::before, ein <select>: ihr Rechteck ist der Kasten)
            for (let a = eigen ? k.parentElement : k; a && a !== document.body; a = a.parentElement) {
                const ac = css(a);
                if (/^(inline|contents)$/.test(ac.display)) continue;
                if (ausgelassen(ac)) return null;
                const rollt = /auto|scroll/.test(ac.overflowY);
                if (rollt) laengs = false;
                const c = a.getBoundingClientRect();
                const [l, o] = [c.left + a.clientLeft, c.top + a.clientTop];
                const wie =
                    a === k
                        ? "aus seinem Kasten"
                        : ac.overflowX === "visible"
                          ? `aus ${wo(a)}`
                          : `geschnitten von ${wo(a)}`;
                for (const r of rechtecke) {
                    if (r.left < l - 1 || r.right > l + a.clientWidth + 1)
                        return `ragt quer ${wie} (${Math.round(r.width)} px in ${a.clientWidth})`;
                    const mitte = r.top + r.height / 2;
                    if (laengs && (mitte - em / 2 < o - 1 || mitte + em / 2 > o + a.clientHeight + 1))
                        return `ragt längs ${wie} (${Math.round(r.height)} px in ${a.clientHeight})`;
                }
                if (/absolute|fixed/.test(ac.position)) return null;
            }
            return null;
        };
        const zaehle = (el, text, cs, rechtecke = null) => {
            const px = +(parseFloat(cs.fontSize) * massstab(el)).toFixed(1);
            aus.knoten++;
            const grund = schneidet(el, rechtecke || [...el.getClientRects()], !rechtecke);
            if (grund) {
                const k = wo(el) + "|" + grund;
                const z = ueber.get(k) || { wo: wo(el), text: text.slice(0, 40), grund, n: 0 };
                z.n++;
                ueber.set(k, z);
            }
            if (px >= min) return;
            const k = wo(el) + "@" + px;
            const z = klein.get(k) || { wo: wo(el), px, text: text.slice(0, 40), n: 0 };
            z.n++;
            klein.set(k, z);
        };
        // DAS ZEICHEN DES GERÄTS (w13-menue-heil): ein Zeichen (▸ ◆ ⚓ ✶, kein Buchstabe, keine Ziffer) zeichnet jede Maschine
        // aus ihrer eigenen Symbol-Schrift — die Radeon „▸“ 13 px und „⚓“ 22 px, headless 8 und 20; ein Kasten in px um 9 oder
        // 1,25 em hielt hier und brach dort. Darum misst der Zensus jedes Zeichen, das seinen Kasten allein trägt, noch einmal
        // um ½ em breiter (letter-spacing): ein Kasten, der aus der Schrift wächst (min-width in em), hält es, ein fester ragt.
        const zeichen = /^(?:\p{S}\p{M}*){1,2}$/u;
        const rechteckeVon = (t) => {
            const r = document.createRange();
            r.selectNodeContents(t);
            return [...r.getClientRects()].filter((q) => q.width * q.height > 0);
        };
        const gang = document.createTreeWalker(wurzel, window.NodeFilter.SHOW_TEXT);
        for (let t; (t = gang.nextNode());) {
            const el = t.parentElement;
            const text = t.textContent.trim();
            if (!text || !el || el.closest("select") || !sichtbar(el)) continue;
            const rechtecke = rechteckeVon(t);
            if (!rechtecke.length) continue;
            zaehle(el, text, css(el), rechtecke);
            if (!zeichen.test(text) || el.textContent.trim() !== text) continue;
            const alt = el.style.letterSpacing;
            el.style.letterSpacing = "0.5em";
            const grund = schneidet(el, rechteckeVon(t), false);
            el.style.letterSpacing = alt;
            if (!grund) continue;
            const k = wo(el) + "|zeichen";
            const z = ueber.get(k) || { wo: wo(el), text, grund: `das Zeichen des Geräts (+½ em) ${grund}`, n: 0 };
            z.n++;
            ueber.set(k, z);
        }
        for (const el of [wurzel, ...wurzel.querySelectorAll("*")])
            for (const p of ["::before", "::after"]) {
                const cs = window.getComputedStyle(el, p);
                const inhalt = /^"(.+)"$/.exec(cs.content || "");
                if (inhalt && inhalt[1].trim() && cs.display !== "none" && sichtbar(el)) zaehle(el, inhalt[1], cs);
            }
        // die Wahl eines <select>: sein Klon ohne Breite neben ihm misst, was sie braucht
        for (const s of wurzel.querySelectorAll("select")) {
            const o = s.options[s.selectedIndex];
            if (!o || !o.text.trim() || !sichtbar(s)) continue;
            const klon = s.cloneNode(false);
            klon.append(o.cloneNode(true));
            klon.style.cssText = "position:absolute;visibility:hidden;width:auto;min-width:0;max-width:none";
            s.after(klon);
            const braucht = klon.offsetWidth;
            klon.remove();
            zaehle(s, o.text.trim(), css(s));
            if (braucht > s.offsetWidth + 1) {
                const k = wo(s) + "|wahl";
                const grund = `die Wahl braucht ${braucht} > ${s.offsetWidth} px`;
                const z = ueber.get(k) || { wo: wo(s), text: o.text.trim().slice(0, 40), grund, n: 0 };
                z.n++;
                ueber.set(k, z);
            }
        }
        for (const s of gefaltet) s.classList.add("collapsed");
        aus.klein = [...klein.values()];
        aus.ueber = [...ueber.values()];
        return aus;
    }

    // Eine Schublade öffnet: der Zeiger wird frei (die Klicks gehören der Schublade) und ein gehaltenes Mahlen endet.
    _uiZeigerFrei() {
        this.state.verbTafel.gehalten.break = false;
        if (typeof document !== "undefined" && document.pointerLockElement && document.exitPointerLock) {
            try {
                document.exitPointerLock();
            } catch (_e) {
                /* Policy: kein Lock, nichts zu lösen */
            }
        }
    }

    // Liegt der Fokus auf einem bedienbaren Element der UI — Knopf, Verweis, Auswahl, Faltkopf, eine Rolle „button" oder
    // ein Element mit Tab-Platz? Dann gehört ihm Enter. Die Welt (body, die Leinwand) ist es nie.
    _uiBedienFokus(el) {
        if (!el || typeof el.closest !== "function" || typeof document === "undefined") return false;
        if (el === document.body || el === document.documentElement) return false;
        const lw = this.state.renderer && this.state.renderer.domElement;
        if (lw && el === lw) return false;
        return !!el.closest('button, a[href], select, summary, [role="button"], [tabindex]:not([tabindex="-1"])');
    }

    // DAS GESPRÄCH ÖFFNEN (die Chat-Taste, L3): der Zeiger wird frei, jede gehaltene Taste fällt (W lief sonst weiter,
    // während der Spieler tippt), der Fokus liegt im Feld. true, wenn das Feld den Fokus hat.
    _chatOeffnen() {
        if (typeof document === "undefined") return false;
        const ci = document.getElementById("chat-input");
        if (!ci) return false;
        this._uiZeigerFrei();
        this._alleTastenLos();
        // Wer spricht, sieht das Feld: ein mit H ausgeblendetes HUD kommt zurück; die Konsole öffnet (Verlauf · Logbuch · Eingabe)
        if (document.body) document.body.classList.remove("hud-hidden");
        const panel = document.getElementById("console");
        if (panel) panel.classList.add("offen");
        const lb = document.getElementById("logbuch");
        if (lb) lb.scrollTop = lb.scrollHeight;
        ci.focus();
        return document.activeElement === ci;
    }

    // DAS GESPRÄCH SCHLIESSEN (Enter nach dem Senden, Esc): das Feld gibt den Fokus ab — W tippt nie mehr hinein — und der
    // Zeiger kehrt in die Welt, wenn keine Schublade und kein Inventar offen ist (die Taste ist die Geste, die das Spiel
    // für den Zeiger braucht; eine Absage der Seite ist kein Fehler, der Klick fängt ihn wie beim ersten Mal).
    _chatSchliessen() {
        if (typeof document === "undefined") return;
        const ci = document.getElementById("chat-input");
        if (ci && document.activeElement === ci) ci.blur();
        const panel = document.getElementById("console");
        if (panel) panel.classList.remove("offen"); // die Antwort steht im Feed
        if (this.state.inventoryOpen || this._uiSchubladeOffen() || this._portalOverlay) return;
        const canvas = this.state.renderer && this.state.renderer.domElement;
        if (!canvas || typeof canvas.requestPointerLock !== "function" || document.pointerLockElement === canvas)
            return;
        try {
            const p = canvas.requestPointerLock();
            if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_e) {
            /* Policy: kein Lock ohne Geste — der nächste Klick fängt den Zeiger */
        }
    }

    // DIE UNTERTITEL (spielgang.K4): EIN Klang-Ereignis, zwei Leser — der Ton und die Zeile. Jeder Chokepoint des
    // Klang-Gesetzes ruft hier in dem Augenblick, in dem er seine Quelle startet (der Ruf `_tierRuf`, der Substanz-Klang
    // `_substanzKlang`, der Schritt `_schrittKlangEreignis`, die Stimmen der Umwelt-Mischung, die Fahrt, die Musik), mit dem
    // Namen aus dem Gesetz; die Tafel `UNTERTITEL` trägt je Name den Schlüssel seiner Zeile in der Sprach-Tafel (`_t`, die
    // Sprache von jetzt; ein Name ohne Schlüssel ist laut, `_bruchMelden`).
    // Dieselbe Zeile (art · name · wer) frischt auf statt zu stapeln, die Richtung kommt aus dem Panorama (‹ links · › rechts).
    // Nur, wenn der Spieler sie gewählt hat (Einstellungen › Untertitel, `state.untertitel`); `state._untertitel` zählt die
    // Zeilen (headless messbar, gate:klang-zensus Ü).
    _untertitel(art, name, wer, pan) {
        return this._untertitelZeile(art, [[name, wer, pan]], `${art}:${name}:${wer || ""}`);
    }

    // Die Stimmen der Klang-Welt: jede, die der Graph des Gesetzes (`umweltGraph`) gerade spielt, steht in der EINEN
    // Umgebungs-Zeile, aufgefrischt mit jeder Mischung, die er anwendet (an einem Wasserfall spielen mehr Stimmen, als
    // Zeilen Platz haben).
    _untertitelStimmen(graph) {
        if (!this.state.untertitel) return;
        const an = graph.zensus().filter((v) => v.an);
        if (an.length)
            this._untertitelZeile(
                "stimme",
                an.map((v) => [v.name, null, v.pan]),
                "stimme"
            );
    }

    // Die EINE Schreib-Stelle der Untertitel: je Teil (Name · wer · Panorama) der Satz der Tafel mit seiner Richtung, die
    // Teile einer Zeile mit „·" verbunden.
    _untertitelZeile(art, teile, schl) {
        const st = this.state;
        if (!st.untertitel || typeof document === "undefined") return false;
        const T = AnazhRealm.UNTERTITEL;
        const saetze = [];
        for (const [name, wer, pan] of teile) {
            const satz = T[art] && T[art][name];
            if (!satz) return void this._bruchMelden(`UNTERTITEL: kein Satz für ${art}:${name}`);
            const links = pan < -T.panSchwelle ? "‹ " : "";
            saetze.push(links + this._t(satz, { wer: wer || "" }) + (pan > T.panSchwelle ? " ›" : ""));
        }
        const box = document.getElementById("untertitel");
        if (!box) return false;
        const buch = st._untertitel || (st._untertitel = { zeilen: 0, je: {}, offen: new Map() });
        const text = saetze.join(" · ");
        let z = buch.offen.get(schl);
        if (!z) {
            if (buch.offen.size >= T.maxZeilen) this._untertitelWeg(buch.offen.keys().next().value);
            z = { el: document.createElement("div") };
            z.el.className = "untertitel-zeile";
            box.appendChild(z.el);
            buch.offen.set(schl, z);
        }
        this._hudSchreib(z.el, text);
        if (z.el.style.opacity) z.el.style.opacity = "";
        z.bis = performance.now() + T.sek * 1000;
        box.hidden = false;
        buch.zeilen++;
        buch.je[art] = (buch.je[art] || 0) + 1;
        return true;
    }

    _untertitelWeg(schl) {
        const buch = this.state._untertitel;
        const z = buch.offen.get(schl);
        if (z) z.el.remove();
        buch.offen.delete(schl);
        if (!buch.offen.size) document.getElementById("untertitel").hidden = true;
    }

    // Der Ablauf im Takt des Lebens-HUD (10 Hz): eine Zeile, die nicht aufgefrischt wurde, blendet in ihrer letzten
    // halben Sekunde aus und fällt.
    // DIE NADEL DES KOMPASSES (Karte 2 planet.geologie.inneres#1, erleben.sinne.feld#1): oben in der Mitte des Schirms weist eine
    // Nadel (rot Nord, hell Süd) nach magnetisch Nord gegen den Blick des Spielers — die Deklination des Felds am Ort dieser Welt
    // (planet-core `planetMagnetfeld`, der Auftrag `planet-feld`; die Heimat am Anker, eine Reise-Welt an ihrem Teil `ort`), EINMAL je
    // Welt gefragt, sobald der Planet-Faden lebt (ihn weckt die Sonne, nie die Nadel); bis dahin steht keine Nadel. Takt: der der
    // Lebens-Leiste (10 Hz, `_untertitelTakt`).
    _kompassNadel() {
        if (typeof document === "undefined" || !this.state.camera) return;
        const welt = this.state.worldMeta && this.state.worldMeta.worldId;
        const K = this._kompassStand || (this._kompassStand = { welt: null, dekl: NaN, el: null });
        if (K.welt !== welt && this._planetFadenStand) {
            K.welt = welt;
            K.dekl = NaN;
            const teil = this._gelaende().ort.teil;
            const samen = this._planetSamen();
            const grad = (rad) => (rad * 180) / Math.PI;
            const lage = teil
                ? Promise.resolve({ breite: teil.breite, laenge: teil.laenge })
                : this._planetAnker("Sonne").then((q) => ({ breite: grad(q.breite), laenge: grad(q.laenge) }));
            lage.then((l) =>
                this._planetAuftrag({ type: "planet-feld", samen, breite: l.breite, laenge: l.laenge }, "Sonne")
            )
                .then((o) => K.welt === welt && (K.dekl = o.feld.deklinationGrad))
                .catch((e) => this._bruchMelden("KOMPASS: das Feld am Ort fehlt — " + ((e && e.message) || e), e));
        }
        if (!K.el) {
            K.el = document.createElement("div");
            K.el.id = "kompass-nadel";
            K.el.setAttribute("aria-hidden", "true");
            K.el.style.cssText =
                "position:fixed;top:10px;left:50%;width:34px;height:34px;margin-left:-17px;pointer-events:none;z-index:20;display:none";
            K.el.innerHTML =
                '<svg viewBox="-17 -17 34 34" width="34" height="34"><circle r="16" fill="rgba(10,14,20,0.55)" stroke="rgba(255,255,255,0.5)"/>' +
                '<polygon points="0,-14 4,0 -4,0" fill="#e0453a"/><polygon points="0,14 4,0 -4,0" fill="#e8e4da"/></svg>';
            document.body.appendChild(K.el);
        }
        if (!Number.isFinite(K.dekl)) {
            if (K.el.style.display !== "none") K.el.style.display = "none";
            return;
        }
        const v = this._kompassBlick || (this._kompassBlick = new THREE.Vector3());
        this.state.camera.getWorldDirection(v);
        let rel = K.dekl - (Math.atan2(v.x, -v.z) * 180) / Math.PI;
        rel -= 360 * Math.floor((rel + 180) / 360);
        const t = "rotate(" + rel.toFixed(1) + "deg)";
        if (K.el.style.transform !== t) K.el.style.transform = t;
        if (K.el.style.display !== "block") K.el.style.display = "block";
    }
    _untertitelTakt() {
        this._kompassNadel();
        const buch = this.state._untertitel;
        if (!buch || !buch.offen.size) return;
        const jetzt = performance.now();
        for (const [schl, z] of buch.offen) {
            const rest = z.bis - jetzt;
            const deck = rest < 500 ? (rest / 500).toFixed(2) : "";
            if (rest <= 0) this._untertitelWeg(schl);
            else if (z.el.style.opacity !== deck) z.el.style.opacity = deck;
        }
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_werkstatt_hud]);

// ===== ATLAS · Werkstatt/hud — Außen-Konstanten =====
// DAS BAND DES LEITSTANDS (werk11, 5.12.; Leser `_werkstattWeltKopf` über `_leistung`): die Kosten des Leitstands je Bild im Mittel der
// letzten 10 s. Quellen: Eschbach (Activision, REAC 2024, „Optimizing the UI's CPU Bound Frame Rate in Call of Duty“): die GANZE HUD
// nach der Kur 1,2 ms (Einzelspieler) bis 3,9 ms (Warzone) je Bild auf der PS4; web.dev „Optimize JavaScript execution“: JS je Bild
// 3–4 ms. Der Leitstand ist ein Werkzeug neben dem Spiel: ≤ 0,1 ms (≤ 1/12 der kleinsten ganzen HUD); kein Griff ≥ 50 ms (RAIL)
AnazhRealm.LEITSTAND_BAND = Object.freeze({ ms: 0.1, griffMs: 50 });
// DIE GLEICHEN DRITTEL DES HAUSHALTS (brief2 6.12.; Leser `_werkstattWeltKopf`, Quelle der Zahlen scripts/lib/haushalt.cjs HAUSHALT):
// drei Geräte, je ein Drittel des Kontos; ein Gerät mehr als 10 Punkte darüber oder darunter steht hell („hier läuft keiner“)
AnazhRealm.HAUSHALT_DRITTEL = Object.freeze({ soll: 1 / 3, band: 0.1 });
// DIE KACHELN DER LEBENDEN SLAVES (studio1 6.12.; Leser `_werkstattKacheln`): so viele stehen rechts zugleich — vier Kacheln der Spalte
// füllen 1080 Zeilen. Band Ross MultiViewer (das Viertel-Raster: vier Quellen je Schirm, ≈ 480 px Breite je Box)
AnazhRealm.KACHEL_HOECHSTENS = 4;
// DIE STUFE DES STUDIO-LICHTS (`_studioHeimatTakt`): eine Spalte der Himmels-Sicht der Welt (192 über den Azimut, Hillaire 2020) —
// dreht die Sonne um sie, folgt jedes offene Studio der Welt
AnazhRealm.STUDIO_LICHT_STUFE = (1.875 * Math.PI) / 180;
// DAS BLATT DER METHODE (studio2 6.12.; Leser `_werkstattKacheln`): eine Blatt-Kachel trägt höchstens sieben Zeilen à 11,5 px + Titel
// und Zeile ≈ 120 px, gut die Hälfte der Bild-Kachel (340 × 191 px) — sie zählt halb im Maß der Spalte
AnazhRealm.KACHEL_BLATT = 0.5;
// die Bücher in `_leistung` (`/akt.leistung`, der Tipp des Streifens): die größten zuerst
AnazhRealm.LEISTUNG_BUECHER = 8;
// DIE KONSOLE (werk 12, 5.12.; Leser `_feedZeile`, `_logbuchTat`, `_ruheWache`, `_installChatFeed`): eine Zeile der Welt steht
// zeileMs im Feed (Minecraft: Chat-Zeilen weichen nach Sekunden — Bedrock 3 s einstellbar, Java ≈ 10 s; minecraft.wiki/w/Chat),
// höchstens feed Zeilen zugleich; Verlauf und Logbuch halten verlauf Zeilen (Minecraft: 100 Nachrichten). Dieselbe Quelle (Regel/
// Programm) schreibt höchstens alle quelleMs eine neue Feed-Zeile, sonst zählt die stehende „×n“. Die Oberfläche ruht nach ruheMs
// ohne Eingabe (Video.js: 2 s; YouTube/Vimeo ≈ 3 s)
AnazhRealm.KONSOLE = Object.freeze({ zeileMs: 10000, feed: 5, verlauf: 100, quelleMs: 60000, ruheMs: 3000 });
// DIE ZEIT-LEISTE (A176, `_zeitLeisteEin`): die Raffung als Film-Sekunden der ganzen Fahrt (der Satz nimmt 4 … 999); der Takt
// der Anzeige 250 ms (Nielsen 1993: unter 1 s bleibt der Faden des Nutzers); das Ziel der Reise, wo kein Ereignis steht — der Ort,
// an dem der Ausbruch des Entwurfs vulkanausbruch-b am Buch steht (entwurf-saug.cjs „Schlot am Buch“, 16.12.), bis der Planet
// sein nächstes Ereignis selbst nennt
AnazhRealm.ZEIT_LEISTE = Object.freeze({
    raffung: Object.freeze([10, 20, 40, 80]),
    raffungStart: 20,
    taktMs: 250,
    untenPx: 92,
    marken: Object.freeze({
        beginn: "zeit.leiste.beginn",
        hoehepunkt: "zeit.leiste.hoehepunkt",
        ende: "zeit.leiste.ende",
    }),
    ziele: Object.freeze([Object.freeze({ name: "zeit.leiste.ziel.vulkan", breite: -27.1, laenge: 91.78 })]),
});
// DIE GERÄTE-GRENZEN (G1): die Grenzen je Shader-Stufe, die jedes Gerät der Seite in der Höhe seines Adapters verlangt
// (`_rendererGeraet` → `requiredLimits`) — die WebGPU-Standards (16 Texturen · 16 Sampler · 8 Speicher-Puffer · 4 Speicher-
// Texturen · 12 Uniform-Puffer) gelten sonst auch auf einem Adapter, der mehr trägt (Radeon 890M: 48 · 16 · 16 · 8 · 12). Dazu die
// Varyings zwischen den Stufen (Standard 16, Radeon 890M 28): das Feld der Bewegung (`_bewegungKnoten`) trägt eins je Stoff, der
// Satz-Stoff der Häuser stand mit 16 an der Grenze — ohne die Höhe des Adapters sagte seine Pipeline ab, die Stadt stand ohne Häuser.
AnazhRealm.GERAET_GRENZEN = Object.freeze([
    "maxSampledTexturesPerShaderStage",
    "maxSamplersPerShaderStage",
    "maxStorageBuffersPerShaderStage",
    "maxStorageTexturesPerShaderStage",
    "maxUniformBuffersPerShaderStage",
    "maxInterStageShaderVariables",
]);

// Was jede Emotion in der WELT bewirkt — die Legende, die das Aura-Rätsel löst (der
// Schöpfer: "verstehe nicht, welche Farbe welche Emotion"). Aus den echten Welt-Effekten
// (_applyEmotionWorldEffects): der Spieler liest, was sein Gefühl tut, statt Farben zu raten.
// Je Achse ihr Schlüssel der Sprach-Tafel (`gefuehl.*-wirkt`).
AnazhRealm.EMOTION_WIRKT = Object.freeze({
    joy: "gefuehl.freude-wirkt",
    awe: "gefuehl.ehrfurcht-wirkt",
    sorrow: "gefuehl.trauer-wirkt",
    hope: "gefuehl.hoffnung-wirkt",
    peace: "gefuehl.frieden-wirkt",
    chaos: "gefuehl.aufruhr-wirkt",
});

// DIE UNTERTITEL-TAFEL (spielgang.K4): je Ereignis-Art des Klang-Gesetzes ein Satz je Name — die Stimmen
// (klang:UMWELT.stimmen), der Ruf je Stimmung (klang:UMWELT.tier.rufProMin), der Substanz-Klang je Art (klang SUBSTANZ), der
// Schritt je Stoff-Klasse (Schritt · Landung), die Fahrt (Motor · Rollen) und die Musik; {wer} setzt der Chokepoint ein.
// Die Klang-Linse hält die Tafel vollständig gegen das Gesetz (gate:klang-zensus Ü).
AnazhRealm.UNTERTITEL = Object.freeze({
    // je Name der Schlüssel seiner Zeile in der Sprach-Tafel (`untertitel.<art>.<name>`), gelesen in der Sprache von jetzt
    stimme: {
        wind: "untertitel.stimme.wind",
        laub: "untertitel.stimme.laub",
        ufer: "untertitel.stimme.ufer",
        fluss: "untertitel.stimme.fluss",
        fall: "untertitel.stimme.fall",
        regen: "untertitel.stimme.regen",
        glut: "untertitel.stimme.glut",
        vogel: "untertitel.stimme.vogel",
        grille: "untertitel.stimme.grille",
    },
    ruf: {
        freude: "untertitel.ruf.freude",
        ruhe: "untertitel.ruf.ruhe",
        trauer: "untertitel.ruf.trauer",
        furcht: "untertitel.ruf.furcht",
    },
    substanz: {
        treffer: "untertitel.substanz.treffer",
        singen: "untertitel.substanz.singen",
        abschied: "untertitel.substanz.abschied",
        wasser: "untertitel.substanz.wasser",
        inventar: "untertitel.substanz.inventar",
        knall: "untertitel.substanz.knall",
    },
    schritt: { schritt: "untertitel.schritt.schritt", landung: "untertitel.schritt.landung" },
    fahrt: { motor: "untertitel.fahrt.motor", rollen: "untertitel.fahrt.rollen", hufe: "untertitel.fahrt.hufe" },
    musik: { lofi: "untertitel.musik.lofi" },
    // der Laut des Bewohners je Laut des Stimm-Gesetzes (klang:STIMME.laute, `_bewohnerLaut`)
    laut: {
        gruss: "untertitel.laut.gruss",
        plaudern: "untertitel.laut.plaudern",
        lachen: "untertitel.laut.lachen",
        muehe: "untertitel.laut.muehe",
        seufzer: "untertitel.laut.seufzer",
        halten: "untertitel.laut.halten",
    },
    // der Ausrufer des Zugs der Stadt (Siedlung/zug, `_zugTakt`): sein Ruf zum Sammeln und zum Aufbruch
    zug: { ruf: "untertitel.zug.ruf", aufbruch: "untertitel.zug.aufbruch" },
    // der Donner eines Blitzes (klang:DONNER, `_blitz`), wenn er am Ohr ankommt
    wetter: { donner: "untertitel.wetter.donner" },
    panSchwelle: 0.35, // |pan| darüber zeigt die Richtung
    maxZeilen: 4, // so viele Zeilen höchstens; die älteste weicht
    sek: 2.5, // so lange steht eine Zeile nach ihrer letzten Auffrischung
});
