class AnazhRealm_wasser_hydro {
    // ===== ATLAS · Wasser/hydro — Hydrosphäre · Flüsse · Seen · Wasserfälle · Pegel · die Wasser-Wahrheit =====
    // DIE KLETTERWAND (Prüfung 2 K02a, gate:fall-waechter „Wolf läuft in die Wand"): steht ein Leib mit der Wurzel bei (x, z)
    // auf dem Grund g und blickt längs (dx, dz), liegen Stirn und Heck eine halbe Länge `hl` vor und hinter ihr — ihr Boden
    // das Gesetz am Punkt ab g (`_koerperBodenUnter`, wie die Sicht unter Fels die vier Proben der Lage liest). Steht die
    // Stirn höher über dem Heck, als der Leib nicken kann (2 · hl · tan GANG_DECKEL_RAD — darüber hebt ihn der Deckel), ist
    // dort kein Gang, nur Wand. Sie gilt UNTER FELS (`_kreaturUnterFels`); unter freiem Himmel bleibt eine Klippe, wie sie
    // war (`_koerperSchritt`). Vorher stieg der laufende Wolf die gekrümmte Höhlenwand hinauf, bis seine Stirn 1,40 m über
    // dem Heck lag, und der Nick-Deckel hob ihn 1,00 m über seinen Grund.
    _kreaturKletterwand(x, z, g, dx, dz, hl) {
        const vorn = this._koerperBodenUnter(x + dx * hl, g, z + dz * hl);
        const heck = this._koerperBodenUnter(x - dx * hl, g, z - dz * hl);
        return vorn - heck > 2 * hl * Math.tan(AnazhRealm.GANG_DECKEL_RAD);
    }

    // UNTER FELS steht ein Leib auf dem Grund g bei (x, z), wenn über ihm Fels hängt — in 2,5 bis 13 m Höhe (fünf
    // Dichte-Proben: die Höhle trägt ≥ 2,4 m Luft, `STAND_SICHT_BAND`; ein Überhang ebenso). Ein Spalt im Gesetz, den das
    // 1,8-m-Netz nicht zeichnet, ist offen zum Himmel: dort nicht (gate:kreatur-takt, der Wolf jagte den Sprinter durch
    // einen 2,7 m tiefen Spalt und blieb sonst darin). Leser: die Kletterwand des Tier-Schritts (`_creatureGroundY`).
    _kreaturUnterFels(x, g, z) {
        if (!Number.isFinite(g)) return false;
        for (const h of [2.5, 4, 6, 9, 13]) if (this._fieldSolid(x, g + h, z)) return true;
        return false;
    }

    // DER GANG BIS ZUR WAND: welcher Teil t ∈ [0, 1] eines Schritts von (x0, z0, g0) nach (x1, z1, g1) trägt die Stirn
    // (längs dx, dz) noch unter dem Deckel, und sein Grund g — {t: 1, g: g1}, wenn sein Ende es tut, sonst vier Halbierungen
    // über den Schritt, jede mit ihrem Schritt-Boden (`_koerperSchritt`; ein Dach ist Wand). Der Leib hält dort, wo die Stirn
    // die Wand erreicht, nie einen ganzen Cache-Schritt (0,5 m) davor oder dahinter. Kosten nur an der Wand.
    _kreaturGangBis(x0, z0, g0, x1, z1, g1, dx, dz, hl) {
        if (!this._kreaturKletterwand(x1, z1, g1, dx, dz, hl)) return { t: 1, g: g1 };
        let lo = 0;
        let gLo = g0;
        let hi = 1;
        for (let k = 0; k < 4; k++) {
            const t = (lo + hi) / 2;
            const x = x0 + (x1 - x0) * t;
            const z = z0 + (z1 - z0) * t;
            const g = this._koerperSchritt(x0, z0, g0, x, z);
            if (g === null || this._kreaturKletterwand(x, z, g, dx, dz, hl)) hi = t;
            else {
                lo = t;
                gLo = g;
            }
        }
        return { t: lo, g: gLo };
    }

    // DER BEZUG DER UFER-BÄNDER (der Boden-Farbe, Bank und Schilf; gelaende-core `wasserSpiegel`): MAX aus Ozean (`waterLevel`,
    // Default überall), See-Becken (`lake.level`) und Fluss-Bett-Profil. KEINE Wasser-Probe: „ist hier Wasser / wie tief"
    // fragt jeder Leser die EINE Wahrheit (`_nassAt` · `_koerperWasser`); bis Schau-2 (09.10.) urteilte über diesen Bezug
    // eine Zwillings-Probe des Lands, blind für das gezeichnete Wasser. `aus` (optional) bekommt die beiden Bezüge der
    // Ufer-Bänder getrennt: `see` (Meer/See), `fluss` (der Fluss-Spiegel oder null) und `ufer` (seine Kronen-Blende). Ein
    // Ufer-Band (Strand, Schlick, Pfad, Höhen-Feuchte) ist das Maximum aus dem Band über `see` und dem Band über `fluss`
    // × `ufer` — stetig über die Krone, wo der Fluss-Spiegel endet (bis Welle L lasen die Bänder das Maximum der Spiegel:
    // an der Krone sprang der Bezug auf den Meeresspiegel, die Bank trug ein Rauten-Schachbrett).
    // DIE GEZEIT (planet.wasser.gezeiten #1): der Bezug steht in RUHE (gelaende-core `uferSpiegel`: `wasserSpiegel` an der Lage der
    // Stufe 0) — das Meer der Stunde trägt `wasserSpiegel` an der Lage selbst, der Körper liest es über `atlasSpiegel`.
    _waterLevelAt(x, z, aus) {
        return globalThis.__gelaendeCore.uferSpiegel(this._gelaende(), x, z, aus);
    }

    // Wasser-Spiegel für die Voxel-Cell-Klassifikation (gelaende-core `atlasSpiegel`; ohne den Schatten der 3×3-Dilatation von
    // `_waterLevelAt`): Atlas-Ozean/-See → voller Spiegel, beliebige Tiefe; Fluss → Bett-Profil; Atlas-
    // LAND neben einem Körper (3×3) → dessen Spiegel, wenn `terrainTopY < rim` (Mulde bis zum Terrain
    // gefüllt, keine Ufer-Wand), sonst trocken. `terrainTopY` reicht der Aufrufer (Density-Grid bzw.
    // `_voxelSurfaceY`); Rückgabe -Infinity = „hier nie Wasser".
    // `aus` (optional) bekommt den Spiegel der Wasser-KÖRPER ohne den Fluss: `aus.koerper` (Meer, See; −Infinity = keiner).
    _atlasWaterLevelAt(x, z, terrainTopY, aus) {
        return globalThis.__gelaendeCore.atlasSpiegel(this._gelaende(), x, z, terrainTopY, aus);
    }

    // Der Spiegel des LANDS (gelaende-core `landSpiegel`: `atlasSpiegel` zum höchsten Hochwasser) — was bleibt, fragt die Welt
    // zeitlos: ein Ort, ein Baum, ein Fundament stehen über der Springflut, nie auf dem Watt, das die Ebbe gerade freigibt. Leser: `_landAt` (das
    // Gesetz im Land eines Werks) und der Wald (`waterYAt`, der Zwilling des Fadens `landWaterLevelAt`).
    _landSpiegelAt(x, z, terrainTopY) {
        return globalThis.__gelaendeCore.landSpiegel(this._gelaende(), x, z, terrainTopY);
    }

    // DER PEGEL DER WELT (stoffe.K3-2, wetter.K3, gelaende-core `pegelTafel`): der Hub jedes Sees und Flusses über seinem
    // Ruhe-Spiegel je Höhe und Lag-Klasse seines Laufs — die Schmelze am Tag der Saison auf dem Feld dieser Naht (je Tag der Welt,
    // `pegelSchmelze`) und der Lauf des Regens zur Welt-Uhr (`pegelLauf`: die Faltung der Stempel des Regens, `_regenStempel`,
    // mit der Ganglinie jeder Klasse, dazu die Dürre gegen das Mittel des Klimas, `_regenMittel`), ausgewertet an der vollen
    // Sekunde der Uhr, auf die Stufe des Hubs quantisiert — die Tafel wechselt nur, wo ein Hub wechselt, nie je Bild. `_pegelGilt`
    // ist die Tafel, die die Welt trägt: der Spiegel des Kerns liest sie über die Lage (`L.pegel`) im Main und im Faden (`pegel`
    // im Stand), bit-gleich; `_pegelTakt` zieht sie nach — gerufen vom Takt der Saison, vom Takt der Nässe (`_naesseTakt`) und
    // je Sekunde der Welt-Uhr (`_pegelUhr`: der Bach fällt nach dem Regen, die Dürre senkt ihn, auch wenn das Wetter ruht).
    // DER BRAND IM EINZUGSGEBIET (same.kopplung.stoerung#3, gelaende-core `pegelBrand`): jede Tat „brand“ (das Gedächtnis des
    // Brands, es reist im Stand) ist eine verbrannte Zelle des Lebens, gewogen mit ihrer Asche (`_sukzession`: dieselbe Uhr, mit der
    // Gras, Busch und Wald zurückkehren) — der Kern führt sie stromab durch das Netz (je Knoten der verbrannte Anteil b), der
    // Regen der Brandfläche fließt nach ihrem kleinen Anfangsverlust ab (CN 95 gegen die Wiese CN 58, `ABFLUSS_CN`).
    // Neu gerechnet, wenn sich die Taten oder eine Stufe ihrer Asche ändern, nie je Bild.
    _pegelTafel() {
        const K = globalThis.__gelaendeCore;
        const L = this._gelaende();
        const st = this.state;
        const n = K.TEMPERATUR.jahrTage;
        const tag = Math.floor(st.seasonPhase * n) / n;
        const S = this._regenStempel();
        const t = Math.floor(this._kalenderZeit()); // die Kalender-Zeit (zeit-ein-kalender): der Lauf folgt der Tag-Länge
        const mittel = this._regenMittel();
        const Z = st.pegelZustand || null;
        const c = this._pegelStand;
        const gen = this._regenGen | 0;
        const gleich =
            c && c.t === t && c.S === S && c.gen === gen && c.n === S.length && c.mittel === mittel && c.Z === Z;
        const lauf = gleich ? c.lauf : K.pegelLauf(L, S, t, this._kalender().normS, mittel, Z);
        const q = lauf ? lauf.q.join() : "";
        const schmelze =
            c && c.tag === tag && c.feld === this._temperaturFeld && c.wl === L.waterLevel
                ? c.schmelze
                : K.pegelSchmelze(L, tag, (y, tr) => this._temperaturFeld(y, tr));
        const I = this._tatIndex();
        const cs = AnazhRealm.LIFE_FIELD.cell;
        const fl = [];
        let bk = I.L ? 0 : -1;
        for (const a of I.brand) {
            const asche = this._sukzession(a).asche;
            if (asche > 0) (fl.push([a.x, a.z, cs * cs * asche]), (bk += asche + a.x * 1e-3 + a.z * 1e-6));
        }
        const bKey = fl.length + ":" + bk;
        const brand = c && c.bKey === bKey && c.bL === I.L ? c.brand : K.pegelBrand(L, fl);
        const tafel =
            c && c.schmelze === schmelze && c.q === q && c.brand === brand
                ? c.tafel
                : K.pegelTafel(L, schmelze, lauf, brand);
        this._pegelStand = {
            tag,
            feld: this._temperaturFeld,
            wl: L.waterLevel,
            schmelze,
            t,
            S,
            gen,
            n: S.length,
            mittel,
            Z,
            lauf,
            q,
            bKey,
            bL: I.L,
            brand,
            tafel,
        };
        return tafel;
    }
    _pegelGilt() {
        if (this._pegelTafelGilt === undefined) this._pegelTafelGilt = this._pegelTafel();
        return this._pegelTafelGilt;
    }

    // DIE STEMPEL DES REGENS (wetter.K3, `state.regenStempel`, leben in der Sitzung): die Knoten [t0, r0, t1, r1, …] des Regens auf der
    // Welt-Uhr (`spielZeit`, nie die Wanduhr) — der WEG des Wetters, wie sein EINER Schreiber ihn legt (`requestWeatherTransition` →
    // `_regenWeg`), nie eine Probe des Takts. Ohne Knoten beginnt der Weg am Zustand (`pegelZustand.t`, sonst jetzt) mit dem Wetter,
    // das die Welt trägt (sein Übergang, sonst sein Wort). Nach dem Fenster des Grunds (`LAUF.fenster` Spieltage) fällt der älteste
    // Knoten.
    _regenStempel() {
        const st = this.state;
        const t = this._kalenderZeit(); // die Knoten liegen in der Kalender-Zeit (zeit-ein-kalender)
        if (!Array.isArray(st.regenStempel)) st.regenStempel = [];
        const S = st.regenStempel;
        if (!S.length) {
            const Z = st.pegelZustand;
            const ab = Z && Number.isFinite(Z.t) ? Z.t : t;
            const wt = st.weatherTransition;
            if (wt && wt.from && wt.to && Number.isFinite(wt.startedAt) && wt.dauer > 0)
                this._regenWeg(wt.from, wt.to, wt.startedAt, wt.dauer, ab);
            else this._regenWeg(st.weather, st.weather, this._kalenderUhr(ab), 0, ab);
        }
        const ab = t - globalThis.__gelaendeCore.LAUF.fenster * this._kalender().normS;
        while (S.length > 4 && S[2] <= ab) S.splice(0, 2);
        return S;
    }

    // DER WEG DES REGENS (wetter.K3, feld.K2#2): ab `beginn` (s der Welt-Uhr) der Regen des Worts `von`, über `dauerS` (s der Welt-Uhr)
    // linear zum Regen
    // von `nach` — dasselbe Feld, das `_weatherFieldFor` über den Übergang zeigt (`rein`: das Feld eines Worts). Was der alte Weg ab
    // `beginn` trug, fällt (ein Zug, der neu zieht, `_wunschNimm`, ersetzt ihn); an `beginn` steht der alte auf seinem Wert, die
    // Stufe zum neuen. Kein Knoten liegt vor `ab` (Kalender-Zeit: dem Zustand `pegelZustand.t`, der faltet, was davor fiel). Zwei Seiten einer Uhr
    // legen aus denselben Akten dieselben Knoten, bit-gleich, gleich wann ihr Takt sie sieht. Bis w18-pegel-peers stempelte der Takt
    // des Pegels, was er je Bild vom Feld sah (`_regenSah`): A und B setzten dieselbe Rampe an anderen Proben (A 1921,07 · 1929,66 ·
    // 2041,03 s, B 1921,12 · 1927,51 · 1929,76 · 2041,63 s), die Klasse 15 des Laufs stand auf zwei Stufen, der Pegel der Peers
    // lief auseinander (gate:mp-sync (f) „pegel VERSCHIEDEN“). `S` (optional): die Knoten, in die er legt — ohne sie der Weg der
    // Welt (`state.regenStempel`); die Vergangenheit der Front (`_pegelVergangenheit`) legt ihre eigenen.
    _regenWeg(von, nach, beginn, dauerS, ab, S) {
        const st = this.state;
        if (!Number.isFinite(beginn)) return;
        if (!S) {
            if (!Array.isArray(st.regenStempel)) st.regenStempel = [];
            S = st.regenStempel;
        }
        if (ab === undefined)
            ab = st.pegelZustand && Number.isFinite(st.pegelZustand.t) ? st.pegelZustand.t : -Infinity;
        const r0 = this._weatherFieldFor(von, true).rain;
        const r1 = this._weatherFieldFor(nach, true).rain;
        // die Knoten liegen in der Kalender-Zeit (`_kalenderZeit`, zeit-ein-kalender): der Lauf rechnet im Tag des Kalenders
        const b = this._kalenderZeit(beginn);
        const t1 = this._kalenderZeit(beginn + Math.max(0, dauerS));
        let [a, ra] = [b, r0];
        if (a < ab) [a, ra] = [ab, t1 > ab ? r0 + ((r1 - r0) * (ab - b)) / (t1 - b) : r1];
        // der alte Weg an `a` (von links): zwischen zwei Knoten linear, nach dem letzten gehalten
        let i = 0;
        while (i < S.length && S[i] < a) i += 2;
        const alt =
            i === 0
                ? null
                : i < S.length
                  ? S[i - 1] + ((S[i + 1] - S[i - 1]) * (a - S[i - 2])) / (S[i] - S[i - 2])
                  : S[i - 1];
        // EIN KNOTEN NUR, WO DER WEG SICH ÄNDERT (w28-halter-register): hinter dem letzten Knoten hält der Weg seinen Wert — trägt
        // der neue Weg ab `a` denselben (der Zug zieht das Wort, das schon gilt), bleibt die Funktion dieselbe und kein Knoten
        // kommt dazu. Bis hier legte jeder Zug zwei Knoten auch ohne Wechsel (`requestWeatherTransition` ruft den Weg mit
        // `von === nach`): Radeon 18.11., Runde reise, `_pegelStand.S` 1 062 → 5 516 → 9 200 Zahlen, die Faltung des Laufs
        // (`pegelLauf`) las jeden. Eine Rampe beginnt immer an ihrem Knoten `a` (ohne ihn stiege der Regen ab dem letzten alten
        // Knoten — gate:wasser-leben P5 KNOTEN).
        const n0 = S.length;
        const rampe = t1 > a && r1 !== ra;
        if (i < n0 || alt !== ra || rampe) {
            S.length = i;
            if (alt !== null && alt !== ra) S.push(a, alt);
            S.push(a, ra);
        }
        if (rampe) S.push(t1, r1);
        // die Marke des Regens (`_regenGen`, der Pegel liest sie) wechselt nur mit dem Weg der WELT (`state.regenStempel`): ein
        // eigener Weg eines Lesers (`_regenVergangen`: die Vergangenheit des Pegels, der Sprung der Welt-Uhr) ist Rechnung, kein
        // Wechsel des Wetters. Bis front-stoff kippte jeder Knoten eines solchen Wegs die Marke der Welt
        if (S === st.regenStempel && (S.length !== n0 || i < n0)) this._regenGen = (this._regenGen | 0) + 1;
    }

    // DIE VERGANGENHEIT DES PEGELS (wetter.K3): eine Welt ohne Gedächtnis des Pegels (kein `pegelZustand` — die Geburt, ein Stand
    // ohne ihn) tritt mit dem Zug in ihre Front (`_wetterZugZiehen`, am Ort des Zugs): vor ihrem ersten Stempel regnete, was die Front
    // dort trug — Zug für Zug über das Fenster des Grunds (`LAUF.fenster` Spieltage) derselbe Weg, den der Zug legt (`_wetterAmOrt`,
    // `_regenWeg`, der Übergang des Gesetzes), gefaltet in den Zustand an ihrem ersten Stempel (gelaende-core `pegelZustand`); ihre
    // Stempel laufen von ihm weiter. Bis hier begann jede frische Welt trocken („vor dem ersten Stempel regnete es nicht"), obwohl ihre
    // Front davor regnete: mit dem ersten Regen stieg jeder Lauf in Stufen von 1 cm zur Krone, und jede Stufe baute die Chunks mit
    // Wasser neu — am Bach der Mess-Wiese 634 Marken-Wechsel in der ersten Spielminute; am Ufer (Null-Renderer, 2 700 Takte = 51 s)
    // 18 Stufen, 451 Wechsel des Wassernetzes bis zum letzten Takt, 2 968 gefallene Kacheln der Nah-Wiese und Nah-Streu, das Ufer
    // stand nie (die frühere Fenster-Linse, gate:ziel-zensus: „DER BAU STEHT NICHT: das Ufer im Blick"); seither steht das Netz nach der
    // Ankunft (letzter Wechsel Takt 84), 0 Kacheln fallen, die Faltung kostet einmal 5,4 ms. Ein Gedächtnis (der Zustand) faltet
    // nie neu. Hält eine Messung das Wetter oder spricht der Spieler sein Wort, zieht kein Zug: die Welt bleibt ohne Vergangenheit.
    _pegelVergangenheit(x, z) {
        const st = this.state;
        if (st.pegelZustand) return;
        const K = globalThis.__gelaendeCore;
        const normS = this._kalender().normS;
        const t0 = this._regenStempel()[0];
        const S = this._regenVergangen(x, z, t0 - K.LAUF.fenster * normS, t0, []);
        st.pegelZustand = K.pegelZustand(S, t0, normS, this._regenMittel(), null);
    }

    // DER REGEN, DEN DIE FRONT TRUG (wetter.K3, stoffe.K4): über das Fenster [k0, k1) der Kalender-Zeit am Ort (x, z) Zug für Zug
    // derselbe Weg, den der Zug legt (`_wetterAmOrt`, `_regenWeg`, der Übergang des Gesetzes) — die Knoten in `S`. Die Vergangenheit
    // liegt in der Kalender-Zeit: das Raster der Züge läuft über das Fenster des Kalenders (je Tag `normS` ÷ Zug Schritte, gleich
    // bei jeder Tag-Länge — auch unter dem angehaltenen Tag der Bühne), das Wort und der Weg des Regens zur Welt-Uhr ihres
    // Augenblicks (`_kalenderUhr`; am Standard-Tag die Kalender-Zeit selbst). Leser: die Vergangenheit des Pegels
    // (`_pegelVergangenheit`) und die Nässe-Dosis eines Sprungs der Welt-Uhr (`_regenSprung`).
    _regenVergangen(x, z, k0, k1, S) {
        const [Z, dauer] = [AnazhRealm.WETTER_ZUG_SEK, AnazhRealm.WETTER_UEBERGANG_S];
        const U = (k) => this._kalenderUhr(k * Z);
        let von = null;
        for (let k = Math.floor(k0 / Z); k * Z < k1; k++) {
            if (von === null) von = this._wetterAmOrt(x, z, U(k - 1));
            const nach = this._wetterAmOrt(x, z, U(k));
            this._regenWeg(von, nach, U(k), von === nach ? 0 : dauer, -Infinity, S);
            von = nach;
        }
        return S;
    }

    // DIE REGEN-TAGE EINES SPRUNGS DER WELT-UHR von `u0` nach `u1` (stoffe.K4, die Nässe-Dosis der Werke, `_naesseTakt`): der Regen
    // der Front über die gesprungenen Tage — die letzten `LAUF.fenster` Tage Zug für Zug (`_regenVergangen`, ihr Integral
    // `_regenTage`), davor das Mittel des Klimas (`_regenMittel`; die Regel des Pegels: das Fenster genau, davor das Klima). Bis
    // front-stoff trug ein Sprung das Wort seines Augenblicks über alle Tage (der Regen ruhte: kein Tropfen; es regnete: jeder Tag
    // ein voller Regen-Tag) — die Welt-Uhr der Station sprang um 30 Tage im Sonnenschein, die Werke alterten trocken, Moos und
    // Algen der Nord- und der Wetterseite wuchsen nie (same.gedaechtnis.alter#1: Seiten Δ 0,0021–0,0027).
    _regenSprung(u0, u1) {
        const normS = this._kalender().normS;
        const [k0, k1] = [this._kalenderZeit(u0), this._kalenderZeit(u1)];
        if (!(k1 > k0)) return 0;
        const ab = Math.max(k0, k1 - globalThis.__gelaendeCore.LAUF.fenster * normS);
        // AM ORT DES KLIMAS (`_regenMittel`, die Welt-Mitte): die Dosis ist EINE Zahl der Welt (`nassTage`, reist im Stand) — sie folgt
        // aus Saat und Welt-Uhr, nie aus dem Ort des einen Spielers (M1 Adresse, M6 eine Quelle). Bis hier rechnete jede Seite am
        // Ort ihres Spielers (500 m Ost 10,37, Süd 12,46 Regen-Tage je 30 d): zwei Seiten, zwei Dosen
        const S = this._regenVergangen(0, 0, ab, k1, []);
        return AnazhRealm._regenTage(S, ab, k1, normS) + ((ab - k0) / normS) * this._regenMittel();
    }

