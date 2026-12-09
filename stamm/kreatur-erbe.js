class AnazhRealm_kreatur_erbe {
    // ===== ATLAS · Kreatur/erbe — Das Gesetz des Lebens am Tier (leben-core): Erbe · Leib über das Alter · Auslese nach dem Leib · Spanne =====
    // DIE LOS-NUMMER EINES LEIBS (Welle SAMEN): der Samen-Baum der Welt (samen-core `samenBaum`, die Wurzel ist der Same der
    // Welt) am Pfad `leib:<Ort>:<Art>:<Platz im Wurf>` — der Ort auf den Dezimeter, die Art die Seele. Dieselbe Welt ruft am
    // selben Ort dieselbe Art an denselben Platz: derselbe Leib, gleich wie viele Leiber vorher kamen und gingen. Der Wertebereich
    // ist der der Kennung im Bestand (1e6 + h mod 9e8, `_bestandLeib`): die Leser (Wander-Kurs, Ruhe-Pegel) sehen eine Nummer.
    _leibLos(ort, art, platz) {
        const same = AnazhRealm._saatJe(this);
        const pfad = `leib:${Math.round(ort.x * 10)},${Math.round(ort.z * 10)}:${art}:${platz}`;
        return 1e6 + (globalThis.__samenCore.samenBaum(same).saat(pfad) % 9e8);
    }
    // Die Los-Nummer, die ein Leser eines Loses fragt (Wander-Kurs, Ruhe-Pegel). Jeder Leib trägt sie seit seiner Geburt
    // (`spawnCreatureAt`); ein Leib ohne sie bricht beim Namen — nie fällt der Leser auf die Kennung zurück.
    _leibNummer(creature) {
        const n = creature && creature.userData && creature.userData.los;
        if (!Number.isFinite(n))
            throw new Error(`Der Leib ${creature && creature.userData && creature.userData.netId} trägt keine Los-Nummer (spawnCreatureAt)`); // prettier-ignore
        return n;
    }

    // Der Name aus der Los-Nummer des Leibs (`_leibLos`, Γ5) oder der Kennung eines Tiers im Bestand: derselbe Wurf auf jedem
    // Peer und nach jedem Reload-Guss.
    _pickCreatureName(netId) {
        const pool = AnazhRealm.CREATURE_NAME_POOL;
        const g = this._rollGenome(String(netId == null ? "c0" : netId), "creature-name");
        return pool[Math.min(pool.length - 1, Math.floor(g.axis("name") * pool.length))];
    }

    // ═══ DAS GESETZ DES LEBENS am Bestand (leben-core `__lebenCore`, Welle leben-erbe) ═══
    // Ein Tier des Bestands ist eine ADRESSE (`id` = `indId(Region, Welt-Takt der Geburt, Lauf-Nummer)`), trägt ein ERBE (`a`, der
    // Zuchtwert-Vektor aus Mutter und Vater, `m` = die Mutter) und sein Leib ist PHYSIK seines Erbes über das Alter: M∞ =
    // masseAdult(M_guss, a, e), die Masse zur Zeit masseZurZeit(M∞, alterS), die Skala des Gusses bs = (m / M_guss)^⅓. Gespeichert
    // wird nur {id, soul, g, a, e, m, alterS, x, z, v}: e (die Umwelt-Streuung, nie vererbt) zieht die Geburt aus dem Strom ihres
    // Takts (Saat, Region, Zeit) und trägt sie wie a — bis zur Heilung von leben-erbe war e eine Funktion der Kennung ohne die
    // Saat der Welt (jede junge Welt trug dieselben ersten Tiere), und der angenommene Leib musste a = −e tragen. Masse, Größe und
    // Temperament sind Ableitung. Den Kern liest der EINE Leser `AnazhRealm._lebenKern()` (fail-closed), den Gründer einer
    // Kennung `_erbeGruender`.
    // Normalverteilte je Achse des Erbes (`__lebenCore.normale`, die EINE Regel): die Größe aus dem Strom eines Takts (`rng`: zwei
    // Gleichverteilte u ∈ [0, 1)), jede weitere Achse aus dem Strom der Adresse des Kinds (`adr`, `_faunaRng("erbe:" + Kennung,
    // true)`, erbe-geburt) — die zweite Achse verschiebt keinen Zug des Takts. Bis erbe-geburt zog jede Achse aus `rng`.
    _lebenNormale(rng, adr) {
        return AnazhRealm._lebenKern().normale(rng, adr);
    }
    // DAS ERBE ALS LEIB ohne das Alter: M∞, Lebensdauer und Reife (je Datensatz einmal, solange Kennung, Gattung und Erbe stehen) —
    // im Tempo des Lebens seiner Art (tetrapoda `lebensZeit`, f: Tod und Reife × f, das Wachstum liest das Alter ÷ f).
    _bestandErbe(t) {
        const W = this._bestandLebenMemo || (this._bestandLebenMemo = new WeakMap());
        let e = W.get(t);
        if (!e || e.a !== t.a || e.e !== t.e || e.g !== t.g) {
            const L = AnazhRealm._lebenKern();
            // ein Kopf des Gaus trägt M∞ aus dem Zustand des Fadens (`M`, Leben C2b)
            const M = t.M > 0 ? t.M : L.masseAdult(this._gattungKg(t.g), t.a, t.e);
            const f = globalThis.__tetrapodaCore.lebensZeit(t.g);
            e = {
                a: t.a,
                e: t.e,
                g: t.g,
                M,
                f,
                tod: L.lebensdauerS(M) * f,
                reif: L.reifeS(M) * f,
                alter: NaN,
                kg: 0,
                wild: null,
            };
            W.set(t, e);
        }
        return e;
    }
    // DIE MASSE DES ERWACHSENEN (M∞, kg) eines Tiers des Bestands: masseAdult(M_guss, a, e) — sein Erbe, ohne das Alter.
    _bestandMasseAdult(t) {
        return this._bestandErbe(t).M;
    }
    // DIE MASSE EINES TIERS DES BESTANDS (kg — die EINE Masse des Leibs, ohne Leib): sein Leib über das Alter (`_bestandLeben`);
    // sein Temperament daraus wie am Leib (`_creatureTemperament`) — der Welpe ist „scheu“, ab dem Wachstum „wild“: je Takt geurteilt.
    _bestandKg(t) {
        return this._bestandLeben(t).kg;
    }
    // DIE GRÖSSE (bs, die Skala des Gusses) eines Tiers des Bestands zur Zeit seines Alters: (m / M_guss)^⅓.
    _bestandBs(t) {
        return Math.cbrt(this._bestandKg(t) / this._gattungKg(t.g));
    }
    // DAS JUNGTIER IM GUSS (Karte 2 leben.tiere.lebenszyklus#2, tetrapoda `jungStufe`): ein Tier des Bestands unter der letzten
    // Guss-Stufe seiner Art trägt die Gestalt seines Alters — die Dials { alter } seiner Stufe (je Stufe EINE Vorlage: Lauf und Kopf
    // relativ zum Rumpf, kein Geweih), die Größe bleibt die seiner Masse (`_bestandBs`). null: das Alttier des Buchs oder eine Art
    // ohne Zeile. Das Alter in Jahren liest das EINE Jahr des Planeten (leben-core: refS = jahreRef × RAFFUNG.jahrS).
    _jungGuss(t) {
        const core = globalThis.__tetrapodaCore;
        if (!core.GATTUNGEN[t.g]) return null;
        const M = this._jungArtMemo || (this._jungArtMemo = {});
        const art = M[t.g] || (M[t.g] = core.artGestalt(core.deriveTierParams(core.GATTUNGEN[t.g])).art);
        const L = AnazhRealm._lebenKern();
        const s = core.jungStufe(art, t.alterS / (L.gesetz().refS / L.zeitJagd().jahreRef));
        return s === null ? null : { alter: s };
    }
    // DIE VORLAGE DES LEIBS STEHT, BEVOR ER GEZEICHNET WIRD (ankunft2 9.12., Lehre 14): stehen beide Vorlagen (nah und grob), aus denen
    // der Leib des Tiers `t` gegossen wird — die Prägung seines Stands (`_standGussDials`) und die Stufe seines Alters (`_jungGuss`),
    // für die Gestalt seiner Gattung (`_gattungLeib`) auch die Vorlage der Gattung —, im Memo des Ofens (oder roh)? Sonst sind sie im
    // Werk bestellt (`_ofenVorlageBestellen`, am Ort des Tiers: das Tier im Schirm zuerst, `_foundryRang`; die Vorlage der Gattung
    // `fest` wie der Vorrat) und die Antwort ist nein: das Tier bleibt Zahl, bis sie steht — nie ein Guss im Haupt-Faden. Bis hier
    // wartete nur das Jungtier; das Alttier goss jede fehlende Vorlage im Haupt-Faden (`_ofenKreaturTemplate`, FADEN-UMGANGEN): nach
    // dem Sprung 600 −650 (Radeon 9.12.) stand der Haupt-Faden 3,8–6,4 s in EINEM Bild, `_ofenVorlage` 9,3 s Selbstzeit in 40 Rufen.
    // Die Ankunft, die auf eine bestellte Vorlage wartet, bleibt offen, bis sie kommt (`_bestandAnkunftTakt`). Der Bruch reist beim
    // Namen (`_ofenImFlug`).
    _leibVorlageDa(t) {
        const jung = this._jungGuss(t);
        const praegung = t.snap ? this._standGussDials(t.snap) : undefined;
        const ov = jung ? Object.assign({}, praegung || {}, jung) : praegung || null;
        const M = this._gattungLeibMemo;
        const [memo, roh] = [AnazhRealm._tierOfenMemo, AnazhRealm._ofenRohMemo];
        let da = true;
        for (const o of ov && !(M && M[t.g]) ? [ov, null] : [ov]) {
            const d = this._ofenKreaturDials(t.g, o);
            if (!d) continue; // ein Kern ohne die Gattung bricht laut an ihrem Leser (`_gattungLeib`)
            for (const lod of [0, 1]) {
                const key = this._ofenKreaturKey(t.g, d.dials, lod);
                if ((memo && memo.has(key)) || (roh && roh.has(key))) continue;
                da = false;
                this._ofenVorlageBestellen(t.g, d, lod, { x: t.x, z: t.z }, !o)
                    .then(() => (this._bestandVorlageKam = true))
                    .catch((e) => this._stoffBruch("die Vorlage des Leibs der Gattung " + t.g, e));
            }
        }
        if (!da && this._bestandAnkunft) this._bestandAnkunftWartet = true;
        return da;
    }
    // DAS ERBE UND DAS ALTER EINES GEZEICHNETEN LEIBS OHNE HERKUNFT (die Annahme, `_bestandAdoptieren`): sein Leib ist gemessen,
    // seine Geschichte nicht. Ein ausgewachsener Leib (bs ≥ 1 − `LEIB_WUCHS_TOLERANZ`) trägt den Phänotyp P = ln(bs³) — der Boot-Leib
    // das Art-Mittel (P = 0), ein Leib nach dem Größen-Hauch seine Größe — und daraus Zuchtwert und Umwelt-Streuung als ihren
    // Erwartungswert (`__lebenCore.erbeAusLeib`: a = h²·P, e = (1 − h²)·P, a + e = P: kein Sprung, und der Leib vererbt nur seinen
    // h²-Anteil); sein Alter ist, wie die Grenze des Wachstums sagt, oder älter, wenn er es schon trug. Ein kleinerer Leib ist ein
    // junges Tier des Art-Mittels (P = 0), so alt, wie seine Masse sagt (`alterZurMasse`), und wächst weiter. Ein Leib ohne
    // gültige Größe bricht laut. Bis zur Heilung von leben-erbe trug der Angenommene a = −e seiner Kennung (die Umwelt-Streuung
    // als Erbe in der Linie), und ein Hauch-Leib schrumpfte bei der Annahme auf das Art-Mittel.
    _bestandErbeAusLeib(t, bs, alterS) {
        if (!(Number.isFinite(bs) && bs > 0))
            throw new Error("leben: der Leib " + t.id + " trägt keine Größe (" + bs + ")");
        const L = AnazhRealm._lebenKern();
        const tol = (1 - AnazhRealm.LEIB_WUCHS_TOLERANZ) ** 3;
        const [Mbar, m] = [this._gattungKg(t.g), bs * bs * bs * this._gattungKg(t.g)];
        const gross = m >= Mbar * tol;
        const P = L.gesetz().achsen.map((x) => (gross && x.name === "lnM" ? Math.log(m / Mbar) : 0));
        Object.assign(t, L.erbeAusLeib(P));
        const { M, f } = this._bestandErbe(t);
        t.alterS = gross
            ? Math.max(L.alterZurMasse(M, M * tol) * f, alterS > 0 ? alterS : 0)
            : L.alterZurMasse(M, m) * f;
        return t;
    }
    // DIE EIGNUNG EINES TIERS in der Nische seiner Art (`__lebenCore.eignung`): sein Phänotyp je Achse gegen das Optimum der Art
    // (Welle 1: der Guss) — die Größe P = ln(M∞ / M_guss) am Leib, jede andere Achse am Erbe P = a + e (erbe-geburt: die Scheu
    // kostet, wer flieht, äst weniger). Bis erbe-geburt las die Nische nur die Größe.
    _bestandEignung(t) {
        const E = this._bestandErbe(t);
        if (E.eignung === undefined) {
            const L = AnazhRealm._lebenKern();
            const P = Math.log(E.M / this._gattungKg(t.g));
            E.eignung = L.eignung(L.gesetz().achsen.map((x, i) => (x.name === "lnM" ? P : t.a[i] + t.e[i])));
        }
        return E.eignung;
    }
    // REIF ist ein Tier, dessen Leib reifeMasse × M∞ trägt (alterS ≥ reifeS(M∞)) — nur ein reifes wird Mutter oder Vater.
    _bestandReif(t) {
        return t.alterS >= this._bestandErbe(t).reif;
    }
    // DER ZUG DES GESETZES: ein Tier aus `tiere`, gezogen mit dem Gewicht `w(t)` über EINEN Zug des Stroms `rng`, in der Reihe des
    // Verzeichnisses (null ohne Kandidaten). Hunger, Riss und Mutter ziehen hier — ein Tod und eine Geburt sind ein Risiko, nie eine
    // Rangliste: bis zur Heilung von leben-erbe nahm der Hunger immer genau den Leichtesten (das argmin), eine Auslese unendlicher
    // Schärfe auf das jüngste Kalb mit dem kleinsten M∞ — ohne Wölfe lief ln M̄ der Hirsche in 46 000 Takten auf +4,8.
    _lebenZug(tiere, w, rng) {
        const kand = [];
        let summe = 0;
        for (const t of tiere) {
            const x = w(t);
            if (!(x > 0)) continue;
            kand.push([t, x]);
            summe += x;
        }
        if (!kand.length) return null;
        let r = rng() * summe;
        for (const [t, x] of kand) if ((r -= x) < 0) return t;
        return kand[kand.length - 1][0];
    }
    // DAS OPFER DES HUNGERS: wem die Reserve zuerst ausgeht — gezogen mit dem Gewicht 1 / `fastenRang` seiner Masse (die
    // Fasten-Ausdauer ∝ m^¼ ist die Zeit bis zur leeren Reserve, ihr Kehrwert das Risiko je Takt), mit g nur seiner Gattung.
    _bestandHungerOpfer(tiere, g, rng) {
        const L = AnazhRealm._lebenKern();
        return this._lebenZug(tiere, (t) => (g && t.g !== g ? 0 : 1 / L.fastenRang(this._bestandKg(t))), rng);
    }
    // DAS OPFER DES RISSES: gezogen aus der Beute (`beute`: Map/Set der Gejagten, mit g nur seiner Gattung) mit dem Gewicht
    // `rissGewicht` seiner Masse (der Ertrag des Jägers ∝ Masse) mal seinem Fang-Gewicht (`fangGewicht`, erbe-geburt: wer früher
    // flieht, wird seltener gefasst — die Auslese der Scheu, wie im Riss des Gaus).
    _bestandRissOpfer(tiere, g, beute, rng) {
        const L = AnazhRealm._lebenKern();
        const ist = (t) => !(g && t.g !== g) && !(beute && !beute.has(t));
        return this._lebenZug(tiere, (t) => (ist(t) ? L.rissGewicht(this._bestandKg(t)) * L.fangGewicht(t.a, t.e) : 0), rng); // prettier-ignore
    }

    // DIE GRENZEN DES GESETZES für eine Größe, die kein Gesetz trägt (`__lebenCore.spanne`: das Neugeborene des −4σ-Tiers bis
    // das +4σ-Erwachsene): der Wunsch eines Programms und der Leib eines Stands ohne sein Tier.
    _lebenSpanne(bs) {
        const [lo, hi] = AnazhRealm._lebenKern().spanne();
        return Math.min(hi, Math.max(lo, bs));
    }

    // ═══ DER GAU-WIRT (Leben C2a) — der Bestand unter dem Gesetz der Zeit und der Jagd lebt je GAU im Gau-Faden ═══
    // Ein GAU ist `GAU.n` × `GAU.n` Regionen an festen Welt-Koordinaten (`_gauOrt`); sein Bestand (leben-core `bestand`: Beute und
    // Jäger, `GAU.beute` · `GAU.jaeger`) ist eine Funktion von (Samen der Welt, Gau, Takt, Akte der Seite) und wird im Gau-Faden
    // gerechnet (voxel-worker `gauAuftrag`) — der Haupt-Faden schickt nur den Auftrag und liest die Antwort. Der Zustand eines
    // Gaus ist FUNKTION, kein Stand: in den Spielstand und zum Mitspieler reisen nur seine Akte (`_gauImStand`), jeder neue
    // Faden (ein Boot, ein Reload, ein Beitritt) rechnet ihn ab Takt 0 aus Saat und Akten (die Antwort nennt `zeit.abNull` und
    // `zeit.takte`; `gauPack` trägt ihn als Bytes nur für die Linse „Bestand = Gesetz“). Ehrlich offen: diese Rechnung wächst
    // mit dem Alter der Welt (Takte seit 0), nicht mit dem Schirm — Messname `zeit.takte` der ersten Antwort nach dem Reload,
    // gate:mp-sync (der Spion `gauSpion`).
    // DER STAND DES GAU-FADENS: die Saat der Welt und ihr Gesetz — was die Boden-Klasse einer Zelle liest (`_bodenKlasseAt`:
    // Fluss-Rand, Hang der Saat, Bestandsdichte des Walds), nichts, was eine Tat der Sitzung schrieb.
    _gauSaatStand() {
        return {
            seed: this._gelaende().seed,
            baseHeight: this.state.terrainBaseHeight || 0,
            waterLevel: typeof this.state.waterLevel === "number" ? this.state.waterLevel : 0,
            ort: this._gelaende().ort.teil,
            hydroGesetz: AnazhRealm.HYDROSPHERE,
            regionSize: AnazhRealm.HYDROSPHERE.regionSize,
            genVersion: typeof this._genVersion === "function" ? this._genVersion() : 1,
            erbgut: this._erbgut(),
            hydroWelt: this._hydroWelt | 0,
            // DIE PLATTE DES GAUS (mp-folge 3, voxel-worker `gauPlatteVorrat`): der Faden merkt Feld und Punkte jedes Gaus unter dem
            // Schlüssel ihrer Eingaben (Gesetz-SHA seiner Quellen · dieser Stand · der Gau); ein Reload setzt am letzten Punkt an,
            // der den Auftrag trägt, statt ab der Saat. Aus nur über `window.__anazhGauIdb = false` (eine Linse, die den Lauf ab
            // der Saat misst) oder ohne IndexedDB.
            gauPlatte:
                typeof indexedDB !== "undefined" && !(typeof window !== "undefined" && window.__anazhGauIdb === false),
        };
    }
    // DER WIRT DES BESTAND-KERNS (leben-core `bestand(wirt)`) als reine Zahlen aus den Quellen des Stamms: der Takt und das Revier
    // (tetrapoda BESTAND_GESETZ), das Feld (die Zellen der Region `BESTAND_REGION.zellen`², Zerfall und Klemme des Leben-Felds
    // `LIFE_FIELD`, K je Zelle aus Fläche `ha` und Kost `diet` — die Formel von `_kreaturBestand`), je Gattung die Masse des
    // GUSSES (`_gattungKg`, E6), ihr Verband (tetrapoda HERDE_GESETZ an der Offenheit 0: die Spalte wald — der Gau-Leser `welt`
    // trägt kein offen(i), OFFEN in tier-herde 1) und der Fraß; der Jäger dazu Beute-Masse und jagdKg.
    // `kg` (nur die Linse „Bestand = Gesetz“: die Masse von Lauf 4) ersetzt die Masse des Gusses.
    _gauWirt(kg) {
        // das Jahr des Kalenders zur Welt-Uhr 0 (lebenszyklus#2: der Wurf-Tag des Wolfs, der Setz-Tag der Kuh) — die Phase, die
        // `_saisonPhaseZu` liest. Es ist eine EINGABE des Wirts: das Gedächtnis gilt nur zu seinem Jahr. Bis jung1 hielt es das Jahr
        // des ersten Auftrags, ein Sprung der Jahreszeit (`setSeason`, „frühsommer“) erreichte den Gau nie; jetzt trägt der Wirt das
        // neue Jahr, der Faden rechnet den Gau unter ihm (sein Schlüssel trägt den Wirt) — wie kalt geladen. Das Buch, das ihn baute
        // (`von`), ist die andere Eingabe: nach dem Tausch dieses Buchs fällt das Gedächtnis des alten (es trug keine Setzzeit, der
        // Gau warf an 4496 je Takt).
        const st = this.state;
        const laeuft = st.autoSeason !== false;
        const jahr = { phase0: laeuft ? this._saisonPhaseZu(0) : st.seasonPhase, laeuft };
        const [memo, von] = [this._gauWirtMemo, this._gauWirt];
        if (!kg && memo && memo.von === von && memo.phase0 === jahr.phase0 && memo.laeuft === laeuft) return memo.wirt;
        const [G, BG, V, LF] = [
            AnazhRealm.GAU,
            AnazhRealm._bestandGesetz(),
            AnazhRealm._verhaltenGesetz(),
            AnazhRealm.LIFE_FIELD,
        ];
        const [B, L, zn] = [BG.B, AnazhRealm._lebenKern(), AnazhRealm.BESTAND_REGION.zellen];
        const LH = AnazhRealm._lebensraumGesetz();
        const diet = this._bestandDiet();
        const seite = this._bestandSeite();
        const TJ = L.gesetz().refS / B.taktS / L.zeitJagd().jahreRef;
        const M = kg || { [G.beute]: this._gattungKg(G.beute), [G.jaeger]: this._gattungKg(G.jaeger) };
        const wirt = {
            taktS: B.taktS,
            jahr,
            revierSeiteM: seite,
            feld: {
                zellen: zn * zn,
                zerfallJeS: LF.decayPerSec,
                epsilon: LF.epsilon,
                kahl: LF.kahl,
                max: LF.max,
                kopfJeHa: B.kopfJeHa,
                ha: (seite / zn) ** 2 / 1e4,
                diet: diet[G.beute],
            },
            beute: {
                M: M[G.beute],
                verband: LH.herdeSpanne(G.beute, 0, LH.H),
                frassJeJahr: BG.frass(diet[G.beute], B) * TJ,
                setz: this._gauSetz(G.beute),
            },
            jaeger: {
                M: M[G.jaeger],
                verband: LH.herdeSpanne(G.jaeger, 0, LH.H),
                beuteMasse: V.jagd.beuteMasse,
                jagdKg: V.temperament.gattung.jagdKg,
            },
        };
        if (!kg) this._gauWirtMemo = { von, phase0: jahr.phase0, laeuft, wirt };
        return wirt;
    }
    // DIE SETZZEIT DER BEUTE IM GAU (lebenszyklus#2): die Zeile der Gattung im EINEN Gesetz des Wurfs (tetrapoda WURF_GESETZ, das auch
    // der Bestand liest) als Zahlen für den Faden — das Fenster, an dem das Kalb der Mutter folgt, und sein Alter dann (Jahre).
    _gauSetz(g) {
        const W = globalThis.__tetrapodaCore.WURF_GESETZ[g];
        if (!W) return AnazhRealm._kernPflichtBruch("tetrapoda:WURF_GESETZ." + g);
        return { tage: [W.eintritt[0], W.eintritt[1]], alter: W.alter };
    }
    // DER ORT EINER REGION IM RASTER DER GAUE: Region (ix, iz) → { gx, gz, x0, z0, revier } — der Gau (gx, gz) beginnt an der
    // Region (x0, z0) = (gx · n − n / 2, gz · n − n / 2): der Ursprung der Welt ist die Mitte des Gaus (0, 0); `revier` ist die
    // Stelle der Region in ihm (Zeile für Zeile, x zuerst — der Index jedes Lesers des Kerns).
    _gauOrt(ix, iz) {
        const n = AnazhRealm.GAU.n;
        const [gx, gz] = [Math.floor((ix + n / 2) / n), Math.floor((iz + n / 2) / n)];
        const [x0, z0] = [gx * n - n / 2, gz * n - n / 2];
        return { gx, gz, x0, z0, revier: ix - x0 + (iz - z0) * n };
    }
    // DIE SAAT EINES GAUS: der Samen der Welt und die Adresse des Gaus (FNV-1a, 32 Bit) — jeder Gau zieht seinen eigenen Strom.
    _gauSaat(gx, gz) {
        const s = this._gelaende().seed + ":gau:" + gx + "," + gz;
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
        return h | 0;
    }
    // DER AUFTRAG AN EINEN GAU: der Gau (gx, gz) bis zum Takt `takt` mit den Akten `akte` (leben-core `akt`: nach Takt geordnet,
    // nur angehängt — dieselbe Liste bei jedem Ruf). `opt`: `lesen` — die Reviere, deren Köpfe, Tiere und Fraß die Antwort trägt ·
    // `packen` — die Antwort trägt den Stand als Bytes (`stand`, per Transfer) · `stand` — ein Stand, der hereinreist (Bytes,
    // per Transfer: der Faden rechnet ab ihm) · `saat`, `kg` — nur die Linse „Bestand = Gesetz“ (Saat und Masse von Lauf 4).
    // → das Versprechen von { gx, gz, takt, beute, jaeger, rudel, feld, zeit, reviere?, stand? }.
    _gauAuftrag(gx, gz, takt, akte, opt = {}) {
        const G = AnazhRealm.GAU;
        const msg = {
            type: "gau",
            samen: this._gelaende().seed,
            gx,
            gz,
            x0: gx * G.n - G.n / 2,
            z0: gz * G.n - G.n / 2,
            n: G.n,
            seite: this._bestandSeite(),
            zn: AnazhRealm.BESTAND_REGION.zellen,
            beute: G.beute,
            saat: opt.saat === undefined ? this._gauSaat(gx, gz) : opt.saat,
            wirt: this._gauWirt(opt.kg),
            ...this._lebensraumOrte(gx, gz).auftrag,
            takt,
            akte: akte || [],
        };
        if (opt.lesen) msg.lesen = opt.lesen;
        if (opt.packen) msg.packen = true;
        if (opt.tode) msg.tode = true; // nur eine Linse: die Tode des letzten Takts (Kennung, Gattung, Ursache, Revier)
        if (opt.stand) msg.stand = opt.stand;
        if (opt.spurAb != null) msg.spurAb = opt.spurAb; // die Spur der Beute ab diesem Takt (`_gauSpurAb`)
        return this._fadenQuelle().then(() => this._gauFrage(msg, opt.stand ? [opt.stand.buffer] : []));
    }
    // DIE HÜLLEN DER ORTE UM DEN GAU (gx, gz) (Buch Tier, herde2 — der Eingang `welt.orte` des Lebensraums am Ort, tetrapoda
    // `lebensraumAm`): je Zelle der Siedlung, die das Gesetz trägt (`_autoSettlementCellInfo`: der Anker der Zelle, Viertel einer
    // Stadt inbegriffen), eine Scheibe um ihren Anker mit dem Reich des Orts (fachwerk `siedlungsReich`) + der weitesten Probe der
    // Stelle (`siteProbeR`: so weit rückt der gewählte Ort vom Anker) — sie deckt das Reich, wo immer die Stelle liegt, und hängt
    // nie am Wasser, das eine Seite schon kennt: der Gau bleibt eine Funktion der Saat, kein Ort, der seine Stelle findet, setzt
    // ihn neu an. Dazu das Start-Dorf aus seinem Gedächtnis. Gesammelt über den Gau samt Rand (das Reich von ORT_REICH_ZELLEN,
    // die Probe, die Suche des Heims und der Geburt). Vor dem Genesis-Ort und bei kaltem Buch steht kein Ort. Gemerkt je Saat,
    // Rang-Welt (Trassen, Städte) und Start-Dorf → { orte, feld (tetrapoda `ortFeld`), auftrag: { orte, orteZelleM, orteSig } }.
    // Leser: das Feld des Gaus im Faden (voxel-worker `gauFeldBauen`) und der Lebensraum am Ort im Stamm (`_lebensraumAm`).
    _lebensraumOrte(gx, gz) {
        const S = AnazhRealm._siedlungGesetz();
        const steht = !!S && !!this._genesisMitte();
        const [ws, R, staedte] = [AnazhRealm._saatJe(this), steht ? this._siedlungRang() : null, steht ? this._staedte() : null]; // prettier-ignore
        const cells = (this.state.worldMeta && this.state.worldMeta.settlementCells) || {};
        const s0 = steht && cells.start && Number.isFinite(cells.start.nH) ? cells.start : null;
        const s0k = s0 ? s0.x + "," + s0.z + "," + s0.nH : "";
        let M = this._lebensraumOrteMemo;
        if (!M || M.ws !== ws || M.R !== R || M.staedte !== staedte || M.s0 !== s0k)
            M = this._lebensraumOrteMemo = { ws, R, staedte, s0: s0k, je: new Map() };
        const k = gx + "," + gz;
        if (M.je.has(k)) return M.je.get(k);
        const orte = [];
        const zelleM = S ? S.cellM : AnazhRealm._siedlungZelleM();
        if (steht) {
            const reich = AnazhRealm.Gesetz("stadt:siedlungsReich");
            const probe = Math.max(...AnazhRealm.AUTO_SETTLEMENT.siteProbeR) * S.cellM;
            const [G, seite, H] = [AnazhRealm.GAU, this._bestandSeite(), AnazhRealm._lebensraumGesetz().heim];
            const rand = AnazhRealm.ORT_REICH_ZELLEN * S.cellM + probe + H.sucheM + H.geburtM;
            const [x0, z0] = [(gx * G.n - G.n / 2) * seite - rand, (gz * G.n - G.n / 2) * seite - rand];
            const w = G.n * seite + 2 * rand;
            for (let cx = Math.floor(x0 / S.cellM); cx <= Math.floor((x0 + w) / S.cellM); cx++)
                for (let cz = Math.floor(z0 / S.cellM); cz <= Math.floor((z0 + w) / S.cellM); cz++) {
                    const q = this._autoSettlementCellInfo(cx, cz);
                    if (q) orte.push(q.x, q.z, reich(S, q.nH) + probe);
                }
            if (s0) orte.push(s0.x, s0.z, reich(S, s0.nH));
        }
        let sig = 2166136261;
        for (const v of orte) sig = Math.imul(sig ^ Math.round(v * 100), 16777619);
        const LG = AnazhRealm._lebensraumGesetz();
        const o = { orte, feld: LG.ortFeld(orte, zelleM), auftrag: { orte, orteZelleM: zelleM, orteSig: orte.length / 3 + ":" + (sig >>> 0) } }; // prettier-ignore
        M.je.set(k, o);
        return o;
    }
    // EIN GAU GEHT: die Seite hält ihn nicht mehr (er liegt nicht mehr am Schirm) — der Faden lässt Feld und Lauf fallen; kommt
    // er wieder, rechnet der Faden ihn aus der Saat, den Akten und dem Stand, den die Seite hält.
    _gauGeht(gx, gz) {
        const f = this._gauFadenStand;
        if (f) f.worker.postMessage({ type: "gau-geht", gx, gz });
    }
    // DIE AKTE DER GAUE hält der Wirt (je Gau „gx,gz“ seine Liste; sie fällt mit der Saat der Welt): die EINE Eingabe der Seite
    // in das Gesetz. Sie reisen im Stand (`_gauImStand` im Leben des Stands, `_lebenImStand`) — der Gau ist die Funktion von
    // Saat, Akten und Takt, der Faden rechnet ihn nach dem Laden aus ihnen.
    _gauHalt() {
        const seed = this._gelaende().seed;
        if (!this._gauHaltStand || this._gauHaltStand.seed !== seed) this._gauHaltStand = { seed, gaue: new Map() };
        return this._gauHaltStand.gaue;
    }
    // EIN AKT TRITT IN DIE REIHE SEINES GAUS (leben-core `akt`: { takt, art: "aus", id } · { takt, art: "ein", g, revier, id, a,
    // e, alterS, m?, w? }): an seine Stelle nach Takt, bei gleichem Takt nach Kennung und Art — dieselbe Reihe auf jeder Seite,
    // gleich, in welcher Folge die Akte ankamen. Derselbe Akt ein zweites Mal (ein nachgeholter) tritt nicht ein.
    _gauAkt(gx, gz, akt) {
        if (!akt || !Number.isInteger(akt.takt) || akt.takt < 0 || typeof akt.id !== "string" || !akt.id)
            throw new Error("gau: ein Akt ohne Takt oder Kennung (" + JSON.stringify(akt) + ")");
        const H = this._gauHalt();
        const key = gx + "," + gz;
        const L = H.get(key) || H.set(key, []).get(key);
        const rang = (a) => [a.takt, a.id, a.art];
        const vor = (a, b) => {
            const [x, y] = [rang(a), rang(b)];
            for (let k = 0; k < 3; k++) if (x[k] !== y[k]) return x[k] < y[k] ? -1 : 1;
            return 0;
        };
        let i = L.length;
        while (i > 0 && vor(akt, L[i - 1]) < 0) i--;
        if (i > 0 && vor(akt, L[i - 1]) === 0) return false;
        L.splice(i, 0, akt);
        this._lebenGen = (this._lebenGen || 0) + 1; // die Marke des Lebens im Stand (`_lebenImStand`)
        return true;
    }
    // DER GAU BIS ZUM TAKT, mit den Akten, die der Wirt für ihn hält (`_gauAuftrag`) — der Ruf jedes Lesers der Seite.
    _gauBis(gx, gz, takt, opt) {
        const ab = opt && opt.lesen ? this._gauSpurAb(this._gauBild(gx, gz), opt.lesen, takt) : null;
        if (ab != null) opt = Object.assign({}, opt, { spurAb: ab });
        return this._gauAuftrag(gx, gz, takt, (this._gauHalt().get(gx + "," + gz) || []).slice(), opt);
    }
    // DIE SPUR DER BEUTE AM TAKT DER ALTLAST (Mehrspieler-Gleichlauf): der Takt einer Region liest die Köpfe der Beute ihres Reviers
    // an SEINEM Takt (`_gauBeuteAm`), nie am Bild der Seite — das steht auf ihrer Zeit, der Takt auf der des Felds (die
    // Mehrspieler-Wand: der Bestand der Altlast verschieden in 3 von 4 Regionen). Die Seite bestellt die Spur ab dem ersten Takt,
    // der einer Region der Altlast fehlt (ihr nächster, `R.t` + taktS; eine Region, die noch nicht steht, beginnt aufholS vor jetzt).
    _gauSpurRevier(gx, gz, i) {
        const n = AnazhRealm.GAU.n;
        const key = gx * n - n / 2 + (i % n) + "," + (gz * n - n / 2 + Math.floor(i / n));
        return this._bestandRegionen().regionen[key] || this._bestandNah().includes(key) ? key : null;
    }
    _gauSpurAb(b, lesen, takt) {
        const T = AnazhRealm._bestandGesetz().B.taktS;
        const frisch = Math.floor(((this.state.spielZeit || 0) - AnazhRealm.BESTAND_REGION.aufholS) / T) + 1;
        let ab = null;
        for (const i of lesen) {
            const key = this._gauSpurRevier(b.gx, b.gz, i);
            if (!key) continue;
            const R = this._bestandRegionen().regionen[key];
            let k = Math.max(0, R ? R.t / T + 1 : frisch);
            const m = b.spur.get(i);
            while (m && m.has(k) && k <= takt) k++;
            ab = ab == null ? k : Math.min(ab, k);
        }
        return ab == null ? null : Math.min(ab, takt);
    }
    _gauBeuteAm(key, k) {
        const [ix, iz] = key.split(",").map(Number);
        const o = this._gauOrt(ix, iz);
        const b = this._gauBildStand && this._gauBilder().get(o.gx + "," + o.gz);
        const m = b && b.spur.get(o.revier);
        const s = m && m.get(Math.max(k, b.spurUnten));
        return s ? s.n : undefined;
    }
    // DER FRASS DES GAUS AN SEINEM TAKT (der gestempelte Leser des Felds: der Takt des Bestands, der Brand — `auraAt` mit `uhr`):
    // die Zelle des Reviers an der Spur am Takt floor(uhr ÷ taktS), dieselbe auf jeder Seite; trägt die Spur den Takt noch nicht
    // (die Antwort ist im Flug), liest er das Bild wie der Leser ohne Stempel (`_gauFrassAt`). Bis hier las der gestempelte Leser
    // den Fraß gar nicht: dieselbe Zelle trug zwei Leben (gate:stand-takt L3-LAST, H·w 2909 statt 2654 bei leb 0,859).
    _gauFrassAm(x, z, uhr) {
        const [S, zn] = [this._bestandSeite(), AnazhRealm.BESTAND_REGION.zellen];
        const [ix, iz] = [Math.floor(x / S), Math.floor(z / S)];
        const o = this._gauOrt(ix, iz);
        const b = this._gauBildStand && this._gauBilder().get(o.gx + "," + o.gz);
        const m = b && b.spur.get(o.revier);
        const s = m && m.get(Math.floor(uhr / AnazhRealm._bestandGesetz().B.taktS));
        if (!s || !s.f) return this._gauFrassAt(x, z);
        const [a, c] = [Math.floor((x / S - ix) * zn), Math.floor((z / S - iz) * zn)];
        return s.f[Math.min(zn - 1, a) * zn + Math.min(zn - 1, c)] || 0;
    }
    // DIE AKTE DER GAUE IM STAND: [[„gx,gz“, [Akt, …]], …] — nur Gaue mit Akten (ein Gau ohne Akte ist reine Funktion der Saat).
    _gauImStand() {
        return [...this._gauHalt()].filter(([, L]) => L.length).map(([k, L]) => [k, L.map((a) => ({ ...a }))]);
    }
    // … und zurück aus einem Stand: die Reihen ersetzen die der Sitzung; ein Akt ohne Form bricht beim Namen (kein stiller Weg:
    // ohne ihn wäre der Gau ein anderer als der des Stands) und seine Reihe endet vor ihm.
    _gauAusStand(v) {
        const H = this._gauHalt();
        H.clear();
        for (const z of Array.isArray(v) ? v : []) {
            if (!Array.isArray(z) || !/^-?\d+,-?\d+$/.test(z[0]) || !Array.isArray(z[1])) continue;
            const [gx, gz] = z[0].split(",").map(Number);
            for (const a of z[1]) {
                if (!this._gauAktGilt(a)) {
                    this._bruchMelden(
                        `GAU: der Stand trägt im Gau ${z[0]} einen Akt ohne Form — seine Reihe endet vor ihm`
                    );
                    break;
                }
                this._gauAkt(gx, gz, { ...a });
            }
        }
    }
    // DIE FORM EINES AKTS AUS FREMDER HAND (Stand, Draht): Takt, Kennung, Art — „ein“ mit Rolle, Revier, Alter und Erbe.
    _gauAktGilt(a) {
        return (
            !!a &&
            Number.isInteger(a.takt) &&
            a.takt >= 0 &&
            typeof a.id === "string" &&
            a.id.length > 0 &&
            a.id.length <= 96 &&
            (a.art === "aus" ||
                (a.art === "ein" &&
                    (a.g === "beute" || a.g === "jaeger") &&
                    Number.isInteger(a.revier) &&
                    Number.isFinite(a.alterS) &&
                    this._lebenErbeGilt(a.a) &&
                    this._lebenErbeGilt(a.e)))
        );
    }
    // DER AKT REIST (Mehrspieler-Gleichlauf, wie die Annahme der Altlast `_feldAkt`): der Gau ist die Funktion von Saat, Akten und
    // Takt — auf jeder Seite derselbe nur mit denselben Akten. Der eigene Akt tritt in die Reihe und reist über den dsl-Kanal (mit
    // dem Stempel seines Takts, nachgeholt wie jeder Akt, `_aktSenden`); der fremde tritt in dieselbe Reihe (`_gauAktFremd`), und
    // die Spur seines Gaus ab seinem Takt fällt — sie war ohne ihn gerechnet, der Faden rechnet sie mit ihm neu. Bis hier nahm jede
    // Seite ihre Leiber nur in IHREN Gau (gate:mp-sync (f): die Akte A neun am Takt 2, B neun andere am Takt 1, die Beute der
    // Altlast am Takt 1 A 3 · B 9, ihr Bestand verschieden in 3 von 4 Regionen).
    _gauAktEigen(gx, gz, akt) {
        if (this._gauAkt(gx, gz, akt))
            this._aktSenden({ type: "dsl", w: akt.takt * AnazhRealm._bestandGesetz().B.taktS, feld: { art: "gau", gx, gz, akt } }); // prettier-ignore
    }
    _gauAktFremd(f) {
        if (!Number.isInteger(f.gx) || !Number.isInteger(f.gz) || !this._gauAktGilt(f.akt)) return false;
        const akt = Object.assign({}, f.akt);
        if (!this._gauAkt(f.gx, f.gz, akt)) return false;
        const b = this._gauBildStand && this._gauBilder().get(f.gx + "," + f.gz);
        if (!b) return true;
        for (const m of b.spur.values()) for (const k of m.keys()) if (k >= akt.takt) m.delete(k);
        b.spurFall = Math.min(b.spurFall, akt.takt); // eine Antwort im Flug, ohne ihn bestellt, trägt die Spur nur davor
        return true;
    }

    // ═══ DER LESER DES GAUS (Leben C2b) — die Seite LIEST den Bestand der Gattungen des Gesetzes, sie rechnet ihn nie ═══
    // Für `GAU.beute` und `GAU.jaeger` steht kein Tier im Verzeichnis einer Region (`state.faunaBestand`: dort lebt nur die
    // ALTLAST — Fuchs, Bär und die Tiere der Gehege, unter der alten Bilanz je Region, `_bestandTakt`). Ihr Bestand ist das BILD
    // des Gaus: die letzte Antwort des Fadens je Gau (`_gauAntwort`), bestellt je Takt des Gesetzes für die Reviere am Schirm
    // (`_gauTakt`). Die Zeichnung (`_bestandVerkoerpern`), die Beute-Zahl der Altlast (`_kreaturBestand`) und die Äsung
    // (`_kreaturNahrung`) lesen dieses Bild, nie synchron den Faden. Die Seite schreibt in den Gau NUR über den Akt (`_gauAkt`).
    // DIE ROLLE EINER GATTUNG IM GESETZ: „beute“ · „jaeger“ — oder null: die Gattung ist Altlast.
    _gauRolle(g) {
        const G = AnazhRealm.GAU;
        return g === G.beute ? "beute" : g === G.jaeger ? "jaeger" : null;
    }
    // DER KOPF DER WELT-KENNUNG: die Kennungen des Kerns sind Gau-lokal, die Welt setzt den Gau davor („g<gx>,<gz>/“).
    _gauKopf(gx, gz) {
        return "g" + gx + "," + gz + "/";
    }
    // DIE BILDER DER GAUE (je Gau „gx,gz“ eines; sie fallen mit der Saat der Welt und mit dem Sprung der Welt-Uhr).
    _gauBilder() {
        const seed = this._gelaende().seed;
        if (!this._gauBildStand || this._gauBildStand.seed !== seed) this._gauBildStand = { seed, gaue: new Map() };
        return this._gauBildStand.gaue;
    }
    // DAS BILD EINES GAUS: `takt` der letzten Antwort (−1 = keine) · `bestellt` der höchste bestellte Takt · `reviere` je
    // gelesenem Revier { i, key, koepfe, frass, tiere } · `tiere` je Welt-Kennung der Datensatz der Zeichnung · `gefallen` die
    // Köpfe, deren Akt „aus“ noch reist.
    _gauBild(gx, gz) {
        const B = this._gauBilder();
        const k = gx + "," + gz;
        if (!B.has(k) && !(this._gauBildMemo = null))
            B.set(k, {
                gx,
                gz,
                takt: -1,
                bestellt: -1,
                flug: false,
                wartet: null, // die Antwort des Fadens, bis der nächste Takt des Lesers sie wirken lässt (`_gauTakt`)
                sig: "",
                aktN: -1,
                wirt: null, // der Wirt der letzten Bestellung (`_gauWirt`, sein Jahr) — ein neuer bestellt neu
                sperre: -1,
                reviere: new Map(),
                tiere: new Map(),
                gefallen: new Map(),
                spur: new Map(), // je Revier der Altlast: Takt → { n: Köpfe der Beute, f: Fraß je Zelle } (`_gauBeuteAm`, `_gauFrassAm`)
                spurUnten: 0,
                spurFall: Infinity, // der früheste Takt eines fremden Akts, den die Bestellung im Flug nicht trug (`_gauAktFremd`)
                zahl: null,
                zeit: null,
            });
        return B.get(k);
    }
    // DAS REVIER DER REGION `key` IM BILD SEINES GAUS — oder null: der Faden hat es (noch) nicht geantwortet.
    _gauRevier(key) {
        const k = key.indexOf(",");
        return this._gauRevierAm(+key.slice(0, k), +key.slice(k + 1));
    }
    // DASSELBE AN DER REGION (ix, iz) ohne Schlüssel: der Leser des Fraßes am Ort (`_gauFrassAt`) fragt es je Halm und je Fuß —
    // das Bild des letzten Gaus bleibt gemerkt (`_gauBildMemo`, fällt mit jedem neuen oder gegangenen Bild). Bis hier baute
    // jede Frage zwei Schlüssel und drei Felder (gate:fall-waechter am Kopf 13,4 s in `_gauFrassAt`, die Seite +23 % Takt-Zeit).
    _gauRevierAm(ix, iz) {
        const st = this._gauBildStand;
        if (!st || st.seed !== this._gelaende().seed) return null; // eine andere Welt: ihr Bild ist keins (`_gauBilder`)
        const n = AnazhRealm.GAU.n;
        const gx = Math.floor((ix + n / 2) / n);
        const gz = Math.floor((iz + n / 2) / n);
        let m = this._gauBildMemo;
        if (!m || m.st !== st || m.gx !== gx || m.gz !== gz)
            m = this._gauBildMemo = { st, gx, gz, b: st.gaue.get(gx + "," + gz) };
        return (m.b && m.b.reviere.get(ix - gx * n + n / 2 + (iz - gz * n + n / 2) * n)) || null;
    }
    // DER BESTAND EINER ART IN EINER REGION — der EINE Leser für jeden, der fragt, wie viele einer Gattung dort leben und was die
    // Region ihr trägt (Spiel, Linse, Probe): die Gattungen des Gesetzes (`_gauRolle`) aus dem Bild ihres Gaus (`_gauRevier`), die
    // Altlast aus dem Verzeichnis ihrer Region (`_kreaturBestand`). → { n, K, tiere, gau } — oder null: der Gau hat das Revier
    // (noch) nicht geantwortet (kein Bestand ist 0, ehe ihn jemand gelesen hat). K ist die Kapazität der Formel des Stamms
    // (`_bestandKapazitaet`) über dem Feld der Region — dieselbe, die der Faden je Zelle rechnet (voxel-worker `gauKern`); im Gau
    // erst gerechnet, wenn jemand sie liest (das Feld der Region kostet 16 Zellen — ein Zähler über den ganzen Gau fragt nur n).
    _bestandArt(key, g) {
        if (this._gauRolle(g)) {
            const R = this._gauRevier(key);
            if (!R) return null;
            const tiere = R.tiere.filter((t) => t.g === g);
            const beute = Math.min(1, R.koepfe.beute / AnazhRealm._bestandGesetz().B.beuteVoll);
            const kap = () => +this._bestandKapazitaet(g, this._bestandFeld(key), beute).toFixed(2);
            return { n: tiere.length, get K() { return kap(); }, tiere, gau: true }; // prettier-ignore
        }
        const b = this._kreaturBestand(null, key)[g];
        const R = this._bestandRegionen().regionen[key];
        const tiere = R ? this._bestandFreie(R).filter((t) => t.g === g) : [];
        return { n: b.n, K: b.K, tiere, gau: false };
    }
    // DAS NETZ IM SPIELGANG (Meisterkarte 2 leben.oeko.netz S2: „Transekt im Spielgang … jede Art wird am Ende wieder angetroffen“):
    // der Gang ist das Transekt — die Regionen am Auge (`_bestandNah`, gerufen vom Takt des Felds nach ihren Takten). Je Region und
    // Takt fragt das Gesetz je Gattung des Lebensraums den EINEN Leser (`_bestandArt`: Rotwild und Wolf aus dem Bild ihres Gaus —
    // der Wolf zählt in der Region, in der sein Rudel zuletzt riss —, die übrigen aus dem Verzeichnis der Region); angetroffen ist,
    // wer dort ≥ 1 Kopf trägt. Antwortet der Gau das Revier noch nicht, liest es dort nichts. Ein GANG beginnt an der Region seiner
    // ersten Lesung (sein Ort) und beginnt neu, wenn die Zeit seiner Lesungen mehr als `luecke` Takte springt (der Gang ruhte, ein
    // Stand lud). Das ANFANGS-Jahr trägt die Arten, die der Gang antraf, das LETZTE Jahr die, die er wieder antraf; nach
    // `folgeJahre` Jahren nennt die Zeile ihre Sprosse am Ort des Gangs — je Art der Anteil der letzten `reihe` Gänge, deren letztes
    // Jahr sie wieder trug, das Minimum über die Arten (das Wort des Buchs) — und der nächste Gang beginnt an seiner Region. Fällt eine
    // Art aus, reißt die Zeile im dritten Gang danach. Das Jahr ist das EINE Jahr des Planeten (leben-core refS ÷
    // jahreRef). Das Soll ist das Wort des Buchs (≥ 80 %); das Band: IUCN 2012, Rote Liste Kriterium E — ≥ 10 % Aussterbe-
    // Wahrscheinlichkeit in 100 Jahren heißt „gefährdet“.
    _netzAm(key, R) {
        const N = AnazhRealm.NETZ_GANG;
        const T = AnazhRealm._bestandGesetz().B.taktS;
        const L = AnazhRealm._lebenKern();
        const jahrS = L.gesetz().refS / L.zeitJagd().jahreRef;
        const W = this._wirtSammler("_netzGang", () => ({
            gang: null,
            gelesen: new Map(),
            gaenge: 0,
            bekannt: new Map(),
            je: new Map(),
        }));
        if (W.gelesen.get(key) === R.t) return;
        const je = {};
        for (const g of Object.keys(AnazhRealm._lebensraumGesetz().L.gattung)) {
            const A = this._bestandArt(key, g);
            if (!A) return;
            je[g] = A.n;
        }
        let f = W.gang;
        if (!f || R.t - f.t > N.luecke * T || R.t < f.von) {
            f = W.gang = { ort: key, von: R.t, t: R.t, anfang: new Set(), zuletzt: {}, regionen: new Set() };
            W.gelesen.clear();
        }
        W.gelesen.set(key, R.t);
        f.t = Math.max(f.t, R.t);
        f.regionen.add(key);
        for (const g in je) {
            if (!(je[g] > 0)) continue;
            f.zuletzt[g] = Math.max(f.zuletzt[g] || -Infinity, R.t);
            if (R.t - f.von < jahrS) f.anfang.add(g);
        }
        const jahre = (f.t - f.von) / jahrS;
        if (jahre < N.folgeJahre) return;
        W.gang = null;
        if (!f.anfang.size) return;
        // die Reihe je Art: jeder Gang schreibt jeder Art, die einer der letzten `reihe` Gänge am Anfang trug, ob sein letztes Jahr
        // sie wieder antraf — eine Art, die ausfällt, zählt so weiter als verloren, bis sie aus der Reihe fällt
        for (const g of f.anfang) W.bekannt.set(g, W.gaenge);
        W.gaenge++;
        for (const [g, seit] of W.bekannt) {
            if (W.gaenge - seit > N.reihe) {
                W.bekannt.delete(g);
                W.je.delete(g);
                continue;
            }
            const r = W.je.get(g) || [];
            r.push(f.zuletzt[g] > f.t - jahrS ? 1 : 0);
            if (r.length > N.reihe) r.shift();
            W.je.set(g, r);
        }
        // geurteilt wird über die Arten mit voller Reihe (ein Anteil in Zehnteln braucht zehn Gänge); hat keine eine, schweigt die Zeile
        let arg = null,
            pct = Infinity,
            n = 0;
        for (const [g, r] of W.je) {
            n = Math.max(n, r.length);
            if (r.length < N.reihe) continue;
            const q = (100 * r.reduce((x, y) => x + y, 0)) / r.length;
            if (q < pct) ((pct = q), (arg = g));
        }
        this._sprosse(
            "leben.oeko.netz",
            2,
            [{ wort: "wird_ende_wieder_angetroffen_pct", wert: pct, richtung: "≥", soll: 80, einheit: "%" }], // prettier-ignore
            "gang " + f.ort,
            { art: arg, anfang: [...f.anfang].sort(), wieder: [...f.anfang].filter((g) => f.zuletzt[g] > f.t - jahrS).sort(), jahre: +jahre.toFixed(2), regionen: f.regionen.size }, // prettier-ignore
            "ort",
            arg ? null : n + " von " + N.reihe + " Gängen je Art"
        );
    }
    // DIE JAGD AM ORT (Meisterkarte 2 mensch.nahrung.tier#2 „Beute wird Nahrung“, der Richter: ≥ 1 Jagd je Tag, Wildbestand sinkt) —
    // die EINE Buchung einer Jagd für jeden Jäger der Welt (der Jäger des Werks `_bewohnerBeute`, die Rollen des Tages): sie LIEST
    // den Bestand der Gattung `g` (ohne: die Beute des Gaus, `GAU.beute`) in der Region des Orts (x, z) über den EINEN Leser
    // (`_bestandArt`) und nimmt einen Kopf, den kein Leib zeichnet, über den EINEN Ausgang (`_bestandAus`: im Gau der Akt „aus“,
    // sonst der Feld-Akt der Seite) aus ihm. → { key, g, n, K, tier } (n = der Bestand VOR der Jagd), { key, g, n, K, tier: null }
    // (kein freier Kopf im Revier: die Jagd geht leer) oder null (der Gau hat das Revier noch nicht geantwortet).
    _wildJagd(x, z, g = AnazhRealm.GAU.beute) {
        const key = this._bestandKey(x, z);
        const A = this._bestandArt(key, g);
        if (!A) return null;
        const tier = A.tiere.find((t) => !t.leib) || null;
        this._jagdTag(key, g, A.n, !!tier); // (vor dem Ausgang: der Tag davor schließt ohne diese Jagd)
        if (tier) this._bestandAus({ userData: { _bestand: tier } });
        return { key, g, n: A.n, K: A.K, tier };
    }
    // DER TAG DER JAGD (mensch.nahrung.tier S2, „8 Saaten: ≥ 1 Jagd je Tag, Wildbestand sinkt“): je Welt-Tag die Jagden, die mit Beute
    // und je bejagtem Revier sein Bestand VOR der ersten Jagd des Tags; ist der Tag um (die erste Jagd eines neuen Tags), liest der
    // EINE Leser (`_bestandArt`) jedes dieser Reviere JETZT — Geburt, Wanderung und Alter des Tags inbegriffen — und legt den Tag
    // ab: `_jagdTagZuletzt` = { tag, jagden, beute, vorher, nachher, reviere }. Leser: die EINE Zeile der Sprosse (die Woche des
    // Dorfs, `_tagesWocheTakt`: wildbestand_sinkt = vorher − nachher).
    _jagdTag(key, g, n, beute) {
        const tag = Math.floor(this._weltTag());
        let T = this._jagdTagStand;
        if (T && T.tag !== tag) {
            let [vorher, nachher] = [0, 0];
            for (const [k, v] of T.vor) {
                const A = this._bestandArt(k, v.g);
                if (A) [vorher, nachher] = [vorher + v.n, nachher + A.n];
            }
            this._jagdTagZuletzt = {
                tag: T.tag,
                jagden: T.jagden,
                beute: T.beute,
                vorher,
                nachher,
                reviere: T.vor.size,
            };
        }
        if (!T || T.tag !== tag) T = this._jagdTagStand = { tag, jagden: 0, beute: 0, vor: new Map() };
        T.jagden++;
        T.beute += beute;
        if (!T.vor.has(key)) T.vor.set(key, { g, n });
    }
    // DIE KAPAZITÄT EINER GATTUNG über dem Feld `feld` einer Region (`_bestandFeld`), bei der Beute-Dichte `beute` (0..1): Köpfe je
    // ha × Σ je Zelle Lebensraum der Boden-Klasse × Fläche × Nahrung nach der Kost an der Äsung (tetrapoda BESTAND_GESETZ).
    _bestandKapazitaet(g, feld, beute) {
        const [BG, LG] = [AnazhRealm._bestandGesetz(), AnazhRealm._lebensraumGesetz()];
        const d = this._bestandDiet()[g];
        let K = 0;
        for (const c of feld.zellen) {
            const l = LG.lebensraum(g, c.klasse, LG.L);
            if (l > 0) K += l * feld.ha * BG.nahrung(d, c.aesung, beute);
        }
        return BG.B.kopfJeHa * K;
    }
    // DER FRASS DES GAUS AM ORT (Feld-Einheiten wie das Leben-Overlay: ≤ 0 abgeäst; E3 — die Fraß-Schicht gehört dem Gau): die
    // Zelle des Reviers aus dem Bild, 0 ohne Bild.
    _gauFrassAt(x, z) {
        const S = this._bestandSeite();
        const zn = AnazhRealm.BESTAND_REGION.zellen;
        const fx = x / S;
        const fz = z / S;
        const ix = Math.floor(fx);
        const iz = Math.floor(fz);
        const R = this._gauRevierAm(ix, iz);
        if (!R) return 0;
        return (
            R.frass[Math.min(zn - 1, Math.floor((fx - ix) * zn)) * zn + Math.min(zn - 1, Math.floor((fz - iz) * zn))] ||
            0
        );
    }
    // HAT DER GAU AM ORT GEANTWORTET? (nexus 4) — der Fraß ohne Bild ist 0 (`_gauFrassAt`), nie „keine Herde“: bis der Faden das
    // erste Bild des Gaus reicht, liest das Feld am Markt Daetert 0,65 statt 0,27. Wer eine ÄNDERUNG des Felds wertet (die Wertung
    // des Spielers, `updatePlayerEmotions`), wartet auf das Bild — eine Antwort des Fadens ist kein Erlebnis.
    _gauGelesenAm(x, z) {
        const st = this._gauBildStand;
        if (!st || st.seed !== this._gelaende().seed) return false;
        const S = this._bestandSeite();
        const n = AnazhRealm.GAU.n;
        const [ix, iz] = [Math.floor(x / S), Math.floor(z / S)];
        const b = st.gaue.get(Math.floor((ix + n / 2) / n) + "," + Math.floor((iz + n / 2) / n));
        return !!b && b.takt >= 0; // das Bild steht mit der Bestellung (takt −1), gelesen ist es mit der ersten Antwort
    }
    // DER TAKT-STEMPEL EINES AKTS (E2): der Takt NACH dem höchsten, den die Seite je bestellte — der Akt liegt nie vor dem Stand
    // des Gaus im Faden (ein Akt davor ließe ihn ab Takt 0 neu rechnen).
    _gauAktTakt(gx, gz) {
        const T = AnazhRealm._bestandGesetz().B.taktS;
        return Math.max(this._gauBild(gx, gz).bestellt, Math.max(0, Math.floor(this._feldHorizont() / T))) + 1;
    }
    // DER TAKT DES LESERS (je Bild des Spiels, vor der Folge des Felds): je Gau am Schirm EINE Bestellung im Flug — bis zum Takt
    // des Horizonts (`_feldHorizont` ÷ taktS), gelesen werden die nahen Reviere (`_bestandNah`) und das Revier jedes Tiers, das ein
    // Leib zeichnet oder sucht. Bestellt wird nur, wenn Takt, Reviere oder Akte sich änderten; ein Gau ohne Revier am Schirm geht
    // (`_gauGeht`).
    _gauTakt() {
        // DIE ANTWORT WIRKT IN DER FOLGE DES SPIELS (hier, im Takt des Lesers), nie in der Nachricht des Fadens: zwischen zwei
        // Bildern ändert sie weder Leib noch Stand (gate:persistence (D): der Stand des Speicher-Fadens war sonst in jedem Stand
        // ein anderer als die volle Serialisierung danach — creatures). Eine Antwort, die eine jüngere überholte, fällt.
        for (const b of this._gauBilder().values()) {
            const w = b.wartet;
            b.wartet = null;
            if (w && w[0].takt >= b.takt) this._gauAntwort(b, ...w);
        }
        const [T, S] = [AnazhRealm._bestandGesetz().B.taktS, this._bestandSeite()];
        const takt = Math.max(0, Math.floor(this._feldHorizont() / T));
        const je = new Map();
        const halte = (gx, gz, revier) => {
            const k = gx + "," + gz;
            (je.get(k) || je.set(k, { gx, gz, lesen: new Set() }).get(k)).lesen.add(revier);
        };
        const ort = (x, z) => {
            const o = this._gauOrt(Math.floor(x / S), Math.floor(z / S));
            halte(o.gx, o.gz, o.revier);
        };
        for (const key of this._bestandNah()) {
            const [ix, iz] = key.split(",").map(Number);
            ort((ix + 0.5) * S, (iz + 0.5) * S);
        }
        for (const c of this.state.creatures) {
            const [ud, t] = [c.userData, c.userData._bestand];
            if (t && t.gau) halte(t.gx, t.gz, t.revier);
            else if (ud._gauWartet && (ud._gauWartetOrt || ud.wanderAnchor)) ort((ud._gauWartetOrt || ud.wanderAnchor).x, (ud._gauWartetOrt || ud.wanderAnchor).z); // prettier-ignore
        }
        const H = this._gauHalt();
        const W = this._gauWirt(); // ein neuer Wirt (das Jahr sprang, `setSeason`) bestellt neu, auch zum selben Takt
        for (const e of je.values()) {
            const b = this._gauBild(e.gx, e.gz);
            const lesen = [...e.lesen].sort((p, q) => p - q);
            const sig = lesen.join();
            const aktN = (H.get(e.gx + "," + e.gz) || []).length;
            if (b.flug || b.sperre === takt || (b.takt === takt && b.sig === sig && b.aktN === aktN && b.wirt === W)) continue; // prettier-ignore
            b.wirt = W;
            b.flug = true;
            b.bestellt = Math.max(b.bestellt, takt);
            this._gauBis(e.gx, e.gz, takt, { lesen }).then(
                (a) => ((b.flug = false), (b.wartet = [a, sig, aktN])),
                () => ((b.flug = false), (b.sperre = takt)) // der Wurf steht beim Namen (`_gauFrage`); der nächste Takt fragt wieder
            );
        }
        for (const [k, b] of this._gauBilder())
            if (!je.has(k) && !b.flug) {
                this._gauGeht(b.gx, b.gz);
                this._gauBilder().delete(k);
                this._gauBildMemo = null;
            }
    }
    // DIE ANTWORT DES FADENS WIRD DAS BILD: je gelesenem Revier Köpfe, Fraß und die Tiere als Datensätze der Zeichnung — Kennung
    // (Gau davor), Gattung, Verband (`v`: die Herde des Reviers, das Rudel), Mutter (`m`), Geschlecht (`w`), Alter, Leib (`kg`,
    // `M`), Erbe: alles aus dem Zustand des Fadens. Die Seite fügt nur hinzu, was Zeichnung ist: den ANKER des Verbands (die
    // Herde auf der Zelle ihres Reviers mit dem meisten Lebensraum × Substrat — beide aus der Saat, die Antwort trägt sie; das
    // Rudel auf der Zelle mit dem meisten Lebensraum des Jägers), Seele, Name, Leib und dessen Stand. Ein Datensatz bleibt
    // derselbe, solange sein Kopf im Bild steht (der Leib hält ihn). EIN KOPF, DER DAS BILD VERLIESS (er starb im Gesetz, oder
    // sein Rudel riss anderswo): sein Leib fällt am Alter, wenn seine Spanne um ist (`lebensdauerS(M)`), sonst bleibt er Zeichnung
    // ohne Tier, bis er außer Blick geht (`_ohneTier`) — die Lese-Naht nennt weder Ursache noch Jäger eines Tods.
    _gauAntwort(b, a, sig, aktN) {
        b.flug = false;
        if (!this._gauBildStand || this._gauBilder().get(b.gx + "," + b.gz) !== b) return; // das Bild fiel (Sprung, andere Welt)
        Object.assign(b, { takt: a.takt, sig, aktN, zeit: a.zeit });
        b.zahl = { beute: a.beute, jaeger: a.jaeger, rudel: a.rudel };
        const [G, n, S, zn] = [
            AnazhRealm.GAU,
            AnazhRealm.GAU.n,
            this._bestandSeite(),
            AnazhRealm.BESTAND_REGION.zellen,
        ];
        const T = AnazhRealm._bestandGesetz().B.taktS;
        const kopf = this._gauKopf(b.gx, b.gz);
        const [alt, neu, offen, merk] = [b.tiere, new Map(), this._gauOffen, this._gauMerk];
        for (const [id, tk] of b.gefallen) if (a.takt >= tk) b.gefallen.delete(id);
        const vorher = b.reviere;
        b.reviere = new Map();
        // die Spur des Fadens je Revier der Altlast (`_gauSpurAb`): Zeile je Takt ab `von`, Spalte je gelesenem Revier
        const sp = a.spur;
        if (sp) b.spurUnten = sp.unten;
        const voll = aktN === (this._gauHalt().get(b.gx + "," + b.gz) || []).length;
        const fall = voll ? Infinity : b.spurFall;
        if (voll) b.spurFall = Infinity;
        const tode = new Map(); // je Revier die Tode der Spur: [Takt, Beute, Jäger] (`_gauAas`)
        (a.reviere || []).forEach((rv, j) => {
            const key = sp && this._gauSpurRevier(b.gx, b.gz, rv.i);
            if (!key) return;
            const m = b.spur.get(rv.i) || b.spur.set(rv.i, new Map()).get(rv.i);
            const L = a.reviere.length;
            const Z = sp.frass.length / sp.beute.length;
            for (let k = 0; k * L + j < sp.beute.length && sp.von + k < fall; k++) {
                const q = (k * L + j) * Z;
                m.set(sp.von + k, {
                    n: sp.beute[k * L + j],
                    f: Number.isNaN(sp.frass[q]) ? null : sp.frass.slice(q, q + Z),
                });
                const [tb, tj] = sp.tod ? [sp.tod[2 * (k * L + j)], sp.tod[2 * (k * L + j) + 1]] : [0, 0];
                if (tb > 0 || tj > 0) (tode.get(rv.i) || tode.set(rv.i, []).get(rv.i)).push([sp.von + k, tb, tj]);
            }
            // die Spur bleibt ab dem ältesten Takt, den die Altlast des Reviers noch liest (ihr nächster), und die letzten 400
            const R = this._bestandRegionen().regionen[key];
            const bis = Math.min(a.takt - 400, R ? R.t / T + 1 : a.takt);
            for (const t of m.keys()) if (t < bis) m.delete(t);
        });
        // der Anker des Rudels je Revier, gemerkt mit den Hüllen der Orte des Gaus (`_lebensraumOrte`: ein Schlüssel des Lebensraums)
        const LO = this._lebensraumOrte(b.gx, b.gz);
        const AJ = this._gauJaegerOrt || (this._gauJaegerOrt = new Map());
        const stufen = AnazhRealm.LIFE_FIELD.stufen;
        for (const rv of a.reviere || []) {
            const [ix, iz] = [b.gx * n - n / 2 + (rv.i % n), b.gz * n - n / 2 + Math.floor(rv.i / n)];
            const key = ix + "," + iz;
            const R = { i: rv.i, key, koepfe: rv.koepfe, frass: rv.frass, tiere: [] };
            b.reviere.set(rv.i, R);
            // DIE ÄSUNG IM BILD (E3): springt die Stufe des Fraßes einer Zelle gegen das Bild davor (ohne Bild: gegen 0), wächst
            // die Nah-Streu dieser Zelle neu — sie liest die Stufe am Ort (`_lebenStufe`); gebaut wird nur, wo eine Stufe springt
            const davor = vorher.get(rv.i);
            for (let c = 0; c < rv.frass.length; c++) {
                if (Math.round((rv.frass[c] || 0) * stufen) === Math.round(((davor && davor.frass[c]) || 0) * stufen))
                    continue;
                const [x0, z0] = [(ix + Math.floor(c / zn) / zn) * S, (iz + (c % zn) / zn) * S];
                this._nahStreuNeuIn(x0, z0, x0 + S / zn, z0 + S / zn);
            }
            const zelle = (c) => ({
                x: (ix + (Math.floor(c / zn) + 0.5) / zn) * S,
                z: (iz + ((c % zn) + 0.5) / zn) * S,
            });
            let [cb, wb] = [0, -1];
            for (let c = 0; c < rv.lr.length; c++) if (rv.lr[c] * rv.s[c] > wb) [cb, wb] = [c, rv.lr[c] * rv.s[c]];
            const anker = { beute: zelle(cb), jaeger: null };
            const jaegerAnker = () => {
                const e = AJ.get(key);
                if (anker.jaeger || (e && e.quelle === LO && (anker.jaeger = e.ort))) return anker.jaeger;
                let [cj, wj] = [0, -1];
                for (let c = 0; c < zn * zn; c++) {
                    const o = zelle(c);
                    const w = this._lebensraumAm(G.jaeger, o.x, o.z); // der Lebensraum am Ort (herde2), wie das Feld des Gaus
                    if (w > wj) [cj, wj] = [c, w];
                }
                AJ.set(key, { quelle: LO, ort: (anker.jaeger = zelle(cj)) });
                return anker.jaeger;
            };
            if (tode.has(rv.i)) this._gauAas(kopf + "r" + rv.i, tode.get(rv.i), anker.beute, jaegerAnker);
            for (const q of rv.tiere) {
                const id = kopf + q.id;
                if (b.gefallen.has(id)) continue; // sein Akt „aus“ reist noch: die Seite zeichnet ihn nicht wieder
                if (q.g === "jaeger") jaegerAnker();
                let t = alt.get(id) || (offen && offen.get(id));
                if (!t) {
                    const g = G[q.g];
                    const m = merk && merk.get(id);
                    t = { id, gau: kopf, gx: b.gx, gz: b.gz, lokal: q.id, soul: this._gauSeele(g), g, leib: null };
                    Object.assign(t, { name: m ? m.name : undefined, snap: m ? m.snap : null });
                }
                if (offen) offen.delete(id);
                delete t.zu;
                const o = anker[q.g];
                Object.assign(t, { revier: rv.i, v: kopf + q.v, m: q.m == null ? null : kopf + q.m, w: q.w, r: q.r });
                Object.assign(t, { alterS: q.alterS, kg: q.kg, M: q.M, a: q.a, e: q.e, x: o.x, z: o.z });
                neu.set(id, t);
                R.tiere.push(t);
            }
        }
        const ohne = (t) => {
            const c = t.leib;
            if (!c) return;
            [c.userData._bestand, t.leib] = [null, null];
            if (!this.state.creatures.includes(c)) return;
            c.userData.alterS = t.alterS;
            if (t.M > 0 && t.alterS + T > this._bestandErbe(t).tod) this._creatureNaturalDeath(c, "alter", false);
            else c.userData._ohneTier = true;
        };
        for (const [id, t] of alt) if (!neu.has(id)) ohne(t);
        // eine Annahme, deren Takt die Antwort trägt und deren Kopf im Bild fehlt, trat nicht ein (oder ihr Rudel steht fern)
        if (offen)
            for (const [id, t] of offen)
                if (t.gau === kopf && t.einTakt <= a.takt && !neu.has(id)) (offen.delete(id), ohne(t));
        b.tiere = neu;
        // ein Leib, der sein Tier sucht (ein Stand kehrte wieder, `_bestandLeibWieder`), findet es im Bild seines Reviers
        for (const c of this.state.creatures) {
            const [ud, id] = [c.userData, c.userData._gauWartet];
            const wo = ud._gauWartetOrt || ud.wanderAnchor; // der Ort seines Kopfs (der Stand nennt ihn), sonst sein Anker
            if (!id || !id.startsWith(kopf) || !wo) continue;
            const w = this._gauOrt(Math.floor(wo.x / S), Math.floor(wo.z / S));
            if (w.gx !== b.gx || w.gz !== b.gz || !b.reviere.has(w.revier)) continue;
            const t = neu.get(id);
            [ud._gauWartet, ud._gauWartetOrt] = [undefined, undefined];
            if (t && !t.leib) [t.leib, ud._bestand] = [c, t];
            else ud._ohneTier = true;
        }
    }
    // DIE SEELE EINER GATTUNG DES GESETZES (die eine Seele ihres Gusses, wie `_gattungLeib`).
    _gauSeele(g) {
        const M = this._gauSeeleMemo || (this._gauSeeleMemo = {});
        if (M[g]) return M[g];
        const soul = AnazhRealm.CREATURE_SOUL_NAMES.find((n) => AnazhRealm.TETRAPODA_SOUL_MAP[n] === g);
        return soul ? (M[g] = soul) : AnazhRealm._kernPflichtBruch("leben:Seele der Gattung " + g);
    }
    // DIE ANNAHME IN DEN GAU (E2, der Ruf von `_bestandAdoptieren` für die Gattungen des Gesetzes): der Leib `c` am Anker `a`
    // tritt als Akt „ein“ mit Takt-Stempel in das Revier seines Ankers — Erbe und Alter aus seinem gemessenen Leib
    // (`_bestandErbeAusLeib`), die Kennung aus der Reihe der Akte seines Gaus gelesen (eine Kennung ist Zustand: die nächste Zahl
    // der Seite im Revier). Bis die Antwort seines Takts ihn trägt, hält der Leib den Datensatz offen (`zu`).
    _gauAnnahme(c, g, rolle, a) {
        const S = this._bestandSeite();
        const o = this._gauOrt(Math.floor(a.x / S), Math.floor(a.z / S));
        const p2p = this.state.p2p;
        const vorn = "a" + o.revier + "." + ((p2p && p2p.peerId) || "ich") + ".";
        let nr = 0;
        for (const x of this._gauHalt().get(o.gx + "," + o.gz) || [])
            if (x.art === "ein" && x.id.startsWith(vorn)) nr = Math.max(nr, Number(x.id.slice(vorn.length)) || 0);
        const [kopf, lokal, ud] = [this._gauKopf(o.gx, o.gz), vorn + (nr + 1), c.userData];
        const t = { id: kopf + lokal, gau: kopf, gx: o.gx, gz: o.gz, lokal, revier: o.revier, soul: ud.soul, g };
        Object.assign(t, { a: null, e: null, m: null, alterS: 0, x: a.x, z: a.z, v: null, name: ud.name });
        this._bestandErbeAusLeib(t, ud.bodySize, ud.alterS);
        Object.assign(t, { leib: c, zu: true, einTakt: this._gauAktTakt(o.gx, o.gz) });
        ud._bestand = t;
        (this._gauOffen || (this._gauOffen = new Map())).set(t.id, t);
        const akt = { takt: t.einTakt, art: "ein", g: rolle, revier: o.revier, id: lokal, a: t.a, e: t.e };
        this._gauAktEigen(o.gx, o.gz, Object.assign(akt, { alterS: t.alterS }));
    }
    // EIN KOPF DES GAUS FÄLLT AUSSERHALB DES GESETZES (E2, der Ruf von `_bestandAus`): der Akt „aus“ mit Takt-Stempel; die Seite
    // zeichnet ihn nicht wieder, während der Akt reist (`gefallen`). Eine offene Annahme fällt einen Takt nach ihrem Eintritt.
    _gauAus(t) {
        const takt = Math.max(this._gauAktTakt(t.gx, t.gz), (t.einTakt | 0) + 1);
        const b = this._gauBild(t.gx, t.gz);
        if (this._gauOffen) this._gauOffen.delete(t.id);
        b.tiere.delete(t.id);
        b.gefallen.set(t.id, takt);
        const R = b.reviere.get(t.revier);
        if (R) R.tiere = R.tiere.filter((x) => x !== t);
        this._gauAktEigen(t.gx, t.gz, { takt, art: "aus", id: t.lokal });
    }
    // DER TOD IM GAU DÜNGT (oeko.zerfall#1): die Tode der Spur eines Reviers (`zeilen`: [Takt, Beute, Jäger], der Faden zählt sie
    // je Takt, voxel-worker `spurTod`) legen je Kopf ihren Leichnam als Tat „aas“ — über denselben Schreiber wie jeder Tod des
    // Bestands (`_aasTat`), zur Stunde ihres Takts, die Beute am Anker der Herde, der Jäger am Anker des Rudels (wo die Zeichnung
    // sie führt). Die Kennung ist Revier, Takt und Kopf: eine Spur, die zweimal kommt (ein zweiter Leser, ein Mitspieler),
    // düngt einmal. Gelesen werden nur die Reviere am Schirm — die Kosten hängen an der Spur, nie am Gau. DER LEICHNAM LIEGT AM
    // HEIM (Buch Tier, herde2, `_bestandTodOrt`): der Anker ist eine Zahl der Saat, das Heim der Ort, an dem der Verband lebt —
    // dasselbe Gesetz des Lebensraums, das sein Heim und die Kapazität seines Gaus trägt.
    _gauAas(vorn, zeilen, beute, jaeger) {
        const [T, G] = [AnazhRealm._bestandGesetz().B.taktS, AnazhRealm.GAU];
        let [b, j] = [null, null];
        for (const [k, nb, nj] of zeilen) {
            if (nb > 0 && !b) b = this._bestandTodOrt(G.beute, beute.x, beute.z, null);
            if (nj > 0 && !j) j = ((o) => this._bestandTodOrt(G.jaeger, o.x, o.z, null))(jaeger());
            for (let i = 0; i < nb; i++) this._aasTat({ id: vorn + "@" + k + "b" + i, x: b.x, z: b.z }, k * T);
            for (let i = 0; i < nj; i++) this._aasTat({ id: vorn + "@" + k + "j" + i, x: j.x, z: j.z }, k * T);
        }
    }
    // DER STAND EINES GEGANGENEN LEIBS (Gedächtnis, Wunde, Name) überdauert sein Revier am Schirm: je Kennung gemerkt
    // (höchstens 256, der älteste fällt), gelesen, wenn der Kopf wieder ins Bild tritt.
    _gauMerken(t) {
        const M = this._gauMerk || (this._gauMerk = new Map());
        M.delete(t.id);
        M.set(t.id, { snap: t.snap, name: t.name });
        if (M.size > 256) M.delete(M.keys().next().value);
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_kreatur_erbe]);

