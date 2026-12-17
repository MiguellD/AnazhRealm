class AnazhRealm_speicher_welten {
    // ===== ATLAS · Speicher/welten — Snapshot · IndexedDB · Welt-Index · Serialisierung =====
    // ### Welt-Identität (Ring 8+ Vorbereitung) ###
    // DIE IDENTITÄT EINER WELT: eine neue worldId (UUID, ohne crypto ein Zufalls-Stempel). Leser: der Boot einer frischen
    // Welt, die Geburt, die Migration, daneben legen und die Tür `_weltBetreten` (eine Welt ohne Id bekommt ihre eigene,
    // nie den Platz der Welt davor). Die Fusion würfelt nicht: ihre Id ist eine Funktion der Eltern (`_fusionGenerateIdentity`).
    static _neueWeltId() {
        try {
            if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
            return "w_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        } catch {
            return "w_" + Math.random().toString(36).slice(2, 10);
        }
    }

    // DIE VORLAGE des worldMeta: der Zustand der Seite vor jeder Welt (Konstruktor) und der Grund jeder geladenen
    // (`_weltMetaWechsel`). Felder werden schon gesetzt, damit das Save-Schema zukunftsfest bleibt.
    static _weltMetaVorlage() {
        return {
            worldId: null,
            slug: "",
            creator: "local",
            visibility: "privat",
            parentWorlds: [],
            bornAt: 0,
            // Terrain-Seed der Welt — die EINE Quelle der Welt-Geometrie (SimplexNoise(seed)). Neue Welten
            // zufällig; die allererste fällt auf "anazh-realm-seed", damit sie ihr Aussehen behält.
            seed: null,
            schemaVersion: "8.0-multiworld-v1",
            // Welt-Beziehungs-Rolle: "solo" (lokal, privat, Default) | "host" (für Multi-User erschaffen) |
            // "guest" (gejoint, Kopie). host/guest starten den Multi-User-Sync automatisch beim Init.
            // Alte Saves mit chunkDeltas werden ignoriert (Welt-Mods leben im Voxel-Feld).
            role: "solo",
            // Ring 11.5: bei "guest" — wohin verbinden wir uns initial?
            // null bei solo/host. Wird beim Join-Pfad gefüllt mit
            // {url, roomId} aus dem Einladungs-Code.
            hostInfo: null,
            // Welt-Beziehungs-Modus (je Welt persistiert): "frieden" (Default: kein HP/Tod/Stamina-Kosten) |
            // "pfad" (HP/Stamina/Tod aktiv; Tod → Anker-Rückkehr + Welt-Trauer sorrow+0.3, awe+0.2) |
            // "schöpfer" (kein Schaden, voller Zugang).
            gameMode: "frieden",
            // Gast-Rechte einer verlinkten Welt: "frieden" (Default: sehen/gehen/sprechen) | "pfad" (bauen/
            // ernten unter Modus-Regeln) | "mitschöpfer" (volle Rechte). Reist im world-snapshot zum Gast.
            guestRights: "frieden",
            // Hausrecht: peerIds = Session-Bann (neue Sitzung → neue peerId → darf wieder rein);
            // vibePassKeys = dauerhafter Bann (vibePass-pubKey, hex). JSON-flache Arrays → verlustfreier
            // Snapshot-Round-Trip.
            banList: { peerIds: [], vibePassKeys: [] },
            // Signierte Welt-Adresse (via setPortalAddress in ein Portal gelegt → Bestätigungs-Karte beim
            // Durchgehen); null bei solo/lokal. { worldId, roomId, broker, label, authorPubKey, sig, signedAt },
            // must-ignore-konform.
            worldAddress: null,
            // Regions-Archipel, Default AUS (eine Welt = ein Raum). true → Mesh-Raum wird worldId:regionKey,
            // Bubbles je REGION_CHUNKS × 43.2 m (345.6 m Kante); Grenzwechsel = leave/join mit Hysterese.
            regionsActive: false,
        };
    }

    // DAS HEIL JEDER WELT (deterministisch, ohne Zufall): ohne Seed ist sie die Eingangs-Welt (identisch für alle —
    // brandneuer Spieler, Legacy-Migration, ein Save ohne Seed; Zufalls-Seeds nur per ausdrücklichem Akt, createNewWorld →
    // _generateFreshWorldMeta), und der Voxel-Boden ist die kanonische, irreversible Form (auch ein explizites
    // `voxelTerrain:false`). Leser: ensureWorldMeta (Boot) und der Restore jeder geladenen Welt. → die Schlüssel der Orte des
    // Würfels, die fielen (der Restore nennt sie)
    static _weltMetaHeil(m) {
        if (typeof m.seed !== "string" || m.seed.length === 0) m.seed = globalThis.__samenCore.EINGANG;
        m.voxelTerrain = true;
        // K16: das Gelände ist das Flussnetz des Gesetzbuchs — der Ein-Massiv-Anker alter Welten fällt (sie ziehen um).
        delete m.macro;
        // DAS GEDÄCHTNIS EINES ORTS KOMMT GANZ ZURÜCK (w4-heil-speicher): eine Zelle ohne `x`/`z`, mit dem Ort ihrer Trasse
        // (`wx`/`wz`), reiste knapp (die Stand-Tafel, `worldMeta`) — ihr Anker ist er, der Schlüssel ihres Erdbaus folgt aus Same
        // und Anker. Eine Zelle von vor der Trasse trägt `x`/`z` ohne `wx` und bleibt, wie sie ist.
        for (const c of Object.values(m.settlementCells || {}))
            if (c && !Number.isFinite(c.x) && Number.isFinite(c.wx) && Number.isFinite(c.wz)) {
                [c.x, c.z] = [c.wx, c.wz];
                if (c.ort === undefined) c.ort = AnazhRealm._ortSchluessel(c, c);
            }
        // DER ORT DES WÜRFELS FÄLLT AUS DEM GEDÄCHTNIS (nexus 1, 6.12.): ein Ort, den der Würfel des Nexus gründete (die Zelle
        // trägt `autonomous`), kehrte aus dem Gedächtnis wieder, und der Deckel verwarf seine Häuser als die fernsten — die Mühle:
        // an Markt Daetert 32 solcher Orte, ≈ 45 Teile je Minute gebaut und verworfen. Das Feld gründet keinen Ort mehr (`dslRun`),
        // was es gründete, kehrt nie wieder; sein Erdbau reiste nie (der Stand trägt keinen Erdbau eines Orts mit Gedächtnis).
        const gefallen = [];
        for (const k of Object.keys(m.settlementCells || {}))
            if (m.settlementCells[k] && m.settlementCells[k].autonomous)
                [delete m.settlementCells[k], gefallen.push(k)];
        // der Trampelpfad reiste gepackt (`_trittPacken`): die Welt liest ihn als Zellen "i,j" → [n, t]
        if (Array.isArray(m.tritt)) m.tritt = AnazhRealm._trittAuspacken(m.tritt);
        // DIE HERKUNFT JEDES EDITS (platz4): ein Edit, der ohne Autor ankam (ein Stand von vor der Herkunft, 9.12.), heißt beim Namen
        // `EDIT_HERKUNFT_VOR` — nie still „spieler“; die Herkunft der übrigen reiste mit dem Stand (`_editsAusStand`)
        for (const e of Array.isArray(m.voxelEdits) ? m.voxelEdits : [])
            if (e && !e.autor) Object.assign(e, AnazhRealm.EDIT_HERKUNFT_VOR);
        AnazhRealm._weltGesetz(m);
        return gefallen;
    }

    // DIE SAAT DER WELT — der EINE Leser der Sitzungs-Saat (Welle saat-argument): die Saat ist das Argument der Welt, nie ein Feld,
    // das ein Leser mit einer eigenen Ersatz-Saat liest (bis hier 41 Kopien von „anazh-realm-seed“ im Stamm, 2 im Faden — sie feuerten
    // nur vor dem Heil, im Konstruktor). Vor dem Heil (`_weltMetaHeil`) trägt die Welt keine Saat: wer dann liest, bricht beim Namen.
    _saat() {
        return AnazhRealm._saatVon(this.state.worldMeta);
    }
    static _saatVon(wm) {
        const s = wm && wm.seed;
        if (typeof s !== "string" || !s)
            throw new Error(`Die Saat der Welt fehlt (${s}) — gelesen vor dem Heil (_weltMetaHeil)`);
        return s;
    }
    // DAS GEDÄCHTNIS DER SAAT: was die Seite aus der Saat der Welt ableitet und behält (Rausch-Felder, Ströme, Formationen), hält sie
    // HIER unter seinem Namen — an der Saat, die es gebar. Wechselt die Saat (`_weltWechsel`, ein Laden), fällt das ganze Gedächtnis,
    // gleich auf welchem Weg die Welt ging (bis hier merkten 11 Stellen ohne Saat im Schlüssel; zwei reisten über jeden Wechsel).
    // DIE SAAT REICHT DURCH (Stand-Takt BRAND-ZELLEN an 403fd331: die Lage des Geländes rief je Höhe `_saatMerk` → `_saat`, 231 von
    // 1 336 Einheiten des Brand-Schritts): je Zugriff EIN Vergleich — trägt die Welt noch die Saat des Gedächtnisses, liegt der Eintrag
    // in ihm; erst ein Wechsel der Saat geht über den EINEN Leser (`_saat`, fail-closed). Ohne `name` die Saat selbst. Jeder Leser der
    // Saat im Stamm ruft es — je Zelle, je Kachel und je Takt kostet die Saat nichts, nur ihr Wechsel (Gebot 7).
    // Leser: gate:weltgrenze (der Weg „saat“ vergleicht jeden Eintrag mit dem frisch aus der Saat gebauten).
    static _saatJe(realm, name, bau) {
        let M = realm._saatGedaechtnis;
        const wm = realm.state.worldMeta;
        if (!M || !wm || M.saat !== wm.seed) M = realm._saatGedaechtnis = { saat: realm._saat(), je: new Map() };
        if (name === undefined) return M.saat;
        let v = M.je.get(name);
        if (v === undefined) M.je.set(name, (v = bau(M.saat)));
        return v;
    }

    // DAS GESETZ DER WELT (ultiversum.K1) — die EINE Quelle ihrer Konstanten, in ihrem Speicher (`worldMeta.gesetz`), nie als Flag:
    // die Schwere (`state.gravity` liest und schreibt sie, ein Wort des Spielers über die DSL `gravity` ändert sie), der Himmel
    // (`_atmoGesetz`: die Rayleigh-Tiefe des Mediums), die Wetter-Tafel (`_wetterAmOrt`: je Zeile der Front das Wort der Welt)
    // und das Gelände (`_erbgut`: das Erbgut des Gelände-Kerns). Fehlt ein Teil, gilt der der Erde (`WELT_GESETZ_ERDE`); ein
    // Erbgut von vor dem Gesetz (`worldMeta.erbgut`) zieht hier einmal hinein. Fail-closed: eine Zahl außerhalb ihres Bands, ein
    // Wort, das die Welt nicht kennt, ein Erbgut, das der Kern ablehnt, WIRFT beim Namen. Die Normalform ist gemerkt (je Objekt);
    // wer einen Teil ändert, geht durch `_weltGesetzSetzen`. Der Ort (Reise, `ort`): null die Heimat, sonst prüft ihn `ortGesetz`.
    static _weltGesetz(meta) {
        if (!meta || typeof meta !== "object") throw new Error("Das Gesetz der Welt: kein worldMeta");
        const roh = meta.gesetz;
        if (roh && AnazhRealm._GESETZ_NORMAL.has(roh)) return roh;
        const E = AnazhRealm.WELT_GESETZ_ERDE;
        const q = roh && typeof roh === "object" ? roh : {};
        const nein = (grund) => {
            throw new Error(`Das Gesetz der Welt abgelehnt: ${grund}`);
        };
        const schwere = q.schwere === undefined ? E.schwere : q.schwere;
        if (!(typeof schwere === "number" && schwere >= -30 && schwere <= 0)) nein(`schwere ${schwere} (−30–0 m/s²)`);
        const rt = q.himmel && q.himmel.rayleighTiefe !== undefined ? q.himmel.rayleighTiefe : E.himmel.rayleighTiefe;
        if (!Array.isArray(rt) || rt.length !== 3 || !rt.every((v) => typeof v === "number" && v > 0 && v <= 1))
            nein(`himmel.rayleighTiefe ${JSON.stringify(rt)} (drei Tiefen in (0, 1])`);
        const wetter = {};
        for (const zeile of Object.keys(E.wetter)) {
            const wort = q.wetter && q.wetter[zeile] !== undefined ? q.wetter[zeile] : E.wetter[zeile];
            if (!(wort in AnazhRealm.WETTER_ZEILE)) nein(`wetter.${zeile} „${wort}" ist kein Wort der Welt`);
            wetter[zeile] = wort;
        }
        const gelaende = q.gelaende !== undefined ? q.gelaende : meta.erbgut !== undefined ? meta.erbgut : null;
        globalThis.__gelaendeCore.erbgutNormal(gelaende == null ? undefined : gelaende);
        delete meta.erbgut;
        const n = {
            schwere,
            himmel: { rayleighTiefe: rt.slice() },
            wetter,
            gelaende: gelaende == null ? null : gelaende,
            ort: q.ort == null ? null : globalThis.__gelaendeCore.ortGesetz(q.ort).teil,
        };
        meta.gesetz = n;
        AnazhRealm._GESETZ_NORMAL.add(n);
        return n;
    }

    // Ein Teil des Gesetzes ändert sich (das Wort des Spielers): die neue Normalform durch dieselbe Wand. → das Gesetz
    static _weltGesetzSetzen(meta, teil, wert) {
        const alt = AnazhRealm._weltGesetz(meta);
        meta.gesetz = { ...alt, [teil]: wert };
        return AnazhRealm._weltGesetz(meta);
    }

    // DIE WELTGRENZE (Gegenprüfung Runde 2, 10.10.): eine geladene Welt ERSETZT das worldMeta der Seite — die Vorlage,
    // darüber ihr eigenes. Aus der Welt davor reist nur, was `AnazhRealm.WELT_GRENZE.platz` beim Namen nennt (worldId,
    // slug, bornAt), und nur in die Lücken der geladenen — der Speicher-Platz, auf dem sie liegt: beim Boot der Platz der
    // aktiven Welt (ein Save ohne worldId ist die Welt DIESES Platzes; ein migrierter Legacy-Save trägt nur die worldId,
    // ensureWorldMeta heilte slug und bornAt). Eine Welt, die durch eine Tür kommt, trägt ihre Id schon (`_weltBetreten`)
    // — sie landet nie auf dem Platz der Welt davor. Bis 10.10. spreizte der Restore die
    // geladene Welt ÜBER die alte — jedes Feld, das sie nicht trug, blieb das der alten: Erbgut, Anker, Edits, Dorf-Zellen,
    // Ring- und Vorschau-Stempel, Saat, Rolle, Bann-Liste, Adresse, Region, Rechte (gate:weltgrenze, auf 4564852c nach dem
    // Laden 29, nach dem Welt-Tor „Ersetzen" 74, nach dem world-pull 50 Felder der alten Welt). Leser: der Restore jedes
    // Ladens (`_loadStateRestoreWorldMeta`: Boot, „lade zustand") und die Vorlade des Boots (mit dem Platz der aktiven Welt).
    _weltMetaWechsel(eingang, alt = this.state.worldMeta || {}) {
        const neu = Object.assign(AnazhRealm._weltMetaVorlage(), eingang);
        for (const k of AnazhRealm.WELT_GRENZE.platz)
            if (eingang[k] === undefined && alt[k] !== undefined) neu[k] = alt[k];
        // der Grund eines gesetzten Hauses legt seine Flur ab (`_hausGrundOhneFlur`): ein älterer Stand trug ihre Bänke
        const E = neu.erdbau && typeof neu.erdbau === "object" ? neu.erdbau : null;
        for (const k of E ? Object.keys(E) : [])
            if (k.startsWith("haus:") && Array.isArray(E[k]) && E[k].some((p) => p && p.acker))
                neu.erdbau = Object.assign({}, neu.erdbau, { [k]: AnazhRealm._hausGrundOhneFlur(E[k]) });
        return neu;
    }

    ensureWorldMeta() {
        const m = this.state.worldMeta;
        let fresh = false;
        if (!m.worldId) {
            fresh = true;
            m.worldId = AnazhRealm._neueWeltId();
        }
        if (!m.slug) {
            const adjectives = ["still", "weite", "klare", "dunkle", "warme", "leise", "wache"];
            const nouns = ["aue", "feld", "ufer", "saum", "weiher", "halde", "hain"];
            const a = adjectives[Math.floor(Math.random() * adjectives.length)];
            const n = nouns[Math.floor(Math.random() * nouns.length)];
            m.slug = `${a}-${n}`;
        }
        if (!m.bornAt) m.bornAt = Date.now();
        // fresh (kein worldId aus einem Save) → die Geburt (`_weltGeburt`, der Null-Punkt ihres Tags) und die heutige Genese-
        // Version (alle neuen Spieler teilen Seed UND genVersion); eine GELADENE Welt ohne Feld bleibt Legacy (fehlend → 1).
        // Stufen: 1 Legacy · 2 Feuchte · 3 Makro-Geographie · 4 Baum-Baupläne · 5 Skeleton-Wuchs (_phytoArt → treeParams) ·
        // 6 Mesh-Merge · 7 Tube-Geometrie/Foliage-Cards/Wind · 8 Palette/Tag-Vektoren/Understory · 9 baum_karst + Busch.
        if (fresh) AnazhRealm._weltGeburt(m);
        if (fresh && !Number.isFinite(m.genVersion)) m.genVersion = AnazhRealm.GEN_VERSION;
        // Seed und Voxel-Boden heilt das EINE Heil jeder Welt (`_weltMetaHeil`, auch jede geladene); Journal-Eintrag nur
        // bei `!fresh` (geladene Welt verdichtet sich), die frische Welt schreibt nur „Ich erwache als <slug>".
        const warVoxel = m.voxelTerrain === true;
        AnazhRealm._weltMetaHeil(m);
        if (!warVoxel && !fresh && typeof this.journalAppend === "function") {
            this.journalAppend("genesis", ["journal.voxel-boden"], {
                worldId: m.worldId,
            });
        }
        if (fresh) {
            this.journalAppend("genesis", ["journal.erwache-als", { welt: m.slug }], { worldId: m.worldId });
            // Ring 8: frische Welt im Index registrieren. Reload-Migration
            // (legacy single-key) ruft ensureWorldMeta nach Pre-Load auf;
            // dort ist worldId schon gesetzt und dieser Pfad bleibt aus.
            this.worldsIndexUpsert({
                worldId: m.worldId,
                slug: m.slug,
                bornAt: m.bornAt,
                lastPlayed: Date.now(),
            });
            try {
                localStorage.setItem("anazhRealmActiveWorld", m.worldId);
                this._aktivZeiger = m.worldId;
            } catch {
                // localStorage voll/blockiert: aktiver Welt-Zeiger bleibt aus,
                // nächster Reload startet wieder fresh. Kein Drama.
            }
        }
    }

    // ### Ring 8 — Multi-Welt-Verwaltung ###
    // localStorage: `anazhRealmWorlds` (Index) · `anazhRealmState_<worldId>` (Snapshot je Welt) ·
    // `anazhRealmActiveWorld` (aktive worldId); Legacy-Key `anazhRealmState` migriert einmalig.
    // Der Welt-Wechsel tauscht am Ort (`_weltWechsel`: die alte Welt geht ganz, `_weltAbschied`; die neue kommt an wie beim
    // Boot); was die Seite trägt, nennt `AnazhRealm.WELT_GRENZE`.

    worldStorageKey(worldId) {
        return `anazhRealmState_${worldId}`;
    }

    // gelesen ist gemerkt: der Boot liest den Zeiger, und schon der erste Stand des Takts in dieser Welt darf warten (`_standSichern`;
    // ungemerkt ging er je Boot synchron und voll an den Faden: speicher.K2 je Ruf p95 7 ms, Radeon)
    activeWorldGet() {
        try {
            return (this._aktivZeiger = localStorage.getItem("anazhRealmActiveWorld") || null);
        } catch {
            return null;
        }
    }

    // Der Zeiger bewegt sich nie vor der Platte: ein ausstehender Stand des Takts geht vorher an den Faden.
    activeWorldSet(worldId) {
        if (worldId !== this._aktivZeiger) this._standNachholen();
        try {
            if (worldId) localStorage.setItem("anazhRealmActiveWorld", worldId);
            else localStorage.removeItem("anazhRealmActiveWorld");
            this._aktivZeiger = worldId || null; // gemerkt: saveState fragt den localStorage nicht je Stand
            return true;
        } catch {
            return false;
        }
    }

    worldsIndexLoad() {
        try {
            const raw = localStorage.getItem("anazhRealmWorlds");
            if (!raw) return [];
            const arr = JSON.parse(raw);
            return Array.isArray(arr) ? arr.filter((e) => e && typeof e.worldId === "string") : [];
        } catch {
            return [];
        }
    }

    worldsIndexSave(arr) {
        try {
            localStorage.setItem("anazhRealmWorlds", JSON.stringify(Array.isArray(arr) ? arr : []));
            return true;
        } catch {
            return false;
        }
    }

    // Idempotent: legt einen Eintrag an oder aktualisiert slug/lastPlayed.
    // Felder bornAt/parentWorlds/visibility nur beim Neu-Anlegen setzen,
    // sonst würde ein Save später ein verändertes bornAt überschreiben.
    worldsIndexUpsert(meta) {
        if (!meta || typeof meta.worldId !== "string") return false;
        const idx = this.worldsIndexLoad();
        const existing = idx.find((e) => e.worldId === meta.worldId);
        if (existing) {
            if (typeof meta.slug === "string" && meta.slug) existing.slug = meta.slug;
            if (Number.isFinite(meta.lastPlayed)) existing.lastPlayed = meta.lastPlayed;
        } else {
            idx.push({
                worldId: meta.worldId,
                slug: meta.slug || "",
                bornAt: Number.isFinite(meta.bornAt) ? meta.bornAt : Date.now(),
                lastPlayed: Number.isFinite(meta.lastPlayed) ? meta.lastPlayed : Date.now(),
            });
        }
        return this.worldsIndexSave(idx);
    }

    worldsIndexRemove(worldId) {
        const idx = this.worldsIndexLoad();
        const filtered = idx.filter((e) => e.worldId !== worldId);
        if (filtered.length === idx.length) return false;
        return this.worldsIndexSave(filtered);
    }

    // Liest die worldMeta der aktiven Welt AUS DEM SAVE ohne vollen loadState() — muss in init() vor
    // ensureWorldMeta laufen, sonst feuert der Frisch-Welt-Pfad (UUID + Genesis-Eintrag) für eine
    // existierende Welt. Rein lesend. DER PLATZ IST DIE IDENTITÄT: liegt auf dem Platz der aktiven Welt ein Save ohne
    // worldId oder ohne worldMeta (ein Legacy-Save, ein Bruchstück, abgelegt vor der Tür `_weltBetreten`), ist er die Welt
    // dieses Platzes. Sie fragt DIESELBE Rettungs-Kette wie loadState (`_weltRettungsKette`: IndexedDB ⇄ Abbild → .bak) —
    // bis 10.10. las sie nur den Platz, und ensureWorldMeta vergab einer Welt, die korrupt mit gültigem .bak oder nur in
    // IndexedDB lag, eine neue Id samt Aktiv-Zeiger, bevor loadState retten konnte. Findet die Kette nichts, merkt sie den
    // Befund (`_bootLeer`): die frische Welt erwacht LAUT (init).
    _preloadActiveWorldMeta() {
        this._bootLeer = null;
        if (!this.activeWorldGet() && !this._migrateLegacySingleWorld()) {
            this._bootLeer = { id: null, befund: [{ art: "kein-zeiger" }, { art: "kein-legacy" }] };
            return false;
        }
        const id = this.activeWorldGet();
        const fund = this._weltRettungsKette(id, this._idbVorlage(id));
        if (!fund.state) {
            this._bootLeer = { id, befund: fund.befund };
            return false;
        }
        const wm = fund.state.worldMeta && typeof fund.state.worldMeta === "object" ? fund.state.worldMeta : {};
        this.state.worldMeta = this._weltMetaWechsel(wm, { ...this.state.worldMeta, worldId: id });
        return true;
    }

    // DIE RETTUNGS-KETTE DES SPEICHERS (EINE, feste Reihenfolge), Leser: die Vorlade des Boots und loadState. Für die Welt
    // `id`: (1) IndexedDB, wenn ihr Stempel nicht älter ist als der des Platzes (die Tür und das Verlassen stempeln Platz und
    // IndexedDB gleich, der Index trägt lastPlayed; jeder Stand der lebenden Welt ist jünger); (2) sonst der Platz im
    // localStorage (eine Tür legte die Welt ab, oder IndexedDB fehlt); (3) sonst der .bak der Transaktion (ein Stand zurück).
    // Der localStorage schreibt verzögert (Chromium ≥ 5 s) — nach einem harten Tod ist er oft leer oder älter, IndexedDB nie halb. `idb` = {state, at, bak} des Boot-Vorlaufs oder null.
    // Liefert {state, quelle, befund} — state null nur, wenn alle leer oder unlesbar sind, der Befund nennt jedes Glied; jeder Stand
    // in der Form des Objekts (`_standNormal` beim Lesen: ein Bruch der kompakten Edits ist ein korruptes Glied). Der Befund ist
    // STRUKTUR ({ art, glied, fehler }, spielgang.K5): sein Satz entsteht erst beim Zeigen aus der Tafel (`_befundText`), das
    // Urteil liest `art` — nie den Text.
    _weltRettungsKette(id, idb) {
        const befund = [];
        const lies = (roh, glied) => {
            if (roh == null) {
                befund.push({ art: "leer", glied });
                return null;
            }
            try {
                const s = JSON.parse(roh);
                if (s && typeof s === "object") return this._standNormal(s);
                befund.push({ art: "unlesbar", glied });
            } catch (e) {
                befund.push({ art: "korrupt", glied, fehler: e.message });
            }
            return null;
        };
        let ls = null;
        try {
            ls = localStorage.getItem(this.worldStorageKey(id));
        } catch (e) {
            befund.push({ art: "nicht-lesbar", glied: "localStorage", fehler: e.message });
        }
        const eintrag = this.worldsIndexLoad().find((w) => w && w.worldId === id);
        const lsAt = eintrag && Number.isFinite(eintrag.lastPlayed) ? eintrag.lastPlayed : 0;
        if (idb && idb.state && (ls == null || idb.at >= lsAt))
            return { state: idb.state, quelle: "IndexedDB", befund };
        if (idb && !idb.state && idb.kaputt !== "leer")
            befund.push({ art: "korrupt", glied: "IndexedDB", fehler: String(idb.kaputt) });
        const platz = lies(ls, "platz");
        if (platz) return { state: platz, quelle: "Platz", befund };
        if (idb && idb.state) return { state: idb.state, quelle: "IndexedDB", befund };
        if (idb && idb.bak && idb.bak.state) return { state: idb.bak.state, quelle: ".bak (ein Stand zurück)", befund };
        befund.push(
            !idb
                ? { art: "leer", glied: "IndexedDB" }
                : idb.bak && idb.bak.kaputt !== "leer"
                  ? { art: "bak", fehler: String(idb.bak.kaputt) }
                  : { art: "leer", glied: ".bak" }
        );
        return { state: null, quelle: null, befund };
    }

    // DER SATZ EINES BEFUNDS (spielgang.K5): die Glieder der Rettungs-Kette aus der Tafel; `fehler` ist die Meldung des Browsers
    _befundText(befund) {
        return AnazhRealm._tIn("de", "speicher.befund.liste", { liste: this._befundZeilen(befund) });
    }
    // der Befund als Zeilen der Tafel (eine Liste: sie wechselt mit der Sprache, wo sie im Chat steht)
    _befundZeilen(befund) {
        const glied = (g) => (g === "platz" ? ["speicher.befund.platz"] : g);
        // je Art des Befunds ihre Zeile als Schlüssel (die Arten sind eine geschlossene Menge — gate:sprache K liest jede)
        const zeile = {
            "kein-zeiger": "speicher.befund.kein-zeiger",
            "kein-legacy": "speicher.befund.kein-legacy",
            leer: "speicher.befund.leer",
            unlesbar: "speicher.befund.unlesbar",
            korrupt: "speicher.befund.korrupt",
            "nicht-lesbar": "speicher.befund.nicht-lesbar",
            bak: "speicher.befund.bak",
        };
        return befund.map((b) => [zeile[b.art], { glied: glied(b.glied || ""), fehler: String(b.fehler || "") }]);
    }

    // Der IndexedDB-Stand des Boot-Vorlaufs für die Welt `id` (nur lesen; loadState verbraucht ihn).
    _idbVorlage(id) {
        const pre = this._idbPreloadedState;
        return pre && pre.worldId === id ? pre : null;
    }

    // Einmalige Migration des Single-Keys `anazhRealmState` → worldId, Multi-Key, Index, aktiv;
    // der alte Key wird gelöscht (kein doppelter Pfad). true = migriert.
    _migrateLegacySingleWorld() {
        try {
            const legacy = localStorage.getItem("anazhRealmState");
            if (!legacy) return false;
            const parsed = JSON.parse(legacy);
            if (!parsed || typeof parsed !== "object") return false;
            // worldId entscheiden: Save hat eine, oder wir generieren eine.
            let worldId = parsed.worldMeta && parsed.worldMeta.worldId;
            if (!worldId) {
                worldId = AnazhRealm._neueWeltId();
                parsed.worldMeta = { ...(parsed.worldMeta || {}), worldId };
            }
            // die EINE Ablage (mit Probe); der alte Key fällt erst, wenn die Welt sicher auf ihrem Platz liegt
            const ab = this._weltAblegen(parsed);
            if (!ab.ok) {
                this.log(`Welt-Migration: Ablage fehlgeschlagen (${ab.reason}) — der alte Save bleibt.`, "ERROR");
                return false;
            }
            localStorage.removeItem("anazhRealmState");
            this.log(
                `Welt-Migration: alter Single-Welt-Save → Multi-Welt-Index (worldId=${worldId.slice(0, 8)}…)`,
                "INFO"
            );
            return true;
        } catch (err) {
            this.log(`Welt-Migration fehlgeschlagen: ${err.message}`, "ERROR");
            return false;
        }
    }

    // Generator-Helfer: ein frischer worldMeta-Block (UUID + slug + bornAt), jeder Aufruf eine neue ID. Rufer: createNewWorld, das
    // Welt-Tor, die Reise. DIE SAAT IST EINE EINGABE (saat-im-lauf): nennt der Schöpfer sie (`saat`, „neue welt saat <Saat>“), wächst
    // die Welt aus ihr — dieselbe Saat, dieselbe Welt; ohne sie würfelt die Geburt. Eine Saat, die kein Wort ist, WIRFT beim Namen.
    _generateFreshWorldMeta(slug, saat = null) {
        // ein Wort: Buchstaben, Ziffern und . : @ ~ - (die Ort-Saat der Reise trägt @ und ~, gelaende-core `ortSaat`)
        if (saat != null && !/^[\w.:@~-]{1,64}$/.test(saat)) throw new Error(`Die Saat „${saat}“ ist kein Wort`);
        const worldId = AnazhRealm._neueWeltId();
        let finalSlug = (slug || "")
            .toString()
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, "");
        if (!finalSlug) {
            const adjectives = ["still", "weite", "klare", "dunkle", "warme", "leise", "wache"];
            const nouns = ["aue", "feld", "ufer", "saum", "weiher", "halde", "hain"];
            const a = adjectives[Math.floor(Math.random() * adjectives.length)];
            const n = nouns[Math.floor(Math.random() * nouns.length)];
            finalSlug = `${a}-${n}`;
        }
        // Slug-Eindeutigkeit: wenn ein Index-Eintrag denselben slug hat, hängen wir `-2`/`-3`/… an, bis frei.
        const usedSlugs = new Set(this.worldsIndexLoad().map((e) => e.slug));
        if (usedSlugs.has(finalSlug)) {
            let n = 2;
            while (usedSlugs.has(`${finalSlug}-${n}`)) n++;
            finalSlug = `${finalSlug}-${n}`;
        }
        // Jede neue Welt trägt ihre Saat (die genannte, sonst UUID-Fragment + Zufall), persistiert und konstant für ihr Leben.
        const seed = saat ?? `w-${worldId.replace(/-/g, "").slice(0, 12)}-${Math.random().toString(36).slice(2, 8)}`;
        // Jede NEUE Welt wird mit der heutigen Genese-Version geboren; bestehende Welten (Feld fehlt → 1)
        // behalten ihr Gesicht (Genese ist Welt-Identität). Der Varianten-Pool (variantSeed[]) ist
        // Genese-Konstante: je Art eine Zeile, gepinnt beim ersten Wuchs der Art (_variantSeedsFor).
        const [genVersion, bornAt] = [AnazhRealm.GEN_VERSION, Date.now()];
        return AnazhRealm._weltGeburt({ worldId, slug: finalSlug, bornAt, seed, genVersion, variantSeed: {} });
    }

    // Snapshot einer leeren Welt mit gegebenem worldMeta (optional mit Player-Snapshot für „Person
    // übernehmen"). Wird vor dem Wechsel geschrieben — die Ankunft findet einen gültigen Per-Welt-Save.
    _buildEmptyWorldSnapshot(worldMeta, inheritPlayer) {
        const alt = this.state.worldMeta || {};
        const snap = {
            // playerPosition:null markiert „Welt VOR ihrem Erst-Spawn": terrainEverGenerated bleibt false,
            // generateTerrainWithParameters fährt den echten Erst-Spawn (offener Punkt + Genesis-Plattform).
            // Nie eine Default-Position setzen — sonst keine Plattform und der Spieler fällt in den Boden.
            playerPosition: null,
            knowledgeBase: [],
            version: this.state.currentVersion || "7.71",
            selfAwareness: { components: [], weaknesses: [] },
            creatures: [],
            creatureEmotions: [],
            terrainSteepness: 1.0,
            terrainBaseHeight: globalThis.__gelaendeCore.GRUND.basis, // der Grund einer frisch geborenen Welt (Kern)
            weather: "sunny",
            // Eine neue Welt ist eigenständig: sie erbt von der alten NUR die Wahl des Schöpfers (die Positiv-Liste
            // `AnazhRealm.WELT_GRENZE.geburt`: visibility, creator), nie ihre Identität — keine parentWorlds (Fusion: Ring
            // 10), keinen Makro-Anker, keine Edits, keine Dorf-Zellen, keine Ring- und Vorschau-Stempel, kein Erbgut. Bis
            // 09.10. spreizte sie das GANZE worldMeta der alten Welt: die neue trug deren Anker und Krater und bekam nie
            // einen Portal-Ring, keine Vorschauen und kein Start-Dorf (deren Stempel standen schon; Playtest Ring 8: geerbte
            // Felder 0, gate:weltgrenze Weg „geburt").
            worldMeta: {
                ...Object.fromEntries(AnazhRealm.WELT_GRENZE.geburt.map((k) => [k, alt[k]])),
                ...worldMeta,
                parentWorlds: [],
                // Der Welt-Strom beginnt neu (`_bauSame`: der Zähler ist das Gedächtnis DIESER Welt).
                bauSame: {},
                // Kein `chunkDeltas`-Feld mehr (Welt-Mods wirken im 3D-Voxel-Feld); das Schema bleibt
                // 10.5-chunk-delta-v1 (kein Bump für eine Feld-Löschung).
                schemaVersion: "10.5-chunk-delta-v1",
                // Welle 6.C2: jede neue Welt startet im frieden-Modus —
                // Erstbegegnung soll nicht hostil sein. Wer pfad/schöpfer
                // will, schaltet bewusst über setze modus oder UI.
                gameMode: "frieden",
            },
            dslAbilities: [],
            dslHistory: [],
            playerPathBuckets: null,
            // Genesis-Eintrag gleich beim Anlegen mitschreiben (nach dem Wechsel setzt ensureWorldMeta ihn
            // nicht mehr, worldId steht schon im Save); der „genesis"-Schlüssel in seen verhindert Duplikate.
            worldJournal: {
                entries: [
                    {
                        id: 1,
                        at: Date.now(),
                        type: "genesis",
                        t: ["journal.erwache-als", { welt: worldMeta.slug }],
                        ctx: {
                            worldId: worldMeta.worldId,
                            seed: AnazhRealm._saatVon(worldMeta),
                            inheritedPlayer: !!inheritPlayer,
                        },
                    },
                ],
                seen: { genesis: true },
            },
            playerEmotions: { joy: 0, awe: 0, sorrow: 0, hope: 0, peace: 0, chaos: 0 },
            playerSoul: "human",
            playerTools: [],
            architectures: [],
            blueprints: [],
            tools: [],
            materials: [],
            hotbar: [],
        };
        if (inheritPlayer) {
            // Person-Übernahme: Werkzeug-Besitz + Seele werden mitgenommen,
            // aber Pfad-Buckets, Emotionen, Journal bleiben welt-spezifisch
            // (eine andere Welt = ein neues Gemüt, eine neue Geschichte).
            snap.playerSoul = this.state.player.soul || "human";
            snap.playerTools = Array.isArray(this.state.player.tools) ? [...this.state.player.tools] : [];
            // Eigene (nicht-builtIn) Materialien + Werkzeuge wandern mit — sie gehören dem Spieler-Schöpfer,
            // nicht der Welt. Dieselbe EINE Serialize-Quelle wie buildStateSnapshot.
            snap.materials = Object.values(this.state.materials || {})
                .filter((m) => m && !m.builtIn)
                .map((m) => this._serializeMaterial(m));
            snap.tools = Object.values(this.state.tools || {})
                .filter((t) => t && !t.builtIn)
                .map((t) => this._serializeTool(t));
            // Eigene Baupläne wandern mit, nur über _serializeBlueprint (Portal-Rolle + Signatur); der Gang ist ein Generator, in EINEM
            // Zug getrieben (`_standZug` — 05.11.–16.11. reiste er ungetrieben als `{}`, die Person verlor ihre Baupläne).
            snap.blueprints = this._standZug(
                this._bauplaeneDesStands(null, new Set(snap.tools.map((t) => t.sourceBlueprint).filter(Boolean)))
            ).map((bp) => this._serializeBlueprint(bp));
        }
        return snap;
    }

    // Neue Welt anlegen, schreiben, aktiv setzen. reload standardmäßig aus (Tests prüfen die
    // Daten-Schicht); mit `reload` läuft der Welt-Wechsel `_weltWechsel` (Sperre, Zeiger, Tausch am Ort); `saat` die Saat der Welt.
    createNewWorld({ slug = null, inheritPlayer = false, reload = false, role = "solo", saat = null } = {}) {
        // Aktuelle Welt zuerst sichern, sonst geht der Stand verloren.
        if (this.state.worldMeta && this.state.worldMeta.worldId) {
            try {
                this.saveState();
            } catch (err) {
                this.log(`Save vor New-World fehlgeschlagen: ${err.message}`, "WARN");
            }
        }
        const meta = this._generateFreshWorldMeta(slug, saat);
        const snap = this._buildEmptyWorldSnapshot(meta, inheritPlayer);
        // Ring 11.5: Rolle in worldMeta einsetzen (default "solo"). Bei
        // "host"/"guest" startet die Ankunft automatisch Multi-User-Sync (`_weltAnschluss`).
        if (role === "host" || role === "guest") {
            snap.worldMeta.role = role;
        }
        // Voxel ist permanent: das Flag IMMER explizit setzen — nie auf den
        // `_buildEmptyWorldSnapshot`-Spread verlassen (bräche leise bei einer Init-Änderung).
        snap.worldMeta.voxelTerrain = true;
        const ab = this._weltAblegen(snap);
        if (!ab.ok) {
            this.log(`Neue Welt konnte nicht geschrieben werden: ${ab.reason}`, "ERROR");
            return null;
        }
        this.log(
            `Neue Welt erschaffen: ${meta.slug} (${meta.worldId.slice(0, 8)}…, inheritPlayer=${inheritPlayer})`,
            "INFO"
        );
        if (reload) this._weltWechsel(meta.worldId);
        return meta.worldId;
    }

    // Wechsel zu einer existierenden Welt. Sichert aktuelle, setzt aktiv,
    // mit `reload` der Welt-Wechsel (am Ort). Gibt false zurück, wenn die Ziel-Welt nicht im
    // Speicher existiert (Index-Eintrag ohne Save-Datei wäre ein Bug).
    switchToWorld(worldId, { reload = false } = {}) {
        if (!worldId || typeof worldId !== "string") return false;
        if (worldId === (this.state.worldMeta && this.state.worldMeta.worldId)) {
            // Bereits aktiv, kein Wechsel nötig.
            return true;
        }
        const targetRaw = localStorage.getItem(this.worldStorageKey(worldId));
        if (!targetRaw) {
            this.log(`Welt-Wechsel verweigert: kein Save für ${worldId.slice(0, 8)}…`, "ERROR");
            return false;
        }
        // Aktuelle Welt sichern.
        if (this.state.worldMeta && this.state.worldMeta.worldId) {
            try {
                this.saveState();
            } catch (err) {
                this.log(`Save vor Welt-Wechsel fehlgeschlagen: ${err.message}`, "WARN");
            }
        }
        // lastPlayed ist der Stempel des Platzes (die Rettungs-Kette wählt an ihm) — das Verlassen einer Welt setzt ihn.
        this.activeWorldSet(worldId);
        this.log(`Welt-Wechsel: aktiv ist nun ${worldId.slice(0, 8)}…`, "INFO");
        if (reload) this._weltWechsel(worldId);
        return true;
    }

    // Welt löschen. Aktuelle Welt darf nicht gelöscht werden — der Spieler
    // muss erst wechseln. Save-Datei + Index-Eintrag werden entfernt.
    deleteWorld(worldId) {
        if (!worldId || typeof worldId !== "string") return false;
        if (worldId === (this.state.worldMeta && this.state.worldMeta.worldId)) {
            this.log("Welt-Löschung verweigert: aktive Welt kann nicht gelöscht werden.", "WARN");
            return false;
        }
        try {
            localStorage.removeItem(this.worldStorageKey(worldId));
        } catch {
            // ignorieren — Index trotzdem bereinigen, damit der UI-Picker stimmt.
        }
        // V18.151 (Faden #6) — auch die IndexedDB-Heimat der Welt räumen (der Speicher-Faden, ihr EINER Schreiber).
        this._speicherAuftrag({ op: "loeschen", welt: worldId }, [], false);
        this.worldsIndexRemove(worldId);
        this.log(`Welt gelöscht: ${worldId.slice(0, 8)}…`, "INFO");
        return true;
    }

    // ### Persistenz ###

    // `_serializeBlueprint` + `_deserializeBlueprint` sind die EINE Quelle des persistenten Bauplan-
    // Feld-Satzes (Snapshot, loadState, Welt-Wechsel) — jede Eigenschaft ist ein Ein-Stellen-Edit.
    // `_carryUnknown`: unbekannte Felder überleben jeden Round-Trip (must-preserve). knownKeys = ALLE
    // explizit behandelten Schlüssel (auch sanitisierte — nie Umgehung einer Wand); Werte als JSON-
    // Klon, Größen-Wand 8 KiB/Feld (Schutz der localStorage-Quota).
    _carryUnknown(src, dst, knownKeys) {
        if (!src || typeof src !== "object" || !dst || typeof dst !== "object") return dst;
        const known = knownKeys instanceof Set ? knownKeys : new Set(knownKeys);
        for (const k of Object.keys(src)) {
            if (known.has(k)) continue;
            try {
                const json = JSON.stringify(src[k]);
                if (typeof json !== "string" || json.length > AnazhRealm.TAILLE_UNKNOWN_FIELD_MAX) continue;
                dst[k] = JSON.parse(json);
            } catch {
                /* nicht-serialisierbar (Zyklus/Funktion) → fällt still */
            }
        }
        return dst;
    }

    // Der EINE Material-Serialize (Snapshot + Welt-Wechsel-Mitnahme): das ganze tags-Objekt (auch
    // fremde/künftige Tag-Achsen) + Unbekanntes via _carryUnknown.
    _serializeMaterial(m) {
        const out = {
            name: m.name,
            label: m.label || m.name,
            color: m.color,
            tags: { ...m.tags },
        };
        this._carryUnknown(m, out, AnazhRealm.MATERIAL_KNOWN_KEYS);
        return out;
    }

    // Ω2 — der EINE Tool-Serialize (gleiche Verdichtung). isMachine + künftige
    // Felder reisen via _carryUnknown (starben vorher im fixen Satz).
    _serializeTool(t) {
        const out = {
            name: t.name,
            // ein Name aus der Tafel reist als sein Schlüssel (`etikett`), nie als aufgelöster Text (spielgang.K5)
            ...(Array.isArray(t.etikett) ? { etikett: t.etikett } : { label: t.label }),
            opClass: t.opClass,
            opName: t.opName,
            precisionCap: t.precisionCap,
            sourceBlueprint: t.sourceBlueprint || null,
        };
        this._carryUnknown(t, out, AnazhRealm.TOOL_KNOWN_KEYS);
        return out;
    }

    // DIE EIGENEN BAUPLÄNE EINES STANDS: jeder ohne builtIn — außer der Art des Buchs, die noch ihre Geburt ist und auf die keiner
    // zeigt (`bezug`: die Namen, die der Stand nennt). DIE WELT IST EINE FUNKTION, KEIN SACK (Gebot 7): ein Auto-Bauplan
    // (`_foundryAutoSpecies`) ist die Geburt seiner Buch-Zeile (`_autoArtGeburt`), jeder Boot gebiert ihn neu, sobald das Buch
    // kommt. Bis w8-snapshot-schlank reiste jede Art: an der Playtest-Welt trugen 125 Arten 154 082 von 262 028 B des Stands (59 %),
    // der Pin der Welt (`pinCurrentWorld`, 256 KiB) hatte 116 B Luft. IN SCHRITTEN (speicher.K2#2): je vier Baupläne ein Schritt samt
    // seinem Werk (das Urteil der Geburt zählt seins, `_bauplanAusBuch`) — die Menge der Playtest-Welt (196 Baupläne) kostete als
    // EIN Schritt 0,29 ms. `K` der Kontext des Stands, `bezug` ohne Stand (die Geburt mit der Person). → (am Ende) die Baupläne
    *_bauplaeneDesStands(K, bezug = null) {
        bezug ||= yield* this._standBezug(K);
        const S = this._speicher || { werk: 0 };
        const out = [];
        let i = 0;
        for (const bp of Object.values(this.state.blueprints || {})) {
            if (bp && !bp.builtIn && (bezug.has(bp.name) || !this._bauplanAusBuch(bp))) out.push(bp);
            S.werk += 0.3;
            if (++i % 4 === 0) yield;
        }
        return out;
    }

    // Ist der Bauplan die unveränderte Geburt seiner Buch-Zeile? Geurteilt am serialisierten Bauplan gegen die serialisierte Geburt
    // (die Werkstatt, die Schmiede, der Verschleiß ändern ihn — dann reist er), gemerkt an seiner Marke (`_bauplanMarke`) und am
    // Buch. Ohne Buch (ein Stand vor der Ankunft) ist die Geburt unbekannt: er reist.
    _bauplanAusBuch(bp) {
        const buch = this._foundry && this._foundry.recipes;
        if (typeof bp._foundryAutoSpecies !== "string" || !buch) return false;
        const marke = this._bauplanMarke(bp);
        const memo = this._bauplanBuchMemo || (this._bauplanBuchMemo = new WeakMap());
        const m = memo.get(bp);
        if (m && m.buch === buch && m.marke.length === marke.length && m.marke.every((v, i) => v === marke[i]))
            return m.frei;
        const geburt = this._bauplanGeburt(bp);
        const json = geburt ? JSON.stringify(this._serializeBlueprint(bp)) : "";
        const frei = !!geburt && json === JSON.stringify(this._serializeBlueprint(geburt));
        memo.set(bp, { buch, marke, frei });
        // das Werk des Urteils (der Gang der Baupläne zählt es, `_bauplaeneDesStands`): die Geburt und zwei Serialisierungen
        if (this._speicher) this._speicher.werk += 8 + json.length / 64;
        return frei;
    }

    // DIE GEBURT IST IHR EIGENES URTEIL (speicher.K2#2): ein Bauplan, den das Buch eben gebar (`_foundryAutoRegisterSpecies`), ist
    // seine Geburt — gemerkt an seiner Marke und am Buch, bis die Werkstatt, die Schmiede oder der Verschleiß ihn regen. Bis
    // speicher-takt urteilte der erste Stand nach dem Buch jede Art neu (die Geburt und zwei Serialisierungen, 0,1–0,4 ms je Art;
    // die Playtest-Welt: 196 Baupläne, der erste Stand nach dem Boot 10,3 s im Gang, gate:persistence (T) 12–16 s alt).
    _bauplanGeboren(bp) {
        const buch = this._foundry && this._foundry.recipes;
        if (!buch || !this._bauplanGeburt(bp, false)) return;
        const memo = this._bauplanBuchMemo || (this._bauplanBuchMemo = new WeakMap());
        memo.set(bp, { buch, marke: this._bauplanMarke(bp), frei: true });
    }

    // Die Geburt eines Auto-Bauplans: seine Buch-Zeile unter ihrer Policy (`_autoArtGeburt`) → ein frischer Bauplan, oder null
    // (kein Buch, keine Art des Buchs, eine gewachsene Art); `bauen` false → nur, ob er eine Geburt hat
    _bauplanGeburt(bp, bauen = true) {
        const id = bp && bp._foundryAutoSpecies;
        const rec = typeof id === "string" && this._foundry && this._foundry.recipes ? this._foundry.recipes[id] : null;
        const pol = rec && AnazhRealm.KIND_POLICY[rec.kind];
        if (!pol || pol.grown || pol.prefix + id !== bp.name) return null;
        return bauen ? this._autoArtGeburt(id, rec, pol) : true;
    }

    // Die Marke eines Bauplans (gleiche Marke, gleiches JSON): jedes eigene Feld (auch das Unbekannte, das `_carryUnknown` trägt),
    // die Länge seiner Teile und Verbindungen, die Felder des Tor-Ziels und des Geräts und der jüngste Schritt seines Edit-Verlaufs
    // (`_recordBlueprintEdit` geht jedem Teile-Edit voraus).
    _bauplanMarke(bp) {
        const m = Object.values(bp);
        const pm = bp.portalMeta;
        const h = this.state.blueprintEditHistory && this.state.blueprintEditHistory[bp.name];
        m.push(Object.keys(bp).length, h && h.undo.length ? h.undo[h.undo.length - 1] : null);
        if (Array.isArray(bp.parts)) m.push(bp.parts.length);
        if (Array.isArray(bp.connections)) m.push(bp.connections.length);
        if (pm && typeof pm === "object") m.push(...Object.values(pm));
        if (bp.toolMeta && typeof bp.toolMeta === "object") m.push(...Object.values(bp.toolMeta));
        return m;
    }

    // DIE NAMEN, AUF DIE DER STAND ZEIGT: das Laden kommt vor dem Buch (`_foundryWirtSteht` folgt `loadState`) und baut die Bauten,
    // füllt Inventar, Gurt und Hand, rüstet die Wesen und bettet Teile — ein Bauplan, den einer davon nennt, reist auch als Geburt
    // (sonst fiele das Studio-Haus beim Reload mit kaltem Buch, gate:persistence K). `K` der Kontext des Stands. In Schritten
    // je 32 Bauten, Wesen und Baupläne (`_bauplaeneDesStands`). → (am Ende) die Namen
    *_standBezug(K) {
        const st = this.state;
        const S = this._speicher || { werk: 0 };
        const b = new Set();
        let i = 0;
        const schritt = () => ++i % 32 === 0 && (S.werk += 1) > 0;
        for (const a of K.bauten) if ((b.add(a.type), schritt())) yield;
        const pl = st.player || {};
        for (const s of pl.inventory || AnazhRealm.STAND_LEER) if (s && s.blueprintName) b.add(s.blueprintName);
        for (const n of st.hotbar || AnazhRealm.STAND_LEER) if (n) b.add(n);
        if (pl.equipped) for (const n of Object.values(pl.equipped)) if (typeof n === "string") b.add(n);
        for (const c of st.creatures || AnazhRealm.STAND_LEER) {
            const e = c && c.userData && c.userData.equipped;
            if (e && typeof e.armor === "string") b.add(e.armor);
            if (schritt()) yield;
        }
        for (const t of Object.values(st.tools || {})) if (t && t.sourceBlueprint) b.add(t.sourceBlueprint);
        for (const bp of Object.values(st.blueprints || {})) {
            if (bp && !bp.builtIn && !bp._foundryAutoSpecies && Array.isArray(bp.parts))
                for (const p of bp.parts) if (p && p.shape === "blueprint" && p.refName) b.add(p.refName);
            if (schritt()) yield;
        }
        return b;
    }

    // DER BUILT-IN-BAUPLAN EINER VERKÖRPERTEN SEELE: `bp_<name>` ist die Abschrift des Bauplans `name`
    // (`applyPlayerSoulFromBlueprint`); ist er ein Built-in (die Körper der Tafel, nie editierbar), trägt das Gesetz ihre Teile.
    // → der Bauplan oder null
    _seelenGesetz(k) {
        const bp = /^bp_/.test(k) && this.state.blueprints && this.state.blueprints[k.slice(3)];
        return bp && bp.builtIn && Array.isArray(bp.parts) ? bp : null;
    }

    // Serialisiert einen Bauplan in ein JSON-taugliches Objekt. Reine
    // Transformation (liest nur bp.*); der Aufrufer filtert die Built-ins
    // (sie entstehen je Init aus _defaultBlueprints()).
    _serializeBlueprint(bp) {
        // ein Name aus der Tafel reist als sein Schlüssel (`etikett`), nie zusätzlich als aufgelöster Text (spielgang.K5)
        const out = {
            name: bp.name,
            ...(Array.isArray(bp.etikett) ? { etikett: bp.etikett } : { label: bp.label || bp.name }),
            parts: Array.isArray(bp.parts)
                ? JSON.parse(JSON.stringify(bp.parts.map((p) => this._teilMigriert(p))))
                : [],
            connections: Array.isArray(bp.connections) ? JSON.parse(JSON.stringify(bp.connections)) : [],
        };
        if (bp.role === "tool" && bp.toolMeta) {
            out.role = "tool";
            out.toolMeta = { opName: bp.toolMeta.opName, opClass: bp.toolMeta.opClass };
        }
        // S3-B (kampf-plan §11.7) — die Schmiede-Qualität reist mit: ein geschmiedetes Gerät bleibt
        // geschmiedet (forgedPrecision gesetzt) über den Reload → der Werk-Akt wird nicht beim Laden
        // entwertet, der Gebrauch bleibt frei (sonst müsste man nach jedem Reload neu schmieden/zahlen).
        if (Number.isFinite(bp.forgedPrecision)) out.forgedPrecision = bp.forgedPrecision;
        // Der wear-Stand reist mit (sonst startete jedes geladene Gerät bei wear=1 → Katalysator-Lücke).
        // Nur wenn gesetzt und < 1 — alte Saves ohne wear bleiben klein.
        if (Number.isFinite(bp.wear) && bp.wear < 1) out.wear = Math.max(0, Math.min(1, bp.wear));
        // Die Waffen-Rolle reist mit (sonst verlöre eine geschmiedete Waffe Rolle + Equip-Bindung). Kein
        // Meta — das Profil emergiert aus den Parts.
        if (bp.role === "weapon") {
            out.role = "weapon";
            if (bp.roleManual) out.roleManual = true;
        }
        // Portal-Bauplan: Rolle + portalMeta (das Welt-Ziel) müssen mitreisen, sonst fällt ein geholtes
        // Portal auf die Skelett-Welt zurück und klebt als _isMoveable am Körper. roleManual schützt die
        // Rolle vor der Emergenz.
        if (bp.role === "portal" && bp.portalMeta) {
            out.role = "portal";
            if (bp.roleManual) out.roleManual = true;
            out.portalMeta = {
                world: bp.portalMeta.world,
                label: bp.portalMeta.label,
                dsl: Array.isArray(bp.portalMeta.dsl) ? bp.portalMeta.dsl.slice() : null,
            };
            // KI-Übersetzer Phase 2 — die translatedWorldId muss mitreisen,
            // sonst verlöre ein geholtes Übersetzer-Portal beim Reload sein
            // Szenen-Ziel (V8.59-Lehre).
            if (bp.portalMeta.translatedWorldId) {
                out.portalMeta.translatedWorldId = bp.portalMeta.translatedWorldId;
            }
            // V8.70 — die Vertrauensstufe reist mit, sonst verlöre ein
            // geholtes Untrusted-Portal beim Reload seine null-origin-Sandbox.
            if (bp.portalMeta.trust) out.portalMeta.trust = bp.portalMeta.trust;
            // W17 Phase A — die Multiplayer-Marke reist mit, sonst verlöre
            // ein Multiplayer-Portal beim Reload den Transport-Shim.
            if (bp.portalMeta.multiplayer === true) out.portalMeta.multiplayer = true;
            // W17 Phase B-JS-Compute — der Server-Modus reist mit, sonst
            // verlöre ein js-compute-Portal beim Reload den Compute-Host-Pfad.
            if (bp.portalMeta.serverMode === "js-compute") {
                out.portalMeta.serverMode = "js-compute";
            }
            // W18-B — die Ko-Präsenz-Marke reist mit, sonst verlöre ein
            // Ko-Präsenz-Portal beim Reload die Pose-Injektion (V8.59-Lehre).
            if (bp.portalMeta.coPresence === true) out.portalMeta.coPresence = true;
            if (typeof bp.portalMeta.gesetz === "string") out.portalMeta.gesetz = bp.portalMeta.gesetz; // ultiversum.K1
        }
        // JEDE deklarierte Rolle reist (roleManual = Intent: Werkstatt-Designation · armor · consumable ·
        // soul · vehicle). Fremde Artefakte bleiben gesiebt: _admitForeignArtifact löscht roleManual und
        // re-derived (Ω3) — diese Reise gilt dem EIGENEN Save.
        if (bp.role && bp.roleManual === true) {
            if (!out.role) out.role = bp.role;
            out.roleManual = true;
        }
        // W13 Phase 2 — die Bauplan-Signatur reist mit dem Bauplan (Save,
        // Welt-Tor-Export, Recipe-Import, Fusion). Echtheit prüft
        // verifyBlueprintSignature beim Anzeigen.
        if (bp.signature && bp.authorPubKey) {
            out.signature = bp.signature;
            out.authorPubKey = bp.authorPubKey;
            if (bp.signedHash) out.signedHash = bp.signedHash;
            if (bp.signedAt) out.signedAt = bp.signedAt;
        }
        // Ω2 (taille-spec §1a/§2) — die R4-Herkunftskette reist mit (GEMESSEN
        // Ω0: sie starb im Save — der Rückruf konnte ein gespeichertes Artefakt
        // nur über authorPubKey treffen, nie über ein Ketten-Glied).
        const prov = this._sanitizeProvenance(bp.provenance);
        if (prov.length) out.provenance = prov;
        // Ω3(a) — die gereiste Autor-Behauptung (Metadatum) reist weiter.
        if (typeof bp.roleClaimed === "string" && bp.roleClaimed) out.roleClaimed = bp.roleClaimed;
        // PRÄGUNG-WELT — der Guss-Stempel des Bauplans reist EXPLIZIT (deklariertes
        // System-Feld, nicht via must-preserve): ein geprägtes Gerät bleibt geprägt
        // über den Reload (die Hand liest bp.studioOv — sonst Guss-Verlust beim Laden).
        if (bp.studioOv && typeof bp.studioOv === "object" && !Array.isArray(bp.studioOv)) {
            try {
                out.studioOv = JSON.parse(JSON.stringify(bp.studioOv));
            } catch (_e) {
                /* nicht-serialisierbar → fällt still (fail-closed) */
            }
        }
        // Ω2 — must-preserve: Unbekanntes überlebt den Round-Trip (EINE Quelle).
        this._carryUnknown(bp, out, AnazhRealm.BLUEPRINT_KNOWN_KEYS);
        return out;
    }

    // DIE TEIL-MIGRATION (die EINE, beide Richtungen des Speicher-Gesetzes): ein Teil ohne Stoff → „stein“, ohne opChain → die
    // Default-Kette. `_serializeBlueprint` schreibt, was `_deserializeBlueprint` herstellt — bis 30.10. migrierte nur das Laden, und
    // ein Bauplan, der ohne opChain geboren war (bank_sitzbank, leiter_podestleiter, blume_blume, gras_gras), kam nach jedem
    // Neuladen anders zurück: Radeon 30.10., die Grundstellung der Mess-Sitzung nach der Tür nannte `blueprints` abweichend
    // (4 von 70 eigenen Bauplänen, je `parts` + opChain hand_knap)
    _teilMigriert(p) {
        if (!p || typeof p !== "object") return p;
        const out = { ...p };
        if (typeof out.material !== "string" || !this.state.materials[out.material]) out.material = "stein";
        if (!Array.isArray(out.opChain) || out.opChain.length === 0) out.opChain = this._defaultPartOpChain();
        return out;
    }

    // Baut aus einem serialisierten Bauplan (Save / Welt-Tor / Mesh) den lebenden Eintrag: migriert
    // alte Parts (kein material → „stein", keine opChain → Default-Kette), sanitisiert Verbindungen,
    // portalMeta via _sanitizePortalMeta, prüft die Signatur strukturell. Liefert den Eintrag
    // (builtIn:false) oder null; die Registrierungs-Politik entscheidet der Aufrufer.
    _deserializeBlueprint(data) {
        if (!data || typeof data.name !== "string" || !Array.isArray(data.parts)) return null;
        // Welle 4 Phase 1+3 — Migration alter Parts: kein material → Default
        // „stein", keine opChain → Default-Kette. Sicheres Default, keine
        // Datenverluste.
        const migratedParts = data.parts.map((p) => this._teilMigriert(p));
        // Welle 5 A — connections sanitisieren beim Load.
        const validConnections = this.validateBlueprintConnections(data.connections || [], migratedParts.length);
        const restored = {
            name: data.name,
            label: data.label || data.name,
            builtIn: false,
            parts: migratedParts,
            connections: validConnections,
        };
        // S3-B — geschmiedet bleibt geschmiedet (Gegenstück zu _serializeBlueprint).
        if (Number.isFinite(data.forgedPrecision)) restored.forgedPrecision = data.forgedPrecision;
        // W5 (V18.192, R-031) — die Abnutzung reist mit; ein fehlendes Feld liest 1 (voll;
        // Migration: ein altes Save bekommt seine Werkzeuge frisch zurück, ehrlich).
        if (Number.isFinite(data.wear) && data.wear >= 0 && data.wear <= 1) restored.wear = data.wear;
        // Welle 5 C — role + toolMeta beim Load wiederherstellen.
        if (
            data.role === "tool" &&
            data.toolMeta &&
            AnazhRealm.TOOL_OP_CLASSES.has(data.toolMeta.opClass) &&
            AnazhRealm.TOOL_OP_NAME_PATTERN.test(String(data.toolMeta.opName || ""))
        ) {
            restored.role = "tool";
            restored.toolMeta = { opName: data.toolMeta.opName, opClass: data.toolMeta.opClass };
        }
        // V17.52 Kampf Phase B — die Waffen-Rolle wiederherstellen (Gegenstück zu
        // _serializeBlueprint). Die Parts tragen das Profil; roleManual schützt
        // die Rolle vor der Emergenz.
        if (data.role === "weapon") {
            restored.role = "weapon";
            if (data.roleManual === true) restored.roleManual = true;
        }
        // portalMeta läuft durch _sanitizePortalMeta (erzwingt einen same-origin worlds/-Pfad) — ein
        // manipulierter Save schmuggelt kein fremdes Origin ins Portal-iframe.
        if (data.role === "portal" && data.portalMeta && typeof data.portalMeta === "object") {
            restored.role = "portal";
            if (data.roleManual === true) restored.roleManual = true;
            restored.portalMeta = this._sanitizePortalMeta(data.portalMeta, restored.label);
        }
        // Gegenstück zur Serialize-Reise: JEDE deklarierte Rolle kehrt zurück, aber nur Register-bekannte
        // (kein Müll-String aus manipulierten Saves). Fremde Artefakte: _admitForeignArtifact löscht
        // roleManual danach (Ω3).
        if (
            !restored.role &&
            typeof data.role === "string" &&
            data.roleManual === true &&
            AnazhRealm.ROLE_SIGNATURES[data.role]
        ) {
            restored.role = data.role;
            restored.roleManual = true;
        }
        // Signatur nur strukturell prüfen (Hex-Form); die echte Verifikation macht
        // verifyBlueprintSignature beim Anzeigen (kaputt/gefälscht → „forged").
        if (
            typeof data.signature === "string" &&
            /^[0-9a-f]{2,256}$/i.test(data.signature) &&
            typeof data.authorPubKey === "string" &&
            /^[0-9a-f]{64}$/i.test(data.authorPubKey)
        ) {
            restored.signature = data.signature;
            restored.authorPubKey = data.authorPubKey;
            if (typeof data.signedHash === "string") restored.signedHash = data.signedHash;
            if (typeof data.signedAt === "number") restored.signedAt = data.signedAt;
        }
        // Herkunftskette wiederherstellen (gesäubert — die Hex-Wand gilt auch dem Save) + must-preserve:
        // _carryUnknown trägt NUR, was nicht im known-Satz steht (Sicherheits-Keys bleiben sanitisiert).
        const prov = this._sanitizeProvenance(data.provenance);
        if (prov.length) restored.provenance = prov;
        // Ω3(a) — die gereiste Autor-Behauptung (Metadatum, string-gewandet).
        if (typeof data.roleClaimed === "string" && data.roleClaimed) restored.roleClaimed = data.roleClaimed;
        // PRÄGUNG-WELT — der Guss-Stempel kehrt zurück (Gegenstück zu _serializeBlueprint):
        // NUR ein non-leeres plain object, tief kopiert + größen-bewacht (dieselbe
        // 8-KiB-Taille-Wand wie _carryUnknown — kein Save-/Peer-Riesenstempel).
        const stempel = AnazhRealm._stempelVon(data.studioOv);
        if (stempel) restored.studioOv = stempel;
        this._carryUnknown(data, restored, AnazhRealm.BLUEPRINT_KNOWN_KEYS);
        return AnazhRealm._etikett(restored); // der Name liest seinen Schlüssel in der Sprache von jetzt
    }

    // Der Stand als Objekt (Export, Fusion, Netz, Download): die Stand-Tafel ganz, `worldMeta.voxelEdits` als Liste.
    buildStateSnapshot() {
        const s = {};
        const K = { bauten: this._standBauten() };
        for (const [k, wert, art] of this._standTafel())
            if (k !== "voxelEdits") s[k] = art && art.liste ? art.liste(K).map(art.glied) : wert(false, K);
        return s;
    }

    // DIE WELT IST EINE FUNKTION, KEIN SACK (speicher.K3, Gebot 7): was Saat und Gesetz setzen (`_ausGesetz`: der Wurf des
    // Felds, die Promotion der Streu), rechnet jeder Boot neu — der Stand trägt Werke, Taten und Leben, nie den Weg. Bis
    // speicher-k3 trug er jeden Wurf: 5 km Wanderung in 30 min hoben 443 auf 16 781 Bauten, den Stand von 0,2 auf 5,2 MB.
    // Gemerkt an der Liste selbst, ihrer Länge und ihrem letzten Eintrag: der Bestand ändert sich nur durch `push` (die Geburt
    // `spawnArchitecture`), `splice` (der Abbau) und eine neue Liste (das Laden) — gleiche drei, gleicher Bestand, und
    // `_ausGesetz` steht vor der Geburt fest (der Filter über ~1 300 Einträge kostete kalt 0,5 ms je Sicherung).
    _standBauten() {
        const a = this.state.architectures || AnazhRealm.STAND_LEER;
        const m = this._standBautenMemo;
        if (m && m.liste === a && m.n === a.length && m.letzter === a[a.length - 1]) return m.bauten;
        // die Geburt hängt an: gleiche Liste, ihr alter letzter Eintrag an seiner Stelle — gefiltert wird nur das neue Ende
        const an = m && m.liste === a && m.n < a.length && a[m.n - 1] === m.letzter;
        this._standBautenMemo = {
            liste: a,
            n: a.length,
            letzter: a[a.length - 1],
            bauten: an ? m.bauten.concat(a.slice(m.n).filter((e) => !e._ausGesetz)) : a.filter((e) => !e._ausGesetz),
        };
        return this._standBautenMemo.bauten;
    }

    // DER ERDBAU ALS EIN STÜCK JSON (speicher.K2#2): je Ort seine Splats, ihr JSON gemerkt an ihrer Reihe — jeder Schreiber
    // (`_erdbauSetzen`, `_erdbauGrundFaellt`, `_erdbauOrtFaellt`, der Ort aus dem Faden, der Boden-Umzug) setzt eine neue Reihe
    // oder nimmt den Schlüssel, keiner ändert eine Reihe an ihrem Platz. Dieselben Bytes wie JSON.stringify des Ganzen; bis
    // speicher-takt serialisierte der Besen ihn je Runde ganz (die Playtest-Welt: 44 kB, 0,4 ms als EIN Glied). `e` der Erdbau
    // des Stands (ohne die Orte mit Gedächtnis). → { [STAND_ROH]: JSON } — dasselbe Objekt, solange Schlüssel und Reihen bleiben
    _erdbauStueck(e) {
        const M = this._erdbauJson || (this._erdbauJson = { reihen: new WeakMap(), zuletzt: [], stueck: null });
        const S = this._speicher || { werk: 0 };
        const keys = Object.keys(e);
        S.werk += keys.length / 8;
        const Z = M.zuletzt;
        if (M.stueck && Z.length === keys.length * 2 && keys.every((k, i) => Z[2 * i] === k && Z[2 * i + 1] === e[k]))
            return M.stueck;
        const [teile, zuletzt] = [[], []];
        let reihen = true;
        for (const k of keys) {
            const v = e[k];
            let j;
            if (Array.isArray(v)) {
                const m = M.reihen.get(v);
                if (m && m.n === v.length) j = m.json;
                else {
                    j = JSON.stringify(v);
                    M.reihen.set(v, { n: v.length, json: j });
                    S.werk += j.length / 128;
                }
            } else ((j = JSON.stringify(v)), (reihen = false));
            zuletzt.push(k, v);
            if (j !== undefined) teile.push(JSON.stringify(k) + ":" + j);
        }
        // ein Glied, das keine Reihe ist, kann sich an seinem Platz regen: dann gilt das Stück nur diesem Ruf
        M.zuletzt = reihen ? zuletzt : [];
        M.stueck = { [AnazhRealm.STAND_ROH]: "{" + teile.join(",") + "}" };
        return M.stueck;
    }

    // DIE STAND-TAFEL — die EINE Quelle des Feld-Satzes, in der Ordnung des Stands: je Feld [Schlüssel, Wert, Art].
    // `wert(stand, K)`: der Wert des Felds (`stand` = für den Speicher-Faden: die Edits reisen dort als eigener Teil
    // `voxelEdits`, kompakt; `K` der Kontext des Stands, `K.bauten` die Bauten des Stands). Die ART: `marke(K)` sind die Werte,
    // die das Feld bestimmen — gleiche Marke, gleiches JSON, keine Serialisierung (ohne Marke serialisiert jeder Stand das Feld
    // und sendet es, wenn sein JSON sich änderte); eine LISTE (Bauten, Baupläne) reist je Glied: `liste(K)` die Glieder,
    // `glied` serialisiert eines, `marke(g, m, K)` sind seine Werte (`m` sein Gedächtnis). gate:persistence (D) prüft den
    // komponierten Stand gegen die volle Serialisierung.
    _standTafel() {
        if (this._standZeilen) return this._standZeilen;
        const st = () => this.state;
        const zahl = (v, d) => (Number.isFinite(v) ? v : d);
        const atm = (k, d) => (st().atmosphere && Number.isFinite(st().atmosphere[k]) ? st().atmosphere[k] : d);
        // die Marke einer Reihe, die nur wächst oder vorn verliert: sie selbst, ihre Länge, ihr jüngstes Glied
        const angehaengt = (f) => ({ marke: () => [f(), f().length, f().at(-1)] });
        const pl = () => st().player;
        return (this._standZeilen = [
            [
                "playerPosition",
                // DER STAND SCHREIBT NUR ENDLICHE LAGE (A140): JSON schreibt NaN als null, und der Leser stellte den Spieler je
                // Achse auf (0, 5, 0) — eine Lage aus NaN ist kein Ort. Der Stand trägt dann die letzte endliche Lage dieser
                // Sitzung (ohne sie keine: der Genesis-Ort), der Bruch steht beim Namen
                () => {
                    const p = st().playerMesh && st().playerMesh.position;
                    if (!p) return { x: 0, y: 5, z: 0 };
                    if (Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z))
                        return (this._standLageEndlich = { x: p.x, y: p.y, z: p.z });
                    this._bruchMelden(`STAND: die Lage des Spielers ist nicht endlich (${p.x}, ${p.y}, ${p.z}) — der Stand trägt die letzte endliche`); // prettier-ignore
                    return this._standLageEndlich || null;
                },
                // der Augenblick: jeder Stand des Takts fragt die Lage selbst (der Besen nie)
                { augenblick: true },
            ],
            // DIE BODEN-GENERATION (K16): unter welchem Gelände-Gesetz die Höhen dieses Saves stehen (`_bodenUmzug`).
            ["bodenGeneration", () => globalThis.__gelaendeCore.BODEN_GENERATION],
            // DIE HERKUNFT: jedes Werk dieses Stands trägt `werk` (seit 22.10.); ohne die Zeile entscheidet das Laden.
            ["herkunft", () => 1],
            [
                "spielerUeberGrund",
                () => (st().playerMesh ? this._ueberGrund(st().playerMesh.position) : undefined),
                // die Quelle: seine Lage und der Boden seiner Nachbarschaft (`_voxelStand`, die Regel je Bau) — eine Grube fern
                // von ihm misst nicht neu (bis speicher-k2-anhang jeder neue Boden der Welt, ~0,2 ms je Sicherung)
                {
                    marke: (K) => {
                        const p = st().playerMesh && st().playerMesh.position;
                        return p
                            ? [p.x, p.y, p.z, this._voxelStand(Math.floor(p.x / K.span), Math.floor(p.z / K.span))]
                            : [null];
                    },
                },
            ],
            // DIE TAT DER HÖHLE (A178): wer unter die Fläche ging, trägt das Ereignis mit Zeit — ohne sie gilt beim Laden die Fläche
            ["spielerHoehle", () => st()._spielerHoehle || null, { augenblick: true }],
            ["knowledgeBase", () => st().knowledgeBase.slice(-200), angehaengt(() => st().knowledgeBase)],
            ["version", () => st().currentVersion],
            ["selfAwareness", () => st().selfAwareness],
            // Volle Komponenten-Persistenz je Kreatur (Name+Soul+Memory+bornAt+position); Specs live aus memory.
            // Tasks + carrying bewusst NICHT persistiert (Gesten leben im Moment, Identität lebt fort) — die Bindung an den
            // Spieler (bond + Folgen) ist Identität und reist mit (`_serializeCreature` bindung, halten.K5).
            // Ein Gefallener liegt nie in state.creatures (er zog beim Tod nach state.leichname) — sein Leib reist nie in den
            // Snapshot; sein TOD reist als Ereignis (Zeile „tode“), der Leib ist danach eine Funktion der Uhr (`_todeLeiber`).
            // Je Wesen ein Glied mit seiner Marke (`_kreaturMarke`: was `_serializeCreature` liest) — ein Wesen, das ruht, fragt der
            // Besen ohne neues JSON (bis speicher-takt ohne Marke: jedes Wesen je Runde serialisiert und gesendet).
            [
                "creatures",
                null,
                {
                    // ausstehende Wesen eines geladenen Stands bleiben seine Wesen (`_wesenImStand`): Glied = Snapshot
                    menge: () => this._wesenImStand(true),
                    liste: () => this._wesenImStand(),
                    marke: (c) => (c.userData ? this._kreaturMarke(c) : [c]),
                    glied: (c) => (c.userData ? this._serializeCreature(c) : c),
                },
            ],
            // DER TOD IST GESCHICHTE (Satz 8): je Gefallenem ein Ereignis mit Stunde, Ort, Gattung, Masse und Saat der Gestalt
            // (`_todEreignis`) — nach dem Laden und dem Sprung der Uhr liegt sein Leib, wie die Uhr ihn zeigt (`_todeLeiber`)
            ["tode", () => this._todeImStand()],
            ["creatureEmotions", () => this._etikettenImStand()],
            // halten.K4 — die Pfeile, die in Gelände und Bau stecken (`_pfeilStecken`); die im Tier reisen mit dem Tier
            [
                "pfeileStecken",
                () => this._pfeileSteckenAbdruck(),
                angehaengt(() => st().pfeileStecken || AnazhRealm.STAND_LEER),
            ],
            ["terrainSteepness", () => st().terrainSteepness],
            ["terrainBaseHeight", () => st().terrainBaseHeight],
            // das Wort, das die Welt zeigt (`_wetterGilt`): ein Zustand ohne Wort reist als „sunny“, wie jeder Leser es sieht
            ["weather", () => AnazhRealm._wetterGilt(st().weather)],
            // Die Promotion der Streu ist eine Funktion des Wegs (der Boot promotet neu, wo der Spieler naht) und reist nicht; ein
            // älterer Stand behält seine Liste (`worldMeta.scatterPromoted`, seine promoteten Bäume reisen mit ihm). DER ERDBAU
            // AUS DEM GESETZ EINES ORTS REIST NIE (Gebot 7, w13-erdbau-funktion): nicht der eines Orts mit Gedächtnis
            // (`settlementCells`), der Ort kehrt aus ihm wieder (`_tickAutoSettlement`), und nicht, was das Gesetz eines Orts legte
            // (`_erdbauAusGesetz`: sein Vorlauf, sein Erwachen) — der Grund eines Vorrats liegt, bevor die Zelle erwacht, der nächste
            // Vorlauf legt ihn neu. Bis hier reiste der Grund jedes Vorrats, der noch nicht erwacht war, der Stand wuchs mit dem Weg
            // (1 km in 6 min: worldMeta.erdbau Δ 77,4 kB). Was ein Akt legt (das gesetzte Haus `haus:`, der Boden-Umzug `alt:`),
            // reist. Das Gedächtnis selbst reist ohne sein Abgeleitetes (w4-heil-speicher, 5 km in 30 min: 3,4 kB in 20 Zellen, je
            // Ort der Anker doppelt und sein Erdbau-Schlüssel): der Anker einmal als Ort der Trasse (`wx`/`wz` — `x`/`z` sind
            // derselbe Punkt), `ort` nie, wo er `_ortSchluessel` aus Same und Anker ist; eine Zeile der Varianten-Saat nie, wo sie
            // `_variantenSaat` gleicht. `_weltMetaHeil` stellt beides beim Laden wieder; was abweicht, reist ganz. Der Trampelpfad reist
            // gepackt (`_trittStand`: ~4 Bytes je Zelle statt ~24 im JSON-Paar; 1 km in 6 min am Dorf trug 6,1 kB). Ein Ort ohne
            // Änderung reist gar nicht (`_ortReistNicht`: er ist eine Funktion von Saat und Gesetz und erwacht nach dem Reload am
            // selben Anker; w12-tritt, 5,1 km in 30 min ohne Leben roh 5,5 → 4,3 kB).
            [
                "worldMeta",
                (stand, K) => {
                    const wm = { ...st().worldMeta };
                    const orte = new Set(Object.values(wm.settlementCells || {}).map((c) => c && c.seed >>> 0));
                    const ausGesetz = this._erdbauAusGesetz;
                    if (wm.erdbau && typeof wm.erdbau === "object") {
                        wm.erdbau = { ...wm.erdbau };
                        for (const k in wm.erdbau)
                            if (
                                (ausGesetz && ausGesetz.has(wm.erdbau[k])) ||
                                (/^ort:/.test(k) && orte.has(+k.split(":")[1]))
                            )
                                delete wm.erdbau[k];
                        // im Stand des Fadens als EIN fertiges Stück, je Ort gemerkt (`_erdbauStueck`)
                        if (stand) wm.erdbau = this._erdbauStueck(wm.erdbau);
                    }
                    const zellen =
                        wm.settlementCells && typeof wm.settlementCells === "object" ? wm.settlementCells : {};
                    wm.settlementCells = {};
                    const bauten = K && K.bauten ? K.bauten : this._standBauten();
                    for (const [k, c] of Object.entries(zellen)) {
                        if (this._ortReistNicht(k, c, bauten)) continue;
                        const knapp = c && c.x === c.wx && c.z === c.wz && c.ort === AnazhRealm._ortSchluessel(c, c);
                        wm.settlementCells[k] = knapp ? { ...c, x: undefined, z: undefined, ort: undefined } : c;
                    }
                    const saat = wm.variantSeed && typeof wm.variantSeed === "object" ? wm.variantSeed : {};
                    const eigen = (art) =>
                        JSON.stringify(saat[art]) !== JSON.stringify(AnazhRealm._variantenSaat(wm, art));
                    wm.variantSeed = Object.fromEntries(
                        Object.keys(saat)
                            .filter(eigen)
                            .map((art) => [art, saat[art]])
                    );
                    if (wm.tritt && !Array.isArray(wm.tritt)) wm.tritt = this._trittStand(wm.tritt);
                    // DAS GESETZ REIST ALS ABWEICHUNG VON DER ERDE (ultiversum.K1): je Teil nur, was vom Gesetz der Erde abweicht —
                    // eine Welt der Erde trägt kein Feld, `_weltGesetz` stellt die Normalform beim Laden wieder (die volle Form trug
                    // je Stand 184 Bytes: das Abbild des Mitträgers riss seine Wand von 256 KiB)
                    const G = AnazhRealm._weltGesetz(wm);
                    const E = AnazhRealm.WELT_GESETZ_ERDE;
                    const ab = {};
                    if (G.schwere !== E.schwere) ab.schwere = G.schwere;
                    if (G.himmel.rayleighTiefe.some((v, i) => v !== E.himmel.rayleighTiefe[i])) ab.himmel = G.himmel;
                    const wetter = Object.keys(E.wetter).filter((z) => G.wetter[z] !== E.wetter[z]);
                    if (wetter.length) ab.wetter = Object.fromEntries(wetter.map((z) => [z, G.wetter[z]]));
                    for (const t of ["gelaende", "ort"])
                        if (G[t] != null)
                            ab[t] = t === "gelaende" ? this._standGesetzEingaben(G.gelaende, G.ort) : G[t]; // der Ort einer Reise-Welt reist mit (w28-reise-ort), vom Gelände nur die Eingaben (A179) // prettier-ignore
                    if (Object.keys(ab).length) wm.gesetz = ab;
                    else delete wm.gesetz;
                    if (stand) delete wm.voxelEdits;
                    return wm;
                },
            ],
            // die Edits im Stand des Speicher-Fadens: kompakt, angehängt (speicher-faden.js) — nur dort ein eigener Teil
            ["voxelEdits", null],
            // der Finalizer schreibt die Fitness an ihren Platz (`finalisiert`): seit affekt.K3 finalisiert er auf der Uhr des
            // Takts auch unter einem Takt der Linse, und der Stand des Fadens verpasste die Fitness (diag-persistence D)
            [
                "dslAbilities",
                () => st().dsl.abilities.slice(-200),
                { marke: () => [...angehaengt(() => st().dsl.abilities).marke(), st().dsl.finalisiert] },
            ],
            [
                "dslHistory",
                () => st().dsl.history.slice(-st().dsl.historyCap),
                {
                    marke: () => [
                        st().dsl.history,
                        st().dsl.history.length,
                        st().dsl.history.at(-1),
                        st().dsl.historyCap,
                        st().dsl.finalisiert,
                    ],
                },
            ],
            // Stehende Welt-Regeln persistieren NUR mit den definierenden Feldern (cond/effect/everySec/source/
            // ttlSec); die Laufzeit-Akkus (fires/born/_sig/kostenSum) setzt der Restore frisch.
            [
                "worldRules",
                () =>
                    (st().worldRules || AnazhRealm.STAND_LEER).slice(0, AnazhRealm.WORLD_RULES.cap).map((r) => ({
                        cond: r.cond,
                        effect: r.effect,
                        everySec: r.everySec,
                        source: r.source,
                        ttlSec: r.ttlSec,
                        // V17.39 — die Schöpfer-Wahl reist mit: angepinnt (adoptiert/Favorit)
                        // + pausiert. Nur wenn gesetzt (saubere Snapshots).
                        ...(r.pinned ? { pinned: true } : {}),
                        ...(r.disabled ? { disabled: true } : {}),
                    })),
                // die Regel selbst und die Wahl des Schöpfers (die definierenden Felder schreibt nur ihre Geburt)
                {
                    marke: () => {
                        const w = st().worldRules || AnazhRealm.STAND_LEER;
                        return [w, w.length].concat(...w.map((r) => [r, r.pinned, r.disabled]));
                    },
                },
            ],
            // Gewährte Fähigkeiten überleben den Reload (additives Snapshot-Feld; alte Builds bewahren es als
            // Unbekanntes). Die Quarantäne-Queue reist bewusst NICHT (ein Vorschlag ist Session-Tatsache).
            ["grantedCapabilities", () => st().grantedCapabilities || {}],
            // Schicht 1 — Pattern-Memory + Pfad-Buckets persistieren. Beides
            // ist Welt-Gedächtnis und überlebt Reloads bewusst.
            ["playerPathBuckets", () => pl().pathBuckets || null],
            // Welle 1 D — Welt-Journal persistiert. Ohne das Journal hätte
            // jede Session ihre eigene Geschichte; mit ihm wächst die Welt
            // über Reloads hinweg. Ein Satz mit Namen trägt sie isoliert in `ki`; sein `text` ist `ki` ohne die Marken
            // (`_ohneIsolation`) und reist nicht — das Laden leitet ihn ab (an der Playtest-Welt 14,8 kB des Stands doppelt).
            [
                "worldJournal",
                () => ({
                    entries: (st().worldJournal.entries || [])
                        .slice(-st().worldJournal.entryCap)
                        .map((e) => (e && typeof e.ki === "string" ? { ...e, text: undefined } : e)),
                    seen: { ...(st().worldJournal.seen || {}) },
                }),
                {
                    marke: () => {
                        const j = st().worldJournal;
                        const e = j.entries || [];
                        return [e, e.length, e.at(-1), j.entryCap, j.seen, Object.keys(j.seen || {}).join("|")];
                    },
                },
            ],
            // Ring 3: Player-Emotionen werden mitgespeichert. Cooldown-Timer
            // bleiben absichtlich draußen — sie sind reine Laufzeit-Drosselung,
            // ein Reload soll wieder triggerfähig sein.
            ["playerEmotions", () => ({ ...pl().emotions })],
            // DIE LEBENSWERTE SIND ZUSTAND (halten.K5, `recomputePlayerStats`): Leben, Ausdauer und Mana als Anteil ihres
            // Maximums (das Maximum rechnet der Leib beim Laden neu, wie `hpAnteil` des Tiers), dazu die Wunde des Tods —
            // vorher heilte jeder Reload (hp 69,6 → 134 von 134, die Wunde 1 → 0). `_loadStateRestoreLeben` liest sie. DIE NAHRUNG
            // reist mit (halten.K5 Staffel 2): was der Leib gegessen hat (`consume:`-Boosts, `activateConsumable`), mit ihrer
            // Restzeit — sie hebt das Maximum, an dem die Anteile hängen; vorher fiel sie im Reload, hpMax mit ihr. Ihr Name reist
            // nicht: er ist eine Funktion der Quelle (`_boostZeile`), ein Stand bis V18.546.325 trug ihn als Text — der Leser übergeht ihn.
            [
                "playerLeben",
                () => {
                    const pl = st().player;
                    const anteil = (v, max) => (Number.isFinite(v) && max > 0 ? +Math.min(1, v / max).toFixed(4) : 1);
                    const jetzt = performance.now() / 1000;
                    return {
                        hp: anteil(pl.hp, pl.hpMax),
                        ausdauer: anteil(pl.stamina, pl.staminaMax),
                        mana: anteil(pl.mana, pl.manaMax),
                        wunde: +(pl.deathWoundIntensity || 0).toFixed(4),
                        nahrung: (Array.isArray(pl.boosts) ? pl.boosts : [])
                            .filter((b) => b && String(b.source).startsWith("consume:") && b.expiresAt > jetzt)
                            .map((b) => ({
                                quelle: b.source,
                                tags: { ...b.tagDelta },
                                rest: +(b.expiresAt - jetzt).toFixed(2),
                            })),
                    };
                },
            ],
            // Tag-Nacht: timeOfDay läuft nach dem Reload weiter. Die Tag-Länge ist die Wahl des Spielers und lebt bei ihm
            // (localStorage, `setDayLength`): der Kopf trägt sie, weil die Taille v1 den Schlüssel verlangt
            // (spec/golden/v1/snapshot-head.json, MUST weiter produziert), das Laden setzt sie nie (Leben-Schau 2: jeder
            // alte Stand trug den 8-min-Tag und hielte ihn fest).
            // DIE WELT-UHR (feld.K2#2) reist: nach dem Reload laufen Front, Zug, Leben und Brand an ihr weiter (`_weltUhrNimm`).
            // … nur endlich (A140): eine nicht endliche Uhr reist nicht (`_weltUhrNimm` des Lesers nimmt null nie)
            // … und es reist das JETZT, nie die betrachtete Zeit einer Fahrt (A174, `_weltJetzt`)
            ["spielZeit", () => zahl(this._weltJetzt(), null), { augenblick: true }],
            ["timeOfDay", () => zahl(st().timeOfDay, 0.5), { augenblick: true }],
            // DAS JAHR DER WELT (speicher.K4): die Phase der Saison reist — ohne sie begann jede Wiederkehr am Sommer-Anfang
            // (0,375), und der Pegel des Jahrs (`_pegelTafel`: die Schmelze hebt See und Fluss) zeichnete Ufer, Wasser und den
            // Boden der Gruben am Fluss anders als vor dem Speichern (Grube am Bach der Mess-Wiese: der Boden-Chunk 777 → 774
            // Ecken, bild-diff 4,2 %).
            ["seasonPhase", () => (typeof st().seasonPhase === "number" ? st().seasonPhase : null)],
            // der Anker des Jahrs als EIN Paar (Phase, Welt-Uhr; `_saisonAnkerStand`, feld.K2#2) — nie Phase und Uhr aus zwei Bildern
            ["saisonAnker", () => this._saisonAnkerStand()],
            ["dayLengthMinutes", () => st().dayLengthMinutes],
            // Das Wort des Spielers über das Wetter reist mit (es steht, bis er es freigibt), die Wünsche der Welt mit ihren Stempeln
            // ebenso (feld.K2#2: ein Reload mitten im Zug zieht denselben Wunsch wie der Mitspieler)
            ["wetterWort", () => st().wetterWort || null],
            ["wetterBis", () => (st().wetterWort && Number.isFinite(st().wetterBis) ? st().wetterBis : null)], // A160: sein Ende
            ["wetterWuensche", () => st().wetterWuensche || []],
            // der Zug, der schon zog, und der Übergang, der gilt (feld.K2#2): nach dem Zug schreiben das Wort des Spielers und sein
            // Gesetz das Wetter — ein Reload im selben Zug zieht ihn nicht neu (bis feld.K2#2 tat er es, und das Gesetz, das den Zug
            // überschrieb, schrieb nach dem Reload ein zweites Mal mit einem anderen Übergang)
            [
                "wetterZug",
                () => {
                    const wt = st().weatherTransition; // ohne `progress`: der Takt rechnet ihn aus der Welt-Uhr
                    const zug = Number.isInteger(this._wetterZug) ? this._wetterZug : null;
                    return [zug, wt ? { from: wt.from, to: wt.to, dauer: wt.dauer, startedAt: wt.startedAt } : null];
                },
                { augenblick: true, marke: () => [this._wetterZug, st().weatherTransition, st().weather] },
            ],
            // DAS LEBEN DER WELT reist (feld.K2#2, `_lebenImStand`): Feld, Bestand und offene Akte — im Augenblick des Stands,
            // gefragt nur, wenn eine Schrift es änderte (die Marke)
            [
                "leben",
                () => this._lebenImStand(),
                { augenblick: true, marke: () => [this._lebenGen, this._bestandReist().join()] },
            ],
            // DER ZUSTAND DES PEGELS reist, nie die Stempel des Regens (wetter.K3, speicher.K3, `_pegelZustand`): der Regen der
            // Sitzung gefaltet in die Speicher des Gesetzes zur Uhr des Stands — 50 Zahlen, wie lange es auch regnete (Gebot 7).
            // Nach dem Reload fällt der Bach weiter, wie er fiel, und die Dürre hält. Ein Augenblick wie die Uhr: er ist ihre
            // Funktion bis zum nächsten Regen.
            ["pegelZustand", () => this._pegelZustand(), { augenblick: true }],
            // und wer das Wetter schrieb (affekt.K4#2: die KI nennt ihn nach dem Laden wie davor)
            ["wetterSchreiber", () => (typeof st().wetterSchreiber === "string" ? st().wetterSchreiber : null)],
            // ERFINDER-WELLE — die Welt-Klang-Wahl reist (V8.59-Klasse: sonst still zurückgesetzt).
            ["klangPreset", () => (typeof st().klangPreset === "string" ? st().klangPreset : null)],
            // DER PRÄGUNGS-SPEICHER (ws.studioOv: die Werke der Studios über den EINEN Übergabe-Kanal und die Werkstatt-Regler)
            // überlebt den Reload — sonst still zurück auf die gefrorenen Kern-Presets. Der Restore läuft durch DENSELBEN Prüfer
            // (`_studioWerkPruefen`, Taille-gedeckelt je Werk). Der Speicher-Faden serialisiert ihn ungeklont (dasselbe JSON).
            [
                "studioOv",
                (stand) => {
                    const ov = (st().workshop && st().workshop.studioOv) || {};
                    return stand ? ov : JSON.parse(JSON.stringify(ov));
                },
            ],
            // Die vier Perf-Regler reisen im Snapshot (sonst setzt jeder Reload sie still zurück):
            // perfTargetMs · lodRef (Quelle von Subsystem A) · szeneSkala · chunkRingRadius.
            ["perfTargetMs", () => zahl(st().perfTargetMs, 17)],
            ["lodRef", () => zahl(st().lodRef, 14)],
            ["szeneSkala", () => zahl(st().szeneSkala, null)],
            ["chunkRingRadius", () => zahl(st().chunkRingRadius, 4)],
            ["untertitel", () => st().untertitel === true],
            ["zugang", () => Object.assign({}, st().zugang)],
            // V8.28 6.G4.b — Atmosphäre-Slider (Cel-Stufen seit V18.236 und der Fog-Regler seit V18.530 gestrichen).
            // V13.9 — waterCull (uMinDepth); V18.14/.15 — die Makro-Kontext-Regler; J4 — Kavitäts-AO und Kanten-Schärfe;
            // V17.111 R1 — die Schatten-Hebel; §7.5/V18.164 — die M7-Regler (lebten nur in der Session, V8.59-Klasse);
            // V18.210 (§1-A2) — der R5-STRUKTUR-BOOST (sonst springt der Slider zurück auf 1.3).
            [
                "atmosphere",
                () => ({
                    waterCull: atm("waterCull", 0.0025),
                    waterDepthFoam: atm("waterDepthFoam", 1.2),
                    cavityAO: atm("cavityAO", 1.0),
                    kantenSchaerfe: atm("kantenSchaerfe", 0),
                    triplanar: atm("triplanar", 1.0),
                    colorVar: atm("colorVar", 1.0),
                    shadowRange: atm("shadowRange", 300),
                    shadowBias: atm("shadowBias", 1.0),
                    microStrength: atm("microStrength", 0.1),
                    r5StructureBoost: atm("r5StructureBoost", AnazhRealm.R5_STRUCTURE_TEXTURE.microBoost),
                }),
            ],
            // Ring 5: Spieler-Seele (visuelle Form). Beim Load wird sie nach
            // dem playerMesh-Bau angewandt — kein Body-Recreate.
            ["playerSoul", () => st().player.soul || "human"],
            // Welle 6.D Etappe 1.6 — Custom-Seelen persistieren (eigene Charaktere des Schöpfers). Built-ins sind in
            // playerSoulDefs verdrahtet und werden NICHT persistiert. Die verkörperte Seele eines Built-in-Bauplans (`bp_koerper_wolf`,
            // `_seelenGesetz`) ist seine Abschrift: sie reist ohne Leib, das Laden schreibt sie aus dem Gesetz neu ab (bis
            // w8-snapshot-schlank je Tier ~10,7 kB, die das Laden nie las — 39 Teile fielen an der 32er-Wand des Prüfers).
            [
                "customSouls",
                () => {
                    const cs = st().customSouls || {};
                    return Object.fromEntries(Object.keys(cs).map((k) => [k, this._seelenGesetz(k) ? {} : cs[k]]));
                },
            ],
            // Gewachsene Baupläne (`_grown_*`, _isGrown:true) reisen mit, weil state.architectures sie als `type`
            // referenziert — fehlen sie, schlägt spawnArchitecture beim Restore fehl. Nur die METADATA reist:
            // die `parts` sind pure Funktion von (species, seed) und wachsen beim Restore via `_growTreeBlueprint`
            // nach (~75 Parts/Baum würden die 256-KB-Wand von pinCurrentWorld sprengen). NUR von einem Bau DES STANDS
            // referenzierte: Foliage-Varianten wachsen im nächsten Streaming-Pass deterministisch nach; im Snapshot
            // blähten sie ihn und umgingen beim Restore die 256er-Ring-Deckelung (Inflation über Sessions). Gefragt wird je
            // Bau-Art des Stands, in der Ordnung ihres ersten Baus (nie jeder Bauplan der Welt: 0,14 ms je Sicherung).
            [
                "grownBlueprints",
                (stand, K) => {
                    const out = {};
                    const bps = st().blueprints || {};
                    for (const a of K.bauten) {
                        const bp = bps[a.type];
                        if (bp && bp._isGrown && !out[a.type])
                            out[a.type] = {
                                _grownSpecies: bp._grownSpecies,
                                _grownSeed: bp._grownSeed,
                            };
                    }
                    return out;
                },
                // die Bauten des Stands und die Menge der eigenen Baupläne (ein gewachsener kommt nur hinzu)
                { marke: (K) => [K.listenGen.architectures, K.listenZahl.blueprints], ausListen: true },
            ],
            // Welle 6.D Etappe 3a — Konsumable-Rezepte persistieren.
            ["consumables", () => st().consumables || {}],
            // Welle 6.D Etappe 3b / V17.57 W2-B — Equipped-Slots persistieren ({held, armor}).
            ["playerEquipped", () => (st().player && st().player.equipped) || { held: null, armor: null }],
            // Welle 4 Phase 3: Werkzeug-Besitz. Starter-Werkzeuge werden bei jedem Init wieder verfügbar, aber Persistenz
            // erlaubt eigen-geschmiedeten (Welle 6) zu überleben.
            ["playerTools", () => (Array.isArray(pl().tools) ? [...pl().tools] : [])],
            // Ring 6: Bau-Werke. Nur {type, position, seed, scale} — der Mesh wird beim Laden aus dem Seed rekonstruiert
            // (kein Mesh-Snapshot). Die Marke eines Baus: seine Felder und der Stand des Bodens unter ihm (`_voxelStand`:
            // Edit und Erdbau seiner Nachbarschaft — `ueberGrund` misst den Boden).
            [
                "architectures",
                null,
                {
                    menge: (K) => [K.bauten],
                    liste: (K) => K.bauten,
                    marke: (a, m, K) => {
                        const p = a.position;
                        if (K.bodenNeu || m.boden === undefined)
                            m.boden = this._voxelStand(Math.floor(p.x / K.span), Math.floor(p.z / K.span));
                        return [
                            a.id,
                            a.type,
                            p.x,
                            p.y,
                            p.z,
                            a.seed,
                            a.scale,
                            a.rotationY,
                            a.tintH,
                            a.tintS,
                            a.tintV,
                            a.freeBorn,
                            a.feldWurf,
                            a.werk,
                            a.geburt,
                            a.geburtNass,
                            a.studioOv,
                            a.fundament,
                            a.tuer,
                            a.chimney,
                            a.portalMeta,
                            m.boden,
                            // der freie Körper (physik.K3): seine Drehung und sein Schlaf (`_freiKoerperSetzen` liest beide)
                            ...(a._frei ? a._frei.q : AnazhRealm.FREI_OHNE_DREHUNG),
                            a._frei ? a._frei.schlaf : null,
                        ];
                    },
                    glied: (a) => ({
                        // Eine string-id ist eine GETEILTE Architektur-Identität (spieler-gebaut + broadcastet): sie muss Save
                        // + Snapshot-Transfer überleben, sonst divergieren die Peer-ids und der Abbau-Sync bricht.
                        // Numerische ids (Worldgen) sind lokal.
                        id: a.id,
                        type: a.type,
                        position: { x: a.position.x, y: a.position.y, z: a.position.z },
                        // die Höhe über dem Boden des Gesetzes: der Boden-Umzug stellt sie auf einem neuen Boden wieder her
                        ueberGrund: this._ueberGrund(a.position),
                        seed: a.seed,
                        scale: Number.isFinite(a.scale) ? a.scale : 1,
                        // W-H (V18.179, V8.59-Klasse) — die Pro-Instanz-Yaw überlebt den
                        // Reload (sonst rasten geladene Bäume auf Identity zurück → der
                        // Klon-Look kehrt wieder). Nur wenn gesetzt (Bauwerke = 0).
                        ...(Number.isFinite(a.rotationY) && a.rotationY !== 0 ? { rotationY: a.rotationY } : {}),
                        // DER FREIE KÖRPER (physik.K3, die Trümmer eines Einsturzes, Kiste und Fass): seine volle Drehung (die Quaternion
                        // [w, x, y, z], 6 Stellen) und ob er schläft — bis w15-einsturz trug der Stand nur Lage und Gier, und eine
                        // gekippte Kiste stand nach dem Reload aufrecht
                        ...(a._frei
                            ? {
                                  drehung: Array.from(a._frei.q, (x) => Math.round(x * 1e6) / 1e6),
                                  ...(a._frei.schlaf ? { ruht: true } : {}),
                              }
                            : {}),
                        // tintH/S/V sind seed-deterministisch, reisen aber explizit mit: ein durchs Tor gewanderter Bauplan
                        // behält seine Färbung auch in einer Welt mit anderer Seed-Berechnung.
                        ...(Number.isFinite(a.tintH) ? { tintH: a.tintH } : {}),
                        ...(Number.isFinite(a.tintS) ? { tintS: a.tintS } : {}),
                        ...(Number.isFinite(a.tintV) ? { tintV: a.tintV } : {}),
                        // Ω5 — die Gratis-Geburt überlebt den Reload (sonst wüsche der
                        // Save die Marke ab und der pfad erntete doch — GEMESSEN Z2b).
                        ...(a.freeBorn === true ? { freeBorn: true } : {}),
                        // die Marke des Wurfs überlebt den Reload (sonst sperrte ein geladener Wurf des Felds der Ort-Wahl den Grund)
                        ...(a.feldWurf === true ? { feldWurf: true } : {}),
                        // die Herkunft des Werks überlebt den Reload (sonst räumte das Laden ein Werk des Spielers als Natur)
                        ...(a.werk === true ? { werk: true } : {}),
                        // die Geburt des Werks überlebt den Reload (stoffe.K4: sein Alter ist Spielzeit seit ihr)
                        ...(Number.isInteger(a.geburt) && a.geburt > 0 ? { geburt: a.geburt } : {}),
                        // ebenso die Nässe-Dosis seiner Geburt (stoffe.K4, `_werkAlter`)
                        ...(a.geburtNass > 0 ? { geburtNass: a.geburtNass } : {}),
                        // PRÄGUNG-WELT — der Guss-Stempel überlebt den Reload (sonst verlöre
                        // ein geprägtes Werk beim Restore seinen Charakter, V8.59-Klasse).
                        ...(a.studioOv && typeof a.studioOv === "object" ? { studioOv: a.studioOv } : {}),
                        // DORF-IN-TERRAIN — der Fundament-Footprint überlebt den Reload (das
                        // Podest + die Blocker-Wahrheit leiten die Tiefe live aus dem Feld ab).
                        ...(a.fundament && Number.isFinite(a.fundament.ex)
                            ? {
                                  fundament: Object.assign(
                                      { ex: a.fundament.ex, ez: a.fundament.ez },
                                      a.fundament.ox || a.fundament.oz ? { ox: a.fundament.ox, oz: a.fundament.oz } : {}
                                  ),
                              }
                            : {}),
                        // DORF-ERLEBNIS — die Tür-Zeile überlebt den Reload (die Blocker-
                        // Tür-Lücke + der Flügel-Tick leiten alles live daraus ab).
                        ...(a.tuer && Number.isFinite(a.tuer.w) ? { tuer: a.tuer } : {}),
                        // KAMIN-RAUCH (.105) — Spitze überlebt den Reload (Rauch ⟺ chimney).
                        // das Nein (null: kein Kamin) reist mit — sonst baut das Laden das Haus nach, um es zu finden (K69)
                        ...(a.chimney && Number.isFinite(a.chimney.x)
                            ? { chimney: a.chimney }
                            : a.chimney === null
                              ? { chimney: null }
                              : {}),
                        // Entry-level portalMeta (Halle-Slots): jedes Tor einer Halle trägt eine eigene worldAddress; ohne
                        // Persistenz zögen nach dem Reload alle Slots die Bauplan-Default-portalMeta (die Halle wäre tot).
                        ...(a.portalMeta && typeof a.portalMeta === "object" ? { portalMeta: a.portalMeta } : {}),
                    }),
                },
            ],
            // Φ7 (V18.190) — die KURATIONS-MANIFESTE der Welt: signierte
            // Hallen (Welt-Verzeichnisse) reisen im Snapshot mit. JSON-flach
            // (Map → Array), Restore baut die Map zurück.
            [
                "portalHalls",
                () =>
                    Array.from(st().portalHalls || AnazhRealm.STAND_LEER).map(([name, h]) => ({
                        name,
                        label: h.label,
                        entries: h.entries.map((e) => ({ address: { ...e.address }, label: e.label })),
                        authorPubKey: h.authorPubKey || null,
                        sig: h.sig || null,
                        signedAt: h.signedAt || 0,
                        signedHash: h.signedHash || null,
                        provenance: Array.isArray(h.provenance) ? h.provenance.slice() : [],
                    })),
                {
                    marke: () => {
                        const m = [st().portalHalls, st().portalHalls ? st().portalHalls.size : 0];
                        for (const h of (st().portalHalls || AnazhRealm.STAND_LEER).values())
                            m.push(h, h.label, h.entries, h.entries.length, h.sig, h.signedAt, h.provenance);
                        return m;
                    },
                },
            ],
            // Φ6 (V18.191) — die COMPUTE-SPENDE-Schicht reist mit (Hashes,
            // klein — 256 contributions × ~50 B = ~13 KiB Cap). Das Web der
            // Verifizierung wächst mit der Welt.
            [
                "computeContributions",
                () =>
                    Array.from(st().computeContributions || AnazhRealm.STAND_LEER).map(([inputHash, c]) => ({
                        inputHash,
                        outputHash: c.outputHash,
                        providedBy: c.providedBy || null,
                        providedAt: c.providedAt || 0,
                        sig: c.sig || null,
                        status: c.status || "unverified",
                    })),
                {
                    marke: () => {
                        const m = [
                            st().computeContributions,
                            st().computeContributions ? st().computeContributions.size : 0,
                        ];
                        for (const c of (st().computeContributions || AnazhRealm.STAND_LEER).values())
                            m.push(c, c.outputHash, c.providedBy, c.providedAt, c.sig, c.status);
                        return m;
                    },
                },
            ],
            [
                "playtestContributions",
                () => (st().playtestContributions || []).slice(),
                angehaengt(() => st().playtestContributions || AnazhRealm.STAND_LEER),
            ],
            // Nur eigene Baupläne persistieren (die Built-ins erzeugt _defaultBlueprints() beim Init, die Arten des Buchs seine
            // Ankunft — `_bauplaeneDesStands`). Der Feld-Satz lebt in _serializeBlueprint — EINE Quelle für alle drei
            // Snapshot-Pfade, die Marke in `_bauplanMarke`.
            [
                "blueprints",
                null,
                {
                    // die Menge in Schritten (`_bauplaeneDesStands`: je Bauplan das Urteil der Geburt), im Stand und im Besen
                    liste: (K) => this._standZug(this._bauplaeneDesStands(K)),
                    listeGang: (K) => this._bauplaeneDesStands(K),
                    // regte sich die Hand, fragt der Stand jeden Bauplan; den Hieb, der am Bauplan zehrt, fegt der Besen
                    alle: (K) => K.geaendert.includes("playerInventory"),
                    marke: (bp) => this._bauplanMarke(bp),
                    glied: (bp) => this._serializeBlueprint(bp),
                },
            ],
            // Welle 5 C — eigene Werkzeuge (aus registrierten Bauplänen) persistieren. Starter-Werkzeuge entstehen aus
            // _defaultTools() bei jedem Init, deshalb nur eigene speichern. Ω2: EIN Serialize.
            [
                "tools",
                () =>
                    Object.values(st().tools || {})
                        .filter((t) => t && !t.builtIn)
                        .map((t) => this._serializeTool(t)),
            ],
            // Welle 4 Phase 1 — eigene Materialien persistieren. Built-ins kommen aus _defaultMaterials() im Konstruktor
            // zurück; auch hier schreiben wir nur, was der Spieler dazugefügt hat. Ω2: EIN Serialize.
            [
                "materials",
                () =>
                    Object.values(st().materials || {})
                        .filter((m) => m && !m.builtIn)
                        .map((m) => this._serializeMaterial(m)),
            ],
            // Ring 6.5 — Hotbar-Belegung. Array von 9 Slots mit Bauplan-Name oder null. Default wird beim Init überschrieben.
            ["hotbar", () => (Array.isArray(st().hotbar) ? st().hotbar.slice(0, 9) : [])],
            // Welle 6.C1 — Inventar persistiert. 27 Slots, jeweils {blueprintName,
            // count}, ein Material-Slot {kind, material, count}, oder null. Bei Reload defensive Validierung (unbekannte
            // Namen werden zu null, count ≥ 1, ganz). Bis 24.10. schrieb der Material-Slot nur {count}: jedes Laden
            // verlor, was Graben, Ernte und Beute gaben (der Korpus, speicher.K5).
            [
                "playerInventory",
                () =>
                    Array.isArray(st().player && st().player.inventory)
                        ? st()
                              .player.inventory.slice(0, 27)
                              .map((s) =>
                                  s
                                      ? s.kind === "material"
                                          ? { kind: "material", material: s.material, count: s.count || 1 }
                                          : { blueprintName: s.blueprintName, count: s.count || 1 }
                                      : null
                              )
                        : [],
                // ein eigenes Feld des Augenblicks: seine Änderung fragt jeden Bauplan (`alle` der Baupläne) und jedes Feld; die
                // Marke je Platz, was sein JSON liest (das Siegel fragt die Hand nach, `_standAenderung`)
                {
                    augenblick: true,
                    marke: () => {
                        const inv = st().player && st().player.inventory;
                        if (!Array.isArray(inv)) return [inv];
                        const m = [inv, inv.length];
                        for (let i = 0; i < Math.min(27, inv.length); i++) {
                            const s = inv[i];
                            m.push(s, s && s.kind, s && s.material, s && s.blueprintName, s && s.count);
                        }
                        return m;
                    },
                },
            ],
        ]);
    }

    // DIE ÄNDERUNG DES STANDS für den Speicher-Faden (Lehre 24): je Feld der Tafel sein JSON, gesendet nur, wenn es sich
    // änderte (eine Marke erspart den Bau); je Liste die Menge (ihre Ordnung nur, wenn sie sich änderte) und die Glieder, deren
    // JSON sich änderte; die Edits als Anhang (x, y, z, r, Modus) seit dem letzten Stand. `voll`: alles SENDEN (der Faden hält
    // kein Modell dieser Welt) — serialisiert wird auch dann nur, was sich seit dem Gedächtnis änderte (der Besen backt ab dem
    // Boot vor). `takt` (die Sicherung des Takts): die ruhigen Felder und die Glieder hat der Besen im Leerlauf geprüft
    // (`_standFegen`) — gefragt werden der Augenblick, neue Glieder und, wo das Inventar sich regte, alles (ein Akt, der
    // Material zahlt und einen Bauplan ändert, steht ganz im Stand oder gar nicht).
    // DER GANG (speicher.K2#2): ein Generator in Schritten, jeder Schritt zählt sein Werk (`S.werk`: je Schritt eines, dazu je
    // Frage, je Marke, je Byte JSON; kalt ≈ 10 µs je Werk, headless) — der Besen geht je Leerlauf-Fenster höchstens
    // `STAND_TAKT.werk` (`_standGehen`), jeder andere Ruf in einem Zug (`_standZug`). Der Stand bleibt ATOMAR: nur ein fertiger
    // Stand geht an den Faden, und erst das SIEGEL (der letzte Schritt, EIN Task) gibt ihn frei — es fragt die Hand an ihrer Marke
    // nach; regte sie sich zwischen dem ersten Schritt und dem Siegel (ein Akt mitten im Gang), fragt das Siegel im selben Task
    // alles nach und baut die Nachricht neu. Zwischen den Schritten fegt der Besen: was ein Durchgang besucht, steht bei seinem
    // Beginn fest (die Mengen des Kopfs und der Listen), was der Besen danach merkt, trägt der nächste Stand. Bis speicher-takt
    // setzte EIN Leerlauf-Task den Stand zusammen: je Stand p50 0,155 / p95 0,32–0,69 / max 2,3 ms (headless, 5-µs-Uhr, 196
    // Baupläne, 10 Wesen), das Speicher-Bild p95 0,60–0,62 ms (frisch) / 0,53–0,71 ms (nach 10 000 Edits).
    // → am Ende die Nachricht (die Teile als EINE Zeichenkette, speicher-faden.js nennt die Zahl) und die Transfers der Edits.
    *_standAenderung(voll, takt) {
        const S = this._speicher;
        const gleich = (a, b) => {
            if (!a || a.length !== b.length) return false;
            for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
            return true;
        };
        const tafel = this._standTafel();
        // DER KONTEXT DES STANDS: die Bauten einmal gefiltert; der Boden (Edits, Erdbau, Welt-Sync — was `_ueberGrund` liest):
        // nur ein neuer Boden fragt den Boden unter jedem Bau
        const wm = this.state.worldMeta || {};
        const boden = [wm.voxelEdits, wm.voxelEdits ? wm.voxelEdits.length : 0, wm.erdbau, this._erdbauStand];
        boden.push(this.state.voxelWorkerStateGen);
        if (voll || !gleich(S.boden, boden)) S.bodenGen = (S.bodenGen || 0) + 1;
        S.boden = boden;
        const K = this._standKontext();
        K.bodenNeu = S.bodenGen !== S.bodenGemessen;
        S.bodenGemessen = S.bodenGen;
        // je Liste ihre Teile und Stücke (ein zweiter Durchgang des Siegels hängt an dieselben an)
        const [stuecke, teile, listen, listenStuecke] = [[], [], {}, {}];
        // die Zeilen der Tafel nach Art (gemerkt, bis die Tafel wächst): der Augenblick, der Kopf, die ruhigen Felder
        if (!S.klassen || S.klassen.n !== tafel.length) {
            const C = (S.klassen = { n: tafel.length, augenblick: [], kopf: [], ruhig: [], listen: [], ausListen: [] });
            for (const z of tafel) {
                const a = z[2];
                if (a && a.liste) C.listen.push(z);
                else if (z[1])
                    (!a ? C.kopf : a.augenblick ? C.augenblick : a.ausListen ? C.ausListen : C.ruhig).push(z);
            }
            Object.assign(S, { kopf: null, ordnung: null });
        }
        const C = S.klassen;
        // ein Feld mit eigener Art: gefragt (`fragen`) oder aus dem Gedächtnis, das der Besen fegte — gesendet, was der Faden
        // nicht hält (neu gefragt und anders, gefegt, oder alles bei `voll`)
        const feld = (z, fragen) => {
            const k = z[0];
            let neu = S.gefegt.delete(k) || voll;
            if (fragen || !S.zeilen.has(k)) neu = this._standFrage(z, K) || neu;
            const json = S.zeilen.get(k).json;
            if (!neu || json === undefined) return;
            teile.push(k);
            stuecke.push(json);
        };
        // (1) DIE HAND ZUERST (speicher.K2): REGTE SIE SICH (das Inventar), fragt der Gang alles — ein Akt, der Material zahlt,
        // steht ganz im Stand. Jedes andere Feld des Augenblicks (Lage, Uhr) fragt der Gang vor dem Siegel; jedes ruhige Feld und
        // den Kopf fragt der Besen im Leerlauf reihum (`_standFegen`) wie die Glieder der Listen — bis speicher-zwei fragte jeder
        // Stand die ganze Tafel: je Stand p50 0,325 / max 0,6 ms im Haupt-Faden (headless im Takt des Autosaves).
        S.werk += 6;
        yield;
        const hand = C.augenblick.find((z) => z[0] === "playerInventory");
        const handNeu = !!hand && this._standFrage(hand, K);
        yield;
        let kopfOrdnung = null;
        const kopfGlieder = {};
        const r = this;
        // ein billiges Glied zählt ein Viertel Werk; ein Schritt endet, wo ein Werk voll ist (ein teures endet ihn sofort)
        let wy = S.werk;
        const schritt = () => (S.werk += 0.25) - wy >= 1 && (wy = S.werk) >= 0;
        // EIN DURCHGANG über den Kopf, die ruhigen Felder, die Listen und was aus ihnen folgt (`alles`: jedes Feld gefragt)
        const durchgang = function* (alles) {
            // (2) DER KOPF: die Felder ohne Art, je Feld sein Stück JSON (gefragt oder gefegt) — gesendet reist NUR das Stück,
            // das sich gegen das gesendete regte (Teil `KOPF_TEIL` + Name; `S.kopf` hält je Feld das gesendete Stück, null: der
            // Faden hält keinen Kopf), die Reihe der Felder (`kopfOrdnung`) nur mit einem neuen Kopf; der Faden setzt die Stücke
            // als Felder ohne Klammern ein. EIN OBJEKT-FELD (worldMeta) reist je Glied (Teil `KOPF_TEIL` + Name + `KOPF_TEIL` +
            // Glied, die Reihe seiner Glieder in `kopfGlieder`, nur wenn sie sich regte). Bis streaming-k5 reiste der GANZE Kopf
            // als EIN Text, sobald ein Stück sich regte — je Bau-Klick (`worldMeta.bauSame`, 9 Zeichen) 20 kB, in der Minute
            // Fahrt 0,28 MB Klon an den Speicher-Faden (gate:worker-dichte K5). Ohne `alles` geht er nur die Felder, deren Stück
            // sich seit dem letzten Stand regte (`S.kopfGefegt`, gesetzt von `_standFrageGang`).
            const kg = S.kopfGefegt;
            if (alles || S.kopf === null || kg.size) {
                // die Felder des Durchgangs stehen bei seinem Beginn fest (der Besen fegt zwischen den Schritten)
                const besuch = new Set(kg);
                const jedes = alles || S.kopf === null;
                if (voll || S.kopf === null) {
                    S.kopf = new Map();
                    kopfOrdnung = C.kopf.map((z) => z[0]);
                }
                const KT = AnazhRealm.KOPF_TEIL;
                for (const z of C.kopf) {
                    const k = z[0];
                    if (!jedes && !besuch.has(k)) continue;
                    if (alles || !S.kopfStuecke.has(k)) yield* r._standFrageGang(z, K);
                    // das Stück, wie es jetzt steht, reist — der Besen, der es danach regt, merkt es für den nächsten Stand
                    kg.delete(k);
                    const s = S.kopfStuecke.get(k) || "";
                    const g = S.kopf.get(k);
                    if (typeof s === "string") {
                        if (g !== s) {
                            S.kopf.set(k, s);
                            teile.push(KT + k);
                            stuecke.push(s);
                        }
                    } else {
                        // je Glied: die Reihe, wo sie sich regte (ein Glied, das fiel, fällt im Faden mit ihr), dann jedes
                        // andere Stück
                        const G = g && typeof g === "object" ? g : { reihe: null, stk: new Map() };
                        if (G.reihe !== s.reihe) {
                            G.reihe = s.reihe;
                            kopfGlieder[k] = s.ordnung;
                            const lebt = new Set(s.ordnung);
                            for (const m of G.stk.keys()) if (!lebt.has(m)) G.stk.delete(m);
                        }
                        for (const m of s.ordnung) {
                            const p = s.stk.get(m);
                            if (G.stk.get(m) === p) continue;
                            G.stk.set(m, p);
                            teile.push(KT + k + KT + m);
                            stuecke.push(p);
                        }
                        S.kopf.set(k, G);
                    }
                    if (schritt()) yield;
                }
            }
            // die ruhigen Felder mit eigener Art (Marke oder eigenes Urteil), die aus keiner Liste folgen — ohne `alles` nur die
            // gefegten (und ein Feld ohne Gedächtnis)
            for (const z of C.ruhig) {
                if (!alles && !S.gefegt.has(z[0]) && S.zeilen.has(z[0])) continue;
                feld(z, alles);
                if (schritt()) yield;
            }
            yield* listenGang();
        };
        // (3) DIE LISTEN und (4) die Felder, die aus ihnen folgen (auch das Siegel geht sie, wo sich eine Menge regte)
        const listenGang = function* (nur = C.listen) {
            for (const z of nur) {
                const k = z[0],
                    art = z[2];
                const L = r._standListe(k);
                const ganz = !takt || (art.alle && art.alle(K));
                const LK = listen[k] || (listen[k] = { teile: [] });
                const neu = LK.teile;
                const stk = listenStuecke[k] || (listenStuecke[k] = []);
                // die gefegten Glieder dieses Stands (was der Besen zwischen den Schritten fegt, trägt der nächste)
                const gef = L.gefegt;
                L.gefegt = new Set();
                // ein Glied geprüft: neu serialisiert, wenn es kein Gedächtnis hat oder seine Marke sich änderte → geändert?
                const pruefe = (g, m) => {
                    const marke = art.marke(g, m, K);
                    S.werk += 1;
                    if (m.json !== null && marke && gleich(m.marke, marke)) return false;
                    m.marke = marke;
                    const json = JSON.stringify(art.glied(g));
                    S.werk += 2 + json.length / 128;
                    if (json === m.json) return false;
                    m.json = json;
                    return true;
                };
                const menge = art.menge ? art.menge(K) : L.menge;
                const neueMenge = ganz || !L.glieder || !gleich(L.menge, menge);
                if (voll || neueMenge) {
                    const glieder = neueMenge ? (art.listeGang ? yield* art.listeGang(K) : art.liste(K)) : L.glieder;
                    // DER ANHANG: im Takt wächst die Liste meist nur am Ende (die Geburt, `push`) — bei gleichem Anfang fragt der
                    // Stand nur das neue Ende, und die Ordnung reist als Anhang. Bis speicher-k2-anhang lief jeder neue Bau über
                    // alle Glieder (je Glied das Gedächtnis und der Ordnungs-Vergleich), und die ganze Ordnung ging geklont an den
                    // Faden.
                    const alt = L.glieder;
                    const anhaengen = !voll && !ganz && alt && alt !== glieder && alt.length <= glieder.length;
                    let ab = 0;
                    if (anhaengen) while (ab < alt.length && glieder[ab] === alt[ab]) ab++;
                    S.werk += ab / 64;
                    // DER EINTRITT: der Faden hält nur die Glieder seiner Ordnung (ein Glied, das sie verlässt, verwirft er) — ein
                    // Glied, das in sie eintritt, reist darum immer, frisch geprüft, auch wenn die Seite ein Gedächtnis von ihm hat
                    // (ein Bauplan, der wieder genannt wird oder nicht mehr seine Geburt ist, `_bauplaeneDesStands`; der Besen fegt
                    // auch ein ausgetretenes). Gemerkt je Glied an der Ordnung, in die es zuletzt reiste (`m.og`, die Ordnungen
                    // zählt `L.og`).
                    const og = L.og || 0;
                    if (anhaengen && ab === alt.length) {
                        // ein Glied des Endes ist dem Faden neu
                        const anhang = [];
                        for (let j = ab; j < glieder.length; j++) {
                            const m = r._standGlied(L, glieder[j]);
                            pruefe(glieder[j], m);
                            gef.add(m);
                            L.ordnung.push(m.s);
                            m.og = og;
                            anhang.push(m.s);
                            if (schritt()) yield;
                        }
                        for (const m of gef) {
                            neu.push(m.s);
                            stk.push(m.json);
                        }
                        // trägt der Stand schon die Ordnung (ein Durchgang davor), steht das Ende in ihr
                        if (anhang.length && !LK.ordnung) LK.anhang = (LK.anhang || []).concat(anhang);
                    } else {
                        const ord = new Array(glieder.length);
                        const ms = new Array(glieder.length);
                        for (let j = 0; j < glieder.length; j++) {
                            const m = (ms[j] = r._standGlied(L, glieder[j]));
                            const eintritt = m.og !== og;
                            const geaendert = (ganz || eintritt || m.json === null) && pruefe(glieder[j], m);
                            if (voll || geaendert || eintritt || gef.has(m)) {
                                neu.push(m.s);
                                stk.push(m.json);
                            }
                            ord[j] = m.s;
                            if (schritt()) yield;
                        }
                        if (voll || !gleich(L.ordnung, ord)) {
                            LK.ordnung = L.ordnung = ord;
                            delete LK.anhang;
                            L.og = og + 1;
                            for (const m of ms) m.og = L.og;
                        }
                    }
                    L.glieder = glieder;
                    L.menge = art.menge ? menge : [glieder];
                } else
                    for (const m of gef) {
                        neu.push(m.s);
                        stk.push(m.json);
                    }
                if (neu.length || LK.ordnung) L.gen++;
                K.listenGen[k] = L.gen;
                K.listenZahl[k] = L.glieder.length;
                S.werk += 1;
                yield;
            }
            for (const z of C.ausListen) {
                feld(z, true);
                yield;
            }
        };
        // ein Gang, der alles fragt (die Hand regte sich), geht vor dem Besen (`_standBesen`)
        S.dringend = !takt || voll || K.geaendert.includes("playerInventory");
        yield* durchgang(S.dringend);
        // (5) DIE EDITS: angehängt seit dem letzten Stand, ganz, wenn ihre Liste neu ist — gepackt in Scheiben je 256 Edits
        // (`P`: die Edits [ab, ab + n) der Liste `eds`); was bis zum Siegel dazukam, packt das Siegel
        const E = S.edits;
        let P = null;
        const einVon = (eds) => (eds && eds.einLog ? eds.einLog.length : 0);
        const packStart = () => {
            const eds = (this.state.worldMeta || {}).voxelEdits || null;
            const zahl = eds ? eds.length : 0;
            const ganzE = voll || eds !== E.ref || zahl < E.n;
            // ein Edit, der VOR spätere trat (mp-folge, `editEinreihen`), verschob sie: der Anhang beginnt an seiner Stelle
            const [abE, ein] = globalThis.__gelaendeCore.editsNeuAb(eds, E.n, E.ein);
            const ab = ganzE ? 0 : abE;
            P = {
                eds,
                ein: ganzE ? (eds && eds.einLog ? eds.einLog.length : 0) : ein,
                ganz: ganzE,
                ab,
                n: 0,
                ...AnazhRealm._editPack(zahl - ab),
            };
        };
        const packen = (bis) => {
            if (P.ab + P.modus.length < bis) {
                const neu = AnazhRealm._editPack(bis - P.ab);
                neu.xyzr.set(P.xyzr.subarray(0, P.n * 4));
                neu.modus.set(P.modus.subarray(0, P.n));
                neu.akt.set(P.akt.subarray(0, P.n));
                for (let j = 0; j < P.n; j++) neu.wer[j] = P.wer[j];
                Object.assign(P, neu);
            }
            for (let i = P.ab + P.n, j = P.n; i < bis; i++, j++) AnazhRealm._editPacken(P, j, P.eds[i]);
            S.werk += (bis - P.ab - P.n) / 32;
            P.n = bis - P.ab;
        };
        packStart();
        while (P.n < P.modus.length) {
            packen(Math.min(P.ab + P.n + 256, P.ab + P.modus.length));
            yield;
        }
        // (6) der übrige Augenblick (Lage, Uhr): je Feld ein Schritt, der letzte vor dem Siegel
        for (const z of C.augenblick)
            if (z !== hand) {
                feld(z, true);
                yield;
            }
        // (7) DIE NACHRICHT (`bauen`): die Hand des ersten Schritts, die Edits bis jetzt, die Teile als EINE Zeichenkette, die
        // Ordnung der Tafel — der Kopf an der Stelle seines ersten Felds, jede Liste, die Edits, jedes eigene Feld mit Wert, neu nur,
        // wo ein Feld seinen Wert gewann oder verlor (`_standFrage`) oder die Tafel wuchs
        const handStueck = () => {
            const json = S.zeilen.get(hand[0]).json;
            if (json !== undefined) (teile.push(hand[0]), stuecke.push(json));
        };
        if (hand && (voll || handNeu)) handStueck();
        let ordnung = null;
        const bauen = () => {
            const eds = (this.state.worldMeta || {}).voxelEdits || null;
            const zahl = eds ? eds.length : 0;
            if (eds !== P.eds || zahl < P.ab + P.n || einVon(eds) !== P.ein) packStart();
            packen(zahl);
            let alleStuecke = stuecke;
            for (const k in listen) alleStuecke = alleStuecke.concat(listenStuecke[k]);
            const daten = alleStuecke.join("\u0001");
            S.werk += 2 + daten.length / 1024;
            const nachricht = { teile, listen, daten };
            if (kopfOrdnung) nachricht.kopfOrdnung = kopfOrdnung;
            for (const k in kopfGlieder) (nachricht.kopfGlieder || (nachricht.kopfGlieder = {}))[k] = kopfGlieder[k];
            if (voll || !S.ordnung || ordnung) {
                ordnung = [];
                let mitKopf = false;
                for (const z of tafel) {
                    const k = z[0],
                        art = z[2];
                    if (k === "voxelEdits" || (art && art.liste)) ordnung.push(k);
                    else if (art) S.zeilen.get(k).json !== undefined && ordnung.push(k);
                    else if (!mitKopf) mitKopf = ordnung.push("") > 0;
                }
                nachricht.ordnung = S.ordnung = ordnung;
            }
            const transfer = [];
            if (P.ganz || P.n) {
                nachricht.edits = { ab: P.ab, xyzr: P.xyzr, modus: P.modus, wer: P.wer, akt: P.akt };
                transfer.push(P.xyzr.buffer, P.modus.buffer, P.akt.buffer);
            }
            return { nachricht, transfer };
        };
        let fertig = bauen();
        yield;
        // (8) DAS SIEGEL (EIN Task): der Stand trägt die Welt seines Stempels — die Hand an ihrer Marke: regte sie sich im Gang
        // (ein Akt zwischen den Schritten), fragt dieser Task alles nach; die Menge jeder Liste: regte sie sich (ein Bau, eine
        // Geburt, ein Tod), geht er die Listen nach; kamen Edits dazu, packt er sie (gate:persistence (T): ein Stand, der die
        // Edits seines Stempels trug, aber die Bauten eines früheren Schritts, war ein halbes Schreiben)
        K.bauten = this._standBauten();
        const nochmal = !!hand && this._standFrage(hand, K);
        const regte = C.listen.filter((z) => z[2].menge && !gleich(this._standListe(z[0]).menge, z[2].menge(K)));
        const mengeNeu = regte.length > 0;
        if (nochmal) (this._standZug(durchgang(true)), handStueck());
        else if (mengeNeu) this._standZug(listenGang(regte));
        const eds = (this.state.worldMeta || {}).voxelEdits || null;
        if (nochmal || mengeNeu || eds !== P.eds || (eds ? eds.length : 0) !== P.ab + P.n || einVon(eds) !== P.ein)
            fertig = bauen();
        E.ref = P.eds;
        E.n = P.ab + P.n;
        E.ein = P.ein;
        return fertig;
    }

    // Ein Gang in einem Zug (jeder Ruf außer dem Besen; das Siegel, das nachfragt) → sein Ergebnis
    _standZug(g) {
        let s;
        do s = g.next();
        while (!s.done);
        return s.value;
    }

    // Der Kontext eines Stands und eines Besen-Schritts: die Bauten des Stands, die Spanne der Chunks, die Generationen der
    // Listen, die Felder, die sich in diesem Stand änderten.
    _standKontext() {
        const r = this;
        return {
            bauten: this._standBauten(),
            bodenNeu: true,
            // die Spanne erst, wenn ein Boden gefragt wird (der Augenblick des Stands fragt keinen)
            get span() {
                if (this._span === undefined) this._span = r._voxelChunkConfig(0).span;
                return this._span;
            },
            listenGen: {},
            listenZahl: {},
            geaendert: [],
        };
    }

    // EIN Feld der Tafel gefragt (der Augenblick des Stands oder der Besen): sein JSON neu, wo es keine Marke hat oder sie sich
    // regte; ein Feld des Kopfs hält sein Stück (`"k":JSON`, leer ohne Wert). Ein Glied eines Objekt-Felds darf als fertiges
    // Stück JSON kommen (`AnazhRealm.STAND_ROH`, der Erdbau: `_erdbauStueck`) — gleiches Stück, dasselbe Glied ohne neuen Text.
    // Das Werk zählt die Frage und je 128 Bytes JSON; ein Objekt-Feld des Kopfs (worldMeta) geht im Gang und im Besen je Glied
    // einen Schritt (`_standFrageGang`; als EIN Schritt kalt 0,19 ms, headless), jeder andere Ruf in einem Zug. → anders als sein
    // Gedächtnis (ein neues immer)?
    _standFrage(z, K) {
        return this._standZug(this._standFrageGang(z, K));
    }
    *_standFrageGang(z, K) {
        const S = this._speicher;
        const k = z[0],
            wert = z[1],
            art = z[2];
        S.werk += 1;
        if (!art) {
            const v = wert(true, K);
            // ein schlichtes Objekt je Glied (`"m":JSON`, in der Reihe seiner Schlüssel, ohne die undefined) — dieselben Bytes wie
            // JSON.stringify des Ganzen; jedes andere Feld als EIN Stück
            if (
                v &&
                typeof v === "object" &&
                Object.getPrototypeOf(v) === Object.prototype &&
                typeof v.toJSON !== "function"
            ) {
                const a = S.kopfStuecke.get(k);
                const alt = a && typeof a === "object" ? a : null;
                const [ordnung, stk, roh, nr] = [[], new Map(), new Map(), (S.frageNr = (S.frageNr || 0) + 1)];
                S.werk += 2;
                yield;
                let wy = S.werk;
                for (const m of Object.keys(v)) {
                    // das fertige Stück trägt nur ein Objekt (`STAND_ROH`); ein leerer Text ist ein Wert — bis platz4 gab `"" && …`
                    // den leeren Text als Stück: `"slug":` ohne Wert, der ganze Stand kein JSON mehr (eine Welt mit `slug: ""`)
                    const r = v[m] && typeof v[m] === "object" ? v[m][AnazhRealm.STAND_ROH] : undefined;
                    const j = r !== undefined ? r : JSON.stringify(v[m]);
                    if (j === undefined) continue;
                    ordnung.push(m);
                    if (r !== undefined) roh.set(m, r);
                    stk.set(
                        m,
                        alt && r !== undefined && alt.roh.get(m) === r ? alt.stk.get(m) : JSON.stringify(m) + ":" + j
                    );
                    S.werk += 0.25 + (r !== undefined ? 0 : j.length / 128);
                    if (S.werk - wy >= 1) (yield, (wy = S.werk));
                }
                // Gang und Besen fragen nebeneinander: eine jüngere Frage desselben Felds, die vorher fertig war, gilt
                const b = S.kopfStuecke.get(k);
                const jetzt = b && typeof b === "object" ? b : null;
                if (jetzt && jetzt.nr > nr) return false;
                const reihe = JSON.stringify(ordnung);
                if (jetzt && jetzt.reihe === reihe && ordnung.every((m) => jetzt.stk.get(m) === stk.get(m)))
                    return false;
                S.kopfStuecke.set(k, { ordnung, reihe, stk, roh, nr });
                S.kopfGefegt.add(k);
                return true;
            }
            const j = JSON.stringify(v);
            S.werk += j === undefined ? 0 : j.length / 128;
            const s = j === undefined ? "" : JSON.stringify(k) + ":" + j;
            if (S.kopfStuecke.get(k) === s) return false;
            S.kopfStuecke.set(k, s);
            S.kopfGefegt.add(k);
            return true;
        }
        const alt = S.zeilen.get(k);
        const marke = art.marke ? art.marke(K) : null;
        if (marke && alt && alt.marke && marke.length === alt.marke.length && marke.every((v, j) => v === alt.marke[j]))
            return false;
        const v = wert(true, K);
        const json = v === undefined ? undefined : JSON.stringify(v);
        S.werk += 2 + (json === undefined ? 0 : json.length / 128);
        S.zeilen.set(k, { marke, json });
        if (!alt || (alt.json === undefined) !== (json === undefined)) S.ordnung = null;
        if (alt && alt.json === json) return false;
        if (alt) K.geaendert.push(k);
        return true;
    }

    // Das Gedächtnis einer Liste im Stand (ihre Glieder, Menge, Ordnung, je Glied Seriennummer, Marke und JSON; die gefegten).
    _standListe(k) {
        const S = this._speicher;
        if (!S.listen.has(k))
            S.listen.set(k, {
                glieder: null,
                menge: null,
                ordnung: [],
                memo: new WeakMap(),
                gefegt: new Set(),
                gen: 0,
            });
        return S.listen.get(k);
    }

    _standGlied(L, g) {
        let m = L.memo.get(g);
        if (!m) L.memo.set(g, (m = { s: ++this._speicher.seriell, marke: null, json: null }));
        return m;
    }

    // DER BESEN DES STANDS (Lehre 14: im Leerlauf vorgebacken): in den Leerlauf-Fenstern des Haupt-Fadens prüft er die Glieder
    // der Listen reihum (die Bauten, die Baupläne, die Wesen) und serialisiert die geänderten — der Takt-Stand reicht nur sie
    // weiter. Eine Runde (`_standFegeRunde`) beginnt mit der frischen Menge der Baupläne (ein neuer oder gefallener ohne
    // Inventar-Akt kommt so spätestens eine Runde später); jedes Glied ist einmal je Sicherungs-Abstand dran, ein neues sofort.
    // JE FENSTER HÖCHSTENS `STAND_TAKT.werk` (speicher.K2#2), gezählt am Werk der Schritte (je Glied, je Marke, je Byte JSON;
    // ein Wesen in zwei Schritten), nie an der Uhr: ohne
    // Cross-Origin-Isolation ist performance.now() 100 µs grob, und das Budget von 0,05 ms gegen sie lief in jedem Fenster über
    // (bis speicher-takt; headless mit 5-µs-Uhr je Fenster p50 0,085 / p95 0,54 / max 2,2 ms — worldMeta EIN Glied von
    // 0,4 ms, der Neubau der Runde samt Menge der Baupläne 0,3 ms). → die ms, bis wieder ein Glied fällig ist (der Besen
    // schläft so lange).
    _standFegen(frist) {
        const S = this._speicherZustand();
        if (!this.state.worldMeta || !this.state.playerMesh) return 1000;
        const F = S.fege || (S.fege = { runde: null, n: 0, guthaben: 0, zeit: performance.now(), beginn: 0 });
        // das Guthaben: so viele Glieder, dass jedes einmal je Sicherungs-Abstand dran ist (ein neues prüft der Stand selbst)
        const jetzt = performance.now();
        const abstand = 1000 * this.state.saveInterval;
        F.guthaben = Math.min(F.n + 1, F.guthaben + ((jetzt - F.zeit) * F.n) / abstand);
        F.zeit = jetzt;
        // nichts fällig: ein Glied ist alle Abstand/Länge dran, eine Runde ohne Glieder einmal je Abstand (bis speicher-takt
        // lief der Besen in JEDEM Leerlauf-Fenster und baute dort den Kontext samt Bauten-Filter)
        const ruhe = () =>
            F.runde
                ? Math.max(0, ((1 - F.guthaben) * abstand) / Math.max(1, F.n))
                : F.n
                  ? 0
                  : Math.max(0, abstand - (performance.now() - F.beginn));
        if (ruhe() > 0) return ruhe();
        const w0 = S.werk;
        while ((frist.timeRemaining() > 1 || frist.didTimeout) && S.werk - w0 < AnazhRealm.STAND_TAKT.werk) {
            if (!F.runde) {
                // die Länge der Runde, bis sie gezählt ist: die Felder und die Glieder des Gedächtnisses
                let n = this._standTafel().length;
                for (const L of S.listen.values()) n += L.glieder ? L.glieder.length : 0;
                Object.assign(F, { runde: this._gang("standFege", () => this._standFegeRunde()), n: Math.max(F.n, n), beginn: jetzt }); // prettier-ignore
            }
            if (F.guthaben < 1) break;
            const s = F.runde.next();
            S.werk += 1;
            if (s.done) {
                F.runde = null;
                F.n = s.value;
                if (!F.n) break;
                continue;
            }
            F.guthaben -= s.value || 0;
            if (frist.didTimeout) break;
        }
        return ruhe();
    }

    // EINE RUNDE DES BESENS in Schritten: je ruhiges Feld und je Glied der Listen ein Schritt (`yield 1`, ein Glied des Guthabens),
    // die Menge der Baupläne in Scheiben (`yield` ohne Glied). → die Zahl der Glieder der Runde
    *_standFegeRunde() {
        const S = this._speicher;
        const K = this._standKontext();
        let n = 0;
        S.werk += 8;
        yield 0;
        for (const z of this._standTafel()) {
            const [k, wert, art] = z;
            // ein ruhiges Feld ist ein Glied ohne Liste (der Augenblick und was aus den Listen folgt fragt der Stand)
            if (wert && !(art && (art.ausListen || art.augenblick))) {
                if ((yield* this._standFrageGang(z, K)) && art) S.gefegt.add(k);
                n++;
                yield 1;
            }
            if (!art || !art.liste) continue;
            const L = this._standListe(k);
            if (!L.glieder) {
                L.glieder = art.listeGang ? yield* art.listeGang(K) : art.liste(K);
                L.menge = art.menge ? art.menge(K) : [L.glieder];
            } else if (!art.menge) {
                const frisch = art.listeGang ? yield* art.listeGang(K) : art.liste(K);
                if (frisch.length !== L.glieder.length || frisch.some((g, j) => g !== L.glieder[j])) L.menge = null;
                S.werk += frisch.length / 64;
            }
            for (const g of L.glieder) {
                const m = this._standGlied(L, g);
                const marke = art.marke(g, m, K);
                S.werk += 1;
                n++;
                const gleich = m.json !== null && marke && marke.length === (m.marke || []).length;
                if (!gleich || !marke.every((v, j) => v === m.marke[j])) {
                    // zwei Schritte: das Glied (seine Werte jetzt), dann sein JSON — Marke und JSON wechseln zusammen; prüfte ein
                    // Stand das Glied dazwischen (`pruefe`), gilt sein jüngeres JSON
                    const [vor, o] = [m.marke, art.glied(g)];
                    S.werk += 1;
                    yield 0;
                    if (m.marke === vor) {
                        const json = JSON.stringify(o);
                        S.werk += 1 + json.length / 128;
                        m.marke = marke;
                        if (json !== m.json) ((m.json = json), L.gefegt.add(m));
                    }
                }
                yield 1;
            }
        }
        return n;
    }

    // DER SPEICHER-FADEN (speicher-faden.js, Lehre 24): lazy geboren, EIN Faden je Seite; jede Antwort löst die Zusage ihrer
    // Nachricht. Ein verworfener Stand bricht laut (`_bruchMelden`) und lässt das Modell fallen: die nächste Sicherung sendet
    // die Welt ganz. Ohne Platte (null-origin der inneren Welt) sagt es die Seite einmal laut.
    _speicherAuftrag(nachricht, transfer = [], zusage = true, spaeter = false) {
        const S = this._speicherZustand();
        if (!S.faden) {
            S.faden = new Worker(`speicher-faden.js?v=${AnazhRealm.VERSION}`, { name: "speicher" });
            S.faden.onmessage = (e) => {
                const a = e.data;
                const w = S.warten.get(a.n);
                S.warten.delete(a.n);
                if (a.ohnePlatte && !this._speicherOhnePlatte) {
                    this._speicherOhnePlatte = true;
                    this.log(
                        `IndexedDB nicht verfügbar (${a.ohnePlatte}) — der Stand lebt nur bis zum Verlassen der Welt.`,
                        "WARN"
                    );
                }
                if (!a.ok) {
                    if (a.op === "stand") S.welt = null;
                    this._bruchMelden(`SPEICHER: der Faden verwarf ${a.op} — ${a.grund}`);
                }
                if (w) w(a);
            };
        }
        nachricht.n = ++S.n;
        // DER STAND DES BESENS REIST IM NÄCHSTEN FENSTER (`spaeter`, speicher.K2): sein Bild trägt das Zusammensetzen, das
        // nächste den Klon an den Faden (postMessage allein ~0,03–0,05 ms headless); jede Nachricht danach schickt ihn vorher —
        // die Ordnung der Ops bleibt, die Schranke (`_speicherStill`) steht hinter ihm
        S.schicke();
        if (spaeter) return void (S.unterwegs = [Object.assign(nachricht, { leise: true }), transfer]);
        // ohne Zusage (der Stand, die Ablage, das Löschen): niemand wartet, der Faden antwortet nur den Bruch (`leise`); die
        // Schranke (`_speicherStill`) steht hinter jeder früheren Nachricht
        if (!zusage) return S.faden.postMessage(Object.assign(nachricht, { leise: true }), transfer);
        return new Promise((ok) => {
            S.warten.set(nachricht.n, ok);
            S.faden.postMessage(nachricht, transfer);
        });
    }

    // Die Sicherung der lebenden Welt an den Faden: die Änderung seit dem letzten Stand (ganz, wenn der Faden kein Modell
    // dieser Welt hält). DER RUF DES TAKTS (Autosave, Edit-Timer; Lehre 14) merkt nur, DASS ein Stand aussteht — ihn setzt der
    // Besen in seinen nächsten Fenstern mit Platz in Schritten zusammen (`_standNachholen`; er schläft höchstens 1 s, darum
    // weckt ihn der Ruf nicht mehr: clearTimeout und Leerlauf-Auftrag waren das halbe Bild des Rufs), spätestens nach
    // `STAND_TAKT.fristMs`; jeder andere Ruf, die Schranke (`_speicherStill`) und das Verlassen setzen ihn vorher in einem Zug.
    // Bis speicher-takt setzte jeder Ruf den Stand im Takt zusammen: je Ruf p95 5 ms auf der Radeon (speicher.K2, eeaff9d6).
    // PLATTE VOR ZEIGER: aufgeschoben wird nur, wo der Zeiger (`anazhRealmActiveWorld`) schon auf dieser Welt steht — der
    // Stand, nach dem saveState den Zeiger bewegt, geht in einem Zug an den Faden.
    _standSichern(welt, takt) {
        const S = this._speicherZustand();
        this._standBesen();
        if (takt && this._aktivZeiger === welt) {
            S.ausstehend = {
                welt,
                bis: (S.ausstehend || { bis: performance.now() + AnazhRealm.STAND_TAKT.fristMs }).bis,
            };
            return;
        }
        S.ausstehend = null;
        this._standSenden(welt, takt);
    }

    // Der ausstehende Stand des Takts, jetzt: nur für die Welt, deren Ruf ihn verlangte (die worldId erneut geprüft), nie in
    // eine halb geladene (die Sperre des Ladens verlangt ihn nach dem Laden ganz). `spaeter` (der Besen): EIN Schritt des Gangs
    // (`_standGehen`), ein begonnener Gang geht vor; sonst der begonnene und der ausstehende in einem Zug. DER STEMPEL IST DAS
    // SIEGEL: der Stand trägt die Welt seines letzten Schritts, also seine Zeit — bis zum Schnitt trug er die des Rufs (bis
    // `fristMs` älter als sein Inhalt; gate:persistence (T) 6 halbe Schreiben in 8 Toden, die Rettungs-Kette verglich
    // `lastPlayed` mit einer Lüge).
    _standNachholen(spaeter = false) {
        const S = this._speicher;
        if (!S) return;
        if (S.gang) {
            this._standGehen(spaeter);
            if (spaeter) return;
        }
        const a = S.ausstehend;
        if (!a) return;
        S.ausstehend = null;
        if (this._ladeSperre) return void (this._ladeSperre.verlangt = true);
        if (this.state.worldMeta && this.state.worldMeta.worldId === a.welt) this._standSenden(a.welt, true, spaeter);
    }

    // Ein Stand beginnt (ein begonnener geht vorher in einem Zug zu Ende): voll, wo der Faden kein Modell dieser Welt hält —
    // die Gedächtnisse der Seite bleiben, gesendet wird alles.
    _standSenden(welt, takt, spaeter = false) {
        const S = this._speicher;
        if (S.gang) this._standGehen(false);
        const voll = S.welt !== welt;
        if (voll) Object.assign(S, { edits: { ref: null, n: 0 }, ordnung: null, kopf: null });
        S.welt = welt;
        // (der EINE Fahrer des Gangs, `_gang`: reißt ein Abbruch der Tür ihn mitten im Schritt ab, beginnt er neu und VOLL — die
        // Gedächtnisse des halben Gangs gelten nicht, wie nach einem Bruch)
        const G = (S.gang = { g: null, welt, voll });
        G.g = this._gang("stand", (abriss) => {
            if (abriss) {
                G.voll = true;
                Object.assign(S, { edits: { ref: null, n: 0 }, ordnung: null, kopf: null });
            }
            return this._standAenderung(G.voll, takt);
        });
        this._standGehen(spaeter);
    }

    // DER GANG DES STANDS: `spaeter` (der Besen) geht Schritte, bis das Fenster sein Werk trägt (`STAND_TAKT.werk`), sonst
    // alle; das Siegel gibt die Nachricht an den Faden (der Besen schickt sie im nächsten Fenster). Lädt die Seite, oder trägt
    // sie eine andere Welt, geht nie ein halber Stand an den Faden: der Gang fällt ganz, und der nächste Stand sendet die Welt
    // voll (die Seite traut dem Modell des Fadens nicht mehr); ebenso, wenn ein Schritt bricht (der Bruch fliegt weiter).
    _standGehen(spaeter) {
        const S = this._speicher;
        const G = S.gang;
        const wm = this.state.worldMeta;
        if (this._ladeSperre || !wm || wm.worldId !== G.welt) {
            Object.assign(S, { gang: null, welt: null, dringend: false });
            if (this._ladeSperre) this._ladeSperre.verlangt = true;
            return;
        }
        const w0 = S.werk;
        let s;
        try {
            do ((s = G.g.next()), (S.werk += 1));
            while (!s.done && (!spaeter || S.werk - w0 < AnazhRealm.STAND_TAKT.werk));
        } catch (e) {
            Object.assign(S, { gang: null, welt: null, dringend: false });
            throw e;
        }
        if (!s.done) return;
        Object.assign(S, { gang: null, dringend: false });
        const { nachricht, transfer } = s.value;
        S.at = Date.now();
        Object.assign(nachricht, { op: "stand", welt: G.welt, at: S.at, voll: G.voll });
        this._speicherAuftrag(nachricht, transfer, false, spaeter);
    }

    // Was die Seite vom Faden weiß: das Modell der Welt (`welt`, das JSON je Feld, die Glieder je Liste, die gesendeten Edits);
    // der Gang eines Stands (`gang`) und das Werk aller Schritte (`werk`: der Zähler der Budgets, nie die Uhr).
    _speicherZustand() {
        return (
            this._speicher ||
            (this._speicher = {
                faden: null,
                n: 0,
                warten: new Map(),
                welt: null,
                at: 0,
                seriell: 0,
                zeilen: new Map(),
                kopfStuecke: new Map(),
                kopfGefegt: new Set(),
                gefegt: new Set(),
                listen: new Map(),
                edits: { ref: null, n: 0 },
                ordnung: null,
                unterwegs: null,
                gang: null,
                werk: 0,
                // der zusammengesetzte Stand des Besens an den Faden (vor jeder anderen Nachricht und im nächsten Fenster)
                schicke() {
                    if (!this.unterwegs) return;
                    const [m, t] = this.unterwegs;
                    this.unterwegs = null;
                    this.faden.postMessage(m, t);
                },
            })
        );
    }

    // Der Besen läuft ab dem Boot in Leerlauf-Fenstern (ohne die API im nächsten Task: ohne Frist) — EINMAL gestartet; er
    // schläft, bis wieder ein Glied fällig ist (höchstens 1 s). Der Gang des Stands (ein Schritt je Fenster mit Platz, ein
    // ausstehender spätestens nach seiner Frist) und das Fegen wechseln sich ab — nie beide mit Werk in einem Fenster.
    _standBesen() {
        const S = this._speicherZustand();
        if (S.besen) return;
        S.besen = true;
        // DAS GANZE FENSTER, JE SCHRITT EIN TASK: hat das Leerlauf-Fenster Platz, geht der nächste Schritt als eigener Task (der
        // Kanal) bis zur Frist des Fensters — nie mehr als `STAND_TAKT.werk` in einem Task, und der Stand wartet nicht ein Bild je
        // Schritt (der volle Stand nach dem Boot brauchte so 5,9 s, headless mit dem Treiber von gate:persistence (T))
        const kanal = new MessageChannel();
        let fenster = null;
        kanal.port1.onmessage = () => lauf(fenster);
        const weiter = (T) =>
            fenster && fenster.timeRemaining() > T.restMs
                ? kanal.port2.postMessage(0)
                : this._imLeerlauf(lauf, T.schrittMs);
        const lauf = (f) => {
            const [frist, T] = [f || { timeRemaining: () => 0, didTimeout: true }, AnazhRealm.STAND_TAKT];
            // die Frist des Fensters reist mit seinen Tasks (die Uhr ist grob, die Frist misst Millisekunden)
            if (f && f !== fenster) {
                const ende = performance.now() + f.timeRemaining();
                fenster = { timeRemaining: () => Math.max(0, ende - performance.now()), didTimeout: f.didTimeout };
            }
            // JE TASK EIN SCHRITT (speicher.K2: kein Task trägt mehr als `STAND_TAKT.werk`): der Versand, ein Schritt des
            // Gangs oder das Fegen
            if (S.unterwegs) return void (S.schicke(), weiter(T));
            const raum = frist.didTimeout || frist.timeRemaining() > 1;
            const stand = (S.gang && raum) || (S.ausstehend && (raum || performance.now() >= S.ausstehend.bis));
            // GANG UND BESEN IM WECHSEL: steht ein Stand an, fegt der Besen jeden dritten Task (wo ein Glied fällig ist), die
            // anderen geht der Gang — ein Stand je Sicherungs-Abstand ließe den Besen sonst verhungern (gefegt wird zwischen
            // den Schritten, die Mengen des Gangs stehen bei ihrem Beginn fest); ein dringender Gang (die Hand regte sich, der
            // volle Stand) geht jeden
            S.zug = ((S.zug || 0) + 1) % 3;
            S.besenZug = !stand || (!S.dringend && S.zug === 0);
            const w = S.werk;
            const ruhe = S.besenZug ? this._standFegen(frist) : 0;
            if (stand && (!S.besenZug || S.werk === w)) this._standNachholen(true);
            if (S.gang || S.unterwegs) return weiter(T);
            fenster = null;
            if (S.ausstehend) return this._imLeerlauf(lauf, Math.max(1, S.ausstehend.bis - performance.now()));
            // fällig Gewordenes sammelt sich (`schlafMs`): ein Fenster prüft mehrere Glieder statt eines je Bild
            const ms = ruhe > 0 ? Math.min(Math.max(ruhe, T.schlafMs), 1000) : 0;
            setTimeout(() => this._imLeerlauf(lauf, 1000), ms);
        };
        this._imLeerlauf(lauf, 1000);
    }

    // Die Schranke des Fadens: löst, wenn alles davor Gesendete fest ist (der Welt-Wechsel wartet auf sie).
    _speicherStill() {
        this._standNachholen();
        return this._speicher ? this._speicherAuftrag({ op: "still" }) : Promise.resolve({ ok: true });
    }

    // DAS VERLASSEN DER WELT (`_weltWechsel`): ihr Stand wird ihr Platz im localStorage (die Leser ohne Faden — die
    // Fusion, der Welt-Wechsel, die Rettungs-Kette ohne Platte — finden jede verlassene Welt dort) mit dem Stempel ihres
    // letzten Stands (`lastPlayed`; IndexedDB trägt denselben, die Rettungs-Kette wählt sie).
    async _speicherVerlassen() {
        this._standNachholen();
        const S = this._speicher;
        if (!S || !S.welt) return;
        const a = await this._speicherAuftrag({ op: "abbild", welt: S.welt });
        if (!a.daten) return;
        try {
            localStorage.setItem(this.worldStorageKey(S.welt), new TextDecoder().decode(a.daten));
            this.worldsIndexUpsert({ worldId: S.welt, lastPlayed: S.at });
        } catch (e) {
            this.log(
                `Der Platz der verlassenen Welt ließ sich nicht schreiben (${e.message}) — sie lebt in IndexedDB.`,
                "WARN"
            );
        }
    }

    // Der Stand von der Platte in die Form des Objekts (die Rettungs-Kette, Leser des Platzes): die kompakten Edits des
    // Speicher-Fadens {n, xyzr, modus, autoren, her} zurück nach `worldMeta.voxelEdits` (`AnazhRealm._editsAusStand`). Ein Stand
    // ohne den Teil (vor dem Speicher-Faden) bleibt, wie er ist.
    _standNormal(s) {
        const k = s && s.voxelEdits;
        if (!k || typeof k !== "object") return s;
        const edits = AnazhRealm._editsAusStand(k);
        delete s.voxelEdits;
        if (k.n) s.worldMeta = { ...(s.worldMeta || {}), voxelEdits: edits };
        return s;
    }

    // ===== IndexedDB-Persistenz =====
    // Große Welt-Snapshots leben in IndexedDB (localStorage-Wand ~5 MB je Origin, atomar je Transaktion). Es SCHREIBT allein
    // der Speicher-Faden (`_speicherAuftrag`: stand · ablegen · loeschen); die Seite liest hier beim Boot. Der winzige Index
    // (anazhRealmWorlds/Active) bleibt synchron in localStorage, dazu der Platz jeder abgelegten und verlassenen Welt.
    // Beim LESEN gewinnt IndexedDB, wenn ihr Stempel nicht älter ist (`_weltRettungsKette`).

    // Lazy-Open der EINEN DB (Promise gecacht; null = nicht verfügbar).
    _idb() {
        if (this._idbPromise !== undefined) return this._idbPromise;
        if (typeof indexedDB === "undefined") {
            this._idbPromise = Promise.resolve(null);
            return this._idbPromise;
        }
        this._idbPromise = new Promise((resolve) => {
            try {
                const req = indexedDB.open("anazhRealm", 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains("worlds")) db.createObjectStore("worlds");
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => resolve(null);
                req.onblocked = () => resolve(null);
            } catch {
                resolve(null);
            }
        });
        return this._idbPromise;
    }

    async _idbGetWorld(worldId) {
        const db = await this._idb();
        if (!db || !worldId) return null;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction("worlds", "readonly");
                const req = tx.objectStore("worlds").get(worldId);
                req.onsuccess = () => {
                    const r = req.result;
                    resolve(r && typeof r.json === "string" ? r : null);
                };
                req.onerror = () => resolve(null);
            } catch {
                resolve(null);
            }
        });
    }

    // Boot-Vorlauf (init awaitet ihn VOR der Vorlade und vor loadState): den IDB-Stand der aktiven Welt lesen und halten —
    // ob er gewinnt (frischer als der Platz) oder rettet (Platz und .bak leer oder korrupt), entscheidet die EINE
    // Rettungs-Kette `_weltRettungsKette`. Bis 10.10. lief er erst nach ensureWorldMeta: eine Welt, die nur in IndexedDB
    // lag, war da schon durch eine frische ersetzt.
    async _idbPreload() {
        this._idbPreloadedState = null;
        const activeId = this.activeWorldGet();
        const idb = activeId && (await this._idbStand(activeId));
        if (idb) this._idbPreloadedState = { worldId: activeId, ...idb };
    }

    // Der IndexedDB-Stand einer Welt in der Form der Rettungs-Kette {state, at, kaputt, bak} — null, wenn IndexedDB sie nicht
    // kennt. Leser: der Boot-Vorlauf und die Weltgrenze (was der nächste Boot lädt).
    async _idbStand(id) {
        const [rec, bak] = await Promise.all([this._idbGetWorld(id), this._idbGetWorld(id + ".bak")]);
        if (!rec && !bak) return null;
        const lies = (r) => {
            if (!r) return { state: null, at: 0, kaputt: "leer" };
            try {
                return { state: this._standNormal(JSON.parse(r.json)), at: r.at };
            } catch (e) {
                return { state: null, at: r.at, kaputt: e.message };
            }
        };
        return { ...lies(rec), bak: lies(bak) };
    }

    triggerStateDownload(stateToSave, suggestedName) {
        // Generischer Helper: stößt einen Browser-Download mit dem aktuellen
        // State an. Funktioniert auch auf CDN-Hosts ohne save-server.
        const dataStr =
            "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(stateToSave, null, 2));
        const a = document.createElement("a");
        a.setAttribute("href", dataStr);
        const stamp = new Date().toISOString().replace(/[:.]/g, "-");
        const name = suggestedName || `anazhRealmState_${stamp}.json`;
        a.setAttribute("download", name);
        document.body.appendChild(a);
        a.click();
        a.remove();
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_speicher_welten]);

