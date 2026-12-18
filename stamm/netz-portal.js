class AnazhRealm_netz_portal {
    // ===== ATLAS · Netz/portal — Portal-Eintritt · Ko-Präsenz · Dwelling · Portal-Server =====
    // Säubert portalMeta. world muss ein same-origin relativer worlds/-Pfad
    // sein — kein "://", kein "..", kein führender Slash. Damit kann ein
    // Bauplan kein fremdes Origin ins iframe ziehen (die CSP bleibt
    // frame-src 'self'). Ungültiges world fällt auf die Skelett-Welt zurück.
    _sanitizePortalMeta(portalMeta, fallbackLabel) {
        const src = portalMeta && typeof portalMeta === "object" ? portalMeta : {};
        let world = String(src.world || "").trim();
        // `__baum/<baum>/worlds/…` ist derselbe Ursprung: der Baum eines Machers, den sein Halter der Werkstatt ausliefert
        // (werkbank.cjs `studioHalter`, CDP `Fetch` am Pfad) — am Server ohne Halter ein 404, nie ein fremder Ursprung
        if (!/^(?:__baum\/[\w-]+\/)?worlds\/[\w./-]+$/.test(world) || world.includes("..")) {
            world = AnazhRealm.PORTAL_SKELETON_WORLD;
        }
        const label =
            typeof src.label === "string" && src.label.trim()
                ? src.label.trim().slice(0, 60)
                : String(fallbackLabel || "Portal").slice(0, 60);
        // Manifest: welche DSL-Wörter die Welt versteht — extern vom Registry/Bauplan autoriert
        // (Stufe „übersetzt"). Fehlt es → Stufe „ausgestellt" (Welt stumm gegenüber der DSL). Meldet die
        // Welt es im ready-Handshake selbst (Stufe „nativ", _portalReceiveManifest), gewinnt das.
        const dsl = this._sanitizeDslSubset(src.dsl);
        const meta = { world, label, dsl };
        // KI-Übersetzer Phase 2 — eine übersetzte Welt teilt sich den
        // generischen Renderer worlds/translated/; translatedWorldId sagt
        // ihm beim enter-Handshake, welche Szene er aufbauen soll.
        if (typeof src.translatedWorldId === "string" && /^[a-z0-9_-]{1,40}$/.test(src.translatedWorldId)) {
            meta.translatedWorldId = src.translatedWorldId;
        }
        // V8.70 — die Vertrauensstufe. „sandboxed" → das Portal-iframe bekommt
        // allow-scripts ALLEIN (null-origin); alles andere ist „trusted".
        meta.trust = src.trust === "sandboxed" ? "sandboxed" : "trusted";
        // Server-Modus: "relay" (Default) = das Mesh broadcastet, das Mesh IST der Server;
        // "js-compute" = autoritative Server-JS, ein Peer der Gruppe wird Compute-Host und führt sie aus.
        meta.serverMode = src.serverMode === "js-compute" ? "js-compute" : "relay";
        // Multiplayer-Welt: das Portal lädt sie mit dem Transport-Shim (`?anazh-shim=1`), ihr
        // WebSocket-Verkehr quert die Sandbox-Grenze als postMessage. js-compute impliziert Multiplayer.
        meta.multiplayer = src.multiplayer === true || meta.serverMode === "js-compute";
        // Welt deklariert das Ko-Präsenz-Protokoll (peer-join/peer-state/peer-leave über die Brücke): das
        // Mesh trägt Posen, die Welt rendert die Avatare in IHRER Engine. Vom Registry-/Bauplan-Autor
        // gesetzt oder im ready-Handshake selbst gemeldet (po.coPresence, dieselbe Hebung wie das Manifest).
        meta.coPresence = src.coPresence === true;
        // DAS WELT-TOR DES ULTIVERSUMS (ultiversum.K1): der Name eines Gesetzes (`AnazhRealm.ULTIVERSUM`) — das Tor führt in eine
        // Welt dieses Gesetzes (`_weltTorBetreten`), nie in ein Fenster
        if (typeof src.gesetz === "string" && Object.prototype.hasOwnProperty.call(AnazhRealm.ULTIVERSUM, src.gesetz))
            meta.gesetz = src.gesetz;
        return meta;
    }

    // Die EINE Quelle der Ko-Präsenz-Stufe einer Portal-Welt:
    // 2 = Welt deklariert das Ko-Präsenz-Protokoll (man sieht sich IN der fremden Engine);
    // 1 = eigener Multiplayer-Begriff (Transport-Shim + Mesh tragen ihre Server-Logik);
    // 0 = Einzelwelt (jeder in eigener Instanz, die Gruppe sieht sich nur im Vorraum).
    // Leser: Portal-Hinweis + Einladungs-Banner — der Spieler erfährt die Stufe VOR dem Tor.
    _portalCoPresenceTier(meta) {
        if (meta && meta.coPresence === true) {
            return { tier: 2, label: this._t("portal.stufe.ko-praesenz") };
        }
        if (meta && meta.multiplayer === true) {
            return { tier: 1, label: this._t("portal.stufe.multiplayer") };
        }
        return { tier: 0, label: this._t("portal.stufe.einzelwelt") };
    }

    // W18-A — der EINE Schreiber des Portal-Hinweises (V9.82: vorher setzten
    // _buildPortalOverlay UND _portalReceiveManifest den Text parallel).
    // Esc-Zeile + DSL-Fähigkeit + die ehrliche Ko-Präsenz-Stufe.
    _portalRefreshHint(po) {
        const target = po || this._portalOverlay;
        if (!target || !target.hintEl) return;
        const parts = [target.dsl ? this._t("portal.hinweis.esc-konsole") : this._t("portal.hinweis.esc-heimat")];
        parts.push(this._portalCoPresenceTier(target).label);
        // W18-C — die Input-Brücke ist aktiv: deine Tasten wirken drinnen.
        if (target.inputActions && target.inputActions.length) {
            parts.push(this._t("portal.hinweis.tasten"));
        }
        // W18-D — du WOHNST hier: Esc ist nur der kurze Heimweg.
        const dwell = this._loadPortalDwelling();
        if (dwell && this._resolvePortalWorldId(target) === dwell.worldId) {
            parts[0] = this._t("portal.hinweis.esc-wohnen");
        }
        target.hintEl.textContent = parts.join(" · ");
    }

    // Die EINE Quelle des Sandbox-Attributs eines Sub-Welt-iframes. `trusted` (eigener Code):
    // allow-scripts + allow-same-origin (darf manifest.json fetchen). `sandboxed` (fremde Engine):
    // allow-scripts ALLEIN → null-origin, kein Zugriff auf localStorage/DOM/Cookies.
    // Invariante: eine sandboxed Welt trägt NIE allow-same-origin.
    _portalSandboxAttr(meta) {
        const sandboxed = meta && meta.trust === "sandboxed";
        // trusted Welten dürfen den Zeiger fangen: jedes sandbox-Attribut blockt Pointer-Lock ohne
        // den Token allow-pointer-lock. Die sandboxed null-origin-Wand bleibt allow-scripts ALLEIN.
        return sandboxed ? "allow-scripts" : "allow-scripts allow-same-origin allow-pointer-lock";
    }

    // Lokalitäts-Beweis (mutiert nichts): sandboxed nie allow-same-origin, `vendored` unforgeable
    // sandboxed (ein Manifest-Eintrag kann es nicht aufweichen), kein Welt-Pfad zum innersten Ring (R0).
    // Die echte null-origin-Isolation beweist die Sonde smoke-sandbox (git-Archiv) im Browser.
    _localityAudit() {
        const out = { ok: true, facts: {} };
        // (1) sandboxed → allow-scripts ALLEIN (kein same-origin).
        const sbAttr = this._portalSandboxAttr({ trust: "sandboxed" });
        out.facts.sandboxedAttr = sbAttr;
        out.facts.sandboxedNoSameOrigin = sbAttr === "allow-scripts";
        // (2) trusted → allow-scripts allow-same-origin (unser eigener Code).
        const trAttr = this._portalSandboxAttr({ trust: "trusted" });
        out.facts.trustedAttr = trAttr;
        out.facts.trustedHasSameOrigin = trAttr.indexOf("allow-same-origin") >= 0;
        // (3) `vendored` erzwingt sandboxed unforgeable — selbst mit
        // trust:"trusted" im rohen Manifest (die Defense-in-Depth-Wand).
        let vendoredForced = false;
        if (typeof this._sanitizeImportedManifest === "function") {
            const m = this._sanitizeImportedManifest({
                id: "g8r3_probe",
                label: "g8r3_probe",
                world: "worlds/g8r3_probe/index.html",
                vendored: true,
                trust: "trusted",
            });
            vendoredForced = !!m && m.trust === "sandboxed";
        }
        out.facts.vendoredForcedSandboxed = vendoredForced;
        // (4) kein Welt-Pfad zum innersten Ring (R0 trägt den Beweis).
        const ringAudit = typeof this._sovereignStateAudit === "function" ? this._sovereignStateAudit() : { ok: false };
        out.facts.innerRingAbsent = ringAudit.ok === true;
        out.ok =
            out.facts.sandboxedNoSameOrigin &&
            out.facts.trustedHasSameOrigin &&
            out.facts.vendoredForcedSandboxed &&
            out.facts.innerRingAbsent;
        return out;
    }

    // DER EINE RAHMEN-BAUER (Portal und Werkstatt, Schöpfer 5.12.: „im system wie in einem browser mehrere tabs der studios“):
    // das iframe einer gesäuberten Welt (`_sanitizePortalMeta`) mit der Sandbox ihrer Vertrauensstufe (`_portalSandboxAttr`) —
    // der Aufrufer setzt `src`, sobald seine Hörer stehen
    _weltRahmen(meta, klasse) {
        const iframe = document.createElement("iframe");
        iframe.className = klasse;
        iframe.title = meta.label || this._t("portal.welt");
        // Sandbox aus der Vertrauensstufe der Welt — EINE Quelle _portalSandboxAttr
        // (sandboxed: allow-scripts ALLEIN, nie allow-same-origin).
        iframe.setAttribute("sandbox", this._portalSandboxAttr(meta));
        return iframe;
    }

    // Portal-Overlay: Vollbild-iframe lädt die Sub-Welt (portalMeta.world) sandboxed; Eltern-Seite des
    // postMessage-Handshakes (Avatar-Schnappschuss bei load und {type:"ready"}). Refs liegen auf
    // this._portalOverlay, damit _disposePortalOverlay sie tief räumt.
    _buildPortalOverlay(portalMeta, computeOpts) {
        if (this._portalOverlay) this._disposePortalOverlay();
        if (typeof document === "undefined") return null;
        // Defense-in-Depth: das world-Ziel wird hier nochmals gesäubert —
        // selbst ein manipuliertes portalMeta kann kein fremdes Origin laden.
        const meta = this._sanitizePortalMeta(portalMeta, "Portal-Welt");
        // Compute-Rolle einer js-compute-Welt: wer das Portal direkt betritt, wird Host (sein Tab führt die
        // Server-JS aus); Gäste routen ihren Verkehr an ihn und bekommen computeRole/hostPeerId über
        // joinPortalInvite.
        const opts = computeOpts && typeof computeOpts === "object" ? computeOpts : {};
        const isJsCompute = meta.serverMode === "js-compute";
        const computeRole = isJsCompute ? (opts.computeRole === "guest" ? "guest" : "host") : null;
        const hostPeerId =
            (typeof opts.hostPeerId === "string" && opts.hostPeerId) ||
            (computeRole === "host" ? this._portalSelfConnId() : null);
        const overlay = document.createElement("div");
        overlay.id = "portal-overlay";
        const iframe = this._weltRahmen(meta, "portal-frame");
        const hint = document.createElement("div");
        hint.className = "portal-hint";
        // W18-A — der Hinweis kommt aus dem EINEN Schreiber (_portalRefreshHint,
        // nach dem _portalOverlay-Set unten): Esc-Zeile + DSL-Fähigkeit + die
        // ehrliche Ko-Präsenz-Stufe der Welt.
        overlay.appendChild(iframe);
        overlay.appendChild(hint);
        // W14 Phase 2 — „signiert von <Autor>"-Zeile. Verborgen, bis
        // _portalShowSignature eine Welt-Signatur findet.
        const sigEl = document.createElement("div");
        sigEl.className = "portal-sig";
        sigEl.hidden = true;
        overlay.appendChild(sigEl);
        // Eltern-Seite des Handshakes: auf {type:"ready"} der Sub-Welt lauschen.
        const onMessage = (event) => {
            if (!this._portalOverlay) return;
            const po = this._portalOverlay;
            // Nachrichten aus dem Server-Kontext-iframe (beim Compute-Host) tragen den `__anazhNet`-Envelope
            // (srv-send/srv-close-req); _portalSrvReceive routet zurück (Host lokal / Gast übers Mesh).
            if (po.serverIframe && event.source === po.serverIframe.contentWindow) {
                const sm = event.data;
                if (sm && sm.__anazhNet === true) this._portalSrvReceive(sm);
                return;
            }
            if (event.source !== iframe.contentWindow) return;
            // Der EINE Kanal-Bucket deckelt die Gesamtrate aller Sub→Heim-Nachrichten (auch ready/exit/manifest);
            // Überschuss fällt still (verworfen, nicht gepuffert) — eine flutende Sub-Welt drosselt sich selbst.
            if (!this._portalChannelAdmit(po, performance.now())) return;
            const msg = event.data;
            if (!msg || typeof msg !== "object") return;
            if (msg.type === "ready") {
                // W12 Phase 3 — meldet die Welt ihr eigenes Manifest mit,
                // übernimmt die Heimat es (Stufe „nativ").
                this._portalReceiveManifest(msg);
                // W18-B — eine Welt kann das Ko-Präsenz-Protokoll auch SELBST
                // melden (wie das native Manifest): ready {coPresence:true}
                // hebt die Stufe — der Hinweis sagt die neue Wahrheit.
                if (msg.coPresence === true && !po.coPresence) {
                    po.coPresence = true;
                    this._portalRefreshHint(po);
                }
                // ready {inputActions:[...]} deklariert die Input-Brücke: AnazhRealms Tasten erreichen die Welt
                // als semantische Aktionen.
                if (Array.isArray(msg.inputActions)) this._portalEnableInputBridge(msg.inputActions);
                // DER HANDSHAKE IST ENDLICH: nur die ERSTE ready je Overlay bekommt ein enter (der load-Hörer schickt
                // seins ohnehin, auch nach einem Reload der Welt). Sieben Studios beantworten jedes enter mit einer neuen
                // ready — die Antwort auf jede ready war ein Ping-Pong von 106–202 Runden je Betreten, bis der
                // Kanal-Deckel eine Meldung verwarf (gate:portal-konformanz K2).
                if (!po.enterAufReady) {
                    po.enterAufReady = true;
                    this._portalSendEnter();
                }
            }
            // Die Sub-Welt meldet Esc (Fokus liegt im iframe) → Heimkehr.
            else if (msg.type === "exit") this.exitPortal();
            // W12 Phase 3 — die Sub-Welt spricht zurück: ein Welt-Ereignis
            // wandert ins Heimat-Journal (geloggt, nie ausgeführt).
            else if (msg.type === "event") this._portalReceiveEvent(msg);
            // W18-B — die Sub-Welt meldet die Pose des LOKALEN Spielers
            // (Daten, nie Code); sie reist als subworld-pose übers Mesh zu
            // den Gefährten in DERSELBEN Welt.
            else if (msg.type === "local-pose") this._portalReceiveLocalPose(msg);
            // W18-D — die Sub-Welt exponiert ihren Zustand (Persistenz-Slot:
            // beim nächsten Betreten reist er als restoreState zurück).
            else if (msg.type === "state") this._portalReceiveState(msg);
            // R6 (V18.152) — die Sub-Welt REICHT eine Fähigkeit (Capability-
            // Inversion: DSL-Daten in die Quarantäne-Queue, NIE ausgeführt —
            // gewährt wird nur souverän).
            else if (msg.type === "capability") this._portalReceiveCapability(msg);
            // DER EINE ÜBERGABE-KANAL: die Hülle eines Studios reicht sein Werk (Art · Rezept · Same · Prägung) an die Welt. Nur
            // TRUSTED Welten; fail-closed am EINEN Empfänger _studioUebergabeEmpfang (Kern-Klemme · Taille-Cap · must-ignore).
            else if (msg.type === "uebergabe" && po.trust !== "sandboxed") this._studioUebergabeEmpfang(msg);
            // DER EINE BÄCKER DER KARTE (pipeline.K2): das Labor der Bäume fragt die Karte einer Gestalt der Welt — sie backt hier
            // (`_karteAbzug`), das Labor zeigt ihre Bytes. Nur TRUSTED Welten; ein Bruch reist laut als `fehler` zurück.
            else if (msg.type === "karte-bitte" && po.trust !== "sandboxed") {
                const ziel = po.iframe.contentWindow;
                const antwort = (m) =>
                    ziel &&
                    ziel.postMessage(
                        Object.assign({ type: "karte-abzug", reqId: msg.reqId }, m),
                        window.location.origin
                    );
                this._karteAbzug(String(msg.art), msg.gestalt | 0).then(antwort, (e) =>
                    antwort({ art: msg.art, gestalt: msg.gestalt, fehler: String((e && e.message) || e) })
                );
            }
            // W17 Phase A — der Transport-Shim einer Multiplayer-Welt postet
            // ihren Netz-Verkehr (`__anazhNet`-Envelope, kein `type`-Feld).
            else if (msg.__anazhNet === true) this._portalNetReceive(msg);
        };
        window.addEventListener("message", onMessage);
        iframe.addEventListener("load", () => {
            this._portalSendEnter();
            // Die Tastatur gehört der Sub-Welt: ohne expliziten Fokus landen keydown-Events weiter auf der
            // Heimat-Welt, bis der Reisende ins iframe klickt. focus() wirft nicht; Esc-Heimkehr meldet die Welt.
            iframe.focus();
        });
        this._portalOverlay = {
            overlayEl: overlay,
            iframe,
            onMessage,
            hintEl: hint,
            sigEl,
            world: meta.world,
            label: meta.label,
            dsl: meta.dsl,
            // V8.70 — die Vertrauensstufe (sandboxed → null-origin): sagt
            // _portalSendEnter/_portalForwardDsl, mit welchem targetOrigin
            // gepostet werden muss („*" für die null-origin-Welt).
            trust: meta.trust,
            // KI-Übersetzer Phase 2 — gesetzt für eine übersetzte Welt: sagt
            // _portalSendEnter, welche deklarative Szene es mitschicken muss.
            translatedWorldId: meta.translatedWorldId || null,
            // Der Handshake beantwortet nur die erste ready mit einem enter (onMessage oben).
            enterAufReady: false,
            // W12 Phase 3 — Drei-Stufen-Klarheit: kein Manifest → ausgestellt;
            // portalMeta-Manifest → übersetzt; meldet die Welt ihr eigenes
            // (ready-Handshake) → nativ. _portalReceiveManifest hebt auf nativ.
            manifestStage: meta.dsl ? "übersetzt" : "ausgestellt",
            // W17 Phase A — eine Multiplayer-Welt: ihr `WebSocket`-Verkehr
            // fliesst über den Transport-Shim durch _portalNetReceive.
            multiplayer: meta.multiplayer === true,
            // Offene WebSocket-Kanäle des Sub-Welt-iframes (der Shim meldet ws-open/ws-close); ein
            // mesh-empfangener subworld-net wird in jeden zugestellt. netWindowStart/Count = Rate-Limit-Fenster.
            netChannels: new Set(),
            netWindowStart: 0,
            netWindowCount: 0,
            // W12 P3-Härtung — das Rate-Limit-Fenster des Portal-Rückkanals
            // (_portalReceiveEvent): eine flutende fremde Welt deckeln.
            eventWindowStart: 0,
            eventWindowCount: 0,
            // Server-Modus + Compute-Rolle: "relay" → das Mesh broadcastet; "js-compute" → ein Peer ist Host
            // (computeRole "host", serverIframe gesetzt), die anderen Gäste (hostPeerId zeigt auf ihn).
            // serverConns = offene Server-Verbindungen (je Peer eine); serverQueue puffert srv-*-Envelopes bis
            // das Server-iframe geladen ist (serverReady).
            serverMode: meta.serverMode,
            computeRole,
            hostPeerId,
            serverIframe: null,
            serverReady: false,
            serverQueue: [],
            serverConns: new Set(),
            // W17 Phase B-JS-Compute Phase 2 — die zuletzt vom Compute-Host
            // empfangene Roster (alle Sub-Welt-Mitglieder). Verlässt der Host
            // das Mesh, wählt jeder Gast daraus deterministisch den Nachfolger.
            roster: [],
            // Host-Migration MIT Zustand: der Host pollt den Server-Snapshot (stateTimer → srv-state-req) und
            // annonciert ihn als subworld-state (stateSeq monoton); ein Gast cacht den letzten (lastSrvState).
            stateTimer: null,
            stateSeq: 0,
            lastSrvState: null,
            // Ko-Präsenz-Injektion: das Mesh trägt die Posen, die Welt rendert die Avatare. peers = in DIESER
            // Sub-Welt gesehene Gefährten (peerId → {lastAt}); poseWindow* deckelt local-pose (~10 Hz + Reserve);
            // poseTimer = Abwesenheits-Sweep (peer-leave bei Stille). localPose = letzte angenommene EIGENE Pose,
            // die Lese-Fläche für Smoke/Diagnose (die null-origin-Welt ist von außen unlesbar).
            coPresence: meta.coPresence === true,
            peers: new Map(),
            poseWindowStart: 0,
            poseWindowCount: 0,
            poseTimer: null,
            localPose: null,
            // Input-Brücke: deklariert die Welt im ready-Handshake `inputActions`, hält inputActions die saubere
            // Auswahl und onInputKey den Parent-Tasten-Listener (lebt + stirbt mit dem Overlay).
            inputActions: null,
            onInputKey: null,
        };
        this._portalRefreshHint(this._portalOverlay);
        document.body.appendChild(overlay);
        // W14 Phase 2 — ist die Ziel-Welt mit einem Vibe-Pass versiegelt,
        // zeigt das Overlay „signiert von <Autor>". Heimat-seitige Signatur
        // (state.signedWorlds) — kein Warten auf den ready-Handshake nötig.
        this._portalShowSignature(meta.world);
        // Die Konsole übers Overlay heben — DSL-Eingabe im Portal möglich.
        document.body.classList.add("in-portal");
        // Multiplayer-Welt: Transport-Shim-Marker; der save-server injiziert den Shim in ihre index.html.
        // Der Query ändert die Basis-URL nicht — relative Welt-Ressourcen (lib/engine.js) lösen weiter auf.
        iframe.src = meta.multiplayer ? meta.world + "?anazh-shim=1" : meta.world;
        // W17 Phase B-JS-Compute — der Compute-Host baut seinen Server-Kontext
        // (ein zweites, verborgenes iframe). Erst NACH dem _portalOverlay-Set,
        // damit der Server-iframe-load-Listener den fertigen Overlay sieht.
        if (isJsCompute && computeRole === "host") this._portalSpawnServerContext();
        // Ein Gast meldet dem Compute-Host seine Verbindung beim Betreten an (Host registriert srv-open).
        // Geht die Meldung verloren (Kanal noch zu), registriert der erste subworld-srv-send sie nach.
        if (isJsCompute && computeRole === "guest" && hostPeerId) {
            this._p2pSendChannelTo(hostPeerId, {
                type: "subworld-srv",
                kind: "open",
                worldId: meta.world,
            });
        }
        return this._portalOverlay;
    }

    // W14 Phase 2 — die Signatur-Zeile im Portal-Overlay füllen. Resolved die
    // Welt-id aus dem Pfad, verifiziert die heimat-seitige Welt-Signatur und
    // zeigt „✓ signiert von <Autor>" — oder bleibt verborgen (unsigniert).
    _portalShowSignature(worldPath) {
        const po = this._portalOverlay;
        if (!po || !po.sigEl) return;
        // KI-Übersetzer Phase 2 — übersetzte Welten teilen sich den world-Pfad
        // (worlds/translated/); die translatedWorldId löst die richtige auf.
        const reg = po.translatedWorldId
            ? this._worldEntry(po.translatedWorldId)
            : this._libraryWorlds().find((w) => w.world === worldPath);
        if (!reg) return;
        this.verifyWorldSignature(reg.id).then((st) => {
            // Hat der Spieler das Portal vorher verlassen, ist po veraltet.
            if (this._portalOverlay !== po || !po.sigEl) return;
            const custom = this.state.customWorlds && this.state.customWorlds[reg.id];
            const sig =
                custom && custom.signature ? custom : this.state.signedWorlds && this.state.signedWorlds[reg.id];
            if (st === "valid" && sig) {
                const myKey = this.state.vibePass && this.state.vibePass.publicKeyHex;
                po.sigEl.textContent =
                    sig.authorPubKey === myKey
                        ? this._t("portal.signiert.von-dir")
                        : this._t("sozial.signiert-von", { wer: this._vibeFingerprint(sig.authorPubKey) });
                po.sigEl.className = "portal-sig sig-valid";
                po.sigEl.hidden = false;
            } else if (st === "modified" || st === "forged") {
                po.sigEl.textContent = this._t("portal.signatur-ungueltig");
                po.sigEl.className = "portal-sig sig-bad";
                po.sigEl.hidden = false;
            }
            // unsigned → die Zeile bleibt verborgen.
        });
    }

    // Avatar-Schnappschuss für die fremde Welt: Name + souveräne Identität + das Schaffen des Spielers
    // (aktive Seele, eigene Materialien/Werkzeuge — nur !builtIn), je Liste auf 16 gedeckelt.
    // Der PRIVATE Vibe-Pass-Schlüssel reist NIE mit — nur vibePassId + Fingerprint (öffentlich).
    _portalEnterPayload() {
        const player = this.state.player || {};
        const vp = this.state.vibePass || {};
        // der Name ist ein Wort des Spielers (Daten); ohne ihn reist der Name der Tafel in der Sprache des Senders
        const payload = { name: (player.name && String(player.name)) || this._t("ui.schoepfer-2") };
        if (vp.ready && vp.publicKeyHex) {
            payload.vibePassId = "ed25519:" + vp.publicKeyHex;
            payload.fingerprint = vp.fingerprint || this._vibeFingerprint(vp.publicKeyHex);
        }
        // Aktive Seele — die Form, die der Spieler trägt.
        const soulName = player.soul || "human";
        const custom = this.state.customSouls && this.state.customSouls[soulName];
        const builtin = this.playerSoulDefs && this.playerSoulDefs[soulName];
        const soul = {
            name: String(soulName),
            label: String((custom && custom.label) || (builtin && builtin.label) || soulName),
            custom: !!custom,
        };
        // eine eingebaute Seele trägt ihren Namen als Schlüssel der Tafel (`etikett`): eine Welt mit Tafel liest ihn in IHRER
        // Sprache, eine ohne zeigt `label` (die Sprache des Senders, must-ignore); eine eigene Seele heißt, wie der Spieler sie nennt
        const etikett = (custom && custom.etikett) || (builtin && builtin.etikett);
        if (Array.isArray(etikett)) soul.etikett = JSON.parse(JSON.stringify(etikett));
        if (custom && Array.isArray(custom.bodyParts)) {
            soul.bodyParts = JSON.parse(JSON.stringify(custom.bodyParts.slice(0, 24)));
        }
        payload.soul = soul;
        // Eigene Materialien (Schaffen des Spielers, nicht die Built-ins).
        const materials = [];
        for (const name of Object.keys(this.state.materials || {})) {
            const m = this.state.materials[name];
            if (!m || m.builtIn) continue;
            materials.push({
                name: String(name),
                color: Number(m.color) || 0,
                tags: m.tags && typeof m.tags === "object" ? { ...m.tags } : {},
            });
            if (materials.length >= 16) break;
        }
        payload.materials = materials;
        // Eigene Werkzeuge.
        const tools = [];
        for (const name of Object.keys(this.state.tools || {})) {
            const t = this.state.tools[name];
            if (!t || t.builtIn) continue;
            tools.push({
                name: String(name),
                label: (t.label && String(t.label)) || String(name),
                opName: t.opName ? String(t.opName) : "",
                opClass: t.opClass ? String(t.opClass) : "",
                ...(Array.isArray(t.etikett) ? { etikett: JSON.parse(JSON.stringify(t.etikett)) } : {}),
            });
            if (tools.length >= 16) break;
        }
        payload.tools = tools;
        // WAS DER SPIELER TRÄGT, REIST MIT (tore.K3): Leib (Seele · Teile einer eigenen Seele · Prägung des Mensch-Rezepts),
        // Inventar (Slots · Hotbar), Gehaltenes (Haupt-, Neben-Hand, Rüstung) und das Werk, auf dem er sitzt (Reittier oder
        // Fahrzeug, `mountedArch`: Art · Gestalt aus Bauplan, Saat, Maß, Tönung und Prägung · die Glut, sein einziger
        // Lebenswert · die Bindung) und seine Werke (der EINE Prägungs-Speicher je Rezept, in den jedes Studio sein Werk
        // reicht, `_praegungSetzen` — Rezept · Regler · Same `__gestalt`, der Bau-Hash des Werks: Studio → Welt → Studio
        // reist es mit) — die Bytes des Zustands, nie eine Auswahl; die Hülle drüben hält sie
        // (`AnazhHuelle.reisender`), gate:portal-konformanz K8 vergleicht vor · drüben · nach der Heimkehr.
        const ov = (this.state.workshop && this.state.workshop.studioOv) || {};
        const ritt = (this.state.architectures || []).find((e) => e.id === player.mountedArch);
        const rittBp = ritt && this.state.blueprints[ritt.type];
        payload.gepaeck = {
            leib: {
                seele: soul.name,
                teile: (custom && custom.bodyParts) || null,
                praegung: ov[AnazhRealm.KOERPER_HOST_RECIPE] || null,
            },
            inventar: { slots: player.inventory || [], hotbar: this.state.hotbar || [] },
            wield: player.equipped || { held: null, offhand: null, armor: null },
            reittier: ritt
                ? {
                      art: ritt.type,
                      // Teile und Verbindungen des Bauplans, Saat, Maß, Tönung (H, S, V), Prägung
                      gestalt: [
                          rittBp && rittBp.parts,
                          rittBp && rittBp.connections,
                          ritt.seed,
                          ritt.scale,
                          ritt.tintH,
                          ritt.tintS,
                          ritt.tintV,
                          ritt.studioOv,
                      ],
                      leben: ritt.heatBuildup || 0,
                      bindung: ritt.id,
                  }
                : null,
            werk: ov,
        };
        return payload;
    }

    // Sendet den Avatar-Schnappschuss an die Sub-Welt. Same-origin → das
    // Ziel-Origin ist bekannt (window.location.origin), kein "*" nötig.
    // DIE HEIMAT EINER BÜHNE (E2 „die Bühne nimmt die Welt“): was jedes Studio beim Betreten von der Welt nimmt — beide Türen reichen
    // dasselbe (das Tor `_portalSendEnter` und der Reiter der Werkstatt `_werkstattRahmen`; drüben nimmt es die Hülle `heimat`):
    //   himmel — der Zustand des Himmels am Spieler (w27-studio-mesh, studios.K4): Ort des Auges auf der Wolken-Schicht, Bild-Uhr, Zug
    //            und Deckung (`_himmelUniformen`), die Bahn ihrer Sonne (sonnenbahn 2, `_sonnenBahn`: Breite des Ankers, Deklination der
    //            Saison, Drehsinn) und ihre UHR (`state.timeOfDay`, E2) — die Bühne steht unter ihm zur Stunde der Welt (welt-licht
    //            `himmelSetzen` · `himmelBahn`); bis hier stand jede Bühne zur Uhr ihrer Adresse
    //   welt   — ihre Saat und ihre Schwere als g/g_Erde (der Saat-Eingang der Studios): ein Studio gießt drüben die Population DIESER
    //            Welt (tetrapoda `gattungDerWelt`: der Wolf im Studio ist der Wolf am Markt) unter ihrer Schwere, dieselben Zahlen wie
    //            der Guss der Welt (`_ofenKreaturDials`), und der Wirt der Bühne trägt ihre Saat (der Wind des Baums). Sie ist Kontext
    //            der Welt wie der Himmel, nie Gepäck des Spielers (K8 vergleicht, was er TRÄGT). Eine sandgesicherte Welt bekommt sie
    //            nicht (`sand`): aus der Saat leitet sich die ganze Welt ab.
    // DAS LICHT DES WETTERS DER WELT für die Bühne (studio6 7.12., welt-licht `himmelLicht`): dieselben Glieder, die ihre Atmosphäre in
    // diesem Bild trägt — das gestufte Medium (`_atmoMediumJetzt`), E0 (`_atmoE0`, × L der Epoche), Mond-Licht, Decke, Ergrauen und
    // Tönung der Tafeln (`atmoLut.U`, sonst die Zeile des Tints) und die Farbe des Richtlichts. Bis hier trug die Heimat Himmel und
    // Uhr ohne Wetter: das Studio stand bei jedem Wetter in der klaren Luft unter voller Sonne
    _studioLicht() {
        const tint = this._dayNightComputeTint();
        this._atmoMediumJetzt();
        const U = this.state.atmoLut && this.state.atmoLut.U;
        return {
            wetter: this.state.weather,
            beta: this._atmoMBeta,
            e0: this._atmoE0(tint),
            lichtMul: tint.lightMul,
            direkt: tint.direkt,
            grau: U ? U.grau.value : tint.grau,
            toenung: U ? U.toenung.value.toArray() : [1, 1, 1],
            farbe: [tint.lightColor.r, tint.lightColor.g, tint.lightColor.b],
        };
    }

    _studioHeimat(sand) {
        const h = {};
        const hu = this.state.skyboxUniforms;
        if (hu)
            h.himmel = {
                ort: [hu.auge.value.x, hu.auge.value.z],
                zug: hu.zug.value.toArray(),
                zeit: hu.time.value,
                deckung: hu.cloudCover.value,
                bahn: { ...this._sonnenBahn() },
                uhr: this.state.timeOfDay, // die Hülle nimmt nur eine Zahl (sonst behält die Bühne ihre Uhr)
                licht: this._studioLicht(), // das Licht des Wetters (welt-licht `himmelLicht`)
            };
        // die Leuchten am Ort des Spielers (studio9; der Pool, den der Messer der Welt zum Himmel liest, `_belichtungAusLicht`:
        // `_belichtungMitPool` − `_belichtungE`): der Messer der Bühne liest sie mit demselben Gesetz der Kamera — null ohne Lesung
        const [wp, w] = [this._belichtungMitPool, this._belichtungE];
        h.leuchten = wp && w ? [0, 1, 2].map((c) => Math.max(0, wp[c] - w[c])) : null;
        // die Luft und die Nässe der Welt (studio8, bild-himmel `_luftStand`): der Wirt der Bühne legt sie über ihr Werk als Werte
        if (hu) h.luft = this._luftStand();
        if (!sand)
            h.welt = {
                saat: AnazhRealm._saatJe(this),
                schwere: this.state.gravity / AnazhRealm.WELT_GESETZ_ERDE.schwere,
                // der Teil `ort` ihres Gesetzes (Reise; die Heimat null): eine Bühne, die eine Lage baut, legt sie unter das
                // Ort-Gesetz DIESER Welt (gelaende-core `ortGesetz(teil)`; Leser: die Prüfstrecke der Garage, `weltSetzen`)
                ort: (this.state.worldMeta && AnazhRealm._weltGesetz(this.state.worldMeta).ort) || null,
                // das Jahr der Welt (die Phase ihrer Jahres-Uhr, `_tickSeason`): ein Hirsch der Bühne trägt das Geweih DIESES Jahrs
                // (tetrapoda `geweihImJahr`)
                jahr: this.state.seasonPhase,
            };
        return h;
    }

    _portalSendEnter() {
        const po = this._portalOverlay;
        if (!po || !po.iframe || !po.iframe.contentWindow) return;
        const msg = Object.assign(
            { type: "enter", avatar: this._portalEnterPayload() },
            this._studioHeimat(po.trust === "sandboxed")
        );
        // Eine übersetzte Welt trägt ihre deklarative Szene (sanitiert in customWorlds); der Renderer in
        // worlds/translated/ baut sie auf. Die Szene ist DATEN — gerendert, nie ausgeführt.
        if (po.translatedWorldId) {
            const w = this.state.customWorlds && this.state.customWorlds[po.translatedWorldId];
            if (w && w.scene) msg.scene = w.scene;
        }
        // Persistenz-Slot: hat die Welt beim letzten Besuch ihren Zustand exponiert ({type:"state"}), bekommt
        // sie ihn als restoreState zurück (Daten, nie Code — die Welt entscheidet, was sie damit tut).
        const dwellWorldId = this._resolvePortalWorldId(po);
        if (dwellWorldId) {
            const saved = this._loadPortalStates()[dwellWorldId];
            if (saved && typeof saved.data === "string") msg.restoreState = saved.data;
        }
        // V8.70 — eine null-origin (sandboxed) Welt hat eine opake Herkunft;
        // ein gezieltes targetOrigin würde die Nachricht verwerfen → "*".
        po.iframe.contentWindow.postMessage(msg, po.trust === "sandboxed" ? "*" : window.location.origin);
    }

    // Räumt das Portal-Overlay: Message-Listener ab, Overlay-DOM raus,
    // Ref auf null. Idempotent.
    _disposePortalOverlay() {
        const po = this._portalOverlay;
        if (!po) return;
        // W17 Phase B-JS-Compute — ein Gast meldet dem Compute-Host das Ende
        // seiner Verbindung; der Host schliesst sie im Server-Kontext. Das
        // Server-iframe des Hosts wird mit dem Overlay-DOM mit-entfernt.
        if (po.serverMode === "js-compute" && po.computeRole === "guest" && po.hostPeerId) {
            this._p2pSendChannelTo(po.hostPeerId, {
                type: "subworld-srv",
                kind: "close",
                worldId: po.world,
            });
        }
        // F2 (G3, V18.126) — der kooperative Zustands-Poll endet mit dem Overlay.
        if (po.stateTimer) {
            clearInterval(po.stateTimer);
            po.stateTimer = null;
        }
        // W18-B — der Ko-Präsenz-Abwesenheits-Sweep endet mit dem Overlay.
        if (po.poseTimer) {
            clearInterval(po.poseTimer);
            po.poseTimer = null;
        }
        // W18-C — der Input-Brücken-Listener endet mit dem Overlay.
        if (po.onInputKey && typeof window !== "undefined") {
            window.removeEventListener("keydown", po.onInputKey);
            window.removeEventListener("keyup", po.onInputKey);
            po.onInputKey = null;
        }
        if (po.onMessage) window.removeEventListener("message", po.onMessage);
        if (po.overlayEl && po.overlayEl.parentNode) {
            po.overlayEl.parentNode.removeChild(po.overlayEl);
        }
        if (typeof document !== "undefined" && document.body) {
            document.body.classList.remove("in-portal");
        }
        this._portalOverlay = null;
    }

    // Portal betreten: der Game-Loop sieht _portalOverlay und friert die Heimat-Welt ein (Early-Return);
    // Pointer-Lock lösen, Overlay bauen. Ziel aus portalMeta des Bauplans; fehlt es (emergenter
    // Magie-Ring), greift im Overlay-Builder die Skelett-Welt.
    enterPortal(entry) {
        if (this._portalOverlay) return { ok: false, reason: "already_in_portal" };
        if (!entry || !entry.affordances || !entry.affordances.isPortal) {
            return { ok: false, reason: "not_a_portal" };
        }
        const bp = this.state.blueprints && this.state.blueprints[entry.type];
        const bpPortalMeta = bp && bp.portalMeta ? bp.portalMeta : null;
        // Signierte Welt-Adresse → WEB-Portal: Bestätigungs-Karte, dann `_weltBeitritt`. Ungültige Adresse
        // fällt am Sieb auf den Sub-Welt-Pfad; bei "invalid" nie Auto-Join (Antikörper: lügendes Portal).
        // ENTRY-portalMeta gewinnt vor Blueprint-portalMeta — sonst trügen N Hallen-Slots dieselbe Welt.
        const entryPortalMeta = entry.portalMeta || null;
        const portalMeta = entryPortalMeta || bpPortalMeta;
        // Ein Welt-Tor des Ultiversums (ein Gesetz oder eine Welt dieses Bodens) führt durch DIE TÜR, nie in ein Fenster
        if (portalMeta && (portalMeta.gesetz || portalMeta.weltId)) return this._weltTorBetreten(entry, portalMeta);
        if (portalMeta && portalMeta.worldAddress) {
            return this._enterPortalToAddress(entry, portalMeta.worldAddress);
        }
        if (typeof document !== "undefined" && document.exitPointerLock) {
            try {
                document.exitPointerLock();
            } catch {
                /* Pointer-Lock war nicht aktiv — egal */
            }
        }
        // Wer ein js-compute-Portal direkt betritt, wird Compute-Host; ein Gast bekommt seine Rolle über
        // joinPortalInvite. Für ein Relay-Portal ist computeRole folgenlos.
        this._buildPortalOverlay(portalMeta, { computeRole: "host" });
        // V18.491.75 — Heimkehr braucht denselben Tor-Eintrag (Linger/Disarm).
        if (this._portalOverlay && entry && entry.id != null) this._portalOverlay.entryId = entry.id;
        const worldLabel = (portalMeta && portalMeta.label) || entry.type;
        this.log(`Portal betreten: „${worldLabel}"`, "INFO");
        // Erste Reise durch ein Tor → Journal via journalAppendOnce (Schlüssel = Welt-Pfad), damit
        // wiederholtes Betreten nicht flutet. Ereignisse drinnen kommen über _portalReceiveEvent.
        const worldKey = (portalMeta && portalMeta.world) || AnazhRealm.PORTAL_SKELETON_WORLD;
        this.journalAppendOnce(`portalVisit:${worldKey}`, "portal", ["journal.tor-erstmals", { welt: worldLabel }]);
        // Gruppen-Portal: Mitspieler bekommen eine „mitkommen?"-Einladung — nur bei Multiplayer-Portal (nur
        // dort verbindet B-Relay die Gruppe) und library-bekannter Welt (sonst liefert
        // _resolvePortalWorldId null).
        this._p2pBroadcastPortalInvite();
        return { ok: true };
    }

    // DAS WELT-TOR DES ULTIVERSUMS (ultiversum.K1): ein Tor, dessen portalMeta eine Welt dieses Bodens nennt — `weltId` (die Welt,
    // in die es führt) oder `gesetz` (der Name eines Gesetzes in `AnazhRealm.ULTIVERSUM`) —, führt durch DIE TÜR (`_weltBetreten`
    // → `_weltWechsel`, der Tausch am Ort) in sie. Beim ersten Schritt wird sie geboren: eine frische Welt mit dem Gesetz des
    // Namens in ihrem Speicher (`worldMeta.gesetz`, durch die Wand `_weltGesetz` vor der Geburt) und dem Heimtor
    // (`worldMeta.heimTor`, `_heimTorSetzen`); das Tor merkt sich ihre Id am Eintrag (er reist im Stand der Welt), jeder weitere
    // Schritt wechselt in dieselbe Welt. Durch das Heimtor erwacht die erste Welt mit IHREM Gesetz. → {ok, worldId, geboren}
    _weltTorBetreten(entry, portalMeta) {
        const hier = this.state.worldMeta || {};
        const ziel = (entry.portalMeta && entry.portalMeta.weltId) || portalMeta.weltId || null;
        if (ziel && ziel === hier.worldId) return { ok: false, reason: "dieselbe_welt" };
        if (ziel && localStorage.getItem(this.worldStorageKey(ziel))) {
            const ht = hier.heimTor;
            if (ht && ht.weltId === ziel)
                this.journalAppendOnce(`weltTorHeim:${ziel}`, "portal", [
                    "portal.ultiversum.zurueck",
                    { welt: String(ht.label || ziel) },
                ]);
            this.saveState();
            this.log(`Welt-Tor: zurück in die Welt ${ziel.slice(0, 8)}…`, "INFO");
            this._weltWechsel(ziel);
            return { ok: true, worldId: ziel, geboren: false };
        }
        const name = portalMeta.gesetz;
        const roh = name ? AnazhRealm.ULTIVERSUM[name] : null;
        if (!roh) return { ok: false, reason: ziel ? "welt_fehlt" : "gesetz_unbekannt" };
        const meta = this._generateFreshWorldMeta(name);
        const snap = this._buildEmptyWorldSnapshot(meta, true);
        snap.worldMeta.voxelTerrain = true;
        snap.worldMeta.gesetz = JSON.parse(JSON.stringify(roh));
        AnazhRealm._weltGesetz(snap.worldMeta);
        snap.worldMeta.heimTor = { weltId: hier.worldId, label: hier.slug || "" };
        entry.portalMeta = { ...(entry.portalMeta || portalMeta), weltId: meta.worldId };
        const welt = this._t(`ultiversum.${name}`);
        this.log(`Welt-Tor: „${welt}" wird geboren (${meta.worldId.slice(0, 8)}…)`, "INFO");
        const ab = this._weltBetreten(snap, null, {
            // das Zeugnis ist eine Zeile der Tafel (spielgang.K5): bis w12-heimtor trug es `text`, `_weltBetreten` schrieb daraus
            // `t = [undefined]` ins Tagebuch der alten Welt — die Rückkehr las es (`_tIn` warf), der Tausch brach (ultiversum.K1)
            zeugnisA: {
                key: `weltTor:${meta.worldId}`,
                type: "portal",
                schluessel: "portal.ultiversum.geboren",
                werte: { welt: [`ultiversum.${name}`] },
            },
        });
        return { ...ab, geboren: true };
    }

    // DIE REISE (Reise, Schnitt 3): ein Ort des Planeten ist eine Welt des Ultiversums, geboren durch DIE TÜR (`_weltBetreten` →
    // `_weltWechsel`) wie die Welt eines Welt-Tors — aus `o`, der Antwort des Planet-Fadens (`planet-ort`: Samen und VERSION
    // des Planeten, Lage, Zeit, das Δ zum Anker). Ihre Saat ist die Ort-Saat `<Samen>@<Breite>_<Länge>_<Zeit>` (der Rausch-Strom,
    // die Schlüssel, Fronten und Fauna werden von selbst ortseigen), ihre Id eine Funktion von (Ort-Saat, VERSION, Heimat) — derselbe
    // Satz führt in dieselbe Welt. Ihr Gesetz ist das der Heimat (Schwere, Himmel, Wetter-Tafel) mit dem Erbgut des Orts (`ortErbgut`:
    // der Wildnis-Term der Heimat + das Δ der Regler, EINMAL geschrieben) und dem Teil `ort` (nur das Δ — die Tafel `ortGesetz`
    // bildet daraus Klima, Schnee, Meer, Spende und Wetter); ihr Heimtor führt in die Heimat (`_heimTorSetzen`). Das Gesetz der
    // Heimat liest eine Reise-Welt aus deren Platz im Speicher (fehlt er, bricht der Satz beim Namen). Die Person reist mit
    // (Seele, Werkzeuge, eigene Stoffe und Baupläne, `_buildEmptyWorldSnapshot`). → {ok, worldId, geboren, ort} | {ok:false, reason}
    _reiseBetreten(o) {
        const hier = this.state.worldMeta || {};
        const hierGesetz = AnazhRealm._weltGesetz(hier);
        const heimId = hierGesetz.ort && hier.heimTor ? hier.heimTor.weltId : hier.worldId;
        if (typeof heimId !== "string" || !heimId) return { ok: false, reason: "die Welt kennt ihre Heimat nicht" };
        const ort = {
            samen: o.samen,
            version: o.version,
            breite: o.breite,
            laenge: o.laenge,
            zeitMa: o.zeitMa,
            // die Schwere des Planeten trägt der Teil, wo sie nicht die der Erde ist: die Krater des Orts sind eine Funktion des Teils
            // (planet-core `kraterDesOrts`, B17), die Population hängt an g — nie an der Schwere, die ein Satz der Welt später setzt
            ...(o.schwere === AnazhRealm.WELT_GESETZ_ERDE.schwere ? {} : { g: -o.schwere }),
            delta: o.delta,
        };
        globalThis.__gelaendeCore.ortGesetz(ort); // die Tafel prüft den Teil, ehe eine Welt entsteht
        // das Gesetz der Heimat: am Heim-Platz dieses Universums (die Reise an Ort und Stelle, A162), sonst — eine ältere Reise-Welt
        // mit Heimtor — im Platz der Heimat-Welt
        let heim = hierGesetz;
        const heimPlatz = hierGesetz.ort && !hier.heimTor ? this._ortPlatz("heim") : null;
        if (heimPlatz) heim = AnazhRealm._weltGesetz(heimPlatz.worldMeta);
        else if (hierGesetz.ort) {
            const roh = localStorage.getItem(this.worldStorageKey(heimId));
            if (!roh) return { ok: false, reason: `die Heimat ${heimId.slice(0, 8)}… liegt nicht im Speicher` };
            heim = AnazhRealm._weltGesetz(JSON.parse(roh).worldMeta);
        }
        if (!o.gross) return { ok: false, reason: "der Planet-Faden trägt das Feld des Groß-Terms nicht (gross)" };
        const saat = this._reiseSaat(ort, heim.gelaende, o.gross); // die Reihe der Ort-Saaten: die erste mit Grund an der Ankunft (K5)
        const adresse = this._ortAdresse(saat, o.version);
        if (adresse === this._ortAdresseHier()) return { ok: false, reason: "der Spieler steht schon an diesem Ort" };
        // DER ORT IST EINE ADRESSE IM EINEN UNIVERSUM (A162): sein Platz kehrt aus dem Gedächtnis des Universums zurück; ein
        // älterer Platz der Reise-Welt `ort_…` (bis A162 eine eigene Welt je Ort) wird beim ersten Betreten gelesen, nie verloren
        const worldId = `ort_${this._fastHash(saat + "|" + o.version)}${this._fastHash(heimId)}`;
        const K = globalThis.__gelaendeCore;
        const gelaende = K.ortErbgut(K.erbgutNormal(heim.gelaende == null ? undefined : heim.gelaende), o.delta.wildnis, o.gross); // prettier-ignore
        const da = this._ortPlatz(adresse);
        const altRoh = da || worldId === hier.worldId ? null : localStorage.getItem(this.worldStorageKey(worldId));
        if (da || altRoh) {
            // DAS GESETZ DES ORTS IST FUNKTION, NIE GEDÄCHTNIS (A162, Satz 8): Δ und Regler sind planet-ort und gelaende-core von
            // jetzt, der Platz trägt nur die Geschichte (Edits, Erdbau, Bauten) und Terme, die ein Satz dazulegte. Bis hier kehrte
            // das Gesetz des ersten Besuchs zurück (OMEN :4851 Akt 15301: an 48 84.08 das Streichen der Ankunft −0,056 statt das der
            // Zone 0,098 — der Boden am Auge 203,8 gegen das Gesetz 140,7)
            const stand = da || JSON.parse(altRoh);
            const g = stand.worldMeta.gesetz || {};
            const alt = g.gelaende && Array.isArray(g.gelaende.terme) ? g.gelaende.terme : [];
            stand.worldMeta.gesetz = Object.assign({}, g, { schwere: o.schwere, ort, gelaende: Object.assign({}, gelaende, { terme: gelaende.terme.slice(0, 1).concat(alt.slice(1)) }) }); // prettier-ignore
            AnazhRealm._weltGesetz(stand.worldMeta);
            this.log(`Reise: zurück an den Ort ${saat}${da ? "" : ` (aus der Reise-Welt ${worldId})`}`, "INFO");
            return { ...this._ortTausch(adresse, stand, { ort: saat }), worldId: hier.worldId, geboren: false, ort }; // prettier-ignore
        }
        const kurz = (x, p, n) => `${Math.round(Math.abs(x) * 100)}${x < 0 ? n : p}`;
        const meta = this._generateFreshWorldMeta(
            `ort-${kurz(o.breite, "n", "s")}-${kurz(o.laenge, "o", "w")}` +
                (o.zeitMa ? `-${kurz(o.zeitMa / 100, "n", "v")}` : ""),
            saat // die Ort-Saat durch das Argument des EINEN Schreibers (Welle saat-argument)
        );
        meta.worldId = worldId;
        const snap = this._buildEmptyWorldSnapshot(meta, true);
        snap.worldMeta.voxelTerrain = true;
        snap.worldMeta.gesetz = {
            schwere: o.schwere, // die Schwere des Planeten des Orts (planet-ort `schwere`), nie eine Abschrift der Heimat
            himmel: { rayleighTiefe: heim.himmel.rayleighTiefe.slice() },
            wetter: Object.assign({}, heim.wetter),
            gelaende,
            ort,
        };
        AnazhRealm._weltGesetz(snap.worldMeta);
        this.log(`Reise: der Ort ${saat} wird geboren (Adresse ${adresse} im Universum ${hier.worldId})`, "INFO");
        return { ...this._ortTausch(adresse, snap, { ort: saat }), worldId: hier.worldId, geboren: true, ort };
    }

    // DIE GRENZE DES ORTS (A162, A153 EIN UNIVERSUM): was eine Adresse (Breite, Länge, Zeit) trägt — ihr Gesetz und ihre Saat,
    // ihre GESCHICHTE (was der Spieler dort baute und änderte: Edits, Erdbau, Bauten, Tritt, Trassen) und das Gedächtnis ihres
    // Felds. Alles andere ist das Universum und reist nie: worldId, die Person, Werkstatt, Werkzeuge, Stoffe, Baupläne, Kalender.
    // Leser: `_ortTeil` (der Platz einer Adresse), `_ortTausch` (die Reise)
    static ORT_GRENZE = Object.freeze({
        meta: Object.freeze([
            "seed", "variantSeed", "gesetz", "voxelEdits", "erdbau", "settlementCells", "genesisOrt", "feldStand", "tritt",
            "trassen", "trassenFest", "scatterPromoted", "nassTage", "currentRegionKey", "regionsActive", "bauSame",
        ]), // prettier-ignore
        // die Tode sind Geschichte am Ort (x, z): sie trugen nur die worldId, die die Reise behält — ohne Grenze lag am Ziel der
        // Leib eines Tiers der Heimat an derselben Stelle (A162, die Klasse der Orts-Gedächtnisse am Schlüssel worldId)
        stand: Object.freeze([
            "architectures",
            "creatures",
            "creatureEmotions",
            "playerPosition",
            "spielerUeberGrund",
            "spielerHoehle",
            "playerPathBuckets",
            "tode",
        ]),
    });

    // DIE ADRESSE eines Orts: „heim“ ohne Teil `ort`, sonst eine Funktion von (Ort-Saat, VERSION des Planeten)
    _ortAdresse(saat, version) {
        return `ort_${this._fastHash(saat + "|" + version)}`;
    }
    _ortAdresseHier() {
        const wm = this.state.worldMeta || {};
        const g = AnazhRealm._weltGesetz(wm);
        return g.ort ? this._ortAdresse(AnazhRealm._saatVon(wm), g.ort.version) : "heim";
    }
    _ortPlatzKey(adresse) {
        return `anazhRealmOrt_${(this.state.worldMeta || {}).worldId}@${adresse}`;
    }
    // der Platz einer Adresse im Gedächtnis des Universums (localStorage) → Stand-Teil {worldMeta, …} | null
    _ortPlatz(adresse) {
        const roh = localStorage.getItem(this._ortPlatzKey(adresse));
        return roh ? JSON.parse(roh) : null;
    }
    // der Teil eines Stands, den die Grenze des Orts nennt — jedes Feld ausdrücklich (ein fehlendes ist leer, nie das des Universums)
    static _ortTeil(stand) {
        const G = AnazhRealm.ORT_GRENZE;
        const wm = (stand && stand.worldMeta) || {};
        const leer = {
            architectures: [],
            creatures: [],
            creatureEmotions: [],
            playerPosition: null,
            spielerUeberGrund: null,
            spielerHoehle: null,
            playerPathBuckets: null,
            tode: [],
        };
        const teil = { worldMeta: {} };
        for (const k of G.meta) teil.worldMeta[k] = wm[k] === undefined ? null : wm[k];
        for (const k of G.stand) teil[k] = stand && stand[k] !== undefined ? stand[k] : leer[k];
        return teil;
    }

    // DER NERV DER REISE (A162): eine Reise tauscht den Ort, nie die Welt — Floating Origin (Thorne 2005: der Ursprung wandert mit
    // dem Betrachter, die Identität der Welt bleibt; 0 Wechsel der Welt je Reise). `vor`/`nach` {worldId, blueprints, materials,
    // tools} (die Zahl der Einträge des Universums), dazu der Platz der verlassenen Adresse im Gedächtnis. → null | Bruch-Text
    static reiseOrtBruch(vor, nach, abgelegt) {
        if (vor.worldId !== nach.worldId) return `die Welt wechselte (${vor.worldId} → ${nach.worldId})`;
        for (const k of ["blueprints", "materials", "tools"])
            if (vor[k] !== nach[k]) return `das Universum verlor ${k} (${vor[k]} → ${nach[k]})`;
        if (!abgelegt) return "die Geschichte der verlassenen Adresse liegt nicht im Gedächtnis";
        return null;
    }
    // (rein) DER PLAN DES ORTS REIST MIT SEINER ADRESSE (A162, Ankunft heim :4851 18.12.: der Ort „start“ fiel mit der Welt aus
    // `_ortPlaene`/`_ortRandVon`, der Wald pflanzte ohne Rodung, nach 23 s kam der Plan wieder und warf 260 Pflanzungen und 39
    // Kacheln seines Lands; Ankunft heim Boden 59 s): der Plan v2 ist Gedächtnis einer Funktion (Saat, Gesetz, Mitte) — sein
    // Schlüssel trägt Saat und Mitte, der Stand der Pläne (`_ortPlanStand`) die Fassung des Gesetzes. `E` das Erdbau der Adresse,
    // `P` Schlüssel → Plan v2, `M` Schlüssel → Rand. Das LEBENDE Erdbau, nie das des Stands: der Stand trägt die Orte nicht (sie
    // sind Funktion, `ort:`-Schlüssel und `settlementCells[].ort` fallen beim Schreiben). → {liste: [[Schlüssel, Plan, Rand]], stand}
    // `V` Schlüssel → Plan der gemeldeten Orte ohne Erdbau (die fernen Dörfer, `_ortRandMelden`): sie reisen mit, wenn ihr Plan gilt
    static reiseOrtPlanTeil(E, P, M, stand, V) {
        const liste = [];
        const keys = new Set([...Object.keys(E || {}).filter((k) => /^ort:/.test(k)), ...[...(V || new Map())].filter(([k, v]) => P && P.get(k) === v).map(([k]) => k)]); // prettier-ignore
        if (P && M) for (const k of keys) if (P.has(k) && M.has(k)) liste.push([k, P.get(k), M.get(k)]);
        return { liste, stand: stand | 0 };
    }
    // (rein) DIE GEMELDETEN ORTE REISEN MIT IHRER ADRESSE (A162, Koordinator 18.12.: „die Ankunft an einem Ort, an dem ich 30 min
    // vorher stand, baut die Äcker neu“): das Register `_bewohnerSiedlungen` fällt mit der Welt (WELT_GRENZE.gedaechtnis), und
    // jeder gemeldete Ort kam erst mit seiner neuen Meldung wieder (`_ortMelden`, 10–25 s je Plan) — OMEN :4851 heim → 48 84 →
    // heim: 6 von 19 Orten nach 1 s. Der gemeldete Eintrag ist Gedächtnis seiner Meldung (Saat, Gesetz, Kachel), sein Plan gilt,
    // solange der Stand der Pläne gilt. `B` Register → [{key, plan, ox, oz, meldung}] (nur gemeldete mit Plan und Meldung)
    static reiseOrteTeil(B) {
        const orte = [];
        for (const s of B ? B.values() : [])
            if (s && s.gemeldet && s.meldung && s.plan && Array.isArray(s.plan.slots))
                orte.push({ key: s.key, plan: s.plan, ox: s.ox, oz: s.oz, meldung: s.meldung });
        return orte;
    }
    // (rein) DER NERV DER MITGEREISTEN PLÄNE: ein Gedächtnis ist nie falsch — der Rand, den der mitgereiste Plan am Ziel legt
    // (`_ortRandSetzen` aus Plan und Gesetz), ist der Rand, mit dem er ging; jede Abweichung über 0,5 m oder ein fehlender Rand
    // nennt den Schlüssel mit vorher → jetzt. `M` Schlüssel → Rand nach dem Eintritt → null | Text
    static reiseOrtPlanBruch(teil, M) {
        const weg = (a, b) =>
            !b || Math.abs(a[0] - b[0]) > 0.5 || Math.abs(a[1] - b[1]) > 0.5 || Math.abs(a[2] - b[2]) > 0.5;
        const riss = teil ? teil.liste.filter(([k, , r]) => weg(r, M && M.get(k))) : [];
        if (!riss.length) return null;
        const [k, , r] = riss[0];
        const j = M && M.get(k);
        return `${riss.length} mitgereiste Pläne legen einen anderen Rand (${k}: ${r.map(Math.round).join(",")} → ${j ? j.map(Math.round).join(",") : "keiner"})`; // prettier-ignore
    }
    // (rein) DIE GEDÄCHTNISSE DES ORTS nach der Reise: `je` {name: Schlüssel, unter dem der Rufer zuletzt lief} — jeder trägt `ortK`
    // (worldId@Adresse), sonst nennt der Nerv ihn beim Namen (:4496 02:55: die Form trug die worldId und lief am Ziel nie); `flug`
    // {name: Feld} die Flüge des Dorfs direkt nach dem Tausch (Export, Wiederkehr, Wachstum) — einer, der noch steht, gehört der
    // verlassenen Adresse und schriebe ihr Dorf ans Ziel (Koordinator 16.12.) → null | Text
    static reiseOrtGedaechtnisBruch(ortK, je, flug = {}) {
        const alt = Object.keys(je).filter((k) => je[k] !== ortK);
        const fl = Object.keys(flug).filter((k) => flug[k]);
        const t = [
            ...alt.map((k) => `${k} trägt ${je[k] || "nichts"}, nicht ${ortK}`),
            ...fl.map((k) => `der Flug ${k} der alten Adresse steht am Ziel ${ortK}`),
        ];
        return t.length ? t.join(", ") : null;
    }
    // (rein) DIE FORM WARTET AUF KEINEN ZUG DER SEITEN (A162): eine Seite am selben sha ist ein Gedächtnis — wartete die Form der Reise
    // länger als 0,1 s auf den Zug, der alle Seiten neu liest (Nielsen 1993: 0,1 s gilt als sofort), las sie wieder je Reise → null | Text
    static reiseFormWarteBruch(zugMs) {
        return Number.isFinite(zugMs) && zugMs > 100
            ? `die Form wartete ${zugMs} ms auf den Zug aller Seiten (Soll ≤ 100 ms: eine Seite am selben sha ist ein Gedächtnis)`
            : null;
    }
    // (rein) DIE ACHSE DER REISE (A162, Koordinator 16.12.: „leg die 21 s lückenlos auf eine Zeitachse“): vom Befehl bis `steht` je
    // Glied [name, von, bis (ms ab dem Befehl), worauf es wartet] — Ziel (der Planet-Faden rechnet den Ort), Wechsel (der synchrone
    // Teil), die Glieder des Baus, die Sicht (der Ring des gezeichneten Bodens), je Term der Ankunft seine Spanne, die langen Bilder;
    // `benanntMs` ist die Vereinigung der Spannen bis `endeMs` (`steht`, sonst das späteste Ende). Band: W3C Long Animation Frames
    // (Chrome 123, 2024): ein Bild über 50 ms ist lang; Cerny (Wired 2019): Schnellreise PS5 0,8 s → `G` `_reiseGlieder`, `A` die Ankunft
    static reiseAchse(G, A) {
        if (!G || !Number.isFinite(G.befehl)) return null;
        const r = (x) => Math.round(x - G.befehl);
        const Z = [
            ["Ziel", 0, r(G.wechsel), "der Planet-Faden rechnet den Ort (_formPlanet planet-ort) und den Anker"],
            ["Wechsel", r(G.wechsel), r(G.t0), "synchron: Stand, Werke des alten Gesetzes, netzLassen"],
        ];
        for (const [n, ms, x, von] of G.glieder) if (Number.isFinite(von)) Z.push([n, von, von + ms, x || ""]);
        const bauEnde = G.ms != null ? r(G.t0) + G.ms : null;
        if (bauEnde != null)
            Z.push(["Sicht", bauEnde, G.sichtMs != null ? r(G.t0) + G.sichtMs : null, "der Ring der zehn Stellen auf dem Gesetz (_reiseSicht)"]); // prettier-ignore
        for (const k in (A && A.terme) || {}) {
            const t = A.terme[k];
            const s0 = t.verlauf && t.verlauf.length ? t.verlauf[0][0] : t.s;
            Z.push([`Term ${k}`, r(A.t0 + s0 * 1000), r(A.t0 + t.s * 1000), String(t.haltMax || t.halter || "")]);
        }
        for (const f of G.bilder || []) Z.push([`Bild ${Math.round(f.d)} ms`, r(f.ab), r(f.ab + f.d), f.sk || "ohne Skript (Stil, Layout, Zeichnen)"]); // prettier-ignore
        const steht = A && A.steht != null ? r(A.t0 + A.steht * 1000) : null;
        const ende = steht != null ? steht : Math.max(0, ...Z.map((z) => z[2] || 0));
        const S = Z.filter((z) => z[2] != null && z[2] > z[1])
            .map((z) => [Math.max(0, z[1]), Math.min(ende, z[2])])
            .filter((s) => s[1] > s[0])
            .sort((a, b) => a[0] - b[0]);
        let benannt = 0;
        let bis = 0;
        for (const [a, b] of S) {
            if (b <= bis) continue;
            benannt += b - Math.max(a, bis);
            bis = b;
        }
        return { zeilen: Z.sort((a, b) => a[1] - b[1]), steht, endeMs: ende, benanntMs: Math.round(benannt) };
    }
    // (rein) DER SELBSTTEST: provoziert (anderer worldId, verlorene Baupläne, kein Platz, ein Gedächtnis am alten Ort) feuert er,
    // gehalten schweigt er
    static _reiseOrtSelbsttest() {
        const a = { worldId: "w", blueprints: 3, materials: 2, tools: 1 };
        const f = [];
        if (!AnazhRealm.reiseOrtGedaechtnisBruch("w@ort_b", { form: "w@heim", querschnitt: "w@ort_b" }))
            f.push("ein Gedächtnis am alten Ort feuert nicht");
        if (AnazhRealm.reiseOrtGedaechtnisBruch("w@ort_b", { form: "w@ort_b", querschnitt: "w@ort_b" }))
            f.push("gehaltene Gedächtnisse feuern");
        if (
            !AnazhRealm.reiseOrtGedaechtnisBruch(
                "w@ort_b",
                {},
                { _stlWegePending: { k: "start" }, _ortWachsFlug: null }
            )
        )
            f.push("ein Flug der alten Adresse feuert nicht");
        if (AnazhRealm.reiseOrtGedaechtnisBruch("w@ort_b", {}, { _stlWegePending: false, _ortWachsFlug: null }))
            f.push("leere Flüge feuern");
        if (!AnazhRealm.reiseOrtGedaechtnisBruch("w@ort_b", {}, { _bodenAltNetze: 81 }))
            f.push("die Netze des alten Orts im Bild feuern nicht");
        if (AnazhRealm.reiseOrtGedaechtnisBruch("w@ort_b", {}, { _bodenAltNetze: 0 }))
            f.push("ohne Netz des alten Orts feuert es");
        // die Ränder der alten Adresse am Ziel (A162 08:23: ihr Plan fiel, ihr Rand blieb, die Rodung warf in jedem Takt)
        if (!AnazhRealm.reiseOrtGedaechtnisBruch("w@ort_b", {}, { _ortRandVon: 2 }))
            f.push("ein Rand der alten Adresse am Ziel feuert nicht");
        // Rand und Plan treten zusammen ein (gelaende-boden `_ortRandSetzen` merkt die Häuser bei der Geburt, phyto-core
        // `rodungOrte`): danach trägt der Rand sie ohne Plan; ein Rand, dessen Plan nie gesehen ist, bleibt ein Wurf beim Namen
        const PC = globalThis.__phytoCore;
        if (PC && PC.rodungOrte) {
            const geboren = Object.freeze([0, 0, 90]);
            const roh = Object.freeze([1, 1, 90]);
            PC.rodungOrte([], new Map([["ort:t", geboren]]), new Map([["ort:t", { slots: [{}, {}] }]]));
            const wirft = (e) => {
                try {
                    return void PC.rodungOrte([e], new Map(), new Map());
                } catch (x) {
                    return true;
                }
            };
            if (wirft(geboren)) f.push("ein Rand mit bei der Geburt gemerktem Plan wirft ohne Plan");
            if (!wirft(roh)) f.push("ein Rand ohne gesehenen Plan wirft nicht");
        }
        // der Plan reist mit seiner Adresse (`reiseOrtPlanTeil`): nur Orte mit Erdbau, Plan und Rand; am fremden Ziel feuert der Nerv
        const pt = AnazhRealm.reiseOrtPlanTeil({ "ort:1:0,0": {}, "haus:2": {}, "ort:3:5,5": {} }, new Map([["ort:1:0,0", { slots: [] }], ["ort:3:5,5", {}]]), new Map([["ort:1:0,0", [0, 0, 90]]]), 4); // prettier-ignore
        if (pt.liste.length !== 1 || pt.stand !== 4)
            f.push("der mitreisende Plan nimmt mehr als Orte mit Erdbau, Plan und Rand");
        const vg = { slots: [1] };
        const pv = AnazhRealm.reiseOrtPlanTeil({}, new Map([["ort:5:1,1", vg]]), new Map([["ort:5:1,1", [1, 1, 50]]]), 4, new Map([["ort:5:1,1", vg], ["ort:6:2,2", {}]])); // prettier-ignore
        if (pv.liste.length !== 1) f.push("der gemeldete Ort mit geltendem Plan reist nicht mit");
        const ro = AnazhRealm.reiseOrteTeil(new Map([["1,1", { key: "1,1", plan: vg, ox: 1, oz: 1, gemeldet: true, meldung: {} }], ["2,2", { key: "2,2", plan: vg, gemeldet: false, liste: [] }], ["3,3", { key: "3,3", plan: {}, gemeldet: true, meldung: {} }]])); // prettier-ignore
        if (ro.length !== 1 || ro[0].key !== "1,1")
            f.push("das Register reist nicht genau mit den gemeldeten Orten mit Plan");
        if (AnazhRealm.reiseOrtPlanBruch(pt, new Map([["ort:1:0,0", [0, 0, 90.2]]])))
            f.push("derselbe Rand am Ziel feuert");
        if (!AnazhRealm.reiseOrtPlanBruch(pt, new Map([["ort:1:0,0", [0, 0, 120]]]))) f.push("ein anderer Rand am Ziel feuert nicht"); // prettier-ignore
        if (!AnazhRealm.reiseOrtPlanBruch(pt, new Map())) f.push("ein fehlender Rand am Ziel feuert nicht");
        // die Leiber der alten Adresse (A167, `reiseOrtFremde`, siedlung-wege.js): ein Haus der Heimat am Ziel zählt, das eigene nie
        if (AnazhRealm.reiseOrtFremde("w@ort_b", [{ ort: "w@heim" }], [{ ort: "w@ort_b" }], null) !== 1)
            f.push("ein Leib der alten Adresse zählt nicht");
        if (AnazhRealm.reiseOrtFremde("w@ort_b", [{ ort: "w@ort_b" }], [], undefined)) f.push("eigene Leiber zählen");
        // der gemerkte Kasten der Ferne (`ferneWegeWiederBruch`, siedlung-wege.js): derselbe Schlüssel still, ein fremder feuert
        const kb = { ort: "w@heim", ferneWege: "ferne:1,2:7:10,-20", plan: { seed: 7 }, ox: 10.2, oz: -19.8 };
        if (AnazhRealm.ferneWegeWiederBruch(kb, "ferne:1,2:7:10,-20", "w@heim"))
            f.push("der eigene Kasten der Ferne feuert");
        if (!AnazhRealm.ferneWegeWiederBruch(kb, "ferne:1,2:7:10,-20", "w@ort_b")) f.push("ein Kasten der alten Adresse feuert nicht"); // prettier-ignore
        if (!AnazhRealm.ferneWegeWiederBruch({ ...kb, plan: { seed: 8 } }, "ferne:1,2:7:10,-20", "w@heim")) f.push("ein Kasten eines anderen Plans feuert nicht"); // prettier-ignore
        if (!AnazhRealm.reiseOrtGedaechtnisBruch("w@ort_b", {}, { leiberFremd: 3 }))
            f.push("gezeichnete Leiber der alten Adresse feuern nicht");
        if (!AnazhRealm.reiseFormWarteBruch(8684)) f.push("die Form hinter dem Zug der Seiten feuert nicht");
        if (AnazhRealm.reiseFormWarteBruch(0)) f.push("die Form ohne Zug feuert");
        // der Nerv des Glieds (A220, dirigent-regler.js `gliedHaeltBruch`): 174 s am Stück feuern beim Namen, 16 ms schweigen
        if (!String(AnazhRealm.gliedHaeltBruch("Reise:Boden", 174028, "t")).includes("Reise:Boden")) f.push("ein Glied über 0,1 s feuert nicht beim Namen"); // prettier-ignore
        if (AnazhRealm.gliedHaeltBruch("Reise:Boden", 16, "t")) f.push("ein Glied unter 0,1 s feuert");
        const ax = AnazhRealm.reiseAchse({ befehl: 0, wechsel: 1000, t0: 1100, ms: 900, sichtMs: 1400, glieder: [["Form", 400, "", 1100]] }, { t0: 2000, steht: 4, terme: { dorf: { s: 3, verlauf: [[0, 1]] } } }); // prettier-ignore
        if (!ax || ax.steht !== 6000 || ax.benanntMs !== 4500) f.push(`die Achse der Reise nennt nicht 4500 von 6000 ms (${ax && ax.benanntMs})`); // prettier-ignore
        if (!AnazhRealm.reiseOrtBruch(a, { ...a, worldId: "ort_x" }, true)) f.push("Welt-Wechsel feuert nicht");
        if (!AnazhRealm.reiseOrtBruch(a, { ...a, blueprints: 0 }, true)) f.push("verlorene Baupläne feuern nicht");
        if (!AnazhRealm.reiseOrtBruch(a, a, false)) f.push("verlorene Geschichte feuert nicht");
        if (AnazhRealm.reiseOrtBruch(a, { ...a }, true)) f.push("gehaltene Reise feuert");
        // der Zoom (A162): oben nach s, zurück am Leib nach dem Abstieg, stetig am Ende des Baus; der Nerv feuert erst über dem Deckel
        const Z = AnazhRealm.REISE_ZOOM;
        const hM = AnazhRealm.AUGE_STEIG ? AnazhRealm.AUGE_STEIG.maxM : 2000;
        if (Math.abs(AnazhRealm.reiseZoomHoehe(Z.s, null, Z, hM) - hM) > 1e-6) f.push("das Auge steht nach dem Aufstieg nicht oben"); // prettier-ignore
        if (AnazhRealm.reiseZoomHoehe(5, Z.s, Z, hM) !== null)
            f.push("das Auge kehrt nach dem Abstieg nicht an den Leib");
        if (Math.abs(AnazhRealm.reiseZoomHoehe(0.4, 0, Z, hM) - AnazhRealm.reiseZoomHoehe(0.4, null, Z, hM)) > 1e-6) f.push("das Auge springt am Ende des Baus"); // prettier-ignore
        if (!(AnazhRealm.reiseZoomHoehe(0.5, null, Z, hM) > AnazhRealm.reiseZoomHoehe(0.25, null, Z, hM))) f.push("das Auge steigt nicht"); // prettier-ignore
        if (!AnazhRealm.reiseZoomBruch(Z.deckelS + 1, null, Z))
            f.push("das Auge über dem Deckel am Himmel feuert nicht");
        if (AnazhRealm.reiseZoomBruch(Z.deckelS + 1, 0.2, Z)) f.push("das sinkende Auge feuert");
        if (AnazhRealm.reiseZoomBruch(3, null, Z)) f.push("das Auge unter dem Deckel feuert");
        return f;
    }

    // (rein) DER ZOOM DER REISE (A162, Paket 4; Schöpfer 17.12.: „den planeten fliessend heraus und hereinzoomen an anderen orten
    // … in einem universum, nicht von ort zu ort eine welt wechseln“): die Höhe des Auges über dem Grund, `t` s nach dem Tausch des
    // Orts, `ab` s nach dem Ende seines Baus (null: er baut noch). Das Auge steigt vom Auge des Leibs (REISE_ZOOM.a0) auf die Höhe
    // des gezeichneten Grunds (`hM`, AUGE_STEIG.maxM), der Ort tauscht unter ihm, die Ferne trägt das Bild — kein Ladeschirm; nach
    // dem Bau sinkt es zurück. Je Größenordnung gleich lang wie das Verb `steigen` (a·e^{kt}); der Abstieg beginnt, wo der Aufstieg
    // steht (stetig, auch wenn der Bau vor dem Gipfel endet). Bis A162 stand auf der Reise der Vorhang des Sprungs (der Ladeschirm,
    // `_sprungVorhangWache`). → a in m, null, wenn das Auge wieder am Leib steht
    static reiseZoomHoehe(t, ab, Z = AnazhRealm.REISE_ZOOM, hM = AnazhRealm.AUGE_STEIG.maxM) {
        const u = (s) => Math.min(1, Math.max(0, s / Z.s));
        const auf = Z.a0 * Math.pow(hM / Z.a0, u(t));
        if (ab == null) return auf;
        if (ab >= Z.s) return null;
        return auf * Math.pow(Z.a0 / auf, u(ab));
    }
    // (rein) DER NERV DES ZOOMS: hängt das Auge länger als REISE_ZOOM.deckelS über dem Ort, weil sein Bau nicht steht, ist die Reise
    // kein Fluss mehr (Nielsen 1993: 10 s hält die Aufmerksamkeit) → null | Satz
    static reiseZoomBruch(t, ab, Z = AnazhRealm.REISE_ZOOM) {
        return ab == null && t > Z.deckelS ? `das Auge hängt ${t.toFixed(1)} s über dem Ort, sein Bau steht nicht (Schwelle ${Z.deckelS} s, Nielsen 1993)` : null; // prettier-ignore
    }

    // DER ORT DER REISE BAUT (A162, die EINE Frage): vom Tausch des Orts (`_reiseLauf`) bis der Boden unter den Füßen gezeichnet ist
    // (`_reiseSicht`, der Term „reise“). Der Zoom ersetzt den Vorhang des Sprungs — was der Vorhang tat, fragt nun sie: die Schwere
    // ruht (`_stepCharacter`), das Leben wartet (`_gameLoopTick`), der Boden-Strom trägt den Lade-Frame (`_tickVoxelChunkStreaming`).
    // Ohne sie lief nach dem Zoom das ganze Spiel am kalten Ort (OMEN 17.12. reise 30 31: Aufgaben bis 4,7 s aus Leben und
    // Kohärenz, der Strom mit 4 ms je Bild, 6 Chunks in 11,5 s, der Spieler 22 m unter dem Gesetz; :4496 ANKUNFT STEHT STILL 60 s).
    // Sie endet mit dem gezeichneten BODEN (`_reiseSicht.boden`), nie mit dem ganzen Term: die Leiber der verlassenen Adresse räumt
    // der Häuser-Zug, den sie selbst hält (`_ortLeiberFremd`, `_bauer`) — sonst hielte der Term den Zug und der Zug den Term.
    _reiseBaut() {
        return !!(this._reiseLauf || (this._reiseSicht && !this._reiseSicht.boden));
    }

    // DER ZOOM IST DER VORHANG (A162; Koordinator 17.12.: „entweder die Bauten des Blicks gehören zum Ende der Reise, oder der Zoom
    // hält das Auge oben, bis sie stehen“): das Auge bleibt über dem Ort, bis die Ankunft der Reise ihren Blick hat — die Stufen
    // REISE_ZOOM.blick (Boden, Bauten, Wald, `_ankunftStufenTakt`) oder „steht“ —, und solange es oben hängt, trägt jeder Bauer den
    // Lade-Takt (`_ladeTakt`, LADE_TAKT_MS ohne die Drosseln des Spiels): der Spieler sieht den Planeten, nicht den Ort. Bis hier
    // sank es mit dem Ende des Baus (7 s), und die Bauten des Blicks kamen 10–24 s danach mit der Frist des Spiels (OMEN 17.12.
    // reise heim: Bauten nah 1 → 94 von 11 bis 24 s, die Stufe Boden hielt 4 Chunks bis 23,6 s; Epic World Partition 2021: die
    // Zelle unter dem Spieler lädt blockierend, bevor er sie betritt). Über REISE_ZOOM.deckelS sinkt es doch und nennt die offene
    // Stufe (der Nerv `reiseZoomBruch`, Nielsen 1993). → true, solange das Auge oben hält; O(1) je Frage
    _reiseZoomOben() {
        const Z = this.state._reiseZoom;
        if (!Z || Z.ab != null) return false;
        const jetzt = performance.now();
        if (this._reiseLauf === Z.G || this._reiseBaut()) return true;
        if (!Z.A) Z.A = (this._ankuenfte || []).findLast((u) => u.t0 >= Z.G.t0 && u.art !== "tausch") || null;
        const S = Z.A && Z.A.stufen;
        const offen = Z.A && Z.A.steht != null ? [] : AnazhRealm.REISE_ZOOM.blick.filter((k) => !S || S[k] == null);
        const t = (jetzt - Z.t0) / 1000;
        if (offen.length && !AnazhRealm.reiseZoomBruch(t, null)) return true;
        Z.ab = jetzt;
        Z.G.blickMs = Math.round(jetzt - Z.G.t0);
        if (offen.length && !Z.laut) {
            Z.laut = true;
            this._bruchMelden(`REISE: ${AnazhRealm.reiseZoomBruch(t, null)} — offen: ${offen.join(", ")} (${Z.G.adresse || ""}; Täter netz-portal.js _reiseZoomOben)`); // prettier-ignore
        }
        return false;
    }

    // die Achse der jüngsten Reise (`reiseAchse`) mit ihrer Ankunft: der erste Sprung nach dem Wechsel, kein Tausch eines Buchs
    _reiseAchse() {
        const G = this._reiseGlieder;
        if (!G) return null;
        const A = (this._ankuenfte || []).find((u) => u.t0 >= G.wechsel && u.art !== "tausch") || null;
        return AnazhRealm.reiseAchse(G, A);
    }

    // DIE REISE TAUSCHT DEN ORT, NICHT DIE WELT (A162): der Platz der verlassenen Adresse geht ins Gedächtnis des Universums, der
    // Platz der Ziel-Adresse (`ziel`, ein Stand; nur sein Teil `_ortTeil` zählt) kommt an Ort und Stelle zurück
    // (`_standRueckspielen`: dieselbe worldId, das Universum bleibt), dann leiten Boden, Pflanzen und Himmel aus dem neuen Gesetz
    // neu ab — das alte Bild steht, bis das neue trägt; kein Ladeschirm, kein `_weltWechsel`. Ohne Lage im Platz (ein neuer Ort)
    // landet der Spieler an der Ankunft des Fadens (`_genesisPlanBestellen` → `_genesisAnkunft`). `zeugnis` {ort} → {ok, reason?}
    _ortTausch(adresse, ziel, zeugnis) {
        const t0 = performance.now();
        // das Zeugnis ist eine Zeile der Tafel im Tagebuch des Universums (es reist nie, `worldJournal`)
        if (zeugnis && zeugnis.ort)
            this.journalAppendOnce(`reise:${adresse}`, "portal", ["chat.befehl.reise.zeugnis", { ort: zeugnis.ort }]);
        const jetzt = this.buildStateSnapshot();
        const zahl = (s) => ({ worldId: s.worldMeta.worldId, blueprints: (s.blueprints || []).length, materials: (s.materials || []).length, tools: (s.tools || []).length }); // prettier-ignore
        const vor = zahl(jetzt);
        const von = this._ortAdresseHier();
        localStorage.setItem(this._ortPlatzKey(von), JSON.stringify(AnazhRealm._ortTeil(jetzt)));
        const teil = AnazhRealm._ortTeil(ziel);
        const meta = { ...jetzt.worldMeta, ...teil.worldMeta };
        for (const k of Object.keys(teil.worldMeta)) if (meta[k] === null) delete meta[k];
        const S = { ...jetzt, ...teil, worldMeta: meta };
        // DER WALD DER VERLASSENEN ADRESSE (die Würfe des Felds, `feldWurf`) ist Gedächtnis ihrer Saat wie die übrigen Werke des Gesetzes
        const altWald = this.state.architectures.filter((e) => e && e._ausGesetz === true && e.feldWurf === true);
        // die Pläne der verlassenen Adresse gehen mit ihr ins Gedächtnis der Reise (`reiseOrtPlanTeil`, Schlüssel worldId@Adresse)
        // DAS GEDÄCHTNIS DER REISE GEHÖRT DEM WIRT, nicht der Welt (`_wirtSammler`): als Feld der Welt fiel es mit jedem Abschied
        // (`_weltAbschied` löscht jedes Feld außerhalb der Grenze), die Rückkehr fand ihre Adresse nie — OMEN :4851 heim → 48 84 →
        // heim: 1 Plan im Gedächtnis (der von 48 84), der von heim fort. Der Stand der Pläne ist die Fassung des Gesetzes, nicht
        // der Welt: begänne er nach dem Abschied wieder bei 0, träfe ein alter Plan einen neuen Stand gleicher Zahl
        const planJe = this._wirtSammler("_ortPlanJe", () => new Map());
        AnazhRealm.WELT_GRENZE.sammler.add("_ortPlanStand");
        const planTeil = AnazhRealm.reiseOrtPlanTeil((this.state.worldMeta || {}).erdbau, this._ortPlaene, this._ortRandVon, this._ortPlanStand, this._ortRandGemeldeteOrte); // prettier-ignore
        planTeil.orte = AnazhRealm.reiseOrteTeil(this._bewohnerSiedlungen);
        planJe.set(this._ortPlatzKey(von), planTeil);
        const r = this._standRueckspielen(S);
        if (!r.ok) {
            this._bruchMelden(`REISE: die Adresse ${adresse} kam nicht an Ort und Stelle — ${r.grund}`);
            return { ok: false, reason: r.grund };
        }
        // die Flüge des Dorfs gehören der verlassenen Adresse (WELT_GRENZE.gedaechtnis leert sie, `_dorfWeltGing` lässt jeden, der
        // später landet, fallen): steht einer noch, schriebe er das Dorf der Heimat ans Ziel
        const flug = AnazhRealm.reiseOrtGedaechtnisBruch(adresse, {}, { _stlWegePending: this._stlWegePending, _autoSettlementPendingKey: this._autoSettlementPendingKey, _autoSettlementPendingOrt: this._autoSettlementPendingOrt, _ortWachsFlug: this._ortWachsFlug, _ortWachsHaeuser: this._ortWachsHaeuser && this._ortWachsHaeuser.size, _ortRandVon: this._ortRandVon && this._ortRandVon.size }); // prettier-ignore
        if (flug)
            this._bruchMelden(`REISE: ${flug} (${von} → ${adresse}; Täter speicher-welten.js WELT_GRENZE.gedaechtnis)`);
        // DER PLAN DES ORTS IST EINE STUFE VOR DEM WALD (A162): die Pläne und Ränder der Ziel-Adresse treten wieder ein, bevor ein
        // Wald-Plan sie liest (`_ortRaender` → `_rodungOrte`); eine Fassung des Gesetzes, die seit dem Verlassen wechselte, macht
        // sie alt (`_ortPlanAltStand`: die Wahl rechnet neu, der alte bleibt bis dahin). Bis die Wiederkehr sein Erdbau legt, steht
        // der Ort als GEMELDETER (`_ortRandMelden`: derselbe Eintrag, die Liste `_ortRaender` trägt ihn ohne Erdbau); legt sie es, ist
        // der Rand derselbe Eintrag (`_ortRandSetzen` vergleicht die Zahlen) — kein Wald fällt nach der Ankunft
        const mit = planJe.get(this._ortPlatzKey(adresse));
        if (mit && mit.liste.length) {
            const P = this._ortPlaene || (this._ortPlaene = new Map());
            const A = mit.stand !== (this._ortPlanStand | 0) ? this._ortPlanAltStand() : null;
            for (const [k, v2] of mit.liste) {
                P.set(k, v2);
                if (A) A.set(k, this._ortPlanStand | 0);
                this._ortRandMelden(k);
            }
            const planRiss = AnazhRealm.reiseOrtPlanBruch(mit, this._ortRandVon);
            if (planRiss)
                this._bruchMelden(`REISE: ${planRiss} (${von} → ${adresse}; Täter netz-portal.js _ortTausch)`);
        }
        // … und die gemeldeten Orte der Ziel-Adresse stehen wieder im Register (`reiseOrteTeil`), solange ihr Plan gilt: die Ferne
        // legt ihre Massen, Gassen und Äcker im nächsten Takt (`_stadtFerneTakt`, `_ferneWegeWieder`); ein gewechselter Stand
        // lässt sie fallen, der Takt der Ferne meldet sie am neuen Buch
        if (mit && mit.orte && mit.stand === (this._ortPlanStand | 0)) {
            const B = this._bewohnerSiedlungen || (this._bewohnerSiedlungen = new Map());
            for (const o of mit.orte)
                if (!B.has(o.key)) B.set(o.key, { ...o, liste: null, gestalten: null, wirt: this, gemeldet: true });
        }
        // die Werke des Gesetzes am alten Ort (Orte, Ring der Genesis — `_ausGesetz` ohne `feldWurf`) sind Gedächtnis seiner Saat: sie
        // fallen still, der Strom wirft die des neuen Orts aus dessen Saat (die Würfe des Felds tauscht `_pflanzenNeu`)
        let gesetzWeg = 0;
        for (const e of this.state.architectures.slice())
            if (e && e._ausGesetz === true && e.feldWurf !== true) {
                this.removeArchitecture(e, { still: true });
                gesetzWeg++;
            }
        // … und sein Wald fällt mit ihnen (A162; Koordinator 17.12.: „das Springen von Ort zu Ort“): bis hier wich er erst, wenn der
        // neue Wurf seines Chunks pflanzte (`_pflanzenNeu` → `_waldWeichtGang`, die Regel des Kern-Tauschs am SELBEN Ort) — OMEN
        // :4851 reise 30 31: 662 Bäume der Heimat standen nach dem Abstieg in der Wüste, 117 noch nach 25 s; das Ziel sät aus
        // seiner eigenen Saat, kein Loch fällt, wo der Ort ein anderer ist
        const Z = this.state.scatterCounters;
        const tWald = performance.now();
        let waldWeg = 0;
        this._kronenStreuZug(() => {
            for (const e of altWald)
                if (this.removeArchitecture(e, { still: true })) {
                    if (Z && e._waldDart === true && Z.tree > 0) Z.tree--;
                    waldWeg++;
                }
        });
        const waldMs = Math.round(performance.now() - tWald);
        const bruch = AnazhRealm.reiseOrtBruch(vor, zahl(this.buildStateSnapshot()), localStorage.getItem(this._ortPlatzKey(von))); // prettier-ignore
        if (bruch) this._bruchMelden(`REISE: ${bruch} (${von} → ${adresse}; Täter netz-portal.js _ortTausch)`);
        const ms = Math.round(performance.now() - t0);
        this.log(
            `Reise: Adresse ${von} → ${adresse} an Ort und Stelle (${ms} ms, ${r.neu.edits} Edits, ${r.neu.bauten} Bauten, ${gesetzWeg} Werke des alten Gesetzes, ${waldWeg} Bäume seines Walds in ${waldMs} ms)`,
            "INFO"
        ); // prettier-ignore        // der Himmel des Orts: die Sonne fragt an der Adresse neu; der Anker des Planeten bleibt (`_planetAnkerJe` je Samen gehört
        // dem Wirt, die Heimat des Universums steht an ihm — „reise <Anker>“ findet von jedem Ort heim)
        this._sonnenAnkerFrage = null;
        this._sonnenAnkerFragen();
        const ankunft = !teil.playerPosition;
        // DER BODEN BAUT EINMAL (Fund 50e94e141e): Form (`_gelaendeFormRufen` am Vulkan des Orts, samt Ereignis) und Querschnitt
        // (`_linieSetzen`) setzen erst ihr Gesetz an der neuen Adresse, dann baut EIN Bau Lage und Form — bis hier lief die Form am
        // Ziel nie (Schlüssel worldId, :4496 02:55 nur Meer statt Kegel), und wo sie lief, baute sie den Boden ein zweites Mal
        // kein Merker vor dem Ruf (A193): Form und Querschnitt fragen ihr Ergebnis, die Reise (`_reiseLauf`) gilt als unterwegs
        const ortK = this._reiseOrtSchluessel();
        // DIE LEIBER DER VERLASSENEN ADRESSE FALLEN (A167, `_ortFremdeFallen`, siedlung-wege.js): Massen der Ferne, Pflaster und Gassen
        // der Wege-Karte, Zaun und Mauer tragen ihre Adresse — jeder fremde fällt hier, das Ziel legt seine aus seinem Gesetz
        const leiberWeg = this._ortFremdeFallen(ortK);
        this.log(`Reise: ${leiberWeg} Leiber der Adresse ${von} fielen (Ferne, Wege-Karte, Einfriedung)`, "INFO");
        // DAS NETZ DES VERLASSENEN ORTS FÄLLT MIT SEINEM SCHLÜSSEL (B21, gelaende-core `netzLassen`; A162): die Reise wechselt den
        // Ort, nicht die Welt — der Sprung-Erkenner `_stromSprung` misst nur Meter, und die Orte liegen in eigenen Rahmen nah
        // beieinander: so hielten die Fäden beide Netze (:4496 03:44, 317 092 Knoten > Decke 300 000 nach zwei Reisen)
        globalThis.__gelaendeCore.netzLassen();
        this._voxelZustandPost({ type: "netz-sprung" });
        // DIE HEIMAT DES WASSERS GEHÖRT DER VERLASSENEN ADRESSE (A162, Satz 8; wie `_worldgenComputeAndBuildHydrosphere`): bis hier stand
        // sie, bis die neue aus dem Faden kam (`_bodenNeu` bestellt sie), und ihr Becken schnitt die Fläche des Ziels — OMEN :4851
        // reise 47 8: `_voxelSurfaceY` 58,9 m statt des Gesetzes 135 m, der Spieler stand 77 m im Fels und fiel bis −81 m
        this.state.hydrosphere = null;
        this._computeHydroBand();
        const quer = () => {
            if (!this._linieSetzen) return null;
            return Promise.resolve(this._linieSeiten || this._linieSeitenLesen()).then(() => {
                const Q = this._linieSetzen();
                this._linieOrt = this._reiseOrtSchluessel();
                this._linieGerufen = this._linieSchluessel();
                if (Q) this._linieStand = `Querschnitt ${Q.neu ? "im Bau der Reise" : "gleich"} · ${Q.zeilen.join(" | ") || "keine Seite der Art linie"}`; // prettier-ignore
            });
        };
        // DIE GLIEDER DER REISE (A162, die Tür 24 s → 8 s): jedes Glied des Baus mit seinen Sekunden in `_reiseGlieder` und im Log —
        // das längste steht beim Namen, nie geraten. Solange der Bau läuft, hält `_reiseLauf` die Ankunft (Term „reise“, Stufe
        // boden): „steht“ meldet erst die Welt am Ziel, nie die Lücke vor ihrem ersten Bau
        // der Befehl (`_reiseBefehl`, der Satz der Reise) und der Wechsel tragen die Achse (`reiseAchse`): je Glied auch sein Beginn
        const befehl = this._reiseBefehl != null && t0 - this._reiseBefehl < 60000 ? this._reiseBefehl : t0;
        this._reiseBefehl = null;
        const G = (this._reiseGlieder = { adresse, befehl, wechsel: t0, t0: performance.now(), glieder: [], bilder: [] }); // prettier-ignore
        const glied = (name, f) => () => {
            const t = performance.now();
            const r = f();
            // der Nerv des Glieds (A220): sein Stück am Faden bis zum ersten Warten — über 0,1 s beim Namen, sonst still
            const amStueck = performance.now() - t;
            if (amStueck > AnazhRealm.GLIED_HALT_MS)
                this._gliedHaelt("Reise:" + name, amStueck, `${adresse}, bis zum ersten Warten`);
            return Promise.resolve(r).then((x) => (G.glieder.push([name, Math.round(performance.now() - t), typeof x === "string" ? x : "", Math.round(t - befehl)]), x)); // prettier-ignore
        };
        this._reiseLauf = G;
        // DER ZOOM (A162, `reiseZoomHoehe`): das Auge steigt, solange der Ort unter ihm tauscht — der Leser ist `_augeHeben`
        this.state._reiseZoom = { t0: G.t0, ab: null, G, laut: false };
        this.erwacht = Promise.resolve()
            .then(glied("Form", () => this._gelaendeFormStart(true)))
            .then(glied("Querschnitt", quer))
            .catch((e) => this._bruchMelden(`REISE: der Querschnitt an ${adresse} warf — ${e && e.message}`, e))
            .then(glied("Boden", () => this._bodenNeu("reise", null)))
            .then(() => {
                this._gelaendeFormHaelt();
                // DER SPIELER AUF DEM GESETZ DES ZIELS (A162): Form und Boden stehen, sein y ist Gesetz(x, z) + seine Höhe über dem
                // Boden (`_spielerAufGrund`, derselbe Griff wie das Laden) — nie das y, mit dem er den Ort einst verließ
                if (!ankunft) this._spielerAufGrund(teil.spielerUeberGrund, teil.spielerHoehle);
                // DAS JAHR DES ZIELS (A162): die gemalten Uniformen des Laubs (`uLaubPraesenz`, `uLaubJahr`) sind eine Funktion der
                // Phase UND des Orts (`_laubJahr`: Grünland-Summe aus der Jahres-Welle des Orts) — der Schlüssel des Malers
                // (`_saisonGemalt`) trägt nur die Phase; die Reise ist das Ereignis, das ihn verwirft (vorher Heim nach der Reise:
                // Laub 0,06 = kahl, Farn und Busch unsichtbar, kalt geladen 1)
                this._saisonGemalt = null;
                // der Nerv der Orts-Gedächtnisse: jeder Rufer, der vom Ort hält, lief an DIESER Adresse
                // … und kein Netz des Bodens der verlassenen Adresse bleibt gezeichnet (`_bodenNeu`, studio-bruecke.js)
                const ort = AnazhRealm.reiseOrtGedaechtnisBruch(ortK, { form: this._gelaendeFormOrt, querschnitt: this._linieOrt }, { _bodenAltNetze: this._bodenAltNetze | 0, leiberFremd: this._ortLeiberFremd(ortK) }); // prettier-ignore
                if (ort) this._bruchMelden(`REISE: ${ort} (${von} → ${adresse}; Täter netz-portal.js _ortTausch)`);
                const zug = AnazhRealm.reiseFormWarteBruch(this._formZugMs);
                if (zug) this._bruchMelden(`REISE: ${zug} an ${adresse} · Täter gelaende-boden.js _gelaendeFormRufen`);
            })
            .then(glied("Pflanzen", () => this._pflanzenNeu("reise")))
            .then(
                glied("Genesis", () =>
                    ankunft ? this._genesisPlanBestellen().then(() => this._genesisAnkunft()) : null
                )
            )
            .then(glied("Speichern", () => this.saveState()))
            .finally(() => {
                if (this._reiseLauf === G) this._reiseLauf = null;
                G.ms = Math.round(performance.now() - G.t0);
                // „steht“ erst auf dem gezeichneten Boden des Ziels (`reiseSichtBruch`, der Term „reise“ in `_weltbildLuecken`)
                if (this._reiseGlieder === G) this._reiseSicht = { adresse, t0: performance.now(), G };
                // … das Auge sinkt, wenn der Blick der Ankunft steht (`_reiseZoomOben`), nie mit dem Ende des Baus
                // DER NERV DER FÜSSE (A162): steht der Spieler, ist er in seiner Höhe über dem Gesetz des Ziels (≤ 1 m)
                if (!AnazhRealm._spielerGrundGeprueft) {
                    AnazhRealm._spielerGrundGeprueft = true;
                    const f = AnazhRealm._spielerGrundSelbsttest();
                    if (f.length) this._bruchMelden(`REISE: der Nerv spielerFussBruch trägt nicht — ${f.join(" · ")}`);
                }
                const pm = this.state.playerMesh;
                const gF = pm ? this._voxelSurfaceY(pm.position.x, pm.position.z) : NaN;
                const fussRiss = pm && AnazhRealm.spielerFussBruch(pm.position.y, gF, ankunft ? 1.2 : this._spielerUeberSoll); // prettier-ignore
                if (fussRiss) this._bruchMelden(`REISE: ${fussRiss} (${von} → ${adresse}; Täter netz-portal.js _ortTausch / gelaende-boden.js _spielerAufGrund)`); // prettier-ignore
                G.unterGrundM = pm && Number.isFinite(gF) ? Math.round(Math.max(0, gF - (pm.position.y - AnazhRealm.PLAYER_FOOT_OFFSET)) * 10) / 10 : null; // prettier-ignore
                // DER NERV DER HÖHLE (A178): unter der Fläche steht nach der Reise nur, wer hineinging (die Tat des Stands)
                const hoehleRiss = AnazhRealm.spielerHoehleBruch(G.unterGrundM, this.state._spielerHoehle);
                if (hoehleRiss) this._bruchMelden(`REISE: ${hoehleRiss} (${von} → ${adresse}; Täter gelaende-boden.js spielerLageY / koerper-bewegung.js die Tat)`); // prettier-ignore
                this.log(`REISE-GLIEDER ${adresse}: ${G.ms} ms — ${G.glieder.map(([n, m, x]) => `${n} ${m}${x ? ` (${x})` : ""}`).join(" · ")} · unter dem Boden ${G.unterGrundM} m`, "INFO"); // prettier-ignore
            });
        return { ok: true, adresse, ms };
    }

    // DIE LAGE EINES REISE-ORTS IST GEDÄCHTNIS (Schlange B20, DENKWEISE Satz 8): das Δ des Orts (`ort.delta`, darin die Lagerstätte
    // `wildnis.lager`) und die Regler seines Erbguts sind eine Funktion von planet-ort — ihr Schlüssel trägt das Buch. Tauscht der
    // Planet (`_fassungTausch`, das Abgeleitete „reiseLage“), fragt der Leser den Faden neu: gleich → nichts (byte-gleich), sonst das
    // neue Δ in den Teil `ort` und dieselbe Verschiebung in die Regler (der Wert der Heimat bleibt), dann der Boden neu (`_bodenNeu`).
    // Band: Mokhov, Mitchell & Peyton Jones 2018 (Build Systems à la Carte, ICFP): höchstens 1 Lauf je Tausch, 0 ohne geänderte Eingabe.
    _reiseLageNeu() {
        const wm = this.state.worldMeta;
        const q = wm ? AnazhRealm._weltGesetz(wm) : null;
        if (!q || !q.ort || !q.gelaende) return Promise.resolve("keine Reise-Welt");
        const ortK = this._reiseOrtSchluessel(); // die Adresse, nicht die worldId: die Reise behält sie (A162)
        const t = q.ort;
        const auftrag = {
            type: "planet-ort",
            samen: t.samen,
            breite: t.breite,
            laenge: t.laenge,
            zeitMa: t.zeitMa,
            gross: true,
        };
        return this._fadenQuelle()
            .then(() => this._planetAuftrag(auftrag, "Lage"))
            .then((o) => {
                const wm2 = this.state.worldMeta;
                if (!wm2 || this._reiseOrtSchluessel() !== ortK) return "der Ort wechselte";
                const vor = AnazhRealm._weltGesetz(wm2);
                const neuD = o.delta.wildnis;
                const lagerAlt = vor.gelaende.terme[0].lager;
                // die Regler sind dieselbe Funktion wie bei der Geburt (`ortErbgut` aus dem Erbgut der Heimat und dem Δ), nie ein Nachzieher
                const K = globalThis.__gelaendeCore;
                const roh = wm2.heimTor && localStorage.getItem(this.worldStorageKey(wm2.heimTor.weltId));
                if (!roh) throw new Error(`die Heimat ${wm2.heimTor && wm2.heimTor.weltId} liegt nicht im Speicher`);
                const heim = AnazhRealm._weltGesetz(JSON.parse(roh).worldMeta).gelaende;
                const w = vor.gelaende.terme[0];
                const t2 = Object.assign({}, w, K.ortErbgut(K.erbgutNormal(heim == null ? undefined : heim), neuD, w.gross).terme[0]); // prettier-ignore
                const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
                if (gleich(o.delta, vor.ort.delta) && gleich(t2, w)) return `Lage gleich (lager ${lagerAlt})`;
                AnazhRealm._weltGesetzSetzen(wm2, "ort", Object.assign({}, vor.ort, { delta: o.delta }));
                const nach = AnazhRealm._weltGesetzSetzen(
                    wm2,
                    "gelaende",
                    Object.assign({}, vor.gelaende, { terme: [t2].concat(vor.gelaende.terme.slice(1)) })
                );
                const hw = heim && heim.terme && heim.terme[0];
                const riss = AnazhRealm.reiseLageBruch(vor, nach, o, hw ? hw.lager : undefined);
                if (riss) this._bruchMelden(`LAGE (stamm/netz-portal.js _reiseLageNeu): ${riss}`);
                return this._bodenNeu("planet", null).then((boden) => `lager ${lagerAlt} → ${t2.lager} (Δ ${vor.ort.delta.wildnis.lager} → ${neuD.lager}) · ${boden}`); // prettier-ignore
            });
    }

    // DER NERV DER LAGE (O(1), auf den Werten, die der Leser ohnehin rechnet): nach dem Schreiben trägt der Teil `ort` die Lagerstätte
    // der Antwort des Fadens, und das Erbgut trägt die Heimat plus dieses Δ im Rand des Reglers (`ortErbgut`; Schwelle 0: die Lage
    // ist eine Funktion, nie ein Näherungswert). → null (hält) oder der Grund mit vorher → jetzt
    static reiseLageBruch(vor, nach, o, heimLager) {
        const fels = o.lagerstaette ? o.lagerstaette.fels : o.delta.wildnis.lager;
        const jetzt = nach.ort.delta.wildnis.lager;
        if (jetzt !== fels)
            return `der Teil ort trägt lager ${jetzt}, der Faden ${fels} (vorher ${vor.ort.delta.wildnis.lager})`;
        const R = globalThis.__gelaendeCore.ORT_GEOLOGIE.find((r) => r.id === "lager");
        const soll = Math.min(R.max, Math.max(R.min, (heimLager !== undefined ? heimLager : R.def) + (jetzt || 0)));
        const ist = nach.gelaende.terme[0].lager;
        const war = vor.gelaende.terme[0].lager;
        if (ist !== soll) return `das Erbgut trägt lager ${war} → ${ist}, Heimat und Δ verlangen ${soll} (Schwelle 0)`;
        return null;
    }

    // DIE WORTE EINES ORTS (Reise): Lage in Grad (Süden und Westen negativ) und Zeit in Ma → die Werte der Zeilen der Text-Tafel
    // (`chat.befehl.reise.*`), Zahlen in der Sprache des Spielers (`_reiseZahl`); `q` trägt Samen und VERSION des Planeten.
    _reiseWorte(breite, laenge, zeitMa, q) {
        return {
            breite: this._reiseZahl(Math.abs(breite), 2),
            ns: breite < 0 ? "S" : "N",
            laenge: this._reiseZahl(Math.abs(laenge), 2),
            ow: laenge < 0 ? "W" : ["chat.befehl.reise.ost"],
            zeit: zeitMa
                ? [zeitMa < 0 ? "chat.befehl.reise.vor" : "chat.befehl.reise.nach", { ma: String(Math.abs(zeitMa)) }]
                : "",
            samen: String(q.samen),
            version: String(q.version),
        };
    }
    _reiseZahl(x, n) {
        const s = x.toFixed(n);
        return AnazhRealm._sprache() !== "en" ? s.replace(".", ",") : s;
    }

    // DAS HEIMTOR (ultiversum.K1): eine Welt, die ein Welt-Tor gebar (`worldMeta.heimTor`), trägt nach ihrer Ankunft ein Tor in
    // die Welt, aus der es kam — sechs Meter vor dem Spieler auf dem Boden, das Welt-Portal mit der Kennung seiner Herkunft
    // (`heimtor-<id>`: einmal, der Stand trägt es weiter). Leser: der Anschluss jeder Welt (`_weltAnschluss`).
    _heimTorSetzen() {
        const st = this.state;
        const ht = st.worldMeta && st.worldMeta.heimTor;
        if (!ht || typeof ht.weltId !== "string" || !st.playerMesh) return null;
        const id = `heimtor-${ht.weltId}`;
        const da = (st.architectures || []).find((a) => a && a.id === id);
        if (da) return da;
        const p = st.playerMesh.position;
        const gier = Number.isFinite(st.yaw) ? st.yaw : 0;
        const x = p.x - Math.sin(gier) * 6;
        const z = p.z - Math.cos(gier) * 6;
        const y = this.getTerrainHeightAt(x, z);
        const e = this.spawnArchitecture("welt_portal", { x, y, z }, { id, precise: true, rotationY: gier });
        if (!e) {
            this.log(`Das Heimtor nach ${ht.weltId.slice(0, 8)}… steht nicht (der Bau sagte nein).`, "ERROR");
            return null;
        }
        e.portalMeta = {
            label: this._t("portal.heimtor", { welt: String(ht.label || ht.weltId.slice(0, 8)) }),
            weltId: ht.weltId,
        };
        return e;
    }

    // Durchs Portal in eine ADRESSIERTE Welt:
    // (1) _admitForeignWorldAddress siebt — kaputte Form fällt auf den Sub-Welt-Pfad zurück;
    // (2) Signatur async prüfen (valid · invalid · unsigned bestimmt den Ton der Karte);
    // (3) _portalAddressConfirm (Browser: confirm; headless: skipConfirm) — "invalid" nie Auto-Join;
    // (4) `_weltBeitritt` mit der gesiebten Adresse.
    async _enterPortalToAddress(entry, rawAddress) {
        const addr = this._admitForeignWorldAddress(rawAddress);
        if (!addr) {
            this.log("Portal-Adresse strukturell ungültig — fällt auf Sub-Welt-Pfad zurück", "WARN");
            // Fallback: heutiger enterPortal-Pfad (ohne worldAddress-Pfad zu
            // re-entrieren). Der Aufrufer hat dieses Portal schon als gültig
            // erkannt, wir nehmen einfach den Sub-Welt-Pfad ohne Adresse.
            const bp = this.state.blueprints && this.state.blueprints[entry.type];
            const portalMeta = bp && bp.portalMeta ? { ...bp.portalMeta, worldAddress: null } : null;
            this._buildPortalOverlay(portalMeta, { computeRole: "host" });
            this.log(`Portal betreten: „${entry.type}"`, "INFO");
            return { ok: true, fallback: true };
        }
        // Status der Signatur — beeinflusst die Karte, NICHT das Sieb (eine
        // unsignierte Adresse darf gejoint werden, sie ist nur "anonym").
        let status = "unsigned";
        if (addr.sig && addr.authorPubKey) {
            status = await this.verifyWorldAddress(addr);
        }
        // Karte zeigen — im Headless ein synchroner skipConfirm-Pfad.
        const confirmed = await this._portalAddressConfirm(addr, status, entry);
        if (!confirmed) {
            this.log(`Portal „${addr.label}" — Reise abgebrochen.`, "INFO");
            return { ok: false, reason: "declined", status };
        }
        // Bei "invalid" KEIN Auto-Join (Antikörper-Wand) — nur über eine
        // bewusste Override-Geste (die wir hier NICHT exponieren; der Spieler
        // müsste das Portal anders nutzen). "unsigned" UND "valid" gehen.
        if (status === "invalid") {
            this.log(`Portal „${addr.label}" trägt eine UNGÜLTIGE Signatur — Reise verweigert.`, "WARN");
            return { ok: false, reason: "invalid_signature", status };
        }
        // Der Beitritt (W11.5): broker + roomId → world-snapshot.
        this.log(`Reise zur Welt „${addr.label}" (${status}) — ${addr.broker} → ${addr.roomId}`, "INFO");
        // Der Beitritt geht durch DIE TÜR (`_importGuestWorld` → `_weltBetreten`): die alte Welt hält ihr Zeugnis fest und
        // sichert sich, die fremde wird unsere lokale Welt (role:"guest", kein Portal-Overlay), Sperre und Wechsel. Bis 10.10.
        // lud das Adress-Portal nie neu: der nächste saveState setzte den Aktiv-Zeiger auf die alte Welt zurück, und der
        // Beitritt verschwand still (Gegenprüfung Runde 3).
        return this._weltBeitritt(addr, {
            slugHint: addr.label,
            zeugnisA: {
                key: `portalAddress:${addr.worldId}`,
                type: "portal",
                schluessel: "journal.tor-welt-erstmals",
                werte: { welt: addr.label },
            },
        });
    }

    // Φ1 — die Bestätigungs-Karte über die eigene Oberfläche (`_frage`, spielgang.K5; R2-konform: außerhalb jedes
    // iframes, Klartext, frisch). Ohne Dokument → still bestätigt. status ∈ {"valid", "invalid", "unsigned"}.
    async _portalAddressConfirm(addr, status, _entry) {
        if (typeof document === "undefined") return true;
        const author = addr.authorPubKey
            ? `${addr.authorPubKey.slice(0, 8)}…${addr.authorPubKey.slice(-4)}`
            : this._t("portal.reise.anonym");
        const karte = {
            welt: String(addr.label),
            broker: String(addr.broker),
            raum: String(addr.roomId),
            autor: author,
            status:
                status === "valid"
                    ? this._t("portal.reise.gueltig")
                    : status === "invalid"
                      ? this._t("portal.reise.ungueltig")
                      : this._t("portal.reise.unsigniert"),
        };
        if (status === "invalid") {
            await this._frage(this._t("portal.reise.karte-verweigert", karte), { art: "hinweis" });
            return false;
        }
        return (await this._frage(this._t("portal.reise.karte", karte))) === true;
    }

    // W12 Phase 1 — ein Portal verlassen. Räumt das Overlay; der Game-Loop
    // sieht _portalOverlay = null und nimmt die Heimat-Welt wieder auf.
    exitPortal() {
        if (!this._portalOverlay) return { ok: false, reason: "not_in_portal" };
        const po = this._portalOverlay;
        const entryId = po && po.entryId != null ? po.entryId : null;
        const world = po && po.world ? po.world : null;
        const now = this.state.spielZeit; // das Glühen der Heimkehr auf der Welt-Uhr (`_tickPortalMembranes`)
        this._disposePortalOverlay();
        // Tasten-Zustand verwerfen: ein keyup kann im iframe gelandet sein,
        // sonst liefe der Avatar nach der Heimkehr von selbst weiter (die Tasten-Wand).
        this._alleTastenLos();
        // V18.491.75 — Heimkehr-Linger (Portal-Kontinuum): Membran/Nebel/Licht
        // am Ausgangstor bleiben ~2.2 s warm (Lab-openM-Analog), statt hartem
        // Insel-Schnitt iframe→kalt. Währenddessen unarmed (kein Sofort-Reenter).
        this._portalHeimkehr = { start: now, until: now + 2.2, entryId, world };
        if (this._portalMembranes && entryId != null) {
            const rec = this._portalMembranes.get(entryId);
            if (rec) {
                rec.armed = false;
                rec.lastLz = null;
            }
        }
        // Steuer-Kontinuum: Pointer-Lock zurück auf Host-Canvas (enter löste ihn).
        // requestPointerLock liefert ein PROMISE — seine Ablehnung (schon gelockt,
        // keine Geste) fängt try/catch nicht; ungefangen wäre sie ein Seiten-Fehler.
        try {
            const canvas = this.state && this.state.renderer && this.state.renderer.domElement;
            const gelockt = typeof document !== "undefined" && document.pointerLockElement === canvas;
            if (canvas && !gelockt && typeof canvas.requestPointerLock === "function") {
                const p = canvas.requestPointerLock();
                if (p && typeof p.catch === "function") p.catch(() => {});
            }
        } catch (_e) {
            /* Gesture/Policy — Heimkehr bleibt auch ohne Lock gültig */
        }
        this.log("Portal verlassen — zurück in der Heimat-Welt", "INFO");
        // W12 Phase 3 — die Heimkehr ist der Speicher-Punkt: die im Portal
        // gesammelten Erinnerungen (Erst-Besuch + Welt-Ereignisse) werden
        // mit dem regulären State-Snapshot dauerhaft.
        this.saveState();
        return { ok: true };
    }

    // DSL-Brücke: im Portal läuft ein Chat-DSL-Programm in der Sub-Welt statt auf der eingefrorenen
    // Heimat. portalMeta.dsl ist das Wörterbuch: kein Manifest → stumm; Op nicht im Subset → unbekannt;
    // Op im Subset → an den Welt-Adapter.
    _portalRouteDsl(program, describe, append) {
        const po = this._portalOverlay;
        // jede Antwort ist eine Zeile der Tafel (die Sprache des Spielers); das Log liest die Quell-Sprache
        const say =
            typeof append === "function"
                ? append
                : (z) => this.log(Array.isArray(z) ? AnazhRealm._tIn("de", z[0], z[1]) : String(z), "INFO");
        if (!po) return { forwarded: false, reason: "not_in_portal" };
        const label = po.label || ["portal.dsl.diese-welt"];
        if (!Array.isArray(po.dsl) || !po.dsl.length) {
            say(["portal.dsl.ausgestellt", { label }]);
            return { forwarded: false, reason: "exhibited" };
        }
        const ops = this._portalProgramOps(program);
        const unknown = ops.find((op) => !po.dsl.includes(op));
        if (!ops.length || unknown) {
            say(["portal.dsl.unbekannt", { label, op: unknown || ["portal.dsl.dieser-befehl"] }]);
            return { forwarded: false, reason: "unknown_op", op: unknown || null };
        }
        if (!this._portalForwardDsl(program)) {
            say(["portal.dsl.kein-empfang", { label }]);
            return { forwarded: false, reason: "no_frame" };
        }
        say(["portal.dsl.gesendet", { tat: describe || ["portal.dsl.an-die-welt"] }]);
        return { forwarded: true, reason: "sent" };
    }

    // Alle wirksamen Op-Namen eines DSL-Programms einsammeln; chain ist ein
    // struktureller Rahmen, nicht selbst ein Wort.
    _portalProgramOps(program) {
        const ops = [];
        const walk = (node) => {
            if (!Array.isArray(node) || typeof node[0] !== "string") return;
            if (node[0] === "chain") {
                for (let i = 1; i < node.length; i++) walk(node[i]);
            } else {
                ops.push(node[0]);
            }
        };
        walk(program);
        return ops;
    }

    // Ein DSL-Programm per postMessage an die Sub-Welt reichen (same-origin).
    _portalForwardDsl(program) {
        const po = this._portalOverlay;
        if (!po || !po.iframe || !po.iframe.contentWindow) return false;
        // V8.70 — "*" für eine null-origin (sandboxed) Welt (siehe _portalSendEnter).
        po.iframe.contentWindow.postMessage(
            { type: "dsl", program },
            po.trust === "sandboxed" ? "*" : window.location.origin
        );
        return true;
    }

    // Welt-eigenes Wort parsen: ist das erste Token ein Manifest-Op, das der DSL-Kern nicht kennt, wird
    // der Rest Argument (Zahl als Zahl, sonst String) — die DSL wächst am Rand, der Kern bleibt schlank.
    _portalParseWorldCommand(command) {
        const po = this._portalOverlay;
        if (!po || !Array.isArray(po.dsl)) return null;
        const tokens = String(command || "")
            .trim()
            .split(/\s+/);
        const op = (tokens[0] || "").toLowerCase();
        if (!op || !po.dsl.includes(op)) return null;
        const args = tokens.slice(1).map((t) => {
            const n = Number(t);
            return t !== "" && Number.isFinite(n) ? n : t;
        });
        return [op, ...args];
    }

    // Der EINE Kanal-Bucket pro Overlay: deckelt die Gesamtrate aller Sub→Heim-Nachrichten vor dem
    // Typ-Dispatch (Backstop über den per-Typ-Deckeln, fasst auch ready/exit/manifest). false = über
    // dem Deckel → VERWORFEN, nie gepuffert (Puffern verschiebt die Flut nur). Fenster-Zähler lazy.
    _portalChannelAdmit(po, now) {
        if (!po) return false;
        if (typeof po.chWindowStart !== "number") {
            po.chWindowStart = 0;
            po.chWindowCount = 0;
        }
        const t = typeof now === "number" ? now : performance.now();
        if (t - po.chWindowStart >= AnazhRealm.PORTAL_CHANNEL_RATE_WINDOW_MS) {
            po.chWindowStart = t;
            po.chWindowCount = 0;
        }
        if (po.chWindowCount >= AnazhRealm.PORTAL_CHANNEL_RATE_MAX) return false;
        po.chWindowCount++;
        return true;
    }

    // so nur gedeckelten Text ins Journal legen — kein Code, keine Mutation
    // des Heimat-States. Der Text wird auf 160 Zeichen gekappt, damit eine
    // fremde Welt keine Journal-Zeile sprengt.
    _portalReceiveEvent(msg) {
        if (!this._portalOverlay) return false;
        const text = String((msg && msg.text) || "").trim();
        if (!text) return false;
        const po = this._portalOverlay;
        // Rate-Limit je Sekunde (Spiegel von _portalNetReceive): eine ungeprüfte vendorte Welt könnte sonst
        // pro Frame ein Ereignis posten und das 200-Eintrag-Journal verdrängen. Zähler lazy.
        if (typeof po.eventWindowStart !== "number") {
            po.eventWindowStart = 0;
            po.eventWindowCount = 0;
        }
        const now = performance.now();
        if (now - po.eventWindowStart >= AnazhRealm.PORTAL_EVENT_RATE_WINDOW_MS) {
            po.eventWindowStart = now;
            po.eventWindowCount = 0;
        }
        if (po.eventWindowCount >= AnazhRealm.PORTAL_EVENT_RATE_MAX) return false;
        po.eventWindowCount++;
        this.journalAppend("portal", AnazhRealm._datum(text.slice(0, 160)), {
            world: po.label || po.world || null,
        });
        return true;
    }

    // Native Manifest-Stufe: meldet die Sub-Welt im ready-Handshake ihr DSL-Manifest (dsl + label),
    // gewinnt es („nativ") vor portalMeta („übersetzt"). Das dsl läuft durch denselben Sanitizer —
    // eine Sub-Welt kann kein garbage-Op einschmuggeln.
    _portalReceiveManifest(msg) {
        const po = this._portalOverlay;
        if (!po || !msg) return false;
        const dsl = this._sanitizeDslSubset(msg.dsl);
        if (!dsl) return false;
        po.dsl = dsl;
        po.manifestStage = "nativ";
        if (typeof msg.label === "string" && msg.label.trim()) {
            po.label = msg.label.trim().slice(0, 60);
        }
        // W18-A — der Hinweis kommt aus dem EINEN Schreiber (V9.82).
        this._portalRefreshHint(po);
        return true;
    }

    // Transport-Shim-Rückkanal: eine Multiplayer-Welt schickt ihren WebSocket-Verkehr als
    // `__anazhNet`-Envelope. ws-open/ws-close verfolgen die Kanäle; ws-send wandert übers Mesh (das Mesh
    // IST der Server). Größen-Deckel + Rate-Limit gegen Flut; Sub-Raum-Schlüssel = Welt-Pfad.
    // `data` wird nie ausgeführt — Daten, kein Code.
    _portalNetReceive(msg) {
        const po = this._portalOverlay;
        if (!po || !po.multiplayer || !msg || msg.__anazhNet !== true) return false;
        const channel = msg.channel;
        if (!Number.isInteger(channel)) return false;
        // B1 — die offenen WebSocket-Kanäle des eigenen iframes verfolgen.
        // Ein zugestellter Sub-Welt-Verkehr (B-Relay subworld-net ODER
        // B-JS-Compute subworld-cli) wird in jeden gereicht.
        if (msg.kind === "ws-open") {
            po.netChannels.add(channel);
            // W17 B-JS-Compute — der Host ist sein eigener Client: die erste
            // eigene Verbindung im Server-Kontext registrieren.
            if (po.serverMode === "js-compute" && po.computeRole === "host") {
                this._portalSrvEnsureConn(this._portalSelfConnId());
            }
            return true;
        }
        if (msg.kind === "ws-close") {
            po.netChannels.delete(channel);
            return true;
        }
        if (msg.kind !== "ws-send") return false;
        // B3 — Größen-Deckel: nur String-Daten (eine Relay-.io-Welt sendet
        // JSON-Text; Binär ist eine bewusst spätere Schicht), gedeckelt.
        const data = msg.data;
        if (typeof data !== "string" || data.length > AnazhRealm.SUBWORLD_NET_MAX_BYTES) return false;
        // B3 — Rate-Limit: ein Fenster-Zähler deckelt die Nachrichten je
        // Sekunde. Eine flutende Sub-Welt überlastet so nicht das Mesh.
        const now = performance.now();
        if (now - po.netWindowStart >= AnazhRealm.SUBWORLD_NET_RATE_WINDOW_MS) {
            po.netWindowStart = now;
            po.netWindowCount = 0;
        }
        if (po.netWindowCount >= AnazhRealm.SUBWORLD_NET_RATE_MAX) return false;
        po.netWindowCount++;
        // js-compute routet host-zentriert: der Client-Verkehr geht an den EINEN Compute-Host, die Antwort
        // kommt gezielt zurück. Eine Relay-Welt broadcastet übers Mesh.
        if (po.serverMode === "js-compute") {
            if (po.computeRole === "host") {
                // Der Host ist sein eigener Client — direkt in den lokalen
                // Server-Kontext (conn = die eigene peerId).
                const myId = this._portalSelfConnId();
                this._portalSrvEnsureConn(myId);
                this._portalSrvSend({ __anazhNet: true, kind: "srv-recv", conn: myId, data });
            } else {
                // Gast: Verkehr NUR an den Compute-Host (andere Gäste sehen ihn nicht). subworld-srv ist
                // kanal-exklusiv — der Host stempelt die peerId (= Verbindungs-id, unfälschbar).
                this._p2pSendChannelTo(po.hostPeerId, {
                    type: "subworld-srv",
                    kind: "send",
                    worldId: po.world,
                    data,
                });
            }
            return true;
        }
        // Relay: ws-send wird subworld-net-Broadcast (das Mesh IST der Server). p2pSend erreicht nur die
        // anderen Peers — der Sender bekommt seinen Verkehr nicht zurück, wie bei einem Relay-Server.
        this.p2pSend({ type: "subworld-net", worldId: po.world, data });
        return true;
    }

    // subworld-net eines Peers ins eigene Sub-Welt-iframe zustellen — nur im SELBEN Multiplayer-Portal
    // (worldId-Pfad-Match), sonst sähe ein Mitspieler außerhalb fremden Verkehr. Zugestellt wird in
    // JEDEN offenen Kanal (Sender-Kanal ist iframe-lokal, bedeutungslos); `data` nie ausgeführt.
    _portalNetDeliver(msg) {
        const po = this._portalOverlay;
        if (!po || !po.multiplayer || !msg) return false;
        // B2 — nur Verkehr für GENAU diese Sub-Welt zustellen.
        if (msg.worldId !== po.world) return false;
        // B3 — Größen-Deckel auch auf dem Empfangs-Pfad.
        const data = msg.data;
        if (typeof data !== "string" || data.length > AnazhRealm.SUBWORLD_NET_MAX_BYTES) return false;
        return this._portalDeliverToClient(data);
    }

    // `data` als `ws-recv` in jeden offenen Kanal des eigenen Client-iframes posten; nie ausgeführt.
    // Geteilte Zustell-Naht: _portalNetDeliver, _portalCliReceive, _portalSrvReceive (lokal) enden hier.
    _portalDeliverToClient(data) {
        const po = this._portalOverlay;
        if (!po || !po.iframe || !po.iframe.contentWindow || po.netChannels.size === 0) return false;
        // V8.70 — "*" für die null-origin (sandboxed) Multiplayer-Welt.
        const target = po.trust === "sandboxed" ? "*" : window.location.origin;
        for (const channel of po.netChannels) {
            po.iframe.contentWindow.postMessage({ __anazhNet: true, kind: "ws-recv", channel, data }, target);
        }
        return true;
    }

    // Pose des LOKALEN Spielers aus der Sub-Welt — nur Ko-Präsenz-Welten; DATEN (vier endliche Zahlen).
    // Eigene Rate-Wand (~10 Hz + Reserve) unter dem Gesamt-Bucket, damit eine flutende Welt den Kanal
    // nicht als Mesh-Verstärker nutzt. Broadcast als subworld-pose, Sub-Raum-Schlüssel = Welt-Pfad.
    _portalReceiveLocalPose(msg) {
        const po = this._portalOverlay;
        if (!po || !po.coPresence) return false;
        const pose = this._sanitizePose(msg && msg.pose);
        if (!pose) return false;
        const now = performance.now();
        if (now - po.poseWindowStart >= AnazhRealm.SUBWORLD_POSE_RATE_WINDOW_MS) {
            po.poseWindowStart = now;
            po.poseWindowCount = 0;
        }
        if (po.poseWindowCount >= AnazhRealm.SUBWORLD_POSE_RATE_MAX) return false;
        po.poseWindowCount++;
        po.localPose = pose;
        const p2p = this.state.p2p;
        if (p2p && p2p.enabled && p2p.connected) {
            this.p2pSend({ type: "subworld-pose", worldId: po.world, pose });
        }
        return true;
    }

    // W18-B — eine Pose säubern: vier endliche, geklemmte Zahlen oder null.
    // Eine fremde Welt (oder ein fremder Peer) kann keine NaN/Infinity-Posen
    // oder Objekt-Schmuggel in die Zustell-Kette legen.
    _sanitizePose(p) {
        if (!p || typeof p !== "object") return null;
        const x = this._fremdeZahl(p.x);
        const y = this._fremdeZahl(p.y);
        const z = this._fremdeZahl(p.z);
        const yaw = this._fremdeZahl(p.yaw);
        if (![x, y, z, yaw].every(Number.isFinite)) return null;
        const c = (v) => Math.max(-1e6, Math.min(1e6, v));
        return { x: c(x), y: c(y), z: c(z), yaw: Math.max(-Math.PI * 2, Math.min(Math.PI * 2, yaw)) };
    }

    // Pose eines Mesh-Gefährten zustellen — nur im SELBEN Ko-Präsenz-Portal (worldId-Pfad-Match).
    // Erste Pose → peer-join (Name + Seele aus dem Mesh-Roster, keine zweite Identitäts-Quelle), dann
    // peer-state; der Sweep (poseTimer) räumt verstummte Peers als peer-leave (auch bei Mesh-Abriss).
    _portalPoseDeliver(peerId, msg) {
        const po = this._portalOverlay;
        if (!po || !po.coPresence || !msg) return false;
        if (msg.worldId !== po.world) return false;
        const pose = this._sanitizePose(msg.pose);
        if (!pose) return false;
        if (!po.iframe || !po.iframe.contentWindow) return false;
        const target = po.trust === "sandboxed" ? "*" : window.location.origin;
        let entry = po.peers.get(peerId);
        if (!entry) {
            const known = this.state.p2p && this.state.p2p.peers ? this.state.p2p.peers.get(peerId) : null;
            entry = { lastAt: performance.now() };
            po.peers.set(peerId, entry);
            po.iframe.contentWindow.postMessage(
                {
                    type: "peer-join",
                    peerId,
                    name: (known && known.avatarName) || String(peerId).slice(0, 8),
                    soul: (known && known.soulName) || "human",
                },
                target
            );
            this._portalEnsurePoseSweep();
        }
        entry.lastAt = performance.now();
        po.iframe.contentWindow.postMessage({ type: "peer-state", peerId, pose }, target);
        return true;
    }

    // Input-Brücke aktivieren: die Welt wählte aus dem EINGEFRORENEN Aktions-Vokabular; Tasten gehen
    // fortan als {type:"input", action, down}. Listener am PARENT-Fenster — liegt der Fokus im iframe,
    // wirken die welt-eigenen Tasten (dieselbe Absicht, kein Konflikt).
    _portalEnableInputBridge(actions) {
        const po = this._portalOverlay;
        if (!po || !Array.isArray(actions)) return false;
        const clean = [];
        for (const a of actions) {
            if (typeof a === "string" && AnazhRealm.PORTAL_INPUT_ACTIONS.includes(a) && !clean.includes(a)) {
                clean.push(a);
            }
        }
        if (!clean.length) return false;
        po.inputActions = clean;
        if (!po.onInputKey && typeof window !== "undefined") {
            po.onInputKey = (e) => this._portalForwardInput(e);
            window.addEventListener("keydown", po.onInputKey);
            window.addEventListener("keyup", po.onInputKey);
        }
        this._portalRefreshHint(po);
        return true;
    }

    // Heimat-Taste als semantische Aktion reichen — nur deklarierte Aktionen. Tipp-Felder (Konsole/
    // Omnibox) bleiben unberührt; Auto-Repeat fällt (down/up sind die Wahrheit).
    _portalForwardInput(e) {
        const po = this._portalOverlay;
        if (!po || !po.inputActions || !po.iframe || !po.iframe.contentWindow) return false;
        if (e.repeat) return false;
        const t = e.target;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return false;
        const action = AnazhRealm.PORTAL_INPUT_KEYMAP[e.code];
        if (!action || !po.inputActions.includes(action)) return false;
        const target = po.trust === "sandboxed" ? "*" : window.location.origin;
        po.iframe.contentWindow.postMessage({ type: "input", action, down: e.type === "keydown" }, target);
        return true;
    }

    // ===== DARIN LEBEN =====
    // Die Fremd-Welt wird zeitweise die BASIS: Wohnen ist ein globaler Zeiger (anazh.portalDwelling,
    // wie der Vibe-Pass NIE im Welt-Snapshot); der Boot kehrt durchs Tor zurück (Heimat eingefroren
    // darunter); Gefährten sehen „wohnt in …" übers soul-Kanal; der Welt-Zustand lebt im Persistenz-Slot.

    // Der Wohn-Zeiger: global + gesäubert (id-förmig) oder null.
    _loadPortalDwelling() {
        try {
            const raw = typeof localStorage !== "undefined" ? localStorage.getItem("anazh.portalDwelling") : null;
            if (!raw) return null;
            const p = JSON.parse(raw);
            if (!p || typeof p !== "object") return null;
            const worldId = String(p.worldId || "")
                .trim()
                .toLowerCase();
            if (!/^[a-z0-9_-]{1,40}$/.test(worldId)) return null;
            return {
                worldId,
                label: typeof p.label === "string" ? p.label.slice(0, 60) : worldId,
                at: Number(p.at) || 0,
            };
        } catch {
            return null;
        }
    }

    _savePortalDwelling(d) {
        try {
            if (typeof localStorage === "undefined") return;
            if (d) localStorage.setItem("anazh.portalDwelling", JSON.stringify(d));
            else localStorage.removeItem("anazh.portalDwelling");
        } catch {
            /* Quota/Privacy — das Wohnen bleibt dann eine Episode */
        }
    }

    // „Wohne hier" — das aktuelle Portal wird Zuhause. Nur eine library-
    // bekannte Welt (der Boot muss sie via obtainPortalForWorld wiederfinden);
    // die Gefährten erfahren es sofort (soul-Kanal trägt das Wohnen).
    dwellInPortal() {
        const po = this._portalOverlay;
        if (!po) return { ok: false, reason: "not_in_portal" };
        const worldId = this._resolvePortalWorldId(po);
        if (!worldId) return { ok: false, reason: "world_unknown" };
        const label = po.label || worldId;
        this._savePortalDwelling({ worldId, label, at: Date.now() });
        this._portalRefreshHint(po);
        this._p2pBroadcastSoul();
        this.journalAppendOnce(`portalDwell:${worldId}`, "portal", ["journal.wohnt", { welt: label }]);
        this.log(
            `Du wohnst jetzt in „${label}" — der nächste Aufbruch bringt dich HIERHER zurück („ziehe heim" beendet das Wohnen).`,
            "INFO"
        );
        return { ok: true, worldId };
    }

    // „Ziehe heim" — das Wohnen endet, die Heimat-Welt ist wieder die Basis.
    endDwelling() {
        const d = this._loadPortalDwelling();
        this._savePortalDwelling(null);
        if (this._portalOverlay) this._portalRefreshHint(this._portalOverlay);
        this._p2pBroadcastSoul();
        if (d) this.log(`Du bist heimgezogen — „${d.label}" bleibt ein Ort, kein Zuhause mehr.`, "INFO");
        return { ok: true, was: d ? d.worldId : null };
    }

    // Boot kehrt durchs Tor zurück: wohnt der Spieler in einer Welt, öffnet der Start das Portal dorthin
    // (Heimat eingefroren darunter, Esc = Heimweg, das Wohnen bleibt). Eine verschwundene Welt beendet
    // das Wohnen.
    _portalDwellingBootReturn() {
        if (typeof document === "undefined" || this._portalOverlay) return false;
        const d = this._loadPortalDwelling();
        if (!d) return false;
        const obtained = this.obtainPortalForWorld(d.worldId);
        if (!obtained.ok) {
            this.log(
                `Dein Zuhause „${d.label}" ist nicht mehr auffindbar (${obtained.reason}) — du wachst daheim auf.`,
                "WARN"
            );
            this._savePortalDwelling(null);
            return false;
        }
        const bp = this.state.blueprints[obtained.blueprint];
        this._buildPortalOverlay(bp.portalMeta, { computeRole: "host" });
        this._p2pBroadcastPortalInvite();
        this.log(
            `Du wachst auf, wo du wohnst: „${d.label}" (Esc — kurz heim · „ziehe heim" beendet das Wohnen).`,
            "INFO"
        );
        return true;
    }

    // Persistenz-Slot: die Welt exponiert {type:"state", data} (String, gedeckelt), die Heimat hält ihn
    // global (anazh.portalState) und reicht ihn beim Betreten als `restoreState` zurück. Nur
    // library-bekannte Welten (stabile id); Daten, nie Code.
    _loadPortalStates() {
        try {
            const raw = typeof localStorage !== "undefined" ? localStorage.getItem("anazh.portalState") : null;
            const p = raw ? JSON.parse(raw) : null;
            return p && typeof p === "object" && !Array.isArray(p) ? p : {};
        } catch {
            return {};
        }
    }

    _portalReceiveState(msg) {
        const po = this._portalOverlay;
        if (!po || !msg) return false;
        const data = msg.data;
        if (typeof data !== "string" || data.length > AnazhRealm.PORTAL_STATE_MAX_BYTES) return false;
        const worldId = this._resolvePortalWorldId(po);
        if (!worldId) return false;
        const states = this._loadPortalStates();
        states[worldId] = { data, at: Date.now() };
        // Welt-Anzahl-Deckel: die älteste fällt (bounded, kein Quota-Fresser).
        const ids = Object.keys(states);
        if (ids.length > AnazhRealm.PORTAL_STATE_MAX_WORLDS) {
            ids.sort((a, b) => (states[a].at || 0) - (states[b].at || 0));
            for (let i = 0; i < ids.length - AnazhRealm.PORTAL_STATE_MAX_WORLDS; i++) delete states[ids[i]];
        }
        try {
            localStorage.setItem("anazh.portalState", JSON.stringify(states));
        } catch {
            return false;
        }
        return true;
    }

    // ===== CAPABILITY-INVERSION =====
    // Eine Welt REICHT eine Fähigkeit (DSL-Daten aus dem bestehenden Vokabular, nie Code); der Mensch
    // GEWÄHRT sie (grant_capability). Quarantäne (läuft nie von allein) → Gewähr (Host-Geste, frisch) →
    // Lauf (dslRun-Sandbox, Budget, Rückruf wirkt auch nach der Gewähr). Wände: _isRuleEffectAllowed
    // (nur reaktive Ops, kein Worldgen/Identität) + Broadcast-Wand (nichts Spieler-Privates).

    _portalReceiveCapability(msg) {
        const po = this._portalOverlay;
        if (!po || !msg) return false;
        const name = typeof msg.name === "string" ? msg.name.trim().toLowerCase().slice(0, 32) : "";
        if (!/^[a-z0-9_-]{1,32}$/.test(name)) return false;
        const dsl = msg.dsl;
        if (!this._isRuleEffectAllowed(dsl)) return false;
        if (this._dslContainsAnyOp(dsl, AnazhRealm.NON_BROADCASTABLE_OPS)) return false;
        // R2 — die SOUVERÄNE Disjunktheit explizit AM TOR (ein wallet_transfer
        // wäre auch im Lauf unbekannt/geblockt — aber die Wand steht sichtbar
        // VOR der Queue, nicht erst in der Sandbox).
        if (this._dslContainsAnyOp(dsl, new Set(AnazhRealm.SOVEREIGN_ACTIONS))) return false;
        const desc = typeof msg.desc === "string" ? msg.desc.trim().slice(0, 120) : "";
        if (!this.state.capabilityProposals) this.state.capabilityProposals = new Map();
        const q = this.state.capabilityProposals;
        if (!q.has(name) && q.size >= AnazhRealm.CAPABILITY_PROPOSAL_MAX) return false;
        // R4 — die HERKUNFT reist mit: die Welt + (wenn signiert) ihr Autor.
        const worldId = this._resolvePortalWorldId(po);
        const reg = worldId ? this._worldEntry(worldId) : null;
        q.set(name, {
            name,
            desc,
            dsl: JSON.parse(JSON.stringify(dsl)),
            fromLabel: (po.label || po.world || "?").slice(0, 60),
            fromWorldId: worldId || "",
            authorPubKey:
                reg && typeof reg.authorPubKey === "string" && /^[0-9a-f]{64}$/i.test(reg.authorPubKey)
                    ? reg.authorPubKey.toLowerCase()
                    : "",
            at: Date.now(),
        });
        this.log(
            `Die Welt „${(po.label || "?").slice(0, 40)}" reicht eine Fähigkeit: „${name}"${desc ? ` — ${desc}` : ""}. „gewähre ${name}" nimmt sie an (souveräne Geste).`,
            "INFO"
        );
        return true;
    }

    // ═══ DER EINE ÜBERGABE-KANAL (pipeline.K1) ═══
    // {type:"uebergabe", kind, preset, seed, ov} — das Werk eines Studios, gesendet von der Hülle (`werk`). DIESER Prüfer klemmt
    // es fail-closed am GELADENEN Kern (index.html lädt jeden): die Art trägt Regler-Zeilen (PARAMS_BY_KIND) · das Rezept ist
    // eines dieser Art · jede Zahl auf ihre Zeile geklemmt · eine Wahl nur, wo das Rezept sie trägt (fx.gestalt) und die Tafel
    // des Kerns sie kennt · ein Charakter nur als Zeile seiner Tafel · der Same ganzzahlig (`__gestalt`, Leser `_foundryGestaltFor`) · Taille-Cap · must-ignore. Ohne Art
    // (Restore) gilt die Art des Rezepts. Rückgabe die Prägung oder null; auch Restore und Mitspieler laufen hier durch.
    _studioWerkPruefen(kind, preset, ov, seed) {
        try {
            if (JSON.stringify({ kind, preset, ov, seed }).length > AnazhRealm.TAILLE_UNKNOWN_FIELD_MAX) return null;
        } catch (_e) {
            return null;
        }
        if (typeof preset !== "string" || (kind != null && typeof kind !== "string")) return null;
        const W = typeof window !== "undefined" ? window : globalThis;
        let kern = null;
        let rec = null;
        let zeilen = null;
        for (const ns of Object.values(AnazhRealm.GESETZ_KERNE)) {
            const k = W[ns];
            const buch = k && (k.PHYTO_PRESETS || k.PRESETS);
            const r = buch && Object.prototype.hasOwnProperty.call(buch, preset) ? buch[preset] : null;
            // die Pflanzen-Tafeln trägt foundry-core top-level (var), nicht im Terrain-Namensraum — gelesen ohne Kern-Edit
            // (der Platten-Stempel hasht die Kern-Quelle)
            const tafeln = k && (k.PHYTO_PRESETS ? W.PARAMS_BY_KIND : k.PARAMS_BY_KIND);
            if (r && (kind == null || r.kind === kind) && tafeln && Array.isArray(tafeln[r.kind])) {
                kern = k;
                rec = r;
                zeilen = tafeln[r.kind];
                break;
            }
        }
        if (!kern) return null; // Art ohne Regler-Zeilen, fremdes Rezept oder kalter Kern
        const roh = ov && typeof ov === "object" && !Array.isArray(ov) ? ov : {};
        const out = this._reglerKlemme(zeilen, roh).werte; // die EINE Klemme des Vertrags; was keine Zeile trägt, fällt hier (must-ignore)
        // Die Wahlen des Rezepts (der Körper: Haut, Haar, Kleid) gegen die Tafeln des Kerns; ein erfundener Haar-Stil fiele in
        // haarStreu still auf "mittel" — er kommt gar nicht erst hinein.
        const tafel = (t, v) => !!(t && Object.prototype.hasOwnProperty.call(t, v));
        const gilt = (k, v) => {
            if (!/^[a-z0-9_-]{1,32}$/.test(v)) return false;
            if (k === "skinTone") return tafel(kern.SKIN_TONES, v);
            if (k === "hairColor") return tafel(kern.HAIR_COLORS, v);
            if (/Color$/.test(k)) return tafel(kern.CLOTH_COLORS, v);
            if (k !== "hairStyle") return true;
            if (typeof kern.haarStreu !== "function") return false;
            try {
                const streu = (st) => JSON.stringify(kern.haarStreu({ hairStyle: st, hairLen: 1, hairVol: 1 }));
                return v === "mittel" || streu(v) !== streu("mittel");
            } catch (_e) {
                return false;
            }
        };
        const wahlen = rec.fx && rec.fx.gestalt && typeof rec.fx.gestalt === "object" ? rec.fx.gestalt : {};
        for (const k of Object.keys(wahlen)) if (typeof roh[k] === "string" && gilt(k, roh[k])) out[k] = roh[k];
        // Der Charakter der Art (KIND_CHARAKTER: die Tradition der Klinge, die Kultur des Wagens) reist, wenn das Werk eine Zeile
        // seiner Tafel trägt — dieselbe Prägung, die das präge-Verb der Welt schreibt.
        const achse = AnazhRealm.KIND_CHARAKTER[rec.kind];
        const tab = achse && W[achse.ns] ? W[achse.ns][achse.tabelle] : null;
        for (const name of tab ? Object.keys(tab) : []) {
            const zeile = achse.ov(name, tab);
            const ks = Object.keys(zeile);
            if (ks.length && ks.every((k) => JSON.stringify(roh[k]) === JSON.stringify(zeile[k]))) {
                Object.assign(out, zeile);
                break;
            }
        }
        if (Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff) out.__gestalt = seed;
        return out;
    }
    // Der Empfang schreibt das geprüfte Werk in den EINEN Prägungs-Speicher ws.studioOv[Rezept]. Die lebenden Leser folgen
    // sofort: der Avatar gießt neu (er liest die Prägung des Mensch-Rezepts, `_koerperStudioDials`), der Klang der Welt spielt das
    // Genre (`_klangStudioPreset`); jede andere Art trägt das nächste gesetzte Werk (`_studioStampFor`) bzw. der nächste Spawn
    // ihrer Gattung (`_tetrapodaStudioDials`). gate:studio-uebergabe
    _studioUebergabeEmpfang(msg) {
        if (!msg || typeof msg !== "object" || Array.isArray(msg) || typeof msg.kind !== "string") return false;
        const praegung = this._studioWerkPruefen(msg.kind, msg.preset, msg.ov, msg.seed);
        if (!praegung) return false;
        this._praegungSetzen(msg.kind, msg.preset, praegung);
        this.log(`Studio-Übergabe: das Werk „${msg.preset}" (${msg.kind}) steht in der Prägung der Welt.`, "INFO");
        return true;
    }

    // DER EINE SCHREIBER DER PRÄGUNG eines Rezepts (ws.studioOv[Rezept]) samt seinen lebenden Lesern: der Avatar gießt neu (die
    // Prägung des Mensch-Rezepts), der Klang der Welt spielt das Genre. Rufer: die Übergabe eines Studios (`_studioUebergabeEmpfang`,
    // must-ignore geprüft) und das Werk einer Prägungs-Art aus einem Programm (`_dslSpawnStudioItems`, fail-closed geklemmt, KI K2).
    _praegungSetzen(kind, preset, praegung) {
        this._ensureWorkshopState().studioOv[preset] = praegung;
        if (preset === AnazhRealm.KOERPER_HOST_RECIPE) {
            try {
                this.applyPlayerSoul((this.state.player && this.state.player.soul) || "human");
            } catch (_e) {
                this._stoffBruch("der Avatar (Prägung)", _e);
            }
            // die Sicht folgt dem State sofort: der mensch-Eintrag des Ich-Selects trägt „✦ Studio-Gestalt"
            if (typeof this._refreshSoulSelect === "function") this._refreshSoulSelect();
        } else if (kind === "klang") this.state.klangPreset = preset;
    }

    // Die GEWÄHR — nur durch die R2-Host-Geste (außerhalb jedes iframes,
    // Klartext, frisch). Ein revoziertes Herkunfts-Glied fällt am Tor.
    async grantCapability(name, opts) {
        const key = String(name || "")
            .trim()
            .toLowerCase();
        const q = this.state.capabilityProposals;
        const prop = q && q.get(key);
        if (!prop) return { ok: false, reason: "no_proposal" };
        if (prop.authorPubKey && this.state.revokedKeys && this.state.revokedKeys.has(prop.authorPubKey)) {
            q.delete(key);
            this.log(`Fähigkeit „${key}" verweigert — die Herkunft ist revoziert.`, "WARN");
            return { ok: false, reason: "revoked" };
        }
        const granted = await this._sovereignGesture(
            "grant_capability",
            {
                what: this._t("portal.geste.faehigkeit.was", { key: String(key), von: String(prop.fromLabel) }),
                value: this._t(...this.describeProgram(prop.dsl)),
                whom: this._t("portal.geste.faehigkeit.wem"),
            },
            opts
        );
        if (!granted) return { ok: false, reason: "declined" };
        if (!this.state.grantedCapabilities) this.state.grantedCapabilities = {};
        this.state.grantedCapabilities[key] = { ...prop, grantedAt: Date.now() };
        q.delete(key);
        if (typeof this.journalAppend === "function") {
            this.journalAppend("growth", ["journal.faehigkeit-fremd", { name: key, von: prop.fromLabel }], {
                capability: key,
            });
        }
        this.log(`Fähigkeit „${key}" gewährt — „wirke ${key}" führt sie aus.`, "INFO");
        return { ok: true };
    }

    // Der LAUF — durch DIESELBE dslRun-Sandbox wie jede Geste (Budget/
    // Whitelist); der R4-Rückruf wirkt auch NACH der Gewähr, und die
    // HEUTIGE Wand prüft auch Restauriertes (das Empfänger-Gesetz).
    runCapability(name) {
        const key = String(name || "")
            .trim()
            .toLowerCase();
        const cap = this.state.grantedCapabilities && this.state.grantedCapabilities[key];
        if (!cap) return { ok: false, reason: "unknown" };
        if (cap.authorPubKey && this.state.revokedKeys && this.state.revokedKeys.has(cap.authorPubKey)) {
            this.log(`Fähigkeit „${key}" ruht — ihre Herkunft wurde revoziert.`, "WARN");
            return { ok: false, reason: "revoked" };
        }
        if (!this._isRuleEffectAllowed(cap.dsl)) return { ok: false, reason: "forbidden" };
        const res = this.dslRun(cap.dsl, { source: `capability:${key}` });
        return { ok: true, res };
    }

    // W18-B — der Abwesenheits-Sweep, lazy beim ersten Gefährten gestartet
    // (das stateTimer-Muster: lebt + stirbt mit dem Overlay).
    _portalEnsurePoseSweep() {
        const po = this._portalOverlay;
        if (!po || po.poseTimer) return;
        po.poseTimer = setInterval(() => this._portalSweepPosePeers(), 2000);
    }

    // W18-B — verstummte Gefährten (keine Pose binnen SUBWORLD_POSE_TIMEOUT_MS)
    // als peer-leave aus der Sub-Welt räumen. Deckt Portal-Austritt UND
    // Mesh-Abriss mit EINER Regel (die Pose ist das Lebenszeichen).
    _portalSweepPosePeers() {
        const po = this._portalOverlay;
        if (!po || !po.peers || po.peers.size === 0) return;
        const now = performance.now();
        const target = po.trust === "sandboxed" ? "*" : window.location.origin;
        for (const [peerId, entry] of po.peers) {
            if (now - entry.lastAt > AnazhRealm.SUBWORLD_POSE_TIMEOUT_MS) {
                po.peers.delete(peerId);
                if (po.iframe && po.iframe.contentWindow) {
                    po.iframe.contentWindow.postMessage({ type: "peer-leave", peerId }, target);
                }
            }
        }
    }

    // W17 Phase B-JS-Compute — die eigene Verbindungs-id im Server-Kontext.
    // Es ist die eigene peerId; ein Solo-Host (ohne Mesh) ist trotzdem sein
    // eigener Client → "self" als Sentinel, damit js-compute auch solo läuft.
    _portalSelfConnId() {
        const p2p = this.state.p2p;
        return (p2p && p2p.peerId) || "self";
    }

    // Server-Kontext: zweites, verborgenes iframe lädt dieselbe Welt mit `?anazh-server=1` (save-server
    // injiziert den Server-Shim); die Server-JS läuft null-origin, kann AnazhRealms State nicht berühren.
    // Gebaut beim js-compute-Betreten (Host) UND bei Host-Migration; idempotent. Kein enter-Handshake
    // — der `load`-Listener setzt serverReady.
    _portalSpawnServerContext() {
        const po = this._portalOverlay;
        if (!po || typeof document === "undefined") return null;
        if (po.serverIframe) return po.serverIframe;
        const serverIframe = document.createElement("iframe");
        serverIframe.className = "portal-server-frame";
        serverIframe.title = this._t("portal.server-kontext");
        serverIframe.setAttribute("aria-hidden", "true");
        serverIframe.setAttribute("sandbox", "allow-scripts");
        serverIframe.style.display = "none";
        serverIframe.addEventListener("load", () => {
            const p = this._portalOverlay;
            if (!p || p.serverIframe !== serverIframe) return;
            p.serverReady = true;
            this._portalSrvFlush();
        });
        po.overlayEl.appendChild(serverIframe);
        po.serverIframe = serverIframe;
        serverIframe.src = po.world + "?anazh-server=1";
        // Kooperativer Zustands-Poll alle 5 s. Eine Welt ohne snapshot()-Handler antwortet nie — die
        // Migration bootet dann frisch (Degradation, kein Zwang). Geräumt in _disposePortalOverlay.
        if (!po.stateTimer) {
            po.stateTimer = setInterval(() => {
                this._portalSrvSend({ __anazhNet: true, kind: "srv-state-req" });
            }, 5000);
        }
        return serverIframe;
    }

    // Compute-Host annonciert die Roster (alle Verbindungen inkl. sich selbst) an jeden Gast — daraus
    // wählt beim Host-Abgang jeder Gast deterministisch denselben Nachfolger. Gerufen bei jeder
    // serverConns-Änderung; subworld-roster ist kanal-exklusiv.
    _portalBroadcastRoster() {
        const po = this._portalOverlay;
        if (!po || po.serverMode !== "js-compute" || po.computeRole !== "host") return;
        const members = Array.from(po.serverConns);
        const selfId = this._portalSelfConnId();
        for (const conn of po.serverConns) {
            if (conn === selfId) continue;
            this._p2pSendChannelTo(conn, { type: "subworld-roster", worldId: po.world, members });
        }
    }

    // Gast cacht die Roster seines Compute-Hosts (Kandidaten-Liste der Migration) — nur vom EIGENEN Host
    // (kanal-gestempelte peerId), nur für die eigene Sub-Welt.
    _portalRosterReceive(peerId, msg) {
        const po = this._portalOverlay;
        if (!po || po.serverMode !== "js-compute" || po.computeRole !== "guest") return false;
        if (peerId !== po.hostPeerId) return false;
        if (!msg || msg.worldId !== po.world || !Array.isArray(msg.members)) return false;
        po.roster = msg.members.filter((p) => typeof p === "string");
        return true;
    }

    // Gast cacht den kooperativen Server-Zustand (Mitgift der Migration): nur vom EIGENEN Host, nur
    // eigene Sub-Welt, größen-gedeckelt, seq-monoton (ein verspäteter älterer Snapshot überschreibt nie
    // einen neueren). Übernimmt der Gast, reist er als srv-state-restore in den frischen Server-Kontext.
    _portalStateReceive(peerId, msg) {
        const po = this._portalOverlay;
        if (!po || po.serverMode !== "js-compute" || po.computeRole !== "guest") return false;
        if (peerId !== po.hostPeerId) return false;
        if (!msg || msg.worldId !== po.world || typeof msg.data !== "string") return false;
        if (msg.data.length > AnazhRealm.SUBWORLD_NET_MAX_BYTES) return false;
        const seq = Number(msg.seq) || 0;
        if (po.lastSrvState && seq <= po.lastSrvState.seq) return false;
        po.lastSrvState = { data: msg.data, seq };
        return true;
    }

    // Compute-Host hat das Mesh verlassen: jeder Gast wählt aus der letzten Roster deterministisch
    // denselben Nachfolger (kleinste peerId ohne den Abgegangenen). Bin ICH es → Host mit FRISCHEM
    // Server-Kontext; sonst auf den Nachfolger zeigen und die Verbindung neu anmelden.
    _portalMigrateHost(departedHostId) {
        const po = this._portalOverlay;
        if (!po || po.serverMode !== "js-compute" || po.computeRole !== "guest") return;
        const myId = this._portalSelfConnId();
        // Kandidaten: die Roster ohne den Abgegangenen; ich bin immer dabei.
        const cands = new Set((po.roster || []).filter((p) => p && p !== departedHostId));
        cands.add(myId);
        const successor = Array.from(cands).sort()[0];
        if (successor === myId) {
            this._portalPromoteToHost();
        } else {
            po.hostPeerId = successor;
            this.log(`Compute-Host wechselte — neuer Host: ${String(successor).slice(0, 8)}…`, "INFO");
            // Dem Nachfolger die eigene Verbindung neu anmelden.
            this._p2pSendChannelTo(successor, { type: "subworld-srv", kind: "open", worldId: po.world });
        }
    }

    // Gast übernimmt die Host-Rolle: computeRole flippen, frischen Server-Kontext bauen, eigene
    // Verbindung registrieren; die übrigen melden sich per subworld-srv-open neu (_portalSrvFromGuest).
    // lastSrvState reist als srv-state-restore VOR jedem srv-open (serverQueue ist FIFO, der Shim puffert
    // bis `new WebSocketServer()`). Ohne restore()-Handler bootet die Welt frisch.
    _portalPromoteToHost() {
        const po = this._portalOverlay;
        if (!po) return;
        po.computeRole = "host";
        po.hostPeerId = this._portalSelfConnId();
        po.serverConns = new Set();
        po.serverReady = false;
        po.serverQueue = [];
        this.log(`Du übernimmst den Compute-Host für „${po.label}".`, "INFO");
        this._portalSpawnServerContext();
        if (po.lastSrvState) {
            let data;
            try {
                data = JSON.parse(po.lastSrvState.data);
            } catch (_e) {
                data = undefined;
            }
            if (data !== undefined) {
                this._portalSrvSend({ __anazhNet: true, kind: "srv-state-restore", data });
                this.log(`Der Server-Zustand reiste mit (Mitgift seq ${po.lastSrvState.seq}).`, "INFO");
            }
        }
        // Der Host ist sein eigener Client — die eigene Verbindung registrieren.
        this._portalSrvEnsureConn(this._portalSelfConnId());
    }

    // srv-*-Nachricht in den Server-Kontext posten — gepuffert bis das Server-iframe geladen ist (der
    // Shim puffert seinerseits bis `new WebSocketServer()`, kein verlorener Envelope). Nur der Host hat
    // ein serverIframe.
    _portalSrvSend(env) {
        const po = this._portalOverlay;
        if (!po || !po.serverIframe) return false;
        if (!po.serverReady) {
            po.serverQueue.push(env);
            return true;
        }
        const cw = po.serverIframe.contentWindow;
        if (!cw) return false;
        // Der Server-Kontext ist null-origin (sandboxed) → "*".
        cw.postMessage(env, "*");
        return true;
    }

    // W17 Phase B-JS-Compute — die gepufferten srv-*-Envelopes nachreichen,
    // sobald das Server-iframe geladen ist (load-Listener in _buildPortalOverlay).
    _portalSrvFlush() {
        const po = this._portalOverlay;
        if (!po || !po.serverIframe || !po.serverReady) return;
        const cw = po.serverIframe.contentWindow;
        if (!cw) return;
        const q = po.serverQueue;
        po.serverQueue = [];
        for (const env of q) cw.postMessage(env, "*");
    }

    // W17 Phase B-JS-Compute — eine Verbindung im Server-Kontext registrieren
    // (idempotent — ein wiederholtes Registrieren bleibt folgenlos). Der erste
    // Verkehr eines Peers erzeugt so genau ein srv-open.
    _portalSrvEnsureConn(connId) {
        const po = this._portalOverlay;
        if (!po || !po.serverConns || !connId) return;
        if (po.serverConns.has(connId)) return;
        po.serverConns.add(connId);
        this._portalSrvSend({ __anazhNet: true, kind: "srv-open", conn: connId });
        // Phase 2 — die Roster änderte sich: den Gästen die neue Liste annoncieren.
        this._portalBroadcastRoster();
    }

    // Der Server-Kontext hat für eine Verbindung gerechnet. srv-send: Ergebnis an genau diese Verbindung
    // (Host selbst → lokal ins Client-iframe; sonst per subworld-cli an den Gast). `data` = Daten, kein
    // Code. srv-close-req: der Server schließt eine Verbindung von sich aus.
    _portalSrvReceive(msg) {
        const po = this._portalOverlay;
        if (!po || po.serverMode !== "js-compute" || po.computeRole !== "host") return false;
        if (!msg || msg.__anazhNet !== true) return false;
        if (msg.kind === "srv-close-req") {
            if (typeof msg.conn === "string" && po.serverConns) po.serverConns.delete(msg.conn);
            return true;
        }
        // Zustands-Snapshot des Server-Kontexts (Antwort auf srv-state-req) als subworld-state an ALLE Gäste:
        // der Nachfolger ist erst beim Abgang bekannt und ein designierter könnte selbst gehen.
        // Daten (JSON-String), größen-gedeckelt, Takt 1/5 s.
        if (msg.kind === "srv-state") {
            let txt;
            try {
                txt = JSON.stringify(msg.data);
            } catch (_e) {
                return false;
            }
            if (typeof txt !== "string" || txt.length > AnazhRealm.SUBWORLD_NET_MAX_BYTES) return false;
            po.stateSeq = (po.stateSeq || 0) + 1;
            const selfId = this._portalSelfConnId();
            for (const conn of po.serverConns) {
                if (conn === selfId) continue;
                this._p2pSendChannelTo(conn, {
                    type: "subworld-state",
                    worldId: po.world,
                    data: txt,
                    seq: po.stateSeq,
                });
            }
            return true;
        }
        if (msg.kind !== "srv-send") return false;
        const data = msg.data;
        if (typeof data !== "string" || data.length > AnazhRealm.SUBWORLD_NET_MAX_BYTES) return false;
        const conn = msg.conn;
        if (conn === this._portalSelfConnId()) {
            // Der Host ist sein eigener Client — lokal ins eigene iframe.
            this._portalDeliverToClient(data);
        } else if (typeof conn === "string") {
            // Ein Gast — gezielt an seinen Kanal (kein Broadcast).
            this._p2pSendChannelTo(conn, { type: "subworld-cli", worldId: po.world, data });
        }
        return true;
    }

    // Gast-Verkehr an mich (Compute-Host): die kanal-gestempelte peerId IST die Verbindungs-id im
    // Server-Kontext (unfälschbar). open/send/close → srv-open/srv-recv/srv-close; nur bei worldId-Match.
    _portalSrvFromGuest(peerId, msg) {
        const po = this._portalOverlay;
        if (!po || po.serverMode !== "js-compute" || po.computeRole !== "host") return false;
        if (!msg || msg.worldId !== po.world) return false;
        if (msg.kind === "open") {
            this._portalSrvEnsureConn(peerId);
            return true;
        }
        if (msg.kind === "close") {
            if (po.serverConns && po.serverConns.has(peerId)) {
                po.serverConns.delete(peerId);
                this._portalSrvSend({ __anazhNet: true, kind: "srv-close", conn: peerId });
                // Phase 2 — die Roster schrumpfte: den Gästen neu annoncieren.
                this._portalBroadcastRoster();
            }
            return true;
        }
        if (msg.kind !== "send") return false;
        const data = msg.data;
        if (typeof data !== "string" || data.length > AnazhRealm.SUBWORLD_NET_MAX_BYTES) return false;
        // Defensiv: ein send ohne vorheriges open registriert die Verbindung.
        this._portalSrvEnsureConn(peerId);
        this._portalSrvSend({ __anazhNet: true, kind: "srv-recv", conn: peerId, data });
        return true;
    }

    // Server-Antwort vom Compute-Host an mich (Gast): nur vom EIGENEN Host, nur eigene Sub-Welt;
    // `data` geht als `ws-recv` ins Client-iframe, nie ausgeführt.
    _portalCliReceive(peerId, msg) {
        const po = this._portalOverlay;
        if (!po || po.serverMode !== "js-compute" || po.computeRole !== "guest") return false;
        if (peerId !== po.hostPeerId) return false;
        if (!msg || msg.worldId !== po.world) return false;
        const data = msg.data;
        if (typeof data !== "string" || data.length > AnazhRealm.SUBWORLD_NET_MAX_BYTES) return false;
        return this._portalDeliverToClient(data);
    }

    // worldId einer Portal-Welt (Registry-/customWorlds-Schlüssel, NICHT der Pfad) — der Empfänger einer
    // portal-invite braucht sie für obtainPortalForWorld. Übersetzte Welten teilen worlds/translated/ →
    // translatedWorldId; sonst Pfad-Match gegen die Bibliothek. null = nicht library-bekannt.
    _resolvePortalWorldId(po) {
        if (!po) return null;
        if (po.translatedWorldId) {
            return this._worldEntry(po.translatedWorldId) ? po.translatedWorldId : null;
        }
        const w = this._libraryWorlds().find((x) => x.world === po.world);
        return w ? w.id : null;
    }

    // Mesh-Gruppe ins Portal einladen: `portal-invite`-Broadcast ({worldId, label}), event-driven, kein
    // DSL. Nur gemeinsamkeits-fähige Portale (Multiplayer oder Ko-Präsenz) und library-bekannte Welten
    // (der Empfänger muss sie via obtainPortalForWorld holen können).
    _p2pBroadcastPortalInvite() {
        const p2p = this.state.p2p;
        if (!p2p || !p2p.enabled || !p2p.connected) return false;
        const po = this._portalOverlay;
        if (!po || (!po.multiplayer && !po.coPresence)) return false;
        const worldId = this._resolvePortalWorldId(po);
        if (!worldId) return false;
        this.p2pSend({ type: "portal-invite", worldId, label: po.label || worldId });
        return true;
    }

    // Einladung empfangen: Prompt zeigen — nicht, wenn ich selbst im Portal bin (Game-Loop eingefroren).
    // worldId op-förmig gesäubert; eine fehlende Welt wird erst beim Annehmen abgewiesen.
    _p2pHandlePortalInvite(peerId, msg) {
        if (this._portalOverlay) return;
        const worldId = typeof msg.worldId === "string" ? msg.worldId.trim().toLowerCase() : "";
        if (!/^[a-z0-9_-]{1,40}$/.test(worldId)) return;
        const label = typeof msg.label === "string" ? msg.label.trim().slice(0, 60) : worldId;
        this.state.p2p.pendingInvite = { peerId, worldId, label, at: Date.now() };
        const entry = this.state.p2p.peers.get(peerId);
        const who = (entry && entry.avatarName) || String(peerId).slice(0, 8);
        this.log(`${who} öffnete ein Tor nach „${label}" — mitkommen?`, "INFO");
        this._renderPortalInviteBanner();
    }

    // Einladung annehmen: obtainPortalForWorld holt/findet den Portal-Bauplan, dann direkt betreten. Der
    // Overlay erzwingt `multiplayer:true` — die Einladung IST der Beweis, so verbindet die
    // Sub-Raum-Eingrenzung die Gruppe auch ohne Registry-Marke. Fehlt die Welt, ehrlicher Hinweis.
    joinPortalInvite() {
        const inv = this.state.p2p && this.state.p2p.pendingInvite;
        if (!inv) return { ok: false, reason: "no_invite" };
        if (this._portalOverlay) return { ok: false, reason: "already_in_portal" };
        const obtained = this.obtainPortalForWorld(inv.worldId);
        if (!obtained.ok) {
            const hint =
                obtained.reason === "world_unknown"
                    ? `Du hast „${inv.label}" nicht — hol die Welt erst aus dem Welt-Katalog.`
                    : `Konnte das Tor nach „${inv.label}" nicht öffnen (${obtained.reason}).`;
            this.log(hint, "WARN");
            return { ok: false, reason: obtained.reason };
        }
        const bp = this.state.blueprints[obtained.blueprint];
        // Ko-Präsenz-Welt behält ihre Natur (ihr Pose-Mesh braucht keinen Shim); nur eine
        // Shim-Multiplayer-Welt bekommt das erzwungene multiplayer:true.
        const forced = bp.portalMeta && bp.portalMeta.coPresence === true ? {} : { multiplayer: true };
        const meta = Object.assign({}, bp.portalMeta, forced);
        this.state.p2p.pendingInvite = null;
        this._renderPortalInviteBanner();
        // Direkt über _buildPortalOverlay — enterPortal bräuchte eine platzierte Affordance, die Einladung
        // kennt nur die worldId. Der Beitretende ist Gast, sein Compute-Host der Einladende (inv.peerId):
        // Öffner = Host, Beitretender = Gast. Für ein Relay-Portal ist die Rolle folgenlos.
        this._buildPortalOverlay(meta, { computeRole: "guest", hostPeerId: inv.peerId });
        this.log(`Du folgst der Einladung in „${inv.label}".`, "INFO");
        this.journalAppendOnce(`portalVisit:${(bp.portalMeta && bp.portalMeta.world) || inv.worldId}`, "portal", [
            "journal.tor-erstmals",
            { welt: inv.label },
        ]);
        return { ok: true };
    }

    // W17 Phase C — die Einladung verwerfen.
    dismissPortalInvite() {
        if (!this.state.p2p || !this.state.p2p.pendingInvite) return;
        this.state.p2p.pendingInvite = null;
        this._renderPortalInviteBanner();
    }

    // W17 Phase C — den Einladungs-Banner rendern. Ein fixes Overlay-Element
    // (#portal-invite-banner) mit „X öffnete ein Tor nach <Welt>" + einem
    // Mitkommen-/Schließen-Knopf. Verborgen, wenn keine Einladung offen ist.
    _renderPortalInviteBanner() {
        if (typeof document === "undefined") return;
        const banner = document.getElementById("portal-invite-banner");
        if (!banner) return;
        const inv = this.state.p2p && this.state.p2p.pendingInvite;
        if (!inv) {
            banner.hidden = true;
            banner.innerHTML = "";
            return;
        }
        const entry = this.state.p2p.peers.get(inv.peerId);
        const who = (entry && entry.avatarName) || String(inv.peerId).slice(0, 8);
        banner.hidden = false;
        banner.innerHTML = "";
        const text = document.createElement("div");
        text.className = "portal-invite-text";
        text.textContent = this._t("portal.einladung", { wer: who, welt: String(inv.label) });
        // W18-A — die ehrliche Ko-Präsenz-Stufe VOR dem Mitkommen: der
        // Empfänger löst die Welt lokal auf (seine Bibliothek) und erfährt,
        // ob er die Gefährten drinnen SEHEN wird oder jeder allein reist.
        const known = this._worldEntry(inv.worldId);
        const tierEl = document.createElement("div");
        tierEl.className = "portal-invite-tier";
        tierEl.textContent = this._portalCoPresenceTier(
            known || { multiplayer: true } // die Einladung selbst beweist mindestens Stufe 1
        ).label;
        const row = document.createElement("div");
        row.className = "portal-invite-row";
        const joinBtn = document.createElement("button");
        joinBtn.type = "button";
        joinBtn.className = "portal-invite-join";
        joinBtn.textContent = this._t("portal.mitkommen");
        joinBtn.addEventListener("click", () => this.joinPortalInvite());
        const dismissBtn = document.createElement("button");
        dismissBtn.type = "button";
        dismissBtn.className = "portal-invite-dismiss";
        dismissBtn.textContent = this._t("ui.schliessen");
        dismissBtn.addEventListener("click", () => this.dismissPortalInvite());
        row.appendChild(joinBtn);
        row.appendChild(dismissBtn);
        banner.appendChild(text);
        banner.appendChild(tierEl);
        banner.appendChild(row);
    }

    // W12 Phase 1 — E-Tasten-Pfad: ist ein Portal in Reichweite, betritt es.
    // Liefert true wenn betreten — die E-Taste fällt dann nicht auf Mount.
    _tryEnterPortalAtPlayer() {
        if (this._portalOverlay) return false;
        const entry = this._findNearestAffordanceEntry("isPortal", AnazhRealm.PORTAL_REACH_M);
        if (!entry) return false;
        const res = this.enterPortal(entry);
        return !!(res && res.ok);
    }

    // W12 Phase 1 — pro Frame (via tickAffordances): zeigt den Prompt
    // „E — Portal betreten", wenn ein Portal in Reichweite ist. Läuft nur
    // in der Heimat-Welt — im Portal selbst ist der Loop eingefroren.
    _tickPortalAffordance() {
        if (typeof document === "undefined") return;
        const prompt = document.getElementById("portal-prompt");
        if (!prompt) return;
        const entry = this._findNearestAffordanceEntry("isPortal", AnazhRealm.PORTAL_REACH_M);
        if (entry) {
            const bp = this.state.blueprints && this.state.blueprints[entry.type];
            const pm = entry.portalMeta || (bp && bp.portalMeta); // der Eintrag vor dem Bauplan, wie beim Betreten
            const label = (pm && pm.label) || entry.type;
            prompt.textContent = this._t("portal.betreten", { label: String(label) });
            prompt.hidden = false;
        } else if (!prompt.hidden) {
            prompt.hidden = true;
        }
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_netz_portal]);