    // DIE REGEN-TAGE EINES WEGS `S` (die Knoten [t, r, …] in Kalender-Zeit, `_regenWeg`) über [a, b): das Integral seines Regens —
    // linear zwischen zwei Knoten, nach dem letzten gehalten (vor dem ersten: nichts) — in Tagen des Kalenders (`normS`)
    static _regenTage(S, a, b, normS) {
        let s = 0;
        for (let i = 0; i + 1 < S.length; i += 2) {
            const [t0, r0] = [S[i], S[i + 1]];
            const [t1, r1] = i + 3 < S.length ? [S[i + 2], S[i + 3]] : [Infinity, r0];
            const [lo, hi] = [Math.max(a, t0), Math.min(b, t1)];
            if (!(hi > lo)) continue;
            const r = (t) => (t1 === Infinity ? r0 : r0 + ((r1 - r0) * (t - t0)) / (t1 - t0));
            s += ((r(lo) + r(hi)) / 2) * (hi - lo);
        }
        return s / normS;
    }

    // DER ZUSTAND DES PEGELS ZUR WELT-UHR (speicher.K3, gelaende-core `pegelZustand`, reist im Stand als `pegelZustand`): die Stempel
    // der Sitzung und der geladene Zustand (`state.pegelZustand`), gefaltet in den Grund und die zwei Speicher je Lag-Klasse —
    // 50 Zahlen, wie lange es auch regnete. Nach dem Reload läuft der Pegel aus ihm weiter (der Bach fällt, wie er fiel, die Dürre
    // hält), die Stempel beginnen an ihm neu. Bis w13-pegel-nach reisten die Stempel selbst: der Stand wuchs mit der Spielzeit
    // (5 km in 30 min, gate:persistence (D): regenStempel Δ 834 B roh, die Platte 9,7 → 11,0 kB).
    _pegelZustand() {
        const st = this.state;
        const S = st.regenStempel;
        if (!(Array.isArray(S) && S.length >= 2) && !st.pegelZustand) return null;
        return globalThis.__gelaendeCore.pegelZustand(
            S,
            this._kalenderZeit(),
            this._kalender().normS,
            this._regenMittel(),
            st.pegelZustand
        );
    }

    // DAS MITTEL DES KLIMAS (wetter.K3, der Grund des Pegels): der Regen der Front (`_wetterAmOrt`, das Wort der Welt über ihre
    // Wetter-Tafel, sein Feld `WEATHER_FIELD`) über `REGEN_KLIMA_ZUEGE` Züge der Welt-Uhr — eine Zahl je Welt (Saat und Gesetz).
    // Aus denselben Zügen das Mittel des abfließenden Regens (`abfluss`, gelaende-core `pegelKlima`): der Fluss führt im Mittel,
    // was sein Klima abfließen lässt — die Lage trägt es (`abflussMittel`), der Lauf bezieht den Hub darauf.
    _regenMittel() {
        const wm = this.state.worldMeta || null;
        const c = this._regenKlima;
        if (c && c.wm === wm && c.g === (wm && wm.gesetz)) return c.mittel; // der Schlüssel trägt das Gesetz: die Reise setzt es am selben wm (A162)
        let s = 0;
        const [N, Z] = [AnazhRealm.REGEN_KLIMA_ZUEGE, AnazhRealm.WETTER_ZUG_SEK];
        const S = [];
        for (let k = 0; k < N; k++) {
            const r = AnazhRealm.WEATHER_FIELD[this._wetterAmOrt(0, 0, k * Z)].rain;
            s += r;
            S.push(k * Z, r, (k + 1) * Z, r);
        }
        const abfluss = globalThis.__gelaendeCore.pegelKlima(S, this._kalender().normS);
        this._regenKlima = { wm, g: wm && wm.gesetz, mittel: s / N, abfluss };
        return s / N;
    }

    // DER PEGEL JE SEKUNDE DER WELT-UHR (`_loopWeatherAndGrowth`): der Lauf des Regens ist eine Funktion der Uhr — der Takt zieht
    // die Tafel nach, wenn die volle Sekunde wechselt.
    _pegelUhr() {
        if ((this._linieSeiten && this._linieSeiten.length) || this._linieEinLauf) this._linieTakt(this.state.camera);
        const s = Math.floor(this.state.spielZeit || 0);
        if (s === this._pegelSek) return;
        this._pegelSek = s;
        this._pegelTakt();
        this._kohaerenzSprosse();
    }

    // DAS WASSER FOLGT DEM RELIEF (same.kopplung.kohaerenz S1, „100 Saaten × 50 Punkte: Wasserläufe bergab in Senke oder Meer
    // ≥ 95 %“): die Läufe des Gesetzes um die Mitte der Welt (gelaende-core `flussLaeufe` ±3 072 m, Schritt 16 m, 50 gleich über
    // die Liste verteilt), je Sekunde der Welt-Uhr EINER bis zu seiner Senke verfolgt (`flussSenke` mit dem Gesetz der
    // Hydrosphäre: bergab, am Rand stetig, die Mündung nicht unter dem Bett des Hauptlaufs bis auf die Tiefe des Zuflusses);
    // steht der letzte, nennt die Saat ihren Anteil — EINMAL je Saat der Welt.
    _kohaerenzSprosse() {
        const saat = AnazhRealm._saatJe(this);
        let Z = this._kohaerenz;
        if (!Z || Z.saat !== saat) {
            const G = globalThis.__gelaendeCore,
                start = G.flussLaeufe(this._gelaende(), -3072, -3072, 3072, 3072, 16);
            const wahl =
                start.length <= 50
                    ? start
                    : Array.from({ length: 50 }, (_, i) => start[Math.floor((i * start.length) / 50)]);
            Z = this._kohaerenz = { saat, wahl, i: 0, ok: 0, ende: {} };
            const riss = wahl.map((l) => G.abflussHaelt(l)).find(Boolean);
            if (riss) this._bruchMelden(`ABFLUSS BERGAUF (gelaende-core abflussHaelt, C40): ${riss}`);
            // die Kennzahlen des sichtbaren Netzes dieser Saat (Hack h, Horton R_b, 10 km um die Mitte), EINMAL je Saat
            Z.netz = G.netzKennzahlen(this._gelaende(), -5000, -5000, 10000);
            const rissN = G.netzHaelt(Z.netz);
            if (rissN) this._bruchMelden(`STRAHLER HALB (gelaende-core netzHaelt, C40): ${rissN}`);
            return;
        }
        if (Z.i >= Z.wahl.length || !Z.wahl.length) return;
        const r = globalThis.__gelaendeCore.flussSenke(
            this._gelaende(),
            Z.wahl[Z.i++],
            16,
            400,
            AnazhRealm.HYDROSPHERE
        );
        Z.ok += (r.ende === "see" || r.ende === "meer") && r.bergab ? 1 : 0;
        Z.ende[r.ende] = (Z.ende[r.ende] || 0) + 1;
        if (Z.i < Z.wahl.length) return;
        this._sprosse(
            "same.kopplung.kohaerenz",
            1,
            [
                {
                    wort: "wasserlaeufe_bergab_senke_meer_pct",
                    wert: (100 * Z.ok) / Z.wahl.length,
                    richtung: "≥",
                    soll: 95,
                    einheit: "%",
                },
            ],
            "", // die Saat der Welt: ihre Läufe um die Mitte
            { saat, laeufe: Z.wahl.length, ende: Z.ende },
            "welt"
        );
    }