// ===== ATLAS · Speicher/welten — Außen-Konstanten =====
// R5-Struktur-Textur: Boost auf das micro-Gewicht der WERK-Profile (Bauwerke, Deko, Kreaturen,
// Avatare) — Strukturen tragen mehr Mikro-Tiefe als das Terrain. LIVE-Quelle ist
// `state.atmoUniforms.r5StructureBoost` (setStructureBoost); `microBoost` ist Default + Fallback.
AnazhRealm.R5_STRUCTURE_TEXTURE = Object.freeze({
    // Multiplier auf das micro-Gewicht im werk-Profil. 1.0 = neutraler
    // Default; >1 verstärkt Mikro-Tiefe in Bauten; <1 dämpft sie. Range
    // [0.5, 2.0] sinnvoll; der Slider erlaubt [0.5, 2.5].
    microBoost: 1.3,
});
// DIE WELTGRENZE: was beim Wechsel der Welt aus der alten reist — beim Namen, sonst nichts (gate:weltgrenze).
//   geburt       die Wahl des Schöpfers, die eine neue Welt erbt (`_buildEmptyWorldSnapshot`)
//   platz        der Speicher-Platz der Seite, nur in die Lücken einer geladenen Welt (`_weltMetaWechsel`)
//   gedaechtnis  die Gedächtnisse der Seite, die welt-eigene Felder spiegeln (Erbgut, Anker, Ring, Vorschau, Dorf-Zug, der
//                Plan v2 je Ort samt Höhen und Erdbau (`_ortPlaene`), die Siedlungen der Bewohner (`_bewohnerSiedlungen`),
//                die Lichter: das wache Tor, der Licht-Pool, der die Plätze hält) —
//                sie fallen mit dem worldMeta (`_loadStateRestoreWorldMeta`)
// DER WECHSEL AM ORT (`_weltAbschied`): die Seite bleibt, was init vor der Welt schrieb (`_seite`); dazu beim Namen, weil es
// je nach Gerät vor oder nach der Welt entsteht (swiftshader legt Stoff-Pools und Uniformen erst mit dem ersten Bild an):
//   ankunft      Glieder des Zustands, die init vor der Welt schreibt und doch jede Welt neu setzt: der Leib, sein Modus,
//                das erste Weltbild — sie gehören nie zur Seite
//   seite        Glieder des Zustands, die die Seite tragen: der Renderer und seine Kette, die Bühne (Szene, Kamera, Himmel,
//                Licht, Kaskaden), jede Uniform und jede Karte, die ein bleibendes Programm liest (die Horizont-Karte der
//                Kaskaden, die Karte des Wolken-Wurfs, der Leser des Spiegels, die Umgebung des Himmels — fiel die
//                Wolken-Karte, legte jede Welt eine neue an, 0,34 MB VRAM je Wechsel, und die Stoffe lasen still die alte),
//                die Stoff-Pools, der Voxel-Faden und seine
//                Zähler, die Wahl des Spielers (Tasten, Kamera, Tag-Länge), Begleiter, KI, Klang, Messung, Log, Pass, sein
//                Name, die Werkstatt (ihre Bühne)
//   wirt         Felder am Wirt, die die Seite tragen: die Fäden, ihre Hörer und Generationen, Takt und Messung, das Buch der
//                Brüche, der Tacho, die UI-Räume, jedes Programm und seine Knoten, die Atlanten (Rauschen, Karten samt ihrer
//                Back-Schlange, Laub, Blatt, Tor-Ziele, Tor-Profile), die Vorräte je Gattung (Ofen, Glieder), die Sperre und der
//                Takt des Wechsels. Die Lesung der Bestrahlungs-Tafel (Tafel, Nummer, Anker des Himmels und der Belichtung) lebt
//                an `atmoLut` und reist mit ihm — als Felder am Wirt fielen sie, ihr Schlüssel reiste, und das Licht des Orts
//                stand nie
// Was eine Welt in eine dieser Karten malt, malt die neue neu (ihr Abschied leert sie: `_horizontKarteLeeren`).
// DER WURF DES FEUERS (`_lichtWurfK`, schatten.K5) ist ein Knoten jedes beleuchteten Programms und reist am Wirt: als Feld der
// Welt fiel er, `karten` gab seine Würfel-Tiefe frei, und jeder bleibende Stoff band die zerstörte Textur (swiftshader
// „Destroyed texture [PointShadowDepthTexture] used in a submit“ — jedes Bild schwarz, gate:schatten-terminator); der
// Abschied lässt ihn ruhen (`_lichtWurfRuht`), die neue Welt wählt ihre Quelle selbst. Ebenso das Welt-Raster der Blende
// (`_blendeRasterU`, schatten.K2).
// die Normalformen des Welt-Gesetzes (`_weltGesetz`): je Objekt einmal geprüft — der Leser der Schwere fragt je Teil-Schritt
AnazhRealm._GESETZ_NORMAL = new WeakSet();
AnazhRealm.WELT_GRENZE = Object.freeze({
    ankunft: Object.freeze([
        "playerMesh",
        "gameMode",
        "_deferredAvatarSoul",
        "_weltbildDa",
        "_weltbildWarten",
        "_nachlauf",
        "_rundumDa",
    ]),
    seite: Object.freeze([
        "renderer",
        "rendererReady",
        "_deviceLost",
        "_holzProfil",
        "_holzPixelCap",
        "_holzExplizit",
        "_traa",
        "postProcessing",
        "postProcessingFailed",
        "traaNode",
        "_traaR",
        "scenePass",
        "postProcessingUniforms",
        "godrayUniforms",
        "_ausgabeFormat",
        "_ausgabeAusgleich",
        "_ausgabeRundung",
        "_renderScaleApplied",
        "pendingDisposals",
        "tonTafel",
        "scene",
        "camera",
        "skybox",
        "skyboxUniforms",
        "starField",
        "starFieldUniforms",
        "sunMesh",
        "moonMesh",
        "directionalLight",
        "csmNode",
        "luft",
        "atmoUniforms",
        "atmoLut",
        "seasonUniforms",
        "lodUniforms",
        "windUniforms",
        "hydroSurfaceUniforms",
        "weltLicht",
        "spiegelLeser",
        "kontaktLeser",
        // DER LESER DES RÜCKSTRAHLS REIST (fluss14, Meister-Welt 5.12.): seine Knoten (`an`, `boden`, `atmo`) goss die Umgebung in
        // JEDES beleuchtete Programm (`_spiegelUmgebung` → `_rueckstrahlHalbraum`), und Programme bleiben der Seite. Fiel er mit der
        // Welt, baute die Ankunft einen neuen Satz, den nur neue Programme lasen: nach zwei Ankünften am Ort (`_kernWeltAmOrt`)
        // lasen 98 von 100 Programmen einen Boden, den niemand mehr schrieb (86 den des Boots, 12 den der ersten Ankunft) — der
        // Boden des Mittags unter der Blende der Nacht (× 66 457): jeder Bau, jede Bank, jeder Baum flächig rosa. Erlang/OTP
        // `code_change` (erlang.org/doc/system/release_handling): der Zustand eines laufenden Prozesses reist, nie ein zweiter daneben
        "rueckstrahlLeser",
        "horizontKarte",
        "wolkenKarte",
        "_skyPmrem",
        "_skyEnvRT",
        "_foliageMatCache",
        "satzStoffe",
        "voxelWorker",
        "voxelWorkerReady",
        "voxelWorkerNextRequestId",
        "voxelWorkerStateGen",
        "verbTafel",
        "padBelegung",
        "keybindings",
        "keybindRebind",
        "isPointerLocked",
        "cameraMode",
        "cameraThirdDistance",
        "cameraThirdHeight",
        "mouseSensitivity",
        "dayLengthMinutes",
        "grok",
        "llm",
        "symphony",
        "perfRegulator",
        "perfSense",
        "flightRecorder",
        "logBuffer",
        "errorLog",
        "revokedKeys",
        "signedWorlds",
        "customWorlds",
        "vibePass",
        "workshop",
        "player.name",
    ]),
    wirt: Object.freeze([
        "_speicher",
        "_speicherOhnePlatte",
        "_nebenFaeden",
        "_planetFadenStand", // der Planet-Faden (Reise): ohne Stand der Welt, er merkt Plan und Scheiben je Samen
        // der Gau-Faden (`_gauFrage`): eine andere Welt bekommt ihren Stand vor der ersten Frage (`welt`: Samen und Regionen) — bis
        // speicher 1 fiel das Feld, der Faden lebte ohne Wirt weiter, und jede Ankunft am Ort gebar einen neuen (16 → 21 Isolate)
        "_gauFadenStand",
        "_tauschLauf", // die Reihe der heißen Tausche (`_tauschReihe`): ein Tausch, der die Welt am Ort ankommen lässt, trägt sie hindurch
        // die Texte der Bücher, wie die Seite sie trägt (`_buchTexte`, die Fäden `_fadenTexte`): die Seite und jedes getauschte Buch
        // bleiben über die Ankunft am Ort — als Feld der Welt fielen sie, der nächste Tausch eines Buchs der Wurzel band seine Leser
        // mit dem Text des Servers und warf jeden getauschten Blob ab (studio1 7.12., Akt 487 → 493 an der 4851: bild-himmel lief
        // nach der Ankunft wieder als Linie, die Tür buchte ihn als getauscht)
        "_buchTexte",
        "_fadenTexte",
        "_planetAnkerJe", // der Anker je Samen (`_planetAnker`): eine reine Funktion des Samens, das zweite Boot liest ihn
        "_schichtfolgeJe", // die Schichtfolge je Ort (`_schichtfolgeDerWelt`): eine reine Funktion von Samen, Lage und Zeit
        "_quelle",
        "_bodenFaden",
        "_fadenTauschNr", // die Nummer des Faden-Tauschs (`_fadenTausch`): der Text des Fadens gehört der Seite, der Stempel der Platte trägt sie
        "_hydroWelt",
        "_fernMemoGen",
        "_takt",
        "_imTakt", // der Takt läuft (`_psoVorbau`): der Abschied mitten im Takt löscht ihn nicht
        "_gpuLeine",
        "_ltObs",
        "_ltAcc",
        "_loafObs", // das Skript-Ohr der Buch-Uhr (long-animation-frame): EIN Beobachter je Seite
        "_uploadBytesAcc",
        "_uploadBuckets",
        "_gpuTsKickMs",
        "_gpuTsPending",
        "_gpuTsLast",
        "_gpuTsAtMs",
        "_pipeLast",
        "_bruchBuch",
        "_kernWandGeprueft",
        "_fahrTachoEl",
        "_uiRooms",
        "_uiDirtyRooms",
        "_uiPulseQueued",
        "_foundryMats",
        "_geteilteGraphen",
        "_werkStoffGestalt", // der Merker des Werk-Stoffs hält Knoten der geteilten Graphen: er lebt und fällt mit ihnen
        "_naesseHimmelK",
        "_leuchtOhne",
        "_leuchtKnoten",
        "_instanzMatrixKnoten",
        "_weltNahtKnoten",
        // das Auge der Wiese und sein Pixel (`_halmImJahr`, stoff-material): der Halm des Studios (Stoff-Cache der Seite) bindet sie
        // beim Bau — fielen sie, trug er nach dem Abschied am Ort das Auge der alten Welt (Nami 5.12.: 120 m, Band 34 cm statt 2 cm)
        "_halmFerneAuge",
        "_halmFernePixel",
        // DIE KLASSE (`_halmFerneAuge`): ein Uniform, das träge am Wirt entsteht und das ein Stoff der Seite bindet (Stoff-Cache,
        // `satzStoffe`, `_foundryMats`) — fiel es am Abschied, baute die neue Welt ein zweites, und der Schreiber erreichte nur dieses
        "_wasserOptikU", // die Optik des Wassers (`_wasserOptikLeser`, wasser-hydro): `_wasserOptikWirkt` schreibt nur sie
        "_instanzMitteKnoten",
        "_baumWindKnoten",
        "_karteWindU",
        "_kamDurchKnoten",
        "_szeneTiefeKnoten",
        "_szeneTiefeWert",
        "_phantomTintU",
        "_ghostMatCache",
        "_stlWegeMatMemo",
        "_membranGraphen",
        "_membranStoffe", // der Stoff je Gesetz bindet die Textur des Bogen-Atlas (`_torProfile`) — er fällt mit ihr (A159)
        "_kaskadenS",
        "_blendeK",
        "_blendeRasterU",
        "_lichtWurfK",
        "_feldPanoGpu", // die Pipeline des Panorama-Bakes, ein Gedächtnis ihres Gesetzes (`_gpuGedaechtnis`: Gerät und Text im Schlüssel)
        "_tiefenAbbildGpu",
        "_spiegelMass",
        "_rauschAtlasCache",
        "_kartenAtlas",
        "_impostorBakeQueue",
        "_foliageAtlasTex",
        "_blattAtlasBild",
        "_torZielAtlas",
        "_torProfile",
        "_karteBuehneSatz",
        "_karteRechnerSatz",
        // (`_ofenVorratSteht` reist nicht: die Schwere der Ziel-Welt münzt andere Schlüssel der Vorlagen, ihr Vorrat steht neu, A157)
        "_ofenBestellt",
        "_gliederAuftraege",
        "_gliedKapseln",
        "_trefferGliedNamen",
        "_weltWechselSperre",
        "_weltTausch",
        "_weltWechselWartet", // die Stufe des Wechsels beim Namen (`_wechselStufe`) — sie reist über den Abschied, den sie misst
        "_weltAnfang", // die Herkunft der Welt (`_weltWechsel`, A17): ab ihr misst die Ankunft der neuen Welt, nie ab der Navigation
    ]),
    // DIE SAMMLER DES WIRTS (Koordinator 4.12., Fund von „form“: `_sprossenStand` und `_seglerSchlaege` fielen mit jedem Wechsel, eine
    // Ort-Zeile begann danach bei null und sah nie ihre drei Orte): der Nerv und jeder passive Sammler gehören dem Wirt, nicht der
    // Welt-Füllung. Ein Sammler trägt sich beim Anlegen selbst ein (`this._wirtSammler(name, neu)`, stamm/dienst.js) — keine Liste
    // von Hand; der Abschied (`_weltAbschied`) lässt jedes eingetragene Feld stehen wie `wirt`
    sammler: new Set(),
    geburt: Object.freeze(["visibility", "creator"]),
    platz: Object.freeze(["worldId", "slug", "bornAt"]),
    gedaechtnis: Object.freeze([
        "_erbgutCache",
        "_genesisRingFertig",
        "_portalPreviewFertig",
        "_portalPreviewAwaiting",
        "_autoSettlementQueue",
        "_autoSettlementRejected",
        "_autoSettlementStartHopeless",
        "_stlWegeKeys",
        "_ortPlaene",
        // die Ergebnisse der Rufer gehen mit der Welt (A193, `rufFehlt`): wer nach dem Laden fragt, findet kein Ergebnis und ruft
        "_gelaendeFormOrt",
        "_gelaendeFormFehl",
        "_linieGerufen",
        "_linieFehl",
        // die Ränder der Orte gehen mit ihren Plänen (A162, Koordinator 16.12. 08:23: der Rand einer verlassenen Adresse stand ohne
        // Plan am Ziel, die Rodung warf in jedem Takt) — kommt der Plan wieder, legt er seinen Rand neu (`_ortRandSetzen`)
        "_ortRandVon",
        "_ortRandGemeldeteOrte",
        "_ortRandListe",
        "_ortRandGemeldet",
        "_bewohnerSiedlungen",
        // die Vorräte, Lose und Züge je Zellen-Schlüssel (`_dorfBereiten`, `_ortGrundTakt`, `_dorfZugWartet`): der Schlüssel („start“,
        // „cx,cz“) ist eine Adresse IM Ort — die Reise behält worldId und state, ohne Grenze nahm das Heim nach der Reise den Vorrat,
        // das gezogene Los und den wartenden Zug des Ziels unter demselben Schlüssel (A162, reise heim: Häuser erst nach 100 s)
        "_dorfVorraete",
        "_ortGrundGezogen",
        "_ortGrundStand",
        "_dorfZugWartend",
        // die Flüge des Dorfs (Export, Wiederkehr, Wachstum): ein Flug der Heimat, der nach der Reise landet, fällt mit seiner Welt
        // (`_dorfWeltGing` fragt worldMeta) — ohne Grenze wartete das Ziel auf ihn und nahm keinen eigenen Ort (A162)
        "_stlWegePending",
        "_autoSettlementPendingKey",
        "_autoSettlementPendingOrt",
        "_ortWachsFlug",
        "_ortWachsHaeuser",
        "_portalLeuchte",
        "_leuchtPool",
        // der Anker der Sonne gehört der Welt (`_sonnenAnkerFragen`): eine Reise-Welt steht an der Breite ihres Teils, eine andere
        // Saat auf ihrem Planeten — die Frage fällt mit, die neue Welt fragt neu (der Merker je Samen am Wirt antwortet sofort)
        "_sonnenAnker",
        "_sonnenAnkerFrage",
    ]),
});
// must-preserve (taille-spec §2): Größen-Wand für unbekannte Felder (ein Riesen-Feld ist ein
// Quota-DoS) + die known-Sätze der Serialize/Restore-Zwillinge; was hier NICHT steht, reist als
// opakes Unbekanntes (_carryUnknown).
AnazhRealm.TAILLE_UNKNOWN_FIELD_MAX = 8192;
// Die leere Reihe der Stand-Tafel (eine Marke vergleicht Identität: nie je Ruf ein neues [])
AnazhRealm.STAND_LEER = Object.freeze([]);
// DER STAND DES TAKTS im Leerlauf (`_standSichern`): begonnen im nächsten Fenster mit Platz, spätestens `fristMs` nach dem Ruf;
// der Besen schläft, bis ein Glied fällig ist, mindestens `schlafMs`, und geht je Fenster — im Gang des Stands wie beim Fegen —
// höchstens `werk` (der Glied-Zähler: je Schritt ein Werk, dazu je Frage, je Marke, je Byte JSON; kalt ≈ 10 µs je Werk headless,
// gemessen am Gang: 4 Werk p95 0,19, 2 Werk p95 0,13 je Speicher-Bild; mit Schritt-Tasks im Fenster je Speicher-Bild frisch
// p50 0,025 / p95 0,105–0,125, nach 10 000 Edits p95 0,09–0,095 ms — nie an der Uhr, die ohne Cross-Origin-Isolation 100 µs
// grob ist); ein begonnener Gang geht spätestens je `schrittMs` einen Schritt, auch ohne Leerlauf (ein Schritt ist klein — mit
// der Frist eines Stands bekam er unter Last ein Fenster je Sekunde, gate:persistence (T): Stände 12 s alt), und im Fenster je
// Schritt ein Task, solange es mehr als `restMs` Platz hat
AnazhRealm.STAND_TAKT = Object.freeze({ fristMs: 1000, schlafMs: 100, werk: 2, schrittMs: 16, restMs: 2 });
// Das Zeichen eines fertigen Stücks JSON als Glied eines Objekt-Felds des Kopfs (`_standFrage`, der Erdbau: `_erdbauStueck`)
AnazhRealm.STAND_ROH = Symbol("stand-roh");
// Das Zeichen vor dem Namen eines Kopf-Felds unter den Teilen eines Stands (speicher-faden.js `KOPF_TEIL`, dasselbe Zeichen):
// kein Name der Tafel beginnt mit einem Steuerzeichen
AnazhRealm.KOPF_TEIL = "\u0002";
// DIE EDITS IM STAND (speicher-faden.js `editsAnhaengen` · `editsJson`): je Edit x, y, z, r als Float64 little-endian (das Ebnen trägt
// ein negatives r), der Modus als Bit (1 = fill) und DIE HERKUNFT (platz4, FUND 132f6b5557 — ein Ereignis der Geschichte ist erst
// ganz, wenn es das Laden überlebt, DENKWEISE Satz 8; CoreProtect: jede Änderung je Nutzer und Zeit, Soll 100 % mit Urheber): die
// Namen der Autoren einmal (`autoren`), je Edit in `her` sein Index (Uint16, 0xFFFF ohne) und die Nummer seines Akts (Uint32). Der
// Pack des Haupt-Fadens für `n` Edits und das Packen des Edits `e` an die Stelle `j` (`_standAenderung`, der Selbsttest).
AnazhRealm.EDIT_OHNE_HERKUNFT = 0xffff;
AnazhRealm._editPack = (n) => ({
    xyzr: new Float64Array(n * 4),
    modus: new Uint8Array(n),
    wer: new Array(n).fill(""),
    akt: new Uint32Array(n),
});
AnazhRealm._editPacken = function (P, j, e) {
    P.xyzr[j * 4] = e.x;
    P.xyzr[j * 4 + 1] = e.y;
    P.xyzr[j * 4 + 2] = e.z;
    // das Ebnen (relief4) reist mit negativem Maß und Bit 0, die Kegel-Decke (C56) mit negativem Maß und Bit 1
    P.xyzr[j * 4 + 3] = e.mode === "ebne" || e.mode === "kegel" ? -e.r : e.r;
    P.modus[j] = e.mode === "fill" || e.mode === "kegel" ? 1 : 0;
    // ein Edit ohne Autor (gesetzt vor der Herkunft, in einer Sitzung, die seither nie lud) reist ohne — der Leser nennt ihn
    P.wer[j] = typeof e.autor === "string" ? e.autor : "";
    P.akt[j] = P.wer[j] && Number.isInteger(e.akt) && e.akt > 0 ? e.akt : 0;
};
// DER LESER (`_standNormal`): die kompakten Edits {n, xyzr, modus, autoren, her} zurück in die Form der Liste. Ein Stand ohne `her`
// (vor der Herkunft) gibt keinen Autor — `_weltMetaHeil` nennt ihn `EDIT_HERKUNFT_VOR`. DER NERV am Setzer der geladenen Herkunft (O(1)
// je Edit, die Ratsche): jeder Edit, dem der Stand einen Autor gibt, hält `editHerkunftHaelt` (Schwelle 0 ohne Urheber) — ein Index
// über der Tafel, eine Herkunft, die nicht n Edits trägt, ist ein korruptes Glied (er wirft, die Rettungs-Kette nimmt den `.bak`).
AnazhRealm._editsAusStand = function (k) {
    const bytes = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
    const d = new DataView(bytes(k.xyzr).buffer);
    const modus = bytes(k.modus);
    if (d.byteLength !== k.n * 32) throw new Error(`voxelEdits: ${d.byteLength} Bytes für ${k.n} Edits`);
    const h = k.her === undefined ? null : new DataView(bytes(k.her).buffer);
    if (h && (h.byteLength !== k.n * 6 || !Array.isArray(k.autoren)))
        throw new Error(`voxelEdits: die Herkunft trägt ${h.byteLength} Bytes für ${k.n} Edits`);
    const edits = new Array(k.n);
    for (let i = 0; i < k.n; i++) {
        const f = (j) => d.getFloat64(i * 32 + j * 8, true);
        const r = f(3);
        const e = {
            x: f(0),
            y: f(1),
            z: f(2),
            r: Math.abs(r),
            mode: modus[i >> 3] & (1 << (i & 7)) ? (r < 0 ? "kegel" : "fill") : r < 0 ? "ebne" : "carve",
        };
        const nr = h ? h.getUint16(i * 6, true) : AnazhRealm.EDIT_OHNE_HERKUNFT;
        if (nr !== AnazhRealm.EDIT_OHNE_HERKUNFT) {
            [e.autor, e.akt] = [k.autoren[nr], h.getUint32(i * 6 + 2, true)];
            const riss = AnazhRealm.editHerkunftHaelt(e, null);
            if (riss) throw new Error(`voxelEdits: Edit ${i} ${riss} (Autor ${nr} von ${k.autoren.length})`);
        }
        edits[i] = e;
    }
    return edits;
};
// DER SELBSTTEST DER HERKUNFT IM STAND (rein, Millisekunden; der Griff `werkbank.cjs erdbau speicher`): fünf Edits — der Akt der
// Werkbank, die Hand, der Hang, der Mitspieler und einer ohne Autor — gehen durch den Pack der Seite, die Gesetze des Fadens `G`
// ({ editsNeu, editsAnhaengen, editsJson } aus dem Text von speicher-faden.js; Anhang ab 0, dann ab 2) und den Leser zurück: jeder
// trägt Autor, Akt und Kennung wie vorher, der ohne heißt `EDIT_HERKUNFT_VOR`; ein Stand von vor der Herkunft lädt, jeder Edit beim
// Namen; der Nerv feuert an einem Index über der Tafel und an einer kurzen Herkunft. `packen` tauscht das Gesetz des Packs. → [Fehler]
AnazhRealm._editSpeicherSelbsttest = function (G, packen = AnazhRealm._editPacken) {
    const f = [];
    const K = AnazhRealm.editKennung;
    const VOR = AnazhRealm.EDIT_HERKUNFT_VOR;
    const ort = { x: -1167.981576005812, y: 134.51373490887497, z: -645.4060784313724 };
    const eds = [
        { ...ort, r: 3.5, mode: "carve", autor: "platz4", akt: 4711 },
        { ...ort, y: 133.25, r: 2, mode: "fill", autor: "spieler", akt: 0 },
        { ...ort, x: -1170.5, r: 5, mode: "ebne", autor: "gesetz", akt: 0 },
        { ...ort, z: -640.125, r: 1.5, mode: "carve", autor: "mitspieler:peer9", akt: 0 },
        { ...ort, x: -1160.25, r: 4, mode: "fill" },
    ];
    const E = G.editsNeu();
    for (const [ab, bis] of [
        [0, 2],
        [2, eds.length],
    ]) {
        const P = AnazhRealm._editPack(bis - ab);
        for (let i = ab; i < bis; i++) packen(P, i - ab, eds[i]);
        G.editsAnhaengen(E, ab, P.xyzr, P.modus, P.wer, P.akt);
    }
    const stand = JSON.parse(G.editsJson(E));
    const heil = (k) => {
        const m = { seed: "selbsttest", voxelEdits: AnazhRealm._editsAusStand(k) };
        AnazhRealm._weltMetaHeil(m);
        return m.voxelEdits;
    };
    const geladen = heil(stand);
    if (geladen.length !== eds.length) f.push(`${geladen.length} Edits geladen, ${eds.length} gesetzt`);
    eds.forEach((e, i) => {
        const g = geladen[i] || {};
        const [autor, akt] = e.autor ? [e.autor, e.akt] : [VOR.autor, VOR.akt];
        if (g.autor !== autor || g.akt !== akt)
            f.push(`Edit ${i}: ${g.autor} · ${g.akt} nach dem Laden (Soll ${autor} · ${akt})`);
        if (K(g) !== K(e)) f.push(`Edit ${i}: Kennung ${K(g)} nach dem Laden, vorher ${K(e)}`);
    });
    const alt = heil({ n: stand.n, xyzr: stand.xyzr, modus: stand.modus });
    if (alt.some((g) => g.autor !== VOR.autor || g.akt !== VOR.akt))
        f.push(`ein Stand von vor der Herkunft lädt nicht beim Namen: ${alt.map((g) => g.autor).join(", ")}`);
    const feuert = (k) => {
        try {
            AnazhRealm._editsAusStand(k);
            return false;
        } catch {
            return true;
        }
    };
    if (!feuert({ ...stand, autoren: (stand.autoren || []).slice(0, 1) }))
        f.push("der Nerv schwieg am Autor über der Tafel");
    if (!feuert({ ...stand, her: String(stand.her || "").slice(0, 8) }))
        f.push("der Nerv schwieg an der kurzen Herkunft");
    return f;
};
// die Mutanten: ein Faden, der die Herkunft nicht schreibt (der Stand bis 9.12.), und ein Pack, der sie nicht sendet, bestehen den
// Selbsttest nicht → [Fehler]
AnazhRealm._editSpeicherMutanten = function (G) {
    const f = [];
    const ohneHer = (E) => {
        const s = JSON.parse(G.editsJson(E));
        return JSON.stringify({ n: s.n, xyzr: s.xyzr, modus: s.modus });
    };
    if (!AnazhRealm._editSpeicherSelbsttest({ ...G, editsJson: ohneHer }).length)
        f.push("Mutante „Faden ohne Herkunft“ bestand");
    const ohneWer = (P, j, e) => AnazhRealm._editPacken(P, j, { ...e, autor: undefined });
    if (!AnazhRealm._editSpeicherSelbsttest(G, ohneWer).length) f.push("Mutante „Pack ohne Autor“ bestand");
    return f;
};
AnazhRealm.BLUEPRINT_KNOWN_KEYS = Object.freeze([
    "name",
    "label",
    "builtIn",
    "parts",
    "connections",
    "role",
    "roleClaimed",
    "roleManual",
    "toolMeta",
    "portalMeta",
    "forgedPrecision",
    "signature",
    "authorPubKey",
    "signedHash",
    "signedAt",
    "signatureStatus",
    "provenance",
    // wear ist BEKANNT: _serializeBlueprint entscheidet selbst (wear < 1 reist, === 1 entfällt) — sonst
    // reichte _carryUnknown wear=1 blind durch.
    "wear",
    // PRÄGUNG-WELT — der Guss-Stempel (studioOv) ist BEKANNTES System-Feld:
    // der Serialize/Restore-Zwilling behandelt ihn explizit (Taille-Wand),
    // _carryUnknown darf ihn nie blind doppelt tragen.
    "studioOv",
]);
AnazhRealm.MATERIAL_KNOWN_KEYS = Object.freeze(["name", "label", "builtIn", "color", "tags"]);
AnazhRealm.TOOL_KNOWN_KEYS = Object.freeze([
    "name",
    "label",
    "builtIn",
    "isStarter",
    "opClass",
    "opName",
    "precisionCap",
    "sourceBlueprint",
    "domain",
]);