// ===== ATLAS · Kreatur/erbe — Außen-Konstanten =====
// leben-erbe — DIE TOLERANZ DES GEZEICHNETEN WACHSTUMS: der Leib eines Bestand-Tiers bekommt die Größe seines Erbes zur Zeit
// (`_kreaturGroesseSetzen`), sobald sie um mehr als diesen Anteil von der gezeichneten abweicht (je Takt, `_bestandVerkoerpern`);
// eine Annahme (`_bestandErbeAusLeib`) liest einen Leib, der innerhalb dieser Toleranz ausgewachsen ist, als ausgewachsen.
AnazhRealm.LEIB_WUCHS_TOLERANZ = 0.02;
// DER GAU (Leben C2a, `_gauAuftrag`): `n` × `n` Regionen je Gau; die Gattungen unter dem Gesetz der Zeit und der Jagd — `beute`
// und `jaeger` (jede andere Gattung des Bestands steht unter der alten Bilanz je Region, bis ihr Gesetz steht).
AnazhRealm.GAU = Object.freeze({ n: 48, beute: "deer", jaeger: "wolf" });
// DAS NETZ IM SPIELGANG (`_netzAm`, leben.oeko.netz S2): ein Gang urteilt nach `folgeJahre` Jahren des Bestands (Anfangs-Jahr und
// letztes Jahr ohne Überlapp) und beginnt neu, wenn die Zeit seiner Lesungen mehr als `luecke` Takte springt; der Anteil je Art
// steht über die letzten `reihe` Gänge (ein Anteil in Zehnteln braucht zehn Gänge, so lange schweigt die Zeile).
AnazhRealm.NETZ_GANG = Object.freeze({ folgeJahre: 2, luecke: 2, reihe: 10 });
// DAS GESETZ DES LEBENS (leben-erbe): der EINE Leser von leben-core (`__lebenCore` — Erbe, Leib über das Alter, Auslese
// nach dem Leib, Adresse) für jeden Stamm-Leser. Fail-closed: ein Kern ohne seine Funktionen ist ein Bruch, nie ein Ersatz.
AnazhRealm._lebenKern = function () {
    if (AnazhRealm._lebenKernMemo) return AnazhRealm._lebenKernMemo;
    const k = typeof globalThis !== "undefined" ? globalThis.__lebenCore : null;
    const erbe = ["gesetz", "normal", "gruender", "kind", "umwelt", "erbeAusLeib", "artId", "indId"];
    const leib = [
        "masseAdult",
        "lebensdauerS",
        "streifRadiusM",
        "masseZurZeit",
        "alterZurMasse",
        "reifeS",
        "fastenRang",
        "rissGewicht",
        "wurfGewicht",
        "eignung",
        "spanne",
    ];
    if (k && [...erbe, ...leib].every((n) => typeof k[n] === "function")) return (AnazhRealm._lebenKernMemo = k);
    return AnazhRealm._kernPflichtBruch("leben:__lebenCore");
};