    // Die Marke des Pegels am Chunk (cx, cz) — sein Platten-Schlüssel und die Probe seines Auftrags: der Hub der Tafel T in jeder
    // Lag-Klasse, deren Wasser den Chunk erreicht (gelaende-core `pegelKlassen`, je Chunk und Region gemerkt), über den Höhen, an
    // denen sein Wasser den Hub liest (`band` der Klassen: die Spiegel seiner Segmente, die Höhen seiner Seen — über der Krone steigt
    // jede Reihe der Tafel in eigenen Stufen, eine Marke über Höhen ohne Wasser fiele mit jeder); "" wo nichts steigt oder fällt und
    // wo kein Lauf und kein See den Chunk erreicht (der Schlüssel bleibt).
    // DIE GEZEIT TRÄGT DIESELBE MARKE (planet.wasser.gezeiten): ein Chunk am Meer trägt die Stufe des Meers (`g` + k), ein Chunk
    // im Watt, sobald die Flut seine niedrigste Schwelle erreicht — der Platten-Schlüssel hält je Stufe die Bytes ihres Spiegels,
    // ein Auftrag, unter dem die Stufe wechselte, verfällt, und der Takt baut genau die Chunks, deren Stufe wechselt.
    _pegelMarke(cx, cz) {
        return this._pegelMarkeVon(this._pegelGilt(), cx, cz) + this._gezeitMarke(this._gezeitGilt(), cx, cz);
    }
    // DIE GEZEIT DES MEERS (planet.wasser.gezeiten #1/#2, gelaende-core `GEZEIT`): der Träger { stunde, k } zur Welt-Uhr — die
    // Stunde der Gezeit (`_gezeitStunde`), k die Stufe des Hubs. Der Träger wechselt nur mit der Stufe (`_pegelTakt`: je Sekunde
    // der Welt-Uhr gefragt); die Lage liest ihn (`_gelaende().gezeit`), der Faden bekommt ihn im Stand.
    _gezeitStand() {
        const G = globalThis.__gelaendeCore;
        const [t, mond, hafen, faktor] = [
            this._gezeitStunde(),
            this._gezeitMond(),
            this._gezeitHafen(),
            this._gezeitFaktor(),
        ];
        const alt = this._gezeitTraeger;
        if (alt && alt.faktor === faktor && alt.k === G.gezeitStufe(t, mond, hafen, faktor)) return alt;
        const neu = G.gezeitStand(t, mond, hafen, faktor);
        const riss = G.gezeitTraegerHaelt(neu);
        if (riss) this._bruchMelden("GEZEIT (planet.wasser.gezeiten C70): " + riss + " · vorher k " + (alt ? alt.k : "–") + " → jetzt " + neu.k + " · Täter gelaende-core gezeitStufe"); // prettier-ignore
        return neu;
    }
    // DER FAKTOR DER BUCHT (C70, Garrett 1972: Fundy und der Golf von Maine schwingen mit 13,3 h gegen M2 12,42 h, der Hub steigt
    // bis 16 m): die Verstärkung A der nächsten Küste am ORT der Welt auf ihrem Planeten (`_planetBucht` → gelaende-core
    // `gezeitKuesten`), ein GEDÄCHTNIS je Samen und Ort — eine reine Funktion beider, im Planet-Faden gerechnet. Bis seine Antwort
    // steht, trägt die Welt das offene Meer (A = 1); die Antwort ist das Ereignis, der Takt der Gezeit (`_pegelTakt`, je Sekunde)
    // hebt danach genau die Chunks, deren Stufe wechselt. Der Faden, der keine Küste findet, meldet sich beim Namen.
    _gezeitFaktor() {
        // der Schlüssel trägt den ORT: eine Reise-Welt an einer Fundy-Bucht schwingt mit IHRER Küste, nie mit der der Heimat
        const samen = this._planetSamen();
        const ort = this._planetOrtDerWelt();
        const key = ort ? samen + "|" + ort.breite + "|" + ort.laenge : samen;
        const je = this._gezeitFaktorJe || (this._gezeitFaktorJe = new Map());
        if (je.has(key)) return je.get(key) ?? 1;
        je.set(key, null);
        this._planetBucht(samen, ort).then(
            (B) => je.set(key, B.faktor),
            (e) =>
                this._bruchMelden(
                    "GEZEIT (C70): der Faktor der Bucht fehlt, die Welt trägt das offene Meer — " + e.message
                )
        );
        return 1;
    }
    // DIE EINE UHR DER GEZEIT (planet.wasser.gezeiten #2): der Tag der Prozesse (`_weltTag`: die Kalender-Zeit samt dem Null-Punkt
    // `tagNull` — die Welt-Uhr, sie reist mit dem Stand, geht nie zurück, stetig über den Regler der Tag-Länge) trägt BEIDE
    // Gestirne der Flut: die Stunde der Sonne (`_gezeitStunde`, Stunden des Kalenders) und den Mond (`_gezeitMond`, die Elongation
    // des Monds der Kosmos-Funktion `kosmosZeit` derselben Saat, die den Himmel trägt — `_kosmosJetzt().K`). Springflut folgt so
    // dem Neu- und Vollmond des Himmels, Nippflut den Vierteln. Bis hier zählte die Gezeit eigene Stunden seit der Welt-Uhr 0
    // (ohne `tagNull`, ohne Mond): die Springflut lag auf jeder Geburt, 2,6 d vor dem ersten Neumond der Saat. Die Uhr des Spielers
    // (`_uhrSetzen`) bewegt kein Meer. Leser: `_gezeitStand` und die Linse (gate:worker-dichte --gezeit).
    _gezeitStunde() {
        return this._kalender().tagStunden * this._weltTag();
    }
    _gezeitMond() {
        return __weltLicht.kosmosZeit(this._kosmosJetzt().K, this._weltTag()).mond.dLaenge;
    }
    // DIE HAFENZEIT DER WELT (gelaende-core `gezeitHafen`): aus ihrer Geburt — der Stunde und dem Mond zur Welt-Uhr 0 (`_weltTag(0)`,
    // samt `tagNull`) —, so dass die Geburt im Mittel steht und die Ebbe läuft. Sie hängt nur am Kosmos und am Null-Tag: gemerkt,
    // bis einer von beiden wechselt.
    _gezeitHafen() {
        const [K, t0] = [this._kosmosJetzt().K, this._weltTag(0)];
        const m = this._gezeitHafenMerk;
        if (m && m.K === K && m.t0 === t0) return m.hafen;
        const mond0 = __weltLicht.kosmosZeit(K, t0).mond.dLaenge;
        const hafen = globalThis.__gelaendeCore.gezeitHafen(this._kalender().tagStunden * t0, mond0);
        this._gezeitHafenMerk = { K, t0, hafen };
        return hafen;
    }
    _gezeitGilt() {
        if (this._gezeitTraeger === undefined) this._gezeitTraeger = this._gezeitStand();
        return this._gezeitTraeger;
    }
    // DER HUB, DEN DAS MEER JETZT TRÄGT (planet.wasser.gezeiten #1): der Hub der Stufe des Trägers — EIN Wert für Bild und Körper.
    // Das gezeichnete Sheet legt sein Meer in die Ruhe-Höhe (`_computeWaterSheetData`, Gewicht `aMeer`); der Wasser-Stoff hebt es
    // um diesen Hub (Uniform `gezeit`, `_ensureHydroSurfaceMaterial`, geschrieben im `_pegelTakt`), der Körper ebenso
    // (`_wasserBildAt` → `_wasserNetzHoehe`). Das Sheet einer anderen Stufe steht damit am Schirm und im Körper auf der Stufe der Uhr.
    _gezeitHubBild() {
        return globalThis.__gelaendeCore.gezeitHubStufe(this._gezeitGilt().k);
    }
    // Die Marke der Gezeit am Chunk (cx, cz) unter dem Träger g: "" ohne Meer und ohne geflutetes Watt in seinem Fuß (die
    // Hydro-Zellen unter ihm samt Rand, je Chunk und Region gemerkt — `_gezeitOrt`), sonst die Stufe.
    _gezeitMarke(g, cx, cz) {
        if (!g) return "";
        const o = this._gezeitOrt(cx, cz);
        return o.meer || (o.watt > 0 && g.k >= o.watt) ? "g" + g.k : "";
    }
    _gezeitOrt(cx, cz) {
        const K = globalThis.__gelaendeCore;
        const L = this._gelaende();
        const { span } = this._voxelChunkConfig();
        const key = cx + "," + cz;
        const [x0, z0, x1, z1] = [cx * span, cz * span, (cx + 1) * span, (cz + 1) * span];
        const reg = [
            [x0, z0],
            [x1, z0],
            [x0, z1],
            [x1, z1],
        ].map(([x, z]) => K.hydroRegion(L, x, z));
        if (!this._gezeitOrte) this._gezeitOrte = new Map();
        const o = this._gezeitOrte.get(key);
        if (o && !o.reg.some((h, i) => h !== reg[i])) return o;
        let meer = false;
        let watt = 0;
        for (const h of new Set(reg)) {
            if (!h || !h.ready || !h.water) {
                meer = true; // jenseits der Regionen ist das Meer der Default-Körper (`atlasSpiegel`)
                continue;
            }
            const c = h.cell;
            const i0 = Math.max(0, Math.floor((x0 - h.originX) / c) - 1);
            const i1 = Math.min(h.dim - 1, Math.floor((x1 - h.originX) / c) + 1);
            const j0 = Math.max(0, Math.floor((z0 - h.originZ) / c) - 1);
            const j1 = Math.min(h.dim - 1, Math.floor((z1 - h.originZ) / c) + 1);
            if (i0 > i1 || j0 > j1) continue;
            for (let j = j0; j <= j1; j++)
                for (let i = i0; i <= i1; i++) {
                    const idx = i + j * h.dim;
                    if (h.water.waterKind[idx] === 1) meer = true;
                    const w = h.water.wattK ? h.water.wattK[idx] : 0;
                    if (w > 0 && (watt === 0 || w < watt)) watt = w;
                }
        }
        const neu = { reg, meer, watt };
        this._gezeitOrte.set(key, neu);
        return neu;
    }
    // DER ABSTAND ZUM MEER (patina7, same.physik.reaktion#3 — das Klima des Orts am Werk: der Stoff liest `kuesteM`, schmiede-core
    // `klimaStoff`, das Chlorid fällt vom Meer weg) an (x, z) in Metern: die Entfernung zur nächsten Zelle des Ozeans der Region
    // (gelaende-core `hydroRegion`, `waterKind` 1 — ein See trägt kein Salz). Das Feld ist das GEDÄCHTNIS einer Funktion der
    // Region: eine Abstands-Transformation (Fase, 8 Nachbarn, Gewicht Zelle und Zelle·√2: höchstens 8 % über dem wahren Abstand)
    // über ihr Wasser-Feld, gemerkt am Feld selbst (`waterKind`; eine neu gerechnete Region ist ein neues Feld, das alte fällt
    // mit ihr). Ohne Ozean in der Region Infinity: das Meer liegt weiter als ihre Kante (2 048 m) — jenseits von 2 km trägt die
    // Luft kein Meer-Chlorid über S0 (Chico, de la Fuente, Díaz, Simancas, Morcillo 2017, Materials 10(6) 601: die Stationen
    // unter 2 km vom Ufer tragen Cl > 3 mg/m²·d). null: die Region rechnet noch, oder die Stelle liegt jenseits jeder
    // gerechneten Region (dort ist das Meer der Default-Körper, sein Ufer unbekannt). Leser: `_ortKlimaAm` (der Wagen an seinem Platz).
    _meerAbstandAt(x, z) {
        const h = globalThis.__gelaendeCore.hydroRegion(this._gelaende(), x, z);
        if (!(h && h.ready && h.water && h.water.waterKind)) return null;
        const ci = Math.floor((x - h.originX) / h.cell);
        const cj = Math.floor((z - h.originZ) / h.cell);
        if (ci < 0 || cj < 0 || ci >= h.dim || cj >= h.dim) return null;
        const W = h.water.waterKind;
        const M = this._meerFelder || (this._meerFelder = new WeakMap());
        let F = M.get(W);
        if (!F) M.set(W, (F = AnazhRealm._meerFeld(W, h.dim, h.cell)));
        return F[ci + cj * h.dim];
    }
    static _meerFeld(W, n, d) {
        const dd = d * Math.SQRT2;
        const F = new Float32Array(n * n).fill(Infinity);
        for (let i = 0; i < n * n; i++) if (W[i] === 1) F[i] = 0;
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const k = i + j * n;
                let v = F[k];
                if (i > 0) v = Math.min(v, F[k - 1] + d);
                if (j > 0) {
                    v = Math.min(v, F[k - n] + d);
                    if (i > 0) v = Math.min(v, F[k - n - 1] + dd);
                    if (i < n - 1) v = Math.min(v, F[k - n + 1] + dd);
                }
                F[k] = v;
            }
        for (let j = n - 1; j >= 0; j--)
            for (let i = n - 1; i >= 0; i--) {
                const k = i + j * n;
                let v = F[k];
                if (i < n - 1) v = Math.min(v, F[k + 1] + d);
                if (j < n - 1) {
                    v = Math.min(v, F[k + n] + d);
                    if (i < n - 1) v = Math.min(v, F[k + n + 1] + dd);
                    if (i > 0) v = Math.min(v, F[k + n - 1] + dd);
                }
                F[k] = v;
            }
        return F;
    }
    _pegelMarkeVon(T, cx, cz) {
        if (!T) return "";
        // DIE MERKER TRAGEN DEN STAND DES ERDBAUS (w28-mp-boden): legt ein Ort seinen Erdbau, fallen Marke und Ort (die Region
        // seines Bodens baut neu)
        const erd = this._erdbauStand | 0;
        if (this._pegelMarkenErd !== erd) [this._pegelMarken, this._pegelAue, this._pegelMarkenErd] = [null, null, erd];
        if (!this._pegelMarken) this._pegelMarken = new WeakMap();
        let je = this._pegelMarken.get(T);
        if (!je) this._pegelMarken.set(T, (je = new Map()));
        const key = cx + "," + cz;
        if (je.has(key)) return je.get(key);
        const K = globalThis.__gelaendeCore;
        const L = this._gelaende();
        const { span } = this._voxelChunkConfig();
        const [x0, z0, x1, z1] = [cx * span, cz * span, (cx + 1) * span, (cz + 1) * span];
        const reg = [
            [x0, z0],
            [x1, z0],
            [x0, z1],
            [x1, z1],
        ].map(([x, z]) => K.hydroRegion(L, x, z));
        if (!this._pegelOrte) this._pegelOrte = new Map();
        let o = this._pegelOrte.get(key);
        if (!o || o.erd !== erd || o.reg.some((h, i) => h !== reg[i]))
            this._pegelOrte.set(key, (o = { reg, erd, klassen: K.pegelKlassen(L, x0, z0, x1, z1) }));
        // die Reihen der Tafel, zwischen denen der Hub am Band [unten, oben] liest (`pegelHub` mischt die zwei Nachbarn)
        const n = T.a.length;
        const reihen = (b) => [
            Math.max(0, Math.min(n - 1, Math.floor((b[0] - T.y0) / T.dy))),
            Math.max(0, Math.min(n - 1, Math.ceil((b[1] - T.y0) / T.dy))),
        ];
        const P = { pegel: T };
        let [h, aue] = [0, false];
        for (const j of o.klassen) {
            const [i0, i1] = reihen(o.klassen.band.get(j));
            for (let i = i0; i <= i1; i++) {
                const v = K.pegelHub(P, T.y0 + i * T.dy, j);
                if (v !== 0) h = (Math.imul(h ^ (i + 512 * j), 31) + Math.round(v * 100)) | 0;
                if (v > T.krone) aue = true;
            }
        }
        // der Brand im Einzugsgebiet (`pegelBrand`): ein Segment, dessen Knoten brennt, trägt seine eigene Reihe
        if (T.brand)
            for (const [j, kn] of o.klassen.knoten)
                if (T.brand.has(kn)) {
                    const [i0, i1] = reihen(o.klassen.band.get(j + "|" + kn));
                    for (let i = i0; i <= i1; i++) {
                        const v = K.pegelHub(P, T.y0 + i * T.dy, j, kn);
                        h = (Math.imul(h ^ (i + 512 * j + 7), 31) + Math.round(v * 100)) | 0;
                        if (v > T.krone) aue = true;
                    }
                }
        const marke = h ? (h >>> 0).toString(36) : "";
        je.set(key, marke);
        // die Flut erreicht den Chunk (ein Hub an seinem Wasser über der Krone): auch der trockene baut neu (`_pegelTakt`)
        if (aue) {
            if (!this._pegelAue) this._pegelAue = new WeakMap();
            if (!this._pegelAue.has(T)) this._pegelAue.set(T, new Set());
            this._pegelAue.get(T).add(key);
        }
        return marke;
    }

    // DER TAKT DES PEGELS (stoffe.K3-2, wetter.K3): ändert der neue Tag, der Lauf des Regens oder die Dürre den Hub, trägt die Welt
    // die neue Tafel — der Faden bekommt sie als Änderung (`_voxelZustandPost`), neu gebaut werden genau die gezeichneten Chunks mit
    // Wasser, deren Marke wechselt (ihr Lauf, ihr See, ihre Höhen), und die Netze im Vorrat mit Wasser und gewechselter Marke
    // fallen. Es kostet, was der Hub überstreicht (Gebot 7): kein Chunk ohne Wasser, kein Wasser eines anderen Laufs.
    // DIE GEZEIT GEHT DENSELBEN TAKT (planet.wasser.gezeiten): wechselt die Stufe des Meers, trägt die Welt den neuen Träger (der
    // Faden bekommt ihn als Änderung), neu gebaut werden die gezeichneten Chunks, deren Marke der Gezeit wechselt — Meer und
    // geflutetes Watt, mit oder ohne Wasser (das Watt bekommt es) —, und das Fern-Wasser baut neu (sein Stempel trägt den Träger).
    _pegelTakt() {
        this._linieAnstoss(this.state.worldMeta); // der Rufer der Art linie: einmal je Welt, auch nach dem heißen Tausch dieses Buchs
        const alt = this._pegelTafelGilt;
        if (alt === undefined) return;
        const neu = this._pegelTafel();
        const gAlt = this._gezeitTraeger;
        const gNeu = gAlt === undefined ? undefined : this._gezeitStand();
        if (neu === alt && gNeu === gAlt) return;
        this._pegelTafelGilt = neu;
        this._gezeitTraeger = gNeu;
        const delta = {};
        if (neu !== alt) delta.pegel = neu;
        if (gNeu !== gAlt) delta.gezeit = gNeu;
        this._voxelZustandPost({ type: "state-update", delta });
        const st = this.state;
        if (gNeu !== gAlt && st.hydroSurfaceUniforms && st.hydroSurfaceUniforms.gezeit)
            st.hydroSurfaceUniforms.gezeit.value = this._gezeitHubBild();
        const WATER = AnazhRealm.CELL_STATE.WATER;
        // trägt der Eintrag `e` (ein gezeichneter Chunk, ein Netz im Vorrat) Wasser, und wechselt die Marke seines Chunks? Die Marke
        // der Gezeit trifft jeden Chunk, dessen Stufe wechselt — auch den trockenen im Watt, den die Flut erreicht.
        const trifft = (e, key) => {
            if (!e) return false;
            const [cx, cz] = key.split(",").map(Number);
            if (gNeu !== gAlt && this._gezeitMarke(gAlt, cx, cz) !== this._gezeitMarke(gNeu, cx, cz)) return true;
            if (neu === alt) return false;
            const w = e.waterCells;
            if (!w || !w.length) return false;
            if (e._nass === undefined) e._nass = w.includes(WATER);
            const wechselt = this._pegelMarkeVon(alt, cx, cz) !== this._pegelMarkeVon(neu, cx, cz);
            // die Flut tritt auf die Aue (`auenFlut`): den trockenen Chunk baut sie neu, wo ein Hub an seinem Wasser über der Krone steht
            const flut = (T) => !!(T && T.flut && this._pegelAue && this._pegelAue.get(T)?.has(key));
            return wechselt && (e._nass || flut(alt) || flut(neu));
        };
        if (st.voxelChunks && st.voxelChunks.size) {
            if (!st.dirtyVoxelChunks) st.dirtyVoxelChunks = new Set();
            for (const [key, ch] of st.voxelChunks) if (trifft(ch, key)) st.dirtyVoxelChunks.add(key);
        }
        if (st.voxelMeshCache)
            for (const [key, m] of st.voxelMeshCache) if (trifft(m, key)) st.voxelMeshCache.delete(key);
    }

    // ═══ KOPPLUNG (1) — DIE EINE STRÖMUNGS-QUELLE ═══
    // Strömungs-Geschwindigkeit (m/s) aus dem kanonischen Fluss-Flow von `_hydroRiverAt` für jeden Leser: Körper
    // (`_stepCharacter` · Kreaturen in `updateCreatures` · Boot via `_afloat`) und Klang (der Fluss am Ohr). Betrag = die
    // Strömung des Gesetzes (WASSER_GESETZ.wellen.adv, dieselbe Zeile, die das Wasser-Bild und der Studio-Bach tragen
    // und an der die Fluss-Stimme geeicht ist) × centerness (die Bank-Rampe schiebt nie). Bis V18.531 schob der Körper
    // mit 3,2 m/s (Host-Literal), das Bild floss mit 1,5/0,5/0,9 m/s. Reine Funktion der Welt-Position (Lockstep
    // bit-treu); degenerierte Richtung (See) → null.
    _waterFlowAt(x, z) {
        const rv = this._hydroRiverAt(x, z);
        if (!rv) return null;
        const m = Math.hypot(rv.flowX, rv.flowZ);
        if (!(m > 1e-6) || !Number.isFinite(m)) return null;
        const center = Number.isFinite(rv.centerness) ? Math.max(0, Math.min(1, rv.centerness)) : 0;
        if (center <= 0) return null;
        const WG =
            AnazhRealm.Gesetz("terrain:WASSER_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:WASSER_GESETZ");
        const speed = WG.wellen.adv * center;
        return { x: (rv.flowX / m) * speed, z: (rv.flowZ / m) * speed };
    }

    // DER FELS-BEWEIS (Welle L, R2): liegt `_voxelSurfaceY(x, z)` sicher über `hoehe`? Der Scan läuft von oben über sein
    // Gitter und nimmt den ERSTEN Fels — ist ein Gitterpunkt über `hoehe` Fels, liegt die Oberfläche dort oder höher.
    // Dichte-Proben an genau diesen Gitterpunkten (dieselbe Subtraktions-Kette, derselbe Spalten-Kontext, dieselbe Dichte
    // `_fieldDensityAt` samt Edits) statt des Scans: (1) der höchste Punkt unter der Makro-Höhe (surf —
    // dort ist Fels, wo keine Höhle ist), sonst der tiefste über `hoehe`; (2) ist der tiefste über `hoehe` Luft und der
    // darunter Fels, liegt die Oberfläche auf der Kante dazwischen (die Interpolation des Scans, bitgleich) — oder höher,
    // falls darüber noch Fels hängt. false = unbewiesen, der Scan entscheidet. Die Wasser-Suche (`_findNearestWaterPoint`)
    // fragte je Probe den vollen Scan: trocken 351/1330/8037 Spalten für 40/80/200 m. `gate:v1-pfad` (R2) misst das Urteil
    // gegen den vollen Scan.
    _felsUeber(x, z, hoehe) {
        if (!Number.isFinite(hoehe)) return false;
        const ctx = this._terrainColumnContextIn(x, z, this._felsScratch || (this._felsScratch = {}));
        if (!Number.isFinite(ctx.surf)) return false;
        const cfg = this._voxelChunkConfig();
        const floorY = this._voxelKachelOy(Math.floor(x / cfg.span), Math.floor(z / cfg.span), cfg); // A169: das Band der Kachel
        const top = floorY + cfg.dimY * cfg.step - 8;
        const bottom = floorY + 12;
        const skipAbove = Math.max(ctx.surf + 12 + 4 * cfg.step, this._voxelEditsFillTop() + 2);
        const band = ctx.surf;
        let unterBand = null,
            tiefster = null;
        for (let y = top; y >= bottom && y > hoehe; y -= 1.2) {
            tiefster = y;
            if (unterBand === null && y <= band) unterBand = y;
        }
        if (tiefster === null) return false;
        // (1) ein Gitterpunkt über `hoehe` ist Fels (über `skipAbove` sieht der Scan nur Luft)
        if (unterBand !== null && unterBand <= skipAbove && this._fieldDensityAt(x, unterBand, z, ctx) > 0) return true;
        if (unterBand === tiefster) return false; // dieselbe Probe — Luft, der Scan entscheidet
        if (tiefster > skipAbove) return false;
        const dOben = this._fieldDensityAt(x, tiefster, z, ctx);
        if (dOben > 0) return true;
        // (2) die Kante unter dem tiefsten Punkt über `hoehe`
        const unten = tiefster - 1.2;
        if (unten < bottom) return false;
        const dUnten = this._fieldDensityAt(x, unten, z, ctx);
        if (!(dUnten > 0)) return false;
        const t = dUnten - dOben > 1e-9 ? dUnten / (dUnten - dOben) : 0;
        return unten + 1.2 * Math.min(1, Math.max(0, t)) > hoehe;
    }

    // Boden-Cache je Kreatur: der Boden unter dem Körper (`_koerperBodenUnter`) nur neu scannen, wenn sie sich > 0.5 m
    // bewegt hat UND Frame-Budget frei ist — sonst Cache; eine frische Kreatur scannt einmal ohne Budget (ein
    // Makro-Schätzwert hob sie in der Höhle aufs Dach, und von dort fand der Scan nur noch das Dach). Der Scan-Aufwand pro
    // Frame ist unabhängig von der Kreatur-Zahl. EINE Quelle für Settle + `_creatureWaterContextAt` (kein Doppel-Scan); der
    // liefert { inWater, depthBelow, submerged, distToShore (Cap 12 m), shoreDir (XZ-Einheit Richtung Ufer | null) }.
    // DIE FELS-WAND DES TIERS (Leben-Schau 2, CI 38009273564): ein Schritt (kein Versetzen — weiter als 2 m vom letzten
    // Boden trägt die Säule, Ruf und Portal) liest den Boden als Schritt vom letzten Grund (`_koerperSchritt`): ging der
    // Leib in die Wand, steht er wieder, wo er zuletzt Boden las, sein Lauf hält, und die Ebene durch diesen Ort quer zum
    // Schritt hält ihn (`_wandHalt`, im Hüllen-Kontakt jedes Tier-Schritts). Jeder neue Boden blickt eine Cache-Weite
    // (0,5 m) längs der Gier voraus — liegt dort Wand, hält die Ebene den Leib davor, bevor er hinein geht (EINE
    // Dichte-Probe je Neu-Scan, die Wand-Regel nur, wo sie Fels trifft). Vorher trug der Fels-Fall die Oberkante der
    // Säule: der Wolf stand auf dem Dach der Höhle.
    // DIE KLETTERWAND (Prüfung 2 K02a): Wand ist auch, wo die Stirn des Leibs höher über seinem Heck steht, als er nicken
    // kann (`_kreaturKletterwand`) — der Schritt endet dort, wo die Stirn sie erreicht (`_kreaturGangBis`), und der Blick
    // voraus (`_kreaturBlickVoraus`) setzt die Ebene an denselben Ort: nach jedem neuen Grund, und wo der Grund ohne Blick
    // gesetzt wurde (Ruf, Stoß), die Gier sich dreht oder der Leib anläuft, auch am gecachten Ort. Die Regel gilt dem GANG
    // (der Leib läuft, `_steuer.v` > 0) UNTER FELS (`_kreaturUnterFels`) — ein Stoß, eine Hülle, die ihn schiebt, tragen ihn
    // wie zuvor (der Stoß hat seine 45°-Wand, `_kreaturStossSchritt`), eine Klippe unter freiem Himmel bleibt, wie sie war.
    // Vorher hielt nur ein Dach, und der Blick
    // fehlte nach dem Stoß: der laufende Wolf stieg die gekrümmte Höhlenwand 1 m hinauf und sprang beim nächsten Grund 0,5 m
    // zurück, unter CPU-Last hob ihn der Nick-Deckel 1,00 m über seinen Grund.
    _creatureGroundY(creature) {
        const cx = creature.position.x;
        const cz = creature.position.z;
        const ud = creature.userData;
        let schritt = false;
        if (ud.cachedGroundY !== undefined) {
            const dx = cx - ud.cachedGroundX;
            const dz = cz - ud.cachedGroundZ;
            const d2 = dx * dx + dz * dz;
            if (d2 < 0.25) {
                // < 0.5 m bewegt → Cache; läuft der Leib und fehlt sein Blick als Gang, oder drehte sich die Gier → er blickt
                // vom Ort des Grunds
                if (
                    this._creatureGroundBudget > 0 &&
                    Number.isFinite(ud.cachedGroundY) &&
                    ud._steuer &&
                    ud._steuer.v > 0 &&
                    (!ud._wandBlickGang || !(Math.abs((creature.rotation.y || 0) - ud._wandBlickGier) <= 0.25))
                ) {
                    this._creatureGroundBudget--;
                    this._kreaturBlickVoraus(creature, ud.cachedGroundX, ud.cachedGroundZ, ud.cachedGroundY);
                }
                return ud.cachedGroundY;
            }
            schritt = d2 < 4 && Number.isFinite(ud.cachedGroundY);
        }
        if (this._creatureGroundBudget > 0 || ud.cachedGroundY === undefined) {
            if (this._creatureGroundBudget > 0) this._creatureGroundBudget--;
            let gY = schritt
                ? this._koerperSchritt(
                      ud.cachedGroundX,
                      ud.cachedGroundZ,
                      ud.cachedGroundY,
                      cx,
                      cz,
                      this._kreaturLeib(creature, 0, this._kreaturSchrittLeib || (this._kreaturSchrittLeib = {})).hoehe
                  )
                : this._koerperBodenUnter(cx, creature.position.y - (ud._hopH || 0), cz);
            const hl = this._kreaturHalbLaenge(creature);
            if (schritt) {
                const x0 = ud.cachedGroundX;
                const z0 = ud.cachedGroundZ;
                const g0 = ud.cachedGroundY;
                const n = Math.hypot(cx - x0, cz - z0);
                const nx = (cx - x0) / n;
                const nz = (cz - z0) / n;
                const gang = !!(ud._steuer && ud._steuer.v > 0);
                const w =
                    gY === null
                        ? { t: 0, g: g0 }
                        : gang && this._kreaturUnterFels(x0, g0, z0)
                          ? this._kreaturGangBis(x0, z0, g0, cx, cz, gY, nx, nz, hl)
                          : { t: 1, g: gY };
                if (w.t < 1) {
                    // die Wand: der Leib steht, wo seine Stirn sie erreicht (oder wo er zuletzt Boden las), sein Lauf hält
                    const hx = x0 + (cx - x0) * w.t;
                    const hz = z0 + (cz - z0) * w.t;
                    ud._wandHalt = { x: hx, z: hz, nx, nz };
                    ud._wandBlickGier = creature.rotation.y || 0;
                    ud._wandBlickGang = gang;
                    creature.position.x = hx;
                    creature.position.z = hz;
                    if (ud._steuer) ud._steuer.v = 0;
                    ud.cachedGroundY = w.g;
                    ud.cachedGroundX = hx;
                    ud.cachedGroundZ = hz;
                    return w.g;
                }
            }
            ud.cachedGroundY = gY;
            ud.cachedGroundX = cx;
            ud.cachedGroundZ = cz;
            this._kreaturBlickVoraus(creature, cx, cz, gY);
            return gY;
        }
        // Budget erschöpft: der leicht veraltete Cache (imperzeptibel, < 1 Frame) — eine frische Kreatur scannte oben. Der
        // Makro-Schätzwert dahinter war unerreichbar und las die Oberkante der Säule (das Dach); er fiel (Leben-Schau 2).
        return ud.cachedGroundY;
    }

    // DER BLICK VORAUS des Tier-Schritts (`_creatureGroundY`): vom Grund g bei (x, z) eine Cache-Weite (0,5 m) längs der
    // Gier — liegt dort ein Dach über dem Weg (`_koerperSchritt` null) oder erreicht die Stirn eine Kletterwand
    // (`_kreaturGangBis`), hält die Ebene `_wandHalt` den Leib dort, wo es beginnt. Erst die Filter: Fels eine Stufe über dem
    // Grund dort, oder (im Gang unter Fels) die Kletterwand am nächsten Stand — erst dann der Schritt-Boden dort. Gier und
    // Gang des Blicks stehen in `_wandBlickGier` und `_wandBlickGang` (ein Ruf, ein Stoß löscht sie).
    _kreaturBlickVoraus(creature, x, z, g) {
        const ud = creature.userData;
        const gier = creature.rotation.y || 0;
        const gang = !!(ud._steuer && ud._steuer.v > 0);
        ud._wandBlickGier = gier;
        ud._wandBlickGang = gang;
        ud._wandHalt = null;
        if (!Number.isFinite(g)) return;
        const hl = this._kreaturHalbLaenge(creature);
        const vx = Math.sin(gier);
        const vz = Math.cos(gier);
        const ax = x + vx * 0.5;
        const az = z + vz * 0.5;
        const kletter = gang && this._kreaturUnterFels(x, g, z);
        if (
            !this._fieldSolid(ax, g + AnazhRealm.PLAYER_STEP_UP, az) &&
            !(kletter && this._kreaturKletterwand(ax, az, g, vx, vz, hl))
        )
            return;
        const gA = this._koerperSchritt(x, z, g, ax, az);
        const t = gA === null ? 0 : kletter ? this._kreaturGangBis(x, z, g, ax, az, gA, vx, vz, hl).t : 1;
        if (t < 1) ud._wandHalt = { x: x + vx * 0.5 * t, z: z + vz * 0.5 * t, nx: vx, nz: vz };
    }

    _creatureWaterContextAt(creature, surfaceY) {
        const x = creature.position.x;
        const z = creature.position.z;
        const cy = creature.position.y;
        // V17.113 — `surfaceY` kommt jetzt aus `_creatureGroundY` (gecacht) statt
        // einem eigenen `_voxelSurfaceY`-Scan → kein Doppel-Scan pro Kreatur. Das Wasser ist die EINE Wahrheit am Körper
        // (`_koerperWasser` über diesem Grund — dieselbe, die Lage und Schwimmen des Tiers trägt); bis zur Gegenprüfung las
        // die Ufer-Scheu das 3×3-gedehnte `_waterLevelAt`.
        const surfY = surfaceY === null || !Number.isFinite(surfaceY) ? cy : surfaceY;
        const waterY = this._koerperWasser(x, z, surfY);
        const depthBelow = waterY - surfY;
        const inWater = depthBelow > 0;
        const submerged = cy < waterY - 0.1;
        if (!inWater) {
            return { inWater: false, depthBelow, submerged, distToShore: 0, shoreDir: null };
        }
        // Nächste Land-Cell in 4 Himmelsrichtungen, 3-m-Schritte bis 12 m (≤16 Proben). Kürzeste Richtung
        // gewinnt, Gleichstand bevorzugt die zuerst geprüfte — harmlos, jede führt aus dem Wasser.
        const STEP = 3;
        const MAX = 12;
        let bestDist = Infinity;
        let bestDx = 0;
        let bestDz = 0;
        // dx/dz-Paare inline statt Array-Iteration (eine Allokation gespart).
        for (let d = 0; d < 4; d++) {
            const dx = d === 0 ? 1 : d === 1 ? -1 : 0;
            const dz = d === 2 ? 1 : d === 3 ? -1 : 0;
            for (let step = STEP; step <= MAX; step += STEP) {
                const lx = x + dx * step;
                const lz = z + dz * step;
                const lb = this._voxelSurfaceY(lx, lz);
                if (lb !== null && Number.isFinite(lb) && !this._nassAt(lx, lz, 0.1, lb)) {
                    if (step < bestDist) {
                        bestDist = step;
                        bestDx = dx;
                        bestDz = dz;
                    }
                    break;
                }
            }
        }
        if (!Number.isFinite(bestDist)) {
            return { inWater: true, depthBelow, submerged, distToShore: Infinity, shoreDir: null };
        }
        const shoreDir = new THREE.Vector3(bestDx, 0, bestDz);
        // bestDx/bestDz ist immer entweder ±1 oder 0 (Kardinal-Richtung) —
        // Länge ist genau 1, normalize() wäre tautologisch, hier explizit
        // für Code-Klarheit: Caller darf nicht über Magnitude überraschen.
        return { inWater: true, depthBelow, submerged, distToShore: bestDist, shoreDir };
    }

    // Nächstes Fluss-Segment an (x,z), wenn der Punkt im Kanal liegt (dist ≤ halbe Breite + Tiefe / bankNeigung, die
    // Krone der Bank — jenseits der Krone trägt der Fluss kein Wasser). Liefert Flow-Richtung (normiert), Bett-Tiefe
    // `depth` und centerness des nächsten Segments, dazu die Wasser-Oberfläche `surfaceY`: der Spiegel der Segmente
    // (`_hydroRiverSpiegel`, linear zwischen ihren Enden — stromab nie steigend, quer waagrecht), gemittelt mit einem
    // Gewicht, das zur Krone stetig auf 0 fällt — ein breiter Fluss überdeckt in der Biegung mehrere Segmente, das
    // nächste allein gäbe dort eine Stufe. O(1) über den Kanal (`kanal`); das Gesetz des Kerns (gelaende-core `flussAm`).
    _hydroRiverAt(x, z) {
        return globalThis.__gelaendeCore.flussAm(this._gelaende(), x, z);
    }

    // DIE ART DES WASSERS an (x, z) (w13-bach-klar, unter-wasser) — der EINE Leser der Welt: das Gewässer der Hydrosphäre
    // (gelaende-core `gewaesserAm`: der Lauf nach seiner Breite, sonst die Zelle — Meer, See). Leser: das Medium der Kamera
    // (`_wasserMedium`), die Linsen. Bis w13-bach-klar entschied der Leser selbst („im Kanal → fluss"): Sicht am Bach 1,1 m; bis
    // unter-wasser war jedes stehende Wasser „see" — der Körper des Sees zeichnete das Meer.
    _wasserArtAt(x, z) {
        return globalThis.__gelaendeCore.gewaesserAm(this._gelaende(), x, z).art;
    }

    // DAS MEDIUM DES WASSERS (unter-wasser) — der EINE Leser der Optik für den Blick unter und über dem Spiegel: das Gesetz der
    // Gewässer (gelaende-core `gewaesserOptik`) über der Stoff-Zeile des Wassers (schmiede `STOFF_GESETZ.medium`, Süß- und
    // Meerwasser) an den Kanälen des Bilds → { art, abfluss, a, b, bb, c, kd, ss } je Kanal. `x, z` liest das Gewässer an der
    // Stelle (Art und Abfluss des Laufs: der Regen trübt den Bach), `art` allein den Typ bei mittlerem Abfluss (der Wasser-Stoff
    // über dem Spiegel: seine Ecken kennen den Lauf nicht). Je Typ und Abfluss EIN Objekt (das Spektrum der Luft rechnet nur je
    // Wechsel neu, `_dayNightApplyLuft`). Bis unter-wasser trug die Welt zwei Hand-Tafeln: unter dem Spiegel
    // `WASSER_GESETZ.koerper` je Art (das Meer im Körper des Sees), darüber die Look-Zahl `wK` (für jedes Wasser dieselbe).
    // DAS PLANKTON (karte2.leben.wasser.netz#2): stehendes Wasser trägt das Chlorophyll des EINEN Plankton-Gesetzes (gelaende-core
    // `planktonTyp`) an der Breite der Welt (der Anker der Sonne, `_sonnenAnker`; vor ihm die Bühne wie die Sonne), der Phase des
    // Jahrs (`seasonPhase`) und der Säule an (x, z) (Spiegel über dem Bett; `art` allein: die Säule des Typs) — der See blüht im
    // Sommer, das Meer im Frühjahr; Bach und Fluss tragen keins. Je Klasse des Chlorophylls (2 %) EIN Objekt. Bis plankton-gesetz
    // war die Trübe des Sees über vier Jahreszeiten dieselbe (1,061 1/m am Null-Renderer, 0,47 an der GTX 1060).
    _wasserMedium(x, z, art) {
        const K = globalThis.__gelaendeCore;
        // ohne `art` der Grund der Stelle (der Leser ist die Kamera unter Wasser): das Gewässer über DIESEM Grund (`gewaesserAm`
        // `boden`); trägt der Kern dort keinen Körper, der Körper der Welt aber Wasser (`_koerperWasser`), steht es still — „see"
        const grund = art ? null : this._voxelSurfaceY(x, z);
        let g = art ? { art, abfluss: 1 } : K.gewaesserAm(this._gelaende(), x, z, grund);
        if (!g.art && this._koerperWasser(x, z, grund) > grund) g = { art: "see", abfluss: 1 };
        if (!g.art) return null;
        let chl = null;
        if (K.planktonTraeger(g.art)) {
            const A = this._sonnenAnker;
            const breite = A ? A.breite : __weltLicht.BUEHNE_BAHN.breite;
            const neigung = A ? A.koerper.neigungRad : 0;
            const p = typeof this.state.seasonPhase === "number" ? this.state.seasonPhase : 0.375;
            let saeule = 0;
            if (!art) {
                const bett = this._voxelSurfaceY(x, z);
                saeule = this._koerperWasser(x, z, bett) - bett;
            }
            const roh = K.planktonTyp(
                g.art,
                breite,
                neigung,
                p,
                saeule > 0.05 ? saeule : 0,
                Math.abs(this.state.gravity)
            );
            chl = Math.exp(Math.round(Math.log(Math.max(roh, 1e-3)) / 0.02) * 0.02);
        }
        const memo = this._wasserMediumMemo || (this._wasserMediumMemo = new Map());
        const key = g.art + ":" + g.abfluss + ":" + (chl === null ? "-" : chl.toFixed(4));
        let m = memo.get(key);
        if (!m) {
            const SG = globalThis.__schmiedeCore.STOFF_GESETZ;
            const o = K.gewaesserOptik(
                g.art,
                (salz) => SG.medium("wasser", salz),
                SG.KANAL.map((l) => l * 1e9),
                g.abfluss,
                AnazhRealm.LUFT.kontrast,
                chl
            );
            if (memo.size > 64) memo.clear();
            memo.set(key, (m = Object.freeze(Object.assign({ art: g.art, abfluss: g.abfluss, chl }, o))));
        }
        return m;
    }

    // DER SPIEGEL QUER (Gegenprüfung 07.10., Runde 3): der Spiegel des nächsten Fluss-Segments an (x, z), auch jenseits der
    // Krone — der Fluss-Spiegel liegt quer waagrecht (`_hydroRiverSpiegel`). Nur das Wasser-Sheet liest ihn, für Rand-Vertices
    // jenseits der Krone (dort taucht das Sheet unter den Boden; das Mittel oder ein Extrem der Nachbar-Dächer setzte das Ende
    // eines steilen Laufs zu tief oder zu hoch). −Infinity ohne Segment im Bucket (gelaende-core `spiegelQuer`).
    _hydroSpiegelQuer(x, z) {
        return globalThis.__gelaendeCore.spiegelQuer(this._gelaende(), x, z);
    }

    // === Die Hydrosphäre wird sichtbar ===
    // Läuft NACH dem Setzen von `state.hydrosphere` (Carve aktiv): jeder gestreamte Chunk baut neu (Zellen und Iso-Wasser
    // aus dem Faden). EIN Material (`_ensureHydroSurfaceMaterial`) für alles Iso-Wasser, gespeist von `_applyDayNightToScene`.
    _buildHydrosphereMeshes() {
        if (!this.state.scene || typeof THREE === "undefined") return;
        const hydro = this.state.hydrosphere;
        if (!hydro || !hydro.ready) return;
        this._disposeHydrosphereMeshes(); // idempotenter Rebuild
        const meshes = [];
        // Keine Wasserfall-Plane: steile Läufe trägt das Wildwasser (aSlope-Schaum) + die Steilkanten-Form im
        // Zell-Sheet (das Wasserfall-Material ohne Leser fiel mit der Welle L).
        this.state.hydrosphereMeshes = meshes;
        // V9.75 — schon gestreamte Voxel-Chunks (der Welt-Regen: sie tragen Stoff und Zellen der alten Welt) baut der Faden
        // neu — ihr Stoff und ihre Zellen entstehen dort, nie im Haupt-Faden (Lehre 14, Karte hydro-faden: bis dahin baute
        // dieser Pass je Chunk die 71k-Zell-Dichte synchron neu); der Neubau-Takt baut sie nah zuerst ein, ihre Sheets folgen.
        if (this.state.voxelChunks && this.state.voxelChunks.size) {
            if (!this.state.dirtyVoxelChunks) this.state.dirtyVoxelChunks = new Set();
            for (const key of this.state.voxelChunks.keys()) this.state.dirtyVoxelChunks.add(key);
            this._weltRegt(true);
        }
        this.log(
            `V9.75: Hydrosphäre gerendert — Iso-Wasser (${hydro.waterfalls.length} Fall-Läufe im CA-Wildwasser)`,
            "INFO"
        );
    }

    // Räumt alle gerenderten Hydrosphären-Meshes (Geometrie disposen, aus der
    // Scene nehmen). Die Materialien sind welt-global geteilt — NICHT disposen
    // (V9.43-a-Lehre: ein geteiltes Material disposen bricht jedes andere
    // Wasser-Mesh). Idempotent.
    _disposeHydrosphereMeshes() {
        if (!Array.isArray(this.state.hydrosphereMeshes)) {
            this.state.hydrosphereMeshes = [];
            return;
        }
        for (const m of this.state.hydrosphereMeshes) {
            if (this.state.scene) this.state.scene.remove(m);
            // V10.0-j.f — Defer (WebGPU Submit-Race-frei).
            if (m.geometry) this._queueDispose(m.geometry);
        }
        this.state.hydrosphereMeshes = [];
    }

    // DIE EINE WASSER-WAHRHEIT AM KÖRPER (Welle L, Q6): der Spiegel an (x, z), den das Auge sieht — das GEZEICHNETE Wasser
    // (`_koerperWasserSpiegel` über `_wasserBildAt`: die Dreiecke des Sheets, die der Renderer bekommt, mit dem Live-Dach des
    // Automaten und dem flachen Ufer der Deck-Zelle) über dem Grund des Körpers. Spieler, Kreatur, Mitspieler, Schritt-Klang,
    // Klang-Nässe, Tier-Scheu, Trink-Ziel und die Pflanzen am Boden (Nah-Streu, Nah-Wiese) lesen nur sie. Bis V18.531 trug der
    // Spieler das Dach der obersten Wasser-ZELLE (1,8-m-Raster: in Ruhe 0,47 m über dem See), das Tier den rohen Spiegel, der
    // Mitspieler den Meeresspiegel; bis zur Gegenprüfung (Runde 4) las der Körper den Spiegel des Gesetzes an seinem Punkt,
    // die Welt zeichnete ihn auf dem 1,8-m-Gitter — am Bach der Mess-Wiese 64 m Breite Wasser, in dem der Körper trocken stand
    // (Runde 3 umgekehrt: 177 m, die die Welt nicht zeichnete). Rückgabe: Spiegel (m) oder −Infinity (kein Wasser).
    // DIE DECKE (D11, Gegenprüfung 07.10.): eine geflutete Zelle des Körpers trägt das gezeichnete Wasser, solange keine
    // FEST-Zelle dazwischen liegt; sonst trägt es ihn nur unter offenem Himmel (`_koerperWasserSpiegel`) — unter Fels steht er
    // trocken. Bis 8f09227d las der Körper den Spiegel ohne Decke: in trockenen Höhlen unter und neben dem See der Mess-Wiese
    // 3511 von 3511 Proben „nass".
    // DIE GESTALT (D10): mit `gestalt` (`{ linie }` — die Wasserlinie über der Unterkante des Körpers; Infinity = sie trägt
    // nie) schreibt die Wahrheit die LAGE hinein: `gestalt.lage = { tiefe, schwimmt, unterkante }` — der Körper schwimmt,
    // sobald die Säule über seinem Grund die Linie übersteigt (seine Unterkante liegt dann auf Spiegel − Linie), sonst steht er
    // auf dem Grund (er watet; dichter als Wasser sinkt er). Leser: das Gefährt (`_fahrBoden`, `_rittSchritt`).
    // DIE OBERGRENZE (Gelände K4): `grundY` −Infinity fragt den höchsten Spiegel über jedem Grund an (x, z) — der billige
    // Beweis der Spalten-Probe (`_nassAt`) liest ihn hier, nie an der Wahrheit vorbei.
    _koerperWasser(x, z, grundY, gestalt) {
        const spiegel = this._koerperWasserSpiegel(x, z, grundY);
        if (gestalt) {
            const tiefe = Number.isFinite(grundY) && spiegel > grundY ? spiegel - grundY : 0;
            const schwimmt = tiefe > gestalt.linie;
            const L = gestalt.lage || (gestalt.lage = {});
            L.tiefe = tiefe;
            L.schwimmt = schwimmt;
            L.unterkante = schwimmt ? spiegel - gestalt.linie : grundY;
        }
        return spiegel;
    }

    // DAS EIS (stoffe.K3): die feste Phase der EINEN Wasser-Wahrheit — der Spiegel am Körper (`_koerperWasser` über jedem
    // Grund) trägt als Fläche, wo das Gesetz tragendes Eis rechnet: die Dicke der Säule unter ihm (`_eisDickeAt`, `eisDicke`
    // des Kerns ≥ `EIS.traegt`; die Linien `_eisLinien` sind nur die billigen Filter und die Deckung des Bilds, `_eisDeckung`; der Gefrierpunkt und die Trägheit aus den
    // Zeilen wasser und eis der Stoff-Tafel, stoffe.K1, `_wasserStoff`). Rückgabe: der Grund unter `y0` binnen
    // `maxDist` (wie `_fieldSurfaceBelow`; ohne `y0` von oben), sonst null. Kein zweites Wasser: dieselbe Fläche, die das Auge
    // sieht und durch die der Körper taucht, solange sie offen ist.
    // DIE BILLIGEN FILTER ZUERST (Lehre 25): unter der tiefsten tragenden Linie der Welt (`traegtAb`, die flachste Säule)
    // trägt kein Wasser — im Sommer und an jedem Ort unter ihr zahlt der Leser einen Vergleich; dann die Obergrenze der
    // Wahrheit (`_koerperWasser`), und nur, wo die Linie von der Säule abhängt, der Grund: der, den der Leser schon las
    // (`grund`: die Karte des Stands, der Fels unter dem Körper, die Oberkante der Säule), sonst `_voxelSurfaceY`. Leser:
    // der Grund jedes Körpers (`_koerperGrund`, `_koerperBodenUnter`), der Stand der Sicht (`_standSicht`), der Schritt-Klang.
    _eisAt(x, z, y0, maxDist, grund) {
        const E = this._eisLinien();
        const mitRef = Number.isFinite(y0);
        if (!(E.traegtAb < Infinity) || (mitRef && !(y0 >= E.traegtAb))) return null;
        const spiegel = this._koerperWasser(x, z, -Infinity);
        if (!(spiegel >= E.traegtAb) || (mitRef && !(spiegel <= y0 && y0 - spiegel <= maxDist))) return null;
        // OHNE SÄULE KEIN EIS (same.physik.feuer#1): wo der Grund des Gesetzes über dem Spiegel liegt (das gezeichnete
        // Ufer-Blatt reicht über den Rand des Wassers), friert keine Säule — der Körper steht auf dem Grund, nie 0,34 m über
        // einem Spiegel, den er nie berührt.
        const g = Number.isFinite(grund) ? grund : this._voxelSurfaceY(x, z);
        if (!(g < spiegel)) return null;
        // DAS TRAG-URTEIL IST DIE DICKE DES GESETZES (spiegel-eis, planet.wasser.eis#2): über der Linie der tiefsten Säule trägt
        // jedes Wasser; dazwischen urteilt die Dicke der EINEN Säule unter dem Körper (`_eisDickeAt`), nie die Linie zwischen
        // zwei Knoten. Bis hier las der Körper die Linie in log-Tiefe interpoliert: am See 1816/−6168 (3,43 m) trug das Eis
        // zwei Tage nach dem Gesetz (die Linie 1,74 m über der wahren am Tag 275, an 1,5 m Säule 2,03 m).
        // die Linien tragen das Süßwasser: am Meer-Anteil (unter wl + brack) urteilt immer die Dicke (B18, `meerEis`)
        const K = globalThis.__gelaendeCore;
        return (spiegel >= E.voll[3] && spiegel >= E.wl + K.EIS.brack[1]) ||
            this._eisDickeAt(spiegel, spiegel - g) >= globalThis.__gelaendeCore.EIS.traegt
            ? spiegel
            : null;
    }

    // DIE DICKE DES EISES über der Säule `tiefe` am Spiegel `y` (m): das Gesetz des Kerns (`eisDicke`) zur Stunde der Linien
    // (`_eisLinien().saison`), auf dem Feld dieser Naht und dem Stoff der Welt — die EINE Dicke, die das Trag-Urteil (`_eisAt`)
    // und die Linse lesen. Leser: `_eisAt`, gate:wasser-leben (N2 EIS), die Station planet.wasser.eis#2.
    _eisDickeAt(y, tiefe) {
        const K = globalThis.__gelaendeCore;
        const E = this._eisLinien();
        return K.eisDicke(
            this._gelaende(),
            y,
            E.saison,
            tiefe,
            (tr) => this._temperaturFeld(y, tr),
            this._wasserStoff()
        );
    }

    // Die Linie (`_eisLinien`: je Knoten der Säule eine Höhe) an der Säule `tiefe` — logarithmisch zwischen den Knoten
    // (`EIS.saeule`, ein Teich und ein tiefer See liegen Faktoren auseinander), geklemmt an die Enden.
    _eisLinieBei(linie, tiefe) {
        const S = globalThis.__gelaendeCore.EIS.saeule;
        const t = Math.max(0, Math.min(3, (3 * Math.log(Math.max(tiefe, S[0]) / S[0])) / Math.log(S[1] / S[0])));
        const i = Math.min(2, Math.floor(t));
        return linie[i] + (linie[i + 1] - linie[i]) * (t - i);
    }

    // DIE DECKUNG DES EISES (EIN Baustein für den Wasser-Stoff und den Fern-Ring): 0 offenes Wasser … 1 tragendes Eis an der
    // Welt-Höhe `y` über der Säule `tiefe` — zwischen den Linien des Gesetzes (`U.eisNull`: das Eis beginnt, `U.eisVoll`: es
    // trägt; je Knoten der Säule, interpoliert wie `_eisLinieBei`) wächst es stetig: das dünne Eis klar, das tragende deckend.
    // DAS MEER (B18): am Meer-Anteil (`wasserKoerper`: 1 − glatt(brack) über dem Spiegel `U.eisMeer.x`) deckt die EINE Dicke
    // des Meereises (`U.eisMeer.y`, planet-core `meereisDicke`) zwischen 1 mm und der Trag-Dicke — die Mischung des Kerns.
    _eisDeckung(TSL, U, y, tiefe) {
        const { float, vec4, clamp, abs, max, log, dot, smoothstep, mix } = TSL;
        if (!U.eisMeer)
            throw new Error("wasser-hydro _eisDeckung: U.eisMeer fehlt (B18, der Schreiber `_eisLinien` → applyToTSL)");
        const EIS = globalThis.__gelaendeCore.EIS;
        const S = EIS.saeule;
        const t = clamp(log(max(tiefe, float(S[0])).div(S[0])).mul(3 / Math.log(S[1] / S[0])), 0.0, 3.0);
        const w = max(float(1.0).sub(abs(vec4(t).sub(vec4(0.0, 1.0, 2.0, 3.0)))), vec4(0.0));
        const y0 = dot(U.eisNull, w);
        const a = clamp(y.sub(y0).div(max(dot(U.eisVoll, w).sub(y0), float(1e-3))), 0.0, 1.0);
        const see = a.mul(a).mul(float(3.0).sub(a.mul(2.0)));
        const meer = float(1.0).sub(smoothstep(float(EIS.brack[0]), float(EIS.brack[1]), y.sub(U.eisMeer.x)));
        return mix(see, smoothstep(float(1e-3), float(EIS.traegt), U.eisMeer.y), meer);
    }

    // DER SCHNEE AUF DEM EIS (leben.wasser.bild#1): der Anteil 0…1 der Decke an der Welt-Höhe `y` — das Band der Schneegrenze
    // am Versatz, den die Welt trägt (`U.eisSchnee`: Beginn und volle Decke in Welt-Höhe, Schreiber `_eisSchneeBand`), mit
    // derselben Glättung wie der Boden (Kern `schnee`); die Zungen des Bands (Rauschen ohne Mittel) trägt die flache Fläche im
    // Mittel. Bis hier trug jedes Eis den Neuschnee: am Ufer im Frühling (die Grenze 33,6 m über dem Meer, das Ufer 25 m, der
    // Boden grün) lag ein weißer Spiegel heller als der Himmel (Luma 199,7 gegen 119,4, gpu-probe fa543eef).
    _eisSchneeDeckung(TSL, U, y) {
        const { float, clamp, max } = TSL;
        if (!U.eisSchnee)
            throw new Error(
                "Eis: ohne das Band des Schnees (`eisSchnee`, `_eisSchneeBand`) trägt das Eis keinen Schnee"
            );
        const a = clamp(y.sub(U.eisSchnee.x).div(max(U.eisSchnee.y.sub(U.eisSchnee.x), float(1e-3))), 0.0, 1.0);
        return a.mul(a).mul(float(3.0).sub(a.mul(2.0)));
    }

    // Der Spiegel am Körper (die Wahrheit ohne Gestalt) — nur `_koerperWasser` ruft ihn. Wo ein Chunk geladen ist, ist es das
    // GEZEICHNETE Wasser (`_wasserBildAt`: das Sheet, auch der Küsten-Aquifer, das Live-Dach des Automaten, das flache Ufer)
    // unter der DECKE (D11), gelesen an der Zelle des Körpers (die erste nicht-feste über seinem Grund): ist sie geflutet,
    // trägt sie das Wasser bis zum Spiegel, solange keine FEST-Zelle dazwischen liegt; sonst trägt es den Körper nur unter
    // offenem Himmel — liegt die oberste Fläche des Gesetzes (`_voxelSurfaceY`) mehr als eine Zelle über seinem Grund, steht
    // er unter Fels (eine Höhle unter oder neben dem Wasser): trocken, auch wo der Rand eines Sheets unter das Gelände in die
    // Höhle taucht (am See der Mess-Wiese lag die Anker-Kante in einer 16 m hohen Höhle 15 m über ihrem Boden). Ein Bau-Stempel
    // (Stamm, Pfeiler) ist kein Fels: das Gesetz kennt ihn nicht, das Sheet läuft durch ihn wie das Wasser um ihn.
    // Ohne Chunk (die Ferne, die niemand sieht) der Spiegel des Gesetzes über seinem Grund — unter jedem Grund (−Infinity)
    // samt Rand und voller Fluss-Breite.
    _koerperWasserSpiegel(x, z, grundY) {
        const endlich = Number.isFinite(grundY);
        const bild = this._wasserBildAt(x, z);
        if (bild === undefined)
            return this._atlasWaterLevelAt(x, z, endlich ? grundY : grundY === -Infinity ? -1e9 : -Infinity);
        if (bild === null) return -Infinity;
        if (!endlich || !(bild > grundY)) return bild;
        const { dim, dimY, step, span } = this._voxelChunkConfig(0);
        const cx = Math.floor(x / span);
        const cz = Math.floor(z / span);
        const entry = this.state.voxelChunks.get(`${cx},${cz}`);
        const cells = entry ? entry.waterCells : null;
        if (!cells) return bild;
        const oy = this._voxelKachelOy(cx, cz);
        const dq = dim * dim;
        const b = Math.floor((x - cx * span) / step) + Math.floor((z - cz * span) / step) * dim;
        const ZS = AnazhRealm.CELL_STATE;
        let jK = Math.max(0, Math.min(dimY - 1, Math.floor((grundY - oy) / step)));
        for (let n = 0; n < 2 && jK + 1 < dimY && cells[b + jK * dq] === ZS.SOLID; n++) jK++;
        if (cells[b + jK * dq] === ZS.WATER) {
            for (let j = jK + 1; j < dimY && oy + j * step < bild; j++)
                if (cells[b + j * dq] === ZS.SOLID) return -Infinity;
            return bild;
        }
        const oben = this._voxelSurfaceY(x, z);
        return oben !== null && grundY < oben - step ? -Infinity : bild;
    }

    // DER BLICK DES WASSERS (K16, EIN Baustein für den Wasser-Stoff und den Fern-Ring): was die Fläche mit der Normale `n`
    // dem Auge `viewDir` zurückwirft, über dem Grund mit dem Durchlass `T` — der Körper im Licht des Orts (R∞ × E/π), soweit
    // er den Grund deckt (1 − T) und nicht gespiegelt wird (1 − F); der Himmel × F; der Glanz. Liefert { eigen, fres }.
    // DAS EIS (stoffe.K3): die Deckung `o.eis` (`_eisDeckung`) legt über das Wasser die gefrorene Fläche — deckend, ihr Körper
    // das blanke Eis der Boden-Palette (`eis`), wo das Gesetz des Schnees eine Decke hält (`o.eisSchnee`, `_eisSchneeDeckung`)
    // ihr Schnee (`schnee`), im Licht des Orts, der Himmel nach dem Fresnel der Zeile eis (n 1,309; Wasser 1,333); wo sie
    // deckt, trägt dieselbe Fläche den Körper (`_eisAt`).
    // DIE SONNE, DIE DAS WASSER SIEHT (w28-wasser-sicht): `o.sonne` ist die Sonnen-Sicht am Ort (`_sonnenSicht`: Horizont des
    // Gelände-Gesetzes × Wurf der Wolke) — derselbe Knoten, mit dem der Leser sein Licht `o.irr` holt (`_weltLicht().at(n, null,
    // sonne)`); der Glanz der Sonne steht nur, wo sie das Wasser trifft. Ohne sie bricht der Baustein laut (Wasser-Stoff und
    // Fern-Ring geben sie). Bis hier glänzte die Sonne hinter dem Grat und unter der Wolke.
    _wasserBlick(TSL, WG, o) {
        if (!o.sonne)
            throw new Error(
                "Wasser-Blick: ohne Sonnen-Sicht (`o.sonne`, `_sonnenSicht`) glänzt die Sonne auch im Schatten"
            );
        if (!o.eisSchnee)
            throw new Error("Wasser-Blick: ohne den Schnee auf dem Eis (`o.eisSchnee`) trüge jedes Eis den Neuschnee");
        const { float, vec3, vec4, normalize, reflect, max, dot, pow, clamp, texture, step, mix } = TSL;
        const HG =
            AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:HIMMEL_GESETZ");
        // DER FRESNEL AUS DER STOFF-ZEILE (w28-stoff-gesetz): F0 = ((n − 1)/(n + 1))² je Kanal des Bilds aus n(λ) der Zeile
        // wasser bzw. eis (`_wasserOptik`: Brechzahl und Abbe-Zahl, Cauchy) — Blau spiegelt stärker als Rot (Wasser
        // 0,0203 · 0,0205 · 0,0209), die Dispersion, aus der der Regenbogen folgt —, zum Streifwinkel nach Schlick
        // F0 + (1 − F0)·(1 − n·v)⁵. EIN Fresnel für Spiegel UND Durchlass. Bis w28 ein eingetragenes f0 0,02 für jede Farbe
        // (das Terrain-Gesetz `fresnel`), das Eis spiegelte mit dem Fresnel des Wassers.
        const ndvW = clamp(dot(o.n, o.viewDir), 0.0, 1.0);
        const WO = this._wasserOptikLeser(TSL);
        const f0 = mix(WO.f0, WO.f0Eis, o.eis);
        const fresK = f0.add(
            vec3(1.0)
                .sub(f0)
                .mul(pow(float(1.0).sub(ndvW), float(5.0)))
        );
        const fres = fresK.y; // die Deckung liest EINEN Kanal (Grün, die Mitte des Bilds)
        // DER SPIEGEL DER WELT (D10, A1): was der gespiegelte Strahl trifft — Ufer, Hang, Krone, Haus, Wolke, sonst der Himmel
        // (`_spiegelPass`, 1/teil Auflösung: zuerst das gezeichnete Bild, jenseits des Schirms das Spiegel-Feld des Gesetzes,
        // dahinter die Himmels-Sicht der Kuppel) — der Welt-Punkt `o.ort` reprojiziert in die Ansicht, aus der der Pass rechnete,
        // die Kräusel-Normale versetzt den Abgriff. Der Pass deckt jedes Wasser-Pixel ganz (vorab multipliziert, Deckung `w`).
        const S = this._spiegelLeser();
        const clip = S.vp.mul(vec4(o.ort, 1.0));
        const sw = max(clip.w, float(1e-4));
        const suv = AnazhRealm._schirmUV(clip.x.div(sw), clip.y.div(sw)).add(o.n.xz.mul(0.03));
        const sp = texture(S.rt.texture, suv).level(float(0));
        const drin = step(0.0, suv.x)
            .mul(step(suv.x, 1.0))
            .mul(step(0.0, suv.y))
            .mul(step(suv.y, 1.0))
            .mul(step(0.0, clip.w));
        const deckt = drin.mul(S.an);
        const w = clamp(sp.a, 0.0, 1.0).mul(deckt);
        // DER HIMMEL, WO DER PASS NICHT DECKT (jenseits des Felds, das ferne Wasser, der Fern-Ring, vor dem ersten Lauf, am
        // Ufer-Saum): die Atmosphäre der Himmels-Sicht (`himmelFarbe`, die Tafel der Kuppel) in Richtung des gespiegelten Strahls,
        // nie unter den Horizont, an dem die Wolken enden (`hor[0]`, Kräusel-Normalen). Jenseits des Felds (368 m) liegt der
        // Strahl aus Augenhöhe unter `hor[0]`: dort IST die Himmels-Sicht die Atmosphäre allein, die Wolke ist null
        // (`_himmelSicht`). Die Wolke rechnet der Pass in 1/teil, nie das Wasser je Pixel (A1-n1, `werkbank zerlegen` gehend,
        // Radeon: Wasser mit Pass 2,95 ms mit zwei fbm im Wasser-Stoff, auch ungenommen, gegen 1,48–2,32 ohne, die Basis vor
        // A1 2,67–2,91). Bis A1 die Umgebung von 128 × 64
        // (`_himmelUmgebungTex`, die Quelle der IBL): ein Verlauf ohne Wolke über dem ganzen See (A0). Bis V18.530 spiegelte das
        // Wasser die Zenit-Tönung × die SONNEN-Stärke (uLight 7,4): 3–5× über dem Himmel, weiß wie Eis (Blick-Tour 07).
        const _R = reflect(o.viewDir.negate(), o.n);
        const _Rh = normalize(vec3(_R.x, max(_R.y, float(HG.hor[0])), _R.z));
        const himmel = sp.rgb.mul(deckt).add(this._atmoLutBau().himmelFarbe(_Rh).mul(float(1).sub(w)));
        // W10 — der Sonnen-Glitzer der Vorlage: reflect-basiert, Exponent/Gewinn aus dem Gesetz, die Sonne selbst
        // (Rayleigh-Farbe sunCol × ihre Stärke light).
        const spec = pow(max(dot(reflect(normalize(o.sunDir).negate(), o.n), o.viewDir), 0.0), float(WG.spec[0]));
        const glanz = o.sunCol.mul(spec).mul(WG.spec[1]).mul(o.light).mul(o.sonne);
        const eigen = o.koerper
            .mul(o.irr)
            .mul(float(1.0).sub(o.T))
            .mul(vec3(1.0).sub(fresK))
            .add(himmel.mul(fresK))
            .add(glanz);
        const eis = o.eis;
        const BF = AnazhRealm.BODEN_FARBE;
        const eisKoerper = mix(vec3(...BF.eis), vec3(...BF.schnee), o.eisSchnee);
        return {
            eigen: mix(eigen, mix(eisKoerper.mul(o.irr), himmel, fresK), eis),
            fres: mix(fres, float(1.0), eis),
        };
    }

    // DIE OPTIK DES WASSERS AUS SEINER STOFF-ZEILE (w28-stoff-gesetz): je Kanal des Bilds (R · G · B, schmiede
    // `STOFF_GESETZ.KANAL`) die Brechzahl n(λ) der Zeile wasser und der Glanz F0 der Zeilen wasser und eis.
    _wasserOptik() {
        const SG = globalThis.__schmiedeCore.STOFF_GESETZ;
        const w = this._stoff("wasser", "das Wasser spiegelt nicht");
        const e = this._stoff("eis", "das Eis spiegelt nicht");
        if (!w || !e || !(w.n > 1) || !(e.n > 1))
            AnazhRealm._kernPflichtBruch("STOFF-ZEILE wasser/eis: die Brechzahl n");
        const n = SG.kanaele(w);
        return { n, f0: n.map(SG.fresnel0), f0Eis: SG.kanaele(e).map(SG.fresnel0) };
    }
    // … als Uniforms des Bilds (EIN Satz für den Wasser-Stoff und den Fern-Ring); eine geänderte Zeile wirkt sofort
    // (`_wasserOptikWirkt`, gerufen vom Schreiber der Spalten n und abbe).
    // (B16 werkzeug1) DAS GEDÄCHTNIS TRÄGT SEINE FUNKTION (Satz 8): ein heißer Tausch des Buchs tauscht `_wasserOptik`, der neu
    // gebaute Stoff las die Uniforms der alten — Probe f0 1 im Buch, der Shader 0,021 (Zug 60). Der Schlüssel ist die Funktion;
    // dieselben Uniforms (der Fern-Ring hält sie) tragen dann den Wert der neuen Funktion.
    _wasserOptikLeser(TSL) {
        const U = this._wasserOptikU;
        if (U && U.von === this._wasserOptik) return U;
        if (U) return (this._wasserOptikWirkt(), U);
        const O = this._wasserOptik();
        this._wasserOptikHaelt(O);
        return (this._wasserOptikU = {
            von: this._wasserOptik,
            f0: TSL.uniform(new THREE.Vector3(...O.f0)),
            f0Eis: TSL.uniform(new THREE.Vector3(...O.f0Eis)),
        });
    }
    _wasserOptikWirkt() {
        this._fernWasserR = null;
        const U = this._wasserOptikU;
        if (!U) return;
        const O = this._wasserOptik();
        this._wasserOptikHaelt(O);
        U.f0.value.set(...O.f0);
        U.f0Eis.value.set(...O.f0Eis);
        U.von = this._wasserOptik;
    }
    // DER NERV DER OPTIK (Ratsche, O(1) auf den Werten, die der Schreiber ohnehin rechnet): F0 je Kanal ist das Gesetz seiner
    // Brechzahl, F0 = ((n − 1)/(n + 1))² — Mobley 2021 (Ocean Optics Web Book, Fresnel): R(0) = 0,021 bei n 1,34; reißt es,
    // spiegelte der See einen Glanz, den kein Wasser trägt (die Probe „Wasser = Himmel“, F0 1 bei n 1,33, feuert ihn)
    _wasserOptikHaelt(O) {
        const k = O.n.findIndex((n, i) => !(Math.abs(O.f0[i] - ((n - 1) / (n + 1)) ** 2) <= 1e-4));
        if (k >= 0)
            this._bruchMelden(
                `WASSER-OPTIK: F0 des Kanals ${k} steht bei ${O.f0[k]} — das Gesetz der Brechzahl n ${O.n[k]} trägt ${(((O.n[k] - 1) / (O.n[k] + 1)) ** 2).toFixed(4)} (Mobley 2021: 0,021 bei n 1,34), Täter das Buch stamm/wasser-hydro.js _wasserOptik`
            );
    }

    // DER BODEN UNTER EINEM WERK (Leben-Schau 2, 09.10.): der Boden des Körpers (`_koerperBodenUnter`) ab der Höhe des
    // Werks — der Ebene seiner Räder im Fahr-Zustand, sonst seiner Basis (y − 0,5). Bis dahin las jeder Fahr- und Ritt-Leser
    // die Oberkante der Säule: unter einem Überhang oder in einer Höhle lag der Boden über dem Werk (der Wagen fiel im
    // Spaltgrund durch die Welt, ein in der Höhle gesetzter Wagen sprang aufs Dach). Je Werk EINE Funktion.
    _werkBoden(entry) {
        if (entry._werkBodenFn) return entry._werkBodenFn;
        entry._werkBodenFn = (x, z) => {
            const fz = entry._fahr;
            const ref =
                fz && Number.isFinite(fz.y)
                    ? fz.y
                    : entry.position && Number.isFinite(entry.position.y)
                      ? entry.position.y - 0.5
                      : NaN;
            return this._koerperBodenUnter(x, ref, z);
        };
        return entry._werkBodenFn;
    }

    // Steht an (x, z) Wasser? Der Boden liegt mehr als `marge` (m, Vorgabe −5 cm) unter der EINEN Wasser-Wahrheit am Körper
    // (`_koerperWasser` über diesem Boden: See, Fluss bis zur Krone, Rand, Aquifer, Decke); eine Höhle, ein Loch (Surface
    // null) trägt kein Wasser. DAS EINE URTEIL „ist hier Wasser" (Gelände K4) für jeden Leser, der kein Maß braucht: die
    // Nässe des Klangs (Hör-Ring, Wasser-Hauch, Schritt), das Medium der Kamera und des Mitspielers, das Trink-Ziel und die
    // Ufer-Suche der Tiere, das LAND jedes Werks (`_landAt`) und die Natur — die Nah-Wiese und die Nah-Streu reichen ihren
    // gezeichneten Boden (`boden`, `_bodenSichtAt`), sonst gilt die Spalte des Gesetzes (`_voxelSurfaceY`).
    // DER BILLIGE BEWEIS ZUERST (Lehre 25): die Obergrenze der Wahrheit (`_koerperWasser` unter jedem Grund) — ist dort kein
    // Wasser, ist die Spalte trocken ohne Scan; ist ein Gitterpunkt über ihr + Marge Fels (`_felsUeber`), liegt der Boden
    // darüber. Bis K4 las die Probe die Obergrenze selbst (`_wasserBildAt`, `_atlasWaterLevelAt`): ein See, den die
    // Wahrheit an 50 Zufalls-Punkten trug, blieb für Klang, Trink-Ziel, Natur-Wand und Land an 50 von 50 trocken (K12 M).
    // Ein gezeichneter Boden fragt die RINNE (A157): Gras, Streu und Moos stehen nie im benetzten Bett, das die Linie zeichnet.
    _nassAt(x, z, marge = -0.05, boden) {
        if (boden === undefined) {
            const oben = this._koerperWasser(x, z, -Infinity);
            if (!(oben > -Infinity) || this._felsUeber(x, z, oben + marge)) return false;
            boden = this._voxelSurfaceY(x, z);
        } else boden = this._rinneUnter(x, z, boden);
        return boden !== null && Number.isFinite(boden) && boden < this._koerperWasser(x, z, boden) + marge;
    }

    // DIE RINNE UNTER DEM GEZEICHNETEN BODEN (A157, 16.12.): das Netz des Bodens (Masche ≈ 2 m) verliert ein Bett schmaler als zwei
    // Maschen — der Schnitt quer zum Bach an −904 −628 (b 1,08 m, D 0,17 m) fand ihn in der ungünstigen Lage 0,000 m tief. Wo die
    // Hydrosphäre ein Bett fräst (gelaende-core `flussKanal` P, dieselbe Fräse wie der Boden), gilt die tiefere der beiden Höhen —
    // für die Linie (`entwurfLinieLage`) und für jeden Leser von `_nassAt` mit gezeichnetem Boden; null bleibt null
    // NUR DER GRUND SINKT IN DIE RINNE (A217, 16.12.): eine Höhe über der Krone des Damms (L) ist kein gezeichneter Boden, sie
    // ist Luft — das Auge, ein Fahrzeug. Bis hier sank auch das Auge 3 m über dem Fluss auf die Sohle: `kameraUnterWasser`
    // (bild-himmel) urteilte „unter Wasser", Trübung ohne Höhe, das graue Bild (:4496, Reise −4 140: spiegelY 17,32 = Auge)
    _rinneUnter(x, z, boden) {
        if (boden === null || boden === undefined) return boden;
        const R = this._hydrosphereCarveAt(x, z);
        return R && R.P < boden && !(boden > Math.max(R.P, R.L) + 0.1) ? R.P : boden;
    }

    // DER ANLEGER (Karte 2 planet.kopplung.siedlungslage#1, fahrzeug-gattung): am Ufer eines Orts der Steg (fachwerk `stegfeld`,
    // Felder auf festen Jochen) und an seinem Kopf das Boot (vehicle-core `boot`, sein Rumpf aus dem Wasser vor dem Steg). Beide
    // lesen DIESELBE Welle: die Streichlänge des Wassers vor dem Ufer (`_anlegerStreich`) gibt Hs (vehicle-core `bootWelle`) —
    // sie formt den Rumpf (ruhiger See: der Kahn; offene See: das Spitzboot) und hebt die Bahn des Stegs über den Spiegel. Der Steg
    // reicht vom Ufer, bis das Wasser das Boot trägt (die Flachwasserzone, wo das Schilf steht); das Boot schwimmt am Spiegel, den
    // der Fuß liest (`_koerperWasser`), je Takt gelesen (`_anlegerTakt`), mit dem Tiefgang seines Gesetzes (`bootRumpf` Tleer).

    // DIE STREICHLÄNGE vor dem Ufer (m): je Strahl im Fächer ±`faecherRad` um die Richtung `u` hinaus, bis das Gelände des Gesetzes
    // (`_terrainMacroSurfaceY`) trocken liegt (das EINE Urteil „ist hier Wasser", `_nassAt` über diesem Boden — nie der Bezug der
    // Ufer-Bänder: der trägt den Meeresspiegel überall und den See 3×3 geweitet, die Welle liefe über trockenes Land) oder
    // `streichM` endet — gemittelt nach cos θ (die effektive Streichlänge der Küsteningenieure, SPM 1977: der Wind trägt die
    // Welle nur in seiner Richtung). Das Wasser ist das der Bemessung (`_anlegerBemessung`), nie das gezeichnete der Stunde;
    // liegt ein Strahl auf einer Kachel, die noch nicht da ist, ist sie bestellt und die Länge offen (undefined). Leser: `_anlegerOrt`.
    _anlegerStreich(x0, z0, ux, uz) {
        const A = AnazhRealm.ANLEGER;
        const K = globalThis.__gelaendeCore;
        const Lb = this._anlegerBemessung();
        let summe = 0,
            gewicht = 0,
            fehlt = 0;
        for (let k = -A.strahlen; k <= A.strahlen; k++) {
            const th = (k / A.strahlen) * A.faecherRad,
                [c, s] = [Math.cos(th), Math.sin(th)],
                [rx, rz] = [ux * c - uz * s, uz * c + ux * s];
            let d = A.streichSchrittM;
            for (; d < A.streichM; d += A.streichSchrittM) {
                const [x, z] = [x0 + rx * d, z0 + rz * d];
                if (this._ensureHydroTilesAround(x, z, 0)) {
                    fehlt++;
                    break;
                }
                const g = this._terrainMacroSurfaceY(x, z, false);
                if (!(Number.isFinite(g) && g < K.atlasSpiegel(Lb, x, z, g) - 0.05)) break;
            }
            summe += d * c;
            gewicht += c;
        }
        return fehlt ? undefined : summe / gewicht;
    }

    // DER BEMESSUNGS-WASSERSTAND DES ANLEGERS (mensch.fahrzeug.medium#3, planet.kopplung.siedlungslage#1): der Ort eines Anlegers
    // ist eine FUNKTION der Welt (Same + Wasser-Gesetz), nie des Wassers, das gerade gezeichnet ist — die Lage der Welt mit der
    // Gezeit am tiefsten Niedrigwasser (`GEZEIT_TIEF`, die Springebbe) und dem Pegel der Seen und Flüsse in Ruhe (ohne die Tafel
    // des Wetters: Hub 0 = der mittlere Abfluss). Das ist das Seekarten-Null der Hydrographen: LAT, der niedrigste Wasserstand,
    // den die Gezeit unter MITTLEREN meteorologischen Bedingungen erreicht (über den Knoten-Zyklus des Monds von 18,6 Jahren
    // gerechnet) — die Tiefe am Liegeplatz gilt ab ihm. Bis hier las der Anleger das gezeichnete Wasser (`_koerperWasser`): an
    // derselben Welt wechselten 6 von 70 Orten der Sitzung ihren Anleger zwischen dem Wasser der Stunde und der Ruhe (Lusi
    // einmal 348 m West, eine Minute später 312 m Ost). Leser: `_anlegerSaeule`, `_anlegerStreich`.
    _anlegerBemessung() {
        const L = this._gelaende();
        const c = this._anlegerBemessungL;
        if (c && c.basis === L) return c.lage;
        const tief = globalThis.__gelaendeCore.GEZEIT_TIEF;
        // (die Sicht KOPIERT die Leser der Lage, `speicher-laden` — sie erbt nie von ihr: ein lebendes Objekt als Prototyp geht in
        // V8 den langsamen Weg, diag-altlasten „eine Sicht kopiert, sie erbt nie“)
        const lage = Object.defineProperties(
            {},
            {
                ...Object.getOwnPropertyDescriptors(L),
                pegel: { value: null },
                gezeit: {
                    get() {
                        return L.gezeit ? tief : L.gezeit;
                    },
                },
            }
        );
        this._anlegerBemessungL = { basis: L, lage };
        return lage;
    }

    // DIE SÄULE DER BEMESSUNG an (x, z): { s: Spiegel, g: Grund } (`_voxelSurfaceY`), wo das Wasser der Bemessung über dem Grund
    // steht, sonst null — zuerst die Obergrenze über jedem Grund (der Rand und die volle Breite des Flusses, wie
    // `_koerperWasserSpiegel` ohne Chunk), dann der Spiegel über diesem Grund.
    _anlegerSaeule(x, z) {
        const K = globalThis.__gelaendeCore;
        const Lb = this._anlegerBemessung();
        if (!(K.atlasSpiegel(Lb, x, z, -1e9) > -Infinity)) return null;
        const g = this._voxelSurfaceY(x, z);
        if (g === null || !Number.isFinite(g)) return null;
        const s = K.atlasSpiegel(Lb, x, z, g);
        return s > g ? { s, g } : null;
    }

    // DER ORT DES ANLEGERS am Ufer bei (x0, z0): je Richtung (`ANLEGER.richtungen`) vom Ort hinaus das Ufer (ein nasser Punkt
    // binnen `sucheM`), von dort hinaus der Steg, bis die Säule das Boot mit `luftM` unter dem Kiel trägt (höchstens `stegMaxM`),
    // längs neben seinem Kopf das Boot (die Säule an seiner Mitte trägt es) — die nächste Richtung gewinnt. Trägt das Wasser
    // hinter diesem Ufer das Boot nicht (ein Sumpf, ein Tümpel), geht die Suche über sein fernes Ufer weiter hinaus zum nächsten
    // Wasser: der Anleger steht am TRAGENDEN Wasser oder gar nicht (bis hier gab die erste Pfütze die Richtung auf — Lusi, 7–11 cm
    // Sumpf, blieb ohne Anleger, das Wasser von 0,5–0,6 m 325 m westlich lag hinter der Suche). Das Wasser ist das der
    // Bemessung (`_anlegerSaeule`): derselbe Ort aus jeder Spieler-Lage, zu jeder Stunde, bei jedem Wetter. Rückgabe
    // { a, b, y, phi, hs, F, boot: { x, z, phi, grund, T, ov } }, null (kein tragendes Wasser binnen `sucheM`) oder undefined
    // (eine Hydro-Kachel der Suche fehlt — bestellt, der Anleger ist offen, nichts gemerkt).
    _anlegerOrt(x0, z0) {
        const A = AnazhRealm.ANLEGER;
        if (this._ensureHydroTilesAround(x0, z0, A.sucheM + A.stegMaxM)) return undefined;
        const saeule = (x, z) => this._anlegerSaeule(x, z);
        let best = null;
        for (let k = 0; k < A.richtungen; k++) {
            const [ux, uz] = [Math.cos((2 * Math.PI * k) / A.richtungen), Math.sin((2 * Math.PI * k) / A.richtungen)];
            for (let d = 0; ;) {
                while (d <= A.sucheM && !saeule(x0 + ux * d, z0 + uz * d)) d += A.schrittM;
                if (d > A.sucheM || (best && d >= best.d)) break;
                const b = this._anlegerAmUfer(x0, z0, ux, uz, d, saeule);
                if (b === undefined) return undefined;
                if (b) {
                    best = b;
                    break;
                }
                // dieses Wasser trägt das Boot nicht: über sein fernes Ufer hinaus zum nächsten
                while (d <= A.sucheM && saeule(x0 + ux * d, z0 + uz * d)) d += A.schrittM;
            }
        }
        return best;
    }

    // DER ANLEGER AM UFER in Richtung u, d Meter vom Ort (der erste nasse Punkt): der Steg ab `landM` auf dem Ufer hinaus, bis die
    // Säule das Boot trägt, das Boot längs an seinem Kopf. Rückgabe wie `_anlegerOrt`: null (kein tragender Platz am Steg),
    // undefined (die Streichlänge wartet auf eine Kachel).
    _anlegerAmUfer(x0, z0, ux, uz, d, saeule) {
        const A = AnazhRealm.ANLEGER;
        const VC = globalThis.__vehicleCore;
        const SG = AnazhRealm.Gesetz("fachwerk:STEG_GESETZ");
        const [ax, az] = [x0 + ux * (d - A.landM), z0 + uz * (d - A.landM)];
        const F = this._anlegerStreich(ax, az, ux, uz);
        if (F === undefined) return undefined;
        const hs = VC.bootWelle(F);
        const ov0 = { welle: hs, last: A.last };
        const R = VC.bootRumpf(ov0);
        const ov = F >= A.segelL * R.L ? Object.assign({ segel: 1 }, ov0) : ov0; // das Segel auf weitem Wasser
        const traegt = (x, z) => {
            const q = saeule(x, z);
            return q && q.s - q.g >= R.Tleer + R.kiel + A.luftM ? q : null;
        };
        let L = SG.feldM;
        while (L < A.stegMaxM && !traegt(ax + ux * L, az + uz * L)) L += SG.feldM;
        const n = Math.round(L / SG.feldM);
        const kopf = n * SG.feldM;
        // das Boot liegt längs am Kopf des Stegs, sein Bug zum Wasser, quer um die halbe Bahn, den halben Rumpf und den Fender
        const quer = SG.lichtM / 2 + 0.1 + R.B / 2 + A.fenderM;
        const laengs = kopf - R.L / 2 - A.fenderM;
        let boot = null;
        for (const sg of [1, -1]) {
            const [bx, bz] = [ax + ux * laengs - uz * quer * sg, az + uz * laengs + ux * quer * sg];
            const q = traegt(bx, bz);
            if (q) {
                boot = { x: bx, z: bz, phi: Math.atan2(-uz, ux), grund: q.g, T: R.Tleer, ov };
                break;
            }
        }
        if (!boot) return null;
        const q = saeule(ax + ux * kopf, az + uz * kopf) || saeule(ax + ux * d, az + uz * d);
        if (!q) return null;
        // die Bahn steht über dem Spiegel um die Welle vor ihr, mindestens um den kleinsten Freibord des Boots (dieselbe Hs)
        const y = q.s + Math.max(VC.BOOT_GESETZ.fMin, hs);
        return {
            d,
            a: { x: ax, z: az, y },
            b: { x: ax + ux * (kopf - 1e-3), z: az + uz * (kopf - 1e-3), y },
            y,
            phi: Math.atan2(-uz, ux),
            hs,
            F,
            felder: n,
            boot,
        };
    }

    // DIE LAGE DES BOOTS (`position.y`, Basis + ½ wie `spawnArchitecture`): der Spiegel am Körper an seiner Mitte − sein Tiefgang;
    // fällt das Wasser unter ihn, liegt er auf dem Grund. EINE Funktion des Spiegels, je Takt gelesen (`_anlegerTakt`) und von
    // der Linse.
    _anlegerLage(b) {
        return Math.max(this._koerperWasser(b.x, b.z, -Infinity) - b.T, b.grund) + 0.5;
    }

    // DER ANLEGER LIEGT: am Ufer bei (x, z) die Felder des Stegs (`brueckenFelder` am Feld des Stegs) und das Boot als Werke der
    // Welt aus dem Gesetz (je Schlüssel einmal je Sitzung, wie die Brücke); das Boot trägt seine Welle als Stempel (`studioOv`).
    // Leser: das Erlebnis eines Orts (`_dorfErlebnis`), die Linse. Rückgabe { a, felder, boot } oder null.
    // DIE WERKE DES ORTS SIND KEINE HÄUSER (Floß am Anleger, Gleiter am Hang): der Ort nennt sie in SEINER Werk-Liste
    // (`_ortWerke`, je Schlüssel der Ort), gelegt werden sie im Takt des Anlegers (`_ortWerkeTakt`, Sim-Schritt) — nie im Bau
    // der Häuser (bis hier legte die Materialisierung der Dorf-Zelle Floß und Gleiter zwischen ihre Häuser, gate:settlement C3)
    _anlegerLegen(x, z, schluessel) {
        const OW = this._ortWerke || (this._ortWerke = new Map());
        if (!OW.has(schluessel)) OW.set(schluessel, { x, z, offen: true });
        const A = AnazhRealm.ANLEGER;
        const M = this._anleger || (this._anleger = new Map());
        if (M.has(schluessel)) return M.get(schluessel);
        const bp = this.state.blueprints || {};
        if (!bp[A.steg] || !bp[A.boot])
            return this._wartetAufBauplan([A.steg, A.boot], () => this._anlegerLegen(x, z, schluessel));
        const a = this._anlegerOrt(x, z);
        if (a === undefined) {
            // eine Kachel der Suche fehlt (bestellt): der Anleger wartet, bis die Kacheln der Welt sich ändern (`_anlegerTakt`)
            const W = this._anlegerWarten || (this._anlegerWarten = new Map());
            W.set(schluessel, { x, z, kacheln: this.state.hydroTiles ? this.state.hydroTiles.size : 0 });
            return null;
        }
        M.set(schluessel, null);
        if (!a) return null;
        const same = this._rollGenome(schluessel, "anleger");
        const SG = AnazhRealm.Gesetz("fachwerk:STEG_GESETZ");
        const felder = AnazhRealm.Gesetz("fachwerk:brueckenFelder")(a.a, a.b, SG.feldM)
            .map((f, i) =>
                this.spawnArchitecture(
                    A.steg,
                    { x: f.x, y: f.y + 0.5, z: f.z },
                    {
                        seed: Math.floor(same.axis("steg:" + i) * 4294967296) >>> 0,
                        rotationY: f.phi,
                        silent: true,
                        precise: true,
                        ausGesetz: true,
                    }
                )
            )
            .filter(Boolean);
        const boot = this.spawnArchitecture(
            A.boot,
            { x: a.boot.x, y: this._anlegerLage(a.boot), z: a.boot.z },
            {
                seed: Math.floor(same.axis("boot") * 4294967296) >>> 0,
                rotationY: a.boot.phi,
                silent: true,
                precise: true,
                ausGesetz: true,
                studioOv: a.boot.ov,
            }
        );
        const e = { a, felder, boot };
        M.set(schluessel, e);
        // die Sprosse des Wasserfahrzeugs (mensch.fahrzeug.medium#3) nennt der Segler des Floßes aus der Kraft (`_seglerSprosse`)
        return e;
    }

    // DAS FLOSS AM ANLEGER (mensch.fahrzeug.form#3): am Kopf des Stegs liegt das Floß (Bauplan `ANLEGER.floss`, fachwerk
    // `normGestalt("floss")`: acht Balken und drei Riegel) als freier Körper im Wasser — am nächsten Platz um
    // den Kopf (je Meter von der halben Breite bis zu einer Floß-Länge hinaus, je Ring 16 Richtungen, je Platz acht Lagen ab der
    // Flucht des Stegs: das Floß liegt längs des Wassers, das es trägt), an dem die Säule der
    // Bemessung unter seiner Mitte, seinen Ecken und Kanten es mit `luftM` unter den Stämmen trägt (der Tiefgang nach Archimedes:
    // Masse der Teile ÷ ρ_Wasser ÷ Wasserlinie) und keiner dieser Punkte in einer Box des Stegs oder des Boots (± Fender) liegt;
    // trägt keiner, liegt keins. Eine Leine hält es am Kopf (`_freiLeine`, ihre Länge der Abstand + `leineM`): Wind und Strömung
    // treiben es um den Pfahl, das Wasser trägt es (`_freiAuftrieb`) — kein Preis des Fahrzeug-Kerns, keine Fahrt über den
    // Sattel. Einmal je Anleger (`e.floss`). Rückgabe der Eintrag des Floßes oder null.
    _anlegerFloss(e, schluessel) {
        if (!e || e.floss !== undefined) return e ? e.floss : null;
        const A = AnazhRealm.ANLEGER;
        const bp = (this.state.blueprints || {})[A.floss];
        const a = e.a;
        e.floss = null;
        if (!bp || !a) return null;
        const H = bp.huelle;
        const T = H.masse / (this._stoff("wasser").rho * H.wasserlinie);
        const [l2, b2] = [H.size.x / 2, H.size.z / 2];
        const traegt = (x, z) => {
            const q = this._anlegerSaeule(x, z);
            return !!q && q.s - q.g >= T + A.luftM;
        };
        const kaesten = [];
        for (const w of [...(e.felder || []), e.boot]) for (const k of (w && w.blockerAABBs) || []) kaesten.push(k);
        const frei = (x, z) =>
            !kaesten.some((k) => x > k.minX - A.fenderM && x < k.maxX + A.fenderM && z > k.minZ - A.fenderM && z < k.maxZ + A.fenderM); // prettier-ignore
        let x = NaN,
            z = NaN,
            psi = a.phi;
        for (let d = b2 + A.fenderM; d <= 2 * l2 + b2 && !Number.isFinite(x); d += 1)
            for (let k = 0; k < 16 && !Number.isFinite(x); k++) {
                const [cx, cz] = [a.b.x + Math.cos((k * Math.PI) / 8) * d, a.b.z + Math.sin((k * Math.PI) / 8) * d];
                if (!traegt(cx, cz) || !frei(cx, cz)) continue;
                // die Lage längs des Wassers: zuerst die Flucht des Stegs, dann je 22,5° gedreht
                for (let n = 0; n < 8; n++) {
                    const ph = a.phi + (n * Math.PI) / 8;
                    const [ux, uz] = [Math.cos(ph), -Math.sin(ph)];
                    let ja = true;
                    for (let i = -1; i <= 1 && ja; i++)
                        for (let j = -1; j <= 1 && ja; j++) {
                            const [px, pz] = [cx + ux * l2 * i - uz * b2 * j, cz + uz * l2 * i + ux * b2 * j];
                            ja = traegt(px, pz) && frei(px, pz);
                        }
                    if (ja) {
                        [x, z, psi] = [cx, cz, ph];
                        break;
                    }
                }
            }
        if (!Number.isFinite(x)) return null;
        const q = this._anlegerSaeule(x, z);
        const s = this._koerperWasser(x, z, -Infinity);
        const same = this._rollGenome(schluessel, "anleger");
        const f = this.spawnArchitecture(
            A.floss,
            { x, y: (s > -Infinity ? s : q.s) - T + 0.5, z },
            {
                seed: Math.floor(same.axis("floss") * 4294967296) >>> 0,
                rotationY: psi,
                silent: true,
                precise: true,
                ausGesetz: true,
            }
        );
        if (f && f._frei) {
            const leine = { x: a.b.x, z: a.b.z, y: a.y, l: Math.hypot(x - a.b.x, z - a.b.z) + A.leineM };
            f._frei.leine = leine;
            // DER SEGLER (medium#3, `_freiSegler`): auf weitem Wasser (die Streichlänge trägt das Segel des Boots, `ov.segel`)
            // fährt das Floß vom Pflock unter Segel hinaus, kreuzt gegen den Wind und kehrt zurück (`_anlegerTakt` legt ab)
            if (f._frei.segel && a.boot.ov.segel)
                f._frei.segler = { schluessel, pflock: Object.assign({}, leine), segelt: false, seit: -Infinity };
        }
        return (e.floss = f || null);
    }

    // DIE WERK-LISTE DER ORTE (im Sim-Schritt, vor dem Anleger): je offenem Ort sein Werk der Luft (`_startplatzLegen`, der
    // Gleiter an seinem Hang) und, sobald sein Anleger liegt, das Floß an dessen Kopf (`_anlegerFloss`); ein Ort, dessen
    // Anleger noch auf eine Kachel wartet, bleibt offen. Ohne offenen Ort zahlt er einen Vergleich.
    _ortWerkeTakt() {
        const OW = this._ortWerke;
        if (!OW || !OW.size || !this._ortWerkeOffen(OW)) return;
        for (const [k, w] of OW) {
            if (!w.offen) continue;
            this._startplatzLegen(w.x, w.z, k);
            if (!this._anleger || !this._anleger.has(k)) continue;
            const e = this._anleger.get(k);
            if (e) this._anlegerFloss(e, k);
            w.offen = false;
        }
    }
    _ortWerkeOffen(OW) {
        for (const w of OW.values()) if (w.offen) return true;
        return false;
    }

    // DER TAKT DES ANLEGERS (im Sim-Schritt): je Anleger die Lage des Boots am Spiegel; weicht es um mehr als `ANLEGER.folgtM` ab,
    // folgt es — Höhe, Hülle und Bild. Der Steg steht auf seinen Jochen. Ohne Anleger zahlt er einen Vergleich.
    _anlegerTakt() {
        this._ortWerkeTakt();
        this._fliegerTakt(); // der Flieger am Startplatz: Rast, Anlauf, der Gang zurück (`_fliegerTakt`)
        const W = this._anlegerWarten;
        if (W && W.size) {
            const n = this.state.hydroTiles ? this.state.hydroTiles.size : 0;
            for (const [k, w] of W)
                if (w.kacheln !== n) {
                    W.delete(k);
                    this._anlegerLegen(w.x, w.z, k);
                }
        }
        if (!this._anleger || !this._anleger.size) return;
        const eps = AnazhRealm.ANLEGER.folgtM;
        const rast = AnazhRealm.FREI.segel.rastS;
        for (const A of this._anleger.values()) {
            // der Segler am Pflock legt nach seiner Rast ab (`_seglerLos`, wenn der Wind weht)
            const Z = A && A.floss && A.floss._frei && A.floss._frei.segler;
            if (Z && !Z.segelt && this.state.spielZeit - Z.seit >= rast) this._seglerLos(A.floss._frei);
            const e = A && A.boot;
            if (!e || !e.position) continue;
            const y = this._anlegerLage(A.a.boot);
            if (!(Math.abs(e.position.y - y) > eps)) continue;
            e.position.y = y;
            if (e.blockerAABBs) {
                this._populateBlockerAABBs(e);
                e._blockerStampAt = null;
            }
            if (e.mesh) e.mesh.position.y = y - 0.5;
            else if (e.instanced) this._archInstanceUpdate.call(this, e);
        }
    }

    // DER RUFER DER ART LINIE (A157): JEDE Entwurf-Seite, deren VORKOMMEN die Art `linie` an einem Buch eines Laufs trägt, legt
    // die Form quer zu diesem Lauf — die Tafel über log A aus ihrem Gesetz (`bindung` → `derive`), gemerkt am Term der Wildnis
    // unter `linieQuer[buch]`, Schlüssel = Seite · sha · Prüfsumme. Welches Buch, welche Größen der Welt, welche Spalten: der
    // Vertrag des Kerns (gelaende-core `LINIE_BUECHER`); hier steht kein Name und keine Zahl eines Laufs. Der LAUF bleibt Buch der Welt.
    // DIE SEITEN (Gedächtnis am sha, im Wirt — es überlebt jeden Tausch eines Buchs): jedes Vorkommen der Art `linie` jeder Seite,
    // gelesen über den Vertrag (`SC.entwurfVorkommen`: ein Objekt oder eine Liste); eine neue Gestalt der Seite ist ein neuer sha,
    // nur sie wird neu eingeführt. Jede Seite meldet die Tiefe ihrer Naht (`state.entwurfNaht[g]`) an die eine Tafel.
    _linieSeitenLesen() {
        const SC = globalThis.__samenCore;
        const GK = globalThis.__gelaendeCore;
        if (!this._entwurfSeiten && !this._entwurfSeitenZug) this._entwurfSeitenEin();
        // der EINE Lader der Welt-Seiten (studio-bruecke `_entwurfWeltSeiten`): Gedächtnis am sha, und eine Seite, die einen Augenblick
        // nicht antwortet, behält ihren letzten Stand laut — vorher hieß ein Lesefehler hier still „es gibt keinen Fluss“ (A157)
        // … und auf den Zug aller Seiten wartet nur der erste Leser (A162, wie die Form in gelaende-boden `_gelaendeFormRufen`)
        const zug = this._entwurfWeltGed && this._entwurfWeltGed.size ? null : this._entwurfSeitenZug;
        return Promise.resolve(zug).then(async () => {
            const seiten = [];
            for (const { g, sha, K, W, Vs: linien, block } of await this._entwurfWeltSeiten("linie")) {
                const T = SC.entwurfTeile({ K, W }, Object.keys(SC.ENTWURF_RUFT));
                (this.state.entwurfNaht || (this.state.entwurfNaht = {}))[g] = Object.assign({ sha }, T);
                for (const V of linien) {
                    // das Buch des Laufs, das die Seite nennt — der Vertrag steht im Kern (gelaende-core `LINIE_BUECHER`), nie hier
                    const buch = Object.keys(GK.LINIE_BUECHER).find((b) => new RegExp("\\b" + b + "\\b").test(String(V.buch))); // prettier-ignore
                    if (!buch) {
                        this._bruchMelden(`LINIE: ${g} trägt die Art linie am Buch „${V.buch}“, das die Welt nicht als Lauf kennt (${Object.keys(GK.LINIE_BUECHER).join(", ")}) · Täter der Welt-Block der Seite oder gelaende-core.js LINIE_BUECHER`); // prettier-ignore
                        continue;
                    }
                    if (seiten.some((s) => s.buch === buch)) {
                        this._bruchMelden(`LINIE: ${seiten.find((s) => s.buch === buch).g} und ${g} legen beide die Form quer zum Buch ${buch} — die erste gilt · Täter die Welt-Blöcke der Seiten`); // prettier-ignore
                        continue;
                    }
                    seiten.push({ g, sha, buch, K, W, block });
                }
            }
            this._linieSeiten = seiten;
            return seiten;
        });
    }
    // DIE TAFEL IST EINE FUNKTION DER SEITEN UND DES ORTS (synchron, 29 Ableitungen je Seite): je Seite EINE Tafel über ihr Buch —
    // die Größen der Welt am Lauf (`welt`) binden die gleichnamigen GROESSEN der Seite, der Rest trägt ihren Wert; `bindung` →
    // `derive`, je Spalte der Wert, den die Leser des Buchs lesen. Gesetzt am Term der Wildnis, nie gebaut: den Bau trägt, wer
    // ruft — der Tausch eines Buchs baut den Boden ohnehin (EIN Grund, EIN Bau). Ort und Gesetz des Bodens nennt `_ortBodenHier`,
    // daheim wie auf der Reise. → { neu, zeilen, quelle } oder null, solange der Ort nicht gelesen ist
    _linieSetzen() {
        const wm = this.state.worldMeta;
        const OB = this._ortBodenHier();
        if (!OB || !this._linieSeiten) return null;
        const ort = OB.ort;
        const GK = globalThis.__gelaendeCore;
        const G0 = OB.gelaende;
        const seiten = this._linieSeiten;
        const LG = this._gelaende();
        const tafeln = {};
        const zeilen = [];
        for (const { K, W, g, sha, buch } of seiten) {
            const B = GK.LINIE_BUECHER[buch];
            const { a0, da, n } = B.stuetzen;
            const namen = new Set((W.GROESSEN || []).map((x) => x && x.name));
            const spalten = Object.keys(B.quer);
            const tafel = { a0, da, n };
            for (const k of spalten) tafel[k] = new Array(n);
            let gebunden = 0;
            let aus = 0;
            let pruef = 2166136261;
            for (let i = 0; i < n; i++) {
                const welt = B.welt(LG, Math.pow(10, a0 + i * da), ort);
                const w = {};
                for (const k of Object.keys(welt)) if (namen.has(k)) w[k] = welt[k];
                gebunden = Object.keys(w).length;
                const d = K.derive(W.bindung(w));
                aus = Object.keys(d).length;
                for (const k of spalten) {
                    tafel[k][i] = Math.round(d[B.quer[k].aus] * 100) / 100;
                    pruef = Math.imul(pruef ^ Math.round(tafel[k][i] * 100), 16777619) >>> 0;
                }
            }
            tafel.quelle = `${g}:${sha.slice(0, 16)}:${pruef.toString(16)}`;
            tafeln[buch] = tafel;
            zeilen.push(`${buch} ← ${tafel.quelle} · Größen der Welt ${gebunden} von ${namen.size} · liest ${spalten.length} von ${aus} Werten der Ableitung`); // prettier-ignore
            // DIE RATSCHE (gelaende-core `linieQuerHaelt`), wo das Gesetz den Wert setzt: stromab wird kein Lauf schmaler, der
            // Exponent der Breite über A liegt im Band der hydraulischen Geometrie
            const r = B.haelt(tafel);
            if (r) this._bruchMelden(`LINIE: ${r.was} ${r.wert.toFixed(2)} (Schwelle ${r.schwelle}) — die Tafel ${tafel.quelle} am Buch ${buch} trägt ihr Gesetz nicht · Täter der Entwurf ${g} über stamm/wasser-hydro.js _linieSetzen`); // prettier-ignore
        }
        const quelle = (m) => Object.keys(m || {}).sort().map((b) => b + "=" + m[b].quelle).join(" "); // prettier-ignore
        const w0 = G0.terme[0];
        if (quelle(w0.linieQuer) === quelle(tafeln)) return { neu: false, zeilen, quelle: quelle(tafeln) };
        const t2 = Object.assign({}, w0);
        if (seiten.length) t2.linieQuer = tafeln;
        else delete t2.linieQuer;
        AnazhRealm._weltGesetzSetzen(wm, "gelaende", Object.assign({}, G0, { terme: [t2].concat(G0.terme.slice(1)) })); // prettier-ignore
        return { neu: true, zeilen, quelle: quelle(tafeln) };
    }
    // WELCHER ORT, WELCHES GESETZ DES BODENS GILT HIER (EIN Universum, Schöpfer 15.12.) — EIN Gesetz für jeden Rufer eines
    // Entwurfs am Boden (Linie, Gelände-Form, Felswand A164): jeder Ort ist ein Punkt des Planeten mit Samen und Breite. Eine
    // Reise-Welt trägt ihn im Teil `ort` und ihr Gesetz in `gelaende`; die Heimat steht am ANKER (planet-core `planetAnker`:
    // dort ist ihr Ort-Gesetz wahr), denselben, den Sonne, Gezeit und Bohrung lesen (`_planetAnker`, EIN Versprechen je Samen
    // und Sitzung), und ihr Gesetz des Bodens ist das normale Erbgut des Kerns (`erbgutNormal`: [wildnis] mit den Reglern
    // ihres def) — kein Sonderzweig, dieselbe Antwort. → { ort, gelaende, heim } synchron, oder null, solange der Anker am
    // Samen der Welt nicht gelesen ist (`_ortBodenLesen` liest ihn und antwortet immer)
    _ortBodenHier() {
        const wm = this.state.worldMeta;
        if (!wm) return null;
        const q = AnazhRealm._weltGesetz(wm);
        const GK = globalThis.__gelaendeCore;
        const gelaende = q.gelaende || { terme: GK.erbgutNormal(undefined) };
        if (q.ort) return { ort: q.ort, gelaende, heim: false };
        const H = this._ortBodenAnker;
        return H && H.samen === this._planetSamen() ? { ort: H.ort, gelaende, heim: true } : null;
    }
    _ortBodenLesen() {
        const samen = this._planetSamen();
        const grad = (rad) => Math.round((rad * 180000) / Math.PI) / 1000;
        return this._planetAnker("Lage").then((a) => {
            this._ortBodenAnker = { samen, ort: { samen, breite: grad(a.breite), laenge: grad(a.laenge), zeitMa: 0 } };
            return this._ortBodenHier();
        });
    }
    // DER RUFER: die Seiten und den Ort lesen, die Tafel setzen; nur wenn sie sich änderte, baut der Boden neu — und nie über
    // einen Bau, der noch läuft (zwei Bauten übereinander verwerfen die Aufträge im Flug: OMEN 16.12., 34 → 32 offene Kacheln in
    // 18,7 s). Die Heimat ruft wie jeder Ort: bis 16.12. stieg der Rufer ohne Teil `ort` aus („keine Reise-Welt“), und jeder
    // Spieler, der daheim beginnt, sah die Hydrosphäre als Film über der Wiese statt des Entwurfs (:4496, platz4 A157)
    _linieRufen() {
        const wm = this.state.worldMeta;
        if (!wm) return Promise.resolve("keine Welt");
        const ortK = this._reiseOrtSchluessel(); // die Adresse mit der worldId: die Reise behält die worldId (A162)
        const t00 = performance.now();
        // der Anker wird je Samen einmal gelesen, an jedem Ort: reist die Welt später heim, setzt die Reise die Tafel synchron
        return Promise.all([this._linieSeitenLesen(), this._ortBodenLesen()]).then(async ([seiten]) => {
            const wm2 = this.state.worldMeta;
            if (!wm2 || this._reiseOrtSchluessel() !== ortK) return "der Ort wechselte";
            this._linieOrt = ortK;
            const S = this._linieSetzen();
            const ms = Math.round(performance.now() - t00);
            if (!S) throw new Error(`der Ort ${ortK} trägt nach dem Lesen des Ankers keinen Ort der Linie`);
            if (!S.neu) return seiten.length ? `Querschnitt gleich (${S.quelle}, ${ms} ms)` : `kein Querschnitt (keine Seite der Art linie, ${ms} ms)`; // prettier-ignore
            const offen = () => { const s = this._bodenNeuStand ? this._bodenNeuStand() : null; return s && s.offen > 0 && s.s < 30; }; // prettier-ignore
            while (offen()) await new Promise((r) => setTimeout(r, 250));
            const boden = await this._bodenNeu("planet", null);
            // der Grund trägt jede Tafel (gelaende-core `linieNormal` ließ sie stehen)
            const L0 = this._gelaende().erbgut.terme[0];
            for (const { buch: b } of seiten)
                if (!(L0.quer && L0.quer[b])) this._bruchMelden(`LINIE: der Grund der Welt trägt die Tafel am Buch ${b} nicht (der Term verlor sie) · Täter gelaende-core.js linieNormal`); // prettier-ignore
            if (!seiten.length) return `Querschnitt fällt · ${boden}`;
            return `Querschnitt ${S.zeilen.join(" | ")} · ${ms} ms · ${boden}`;
        });
    }
    // der Ruf beim ersten Takt des Pegels einer Welt (nach dem Rufer der Form)
    _linieStart() {
        const sch = this._linieSchluessel();
        this._linieLauf = Promise.resolve(this._gelaendeFormLauf)
            .then(() => this._linieRufen())
            .then(
                (s) => {
                    this._linieLauf = null;
                    this._linieStand = s;
                    // das Ergebnis trägt den Schlüssel, unter dem gerufen wurde — nur wenn der Ort am Ende noch derselbe war (A193)
                    if (sch && this._linieOrt === sch.ort) this._linieGerufen = sch;
                    this.log(`LINIE: ${s}`, "INFO");
                },
                (e) => {
                    this._linieLauf = null;
                    this._linieFehl = sch;
                    this._bruchMelden("LINIE: der Rufer warf — " + (e && e.message), e);
                }
            );
        return 1;
    }
    // der Schlüssel des Querschnitts: Ort, Rufer (ein getauschtes Buch trägt einen neuen), Stand der Seiten → { ort, von, n } | null
    _linieSchluessel() {
        if (!(this.state && this.state.worldMeta)) return null;
        return { ort: this._reiseOrtSchluessel(), von: this._linieRufen, n: this._entwurfSeitenN || 0 };
    }
    // O(1) je Lesen der Lage: einmal je Welt gerufen, gemeldet als Gedächtnis der Bücher, die die Tafel tragen
    _linieAnstoss(wm) {
        if (!(this._abgeleitete && this._abgeleitete.has("linieQuer")))
            this._abgeleitetMelden("linieQuer", {
                buecher: ["planet", "gelaende", "boden"],
                zaehle: () => ({ alt: 0, neu: this._linieStand ? 1 : 0, offen: this._linieLauf ? 1 : 0 }),
                // der Eintrag lebt im Wirt; ist das Buch des Rufers zurückgetauscht, geht der Eintrag mit ihm (der Ruf ist Gedächtnis).
                // Der Tausch ruft VOR seinem Bau des Bodens (`_fassungTausch`): stehen die Seiten im Gedächtnis, setzt die Tafel sich
                // synchron und reist in DEMSELBEN Bau — kein zweiter Grund, kein zweiter Bau
                erneuere: () => {
                    if (!this._linieSetzen) return (this._abgeleitete.delete("linieQuer"), 0);
                    if (!this._linieSeiten) return this._linieStart();
                    const S = this._linieSetzen();
                    if (S) this._linieStand = `Querschnitt ${S.neu ? "im Bau des Tauschs" : "gleich"} · ${S.zeilen.join(" | ") || "keine Seite der Art linie"}`; // prettier-ignore
                    return 1;
                },
            });
        // der Schlüssel ist der ORT, nicht nur die Welt: die Reise tauscht seit A162 den Ort in DERSELBEN worldId (`_ortTausch`) —
        // ohne ihn hielt die Tafel das Klima des alten Orts (platz4 A157); EIN Schlüssel mit Form und Lage (`_reiseOrtSchluessel`)
        // und der RUFER selbst ist Eingabe des Gedächtnisses (Satz 8: nach dem Tausch steht die Welt wie kalt geladen): ein getauschtes
        // Buch trägt einen neuen `_linieRufen` und fragt neu — bis 16.12. blieb der Ort daheim nach dem Tausch null, bis ein Hand-Stoß kam
        // und der STAND DER SEITEN (A155, :4496 16.12.: nach der Landung der Seite fluss zeichnete die Linie weiter mit dem alten sha):
        // tritt ein neuer sha durch den Eingang (studio-bruecke `_entwurfSeitenRufen`), zählt `_entwurfSeitenN`, und der Rufer liest neu
        // gefragt wird das ERGEBNIS (A193, gelaende-boden `rufFehlt`): bis 16.12. stand der Merker vor dem Ruf und überlebte den
        // Weltwechsel als Feld der Seite, sein Ergebnis nicht — nach dem Laden derselben Welt rief der Querschnitt nie
        const fehlt = () => {
            const S = this._linieSchluessel();
            return AnazhRealm.rufFehlt(S, this._linieGerufen, this._linieFehl, this._linieLauf || this._linieZug || this._reiseLauf); // prettier-ignore
        };
        if (!wm || this._linieZug || !fehlt()) return;
        this._linieZug = setTimeout(() => {
            this._linieZug = null;
            if (fehlt()) this._linieStart();
        }, 0);
    }
    // DIE LINIE LIEST DEN EINEN LAUF (A248, Sockel S5; samen-core `entwurfLauf`, derselbe wie im Spiegel worlds/huelle/skelett.js):
    // Werker-Leben, Lebenslauf, Einbau und Setzen stehen im Kern EINMAL — die Welt reicht nur ihre Quellen (Himmel, Sonne, Licht,
    // Tiefe; die Stelle je Seite; die Welt-Uhr; die Fabrik des Werkers). Die Lage ist eine FUNKTION des Netzes (samen-core
    // `entwurfLinieLage`: die Bahn des größten Laufs im Fenster, s ab der Mündung, der Grund der stehenden Höhe), ihr GEDÄCHTNIS
    // (`_linieLage`, je Seite die Abschnitte längs der Bahn, je Abschnitt Ort, Pegel und Stufe); das Vorkommen ist Ort · Abschnitt,
    // `w` die Größen der Welt an ihm. Wo das Werk steht, zeichnet die Hydrosphäre ihr Wasser nicht (`_linieLoch`): EIN Fluss, nie zwei übereinander.
    _linieTakt(cam) {
        const SC = globalThis.__samenCore;
        if (!this._linieKernTraegt(SC)) return;
        const OB = this._ortBodenHier();
        const seiten = OB && OB.ort ? this._linieSeiten || [] : [];
        const lauf = this._linieEinLauf || (this._linieEinLauf = SC.entwurfLauf(this._linieWirt()));
        const M = this._linieLage || (this._linieLage = new Map());
        const zug = seiten.map((S) => S.g + "@" + S.sha).join(" ");
        if (this._linieGestossen !== zug) {
            this._linieGestossen = zug;
            lauf.stoss(seiten.map(({ g, sha, K, W, block, buch }) => ({ g, sha, K, W, block, buch })));
            for (const g of M.keys()) if (!seiten.some((S) => S.g === g)) M.delete(g);
        }
        if (cam && seiten.length) lauf.takt(cam);
        // das Loch ist die Vereinigung der STEHENDEN Abschnitte: der Lauf räumt ein Werk ohne Stelle weg, ein neues Werk ersetzt
        // das alte — ändert sich die Menge (Vorkommen · Schlüssel), setzt das Loch neu (im Bild nach dem Wechsel)
        const steht = lauf.stand().filter((v) => v.G);
        const sig = steht.map((v) => `${v.g}:${v.id}@${v.schluessel}`).join(" ");
        if (this._linieLochSig !== sig) {
            this._linieLochSig = sig;
            const J = this._linieGebautJe || (this._linieGebautJe = new Map());
            const da = new Set(steht.map((v) => `${v.g}:${v.id}`));
            for (const k of J.keys()) if (!da.has(k)) J.delete(k);
            this._linieLochSetzen([...J.values()]);
        }
    }
    // die Quellen der Welt für den EINEN Lauf (der Vertrag steht über samen-core `entwurfLauf`)
    _linieWirt() {
        const st = this.state;
        return {
            THREE,
            tsl: THREE.TSL,
            get szene() {
                return st.scene;
            },
            // die Felder des Einbaus (studio-bruecke `_entwurfEreignisF`); den Ort legt der Lauf aus der Stelle darüber
            quelle: (auge, bau) => this._entwurfEreignisF({ x: 0, y0: 0, z: 0 }, auge, bau),
            stellen: (S, auge) => this._linieStelle(S, auge),
            uhr: () => ({ tWelt: st.spielZeit || 0 }),
            // der Werker ist der des Kerns (samen-core entwurfLaufWerker) — die Linie trägt keinen eigenen (A248)
            melde: (t) => this._bruchMelden("LINIE-WERK " + t),
            gebaut: (werk, s) => this._linieGebaut(werk, s),
        };
    }
    // DIE STELLEN EINER SEITE (A246): das Werk deckt den Lauf, soweit das Auge ihn als Lauf liest. Bis hier stand EIN Fenster von
    // 128 m — am 30-m-Fluss 0,33 Wellenlängen: darin ist jeder Lauf gerade, aus 480 m ein Punkt. Jetzt ABSCHNITTE längs der Bahn
    // (`_linieStuecke`), je Abschnitt eine Stelle mit eigener Lage; ihr GEDÄCHTNIS trägt Ort, Pegel und Stufe (nah: Grund 0,5 m auf
    // Masche 2 m; fern, Nähe unter ½: 2 m auf 4 m — die Bahn ist dieselbe Funktion, nur der Grund unter Band und Ufer wird grob). Je
    // Bild rechnet höchstens EINE fehlende Lage, die nächste zuerst; bis sie steht, steht die Stelle der anderen Stufe oder die
    // vorige (dasselbe Werk), ein Grund mit Loch rechnet je Sekunde neu. Die Tafel des Pegels ist Eingabe (A217: der Spiegel der
    // Zeile trägt ihren Hub) — wechselt ihre Stufe, rechnet jede Lage neu, sonst stünde das Werk auf dem Spiegel von gestern
    _linieStelle(S, cam) {
        const SC = globalThis.__samenCore;
        const GK = globalThis.__gelaendeCore;
        const OB = this._ortBodenHier();
        const ortT = OB && OB.ort;
        if (!ortT || !cam || !cam.position) return [];
        const RASTER = 32;
        const A0 = this._linieAnker(cam);
        const ax = Math.round(A0.x / RASTER) * RASTER;
        const az = Math.round(A0.z / RASTER) * RASTER;
        const ort = `${ortT.samen},${ortT.breite},${ortT.laenge}`;
        const jetzt = performance.now();
        const pegel = this._pegelGilt();
        const MM = this._linieLage || (this._linieLage = new Map());
        let M = MM.get(S.g);
        if (!M) MM.set(S.g, (M = { g: S.g, buch: S.buch, lage: false, fenster: null, luecke: 0, je: new Map() }));
        const wahlAn = `${ax}:${az}|${ort}|${pegel}`;
        if (M.wahlAn !== wahlAn) {
            M.wahlAn = wahlAn;
            M.wahl = this._linieStuecke(SC, GK, ax, az, RASTER);
            const da = new Set(M.wahl ? M.wahl.stuecke.map((T) => T.schluessel) : []);
            for (const q of M.je.keys()) if (!da.has(q)) M.je.delete(q);
        }
        if (!M.wahl) return (Object.assign(M, { fenster: null, lage: false, luecke: 0 }), []);
        M.fenster = M.wahl.mitte;
        // die Stufe je Abschnitt: sein Abstand zum Auge IM RAUM — aus 480 m ist der Abschnitt unter dem Auge fern, nie nah
        const P = cam.position;
        const el = this.state.renderer.domElement;
        const zug = M.wahl.stuecke
            .map((T) => {
                let E = M.je.get(T.schluessel);
                if (!E) M.je.set(T.schluessel, (E = { lagen: new Map(), naehe: null, stelle: null, luecke: 0 }));
                const ab = Math.hypot(T.x - P.x, T.y - P.y, T.z - P.z);
                const naehe = Math.min(1, AnazhRealm.entwurfNaehe(2 * T.halb, Math.max(1, ab), cam.fov, el.height) / el.height); // prettier-ignore
                if (E.naehe == null || AnazhRealm.entwurfNaeheNeu(E.naehe, naehe)) E.naehe = naehe;
                return { T, E, ab };
            })
            .sort((a, b) => a.ab - b.ab);
        const an = `${ort}|${pegel}|`;
        let frei = true;
        let luecke = 0;
        let mitLage = false;
        const stellen = [];
        for (const { T, E } of zug) {
            const stufe = E.naehe >= 0.5 ? "nah" : "fern";
            for (const k of E.lagen.keys()) if (!k.startsWith(an)) E.lagen.delete(k);
            let R = E.lagen.get(an + stufe);
            if (!R && frei && !(E.luecke && jetzt - E.luecke < 1000)) {
                frei = false;
                R = this._linieStueckLage(SC, GK, S, ortT, T, stufe);
                E.luecke = R.luecke ? jetzt : 0;
                if (!R.luecke) E.lagen.set(an + stufe, R);
            }
            if (!R || R.luecke) R = E.lagen.values().next().value;
            if (E.luecke) luecke = E.luecke;
            if (!R) {
                if (E.stelle) stellen.push(E.stelle);
                continue;
            }
            if (!R.L) {
                E.stelle = null;
                continue;
            }
            mitLage = true;
            const s0 = E.stelle;
            if (!s0 || s0.L !== R.L || s0.naehe !== E.naehe)
                E.stelle = { id: `${ort}/${T.schluessel}`, g: S.g, ort: { x: T.fx, y: 0, z: T.fz }, w: R.w, lage: { bahn: R.L.bahn, grund: R.L.grund }, fenster: { x: T.fx, z: T.fz, halb: T.halb }, naehe: E.naehe, vorBoden: ["bett"], L: R.L }; // prettier-ignore
            stellen.push(E.stelle);
        }
        Object.assign(M, { lage: mitLage, luecke });
        return stellen;
    }
    // DER ANKER DER WAHL: der Punkt, den das Auge ansieht — der Strahl der Blickachse auf dem Boden des Gesetzes (`hoehe`, drei
    // Schritte der Höhe am Treffpunkt), höchstens LINIE_ANKER_WEIT m voraus; sieht das Auge nicht nach unten, sein Fuß. Bis hier
    // wählte der Fuß der Kamera: aus 393 m seitlich (das Feld „ganz“, 35° Neigung) lagen in 6 von 8 Richtungen 1–2 Abschnitte
    // eines Nebenlaufs 366–534 m neben dem Ziel, der Lauf im Bild blieb leer
    _linieAnker(cam) {
        const P = cam.position;
        const d = cam.getWorldDirection ? cam.getWorldDirection(this._linieBlick || (this._linieBlick = new THREE.Vector3())) : null; // prettier-ignore
        if (!d || !(d.y < -0.02)) return P;
        const GK = globalThis.__gelaendeCore;
        const L = this._gelaende();
        let y = GK.hoehe(L, P.x, P.z, false);
        let t = 0;
        for (let q = 0; q < 3; q++) {
            t = Math.min(AnazhRealm.LINIE_ANKER_WEIT, Math.max(0, (P.y - y) / -d.y));
            y = GK.hoehe(L, P.x + d.x * t, P.z + d.z * t, false);
        }
        return { x: P.x + d.x * t, z: P.z + d.z * t };
    }
    // DIE LAGE EINES ABSCHNITTS: die Lage des Fensters um seinen Punkt der Bahn (samen-core `entwurfLinieLage`), beschnitten auf
    // sein Band der Bahn (`_linieBand`); trägt das Fenster einen anderen Lauf als den des Abschnitts (die Mündung eines Bachs in
    // den Fluss), steht dort kein Abschnitt — der Abschnitt des größeren Laufs deckt ihn. → { L, w } · { L: null } · { luecke }
    _linieStueckLage(SC, GK, S, ortT, T, stufe) {
        const fern = stufe === "fern";
        const warum = {};
        // der feine Grund trägt 16 Stützen über das Bett (nah, 0,5…2 m), fern die doppelte Masche: Band und Ufer, kein Korn
        const fein = Math.min(2, Math.max(0.5, T.breite / 16)) * (fern ? 2 : 1);
        const lage = SC.entwurfLinieLage(GK, this._gelaende(), { x: T.fx, z: T.fz, halb: T.halb, m: fern ? 4 : 2, fein, schritt: 8, warum, hoehe: (x, z) => this._bodenSichtAt(x, z) }); // prettier-ignore
        // DER NERV DES LEEREN FENSTERS (linie-leeres-fenster): das Netz der Täler führt Läufe durchs Fenster, die Hydrosphäre trägt an keinem ihrer
        // Punkte einen Lauf — die Welt zeigt dort ihr Wasser ohne Werk (fluss6-9m, 16.12.: der 5-m-Lauf ohne einen Stein)
        if (!lage && warum.laeufe > 0) this._bruchMelden(`LINIE-WERK ${S.g} am Abschnitt ${T.schluessel}: ${warum.laeufe} Läufe des Netzes mit ${warum.punkte} Punkten, keine Zeile (See ${warum.see}, Aue ${warum.aue}, ohne Tiefe ${warum.flach}) · Täter samen-core entwurfLinieLage gegen flussLaeufe`); // prettier-ignore
        if (!lage) return { L: null };
        if (lage.grund.h.some(Number.isNaN)) return { luecke: true };
        const bahn = this._linieBand(lage.bahn, T.fx, T.fz, T.lo, T.hi);
        if (!bahn) return { L: null, fremd: true };
        // die Größen der Welt AM ABSCHNITT: das Gefälle seines Betts über das Fenster (A198), nie die Formel über A
        const namen = new Set((S.W.GROESSEN || []).map((x) => x && x.name));
        const welt = GK.LINIE_BUECHER[S.buch].welt(this._gelaende(), lage.lauf.A, ortT, lage);
        const w = {};
        for (const k of Object.keys(welt)) if (namen.has(k)) w[k] = welt[k];
        return { L: Object.assign({}, lage, { bahn }), w };
    }
    // DAS BAND EINES ABSCHNITTS (eine reine Funktion der Bahn): die Zeilen zwischen den Grenzen lo und hi (Punkte der Bahn der Welt,
    // dieselben für beide Nachbarn), jede Grenze eine EINGEFÜGTE Zeile bei s* = gerades Vielfaches von 2 m — die Seite legt ihre Reihen
    // bei s = k·ds (ds 0,5 | 1 | 2 m) von der ersten bis zur letzten Zeile, an s* enden beide Nachbarn auf derselben Reihe; die
    // Zeile liegt auf der Strecke ihrer zwei Nachbarn, die Tangente beider Enden ist die Strecke: die Naht schließt ohne Spalt und
    // ohne Knick. Linear: Lage, Sohle, Spiegel, Krone, A, Breite, Hub; die Art des Wassers ist die der Strecke (fall der oberen
    // Zeile, ein freier Fall ohne Kante wird Stufe), die Kante fehlt. → bahn | null
    _linieBand(B, ox, oz, lo, hi) {
        const n = B.n;
        const zeile = (p) => {
            let best = 0;
            let bd = Infinity;
            for (let i = 0; i < n; i++) {
                const d = Math.hypot(B.x[i] + ox - p.x, B.z[i] + oz - p.z);
                if (d < bd) [bd, best] = [d, i];
            }
            // die Grenze ist ein Punkt der Bahn der Welt, die Zeilen sind ihre Punkte: liegt keine Zeile auf ihr, trägt das
            // Fenster einen anderen Lauf (die Mündung) oder den Abschnitt nicht ganz
            return bd <= 0.5 ? best : -1;
        };
        const ia = zeile(lo);
        const ib = zeile(hi);
        if (ia < 0 || ib < 0) return null;
        const sa = 2 * Math.round(B.s[ia] / 2);
        const sb = 2 * Math.round(B.s[ib] / 2);
        const s0 = Math.min(sa, sb);
        const s1 = Math.max(sa, sb);
        if (!(s1 > s0)) return null;
        const bei = (s) => {
            for (let i = 0; i + 1 < n; i++)
                if ((s - B.s[i]) * (s - B.s[i + 1]) <= 0 && B.s[i] !== B.s[i + 1])
                    return [i, i + 1, (s - B.s[i]) / (B.s[i + 1] - B.s[i])];
            return null;
        };
        const auf = B.s[n - 1] >= B.s[0];
        const A = bei(auf ? s0 : s1);
        const E = bei(auf ? s1 : s0);
        if (!A || !E) return null;
        const innen = [];
        for (let i = 0; i < n; i++) if (B.s[i] > s0 && B.s[i] < s1) innen.push(i);
        const out = { n: innen.length + 2 };
        for (const k of Object.keys(B)) {
            const f = B[k];
            if (k === "n" || !f || f.length !== n) continue;
            const misch = ([i, j, t]) => {
                if (k === "kante") return NaN;
                if (k === "fall") return Math.min(1, f[B.s[i] > B.s[j] ? i : j]);
                return f[i] + (f[j] - f[i]) * t;
            };
            const g = new f.constructor(out.n);
            g[0] = misch(A);
            innen.forEach((i, q) => (g[q + 1] = f[i]));
            g[out.n - 1] = misch(E);
            out[k] = g;
        }
        return out;
    }
    // DIE ABSCHNITTE DER LINIE GLEITEN AM LAUF (A246): die Mitte ist der nächste fließende Punkt der BAHN zum Auge (je Glied der
    // Läufe ums Auge, ± 4·64 m, über dem Meer, die Punkte bei s = j·Raster ab seinem Anfang; DIESELBE Frei-Regel wie die freie Bahn
    // der Wahl im Spiegel, samen-core `entwurfLinieStelle`: ein See ist kein Fluss). Von ihr aus deckt das Werk den Lauf ± (λ + 32 m)
    // im Bogen — Leopold & Wolman 1960: die Mäander-Wellenlänge λ ≈ 11 Breiten (gelaende-core MAEANDER.lambdaBreiten), erst ≥ 2 λ
    // zeigen eine Schlinge als Schlinge. Abschnitt j eines Glieds: der Punkt bei s = 64·j, die Grenzen bei 64·(j ± ½) (geklemmt auf
    // das Glied), der Schlüssel Lauf · Glied · j — an jedem Ort, nach jedem Sprung derselbe, der Nachbar teilt die Grenze.
    // → { mitte, lambda, reichweite, stuecke: [{ schluessel, k, x, y, z, fx, fz, halb, lo, hi }] } | null
    _linieStuecke(SC, GK, ax, az, raster) {
        const L = this._gelaende();
        const HALB = 64;
        const STUECK = 64;
        const sicht = 4 * HALB;
        // die Läufe einer Gegend sind ein GEDÄCHTNIS ihres Schlüssels (Kasten, Welt): `flussLaeufe` kostet ≈ 300 ms je Frage
        // (node, Reise-Kachel) — die Wahl fragt beim Gehen nur, wenn das Auge seine 256-m-Zelle oder die Mitte ihr Glied wechselt
        const LM = this._linieLaeufeMemo && this._linieLaeufeMemo.L === L ? this._linieLaeufeMemo : (this._linieLaeufeMemo = { L, je: new Map() }); // prettier-ignore
        const laeufe = (x, z, r) => {
            const k = `${Math.round(x)}|${Math.round(z)}|${Math.round(r)}`;
            if (!LM.je.has(k)) {
                if (LM.je.size >= 6) LM.je.delete(LM.je.keys().next().value);
                LM.je.set(k, GK.flussLaeufe(L, x - r, z - r, x + r, z + r, 8));
            }
            return LM.je.get(k);
        };
        const ZELLE = 256;
        // ein Glied heißt nach seinem Anfang (ein Knoten hat EINEN Abfluss): dasselbe Glied in jedem Lauf, der es trägt
        const gq = (gl) => `${Math.round(gl.ax)}/${Math.round(gl.az)}`;
        const frei = (gl) => gl.bb > L.waterLevel && gl.bahn && gl.bahn.length;
        const bei = (B, s) => {
            let a = 0;
            let b = B.length - 1;
            while (b - a > 1) {
                const m = (a + b) >> 1;
                if (B[m].s <= s) a = m;
                else b = m;
            }
            return Math.abs(B[b].s - s) <= Math.abs(B[a].s - s) ? B[b] : B[a];
        };
        const urteil = new Map();
        const nein = (p) => (
            urteil.has(p) || urteil.set(p, SC.entwurfLinieStelle(GK, L, p.x, p.z).nein),
            urteil.get(p)
        );
        const kand = [];
        const gesehen = new Set();
        for (const lf of laeufe(
            Math.round(ax / ZELLE) * ZELLE,
            Math.round(az / ZELLE) * ZELLE,
            sicht + HALB + ZELLE / 2
        ))
            for (const gl of lf.glieder) {
                const q = gq(gl);
                if (!frei(gl) || gesehen.has(q)) continue;
                gesehen.add(q);
                for (let j = 0; j * raster <= gl.bahn[gl.bahn.length - 1].s; j++) {
                    const p = bei(gl.bahn, j * raster);
                    const d = Math.hypot(p.x - ax, p.z - az);
                    if (d <= sicht) kand.push({ d, q, gl, p, schluessel: `${q}#${j}` });
                }
            }
        kand.sort((a, b) => a.d - b.d || (a.schluessel < b.schluessel ? -1 : 1));
        const mitte = kand.find((c) => !nein(c.p));
        if (!mitte) return null;
        const lambda = GK.MAEANDER.lambdaBreiten * mitte.gl.breite;
        const reichweite = lambda + STUECK / 2;
        // DER STAMM durch die Mitte: die Läufe teilen ihre Glieder (jeder Lauf eine Kette von der Quelle zum Meer) — stromab ist
        // der Nachfolger eindeutig, stromauf folgt der Stamm dem breitesten Zufluss; die Glieder, bis ihr Bogen die Reichweite deckt
        const glied = new Map();
        const nach = new Map();
        const vor = new Map();
        const MB = mitte.gl.bahn;
        const mg = bei(MB, MB[MB.length - 1].s / 2);
        for (const lf of laeufe(mg.x, mg.z, reichweite + HALB + MB[MB.length - 1].s / 2))
            for (let i = 0; i < lf.glieder.length; i++) {
                const q = gq(lf.glieder[i]);
                glied.set(q, lf.glieder[i]);
                if (i + 1 < lf.glieder.length) {
                    const n = gq(lf.glieder[i + 1]);
                    nach.set(q, n);
                    if (!vor.has(n)) vor.set(n, new Set());
                    vor.get(n).add(q);
                }
            }
        const laenge = (q) => glied.get(q).bahn[glied.get(q).bahn.length - 1].s;
        const kette = [{ q: mitte.q, u: 0 }];
        for (let q = mitte.q, u = 0; vor.has(q) && u - mitte.p.s > -reichweite;) {
            q = [...vor.get(q)].sort((a, b) => glied.get(b).breite - glied.get(a).breite || (a < b ? -1 : 1))[0];
            u -= laenge(q);
            kette.unshift({ q, u });
        }
        for (let q = mitte.q, u = laenge(q); nach.has(q) && u - mitte.p.s < reichweite; u += laenge(q)) {
            q = nach.get(q);
            kette.push({ q, u });
        }
        const stuecke = [];
        for (const { q, u } of kette) {
            const gl = glied.get(q);
            if (!frei(gl)) continue;
            const len = laenge(q);
            for (let j = 0; j * STUECK <= len; j++) {
                if (Math.abs(u + j * STUECK - mitte.p.s) > reichweite) continue;
                const p = bei(gl.bahn, j * STUECK);
                if (nein(p)) continue;
                const lo = bei(gl.bahn, Math.max(0, (j - 0.5) * STUECK));
                const hi = bei(gl.bahn, Math.min(len, (j + 0.5) * STUECK));
                const y = gl.ba + (gl.bb - gl.ba) * (p.t || 0);
                // das Fenster trägt sein Band (halber Abschnitt) und das Bett quer dazu mit 12 m Ufer, nie mehr als HALB
                const halb = Math.min(HALB, Math.ceil(STUECK / 2 + gl.breite / 2 + 12));
                stuecke.push({ schluessel: `${q}#${j}`, x: p.x, y, z: p.z, fx: Math.round(p.x), fz: Math.round(p.z), halb, breite: gl.breite, lo, hi }); // prettier-ignore
            }
        }
        return { mitte: mitte.schluessel, lambda, reichweite, stuecke };
    }
    // fehlende Eingabe = wartet: trägt der geladene samen-core den EINEN Lauf (entwurfLauf) noch nicht — ein Tausch, der wasser-hydro
    // vor samen-core bringt —, ruht die Linie und nennt es EINMAL, nie ein Wurf je Bild
    _linieKernTraegt(SC) {
        const traegt = !!SC && typeof SC.entwurfLauf === "function";
        if (!traegt && !this._linieKernWartet) console.warn("[linie] wartet: samen-core trägt entwurfLauf noch nicht — die Linie baut, sobald der Kern ihn bringt"); // prettier-ignore
        this._linieKernWartet = !traegt;
        return traegt;
    }
    // ein Abschnitt steht (der Lauf rief `gebaut`): der Nerv prüft seine Lage gegen jeden stehenden Abschnitt derselben Seite
    // (die Grenz-Zeile teilen nur Nachbarn), das Loch der Hydrosphäre folgt der Vereinigung der stehenden Abschnitte
    _linieGebaut(werk, s) {
        const SC = globalThis.__samenCore;
        const M = (this._linieLage && this._linieLage.get(s.g)) || {};
        const L = s.L;
        const O = s.ort;
        const J = this._linieGebautJe || (this._linieGebautJe = new Map());
        // DER NERV DER LINIE (samen-core entwurfLinieHaelt): Naht ≤ 1 mm an der geteilten Grenz-Zeile, Spiegel im Bett
        let riss = SC.entwurfLinieHaelt(null, 0, 0, L, O.x, O.z);
        for (const [k, v] of J) if (!riss && k.startsWith(`${s.g}:`) && v.L !== L) riss = SC.entwurfLinieHaelt(v.L, v.O.x, v.O.z, L, O.x, O.z); // prettier-ignore
        if (riss && M.riss !== riss) this._bruchMelden(`LINIE-WERK ${s.g} am Abschnitt ${s.id}: ${riss} · Täter samen-core entwurfLinieLage über stamm/wasser-hydro.js _linieStueckLage`); // prettier-ignore
        M.riss = riss;
        J.set(`${s.g}:${s.id}`, { bahn: L.bahn, O, L });
        this._linieLochSetzen([...J.values()]);
        const T = werk.teile;
        this.log(`LINIE-WERK ${s.g}: ${werk.schluessel} · Lauf A ${(L.lauf.A / 1e6).toFixed(2)} km² · ${L.bahn.n} Zeilen · Teile ${T.n} von ${T.m}${T.ohne.length ? ` (nicht gebaut: ${T.ohne.join(", ")})` : ""} · ${Math.round(werk.dreiecke)} Dreiecke · Werker ${Math.round(werk.msWerker)} ms`, "INFO"); // prettier-ignore
    }
    // DAS LOCH DER LINIE (EIN Baustein: der Boden-Stoff wasser-zellen `_getVoxelChunkMaterial` verwirft dort, das Wasser der
    // Hydrosphäre bild-sicht `alphaCulled`): 1, wo ein Abschnitt der Linie steht — das Band um seine Bahn (halbe Breite + 1 m Ufer)
    // auf EINEM Gitter über alle stehenden Abschnitte (1025² Texel, ≥ 1 m: die Kante wandert linear gefiltert ≤ ½ Texel, das Loch
    // bleibt innerhalb des Betts der Seite, halbe Breite + 2 m), Rand 0, außen 0; an den Enden des Werks endet es gerade an der
    // Grenz-Zeile, dahinter trägt das Wasser des Buchs den Lauf weiter
    _linieLochU() {
        const st = this.state;
        const N = 1025;
        // ein getauschtes Buch mit einem anderen Gitter: dieselbe Textur (die Stoffe halten ihren Knoten) trägt das neue Bild
        if (st.linieLochU && st.linieLochU.N !== N) {
            const T = st.linieLochU.tex;
            T.dispose();
            T.image = { data: new Uint8Array(N * N * 4), width: N, height: N };
            T.needsUpdate = true;
            Object.assign(st.linieLochU, { N, best: null, halb: null });
        }
        if (st.linieLochU) return st.linieLochU;
        const tex = new THREE.DataTexture(new Uint8Array(N * N * 4), N, N, THREE.RGBAFormat);
        tex.magFilter = tex.minFilter = THREE.LinearFilter;
        tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        const uniform = THREE.TSL.uniform;
        st.linieLochU = { N, tex, ecke: uniform(new THREE.Vector2(1e6, 1e6)), groesse: uniform(128) };
        return st.linieLochU;
    }
    _linieLoch(TSL, pos) {
        const U = this._linieLochU();
        return TSL.texture(U.tex, pos.xz.sub(U.ecke).div(U.groesse)).r.greaterThan(0.5);
    }
    // liste = [{ bahn, O }] der stehenden Abschnitte (Bahn lokal zur Mitte O ihres Fensters); leer = kein Loch
    _linieLochSetzen(liste) {
        const U = this._linieLochU();
        const d = U.tex.image.data;
        d.fill(0);
        const teile = (liste || []).filter((v) => v.bahn && v.bahn.n > 1);
        if (!teile.length) {
            U.ecke.value.set(1e6, 1e6);
            U.tex.needsUpdate = true;
            return;
        }
        const { N } = U;
        // DAS LOCH IST EIN ABSTAND (A212): der Texel trägt 0,5 + (halbe Breite + 1 m − Abstand zur Bahn) / 4 m, geklemmt — linear
        // in ±2 m um den Rand, die lineare Filterung legt die Kante dann auf die Kurve der Bahn statt auf den Meter-Takt des Gitters
        // (Green 2007, Valve SIGGRAPH: ein Abstandsfeld von 64² Texeln in 8 bit trägt bilinear am Wert 0,5 die Kante eines Bilds von 4096²).
        // Jedes Glied schreibt nur in sein Rechteck um (größte halbe Breite + 1 m + 2 m): weiter weg ist der Wert 0 für jedes Glied.
        const saum = 2;
        let rand = 0;
        let x0 = Infinity;
        let z0 = Infinity;
        let x1 = -Infinity;
        let z1 = -Infinity;
        for (const { bahn: B, O } of teile)
            for (let k = 0; k < B.n; k++) {
                if (k) rand = Math.max(rand, B.breite[k] / 2 + 1);
                x0 = Math.min(x0, O.x + B.x[k]);
                x1 = Math.max(x1, O.x + B.x[k]);
                z0 = Math.min(z0, O.z + B.z[k]);
                z1 = Math.max(z1, O.z + B.z[k]);
            }
        rand += saum;
        x0 -= rand;
        z0 -= rand;
        const s = Math.max(1, (Math.max(x1 - x0, z1 - z0) + rand) / (N - 1));
        const best = U.best || (U.best = new Float32Array(N * N));
        const halbA = U.halb || (U.halb = new Float32Array(N * N));
        best.fill(Infinity);
        const zu = (v, a) => Math.round((v - a) / s);
        for (const { bahn: B, O } of teile)
            for (let k = 1; k < B.n; k++) {
                const ax = O.x + B.x[k - 1];
                const az = O.z + B.z[k - 1];
                const bx = O.x + B.x[k];
                const bz = O.z + B.z[k];
                const dx = bx - ax;
                const dz = bz - az;
                const ll = dx * dx + dz * dz || 1;
                const halb = B.breite[k] / 2 + 1;
                const i0 = Math.max(1, zu(Math.min(ax, bx) - rand, x0) - 1);
                const i1 = Math.min(N - 2, zu(Math.max(ax, bx) + rand, x0) + 1);
                const j0 = Math.max(1, zu(Math.min(az, bz) - rand, z0) - 1);
                const j1 = Math.min(N - 2, zu(Math.max(az, bz) + rand, z0) + 1);
                for (let j = j0; j <= j1; j++)
                    for (let i = i0; i <= i1; i++) {
                        const x = x0 + i * s;
                        const z = z0 + j * s;
                        const r = ((x - ax) * dx + (z - az) * dz) / ll;
                        // die Enden eines Abschnitts sind gerade (an der Grenz-Zeile quer zur Bahn): dort schließt der Nachbar an oder
                        // das Wasser des Buchs, kein runder Kopf über dessen Ufer
                        if ((k === 1 && r < 0) || (k === B.n - 1 && r > 1)) continue;
                        const t = Math.max(0, Math.min(1, r));
                        const e = Math.hypot(x - ax - t * dx, z - az - t * dz);
                        const q = j * N + i;
                        if (e < best[q]) ((best[q] = e), (halbA[q] = halb));
                    }
            }
        for (let q = 0; q < N * N; q++) {
            const v = 0.5 + (halbA[q] - best[q]) / (2 * saum);
            if (v > 0) d[q * 4] = Math.round(Math.min(1, v) * 255);
        }
        // DER NERV DES LOCHS: der Knoten am mittleren Punkt jeder Bahn liegt höchstens eine halbe Masche-Diagonale von ihr, die halbe
        // Breite + 1 m ist größer — sein Wert steht über 0,5, sonst trägt die Textur nicht den Abstand (Täter: dieses Setzen)
        for (const { bahn: B, O } of teile) {
            const km = B.n >> 1;
            const im = zu(O.x + B.x[km], x0);
            const jm = zu(O.z + B.z[km], z0);
            const qm = jm * N + im;
            if (im > 0 && jm > 0 && im < N - 1 && jm < N - 1 && d[qm * 4] < 128) this._bruchMelden(`LINIE-LOCH: der Knoten am Punkt ${km} der Bahn bei ${O.x}:${O.z} trägt ${d[qm * 4]} von 255, Soll über 127 (Abstand ${best[qm].toFixed(2)} m, Rand ${halbA[qm].toFixed(2)} m, Texel ${s.toFixed(2)} m) · Täter wasser-hydro.js _linieLochSetzen`); // prettier-ignore
        }
        // die Mitte des Texels i liegt auf dem Knoten i des Gitters: die Ecke eine halbe Masche davor
        U.ecke.value.set(x0 - s / 2, z0 - s / 2);
        U.groesse.value = N * s;
        U.tex.needsUpdate = true;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_wasser_hydro]);