// ===== ATLAS · Netz/portal — Außen-Konstanten =====
// Welt-Portal: die same-origin Skelett-Welt-Seite im sandboxed iframe. portalMeta.world zeigt
// hierauf; _sanitizePortalMeta erlaubt nur worlds/-Pfade — kein fremdes Origin, CSP frame-src 'self'.
AnazhRealm.PORTAL_SKELETON_WORLD = "worlds/skeleton/index.html";
// DER ZOOM DER REISE (A162, `reiseZoomHoehe`): a0 das Auge des Leibs (m über dem Grund), s die Sekunden je Auf- und Abstieg
// (Nielsen 1993, Usability Engineering 5.5: 1 s hält den Fluss des Gedankens), deckelS die Frist des Nervs (Nielsen: 10 s hält
// die Aufmerksamkeit) — die Höhe oben ist die des gezeichneten Grunds (AUGE_STEIG.maxM)
AnazhRealm.REISE_ZOOM = Object.freeze({
    a0: 1.7,
    s: 1,
    deckelS: 10,
    blick: Object.freeze(["boden", "bauten", "wald"]),
});
// Der Boden-Strom je Bild, solange der Ort der Reise baut (ms, `_reiseBaut`): RAIL (Google, web.dev 2015/2020) — eine Aufgabe
// ≤ 50 ms hält die Antwort unter 100 ms; der Vorhang gab ihm den ganzen Lade-Frame (LADE_TAKT_MS 100) ohne Bild
AnazhRealm.REISE_STROM_MS = 40;
// W12 — E-Reichweite, um ein Portal zu betreten. Etwas großzügiger als
// MOUNT_RANGE_M: ein Tor-Ring ist groß, der Spieler steht davor.
AnazhRealm.PORTAL_REACH_M = 4.5;
// W17 Phase B-Relay — der subworld-net-Kanal trägt den `WebSocket`-Verkehr
// einer Multiplayer-Sub-Welt übers Mesh. Ein Größen-Deckel je Nachricht +
// ein Rate-Limit je Sekunde schützen den Kanal vor einer flutenden Sub-Welt.
AnazhRealm.SUBWORLD_NET_MAX_BYTES = 16384; // 16 KiB je ws-send (Relay-.io-Nachrichten sind winzig)
AnazhRealm.SUBWORLD_NET_RATE_WINDOW_MS = 1000;
AnazhRealm.SUBWORLD_NET_RATE_MAX = 120; // ~2 Nachrichten je 60-fps-Frame mit Reserve
// Portal-Rückkanal (_portalReceiveEvent: Sub-Welt → Heimat-Journal) deckelt Ereignisse je Sekunde —
// sonst verdrängt eine vendorte Welt das 200-Eintrag-Journal in Sekunden. 8/s trägt legitime Bursts.
AnazhRealm.PORTAL_EVENT_RATE_WINDOW_MS = 1000;
AnazhRealm.PORTAL_EVENT_RATE_MAX = 8;
// Der EINE Token-Bucket je Welt am Kanal-EINGANG: deckelt die GESAMT-Rate aller Sub→Heim-Nachrichten
// (auch ready/exit/manifest — gespamtes `ready` löste je Frame _portalReceiveManifest +
// _portalSendEnter aus). 200/s liegt über der legitimen Summe (ws-send 120 + event 8 + Handshakes).
// Transport-seitig → eine verworfene Nachricht ändert keinen State (Determinismus unberührt).
AnazhRealm.PORTAL_CHANNEL_RATE_WINDOW_MS = 1000;
AnazhRealm.PORTAL_CHANNEL_RATE_MAX = 200;
// Ko-Präsenz-Injektion: AnazhRealm ist die Multiplayer-Schicht für Welten ohne eigene — das Mesh
// trägt Posen (~10 Hz), die Welt rendert Avatare. Sende-Wand (local-pose aus dem iframe) +
// Empfänger-Wand (subworld-pose je Peer, _cpRate) + Abwesenheits-Timeout (Stille = peer-leave).
AnazhRealm.SUBWORLD_POSE_RATE_WINDOW_MS = 1000;
AnazhRealm.SUBWORLD_POSE_RATE_MAX = 15;
AnazhRealm.SUBWORLD_POSE_TIMEOUT_MS = 6000;
// Input-Brücke: eine Welt, die im ready-Handshake `inputActions` deklariert, bekommt die Tasten als
// SEMANTISCHE Aktionen ({type:"input", action, down} — Daten, nie Key-Codes/Events). Vokabular
// eingefroren + winzig; die Welt wählt daraus, erfindet nie eigene. Die Karte spiegelt die
// Heimat-Controls (WASD/Pfeile · Leertaste · E).
AnazhRealm.PORTAL_INPUT_ACTIONS = Object.freeze(["forward", "back", "left", "right", "jump", "use"]);
AnazhRealm.PORTAL_INPUT_KEYMAP = Object.freeze({
    KeyW: "forward",
    ArrowUp: "forward",
    KeyS: "back",
    ArrowDown: "back",
    KeyA: "left",
    ArrowLeft: "left",
    KeyD: "right",
    ArrowRight: "right",
    Space: "jump",
    KeyE: "use",
});
// Persistenz-Slot einer Fremd-Welt: Zustand als {type:"state", data} (String); die Heimat hält ihn im
// GLOBALEN localStorage (anazh.portalState — nie im Welt-Snapshot, er gehört der Fremd-Welt) und
// reicht ihn beim nächsten Betreten als `restoreState` zurück. Größen- + Welt-Anzahl-Deckel
// (älteste fällt).
AnazhRealm.PORTAL_STATE_MAX_BYTES = 8192;
AnazhRealm.PORTAL_STATE_MAX_WORLDS = 16;
// R6 (V18.152) — die Quarantäne-Queue der gereichten Fähigkeiten (bounded;
// dedupe per Name — ein erneuter Vorschlag refresht, flutet nie).
AnazhRealm.CAPABILITY_PROPOSAL_MAX = 16;