// ===== ATLAS · Wasser/hydro — Außen-Konstanten =====
// Die Kerne sind PFLICHT (index.html lädt alle Gesetzbücher, _kernPflichtWand meldet den Ausfall):
// ein unlesbares Gesetz ist ein lauter BRUCH, nie eine stille Ersatz-Welt. Keine Zahlen-Zwillinge im
// Stamm — die Zwillings-Absenz-Wand (gate:studio-vertrag) hält sie draußen.
// DIE BETT-TIEFE eines Fluss-Punkts: das Gesetz des Gelände-Kerns (`flussTiefe`, Karte hydro-faden — dort rechnet die
// Hydrosphäre im Faden) mit dem Gesetz dieser Welt (`HYDROSPHERE`). Leser im Stamm: die Linsen der Wasser-Wahrheit.
AnazhRealm._flussTiefe = function (p) {
    return globalThis.__gelaendeCore.flussTiefe(AnazhRealm.HYDROSPHERE, p);
};
// DAS KLIMA DES REGENS (`_regenMittel`): so viele Züge der Front mittelt die Welt (die Wellen der Front kehren in 230–2 800 s der
// Welt-Uhr wieder, 2 000 Züge sind 67 Stunden).
AnazhRealm.REGEN_KLIMA_ZUEGE = 2000;
// DER ANKER DER LINIE (`_linieAnker`): so weit voraus wählt das Auge die Abschnitte — das Feld „Satellit“ sieht aus 961 m senkrecht
// hinab (scripts/lib/fahrt.cjs FELDER, satellitL 3 × 320 m), der Treffpunkt liegt darunter; flacher Blick endet hier
AnazhRealm.LINIE_ANKER_WEIT = 1024;
// DER ANLEGER (Karte 2 planet.kopplung.siedlungslage#1, fahrzeug-gattung): die Baupläne von Steg und Boot (fachwerk `stegfeld`,
// vehicle-core `boot`), die Suche nach dem tragenden Ufer (16 Richtungen, je 3 m bis 400 m vom Ort — der Fußweg des Orts, Perry 1929,
// Neighborhood Unit: höchstens ¼ Meile ≈ 400 m von der Mitte; bis hier 200 m, ANNAHME —, der Steg liegt 1 m auf dem Ufer und
// reicht höchstens 6 Felder hinaus), die Streichlänge (7 Strahlen im Fächer ±30°, je 50 m bis 10 km), die Luft unter dem Kiel
// (0,15 m), der Fender zwischen Steg und Boot (0,25 m), die Last des Boots (zwei Sitzende, 160 kg) und die Schwelle, ab der das
// Boot dem Spiegel folgt (5 mm — die Stufe des Pegels ist 1 cm, gelaende-core `PEGEL.stufe`). DAS SEGEL (same.physik.flug#3): reicht
// die Streichlänge vor dem Steg `segelL` Bootslängen weit (Raum zum Kreuzen: je Schlag ein Vielfaches der Länge, ANNAHME), trägt das
// Boot Mast, Spritsegel und Seitenschwerter (vehicle-core `bootSegel`) — auf dem Teich bleibt es das Ruderboot. DAS FLOSS
// (mensch.fahrzeug.form#3, `_anlegerFloss`): der Bauplan `floss` liegt vor dem Kopf des Stegs an einer Leine, die 1 m Lose über den
// Abstand zum Kopf des Stegs trägt (ANNAHME: Raum, das Floß an den Steg zu ziehen).
AnazhRealm.ANLEGER = Object.freeze({
    segelL: 20,
    steg: "steg_stegfeld",
    boot: "fahrzeug_boot",
    floss: "floss",
    leineM: 1,
    richtungen: 16,
    sucheM: 400,
    schrittM: 3,
    landM: 1,
    stegMaxM: 22.2,
    strahlen: 3,
    faecherRad: Math.PI / 6,
    streichM: 10000,
    streichSchrittM: 50,
    luftM: 0.15,
    fenderM: 0.25,
    last: 160,
    folgtM: 0.005,
});
